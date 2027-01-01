<a id="top"></a>

<div align="center">

<img src="icon-512.png" width="112" height="112" alt="DICOM Viewer icon">

# DICOM Görüntüleyici · DICOM Viewer

**Tek dosyalık, kurulumsuz, ücretsiz DICOM/WSI/EKG/3B görüntüleyici, Patoloji/Optik analiz stüdyosu ve TPS/Linac/BT/Nükleer Tıp medikal fizik QA aracı.**<br>**A single-file, zero-install, free DICOM/WSI/ECG/3D viewer, Pathology/Optics analysis suite, and TPS/Linac/CT/Nuclear Medicine physics QA platform in your browser.**

<sub>V.15.0.2 · 119 ms açılış · 0 AI · 0 harici kütüphane · %100 offline · UDF/ISO/ISZ CD · 3B Cut-Open · DRR · NMI · WHO/RANO · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · Splice · Linac Log · TG-142 · Brakiterapi TG-43 · WSI (SM/.svs) · ECG/EDF · OCT · Video</sub>

[![Download](docs/badges/download.svg?v=V.15.4.1)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html) [![Open in Browser](docs/badges/open.svg?v=V.15.4.1)](https://yemlihaenestuten.github.io/dicom-viewer/) [![Releases](docs/badges/releases.svg?v=V.15.4.1)](https://github.com/yemlihaenestuten/dicom-viewer/releases)

![languages](docs/badges/languages.svg?v=V.15.4.1) ![install](docs/badges/install.svg?v=V.15.4.1) ![privacy](docs/badges/privacy.svg?v=V.15.4.1) ![runs on](docs/badges/runs-on.svg?v=V.15.4.1) [![license](docs/badges/license.svg?v=V.15.4.1)](LICENSE)

<img src="docs/images/hero_en.png" alt="DICOM Viewer on a laptop and a phone" width="900">

[Türkçe](#tr) · [English](#en) · [中文](#zh) · [हिन्दी](#hi) · [Español](#es) · [العربية](#ar) · [Français](#fr) · [Português](#pt) · [Русский](#ru) · [Deutsch](#de) · [日本語](#ja) · [فارسی](#fa) · [한국어](#ko) · [Italiano](#it) · [Polski](#pl) · [Українська](#uk) · [Azərbaycanca](#az)

</div>

| 🖥️ Görüntüleme · Viewing | 🔬 Patoloji, Optik & Bilim | 🎯 Radyoterapi, Braki & TPS | ☢️ Nükleer Tıp & Fizik QA |
|---|---|---|---|
| **Anlık Açılış (`119 ms` → Worker `224³`)**, **7 sütun kaydırmasız menü**, **`4'lü MPR + 3B Cut-Open`**, **`DRR` & Sanal US**, **`NMI` BT↔MR**, **`WHO/RANO` & `Undo/Redo`**, **`ROI W/L` & `Sparkline`**, **`Body Map` + `SHA-256`**, **`6000,3000` Overlay**, **Sıfır-RAM `UDF / ISO / ISZ / CSO` CD**, **`IndexedDB` & `.webm`**, **`Ctrl+K` Palet** | **Akışlı WSI (`SM` + `.svs`/`.ome.tif` BigTIFF)**, **`H-DAB` / `H&E` / IHC / `Tissue Wand` / Seri WSI**, **Fiji `.roi` & QuPath `.geojson`**, **`Slanted-Edge MTF50` / LCA / CRF**, **`EDF` Focus Stacking & `ISO 25178`**, **`Richardson–Lucy` / Kolokalizasyon / FRAP / Jel**, **`.json/.py/.ijm` Reçete**, **Eğri Uydurma**, **Kopya/Splice Tarayıcı**, **ECG / `.edf`**, **OCT + Fundus**, **STL / OBJ** | **Görüntü Üstü Hızlı Plan HUD**, **Brakiterapi (`RTPLAN` Kateter + AAPM TG-43 3B `RTDOSE`)**, **Organ Bazlı `α/β` 3B Voksel `EQD2 / BED` Haritası**, **4D-CT (4D-MIP/AIP)**, **Plan A / B yan yana**, **BEV & 60 çift MLC**, **TG-101/HyTEC/Timmerman**, **3B Marj/Boolean/DSC**, **TPS İçin Hazırla (Eclipse / Monaco)** | **Linac Log QA (`.bin` `VOSTL` · `.dlg` · `.trf` + 2B Akı Gamma)**, **AAPM TG-142 (Winston-Lutz 3B · Picket Fence · Star-Shot) & Catphan BT MTF**, **Portal QA** (EPID TG-218), **Hasta QA Gamma** (`.mcc` ↔ RTDOSE), **Tomoterapi Film QA** (TG-148), **PERCIST 1.0 / Patlak / SIRT Y-90 / MIRD**, **PS3.15 Anonimleştirici** |

---

<a id="tr"></a>

## Türkçe · DICOM Görüntüleyici

**Tarayıcıda çalışan tek dosyalık DICOM görüntüleyici, TPS hazırlayıcı ve medikal fizik QA aracı. Ücretsiz ve açık kaynak.**

Bilgisayarlı tomografi (BT), manyetik rezonans (MR), röntgen, PET ve radyoterapi (RT) DICOM dosyalarını tarayıcıda açan, kurulum gerektirmeyen, tek dosyalık ve ücretsiz bir görüntüleyicidir. Dosyalar hiçbir sunucuya yüklenmez, yalnızca cihazınızda işlenir. Tanı amaçlı değildir.

**[⬇️ İndir (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Desteklenen platformlar:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge ve Firefox.

> [!IMPORTANT]
> Dosyalar yalnızca tarayıcıda işlenir, hiçbir sunucuya gönderilmez. Hesap, reklam, analiz veya dış yazı tipi çağrısı yoktur. Standart tek dosya sürümü açılışta 0 ağ çağrısı yapar; güncelleme yalnızca **Güncelle** düğmesine tıklandığında kontrol edilir. Hastane BT ve tam yalıtılmış ortamlar için tüm güncelleme kodunun çıkarıldığı ve tarayıcı düzeyinde `connect-src 'none'` ile kilitlenen **Güncellemesiz (Air-Gapped)** sürüm ayrı olarak sunulur.

### Neyi açar

| Veri | Program ne yapar |
|---|---|
| **BT, CBCT, MR, Röntgen & 3B** | 3 düzlem MPR, Çift-Eğik (Double-Oblique) 3B MPR, 4'lü MPR + Canlı 3B Cut-Open (7 hazır doku profili: Kemik, Damar, Pulmoner Arter, Kas, Kalp, Akciğer, Yarı-Saydam), 1×1–6×6 ızgara (aynı fiziksel ölçek mm=mm), 22 tıbbi LUT, 5 VOI eğrisi, canlı yan/alt Renk/Profil çekmecesi, canlı Colorbar, ekran katmanı Gauss/Medyan/Netlik, perde (Split-Curtain) & dama füzyon, GSPS (PR), Piksel Değer Izgarası, 6000,3000 gömülü DICOM Overlay, canlı sanal röntgen (DRR, Web Worker), sanal US probu, dönen 3B MIP, 3B DVR, dinamik MR TIC (Tip I/II/III), Dixon yağ oranı, WebGL2 GPU hızlandırma |
| **PET / BT & Nükleer Tıp (11 modül)** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 skoru, PET/BT füzyonu, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & Toplam MTV/TLG, Teranostik MIRD (Lu-177 / I-131 / Y-90), 3B Voksel DVK→RTDOSE, SIRT Y-90 LDM dozimetri, Tiroid I-131 (Marinelli–Quimby & %RAIU), Dinamik PET Patlak (Ki/V0/R²) & izotop bozunma/Teff, Planar Dinamik NM (Renogram & mide boşalma), DaTscan (I-123) SBR & beyin PET SUVr, Akciğer V/Q 6-bölge perfüzyon & PPO-FEV1, Kardiyak 17-segment AHA Polar Harita (Bull's Eye, SSS/SRS/SDS), Sıcak Oda QC (Kalibratör, Mo-99, HVL) & Gama Kamera NEMA / PET EARL 1–2 QC |
| **Radyoterapi & Brakiterapi** | Görüntü üstü Hızlı Plan Değiştirici HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD okuma, standart DICOM RTSTRUCT (.dcm) & SEG dışa aktarma, kalem kontur + kesitler arası ara değerleme, canlı eşikleme (BT/PET ikili AND/OR + otomatik BODY), 3B Öklidyen marj / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, Plan A / B senkron yan yana & fark (A−B) kıyaslama, BEV & dinamik 60 çift (120 yaprak) MLC oynatıcı, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metriği, tek tık 🎯 Dmax / ❄ Soğuk nokta sıçrama, CI RTOG/Paddick, HI ICRU 83, GI Paddick), doz toplama (aynı & farklı BT, EQD2), 4D-CT (otomatik faz algılama, 3 düzlem oynatma, hareket ölçümü, 4D-MIP/AIP/MinIP), Brakiterapi (RTPLAN kateter/dwell, Fletcher şablonu, Manchester Nokta A, ICRU Mesane/Rektum, AAPM TG-43 3B RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ bazlı α/β 3B Voksel EQD2/BED haritası & biyolojik DVH |
| **TPS İçin Hazırla (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) tek dilime bölme, karışık yönelim (IOP)/StackID ayırma, sıkıştırılmamış 16-bit Explicit VR LE dönüşüm, DICOM PS3.16 Ek L BodyPartExamined (0018,0015) denetimi ve temizleme, eksik MR Tip 1 & BT eğim 0° tamamlama, SliceLocation yeniden hesaplama, ilişkili RTSTRUCT'ları yeni UID'lere yeniden bağlama, düşük RAM kurumsal dışa aktarma (doğrudan klasöre yazma / seri seri ZIP), kesilmiş Siemens EOF kurtarma |
| **Linac / BT / Portal / Tomo / Film QA** | Linac Log Analizi (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC yaprak RMS/maks hata, gantri/kolimatör/MU takibi, RTPLAN çapraz kontrol, 2B akı & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ açılı 3B en küçük kareler izomerkez ΔX/ΔY/ΔZ, Picket Fence MLC konum/FWHM, Star-Shot ışın kolları & min teğet çember çapı), Catphan BT Fizik QA (CTP486 5-ROI tekdüzelik, CTP404 HU doğrusallığı R², aşırı-örneklemeli radyal kenar ESF→LSF→FFT MTF50/MTF10), Portal Dozimetri QA (Varian EPID, CU ölçekleme, AAPM TG-218 2B gamma, toplu alan tablosu, PDF/CSV), Hasta QA (PTW VeriSoft .mcc ↔ RTDOSE 3B/2B gamma, otomatik düzlem eşleme & ölçekleme, VeriSoft benzeri PDF rapor), Tomoterapi TG-148 Film QA (16-bit TIFF, 4 test, 4× büyüteç, RIT benzeri rapor), Fantom & Görüntü Fizik QC (NEMA IEC, 2B FFT NPS, AAPM TG-220 CT SSDE & kütle yoğunluğu) |
| **Patoloji (WSI), Optik & Bilim** | Akışlı piramit WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — sıfır-RAM File.slice(), EOT/BOT/16 MB tarama, 250 karoluk LRU, alt katman örtüsü, komşu ön-yükleme, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 boya ayrıştırma (Ruifrok–Johnston), IHC skorlama (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand doku seçici, seri kesit WSI korelasyon hizalaması, Fiji .roi / QuPath .geojson içe-dışa aktarma + Fiji klavye kısayol ön ayarı, Serbest Slanted-Edge MTF50 (+ difraksiyon sınırı), yanal kromatik sapma (LCA), radyal lens distorsiyonu (k₁) & Debevec–Malik CRF eğrisi, Odak İstifleme (EDF, Web Worker) + yükseklik haritası (µm), 3-nokta düzlem tesviyesi, ISO 25178/21920 pürüzlülük (Sa/Sq/Sz) & adım yüksekliği (A→B ± SE), Kolokalizasyon (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy dekonvolüsyonu (Web Worker), FISH/koloni sayımı, Jel/Blot şerit dansitometrisi, FRAP eğri uyumu, analiz reçetesi (.json / Python scikit-image / ImageJ .ijm), Eğri uydurma (doğrusal, 2. derece polinom, üstel, R²/RMSE/Pearson r), Figür Kopya & Splice Tarayıcısı (yerel Web Worker) |
| **Ek Klinik & 3B Formatlar** | 12-derivasyonlu DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (milimetrik kırmızı EKG kâğıdı 12.5/25/50 mm/s, 5/10/20 mm/mV & iki noktalı ms/bpm/mV kaliper), DICOM Video (H.264 / HEVC / MPEG-2 — kare-kare ileri/geri, hız, PNG kare yakalama, MPEG-2 indirme yedeği) + BTO kurtarma, DICOM OCT (OPT) + Fundus (OP) senkron görünüm & µm retina kalınlık cetveli, NIfTI-1 (.nii/.nii.gz) + maske→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3B Yüzey Ağı (.stl/.obj/DICOM Encapsulated STL-OBJ — döndür, tel kafes/X-ray, mm boyut, cm² yüzey, cm³ hacim), kayan noktalı DICOM PMAP (Float32/64 + RWV) ve Key Object Selection (KO) yer imleri |
| **Optik Disk, Arşiv & DICOM QC** | Sıfır-RAM File.slice() optik disk motoru: OSTA UDF 1.02–2.60 (Metadata Partition dahil), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg ve ham 2352 B CD kalıpları (.bin/.img/.mdf), UDF-Bridge otomatik ağaç seçimi, CD/Klasör/ZIP içi iç içe .iso açma, uzantısız (Windows'ta "File") / DICM önsözsüz / gzip sıkıştırılmış kesitler & /Viewer/DICOM/... klasör izni; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Tam DICOM Dökümü (iç içe SQ + private), QC etiket grupları, boylamsal QC karşılaştırma, Etiket Düzenleyici (Ctrl+Shift+T) ve PS3.15 Anonimleştirici |

### Özellikler

#### 1. Görüntüleme, Renk Stüdyosu, 3B & Performans

- **Anlık açılış (`119 ms`) & çok çekirdekli Web Worker:** Örnek BT/PET fantomu `2098 ms → 119 ms` (`17,6×`) hızla hafif önizleme olarak açılır, 80 ms sonra arka plan Web Worker UI'ı dondurmadan tam gerçekçi `224×224×96` BT / `144×144×80` PET hacmine yükselir. Büyük seriler çok çekirdekli `dcmPool` Web Worker havuzu + Zero-Copy 16-bit LE + paralel çok-kareli çözmeyle açılır (540 MB 61-kare BTO `1,51 s → 0,44 s`).
- **7 sütun kaydırmasız `Diğer ▾` menüsü & `Ctrl+K` Komut Paleti:** Tüm **84** araç tek bakışta, kaydırma çubuğu olmadan 7 saf sütunda (*Görüntü & 3B*, *Ölçüm & Takip*, *Radyoterapi & TPS*, *Nükleer Tıp*, *Fizik QC & QA*, *Patoloji & Bilim*, *Araç & Sistem*) düzenlenmiştir (`1024×600`–`1920×1080` tüm ekranlarda `412 px`, `0 px` kaydırma). `Ctrl+K` / `⌘K` paleti tüm araç, seri ve planlarda anlık arama sunar.
- **MPR, Çift-Eğik 3B & `4'lü MPR + Canlı 3B Cut-Open`:** Aksiyel, koronal ve sagittal kesitler bir arada; üç eksenli döndürme tutamaçlı Çift-Eğik (Double-Oblique) 3B MPR; **7 hazır 3B doku profili** (*Kemik, Damar, Pulmoner Arter, Kas, Kalp, Akciğer, Yarı-Saydam*) ve çapraz noktadan kesilmiş gerçek kesit dokulu canlı **3B Cut-Open** görünümü; `1×1–6×6` ızgara (`mm=mm`), kalın kesit (`AIP/MIP/MinIP`), döndürme/aynalama, büyüteç ve `Cine` oynatma.
- **Sanal Röntgen (`DRR`), Sanal US Probu & 3B DVR/MIP:** Gerçek hasta BT hacminden AP/PA/Lat/Oblik, `SID` ve kemik/yumuşak doku ağırlığı ayarlı **canlı `DRR` (tembel Web Worker)**; 3B hacim üzerinde açı/derinlik/TGC ayarlı **yelpaze (sektör) Sanal Ultrason probu**; etkileşimli dönen 3B MIP ve 3B Hacim/Yüzey (`DVR`, RTSTRUCT/izodoz bindirmeli).
- **Renk Stüdyosu, Tema, `GSPS` & `WebGL2` GPU:** 22 yerleşik tıbbi renk haritası, 5 VOI kontrast eğrisi (*Doğrusal, Sigmoid, Güçlü S, DICOM GSDF, Log*), görüntüyü kapatmayan canlı yan/alt **Renk / Profil çekmecesi**, 2–8 duraklı özel palet (`localStorage`), canlı Colorbar, Gauss/Medyan/Netlik, `GSPS (PR)` sunum durumu, yüksek zoom **Piksel Değer Izgarası**, tek tık **☀️ Açık / 🌙 Koyu tema**, **küçültülmüş pencere tepsisi** ve otomatik CPU yedekli **`WebGL2` GPU fragment shader** hızlandırma.

#### 2. Ölçüm, Lezyon Takibi, Hizalama & İşaretleme

- **Etkileşimli ölçüm & profil araçları:** Cetvel (mm), elips/kare ROI (alan, ort., SD, min/maks), küre VOI (hacim, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), açı, Cobb açısı, `RECIST 1.1`, ok/not, omurga etiketleme (`V`), cetvel boyunca **bant genişlikli profil grafiği** (FWHM, %20–80 penumbra, düzlük + **Hann pencereli 1B FFT spektrumu** `lp/mm`), dinamik MR zaman-yoğunluk eğrisi (`TIC` Tip I/II/III) ve Dixon yağ oranı.
- **`ROI W/L`, tek tık `WHO/RANO` & `Undo/Redo` geçmişi:** Görüntü üzerinde dikdörtgen sürükleyerek `%2–%98` dağılımdan **otomatik kontrast (`ROI W/L`)**; lezyon içine tek tıklamayla en uzun çap + dik kısa çap + alan (**`WHO/RANO`**); cetvel ve `WHO/RANO` uçlarını **sonradan sürükleyerek düzenleme** ve **`Ctrl+Z` / `Ctrl+Y` adım listeli `Undo/Redo` geçmişi**.
- **Lezyon Takip Grafiği (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Aynı adlı `WHO/RANO` lezyonlarının çoklu tarih boyut/% değişim SVG grafiği ve **`J` tuşuyla önceki tetkikte aynı fiziksel noktaya atlama**; 4B/dinamik serilerde köşede tıklanabilir tek-voksel zaman eğrisi (**`Sparkline`**); etkileşimli insan vücudu silüetine pinleme ve **`file://` dahil saf JS `SHA-256` parmak izli** `.map.json` kayıt (klasör yeri değişse de doğru kesitle eşleşir).
- **Otomatik `NMI` hizalama, 3B Landmark & canlı tümör büyütme:** BT↔MR veya T1↔T2↔FLAIR için nokta seçmeden **6-eksen `NMI` (Normalized Mutual Information) otomatik rijit hizalama (tembel Web Worker)**; 3–4 noktalı 3B Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rijit 4×4 + blok-eşlemeli 3B DIR), perde/dama/çıkarma füzyon, önceki tetkikle karşılaştırma, sürükleyerek canlı eşikli **3B Tümör Büyütme** (`RTSTRUCT` kaydı) cetvelle kalibrasyon, **kayıtlı Ekran Düzenleri (`Hanging Protocols`)**, **8 klinik hesaplayıcı** (*Fleischner 2017, Lung-RADS, adrenal washout, kardiyotorasik indeks, EQD2/BED, PSA dansitesi, ACR TI-RADS, Bosniak 2019*), hasta adını gizleme ve anahtar görüntü (`PNG`) toplama.

#### 3. Radyoterapi, Brakiterapi, 4D-CT & TPS Hazırlayıcı

- **Hızlı Plan HUD, `Plan A / B` & `BEV / MLC`:** Çoklu planlı RT hastalarında görüntü üstünden tek tıkla planlar arası geçiş ve doz kaplaması gizle/göster (**`#planHud`**); senkron **`Plan A / B / Fark (A − B)`** yan yana doz kıyaslama; **`BEV` (Işın Gözü)** ve gerçek 180 kontrol noktalı VMAT arklarında **60 çift (120 yaprak) dinamik `MLC` yaprak oynatıcısı**; Varian/Elekta gantri açı skalası.
- **RT Yapı, Kontur İşlemleri & Otomatik `BODY`:** `RTSTRUCT` okuma (organ üzerine 1 sn gelince hover organ adı etiketi), standart Explicit VR LE **`.dcm RTSTRUCT` & `DICOM SEG` dışa aktarma**, kalemle kontur çizimi + kesitler arası ara değerleme, canlı tek/ikili (BT+PET AND/OR) eşikleme ve tek tık otomatik **`BODY`** konturu, 3B Öklidyen uzaklık dönüşümlü **3B marj**, **Boolean (`A∪B, A∩B, A−B`)** ve **`DSC / Jaccard / HD95 / MSD`** kontur karşılaştırma.
- **DVH, Klinik Şablonlar & Doz Toplama:** Eğriye tıklayınca/sürükleyince canlı doz/hacim değeri; **`QUANTEC` + fraksiyona duyarlı `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV` korunan hacim şablonları**; tek tıkla **`🎯 Dmax` / `❄ Soğuk (<%95 Rx)` 3B voksele sıçrama**; `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`; aynı/farklı BT'de otomatik rijit hizalamalı fiziksel ve `EQD2` doz toplama; `Gap` telafi ve `Re-RT` OAR EQD2 bütçesi hesaplayıcıları.
- **Brakiterapi `TG-43`, 3B `EQD2/BED` & `4D-CT`:** Worker uyumlu Brakiterapi `RTPLAN` (`300A,0210..02D0`) kateter & dwell izdüşümü, Fletcher Tandem+Ovoid şablonu, Manchester Nokta A & ICRU Mesane/Rektum dozları ve **`Ir-192 / Co-60 / Cs-137 / I-125` 3B `TG-43 RTDOSE` üretimi**; **organ bazlı `α/β` 3B voksel `EQD2 / BED` haritası** & biyolojik DVH; otomatik `4D-CT` solunum fazları (3 düzlem oynatma, 3B hareket ölçümü, `4D-MIP/AIP/MinIP`).
- **TPS İçin Hazırla (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` tek dilime bölme, karışık `IOP`/`StackID` ayırma, `PS3.16 Ek L BodyPartExamined (0018,0015)` doğrulama/temizleme, 16-bit Explicit VR LE dönüşüm, eksik Tip 1 MR/BT tamamlama, `RTSTRUCT` yeniden bağlama, düşük RAM (doğrudan klasöre / seri seri ZIP) ve kesilmiş Siemens EOF kurtarma.

#### 4. Nükleer Tıp, Teranostik & Medikal Fizik QA

- **Nükleer Tıp & Teranostik (11 modül):** Boylamsal **`PERCIST 1.0`** (`CMR/PMR/SMD/PMD`) & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** çok zaman noktalı dozimetri (`Lu-177 / I-131 / Y-90`), **3B Voksel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`** partisyon dozimetrisi, **Tiroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dinamik PET `Patlak` (`Ki/V0/R²`)** & izotop bozunma/`Teff`, **Planar Dinamik NM** (`Renogram` & mide boşalma), **`DaTscan (I-123) SBR`** & beyin PET `SUVr`, **Akciğer `V/Q`** 6-bölge perfüzyon & `PPO-FEV1` ve **Kardiyak 17-segment `AHA Bull's Eye`** (`SSS/SRS/SDS`).
- **Linac Log Analizi (`linacLogWin`):** Varian Trajectory Log (**`.bin` `VOSTL`**), Varian Dynalog (**`.dlg`**) ve Elekta (**`.trf`**) okuyucu; MLC yaprak çifti başına RMS & maks hata, gantri/kolimatör/MU takibi, yüklü `RTPLAN` ile çapraz doğrulama, **2B MU-ağırlıklı akı (fluence) & `2%/2mm` gamma haritası**, zaman serisi grafiği ve CSV çıktısı.
- **`AAPM TG-142` Linac & Catphan BT Fizik QA:** **Winston-Lutz** 4+ açılı EPID alan-BB sapması ve 3B en küçük kareler izomerkez kayması (`ΔX, ΔY, ΔZ`), **Picket Fence** MLC konum/FWHM analizi, **Star-Shot** ışın kolu doğruları ve minimum teğet çember çapı, **Catphan CTP486** 5-ROI tekdüzelik, **CTP404** HU doğrusallığı (`R²`) ve aşırı-örneklemeli radyal kenar `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Hasta, Film QA & Sıcak Oda QC:** **Varian EPID Portal Dozimetri QA** (`AAPM TG-218` 2B gamma, sub-mm hizalama, toplu alan tablosu, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3B/2B gamma** (VeriSoft benzeri PDF rapor); **Tomoterapi `TG-148` Film QA** (16-bit TIFF, 4 test, RIT benzeri rapor); Gama Kamera `NEMA` (Uniformite/COR/FWHM) & PET `EARL 1–2`; **Sıcak Oda QC** (Kalibratör, `Mo-99`, `HVL` zırhlama); Fantom QC (`NEMA IEC`, saf JS 2B FFT `NPS`, `AAPM TG-220 CT SSDE`).

#### 5. Patoloji (WSI), Optik Metroloji & Bilimsel Araçlar

- **Akışlı Piramit WSI Motoru:** `DICOM SM`, `BigTIFF`, Aperio `.svs` ve `.ome.tif` dosyaları `File.slice()` ile tüm dosya RAM'e alınmadan açılır (`EOT → BOT → 16 MB` akışlı tarama); çok katmanlı piramit, alt katman örtüsü, `250` karoluk `ImageBitmap.close()` LRU önbellek, komşu ön-yükleme, sürükleme iptali, minimap & HUD. `108.071×84.441` (`9,1 GP`) ve `233.063×97.329` (`22,7 GP` 64-bit `EOT`) dev lamlar sorunsuz açılır.
- **Patoloji (`H-DAB` / IHC / `Tissue Wand` / Seri WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 matris ayrıştırma (**`H-DAB`, `H&E`, `Masson Trichrome`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`** tahmini, tek tık **`Smart Tissue Wand`** doku seçici, seri kesit WSI korelasyon hizalaması ve çift yönlü **Fiji `.roi` & QuPath `.geojson`** köprüsü (+ isteğe bağlı Fiji `Ctrl+M` kısayol ön ayarı).
- **Optik Kalibrasyon & Yüzey Metrolojisi (`ISO 25178`):** Serbest **`Slanted-Edge MTF50`** (+ NA/λ difraksiyon sınırı kıyaslama), yanal kromatik sapma (`LCA` R/B-vs-G), radyal lens distorsiyonu (`k₁`), `Debevec–Malik` kamera yanıt eğrisi (`CRF`), **Odak İstifleme (`EDF`, tembel Web Worker)** ile `All-in-Focus` + yükseklik haritası (`µm`), 3-nokta düzlem tesviyesi, **`ISO 25178 / 21920`** pürüzlülük (`Sa/Sq/Sz`) ve adım yüksekliği (`A→B ± SE`).
- **Floresan, Islak-Lab, Reçete & Bilimsel Doğrulama:** Çok kanallı kolokalizasyon (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **tembel Web Worker `Richardson–Lucy` dekonvolüsyonu**, `FISH`/koloni sayımı, jel/blot şerit profili, `FRAP` eğri uyumu (`τ`, `t₁/₂`), tekrarlanabilir **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) reçete dışa aktarma**, **Eğri Uydurma** (*doğrusal, 2. derece polinom, üstel*, `R²/RMSE/Pearson r`) ve yerel **Figür Kopya & `Splice` Tarayıcısı (tembel Web Worker)**.

#### 6. Formatlar, Optik Disk, Gizlilik, Dışa Aktarma & Dil

- **Optik Disk (`UDF/ISO`) & Uzantısız Hastane CD'leri:** WinRAR dönüşümüne gerek kalmadan `File.slice()` tabanlı sıfır-RAM okuyucu: **OSTA `UDF 1.02–2.60`** (Metadata Partition dahil), `ISO-9660`, `Joliet (UTF-16BE)`, `RockRidge` (`zisofs`), **UltraISO `.isz`**, **CISO `.cso`**, **`.iso.gz`**, `.nrg` ve ham `2352 B` CD kalıpları. *CD/DVD*, *Klasör ekle*, *ZIP ekle* ve sürükle-bırak üzerinden iç içe `.iso` ile uzantısız (`"File"`), `DICM` önsözsüz, gzip sıkıştırılmış kesitler ve `/Viewer/DICOM/...` klasörleri ve **`DICOMDIR` CD/DVD seri seçici** otomatik açılır; ayrıca **Yeni Sekme** (çoklu hasta) ve **Hafif mod** desteklenir.
- **Kapsamlı Klinik Format & Codec Desteği:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG Baseline/Extended (8/12-bit)`, `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-kanal `ECG/EEG` + `.edf/.edf+`** (milimetrik kâğıt & kaliper), **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT (OPT) + Fundus (OP)`**, **`NIfTI / NRRD / MetaImage (.mha/.mhd+.raw)`**, **3B Mesh (`.stl/.obj`/DICOM STL)**, **`PMAP` (`Float32/64` + RWV)**, **`KO`**, **`SEG/SR/PDF/REG`** ve **`6000..601E,3000` gömülü DICOM Overlay**.
- **DICOM Etiketleri, Anonimleştirme & Çıktı:** İç içe `SQ` & private etiket dökümü, QC etiket grupları & boylamsal karşılaştırma, **`Ctrl+Shift+T` Etiket Düzenleyici** (`.dcm/.zip`), **`PS3.15` Genel Anonimleştirici** (UID bağları korunur) & tam araştırma anonimleştiricisi, **`.webm/.mp4` kesit videosu (`MediaRecorder`)**, saf JS **Hareketli GIF**, `PNG`, yazdırılabilir klinik rapor, CSV, JSON oturum ve yerel **`IndexedDB`** tetkik deposu.
- **Gizlilik, Platformlar, 17 Dil & Kullanım Kılavuzu:** %100 yerel işlem, 0 sunucu yüklemesi, 0 AI, 0 DICOMweb, 0 harici kütüphane; açılışta 0 ağ çağrısı + ayrı **Güncellemesiz (Air-Gapped) `connect-src 'none'`** sürüm; masaüstü ve mobilde (iOS/Android) `100dvh` kaydırmasız arayüz; **17 dil** (Arapça & Farsça RTL) ve tüm `V.15.1.1` özelliklerini kapsayan **bağımsız sol/sağ kaydırmalı uygulama içi Kullanım Kılavuzu**.

### Gerçek veriyle doğrulama

- **Portal Dozimetri QA (Varian EPID):** 5 hastanın 15 gerçek `6X/6XFFF` alanında (SRS, SBRT, Ependimoma, Serviks, Sürrenal) `AAPM TG-218` 3%/2 mm geçme oranları **%98,30–%100,00** (bağımsız Python hesabıyla **%0,00 fark**).
- **Hasta QA (Tomoterapi 3B Gamma) & Film QA (`TG-148`):** 16 gerçek Octavius 729 ölçümünde VeriSoft 6.1 ile birebir nokta eşleşmesi (8 vakada aynı, 7 vakada ≤ 1,2 puan fark); TG-148 filmlerinde RIT ile **±0,1 mm / 0,03–0,06 mm**.
- **RT, Doz Toplama, Brakiterapi, Linac Log & `TG-142`:** 155 serili / 8 `RTDOSE` planlı klinik hasta, 180 kontrol noktalı VMAT ark + 8,77 MB `RTSTRUCT` geri-okuma, TrueBeam `.bin/.dlg/.trf` loglar, Winston-Lutz (**Δ3B ≤ 0,05 mm**), Picket Fence (**maks 0,18 mm**), Star-Shot (**0,44 mm**) ve Catphan (`UI 0,0 HU`, **`R² = 0,99999999`**, **`MTF50 = 3,88 lp/cm`**).
- **Dev WSI, Multi-Frame & Çoklu MR/PET:** Gerçek `108.071×84.441` (**`9,1 GP`**) Leica GT 450 WSI (**`433 ms`** açılış), `233.063×97.329` (**`22,7 GP`** 64-bit `EOT`, **`128 ms`**), 69 kesit `BTO`, 22 kesit Enhanced MR, `10` fazlı `4D-CT` (3.575 kesit) ve `2.769` dosyalık MR (**6 sn**).
- **Optik Disk (`UDF/ISO/ISZ/CSO`) & Uzantısız CD:** `hdiutil makehybrid` ile üretilen **`9/9`** gerçek senaryo (saf UDF, ISO-9660+Joliet, hibrit UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, ZIP içi `.iso`, `CD/DVD` seçici içi UDF ve `/Viewer/DICOM/` altında uzantısız + önsözsüz + gzip `"File"` kesitler) → **`6/6` kesit, `0` atlanan DICOM, `0` JS hatası**.
- **`V.15` Tembel Web Worker, Hız & UI Doğrulaması:** 5 Web Worker (`NMI = 1.1899`, `DRR`, `EDF Sa = 14,40 µm`, `Richardson–Lucy`, `Splice`), 18 pencere + polinom fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0,337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS hatası**; açılış **`2098 ms → 119 ms` (`17,6×`)**; **`5/5`** ekranda **7 sütun kaydırmasız `Diğer ▾` (`412 px`)**; **`17/17`** dil bağımsız sol/sağ kaydırmalı Kullanım Kılavuzu (`toc: 300/0`, `sec: 300/400`).

### Ekran görüntüleri

| | |
|:---:|:---:|
| <img src="docs/images/rt_tr.png" width="100%" alt="RT yapılar, doz ve alan yönleri üç kesitte"><br><sub>RT yapılar, doz ve alan yönleri üç kesitte</sub> | <img src="docs/images/pet_tr.png" width="100%" alt="PET/BT füzyonu ve küre ölçümü: SUVmaks, MTV ve TLG"><br><sub>PET/BT füzyonu ve küre ölçümü: SUVmaks, MTV ve TLG</sub> |
| <img src="docs/images/rad_tr.png" width="100%" alt="Akciğer penceresi, RECIST/Not ve canlı yan Renk/Profil çekmecesi"><br><sub>Akciğer penceresi, RECIST/Not ve canlı yan Renk/Profil çekmecesi</sub> | <img src="docs/images/dvh_tr.png" width="100%" alt="İki planın DVH karşılaştırması ve doz kısıtları"><br><sub>İki planın DVH karşılaştırması ve doz kısıtları</sub> |
| <img src="docs/images/plancmp_tr.png" width="100%" alt="Plan A | Plan B | Fark (A − B) senkron yan yana doz kıyaslama"><br><sub>Plan A | Plan B | Fark (A − B) senkron yan yana doz kıyaslama</sub> | <img src="docs/images/bev_tr.png" width="100%" alt="BEV (Işın Gözü) & 60 çift dinamik MLC yaprak oynatıcı"><br><sub>BEV (Işın Gözü) & 60 çift dinamik MLC yaprak oynatıcı</sub> |
| <img src="docs/images/grid_tr.png" width="100%" alt="Birden çok serinin ızgara düzeni"><br><sub>Birden çok serinin ızgara düzeni</sub> | <img src="docs/images/mobile_tr.png" width="48%" alt="Telefon görünümü"><br><sub>Telefon görünümü</sub> |

<sub>Görüntüler programın kendi ürettiği 3B anatomik yapay fantom ve sentetik RT verisinden alındı; gerçek hasta verisi gösterilmez.</sub>

### Nasıl açılır

1. Web adresinden doğrudan açılabilir: https://yemlihaenestuten.github.io/dicom-viewer/
2. Ya da yukarıdaki **İndir** bağlantısıyla HTML dosyası indirilip tarayıcıda açılabilir. iPhone ve iPad'de dosya Safari ile açılmalıdır.

### Gizlilik

Dosyalar yalnızca tarayıcıda işlenir, hiçbir sunucuya gönderilmez. Hesap, reklam, analiz veya dış yazı tipi çağrısı yoktur. Standart tek dosya sürümü açılışta 0 ağ çağrısı yapar; güncelleme yalnızca **Güncelle** düğmesine tıklandığında kontrol edilir. Hastane BT ve tam yalıtılmış ortamlar için tüm güncelleme kodunun çıkarıldığı ve tarayıcı düzeyinde `connect-src 'none'` ile kilitlenen **Güncellemesiz (Air-Gapped)** sürüm ayrı olarak sunulur.

### Bilinen sınırlar

- Tanı amaçlı değildir. Klinik karar, doz toplama, TPS aktarımı ve QA değerlendirmesi onaylı sistemlerle teyit edilmelidir.
- Farklı cihaz üreticilerinin tüm özel etiket ve sıkıştırma varyantlarıyla denenmedi.
- HTJ2K sıkıştırması ve şifreli arşivler açılmaz. Eğik kesit yalnızca aksiyel düzlemde döner.
- Çok büyük çalışmalarda cihazın belleği sınır olabilir. Hafif mod 512+ kesitleri yarı çözünürlükte açar; TPS dışa aktarmada düşük RAM (klasöre yazma / seri seri ZIP) modu bulunur.

### Lisans

[GNU GPLv3 Lisansı](LICENSE) ile yayımlanmıştır. JPEG 2000 çözücüsü Mozilla pdf.js projesinden alınmıştır (Apache 2.0), ayrıntılar [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) dosyasındadır.

İletişim ve geri bildirim: yemlihaenestutenwork@gmail.com  
**Medikal Fizik Uzmanı Yemliha Enes Tüten tarafından geliştirilmiştir.**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="en"></a>

## English · DICOM Viewer

**A single-file DICOM viewer, TPS harmonizer, and medical physics QA suite in the browser. Free and open source.**

A free, single-file viewer that opens computed tomography (CT), magnetic resonance (MR), X-ray, PET and radiotherapy (RT) DICOM files in the browser without installation. Files are never uploaded to a server and are processed only on your device. Not intended for diagnostic use.

**[⬇️ Download (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Supported platforms:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge and Firefox.

> [!IMPORTANT]
> Files are processed only in the browser and are never sent to a server. There is no account, no advertising, no analytics, and no external font/CDN request. The standard single-file build makes **zero** network requests on startup and only checks for updates if you explicitly click **Update**. For hospital IT and air-gapped networks, a dedicated **No-Update / Air-Gapped** build is provided with all update code removed and browser-enforced `CSP connect-src 'none'`.

### What it opens

| Data | What the program does |
|---|---|
| **CT, CBCT, MR, X-Ray & 3D** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **PET / CT & Nuclear Medicine (11 modules)** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **Radiotherapy & Brachytherapy** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS Harmonizer (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / Portal / Tomo / Film QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **Pathology (WSI), Optics & Science** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **Extra Clinical & 3D Formats** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **Optical Discs, Archives & DICOM QC** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### Features

#### 1. Viewing, Color Studio, 3D & Performance

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. Measurements, Tracking, Registration & Annotations

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. Radiotherapy, Brachytherapy, 4D-CT & TPS Harmonizer

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. Nuclear Medicine, Theranostics & Medical Physics QA

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. Pathology (WSI), Optics Metrology & Scientific Tools

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. Formats, Optical Discs, Privacy, Export & Languages

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### Screenshots

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="RT structures, dose and beam directions in three planes"><br><sub>RT structures, dose and beam directions in three planes</sub> | <img src="docs/images/pet_en.png" width="100%" alt="PET/CT fusion with sphere measurement: SUVmax, MTV and TLG"><br><sub>PET/CT fusion with sphere measurement: SUVmax, MTV and TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="Lung window, RECIST/Note & live non-blocking Color/Profile drawer"><br><sub>Lung window, RECIST/Note & live non-blocking Color/Profile drawer</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="DVH comparison of two plans and dose constraints"><br><sub>DVH comparison of two plans and dose constraints</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="Grid layout with several series"><br><sub>Grid layout with several series</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="Phone layout"><br><sub>Phone layout</sub> |

<sub>All screenshots come from the built-in procedural 3D anatomical phantom and synthetic RT data; no real patient data is shown.</sub>

### Getting started

1. Open it directly from the web address: https://yemlihaenestuten.github.io/dicom-viewer/
2. Alternatively, download the HTML file with the **Download** link above and open it in a browser. On iPhone and iPad, open the file with Safari.

### Privacy

Files are processed only in the browser and are never sent to a server. There is no account, no advertising, no analytics, and no external font/CDN request. The standard single-file build makes **zero** network requests on startup and only checks for updates if you explicitly click **Update**. For hospital IT and air-gapped networks, a dedicated **No-Update / Air-Gapped** build is provided with all update code removed and browser-enforced `CSP connect-src 'none'`.

### Known limits

- Not for diagnostic use. Clinical decisions, dose summation, TPS imports and QA evaluations must be confirmed on approved workstations.
- Not tested against every vendor's proprietary tags or transfer syntax variants.
- HTJ2K compression and encrypted archives cannot be opened. Oblique slices rotate in the axial plane only.
- With very large studies the device's memory can be the limit. Light mode opens 512+ slices at half resolution, and TPS export includes low-RAM folder streaming and per-series ZIP modes.

### License

Released under the [GNU GPLv3 License](LICENSE). The JPEG 2000 decoder is taken from Mozilla pdf.js (Apache 2.0); see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Contact and feedback: yemlihaenestutenwork@gmail.com  
**Developed by Medical Physicist Yemliha Enes Tüten.**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="other-languages"></a>

## 🌐 Diğer Diller · Other Languages (15)

[中文](#zh) · [हिन्दी](#hi) · [Español](#es) · [العربية](#ar) · [Français](#fr) · [Português](#pt) · [Русский](#ru) · [Deutsch](#de) · [日本語](#ja) · [فارسی](#fa) · [한국어](#ko) · [Italiano](#it) · [Polski](#pl) · [Українська](#uk) · [Azərbaycanca](#az)

<a id="zh"></a>

## 中文 · DICOM 查看器

**在浏览器中运行的 DICOM 查看器。免费且开源。**

一款免费的单文件查看器，无需安装即可在浏览器中打开 CT、MR、X 射线、PET 和放射治疗（RT）DICOM 文件。文件不会上传到任何服务器，仅在您的设备上处理。不用于诊断。

**[⬇️ 下载 (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**支持的平台：** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome、Safari、Edge 和 Firefox。

> [!IMPORTANT]
> 文件仅在浏览器中处理，从不发送到服务器。没有账户、广告或数据分析。仅在打开和更新程序时使用网络。

### 可打开的数据

| 数据 | 程序功能 |
|---|---|
| **1. 影像、色彩与速度** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. 核医学与物理 QA** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. 放疗、近距离与 TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. 病理 (WSI)、光学与科学** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. 格式、光盘、隐私与导出** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### 功能

#### 1. 影像、色彩与速度

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. 测量、随访与自动配准

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. 放疗、近距离与 TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. 核医学与物理 QA

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. 病理 (WSI)、光学与科学

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. 格式、光盘、隐私与导出

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### 屏幕截图

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="三个平面中的 RT 结构、剂量和射野方向"><br><sub>三个平面中的 RT 结构、剂量和射野方向</sub> | <img src="docs/images/pet_en.png" width="100%" alt="PET/CT 融合与球体测量：SUVmax、MTV 和 TLG"><br><sub>PET/CT 融合与球体测量：SUVmax、MTV 和 TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="放射学工具：RECIST、角度、Cobb 和注释"><br><sub>放射学工具：RECIST、角度、Cobb 和注释</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="两个计划的 DVH 比较与剂量限值"><br><sub>两个计划的 DVH 比较与剂量限值</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="多个序列的网格布局"><br><sub>多个序列的网格布局</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="手机界面"><br><sub>手机界面</sub> |

<sub>图像来自程序附带的合成测试数据，不显示真实患者数据。</sub>

### 使用方法

1. 可直接通过网址打开：https://yemlihaenestuten.github.io/dicom-viewer/
2. 也可以通过上方的**下载**链接下载 HTML 文件并在浏览器中打开。在 iPhone 和 iPad 上请使用 Safari 打开该文件。

### 隐私

文件仅在浏览器中处理，从不发送到服务器。没有账户、广告或数据分析。仅在打开和更新程序时使用网络。

### 已知限制

- 不用于诊断。临床决策需使用经批准的工作站。
- RT 和压缩功能已用合成测试数据验证，尚未用所有厂商的输出测试。
- 无法打开 HTJ2K 压缩和加密压缩包。斜位层面仅在轴位平面内旋转。
- 研究数据非常大时可能受设备内存限制。轻量模式以一半分辨率打开 512 及以上的层面。

### 许可证

本程序依据 [GNU GPLv3 许可证](LICENSE) 发布。JPEG 2000 解码器来自 Mozilla pdf.js（Apache 2.0），详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

联系与反馈：yemlihaenestutenwork@gmail.com  
**由医学物理师 Yemliha Enes Tüten 开发。**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="hi"></a>

## हिन्दी · DICOM व्यूअर

**ब्राउज़र में चलने वाला DICOM व्यूअर। निःशुल्क और ओपन सोर्स।**

एक निःशुल्क, एकल-फ़ाइल व्यूअर जो बिना इंस्टॉलेशन के ब्राउज़र में CT, MR, एक्स-रे, PET और रेडियोथेरेपी (RT) DICOM फ़ाइलें खोलता है। फ़ाइलें किसी सर्वर पर अपलोड नहीं होतीं और केवल आपके डिवाइस पर संसाधित होती हैं। यह निदान के लिए नहीं है।

**[⬇️ डाउनलोड (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**समर्थित प्लेटफ़ॉर्म:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge और Firefox।

> [!IMPORTANT]
> फ़ाइलें केवल ब्राउज़र में संसाधित होती हैं और किसी सर्वर पर नहीं भेजी जातीं। कोई खाता, विज्ञापन या विश्लेषण नहीं है। इंटरनेट केवल प्रोग्राम खोलने और अपडेट करने के लिए उपयोग होता है।

### क्या खोलता है

| डेटा | प्रोग्राम क्या करता है |
|---|---|
| **1. इमेजिंग, रंग और गति** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. न्यूक्लियर मेडिसिन और QA** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. रेडियोथेरेपी, ब्रैकी व TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. पैथोलॉजी (WSI), ऑप्टिक्स व विज्ञान** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. फ़ॉर्मेट, CD, गोपनीयता व एक्सपोर्ट** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### विशेषताएँ

#### 1. इमेजिंग, रंग और गति

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. माप, ट्रैकिंग और पंजीकरण

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. रेडियोथेरेपी, ब्रैकी व TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. न्यूक्लियर मेडिसिन और QA

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. पैथोलॉजी (WSI), ऑप्टिक्स व विज्ञान

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. फ़ॉर्मेट, CD, गोपनीयता व एक्सपोर्ट

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### स्क्रीनशॉट

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="तीन तलों में RT संरचनाएँ, डोज़ और बीम दिशाएँ"><br><sub>तीन तलों में RT संरचनाएँ, डोज़ और बीम दिशाएँ</sub> | <img src="docs/images/pet_en.png" width="100%" alt="PET/CT फ़्यूज़न और गोला माप: SUVmax, MTV और TLG"><br><sub>PET/CT फ़्यूज़न और गोला माप: SUVmax, MTV और TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="रेडियोलॉजी उपकरण: RECIST, कोण, कॉब और नोट"><br><sub>रेडियोलॉजी उपकरण: RECIST, कोण, कॉब और नोट</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="दो प्लानों की DVH तुलना और डोज़ सीमाएँ"><br><sub>दो प्लानों की DVH तुलना और डोज़ सीमाएँ</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="कई सीरीज़ का ग्रिड लेआउट"><br><sub>कई सीरीज़ का ग्रिड लेआउट</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="फ़ोन लेआउट"><br><sub>फ़ोन लेआउट</sub> |

<sub>छवियाँ प्रोग्राम के साथ बनाए गए कृत्रिम परीक्षण डेटा से हैं; कोई वास्तविक रोगी डेटा नहीं दिखाया गया।</sub>

### शुरुआत कैसे करें

1. वेब पते से सीधे खोलें: https://yemlihaenestuten.github.io/dicom-viewer/
2. या ऊपर दिए **डाउनलोड** लिंक से HTML फ़ाइल डाउनलोड करके ब्राउज़र में खोलें। iPhone और iPad पर फ़ाइल को Safari से खोलें।

### गोपनीयता

फ़ाइलें केवल ब्राउज़र में संसाधित होती हैं और किसी सर्वर पर नहीं भेजी जातीं। कोई खाता, विज्ञापन या विश्लेषण नहीं है। इंटरनेट केवल प्रोग्राम खोलने और अपडेट करने के लिए उपयोग होता है।

### ज्ञात सीमाएँ

- यह निदान के लिए नहीं है। नैदानिक निर्णय के लिए स्वीकृत वर्कस्टेशन आवश्यक है।
- RT और संपीड़न सुविधाएँ कृत्रिम परीक्षण डेटा से सत्यापित हैं, हर निर्माता के आउटपुट से नहीं जाँची गईं।
- HTJ2K संपीड़न और एन्क्रिप्टेड आर्काइव नहीं खुलते। तिरछी स्लाइस केवल अक्षीय तल में घूमती है।
- बहुत बड़े अध्ययनों में डिवाइस की मेमोरी सीमा हो सकती है। हल्का मोड 512 और बड़ी स्लाइस आधे रिज़ॉल्यूशन पर खोलता है।

### लाइसेंस

[GNU GPLv3 लाइसेंस](LICENSE) के अंतर्गत जारी। JPEG 2000 डिकोडर Mozilla pdf.js (Apache 2.0) से लिया गया है; विवरण [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) में है।

संपर्क और सुझाव: yemlihaenestutenwork@gmail.com  
**चिकित्सा भौतिकविद् Yemliha Enes Tüten द्वारा विकसित।**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="es"></a>

## Español · Visor DICOM

**Visor DICOM que funciona en el navegador. Gratuito y de código abierto.**

Visor gratuito de un solo archivo que abre en el navegador, sin instalación, archivos DICOM de tomografía computarizada (TC), resonancia magnética (RM), rayos X, PET y radioterapia (RT). Los archivos no se suben a ningún servidor y se procesan únicamente en su dispositivo. No está destinado a uso diagnóstico.

**[⬇️ Descargar (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Plataformas compatibles:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge y Firefox.

> [!IMPORTANT]
> Los archivos se procesan solo en el navegador y nunca se envían a un servidor. No hay cuenta, publicidad ni analítica. Internet solo se usa para abrir y actualizar el programa.

### Qué abre

| Datos | Qué hace el programa |
|---|---|
| **1. Visualización, color y velocidad** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. Medicina Nuclear y QA física** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. Radioterapia, braquiterapia y TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. Patología (WSI), óptica y ciencia** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. Formatos, discos ópticos, privacidad y export** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### Funciones

#### 1. Visualización, color y velocidad

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. Mediciones, seguimiento y registro

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. Radioterapia, braquiterapia y TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. Medicina Nuclear y QA física

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. Patología (WSI), óptica y ciencia

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. Formatos, discos ópticos, privacidad y export

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### Capturas de pantalla

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="Estructuras de RT, dosis y direcciones de los haces en tres planos"><br><sub>Estructuras de RT, dosis y direcciones de los haces en tres planos</sub> | <img src="docs/images/pet_en.png" width="100%" alt="Fusión PET/TC con medición en esfera: SUVmáx, MTV y TLG"><br><sub>Fusión PET/TC con medición en esfera: SUVmáx, MTV y TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="Herramientas de radiología: RECIST, ángulo, Cobb y nota"><br><sub>Herramientas de radiología: RECIST, ángulo, Cobb y nota</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="Comparación de HDV de dos planes y restricciones de dosis"><br><sub>Comparación de HDV de dos planes y restricciones de dosis</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="Cuadrícula con varias series"><br><sub>Cuadrícula con varias series</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="Vista en el teléfono"><br><sub>Vista en el teléfono</sub> |

<sub>Las imágenes proceden de datos de prueba sintéticos generados con el programa; no se muestran datos reales de pacientes.</sub>

### Cómo empezar

1. Puede abrirse directamente desde la dirección web: https://yemlihaenestuten.github.io/dicom-viewer/
2. También puede descargar el archivo HTML con el enlace **Descargar** de arriba y abrirlo en un navegador. En iPhone y iPad, abra el archivo con Safari.

### Privacidad

Los archivos se procesan solo en el navegador y nunca se envían a un servidor. No hay cuenta, publicidad ni analítica. Internet solo se usa para abrir y actualizar el programa.

### Limitaciones conocidas

- No está destinado al diagnóstico. Las decisiones clínicas requieren una estación de trabajo aprobada.
- Las funciones de RT y compresión se verificaron con datos de prueba sintéticos y no se han probado con la salida de todos los fabricantes.
- No se pueden abrir la compresión HTJ2K ni los archivos comprimidos cifrados. Los cortes oblicuos solo giran en el plano axial.
- Con estudios muy grandes, la memoria del dispositivo puede ser el límite. El modo ligero abre los cortes de 512 o más a media resolución.

### Licencia

Publicado bajo la [Licencia GNU GPLv3](LICENSE). El decodificador JPEG 2000 procede de Mozilla pdf.js (Apache 2.0); consulte [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Contacto y comentarios: yemlihaenestutenwork@gmail.com  
**Desarrollado por el físico médico Yemliha Enes Tüten.**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="ar"></a>

<div dir="rtl">

## العربية · عارض DICOM

**عارض DICOM يعمل في المتصفح. مجاني ومفتوح المصدر.**

عارض مجاني في ملف واحد يفتح ملفات DICOM للتصوير المقطعي المحوسب (CT) والرنين المغناطيسي (MR) والأشعة السينية وPET والعلاج الإشعاعي (RT) في المتصفح دون تثبيت. لا تُرفع الملفات إلى أي خادم، بل تُعالَج على جهازك فقط. غير مخصص للاستخدام التشخيصي.

**[⬇️ تنزيل (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**المنصات المدعومة:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome وSafari وEdge وFirefox.

> [!IMPORTANT]
> تُعالَج الملفات في المتصفح فقط ولا تُرسل إلى أي خادم. لا يوجد حساب ولا إعلانات ولا تحليلات. يُستخدم الإنترنت فقط لفتح البرنامج وتحديثه.

### ما الذي يفتحه

| البيانات | ما يفعله البرنامج |
|---|---|
| **1. العرض والألوان والسرعة** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. الطب النووي وضبط الجودة** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. العلاج الإشعاعي والكثبي وTPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. الباثولوجيا (WSI) والبصريات والعلوم** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. الصيغ والأقراص والخصوصية والتصدير** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### الميزات

#### 1. العرض والألوان والسرعة

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. القياسات والمتابعة والمطابقة

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. العلاج الإشعاعي والكثبي وTPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. الطب النووي وضبط الجودة

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. الباثولوجيا (WSI) والبصريات والعلوم

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. الصيغ والأقراص والخصوصية والتصدير

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### لقطات الشاشة

</div>

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="بنى العلاج الإشعاعي والجرعة واتجاهات الحزم في ثلاثة مستويات"><br><sub>بنى العلاج الإشعاعي والجرعة واتجاهات الحزم في ثلاثة مستويات</sub> | <img src="docs/images/pet_en.png" width="100%" alt="دمج PET/CT مع قياس الكرة: SUVmax وMTV وTLG"><br><sub>دمج PET/CT مع قياس الكرة: SUVmax وMTV وTLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="أدوات الأشعة: RECIST والزاوية وكوب والملاحظة"><br><sub>أدوات الأشعة: RECIST والزاوية وكوب والملاحظة</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="مقارنة DVH لخطتين وقيود الجرعة"><br><sub>مقارنة DVH لخطتين وقيود الجرعة</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="تخطيط شبكي لعدة سلاسل"><br><sub>تخطيط شبكي لعدة سلاسل</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="واجهة الهاتف"><br><sub>واجهة الهاتف</sub> |

<div dir="rtl">

<sub>الصور مأخوذة من بيانات اختبار اصطناعية مُعدّة مع البرنامج، ولا تُعرض أي بيانات حقيقية للمرضى.</sub>

### طريقة البدء

1. يمكن فتحه مباشرة من عنوان الويب: https://yemlihaenestuten.github.io/dicom-viewer/
2. أو نزّل ملف HTML من رابط **تنزيل** أعلاه وافتحه في المتصفح. على iPhone وiPad افتح الملف باستخدام Safari.

### الخصوصية

تُعالَج الملفات في المتصفح فقط ولا تُرسل إلى أي خادم. لا يوجد حساب ولا إعلانات ولا تحليلات. يُستخدم الإنترنت فقط لفتح البرنامج وتحديثه.

### القيود المعروفة

- غير مخصص للتشخيص. تتطلب القرارات السريرية محطة عمل معتمدة.
- تم التحقق من ميزات العلاج الإشعاعي والضغط ببيانات اختبار اصطناعية، ولم تُجرَّب مع مخرجات جميع الشركات المصنعة.
- لا يمكن فتح ضغط HTJ2K والأرشيفات المشفرة. المقاطع المائلة تدور في المستوى المحوري فقط.
- في الدراسات الكبيرة جدًا قد تكون ذاكرة الجهاز هي الحد. الوضع الخفيف يفتح المقاطع ذات 512 فأكثر بنصف الدقة.

### الترخيص

منشور بموجب [ترخيص GNU GPLv3](LICENSE). مفكك ترميز JPEG 2000 مأخوذ من Mozilla pdf.js (Apache 2.0)؛ انظر [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

للتواصل والملاحظات: yemlihaenestutenwork@gmail.com  
**من تطوير الفيزيائي الطبي Yemliha Enes Tüten.**

</div>

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="fr"></a>

## Français · Visionneuse DICOM

**Visionneuse DICOM qui fonctionne dans le navigateur. Gratuite et open source.**

Visionneuse gratuite en un seul fichier qui ouvre dans le navigateur, sans installation, les fichiers DICOM de tomodensitométrie (TDM), d'IRM, de radiographie, de TEP et de radiothérapie (RT). Les fichiers ne sont envoyés à aucun serveur et sont traités uniquement sur votre appareil. Non destinée à un usage diagnostique.

**[⬇️ Télécharger (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Plateformes prises en charge :** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge et Firefox.

> [!IMPORTANT]
> Les fichiers sont traités uniquement dans le navigateur et ne sont jamais envoyés à un serveur. Il n'y a ni compte, ni publicité, ni statistiques. Internet sert uniquement à ouvrir et à mettre à jour le programme.

### Ce qu'elle ouvre

| Données | Ce que fait le programme |
|---|---|
| **1. Affichage, couleur et vitesse** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. Médecine nucléaire et CQ physique** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. Radiothérapie, curiethérapie et TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. Pathologie (WSI), optique et science** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. Formats, disques optiques, confidentialité et export** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### Fonctionnalités

#### 1. Affichage, couleur et vitesse

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. Mesures, suivi et recalage

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. Radiothérapie, curiethérapie et TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. Médecine nucléaire et CQ physique

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. Pathologie (WSI), optique et science

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. Formats, disques optiques, confidentialité et export

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### Captures d'écran

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="Structures de RT, dose et directions des faisceaux dans les trois plans"><br><sub>Structures de RT, dose et directions des faisceaux dans les trois plans</sub> | <img src="docs/images/pet_en.png" width="100%" alt="Fusion TEP/TDM et mesure dans une sphère : SUVmax, MTV et TLG"><br><sub>Fusion TEP/TDM et mesure dans une sphère : SUVmax, MTV et TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="Outils de radiologie : RECIST, angle, Cobb et note"><br><sub>Outils de radiologie : RECIST, angle, Cobb et note</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="Comparaison des HDV de deux plans et contraintes de dose"><br><sub>Comparaison des HDV de deux plans et contraintes de dose</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="Grille avec plusieurs séries"><br><sub>Grille avec plusieurs séries</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="Affichage sur téléphone"><br><sub>Affichage sur téléphone</sub> |

<sub>Les images proviennent de données de test synthétiques produites avec le programme ; aucune donnée réelle de patient n'est affichée.</sub>

### Prise en main

1. Ouverture directe depuis l'adresse web : https://yemlihaenestuten.github.io/dicom-viewer/
2. Vous pouvez aussi télécharger le fichier HTML avec le lien **Télécharger** ci-dessus et l'ouvrir dans un navigateur. Sur iPhone et iPad, ouvrez le fichier avec Safari.

### Confidentialité

Les fichiers sont traités uniquement dans le navigateur et ne sont jamais envoyés à un serveur. Il n'y a ni compte, ni publicité, ni statistiques. Internet sert uniquement à ouvrir et à mettre à jour le programme.

### Limites connues

- Non destinée au diagnostic. Les décisions cliniques exigent une station de travail homologuée.
- Les fonctions RT et de compression ont été vérifiées avec des données de test synthétiques et n'ont pas été essayées avec les sorties de tous les constructeurs.
- La compression HTJ2K et les archives chiffrées ne peuvent pas être ouvertes. Les coupes obliques ne pivotent que dans le plan axial.
- Avec de très gros examens, la mémoire de l'appareil peut être la limite. Le mode léger ouvre les coupes de 512 et plus à demi-résolution.

### Licence

Publié sous [licence GNU GPLv3](LICENSE). Le décodeur JPEG 2000 provient de Mozilla pdf.js (Apache 2.0) ; voir [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Contact et commentaires : yemlihaenestutenwork@gmail.com  
**Développé par le physicien médical Yemliha Enes Tüten.**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="pt"></a>

## Português · Visualizador DICOM

**Visualizador DICOM que funciona no navegador. Gratuito e de código aberto.**

Visualizador gratuito em um único arquivo que abre no navegador, sem instalação, arquivos DICOM de tomografia computadorizada (TC), ressonância magnética (RM), raios X, PET e radioterapia (RT). Os arquivos não são enviados a nenhum servidor e são processados apenas no seu dispositivo. Não se destina a uso diagnóstico.

**[⬇️ Baixar (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Plataformas compatíveis:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge e Firefox.

> [!IMPORTANT]
> Os arquivos são processados apenas no navegador e nunca são enviados a um servidor. Não há conta, publicidade nem análise de dados. A internet é usada apenas para abrir e atualizar o programa.

### O que abre

| Dados | O que o programa faz |
|---|---|
| **1. Visualização, cor e velocidade** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. Medicina Nuclear e QA física** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. Radioterapia, braquiterapia e TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. Patologia (WSI), óptica e ciência** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. Formatos, discos ópticos, privacidade e export** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### Recursos

#### 1. Visualização, cor e velocidade

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. Medições, seguimento e registro

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. Radioterapia, braquiterapia e TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. Medicina Nuclear e QA física

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. Patologia (WSI), óptica e ciência

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. Formatos, discos ópticos, privacidade e export

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### Capturas de tela

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="Estruturas de RT, dose e direções dos campos em três planos"><br><sub>Estruturas de RT, dose e direções dos campos em três planos</sub> | <img src="docs/images/pet_en.png" width="100%" alt="Fusão PET/TC com medição em esfera: SUVmáx, MTV e TLG"><br><sub>Fusão PET/TC com medição em esfera: SUVmáx, MTV e TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="Ferramentas de radiologia: RECIST, ângulo, Cobb e nota"><br><sub>Ferramentas de radiologia: RECIST, ângulo, Cobb e nota</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="Comparação de HDV de dois planos e restrições de dose"><br><sub>Comparação de HDV de dois planos e restrições de dose</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="Grade com várias séries"><br><sub>Grade com várias séries</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="Layout no telefone"><br><sub>Layout no telefone</sub> |

<sub>As imagens vêm de dados de teste sintéticos gerados com o programa; nenhum dado real de paciente é mostrado.</sub>

### Como começar

1. Abra diretamente pelo endereço web: https://yemlihaenestuten.github.io/dicom-viewer/
2. Ou baixe o arquivo HTML pelo link **Baixar** acima e abra-o em um navegador. No iPhone e no iPad, abra o arquivo com o Safari.

### Privacidade

Os arquivos são processados apenas no navegador e nunca são enviados a um servidor. Não há conta, publicidade nem análise de dados. A internet é usada apenas para abrir e atualizar o programa.

### Limitações conhecidas

- Não se destina a diagnóstico. Decisões clínicas exigem uma estação de trabalho aprovada.
- Os recursos de RT e compressão foram verificados com dados de teste sintéticos e não foram testados com a saída de todos os fabricantes.
- A compressão HTJ2K e arquivos compactados criptografados não podem ser abertos. Os cortes oblíquos giram apenas no plano axial.
- Em estudos muito grandes, a memória do dispositivo pode ser o limite. O modo leve abre cortes de 512 ou mais com metade da resolução.

### Licença

Distribuído sob a [Licença GNU GPLv3](LICENSE). O decodificador JPEG 2000 vem do Mozilla pdf.js (Apache 2.0); consulte [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Contato e sugestões: yemlihaenestutenwork@gmail.com  
**Desenvolvido pelo físico médico Yemliha Enes Tüten.**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="ru"></a>

## Русский · DICOM-просмотрщик

**DICOM-просмотрщик, работающий в браузере. Бесплатный и с открытым исходным кодом.**

Бесплатный просмотрщик в одном файле, который открывает в браузере без установки DICOM-файлы КТ, МРТ, рентгенографии, ПЭТ и лучевой терапии (RT). Файлы не загружаются на сервер и обрабатываются только на вашем устройстве. Не предназначен для диагностики.

**[⬇️ Скачать (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Поддерживаемые платформы:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge и Firefox.

> [!IMPORTANT]
> Файлы обрабатываются только в браузере и никогда не отправляются на сервер. Нет учётной записи, рекламы и аналитики. Интернет нужен только для открытия и обновления программы.

### Что открывает

| Данные | Что делает программа |
|---|---|
| **1. Просмотр, цвет и скорость** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. Ядерная медицина и физический QA** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. Лучевая терапия, брахитерапия и TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. Патология (WSI), оптика и наука** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. Форматы, диски, приватность и экспорт** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### Возможности

#### 1. Просмотр, цвет и скорость

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. Измерения, динамика и регистрация

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. Лучевая терапия, брахитерапия и TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. Ядерная медицина и физический QA

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. Патология (WSI), оптика и наука

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. Форматы, диски, приватность и экспорт

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### Снимки экрана

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="RT-структуры, доза и направления пучков в трёх плоскостях"><br><sub>RT-структуры, доза и направления пучков в трёх плоскостях</sub> | <img src="docs/images/pet_en.png" width="100%" alt="Совмещение ПЭТ/КТ и измерение сферой: SUVmax, MTV и TLG"><br><sub>Совмещение ПЭТ/КТ и измерение сферой: SUVmax, MTV и TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="Инструменты для радиологии: RECIST, угол, Кобб и заметка"><br><sub>Инструменты для радиологии: RECIST, угол, Кобб и заметка</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="Сравнение DVH двух планов и дозовые ограничения"><br><sub>Сравнение DVH двух планов и дозовые ограничения</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="Сетка с несколькими сериями"><br><sub>Сетка с несколькими сериями</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="Вид на телефоне"><br><sub>Вид на телефоне</sub> |

<sub>Изображения получены из синтетических тестовых данных, созданных вместе с программой; реальные данные пациентов не показаны.</sub>

### Начало работы

1. Откройте программу по веб-адресу: https://yemlihaenestuten.github.io/dicom-viewer/
2. Либо скачайте HTML-файл по ссылке **Скачать** выше и откройте его в браузере. На iPhone и iPad открывайте файл в Safari.

### Конфиденциальность

Файлы обрабатываются только в браузере и никогда не отправляются на сервер. Нет учётной записи, рекламы и аналитики. Интернет нужен только для открытия и обновления программы.

### Известные ограничения

- Не предназначено для диагностики. Для клинических решений нужна сертифицированная рабочая станция.
- Функции RT и сжатия проверены на синтетических тестовых данных и не опробованы с данными всех производителей.
- Сжатие HTJ2K и зашифрованные архивы не открываются. Наклонные срезы поворачиваются только в аксиальной плоскости.
- Для очень больших исследований ограничением может быть память устройства. Лёгкий режим открывает срезы 512 и более в половинном разрешении.

### Лицензия

Распространяется по [лицензии GNU GPLv3](LICENSE). Декодер JPEG 2000 взят из Mozilla pdf.js (Apache 2.0); см. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Контакты и отзывы: yemlihaenestutenwork@gmail.com  
**Разработал медицинский физик Yemliha Enes Tüten.**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="de"></a>

## Deutsch · DICOM-Betrachter

**Ein DICOM-Betrachter, der im Browser läuft. Kostenlos und quelloffen.**

Ein kostenloser Betrachter in einer einzigen Datei, der DICOM-Dateien aus Computertomographie (CT), Magnetresonanztomographie (MR), Röntgen, PET und Strahlentherapie (RT) ohne Installation im Browser öffnet. Die Dateien werden auf keinen Server hochgeladen und ausschließlich auf Ihrem Gerät verarbeitet. Nicht für diagnostische Zwecke bestimmt.

**[⬇️ Herunterladen (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Unterstützte Plattformen:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge und Firefox.

> [!IMPORTANT]
> Die Dateien werden ausschließlich im Browser verarbeitet und nie an einen Server gesendet. Es gibt kein Konto, keine Werbung und keine Analyse. Das Internet wird nur zum Öffnen und Aktualisieren des Programms benötigt.

### Was er öffnet

| Daten | Was das Programm leistet |
|---|---|
| **1. Ansicht, Farbe & Geschwindigkeit** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. Nuklearmedizin & Physik-QA** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. Strahlentherapie, Brachytherapie & TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. Pathologie (WSI), Optik & Wissenschaft** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. Formate, Discs, Datenschutz & Export** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### Funktionen

#### 1. Ansicht, Farbe & Geschwindigkeit

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. Messungen, Verlauf & Registrierung

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. Strahlentherapie, Brachytherapie & TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. Nuklearmedizin & Physik-QA

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. Pathologie (WSI), Optik & Wissenschaft

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. Formate, Discs, Datenschutz & Export

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### Bildschirmfotos

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="RT-Strukturen, Dosis und Feldrichtungen in drei Ebenen"><br><sub>RT-Strukturen, Dosis und Feldrichtungen in drei Ebenen</sub> | <img src="docs/images/pet_en.png" width="100%" alt="PET/CT-Fusion mit Kugelmessung: SUVmax, MTV und TLG"><br><sub>PET/CT-Fusion mit Kugelmessung: SUVmax, MTV und TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="Radiologie-Werkzeuge: RECIST, Winkel, Cobb und Notiz"><br><sub>Radiologie-Werkzeuge: RECIST, Winkel, Cobb und Notiz</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="DVH-Vergleich zweier Pläne und Dosisvorgaben"><br><sub>DVH-Vergleich zweier Pläne und Dosisvorgaben</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="Rasteransicht mit mehreren Serien"><br><sub>Rasteransicht mit mehreren Serien</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="Ansicht auf dem Telefon"><br><sub>Ansicht auf dem Telefon</sub> |

<sub>Die Bilder stammen aus synthetischen Testdaten, die mit dem Programm erzeugt wurden; es werden keine echten Patientendaten gezeigt.</sub>

### Erste Schritte

1. Direkt über die Webadresse öffnen: https://yemlihaenestuten.github.io/dicom-viewer/
2. Alternativ die HTML-Datei über den Link **Herunterladen** oben laden und im Browser öffnen. Auf iPhone und iPad die Datei mit Safari öffnen.

### Datenschutz

Die Dateien werden ausschließlich im Browser verarbeitet und nie an einen Server gesendet. Es gibt kein Konto, keine Werbung und keine Analyse. Das Internet wird nur zum Öffnen und Aktualisieren des Programms benötigt.

### Bekannte Grenzen

- Nicht für diagnostische Zwecke. Klinische Entscheidungen erfordern eine zugelassene Workstation.
- Die RT- und Kompressionsfunktionen wurden mit synthetischen Testdaten geprüft und nicht mit den Ausgaben aller Hersteller erprobt.
- HTJ2K-Kompression und verschlüsselte Archive lassen sich nicht öffnen. Schrägschichten drehen sich nur in der axialen Ebene.
- Bei sehr großen Untersuchungen kann der Speicher des Geräts die Grenze sein. Der Sparmodus öffnet Schichten ab 512 mit halber Auflösung.

### Lizenz

Veröffentlicht unter der [GNU GPLv3-Lizenz](LICENSE). Der JPEG-2000-Decoder stammt aus Mozilla pdf.js (Apache 2.0); siehe [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Kontakt und Rückmeldungen: yemlihaenestutenwork@gmail.com  
**Entwickelt von Medizinphysiker Yemliha Enes Tüten.**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="ja"></a>

## 日本語 · DICOM ビューア

**ブラウザで動く DICOM ビューア。無料のオープンソースです。**

CT、MR、X 線、PET、放射線治療（RT）の DICOM ファイルを、インストール不要でブラウザで開ける無料の単一ファイル型ビューアです。ファイルはサーバーにアップロードされず、お使いの端末内でのみ処理されます。診断目的には使用できません。

**[⬇️ ダウンロード (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**対応環境：** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome、Safari、Edge、Firefox。

> [!IMPORTANT]
> ファイルはブラウザ内でのみ処理され、サーバーには送信されません。アカウント、広告、解析はありません。インターネットはプログラムを開くときと更新するときだけ使います。

### 開けるデータ

| データ | プログラムの機能 |
|---|---|
| **1. 表示・カラー・高速起動** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. 核医学・物理 QA** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. 放射線治療・小線源・TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. 病理 (WSI)・光学・科学** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. 形式・光ディスク・プライバシー・出力** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### 機能

#### 1. 表示・カラー・高速起動

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. 計測・経過追跡・位置合わせ

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. 放射線治療・小線源・TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. 核医学・物理 QA

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. 病理 (WSI)・光学・科学

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. 形式・光ディスク・プライバシー・出力

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### スクリーンショット

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="3 断面での RT 構造、線量、ビーム方向"><br><sub>3 断面での RT 構造、線量、ビーム方向</sub> | <img src="docs/images/pet_en.png" width="100%" alt="PET/CT フュージョンと球計測：SUVmax、MTV、TLG"><br><sub>PET/CT フュージョンと球計測：SUVmax、MTV、TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="放射線科ツール：RECIST、角度、Cobb、メモ"><br><sub>放射線科ツール：RECIST、角度、Cobb、メモ</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="2 プランの DVH 比較と線量制約"><br><sub>2 プランの DVH 比較と線量制約</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="複数シリーズのグリッド表示"><br><sub>複数シリーズのグリッド表示</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="スマートフォン表示"><br><sub>スマートフォン表示</sub> |

<sub>画像はプログラムとともに作成した合成テストデータによるもので、実際の患者データは含みません。</sub>

### 使い始め方

1. Web アドレスから直接開けます：https://yemlihaenestuten.github.io/dicom-viewer/
2. または上の**ダウンロード**リンクから HTML ファイルを保存し、ブラウザで開いてください。iPhone と iPad では Safari で開いてください。

### プライバシー

ファイルはブラウザ内でのみ処理され、サーバーには送信されません。アカウント、広告、解析はありません。インターネットはプログラムを開くときと更新するときだけ使います。

### 既知の制限

- 診断目的には使用できません。臨床判断には承認されたワークステーションが必要です。
- RT と圧縮の機能は合成テストデータで検証しており、すべてのメーカーの出力では試していません。
- HTJ2K 圧縮と暗号化されたアーカイブは開けません。斜位断面はアキシャル面内でのみ回転します。
- 非常に大きな検査では端末のメモリが上限になることがあります。軽量モードは 512 以上の断面を半分の解像度で開きます。

### ライセンス

[GNU GPLv3 ライセンス](LICENSE)で公開されています。JPEG 2000 デコーダーは Mozilla pdf.js（Apache 2.0）に由来します。詳細は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) をご覧ください。

お問い合わせ・ご意見：yemlihaenestutenwork@gmail.com  
**医学物理士 Yemliha Enes Tüten が開発しました。**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="fa"></a>

<div dir="rtl">

## فارسی · نمایشگر DICOM

**نمایشگر DICOM که در مرورگر اجرا می‌شود. رایگان و متن‌باز.**

نمایشگری رایگان و تک‌فایلی که فایل‌های DICOM سی‌تی اسکن (CT)، تصویربرداری تشدید مغناطیسی (MR)، رادیوگرافی، PET و پرتودرمانی (RT) را بدون نصب در مرورگر باز می‌کند. فایل‌ها به هیچ سروری بارگذاری نمی‌شوند و فقط روی دستگاه شما پردازش می‌شوند. برای استفاده تشخیصی در نظر گرفته نشده است.

**[⬇️ دانلود (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**سکوهای پشتیبانی‌شده:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome، Safari، Edge و Firefox.

> [!IMPORTANT]
> فایل‌ها فقط در مرورگر پردازش می‌شوند و هرگز به سرور فرستاده نمی‌شوند. حساب کاربری، تبلیغ یا تحلیل داده وجود ندارد. اینترنت فقط برای باز کردن و به‌روزرسانی برنامه به کار می‌رود.

### چه چیزی را باز می‌کند

| داده | کار برنامه |
|---|---|
| **1. نمایش، رنگ و سرعت** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. پزشکی هسته‌ای و کنترل کیفیت** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. رادیوتراپی، براکی‌تراپی و TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. پاتولوژی (WSI)، اپتیک و علم** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. فرمت‌ها، دیسک نوری، حریم خصوصی و خروجی** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### قابلیت‌ها

#### 1. نمایش، رنگ و سرعت

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. اندازه‌گیری، پیگیری و هم‌ثبتی

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. رادیوتراپی، براکی‌تراپی و TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. پزشکی هسته‌ای و کنترل کیفیت

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. پاتولوژی (WSI)، اپتیک و علم

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. فرمت‌ها، دیسک نوری، حریم خصوصی و خروجی

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### تصاویر صفحه

</div>

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="ساختارهای پرتودرمانی، دوز و جهت میدان‌ها در سه نما"><br><sub>ساختارهای پرتودرمانی، دوز و جهت میدان‌ها در سه نما</sub> | <img src="docs/images/pet_en.png" width="100%" alt="هم‌جوشی PET/CT و اندازه‌گیری کره: SUVmax، MTV و TLG"><br><sub>هم‌جوشی PET/CT و اندازه‌گیری کره: SUVmax، MTV و TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="ابزارهای رادیولوژی: RECIST، زاویه، کاب و یادداشت"><br><sub>ابزارهای رادیولوژی: RECIST، زاویه، کاب و یادداشت</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="مقایسه DVH دو طرح و محدودیت‌های دوز"><br><sub>مقایسه DVH دو طرح و محدودیت‌های دوز</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="چیدمان شبکه‌ای چند سری"><br><sub>چیدمان شبکه‌ای چند سری</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="نمای تلفن"><br><sub>نمای تلفن</sub> |

<div dir="rtl">

<sub>تصاویر از داده آزمایشی مصنوعی ساخته‌شده با برنامه گرفته شده‌اند و هیچ داده واقعی بیمار نمایش داده نمی‌شود.</sub>

### شروع کار

1. مستقیم از نشانی وب باز کنید: https://yemlihaenestuten.github.io/dicom-viewer/
2. یا فایل HTML را با پیوند **دانلود** بالا دریافت کنید و در مرورگر باز کنید. در iPhone و iPad فایل را با Safari باز کنید.

### حریم خصوصی

فایل‌ها فقط در مرورگر پردازش می‌شوند و هرگز به سرور فرستاده نمی‌شوند. حساب کاربری، تبلیغ یا تحلیل داده وجود ندارد. اینترنت فقط برای باز کردن و به‌روزرسانی برنامه به کار می‌رود.

### محدودیت‌های شناخته‌شده

- برای تشخیص نیست. تصمیم بالینی به ایستگاه کاری تأییدشده نیاز دارد.
- قابلیت‌های پرتودرمانی و فشرده‌سازی با داده آزمایشی مصنوعی بررسی شده و با خروجی همه سازندگان آزموده نشده است.
- فشرده‌سازی HTJ2K و بایگانی‌های رمزگذاری‌شده باز نمی‌شوند. برش مایل فقط در صفحه محوری می‌چرخد.
- در بررسی‌های بسیار بزرگ ممکن است حافظه دستگاه محدودیت باشد. حالت سبک برش‌های ۵۱۲ و بزرگ‌تر را با نصف وضوح باز می‌کند.

### مجوز

تحت [مجوز GNU GPLv3](LICENSE) منتشر شده است. رمزگشای JPEG 2000 از Mozilla pdf.js (Apache 2.0) گرفته شده است؛ به [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) مراجعه کنید.

تماس و بازخورد: yemlihaenestutenwork@gmail.com  
**ساخته‌شده توسط فیزیک‌دان پزشکی Yemliha Enes Tüten.**

</div>

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="ko"></a>

## 한국어 · DICOM 뷰어

**브라우저에서 실행되는 DICOM 뷰어. 무료 오픈 소스입니다.**

CT, MR, X선, PET 및 방사선치료(RT) DICOM 파일을 설치 없이 브라우저에서 여는 무료 단일 파일 뷰어입니다. 파일은 서버에 업로드되지 않으며 사용자의 기기에서만 처리됩니다. 진단 목적으로 사용할 수 없습니다.

**[⬇️ 다운로드 (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**지원 플랫폼:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge, Firefox.

> [!IMPORTANT]
> 파일은 브라우저에서만 처리되며 서버로 전송되지 않습니다. 계정, 광고, 분석이 없습니다. 인터넷은 프로그램을 열고 업데이트할 때만 사용합니다.

### 여는 데이터

| 데이터 | 프로그램 기능 |
|---|---|
| **1. 보기, 컬러 및 속도** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. 핵의학 및 물리 QA** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. 방사선치료, 근접치료 및 TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. 병리 (WSI), 광학 및 과학** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. 포맷, 광학 디스크, 개인정보 및 내보내기** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### 기능

#### 1. 보기, 컬러 및 속도

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. 측정, 추적 및 정합

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. 방사선치료, 근접치료 및 TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. 핵의학 및 물리 QA

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. 병리 (WSI), 광학 및 과학

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. 포맷, 광학 디스크, 개인정보 및 내보내기

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### 스크린샷

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="세 단면의 RT 구조, 선량 및 빔 방향"><br><sub>세 단면의 RT 구조, 선량 및 빔 방향</sub> | <img src="docs/images/pet_en.png" width="100%" alt="PET/CT 융합과 구 측정: SUVmax, MTV, TLG"><br><sub>PET/CT 융합과 구 측정: SUVmax, MTV, TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="영상의학 도구: RECIST, 각도, Cobb, 메모"><br><sub>영상의학 도구: RECIST, 각도, Cobb, 메모</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="두 계획의 DVH 비교와 선량 제한"><br><sub>두 계획의 DVH 비교와 선량 제한</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="여러 시리즈의 격자 배치"><br><sub>여러 시리즈의 격자 배치</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="휴대전화 화면"><br><sub>휴대전화 화면</sub> |

<sub>영상은 프로그램과 함께 만든 합성 테스트 데이터이며 실제 환자 데이터는 표시하지 않습니다.</sub>

### 시작하기

1. 웹 주소에서 바로 열 수 있습니다: https://yemlihaenestuten.github.io/dicom-viewer/
2. 또는 위의 **다운로드** 링크로 HTML 파일을 받아 브라우저에서 여십시오. iPhone과 iPad에서는 Safari로 여십시오.

### 개인정보

파일은 브라우저에서만 처리되며 서버로 전송되지 않습니다. 계정, 광고, 분석이 없습니다. 인터넷은 프로그램을 열고 업데이트할 때만 사용합니다.

### 알려진 제한

- 진단용이 아닙니다. 임상 판단에는 승인된 워크스테이션이 필요합니다.
- RT와 압축 기능은 합성 테스트 데이터로 검증했으며 모든 제조사의 출력으로 시험하지는 않았습니다.
- HTJ2K 압축과 암호화된 압축 파일은 열 수 없습니다. 사선 단면은 축상 평면에서만 회전합니다.
- 매우 큰 검사에서는 기기 메모리가 한계가 될 수 있습니다. 경량 모드는 512 이상 단면을 절반 해상도로 엽니다.

### 라이선스

[GNU GPLv3 라이선스](LICENSE)로 배포됩니다. JPEG 2000 디코더는 Mozilla pdf.js(Apache 2.0)에서 가져왔습니다. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)를 참조하십시오.

문의 및 의견: yemlihaenestutenwork@gmail.com  
**의학물리학자 Yemliha Enes Tüten이 개발했습니다.**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="it"></a>

## Italiano · Visualizzatore DICOM

**Un visualizzatore DICOM che funziona nel browser. Gratuito e open source.**

Visualizzatore gratuito in un unico file che apre nel browser, senza installazione, file DICOM di tomografia computerizzata (TC), risonanza magnetica (RM), radiografia, PET e radioterapia (RT). I file non vengono caricati su alcun server e sono elaborati esclusivamente sul dispositivo. Non è destinato all'uso diagnostico.

**[⬇️ Scarica (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Piattaforme supportate:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge e Firefox.

> [!IMPORTANT]
> I file vengono elaborati solo nel browser e non vengono mai inviati a un server. Non ci sono account, pubblicità né analisi. Internet serve solo per aprire e aggiornare il programma.

### Cosa apre

| Dati | Cosa fa il programma |
|---|---|
| **1. Visualizzazione, colore e velocità** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. Medicina Nucleare e QA fisica** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. Radioterapia, brachiterapia e TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. Patologia (WSI), ottica e scienza** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. Formati, dischi ottici, privacy ed export** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### Funzionalità

#### 1. Visualizzazione, colore e velocità

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. Misure, follow-up e registrazione

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. Radioterapia, brachiterapia e TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. Medicina Nucleare e QA fisica

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. Patologia (WSI), ottica e scienza

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. Formati, dischi ottici, privacy ed export

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### Schermate

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="Strutture RT, dose e direzioni dei fasci nei tre piani"><br><sub>Strutture RT, dose e direzioni dei fasci nei tre piani</sub> | <img src="docs/images/pet_en.png" width="100%" alt="Fusione PET/TC con misura nella sfera: SUVmax, MTV e TLG"><br><sub>Fusione PET/TC con misura nella sfera: SUVmax, MTV e TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="Strumenti di radiologia: RECIST, angolo, Cobb e nota"><br><sub>Strumenti di radiologia: RECIST, angolo, Cobb e nota</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="Confronto DVH di due piani e vincoli di dose"><br><sub>Confronto DVH di due piani e vincoli di dose</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="Griglia con più serie"><br><sub>Griglia con più serie</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="Visualizzazione su telefono"><br><sub>Visualizzazione su telefono</sub> |

<sub>Le immagini provengono da dati di prova sintetici creati con il programma; non sono mostrati dati reali di pazienti.</sub>

### Come iniziare

1. Apertura diretta dall'indirizzo web: https://yemlihaenestuten.github.io/dicom-viewer/
2. In alternativa, scaricare il file HTML con il collegamento **Scarica** qui sopra e aprirlo in un browser. Su iPhone e iPad aprire il file con Safari.

### Privacy

I file vengono elaborati solo nel browser e non vengono mai inviati a un server. Non ci sono account, pubblicità né analisi. Internet serve solo per aprire e aggiornare il programma.

### Limiti noti

- Non destinato alla diagnosi. Le decisioni cliniche richiedono una workstation approvata.
- Le funzioni RT e di compressione sono state verificate con dati di prova sintetici e non sono state provate con l'output di tutti i produttori.
- La compressione HTJ2K e gli archivi cifrati non si aprono. Gli strati obliqui ruotano solo nel piano assiale.
- Con esami molto grandi la memoria del dispositivo può essere il limite. La modalità leggera apre gli strati da 512 in su a metà risoluzione.

### Licenza

Distribuito con [Licenza GNU GPLv3](LICENSE). Il decodificatore JPEG 2000 proviene da Mozilla pdf.js (Apache 2.0); vedere [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Contatti e segnalazioni: yemlihaenestutenwork@gmail.com  
**Sviluppato dal fisico medico Yemliha Enes Tüten.**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="pl"></a>

## Polski · Przeglądarka DICOM

**Przeglądarka DICOM działająca w przeglądarce internetowej. Bezpłatna i otwartoźródłowa.**

Bezpłatna przeglądarka w jednym pliku, która bez instalacji otwiera w przeglądarce internetowej pliki DICOM z tomografii komputerowej (TK), rezonansu magnetycznego (MR), radiografii, PET i radioterapii (RT). Pliki nie są przesyłane na żaden serwer i są przetwarzane wyłącznie na Państwa urządzeniu. Nie jest przeznaczona do celów diagnostycznych.

**[⬇️ Pobierz (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Obsługiwane platformy:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge i Firefox.

> [!IMPORTANT]
> Pliki są przetwarzane wyłącznie w przeglądarce i nigdy nie są wysyłane na serwer. Nie ma konta, reklam ani analityki. Internet służy tylko do otwarcia i aktualizacji programu.

### Co otwiera

| Dane | Co robi program |
|---|---|
| **1. Podgląd, kolory i szybkość** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. Medycyna nuklearna i QA fizyczne** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. Radioterapia, brachyterapia i TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. Patologia (WSI), optyka i nauka** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. Formaty, płyty optyczne, prywatność i eksport** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### Funkcje

#### 1. Podgląd, kolory i szybkość

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. Pomiary, śledzenie i rejestracja

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. Radioterapia, brachyterapia i TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. Medycyna nuklearna i QA fizyczne

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. Patologia (WSI), optyka i nauka

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. Formaty, płyty optyczne, prywatność i eksport

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### Zrzuty ekranu

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="Struktury RT, dawka i kierunki wiązek w trzech płaszczyznach"><br><sub>Struktury RT, dawka i kierunki wiązek w trzech płaszczyznach</sub> | <img src="docs/images/pet_en.png" width="100%" alt="Fuzja PET/TK z pomiarem kulą: SUVmax, MTV i TLG"><br><sub>Fuzja PET/TK z pomiarem kulą: SUVmax, MTV i TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="Narzędzia radiologiczne: RECIST, kąt, Cobb i notatka"><br><sub>Narzędzia radiologiczne: RECIST, kąt, Cobb i notatka</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="Porównanie DVH dwóch planów i ograniczenia dawki"><br><sub>Porównanie DVH dwóch planów i ograniczenia dawki</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="Siatka z kilkoma seriami"><br><sub>Siatka z kilkoma seriami</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="Widok na telefonie"><br><sub>Widok na telefonie</sub> |

<sub>Obrazy pochodzą z syntetycznych danych testowych utworzonych wraz z programem; nie pokazano prawdziwych danych pacjentów.</sub>

### Pierwsze kroki

1. Można ją otworzyć bezpośrednio pod adresem: https://yemlihaenestuten.github.io/dicom-viewer/
2. Można też pobrać plik HTML za pomocą łącza **Pobierz** powyżej i otworzyć go w przeglądarce. Na iPhonie i iPadzie plik należy otworzyć w Safari.

### Prywatność

Pliki są przetwarzane wyłącznie w przeglądarce i nigdy nie są wysyłane na serwer. Nie ma konta, reklam ani analityki. Internet służy tylko do otwarcia i aktualizacji programu.

### Znane ograniczenia

- Nie jest przeznaczona do diagnostyki. Decyzje kliniczne wymagają zatwierdzonej stacji roboczej.
- Funkcje RT i kompresji zweryfikowano na syntetycznych danych testowych; nie sprawdzono ich z danymi wszystkich producentów.
- Kompresji HTJ2K i zaszyfrowanych archiwów nie można otworzyć. Warstwy skośne obracają się tylko w płaszczyźnie osiowej.
- Przy bardzo dużych badaniach ograniczeniem może być pamięć urządzenia. Tryb lekki otwiera warstwy 512 i większe w połowie rozdzielczości.

### Licencja

Udostępniono na [licencji GNU GPLv3](LICENSE). Dekoder JPEG 2000 pochodzi z Mozilla pdf.js (Apache 2.0); zob. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Kontakt i uwagi: yemlihaenestutenwork@gmail.com  
**Autor: fizyk medyczny Yemliha Enes Tüten.**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="uk"></a>

## Українська · Переглядач DICOM

**Переглядач DICOM, що працює в браузері. Безкоштовний і з відкритим кодом.**

Безкоштовний переглядач в одному файлі, що відкриває в браузері без встановлення DICOM-файли КТ, МРТ, рентгенографії, ПЕТ і променевої терапії (RT). Файли не завантажуються на жоден сервер і обробляються лише на вашому пристрої. Не призначений для діагностики.

**[⬇️ Завантажити (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Підтримувані платформи:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge і Firefox.

> [!IMPORTANT]
> Файли обробляються лише в браузері й ніколи не надсилаються на сервер. Немає облікового запису, реклами чи аналітики. Інтернет потрібен лише для відкриття й оновлення програми.

### Що відкриває

| Дані | Що робить програма |
|---|---|
| **1. Перегляд, колір і швидкість** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. Ядерна медицина та фізичний QA** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. Променева терапія, брахітерапія та TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. Патологія (WSI), оптика та наука** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. Формати, диски, приватність та експорт** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### Можливості

#### 1. Перегляд, колір і швидкість

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. Вимірювання, динаміка та реєстрація

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. Променева терапія, брахітерапія та TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. Ядерна медицина та фізичний QA

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. Патологія (WSI), оптика та наука

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. Формати, диски, приватність та експорт

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### Знімки екрана

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="RT-структури, доза й напрямки пучків у трьох площинах"><br><sub>RT-структури, доза й напрямки пучків у трьох площинах</sub> | <img src="docs/images/pet_en.png" width="100%" alt="Суміщення ПЕТ/КТ і вимірювання сферою: SUVmax, MTV і TLG"><br><sub>Суміщення ПЕТ/КТ і вимірювання сферою: SUVmax, MTV і TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="Інструменти для радіології: RECIST, кут, Кобб і нотатка"><br><sub>Інструменти для радіології: RECIST, кут, Кобб і нотатка</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="Порівняння DVH двох планів і дозові обмеження"><br><sub>Порівняння DVH двох планів і дозові обмеження</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="Сітка з кількома серіями"><br><sub>Сітка з кількома серіями</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="Вигляд на телефоні"><br><sub>Вигляд на телефоні</sub> |

<sub>Зображення отримано із синтетичних тестових даних, створених разом із програмою; реальні дані пацієнтів не показано.</sub>

### Початок роботи

1. Відкрийте програму за вебадресою: https://yemlihaenestuten.github.io/dicom-viewer/
2. Або завантажте HTML-файл за посиланням **Завантажити** вище й відкрийте його в браузері. На iPhone та iPad відкривайте файл у Safari.

### Конфіденційність

Файли обробляються лише в браузері й ніколи не надсилаються на сервер. Немає облікового запису, реклами чи аналітики. Інтернет потрібен лише для відкриття й оновлення програми.

### Відомі обмеження

- Не призначено для діагностики. Для клінічних рішень потрібна сертифікована робоча станція.
- Функції RT і стиснення перевірено на синтетичних тестових даних, з даними всіх виробників їх не випробувано.
- Стиснення HTJ2K і зашифровані архіви не відкриваються. Похилі зрізи обертаються лише в аксіальній площині.
- Для дуже великих досліджень обмеженням може бути пам'ять пристрою. Легкий режим відкриває зрізи 512 і більше з половинною роздільністю.

### Ліцензія

Поширюється за [ліцензією GNU GPLv3](LICENSE). Декодер JPEG 2000 узято з Mozilla pdf.js (Apache 2.0); див. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Контакти та відгуки: yemlihaenestutenwork@gmail.com  
**Розробник: медичний фізик Yemliha Enes Tüten.**

<p align="right"><a href="#top">↑ Top</a></p>

---

<a id="az"></a>

## Azərbaycanca · DICOM baxıcı

**Brauzerdə işləyən DICOM baxıcı. Pulsuz və açıq mənbəli.**

Kompüter tomoqrafiyası (KT), maqnit rezonans (MR), rentgen, PET və radioterapiya (RT) DICOM fayllarını quraşdırma olmadan brauzerdə açan pulsuz, tək fayllı baxıcıdır. Fayllar heç bir serverə yüklənmir, yalnız cihazınızda emal olunur. Diaqnostik məqsəd üçün nəzərdə tutulmayıb.

**[⬇️ Endir (V.15.4.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Dəstəklənən platformalar:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge və Firefox.

> [!IMPORTANT]
> Fayllar yalnız brauzerdə emal olunur və heç bir serverə göndərilmir. Hesab, reklam və ya analitika yoxdur. İnternet yalnız proqramı açmaq və yeniləmək üçün istifadə olunur.

### Nəyi açır

| Məlumat | Proqram nə edir |
|---|---|
| **1. Görüntüləmə, rəng və sürət** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks: Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent), 1×1–6×6 grid (mm=mm), 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, live Colorbar, Gaussian/Median/Sharpen, Split-Curtain & Checkerboard fusion, GSPS (PR), Pixel Value Grid, embedded 6000,3000 DICOM Overlay, live Virtual X-Ray (DRR, Web Worker), Virtual US Probe, rotating 3D MIP, 3D DVR, dynamic MR TIC (Type I/II/III), Dixon fat fraction, WebGL2 GPU acceleration |
| **4. Nüvə Tibbi və Fizika QA** | SUV (SUVbw / SUL / SUVbsa), Deauville 1–5 score, PET/CT fusion, PERCIST 1.0 (1 cm³ SUVpeak, CMR/PMR/SMD/PMD) & TMTV/TLG, Theranostic MIRD (Lu-177 / I-131 / Y-90), 3D Voxel DVK→RTDOSE, SIRT Y-90 LDM dosimetry, Thyroid I-131 (Marinelli–Quimby & %RAIU), Dynamic PET Patlak (Ki/V0/R²) & isotope decay/Teff, Planar Dynamic NM (Renogram & gastric emptying), DaTscan (I-123) SBR & brain PET SUVr, Lung V/Q 6-zone perfusion & PPO-FEV1, Cardiac 17-segment AHA Polar Map (Bull's Eye, SSS/SRS/SDS), Hot Lab QC (Calibrator, Mo-99, HVL) & Gamma Camera NEMA / PET EARL 1–2 QC |
| **3. Radioterapiya, braxiterapiya və TPS** | On-canvas Quick Plan Switcher HUD, RTSTRUCT/RTDOSE/RTPLAN/RTRECORD import, standard DICOM RTSTRUCT (.dcm) & SEG export, pen contouring + slice interpolation, live thresholding (dual CT/PET AND/OR + auto BODY), 3D Euclidean margin / Boolean (A∪B, A∩B, A−B) / DSC-Jaccard-HD95-MSD, synchronized Plan A / B & diff (A−B) comparison, BEV & dynamic 60-pair (120-leaf) MLC player, DVH (QUANTEC, AAPM TG-101, HyTEC, Timmerman 1–3–5–8 fx, CV metric, 1-click 🎯 Dmax / ❄ Cold-spot jumps, CI RTOG/Paddick, HI ICRU 83, GI Paddick), dose summation (same & different CT, EQD2), 4D-CT (auto phases, 3-plane playback, motion tracking, 4D-MIP/AIP/MinIP), Brachytherapy (RTPLAN catheter/dwell, Fletcher template, Manchester Point A, ICRU Bladder/Rectum, AAPM TG-43 3D RTDOSE: Ir-192/Co-60/Cs-137/I-125), Organ-specific α/β 3D Voxel EQD2/BED map & biological DVH |
| **TPS (Eclipse / Monaco)** | Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, DICOM PS3.16 Annex L BodyPartExamined (0018,0015) audit & cleanup, missing MR Type 1 & CT tilt 0° repair, SliceLocation recalculation, linked RTSTRUCT relinking to new UIDs, low-RAM enterprise export (direct folder write / per-series ZIP), truncated Siemens EOF recovery |
| **Linac / CT / EPID / Tomo QA** | Linac Log Analyzer (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf — MLC leaf RMS/max error, gantry/collimator/MU tracking, RTPLAN cross-check, 2D fluence & 2%/2mm gamma, CSV), AAPM TG-142 Linac QA (Winston-Lutz 4+ angle 3D least-squares isocenter ΔX/ΔY/ΔZ, Picket Fence MLC position/FWHM, Star-Shot rays & min tangent circle), Catphan CT Physics QA (CTP486 5-ROI uniformity, CTP404 HU linearity R², oversampled radial edge ESF→LSF→FFT MTF50/MTF10), Portal Dosimetry QA (Varian EPID, CU scaling, AAPM TG-218 2D gamma, batch table, PDF/CSV), Patient QA (PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma, auto plane match & scaling, VeriSoft-like PDF), TomoTherapy TG-148 Film QA (16-bit TIFF, 4 tests, 4× loupe, RIT-like report), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density) |
| **5. Patologiya (WSI), optika və elm** | Streaming pyramid WSI (DICOM SM, BigTIFF, Aperio .svs, .ome.tif — zero-RAM File.slice(), EOT/BOT/16 MB scan, 250-tile LRU, lower-level cover, prefetch, minimap, 100K×100K+ px & 64-bit EOT), H-DAB / H&E / Masson 3×3 stain deconvolution (Ruifrok–Johnston), IHC scoring (Ki-67 %, H-Score, HER2/PD-L1), Smart Tissue Wand, serial-section WSI alignment, Fiji .roi / QuPath .geojson import-export + Fiji keyboard preset, Free Slanted-Edge MTF50 (+ diffraction limit), lateral chromatic aberration (LCA), radial lens distortion (k₁) & Debevec–Malik CRF, Focus Stacking (EDF, Web Worker) + height map (µm), 3-point plane levelling, ISO 25178/21920 roughness (Sa/Sq/Sz) & step height (A→B ± SE), Colocalization (Pearson r, Manders M1/M2, Li ICQ), Richardson–Lucy deconvolution (Web Worker), FISH/colony counting, Gel/Blot lane profile, FRAP fit, reproducible recipes (.json / Python scikit-image / ImageJ .ijm), Curve fitting (linear, quadratic, exponential, R²/RMSE/Pearson r), local Figure Duplicate & Splice Scanner (Web Worker) |
| **ECG / Video / OCT / 3D** | 12-lead DICOM Waveform (ECG / HD / EEG) + .edf/.edf+ (mm red ECG grid 12.5/25/50 mm/s, 5/10/20 mm/mV & 2-point ms/bpm/mV caliper), DICOM Video (H.264 / HEVC / MPEG-2 — frame stepping, speed, PNG capture, MPEG-2 download fallback) + BTO recovery, DICOM OCT (OPT) + Fundus (OP) synced view & µm retinal thickness caliper, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT, NRRD (.nrrd gzip), MetaImage (.mha/.mhd+.raw zlib), 3D Surface Meshes (.stl/.obj/DICOM Encapsulated STL-OBJ — orbit, wireframe/X-ray, mm/cm²/cm³), float DICOM PMAP (Float32/64 + RWV) and Key Object Selection (KO) bookmarks |
| **6. Formatlar, optik disk, məxfilik və ixrac** | Zero-RAM File.slice() disc reader: OSTA UDF 1.02–2.60 (Metadata Partition), ISO-9660, Joliet (UTF-16BE), RockRidge (NM/CL/RE/ZF zisofs), UltraISO .isz, CISO .cso, .iso.gz, .nrg and raw 2352 B CD images (.bin/.img/.mdf), UDF-Bridge auto selection, nested .iso in CD/Folder/ZIP, extensionless ("File") / preambleless / gzipped DICOM slices & /Viewer/DICOM/... allowed; ZIP, 7z, RAR, tar, tar.gz, .gz; JPEG Baseline/Extended (8/12-bit), JPEG Lossless, JPEG-LS, JPEG 2000, HTJ2K, RLE, Deflate; Full DICOM Dump (nested SQ + private), QC tag groups, longitudinal QC compare, Tag Editor (Ctrl+Shift+T) and PS3.15 Anonymizer |

### İmkanlar

#### 1. Görüntüləmə, rəng və sürət

- **Instant startup (`119 ms`) & multi-core Web Workers:** Sample CT/PET opens `17.6×` faster (`2098 ms → 119 ms`) as an instant preview and upgrades silently in a background Web Worker to full `224×224×96` CT / `144×144×80` PET. Large studies decode across multi-core `dcmPool` Workers + Zero-Copy 16-bit LE + parallel multi-frame decoding (540 MB 61-frame BTO `1.51 s → 0.44 s`).
- **Zero-scroll 7-column `More ▾` menu & `Ctrl+K` Command Palette:** All **84** tools are cleanly organized in 7 pure columns (*Viewing & 3D*, *Measurements & Tracking*, *Radiotherapy & TPS*, *Nuclear Medicine*, *Physics QC & QA*, *Pathology & Science*, *Tools & System*) with zero scrolling (`412 px` across `1024×600`–`1920×1080`). `Ctrl+K` / `⌘K` searches every tool, series and plan instantly.
- **MPR, Double-Oblique 3D & `4-Up MPR + Live 3D Cut-Open`:** Axial, coronal and sagittal views with 3-axis Double-Oblique rotation handles; **7 preset 3D looks** (*Bone, Vessels, Pulmonary Artery, Muscle, Heart, Lung, Translucent*) and live crosshair **3D Cut-Open** cross-sections; `1×1–6×6` grid (`mm=mm`), thick slab (`AIP/MIP/MinIP`), rotate/flip, magnifier and `Cine`.
- **Virtual X-Ray (`DRR`), Virtual US Probe & 3D DVR/MIP:** Real patient CT **live `DRR` (lazy Web Worker)** with AP/PA/Lat/Oblique, `SID` and bone/soft-tissue weighting; sector-fan **Virtual Ultrasound probe** with tilt/depth/TGC; rotating 3D MIP and interactive 3D DVR with RTSTRUCT/isodose overlays.
- **Color Studio, Themes, `GSPS` & `WebGL2` GPU:** 22 medical LUTs, 5 VOI curves, live side/bottom **Color/Profile drawer**, custom 2–8 stop palettes (`localStorage`), live Colorbar, Gaussian/Median/Sharpen, `GSPS (PR)`, zoomed **Pixel Value Grid**, 1-click **☀️ Light / 🌙 Dark theme**, **minimized window tray** and fallback **`WebGL2` GPU fragment shader** acceleration.

#### 2. Ölçü, izləmə və uyğunlaşdırma

- **Interactive measurements & profiles:** Ruler (mm), ellipse/rect ROI (area, mean, SD, min/max), sphere VOI (volume, `SUVmax`, `PERCIST 1 cm³ SUVpeak`, `MTV/TLG`), angle, Cobb, `RECIST 1.1`, arrow/note, spine labelling (`V`), **banded line profile** (FWHM, 20–80% penumbra, flatness + **Hann-windowed 1D FFT** `lp/mm`), dynamic MR TIC (Type I/II/III) and Dixon fat fraction.
- **`ROI W/L`, 1-click `WHO/RANO` & `Undo/Redo`:** Drag a rectangle for 2–98% **auto W/L from ROI**; click inside a lesion for automatic long + perpendicular short axis (**`WHO/RANO`**); **drag measurement endpoints** directly and step through **`Ctrl+Z` / `Ctrl+Y` `Undo/Redo` history**.
- **Findings Timeline (`J`), `Sparkline` & `Body Map` (`SHA-256`):** Longitudinal SVG chart tracking `WHO/RANO` lesion size/% change across dates with **`J` key prior-study jump**; clickable corner 4D/dynamic voxel time curve (**`Sparkline`**); interactive body silhouette pinning with **`SHA-256` fingerprinted** `.map.json` (pure-JS fallback on `file://`).
- **Auto `NMI` registration, 3D Landmark & live tumor growing:** 6-DoF CT↔MR / T1↔T2 **`NMI` rigid registration (lazy Web Worker)** without manual points; 3–4 point 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF` (rigid + 3D block-matching DIR), Split-Curtain/Checkerboard/subtraction fusion, compare studies, live drag-threshold **3D Tumor Growing** (`RTSTRUCT` export) ruler calibration, **saved Hanging Protocols**, **8 clinical calculators** (*Fleischner 2017, Lung-RADS, adrenal washout, cardiothoracic ratio, EQD2/BED, PSA density, ACR TI-RADS, Bosniak 2019*), hide patient names, and key images (`PNG`).

#### 3. Radioterapiya, braxiterapiya və TPS

- **Quick Plan HUD, `Plan A / B` & `BEV / MLC`:** On-canvas **`#planHud`** plan switcher & dose toggle; synchronized **`Plan A / B / Diff (A − B)`** viewer; **`BEV`** & dynamic **60-pair (120-leaf) `MLC`** playback; Varian/Elekta gantry scale.
- **RT Structures, Contour Ops & Auto `BODY`:** `RTSTRUCT` import (1 s hover organ label), standard **`RTSTRUCT (.dcm)` & `DICOM SEG` export**, pen contouring + interpolation, live single/dual thresholding + auto **`BODY`**, 3D Euclidean margin, **Boolean (`A∪B, A∩B, A−B`)** and **`DSC / Jaccard / HD95 / MSD`**.
- **DVH, Clinical Templates & Dose Summation:** Live curve click/drag readout; **`QUANTEC` + fraction-sensitive `AAPM TG-101 / HyTEC / Timmerman` (1/3/5/8 fx) & `CV`**, 1-click **`🎯 Dmax` / `❄ Cold (<95% Rx)`** jumps, `CI RTOG/Paddick`, `HI (ICRU 83)`, `GI Paddick`, physical/`EQD2` dose summation, `Gap` compensation & `Re-RT` calculators.
- **Brachytherapy `TG-43`, 3D `EQD2/BED` & `4D-CT`:** Worker-safe Brachytherapy `RTPLAN` catheter/dwell projection, Fletcher Tandem+Ovoid template, Point A & ICRU Bladder/Rectum doses and **`Ir-192 / Co-60 / Cs-137 / I-125` 3D `TG-43 RTDOSE`**; **organ-specific `α/β` 3D voxel `EQD2/BED`** & biological DVH; auto `4D-CT` respiratory phases (3-plane playback, 3D motion, `4D-MIP/AIP/MinIP`).
- **TPS Harmonizer (Varian Eclipse / Elekta Monaco):** `Enhanced Multi-Frame (5200,9229/9230)` splitting, mixed `IOP`/`StackID` separation, `PS3.16 Annex L BodyPartExamined (0018,0015)` audit/cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking, low-RAM direct-folder / per-series ZIP export & truncated Siemens EOF recovery.

#### 4. Nüvə Tibbi və Fizika QA

- **Nuclear Medicine & Theranostics (11 tools):** Longitudinal **`PERCIST 1.0`** & TMTV/TLG, **`SUL (SUVlbm)` & `Deauville 1–5`**, **`MIRD`** (`Lu-177 / I-131 / Y-90`), **3D Voxel `DVK → RTDOSE`**, **`SIRT Y-90 LDM`**, **Thyroid `I-131`** (`Marinelli–Quimby & %RAIU`), **Dynamic PET `Patlak`**, **Planar NM** (`Renogram` & gastric emptying), **`DaTscan SBR`** & brain `SUVr`, **Lung `V/Q`** & `PPO-FEV1` and **Cardiac 17-segment `AHA Bull's Eye`**.
- **Linac Log Analyzer (`linacLogWin`):** Varian Trajectory Log (**`.bin VOSTL`**), Dynalog (**`.dlg`**) & Elekta (**`.trf`**) — per-leaf RMS/max error, gantry/collimator/MU tracking, `RTPLAN` cross-check, **2D fluence & `2%/2mm` gamma**, time-series chart & CSV.
- **`AAPM TG-142` Linac & Catphan CT Physics QA:** **Winston-Lutz** 4+ angle 3D least-squares isocenter (`ΔX/ΔY/ΔZ`), **Picket Fence** MLC position/FWHM, **Star-Shot** min tangent circle, **Catphan CTP486** uniformity, **CTP404** HU linearity (`R²`) & oversampled radial edge `ESF→LSF→FFT` **`MTF50 / MTF10` (`lp/cm`)**.
- **Portal, Patient, Film QA & Hot Lab QC:** **Varian EPID Portal QA** (`TG-218` 2D gamma, sub-mm alignment, batch table, PDF/CSV); **PTW VeriSoft `.mcc` ↔ `RTDOSE` 3D/2D gamma**; **TomoTherapy `TG-148` Film QA** (16-bit TIFF, 4 tests, RIT-like report); Gamma Camera `NEMA` & PET `EARL 1–2`; **Hot Lab QC** (`Mo-99`, `HVL`); Phantom QC (`NEMA IEC`, 2D FFT `NPS`, `TG-220 CT SSDE`).

#### 5. Patologiya (WSI), optika və elm

- **Streaming Pyramid WSI Engine:** `DICOM SM`, `BigTIFF`, Aperio `.svs` & `.ome.tif` via zero-RAM `File.slice()` (`EOT → BOT → 16 MB` scan), multi-level pyramid, lower-level cover, 250-tile `ImageBitmap.close()` LRU, prefetch, drag cancel, minimap & HUD. Handles `108K×84K` (`9.1 GP`) and `233K×97K` (`22.7 GP` 64-bit `EOT`).
- **Pathology (`H-DAB`/IHC/`Tissue Wand`/Serial WSI) & Fiji/QuPath:** Ruifrok–Johnston 3×3 deconvolution (**`H-DAB`, `H&E`, `Masson`**), **`Ki-67 %` / `H-Score` / `HER2-PD-L1`**, **`Smart Tissue Wand`**, serial-section correlation alignment and bidirectional **Fiji `.roi` & QuPath `.geojson`** bridge (+ optional Fiji `Ctrl+M` preset).
- **Optics Calibration & Surface Metrology (`ISO 25178`):** Free **`Slanted-Edge MTF50`** (+ NA/λ diffraction limit), lateral chromatic aberration (`LCA`), radial distortion (`k₁`), `Debevec–Malik` CRF, **Focus Stacking (`EDF`, Web Worker)** + height map (`µm`), 3-point levelling, **`ISO 25178/21920`** (`Sa/Sq/Sz`) & step height (`A→B ± SE`).
- **Fluorescence, Wet-Lab, Recipes & Verification:** Colocalization (`Pearson r`, `Manders M1/M2`, `Li ICQ`), **`Richardson–Lucy` deconvolution (Web Worker)**, `FISH`/colony counting, gel/blot profile, `FRAP` fit (`τ`, `t₁/₂`), **`.json` / Python (`scikit-image`) / ImageJ (`.ijm`) recipes**, **Curve Fitting** (*linear, quadratic, exponential*, `R²/RMSE/Pearson r`) and local **Figure Duplicate & `Splice` Scanner (Web Worker)**.

#### 6. Formatlar, optik disk, məxfilik və ixrac

- **Optical Discs (`UDF/ISO`) & Extensionless Hospital CDs:** Zero-RAM `File.slice()` reader without WinRAR conversion: **OSTA `UDF 1.02–2.60`** (Metadata Partition), `ISO-9660`, `Joliet`, `RockRidge` (`zisofs`), **`.isz`**, **`.cso`**, **`.iso.gz`**, `.nrg` & raw `2352 B` CD images. Supports nested `.iso` plus extensionless (`"File"`), preambleless, gzipped slices & `/Viewer/DICOM/...` and **`DICOMDIR` CD/DVD series picker** across all buttons, plus **New Tab** (multi-patient) and **Lite mode**.
- **Broad Clinical Formats & Codecs:** `ZIP/7z/RAR/tar.gz/.gz`, `JPEG` (8/12-bit), `JPEG Lossless`, `JPEG-LS`, `JPEG 2000`, `HTJ2K`, `RLE`, `Deflate`; **12-lead `ECG/EEG` + `.edf`**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **`OCT+Fundus`**, **`NIfTI/NRRD/MHA`**, **3D Meshes (`.stl/.obj`/DICOM STL)**, **`PMAP`**, **`KO`**, **`SEG/SR/PDF/REG`** & **`6000,3000` Overlay**.
- **Tags, Anonymizer & Export:** Nested `SQ`/private dump, QC tag groups & compare, **`Ctrl+Shift+T` Tag Editor**, **`PS3.15` General Anonymizer** & research anonymizer, **`.webm/.mp4` video (`MediaRecorder`)**, animated GIF, `PNG`, printable report, CSV, JSON sessions & local **`IndexedDB`** store.
- **Privacy, Platforms, 17 Languages & User Guide:** 100% local processing, 0 uploads, 0 AI, 0 DICOMweb, 0 external libraries, 0 startup network calls + separate **Air-Gapped `connect-src 'none'`** build; `100dvh` zero-scroll desktop/mobile layout; **17 languages** (RTL Arabic/Persian) & full `V.15.1.1` **User Guide with independent left/right scrolling**.

### Real-data validation

- **Portal Dosimetry QA (Varian EPID):** 15 real `6X/6XFFF` fields across 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal) — `AAPM TG-218` 3%/2 mm pass rates **98.30–100.00%** (**0.00% diff** vs independent Python).
- **Patient QA (Tomo 3D Gamma) & Film QA (`TG-148`):** 16 real Octavius 729 cases matching VeriSoft 6.1 point counts (8 identical, 7 within 1.2 pts); TG-148 films within **±0.1 mm / 0.03–0.06 mm** vs RIT.
- **RT, Dose Sum, Brachytherapy, Linac Log & `TG-142`:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (**Δ3D ≤ 0.05 mm**), Picket Fence (**max 0.18 mm**), Star-Shot (**0.44 mm**) & Catphan (`UI 0.0 HU`, **`R² = 0.99999999`**, **`MTF50 = 3.88 lp/cm`**).
- **Huge WSI, Multi-Frame & Large MR/PET:** Real `108,071×84,441` (**`9.1 GP`**) Leica GT 450 WSI (**`433 ms`**), `233,063×97,329` (**`22.7 GP`** 64-bit `EOT`, **`128 ms`**), 69-slice `BTO`, 22-slice Enhanced MR, 10-phase `4D-CT` (3,575 slices) & 2,769-file MR (**6 s**).
- **Optical Discs (`UDF/ISO/ISZ/CSO`) & Extensionless CDs:** **`9/9`** real `hdiutil makehybrid` cases (pure UDF, ISO-9660+Joliet, hybrid UDF+ISO, UltraISO `.isz`, CISO `.cso`, `.iso.gz`, `.iso` inside ZIP, UDF inside `CD/DVD` picker, and extensionless/preambleless/gzip `"File"` slices under `/Viewer/DICOM/`) → **`6/6` slices, `0` skipped DICOMs, `0` JS errors**.
- **`V.15` Lazy Workers, Speed & UX:** 5 Web Workers (`NMI = 1.1899`, `DRR`, `EDF Sa = 14.40 µm`, `Richardson–Lucy`, `Splice`), 18 windows + quadratic fit (`R² = 1.0000`, `RMSE = 0.0000`) + `MTF50` (`0.337 cy/px`) + `Coloc` (`r = 1.0000`), **`0` JS errors**; startup **`2098 ms → 119 ms` (`17.6×`)**; zero-scroll 7-column `More ▾` (`412 px`) across **`5/5`** viewports; **`17/17`** languages User Guide with independent left/right scrolling.

### Ekran görüntüləri

| | |
|:---:|:---:|
| <img src="docs/images/rt_en.png" width="100%" alt="Üç kəsikdə RT strukturları, doza və sahə istiqamətləri"><br><sub>Üç kəsikdə RT strukturları, doza və sahə istiqamətləri</sub> | <img src="docs/images/pet_en.png" width="100%" alt="PET/KT füzyonu və kürə ölçməsi: SUVmax, MTV və TLG"><br><sub>PET/KT füzyonu və kürə ölçməsi: SUVmax, MTV və TLG</sub> |
| <img src="docs/images/rad_en.png" width="100%" alt="Radiologiya alətləri: RECIST, bucaq, Cobb və qeyd"><br><sub>Radiologiya alətləri: RECIST, bucaq, Cobb və qeyd</sub> | <img src="docs/images/dvh_en.png" width="100%" alt="İki planın DVH müqayisəsi və doza məhdudiyyətləri"><br><sub>İki planın DVH müqayisəsi və doza məhdudiyyətləri</sub> |
| <img src="docs/images/plancmp_en.png" width="100%" alt="Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer"><br><sub>Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer</sub> | <img src="docs/images/bev_en.png" width="100%" alt="BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player"><br><sub>BEV (Beam's Eye View) & dynamic 60-pair MLC leaf player</sub> |
| <img src="docs/images/grid_en.png" width="100%" alt="Bir neçə seriyanın şəbəkə düzəni"><br><sub>Bir neçə seriyanın şəbəkə düzəni</sub> | <img src="docs/images/mobile_en.png" width="48%" alt="Telefon görünüşü"><br><sub>Telefon görünüşü</sub> |

<sub>Şəkillər proqramla birlikdə yaradılmış süni test məlumatlarından götürülüb, real xəstə məlumatı göstərilmir.</sub>

### Necə başlamalı

1. Veb ünvandan birbaşa açmaq olar: https://yemlihaenestuten.github.io/dicom-viewer/
2. Və ya yuxarıdakı **Endir** keçidi ilə HTML faylını endirib brauzerdə açın. iPhone və iPad-də faylı Safari ilə açın.

### Məxfilik

Fayllar yalnız brauzerdə emal olunur və heç bir serverə göndərilmir. Hesab, reklam və ya analitika yoxdur. İnternet yalnız proqramı açmaq və yeniləmək üçün istifadə olunur.

### Məlum məhdudiyyətlər

- Diaqnostik məqsəd üçün deyil. Klinik qərar üçün təsdiqlənmiş iş stansiyası lazımdır.
- RT və sıxılma imkanları süni test məlumatları ilə yoxlanılıb, bütün istehsalçıların çıxışı ilə sınanmayıb.
- HTJ2K sıxılması və şifrəli arxivlər açılmır. Əyri kəsik yalnız aksial müstəvidə fırlanır.
- Çox böyük müayinələrdə cihazın yaddaşı məhdudiyyət ola bilər. Yüngül rejim 512 və daha böyük kəsikləri yarım təsvir dəqiqliyi ilə açır.

### Lisenziya

[GNU GPLv3 Lisenziyası](LICENSE) ilə yayımlanır. JPEG 2000 dekoderi Mozilla pdf.js layihəsindən götürülüb (Apache 2.0); ətraflı məlumat [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) faylındadır.

Əlaqə və rəy: yemlihaenestutenwork@gmail.com  
**Tibbi fizik Yemliha Enes Tüten tərəfindən hazırlanıb.**

<p align="right"><a href="#top">↑ Top</a></p>
