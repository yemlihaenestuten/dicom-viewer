/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
'use strict';
/* ===== V.13 (p3z_medfmt.js): Genişletilmiş Sağlık Görüntüleme Formatları =====
 * 1) BigTIFF / Aperio .svs / .ome.tif Piramit Patoloji WSI (sıfır-RAM File.slice -> p3y_wsi motoru)
 * 2) NRRD (.nrrd/.nhdr) + MetaImage (.mha/.mhd+.raw) 3B Hacim Okuyucu
 * 3) 3B Yüzey Ağı (.stl Binary/ASCII, .obj, DICOM Encapsulated STL/OBJ) + meshWin
 * 4) DICOM Waveform (ECG/HD/EEG) + EDF/EDF+ (.edf) + Milimetrik EKG Kâğıdı & Kaliper (waveformWin)
 * 5) DICOM Video (H.264/HEVC/MPEG-2) Oynatıcı & Kare Yakalama (videoWin)
 * 6) DICOM OCT (OPT) + Fundus (OP) Senkron Görünüm (octWin) & Key Object (KO) Yer İmleri (koWin)
 */

/* ==================== 1) BIGTIFF / .SVS / .OME.TIF PİRAMİT WSI ==================== */
async function probeBigTiffWsi(file){
  if(!file||!(file instanceof File)||file.size<16)return null;
  const nm=file.name||'';
  const isSvsName=/\.(svs|btf|ome\.tiff?)$/i.test(nm);
  const isTiffName=/\.tiff?$/i.test(nm);
  if(!isSvsName&&!isTiffName)return null;
  try{
    const hBuf=await file.slice(0,16).arrayBuffer();
    const dv0=new DataView(hBuf);
    const b0=dv0.getUint8(0),b1=dv0.getUint8(1);
    const le=(b0===0x49&&b1===0x49)?true:(b0===0x4D&&b1===0x4D?false:null);
    if(le===null)return null;
    const ver=dv0.getUint16(2,le);
    if(ver!==42&&ver!==43)return null;
    const big=ver===43;
    const readU64=(dv,o)=>le?(dv.getUint32(o,true)+dv.getUint32(o+4,true)*4294967296):(dv.getUint32(o,false)*4294967296+dv.getUint32(o+4,false));
    let ifdOff=big?readU64(dv0,8):dv0.getUint32(4,le);
    const typeSz=[0,1,1,2,4,8,1,1,2,4,8,4,8,4,0,0,8,8,8];
    const readArr=async(type,cnt,valOff,inlineBytes)=>{
      const sz=typeSz[type]||1,tot=cnt*sz,lim=big?8:4;
      let raw;
      if(tot<=lim){raw=inlineBytes.subarray(0,tot);}
      else{
        if(valOff+tot>file.size||tot>64*1024*1024)return null;
        raw=new Uint8Array(await file.slice(valOff,valOff+tot).arrayBuffer());
      }
      const dv=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
      if(type===2)return new TextDecoder('utf-8',{fatal:false}).decode(raw).replace(/\0+$/,'');
      if(type===7||type===1)return raw;
      const out=[];
      for(let i=0;i<cnt;i++){
        const o=i*sz;
        if(type===3)out.push(dv.getUint16(o,le));
        else if(type===4||type===13)out.push(dv.getUint32(o,le));
        else if(type===16||type===18)out.push(readU64(dv,o));
        else if(type===5)out.push(dv.getUint32(o,le)/Math.max(1,dv.getUint32(o+4,le)));
        else if(type===11)out.push(dv.getFloat32(o,le));
        else if(type===12)out.push(dv.getFloat64(o,le));
        else out.push(raw[o]);
      }
      return out;
    };
    const levels=[];
    const visited=new Set();
    let safety=0;
    while(ifdOff>0&&ifdOff<file.size&&!visited.has(ifdOff)&&safety++<32){
      visited.add(ifdOff);
      const cntLen=big?8:2,entSz=big?20:12,nextLen=big?8:4;
      const cBuf=await file.slice(ifdOff,Math.min(file.size,ifdOff+cntLen)).arrayBuffer();
      const cDv=new DataView(cBuf);
      const nEnt=big?readU64(cDv,0):cDv.getUint16(0,le);
      if(!nEnt||nEnt>512)break;
      const bodyLen=nEnt*entSz+nextLen;
      const eBuf=await file.slice(ifdOff+cntLen,Math.min(file.size,ifdOff+cntLen+bodyLen)).arrayBuffer();
      const eDv=new DataView(eBuf),eU8=new Uint8Array(eBuf);
      const tags={};
      for(let i=0;i<nEnt;i++){
        const o=i*entSz;
        const tag=eDv.getUint16(o,le);
        const type=eDv.getUint16(o+2,le);
        const cnt=big?readU64(eDv,o+4):eDv.getUint32(o+4,le);
        const vPos=big?o+12:o+8;
        const valOff=big?readU64(eDv,vPos):eDv.getUint32(vPos,le);
        if([254,256,257,258,259,262,270,277,322,323,324,325,347].includes(tag)){
          tags[tag]=await readArr(type,cnt,valOff,eU8.subarray(vPos,vPos+(big?8:4)));
        }
      }
      ifdOff=big?readU64(eDv,nEnt*entSz):eDv.getUint32(nEnt*entSz,le);
      const w=tags[256]&&tags[256][0],h=tags[257]&&tags[257][0];
      const tw=tags[322]&&tags[322][0],th=tags[323]&&tags[323][0];
      const toffs=tags[324],tcnts=tags[325];
      if(!w||!h||!tw||!th||!toffs||!tcnts||!toffs.length)continue;
      const comp=(tags[259]&&tags[259][0])||1;
      if(![1,7,8,32946,33003,33005].includes(comp))continue;
      const spp=(tags[277]&&tags[277][0])||3;
      const bits=(tags[258]&&tags[258][0])||8;
      const desc=typeof tags[270]==='string'?tags[270]:'';
      const subType=(tags[254]&&tags[254][0])||0;
      const mppM=desc.match(/MPP\s*=\s*([0-9.]+)/i);
      const psMm=mppM?parseFloat(mppM[1])/1000:0.0005;
      const ts=comp===7?'1.2.840.10008.1.2.4.50':((comp===33003||comp===33005)?'1.2.840.10008.1.2.4.91':'1.2.840.10008.1.2.1');
      const gCols=Math.ceil(w/tw),gRows=Math.ceil(h/th);
      const isThumb=(subType&2)!==0&&levels.length>0&&w<1200&&h<1200;
      const tMap=new Map([[0x0008103E,{vr:'LO',v:[nm]}],[0x00080060,{vr:'CS',v:['SM']}]]);
      levels.push({
        file,name:nm,size:file.size,
        suid:'tiff_wsi|'+nm+'|'+file.size,stuid:'tiff_wsi|'+nm,sop:'tiff|'+nm+'|'+levels.length,
        desc:nm+(big?' (BigTIFF)':' (TIFF)'),ts,encap:comp===7||comp===33003||comp===33005,
        cols:tw,rows:th,totalCols:w,totalRows:h,gridCols:gCols,gridRows:gRows,
        nf:Math.min(toffs.length,tcnts.length),spp,bits,photo:spp===3?'RGB':'MONOCHROME2',
        psX:psMm,psY:psMm,psKnown:!!mppM,
        imgType:isThumb?'DERIVED\\PRIMARY\\THUMBNAIL':'ORIGINAL\\PRIMARY\\VOLUME',
        isOverview:false,
        dimOrg:'TILED_FULL',sparseMap:null,tags:tMap,
        offsets:toffs,lengths:tcnts,indexed:true,
        isTiff:true,tiffComp:comp,tiffJpegTables:tags[347] instanceof Uint8Array?tags[347]:null,
        tiffDeflate:comp===8||comp===32946
      });
    }
    if(!levels.length)return null;
    /* Normal küçük film taramalarını (.tif/.tiff) Film QA'ya bırak; yalnız .svs/.ome.tif veya >4096px/çok-katmanlı tiled TIFF'leri WSI yap */
    const maxDim=Math.max(...levels.map(l=>Math.max(l.totalCols,l.totalRows)));
    if(!isSvsName&&levels.length<2&&maxDim<4096)return null;
    return levels;
  }catch(_){return null;}
}

