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
    alfa:      {n:'Alfa Vampir', team:'vamp', ico:'🐺', c:'#a3132a', d:'Vampirlerin lideri. Gece kurban oylamasında senin oyun 2 sayılır.', act:'Bu gece kimi ısıracaksınız?'},
    genc:      {n:'Genç Vampir', team:'vamp', ico:'🦇', c:'#d0465c', d:'Vampirlerle birlikte kurban seçersin. Ayrıca her gece bir intikam hedefi belirlersin: ölürsen (asılarak bile) o kişi de seninle ölür.', act:'Bu gece kimi ısıracaksınız?'},
    vkahin:    {n:'Vampir Kâhini', team:'vamp', ico:'👁️', c:'#7a1f3d', d:'Vampir takımındasın ama ısırmazsın. Her gece birinin rolünü tam olarak görürsün ve vampirlere söylersin. Tüm vampirler ölürse sen vampire dönüşürsün.', act:'Bu gece kimin rolüne bakacaksın?'},
    nine:      {n:'Huysuz Nine', team:'koy', ico:'👵', c:'#c98a5a', d:'Her gece birini seçersin; o kişi ertesi gün oy veremez. Herkes kimin susturulduğunu görür.', act:'Yarın kim sussun?'},
    gardiyan:  {n:'Gardiyan', team:'koy', ico:'⛓️', c:'#5f7a8a', d:'Her gece birini hapse atarsın: o gece saldırılardan korunur ama gücünü de kullanamaz. Aynı kişiyi üst üste iki gece hapsedemezsin.', act:'Bu gece kimi hapse atacaksın?'},
    saglam:    {n:'Sağlam Adam', team:'koy', ico:'💪', c:'#8a6a3a', d:'Bir kez ölümden dönersin: ilk gece saldırısına (ya da zehre) dayanırsın. İkincisinde ölürsün.'},
    aptal:     {n:'Köy Aptalı', team:'koy', ico:'🤪', c:'#d9c241', d:'Köy seni asmaya kalkarsa ilk seferde ölmezsin: rolün açıklanır ama bundan sonra oy veremezsin.'},
    silahsor:  {n:'Silahşör', team:'koy', ico:'🔫', c:'#9a9a9a', d:'2 kurşunun var. Gündüz (günde bir kez) birini vurabilirsin; ama ateş edince kim olduğun herkese açıklanır.'},
    kardes:    {n:'Kardeş', team:'koy', ico:'👫', c:'#6aa0d8', d:'Oyunda iki kardeş vardır ve birbirinizi bilirsiniz. İkiniz de köylüsünüz; birbirinize güvenebilirsiniz.'},
    kizil:     {n:'Kızıl Kadın', team:'koy', ico:'💋', c:'#e04a6a', d:'Her gece birine misafir gidersin. Senin evine saldırı olursa evde olmadığın için kurtulursun. Ama misafir gittiğin evde saldırı olursa ya da bir katile gidersen ölürsün.', act:'Bu gece kime misafir gideceksin?'},
    kundakci:  {n:'Kundakçı', team:'tarafsiz', ico:'🔥', c:'#ff7a1a', d:'Her gece bir evi benzinle ıslatırsın ya da ateşi yakarsın: ateşleyince ıslattığın herkes yanar. Son 2 kişiden biri olursan tek başına kazanırsın.', act:'Kimin evini ıslatacaksın, ya da ateşi yakacak mısın?'},
    kelle:     {n:'Kelle Avcısı', team:'tarafsiz', ico:'🎯', c:'#b0603a', d:'Oyun başında bir hedefin olur. Onu gündüz oylamada astırırsan tek başına kazanırsın. Hedefin başka şekilde ölürse sıradan bir Köylüye dönersin.'},
  };
  // Rol rehberi: + ne zaman işe yarar, ! nasıl yakalanırsın / neye dikkat, * taktik (sunucudaki kurallarla birebir)
  const GUIDE = {
    koylu: {p: ['Gündüz konuşurken ve oy verirken: köyün en büyük gücü sayısıdır.', 'Çelişkili konuşanları fark edince.'], m: ['Çok sessiz kalırsan vampir sanılıp asılabilirsin.', 'Gece korunmasızsın.'], t: 'Herkese "Dün gece ne yaptın?" diye sor, cevapları karşılaştır.'},
    vampir: {p: ['Gece kurban seçerken: önce bilgi toplayanları (Kâhin, Dedektif) hedefle.'], m: ['Kâhin sana bakarsa "köylü değil", Dedektif bakarsa "Vampir" görür.', 'Kurban kutsanmışsa (İmam) biriniz yanar.', 'Hep aynı kişiyi savunursan takımın belli olur.'], t: 'Gündüz sen de birinden şüphelen. Gerekirse kendi takımına bile oy ver.'},
    alfa: {p: ['Vampirler kararsız kalınca: senin oyun 2 sayılır, kurbanı sen belirlersin.'], m: ['Kâhin sana bakarsa "köylü değil" görür.', 'Kurban kutsanmışsa (İmam) yanabilirsin.'], t: 'Vampir sohbetinde hedefi sen belirle, gündüz geri planda kal.'},
    genc: {p: ['Ölürken: intikam hedefin de seninle ölür.', 'Köy seni asmaya karar verince bile zarar verirsin.'], m: ['Kâhin sana bakarsa "köylü değil" görür.', 'Kurban kutsanmışsa (İmam) yanabilirsin.'], t: 'İntikam hedefin olarak köyün en güçlü sandığın kişisini seç.'},
    vkahin: {p: ['Köyün Kâhinini ya da Doktorunu bulunca: takımına hemen söyle.', 'Tüm vampirler ölünce sen vampir olursun.'], m: ['Kâhin sana da "köylü değil" görür.', 'Kimsenin bilmediği bir rolü gündüz ağzından kaçırırsan yakalanırsın.'], t: 'Öğrendiklerini yalnızca vampir sohbetine yaz.'},
    temizlikci: {p: ['O gece ölecek kişiyi seçersen: rolü kimseye açıklanmaz.', 'Tüm vampirler ölünce sen vampir olursun.'], m: ['Kâhin sana "köylü değil" görür.', 'Seçtiğin kişi o gece ölmezse hiçbir şey olmaz.'], t: 'Vampirlerle konuş, ısıracakları kişiyi seç. Yalnızca 2 hakkın var.'},
    serikatil: {p: ['Her gece: tek başına öldürürsün, vampirler sana işlemez.'], m: ['Asılırsan, zehirlenirsen ya da yanarsan ölürsün.', 'Kâhin sana "köylü değil" görür.', 'Bir gecede 2 ölüm olursa köy seni aramaya başlar.'], t: 'Köy ile vampirleri birbirine düşür, sen ortada kal.'},
    kundakci: {p: ['Birkaç evi ıslattıktan sonra: tek gecede hepsini yakarsın.'], m: ['Gece ısırılırsan ya da asılırsan ölürsün, korunman yok.', 'Kâhin sana "köylü değil" görür.', 'Hapisteki kişi yanmaz.'], t: 'Acele etme, 3–4 ev ıslatınca yak. Çok beklersen sıra sana gelir.'},
    deli: {p: ['Gündüz oylamasında: asılırsan tek başına kazanırsın.', 'Kâhin sana "köylü değil" görür, bu senin işine yarar.'], m: ['Gece ölürsen kaybedersin.', 'Çok belli edersen köy seni asmaz.'], t: 'Biraz şüpheli davran ama kendini savunuyormuş gibi yap.'},
    kelle: {p: ['Oylamada: hedefin asılırsa tek başına kazanırsın.', 'Hedefin başka şekilde ölürse Köylü olur, köyle kazanırsın.'], m: ['Hep aynı kişiye yüklenirsen anlaşılır.', 'Kâhin sana "köylü değil" görür.'], t: 'Hedefini suçlarken başkalarını da ikna et, tek başına kalma.'},
    doktor: {p: ['Vampir ya da Seri Katil saldırırsa: koruduğun kişi ölmez.', 'Tehlikede hissedersen kendini koruyabilirsin.'], m: ['Aynı kişiyi üst üste iki gece koruyamazsın.', 'Zehre, yangına ve asılmaya karşı işe yaramaz.', 'Rolünü söylersen ilk hedef olursun.'], t: 'Gündüz çok bilgi veren kişiyi koru, vampirler onu ister.'},
    kahin: {p: ['Her gece: birinin köylü olup olmadığını öğrenirsin.', '"Köylü değil" çıkan kişiyi köye astırınca.'], m: ['Rolünü erken söylersen o gece ısırılırsın.', '"Köylü değil" her zaman vampir demek değildir: Deli de öyle görünür.', 'Lanetli sana köylü görünür.'], t: 'İlk gün üstü kapalı konuş. Kesin bilgin olunca ortaya çık.'},
    cirak: {p: ['Kâhin ölünce: yerine sen geçersin ve her gece birine bakarsın.'], m: ['Kâhin yaşadıkça özel gücün yok.', 'Gece korunmasızsın.'], t: 'Kâhin ölene kadar dikkat çekme, hayatta kalman önemli.'},
    dedektif: {p: ['Her gece: birinin tam rolünü öğrenirsin.', 'Yalan söyleyen birinin foyasını ortaya çıkarırken.'], m: ['Rolünü söylersen vampirlerin ilk hedefi olursun.', 'Barmen ya da Gardiyan seni seçerse sonuç alamazsın.'], t: 'Önce rolünü iddia edenleri araştır.'},
    muhtar: {p: ['Oylamada: oyun 2 sayılır.', 'Oylar eşit çıkınca: senin oy verdiğin kişi asılır.'], m: ['Oylama açık: oyun 2 sayıldığı fark edilebilir.', 'Gece korunmasızsın.'], t: 'Oyunu sona sakla, belirleyici olan sen ol.'},
    imam: {p: ['Vampirler kutsadığın kişiye saldırırsa: kişi ölmez, bir vampir yanar.', 'Kendini de kutsayabilirsin.'], m: ['Seri Katile, zehre ve asılmaya karşı işe yaramaz.', 'Rolünü söylersen vampirler başka birine gider.'], t: 'Vampirlerin en çok ısırmak isteyeceği kişiyi tahmin et.'},
    muhafiz: {p: ['Koruduğun kişiye saldırı olursa: o yaşar.'], m: ['Saldırı olursa onun yerine sen ölürsün.', 'Kendini koruyamazsın.'], t: 'Kâhin gibi köy için çok değerli birini koru.'},
    gardiyan: {p: ['Bir vampiri hapsedersen: o vampir o gece saldırıya katılamaz.', 'Bir köylüyü hapsedersen: saldırıdan ve yangından korunur.'], m: ['Hapsettiğin köylü de gücünü kullanamaz.', 'Aynı kişiyi üst üste iki gece hapsedemezsin.', 'Zehre karşı korumaz.'], t: 'En çok şüphelendiğin kişiyi hapset. O gece kimse ölmezse bu bir ipucudur.'},
    cadi: {p: ['İyileştirme: vampirlerin kurbanını kurtarır.', 'Zehir: vampir olduğuna emin olduğun kişiyi öldürür.'], m: ['Her iksir oyunda yalnızca 1 kez kullanılır.', 'İyileştirme Seri Katilin kurbanını kurtarmaz.', 'Yanlış kişiyi zehirlersen köye zarar verirsin.'], t: 'Zehri ilk gece harcama, bilgi gelmesini bekle.'},
    avci: {p: ['Ölünce (gece ya da asılarak): birini de yanında götürürsün.'], m: ['Yanlış kişiyi vurursan köy bir kişi daha kaybeder.', 'Yaşarken özel gücün yok.'], t: 'Her gün aklında bir şüpheli tut, ölünce hazır ol.'},
    silahsor: {p: ['Vampirden emin olunca: gündüz oylama beklemeden vurursun.', '2 kurşunun var, günde 1 kez ateş edebilirsin.'], m: ['Ateş edince rolün herkese açıklanır, gece hedef olursun.', 'Yanlış kişiyi vurursan köy zarar görür.'], t: 'İlk kurşunu kesin bilgi gelmeden kullanma.'},
    kizil: {p: ['Misafirlikteyken evine saldırı olursa: kurtulursun.'], m: ['Gittiğin evde biri saldırıyla ölürse sen de ölürsün.', 'Vampirin, Seri Katilin ya da Kundakçının evine gidersen ölürsün.'], t: 'Güvendiğin birine git. Emin değilsen evde kal.'},
    nine: {p: ['Vampir sandığın kişiyi susturunca: ertesi gün oy veremez.'], m: ['Kimin susturulduğunu herkes görür.', 'Yanlış kişiyi susturursan köy bir oy kaybeder.'], t: 'Köyü yanlış yönlendiren kişiyi seç.'},
    saglam: {p: ['İlk gece saldırısında ya da zehirde: ölmezsin.'], m: ['İkinci saldırıda ölürsün.', 'Asılmaya ve yangına karşı canın işe yaramaz.'], t: 'Saldırıdan kurtulursan kime karşı konuştuğunu hatırla.'},
    aptal: {p: ['Köy seni asmaya kalkınca: ilk seferde ölmezsin.'], m: ['Rolün açıklanır ve bir daha oy veremezsin.', 'Gece saldırısında normal ölürsün.'], t: 'Şüpheler sende toplanırsa korkma ama oy hakkını boşa harcama.'},
    kardes: {p: ['Oylamada: güvenebileceğin biri var, birlikte hareket edin.'], m: ['Hep birlikte oy verirseniz vampir takımı sanılabilirsiniz.', 'Gece özel gücün yok.'], t: 'Kardeşin suçlanırsa onu savun, gerekirse kardeş olduğunuzu söyleyin.'},
    copcatan: {p: ['İlk gece: iki kişiyi âşık edersin. Biri vampir çıkarsa ikisi birden gider.'], m: ['İki köylüyü seçersen köy bir gecede 2 kişi kaybedebilir.', 'Kendini seçersen âşığın ölünce sen de ölürsün.', 'İlk geceden sonra özel gücün yok.'], t: 'Âşıkları aklında tut: biri ölünce diğeri neden öldü, bir tek sen bilirsin.'},
    barmen: {p: ['Bir vampiri sarhoş edersen: o vampir o gece saldırıya katılamaz.'], m: ['Doktoru ya da Kâhini sarhoş edersen köye zarar verirsin.', 'Gece korunmasızsın.'], t: 'Emin değilsen pas geç.'},
    medyum: {p: ['Geceleri: mezarlık sohbetinde ölülerden bilgi alırsın.'], m: ['Ölülerden öğrendiğini açıkça söylersen hedef olursun.', 'İlk ölüm olana kadar konuşacak kimse yok.'], t: 'Ölenlere en son kimden şüphelendiklerini sor.'},
    lanetli: {p: ['Vampirler ısırırsa: ölmezsin, vampir olur ve onlarla kazanırsın.'], m: ['Seri Katil saldırırsa ya da asılırsan ölürsün.', 'Vampir olduktan sonra Kâhin sana "köylü değil" görür.'], t: 'Isırılana kadar gerçekten köy için oyna.'},
  };
  const WINHOW = {koy: 'Tüm vampirleri ve katilleri yok edin.', vamp: 'Vampir takımının sayısını diğerlerine eşitleyin.', deli: 'Gündüz oylamasında kendini astır.', kelle: 'Hedefini gündüz oylamasında astır.',
    serikatil: 'Son 2 kişiden biri ol.', kundakci: 'Son 2 kişiden biri ol.'};
  // Rollerin ayar ekranındaki sırası
  const ROLE_ORDER = ['vampir', 'alfa', 'genc', 'vkahin', 'temizlikci', 'serikatil', 'kundakci', 'deli', 'kelle', 'doktor', 'kahin', 'cirak', 'dedektif', 'muhtar', 'imam', 'muhafiz',
    'gardiyan', 'cadi', 'avci', 'silahsor', 'kizil', 'nine', 'saglam', 'aptal', 'kardes', 'copcatan', 'barmen', 'medyum', 'lanetli'];
  // Rollerin güç değeri (dengeli dağılım; sunucudaki ile aynı)
  const ROLE_VALUE = {koylu: 1, doktor: 4, kahin: 7, cirak: 3, dedektif: 6, muhtar: 3, imam: 4, muhafiz: 3, cadi: 5, avci: 3, copcatan: 1, barmen: 2, medyum: 2,
    lanetli: -2, kardes: 2, nine: 3, gardiyan: 4, saglam: 3, aptal: 2, silahsor: 4, kizil: 3,
    vampir: -6, alfa: -8, genc: -7, vkahin: -6, temizlikci: -5, serikatil: -7, kundakci: -7, deli: -2, kelle: -3};
  const WINNERS = {koy: ['🌾', 'Köylüler kazandı!'], vamp: ['🧛', 'Vampirler kazandı!'], serikatil: ['🔪', 'Seri Katil kazandı!'], kundakci: ['🔥', 'Kundakçı kazandı!'],
    deli: ['🃏', 'Deli kazandı!'], kelle: ['🎯', 'Kelle Avcısı kazandı!']};
  const BITERS = ['vampir', 'alfa', 'genc'];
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
    {date:'2026-12-22', day:'Salı', game:'kos', title:'Köstebek Kim?', tag:'Herkes aynı gizli kelimeyi biliyor… biri hariç. Tek kelimelik ipuçlarıyla köstebeği bul!'},
    {date:'2026-12-23', day:'Çarşamba', game:'quiz', title:'Quiz Night', tag:'Sorular ekranda, şıklar telefonunda. En hızlı ve en doğru olan kazanır!'},
    {date:'2026-12-24', day:'Perşembe', game:'vk', title:'Vampir Köylü', tag:'Köye vampirler sızdı. Gece avlanırlar, gündüz aranızdadırlar. Kim yalan söylüyor?'},
  ];
  // Oyunların "nasıl oynanır" adımları (TV oyun ekranı ve duyuru ekranı kullanır)
  const HOWTO = {
    vk: ['Herkesin telefonuna gizli bir rol gelir. Rolünü kimseye gösterme!', 'Gece köy uyur; vampirler ve gece görevi olanlar seçimini telefondan yapar.', 'Sabah ölenler bu ekranda açıklanır. Ölen konuşamaz.', 'Gündüz tartışın, sonra oylayın: en çok oyu alan asılır.', 'Köylüler tüm vampirleri bulursa kazanır. Vampirler köyü ele geçirirse onlar kazanır.'],
    kos: ['Herkese aynı gizli kelime gelir… köstebek hariç.', 'Herkes kelimeyi anlatan TEK kelimelik ipucu yazar.', 'İpuçları bu ekranda açılır, tartışırsınız.', 'Oylamayla köstebeği bulmaya çalışın.', 'Yakalanan köstebek kelimeyi bilirse yine kazanır!'],
    quiz: ['Soru bu ekranda, şıklar telefonunda.', 'Doğru şıkka süre bitmeden dokun.', 'Ne kadar hızlı, o kadar çok puan (en fazla 1000).', 'Üst üste 3 doğru = seri bonusu!', 'Sonunda ilk üç podyuma çıkar.'],
  };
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
  global.CE = {GUIDE, WINHOW, roleArt, ROLE_ORDER, ROLE_VALUE, WINNERS, BITERS, ranks, SCHEDULE, HOWTO, dayLabel, when, suggest, SERVER, AVATARS, COLORS, ROLES, TEAMS, GAMES, PHASES, CH_NAMES, esc, $, $$, avatar, connect, toast, beep, buzz, fmtTime, timeHM, chatLine, qs};
})(window);
