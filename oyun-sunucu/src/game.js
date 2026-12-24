/* Camino oyun odası: oyun kuralları ve durum.
   Saf JavaScript; Cloudflare Durable Object (index.js) bunu kullanır. Durum (g) düz bir nesnedir ve olduğu gibi saklanır. */

export const ROLES = {
  koylu:     {name: 'Köylü',      team: 'koy',  night: false},
  vampir:    {name: 'Vampir',     team: 'vamp', night: true},
  doktor:    {name: 'Doktor',     team: 'koy',  night: true},
  kahin:     {name: 'Kâhin',      team: 'koy',  night: true},
  dedektif:  {name: 'Dedektif',   team: 'koy',  night: true},
  imam:      {name: 'İmam',       team: 'koy',  night: true},
  muhafiz:   {name: 'Muhafız',    team: 'koy',  night: true},
  muhtar:    {name: 'Muhtar',     team: 'koy',  night: false},
  serikatil: {name: 'Seri Katil', team: 'tarafsiz', night: true},
  deli:      {name: 'Deli',       team: 'tarafsiz', night: false},
  temizlikci:{name: 'Temizlikçi', team: 'vamp', night: true},
  cadi:      {name: 'Cadı',       team: 'koy',  night: true},
  avci:      {name: 'Avcı',       team: 'koy',  night: false},
  copcatan:  {name: 'Çöpçatan',   team: 'koy',  night: true},
  barmen:    {name: 'Barmen',     team: 'koy',  night: true},
  medyum:    {name: 'Medyum',     team: 'koy',  night: false},
  lanetli:   {name: 'Lanetli',    team: 'koy',  night: false},
  cirak:     {name: 'Çırak Kâhin', team: 'koy', night: false},
  alfa:      {name: 'Alfa Vampir', team: 'vamp', night: true},
  genc:      {name: 'Genç Vampir', team: 'vamp', night: true},
  vkahin:    {name: 'Vampir Kâhini', team: 'vamp', night: true},
  nine:      {name: 'Huysuz Nine', team: 'koy', night: true},
  gardiyan:  {name: 'Gardiyan',   team: 'koy',  night: true},
  saglam:    {name: 'Sağlam Adam', team: 'koy', night: false},
  aptal:     {name: 'Köy Aptalı', team: 'koy',  night: false},
  silahsor:  {name: 'Silahşör',   team: 'koy',  night: false},
  kardes:    {name: 'Kardeş',     team: 'koy',  night: false},
  kizil:     {name: 'Kızıl Kadın', team: 'koy', night: true},
  kundakci:  {name: 'Kundakçı',   team: 'tarafsiz', night: true},
  kelle:     {name: 'Kelle Avcısı', team: 'tarafsiz', night: false},
};
const SPECIAL = ['vampir', 'alfa', 'genc', 'vkahin', 'temizlikci', 'serikatil', 'kundakci', 'deli', 'kelle', 'muhtar', 'doktor', 'kahin', 'dedektif', 'imam', 'muhafiz', 'cadi', 'avci',
  'copcatan', 'barmen', 'medyum', 'lanetli', 'cirak', 'nine', 'gardiyan', 'saglam', 'aptal', 'silahsor', 'kardes', 'kizil'];
export const AVATAR_COUNT = 24, COLOR_COUNT = 10;

/* ---------- Köstebek kelime bankası: [kategori, kelime, benzer kelime] ---------- */
const WORDS = [
  ['Mekân', 'Kütüphane', 'Kitapçı'], ['Mekân', 'Hastane', 'Eczane'], ['Mekân', 'Havalimanı', 'Otogar'], ['Mekân', 'Sinema', 'Tiyatro'],
  ['Mekân', 'Plaj', 'Havuz'], ['Mekân', 'Okul', 'Dershane'], ['Mekân', 'Berber', 'Kuaför'], ['Mekân', 'Lunapark', 'Hayvanat Bahçesi'],
  ['Mekân', 'Düğün Salonu', 'Konser Alanı'], ['Mekân', 'Hamam', 'Sauna'], ['Mekân', 'Stadyum', 'Spor Salonu'], ['Mekân', 'Müze', 'Sanat Galerisi'],
  ['Yemek', 'Lahmacun', 'Pide'], ['Yemek', 'Mantı', 'Ravioli'], ['Yemek', 'Baklava', 'Künefe'], ['Yemek', 'Hamburger', 'Tost'],
  ['Yemek', 'Pizza', 'Lahmacun'], ['Yemek', 'Sushi', 'Çiğ Köfte'], ['Yemek', 'Menemen', 'Omlet'], ['Yemek', 'Dondurma', 'Muhallebi'],
  ['Yemek', 'İskender', 'Döner'], ['Yemek', 'Kokoreç', 'Midye Dolma'], ['Yemek', 'Simit', 'Poğaça'], ['Yemek', 'Karnıyarık', 'İmam Bayıldı'],
  ['İçecek', 'Ayran', 'Kefir'], ['İçecek', 'Türk Kahvesi', 'Espresso'], ['İçecek', 'Mojito', 'Limonata'], ['İçecek', 'Şalgam', 'Boza'],
  ['İçecek', 'Bira', 'Şarap'], ['İçecek', 'Çay', 'Ihlamur'],
  ['Meslek', 'Pilot', 'Hostes'], ['Meslek', 'Diş Hekimi', 'Doktor'], ['Meslek', 'Aşçı', 'Garson'], ['Meslek', 'İtfaiyeci', 'Polis'],
  ['Meslek', 'Öğretmen', 'Müdür'], ['Meslek', 'Fotoğrafçı', 'Kameraman'], ['Meslek', 'Barmen', 'Barista'], ['Meslek', 'Astronot', 'Pilot'],
  ['Meslek', 'Avukat', 'Hâkim'], ['Meslek', 'Kasap', 'Manav'], ['Meslek', 'DJ', 'Şarkıcı'],
  ['Hayvan', 'Penguen', 'Martı'], ['Hayvan', 'Zürafa', 'Deve'], ['Hayvan', 'Ahtapot', 'Denizanası'], ['Hayvan', 'Kartal', 'Şahin'],
  ['Hayvan', 'Kedi', 'Aslan'], ['Hayvan', 'Yunus', 'Köpekbalığı'], ['Hayvan', 'Kaplumbağa', 'Salyangoz'], ['Hayvan', 'Arı', 'Sinek'],
  ['Eşya', 'Şemsiye', 'Yağmurluk'], ['Eşya', 'Bavul', 'Sırt Çantası'], ['Eşya', 'Saat', 'Takvim'], ['Eşya', 'Ayna', 'Pencere'],
  ['Eşya', 'Gözlük', 'Dürbün'], ['Eşya', 'Mum', 'El Feneri'], ['Eşya', 'Gitar', 'Bağlama'], ['Eşya', 'Yastık', 'Battaniye'],
  ['Eşya', 'Anahtar', 'Kilit'], ['Eşya', 'Tavla', 'Satranç'], ['Eşya', 'Kumanda', 'Telefon'],
  ['Spor', 'Futbol', 'Basketbol'], ['Spor', 'Yüzme', 'Dalış'], ['Spor', 'Kayak', 'Snowboard'], ['Spor', 'Boks', 'Güreş'],
  ['Spor', 'Tenis', 'Masa Tenisi'], ['Spor', 'Bowling', 'Bilardo'], ['Spor', 'Okçuluk', 'Dart'],
  ['Ulaşım', 'Vapur', 'Sandal'], ['Ulaşım', 'Metro', 'Tramvay'], ['Ulaşım', 'Uçak', 'Helikopter'], ['Ulaşım', 'Bisiklet', 'Motosiklet'],
  ['Ulaşım', 'Taksi', 'Dolmuş'], ['Ulaşım', 'Teleferik', 'Asansör'],
  ['Doğa', 'Volkan', 'Dağ'], ['Doğa', 'Şelale', 'Nehir'], ['Doğa', 'Çöl', 'Kumsal'], ['Doğa', 'Gökkuşağı', 'Şimşek'],
  ['Doğa', 'Orman', 'Park'], ['Doğa', 'Ay', 'Güneş'],
  ['Etkinlik', 'Düğün', 'Nişan'], ['Etkinlik', 'Doğum Günü', 'Yılbaşı'], ['Etkinlik', 'Konser', 'Festival'], ['Etkinlik', 'Kamp', 'Piknik'],
  ['Etkinlik', 'Bayram', 'Tatil'], ['Etkinlik', 'Mezuniyet', 'Karne Günü'],
];

/* ---------- Bilgi yarışması soru bankası: [soru, [şıklar], doğru şık (0-3)] ---------- */
const QUESTIONS = [
  ['Türkiye\'nin başkenti neresidir?', ['İstanbul', 'Ankara', 'İzmir', 'Bursa'], 1],
  ['Pamukkale travertenleri hangi ildedir?', ['Aydın', 'Muğla', 'Denizli', 'Uşak'], 2],
  ['Bir futbol takımında sahada kaç oyuncu bulunur?', ['9', '10', '11', '12'], 2],
  ['Mona Lisa tablosunu kim yapmıştır?', ['Michelangelo', 'Leonardo da Vinci', 'Van Gogh', 'Picasso'], 1],
  ['Dünyanın en büyük okyanusu hangisidir?', ['Atlas', 'Hint', 'Arktik', 'Büyük (Pasifik)'], 3],
  ['Suyun kimyasal formülü nedir?', ['CO₂', 'H₂O', 'O₂', 'NaCl'], 1],
  ['Bir yılda kaç gün vardır (artık olmayan yıl)?', ['360', '364', '365', '366'], 2],
  ['Güneş sistemindeki en büyük gezegen hangisidir?', ['Satürn', 'Jüpiter', 'Neptün', 'Dünya'], 1],
  ['İstanbul\'u Avrupa ve Asya olarak ikiye ayıran boğaz hangisidir?', ['Çanakkale', 'İstanbul Boğazı', 'Cebelitarık', 'Hürmüz'], 1],
  ['Margarita kokteylinin ana içkisi nedir?', ['Votka', 'Rom', 'Tekila', 'Cin'], 2],
  ['Mojito kokteylinin içinde hangi yeşil yaprak bulunur?', ['Fesleğen', 'Nane', 'Maydanoz', 'Roka'], 1],
  ['Espresso hangi ülkenin kahve geleneğinden gelir?', ['Fransa', 'Brezilya', 'İtalya', 'Kolombiya'], 2],
  ['Pizza Margherita\'daki üç renk hangi ülkenin bayrağını temsil eder?', ['İspanya', 'İtalya', 'Meksika', 'Macaristan'], 1],
  ['Bir satranç tahtasında kaç kare vardır?', ['36', '49', '64', '81'], 2],
  ['"Gökyüzü neden mavidir?" sorusunun cevabı hangi olaydır?', ['Kırılma', 'Saçılma', 'Yansıma', 'Soğurma'], 1],
  ['Türkiye\'nin en yüksek dağı hangisidir?', ['Erciyes', 'Uludağ', 'Ağrı Dağı', 'Süphan'], 2],
  ['Hangi gezegen "Kızıl Gezegen" olarak bilinir?', ['Venüs', 'Mars', 'Merkür', 'Jüpiter'], 1],
  ['Bir örümceğin kaç bacağı vardır?', ['6', '8', '10', '12'], 1],
  ['Olimpiyat bayrağında kaç halka vardır?', ['4', '5', '6', '7'], 1],
  ['"Kuzey Işıkları"nın diğer adı nedir?', ['Aurora', 'Nebula', 'Galaksi', 'Meteor'], 0],
  ['Türkiye Cumhuriyeti hangi yıl ilan edilmiştir?', ['1920', '1922', '1923', '1925'], 2],
  ['İnsan vücudundaki en büyük organ hangisidir?', ['Karaciğer', 'Akciğer', 'Deri', 'Beyin'], 2],
  ['Bir haftada kaç saat vardır?', ['148', '158', '168', '178'], 2],
  ['Şampanya adını hangi ülkedeki bölgeden alır?', ['İtalya', 'Fransa', 'İspanya', 'Portekiz'], 1],
  ['Tavlada kaç pul ile oynanır (oyuncu başına)?', ['12', '15', '16', '18'], 1],
  ['Basketbolda üç sayılık atış hangi çizginin dışından yapılır?', ['Serbest atış', 'Orta saha', 'Üç sayı çizgisi', 'Dip çizgi'], 2],
  ['Romeo ve Juliet\'in yazarı kimdir?', ['Charles Dickens', 'William Shakespeare', 'Victor Hugo', 'Tolstoy'], 1],
  ['Hangi hayvan karada yaşayan en hızlı hayvandır?', ['Aslan', 'Çita', 'At', 'Ceylan'], 1],
  ['Nasreddin Hoca hangi ilimizle özdeşleşmiştir?', ['Konya', 'Eskişehir (Sivrihisar)', 'Kayseri', 'Bolu'], 1],
  ['Bir dakikada kaç saniye vardır?', ['30', '60', '90', '100'], 1],
  ['Piyanoda kaç tuş bulunur (standart)?', ['76', '82', '88', '92'], 2],
  ['Dünya\'nın uydusunun adı nedir?', ['Phobos', 'Ay', 'Titan', 'Europa'], 1],
  ['"Çay" kelimesi hangi dilden gelmiştir?', ['Arapça', 'Farsça', 'Çince', 'Hintçe'], 2],
  ['Kapadokya\'daki ünlü kaya oluşumlarına ne denir?', ['Peri bacası', 'Sarkıt', 'Traverten', 'Kanyon'], 0],
  ['Hangi meyve "C vitamini deposu" olarak bilinen narenciyedir?', ['Elma', 'Muz', 'Portakal', 'Üzüm'], 2],
  ['Gökkuşağında kaç renk vardır?', ['5', '6', '7', '8'], 2],
  ['Ampulü ticari olarak yaygınlaştıran mucit kimdir?', ['Tesla', 'Edison', 'Newton', 'Bell'], 1],
  ['Bir futbol maçı normal süresi kaç dakikadır?', ['80', '90', '100', '120'], 1],
  ['Efes Antik Kenti hangi ildedir?', ['İzmir', 'Aydın', 'Muğla', 'Manisa'], 0],
  ['Kahvenin anavatanı olarak kabul edilen ülke hangisidir?', ['Brezilya', 'Etiyopya', 'Kolombiya', 'Yemen'], 1],
  ['Hangi enstrüman yaylı çalgıdır?', ['Flüt', 'Keman', 'Trompet', 'Davul'], 1],
  ['Bir üçgenin iç açıları toplamı kaç derecedir?', ['90', '180', '270', '360'], 1],
  ['"Hamlet" hangi ülkenin prensidir?', ['İngiltere', 'Danimarka', 'İsveç', 'Norveç'], 1],
  ['Türk Lirası\'nın simgesi hangisidir?', ['₺', '€', '£', '¥'], 0],
  ['Hangi gezegenin belirgin halkaları vardır?', ['Mars', 'Satürn', 'Venüs', 'Merkür'], 1],
  ['Tiramisu hangi mutfağın tatlısıdır?', ['Fransız', 'İtalyan', 'Yunan', 'İspanyol'], 1],
  ['Bir düzine kaç tanedir?', ['10', '12', '20', '24'], 1],
  ['Dünyanın en uzun nehri olarak bilinen hangisidir?', ['Amazon', 'Nil', 'Mississippi', 'Tuna'], 1],
  ['Hangisi bir Beatles üyesi değildir?', ['John Lennon', 'Paul McCartney', 'Mick Jagger', 'Ringo Starr'], 2],
  ['İnsanın kaç tane süt dişi vardır?', ['16', '20', '24', '32'], 1],
  ['Denizli\'nin simgesi olan hayvan hangisidir?', ['Kartal', 'Horoz', 'Kurt', 'Aslan'], 1],
  ['Bowling\'de tüm lobutları ilk atışta devirmeye ne denir?', ['Spare', 'Strike', 'Split', 'Gutter'], 1],
  ['Mercimek çorbasının ana malzemesi hangisidir?', ['Nohut', 'Mercimek', 'Fasulye', 'Bulgur'], 1],
  ['Hangisi bir Nobel ödülü dalı değildir?', ['Fizik', 'Edebiyat', 'Matematik', 'Kimya'], 2],
  ['Gin hangi bitkinin meyvesiyle tatlandırılır?', ['Ardıç', 'Kekik', 'Anason', 'Lavanta'], 0],
  ['Rakının kendine has aroması hangi bitkiden gelir?', ['Nane', 'Anason', 'Kimyon', 'Rezene'], 1],
];

