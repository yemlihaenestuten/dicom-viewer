/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.11.1 Modül: TPS Harmonizer (Varian Eclipse & Elekta Monaco İçin DICOM Hazırlama) ===== */

/* --- 1) DICOM PS3.16 Ek L (BodyPartExamined 0018,0015) izin listesi + normalize edici --- */
const BODY_PART_ANNEX_L=new Set((
  'ABDOMEN ABDOMENPELVIS ADRENAL ANKLE AORTA ARM AXILLA BACK BLADDER BRAIN BREAST BRONCHUS BUTTOCK '+
  'CALCANEUS CALF CAROTID CEREBELLUM CEREBRUM CERVIX CHEEK CHEST CHESTABDOMEN CHESTABDPELVIS CIRCLEOFWILLIS '+
  'CLAVICLE COCCYX COLON CORNEA CORONARYARTERY CSPINE CTCSPINE CTLSPINE CTTSPINE '+
  'EAR ELBOW ESOPHAGUS EXTREMITY EYE EYELID FACE FEMUR FIBULA FINGER FOOT GALLBLADDER '+
  'HAND HEAD HEADNECK HEART HIP HUMERUS IAC ILIUM JAW JEJUNUM KIDNEY KNEE '+
  'LARYNX LEG LIVER LSPINE LUNG MANDIBLE MAXILLA MEDIASTINUM MOUTH NECK NECKCHEST NECKCHESTABDOMEN NECKCHESTABDPELV NOSE '+
  'ORBIT OVARY PANCREAS PAROTID PATELLA PELVIS PENIS PHARYNX PROSTATE PULMONARYARTERY RADIUS RECTUM RIB '+
  'SACRUM SCALP SCAPULA SCLERA SCROTUM SHOULDER SINUS SKULL SPINE SPLEEN SSPINE STERNUM STOMACH SUBMANDIBULAR '+
  'TESTIS THIGH THORAX THUMB THYMUS THYROID TIBIA TMJ TOE TONGUE TRACHEA TSPINE '+
  'ULNA URETER URETHRA UTERUS VAGINA VULVA WHOLEBODY WRIST ZYGOMA '+
  'ACJOINT ANTERIORCHEST AORTICARCH APPENDIX ASCENDINGCOLON BASALGANGLIA BILIARYTRACT BONE BRACHIALPLEXUS '+
  'CAROTIDARTERY CARPAL CEPHALIC CERVICALSPINE CERVICOTHORACIC CHESTWALL CHOROIDPLEXUS CLAVICULAR COCHLEA '+
  'DESCENDINGCOLON DIAPHRAGM DUODENUM ENDOMETRIUM EPIGLOTTIS ETHMOIDSINUS EXTERNALAUDITORY '+
  'FACIALBONES FALLOPIANTUBE FEMORALHEAD FEMORALNECK FOREARM FRONTALLOBE FRONTALSINUS '+
  'GASTROINTESTINAL GENITOURINARY GLOTTIS GREATVESSELS HANDWRIST HEPATIC HILAR HYPOPHARYNX '+
  'ILIACARTERY ILIACBONE ILEUM INFERIORVENACAVA INGUINAL INNERAIRWAY INTERNALCAROTID INTERVERTEBRALDISC INTRACRANIAL ISCHIUM '+
  'JOINT KIDNEYS KNEEJOINT LABIA LACRIMALGLAND LARGEBOWEL LATERALVENTRICLE LEFTATRIUM LEFTVENTRICLE LENS LIGAMENT '+
  'LOWEREXTREMITY LOWERLEG LOWERLIMB LUMBARSPINE LUMBOSACRAL LUNGBASE LUNGAPEX LYMPHNODE '+
  'MALLEOLUS MASTOID MAXILLARYSINUS MENISCUS MESENTERY METACARPAL METATARSAL MIDBRAIN MIDDLEEAR MITRALVALVE MUSCLE MYOCARDIUM '+
  'NASALCAVITY NASOPHARYNX NECKSOFTISSUE NERVE OCCIPITALLOBE OMENTUM OPTICCHIASM OPTICNERVE ORALCAVITY OROPHARYNX OSSEOUS '+
  'PALATE PARANASALSINUS PARATHYROID PARIETALLOBE PELVICFLOOR PELVISLOWEREXT PERICARDIUM PERINEUM PERITONEUM PETROUSBONE '+
  'PHALANX PINEALGLAND PITUITARY PLEURA PONS POPLITEAL PORTALVEIN POSTERIORFOSSA PUBICSYMPHYSIS PULMONARYVEIN '+
  'RENALARTERY RENALPELVIS RETROPERITONEUM RIGHTATRIUM RIGHTVENTRICLE ROTATORCUFF '+
  'SACROILIACJOINT SALIVARYGLAND SELLA SEMINALVESICLE SEPTUM SIGMOIDCOLON SMALLBOWEL SOFTISSUE SPHENOIDSINUS SPINALCANAL SPINALCORD '+
  'STERNOCLAVICULAR SUBCLAVIAN SUBCUTANEOUS SUPERIORVENACAVA SUPRAGLOTTIS SUPRARENAL SYNOVIUM '+
  'TALUS TARSAL TEMPORALBONE TEMPORALLOBE TENDON THALAMUS THORACICAORTA THORACICINLET THORACICSPINE THORACOABDOMINAL THORACOLUMBAR '+
  'TIBIAFIBULA TONSIL TRANSVERSECOLON TRICUSPIDVALVE UPPERARM UPPEREXTREMITY UPPERLIMB UTERINECERVIX VENA_CAVA VERTEBRA VOCALCORD'
).split(/\s+/));

