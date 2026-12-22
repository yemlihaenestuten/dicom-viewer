/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- V.12.6: Streaming Tiled DICOM WSI (SM) Motoru ---------- */
/* Dosyayı RAM'e yüklemeden File.slice() + BOT/EOT/Akışlı İndeks + Piramit + LRU + Prefetch + Sürükleme İptali */
const WSI_SOP='1.2.840.10008.5.1.4.1.1.77.1.6';
const WSI_MAX_CACHE=250;
const WSI_MAX_INFLIGHT=8;
const WSI_SCAN_CHUNK=16*1024*1024; /* 16 MB akışlı tarama tamponu (RAM sınırı) */

/* --- Yalnız başlığı (7FE0,0010 öncesini) File.slice ile okuyan hafif DICOM başlık tarayıcısı --- */
function _wsiU16(v,o,le){return v.getUint16(o,le);}
function _wsiU32(v,o,le){return v.getUint32(o,le);}
function _wsiStr(u8,s,n){
  let e=s+n;while(e>s&&(u8[e-1]===0||u8[e-1]===32))e--;
  let out='';for(let i=s;i<e;i++)out+=String.fromCharCode(u8[i]);
  return out.trim();
}
function _wsiReadHeaderBuf(buf){
  const u8=new Uint8Array(buf),dv=new DataView(buf),len=u8.length;
  if(len<132)return null;
  let pos=0,hasP10=u8[128]===68&&u8[129]===73&&u8[130]===67&&u8[131]===77;
  if(hasP10)pos=132;
  let ts='1.2.840.10008.1.2.1',explicit=true,le=true;
  const LONG_VR=new Set(['OB','OD','OF','OL','OV','OW','SQ','SV','UC','UN','UR','UT','UV']);
  const tags=new Map();
  let pixelDataOff=-1,pixelDataLen=0,pixelDataVR='',eotOff=-1,eotLen=0,eotLenOff=-1,eotLenLen=0;
  let foundPix=false;
  const parseSeq=(start,end,depth,keep)=>{
    const items=keep?[]:null;let p=start;
    while(p+8<=end){
      const g=_wsiU16(dv,p,le),e=_wsiU16(dv,p+2,le),il=_wsiU32(dv,p+4,le);p+=8;
      if(g===0xFFFE&&e===0xE0DD)break;
      if(g!==0xFFFE||e!==0xE000)break;
      const item=keep?new Map():null;
      const iEnd=il===0xFFFFFFFF?end:Math.min(end,p+il);
      p=parseElems(p,iEnd,item,depth+1,il===0xFFFFFFFF);
      if(keep)items.push(item);
    }
    return {items,end:p};
  };
  const parseElems=(start,end,map,depth,undefItem)=>{
    let p=start;
    while(p+8<=end){
      const g=_wsiU16(dv,p,le),e=_wsiU16(dv,p+2,le);
      if(g===0xFFFE&&e===0xE00D){p+=8;if(undefItem)return p;continue;}
      if(g===0xFFFE&&e===0xE0DD){p+=8;return p;}
      const tag=((g<<16)|e)>>>0;
      const isMeta=depth===0&&g===0x0002;
      const useExp=isMeta?true:explicit;
      const useLe=isMeta?true:le;
      let vr='',vl=0,vs=0;
      if(useExp){
        vr=String.fromCharCode(u8[p+4],u8[p+5]);
        if(LONG_VR.has(vr)){
          if(p+12>end)return p;
          vl=_wsiU32(dv,p+8,useLe);vs=p+12;
        }else{
          vl=_wsiU16(dv,p+6,useLe);vs=p+8;
        }
      }else{
        vl=_wsiU32(dv,p+4,useLe);vs=p+8;
        vr=(tag===0x52009229||tag===0x52009230||tag===0x00289110||tag===0x0048021A)?'SQ':'UN';
      }
      if(depth===0&&tag===0x7FE00010){
        pixelDataOff=vs;pixelDataLen=vl;pixelDataVR=vr;foundPix=true;return vs;
      }
      if(depth===0&&tag===0x7FE00001){
        eotOff=vs;eotLen=vl;
        if(vl!==0xFFFFFFFF&&vs+vl<=end){p=vs+vl;continue;}
        return p;
      }
      if(depth===0&&tag===0x7FE00002){
        eotLenOff=vs;eotLenLen=vl;
        if(vl!==0xFFFFFFFF&&vs+vl<=end){p=vs+vl;continue;}
        return p;
      }
      if(vr==='SQ'||vl===0xFFFFFFFF){
        const sqEnd=vl===0xFFFFFFFF?end:Math.min(end,vs+vl);
        const keep=!!map&&depth<4&&(tag===0x52009229||tag===0x52009230||tag===0x00289110||tag===0x0048021A);
        const r=parseSeq(vs,sqEnd,depth,keep);
        if(keep)map.set(tag,{vr:'SQ',items:r.items});
        p=vl===0xFFFFFFFF?r.end:sqEnd;
        continue;
      }
      if(vs+vl>end)return p;
      if(map){
        /* Gerekli etiketleri çöz */
        if(vr==='US'&&vl>=2)map.set(tag,{vr,v:[_wsiU16(dv,vs,useLe)]});
        else if(vr==='UL'&&vl>=4)map.set(tag,{vr,v:[_wsiU32(dv,vs,useLe)]});
        else if(vr==='SS'&&vl>=2)map.set(tag,{vr,v:[dv.getInt16(vs,useLe)]});
        else if(vr==='SL'&&vl>=4)map.set(tag,{vr,v:[dv.getInt32(vs,useLe)]});
        else if(vr==='DS'||vr==='IS'||vr==='CS'||vr==='UI'||vr==='LO'||vr==='SH'||vr==='PN'||vr==='DA'||vr==='TM'){
          const s=_wsiStr(u8,vs,vl);
          map.set(tag,{vr,v:s.split('\\')});
        }else if(vl<=64){
          map.set(tag,{vr,v:[_wsiStr(u8,vs,vl)]});
        }
      }
      if(depth===0&&tag===0x00020010){
        ts=_wsiStr(u8,vs,vl);
        explicit=(ts!=='1.2.840.10008.1.2');
        le=(ts!=='1.2.840.10008.1.2.2');
      }
      p=vs+vl;
    }
    return p;
  };
  parseElems(pos,len,tags,0,false);
  return {tags,ts,explicit,le,foundPix,pixelDataOff,pixelDataLen,pixelDataVR,eotOff,eotLen,eotLenOff,eotLenLen};
}

