/**
 * Camino oyun sunucusu (Cloudflare Worker + Durable Object, WebSocket)
 *
 * Her oda (4 haneli kod) ayrı bir Durable Object'tir: oyunun tek doğru kaynağı sunucudur, roller ve gizli kelimeler
 * yalnızca sahibine gönderilir. Telefon kilitlenip açılınca oyuncu aynı kimlikle geri bağlanır (cihazda saklanan anahtar).
 *
 * Değişkenler (wrangler.toml / Cloudflare → Settings → Variables and Secrets):
 *   MOD_KEY          (Secret) Moderatör şifresi; moderatör sayfasında girilir
 *   ALLOWED_ORIGINS  (Text)   Bağlanabilecek site adresleri, virgülle
 * Kurulum: KURULUM.md
 */
import {DurableObject} from 'cloudflare:workers';
import * as G from './game.js';

const VERSION = '1.6';
const ROOM_TTL = 30 * 60e3;     // 30 dakika kimse bir şey yapmazsa oda kapanır (test oyuncuları ve TV ekranı sayılmaz)
const WARN_AT = 25 * 60e3;      // kapanmadan 5 dakika önce odaya uyarı
const MAX_PLAYERS = 100;        // bir odada en çok oyuncu (yük testi: KURULUM.md)
const REPORT_EVERY = 60e3;      // oda listesi en çok dakikada bir güncellenir (durum değişince hemen)

const json = (obj, status, origin) => new Response(JSON.stringify(obj), {status: status || 200, headers: {'content-type': 'application/json; charset=utf-8', ...cors(origin)}});
const cors = origin => origin ? {'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Vary': 'Origin'} : {};
const registry = env => env.REG.get(env.REG.idFromName('odalar'));

export default {
  async fetch(req, env){
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const okOrigin = !origin || !allowed.length || allowed.includes(origin);
    if(url.pathname === '/ws'){
      if(req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket bekleniyor', {status: 426});
      if(!okOrigin) return new Response('Bu siteden bağlanılamaz', {status: 403});
      const code = (url.searchParams.get('oda') || '').replace(/\D/g, '');
      if(code.length !== 4) return new Response('Oda kodu 4 haneli olmalı', {status: 400});
      return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req);
    }
    // Moderatör: açık odaları listele / bir odayı kapat (şifre gövdede gelir)
    if(url.pathname === '/odalar'){
      if(!okOrigin) return new Response('Bu siteden bağlanılamaz', {status: 403});
      if(req.method === 'OPTIONS') return new Response(null, {status: 204, headers: cors(origin)});
      if(req.method !== 'POST') return json({ok: false, text: 'POST bekleniyor'}, 405, origin);
      let b; try{ b = await req.json(); }catch(e){ return json({ok: false, text: 'Geçersiz istek'}, 400, origin); }
      if(!env.MOD_KEY || !safeEqual(b.key || '', env.MOD_KEY)){ await new Promise(r => setTimeout(r, 800)); return json({ok: false, text: 'Moderatör şifresi yanlış.'}, 401, origin); }
      if(b.action === 'close'){
        const code = String(b.code || '').replace(/\D/g, '');
        if(code.length !== 4) return json({ok: false, text: 'Oda kodu 4 haneli olmalı'}, 400, origin);
        await env.ROOMS.get(env.ROOMS.idFromName(code)).fetch('https://oda/kapat', {method: 'POST'});
        return json({ok: true}, 200, origin);
      }
      const r = await registry(env).fetch('https://kayit/liste');
      return json({ok: true, rooms: await r.json(), ttl: ROOM_TTL, now: Date.now()}, 200, origin);
    }
    return new Response('Camino oyun sunucusu çalışıyor. (sürüm ' + VERSION + ')', {headers: {'content-type': 'text/plain; charset=utf-8'}});
  }
};