const BODY_PART_ALIASES={
  'CSPINE':'CSPINE','C-SPINE':'CSPINE','CERVICAL':'CSPINE','CERVICALSPINE':'CSPINE','BOYUN':'NECK',
  'TSPINE':'TSPINE','T-SPINE':'TSPINE','THORACIC':'TSPINE','THORACICSPINE':'TSPINE','TORAKS':'CHEST','THORAX':'CHEST','GOGUS':'CHEST',
  'LSPINE':'LSPINE','L-SPINE':'LSPINE','LUMBAR':'LSPINE','LUMBARSPINE':'LSPINE','LUMBOSACRAL':'LSPINE',
  'SSPINE':'SSPINE','S-SPINE':'SSPINE','SACRAL':'SACRUM',
  'HEADANDNECK':'HEADNECK','HEAD-NECK':'HEADNECK','HN':'HEADNECK','BASBOYUN':'HEADNECK',
  'ABDOMENANDPELVIS':'ABDOMENPELVIS','ABDPELVIS':'ABDOMENPELVIS','ABDOMEN-PELVIS':'ABDOMENPELVIS','BATIN':'ABDOMEN',
  'CHESTABDOMENPELVIS':'CHESTABDPELVIS','CAP':'CHESTABDPELVIS','TAP':'CHESTABDPELVIS',
  'BRAIN':'BRAIN','BEYIN':'BRAIN','CRANIUM':'SKULL','KRANYUM':'SKULL','PELVIS':'PELVIS','PROSTAT':'PROSTATE',
  'MEME':'BREAST','AKCIGER':'LUNG','KARACIGER':'LIVER','OMURGA':'SPINE','TUMVUCUT':'WHOLEBODY','WB':'WHOLEBODY'
};

function normalizeBodyPart(raw){
  if(raw==null)return {valid:true,norm:'',changed:false};
  const orig=String(raw).trim();
  if(!orig)return {valid:true,norm:'',changed:false};
  const ascii=orig.replace(/[İIı]/g,'I').replace(/[Şş]/g,'S').replace(/[Ğğ]/g,'G').replace(/[Üü]/g,'U').replace(/[Öö]/g,'O').replace(/[Çç]/g,'C').toUpperCase();
  const compact=ascii.replace(/[^A-Z0-9]+/g,'');
  const mapped=BODY_PART_ALIASES[compact]||BODY_PART_ALIASES[ascii.replace(/\s+/g,'')]||compact;
  if(BODY_PART_ANNEX_L.has(mapped))return {valid:true,norm:mapped,changed:mapped!==orig};
  return {valid:false,norm:'',changed:true};
}

/* --- 2) TPS Uyumluluk Ön Denetimi (Pre-Scan) --- */
function auditSeriesForTPS(s){
  const issues=[];
  let nx=0,ny=0,nz=s.n||0,t0=null,uniform=true,color=!!s.color;
  if(s.vol){
    nx=s.vol.nx;ny=s.vol.ny;nz=s.vol.nz;t0=s.vol.sliceTags&&s.vol.sliceTags[0];uniform=s.vol.uniform!==false;color=!!s.vol.color;
  }else if(s.entries&&s.entries.length){
    const m0=s.entries[0].m;nx=m0.info.cols;ny=m0.info.rows;nz=s.entries.length;t0=m0.tags;color=!!m0.info.color;
  }
  const gv=tag=>{const e=t0&&t0.get(tag);return e&&e.v&&e.v.length?e.v.join('\\').trim():'';};
  const ts=s.srcTS||gv(0x00020010)||'';
  const compressed=!!(ts&&ts!=='1.2.840.10008.1.2'&&ts!=='1.2.840.10008.1.2.1'&&ts!=='1.2.840.10008.1.2.2');
  const implicit=ts==='1.2.840.10008.1.2';
  const bpRaw=gv(0x00180015),bp=normalizeBodyPart(bpRaw);
  const patName=gv(0x00100010),patId=gv(0x00100020);
  const imgType=gv(0x00080008).toUpperCase(),desc=(s.desc||gv(0x0008103E)||'').toUpperCase();
  const isScout=/LOCALIZER|SCOUT|TOPOGRAM|SURVIEW|DOSE\s*REPORT|PROTOCOL|SCREEN\s*SAVE|SECONDARY/.test(imgType+' '+desc)||s.mod==='SR'||s.mod==='SC'||(nz<=3&&isAnat(s.mod));
  let hasPrivate=false;
  if(t0){for(const tag of t0.keys()){if(((tag>>>16)&1)===1){hasPrivate=true;break;}}}
  const tilt=parseFloat(gv(0x00181120));
  const hasTilt=s.mod==='CT'&&Number.isFinite(tilt)&&Math.abs(tilt)>0.01;
  const missMR=s.mod==='MR'&&(!gv(0x00180020)||!gv(0x00180021)||!gv(0x00180023));

  if(s.fromEnhanced)issues.push({k:'enh',lvl:'warn',txt:TX('Enhanced Multi-Frame → tek dilime bölündü')});
  if(compressed)issues.push({k:'comp',lvl:'warn',txt:`${TX('Sıkıştırılmış')} (${TSNAME[ts]||ts}) → ${TX('açılacak')}`});
  else if(implicit)issues.push({k:'impl',lvl:'info',txt:TX('Örtük VR → Explicit VR LE')});
  if(s.mixedOrient)issues.push({k:'ori',lvl:'warn',txt:TX('Karışık yönelim → alt seriye ayrıldı')});
  if(!uniform&&nz>2)issues.push({k:'unif',lvl:'warn',txt:TX('Düzensiz kesit aralığı')});
  if(bpRaw&&!bp.valid)issues.push({k:'bp',lvl:'warn',txt:`${TX('Geçersiz')} (0018,0015): "${bpRaw}" → ${TX('kaldırılacak')}`});
  else if(bpRaw&&bp.changed)issues.push({k:'bp',lvl:'info',txt:`(0018,0015): "${bpRaw}" → ${bp.norm}`});
  if(!patName||!patId)issues.push({k:'pat',lvl:'warn',txt:TX('Boş Hasta Adı/ID')});
  if(hasTilt)issues.push({k:'tilt',lvl:'warn',txt:`${TX('BT Gantri eğimi')} (${tilt}°) → 0°`});
  if(missMR)issues.push({k:'mr',lvl:'info',txt:TX('Eksik MR Tip 1 (Monaco) → doldurulacak')});
  if(hasPrivate)issues.push({k:'priv',lvl:'info',txt:TX('Private etiketler temizlenecek')});
  if(s.eofRecovered)issues.push({k:'eof',lvl:'warn',txt:TX('Siemens EOF kurtarıldı')});
  if(isScout)issues.push({k:'scout',lvl:'mute',txt:TX('Lokalizer / Scout / Rapor')});

  const estMB=(nx*ny*nz*(color?3:2)+nz*4096)/(1024*1024);
  return {nx,ny,nz,estMB,issues,isScout,patName,patId,bp,ts,compressed,hasPrivate};
}

