# -*- coding: utf-8 -*-
# README.md üretir (17 dil). Kullanım: python3 tools/make_readme.py <yayın adresi> [sürüm]
# © 2026 Medikal Fizik Uzmanı Yemliha Enes Tüten · DICOM GÖRÜNTÜLEYİCİ · GNU GPLv3
import sys,os
url=sys.argv[1] if len(sys.argv)>1 else 'https://yemlihaenestuten.github.io/dicom-viewer/'
VER=sys.argv[2] if len(sys.argv)>2 else 'V.9'
MAIL='yemlihaenestutenwork@gmail.com'
DL=url.rstrip('/')+'/indir.html'
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
order=['tr','en','zh','hi','es','ar','fr','pt','ru','de','ja','fa','ko','it','pl','uk','az']
RTL={'ar','fa'}
# alanlar: name, title, dl(İndir), intro, works, h_open, open, h_feat, feats, h_shots, caps(rt,pet,grid,dvh,mobile), h_lic, lic, contact, by
L={}
L['tr']=dict(name='Türkçe',title='DICOM Görüntüleyici',dl='İndir',
intro='Bilgisayarlı tomografi (BT), manyetik rezonans (MR), röntgen, PET ve radyoterapi (RT) DICOM dosyalarını tarayıcıda açan, kurulum gerektirmeyen, tek dosyalık ve ücretsiz bir görüntüleyicidir. Dosyalar hiçbir sunucuya yüklenmez, yalnızca cihazınızda işlenir. Tanı amaçlı değildir.',
works='**Desteklenen platformlar:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge ve Firefox.',
h_open='Nasıl açılır',open=['Web adresinden doğrudan açılabilir: {url}','Ya da yukarıdaki **İndir** bağlantısıyla HTML dosyası indirilip tarayıcıda açılabilir. iPhone ve iPad\'de dosya Safari ile açılmalıdır.'],
h_feat='Özellikler',feats=[
'BT, MR, röntgen, PET, RT DICOM, Enhanced Multi-Frame (5200,9229/9230) ve NIfTI-1 (.nii / .nii.gz) dosyaları. ZIP, 7z, RAR, tar.gz ve klasör yükleme. Sıkıştırılmış JPEG, JPEG-LS, JPEG 2000 ve kesilmiş Siemens EOF kurtarma',
'Aksiyel, koronal ve sagittal kesitler bir arada (MPR). 1×1\'den 6×6\'ya ızgara düzeni (aynı fiziksel ölçek mm=mm), küçük resimli seri paneli ve kayıtlı ekran düzenleri (Hanging Protocols)',
'22 tıbbi renk haritası, 5 VOI LUT eğrisi, canlı yan/alt renk çekmecesi, canlı Colorbar, ekran katmanı Gauss/Medyan/Netlik, perde (Split-Curtain) ve dama tahtası füzyon modları',
'Cetvel, işaret, elips ve küre ölçümü (ortalama, standart sapma, en düşük, en yüksek, alan, hacim, 1 cm³ PERCIST SUVpeak, TMTV/TLG)',
'Radyoloji & Nükleer Tıp araçları: döndürme/aynalama, açı/Cobb, RECIST 1.1, PERCIST 1.0, Dinamik PET Patlak (Ki/V0) & Bozunma/Teff, SIRT Y-90 LDM dozimetri (3B RTDOSE), Fantom QC (NEMA IEC, 2B FFT NPS, CT SSDE)',
'Diğer menüsü: BT/CBCT/MR/PET pencere kısayolları (1–6), 3B Landmark rijit hizalama (Kabsch), çıkarma, kalibrasyon, anahtar görüntü, önceki tetkikle karşılaştırma, hesaplayıcılar (Gap, Re-RT EQD2, Fleischner, Lung-RADS, TI-RADS, Bosniak), anonim DICOM (ZIP) ve hareketli GIF dışa aktarma',
'PET/BT füzyonu, elle/3B hizalama, tam DICOM dökümü (SQ + private), özel QC etiket grupları ve boylamsal QC karşılaştırma',
'RT yapı (RTSTRUCT) okuma & standart .dcm dışa aktarma, TPS İçin Hazırla (Varian Eclipse & Elekta Monaco 16-bit Explicit VR LE + RTSTRUCT yeniden bağlama + düşük RAM klasöre/ayrı ZIP yazma), RTDOSE, RTPLAN + BEV & dinamik MLC oynatıcı, 4D-CT ve Portal/Tomo/Film QA',
'Kalemle kontur çizimi, ara değerleme, canlı eşikleme (BT/PET ikili + otomatik BODY), 3B marj, Boolean (A∪B/A∩B/A−B) ve DSC/HD95/MSD kontur karşılaştırma',
'DVH (QUANTEC + fraksiyona duyarlı AAPM TG-101/HyTEC/Timmerman şablonları, CV metriği, tek tıkla Dmax/Coldspot sıçrama), Plan A|B yan yana senkron kıyaslama ve doz toplama (fiziksel/EQD2)',
'Varian ve Elekta açı skalası',
'PNG olarak kaydetme, yazdırılabilir rapor, hasta adını gizleme, etiket ve DVH tablosunu CSV olarak kopyalama',
'İlk açılıştan sonra internetsiz çalışma, arka plan ağ sorgusu olmadan isteğe bağlı tıklayınca güncelleme ve %100 ağsız (güncellemesiz / Air-Gapped) ayrı sürüm',
'17 dilde arayüz. Arapça ve Farsçada sağdan sola yerleşim'],
h_shots='Ekran görüntüleri',caps=['RT yapılar, doz ve alan yönleri üç kesitte','PET/BT füzyonu ve küre ölçümü: SUVmaks, MTV ve TLG','Birden çok serinin ızgara düzeni','İki planın DVH karşılaştırması ve doz kısıtları','Telefon görünümü'],
h_lic='Lisans',lic='[GNU GPLv3 Lisansı](LICENSE) ile yayımlanmıştır. JPEG 2000 çözücüsü Mozilla pdf.js projesinden alınmıştır (Apache 2.0), ayrıntılar [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) dosyasındadır.',
contact='İletişim ve geri bildirim: {mail}',by='Medikal Fizik Uzmanı Yemliha Enes Tüten tarafından geliştirilmiştir.')
L['en']=dict(name='English',title='DICOM Viewer',dl='Download',
intro='A free, single-file viewer that opens computed tomography (CT), magnetic resonance (MR), X-ray, PET and radiotherapy (RT) DICOM files in the browser without installation. Files are never uploaded to a server and are processed only on your device. Not intended for diagnostic use.',
works='**Supported platforms:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge and Firefox.',
h_open='Getting started',open=['Open it directly from the web address: {url}','Alternatively, download the HTML file with the **Download** link above and open it in a browser. On iPhone and iPad, open the file with Safari.'],
h_feat='Features',feats=[
'CT, MR, X-ray, PET, RT DICOM, Enhanced Multi-Frame (5200,9229/9230) and NIfTI-1 (.nii / .nii.gz) files. Loading from ZIP, 7z, RAR, tar.gz and folders. Compressed JPEG, JPEG-LS, JPEG 2000 and truncated Siemens EOF recovery',
'Axial, coronal and sagittal planes together (MPR). Grid layouts from 1×1 to 6×6 (same physical scale mm=mm), thumbnail series panel and saved Hanging Protocols',
'22 medical LUTs, 5 VOI LUT tone curves, live side/bottom Color Profile drawer, live Colorbar, display-layer Gaussian/Median/Clarity, Split-Curtain & Checkerboard fusion modes',
'Ruler, markers, ellipse and sphere measurements (mean, SD, min, max, area, volume, 1 cm³ PERCIST SUVpeak, TMTV/TLG)',
'Radiology & Nuclear Medicine: rotate/flip, angle/Cobb, RECIST 1.1, PERCIST 1.0, Dynamic PET Patlak (Ki/V0) & Isotope Decay/Teff, SIRT Y-90 LDM dosimetry (3D RTDOSE), Physics QC (NEMA IEC, 2D FFT NPS, CT SSDE)',
'More menu: CT/CBCT/MR/PET window shortcuts (1–6), 3D Landmark rigid registration (Kabsch), subtraction, calibration, key images, prior comparison, calculators (Gap, Re-RT EQD2, Fleischner, Lung-RADS, TI-RADS, Bosniak), anonymised DICOM (ZIP) and pure-JS Animated GIF export',
'PET/CT fusion, manual/3D alignment, full DICOM dump (nested SQ + private tags), custom QC tag groups and longitudinal QC tag comparison',
'RT structure (RTSTRUCT) display & standard .dcm export, Prepare for TPS (Varian Eclipse & Elekta Monaco 16-bit Explicit VR LE + RTSTRUCT relinking + low-RAM folder/per-series ZIP), RTDOSE, RTPLAN + BEV & dynamic MLC leaf player, 4D-CT and Portal/Tomo/Film QA',
'Pen contouring, slice interpolation, live thresholding (dual CT/PET + auto BODY), 3D margin, Boolean (A∪B/A∩B/A−B) and DSC/HD95/MSD contour comparison',
'DVH (QUANTEC + fraction-aware AAPM TG-101/HyTEC/Timmerman templates, CV metric, one-click Dmax/Coldspot 3D jump), synchronized Plan A|B side-by-side comparison and dose summation (physical/EQD2)',
'Varian and Elekta angle scales',
'PNG export, printable report, hiding of patient names, copying tags and DVH tables as CSV',
'Works offline after the first visit, updates itself and can be added to the phone home screen',
'Interface in 17 languages, with right-to-left layout for Arabic and Persian'],
h_shots='Screenshots',caps=['RT structures, dose and beam directions in three planes','PET/CT fusion with sphere measurement: SUVmax, MTV and TLG','Grid layout with several series','DVH comparison of two plans and dose constraints','Phone layout'],
h_lic='License',lic='Released under the [GNU GPLv3 License](LICENSE). The JPEG 2000 decoder is taken from Mozilla pdf.js (Apache 2.0); see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).',
contact='Contact and feedback: {mail}',by='Developed by Medical Physicist Yemliha Enes Tüten.')
L['zh']=dict(name='中文',title='DICOM 查看器',dl='下载',
intro='一款免费的单文件查看器，无需安装即可在浏览器中打开 CT、MR、X 射线、PET 和放射治疗（RT）DICOM 文件。文件不会上传到任何服务器，仅在您的设备上处理。不用于诊断。',
works='**支持的平台：** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome、Safari、Edge 和 Firefox。',
h_open='使用方法',open=['可直接通过网址打开：{url}','也可以通过上方的**下载**链接下载 HTML 文件并在浏览器中打开。在 iPhone 和 iPad 上请使用 Safari 打开该文件。'],
h_feat='功能',feats=[
'CT、MR、X 射线、PET 和 RT DICOM 文件。支持 ZIP、7z、RAR、tar.gz 和文件夹加载。支持 JPEG、JPEG-LS 和 JPEG 2000 压缩图像',
'轴位、冠状位和矢状位同时显示（MPR）。1×1 至 6×6 网格布局及带缩略图的序列面板',
'预设窗宽窗位、缩放、平移、反色、定位线、层面同步、电影播放和厚层（平均、MIP、MinIP）',
'标尺、标记、椭圆和球体测量（平均值、标准差、最小值、最大值、面积、体积）',
'放射学工具：旋转和翻转、角度与 Cobb 角、RECIST 病灶随访、箭头注释、放大镜、一键病灶体积（3D 区域生长）、斜位层面',
'更多菜单：CT 窗口快捷键、减影图像、校准、关键图像、与既往检查比较、计算器（Fleischner、Lung-RADS、肾上腺廓清、心胸比）、匿名 DICOM 导出、脊柱编号和区域直方图',
'PET/CT 融合及手动配准。SUV（SUVbw）、SUVmax、MTV 和 TLG',
'RT 结构（RTSTRUCT）轮廓，RT 剂量（RTDOSE）以彩色或等剂量线显示，RT 计划（RTPLAN）信息及射野方向',
'画笔勾画轮廓、层间插值和体积计算',
'DVH（Dmin、Dmean、Dmax、D98、D95、D50、D2、V95%、V100%）。两个计划的比较及剂量差值图。QUANTEC 剂量限值的绿/红评估',
'Varian 和 Elekta 角度刻度',
'导出 PNG、可打印报告、隐藏患者姓名、以 CSV 复制标签和 DVH 表',
'首次访问后可离线使用，自动更新，可添加到手机主屏幕',
'17 种界面语言，阿拉伯语和波斯语采用从右到左布局'],
h_shots='屏幕截图',caps=['三个平面中的 RT 结构、剂量和射野方向','PET/CT 融合与球体测量：SUVmax、MTV 和 TLG','多个序列的网格布局','两个计划的 DVH 比较与剂量限值','手机界面'],
h_lic='许可证',lic='本程序依据 [GNU GPLv3 许可证](LICENSE) 发布。JPEG 2000 解码器来自 Mozilla pdf.js（Apache 2.0），详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。',
contact='联系与反馈：{mail}',by='由医学物理师 Yemliha Enes Tüten 开发。')
L['hi']=dict(name='हिन्दी',title='DICOM व्यूअर',dl='डाउनलोड',
intro='एक निःशुल्क, एकल-फ़ाइल व्यूअर जो बिना इंस्टॉलेशन के ब्राउज़र में CT, MR, एक्स-रे, PET और रेडियोथेरेपी (RT) DICOM फ़ाइलें खोलता है। फ़ाइलें किसी सर्वर पर अपलोड नहीं होतीं और केवल आपके डिवाइस पर संसाधित होती हैं। यह निदान के लिए नहीं है।',
works='**समर्थित प्लेटफ़ॉर्म:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge और Firefox।',
h_open='शुरुआत कैसे करें',open=['वेब पते से सीधे खोलें: {url}','या ऊपर दिए **डाउनलोड** लिंक से HTML फ़ाइल डाउनलोड करके ब्राउज़र में खोलें। iPhone और iPad पर फ़ाइल को Safari से खोलें।'],
h_feat='विशेषताएँ',feats=[
'CT, MR, एक्स-रे, PET और RT DICOM फ़ाइलें। ZIP, 7z, RAR, tar.gz और फ़ोल्डर से लोडिंग। संपीड़ित JPEG, JPEG-LS और JPEG 2000 छवियाँ',
'अक्षीय, कोरोनल और सैजिटल तल एक साथ (MPR)। 1×1 से 6×6 तक ग्रिड लेआउट और थंबनेल सहित सीरीज़ पैनल',
'विंडो प्रीसेट, ज़ूम, पैन, इनवर्ट, लोकलाइज़र रेखाएँ, स्लाइस सिंक, सिने और मोटी स्लाइस (औसत, MIP, MinIP)',
'रूलर, चिह्न, दीर्घवृत्त और गोला माप (औसत, मानक विचलन, न्यूनतम, अधिकतम, क्षेत्रफल, आयतन)',
'रेडियोलॉजी उपकरण: घुमाना और पलटना, कोण और कॉब कोण, RECIST घाव अनुवर्तन, तीर नोट, आवर्धक, एक क्लिक में घाव आयतन (3D क्षेत्र वृद्धि), तिरछी स्लाइस',
'अधिक मेनू: CT विंडो शॉर्टकट, घटाव छवि, अंशांकन, मुख्य छवियाँ, पिछले अध्ययन से तुलना, कैलकुलेटर (Fleischner, Lung-RADS, अधिवृक्क वॉशआउट, कार्डियोथोरेसिक अनुपात), अनाम DICOM निर्यात, मेरुदंड क्रमांकन और क्षेत्र हिस्टोग्राम',
'मैनुअल संरेखण के साथ PET/CT फ़्यूज़न। SUV (SUVbw), SUVmax, MTV और TLG',
'RT संरचना (RTSTRUCT) कंटूर, RT डोज़ (RTDOSE) रंगीन या आइसोडोज़ रेखाओं के रूप में, RT प्लान (RTPLAN) विवरण और बीम दिशाएँ',
'पेन से कंटूरिंग, स्लाइसों के बीच इंटरपोलेशन और आयतन गणना',
'DVH (Dmin, Dmean, Dmax, D98, D95, D50, D2, V95%, V100%)। दो प्लानों की तुलना और डोज़ अंतर मानचित्र। QUANTEC डोज़ सीमाओं का हरा/लाल मूल्यांकन',
'Varian और Elekta कोण स्केल',
'PNG निर्यात, प्रिंट योग्य रिपोर्ट, रोगी के नाम छिपाना, टैग और DVH तालिका को CSV के रूप में कॉपी करना',
'पहली बार खोलने के बाद ऑफ़लाइन काम करता है, स्वयं अपडेट होता है और फ़ोन की होम स्क्रीन पर जोड़ा जा सकता है',
'17 भाषाओं में इंटरफ़ेस, अरबी और फ़ारसी के लिए दाएँ से बाएँ लेआउट'],
h_shots='स्क्रीनशॉट',caps=['तीन तलों में RT संरचनाएँ, डोज़ और बीम दिशाएँ','PET/CT फ़्यूज़न और गोला माप: SUVmax, MTV और TLG','कई सीरीज़ का ग्रिड लेआउट','दो प्लानों की DVH तुलना और डोज़ सीमाएँ','फ़ोन लेआउट'],
h_lic='लाइसेंस',lic='[GNU GPLv3 लाइसेंस](LICENSE) के अंतर्गत जारी। JPEG 2000 डिकोडर Mozilla pdf.js (Apache 2.0) से लिया गया है; विवरण [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) में है।',
contact='संपर्क और सुझाव: {mail}',by='चिकित्सा भौतिकविद् Yemliha Enes Tüten द्वारा विकसित।')
L['es']=dict(name='Español',title='Visor DICOM',dl='Descargar',
intro='Visor gratuito de un solo archivo que abre en el navegador, sin instalación, archivos DICOM de tomografía computarizada (TC), resonancia magnética (RM), rayos X, PET y radioterapia (RT). Los archivos no se suben a ningún servidor y se procesan únicamente en su dispositivo. No está destinado a uso diagnóstico.',
works='**Plataformas compatibles:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge y Firefox.',
h_open='Cómo empezar',open=['Puede abrirse directamente desde la dirección web: {url}','También puede descargar el archivo HTML con el enlace **Descargar** de arriba y abrirlo en un navegador. En iPhone y iPad, abra el archivo con Safari.'],
h_feat='Funciones',feats=[
'Archivos DICOM de TC, RM, rayos X, PET y RT. Carga desde ZIP, 7z, RAR, tar.gz y carpetas. Imágenes comprimidas JPEG, JPEG-LS y JPEG 2000',
'Planos axial, coronal y sagital a la vez (MPR). Cuadrículas de 1×1 a 6×6 y panel de series con miniaturas',
'Ajustes de ventana predefinidos, zoom, desplazamiento, inversión, líneas localizadoras, sincronización de cortes, cine y corte grueso (Promedio, MIP, MinIP)',
'Regla, marcadores y mediciones con elipse y esfera (media, desviación estándar, mínimo, máximo, área, volumen)',
'Herramientas de radiología: giro y volteo, ángulo y ángulo de Cobb, seguimiento de lesiones con RECIST, flechas con notas, lupa, volumen de lesión con un clic (crecimiento de región 3D), cortes oblicuos',
'Menú Más: atajos de ventana de TC, imagen de sustracción, calibración, imágenes clave, comparación con estudio previo, calculadoras (Fleischner, Lung-RADS, lavado suprarrenal, índice cardiotorácico), exportación de DICOM anonimizado, numeración de la columna e histogramas de región',
'Fusión PET/TC con alineación manual. SUV (SUVbw), SUVmáx, MTV y TLG',
'Contornos de estructuras de RT (RTSTRUCT), dosis de RT (RTDOSE) en color o con isodosis, datos del plan de RT (RTPLAN) y direcciones de los haces',
'Contorneo con lápiz, interpolación entre cortes y cálculo de volumen',
'HDV (Dmín, Dmedia, Dmáx, D98, D95, D50, D2, V95%, V100%). Comparación de dos planes con mapa de diferencias de dosis. Evaluación en verde/rojo de las restricciones de dosis de QUANTEC',
'Escalas de ángulos Varian y Elekta',
'Exportación a PNG, informe imprimible, ocultación de nombres de pacientes y copia de etiquetas y tablas HDV en CSV',
'Funciona sin conexión tras la primera visita, se actualiza solo y puede añadirse a la pantalla de inicio del teléfono',
'Interfaz en 17 idiomas, con disposición de derecha a izquierda para árabe y persa'],
h_shots='Capturas de pantalla',caps=['Estructuras de RT, dosis y direcciones de los haces en tres planos','Fusión PET/TC con medición en esfera: SUVmáx, MTV y TLG','Cuadrícula con varias series','Comparación de HDV de dos planes y restricciones de dosis','Vista en el teléfono'],
h_lic='Licencia',lic='Publicado bajo la [Licencia GNU GPLv3](LICENSE). El decodificador JPEG 2000 procede de Mozilla pdf.js (Apache 2.0); consulte [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).',
contact='Contacto y comentarios: {mail}',by='Desarrollado por el físico médico Yemliha Enes Tüten.')
L['ar']=dict(name='العربية',title='عارض DICOM',dl='تنزيل',
intro='عارض مجاني في ملف واحد يفتح ملفات DICOM للتصوير المقطعي المحوسب (CT) والرنين المغناطيسي (MR) والأشعة السينية وPET والعلاج الإشعاعي (RT) في المتصفح دون تثبيت. لا تُرفع الملفات إلى أي خادم، بل تُعالَج على جهازك فقط. غير مخصص للاستخدام التشخيصي.',
works='**المنصات المدعومة:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome وSafari وEdge وFirefox.',
h_open='طريقة البدء',open=['يمكن فتحه مباشرة من عنوان الويب: {url}','أو نزّل ملف HTML من رابط **تنزيل** أعلاه وافتحه في المتصفح. على iPhone وiPad افتح الملف باستخدام Safari.'],
h_feat='الميزات',feats=[
'ملفات DICOM للتصوير المقطعي والرنين المغناطيسي والأشعة السينية وPET والعلاج الإشعاعي. التحميل من ZIP و7z وRAR وtar.gz والمجلدات. صور مضغوطة بصيغ JPEG وJPEG-LS وJPEG 2000',
'المستويات المحوري والإكليلي والسهمي معًا (MPR). تخطيطات شبكية من 1×1 إلى 6×6 ولوحة سلاسل بصور مصغّرة',
'إعدادات نافذة جاهزة، تكبير، تحريك، عكس، خطوط تحديد الموضع، مزامنة المقاطع، عرض متتابع ومقطع سميك (متوسط، MIP، MinIP)',
'مسطرة وعلامات وقياس بالقطع الناقص والكرة (المتوسط، الانحراف المعياري، الأدنى، الأعلى، المساحة، الحجم)',
'أدوات الأشعة: التدوير والقلب، الزاوية وزاوية كوب، متابعة الآفات بـ RECIST، أسهم مع ملاحظات، مكبّر، حجم الآفة بنقرة واحدة (نمو منطقة ثلاثي الأبعاد)، مقاطع مائلة',
'قائمة المزيد: اختصارات نافذة CT، صورة الطرح، المعايرة، الصور الرئيسية، المقارنة بدراسة سابقة، الحاسبات (Fleischner وLung-RADS وغسيل الكظر والنسبة القلبية الصدرية)، تصدير DICOM مجهول الهوية، ترقيم العمود الفقري ومخططات توزيع المنطقة',
'دمج PET/CT مع محاذاة يدوية. SUV (SUVbw) وSUVmax وMTV وTLG',
'محيطات بنى العلاج الإشعاعي (RTSTRUCT)، جرعة العلاج الإشعاعي (RTDOSE) ملونة أو بخطوط تساوي الجرعة، بيانات خطة العلاج (RTPLAN) واتجاهات الحزم',
'رسم المحيطات بالقلم، والاستيفاء بين المقاطع، وحساب الحجم',
'DVH (Dmin وDmean وDmax وD98 وD95 وD50 وD2 وV95% وV100%). مقارنة خطتين مع خريطة فرق الجرعة. تقييم قيود الجرعة لـ QUANTEC بالأخضر والأحمر',
'مقياسا الزاوية Varian وElekta',
'الحفظ بصيغة PNG، تقرير قابل للطباعة، إخفاء أسماء المرضى، نسخ الوسوم وجداول DVH بصيغة CSV',
'يعمل دون اتصال بعد الزيارة الأولى، ويحدّث نفسه، ويمكن إضافته إلى الشاشة الرئيسية للهاتف',
'واجهة بـ 17 لغة، مع تخطيط من اليمين إلى اليسار للعربية والفارسية'],
h_shots='لقطات الشاشة',caps=['بنى العلاج الإشعاعي والجرعة واتجاهات الحزم في ثلاثة مستويات','دمج PET/CT مع قياس الكرة: SUVmax وMTV وTLG','تخطيط شبكي لعدة سلاسل','مقارنة DVH لخطتين وقيود الجرعة','واجهة الهاتف'],
h_lic='الترخيص',lic='منشور بموجب [ترخيص GNU GPLv3](LICENSE). مفكك ترميز JPEG 2000 مأخوذ من Mozilla pdf.js (Apache 2.0)؛ انظر [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).',
contact='للتواصل والملاحظات: {mail}',by='من تطوير الفيزيائي الطبي Yemliha Enes Tüten.')
L['fr']=dict(name='Français',title='Visionneuse DICOM',dl='Télécharger',
intro='Visionneuse gratuite en un seul fichier qui ouvre dans le navigateur, sans installation, les fichiers DICOM de tomodensitométrie (TDM), d\'IRM, de radiographie, de TEP et de radiothérapie (RT). Les fichiers ne sont envoyés à aucun serveur et sont traités uniquement sur votre appareil. Non destinée à un usage diagnostique.',
works='**Plateformes prises en charge :** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge et Firefox.',
h_open='Prise en main',open=['Ouverture directe depuis l\'adresse web : {url}','Vous pouvez aussi télécharger le fichier HTML avec le lien **Télécharger** ci-dessus et l\'ouvrir dans un navigateur. Sur iPhone et iPad, ouvrez le fichier avec Safari.'],
h_feat='Fonctionnalités',feats=[
'Fichiers DICOM de TDM, IRM, radiographie, TEP et RT. Chargement depuis ZIP, 7z, RAR, tar.gz et dossiers. Images compressées JPEG, JPEG-LS et JPEG 2000',
'Plans axial, coronal et sagittal simultanés (MPR). Grilles de 1×1 à 6×6 et panneau des séries avec miniatures',
'Préréglages de fenêtre, zoom, déplacement, inversion, lignes de repérage, synchronisation des coupes, ciné et coupe épaisse (Moyenne, MIP, MinIP)',
'Règle, repères et mesures par ellipse et sphère (moyenne, écart type, minimum, maximum, surface, volume)',
'Outils de radiologie : rotation et retournement, angle et angle de Cobb, suivi des lésions RECIST, flèches annotées, loupe, volume lésionnel en un clic (croissance de région 3D), coupes obliques',
'Menu Plus : raccourcis de fenêtre TDM, image de soustraction, étalonnage, images clés, comparaison avec un examen antérieur, calculateurs (Fleischner, Lung-RADS, lavage surrénalien, index cardiothoracique), export DICOM anonymisé, numérotation du rachis et histogrammes de région',
'Fusion TEP/TDM avec recalage manuel. SUV (SUVbw), SUVmax, MTV et TLG',
'Contours des structures de RT (RTSTRUCT), dose de RT (RTDOSE) en couleur ou en isodoses, données du plan de RT (RTPLAN) et directions des faisceaux',
'Contourage au crayon, interpolation entre les coupes et calcul du volume',
'HDV (Dmin, Dmoy, Dmax, D98, D95, D50, D2, V95%, V100%). Comparaison de deux plans avec carte des différences de dose. Évaluation vert/rouge des contraintes de dose QUANTEC',
'Échelles d\'angles Varian et Elekta',
'Export PNG, rapport imprimable, masquage des noms des patients, copie des balises et des tableaux HDV au format CSV',
'Fonctionne hors ligne après la première visite, se met à jour automatiquement et peut être ajoutée à l\'écran d\'accueil du téléphone',
'Interface en 17 langues, avec mise en page de droite à gauche pour l\'arabe et le persan'],
h_shots='Captures d\'écran',caps=['Structures de RT, dose et directions des faisceaux dans les trois plans','Fusion TEP/TDM et mesure dans une sphère : SUVmax, MTV et TLG','Grille avec plusieurs séries','Comparaison des HDV de deux plans et contraintes de dose','Affichage sur téléphone'],
h_lic='Licence',lic='Publié sous [licence GNU GPLv3](LICENSE). Le décodeur JPEG 2000 provient de Mozilla pdf.js (Apache 2.0) ; voir [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).',
contact='Contact et commentaires : {mail}',by='Développé par le physicien médical Yemliha Enes Tüten.')
L['pt']=dict(name='Português',title='Visualizador DICOM',dl='Baixar',
intro='Visualizador gratuito em um único arquivo que abre no navegador, sem instalação, arquivos DICOM de tomografia computadorizada (TC), ressonância magnética (RM), raios X, PET e radioterapia (RT). Os arquivos não são enviados a nenhum servidor e são processados apenas no seu dispositivo. Não se destina a uso diagnóstico.',
works='**Plataformas compatíveis:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge e Firefox.',
h_open='Como começar',open=['Abra diretamente pelo endereço web: {url}','Ou baixe o arquivo HTML pelo link **Baixar** acima e abra-o em um navegador. No iPhone e no iPad, abra o arquivo com o Safari.'],
h_feat='Recursos',feats=[
'Arquivos DICOM de TC, RM, raios X, PET e RT. Carregamento de ZIP, 7z, RAR, tar.gz e pastas. Imagens comprimidas JPEG, JPEG-LS e JPEG 2000',
'Planos axial, coronal e sagital ao mesmo tempo (MPR). Grades de 1×1 a 6×6 e painel de séries com miniaturas',
'Predefinições de janela, zoom, deslocamento, inversão, linhas localizadoras, sincronização de cortes, cine e corte espesso (Média, MIP, MinIP)',
'Régua, marcadores e medições com elipse e esfera (média, desvio padrão, mínimo, máximo, área, volume)',
'Ferramentas de radiologia: rotação e espelhamento, ângulo e ângulo de Cobb, acompanhamento de lesões RECIST, setas com notas, lupa, volume da lesão com um clique (crescimento de região 3D), cortes oblíquos',
'Menu Mais: atalhos de janela de TC, imagem de subtração, calibração, imagens-chave, comparação com exame anterior, calculadoras (Fleischner, Lung-RADS, washout adrenal, índice cardiotorácico), exportação de DICOM anonimizado, numeração da coluna e histogramas de região',
'Fusão PET/TC com alinhamento manual. SUV (SUVbw), SUVmáx, MTV e TLG',
'Contornos de estruturas de RT (RTSTRUCT), dose de RT (RTDOSE) em cores ou isodoses, dados do plano de RT (RTPLAN) e direções dos campos',
'Contorno com caneta, interpolação entre cortes e cálculo de volume',
'HDV (Dmín, Dmédia, Dmáx, D98, D95, D50, D2, V95%, V100%). Comparação de dois planos com mapa de diferença de dose. Avaliação em verde/vermelho das restrições de dose do QUANTEC',
'Escalas de ângulo Varian e Elekta',
'Exportação em PNG, relatório para impressão, ocultação de nomes de pacientes e cópia de tags e tabelas HDV em CSV',
'Funciona offline após o primeiro acesso, atualiza-se sozinho e pode ser adicionado à tela inicial do telefone',
'Interface em 17 idiomas, com layout da direita para a esquerda em árabe e persa'],
h_shots='Capturas de tela',caps=['Estruturas de RT, dose e direções dos campos em três planos','Fusão PET/TC com medição em esfera: SUVmáx, MTV e TLG','Grade com várias séries','Comparação de HDV de dois planos e restrições de dose','Layout no telefone'],
h_lic='Licença',lic='Distribuído sob a [Licença GNU GPLv3](LICENSE). O decodificador JPEG 2000 vem do Mozilla pdf.js (Apache 2.0); consulte [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).',
contact='Contato e sugestões: {mail}',by='Desenvolvido pelo físico médico Yemliha Enes Tüten.')
L['ru']=dict(name='Русский',title='DICOM-просмотрщик',dl='Скачать',
intro='Бесплатный просмотрщик в одном файле, который открывает в браузере без установки DICOM-файлы КТ, МРТ, рентгенографии, ПЭТ и лучевой терапии (RT). Файлы не загружаются на сервер и обрабатываются только на вашем устройстве. Не предназначен для диагностики.',
works='**Поддерживаемые платформы:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge и Firefox.',
h_open='Начало работы',open=['Откройте программу по веб-адресу: {url}','Либо скачайте HTML-файл по ссылке **Скачать** выше и откройте его в браузере. На iPhone и iPad открывайте файл в Safari.'],
h_feat='Возможности',feats=[
'DICOM-файлы КТ, МРТ, рентгенографии, ПЭТ и RT. Загрузка из ZIP, 7z, RAR, tar.gz и папок. Сжатые изображения JPEG, JPEG-LS и JPEG 2000',
'Аксиальная, корональная и сагиттальная плоскости одновременно (MPR). Сетки от 1×1 до 6×6 и панель серий с миниатюрами',
'Готовые настройки окна, масштаб, сдвиг, инверсия, линии локализации, синхронизация срезов, кино-режим и толстый срез (Среднее, MIP, MinIP)',
'Линейка, метки, измерения эллипсом и сферой (среднее, стандартное отклонение, минимум, максимум, площадь, объём)',
'Инструменты для радиологии: поворот и отражение, угол и угол Кобба, наблюдение очагов по RECIST, стрелки с заметками, лупа, объём очага одним щелчком (3D-наращивание области), наклонные срезы',
'Меню «Ещё»: клавиши окон КТ, вычитание, калибровка, ключевые изображения, сравнение с предыдущим исследованием, калькуляторы (Fleischner, Lung-RADS, вымывание надпочечника, кардиоторакальный индекс), экспорт анонимного DICOM, нумерация позвоночника и гистограммы областей',
'Совмещение ПЭТ/КТ с ручным выравниванием. SUV (SUVbw), SUVmax, MTV и TLG',
'Контуры RT-структур (RTSTRUCT), доза (RTDOSE) в цвете или изодозами, данные RT-плана (RTPLAN) и направления пучков',
'Оконтуривание карандашом, интерполяция между срезами и расчёт объёма',
'DVH (Dmin, Dmean, Dmax, D98, D95, D50, D2, V95%, V100%). Сравнение двух планов с картой разности доз. Оценка дозовых ограничений QUANTEC зелёным и красным',
'Шкалы углов Varian и Elekta',
'Сохранение в PNG, печатный отчёт, скрытие имён пациентов, копирование тегов и таблиц DVH в CSV',
'Работает без интернета после первого открытия, обновляется самостоятельно и добавляется на главный экран телефона',
'Интерфейс на 17 языках, для арабского и персидского — справа налево'],
h_shots='Снимки экрана',caps=['RT-структуры, доза и направления пучков в трёх плоскостях','Совмещение ПЭТ/КТ и измерение сферой: SUVmax, MTV и TLG','Сетка с несколькими сериями','Сравнение DVH двух планов и дозовые ограничения','Вид на телефоне'],
h_lic='Лицензия',lic='Распространяется по [лицензии GNU GPLv3](LICENSE). Декодер JPEG 2000 взят из Mozilla pdf.js (Apache 2.0); см. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).',
contact='Контакты и отзывы: {mail}',by='Разработал медицинский физик Yemliha Enes Tüten.')
L['de']=dict(name='Deutsch',title='DICOM-Betrachter',dl='Herunterladen',
intro='Ein kostenloser Betrachter in einer einzigen Datei, der DICOM-Dateien aus Computertomographie (CT), Magnetresonanztomographie (MR), Röntgen, PET und Strahlentherapie (RT) ohne Installation im Browser öffnet. Die Dateien werden auf keinen Server hochgeladen und ausschließlich auf Ihrem Gerät verarbeitet. Nicht für diagnostische Zwecke bestimmt.',
works='**Unterstützte Plattformen:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge und Firefox.',
h_open='Erste Schritte',open=['Direkt über die Webadresse öffnen: {url}','Alternativ die HTML-Datei über den Link **Herunterladen** oben laden und im Browser öffnen. Auf iPhone und iPad die Datei mit Safari öffnen.'],
h_feat='Funktionen',feats=[
'DICOM-Dateien aus CT, MR, Röntgen, PET und RT. Laden aus ZIP, 7z, RAR, tar.gz und Ordnern. Komprimierte JPEG-, JPEG-LS- und JPEG-2000-Bilder',
'Axiale, koronale und sagittale Ebene gleichzeitig (MPR). Rasteransichten von 1×1 bis 6×6 und Serienleiste mit Vorschaubildern',
'Fenstervorgaben, Zoom, Verschieben, Invertieren, Lokalisierungslinien, Schichtsynchronisation, Cine und Schichtdicke (Mittelwert, MIP, MinIP)',
'Lineal, Markierungen sowie Ellipsen- und Kugelmessung (Mittelwert, Standardabweichung, Minimum, Maximum, Fläche, Volumen)',
'Radiologie-Werkzeuge: Drehen und Spiegeln, Winkel und Cobb-Winkel, RECIST-Läsionsverlauf, Pfeile mit Notizen, Lupe, Läsionsvolumen per Klick (3D-Regionenwachstum), Schrägschichten',
'Menü Weitere: CT-Fenstertasten, Subtraktionsbild, Kalibrierung, Schlüsselbilder, Vergleich mit Voruntersuchung, Rechner (Fleischner, Lung-RADS, Nebennieren-Washout, kardiothorakaler Quotient), Export als anonymisiertes DICOM, Wirbelsäulen-Nummerierung und Regionshistogramme',
'PET/CT-Fusion mit manueller Ausrichtung. SUV (SUVbw), SUVmax, MTV und TLG',
'Konturen von RT-Strukturen (RTSTRUCT), RT-Dosis (RTDOSE) farbig oder als Isodosen, Angaben zum RT-Plan (RTPLAN) und Feldrichtungen',
'Konturieren mit dem Stift, Interpolation zwischen Schichten und Volumenberechnung',
'DVH (Dmin, Dmittel, Dmax, D98, D95, D50, D2, V95%, V100%). Vergleich zweier Pläne mit Dosisdifferenzkarte. Grün/rot-Bewertung der QUANTEC-Dosisvorgaben',
'Winkelskalen nach Varian und Elekta',
'PNG-Export, druckbarer Bericht, Ausblenden von Patientennamen, Kopieren von Tags und DVH-Tabellen als CSV',
'Funktioniert nach dem ersten Aufruf offline, aktualisiert sich selbst und lässt sich zum Startbildschirm des Telefons hinzufügen',
'Oberfläche in 17 Sprachen, Rechts-nach-links-Layout für Arabisch und Persisch'],
h_shots='Bildschirmfotos',caps=['RT-Strukturen, Dosis und Feldrichtungen in drei Ebenen','PET/CT-Fusion mit Kugelmessung: SUVmax, MTV und TLG','Rasteransicht mit mehreren Serien','DVH-Vergleich zweier Pläne und Dosisvorgaben','Ansicht auf dem Telefon'],
h_lic='Lizenz',lic='Veröffentlicht unter der [GNU GPLv3-Lizenz](LICENSE). Der JPEG-2000-Decoder stammt aus Mozilla pdf.js (Apache 2.0); siehe [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).',
contact='Kontakt und Rückmeldungen: {mail}',by='Entwickelt von Medizinphysiker Yemliha Enes Tüten.')
L['ja']=dict(name='日本語',title='DICOM ビューア',dl='ダウンロード',
intro='CT、MR、X 線、PET、放射線治療（RT）の DICOM ファイルを、インストール不要でブラウザで開ける無料の単一ファイル型ビューアです。ファイルはサーバーにアップロードされず、お使いの端末内でのみ処理されます。診断目的には使用できません。',
works='**対応環境：** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome、Safari、Edge、Firefox。',
h_open='使い始め方',open=['Web アドレスから直接開けます：{url}','または上の**ダウンロード**リンクから HTML ファイルを保存し、ブラウザで開いてください。iPhone と iPad では Safari で開いてください。'],
h_feat='機能',feats=[
'CT、MR、X 線、PET、RT の DICOM ファイル。ZIP、7z、RAR、tar.gz、フォルダからの読み込み。JPEG、JPEG-LS、JPEG 2000 の圧縮画像',
'アキシャル、コロナル、サジタルの同時表示（MPR）。1×1 から 6×6 のグリッド表示とサムネイル付きシリーズパネル',
'ウィンドウプリセット、拡大、移動、反転、ローカライザー線、スライス同期、シネ、スラブ（平均、MIP、MinIP）',
'定規、マーカー、楕円と球による計測（平均、標準偏差、最小、最大、面積、体積）',
'放射線科ツール：回転と反転、角度と Cobb 角、RECIST による病変の経過観察、矢印メモ、ルーペ、ワンクリックの病変体積（3D 領域拡張）、斜位断面',
'その他メニュー：CT ウィンドウのショートカット、サブトラクション画像、較正、キー画像、前回検査との比較、計算ツール（Fleischner、Lung-RADS、副腎ウォッシュアウト、心胸郭比）、匿名化 DICOM のエクスポート、脊椎の番号付け、領域ヒストグラム',
'手動位置合わせ付き PET/CT フュージョン。SUV（SUVbw）、SUVmax、MTV、TLG',
'RT 構造（RTSTRUCT）の輪郭、RT 線量（RTDOSE）のカラー表示または等線量曲線、RT プラン（RTPLAN）の情報とビーム方向',
'ペンによる輪郭作成、スライス間補間、体積計算',
'DVH（Dmin、Dmean、Dmax、D98、D95、D50、D2、V95%、V100%）。線量差分マップによる 2 プランの比較。QUANTEC 線量制約の緑/赤評価',
'Varian と Elekta の角度スケール',
'PNG 保存、印刷用レポート、患者名の非表示、タグと DVH 表の CSV コピー',
'初回表示後はオフラインで動作し、自動で更新され、スマートフォンのホーム画面に追加できます',
'17 言語のインターフェース。アラビア語とペルシア語は右から左のレイアウト'],
h_shots='スクリーンショット',caps=['3 断面での RT 構造、線量、ビーム方向','PET/CT フュージョンと球計測：SUVmax、MTV、TLG','複数シリーズのグリッド表示','2 プランの DVH 比較と線量制約','スマートフォン表示'],
h_lic='ライセンス',lic='[GNU GPLv3 ライセンス](LICENSE)で公開されています。JPEG 2000 デコーダーは Mozilla pdf.js（Apache 2.0）に由来します。詳細は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) をご覧ください。',
contact='お問い合わせ・ご意見：{mail}',by='医学物理士 Yemliha Enes Tüten が開発しました。')
L['fa']=dict(name='فارسی',title='نمایشگر DICOM',dl='دانلود',
intro='نمایشگری رایگان و تک‌فایلی که فایل‌های DICOM سی‌تی اسکن (CT)، تصویربرداری تشدید مغناطیسی (MR)، رادیوگرافی، PET و پرتودرمانی (RT) را بدون نصب در مرورگر باز می‌کند. فایل‌ها به هیچ سروری بارگذاری نمی‌شوند و فقط روی دستگاه شما پردازش می‌شوند. برای استفاده تشخیصی در نظر گرفته نشده است.',
works='**سکوهای پشتیبانی‌شده:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome، Safari، Edge و Firefox.',
h_open='شروع کار',open=['مستقیم از نشانی وب باز کنید: {url}','یا فایل HTML را با پیوند **دانلود** بالا دریافت کنید و در مرورگر باز کنید. در iPhone و iPad فایل را با Safari باز کنید.'],
h_feat='قابلیت‌ها',feats=[
'فایل‌های DICOM سی‌تی، MR، رادیوگرافی، PET و پرتودرمانی. بارگذاری از ZIP، 7z، RAR، tar.gz و پوشه. تصاویر فشرده JPEG، JPEG-LS و JPEG 2000',
'نماهای محوری، کرونال و ساژیتال به‌طور هم‌زمان (MPR). چیدمان شبکه‌ای از ۱×۱ تا ۶×۶ و پنل سری‌ها با تصاویر کوچک',
'تنظیمات آماده پنجره، بزرگ‌نمایی، جابه‌جایی، وارونه‌سازی، خطوط مکان‌یاب، همگام‌سازی برش‌ها، پخش پیاپی و برش ضخیم (میانگین، MIP، MinIP)',
'خط‌کش، نشانه‌گذاری و اندازه‌گیری با بیضی و کره (میانگین، انحراف معیار، کمینه، بیشینه، مساحت، حجم)',
'ابزارهای رادیولوژی: چرخش و قرینه، زاویه و زاویه کاب، پیگیری ضایعه با RECIST، پیکان با یادداشت، ذره\u200cبین، حجم ضایعه با یک کلیک (رشد ناحیه سه\u200cبعدی)، برش مایل',
'منوی بیشتر: میان\u200cبرهای پنجره سی\u200cتی، تصویر تفریقی، کالیبراسیون، تصاویر کلیدی، مقایسه با بررسی قبلی، محاسبه\u200cگرها (Fleischner، Lung-RADS، شست\u200cوشوی آدرنال، نسبت قلبی\u200cقفسه\u200cای)، خروجی DICOM بی\u200cنام، شماره\u200cگذاری ستون فقرات و هیستوگرام ناحیه',
'هم‌جوشی PET/CT با هم‌ترازی دستی. SUV (SUVbw)، SUVmax، MTV و TLG',
'کانتورهای ساختارهای پرتودرمانی (RTSTRUCT)، دوز پرتودرمانی (RTDOSE) به‌صورت رنگی یا خطوط هم‌دوز، اطلاعات طرح درمان (RTPLAN) و جهت میدان‌ها',
'کانتورگذاری با قلم، درون‌یابی میان برش‌ها و محاسبه حجم',
'DVH (Dmin، Dmean، Dmax، D98، D95، D50، D2، V95%، V100%). مقایسه دو طرح با نقشه تفاوت دوز. ارزیابی سبز/قرمز محدودیت‌های دوز QUANTEC',
'مقیاس‌های زاویه Varian و Elekta',
'ذخیره PNG، گزارش قابل چاپ، پنهان کردن نام بیماران، کپی تگ‌ها و جدول‌های DVH به‌صورت CSV',
'پس از نخستین بازدید بدون اینترنت کار می‌کند، خودکار به‌روز می‌شود و به صفحه اصلی تلفن افزودنی است',
'رابط کاربری به ۱۷ زبان، با چیدمان راست‌به‌چپ برای عربی و فارسی'],
h_shots='تصاویر صفحه',caps=['ساختارهای پرتودرمانی، دوز و جهت میدان‌ها در سه نما','هم‌جوشی PET/CT و اندازه‌گیری کره: SUVmax، MTV و TLG','چیدمان شبکه‌ای چند سری','مقایسه DVH دو طرح و محدودیت‌های دوز','نمای تلفن'],
h_lic='مجوز',lic='تحت [مجوز GNU GPLv3](LICENSE) منتشر شده است. رمزگشای JPEG 2000 از Mozilla pdf.js (Apache 2.0) گرفته شده است؛ به [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) مراجعه کنید.',
contact='تماس و بازخورد: {mail}',by='ساخته‌شده توسط فیزیک‌دان پزشکی Yemliha Enes Tüten.')
L['ko']=dict(name='한국어',title='DICOM 뷰어',dl='다운로드',
intro='CT, MR, X선, PET 및 방사선치료(RT) DICOM 파일을 설치 없이 브라우저에서 여는 무료 단일 파일 뷰어입니다. 파일은 서버에 업로드되지 않으며 사용자의 기기에서만 처리됩니다. 진단 목적으로 사용할 수 없습니다.',
works='**지원 플랫폼:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge, Firefox.',
h_open='시작하기',open=['웹 주소에서 바로 열 수 있습니다: {url}','또는 위의 **다운로드** 링크로 HTML 파일을 받아 브라우저에서 여십시오. iPhone과 iPad에서는 Safari로 여십시오.'],
h_feat='기능',feats=[
'CT, MR, X선, PET, RT DICOM 파일. ZIP, 7z, RAR, tar.gz, 폴더에서 불러오기. JPEG, JPEG-LS, JPEG 2000 압축 영상',
'축상, 관상, 시상 단면 동시 표시(MPR). 1×1부터 6×6까지의 격자 배치와 썸네일이 있는 시리즈 패널',
'창 사전 설정, 확대, 이동, 반전, 위치선, 단면 동기화, 시네 및 슬랩(평균, MIP, MinIP)',
'자, 마커, 타원 및 구 측정(평균, 표준편차, 최소, 최대, 면적, 체적)',
'영상의학 도구: 회전과 반전, 각도와 Cobb 각, RECIST 병변 추적, 화살표 메모, 돋보기, 한 번 클릭으로 병변 체적(3D 영역 확장), 사선 단면',
'더 보기 메뉴: CT 창 단축키, 감산 영상, 보정, 주요 영상, 이전 검사와 비교, 계산기(Fleischner, Lung-RADS, 부신 세척률, 심흉곽비), 익명화 DICOM 내보내기, 척추 번호 매기기, 영역 히스토그램',
'수동 정렬이 가능한 PET/CT 융합. SUV(SUVbw), SUVmax, MTV, TLG',
'RT 구조(RTSTRUCT) 윤곽, 컬러 또는 등선량선으로 표시되는 RT 선량(RTDOSE), RT 계획(RTPLAN) 정보와 빔 방향',
'펜을 이용한 윤곽 그리기, 단면 간 보간 및 체적 계산',
'DVH(Dmin, Dmean, Dmax, D98, D95, D50, D2, V95%, V100%). 선량 차이 지도를 이용한 두 계획 비교. QUANTEC 선량 제한의 녹색/빨간색 평가',
'Varian 및 Elekta 각도 눈금',
'PNG 저장, 인쇄용 보고서, 환자 이름 숨기기, 태그와 DVH 표의 CSV 복사',
'처음 연 후에는 오프라인으로 작동하고, 자동으로 업데이트되며, 휴대전화 홈 화면에 추가할 수 있습니다',
'17개 언어 인터페이스, 아랍어와 페르시아어는 오른쪽에서 왼쪽 배치'],
h_shots='스크린샷',caps=['세 단면의 RT 구조, 선량 및 빔 방향','PET/CT 융합과 구 측정: SUVmax, MTV, TLG','여러 시리즈의 격자 배치','두 계획의 DVH 비교와 선량 제한','휴대전화 화면'],
h_lic='라이선스',lic='[GNU GPLv3 라이선스](LICENSE)로 배포됩니다. JPEG 2000 디코더는 Mozilla pdf.js(Apache 2.0)에서 가져왔습니다. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)를 참조하십시오.',
contact='문의 및 의견: {mail}',by='의학물리학자 Yemliha Enes Tüten이 개발했습니다.')
L['it']=dict(name='Italiano',title='Visualizzatore DICOM',dl='Scarica',
intro='Visualizzatore gratuito in un unico file che apre nel browser, senza installazione, file DICOM di tomografia computerizzata (TC), risonanza magnetica (RM), radiografia, PET e radioterapia (RT). I file non vengono caricati su alcun server e sono elaborati esclusivamente sul dispositivo. Non è destinato all\'uso diagnostico.',
works='**Piattaforme supportate:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge e Firefox.',
h_open='Come iniziare',open=['Apertura diretta dall\'indirizzo web: {url}','In alternativa, scaricare il file HTML con il collegamento **Scarica** qui sopra e aprirlo in un browser. Su iPhone e iPad aprire il file con Safari.'],
h_feat='Funzionalità',feats=[
'File DICOM di TC, RM, radiografia, PET e RT. Caricamento da ZIP, 7z, RAR, tar.gz e cartelle. Immagini compresse JPEG, JPEG-LS e JPEG 2000',
'Piani assiale, coronale e sagittale contemporaneamente (MPR). Griglie da 1×1 a 6×6 e pannello delle serie con miniature',
'Preimpostazioni di finestra, zoom, spostamento, inversione, linee di riferimento, sincronizzazione degli strati, cine e strato spesso (Media, MIP, MinIP)',
'Righello, marcatori e misure con ellisse e sfera (media, deviazione standard, minimo, massimo, area, volume)',
'Strumenti di radiologia: rotazione e riflessione, angolo e angolo di Cobb, follow-up delle lesioni RECIST, frecce con note, lente, volume della lesione con un clic (region growing 3D), strati obliqui',
'Menu Altro: scorciatoie finestra TC, immagine di sottrazione, calibrazione, immagini chiave, confronto con esame precedente, calcolatori (Fleischner, Lung-RADS, washout surrenalico, indice cardiotoracico), esportazione DICOM anonimizzato, numerazione della colonna e istogrammi di regione',
'Fusione PET/TC con allineamento manuale. SUV (SUVbw), SUVmax, MTV e TLG',
'Contorni delle strutture RT (RTSTRUCT), dose RT (RTDOSE) a colori o con isodosi, dati del piano RT (RTPLAN) e direzioni dei fasci',
'Contornamento con la penna, interpolazione tra gli strati e calcolo del volume',
'DVH (Dmin, Dmedia, Dmax, D98, D95, D50, D2, V95%, V100%). Confronto tra due piani con mappa delle differenze di dose. Valutazione verde/rossa dei vincoli di dose QUANTEC',
'Scale angolari Varian ed Elekta',
'Esportazione PNG, referto stampabile, occultamento dei nomi dei pazienti, copia di tag e tabelle DVH in formato CSV',
'Funziona offline dopo la prima visita, si aggiorna automaticamente e può essere aggiunto alla schermata iniziale del telefono',
'Interfaccia in 17 lingue, con layout da destra a sinistra per arabo e persiano'],
h_shots='Schermate',caps=['Strutture RT, dose e direzioni dei fasci nei tre piani','Fusione PET/TC con misura nella sfera: SUVmax, MTV e TLG','Griglia con più serie','Confronto DVH di due piani e vincoli di dose','Visualizzazione su telefono'],
h_lic='Licenza',lic='Distribuito con [Licenza GNU GPLv3](LICENSE). Il decodificatore JPEG 2000 proviene da Mozilla pdf.js (Apache 2.0); vedere [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).',
contact='Contatti e segnalazioni: {mail}',by='Sviluppato dal fisico medico Yemliha Enes Tüten.')
L['pl']=dict(name='Polski',title='Przeglądarka DICOM',dl='Pobierz',
intro='Bezpłatna przeglądarka w jednym pliku, która bez instalacji otwiera w przeglądarce internetowej pliki DICOM z tomografii komputerowej (TK), rezonansu magnetycznego (MR), radiografii, PET i radioterapii (RT). Pliki nie są przesyłane na żaden serwer i są przetwarzane wyłącznie na Państwa urządzeniu. Nie jest przeznaczona do celów diagnostycznych.',
works='**Obsługiwane platformy:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge i Firefox.',
h_open='Pierwsze kroki',open=['Można ją otworzyć bezpośrednio pod adresem: {url}','Można też pobrać plik HTML za pomocą łącza **Pobierz** powyżej i otworzyć go w przeglądarce. Na iPhonie i iPadzie plik należy otworzyć w Safari.'],
h_feat='Funkcje',feats=[
'Pliki DICOM z TK, MR, radiografii, PET i RT. Wczytywanie z ZIP, 7z, RAR, tar.gz i folderów. Obrazy skompresowane JPEG, JPEG-LS i JPEG 2000',
'Płaszczyzny osiowa, czołowa i strzałkowa jednocześnie (MPR). Siatki od 1×1 do 6×6 i panel serii z miniaturami',
'Gotowe ustawienia okna, powiększanie, przesuwanie, odwracanie, linie lokalizacyjne, synchronizacja warstw, tryb cine i gruba warstwa (Średnia, MIP, MinIP)',
'Linijka, znaczniki oraz pomiary elipsą i kulą (średnia, odchylenie standardowe, minimum, maksimum, pole, objętość)',
'Narzędzia radiologiczne: obrót i odbicie, kąt i kąt Cobba, obserwacja zmian według RECIST, strzałki z notatkami, lupa, objętość zmiany jednym kliknięciem (rozrost obszaru 3D), warstwy skośne',
'Menu Więcej: skróty okna TK, obraz subtrakcyjny, kalibracja, obrazy kluczowe, porównanie z poprzednim badaniem, kalkulatory (Fleischner, Lung-RADS, wypłukiwanie nadnercza, wskaźnik sercowo-płucny), eksport zanonimizowanego DICOM, numeracja kręgosłupa i histogramy obszaru',
'Fuzja PET/TK z ręcznym dopasowaniem. SUV (SUVbw), SUVmax, MTV i TLG',
'Kontury struktur RT (RTSTRUCT), dawka RT (RTDOSE) w kolorze lub jako izodozy, dane planu RT (RTPLAN) i kierunki wiązek',
'Konturowanie piórem, interpolacja między warstwami i obliczanie objętości',
'DVH (Dmin, Dśr, Dmax, D98, D95, D50, D2, V95%, V100%). Porównanie dwóch planów z mapą różnic dawki. Ocena ograniczeń dawki QUANTEC w kolorach zielonym i czerwonym',
'Skale kątów Varian i Elekta',
'Zapis do PNG, raport do druku, ukrywanie nazwisk pacjentów, kopiowanie tagów i tabel DVH jako CSV',
'Działa offline po pierwszym otwarciu, aktualizuje się samoczynnie i można ją dodać do ekranu głównego telefonu',
'Interfejs w 17 językach, z układem od prawej do lewej dla arabskiego i perskiego'],
h_shots='Zrzuty ekranu',caps=['Struktury RT, dawka i kierunki wiązek w trzech płaszczyznach','Fuzja PET/TK z pomiarem kulą: SUVmax, MTV i TLG','Siatka z kilkoma seriami','Porównanie DVH dwóch planów i ograniczenia dawki','Widok na telefonie'],
h_lic='Licencja',lic='Udostępniono na [licencji GNU GPLv3](LICENSE). Dekoder JPEG 2000 pochodzi z Mozilla pdf.js (Apache 2.0); zob. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).',
contact='Kontakt i uwagi: {mail}',by='Autor: fizyk medyczny Yemliha Enes Tüten.')
L['uk']=dict(name='Українська',title='Переглядач DICOM',dl='Завантажити',
intro='Безкоштовний переглядач в одному файлі, що відкриває в браузері без встановлення DICOM-файли КТ, МРТ, рентгенографії, ПЕТ і променевої терапії (RT). Файли не завантажуються на жоден сервер і обробляються лише на вашому пристрої. Не призначений для діагностики.',
works='**Підтримувані платформи:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge і Firefox.',
h_open='Початок роботи',open=['Відкрийте програму за вебадресою: {url}','Або завантажте HTML-файл за посиланням **Завантажити** вище й відкрийте його в браузері. На iPhone та iPad відкривайте файл у Safari.'],
h_feat='Можливості',feats=[
'DICOM-файли КТ, МРТ, рентгенографії, ПЕТ і RT. Завантаження з ZIP, 7z, RAR, tar.gz і папок. Стиснені зображення JPEG, JPEG-LS і JPEG 2000',
'Аксіальна, корональна й сагітальна площини одночасно (MPR). Сітки від 1×1 до 6×6 і панель серій з мініатюрами',
'Готові налаштування вікна, масштабування, зсув, інверсія, лінії локалізації, синхронізація зрізів, кінорежим і товстий зріз (Середнє, MIP, MinIP)',
'Лінійка, мітки, вимірювання еліпсом і сферою (середнє, стандартне відхилення, мінімум, максимум, площа, об\'єм)',
"Інструменти для радіології: поворот і віддзеркалення, кут і кут Кобба, спостереження вогнищ за RECIST, стрілки з нотатками, лупа, об'єм вогнища одним клацанням (3D-нарощування ділянки), похилі зрізи",
'Меню «Ще»: клавіші вікон КТ, віднімання, калібрування, ключові зображення, порівняння з попереднім дослідженням, калькулятори (Fleischner, Lung-RADS, вимивання наднирника, кардіоторакальний індекс), експорт анонімного DICOM, нумерація хребта і гістограми ділянок',
'Суміщення ПЕТ/КТ з ручним вирівнюванням. SUV (SUVbw), SUVmax, MTV і TLG',
'Контури RT-структур (RTSTRUCT), доза (RTDOSE) кольором або ізодозами, дані RT-плану (RTPLAN) і напрямки пучків',
'Оконтурювання олівцем, інтерполяція між зрізами та обчислення об\'єму',
'DVH (Dmin, Dmean, Dmax, D98, D95, D50, D2, V95%, V100%). Порівняння двох планів із картою різниці доз. Оцінка дозових обмежень QUANTEC зеленим і червоним',
'Шкали кутів Varian та Elekta',
'Збереження в PNG, звіт для друку, приховування імен пацієнтів, копіювання тегів і таблиць DVH у CSV',
'Працює без інтернету після першого відкриття, оновлюється самостійно й додається на головний екран телефона',
'Інтерфейс 17 мовами, для арабської та перської — справа наліво'],
h_shots='Знімки екрана',caps=['RT-структури, доза й напрямки пучків у трьох площинах','Суміщення ПЕТ/КТ і вимірювання сферою: SUVmax, MTV і TLG','Сітка з кількома серіями','Порівняння DVH двох планів і дозові обмеження','Вигляд на телефоні'],
h_lic='Ліцензія',lic='Поширюється за [ліцензією GNU GPLv3](LICENSE). Декодер JPEG 2000 узято з Mozilla pdf.js (Apache 2.0); див. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).',
contact='Контакти та відгуки: {mail}',by='Розробник: медичний фізик Yemliha Enes Tüten.')
L['az']=dict(name='Azərbaycanca',title='DICOM baxıcı',dl='Endir',
intro='Kompüter tomoqrafiyası (KT), maqnit rezonans (MR), rentgen, PET və radioterapiya (RT) DICOM fayllarını quraşdırma olmadan brauzerdə açan pulsuz, tək fayllı baxıcıdır. Fayllar heç bir serverə yüklənmir, yalnız cihazınızda emal olunur. Diaqnostik məqsəd üçün nəzərdə tutulmayıb.',
works='**Dəstəklənən platformalar:** Windows · macOS · Linux · ChromeOS · HarmonyOS · Android · iOS<br>Chrome, Safari, Edge və Firefox.',
h_open='Necə başlamalı',open=['Veb ünvandan birbaşa açmaq olar: {url}','Və ya yuxarıdakı **Endir** keçidi ilə HTML faylını endirib brauzerdə açın. iPhone və iPad-də faylı Safari ilə açın.'],
h_feat='İmkanlar',feats=[
'KT, MR, rentgen, PET və RT DICOM faylları. ZIP, 7z, RAR, tar.gz və qovluqdan yükləmə. Sıxılmış JPEG, JPEG-LS və JPEG 2000 şəkilləri',
'Aksial, koronal və sagittal kəsiklər birlikdə (MPR). 1×1-dən 6×6-ya qədər şəbəkə düzəni və kiçik şəkilli seriya paneli',
'Hazır pəncərə ayarları, böyütmə, sürüşdürmə, tərsinə çevirmə, lokalizator xətləri, kəsiklərin sinxronlaşdırılması, sine və qalın kəsik (Orta, MIP, MinIP)',
'Xətkeş, işarələr, ellips və kürə ölçməsi (orta, standart sapma, minimum, maksimum, sahə, həcm)',
'Radiologiya alətləri: döndərmə və əks etdirmə, bucaq və Cobb bucağı, RECIST ilə lezyaların izlənməsi, qeydli oxlar, böyüdücü, bir kliklə lezya həcmi (3D bölgə böyütmə), əyri kəsik',
'Digər menyusu: KT pəncərə qısayolları, çıxma şəkli, kalibrləmə, əsas şəkillər, əvvəlki müayinə ilə müqayisə, hesablayıcılar (Fleischner, Lung-RADS, böyrəküstü vəzi yuyulması, kardiotorakal nisbət), anonim DICOM ixracı, onurğa nömrələnməsi və bölgə histoqramı',
'Əl ilə uyğunlaşdırma ilə PET/KT füzyonu. SUV (SUVbw), SUVmax, MTV və TLG',
'RT struktur (RTSTRUCT) konturları, RT doza (RTDOSE) rəngli və ya izodoza xətləri ilə, RT plan (RTPLAN) məlumatları və sahə istiqamətləri',
'Qələmlə kontur çəkmə, kəsiklər arası interpolyasiya və həcm hesablanması',
'DVH (Dmin, Dorta, Dmaks, D98, D95, D50, D2, V95%, V100%). Doza fərqi xəritəsi ilə iki planın müqayisəsi. QUANTEC doza məhdudiyyətlərinin yaşıl/qırmızı qiymətləndirilməsi',
'Varian və Elekta bucaq şkalaları',
'PNG kimi yadda saxlama, çap üçün hesabat, xəstə adlarını gizlətmə, teqləri və DVH cədvəlini CSV kimi kopyalama',
'İlk açılışdan sonra internetsiz işləyir, özü yenilənir və telefonun əsas ekranına əlavə edilə bilər',
'17 dildə interfeys, ərəb və fars dilləri üçün sağdan sola düzən'],
h_shots='Ekran görüntüləri',caps=['Üç kəsikdə RT strukturları, doza və sahə istiqamətləri','PET/KT füzyonu və kürə ölçməsi: SUVmax, MTV və TLG','Bir neçə seriyanın şəbəkə düzəni','İki planın DVH müqayisəsi və doza məhdudiyyətləri','Telefon görünüşü'],
h_lic='Lisenziya',lic='[GNU GPLv3 Lisenziyası](LICENSE) ilə yayımlanır. JPEG 2000 dekoderi Mozilla pdf.js layihəsindən götürülüb (Apache 2.0); ətraflı məlumat [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) faylındadır.',
contact='Əlaqə və rəy: {mail}',by='Tibbi fizik Yemliha Enes Tüten tərəfindən hazırlanıb.')