function _wsiGet(tags,t,def=''){const e=tags.get(t);return e&&e.v&&e.v.length?e.v[0]:def;}
function _wsiNum(tags,t,def=0){const v=Number(_wsiGet(tags,t,NaN));return Number.isFinite(v)?v:def;}

async function probeWsiFile(file){
  try{
    if(!(file instanceof File)||file.size<1024)return null;
    /* İlk 256 KB hızlı kontrol: WSI değilse anında null dön (<1 ms) */
    const initSize=Math.min(file.size,262144);
    let buf=await file.slice(0,initSize).arrayBuffer();
    let h=_wsiReadHeaderBuf(buf);
    if(!h)return null;
    const sop=String(_wsiGet(h.tags,0x00080016,''));
    const mod=String(_wsiGet(h.tags,0x00080060,'')).toUpperCase();
    const totC=_wsiNum(h.tags,0x00480006,0),totR=_wsiNum(h.tags,0x00480007,0);
    const isWsi=(sop===WSI_SOP)||(mod==='SM')||(totC>8192||totR>8192);
    if(!isWsi)return null;
    /* Başlık 256 KB'tan büyükse (örn. PerFrameFunctionalGroups veya ExtendedOffsetTable) 7FE0,0010'a kadar genişlet */
    let hdrSize=initSize;
    while(!h.foundPix&&hdrSize<file.size&&hdrSize<48*1024*1024){
      hdrSize=Math.min(file.size,hdrSize*4);
      buf=await file.slice(0,hdrSize).arrayBuffer();
      h=_wsiReadHeaderBuf(buf);
      if(!h)return null;
    }
    if(!h.foundPix||h.pixelDataOff<0)return null;
    const rows=_wsiNum(h.tags,0x00280010,256),cols=_wsiNum(h.tags,0x00280011,256);
    const nf=Math.max(1,_wsiNum(h.tags,0x00280008,1));
    const totalCols=totC||cols,totalRows=totR||rows;
    const spp=_wsiNum(h.tags,0x00280002,3);
    const bits=_wsiNum(h.tags,0x00280100,8);
    const imgType=(h.tags.get(0x00080008)?.v||[]).map(x=>String(x).toUpperCase());
    const dimOrg=String(_wsiGet(h.tags,0x00209311,'')).toUpperCase();
    const suid=String(_wsiGet(h.tags,0x0020000E,'')||'wsi');
    const stuid=String(_wsiGet(h.tags,0x0020000D,'')||'wsi');
    const desc=String(_wsiGet(h.tags,0x0008103E,'')||_wsiGet(h.tags,0x00081030,'')||'WSI');
    const photo=String(_wsiGet(h.tags,0x00280004,'RGB')).toUpperCase();
    /* PixelSpacing: kök etiket ya da SharedFunctionalGroups -> PixelMeasuresSequence */
    let psX=1,psY=1,psKnown=false;
    const psTag=h.tags.get(0x00280030);
    if(psTag&&psTag.v&&psTag.v.length>=2){psY=parseFloat(psTag.v[0])||1;psX=parseFloat(psTag.v[1])||psY;psKnown=true;}
    else{
      const sfg=h.tags.get(0x52009229);
      if(sfg&&sfg.items&&sfg.items[0]){
        const pm=sfg.items[0].get(0x00289110);
        const p2=pm&&pm.items&&pm.items[0]&&pm.items[0].get(0x00280030);
        if(p2&&p2.v&&p2.v.length>=2){psY=parseFloat(p2.v[0])||1;psX=parseFloat(p2.v[1])||psY;psKnown=true;}
      }
    }
    /* TILED_SPARSE per-frame koordinat haritası (varsa) */
    let sparseMap=null;
    const gridCols=Math.max(1,Math.ceil(totalCols/cols));
    const gridRows=Math.max(1,Math.ceil(totalRows/rows));
    const pffg=h.tags.get(0x52009230);
    if(pffg&&pffg.items&&pffg.items.length===nf){
      sparseMap=new Map();
      for(let fi=0;fi<nf;fi++){
        const pps=pffg.items[fi].get(0x0048021A);
        const it=pps&&pps.items&&pps.items[0];
        if(it){
          const cx=_wsiNum(it,0x0048021E,1)-1,ry=_wsiNum(it,0x0048021F,1)-1;
          const tc=Math.floor(cx/cols),tr=Math.floor(ry/rows);
          sparseMap.set(tr*gridCols+tc,fi);
        }
      }
      if(!sparseMap.size)sparseMap=null;
    }
    /* Encapsulated mı yoksa sıkıştırılmamış mı? */
    const encap=(h.pixelDataLen===0xFFFFFFFF)||/^1\.2\.840\.10008\.1\.2\.4\./.test(h.ts)||h.ts==='1.2.840.10008.1.2.5';
    /* EOT varsa doğrudan buf içinden 64-bit ofsetleri çıkar */
    let eotOffsets=null,eotLengths=null;
    if(encap&&h.eotOff>0&&h.eotLen>=nf*8&&h.eotOff+h.eotLen<=buf.byteLength){
      const dv=new DataView(buf);
      eotOffsets=new Float64Array(nf);
      for(let i=0;i<nf;i++){
        const lo=dv.getUint32(h.eotOff+i*8,true),hi=dv.getUint32(h.eotOff+i*8+4,true);
        eotOffsets[i]=hi*4294967296+lo;
      }
      if(h.eotLenOff>0&&h.eotLenLen>=nf*8&&h.eotLenOff+h.eotLenLen<=buf.byteLength){
        eotLengths=new Uint32Array(nf);
        for(let i=0;i<nf;i++)eotLengths[i]=dv.getUint32(h.eotLenOff+i*8,true);
      }
    }
    return {
      file,name:file.name,size:file.size,ts:h.ts,sop,mod:mod||'SM',desc,suid,stuid,
      imgType,isOverview:imgType.includes('OVERVIEW')||imgType.includes('THUMBNAIL')||imgType.includes('LABEL')||imgType.includes('MACRO')||imgType.includes('LOCALIZER'),
      isLabel:imgType.includes('LABEL')||imgType.includes('MACRO'),
      rows,cols,nf,totalCols,totalRows,gridCols,gridRows,spp,bits,photo,psX,psY,psKnown,
      encap,pixelDataOff:h.pixelDataOff,pixelDataLen:h.pixelDataLen,
      eotOffsets,eotLengths,sparseMap,tags:h.tags,
      /* İndeks alanları (lazy olarak doldurulur) */
      indexed:false,indexing:null,offsets:null,lengths:null,firstFrameBase:0
    };
  }catch(_){return null;}
}