const enc = s => new TextEncoder().encode(String(s));
function safeEqual(a, b){
  const x = enc(a), y = enc(b);
  if(x.length !== y.length) return false;
  let d = 0; for(let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

export class Room extends DurableObject {
  constructor(ctx, env){
    super(ctx, env);
    this.g = null;
    ctx.blockConcurrencyWhile(async () => { this.g = G.upgrade((await ctx.storage.get('g')) || null); });
    // Bağlantı canlı mı? (uyku modunda da çalışan otomatik ping/pong)
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
  }

  async fetch(req){
    if(new URL(req.url).pathname === '/kapat'){ await this.closeRoom('Moderatör odayı kapattı.'); return new Response('ok'); }
    const code = (new URL(req.url).searchParams.get('oda') || '').replace(/\D/g, '');
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({code, pid: null, mod: false, fails: 0});
    return new Response(null, {status: 101, webSocket: pair[0]});
  }

  online(){
    const s = new Set();
    for(const ws of this.ctx.getWebSockets()){ const a = ws.deserializeAttachment(); if(a && a.pid) s.add(a.pid); }
    return s;
  }
  send(ws, obj){ try{ ws.send(JSON.stringify(obj)); }catch(e){} }

  async save(now){
    const g = this.g;
    const msgs = g._newMsgs || []; delete g._newMsgs;
    await this.ctx.storage.put('g', g);
    this.report();
    await this.schedule();
    // Kalabalıkta (ör. 80 kişi aynı anda cevap verirken) her hamlede herkese ayrı durum göndermek yerine
    // kısa bir pencerede (80 ms) biriken değişiklikleri tek seferde gönder.
    this.pend = (this.pend || []).concat(msgs);
    this.botTimer();
    if(now){ this.flush(); return; }
    if(!this.bt) this.bt = setTimeout(() => this.flush(), 80);
  }
  // Test oyuncuları varsa birkaç saniyede bir hamle yaptır
  botTimer(){
    const g = this.g;
    if(this.botT || !g || !Object.values(g.players).some(p => p.bot && !p.kicked)) return;
    this.botT = setTimeout(async () => {
      this.botT = null;
      if(!this.g) return;
      if(G.botStep(this.g)) await this.save();
      else if(!this.g.paused && !['lobby', 'end'].includes(this.g.phase)) this.botTimer();   // bekleyecek iş yoksa uyumaya devam etsin
    }, 1200 + Math.random() * 1300);
  }
  flush(){
    if(this.bt){ clearTimeout(this.bt); this.bt = null; }
    const msgs = this.pend || []; this.pend = [];
    if(this.g){ this.broadcast(msgs); this.report(); }
  }
  broadcast(msgs){
    const g = this.g, on = this.online();
    for(const p of Object.values(g.players)) p.online = on.has(p.id);
    for(const ws of this.ctx.getWebSockets()){
      const a = ws.deserializeAttachment();
      if(!a || (!a.pid && !a.mod && !a.screen)) continue;
      const me = a.pid ? g.players[a.pid] : null;
      if(a.pid && (!me || me.kicked)){ this.send(ws, {t: 'kicked'}); try{ ws.close(4001, 'kicked'); }catch(e){} continue; }
      const s = G.view(g, me, a.mod, on);
      this.send(ws, {t: 'state', s});
      const vis = msgs.filter(m => s.chat.read.includes(m.ch));
      if(vis.length) this.send(ws, {t: 'chat', msgs: vis});
    }
  }
  // Gerçek bir kişi (oyuncu ya da moderatör) bir şey yaptı: hareketsizlik sayacı sıfırlanır
  touch(){ if(this.g){ this.g.active = Date.now(); this.g.warned = null; } }
  // Oda listesine bilgi ver (Registry). Sık yazmamak için durum değişmedikçe dakikada bir.
  report(force){
    const g = this.g; if(!g) return;
    const ps = Object.values(g.players).filter(p => !p.kicked);
    const info = {code: g.code, game: g.game, phase: g.phase, paused: g.paused, players: ps.filter(p => !p.bot).length, bots: ps.filter(p => p.bot).length,
      online: this.online().size, created: g.created, active: g.active};
    const sig = [info.game, info.phase, info.players, info.bots, info.online, info.paused].join('|');
    if(!force && sig === this.lastSig && Date.now() - (this.lastRep || 0) < REPORT_EVERY) return;
    this.lastSig = sig; this.lastRep = Date.now();
    this.ctx.waitUntil(registry(this.env).fetch('https://kayit/yaz', {method: 'POST', body: JSON.stringify(info)}).catch(() => {}));
  }
  async closeRoom(text){
    const g = this.g;
    for(const ws of this.ctx.getWebSockets()){ this.send(ws, {t: 'closed', text}); try{ ws.close(4004, 'oda kapandı'); }catch(e){} }
    if(this.bt){ clearTimeout(this.bt); this.bt = null; }
    if(this.botT){ clearTimeout(this.botT); this.botT = null; }
    this.g = null; this.pend = [];
    await this.ctx.storage.deleteAll();
    const code = g ? g.code : null;
    if(code) await registry(this.env).fetch('https://kayit/sil', {method: 'POST', body: JSON.stringify({code})}).catch(() => {});
  }
  async schedule(){
    const g = this.g; if(!g) return;
    const dl = G.nextDeadline(g);
    let t = g.active + (g.warned === g.active ? ROOM_TTL : WARN_AT);
    if(dl && !g.paused) t = Math.min(dl, t);
    await this.ctx.storage.setAlarm(t);
  }
  async alarm(){
    const g = this.g; if(!g) return;
    const idle = Date.now() - g.active;
    if(idle >= ROOM_TTL - 1000){ await this.closeRoom('30 dakika boyunca hiçbir işlem yapılmadığı için oda kapandı.'); return; }
    if(idle >= WARN_AT - 1000 && g.warned !== g.active){
      g.warned = g.active;
      g.ann = {text: '⏳ 25 dakikadır işlem yok. Oda 5 dakika içinde kapanacak; devam etmek için herhangi bir şey yap (mesaj yazmak da yeter).', kind: 'info', ts: Date.now()};
      G.sysChat(g, g.ann.text, 'all');
      await this.save(true); return;
    }
    if(G.quizTick(g)){ await this.save(true); return; }
    await this.schedule();
  }

  history(ws, s){
    const vis = this.g.chat.filter(m => s.chat.read.includes(m.ch)).slice(-120);
    this.send(ws, {t: 'chat', msgs: vis, reset: true});
  }

  async webSocketMessage(ws, raw){
    if(typeof raw !== 'string' || raw.length > 4000) return;
    let m; try{ m = JSON.parse(raw); }catch(e){ return; }
    const a = ws.deserializeAttachment() || {};
    const err = text => this.send(ws, {t: 'err', text});

    if(m.t === 'hello'){
      // Moderatör girişi
      if(m.mod !== undefined){
        if(a.fails >= 5) return err('Çok fazla hatalı deneme. Sayfayı yenileyip tekrar dene.');
        if(!this.env.MOD_KEY || !safeEqual(m.mod, this.env.MOD_KEY)){
          a.fails = (a.fails || 0) + 1; ws.serializeAttachment(a);
          await new Promise(r => setTimeout(r, 800));
          return this.send(ws, {t: 'auth', ok: false, text: 'Moderatör şifresi yanlış.'});
        }
        if(!this.g){
          if(!m.create) return this.send(ws, {t: 'noroom'});
          this.g = G.newRoom(a.code);
        } else if(m.create && m.fresh){
          return this.send(ws, {t: 'busy'});   // bu kod kullanımda, istemci başka kod dener
        }
        a.mod = true; a.pid = null; ws.serializeAttachment(a);
        this.touch();
        this.send(ws, {t: 'auth', ok: true, code: this.g.code});
        await this.save(true);
        this.history(ws, G.view(this.g, null, true, this.online()));
        return;
      }
      // TV / izleme ekranı: yalnızca herkese açık bilgiyi görür
      if(m.screen){
        if(!this.g) return this.send(ws, {t: 'noroom'});
        a.screen = true; a.pid = null; a.mod = false; ws.serializeAttachment(a);
        const s = G.view(this.g, null, false, this.online());
        this.send(ws, {t: 'state', s});
        this.history(ws, s);
        return;
      }
      // Oyuncu
      if(!this.g) return this.send(ws, {t: 'noroom'});
      const g = this.g;
      let p = m.token ? Object.values(g.players).find(x => x.token === m.token) : null;
      if(p && p.kicked) return this.send(ws, {t: 'kicked'});
      if(!p){
        if(!m.name) return this.send(ws, {t: 'need'});   // önce isim ve avatar seçilmeli
        if(Object.values(g.players).filter(x => !x.kicked).length >= MAX_PLAYERS) return err('Oda dolu (en çok ' + MAX_PLAYERS + ' kişi).');
        p = G.join(g, m.name, m.av, m.col);
      }
      a.pid = p.id; a.mod = false; ws.serializeAttachment(a);
      this.touch();
      this.send(ws, {t: 'welcome', id: p.id, token: p.token, code: g.code});
      await this.save(true);
      this.history(ws, G.view(g, p, false, this.online()));
      return;
    }

    const g = this.g;
    if(!g) return this.send(ws, {t: 'noroom'});
    if(!a.pid && !a.mod) return;   // ekranlar komut gönderemez
    const me = a.pid ? g.players[a.pid] : null;
    if(a.pid && (!me || me.kicked)) return this.send(ws, {t: 'kicked'});
    for(const p of Object.values(g.players)) p.online = false;
    for(const id of this.online()) if(g.players[id]) g.players[id].online = true;
    this.touch();

    let e = null;
    if(m.t === 'chat'){
      const t = Date.now();
      if(!a.mod){
        if(a.lastChat && t - a.lastChat < 700) return err('Biraz yavaş 🙂');
        a.lastChat = t; ws.serializeAttachment(a);
      }
      e = G.addChat(g, me, a.mod, m.ch || 'all', m.text);
    }
    else if(m.t === 'profile' && me) G.updateProfile(g, me, m);
    else if(m.t === 'mod'){ if(!a.mod) return err('Yetkin yok.'); e = G.modCommand(g, m); }
    else if(me) e = G.playerAction(g, me, m);
    if(e) err(e);
    await this.save();
  }

  async webSocketClose(ws){
    try{ ws.close(); }catch(e){}
    if(this.g){
      const a = ws.deserializeAttachment() || {};
      if(a.pid && !this.bt) this.bt = setTimeout(() => this.flush(), 80);   // çevrimiçi listesini güncelle
    }
  }
  async webSocketError(ws){ try{ ws.close(); }catch(e){} }
}

/* Açık odaların listesi (tek bir kayıt nesnesi). Odalar durumlarını buraya yazar, kapanınca silinir. */
export class Registry extends DurableObject {
  async fetch(req){
    const path = new URL(req.url).pathname;
    if(path === '/yaz'){ const i = await req.json(); await this.ctx.storage.put('r:' + i.code, i); return new Response('ok'); }
    if(path === '/sil'){ const {code} = await req.json(); await this.ctx.storage.delete('r:' + code); return new Response('ok'); }
    const all = await this.ctx.storage.list({prefix: 'r:'});
    const out = [], old = [];
    for(const [k, v] of all){ if(Date.now() - v.active > ROOM_TTL + 10 * 60e3) old.push(k); else out.push(v); }   // kapanışı kaçırılmış kayıtları temizle
    if(old.length) await this.ctx.storage.delete(old);
    out.sort((a, b) => b.active - a.active);
    return new Response(JSON.stringify(out), {headers: {'content-type': 'application/json'}});
  }
}
