# TV Kumanda: Claude Code için notlar

iPhone'da Scriptable içinde çalışan Sony BRAVIA kumandası. Hedef TV: KDL-50W815B (2014, Android TV değil). Kullanıcıyla Türkçe konuş, kısa ve sade yaz, teknik ayrıntıyı ancak gerekince ver.

## Dosyalar
- `src/app.js`: Scriptable tarafı (TV ile konuşma, kayıt, güncelleme). `src/body.html`, `src/head.html`: ekran. `src/tokens.css`: tasarım ölçüleri, değiştirme.
- `TV-Kumanda.js`: `build.py` çıktısı. **Elle düzenleme.** iPhone'daki Güncelle düğmesi bu dosyayı `main` dalından indirir, yani `main`'e giden her şey yayındır.
- `test/test.mjs`: sahte TV, sahte Scriptable ve gerçek tarayıcı ile uçtan uca test.

## Çalışma sırası
0. Bu depoda birden çok oturum çalışabiliyor. İşe başlarken ve yayından hemen önce `git fetch origin main` yap, `main` ilerlemişse birleştir. Sürüm 12 iki oturumda birden yapılmıştı.
1. `src/` içinde değiştir.
2. `npm install && npx playwright install chromium` (bir kez), sonra `npm test`. Hata 0 olmalı.
3. `onizleme/*.html` sayfalarına iPhone genişliğinde (390 px) gözle bak.
4. Yayınlarken `src/app.js` içindeki `VERSION` sayısını 1 artır, yeniden derle, kullanıcıya sorup `main`'e gönder. Sayı artmazsa telefon güncellemeyi görmez.

## Kurallar
- Depo herkese açık. Pre-Shared Key, TV'nin IP adresi ya da kişisel bilgi koda, teste veya commit'e yazılmaz. Gerçek TV ile deneme gerekiyorsa kullanıcı değerleri kendisi `.env` dosyasına yazar (git dışında).
- Güncelle düğmesi dosyanın ilk satırını, `const VERSION = N;` satırını ve son satırdaki `Script.complete();` ifadesini denetler. Bu üçünü bozma.
- Sayfada ters tırnak ve `${` kullanma, HTML `String.raw` içine gömülüyor.

## Scriptable'da öğrenilenler
- `evaluateJavaScript(..., true)` (completion) ile kurulan köprü iPhone'da siyah ekran verdi. Şimdi sayfa `__take` ve `__put` ile düz metin olarak yoklanıyor.
- Kumanda kapanınca betik hemen durmalı, yoksa Scriptable'da dönen simge kalıyor ve yeniden açılamıyor. `stop` değişkeni bunun için.
- Ekran kilitlenince ya da uygulama değişince sayfa donar, bu kapanma değildir. Sürüm 6 ve öncesi bunu kapanma sanıp duruyordu. Şimdi `QUIET` kadar uyanık süre hareketsizlik gerekiyor, asıl kapanma haberi `present()`'ten gelir.
- Sürüm 7 kilit açılınca yanlış "Kumanda durdu" alarmı verebiliyordu (uykuda kaybolan çağrı, testte canlandırıldı). Sürüm 8'de önce "Yeniden bağlanıyor" çıkar, gerçekten durursa kod yazar: sürüm / son yoklamadan beri sn / hareketsiz sn / üst üste hata.
- Kullanıcı kumandayı Kısayollar'daki "Run Script" adımıyla açıyor. O adım betiğin bitmesini bekler ve "cancelled" uyarısı verir. Sürüm 9'dan beri betik kendini `URLScheme.forRunningScript()` adresiyle (`direkt=1`) yeniden açıp hemen bitiyor, `reopen()`. Yeni açılış gelmezse sonraki açılışta eski yönteme döner.
- Kullanıcı iCloud Drive kullanmıyor, betik yerel dosya olarak duruyor.