/* --- Katman karo indeksleyici: EOT -> BOT -> 16 MB Akışlı Tarama Yedeği --- */
async function indexWsiLevel(lv){
  if(lv.indexed)return;
  if(lv.indexing)return lv.indexing;
  lv.indexing=(async()=>{
    const nf=lv.nf;
    lv.offsets=new Float64Array(nf);
    lv.lengths=new Uint32Array(nf);
    if(!lv.encap){
      /* Sıkıştırılmamış piksel verisi: doğrudan aritmetik ofset, 0 tarama */
      const bpp=Math.max(1,lv.bits>>3)*lv.spp,fb=lv.rows*lv.cols*bpp;
      for(let i=0;i<nf;i++){lv.offsets[i]=lv.pixelDataOff+i*fb;lv.lengths[i]=fb;}
      lv.indexed=true;return;
    }
    /* BOT (Basic Offset Table) ilk öğesini oku (8 bayt başlık + botLen) */
    const botHdrBuf=await lv.file.slice(lv.pixelDataOff,Math.min(lv.size,lv.pixelDataOff+16)).arrayBuffer();
    const bdv=new DataView(botHdrBuf);
    let botLen=0;
    if(botHdrBuf.byteLength>=8&&bdv.getUint16(0,true)===0xFFFE&&bdv.getUint16(2,true)===0xE000){
      botLen=bdv.getUint32(4,true);
    }
    const baseOff=lv.pixelDataOff+8+botLen;
    lv.firstFrameBase=baseOff;
    /* 1. Katman: Extended Offset Table (7FE0,0001) */
    if(lv.eotOffsets&&lv.eotOffsets.length===nf){
      for(let i=0;i<nf;i++){
        lv.offsets[i]=baseOff+lv.eotOffsets[i]+8; /* 8 bayt FFFE,E000+len başlığını atla */
        if(lv.eotLengths)lv.lengths[i]=lv.eotLengths[i];
        else if(i+1<nf)lv.lengths[i]=Math.max(0,(lv.eotOffsets[i+1]-lv.eotOffsets[i])-8);
        else lv.lengths[i]=Math.max(0,lv.size-lv.offsets[i]-8);
      }
      lv.indexed=true;return;
    }
    /* 2. Katman: Basic Offset Table (BOT) doluysa (botLen === nf * 4) */
    if(botLen===nf*4&&botLen>0){
      const botBuf=await lv.file.slice(lv.pixelDataOff+8,lv.pixelDataOff+8+botLen).arrayBuffer();
      const dv=new DataView(botBuf);
      for(let i=0;i<nf;i++){
        const rel=dv.getUint32(i*4,true);
        lv.offsets[i]=baseOff+rel+8;
        if(i>0)lv.lengths[i-1]=Math.max(0,(baseOff+rel)-lv.offsets[i-1]);
      }
      /* Son karenin uzunluğunu dosya başlığından oku */
      const lastHdrPos=lv.offsets[nf-1]-8;
      if(lastHdrPos+8<=lv.size){
        const lh=new DataView(await lv.file.slice(lastHdrPos,lastHdrPos+8).arrayBuffer());
        lv.lengths[nf-1]=lh.getUint32(4,true);
      }
      lv.indexed=true;return;
    }
    /* 3. Katman Yedek: 16 MB bloklarla akışlı FFFE,E000 atlama taraması (RAM <= 16 MB) */
    let pos=baseOff,fi=0,chunkStart=-1,chunkBuf=null,cdv=null;
    while(fi<nf&&pos+8<=lv.size){
      if(!chunkBuf||pos<chunkStart||pos+8>chunkStart+chunkBuf.byteLength){
        chunkStart=pos;
        chunkBuf=await lv.file.slice(pos,Math.min(lv.size,pos+WSI_SCAN_CHUNK)).arrayBuffer();
        cdv=new DataView(chunkBuf);
        if(chunkBuf.byteLength<8)break;
      }
      const rel=pos-chunkStart;
      const g=cdv.getUint16(rel,true),e=cdv.getUint16(rel+2,true),il=cdv.getUint32(rel+4,true);
      if(g===0xFFFE&&e===0xE0DD)break; /* Sequence Delimitation Item */
      if(g!==0xFFFE||e!==0xE000)break;
      lv.offsets[fi]=pos+8;
      lv.lengths[fi]=il;
      fi++;
      pos+=8+il;
    }
    lv.indexed=true;
  })();
  return lv.indexing;
}