# --- OpenScreens benzeri düzen için ek alanlar: tag (kısa tanıtım), what (Neyi açar tablosu), grp (özellik grupları), priv (gizlilik), lim (bilinen sınırlar), shotsub, cap_rad ---
N={}
N['tr']=dict(tag='Tarayıcıda çalışan tek dosyalık DICOM görüntüleyici, TPS hazırlayıcı ve medikal fizik QA aracı. Ücretsiz ve açık kaynak.',h_what='Neyi açar',th=['Veri','Program ne yapar'],
rows=[
 ['BT, CBCT, MR, röntgen','3 kesit (MPR), ızgara (1×1–6×6, aynı fiziksel ölçek mm=mm), 22 tıbbi LUT & canlı yan/alt Renk/Profil çekmecesi, canlı Colorbar, eğik kesit, Gauss/Medyan/Netlik, kayıtlı Ekran Düzenleri (Hanging Protocols), dinamik MR TIC, Dixon yağ oranı, hareketli GIF'],
 ['PET / BT & Nükleer Tıp','SUV (SUVbw / SUL / SUVbsa), **Deauville 1–5**, PET/BT füzyonu, PERCIST 1.0 & TMTV/TLG, **Teranostik MIRD & 3B Voksel DVK→RTDOSE (`Lu-177 / I-131 / Y-90`)**, **Tiroid I-131 Marinelli–Quimby & %RAIU**, **Sıcak Oda QC (Kalibratör Doğrusallık/Sabitlik, Mo-99 Kırılma, HVL Zırhlama)**, **Gama Kamera NEMA Uniformite/COR/FWHM & PET EARL 1–2**, **DaTscan SBR & Beyin SUVr**, **Akciğer V/Q & PPO-FEV1**, **Kardiyak 17-Segment AHA Bull\'s Eye (SSS/SRS/SDS)**, **Planar Renogram & Mide Boşalma**, **EANM Pediatrik / Taburcu / PVC**, Dinamik Patlak, SIRT Y-90, 3B MIP'],
 ['RT (RTSTRUCT, RTDOSE, RTPLAN)','Konturlar, standart DICOM RTSTRUCT dışa aktarma, canlı eşikleme + otomatik BODY, 3B marj / Boolean / DSC-HD95, doz & izodoz, Plan A | B yan yana kıyaslama, BEV & dinamik 60 çift MLC yaprak oynatıcı, tıklanabilir DVH, QUANTEC + TG-101/HyTEC/Timmerman (1–8 fx, CV), 🎯 Dmax / ❄ Soğuk atlama, doz toplama (EQD2 + rijit/3B Landmark füzyon), Gap & Re-RT hesaplayıcılar'],
 ['4D-CT & Portal / Hasta / Film QA','Otomatik 4D-CT (3 düzlem oynatma, hareket ölçümü, 4D-MIP/AIP/MinIP), Varian EPID Portal Dozimetri QA (TG-218 2B gamma), PTW VeriSoft .mcc ↔ RTDOSE 3B/2B gamma QA, Tomoterapi TG-148 Film QA (TIFF), Fantom & Görüntü Fizik QC (NEMA IEC, 2B FFT NPS, AAPM TG-220 CT SSDE & yoğunluk haritası)'],
 ['TPS İçin Hazırla (Eclipse / Monaco)','Enhanced Multi-Frame (5200,9229/9230) tek dilime bölme, karışık yönelim (IOP)/StackID ayırma, sıkıştırılmamış 16-bit Explicit VR LE dönüşüm, PS3.16 Ek L (0018,0015) temizleme, eksik MR/BT Tip 1 tamamlama, RTSTRUCT yeniden bağlama, düşük RAM (doğrudan klasöre yazma / seri seri ZIP), Siemens EOF kurtarma'],
 ['Arşiv, NIfTI & DICOM QC','ZIP, 7z, RAR, tar.gz, klasör, CD/DVD DICOMDIR, NIfTI-1 (.nii/.nii.gz) + maske→RTSTRUCT. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate. Tam DICOM Dökümü (iç içe SQ + private), özel QC etiket grupları ve Boylamsal QC Karşılaştırma']
],
grp=['Görüntüleme & Renk Profili','Ölçüm, Radyoloji & Kontur','Nükleer Tıp & PET','Radyoterapi, TPS & Medikal Fizik QA','Kullanım & Formatlar'],h_priv='Gizlilik',priv='Dosyalar yalnızca tarayıcıda işlenir, hiçbir sunucuya gönderilmez. Hesap, reklam, analiz veya dış yazı tipi çağrısı yoktur. Standart tek dosya sürümü açılışta 0 ağ çağrısı yapar; güncelleme yalnızca **Güncelle** düğmesine tıklandığında kontrol edilir. Hastane BT ve tam yalıtılmış ortamlar için tüm güncelleme kodunun çıkarıldığı ve tarayıcı düzeyinde `connect-src \'none\'` ile kilitlenen **Güncellemesiz (Air-Gapped)** sürüm ayrı olarak sunulur.',
h_val='Gerçek veriyle doğrulama',val=[
 '**Portal Dozimetri QA (Varian EPID):** 5 hastanın 15 gerçek 6X/6XFFF alanında (SRS, SBRT, Ependimoma, Serviks, Sürrenal) AAPM TG-218 3%/2 mm geçme oranları %98,30–%100,00 (bağımsız Python hesabıyla %0,00 fark).',
 '**Hasta QA (Gamma 3B):** 16 gerçek Tomoterapi Octavius 729 ölçümünde değerlendirilen nokta sayısı VeriSoft 6.1 ile birebir eşleşti; geçme oranı 8 vakada aynı, 7 vakada en çok 1,2 puan farklı.',
 '**Doz toplama, BEV/MLC & RTSTRUCT:** Gerçek Eclipse RT planlarında aynı BT toplamı 0,00025 Gy içinde; 180 kontrol noktalı gerçek VMAT arklarında 60 çift (120 yaprak) Millennium MLC ayrıştırması, 8,77 MB DICOM RTSTRUCT geri-okuma ve yeni UID\'lere RTSTRUCT yeniden bağlama doğrulandı.',
 '**4D-CT, Film QA (TG-148) & PET/BT/MR:** Gerçek 10 fazlı Siemens 4D-CT (3.575 kesit), Tomoterapi filmleri (RIT ile ±0,1 mm / 0,03–0,06 mm), 2.769 dosyalık çoklu MR (6 Web Worker ile 6 sn) ve gerçek PET/BT (SUVbw, PERCIST 1 cm³ SUVpeak, tam SQ dökümü) tarayıcıda doğrulandı.'
],
h_lim='Bilinen sınırlar',lim=['Tanı amaçlı değildir. Klinik karar, doz toplama, TPS aktarımı ve QA değerlendirmesi onaylı sistemlerle teyit edilmelidir.','Farklı cihaz üreticilerinin tüm özel etiket ve sıkıştırma varyantlarıyla denenmedi.','HTJ2K sıkıştırması ve şifreli arşivler açılmaz. Eğik kesit yalnızca aksiyel düzlemde döner.','Çok büyük çalışmalarda cihazın belleği sınır olabilir. Hafif mod 512+ kesitleri yarı çözünürlükte açar; TPS dışa aktarmada düşük RAM (klasöre yazma / seri seri ZIP) modu bulunur.'],
shotsub='Görüntüler programın kendi ürettiği 3B anatomik yapay fantom ve sentetik RT verisinden alındı; gerçek hasta verisi gösterilmez.',cap_rad='Akciğer penceresi, RECIST/Not ve canlı yan Renk/Profil çekmecesi',cap_plancmp='Plan A | Plan B | Fark (A − B) senkron yan yana doz kıyaslama',cap_bev='BEV (Işın Gözü) & 60 çift dinamik MLC yaprak oynatıcı')
N['en']=dict(tag='A single-file DICOM viewer, TPS harmonizer, and medical physics QA suite in the browser. Free and open source.',h_what='What it opens',th=['Data','What the program does'],
rows=[
 ['CT, CBCT, MR, X-ray','3 planes (MPR), grid (1×1–6×6, same physical scale mm=mm), 22 medical LUTs & live non-blocking Color/Profile drawer, live Colorbar, oblique slices, Gaussian/Median/Clarity, saved Hanging Protocols, dynamic MR TIC, Dixon fat fraction, animated GIF export'],
 ['PET / CT & Nuclear Medicine','SUV (SUVbw / SUL / SUVbsa), **Deauville 1–5**, PET/CT fusion, PERCIST 1.0 & TMTV/TLG, **Theranostic MIRD & 3D Voxel DVK→RTDOSE (`Lu-177 / I-131 / Y-90`)**, **Thyroid I-131 Marinelli–Quimby & %RAIU**, **Hot Lab QC (Calibrator Linearity/Constancy, Mo-99 Breakthrough, HVL Shielding)**, **Gamma Camera NEMA Uniformity/COR/FWHM & PET EARL 1–2**, **DaTscan SBR & Brain SUVr**, **Lung V/Q & PPO-FEV1**, **Cardiac 17-Segment AHA Bull\'s Eye (SSS/SRS/SDS)**, **Planar Renogram & Gastric Emptying**, **EANM Paediatric / Release / PVC**, Dynamic Patlak, SIRT Y-90, rotating 3D MIP'],
 ['RT (RTSTRUCT, RTDOSE, RTPLAN)','Contours, standards-compliant DICOM RTSTRUCT export, live thresholding + auto BODY, 3D margin / Boolean / DSC-HD95, dose wash & isodoses, Plan A | B side-by-side sync comparison, BEV & dynamic 60-pair MLC leaf player, clickable DVH, QUANTEC + TG-101/HyTEC/Timmerman (1–8 fx, CV), 🎯 Dmax / ❄ Coldspot 3D jump, dose summation (EQD2 + rigid/3D Landmark registration), Gap & Re-RT calculators'],
 ['4D-CT & Portal / Patient / Film QA','Auto 4D-CT (3-plane cine, 3D motion measurement, 4D-MIP/AIP/MinIP), Varian EPID Portal Dosimetry QA (TG-218 2D gamma), PTW VeriSoft .mcc ↔ RTDOSE 3D/2D gamma QA, TomoTherapy TG-148 Film QA (TIFF), Phantom & Image Physics QC (NEMA IEC, 2D FFT NPS, AAPM TG-220 CT SSDE & mass density map)'],
 ['Prepare for TPS (Eclipse / Monaco)','Enhanced Multi-Frame (5200,9229/9230) splitting, mixed orientation (IOP)/StackID separation, uncompressed 16-bit Explicit VR LE conversion, PS3.16 Annex L (0018,0015) sanitizing, missing MR/CT Type 1 completion, RTSTRUCT relinking, low-RAM export (direct folder streaming / separate per-series ZIP), Siemens EOF recovery'],
 ['Archives, NIfTI & DICOM QC','ZIP, 7z, RAR, tar.gz, folders, CD/DVD DICOMDIR, NIfTI-1 (.nii/.nii.gz) + mask→RTSTRUCT. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate. Full DICOM Dump (nested SQ + private tags), custom QC tag groups, and Longitudinal QC Tag Comparison']
],
grp=['Viewing & Color Profiles','Measurement, Radiology & Contouring','Nuclear Medicine & PET','Radiotherapy, TPS & Medical Physics QA','Everyday Use & Formats'],h_priv='Privacy',priv='Files are processed only in the browser and are never sent to a server. There is no account, no advertising, no analytics, and no external font/CDN request. The standard single-file build makes **zero** network requests on startup and only checks for updates if you explicitly click **Update**. For hospital IT and air-gapped networks, a dedicated **No-Update / Air-Gapped** build is provided with all update code removed and browser-enforced `CSP connect-src \'none\'`.',
h_val='Real-data validation',val=[
 '**Portal Dosimetry QA (Varian EPID):** across 15 real 6X/6XFFF fields from 5 patients (SRS, SBRT, Ependymoma, Cervix, Adrenal), AAPM TG-218 3%/2 mm pass rates were 98.30%–100.00% (0.00% difference vs independent Python).',
 '**Patient QA (Gamma 3D):** across 16 real TomoTherapy Octavius 729 measurements, evaluated point counts matched VeriSoft 6.1 exactly; pass rates were identical in 8 cases and within 1.2 points in 7.',
 '**Dose summation, BEV/MLC & RTSTRUCT:** on real Eclipse RT plans, same-CT sums matched within 0.00025 Gy; 60-pair (120-leaf) Varian Millennium MLC parsing across 180-CP VMAT arcs, 8.77 MB DICOM RTSTRUCT export round-trip, and RTSTRUCT UID relinking verified.',
 '**4D-CT, Film QA (TG-148) & PET/CT/MR:** verified in-browser on real 10-phase Siemens 4D-CT (3,575 slices), TomoTherapy films (±0.1 mm / 0.03–0.06 mm vs RIT), 2,769-file multi-series MR (6 Web Workers in 6 s), and real PET/CT (SUVbw, PERCIST 1 cm³ SUVpeak, nested SQ dump).'
],
h_lim='Known limits',lim=['Not for diagnostic use. Clinical decisions, dose summation, TPS imports and QA evaluations must be confirmed on approved workstations.','Not tested against every vendor\'s proprietary tags or transfer syntax variants.','HTJ2K compression and encrypted archives cannot be opened. Oblique slices rotate in the axial plane only.','With very large studies the device\'s memory can be the limit. Light mode opens 512+ slices at half resolution, and TPS export includes low-RAM folder streaming and per-series ZIP modes.'],
shotsub='All screenshots come from the built-in procedural 3D anatomical phantom and synthetic RT data; no real patient data is shown.',cap_rad='Lung window, RECIST/Note & live non-blocking Color/Profile drawer',cap_plancmp='Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer',cap_bev='BEV (Beam\'s Eye View) & dynamic 60-pair MLC leaf player')
N['zh']=dict(tag='在浏览器中运行的 DICOM 查看器。免费且开源。',h_what='可打开的数据',th=['数据','程序功能'],
rows=[['CT、MR、X 射线','三平面（MPR）、网格、斜位层面、测量、旋转和翻转、放大镜'],['PET','SUV、PET/CT 融合、SUVmax、MTV、TLG、一键病灶体积'],['RT（RTSTRUCT、RTDOSE、RTPLAN）','轮廓、剂量分布和等剂量线、射野方向、DVH、计划比较、剂量限值'],['压缩包与压缩格式','ZIP、7z、RAR、tar.gz、文件夹、DICOMDIR。JPEG、JPEG-LS、JPEG 2000、RLE、Deflate']],
grp=['图像显示','测量与放射学','PET','放射治疗','日常使用'],h_priv='隐私',priv='文件仅在浏览器中处理，从不发送到服务器。没有账户、广告或数据分析。仅在打开和更新程序时使用网络。',
h_lim='已知限制',lim=['不用于诊断。临床决策需使用经批准的工作站。','RT 和压缩功能已用合成测试数据验证，尚未用所有厂商的输出测试。','无法打开 HTJ2K 压缩和加密压缩包。斜位层面仅在轴位平面内旋转。','研究数据非常大时可能受设备内存限制。轻量模式以一半分辨率打开 512 及以上的层面。'],
shotsub='图像来自程序附带的合成测试数据，不显示真实患者数据。',cap_rad='放射学工具：RECIST、角度、Cobb 和注释')
N['hi']=dict(tag='ब्राउज़र में चलने वाला DICOM व्यूअर। निःशुल्क और ओपन सोर्स।',h_what='क्या खोलता है',th=['डेटा','प्रोग्राम क्या करता है'],
rows=[['CT, MR, एक्स-रे','3 तल (MPR), ग्रिड, तिरछी स्लाइस, माप, घुमाना और पलटना, आवर्धक'],['PET','SUV, PET/CT फ़्यूज़न, SUVmax, MTV, TLG, एक क्लिक में घाव आयतन'],['RT (RTSTRUCT, RTDOSE, RTPLAN)','कंटूर, डोज़ वितरण और आइसोडोज़, बीम दिशाएँ, DVH, प्लान तुलना, डोज़ सीमाएँ'],['आर्काइव और संपीड़न','ZIP, 7z, RAR, tar.gz, फ़ोल्डर, DICOMDIR। JPEG, JPEG-LS, JPEG 2000, RLE, Deflate']],
grp=['दृश्य','माप और रेडियोलॉजी','PET','रेडियोथेरेपी','रोज़मर्रा उपयोग'],h_priv='गोपनीयता',priv='फ़ाइलें केवल ब्राउज़र में संसाधित होती हैं और किसी सर्वर पर नहीं भेजी जातीं। कोई खाता, विज्ञापन या विश्लेषण नहीं है। इंटरनेट केवल प्रोग्राम खोलने और अपडेट करने के लिए उपयोग होता है।',
h_lim='ज्ञात सीमाएँ',lim=['यह निदान के लिए नहीं है। नैदानिक निर्णय के लिए स्वीकृत वर्कस्टेशन आवश्यक है।','RT और संपीड़न सुविधाएँ कृत्रिम परीक्षण डेटा से सत्यापित हैं, हर निर्माता के आउटपुट से नहीं जाँची गईं।','HTJ2K संपीड़न और एन्क्रिप्टेड आर्काइव नहीं खुलते। तिरछी स्लाइस केवल अक्षीय तल में घूमती है।','बहुत बड़े अध्ययनों में डिवाइस की मेमोरी सीमा हो सकती है। हल्का मोड 512 और बड़ी स्लाइस आधे रिज़ॉल्यूशन पर खोलता है।'],
shotsub='छवियाँ प्रोग्राम के साथ बनाए गए कृत्रिम परीक्षण डेटा से हैं; कोई वास्तविक रोगी डेटा नहीं दिखाया गया।',cap_rad='रेडियोलॉजी उपकरण: RECIST, कोण, कॉब और नोट')
N['es']=dict(tag='Visor DICOM que funciona en el navegador. Gratuito y de código abierto.',h_what='Qué abre',th=['Datos','Qué hace el programa'],
rows=[['TC, RM, rayos X','3 planos (MPR), cuadrícula, cortes oblicuos, mediciones, giro y volteo, lupa'],['PET','SUV, fusión PET/TC, SUVmáx, MTV, TLG, volumen de lesión con un clic'],['RT (RTSTRUCT, RTDOSE, RTPLAN)','Contornos, distribución de dosis e isodosis, direcciones de los haces, HDV, comparación de planes, restricciones de dosis'],['Archivos y compresión','ZIP, 7z, RAR, tar.gz, carpetas, DICOMDIR. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate']],
grp=['Visualización','Medición y radiología','PET','Radioterapia','Uso diario'],h_priv='Privacidad',priv='Los archivos se procesan solo en el navegador y nunca se envían a un servidor. No hay cuenta, publicidad ni analítica. Internet solo se usa para abrir y actualizar el programa.',
h_lim='Limitaciones conocidas',lim=['No está destinado al diagnóstico. Las decisiones clínicas requieren una estación de trabajo aprobada.','Las funciones de RT y compresión se verificaron con datos de prueba sintéticos y no se han probado con la salida de todos los fabricantes.','No se pueden abrir la compresión HTJ2K ni los archivos comprimidos cifrados. Los cortes oblicuos solo giran en el plano axial.','Con estudios muy grandes, la memoria del dispositivo puede ser el límite. El modo ligero abre los cortes de 512 o más a media resolución.'],
shotsub='Las imágenes proceden de datos de prueba sintéticos generados con el programa; no se muestran datos reales de pacientes.',cap_rad='Herramientas de radiología: RECIST, ángulo, Cobb y nota')
N['ar']=dict(tag='عارض DICOM يعمل في المتصفح. مجاني ومفتوح المصدر.',h_what='ما الذي يفتحه',th=['البيانات','ما يفعله البرنامج'],
rows=[['CT وMR والأشعة السينية','3 مستويات (MPR)، شبكة، مقاطع مائلة، قياسات، تدوير وقلب، مكبّر'],['PET','SUV، دمج PET/CT، SUVmax، MTV، TLG، حجم الآفة بنقرة واحدة'],['RT (RTSTRUCT وRTDOSE وRTPLAN)','المحيطات، توزيع الجرعة وخطوط تساوي الجرعة، اتجاهات الحزم، DVH، مقارنة الخطط، قيود الجرعة'],['الأرشيفات والضغط','ZIP و7z وRAR وtar.gz والمجلدات وDICOMDIR. JPEG وJPEG-LS وJPEG 2000 وRLE وDeflate']],
grp=['العرض','القياس والأشعة','PET','العلاج الإشعاعي','الاستخدام اليومي'],h_priv='الخصوصية',priv='تُعالَج الملفات في المتصفح فقط ولا تُرسل إلى أي خادم. لا يوجد حساب ولا إعلانات ولا تحليلات. يُستخدم الإنترنت فقط لفتح البرنامج وتحديثه.',
h_lim='القيود المعروفة',lim=['غير مخصص للتشخيص. تتطلب القرارات السريرية محطة عمل معتمدة.','تم التحقق من ميزات العلاج الإشعاعي والضغط ببيانات اختبار اصطناعية، ولم تُجرَّب مع مخرجات جميع الشركات المصنعة.','لا يمكن فتح ضغط HTJ2K والأرشيفات المشفرة. المقاطع المائلة تدور في المستوى المحوري فقط.','في الدراسات الكبيرة جدًا قد تكون ذاكرة الجهاز هي الحد. الوضع الخفيف يفتح المقاطع ذات 512 فأكثر بنصف الدقة.'],
shotsub='الصور مأخوذة من بيانات اختبار اصطناعية مُعدّة مع البرنامج، ولا تُعرض أي بيانات حقيقية للمرضى.',cap_rad='أدوات الأشعة: RECIST والزاوية وكوب والملاحظة')
N['fr']=dict(tag='Visionneuse DICOM qui fonctionne dans le navigateur. Gratuite et open source.',h_what='Ce qu\'elle ouvre',th=['Données','Ce que fait le programme'],
rows=[['TDM, IRM, radiographie','3 plans (MPR), grille, coupes obliques, mesures, rotation et retournement, loupe'],['TEP','SUV, fusion TEP/TDM, SUVmax, MTV, TLG, volume lésionnel en un clic'],['RT (RTSTRUCT, RTDOSE, RTPLAN)','Contours, distribution de dose et isodoses, directions des faisceaux, HDV, comparaison de plans, contraintes de dose'],['Archives et compression','ZIP, 7z, RAR, tar.gz, dossiers, DICOMDIR. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate']],
grp=['Affichage','Mesure et radiologie','TEP','Radiothérapie','Usage quotidien'],h_priv='Confidentialité',priv='Les fichiers sont traités uniquement dans le navigateur et ne sont jamais envoyés à un serveur. Il n\'y a ni compte, ni publicité, ni statistiques. Internet sert uniquement à ouvrir et à mettre à jour le programme.',
h_lim='Limites connues',lim=['Non destinée au diagnostic. Les décisions cliniques exigent une station de travail homologuée.','Les fonctions RT et de compression ont été vérifiées avec des données de test synthétiques et n\'ont pas été essayées avec les sorties de tous les constructeurs.','La compression HTJ2K et les archives chiffrées ne peuvent pas être ouvertes. Les coupes obliques ne pivotent que dans le plan axial.','Avec de très gros examens, la mémoire de l\'appareil peut être la limite. Le mode léger ouvre les coupes de 512 et plus à demi-résolution.'],
shotsub='Les images proviennent de données de test synthétiques produites avec le programme ; aucune donnée réelle de patient n\'est affichée.',cap_rad='Outils de radiologie : RECIST, angle, Cobb et note')
N['pt']=dict(tag='Visualizador DICOM que funciona no navegador. Gratuito e de código aberto.',h_what='O que abre',th=['Dados','O que o programa faz'],
rows=[['TC, RM, raios X','3 planos (MPR), grade, cortes oblíquos, medições, rotação e espelhamento, lupa'],['PET','SUV, fusão PET/TC, SUVmáx, MTV, TLG, volume da lesão com um clique'],['RT (RTSTRUCT, RTDOSE, RTPLAN)','Contornos, distribuição de dose e isodoses, direções dos campos, HDV, comparação de planos, restrições de dose'],['Arquivos compactados e compressão','ZIP, 7z, RAR, tar.gz, pastas, DICOMDIR. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate']],
grp=['Visualização','Medição e radiologia','PET','Radioterapia','Uso diário'],h_priv='Privacidade',priv='Os arquivos são processados apenas no navegador e nunca são enviados a um servidor. Não há conta, publicidade nem análise de dados. A internet é usada apenas para abrir e atualizar o programa.',
h_lim='Limitações conhecidas',lim=['Não se destina a diagnóstico. Decisões clínicas exigem uma estação de trabalho aprovada.','Os recursos de RT e compressão foram verificados com dados de teste sintéticos e não foram testados com a saída de todos os fabricantes.','A compressão HTJ2K e arquivos compactados criptografados não podem ser abertos. Os cortes oblíquos giram apenas no plano axial.','Em estudos muito grandes, a memória do dispositivo pode ser o limite. O modo leve abre cortes de 512 ou mais com metade da resolução.'],
shotsub='As imagens vêm de dados de teste sintéticos gerados com o programa; nenhum dado real de paciente é mostrado.',cap_rad='Ferramentas de radiologia: RECIST, ângulo, Cobb e nota')
N['ru']=dict(tag='DICOM-просмотрщик, работающий в браузере. Бесплатный и с открытым исходным кодом.',h_what='Что открывает',th=['Данные','Что делает программа'],
rows=[['КТ, МРТ, рентген','3 плоскости (MPR), сетка, наклонные срезы, измерения, поворот и отражение, лупа'],['ПЭТ','SUV, совмещение ПЭТ/КТ, SUVmax, MTV, TLG, объём очага одним щелчком'],['RT (RTSTRUCT, RTDOSE, RTPLAN)','Контуры, распределение дозы и изодозы, направления пучков, DVH, сравнение планов, дозовые ограничения'],['Архивы и сжатие','ZIP, 7z, RAR, tar.gz, папки, DICOMDIR. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate']],
grp=['Просмотр','Измерения и радиология','ПЭТ','Лучевая терапия','Повседневное использование'],h_priv='Конфиденциальность',priv='Файлы обрабатываются только в браузере и никогда не отправляются на сервер. Нет учётной записи, рекламы и аналитики. Интернет нужен только для открытия и обновления программы.',
h_lim='Известные ограничения',lim=['Не предназначено для диагностики. Для клинических решений нужна сертифицированная рабочая станция.','Функции RT и сжатия проверены на синтетических тестовых данных и не опробованы с данными всех производителей.','Сжатие HTJ2K и зашифрованные архивы не открываются. Наклонные срезы поворачиваются только в аксиальной плоскости.','Для очень больших исследований ограничением может быть память устройства. Лёгкий режим открывает срезы 512 и более в половинном разрешении.'],
shotsub='Изображения получены из синтетических тестовых данных, созданных вместе с программой; реальные данные пациентов не показаны.',cap_rad='Инструменты для радиологии: RECIST, угол, Кобб и заметка')
N['de']=dict(tag='Ein DICOM-Betrachter, der im Browser läuft. Kostenlos und quelloffen.',h_what='Was er öffnet',th=['Daten','Was das Programm leistet'],
rows=[['CT, MR, Röntgen','3 Ebenen (MPR), Raster, Schrägschichten, Messungen, Drehen und Spiegeln, Lupe'],['PET','SUV, PET/CT-Fusion, SUVmax, MTV, TLG, Läsionsvolumen per Klick'],['RT (RTSTRUCT, RTDOSE, RTPLAN)','Konturen, Dosisverteilung und Isodosen, Feldrichtungen, DVH, Planvergleich, Dosisvorgaben'],['Archive und Kompression','ZIP, 7z, RAR, tar.gz, Ordner, DICOMDIR. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate']],
grp=['Darstellung','Messung und Radiologie','PET','Strahlentherapie','Alltag'],h_priv='Datenschutz',priv='Die Dateien werden ausschließlich im Browser verarbeitet und nie an einen Server gesendet. Es gibt kein Konto, keine Werbung und keine Analyse. Das Internet wird nur zum Öffnen und Aktualisieren des Programms benötigt.',
h_lim='Bekannte Grenzen',lim=['Nicht für diagnostische Zwecke. Klinische Entscheidungen erfordern eine zugelassene Workstation.','Die RT- und Kompressionsfunktionen wurden mit synthetischen Testdaten geprüft und nicht mit den Ausgaben aller Hersteller erprobt.','HTJ2K-Kompression und verschlüsselte Archive lassen sich nicht öffnen. Schrägschichten drehen sich nur in der axialen Ebene.','Bei sehr großen Untersuchungen kann der Speicher des Geräts die Grenze sein. Der Sparmodus öffnet Schichten ab 512 mit halber Auflösung.'],
shotsub='Die Bilder stammen aus synthetischen Testdaten, die mit dem Programm erzeugt wurden; es werden keine echten Patientendaten gezeigt.',cap_rad='Radiologie-Werkzeuge: RECIST, Winkel, Cobb und Notiz')
N['ja']=dict(tag='ブラウザで動く DICOM ビューア。無料のオープンソースです。',h_what='開けるデータ',th=['データ','プログラムの機能'],
rows=[['CT、MR、X 線','3 断面（MPR）、グリッド、斜位断面、計測、回転と反転、ルーペ'],['PET','SUV、PET/CT フュージョン、SUVmax、MTV、TLG、ワンクリックの病変体積'],['RT（RTSTRUCT、RTDOSE、RTPLAN）','輪郭、線量分布と等線量曲線、ビーム方向、DVH、プラン比較、線量制約'],['アーカイブと圧縮','ZIP、7z、RAR、tar.gz、フォルダ、DICOMDIR。JPEG、JPEG-LS、JPEG 2000、RLE、Deflate']],
grp=['表示','計測と放射線科','PET','放射線治療','日常の使用'],h_priv='プライバシー',priv='ファイルはブラウザ内でのみ処理され、サーバーには送信されません。アカウント、広告、解析はありません。インターネットはプログラムを開くときと更新するときだけ使います。',
h_lim='既知の制限',lim=['診断目的には使用できません。臨床判断には承認されたワークステーションが必要です。','RT と圧縮の機能は合成テストデータで検証しており、すべてのメーカーの出力では試していません。','HTJ2K 圧縮と暗号化されたアーカイブは開けません。斜位断面はアキシャル面内でのみ回転します。','非常に大きな検査では端末のメモリが上限になることがあります。軽量モードは 512 以上の断面を半分の解像度で開きます。'],
shotsub='画像はプログラムとともに作成した合成テストデータによるもので、実際の患者データは含みません。',cap_rad='放射線科ツール：RECIST、角度、Cobb、メモ')
N['fa']=dict(tag='نمایشگر DICOM که در مرورگر اجرا می‌شود. رایگان و متن‌باز.',h_what='چه چیزی را باز می‌کند',th=['داده','کار برنامه'],
rows=[['سی‌تی، MR، رادیوگرافی','۳ نما (MPR)، شبکه، برش مایل، اندازه‌گیری، چرخش و قرینه، ذره‌بین'],['PET','SUV، هم‌جوشی PET/CT، SUVmax، MTV، TLG، حجم ضایعه با یک کلیک'],['RT (RTSTRUCT، RTDOSE، RTPLAN)','کانتورها، توزیع دوز و خطوط هم‌دوز، جهت میدان‌ها، DVH، مقایسه طرح‌ها، محدودیت‌های دوز'],['بایگانی و فشرده‌سازی','ZIP، 7z، RAR، tar.gz، پوشه، DICOMDIR. JPEG، JPEG-LS، JPEG 2000، RLE، Deflate']],
grp=['نمایش','اندازه‌گیری و رادیولوژی','PET','پرتودرمانی','کاربرد روزمره'],h_priv='حریم خصوصی',priv='فایل‌ها فقط در مرورگر پردازش می‌شوند و هرگز به سرور فرستاده نمی‌شوند. حساب کاربری، تبلیغ یا تحلیل داده وجود ندارد. اینترنت فقط برای باز کردن و به‌روزرسانی برنامه به کار می‌رود.',
h_lim='محدودیت‌های شناخته‌شده',lim=['برای تشخیص نیست. تصمیم بالینی به ایستگاه کاری تأییدشده نیاز دارد.','قابلیت‌های پرتودرمانی و فشرده‌سازی با داده آزمایشی مصنوعی بررسی شده و با خروجی همه سازندگان آزموده نشده است.','فشرده\u200cسازی HTJ2K و بایگانی\u200cهای رمزگذاری\u200cشده باز نمی\u200cشوند. برش مایل فقط در صفحه محوری می\u200cچرخد.','در بررسی‌های بسیار بزرگ ممکن است حافظه دستگاه محدودیت باشد. حالت سبک برش‌های ۵۱۲ و بزرگ‌تر را با نصف وضوح باز می‌کند.'],
shotsub='تصاویر از داده آزمایشی مصنوعی ساخته‌شده با برنامه گرفته شده‌اند و هیچ داده واقعی بیمار نمایش داده نمی‌شود.',cap_rad='ابزارهای رادیولوژی: RECIST، زاویه، کاب و یادداشت')
N['ko']=dict(tag='브라우저에서 실행되는 DICOM 뷰어. 무료 오픈 소스입니다.',h_what='여는 데이터',th=['데이터','프로그램 기능'],
rows=[['CT, MR, X선','3단면(MPR), 격자, 사선 단면, 측정, 회전과 반전, 돋보기'],['PET','SUV, PET/CT 융합, SUVmax, MTV, TLG, 한 번 클릭으로 병변 체적'],['RT(RTSTRUCT, RTDOSE, RTPLAN)','윤곽, 선량 분포와 등선량선, 빔 방향, DVH, 계획 비교, 선량 제한'],['압축 파일과 압축 형식','ZIP, 7z, RAR, tar.gz, 폴더, DICOMDIR. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate']],
grp=['표시','측정과 영상의학','PET','방사선치료','일상 사용'],h_priv='개인정보',priv='파일은 브라우저에서만 처리되며 서버로 전송되지 않습니다. 계정, 광고, 분석이 없습니다. 인터넷은 프로그램을 열고 업데이트할 때만 사용합니다.',
h_lim='알려진 제한',lim=['진단용이 아닙니다. 임상 판단에는 승인된 워크스테이션이 필요합니다.','RT와 압축 기능은 합성 테스트 데이터로 검증했으며 모든 제조사의 출력으로 시험하지는 않았습니다.','HTJ2K 압축과 암호화된 압축 파일은 열 수 없습니다. 사선 단면은 축상 평면에서만 회전합니다.','매우 큰 검사에서는 기기 메모리가 한계가 될 수 있습니다. 경량 모드는 512 이상 단면을 절반 해상도로 엽니다.'],
shotsub='영상은 프로그램과 함께 만든 합성 테스트 데이터이며 실제 환자 데이터는 표시하지 않습니다.',cap_rad='영상의학 도구: RECIST, 각도, Cobb, 메모')
N['it']=dict(tag='Un visualizzatore DICOM che funziona nel browser. Gratuito e open source.',h_what='Cosa apre',th=['Dati','Cosa fa il programma'],
rows=[['TC, RM, radiografia','3 piani (MPR), griglia, strati obliqui, misure, rotazione e riflessione, lente'],['PET','SUV, fusione PET/TC, SUVmax, MTV, TLG, volume della lesione con un clic'],['RT (RTSTRUCT, RTDOSE, RTPLAN)','Contorni, distribuzione di dose e isodosi, direzioni dei fasci, DVH, confronto tra piani, vincoli di dose'],['Archivi e compressione','ZIP, 7z, RAR, tar.gz, cartelle, DICOMDIR. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate']],
grp=['Visualizzazione','Misura e radiologia','PET','Radioterapia','Uso quotidiano'],h_priv='Privacy',priv='I file vengono elaborati solo nel browser e non vengono mai inviati a un server. Non ci sono account, pubblicità né analisi. Internet serve solo per aprire e aggiornare il programma.',
h_lim='Limiti noti',lim=['Non destinato alla diagnosi. Le decisioni cliniche richiedono una workstation approvata.','Le funzioni RT e di compressione sono state verificate con dati di prova sintetici e non sono state provate con l\'output di tutti i produttori.','La compressione HTJ2K e gli archivi cifrati non si aprono. Gli strati obliqui ruotano solo nel piano assiale.','Con esami molto grandi la memoria del dispositivo può essere il limite. La modalità leggera apre gli strati da 512 in su a metà risoluzione.'],
shotsub='Le immagini provengono da dati di prova sintetici creati con il programma; non sono mostrati dati reali di pazienti.',cap_rad='Strumenti di radiologia: RECIST, angolo, Cobb e nota')
N['pl']=dict(tag='Przeglądarka DICOM działająca w przeglądarce internetowej. Bezpłatna i otwartoźródłowa.',h_what='Co otwiera',th=['Dane','Co robi program'],
rows=[['TK, MR, RTG','3 płaszczyzny (MPR), siatka, warstwy skośne, pomiary, obrót i odbicie, lupa'],['PET','SUV, fuzja PET/TK, SUVmax, MTV, TLG, objętość zmiany jednym kliknięciem'],['RT (RTSTRUCT, RTDOSE, RTPLAN)','Kontury, rozkład dawki i izodozy, kierunki wiązek, DVH, porównanie planów, ograniczenia dawki'],['Archiwa i kompresja','ZIP, 7z, RAR, tar.gz, foldery, DICOMDIR. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate']],
grp=['Wyświetlanie','Pomiary i radiologia','PET','Radioterapia','Codzienne użycie'],h_priv='Prywatność',priv='Pliki są przetwarzane wyłącznie w przeglądarce i nigdy nie są wysyłane na serwer. Nie ma konta, reklam ani analityki. Internet służy tylko do otwarcia i aktualizacji programu.',
h_lim='Znane ograniczenia',lim=['Nie jest przeznaczona do diagnostyki. Decyzje kliniczne wymagają zatwierdzonej stacji roboczej.','Funkcje RT i kompresji zweryfikowano na syntetycznych danych testowych; nie sprawdzono ich z danymi wszystkich producentów.','Kompresji HTJ2K i zaszyfrowanych archiwów nie można otworzyć. Warstwy skośne obracają się tylko w płaszczyźnie osiowej.','Przy bardzo dużych badaniach ograniczeniem może być pamięć urządzenia. Tryb lekki otwiera warstwy 512 i większe w połowie rozdzielczości.'],
shotsub='Obrazy pochodzą z syntetycznych danych testowych utworzonych wraz z programem; nie pokazano prawdziwych danych pacjentów.',cap_rad='Narzędzia radiologiczne: RECIST, kąt, Cobb i notatka')
N['uk']=dict(tag='Переглядач DICOM, що працює в браузері. Безкоштовний і з відкритим кодом.',h_what='Що відкриває',th=['Дані','Що робить програма'],
rows=[['КТ, МРТ, рентген','3 площини (MPR), сітка, похилі зрізи, вимірювання, поворот і віддзеркалення, лупа'],['ПЕТ','SUV, суміщення ПЕТ/КТ, SUVmax, MTV, TLG, об\'єм вогнища одним клацанням'],['RT (RTSTRUCT, RTDOSE, RTPLAN)','Контури, розподіл дози та ізодози, напрямки пучків, DVH, порівняння планів, дозові обмеження'],['Архіви та стиснення','ZIP, 7z, RAR, tar.gz, папки, DICOMDIR. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate']],
grp=['Перегляд','Вимірювання та радіологія','ПЕТ','Променева терапія','Щоденне використання'],h_priv='Конфіденційність',priv='Файли обробляються лише в браузері й ніколи не надсилаються на сервер. Немає облікового запису, реклами чи аналітики. Інтернет потрібен лише для відкриття й оновлення програми.',
h_lim='Відомі обмеження',lim=['Не призначено для діагностики. Для клінічних рішень потрібна сертифікована робоча станція.','Функції RT і стиснення перевірено на синтетичних тестових даних, з даними всіх виробників їх не випробувано.','Стиснення HTJ2K і зашифровані архіви не відкриваються. Похилі зрізи обертаються лише в аксіальній площині.','Для дуже великих досліджень обмеженням може бути пам\'ять пристрою. Легкий режим відкриває зрізи 512 і більше з половинною роздільністю.'],
shotsub='Зображення отримано із синтетичних тестових даних, створених разом із програмою; реальні дані пацієнтів не показано.',cap_rad='Інструменти для радіології: RECIST, кут, Кобб і нотатка')
N['az']=dict(tag='Brauzerdə işləyən DICOM baxıcı. Pulsuz və açıq mənbəli.',h_what='Nəyi açır',th=['Məlumat','Proqram nə edir'],
rows=[['KT, MR, rentgen','3 kəsik (MPR), şəbəkə, əyri kəsik, ölçmələr, döndərmə və əks etdirmə, böyüdücü'],['PET','SUV, PET/KT füzyonu, SUVmax, MTV, TLG, bir kliklə lezya həcmi'],['RT (RTSTRUCT, RTDOSE, RTPLAN)','Konturlar, doza paylanması və izodozalar, sahə istiqamətləri, DVH, planların müqayisəsi, doza məhdudiyyətləri'],['Arxivlər və sıxılma','ZIP, 7z, RAR, tar.gz, qovluq, DICOMDIR. JPEG, JPEG-LS, JPEG 2000, RLE, Deflate']],
grp=['Görüntüləmə','Ölçmə və radiologiya','PET','Radioterapiya','Gündəlik istifadə'],h_priv='Məxfilik',priv='Fayllar yalnız brauzerdə emal olunur və heç bir serverə göndərilmir. Hesab, reklam və ya analitika yoxdur. İnternet yalnız proqramı açmaq və yeniləmək üçün istifadə olunur.',
h_lim='Məlum məhdudiyyətlər',lim=['Diaqnostik məqsəd üçün deyil. Klinik qərar üçün təsdiqlənmiş iş stansiyası lazımdır.','RT və sıxılma imkanları süni test məlumatları ilə yoxlanılıb, bütün istehsalçıların çıxışı ilə sınanmayıb.','HTJ2K sıxılması və şifrəli arxivlər açılmır. Əyri kəsik yalnız aksial müstəvidə fırlanır.','Çox böyük müayinələrdə cihazın yaddaşı məhdudiyyət ola bilər. Yüngül rejim 512 və daha böyük kəsikləri yarım təsvir dəqiqliyi ilə açır.'],
shotsub='Şəkillər proqramla birlikdə yaradılmış süni test məlumatlarından götürülüb, real xəstə məlumatı göstərilmir.',cap_rad='Radiologiya alətləri: RECIST, bucaq, Cobb və qeyd')
for k in order:
    assert k in N,k
    L[k].update(N[k])