/* ==================== 2) NRRD (.nrrd) & METAIMAGE (.mha / .mhd+.raw) ==================== */
async function _medDecomp(u8,fmt){
  if(typeof DecompressionStream==='undefined')throw new Error('Tarayıcı sıkıştırma çözümünü desteklemiyor');
  const ds=new Blob([u8]).stream().pipeThrough(new DecompressionStream(fmt));
  return await new Response(ds).arrayBuffer();
}

function _buildVolSeriesFromArray(arr,nx,ny,nz,sx,sy,sz,origin,mod,desc,name,keyPrefix){
  const n=nx*ny*nz;
  let mn=Infinity,mx=-Infinity;
  for(let i=0;i<arr.length;i++){const v=arr[i];if(Number.isFinite(v)){if(v<mn)mn=v;if(v>mx)mx=v;}}
  if(!Number.isFinite(mn)){mn=0;mx=1;}
  if(mx<=mn)mx=mn+1;
  const intLike=!(arr instanceof Float32Array)&&mn>=-32768&&mx<=32767;
  let data,slope=1,icpt=0,dmin,dmax;
  if(intLike){
    data=new Int16Array(n);dmin=Math.round(mn);dmax=Math.round(mx);
    for(let i=0;i<Math.min(n,arr.length);i++)data[i]=Math.round(arr[i]);
  }else{
    slope=(mx-mn)/65534;icpt=mn;data=new Uint16Array(n);dmin=0;dmax=65534;
    for(let i=0;i<Math.min(n,arr.length);i++){
      const v=Number.isFinite(arr[i])?arr[i]:mn;
      data[i]=Math.max(0,Math.min(65534,Math.round((v-icpt)/slope)));
    }
  }
  const hist=new Uint32Array(dmax-dmin+1);
  for(let i=0;i<n;i++){const idx=data[i]-dmin;if(idx>=0&&idx<hist.length)hist[idx]++;}
  const tMap=new Map([[0x00080060,{vr:'CS',v:[mod]}],[0x0008103E,{vr:'LO',v:[desc]}],[0x00280010,{vr:'US',v:[ny]}],[0x00280011,{vr:'US',v:[nx]}],[0x00280030,{vr:'DS',v:[String(sy||1),String(sx||1)]}],[0x00180050,{vr:'DS',v:[String(sz||1)]}]]);
  const forUid=keyPrefix+'_'+Date.now().toString(36);
  const O=origin&&origin.length>=3?origin.slice(0,3):[0,0,0];
  const vol={
    id:++volCounter,nx,ny,nz,sx:sx||1,sy:sy||1,sz:sz||1,data,color:false,stride:1,psKnown:true,
    min:dmin,max:dmax,slope,icpt,hist,hmin:mn,hmax:mx,mono1:false,wc:null,ww:null,
    uniform:true,mod,units:mod==='CT'?'HU':'',suv:false,suvF:1,suvPerKg:null,
    forUid,geom:{O,r:[1,0,0],c:[0,1,0],n:[0,0,1],hasPos:true},std:true,
    sliceTags:Array.from({length:nz},()=>tMap),lut:null,lutKey:''
  };
  return {
    key:`${keyPrefix}|${name}|${nx}x${ny}x${nz}`,
    name:`${mod} · ${desc} · ${nz} kesit · ${nx}×${ny}`,
    desc,snum:0,sub:0,n:nz,entries:null,vol,markers:[],rulers:[],
    mod,color:false,refPlan:'',forUid,srcTS:''
  };
}

function _typedFromRaw(buf,typeStr,n,le){
  const dv=new DataView(buf),t=typeStr.toLowerCase().trim();
  if(t==='uint8'||t==='unsigned char'||t==='uchar'||t==='met_uchar')return new Uint8Array(buf,0,Math.min(n,buf.byteLength));
  if(t==='int8'||t==='signed char'||t==='char'||t==='met_char'){const s=new Int8Array(buf,0,Math.min(n,buf.byteLength)),o=new Int16Array(s.length);for(let i=0;i<s.length;i++)o[i]=s[i];return o;}
  if(t==='int16'||t==='short'||t==='signed short'||t==='int16_t'||t==='met_short'){
    const cnt=Math.min(n,buf.byteLength>>1),o=new Int16Array(cnt);
    for(let i=0;i<cnt;i++)o[i]=dv.getInt16(i*2,le);return o;
  }
  if(t==='uint16'||t==='ushort'||t==='unsigned short'||t==='uint16_t'||t==='met_ushort'){
    const cnt=Math.min(n,buf.byteLength>>1),o=new Uint16Array(cnt);
    for(let i=0;i<cnt;i++)o[i]=dv.getUint16(i*2,le);return o;
  }
  if(t==='int32'||t==='int'||t==='signed int'||t==='int32_t'||t==='met_int'){
    const cnt=Math.min(n,buf.byteLength>>2),o=new Float32Array(cnt);
    for(let i=0;i<cnt;i++)o[i]=dv.getInt32(i*4,le);return o;
  }
  if(t==='uint32'||t==='uint'||t==='unsigned int'||t==='uint32_t'||t==='met_uint'){
    const cnt=Math.min(n,buf.byteLength>>2),o=new Float32Array(cnt);
    for(let i=0;i<cnt;i++)o[i]=dv.getUint32(i*4,le);return o;
  }
  if(t==='float'||t==='float32'||t==='met_float'){
    const cnt=Math.min(n,buf.byteLength>>2),o=new Float32Array(cnt);
    for(let i=0;i<cnt;i++)o[i]=dv.getFloat32(i*4,le);return o;
  }
  if(t==='double'||t==='float64'||t==='met_double'){
    const cnt=Math.min(n,buf.byteLength>>3),o=new Float32Array(cnt);
    for(let i=0;i<cnt;i++)o[i]=dv.getFloat64(i*8,le);return o;
  }
  throw new Error('Desteklenmeyen veri tipi: '+typeStr);
}

