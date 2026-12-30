<a id="top"></a>

<div align="center">

<img src="icon-512.png" width="112" height="112" alt="DICOM Viewer icon">

# DICOM Görüntüleyici · DICOM Viewer

**Tek dosyalık, kurulumsuz, ücretsiz DICOM/WSI/EKG/3B görüntüleyici, Patoloji/Optik analiz stüdyosu ve TPS/Linac/BT/Nükleer Tıp medikal fizik QA aracı.**<br>**A single-file, zero-install, free DICOM/WSI/ECG/3D viewer, Pathology/Optics analysis suite, and TPS/Linac/CT/Nuclear Medicine physics QA platform in your browser.**

<sub>V.15.0.2 · 119 ms açılış · 0 AI · 0 harici kütüphane · %100 offline · UDF/ISO/ISZ CD · 3B Cut-Open · DRR · NMI · WHO/RANO · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · Splice · Linac Log · TG-142 · Brakiterapi TG-43 · WSI (SM/.svs) · ECG/EDF · OCT · Video</sub>

[![Download](docs/badges/download.svg?v=V.15.1.1)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html) [![Open in Browser](docs/badges/open.svg?v=V.15.1.1)](https://yemlihaenestuten.github.io/dicom-viewer/) [![Releases](docs/badges/releases.svg?v=V.15.1.1)](https://github.com/yemlihaenestuten/dicom-viewer/releases)

![languages](docs/badges/languages.svg?v=V.15.1.1) ![install](docs/badges/install.svg?v=V.15.1.1) ![privacy](docs/badges/privacy.svg?v=V.15.1.1) ![runs on](docs/badges/runs-on.svg?v=V.15.1.1) [![license](docs/badges/license.svg?v=V.15.1.1)](LICENSE)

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

**[⬇️ İndir (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Desteklenen platformlar:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge ve Firefox.

> [!IMPORTANT]
> Dosyalar yalnızca tarayıcıda işlenir, hiçbir sunucuya gönderilmez. Hesap, reklam, analiz veya dış yazı tipi çağrısı yoktur. Standart tek dosya sürümü açılışta 0 ağ çağrısı yapar; güncelleme yalnızca **Güncelle** düğmesine tıklandığında kontrol edilir. Hastane BT ve tam yalıtılmış ortamlar için tüm güncelleme kodunun çıkarıldığı ve tarayıcı düzeyinde `connect-src 'none'` ile kilitlenen **Güncellemesiz (Air-Gapped)** sürüm ayrı olarak sunulur.

### Neyi açar

| Veri | Program ne yapar |
|---|---|
| **BT, CBCT, MR, Röntgen & 3B** | 3 kesit (MPR), Çift-Eğik 3B MPR, 4'lü MPR + Canlı 3B Cut-Open (7 doku profili), 1×1–6×6 ızgara (mm=mm), 22 LUT & canlı Renk/Profil çekmecesi, GSPS, Piksel Izgarası, 6000,3000 Overlay, DRR & Sanal US, WebGL2 GPU, dinamik MR TIC / Dixon |
| **PET / BT & Nükleer Tıp (11 modül)** | SUV (SUVbw/SUL/SUVbsa), Deauville 1–5, PET/BT füzyonu, PERCIST 1.0 & TMTV/TLG, Teranostik MIRD & 3B Voksel DVK→RTDOSE, Tiroid I-131, SIRT Y-90, Dinamik Patlak, Planar Renogram, DaTscan SBR, Akciğer V/Q, Kardiyak 17-segment Bull's Eye, Sıcak Oda & NEMA/EARL 1–2 QC |
| **Radyoterapi, Brakiterapi & TPS** | Hızlı Plan HUD, RTSTRUCT/RTDOSE/RTPLAN, Plan A / B yan yana, BEV & 60 çift MLC, DVH (QUANTEC / TG-101 / HyTEC / Timmerman), 3B Marj / Boolean / DSC-HD95, Brakiterapi (TG-43 3B RTDOSE), Organ α/β 3B EQD2/BED, Eclipse/Monaco TPS Hazırlayıcı |
| **Linac / BT / Portal / Tomo / Film QA** | Linac Log (.bin VOSTL / .dlg / .trf + 2B Akı Gamma), AAPM TG-142 (Winston-Lutz 3B · Picket Fence · Star-Shot) & Catphan BT MTF, Portal QA (EPID TG-218), Hasta QA (.mcc ↔ RTDOSE 3B/2B gamma), Tomoterapi TG-148 Film QA, NEMA IEC / 2B FFT NPS / CT SSDE |
| **Patoloji (WSI), Optik & Bilim** | Akışlı WSI (DICOM SM / BigTIFF / .svs / .ome.tif), H-DAB/H&E/Masson boya ayrıştırma & IHC (Ki-67/H-Score/HER2), Smart Tissue Wand, seri WSI hizalama, Fiji .roi & QuPath .geojson, Slanted-Edge MTF50/LCA/CRF, Focus Stacking (EDF) & ISO 25178, Richardson–Lucy, kolokalizasyon, FRAP/FISH/Jel, eğri uydurma, figür kopya/splice tarayıcısı |
| **Optik Disk, Arşiv & Klinik Formatlar** | Sıfır-RAM UDF 1.02–2.60 / ISO-9660 / Joliet / RockRidge / .isz / .cso / .iso.gz CD okuyucu + uzantısız/gzip "File" DICOM, ZIP/7z/RAR/tar.gz, 12-kanal ECG/EEG + .edf, DICOM Video (H.264/HEVC/MPEG-2), OCT+Fundus, NIfTI/NRRD/MHA, STL/OBJ, PMAP, KO, SEG/SR/PDF/REG |

### Özellikler

#### 1. Görüntüleme, Renk & Hız

- **Anlık açılış & sıfır kaydırma:** Örnek BT/PET `~119 ms` açılır, arka plan Web Worker'da `224×224×96` BT / `144×144×80` PET'e yükselir; `Diğer ▾` menüsü 7 saf sütunda (ayrı *Patoloji & Bilim* sütunu) 84 aracın tamamını kaydırmasız gösterir.
- **MPR, 3B & Sanal Görüntüleme:** Çift-eğik (Double-Oblique) 3B MPR, `4'lü MPR + Canlı 3B Cut-Open` (7 doku profili), canlı sanal röntgen (`DRR`, Web Worker), sanal ultrason probu, dönen 3B MIP, 3B DVR ve `1×1–6×6` ızgara (`mm=mm`).
- **Renk, Arayüz & GPU:** 22 tıbbi LUT, 5 VOI eğrisi, canlı yan/alt renk çekmecesi, Colorbar, `Ctrl+K` Komut Paleti, tek tık Açık/Koyu tema, küçültülmüş pencere tepsisi, `GSPS (PR)`, Piksel Değer Izgarası ve yedekli `WebGL2` GPU hızlandırma.

#### 2. Ölçüm, Takip & Akıllı Hizalama

- **Etkileşimli Ölçümler:** Cetvel, profil + 1B FFT, elips/küre (`SUVpeak`/MTV/TLG), açı/Cobb, `RECIST 1.1`, **Bölgeden Otomatik W/L**, tek tık **`WHO/RANO` çift-çap**, **ölçüm ucu sürükleme + `Undo/Redo` (`Ctrl+Z/Y`)** ve **Lezyon Takip Grafiği (`J` eş nokta)**.
- **Akıllı Hizalama & 3B Büyütme:** 6-eksen **`NMI` otomatik BT↔MR (Web Worker)**, 3B Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, perde/dama füzyon, sürükleyerek canlı eşikli **3B Tümör Büyütme**, 4B `Sparkline` ve `Body Map` (`SHA-256` parmak izli `.map.json`).

#### 3. Radyoterapi, Brakiterapi & TPS

- **Plan İnceleme & Kontur:** Görüntü üstü Hızlı Plan HUD, `Plan A / B` yan yana fark kıyaslama, `BEV` & dinamik 60 çift `MLC` oynatıcı, `4D-CT` (4D-MIP/AIP/MinIP), canlı eşikleme + otomatik `BODY`, 3B marj, Boolean ve `DSC/Jaccard/HD95`.
- **Dozimetri & Biyoloji:** DVH (`QUANTEC`, `AAPM TG-101`, `HyTEC`, `Timmerman`, `CV`, `Dmax`/soğuk nokta sıçrama, CI/HI/GI), doz toplama, **Brakiterapi (`RTPLAN` Kateter + AAPM TG-43 3B `RTDOSE`)** ve **Organ bazlı `α/β` 3B Voksel `EQD2/BED`**.
- **TPS Hazırlayıcı (Eclipse / Monaco):** `Enhanced Multi-Frame` bölme, karışık yönelim ayırma, `PS3.16 Ek L` temizleme, 16-bit Explicit VR LE dönüşüm, eksik Tip 1 MR/BT tamamlama, `RTSTRUCT` yeniden bağlama ve düşük RAM klasöre/ayrı ZIP dışa aktarma.

#### 4. Nükleer Tıp, Fizik QA, Patoloji & Bilim

- **Nükleer Tıp & Fizik QA:** 11 NM/Teranostik modülü (`PERCIST`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`), **Linac Log (`.bin/.dlg/.trf`)**, **AAPM TG-142 & Catphan MTF**, Portal EPID (`TG-218`), Tomo 3B gamma (`.mcc`), Film QA (`TG-148`), NEMA/EARL/Sıcak Oda/`NPS`/`SSDE`.
- **Patoloji, Optik & Bilim (Tembel / Worker):** `H-DAB/H&E/Masson` ayrıştırma, IHC (`Ki-67 %`, `H-Score`, `HER2`), `Smart Tissue Wand`, seri WSI hizalama, Fiji `.roi` / QuPath `.geojson`, **`Slanted-Edge MTF50`/LCA/CRF**, **`EDF` Focus Stacking (Worker) & `ISO 25178`**, **`Richardson–Lucy` (Worker)**, kolokalizasyon, `FRAP/FISH`/Jel, `.json/.py/.ijm` reçete, eğri uydurma ve **Figür Kopya/`Splice` Tarayıcısı (Worker)**.

#### 5. Formatlar, Gizlilik & Dışa Aktarma

- **Evrensel Giriş & Optik Disk:** Akışlı WSI (`SM`, `.svs`, `.ome.tif`, `BigTIFF`), `UDF 1.02–2.60 / ISO-9660 / Joliet / RockRidge / .isz / .cso / .iso.gz` CD + uzantısız/gzip `"File"` DICOM, `ECG/EEG (.edf)`, Video, `OCT+Fundus`, `NIfTI/NRRD/MHA`, `STL/OBJ`, `PMAP/KO`, `6000,3000` Overlay.
- **Çıktı, Gizlilik & Dil:** `RTSTRUCT`/`SEG` indirme, Tam DICOM Dökümü & Etiket Düzenleyici (`Ctrl+Shift+T`), PS3.15 Anonimleştirici, `.webm/.mp4` video, GIF, `IndexedDB` yerel depo, oturum JSON, **17 dil + güncel Kullanım Kılavuzu** (bağımsız sol/sağ kaydırma), sıfır sunucu / Air-Gapped sürüm.

### Gerçek veriyle doğrulama

- **Portal, Tomo & Film QA:** 5 hastanın 15 gerçek Varian EPID alanında `TG-218` %98,30–%100,00 (bağımsız Python ile %0,00 fark); 16 gerçek Tomo Octavius 729 ölçümünde VeriSoft 6.1 ile birebir nokta eşleşmesi; TG-148 filmlerinde RIT ile ±0,1 mm / 0,03–0,06 mm.
- **RT, Linac Log & TG-142/Catphan:** 155 serili / 8 `RTDOSE` planlı klinik hasta, 180 kontrol noktalı VMAT ark + 8,77 MB `RTSTRUCT` geri-okuma, TrueBeam `.bin/.dlg/.trf` loglar, Winston-Lutz (Δ3B ≤ 0,05 mm), Picket Fence (maks 0,18 mm), Star-Shot (0,44 mm) ve Catphan (`R² = 0,99999999`, `MTF50 = 3,88 lp/cm`).
- **WSI, Çoklu Format & CD/DVD:** Gerçek `108K×84K` (`9,1 GP`) Leica WSI (`433 ms`), `22,7 GP` 64-bit `EOT` (`128 ms`), 69 kesit `BTO`, 2.769 dosyalık MR (`6 sn`), `9/9` gerçek `UDF / ISO-9660 / .isz / .cso / .iso.gz` & uzantısız CD testi (`0` atlanan DICOM).
- **V.15 Hız, Worker & UI Doğrulaması:** 5 tembel Web Worker (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18 pencere CDP testi (`0` JS hatası), açılış **`2098 ms → 119 ms` (`17,6×`)**, `5/5` masaüstü ekranda 7 sütun **kaydırmasız** `Diğer ▾` (`412 px`) ve `17/17` dil bağımsız kaydırmalı Kullanım Kılavuzu.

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

**[⬇️ Download (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Supported platforms:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge and Firefox.

> [!IMPORTANT]
> Files are processed only in the browser and are never sent to a server. There is no account, no advertising, no analytics, and no external font/CDN request. The standard single-file build makes **zero** network requests on startup and only checks for updates if you explicitly click **Update**. For hospital IT and air-gapped networks, a dedicated **No-Update / Air-Gapped** build is provided with all update code removed and browser-enforced `CSP connect-src 'none'`.

### What it opens

| Data | What the program does |
|---|---|
| **CT, CBCT, MR, X-Ray & 3D** | 3-plane MPR, Double-Oblique 3D MPR, 4-Up MPR + Live 3D Cut-Open (7 looks), 1×1–6×6 grid (mm=mm), 22 LUTs & live Color/Profile drawer, GSPS, Pixel Value Grid, 6000,3000 Overlay, DRR & Virtual US, WebGL2 GPU, dynamic MR TIC / Dixon |
| **PET / CT & Nuclear Medicine (11 tools)** | SUV (SUVbw/SUL/SUVbsa), Deauville 1–5, PET/CT fusion, PERCIST 1.0 & TMTV/TLG, Theranostic MIRD & 3D Voxel DVK→RTDOSE, Thyroid I-131, SIRT Y-90, Dynamic Patlak, Planar Renogram, DaTscan SBR, Lung V/Q, Cardiac 17-segment Bull's Eye, Hot Lab & NEMA/EARL 1–2 QC |
| **Radiotherapy, Brachytherapy & TPS** | Quick Plan HUD, RTSTRUCT/RTDOSE/RTPLAN, Plan A / B side-by-side, BEV & 60-pair MLC, DVH (QUANTEC / TG-101 / HyTEC / Timmerman), 3D Margin / Boolean / DSC-HD95, Brachytherapy (TG-43 3D RTDOSE), Organ-α/β 3D EQD2/BED, Eclipse/Monaco TPS Harmonizer |
| **Linac / CT / Portal / Tomo / Film QA** | Linac Log (.bin VOSTL / .dlg / .trf + 2D Fluence Gamma), AAPM TG-142 (Winston-Lutz 3D · Picket Fence · Star-Shot) & Catphan CT MTF, Portal QA (EPID TG-218), Patient QA (.mcc ↔ RTDOSE 3D/2B gamma), TomoTherapy TG-148 Film QA, NEMA IEC / 2D FFT NPS / CT SSDE |
| **Pathology (WSI), Optics & Science** | Streaming WSI (DICOM SM / BigTIFF / .svs / .ome.tif), H-DAB/H&E/Masson stain deconvolution & IHC (Ki-67/H-Score/HER2), Smart Tissue Wand, serial WSI alignment, Fiji .roi & QuPath .geojson, Slanted-Edge MTF50/LCA/CRF, Focus Stacking (EDF) & ISO 25178, Richardson–Lucy, colocalization, FRAP/FISH/Gel, curve fitting, duplicate/splice scanner |
| **Optical Discs, Archives & Clinical Formats** | Zero-RAM UDF 1.02–2.60 / ISO-9660 / Joliet / RockRidge / .isz / .cso / .iso.gz CD reader + extensionless/gzip "File" DICOM, ZIP/7z/RAR/tar.gz, 12-lead ECG/EEG + .edf, DICOM Video (H.264/HEVC/MPEG-2), OCT+Fundus, NIfTI/NRRD/MHA, STL/OBJ, PMAP, KO, SEG/SR/PDF/REG |

### Features

#### 1. Viewing, Color & Speed

- **Instant startup & zero scroll:** Sample CT/PET opens in `~119 ms` and upgrades to `224×224×96` CT / `144×144×80` PET in a background Web Worker; `More ▾` shows all 84 tools across 7 pure, zero-scroll columns (dedicated *Pathology & Science* column).
- **MPR, 3D & Virtual Imaging:** Double-Oblique 3D MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), live virtual X-ray (`DRR`, Web Worker), virtual ultrasound probe, rotating 3D MIP, 3D DVR and `1×1–6×6` grid (`mm=mm`).
- **Color, UX & GPU:** 22 medical LUTs, 5 VOI curves, live Color/Profile drawer, Colorbar, `Ctrl+K` Command Palette, 1-click Light/Dark theme, minimized window tray, `GSPS (PR)`, Pixel Value Grid and fallback `WebGL2` GPU acceleration.

#### 2. Measurements, Tracking & Smart Registration

- **Interactive Measurements:** Ruler, profile + 1D FFT, ellipse/sphere (`SUVpeak`/MTV/TLG), angle/Cobb, `RECIST 1.1`, **ROI Auto W/L**, 1-click **`WHO/RANO` bidimensional**, **draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`)** and **Findings Timeline (`J` prior jump)**.
- **Smart Registration & 3D Growing:** 6-DoF **`NMI` CT↔MR auto-registration (Web Worker)**, 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold **3D Tumor Growing**, 4D `Sparkline` and `Body Map` (`SHA-256` `.map.json`).

#### 3. Radiotherapy, Brachytherapy & TPS

- **Plan Review & Contouring:** On-canvas Quick Plan HUD, synchronized `Plan A / B` diff viewer, `BEV` & dynamic 60-pair `MLC` player, `4D-CT` (4D-MIP/AIP/MinIP), live thresholding + auto `BODY`, 3D margin, Boolean and `DSC/Jaccard/HD95`.
- **Dosimetry & Radiobiology:** DVH (`QUANTEC`, `AAPM TG-101`, `HyTEC`, `Timmerman`, `CV`, `Dmax`/cold-spot jumps, CI/HI/GI), dose summation, **Brachytherapy (`RTPLAN` Catheter + TG-43 3D `RTDOSE`)** and **Organ-`α/β` 3D Voxel `EQD2/BED`**.
- **TPS Harmonizer (Eclipse / Monaco):** `Enhanced Multi-Frame` splitting, mixed-orientation separation, `PS3.16 Annex L` cleanup, 16-bit Explicit VR LE conversion, missing Type 1 repair, `RTSTRUCT` relinking and low-RAM direct-folder/per-series ZIP export.

#### 4. Nuclear Medicine, Physics QA, Pathology & Science

- **Nuclear Medicine & Physics QA:** 11 NM/Theranostic modules (`PERCIST`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`), **Linac Log (`.bin/.dlg/.trf`)**, **AAPM TG-142 & Catphan MTF**, Portal EPID (`TG-218`), Tomo 3D gamma (`.mcc`), Film QA (`TG-148`), NEMA/EARL/Hot Lab/`NPS`/`SSDE`.
- **Pathology, Optics & Science (Lazy / Worker):** `H-DAB/H&E/Masson` deconvolution, IHC (`Ki-67 %`, `H-Score`, `HER2`), `Smart Tissue Wand`, serial WSI alignment, Fiji `.roi` / QuPath `.geojson`, **`Slanted-Edge MTF50`/LCA/CRF**, **`EDF` Focus Stacking (Worker) & `ISO 25178`**, **`Richardson–Lucy` (Worker)**, colocalization, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting and **Figure Duplicate/`Splice` Scanner (Worker)**.

#### 5. Formats, Privacy & Export

- **Universal Input & Optical Discs:** Streaming WSI (`SM`, `.svs`, `.ome.tif`, `BigTIFF`), zero-RAM `UDF 1.02–2.60 / ISO-9660 / Joliet / RockRidge / .isz / .cso / .iso.gz` CD + extensionless/gzip `"File"` DICOM, `ECG/EEG (.edf)`, Video, `OCT+Fundus`, `NIfTI/NRRD/MHA`, `STL/OBJ`, `PMAP/KO`, `6000,3000` Overlay.
- **Export, Privacy & Languages:** `RTSTRUCT`/`SEG` export, full DICOM dump & Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4` video, GIF, local `IndexedDB` store, JSON sessions, **17 languages + updated User Guide** (independent pane scrolling), zero server / Air-Gapped build.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ 下载 (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**支持的平台：** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome、Safari、Edge 和 Firefox。

> [!IMPORTANT]
> 文件仅在浏览器中处理，从不发送到服务器。没有账户、广告或数据分析。仅在打开和更新程序时使用网络。

### 可打开的数据

| 数据 | 程序功能 |
|---|---|
| **1. 影像、色彩与速度** | CT/MR/CBCT/3D · 119 ms 秒开 · 7 栏无滚动菜单 · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. 放疗、近距离与 TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. 核医学、物理 QA、病理与科学** | 11 项核医学/诊疗一体 · Linac 日志 (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | 流式 WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · Slanted-Edge MTF50 · EDF/ISO 25178 · RL · 拼接检测 |
| **5. 格式、隐私与导出** | UDF/ISO/.isz/.cso 光盘 · 无扩展名 DICOM · ECG/.edf · 视频 · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### 功能

#### 1. 影像、色彩与速度

- **CT/MR/CBCT/3D · 119 ms 秒开 · 7 栏无滚动菜单 · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. 测量、随访与自动配准

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. 放疗、近距离与 TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. 核医学、物理 QA、病理与科学

- **11 项核医学/诊疗一体 · Linac 日志 (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. 格式、隐私与导出

- **流式 WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · Slanted-Edge MTF50 · EDF/ISO 25178 · RL · 拼接检测** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **UDF/ISO/.isz/.cso 光盘 · 无扩展名 DICOM · ECG/.edf · 视频 · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ डाउनलोड (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**समर्थित प्लेटफ़ॉर्म:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge और Firefox।

> [!IMPORTANT]
> फ़ाइलें केवल ब्राउज़र में संसाधित होती हैं और किसी सर्वर पर नहीं भेजी जातीं। कोई खाता, विज्ञापन या विश्लेषण नहीं है। इंटरनेट केवल प्रोग्राम खोलने और अपडेट करने के लिए उपयोग होता है।

### क्या खोलता है

| डेटा | प्रोग्राम क्या करता है |
|---|---|
| **1. इमेजिंग, रंग और गति** | CT/MR/CBCT/3D · 119 ms स्टार्टअप · 7-कॉलम मेनू · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. रेडियोथेरेपी, ब्रैकी और TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. न्यूक्लियर मेडिसिन, QA, पैथोलॉजी व विज्ञान** | 11 NM/थेरानोस्टिक्स · Linac लॉग (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · स्प्लाइस स्कैनर |
| **5. फ़ॉर्मेट, गोपनीयता व एक्सपोर्ट** | UDF/ISO/.isz/.cso CD · एक्सटेंशन-रहित DICOM · ECG/.edf · वीडियो · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### विशेषताएँ

#### 1. इमेजिंग, रंग और गति

- **CT/MR/CBCT/3D · 119 ms स्टार्टअप · 7-कॉलम मेनू · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. माप, ट्रैकिंग और ऑटो पंजीकरण

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. रेडियोथेरेपी, ब्रैकी और TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. न्यूक्लियर मेडिसिन, QA, पैथोलॉजी व विज्ञान

- **11 NM/थेरानोस्टिक्स · Linac लॉग (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. फ़ॉर्मेट, गोपनीयता व एक्सपोर्ट

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · स्प्लाइस स्कैनर** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **UDF/ISO/.isz/.cso CD · एक्सटेंशन-रहित DICOM · ECG/.edf · वीडियो · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ Descargar (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Plataformas compatibles:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge y Firefox.

> [!IMPORTANT]
> Los archivos se procesan solo en el navegador y nunca se envían a un servidor. No hay cuenta, publicidad ni analítica. Internet solo se usa para abrir y actualizar el programa.

### Qué abre

| Datos | Qué hace el programa |
|---|---|
| **1. Visualización, color y velocidad** | TC/RM/CBCT/3D · inicio 119 ms · menú 7 columnas · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. Radioterapia, braquiterapia y TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. Medicina Nuclear, QA, patología y ciencia** | 11 módulos MN/teranóstica · Logs Linac (.bin/.dlg/.trf) · TG-142 y Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · escáner splice |
| **5. Formatos, privacidad y exportación** | CD UDF/ISO/.isz/.cso · DICOM sin extensión · ECG/.edf · video · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### Funciones

#### 1. Visualización, color y velocidad

- **TC/RM/CBCT/3D · inicio 119 ms · menú 7 columnas · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. Medición, seguimiento y registro

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. Radioterapia, braquiterapia y TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. Medicina Nuclear, QA, patología y ciencia

- **11 módulos MN/teranóstica · Logs Linac (.bin/.dlg/.trf) · TG-142 y Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. Formatos, privacidad y exportación

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · escáner splice** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **CD UDF/ISO/.isz/.cso · DICOM sin extensión · ECG/.edf · video · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ تنزيل (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**المنصات المدعومة:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome وSafari وEdge وFirefox.

> [!IMPORTANT]
> تُعالَج الملفات في المتصفح فقط ولا تُرسل إلى أي خادم. لا يوجد حساب ولا إعلانات ولا تحليلات. يُستخدم الإنترنت فقط لفتح البرنامج وتحديثه.

### ما الذي يفتحه

| البيانات | ما يفعله البرنامج |
|---|---|
| **1. العرض والألوان والسرعة** | CT/MR/CBCT/3D · بدء 119 ms · قائمة 7 أعمدة · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. العلاج الإشعاعي والكثبي وTPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. الطب النووي وQA والباثولوجيا والعلوم** | 11 وحدة طب نووي · سجلات Linac (.bin/.dlg/.trf) · TG-142 وCatphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · فاحص التكرار/القص |
| **5. الصيغ والخصوصية والتصدير** | أقراص UDF/ISO/.isz/.cso · DICOM بلا امتداد · ECG/.edf · فيديو · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### الميزات

#### 1. العرض والألوان والسرعة

- **CT/MR/CBCT/3D · بدء 119 ms · قائمة 7 أعمدة · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. القياس والمتابعة والمطابقة

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. العلاج الإشعاعي والكثبي وTPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. الطب النووي وQA والباثولوجيا والعلوم

- **11 وحدة طب نووي · سجلات Linac (.bin/.dlg/.trf) · TG-142 وCatphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. الصيغ والخصوصية والتصدير

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · فاحص التكرار/القص** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **أقراص UDF/ISO/.isz/.cso · DICOM بلا امتداد · ECG/.edf · فيديو · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ Télécharger (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Plateformes prises en charge :** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge et Firefox.

> [!IMPORTANT]
> Les fichiers sont traités uniquement dans le navigateur et ne sont jamais envoyés à un serveur. Il n'y a ni compte, ni publicité, ni statistiques. Internet sert uniquement à ouvrir et à mettre à jour le programme.

### Ce qu'elle ouvre

| Données | Ce que fait le programme |
|---|---|
| **1. Affichage, couleur et vitesse** | TDM/IRM/CBCT/3D · démarrage 119 ms · menu 7 colonnes · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. Radiothérapie, curiethérapie et TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. Médecine nucléaire, CQ, pathologie et science** | 11 modules MN/théranostique · logs Linac (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · scanner splice |
| **5. Formats, confidentialité et export** | CD UDF/ISO/.isz/.cso · DICOM sans extension · ECG/.edf · vidéo · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### Fonctionnalités

#### 1. Affichage, couleur et vitesse

- **TDM/IRM/CBCT/3D · démarrage 119 ms · menu 7 colonnes · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. Mesures, suivi et recalage

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. Radiothérapie, curiethérapie et TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. Médecine nucléaire, CQ, pathologie et science

- **11 modules MN/théranostique · logs Linac (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. Formats, confidentialité et export

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · scanner splice** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **CD UDF/ISO/.isz/.cso · DICOM sans extension · ECG/.edf · vidéo · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ Baixar (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Plataformas compatíveis:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge e Firefox.

> [!IMPORTANT]
> Os arquivos são processados apenas no navegador e nunca são enviados a um servidor. Não há conta, publicidade nem análise de dados. A internet é usada apenas para abrir e atualizar o programa.

### O que abre

| Dados | O que o programa faz |
|---|---|
| **1. Visualização, cor e velocidade** | TC/RM/CBCT/3D · abertura 119 ms · menu 7 colunas · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. Radioterapia, braquiterapia e TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. Medicina Nuclear, QA, patologia e ciência** | 11 módulos MN/teranóstica · logs Linac (.bin/.dlg/.trf) · TG-142 e Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · scanner splice |
| **5. Formatos, privacidade e exportação** | CD UDF/ISO/.isz/.cso · DICOM sem extensão · ECG/.edf · vídeo · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### Recursos

#### 1. Visualização, cor e velocidade

- **TC/RM/CBCT/3D · abertura 119 ms · menu 7 colunas · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. Medição, seguimento e registro

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. Radioterapia, braquiterapia e TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. Medicina Nuclear, QA, patologia e ciência

- **11 módulos MN/teranóstica · logs Linac (.bin/.dlg/.trf) · TG-142 e Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. Formatos, privacidade e exportação

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · scanner splice** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **CD UDF/ISO/.isz/.cso · DICOM sem extensão · ECG/.edf · vídeo · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ Скачать (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Поддерживаемые платформы:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge и Firefox.

> [!IMPORTANT]
> Файлы обрабатываются только в браузере и никогда не отправляются на сервер. Нет учётной записи, рекламы и аналитики. Интернет нужен только для открытия и обновления программы.

### Что открывает

| Данные | Что делает программа |
|---|---|
| **1. Просмотр, цвет и скорость** | КТ/МРТ/CBCT/3D · старт 119 ms · меню 7 колонок · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. Лучевая терапия, брахитерапия и TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. Ядерная медицина, QA, патология и наука** | 11 модулей ЯМ · логи Linac (.bin/.dlg/.trf) · TG-142 и Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · сканер склеек |
| **5. Форматы, приватность и экспорт** | CD UDF/ISO/.isz/.cso · DICOM без расширения · ЭКГ/.edf · видео · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### Возможности

#### 1. Просмотр, цвет и скорость

- **КТ/МРТ/CBCT/3D · старт 119 ms · меню 7 колонок · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. Измерения, динамика и регистрация

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. Лучевая терапия, брахитерапия и TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. Ядерная медицина, QA, патология и наука

- **11 модулей ЯМ · логи Linac (.bin/.dlg/.trf) · TG-142 и Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. Форматы, приватность и экспорт

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · сканер склеек** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **CD UDF/ISO/.isz/.cso · DICOM без расширения · ЭКГ/.edf · видео · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ Herunterladen (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Unterstützte Plattformen:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge und Firefox.

> [!IMPORTANT]
> Die Dateien werden ausschließlich im Browser verarbeitet und nie an einen Server gesendet. Es gibt kein Konto, keine Werbung und keine Analyse. Das Internet wird nur zum Öffnen und Aktualisieren des Programms benötigt.

### Was er öffnet

| Daten | Was das Programm leistet |
|---|---|
| **1. Ansicht, Farbe & Geschwindigkeit** | CT/MRT/CBCT/3D · 119 ms Start · 7-Spalten-Menü · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. Strahlentherapie, Brachytherapie & TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. Nuklearmedizin, QA, Pathologie & Wissenschaft** | 11 NM/Theranostik-Tools · Linac-Logs (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · Splice-Scanner |
| **5. Formate, Datenschutz & Export** | CD UDF/ISO/.isz/.cso · DICOM ohne Endung · EKG/.edf · Video · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### Funktionen

#### 1. Ansicht, Farbe & Geschwindigkeit

- **CT/MRT/CBCT/3D · 119 ms Start · 7-Spalten-Menü · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. Messung, Verlauf & Registrierung

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. Strahlentherapie, Brachytherapie & TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. Nuklearmedizin, QA, Pathologie & Wissenschaft

- **11 NM/Theranostik-Tools · Linac-Logs (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. Formate, Datenschutz & Export

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · Splice-Scanner** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **CD UDF/ISO/.isz/.cso · DICOM ohne Endung · EKG/.edf · Video · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ ダウンロード (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**対応環境：** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome、Safari、Edge、Firefox。

> [!IMPORTANT]
> ファイルはブラウザ内でのみ処理され、サーバーには送信されません。アカウント、広告、解析はありません。インターネットはプログラムを開くときと更新するときだけ使います。

### 開けるデータ

| データ | プログラムの機能 |
|---|---|
| **1. 表示・カラー・高速起動** | CT/MR/CBCT/3D · 119 ms 起動 · 7 列メニュー · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. 放射線治療・小線源・TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. 核医学・物理 QA・病理・科学** | 核医学/セラノスティクス 11 機能 · Linac ログ (.bin/.dlg/.trf) · TG-142＆Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · スプライス検出 |
| **5. 形式・プライバシー・出力** | UDF/ISO/.isz/.cso CD · 拡張子なし DICOM · ECG/.edf · 動画 · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### 機能

#### 1. 表示・カラー・高速起動

- **CT/MR/CBCT/3D · 119 ms 起動 · 7 列メニュー · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. 計測・経過追跡・位置合わせ

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. 放射線治療・小線源・TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. 核医学・物理 QA・病理・科学

- **核医学/セラノスティクス 11 機能 · Linac ログ (.bin/.dlg/.trf) · TG-142＆Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. 形式・プライバシー・出力

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · スプライス検出** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **UDF/ISO/.isz/.cso CD · 拡張子なし DICOM · ECG/.edf · 動画 · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ دانلود (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**سکوهای پشتیبانی‌شده:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome، Safari، Edge و Firefox.

> [!IMPORTANT]
> فایل‌ها فقط در مرورگر پردازش می‌شوند و هرگز به سرور فرستاده نمی‌شوند. حساب کاربری، تبلیغ یا تحلیل داده وجود ندارد. اینترنت فقط برای باز کردن و به‌روزرسانی برنامه به کار می‌رود.

### چه چیزی را باز می‌کند

| داده | کار برنامه |
|---|---|
| **1. نمایش، رنگ و سرعت** | CT/MR/CBCT/3D · شروع 119 ms · منوی 7 ستونه · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. رادیوتراپی، براکی‌تراپی و TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. پزشکی هسته‌ای، QA، پاتولوژی و علم** | 11 ابزار پزشکی هسته‌ای · لاگ Linac (.bin/.dlg/.trf) · TG-142 و Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · اسکنر تکرار/برش |
| **5. فرمت‌ها، حریم خصوصی و خروجی** | دیسک UDF/ISO/.isz/.cso · DICOM بدون پسوند · ECG/.edf · ویدئو · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### قابلیت‌ها

#### 1. نمایش، رنگ و سرعت

- **CT/MR/CBCT/3D · شروع 119 ms · منوی 7 ستونه · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. اندازه‌گیری، پیگیری و هم‌ثبتی

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. رادیوتراپی، براکی‌تراپی و TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. پزشکی هسته‌ای، QA، پاتولوژی و علم

- **11 ابزار پزشکی هسته‌ای · لاگ Linac (.bin/.dlg/.trf) · TG-142 و Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. فرمت‌ها، حریم خصوصی و خروجی

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · اسکنر تکرار/برش** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **دیسک UDF/ISO/.isz/.cso · DICOM بدون پسوند · ECG/.edf · ویدئو · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ 다운로드 (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**지원 플랫폼:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge, Firefox.

> [!IMPORTANT]
> 파일은 브라우저에서만 처리되며 서버로 전송되지 않습니다. 계정, 광고, 분석이 없습니다. 인터넷은 프로그램을 열고 업데이트할 때만 사용합니다.

### 여는 데이터

| 데이터 | 프로그램 기능 |
|---|---|
| **1. 보기, 컬러 및 속도** | CT/MR/CBCT/3D · 119 ms 시작 · 7열 메뉴 · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. 방사선치료, 근접치료 및 TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. 핵의학, 물리 QA, 병리 및 과학** | 핵의학 11개 도구 · Linac 로그 (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · 스플라이스 스캐너 |
| **5. 포맷, 개인정보 및 내보내기** | UDF/ISO/.isz/.cso CD · 확장자 없는 DICOM · ECG/.edf · 영상 · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### 기능

#### 1. 보기, 컬러 및 속도

- **CT/MR/CBCT/3D · 119 ms 시작 · 7열 메뉴 · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. 측정, 추적 및 정합

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. 방사선치료, 근접치료 및 TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. 핵의학, 물리 QA, 병리 및 과학

- **핵의학 11개 도구 · Linac 로그 (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. 포맷, 개인정보 및 내보내기

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · 스플라이스 스캐너** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **UDF/ISO/.isz/.cso CD · 확장자 없는 DICOM · ECG/.edf · 영상 · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ Scarica (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Piattaforme supportate:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge e Firefox.

> [!IMPORTANT]
> I file vengono elaborati solo nel browser e non vengono mai inviati a un server. Non ci sono account, pubblicità né analisi. Internet serve solo per aprire e aggiornare il programma.

### Cosa apre

| Dati | Cosa fa il programma |
|---|---|
| **1. Visualizzazione, colore e velocità** | TC/RM/CBCT/3D · avvio 119 ms · menu 7 colonne · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. Radioterapia, brachiterapia e TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. Medicina Nucleare, QA, patologia e scienza** | 11 moduli MN · log Linac (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · scanner splice |
| **5. Formati, privacy ed export** | CD UDF/ISO/.isz/.cso · DICOM senza estensione · ECG/.edf · video · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### Funzionalità

#### 1. Visualizzazione, colore e velocità

- **TC/RM/CBCT/3D · avvio 119 ms · menu 7 colonne · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. Misure, follow-up e registrazione

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. Radioterapia, brachiterapia e TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. Medicina Nucleare, QA, patologia e scienza

- **11 moduli MN · log Linac (.bin/.dlg/.trf) · TG-142 & Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. Formati, privacy ed export

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · scanner splice** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **CD UDF/ISO/.isz/.cso · DICOM senza estensione · ECG/.edf · video · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ Pobierz (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Obsługiwane platformy:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge i Firefox.

> [!IMPORTANT]
> Pliki są przetwarzane wyłącznie w przeglądarce i nigdy nie są wysyłane na serwer. Nie ma konta, reklam ani analityki. Internet służy tylko do otwarcia i aktualizacji programu.

### Co otwiera

| Dane | Co robi program |
|---|---|
| **1. Podgląd, kolory i szybkość** | TK/MR/CBCT/3D · start 119 ms · menu 7 kolumn · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. Radioterapia, brachyterapia i TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. Medycyna nuklearna, QA, patologia i nauka** | 11 narzędzi MN · logi Linac (.bin/.dlg/.trf) · TG-142 i Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · skaner splice |
| **5. Formaty, prywatność i eksport** | CD UDF/ISO/.isz/.cso · DICOM bez rozszerzenia · EKG/.edf · wideo · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### Funkcje

#### 1. Podgląd, kolory i szybkość

- **TK/MR/CBCT/3D · start 119 ms · menu 7 kolumn · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. Pomiary, śledzenie i rejestracja

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. Radioterapia, brachyterapia i TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. Medycyna nuklearna, QA, patologia i nauka

- **11 narzędzi MN · logi Linac (.bin/.dlg/.trf) · TG-142 i Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. Formaty, prywatność i eksport

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · skaner splice** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **CD UDF/ISO/.isz/.cso · DICOM bez rozszerzenia · EKG/.edf · wideo · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ Завантажити (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Підтримувані платформи:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge і Firefox.

> [!IMPORTANT]
> Файли обробляються лише в браузері й ніколи не надсилаються на сервер. Немає облікового запису, реклами чи аналітики. Інтернет потрібен лише для відкриття й оновлення програми.

### Що відкриває

| Дані | Що робить програма |
|---|---|
| **1. Перегляд, колір і швидкість** | КТ/МРТ/CBCT/3D · старт 119 ms · меню 7 колонок · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. Променева терапія, брахітерапія та TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. Ядерна медицина, QA, патологія і наука** | 11 інструментів ЯМ · логи Linac (.bin/.dlg/.trf) · TG-142 і Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · сканер склейок |
| **5. Формати, приватність і експорт** | CD UDF/ISO/.isz/.cso · DICOM без розширення · ЕКГ/.edf · відео · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### Можливості

#### 1. Перегляд, колір і швидкість

- **КТ/МРТ/CBCT/3D · старт 119 ms · меню 7 колонок · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. Вимірювання, динаміка та реєстрація

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. Променева терапія, брахітерапія та TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. Ядерна медицина, QA, патологія і наука

- **11 інструментів ЯМ · логи Linac (.bin/.dlg/.trf) · TG-142 і Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. Формати, приватність і експорт

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · сканер склейок** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **CD UDF/ISO/.isz/.cso · DICOM без розширення · ЕКГ/.edf · відео · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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

**[⬇️ Endir (V.15.1.1 HTML)](https://github.com/yemlihaenestuten/dicom-viewer/releases/latest/download/DICOM_Goruntuleyici.html)**  ·  **[🌐 Web](https://yemlihaenestuten.github.io/dicom-viewer/)**  ·  **[📦 Releases](https://github.com/yemlihaenestuten/dicom-viewer/releases)**

**Dəstəklənən platformalar:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge və Firefox.

> [!IMPORTANT]
> Fayllar yalnız brauzerdə emal olunur və heç bir serverə göndərilmir. Hesab, reklam və ya analitika yoxdur. İnternet yalnız proqramı açmaq və yeniləmək üçün istifadə olunur.

### Nəyi açır

| Məlumat | Proqram nə edir |
|---|---|
| **1. Görüntüləmə, rəng və sürət** | KT/MRT/CBCT/3D · 119 ms açılış · 7 sütun menyu · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo |
| **3. Radioterapiya, braxiterapiya və TPS** | RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS |
| **4. Nüvə Tibbi, QA, patologiya və elm** | 11 NT modulu · Linac loqları (.bin/.dlg/.trf) · TG-142 və Catphan MTF · EPID/Tomo/Film QA |
| **WSI · Pathology · Optics** | WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · splice skaneri |
| **5. Formatlar, məxfilik və ixrac** | CD UDF/ISO/.isz/.cso · uzantısız DICOM · EKQ/.edf · video · OCT · NRRD/MHA · STL/OBJ · IndexedDB |

### İmkanlar

#### 1. Görüntüləmə, rəng və sürət

- **KT/MRT/CBCT/3D · 119 ms açılış · 7 sütun menyu · 3D Cut-Open · DRR · NMI · WHO/RANO · Undo/Redo** · 22 LUT · `Ctrl+K` · WebGL2 · GSPS · `6000,3000` Overlay.
- **MPR / 3D:** Double-Oblique MPR, `4-Up MPR + Live 3D Cut-Open` (7 looks), `DRR` (Worker), Virtual US, 3D MIP/DVR, `1×1–6×6` (`mm=mm`).

#### 2. Ölçü, izləmə və uyğunlaşdırma

- **ROI / Tracking:** ROI Auto W/L, `WHO/RANO`, draggable endpoints + `Undo/Redo` (`Ctrl+Z/Y`), Findings Timeline (`J`), 4D `Sparkline`, `Body Map` + `SHA-256`.
- **Registration:** 6-DoF `NMI` CT↔MR (Worker), 3D Landmark (`Kabsch/SVD`), `DICOM REG/DVF`, Split-Curtain/Checkerboard fusion, live drag-threshold 3D tumor growing.

#### 3. Radioterapiya, braxiterapiya və TPS

- **RTSTRUCT/RTDOSE/RTPLAN · TG-43 · 3D EQD2/BED · Plan A / B · BEV/MLC · Eclipse/Monaco TPS** · Quick Plan HUD · QUANTEC / TG-101 / HyTEC / Timmerman · 3D Margin / Boolean / DSC-HD95 · 4D-CT.

#### 4. Nüvə Tibbi, QA, patologiya və elm

- **11 NT modulu · Linac loqları (.bin/.dlg/.trf) · TG-142 və Catphan MTF · EPID/Tomo/Film QA** · `PERCIST 1.0`, `SUL/Deauville`, `MIRD`, `DVK`, `SIRT Y-90`, `I-131`, `Patlak`, `Renogram`, `DaTscan`, `V/Q`, `Bull's Eye`, NEMA/EARL/Hot Lab/`NPS`/`SSDE`.

#### 5. Formatlar, məxfilik və ixrac

- **WSI (SM/.svs) · H-DAB/IHC · Fiji/QuPath · MTF50 · EDF/ISO 25178 · RL · splice skaneri** · `Ki-67/H-Score/HER2`, `Smart Tissue Wand`, serial WSI, LCA/CRF, `FRAP/FISH`/Gel, `.json/.py/.ijm` recipes, curve fitting.
- **CD UDF/ISO/.isz/.cso · uzantısız DICOM · EKQ/.edf · video · OCT · NRRD/MHA · STL/OBJ · IndexedDB** · `RTSTRUCT/SEG`, Tag Editor (`Ctrl+Shift+T`), PS3.15 Anonymizer, `.webm/.mp4`/GIF, 17 languages & updated User Guide, zero upload / Air-Gapped.

### Real-data validation

- **Portal, Tomo & Film QA:** 15 real Varian EPID fields across 5 patients (`TG-218` 98.30–100.00%, 0.00% diff vs independent Python); 16 real Tomo Octavius 729 cases matching VeriSoft 6.1 point counts; TG-148 films within ±0.1 mm / 0.03–0.06 mm vs RIT.
- **RT, Linac Log & TG-142/Catphan:** 155-series / 8-`RTDOSE` clinical patient, 180-CP VMAT arc + 8.77 MB `RTSTRUCT` roundtrip, TrueBeam `.bin/.dlg/.trf` logs, Winston-Lutz (Δ3D ≤ 0.05 mm), Picket Fence (max 0.18 mm), Star-Shot (0.44 mm) and Catphan (`R² = 0.99999999`, `MTF50 = 3.88 lp/cm`).
- **WSI, Multi-Format & CD/DVD:** Real `108K×84K` (`9.1 GP`) Leica WSI (`433 ms`), `22.7 GP` 64-bit `EOT` (`128 ms`), 69-slice `BTO`, 2,769-file MR (`6 s`), `9/9` real `UDF / ISO-9660 / .isz / .cso / .iso.gz` & extensionless CD cases (`0` skipped DICOMs).
- **V.15 Speed, Workers & UX:** 5 lazy Web Workers (`NMI`, `DRR`, `EDF`, `RL`, `Splice`) + 18-window CDP suite (`0` JS errors), startup **`2098 ms → 119 ms` (`17.6×`)**, zero-scroll 7-column `More ▾` (`412 px`) across 5 desktop viewports and 17-language User Guide with independent scrolling.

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