/* --- Tek bir karoyu File.slice ile diskten okuyup ImageBitmap'e çöz --- */
async function _wsiDecodeTile(lv,fi){
  const off=lv.offsets[fi],len=lv.lengths[fi];
  if(!len||off+len>lv.size)return null;
  const isJpeg=/^1\.2\.840\.10008\.1\.2\.4\.(50|51)$/.test(lv.ts);
  const isJ2k=/^1\.2\.840\.10008\.1\.2\.4\.(90|91|92|93|201|202|203)$/.test(lv.ts);
  const sliceBlob=lv.file.slice(off,off+len);
  if(isJpeg){
    /* Tarayıcının yerleşik donanım/C++ JPEG çözücüsü (~1-3 ms); BigTIFF/.svs JPEGTables birleştirme destekli */
    try{
      let jb;
      if(lv.tiffJpegTables&&lv.tiffJpegTables.length>=4){
        const tb=lv.tiffJpegTables;
        const tEnd=(tb[tb.length-2]===0xFF&&tb[tb.length-1]===0xD9)?tb.length-2:tb.length;
        const raw=new Uint8Array(await sliceBlob.arrayBuffer());
        const rStart=(raw.length>=2&&raw[0]===0xFF&&raw[1]===0xD8)?2:0;
        jb=new Blob([tb.subarray(0,tEnd),raw.subarray(rStart)],{type:'image/jpeg'});
      }else{
        jb=new Blob([sliceBlob],{type:'image/jpeg'});
      }
      return await createImageBitmap(jb);
    }catch(_){}
  }
  const buf=await sliceBlob.arrayBuffer();
  let u8=new Uint8Array(buf);
  if(lv.tiffDeflate&&typeof DecompressionStream!=='undefined'){
    try{
      const ds=new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate'));
      u8=new Uint8Array(await new Response(ds).arrayBuffer());
    }catch(_){}
  }
  if(isJ2k){
    /* JPEG 2000 karosu: paralel Worker havuzu veya jpxDecode yedeği */
    let dec=null;
    try{
      if(typeof dcmPool!=='undefined'&&dcmPool.canUse&&dcmPool.canUse()){
        dec=await dcmPool.decodeFrame(lv.ts,buf,lv.rows,lv.cols,lv.bits,lv.spp,0,lv.photo);
      }
    }catch(_){dec=null;}
    if(!dec&&typeof decodeOneCompressedFrame==='function'){
      dec=decodeOneCompressedFrame(lv.ts,u8,lv.rows,lv.cols,lv.bits,lv.spp,0,lv.photo);
    }
    if(dec){
      const id=new ImageData(lv.cols,lv.rows),out=id.data,n=lv.cols*lv.rows;
      if(lv.spp===3&&dec.length>=n*3){
        for(let i=0,j=0;i<n;i++,j+=4){out[j]=dec[i*3];out[j+1]=dec[i*3+1];out[j+2]=dec[i*3+2];out[j+3]=255;}
      }else{
        for(let i=0,j=0;i<n;i++,j+=4){const v=dec[i]&255;out[j]=out[j+1]=out[j+2]=v;out[j+3]=255;}
      }
      return await createImageBitmap(id);
    }
    return null;
  }
  if(!lv.encap){
    /* Sıkıştırılmamış RGB / Gri karo */
    const id=new ImageData(lv.cols,lv.rows),out=id.data,n=lv.cols*lv.rows;
    if(lv.spp===3&&u8.length>=n*3){
      for(let i=0,j=0;i<n;i++,j+=4){out[j]=u8[i*3];out[j+1]=u8[i*3+1];out[j+2]=u8[i*3+2];out[j+3]=255;}
    }else if(u8.length>=n){
      for(let i=0,j=0;i<n;i++,j+=4){const v=u8[i];out[j]=out[j+1]=out[j+2]=v;out[j+3]=255;}
    }
    return await createImageBitmap(id);
  }
  /* Son yedek: tarayıcıya ham görüntü olarak dene */
  try{return await createImageBitmap(sliceBlob);}catch(_){return null;}
}