/* --- 3) TPS Uyumlu Sıkıştırılmamış 16-bit Explicit VR Little Endian Dilim Yazıcı --- */
const TPS_COPY_TAGS=[
  [0x00080008,'CS'],[0x00080020,'DA'],[0x00080021,'DA'],[0x00080022,'DA'],[0x00080023,'DA'],
  [0x00080030,'TM'],[0x00080031,'TM'],[0x00080032,'TM'],[0x00080033,'TM'],
  [0x00080050,'SH'],[0x00080060,'CS'],[0x00080070,'LO'],[0x00080080,'LO'],[0x00080090,'PN'],
  [0x00081030,'LO'],[0x00081090,'LO'],
  [0x00100030,'DA'],[0x00100040,'CS'],[0x00101010,'AS'],[0x00101020,'DS'],[0x00101030,'DS'],
  [0x00180020,'CS'],[0x00180021,'CS'],[0x00180022,'CS'],[0x00180023,'CS'],
  [0x00180050,'DS'],[0x00180060,'DS'],[0x00180080,'DS'],[0x00180081,'DS'],[0x00180082,'DS'],
  [0x00180086,'IS'],[0x00180087,'DS'],[0x00180088,'DS'],[0x00180091,'IS'],
  [0x00181130,'DS'],[0x00181150,'IS'],[0x00181151,'IS'],[0x00181152,'IS'],[0x00181242,'IS'],
  [0x00185100,'CS'],[0x00200010,'SH'],[0x00200011,'IS'],[0x00200012,'IS'],[0x00200100,'IS'],
  [0x00281050,'DS'],[0x00281051,'DS'],[0x00281054,'LO'],
  [0x00541001,'CS'],[0x00541002,'CS'],[0x00541102,'CS'],[0x00541300,'DS']
];