async function parseNrrd(buf,name){
  const u8=new Uint8Array(buf);
  let sep=-1,sepLen=2;
  for(let i=0;i<Math.min(u8.length-1,65536);i++){
    if(u8[i]===10&&u8[i+1]===10){sep=i;sepLen=2;break;}
    if(i+3<u8.length&&u8[i]===13&&u8[i+1]===10&&u8[i+2]===13&&u8[i+3]===10){sep=i;sepLen=4;break;}
  }
  const hdrTxt=new TextDecoder('utf-8').decode(u8.subarray(0,sep>=0?sep:Math.min(u8.length,8192)));
  if(!/^NRRD000/i.test(hdrTxt.trim()))throw new Error('Geçerli NRRD başlığı bulunamadı');
  const kv={};
  hdrTxt.split(/\r?\n/).forEach(line=>{
    if(!line||line.startsWith('#'))return;
    const m=line.match(/^([^:]+):(.*)$/);
    if(m)kv[m[1].trim().toLowerCase()]=m[2].trim();
  });
  const sizes=(kv.sizes||'').split(/\s+/).map(Number).filter(Number.isFinite);
  if(sizes.length<2)throw new Error('NRRD boyut bilgisi eksik');
  const nx=sizes[0],ny=sizes[1],nz=sizes[2]||1;
  let sx=1,sy=1,sz=1;
  if(kv.spacings){
    const sp=kv.spacings.split(/\s+/).map(Number);
    if(sp[0]>0)sx=sp[0];if(sp[1]>0)sy=sp[1];if(sp[2]>0)sz=sp[2];
  }else if(kv['space directions']){
    const vecs=[...kv['space directions'].matchAll(/\(([^)]+)\)/g)].map(m=>m[1].split(',').map(Number));
    const norm=v=>v?Math.hypot(...v):1;
    if(vecs[0])sx=norm(vecs[0])||1;if(vecs[1])sy=norm(vecs[1])||1;if(vecs[2])sz=norm(vecs[2])||1;
  }
  let origin=[0,0,0];
  if(kv['space origin']){
    const om=kv['space origin'].match(/\(([^)]+)\)/);
    if(om){const a=om[1].split(',').map(Number);if(a.length>=3&&a.every(Number.isFinite))origin=a.slice(0,3);}
  }
  const le=(kv.endian||'little').toLowerCase()!=='big';
  const enc=(kv.encoding||'raw').toLowerCase();
  if(sep<0)throw new Error('NRRD veri gövdesi bulunamadı (.nhdr ise veri dosyasını birlikte seçin)');
  let pay=u8.slice(sep+sepLen);
  let rawBuf=pay.buffer;
  if(enc==='gzip'||enc==='gz'){rawBuf=await _medDecomp(pay,'gzip');}
  else if(enc!=='raw'){throw new Error('Desteklenmeyen NRRD kodlaması: '+enc);}
  const arr=_typedFromRaw(rawBuf,kv.type||'short',nx*ny*nz,le);
  const desc=name.replace(/\.nrrd$/i,'');
  return _buildVolSeriesFromArray(arr,nx,ny,nz,sx,sy,sz,origin,'NRRD',desc,name,'nrrd');
}

async function parseMha(buf,name,extRawBuf){
  const u8=new Uint8Array(buf);
  const maxH=Math.min(u8.length,16384);
  const headStr=new TextDecoder('iso-8859-1').decode(u8.subarray(0,maxH));
  const lines=headStr.split(/\r?\n/);
  const kv={};let dataOff=0,pos=0;
  for(const line of lines){
    const idx=headStr.indexOf(line,pos);
    pos=idx+line.length;
    if(headStr[pos]==='\r')pos++;
    if(headStr[pos]==='\n')pos++;
    const eq=line.indexOf('=');
    if(eq>0){
      const k=line.slice(0,eq).trim().toLowerCase(),v=line.slice(eq+1).trim();
      kv[k]=v;
      if(k==='elementdatafile'){dataOff=pos;break;}
    }
  }
  if(!kv.dimsize||!kv.elementtype)throw new Error('Geçerli MetaImage (.mha/.mhd) başlığı değil');
  const ds=kv.dimsize.split(/\s+/).map(Number).filter(Number.isFinite);
  const nx=ds[0]||1,ny=ds[1]||1,nz=ds[2]||1;
  const sp=(kv.elementspacing||'1 1 1').split(/\s+/).map(Number);
  const sx=sp[0]>0?sp[0]:1,sy=sp[1]>0?sp[1]:1,sz=sp[2]>0?sp[2]:1;
  const org=(kv.offset||kv.position||'0 0 0').split(/\s+/).map(Number);
  const origin=org.length>=3&&org.every(Number.isFinite)?org.slice(0,3):[0,0,0];
  const le=(kv.binarydatabyteordermsb||kv.elementbyteordermsb||'false').toLowerCase()!=='true';
  const comp=(kv.compresseddata||'false').toLowerCase()==='true';
  const df=(kv.elementdatafile||'LOCAL').trim();
  let payU8;
  if(df.toUpperCase()==='LOCAL'){payU8=u8.slice(dataOff);}
  else if(extRawBuf){payU8=new Uint8Array(extRawBuf);}
  else throw new Error('MetaImage veri dosyası eksik: '+df+' (klasörle birlikte seçin)');
  let rawBuf=payU8.buffer.slice(payU8.byteOffset,payU8.byteOffset+payU8.byteLength);
  if(comp){
    try{rawBuf=await _medDecomp(payU8,'deflate');}
    catch(_){rawBuf=await _medDecomp(payU8,'gzip');}
  }
  const arr=_typedFromRaw(rawBuf,kv.elementtype,nx*ny*nz,le);
  const desc=name.replace(/\.(mha|mhd)$/i,'');
  return _buildVolSeriesFromArray(arr,nx,ny,nz,sx,sy,sz,origin,'MHA',desc,name,'mha');
}

