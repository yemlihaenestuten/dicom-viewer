# DICOM Görüntüleyici: proje notları

Tek dosyalık tarayıcı DICOM görüntüleyici (CT/MR/X-ray/PET, MPR, ızgara, füzyon). Sahibi: Medikal Fizik Uzmanı Yemliha Enes Tüten. Yayın: GitHub Pages (depo kökü). Kullanıcı Türkçe yazar: yanıtlar Türkçe, selamlama ve övgü yok, doğrudan konuya gir, hatayı açıkça söyle, virgülü az kullan, mümkünse geçmiş zaman, madde işareti yerine konuşma düzeni.

## Derleme
Kaynak `src/` altındaki parçalardır. Çıktı depo köküne yazılır (Pages bunu yayınlar):

    python3 tools/make_site.py V.2 https://yemlihaenestuten.github.io/dicom-viewer/
    python3 tools/make_readme.py https://yemlihaenestuten.github.io/dicom-viewer/ V.n

`make_site.py` parçaları sırayla birleştirir (p1_head.html, p0b_i18n_more.js, p0_i18n.js, p0c_v7.js, p2a_dicom.js, p2c_jpx.js, p2d_codecs.js, p2b_volume.js, p3a_core.js, p3b_ui.js, p3c_studies.js, p3e_tools.js, p3f_rt2.js, p3d_update.js, p4_tail.html), sürümü `VER` sabitine yazar ve `index.html`, `DICOM_Goruntuleyici.html`, `version.json`, `sw.js`, `manifest.webmanifest`, simgeleri üretir. Kök dizindeki bu dosyalara elle dokunma, `src/` değiştirip yeniden derle.
Sürüm yayınlama: derle, commit, push. İsteğe bağlı olarak `gh release create V.n DICOM_Goruntuleyici.html --latest` ile release açılır. README ve depo açıklamasındaki indirme bağlantısı `indir.html` (kaynağı `src/indir.html`): sitedeki güncel dosyayı `DICOM GÖRÜNTÜLEYİCİ_GG.AA.YYYY_V.n.html` adıyla indirir. GitHub release dosya adındaki Türkçe harfleri ve boşlukları sildiği için release bağlantısı kullanılmaz. `sw.js` içindeki sürüm değiştiği için tarayıcılar yeni sürümü algılar. Programdaki Güncelle düğmesi `version.json` ile `VER` değerini karşılaştırır.