IMG='docs/images/'

# V.7 ek araçlar: her dilde üç madde (radyoloji, radyoterapi, kullanım); GROUPS içinde 14, 15, 16
FEATS_V7EK={
'tr':['**Profil, 3B imleç, eğriler:** cetvel boyunca profil grafiği, ızgarada 3B imleç (aynı referans çerçevesindeki kutular aynı noktaya gider), dinamik MR zaman-yoğunluk eğrisi (Tip I/II/III), Dixon yağ oranı, dönen 3B MIP, PSA dansitesi, ACR TI-RADS ve Bosniak 2019 hesaplayıcıları','**Plan kalitesi:** DVH penceresinde CI RTOG, CI Paddick, HI (ICRU 83), GI Paddick; EQD2/BED hesaplayıcı; profilde FWHM, %20-%80 penumbra ve düzlük','**Oturum ve düzen:** ölçümler, işaretler ve çizilen yapılar JSON olarak kaydedilip geri yüklenir; seri panelinde hasta ve tetkik gruplaması'],
'en':['**Profile, 3D cursor, curves:** profile plot along a ruler, 3D cursor in the grid (tiles in the same frame of reference jump to the same point), dynamic MR time-intensity curve (type I/II/III), Dixon fat fraction, rotating 3D MIP, PSA density, ACR TI-RADS and Bosniak 2019 calculators','**Plan quality:** CI RTOG, CI Paddick, HI (ICRU 83) and GI Paddick in the DVH window; EQD2/BED calculator; FWHM, 20-80% penumbra and flatness on profiles','**Session and layout:** measurements, markers and drawn structures are saved to and restored from JSON; patient and study grouping in the series panel'],
'zh':['**剖面、3D 光标、曲线:**沿标尺的剖面曲线、网格中的 3D 光标(同一参考坐标系的格子跳到同一点)、动态 MR 时间-信号强度曲线(I/II/III 型)、Dixon 脂肪分数、旋转 3D MIP、PSA 密度、ACR TI-RADS 和 Bosniak 2019 计算器','**计划质量:**DVH 窗口中的 CI RTOG、CI Paddick、HI(ICRU 83)、GI Paddick;EQD2/BED 计算器;剖面上的 FWHM、20-80% 半影和平坦度','**会话与布局:**测量、标记和绘制的结构可保存为 JSON 并恢复;序列面板按患者和检查分组'],
'hi':['**प्रोफ़ाइल, 3D कर्सर, वक्र:** रूलर के साथ प्रोफ़ाइल ग्राफ़, ग्रिड में 3D कर्सर (एक ही संदर्भ फ़्रेम की टाइलें उसी बिंदु पर जाती हैं), डायनामिक MR समय-तीव्रता वक्र (टाइप I/II/III), Dixon वसा अंश, घूमता 3D MIP, PSA घनत्व, ACR TI-RADS और Bosniak 2019 कैलकुलेटर','**प्लान गुणवत्ता:** DVH विंडो में CI RTOG, CI Paddick, HI (ICRU 83), GI Paddick; EQD2/BED कैलकुलेटर; प्रोफ़ाइल पर FWHM, 20-80% पेनम्ब्रा और समतलता','**सत्र और व्यवस्था:** माप, चिह्न और बनाई गई संरचनाएँ JSON में सहेजी और वापस लोड की जाती हैं; सीरीज़ पैनल में मरीज़ और जाँच के अनुसार समूह'],
'es':['**Perfil, cursor 3D, curvas:** perfil a lo largo de una regla, cursor 3D en la cuadrícula (las celdas del mismo marco de referencia saltan al mismo punto), curva tiempo-intensidad de RM dinámica (tipo I/II/III), fracción grasa Dixon, MIP 3D giratoria, calculadoras de densidad de PSA, ACR TI-RADS y Bosniak 2019','**Calidad del plan:** CI RTOG, CI Paddick, HI (ICRU 83) y GI Paddick en la ventana DVH; calculadora EQD2/BED; FWHM, penumbra 20-80% y planitud en los perfiles','**Sesión y orden:** mediciones, marcas y estructuras dibujadas se guardan en JSON y se restauran; agrupación por paciente y estudio en el panel de series'],
'ar':['**المقطع والمؤشر ثلاثي الأبعاد والمنحنيات:** مقطع جانبي على طول المسطرة، مؤشر ثلاثي الأبعاد في الشبكة (تنتقل خلايا الإطار المرجعي نفسه إلى النقطة نفسها)، منحنى الزمن والشدة للرنين الديناميكي (النوع I/II/III)، نسبة الدهون Dixon، MIP ثلاثي الأبعاد دوّار، حاسبات كثافة PSA وACR TI-RADS وBosniak 2019','**جودة الخطة:** CI RTOG وCI Paddick وHI (ICRU 83) وGI Paddick في نافذة DVH؛ حاسبة EQD2/BED؛ FWHM وشبه الظل 20-80% والتسطّح في المقاطع','**الجلسة والتنظيم:** تُحفظ القياسات والعلامات والبُنى المرسومة بصيغة JSON وتُستعاد؛ تجميع حسب المريض والفحص في لوحة السلاسل'],
'fr':['**Profil, curseur 3D, courbes :** profil le long d\'une règle, curseur 3D dans la grille (les cases du même référentiel vont au même point), courbe temps-intensité en IRM dynamique (type I/II/III), fraction graisseuse Dixon, MIP 3D rotative, calculateurs de densité du PSA, ACR TI-RADS et Bosniak 2019','**Qualité du plan :** CI RTOG, CI Paddick, HI (ICRU 83) et GI Paddick dans la fenêtre HDV ; calculateur EQD2/BED ; FWHM, pénombre 20-80 % et planéité sur les profils','**Session et organisation :** mesures, repères et structures dessinées sont enregistrés en JSON et restaurés ; regroupement par patient et examen dans le panneau des séries'],
'pt':['**Perfil, cursor 3D, curvas:** perfil ao longo de uma régua, cursor 3D na grade (as células do mesmo referencial vão ao mesmo ponto), curva tempo-intensidade de RM dinâmica (tipo I/II/III), fração de gordura Dixon, MIP 3D giratória, calculadoras de densidade do PSA, ACR TI-RADS e Bosniak 2019','**Qualidade do plano:** CI RTOG, CI Paddick, HI (ICRU 83) e GI Paddick na janela do HDV; calculadora EQD2/BED; FWHM, penumbra 20-80% e planura nos perfis','**Sessão e organização:** medições, marcadores e estruturas desenhadas são salvos em JSON e restaurados; agrupamento por paciente e exame no painel de séries'],
'ru':['**Профиль, 3D-курсор, кривые:** профиль вдоль линейки, 3D-курсор в сетке (ячейки одной системы координат переходят в ту же точку), кривая «время-интенсивность» для динамической МРТ (тип I/II/III), доля жира Dixon, вращающаяся 3D MIP, калькуляторы плотности ПСА, ACR TI-RADS и Bosniak 2019','**Качество плана:** CI RTOG, CI Paddick, HI (ICRU 83) и GI Paddick в окне DVH; калькулятор EQD2/BED; FWHM, полутень 20-80% и плоскостность на профилях','**Сеанс и порядок:** измерения, метки и нарисованные структуры сохраняются в JSON и восстанавливаются; группировка по пациенту и исследованию в панели серий'],
'de':['**Profil, 3D-Cursor, Kurven:** Profilkurve entlang eines Lineals, 3D-Cursor im Raster (Felder desselben Bezugssystems springen zum selben Punkt), Zeit-Intensitäts-Kurve der dynamischen MRT (Typ I/II/III), Dixon-Fettanteil, rotierende 3D-MIP, Rechner für PSA-Dichte, ACR TI-RADS und Bosniak 2019','**Planqualität:** CI RTOG, CI Paddick, HI (ICRU 83) und GI Paddick im DVH-Fenster; EQD2/BED-Rechner; FWHM, Halbschatten 20-80 % und Homogenität an Profilen','**Sitzung und Ordnung:** Messungen, Markierungen und gezeichnete Strukturen werden als JSON gespeichert und wiederhergestellt; Gruppierung nach Patient und Untersuchung im Serienbereich'],
'ja':['**プロファイル、3D カーソル、曲線:** 定規に沿ったプロファイル曲線、グリッドの 3D カーソル(同じ座標系のタイルが同じ点へ移動)、ダイナミック MR の時間-信号強度曲線(タイプ I/II/III)、Dixon 脂肪率、回転 3D MIP、PSA 密度・ACR TI-RADS・Bosniak 2019 計算機','**プラン品質:** DVH ウィンドウの CI RTOG、CI Paddick、HI(ICRU 83)、GI Paddick、EQD2/BED 計算機、プロファイルの FWHM・20-80% 半影・平坦度','**セッションと整理:** 計測、マーカー、描いた構造を JSON で保存・復元、シリーズパネルで患者と検査ごとにグループ化'],
'fa':['**نیم‌رخ، نشانگر سه‌بعدی، منحنی‌ها:** نیم‌رخ در امتداد خط‌کش، نشانگر سه‌بعدی در شبکه (خانه‌های یک چارچوب مرجع به همان نقطه می‌روند)، منحنی زمان-شدت MRI دینامیک (نوع I/II/III)، نسبت چربی Dixon، MIP سه‌بعدی چرخان، محاسبه‌گرهای چگالی PSA، ACR TI-RADS و بوسنیاک ۲۰۱۹','**کیفیت طرح:** CI RTOG، CI Paddick، HI (ICRU 83) و GI Paddick در پنجرهٔ DVH؛ محاسبه‌گر EQD2/BED؛ FWHM، نیم‌سایهٔ ۲۰-۸۰٪ و تخت بودن در نیم‌رخ','**جلسه و نظم:** اندازه‌گیری‌ها، نشانگرها و ساختارهای رسم‌شده به‌صورت JSON ذخیره و بازیابی می‌شوند؛ گروه‌بندی بر اساس بیمار و بررسی در پنل سری‌ها'],
'ko':['**프로파일, 3D 커서, 곡선:** 자를 따라 그리는 프로파일 그래프, 격자의 3D 커서(같은 기준 좌표계의 칸이 같은 점으로 이동), 동적 MR 시간-신호강도 곡선(유형 I/II/III), Dixon 지방 분율, 회전 3D MIP, PSA 밀도·ACR TI-RADS·Bosniak 2019 계산기','**계획 품질:** DVH 창의 CI RTOG, CI Paddick, HI(ICRU 83), GI Paddick, EQD2/BED 계산기, 프로파일의 FWHM·20-80% 반음영·평탄도','**세션과 정리:** 측정, 표시, 그린 구조를 JSON으로 저장하고 복원, 시리즈 패널에서 환자·검사별 그룹화'],
'it':['**Profilo, cursore 3D, curve:** profilo lungo un righello, cursore 3D nella griglia (le celle dello stesso sistema di riferimento vanno allo stesso punto), curva tempo-intensità della RM dinamica (tipo I/II/III), frazione grassa Dixon, MIP 3D rotante, calcolatori di densità del PSA, ACR TI-RADS e Bosniak 2019','**Qualità del piano:** CI RTOG, CI Paddick, HI (ICRU 83) e GI Paddick nella finestra DVH; calcolatore EQD2/BED; FWHM, penombra 20-80% e planarità nei profili','**Sessione e ordine:** misure, marcatori e strutture disegnate si salvano in JSON e si ripristinano; raggruppamento per paziente ed esame nel pannello serie'],
'pl':['**Profil, kursor 3D, krzywe:** profil wzdłuż linijki, kursor 3D w siatce (pola tego samego układu odniesienia przechodzą do tego samego punktu), krzywa czas-intensywność dynamicznego MR (typ I/II/III), udział tłuszczu Dixon, obrotowy MIP 3D, kalkulatory gęstości PSA, ACR TI-RADS i Bosniak 2019','**Jakość planu:** CI RTOG, CI Paddick, HI (ICRU 83) i GI Paddick w oknie DVH; kalkulator EQD2/BED; FWHM, półcień 20-80% i płaskość na profilach','**Sesja i porządek:** pomiary, znaczniki i narysowane struktury zapisuje się do JSON i przywraca; grupowanie według pacjenta i badania w panelu serii'],
'uk':['**Профіль, 3D-курсор, криві:** профіль уздовж лінійки, 3D-курсор у сітці (клітинки однієї системи координат переходять у ту саму точку), крива «час-інтенсивність» динамічної МРТ (тип I/II/III), частка жиру Dixon, обертова 3D MIP, калькулятори щільності ПСА, ACR TI-RADS і Bosniak 2019','**Якість плану:** CI RTOG, CI Paddick, HI (ICRU 83) і GI Paddick у вікні DVH; калькулятор EQD2/BED; FWHM, півтінь 20-80% і площинність на профілях','**Сеанс і порядок:** вимірювання, мітки й намальовані структури зберігаються в JSON і відновлюються; групування за пацієнтом і дослідженням у панелі серій'],
'az':['**Profil, 3D kursor, əyrilər:** xətkeş boyunca profil qrafiki, şəbəkədə 3D kursor (eyni istinad sistemindəki xanalar eyni nöqtəyə keçir), dinamik MR zaman-intensivlik əyrisi (Tip I/II/III), Dixon yağ payı, fırlanan 3D MIP, PSA sıxlığı, ACR TI-RADS və Bosniak 2019 kalkulyatorları','**Plan keyfiyyəti:** DVH pəncərəsində CI RTOG, CI Paddick, HI (ICRU 83) və GI Paddick; EQD2/BED kalkulyatoru; profildə FWHM, 20-80% penumbra və yastılıq','**Sessiya və nizam:** ölçmələr, işarələr və çəkilmiş strukturlar JSON kimi saxlanılır və bərpa olunur; seriya panelində xəstə və müayinə üzrə qruplaşdırma'],
}
for _k,_v in FEATS_V7EK.items():
    if _k in L:L[_k]['feats']=L[_k]['feats'][:14]+_v