/* ==================== 3) 3B YÜZEY AĞI (.STL / .OBJ / DICOM ENCAPSULATED STL) ==================== */
function parseMesh(buf,name,fmtHint){
  const u8=buf instanceof Uint8Array?buf:new Uint8Array(buf);
  const ext=(fmtHint||(name.split('.').pop()||'')).toLowerCase();
  const tris=[];
  if(ext==='obj'){
    const txt=new TextDecoder('utf-8',{fatal:false}).decode(u8);
    const verts=[];
    for(const line of txt.split(/\r?\n/)){
      const s=line.trim();
      if(s.startsWith('v ')){
        const p=s.split(/\s+/);
        if(p.length>=4)verts.push([+p[1],+p[2],+p[3]]);
      }else if(s.startsWith('f ')){
        const p=s.split(/\s+/).slice(1).map(tok=>{const i=parseInt(tok.split('/')[0],10);return i<0?verts.length+i:i-1;});
        for(let k=1;k+1<p.length;k++){
          const a=verts[p[0]],b=verts[p[k]],c=verts[p[k+1]];
          if(a&&b&&c)tris.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
        }
      }
    }
  }else{
    /* STL: önce binary kontrol (84 + nTri*50 === byteLength) */
    let isBin=false;
    if(u8.byteLength>=84){
      const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
      const nTri=dv.getUint32(80,true);
      if(84+nTri*50===u8.byteLength&&nTri>0&&nTri<10000000){
        isBin=true;
        for(let i=0;i<nTri;i++){
          const o=84+i*50+12;
          tris.push(
            dv.getFloat32(o,true),dv.getFloat32(o+4,true),dv.getFloat32(o+8,true),
            dv.getFloat32(o+12,true),dv.getFloat32(o+16,true),dv.getFloat32(o+20,true),
            dv.getFloat32(o+24,true),dv.getFloat32(o+28,true),dv.getFloat32(o+32,true)
          );
        }
      }
    }
    if(!isBin){
      const txt=new TextDecoder('utf-8',{fatal:false}).decode(u8);
      const vs=[];
      for(const m of txt.matchAll(/vertex\s+([-\d.eE+]+)\s+([-\d.eE+]+)\s+([-\d.eE+]+)/gi)){
        vs.push(+m[1],+m[2],+m[3]);
      }
      const nTri=Math.floor(vs.length/9);
      for(let i=0;i<nTri*9;i++)tris.push(vs[i]);
    }
  }
  const nTri=Math.floor(tris.length/9);
  if(!nTri)throw new Error('3B yüzey üçgeni bulunamadı');
  const arr=new Float32Array(tris);
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity,vol=0,area=0;
  for(let i=0;i<nTri;i++){
    const o=i*9;
    const ax=arr[o],ay=arr[o+1],az=arr[o+2],bx=arr[o+3],by=arr[o+4],bz=arr[o+5],cx=arr[o+6],cy=arr[o+7],cz=arr[o+8];
    x0=Math.min(x0,ax,bx,cx);x1=Math.max(x1,ax,bx,cx);
    y0=Math.min(y0,ay,by,cy);y1=Math.max(y1,ay,by,cy);
    z0=Math.min(z0,az,bz,cz);z1=Math.max(z1,az,bz,cz);
    const ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az;
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    area+=0.5*Math.hypot(nx,ny,nz);
    vol+=(ax*(by*cz-bz*cy)+ay*(bz*cx-bx*cz)+az*(bx*cy-by*cx))/6;
  }
  return {
    name:name||'3B Model',fmt:(ext||'stl').toUpperCase(),tris:arr,nTri,
    center:[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],
    size:[x1-x0,y1-y0,z1-z0],
    radius:Math.max(1e-3,Math.hypot(x1-x0,y1-y0,z1-z0)/2),
    areaCm2:area/100,volCm3:Math.abs(vol)/1000
  };
}

function meshWin(){
  const w=mkWin('meshWin',TX('3B Yüzey Ağı (STL / OBJ)'),860);
  w._redraw=()=>meshWin();
  const list=S.meshes||[];
  const body=w.querySelector('.wbody');w.hidden=false;
  if(!list.length){
    body.innerHTML=`<p class="sub">${esc(TX('Yüklü 3B yüzey modeli yok. .stl, .obj veya DICOM Encapsulated STL dosyası açın.'))}</p>`;
    return;
  }
  let idx=list.length-1,yaw=0.6,pitch=0.35,zoom=1,mode='solid';
  body.innerHTML=`
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
      <select id="meshSel" style="flex:1;min-width:180px"></select>
      <select id="meshMode">
        <option value="solid">${esc(TX('Düz Gölgeleme'))}</option>
        <option value="wire">${esc(TX('Tel Kafes'))}</option>
        <option value="xray">X-Ray</option>
      </select>
      <button type="button" id="meshRst">${esc(TX('Sıfırla'))}</button>
      <button type="button" id="meshPng">PNG</button>
    </div>
    <canvas id="meshCv" width="800" height="460" style="width:100%;height:420px;background:#0b1118;border:1px solid var(--bd);border-radius:6px;cursor:grab;display:block"></canvas>
    <div id="meshInfo" class="sub" style="margin-top:6px"></div>`;
  const sel=body.querySelector('#meshSel'),cv=body.querySelector('#meshCv'),ctx=cv.getContext('2d');
  list.forEach((m,i)=>sel.add(new Option(`${m.name} (${m.fmt} · ${m.nTri} üçgen)`,i)));
  sel.value=String(idx);
  const draw=()=>{
    const m=list[idx];if(!m)return;
    const W=cv.width,H=cv.height;
    ctx.fillStyle='#0b1118';ctx.fillRect(0,0,W,H);
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const sc=(Math.min(W,H)*0.42/m.radius)*zoom;
    const [cx0,cy0,cz0]=m.center;
    const proj=(x,y,z)=>{
      const dx=x-cx0,dy=y-cy0,dz=z-cz0;
      const x1=dx*cy-dz*sy,z1=dx*sy+dz*cy;
      const y2=dy*cp-z1*sp,z2=dy*sp+z1*cp;
      return [W/2+x1*sc,H/2-y2*sc,z2];
    };
    /* Çok büyük ağlarda etkileşim akıcılığı için örnekleme */
    const step=m.nTri>40000?Math.ceil(m.nTri/40000):1;
    const faces=[];
    const a=m.tris;
    for(let i=0;i<m.nTri;i+=step){
      const o=i*9;
      const p1=proj(a[o],a[o+1],a[o+2]),p2=proj(a[o+3],a[o+4],a[o+5]),p3=proj(a[o+6],a[o+7],a[o+8]);
      const ux=p2[0]-p1[0],uy=p2[1]-p1[1],uz=p2[2]-p1[2];
      const vx=p3[0]-p1[0],vy=p3[1]-p1[1],vz=p3[2]-p1[2];
      const nz=ux*vy-uy*vx;
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz;
      const nlen=Math.hypot(nx,ny,nz)||1;
      const lit=Math.abs(nz)/nlen;
      faces.push({p1,p2,p3,z:(p1[2]+p2[2]+p3[2])/3,lit});
    }
    faces.sort((u,v)=>u.z-v.z);
    for(const f of faces){
      ctx.beginPath();ctx.moveTo(f.p1[0],f.p1[1]);ctx.lineTo(f.p2[0],f.p2[1]);ctx.lineTo(f.p3[0],f.p3[1]);ctx.closePath();
      if(mode==='wire'){
        ctx.strokeStyle='rgba(76,194,176,0.75)';ctx.lineWidth=0.8;ctx.stroke();
      }else if(mode==='xray'){
        ctx.fillStyle='rgba(76,194,176,0.12)';ctx.fill();
        ctx.strokeStyle='rgba(120,220,255,0.28)';ctx.lineWidth=0.6;ctx.stroke();
      }else{
        const b=Math.round(55+180*f.lit);
        ctx.fillStyle=`rgb(${Math.round(b*0.65)},${Math.round(b*0.88)},${b})`;
        ctx.fill();
      }
    }
    body.querySelector('#meshInfo').textContent=`${m.name} · ${m.nTri.toLocaleString()} üçgen · Boyut: ${m.size[0].toFixed(1)}×${m.size[1].toFixed(1)}×${m.size[2].toFixed(1)} mm · Yüzey: ${m.areaCm2.toFixed(2)} cm² · Hacim: ${m.volCm3.toFixed(2)} cm³`;
  };
  let drag=null;
  cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);};
  cv.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*0.01;pitch=Math.max(-1.5,Math.min(1.5,pitch+(e.clientY-drag[1])*0.01));drag=[e.clientX,e.clientY];draw();};
  cv.onpointerup=()=>{drag=null;};
  cv.onwheel=e=>{e.preventDefault();zoom=Math.max(0.2,Math.min(8,zoom*(e.deltaY>0?0.9:1.1)));draw();};
  sel.onchange=()=>{idx=+sel.value;draw();};
  body.querySelector('#meshMode').onchange=e=>{mode=e.target.value;draw();};
  body.querySelector('#meshRst').onclick=()=>{yaw=0.6;pitch=0.35;zoom=1;draw();};
  body.querySelector('#meshPng').onclick=()=>download(cv.toDataURL('image/png'),(list[idx].name||'model')+'.png');
  draw();
}