## Kurallar (kullanıcının kalıcı istekleri)
- Her yeni sürümde ve her değişiklikte sıra: derle, test, commit, GitHub'a push, canlı siteyi doğrula. **En son adım** masaüstündeki `~/Desktop/DICOM GÖRÜNTÜLEYİCİ` klasörünü güncellemek: `proje/` içinde `git pull`, `surumler/` içine `DICOM GÖRÜNTÜLEYİCİ_GG.AA.YYYY_V.n.html`, `DICOM GÖRÜNTÜLEYİCİ - Proje Rehberi.md` içindeki ilgili bölümler, kullanılan betikler `yardimci-araclar/` içine. Ana klasörün köküne yalnızca son sürümün dosyası konur, kökteki eski sürüm dosyası Çöp Sepeti'ne taşınır (`surumler/` arşivi kalır).
- Karşılama penceresinin altında "🌐 Language · <dil>" yazılı dil seçici (`#wLang`) vardır, üst şeritteki `#langSel` ile eşlenir.
- Karşılama penceresi her açılışta görünür. "Bir daha gösterme" yok. Her sürümde yetenek listesi ve Yenilikler 17 dilde güncellenir.
- Başlık "DICOM GÖRÜNTÜLEYİCİ", altında "Medikal Fizik Uzmanı Yemliha Enes Tüten Tarafından geliştirilmiştir". **Unvan yalnız Türkçede "Uzmanı"dır. Diğer dillerde "Expert/uzman" yazılmaz, medikal fizikçi yazılır** (Medical Physicist, Medizinphysiker, físico médico, 医学物理士 vb.). Ekranda, DVH grafiğinde, PNG ve raporda görünen imza `signTx()` ile dile göre yazılır, CSV satırındaki `SIGN.full` Türkçe kalır. Sağ altta imza ve sürüm (V.1, V.2...). Karşılamada açık kaynak, ücretsiz ve e-posta yemlihaenestutenwork@gmail.com yazar.
- Diller (V.6'dan beri 17): Türkçe (varsayılan), English, 中文, हिन्दी, Español, العربية, Français, Português, Русский, Deutsch, 日本語, فارسی, 한국어, Italiano, Polski, Українська, Azərbaycanca. Dil listesi bu sırada (Türkçe, İngilizce, sonra konuşan sayısına göre). Yeni her metin `p0_i18n.js` içindeki `EXACT_ROWS` (tam eşleşme) ya da `PHR_ROWS` (ifade kalıbı) satırlarına 6 sütunla (tr en de ko ja ru) eklenir. Diğer 11 dil `src/p0b_i18n_more.js` içindeki `I18N_MORE` nesnesindedir: `ex` Türkçe anahtarla, `ph` İngilizce kalıp metniyle eşleşir, eksik olan İngilizceye düşer. Bu dosya elle değil, masaüstündeki `yardimci-araclar/V6_diller/` betikleriyle üretilir (çeviri dosyaları `*.tsv`, `regen17.py`). Yeni metin eklerken 11 dilin çevirisini de ekle. Kalıplarda baştaki ve sondaki boşluklar İngilizce kalıptan kopyalanır. Arapça ve Farsça sağdan sola (`RTL_LANGS`, `dir=rtl`). Kaynak metinler Türkçedir. Çeviri fonksiyonu `TX()` (DICOM etiket tablosu `T` ile karışmasın). DICOM etiket adları (Frame of Reference vb.) her dilde İngilizce kalır.
- Alt bilgide imzanın yanında `İletişim: yemlihaenestutenwork@gmail.com` (mailto) bağlantısı vardır.
- İşaret yalnızca konulduğu kesitte görünür. İşaretler seri kapansa da altta listelenir.
- Dosya seçme ve klasör seçme ayrı düğmelerdir (ZIP ekle, Klasör ekle).
- Düğmelerde fare üzerine gelince açıklama (title/tooltip) çıkar. Yeni düğmeye `TIPS` listesine açıklama eklenir.
- Tek dosya (file://) güncellemesi `p3d_update.js` içindeki `fileUpdater()`: yayın adresindeki `version.json` (sürüm ve `date`) okunur, yeni sürüm varsa `DICOM_Goruntuleyici.html` indirilip `DICOM GÖRÜNTÜLEYİCİ_GG.AA.YYYY_V.n.html` adıyla kaydedilir. Otomatik kontrol yalnızca açılıştan sonraki ilk 1 dakikada yapılır (15 sn arayla), sonra yalnızca Güncelle düğmesiyle. Otomatik kontrol yeni sürüm bulursa indirmeden önce bir kez sorar (`#updAsk`). İnternet yoksa düğmenin yanında Çevrimdışısınız yazar (`setNetOff`).
- Güncelle düğmesi (`#updBtn`) masaüstünde üst şeritte dil seçiminin yanında, telefonda alt bilgide durur (`placeUpd`). Yazısı `setUpdState`: yeni sürüm varsa "Güncelleme", yoksa "Güncel", kontrol edilmediyse "Güncelle".
- Sağ altta yayın tarihi ve sürüm yazar (`BUILD_DATE`, make_site.py doldurur).
- Yenilikler penceresi (`NEWS`, `#news`): her sürümde 6 dilde yeniden yazılır, karşılamadan önce açılır. "Bir daha gösterme" işaretlenirse `localStorage.dicomNewsHide` o sürüme eşitlenir ve o sürüm için açılmaz.
- Masaüstünde tüm sayfa pencereye sığar, kaydırma olmaz (`--vh`, `fitHeights()` alt bilginin altını pencere altına eşitler). Masaüstü koşulu `DESK` = `(min-width:721px) and (hover:hover),(min-width:721px) and (min-height:521px)`. Telefon düzenine (≤720 px ya da dokunmatik yatay ≤520 px yükseklik) dokunulmaz.
- Masaüstünde İşaretler/Etiketler paneli (`#side`) sabit yan paneldir, araç çubuğundaki `#mkBtn` ile açılır, `#sideX` ve Esc ile kapanır. Tüm işaretler listesi (`#allMk`) masaüstünde panelin içine taşınır, telefonda eski yerinde kalır. Düğmedeki sayı tüm işaret sayısıdır.
- Simge: `make_site.py` içindeki `LOGO_SVG` (başlık logosu ve sekme simgesi, HTML'e data URI olarak gömülür) ve `icon()` (PNG simgeler). İkisi aynı çizimdir: koyu camgöbeği zemin, aksiyel beyin kesiti, nişangâh.

- İmza: kodun birçok yerinde imza vardır ve silinmez: her JS parçasının başında `/*! ... */` (make_site.py `SIG`), `<meta name="author">`, `copyright`, `generator`, HTML yorumu, `p3e_tools.js` içinde kodlanmış `SIGN` ve `window.DICOM_GORUNTULEYICI_IMZA`, alt bilgi/başlık/karşılama imzasını 4 sn'de bir ve değişiklikte geri yazan `_yetCheck`, CSV ve DVH çıktılarındaki imza satırı. Yeni özellik eklerken bunlara dokunma.
- V.5 araçları `p3e_tools.js` içinde: SUV (PET'te kilo yoksa Ayarlar'daki Kilo girişi), Elips (E) ve Küre (K) ölçümü, sine (Boşluk), kalın kesit (Ortalama/MIP/MinIP), RT sekmesi (RTSTRUCT konturları, RTDOSE renkli ya da izodoz, DVH). Ayrıştırıcı SQ dizilerini okur (`readSeq`), örtük VR için `SQ_TAGS` ve `IMPL_VR`.

## Test
Playwright (chromium) ile denendi: dil taraması (Türkçe artık metin, taşma, konsol hatası), ZIP/klasör yükleme, ızgara, füzyon, işaret, açı, seri kapatma, ilk görünüm, görüntüleri kaldırma, mobil taklit, çevrimdışı ve V.1→V.2 güncelleme. Gerçek telefonlarda denenmedi. V.5: yapay BT+PET+RTSTRUCT+RTDOSE (pydicom ile üretilen) ve gerçek PET/BT (kilosuz, anonim) verisiyle tarayıcı panelinde denendi. Gerçek RT planlama verisinde (RTSTRUCT/RTDOSE) denenmedi.

## V.7 notları
- Yeni parçalar: `p0c_v7.js` (V.7 Yenilikler listesi 17 dilde, `V7NEWS`; ilk 8 madde karşılamadaki yetenek listesine `welBody()` ile eklenir), `p2c_jpx.js` (pdf.js JPEG 2000 çözücü, Apache 2.0, elle düzenleme yapma), `p2d_codecs.js` (JPEG-LS, LZMA/LZMA2, 7z), `p3f_rt2.js` (kalem, ara değerleme, RTPLAN, DVH A/B, fark haritası, doz kısıtları, PET MTV/TLG, PNG, rapor, adları gizle).
- Lisans: MIT (`LICENSE`), üçüncü taraf bildirimi `THIRD_PARTY_NOTICES.md`. `SIG`, HTML yorumu ve meta etiketlerinde lisans yazar.
- `sw.js` sayfayı ağ öncelikli alır (`skipWaiting`), yoksa önbellekten açar. Web sürümünde yeni sürüm bulunursa ve kullanıcı görüntüsü yüklü değilse sayfa kendiliğinden yenilenir (`p3d_update.js`). Site her açılışta güncel sürümü gösterir.
- README görselleri `docs/images/` altında (hero, rt, pet, grid, dvh, mobile; _tr ve _en). Görüntüler test sunucusunda yapay veriyle `shot.html?scene=...` ve headless Chrome ile çekilir (betikler masaüstü `yardimci-araclar/V7/`).
- Çizim silme: görüntüdeki elips, küre ve cetvel etiketinin yanında × düğmesi var (`xBtn`, tıklama alanları `v.hits`). **Silgi** aracı (X) tıklanan ya da üzerinden geçilen işareti, cetveli, elipsi, küreyi ve kalem konturunu siler (`eraseAt`, şekiller her çizimde `v.shapes` içine yazılır). Kalem konturu silinince Ctrl+Z ile geri gelir. Yeni çizim türü eklenirse `v.shapes`'e ve gerekiyorsa `xBtn`'e eklenmeli. Etiket sağa sığmazsa şeklin soluna yazılır.
- Kalem: yapı yoksa ilk çizimde otomatik "Yapı 1" açılır. Çizim araçları (İşaretle, Elips, Küre, Kalem, Silgi) ızgarada seçilince seçili kutunun serisi 3 kesitte açılır (`setTool`).
- Araç çubuğu (masaüstü) gruplu: üst satır görünüm (`#viewGrp`) ve fare araçları (`#toolGrp`, iki bitişik blok `.seg`), `.brk` ile satır kırılır, alt satır yakınlaştırma, açı/oynatma, çıktı (Adları gizle, PNG, Rapor) ve sağda `#endGrp` (İşaretler/Etiketler, Ayarlar, İlk görünüm). Başlık ve imza `.ttl` içinde alt alta. Telefonda `.ttl` ve `.seg` düz akar, düzen eskisi gibidir.
- Canvas'a yazılan metinler DOM dil taramasına girmez: yeni canvas metni eklerken `TX()` tam eşleşme satırını da ekle (örnek: `Maks.`, `Ort.`).

## Sıradaki işler
- Yüklemeyi daha da hızlandırma: Web Worker ile çözme, ZIP için yerleşik DecompressionStream.
- Çizimde kasma varsa WebGL ile GPU çizimi (yedek yol bırakılarak).