FEATS_V8={'tr': '**V.8 radyoterapi:** hasta QA gamma analizi (PTW VeriSoft .mcc ölçümü ↔ RTDOSE, otomatik eşleştirme, ayarlanabilir kriterler, VeriSoft benzeri rapor), doz toplama (aynı ve farklı BT, otomatik rijit füzyon, EQD2), DVH düğmesi ve eğriye tıklayınca yapının doz/hacim değeri, VMAT arkları, yazılan dozu gösterme, bölüm bölüm kullanım kılavuzu', 'en': '**V.8 radiotherapy:** patient QA gamma analysis (PTW VeriSoft .mcc measurement ↔ RTDOSE, automatic alignment, adjustable criteria, VeriSoft-like report), dose summation (same and different CTs, automatic rigid registration, EQD2), DVH button and structure dose/volume on curve click, VMAT arcs, show a typed dose level, section-by-section user guide', 'zh': '**V.8 放疗：**患者 QA gamma 分析（PTW VeriSoft .mcc 测量 ↔ RTDOSE，自动对齐，标准可调，类似 VeriSoft 的报告）、剂量叠加（同一及不同 CT，自动刚性配准，EQD2）、DVH 按钮及点击曲线显示结构剂量/体积、VMAT 弧、显示输入的剂量水平、分章节使用指南', 'hi': '**V.8 रेडियोथेरेपी:** रोगी QA गामा विश्लेषण (PTW VeriSoft .mcc माप ↔ RTDOSE, स्वचालित संरेखण, समायोज्य मानदंड, VeriSoft जैसी रिपोर्ट), खुराक योग (समान और अलग CT, स्वचालित रिजिड पंजीकरण, EQD2), DVH बटन और वक्र पर क्लिक से संरचना खुराक/आयतन, VMAT आर्क, लिखी गई खुराक दिखाना, अध्याय-वार उपयोग मार्गदर्शिका', 'es': '**V.8 radioterapia:** análisis gamma de QA del paciente (medida PTW VeriSoft .mcc ↔ RTDOSE, alineación automática, criterios ajustables, informe tipo VeriSoft), suma de dosis (misma y distinta TC, registro rígido automático, EQD2), botón DVH y dosis/volumen de la estructura al hacer clic en la curva, arcos VMAT, mostrar un nivel de dosis escrito, guía de uso por secciones', 'ar': '**العلاج الإشعاعي V.8:** تحليل غاما لضمان جودة المريض (قياس PTW VeriSoft .mcc ↔ RTDOSE، مطابقة تلقائية، معايير قابلة للضبط، تقرير مشابه لـ VeriSoft)، جمع الجرعات (نفس التصوير ومختلفه، تسجيل صلب تلقائي، EQD2)، زر DVH وجرعة/حجم البنية بالنقر على المنحنى، أقواس VMAT، عرض جرعة مكتوبة، دليل استخدام مقسم إلى أقسام', 'fr': "**V.8 radiothérapie :** analyse gamma du CQ patient (mesure PTW VeriSoft .mcc ↔ RTDOSE, alignement automatique, critères réglables, rapport de type VeriSoft), sommation de dose (même scanner et scanners différents, recalage rigide automatique, EQD2), bouton DVH et dose/volume de la structure au clic sur la courbe, arcs VMAT, affichage d'un niveau de dose saisi, guide d'utilisation par sections", 'pt': '**V.8 radioterapia:** análise gama de QA do paciente (medida PTW VeriSoft .mcc ↔ RTDOSE, alinhamento automático, critérios ajustáveis, relatório tipo VeriSoft), soma de doses (mesma e diferente TC, registo rígido automático, EQD2), botão DVH e dose/volume da estrutura ao clicar na curva, arcos VMAT, mostrar um nível de dose escrito, guia de utilização por secções', 'ru': '**Лучевая терапия V.8:** гамма-анализ QA пациента (измерение PTW VeriSoft .mcc ↔ RTDOSE, автосовмещение, настраиваемые критерии, отчёт как в VeriSoft), суммирование доз (та же и разные КТ, автоматическая жёсткая регистрация, EQD2), кнопка DVH и доза/объём структуры по щелчку на кривой, VMAT-арки, показ введённого уровня дозы, руководство по разделам', 'de': '**V.8 Strahlentherapie:** Gamma-Analyse für Patienten-QA (PTW-VeriSoft-.mcc-Messung ↔ RTDOSE, automatische Ausrichtung, einstellbare Kriterien, VeriSoft-ähnlicher Bericht), Dosissummation (gleiches und verschiedene CTs, automatische rigide Registrierung, EQD2), DVH-Schaltfläche und Dosis/Volumen der Struktur per Klick auf die Kurve, VMAT-Bögen, Anzeige einer eingegebenen Dosisstufe, Benutzerhandbuch nach Abschnitten', 'ja': '**V.8 放射線治療:** 患者 QA ガンマ解析（PTW VeriSoft .mcc 測定 ↔ RTDOSE、自動位置合わせ、調整可能な基準、VeriSoft に似たレポート）、線量合算（同一・異なる CT、自動剛体レジストレーション、EQD2）、DVH ボタンと曲線クリックで構造の線量/体積、VMAT アーク、入力した線量レベルの表示、章ごとの使用説明書', 'fa': '**پرتودرمانی V.8:** تحلیل گامای QA بیمار (اندازه\u200cگیری PTW VeriSoft .mcc ↔ RTDOSE، تطبیق خودکار، معیارهای قابل تنظیم، گزارش شبیه VeriSoft)، جمع دوز (CT یکسان و متفاوت، ثبت صلب خودکار، EQD2)، دکمهٔ DVH و دوز/حجم ساختار با کلیک روی منحنی، کمان\u200cهای VMAT، نمایش سطح دوز نوشته\u200cشده، راهنمای استفادهٔ بخش به بخش', 'ko': '**V.8 방사선치료:** 환자 QA 감마 분석(PTW VeriSoft .mcc 측정 ↔ RTDOSE, 자동 정렬, 조정 가능한 기준, VeriSoft와 비슷한 보고서), 선량 합산(같은/다른 CT, 자동 강체 정합, EQD2), DVH 버튼과 곡선 클릭 시 구조물 선량/체적, VMAT 아크, 입력한 선량 수준 표시, 장별 사용 설명서', 'it': "**V.8 radioterapia:** analisi gamma della QA paziente (misura PTW VeriSoft .mcc ↔ RTDOSE, allineamento automatico, criteri regolabili, report simile a VeriSoft), somma di dose (stessa TC e TC diverse, registrazione rigida automatica, EQD2), pulsante DVH e dose/volume della struttura con clic sulla curva, archi VMAT, visualizzazione di un livello di dose digitato, guida all'uso per sezioni", 'pl': '**V.8 radioterapia:** analiza gamma QA pacjenta (pomiar PTW VeriSoft .mcc ↔ RTDOSE, automatyczne dopasowanie, ustawiane kryteria, raport podobny do VeriSoft), sumowanie dawek (ta sama i różne TK, automatyczna rejestracja sztywna, EQD2), przycisk DVH i dawka/objętość struktury po kliknięciu krzywej, łuki VMAT, pokazanie wpisanego poziomu dawki, instrukcja obsługi w rozdziałach', 'uk': "**Променева терапія V.8:** гамма-аналіз QA пацієнта (вимірювання PTW VeriSoft .mcc ↔ RTDOSE, автосуміщення, налаштовувані критерії, звіт як у VeriSoft), сумування доз (та сама й різні КТ, автоматична жорстка реєстрація, EQD2), кнопка DVH і доза/об'єм структури клацанням на кривій, VMAT-дуги, показ введеного рівня дози, посібник за розділами", 'az': '**V.8 radioterapiya:** xəstə QA qamma analizi (PTW VeriSoft .mcc ölçməsi ↔ RTDOSE, avtomatik uyğunlaşdırma, tənzimlənən meyarlar, VeriSoft-a bənzər hesabat), doza toplama (eyni və fərqli KT, avtomatik rigid füzyon, EQD2), DVH düyməsi və əyriyə kliklə strukturun doza/həcmi, VMAT qövsləri, yazılan doza səviyyəsini göstərmə, bölmə-bölmə istifadə təlimatı'}
for _k,_v in FEATS_V8.items():
    if _k in L:L[_k]['feats']=L[_k]['feats'][:17]+[_v]
