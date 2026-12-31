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
- Kutu ekranı (`#box`, sürüm 13): adı kutu ya da Chromecast gibi olan girişler üstteki seçimde çıkar (`boxOf`, `iconFor`). Tuşlar TV'ye gider, TV onları HDMI-CEC ile kutuya iletir. Kullanıcının TV'sinde ve Mi Box'ta CEC açık, okların çalıştığını söyledi. Kutunun kendi kumandası (Android TV Remote) TLS ve istemci sertifikası isteyen ayrı bir bağlantı, bildiğimiz kadarıyla Scriptable kuramıyor.
- Kumanda seçimi (sürüm 16): üstteki `.seg` yalnızca ekranı değiştirir (`pick`, `cfg.screen`), kaynağa dokunmaz. Kaynak değişince de ekran değişmez. Kullanıcı ikisinin bağımsız olmasını istedi, yeniden bağlama.
- Kutunun gücü (sürüm 15): tek tuş kodu yok, `boxMenu` Sync Menu'de tuş basar. Sıra kullanıcının TV'sinin fotoğrafından: Sync Menu'de 2. satır Cihaz Kontrolü, orada 1. Home (Menü), 5. Gücü Kapat. Elle denendi, kutu böyle kapanıyor. Otomatik basma da gerçek TV'de çalıştı (kapatma, sürüm 15).
- Chromecast (kumandasız eski model, 4K değil): güç ve Home tuşları fotoğraflı ana ekrana döndürür (kullanıcının isteği). HDMI'dan Home komutunu dinlemiyor (sürüm 18), Geri yalnızca YouTube'un "yayına hazır" ekranına dönüyor, Durdur ve Çıkış da ana ekrana döndürmüyor. Sürüm 19'da `castHome` uygulamayı ağdan kapatır: DIAL `DELETE /apps/YouTube/run`, 8008. Dayanağı tek ve eski bir kaynak, kullanıcı kurdu, fotoğraflı ekran gelmedi ve "olmuyor demek ki" dedi. Ekranda hangi yazının çıktığı bilinmiyor (bulunamadı, kapatmadı ya da görünmüyor), yani neden olmadığı belli değil. O yazı görülmeden yeni yol deneme.
- Kutuyu telefondan açmanın yolu yok, yeniden önerme. Denendi: aynı girişi seçmek (sürüm 14), `extInput:cec` adresini `setPlayContent` ile seçmek (sürüm 15), Sync Menu'de Cihaz Seçimi (kapalı kutu listede yok), iPhone'dan YouTube yayınlama (kutu listede yok, yani ağda da görünmüyor). Sürüm 17'de açma düğmesi kaldırıldı, kapatınca kendi kumandası gerektiği yazılıyor. `cfg.asleep` kapalı kutuda menünün yeniden açılmasını engeller.
- Boş girişler Ayarlar'daki Göster işaretiyle gizlenir (`cfg.hidden`), gizlenenin adı da silinir. Kullanıcının HDMI 4'ü boş ama TV ona ad veriyordu, silinen ad bu yüzden geri geliyordu (sürüm 15'e kadar).
- Açık kaynak `source()` ile okunur, kartta işaretlenir.

## Durum
- Kullanıcının iPhone'unda çalıştığı görüldü: bağlantı, tuşlar (sürüm 2). Sürüm 3 (TV düğmesi, kanal menüsü) için "oldu" dedi. Tuşlar ekranı telefonda görüldü, yani Güncelle düğmesi yeni sürümü kuruyor. Sürüm 8: ekranı kilitleyip denedi, çalışıyor (ne kadar kilitli kaldığını söylemedi). Sürüm 9: kısayoldan açınca "cancelled" uyarısı artık gelmiyor. Sürüm 10 için "çalışıyor" dedi. Sürüm 13 kuruldu, Mi Box'ta oklar, OK ve Geri çalışıyor. Sürüm 17 için "hepsi çalışıyor" dedi: bağımsız kumanda seçimi, silinen giriş adı, kutunun Home tuşu, kutuda oynat, duraklat ve sarma.
- Henüz onaylanmadı: kapatıp tekrar açma düzeltmesi (sürüm 4), Tuşlar ekranı (sürüm 6, gerçek TV'de denenmedi), yeni arayüz (sürüm 11), kablo sırasına göre kanal menüsü (sürüm 12).
- İstenmedi ama konuşuldu: Xcode ile gerçek iPhone uygulaması (ücretsiz Apple hesabında 7 günde bir yeniden yükleme gerekir).
