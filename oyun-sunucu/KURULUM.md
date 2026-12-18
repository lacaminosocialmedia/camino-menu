# Oyun Sunucusu: Kurulum (~10 dakika, bir kez yapılır)

Etkinlik sayfasındaki oyunlar (`etkinlik/`) gerçek zamanlı çalışır. Oyuncuların telefonları, menü istatistikleri için kullandığınız Cloudflare hesabında çalışan küçük bir oyun sunucusuna bağlanır. Sunucunun adresi:

`https://camino-oyun.snowy-truth-d361.workers.dev`

Sitedeki sayfalar bu adresi zaten kullanacak şekilde ayarlı (`etkinlik/ortak.js` → `PROD`).

Ücretsiz plan yeterlidir. Her oda ayrı çalışır, 60 kişiye kadar oyuncu alır. 12 saat kullanılmayan oda kendiliğinden silinir.

---

## 1) Bilgisayarda bir kez

Bu klasörde (`oyun-sunucu`) PowerShell açın ve sırayla çalıştırın:

```powershell
npm install
```

```powershell
npx wrangler login
```

Açılan tarayıcı penceresinde Cloudflare hesabınızla giriş yapıp izin verin.

## 2) Moderatör şifresini belirleyin

```powershell
npx wrangler secret put MOD_KEY
```

İstendiğinde moderatör şifresini yazın. Bu şifre moderatör ekranında (`etkinlik/moderator.html`) istenir. Kimseyle paylaşmayın.

## 3) Sunucuyu yayınlayın

```powershell
npx wrangler deploy
```

Sonunda `https://camino-oyun.snowy-truth-d361.workers.dev` adresi yazmalı. Tarayıcıda açınca **"Camino oyun sunucusu çalışıyor."** görünür.

Hesabınızın alt alan adı farklı çıkarsa, `etkinlik/ortak.js` dosyasındaki `PROD` satırını o adresle değiştirin (`https://` yerine `wss://` yazarak).

## Sunucu kodunu değiştirdikten sonra

Yalnızca 3. adımı tekrarlayın (`npx wrangler deploy`).

## Bilgisayarda deneme (isteğe bağlı)

1. `oyun-sunucu` klasöründe `.dev.vars` adlı bir dosya oluşturun, içine `MOD_KEY=deneme` yazın.
2. `npx wrangler dev --port 8787` ile sunucuyu başlatın.
3. Site klasöründe `python -m http.server 8080` çalıştırın, `http://127.0.0.1:8080/etkinlik/` adresini açın.

Sayfalar `127.0.0.1` üzerinden açılınca kendiliğinden yerel sunucuya bağlanır.

---

## Oyun gecesi nasıl yürütülür?

1. Moderatör, tablet ya da bilgisayardan `…/etkinlik/moderator.html` adresini açar, şifreyi girer, **Yeni oda aç** der.
2. **📺 Katılım ekranı** düğmesi büyük QR kodu ve oda kodunu gösterir. Bunu TV'ye yansıtın. Misafirler QR'ı okutup adlarını ve avatarlarını seçer.
3. Oyunu seçin, ayarları yapın (Vampir Köylü için **önerilen dağılım**), **Oyunu başlat**.
4. Fazları moderatör ekranındaki düğmelerle ilerletin:
   - Vampir Köylü: Gece → Sabahı getir → Oylamayı aç → Oylamayı bitir → Geceye geç
   - Köstebek: İpuçlarını aç → Oylamayı aç → Oylamayı bitir → Yeni tur
   - Bilgi Yarışması: Sonraki soru (süre dolunca cevap kendiliğinden açılır)
5. **⏸ Beklet** her şeyi dondurur. **🔇 Sohbeti kapat** genel sohbeti kilitler. Süre düğmeleri herkesin ekranına geri sayım koyar.
6. Moderatörün sayfası kapanır ya da yenilenirse, aynı kodla **Bağlan** deyip kaldığınız yerden devam edersiniz. Oyuncular da telefon kilitlenip açılınca aynı kimlikle geri döner.

---

## TV ekranları

| Ne zaman | Adres | Ne gösterir |
|---|---|---|
| Oyun gecelerinden önce | `…/etkinlik/duyuru.html` | Bu haftanın programı (Salı Quiz Night, Çarşamba Vampir Köylü, Perşembe Köstebek Kim?). Her gecenin tanıtımı ve QR kod. "BU AKŞAM" / "YARIN" etiketleri tarihe göre kendiliğinden değişir. |
| Oyun gecesi | `…/etkinlik/ekran.html?oda=KOD` | Canlı yayın: katılım QR'ı, Vampir Köylü'de herkesin evi, gece/gündüz gökyüzü, ölüm ve asılma duyuruları, tartışma süresi, oylar. Quiz'de soru, şıklar ve sıralama. Köstebek'te ipucu kartları. Altta canlı sohbet şeridi. |

- Moderatör ekranındaki **📺 TV ekranını aç** düğmesi doğru adresi açar. TV'de açıp tam ekran yapın (fare hareket edince sağ altta **⛶ Tam ekran** ve **🔊 Ses** düğmeleri çıkar).
- Ses efektleri için TV'de bir kez **🔊 Ses kapalı** düğmesine tıklayın. Tarayıcılar sesi ancak bir tıklamadan sonra açar.
- TV'nin göstereceği sahneyi moderatör ekranındaki **📺 TV ekranı sahnesi** kutusundan seçin: otomatik oyun, katılım/QR, kurallar, sıralama, mola ya da büyük yazı.
- Program tarihleri `etkinlik/ortak.js` dosyasındaki `SCHEDULE` listesindedir; sonraki haftalar için orayı değiştirmek yeterli.

---

## Puanlar ve ödüller

- Her oyun bitince puanlar kendiliğinden yazılır. Moderatör ekranında **🏆 Puan tablosu** düğmesi gecenin tablosunu açar:
  - **⬇ Excel (CSV) indir**: ödül vermeden önce tabloyu kaydet.
  - **📺 TV'de göster**: tabloyu TV'ye yansıtır.
  - **− / +**: itiraz olursa puanı elle düzeltir.
- Puanlar odada birikir. **Gece boyunca aynı odada kalın**; yeni oda açılırsa tablo sıfırdan başlar.
- Vampir Köylü ve Köstebek Kim? bireysel ödüllendirilir. Puan kuralları Etkinlik sayfasındaki **Puanlama ve ödüller** bölümünde yazılı.
- **Quiz Night takımlı:** lobide **Takımlar** kutusundan "6 masa" gibi hızlı bir düğmeye bas ya da takım adlarını yaz. Oyuncular telefonundan takımını seçer; seçmeyenleri moderatör ekranından atayabilirsin. Takım puanı varsayılan olarak üyelerin ortalamasıdır (istersen toplam yapılabilir).

## Kaç kişi?

| Oyun | En iyi | En çok |
|---|---|---|
| Quiz Night | 10–60 | 100 kişi, 16 takım |
| Vampir Köylü | 8–20 | 30 |
| Köstebek Kim? | 5–15 | 30 |

Yük testi: 100 oyuncu aynı saniyede cevap verdiğinde sonuç herkese yaklaşık 0,5 saniyede ulaştı. Bunun için sunucu kısa aralıklarla biriken değişiklikleri tek seferde gönderiyor. Asıl sınır mekânın Wi-Fi'ı: 100 telefon için her güncelleme toplam yaklaşık 1,2 MB.