FEATS_V9={'tr': '**V.9 · Film QA (Tomoterapi)**: TG-148 film testleri TIFF taramasından analiz edilir: ışın düzlemi ve çene dönmesi (Beam Planarity / Jaw Twist), alan merkezi ve çene ayarı (Field Center vs Jaw Setting), MLC dönmesi ve dönme merkezi (MLC Twist / Center of Rotation), tavan lazeri (Overhead Laser). TG-148 toleranslarıyla geçti/kaldı, film üzerinde işaret tıklama (işarete yapıştırma ve büyüteçle), RIT benzeri rapor. RIT ile karşılaştırmada fark ışın düzleminde ±0,1 mm, MLC ve alan merkezinde 0,03-0,06 mm.', 'en': '**V.9 · Film QA (TomoTherapy)**: TG-148 film tests are analysed from a TIFF scan: Beam Planarity / Jaw Twist, Field Center vs Jaw Setting, MLC Twist / Center of Rotation, Overhead Laser. Pass/fail against TG-148 tolerances, clicking marks on the film (with snapping and a magnifier), RIT-like report. Compared with RIT the difference is ±0.1 mm for beam planarity and 0.03-0.06 mm for MLC and field centre.', 'de': '**V.9 · Film-QA (TomoTherapy)**: TG-148-Filmtests werden aus einem TIFF-Scan ausgewertet: Strahlebenheit und Blendenverdrehung (Beam Planarity / Jaw Twist), Feldmitte vs. Blendeneinstellung (Field Center vs Jaw Setting), MLC-Verdrehung und Rotationszentrum (MLC Twist / Center of Rotation), Deckenlaser (Overhead Laser). Bestanden/nicht bestanden nach TG-148, Markierungen per Klick auf den Film (mit Einrasten und Lupe), RIT-ähnlicher Bericht. Abweichung zu RIT: ±0,1 mm bei der Strahlebenheit, 0,03-0,06 mm bei MLC und Feldmitte.', 'ko': '**V.9 · 필름 QA (토모테라피)**: TIFF 스캔으로 TG-148 필름 테스트를 분석합니다: 빔 평면성과 조 비틀림(Beam Planarity / Jaw Twist), 조 설정별 조사야 중심(Field Center vs Jaw Setting), MLC 비틀림과 회전 중심(MLC Twist / Center of Rotation), 천장 레이저(Overhead Laser). TG-148 허용 오차로 통과/불합격, 필름 위 표시 클릭(자동 맞춤과 돋보기), RIT와 비슷한 보고서. RIT 대비 차이는 빔 평면성 ±0.1 mm, MLC와 조사야 중심 0.03-0.06 mm.', 'ja': '**V.9 · フィルム QA（トモセラピー）**: TIFF スキャンから TG-148 フィルムテストを解析します: ビーム平面性とジョーのねじれ（Beam Planarity / Jaw Twist）、ジョー設定と照射野中心（Field Center vs Jaw Setting）、MLC のねじれと回転中心（MLC Twist / Center of Rotation）、天井レーザー（Overhead Laser）。TG-148 許容値で合否判定、フィルム上のマーククリック（吸着とルーペ付き）、RIT に似たレポート。RIT との差はビーム平面性 ±0.1 mm、MLC と照射野中心 0.03-0.06 mm。', 'ru': '**V.9 · QA плёнки (томотерапия)**: тесты TG-148 анализируются по скану TIFF: планарность пучка и поворот шторок (Beam Planarity / Jaw Twist), центр поля и установка шторок (Field Center vs Jaw Setting), поворот MLC и центр вращения (MLC Twist / Center of Rotation), потолочный лазер (Overhead Laser). Прошло/не прошло по допускам TG-148, метки щелчком по плёнке (с привязкой и лупой), отчёт как в RIT. Отличие от RIT: ±0,1 мм для планарности, 0,03-0,06 мм для MLC и центра поля.', 'es': '**V.9 · QA con película (TomoTherapy)**: se analizan las pruebas TG-148 a partir de un escaneo TIFF: planaridad del haz y giro de mandíbulas (Beam Planarity / Jaw Twist), centro de campo frente a ajuste de mandíbulas (Field Center vs Jaw Setting), giro del MLC y centro de rotación (MLC Twist / Center of Rotation), láser cenital (Overhead Laser). Apto/no apto según TG-148, marcas con clic en la película (con ajuste y lupa), informe tipo RIT. Diferencia con RIT: ±0,1 mm en planaridad, 0,03-0,06 mm en MLC y centro de campo.', 'fr': "**V.9 · CQ film (TomoTherapy)** : les tests TG-148 sont analysés à partir d'une numérisation TIFF : planéité du faisceau et torsion des mâchoires (Beam Planarity / Jaw Twist), centre de champ vs réglage des mâchoires (Field Center vs Jaw Setting), torsion du MLC et centre de rotation (MLC Twist / Center of Rotation), laser du plafond (Overhead Laser). Conforme/non conforme selon TG-148, repères par clic sur le film (avec aimantation et loupe), rapport de type RIT. Écart avec RIT : ±0,1 mm pour la planéité, 0,03-0,06 mm pour le MLC et le centre de champ.", 'pt': '**V.9 · QA com filme (TomoTherapy)**: os testes TG-148 são analisados a partir de uma digitalização TIFF: planaridade do feixe e torção das mandíbulas (Beam Planarity / Jaw Twist), centro do campo vs ajuste das mandíbulas (Field Center vs Jaw Setting), torção do MLC e centro de rotação (MLC Twist / Center of Rotation), laser do teto (Overhead Laser). Aprovado/reprovado segundo TG-148, marcas por clique no filme (com ajuste e lupa), relatório tipo RIT. Diferença do RIT: ±0,1 mm na planaridade, 0,03-0,06 mm no MLC e centro do campo.', 'it': '**V.9 · QA con pellicola (TomoTherapy)**: i test TG-148 vengono analizzati da una scansione TIFF: planarità del fascio e torsione delle ganasce (Beam Planarity / Jaw Twist), centro del campo vs impostazione ganasce (Field Center vs Jaw Setting), torsione MLC e centro di rotazione (MLC Twist / Center of Rotation), laser a soffitto (Overhead Laser). Superato/non superato secondo TG-148, segni con clic sulla pellicola (con aggancio e lente), report simile a RIT. Differenza da RIT: ±0,1 mm per la planarità, 0,03-0,06 mm per MLC e centro del campo.', 'zh': '**V.9 · 胶片 QA（螺旋断层）**：从 TIFF 扫描分析 TG-148 胶片测试：射束平面度与准直器扭转（Beam Planarity / Jaw Twist）、射野中心与准直器设置（Field Center vs Jaw Setting）、MLC 扭转与旋转中心（MLC Twist / Center of Rotation）、顶部激光（Overhead Laser）。按 TG-148 容差判定通过/未通过，在胶片上点击标记（自动吸附和放大镜），类似 RIT 的报告。与 RIT 相比，射束平面度差 ±0.1 mm，MLC 与射野中心差 0.03-0.06 mm。', 'ar': '**V.9 · ضمان الجودة بالفيلم (TomoTherapy)**: تُحلل اختبارات TG-148 من مسح TIFF: استواء الحزمة والتواء الفكين (Beam Planarity / Jaw Twist)، مركز الحقل مقابل ضبط الفكين (Field Center vs Jaw Setting)، التواء MLC ومركز الدوران (MLC Twist / Center of Rotation)، الليزر العلوي (Overhead Laser). نجاح/رسوب وفق تفاوت TG-148، والعلامات بالنقر على الفيلم (مع الالتصاق والعدسة)، وتقرير مشابه لـ RIT. الفرق عن RIT: ±0.1 مم في الاستواء و0.03-0.06 مم في MLC ومركز الحقل.', 'fa': '**V.9 · QA فیلم (توموتراپی)**: آزمون\u200cهای فیلم TG-148 از اسکن TIFF تحلیل می\u200cشوند: مسطح بودن پرتو و چرخش فک (Beam Planarity / Jaw Twist)، مرکز میدان در برابر تنظیم فک (Field Center vs Jaw Setting)، چرخش MLC و مرکز دوران (MLC Twist / Center of Rotation)، لیزر سقفی (Overhead Laser). قبول/رد با رواداری TG-148، کلیک نشانه روی فیلم (با چسبیدن خودکار و ذره\u200cبین)، گزارش شبیه RIT. اختلاف با RIT: ±0٫1 میلی\u200cمتر در مسطح بودن پرتو و 0٫03-0٫06 میلی\u200cمتر در MLC و مرکز میدان.', 'az': '**V.9 · Film QA (Tomoterapiya)**: TG-148 film testləri TIFF skanından təhlil olunur: şüa müstəviliyi və çənə burulması (Beam Planarity / Jaw Twist), sahə mərkəzi və çənə ayarı (Field Center vs Jaw Setting), MLC burulması və fırlanma mərkəzi (MLC Twist / Center of Rotation), tavan lazeri (Overhead Laser). TG-148 tolerantlığı ilə keçdi/keçmədi, filmə klikləməklə işarə (yapışdırma və böyüdücü ilə), RIT-ə bənzər hesabat. RIT ilə fərq: şüa müstəviliyində ±0,1 mm, MLC və sahə mərkəzində 0,03-0,06 mm.', 'uk': "**V.9 · QA плівки (томотерапія)**: тести TG-148 аналізуються зі скану TIFF: площинність пучка та поворот шторок (Beam Planarity / Jaw Twist), центр поля та встановлення шторок (Field Center vs Jaw Setting), поворот MLC та центр обертання (MLC Twist / Center of Rotation), стельовий лазер (Overhead Laser). Пройдено/не пройдено за допусками TG-148, мітки клацанням по плівці (з прив'язкою та лупою), звіт як у RIT. Відмінність від RIT: ±0,1 мм для площинності, 0,03-0,06 мм для MLC і центру поля.", 'pl': '**V.9 · QA filmowe (TomoTherapy)**: testy filmowe TG-148 są analizowane ze skanu TIFF: płaskość wiązki i skręt szczęk (Beam Planarity / Jaw Twist), środek pola a ustawienie szczęk (Field Center vs Jaw Setting), skręt MLC i środek obrotu (MLC Twist / Center of Rotation), laser sufitowy (Overhead Laser). Zaliczone/niezaliczone wg tolerancji TG-148, znaczniki klikane na filmie (z przyciąganiem i lupą), raport podobny do RIT. Różnica względem RIT: ±0,1 mm dla płaskości, 0,03-0,06 mm dla MLC i środka pola.', 'hi': '**V.9 · फ़िल्म QA (टोमोथेरेपी)**: TIFF स्कैन से TG-148 फ़िल्म परीक्षणों का विश्लेषण: बीम समतलता और जॉ ट्विस्ट (Beam Planarity / Jaw Twist), फ़ील्ड केंद्र बनाम जॉ सेटिंग (Field Center vs Jaw Setting), MLC ट्विस्ट और घूर्णन केंद्र (MLC Twist / Center of Rotation), ओवरहेड लेज़र (Overhead Laser)। TG-148 सहनशीलता से उत्तीर्ण/अनुत्तीर्ण, फ़िल्म पर क्लिक से चिह्न (स्नैप और आवर्धक के साथ), RIT जैसी रिपोर्ट। RIT से अंतर: बीम समतलता में ±0.1 mm, MLC और फ़ील्ड केंद्र में 0.03-0.06 mm।'}
for _k,_v in FEATS_V9.items():
    if _k in L:L[_k]['feats']=L[_k]['feats'][:18]+[_v]