/* --- WSI Piramit Serisi Oluşturucu --- */
async function buildWsiSeriesList(wsiFiles){
  const groups=new Map();
  for(const m of wsiFiles){
    const k=m.suid||m.stuid||m.name;
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(m);
  }
  const out=[];
  for(const [key,list] of groups.entries()){
    /* VOLUME katmanlarını çözünürlüğe göre sırala (en büyük = Level 0) */
    const vols=list.filter(x=>!x.isOverview).sort((a,b)=>(b.totalCols*b.totalRows)-(a.totalCols*a.totalRows));
    const thumb=list.find(x=>x.imgType.includes('THUMBNAIL'))||null;
    const levels=vols.length?vols:list.slice().sort((a,b)=>(b.totalCols*b.totalRows)-(a.totalCols*a.totalRows));
    const base=levels[0];
    const overview=thumb||levels[levels.length-1];
    levels.forEach((lv,idx)=>{
      lv.levelIdx=idx;
      lv.scaleX=base.totalCols/Math.max(1,lv.totalCols);
      lv.scaleY=base.totalRows/Math.max(1,lv.totalRows);
      lv.ds=Math.max(lv.scaleX,lv.scaleY);
    });
    /* En kaba katmanı (overview) başlangıçta hemen indeksle */
    const coarsest=levels[levels.length-1];
    await indexWsiLevel(coarsest);
    if(overview!==coarsest)await indexWsiLevel(overview);
    /* LRU önbellek & kuyruk durumu */
    const wsi={
      levels,overview,base,
      cache:new Map(),       /* key -> {bmp, lv, tc, tr} */
      inFlight:new Set(),
      queue:[],              /* {key, lv, tc, tr, fi, prio, gen} */
      gen:0,
      lastMoveTs:0,
      activeLevel:levels.length-1,
      minimap:null,          /* küçük önizleme canvas'ı */
      minimapBusy:false,
      totalBytes:list.reduce((a,x)=>a+x.size,0),
      disposed:false
    };
    /* Arka planda küçük bir minimap (en fazla 320px genişlik) hazırla */
    _wsiBuildMinimap(wsi).catch(()=>{});
    /* Mevcut viewer ile tam uyumlu hafif vol nesnesi (0 MB piksel tamponu) */
    const lut=new Uint32Array(256),lutG=new Uint8Array(256);
    for(let i=0;i<256;i++){lutG[i]=i;lut[i]=0xFF000000|(i<<16)|(i<<8)|i;}
    const vol={
      id:++volCounter,wsi,isWsi:true,
      nx:base.totalCols,ny:base.totalRows,nz:1,
      sx:base.psX,sy:base.psY,sz:1,psKnown:base.psKnown,
      color:true,mod:'SM',desc:base.desc,
      data:new Uint8Array(3),min:0,max:255,hmin:0,hmax:255,slope:1,icpt:0,
      ww:255,wl:127.5,lut,lutG,lutKey:'wsi',
      hist:new Uint32Array(256),histTotal:1,
      uniform:true,std:false,sliceTags:[base.tags],
      forUid:'',ipp:[0,0,0],iop:[1,0,0,0,1,0],pat:{name:_wsiGet(base.tags,0x00100010,''),id:_wsiGet(base.tags,0x00100020,'')}
    };
    const mb=(wsi.totalBytes/1048576).toFixed(0);
    const s={
      key:'wsi|'+key,
      name:`SM · WSI · ${base.totalCols}×${base.totalRows} · ${levels.length} katman · ${mb} MB`,
      desc:base.desc,snum:0,sub:0,n:1,entries:null,vol,wsi,markers:[],rulers:[],
      mod:'SM',color:true,refPlan:'',forUid:'',srcTS:base.ts
    };
    out.push(s);
  }
  return out;
}