/* ==================== 4) EDF/EDF+ & DICOM WAVEFORM (ECG / EEG) ==================== */
function parseEDF(buf,name){
  if(buf.byteLength<256)throw new Error('EDF başlığı eksik');
  const u8=new Uint8Array(buf),dec=new TextDecoder('ascii');
  const txt=(a,b)=>dec.decode(u8.subarray(a,b)).trim();
  const pat=txt(8,88),rec=txt(88,168),startDate=txt(168,176);
  const hdrBytes=parseInt(txt(184,192),10)||256;
  const nRec=parseInt(txt(236,244),10);
  const recDur=parseFloat(txt(244,252))||1;
  const ns=parseInt(txt(252,256),10)||0;
  if(!ns||hdrBytes>buf.byteLength)throw new Error('Geçersiz EDF sinyal sayısı');
  const readFld=(off,len)=>{const a=[];for(let i=0;i<ns;i++)a.push(txt(off+i*len,off+(i+1)*len));return a;};
  const labels=readFld(256,16);
  const units=readFld(256+ns*96,8);
  const pMin=readFld(256+ns*104,8).map(Number);
  const pMax=readFld(256+ns*112,8).map(Number);
  const dMin=readFld(256+ns*120,8).map(Number);
  const dMax=readFld(256+ns*128,8).map(Number);
  const spr=readFld(256+ns*216,8).map(x=>parseInt(x,10)||0);
  const recBytes=spr.reduce((a,b)=>a+b*2,0);
  const actualRecs=nRec>0?Math.min(nRec,Math.floor((buf.byteLength-hdrBytes)/Math.max(1,recBytes))):Math.floor((buf.byteLength-hdrBytes)/Math.max(1,recBytes));
  if(actualRecs<=0)throw new Error('EDF veri kaydı bulunamadı');
  const dv=new DataView(buf);
  const channels=[];
  let fsMain=256;
  for(let s=0;s<ns;s++){
    if(/EDF Annotations/i.test(labels[s])||!spr[s])continue;
    const total=actualRecs*spr[s];
    const out=new Float32Array(total);
    const gain=(pMax[s]-pMin[s])/Math.max(1e-9,dMax[s]-dMin[s]);
    const offP=pMin[s]-gain*dMin[s];
    const isUv=/uV|µV/i.test(units[s]);
    const scaleUv=isUv?0.001:1;
    let recChOff=0;for(let k=0;k<s;k++)recChOff+=spr[k]*2;
    for(let r=0;r<actualRecs;r++){
      const base=hdrBytes+r*recBytes+recChOff;
      for(let i=0;i<spr[s];i++)out[r*spr[s]+i]=(dv.getInt16(base+i*2,true)*gain+offP)*scaleUv;
    }
    fsMain=spr[s]/recDur;
    channels.push({name:labels[s]||('CH'+(s+1)),unit:isUv?'mV':(units[s]||'mV'),samples:out,fs:spr[s]/recDur});
  }
  return {
    kind:'edf',title:name.replace(/\.edf$/i,''),patient:pat||rec,patId:'',date:startDate,mod:'EEG/EDF',
    groups:[{label:name,fs:fsMain,nSamp:channels[0]?channels[0].samples.length:0,duration:actualRecs*recDur,channels}]
  };
}