/* ---------- Yardımcılar ---------- */
const now = () => Date.now();
const shuffle = a => { for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const norm = s => String(s || '').toLocaleLowerCase('tr').replace(/[^a-zçğıöşüâîû0-9]/g, '');
const flat = s => norm(s).replace(/[çğıöşüâîû]/g, c => ({ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u'})[c]);
function lev(a, b){ const d = Array.from({length: a.length + 1}, (_, i) => [i]); for(let j = 1; j <= b.length; j++) d[0][j] = j;
  for(let i = 1; i <= a.length; i++) for(let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
// Tahmin eşleşmesi: büyük/küçük harf, Türkçe karakter (u/ü, s/ş…) ve uzun kelimelerde tek harf hatası sorun değil
const sameWord = (a, b) => { const x = flat(a), y = flat(b); return !!x && (x === y || (y.length >= 6 && lev(x, y) <= 1)); };
export const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const rid = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);

export function newRoom(code){
  return {code, created: now(), active: now(), seq: 0, msgSeq: 0, players: {}, game: null, phase: 'lobby', paused: false, chatLock: false,
    timer: null, ann: null, chat: [], log: [], vk: null, kos: null, quiz: null, tv: {scene: 'auto', text: '', ts: 0},
    score: {}, awards: [], teams: [], teamTotals: {},
    settings: {vk: {roles: {}}, kos: {moles: 1, mode: 'bilmez', cat: ''}, quiz: {count: 10, secs: 20, teamMode: 'ort'}}};
}

// Eski sürümde açılmış odaları yeni alanlarla tamamla
export function upgrade(g){
  if(!g) return g;
  g.score = g.score || {}; g.awards = g.awards || []; g.teams = g.teams || []; g.teamTotals = g.teamTotals || {};
  g.settings.quiz.teamMode = g.settings.quiz.teamMode || 'ort';
  if(g.vk){ const v = g.vk; v.bonus = v.bonus || {}; v.found = v.found || {}; v.start = v.start || {...v.roles}; v.potions = v.potions || {}; v.witch = v.witch || {}; v.janUses = v.janUses || {}; v.lovers = v.lovers || null; v.hunt = v.hunt || null;
    for(const k of ['marks', 'lives', 'bullets', 'gunDay', 'noVote', 'idiot', 'kelle']) v[k] = v[k] || {}; v.doused = v.doused || []; }
  if(g.kos){ g.kos.goodVotes = g.kos.goodVotes || {}; g.kos.ids = g.kos.ids || Object.keys(g.players); }
  return g;
}
const players = g => Object.values(g.players).filter(p => !p.kicked);
const alivePlayers = g => players(g).filter(p => p.alive && !p.spect);
const nameOf = (g, id) => g.players[id] ? g.players[id].name : '?';

function announce(g, text, kind){
  g.ann = {text, kind: kind || 'info', ts: now()};
  sysChat(g, text, 'all');
}
export function sysChat(g, text, ch){
  g.chat.push({id: ++g.msgSeq, ch: ch || 'all', sys: true, text, ts: now()});
  if(g.chat.length > 400) g.chat.splice(0, g.chat.length - 400);
  g._newMsgs = (g._newMsgs || []).concat(g.chat[g.chat.length - 1]);
}
function logm(g, text){ g.log.push({ts: now(), text}); if(g.log.length > 200) g.log.shift(); }

/* ---------- Oyuncular ---------- */
export function join(g, name, av, col){
  name = clean(name, 16) || 'Misafir';
  const taken = new Set(players(g).map(p => p.name.toLocaleLowerCase('tr')));
  let n = name, k = 2;
  while(taken.has(n.toLocaleLowerCase('tr'))) n = name.slice(0, 13) + ' ' + (k++);
  const id = 'p' + (++g.seq);
  const inGame = g.game && g.phase !== 'lobby' && g.game !== 'quiz';
  g.players[id] = {id, num: g.seq, name: n, av: avIdx(av), col: colIdx(col), token: rid(), joined: now(), alive: true, spect: !!inGame, kicked: false};
  if(g.game === 'quiz' && g.quiz && g.quiz.score[id] === undefined) g.quiz.score[id] = 0;
  sysChat(g, n + ' odaya katıldı' + (inGame ? ' (oyun bitince katılacak)' : '') + '.', 'all');
  return g.players[id];
}
const avIdx = v => Math.max(0, Math.min(AVATAR_COUNT - 1, v | 0));
const colIdx = v => Math.max(0, Math.min(COLOR_COUNT - 1, v | 0));
export function updateProfile(g, p, m){
  if(m.av !== undefined) p.av = avIdx(m.av);
  if(m.col !== undefined) p.col = colIdx(m.col);
}

/* ---------- Sohbet ---------- */
export function chatAccess(g, p, isMod){
  // Hangi kanalları görebilir / yazabilir
  if(isMod) return {read: ['all', 'vamp', 'dead'], write: ['all', 'vamp', 'dead']};
  const read = ['all'], write = [];
  const vk = g.game === 'vk' && g.vk && g.phase !== 'lobby';
  const dead = vk && !p.alive && !p.spect;
  const night = g.phase === 'night';
  if(!g.chatLock && !g.paused && !night && (p.alive || !vk || p.spect) && !dead) write.push('all');
  if(vk && ROLES[g.vk.roles[p.id]] && ROLES[g.vk.roles[p.id]].team === 'vamp'){
    read.push('vamp');
    if(p.alive && night && !g.paused) write.push('vamp');
  }
  if(dead || (vk && p.spect)){ read.push('dead'); write.push('dead'); }
  else if(vk && p.alive && g.vk.roles[p.id] === 'medyum'){ read.push('dead'); if(night && !g.paused) write.push('dead'); }   // Medyum ölülerle konuşur
  return {read, write};
}
export function addChat(g, p, isMod, ch, text){
  text = clean(text, 300);
  if(!text) return null;
  const acc = chatAccess(g, p, isMod);
  if(!acc.write.includes(ch)) return 'Şu an bu kanala yazamazsın.';
  const m = {id: ++g.msgSeq, ch, ts: now(), text};
  if(isMod){ m.mod = true; m.name = 'Moderatör'; }
  else { m.from = p.id; m.name = p.name; m.av = p.av; m.col = p.col; }
  g.chat.push(m);
  if(g.chat.length > 400) g.chat.splice(0, g.chat.length - 400);
  g._newMsgs = (g._newMsgs || []).concat(m);
  return null;
}

/* ---------- Gece puan tablosu ----------
   Vampir Köylü ve Köstebek bireysel puan verir; Quiz Night bireysel ve takım puanı tutar.
   Kurallar Etkinlik sayfasında "Puanlama ve ödüller" bölümünde yazılıdır. */
export const POINTS = {
  vk:  {win: 3, vampWin: 4, alive: 1, solo: 6, goodVote: 1, find: 1},
  kos: {win: 2, alive: 1, goodVote: 1, moleWin: 5},
};
function sc(g, id){
  if(!g.score) g.score = {};
  return g.score[id] || (g.score[id] = {vk: 0, kos: 0, quiz: 0, adj: 0, games: 0, wins: 0});
}
const total = r => r.vk + r.kos + r.adj;
function bonus(map, id, n){ map[id] = (map[id] || 0) + n; }
// items: {id: {pts, why[]}} ; ids: oyuna katılan herkes ; winners: kazananlar
function award(g, game, ids, winners, items, title){
  const list = [];
  for(const id of ids){
    if(!g.players[id]) continue;
    const r = sc(g, id), it = items[id] || {pts: 0, why: []};
    r.games++; if(winners.includes(id)) r.wins++;
    r[game] += it.pts;
    list.push({id, pts: it.pts, why: it.why, win: winners.includes(id)});
  }
  list.sort((a, b) => b.pts - a.pts);
  g.awards.push({game, ts: now(), title, items: list});
  if(g.awards.length > 30) g.awards.shift();
  logm(g, 'Puanlar (' + title + '): ' + list.filter(x => x.pts).map(x => nameOf(g, x.id) + ' +' + x.pts).join(', '));
}
function addPts(items, id, pts, why){ if(!pts) return; const it = items[id] || (items[id] = {pts: 0, why: []}); it.pts += pts; it.why.push(why + ' +' + pts); }
export function board(g){
  return Object.entries(g.score || {}).filter(([id]) => g.players[id] && !g.players[id].kicked)
    .map(([id, r]) => ({id, vk: r.vk, kos: r.kos, quiz: r.quiz, adj: r.adj, t: total(r), games: r.games, wins: r.wins}))
    .sort((a, b) => b.t - a.t || b.wins - a.wins || b.quiz - a.quiz || nameOf(g, a.id).localeCompare(nameOf(g, b.id), 'tr'));
}
export function teamBoard(g, live){
  // live: o anki quiz oyununun takım puanı ; değilse gecenin toplamı
  const z = g.quiz, mode = g.settings.quiz.teamMode === 'top' ? 'top' : 'ort';
  return (g.teams || []).map(t => {
    const mem = players(g).filter(p => p.team === t.id);
    let s = 0;
    if(live && z){ const v = mem.map(p => z.score[p.id] || 0); s = v.length ? (mode === 'top' ? v.reduce((a, b) => a + b, 0) : Math.round(v.reduce((a, b) => a + b, 0) / v.length)) : 0; }
    else s = (g.teamTotals || {})[t.id] || 0;
    return {id: t.id, name: t.name, col: t.col, s, n: mem.length};
  }).sort((a, b) => b.s - a.s || b.n - a.n);
}

/* ---------- Zamanlayıcı ---------- */
function setTimer(g, secs, kind){ g.timer = secs > 0 ? {end: now() + secs * 1000, left: null, total: secs, kind: kind || 'phase'} : null; }
// Vampir Köylü aşama süreleri (sn, 0 = süre yok). Yalnızca göstergedir: bitince hiçbir şey kendiliğinden olmaz, oyunu moderatör ilerletir.
const VK_TIMES = {night: 60, day: 180, vote: 60};
const vkTimes = g => ({...VK_TIMES, ...(g.settings.vk.times || {})});
function phaseTimer(g){ setTimer(g, vkTimes(g)[g.phase] || 0, 'phase'); }
function pauseTimer(g){ if(g.timer && g.timer.end){ g.timer.left = Math.max(0, g.timer.end - now()); g.timer.end = null; } }
function resumeTimer(g){ if(g.timer && g.timer.left != null){ g.timer.end = now() + g.timer.left; g.timer.left = null; } }
export function nextDeadline(g){ return g.timer && g.timer.end && g.timer.kind === 'quiz' ? g.timer.end : null; }

/* =====================================================================
   VAMPİR KÖYLÜ
   ===================================================================== */
export function suggestRoles(n){
  // Kişi sayısına göre önerilen dağılım (moderatör değiştirebilir). Sıra: önce temel roller, kalabalıkta yenileri.
  const r = {vampir: Math.max(1, Math.round(n / 4.5))};
  const add = [[5, 'doktor'], [6, 'kahin'], [7, 'avci'], [8, 'muhtar'], [9, 'deli'], [10, 'serikatil'], [11, 'cadi'], [12, 'dedektif'],
    [13, 'lanetli'], [14, 'imam'], [15, 'temizlikci'], [16, 'muhafiz'], [17, 'copcatan'], [18, 'barmen'], [19, 'medyum'], [20, 'cirak']];
  for(const [min, k] of add) if(n >= min) r[k] = 1;
  return r;
}

/* ---------- Dengeli rastgele dağılım ----------
   Her rolün bir güç değeri var (köy için +, kötüler için −). Vampir takımı ≈ kişi/4.5, kalabalıkta 1–2 tarafsız.
   Köyün özel rolleri rastgele seçilir; yüzlerce deneme arasından toplam gücü dengeye en yakın olan seçilir. */
export const ROLE_VALUE = {
  koylu: 1, doktor: 4, kahin: 7, cirak: 3, dedektif: 6, muhtar: 3, imam: 4, muhafiz: 3, cadi: 5, avci: 3, copcatan: 1, barmen: 2, medyum: 2,
  lanetli: -2, kardes: 2, nine: 3, gardiyan: 4, saglam: 3, aptal: 2, silahsor: 4, kizil: 3,
  vampir: -6, alfa: -8, genc: -7, vkahin: -6, temizlikci: -5, serikatil: -7, kundakci: -7, deli: -2, kelle: -3,
};
const VILLAGE_POOL = {kahin: 5, doktor: 5, avci: 3, cadi: 3, muhtar: 2, dedektif: 2, gardiyan: 2, muhafiz: 2, imam: 2, saglam: 2, silahsor: 2,
  kizil: 2, nine: 2, aptal: 2, barmen: 1, medyum: 1, copcatan: 1, lanetli: 1, kardes: 1, cirak: 1};
const VAMP_POOL = {vampir: 4, alfa: 1, genc: 1, temizlikci: 1, vkahin: 1};
const SOLO_POOL = {serikatil: 3, kundakci: 2, deli: 2, kelle: 2};
function wpick(pool, skip){
  const ks = Object.keys(pool).filter(k => !skip(k)); if(!ks.length) return null;
  let t = Math.random() * ks.reduce((a, k) => a + pool[k], 0);
  for(const k of ks){ t -= pool[k]; if(t <= 0) return k; }
  return ks[ks.length - 1];
}
// allSpecial: düz köylü olmaz, herkese özel bir rol düşer
export function drawRoles(n, allSpecial){
  let best = null, bestD = 1e9;
  for(let tries = 0; tries < 400; tries++){
    const r = {}, add = (k, c) => r[k] = (r[k] || 0) + (c || 1);
    // Vampir takımı: en az yarısı ısıran vampir olsun
    const vt = Math.max(1, Math.round(n / 4.5));
    add('vampir');
    for(let i = 1; i < vt; i++){
      const biters = (r.vampir || 0) + (r.alfa || 0) + (r.genc || 0);
      let k = wpick(VAMP_POOL, k => k !== 'vampir' && r[k]);
      if((k === 'temizlikci' || k === 'vkahin') && biters < Math.ceil(vt * .6)) k = 'vampir';
      add(k);
    }
    // Tarafsızlar
    const ns = n >= 18 ? 2 : n >= 9 ? 1 : n >= 7 && Math.random() < .4 ? 1 : 0;
    for(let i = 0; i < ns; i++) add(wpick(SOLO_POOL, k => r[k]));
    // Köy
    let free = n - vt - ns;
    let specials = allSpecial ? free : Math.max(1, Math.round(free * (.5 + Math.random() * .2)));
    while(specials > 0 && free > 0){
      const k = wpick(VILLAGE_POOL, k => r[k] || (k === 'cirak' && !r.kahin) || (k === 'kardes' && (specials < 2 || free < 2)));
      if(!k) break;
      const c = k === 'kardes' ? 2 : 1;
      add(k, c); specials -= c; free -= c;
    }
    if(free > 0) add('koylu', free);
    const score = Object.entries(r).reduce((a, [k, c]) => a + (ROLE_VALUE[k] || 0) * c, 0);
    const d = Math.abs(score - 1) + (allSpecial ? (r.koylu || 0) * 100 : 0);   // köy hafifçe önde olsun
    if(d < bestD){ best = r; bestD = d; if(d <= 1) break; }
  }
  return best;
}
export function roleBalance(r){ return Object.entries(r || {}).reduce((a, [k, c]) => a + (ROLE_VALUE[k] || 0) * c, 0); }

const BITERS = ['vampir', 'alfa', 'genc'];           // gece kurban oylamasına katılan vampirler
const isVampTeam = r => !!ROLES[r] && ROLES[r].team === 'vamp';
const isBad = r => isVampTeam(r) || r === 'serikatil' || r === 'kundakci';
const isKiller = r => BITERS.includes(r) || r === 'serikatil' || r === 'kundakci';
const SEERS = ['kahin', 'dedektif', 'vkahin'];        // gece bir kez bakar, seçim kilitlenir
const SOLO_WIN = ['serikatil', 'kundakci', 'deli', 'kelle'];

function vkStart(g){
  const ps = shuffle(players(g));
  const n = ps.length;
  if(n < 4) return 'Vampir Köylü için en az 4 oyuncu gerekir. Tek başına denemek için "🤖 Test oyuncusu ekle"yi kullan.';
  if(n > 30) return 'Vampir Köylü en çok 30 kişiyle oynanır (şu an ' + n + '). Fazlasını izleyici yapmak için odadan çıkarabilir ya da iki grup yapabilirsin.';
  const random = !!g.settings.vk.random, allSpecial = g.settings.vk.random === 'ozel';
  const cfg = random ? drawRoles(n, allSpecial) : (g.settings.vk.roles || {});
  const deck = [];
  for(const k of SPECIAL){ const c = Math.max(0, Math.min(roleCap(k), cfg[k] | 0)); for(let i = 0; i < c; i++) deck.push(k); }
  if(!deck.some(k => BITERS.includes(k))) return 'En az 1 vampir (Vampir, Alfa Vampir ya da Genç Vampir) seçmelisin.';
  if(deck.length > n) return 'Seçilen rol sayısı (' + deck.length + ') oyuncu sayısından (' + n + ') fazla.';
  if(deck.includes('cirak') && !deck.includes('kahin')) return 'Çırak Kâhin için oyunda Kâhin de olmalı.';
  if(deck.filter(k => k === 'kardes').length === 1) return 'Kardeşler ikili oynanır: 0 ya da 2 seç.';
  while(deck.length < n) deck.push('koylu');
  shuffle(deck);
  const roles = {};
  ps.forEach((p, i) => { roles[p.id] = deck[i]; p.alive = true; p.spect = false; });
  const v = g.vk = {roles, start: {...roles}, random, night: 0, day: 0, acts: {}, vampVotes: {}, info: {}, revealed: {}, votes: {}, lastDoc: null, lastJail: null,
    result: null, winner: null, history: [], bonus: {}, found: {}, lovers: null, potions: {}, witch: {}, janUses: {}, hunt: null,
    marks: {}, lives: {}, bullets: {}, gunDay: {}, doused: [], silenced: null, noVote: {}, idiot: {}, kelle: {}};
  ps.forEach(p => {
    const r = roles[p.id];
    v.info[p.id] = [];
    if(r === 'cadi') v.potions[p.id] = {heal: 1, poison: 1};
    if(r === 'temizlikci') v.janUses[p.id] = 2;
    if(r === 'saglam') v.lives[p.id] = 1;
    if(r === 'silahsor') v.bullets[p.id] = 2;
  });
  const sibs = ps.filter(p => roles[p.id] === 'kardes');
  sibs.forEach(p => v.info[p.id].push({night: 0, text: '👫 Kardeşin: ' + sibs.filter(x => x !== p).map(x => x.name).join(', ') + '. İkiniz de köylüsünüz, birbirinize güvenebilirsiniz.'}));
  ps.filter(p => roles[p.id] === 'kelle').forEach(p => {
    const c = ps.filter(x => x !== p && ROLES[roles[x.id]].team === 'koy');
    if(!c.length) return;
    const t = pick(c); v.kelle[p.id] = t.id;
    v.info[p.id].push({night: 0, text: '🎯 Hedefin: ' + t.name + '. Onu gündüz oylamada astırırsan tek başına kazanırsın.'});
  });
  logm(g, 'Vampir Köylü başladı' + (random ? (allSpecial ? ' (rastgele, sadece özel roller, güç: ' : ' (rastgele dengeli dağılım, güç: ') + roleBalance(cfg) + ')' : '') + ': ' + ps.map(p => p.name + '=' + ROLES[roles[p.id]].name).join(', '));
  vkNight(g);
  return null;
}
const roleCap = k => k === 'vampir' ? 8 : k === 'kardes' ? 2 : 1;
function vkNight(g){
  const v = g.vk;
  v.night++; v.acts = {}; v.vampVotes = {}; v.votes = {}; v.witch = {}; v.silenced = null;
  g.phase = 'night'; phaseTimer(g);
  announce(g, 'Gece ' + v.night + ' başladı. Köy uyuyor… Gece görevi olanlar telefonundan seçimini yapsın.', 'night');
}
export function vkActOptions(g, p){
  // Bu oyuncu gece kimi seçebilir? (null = bu gece görevi yok)
  const v = g.vk; if(!v || g.phase !== 'night' || !p.alive) return null;
  const role = v.roles[p.id]; if(!role || !ROLES[role].night) return null;
  const opts = alivePlayers(g).map(x => x.id);
  const notMe = () => opts.filter(id => id !== p.id);
  if(BITERS.includes(role)) return opts.filter(id => !isVampTeam(v.roles[id]));
  if(role === 'vkahin') return opts.filter(id => !isVampTeam(v.roles[id]));
  if(role === 'temizlikci') return (v.janUses[p.id] || 0) > 0 ? notMe() : null;
  if(role === 'copcatan') return v.night === 1 ? opts : null;
  if(role === 'cadi'){ const pt = v.potions[p.id] || {}; return (pt.heal || pt.poison) ? notMe() : null; }
  if(role === 'doktor') return v.lastDoc ? opts.filter(id => id !== v.lastDoc) : opts;
  if(role === 'gardiyan') return notMe().filter(id => id !== v.lastJail);
  if(role === 'kundakci') return notMe().filter(id => !v.doused.includes(id));
  if(role === 'imam') return opts;
  return notMe();   // serikatil, kahin, dedektif, muhafiz, barmen, nine, kizil
}
function vkAct(g, p, target, target2){
  const v = g.vk, role = v.roles[p.id];
  const opts = vkActOptions(g, p);
  if(!opts) return 'Şu an gece görevin yok.';
  if(target === 'pas' && ['temizlikci', 'barmen', 'gardiyan', 'nine', 'kizil', 'kundakci'].includes(role)){ v.acts[p.id] = 'pas'; return null; }
  if(target === 'ates' && role === 'kundakci'){
    if(!v.doused.some(id => g.players[id] && g.players[id].alive)) return 'Önce birilerini benzinle ıslatmalısın.';
    v.acts[p.id] = 'ates'; return null;
  }
  if(!opts.includes(target)) return 'Bu kişiyi seçemezsin.';
  if(BITERS.includes(role)){ v.vampVotes[p.id] = target; return null; }
  if(SEERS.includes(role) && v.acts[p.id]) return 'Bu gece bakacağın kişiyi zaten seçtin.';
  if(role === 'copcatan'){
    if(!target2 || target2 === target || !opts.includes(target2)) return 'Birbirine âşık olacak iki farklı kişi seç.';
    v.acts[p.id] = [target, target2]; return null;
  }
  v.acts[p.id] = target;
  if(SEERS.includes(role) && !blockerInGame(g)) seerInfo(g, p.id, role, target);   // gücü engelleyen rol yoksa sonuç hemen gelir
  return null;
}
const blockerInGame = g => !!(roleHolder(g, 'barmen') || roleHolder(g, 'gardiyan'));
function seerInfo(g, by, role, t){
  const v = g.vk, tr = v.roles[t], nm = nameOf(g, t);
  if(ROLES[v.roles[by]].team === 'koy' && isBad(tr) && !(v.found[by] || []).includes(t)) (v.found[by] = v.found[by] || []).push(t);
  if(role === 'kahin'){ const ok = ROLES[tr].team === 'koy'; v.info[by].push({night: v.night, text: nm + (ok ? ' → KÖYLÜ 👍' : ' → KÖYLÜ DEĞİL 👎'), good: ok}); }
  else v.info[by].push({night: v.night, text: nm + ' → ' + ROLES[tr].name, role: tr});
}
// Genç Vampir: öldüğünde yanında götüreceği kişi
function vkMark(g, p, target){
  const v = g.vk;
  if(g.phase !== 'night' || !p.alive || v.roles[p.id] !== 'genc') return 'Şu an intikam hedefi seçemezsin.';
  const opts = vkActOptions(g, p) || [];
  if(!opts.includes(target)) return 'Bu kişiyi seçemezsin.';
  v.marks[p.id] = target; return null;
}
function vkWitch(g, p, m){
  const v = g.vk;
  if(g.phase !== 'night' || !p.alive || v.roles[p.id] !== 'cadi') return 'Şu an iksir kullanamazsın.';
  const pt = v.potions[p.id] || {};
  const heal = !!m.heal && pt.heal > 0;
  const poison = m.poison && pt.poison > 0 && g.players[m.poison] && g.players[m.poison].alive && m.poison !== p.id ? m.poison : null;
  if(m.heal && !heal) return 'İyileştirme iksirin kalmadı.';
  if(m.poison && !poison) return 'Zehri bu kişiye kullanamazsın.';
  v.witch[p.id] = {heal, poison};
  return null;
}
function vampTarget(g, dry, blocked){
  const v = g.vk, cnt = {};
  for(const [vid, t] of Object.entries(v.vampVotes)){
    if(!g.players[vid] || !g.players[vid].alive || !g.players[t] || !g.players[t].alive) continue;
    if(blocked && blocked.has(vid)) continue;
    cnt[t] = (cnt[t] || 0) + (v.roles[vid] === 'alfa' ? 2 : 1);   // Alfa Vampirin oyu 2 sayılır
  }
  const max = Math.max(0, ...Object.values(cnt));
  if(!max) return null;
  const top = Object.keys(cnt).filter(k => cnt[k] === max);
  if(top.length === 1) return top[0];
  if(dry) return {tie: top};
  return pick(top);
}
function roleHolder(g, role){ return alivePlayers(g).find(p => g.vk.roles[p.id] === role); }

export function vkResolve(g, dry){
  // Gece sonucu. dry: yalnızca önizleme (moderatör için), hiçbir şeyi değiştirmez.
  const v = g.vk, notes = [], nm = id => nameOf(g, id);
  const raw = role => { const h = roleHolder(g, role); if(!h) return {by: null, t: null}; const t = v.acts[h.id]; return {by: h.id, t: t && t !== 'pas' ? t : null}; };
  // Engelleyenler: Barmen sarhoş eder, Gardiyan hapse atar (hapisteki korunur da)
  const bar = raw('barmen'), jail = raw('gardiyan');
  const blocked = new Set([bar.t, jail.t].filter(Boolean));
  if(bar.t) notes.push('Barmen, ' + nm(bar.t) + ' kişisini sarhoş etti: bu gece gücü çalışmaz.');
  if(jail.t) notes.push('Gardiyan, ' + nm(jail.t) + ' kişisini hapse attı: bu gece korunuyor ve gücünü kullanamaz.');
  const act = role => { const a = raw(role); return a.by && blocked.has(a.by) ? {by: a.by, t: null, blocked: true} : a; };
  let vt = vampTarget(g, dry, blocked);
  if(vt && vt.tie){ notes.push('Vampir oyları eşit: ' + vt.tie.map(nm).join(' / ') + ' (sabah rastgele biri seçilir)'); vt = null; }
  const sk = act('serikatil'), doc = act('doktor'), guard = act('muhafiz'), imam = act('imam'), jan = act('temizlikci'), cup = act('copcatan');
  const kz = act('kizil'), nine = act('nine'), kund = act('kundakci');
  const wh = roleHolder(g, 'cadi'), wa = wh && !blocked.has(wh.id) ? (v.witch[wh.id] || null) : null;
  const dead = new Map();   // id -> {hidden, why}
  const kill = (id, hidden, why) => { if(id && !dead.has(id)) dead.set(id, {hidden, why}); };
  const converts = [], tough = [];
  function survive(t){
    if(v.roles[t] === 'saglam' && (v.lives[t] || 0) > 0 && !tough.includes(t)){ tough.push(t); notes.push('Sağlam Adam ' + nm(t) + ' saldırıya dayandı (son canı gitti).'); return true; }
    return false;
  }
  function attack(t, by){
    if(!t) return;
    const tn = nm(t), who = by === 'vamp' ? 'vampir' : 'seri katil';
    if(jail.t === t){ notes.push('Gardiyan, hapisteki ' + tn + ' kişisini ' + who + ' saldırısından korudu.'); return; }
    if(kz.by === t && kz.t){ notes.push('Kızıl Kadın ' + tn + ' evde değildi; ' + who + ' saldırısı boşa gitti.'); return; }
    if(by === 'vamp' && v.roles[t] === 'serikatil'){ notes.push('Vampirler Seri Katil ' + tn + ' üzerine gitti ama ona işlemez.'); return; }
    if(by === 'vamp' && imam.t === t){
      const burners = Object.keys(v.vampVotes).filter(id => v.vampVotes[id] === t && g.players[id].alive && !blocked.has(id));
      const b = burners.length ? (dry ? burners[0] : pick(burners)) : null;
      notes.push('İmam, ' + tn + ' kişisini kutsamıştı: vampir saldırısı boşa gitti' + (b ? ', ' + ROLES[v.roles[b]].name + ' ' + nm(b) + ' yanarak öldü' : '') + '.');
      if(b) kill(b, false, 'yandı (İmam)');
      return;
    }
    if(by === 'vamp' && wa && wa.heal){ notes.push('Cadı, iyileştirme iksiriyle ' + tn + ' kişisini kurtardı.'); return; }
    if(doc.t === t){ notes.push('Doktor, ' + tn + ' kişisini ' + who + ' saldırısından kurtardı.'); return; }
    if(guard.t === t && guard.by && guard.by !== t){
      notes.push('Muhafız ' + nm(guard.by) + ', korumasındaki ' + tn + ' yerine öldü.');
      kill(guard.by, by === 'sk', 'muhafız olarak öldü'); return;
    }
    if(by === 'vamp' && v.roles[t] === 'lanetli'){ notes.push('Vampirler Lanetli ' + tn + ' kişisini ısırdı: ölmedi, vampire dönüştü!'); converts.push(t); return; }
    if(survive(t)) return;
    kill(t, by === 'sk', by === 'vamp' ? 'vampir saldırısı' : 'seri katil');
  }
  attack(vt, 'vamp');
  attack(sk.t, 'sk');
  // Kundakçı: ateşlerse benzinle ıslattığı herkes yanar
  let fire = false;
  if(kund.by && v.acts[kund.by] === 'ates' && !blocked.has(kund.by)){
    fire = true;
    const burn = v.doused.filter(id => g.players[id] && g.players[id].alive && id !== jail.t);
    notes.push('🔥 Kundakçı ateşi yaktı! Yananlar: ' + (burn.map(nm).join(', ') || 'kimse'));
    burn.forEach(id => kill(id, false, 'yangın (Kundakçı)'));
  }
  if(wa && wa.poison){ notes.push('Cadı, ' + nm(wa.poison) + ' kişisini zehirledi.'); if(!survive(wa.poison)) kill(wa.poison, false, 'zehir (Cadı)'); }
  // Kızıl Kadın: ziyaret ettiği evde saldırı olursa ya da bir katili ziyaret ederse ölür
  if(kz.by && kz.t && !dead.has(kz.by)){
    if(dead.has(kz.t) && ['vampir saldırısı', 'seri katil'].includes(dead.get(kz.t).why)){ notes.push('Kızıl Kadın ' + nm(kz.by) + ', ziyaret ettiği ' + nm(kz.t) + ' ile birlikte öldü.'); kill(kz.by, false, 'ziyaret ettiği evde öldü'); }
    else if(isKiller(v.roles[kz.t])){ notes.push('Kızıl Kadın ' + nm(kz.by) + ' bir katili (' + nm(kz.t) + ') ziyaret etti ve öldü.'); kill(kz.by, false, 'katili ziyaret etti'); }
  }
  // Âşıklar: biri ölürse diğeri de aşk acısından ölür
  const lovers = v.lovers || (cup.t && Array.isArray(cup.t) ? cup.t : null);
  if(lovers){ for(let i = 0; i < 2; i++){ const [a, b] = i ? [lovers[1], lovers[0]] : lovers; if(dead.has(a) && !dead.has(b) && g.players[b] && g.players[b].alive){ notes.push(nm(b) + ', âşığı ' + nm(a) + ' ölünce aşk acısından öldü.'); kill(b, false, 'aşk acısı'); } } }
  // Temizlikçi: seçtiği kişi bu gece ölürse rolü kimseye açıklanmaz
  let cleaned = null;
  if(jan.t && dead.has(jan.t)){ cleaned = jan.t; dead.get(jan.t).hidden = true; notes.push('Temizlikçi, ' + nm(jan.t) + ' kişisinin cesedini temizledi: rolü gizli kalacak.'); }
  if(nine.t) notes.push('Huysuz Nine, ' + nm(nine.t) + ' kişisini susturdu: yarın oy veremez.');
  if(kund.t && !fire) notes.push('Kundakçı, ' + nm(kund.t) + ' kişisinin evini benzinle ıslattı.');
  if(dry) return {vt, sk: sk.t, doc: doc.t, guard: guard.t, imam: imam.t, bar: bar.t, jail: jail.t, witch: wa, jan: jan.t, deaths: [...dead].map(([id, d]) => ({id, ...d})), notes, converts};

  // ---- Uygula ----
  const deaths = [];
  for(const [id, d] of dead){
    g.players[id].alive = false;
    if(!d.hidden) v.revealed[id] = v.roles[id];
    deaths.push({id, role: d.hidden ? null : v.roles[id]});
  }
  if(doc.by) v.lastDoc = doc.t || null;
  if(jail.by) v.lastJail = jail.t || null;
  if(jail.t && g.players[jail.t].alive) v.info[jail.t].push({night: v.night, text: '🔒 Geceyi Gardiyanın hapsinde geçirdin: korundun ama gücünü kullanamadın.'});
  if(bar.t && g.players[bar.t].alive && !SEERS.includes(v.roles[bar.t])) v.info[bar.t].push({night: v.night, text: '🍺 Barmen seni sarhoş etti; bu gece gücün çalışmadı.'});
  tough.forEach(id => { v.lives[id] = 0; v.info[id].push({night: v.night, text: '💪 Bu gece saldırıya uğradın ama dayandın! Bir daha dayanamazsın.'}); });
  if(wh && wa){ const pt = v.potions[wh.id]; if(wa.heal && vt) pt.heal = 0; if(wa.poison) pt.poison = 0; }
  if(cleaned){ v.janUses[jan.by]--; v.info[jan.by].push({night: v.night, text: nm(cleaned) + ' temizlendi → rolü: ' + ROLES[v.roles[cleaned]].name}); }
  if(nine.t && g.players[nine.t].alive) v.silenced = nine.t;
  if(kund.by){
    if(fire) v.doused = [];
    else if(kund.t && !v.doused.includes(kund.t)){ v.doused.push(kund.t); v.info[kund.by].push({night: v.night, text: '⛽ ' + nm(kund.t) + ' benzinle ıslatıldı.'}); }
  }
  if(!v.lovers && cup.t && Array.isArray(cup.t)){
    v.lovers = cup.t.slice();
    const [a, b] = v.lovers;
    v.info[a].push({night: v.night, text: '💘 ' + nm(b) + ' ile âşık oldunuz! Biriniz ölürse diğeri de ölür.'});
    v.info[b].push({night: v.night, text: '💘 ' + nm(a) + ' ile âşık oldunuz! Biriniz ölürse diğeri de ölür.'});
    v.info[cup.by].push({night: v.night, text: '💘 ' + nm(a) + ' ve ' + nm(b) + ' artık âşık.'});
  }
  // Engelleyen bir rol oyundaysa bakıcıların sonuçları sabah gelir (engellendiyse sonuç yok). Dönüşümden önceki rol görünür.
  if(bar.by || jail.by) for(const role of SEERS){
    const a = act(role); if(!a.by) continue;
    const t = v.acts[a.by]; if(!t || t === 'pas') continue;
    if(a.blocked){ v.info[a.by].push({night: v.night, text: 'Bu gece gücün engellendi (' + (bar.t === a.by ? 'Barmen seni sarhoş etti 🍺' : 'Gardiyanın hapsindeydin 🔒') + '); hiçbir şey göremedin.'}); continue; }
    seerInfo(g, a.by, role, t);
  }
  for(const id of converts){
    v.roles[id] = 'vampir';
    v.info[id].push({night: v.night, text: '🧛 Vampirler seni ısırdı. Artık VAMPİRSİN! Vampir takımıyla kazanırsın.'});
  }
  for(const x of vkCascade(g, deaths.map(d => d.id), notes)) deaths.push({id: x.id, role: x.role});
  v.history.push({night: v.night, deaths: deaths.map(d => d.id), notes});
  logm(g, 'Gece ' + v.night + ': ' + (notes.join(' ') || '') + ' Ölenler: ' + (deaths.map(d => nm(d.id)).join(', ') || 'yok'));
  return deaths;
}
// Ölümlerin ardından olanlar: âşık, Genç Vampirin intikamı, Çırak Kâhin, Avcı, Kelle Avcısı, vampir varisi.
// Yeni ölenleri döndürür ({id, role, why}); rolleri açıklanır.
function vkCascade(g, ids, notes){
  const v = g.vk, out = [], queue = ids.slice(), nm = id => nameOf(g, id);
  const die = (id, why) => { g.players[id].alive = false; v.revealed[id] = v.roles[id]; out.push({id, role: v.roles[id], why}); queue.push(id); if(notes) notes.push(nm(id) + ' öldü (' + why + ').'); };
  while(queue.length){
    const id = queue.shift(), role = v.roles[id];
    if(v.lovers && v.lovers.includes(id)){ const o = v.lovers.find(x => x !== id); if(g.players[o] && g.players[o].alive) die(o, 'aşk acısı'); }
    if(role === 'genc' && v.marks[id] && g.players[v.marks[id]] && g.players[v.marks[id]].alive) die(v.marks[id], 'Genç Vampirin intikamı');
    if(role === 'kahin'){ const c = roleHolder(g, 'cirak'); if(c){ v.roles[c.id] = 'kahin'; v.info[c.id].push({night: v.night, text: '🔮 Kâhin öldü. Artık yeni Kâhin sensin! Her gece birine bakabilirsin.'}); } }
    if(role === 'avci' && !v.hunt && !v.hunted) v.hunt = {by: id};
    for(const [kid, t] of Object.entries(v.kelle)) if(t === id && g.players[kid].alive && v.roles[kid] === 'kelle'){
      v.roles[kid] = 'koylu'; v.info[kid].push({night: v.night, text: '🎯 Hedefin asılmadan öldü. Artık sıradan bir Köylüsün ve köyle birlikte kazanırsın.'});
    }
  }
  // Isıran vampir kalmadıysa yardımcılardan biri vampire dönüşür
  if(!alivePlayers(g).some(p => BITERS.includes(v.roles[p.id]))){
    const j = roleHolder(g, 'temizlikci') || roleHolder(g, 'vkahin');
    if(j){ v.roles[j.id] = 'vampir'; v.info[j.id].push({night: v.night, text: '🧛 Son vampir de öldü. Artık sen vampirsin: geceleri kurban seçersin.'}); }
  }
  return out;
}
function vkMorning(g){
  const v = g.vk;
  const deaths = vkResolve(g, false);
  v.day = v.night;
  v.result = {kind: 'night', night: v.night, deaths, silenced: v.silenced};
  g.phase = 'day'; phaseTimer(g);
  if(!deaths.length) announce(g, 'Günaydın! Bu gece kimse ölmedi.', 'day');
  else announce(g, 'Günaydın! Bu gece ölenler: ' + deaths.map(d => nameOf(g, d.id) + ' (' + (d.role ? ROLES[d.role].name : 'rolü gizli') + ')').join(', ') + '.', 'day');
  if(v.silenced) sysChat(g, '👵 Huysuz Nine ' + nameOf(g, v.silenced) + ' kişisini susturdu: bugün oy veremez.', 'all');
  if(v.hunt) return huntStart(g);
  vkCheckWin(g);
}
function huntStart(g){
  announce(g, '🏹 ' + nameOf(g, g.vk.hunt.by) + ' Avcıydı! Ölmeden önce son bir atış hakkı var… Kimi yanında götürecek?', 'hunt');
}
// Gündüz ölümü (Avcı ya da Silahşör vurdu): rol açıklanır, ardından zincirleme ölümler
function dayKill(g, target){
  const v = g.vk;
  g.players[target].alive = false; v.revealed[target] = v.roles[target];
  return vkCascade(g, [target]).map(x => x.id);
}
function vkShoot(g, p, target){
  const v = g.vk;
  if(!v.hunt || v.hunt.by !== p.id) return 'Şu an atış yapamazsın.';
  if(!g.players[target] || !g.players[target].alive || target === p.id) return 'Bu kişiyi vuramazsın.';
  v.hunt = null; v.hunted = true;
  const extra = dayKill(g, target);
  v.shot = {by: p.id, target, role: v.roles[target], ts: now(), extra, kind: 'avci'};
  logm(g, 'Avcı ' + p.name + ' vurdu: ' + nameOf(g, target) + ' (' + ROLES[v.roles[target]].name + ')');
  announce(g, '🏹 Avcı ' + p.name + ', ' + nameOf(g, target) + ' kişisini vurdu! Rolü: ' + ROLES[v.roles[target]].name + '.' + extraText(g, extra), 'shot');
  if(v.hunt) return huntStart(g);
  vkCheckWin(g);
  return null;
}
const extraText = (g, ids) => ids.length ? ' Ardından ' + ids.map(id => nameOf(g, id) + ' (' + ROLES[g.vk.roles[id]].name + ')').join(', ') + ' de öldü.' : '';
// Silahşör: gündüz 2 kurşun, günde bir atış; ateş edince kimliği herkese açıklanır
function vkGun(g, p, target){
  const v = g.vk;
  if(!['day', 'vote'].includes(g.phase) || !p.alive || v.roles[p.id] !== 'silahsor') return 'Şu an ateş edemezsin.';
  if(v.hunt) return 'Önce Avcının atışını bekle.';
  if(!(v.bullets[p.id] > 0)) return 'Kurşunun kalmadı.';
  if(v.gunDay[p.id] === v.day) return 'Bugün zaten ateş ettin.';
  if(!g.players[target] || !g.players[target].alive || target === p.id) return 'Bu kişiyi vuramazsın.';
  v.bullets[p.id]--; v.gunDay[p.id] = v.day; v.revealed[p.id] = 'silahsor';
  delete v.votes[target];
  const extra = dayKill(g, target);
  v.shot = {by: p.id, target, role: v.roles[target], ts: now(), extra, kind: 'silahsor'};
  if(isBad(v.roles[target])) (v.found[p.id] = v.found[p.id] || []).push(target);
  logm(g, 'Silahşör ' + p.name + ' vurdu: ' + nameOf(g, target) + ' (' + ROLES[v.roles[target]].name + ')');
  announce(g, '🔫 Silahşör ' + p.name + ', ' + nameOf(g, target) + ' kişisini vurdu! Rolü: ' + ROLES[v.roles[target]].name + '.' + extraText(g, extra), 'shot');
  if(v.hunt) return huntStart(g);
  vkCheckWin(g);
  return null;
}
function vkVoteStart(g){
  g.vk.votes = {}; g.phase = 'vote'; phaseTimer(g);
  announce(g, 'Oylama başladı! Asılmasını istediğin kişiyi seç.', 'vote');
}
const canVote = (g, id) => g.vk.silenced !== id && !g.vk.noVote[id];
function vkVote(g, p, target){
  if(g.phase !== 'vote' || !p.alive || p.spect) return 'Şu an oy veremezsin.';
  if(g.vk.silenced === p.id) return 'Huysuz Nine seni susturdu; bugün oy veremezsin. 👵';
  if(g.vk.noVote[p.id]) return 'Köy Aptalı olarak açığa çıktın; artık oy veremezsin.';
  if(target !== 'pas' && (!g.players[target] || !g.players[target].alive)) return 'Geçersiz seçim.';
  if(target === p.id) return 'Kendine oy veremezsin.';
  g.vk.votes[p.id] = target;
  return null;
}
export function vkTally(g){
  const v = g.vk, cnt = {};
  for(const [vid, t] of Object.entries(v.votes)){
    if(!g.players[vid] || !g.players[vid].alive || t === 'pas' || !canVote(g, vid) || !g.players[t] || !g.players[t].alive) continue;
    cnt[t] = (cnt[t] || 0) + (v.roles[vid] === 'muhtar' ? 2 : 1);
  }
  const max = Math.max(0, ...Object.values(cnt));
  let top = max ? Object.keys(cnt).filter(k => cnt[k] === max) : [];
  let by = null;
  if(top.length > 1){
    const m = roleHolder(g, 'muhtar');
    if(m && canVote(g, m.id) && top.includes(v.votes[m.id])){ top = [v.votes[m.id]]; by = 'muhtar'; }
  }
  return {cnt, lynch: top.length === 1 ? top[0] : null, tie: top.length > 1 ? top : null, by};
}
function vkEndVote(g){
  const v = g.vk, t = vkTally(g);
  g.phase = 'dusk'; g.timer = null;
  if(!t.lynch){
    v.result = {kind: 'vote', lynch: null, tie: t.tie};
    announce(g, t.tie ? 'Oylar eşit çıktı, bugün kimse asılmadı.' : 'Kimse oy almadı, bugün kimse asılmadı.', 'dusk');
    return;
  }
  const id = t.lynch, role = v.roles[id];
  // Köy Aptalı: ilk asılışta ölmez, rolü açıklanır ve oy hakkını kaybeder
  if(role === 'aptal' && !v.idiot[id]){
    v.idiot[id] = true; v.noVote[id] = true; v.revealed[id] = 'aptal';
    v.result = {kind: 'vote', lynch: null, idiot: id};
    logm(g, 'Gün ' + v.day + ': ' + nameOf(g, id) + ' asılacaktı ama Köy Aptalı çıktı');
    announce(g, '🤪 ' + nameOf(g, id) + ' asılacaktı ama Köy Aptalı olduğu ortaya çıktı! Köy ona acıdı: yaşıyor ama artık oy veremez.', 'dusk');
    return;
  }
  if(isBad(role)){
    v.goodVotes = v.goodVotes || {};
    for(const [vid, tg] of Object.entries(v.votes)) if(tg === id && ROLES[v.roles[vid]] && ROLES[v.roles[vid]].team === 'koy') bonus(v.goodVotes, vid, 1);
  }
  g.players[id].alive = false; v.revealed[id] = role;
  const kh = Object.keys(v.kelle).find(k => v.kelle[k] === id && g.players[k].alive && v.roles[k] === 'kelle');
  const extra = kh ? [] : vkCascade(g, [id]);
  const lover = (extra.find(x => x.why === 'aşk acısı') || {}).id || null;
  v.result = {kind: 'vote', lynch: id, role, by: t.by, lover, extra: extra.map(x => x.id)};
  logm(g, 'Gün ' + v.day + ': ' + nameOf(g, id) + ' asıldı (' + ROLES[role].name + ')' + (extra.length ? '; ardından ' + extra.map(x => nameOf(g, x.id)).join(', ') + ' öldü' : ''));
  announce(g, nameOf(g, id) + ' köy meydanında asıldı. Rolü: ' + ROLES[role].name + (t.by ? ' (eşitliği Muhtar bozdu)' : '') + '.' + extraText(g, extra.map(x => x.id)), 'dusk');
  if(role === 'deli'){ vkEnd(g, 'deli', nameOf(g, id) + ' (Deli) asılarak tek başına kazandı!'); return; }
  if(kh){ vkEnd(g, 'kelle', nameOf(g, kh) + ' (Kelle Avcısı) hedefi ' + nameOf(g, id) + ' kişisini astırarak tek başına kazandı!'); return; }
  if(v.hunt) return huntStart(g);
  vkCheckWin(g);
}
function vkCheckWin(g){
  const v = g.vk; if(v.winner || v.hunt) return;
  const al = alivePlayers(g), V = al.filter(p => isVampTeam(v.roles[p.id])).length;
  const solo = al.filter(p => v.roles[p.id] === 'serikatil' || v.roles[p.id] === 'kundakci');
  if(!V && !solo.length) return vkEnd(g, 'koy', 'Köylüler kazandı! Tüm tehlikeler yok edildi.');
  if(solo.length && al.length <= 2){ const r = v.roles[solo[0].id]; return vkEnd(g, r, ROLES[r].name + ' kazandı! Son kalan o oldu.'); }
  if(!solo.length && V >= al.length - V) return vkEnd(g, 'vamp', 'Vampirler kazandı! Köy artık onların.');
}
function vkEnd(g, winner, text){
  const v = g.vk;
  v.winner = winner; v.hunt = null; g.phase = 'end'; g.timer = null;
  Object.keys(v.roles).forEach(id => v.revealed[id] = v.roles[id]);
  announce(g, '🏆 ' + text, 'end');
  const P = POINTS.vk, items = {}, ids = Object.keys(v.roles), alive = id => g.players[id] && g.players[id].alive;
  const winners = ids.filter(id => {
    const r = v.roles[id];
    return winner === 'koy' ? ROLES[r].team === 'koy' : winner === 'vamp' ? isVampTeam(r) : winner === r;
  });
  for(const id of winners){
    const r = v.roles[id];
    if(SOLO_WIN.includes(r)) addPts(items, id, P.solo, ROLES[r].name + ' olarak tek başına kazandı');
    else addPts(items, id, isVampTeam(r) ? P.vampWin : P.win, 'Kazanan takım');
    if(alive(id) && r !== 'serikatil' && r !== 'kundakci') addPts(items, id, P.alive, 'Sona kadar hayatta');
  }
  for(const [id, n] of Object.entries(v.goodVotes || {})) addPts(items, id, n * P.goodVote, 'Vampire / katile doğru oy');
  for(const [id, arr] of Object.entries(v.found || {})) if(Array.isArray(arr) && arr.length) addPts(items, id, arr.length * P.find, 'Kötü birini buldu');
  award(g, 'vk', ids, winners, items, 'Vampir Köylü');
}

/* =====================================================================
   KÖSTEBEK
   ===================================================================== */
function kosStart(g){
  const ps = shuffle(players(g));
  if(ps.length < 3) return 'Köstebek için en az 3 oyuncu gerekir. Tek başına denemek için "🤖 Test oyuncusu ekle"yi kullan.';
  if(ps.length > 30) return 'Köstebek en çok 30 kişiyle oynanır (şu an ' + ps.length + ').';
  const s = g.settings.kos;
  const pool = s.cat ? WORDS.filter(w => w[0] === s.cat) : WORDS;
  const used = (g.kosUsed || []);
  let cand = pool.filter(w => !used.includes(w[1]));
  if(!cand.length) cand = pool;
  const w = pick(cand);
  g.kosUsed = used.concat(w[1]).slice(-60);
  const moles = Math.max(1, Math.min(Math.floor((ps.length - 1) / 2), s.moles | 0 || 1));
  const moleIds = ps.slice(0, moles).map(p => p.id);
  ps.forEach(p => { p.alive = true; p.spect = false; });
  g.kos = {cat: w[0], word: w[1], alt: w[2], mode: s.mode === 'gizli' ? 'gizli' : 'bilmez', moles: moleIds, round: 0, ids: ps.map(p => p.id), goodVotes: {},
    clues: {}, cluesShown: false, votes: {}, out: [], result: null, guess: null, winner: null, history: []};
  logm(g, 'Köstebek: kelime ' + w[1] + ', köstebek: ' + moleIds.map(id => nameOf(g, id)).join(', '));
  kosClue(g);
  return null;
}
function kosClue(g){
  const k = g.kos; k.round++; k.clues = {}; k.cluesShown = false; k.votes = {};
  g.phase = 'clue';
  announce(g, 'Tur ' + k.round + ': Herkes kelimeyi anlatan TEK kelimelik ipucunu yazsın. Çok açık verme, köstebek duyar!', 'clue');
}
function kosShowClues(g){
  const k = g.kos;
  k.cluesShown = true;
  k.history.push({round: k.round, clues: {...k.clues}});
  g.phase = 'discuss';
  announce(g, 'İpuçları açıklandı! Tartışın: köstebek kim?', 'discuss');
}
function kosEndVote(g){
  const k = g.kos, cnt = {};
  for(const [vid, t] of Object.entries(k.votes)){ if(g.players[vid] && g.players[vid].alive && t !== 'pas') cnt[t] = (cnt[t] || 0) + 1; }
  const max = Math.max(0, ...Object.values(cnt));
  const top = max ? Object.keys(cnt).filter(id => cnt[id] === max) : [];
  if(top.length !== 1){
    k.result = {out: null, tie: top};
    g.phase = 'result';
    announce(g, top.length ? 'Oylar eşit! Kimse elenmedi.' : 'Kimse oy vermedi.', 'result');
    return;
  }
  const id = top[0], isMole = k.moles.includes(id);
  if(isMole) for(const [vid, tg] of Object.entries(k.votes)) if(tg === id && !k.moles.includes(vid)) bonus(k.goodVotes, vid, 1);
  g.players[id].alive = false; k.out.push(id);
  k.result = {out: id, mole: isMole};
  if(isMole && k.mode === 'bilmez'){
    g.phase = 'guess';
    announce(g, nameOf(g, id) + ' köstebekti! 🕳️ Son şansı: gizli kelimeyi tahmin ederse yine de kazanır…', 'guess');
    return;
  }
  g.phase = 'result';
  announce(g, nameOf(g, id) + (isMole ? ' köstebekti! 🕳️' : ' köstebek değildi… 😬'), 'result');
  kosCheckWin(g);
}
function kosGuess(g, p, text){
  const k = g.kos;
  if(g.phase !== 'guess' || !k.result || k.result.out !== p.id) return 'Şu an tahmin edemezsin.';
  text = clean(text, 40); if(!text) return null;
  const ok = sameWord(text, k.word);
  k.guess = {text, ok};
  g.phase = 'result';
  announce(g, 'Köstebeğin tahmini: "' + text + '" → ' + (ok ? 'DOĞRU!' : 'yanlış. Kelime: ' + k.word), 'result');
  if(ok) return kosEnd(g, 'mole', 'Köstebek kelimeyi bildi ve kazandı!'), null;
  kosCheckWin(g);
  return null;
}
function kosCheckWin(g){
  const k = g.kos; if(k.winner) return;
  const al = alivePlayers(g), m = al.filter(p => k.moles.includes(p.id)).length;
  if(!m) return kosEnd(g, 'town', 'Halk kazandı! Tüm köstebekler yakalandı. Kelime: ' + k.word);
  if(m >= al.length - m || al.length <= 2) return kosEnd(g, 'mole', 'Köstebek kazandı! Yakalanmadan sona kadar geldi. Kelime: ' + k.word);
}
function kosEnd(g, winner, text){
  const k = g.kos;
  k.winner = winner; g.phase = 'end'; g.timer = null;
  announce(g, '🏆 ' + text, 'end');
  // Moderatör tahmini sonradan doğru sayarsa önceki puanlar geri alınır, yeniden hesaplanır
  if(k.awarded){
    const last = [...g.awards].reverse().find(a => a.ts === k.awarded);
    if(last){ for(const it of last.items){ const r = sc(g, it.id); r.kos -= it.pts; r.games--; if(it.win) r.wins--; } g.awards.splice(g.awards.indexOf(last), 1); }
  }
  const P = POINTS.kos, items = {}, ids = (k.ids || Object.keys(g.players)).filter(id => g.players[id]);
  const alive = id => g.players[id] && g.players[id].alive;
  const winners = winner === 'mole' ? k.moles.slice() : winner === 'town' ? ids.filter(id => !k.moles.includes(id)) : [];
  for(const id of winners){
    if(winner === 'mole') addPts(items, id, P.moleWin, 'Köstebek olarak kazandı');
    else { addPts(items, id, P.win, 'Halk kazandı'); if(alive(id)) addPts(items, id, P.alive, 'Sona kadar oyunda'); }
  }
  for(const [id, n] of Object.entries(k.goodVotes || {})) addPts(items, id, n * P.goodVote, 'Köstebeğe doğru oy');
  award(g, 'kos', ids, winners, items, 'Köstebek Kim?');
  k.awarded = g.awards[g.awards.length - 1].ts;
}
export function kosCats(){ return [...new Set(WORDS.map(w => w[0]))]; }

/* =====================================================================
   BİLGİ YARIŞMASI
   ===================================================================== */
function quizStart(g){
  const s = g.settings.quiz;
  const count = Math.max(3, Math.min(30, s.count | 0 || 10));
  const used = g.quizUsed || [];
  let pool = QUESTIONS.map((q, i) => i).filter(i => !used.includes(i));
  if(pool.length < count) pool = QUESTIONS.map((q, i) => i);
  const qs = shuffle(pool).slice(0, count);
  g.quizUsed = used.concat(qs).slice(-QUESTIONS.length + 5);
  players(g).forEach(p => { p.alive = true; p.spect = false; });
  g.quiz = {qs: qs.map(i => ({q: QUESTIONS[i][0], o: QUESTIONS[i][1], c: QUESTIONS[i][2]})), qi: -1, secs: Math.max(10, Math.min(60, s.secs | 0 || 20)),
    answers: {}, score: {}, gain: {}, streak: {}, startAt: 0};
  players(g).forEach(p => g.quiz.score[p.id] = 0);
  g.phase = 'ready';
  announce(g, 'Quiz Night başlıyor! ' + ((g.teams || []).length ? 'Takımlar hazır mı? ' : '') + count + ' soru, her soru ' + g.quiz.secs + ' saniye. Hızlı doğru cevap daha çok puan getirir.', 'ready');
  return null;
}
function quizNext(g, custom){
  const z = g.quiz;
  if(custom){ z.qs.splice(z.qi + 1, 0, custom); }
  if(z.qi + 1 >= z.qs.length) return quizFinish(g);
  z.qi++; z.answers = {}; z.gain = {};
  g.phase = 'question'; z.startAt = now();
  setTimer(g, z.secs, 'quiz');
}
function quizAnswer(g, p, i){
  const z = g.quiz;
  if(g.phase !== 'question' || g.paused) return 'Süre doldu.';
  if(z.answers[p.id]) return 'Zaten cevapladın.';
  i = i | 0; if(i < 0 || i > 3) return 'Geçersiz şık.';
  const left = g.timer && g.timer.end ? Math.max(0, g.timer.end - now()) : 0;
  z.answers[p.id] = {i, left};
  if(z.score[p.id] === undefined) z.score[p.id] = 0;
  const active = players(g).filter(x => !x.spect && (x.online || x.bot)).length;
  if(Object.keys(z.answers).length >= Math.max(1, active)) quizReveal(g);
  return null;
}
export function quizReveal(g){
  const z = g.quiz; if(g.phase !== 'question') return;
  const q = z.qs[z.qi], total = z.secs * 1000;
  for(const [id, a] of Object.entries(z.answers)){
    if(a.i === q.c){
      z.streak[id] = (z.streak[id] || 0) + 1;
      const gain = 500 + Math.round(500 * a.left / total) + (z.streak[id] >= 3 ? 100 : 0);
      z.gain[id] = gain; z.score[id] = (z.score[id] || 0) + gain;
    } else { z.streak[id] = 0; z.gain[id] = 0; }
  }
  players(g).forEach(p => { if(!z.answers[p.id]) z.streak[p.id] = 0; });
  g.phase = 'reveal'; g.timer = null;
}
function quizFinish(g){
  const z = g.quiz;
  if(g.phase === 'end') return;
  g.phase = 'end'; g.timer = null;
  const b = quizBoard(g), tb = (g.teams || []).length ? teamBoard(g, true) : [];
  for(const t of tb) g.teamTotals[t.id] = (g.teamTotals[t.id] || 0) + t.s;
  const items = {}; b.forEach(x => addPts(items, x.id, x.s, 'Quiz puanı'));
  // award() puanı r.quiz alanına ekler; quiz bireysel tablosu ayrı gösterilir
  award(g, 'quiz', b.map(x => x.id), tb[0] ? players(g).filter(p => p.team === tb[0].id).map(p => p.id) : (b[0] ? [b[0].id] : []), items, 'Quiz Night');
  g.awards[g.awards.length - 1].teams = tb;
  announce(g, '🏆 Yarışma bitti! ' + (tb[0] ? 'Kazanan takım: ' + tb[0].name + ' (' + tb[0].s + ' puan)' : b[0] ? 'Birinci: ' + nameOf(g, b[0].id) + ' (' + b[0].s + ' puan)' : ''), 'end');
}
export function quizBoard(g){
  const z = g.quiz; if(!z) return [];
  return Object.entries(z.score).filter(([id]) => g.players[id] && !g.players[id].kicked).map(([id, s]) => ({id, s})).sort((a, b) => b.s - a.s);
}
export function quizTick(g){
  if(g.game === 'quiz' && g.phase === 'question' && !g.paused && g.timer && g.timer.end && g.timer.end <= now() + 150){ quizReveal(g); return true; }
  return false;
}

/* =====================================================================
   Moderatör komutları
   ===================================================================== */
export function modCommand(g, m){
  const c = m.cmd;
  const P = id => g.players[id] && !g.players[id].kicked ? g.players[id] : null;
  switch(c){
    case 'setGame': {
      if(!['vk', 'kos', 'quiz'].includes(m.game)) return 'Bilinmeyen oyun.';
      if(g.phase !== 'lobby') return 'Önce mevcut oyunu bitir (Lobiye dön).';
      g.game = m.game; return null;
    }
    case 'rollRoles': {
      if(g.phase !== 'lobby') return 'Önce lobiye dön.';
      const r = drawRoles(Math.max(4, players(g).length)); delete r.koylu;   // köylüler kalan yerleri doldurur
      g.settings.vk.roles = r; g.settings.vk.random = false; return null;
    }
    case 'settings': {
      const s = g.settings;
      if(m.vk && m.vk.roles){ const r = {}; for(const k of SPECIAL){ const n = m.vk.roles[k] | 0; if(n > 0) r[k] = Math.min(roleCap(k), n); } s.vk.roles = r; }
      if(m.vk && m.vk.random !== undefined) s.vk.random = m.vk.random === 'ozel' ? 'ozel' : !!m.vk.random;
      if(m.vk && m.vk.times){ const t = {...vkTimes(g)}; for(const k of Object.keys(VK_TIMES)) if(m.vk.times[k] !== undefined) t[k] = Math.max(0, Math.min(1800, m.vk.times[k] | 0)); s.vk.times = t; }
      if(m.kos){ s.kos.moles = Math.max(1, Math.min(3, m.kos.moles | 0 || 1)); s.kos.mode = m.kos.mode === 'gizli' ? 'gizli' : 'bilmez'; s.kos.cat = kosCats().includes(m.kos.cat) ? m.kos.cat : ''; }
      if(m.quiz){ s.quiz.count = Math.max(3, Math.min(30, m.quiz.count | 0 || 10)); s.quiz.secs = Math.max(10, Math.min(60, m.quiz.secs | 0 || 20)); if(m.quiz.teamMode) s.quiz.teamMode = m.quiz.teamMode === 'top' ? 'top' : 'ort'; }
      return null;
    }
    case 'start': {
      if(!g.game) return 'Önce oyunu seç.';
      if(g.phase !== 'lobby') return 'Oyun zaten sürüyor.';
      g.paused = false; g.chatLock = false;
      const e = g.game === 'vk' ? vkStart(g) : g.game === 'kos' ? kosStart(g) : quizStart(g);
      if(e){ g.phase = 'lobby'; return e; }
      return null;
    }
    case 'lobby': {
      g.phase = 'lobby'; g.vk = null; g.kos = null; g.quiz = null; g.timer = null; g.paused = false; g.chatLock = false; g.ann = null;
      players(g).forEach(p => { p.alive = true; p.spect = false; });
      sysChat(g, 'Lobiye dönüldü. Yeni oyun birazdan başlıyor.', 'all');
      return null;
    }
    case 'pause': g.paused = true; pauseTimer(g); announce(g, '⏸ Moderatör oyunu bekletti.', 'pause'); return null;
    case 'resume': g.paused = false; resumeTimer(g); announce(g, '▶ Oyun devam ediyor.', 'info'); return null;
    case 'chatLock': g.chatLock = !!m.on; sysChat(g, m.on ? 'Sohbet moderatör tarafından kapatıldı.' : 'Sohbet açıldı.', 'all'); return null;
    case 'timer': setTimer(g, Math.max(0, Math.min(1800, m.secs | 0)), 'phase'); if(g.paused) pauseTimer(g); return null;
    case 'tv': {
      // TV ekranının sahnesi: auto (oyunu izler), join (QR + katılanlar), intro (oyun tanıtımı / kurallar),
      // board (sıralama / oyuncular), message (moderatörün büyük yazısı), break (mola)
      const sc = ['auto', 'join', 'intro', 'board', 'message', 'break'].includes(m.scene) ? m.scene : 'auto';
      g.tv = {scene: sc, text: clean(m.text, 140), ts: now()};
      return null;
    }
    case 'teams': {
      // Takım listesi (Quiz Night). Aynı isimli takım kimliğini korur; silinen takımın üyeleri takımsız kalır.
      const names = [...new Set((m.names || []).map(x => clean(x, 24)).filter(Boolean))].slice(0, 16);
      const old = g.teams || [];
      g.teams = names.map((n, i) => { const o = old.find(t => t.name.toLocaleLowerCase('tr') === n.toLocaleLowerCase('tr')); return {id: o ? o.id : 't' + (++g.seq), name: n, col: i % COLOR_COUNT}; });
      const ids = g.teams.map(t => t.id);
      players(g).forEach(p => { if(p.team && !ids.includes(p.team)) p.team = null; });
      sysChat(g, g.teams.length ? 'Takımlar: ' + g.teams.map(t => t.name).join(', ') + '. Telefonundan takımını seç!' : 'Takımlar kaldırıldı.', 'all');
      return null;
    }
    case 'setTeam': { const p = P(m.id); if(!p) return 'Oyuncu yok.'; p.team = (g.teams || []).some(t => t.id === m.team) ? m.team : null; return null; }
    case 'score': {
      const d = Math.max(-100, Math.min(100, m.delta | 0)); if(!d) return null;
      if(m.team){ if(!(g.teams || []).some(t => t.id === m.team)) return 'Takım yok.'; g.teamTotals[m.team] = (g.teamTotals[m.team] || 0) + d; logm(g, 'Takım puanı elle: ' + m.team + ' ' + (d > 0 ? '+' : '') + d); return null; }
      const p = P(m.id); if(!p) return 'Oyuncu yok.';
      sc(g, p.id).adj += d; logm(g, 'Puan elle: ' + p.name + ' ' + (d > 0 ? '+' : '') + d);
      return null;
    }
    case 'bots': {
      // Test oyuncuları: moderatör tek başına oyunları deneyebilsin diye kendi kendine oynayan oyuncular
      const n = Math.max(1, Math.min(30, m.n | 0 || 6));
      const have = players(g).filter(p => p.bot).length;
      for(let i = 0; i < n; i++){
        const p = join(g, 'Test ' + (have + i + 1), Math.floor(Math.random() * AVATAR_COUNT), Math.floor(Math.random() * COLOR_COUNT));
        p.bot = true;
      }
      return null;
    }
    case 'botsClear': {
      const ids = Object.keys(g.players).filter(id => g.players[id].bot);
      if(!ids.length) return 'Test oyuncusu yok.';
      for(const id of ids){ delete g.players[id]; if(g.score) delete g.score[id]; }
      (g.awards || []).forEach(a => a.items = a.items.filter(x => !ids.includes(x.id)));
      sysChat(g, ids.length + ' test oyuncusu çıkarıldı.', 'all');
      if(g.phase !== 'lobby'){ g.phase = 'lobby'; g.vk = null; g.kos = null; g.quiz = null; g.timer = null; g.paused = false; players(g).forEach(p => { p.alive = true; p.spect = false; }); sysChat(g, 'Oyun lobiye döndü.', 'all'); }
      return null;
    }
    case 'resetScores': { g.score = {}; g.awards = []; g.teamTotals = {}; sysChat(g, 'Puan tablosu sıfırlandı.', 'all'); return null; }
    case 'announce': { const t = clean(m.text, 200); if(t) announce(g, '📢 ' + t, 'mod'); return null; }
    case 'kick': {
      const p = P(m.id); if(!p) return 'Oyuncu yok.';
      p.kicked = true; p.alive = false;
      sysChat(g, p.name + ' odadan çıkarıldı.', 'all');
      return null;
    }
    case 'kill': case 'revive': {
      const p = P(m.id); if(!p) return 'Oyuncu yok.';
      p.alive = c === 'revive';
      if(g.vk && c === 'kill' && m.reveal) g.vk.revealed[p.id] = g.vk.roles[p.id];
      if(g.vk && c === 'revive') delete g.vk.revealed[p.id];
      announce(g, p.name + (c === 'kill' ? ' oyundan çıktı (moderatör kararı).' : ' oyuna geri döndü (moderatör kararı).'), 'info');
      if(g.vk && g.phase !== 'end') vkCheckWin(g);
      if(g.kos && g.phase !== 'end' && g.phase !== 'guess') kosCheckWin(g);
      return null;
    }
    case 'end': {
      if(g.vk) vkEnd(g, m.winner || 'none', clean(m.text, 120) || 'Oyun moderatör tarafından bitirildi.');
      else if(g.kos) kosEnd(g, m.winner || 'none', clean(m.text, 120) || 'Oyun moderatör tarafından bitirildi.');
      else if(g.quiz) quizFinish(g);
      return null;
    }
  }
  // Oyuna özel komutlar
  if(g.paused && c !== 'resume') return 'Oyun bekletiliyor; önce devam ettir.';
  if(g.game === 'vk' && g.vk){
    if(g.vk.winner) return 'Oyun bitti. Lobiye dönebilirsin.';
    if(c === 'huntSkip'){ if(!g.vk.hunt) return 'Avcı atışı beklenmiyor.'; announce(g, '🏹 Avcı atış yapmadan gitti.', 'info'); g.vk.hunt = null; vkCheckWin(g); return null; }
    if(g.vk.hunt && ['night', 'discuss', 'vote', 'endVote'].includes(c)) return 'Önce Avcı atışını yapsın (ya da "Atışı atla").';
    if(c === 'morning'){ if(g.phase !== 'night') return 'Şu an gece değil.'; vkMorning(g); return null; }
    if(c === 'night'){ if(g.phase === 'night') return 'Zaten gece.'; vkNight(g); return null; }
    if(c === 'discuss'){ if(g.phase === 'night') return 'Önce sabahı getir (gece sonucunu açıkla).'; g.phase = 'day'; g.vk.votes = {}; phaseTimer(g); announce(g, 'Tartışma zamanı! Konuşun, şüphelerinizi söyleyin.', 'day'); return null; }
    if(c === 'vote'){ if(g.phase === 'night') return 'Önce sabahı getir.'; vkVoteStart(g); return null; }
    if(c === 'endVote'){ if(g.phase !== 'vote') return 'Oylama açık değil.'; vkEndVote(g); return null; }
  }
  if(g.game === 'kos' && g.kos && c === 'guessJudge'){
    // Moderatör köstebeğin tahminini elle değerlendirir (yazım hatası, ya da köstebek cevap vermiyorsa)
    const k = g.kos;
    if(g.phase === 'guess'){
      k.guess = {text: m.ok ? '(moderatör: doğru)' : '(tahmin yok)', ok: !!m.ok, mod: true};
      g.phase = 'result';
      if(m.ok) return kosEnd(g, 'mole', 'Moderatör kararı: köstebek kelimeyi bildi ve kazandı!'), null;
      announce(g, 'Köstebek kelimeyi bilemedi. Kelime: ' + k.word, 'result');
      kosCheckWin(g); return null;
    }
    if(!k.guess || k.guess.ok || !m.ok) return 'Değerlendirilecek tahmin yok.';
    k.guess.ok = true; k.winner = null;
    return kosEnd(g, 'mole', 'Moderatör kararı: köstebeğin tahmini doğru, köstebek kazandı!'), null;
  }
  if(g.game === 'kos' && g.kos){
    if(g.kos.winner) return 'Oyun bitti. Lobiye dönebilirsin.';
    if(c === 'showClues'){ if(g.phase !== 'clue') return 'İpucu turu açık değil.'; kosShowClues(g); return null; }
    if(c === 'vote'){ if(!['discuss', 'clue'].includes(g.phase)) return 'Şu an oylama açılamaz.'; if(g.phase === 'clue') kosShowClues(g); g.kos.votes = {}; g.phase = 'vote'; announce(g, 'Oylama! Köstebek olduğunu düşündüğün kişiyi seç.', 'vote'); return null; }
    if(c === 'endVote'){ if(g.phase !== 'vote') return 'Oylama açık değil.'; kosEndVote(g); return null; }
    if(c === 'nextRound'){ if(!['result', 'discuss'].includes(g.phase)) return 'Önce oylamayı bitir.'; kosClue(g); return null; }
  }
  if(g.game === 'quiz' && g.quiz){
    if(c === 'next'){ if(!['ready', 'reveal'].includes(g.phase)) return 'Önce bu soruyu bitir.'; quizNext(g); return null; }
    if(c === 'reveal'){ if(g.phase !== 'question') return 'Soru açık değil.'; quizReveal(g); return null; }
    if(c === 'custom'){
      if(!['ready', 'reveal'].includes(g.phase)) return 'Soru sürerken yeni soru eklenemez.';
      const o = (m.o || []).map(x => clean(x, 60)).filter(Boolean);
      const q = clean(m.q, 160);
      if(!q || o.length !== 4) return 'Soru ve 4 şık gerekli.';
      const cc = m.c | 0; if(cc < 0 || cc > 3) return 'Doğru şık seç.';
      quizNext(g, {q, o, c: cc}); return null;
    }
  }
  return 'Bu komut şu an geçerli değil.';
}

/* ---------- Test oyuncuları ----------
   Sunucu birkaç saniyede bir çağırır; her çağrıda bekleyen test oyuncularından bir kısmı hamlesini yapar. */
const BOT_CLUES = ['büyük', 'renkli', 'sıcak', 'eğlenceli', 'kalabalık', 'sessiz', 'hızlı', 'tatlı', 'eski', 'pahalı', 'yumuşak', 'parlak'];
export function botStep(g){
  if(g.paused || g.phase === 'lobby' || g.phase === 'end') return false;
  const bots = players(g).filter(p => p.bot);
  if(!bots.length) return false;
  let acted = false;
  const go = () => Math.random() < .6;
  const others = p => alivePlayers(g).filter(x => x.id !== p.id);
  for(const p of bots){
    if(g.teams.length && !p.team && g.game === 'quiz'){ p.team = pick(g.teams).id; acted = true; }
    if(p.spect || !go()) continue;
    if(g.game === 'vk' && g.vk && g.vk.roles[p.id] === 'silahsor' && p.alive && g.phase === 'day' && Math.random() < .08){ const o = others(p); if(o.length && !vkGun(g, p, pick(o).id)){ acted = true; continue; } }
    if(g.game === 'vk' && g.vk && g.vk.hunt && g.vk.hunt.by === p.id){ const o = others(p); if(o.length){ vkShoot(g, p, pick(o).id); acted = true; } continue; }
    if(g.game === 'vk' && g.vk && p.alive){
      const v = g.vk, role = v.roles[p.id];
      if(g.phase === 'night' && role === 'cadi' && !v.witch[p.id] && vkActOptions(g, p)){
        const pt = v.potions[p.id] || {}, vt = vampTarget(g, true);
        vkWitch(g, p, {heal: pt.heal && vt && !vt.tie && Math.random() < .5, poison: pt.poison && Math.random() < .25 ? pick(vkActOptions(g, p)) : null}); acted = true;
      }
      else if(g.phase === 'night' && role === 'copcatan' && !v.acts[p.id] && vkActOptions(g, p)){
        const o = shuffle(vkActOptions(g, p).slice()); vkAct(g, p, o[0], o[1]); acted = true;
      }
      else if(g.phase === 'night' && role !== 'cadi' && role !== 'copcatan'){
        const opts = vkActOptions(g, p);
        const biter = BITERS.includes(role);
        const done = biter ? v.vampVotes[p.id] : v.acts[p.id];
        if(opts && opts.length && !done){
          // vampirler çoğunlukla takım arkadaşının seçtiği kişiye gider
          const mate = Object.values(v.vampVotes).find(t => opts.includes(t));
          if(role === 'kundakci' && v.doused.length >= 2 && Math.random() < .4) vkAct(g, p, 'ates');
          else vkAct(g, p, biter && mate && Math.random() < .8 ? mate : pick(opts));
          if(role === 'genc' && !v.marks[p.id]) vkMark(g, p, pick(opts));
          acted = true;
        }
      }
      if(g.phase === 'vote' && !v.votes[p.id]){ const o = others(p); if(o.length){ vkVote(g, p, pick(o).id); acted = true; } }
    }
    if(g.game === 'kos' && g.kos){
      const k = g.kos;
      if(g.phase === 'clue' && p.alive && !k.clues[p.id]){ playerAction(g, p, {t: 'clue', text: pick(BOT_CLUES)}); acted = true; }
      else if(g.phase === 'vote' && p.alive && !k.votes[p.id]){ const o = others(p); if(o.length){ k.votes[p.id] = pick(o).id; acted = true; } }
      else if(g.phase === 'guess' && k.result && k.result.out === p.id){ const w = WORDS.filter(x => x[0] === k.cat); kosGuess(g, p, Math.random() < .3 ? k.word : pick(w)[1]); acted = true; }
    }
    if(g.game === 'quiz' && g.quiz && g.phase === 'question' && !g.quiz.answers[p.id]){
      const c = g.quiz.qs[g.quiz.qi].c;
      quizAnswer(g, p, Math.random() < .6 ? c : Math.floor(Math.random() * 4)); acted = true;
      if(g.phase !== 'question') break;
    }
  }
  return acted;
}

/* ---------- Oyuncu eylemleri ---------- */
export function playerAction(g, p, m){
  if(m.t === 'team'){
    if(!(g.teams || []).some(t => t.id === m.team)) return 'Böyle bir takım yok.';
    if(p.team && g.game === 'quiz' && !['lobby', 'ready', 'end'].includes(g.phase)) return 'Yarışma sürerken takım değiştirilemez. Moderatöre söyle.';
    p.team = m.team; return null;
  }
  if(p.spect) return 'Bu oyunu izliyorsun; sonraki oyunda katılacaksın.';
  if(g.paused) return 'Oyun bekletiliyor.';
  if(g.game === 'vk' && g.vk){
    if(m.t === 'act') return vkAct(g, p, m.target, m.target2);
    if(m.t === 'mark') return vkMark(g, p, m.target);
    if(m.t === 'gun') return vkGun(g, p, m.target);
    if(m.t === 'witch') return vkWitch(g, p, m);
    if(m.t === 'shoot') return vkShoot(g, p, m.target);
    if(m.t === 'vote') return vkVote(g, p, m.target);
  }
  if(g.game === 'kos' && g.kos){
    const k = g.kos;
    if(m.t === 'clue'){
      if(g.phase !== 'clue' || !p.alive) return 'Şu an ipucu veremezsin.';
      const t = clean(m.text, 24); if(!t) return 'İpucu boş olamaz.';
      const own = k.moles.includes(p.id) ? (k.mode === 'gizli' ? k.alt : null) : k.word;
      if(own && sameWord(t, own)) return 'Kelimenin kendisini yazamazsın!';
      k.clues[p.id] = t;
      if(alivePlayers(g).every(x => k.clues[x.id])) kosShowClues(g);
      return null;
    }
    if(m.t === 'vote'){
      if(g.phase !== 'vote' || !p.alive) return 'Şu an oy veremezsin.';
      if(m.target !== 'pas' && (!g.players[m.target] || !g.players[m.target].alive)) return 'Geçersiz seçim.';
      if(m.target === p.id) return 'Kendine oy veremezsin.';
      k.votes[p.id] = m.target; return null;
    }
    if(m.t === 'guess') return kosGuess(g, p, m.text);
  }
  if(g.game === 'quiz' && g.quiz && m.t === 'answer') return quizAnswer(g, p, m.i);
  return 'Şu an bunu yapamazsın.';
}

/* =====================================================================
   Görünüm: her bağlantıya yalnızca görmesi gerekeni gönder
   ===================================================================== */
export function view(g, me, isMod, online){
  const vk = g.vk, kos = g.kos, z = g.quiz;
  const pub = players(g).map(p => {
    const o = {id: p.id, num: p.num, n: p.name, av: p.av, col: p.col, on: online.has(p.id) || !!p.bot, alive: p.alive, spect: p.spect, team: p.team || null, bot: !!p.bot};
    if(vk && vk.revealed[p.id] !== undefined) o.role = vk.revealed[p.id];
    else if(vk && !p.alive && !p.spect && vk.roles[p.id]) o.role = 'gizli';
    if(isMod && vk) o.trueRole = vk.roles[p.id];
    if(isMod && kos) o.mole = kos.moles.includes(p.id);
    return o;
  });
  const s = {code: g.code, game: g.game, phase: g.phase, paused: g.paused, chatLock: g.chatLock, timer: g.timer, ann: g.ann, players: pub, srv: now(), isMod: !!isMod, tv: g.tv || {scene: 'auto'}};
  if(me){ s.me = {id: me.id, num: me.num, n: me.name, av: me.av, col: me.col, alive: me.alive, spect: me.spect, team: me.team || null}; }
  s.teams = g.teams || [];
  const last = (g.awards || [])[g.awards.length - 1] || null;
  const rows = board(g), played = rows.filter(r => r.games || r.adj);
  s.board = {rows: isMod ? rows : played.slice(0, 10), count: played.length, teams: teamBoard(g, false), last, points: POINTS, teamMode: g.settings.quiz.teamMode || 'ort'};
  if(me){ const i = played.findIndex(r => r.id === me.id); s.board.mine = i >= 0 ? {...played[i], rank: played.findIndex(r => r.t === played[i].t) + 1} : null; }
  if(last && !isMod) s.board.last = {...last, items: last.items.filter(x => x.pts).slice(0, 16).concat(last.items.filter(x => me && x.id === me.id && !x.pts))};
  const acc = chatAccess(g, me || {}, isMod);
  s.chat = acc;
  if(isMod){ s.settings = {...g.settings, vk: {...g.settings.vk, times: vkTimes(g)}}; s.log = g.log.slice(-60); s.kosCats = kosCats(); }

  if(g.game === 'vk' && vk){
    const v = {night: vk.night, day: vk.day, result: vk.result, winner: vk.winner, counts: {}, hunt: vk.hunt, shot: vk.shot || null,
      silenced: vk.silenced, noVote: Object.keys(vk.noVote || {}), random: !!vk.random, teamCounts: {koy: 0, vamp: 0, tarafsiz: 0}};
    for(const r of Object.values(vk.start || vk.roles)){ v.counts[r] = (v.counts[r] || 0) + 1; v.teamCounts[ROLES[r].team]++; }   // başlangıç dağılımı (dönüşümler gizli kalsın)
    if(vk.random && !isMod && g.phase !== 'end') v.counts = null;   // rastgele dağılımda oyuncular yalnızca takım sayılarını görür
    if(g.phase === 'vote' || g.phase === 'dusk'){ v.votes = vk.votes; }   // açık oylama: kim kime oy verdi herkes görür
    if(me && vk.roles[me.id]){
      const role = vk.roles[me.id];
      v.myRole = role;
      v.info = vk.info[me.id] || [];
      v.opts = vkActOptions(g, me);
      v.myAct = BITERS.includes(role) ? vk.vampVotes[me.id] : vk.acts[me.id];
      if(role === 'genc') v.mark = vk.marks[me.id] || null;
      if(role === 'kardes') v.siblings = Object.keys(vk.start).filter(id => vk.start[id] === 'kardes' && id !== me.id);
      if(vk.kelle[me.id] && role === 'kelle') v.kelleTarget = vk.kelle[me.id];
      if(role === 'silahsor'){ v.bullets = vk.bullets[me.id] || 0; v.canGun = ['day', 'vote'].includes(g.phase) && v.bullets > 0 && vk.gunDay[me.id] !== vk.day && !vk.hunt; }
      if(role === 'kundakci') v.doused = vk.doused.filter(id => g.players[id] && g.players[id].alive);
      if(role === 'saglam') v.lives = vk.lives[me.id] || 0;
      if(isVampTeam(role)){
        v.team = Object.keys(vk.roles).filter(id => isVampTeam(vk.roles[id]));
        v.teamRoles = Object.fromEntries(v.team.map(id => [id, vk.roles[id]]));
        if(g.phase === 'night') v.vampVotes = vk.vampVotes;
      }
      if(role === 'doktor') v.lastDoc = vk.lastDoc;
      if(role === 'temizlikci') v.janUses = vk.janUses[me.id] || 0;
      if(role === 'cadi'){
        const vt = g.phase === 'night' ? vampTarget(g, true) : null;
        v.potions = vk.potions[me.id] || {}; v.witchAct = vk.witch[me.id] || null;
        v.vampTarget = vt && vt.tie ? {tie: vt.tie} : vt;   // Cadı vampirlerin o anki hedefini görür
      }
      if(vk.lovers && vk.lovers.includes(me.id)) v.lover = vk.lovers.find(x => x !== me.id);
      if(vk.hunt && vk.hunt.by === me.id) v.canShoot = alivePlayers(g).map(p => p.id);
    }
    if(isMod){
      v.roles = vk.roles; v.acts = vk.acts; v.vampVotes = vk.vampVotes; v.lastDoc = vk.lastDoc;
      v.preview = g.phase === 'night' ? vkResolve(g, true) : null;
      v.tally = (g.phase === 'vote') ? vkTally(g) : null;
      v.history = vk.history;
      v.waiting = g.phase === 'night' ? alivePlayers(g).filter(p => { const r = vk.roles[p.id]; if(!vkActOptions(g, p)) return false;
        return BITERS.includes(r) ? !vk.vampVotes[p.id] : r === 'cadi' ? !vk.witch[p.id] : !vk.acts[p.id]; }).map(p => p.id) : [];
      v.marks = vk.marks; v.doused = vk.doused; v.lives = vk.lives; v.bullets = vk.bullets; v.kelle = vk.kelle; v.balance = roleBalance(Object.values(vk.start).reduce((a, r) => (a[r] = (a[r] || 0) + 1, a), {}));
      v.lovers = vk.lovers; v.potions = vk.potions; v.witch = vk.witch; v.janUses = vk.janUses; v.start = vk.start;
    }
    s.vk = v;
  }
  if(g.game === 'kos' && kos){
    const k = {round: kos.round, mode: kos.mode, cat: kos.cat, n: kos.moles.length, out: kos.out, result: kos.result, guess: kos.guess, winner: kos.winner,
      cluesIn: Object.keys(kos.clues), clues: kos.cluesShown ? kos.clues : null, history: kos.history};
    if(g.phase === 'vote' || g.phase === 'result' || g.phase === 'guess') k.votes = kos.votes;
    if(me && !me.spect){
      const mole = kos.moles.includes(me.id);
      if(kos.mode === 'bilmez') k.my = mole ? {mole: true} : {word: kos.word};
      else k.my = {word: mole ? kos.alt : kos.word};
      k.myClue = kos.clues[me.id] || null;
    }
    if(g.phase === 'end' || isMod){ k.word = kos.word; k.alt = kos.alt; k.moles = kos.moles; }
    if(isMod){ k.allClues = kos.clues; }
    s.kos = k;
  }
  if(g.game === 'quiz' && z){
    const q = z.qi >= 0 ? z.qs[z.qi] : null;
    const reveal = g.phase === 'reveal' || g.phase === 'end';
    const zz = {qi: z.qi, total: z.qs.length, secs: z.secs, answered: Object.keys(z.answers).length, board: quizBoard(g).slice(0, isMod ? 100 : 10)};
    if((g.teams || []).length) zz.teams = teamBoard(g, true);
    if(q && g.phase !== 'ready') zz.q = {q: q.q, o: q.o};
    if(q && (reveal || isMod)) zz.c = q.c;
    if(reveal && q){ const d = [0, 0, 0, 0]; Object.values(z.answers).forEach(a => d[a.i]++); zz.dist = d; }
    if(me){ zz.my = {a: z.answers[me.id] ? z.answers[me.id].i : null, score: z.score[me.id] || 0, gain: reveal ? (z.gain[me.id] || 0) : null,
      rank: quizBoard(g).findIndex(b => b.id === me.id) + 1, streak: z.streak[me.id] || 0}; }
    s.quiz = zz;
  }
  return s;
}