FEATS_V10={
 'tr': '**V.10 · 4D-CT, Portal QA (EPID), Web Worker, Canlı Renk/Profil Çekmecesi, PERCIST SUVpeak & Tam DICOM QC**: Solunum fazlı **4D-CT** (3 düzlem + 4D-MIP/AIP/MinIP); Varian EPID **Portal Dozimetri QA** (AAPM TG-218 2B gamma); **CD/DVD DICOMDIR** seçici & **Yeni Sekme**; çok çekirdekli **Web Worker** (otomatik yedekli); iPhone/Samsung Galaxy mobil arayüzü; görüntüyü kapatmayan canlı yan/alt **Renk / Profil** çekmecesi (**22 tıbbi LUT**, **5 VOI eğrisi**, **Netlik**, **BT/CBCT/MR/PET 1–6 kısayolları**, özel profil); PET kürede PERCIST **1 cm³ SUVpeak** (`< 1 cm³` küçük lezyon notuyla); iç içe `SQ` & private etiketli **Tam DICOM Dökümü**, özelleştirilebilir **QC etiket grupları** (PET/EARL, BT/CBCT, MR + özel) ve **Boylamsal QC Etiket Karşılaştırması**.',
 'en': '**V.10 · 4D-CT, Portal QA (EPID), Web Worker, Live Color/Profile Drawer, PERCIST SUVpeak & Full DICOM QC**: respiratory-phase **4D-CT** (3-plane + 4D-MIP/AIP/MinIP); Varian EPID **Portal Dosimetry QA** (AAPM TG-218 2D gamma); **CD/DVD DICOMDIR** picker & **New Tab**; multi-core **Web Worker** loader with main-thread fallback; dedicated iPhone & Samsung Galaxy mobile UI; non-blocking live side/bottom **Color / Profile** drawer (**22 medical LUTs**, **5 VOI tone curves**, **Clarity**, **CT/CBCT/MR/PET 1–6 shortcuts**, custom palette editor); PERCIST **1 cm³ SUVpeak** (with `< 1 cm³` clinical nuance note); **Full DICOM Dump** (recursive nested `SQ` & private tags), customizable **QC tag groups** (PET/EARL, CT/CBCT, MR + custom) and side-by-side **Longitudinal QC Tag Comparison**.'
}
FEATS_V11={
 'tr': '**V.11–V.11.2 · İleri Radyoterapi, Nükleer Tıp, Fizik QC & TPS Harmonizer (Eclipse / Monaco)**: Canlı **Colorbar** (HU/SUV/Gy), çoklu seri fiziksel imleç probu, ızgarada **aynı fiziksel ölçek (`mm=mm`)**, **Perde (Split-Curtain)** & **Dama Tahtası** füzyon, **Plan A | B Yan Yana** senkron doz kıyaslama, kayıtlı **Ekran Düzenleri (Hanging Protocols)**, ekran katmanı **Gauss/Medyan**, saf JS **Hareketli GIF**; **NIfTI-1** (`.nii`/`.nii.gz`) + maske→RTSTRUCT, standart **DICOM RTSTRUCT (`.dcm`) dışa aktarma**, 3–4 nokta **3B Landmark Kabsch/SVD** hizalama, canlı eşikleme + otomatik **BODY**, **3B Marj / Boolean / DSC-HD95-MSD**; fraksiyona duyarlı **AAPM TG-101 / HyTEC / Timmerman** OAR şablonları (`CV` dahil) + tek tıkla **`🎯 Dmax` / `❄ Soğuk`** sıçrama, **BEV & dinamik 60 çift MLC yaprak oynatıcı**, **Gap & Re-RT EQD2** hesaplayıcıları; boylamsal **PERCIST 1.0 & TMTV/TLG**, **Dinamik PET Patlak (`Ki/V0/R²`) & İzotop Bozunma/`Teff`**, **SIRT Y-90 LDM (3B RTDOSE)**, **NEMA IEC / 2B FFT NPS / AAPM TG-220 CT SSDE**; **TPS İçin Hazırla** (Enhanced Multi-Frame `5200,9229/9230`, karışık yönelim ayırma, PS3.16 Ek L `(0018,0015)`, 16-bit Explicit VR LE, `RTSTRUCT` yeniden bağlama, düşük RAM klasöre/ayrı ZIP yazma, Siemens EOF kurtarma) ve yüksek çözünürlüklü 3B anatomik açılış BT/PET fantomu.',
 'en': '**V.11–V.11.2 · Advanced Radiotherapy, Nuclear Medicine, Physics QC & TPS Harmonizer (Eclipse / Monaco)**: Live **Colorbar** (HU/SUV/Gy), multi-series crosshair probe, **same physical scale (`mm=mm`)** in grid, **Split-Curtain** & **Checkerboard** fusion, synchronized **Plan A | B Side-by-Side** dose comparison, saved **Hanging Protocols**, display-layer **Gaussian/Median**, pure-JS **Animated GIF**; **NIfTI-1** (`.nii`/`.nii.gz`) + mask→RTSTRUCT, standards-compliant **DICOM RTSTRUCT (`.dcm`) export**, 3–4 point **3D Landmark Kabsch/SVD** registration, live thresholding + auto **BODY**, **3D Margin / Boolean / DSC-HD95-MSD**; fraction-aware **AAPM TG-101 / HyTEC / Timmerman** OAR templates (incl. `CV`) + one-click **`🎯 Dmax` / `❄ Coldspot`** jump, **BEV & dynamic 60-pair MLC leaf player**, **Gap & Re-RT EQD2** calculators; longitudinal **PERCIST 1.0 & TMTV/TLG**, **Dynamic PET Patlak (`Ki/V0/R²`) & Isotope Decay/`Teff`**, **SIRT Y-90 LDM (3D RTDOSE)**, **NEMA IEC / 2D FFT NPS / AAPM TG-220 CT SSDE**; **Prepare for TPS** (Enhanced Multi-Frame `5200,9229/9230`, mixed orientation split, PS3.16 Annex L `(0018,0015)`, 16-bit Explicit VR LE, `RTSTRUCT` relinking, low-RAM folder/per-series ZIP, Siemens EOF recovery) and high-res 3D anatomical startup CT/PET phantom.'
}
FEATS_V12={
 'tr': '**V.12–V.12.6 · Akışlı Patoloji WSI, DICOM SEG/SR/PDF/REG/GSPS, 3B Hacim, Etiket Düzenleyici & WebGL2 GPU**: Sıfır-RAM `File.slice()` **Streaming Tiled DICOM WSI (`SM`)** motoru (EOT/BOT/akışlı tarama, çok katmanlı piramit, `250` karoluk LRU, komşu ön-yükleme, minimap); **5 katmanlı yedekli hızlandırma** (Zero-Copy 16-bit LE, paralel Web Worker çok-kareli çözme, **WebGL2 GPU** fragment shader); **DICOM SEG** içe/dışa aktarma, **SR / gömülü PDF** görüntüleyici, etkileşimli **3B Hacim & Yüzey (MIP/DVR)**, **DICOM REG / DVF**, **Genel Amaçlı PS3.15 Anonimleştirici**, **GSPS (`PR`)** sunum durumu, **DICOM Etiket Düzenleyici (`Ctrl+Shift+T`)**, yüksek zoom **Piksel Değer Izgarası** ve **Bantlı Profil + 1B FFT** spektrumu.',
 'en': '**V.12–V.12.6 · Streaming Pathology WSI, DICOM SEG/SR/PDF/REG/GSPS, 3D Volume, Tag Editor & WebGL2 GPU**: Zero-RAM `File.slice()` **Streaming Tiled DICOM WSI (`SM`)** engine (EOT/BOT/streaming scan, multi-resolution pyramid, `250`-tile LRU, neighbor prefetch, minimap); **5-layer fail-safe acceleration** (Zero-Copy 16-bit LE, parallel Web Worker multi-frame decode, **WebGL2 GPU** fragment shader); **DICOM SEG** import/export, **SR / embedded PDF** viewer, interactive **3D Volume & Surface (MIP/DVR)**, **DICOM REG / DVF**, **General-Purpose PS3.15 Anonymizer**, **GSPS (`PR`)** presentation state, **DICOM Tag Editor (`Ctrl+Shift+T`)**, high-zoom **Pixel-Value Grid**, and **Band Profile + 1D FFT** spectrum.',
 'zh': '**V.12–V.12.6 · 流式病理 WSI、DICOM SEG/SR/PDF/REG/GSPS、3D 体绘制、标签编辑器与 WebGL2 GPU**：零内存 `File.slice()` **流式分块 DICOM WSI (`SM`)** 引擎（EOT/BOT、多分辨率金字塔、250 瓦片 LRU、邻域预取、缩略图导航）；**5 层容错加速**（零拷贝 16 位、并行 Web Worker 多帧解码、**WebGL2 GPU** 着色器）；**DICOM SEG** 导入/导出、**SR/嵌入式 PDF**、交互式 **3D 体/面渲染**、**DICOM REG/DVF**、**PS3.15 匿名化**、**GSPS (`PR`)**、**DICOM 标签编辑器 (`Ctrl+Shift+T`)**、**像素值网格**与 **1D FFT 剖面频谱**。',
 'hi': '**V.12–V.12.6 · स्ट्रीमिंग पैथोलॉजी WSI, DICOM SEG/SR/PDF/REG/GSPS, 3D वॉल्यूम, टैग एडिटर और WebGL2 GPU**: शून्य-RAM `File.slice()` **स्ट्रीमिंग टाइल्ड DICOM WSI (`SM`)** इंजन (EOT/BOT, मल्टी-रेज़ोल्यूशन पिरामिड, 250-टाइल LRU, मिनीमैप); **5-स्तरीय सुरक्षित त्वरण** (Zero-Copy 16-bit, पैरेलल Web Worker, **WebGL2 GPU** शेडर); **DICOM SEG**, **SR/PDF**, **3D वॉल्यूम/सरफ़ेस**, **DICOM REG/DVF**, **PS3.15 एनोनिमाइज़र**, **GSPS (`PR`)**, **DICOM टैग एडिटर (`Ctrl+Shift+T`)**, **पिक्सेल-मान ग्रिड** और **1D FFT प्रोफ़ाइल**।',
 'es': '**V.12–V.12.6 · Patología WSI en streaming, DICOM SEG/SR/PDF/REG/GSPS, Volumen 3D, Editor de etiquetas y WebGL2 GPU**: Motor **Streaming Tiled DICOM WSI (`SM`)** sin carga en RAM (`File.slice()`, EOT/BOT, pirámide multirresolución, caché LRU de 250 mosaicos, minimapa); **aceleración segura de 5 capas** (Zero-Copy 16-bit, Web Worker paralelo, shader **WebGL2 GPU**); **DICOM SEG**, **SR/PDF**, **Volumen y Superficie 3D**, **DICOM REG/DVF**, **Anonimizador PS3.15**, **GSPS (`PR`)**, **Editor de etiquetas DICOM (`Ctrl+Shift+T`)**, **Cuadrícula de valores de píxel** y **Perfil de banda + FFT 1D**.',
 'ar': '**V.12–V.12.6 · باثولوجيا WSI بالبث، DICOM SEG/SR/PDF/REG/GSPS، عرض ثلاثي الأبعاد، محرر الوسوم وWebGL2 GPU**: محرك **DICOM WSI (`SM`)** بالبث دون استهلاك الذاكرة (`File.slice()`، EOT/BOT، هرم متعدد الدقة، ذاكرة LRU لـ 250 بلاطة، خريطة مصغرة)؛ **تسريع آمن من 5 طبقات** (Zero-Copy 16-bit، Web Worker متوازٍ، مظلل **WebGL2 GPU**)؛ **DICOM SEG**، **SR/PDF**، **حجم وسطح 3D**، **DICOM REG/DVF**، **إخفاء الهوية PS3.15**، **GSPS (`PR`)**، **محرر وسوم DICOM (`Ctrl+Shift+T`)**، **شبكة قيم البكسل** و**ملف 1D FFT**.',
 'fr': '**V.12–V.12.6 · Pathologie WSI en streaming, DICOM SEG/SR/PDF/REG/GSPS, Volume 3D, Éditeur de balises et WebGL2 GPU** : Moteur **Streaming Tiled DICOM WSI (`SM`)** sans chargement RAM (`File.slice()`, EOT/BOT, pyramide multi-résolution, cache LRU de 250 tuiles, minicarte) ; **accélération sécurisée à 5 couches** (Zero-Copy 16 bits, Web Worker parallèle, shader **WebGL2 GPU**) ; **DICOM SEG**, **SR/PDF**, **Volume et Surface 3D**, **DICOM REG/DVF**, **Anonymiseur PS3.15**, **GSPS (`PR`)**, **Éditeur de balises DICOM (`Ctrl+Shift+T`)**, **Grille de valeurs de pixels** et **Profil en bande + FFT 1D**.',
 'pt': '**V.12–V.12.6 · Patologia WSI em streaming, DICOM SEG/SR/PDF/REG/GSPS, Volume 3D, Editor de tags e WebGL2 GPU**: Motor **Streaming Tiled DICOM WSI (`SM`)** com zero RAM (`File.slice()`, EOT/BOT, pirâmide multirresolução, cache LRU de 250 blocos, minimapa); **aceleração segura em 5 camadas** (Zero-Copy 16-bit, Web Worker paralelo, shader **WebGL2 GPU**); **DICOM SEG**, **SR/PDF**, **Volume e Superfície 3D**, **DICOM REG/DVF**, **Anonimizador PS3.15**, **GSPS (`PR`)**, **Editor de tags DICOM (`Ctrl+Shift+T`)**, **Grade de valores de pixel** e **Perfil em faixa + FFT 1D**.',
 'ru': '**V.12–V.12.6 · Потоковый WSI-патология, DICOM SEG/SR/PDF/REG/GSPS, 3D-объём, Редактор тегов и WebGL2 GPU**: Потоковый тайловый движок **DICOM WSI (`SM`)** с нулевым расходом ОЗУ (`File.slice()`, EOT/BOT, пирамида разрешений, LRU-кэш 250 тайлов, миникарта); **5-уровневое отказоустойчивое ускорение** (Zero-Copy 16-бит, параллельные Web Worker, шейдер **WebGL2 GPU**); **DICOM SEG**, **SR/PDF**, **3D-объём и поверхность**, **DICOM REG/DVF**, **Анонимизатор PS3.15**, **GSPS (`PR`)**, **Редактор тегов DICOM (`Ctrl+Shift+T`)**, **Сетка значений пикселей** и **Профиль с полосой + 1D FFT**.',
 'de': '**V.12–V.12.6 · Streaming-Pathologie-WSI, DICOM SEG/SR/PDF/REG/GSPS, 3D-Volumen, Tag-Editor & WebGL2 GPU**: Zero-RAM `File.slice()` **Streaming Tiled DICOM WSI (`SM`)**-Engine (EOT/BOT, Multi-Resolution-Pyramide, 250-Kachel-LRU, Minimap); **5-stufige ausfallsichere Beschleunigung** (Zero-Copy 16-Bit, parallele Web Worker, **WebGL2-GPU**-Shader); **DICOM SEG**, **SR/PDF**, **3D-Volumen & Oberfläche**, **DICOM REG/DVF**, **PS3.15-Anonymisierer**, **GSPS (`PR`)**, **DICOM-Tag-Editor (`Ctrl+Shift+T`)**, **Pixelwert-Raster** und **Bandprofil + 1D-FFT**.',
 'ja': '**V.12–V.12.6 · ストリーミング病理 WSI・DICOM SEG/SR/PDF/REG/GSPS・3D ボリューム・タグ編集・WebGL2 GPU**：ゼロ RAM `File.slice()` **ストリーミングタイル DICOM WSI (`SM`)** エンジン（EOT/BOT、マルチ解像度ピラミッド、250 タイル LRU、ミニマップ）；**5 層フェイルセーフ高速化**（Zero-Copy 16bit、並列 Web Worker、**WebGL2 GPU** シェーダ）；**DICOM SEG**、**SR/PDF**、**3D ボリューム/サーフェス**、**DICOM REG/DVF**、**PS3.15 匿名化**、**GSPS (`PR`)**、**DICOM タグ編集 (`Ctrl+Shift+T`)**、**ピクセル値グリッド**、**1D FFT プロファイル**。',
 'fa': '**V.12–V.12.6 · پاتولوژی WSI جریانی، DICOM SEG/SR/PDF/REG/GSPS، حجم سه‌بعدی، ویرایشگر برچسب و WebGL2 GPU**: موتور **DICOM WSI (`SM`)** بدون اشغال رم (`File.slice()`، EOT/BOT، هرم چندوضوحی، کش LRU ۲۵۰ کاشی، نقشه کوچک)؛ **شتاب‌دهی ایمن ۵ لایه** (Zero-Copy 16-bit، Web Worker موازی، شیدر **WebGL2 GPU**)؛ **DICOM SEG**، **SR/PDF**، **حجم و سطح 3D**، **DICOM REG/DVF**، **ناشناس‌ساز PS3.15**، **GSPS (`PR`)**، **ویرایشگر تگ DICOM (`Ctrl+Shift+T`)**، **شبکه مقادیر پیکسل** و **پروفیل 1D FFT**.',
 'ko': '**V.12–V.12.6 · 스트리밍 병리 WSI, DICOM SEG/SR/PDF/REG/GSPS, 3D 볼륨, 태그 편집기 및 WebGL2 GPU**: 제로 RAM `File.slice()` **스트리밍 타일 DICOM WSI (`SM`)** 엔진(EOT/BOT, 다중 해상도 피라미드, 250 타일 LRU, 미니맵); **5단계 안전 가속**(Zero-Copy 16비트, 병렬 Web Worker, **WebGL2 GPU** 셰이더); **DICOM SEG**, **SR/PDF**, **3D 볼륨/표면**, **DICOM REG/DVF**, **PS3.15 익명화**, **GSPS (`PR`)**, **DICOM 태그 편집기 (`Ctrl+Shift+T`)**, **픽셀 값 격자**, **1D FFT 프로파일**.',
 'it': '**V.12–V.12.6 · Patologia WSI in streaming, DICOM SEG/SR/PDF/REG/GSPS, Volume 3D, Editor Tag e WebGL2 GPU**: Motore **Streaming Tiled DICOM WSI (`SM`)** zero-RAM (`File.slice()`, EOT/BOT, piramide multirisoluzione, cache LRU 250 tile, minimappa); **accelerazione sicura a 5 livelli** (Zero-Copy 16-bit, Web Worker paralleli, shader **WebGL2 GPU**); **DICOM SEG**, **SR/PDF**, **Volume e Superficie 3D**, **DICOM REG/DVF**, **Anonimizzatore PS3.15**, **GSPS (`PR`)**, **Editor Tag DICOM (`Ctrl+Shift+T`)**, **Griglia valori pixel** e **Profilo a banda + FFT 1D**.',
 'pl': '**V.12–V.12.6 · Patologia WSI strumieniowa, DICOM SEG/SR/PDF/REG/GSPS, Wolumen 3D, Edytor tagów i WebGL2 GPU**: Silnik **Streaming Tiled DICOM WSI (`SM`)** bez ładowania do RAM (`File.slice()`, EOT/BOT, piramida wielorozdzielcza, pamięć LRU 250 kafelków, minimapa); **5-warstwowe bezpieczne przyspieszenie** (Zero-Copy 16-bit, równoległe Web Workery, shader **WebGL2 GPU**); **DICOM SEG**, **SR/PDF**, **Wolumen i Powierzchnia 3D**, **DICOM REG/DVF**, **Anonimizator PS3.15**, **GSPS (`PR`)**, **Edytor tagów DICOM (`Ctrl+Shift+T`)**, **Siatka wartości pikseli** i **Profil pasmowy + 1D FFT**.',
 'uk': '**V.12–V.12.6 · Потокова патологія WSI, DICOM SEG/SR/PDF/REG/GSPS, 3D-об’єм, Редактор тегів та WebGL2 GPU**: Потоковий тайловий рушій **DICOM WSI (`SM`)** з нульовим витрачанням ОЗП (`File.slice()`, EOT/BOT, піраміда роздільностей, LRU-кеш 250 тайлів, мінікарта); **5-рівневе відмовостійке прискорення** (Zero-Copy 16-біт, паралельні Web Worker, шейдер **WebGL2 GPU**); **DICOM SEG**, **SR/PDF**, **3D-об’єм та поверхня**, **DICOM REG/DVF**, **Анонімізатор PS3.15**, **GSPS (`PR`)**, **Редактор тегів DICOM (`Ctrl+Shift+T`)**, **Сітка значень пікселів** та **Профіль зі смугою + 1D FFT**.',
 'az': '**V.12–V.12.6 · Axınlı Patologiya WSI, DICOM SEG/SR/PDF/REG/GSPS, 3D Həcm, Teq Redaktoru və WebGL2 GPU**: Sıfır-RAM `File.slice()` **Streaming Tiled DICOM WSI (`SM`)** mühərriki (EOT/BOT, çoxsəviyyəli piramida, 250 plitəlik LRU, minimap); **5 qatlı etibarlı sürətləndirmə** (Zero-Copy 16-bit, paralel Web Worker, **WebGL2 GPU** şeyder); **DICOM SEG**, **SR/PDF**, **3D Həcm və Səth**, **DICOM REG/DVF**, **PS3.15 Anonimləşdirici**, **GSPS (`PR`)**, **DICOM Teq Redaktoru (`Ctrl+Shift+T`)**, **Piksel Dəyər Şəbəkəsi** və **Zolaqlı Profil + 1D FFT**.'
}
FEATS_V13={
 'tr': '**V.13 · 6 Yeni Sağlık Görüntüleme Formatı (0 Harici Kütüphane)**: **BigTIFF / Aperio `.svs` / `.ome.tif`** piramit patoloji WSI (sıfır-RAM `File.slice()` → WSI karo motoru); **DICOM Waveform (`12`-derivasyonlu `ECG` / `HD` / `EEG`) + `.edf`/`.edf+`** (milimetrik kırmızı EKG kâğıdı, hız/kazanç & iki noktalı `ms/bpm/mV` kaliper); **DICOM Video (`H.264 / HEVC / MPEG-2`)** oynatıcı (kare-kare ileri/geri, PNG yakalama, MPEG-2 indirme yedeği) + **BTO** çok-kareli kurtarma; **DICOM `OCT (OPT)` + `Fundus (OP)`** senkron görünüm & **µm retina kalınlık cetveli**; **`NRRD` (`.nrrd` gzip), `MetaImage` (`.mha` / `.mhd`+`.raw` zlib)** 3B hacimleri + **3B Yüzey Ağı (`.stl`, `.obj`, DICOM Encapsulated STL/OBJ)**; **DICOM `PMAP`** (`Float32/64` + `RealWorldValueMappingSequence`) ve **Key Object Selection (`KO`)** yer imleri.',
 'en': '**V.13 · 6 New Medical Imaging Formats (Zero External Libraries)**: **BigTIFF / Aperio `.svs` / `.ome.tif`** pyramid pathology WSI (zero-RAM `File.slice()` → WSI tile engine); **DICOM Waveform (12-lead `ECG` / `HD` / `EEG`) + `.edf`/`.edf+`** (millimeter ECG paper, speed/gain & two-point `ms/bpm/mV` caliper); **DICOM Video (`H.264 / HEVC / MPEG-2`)** player (frame stepping, PNG capture, MPEG-2 export fallback) + **BTO** multi-frame recovery; **DICOM `OCT (OPT)` + `Fundus (OP)`** synchronized viewer & **µm retinal thickness ruler**; **`NRRD` (`.nrrd` gzip), `MetaImage` (`.mha` / `.mhd`+`.raw` zlib)** 3D volumes + **3D Surface Mesh (`.stl`, `.obj`, DICOM Encapsulated STL/OBJ)**; **DICOM `PMAP`** (`Float32/64` + `RealWorldValueMappingSequence`) and **Key Object Selection (`KO`)** bookmarks.',
 'zh': '**V.13 · 新增 6 大医学影像格式（零外部库）**：**BigTIFF / Aperio `.svs` / `.ome.tif`** 金字塔病理 WSI；**DICOM 波形（12 导联 `ECG`/EEG）与 `.edf`**（毫米级心电图纸与双点 `ms/bpm/mV` 卡尺）；**DICOM 视频（`H.264/HEVC/MPEG-2`）**播放器与逐帧捕获；**DICOM `OCT (OPT)` + 眼底 `Fundus (OP)`** 同步浏览与微米级视网膜测厚；**`NRRD`、MetaImage（`.mha`/`.mhd`+`.raw`）** 3D 体数据与 **3D 网格（`.stl`/`.obj`/DICOM 封装 STL）**；**DICOM `PMAP`**（浮点参数图 + RWV）与 **Key Object (`KO`)** 关键图像书签。',
 'hi': '**V.13 · 6 नए मेडिकल इमेजिंग फ़ॉर्मैट (शून्य बाहरी लाइब्रेरी)**: **BigTIFF / Aperio `.svs` / `.ome.tif`** पैथोलॉजी WSI; **DICOM वेवफ़ॉर्म (12-लीड `ECG`/EEG) + `.edf`** (मिलीमीटर ECG पेपर और `ms/bpm/mV` कैलीपर); **DICOM वीडियो (`H.264/HEVC/MPEG-2`)** प्लेयर और फ़्रेम कैप्चर; **DICOM `OCT (OPT)` + `Fundus (OP)`** सिंक व्यू और µm रेटिना मोटाई माप; **`NRRD`, `MetaImage` (`.mha`/`.mhd`+`.raw`)** 3D वॉल्यूम और **3D मेश (`.stl`/`.obj`/Encapsulated STL)**; **DICOM `PMAP`** (`Float32/64` + RWV) और **Key Object (`KO`)** बुकमार्क।',
 'es': '**V.13 · 6 nuevos formatos de imagen médica (cero bibliotecas externas)**: **BigTIFF / Aperio `.svs` / `.ome.tif`** WSI piramidal; **DICOM Waveform (`ECG` 12 derivaciones / EEG) + `.edf`** (papel milimetrado y calibre `ms/bpm/mV`); **DICOM Video (`H.264 / HEVC / MPEG-2`)** con avance cuadro a cuadro y captura PNG; **DICOM `OCT (OPT)` + `Fundus (OP)`** sincronizado con medición retiniana en µm; volúmenes 3D **`NRRD` y `MetaImage` (`.mha`/`.mhd`+`.raw`)** + **Mallas 3D (`.stl`, `.obj`, DICOM Encapsulated STL)**; **DICOM `PMAP`** (`Float32/64` + RWV) y marcadores **Key Object (`KO`)**.',
 'ar': '**V.13 · 6 تنسيقات طبية جديدة (دون أي مكتبات خارجية)**: شرائح الباثولوجيا **BigTIFF / Aperio `.svs` / `.ome.tif`**؛ **موجات DICOM (`ECG` بـ 12 قطباً / EEG) و`.edf`** (ورق تخطيط مليمترّي ومقياس `ms/bpm/mV`)؛ مشغل **فيديو DICOM (`H.264 / HEVC / MPEG-2`)** والتقاط الإطارات؛ **DICOM `OCT (OPT)` + قاع العين `Fundus (OP)`** المتزامن مع قياس سماكة الشبكية بالميكرومتر؛ أحجام **`NRRD` و`MetaImage` (`.mha`/`.mhd`+`.raw`)** وشبكات **3D (`.stl`، `.obj`، DICOM STL)**؛ **DICOM `PMAP`** و**إشارات Key Object (`KO`)**.',
 'fr': '**V.13 · 6 nouveaux formats d’imagerie médicale (zéro bibliothèque externe)** : **BigTIFF / Aperio `.svs` / `.ome.tif`** WSI pyramidal ; **DICOM Waveform (`ECG` 12 dérivations / EEG) + `.edf`** (papier millimétré et pied à coulisse `ms/bpm/mV`) ; **DICOM Vidéo (`H.264 / HEVC / MPEG-2`)** image par image + capture PNG ; **DICOM `OCT (OPT)` + `Fundus (OP)`** synchronisé avec mesure rétinienne en µm ; volumes 3D **`NRRD` et `MetaImage` (`.mha`/`.mhd`+`.raw`)** + **Maillages 3D (`.stl`, `.obj`, DICOM STL)** ; **DICOM `PMAP`** (`Float32/64` + RWV) et signets **Key Object (`KO`)**.',
 'pt': '**V.13 · 6 novos formatos de imagem médica (zero bibliotecas externas)**: **BigTIFF / Aperio `.svs` / `.ome.tif`** WSI piramidal; **DICOM Waveform (`ECG` 12 derivações / EEG) + `.edf`** (papel milimetrado e paquímetro `ms/bpm/mV`); **DICOM Vídeo (`H.264 / HEVC / MPEG-2`)** quadro a quadro + captura PNG; **DICOM `OCT (OPT)` + `Fundus (OP)`** sincronizado com medição retiniana em µm; volumes 3D **`NRRD` e `MetaImage` (`.mha`/`.mhd`+`.raw`)** + **Malhas 3D (`.stl`, `.obj`, DICOM STL)**; **DICOM `PMAP`** (`Float32/64` + RWV) e marcadores **Key Object (`KO`)**.',
 'ru': '**V.13 · 6 новых форматов медицинской визуализации (0 внешних библиотек)**: Пирамидальный **BigTIFF / Aperio `.svs` / `.ome.tif`** WSI; **DICOM Waveform (12-канальная ЭКГ / ЭЭГ) + `.edf`** (миллиметровая сетка и штангенциркуль `ms/bpm/mV`); **DICOM Видео (`H.264 / HEVC / MPEG-2`)** с покадровым просмотром; синхронный **DICOM `OCT (OPT)` + `Fundus (OP)`** с измерением толщины сетчатки в мкм; 3D-объёмы **`NRRD` и `MetaImage` (`.mha`/`.mhd`+`.raw`)** + **3D-сетки (`.stl`, `.obj`, DICOM STL)**; **DICOM `PMAP`** (`Float32/64` + RWV) и закладки **Key Object (`KO`)**.',
 'de': '**V.13 · 6 neue medizinische Bildformate (0 externe Bibliotheken)**: **BigTIFF / Aperio `.svs` / `.ome.tif`** Pyramiden-WSI; **DICOM Waveform (12-Kanal-EKG / EEG) + `.edf`** (Millimeterpapier & `ms/bpm/mV`-Messschieber); **DICOM Video (`H.264 / HEVC / MPEG-2`)** mit Einzelbildschritt & PNG-Export; synchroner **DICOM `OCT (OPT)` + `Fundus (OP)`**-Viewer mit µm-Netzhautdickenmessung; **`NRRD`- & `MetaImage`-3D-Volumen (`.mha`/`.mhd`+`.raw`)** + **3D-Meshes (`.stl`, `.obj`, DICOM STL)**; **DICOM `PMAP`** (`Float32/64` + RWV) und **Key Object (`KO`)**-Lesezeichen.',
 'ja': '**V.13 · 6 つの新医療画像フォーマット（外部ライブラリ不要）**：**BigTIFF / Aperio `.svs` / `.ome.tif`** ピラミッド病理 WSI；**DICOM 波形（12 誘導心電図 `ECG`/EEG）＋`.edf`**（方眼紙表示＆`ms/bpm/mV` キャリパー）；**DICOM 動画（`H.264/HEVC/MPEG-2`）**コマ送り＆PNG 保存；**DICOM `OCT (OPT)` ＋眼底 `Fundus (OP)`** 同期表示＆µm 網膜厚計測；**`NRRD`・`MetaImage`（`.mha`/`.mhd`+`.raw`）** 3D ボリューム＆**3D メッシュ（`.stl`/`.obj`/DICOM STL）**；**DICOM `PMAP`**（浮動小数点＋RWV）＆**Key Object (`KO`)** ブックマーク。',
 'fa': '**V.13 · ۶ قالب جدید تصویربرداری پزشکی (بدون کتابخانه خارجی)**: اسلاید پاتولوژی **BigTIFF / Aperio `.svs` / `.ome.tif`**؛ **شکل‌موج DICOM (`ECG` دوازده لید / EEG) و `.edf`** (کاغذ میلی‌متری و کالیپر `ms/bpm/mV`)؛ پخش‌کننده **ویدئو DICOM (`H.264 / HEVC / MPEG-2`)** فریم‌به‌فریم؛ نمایش همگام **DICOM `OCT (OPT)` + `Fundus (OP)`** با اندازه‌گیری ضخامت شبکیه (µm)؛ حجم‌های **`NRRD` و `MetaImage` (`.mha`/`.mhd`+`.raw`)** + **مش سه‌بعدی (`.stl`، `.obj`، DICOM STL)**؛ **DICOM `PMAP`** و نشانک‌های **Key Object (`KO`)**.',
 'ko': '**V.13 · 6가지 신규 의료 영상 포맷(외부 라이브러리 없음)**: **BigTIFF / Aperio `.svs` / `.ome.tif`** 피라미드 병리 WSI; **DICOM 파형(12유도 `ECG`/EEG) + `.edf`**(모눈종이 및 `ms/bpm/mV` 캘리퍼); **DICOM 비디오(`H.264/HEVC/MPEG-2`)** 프레임 이동 및 PNG 캡처; **DICOM `OCT (OPT)` + 안저 `Fundus (OP)`** 동기 뷰어 및 µm 망막 두께 측정; **`NRRD`, `MetaImage`(`.mha`/`.mhd`+`.raw`)** 3D 볼륨 + **3D 메시(`.stl`/`.obj`/DICOM STL)**; **DICOM `PMAP`**(`Float32/64` + RWV) 및 **Key Object (`KO`)** 북마크.',
 'it': '**V.13 · 6 nuovi formati di imaging medico (zero librerie esterne)**: **BigTIFF / Aperio `.svs` / `.ome.tif`** WSI piramidale; **DICOM Waveform (`ECG` 12 derivazioni / EEG) + `.edf`** (carta millimetrata e calibro `ms/bpm/mV`); **DICOM Video (`H.264 / HEVC / MPEG-2`)** fotogramma per fotogramma + PNG; **DICOM `OCT (OPT)` + `Fundus (OP)`** sincronizzato con misura retinica in µm; volumi 3D **`NRRD` e `MetaImage` (`.mha`/`.mhd`+`.raw`)** + **Mesh 3D (`.stl`, `.obj`, DICOM STL)**; **DICOM `PMAP`** (`Float32/64` + RWV) e segnalibri **Key Object (`KO`)**.',
 'pl': '**V.13 · 6 nowych formatów obrazowania medycznego (zero bibliotek zewnętrznych)**: Piramidowy **BigTIFF / Aperio `.svs` / `.ome.tif`** WSI; **DICOM Waveform (12-odprowadzeniowe EKG / EEG) + `.edf`** (papier milimetrowy i suwmiarka `ms/bpm/mV`); **DICOM Wideo (`H.264 / HEVC / MPEG-2`)** klatka po klatce + PNG; zsynchronizowany **DICOM `OCT (OPT)` + `Fundus (OP)`** z pomiarem grubości siatkówki w µm; wolumeny 3D **`NRRD` i `MetaImage` (`.mha`/`.mhd`+`.raw`)** + **Siatki 3D (`.stl`, `.obj`, DICOM STL)**; **DICOM `PMAP`** (`Float32/64` + RWV) oraz zakładki **Key Object (`KO`)**.',
 'uk': '**V.13 · 6 нових форматів медичної візуалізації (0 зовнішніх бібліотек)**: Пірамідний **BigTIFF / Aperio `.svs` / `.ome.tif`** WSI; **DICOM Waveform (12-канальна ЕКГ / ЕЕГ) + `.edf`** (міліметрівка та штангенциркуль `ms/bpm/mV`); **DICOM Відео (`H.264 / HEVC / MPEG-2`)** з покадровим переглядом; синхронний **DICOM `OCT (OPT)` + `Fundus (OP)`** з вимірюванням товщини сітківки у мкм; 3D-об’єми **`NRRD` і `MetaImage` (`.mha`/`.mhd`+`.raw`)** + **3D-сітки (`.stl`, `.obj`, DICOM STL)**; **DICOM `PMAP`** (`Float32/64` + RWV) та закладки **Key Object (`KO`)**.',
 'az': '**V.13 · 6 Yeni Tibbi Görüntüləmə Formatı (0 Xarici Kitabxana)**: **BigTIFF / Aperio `.svs` / `.ome.tif`** piramida patologiya WSI; **DICOM Waveform (12-kanallı `ECG` / EEG) + `.edf`** (millimetrlik EKQ kağızı və `ms/bpm/mV` kaliper); **DICOM Video (`H.264 / HEVC / MPEG-2`)** kadr-kadr oynatma + PNG; **DICOM `OCT (OPT)` + `Fundus (OP)`** sinxron görünüş və µm torlu qişa qalınlığı ölçümü; **`NRRD`, `MetaImage` (`.mha`/`.mhd`+`.raw`)** 3D həcmləri + **3D Səth Şəbəkəsi (`.stl`, `.obj`, DICOM STL)**; **DICOM `PMAP`** (`Float32/64` + RWV) və **Key Object (`KO`)** əlfəcinləri.'
}
for _k in L:
    L[_k]['feats']=L[_k]['feats'][:19]+[FEATS_V10.get(_k,FEATS_V10['en']),FEATS_V11.get(_k,FEATS_V11['en']),FEATS_V12.get(_k,FEATS_V12['en']),FEATS_V13.get(_k,FEATS_V13['en'])]