async function _wsiBuildMinimap(wsi){
  if(wsi.minimapBusy||wsi.disposed)return;
  wsi.minimapBusy=true;
  try{
    const lv=(wsi.overview&&wsi.overview.imgType.includes('THUMBNAIL')&&wsi.overview.nf<=16)?wsi.overview:wsi.levels[wsi.levels.length-1];
    await indexWsiLevel(lv);
    const maxW=512,sc=Math.min(1,maxW/Math.max(lv.totalCols,lv.totalRows));
    const mw=Math.max(32,Math.round(lv.totalCols*sc)),mh=Math.max(32,Math.round(lv.totalRows*sc));
    const cv=document.createElement('canvas');cv.width=mw;cv.height=mh;
    const ctx=cv.getContext('2d');
    ctx.fillStyle='#101418';ctx.fillRect(0,0,mw,mh);
    const totalTiles=lv.gridCols*lv.gridRows;
    /* Çok katmansız tek dev dosyaysa (totalTiles>64) örneklemeli minimap çiz */
    const step=totalTiles>64?Math.max(1,Math.ceil(Math.sqrt(totalTiles/48))):1;
    for(let tr=0;tr<lv.gridRows;tr+=step){
      for(let tc=0;tc<lv.gridCols;tc+=step){
        if(wsi.disposed)return;
        const fi=lv.sparseMap?lv.sparseMap.get(tr*lv.gridCols+tc):(tr*lv.gridCols+tc);
        if(fi==null||fi<0||fi>=lv.nf)continue;
        const bmp=await _wsiDecodeTile(lv,fi);
        if(!bmp)continue;
        const dx=tc*lv.cols*sc,dy=tr*lv.rows*sc,dw=lv.cols*sc*step,dh=lv.rows*sc*step;
        ctx.drawImage(bmp,dx,dy,dw,dh);
        if(step===1){
          /* En kaba katman karolarını LRU önbelleğe de koy: alt katman örtüsü anında hazır! */
          _wsiCachePut(wsi,`${lv.levelIdx}:${tc}:${tr}`,bmp,lv,tc,tr);
        }else{
          try{bmp.close();}catch(_){}
        }
      }
    }
    wsi.minimap=cv;
    if(typeof requestRender==='function')requestRender();
  }catch(_){}
  finally{wsi.minimapBusy=false;}
}

/* --- LRU Önbellek: en fazla WSI_MAX_CACHE (250) karo; aşılınca ImageBitmap.close() --- */
function _wsiCacheGet(wsi,key){
  const e=wsi.cache.get(key);
  if(!e)return null;
  wsi.cache.delete(key);
  wsi.cache.set(key,e);
  return e.bmp;
}
function _wsiCachePut(wsi,key,bmp,lv,tc,tr){
  if(wsi.disposed){try{bmp.close();}catch(_){}return;}
  if(wsi.cache.has(key)){
    const old=wsi.cache.get(key);
    if(old.bmp!==bmp)try{old.bmp.close();}catch(_){}
    wsi.cache.delete(key);
  }
  wsi.cache.set(key,{bmp,lv,tc,tr});
  while(wsi.cache.size>WSI_MAX_CACHE){
    const oldestKey=wsi.cache.keys().next().value;
    const oldest=wsi.cache.get(oldestKey);
    wsi.cache.delete(oldestKey);
    if(oldest&&oldest.bmp)try{oldest.bmp.close();}catch(_){}
  }
}

function wsiDispose(s){
  const wsi=s&&s.wsi;if(!wsi)return;
  wsi.disposed=true;
  wsi.queue.length=0;
  for(const e of wsi.cache.values()){if(e&&e.bmp)try{e.bmp.close();}catch(_){}}
  wsi.cache.clear();
  wsi.inFlight.clear();
  wsi.minimap=null;
}