function waveformWin(){
  const w=mkWin('waveWin',TX('EKG / Dalga Formu (DICOM ECG · EDF)'),960);
  w._redraw=()=>waveformWin();
  const list=S.waves||[];
  const body=w.querySelector('.wbody');w.hidden=false;
  if(!list.length){
    body.innerHTML=`<p class="sub">${esc(TX('Yüklü EKG / dalga formu yok. DICOM ECG (.dcm) veya EDF (.edf) dosyası açın.'))}</p>`;
    return;
  }
  let wi=list.length-1,speed=25,gain=10,tOff=0,calA=null,calB=null;
  body.innerHTML=`
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
      <select id="wvSel" style="flex:1;min-width:180px"></select>
      <label style="font-size:12px">${esc(TX('Hız'))}: <select id="wvSpd"><option value="25">25 mm/s</option><option value="50">50 mm/s</option><option value="12.5">12.5 mm/s</option></select></label>
      <label style="font-size:12px">${esc(TX('Kazanç'))}: <select id="wvGain"><option value="5">5 mm/mV</option><option value="10" selected>10 mm/mV</option><option value="20">20 mm/mV</option></select></label>
      <label style="font-size:12px">${esc(TX('Zaman'))}: <input type="range" id="wvTime" min="0" max="100" value="0" style="width:120px"></label>
      <button type="button" id="wvClr">${esc(TX('Kaliperi temizle'))}</button>
      <button type="button" id="wvPng">PNG</button>
    </div>
    <canvas id="wvCv" width="920" height="520" style="width:100%;height:460px;background:#fff8f6;border:1px solid var(--bd);border-radius:6px;cursor:crosshair;display:block"></canvas>
    <div id="wvInfo" class="sub" style="margin-top:6px"></div>`;
  const sel=body.querySelector('#wvSel'),cv=body.querySelector('#wvCv'),ctx=cv.getContext('2d'),tRng=body.querySelector('#wvTime');
  list.forEach((x,i)=>sel.add(new Option(`${x.title} (${x.mod} · ${x.groups[0]?x.groups[0].channels.length:0} kanal)`,i)));
  sel.value=String(wi);
  const draw=()=>{
    const wf=list[wi],g=wf&&wf.groups&&wf.groups[0];if(!g||!g.channels.length)return;
    const W=cv.width,H=cv.height,pxPerMm=4;
    const pxPerSec=speed*pxPerMm,pxPerMv=gain*pxPerMm;
    const visSec=W/pxPerSec;
    const maxOff=Math.max(0,g.duration-visSec);
    const startSec=(+tRng.value/100)*maxOff;
    tOff=startSec;
    /* Milimetrik EKG kâğıdı (1 mm ince, 5 mm kalın pembe/kırmızı ızgara) */
    ctx.fillStyle='#fff9f7';ctx.fillRect(0,0,W,H);
    ctx.lineWidth=0.6;ctx.strokeStyle='rgba(230,130,130,0.28)';
    ctx.beginPath();
    for(let x=0;x<=W;x+=pxPerMm){ctx.moveTo(x,0);ctx.lineTo(x,H);}
    for(let y=0;y<=H;y+=pxPerMm){ctx.moveTo(0,y);ctx.lineTo(W,y);}
    ctx.stroke();
    ctx.lineWidth=1;ctx.strokeStyle='rgba(215,75,75,0.48)';
    ctx.beginPath();
    for(let x=0;x<=W;x+=pxPerMm*5){ctx.moveTo(x,0);ctx.lineTo(x,H);}
    for(let y=0;y<=H;y+=pxPerMm*5){ctx.moveTo(0,y);ctx.lineTo(W,y);}
    ctx.stroke();
    const chs=g.channels,rowH=H/Math.max(1,chs.length);
    ctx.font='bold 12px system-ui,sans-serif';
    chs.forEach((ch,ci)=>{
      const yMid=(ci+0.5)*rowH;
      const fs=ch.fs||g.fs||500,arr=ch.samples;
      const i0=Math.max(0,Math.floor(startSec*fs)),i1=Math.min(arr.length-1,Math.ceil((startSec+visSec)*fs));
      ctx.strokeStyle='#111827';ctx.lineWidth=1.35;ctx.beginPath();
      const step=Math.max(1,Math.floor((i1-i0)/(W*2)));
      for(let i=i0;i<=i1;i+=step){
        const x=(i/fs-startSec)*pxPerSec;
        const y=yMid-arr[i]*pxPerMv;
        if(i===i0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
      ctx.fillStyle='rgba(255,249,247,0.88)';ctx.fillRect(4,yMid-rowH*0.42,58,16);
      ctx.fillStyle='#991b1b';ctx.fillText(ch.name,8,yMid-rowH*0.42+12);
    });
    if(calA){
      ctx.strokeStyle='#0284c7';ctx.lineWidth=1.5;ctx.setLineDash([4,3]);
      ctx.beginPath();ctx.moveTo(calA.x,0);ctx.lineTo(calA.x,H);ctx.stroke();
      if(calB){
        ctx.beginPath();ctx.moveTo(calB.x,0);ctx.lineTo(calB.x,H);ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle='rgba(2,132,199,0.12)';
        ctx.fillRect(Math.min(calA.x,calB.x),0,Math.abs(calB.x-calA.x),H);
      }
      ctx.setLineDash([]);
    }
    let calTxt=TX('Kaliper için grafikte iki noktaya tıklayın (Δt ms, BPM, mV).');
    if(calA&&calB){
      const dtMs=Math.abs(calB.x-calA.x)/pxPerSec*1000;
      const bpm=dtMs>20?(60000/dtMs).toFixed(1):'—';
      const dMv=Math.abs(calB.y-calA.y)/pxPerMv;
      calTxt=`Kaliper: Δt = ${dtMs.toFixed(1)} ms (${bpm} bpm) · ΔV = ${dMv.toFixed(2)} mV`;
    }
    body.querySelector('#wvInfo').textContent=`${wf.title} · ${wf.patient||'—'} · ${g.fs} Hz · ${g.duration.toFixed(1)} s · ${chs.length} kanal · ${calTxt}`;
  };
  cv.onclick=e=>{
    const r=cv.getBoundingClientRect();
    const pt={x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height};
    if(!calA||calB){calA=pt;calB=null;}else{calB=pt;}
    draw();
  };
  sel.onchange=()=>{wi=+sel.value;calA=calB=null;tRng.value='0';draw();};
  body.querySelector('#wvSpd').onchange=e=>{speed=+e.target.value;draw();};
  body.querySelector('#wvGain').onchange=e=>{gain=+e.target.value;draw();};
  tRng.oninput=()=>draw();
  body.querySelector('#wvClr').onclick=()=>{calA=calB=null;draw();};
  body.querySelector('#wvPng').onclick=()=>download(cv.toDataURL('image/png'),(list[wi].title||'ekg')+'.png');
  draw();
}

/* ==================== 5) DICOM VIDEO OYNATICI ==================== */
function videoWin(){
  const w=mkWin('videoWin',TX('DICOM Video Oynatıcı'),860);
  w._redraw=()=>videoWin();
  const list=S.videos||[];
  const body=w.querySelector('.wbody');w.hidden=false;
  if(!list.length){
    body.innerHTML=`<p class="sub">${esc(TX('Yüklü DICOM video yok. H.264, HEVC veya MPEG-2 gömülü DICOM dosyası açın.'))}</p>`;
    return;
  }
  let vi=list.length-1;
  body.innerHTML=`
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
      <select id="vidSel" style="flex:1;min-width:180px"></select>
      <button type="button" id="vidPrev">-1 ${esc(TX('kare'))}</button>
      <button type="button" id="vidNext">+1 ${esc(TX('kare'))}</button>
      <select id="vidRate"><option value="0.25">0.25×</option><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>
      <button type="button" id="vidSnap">${esc(TX('Kareyi PNG indir'))}</button>
      <button type="button" id="vidDl">${esc(TX('Ham videoyu indir'))}</button>
    </div>
    <div id="vidBox" style="background:#000;border-radius:6px;overflow:hidden;text-align:center">
      <video id="vidEl" controls playsinline style="max-width:100%;max-height:440px;display:block;margin:0 auto"></video>
    </div>
    <div id="vidMsg" class="sub" style="margin-top:6px"></div>`;
  const sel=body.querySelector('#vidSel'),vel=body.querySelector('#vidEl'),msg=body.querySelector('#vidMsg');
  list.forEach((v,i)=>sel.add(new Option(`${v.desc} (${v.tsName} · ${(v.bytes.byteLength/1048576).toFixed(2)} MB)`,i)));
  sel.value=String(vi);
  let curUrl='';
  const loadVid=()=>{
    const v=list[vi];if(!v)return;
    if(curUrl)try{URL.revokeObjectURL(curUrl);}catch(_){}
    curUrl=URL.createObjectURL(new Blob([v.bytes],{type:v.mime}));
    vel.src=curUrl;
    msg.textContent=`${v.desc} · ${v.patient||'—'} · ${v.tsName} · ${v.cols}×${v.rows} · ${v.fps.toFixed(1)} fps`;
    vel.onerror=()=>{
      msg.textContent=`${v.tsName} akışı bu tarayıcının yerleşik video çözücüsüyle doğrudan oynatılamadı (ör. MPEG-2 veya kapsayıcısız ham H.264). "Ham videoyu indir" ile kaydedip oynatabilirsiniz.`;
    };
  };
  sel.onchange=()=>{vi=+sel.value;loadVid();};
  body.querySelector('#vidRate').onchange=e=>{vel.playbackRate=+e.target.value;};
  body.querySelector('#vidPrev').onclick=()=>{vel.pause();vel.currentTime=Math.max(0,vel.currentTime-1/(list[vi].fps||30));};
  body.querySelector('#vidNext').onclick=()=>{vel.pause();vel.currentTime=vel.currentTime+1/(list[vi].fps||30);};
  body.querySelector('#vidSnap').onclick=()=>{
    if(!vel.videoWidth){setStatus('Video karesi henüz hazır değil.',true);return;}
    const c=document.createElement('canvas');c.width=vel.videoWidth;c.height=vel.videoHeight;
    c.getContext('2d').drawImage(vel,0,0);
    download(c.toDataURL('image/png'),(list[vi].desc||'dicom_video')+'_kare.png');
  };
  body.querySelector('#vidDl').onclick=()=>{
    const v=list[vi],ext=v.isMp2?'.mpg':'.mp4';
    download(curUrl,(v.desc||'dicom_video').replace(/[^\w\-]+/g,'_')+ext);
  };
  loadVid();
}

/* ==================== 6) OCT (OPT) + FUNDUS (OP) SENKRON GÖRÜNÜM ==================== */
function octWin(){
  const w=mkWin('octWin',TX('OCT + Fundus Senkron Görüntüleyici'),940);
  w._redraw=()=>octWin();
  const body=w.querySelector('.wbody');w.hidden=false;
  const octList=S.series.filter(s=>s.mod==='OPT'||s.mod==='OCT');
  const opList=S.series.filter(s=>s.mod==='OP'||s.mod==='OPM'||s.mod==='OPTBSV');
  if(!octList.length){
    body.innerHTML=`<p class="sub">${esc(TX('Yüklü DICOM OCT (OPT) serisi yok. Göz OCT (OPT) ve isteğe bağlı Fundus (OP) dosyalarını açın.'))}</p>`;
    return;
  }
  const octSer=octList[0],opSer=opList[0]||null;
  const vol=ensureVol(octSer),fVol=opSer?ensureVol(opSer):null;
  let k=Math.floor(vol.nz/2),calY1=null,calY2=null;
  body.innerHTML=`
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
      <span class="sub"><b>OCT:</b> ${esc(octSer.desc||octSer.name)} (${vol.nz} B-scan)</span>
      ${opSer?`<span class="sub"><b>Fundus:</b> ${esc(opSer.desc||opSer.name)}</span>`:`<span class="sub">${esc(TX('Fundus (OP) serisi yok — sentetik tarama haritası'))}</span>`}
      <label style="margin-left:auto;font-size:12px">B-scan: <input type="range" id="octSl" min="0" max="${Math.max(0,vol.nz-1)}" value="${k}" style="width:150px"> <span id="octIdx">${k+1}/${vol.nz}</span></label>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1.35fr;gap:10px">
      <canvas id="octFundus" width="380" height="380" style="width:100%;height:360px;background:#090d12;border:1px solid var(--bd);border-radius:6px;cursor:ns-resize"></canvas>
      <canvas id="octBscan" width="520" height="380" style="width:100%;height:360px;background:#000;border:1px solid var(--bd);border-radius:6px;cursor:crosshair"></canvas>
    </div>
    <div id="octInfo" class="sub" style="margin-top:6px"></div>`;
  const fc=body.querySelector('#octFundus'),fctx=fc.getContext('2d');
  const bc=body.querySelector('#octBscan'),bctx=bc.getContext('2d');
  const sl=body.querySelector('#octSl'),idxEl=body.querySelector('#octIdx');
  const drawVolSlice=(v,z,ctx,W,H)=>{
    const nx=v.nx,ny=v.ny,nxy=nx*ny,id=ctx.createImageData(nx,ny),out=id.data;
    if(v.color){
      const base=z*nxy*3;
      for(let i=0,j=0;i<nxy;i++,j+=4){out[j]=v.data[base+3*i];out[j+1]=v.data[base+3*i+1];out[j+2]=v.data[base+3*i+2];out[j+3]=255;}
    }else{
      const base=z*nxy,lo=v.wl-v.ww/2,inv=255/Math.max(1e-6,v.ww),slp=v.slope||1,icp=v.icpt||0;
      for(let i=0,j=0;i<nxy;i++,j+=4){
        const val=Math.max(0,Math.min(255,Math.round(((v.data[base+i]*slp+icp)-lo)*inv)));
        out[j]=out[j+1]=out[j+2]=val;out[j+3]=255;
      }
    }
    const tmp=document.createElement('canvas');tmp.width=nx;tmp.height=ny;tmp.getContext('2d').putImageData(id,0,0);
    ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(tmp,0,0,W,H);
  };
  const draw=()=>{
    if(fVol){drawVolSlice(fVol,0,fctx,fc.width,fc.height);}
    else{
      /* Fundus yoksa en-face projeksiyon haritası üret */
      fctx.fillStyle='#131a22';fctx.fillRect(0,0,fc.width,fc.height);
      fctx.strokeStyle='rgba(76,194,176,0.35)';fctx.strokeRect(20,20,fc.width-40,fc.height-40);
      fctx.fillStyle='#94a3b8';fctx.font='12px system-ui';fctx.fillText('OCT Tarama Alanı (En-Face)',28,42);
    }
    const yLine=20+(fc.height-40)*(k/Math.max(1,vol.nz-1));
    fctx.strokeStyle='#22d3ee';fctx.lineWidth=2;fctx.beginPath();fctx.moveTo(14,yLine);fctx.lineTo(fc.width-14,yLine);fctx.stroke();
    drawVolSlice(vol,k,bctx,bc.width,bc.height);
    if(calY1!=null&&calY2!=null){
      bctx.strokeStyle='#facc15';bctx.lineWidth=1.6;
      bctx.beginPath();bctx.moveTo(0,calY1);bctx.lineTo(bc.width,calY1);bctx.moveTo(0,calY2);bctx.lineTo(bc.width,calY2);bctx.stroke();
      const dyPx=Math.abs(calY2-calY1)*vol.ny/bc.height;
      const um=dyPx*(vol.sy||0.005)*1000;
      body.querySelector('#octInfo').textContent=`B-scan ${k+1}/${vol.nz} · Retina kalınlık ölçümü: ${um.toFixed(1)} µm (${dyPx.toFixed(1)} px)`;
    }else{
      body.querySelector('#octInfo').textContent=`B-scan ${k+1}/${vol.nz} · ${TX('Fundus üzerinde sürükleyerek kesit değiştirin; B-scan üzerinde iki noktaya tıklayarak µm kalınlık ölçün.')}`;
    }
    idxEl.textContent=`${k+1}/${vol.nz}`;
  };
  sl.oninput=()=>{k=+sl.value;draw();};
  let fDrag=false;
  const pickF=e=>{const r=fc.getBoundingClientRect(),t=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));k=Math.round(t*(vol.nz-1));sl.value=String(k);draw();};
  fc.onpointerdown=e=>{fDrag=true;pickF(e);};fc.onpointermove=e=>{if(fDrag)pickF(e);};fc.onpointerup=()=>{fDrag=false;};
  bc.onclick=e=>{
    const r=bc.getBoundingClientRect(),y=(e.clientY-r.top)*bc.height/r.height;
    if(calY1==null||calY2!=null){calY1=y;calY2=null;}else{calY2=y;}
    draw();
  };
  draw();
}