GROUPS=[[0,1,2],[3,4,5,14],[6],[22,21,20,19,18,17,7,8,9,10,15],[11,12,13,16]]
RELS='https://github.com/yemlihaenestuten/dicom-viewer/releases'
def shot_table(im,c,cap_rad,cap_pc=None,cap_bev=None):
    cell=lambda n,cap,w='100%':'<img src="%s%s_%s.png" width="%s" alt="%s"><br><sub>%s</sub>'%(IMG,n,im,w,cap.replace('"',"'"),cap)
    pc_c=cap_pc or ('Plan A | Plan B | Fark (A − B) senkron yan yana doz kıyaslama' if im=='tr' else 'Synchronized Plan A | Plan B | Difference (A − B) side-by-side dose viewer')
    bv_c=cap_bev or ('BEV (Işın Gözü) & 60 çift dinamik MLC yaprak oynatıcı' if im=='tr' else 'BEV (Beam\'s Eye View) & dynamic 60-pair MLC leaf player')
    return [
        '| | |',
        '|:---:|:---:|',
        '| %s | %s |'%(cell('rt',c[0]),cell('pet',c[1])),
        '| %s | %s |'%(cell('rad',cap_rad),cell('dvh',c[3])),
        '| %s | %s |'%(cell('plancmp',pc_c),cell('bev',bv_c)),
        '| %s | %s |'%(cell('grid',c[2]),cell('mobile',c[4],'48%')),
        ''
    ]
