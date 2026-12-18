/* Camino Etkinlik — oyuncu ve moderatör sayfalarının ortak parçaları */
(function(global){
  'use strict';

  // Oyun sunucusunun adresi (Cloudflare Worker). Bilgisayarda denerken yerel sunucu kullanılır.
  const PROD = 'wss://camino-oyun.snowy-truth-d361.workers.dev';
  const qs = new URLSearchParams(location.search);
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const SERVER = qs.get('sunucu') || (local ? 'ws://127.0.0.1:8787' : PROD);

  const AVATARS = ['🦊','🐺','🦉','🐻','🐱','🐸','🐼','🦁','🐯','🐵','🐧','🐙','🦄','🐲','👻','🤠','🧛','🧙','🤖','👽','🎃','🐝','🦋','🐢'];
  const COLORS = ['#c2273b','#e0703a','#d9a441','#7fb04a','#2bb3a3','#3a8fd9','#5a5ad6','#9b4fd1','#d14f9b','#8a8178'];

  const ROLES = {
    koylu:     {n:'Köylü', team:'koy', ico:'🌾', c:'#7fb04a', d:'Özel gücün yok. Gündüz tartış, şüphelendiğin kişiye oy ver ve vampirleri bul.'},
    vampir:    {n:'Vampir', team:'vamp', ico:'🧛', c:'#c2273b', d:'Gece diğer vampirlerle birlikte bir kurban seçersin. Gündüz köylü gibi davran, yakalanma!', act:'Bu gece kimi ısıracaksınız?'},
    doktor:    {n:'Doktor', team:'koy', ico:'🩺', c:'#3a8fd9', d:'Her gece birini korursun; o gece saldırıya uğrarsa ölmez. Aynı kişiyi üst üste iki gece koruyamazsın. Kendini de koruyabilirsin.', act:'Bu gece kimi koruyacaksın?'},
    kahin:     {n:'Kâhin', team:'koy', ico:'🔮', c:'#9b4fd1', d:'Her gece birine bakarsın; telefonun sana o kişinin KÖYLÜ (👍) ya da KÖYLÜ DEĞİL (👎) olduğunu söyler.', act:'Bu gece kime bakacaksın?'},
    dedektif:  {n:'Dedektif', team:'koy', ico:'🔎', c:'#2bb3a3', d:'Her gece birini araştırırsın; telefonun sana o kişinin rolünü tam olarak gösterir.', act:'Bu gece kimi araştıracaksın?'},
    imam:      {n:'İmam', team:'koy', ico:'📿', c:'#d9a441', d:'Her gece birini kutsarsın. Vampirler o kişiye saldırırsa kurban ölmez, saldıran vampirlerden biri yanar.', act:'Bu gece kimi kutsayacaksın?'},
    muhafiz:   {n:'Muhafız', team:'koy', ico:'🛡️', c:'#8a8178', d:'Her gece başka birini korursun. O kişiye saldırı olursa onun yerine sen ölürsün.', act:'Bu gece kimi koruyacaksın?'},
    muhtar:    {n:'Muhtar', team:'koy', ico:'🏛️', c:'#e0703a', d:'Gündüz oylamasında oyun 2 sayılır. Oylar eşit çıkarsa senin oy verdiğin kişi asılır.'},
    serikatil: {n:'Seri Katil', team:'tarafsiz', ico:'🔪', c:'#e5e5e5', d:'Her gece tek başına birini öldürürsün. Kurbanının rolü açıklanmaz. Vampirler sana işlemez. Son 2 kişiden biri olursan kazanırsın.', act:'Bu gece kimi öldüreceksin?'},
    deli:      {n:'Deli', team:'tarafsiz', ico:'🃏', c:'#d14f9b', d:'Amacın köyü seni asmaya ikna etmek. Gündüz oylamayla asılırsan tek başına kazanırsın.'},
    temizlikci:{n:'Temizlikçi', team:'vamp', ico:'🧹', c:'#8f1d2c', d:'Vampirlerin yardakçısısın; onları tanırsın. Oyunda 2 kez, bir gece seçtiğin kişi ölürse cesedini temizlersin: rolü kimseye açıklanmaz, sadece sen öğrenirsin. Tüm vampirler ölünce sen vampire dönüşürsün.', act:'Bu gece kimin cesedini temizleyeceksin?'},
    cadi:      {n:'Cadı', team:'koy', ico:'🧪', c:'#5aa84a', d:'İki iksirin var, her biri oyunda bir kez: İyileştirme iksiri vampirlerin o geceki kurbanını kurtarır; Zehir ise seçtiğin birini öldürür. Gece vampirlerin kimi seçtiğini görürsün.', act:'İksirlerini kullanacak mısın?'},
    avci:      {n:'Avcı', team:'koy', ico:'🏹', c:'#b5793a', d:'Herhangi bir şekilde ölürsen (gece ya da asılarak) son bir atış yaparsın: seçtiğin kişi de seninle birlikte ölür. Akıllıca seç!'},
    copcatan:  {n:'Çöpçatan', team:'koy', ico:'💘', c:'#e25c8a', d:'İlk gece iki kişiyi birbirine âşık edersin. Âşıklar birbirini öğrenir; biri ölürse diğeri de aşk acısından ölür.', act:'Kimleri birbirine âşık edeceksin? (2 kişi)'},
    barmen:    {n:'Barmen', team:'koy', ico:'🍺', c:'#e0a040', d:'Her gece birini sarhoş edersin: o kişinin o geceki gücü çalışmaz (vampir saldıramaz, Doktor koruyamaz, Kâhin göremez…). Dikkat, köylüleri de sarhoş edebilirsin!', act:'Bu gece kimi sarhoş edeceksin?'},
    medyum:    {n:'Medyum', team:'koy', ico:'🕯️', c:'#8f7bd6', d:'Ölülerle konuşabilirsin: geceleri mezarlık sohbetinde ölülerle yazışırsın. Onlardan ipucu topla ama kim olduğunu belli etme!'},
    lanetli:   {n:'Lanetli', team:'koy', ico:'🌑', c:'#6b6b8a', d:'Köylü olarak başlarsın. Vampirler seni ısırırsa ölmezsin, vampire dönüşürsün ve onların takımına geçersin. Kâhin seni köylü görür.'},
    cirak:     {n:'Çırak Kâhin', team:'koy', ico:'📖', c:'#b48ad6', d:'Kâhinin çırağısın. Kâhin ölürse onun yerine geçersin ve her gece birine bakabilirsin.'},
  };
  // Rollerin ayar ekranındaki sırası
  const ROLE_ORDER = ['vampir', 'temizlikci', 'serikatil', 'deli', 'doktor', 'kahin', 'cirak', 'dedektif', 'muhtar', 'imam', 'muhafiz', 'cadi', 'avci', 'copcatan', 'barmen', 'medyum', 'lanetli'];
  const TEAMS = {koy:'Köylüler', vamp:'Vampirler', tarafsiz:'Tarafsız'};
  const GAMES = {
    vk:   {n:'Vampir Köylü', ico:'🧛', c:'#c2273b'},
    kos:  {n:'Köstebek Kim?', ico:'🕳️', c:'#d9a441'},
    quiz: {n:'Quiz Night', ico:'🧠', c:'#2bb3a3'},
  };
  const PHASES = {
    lobby:'Lobi', night:'Gece', day:'Gündüz · Tartışma', vote:'Oylama', dusk:'Oylama sonucu', end:'Oyun bitti',
    clue:'İpucu turu', discuss:'Tartışma', result:'Tur sonucu', guess:'Köstebeğin son şansı',
    ready:'Hazır ol', question:'Soru', reveal:'Cevap'
  };

  // Kişi sayısına göre önerilen rol dağılımı (sunucudaki ile aynı)
  function suggest(n){
    const r = {vampir: Math.max(1, Math.round(n / 4.5))};
    const add = [[5, 'doktor'], [6, 'kahin'], [7, 'avci'], [8, 'muhtar'], [9, 'deli'], [10, 'serikatil'], [11, 'cadi'], [12, 'dedektif'],
      [13, 'lanetli'], [14, 'imam'], [15, 'temizlikci'], [16, 'muhafiz'], [17, 'copcatan'], [18, 'barmen'], [19, 'medyum'], [20, 'cirak']];
    for(const [min, k] of add) if(n >= min) r[k] = 1;
    return r;
  }
  // Bu haftanın oyun geceleri (tarih: YYYY-AA-GG). Etkinlik sayfası ve TV duyurusu buradan okur.
  const SCHEDULE = [
    {date:'2026-12-22', day:'Salı', game:'quiz', title:'Quiz Night', tag:'Sorular ekranda, şıklar telefonunda. En hızlı ve en doğru olan kazanır!'},
    {date:'2026-12-23', day:'Çarşamba', game:'vk', title:'Vampir Köylü', tag:'Köye vampirler sızdı. Gece avlanırlar, gündüz aranızdadırlar. Kim yalan söylüyor?'},
    {date:'2026-12-24', day:'Perşembe', game:'kos', title:'Köstebek Kim?', tag:'Herkes aynı gizli kelimeyi biliyor… biri hariç. Tek kelimelik ipuçlarıyla köstebeği bul!'},
  ];
  const MONTHS = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  function dayLabel(iso){ const d = new Date(iso + 'T12:00:00'); return d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  // Bugüne göre: 'bugun' | 'yarin' | 'gecti' | 'yakinda'
  function when(iso){
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const d = new Date(iso + 'T00:00:00');
    const diff = Math.round((d - t) / 864e5);
    return diff === 0 ? 'bugun' : diff === 1 ? 'yarin' : diff < 0 ? 'gecti' : 'yakinda';
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  function avatar(p, size){
    const c = COLORS[p.col] || COLORS[0];
    return '<span class="av" style="--avc:' + c + ';' + (size ? '--avs:' + size + 'px' : '') + '">' + (AVATARS[p.av] || '🙂') + '</span>';
  }

  /* ---------- Sunucu bağlantısı: kopunca kendiliğinden yeniden bağlanır ---------- */
  function connect(code, onMsg, onStatus){
    let ws = null, retry = 0, timer = null, ping = null, closed = false, helloFn = null, offset = 0;
    const api = {
      send(o){ if(ws && ws.readyState === 1){ ws.send(JSON.stringify(o)); return true; } return false; },
      hello(fn){ helloFn = fn; },
      close(){ closed = true; clearTimeout(timer); clearInterval(ping); try{ ws && ws.close(); }catch(e){} },
      now(){ return Date.now() + offset; },
      reconnect(){ if(!ws || ws.readyState > 1){ clearTimeout(timer); open(); } },
    };
    function open(){
      if(closed) return;
      onStatus && onStatus('connecting');
      try{ ws = new WebSocket(SERVER + '/ws?oda=' + encodeURIComponent(code)); }catch(e){ return later(); }
      ws.onopen = () => {
        retry = 0; onStatus && onStatus('open');
        if(helloFn) api.send(helloFn());
        clearInterval(ping);
        ping = setInterval(() => api.send({t:'ping'}), 25000);
      };
      ws.onmessage = ev => {
        let m; try{ m = JSON.parse(ev.data); }catch(e){ return; }
        if(m.t === 'pong') return;
        if(m.t === 'state' && m.s && m.s.srv) offset = m.s.srv - Date.now();
        onMsg(m);
      };
      ws.onclose = () => { clearInterval(ping); onStatus && onStatus('closed'); later(); };
      ws.onerror = () => {};
    }
    function later(){
      if(closed) return;
      clearTimeout(timer);
      timer = setTimeout(open, Math.min(8000, 600 * Math.pow(1.6, retry++)));
    }
    document.addEventListener('visibilitychange', () => { if(!document.hidden) api.reconnect(); });
    global.addEventListener('online', () => api.reconnect());
    open();
    return api;
  }

  /* ---------- Küçük yardımcılar ---------- */
  function toast(text, kind){
    let box = $('#toasts');
    if(!box){ box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = text;
    box.appendChild(t);
    setTimeout(() => t.classList.add('out'), 3800);
    setTimeout(() => t.remove(), 4300);
  }
  let actx = null;
  function beep(freq, dur, vol){
    try{
      actx = actx || new (global.AudioContext || global.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = freq || 660; o.type = 'sine';
      g.gain.setValueAtTime(vol || .08, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + (dur || .25));
      o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + (dur || .25));
    }catch(e){}
  }
  function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p || 120); }catch(e){} }
  function fmtTime(ms){ const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function timeHM(ts){ const d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

  // Sohbet mesajını çiz
  function chatLine(m, meId){
    if(m.sys) return '<div class="msg sys" data-ch="' + m.ch + '"><span>' + esc(m.text) + '</span></div>';
    const mine = m.from && m.from === meId;
    const who = m.mod ? '<span class="av mod">🎩</span>' : avatar(m);
    return '<div class="msg' + (mine ? ' mine' : '') + (m.mod ? ' modmsg' : '') + '" data-ch="' + m.ch + '">' + who +
      '<div class="bub"><b>' + esc(m.name) + '</b><span>' + esc(m.text) + '</span><i>' + timeHM(m.ts) + '</i></div></div>';
  }
  const CH_NAMES = {all:'Genel', vamp:'🧛 Vampirler', dead:'👻 Mezarlık'};

  // Eşit puanlılar aynı sırayı alır (1, 2, 2, 4…)
  function ranks(list, key){ const out = []; list.forEach((x, i) => out.push(i && key(x) === key(list[i - 1]) ? out[i - 1] : i + 1)); return out; }
  // Rol görseli: çizilmiş karakteri olan rollerde resim, yenilerde renkli rozet
  const HAS_IMG = ['koylu', 'vampir', 'doktor', 'kahin', 'dedektif', 'imam', 'muhafiz', 'muhtar', 'serikatil', 'deli'];
  function roleArt(r, cls){
    const R = ROLES[r]; if(!R) return '';
    if(HAS_IMG.includes(r)) return '<img class="' + (cls || 'rimg') + '" src="img/' + r + '.webp" alt="">';
    return '<div class="' + (cls || 'rimg') + ' rbadge" style="--rc:' + R.c + '"><span>' + R.ico + '</span></div>';
  }
  global.CE = {roleArt, ROLE_ORDER, ranks, SCHEDULE, dayLabel, when, suggest, SERVER, AVATARS, COLORS, ROLES, TEAMS, GAMES, PHASES, CH_NAMES, esc, $, $$, avatar, connect, toast, beep, buzz, fmtTime, timeHM, chatLine, qs};
})(window);