/* --- Kuyruk işleyici: görünür karolar öncelikli, eski nesil (sürükleme iptali) anında düşer --- */
function _wsiPump(wsi){
  if(wsi.disposed)return;
  while(wsi.inFlight.size<WSI_MAX_INFLIGHT&&wsi.queue.length){
    /* Önceliğe göre en yüksek görevi seç (0=görünür, 1=prefetch) */
    let bestI=0;
    for(let i=1;i<wsi.queue.length;i++){
      if(wsi.queue[i].prio<wsi.queue[bestI].prio)bestI=i;
    }
    const job=wsi.queue.splice(bestI,1)[0];
    /* Sürükleme iptali: eski viewport nesline ait ve artık ekranda olmayan karoyu diskten bile okuma! */
    if(job.gen<wsi.gen-1)continue;
    if(wsi.cache.has(job.key)||wsi.inFlight.has(job.key))continue;
    wsi.inFlight.add(job.key);
    (async()=>{
      try{
        if(!job.lv.indexed)await indexWsiLevel(job.lv);
        if(wsi.disposed||job.gen<wsi.gen-1)return;
        const bmp=await _wsiDecodeTile(job.lv,job.fi);
        if(bmp){
          _wsiCachePut(wsi,job.key,bmp,job.lv,job.tc,job.tr);
          if(typeof requestRender==='function')requestRender();
        }
      }catch(_){}
      finally{
        wsi.inFlight.delete(job.key);
        _wsiPump(wsi);
      }
    })();
  }
}

