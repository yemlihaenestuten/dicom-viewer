/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- Dil desteği: Türkçe (varsayılan), İngilizce, Almanca, Korece, Japonca, Rusça ---------- */
/* Kaynak metinler Türkçedir. TX() tam eşleşme arar, bulamazsa ifade kalıplarını (PHR) uygular. */
const VER='V.4';
const BUILD_DATE='';/* yayın tarihi GG.AA.YYYY (make_site.py yazar) */
const UPDATE_URL='';/* yayın adresi (GitHub Pages) */
const UPD_FILE=location.protocol==='file:';
const LANGS=['en','de','ko','ja','ru','es','fr','pt','it','zh','ar','fa','az','uk','pl','hi'];
const RTL_LANGS=['ar','fa'];
let LANG='tr';
try{
  const saved=localStorage.getItem('dicomLang');
  if(saved==='tr'||LANGS.includes(saved)){LANG=saved;}
  else if(typeof navigator!=='undefined'){
    const prefs=(navigator.languages&&navigator.languages.length?[...navigator.languages]:[navigator.language]).filter(Boolean);
    let hit=null;
    for(const p of prefs){
      const code=String(p).toLowerCase().split(/[-_]/)[0];
      if(code==='tr'||LANGS.includes(code)){hit=code;break;}
    }
    if(hit)LANG=hit;else if(prefs.length)LANG='en';
  }
}catch(_){}
const MAIL='yemlihaenestutenwork@gmail.com';

/* [Türkçe, İngilizce, Almanca, Korece, Japonca, Rusça] */
const EXACT_ROWS=[
 ["Hepsini aç", "Show all", "Alle einblenden", "모두 켜기", "すべて表示", "Показать все"],

 ["Özellik ara...", "Search features...", "Funktionen suchen...", "기능 검색...", "機能を検索...", "Поиск функций..."],
 ["Tümü", "All", "Alle", "전체", "すべて", "Все"],
 ["Klasör aç", "Open folder", "Ordner öffnen", "폴더 열기", "フォルダを開く", "Открыть папку"],
 ["ZIP / Dosya ekle", "Add ZIP / Files", "ZIP / Dateien hinzufügen", "ZIP / 파일 추가", "ZIP・ファイル追加", "Добавить ZIP / файлы"],
 ["100% Çevrimdışı · 0 Sunucu · 0 AI", "100% Offline · 0 Server · 0 AI", "100% Offline · 0 Server · 0 KI", "100% 오프라인 · 서버 없음 · AI 없음", "100%オフライン・サーバー不要・AIなし", "100% офлайн · без серверов · без ИИ"],
 ["Tek Dosya PWA · 17 Dil · GNU GPLv3", "Single-File PWA · 17 Languages · GNU GPLv3", "Einzeldatei-PWA · 17 Sprachen · GNU GPLv3", "단일 파일 PWA · 17개 언어 · GNU GPLv3", "単一ファイルPWA · 17言語 · GNU GPLv3", "Однофайловый PWA · 17 языков · GNU GPLv3"],

 ["Canlı Renk Çubuğu (HU/SUV/Gy), çoklu seri çapraz değer okuma ve Gaussian/Median filtreler", "Live Colorbar (HU/SUV/Gy), multi-series crosshair probe & Gaussian/Median filters", "Live-Farbskala (HU/SUV/Gy), Mehrfachserien-Sonde & Gauß-/Medianfilter", "실시간 컬러바(HU/SUV/Gy), 다중 시리즈 크로스헤어 프로브 및 가우시안/미디언 필터", "ライブカラーバー（HU/SUV/Gy）・複数シリーズ値表示・ガウシアン/メディアンフィルタ", "Шкала цветов (HU/SUV/Gy), перекрёстный зонд по сериям и фильтры Гаусса/медианы"],
 ["1×1–6×6 ızgara, aynı fiziksel ölçek (mm=mm), lokalizer çizgisi ve 3B dönen MIP", "1×1–6×6 grid, same physical scale (mm=mm), localizer lines & rotating 3D MIP", "1×1–6×6-Raster, gleicher Maßstab (mm=mm), Lokalisierungslinien & rotierendes 3D-MIP", "1×1–6×6 그리드, 동일 물리 축척(mm=mm), 로컬라이저 선 및 회전 3D MIP", "1×1〜6×6グリッド・同一実寸表示(mm=mm)・スカウト線・回転3D MIP", "Сетка 1×1–6×6, единый масштаб (мм=мм), линии локалайзера и вращаемый 3D MIP"],
 ["Otomatik kesit oynatma (Cine / Boşluk), 0–360° Varian/Elekta açı skalası ve cetvelle kalibrasyon", "Auto slice playback (Cine / Space), 0–360° Varian/Elekta angle scale & ruler calibration", "Auto-Wiedergabe (Cine / Leertaste), 0–360° Varian/Elekta-Winkelskala & Lineal-Kalibrierung", "자동 단면 재생 (Cine / Space), 0–360° Varian/Elekta 각도 눈금 및 자 교정", "自動スライス再生（Space）・0–360° Varian/Elekta角度目盛・定規校正", "Автопрокрутка срезов (Cine / Пробел), шкала углов 0–360° Varian/Elekta и калибровка"],
 ["RTPLAN ışın/ark çizgileri, izomerkez gösterimi ve gantry/kolimatör açıları", "RTPLAN beam/arc lines, isocenter display and gantry/collimator angles", "RTPLAN-Feld-/Bogenlinien, Isozentrumsanzeige und Gantry-/Kollimatorwinkel", "RTPLAN 빔/아크 선, 아이소센터 표시 및 갠트리/콜리메이터 각도", "RTPLANビーム/アーク線、アイソセンタ表示、ガントリ/コリメータ角度", "Линии пучков/дуг RTPLAN, изоцентр и углы гентри/коллиматора"],
 ["Doz Farkı (DOSEDIFF) analizi ve Plan A | B ortak doz ölçeği kilitleme", "Dose Difference (DOSEDIFF) analysis and Plan A | B shared dose scale lock", "Dosisdifferenz (DOSEDIFF) und gemeinsame Plan A | B Dosisskala", "선량 차이 (DOSEDIFF) 분석 및 Plan A | B 공통 선량 눈금 잠금", "線量差分（DOSEDIFF）解析と Plan A | B 共通線量スケール固定", "Анализ разности доз (DOSEDIFF) и общая шкала доз для Плана A | B"],
 ["Dosyada kilo yoksa elle kilo girişi ile otomatik SUV kalibrasyonu", "Manual weight entry for automatic PET SUV calibration when missing from header", "Manuelle Gewichtseingabe für automatische PET-SUV-Kalibrierung", "헤더에 체중 누락 시 수동 입력으로 PET SUV 자동 보정", "体重情報欠損時の手動入力によるPET SUV自動較正", "Автоматический расчёт PET SUV с ручным вводом веса при отсутствии в тегах"],
 ["Planar Dinamik NM (Renogram, Mide Boşalma) ve Dinamik PET / Patlak / Bozunma", "Planar Dynamic NM (Renogram, Gastric Emptying) & Dynamic PET / Patlak / Decay", "Planare dynamische NM (Renogramm, Magenentleerung) & Dynamisches PET / Patlak", "평면 동적 핵의학(레노그램, 위배출) 및 동적 PET / Patlak / 붕괴 보정", "プラナー動的NM（レノグラム・胃排出）および動的PET / Patlak / 減衰", "Планарная динамическая сцинтиграфия (ренография, желудок) и динамический ПЭТ / Патлак"],
 ["Hızlı Anonim DICOM indir (ZIP) ve DICOM Etiketleri sekmesinde arama/kopyalama/gizleme", "Quick Anonymised DICOM ZIP export & full DICOM Tags search/copy/mask", "Schneller anonymer DICOM-ZIP-Export & DICOM-Tags suchen/kopieren/ausblenden", "빠른 익명 DICOM ZIP 내보내기 및 DICOM 태그 검색/복사/숨기기", "簡易匿名DICOM ZIP出力およびDICOMタグ検索・コピー・マスク", "Быстрый экспорт анонимного DICOM ZIP и поиск/копирование/скрытие тегов"],
 ["Anahtar görüntüler (★) toplu PNG ZIP indirme ve tam ekran Zen okuma modu", "Key images (★) batch PNG ZIP export and distraction-free Zen mode", "Schlüsselbilder (★) als PNG-ZIP-Download und ablenkungsfreier Zen-Modus", "키 이미지(★) 일괄 PNG ZIP 저장 및 집중 Zen 모드", "キー画像（★）一括PNG ZIP出力と集中Zenモード", "Пакетное скачивание ключевых снимков (★) в PNG ZIP и режим Дзен"],

 ["Tam Anonim Veri (Araştırma)", "Export Anonymised (Research)", "Vollständig anonymisierte Daten (Forschung)", "완전 익명 데이터 (연구용)", "完全匿名データ（研究用）", "Полностью анонимные данные (для исследований)"],
 ["Header, Private tag, UID, piksel yazı maskesi ve kemik korumalı yüz maskeleme", "Headers, private tags, UIDs, burned-in pixel masking & bone-safe face defacing", "Header, Private-Tags, UIDs, Pixel-Maskierung & knochengeschütztes Defacing", "헤더, 프라이빗 태그, UID, 픽셀 마스킹 및 뼈 보호 안면 비식별화", "ヘッダ・プライベートタグ・UID削除、文字マスク、骨保護フェイスマスク", "Заголовки, private-теги, UID, маска текста и костно-безопасный deface"],
 ["1) Seriler (Scout / Doz Raporları otomatik çıkarılır)", "1) Series (Scout / Dose Reports auto-excluded)", "1) Serien (Scout / Dosisberichte automatisch ausgeschlossen)", "1) 시리즈 (Scout / 선량 보고서 자동 제외)", "1) シリーズ（スカウト・線量レポートは自動除外）", "1) Серии (Scout / Dose Report исключаются автоматически)"],
 ["2) Tam De-identifikasyon Kuralları", "2) Full De-identification Rules", "2) Vollständige De-Identifikationsregeln", "2) 완전 비식별화 규칙", "2) 完全匿名化ルール", "2) Правила полной деидентификации"],
 ["Anonim Hasta ID", "Anonymised Patient ID", "Anonymisierte Patienten-ID", "익명 환자 ID", "匿名患者ID", "Анонимный ID пациента"],
 ["Tarih ve saat etiketlerini temizle (Study/Series/Acq Date)", "Strip date & time tags (Study/Series/Acq Date)", "Datums- & Zeit-Tags entfernen (Study/Series/Acq Date)", "날짜 및 시간 태그 제거 (Study/Series/Acq Date)", "日付・時刻タグを削除（検査/シリーズ/撮影日）", "Удалить теги даты и времени (Study/Series/Acq Date)"],
 ["Tüm Private üretici etiketlerini sil & Yeni UID üret (her zaman aktif)", "Strip all Private vendor tags & regenerate UIDs (always active)", "Alle privaten Hersteller-Tags löschen & UIDs neu erzeugen (immer aktiv)", "모든 제조사 프라이빗 태그 삭제 및 UID 재생성 (항상 활성)", "全プライベートタグ削除とUID再生成（常時有効）", "Удалить все private-теги и пересоздать UID (всегда активно)"],
 ["Üst/Alt gömülü yazı bandını maskele (%)", "Mask top/bottom burned-in text bands (%)", "Obere/untere eingebrannte Textbänder maskieren (%)", "상/하단 삽입 텍스트 띠 마스킹 (%)", "上下の焼き込み文字帯をマスク（%）", "Маскировать верхнюю/нижнюю полосу с текстом (%)"],
 ["Baş BT Yüz Maskeleme (Deface — kemik korumalı)", "Head CT Face Masking (Deface — bone-safe)", "Kopf-CT Gesichtsmaskierung (Deface — knochengeschützt)", "두부 CT 안면 마스킹 (Deface — 뼈 보호)", "頭部CTフェイスマスク（Deface・骨保護）", "Маскировка лица на КТ головы (Deface — защита костей)"],
 ["Yüz derinliği (mm)", "Face depth (mm)", "Gesichtstiefe (mm)", "안면 깊이 (mm)", "顔面深度 (mm)", "Глубина лица (мм)"],
 ["Çizili Kutuları Temizle", "Clear Drawn Boxes", "Gezeichnete Boxen löschen", "그린 상자 지우기", "描画ボックスを消去", "Очистить области"],
 ["Tam Anonim ZIP İndir", "Download Full Anonymised ZIP", "Vollständig anonymisierte ZIP herunterladen", "완전 익명 ZIP 다운로드", "完全匿名ZIPをダウンロード", "Скачать анонимный ZIP"],
 ["Canlı Maske Önizleme", "Live Mask Preview", "Live-Maskenvorschau", "실시간 마스크 미리보기", "ライブマスクプレビュー", "Предпросмотр маски"],
 ["Gömülü yazıyı kapatmak için kutu çizin", "Draw a box to black out burned-in text", "Box ziehen, um eingebrannten Text abzudecken", "삽입 텍스트를 가리려면 상자를 그리세요", "焼き込み文字を隠す範囲をドラッグ", "Нарисуйте рамку, чтобы скрыть текст"],
 ["En az bir seri seçin.", "Select at least one series.", "Mindestens eine Serie auswählen.", "하나 이상의 시리즈를 선택하세요.", "1つ以上のシリーズを選択してください。", "Выберите хотя бы одну серию."],
 ["Tam Anonim Veri indirildi", "Full anonymised data downloaded", "Vollständig anonymisierte Daten heruntergeladen", "완전 익명 데이터 다운로드됨", "完全匿名データをダウンロードしました", "Полностью анонимные данные скачаны"],
 ["1. Dosya / ZIP / Klasör Yükle", "1. Load File / ZIP / Folder", "1. Datei / ZIP / Ordner laden", "1. 파일 / ZIP / 폴더 불러오기", "1. ファイル / ZIP / フォルダ読込", "1. Загрузите файл / ZIP / папку"],
 ["ZIP ekle veya Klasör ekle ile CT, MR, PET, RTSTRUCT, RTPLAN, RTDOSE ve NIfTI (.nii/.nii.gz) dosyalarını anında açın.", "Open CT, MR, PET, RTSTRUCT, RTPLAN, RTDOSE and NIfTI (.nii/.nii.gz) files instantly via Add ZIP or Add Folder.", "Öffnen Sie CT, MR, PET, RTSTRUCT, RTPLAN, RTDOSE und NIfTI (.nii/.nii.gz) sofort über ZIP oder Ordner hinzufügen.", "ZIP 추가 또는 폴더 추가로 CT, MR, PET, RTSTRUCT, RTPLAN, RTDOSE 및 NIfTI(.nii/.nii.gz)를 즉시 엽니다.", "ZIPまたはフォルダ追加でCT・MR・PET・RTSTRUCT・RTPLAN・RTDOSE・NIfTI(.nii/.nii.gz)を即座に表示。", "Открывайте КТ, МРТ, ПЭТ, RTSTRUCT, RTPLAN, RTDOSE и NIfTI (.nii/.nii.gz) через ZIP или папку."],
 ["2. Kesit, Izgara & 3B MPR", "2. Slices, Grid & 3D MPR", "2. Schichten, Raster & 3D-MPR", "2. 단면, 그리드 및 3D MPR", "2. 断面・グリッド・3D MPR", "2. Срезы, сетка и 3D MPR"],
 ["1×1–6×6 ızgara, senkron kaydırma, lokalizer çizgisi, kalın kesit (Ort./MIP/MinIP) ve 3B dönen MIP kullanın.", "Use 1×1–6×6 grid, synced scrolling, localizer lines, thick slice (Avg/MIP/MinIP) and rotating 3D MIP.", "Nutzen Sie 1×1–6×6-Raster, synchrones Scrollen, Lokalisierungslinien, Dickschicht (Avg/MIP/MinIP) & 3D-MIP.", "1×1–6×6 그리드, 동기화 스크롤, 로컬라이저 선, 두꺼운 단면(평균/MIP/MinIP), 회전 3D MIP를 사용하세요.", "1×1〜6×6グリッド、同期スクロール、スカウト線、厚切り(平均/MIP/MinIP)、回転3D MIPに対応。", "Сетка 1×1–6×6, синхронная прокрутка, линии локалайзера, толстый срез (Avg/MIP/MinIP) и 3D MIP."],
 ["3. Tamamen Offline & Güvenli", "3. 100% Offline & Private", "3. 100% Offline & Privat", "3. 100% 오프라인 및 보안", "3. 完全オフライン・安全", "3. Полностью офлайн и безопасно"],
 ["Kurulum, sunucu veya AI yoktur. Tüm veriler yalnızca kendi cihazınızın tarayıcısında işlenir.", "No installation, no server, no AI. All data is processed strictly inside your own browser.", "Keine Installation, kein Server, keine KI. Alle Daten bleiben lokal in Ihrem Browser.", "설치, 서버 전송, AI가 없습니다. 모든 데이터는 사용자의 브라우저 내에서만 처리됩니다.", "インストール・サーバー送信・AIなし。すべての処理はブラウザ内のみで完結します。", "Без установки, серверов и ИИ. Все данные обрабатываются только в вашем браузере."],
 ["4. Platform & 17 Dil Desteği", "4. Multi-Platform & 17 Languages", "4. Plattformen & 17 Sprachen", "4. 멀티 플랫폼 및 17개 언어", "4. マルチプラットフォーム・17言語", "4. Кроссплатформенность и 17 языков"],
 ["Windows, Mac, iOS ve Android üzerinde Chrome, Safari, Edge, Firefox ile 17 dilde çalışır.", "Runs on Windows, Mac, iOS & Android with Chrome, Safari, Edge or Firefox in 17 languages.", "Läuft auf Windows, Mac, iOS & Android mit Chrome, Safari, Edge und Firefox in 17 Sprachen.", "Windows, Mac, iOS, Android의 Chrome, Safari, Edge, Firefox에서 17개 언어로 동작합니다.", "Windows・Mac・iOS・AndroidのChrome/Safari/Edge/Firefoxで17言語に対応。", "Работает на Windows, Mac, iOS и Android в Chrome, Safari, Edge, Firefox на 17 языках."],
 ["Görüntüleme & Radyoloji", "Viewing & Radiology", "Ansicht & Radiologie", "영상 보기 및 영상의학", "表示・放射線診断", "Просмотр и радиология"],
 ["Aksiyal, koronal ve sagital eşzamanlı 3 kesit MPR ve kalın kesit MIP / MinIP", "Simultaneous axial, coronal & sagittal 3-plane MPR and thick-slice MIP / MinIP", "Gleichzeitiges axiales, koronales & sagittales 3-Ebenen-MPR sowie MIP / MinIP", "축상·관상·시상 동시 3면 MPR 및 두꺼운 단면 MIP / MinIP", "アキシャル・コロナル・サジタル同時3断面MPRと厚切りMIP / MinIP", "Одновременный MPR в 3 плоскостях (аксиал/корональ/сагитталь) и MIP / MinIP"],
 ["CT, MR, PET, CBCT, US, mamografi ve NIfTI (.nii/.nii.gz) okuma", "Reads CT, MR, PET, CBCT, US, mammography and NIfTI (.nii/.nii.gz)", "Liest CT, MR, PET, CBCT, US, Mammografie und NIfTI (.nii/.nii.gz)", "CT, MR, PET, CBCT, 초음파, 유방촬영 및 NIfTI(.nii/.nii.gz) 지원", "CT・MR・PET・CBCT・US・マンモ・NIfTI (.nii/.nii.gz) 読込対応", "Чтение КТ, МРТ, ПЭТ, CBCT, УЗИ, маммографии и NIfTI (.nii/.nii.gz)"],
 ["Füzyon modları: Bindirme, Perde (Split), Dama Tahtası ve 3B Landmark hizalama", "Fusion modes: Overlay, Split Curtain, Checkerboard & 3D Landmark registration", "Fusionsmodi: Überlagerung, Vorhang (Split), Schachbrett & 3D-Landmark-Registrierung", "융합 모드: 오버레이, 커튼(분할), 체커보드 및 3D 랜드마크 정합", "フュージョン：重ね合わせ・カーテン分割・チェッカーボード・3Dランドマーク位置合わせ", "Режимы слияния: наложение, шторка, шахматная доска и 3D регистрация по меткам"],
 ["Cetvel, açı, elips/küre histogramı, omurga numaralama ve RECIST ölçümü", "Ruler, angle, ellipse/sphere histogram, spine labelling and RECIST tracking", "Lineal, Winkel, Ellipsen-/Kugel-Histogramm, Wirbelbeschriftung & RECIST", "자, 각도, 타원/구 히스토그램, 척추 번호 매기기 및 RECIST 측정", "定規・角度・楕円/球ヒストグラム・脊椎番号付け・RECIST計測", "Линейка, угол, гистограмма эллипса/сферы, нумерация позвонков и RECIST"],
 ["Renk/kontrast profili, ekran düzenleri (Hanging), çıkarma görüntüsü ve GIF dışa aktarma", "Color/contrast profiles, hanging protocols, subtraction image and GIF export", "Farb-/Kontrastprofile, Hanging-Protokolle, Subtraktionsbild & GIF-Export", "색상/대비 프로필, 행잉 프로토콜, 감산 영상 및 GIF 내보내기", "カラー/コントラスト設定、ハンギングプロトコル、差分画像、GIF出力", "Профили контраста, протоколы развески, вычитание и экспорт GIF"],
 ["Radyoterapi & TPS", "Radiotherapy & TPS", "Strahlentherapie & TPS", "방사선치료 및 TPS", "放射線治療・TPS", "Лучевая терапия и TPS"],
 ["RTSTRUCT konturlama, otomatik interpolasyon, canlı eşikleme / BODY, 3B marj, Boolean & DSC", "RTSTRUCT contouring, auto-interpolation, live threshold / BODY, 3D margin, Boolean & DSC", "RTSTRUCT-Konturierung, Interpolation, Live-Schwellenwert / BODY, 3D-Margin, Boolean & DSC", "RTSTRUCT 윤곽 그리기, 자동 보간, 실시간 임계값/BODY, 3D 마진, 불리언 및 DSC", "RTSTRUCT輪郭描画・補間・リアルタイム閾値/BODY・3Dマージン・ブール演算・DSC", "Контуринг RTSTRUCT, интерполяция, порог/BODY, 3D отступ, булевы операции и DSC"],
 ["RTDOSE izodoz çizgileri (cGy / % seçimi) ve etkileşimli DVH eğrisi + CSV kopyalama", "RTDOSE isodoses (cGy / % selector) and interactive DVH curves + CSV export", "RTDOSE-Isodosen (cGy / %-Auswahl) und interaktive DVH-Kurven + CSV-Export", "RTDOSE 등선량 곡선 (cGy / % 선택) 및 대화형 DVH + CSV 복사", "RTDOSE等線量曲線（cGy / %切替）と対話型DVH＋CSV出力", "Изодозы RTDOSE (выбор cGy / %) и интерактивный DVH + экспорт в CSV"],
 ["BEV & MLC yaprak oynatıcı ve senkron Plan A | B yan yana doz kıyaslama", "BEV & MLC leaf animator and synced Plan A | B side-by-side dose comparison", "BEV & MLC-Lamellen-Animator sowie synchroner Plan A | B Dosisvergleich", "BEV & MLC 리프 애니메이터 및 동기화된 Plan A | B 나란히 선량 비교", "BEV・MLCリーフ再生と同期 Plan A | B 並列線量比較", "BEV и аниматор лепестков MLC + сравнение доз План A | B рядом"],
 ["Çoklu plan Doz Toplama ve 4D-CT solunum fazları + canlı RTDOSE bindirme", "Multi-plan Dose Sum and 4D-CT respiratory phases + live RTDOSE overlay", "Mehrfachplan-Dosissummation und 4D-CT-Atemphasen + Live-RTDOSE-Overlay", "다중 플랜 선량 합산 및 4D-CT 호흡 위상 + 실시간 RTDOSE 오버레이", "複数プラン線量合算・4D-CT呼吸位相＋リアルタイムRTDOSE重ね合わせ", "Суммация доз планов и 4D-КТ фазы дыхания + наложение RTDOSE"],
 ["TPS İçin Hazırla (Varian Eclipse & Elekta Monaco) harmonizasyon ve RTSTRUCT dışa aktarma", "Prepare for TPS (Varian Eclipse & Elekta Monaco) harmonization & RTSTRUCT export", "Für TPS vorbereiten (Varian Eclipse & Elekta Monaco) Harmonisierung & RTSTRUCT-Export", "TPS 준비 (Varian Eclipse & Elekta Monaco) 호환 변환 및 RTSTRUCT 내보내기", "TPS向け変換（Varian Eclipse / Elekta Monaco）とRTSTRUCT出力", "Подготовка для TPS (Eclipse / Monaco) и экспорт RTSTRUCT"],
 ["Nükleer Tıp & Teranostik", "Nuclear Medicine & Theranostics", "Nuklearmedizin & Theranostik", "핵의학 및 테라노스틱스", "核医学・セラノスティクス", "Ядерная медицина и тераностика"],
 ["PET SUVbw, SUL (SUVlbm), Deauville 1–5 skoru ve PERCIST 1.0 + Toplam MTV", "PET SUVbw, SUL (SUVlbm), Deauville 1–5 score and PERCIST 1.0 + Total MTV", "PET SUVbw, SUL (SUVlbm), Deauville 1–5 & PERCIST 1.0 + Gesamt-MTV", "PET SUVbw, SUL(SUVlbm), Deauville 1–5 점수 및 PERCIST 1.0 + 총 MTV", "PET SUVbw・SUL(SUVlbm)・Deauville 1–5・PERCIST 1.0 + 総MTV", "ПЭТ SUVbw, SUL (SUVlbm), шкала Deauville 1–5 и PERCIST 1.0 + MTV"],
 ["Teranostik MIRD ve 3B Voksel DVK dozimetrisi (Lu-177 / I-131 → RTDOSE)", "Theranostics MIRD & 3D Voxel DVK dosimetry (Lu-177 / I-131 → RTDOSE)", "Theranostik MIRD & 3D-Voxel-DVK-Dosimetrie (Lu-177 / I-131 → RTDOSE)", "테라노스틱스 MIRD 및 3D 복셀 DVK 선량계측 (Lu-177 / I-131 → RTDOSE)", "セラノスティクス MIRD・3DボクセルDVK線量計算（Lu-177 / I-131 → RTDOSE）", "Тераностика MIRD и 3D воксельная дозиметрия DVK (Lu-177 / I-131 → RTDOSE)"],
 ["SIRT Y-90 LDM ve Tiroid I-131 (Marinelli–Quimby & %RAIU) dozimetrisi", "SIRT Y-90 LDM and Thyroid I-131 (Marinelli–Quimby & %RAIU) dosimetry", "SIRT Y-90 LDM und Schilddrüsen-I-131 (Marinelli–Quimby & %RAIU) Dosimetrie", "SIRT Y-90 LDM 및 갑상선 I-131 (Marinelli–Quimby & %RAIU) 선량계측", "SIRT Y-90 LDM・甲状腺I-131（Marinelli–Quimby & %RAIU）線量計算", "Дозиметрия SIRT Y-90 LDM и щитовидной железы I-131 (Marinelli–Quimby)"],
 ["Dinamik PET / Patlak, Planar Dinamik NM (Renogram) ve DaTscan / Beyin SUVr", "Dynamic PET / Patlak, Planar Dynamic NM (Renogram) & DaTscan / Brain SUVr", "Dynamisches PET / Patlak, Planares NM (Renogramm) & DaTscan / Hirn-SUVr", "동적 PET / Patlak, 평면 동적 핵의학(레노그램) 및 DaTscan / 뇌 SUVr", "動的PET / Patlak・プラナー動的NM（レノグラム）・DaTscan / 脳SUVr", "Динамический ПЭТ / Патлак, ренография и DaTscan / SUVr головного мозга"],
 ["Akciğer V/Q 6-Bölge perfüzyon ve Kardiyak 17-Segment AHA Polar Harita", "Lung V/Q 6-zone perfusion and Cardiac 17-segment AHA Polar Map", "Lungen-V/Q-6-Zonen-Perfusion & Kardiales 17-Segment-AHA-Polardiagramm", "폐 V/Q 6구역 관류 및 심장 17분절 AHA 극좌표 지도", "肺V/Q 6領域血流評価と心臓17セグメントAHA極座標マップ", "Перфузия легких V/Q (6 зон) и 17-сегментная полярная карта сердца AHA"],
 ["Fizik QC & Sıcak Oda", "Physics QC & Hot Lab", "Physik-QC & Heißlabor", "물리 QC 및 핫랩", "物理QC・ホットラボ", "Физический КК и горячая лаборатория"],
 ["Hasta QA (2D/3D Gamma analizi, profil kıyaslama ve geçme oranı)", "Patient QA (2D/3D Gamma analysis, profile comparison & pass rate)", "Patienten-QA (2D/3D-Gamma-Analyse, Profilvergleich & Pass-Rate)", "환자 QA (2D/3D 감마 분석, 프로파일 비교 및 통과율)", "患者QA（2D/3Dガンマ解析・プロファイル比較・パス率）", "Гарантия качества пациента (2D/3D гамма-анализ и процент прохождения)"],
 ["Portal QA (EPID gamma) ve Film QA (Tomoterapi kalibrasyon & analiz)", "Portal QA (EPID gamma) and Film QA (Tomotherapy calibration & analysis)", "Portal-QA (EPID-Gamma) und Film-QA (Tomotherapie-Kalibrierung & Analyse)", "포탈 QA (EPID 감마) 및 필름 QA (토모테라피 교정 및 분석)", "ポータルQA（EPIDガンマ）およびフィルムQA（トモセラピー校正・解析）", "Portal QA (EPID гамма) и Film QA (калибровка и анализ томотерапии)"],
 ["Gama Kamera NEMA QC ve PET EARL 1/2 fantom doğrulama", "Gamma Camera NEMA QC and PET EARL 1/2 phantom verification", "Gammakamera NEMA-QC und PET EARL 1/2 Phantom-Verifikation", "감마 카메라 NEMA QC 및 PET EARL 1/2 팬텀 검증", "ガンマカメラNEMA QCとPET EARL 1/2ファントム検証", "Контроль качества гамма-камеры NEMA и фантом ПЭТ EARL 1/2"],
 ["Sıcak Oda QC & Zırhlama (Doz kalibratörü, Mo-99, HVL hesabı)", "Hot Lab QC & Shielding (Dose calibrator, Mo-99, HVL calculation)", "Heißlabor-QC & Abschirmung (Aktivimeter, Mo-99, HVL-Berechnung)", "핫랩 QC 및 차폐 (선량 교정기, Mo-99, HVL 계산)", "ホットラボQC・遮蔽計算（ドーズキャリブレータ・Mo-99・HVL）", "КК горячей лаборатории и защита (активиметр, Mo-99, HVL)"],
 ["Fantom & Görüntü QC (NEMA, Gürültü Güç Spektrumu NPS ve SSDE)", "Phantom & Image QC (NEMA, Noise Power Spectrum NPS & SSDE)", "Phantom- & Bild-QC (NEMA, Rauschleistungsspektrum NPS & SSDE)", "팬텀 및 영상 QC (NEMA, 잡음 전력 스펙트럼 NPS 및 SSDE)", "ファントム・画像QC（NEMA・雑音パワースペクトルNPS・SSDE）", "КК изображений и фантомов (NEMA, спектр шума NPS и SSDE)"],
 ["Gizlilik & Tam Anonim Veri", "Privacy & Full Anonymisation", "Datenschutz & Vollständige Anonymisierung", "개인정보 보호 및 완전 익명화", "プライバシー・完全匿名化", "Конфиденциальность и полная анонимизация"],
 ["Tam Anonim Veri (Araştırma): Header, Private tag, tarih ve izlenebilir UID temizliği", "Export Anonymised (Research): Strips headers, private tags, dates & traceable UIDs", "Vollständig anonymisiert (Forschung): Bereinigt Header, Private-Tags, Daten & UIDs", "완전 익명 데이터 (연구용): 헤더, 프라이빗 태그, 날짜 및 추적 가능 UID 제거", "完全匿名データ（研究用）：ヘッダ・プライベートタグ・日付・UIDを完全消去", "Полностью анонимные данные: очистка заголовков, private-тегов, дат и UID"],
 ["Scout, lokalizer, doz raporu ve Secondary Capture serilerini otomatik dışlama", "Auto-excludes scout, localizer, dose report and Secondary Capture series", "Schließt Scout-, Lokalisierer-, Dosisberichts- & Secondary-Capture-Serien automatisch aus", "Scout, 로컬라이저, 선량 보고서 및 Secondary Capture 시리즈 자동 제외", "スカウト・位置決め・線量レポート・Secondary Captureを自動除外", "Автоисключение scout, локалайзеров, отчетов дозы и Secondary Capture"],
 ["Canlı önizlemede gömülü yazılar (burned-in text) için ROI kutusu veya kenar bandı maskeleme", "Live preview blackout ROI box or edge-band masking for burned-in text", "Live-Vorschau mit ROI-Box- oder Randband-Maskierung für eingebrannten Text", "실시간 미리보기에서 삽입 텍스트용 ROI 상자 또는 가장자리 띠 마스킹", "焼き込み文字を隠すライブプレビューのROI矩形・上下帯マスキング", "Предпросмотр маскировки текста рамкой ROI или краевой полосой"],
 ["Kemik korumalı Baş BT Yüz Maskeleme (Deface): Beyin ve kafatasına dokunmadan yüz gizleme", "Bone-safe Head CT Defacing: Masks facial surface without touching brain or skull", "Knochengeschütztes Kopf-CT-Defacing: Maskiert Gesicht ohne Gehirn/Schädel zu verändern", "뼈 보호 두부 CT 안면 마스킹 (Deface): 뇌와 두개골을 보존하며 얼굴 표면 비식별화", "骨保護頭部CTフェイスマスク（Deface）：脳と頭蓋骨を守り顔面表面を匿名化", "Костно-безопасный Deface КТ головы: скрывает лицо, не затрагивая мозг и череп"],
 ["Adları gizle düğmesi ile sunumlarda hasta kimliğini ekrandan, PNG ve rapordan kaldırma", "Hide Names button removes patient identity from screen, PNG and reports", "Namen-ausblenden-Taste entfernt Patientendaten von Bildschirm, PNG & Berichten", "이름 숨기기 버튼으로 화면, PNG 및 보고서에서 환자 정보 제거", "名前を隠すボタンで画面・PNG・レポートから患者名を非表示", "Кнопка «Скрыть имена» убирает имя пациента с экрана, PNG и отчетов"],
 ["Araçlar, Rapor & Oturum", "Tools, Reports & Session", "Werkzeuge, Berichte & Sitzung", "도구, 보고서 및 세션", "ツール・レポート・セッション", "Инструменты, отчеты и сессия"],
 ["Tek tıkla PNG kaydetme, anahtar görüntüler ve yazdırılabilir PDF klinik rapor", "One-click PNG export, key images and printable PDF clinical report", "Ein-Klick-PNG-Export, Schlüsselbilder und druckbarer PDF-Klinikbericht", "원클릭 PNG 저장, 키 이미지 및 인쇄 가능한 PDF 임상 보고서", "ワンクリックPNG保存、キー画像、印刷用PDF臨床レポート", "Сохранение PNG в один клик, ключевые снимки и печатный PDF-отчет"],
 ["Klinik hesaplayıcılar (Gap, Re-RT BED/EQD2, Fleischner, Lung-RADS, Washout)", "Clinical calculators (Gap, Re-RT BED/EQD2, Fleischner, Lung-RADS, Washout)", "Klinische Rechner (Gap, Re-RT BED/EQD2, Fleischner, Lung-RADS, Washout)", "임상 계산기 (Gap, Re-RT BED/EQD2, Fleischner, Lung-RADS, Washout)", "臨床計算ツール（Gap、Re-RT BED/EQD2、Fleischner、Lung-RADS、Washout）", "Клинические калькуляторы (Gap, Re-RT BED/EQD2, Fleischner, Lung-RADS, Washout)"],
 ["Önceki tetkikle senkron karşılaştırma ve işaret listesi (tıklayınca kesite gider)", "Synced prior study comparison and bookmarks list (click to jump to slice)", "Synchroner Vorstudien-Vergleich & Markierungsliste (Klick springt zur Schicht)", "이전 검사와 동기화 비교 및 마커 목록 (클릭 시 해당 단면 이동)", "過去検査との同期比較とマーカー一覧（クリックで該当スライスへ移動）", "Синхронное сравнение с прошлым исследованием и список закладок-срезов"],
 ["Tüm ölçüm, not ve kullanıcı konturlarını JSON oturumu olarak kaydetme/açma", "Save / load all measurements, notes and user contours as a JSON session", "Alle Messungen, Notizen & Benutzerkonturen als JSON-Sitzung speichern/laden", "모든 측정, 메모 및 사용자 윤곽선을 JSON 세션으로 저장/불러오기", "すべての計測・メモ・ユーザー輪郭をJSONセッションとして保存/復元", "Сохранение и загрузка всех измерений, заметок и контуров в JSON-сессии"],
 ["Tek dosya PWA: İsteğe bağlı manuel Güncelle düğmesi ve 4 arayüz teması", "Single-file PWA: Optional manual Update button and 4 UI themes", "Einzeldatei-PWA: Optionale manuelle Update-Taste & 4 Oberflächenthemen", "단일 파일 PWA: 선택적 수동 업데이트 버튼 및 4가지 UI 테마", "単一ファイルPWA：手動更新ボタンと4つのUIテーマ搭載", "Однофайловый PWA: ручная кнопка обновления и 4 темы оформления"],

 ["Doz (cGy)", "Dose (cGy)", "Dosis (cGy)", "선량 (cGy)", "線量 (cGy)", "Доза (cGy)"],
 ["Yüzde (%)", "Percent (%)", "Prozent (%)", "퍼센트 (%)", "パーセント (%)", "Процент (%)"],

 ["Hepsini kapat", "Hide all", "Alle ausblenden", "모두 숨기기", "すべて非表示", "Скрыть все"],

 ["4D-CT", "4D-CT", "4D-CT", "4D-CT", "4D-CT", "4D-КТ"],
 ["4D-CT (solunum fazları)", "4D-CT (respiratory phases)", "4D-CT (Atemphasen)", "4D-CT (호흡 위상)", "4D-CT（呼吸位相）", "4D-КТ (фазы дыхания)"],
 ["4D-CT solunum fazlarını eşleştirip oynatır, MIP ve ortalama BT üretir", "Aligns and plays 4D-CT respiratory phases, creates MIP and average CT", "Synchronisiert und spielt 4D-CT-Atemphasen ab, erzeugt MIP und Durchschnitts-CT", "4D-CT 호흡 위상을 동기화해 재생하고 MIP와 평균 CT를 생성합니다", "4D-CT の呼吸位相を同期再生し、MIP と平均 CT を生成します", "Совмещает и воспроизводит фазы 4D-КТ, создаёт MIP и среднюю КТ"],
 ["4D-CT algılandı", "4D-CT detected", "4D-CT erkannt", "4D-CT 감지됨", "4D-CT を検出", "Обнаружена 4D-КТ"],
 ["Oynatmak için 4D-CT düğmesine basın.", "Click the 4D-CT button to play.", "Klicken Sie auf 4D-CT zum Abspielen.", "재생하려면 4D-CT 버튼을 누르세요.", "再生するには 4D-CT ボタンを押してください。", "Нажмите кнопку 4D-КТ для воспроизведения."],
 ["4D-CT için en az 2 BT faz serisi yükleyin.", "Load at least 2 CT phase series for 4D-CT.", "Laden Sie mindestens 2 CT-Phasenserien für 4D-CT.", "4D-CT를 위해 최소 2개의 CT 위상 시리즈를 불러오세요.", "4D-CT には少なくとも 2 つの CT 位相シリーズを読み込んでください。", "Загрузите не менее 2 фазовых серий КТ для 4D-КТ."],
 ["4D-CT fazları hazırlanıyor", "Preparing 4D-CT phases", "4D-CT-Phasen werden vorbereitet", "4D-CT 위상 준비 중", "4D-CT 位相を準備中", "Подготовка фаз 4D-КТ"],
 ["4D seti", "4D set", "4D-Set", "4D 세트", "4D セット", "Набор 4D"],
 ["faz", "phases", "Phasen", "위상", "位相", "фаз"],
 ["faz/sn", "ph/s", "Ph/s", "위상/초", "位相/秒", "фаз/с"],
 ["Hız", "Speed", "Geschwindigkeit", "속도", "速度", "Скорость"],
 ["Konturları göster", "Show contours", "Konturen anzeigen", "윤곽 표시", "輪郭を表示", "Показать контуры"],
 ["İleri-geri", "Ping-pong", "Hin und her", "왕복", "往復", "Туда-обратно"],
 ["Referans nokta koy", "Set reference point", "Referenzpunkt setzen", "기준점 놓기", "基準点を置く", "Поставить опорную точку"],
 ["Noktayı sil", "Clear point", "Punkt löschen", "점 지우기", "点を消去", "Убрать точку"],
 ["Hareket", "Motion", "Bewegung", "움직임", "移動量", "Смещение"],
 ["Fiziksel koordinatta eşleştirildi. Kesitlere tıklayın, sürükleyin ya da tekerlekle gezin.", "Aligned in physical coordinates. Click, drag, or scroll on any plane.", "In physischen Koordinaten synchronisiert. Klicken, ziehen oder scrollen.", "물리 좌표로 동기화되었습니다. 각 단면에서 클릭, 드래그 또는 스크롤하세요.", "物理座標で同期されています。各断面をクリック、ドラッグ、またはスクロールしてください。", "Совмещено по физическим координатам. Щёлкайте, тяните или прокручивайте срезы."],
 ["4D-MIP", "4D-MIP", "4D-MIP", "4D-MIP", "4D-MIP", "4D-MIP"],
 ["4D-AIP", "4D-AIP", "4D-AIP", "4D-AIP", "4D-AIP", "4D-AIP"],
 ["4D-MinIP", "4D-MinIP", "4D-MinIP", "4D-MinIP", "4D-MinIP", "4D-MinIP"],
 ["4D-MIP oluştur", "Create 4D-MIP", "4D-MIP erstellen", "4D-MIP 생성", "4D-MIP を作成", "Создать 4D-MIP"],
 ["Ortalama BT (AIP) oluştur", "Create Average CT (AIP)", "Durchschnitts-CT (AIP) erstellen", "평균 CT (AIP) 생성", "平均 CT (AIP) を作成", "Создать среднюю КТ (AIP)"],
 ["4D-MinIP oluştur", "Create 4D-MinIP", "4D-MinIP erstellen", "4D-MinIP 생성", "4D-MinIP を作成", "Создать 4D-MinIP"],
 ["hesaplanıyor", "computing", "wird berechnet", "계산 중", "計算中", "вычисляется"],
 ["oluşturuldu ve açıldı.", "created and opened.", "erstellt und geöffnet.", "생성되어 열렸습니다.", "を作成して開きました。", "создано и открыто."],
 ["Portal QA", "Portal QA", "Portal-QA", "포털 QA", "ポータル QA", "Портальный QA"],
 ["Portal QA (EPID)", "Portal QA (EPID)", "Portal-QA (EPID)", "포털 QA (EPID)", "ポータル QA (EPID)", "Портальный QA (EPID)"],
 ["Portal QA (EPID gamma)", "Portal QA (EPID gamma)", "Portal-QA (EPID-Gamma)", "포털 QA (EPID 감마)", "ポータル QA（EPID ガンマ）", "Портальный QA (EPID гамма)"],
 ["Varian EPID hesaplanan ve ölçülen portal dozlarını 2B gamma ile karşılaştırır", "Compares Varian EPID predicted and acquired portal doses with 2D gamma", "Vergleicht berechnete und gemessene Varian-EPID-Portaldosen per 2D-Gamma", "Varian EPID 계산 및 측정 포털 선량을 2D 감마로 비교합니다", "Varian EPID の計算・測定ポータル線量を 2D ガンマで比較します", "Сравнивает расчётные и измеренные портальные дозы Varian EPID методом 2D-гамма"],
 ["Portal Dozimetri QA (EPID)", "Portal Dosimetry QA (EPID)", "Portal-Dosimetrie-QA (EPID)", "포털 선량계측 QA (EPID)", "ポータル線量検証 QA (EPID)", "Портальная дозиметрия QA (EPID)"],
 ["Portal Dozimetri QA raporu", "Portal Dosimetry QA report", "Portal-Dosimetrie-QA-Bericht", "포털 선량계측 QA 보고서", "ポータル線量検証 QA レポート", "Отчёт портальной дозиметрии QA"],
 ["portal doz görüntüsü yüklendi", "portal dose images loaded", "Portaldosisbilder geladen", "포털 선량 영상 로드됨", "ポータル線量画像を読み込み", "портальных дозовых изображений загружено"],
 ["Portal dozimetri dosyaları yüklendi. Portal QA penceresi açıldı.", "Portal dosimetry files loaded. Portal QA window opened.", "Portal-Dosimetrie-Dateien geladen. Portal-QA-Fenster geöffnet.", "포털 선량계측 파일을 불러왔습니다. 포털 QA 창이 열렸습니다.", "ポータル線量検証ファイルを読み込みました。ポータル QA ウィンドウを開きました。", "Файлы портальной дозиметрии загружены. Окно портального QA открыто."],
 ["Portal doz görüntüsünde geçerli doz verisi yok.", "No valid dose data in portal dose image.", "Keine gültigen Dosisdaten im Portaldosisbild.", "포털 선량 영상에 유효한 선량 데이터가 없습니다.", "ポータル線量画像に有効な線量データがありません。", "В портальном изображении нет корректных данных дозы."],
 ["Portal QA için hesaplanan ve ölçülen RTIMAGE dosyalarını yükleyin.", "Load predicted and acquired RTIMAGE files for Portal QA.", "Laden Sie berechnete und gemessene RTIMAGE-Dateien für Portal-QA.", "포털 QA를 위해 계산 및 측정 RTIMAGE 파일을 불러오세요.", "ポータル QA には計算・測定 RTIMAGE ファイルを読み込んでください。", "Загрузите расчётные и измеренные файлы RTIMAGE для портального QA."],
 ["hesaplanan", "predicted", "berechnet", "계산됨", "計算", "расчётных"],
 ["ölçülen", "acquired", "gemessen", "측정됨", "測定", "измеренных"],
 ["eşleşen alan", "matched fields", "zugeordnete Felder", "매칭된 빔", "一致照射野", "совпавших полей"],
 ["Alan çifti", "Field pair", "Feldpaar", "빔 쌍", "照射野ペア", "Пара полей"],
 ["Eşleşen çift yok", "No matched pair", "Kein passendes Paar", "매칭된 쌍 없음", "一致ペアなし", "Нет совпавшей пары"],
 ["Gamma hesapla", "Compute gamma", "Gamma berechnen", "감마 계산", "ガンマ計算", "Вычислить гамму"],
 ["Tüm alanları hesapla", "Compute all fields", "Alle Felder berechnen", "모든 빔 계산", "全照射野を計算", "Вычислить все поля"],
 ["Otomatik hizala", "Auto-align", "Automatisch ausrichten", "자동 정렬", "自動位置合わせ", "Автосовмещение"],
 ["Otomatik hizalanıyor...", "Auto-aligning...", "Wird automatisch ausgerichtet...", "자동 정렬 중...", "自動位置合わせ中...", "Автосовмещение..."],
 ["Portal gamma hesaplanıyor...", "Computing portal gamma...", "Portal-Gamma wird berechnet...", "포털 감마 계산 중...", "ポータルガンマを計算中...", "Вычисление портальной гаммы..."],
 ["Portal QA tamam", "Portal QA complete", "Portal-QA abgeschlossen", "포털 QA 완료", "ポータル QA 完了", "Портальный QA завершён"],
 ["Portal QA hesaplanamadı", "Could not compute Portal QA", "Portal-QA konnte nicht berechnet werden", "포털 QA를 계산할 수 없습니다", "ポータル QA を計算できませんでした", "Не удалось вычислить портальный QA"],
 ["Tüm alanlar hesaplandı", "All fields computed", "Alle Felder berechnet", "모든 빔 계산 완료", "全照射野を計算しました", "Все поля вычислены"],
 ["Hesaplanan", "Predicted", "Berechnet", "계산", "計算", "Расчёт"],
 ["Ölçülen", "Measured", "Gemessen", "측정", "測定", "Измерение"],
 ["Hesaplanan (CU)", "Predicted (CU)", "Berechnet (CU)", "계산 (CU)", "計算 (CU)", "Расчёт (CU)"],
 ["Ölçülen (CU)", "Measured (CU)", "Gemessen (CU)", "측정 (CU)", "測定 (CU)", "Измерение (CU)"],
 ["Fark (Ölç − Hes)", "Diff (Meas − Pred)", "Differenz (Mess − Ber)", "차이 (측정 − 계산)", "差（測定 − 計算）", "Разность (Изм − Расч)"],
 ["Global (Maks)", "Global (Max)", "Global (Max)", "전역 (최대)", "グローバル（最大）", "Глобальная (Макс)"],
 ["Yerel", "Local", "Lokal", "국소", "ローカル", "Локальная"],
 ["Göreli (maks eşitle)", "Relative (norm. to max)", "Relativ (auf Max norm.)", "상대 (최대값 정규화)", "相対（最大正規化）", "Относительно (к макс.)"],
 ["Kriter", "Criteria", "Kriterium", "기준", "基準", "Критерий"],
 ["Geçme oranı", "Pass rate", "Bestehensrate", "통과율", "パス率", "Доля прохождения"],
 ["Ortalama γ", "Mean γ", "Mittl. γ", "평균 γ", "平均 γ", "Средняя γ"],
 ["γ %95", "γ 95%", "γ 95 %", "γ 95%", "γ 95%", "γ 95%"],
 ["Maks γ", "Max γ", "Max. γ", "최대 γ", "最大 γ", "Макс. γ"],
 ["Maks (Ölç / Hes)", "Max (Meas / Pred)", "Max (Mess / Ber)", "최대 (측정 / 계산)", "最大（測定 / 計算）", "Макс (Изм / Расч)"],
 ["Plan / Alan", "Plan / Field", "Plan / Feld", "플랜 / 빔", "プラン / 照射野", "План / Поле"],
 ["Haritalar", "Maps", "Karten", "맵", "マップ", "Карты"],
 ["Profiller", "Profiles", "Profile", "프로파일", "プロファイル", "Профили"],
 ["Yatay profil (X)", "Horizontal profile (X)", "Horizontales Profil (X)", "수평 프로파일 (X)", "水平プロファイル (X)", "Горизонтальный профиль (X)"],
 ["Dikey profil (Y)", "Vertical profile (Y)", "Vertikales Profil (Y)", "수직 프로파일 (Y)", "垂直プロファイル (Y)", "Вертикальный профиль (Y)"],
 ["Portal QA CSV panoya kopyalandı.", "Portal QA CSV copied to clipboard.", "Portal-QA-CSV in die Zwischenablage kopiert.", "포털 QA CSV가 클립보드에 복사되었습니다.", "ポータル QA の CSV をクリップボードにコピーしました。", "CSV портального QA скопирован в буфер обмена."],
 ["Yeni Sekme", "New Tab", "Neuer Tab", "새 탭", "新しいタブ", "Новая вкладка"],
 ["Programın boş bir kopyasını yeni sekmede açar", "Opens a blank copy of the program in a new tab", "Öffnet eine leere Kopie des Programms in einem neuen Tab", "새 탭에서 프로그램의 빈 복사본을 엽니다", "新しいタブでプログラムの空のコピーを開きます", "Открывает пустую копию программы в новой вкладке"],
 ["CD / DVD", "CD / DVD", "CD / DVD", "CD / DVD", "CD / DVD", "CD / DVD"],
 ["CD ya da DVD sürücüsünü seçer. DICOMDIR varsa serileri anında listeler, seçilenleri açar", "Selects a CD or DVD drive. If DICOMDIR is present, lists series instantly and opens the chosen ones", "Wählt ein CD- oder DVD-Laufwerk. Ist DICOMDIR vorhanden, werden Serien sofort aufgelistet und die gewählten geöffnet", "CD 또는 DVD 드라이브를 선택합니다. DICOMDIR이 있으면 시리즈를 즉시 나열하고 선택한 것만 엽니다", "CD または DVD ドライブを選択します。DICOMDIR があればシリーズを即座に一覧表示し、選択したものだけ開きます", "Выбирает привод CD или DVD. При наличии DICOMDIR сразу показывает список серий и открывает выбранные"],
 ["CD / DVD içeriği", "CD / DVD contents", "CD-/DVD-Inhalt", "CD / DVD 내용", "CD / DVD の内容", "Содержимое CD / DVD"],
 ["Tümünü seç", "Select all", "Alle wählen", "모두 선택", "すべて選択", "Выбрать все"],
 ["Hiçbiri", "None", "Keine", "선택 해제", "なし", "Ничего"],
 ["BT / MR / PET", "CT / MR / PET", "CT / MRT / PET", "CT / MR / PET", "CT / MR / PET", "КТ / МРТ / ПЭТ"],
 ["Seçilenleri aç", "Open selected", "Ausgewählte öffnen", "선택 항목 열기", "選択したものを開く", "Открыть выбранные"],
 ["tetkik", "study", "Studie", "검사", "検査", "исследование"],
 ["İstediğiniz serileri seçip açın.", "Select the series you want to open.", "Wählen Sie die gewünschten Serien zum Öffnen.", "열고 싶은 시리즈를 선택하세요.", "開きたいシリーズを選択してください。", "Выберите нужные серии для открытия."],
 ["Hafif mod önerilir", "Light mode recommended", "Leichtmodus empfohlen", "경량 모드 권장", "軽量モード推奨", "Рекомендуется лёгкий режим"],
 ["CD dosyaları hazırlanıyor", "Preparing CD files", "CD-Dateien werden vorbereitet", "CD 파일 준비 중", "CD ファイルを準備中", "Подготовка файлов CD"],
 ["CD içindeki seçili dosyalar okunamadı.", "Could not read the selected files on the CD.", "Die ausgewählten Dateien auf der CD konnten nicht gelesen werden.", "CD에서 선택한 파일을 읽을 수 없습니다.", "CD 上の選択ファイルを読み込めませんでした。", "Не удалось прочитать выбранные файлы на CD."],
 ["DICOMDIR okunuyor", "Reading DICOMDIR", "DICOMDIR wird gelesen", "DICOMDIR 읽는 중", "DICOMDIR を読み込み中", "Чтение DICOMDIR"],
 ["CD / DVD taranıyor", "Scanning CD / DVD", "CD / DVD wird durchsucht", "CD / DVD 스캔 중", "CD / DVD をスキャン中", "Сканирование CD / DVD"],
 ["CD / DVD içeriği hazır. Açmak istediğiniz serileri seçin.", "CD / DVD contents ready. Select the series you want to open.", "CD-/DVD-Inhalt bereit. Wählen Sie die Serien zum Öffnen.", "CD / DVD 목록이 준비되었습니다. 열 시리즈를 선택하세요.", "CD / DVD の一覧が準備できました。開くシリーズを選択してください。", "Список CD / DVD готов. Выберите серии для открытия."],
 ["CD / DVD içinde okunacak DICOM dosyası bulunamadı.", "No readable DICOM files found on the CD / DVD.", "Keine lesbaren DICOM-Dateien auf der CD / DVD gefunden.", "CD / DVD에서 읽을 수 있는 DICOM 파일을 찾지 못했습니다.", "CD / DVD 内に読み込める DICOM ファイルが見つかりませんでした。", "На CD / DVD не найдено читаемых файлов DICOM."],
 ["CD / DVD okunamadı", "Could not read CD / DVD", "CD / DVD konnte nicht gelesen werden", "CD / DVD를 읽을 수 없습니다", "CD / DVD を読み込めませんでした", "Не удалось прочитать CD / DVD"],
 ["DICOMDIR tek başına açılmaz; CD / DVD düğmesine basıp CD sürücüsünü (ya da DICOM klasörünü) seçin.", "DICOMDIR cannot be opened alone; click CD / DVD and select the CD drive (or the DICOM folder).", "DICOMDIR kann nicht allein geöffnet werden; klicken Sie auf CD / DVD und wählen Sie das CD-Laufwerk (oder den DICOM-Ordner).", "DICOMDIR 파일만 단독으로 열 수 없습니다. CD / DVD 버튼을 눌러 CD 드라이브(또는 DICOM 폴더)를 선택하세요.", "DICOMDIR 単体では開けません。CD / DVD ボタンを押して CD ドライブ（または DICOM フォルダ）を選択してください。", "Файл DICOMDIR нельзя открыть отдельно; нажмите CD / DVD и выберите привод CD (или папку DICOM)."],
 ["Güncelleme alma", "No updates", "Keine Updates", "업데이트 안 함", "更新しない", "Без обновлений"],
 ["İşaretliyse program güncelleme için GitHub'a bakmaz; işaret yoksa internet varken yeni sürümü kontrol eder", "When checked, the program does not contact GitHub for updates; when unchecked, it checks GitHub when online", "Wenn aktiviert, prüft das Programm GitHub nicht auf Updates; deaktiviert sucht es bei Internetverbindung auf GitHub", "선택하면 업데이트 확인을 위해 GitHub에 접속하지 않으며, 해제하면 인터넷 연결 시 GitHub를 확인합니다", "オンにすると更新確認のため GitHub に接続しません。オフにするとオンライン時に GitHub を確認します", "Если отмечено, программа не обращается к GitHub за обновлениями; если снято — проверяет GitHub при наличии интернета"],
 ["Güncelleme kontrolü kapatıldı. Program GitHub'a bakmaz.", "Update checks turned off. The program will not contact GitHub.", "Update-Prüfung ausgeschaltet. Das Programm greift nicht auf GitHub zu.", "업데이트 확인을 껐습니다. 프로그램이 GitHub에 접속하지 않습니다.", "更新確認をオフにしました。プログラムは GitHub に接続しません。", "Проверка обновлений отключена. Программа не обращается к GitHub."],
 ["Güncelleme alma seçili; GitHub kontrol edilmiyor. Kontrol etmek için işareti kaldırın.", "No updates is checked; GitHub is not being checked. Uncheck it to check for updates.", "Keine Updates ist aktiviert; GitHub wird nicht geprüft. Zum Prüfen Häkchen entfernen.", "업데이트 안 함이 선택되어 GitHub를 확인하지 않습니다. 확인하려면 체크를 해제하세요.", "「更新しない」がオンのため GitHub を確認しません。確認するにはチェックを外してください。", "Отмечено «Без обновлений»; GitHub не проверяется. Снимите флажок для проверки."],
 ["planda yazan", "in plan", "im Plan", "계획서 표기", "プラン記載", "в плане"],
 ["Yalnız referans dozun en az yarısını alan hedefler gösterilir; başka planların hedefleri listelenmez.", "Only targets receiving at least half of the reference dose are shown; targets of other plans are not listed.", "Es werden nur Zielvolumen gezeigt, die mindestens die Hälfte der Referenzdosis erhalten; Ziele anderer Pläne werden nicht aufgeführt.", "기준 선량의 절반 이상을 받는 표적만 표시하며 다른 계획의 표적은 나열하지 않습니다.", "基準線量の半分以上を受ける標的のみ表示し、他のプランの標的は表示しません。", "Показаны только мишени, получающие не менее половины опорной дозы; мишени других планов не выводятся."],

 ["Bir yapının eğrisine tıklayın; basılı tutup sürükleyince o yapının değerleri eğri boyunca gösterilir.", "Click a structure's curve; hold and drag to follow that structure's values along the curve.", "Auf die Kurve einer Struktur klicken; mit gedrückter Taste ziehen, um ihre Werte entlang der Kurve zu sehen.", "구조물 곡선을 클릭하고 누른 채 끌면 그 구조물의 값이 곡선을 따라 표시됩니다.", "構造の曲線をクリックし、押したままドラッグすると曲線に沿ってその構造の値が表示されます。", "Щёлкните кривую структуры; удерживая кнопку и перемещая мышь, смотрите её значения вдоль кривой."],

 ["Yapı setleri", "Structure sets", "Struktursets", "구조물 세트", "構造セット", "Наборы структур"],
 ["Eğriyi göster ya da gizle", "Show or hide the curve", "Kurve ein- oder ausblenden", "곡선 보이기/숨기기", "曲線の表示/非表示", "Показать или скрыть кривую"],
 ["Tablodaki kutularla yapıları tek tek, üstteki kutularla yapı setlerini açıp kapatabilirsiniz.", "Use the boxes in the table to switch structures one by one and the boxes above to switch whole structure sets.", "Mit den Kästchen in der Tabelle schalten Sie Strukturen einzeln, mit den Kästchen oben ganze Struktursets ein und aus.", "표의 상자로 구조물을 하나씩, 위의 상자로 구조물 세트 전체를 켜고 끌 수 있습니다.", "表のチェックで構造を 1 つずつ、上のチェックで構造セット全体を表示/非表示にできます。", "Флажками в таблице структуры включаются по одной, флажками сверху — целые наборы структур."],

 ["Film", "Film", "Film", "필름", "フィルム", "Плёнка"],
 ["Film QA", "Film QA", "Film-QA", "필름 QA", "フィルム QA", "QA плёнки"],
 ["Film QA (Tomoterapi)", "Film QA (TomoTherapy)", "Film-QA (TomoTherapy)", "필름 QA (토모테라피)", "フィルム QA（トモセラピー）", "QA плёнки (томотерапия)"],
 ["Film QA raporu", "Film QA report", "Film-QA-Bericht", "필름 QA 보고서", "フィルム QA レポート", "Отчёт QA плёнки"],
 ["Film ekle (TIFF)", "Add film (TIFF)", "Film hinzufügen (TIFF)", "필름 추가 (TIFF)", "フィルムを追加 (TIFF)", "Добавить плёнку (TIFF)"],
 ["Film yok", "No film", "Kein Film", "필름 없음", "フィルムなし", "Нет плёнки"],
 ["Test", "Test", "Test", "테스트", "テスト", "Тест"],
 ["Tolerans", "Tolerance", "Toleranz", "허용 오차", "許容値", "Допуск"],
 ["Sonuçlar", "Results", "Ergebnisse", "결과", "結果", "Результаты"],
 ["Analiz edilen görüntü", "Analysed image", "Ausgewertetes Bild", "분석한 영상", "解析画像", "Проанализированное изображение"],
 ["Seçilmedi", "Not selected", "Nicht gewählt", "선택 안 함", "未選択", "Не выбрано"],
 ["Sol", "Left", "Links", "왼쪽", "左", "Слева"],
 ["Sağ", "Right", "Rechts", "오른쪽", "右", "Справа"],
 ["Işın düzlemi ve çene dönmesi (Beam Planarity / Jaw Twist)", "Beam Planarity / Jaw Twist", "Strahlebenheit und Blendenverdrehung (Beam Planarity / Jaw Twist)", "빔 평면성과 조 비틀림 (Beam Planarity / Jaw Twist)", "ビーム平面性とジョーのねじれ（Beam Planarity / Jaw Twist）", "Планарность пучка и поворот шторок (Beam Planarity / Jaw Twist)"],
 ["Alan merkezi ve çene ayarı (Field Center vs Jaw Setting)", "Field Center vs Jaw Setting", "Feldmitte vs. Blendeneinstellung (Field Center vs Jaw Setting)", "조 설정별 조사야 중심 (Field Center vs Jaw Setting)", "ジョー設定と照射野中心（Field Center vs Jaw Setting）", "Центр поля и установка шторок (Field Center vs Jaw Setting)"],
 ["MLC dönmesi ve dönme merkezi (MLC Twist / Center of Rotation)", "MLC Twist / Center of Rotation", "MLC-Verdrehung und Rotationszentrum (MLC Twist / Center of Rotation)", "MLC 비틀림과 회전 중심 (MLC Twist / Center of Rotation)", "MLC のねじれと回転中心（MLC Twist / Center of Rotation）", "Поворот MLC и центр вращения (MLC Twist / Center of Rotation)"],
 ["Tavan lazeri (Overhead Laser)", "Overhead Laser", "Deckenlaser (Overhead Laser)", "천장 레이저 (Overhead Laser)", "天井レーザー（Overhead Laser）", "Потолочный лазер (Overhead Laser)"],
 ["Gantri tarafı (filmdeki ok)", "Gantry side (arrow on the film)", "Gantry-Seite (Pfeil auf dem Film)", "갠트리 쪽 (필름의 화살표)", "ガントリー側（フィルムの矢印）", "Сторона гантри (стрелка на плёнке)"],
 ["Film yüzü cama bakarak tarandı (aynalı)", "Film scanned face down on the glass (mirrored)", "Film mit der Schichtseite zum Glas gescannt (gespiegelt)", "필름 면을 유리 쪽으로 스캔 (거울상)", "フィルム面をガラス側にしてスキャン（鏡像）", "Плёнка сканирована лицом к стеклу (зеркально)"],
 ["Film-izomerkez mesafesi", "Film-to-isocentre distance", "Abstand Film–Isozentrum", "필름-아이소센터 거리", "フィルム-アイソセンター距離", "Расстояние плёнка–изоцентр"],
 ["Film-izomerkez mesafesi (IEC Z)", "Film-to-isocentre distance (IEC Z)", "Abstand Film–Isozentrum (IEC Z)", "필름-아이소센터 거리 (IEC Z)", "フィルム-アイソセンター距離（IEC Z）", "Расстояние плёнка–изоцентр (IEC Z)"],
 ["İşaret girmek için düğmeye basıp film üzerinde tıklayın:", "To enter marks, press a button and click on the film:", "Zum Setzen der Markierungen Taste drücken und auf den Film klicken:", "표시를 넣으려면 버튼을 누르고 필름을 클릭하세요:", "マークを入れるにはボタンを押してフィルム上をクリック:", "Чтобы поставить метки, нажмите кнопку и щёлкните по плёнке:"],
 ["Enine lazer işaretleri (2)", "Transverse laser marks (2)", "Transversale Lasermarken (2)", "횡단 레이저 표시 (2)", "横断レーザーマーク (2)", "Метки поперечного лазера (2)"],
 ["Sagital lazer işaretleri (2)", "Sagittal laser marks (2)", "Sagittale Lasermarken (2)", "시상 레이저 표시 (2)", "矢状レーザーマーク (2)", "Метки сагиттального лазера (2)"],
 ["İşaretleri temizle", "Clear marks", "Markierungen löschen", "표시 지우기", "マークを消去", "Очистить метки"],
 ["Çene kayması, izomerkeze izdüşmüş (IEC Y)", "Jaw offset projected to isocentre (IEC Y)", "Blendenversatz, auf Isozentrum projiziert (IEC Y)", "아이소센터로 투영한 조 편위 (IEC Y)", "アイソセンターに投影したジョーのずれ（IEC Y）", "Смещение шторок, проекция на изоцентр (IEC Y)"],
 ["Çene dönmesi", "Jaw twist", "Blendenverdrehung", "조 비틀림", "ジョーのねじれ", "Поворот шторок"],
 ["Filmdeki kayma (0° − 180°)", "Offset on film (0° − 180°)", "Versatz auf dem Film (0° − 180°)", "필름상의 편위 (0° − 180°)", "フィルム上のずれ（0° − 180°）", "Смещение на плёнке (0° − 180°)"],
 ["Pozlama genişliği 0° / 180°", "Exposure width 0° / 180°", "Belichtungsbreite 0° / 180°", "조사 폭 0° / 180°", "照射幅 0° / 180°", "Ширина экспозиции 0° / 180°"],
 ["MLC kayması (fiziksel, IEC X)", "MLC offset (physical, IEC X)", "MLC-Versatz (physikalisch, IEC X)", "MLC 편위 (물리적, IEC X)", "MLC のずれ（物理値、IEC X）", "Смещение MLC (физическое, IEC X)"],
 ["Sol pozlama – orta pozlama", "Left exposure – central exposure", "Linke Belichtung – mittlere Belichtung", "왼쪽 조사 – 중앙 조사", "左照射 – 中央照射", "Левая экспозиция – центральная"],
 ["Sağ pozlama – orta pozlama", "Right exposure – central exposure", "Rechte Belichtung – mittlere Belichtung", "오른쪽 조사 – 중앙 조사", "右照射 – 中央照射", "Правая экспозиция – центральная"],
 ["MLC dönmesi (fiziksel)", "MLC twist (physical)", "MLC-Verdrehung (physikalisch)", "MLC 비틀림 (물리적)", "MLC のねじれ（物理値）", "Поворот MLC (физический)"],
 ["doğrulanmadı", "not validated", "nicht validiert", "검증 안 됨", "未検証", "не проверено"],
 ["İki alan merkezi arası en büyük fark (IEC Y)", "Max difference between any two field centres (IEC Y)", "Größte Differenz zwischen zwei Feldmitten (IEC Y)", "두 조사야 중심 간 최대 차이 (IEC Y)", "2 つの照射野中心間の最大差（IEC Y）", "Наибольшая разница между центрами полей (IEC Y)"],
 ["merkez − ortalama", "centre − mean", "Mitte − Mittelwert", "중심 − 평균", "中心 − 平均", "центр − среднее"],
 ["Pozlama merkezi − enine lazer (IEC Y)", "Exposure centre − transverse laser (IEC Y)", "Belichtungsmitte − transversaler Laser (IEC Y)", "조사 중심 − 횡단 레이저 (IEC Y)", "照射中心 − 横断レーザー（IEC Y）", "Центр экспозиции − поперечный лазер (IEC Y)"],
 ["Enine lazerin pozlamaya göre dönmesi", "Rotation of the transverse laser relative to the exposure", "Drehung des transversalen Lasers zur Belichtung", "조사 대비 횡단 레이저 회전", "照射に対する横断レーザーの回転", "Поворот поперечного лазера относительно экспозиции"],
 ["Pozlama merkezi − sagital lazer (IEC X)", "Exposure centre − sagittal laser (IEC X)", "Belichtungsmitte − sagittaler Laser (IEC X)", "조사 중심 − 시상 레이저 (IEC X)", "照射中心 − 矢状レーザー（IEC X）", "Центр экспозиции − сагиттальный лазер (IEC X)"],
 ["işaret yönü doğrulanmadı", "sign not validated", "Vorzeichen nicht validiert", "부호 검증 안 됨", "符号未検証", "знак не проверен"],
 ["Gantri tarafı seçilmedi: işaret (+/−) belirsiz.", "Gantry side not selected: the sign (+/−) is undetermined.", "Gantry-Seite nicht gewählt: Vorzeichen (+/−) unbestimmt.", "갠트리 쪽 미선택: 부호(+/−)가 정해지지 않았습니다.", "ガントリー側が未選択: 符号（+/−）は不定です。", "Сторона гантри не выбрана: знак (+/−) не определён."],
 ["Film analizi tamam.", "Film analysis done.", "Filmauswertung fertig.", "필름 분석 완료.", "フィルム解析完了。", "Анализ плёнки завершён."],
 ["Film analiz edilemedi: ", "Film could not be analysed: ", "Film konnte nicht ausgewertet werden: ", "필름 분석 실패: ", "フィルムを解析できません: ", "Не удалось проанализировать плёнку: "],
 ["Önce film (TIFF) yükleyin.", "Load a film (TIFF) first.", "Zuerst einen Film (TIFF) laden.", "먼저 필름(TIFF)을 불러오세요.", "先にフィルム（TIFF）を読み込んでください。", "Сначала загрузите плёнку (TIFF)."],
 ["Film taraması yüklendi. Film QA penceresi açıldı.", "Film scan loaded. The film QA window is open.", "Filmscan geladen. Das Film-QA-Fenster ist geöffnet.", "필름 스캔을 불러왔습니다. 필름 QA 창이 열렸습니다.", "フィルムスキャンを読み込みました。フィルム QA ウィンドウを開きました。", "Скан плёнки загружен. Открыто окно QA плёнки."],
 ["TIFF dosyası tanınmadı.", "TIFF file not recognised.", "TIFF-Datei nicht erkannt.", "TIFF 파일을 인식할 수 없습니다.", "TIFF ファイルを認識できません。", "Файл TIFF не распознан."],
 ["Sıkıştırılmış TIFF desteklenmiyor. Filmi sıkıştırmasız TIFF olarak kaydedin.", "Compressed TIFF is not supported. Save the film as an uncompressed TIFF.", "Komprimiertes TIFF wird nicht unterstützt. Film als unkomprimiertes TIFF speichern.", "압축 TIFF는 지원하지 않습니다. 비압축 TIFF로 저장하세요.", "圧縮 TIFF には対応していません。非圧縮 TIFF で保存してください。", "Сжатый TIFF не поддерживается. Сохраните плёнку как несжатый TIFF."],
 ["Bu TIFF düzeni desteklenmiyor.", "This TIFF layout is not supported.", "Dieses TIFF-Format wird nicht unterstützt.", "이 TIFF 구조는 지원하지 않습니다.", "この TIFF 形式には対応していません。", "Эта структура TIFF не поддерживается."],
 ["Filmde iki pozlama (0° ve 180°) bulunamadı.", "Two exposures (0° and 180°) were not found on the film.", "Zwei Belichtungen (0° und 180°) wurden auf dem Film nicht gefunden.", "필름에서 두 조사(0°, 180°)를 찾지 못했습니다.", "フィルム上に 2 つの照射（0° と 180°）が見つかりません。", "На плёнке не найдены две экспозиции (0° и 180°)."],
 ["Filmde üç MLC pozlaması bulunamadı.", "Three MLC exposures were not found on the film.", "Drei MLC-Belichtungen wurden auf dem Film nicht gefunden.", "필름에서 세 개의 MLC 조사를 찾지 못했습니다.", "フィルム上に 3 つの MLC 照射が見つかりません。", "На плёнке не найдены три экспозиции MLC."],
 ["Filmde ayrı pozlama bölgeleri bulunamadı.", "Separate exposure regions were not found on the film.", "Getrennte Belichtungsbereiche wurden auf dem Film nicht gefunden.", "필름에서 개별 조사 영역을 찾지 못했습니다.", "フィルム上に個別の照射領域が見つかりません。", "На плёнке не найдены отдельные области экспозиции."],
 ["Pozlama bulunamadı.", "Exposure not found.", "Belichtung nicht gefunden.", "조사를 찾지 못했습니다.", "照射が見つかりません。", "Экспозиция не найдена."],
 ["Enine lazer için iki işaret tıklayın (pozlamanın iki ucunda).", "Click two marks for the transverse laser (at both ends of the exposure).", "Zwei Marken für den transversalen Laser anklicken (an beiden Enden der Belichtung).", "횡단 레이저 표시 두 개를 클릭하세요 (조사의 양 끝).", "横断レーザーのマークを 2 つクリックしてください（照射の両端）。", "Щёлкните две метки поперечного лазера (на обоих концах экспозиции)."],
 ["Lazer testi sonucu tıklanan işaret noktalarına bağlıdır; RIT ile karşılaştırılamadı.", "The laser test result depends on the clicked mark points; it could not be compared with RIT.", "Das Ergebnis des Lasertests hängt von den angeklickten Markierungen ab; ein Vergleich mit RIT war nicht möglich.", "레이저 테스트 결과는 클릭한 표시 위치에 따라 달라지며 RIT와 비교하지 못했습니다.", "レーザーテストの結果はクリックしたマーク位置に依存し、RIT とは比較できていません。", "Результат лазерного теста зависит от отмеченных точек; сравнить с RIT не удалось."],
 ["Tomoterapi film testleri (TG-148): film taraması (TIFF) açılır, test seçilir, sonuç toleransla karşılaştırılır. Lazer testinde işaretler film üzerinde tıklanarak girilir.", "TomoTherapy film tests (TG-148): open a film scan (TIFF), choose the test and the result is compared with the tolerance. For the laser test the marks are entered by clicking on the film.", "TomoTherapy-Filmtests (TG-148): Filmscan (TIFF) öffnen, Test wählen, Ergebnis wird mit der Toleranz verglichen. Beim Lasertest werden die Marken durch Klicken auf den Film gesetzt.", "토모테라피 필름 테스트 (TG-148): 필름 스캔(TIFF)을 열고 테스트를 고르면 결과를 허용 오차와 비교합니다. 레이저 테스트에서는 필름을 클릭해 표시를 넣습니다.", "トモセラピーのフィルムテスト（TG-148）: フィルムスキャン（TIFF）を開き、テストを選ぶと結果が許容値と比較されます。レーザーテストではフィルム上をクリックしてマークを入れます。", "Тесты томотерапии на плёнке (TG-148): откройте скан плёнки (TIFF), выберите тест, результат сравнивается с допуском. В лазерном тесте метки ставятся щелчком по плёнке."],
 ["Yöntem ve doğrulama: TG-148 tolerans değerleri. 72-75 dpi taramada RIT ile fark ışın düzleminde yaklaşık ±0,1 mm, MLC ve alan merkezinde 0,03-0,06 mm bulundu; sınıra yakın sonuçları RIT ile teyit edin.", "Method and validation: TG-148 tolerances. With 72-75 dpi scans the difference from RIT was about ±0.1 mm for beam planarity and 0.03-0.06 mm for MLC and field centre; confirm results near the limit with RIT.", "Methode und Validierung: TG-148-Toleranzen. Bei 72-75-dpi-Scans lag die Abweichung zu RIT bei der Strahlebenheit bei etwa ±0,1 mm, bei MLC und Feldmitte bei 0,03-0,06 mm; grenznahe Ergebnisse mit RIT bestätigen.", "방법과 검증: TG-148 허용 오차. 72-75 dpi 스캔에서 RIT와의 차이는 빔 평면성에서 약 ±0.1 mm, MLC와 조사야 중심에서 0.03-0.06 mm였습니다. 한계에 가까운 결과는 RIT로 확인하세요.", "方法と検証: TG-148 の許容値。72-75 dpi スキャンでは RIT との差はビーム平面性で約 ±0.1 mm、MLC と照射野中心で 0.03-0.06 mm でした。許容限界に近い結果は RIT で確認してください。", "Метод и проверка: допуски TG-148. При сканировании 72-75 dpi отличие от RIT составило около ±0,1 мм для планарности пучка и 0,03-0,06 мм для MLC и центра поля; результаты у границы допуска подтверждайте в RIT."],
 ["Yöntem: kırmızı kanal, kararma = 1 − değer / arka plan; kenarlar yarı yükseklikten. Işın düzleminde 0° ve 180° yarılarına doğru oturtulur, birleşme yerindeki fark × SAD / (2 × mesafe) ile izomerkeze izdüşer; çene dönmesi iki doğru arasındaki açının yarısıdır. MLC kayması iki yan pozlamanın orta pozlamaya uzaklıkları farkının yarısıdır. 72-75 dpi taramada RIT ile fark ışın düzleminde yaklaşık ±0,1 mm, MLC ve alan merkezinde 0,03-0,06 mm bulundu; sınıra yakın sonuçları RIT ile teyit edin.", "Method: red channel, darkening = 1 − value / background; edges at half maximum. For beam planarity lines are fitted to the 0° and 180° halves and the difference at the junction is projected to isocentre × SAD / (2 × distance); jaw twist is half the angle between the lines. MLC offset is half the difference of the side exposures' distances to the central exposure. With 72-75 dpi scans the difference from RIT was about ±0.1 mm for beam planarity and 0.03-0.06 mm for MLC and field centre; confirm results near the limit with RIT.", "Methode: Rotkanal, Schwärzung = 1 − Wert / Hintergrund; Kanten bei halber Höhe. Für die Strahlebenheit werden Geraden an die 0°- und 180°-Hälften angepasst und die Differenz an der Nahtstelle × SAD / (2 × Abstand) aufs Isozentrum projiziert; die Blendenverdrehung ist der halbe Winkel zwischen den Geraden. Der MLC-Versatz ist die halbe Differenz der Abstände der seitlichen Belichtungen zur mittleren. Bei 72-75-dpi-Scans lag die Abweichung zu RIT bei der Strahlebenheit bei etwa ±0,1 mm, bei MLC und Feldmitte bei 0,03-0,06 mm; grenznahe Ergebnisse mit RIT bestätigen.", "방법: 빨강 채널, 흑화 = 1 − 값 / 배경, 경계는 반최대값. 빔 평면성은 0°와 180° 절반에 직선을 맞추고 접합부의 차이를 × SAD / (2 × 거리)로 아이소센터에 투영합니다. 조 비틀림은 두 직선 사이 각도의 절반입니다. MLC 편위는 양쪽 조사의 중앙 조사까지 거리 차이의 절반입니다. 72-75 dpi 스캔에서 RIT와의 차이는 빔 평면성에서 약 ±0.1 mm, MLC와 조사야 중심에서 0.03-0.06 mm였습니다. 한계에 가까운 결과는 RIT로 확인하세요.", "方法: 赤チャンネル、黒化 = 1 − 値 / 背景、エッジは半値。ビーム平面性では 0° と 180° の半分に直線を当てはめ、接合部の差を × SAD / (2 × 距離) でアイソセンターに投影します。ジョーのねじれは 2 直線のなす角の半分です。MLC のずれは両側照射の中央照射までの距離差の半分です。72-75 dpi スキャンでは RIT との差はビーム平面性で約 ±0.1 mm、MLC と照射野中心で 0.03-0.06 mm でした。許容限界に近い結果は RIT で確認してください。", "Метод: красный канал, почернение = 1 − значение / фон; края на полувысоте. Для планарности к половинам 0° и 180° подгоняются прямые, разность в месте стыка проецируется на изоцентр × SAD / (2 × расстояние); поворот шторок — половина угла между прямыми. Смещение MLC — половина разности расстояний боковых экспозиций до центральной. При сканировании 72-75 dpi отличие от RIT составило около ±0,1 мм для планарности пучка и 0,03-0,06 мм для MLC и центра поля; результаты у границы допуска подтверждайте в RIT."],
 ["Film QA: Tomoterapi film testlerini (ışın düzlemi, alan merkezi, MLC, tavan lazeri) TIFF taramasından analiz eder, TG-148 toleransıyla karşılaştırır ve rapor üretir.", "Film QA: analyses TomoTherapy film tests (beam planarity, field centre, MLC, overhead laser) from a TIFF scan, compares them with TG-148 tolerances and produces a report.", "Film-QA: wertet TomoTherapy-Filmtests (Strahlebenheit, Feldmitte, MLC, Deckenlaser) aus einem TIFF-Scan aus, vergleicht mit TG-148-Toleranzen und erstellt einen Bericht.", "필름 QA: TIFF 스캔으로 토모테라피 필름 테스트(빔 평면성, 조사야 중심, MLC, 천장 레이저)를 분석하고 TG-148 허용 오차와 비교해 보고서를 만듭니다.", "フィルム QA: TIFF スキャンからトモセラピーのフィルムテスト（ビーム平面性、照射野中心、MLC、天井レーザー）を解析し、TG-148 の許容値と比較してレポートを作成します。", "QA плёнки: анализирует тесты томотерапии на плёнке (планарность, центр поля, MLC, потолочный лазер) по скану TIFF, сравнивает с допусками TG-148 и создаёт отчёт."],

 ["Bir yapının eğrisine tıklayın: o noktadaki doz ve hacim gösterilir.", "Click a structure's curve to see the dose and volume at that point.", "Klicken Sie auf die Kurve einer Struktur: Dosis und Volumen an diesem Punkt werden angezeigt.", "구조물의 곡선을 클릭하면 그 점의 선량과 체적이 표시됩니다.", "構造の曲線をクリックすると、その点の線量と体積が表示されます。", "Щёлкните кривую структуры: будут показаны доза и объём в этой точке."],

 ["Kullanım kılavuzu", "User guide", "Benutzerhandbuch", "사용 설명서", "使用説明書", "Руководство"],

 ["Hasta QA: PTW VeriSoft ölçümünü (.mcc) hesaplanan RTDOSE ile gamma analiziyle karşılaştırır. Ölçüm düzlemi otomatik eşleştirilir, kriterler ayarlanır, VeriSoft benzeri rapor üretir.", "Patient QA: compares a PTW VeriSoft measurement (.mcc) with the calculated RTDOSE by gamma analysis. The measurement plane is aligned automatically, the criteria are adjustable and a VeriSoft-like report is produced.", "Patienten-QA: vergleicht eine PTW-VeriSoft-Messung (.mcc) per Gamma-Analyse mit dem berechneten RTDOSE. Die Messebene wird automatisch ausgerichtet, Kriterien sind einstellbar, ein VeriSoft-ähnlicher Bericht wird erstellt.", "환자 QA: PTW VeriSoft 측정(.mcc)을 계산된 RTDOSE와 감마 분석으로 비교합니다. 측정 평면을 자동 정렬하고 기준을 조정하며 VeriSoft와 비슷한 보고서를 만듭니다.", "患者 QA: PTW VeriSoft 測定（.mcc）を計算 RTDOSE とガンマ解析で比較します。測定面は自動で位置合わせされ、基準は調整でき、VeriSoft に似たレポートを作成します。", "QA пациента: сравнивает измерение PTW VeriSoft (.mcc) с рассчитанным RTDOSE гамма-анализом. Плоскость измерения совмещается автоматически, критерии настраиваются, создаётся отчёт как в VeriSoft."],

 ["Analiz et", "Analyse", "Analysieren", "분석", "解析", "Анализ"],
 ["Değerlendirilen", "Evaluated", "Ausgewertet", "평가됨", "評価点", "Оценено"],
 ["Eksen yönü", "Axis direction", "Achsrichtung", "축 방향", "軸方向", "Направление осей"],
 ["Elle (Gy)", "Manual (Gy)", "Manuell (Gy)", "수동 (Gy)", "手動 (Gy)", "Вручную (Гр)"],
 ["En yüksek gamma", "Max gamma", "Max. Gamma", "최대 감마", "最大ガンマ", "Макс. гамма"],
 ["Eşik", "Threshold", "Schwelle", "임계값", "閾値", "Порог"],
 ["Eşleştir", "Align", "Ausrichten", "정렬", "位置合わせ", "Совместить"],
 ["Eşleştirme", "Alignment", "Ausrichtung", "정렬", "位置合わせ", "Совмещение"],
 ["Eşleştirme tamam.", "Alignment done.", "Ausrichtung fertig.", "정렬 완료.", "位置合わせ完了。", "Совмещение выполнено."],
 ["Eşleştirme yapılamadı: ", "Alignment failed: ", "Ausrichtung fehlgeschlagen: ", "정렬 실패: ", "位置合わせ失敗: ", "Совмещение не удалось: "],
 ["Fizikçi", "Physicist", "Physiker", "물리학자", "物理士", "Физик"],
 ["GEÇTİ", "PASS", "BESTANDEN", "통과", "合格", "ПРОЙДЕНО"],
 ["KALDI", "FAIL", "NICHT BESTANDEN", "불합격", "不合格", "НЕ ПРОЙДЕНО"],
 ["Gamma 2B (düzlem ↔ düzlem)", "Gamma 2D (plane ↔ plane)", "Gamma 2D (Ebene ↔ Ebene)", "감마 2D (평면 ↔ 평면)", "ガンマ 2D（平面 ↔ 平面）", "Гамма 2D (плоскость ↔ плоскость)"],
 ["Gamma 3B (düzlem ↔ hacim)", "Gamma 3D (plane ↔ volume)", "Gamma 3D (Ebene ↔ Volumen)", "감마 3D (평면 ↔ 체적)", "ガンマ 3D（平面 ↔ 体積）", "Гамма 3D (плоскость ↔ объём)"],
 ["Gamma 3B: her ölçüm noktası için hesaplanan doz hacminde DTA yarıçapının iki katına kadar 3 boyutta arama yapılır (VeriSoft Gamma 3D gibi). Yerel normalizasyonda doz farkı noktanın ölçülen dozuna, globalde seçilen referansa göredir. Eşiğin altındaki noktalar değerlendirilmez. Otomatik eşleştirme ölçümle hesabın kareler farkını en aza indirir; ölçüm ve kurulum hatasını gizleyebilir, sonucu konum değerleriyle birlikte değerlendirin.", "Gamma 3D: for each measured point the calculated dose volume is searched in 3D up to twice the DTA radius (like VeriSoft Gamma 3D). With local normalisation the dose difference is relative to the point's measured dose, with global to the chosen reference. Points below the threshold are not evaluated. Automatic alignment minimises the squared difference between measurement and calculation; it can hide measurement and setup errors, so judge the result together with the position values.", "Gamma 3D: Für jeden Messpunkt wird im berechneten Dosisvolumen in 3D bis zum doppelten DTA-Radius gesucht (wie VeriSoft Gamma 3D). Bei lokaler Normierung bezieht sich die Dosisdifferenz auf die gemessene Dosis des Punktes, bei globaler auf die gewählte Referenz. Punkte unter der Schwelle werden nicht ausgewertet. Die automatische Ausrichtung minimiert die quadratische Differenz zwischen Messung und Berechnung; sie kann Mess- und Aufbaufehler verdecken, beurteilen Sie das Ergebnis zusammen mit den Positionswerten.", "감마 3D: 각 측정점마다 계산된 선량 체적에서 DTA 반경의 두 배까지 3차원으로 탐색합니다(VeriSoft Gamma 3D와 같음). 국소 정규화에서는 선량 차이가 그 점의 측정 선량 기준, 전역에서는 선택한 기준값 기준입니다. 임계값 미만의 점은 평가하지 않습니다. 자동 정렬은 측정과 계산의 제곱 차를 최소화하므로 측정 및 셋업 오류를 가릴 수 있습니다. 결과를 위치 값과 함께 판단하세요.", "ガンマ 3D: 各測定点について、計算線量体積内を DTA 半径の 2 倍まで 3 次元で探索します（VeriSoft Gamma 3D と同様）。ローカル正規化では線量差はその点の測定線量に対して、グローバルでは選択した基準に対して求めます。閾値未満の点は評価しません。自動位置合わせは測定と計算の二乗差を最小化するため、測定やセットアップの誤差を隠すことがあります。結果は位置の値と合わせて判断してください。", "Гамма 3D: для каждой точки измерения в рассчитанном объёме дозы ведётся поиск в 3D до двойного радиуса DTA (как VeriSoft Gamma 3D). При локальной нормировке разность доз относится к измеренной дозе в точке, при глобальной — к выбранной опорной. Точки ниже порога не оцениваются. Автоматическое совмещение минимизирует квадрат разности измерения и расчёта; оно может скрыть ошибки измерения и укладки, оценивайте результат вместе с координатами."],
 ["Gamma hesaplanamadı: ", "Gamma could not be calculated: ", "Gamma konnte nicht berechnet werden: ", "감마 계산 실패: ", "ガンマを計算できません: ", "Не удалось рассчитать гамму: "],
 ["Gamma hesaplanıyor", "Calculating gamma", "Gamma wird berechnet", "감마 계산 중", "ガンマ計算中", "Расчёт гаммы"],
 ["Geçen", "Passed", "Bestanden", "통과", "合格点", "Прошло"],
 ["Geçme sınırı", "Pass limit", "Bestehensgrenze", "통과 기준", "合格基準", "Порог прохождения"],
 ["Global", "Global", "Global", "전역", "グローバル", "Глобальная"],
 ["global", "global", "global", "전역", "グローバル", "глобальная"],
 ["Global referans", "Global reference", "Globale Referenz", "전역 기준", "グローバル基準", "Глобальная опорная доза"],
 ["Grafikte bir noktaya tıklayın: o dozdaki hacimler ve o hacimdeki dozlar gösterilir.", "Click a point on the graph to see the volumes at that dose and the doses at that volume.", "Klicken Sie auf einen Punkt im Diagramm: Volumina bei dieser Dosis und Dosen bei diesem Volumen werden angezeigt.", "그래프의 한 점을 클릭하면 그 선량에서의 체적과 그 체적에서의 선량이 표시됩니다.", "グラフ上の点をクリックすると、その線量での体積とその体積での線量が表示されます。", "Щёлкните точку на графике: будут показаны объёмы при этой дозе и дозы при этом объёме."],
 ["Hasta QA (gamma analizi)", "Patient QA (gamma analysis)", "Patienten-QA (Gamma-Analyse)", "환자 QA (감마 분석)", "患者 QA（ガンマ解析）", "QA пациента (гамма-анализ)"],
 ["Hasta QA (gamma)", "Patient QA (gamma)", "Patienten-QA (Gamma)", "환자 QA (감마)", "患者 QA（ガンマ）", "QA пациента (гамма)"],
 ["Hasta QA raporu", "Patient QA report", "Patienten-QA-Bericht", "환자 QA 보고서", "患者 QA レポート", "Отчёт QA пациента"],
 ["Hazır", "Preset", "Vorgabe", "프리셋", "プリセット", "Шаблон"],
 ["Hesaplanan doz", "Calculated dose", "Berechnete Dosis", "계산 선량", "計算線量", "Рассчитанная доза"],
 ["Hesaplanan doz (RTDOSE) yükleyin.", "Load the calculated dose (RTDOSE).", "Berechnete Dosis (RTDOSE) laden.", "계산 선량(RTDOSE)을 불러오세요.", "計算線量（RTDOSE）を読み込んでください。", "Загрузите рассчитанную дозу (RTDOSE)."],
 ["Hesaplanan hacmin en yükseği", "Max of calculated volume", "Max. des berechneten Volumens", "계산 체적 최대값", "計算体積の最大値", "Максимум рассчитанного объёма"],
 ["hesaplanan hacmin en yükseği", "max of calculated volume", "Max. des berechneten Volumens", "계산 체적 최대값", "計算体積の最大値", "максимума рассчитанного объёма"],
 ["Kalan", "Failed", "Nicht bestanden", "불합격", "不合格点", "Не прошло"],
 ["Konum girin ya da otomatik eşleştirmeyi açın.", "Enter a position or turn on automatic alignment.", "Position eingeben oder automatische Ausrichtung einschalten.", "위치를 입력하거나 자동 정렬을 켜세요.", "位置を入力するか自動位置合わせをオンにしてください。", "Введите положение или включите автосовмещение."],
 ["Kriterler", "Criteria", "Kriterien", "기준", "基準", "Критерии"],
 ["Kurum", "Institution", "Einrichtung", "기관", "施設", "Учреждение"],
 ["Kırmızı", "Red", "Rot", "빨강", "赤", "Красный"],
 ["Normalizasyon", "Normalisation", "Normierung", "정규화", "正規化", "Нормировка"],
 ["Normalizasyon noktası", "Normalisation point", "Normierungspunkt", "정규화 점", "正規化点", "Точка нормировки"],
 ["Normalizasyon noktası: ölçüm koordinatı crossplane, inplane (mm)", "Normalisation point: measurement coordinate crossplane, inplane (mm)", "Normierungspunkt: Messkoordinate Crossplane, Inplane (mm)", "정규화 점: 측정 좌표 crossplane, inplane (mm)", "正規化点: 測定座標 crossplane, inplane (mm)", "Точка нормировки: координата измерения crossplane, inplane (мм)"],
 ["Ortalama gamma", "Mean gamma", "Mittleres Gamma", "평균 감마", "平均ガンマ", "Средняя гамма"],
 ["Otomatik eşleştir (ölçüm düzlemi doz hacminde aranır)", "Automatic alignment (the measurement plane is searched in the dose volume)", "Automatische Ausrichtung (Messebene wird im Dosisvolumen gesucht)", "자동 정렬 (선량 체적에서 측정 평면 탐색)", "自動位置合わせ（線量体積内で測定面を探索）", "Автосовмещение (плоскость измерения ищется в объёме дозы)"],
 ["RTDOSE yok", "No RTDOSE", "Kein RTDOSE", "RTDOSE 없음", "RTDOSE なし", "Нет RTDOSE"],
 ["Sarı", "Yellow", "Gelb", "노랑", "黄", "Жёлтый"],
 ["Yeşil", "Green", "Grün", "초록", "緑", "Зелёный"],
 ["Yerel (her noktanın ölçülen dozu)", "Local (each point's measured dose)", "Lokal (gemessene Dosis jedes Punktes)", "국소 (각 점의 측정 선량)", "ローカル（各点の測定線量）", "Локальная (измеренная доза каждой точки)"],
 ["yerel", "local", "lokal", "국소", "ローカル", "локальная"],
 ["yerel doza göre", "relative to local dose", "bezogen auf lokale Dosis", "국소 선량 기준", "ローカル線量基準", "относительно локальной дозы"],
 ["Yöntem", "Method", "Methode", "방법", "方法", "Метод"],
 ["derinlik", "depth", "Tiefe", "깊이", "深さ", "глубина"],
 ["Ölçüm", "Measurement", "Messung", "측정", "測定", "Измерение"],
 ["Ölçüm (PTW VeriSoft .mcc) hesaplanan RTDOSE ile karşılaştırılır. Ölçüm düzlemi doz hacminde otomatik bulunur; kriterler ayarlanabilir.", "The measurement (PTW VeriSoft .mcc) is compared with the calculated RTDOSE. The measurement plane is found in the dose volume automatically; the criteria are adjustable.", "Die Messung (PTW VeriSoft .mcc) wird mit dem berechneten RTDOSE verglichen. Die Messebene wird automatisch im Dosisvolumen gefunden; die Kriterien sind einstellbar.", "측정(PTW VeriSoft .mcc)을 계산된 RTDOSE와 비교합니다. 측정 평면은 선량 체적에서 자동으로 찾으며 기준은 조정할 수 있습니다.", "測定（PTW VeriSoft .mcc）を計算 RTDOSE と比較します。測定面は線量体積内で自動的に見つけられ、基準は調整できます。", "Измерение (PTW VeriSoft .mcc) сравнивается с рассчитанным RTDOSE. Плоскость измерения находится в объёме дозы автоматически; критерии настраиваются."],
 ["Ölçüm dosyası tanınmadı.", "Measurement file not recognised.", "Messdatei nicht erkannt.", "측정 파일을 인식할 수 없습니다.", "測定ファイルを認識できません。", "Файл измерения не распознан."],
 ["Ölçüm dosyası yüklendi. Hasta QA penceresi açıldı.", "Measurement file loaded. The patient QA window is open.", "Messdatei geladen. Das Patienten-QA-Fenster ist geöffnet.", "측정 파일을 불러왔습니다. 환자 QA 창이 열렸습니다.", "測定ファイルを読み込みました。患者 QA ウィンドウを開きました。", "Файл измерения загружен. Открыто окно QA пациента."],
 ["Ölçüm dosyasında veri bulunamadı.", "No data found in the measurement file.", "Keine Daten in der Messdatei.", "측정 파일에 데이터가 없습니다.", "測定ファイルにデータがありません。", "В файле измерения нет данных."],
 ["Ölçüm doz hacmine sığmıyor.", "The measurement does not fit in the dose volume.", "Die Messung passt nicht in das Dosisvolumen.", "측정이 선량 체적에 맞지 않습니다.", "測定が線量体積に収まりません。", "Измерение не помещается в объём дозы."],
 ["Ölçüm düzlemi doz hacminde aranıyor", "Searching the measurement plane in the dose volume", "Messebene wird im Dosisvolumen gesucht", "선량 체적에서 측정 평면 탐색 중", "線量体積内で測定面を探索中", "Поиск плоскости измерения в объёме дозы"],
 ["Ölçüm ekle (.mcc)", "Add measurement (.mcc)", "Messung hinzufügen (.mcc)", "측정 추가 (.mcc)", "測定を追加 (.mcc)", "Добавить измерение (.mcc)"],
 ["Ölçüm koordinat başlangıcının (0, 0) hasta konumu", "Patient position of the measurement origin (0, 0)", "Patientenposition des Messursprungs (0, 0)", "측정 원점 (0, 0)의 환자 좌표", "測定原点 (0, 0) の患者座標", "Положение начала координат измерения (0, 0) у пациента"],
 ["Ölçüm noktası", "Measurement points", "Messpunkte", "측정점", "測定点数", "Точек измерения"],
 ["Ölçüm yok", "No measurement", "Keine Messung", "측정 없음", "測定なし", "Нет измерения"],
 ["Ölçüm çarpanı", "Measurement factor", "Messfaktor", "측정 보정 계수", "測定係数", "Множитель измерения"],
 ["Ölçümün en yükseği", "Max of measurement", "Max. der Messung", "측정 최대값", "測定の最大値", "Максимум измерения"],
 ["ölçümün en yükseği", "max of measurement", "Max. der Messung", "측정 최대값", "測定の最大値", "максимума измерения"],
 ["ölçüm en yüksek", "measurement max", "Messung max.", "측정 최대", "測定最大", "макс. измерения"],
 ["Önce ölçüm dosyası (.mcc) yükleyin.", "Load a measurement file (.mcc) first.", "Laden Sie zuerst eine Messdatei (.mcc).", "먼저 측정 파일(.mcc)을 불러오세요.", "先に測定ファイル（.mcc）を読み込んでください。", "Сначала загрузите файл измерения (.mcc)."],
 ["Yönetim bilgileri", "Administrative data", "Verwaltungsdaten", "관리 정보", "管理情報", "Административные данные"],
 ["Hasta kimliği", "Patient ID", "Patienten-ID", "환자 ID", "患者 ID", "ID пациента"],
 ["Hasta adı", "Patient name", "Patientenname", "환자 이름", "患者名", "Имя пациента"],
 ["Gamma parametreleri", "Gamma parameters", "Gamma-Parameter", "감마 매개변수", "ガンマパラメータ", "Параметры гаммы"],
 ["Mesafe uyumu (DTA)", "Distance to agreement (DTA)", "Distance to Agreement (DTA)", "일치 거리 (DTA)", "一致距離 (DTA)", "Расстояние согласия (DTA)"],
 ["İstatistik", "Statistics", "Statistik", "통계", "統計", "Статистика"],
 ["Geçme ölçütü", "Passing criterion", "Bestehenskriterium", "통과 기준", "合格基準", "Критерий прохождения"],
 ["Yukarıdaki tüm verileri kontrol ettiğimi ve bu verilere göre tedavinin uygulanabileceğini / uygulanamayacağını onaylarım.", "I confirm that I have checked all the data above and that the treatment according to these data shall / shall not proceed.", "Ich bestätige, dass ich alle obigen Daten geprüft habe und die Behandlung gemäß diesen Daten durchgeführt / nicht durchgeführt werden darf.", "위의 모든 자료를 확인하였으며 이 자료에 따른 치료를 시행할 수 있음 / 없음을 확인합니다.", "上記のすべてのデータを確認し、このデータに基づく治療を実施して良い / 実施してはならないことを確認します。", "Подтверждаю, что проверил все приведённые данные и что лечение по этим данным может / не может проводиться."],
 ["Tarih", "Date", "Datum", "날짜", "日付", "Дата"],
 ["Ad ve görev", "Name and function", "Name und Funktion", "이름 및 직책", "氏名・職名", "Имя и должность"],
 ["İmza", "Signature", "Unterschrift", "서명", "署名", "Подпись"],

 ["Aynı BT", "Same CT", "Gleiches CT", "같은 CT", "同じ CT", "Та же КТ"],
 ["Aynı BT'deki planlar doğrudan toplanır. Farklı BT'deki planlar için önce iki BT otomatik rijit füzyonla eşlenir; sonucu kontrol edip gerekirse düzeltin.", "Plans on the same CT are summed directly. For plans on different CTs, the two CTs are first matched with an automatic rigid registration; check the result and correct it if needed.", "Pläne auf demselben CT werden direkt summiert. Bei Plänen auf verschiedenen CTs werden die beiden CTs zuerst automatisch rigide registriert; Ergebnis prüfen und bei Bedarf korrigieren.", "같은 CT의 계획은 바로 합산됩니다. 다른 CT의 계획은 먼저 두 CT를 자동 강체 정합으로 맞춥니다. 결과를 확인하고 필요하면 수정하세요.", "同じ CT 上のプランはそのまま合算されます。異なる CT のプランは、まず 2 つの CT を自動剛体レジストレーションで合わせます。結果を確認し、必要なら修正してください。", "Планы на одной КТ суммируются напрямую. Для планов на разных КТ обе КТ сначала совмещаются автоматической жёсткой регистрацией; проверьте результат и при необходимости исправьте."],
 ["BT ilişkisi", "CT relation", "CT-Beziehung", "CT 관계", "CT の関係", "Связь с КТ"],
 ["Bu dozun BT'si yüklü değil", "The CT of this dose is not loaded", "Das CT dieser Dosis ist nicht geladen", "이 선량의 CT가 로드되지 않았습니다", "この線量の CT が読み込まれていません", "КТ этой дозы не загружена"],
 ["Doz toplama", "Dose summation", "Dosissummation", "선량 합산", "線量合算", "Суммирование доз"],
 ["Doz toplama (plan toplamı, füzyon)", "Dose summation (plan sum, registration)", "Dosissummation (Plansumme, Registrierung)", "선량 합산 (계획 합, 정합)", "線量合算(プラン合計、レジストレーション)", "Суммирование доз (сумма планов, регистрация)"],
 ["Doz toplama için en az bir BT ve bir RTDOSE yükleyin.", "Load at least one CT and one RTDOSE for dose summation.", "Für die Dosissummation mindestens ein CT und eine RTDOSE laden.", "선량 합산에는 CT와 RTDOSE가 하나 이상 필요합니다.", "線量合算には CT と RTDOSE を少なくとも 1 つずつ読み込んでください。", "Для суммирования доз загрузите хотя бы одну КТ и одну RTDOSE."],
 ["Doz toplamı", "Dose sum", "Dosissumme", "선량 합", "線量合計", "Сумма доз"],
 ["Doz toplamı hesaplanıyor.", "Calculating the dose sum.", "Dosissumme wird berechnet.", "선량 합을 계산하는 중입니다.", "線量合計を計算しています。", "Вычисляется сумма доз."],
 ["Doz toplanamadı: ", "Dose could not be summed: ", "Dosis konnte nicht summiert werden: ", "선량을 합산할 수 없습니다: ", "線量を合算できませんでした: ", "Не удалось просуммировать дозы: "],
 ["Dozlar hedef BT ile çakışmıyor.", "The doses do not overlap the target CT.", "Die Dosen überlappen nicht mit dem Ziel-CT.", "선량이 대상 CT와 겹치지 않습니다.", "線量が対象 CT と重なりません。", "Дозы не перекрываются с целевой КТ."],
 ["Fiziksel doz", "Physical dose", "Physikalische Dosis", "물리 선량", "物理線量", "Физическая доза"],
 ["fiziksel", "physical", "physikalisch", "물리", "物理", "физическая"],
 ["Füzyon hesaplanıyor (otomatik rijit).", "Calculating registration (automatic rigid).", "Registrierung wird berechnet (automatisch, rigide).", "정합을 계산하는 중입니다 (자동 강체).", "レジストレーションを計算しています(自動剛体)。", "Вычисляется регистрация (автоматическая жёсткая)."],
 ["Füzyon tamam", "Registration done", "Registrierung fertig", "정합 완료", "レジストレーション完了", "Регистрация выполнена"],
 ["Füzyon yapılamadı: ", "Registration failed: ", "Registrierung fehlgeschlagen: ", "정합 실패: ", "レジストレーションできませんでした: ", "Регистрация не удалась: "],
 ["Füzyon yapılmadı", "Not registered", "Nicht registriert", "정합되지 않음", "未レジストレーション", "Регистрация не выполнена"],
 ["Füzyon yap", "Register", "Registrieren", "정합", "レジストレーション", "Регистрация"],
 ["Füzyonu yenile", "Redo registration", "Registrierung wiederholen", "정합 다시 하기", "レジストレーションをやり直す", "Повторить регистрацию"],
 ["Füzyonu doz bölgesine odakla", "Focus registration on the dose region", "Registrierung auf das Dosisgebiet fokussieren", "선량 영역에 정합 집중", "線量領域にレジストレーションを絞る", "Сосредоточить регистрацию на области дозы"],
 ["Füzyonu elle düzelt", "Adjust registration manually", "Registrierung manuell anpassen", "정합 수동 조정", "レジストレーションを手動で調整", "Ручная коррекция регистрации"],
 ["Füzyonu göster", "Show registration", "Registrierung anzeigen", "정합 보기", "レジストレーションを表示", "Показать регистрацию"],
 ["Hedef BT", "Target CT", "Ziel-CT", "대상 CT", "対象 CT", "Целевая КТ"],
 ["Kaplama olarak hareketli BT gösteriliyor (kemik sıcak renkte). Kemikler örtüşmeli. Değerleri değiştirince görüntü hemen güncellenir. Ayarlar'daki kaydırma okları da kullanılabilir; sonra Kaydırma düğmelerini füzyona ekle'ye basın.", "The moving CT is shown as an overlay (bone in warm colours). The bones should overlap. The image updates as soon as you change the values. You can also use the shift arrows under Settings, then press Add the shift buttons to the registration.", "Das bewegte CT wird als Überlagerung gezeigt (Knochen in warmen Farben). Die Knochen sollten sich decken. Das Bild aktualisiert sich sofort beim Ändern der Werte. Sie können auch die Verschiebepfeile unter Einstellungen nutzen und dann Verschiebetasten in die Registrierung übernehmen drücken.", "이동 CT가 오버레이로 표시됩니다(뼈는 따뜻한 색). 뼈가 겹쳐야 합니다. 값을 바꾸면 영상이 바로 갱신됩니다. 설정의 이동 화살표도 사용할 수 있으며, 그 후 이동 버튼을 정합에 추가를 누르세요.", "移動 CT をオーバーレイで表示しています(骨は暖色)。骨が重なるはずです。値を変えるとすぐに画像が更新されます。設定の移動矢印も使えます。その後「移動ボタンの量をレジストレーションに加える」を押してください。", "Подвижная КТ показана как наложение (кости тёплым цветом). Кости должны совпадать. Изображение обновляется сразу при изменении значений. Можно использовать и стрелки сдвига в Настройках, затем нажать «Добавить сдвиг кнопками к регистрации»."],
 ["Kaydırma düğmelerini füzyona ekle", "Add the shift buttons to the registration", "Verschiebetasten in die Registrierung übernehmen", "이동 버튼을 정합에 추가", "移動ボタンの量をレジストレーションに加える", "Добавить сдвиг кнопками к регистрации"],
 ["Plan dozu, uygulanan fraksiyon / planlanan fraksiyon oranıyla ölçeklenir. EQD2'de fraksiyon başı doz = plan dozu / planlanan fraksiyon. Füzyon rijittir (döndürme + kaydırma); organ hareketi ve şekil değişimi hesaba girmez. Klinik karar için planlama sisteminin toplamıyla karşılaştırın.", "The plan dose is scaled by delivered / planned fractions. In EQD2, dose per fraction = plan dose / planned fractions. Registration is rigid (rotation + shift); organ motion and deformation are not included. Compare with the planning system's sum for clinical decisions.", "Die Plandosis wird mit applizierten / geplanten Fraktionen skaliert. Bei EQD2 gilt Dosis pro Fraktion = Plandosis / geplante Fraktionen. Die Registrierung ist rigide (Rotation + Verschiebung); Organbewegung und Verformung werden nicht berücksichtigt. Für klinische Entscheidungen mit der Summe des Planungssystems vergleichen.", "계획 선량은 시행/계획 분할 횟수 비율로 조정됩니다. EQD2에서 분할당 선량 = 계획 선량 / 계획 분할 횟수입니다. 정합은 강체(회전 + 이동)이며 장기 움직임과 변형은 반영하지 않습니다. 임상 결정에는 치료계획 시스템의 합과 비교하세요.", "プラン線量は実施回数 / 計画回数の比で換算されます。EQD2 では 1 回線量 = プラン線量 / 計画回数です。レジストレーションは剛体(回転 + 平行移動)で、臓器の動きや変形は含みません。臨床判断には治療計画装置の合算と比較してください。", "Доза плана масштабируется отношением проведённых / запланированных фракций. В EQD2 доза за фракцию = доза плана / запланированные фракции. Регистрация жёсткая (поворот + сдвиг); движение и деформация органов не учитываются. Для клинических решений сравните с суммой системы планирования."],
 ["Planlanan fraksiyon", "Planned fractions", "Geplante Fraktionen", "계획 분할 횟수", "計画回数", "Запланированные фракции"],
 ["Uygulanan fraksiyon", "Delivered fractions", "Applizierte Fraktionen", "시행 분할 횟수", "実施回数", "Проведённые фракции"],
 ["Topla", "Sum", "Summieren", "합산", "合算", "Суммировать"],
 ["Toplama", "Summation", "Summation", "합산 방식", "合算方法", "Суммирование"],
 ["Toplanacak doz seçin.", "Select the doses to sum.", "Zu summierende Dosen auswählen.", "합산할 선량을 선택하세요.", "合算する線量を選んでください。", "Выберите дозы для суммирования."],
 ["doz bölgesine odaklı", "focused on the dose region", "auf das Dosisgebiet fokussiert", "선량 영역 집중", "線量領域に限定", "с упором на область дозы"],
 ["dönme", "rotation", "Drehung", "회전", "回転", "поворот"],
 ["elle düzeltildi", "adjusted manually", "manuell angepasst", "수동 조정됨", "手動調整済み", "исправлено вручную"],
 ["onaylı", "approved", "freigegeben", "승인됨", "承認済み", "утверждён"],
 ["onaysız", "unapproved", "nicht freigegeben", "미승인", "未承認", "не утверждён"],
 ["yapay zekâ / otomatik kontur", "AI / automatic contours", "KI / automatische Konturen", "AI / 자동 윤곽", "AI / 自動輪郭", "ИИ / автоматические контуры"],
 ["DVH için doz serisi yok.", "There is no dose series for a DVH.", "Keine Dosisserie für ein DVH.", "DVH에 사용할 선량 시리즈가 없습니다.", "DVH 用の線量シリーズがありません。", "Нет серии дозы для DVH."],
 ["DVH için bu dozun BT'sinde yapı seti (RTSTRUCT) yok.", "There is no structure set (RTSTRUCT) on the CT of this dose for a DVH.", "Für ein DVH gibt es auf dem CT dieser Dosis kein Strukturset (RTSTRUCT).", "이 선량의 CT에 DVH용 구조 세트(RTSTRUCT)가 없습니다.", "この線量の CT に DVH 用の構造セット(RTSTRUCT)がありません。", "На КТ этой дозы нет набора структур (RTSTRUCT) для DVH."],
 ["Ekrandaki doz ve aynı BT'nin yapı setiyle doz-hacim histogramını (DVH) açar. Yapay zekâ ile çizilmiş setler, onaylı set varsa başta gizlidir; RT sekmesinden açılabilir.", "Opens the dose-volume histogram (DVH) for the dose on screen with the structure set of the same CT. Structure sets drawn by AI start hidden when an approved set exists; you can turn them on in the RT tab.", "Öffnet das Dosis-Volumen-Histogramm (DVH) für die angezeigte Dosis mit dem Strukturset desselben CT. KI-Strukturen sind ausgeblendet, wenn ein freigegebenes Set vorhanden ist; im RT-Tab einschaltbar.", "화면의 선량과 같은 CT의 구조 세트로 선량-부피 히스토그램(DVH)을 엽니다. 승인된 세트가 있으면 AI가 그린 세트는 처음에 숨겨지며 RT 탭에서 켤 수 있습니다.", "表示中の線量と同じ CT の構造セットで線量体積ヒストグラム(DVH)を開きます。承認済みセットがある場合、AI で描いたセットは最初は非表示で、RT タブで表示できます。", "Открывает гистограмму доза-объём (DVH) для показанной дозы с набором структур той же КТ. Наборы, нарисованные ИИ, при наличии утверждённого набора сначала скрыты; включить их можно на вкладке RT."],
 ["Aynı BT'deki planları doğrudan, farklı BT'deki planları otomatik rijit füzyonla toplar (fiziksel ya da EQD2).", "Sums plans on the same CT directly and plans on different CTs with automatic rigid registration (physical or EQD2).", "Summiert Pläne auf demselben CT direkt und Pläne auf verschiedenen CTs mit automatischer rigider Registrierung (physikalisch oder EQD2).", "같은 CT의 계획은 바로, 다른 CT의 계획은 자동 강체 정합으로 합산합니다(물리 또는 EQD2).", "同じ CT のプランはそのまま、異なる CT のプランは自動剛体レジストレーションで合算します(物理または EQD2)。", "Суммирует планы на одной КТ напрямую, а на разных КТ — с автоматической жёсткой регистрацией (физическая доза или EQD2)."],

 ["tümü", "all", "alle", "전체", "すべて", "все"],
 ["Gösterilecek doz (cGy)", "Dose to show (cGy)", "Anzuzeigende Dosis (cGy)", "표시할 선량 (cGy)", "表示する線量 (cGy)", "Показываемая доза (сГр)"],
 ["Tüm dozu göster", "Show the whole dose", "Gesamte Dosis anzeigen", "전체 선량 표시", "全線量を表示", "Показать всю дозу"],
 ["Gösterilen doz", "Dose shown", "Angezeigte Dosis", "표시된 선량", "表示中の線量", "Показанная доза"],
 ["Bu doz plandaki en yüksek dozdan büyük.", "This dose is higher than the maximum dose of the plan.", "Diese Dosis ist höher als die Maximaldosis des Plans.", "이 선량은 계획의 최대 선량보다 큽니다.", "この線量はプランの最大線量より高いです。", "Эта доза выше максимальной дозы плана."],
 ["Tüm doz gösteriliyor.", "The whole dose is shown.", "Die gesamte Dosis wird angezeigt.", "전체 선량을 표시합니다.", "全線量を表示しています。", "Показана вся доза."],
 ["Yazdığınız dozu (cGy) ve üstünü alan bölgeyi gösterir, o dozun izodoz çizgisini çizer. Boş bırakınca tüm doz görünür. Doz gösterilirken görüntü üzerinde rakam tuşlarına basmak bu kutuya yazar. Gy için sonuna Gy yazın (ör. 28,5 Gy).", "Shows the region receiving the dose you type (cGy) or more and draws that isodose line. Leave it empty to see the whole dose. While a dose is shown, pressing number keys over the image types into this box. For Gy, add Gy (e.g. 28.5 Gy).", "Zeigt das Gebiet, das die eingegebene Dosis (cGy) oder mehr erhält, und zeichnet diese Isodosenlinie. Leer lassen, um die gesamte Dosis zu sehen. Während eine Dosis angezeigt wird, schreiben Zifferntasten über dem Bild in dieses Feld. Für Gy „Gy“ anhängen (z. B. 28,5 Gy).", "입력한 선량(cGy) 이상을 받는 영역을 표시하고 그 등선량선을 그립니다. 비워 두면 전체 선량이 보입니다. 선량 표시 중 영상 위에서 숫자 키를 누르면 이 상자에 입력됩니다. Gy는 끝에 Gy를 붙이세요 (예: 28.5 Gy).", "入力した線量(cGy)以上を受ける領域を表示し、その等線量線を描きます。空欄にすると全線量が表示されます。線量表示中に画像上で数字キーを押すとこの欄に入力されます。Gy の場合は末尾に Gy を付けます(例: 28.5 Gy)。", "Показывает область, получающую введённую дозу (сГр) и выше, и рисует эту изодозу. Пустое поле — вся доза. Пока показана доза, цифровые клавиши над изображением вводятся в это поле. Для Гр добавьте Gy (напр. 28,5 Gy)."],

 ["Doz BT üzerinde gösteriliyor. DVH için RT yapı seti (RTSTRUCT) gerekir.", "The dose is shown on the CT. A DVH needs an RT structure set (RTSTRUCT).", "Die Dosis wird auf dem CT angezeigt. Für ein DVH ist ein RT-Strukturset (RTSTRUCT) nötig.", "선량이 CT 위에 표시됩니다. DVH에는 RT 구조 세트(RTSTRUCT)가 필요합니다.", "線量を CT 上に表示しています。DVH には RT 構造セット(RTSTRUCT)が必要です。", "Доза показана на КТ. Для DVH нужен набор структур RT (RTSTRUCT)."],

 ["Nodül ya da kontrastlanan kısım varsa AML ile RCC ayırımı için MR önerilir.", "If there is a nodule or an enhancing component, MRI is recommended to distinguish AML from RCC.", "Bei Knoten oder kontrastmittelaufnehmendem Anteil wird zur Abgrenzung AML gegen RCC eine MRT empfohlen.", "결절이나 조영증강 부분이 있으면 AML과 RCC 감별을 위해 MRI를 권고합니다.", "結節や造影される部分がある場合、AML と RCC の鑑別のため MRI が推奨されます。", "При наличии узла или контрастирующегося компонента для дифференциации АМЛ и ПКР рекомендуется МРТ."],

 ["Yağ yoğunluğu (−10 HU ve altı): anjiyomiyolipom düşünülür. Bosniak sınıflaması yağ içeren kitlelere uygulanmaz.", "Fat attenuation (−10 HU or lower): angiomyolipoma is likely. The Bosniak classification does not apply to fat-containing masses.", "Fettdichte (−10 HU oder weniger): an ein Angiomyolipom denken. Die Bosniak-Klassifikation gilt nicht für fetthaltige Raumforderungen.", "지방 감쇠(−10 HU 이하): 혈관근지방종을 고려합니다. Bosniak 분류는 지방을 포함한 종괴에 적용하지 않습니다.", "脂肪濃度(−10 HU 以下): 血管筋脂肪腫が考えられます。Bosniak 分類は脂肪を含む腫瘤には適用しません。", "Жировая плотность (−10 HU и ниже): вероятна ангиомиолипома. Классификация Bosniak не применяется к жиросодержащим образованиям."],

 ["Sil", "Delete", "Löschen", "삭제", "削除", "Удалить"],
 ["Bu bulgu birleşimi Bosniak 2019 BT sınıflarına uymuyor. Kistik kitle için MR ile değerlendirme önerilir.", "This combination of findings does not fit the Bosniak 2019 CT classes. MRI is recommended to evaluate the cystic mass.", "Diese Befundkombination passt in keine Bosniak-2019-CT-Klasse. Zur Abklärung der zystischen Raumforderung wird eine MRT empfohlen.", "이 소견 조합은 Bosniak 2019 CT 분류에 해당하지 않습니다. 낭성 종괴는 MRI로 평가할 것을 권고합니다.", "この所見の組み合わせは Bosniak 2019 CT の分類に当てはまりません。嚢胞性腫瘤は MRI での評価が推奨されます。", "Это сочетание признаков не подходит ни под один класс Bosniak 2019 для КТ. Для оценки кистозного образования рекомендуется МРТ."],

 ["Turuncu kesikli çizgi: füzyon kaplaması (sağ eksen)", "Orange dashed line: fusion overlay (right axis)", "Orange gestrichelte Linie: Fusionsüberlagerung (rechte Achse)", "주황색 점선: 융합 오버레이 (오른쪽 축)", "オレンジの破線: フュージョンオーバーレイ(右軸)", "Оранжевая пунктирная линия: наложение слияния (правая ось)"],
 ["Kontrastsız BT'de 21-69 HU tanısal değildir. Kontrastlı BT ya da MR gerekir.", "21-69 HU at unenhanced CT is not diagnostic. Contrast-enhanced CT or MRI is needed.", "21-69 HU in der nativen CT sind nicht diagnostisch. Eine kontrastverstärkte CT oder MRT ist nötig.", "비조영 CT의 21-69 HU는 진단적이지 않습니다. 조영 CT 또는 MRI가 필요합니다.", "単純 CT の 21-69 HU は診断的ではありません。造影 CT または MRI が必要です。", "21-69 HU на нативной КТ не являются диагностическими. Нужна КТ с контрастом или МРТ."],
 ["Min.", "Min.", "Min.", "최소", "最小", "Мин."],

 ["Profil", "Profile", "Profil", "프로파일", "プロファイル", "Профиль"],
 ["Uzaklık (mm)", "Distance (mm)", "Abstand (mm)", "거리 (mm)", "距離 (mm)", "Расстояние (мм)"],
 ["Uzunluk", "Length", "Länge", "길이", "長さ", "Длина"],
 ["Penumbra %20-%80 (sol · sağ)", "Penumbra 20-80% (left · right)", "Halbschatten 20-80 % (links · rechts)", "반음영 20-80% (왼쪽 · 오른쪽)", "半影 20-80%(左 · 右)", "Полутень 20-80% (слева · справа)"],
 ["Düzlük (orta %80)", "Flatness (central 80%)", "Homogenität (zentrale 80 %)", "평탄도 (중앙 80%)", "平坦度(中央 80%)", "Плоскостность (центральные 80%)"],
 ["Turuncu kesikli çizgi: füzyon kaplaması", "Orange dashed line: fusion overlay", "Orange gestrichelte Linie: Fusionsüberlagerung", "주황색 점선: 융합 오버레이", "オレンジの破線: フュージョンオーバーレイ", "Оранжевая пунктирная линия: наложение слияния"],
 ["Profil panoya kopyalandı.", "Profile copied to the clipboard.", "Profil in die Zwischenablage kopiert.", "프로파일을 클립보드에 복사했습니다.", "プロファイルをクリップボードにコピーしました。", "Профиль скопирован в буфер обмена."],
 ["Plan kalite indeksleri", "Plan quality indices", "Planqualitätsindizes", "계획 품질 지수", "プラン品質指標", "Индексы качества плана"],
 ["CI RTOG = PIV / TV · CI Paddick = TV_PIV² / (TV × PIV) · HI = (D2 − D98) / D50 · GI = PIV %50 / PIV %100. PIV: referans dozu alan hacim (doz ızgarasının tamamı).", "CI RTOG = PIV / TV · CI Paddick = TV_PIV² / (TV × PIV) · HI = (D2 − D98) / D50 · GI = PIV 50% / PIV 100%. PIV: volume receiving the reference dose (whole dose grid).", "CI RTOG = PIV / TV · CI Paddick = TV_PIV² / (TV × PIV) · HI = (D2 − D98) / D50 · GI = PIV 50 % / PIV 100 %. PIV: Volumen mit Referenzdosis (gesamtes Dosisgitter).", "CI RTOG = PIV / TV · CI Paddick = TV_PIV² / (TV × PIV) · HI = (D2 − D98) / D50 · GI = PIV 50% / PIV 100%. PIV: 기준 선량을 받는 부피(선량 격자 전체).", "CI RTOG = PIV / TV · CI Paddick = TV_PIV² / (TV × PIV) · HI = (D2 − D98) / D50 · GI = PIV 50% / PIV 100%。PIV: 基準線量を受ける体積(線量グリッド全体)。", "CI RTOG = PIV / TV · CI Paddick = TV_PIV² / (TV × PIV) · HI = (D2 − D98) / D50 · GI = PIV 50% / PIV 100%. PIV: объём, получающий опорную дозу (вся дозовая сетка)."],
 ["CI ve GI için RT sekmesinde referans doz girin.", "Enter a reference dose in the RT tab for CI and GI.", "Für CI und GI im RT-Tab eine Referenzdosis eingeben.", "CI와 GI를 보려면 RT 탭에 기준 선량을 입력하세요.", "CI と GI には RT タブで基準線量を入力してください。", "Для CI и GI введите опорную дозу на вкладке RT."],
 ["3B imleç", "3D cursor", "3D-Cursor", "3D 커서", "3D カーソル", "3D-курсор"],
 ["Zaman-yoğunluk eğrisi", "Time-intensity curve", "Zeit-Intensitäts-Kurve", "시간-신호강도 곡선", "時間-信号強度曲線", "Кривая «время-интенсивность»"],
 ["Zaman-yoğunluk eğrisi hesaplanıyor.", "Calculating the time-intensity curve.", "Zeit-Intensitäts-Kurve wird berechnet.", "시간-신호강도 곡선을 계산하는 중입니다.", "時間-信号強度曲線を計算しています。", "Вычисляется кривая «время-интенсивность»."],
 ["Fazların boyutu uyuşmuyor. Eğri çizilemedi.", "The phases have different sizes. The curve could not be drawn.", "Die Phasen haben unterschiedliche Größen. Die Kurve konnte nicht gezeichnet werden.", "위상의 크기가 서로 다릅니다. 곡선을 그릴 수 없습니다.", "フェーズのサイズが一致しません。曲線を描けませんでした。", "Размеры фаз не совпадают. Кривую построить не удалось."],
 ["Tip I: süregelen artış", "Type I: persistent enhancement", "Typ I: kontinuierlicher Anstieg", "유형 I: 지속 증가", "タイプ I: 持続上昇", "Тип I: продолжающееся нарастание"],
 ["Tip II: plato", "Type II: plateau", "Typ II: Plateau", "유형 II: 고원", "タイプ II: プラトー", "Тип II: плато"],
 ["Tip III: yıkanma (washout)", "Type III: washout", "Typ III: Auswaschung (Washout)", "유형 III: 세척(washout)", "タイプ III: ウォッシュアウト", "Тип III: вымывание (washout)"],
 ["Zaman (sn)", "Time (s)", "Zeit (s)", "시간 (초)", "時間 (秒)", "Время (с)"],
 ["Faz", "Phase", "Phase", "위상", "フェーズ", "Фаза"],
 ["Ortalama sinyal", "Mean signal", "Mittleres Signal", "평균 신호", "平均信号", "Средний сигнал"],
 ["erken tepeden son faza değişim", "change from early peak to last phase", "Änderung vom frühen Maximum zur letzten Phase", "초기 정점에서 마지막 위상까지의 변화", "早期ピークから最終フェーズへの変化", "изменение от раннего пика до последней фазы"],
 ["İlk faza göre", "Relative to first phase", "Bezogen auf erste Phase", "첫 위상 대비", "最初のフェーズに対して", "Относительно первой фазы"],
 ["Sınıflama yaklaşık: erken tepeden son faza %10 üstü artış Tip I, ±%10 Tip II, %10 üstü düşüş Tip III. Kontrast öncesi faz ilk fazdır. Tanı için protokol ve kılavuz esas alınır.", "Approximate classification: more than 10% rise from early peak to last phase is Type I, ±10% Type II, more than 10% fall Type III. The pre-contrast phase is the first phase. Follow the protocol and guidelines for diagnosis.", "Näherungsweise Einteilung: mehr als 10 % Anstieg vom frühen Maximum zur letzten Phase Typ I, ±10 % Typ II, mehr als 10 % Abfall Typ III. Die Phase vor Kontrast ist die erste Phase. Für die Diagnose gelten Protokoll und Leitlinien.", "대략적 분류: 초기 정점에서 마지막 위상까지 10% 초과 증가는 유형 I, ±10%는 유형 II, 10% 초과 감소는 유형 III입니다. 조영 전 위상이 첫 위상입니다. 진단은 프로토콜과 지침을 따릅니다.", "概算の分類: 早期ピークから最終フェーズまで 10% を超える上昇はタイプ I、±10% はタイプ II、10% を超える低下はタイプ III。造影前フェーズが最初のフェーズです。診断はプロトコルとガイドラインに従ってください。", "Приблизительная классификация: рост более 10% от раннего пика до последней фазы — тип I, ±10% — тип II, падение более 10% — тип III. Первая фаза — доконтрастная. Для диагноза следуйте протоколу и рекомендациям."],
 ["Faz-içi ortalama", "In-phase mean", "Mittelwert In-Phase", "동위상 평균", "インフェーズ平均", "Среднее in-phase"],
 ["Faz-dışı ortalama", "Opposed-phase mean", "Mittelwert Opposed-Phase", "반대위상 평균", "オポーズドフェーズ平均", "Среднее opposed-phase"],
 ["Sinyal düşüşü (IP − OP) / IP", "Signal drop (IP − OP) / IP", "Signalabfall (IP − OP) / IP", "신호 감소 (IP − OP) / IP", "信号低下 (IP − OP) / IP", "Падение сигнала (IP − OP) / IP"],
 ["Yaklaşık yağ sinyal oranı (IP − OP) / 2IP", "Approximate fat signal fraction (IP − OP) / 2IP", "Ungefährer Fettsignalanteil (IP − OP) / 2IP", "대략적 지방 신호 분율 (IP − OP) / 2IP", "おおよその脂肪信号率 (IP − OP) / 2IP", "Примерная доля жирового сигнала (IP − OP) / 2IP"],
 ["Sürrenal: sinyal düşüşü %16,5 üstü lipitten zengin adenomla uyumlu", "Adrenal: signal drop above 16.5% is consistent with lipid-rich adenoma", "Nebenniere: Signalabfall über 16,5 % passt zu lipidreichem Adenom", "부신: 신호 감소 16.5% 초과는 지질이 풍부한 선종에 부합", "副腎: 信号低下 16.5% 超は脂質に富む腺腫に合致", "Надпочечник: падение сигнала более 16,5% соответствует богатой липидами аденоме"],
 ["Evet", "Yes", "Ja", "예", "はい", "Да"],
 ["Hayır", "No", "Nein", "아니요", "いいえ", "Нет"],
 ["Yağ oranı F / (F + W)", "Fat fraction F / (F + W)", "Fettanteil F / (F + W)", "지방 분율 F / (F + W)", "脂肪率 F / (F + W)", "Доля жира F / (F + W)"],
 ["Karaciğer: %5 üstü yağlanma lehine (proton yoğunluğu yağ oranı değildir)", "Liver: above 5% favours steatosis (not a proton density fat fraction)", "Leber: über 5 % spricht für Steatose (keine Protonendichte-Fettfraktion)", "간: 5% 초과는 지방간 시사 (양성자 밀도 지방 분율 아님)", "肝臓: 5% 超は脂肪肝を示唆(プロトン密度脂肪分画ではない)", "Печень: более 5% в пользу стеатоза (не протонная плотность жировой фракции)"],
 ["Dixon serilerinde değer okunamadı.", "No values could be read from the Dixon series.", "Aus den Dixon-Serien konnten keine Werte gelesen werden.", "Dixon 시리즈에서 값을 읽을 수 없습니다.", "Dixon シリーズから値を読み取れませんでした。", "Не удалось прочитать значения из серий Dixon."],
 ["Dixon yağ oranı", "Dixon fat fraction", "Dixon-Fettanteil", "Dixon 지방 분율", "Dixon 脂肪率", "Доля жира Dixon"],
 ["Değerler aynı elips konumundan okunur. Seriler aynı boyutta ve aynı konumda olmalıdır. Tanı için kılavuz esas alınır.", "Values are read at the same ellipse position. The series must have the same size and position. Follow the guidelines for diagnosis.", "Die Werte werden an derselben Ellipsenposition gelesen. Die Serien müssen gleich groß und gleich positioniert sein. Für die Diagnose gelten die Leitlinien.", "값은 같은 타원 위치에서 읽습니다. 시리즈의 크기와 위치가 같아야 합니다. 진단은 지침을 따릅니다.", "値は同じ楕円位置から読み取ります。シリーズは同じサイズ・同じ位置である必要があります。診断はガイドラインに従ってください。", "Значения считываются в той же позиции эллипса. Серии должны иметь одинаковый размер и положение. Для диагноза следуйте рекомендациям."],
 ["Toplam doz (Gy)", "Total dose (Gy)", "Gesamtdosis (Gy)", "총 선량 (Gy)", "総線量 (Gy)", "Суммарная доза (Гр)"],
 ["Fraksiyon sayısı", "Number of fractions", "Anzahl Fraktionen", "분할 횟수", "分割回数", "Число фракций"],
 ["Örnek α/β: tümör ve erken yanıt veren doku 10, geç yanıt veren doku 3, prostat 1,5.", "Example α/β: tumour and early-responding tissue 10, late-responding tissue 3, prostate 1.5.", "Beispiel α/β: Tumor und früh reagierendes Gewebe 10, spät reagierendes Gewebe 3, Prostata 1,5.", "예시 α/β: 종양 및 조기 반응 조직 10, 후기 반응 조직 3, 전립선 1.5.", "α/β の例: 腫瘍と早期反応組織 10、晩期反応組織 3、前立腺 1.5。", "Пример α/β: опухоль и рано реагирующие ткани 10, поздно реагирующие 3, простата 1,5."],
 ["Fraksiyon dozu", "Dose per fraction", "Dosis pro Fraktion", "분할당 선량", "1 回線量", "Доза за фракцию"],
 ["Doğrusal-kuadratik model. Tedavi süresi ve onarım etkisi hesaba katılmaz.", "Linear-quadratic model. Overall treatment time and repair are not taken into account.", "Linear-quadratisches Modell. Behandlungsdauer und Reparatur werden nicht berücksichtigt.", "선형-이차 모델. 치료 기간과 회복 효과는 고려하지 않습니다.", "線形二次モデル。治療期間と回復効果は考慮しません。", "Линейно-квадратичная модель. Длительность лечения и репарация не учитываются."],
 ["PSA dansitesi", "PSA density", "PSA-Dichte", "PSA 밀도", "PSA 密度", "Плотность ПСА"],
 ["Uzunluk (mm)", "Length (mm)", "Länge (mm)", "길이 (mm)", "長さ (mm)", "Длина (мм)"],
 ["Genişlik (mm)", "Width (mm)", "Breite (mm)", "너비 (mm)", "幅 (mm)", "Ширина (мм)"],
 ["Yükseklik (mm)", "Height (mm)", "Höhe (mm)", "높이 (mm)", "高さ (mm)", "Высота (мм)"],
 ["ya da hacim (ml)", "or volume (ml)", "oder Volumen (ml)", "또는 부피 (ml)", "または体積 (ml)", "или объём (мл)"],
 ["Prostat hacmi", "Prostate volume", "Prostatavolumen", "전립선 부피", "前立腺体積", "Объём простаты"],
 ["elipsoid: U × G × Y × 0,52", "ellipsoid: L × W × H × 0.52", "Ellipsoid: L × B × H × 0,52", "타원체: 길이 × 너비 × 높이 × 0.52", "楕円体: 長さ × 幅 × 高さ × 0.52", "эллипсоид: Д × Ш × В × 0,52"],
 ["0,15 ve üstü: klinik anlamlı kanser riski artmış (PI-RADS ile birlikte değerlendirilir).", "0.15 or above: increased risk of clinically significant cancer (assess together with PI-RADS).", "0,15 und darüber: erhöhtes Risiko für klinisch signifikanten Krebs (zusammen mit PI-RADS bewerten).", "0.15 이상: 임상적으로 유의한 암 위험 증가 (PI-RADS와 함께 평가).", "0.15 以上: 臨床的に有意な癌のリスク上昇(PI-RADS と併せて評価)。", "0,15 и выше: повышен риск клинически значимого рака (оценивать вместе с PI-RADS)."],
 ["0,15 altı.", "Below 0.15.", "Unter 0,15.", "0.15 미만.", "0.15 未満。", "Ниже 0,15."],
 ["Bileşim", "Composition", "Zusammensetzung", "구성", "構成", "Состав"],
 ["Kistik ya da süngerimsi", "Cystic or spongiform", "Zystisch oder schwammartig", "낭성 또는 해면형", "嚢胞性または海綿状", "Кистозный или губчатый"],
 ["Karışık kistik-solid", "Mixed cystic and solid", "Gemischt zystisch-solide", "혼합 낭성-고형", "嚢胞性・充実性混合", "Смешанный кистозно-солидный"],
 ["Solid ya da neredeyse solid", "Solid or almost completely solid", "Solide oder fast vollständig solide", "고형 또는 거의 고형", "充実性またはほぼ充実性", "Солидный или почти солидный"],
 ["Ekojenite", "Echogenicity", "Echogenität", "에코 강도", "エコー輝度", "Эхогенность"],
 ["Anekoik", "Anechoic", "Echofrei", "무에코", "無エコー", "Анэхогенный"],
 ["Hiper ya da izoekoik", "Hyperechoic or isoechoic", "Echoreich oder isoechogen", "고에코 또는 등에코", "高エコーまたは等エコー", "Гипер- или изоэхогенный"],
 ["Hipoekoik", "Hypoechoic", "Echoarm", "저에코", "低エコー", "Гипоэхогенный"],
 ["Çok hipoekoik", "Very hypoechoic", "Sehr echoarm", "매우 저에코", "著明な低エコー", "Выраженно гипоэхогенный"],
 ["Şekil", "Shape", "Form", "모양", "形状", "Форма"],
 ["Genişliği boyundan fazla", "Wider-than-tall", "Breiter als hoch", "가로가 세로보다 긺", "横長", "Ширина больше высоты"],
 ["Boyu genişliğinden fazla", "Taller-than-wide", "Höher als breit", "세로가 가로보다 긺", "縦長", "Высота больше ширины"],
 ["Kenar", "Margin", "Rand", "경계", "辺縁", "Контур"],
 ["Düzgün ya da belirsiz", "Smooth or ill-defined", "Glatt oder unscharf", "매끈함 또는 불분명", "平滑または不明瞭", "Ровный или нечёткий"],
 ["Loblu ya da düzensiz", "Lobulated or irregular", "Gelappt oder unregelmäßig", "분엽 또는 불규칙", "分葉状または不整", "Дольчатый или неровный"],
 ["Tiroid dışına uzanım", "Extrathyroidal extension", "Extrathyreoidale Ausdehnung", "갑상선 외 침범", "甲状腺外進展", "Экстратиреоидное распространение"],
 ["Ekojenik odaklar (birden çok seçilebilir)", "Echogenic foci (choose all that apply)", "Echogene Foci (Mehrfachauswahl möglich)", "에코성 병소 (복수 선택 가능)", "エコー源性焦点(複数選択可)", "Эхогенные включения (можно несколько)"],
 ["Makrokalsifikasyon", "Macrocalcifications", "Makroverkalkungen", "거대 석회화", "粗大石灰化", "Макрокальцинаты"],
 ["Periferik (kenar) kalsifikasyon", "Peripheral (rim) calcifications", "Periphere (Rand-)Verkalkungen", "주변부(테두리) 석회화", "辺縁(リム)石灰化", "Периферические (ободковые) кальцинаты"],
 ["Noktasal ekojenik odak", "Punctate echogenic foci", "Punktförmige echogene Foci", "점상 에코성 병소", "点状高エコー", "Точечные эхогенные включения"],
 ["En büyük çap (mm)", "Maximum diameter (mm)", "Maximaler Durchmesser (mm)", "최대 직경 (mm)", "最大径 (mm)", "Максимальный диаметр (мм)"],
 ["Puan", "Points", "Punkte", "점수", "点数", "Баллы"],
 ["Benign. İİAB gerekmez.", "Benign. No FNA.", "Benigne. Keine FNA.", "양성. 세침흡인 불필요.", "良性。FNA 不要。", "Доброкачественный. ТАБ не нужна."],
 ["Şüpheli değil. İİAB gerekmez.", "Not suspicious. No FNA.", "Nicht suspekt. Keine FNA.", "의심 소견 없음. 세침흡인 불필요.", "疑わしくない。FNA 不要。", "Не подозрительный. ТАБ не нужна."],
 ["Hafif şüpheli.", "Mildly suspicious.", "Leicht suspekt.", "약간 의심.", "軽度に疑わしい。", "Слабо подозрительный."],
 ["Orta şüpheli.", "Moderately suspicious.", "Mäßig suspekt.", "중등도 의심.", "中等度に疑わしい。", "Умеренно подозрительный."],
 ["Yüksek şüpheli.", "Highly suspicious.", "Hochgradig suspekt.", "고도 의심.", "高度に疑わしい。", "Высоко подозрительный."],
 ["İİAB", "FNA", "FNA", "세침흡인", "FNA", "ТАБ"],
 ["izlem", "follow-up", "Verlaufskontrolle", "추적", "経過観察", "наблюдение"],
 ["Bu boyutta İİAB önerilir.", "FNA is recommended at this size.", "Bei dieser Größe wird FNA empfohlen.", "이 크기에서는 세침흡인이 권고됩니다.", "このサイズでは FNA が推奨されます。", "При этом размере рекомендуется ТАБ."],
 ["Bu boyutta ultrason izlemi önerilir.", "Ultrasound follow-up is recommended at this size.", "Bei dieser Größe wird eine Ultraschallkontrolle empfohlen.", "이 크기에서는 초음파 추적이 권고됩니다.", "このサイズでは超音波での経過観察が推奨されます。", "При этом размере рекомендуется УЗ-наблюдение."],
 ["Bu boyutta işlem gerekmez.", "No action is needed at this size.", "Bei dieser Größe ist keine Maßnahme nötig.", "이 크기에서는 조치가 필요 없습니다.", "このサイズでは処置は不要です。", "При этом размере вмешательство не требуется."],
 ["ACR TI-RADS 2017. Süngerimsi nodül ve diğer ayrıntılar için kılavuza bakın.", "ACR TI-RADS 2017. See the guideline for spongiform nodules and other details.", "ACR TI-RADS 2017. Für schwammartige Knoten und weitere Details siehe Leitlinie.", "ACR TI-RADS 2017. 해면형 결절과 기타 사항은 지침을 참조하세요.", "ACR TI-RADS 2017。海綿状結節などの詳細はガイドラインを参照してください。", "ACR TI-RADS 2017. Губчатые узлы и другие детали — см. рекомендации."],
 ["Kontrastlanan duvar, septa ya da nodül", "Enhancing wall, septa or nodule", "Kontrastmittelaufnehmende Wand, Septen oder Knoten", "조영증강되는 벽, 격막 또는 결절", "造影される壁・隔壁・結節", "Контрастирующаяся стенка, перегородки или узел"],
 ["Var", "Present", "Vorhanden", "있음", "あり", "Есть"],
 ["En kalın duvar ya da septa (mm)", "Thickest wall or septum (mm)", "Dickste Wand oder Septum (mm)", "가장 두꺼운 벽 또는 격막 (mm)", "最も厚い壁または隔壁 (mm)", "Наибольшая толщина стенки или перегородки (мм)"],
 ["Septa sayısı", "Number of septa", "Anzahl der Septen", "격막 수", "隔壁の数", "Число перегородок"],
 ["Düzensiz kalınlaşma (≤ 3 mm geniş açılı çıkıntı)", "Irregular thickening (≤ 3 mm obtuse-margined protrusion)", "Unregelmäßige Verdickung (≤ 3 mm stumpfwinklige Vorwölbung)", "불규칙 비후 (≤ 3 mm 둔각 돌출)", "不整な肥厚(≤ 3 mm の鈍角突出)", "Неровное утолщение (≤ 3 мм выбухание с тупыми краями)"],
 ["Nodül (≥ 4 mm geniş açılı ya da her boyutta dar açılı çıkıntı)", "Nodule (≥ 4 mm obtuse-margined or any size acute-margined protrusion)", "Knoten (≥ 4 mm stumpfwinklig oder spitzwinklig jeder Größe)", "결절 (≥ 4 mm 둔각 또는 크기와 무관한 예각 돌출)", "結節(≥ 4 mm の鈍角突出、または大きさを問わない鋭角突出)", "Узел (≥ 4 мм с тупыми краями или любого размера с острыми)"],
 ["Yoğunluk (HU)", "Attenuation (HU)", "Dichte (HU)", "감쇠 (HU)", "CT 値 (HU)", "Плотность (HU)"],
 ["Portal venöz", "Portal venous", "Portalvenös", "문맥기", "門脈相", "Портальная венозная"],
 ["Kontrastlanan nodül.", "Enhancing nodule.", "Kontrastmittelaufnehmender Knoten.", "조영증강 결절.", "造影される結節。", "Контрастирующийся узел."],
 ["Kontrastlanan kalın (≥ 4 mm) ya da düzensiz duvar veya septa.", "Enhancing thick (≥ 4 mm) or irregular wall or septa.", "Kontrastmittelaufnehmende dicke (≥ 4 mm) oder unregelmäßige Wand oder Septen.", "조영증강되는 두꺼운(≥ 4 mm) 또는 불규칙한 벽이나 격막.", "造影される厚い(≥ 4 mm)または不整な壁・隔壁。", "Контрастирующаяся толстая (≥ 4 мм) или неровная стенка либо перегородки."],
 ["Düzgün, hafif kalın (3 mm) kontrastlanan duvar ya da septa veya 4 ve üstü ince septa.", "Smooth minimally thickened (3 mm) enhancing wall or septa, or 4 or more thin septa.", "Glatte, gering verdickte (3 mm) kontrastmittelaufnehmende Wand oder Septen oder 4 und mehr dünne Septen.", "매끈하고 약간 두꺼운(3 mm) 조영증강 벽이나 격막, 또는 4개 이상의 얇은 격막.", "平滑で軽度肥厚(3 mm)した造影される壁・隔壁、または 4 本以上の薄い隔壁。", "Ровная минимально утолщённая (3 мм) контрастирующаяся стенка или перегородки либо 4 и более тонких перегородок."],
 ["1-3 ince (≤ 2 mm) septa.", "1-3 thin (≤ 2 mm) septa.", "1-3 dünne (≤ 2 mm) Septen.", "1-3개의 얇은(≤ 2 mm) 격막.", "1-3 本の薄い(≤ 2 mm)隔壁。", "1-3 тонкие (≤ 2 мм) перегородки."],
 ["İnce düzgün duvar, septa yok, sıvı yoğunluğu (−9 ile 20 HU).", "Thin smooth wall, no septa, fluid attenuation (−9 to 20 HU).", "Dünne glatte Wand, keine Septen, Flüssigkeitsdichte (−9 bis 20 HU).", "얇고 매끈한 벽, 격막 없음, 액체 감쇠(−9~20 HU).", "薄く平滑な壁、隔壁なし、液体濃度(−9〜20 HU)。", "Тонкая ровная стенка, без перегородок, плотность жидкости (от −9 до 20 HU)."],
 ["Kontrastsız BT'de homojen, belirgin hiperdens (≥ 70 HU).", "Homogeneous markedly hyperattenuating (≥ 70 HU) at unenhanced CT.", "Homogen deutlich hyperdens (≥ 70 HU) in der nativen CT.", "비조영 CT에서 균질하고 뚜렷한 고감쇠(≥ 70 HU).", "単純 CT で均一な著明高吸収(≥ 70 HU)。", "Однородная выраженно гиперденсная (≥ 70 HU) на нативной КТ."],
 ["Portal venöz fazda homojen 21-30 HU.", "Homogeneous 21-30 HU in the portal venous phase.", "Homogen 21-30 HU in der portalvenösen Phase.", "문맥기에서 균질한 21-30 HU.", "門脈相で均一な 21-30 HU。", "Однородная 21-30 HU в портальной венозной фазе."],
 ["Homojen, kontrastlanmayan, 20 HU üstü (kontrastlanma gösterildiyse).", "Homogeneous, non-enhancing, above 20 HU (if non-enhancement was shown).", "Homogen, ohne Kontrastmittelaufnahme, über 20 HU (wenn fehlende Aufnahme nachgewiesen).", "균질, 조영증강 없음, 20 HU 초과 (조영증강 없음이 확인된 경우).", "均一、造影されない、20 HU 超(非造影が示された場合)。", "Однородная, неконтрастирующаяся, выше 20 HU (если отсутствие контрастирования показано)."],
 ["Benign. İzlem gerekmez.", "Benign. No follow-up.", "Benigne. Keine Verlaufskontrolle.", "양성. 추적 불필요.", "良性。経過観察不要。", "Доброкачественное. Наблюдение не требуется."],
 ["İzlem önerilir (6. ay, 12. ay, sonra yıllık 5 yıl).", "Follow-up recommended (6 months, 12 months, then yearly for 5 years).", "Verlaufskontrolle empfohlen (6 Monate, 12 Monate, dann jährlich 5 Jahre).", "추적 권고 (6개월, 12개월, 이후 5년간 매년).", "経過観察を推奨(6 か月、12 か月、その後 5 年間毎年)。", "Рекомендуется наблюдение (6 мес., 12 мес., затем ежегодно 5 лет)."],
 ["Cerrahi ya da aktif izlem değerlendirilir.", "Surgery or active surveillance is considered.", "Operation oder aktive Überwachung wird erwogen.", "수술 또는 적극적 감시를 고려합니다.", "手術または積極的監視を検討。", "Рассматривается операция или активное наблюдение."],
 ["Cerrahi değerlendirme.", "Surgical evaluation.", "Chirurgische Abklärung.", "수술적 평가.", "外科的評価。", "Хирургическая оценка."],
 ["Bosniak 2019 BT sürümünün özetidir. Kalsifikasyon sınıfı değiştirmez. Ayrıntı için kılavuza bakın.", "Summary of the Bosniak 2019 CT version. Calcification does not change the class. See the guideline for details.", "Zusammenfassung der Bosniak-2019-CT-Version. Verkalkung ändert die Klasse nicht. Details siehe Leitlinie.", "Bosniak 2019 CT 버전 요약입니다. 석회화는 분류를 바꾸지 않습니다. 자세한 사항은 지침을 참조하세요.", "Bosniak 2019 CT 版の要約です。石灰化は分類を変えません。詳細はガイドラインを参照してください。", "Краткое изложение версии Bosniak 2019 для КТ. Кальцинаты не меняют класс. Подробности — в рекомендациях."],
 ["Bilgileri girin.", "Enter the findings.", "Befunde eingeben.", "소견을 입력하세요.", "所見を入力してください。", "Введите данные."],
 ["Kaydedilecek görüntü yok.", "There are no images to save.", "Keine Bilder zum Speichern.", "저장할 영상이 없습니다.", "保存する画像がありません。", "Нет изображений для сохранения."],
 ["Oturum kaydedildi. Dosyada hasta adı yoktur; seri kimlikleri (UID) vardır.", "Session saved. The file has no patient name but contains series identifiers (UIDs).", "Sitzung gespeichert. Die Datei enthält keinen Patientennamen, aber Serienkennungen (UIDs).", "세션을 저장했습니다. 파일에 환자 이름은 없지만 시리즈 식별자(UID)가 있습니다.", "セッションを保存しました。ファイルに患者名はありませんが、シリーズ識別子(UID)が含まれます。", "Сеанс сохранён. В файле нет имени пациента, но есть идентификаторы серий (UID)."],
 ["Bu dosya bir oturum dosyası değil.", "This file is not a session file.", "Diese Datei ist keine Sitzungsdatei.", "이 파일은 세션 파일이 아닙니다.", "このファイルはセッションファイルではありません。", "Этот файл не является файлом сеанса."],
 ["Oturum yüklendi", "Session loaded", "Sitzung geladen", "세션을 불러왔습니다", "セッションを読み込みました", "Сеанс загружен"],
 ["seri eşleşti", "series matched", "Serien zugeordnet", "개 시리즈 일치", "シリーズが一致", "серий сопоставлено"],
 ["seri bulunamadı (önce aynı görüntüleri yükleyin)", "series not found (load the same images first)", "Serien nicht gefunden (zuerst dieselben Bilder laden)", "개 시리즈를 찾을 수 없음 (먼저 같은 영상을 불러오세요)", "シリーズが見つかりません(先に同じ画像を読み込んでください)", "серий не найдено (сначала загрузите те же изображения)"],
 ["Oturum yüklenemedi: ", "Session could not be loaded: ", "Sitzung konnte nicht geladen werden: ", "세션을 불러올 수 없습니다: ", "セッションを読み込めませんでした: ", "Не удалось загрузить сеанс: "],
 ["Önce bir seri açın.", "Open a series first.", "Zuerst eine Serie öffnen.", "먼저 시리즈를 여세요.", "先にシリーズを開いてください。", "Сначала откройте серию."],
 ["MIP için en az 8 kesitli gri tonlu seri gerekir.", "MIP needs a greyscale series with at least 8 slices.", "Für MIP ist eine Graustufenserie mit mindestens 8 Schichten nötig.", "MIP에는 8장 이상의 흑백 시리즈가 필요합니다.", "MIP には 8 スライス以上のグレースケールシリーズが必要です。", "Для MIP нужна серия в оттенках серого не менее чем из 8 срезов."],
 ["3B MIP (dönen)", "3D MIP (rotating)", "3D-MIP (rotierend)", "3D MIP (회전)", "3D MIP(回転)", "3D MIP (вращение)"],
 ["3B MIP", "3D MIP", "3D-MIP", "3D MIP", "3D MIP", "3D MIP"],
 ["Üst sınır", "Upper limit", "Obergrenze", "상한", "上限", "Верхний предел"],
 ["3B MIP hazırlanıyor.", "Preparing the 3D MIP.", "3D-MIP wird vorbereitet.", "3D MIP를 준비하는 중입니다.", "3D MIP を準備しています。", "Подготовка 3D MIP."],
 ["3B MIP hazır. Sürükleyerek döndürebilirsiniz.", "3D MIP ready. Drag to rotate.", "3D-MIP bereit. Zum Drehen ziehen.", "3D MIP 준비 완료. 끌어서 회전할 수 있습니다.", "3D MIP の準備ができました。ドラッグで回転できます。", "3D MIP готов. Перетаскивайте для вращения."],
 ["Örnek", "Sample", "Beispiel", "예시", "サンプル", "Пример"],
 ["Hasta", "Patient", "Patient", "환자", "患者", "Пациент"],
 ["Oturumu kaydet (JSON)", "Save session (JSON)", "Sitzung speichern (JSON)", "세션 저장 (JSON)", "セッションを保存(JSON)", "Сохранить сеанс (JSON)"],
 ["Oturumu yükle (JSON)", "Load session (JSON)", "Sitzung laden (JSON)", "세션 불러오기 (JSON)", "セッションを読み込む(JSON)", "Загрузить сеанс (JSON)"],
 ["Bosniak 2019 (BT)", "Bosniak 2019 (CT)", "Bosniak 2019 (CT)", "Bosniak 2019 (CT)", "Bosniak 2019(CT)", "Bosniak 2019 (КТ)"],

 ["Bu anahtar görüntünün serisi kapatıldı.", "The series of this key image has been closed.", "Die Serie dieses Schlüsselbildes wurde geschlossen.", "이 키 이미지의 시리즈가 닫혔습니다.", "このキー画像のシリーズは閉じられました。", "Серия этого ключевого изображения закрыта."],
 ["Kontrastlı değer kontrastsızdan yüksek olmalı. Mutlak yıkanma hesaplanamaz.", "The enhanced value must be higher than the unenhanced value. Absolute washout cannot be calculated.", "Der Kontrastwert muss höher als der Nativwert sein. Der absolute Washout kann nicht berechnet werden.", "조영 후 값이 조영 전 값보다 높아야 합니다. 절대 세척률을 계산할 수 없습니다.", "造影後の値は造影前の値より高くなければなりません。絶対ウォッシュアウトは計算できません。", "Значение с контрастом должно быть выше нативного. Абсолютное вымывание рассчитать нельзя."],

 ["DICOM GÖRÜNTÜLEYİCİ", "DICOM VIEWER", "DICOM-BETRACHTER", "DICOM 뷰어", "DICOM ビューア", "DICOM-ПРОСМОТРЩИК"],
 ["DICOM Görüntüleyici", "DICOM Viewer", "DICOM-Betrachter", "DICOM 뷰어", "DICOM ビューア", "DICOM-просмотрщик"],
 ["Medikal Fizik Uzmanı Yemliha Enes Tüten Tarafından geliştirilmiştir", "Developed by Medical Physicist Yemliha Enes Tüten", "Entwickelt von Medizinphysiker Yemliha Enes Tüten", "의학물리학자 Yemliha Enes Tüten 개발", "医学物理士 Yemliha Enes Tüten 開発", "Разработал медицинский физик Yemliha Enes Tüten"],
 ["Medikal Fizik Uzmanı", "Medical Physicist", "Medizinphysiker", "의학물리학자", "医学物理士", "Медицинский физик"],
 ["Yardım", "Help", "Hilfe", "도움말", "ヘルプ", "Справка"],
 ["Dil", "Language", "Sprache", "언어", "言語", "Язык"],
 ["ZIP ekle", "Add ZIP", "ZIP hinzufügen", "ZIP 추가", "ZIPを追加", "Добавить ZIP"],
 ["Klasör ekle", "Add folder", "Ordner hinzufügen", "폴더 추가", "フォルダを追加", "Добавить папку"],
 ["Temizle", "Clear", "Leeren", "지우기", "クリア", "Очистить"],
 ["Emin misiniz?", "Are you sure?", "Sind Sie sicher?", "확실합니까?", "よろしいですか？", "Вы уверены?"],
 ["Hafif mod", "Light mode", "Sparmodus", "절전 모드", "軽量モード", "Лёгкий режим"],
 ["Füzyon", "Fusion", "Fusion", "융합", "フュージョン", "Слияние"],
 ["Ayır", "Split", "Trennen", "분리", "分離", "Разделить"],
 ["Seriler", "Series", "Serien", "시리즈", "シリーズ", "Серии"],
 ["Çapraz", "Cross", "Fadenkreuz", "십자선", "十字線", "Перекрестие"],
 ["Kontrast", "Contrast", "Kontrast", "대비", "コントラスト", "Контраст"],
 ["Kesit", "Slice", "Schicht", "슬라이스", "スライス", "Срез"],
 ["Yakınlaştır", "Zoom", "Zoom", "확대", "ズーム", "Масштаб"],
 ["Kaydır", "Pan", "Verschieben", "이동", "パン", "Перемещение"],
 ["Cetvel", "Ruler", "Lineal", "자", "定規", "Линейка"],
 ["İşaretle", "Mark", "Markieren", "마커 찍기", "マーク", "Метка"],
 ["Hizala", "Align", "Ausrichten", "정렬", "位置合わせ", "Совместить"],
 ["Sıfırla", "Reset", "Zurücksetzen", "초기화", "リセット", "Сброс"],
 ["Ayarlar", "Settings", "Einstellungen", "설정", "設定", "Настройки"],
 ["Ön ayar", "Preset", "Voreinstellung", "프리셋", "プリセット", "Пресет"],
 ["Genişlik", "Width", "Breite", "폭", "幅", "Ширина"],
 ["Merkez", "Level", "Zentrum", "레벨", "レベル", "Уровень"],
 ["Renk", "Color", "Farbe", "색상", "カラー", "Цвет"],
 ["Gama", "Gamma", "Gamma", "감마", "ガンマ", "Гамма"],
 ["Ters çevir", "Invert", "Invertieren", "반전", "反転", "Инвертировать"],
 ["Kesitleri eşle", "Sync slices", "Schichten koppeln", "슬라이스 동기화", "スライスを同期", "Синхронизировать срезы"],
 ["Lokalizer çizgisi", "Localizer line", "Localizer-Linie", "로컬라이저 선", "ローカライザ線", "Линия локализатора"],
 ["Kaplama", "Overlay", "Overlay", "오버레이", "オーバーレイ", "Наложение"],
 ["Yok", "None", "Keine", "없음", "なし", "Нет"],
 ["Saydamlık", "Opacity", "Deckkraft", "불투명도", "不透明度", "Непрозрачность"],
 ["Alt", "Min", "Min", "최소", "最小", "Мин"],
 ["Üst", "Max", "Max", "최대", "最大", "Макс"],
 ["Otomatik aralık", "Auto range", "Auto-Bereich", "자동 범위", "自動範囲", "Авто-диапазон"],
 ["Kaydırma (mm)", "Shift (mm)", "Verschiebung (mm)", "이동량 (mm)", "シフト量 (mm)", "Сдвиг (мм)"],
 ["Adım", "Step", "Schritt", "단계", "ステップ", "Шаг"],
 ["Kesit +", "Slice +", "Schicht +", "슬라이스 +", "スライス +", "Срез +"],
 ["Kesit −", "Slice −", "Schicht −", "슬라이스 −", "スライス −", "Срез −"],
 ["İşaretler", "Markers", "Markierungen", "마커", "マーカー", "Метки"],
 ["Ölçümler", "Measurements", "Messungen", "측정", "計測", "Измерения"],
 ["Etiketler", "Tags", "Tags", "태그", "タグ", "Теги"],
 ["İşaretle aracıyla bir kesite dokunun, Cetvel aracıyla iki nokta arasını sürükleyin. Listeden bir öğeye basınca kesit oraya gider.", "Tap a slice with the Mark tool, or drag between two points with the Ruler tool. Selecting an item in the list jumps to its slice.", "Tippen Sie mit dem Werkzeug Markieren auf eine Schicht oder ziehen Sie mit dem Lineal zwischen zwei Punkten. Ein Eintrag in der Liste springt zur jeweiligen Schicht.", "마커 찍기 도구로 슬라이스를 탭하거나 자 도구로 두 점 사이를 드래그하세요. 목록에서 항목을 선택하면 해당 슬라이스로 이동합니다.", "マークツールでスライスをタップするか、定規ツールで2点間をドラッグします。リストの項目を選ぶとそのスライスへ移動します。", "Коснитесь среза инструментом «Метка» или проведите между двумя точками инструментом «Линейка». Выбор элемента в списке переходит к его срезу."],
 ["CSV kopyala", "Copy CSV", "CSV kopieren", "CSV 복사", "CSVをコピー", "Копировать CSV"],
 ["Tümünü sil", "Delete all", "Alle löschen", "모두 삭제", "すべて削除", "Удалить все"],
 ["Hasta bilgilerini gizle", "Hide patient information", "Patientendaten ausblenden", "환자 정보 숨기기", "患者情報を非表示", "Скрыть данные пациента"],
 ["Seri seç", "Select series", "Serie wählen", "시리즈 선택", "シリーズを選択", "Выбрать серию"],
 ["Bu kutuda görünecek seriyi seçin.", "Choose the series to show in this cell.", "Wählen Sie die Serie für dieses Feld.", "이 칸에 표시할 시리즈를 선택하세요.", "このセルに表示するシリーズを選択してください。", "Выберите серию для этой ячейки."],
 ["Kapat", "Close", "Schließen", "닫기", "閉じる", "Закрыть"],
 ["Nasıl kullanılır", "How to use", "Anleitung", "사용 방법", "使い方", "Как пользоваться"],
 ["DICOM dosyalarını ya da ZIP seçer. Seçilenler mevcut serilerin üstüne eklenir", "Selects DICOM files or a ZIP. They are added to the existing series", "Wählt DICOM-Dateien oder eine ZIP. Sie werden zu den vorhandenen Serien hinzugefügt", "DICOM 파일 또는 ZIP을 선택합니다. 선택한 항목은 기존 시리즈에 추가됩니다", "DICOMファイルまたはZIPを選択します。選択したものは既存のシリーズに追加されます", "Выбор файлов DICOM или ZIP. Они добавляются к уже загруженным сериям"],
 ["Klasördeki DICOM dosyalarını mevcut serilerin üstüne ekler", "Adds the DICOM files in a folder to the existing series", "Fügt die DICOM-Dateien eines Ordners zu den vorhandenen Serien hinzu", "폴더의 DICOM 파일을 기존 시리즈에 추가합니다", "フォルダ内のDICOMファイルを既存のシリーズに追加します", "Добавляет файлы DICOM из папки к уже загруженным сериям"],
 ["Yüklenen tüm serileri kaldırır", "Removes all loaded series", "Entfernt alle geladenen Serien", "불러온 모든 시리즈를 제거합니다", "読み込んだすべてのシリーズを削除します", "Удаляет все загруженные серии"],
 ["512 ve üstü kesitleri yarı çözünürlükte açar, bellekten tasarruf eder", "Opens slices of 512 and larger at half resolution to save memory", "Öffnet Schichten ab 512 Pixel mit halber Auflösung und spart Speicher", "512 이상의 슬라이스를 절반 해상도로 열어 메모리를 절약합니다", "512以上のスライスを半分の解像度で開き、メモリを節約します", "Открывает срезы 512 и больше в половинном разрешении, экономя память"],
 ["Araçlar", "Tools", "Werkzeuge", "도구", "ツール", "Инструменты"],
 ["Görünüm düzeni", "View layout", "Ansichtslayout", "보기 레이아웃", "表示レイアウト", "Раскладка экрана"],
 ["Seçili BT/MR ile PET serisini birleştirir", "Fuses the selected CT/MR with a PET series", "Fusioniert das gewählte CT/MR mit einer PET-Serie", "선택한 CT/MR과 PET 시리즈를 융합합니다", "選択したCT/MRとPETシリーズをフュージョンします", "Совмещает выбранные КТ/МР с серией ПЭТ"],
 ["Seriler panelini göster ya da gizle", "Show or hide the series panel", "Serienpanel ein- oder ausblenden", "시리즈 패널을 표시하거나 숨깁니다", "シリーズパネルを表示または非表示にします", "Показывает или скрывает панель серий"],
 ["Fare aracı", "Mouse tool", "Maus-Werkzeug", "마우스 도구", "マウスツール", "Инструмент мыши"],
 ["Kısayol: C", "Shortcut: C", "Tastenkürzel: C", "단축키: C", "ショートカット: C", "Горячая клавиша: C"],
 ["Kısayol: W", "Shortcut: W", "Tastenkürzel: W", "단축키: W", "ショートカット: W", "Горячая клавиша: W"],
 ["Kısayol: S", "Shortcut: S", "Tastenkürzel: S", "단축키: S", "ショートカット: S", "Горячая клавиша: S"],
 ["Kısayol: Z", "Shortcut: Z", "Tastenkürzel: Z", "단축키: Z", "ショートカット: Z", "Горячая клавиша: Z"],
 ["Kısayol: P", "Shortcut: P", "Tastenkürzel: P", "단축키: P", "ショートカット: P", "Горячая клавиша: P"],
 ["Kısayol: R", "Shortcut: R", "Tastenkürzel: R", "단축키: R", "ショートカット: R", "Горячая клавиша: R"],
 ["Kısayol: M", "Shortcut: M", "Tastenkürzel: M", "단축키: M", "ショートカット: M", "Горячая клавиша: M"],
 ["Kısayol: A. PET kaplamasını sürükleyerek hizalar", "Shortcut: A. Aligns the PET overlay by dragging", "Tastenkürzel: A. Richtet das PET-Overlay durch Ziehen aus", "단축키: A. PET 오버레이를 드래그하여 정렬합니다", "ショートカット: A。PETオーバーレイをドラッグして位置合わせします", "Горячая клавиша: A. Совмещает наложение ПЭТ перетаскиванием"],
 ["Uzaklaştır", "Zoom out", "Verkleinern", "축소", "縮小", "Уменьшить"],
 ["Uzaklaştır (-)", "Zoom out (-)", "Verkleinern (-)", "축소 (-)", "縮小 (-)", "Уменьшить (-)"],
 ["Yakınlaştırmayı artır", "Zoom in", "Vergrößern", "확대", "拡大", "Увеличить"],
 ["Yakınlaştır (+)", "Zoom in (+)", "Vergrößern (+)", "확대 (+)", "拡大 (+)", "Увеличить (+)"],
 ["Yakınlaştırmayı sıfırla (0)", "Reset zoom (0)", "Zoom zurücksetzen (0)", "확대 초기화 (0)", "ズームをリセット (0)", "Сбросить масштаб (0)"],
 ["Kontrast, renk ve füzyon", "Contrast, color and fusion", "Kontrast, Farbe und Fusion", "대비, 색상, 융합", "コントラスト、カラー、フュージョン", "Контраст, цвет и слияние"],
 ["Izgarada tüm serilerde aynı konumdaki kesiti gösterir", "Shows the slice at the same position in every series of the grid", "Zeigt in allen Serien des Rasters die Schicht an derselben Position", "격자의 모든 시리즈에서 같은 위치의 슬라이스를 표시합니다", "グリッド内のすべてのシリーズで同じ位置のスライスを表示します", "Показывает срез в одинаковой позиции во всех сериях сетки"],
 ["Farklı yönlü serilerde seçili kutunun kesit konumunu çizgiyle gösterir", "Shows the slice position of the selected cell as a line in series with a different orientation", "Zeigt die Schichtposition des gewählten Feldes als Linie in Serien mit anderer Ausrichtung", "방향이 다른 시리즈에서 선택한 칸의 슬라이스 위치를 선으로 표시합니다", "向きの異なるシリーズに、選択したセルのスライス位置を線で表示します", "В сериях с другой ориентацией показывает линией положение среза выбранной ячейки"],
 ["Kaplamayı kaydır", "Shift the overlay", "Overlay verschieben", "오버레이 이동", "オーバーレイを移動", "Сдвиг наложения"],
 ["Sola", "Left", "Nach links", "왼쪽", "左へ", "Влево"],
 ["Sağa", "Right", "Nach rechts", "오른쪽", "右へ", "Вправо"],
 ["Yukarı", "Up", "Nach oben", "위", "上へ", "Вверх"],
 ["Aşağı", "Down", "Nach unten", "아래", "下へ", "Вниз"],
 ["Kesit yönünde ileri", "Forward along the slice direction", "Vorwärts in Schichtrichtung", "슬라이스 방향 앞으로", "スライス方向に前へ", "Вперёд по направлению срезов"],
 ["Kesit yönünde geri", "Backward along the slice direction", "Rückwärts in Schichtrichtung", "슬라이스 방향 뒤로", "スライス方向に後ろへ", "Назад по направлению срезов"],
 ["Etiket ara", "Search tags", "Tags suchen", "태그 검색", "タグを検索", "Поиск тегов"],
 ["Aksiyel", "Axial", "Axial", "축상", "アキシャル", "Аксиальная"],
 ["Koronal", "Coronal", "Koronar", "관상", "コロナル", "Корональная"],
 ["Sagittal", "Sagittal", "Sagittal", "시상", "サジタル", "Сагиттальная"],
 ["Aksiyel kesit", "Axial view", "Axialansicht", "축상 슬라이스", "アキシャルスライス", "Аксиальный срез"],
 ["Koronal kesit", "Coronal view", "Koronalansicht", "관상 슬라이스", "コロナルスライス", "Корональный срез"],
 ["Sagittal kesit", "Sagittal view", "Sagittalansicht", "시상 슬라이스", "サジタルスライス", "Сагиттальный срез"],
 ["Aksiyel kesit numarası", "Axial slice number", "Axiale Schichtnummer", "축상 슬라이스 번호", "アキシャルスライス番号", "Номер аксиального среза"],
 ["Koronal kesit numarası", "Coronal slice number", "Koronale Schichtnummer", "관상 슬라이스 번호", "コロナルスライス番号", "Номер коронального среза"],
 ["Sagittal kesit numarası", "Sagittal slice number", "Sagittale Schichtnummer", "시상 슬라이스 번호", "サジタルスライス番号", "Номер сагиттального среза"],
 ["Küçült", "Shrink", "Verkleinern", "축소", "縮小", "Свернуть"],
 ["Tam genişlik", "Full width", "Volle Breite", "전체 너비", "全幅", "Во всю ширину"],
 ["Büyüt", "Enlarge", "Vergrößern", "확대", "拡大", "Развернуть"],
 ["3 kesitte aç", "Open in 3 planes", "In 3 Ebenen öffnen", "3개 평면으로 열기", "3断面で開く", "Открыть в 3 плоскостях"],
 ["Tutup başka kutuya sürükleyin: yer değiştirir", "Drag onto another cell to swap", "In ein anderes Feld ziehen zum Tauschen", "다른 칸으로 끌어다 놓으면 위치가 바뀝니다", "別のセルにドラッグ＆ドロップすると入れ替わります", "Перетащите на другую ячейку, чтобы поменять местами"],
 ["(açıklama yok)", "(no description)", "(ohne Beschreibung)", "(설명 없음)", "(説明なし)", "(без описания)"],
 ["görüntü", "images", "Bilder", "이미지", "画像", "изображений"],
 ["kesit", "slice", "Schicht", "슬라이스", "スライス", "срез"],
 ["kesit (çoğul)", "slices", "Schichten", "슬라이스", "スライス", "срезов"],
 ["renkli", "color", "farbig", "컬러", "カラー", "цветное"],
 ["Seri", "Series", "Serie", "시리즈", "シリーズ", "Серия"],
 ["seri", "series", "Serien", "시리즈", "シリーズ", "серий"],
 ["(boş)", "(empty)", "(leer)", "(비어 있음)", "(空)", "(пусто)"],
 ["Kutuyu boşalt", "Empty this cell", "Feld leeren", "칸 비우기", "セルを空にする", "Очистить ячейку"],
 ["Boş. Dokunup seri seçin", "Empty. Tap to choose a series", "Leer. Tippen, um eine Serie zu wählen", "비어 있음. 탭하여 시리즈 선택", "空です。タップしてシリーズを選択", "Пусто. Нажмите, чтобы выбрать серию"],
 ["3 kesit (MPR)", "3 planes (MPR)", "3 Ebenen (MPR)", "3개 평면 (MPR)", "3断面 (MPR)", "3 плоскости (MPR)"],
 ["Etiket yok", "No tags", "Keine Tags", "태그 없음", "タグなし", "Нет тегов"],
 ["(ikili veri)", "(binary data)", "(Binärdaten)", "(이진 데이터)", "(バイナリデータ)", "(двоичные данные)"],
 ["İşarete git", "Go to marker", "Zur Markierung", "마커로 이동", "マーカーへ移動", "Перейти к метке"],
 ["İşaret adı", "Marker name", "Markierungsname", "마커 이름", "マーカー名", "Имя метки"],
 ["İşareti sil", "Delete marker", "Markierung löschen", "마커 삭제", "マーカーを削除", "Удалить метку"],
 ["Ölçümü sil", "Delete measurement", "Messung löschen", "측정 삭제", "計測を削除", "Удалить измерение"],
 ["İşaret", "Marker", "Markierung", "마커", "マーカー", "Метка"],
 ["parlaklık", "brightness", "Helligkeit", "밝기", "輝度", "яркость"],
 ["değer", "value", "Wert", "값", "値", "значение"],
 ["bindirme", "overlay", "Overlay", "오버레이", "オーバーレイ", "наложение"],
 ["ad,i,j,k,x_mm,y_mm,z_mm,deger,bindirme_degeri", "name,i,j,k,x_mm,y_mm,z_mm,value,overlay_value", "name,i,j,k,x_mm,y_mm,z_mm,wert,overlay_wert", "name,i,j,k,x_mm,y_mm,z_mm,value,overlay_value", "name,i,j,k,x_mm,y_mm,z_mm,value,overlay_value", "name,i,j,k,x_mm,y_mm,z_mm,value,overlay_value"],
 ["Örnek BT (yapay veri)", "Sample CT (synthetic data)", "Beispiel-CT (synthetische Daten)", "샘플 CT (합성 데이터)", "サンプルCT (合成データ)", "Пример КТ (синтетические данные)"],
 ["Örnek PET (yapay veri)", "Sample PET (synthetic data)", "Beispiel-PET (synthetische Daten)", "샘플 PET (합성 데이터)", "サンプルPET (合成データ)", "Пример ПЭТ (синтетические данные)"],
 ["BT · Örnek fantom (yapay veri)", "CT · Sample phantom (synthetic data)", "CT · Beispielphantom (synthetische Daten)", "CT · 샘플 팬텀 (합성 데이터)", "CT · サンプルファントム (合成データ)", "КТ · Пример фантома (синтетические данные)"],
 ["PET · Örnek fantom (yapay veri)", "PET · Sample phantom (synthetic data)", "PET · Beispielphantom (synthetische Daten)", "PET · 샘플 팬텀 (합성 데이터)", "PET · サンプルファントム (合成データ)", "ПЭТ · Пример фантома (синтетические данные)"],
 ["Otomatik", "Automatic", "Automatisch", "자동", "自動", "Авто"],
 ["BT", "CT", "CT", "CT", "CT", "КТ"],
 ["Elle", "Manual", "Manuell", "수동", "手動", "Вручную"],
 ["Özel", "Custom", "Benutzerdefiniert", "사용자 지정", "カスタム", "Свой"],
 ["Dosyadaki pencere", "Window from file", "Fenster aus Datei", "파일의 윈도우", "ファイル内のウィンドウ", "Окно из файла"],
 ["Otomatik %1–%99", "Auto 1–99%", "Auto 1–99 %", "자동 1–99%", "自動 1–99%", "Авто 1–99 %"],
 ["Kontrastı artır %0,1–%99,9", "Boost contrast 0.1–99.9%", "Kontrast erhöhen 0,1–99,9 %", "대비 높임 0.1–99.9%", "コントラスト強調 0.1–99.9%", "Усиление контраста 0,1–99,9 %"],
 ["Yüksek kontrast %5–%95", "High contrast 5–95%", "Hoher Kontrast 5–95 %", "높은 대비 5–95%", "高コントラスト 5–95%", "Высокий контраст 5–95 %"],
 ["PET sıcak nokta %0–%99,5", "PET hot spot 0–99.5%", "PET-Hotspot 0–99,5 %", "PET 핫스팟 0–99.5%", "PETホットスポット 0–99.5%", "Горячие точки ПЭТ 0–99,5 %"],
 ["Tam aralık", "Full range", "Gesamter Bereich", "전체 범위", "全範囲", "Полный диапазон"],
 ["Abdomen 400 / 50", "Abdomen 400 / 50", "Abdomen 400 / 50", "복부 400 / 50", "腹部 400 / 50", "Брюшная полость 400 / 50"],
 ["Yumuşak doku 400 / 40", "Soft tissue 400 / 40", "Weichteile 400 / 40", "연부조직 400 / 40", "軟部組織 400 / 40", "Мягкие ткани 400 / 40"],
 ["Mediasten 350 / 50", "Mediastinum 350 / 50", "Mediastinum 350 / 50", "종격동 350 / 50", "縦隔 350 / 50", "Средостение 350 / 50"],
 ["Karaciğer 150 / 60", "Liver 150 / 60", "Leber 150 / 60", "간 150 / 60", "肝臓 150 / 60", "Печень 150 / 60"],
 ["Böbrek 500 / 100", "Kidney 500 / 100", "Niere 500 / 100", "신장 500 / 100", "腎臓 500 / 100", "Почки 500 / 100"],
 ["Yağ 250 / −80", "Fat 250 / −80", "Fett 250 / −80", "지방 250 / −80", "脂肪 250 / −80", "Жир 250 / −80"],
 ["Akciğer 1500 / −600", "Lung 1500 / −600", "Lunge 1500 / −600", "폐 1500 / −600", "肺 1500 / −600", "Лёгкие 1500 / −600"],
 ["Akciğer dar 800 / −600", "Lung narrow 800 / −600", "Lunge eng 800 / −600", "폐 좁은 창 800 / −600", "肺 狭窓 800 / −600", "Лёгкие, узкое окно 800 / −600"],
 ["Kemik 2000 / 500", "Bone 2000 / 500", "Knochen 2000 / 500", "뼈 2000 / 500", "骨 2000 / 500", "Кость 2000 / 500"],
 ["Kemik dar 1000 / 300", "Bone narrow 1000 / 300", "Knochen eng 1000 / 300", "뼈 좁은 창 1000 / 300", "骨 狭窓 1000 / 300", "Кость, узкое окно 1000 / 300"],
 ["Omurga yumuşak doku 250 / 50", "Spine soft tissue 250 / 50", "Wirbelsäule Weichteile 250 / 50", "척추 연부조직 250 / 50", "脊椎軟部組織 250 / 50", "Мягкие ткани позвоночника 250 / 50"],
 ["Beyin 80 / 40", "Brain 80 / 40", "Gehirn 80 / 40", "뇌 80 / 40", "脳 80 / 40", "Мозг 80 / 40"],
 ["İnme 40 / 40", "Stroke 40 / 40", "Schlaganfall 40 / 40", "뇌졸중 40 / 40", "脳卒中 40 / 40", "Инсульт 40 / 40"],
 ["Subdural 250 / 80", "Subdural 250 / 80", "Subdural 250 / 80", "경막하 250 / 80", "硬膜下 250 / 80", "Субдуральное 250 / 80"],
 ["Posterior fossa 140 / 40", "Posterior fossa 140 / 40", "Hintere Schädelgrube 140 / 40", "후두개와 140 / 40", "後頭蓋窩 140 / 40", "Задняя черепная ямка 140 / 40"],
 ["Anjiyo 700 / 200", "Angio 700 / 200", "Angio 700 / 200", "혈관조영 700 / 200", "血管造影 700 / 200", "Ангио 700 / 200"],
 ["Gri", "Gray", "Grau", "회색", "グレー", "Серый"],
 ["Ters gri", "Inverted gray", "Grau invertiert", "반전 회색", "反転グレー", "Инвертированный серый"],
 ["Sıcak", "Hot", "Heiß", "핫", "ホット", "Горячий"],
 ["Ateş (PET)", "Fire (PET)", "Feuer (PET)", "파이어 (PET)", "ファイア (PET)", "Огонь (ПЭТ)"],
 ["Gökkuşağı", "Rainbow", "Regenbogen", "무지개", "レインボー", "Радуга"],
 ["Soğuk-sıcak", "Cool-warm", "Kalt-warm", "냉온", "クールウォーム", "Холодный-тёплый"],
 ["Kemik", "Bone", "Knochen", "본", "ボーン", "Костный"],
 ["Örnek fantom: BT ve PET ayrı gösteriliyor.", "Sample phantom: CT and PET are shown separately.", "Beispielphantom: CT und PET werden getrennt angezeigt.", "샘플 팬텀: CT와 PET가 따로 표시됩니다.", "サンプルファントム：CTとPETを別々に表示しています。", "Пример фантома: КТ и ПЭТ показаны отдельно."],
 ["Örnek fantom: BT ve PET ayrı gösteriliyor. Füzyon düğmesine basınca PET, BT üzerine biner. Kendi DICOM dosyalarınızı ya da bir ZIP dosyasını ZIP ekle ile, bir klasörü Klasör ekle ile seçin. İstediğiniz kadar dosya ekleyebilirsiniz. Masaüstünde sürükleyip bırakabilirsiniz.", "Sample phantom: CT and PET are shown separately. Press the Fusion button to overlay the PET on the CT. Choose your own DICOM files or a ZIP with Add ZIP, or a folder with Add folder. You can add as many files as you like. On a desktop you can also drag and drop them.", "Beispielphantom: CT und PET werden getrennt angezeigt. Mit der Schaltfläche Fusion wird das PET über das CT gelegt. Wählen Sie eigene DICOM-Dateien oder eine ZIP mit ZIP hinzufügen, einen Ordner mit Ordner hinzufügen. Sie können beliebig viele Dateien hinzufügen. Am Computer funktioniert auch Drag-and-drop.", "샘플 팬텀: CT와 PET가 따로 표시됩니다. 융합 버튼을 누르면 PET가 CT 위에 겹쳐집니다. DICOM 파일이나 ZIP은 ZIP 추가로, 폴더는 폴더 추가로 선택하세요. 원하는 만큼 파일을 추가할 수 있습니다. 데스크톱에서는 끌어다 놓을 수도 있습니다.", "サンプルファントム：CTとPETを別々に表示しています。フュージョンボタンを押すとPETがCTに重なります。DICOMファイルやZIPは「ZIPを追加」、フォルダは「フォルダを追加」で選択してください。ファイルはいくつでも追加できます。デスクトップではドラッグ＆ドロップも使えます。", "Пример фантома: КТ и ПЭТ показаны отдельно. Нажмите «Слияние», чтобы наложить ПЭТ на КТ. Файлы DICOM или ZIP выбирайте кнопкой «Добавить ZIP», папку — кнопкой «Добавить папку». Можно добавить любое количество файлов. На компьютере файлы можно перетаскивать."],
 ["Kullanım kılavuzunu ve özellik listesini açar", "Opens the user guide and the feature list", "Öffnet die Anleitung und die Funktionsliste", "사용 설명서와 기능 목록을 엽니다", "使い方ガイドと機能一覧を開きます", "Открывает руководство и список возможностей"],
 ["Arayüz dilini seçin", "Choose the interface language", "Sprache der Oberfläche wählen", "인터페이스 언어를 선택하세요", "表示言語を選択してください", "Выберите язык интерфейса"],
 ["Görüntülenecek seriyi seçer", "Selects the series to display", "Wählt die anzuzeigende Serie", "표시할 시리즈를 선택합니다", "表示するシリーズを選択します", "Выбирает серию для показа"],
 ["Ekranı 3 kesite ya da 1×1'den 6×6'ya kadar seri ızgarasına böler", "Splits the screen into 3 planes or a series grid from 1×1 up to 6×6", "Teilt den Bildschirm in 3 Ebenen oder ein Serienraster von 1×1 bis 6×6", "화면을 3개 평면 또는 1×1부터 6×6까지의 시리즈 격자로 나눕니다", "画面を3断面、または1×1から6×6までのシリーズグリッドに分割します", "Делит экран на 3 плоскости или на сетку серий от 1×1 до 6×6"],
 ["Çapraz (C): tıkladığınız noktayı üç kesitte birden gösterir", "Cross (C): shows the clicked point in all three planes at once", "Fadenkreuz (C): zeigt den angeklickten Punkt gleichzeitig in allen drei Ebenen", "십자선 (C): 클릭한 지점을 세 평면에 동시에 표시합니다", "十字線 (C)：クリックした点を3つの断面に同時に表示します", "Перекрестие (C): показывает выбранную точку сразу в трёх плоскостях"],
 ["Kontrast (W): sürükleyerek parlaklığı ve kontrastı değiştirir. Sağa sürükleme genişliği, yukarı sürükleme merkezi ayarlar", "Contrast (W): drag to change brightness and contrast. Dragging sideways sets the width, dragging up or down sets the level", "Kontrast (W): Ziehen ändert Helligkeit und Kontrast. Seitlich ziehen stellt die Breite, vertikal ziehen die Fensterlage ein", "대비 (W): 드래그하여 밝기와 대비를 바꿉니다. 좌우로 드래그하면 폭, 위아래로 드래그하면 레벨이 바뀝니다", "コントラスト (W)：ドラッグして明るさとコントラストを変えます。左右で幅、上下でレベルを調整します", "Контраст (W): перетаскивание меняет яркость и контраст. По горизонтали меняется ширина окна, по вертикали — уровень"],
 ["Kesit (S): sürükleyerek kesitler arasında gezer. Fare tekerleği de aynı işi yapar", "Slice (S): drag to scroll through the slices. The mouse wheel does the same", "Schicht (S): Ziehen blättert durch die Schichten. Das Mausrad tut dasselbe", "슬라이스 (S): 드래그하여 슬라이스를 넘깁니다. 마우스 휠도 같은 기능입니다", "スライス (S)：ドラッグしてスライスを送ります。マウスホイールでも同じ操作ができます", "Срез (S): перетаскивание листает срезы. Колесо мыши делает то же самое"],
 ["Yakınlaştır (Z): sürükleyerek görüntüyü büyütür ya da küçültür", "Zoom (Z): drag to enlarge or shrink the image", "Zoom (Z): Ziehen vergrößert oder verkleinert das Bild", "확대 (Z): 드래그하여 이미지를 확대하거나 축소합니다", "ズーム (Z)：ドラッグして画像を拡大・縮小します", "Масштаб (Z): перетаскивание увеличивает или уменьшает изображение"],
 ["Kaydır (P): görüntüyü sürükleyerek taşır", "Pan (P): drag to move the image", "Verschieben (P): Ziehen bewegt das Bild", "이동 (P): 드래그하여 이미지를 움직입니다", "パン (P)：ドラッグして画像を移動します", "Перемещение (P): перетаскивание двигает изображение"],
 ["Cetvel (R): iki nokta arasını sürükleyerek mesafeyi mm olarak ölçer", "Ruler (R): drag between two points to measure the distance in mm", "Lineal (R): Zwischen zwei Punkten ziehen, um den Abstand in mm zu messen", "자 (R): 두 점 사이를 드래그하여 거리를 mm로 측정합니다", "定規 (R)：2点間をドラッグして距離をmmで測定します", "Линейка (R): проведите между двумя точками, чтобы измерить расстояние в мм"],
 ["İşaretle (M): tıkladığınız noktaya numaralı bir işaret koyar", "Mark (M): places a numbered marker on the clicked point", "Markieren (M): setzt eine nummerierte Markierung auf den angeklickten Punkt", "마커 찍기 (M): 클릭한 지점에 번호가 있는 마커를 찍습니다", "マーク (M)：クリックした点に番号付きマーカーを置きます", "Метка (M): ставит нумерованную метку в выбранной точке"],
 ["Hizala (A): PET kaplamasını sürükleyerek BT ile elle hizalar", "Align (A): drag to align the PET overlay with the CT by hand", "Ausrichten (A): Ziehen richtet das PET-Overlay von Hand am CT aus", "정렬 (A): PET 오버레이를 드래그하여 CT에 수동으로 맞춥니다", "位置合わせ (A)：PETオーバーレイをドラッグしてCTに手動で合わせます", "Совмещение (A): перетаскиванием вручную совмещает наложение ПЭТ с КТ"],
 ["Kontrast, renk, kaplama ve hizalama ayarlarını açar ya da kapatır", "Shows or hides the contrast, color, overlay and alignment settings", "Blendet die Einstellungen für Kontrast, Farbe, Overlay und Ausrichtung ein oder aus", "대비, 색상, 오버레이, 정렬 설정을 열거나 닫습니다", "コントラスト、カラー、オーバーレイ、位置合わせの設定を開閉します", "Открывает или закрывает настройки контраста, цвета, наложения и совмещения"],
 ["Hazır pencere ayarını seçer (BT, MR ya da PET için)", "Picks a ready-made window setting (for CT, MR or PET)", "Wählt eine fertige Fenstereinstellung (für CT, MR oder PET)", "준비된 윈도우 설정을 선택합니다 (CT, MR, PET용)", "用意されたウィンドウ設定を選択します（CT、MR、PET用）", "Выбирает готовую настройку окна (для КТ, МР или ПЭТ)"],
 ["Pencere genişliği: büyüdükçe kontrast azalır, daha geniş yoğunluk aralığı görünür", "Window width: a larger value lowers the contrast and shows a wider intensity range", "Fensterbreite: Ein größerer Wert senkt den Kontrast und zeigt einen größeren Intensitätsbereich", "윈도우 폭: 클수록 대비가 낮아지고 더 넓은 강도 범위가 보입니다", "ウィンドウ幅：大きいほどコントラストが下がり、より広い濃度範囲が表示されます", "Ширина окна: чем больше значение, тем ниже контраст и шире показанный диапазон интенсивности"],
 ["Pencere merkezi: görüntünün hangi yoğunluk düzeyine odaklanıldığını belirler", "Window level: sets which intensity the image is centered on", "Fensterlage: legt fest, auf welche Intensität das Bild zentriert ist", "윈도우 레벨: 이미지가 어떤 강도에 맞춰 표시되는지 정합니다", "ウィンドウレベル：画像がどの濃度を中心に表示されるかを決めます", "Уровень окна: определяет, вокруг какой интенсивности центрируется изображение"],
 ["Görüntünün renk haritasını seçer", "Selects the color map of the image", "Wählt die Farbtabelle des Bildes", "이미지의 컬러맵을 선택합니다", "画像のカラーマップを選択します", "Выбирает цветовую карту изображения"],
 ["Gama: orta tonların parlaklığını değiştirir", "Gamma: changes the brightness of the mid-tones", "Gamma: ändert die Helligkeit der Mitteltöne", "감마: 중간 톤의 밝기를 바꿉니다", "ガンマ：中間調の明るさを変えます", "Гамма: меняет яркость средних тонов"],
 ["Siyah ile beyazı birbiriyle değiştirir", "Swaps black and white", "Vertauscht Schwarz und Weiß", "검정과 흰색을 서로 바꿉니다", "黒と白を入れ替えます", "Меняет местами чёрный и белый"],
 ["PET gibi ikinci bir seriyi taban görüntünün üstüne bindirir", "Overlays a second series such as PET on top of the base image", "Legt eine zweite Serie wie PET über das Basisbild", "PET 같은 두 번째 시리즈를 기본 이미지 위에 겹칩니다", "PETなどの2つ目のシリーズをベース画像に重ねます", "Накладывает вторую серию, например ПЭТ, поверх основного изображения"],
 ["Kaplamanın renk haritasını seçer", "Selects the color map of the overlay", "Wählt die Farbtabelle des Overlays", "오버레이의 컬러맵을 선택합니다", "オーバーレイのカラーマップを選択します", "Выбирает цветовую карту наложения"],
 ["Kaplamanın saydamlığını ayarlar", "Adjusts the opacity of the overlay", "Stellt die Deckkraft des Overlays ein", "오버레이의 불투명도를 조절합니다", "オーバーレイの不透明度を調整します", "Регулирует непрозрачность наложения"],
 ["Kaplamada gösterilecek en düşük değer", "Lowest value shown in the overlay", "Niedrigster im Overlay angezeigter Wert", "오버레이에 표시할 최솟값", "オーバーレイに表示する最小値", "Наименьшее значение, показываемое в наложении"],
 ["Kaplamada gösterilecek en yüksek değer", "Highest value shown in the overlay", "Höchster im Overlay angezeigter Wert", "오버레이에 표시할 최댓값", "オーバーレイに表示する最大値", "Наибольшее значение, показываемое в наложении"],
 ["Kaplama değer aralığını görüntüden otomatik hesaplar", "Calculates the overlay value range automatically from the image", "Berechnet den Wertebereich des Overlays automatisch aus dem Bild", "이미지에서 오버레이 값 범위를 자동으로 계산합니다", "画像からオーバーレイの値の範囲を自動計算します", "Автоматически вычисляет диапазон значений наложения по изображению"],
 ["Kaplamayı sağa sola mm cinsinden kaydırır", "Shifts the overlay left or right in mm", "Verschiebt das Overlay in mm nach links oder rechts", "오버레이를 좌우로 mm 단위로 이동합니다", "オーバーレイを左右にmm単位で移動します", "Сдвигает наложение влево или вправо в мм"],
 ["Kaplamayı öne arkaya mm cinsinden kaydırır", "Shifts the overlay forward or backward in mm", "Verschiebt das Overlay in mm nach vorn oder hinten", "오버레이를 앞뒤로 mm 단위로 이동합니다", "オーバーレイを前後にmm単位で移動します", "Сдвигает наложение вперёд или назад в мм"],
 ["Kaplamayı yukarı aşağı mm cinsinden kaydırır", "Shifts the overlay up or down in mm", "Verschiebt das Overlay in mm nach oben oder unten", "오버레이를 위아래로 mm 단위로 이동합니다", "オーバーレイを上下にmm単位で移動します", "Сдвигает наложение вверх или вниз в мм"],
 ["Ok düğmelerinin her basışta kaydıracağı mm miktarı", "Amount in mm that each press of the arrow buttons shifts the overlay", "Betrag in mm, um den jeder Druck auf die Pfeiltasten das Overlay verschiebt", "화살표 버튼을 한 번 누를 때 이동하는 mm 양", "矢印ボタンを1回押すごとの移動量（mm）", "Величина сдвига в мм за одно нажатие стрелок"],
 ["Kaplama kaydırmasını sıfırlar", "Resets the overlay shift", "Setzt die Overlay-Verschiebung zurück", "오버레이 이동량을 초기화합니다", "オーバーレイのシフトをリセットします", "Сбрасывает сдвиг наложения"],
 ["Konulan işaretleri ve ölçümleri listeler", "Lists the placed markers and measurements", "Listet die gesetzten Markierungen und Messungen auf", "찍은 마커와 측정 목록을 표시합니다", "置いたマーカーと計測の一覧を表示します", "Показывает список поставленных меток и измерений"],
 ["Dosyanın DICOM etiketlerini (başlık bilgilerini) gösterir", "Shows the DICOM tags (header information) of the file", "Zeigt die DICOM-Tags (Header-Informationen) der Datei", "파일의 DICOM 태그(헤더 정보)를 표시합니다", "ファイルのDICOMタグ（ヘッダー情報）を表示します", "Показывает теги DICOM (данные заголовка) файла"],
 ["İşaretleri ve ölçümleri CSV olarak panoya kopyalar", "Copies the markers and measurements to the clipboard as CSV", "Kopiert die Markierungen und Messungen als CSV in die Zwischenablage", "마커와 측정값을 CSV로 클립보드에 복사합니다", "マーカーと計測値をCSVとしてクリップボードにコピーします", "Копирует метки и измерения в буфер обмена в формате CSV"],
 ["Bu seriye ait tüm işaret ve ölçümleri siler", "Deletes all markers and measurements of this series", "Löscht alle Markierungen und Messungen dieser Serie", "이 시리즈의 모든 마커와 측정을 삭제합니다", "このシリーズのすべてのマーカーと計測を削除します", "Удаляет все метки и измерения этой серии"],
 ["İlk görünüm", "Initial view", "Ausgangsansicht", "초기 화면", "初期表示", "Исходный вид"],
 ["Görünümü dosya ilk yüklendiğindeki haline getirir: tüm seriler ayrı kutularda, ortalanmış, yakınlaştırmasız, varsayılan kontrast", "Restores the view to how it looked when the file was first loaded: all series in separate cells, centered, no zoom, default contrast", "Stellt die Ansicht wie beim ersten Laden der Datei wieder her: alle Serien in getrennten Feldern, zentriert, ohne Zoom, Standardkontrast", "파일을 처음 불러왔을 때의 화면으로 되돌립니다: 모든 시리즈를 개별 칸에, 가운데 정렬, 확대 없음, 기본 대비", "ファイルを最初に読み込んだ時の表示に戻します：すべてのシリーズを別々のセルに、中央揃え、ズームなし、既定のコントラスト", "Возвращает вид, как при первой загрузке файла: все серии в отдельных ячейках, по центру, без увеличения, контраст по умолчанию"],
 ["İlk görünüme dönüldü: tüm seriler ayrı kutularda, ortalanmış, varsayılan kontrast.", "Back to the initial view: all series in separate cells, centered, default contrast.", "Zurück zur Ausgangsansicht: alle Serien in getrennten Feldern, zentriert, Standardkontrast.", "초기 화면으로 돌아왔습니다: 모든 시리즈를 개별 칸에, 가운데 정렬, 기본 대비.", "初期表示に戻しました：すべてのシリーズを別々のセルに、中央揃え、既定のコントラスト。", "Возврат к исходному виду: все серии в отдельных ячейках, по центру, контраст по умолчанию."],
 ["İlk görünüme dönüldü: 3 kesit, ortalanmış, varsayılan kontrast.", "Back to the initial view: 3 planes, centered, default contrast.", "Zurück zur Ausgangsansicht: 3 Ebenen, zentriert, Standardkontrast.", "초기 화면으로 돌아왔습니다: 3개 평면, 가운데 정렬, 기본 대비.", "初期表示に戻しました：3断面、中央揃え、既定のコントラスト。", "Возврат к исходному виду: 3 плоскости, по центру, контраст по умолчанию."],
 ["Seçtiğiniz klasörün içindeki tüm DICOM dosyalarını okur ve mevcut serilerin üstüne ekler. Dosya seçici klasörün içine giriyorsa bu düğmeyi kullanın", "Reads all DICOM files in the folder you choose and adds them to the existing series. Use this button if the file picker enters the folder instead of selecting it", "Liest alle DICOM-Dateien des gewählten Ordners und fügt sie den vorhandenen Serien hinzu. Verwenden Sie diese Schaltfläche, wenn die Dateiauswahl in den Ordner hineinwechselt, statt ihn auszuwählen", "선택한 폴더 안의 모든 DICOM 파일을 읽어 기존 시리즈에 추가합니다. 파일 선택 창이 폴더 안으로 들어가 버리면 이 버튼을 사용하세요", "選択したフォルダ内のすべてのDICOMファイルを読み込み、既存のシリーズに追加します。ファイル選択画面でフォルダの中に入ってしまう場合はこのボタンを使用してください", "Считывает все файлы DICOM из выбранной папки и добавляет их к уже загруженным сериям. Используйте эту кнопку, если окно выбора файлов заходит внутрь папки"],
 ["Açı", "Angle", "Winkel", "각도", "角度", "Угол"],
 ["Cihaz", "Device", "Gerät", "장비", "装置", "Аппарат"],
 ["Varian (180° altta)", "Varian (180° at bottom)", "Varian (180° unten)", "Varian (180° 아래)", "Varian（180°が下）", "Varian (180° внизу)"],
 ["Elekta (0° altta)", "Elekta (0° at bottom)", "Elekta (0° unten)", "Elekta (0° 아래)", "Elekta（0°が下）", "Elekta (0° внизу)"],
 ["Tüm kesitlerin kenarında 0-360° açı skalasını gösterir ya da gizler", "Shows or hides a 0-360° angle scale around the edges of every view", "Blendet am Rand jeder Ansicht eine 0-360°-Winkelskala ein oder aus", "모든 슬라이스 가장자리에 0–360° 각도 눈금을 표시하거나 숨깁니다", "すべてのビューの端に0〜360°の角度目盛りを表示または非表示にします", "Показывает или скрывает шкалу углов 0–360° по краям всех изображений"],
 ["Cihaz seçimi: Varian'da 180° görüntünün altında, Elekta'da 0° altında yer alır", "Device choice: on Varian 180° is at the bottom of the image, on Elekta 0° is at the bottom", "Geräteauswahl: Bei Varian liegt 180° unten im Bild, bei Elekta liegt 0° unten", "장비 선택: Varian은 180°가 이미지 아래, Elekta는 0°가 아래에 있습니다", "装置の選択：Varianでは180°が画像の下、Elektaでは0°が下になります", "Выбор аппарата: у Varian 180° внизу изображения, у Elekta внизу 0°"],
 ["Görüntüleri kaldır", "Remove images", "Bilder entfernen", "이미지 제거", "画像を削除", "Удалить изображения"],
 ["Yüklenen tüm görüntüleri ve işaretleri kaldırır. Yeni bir hastaya geçerken kullanın", "Removes all loaded images and markers. Use it when moving on to a new patient", "Entfernt alle geladenen Bilder und Markierungen. Verwenden Sie dies beim Wechsel zu einem neuen Patienten", "불러온 모든 이미지와 마커를 제거합니다. 새 환자로 넘어갈 때 사용하세요", "読み込んだすべての画像とマーカーを削除します。新しい患者に切り替えるときに使用します", "Удаляет все загруженные изображения и метки. Используйте при переходе к новому пациенту"],
 ["Seriyi kapat", "Close series", "Serie schließen", "시리즈 닫기", "シリーズを閉じる", "Закрыть серию"],
 ["Seriyi kapatır. Üzerindeki işaretler alttaki listede kalır ve işarete basınca seri yeniden açılır", "Closes the series. Its markers stay in the list below and clicking a marker reopens the series", "Schließt die Serie. Ihre Markierungen bleiben in der Liste unten und ein Klick auf eine Markierung öffnet die Serie wieder", "시리즈를 닫습니다. 마커는 아래 목록에 남고 마커를 누르면 시리즈가 다시 열립니다", "シリーズを閉じます。マーカーは下のリストに残り、マーカーを押すとシリーズが再び開きます", "Закрывает серию. Метки остаются в списке ниже, а нажатие на метку снова открывает серию"],
 ["Tüm işaretler", "All markers", "Alle Markierungen", "모든 마커", "すべてのマーカー", "Все метки"],
 ["Bu işarete gider. Seri kapalıysa yeniden açılır", "Jumps to this marker. If the series is closed it is reopened", "Springt zu dieser Markierung. Ist die Serie geschlossen, wird sie wieder geöffnet", "이 마커로 이동합니다. 시리즈가 닫혀 있으면 다시 엽니다", "このマーカーへ移動します。シリーズが閉じている場合は再び開きます", "Переходит к этой метке. Если серия закрыта, она открывается снова"],
 ["Seri kapatıldı.", "Series closed.", "Serie geschlossen.", "시리즈를 닫았습니다.", "シリーズを閉じました。", "Серия закрыта."],
 ["Seri kapatıldı. İşaretleri alttaki listede kaldı.", "Series closed. Its markers remain in the list below.", "Serie geschlossen. Ihre Markierungen bleiben in der Liste unten.", "시리즈를 닫았습니다. 마커는 아래 목록에 남아 있습니다.", "シリーズを閉じました。マーカーは下のリストに残っています。", "Серия закрыта. Её метки остались в списке ниже."],
 ["Güncelle", "Update", "Aktualisieren", "업데이트", "更新", "Обновить"],
 ["Yeni sürüm olup olmadığına bakar. Varsa indirir ve programı yeniler. İnternet gerekir, güncellemeden sonra program yine çevrimdışı çalışır", "Checks whether a new version exists. If so, it downloads it and reloads the program. Needs internet. After the update the program works offline again", "Prüft, ob eine neue Version vorliegt. Falls ja, wird sie heruntergeladen und das Programm neu geladen. Internet erforderlich. Nach dem Update läuft das Programm wieder offline", "새 버전이 있는지 확인합니다. 있으면 다운로드하여 프로그램을 새로 고칩니다. 인터넷이 필요하며 업데이트 후에는 다시 오프라인으로 사용할 수 있습니다", "新しいバージョンがあるか確認します。ある場合はダウンロードしてプログラムを再読み込みします。インターネット接続が必要で、更新後は再びオフラインで使えます", "Проверяет, есть ли новая версия. Если есть, скачивает её и перезагружает программу. Нужен интернет. После обновления программа снова работает офлайн"],
 ["Yeni sürüm olup olmadığına bakar. Varsa yeni HTML dosyasını indirip kaydeder. İnternet gerekir. Program açıldıktan sonraki ilk 1 dakika içinde kendisi de bir kez kontrol eder", "Checks whether a new version exists. If so, it downloads and saves the new HTML file. Needs internet. The program also checks once by itself during the first minute after opening", "Prüft, ob eine neue Version vorliegt. Falls ja, wird die neue HTML-Datei heruntergeladen und gespeichert. Internet erforderlich. In der ersten Minute nach dem Öffnen prüft das Programm auch selbst einmal", "새 버전이 있는지 확인합니다. 있으면 새 HTML 파일을 다운로드하여 저장합니다. 인터넷이 필요합니다. 프로그램을 연 후 처음 1분 동안 프로그램이 스스로도 한 번 확인합니다", "新しいバージョンがあるか確認します。ある場合は新しいHTMLファイルをダウンロードして保存します。インターネット接続が必要です。起動後の最初の1分間はプログラム自身も一度確認します", "Проверяет, есть ли новая версия. Если есть, скачивает и сохраняет новый HTML-файл. Нужен интернет. В первую минуту после запуска программа также один раз проверяет сама"],
 ["Sürüm kontrol ediliyor.", "Checking the version.", "Version wird geprüft.", "버전을 확인하는 중입니다.", "バージョンを確認中です。", "Проверка версии."],
 ["Yeni sürüm indiriliyor.", "Downloading the new version.", "Die neue Version wird heruntergeladen.", "새 버전을 다운로드하는 중입니다.", "新しいバージョンをダウンロード中です。", "Скачивается новая версия."],
 ["Çevrimdışısınız. Güncelleme için internet gerekir. Program mevcut sürümle çalışmaya devam eder.", "You are offline. Updating needs an internet connection. The program keeps working with the current version.", "Sie sind offline. Für das Update ist eine Internetverbindung nötig. Das Programm läuft mit der aktuellen Version weiter.", "오프라인 상태입니다. 업데이트에는 인터넷 연결이 필요합니다. 프로그램은 현재 버전으로 계속 작동합니다.", "オフラインです。更新にはインターネット接続が必要です。プログラムは現在のバージョンで引き続き動作します。", "Нет подключения к интернету. Для обновления нужен интернет. Программа продолжает работать в текущей версии."],
 ["Sürüm bilgisi alınamadı. İnternet bağlantısını kontrol edin.", "Could not get the version information. Check your internet connection.", "Die Versionsinformation konnte nicht abgerufen werden. Prüfen Sie die Internetverbindung.", "버전 정보를 가져올 수 없습니다. 인터넷 연결을 확인하세요.", "バージョン情報を取得できませんでした。インターネット接続を確認してください。", "Не удалось получить сведения о версии. Проверьте подключение к интернету."],
 ["İşaretler / Etiketler", "Markers / Tags", "Markierungen / Tags", "마커 / 태그", "マーカー / タグ", "Метки / Теги"],
 ["İşaretler, ölçümler ve DICOM etiketleri panelini açar ya da kapatır", "Opens or closes the panel with markers, measurements and DICOM tags", "Öffnet oder schließt das Feld mit Markierungen, Messungen und DICOM-Tags", "마커, 측정값, DICOM 태그 패널을 열거나 닫습니다", "マーカー、計測、DICOMタグのパネルを開閉します", "Открывает или закрывает панель меток, измерений и DICOM-тегов"],
 ["Paneli kapatır", "Closes the panel", "Schließt das Feld", "패널을 닫습니다", "パネルを閉じます", "Закрывает панель"],
 ["İşaretler ve etiketler", "Markers and tags", "Markierungen und Tags", "마커와 태그", "マーカーとタグ", "Метки и теги"],
 ["Güncelleme", "Update available", "Update verfügbar", "업데이트 있음", "更新あり", "Есть обновление"],
 ["Güncel", "Up to date", "Aktuell", "최신", "最新", "Актуально"],
 ["Çevrimdışısınız", "Offline", "Offline", "오프라인", "オフライン", "Офлайн"],
 ["İnternet bağlantısı yok. Güncelleme kontrol edilemiyor. Program bu sürümle çalışmaya devam eder", "No internet connection. Updates cannot be checked. The program keeps working with this version", "Keine Internetverbindung. Updates können nicht geprüft werden. Das Programm läuft mit dieser Version weiter", "인터넷에 연결되어 있지 않습니다. 업데이트를 확인할 수 없습니다. 프로그램은 현재 버전으로 계속 작동합니다", "インターネットに接続されていません。更新を確認できません。プログラムはこのバージョンで引き続き動作します", "Нет подключения к интернету. Проверить обновления нельзя. Программа продолжает работать в этой версии"],
 ["Güncelleme var", "Update available", "Update verfügbar", "업데이트 있음", "更新があります", "Доступно обновление"],
 ["İndir", "Download", "Herunterladen", "다운로드", "ダウンロード", "Скачать"],
 ["Şimdi değil", "Not now", "Jetzt nicht", "나중에", "後で", "Не сейчас"],
 ["Yeni sürümü indirip kaydeder", "Downloads and saves the new version", "Lädt die neue Version herunter und speichert sie", "새 버전을 다운로드하여 저장합니다", "新しいバージョンをダウンロードして保存します", "Скачивает и сохраняет новую версию"],
 ["Şimdilik indirmez. Daha sonra Güncelle düğmesiyle indirebilirsiniz", "Does not download for now. You can download it later with the Update button", "Lädt vorerst nicht herunter. Später können Sie über Aktualisieren herunterladen", "지금은 다운로드하지 않습니다. 나중에 업데이트 버튼으로 다운로드할 수 있습니다", "今はダウンロードしません。後で更新ボタンからダウンロードできます", "Пока не скачивать. Позже можно скачать кнопкой «Обновить»"],
 ["Yenilikler penceresini kapatır", "Closes the What's new window", "Schließt das Fenster Neuigkeiten", "새로운 기능 창을 닫습니다", "新機能ウィンドウを閉じます", "Закрывает окно «Что нового»"],
 ["İşaretlenirse bu sürümün yenilikleri bir daha gösterilmez", "If ticked, this version's news will not be shown again", "Wenn angekreuzt, werden die Neuigkeiten dieser Version nicht mehr angezeigt", "선택하면 이 버전의 새로운 기능을 다시 표시하지 않습니다", "チェックすると、このバージョンの新機能は再表示されません", "Если отмечено, новости этой версии больше не показываются"],
 ["Yeni sürüm şimdi indirilmedi. İstediğinizde Güncelle düğmesine basın.", "The new version was not downloaded now. Press the Update button whenever you like.", "Die neue Version wurde jetzt nicht heruntergeladen. Drücken Sie jederzeit auf Aktualisieren.", "새 버전을 지금 다운로드하지 않았습니다. 원할 때 업데이트 버튼을 누르세요.", "新しいバージョンは今はダウンロードしませんでした。必要なときに更新ボタンを押してください。", "Новая версия сейчас не скачана. Нажмите «Обновить», когда захотите."],
 ["Güncelleme indirilemedi. İnternet bağlantısını kontrol edin.", "The update could not be downloaded. Check your internet connection.", "Das Update konnte nicht heruntergeladen werden. Prüfen Sie die Internetverbindung.", "업데이트를 다운로드할 수 없습니다. 인터넷 연결을 확인하세요.", "更新をダウンロードできませんでした。インターネット接続を確認してください。", "Не удалось скачать обновление. Проверьте подключение к интернету."],
 ["Güncelleme tamamlanamadı. Sayfayı yenileyip tekrar deneyin.", "The update could not be completed. Reload the page and try again.", "Das Update konnte nicht abgeschlossen werden. Laden Sie die Seite neu und versuchen Sie es erneut.", "업데이트를 완료할 수 없습니다. 페이지를 새로 고친 후 다시 시도하세요.", "更新を完了できませんでした。ページを再読み込みしてもう一度お試しください。", "Не удалось завершить обновление. Обновите страницу и повторите попытку."],
 ["Elips", "Ellipse", "Ellipse", "타원", "楕円", "Эллипс"],
 ["Küre", "Sphere", "Kugel", "구", "球", "Сфера"],
 ["Kısayol: E", "Shortcut: E", "Tastenkürzel: E", "단축키: E", "ショートカット: E", "Горячая клавиша: E"],
 ["Kısayol: K", "Shortcut: K", "Tastenkürzel: K", "단축키: K", "ショートカット: K", "Горячая клавиша: K"],
 ["Oynat", "Play", "Abspielen", "재생", "再生", "Воспроизвести"],
 ["Durdur", "Stop", "Stopp", "정지", "停止", "Стоп"],
 ["Oynatma hızı", "Playback speed", "Wiedergabegeschwindigkeit", "재생 속도", "再生速度", "Скорость воспроизведения"],
 ["Kalın kesit", "Slab", "Schichtdicke", "슬랩", "スラブ", "Толстый срез"],
 ["Gösterim", "Display", "Darstellung", "표시", "表示", "Отображение"],
 ["Ortalama", "Average", "Mittelwert", "평균", "平均", "Среднее"],
 ["Ort.", "Mean", "Mittel", "평균", "平均", "Ср."],
 ["Maks.", "Max", "Max", "최대", "最大", "Макс."],
 ["Kalın kesit kalınlığı (mm). 0 ince kesittir", "Slab thickness (mm). 0 is a thin slice", "Schichtdicke (mm). 0 ist eine dünne Schicht", "슬랩 두께(mm). 0은 얇은 슬라이스입니다", "スラブ厚(mm)。0は薄いスライスです", "Толщина среза (мм). 0 — тонкий срез"],
 ["RT", "RT", "RT", "RT", "RT", "RT"],
 ["Yapılar", "Structures", "Strukturen", "구조", "ストラクチャ", "Структуры"],
 ["Tümünü göster", "Show all", "Alle anzeigen", "모두 표시", "すべて表示", "Показать все"],
 ["Tümünü gizle", "Hide all", "Alle ausblenden", "모두 숨기기", "すべて非表示", "Скрыть все"],
 ["Doz", "Dose", "Dosis", "선량", "線量", "Доза"],
 ["Doz serisi", "Dose series", "Dosisserie", "선량 시리즈", "線量シリーズ", "Серия дозы"],
 ["Doz serisi yok", "No dose series", "Keine Dosisserie", "선량 시리즈 없음", "線量シリーズなし", "Нет серии дозы"],
 ["BT üzerinde göster", "Show on CT", "Auf CT anzeigen", "CT 위에 표시", "CT上に表示", "Показать на КТ"],
 ["Renkli doz", "Colour wash", "Farbdosis", "컬러 선량", "カラー線量", "Цветная доза"],
 ["İzodoz çizgileri", "Isodose lines", "Isodosenlinien", "등선량선", "等線量曲線", "Изодозы"],
 ["Renkli ve izodoz", "Colour wash and isodoses", "Farbdosis und Isodosen", "컬러 선량과 등선량선", "カラー線量と等線量曲線", "Цветная доза и изодозы"],
 ["Referans doz", "Reference dose", "Referenzdosis", "기준 선량", "基準線量", "Опорная доза"],
 ["DVH hesapla", "Calculate DVH", "DVH berechnen", "DVH 계산", "DVHを計算", "Рассчитать DVH"],
 ["Doz-hacim histogramı (DVH)", "Dose-volume histogram (DVH)", "Dosis-Volumen-Histogramm (DVH)", "선량-체적 히스토그램(DVH)", "線量体積ヒストグラム(DVH)", "Гистограмма доза-объём (DVH)"],
 ["DVH grafiği", "DVH chart", "DVH-Diagramm", "DVH 그래프", "DVHグラフ", "График DVH"],
 ["Kopyala", "Copy", "Kopieren", "복사", "コピー", "Копировать"],
 ["Yapı", "Structure", "Struktur", "구조", "ストラクチャ", "Структура"],
 ["Hacim (cm³)", "Volume (cm³)", "Volumen (cm³)", "체적(cm³)", "体積(cm³)", "Объём (см³)"],
 ["Dmin", "Dmin", "Dmin", "Dmin", "Dmin", "Dmin"],
 ["Dort", "Dmean", "Dmittel", "Dmean", "Dmean", "Dср"],
 ["Dmaks", "Dmax", "Dmax", "Dmax", "Dmax", "Dmax"],
 ["Doz (Gy)", "Dose (Gy)", "Dosis (Gy)", "선량(Gy)", "線量(Gy)", "Доза (Гр)"],
 ["Hacim (%)", "Volume (%)", "Volumen (%)", "체적(%)", "体積(%)", "Объём (%)"],
 ["RT yapı (RTSTRUCT) ve RT doz (RTDOSE) dosyalarını hasta görüntüleriyle birlikte ZIP ekle ya da Klasör ekle ile yükleyin. Konturlar aynı referans çerçevesindeki seride görünür.", "Load RT structure (RTSTRUCT) and RT dose (RTDOSE) files together with the patient images using Add ZIP or Add folder. Contours appear on the series in the same frame of reference.", "Laden Sie RT-Struktur- (RTSTRUCT) und RT-Dosisdateien (RTDOSE) zusammen mit den Patientenbildern über ZIP hinzufügen oder Ordner hinzufügen. Konturen erscheinen auf der Serie im selben Bezugssystem.", "RT 구조(RTSTRUCT)와 RT 선량(RTDOSE) 파일을 환자 영상과 함께 ZIP 추가 또는 폴더 추가로 불러오세요. 윤곽은 같은 기준 좌표계의 시리즈에 표시됩니다.", "RTストラクチャ(RTSTRUCT)とRT線量(RTDOSE)のファイルを患者画像と一緒に「ZIPを追加」または「フォルダを追加」で読み込んでください。輪郭は同じ座標系のシリーズに表示されます。", "Загрузите файлы RT-структур (RTSTRUCT) и RT-дозы (RTDOSE) вместе с изображениями пациента через «Добавить ZIP» или «Добавить папку». Контуры отображаются на серии с той же системой координат."],
 ["başka referans çerçevesi", "different frame of reference", "anderes Bezugssystem", "다른 기준 좌표계", "別の座標系", "другая система координат"],
 ["Etkin görünümde kesitleri otomatik oynatır ya da durdurur. Kısayol: Boşluk", "Plays or stops the slices of the active view automatically. Shortcut: Space", "Spielt die Schichten der aktiven Ansicht automatisch ab oder stoppt sie. Tastenkürzel: Leertaste", "활성 보기의 슬라이스를 자동 재생하거나 정지합니다. 단축키: Space", "アクティブな表示のスライスを自動再生または停止します。ショートカット: Space", "Автоматически прокручивает срезы активного вида или останавливает. Клавиша: Пробел"],
 ["Oynatma hızı (kare/sn)", "Playback speed (frames/s)", "Wiedergabegeschwindigkeit (Bilder/s)", "재생 속도(프레임/초)", "再生速度(フレーム/秒)", "Скорость (кадров/с)"],
 ["Kalın kesit gösterimi: Ortalama, MIP (en yüksek) ya da MinIP (en düşük)", "Slab display: Average, MIP (maximum) or MinIP (minimum)", "Schichtdarstellung: Mittelwert, MIP (Maximum) oder MinIP (Minimum)", "슬랩 표시: 평균, MIP(최대) 또는 MinIP(최소)", "スラブ表示：平均、MIP(最大)、MinIP(最小)", "Толстый срез: среднее, MIP (максимум) или MinIP (минимум)"],
 ["RT yapıları, doz ve DVH", "RT structures, dose and DVH", "RT-Strukturen, Dosis und DVH", "RT 구조, 선량, DVH", "RTストラクチャ、線量、DVH", "RT-структуры, доза и DVH"],
 ["Doz dağılımını BT üzerinde renkli gösterir", "Shows the dose distribution in colour on the CT", "Zeigt die Dosisverteilung farbig auf dem CT", "선량 분포를 CT 위에 컬러로 표시합니다", "線量分布をCT上にカラーで表示します", "Показывает распределение дозы цветом на КТ"],
 ["Doz gösterimi: renkli, izodoz çizgileri ya da ikisi", "Dose display: colour wash, isodose lines or both", "Dosisdarstellung: Farbe, Isodosenlinien oder beides", "선량 표시: 컬러, 등선량선 또는 둘 다", "線量表示：カラー、等線量曲線、または両方", "Отображение дозы: цвет, изодозы или оба"],
 ["İzodoz yüzdeleri ve V95%/V100% için referans doz (Gy). Boşsa en yüksek doz kullanılır", "Reference dose (Gy) for isodose percentages and V95%/V100%. If empty, the maximum dose is used", "Referenzdosis (Gy) für Isodosen-Prozente und V95%/V100%. Wenn leer, wird die Maximaldosis verwendet", "등선량 백분율과 V95%/V100%의 기준 선량(Gy). 비어 있으면 최대 선량을 사용합니다", "等線量の割合とV95%/V100%の基準線量(Gy)。空欄なら最大線量を使います", "Опорная доза (Гр) для процентов изодоз и V95%/V100%. Если пусто, берётся максимальная доза"],
 ["Gösterilen yapılar için kümülatif DVH hesaplar", "Calculates the cumulative DVH for the shown structures", "Berechnet das kumulative DVH für die angezeigten Strukturen", "표시된 구조의 누적 DVH를 계산합니다", "表示中のストラクチャの累積DVHを計算します", "Рассчитывает кумулятивную DVH для показанных структур"],
 ["Görünen etiketleri panoya kopyalar", "Copies the visible tags to the clipboard", "Kopiert die sichtbaren Tags in die Zwischenablage", "보이는 태그를 클립보드에 복사합니다", "表示中のタグをクリップボードにコピーします", "Копирует видимые теги в буфер обмена"],
 ["DVH tablosunu ve eğrilerini CSV olarak panoya kopyalar", "Copies the DVH table and curves to the clipboard as CSV", "Kopiert DVH-Tabelle und Kurven als CSV in die Zwischenablage", "DVH 표와 곡선을 CSV로 클립보드에 복사합니다", "DVH表と曲線をCSVとしてクリップボードにコピーします", "Копирует таблицу и кривые DVH в буфер обмена в формате CSV"],
 ["Elips (E): sürükleyerek elips çizer. Alan, ortalama, standart sapma, en düşük ve en yüksek değeri yazar. PET'te SUV verir", "Ellipse (E): drag to draw an ellipse. Shows the area, mean, standard deviation, minimum and maximum. Gives SUV on PET", "Ellipse (E): Ziehen zeichnet eine Ellipse. Zeigt Fläche, Mittelwert, Standardabweichung, Minimum und Maximum. Bei PET als SUV", "타원 (E): 끌어서 타원을 그립니다. 면적, 평균, 표준편차, 최소값과 최대값을 표시합니다. PET에서는 SUV로 표시합니다", "楕円 (E)：ドラッグで楕円を描きます。面積、平均、標準偏差、最小値、最大値を表示します。PETではSUVで表示します", "Эллипс (E): потяните, чтобы нарисовать эллипс. Показывает площадь, среднее, стандартное отклонение, минимум и максимум. Для PET в SUV"],
 ["Küre (K): merkeze tıklayıp yarıçapı sürükleyin. Küre içindeki 3B ortalama, en yüksek değer (SUVmaks) ve hacim hesaplanır", "Sphere (K): click the centre and drag the radius. The 3D mean, maximum (SUVmax) and volume inside the sphere are calculated", "Kugel (K): Mittelpunkt anklicken und Radius ziehen. Mittelwert, Maximum (SUVmax) und Volumen in der Kugel werden in 3D berechnet", "구 (K): 중심을 클릭하고 반지름을 끕니다. 구 안의 3D 평균, 최대값(SUVmax), 체적을 계산합니다", "球 (K)：中心をクリックして半径をドラッグします。球内の3D平均、最大値(SUVmax)、体積を計算します", "Сфера (K): щёлкните центр и потяните радиус. Рассчитываются 3D среднее, максимум (SUVmax) и объём внутри сферы"],
 ["Kilo", "Weight", "Gewicht", "체중", "体重", "Вес"],
 ["Bu PET dosyasında hasta kilosu yok. SUV için kiloyu girin", "This PET file has no patient weight. Enter the weight for SUV", "Diese PET-Datei enthält kein Patientengewicht. Geben Sie das Gewicht für den SUV ein", "이 PET 파일에는 환자 체중이 없습니다. SUV를 위해 체중을 입력하세요", "このPETファイルには患者の体重がありません。SUVのために体重を入力してください", "В этом файле PET нет веса пациента. Введите вес для SUV"],
 ["SUVbw hesaplandı. Kilo: ", "SUVbw calculated. Weight: ", "SUVbw berechnet. Gewicht: ", "SUVbw를 계산했습니다. 체중: ", "SUVbwを計算しました。体重：", "SUVbw рассчитан. Вес: "],
 ["İletişim", "Contact", "Kontakt", "연락처", "連絡先", "Контакты"],
 ["Kalem", "Pen", "Stift", "펜", "ペン", "Карандаш"],
 ["Silgi", "Eraser", "Radierer", "지우개", "消しゴム", "Ластик"],
 ["Tıkladığınız omurun adını seçin. Diğer etiketler yukarı ve aşağı doğru sırayla numaralanır. Bir etiketin üzerine tıklayarak adını değiştirebilirsiniz.", "Choose the name of the vertebra you clicked. The other labels are numbered in order upwards and downwards. Click a label to change its name.", "Wählen Sie den Namen des angeklickten Wirbels. Die übrigen Beschriftungen werden nach oben und unten fortlaufend nummeriert. Klicken Sie auf eine Beschriftung, um ihren Namen zu ändern.", "클릭한 척추의 이름을 선택하십시오. 나머지 라벨은 위아래로 차례대로 번호가 매겨집니다. 라벨을 클릭하면 이름을 바꿀 수 있습니다.", "クリックした椎体の名前を選んでください。他のラベルは上下に順番に番号が付きます。ラベルをクリックすると名前を変更できます。", "Выберите название позвонка, по которому щёлкнули. Остальные метки нумеруются по порядку вверх и вниз. Щёлкните по метке, чтобы изменить её название."],
 ["Omur adını seçin", "Choose the vertebra name", "Wirbelnamen wählen", "척추 이름 선택", "椎体名を選択", "Выберите название позвонка"],
 ["İlk omuru seçin", "Choose the first vertebra", "Ersten Wirbel wählen", "첫 척추 선택", "最初の椎体を選択", "Выберите первый позвонок"],
 ["Bu adla diğer omurlar C1-S1 aralığının dışına çıkıyor.", "With this name the other vertebrae would fall outside C1–S1.", "Mit diesem Namen lägen die anderen Wirbel außerhalb von C1–S1.", "이 이름으로는 다른 척추가 C1–S1 범위를 벗어납니다.", "この名前では他の椎体が C1～S1 の範囲外になります。", "С этим названием остальные позвонки выходят за пределы C1–S1."],
 ["Omur sırası bitti (C1-S1). Daha fazla omur eklenemez.", "End of the vertebral sequence (C1–S1). No more vertebrae can be added.", "Ende der Wirbelfolge (C1–S1). Es können keine weiteren Wirbel hinzugefügt werden.", "척추 순서의 끝입니다 (C1–S1). 더 추가할 수 없습니다.", "椎体の並びの終わりです（C1～S1）。これ以上追加できません。", "Последовательность позвонков закончилась (C1–S1). Добавить больше нельзя."],
 ["şu an", "now", "derzeit", "현재", "現在", "сейчас"],
 ["Geçerli bir uzunluk girin.", "Enter a valid length.", "Geben Sie eine gültige Länge ein.", "올바른 길이를 입력하십시오.", "有効な長さを入力してください。", "Введите допустимую длину."],
 ["Tamam", "OK", "OK", "확인", "OK", "ОК"],
 ["İptal", "Cancel", "Abbrechen", "취소", "キャンセル", "Отмена"],
 ["Bölge çok küçük", "Region too small", "Region zu klein", "영역이 너무 작음", "領域が小さすぎます", "Область слишком мала"],
 ["Lezyonun içine tıklayın ya da Ayarlar'da toleransı artırın.", "Click inside the lesion or increase the tolerance in Settings.", "Klicken Sie in die Läsion oder erhöhen Sie die Toleranz in den Einstellungen.", "병변 안쪽을 클릭하거나 설정에서 허용 범위를 늘리십시오.", "病変の内側をクリックするか、設定で許容幅を広げてください。", "Щёлкните внутри очага или увеличьте допуск в настройках."],
 ["Arşiv açılıyor", "Opening archive", "Archiv wird geöffnet", "압축 파일 여는 중", "アーカイブを開いています", "Открытие архива"],
 ["Şifreli dosyalar atlandı.", "Encrypted files were skipped.", "Verschlüsselte Dateien wurden übersprungen.", "암호화된 파일은 건너뛰었습니다.", "暗号化されたファイルはスキップしました。", "Зашифрованные файлы пропущены."],
 ["Arşivde okunacak dosya bulunamadı.", "No readable files were found in the archive.", "Im Archiv wurden keine lesbaren Dateien gefunden.", "압축 파일에서 읽을 파일을 찾지 못했습니다.", "アーカイブ内に読み込めるファイルがありません。", "В архиве нет файлов для чтения."],
 ["Şifreli arşiv açılamaz. Arşivi şifresiz olarak yeniden sıkıştırın.", "Encrypted archives cannot be opened. Recompress the archive without a password.", "Verschlüsselte Archive können nicht geöffnet werden. Packen Sie das Archiv ohne Passwort neu.", "암호화된 압축 파일은 열 수 없습니다. 암호 없이 다시 압축하십시오.", "暗号化されたアーカイブは開けません。パスワードなしで圧縮し直してください。", "Зашифрованные архивы не открываются. Пересоздайте архив без пароля."],
 ["Arşiv açılamadı.", "The archive could not be opened.", "Das Archiv konnte nicht geöffnet werden.", "압축 파일을 열 수 없습니다.", "アーカイブを開けませんでした。", "Не удалось открыть архив."],
 ["Arşiv için yeterli bellek yok.", "Not enough memory for the archive.", "Nicht genügend Speicher für das Archiv.", "압축 파일을 위한 메모리가 부족합니다.", "アーカイブに必要なメモリが足りません。", "Недостаточно памяти для архива."],
 ["Arşiv okunamadı.", "The archive could not be read.", "Das Archiv konnte nicht gelesen werden.", "압축 파일을 읽을 수 없습니다.", "アーカイブを読み込めませんでした。", "Не удалось прочитать архив."],
 ["Bu tarayıcı gzip çözmeyi desteklemiyor.", "This browser does not support gzip decompression.", "Dieser Browser unterstützt keine gzip-Entpackung.", "이 브라우저는 gzip 압축 해제를 지원하지 않습니다.", "このブラウザは gzip の展開に対応していません。", "Этот браузер не поддерживает распаковку gzip."],
 ["Omurga", "Spine", "Wirbelsäule", "척추", "脊椎", "Позвоночник"],
 ["Omurga (V): omurlara sırayla tıklayın. İlk tıklamada başlangıç omuru sorulur, sonrakiler yukarı ya da aşağı doğru kendiliğinden numaralanır", "Spine (V): click the vertebrae in turn. The first click asks for the starting vertebra; the next ones are numbered up or down automatically", "Wirbelsäule (V): Wirbel nacheinander anklicken. Beim ersten Klick wird der Startwirbel abgefragt, die weiteren werden nach oben oder unten automatisch nummeriert", "척추(V): 척추뼈를 차례로 클릭하십시오. 처음 클릭할 때 시작 척추를 묻고, 이후는 위나 아래로 자동 번호가 매겨집니다", "脊椎（V）：椎体を順にクリックします。最初のクリックで開始椎体を尋ね、以降は上下方向に自動で番号が付きます", "Позвоночник (V): щёлкайте по позвонкам по очереди. При первом щелчке запрашивается начальный позвонок, следующие нумеруются вверх или вниз автоматически"],
 ["Diğer ▾", "More ▾", "Weitere ▾", "더 보기 ▾", "その他 ▾", "Ещё ▾"],
 ["Anahtar görüntü, karşılaştırma, çıkarma, kalibrasyon, hesaplayıcılar ve anonim dışa aktarma", "Key images, comparison, subtraction, calibration, calculators and anonymised export", "Schlüsselbilder, Vergleich, Subtraktion, Kalibrierung, Rechner und anonymisierter Export", "주요 영상, 비교, 감산, 보정, 계산기 및 익명화 내보내기", "キー画像、比較、サブトラクション、較正、計算ツール、匿名化エクスポート", "Ключевые изображения, сравнение, вычитание, калибровка, калькуляторы и анонимный экспорт"],
 ["★ Anahtar görüntü ekle", "★ Add key image", "★ Schlüsselbild hinzufügen", "★ 주요 영상 추가", "★ キー画像を追加", "★ Добавить ключевое изображение"],
 ["Anahtar görüntüleri PNG olarak indir", "Download key images as PNG", "Schlüsselbilder als PNG herunterladen", "주요 영상을 PNG로 다운로드", "キー画像を PNG でダウンロード", "Скачать ключевые изображения в PNG"],
 ["Önceki tetkikle karşılaştır", "Compare with prior study", "Mit Voruntersuchung vergleichen", "이전 검사와 비교", "前回検査と比較", "Сравнить с предыдущим исследованием"],
 ["Karşılaştırmada konumları eşle", "Match positions in comparison", "Positionen im Vergleich abgleichen", "비교에서 위치 맞추기", "比較の位置を合わせる", "Совместить положения при сравнении"],
 ["Çıkarma görüntüsü (ana − kaplama)", "Subtraction image (main − overlay)", "Subtraktionsbild (Haupt − Überlagerung)", "감산 영상 (주 − 중첩)", "サブトラクション画像（主 − 重ね合わせ）", "Вычитание (основное − наложение)"],
 ["Cetvelle kalibre et", "Calibrate with ruler", "Mit Lineal kalibrieren", "자로 보정", "定規で較正", "Калибровать по линейке"],
 ["Hesaplayıcılar", "Calculators", "Rechner", "계산기", "計算ツール", "Калькуляторы"],
 ["Anonim DICOM indir (ZIP)", "Download anonymised DICOM (ZIP)", "Anonymisiertes DICOM herunterladen (ZIP)", "익명화 DICOM 다운로드 (ZIP)", "匿名化 DICOM をダウンロード（ZIP）", "Скачать анонимный DICOM (ZIP)"],
 ["Pencere kısayolları (BT): 1 akciğer · 2 mediasten · 3 kemik · 4 beyin · 5 batın · 6 karaciğer", "Window shortcuts (CT): 1 lung · 2 mediastinum · 3 bone · 4 brain · 5 abdomen · 6 liver", "Fenster-Tastenkürzel (CT): 1 Lunge · 2 Mediastinum · 3 Knochen · 4 Gehirn · 5 Abdomen · 6 Leber", "창 단축키(CT): 1 폐 · 2 종격동 · 3 뼈 · 4 뇌 · 5 복부 · 6 간", "ウィンドウのショートカット（CT）：1 肺 · 2 縦隔 · 3 骨 · 4 脳 · 5 腹部 · 6 肝臓", "Клавиши окон (КТ): 1 лёгкие · 2 средостение · 3 кость · 4 мозг · 5 брюшная полость · 6 печень"],
 ["Bölge histogramı", "Region histogram", "Regionshistogramm", "영역 히스토그램", "領域ヒストグラム", "Гистограмма области"],
 ["Nokta sayısı", "Number of points", "Anzahl der Punkte", "점 개수", "点の数", "Число точек"],
 ["Standart sapma", "Standard deviation", "Standardabweichung", "표준편차", "標準偏差", "Стандартное отклонение"],
 ["Ortanca", "Median", "Median", "중앙값", "中央値", "Медиана"],
 ["En düşük", "Minimum", "Minimum", "최소", "最小", "Минимум"],
 ["En yüksek", "Maximum", "Maximum", "최대", "最大", "Максимум"],
 ["−10 HU ve altı", "−10 HU and below", "−10 HU und darunter", "−10 HU 이하", "−10 HU 以下", "−10 HU и ниже"],
 ["Karşılaştırılacak seriyi seçin", "Choose the series to compare", "Zu vergleichende Serie wählen", "비교할 시리즈를 선택하십시오", "比較するシリーズを選択してください", "Выберите серию для сравнения"],
 ["Sonuçlar kılavuz özetidir. Karar için ilgili kılavuzu esas alın.", "The results summarise the guidelines. Follow the relevant guideline for decisions.", "Die Ergebnisse fassen die Leitlinien zusammen. Für Entscheidungen gilt die jeweilige Leitlinie.", "결과는 지침의 요약입니다. 판단은 해당 지침을 따르십시오.", "結果はガイドラインの要約です。判断は該当するガイドラインに従ってください。", "Результаты — краткое изложение рекомендаций. Решения принимайте по соответствующим рекомендациям."],
 ["Sürrenal yıkanma", "Adrenal washout", "Nebennieren-Washout", "부신 세척률", "副腎ウォッシュアウト", "Вымывание надпочечника"],
 ["Kardiyotorasik oran", "Cardiothoracic ratio", "Kardiothorakaler Quotient", "심흉곽비", "心胸郭比", "Кардиоторакальный индекс"],
 ["Hesaplayıcı", "Calculator", "Rechner", "계산기", "計算ツール", "Калькулятор"],
 ["Nodül tipi", "Nodule type", "Knotentyp", "결절 유형", "結節の種類", "Тип узла"],
 ["Solid", "Solid", "Solide", "고형", "充実性", "Солидный"],
 ["Yarı solid", "Part-solid", "Teilsolide", "부분 고형", "部分充実性", "Частично солидный"],
 ["Buzlu cam", "Ground-glass", "Milchglas", "간유리", "すりガラス", "Матовое стекло"],
 ["Ortalama çap (mm)", "Mean diameter (mm)", "Mittlerer Durchmesser (mm)", "평균 직경 (mm)", "平均径 (mm)", "Средний диаметр (мм)"],
 ["RECIST ölçümünden al", "Take from RECIST measurement", "Aus RECIST-Messung übernehmen", "RECIST 측정에서 가져오기", "RECIST 計測から取得", "Взять из измерения RECIST"],
 ["Solid bileşen (mm)", "Solid component (mm)", "Solider Anteil (mm)", "고형 성분 (mm)", "充実成分 (mm)", "Солидный компонент (мм)"],
 ["Sayı", "Number", "Anzahl", "개수", "個数", "Количество"],
 ["Tek", "Single", "Einzeln", "단일", "単発", "Одиночный"],
 ["Çok sayıda", "Multiple", "Mehrere", "다발", "多発", "Множественные"],
 ["Risk", "Risk", "Risiko", "위험도", "リスク", "Риск"],
 ["Düşük risk", "Low risk", "Niedriges Risiko", "저위험", "低リスク", "Низкий риск"],
 ["Yüksek risk", "High risk", "Hohes Risiko", "고위험", "高リスク", "Высокий риск"],
 ["Son elipsten al", "Take from last ellipse", "Aus letzter Ellipse übernehmen", "마지막 타원에서 가져오기", "最後の楕円から取得", "Взять из последнего эллипса"],
 ["Kontrastsız (HU)", "Unenhanced (HU)", "Nativ (HU)", "비조영 (HU)", "単純 (HU)", "Без контраста (HU)"],
 ["Portal venöz faz (HU)", "Portal venous phase (HU)", "Portalvenöse Phase (HU)", "문맥기 (HU)", "門脈相 (HU)", "Портальная венозная фаза (HU)"],
 ["Geç faz, 15 dk (HU)", "Delayed phase, 15 min (HU)", "Spätphase, 15 min (HU)", "지연기, 15분 (HU)", "遅延相 15 分 (HU)", "Отсроченная фаза, 15 мин (HU)"],
 ["Kalp genişliği (mm)", "Heart width (mm)", "Herzbreite (mm)", "심장 폭 (mm)", "心臓の幅 (mm)", "Ширина сердца (мм)"],
 ["Toraks genişliği (mm)", "Thorax width (mm)", "Thoraxbreite (mm)", "흉곽 폭 (mm)", "胸郭の幅 (mm)", "Ширина грудной клетки (мм)"],
 ["Son iki cetvelden al", "Take from the last two rulers", "Aus den letzten zwei Linealen übernehmen", "마지막 두 자에서 가져오기", "最後の 2 本の定規から取得", "Взять из двух последних линеек"],
 ["İsteğe bağlı 12. ayda BT.", "Optional CT at 12 months.", "Optional CT nach 12 Monaten.", "선택적으로 12개월에 CT.", "任意で 12 か月後に CT。", "По желанию КТ через 12 месяцев."],
 ["Rutin takip gerekmez.", "No routine follow-up.", "Keine routinemäßige Verlaufskontrolle.", "정기 추적 불필요.", "定期的な経過観察は不要。", "Плановое наблюдение не требуется."],
 ["6-12. ayda BT, sonra 18-24. ayda BT.", "CT at 6–12 months, then CT at 18–24 months.", "CT nach 6–12 Monaten, dann CT nach 18–24 Monaten.", "6~12개월에 CT, 이후 18~24개월에 CT.", "6～12 か月後に CT、その後 18～24 か月後に CT。", "КТ через 6–12 месяцев, затем КТ через 18–24 месяца."],
 ["6-12. ayda BT, sonra 18-24. ayda BT düşünülebilir.", "CT at 6–12 months, then consider CT at 18–24 months.", "CT nach 6–12 Monaten, dann CT nach 18–24 Monaten erwägen.", "6~12개월에 CT, 이후 18~24개월 CT 고려.", "6～12 か月後に CT、その後 18～24 か月後の CT を考慮。", "КТ через 6–12 месяцев, затем рассмотреть КТ через 18–24 месяца."],
 ["3. ayda BT, PET/BT ya da doku örneklemesi düşünülmelidir.", "Consider CT at 3 months, PET/CT or tissue sampling.", "CT nach 3 Monaten, PET/CT oder Gewebeentnahme erwägen.", "3개월 CT, PET/CT 또는 조직 검사를 고려.", "3 か月後の CT、PET/CT または組織採取を考慮。", "Рассмотреть КТ через 3 месяца, ПЭТ/КТ или биопсию."],
 ["3-6. ayda BT, sonra 18-24. ayda BT.", "CT at 3–6 months, then CT at 18–24 months.", "CT nach 3–6 Monaten, dann CT nach 18–24 Monaten.", "3~6개월에 CT, 이후 18~24개월에 CT.", "3～6 か月後に CT、その後 18～24 か月後に CT。", "КТ через 3–6 месяцев, затем КТ через 18–24 месяца."],
 ["3-6. ayda BT, sonra 18-24. ayda BT düşünülebilir.", "CT at 3–6 months, then consider CT at 18–24 months.", "CT nach 3–6 Monaten, dann CT nach 18–24 Monaten erwägen.", "3~6개월에 CT, 이후 18~24개월 CT 고려.", "3～6 か月後に CT、その後 18～24 か月後の CT を考慮。", "КТ через 3–6 месяцев, затем рассмотреть КТ через 18–24 месяца."],
 ["3-6. ayda BT. Stabilse 2. ve 4. yılda BT düşünülebilir.", "CT at 3–6 months. If stable, consider CT at 2 and 4 years.", "CT nach 3–6 Monaten. Wenn stabil, CT nach 2 und 4 Jahren erwägen.", "3~6개월에 CT. 안정적이면 2년, 4년에 CT 고려.", "3～6 か月後に CT。安定していれば 2 年後と 4 年後の CT を考慮。", "КТ через 3–6 месяцев. При стабильности рассмотреть КТ через 2 и 4 года."],
 ["3-6. ayda BT. Sonraki yönetim en şüpheli nodüle göre belirlenir.", "CT at 3–6 months. Further management is based on the most suspicious nodule.", "CT nach 3–6 Monaten. Das weitere Vorgehen richtet sich nach dem verdächtigsten Knoten.", "3~6개월에 CT. 이후 관리는 가장 의심스러운 결절을 기준으로 합니다.", "3～6 か月後に CT。以降の管理は最も疑わしい結節に基づきます。", "КТ через 3–6 месяцев. Дальнейшая тактика определяется наиболее подозрительным узлом."],
 ["Kalıcılığı doğrulamak için 6-12. ayda BT, sonra 5 yıla kadar 2 yılda bir BT.", "CT at 6–12 months to confirm persistence, then CT every 2 years until 5 years.", "CT nach 6–12 Monaten zur Bestätigung der Persistenz, dann alle 2 Jahre CT bis zu 5 Jahren.", "지속 여부 확인을 위해 6~12개월에 CT, 이후 5년까지 2년마다 CT.", "持続性確認のため 6～12 か月後に CT、その後 5 年まで 2 年ごとに CT。", "КТ через 6–12 месяцев для подтверждения сохранения, затем КТ каждые 2 года до 5 лет."],
 ["Kalıcılığı doğrulamak için 3-6. ayda BT. Değişmezse ve solid bileşen 6 mm altındaysa 5 yıl boyunca yılda bir BT.", "CT at 3–6 months to confirm persistence. If unchanged and the solid component stays below 6 mm, annual CT for 5 years.", "CT nach 3–6 Monaten zur Bestätigung der Persistenz. Wenn unverändert und der solide Anteil unter 6 mm bleibt, jährliche CT über 5 Jahre.", "지속 여부 확인을 위해 3~6개월에 CT. 변화가 없고 고형 성분이 6 mm 미만이면 5년간 매년 CT.", "持続性確認のため 3～6 か月後に CT。変化がなく充実成分が 6 mm 未満なら 5 年間毎年 CT。", "КТ через 3–6 месяцев для подтверждения сохранения. Если без изменений и солидный компонент меньше 6 мм — ежегодная КТ в течение 5 лет."],
 ["Fleischner 2017: 35 yaş ve üstü, tesadüfi saptanan nodüller içindir. Kanser taraması, bağışıklığı baskılanmış ve bilinen kanserli hastalarda kullanılmaz.", "Fleischner 2017: for incidentally detected nodules in patients aged 35 and over. Not for lung cancer screening, immunocompromised patients or patients with known cancer.", "Fleischner 2017: für zufällig entdeckte Knoten bei Patienten ab 35 Jahren. Nicht für Krebsfrüherkennung, Immunsupprimierte oder Patienten mit bekanntem Krebs.", "Fleischner 2017: 35세 이상에서 우연히 발견된 결절용입니다. 폐암 검진, 면역저하자, 암 병력 환자에게는 적용하지 않습니다.", "Fleischner 2017：35 歳以上で偶然見つかった結節が対象です。肺がん検診、免疫不全、既知のがん患者には用いません。", "Fleischner 2017: для случайно выявленных узлов у пациентов 35 лет и старше. Не применяется при скрининге рака, иммунодефиците и известном раке."],
 ["12. ayda düşük doz BT (yıllık tarama).", "Low-dose CT at 12 months (annual screening).", "Niedrigdosis-CT nach 12 Monaten (jährliches Screening).", "12개월에 저선량 CT (연례 검진).", "12 か月後に低線量 CT（年 1 回の検診）。", "Низкодозная КТ через 12 месяцев (ежегодный скрининг)."],
 ["6. ayda düşük doz BT.", "Low-dose CT at 6 months.", "Niedrigdosis-CT nach 6 Monaten.", "6개월에 저선량 CT.", "6 か月後に低線量 CT。", "Низкодозная КТ через 6 месяцев."],
 ["3. ayda düşük doz BT. Solid bileşen 8 mm ve üstündeyse PET/BT düşünülebilir.", "Low-dose CT at 3 months. PET/CT may be considered if the solid component is 8 mm or more.", "Niedrigdosis-CT nach 3 Monaten. Bei solidem Anteil ab 8 mm kann PET/CT erwogen werden.", "3개월에 저선량 CT. 고형 성분이 8 mm 이상이면 PET/CT 고려 가능.", "3 か月後に低線量 CT。充実成分が 8 mm 以上なら PET/CT を考慮できます。", "Низкодозная КТ через 3 месяца. При солидном компоненте 8 мм и более можно рассмотреть ПЭТ/КТ."],
 ["Kontrastlı ya da kontrastsız göğüs BT; PET/BT ve/veya doku örneklemesi.", "Chest CT with or without contrast; PET/CT and/or tissue sampling.", "Thorax-CT mit oder ohne Kontrastmittel; PET/CT und/oder Gewebeentnahme.", "조영 또는 비조영 흉부 CT; PET/CT 및/또는 조직 검사.", "造影または非造影の胸部 CT、PET/CT および/または組織採取。", "КТ грудной клетки с контрастом или без; ПЭТ/КТ и/или биопсия."],
 ["Yalnızca başlangıç taraması kuralları. Yeni ya da büyüyen nodül ve 4X kategorisi için kılavuza bakın.", "Baseline screening rules only. For new or growing nodules and category 4X, see the guideline.", "Nur Regeln für das Basis-Screening. Für neue oder wachsende Knoten und Kategorie 4X siehe Leitlinie.", "기저 검진 규칙만 적용합니다. 새로 생기거나 자라는 결절과 4X 범주는 지침을 참조하십시오.", "初回検診の規則のみです。新規・増大結節や 4X はガイドラインを参照してください。", "Только правила первичного скрининга. Для новых или растущих узлов и категории 4X см. рекомендации."],
 ["Kontrastsız", "Unenhanced", "Nativ", "비조영", "単純", "Без контраста"],
 ["lipitten zengin adenomla uyumlu.", "consistent with a lipid-rich adenoma.", "vereinbar mit einem lipidreichen Adenom.", "지방 풍부 선종에 합당.", "脂肪に富む腺腫に合致。", "соответствует аденоме, богатой липидами."],
 ["Mutlak yıkanma", "Absolute washout", "Absoluter Washout", "절대 세척률", "絶対ウォッシュアウト率", "Абсолютное вымывание"],
 ["Göreli yıkanma", "Relative washout", "Relativer Washout", "상대 세척률", "相対ウォッシュアウト率", "Относительное вымывание"],
 ["≥ %60: adenomla uyumlu", "≥ 60%: consistent with adenoma", "≥ 60 %: vereinbar mit Adenom", "≥ 60%: 선종에 합당", "≥ 60%：腺腫に合致", "≥ 60 %: соответствует аденоме"],
 ["< %60", "< 60%", "< 60 %", "< 60%", "< 60%", "< 60 %"],
 ["≥ %40: adenomla uyumlu", "≥ 40%: consistent with adenoma", "≥ 40 %: vereinbar mit Adenom", "≥ 40%: 선종에 합당", "≥ 40%：腺腫に合致", "≥ 40 %: соответствует аденоме"],
 ["< %40", "< 40%", "< 40 %", "< 40%", "< 40%", "< 40 %"],
 ["0,50 üstü: PA grafide kardiyomegali lehine.", "Above 0.50: suggests cardiomegaly on a PA radiograph.", "Über 0,50: spricht auf einer p.a.-Aufnahme für Kardiomegalie.", "0.50 초과: PA 사진에서 심비대 시사.", "0.50 超：PA 像で心拡大を示唆。", "Выше 0,50: на прямой рентгенограмме указывает на кардиомегалию."],
 ["0,50 ve altı: normal sınırlarda.", "0.50 or below: within normal limits.", "0,50 oder darunter: im Normbereich.", "0.50 이하: 정상 범위.", "0.50 以下：正常範囲。", "0,50 и ниже: в пределах нормы."],
 ["AP ve yatarak çekilen grafilerde oran yüksek çıkabilir.", "On AP and supine radiographs the ratio may be overestimated.", "Bei a.p.- und Liegendaufnahmen kann der Quotient zu hoch ausfallen.", "AP 및 누운 자세 사진에서는 비율이 높게 나올 수 있습니다.", "AP 像や臥位像では比が高く出ることがあります。", "На снимках в передне-задней проекции и лёжа индекс может быть завышен."],
 ["Pencere kısayolları BT için hazırlanmıştır.", "The window shortcuts are designed for CT.", "Die Fenster-Tastenkürzel sind für CT gedacht.", "창 단축키는 CT용입니다.", "ウィンドウのショートカットは CT 用です。", "Клавиши окон предназначены для КТ."],
 ["Pencere", "Window", "Fenster", "창", "ウィンドウ", "Окно"],
 ["Çıkarma için önce iki seriyi füzyonla birleştirin: kontrastlı seri ana görüntü, kontrastsız seri kaplama olsun.", "For subtraction, first fuse the two series: the contrast series as the main image and the unenhanced series as the overlay.", "Für die Subtraktion zuerst die beiden Serien fusionieren: Kontrastserie als Hauptbild, native Serie als Überlagerung.", "감산하려면 먼저 두 시리즈를 융합하십시오: 조영 시리즈를 주 영상, 비조영 시리즈를 중첩으로.", "サブトラクションには、まず 2 つのシリーズをフュージョンしてください。造影シリーズを主画像、単純シリーズを重ね合わせにします。", "Для вычитания сначала совместите две серии: контрастную как основное изображение, бесконтрастную как наложение."],
 ["Renkli görüntüde çıkarma yapılamaz.", "Subtraction is not possible on colour images.", "Subtraktion ist bei Farbbildern nicht möglich.", "컬러 영상에서는 감산할 수 없습니다.", "カラー画像ではサブトラクションできません。", "Вычитание для цветных изображений невозможно."],
 ["Çıkarma görüntüsü hesaplanıyor", "Calculating the subtraction image", "Subtraktionsbild wird berechnet", "감산 영상 계산 중", "サブトラクション画像を計算中", "Вычисляется изображение вычитания"],
 ["Önce uzunluğu bilinen bir nesnenin üzerine aksiyel görünümde (ya da ızgara kutusunda) cetvel çizin.", "First draw a ruler over an object of known length in the axial view (or in a grid cell).", "Zeichnen Sie zuerst ein Lineal über ein Objekt bekannter Länge in der axialen Ansicht (oder in einer Rasterzelle).", "먼저 축상 보기(또는 격자 칸)에서 길이를 아는 물체 위에 자를 그리십시오.", "まず、長さの分かっている物体にアキシャル表示（またはグリッドのセル）で定規を引いてください。", "Сначала нарисуйте линейку по объекту известной длины в аксиальном виде (или в ячейке сетки)."],
 ["Bu cetvelin gerçek uzunluğu (mm):", "Real length of this ruler (mm):", "Tatsächliche Länge dieses Lineals (mm):", "이 자의 실제 길이 (mm):", "この定規の実際の長さ (mm)：", "Истинная длина этой линейки (мм):"],
 ["Kalibrasyon yapıldı", "Calibration done", "Kalibrierung durchgeführt", "보정 완료", "較正しました", "Калибровка выполнена"],
 ["piksel", "pixel", "Pixel", "픽셀", "ピクセル", "пиксель"],
 ["Anahtar görüntü eklendi", "Key image added", "Schlüsselbild hinzugefügt", "주요 영상 추가됨", "キー画像を追加しました", "Ключевое изображение добавлено"],
 ["Anahtar görüntüler", "Key images", "Schlüsselbilder", "주요 영상", "キー画像", "Ключевые изображения"],
 ["PNG olarak indir", "Download as PNG", "Als PNG herunterladen", "PNG로 다운로드", "PNG でダウンロード", "Скачать в PNG"],
 ["İlk omurun adı (örneğin L5, T12, C2):", "Name of the first vertebra (for example L5, T12, C2):", "Name des ersten Wirbels (zum Beispiel L5, T12, C2):", "첫 척추 이름 (예: L5, T12, C2):", "最初の椎体の名前（例：L5、T12、C2）：", "Название первого позвонка (например L5, T12, C2):"],
 ["Geçersiz omur adı. C1-C7, T1-T12, L1-L5 ya da S1 yazın.", "Invalid vertebra name. Type C1–C7, T1–T12, L1–L5 or S1.", "Ungültiger Wirbelname. C1–C7, T1–T12, L1–L5 oder S1 eingeben.", "잘못된 척추 이름입니다. C1–C7, T1–T12, L1–L5 또는 S1을 입력하십시오.", "無効な椎体名です。C1～C7、T1～T12、L1～L5、S1 のいずれかを入力してください。", "Неверное название позвонка. Введите C1–C7, T1–T12, L1–L5 или S1."],
 ["Omur sırası bitti. Yeni bir sıraya başlamak için etiketleri silin.", "End of the vertebral sequence. Delete the labels to start a new sequence.", "Ende der Wirbelfolge. Löschen Sie die Beschriftungen, um eine neue Folge zu beginnen.", "척추 순서의 끝입니다. 새로 시작하려면 라벨을 삭제하십시오.", "椎体の並びの終わりです。新しく始めるにはラベルを削除してください。", "Последовательность позвонков закончилась. Удалите метки, чтобы начать заново."],
 ["Omur", "Vertebra", "Wirbel", "척추뼈", "椎体", "Позвонок"],
 ["Karşılaştırmak için aynı hastanın başka bir tetkikini de yükleyin.", "To compare, also load another study of the same patient.", "Laden Sie zum Vergleich eine weitere Untersuchung desselben Patienten.", "비교하려면 같은 환자의 다른 검사도 불러오십시오.", "比較するには、同じ患者の別の検査も読み込んでください。", "Для сравнения загрузите ещё одно исследование того же пациента."],
 ["Tetkikler yan yana açıldı. Referans çerçeveleri farklı: iki kutuda aynı anatomik kesite gelip Diğer menüsünden Konumları eşle seçin.", "The studies are open side by side. Their frames of reference differ: bring both cells to the same anatomical level, then choose Match positions from the More menu.", "Die Untersuchungen sind nebeneinander geöffnet. Die Bezugssysteme unterscheiden sich: Stellen Sie beide Zellen auf dieselbe anatomische Höhe und wählen Sie dann im Menü Weitere „Positionen abgleichen“.", "검사가 나란히 열렸습니다. 기준 좌표계가 다릅니다: 두 칸을 같은 해부학적 높이로 맞춘 뒤 더 보기 메뉴에서 위치 맞추기를 선택하십시오.", "検査を並べて開きました。基準座標系が異なります。2 つのセルを同じ解剖学的位置に合わせ、その他メニューから位置を合わせるを選んでください。", "Исследования открыты рядом. Системы координат различаются: выведите обе ячейки на один анатомический уровень и выберите «Совместить положения» в меню «Ещё»."],
 ["Tetkikler yan yana açıldı. Kesitler konuma göre birlikte kayar.", "The studies are open side by side. The slices scroll together by position.", "Die Untersuchungen sind nebeneinander geöffnet. Die Schichten laufen positionsgleich mit.", "검사가 나란히 열렸습니다. 단면이 위치에 따라 함께 움직입니다.", "検査を並べて開きました。断面は位置に合わせて一緒に動きます。", "Исследования открыты рядом. Срезы прокручиваются синхронно по положению."],
 ["Önce Önceki tetkikle karşılaştır seçeneğiyle iki tetkiki yan yana açın.", "First open two studies side by side with Compare with prior study.", "Öffnen Sie zuerst mit „Mit Voruntersuchung vergleichen“ zwei Untersuchungen nebeneinander.", "먼저 이전 검사와 비교로 두 검사를 나란히 여십시오.", "まず「前回検査と比較」で 2 つの検査を並べて開いてください。", "Сначала откройте два исследования рядом через «Сравнить с предыдущим исследованием»."],
 ["Bu serilerde konum bilgisi yok, eşleme yapılamaz.", "These series have no position information, so they cannot be matched.", "Diese Serien haben keine Positionsangaben; ein Abgleich ist nicht möglich.", "이 시리즈에는 위치 정보가 없어 맞출 수 없습니다.", "これらのシリーズには位置情報がないため、合わせられません。", "В этих сериях нет данных о положении, совмещение невозможно."],
 ["Konumlar eşlendi", "Positions matched", "Positionen abgeglichen", "위치를 맞췄습니다", "位置を合わせました", "Положения совмещены"],
 ["Bu seride RECIST ölçümü yok.", "There is no RECIST measurement in this series.", "In dieser Serie gibt es keine RECIST-Messung.", "이 시리즈에는 RECIST 측정이 없습니다.", "このシリーズには RECIST 計測がありません。", "В этой серии нет измерений RECIST."],
 ["Bu seride elips ölçümü yok.", "There is no ellipse measurement in this series.", "In dieser Serie gibt es keine Ellipsenmessung.", "이 시리즈에는 타원 측정이 없습니다.", "このシリーズには楕円計測がありません。", "В этой серии нет измерений эллипсом."],
 ["Önce kalbi ve toraksı iki cetvelle ölçün.", "First measure the heart and the thorax with two rulers.", "Messen Sie zuerst Herz und Thorax mit zwei Linealen.", "먼저 두 자로 심장과 흉곽을 측정하십시오.", "まず 2 本の定規で心臓と胸郭を測ってください。", "Сначала измерьте сердце и грудную клетку двумя линейками."],
 ["Dışa aktarılacak görüntü serisi yok. RT yapı, plan ve doz dosyaları bu aktarıma dahil değildir.", "There is no image series to export. RT structure, plan and dose files are not included in this export.", "Es gibt keine Bildserie zum Exportieren. RT-Struktur-, Plan- und Dosisdateien sind in diesem Export nicht enthalten.", "내보낼 영상 시리즈가 없습니다. RT 구조, 계획, 선량 파일은 이 내보내기에 포함되지 않습니다.", "エクスポートする画像シリーズがありません。RT 構造、プラン、線量のファイルはこのエクスポートに含まれません。", "Нет серий изображений для экспорта. Файлы RT-структур, планов и доз в этот экспорт не входят."],
 ["Anonim DICOM hazırlanıyor", "Preparing anonymised DICOM", "Anonymisiertes DICOM wird vorbereitet", "익명화 DICOM 준비 중", "匿名化 DICOM を準備中", "Подготовка анонимного DICOM"],
 ["Anonim DICOM indirildi", "Anonymised DICOM downloaded", "Anonymisiertes DICOM heruntergeladen", "익명화 DICOM 다운로드됨", "匿名化 DICOM をダウンロードしました", "Анонимный DICOM скачан"],
 ["RT yapı, plan ve doz dosyaları bu aktarıma dahil değildir.", "RT structure, plan and dose files are not included in this export.", "RT-Struktur-, Plan- und Dosisdateien sind in diesem Export nicht enthalten.", "RT 구조, 계획, 선량 파일은 이 내보내기에 포함되지 않습니다.", "RT 構造、プラン、線量のファイルはこのエクスポートに含まれません。", "Файлы RT-структур, планов и доз в этот экспорт не входят."],
 ["Henüz anahtar görüntü yok.", "There are no key images yet.", "Noch keine Schlüsselbilder.", "아직 주요 영상이 없습니다.", "キー画像はまだありません。", "Ключевых изображений пока нет."],
 ["dosya", "files", "Dateien", "파일", "ファイル", "файлов"],
 ["Büyüteç", "Magnifier", "Lupe", "돋보기", "ルーペ", "Лупа"],
 ["Eğik", "Oblique", "Schräg", "사선", "斜位", "Наклон"],
 ["Not", "Note", "Notiz", "메모", "メモ", "Заметка"],
 ["Hacim", "Volume", "Volumen", "체적", "体積", "Объём"],
 ["PET eşiği", "PET threshold", "PET-Schwelle", "PET 임계값", "PET しきい値", "Порог ПЭТ"],
 ["Hacim toleransı ±", "Volume tolerance ±", "Volumentoleranz ±", "체적 허용 범위 ±", "体積の許容幅 ±", "Допуск объёма ±"],
 ["oto", "auto", "auto", "자동", "自動", "авто"],
 ["Sola döndür", "Rotate left", "Nach links drehen", "왼쪽으로 회전", "左に回転", "Повернуть влево"],
 ["Sağa döndür", "Rotate right", "Nach rechts drehen", "오른쪽으로 회전", "右に回転", "Повернуть вправо"],
 ["Yatay aynala", "Flip horizontally", "Horizontal spiegeln", "좌우 반전", "左右反転", "Отразить по горизонтали"],
 ["Dikey aynala", "Flip vertically", "Vertikal spiegeln", "상하 반전", "上下反転", "Отразить по вертикали"],
 ["Sola döndür (90°)", "Rotate left (90°)", "Nach links drehen (90°)", "왼쪽으로 회전 (90°)", "左に回転 (90°)", "Повернуть влево (90°)"],
 ["Sağa döndür (90°)", "Rotate right (90°)", "Nach rechts drehen (90°)", "오른쪽으로 회전 (90°)", "右に回転 (90°)", "Повернуть вправо (90°)"],
 ["Ölçüm ve çizim aracı", "Measurement and drawing tool", "Mess- und Zeichenwerkzeug", "측정 및 그리기 도구", "計測・描画ツール", "Инструмент измерения и рисования"],
 ["Yakınlaştırmayı, döndürmeyi, aynalamayı ve eğik açıyı sıfırlar (0)", "Resets zoom, rotation, flipping and the oblique angle (0)", "Setzt Zoom, Drehung, Spiegelung und Schrägwinkel zurück (0)", "확대, 회전, 반전 및 사선 각도를 초기화합니다 (0)", "拡大、回転、反転、斜位角をリセットします (0)", "Сбрасывает масштаб, поворот, отражение и угол наклона (0)"],
 ["Açının ikinci kolu için üçüncü noktaya tıklayın.", "Click a third point for the second arm of the angle.", "Klicken Sie für den zweiten Schenkel des Winkels auf einen dritten Punkt.", "각도의 두 번째 변을 위해 세 번째 점을 클릭하십시오.", "角度の 2 本目の辺のために 3 点目をクリックしてください。", "Щёлкните третью точку для второй стороны угла."],
 ["İkinci çizgiyi çizin (örneğin alttaki omurun üst ya da alt yüzeyi).", "Draw the second line (for example the upper or lower endplate of the lower vertebra).", "Zeichnen Sie die zweite Linie (zum Beispiel die Deck- oder Grundplatte des unteren Wirbels).", "두 번째 선을 그리십시오 (예: 아래 척추의 위 또는 아래 종판).", "2 本目の線を描いてください（例：下位椎体の上面または下面）。", "Нарисуйте вторую линию (например, верхнюю или нижнюю замыкательную пластинку нижнего позвонка)."],
 ["Uzun eksen kaydedildi. Kısa ekseni çizmek için lezyonun üzerinden dik yönde sürükleyin.", "Long axis saved. To draw the short axis, drag across the lesion perpendicularly.", "Lange Achse gespeichert. Ziehen Sie für die kurze Achse senkrecht über die Läsion.", "장축이 저장되었습니다. 단축을 그리려면 병변을 가로질러 수직으로 드래그하십시오.", "長径を保存しました。短径を描くには病変を垂直方向にドラッグしてください。", "Длинная ось сохранена. Для короткой оси проведите через очаг перпендикулярно."],
 ["Not yazın (boş bırakılabilir):", "Type a note (may be left empty):", "Notiz eingeben (kann leer bleiben):", "메모를 입력하십시오 (비워 둘 수 있음):", "メモを入力してください（空欄可）：", "Введите заметку (можно оставить пустой):"],
 ["Eğik kesitte bu araç kullanılamaz. Aksiyel görünümü kullanın ya da Sıfırla ile düz kesite dönün.", "This tool cannot be used on an oblique slice. Use the axial view or return to a straight slice with Reset.", "Dieses Werkzeug ist in einer Schrägschicht nicht verfügbar. Verwenden Sie die axiale Ansicht oder kehren Sie mit Zurücksetzen zur geraden Schicht zurück.", "사선 단면에서는 이 도구를 사용할 수 없습니다. 축상 보기를 사용하거나 초기화로 직선 단면으로 돌아가십시오.", "斜位断面ではこのツールは使えません。アキシャル表示を使うか、リセットで通常断面に戻してください。", "Этот инструмент недоступен на наклонном срезе. Используйте аксиальный вид или вернитесь к прямому срезу кнопкой «Сбросить»."],
 ["Eğik açıyı aksiyel görünümde sürükleyerek ayarlayın.", "Set the oblique angle by dragging in the axial view.", "Stellen Sie den Schrägwinkel durch Ziehen in der axialen Ansicht ein.", "축상 보기에서 드래그하여 사선 각도를 설정하십시오.", "アキシャル表示でドラッグして斜位角を設定してください。", "Задайте угол наклона перетаскиванием в аксиальном виде."],
 ["Hacim aracı renkli görüntüde çalışmaz.", "The volume tool does not work on colour images.", "Das Volumenwerkzeug funktioniert nicht bei Farbbildern.", "체적 도구는 컬러 영상에서 작동하지 않습니다.", "体積ツールはカラー画像では使えません。", "Инструмент объёма не работает с цветными изображениями."],
 ["Tıklanan nokta görüntü dışında.", "The clicked point is outside the image.", "Der angeklickte Punkt liegt außerhalb des Bildes.", "클릭한 점이 영상 밖에 있습니다.", "クリックした点は画像の外です。", "Выбранная точка находится вне изображения."],
 ["Tıklanan noktanın değeri eşik dışında. Lezyonun içine tıklayın.", "The value at the clicked point is outside the threshold. Click inside the lesion.", "Der Wert am angeklickten Punkt liegt außerhalb der Schwelle. Klicken Sie in die Läsion.", "클릭한 점의 값이 임계값 밖에 있습니다. 병변 안쪽을 클릭하십시오.", "クリックした点の値がしきい値の範囲外です。病変の内側をクリックしてください。", "Значение в выбранной точке вне порога. Щёлкните внутри очага."],
 ["Uyarı: bölge 80 mm sınırına ulaştı, çevre dokuya taşmış olabilir. Eşiği değiştirip tekrar deneyin.", "Warning: the region reached the 80 mm limit and may have spread into surrounding tissue. Change the threshold and try again.", "Warnung: Die Region hat die 80-mm-Grenze erreicht und kann in das umgebende Gewebe ausgelaufen sein. Ändern Sie die Schwelle und versuchen Sie es erneut.", "경고: 영역이 80 mm 한계에 도달하여 주변 조직으로 번졌을 수 있습니다. 임계값을 바꾸어 다시 시도하십시오.", "警告：領域が 80 mm の上限に達し、周囲組織に広がった可能性があります。しきい値を変えて再試行してください。", "Внимание: область достигла предела 80 мм и могла распространиться на окружающие ткани. Измените порог и повторите."],
 ["eşik", "threshold", "Schwelle", "임계값", "しきい値", "порог"],
 ["aralık", "range", "Bereich", "범위", "範囲", "диапазон"],
 ["Lezyon takibi (RECIST 1.1)", "Lesion follow-up (RECIST 1.1)", "Läsionsverlauf (RECIST 1.1)", "병변 추적 (RECIST 1.1)", "病変の経過観察 (RECIST 1.1)", "Наблюдение очагов (RECIST 1.1)"],
 ["Tetkik", "Study", "Untersuchung", "검사", "検査", "Исследование"],
 ["Lezyon", "Lesions", "Läsionen", "병변", "病変", "Очаги"],
 ["Uzun çap toplamı", "Sum of longest diameters", "Summe der längsten Durchmesser", "최장경 합계", "最長径の和", "Сумма наибольших диаметров"],
 ["Başlangıca göre", "From baseline", "Ggü. Ausgangswert", "기준 대비", "ベースライン比", "От исходного"],
 ["En düşüğe göre", "From nadir", "Ggü. Nadir", "최저치 대비", "最小値比", "От надира"],
 ["Başlangıç", "Baseline", "Ausgangswert", "기준", "ベースライン", "Исходное"],
 ["Tam yanıt (CR)", "Complete response (CR)", "Komplette Remission (CR)", "완전 반응 (CR)", "完全奏効 (CR)", "Полный ответ (CR)"],
 ["Progresyon (PD)", "Progressive disease (PD)", "Progression (PD)", "진행 (PD)", "進行 (PD)", "Прогрессирование (PD)"],
 ["Kısmi yanıt (PR)", "Partial response (PR)", "Partielle Remission (PR)", "부분 반응 (PR)", "部分奏効 (PR)", "Частичный ответ (PR)"],
 ["Stabil (SD)", "Stable disease (SD)", "Stabile Erkrankung (SD)", "안정 (SD)", "安定 (SD)", "Стабилизация (SD)"],
 ["Hedef lezyonların uzun çapları toplanır. Kısmi yanıt: başlangıca göre en az %30 azalma. Progresyon: en düşük toplama göre en az %20 ve en az 5 mm artış. Lenf nodlarında kısa eksen kullanılmalıdır. Karar için kılavuzu esas alın.", "The longest diameters of the target lesions are summed. Partial response: at least 30% decrease from baseline. Progression: at least 20% and at least 5 mm increase from the smallest sum. For lymph nodes the short axis should be used. Follow the guideline for decisions.", "Die längsten Durchmesser der Zielläsionen werden addiert. Partielle Remission: mindestens 30 % Abnahme gegenüber dem Ausgangswert. Progression: mindestens 20 % und mindestens 5 mm Zunahme gegenüber der kleinsten Summe. Bei Lymphknoten ist die kurze Achse zu verwenden. Für Entscheidungen gilt die Leitlinie.", "표적 병변의 최장경을 합산합니다. 부분 반응: 기준 대비 30% 이상 감소. 진행: 최저 합계 대비 20% 이상 및 5 mm 이상 증가. 림프절은 단축을 사용해야 합니다. 판정은 지침을 따르십시오.", "標的病変の最長径を合計します。部分奏効：ベースラインから 30% 以上の減少。進行：最小の合計から 20% 以上かつ 5 mm 以上の増加。リンパ節では短径を用います。判定はガイドラインに従ってください。", "Суммируются наибольшие диаметры целевых очагов. Частичный ответ: уменьшение не менее чем на 30 % от исходного. Прогрессирование: увеличение не менее чем на 20 % и не менее чем на 5 мм от наименьшей суммы. Для лимфоузлов используется короткая ось. Решения принимайте по рекомендациям."],
 ["Hacim aracı PET'te SUVmaks'ın bu yüzdesinin üstündeki bağlantılı bölgeyi alır", "The volume tool takes the connected region above this percentage of SUVmax in PET", "Das Volumenwerkzeug nimmt in PET die zusammenhängende Region oberhalb dieses Prozentsatzes des SUVmax", "체적 도구는 PET에서 SUVmax의 이 백분율 이상인 연결 영역을 선택합니다", "体積ツールは PET で SUVmax のこの割合を超える連結領域を取ります", "Инструмент объёма в ПЭТ берёт связную область выше этого процента от SUVmax"],
 ["Hacim aracı BT ve MR'de tıklanan noktanın değeri ± bu kadar aralıktaki bağlantılı bölgeyi alır. Boşsa pencere genişliğinin %10'u", "In CT and MR the volume tool takes the connected region within ± this range of the clicked value. If empty, 10% of the window width", "In CT und MR nimmt das Volumenwerkzeug die zusammenhängende Region innerhalb ± dieses Bereichs um den angeklickten Wert. Leer: 10 % der Fensterbreite", "CT와 MR에서 체적 도구는 클릭한 값의 ± 이 범위 안의 연결 영역을 선택합니다. 비어 있으면 창 너비의 10%", "CT と MR では、クリックした値の ± この範囲内の連結領域を取ります。空欄ならウィンドウ幅の 10%", "В КТ и МРТ инструмент объёма берёт связную область в пределах ± этого диапазона от выбранного значения. Если пусто — 10 % ширины окна"],
 ["Büyüteç (B): basılı tutup gezdirin, altındaki bölge 3 kat büyütülmüş gösterilir", "Magnifier (B): hold and move; the area underneath is shown magnified 3 times", "Lupe (B): gedrückt halten und bewegen; der Bereich darunter wird dreifach vergrößert", "돋보기(B): 누른 채 움직이면 아래 영역이 3배 확대되어 표시됩니다", "ルーペ（B）：押したまま動かすと、下の領域が 3 倍に拡大表示されます", "Лупа (B): удерживайте и перемещайте; область под ней показывается увеличенной в 3 раза"],
 ["Eğik kesit (O): aksiyel görünümde sürükleyerek koronal ve sagittal kesit düzlemlerini döndürür. Sıfırla düz kesite döndürür", "Oblique slice (O): drag in the axial view to rotate the coronal and sagittal slice planes. Reset returns to straight slices", "Schrägschicht (O): Ziehen in der axialen Ansicht dreht die koronale und sagittale Schichtebene. Zurücksetzen stellt gerade Schichten wieder her", "사선 단면(O): 축상 보기에서 드래그하면 관상 및 시상 단면이 회전합니다. 초기화로 직선 단면으로 돌아갑니다", "斜位断面（O）：アキシャル表示でドラッグするとコロナル・サジタル断面が回転します。リセットで通常断面に戻ります", "Наклонный срез (O): перетаскивание в аксиальном виде поворачивает корональную и сагиттальную плоскости. «Сбросить» возвращает прямые срезы"],
 ["Açı (Q): bir kolu sürükleyerek çizin (köşe ikinci noktadır), sonra üçüncü noktaya tıklayın", "Angle (Q): drag to draw one arm (the vertex is the second point), then click a third point", "Winkel (Q): einen Schenkel durch Ziehen zeichnen (Scheitel ist der zweite Punkt), dann einen dritten Punkt anklicken", "각도(Q): 드래그하여 한 변을 그리고(꼭짓점은 두 번째 점), 세 번째 점을 클릭하십시오", "角度（Q）：ドラッグで一辺を描き（頂点は 2 点目）、次に 3 点目をクリックします", "Угол (Q): перетаскиванием нарисуйте одну сторону (вершина — вторая точка), затем щёлкните третью точку"],
 ["Cobb açısı (J): iki çizgi çizin, örneğin iki omurun uç plakaları. Aradaki açı yazılır", "Cobb angle (J): draw two lines, for example the endplates of two vertebrae. The angle between them is shown", "Cobb-Winkel (J): zwei Linien zeichnen, zum Beispiel die Endplatten zweier Wirbel. Der Winkel dazwischen wird angezeigt", "Cobb 각(J): 두 선을 그리십시오(예: 두 척추의 종판). 그 사이의 각도가 표시됩니다", "Cobb 角（J）：2 本の線を描きます（例：2 つの椎体の終板）。その間の角度が表示されます", "Угол Кобба (J): нарисуйте две линии, например замыкательные пластинки двух позвонков. Показывается угол между ними"],
 ["RECIST (L): lezyonun uzun eksenini sürükleyin, sonra kısa ekseni çizin (kendiliğinden dik olur). Lezyon takibi tablosu Ölçümler listesindedir", "RECIST (L): drag the long axis of the lesion, then draw the short axis (it is made perpendicular automatically). The lesion follow-up table is in the Measurements list", "RECIST (L): lange Achse der Läsion ziehen, dann die kurze Achse zeichnen (wird automatisch senkrecht). Die Verlaufstabelle steht in der Messliste", "RECIST(L): 병변의 장축을 드래그한 뒤 단축을 그리십시오(자동으로 수직이 됨). 병변 추적 표는 측정 목록에 있습니다", "RECIST（L）：病変の長径をドラッグし、次に短径を描きます（自動的に垂直）。経過観察表は計測一覧にあります", "RECIST (L): проведите длинную ось очага, затем короткую (она автоматически перпендикулярна). Таблица наблюдения — в списке измерений"],
 ["Not (T): oku sürükleyerek çizin (ok ucu başlangıç noktasıdır), sonra notu yazın", "Note (T): drag to draw the arrow (the tip is the starting point), then type the note", "Notiz (T): Pfeil durch Ziehen zeichnen (die Spitze ist der Startpunkt), dann die Notiz eingeben", "메모(T): 드래그하여 화살표를 그리고(화살촉이 시작점), 메모를 입력하십시오", "メモ（T）：ドラッグで矢印を描き（先端が開始点）、メモを入力します", "Заметка (T): перетаскиванием нарисуйте стрелку (острие — начальная точка), затем введите текст"],
 ["Hacim (H): lezyona tıklayın. Benzer değerdeki bağlantılı bölge 3B olarak bulunur, hacmi hesaplanır ve RT yapısı olarak eklenir. PET'te SUVmaks'ın %40'ı kullanılır (Ayarlar)", "Volume (H): click a lesion. The connected region of similar values is found in 3D, its volume is calculated and it is added as an RT structure. In PET 40% of SUVmax is used (Settings)", "Volumen (H): auf eine Läsion klicken. Die zusammenhängende Region ähnlicher Werte wird in 3D gefunden, ihr Volumen berechnet und als RT-Struktur hinzugefügt. In PET werden 40 % des SUVmax verwendet (Einstellungen)", "체적(H): 병변을 클릭하십시오. 비슷한 값의 연결 영역을 3D로 찾아 체적을 계산하고 RT 구조로 추가합니다. PET에서는 SUVmax의 40%를 사용합니다(설정)", "体積（H）：病変をクリックします。似た値の連結領域を 3D で求め、体積を計算して RT 構造として追加します。PET では SUVmax の 40% を使います（設定）", "Объём (H): щёлкните по очагу. Связная область сходных значений находится в 3D, её объём рассчитывается и добавляется как RT-структура. В ПЭТ используется 40 % от SUVmax (Настройки)"],
 ["Silgi (X): tıkladığınız ya da üzerinden geçtiğiniz işareti, cetveli, elipsi, küreyi ya da kalem konturunu siler. Çizimlerin yanındaki × da siler", "Eraser (X): deletes the marker, ruler, ellipse, sphere or pen contour you click or drag over. The × next to a drawing also deletes it", "Radierer (X): löscht die Markierung, das Lineal, die Ellipse, die Kugel oder die Stiftkontur, die Sie anklicken oder überstreichen. Auch das × neben einer Zeichnung löscht sie", "지우개(X): 클릭하거나 드래그로 지나간 마커, 자, 타원, 구 또는 펜 윤곽을 삭제합니다. 그림 옆의 ×로도 삭제할 수 있습니다", "消しゴム（X）：クリックまたはドラッグでなぞったマーカー、定規、楕円、球、ペンの輪郭を削除します。図形の横の × でも削除できます", "Ластик (X): удаляет метку, линейку, эллипс, сферу или контур карандаша, по которым вы щёлкнули или провели. Удалить рисунок можно и значком × рядом с ним"],
 ["Seri 3 kesit görünümünde açıldı. Şimdi çizebilirsiniz.", "The series was opened in the 3-plane view. You can draw now.", "Die Serie wurde in der 3-Ebenen-Ansicht geöffnet. Sie können jetzt zeichnen.", "시리즈를 3단면 보기로 열었습니다. 이제 그릴 수 있습니다.", "シリーズを 3 断面表示で開きました。描画できます。", "Серия открыта в режиме трёх плоскостей. Теперь можно рисовать."],
 ["Kısayol: D", "Shortcut: D", "Tastenkürzel: D", "단축키: D", "ショートカット: D", "Горячая клавиша: D"],
 ["Adları gizle", "Hide names", "Namen ausblenden", "이름 숨기기", "氏名を隠す", "Скрыть имена"],
 ["Adları göster", "Show names", "Namen anzeigen", "이름 표시", "氏名を表示", "Показать имена"],
 ["Rapor", "Report", "Bericht", "보고서", "レポート", "Отчёт"],
 ["MTV eşiği", "MTV threshold", "MTV-Schwelle", "MTV 임계값", "MTV閾値", "Порог MTV"],
 ["%40 SUVmaks", "40% SUVmax", "40 % SUVmax", "SUVmax 40%", "SUVmax 40%", "40% SUVmax"],
 ["%50 SUVmaks", "50% SUVmax", "50 % SUVmax", "SUVmax 50%", "SUVmax 50%", "50% SUVmax"],
 ["SUV 2,5", "SUV 2.5", "SUV 2,5", "SUV 2.5", "SUV 2.5", "SUV 2,5"],
 ["Kontur çizimi", "Contouring", "Konturierung", "윤곽 그리기", "輪郭描画", "Оконтуривание"],
 ["Yapı adı", "Structure name", "Strukturname", "구조 이름", "ストラクチャ名", "Имя структуры"],
 ["Yeni yapı", "New structure", "Neue Struktur", "새 구조", "新規ストラクチャ", "Новая структура"],
 ["Ara kesitleri doldur", "Interpolate slices", "Schichten interpolieren", "슬라이스 보간", "スライスを補間", "Интерполировать срезы"],
 ["Kesitteki konturu sil", "Delete on slice", "Auf Schicht löschen", "이 슬라이스에서 삭제", "このスライスで削除", "Удалить на срезе"],
 ["Geri al", "Undo", "Rückgängig", "실행 취소", "元に戻す", "Отменить"],
 ["Yapıyı sil", "Delete structure", "Struktur löschen", "구조 삭제", "ストラクチャを削除", "Удалить структуру"],
 ["Kalem aracıyla (D) aksiyel kesitte kapalı bir çizgi çizin. Çizim seçili yapıya eklenir. Birkaç kesitte çizdikten sonra Ara kesitleri doldur düğmesine basın.", "Draw a closed outline on an axial slice with the Pen tool (D). The drawing is added to the selected structure. After drawing on several slices, press Interpolate slices.", "Zeichnen Sie mit dem Stift (D) eine geschlossene Kontur auf einer axialen Schicht. Die Zeichnung wird der gewählten Struktur hinzugefügt. Nach Zeichnungen auf mehreren Schichten auf Schichten interpolieren drücken.", "펜 도구(D)로 축상 슬라이스에 닫힌 윤곽을 그리세요. 그림은 선택한 구조에 추가됩니다. 여러 슬라이스에 그린 뒤 슬라이스 보간을 누르세요.", "ペンツール(D)でアキシャルスライスに閉じた輪郭を描きます。描画は選択中のストラクチャに追加されます。複数のスライスに描いたら「スライスを補間」を押してください。", "Нарисуйте карандашом (D) замкнутый контур на аксиальном срезе. Рисунок добавляется к выбранной структуре. Нарисовав на нескольких срезах, нажмите «Интерполировать срезы»."],
 ["Plan", "Plan", "Plan", "계획", "プラン", "План"],
 ["Alanları göster", "Show beams", "Felder anzeigen", "빔 표시", "ビームを表示", "Показать поля"],
 ["Karşılaştır", "Compare", "Vergleichen", "비교", "比較", "Сравнить"],
 ["Fark haritası (A−B)", "Difference map (A−B)", "Differenzkarte (A−B)", "차이 지도 (A−B)", "差分マップ (A−B)", "Карта разности (A−B)"],
 ["Doz kısıtları", "Dose constraints", "Dosisvorgaben", "선량 제한", "線量制約", "Дозовые ограничения"],
 ["Yapı adına göre otomatik eşleşir. Varsayılanlar QUANTEC ve yaygın konvansiyonel fraksiyonlama kılavuz değerleridir. Kendi kurumunuzun protokolüyle karşılaştırın.", "Matched automatically by structure name. The defaults are QUANTEC and common conventional fractionation guideline values. Compare them with your own institution's protocol.", "Automatische Zuordnung über den Strukturnamen. Die Standardwerte sind QUANTEC- und gängige Richtwerte für konventionelle Fraktionierung. Gleichen Sie sie mit dem Protokoll Ihrer Einrichtung ab.", "구조 이름으로 자동 매칭됩니다. 기본값은 QUANTEC 및 일반적인 통상 분할 조사 지침 값입니다. 소속 기관의 프로토콜과 비교하세요.", "ストラクチャ名で自動的に照合します。既定値はQUANTECおよび一般的な通常分割照射の指針値です。所属施設のプロトコルと照合してください。", "Сопоставление выполняется автоматически по имени структуры. Значения по умолчанию соответствуют QUANTEC и распространённым рекомендациям для стандартного фракционирования. Сверьте их с протоколом вашего учреждения."],
 ["Ölçüt", "Metric", "Kenngröße", "지표", "指標", "Показатель"],
 ["Koşul", "Condition", "Bedingung", "조건", "条件", "Условие"],
 ["Sınır", "Limit", "Grenzwert", "한계", "限度", "Предел"],
 ["Birim", "Unit", "Einheit", "단위", "単位", "Единица"],
 ["D (% hacim)", "D (% volume)", "D (% Volumen)", "D (% 체적)", "D (% 体積)", "D (% объёма)"],
 ["D (cm³)", "D (cm³)", "D (cm³)", "D (cm³)", "D (cm³)", "D (см³)"],
 ["V (Gy)", "V (Gy)", "V (Gy)", "V (Gy)", "V (Gy)", "V (Гр)"],
 ["V (% reçete)", "V (% prescription)", "V (% Verschreibung)", "V (% 처방)", "V (% 処方)", "V (% предписания)"],
 ["% reçete", "% prescription", "% Verschreibung", "% 처방", "% 処方", "% предписания"],
 ["reçete", "prescription", "Verschreibung", "처방", "処方", "предписания"],
 ["Kısıt ekle", "Add constraint", "Vorgabe hinzufügen", "제한 추가", "制約を追加", "Добавить ограничение"],
 ["Varsayılan kısıtlar", "Default constraints", "Standardvorgaben", "기본 제한", "既定の制約", "Ограничения по умолчанию"],
 ["Çizilen yapılar", "Drawn structures", "Gezeichnete Strukturen", "그린 구조", "描画したストラクチャ", "Нарисованные структуры"],
 ["Kalemle çizilen konturlar bu yapıya eklenir", "Contours drawn with the pen are added to this structure", "Mit dem Stift gezeichnete Konturen werden dieser Struktur hinzugefügt", "펜으로 그린 윤곽이 이 구조에 추가됩니다", "ペンで描いた輪郭はこのストラクチャに追加されます", "Контуры, нарисованные карандашом, добавляются к этой структуре"],
 ["Değer", "Value", "Wert", "값", "値", "Значение"],
 ["Sonuç", "Result", "Ergebnis", "결과", "結果", "Результат"],
 ["Değer (A)", "Value (A)", "Wert (A)", "값 (A)", "値 (A)", "Значение (A)"],
 ["Sonuç (A)", "Result (A)", "Ergebnis (A)", "결과 (A)", "結果 (A)", "Результат (A)"],
 ["Değer (B)", "Value (B)", "Wert (B)", "값 (B)", "値 (B)", "Значение (B)"],
 ["Sonuç (B)", "Result (B)", "Ergebnis (B)", "결과 (B)", "結果 (B)", "Результат (B)"],
 ["Kısıt", "Constraint", "Vorgabe", "제한", "制約", "Ограничение"],
 ["Uygun", "Pass", "Erfüllt", "통과", "適合", "Соответствует"],
 ["Aşıldı", "Exceeded", "Überschritten", "초과", "超過", "Превышено"],
 ["Kısıtı sil", "Delete constraint", "Vorgabe löschen", "제한 삭제", "制約を削除", "Удалить ограничение"],
 ["Yapı adlarıyla eşleşen kısıt yok. Aşağıdan kısıt ekleyin.", "No constraint matches the structure names. Add one below.", "Keine Vorgabe passt zu den Strukturnamen. Fügen Sie unten eine hinzu.", "구조 이름과 일치하는 제한이 없습니다. 아래에서 추가하세요.", "ストラクチャ名に一致する制約がありません。下で追加してください。", "Нет ограничений, совпадающих с именами структур. Добавьте ниже."],
 ["referans doz gerekli", "reference dose required", "Referenzdosis erforderlich", "기준 선량 필요", "基準線量が必要", "нужна опорная доза"],
 ["RT plan (RTPLAN) dosyası yüklenmedi.", "No RT plan (RTPLAN) file loaded.", "Keine RT-Plan-Datei (RTPLAN) geladen.", "RT 계획(RTPLAN) 파일이 없습니다.", "RTプラン(RTPLAN)ファイルは読み込まれていません。", "Файл RT-плана (RTPLAN) не загружен."],
 ["Reçete", "Prescription", "Verschreibung", "처방", "処方", "Предписание"],
 ["Fraksiyon", "Fractions", "Fraktionen", "분할 횟수", "分割回数", "Фракции"],
 ["Pozisyon", "Position", "Lagerung", "자세", "体位", "Положение"],
 ["Alan", "Beam", "Feld", "빔", "ビーム", "Поле"],
 ["Tür", "Type", "Art", "유형", "種類", "Тип"],
 ["Enerji", "Energy", "Energie", "에너지", "エネルギー", "Энергия"],
 ["Gantri", "Gantry", "Gantry", "갠트리", "ガントリ", "Гантри"],
 ["Kolimatör", "Collimator", "Kollimator", "콜리메이터", "コリメータ", "Коллиматор"],
 ["Masa", "Couch", "Tisch", "테이블", "寝台", "Стол"],
 ["Doğum", "Born", "Geb.", "생년월일", "生年月日", "Дата рожд."],
 ["Çekim", "Study", "Aufnahme", "촬영일", "撮影日", "Исследование"],
 ["Konum", "Position", "Position", "위치", "位置", "Положение"],
 ["Tanı amaçlı değildir.", "Not for diagnostic use.", "Nicht für diagnostische Zwecke.", "진단용이 아닙니다.", "診断目的ではありません。", "Не для диагностики."],
 ["Doz farkı", "Dose difference", "Dosisdifferenz", "선량 차이", "線量差", "Разность доз"],
 ["en büyük fark", "largest difference", "größte Differenz", "최대 차이", "最大差", "наибольшая разность"],
 ["Doz farkı hesaplanıyor", "Calculating dose difference", "Dosisdifferenz wird berechnet", "선량 차이 계산 중", "線量差を計算中", "Расчёт разности доз"],
 ["Yeni yapı: ", "New structure: ", "Neue Struktur: ", "새 구조: ", "新規ストラクチャ：", "Новая структура: "],
 ["Kalem aracıyla aksiyel kesitte kapalı bir çizgi çizin.", "Draw a closed outline on an axial slice with the Pen tool.", "Zeichnen Sie mit dem Stift eine geschlossene Kontur auf einer axialen Schicht.", "펜 도구로 축상 슬라이스에 닫힌 윤곽을 그리세요.", "ペンツールでアキシャルスライスに閉じた輪郭を描いてください。", "Нарисуйте карандашом замкнутый контур на аксиальном срезе."],
 ["Ara kesitler dolduruldu: ", "Slices interpolated: ", "Interpolierte Schichten: ", "보간된 슬라이스: ", "補間したスライス：", "Интерполировано срезов: "],
 ["Doldurulacak ara kesit yok. En az iki ayrı kesitte kontur çizin.", "There are no slices to interpolate. Draw contours on at least two separate slices.", "Keine Schichten zum Interpolieren. Zeichnen Sie Konturen auf mindestens zwei getrennten Schichten.", "보간할 슬라이스가 없습니다. 서로 떨어진 두 개 이상의 슬라이스에 윤곽을 그리세요.", "補間するスライスがありません。離れた2枚以上のスライスに輪郭を描いてください。", "Нет срезов для интерполяции. Нарисуйте контуры минимум на двух разных срезах."],
 ["Kontur çizmek için konum bilgisi olan bir BT ya da MR serisi açın.", "Open a CT or MR series with position information to draw contours.", "Öffnen Sie zum Konturieren eine CT- oder MR-Serie mit Positionsangaben.", "윤곽을 그리려면 위치 정보가 있는 CT 또는 MR 시리즈를 여세요.", "輪郭を描くには位置情報のあるCTまたはMRシリーズを開いてください。", "Для оконтуривания откройте серию КТ или МР с данными о положении."],
 ["Kalem yalnızca aksiyel görünümde çizer.", "The pen draws only in the axial view.", "Der Stift zeichnet nur in der axialen Ansicht.", "펜은 축상 보기에서만 그립니다.", "ペンはアキシャル表示でのみ描画します。", "Карандаш рисует только в аксиальной проекции."],
 ["Önce RT sekmesinde Yeni yapı düğmesine basın.", "First press New structure in the RT tab.", "Drücken Sie zuerst auf der Registerkarte RT auf Neue Struktur.", "먼저 RT 탭에서 새 구조를 누르세요.", "まずRTタブで「新規ストラクチャ」を押してください。", "Сначала нажмите «Новая структура» на вкладке RT."],
 ["Elips, küre ve kalem için bir kutuya çift tıklayın. Seri 3 kesit görünümünde açılır.", "For the ellipse, sphere and pen, double-click a cell. The series opens in the 3-plane view.", "Für Ellipse, Kugel und Stift ein Feld doppelklicken. Die Serie öffnet sich in der 3-Ebenen-Ansicht.", "타원, 구, 펜을 쓰려면 칸을 두 번 클릭하세요. 시리즈가 3단면 보기로 열립니다.", "楕円、球、ペンを使うにはセルをダブルクリックしてください。シリーズが3断面表示で開きます。", "Для эллипса, сферы и карандаша дважды щёлкните ячейку. Серия откроется в трёх плоскостях."],
 ["Kısıt için değerleri girin.", "Enter the values for the constraint.", "Geben Sie die Werte für die Vorgabe ein.", "제한 값을 입력하세요.", "制約の値を入力してください。", "Введите значения ограничения."],
 ["Görüntü PNG olarak kaydedildi.", "Image saved as PNG.", "Bild als PNG gespeichert.", "이미지를 PNG로 저장했습니다.", "画像をPNGで保存しました。", "Изображение сохранено в PNG."],
 ["Görüntü kaydedilemedi: ", "Image could not be saved: ", "Bild konnte nicht gespeichert werden: ", "이미지를 저장할 수 없습니다: ", "画像を保存できませんでした：", "Не удалось сохранить изображение: "],
 ["Rapor açıldı. PDF için yazdır penceresinde PDF olarak kaydet seçin.", "Report opened. For a PDF, choose Save as PDF in the print dialog.", "Bericht geöffnet. Für ein PDF im Druckdialog Als PDF speichern wählen.", "보고서를 열었습니다. PDF로 저장하려면 인쇄 창에서 PDF로 저장을 선택하세요.", "レポートを開きました。PDFにするには印刷ダイアログで「PDFとして保存」を選んでください。", "Отчёт открыт. Для PDF выберите «Сохранить как PDF» в окне печати."],
 ["Açılır pencere engellendi. Rapor HTML dosyası olarak indirildi.", "The pop-up was blocked. The report was downloaded as an HTML file.", "Das Pop-up wurde blockiert. Der Bericht wurde als HTML-Datei heruntergeladen.", "팝업이 차단되었습니다. 보고서를 HTML 파일로 내려받았습니다.", "ポップアップがブロックされました。レポートをHTMLファイルとしてダウンロードしました。", "Всплывающее окно заблокировано. Отчёт скачан как HTML-файл."],
 ["Rapor oluşturulamadı: ", "Report could not be created: ", "Bericht konnte nicht erstellt werden: ", "보고서를 만들 수 없습니다: ", "レポートを作成できませんでした：", "Не удалось создать отчёт: "],
 ["RT sekmesine bakın.", "See the RT tab.", "Siehe Registerkarte RT.", "RT 탭을 확인하세요.", "RTタブを確認してください。", "См. вкладку RT."],
 ["Bu arşiv türü desteklenmiyor. Arşivi ZIP ya da 7z olarak sıkıştırın", "This archive type is not supported. Compress the archive as ZIP or 7z", "Dieser Archivtyp wird nicht unterstützt. Packen Sie das Archiv als ZIP oder 7z", "이 압축 형식은 지원되지 않습니다. ZIP 또는 7z로 압축하세요", "この形式のアーカイブには対応していません。ZIPまたは7zで圧縮してください", "Этот тип архива не поддерживается. Сожмите архив в ZIP или 7z"],
 ["Kalem (D): aksiyel kesitte kapalı bir kontur çizer. Çizim RT sekmesinde seçili yapıya eklenir", "Pen (D): draws a closed contour on an axial slice. The drawing is added to the structure selected in the RT tab", "Stift (D): zeichnet eine geschlossene Kontur auf einer axialen Schicht. Die Zeichnung wird der auf der Registerkarte RT gewählten Struktur hinzugefügt", "펜 (D): 축상 슬라이스에 닫힌 윤곽을 그립니다. RT 탭에서 선택한 구조에 추가됩니다", "ペン (D)：アキシャルスライスに閉じた輪郭を描きます。RTタブで選択中のストラクチャに追加されます", "Карандаш (D): рисует замкнутый контур на аксиальном срезе. Рисунок добавляется к структуре, выбранной на вкладке RT"],
 ["Hasta adını, kimlik numarasını ve tarihleri ekranda, PNG'de ve raporda gizler ya da gösterir", "Hides or shows the patient name, ID and dates on screen, in the PNG and in the report", "Blendet Patientenname, ID und Daten auf dem Bildschirm, im PNG und im Bericht aus oder ein", "화면, PNG, 보고서에서 환자 이름, ID, 날짜를 숨기거나 표시합니다", "画面、PNG、レポートで患者名、ID、日付を隠すか表示します", "Скрывает или показывает имя пациента, ID и даты на экране, в PNG и в отчёте"],
 ["Görünen görüntüleri tek bir PNG dosyası olarak kaydeder", "Saves the visible images as a single PNG file", "Speichert die sichtbaren Bilder als eine PNG-Datei", "보이는 영상을 하나의 PNG 파일로 저장합니다", "表示中の画像を1つのPNGファイルとして保存します", "Сохраняет видимые изображения в один файл PNG"],
 ["Görüntü, ölçümler, DVH, doz kısıtları ve plan bilgisiyle yazdırılabilir rapor açar. Yazdır penceresinden PDF olarak kaydedilebilir", "Opens a printable report with the image, measurements, DVH, dose constraints and plan details. It can be saved as PDF from the print dialog", "Öffnet einen druckbaren Bericht mit Bild, Messungen, DVH, Dosisvorgaben und Planangaben. Er kann im Druckdialog als PDF gespeichert werden", "영상, 측정값, DVH, 선량 제한, 계획 정보가 담긴 인쇄용 보고서를 엽니다. 인쇄 창에서 PDF로 저장할 수 있습니다", "画像、計測値、DVH、線量制約、プラン情報を含む印刷用レポートを開きます。印刷ダイアログからPDFとして保存できます", "Открывает отчёт для печати с изображением, измерениями, DVH, дозовыми ограничениями и данными плана. Его можно сохранить в PDF из окна печати"],
 ["Kalemle çizmek için yeni bir yapı oluşturur", "Creates a new structure to draw with the pen", "Legt eine neue Struktur zum Zeichnen mit dem Stift an", "펜으로 그릴 새 구조를 만듭니다", "ペンで描くための新しいストラクチャを作成します", "Создаёт новую структуру для рисования карандашом"],
 ["Çizilen kesitler arasındaki boş kesitleri şekil tabanlı ara değerlemeyle doldurur", "Fills the empty slices between drawn slices by shape-based interpolation", "Füllt leere Schichten zwischen gezeichneten Schichten durch formbasierte Interpolation", "그린 슬라이스 사이의 빈 슬라이스를 형상 기반 보간으로 채웁니다", "描いたスライス間の空のスライスを形状ベース補間で埋めます", "Заполняет пустые срезы между нарисованными с помощью интерполяции по форме"],
 ["Seçili yapının bu aksiyel kesitteki konturlarını siler", "Deletes the selected structure's contours on this axial slice", "Löscht die Konturen der gewählten Struktur auf dieser axialen Schicht", "이 축상 슬라이스에서 선택한 구조의 윤곽을 삭제합니다", "このアキシャルスライス上の選択中ストラクチャの輪郭を削除します", "Удаляет контуры выбранной структуры на этом аксиальном срезе"],
 ["Son kontur işlemini geri alır. Kısayol: Ctrl + Z", "Undoes the last contour action. Shortcut: Ctrl + Z", "Macht die letzte Konturaktion rückgängig. Tastenkürzel: Strg + Z", "마지막 윤곽 작업을 취소합니다. 단축키: Ctrl + Z", "最後の輪郭操作を元に戻します。ショートカット: Ctrl + Z", "Отменяет последнее действие с контуром. Клавиши: Ctrl + Z"],
 ["Seçili çizilen yapıyı siler", "Deletes the selected drawn structure", "Löscht die gewählte gezeichnete Struktur", "선택한 그린 구조를 삭제합니다", "選択中の描画ストラクチャを削除します", "Удаляет выбранную нарисованную структуру"],
 ["Plan alanlarının merkez eksenlerini ve izomerkezi aksiyel kesitte gösterir", "Shows the central axes of the plan beams and the isocentre on the axial slice", "Zeigt die Zentralstrahlen der Planfelder und das Isozentrum auf der axialen Schicht", "축상 슬라이스에 계획 빔의 중심축과 아이소센터를 표시합니다", "アキシャルスライスにプランのビーム中心軸とアイソセンタを表示します", "Показывает центральные оси полей плана и изоцентр на аксиальном срезе"],
 ["DVH'de ve fark haritasında karşılaştırılacak ikinci doz (B)", "Second dose (B) to compare in the DVH and difference map", "Zweite Dosis (B) für den Vergleich im DVH und in der Differenzkarte", "DVH와 차이 지도에서 비교할 두 번째 선량 (B)", "DVHと差分マップで比較する2つ目の線量 (B)", "Вторая доза (B) для сравнения в DVH и на карте разности"],
 ["İki doz arasındaki farkı (A−B) BT üzerinde renkli gösterir", "Shows the difference between the two doses (A−B) in colour on the CT", "Zeigt die Differenz der beiden Dosen (A−B) farbig auf dem CT", "두 선량의 차이 (A−B)를 CT 위에 컬러로 표시합니다", "2つの線量の差 (A−B) をCT上にカラーで表示します", "Показывает разность двух доз (A−B) цветом на КТ"],
 ["Küre içinde metabolik tümör hacmi (MTV) eşiği", "Metabolic tumour volume (MTV) threshold inside the sphere", "Schwelle für das metabolische Tumorvolumen (MTV) in der Kugel", "구 안의 대사 종양 체적(MTV) 임계값", "球内の代謝腫瘍体積(MTV)の閾値", "Порог метаболического объёма опухоли (MTV) внутри сферы"],
 ["Seçili yapı için yeni doz kısıtı ekler", "Adds a new dose constraint for the selected structure", "Fügt eine neue Dosisvorgabe für die gewählte Struktur hinzu", "선택한 구조에 새 선량 제한을 추가합니다", "選択したストラクチャに新しい線量制約を追加します", "Добавляет новое дозовое ограничение для выбранной структуры"],
 ["Doz kısıtlarını varsayılan listeye döndürür", "Resets the dose constraints to the default list", "Setzt die Dosisvorgaben auf die Standardliste zurück", "선량 제한을 기본 목록으로 되돌립니다", "線量制約を既定のリストに戻します", "Возвращает дозовые ограничения к списку по умолчанию"],
 ["Otomatik fraksiyon çarpanı", "Automatic fraction multiplier", "Automatischer Fraktionsfaktor", "자동 분할 배수", "自動分割係数", "Автомножитель фракций"],
 ["Uyarı: Hesaplanan doz toplam plan dozu olabilir; ölçüm çarpanına fraksiyon sayısını girin.", "Warning: Calculated dose may be total plan dose; enter the fraction count as measurement multiplier.", "Warnung: Die berechnete Dosis könnte die Gesamtplandosis sein; geben Sie die Fraktionsanzahl als Messfaktor ein.", "경고: 계산 선량이 총 계획 선량일 수 있습니다. 측정 배수에 분할 횟수를 입력하세요.", "警告: 計算線量が総プラン線量の可能性があります。測定係数に分割回数を入力してください。", "Внимание: расчётная доза может быть суммарной дозой плана; введите число фракций в множитель измерения."],
 ["İşaretlenirse karşılama penceresi açılışta bir daha gösterilmez (Yardım düğmesinden her zaman açılabilir)", "If ticked, the welcome window is not shown on startup (can always be reopened from Help)", "Wenn aktiviert, wird das Willkommensfenster beim Start nicht mehr angezeigt (über Hilfe jederzeit wieder öffenbar)", "체크하면 시작 시 환영 창이 다시 표시되지 않습니다(도움말에서 언제든 다시 열 수 있음)", "チェックすると起動時にようこそ画面が再表示されなくなります（ヘルプからいつでも開けます）", "Если отмечено, окно приветствия больше не показывается при запуске (его всегда можно открыть через «Помощь»)"],
];
const EXACT={};LANGS.forEach(l=>{EXACT[l]={};});
EXACT_ROWS.forEach(r=>LANGS.forEach((l,i)=>{EXACT[l][r[0]]=i<5?r[i+1]:((I18N_MORE[l]&&I18N_MORE[l].ex[r[0]])||r[1]);}));

/* ifade kalıpları: [kaynak (düz metin ya da RegExp), EN, DE, KO, JA, RU] */
const lit=s=>new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g');
const PHR_ROWS=[
 [lit("Dosya okunamadı. Sayfa Dosyalar uygulamasının önizlemesinde açıldıysa tarayıcı seçilen dosyaya erişemez. Sayfayı tarayıcıda (Safari, Chrome) web adresinden ya da indirilen dosyadan açın."),"The file could not be read. If the page was opened in the Files app preview, the browser cannot access the selected file. Open the page in a browser (Safari, Chrome) from the web address or from the downloaded file.","Die Datei konnte nicht gelesen werden. Wurde die Seite in der Vorschau der Dateien-App geöffnet, kann der Browser nicht auf die gewählte Datei zugreifen. Öffnen Sie die Seite in einem Browser (Safari, Chrome) über die Webadresse oder aus der heruntergeladenen Datei.","파일을 읽을 수 없습니다. 페이지가 파일 앱 미리보기에서 열렸다면 브라우저가 선택한 파일에 접근할 수 없습니다. 브라우저(Safari, Chrome)에서 웹 주소나 다운로드한 파일로 페이지를 여세요.","ファイルを読み込めませんでした。ページが「ファイル」アプリのプレビューで開かれた場合、ブラウザは選択したファイルにアクセスできません。ブラウザ(Safari、Chrome)でWebアドレスまたはダウンロードしたファイルからページを開いてください。","Не удалось прочитать файл. Если страница открыта в предпросмотре приложения «Файлы», браузер не имеет доступа к выбранному файлу. Откройте страницу в браузере (Safari, Chrome) по веб-адресу или из скачанного файла."],
 [lit("Seri açılamadı: "),"Could not open series: ","Serie konnte nicht geöffnet werden: ","시리즈를 열 수 없습니다: ","シリーズを開けませんでした：","Не удалось открыть серию: "],
 [lit("Görünüm değiştirilemedi: "),"Could not change the view: ","Ansicht konnte nicht geändert werden: ","보기를 변경할 수 없습니다: ","表示を変更できませんでした：","Не удалось изменить вид: "],
 [lit("Bırakılamadı: "),"Could not drop: ","Ablegen fehlgeschlagen: ","놓을 수 없습니다: ","ドロップできませんでした：","Не удалось перетащить: "],
 [lit("Füzyon kurulamadı: "),"Could not set up fusion: ","Fusion konnte nicht eingerichtet werden: ","융합을 설정할 수 없습니다: ","フュージョンを設定できませんでした：","Не удалось настроить слияние: "],
 [lit("Hacim hazırlanıyor: "),"Preparing volume: ","Volumen wird vorbereitet: ","볼륨 준비 중: ","ボリュームを準備中：","Подготовка объёма: "],
 [lit("Bazı seriler açılamadı. "),"Some series could not be opened. ","Einige Serien konnten nicht geöffnet werden. ","일부 시리즈를 열 수 없었습니다. ","一部のシリーズを開けませんでした。","Некоторые серии не удалось открыть. "],
 [new RegExp("(\\d+) × (\\d+) düzen\\. Bir kutuya dokunarak seçin\\. Çift dokunma o seriyi 3 kesitte açar\\.","g"),"$1 × $2 layout. Tap a cell to select it. A double tap opens that series in 3 planes.","$1 × $2 Layout. Tippen Sie auf ein Feld, um es zu wählen. Doppeltippen öffnet die Serie in 3 Ebenen.","$1 × $2 레이아웃. 칸을 탭하여 선택하세요. 두 번 탭하면 해당 시리즈가 3개 평면으로 열립니다.","$1 × $2 レイアウト。セルをタップして選択します。ダブルタップするとそのシリーズが3断面で開きます。","Раскладка $1 × $2. Нажмите на ячейку, чтобы выбрать её. Двойное нажатие открывает серию в 3 плоскостях."],
 [lit("İşaretleme için bir kutuya çift tıklayın. Seri 3 kesit görünümünde açılır."),"To place markers, double-click a cell. The series opens in the 3-plane view.","Zum Markieren ein Feld doppelklicken. Die Serie öffnet sich in der 3-Ebenen-Ansicht.","마커를 찍으려면 칸을 더블클릭하세요. 시리즈가 3개 평면 보기로 열립니다.","マーカーを置くには、セルをダブルクリックしてください。シリーズが3断面表示で開きます。","Чтобы поставить метку, дважды щёлкните по ячейке. Серия откроется в виде 3 плоскостей."],
 [lit("Elips ve küre ölçümü için bir kutuya çift tıklayın. Seri 3 kesit görünümünde açılır."),"For ellipse and sphere measurements, double-click a cell. The series opens in the 3-plane view.","Für Ellipsen- und Kugelmessungen ein Feld doppelklicken. Die Serie öffnet sich in der 3-Ebenen-Ansicht.","타원과 구 측정을 하려면 칸을 두 번 클릭하세요. 시리즈가 3단면 보기로 열립니다.","楕円と球の計測にはセルをダブルクリックしてください。シリーズが3断面表示で開きます。","Для измерений эллипсом и сферой дважды щёлкните ячейку. Серия откроется в трёх плоскостях."],
 [lit("Füzyon için bir BT ya da MR serisi ile bir PET serisi gerekli."),"Fusion needs a CT or MR series and a PET series.","Für die Fusion werden eine CT- oder MR-Serie und eine PET-Serie benötigt.","융합에는 CT 또는 MR 시리즈와 PET 시리즈가 필요합니다.","フュージョンにはCTまたはMRシリーズとPETシリーズが必要です。","Для слияния нужны серия КТ или МР и серия ПЭТ."],
 [lit(". Hizala aracını ya da Ayarlar bölümündeki Kaydırma alanlarını kullanın. Başka PET için Kaplama listesini kullanın."),". Use the Align tool or the Shift fields under Settings to align. Use the Overlay list for a different PET.",". Zum Ausrichten das Werkzeug Ausrichten oder die Felder Verschiebung unter Einstellungen verwenden. Für ein anderes PET die Overlay-Liste benutzen.",". 정렬하려면 정렬 도구 또는 설정의 이동 입력란을 사용하세요. 다른 PET은 오버레이 목록에서 선택하세요.","。位置合わせには「位置合わせ」ツール、または設定のシフト欄を使用してください。別のPETはオーバーレイのリストから選択します。",". Для совмещения используйте инструмент «Совместить» или поля «Сдвиг» в настройках. Для другой серии ПЭТ выберите её в списке «Наложение»."],
 [lit("Füzyon: "),"Fusion: ","Fusion: ","융합: ","フュージョン：","Слияние: "],
 [new RegExp("(\\d+) dosya okundu","g"),"$1 files read","$1 Dateien gelesen","파일 $1개를 읽었습니다","$1 件のファイルを読み込みました","Прочитано файлов: $1"],
 [new RegExp("(\\d+) dosya okunuyor","g"),"$1 files are being read","$1 Dateien werden gelesen","파일 $1개를 읽는 중입니다","$1 件のファイルを読み込み中です","Читается файлов: $1"],
 [new RegExp(", (\\d+) dosya atlandı","g"),", $1 files skipped",", $1 Dateien übersprungen",", 파일 $1개 건너뜀","、$1 件のファイルをスキップしました",", пропущено файлов: $1"],
 [new RegExp("(\\d+) yeni seri eklendi","g"),"$1 new series added","$1 neue Serien hinzugefügt","새 시리즈 $1개를 추가했습니다","新しいシリーズを $1 件追加しました","Добавлено новых серий: $1"],
 [new RegExp(", (\\d+) seri zaten yüklüydü","g"),", $1 series were already loaded",", $1 Serien waren bereits geladen",", 시리즈 $1개는 이미 불러온 상태였습니다","、$1 件のシリーズは既に読み込み済みでした",", серий, уже загруженных ранее: $1"],
 [new RegExp("Toplam (\\d+) seri\\.","g"),"Total: $1 series.","Insgesamt $1 Serien.","총 $1개 시리즈입니다.","合計 $1 シリーズです。","Всего серий: $1."],
 [lit("Hafif mod: görüntüler yarı çözünürlükte, ölçümler yine mm cinsinden."),"Light mode: images are at half resolution, measurements are still in mm.","Sparmodus: Die Bilder haben halbe Auflösung, Messungen bleiben in mm.","절전 모드: 이미지는 절반 해상도로 표시되며 측정값은 여전히 mm 단위입니다.","軽量モード：画像は半分の解像度で表示されますが、計測値は引き続きmm単位です。","Лёгкий режим: изображения в половинном разрешении, измерения по-прежнему в мм."],
 [lit("Seriler ayrı kutularda gösteriliyor."),"Series are shown in separate cells.","Die Serien werden in separaten Feldern angezeigt.","시리즈가 별도의 칸에 표시됩니다.","シリーズを別々のセルに表示しています。","Серии показаны в отдельных ячейках."],
 [lit("Birleştirmek için BT/MR ya da PET kutusunu seçip Füzyon düğmesine basın."),"To fuse them, select the CT/MR or PET cell and press the Fusion button.","Zum Fusionieren das CT/MR- oder PET-Feld wählen und die Schaltfläche Fusion drücken.","융합하려면 CT/MR 또는 PET 칸을 선택하고 융합 버튼을 누르세요.","フュージョンするには、CT/MRまたはPETのセルを選択してフュージョンボタンを押してください。","Чтобы совместить серии, выберите ячейку КТ/МР или ПЭТ и нажмите кнопку «Слияние»."],
 [lit("Dosyalar hazırlanıyor"),"Preparing files","Dateien werden vorbereitet","파일을 준비하는 중","ファイルを準備中","Подготовка файлов"],
 [lit("Seçilen dosyalarda okunacak içerik bulunamadı."),"No readable content was found in the selected files.","In den gewählten Dateien wurde kein lesbarer Inhalt gefunden.","선택한 파일에서 읽을 수 있는 내용을 찾지 못했습니다.","選択したファイルに読み込める内容が見つかりませんでした。","В выбранных файлах не найдено данных для чтения."],
 [lit("Hiçbir dosya açılamadı."),"No file could be opened.","Keine Datei konnte geöffnet werden.","열 수 있는 파일이 없습니다.","開けるファイルがありませんでした。","Ни один файл не удалось открыть."],
 [new RegExp("Seçilen seri(ler)? zaten yüklü\\. Yeni seri eklenmedi\\.","g"),"The selected series are already loaded. No new series were added.","Die gewählten Serien sind bereits geladen. Es wurde keine neue Serie hinzugefügt.","선택한 시리즈는 이미 불러온 상태입니다. 새 시리즈가 추가되지 않았습니다.","選択したシリーズは既に読み込み済みです。新しいシリーズは追加されませんでした。","Выбранные серии уже загружены. Новые серии не добавлены."],
 [lit("İşaretler panoya kopyalandı."),"Markers copied to the clipboard.","Markierungen in die Zwischenablage kopiert.","마커를 클립보드에 복사했습니다.","マーカーをクリップボードにコピーしました。","Метки скопированы в буфер обмена."],
 [lit("Pano erişimi reddedildi. Metni kutudan elle kopyalayın."),"Clipboard access was denied. Copy the text from the box manually.","Zugriff auf die Zwischenablage verweigert. Kopieren Sie den Text manuell aus dem Feld.","클립보드 접근이 거부되었습니다. 입력란의 텍스트를 직접 복사하세요.","クリップボードへのアクセスが拒否されました。ボックス内のテキストを手動でコピーしてください。","Доступ к буферу обмена запрещён. Скопируйте текст из поля вручную."],
 [lit("Taban ve kaplama aynı seri olamaz."),"The base and the overlay cannot be the same series.","Basis und Overlay dürfen nicht dieselbe Serie sein.","기준 이미지와 오버레이는 같은 시리즈일 수 없습니다.","ベース画像とオーバーレイを同じシリーズにすることはできません。","Основное изображение и наложение не могут быть одной и той же серией."],
 [lit("Uyarı: iki seri farklı referans çerçevesinde (Frame of Reference). Hizalama doğru olmayabilir."),"Warning: the two series use different frames of reference. Alignment may be inaccurate.","Warnung: Die beiden Serien haben unterschiedliche Bezugssysteme (Frame of Reference). Die Ausrichtung ist möglicherweise ungenau.","경고: 두 시리즈의 기준 좌표계(Frame of Reference)가 다릅니다. 정렬이 정확하지 않을 수 있습니다.","警告：2つのシリーズの基準座標系（Frame of Reference）が異なります。位置合わせが不正確になる可能性があります。","Предупреждение: у двух серий разные системы координат (Frame of Reference). Совмещение может быть неточным."],
 [lit(". Uyarı: kesit aralığı düzensiz ya da kesitler aynı konumda, koronal ve sagittal görünümler bozuk olabilir."),". Warning: slice spacing is irregular or slices share a position, so coronal and sagittal views may be distorted.",". Warnung: Der Schichtabstand ist unregelmäßig oder Schichten liegen an derselben Position, daher können koronale und sagittale Ansichten verzerrt sein.",". 경고: 슬라이스 간격이 불규칙하거나 슬라이스가 같은 위치에 있어 관상면과 시상면이 왜곡될 수 있습니다.","。警告：スライス間隔が不規則、またはスライスが同じ位置にあるため、コロナル・サジタル表示が歪む可能性があります。",". Предупреждение: интервал между срезами неравномерный или срезы совпадают по положению, поэтому корональный и сагиттальный виды могут быть искажены."],
 [lit("Bu JPEG türü desteklenmiyor"),"This JPEG type is not supported","Dieser JPEG-Typ wird nicht unterstützt","이 JPEG 유형은 지원되지 않습니다","このJPEG形式には対応していません","Этот тип JPEG не поддерживается"],
 [lit("JPEG verisi çözülemedi"),"The JPEG data could not be decoded","Die JPEG-Daten konnten nicht dekodiert werden","JPEG 데이터를 디코딩할 수 없습니다","JPEGデータをデコードできませんでした","Не удалось декодировать данные JPEG"],
 [lit("Huffman hatası"),"Huffman error","Huffman-Fehler","Huffman 오류","Huffmanエラー","Ошибка Хаффмана"],
 [new RegExp("Desteklenmeyen piksel biti: (\\d+)","g"),"Unsupported bits per pixel: $1","Nicht unterstützte Bits pro Pixel: $1","지원되지 않는 픽셀당 비트 수: $1","対応していないピクセルあたりのビット数：$1","Неподдерживаемое число бит на пиксель: $1"],
 [new RegExp("Desteklenmeyen örnek sayısı: (\\d+)","g"),"Unsupported samples per pixel: $1","Nicht unterstützte Anzahl Samples pro Pixel: $1","지원되지 않는 픽셀당 샘플 수: $1","対応していないピクセルあたりのサンプル数：$1","Неподдерживаемое число выборок на пиксель: $1"],
 [lit("Piksel verisi eksik"),"Pixel data incomplete","Pixeldaten unvollständig","픽셀 데이터가 불완전합니다","ピクセルデータが不完全です","Данные пикселей неполные"],
 [lit("Piksel verisi yok"),"No pixel data","Keine Pixeldaten","픽셀 데이터가 없습니다","ピクセルデータがありません","Нет данных пикселей"],
 [lit("Çok kareli sıkıştırılmış veri desteklenmiyor"),"Compressed multi-frame data is not supported","Komprimierte Mehrbilddaten werden nicht unterstützt","압축된 다중 프레임 데이터는 지원되지 않습니다","圧縮されたマルチフレームデータには対応していません","Сжатые многокадровые данные не поддерживаются"],
 [lit("12 bit JPEG desteklenmiyor"),"12-bit JPEG is not supported","12-Bit-JPEG wird nicht unterstützt","12비트 JPEG는 지원되지 않습니다","12ビットJPEGには対応していません","12-битный JPEG не поддерживается"],
 [lit("JPEG boyutu etiketle uyuşmuyor"),"JPEG size does not match the tag","JPEG-Größe stimmt nicht mit dem Tag überein","JPEG 크기가 태그와 일치하지 않습니다","JPEGのサイズがタグと一致しません","Размер JPEG не соответствует тегу"],
 [new RegExp("Sıkıştırma desteklenmiyor: (.*?)\\. Bu dosyayı sıkıştırılmamış \\(decompressed\\) dışa aktarın","g"),"Compression not supported: $1. Export this file uncompressed (decompressed)","Komprimierung wird nicht unterstützt: $1. Exportieren Sie diese Datei unkomprimiert (decompressed)","압축 방식이 지원되지 않습니다: $1. 이 파일을 비압축(decompressed) 형식으로 내보내세요","圧縮方式に対応していません：$1。このファイルを非圧縮（decompressed）でエクスポートしてください","Сжатие не поддерживается: $1. Экспортируйте этот файл без сжатия (decompressed)"],
 [lit("DICOM dosyası değil"),"Not a DICOM file","Keine DICOM-Datei","DICOM 파일이 아닙니다","DICOMファイルではありません","Это не файл DICOM"],
 [lit("Görüntü verisi içermiyor (RT yapı, rapor vb. olabilir)"),"Contains no image data (may be an RT structure, report, etc.)","Enthält keine Bilddaten (z. B. RT-Struktur oder Bericht)","이미지 데이터가 없습니다(RT 구조, 보고서 등일 수 있음)","画像データを含んでいません（RT構造、レポートなどの可能性があります）","Не содержит данных изображения (возможно, структура RT, отчёт и т. п.)"],
 [lit("ZIP dosyası okunamadı"),"The ZIP file could not be read","Die ZIP-Datei konnte nicht gelesen werden","ZIP 파일을 읽을 수 없습니다","ZIPファイルを読み込めませんでした","Не удалось прочитать ZIP-файл"],
 [lit("ZIP kaydı bozuk"),"ZIP entry is corrupt","ZIP-Eintrag ist beschädigt","ZIP 항목이 손상되었습니다","ZIPエントリが破損しています","Запись в ZIP повреждена"],
 [lit("ZIP sıkıştırma yöntemi desteklenmiyor"),"ZIP compression method is not supported","ZIP-Komprimierungsmethode wird nicht unterstützt","ZIP 압축 방식이 지원되지 않습니다","ZIPの圧縮方式に対応していません","Метод сжатия ZIP не поддерживается"],
 [new RegExp("kesit (\\d+)","g"),"slice $1","Schicht $1","슬라이스 $1","スライス $1","срез $1"],
 [new RegExp("(\\d+) kesit(?!\\w)","g"),"$1 slices","$1 Schichten","슬라이스 $1개","$1 スライス","срезов: $1"],
 [lit(" · Seri · ")," · Series · "," · Serie · "," · 시리즈 · "," · シリーズ · "," · Серия · "],
 [new RegExp("(\\d+) görüntü","g"),"$1 images","$1 Bilder","이미지 $1개","$1 画像","изображений: $1"],
 [new RegExp("İşaret (\\d+)","g"),"Marker $1","Markierung $1","마커 $1","マーカー $1","Метка $1"],
 [lit(" · kapalı")," · closed"," · geschlossen"," · 닫힘"," · 閉じています"," · закрыта"],
 [lit(" · renkli")," · color"," · farbig"," · 컬러"," · カラー"," · цветная"],
 [new RegExp("^(\\d+) seri$","g"),"$1 series","$1 Serien","시리즈 $1개","$1 シリーズ","серий: $1"],
 [lit("  ·  parlaklık "),"  ·  brightness ","  ·  Helligkeit ","  ·  밝기 ","  ·  輝度 ","  ·  яркость "],
 [lit("  ·  değer "),"  ·  value ","  ·  Wert ","  ·  값 ","  ·  値 ","  ·  значение "],
 [lit("  ·  bindirme "),"  ·  overlay ","  ·  Overlay ","  ·  오버레이 ","  ·  オーバーレイ ","  ·  наложение "],
 [lit(" · bindirme ")," · overlay "," · Overlay "," · 오버레이 "," · オーバーレイ "," · наложение "],
 [lit("Örnek "),"Sample ","Beispiel ","샘플 ","サンプル ","Пример "],
 [lit("fantom"),"phantom","Phantom","팬텀","ファントム","фантома"],
 [lit("yapay veri"),"synthetic data","synthetische Daten","합성 데이터","合成データ","синтетические данные"],
 [lit("Aksiyel"),"Axial","Axial","축상","アキシャル","Аксиальная"],
 [lit("Koronal"),"Coronal","Koronar","관상","コロナル","Корональная"],
 [lit("Program güncel. Sürüm: "),"The program is up to date. Version: ","Das Programm ist aktuell. Version: ","프로그램이 최신 상태입니다. 버전: ","プログラムは最新です。バージョン：","Программа обновлена. Версия: "],
 [lit("Yeni sürüm yayınlandı: "),"A new version has been released: ","Eine neue Version ist erschienen: ","새 버전이 출시되었습니다: ","新しいバージョンが公開されました：","Вышла новая версия: "],
 [lit(". İndirmek ister misiniz?"),". Do you want to download it?",". Möchten Sie sie herunterladen?",". 다운로드하시겠습니까?","。ダウンロードしますか？",". Скачать её?"],
 [lit("Yeni sürüm bulundu: "),"New version found: ","Neue Version gefunden: ","새 버전 발견: ","新しいバージョンが見つかりました：","Найдена новая версия: "],
 [lit(". İndiriliyor."),". Downloading.",". Wird heruntergeladen.",". 다운로드하는 중입니다.","。ダウンロード中です。",". Скачивается."],
 [lit("Yeni sürüm kaydedildi: "),"New version saved: ","Neue Version gespeichert: ","새 버전 저장됨: ","新しいバージョンを保存しました：","Новая версия сохранена: "],
 [lit(". Dosyayı İndirilenler klasöründen açın. İndirme başlamadıysa Güncelle düğmesine tekrar basın."),". Open the file from your Downloads folder. If the download did not start, press the Update button again.",". Öffnen Sie die Datei aus dem Download-Ordner. Falls der Download nicht begonnen hat, drücken Sie erneut auf Aktualisieren.",". 다운로드 폴더에서 파일을 여세요. 다운로드가 시작되지 않았다면 업데이트 버튼을 다시 누르세요.","。ダウンロードフォルダーからファイルを開いてください。ダウンロードが始まらない場合は更新ボタンをもう一度押してください。",". Откройте файл из папки «Загрузки». Если загрузка не началась, нажмите кнопку «Обновить» ещё раз."],
 [lit("Yeni sürüm hazır: "),"New version ready: ","Neue Version bereit: ","새 버전 준비됨: ","新しいバージョンの準備ができました：","Новая версия готова: "],
 [lit(". Yüklü görüntüler kapanacak. Güncellemek için düğmeye tekrar basın."),". Loaded images will be closed. Press the button again to update.",". Geladene Bilder werden geschlossen. Zum Aktualisieren die Schaltfläche erneut drücken.",". 불러온 이미지가 닫힙니다. 업데이트하려면 버튼을 다시 누르세요.","。読み込んだ画像は閉じられます。更新するにはもう一度ボタンを押してください。",". Загруженные изображения будут закрыты. Для обновления нажмите кнопку ещё раз."],
 [lit("Ort. "),"Mean ","Mittel ","평균 ","平均 ","Ср. "],
 [lit("Maks. "),"Max ","Max ","최대 ","最大 ","Макс. "],
 [lit("Min. "),"Min ","Min ","최소 ","最小 ","Мин. "],
 [new RegExp("Elips (\\d+)","g"),"Ellipse $1","Ellipse $1","타원 $1","楕円 $1","Эллипс $1"],
 [new RegExp("Küre (\\d+)","g"),"Sphere $1","Kugel $1","구 $1","球 $1","Сфера $1"],
 [new RegExp("(\\d+) kare/sn","g"),"$1 fps","$1 B/s","$1 fps","$1 fps","$1 кадр/с"],
 [new RegExp("\\(dizi, (\\d+) öğe\\)","g"),"(sequence, $1 items)","(Sequenz, $1 Elemente)","(시퀀스, 항목 $1개)","(シーケンス、$1 項目)","(последовательность, элементов: $1)"],
 [new RegExp("(\\d+) RT yapı seti yüklendi\\. ","g"),"$1 RT structure sets loaded. ","$1 RT-Struktursets geladen. ","RT 구조 세트 $1개를 불러왔습니다. ","RTストラクチャセットを $1 件読み込みました。","Загружено наборов RT-структур: $1. "],
 [new RegExp("(\\d+) RT yapı seti yüklendi\\.","g"),"$1 RT structure sets loaded.","$1 RT-Struktursets geladen.","RT 구조 세트 $1개를 불러왔습니다.","RTストラクチャセットを $1 件読み込みました。","Загружено наборов RT-структур: $1."],
 [lit("Konturlar aynı referans çerçevesindeki BT üzerinde görünür. RT sekmesine bakın."),"Contours appear on the CT in the same frame of reference. See the RT tab.","Konturen erscheinen auf dem CT im selben Bezugssystem. Siehe Registerkarte RT.","윤곽은 같은 기준 좌표계의 CT에 표시됩니다. RT 탭을 확인하세요.","輪郭は同じ座標系のCTに表示されます。RTタブを確認してください。","Контуры отображаются на КТ в той же системе координат. См. вкладку RT."],
 [lit("DVH hesaplanıyor: "),"Calculating DVH: ","DVH wird berechnet: ","DVH 계산 중: ","DVHを計算中：","Расчёт DVH: "],
 [new RegExp("DVH hazır: (\\d+) yapı\\.","g"),"DVH ready: $1 structures.","DVH fertig: $1 Strukturen.","DVH 완료: 구조 $1개.","DVH完了：$1 ストラクチャ。","DVH готова: структур $1."],
 [lit("DVH için gösterilen bir yapı yok. RT sekmesinde yapı seçin."),"No structure is shown for the DVH. Select structures in the RT tab.","Für das DVH wird keine Struktur angezeigt. Wählen Sie Strukturen auf der Registerkarte RT.","DVH에 표시된 구조가 없습니다. RT 탭에서 구조를 선택하세요.","DVHに表示中のストラクチャがありません。RTタブでストラクチャを選択してください。","Для DVH не выбрано ни одной структуры. Выберите структуры на вкладке RT."],
 [lit("DVH hesaplanamadı: "),"DVH could not be calculated: ","DVH konnte nicht berechnet werden: ","DVH를 계산할 수 없습니다: ","DVHを計算できませんでした：","Не удалось рассчитать DVH: "],
 [lit("DVH tablosu panoya kopyalandı."),"DVH table copied to the clipboard.","DVH-Tabelle in die Zwischenablage kopiert.","DVH 표를 클립보드에 복사했습니다.","DVH表をクリップボードにコピーしました。","Таблица DVH скопирована в буфер обмена."],
 [lit("Etiketler panoya kopyalandı."),"Tags copied to the clipboard.","Tags in die Zwischenablage kopiert.","태그를 클립보드에 복사했습니다.","タグをクリップボードにコピーしました。","Теги скопированы в буфер обмена."],
 [lit("Dozu göstermek için bir BT ya da MR serisi gerekli."),"A CT or MR series is needed to show the dose.","Zur Dosisanzeige wird eine CT- oder MR-Serie benötigt.","선량을 표시하려면 CT 또는 MR 시리즈가 필요합니다.","線量を表示するにはCTまたはMRシリーズが必要です。","Для показа дозы нужна серия КТ или МР."],
 [lit("Doz birimi Gy. D değerleri Gy, V değerleri yapı hacminin yüzdesi."),"Dose unit Gy. D values are in Gy, V values are percentages of the structure volume.","Dosiseinheit Gy. D-Werte in Gy, V-Werte in Prozent des Strukturvolumens.","선량 단위 Gy. D 값은 Gy, V 값은 구조 체적의 백분율입니다.","線量単位Gy。D値はGy、V値はストラクチャ体積の割合です。","Единица дозы Гр. Значения D в Гр, значения V — процент объёма структуры."],
 [lit("V95% ve V100% için RT sekmesinde referans doz girin."),"Enter a reference dose in the RT tab for V95% and V100%.","Für V95% und V100% eine Referenzdosis auf der Registerkarte RT eingeben.","V95%와 V100%를 보려면 RT 탭에 기준 선량을 입력하세요.","V95%とV100%にはRTタブで基準線量を入力してください。","Для V95% и V100% введите опорную дозу на вкладке RT."],
 [new RegExp("Kesit (\\d+)","g"),"Slice $1","Schicht $1","슬라이스 $1","スライス $1","Срез $1"],
 [lit("JPEG-LS verisi çözülemedi"),"The JPEG-LS data could not be decoded","Die JPEG-LS-Daten konnten nicht dekodiert werden","JPEG-LS 데이터를 디코딩할 수 없습니다","JPEG-LSデータをデコードできませんでした","Не удалось декодировать данные JPEG-LS"],
 [lit("JPEG-LS eşleme tabloları desteklenmiyor"),"JPEG-LS mapping tables are not supported","JPEG-LS-Zuordnungstabellen werden nicht unterstützt","JPEG-LS 매핑 테이블은 지원되지 않습니다","JPEG-LSのマッピングテーブルには対応していません","Таблицы отображения JPEG-LS не поддерживаются"],
 [lit("JPEG-LS örnek aralıklı renk desteklenmiyor"),"Sample-interleaved colour JPEG-LS is not supported","Farb-JPEG-LS mit Sample-Verschachtelung wird nicht unterstützt","샘플 인터리브 컬러 JPEG-LS는 지원되지 않습니다","サンプルインターリーブのカラーJPEG-LSには対応していません","Цветной JPEG-LS с чередованием отсчётов не поддерживается"],
 [lit("JPEG-LS boyutu etiketle uyuşmuyor"),"JPEG-LS size does not match the tag","JPEG-LS-Größe stimmt nicht mit dem Tag überein","JPEG-LS 크기가 태그와 일치하지 않습니다","JPEG-LSのサイズがタグと一致しません","Размер JPEG-LS не соответствует тегу"],
 [lit("JPEG-LS renk bileşeni eksik"),"JPEG-LS colour component missing","JPEG-LS-Farbkomponente fehlt","JPEG-LS 색 성분이 없습니다","JPEG-LSの色成分が不足しています","Отсутствует цветовой компонент JPEG-LS"],
 [lit("JPEG 2000 verisi çözülemedi"),"The JPEG 2000 data could not be decoded","Die JPEG-2000-Daten konnten nicht dekodiert werden","JPEG 2000 데이터를 디코딩할 수 없습니다","JPEG 2000データをデコードできませんでした","Не удалось декодировать данные JPEG 2000"],
 [lit("JPEG 2000 renk bileşeni eksik"),"JPEG 2000 colour component missing","JPEG-2000-Farbkomponente fehlt","JPEG 2000 색 성분이 없습니다","JPEG 2000の色成分が不足しています","Отсутствует цветовой компонент JPEG 2000"],
 [lit("JPEG 2000 boyutu etiketle uyuşmuyor"),"JPEG 2000 size does not match the tag","JPEG-2000-Größe stimmt nicht mit dem Tag überein","JPEG 2000 크기가 태그와 일치하지 않습니다","JPEG 2000のサイズがタグと一致しません","Размер JPEG 2000 не соответствует тегу"],
 [lit("7z dosyası okunamadı"),"The 7z file could not be read","Die 7z-Datei konnte nicht gelesen werden","7z 파일을 읽을 수 없습니다","7zファイルを読み込めませんでした","Не удалось прочитать файл 7z"],
 [lit("7z dosyası eksik ya da bozuk"),"The 7z file is incomplete or corrupt","Die 7z-Datei ist unvollständig oder beschädigt","7z 파일이 불완전하거나 손상되었습니다","7zファイルが不完全か破損しています","Файл 7z неполный или повреждён"],
 [lit("7z başlığı okunamadı"),"The 7z header could not be read","Der 7z-Header konnte nicht gelesen werden","7z 헤더를 읽을 수 없습니다","7zヘッダーを読み込めませんでした","Не удалось прочитать заголовок 7z"],
 [lit("7z verisi bozuk"),"The 7z data is corrupt","Die 7z-Daten sind beschädigt","7z 데이터가 손상되었습니다","7zデータが破損しています","Данные 7z повреждены"],
 [lit("7z sıkıştırma yöntemi desteklenmiyor (filtre zinciri)"),"7z compression method not supported (filter chain)","7z-Komprimierungsmethode wird nicht unterstützt (Filterkette)","7z 압축 방식이 지원되지 않습니다(필터 체인)","7zの圧縮方式に対応していません(フィルターチェーン)","Метод сжатия 7z не поддерживается (цепочка фильтров)"],
 [lit("7z sıkıştırma yöntemi desteklenmiyor"),"7z compression method not supported","7z-Komprimierungsmethode wird nicht unterstützt","7z 압축 방식이 지원되지 않습니다","7zの圧縮方式に対応していません","Метод сжатия 7z не поддерживается"],
 [lit("Şifreli 7z arşivi açılamaz"),"Encrypted 7z archives cannot be opened","Verschlüsselte 7z-Archive können nicht geöffnet werden","암호화된 7z 압축 파일은 열 수 없습니다","暗号化された7zアーカイブは開けません","Зашифрованные архивы 7z не открываются"],
 [new RegExp("Doz farkı \\(A−B\\)","g"),"Dose difference (A−B)","Dosisdifferenz (A−B)","선량 차이 (A−B)","線量差 (A−B)","Разность доз (A−B)"],
 [new RegExp("^Yeni sürüm yükleniyor: ","g"),"Loading the new version: ","Neue Version wird geladen: ","새 버전을 불러오는 중: ","新しいバージョンを読み込み中: ","Загрузка новой версии: "],
 [new RegExp("(\\d+) RT plan yüklendi\\. ","g"),"$1 RT plans loaded. ","$1 RT-Pläne geladen. ","RT 계획 $1개를 불러왔습니다. ","RTプランを $1 件読み込みました。","Загружено RT-планов: $1. "],
];
const PHR={};LANGS.forEach((l,i)=>{const mp=new Map(((I18N_MORE[l]||{}).ph||[]).filter(x=>x[1]!=null));PHR[l]=PHR_ROWS.map(r=>[r[0],i<5?r[i+1]:(mp.has(r[1])?mp.get(r[1]):r[1])]);});

const TC={};LANGS.forEach(l=>{TC[l]=new Map();});
function TX(s){
  if(LANG==='tr'||s==null||s==='')return s;
  s=String(s);
  const d=EXACT[LANG][s];if(d!==undefined)return d;
  const c=TC[LANG].get(s);if(c!==undefined)return c;
  let r=s;for(const [re,rep] of PHR[LANG])r=r.replace(re,rep);
  if(LANG==='ja'||LANG==='zh')r=r.replace(/([\u3040-\u30ff\u4e00-\u9fff）])\.(?=\s|$)/g,'$1。').replace(/。\s+/g,'。');
  if(LANG==='hi')r=r.replace(/([\u0900-\u097f])\.(?=\s|$)/g,'$1।');
  if(TC[LANG].size>3000)TC[LANG].clear();
  TC[LANG].set(s,r);
  return r;
}

/* ---------- karşılama penceresi ve alt bilgi (dile göre) ---------- */
const WELCOME={
tr:{title:'DICOM GÖRÜNTÜLEYİCİ',sub:VER+' · Tomografi, MR, röntgen ve PET görüntülerini tarayıcıda açan tek dosyalık program. Kurulum ve internet gerekmez.',btn:'Anladım, başla',
sign:`Medikal Fizik Uzmanı Yemliha Enes Tüten tarafından geliştirilmiştir. Açık kaynaktır, ücretsiz kullanabilirsiniz. İletişim: <a href="mailto:${MAIL}">${MAIL}</a>`,
body:`<h3>Nerelerde çalışır</h3>
<p>Windows, Mac, Android telefon ve tablet, iPhone ve iPad. Chrome, Safari, Edge ve Firefox ile açılır.</p>
<h3>Nasıl kullanılır</h3>
<ol>
<li>Üstteki <b>ZIP ekle</b> düğmesine basın. DICOM dosyalarını ya da hepsini içeren tek bir ZIP dosyasını seçin. Klasörü bütün olarak yüklemek için <b>Klasör ekle</b> düğmesine basın.</li>
<li>İstediğiniz kadar yeni dosya ekleyebilirsiniz. Eklenen seriler öncekilerin yanında kalır. Hepsini ve işaretleri kaldırmak için <b>Görüntüleri kaldır</b> düğmesine basın. Yeni hastaya böyle geçilir.</li>
<li>Seriler listesinde her serinin küçük resmi görünür. Birini seçmek için üzerine dokunun.</li>
<li><b>Düzen</b> listesinden ızgara seçin (1×1, 2×2, 3×3, 4×4, 6×6). Her kutuda ayrı bir seri görünür.</li>
<li>Bir seriyi küçük resminden tutup istediğiniz kutuya sürükleyin. Telefonda küçük resme biraz basılı tutup sürükleyin. Kutudaki simgeye dokunarak da seri seçebilirsiniz.</li>
<li>Fareyle ya da parmakla kesitler arasında gezin. Bir kutuya çift dokunursanız o seri 3 kesitte açılır.</li>
<li>PET ve BT ayrı görünürken <b>Füzyon</b> düğmesine basın. İki seri üst üste birleşir.</li>
<li>Arayüz dilini <b>Yardım</b> düğmesinin yanındaki listeden seçin (17 dil).</li>
</ol>
<h3>Neler yapabilir</h3>
<ul>
<li>Aynı anda üç kesit gösterir: aksiyal, koronal ve sagital. Seçtiğiniz kesit büyük görünür.</li>
<li>Seriler panelinde tüm serileri küçük resimleriyle listeler. Birden çok dosya ya da ZIP üst üste eklenebilir.</li>
<li>Izgarada serileri ayrı ayrı gösterir. Aynı konumdaki kesitleri birlikte kaydırır.</li>
<li>Lokalizer çizgisi gösterir. Örneğin bir kutuda sagital bir kutuda aksiyel seri varsa birinde gezinirken diğerinde bulunduğunuz yer çizgiyle görünür.</li>
<li>Yakınlaştırma, uzaklaştırma ve kaydırma yapar.</li>
<li>Pencere seviyesi ve genişliğini (kontrast) ayarlar. Hazır BT, MR ve PET ayarları vardır.</li>
<li>Cetvelle iki nokta arasındaki mesafeyi ölçer.</li>
<li>Önemli yerlere işaret koyar. Tüm işaretler görüntü adıyla birlikte sayfanın altında listelenir. Bir seriyi kartındaki × ile kapatsanız da işaretleri kalır. İşarete basınca seri yeniden açılır ve o kesite gidilir.</li>
<li>PET ve BT görüntüsünü elle hizalayıp üst üste koyarak füzyon gösterir. Hizala aracıyla sürükleyebilir ya da mm cinsinden kaydırabilirsiniz.</li>
<li>Arayüzü 17 dilde sunar: Türkçe, İngilizce, Çince, Hintçe, İspanyolca, Arapça, Fransızca, Portekizce, Rusça, Almanca, Japonca, Farsça, Korece, İtalyanca, Lehçe, Ukraynaca ve Azerbaycanca.</li>
<li><b>Açı</b> düğmesi tüm kesitlerin kenarında 0-360° açı skalasını gösterir. Cihaz listesinden Varian (180° altta) ya da Elekta (0° altta) seçilir.</li>
<li>Fareyle bir düğmenin üstüne gelince ne işe yaradığını yazar. <b>İlk görünüm</b> düğmesi ekranı dosya ilk yüklendiğinde tüm serilerin ayrı kutularda açıldığı haline döndürür.</li>
<li>Tek dosya olarak da bir web adresinden de çevrimdışı çalışır. <b>Güncelle</b> düğmesi (masaüstünde üst şeritte, telefonda sayfanın altında) yeni sürümü indirir. Tek dosya olarak açıldığında yeni sürüm <i>DICOM GÖRÜNTÜLEYİCİ_tarih_sürüm.html</i> adıyla kaydedilir. Program açıldıktan sonraki ilk 1 dakika içinde yeni sürüme kendisi de bakar ve bulursa indirmeden önce sorar. İnternet yoksa düğmenin yanında <b>Çevrimdışısınız</b> yazar. Her güncellemeden sonra <b>Yenilikler</b> penceresi açılır.</li>
<li>Masaüstünde program her ekranda tek sayfaya sığar, kaydırma gerekmez. İşaretler, ölçümler ve DICOM etiketleri araç çubuğundaki <b>İşaretler / Etiketler</b> düğmesiyle açılan yan paneldedir.</li>
<li><b>RT</b> sekmesi: RT yapı konturlarını BT üzerinde gösterir, RT dozu renkli ya da izodoz çizgileriyle bindirir ve yapılar için DVH (doz-hacim histogramı) hesaplar.</li>
<li>PET değerlerini SUV (SUVbw) olarak gösterir. <b>Elips</b> ve <b>Küre</b> araçlarıyla ortalama, standart sapma, SUVmaks ve hacim ölçer.</li>
<li><b>Oynat</b> düğmesiyle kesitleri otomatik oynatır. Ayarlar bölümündeki <b>Kalın kesit</b> ile Ortalama, MIP ve MinIP gösterir.</li>
</ul>
<h3>Bilmeniz gerekenler</h3>
<ul>
<li>Görüntüler internete yüklenmez. Her şey kendi cihazınızda kalır.</li>
<li>Tanı koymak için değil yalnızca inceleme amaçlıdır. Yorum için doktorunuza danışın.</li>
<li>iPhone ve iPad'de dosyaya Dosyalar uygulamasında dokunursanız önizleme açılır ve görüntüler okunmaz. Dosyayı Safari ya da Chrome ile açın.</li>
</ul>`},
en:{title:'DICOM VIEWER',sub:VER+' · A single-file program that opens CT, MR, X-ray and PET images in the browser. No installation or internet needed.',btn:'Got it, start',
sign:`Developed by Medical Physicist Yemliha Enes Tüten. Open source and free to use. Contact: <a href="mailto:${MAIL}">${MAIL}</a>`,
body:`<h3>Where it works</h3>
<p>Windows, Mac, Android phones and tablets, iPhone and iPad. It opens in Chrome, Safari, Edge and Firefox.</p>
<h3>How to use</h3>
<ol>
<li>Press the <b>Add ZIP</b> button at the top. Choose DICOM files or a single ZIP file that contains them all. To load a whole folder, press the <b>Add folder</b> button.</li>
<li>You can add as many new files as you like. Added series stay next to the earlier ones. Press <b>Remove images</b> to remove them all together with the markers. This is how you move on to a new patient.</li>
<li>The series list shows a thumbnail of every series. Tap one to select it.</li>
<li>Choose a grid from the <b>Layout</b> list (1×1, 2×2, 3×3, 4×4, 6×6). Each cell shows a separate series.</li>
<li>Grab a series by its thumbnail and drag it into any cell. On a phone, press and hold the thumbnail for a moment, then drag. You can also tap the icon in a cell to choose a series.</li>
<li>Scroll through slices with the mouse or your finger. Double-tapping a cell opens that series in 3 planes.</li>
<li>While PET and CT are shown separately, press the <b>Fusion</b> button. The two series are overlaid.</li>
<li>Choose the interface language from the list next to the <b>Help</b> button (17 languages).</li>
</ol>
<h3>What it can do</h3>
<ul>
<li>Shows three planes at once: axial, coronal and sagittal. The plane you select appears large.</li>
<li>Lists all series with thumbnails in the series panel. Several files or ZIPs can be added on top of each other.</li>
<li>Shows series separately in a grid and scrolls slices at the same position together.</li>
<li>Shows a localizer line. For example, with a sagittal series in one cell and an axial series in another, your position appears as a line in the other cell while you scroll.</li>
<li>Zooms in, zooms out and pans.</li>
<li>Adjusts window level and width (contrast). Ready-made CT, MR and PET presets are included.</li>
<li>Measures the distance between two points with a ruler.</li>
<li>Places markers on important spots. All markers are listed at the bottom of the page together with the image name. A series closed with the × on its card keeps its markers. Clicking a marker reopens the series and jumps to that slice.</li>
<li>Aligns PET and CT by hand and shows the fusion. You can drag with the Align tool or shift in mm.</li>
<li>Offers the interface in 17 languages.</li>
<li>The <b>Angle</b> button shows a 0-360° angle scale around the edges of every view. Choose Varian (180° at the bottom) or Elekta (0° at the bottom) from the device list.</li>
<li>Hovering over a button with the mouse shows what it does. The <b>Initial view</b> button returns the screen to the layout shown when the file was first loaded, with all series open in separate cells.</li>
<li>Works offline both as a single file and from a web address. The <b>Update</b> button (in the top bar on desktop, at the bottom of the page on phones) downloads the new version. When opened as a single file, the new version is saved as <i>DICOM GÖRÜNTÜLEYİCİ_date_version.html</i>. During the first minute after opening, the program also checks for a new version by itself and asks before downloading it. Without internet, <b>Offline</b> appears next to the button. After every update a <b>What's new</b> window opens.</li>
<li>On desktop the program fits on one page on any screen, no scrolling needed. Markers, measurements and DICOM tags are in a side panel opened with the <b>Markers / Tags</b> button in the toolbar.</li>
<li><b>RT</b> tab: shows RT structure contours on the CT, overlays the RT dose as a colour wash or isodose lines and calculates the DVH (dose-volume histogram) for the structures.</li>
<li>Shows PET values as SUV (SUVbw). The <b>Ellipse</b> and <b>Sphere</b> tools measure the mean, standard deviation, SUVmax and volume.</li>
<li>The <b>Play</b> button plays the slices automatically. <b>Slab</b> in Settings shows Average, MIP and MinIP.</li>
</ul>
<h3>Good to know</h3>
<ul>
<li>Images are not uploaded to the internet. Everything stays on your device.</li>
<li>For review only, not for diagnosis. Consult your physician for interpretation.</li>
<li>On iPhone and iPad, tapping the file in the Files app opens a preview and the images cannot be read. Open the file with Safari or Chrome.</li>
</ul>`},
de:{title:'DICOM-BETRACHTER',sub:VER+' · Ein Ein-Datei-Programm, das CT-, MR-, Röntgen- und PET-Bilder im Browser öffnet. Keine Installation und kein Internet nötig.',btn:'Verstanden, los',
sign:`Entwickelt von Medizinphysiker Yemliha Enes Tüten. Open Source und kostenlos nutzbar. Kontakt: <a href="mailto:${MAIL}">${MAIL}</a>`,
body:`<h3>Wo es funktioniert</h3>
<p>Windows, Mac, Android-Handys und -Tablets, iPhone und iPad. Es öffnet sich in Chrome, Safari, Edge und Firefox.</p>
<h3>Anleitung</h3>
<ol>
<li>Drücken Sie oben auf <b>ZIP hinzufügen</b>. Wählen Sie DICOM-Dateien oder eine einzelne ZIP-Datei, die alle enthält. Um einen ganzen Ordner zu laden, drücken Sie auf <b>Ordner hinzufügen</b>.</li>
<li>Sie können beliebig viele neue Dateien hinzufügen. Hinzugefügte Serien bleiben neben den früheren. Mit <b>Bilder entfernen</b> entfernen Sie alle samt Markierungen. So wechseln Sie zu einem neuen Patienten.</li>
<li>Die Serienliste zeigt von jeder Serie ein Vorschaubild. Tippen Sie auf eine Serie, um sie auszuwählen.</li>
<li>Wählen Sie in der Liste <b>Layout</b> ein Raster (1×1, 2×2, 3×3, 4×4, 6×6). Jedes Feld zeigt eine eigene Serie.</li>
<li>Ziehen Sie eine Serie am Vorschaubild in ein beliebiges Feld. Auf dem Handy das Vorschaubild kurz gedrückt halten und dann ziehen. Alternativ tippen Sie auf das Symbol im Feld und wählen eine Serie.</li>
<li>Blättern Sie mit der Maus oder dem Finger durch die Schichten. Ein Doppeltipp auf ein Feld öffnet die Serie in 3 Ebenen.</li>
<li>Solange PET und CT getrennt angezeigt werden, drücken Sie auf <b>Fusion</b>. Beide Serien werden übereinandergelegt.</li>
<li>Wählen Sie die Sprache der Oberfläche in der Liste neben <b>Hilfe</b> (17 Sprachen).</li>
</ol>
<h3>Was es kann</h3>
<ul>
<li>Zeigt drei Ebenen gleichzeitig: axial, koronar und sagittal. Die gewählte Ebene erscheint groß.</li>
<li>Listet im Serienpanel alle Serien mit Vorschaubildern. Mehrere Dateien oder ZIPs lassen sich nacheinander hinzufügen.</li>
<li>Zeigt Serien getrennt im Raster und blättert Schichten an derselben Position gemeinsam.</li>
<li>Zeigt eine Localizer-Linie. Liegt zum Beispiel in einem Feld eine sagittale und im anderen eine axiale Serie vor, erscheint Ihre Position beim Blättern als Linie im anderen Feld.</li>
<li>Vergrößert, verkleinert und verschiebt das Bild.</li>
<li>Stellt Fensterlage und Fensterbreite (Kontrast) ein. Fertige CT-, MR- und PET-Voreinstellungen sind enthalten.</li>
<li>Misst mit dem Lineal den Abstand zwischen zwei Punkten.</li>
<li>Setzt Markierungen auf wichtige Stellen. Alle Markierungen stehen mit dem Bildnamen unten auf der Seite. Eine mit dem × auf der Karte geschlossene Serie behält ihre Markierungen. Ein Klick auf eine Markierung öffnet die Serie wieder und springt zur Schicht.</li>
<li>Richtet PET und CT von Hand aus und zeigt die Fusion. Sie können mit dem Werkzeug Ausrichten ziehen oder in mm verschieben.</li>
<li>Bietet die Oberfläche in 17 Sprachen.</li>
<li>Die Schaltfläche <b>Winkel</b> zeigt am Rand jeder Ansicht eine Winkelskala von 0 bis 360°. In der Geräteliste wählen Sie Varian (180° unten) oder Elekta (0° unten).</li>
<li>Beim Überfahren einer Schaltfläche mit der Maus wird angezeigt, was sie tut. Die Schaltfläche <b>Ausgangsansicht</b> stellt die Ansicht wie beim ersten Laden der Datei wieder her, mit allen Serien in getrennten Feldern.</li>
<li>Funktioniert offline, sowohl als einzelne Datei als auch von einer Webadresse. Die Schaltfläche <b>Aktualisieren</b> (am Desktop oben, am Telefon unten auf der Seite) lädt die neue Version herunter. Als einzelne Datei geöffnet, wird die neue Version als <i>DICOM GÖRÜNTÜLEYİCİ_Datum_Version.html</i> gespeichert. In der ersten Minute nach dem Öffnen prüft das Programm auch selbst auf eine neue Version und fragt vor dem Herunterladen. Ohne Internet steht neben der Schaltfläche <b>Offline</b>. Nach jedem Update öffnet sich das Fenster <b>Neuigkeiten</b>.</li>
<li>Am Desktop passt das Programm auf jedem Bildschirm auf eine Seite, ohne Scrollen. Markierungen, Messungen und DICOM-Tags stehen in einem Seitenfeld, das die Schaltfläche <b>Markierungen / Tags</b> in der Werkzeugleiste öffnet.</li>
<li>Registerkarte <b>RT</b>: zeigt Konturen der RT-Struktur auf dem CT, legt die RT-Dosis farbig oder als Isodosenlinien darüber und berechnet das DVH (Dosis-Volumen-Histogramm) der Strukturen.</li>
<li>Zeigt PET-Werte als SUV (SUVbw). Die Werkzeuge <b>Ellipse</b> und <b>Kugel</b> messen Mittelwert, Standardabweichung, SUVmax und Volumen.</li>
<li>Die Schaltfläche <b>Abspielen</b> spielt die Schichten automatisch ab. <b>Schichtdicke</b> in den Einstellungen zeigt Mittelwert, MIP und MinIP.</li>
</ul>
<h3>Gut zu wissen</h3>
<ul>
<li>Bilder werden nicht ins Internet hochgeladen. Alles bleibt auf Ihrem Gerät.</li>
<li>Nur zur Ansicht, nicht zur Diagnose. Lassen Sie sich die Befunde von Ihrem Arzt erklären.</li>
<li>Tippen Sie auf iPhone und iPad in der Dateien-App auf die Datei, öffnet sich eine Vorschau und die Bilder werden nicht gelesen. Öffnen Sie die Datei mit Safari oder Chrome.</li>
</ul>`},
ko:{title:"DICOM 뷰어",sub:VER+" · CT, MR, X선, PET 영상을 브라우저에서 여는 단일 파일 프로그램입니다. 설치와 인터넷이 필요 없습니다.",btn:"확인, 시작하기",
sign:`의학물리학자 Yemliha Enes Tüten이 개발했습니다. 오픈 소스이며 무료로 사용할 수 있습니다. 문의: <a href="mailto:${MAIL}">${MAIL}</a>`,
body:`<h3>사용 가능한 환경</h3>
<p>Windows, Mac, Android 휴대폰과 태블릿, iPhone과 iPad. Chrome, Safari, Edge, Firefox에서 열립니다.</p>
<h3>사용 방법</h3>
<ol>
<li>상단의 <b>ZIP 추가</b> 버튼을 눌러 DICOM 파일 또는 모든 파일이 들어 있는 ZIP 파일 하나를 선택하세요. 폴더째 불러오려면 <b>폴더 추가</b> 버튼을 누르세요.</li>
<li>원하는 만큼 새 파일을 추가할 수 있습니다. 추가한 시리즈는 기존 시리즈 옆에 그대로 남습니다. <b>이미지 제거</b> 버튼을 누르면 모든 이미지와 마커가 제거됩니다. 새 환자로 넘어갈 때 이렇게 하세요.</li>
<li>시리즈 목록에는 각 시리즈의 썸네일이 표시됩니다. 선택하려면 썸네일을 누르세요.</li>
<li><b>레이아웃</b> 목록에서 격자를 선택하세요(1×1, 2×2, 3×3, 4×4, 6×6). 각 칸에 서로 다른 시리즈가 표시됩니다.</li>
<li>시리즈의 썸네일을 잡고 원하는 칸으로 끌어다 놓으세요. 휴대폰에서는 썸네일을 잠시 길게 누른 뒤 끌어 주세요. 칸의 아이콘을 눌러 시리즈를 선택할 수도 있습니다.</li>
<li>마우스나 손가락으로 슬라이스를 넘기세요. 칸을 두 번 탭하면 해당 시리즈가 3개 평면으로 열립니다.</li>
<li>PET과 CT가 따로 표시될 때 <b>융합</b> 버튼을 누르면 두 시리즈가 겹쳐집니다.</li>
<li><b>도움말</b> 버튼 옆의 목록에서 인터페이스 언어를 선택하세요(17개 언어).</li>
</ol>
<h3>할 수 있는 일</h3>
<ul>
<li>축상, 관상, 시상의 세 평면을 동시에 표시합니다. 선택한 평면은 크게 표시됩니다.</li>
<li>시리즈 패널에 모든 시리즈를 썸네일과 함께 나열합니다. 여러 파일이나 ZIP을 차례로 추가할 수 있습니다.</li>
<li>격자에서 시리즈를 따로 표시하고 같은 위치의 슬라이스를 함께 넘깁니다.</li>
<li>로컬라이저 선을 표시합니다. 예를 들어 한 칸에 시상 시리즈, 다른 칸에 축상 시리즈가 있으면 한쪽을 넘길 때 현재 위치가 다른 칸에 선으로 나타납니다.</li>
<li>확대, 축소, 이동을 할 수 있습니다.</li>
<li>윈도우 레벨과 폭(대비)을 조절합니다. CT, MR, PET용 프리셋이 준비되어 있습니다.</li>
<li>자로 두 점 사이의 거리를 측정합니다.</li>
<li>중요한 위치에 마커를 찍습니다. 모든 마커는 이미지 이름과 함께 페이지 아래쪽에 나열됩니다. 카드의 ×로 시리즈를 닫아도 마커는 남습니다. 마커를 누르면 시리즈가 다시 열리고 해당 슬라이스로 이동합니다.</li>
<li>PET과 CT를 수동으로 정렬해 융합을 표시합니다. 정렬 도구로 끌거나 mm 단위로 이동할 수 있습니다.</li>
<li>17개 언어로 인터페이스를 제공합니다.</li>
<li><b>각도</b> 버튼은 모든 화면의 가장자리에 0–360° 각도 눈금을 표시합니다. 장비 목록에서 Varian(180° 아래) 또는 Elekta(0° 아래)를 선택하세요.</li>
<li>마우스를 버튼 위에 올리면 기능 설명이 표시됩니다. <b>초기 화면</b> 버튼은 파일을 처음 불러왔을 때의 화면, 즉 모든 시리즈가 개별 칸에 열린 상태로 되돌립니다.</li>
<li>단일 파일로도 웹 주소에서도 오프라인으로 작동합니다. <b>업데이트</b> 버튼(데스크톱은 위쪽 막대, 휴대폰은 페이지 아래쪽)이 새 버전을 다운로드합니다. 단일 파일로 열었을 때는 새 버전이 <i>DICOM GÖRÜNTÜLEYİCİ_날짜_버전.html</i> 이름으로 저장됩니다. 프로그램을 연 후 처음 1분 동안은 프로그램이 스스로도 새 버전을 확인하고, 발견하면 다운로드 전에 묻습니다. 인터넷이 없으면 버튼 옆에 <b>오프라인</b>이 표시됩니다. 업데이트할 때마다 <b>새로운 기능</b> 창이 열립니다.</li>
<li>데스크톱에서는 어떤 화면에서도 한 페이지에 맞춰져 스크롤이 필요 없습니다. 마커, 측정값, DICOM 태그는 도구 모음의 <b>마커 / 태그</b> 버튼으로 여는 측면 패널에 있습니다.</li>
<li><b>RT</b> 탭: CT 위에 RT 구조 윤곽을 표시하고, RT 선량을 컬러 또는 등선량선으로 겹쳐 보여 주며, 구조별 DVH(선량-체적 히스토그램)를 계산합니다.</li>
<li>PET 값을 SUV(SUVbw)로 표시합니다. <b>타원</b>과 <b>구</b> 도구로 평균, 표준편차, SUVmax, 체적을 측정합니다.</li>
<li><b>재생</b> 버튼으로 슬라이스를 자동 재생합니다. 설정의 <b>슬랩</b>으로 평균, MIP, MinIP를 표시합니다.</li>
</ul>
<h3>알아 두세요</h3>
<ul>
<li>이미지는 인터넷에 업로드되지 않습니다. 모든 데이터는 사용자의 기기에 남습니다.</li>
<li>진단용이 아니라 열람용입니다. 해석은 담당 의사와 상의하세요.</li>
<li>iPhone과 iPad에서 파일 앱의 파일을 탭하면 미리보기가 열려 이미지를 읽을 수 없습니다. 파일을 Safari 또는 Chrome으로 여세요.</li>
</ul>`},
ja:{title:"DICOM ビューア",sub:VER+" · CT、MR、X線、PET画像をブラウザで開く単一ファイルのプログラムです。インストールもインターネットも不要です。",btn:"了解、開始",
sign:`医学物理士 Yemliha Enes Tüten が開発しました。オープンソースで無料でご利用いただけます。連絡先：<a href="mailto:${MAIL}">${MAIL}</a>`,
body:`<h3>動作環境</h3>
<p>Windows、Mac、Androidのスマートフォンとタブレット、iPhone、iPad。Chrome、Safari、Edge、Firefoxで開けます。</p>
<h3>使い方</h3>
<ol>
<li>上部の<b>ZIPを追加</b>ボタンを押して、DICOMファイル、またはそれらをすべて含む1つのZIPファイルを選択します。フォルダごと読み込むには<b>フォルダを追加</b>ボタンを押します。</li>
<li>新しいファイルはいくつでも追加できます。追加したシリーズは以前のシリーズの横に残ります。<b>画像を削除</b>ボタンを押すと、すべての画像とマーカーが削除されます。新しい患者に切り替えるときはこの操作を行います。</li>
<li>シリーズ一覧には各シリーズのサムネイルが表示されます。選択するにはサムネイルをタップします。</li>
<li><b>レイアウト</b>のリストからグリッドを選択します（1×1、2×2、3×3、4×4、6×6）。各セルに別々のシリーズが表示されます。</li>
<li>シリーズのサムネイルをつかんで、好きなセルにドラッグします。スマートフォンではサムネイルを少し長押ししてからドラッグします。セル内のアイコンをタップしてシリーズを選ぶこともできます。</li>
<li>マウスまたは指でスライスをスクロールします。セルをダブルタップすると、そのシリーズが3断面で開きます。</li>
<li>PETとCTが別々に表示されている状態で<b>フュージョン</b>ボタンを押すと、2つのシリーズが重なります。</li>
<li><b>ヘルプ</b>ボタンの横のリストから表示言語を選択します(17言語)。</li>
</ol>
<h3>できること</h3>
<ul>
<li>アキシャル、コロナル、サジタルの3断面を同時に表示します。選択した断面は大きく表示されます。</li>
<li>シリーズパネルにすべてのシリーズをサムネイル付きで一覧表示します。複数のファイルやZIPを続けて追加できます。</li>
<li>グリッドでシリーズを別々に表示し、同じ位置のスライスをまとめてスクロールします。</li>
<li>ローカライザ線を表示します。たとえば一方のセルにサジタル、もう一方にアキシャルのシリーズがある場合、一方をスクロールすると現在位置が他方に線で表示されます。</li>
<li>拡大、縮小、パンができます。</li>
<li>ウィンドウレベルと幅（コントラスト）を調整します。CT、MR、PET用のプリセットが用意されています。</li>
<li>定規で2点間の距離を測定します。</li>
<li>重要な位置にマーカーを置きます。すべてのマーカーは画像名とともにページ下部に一覧表示されます。カードの×でシリーズを閉じてもマーカーは残ります。マーカーを押すとシリーズが再び開き、そのスライスへ移動します。</li>
<li>PETとCTを手動で位置合わせし、フュージョンを表示します。位置合わせツールでドラッグするか、mm単位でシフトできます。</li>
<li>17言語のインターフェースに対応しています。</li>
<li><b>角度</b>ボタンは、すべてのビューの端に0〜360°の角度目盛りを表示します。装置のリストからVarian（180°が下）またはElekta（0°が下）を選択します。</li>
<li>ボタンにマウスを重ねると、その機能が表示されます。<b>初期表示</b>ボタンは、ファイルを最初に読み込んだときの表示、つまりすべてのシリーズが別々のセルに開いた状態に戻します。</li>
<li>単一ファイルでもWebアドレスからでもオフラインで動作します。<b>更新</b>ボタン（デスクトップは上部バー、スマートフォンはページ下部）で新しいバージョンをダウンロードします。単一ファイルとして開いた場合、新しいバージョンは<i>DICOM GÖRÜNTÜLEYİCİ_日付_バージョン.html</i>という名前で保存されます。起動後の最初の1分間はプログラム自身も新しいバージョンを確認し、見つかるとダウンロード前に確認します。インターネットがないとボタンの横に<b>オフライン</b>と表示されます。更新のたびに<b>新機能</b>ウィンドウが開きます。</li>
<li>デスクトップではどの画面でも1ページに収まり、スクロールは不要です。マーカー、計測、DICOMタグはツールバーの<b>マーカー / タグ</b>ボタンで開くサイドパネルにあります。</li>
<li><b>RT</b>タブ：CT上にRTストラクチャの輪郭を表示し、RT線量をカラーまたは等線量曲線で重ね、ストラクチャごとのDVH(線量体積ヒストグラム)を計算します。</li>
<li>PETの値をSUV(SUVbw)で表示します。<b>楕円</b>と<b>球</b>ツールで平均、標準偏差、SUVmax、体積を計測します。</li>
<li><b>再生</b>ボタンでスライスを自動再生します。設定の<b>スラブ</b>で平均、MIP、MinIPを表示します。</li>
</ul>
<h3>ご注意</h3>
<ul>
<li>画像はインターネットにアップロードされません。すべてお使いの端末内にとどまります。</li>
<li>診断用ではなく閲覧専用です。読影・解釈は医師にご相談ください。</li>
<li>iPhoneとiPadで「ファイル」アプリのファイルをタップするとプレビューが開き、画像を読み込めません。ファイルはSafariまたはChromeで開いてください。</li>
</ul>`},
ru:{title:"DICOM-ПРОСМОТРЩИК",sub:VER+" · Программа в одном файле, открывающая изображения КТ, МРТ, рентгена и ПЭТ в браузере. Установка и интернет не нужны.",btn:"Понятно, начать",
sign:`Разработал медицинский физик Yemliha Enes Tüten. Открытый исходный код, бесплатное использование. Контакты: <a href="mailto:${MAIL}">${MAIL}</a>`,
body:`<h3>Где работает</h3>
<p>Windows, Mac, телефоны и планшеты Android, iPhone и iPad. Открывается в Chrome, Safari, Edge и Firefox.</p>
<h3>Как пользоваться</h3>
<ol>
<li>Нажмите кнопку <b>Добавить ZIP</b> вверху и выберите файлы DICOM или один ZIP-файл, содержащий все файлы. Чтобы загрузить папку целиком, нажмите кнопку <b>Добавить папку</b>.</li>
<li>Можно добавлять сколько угодно новых файлов. Добавленные серии остаются рядом с предыдущими. Кнопка <b>Удалить изображения</b> удаляет все изображения вместе с метками. Так переходят к новому пациенту.</li>
<li>В списке серий показана миниатюра каждой серии. Чтобы выбрать серию, нажмите на её миниатюру.</li>
<li>Выберите сетку в списке <b>Раскладка</b> (1×1, 2×2, 3×3, 4×4, 6×6). В каждой ячейке показана отдельная серия.</li>
<li>Возьмите серию за миниатюру и перетащите в любую ячейку. На телефоне миниатюру нужно немного подержать, а затем перетащить. Серию можно также выбрать, нажав значок в ячейке.</li>
<li>Листайте срезы мышью или пальцем. Двойное нажатие на ячейку открывает эту серию в 3 плоскостях.</li>
<li>Пока ПЭТ и КТ показаны отдельно, нажмите кнопку <b>Слияние</b>. Две серии будут наложены друг на друга.</li>
<li>Язык интерфейса выбирается в списке рядом с кнопкой <b>Справка</b> (17 языков).</li>
</ol>
<h3>Возможности</h3>
<ul>
<li>Показывает сразу три плоскости: аксиальную, корональную и сагиттальную. Выбранная плоскость отображается крупно.</li>
<li>Выводит в панели серий все серии с миниатюрами. Можно последовательно добавлять несколько файлов или ZIP-архивов.</li>
<li>Показывает серии раздельно в сетке и листает срезы в одинаковой позиции одновременно.</li>
<li>Показывает линию локализатора. Например, если в одной ячейке сагиттальная серия, а в другой аксиальная, то при листании одной ваше положение отображается линией в другой.</li>
<li>Увеличивает, уменьшает и сдвигает изображение.</li>
<li>Регулирует уровень и ширину окна (контраст). Есть готовые пресеты для КТ, МР и ПЭТ.</li>
<li>Измеряет расстояние между двумя точками линейкой.</li>
<li>Ставит метки в важных местах. Все метки перечислены внизу страницы вместе с названием изображения. Если закрыть серию крестиком на её карточке, метки сохраняются. Нажатие на метку снова открывает серию и переходит к нужному срезу.</li>
<li>Вручную совмещает ПЭТ и КТ и показывает слияние. Можно перетаскивать инструментом «Совместить» или сдвигать в мм.</li>
<li>Интерфейс доступен на 17 языках.</li>
<li>Кнопка <b>Угол</b> показывает шкалу углов 0–360° по краям всех изображений. В списке аппаратов выберите Varian (180° внизу) или Elekta (0° внизу).</li>
<li>При наведении мыши на кнопку показывается, для чего она нужна. Кнопка <b>Исходный вид</b> возвращает экран к виду при первой загрузке файла: все серии открыты в отдельных ячейках.</li>
<li>Работает офлайн и как отдельный файл, и по веб-адресу. Кнопка <b>Обновить</b> (на компьютере вверху, на телефоне внизу страницы) скачивает новую версию. При открытии как отдельного файла новая версия сохраняется под именем <i>DICOM GÖRÜNTÜLEYİCİ_дата_версия.html</i>. В первую минуту после запуска программа также сама проверяет наличие новой версии и спрашивает перед скачиванием. Без интернета рядом с кнопкой появляется <b>Офлайн</b>. После каждого обновления открывается окно <b>Что нового</b>.</li>
<li>На компьютере программа помещается на одну страницу на любом экране, без прокрутки. Метки, измерения и DICOM-теги находятся в боковой панели, которую открывает кнопка <b>Метки / Теги</b> на панели инструментов.</li>
<li>Вкладка <b>RT</b>: показывает контуры RT-структур на КТ, накладывает RT-дозу цветом или изодозами и рассчитывает DVH (гистограмму доза-объём) для структур.</li>
<li>Показывает значения PET в SUV (SUVbw). Инструменты <b>Эллипс</b> и <b>Сфера</b> измеряют среднее, стандартное отклонение, SUVmax и объём.</li>
<li>Кнопка <b>Воспроизвести</b> листает срезы автоматически. <b>Толстый срез</b> в настройках показывает Среднее, MIP и MinIP.</li>
</ul>
<h3>Важно знать</h3>
<ul>
<li>Изображения не загружаются в интернет. Всё остаётся на вашем устройстве.</li>
<li>Только для просмотра, не для постановки диагноза. За заключением обратитесь к врачу.</li>
<li>На iPhone и iPad при нажатии на файл в приложении «Файлы» открывается предпросмотр, и изображения не читаются. Откройте файл в Safari или Chrome.</li>
</ul>`}
};
const FOOT={
tr:['Dosyalar yalnızca tarayıcında işlenir, hiçbir yere gönderilmez. Tanı amaçlı kullanılamaz.','Fare: tekerlek kesit değiştirir, Ctrl + tekerlek yakınlaştırır, sağ tuş kontrastı, orta tuş kaydırmayı yönetir.','Dokunmatik: seçili araçla sürükleyin, iki parmakla yakınlaştırın. Kontrast ve füzyon için Ayarlar düğmesine basın. Dosya seçerken birden çok dosya için sağ üstteki ··· menüsünden Seç, sonra Tümünü Seç yapın. Daha kolayı: klasörü Dosyalar uygulamasında sıkıştırıp tek ZIP seçmek.'],
en:['Files are processed only in your browser and are never uploaded. Not for diagnostic use.','Mouse: the wheel changes slices, Ctrl + wheel zooms, the right button adjusts contrast and the middle button pans.','Touch: drag with the selected tool and pinch to zoom. Use the Settings button for contrast and fusion. To pick several files, use the ··· menu at the top right, choose Select, then Select All. Easier: zip the folder in the Files app and pick the single ZIP.'],
de:['Dateien werden nur in Ihrem Browser verarbeitet und nirgendwohin gesendet. Nicht für diagnostische Zwecke.','Maus: Mausrad wechselt die Schicht, Strg + Mausrad zoomt, rechte Taste steuert den Kontrast, mittlere Taste verschiebt das Bild.','Touch: Mit dem gewählten Werkzeug ziehen und mit zwei Fingern zoomen. Kontrast und Fusion über die Schaltfläche Einstellungen. Mehrere Dateien wählen: oben rechts ··· > Auswählen > Alle auswählen. Einfacher: Ordner in der Dateien-App komprimieren und die einzelne ZIP wählen.'],
ko:["파일은 브라우저에서만 처리되며 어디에도 전송되지 않습니다. 진단 용도로 사용할 수 없습니다.", "마우스: 휠은 슬라이스를 넘기고, Ctrl + 휠은 확대하며, 오른쪽 버튼은 대비를, 가운데 버튼은 이동을 조절합니다.", "터치: 선택한 도구로 끌고 두 손가락으로 확대하세요. 대비와 융합은 설정 버튼을 누르세요. 여러 파일을 선택하려면 오른쪽 위 ··· 메뉴에서 선택, 그다음 전체 선택을 누르세요. 더 쉬운 방법은 파일 앱에서 폴더를 압축하여 ZIP 하나를 선택하는 것입니다."],
ja:["ファイルはブラウザ内でのみ処理され、どこにも送信されません。診断目的には使用できません。", "マウス：ホイールでスライスを切り替え、Ctrl＋ホイールでズーム、右ボタンでコントラスト、中ボタンでパンを操作します。", "タッチ：選択したツールでドラッグし、2本指でズームします。コントラストとフュージョンは設定ボタンを押してください。複数のファイルを選ぶには、右上の「···」メニューから「選択」、続けて「すべて選択」を押します。より簡単な方法は、「ファイル」アプリでフォルダを圧縮し、1つのZIPを選ぶことです。"],
ru:["Файлы обрабатываются только в вашем браузере и никуда не отправляются. Не предназначено для диагностики.", "Мышь: колесо листает срезы, Ctrl + колесо масштабирует, правая кнопка меняет контраст, средняя кнопка сдвигает изображение.", "Сенсорный экран: перетаскивайте выбранным инструментом и масштабируйте двумя пальцами. Контраст и слияние находятся за кнопкой «Настройки». Чтобы выбрать несколько файлов, откройте меню ··· вверху справа, нажмите «Выбрать», затем «Выбрать все». Проще заархивировать папку в приложении «Файлы» и выбрать один ZIP."]
};

/* ---------- Yenilikler penceresi: her sürümde 6 dilde güncellenir ---------- */
const NEWS={
tr:{title:'Yenilikler',hide:'Bir daha gösterme',btn:'Tamam',items:[
 "Arayüz artık <b>17 dilde</b>: İspanyolca, Fransızca, Portekizce, İtalyanca, Çince, Arapça, Farsça, Azerbaycanca, Ukraynaca, Lehçe ve Hintçe eklendi. Arapça ve Farsçada sayfa sağdan sola gösterilir.",
 "Yeni <b>RT</b> sekmesi: RT yapı (RTSTRUCT) konturları BT üzerinde renkleriyle görünür, tek tek açılıp kapatılır. RT doz (RTDOSE) BT üzerinde renkli ya da izodoz çizgileriyle gösterilir.",
 "<b>DVH hesapla</b>: gösterilen yapılar için kümülatif doz-hacim histogramı, hacim, Dmin, Dort, Dmaks, D98, D95, D50, D2 ve referans doza göre V95% ile V100%. Tablo CSV olarak kopyalanır.",
 "PET değerleri dosyadaki kilo, enjekte doz ve zamanla <b>SUV</b> (SUVbw) olarak gösterilir. Dosyada kilo yoksa Ayarlar bölümünde <b>Kilo</b> girilir.",
 "<b>Elips</b> aracı: alan, ortalama, standart sapma, en düşük ve en yüksek değer. Füzyonda PET için SUVmaks ve SUVort da yazar. <b>Küre</b> aracı: merkeze tıklayıp yarıçapı sürükleyin, 3B SUVmaks ve hacim hesaplanır.",
 "<b>Oynat</b> düğmesi kesitleri otomatik oynatır (Boşluk tuşu). Ayarlar bölümünde <b>Kalın kesit</b> ile Ortalama, MIP ve MinIP gösterimi.",
 "Etiketler sekmesinde <b>Kopyala</b> düğmesi. Kısayollar: E elips, K küre, I ters çevir."]},
en:{title:"What's new",hide:"Don't show again",btn:'OK',items:[
 "The interface is now in <b>17 languages</b>: Spanish, French, Portuguese, Italian, Chinese, Arabic, Persian, Azerbaijani, Ukrainian, Polish and Hindi were added. In Arabic and Persian the page is shown right to left.",
 "New <b>RT</b> tab: RT structure (RTSTRUCT) contours appear on the CT in their colours and can be switched on and off one by one. RT dose (RTDOSE) is shown on the CT as a colour wash or as isodose lines.",
 "<b>Calculate DVH</b>: cumulative dose-volume histogram for the shown structures with volume, Dmin, Dmean, Dmax, D98, D95, D50, D2 and V95% and V100% of the reference dose. The table can be copied as CSV.",
 "PET values are shown as <b>SUV</b> (SUVbw) using the weight, injected dose and times in the file. If the file has no weight, enter it in <b>Weight</b> under Settings.",
 "<b>Ellipse</b> tool: area, mean, standard deviation, minimum and maximum. In fusion it also shows SUVmax and SUVmean for the PET. <b>Sphere</b> tool: click the centre and drag the radius to get 3D SUVmax and volume.",
 "The <b>Play</b> button plays the slices automatically (Space key). <b>Slab</b> in Settings gives Average, MIP and MinIP views.",
 "A <b>Copy</b> button in the Tags tab. Shortcuts: E ellipse, K sphere, I invert."]},
de:{title:'Neuigkeiten',hide:'Nicht mehr anzeigen',btn:'OK',items:[
 "Die Oberfläche gibt es jetzt in <b>17 Sprachen</b>: Spanisch, Französisch, Portugiesisch, Italienisch, Chinesisch, Arabisch, Persisch, Aserbaidschanisch, Ukrainisch, Polnisch und Hindi kamen hinzu. Auf Arabisch und Persisch wird die Seite von rechts nach links angezeigt.",
 "Neue Registerkarte <b>RT</b>: Konturen der RT-Struktur (RTSTRUCT) erscheinen farbig auf dem CT und lassen sich einzeln ein- und ausschalten. Die RT-Dosis (RTDOSE) wird auf dem CT farbig oder als Isodosenlinien gezeigt.",
 "<b>DVH berechnen</b>: kumulatives Dosis-Volumen-Histogramm der angezeigten Strukturen mit Volumen, Dmin, Dmittel, Dmax, D98, D95, D50, D2 sowie V95% und V100% der Referenzdosis. Die Tabelle lässt sich als CSV kopieren.",
 "PET-Werte werden mit Gewicht, injizierter Dosis und Zeiten aus der Datei als <b>SUV</b> (SUVbw) angezeigt. Fehlt das Gewicht in der Datei, wird es unter Einstellungen bei <b>Gewicht</b> eingegeben.",
 "Werkzeug <b>Ellipse</b>: Fläche, Mittelwert, Standardabweichung, Minimum und Maximum. In der Fusion auch SUVmax und SUVmittel des PET. Werkzeug <b>Kugel</b>: Mittelpunkt anklicken und Radius ziehen, ergibt 3D-SUVmax und Volumen.",
 "Die Schaltfläche <b>Abspielen</b> spielt die Schichten automatisch ab (Leertaste). <b>Schichtdicke</b> in den Einstellungen bietet Mittelwert, MIP und MinIP.",
 "Schaltfläche <b>Kopieren</b> auf der Registerkarte Tags. Tastenkürzel: E Ellipse, K Kugel, I invertieren."]},
ko:{title:'새로운 기능',hide:'다시 표시하지 않음',btn:'확인',items:[
 "인터페이스가 이제 <b>17개 언어</b>를 지원합니다. 스페인어, 프랑스어, 포르투갈어, 이탈리아어, 중국어, 아랍어, 페르시아어, 아제르바이잔어, 우크라이나어, 폴란드어, 힌디어가 추가되었습니다. 아랍어와 페르시아어에서는 페이지가 오른쪽에서 왼쪽으로 표시됩니다.",
 "새 <b>RT</b> 탭: RT 구조(RTSTRUCT) 윤곽이 CT 위에 고유 색으로 표시되며 하나씩 켜고 끌 수 있습니다. RT 선량(RTDOSE)은 CT 위에 컬러 또는 등선량선으로 표시됩니다.",
 "<b>DVH 계산</b>: 표시된 구조의 누적 선량-체적 히스토그램과 체적, Dmin, Dmean, Dmax, D98, D95, D50, D2, 기준 선량 대비 V95%와 V100%. 표는 CSV로 복사할 수 있습니다.",
 "PET 값은 파일의 체중, 투여 선량, 시간으로 <b>SUV</b>(SUVbw)로 표시됩니다. 파일에 체중이 없으면 설정의 <b>체중</b>에 입력합니다.",
 "<b>타원</b> 도구: 면적, 평균, 표준편차, 최소값과 최대값. 융합에서는 PET의 SUVmax와 SUVmean도 표시합니다. <b>구</b> 도구: 중심을 클릭하고 반지름을 끌면 3D SUVmax와 체적을 계산합니다.",
 "<b>재생</b> 버튼은 슬라이스를 자동으로 넘깁니다(Space 키). 설정의 <b>슬랩</b>으로 평균, MIP, MinIP 표시를 사용할 수 있습니다.",
 "태그 탭에 <b>복사</b> 버튼. 단축키: E 타원, K 구, I 반전."]},
ja:{title:'新機能',hide:'今後表示しない',btn:'OK',items:[
 "インターフェースが<b>17言語</b>に対応しました。スペイン語、フランス語、ポルトガル語、イタリア語、中国語、アラビア語、ペルシア語、アゼルバイジャン語、ウクライナ語、ポーランド語、ヒンディー語を追加しました。アラビア語とペルシア語では右から左に表示されます。",
 "新しい<b>RT</b>タブ：RTストラクチャ(RTSTRUCT)の輪郭がCT上に色付きで表示され、1つずつ表示を切り替えられます。RT線量(RTDOSE)はCT上にカラーまたは等線量曲線で表示されます。",
 "<b>DVHを計算</b>：表示中のストラクチャの累積線量体積ヒストグラムと、体積、Dmin、Dmean、Dmax、D98、D95、D50、D2、基準線量に対するV95%とV100%。表はCSVでコピーできます。",
 "PETの値はファイル内の体重、投与量、時刻から<b>SUV</b>(SUVbw)で表示されます。 ファイルに体重がない場合は設定の<b>体重</b>に入力します。",
 "<b>楕円</b>ツール：面積、平均、標準偏差、最小値、最大値。フュージョンではPETのSUVmaxとSUVmeanも表示します。<b>球</b>ツール：中心をクリックして半径をドラッグすると3DのSUVmaxと体積を計算します。",
 "<b>再生</b>ボタンでスライスを自動再生します(Spaceキー)。設定の<b>スラブ</b>で平均、MIP、MinIPを表示できます。",
 "タグタブに<b>コピー</b>ボタン。ショートカット：E 楕円、K 球、I 反転。"]},
ru:{title:'Что нового',hide:'Больше не показывать',btn:'ОК',items:[
 "Интерфейс теперь доступен на <b>17 языках</b>: добавлены испанский, французский, португальский, итальянский, китайский, арабский, персидский, азербайджанский, украинский, польский и хинди. На арабском и персидском страница отображается справа налево.",
 "Новая вкладка <b>RT</b>: контуры RT-структур (RTSTRUCT) показываются на КТ своими цветами и включаются по отдельности. RT-доза (RTDOSE) показывается на КТ цветом или изодозами.",
 "<b>Рассчитать DVH</b>: кумулятивная гистограмма доза-объём для показанных структур с объёмом, Dmin, Dср, Dmax, D98, D95, D50, D2, а также V95% и V100% от опорной дозы. Таблицу можно скопировать как CSV.",
 "Значения PET показываются как <b>SUV</b> (SUVbw) по весу, введённой активности и времени из файла. Если в файле нет веса, введите его в поле <b>Вес</b> в настройках.",
 "Инструмент <b>Эллипс</b>: площадь, среднее, стандартное отклонение, минимум и максимум. При слиянии также SUVmax и SUVср для PET. Инструмент <b>Сфера</b>: щёлкните центр и потяните радиус, чтобы получить 3D SUVmax и объём.",
 "Кнопка <b>Воспроизвести</b> листает срезы автоматически (пробел). <b>Толстый срез</b> в настройках даёт режимы Среднее, MIP и MinIP.",
 "Кнопка <b>Копировать</b> на вкладке тегов. Клавиши: E эллипс, K сфера, I инверсия."]}
};
/* 11 ek dilin karşılama, yenilikler ve alt bilgi metinleri */
Object.keys(I18N_MORE).forEach(l=>{
  const d=I18N_MORE[l];
  WELCOME[l]={title:d.wel.title,sub:VER+' · '+d.wel.sub,btn:d.wel.btn,sign:d.wel.sign.replace('{MAIL}',`<a href="mailto:${MAIL}">${MAIL}</a>`),body:d.wel.body};
  NEWS[l]=d.news;FOOT[l]=d.foot;
});
function fillNews(){
  const n=NEWS[LANG]||NEWS.tr,t=document.getElementById('nTitle');if(!t)return;
  t.textContent=n.title;
  document.getElementById('nSub').textContent=(BUILD_DATE?BUILD_DATE+' · ':'')+VER;
  document.getElementById('nBody').innerHTML='<ul>'+n.items.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
  document.getElementById('nHideTx').textContent=n.hide;
  const wht=document.getElementById('wHideTx');if(wht)wht.textContent=n.hide;
  document.getElementById('nClose').textContent=n.btn;
}
/* Ana sayfa (#welcome): hero banner, hızlı aksiyonlar, canlı arama/filtre, 17 dilde 6 kategorik kart */
function welBody(b){
  const cats=[
    ['rad','🖥️','Görüntüleme & Radyoloji',[
      'Aksiyal, koronal ve sagital eşzamanlı 3 kesit MPR ve kalın kesit MIP / MinIP',
      '1×1–6×6 ızgara, aynı fiziksel ölçek (mm=mm), lokalizer çizgisi ve 3B dönen MIP',
      'CT, MR, PET, CBCT, US, mamografi ve NIfTI (.nii/.nii.gz) okuma',
      'Füzyon modları: Bindirme, Perde (Split), Dama Tahtası ve 3B Landmark hizalama',
      'Canlı Renk Çubuğu (HU/SUV/Gy), çoklu seri çapraz değer okuma ve Gaussian/Median filtreler',
      'Otomatik kesit oynatma (Cine / Boşluk), 0–360° Varian/Elekta açı skalası ve cetvelle kalibrasyon',
      'Cetvel, açı, elips/küre histogramı, omurga numaralama ve RECIST ölçümü',
      'Renk/kontrast profili, ekran düzenleri (Hanging), çıkarma görüntüsü ve GIF dışa aktarma'
    ]],
    ['rt','🎯','Radyoterapi & TPS',[
      'RTSTRUCT konturlama, otomatik interpolasyon, canlı eşikleme / BODY, 3B marj, Boolean & DSC',
      'RTPLAN ışın/ark çizgileri, izomerkez gösterimi ve gantry/kolimatör açıları',
      'RTDOSE izodoz çizgileri (cGy / % seçimi) ve etkileşimli DVH eğrisi + CSV kopyalama',
      'Doz Farkı (DOSEDIFF) analizi ve Plan A | B ortak doz ölçeği kilitleme',
      'BEV & MLC yaprak oynatıcı ve senkron Plan A | B yan yana doz kıyaslama',
      'Çoklu plan Doz Toplama ve 4D-CT solunum fazları + canlı RTDOSE bindirme',
      'TPS İçin Hazırla (Varian Eclipse & Elekta Monaco) harmonizasyon ve RTSTRUCT dışa aktarma'
    ]],
    ['nm','☢️','Nükleer Tıp & Teranostik',[
      'PET SUVbw, SUL (SUVlbm), Deauville 1–5 skoru ve PERCIST 1.0 + Toplam MTV',
      'Dosyada kilo yoksa elle kilo girişi ile otomatik SUV kalibrasyonu',
      'Teranostik MIRD ve 3B Voksel DVK dozimetrisi (Lu-177 / I-131 → RTDOSE)',
      'SIRT Y-90 LDM ve Tiroid I-131 (Marinelli–Quimby & %RAIU) dozimetrisi',
      'Planar Dinamik NM (Renogram, Mide Boşalma) ve Dinamik PET / Patlak / Bozunma',
      'Dinamik PET / Patlak, Planar Dinamik NM (Renogram) ve DaTscan / Beyin SUVr',
      'Akciğer V/Q 6-Bölge perfüzyon ve Kardiyak 17-Segment AHA Polar Harita'
    ]],
    ['qc','✅','Fizik QC & Sıcak Oda',[
      'Hasta QA (2D/3D Gamma analizi, profil kıyaslama ve geçme oranı)',
      'Portal QA (EPID gamma) ve Film QA (Tomoterapi kalibrasyon & analiz)',
      'Gama Kamera NEMA QC ve PET EARL 1/2 fantom doğrulama',
      'Sıcak Oda QC & Zırhlama (Doz kalibratörü, Mo-99, HVL hesabı)',
      'Fantom & Görüntü QC (NEMA, Gürültü Güç Spektrumu NPS ve SSDE)'
    ]],
    ['priv','🔒','Gizlilik & Tam Anonim Veri',[
      'Tam Anonim Veri (Araştırma): Header, Private tag, tarih ve izlenebilir UID temizliği',
      'Scout, lokalizer, doz raporu ve Secondary Capture serilerini otomatik dışlama',
      'Canlı önizlemede gömülü yazılar (burned-in text) için ROI kutusu veya kenar bandı maskeleme',
      'Kemik korumalı Baş BT Yüz Maskeleme (Deface): Beyin ve kafatasına dokunmadan yüz gizleme',
      'Hızlı Anonim DICOM indir (ZIP) ve DICOM Etiketleri sekmesinde arama/kopyalama/gizleme',
      'Adları gizle düğmesi ile sunumlarda hasta kimliğini ekrandan, PNG ve rapordan kaldırma'
    ]],
    ['tools','🧰','Araçlar, Rapor & Oturum',[
      'Tek tıkla PNG kaydetme, anahtar görüntüler ve yazdırılabilir PDF klinik rapor',
      'Anahtar görüntüler (★) toplu PNG ZIP indirme ve tam ekran Zen okuma modu',
      'Klinik hesaplayıcılar (Gap, Re-RT BED/EQD2, Fleischner, Lung-RADS, Washout)',
      'Önceki tetkikle senkron karşılaştırma ve işaret listesi (tıklayınca kesite gider)',
      'Tüm ölçüm, not ve kullanıcı konturlarını JSON oturumu olarak kaydetme/açma',
      'Tek dosya PWA: İsteğe bağlı manuel Güncelle düğmesi ve 4 arayüz teması'
    ]]
  ];
  const top=`<div class="wel-top">
    <div class="wel-badges">
      <span class="wel-badge">⚡ ${esc(TX('Tek Dosya PWA · 17 Dil · GNU GPLv3'))}</span>
    </div>
    <div class="wel-actions">
      <button class="btn" type="button" id="welOpenDir">📁 ${esc(TX('Klasör aç'))}</button>
      <button class="btn go" type="button" id="welOpenZip" style="min-height:34px;padding:5px 12px">📦 ${esc(TX('ZIP / Dosya ekle'))}</button>
    </div>
  </div>`;
  const pill=(t,d)=>`<div class="wel-pill"><b>${esc(TX(t))}</b>${esc(TX(d))}</div>`;
  const steps=`<div class="wel-steps">${[
    pill('1. Dosya / ZIP / Klasör Yükle','ZIP ekle veya Klasör ekle ile CT, MR, PET, RTSTRUCT, RTPLAN, RTDOSE ve NIfTI (.nii/.nii.gz) dosyalarını anında açın.'),
    pill('2. Kesit, Izgara & 3B MPR','1×1–6×6 ızgara, senkron kaydırma, lokalizer çizgisi, kalın kesit (Ort./MIP/MinIP) ve 3B dönen MIP kullanın.'),
    pill('3. Tamamen Offline & Güvenli','Kurulum, sunucu veya AI yoktur. Tüm veriler yalnızca kendi cihazınızın tarayıcısında işlenir.'),
    pill('4. Platform & 17 Dil Desteği','Windows, Mac, iOS ve Android üzerinde Chrome, Safari, Edge, Firefox ile 17 dilde çalışır.')
  ].join('')}</div>`;
  const tabs=`<div class="wel-bar">
    <input id="welSearch" type="search" placeholder="🔍 ${esc(TX('Özellik ara...'))}">
    <div class="wel-tabs">
      <button type="button" class="wel-tab on" data-cat="all">${esc(TX('Tümü'))}</button>
      ${cats.map(([id,ico,t])=>`<button type="button" class="wel-tab" data-cat="${id}">${ico} ${esc(TX(t))}</button>`).join('')}
    </div>
  </div>`;
  const li=k=>'<li>'+esc(TX(k))+'</li>';
  const grid=`<div class="wel-grid">${cats.map(([id,ico,title,keys])=>`<div class="wel-card" data-cat="${id}"><h4><span>${ico} ${esc(TX(title))}</span><span class="wel-cnt">${keys.length}</span></h4><ul>${keys.map(li).join('')}</ul></div>`).join('')}</div>`;
  const idx=b.lastIndexOf('<h3>');
  const info=idx>=0?`<div class="wel-info">${b.slice(idx)}</div>`:'';
  return top+steps+tabs+grid+info;
}
function fillWelcome(){
  const w=WELCOME[LANG],wb=$('#wBody');
  $('#wTitle').textContent=w.title;$('#wSub').textContent=w.sub;wb.innerHTML=welBody(w.body);$('#wSign').innerHTML=w.sign;$('#wClose').textContent=w.btn;
  const dz=wb.querySelector('#welOpenZip'),dd=wb.querySelector('#welOpenDir'),sr=wb.querySelector('#welSearch');
  if(dz)dz.onclick=()=>{const fi=document.getElementById('fileIn');if(fi)fi.click();};
  if(dd)dd.onclick=()=>{if(typeof openDir==='function')openDir();else{const di=document.getElementById('dirIn');if(di)di.click();}};
  let curCat='all';
  const filter=()=>{
    const q=(sr&&sr.value||'').trim().toLowerCase();
    wb.querySelectorAll('.wel-card').forEach(c=>{
      const catOk=curCat==='all'||c.dataset.cat===curCat;
      let vis=0;
      c.querySelectorAll('li').forEach(l=>{const m=!q||l.textContent.toLowerCase().includes(q);l.hidden=!m;if(m)vis++;});
      c.hidden=!(catOk&&vis>0);
    });
  };
  if(sr)sr.oninput=filter;
  wb.querySelectorAll('.wel-tab').forEach(t=>t.onclick=()=>{
    curCat=t.dataset.cat;
    wb.querySelectorAll('.wel-tab').forEach(x=>x.classList.toggle('on',x===t));
    filter();
  });
}
/* Güncelle düğmesinin yazısı: yeni sürüm varsa "Güncelleme", yoksa "Güncel", henüz bilinmiyorsa "Güncelle" */
let UPD_STATE='';
function setUpdState(v){
  UPD_STATE=v||'';const b=document.getElementById('updBtn');if(!b)return;
  b.textContent=TX(UPD_STATE==='new'?'Güncelleme':UPD_STATE==='ok'?'Güncel':'Güncelle');
  b.classList.toggle('ok',UPD_STATE==='ok');
}
let NET_OFF=false;
function setNetOff(v){NET_OFF=!!v;const e=document.getElementById('offl');if(e)e.hidden=!NET_OFF;}
function fillFooter(){
  const f=FOOT[LANG],ub=$('#updBtn'),uo=$('#updOffLbl'),gt=$('#guideTop'),ts=$('#themeSel');
  $('#foot').innerHTML=`<div class="credit foot-l"><span>${esc(TX('Medikal Fizik Uzmanı'))}</span> Yemliha Enes TÜTEN <a class="mail" href="mailto:${MAIL}">${esc(TX('İletişim'))}: ${MAIL}</a></div><span class="foot-msg" title="${esc(f[0]+' '+f[1])}">${esc(f[0])} <span class="only-mouse">${esc(f[1])}</span><span class="only-touch">${esc(f[2])}</span></span><div class="credit foot-r"><span class="ver">${BUILD_DATE?BUILD_DATE+' · ':''}${VER}</span></div>`;
  if(gt&&typeof GUIDE_BTN!=='undefined'){const t=GUIDE_BTN[LANG]||GUIDE_BTN.en;gt.textContent='📖 '+t;gt.title=t;}
  if(ts){ts.ariaLabel=TX('Tema');ts.title=TX('Arayüz temasını seçer (Tam Siyah OLED, Koyu Antrasit, Klinik Gece veya Aydınlık)');[...ts.options].forEach(op=>{if(!op._tr0)op._tr0=op.textContent;op.textContent=LANG==='tr'?op._tr0:TX(op._tr0);});}
  if(uo){const tx=uo.querySelector('#updOffTx');if(tx)tx.textContent=(LANG==='tr'?'Güncelleme':TX('Güncelleme alma'));uo.title=TX("İşaretliyse program güncelleme için GitHub'a bakmaz; işaret yoksa internet varken yeni sürümü kontrol eder");}
  const r=$('#foot .foot-r');
  if(r){
    if(ub){r.appendChild(ub);setUpdState(UPD_STATE);ub.title=TX(UPD_FILE?'Yalnızca tıklandığında yeni sürüm olup olmadığına bakar ve varsa yeni HTML dosyasını indirir. Arka planda otomatik sorgu yapmaz':'Yalnızca tıklandığında yeni sürüm olup olmadığına bakar; varsa indirir ve programı yeniler. Arka planda otomatik sorgu yapmaz');}
    if(uo){if(ub)ub.after(uo);else r.appendChild(uo);}
    if(gt){const ref=uo||ub;if(ref)ref.after(gt);else r.appendChild(gt);}
    if(ts){const ref2=gt||uo||ub;if(ref2)ref2.after(ts);else r.appendChild(ts);}
    const old=document.getElementById('offl');if(old)old.remove();
    if(ub){const o=document.createElement('span');o.id='offl';o.className='offl';o.textContent=TX('Çevrimdışısınız');o.title=TX('İnternet bağlantısı yok. Güncelleme kontrol edilemiyor. Program bu sürümle çalışmaya devam eder');o.hidden=!NET_OFF;r.appendChild(o);}
  }
}
/* Güncelleme denetimi alt bilgide sürüm numarasının yanında; kılavuz ve tema seçici masaüstünde üst şeritte durur */
const UPD_TOP=matchMedia('(min-width:721px) and (hover:hover),(min-width:721px) and (min-height:521px)');
function placeUpd(){
  const ub=document.getElementById('updBtn'),uo=document.getElementById('updOffLbl'),gt=document.getElementById('guideTop'),ts=document.getElementById('themeSel'),o=document.getElementById('offl');
  const fr=document.querySelector('#foot .foot-r')||document.querySelector('#foot .credit');
  if(fr){
    const ver=fr.querySelector('.ver');
    let prev=ver;
    [ub,uo,o].forEach(el=>{if(!el)return;if(el.parentNode!==fr)fr.appendChild(el);if(prev&&prev.nextElementSibling!==el)prev.after(el);prev=el;});
  }
  const top=UPD_TOP.matches,dst=top?document.querySelector('.top .brand'):fr;if(!dst)return;
  if(top){
    const hb=dst.querySelector('#helpBtn'),tb=dst.querySelector('#themeTopBtn');
    [ts,gt].forEach(el=>{if(el&&el.parentNode!==dst)dst.appendChild(el);});
    if(tb&&ts)tb.before(ts);
    if(hb&&gt)hb.before(gt);
  }else{
    const ref=o||uo||ub||(fr&&fr.querySelector('.ver'));
    let prev=ref;
    [gt,ts].forEach(el=>{if(!el)return;if(el.parentNode!==dst)dst.appendChild(el);if(prev&&prev.nextElementSibling!==el)prev.after(el);prev=el;});
  }
}
(UPD_TOP.addEventListener?UPD_TOP.addEventListener('change',placeUpd):UPD_TOP.addListener(placeUpd));

const TIPS=[
 ["#angBtn","Tüm kesitlerin kenarında 0-360° açı skalasını gösterir ya da gizler"],
 ["#angDev","Cihaz seçimi: Varian'da 180° görüntünün altında, Elekta'da 0° altında yer alır"],
 ["#helpBtn","Kullanım kılavuzunu ve özellik listesini açar"],
 ["#mkBtn","İşaretler, ölçümler ve DICOM etiketleri panelini açar ya da kapatır"],
 ["#sideX","Paneli kapatır"],
 ["#uaYes","Yeni sürümü indirip kaydeder"],
 ["#uaNo","Şimdilik indirmez. Daha sonra Güncelle düğmesiyle indirebilirsiniz"],
 ["#nClose","Yenilikler penceresini kapatır"],
 ["#rtFilmBtn","Film QA: Tomoterapi film testlerini (ışın düzlemi, alan merkezi, MLC, tavan lazeri) TIFF taramasından analiz eder, TG-148 toleransıyla karşılaştırır ve rapor üretir."],
 ["#rtQaBtn","Hasta QA: PTW VeriSoft ölçümünü (.mcc) hesaplanan RTDOSE ile gamma analiziyle karşılaştırır. Ölçüm düzlemi otomatik eşleştirilir, kriterler ayarlanır, VeriSoft benzeri rapor üretir."],
 ["#dvhTopBtn","Ekrandaki doz ve aynı BT'nin yapı setiyle doz-hacim histogramını (DVH) açar. Yapay zekâ ile çizilmiş setler, onaylı set varsa başta gizlidir; RT sekmesinden açılabilir."],
 ["#rtSumBtn","Aynı BT'deki planları doğrudan, farklı BT'deki planları otomatik rijit füzyonla toplar (fiziksel ya da EQD2)."],
["#sumTopBtn","Aynı BT'deki planları doğrudan, farklı BT'deki planları otomatik rijit füzyonla toplar (fiziksel ya da EQD2)."],
 ["#doseQ","Yazdığınız dozu (cGy) ve üstünü alan bölgeyi gösterir, o dozun izodoz çizgisini çizer. Boş bırakınca tüm doz görünür. Doz gösterilirken görüntü üzerinde rakam tuşlarına basmak bu kutuya yazar. Gy için sonuna Gy yazın (ör. 28,5 Gy)."],
 ["#nHide","İşaretlenirse bu sürümün yenilikleri bir daha gösterilmez"],
 ["#wHide","İşaretlenirse karşılama penceresi açılışta bir daha gösterilmez (Yardım düğmesinden her zaman açılabilir)"],
 ["#langSel","Arayüz dilini seçin"],
 ["#seriesSel","Görüntülenecek seriyi seçer"],
 ["#layoutSel","Ekranı 3 kesite ya da 1×1'den 6×6'ya kadar seri ızgarasına böler"],
 ["[data-tool=\"cross\"]","Çapraz (C): tıkladığınız noktayı üç kesitte birden gösterir"],
 ["[data-tool=\"wl\"]","Kontrast (W): sürükleyerek parlaklığı ve kontrastı değiştirir. Sağa sürükleme genişliği, yukarı sürükleme merkezi ayarlar"],
 ["[data-tool=\"scroll\"]","Kesit (S): sürükleyerek kesitler arasında gezer. Fare tekerleği de aynı işi yapar"],
 ["[data-tool=\"zoom\"]","Yakınlaştır (Z): sürükleyerek görüntüyü büyütür ya da küçültür"],
 ["[data-tool=\"pan\"]","Kaydır (P): görüntüyü sürükleyerek taşır"],
 ["[data-tool=\"ruler\"]","Cetvel (R): iki nokta arasını sürükleyerek mesafeyi mm olarak ölçer"],
 ["[data-tool=\"mark\"]","İşaretle (M): tıkladığınız noktaya numaralı bir işaret koyar"],
 ["#alignBtn","Hizala (A): PET kaplamasını sürükleyerek BT ile elle hizalar"],
 ["#advBtn","Kontrast, renk, kaplama ve hizalama ayarlarını açar ya da kapatır"],
 ["#preset","Hazır pencere ayarını seçer (BT, CBCT, MR ya da PET için)"],
 ["#wwR","Pencere genişliği: büyüdükçe kontrast azalır, daha geniş yoğunluk aralığı görünür"],
 ["#wlR","Pencere merkezi: görüntünün hangi yoğunluk düzeyine odaklanıldığını belirler"],
 ["#cmap","Görüntünün renk haritasını seçer (BT, CBCT, MR, PET)"],
 ["#profBtn","Renk paleti, kontrast eğrisi (Sigmoid, GSDF), netlik ve özel profil düzenleyiciyi açar"],
 ["#cprofTopBtn","BT, CBCT, MR ve PET için renk paleti, kontrast eğrisi (Sigmoid, GSDF), netlik ve özel profil düzenleyiciyi açar"],
 ["#curveSel","Kontrast eğrisi: Doğrusal (BT), Sigmoid (MR/PET net), S-Eğrisi Güçlü (CBCT), DICOM GSDF veya Logaritmik"],
 ["#sharpR","Netlik: kenar keskinliğini artırır (ham DICOM değerlerini değiştirmez)"],
 ["#gamR","Gama: orta tonların parlaklığını değiştirir"],
 ["#inv","Siyah ile beyazı birbiriyle değiştirir"],
 ["#ovSel","PET gibi ikinci bir seriyi taban görüntünün üstüne bindirir"],
 ["#ovCmap","Kaplamanın renk haritasını seçer"],
 ["#ovA","Kaplamanın saydamlığını ayarlar"],
 ["#ovLo","Kaplamada gösterilecek en düşük değer"],
 ["#ovHi","Kaplamada gösterilecek en yüksek değer"],
 ["#ovAuto","Kaplama değer aralığını görüntüden otomatik hesaplar"],
 ["#offX","Kaplamayı sağa sola mm cinsinden kaydırır"],
 ["#offY","Kaplamayı öne arkaya mm cinsinden kaydırır"],
 ["#offZ","Kaplamayı yukarı aşağı mm cinsinden kaydırır"],
 ["#offStep","Ok düğmelerinin her basışta kaydıracağı mm miktarı"],
 ["#offReset","Kaplama kaydırmasını sıfırlar"],
 ["#tbMarks","Konulan işaretleri ve ölçümleri listeler"],
 ["#tbTags","Dosyanın DICOM etiketlerini (başlık bilgilerini) gösterir"],
 ["#mkCopy","İşaretleri ve ölçümleri CSV olarak panoya kopyalar"],
 ["#mkClear","Bu seriye ait tüm işaret ve ölçümleri siler"],
 ["[data-tool=\"ell\"]","Elips (E): sürükleyerek elips çizer. Alan, ortalama, standart sapma, en düşük ve en yüksek değeri yazar. PET'te SUV verir"],
 ["[data-tool=\"sph\"]","Küre (K): merkeze tıklayıp yarıçapı sürükleyin. 3B ortalama, SUVmaks, PERCIST SUVpeak (1 cm³, r = 6,2 mm), MTV, TLG ve hacim hesaplanır. < 1 cm³ lezyonlarda SUVpeak ve SUVmaks birlikte değerlendirilmelidir"],
 ["#cineBtn","Etkin görünümde kesitleri otomatik oynatır ya da durdurur. Kısayol: Boşluk"],
 ["#fps","Oynatma hızı (kare/sn)"],
 ["#slabT","Kalın kesit kalınlığı (mm). 0 ince kesittir"],
 ["#slabMode","Kalın kesit gösterimi: Ortalama, MIP (en yüksek) ya da MinIP (en düşük)"],
 ["#filtSel","Ekran katmanı yumuşatma filtresi (Gauss veya 3×3 Medyan; ham DICOM değerlerini değiştirmez)"],
 ["#cbChk","Ana görünümde canlı HU/SUV/Gy renk ölçeği çubuğunu gösterir"],
 ["#sameScaleChk","Izgaradaki tüm serileri aynı fiziksel ölçekte (mm = mm) gösterir"],
 ["#fusMode","Füzyon gösterim modu: Bindirme, Perde (Split-Curtain) veya Dama tahtası"],
 ["#rtPlanCmpBtn","İki planın doz dağılımını yan yana ve A−B fark haritasıyla senkron karşılaştırır"],
 ["#rtBevBtn","RTPLAN alanlarını Beam's Eye View ve dinamik MLC yaprak oynatıcısı ile gösterir"],
 ["#rtRoiOpsBtn","Konturlara 3B Öklidyen marj, Boolean (birleştir/kesiştir/çıkar) ve DSC/HD95 karşılaştırma uygular"],
 ["#rtThreshBtn","Canlı HU/SUV eşikleme, BT+PET ikili eşikleme veya tek tıkla otomatik BODY konturu üretir"],
 ["#rtExpRtsBtn","Yüklü ve çizili yapıları standart DICOM RTSTRUCT (.dcm) olarak indirir"],
 ["#rtTpsHarmBtn","Varian Eclipse ve Elekta Monaco için sıkıştırılmamış 16-bit Explicit VR LE temiz DICOM dışa aktarımı (Enhanced açma, karışık yönelim ayırma, eksik/geçersiz etiket düzeltme)"],
 ["#tbRT","RT yapıları, doz ve DVH"],
 ["#rtDoseOv","Doz dağılımını BT üzerinde renkli gösterir"],
 ["#doseMode","Doz gösterimi: renkli, izodoz çizgileri ya da ikisi"],
 ["#refDose","İzodoz yüzdeleri ve V95%/V100% için referans doz (Gy). Boşsa en yüksek doz kullanılır"],
 ["#dvhBtn","Gösterilen yapılar için kümülatif DVH hesaplar"],
 ["#tagCopy","Görünen etiketleri panoya kopyalar"],
 ["#dvhCopy","DVH tablosunu ve eğrilerini CSV olarak panoya kopyalar"],
 ["#kgIn","Bu PET dosyasında hasta kilosu yok. SUV için kiloyu girin"],
 ["[data-tool=\"pen\"]","Kalem (D): aksiyel kesitte kapalı bir kontur çizer. Çizim RT sekmesinde seçili yapıya eklenir"],
 ["[data-tool=\"erase\"]","Silgi (X): tıkladığınız ya da üzerinden geçtiğiniz işareti, cetveli, elipsi, küreyi ya da kalem konturunu siler. Çizimlerin yanındaki × da siler"],
 ["[data-tool=\"spine\"]","Omurga (V): omurlara sırayla tıklayın. İlk tıklamada başlangıç omuru sorulur, sonrakiler yukarı ya da aşağı doğru kendiliğinden numaralanır"],
 ["#moreBtn","Anahtar görüntü, karşılaştırma, çıkarma, kalibrasyon, hesaplayıcılar ve anonim dışa aktarma"],
 ["[data-tool=\"mag\"]","Büyüteç (B): basılı tutup gezdirin, altındaki bölge 3 kat büyütülmüş gösterilir"],
 ["[data-tool=\"obl\"]","Eğik kesit (O): aksiyel görünümde sürükleyerek koronal ve sagittal kesit düzlemlerini döndürür. Sıfırla düz kesite döndürür"],
 ["[data-tool=\"ang\"]","Açı (Q): bir kolu sürükleyerek çizin (köşe ikinci noktadır), sonra üçüncü noktaya tıklayın"],
 ["[data-tool=\"cobb\"]","Cobb açısı (J): iki çizgi çizin, örneğin iki omurun uç plakaları. Aradaki açı yazılır"],
 ["[data-tool=\"rec\"]","RECIST (L): lezyonun uzun eksenini sürükleyin, sonra kısa ekseni çizin (kendiliğinden dik olur). Lezyon takibi tablosu Ölçümler listesindedir"],
 ["[data-tool=\"note\"]","Not (T): oku sürükleyerek çizin (ok ucu başlangıç noktasıdır), sonra notu yazın"],
 ["[data-tool=\"grow\"]","Hacim (H): lezyona tıklayın. Benzer değerdeki bağlantılı bölge 3B olarak bulunur, hacmi hesaplanır ve RT yapısı olarak eklenir. PET'te SUVmaks'ın %40'ı kullanılır (Ayarlar)"],
 ["#phiBtn","Hasta adını, kimlik numarasını ve tarihleri ekranda, PNG'de ve raporda gizler ya da gösterir"],
 ["#pngBtn","Görünen görüntüleri tek bir PNG dosyası olarak kaydeder"],
 ["#repBtn","Görüntü, ölçümler, DVH, doz kısıtları ve plan bilgisiyle yazdırılabilir rapor açar. Yazdır penceresinden PDF olarak kaydedilebilir"],
 ["#newStBtn","Kalemle çizmek için yeni bir yapı oluşturur"],
 ["#interpBtn","Çizilen kesitler arasındaki boş kesitleri şekil tabanlı ara değerlemeyle doldurur"],
 ["#delSliceBtn","Seçili yapının bu aksiyel kesitteki konturlarını siler"],
 ["#undoPenBtn","Son kontur işlemini geri alır. Kısayol: Ctrl + Z"],
 ["#delStBtn","Seçili çizilen yapıyı siler"],
 ["#beamChk","Plan alanlarının merkez eksenlerini ve izomerkezi aksiyel kesitte gösterir"],
 ["#rtDose2","DVH'de ve fark haritasında karşılaştırılacak ikinci doz (B)"],
 ["#rtDiffBtn","İki doz arasındaki farkı (A−B) BT üzerinde renkli gösterir"],
 ["#mtvMode","Küre içinde metabolik tümör hacmi (MTV) eşiği"],
 ["#dcAdd","Seçili yapı için yeni doz kısıtı ekler"],
 ["#dcReset","Doz kısıtlarını varsayılan listeye döndürür"],
 ["#cdBtn","CD ya da DVD sürücüsünü seçer. DICOMDIR varsa serileri anında listeler, seçilenleri açar"],
 ["#newWinBtn","Programın boş bir kopyasını yeni sekmede açar"],
 ["#ct4dBtn","4D-CT solunum fazlarını eşleştirip oynatır, MIP ve ortalama BT üretir"],
 ["#rt4dBtn","4D-CT solunum fazlarını eşleştirip oynatır, MIP ve ortalama BT üretir"],
 ["#rtPortalBtn","Varian EPID hesaplanan ve ölçülen portal dozlarını 2B gamma ile karşılaştırır"],
];

const NUDGE=[['#nL','Sola'],['#nR','Sağa'],['#nU','Yukarı'],['#nD','Aşağı'],['#nZu','Kesit yönünde ileri'],['#nZd','Kesit yönünde geri']];
function setTips(){
  TIPS.forEach(([sel,txt])=>{
    const el=document.querySelector(sel);if(!el)return;
    const tg=(el.tagName==='INPUT'||el.tagName==='SELECT')&&el.closest('label')?el.closest('label'):el;
    if(tg.hasAttribute('title')&&tg!==el&&!tg._tipSet)tg.title=tg.title; /* mevcut başlığı koru */
    /* data-nt bölümlerinde (Yenilikler) gözlemci çevirmez: açıklama burada TX ile yazılır */
    if(!tg.hasAttribute('title')||tg===el||tg._tipSet){tg.setAttribute('title',noTr(tg)?TX(txt):txt);tg._tipSet=1;}
  });
  NUDGE.forEach(([sel,txt])=>{const el=document.querySelector(sel);if(el&&!el.hasAttribute('title'))el.setAttribute('title',txt);});
}
/* fare üzerine gelince açıklama balonu (tıklamaya gerek yok) */
(function(){
  if(!window.matchMedia||!matchMedia('(hover:hover)').matches)return;
  const tip=document.createElement('div');tip.className='tip';tip.setAttribute('role','tooltip');tip.hidden=true;tip.setAttribute('data-nt','');
  document.body.appendChild(tip);
  let cur=null,timer=0,saved='';
  function hide(){clearTimeout(timer);timer=0;tip.hidden=true;if(cur){if(saved&&!cur.hasAttribute('title'))cur.setAttribute('title',saved);cur=null;saved='';}}
  function show(el){
    const t=el.getAttribute('title');if(!t)return;
    cur=el;saved=t;el.removeAttribute('title');
    tip.textContent=t;tip.hidden=false;
    const r=el.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight;
    let x=Math.min(Math.max(8,r.left+r.width/2-tw/2),innerWidth-tw-8);
    let y=r.bottom+8;if(y+th>innerHeight-8)y=Math.max(8,r.top-th-8);
    tip.style.left=x+'px';tip.style.top=y+'px';
  }
  document.addEventListener('mouseover',e=>{
    const el=e.target.closest&&e.target.closest('[title]');
    if(el===cur)return;
    hide();
    if(!el)return;
    timer=setTimeout(()=>show(el),300);
  });
  document.addEventListener('mouseout',e=>{if(!e.relatedTarget||(cur&&!cur.contains(e.relatedTarget))||(!cur&&timer))hide();});
  ['mousedown','wheel','keydown','scroll','blur'].forEach(ev=>addEventListener(ev,hide,true));
})();

/* ---------- DOM çevirisi: metin düğümleri ve öznitelikler; yeni eklenenleri gözlemci çevirir ---------- */
const ATTRS=['title','aria-label','placeholder'];
const noTr=el=>el&&el.closest&&el.closest('[data-nt]');
function trText(n){
  const p=n.parentElement;if(!p||/^(SCRIPT|STYLE)$/.test(p.tagName)||noTr(p))return;
  const cur=n.nodeValue;
  const src=(n._lv!==undefined&&cur===n._lv)?n._tr:cur;
  if(!src.trim()){n._tr=src;n._lv=cur;return;}
  const lead=src.match(/^\s*/)[0],trail=src.match(/\s*$/)[0];
  const out=lead+(LANG==='tr'?src.trim():TX(src.trim()))+trail;
  n._tr=src;n._lv=out;if(out!==cur)n.nodeValue=out;
}
function trAttr(el,a){
  if(noTr(el)||!el.hasAttribute(a))return;
  const m=el._trA||(el._trA={});const cur=el.getAttribute(a),o=m[a];
  const src=(o&&cur===o.lv)?o.src:cur;
  const out=LANG==='tr'?src:TX(src);
  m[a]={src,lv:out};if(out!==cur)el.setAttribute(a,out);
}
function trTree(root){
  if(root.nodeType===3){trText(root);return;}
  if(root.nodeType!==1)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode()))trText(n);
  const els=[root,...root.querySelectorAll('[title],[aria-label],[placeholder]')];
  els.forEach(el=>ATTRS.forEach(a=>trAttr(el,a)));
}
let trObs=null;
function startObs(){
  if(trObs||typeof MutationObserver==='undefined')return;
  trObs=new MutationObserver(ms=>{
    if(LANG==='tr')return;
    for(const m of ms){
      if(m.type==='characterData')trText(m.target);
      else if(m.type==='attributes')trAttr(m.target,m.attributeName);
      else m.addedNodes.forEach(trTree);
    }
  });
  trObs.observe(document.body,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:ATTRS});
}
function applyLang(l,keepStore){
  if(l)LANG=l;
  if(!keepStore){try{localStorage.setItem('dicomLang',LANG);}catch(_){}}
  setTips();
  document.documentElement.lang=LANG;
  document.documentElement.dir=RTL_LANGS.includes(LANG)?'rtl':'ltr';
  document.title=TX('DICOM Görüntüleyici');
  const sel=document.getElementById('langSel');if(sel){sel.value=LANG;sel.title=TX('Arayüz dilini seçin');sel.ariaLabel=TX('Dil');}
  const ws=document.getElementById('wLang');if(ws&&sel){if(!ws.options.length)ws.innerHTML=sel.innerHTML;ws.value=LANG;ws.title=TX('Arayüz dilini seçin');const wt=document.getElementById('wLangTx');if(wt){const d=TX('Dil');wt.textContent=d==='Language'?'Language':'Language · '+d;}}
  fillWelcome();fillNews();fillFooter();placeUpd();
  trTree(document.body);
  startObs();
  if(typeof renderAll==='function'&&typeof S!=='undefined'&&S.cur)try{renderAll();}catch(_){}
  /* ölçüm listesi ve anahtar görüntüler yeni dille yeniden yazılır */
  if(typeof renderRulers==='function'&&typeof S!=='undefined'&&S.cur)try{renderRulers();}catch(_){}
  /* seri panelindeki Hasta/Tetkik başlıkları (data-nt) dile göre yeniden yazılır */
  if(typeof renderStudies==='function'&&typeof S!=='undefined'&&S.series&&S.series.length)try{renderStudies();}catch(_){}
  /* RT sekmesindeki seçenekler TX ile yazıldığı için dil değişince yeniden kurulur */
  if(typeof renderRT==='function'&&typeof S!=='undefined'&&S.rt)try{renderRT();}catch(_){}
  /* ST_F p3b_ui.js içinde tanımlı; açılışta henüz yoksa (TDZ) atlanır */
  try{if(ST_F)setStatus(ST_F[0],ST_F[1]);}catch(_){}
  /* açık iç pencereler (profil, histogram, eğri, MIP) dile göre yeniden kurulur */
  if(typeof populateCmapSelects==='function')try{populateCmapSelects(typeof USER_PROFS!=='undefined'?USER_PROFS:[]);}catch(_){}
  if(typeof populatePresetSelect==='function')try{populatePresetSelect(typeof USER_PROFS!=='undefined'?USER_PROFS:[]);}catch(_){}
  if(typeof populateTagGroupSelect==='function')try{populateTagGroupSelect();}catch(_){}
  document.querySelectorAll('.welcome,.cp-drawer').forEach(w=>{if(!w.hidden&&w._redraw)try{w._redraw();}catch(_){}});
}