def section(k,collapsible=False):
    d=L[k];im='tr' if k=='tr' else 'en';c=d['caps'];rtl=k in RTL
    o=['<a id="%s"></a>'%k,'']
    if collapsible:
        o+=['<details>','<summary><b>%s · %s</b> — %s</summary>'%(d['name'],d['title'],d['tag']),'']
    if rtl:o+=['<div dir="rtl">','']
    if not collapsible:
        o+=['## %s · %s'%(d['name'],d['title']),'','**%s**'%d['tag'],'']
    o+=[d['intro'],'',
        '**[⬇️ %s (%s HTML)](%s)**  ·  **[🌐 Web](%s)**  ·  **[📦 Releases](%s)**'%(d['dl'],VER,DL,url,RELS),'',
        d['works'],'']
    if not collapsible:
        o+=['> [!IMPORTANT]','> %s'%d['priv'],'']
    o+=['### '+d['h_what'],'','| %s | %s |'%tuple(d['th']),'|---|---|']+['| **%s** | %s |'%(a,b) for a,b in d['rows']]
    o+=['','### '+d['h_feat'],'']
    f=d['feats']
    for gi,idx in enumerate(GROUPS):
        o+=['#### %s'%d['grp'][gi],'']+['- '+f[i] for i in idx if i<len(f)]+['']
    if d.get('val'):
        o+=['### '+d['h_val'],'']+['- '+x for x in d['val']]+['']
    o+=['### '+d['h_shots'],'']
    if rtl:o+=['</div>','']
    o+=shot_table(im,c,d['cap_rad'],d.get('cap_plancmp'),d.get('cap_bev'))
    if rtl:o+=['<div dir="rtl">','']
    o+=['<sub>%s</sub>'%d['shotsub'],'','### '+d['h_open'],'']+['%d. %s'%(i+1,x.format(url=url)) for i,x in enumerate(d['open'])]
    o+=['','### '+d['h_priv'],'',d['priv'],'','### '+d['h_lim'],'']+['- '+x for x in d['lim']]
    o+=['','### '+d['h_lic'],'',d['lic'],'',d['contact'].format(mail=MAIL)+'  ','**'+d['by']+'**','']
    if rtl:o+=['</div>','']
    if collapsible:
        o+=['</details>','']
    else:
        o+=['<p align="right"><a href="#top">↑ Top</a></p>','']
    return '\n'.join(o)
BADGE_DIR=os.path.join(ROOT,'docs','badges')
os.makedirs(BADGE_DIR,exist_ok=True)
def _txt_w(s,big=False):
    w=0.0
    for ch in s:
        if ch in 'ilIjtf.,:;|!· ':w+=4.4 if big else 4.0
        elif ch in 'WMQGmw@%':w+=10.0 if big else 9.2
        elif ch.isupper() or ch.isdigit():w+=8.0 if big else 7.2
        else:w+=7.0 if big else 6.7
    return w*(1.12 if big else 1.05)
def _esc_xml(s):
    return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;').replace('"','&quot;')
def B(slug,l,m,c,st='flat-square'):
    big=(st=='for-the-badge')
    lt=l.upper() if big else l
    rt=m.upper() if big else m
    h=28 if big else 20
    pad=12 if big else 7
    lw=round(_txt_w(lt,big)+pad*2)
    rw=round(_txt_w(rt,big)+pad*2)
    tw=lw+rw
    fs=10 if big else 11
    ty=17.5 if big else 14
    col=c if c.startswith('#') else ('#'+c if all(x in '0123456789abcdefABCDEF' for x in c) and len(c) in (3,6) else {'blue':'#007ec6'}.get(c,'#555'))
    ls=' letter-spacing="1"' if big else ''
    svg=(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{tw}" height="{h}" role="img" aria-label="{_esc_xml(l)}: {_esc_xml(m)}">'
        f'<title>{_esc_xml(l)}: {_esc_xml(m)}</title>'
        f'<g shape-rendering="crispEdges">'
        f'<rect width="{lw}" height="{h}" fill="#555"/>'
        f'<rect x="{lw}" width="{rw}" height="{h}" fill="{col}"/>'
        f'</g>'
        f'<g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="{fs}">'
        f'<text x="{lw/2:.1f}" y="{ty}"{ls}>{_esc_xml(lt)}</text>'
        f'<text x="{lw+rw/2:.1f}" y="{ty}" font-weight="bold"{ls}>{_esc_xml(rt)}</text>'
        f'</g></svg>\n'
    )
    fn=slug+'.svg'
    open(os.path.join(BADGE_DIR,fn),'w',encoding='utf-8').write(svg)
    return f'docs/badges/{fn}?v={VER}'
cta=' '.join([
 '[![Download](%s)](%s)'%(B('download','Download',VER+' HTML','2ea043','for-the-badge'),DL),
 '[![Open in Browser](%s)](%s)'%(B('open','Open','in Browser','0a7ea4','for-the-badge'),url),
 '[![Releases](%s)](%s)'%(B('releases','Releases',VER,'3b434b','for-the-badge'),RELS)])
badges=' '.join([
 '![languages](%s)'%B('languages','languages','17','8a63d2'),
 '![install](%s)'%B('install','install','none · offline','2b6cb0'),
 '![privacy](%s)'%B('privacy','privacy','100% local · zero upload','0d9488'),
 '![runs on](%s)'%B('runs-on','runs on','Windows · macOS · Linux · iOS · Android','222'),
 '[![license](%s)](LICENSE)'%B('license','license','GNU GPLv3','blue')])
cards=[
 '| 🖥️ Görüntüleme · Viewing | 🔬 Patoloji, EKG, Video & 3B | 🎯 Radyoterapi & TPS | ☢️ Nükleer Tıp & Fizik QA |',
 '|---|---|---|---|',
 '| **3 kesit (MPR)**, **1×1–6×6 ızgara (`mm=mm`)**, **WebGL2 GPU**, **22 LUT + canlı çekmece**, **Colorbar**, **Perde/Dama füzyon**, **GSPS (`PR`)**, **Etiket Düzenleyici (`Ctrl+Shift+T`)**, **Piksel Izgarası**, **NIfTI / NRRD / MHA**, **PMAP & KO**, **Enhanced Multi-Frame** | **Akışlı WSI (`SM` + `.svs`/`.ome.tif` BigTIFF, sıfır-RAM `File.slice`)**, **12-kanal DICOM `ECG` & `.edf` (milimetrik kâğıt + kaliper)**, **DICOM Video (`H.264/HEVC/MPEG-2`)**, **OCT (`OPT`) + Fundus (`OP`) senkron**, **3B Hacim (MIP/DVR)** & **3B Yüzey (`.stl`/`.obj`/DICOM STL)**, **DICOM SEG / SR / PDF / REG** | **4D-CT (4D-MIP/AIP)**, **Plan A \| B yan yana**, **BEV & 60 çift MLC**, **TG-101/HyTEC/Timmerman + `🎯 Dmax/❄`**, **3B Marj/Boolean/DSC-HD95**, **RTSTRUCT indir**, **Doz toplama (EQD2)**, **TPS İçin Hazırla (Eclipse / Monaco)** | **PERCIST 1.0 & 1 cm³ SUVpeak**, **Dinamik PET Patlak**, **SIRT Y-90 LDM**, **Portal QA** (Varian EPID TG-218), **Hasta QA Gamma 3B/2B** (`.mcc` ↔ RTDOSE), **Tomoterapi Film QA** (TG-148), **NEMA IEC / 2B FFT NPS / CT SSDE**, **Genel PS3.15 Anonimleştirici** |',
]
head=['<a id="top"></a>','','<div align="center">','',
 '<img src="icon-512.png" width="112" height="112" alt="DICOM Viewer icon">','',
 '# DICOM Görüntüleyici · DICOM Viewer','',
 '**Tek dosyalık, kurulumsuz, ücretsiz DICOM/WSI/EKG/3B görüntüleyici, TPS hazırlayıcı ve medikal fizik QA aracı.**<br>**A single-file, zero-install, free DICOM/WSI/ECG/3D viewer, TPS harmonizer, and medical physics QA suite in your browser.**','',
 '<sub>BT · CBCT · MR · PET/BT · 4D-CT · WSI (SM / .svs / BigTIFF) · ECG / EDF · DICOM Video · OCT+Fundus · NIfTI / NRRD / MHA · STL / OBJ · PMAP / KO / SEG / GSPS / SR / PDF · WebGL2 GPU · TPS Harmonizer · Portal/Film/Gamma QA</sub>','',
 cta,'',
 badges,'',
 '<img src="%shero_en.png" alt="DICOM Viewer on a laptop and a phone" width="900">'%IMG,'',
 ' · '.join('[%s](#%s)'%(L[k]['name'],k) for k in order),'','</div>','',
 *cards,'','---','']
primary=['tr','en']
others=[k for k in order if k not in primary]
other_head=['<a id="other-languages"></a>','','## 🌐 Diğer Diller · Other Languages (15)','',
 ' · '.join('[%s](#%s)'%(L[k]['name'],k) for k in others),'']
out='\n'.join(head)+'\n'+'\n---\n\n'.join(section(k,False) for k in primary)+'\n---\n\n'+'\n'.join(other_head)+'\n'+'\n---\n\n'.join(section(k,False) for k in others)
open(os.path.join(ROOT,'README.md'),'w',encoding='utf-8').write(out.rstrip()+'\n')
print('README',len(out)//1024,'KB')