/* --- Ana WSI Canvas Çizicisi (renderView ve renderTile tarafından çağrılır) --- */
function renderWsiView(v,ctx,vol,W,H,dpr,T){
  const wsi=vol.wsi;if(!wsi||wsi.disposed)return;
  wsi.gen++;
  const gen=wsi.gen;
  /* Görünen alanın taban piksel sınırları [u0,u1] x [w0,w1] */
  const c0=T.inv(0,0),c1=T.inv(W,0),c2=T.inv(0,H),c3=T.inv(W,H);
  const uMin=Math.max(0,Math.floor(Math.min(c0[0],c1[0],c2[0],c3[0])));
  const uMax=Math.min(vol.nx,Math.ceil(Math.max(c0[0],c1[0],c2[0],c3[0])));
  const wMin=Math.max(0,Math.floor(Math.min(c0[1],c1[1],c2[1],c3[1])));
  const wMax=Math.min(vol.ny,Math.ceil(Math.max(c0[1],c1[1],c2[1],c3[1])));
  /* Ekran pikseli başına kaç taban piksel düşüyor -> en uygun piramit katmanını seç */
  const pxPerImgPx=Math.hypot(T.a,T.b)||1e-6;
  const neededDs=1/pxPerImgPx;
  let lvIdx=wsi.levels.length-1;
  for(let i=wsi.levels.length-1;i>=0;i--){
    if(wsi.levels[i].ds<=neededDs*1.2){lvIdx=i;break;}
    if(i===0)lvIdx=0;
  }
  const lv=wsi.levels[lvIdx];
  wsi.activeLevel=lvIdx;

  /* 1. Katman: Alt katman örtüsü (boş siyah kutu hiç görünmesin) */
  ctx.save();
  ctx.setTransform(T.a,T.b,T.c,T.d,T.e,T.f);
  ctx.imageSmoothingEnabled=pxPerImgPx<2.5;
  if(ctx.imageSmoothingEnabled)ctx.imageSmoothingQuality='high';
  /* En altta minimap varsa tüm lamı ört */
  if(wsi.minimap){
    ctx.drawImage(wsi.minimap,0,0,vol.nx,vol.ny);
  }
  /* Daha kaba piramit katmanlarında önbellekte hazır olan karoları alttan üste çiz */
  for(let li=wsi.levels.length-1;li>lvIdx;li--){
    const cl=wsi.levels[li];
    const tc0=Math.max(0,Math.floor((uMin/cl.scaleX)/cl.cols));
    const tc1=Math.min(cl.gridCols-1,Math.floor((uMax/cl.scaleX)/cl.cols));
    const tr0=Math.max(0,Math.floor((wMin/cl.scaleY)/cl.rows));
    const tr1=Math.min(cl.gridRows-1,Math.floor((wMax/cl.scaleY)/cl.rows));
    for(let tr=tr0;tr<=tr1;tr++){
      for(let tc=tc0;tc<=tc1;tc++){
        const bmp=_wsiCacheGet(wsi,`${li}:${tc}:${tr}`);
        if(bmp)ctx.drawImage(bmp,tc*cl.cols*cl.scaleX,tr*cl.rows*cl.scaleY,cl.cols*cl.scaleX,cl.rows*cl.scaleY);
      }
    }
  }

  /* 2. Katman: Hedef piramit katmanının yalnızca ekranda görünen karoları */
  const tc0=Math.max(0,Math.floor((uMin/lv.scaleX)/lv.cols));
  const tc1=Math.min(lv.gridCols-1,Math.floor((uMax/lv.scaleX)/lv.cols));
  const tr0=Math.max(0,Math.floor((wMin/lv.scaleY)/lv.rows));
  const tr1=Math.min(lv.gridRows-1,Math.floor((wMax/lv.scaleY)/lv.rows));
  const visCount=(tc1-tc0+1)*(tr1-tr0+1);
  /* Sürükleme iptali: eski kuyruğu temizle, sadece yeni görünür karoları sıraya al */
  wsi.queue.length=0;
  let missCount=0;
  /* Tek katmanlı dev WSI çok uzaklaştırıldıysa (visCount>160) yalnızca minimap ile göster, 500 karo isteme */
  if(visCount<=160){
    for(let tr=tr0;tr<=tr1;tr++){
      for(let tc=tc0;tc<=tc1;tc++){
        const key=`${lvIdx}:${tc}:${tr}`;
        const bmp=_wsiCacheGet(wsi,key);
        if(bmp){
          ctx.drawImage(bmp,tc*lv.cols*lv.scaleX,tr*lv.rows*lv.scaleY,lv.cols*lv.scaleX,lv.rows*lv.scaleY);
        }else{
          missCount++;
          const fi=lv.sparseMap?lv.sparseMap.get(tr*lv.gridCols+tc):(tr*lv.gridCols+tc);
          if(fi!=null&&fi>=0&&fi<lv.nf&&!wsi.inFlight.has(key)){
            wsi.queue.push({key,lv,tc,tr,fi,prio:0,gen});
          }
        }
      }
    }
    /* 3. Katman: 1-karo komşu ön-yükleme (Prefetch) halkası */
    const ptc0=Math.max(0,tc0-1),ptc1=Math.min(lv.gridCols-1,tc1+1);
    const ptr0=Math.max(0,tr0-1),ptr1=Math.min(lv.gridRows-1,tr1+1);
    for(let tr=ptr0;tr<=ptr1;tr++){
      for(let tc=ptc0;tc<=ptc1;tc++){
        if(tc>=tc0&&tc<=tc1&&tr>=tr0&&tr<=tr1)continue;
        const key=`${lvIdx}:${tc}:${tr}`;
        if(wsi.cache.has(key)||wsi.inFlight.has(key))continue;
        const fi=lv.sparseMap?lv.sparseMap.get(tr*lv.gridCols+tc):(tr*lv.gridCols+tc);
        if(fi!=null&&fi>=0&&fi<lv.nf){
          wsi.queue.push({key,lv,tc,tr,fi,prio:1,gen});
        }
      }
    }
  }
  ctx.restore();

  if(wsi.queue.length)_wsiPump(wsi);

  /* 4. WSI bilgi etiketi + sağ-alt minimap (ekran koordinatlarında) */
  if(W/dpr>=280&&H/dpr>=220){
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    const mag=pxPerImgPx>=1?`${pxPerImgPx.toFixed(1)}:1`:`1:${Math.round(1/pxPerImgPx)}`;
    const hud=`WSI · L${lvIdx}/${wsi.levels.length-1} (${lv.totalCols}×${lv.totalRows}) · ${mag} · ${TX('Önbellek')} ${wsi.cache.size}/${WSI_MAX_CACHE}${missCount?' · ⟳':''}`;
    ctx.font=`${11*dpr}px "IBM Plex Mono",monospace`;
    const tw=ctx.measureText(hud).width;
    const hx=Math.max(8*dpr,(W-tw-14*dpr)/2);
    ctx.fillStyle='rgba(8,14,18,.82)';
    ctx.fillRect(hx,8*dpr,tw+14*dpr,20*dpr);
    ctx.fillStyle='#4cc2b0';
    ctx.fillText(hud,hx+7*dpr,22*dpr);
    /* Sağ-alt minimap + görünüm dikdörtgeni */
    if(wsi.minimap&&W/dpr>=420){
      const mw=Math.min(130*dpr,W*0.18),mh=mw*(vol.ny/vol.nx);
      const mx=W-mw-10*dpr,my=H-mh-28*dpr;
      ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect(mx-2*dpr,my-2*dpr,mw+4*dpr,mh+4*dpr);
      ctx.drawImage(wsi.minimap,mx,my,mw,mh);
      ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1*dpr;ctx.strokeRect(mx,my,mw,mh);
      const rx=mx+(uMin/vol.nx)*mw,ry=my+(wMin/vol.ny)*mh;
      const rw=Math.max(4*dpr,((uMax-uMin)/vol.nx)*mw),rh=Math.max(4*dpr,((wMax-wMin)/vol.ny)*mh);
      ctx.strokeStyle='#4cc2b0';ctx.lineWidth=1.6*dpr;ctx.strokeRect(rx,ry,rw,rh);
    }
    ctx.restore();
  }
}