function tpsDicomSlice(s,vol,k,opts,uids){
  const t=vol.sliceTags[k]||vol.sliceTags[0],nxy=vol.nx*vol.ny,el=[];
  const seen=new Set();
  const put=(tag,bytes)=>{if(!seen.has(tag)){seen.add(tag);el.push({tag,b:bytes});}};
  const putStr=(tag,vr,val)=>{if(val!==undefined&&val!==null)put(tag,dStr(tag,vr,String(val)));};
  const putNum=(tag,vr,arr)=>put(tag,dNum(tag,vr,arr));
  const gv=tag=>{const v=tval(t,tag);return v&&v.join('').trim()!==''?v.join('\\').trim():'';};

  const mod=vol.mod||s.mod||'OT';
  const sopClass=SOP_BY_MOD[mod]||'1.2.840.10008.5.1.4.1.1.7';
  const sopUid=opts.cleanUids?uidNew():(gv(0x00080018)||uidNew());
  const mapUid=(tag,fb)=>{
    const orig=gv(tag)||fb;
    if(!opts.cleanUids)return orig;
    if(!uids.has(orig))uids.set(orig,uidNew());
    return uids.get(orig);
  };
  const studyUid=mapUid(0x0020000D,'st_'+opts.seed);
  const serKey=(gv(0x0020000E)||'ser')+'|'+s.key;
  if(opts.cleanUids&&!uids.has(serKey))uids.set(serKey,uidNew());
  const seriesUid=opts.cleanUids?uids.get(serKey):(gv(0x0020000E)||uidNew());
  const forUid=mapUid(0x00200052,'for_'+opts.seed);

  /* Karakter kümesi: UTF-8 (ISO_IR 192) */
  putStr(0x00080005,'CS','ISO_IR 192');
  putStr(0x00080016,'UI',sopClass);
  putStr(0x00080018,'UI',sopUid);
  putStr(0x00080060,'CS',mod);

  /* Standart etiketleri kopyala (private + Enhanced kapsayıcılar otomatik dışlanır) */
  const skipInAnon=new Set([0x00080050,0x00080080,0x00080090,0x00100030]);
  TPS_COPY_TAGS.forEach(([tag,vr])=>{
    if(seen.has(tag))return;
    if(opts.anon&&skipInAnon.has(tag))return;
    const v=gv(tag);
    if(v!=='')putStr(tag,vr,v);
  });

  /* Seri açıklaması */
  const desc=(s.desc||gv(0x0008103E)||'TPS_Series').slice(0,64);
  putStr(0x0008103E,'LO',desc);

  /* (0018,0015) BodyPartExamined doğrulama & temizleme */
  const bpRaw=gv(0x00180015);
  if(bpRaw){
    if(opts.cleanTags){const r=normalizeBodyPart(bpRaw);if(r.valid&&r.norm)putStr(0x00180015,'CS',r.norm);}
    else putStr(0x00180015,'CS',bpRaw);
  }

  /* Hasta kimliği: koru, boşsa doldur veya anonimleştir */
  if(opts.anon){
    putStr(0x00100010,'PN','ANONIM');
    putStr(0x00100020,'LO',opts.anonPid);
    putStr(0x00100030,'DA','');
    putStr(0x00120062,'CS','YES');
    putStr(0x00120063,'LO','DICOM GORUNTULEYICI TPS Harmonizer');
  }else{
    const pn=gv(0x00100010)||opts.fixPatName||'PATIENT^TPS';
    const pid=gv(0x00100020)||opts.fixPatId||('TPS'+opts.seed.slice(-6));
    putStr(0x00100010,'PN',pn);
    putStr(0x00100020,'LO',pid);
  }
  if(vol.suvKg&&!seen.has(0x00101030))putStr(0x00101030,'DS',DS(vol.suvKg));

  /* Zorunlu Tip 1 / Varian Eclipse & Elekta Monaco etiket doldurma */
  if(opts.fillReq){
    const now=new Date(),da=`${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
    const tm=`${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}${String(now.getSeconds()).padStart(2,'0')}`;
    if(!seen.has(0x00080008))putStr(0x00080008,'CS','ORIGINAL\\PRIMARY\\AXIAL');
    if(!seen.has(0x00080020))putStr(0x00080020,'DA',da);
    if(!seen.has(0x00080030))putStr(0x00080030,'TM',tm);
    if(!seen.has(0x00100040))putStr(0x00100040,'CS','O');
    if(!seen.has(0x00185100))putStr(0x00185100,'CS','HFS');
    if(!seen.has(0x00200011))putStr(0x00200011,'IS',String(s.snum||1));
    if(mod==='CT'){
      putStr(0x00181120,'DS','0'); /* GantryDetectorTilt = 0 (Monaco/Eclipse) */
      if(!seen.has(0x00180060))putStr(0x00180060,'DS','120');
      if(!seen.has(0x00281054))putStr(0x00281054,'LO','HU');
    }else if(mod==='MR'){
      if(!seen.has(0x00180020))putStr(0x00180020,'CS','GR');
      if(!seen.has(0x00180021))putStr(0x00180021,'CS','NONE');
      if(!seen.has(0x00180022))putStr(0x00180022,'CS','OTHER');
      if(!seen.has(0x00180023))putStr(0x00180023,'CS','2D');
      if(!seen.has(0x00180080))putStr(0x00180080,'DS','500');
      if(!seen.has(0x00180081))putStr(0x00180081,'DS','10');
      if(!seen.has(0x00180087))putStr(0x00180087,'DS','1.5');
      if(!seen.has(0x00180091))putStr(0x00180091,'IS','1');
    }
  }

  /* Geometri, SliceLocation, kalınlık & UID'ler */
  putStr(0x0020000D,'UI',studyUid);
  putStr(0x0020000E,'UI',seriesUid);
  putStr(0x00200013,'IS',String(k+1));
  if(!seen.has(0x00180050))putStr(0x00180050,'DS',DS(vol.sz));
  if(!seen.has(0x00180088))putStr(0x00180088,'DS',DS(vol.sz));

  const G=vol.geom,distinct=k===0||vol.sliceTags[k]!==vol.sliceTags[k-1];
  const ipp=distinct&&tval(t,0x00200032)?tval(t,0x00200032).map(Number):[0,1,2].map(a=>G.O[a]+G.n[a]*vol.sz*k);
  const slLoc=ipp[0]*G.n[0]+ipp[1]*G.n[1]+ipp[2]*G.n[2];
  if(G.hasPos){
    putStr(0x00200032,'DS',DSa(ipp));
    putStr(0x00200037,'DS',DSa([...G.r,...G.c]));
    putStr(0x00200052,'UI',forUid);
    putStr(0x00201041,'DS',DS(slLoc));
  }
  {const bv=tval(t,0x00189087)||tval(t,0x0019100C);if(bv&&isFinite(parseFloat(bv[0])))putNum(0x00189087,'FD',[parseFloat(bv[0])]);}

  /* PET radyofarmasötik dizisi (SUV için korunur) */
  const rp=t&&t.get(0x00540016);
  if(rp&&rp.items&&rp.items.length){
    const it=rp.items[0],parts=[];
    RP_TAGS.forEach(([tag,vr])=>{const e=it.get&&it.get(tag);if(e&&e.v&&e.v.length)parts.push(dStr(tag,vr,e.v.join('\\')));});
    if(parts.length)put(0x00540016,dSeq(0x00540016,[parts]));
  }

  /* Piksel verisi: TPS için sıkıştırılmamış 16-bit (gri) zorlanır */
  const data=vol.data,col=vol.color,st=col?3:1,sub=data.subarray(k*nxy*st,(k+1)*nxy*st);
  let pxBytes,isSigned=false,bits=16;
  if(col){
    bits=8;
    pxBytes=new Uint8Array(sub.buffer.slice(sub.byteOffset,sub.byteOffset+sub.byteLength));
  }else if(sub instanceof Uint8Array){
    /* 8-bit gri -> 16-bit'e yükselt (TPS 16-bit uyumluluğu) */
    const u16=new Uint16Array(nxy);for(let i=0;i<nxy;i++)u16[i]=sub[i];
    pxBytes=new Uint8Array(u16.buffer);
  }else{
    isSigned=sub instanceof Int16Array;
    pxBytes=new Uint8Array(sub.buffer.slice(sub.byteOffset,sub.byteOffset+sub.byteLength));
  }
  if(pxBytes.length&1){const p=new Uint8Array(pxBytes.length+1);p.set(pxBytes);pxBytes=p;}

  putNum(0x00280002,'US',[col?3:1]);
  putStr(0x00280004,'CS',col?'RGB':vol.mono1?'MONOCHROME1':'MONOCHROME2');
  if(col)putNum(0x00280006,'US',[0]);
  putNum(0x00280010,'US',[vol.ny]);
  putNum(0x00280011,'US',[vol.nx]);
  putStr(0x00280030,'DS',DSa([vol.sy,vol.sx]));
  putNum(0x00280100,'US',[bits]);
  putNum(0x00280101,'US',[bits]);
  putNum(0x00280102,'US',[bits-1]);
  putNum(0x00280103,'US',[isSigned?1:0]);
  if(!col){
    const f=vol.suvF||1;
    putStr(0x00281052,'DS',DS(vol.icpt/f));
    putStr(0x00281053,'DS',DS(vol.slope/f));
    if(!seen.has(0x00281050)&&vol.wc!=null)putStr(0x00281050,'DS',DS(vol.wc/f));
    if(!seen.has(0x00281051)&&vol.ww!=null)putStr(0x00281051,'DS',DS(vol.ww/f));
  }
  put(0x7FE00010,dElem(0x7FE00010,bits===8?'OB':'OW',pxBytes));

  el.push({tag:0x00181020,b:dStr(0x00181020,'LO','DICOM Viewer TPS (Yemliha Enes Tuten) '+VER)});
  el.sort((a,b)=>a.tag-b.tag);
  const body=cat(el.map(x=>x.b));
  const ts='1.2.840.10008.1.2.1';
  const meta=cat([
    dElem(0x00020001,'OB',new Uint8Array([0,1])),
    dStr(0x00020002,'UI',sopClass),
    dStr(0x00020003,'UI',sopUid),
    dStr(0x00020010,'UI',ts),
    dStr(0x00020012,'UI','2.25.1987052411235813213455'),
    dStr(0x00020013,'SH','YET_TPS_HARM')
  ]);
  const gl=dNum(0x00020000,'UL',[meta.length]),pre=new Uint8Array(132);pre.set(enc8.encode('DICM'),128);
  return {bytes:cat([pre,gl,meta,body]),sopUid,sopClass,studyUid,seriesUid,forUid,slLoc};
}

/* --- 4) İlişkili RTSTRUCT'ı Yeni Harmonize Edilmiş UID'lere Bağlayıp Yaz --- */
function buildHarmonizedRTStruct(set,sliceRecs,metaInfo){
  const rois=(set.rois||[]).filter(r=>r.contours&&r.contours.length);
  if(!rois.length||!sliceRecs.length)return null;
  const te=new TextEncoder();
  const concat=arrs=>{let n=0;arrs.forEach(a=>n+=a.length);const o=new Uint8Array(n);let p=0;arrs.forEach(a=>{o.set(a,p);p+=a.length;});return o;};
  const u16=v=>{const b=new Uint8Array(2);new DataView(b.buffer).setUint16(0,v,true);return b;};
  const u32=v=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,v,true);return b;};
  const LONG=new Set(['OB','OW','OF','SQ','UC','UN','UR','UT']);
  const elem=(tag,vr,bytes)=>{
    const pad=(bytes.length&1)?concat([bytes,new Uint8Array([vr==='UI'?0:32])]):bytes;
    const g=tag>>>16,e=tag&0xFFFF;
    if(LONG.has(vr))return concat([u16(g),u16(e),te.encode(vr),u16(0),u32(pad.length),pad]);
    return concat([u16(g),u16(e),te.encode(vr),u16(pad.length),pad]);
  };
  const strEl=(tag,vr,s)=>elem(tag,vr,te.encode(String(s||'')));
  const item=parts=>{const body=concat(parts);return concat([u16(0xFFFE),u16(0xE000),u32(body.length),body]);};
  const seqEl=(tag,items)=>elem(tag,'SQ',concat(items));
  const parseCssRgb=css=>{
    const m=/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(css||'');if(m)return `${m[1]}\\${m[2]}\\${m[3]}`;
    const h=/^#([0-9a-f]{6})$/i.exec(css||'');if(h){const v=parseInt(h[1],16);return `${(v>>16)&255}\\${(v>>8)&255}\\${v&255}`;}
    return '76\\194\\176';
  };
  const sopUid=uidNew(),seriesUid=uidNew();
  const now=new Date(),ds=`${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
  const ts=`${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}${String(now.getSeconds()).padStart(2,'0')}`;
  const metaBody=concat([
    elem(0x00020001,'OB',new Uint8Array([0,1])),
    strEl(0x00020002,'UI','1.2.840.10008.5.1.4.1.1.481.3'),
    strEl(0x00020003,'UI',sopUid),
    strEl(0x00020010,'UI','1.2.840.10008.1.2.1'),
    strEl(0x00020012,'UI','2.25.1987052411235813213455'),
    strEl(0x00020013,'SH','YET_TPS_HARM')
  ]);
  const meta=concat([new Uint8Array(128),te.encode('DICM'),elem(0x00020000,'UL',u32(metaBody.length)),metaBody]);

  /* Referenced Frame of Reference Sequence -> Study -> Series -> Contour Image Sequence */
  const imgItems=sliceRecs.map(sr=>item([strEl(0x00081150,'UI',sr.sopClass),strEl(0x00081155,'UI',sr.sopUid)]));
  const refForSeq=seqEl(0x30060010,[item([
    strEl(0x00200052,'UI',metaInfo.forUid),
    seqEl(0x30060012,[item([
      strEl(0x00081150,'UI','1.2.840.10008.3.1.2.3.1'),
      strEl(0x00081155,'UI',metaInfo.studyUid),
      seqEl(0x30060014,[item([
        strEl(0x0020000E,'UI',metaInfo.seriesUid),
        seqEl(0x30060016,imgItems)
      ])])
    ])])
  ])]);

  const nearestRec=pt=>{
    if(!pt||!metaInfo.nrm)return sliceRecs[0];
    const z=pt[0]*metaInfo.nrm[0]+pt[1]*metaInfo.nrm[1]+pt[2]*metaInfo.nrm[2];
    let best=sliceRecs[0],bd=Math.abs(best.slLoc-z);
    for(let i=1;i<sliceRecs.length;i++){const d=Math.abs(sliceRecs[i].slLoc-z);if(d<bd){bd=d;best=sliceRecs[i];}}
    return best;
  };
  const ssRoiItems=[],contRoiItems=[],obsItems=[];
  rois.forEach((r,idx)=>{
    const num=String(idx+1);
    ssRoiItems.push(item([strEl(0x30060022,'IS',num),strEl(0x30060024,'UI',metaInfo.forUid),strEl(0x30060026,'LO',r.name||('ROI_'+num)),strEl(0x30060036,'CS','MANUAL')]));
    const cItems=[];
    r.contours.forEach(c=>{
      if(!c.pts||c.pts.length<3)return;
      const nr=nearestRec(c.pts[0]);
      const flat=c.pts.map(p=>`${(+p[0]).toFixed(2)}\\${(+p[1]).toFixed(2)}\\${(+p[2]).toFixed(2)}`).join('\\');
      cItems.push(item([
        seqEl(0x30060016,[item([strEl(0x00081150,'UI',nr.sopClass),strEl(0x00081155,'UI',nr.sopUid)])]),
        strEl(0x30060042,'CS',c.type||'CLOSED_PLANAR'),
        strEl(0x30060046,'IS',String(c.pts.length)),
        strEl(0x30060050,'DS',flat)
      ]));
    });
    contRoiItems.push(item([strEl(0x3006002A,'IS',parseCssRgb(r.css)),seqEl(0x30060040,cItems),strEl(0x30060084,'IS',num)]));
    obsItems.push(item([strEl(0x30060082,'IS',num),strEl(0x30060084,'IS',num),strEl(0x300600A4,'CS',/ptv|ctv|gtv|target/i.test(r.name||'')?'PTV':'ORGAN')]));
  });
  const dsElems=concat([
    strEl(0x00080005,'CS','ISO_IR 192'),
    strEl(0x00080016,'UI','1.2.840.10008.5.1.4.1.1.481.3'),
    strEl(0x00080018,'UI',sopUid),
    strEl(0x00080020,'DA',ds),strEl(0x00080030,'TM',ts),
    strEl(0x00080060,'CS','RTSTRUCT'),
    strEl(0x00080070,'LO','DICOM Viewer TPS Harmonizer'),
    strEl(0x0008103E,'LO','Harmonized RTSTRUCT'),
    strEl(0x00100010,'PN',metaInfo.patName),
    strEl(0x00100020,'LO',metaInfo.patId),
    strEl(0x00181020,'LO','DICOM Viewer TPS (Yemliha Enes Tuten) '+VER),
    strEl(0x0020000D,'UI',metaInfo.studyUid),
    strEl(0x0020000E,'UI',seriesUid),
    strEl(0x00200052,'UI',metaInfo.forUid),
    strEl(0x30060002,'SH','RTSTRUCT'),
    strEl(0x30060004,'LO','TPS Harmonized RTSTRUCT'),
    strEl(0x30060008,'DA',ds),strEl(0x30060009,'TM',ts),
    refForSeq,
    seqEl(0x30060020,ssRoiItems),
    seqEl(0x30060039,contRoiItems),
    seqEl(0x30060080,obsItems)
  ]);
  return concat([meta,dsElems]);
}

/* --- 5) TPS Harmonizer Penceresi (Ön Tarama, RAM Korumalı Dışa Aktarma & Klasöre Akış) --- */
function tpsHarmWin(){
  const list=S.series.filter(s=>!s.sample&&!s.derived&&s.mod!=='DOSEDIFF'&&s.mod!=='RTDOSE'&&(s.vol||s.entries));
  if(!list.length){setStatus(TX('TPS hazırlama için önce en az bir BT / MR / PET serisi yükleyin.'),true);return;}
  const w=mkWin('tpsHarmWin','TPS İçin Hazırla (Varian Eclipse & Elekta Monaco)',880);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('TPS İçin Hazırla (Varian Eclipse & Elekta Monaco)');
  w.querySelector('.sub').textContent=TX('Enhanced Multi-Frame, sıkıştırılmış/örtük VR, karışık yönelim ve eksik/geçersiz etiketleri düzeltip TPS uyumlu klasik 16-bit Explicit VR LE dilimlere dönüştürür.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');

  const audits=list.map(s=>({s,a:auditSeriesForTPS(s),sel:!auditSeriesForTPS(s).isScout}));
  const canDir=typeof window.showDirectoryPicker==='function';
  const hasRt=!!(S.rt&&S.rt.sets&&S.rt.sets.some(st=>st.rois&&st.rois.some(r=>r.contours&&r.contours.length)));
  const cleanName=s=>String(s||'Seri').replace(/[\\/:*?"<>|^]+/g,'_').replace(/\s+/g,'_').replace(/_+/g,'_').replace(/^_|_$/g,'').slice(0,42)||'Seri';

  function render(){
    const selList=audits.filter(x=>x.sel);
    const totMB=selList.reduce((acc,x)=>acc+x.a.estMB,0);
    const ramWarn=totMB>=300;
    const badge=(iss)=>{
      const col=iss.lvl==='warn'?'#f2b84b':iss.lvl==='info'?'#4cc2b0':'#8b9bb0';
      return `<span style="display:inline-block;padding:1px 6px;border-radius:99px;border:1px solid ${col};color:${col};font-size:10.5px;margin:2px 4px 0 0">${esc(TX(iss.txt))}</span>`;
    };
    b.innerHTML=`
      <div class="cdbar" style="gap:6px;margin-bottom:6px">
        <button class="btn" id="thAll" type="button">${T_('Tümünü seç')}</button>
        <button class="btn" id="thNoScout" type="button">${T_('Scout / Raporları çıkar')}</button>
        <button class="btn" id="thNone" type="button">${T_('Hiçbiri')}</button>
        <span style="margin-left:auto;font-family:var(--mono);font-size:12px;color:${ramWarn?'#f2b84b':'var(--accent)'}">
          ${selList.length}/${audits.length} ${T_('seri')} · ~${totMB.toFixed(1)} MB
        </span>
      </div>
      ${ramWarn?`<p class="menuhint" style="color:#f2b84b;margin:0 0 6px">⚠ ${T_('Seçili toplam boyut 300 MB üstünde. Eski kurumsal bilgisayarlarda bellek dolmaması için "Her Seriyi Ayrı ZIP İndir" veya "Klasöre Yaz (0 RAM)" seçeneğini kullanın.')}</p>`:''}
      <div class="cdlist" style="max-height:240px;overflow:auto;margin-bottom:8px">
        ${audits.map((x,i)=>`
          <label class="cdrow" style="align-items:flex-start;gap:8px;cursor:pointer">
            <input type="checkbox" data-tsi="${i}"${x.sel?' checked':''} style="margin-top:3px">
            <div style="flex:1;min-width:0">
              <div style="display:flex;justify-content:space-between;gap:8px">
                <b>${esc(x.s.mod||'?')} · ${esc(x.s.desc||x.s.name)}</b>
                <span class="cdcnt">${x.a.nz} ${T_('kesit')} · ${x.a.nx}×${x.a.ny} · ~${x.a.estMB.toFixed(1)} MB</span>
              </div>
              <div>${x.a.issues.length?x.a.issues.map(badge).join(''):`<span style="color:#4fd18b;font-size:11px">✓ ${T_('TPS uyumlu görünüyor')}</span>`}</div>
            </div>
          </label>`).join('')}
      </div>
      <div class="cp-sec" style="margin-top:4px;padding-top:6px">
        <div class="cp-ctrl" style="gap:8px 14px">
          <label class="chk"><input id="thClean" type="checkbox" checked> ${T_('Private etiketleri & geçersiz (0018,0015)\'i temizle')}</label>
          <label class="chk"><input id="thFill" type="checkbox" checked> ${T_('Eksik Tip 1 / Monaco MR & BT (eğim=0) etiketlerini doldur')}</label>
          <label class="chk"><input id="thUids" type="checkbox" checked> ${T_('Temiz UID üret (Study/Series/SOP/FoR)')}</label>
          ${hasRt?`<label class="chk"><input id="thRt" type="checkbox" checked> ${T_('İlişkili RTSTRUCT\'ı yeni UID\'lere bağla')}</label>`:''}
          <label class="chk"><input id="thAnon" type="checkbox"> ${T_('Hasta bilgilerini anonimleştir')}</label>
        </div>
        <div class="cp-ctrl" style="margin-top:6px">
          <label>${T_('Boş Hasta Adı yedeği')} <input id="thPn" type="text" value="PATIENT^TPS" style="width:130px"></label>
          <label>${T_('Boş Hasta ID yedeği')} <input id="thPid" type="text" value="TPS001" style="width:100px"></label>
        </div>
      </div>
      <div class="cp-ctrl" style="margin-top:10px;gap:8px">
        ${canDir?`<button class="btn go" id="thDir" type="button">${T_('Klasöre Yaz (0 RAM · Önerilen)')}</button>`:''}
        <button class="btn${canDir?'':' go'}" id="thSepZip" type="button">${T_('Her Seriyi Ayrı ZIP İndir (Düşük RAM)')}</button>
        <button class="btn" id="thOneZip" type="button">${T_('Seçilenleri Tek ZIP İndir')}</button>
      </div>
      <p id="thMsg" class="menuhint" style="margin-top:6px"></p>
      <p class="menuhint" style="margin-top:4px">${T_('Not: Veri hazırlama aracıdır; TPS\'e aktardıktan sonra görüntü yönü, kesit aralığı ve HU/ölçek değerlerini doğrulayın.')}</p>`;

    b.querySelectorAll('[data-tsi]').forEach(ch=>ch.onchange=()=>{audits[+ch.dataset.tsi].sel=ch.checked;render();});
    b.querySelector('#thAll').onclick=()=>{audits.forEach(x=>x.sel=true);render();};
    b.querySelector('#thNoScout').onclick=()=>{audits.forEach(x=>x.sel=!x.a.isScout);render();};
    b.querySelector('#thNone').onclick=()=>{audits.forEach(x=>x.sel=false);render();};

    const getOpts=()=>({
      cleanTags:b.querySelector('#thClean').checked,
      fillReq:b.querySelector('#thFill').checked,
      cleanUids:b.querySelector('#thUids').checked,
      withRt:!!(b.querySelector('#thRt')&&b.querySelector('#thRt').checked),
      anon:b.querySelector('#thAnon').checked,
      anonPid:'ANON'+Math.random().toString(36).slice(2,8).toUpperCase(),
      fixPatName:(b.querySelector('#thPn').value||'PATIENT^TPS').trim(),
      fixPatId:(b.querySelector('#thPid').value||'TPS001').trim(),
      seed:String(Date.now())
    });

    const runExport=async(mode)=>{
      const chosen=audits.filter(x=>x.sel);
      if(!chosen.length){b.querySelector('#thMsg').textContent=TX('En az bir seri seçin.');return;}
      const opts=getOpts(),uids=new Map(),msg=b.querySelector('#thMsg');
      let rootDir=null;
      if(mode==='dir'){
        try{rootDir=await window.showDirectoryPicker({mode:'readwrite'});}
        catch(err){if(err&&err.name==='AbortError')return;msg.textContent=TX('Klasör açılamadı')+': '+err.message;return;}
      }
      const allZipFiles=[];
      let totalFiles=0;
      for(let si=0;si<chosen.length;si++){
        const {s,a}=chosen[si];
        msg.textContent=`${TX('Hazırlanıyor')} (${si+1}/${chosen.length}): ${shortName(s)}…`;await tick();
        const vol=ensureVol(s);
        const patFolder=opts.anon?opts.anonPid:cleanName((a.patName||opts.fixPatName)+'_'+(a.patId||opts.fixPatId));
        const serFolder=`S${String(si+1).padStart(2,'0')}_${cleanName(vol.mod||'OT')}_${cleanName(s.desc||'Seri')}`;
        const perSerFiles=[],sliceRecs=[];
        let serDir=null;
        if(rootDir){
          const pDir=await rootDir.getDirectoryHandle(patFolder,{create:true});
          serDir=await pDir.getDirectoryHandle(serFolder,{create:true});
        }
        for(let k=0;k<vol.nz;k++){
          const rec=tpsDicomSlice(s,vol,k,opts,uids);
          sliceRecs.push(rec);
          const fn=`slice_${String(k+1).padStart(4,'0')}.dcm`;
          if(serDir){
            const fh=await serDir.getFileHandle(fn,{create:true});
            const wr=await fh.createWritable();await wr.write(rec.bytes);await wr.close();
          }else{
            const path=`${patFolder}/${serFolder}/${fn}`;
            if(mode==='sep')perSerFiles.push({name:path,data:rec.bytes});
            else allZipFiles.push({name:path,data:rec.bytes});
          }
          totalFiles++;
          if(k%40===39){msg.textContent=`${shortName(s)}: ${k+1}/${vol.nz}…`;await tick();}
        }
        /* İlişkili RTSTRUCT varsa yeni harmonize UID'lere bağlayıp yaz */
        if(opts.withRt&&S.rt&&S.rt.sets&&sliceRecs.length){
          const matching=S.rt.sets.filter(st=>st.rois&&st.rois.some(r=>r.contours&&r.contours.length)&&(!st.forUid||!vol.forUid||st.forUid===vol.forUid));
          for(let ri=0;ri<matching.length;ri++){
            const r0=sliceRecs[0];
            const rtsBytes=buildHarmonizedRTStruct(matching[ri],sliceRecs,{
              studyUid:r0.studyUid,seriesUid:r0.seriesUid,forUid:r0.forUid,nrm:vol.geom&&vol.geom.n,
              patName:opts.anon?'ANONIM':(a.patName||opts.fixPatName),
              patId:opts.anon?opts.anonPid:(a.patId||opts.fixPatId)
            });
            if(!rtsBytes)continue;
            const rfn=`RTSTRUCT_${ri+1}.dcm`;
            if(serDir){
              const fh=await serDir.getFileHandle(rfn,{create:true});
              const wr=await fh.createWritable();await wr.write(rtsBytes);await wr.close();
            }else{
              const path=`${patFolder}/${serFolder}/${rfn}`;
              if(mode==='sep')perSerFiles.push({name:path,data:rtsBytes});
              else allZipFiles.push({name:path,data:rtsBytes});
            }
            totalFiles++;
          }
        }
        if(mode==='sep'&&perSerFiles.length){
          const blob=zipStore(perSerFiles);
          download(URL.createObjectURL(blob),`TPS_${serFolder}_${stamp()}.zip`);
          perSerFiles.length=0; /* belleği hemen serbest bırak */
          await new Promise(r=>setTimeout(r,250));
        }
      }
      if(mode==='one'&&allZipFiles.length){
        msg.textContent=TX('ZIP paketleniyor…');await tick();
        const blob=zipStore(allZipFiles);
        download(URL.createObjectURL(blob),`TPS_Harmonized_${stamp()}.zip`);
        allZipFiles.length=0;
      }
      const doneTx=`${TX('TPS dışa aktarımı tamamlandı')}: ${chosen.length} ${TX('seri')}, ${totalFiles} ${TX('dosya')} (Explicit VR LE, 16-bit).`;
      msg.textContent=doneTx;setStatus(doneTx);
    };

    if(b.querySelector('#thDir'))b.querySelector('#thDir').onclick=()=>runExport('dir');
    b.querySelector('#thSepZip').onclick=()=>runExport('sep');
    b.querySelector('#thOneZip').onclick=()=>runExport('one');
  }

  w._redraw=render;render();w.hidden=false;
}