/* ==================== 7) DICOM KEY OBJECT (KO) YER İMLERİ ==================== */
function koWin(){
  const w=mkWin('koWin',TX('Önemli Kesitler (DICOM KO)'),760);
  w._redraw=()=>koWin();
  const list=S.kos||[];
  const body=w.querySelector('.wbody');w.hidden=false;
  if(!list.length){
    body.innerHTML=`<p class="sub">${esc(TX('Yüklü DICOM Key Object (KO) dosyası yok.'))}</p>`;
    return;
  }
  const jumpSop=sop=>{
    for(const ser of S.series){
      if(!ser.entries)continue;
      const idx=ser.entries.findIndex(e=>e.m&&e.m.sopUid===sop);
      if(idx>=0){
        if(S.cur!==ser)setSeries(ser);
        if(S.mode!=='mpr')goMPR(ser);
        const v=ensureVol(ser);
        const k=v.geom&&v.geom.order?v.geom.order.indexOf(idx):idx;
        if(k>=0){S.k[0]=k;requestRender();}
        setStatus(`KO kesitine gidildi: ${ser.desc||ser.mod} · #${(k>=0?k:idx)+1}`);
        return true;
      }
    }
    setStatus('Referans SOP UID yüklü serilerde bulunamadı.',true);
    return false;
  };
  body.innerHTML=list.map((ko,ki)=>`
    <div style="border:1px solid var(--bd);border-radius:6px;padding:10px;margin-bottom:8px">
      <div style="font-weight:600">${esc(ko.title)} <span class="sub">· ${esc(ko.patient||'—')} · ${ko.refs.length} kesit</span></div>
      ${ko.desc?`<div class="sub" style="margin:4px 0">${esc(ko.desc)}</div>`:''}
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
        ${ko.refs.map((r,ri)=>`<button type="button" data-ko="${ki}:${ri}">#${ri+1} · ${esc(r.sop.slice(-14))}</button>`).join('')}
      </div>
    </div>`).join('');
  body.querySelectorAll('button[data-ko]').forEach(b=>{
    b.onclick=()=>{const [ki,ri]=b.dataset.ko.split(':').map(Number);jumpSop(list[ki].refs[ri].sop);};
  });
}

/* V.13 İngilizce i18n geri düşüş anahtarları */
(function(){
  if(typeof EXACT==='undefined'||!EXACT.en)return;
  const M={
    '3B Yüzey Ağı (STL / OBJ)':'3D Surface Mesh (STL / OBJ)',
    'EKG / Dalga Formu (DICOM ECG · EDF)':'ECG / Waveform (DICOM ECG · EDF)',
    'DICOM Video Oynatıcı':'DICOM Video Player',
    'OCT + Fundus Senkron Görüntüleyici':'OCT + Fundus Synchronized Viewer',
    'Önemli Kesitler (DICOM KO)':'Key Object Selection (DICOM KO)',
    'Düz Gölgeleme':'Flat Shading',
    'Tel Kafes':'Wireframe',
    'Kaliperi temizle':'Clear caliper',
    'Kareyi PNG indir':'Save frame PNG',
    'Ham videoyu indir':'Download raw video',
    'Yüklü 3B yüzey modeli yok. .stl, .obj veya DICOM Encapsulated STL dosyası açın.':'No 3D mesh loaded. Open an .stl, .obj, or DICOM Encapsulated STL file.',
    'Yüklü EKG / dalga formu yok. DICOM ECG (.dcm) veya EDF (.edf) dosyası açın.':'No waveform loaded. Open a DICOM ECG (.dcm) or EDF (.edf) file.',
    'Yüklü DICOM video yok. H.264, HEVC veya MPEG-2 gömülü DICOM dosyası açın.':'No DICOM video loaded. Open an H.264, HEVC, or MPEG-2 DICOM file.',
    'Yüklü DICOM OCT (OPT) serisi yok. Göz OCT (OPT) ve isteğe bağlı Fundus (OP) dosyalarını açın.':'No DICOM OCT (OPT) series loaded. Open OCT (OPT) and optional Fundus (OP) files.',
    'Yüklü DICOM Key Object (KO) dosyası yok.':'No DICOM Key Object (KO) file loaded.',
    'Dozu göster':'Show dose',
    'Ekranda':'Shown',
    'tedavi kaydı':'treatment records',
    'Tedavi kaydı':'Treatment record',
    'seans':'sessions'
  };
  Object.keys(M).forEach(k=>{if(!EXACT.en[k])EXACT.en[k]=M[k];});
})();