## TV
- Kimlik: `X-Auth-PSK` başlığı. Tuşlar: `POST /sony/IRCC` (bu nesilde büyük harf), SOAP. Diğerleri: `/sony/system` ve `/sony/avContent`, JSON.
- Tuş kodları: `CODES` yedek listedir, TV `getRemoteControllerInfo` ile kendi listesini verirse o kullanılır. `CODES`e tuş eklenince `KEYS` sayısını 1 artır ki kayıtlı liste tazelensin.
- Orijinal kumanda RM-ED060. Bilerek eklenmeyenler: DISCOVER, RELATED SEARCH ve SOCIAL VIEW (eski internet servisleri), DIGITAL/ANALOG, REC, TV PAUSE ve TITLE LIST (TV'ye kayıtlı USB disk ister). SEN (uygulamalar) yalnızca TV kodunu verirse görünür.
- Kanallar: `getSourceList` (scheme tv), `getContentList` 50'şer 50'şer. Kanal açma: `setPlayContent`.
- Kanal menüsünün sırası TV'den değil `body.html` içindeki `HD` ve `SD` listelerinden gelir (kablo temel paketi, 31.12.2026). Eşleşme ada göre, TV'deki numara değişse de bozulmaz. Listede olmayan her kanal en alttaki kapalı bölüme düşer. Bir kanalın adı değişirse yeni ad da listeye eklenmeli. 20'den az ad tutarsa TV'nin kendi sırası gösterilir.
- Kanal sırası ağdan tek komutla değişmiyor. Menüdeki sıralama ekranını tuşlarla kullanmak çalıştı ama yavaş ve kırılgan, kullanıcı vazgeçti. Yeniden önerme.
- Bekleme: kapandıktan kısa süre sonra ağdan açılıyor. Bir gece sonra TV hiç cevap vermedi, oysa Uzaktan Başlatma açıktı ve adres değişmemişti (TV kabloyla bağlı). Yakın modellerde (KDL-42W805A, 42W800B) uzun beklemeden yalnızca Wake on LAN uyandırıyor. Scriptable bildiğimiz kadarıyla UDP gönderemiyor, bu yüzden ayrı bir uygulama gerekir. Kullanıcı ek uygulama istemedi, TV'ye bağlı kutuyla (CEC) açmayı da istemedi, modem de FRITZ!Box değil. Yeniden önerme, uzun beklemeden sonra TV orijinal kumandayla açılıyor. Sürüm 10'dan beri TV kapalıyken ekran açık kaldıkça birkaç saniyede bir sorulur (`off`, `watchTv`), TV açılınca yazı kendiliğinden düzelir.
- HDMI adları: `getCurrentExternalInputsStatus` içindeki girişin etiketi, yoksa aynı porttaki `extInput:cec` cihazının adı. Kullanıcının Ayarlar'da yazdığı ad (`cfg.names`) hepsinin önünde. Sürüm 11'de kullanıcının TV'sinden ad gelmedi, nedeni bilinmiyor (TV'nin ham cevabı görülmedi, HDMI-CEC kapalı olabilir). Adlar elle yazılıyor.
- Kutu ekranı (`#box`, sürüm 13): açık kaynağın adı kutu ya da Chromecast gibiyse kendiliğinden gelir (`boxName`, `iconFor`). Tuşlar TV'ye gider, TV onları HDMI-CEC ile kutuya iletir. Kullanıcının TV'sinde ve Mi Box'ta CEC açık, okların çalıştığını söyledi. Kutunun kendi kumandası (Android TV Remote) TLS ve istemci sertifikası isteyen ayrı bir bağlantı, bildiğimiz kadarıyla Scriptable kuramıyor.
- Kutunun gücü (sürüm 14): üstteki `.seg` düğmesi TV ile kutu ekranı arasında geçer (`go`), TV'ye geçmek kaynağı değiştirmez. Kutu ekranındaki güç tuşu TV'yi kapatmaz, `SyncMenu` açar (`boxPower`), kullanıcı orada Cihaz Kontrolü, Kapat seçer. Kutuyu tek tuşla kapatan bir IRCC kodu bulunamadı. Aynı nesil KDL-70W850B kılavuzuna göre (arama sonucundaki alıntı, sayfa açılamadı) Cihaz Kontrolü cihazı kapatabiliyor ve menüsünü açabiliyor. Kullanıcının TV'sindeki menü sırası henüz görülmedi, görülürse tek tuşa indirilebilir. Uyuyan kutunun HDMI girişi seçilince uyanıp uyanmadığı bilinmiyor.
- Açık kaynak `source()` ile okunur, kartta işaretlenir.

## Durum
- Kullanıcının iPhone'unda çalıştığı görüldü: bağlantı, tuşlar (sürüm 2). Sürüm 3 (TV düğmesi, kanal menüsü) için "oldu" dedi. Tuşlar ekranı telefonda görüldü, yani Güncelle düğmesi yeni sürümü kuruyor. Sürüm 8: ekranı kilitleyip denedi, çalışıyor (ne kadar kilitli kaldığını söylemedi). Sürüm 9: kısayoldan açınca "cancelled" uyarısı artık gelmiyor. Sürüm 10 için "çalışıyor" dedi. Sürüm 13 kuruldu, Mi Box'ta oklar, OK ve Geri çalışıyor.
- Henüz onaylanmadı: kapatıp tekrar açma düzeltmesi (sürüm 4), Tuşlar ekranı (sürüm 6, gerçek TV'de denenmedi), yeni arayüz (sürüm 11), kablo sırasına göre kanal menüsü (sürüm 12), Mi Box'ta oynatma tuşları (sürüm 13), TV | Mi Box düğmesi ve kutuyu Sync Menu ile kapatma (sürüm 14).
- İstenmedi ama konuşuldu: Xcode ile gerçek iPhone uygulaması (ücretsiz Apple hesabında 7 günde bir yeniden yükleme gerekir).
