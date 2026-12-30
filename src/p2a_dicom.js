/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
'use strict';
/* ---------- DICOM ayrıştırıcı ---------- */
const TS={IMPL:'1.2.840.10008.1.2',EXPL:'1.2.840.10008.1.2.1',DEFL:'1.2.840.10008.1.2.1.99',BE:'1.2.840.10008.1.2.2',RLE:'1.2.840.10008.1.2.5',JPB:'1.2.840.10008.1.2.4.50',JPE:'1.2.840.10008.1.2.4.51',JPL1:'1.2.840.10008.1.2.4.57',JPL:'1.2.840.10008.1.2.4.70',JLS:'1.2.840.10008.1.2.4.80',JLS2:'1.2.840.10008.1.2.4.81',J2K:'1.2.840.10008.1.2.4.90',J2K2:'1.2.840.10008.1.2.4.91',J2KM:'1.2.840.10008.1.2.4.92',J2KM2:'1.2.840.10008.1.2.4.93',MPEG2_ML:'1.2.840.10008.1.2.4.100',MPEG2_HL:'1.2.840.10008.1.2.4.101',H264_HP:'1.2.840.10008.1.2.4.102',H264_BD:'1.2.840.10008.1.2.4.103',H264_HP2:'1.2.840.10008.1.2.4.104',H264_HP3:'1.2.840.10008.1.2.4.105',H264_ST:'1.2.840.10008.1.2.4.106',HEVC_M:'1.2.840.10008.1.2.4.107',HEVC_M10:'1.2.840.10008.1.2.4.108',HTJ2K1:'1.2.840.10008.1.2.4.201',HTJ2K2:'1.2.840.10008.1.2.4.202',HTJ2K3:'1.2.840.10008.1.2.4.203'};
const VIDEO_TS=new Set([TS.MPEG2_ML,TS.MPEG2_HL,TS.H264_HP,TS.H264_BD,TS.H264_HP2,TS.H264_HP3,TS.H264_ST,TS.HEVC_M,TS.HEVC_M10]);
const TSNAME={'1.2.840.10008.1.2.4.51':'JPEG genişletilmiş','1.2.840.10008.1.2.4.80':'JPEG-LS kayıpsız','1.2.840.10008.1.2.4.81':'JPEG-LS','1.2.840.10008.1.2.4.90':'JPEG 2000 kayıpsız','1.2.840.10008.1.2.4.91':'JPEG 2000','1.2.840.10008.1.2.4.100':'MPEG-2','1.2.840.10008.1.2.4.101':'MPEG-2 HL','1.2.840.10008.1.2.4.102':'MPEG-4 AVC/H.264','1.2.840.10008.1.2.4.103':'H.264 BD','1.2.840.10008.1.2.4.104':'H.264 4.2','1.2.840.10008.1.2.4.105':'H.264 4.2','1.2.840.10008.1.2.4.106':'H.264 Stereo','1.2.840.10008.1.2.4.107':'HEVC/H.265','1.2.840.10008.1.2.4.108':'HEVC 10-bit','1.2.840.10008.1.2.4.201':'HTJ2K','1.2.840.10008.1.2.4.202':'HTJ2K','1.2.840.10008.1.2.4.203':'HTJ2K'};
const LONG_VR=new Set(['OB','OW','OF','OD','OL','OV','SQ','UC','UR','UT','UN']);
const PAL_DESC=new Set([0x00281101,0x00281102,0x00281103]),PAL_DATA=new Set([0x00281201,0x00281202,0x00281203]);
const US_TAGS=new Set([0x00280002,0x00280006,0x00280010,0x00280011,0x00280100,0x00280101,0x00280102,0x00280103,...PAL_DESC]);
const T={rows:0x00280010,cols:0x00280011,spp:0x00280002,photo:0x00280004,planar:0x00280006,nf:0x00280008,ps:0x00280030,bits:0x00280100,pr:0x00280103,
  wc:0x00281050,ww:0x00281051,icpt:0x00281052,slope:0x00281053,ipp:0x00200032,iop:0x00200037,inst:0x00200013,snum:0x00200011,suid:0x0020000E,for:0x00200052,
  thick:0x00180050,sbs:0x00180088,mod:0x00080060,desc:0x0008103E,ts:0x00020010,cs:0x00080005,units:0x00541001,pix:0x7FE00010};
/* örtük VR'de dizi olduğu bilinen etiketler (RT, PET, Enhanced Multi-Frame ve DICOMDIR için gerekenler) */
const SQ_TAGS=new Set([0x00041220,0x00540016,0x30020030,0x30060010,0x30060012,0x30060014,0x30060016,0x30060020,0x30060039,0x30060040,0x30060080,0x300C0002,0x300C0060,0x00081115,0x00081140,0x00081199,0x300A0010,0x300A0070,0x300A00B0,0x300A00B6,0x300C0004,0x300A0111,0x300A011A,0x300A0180,0x30080020,0x300A0206,0x300A0210,0x300A0230,0x300A0280,0x300A02D0,0x52009229,0x52009230,0x00209113,0x00209116,0x00289110,0x00289145,0x00289132,0x00209111,0x00189117,0x00189114,0x00189226,0x00189227,0x0040A730,0x0040A043,0x0040A168,0x004008EA,0x0040A300,0x0040A375,0x00409096,0x00700308,0x00700309,0x0070030A,0x0070030D,0x00640002,0x00640005,0x0064000F,0x00640010,0x00620002,0x0062000A,0x00620003,0x0062000F,0x00700001,0x00700008,0x00700009,0x0070005A,0x00700060,0x00283110,0x54000100,0x003A0200,0x003A0208,0x003A0211]);
/* örtük VR'de uzun olabilecek metin ve sayısal dizi değerleri */
const IMPL_VR={0x00041200:'UL',0x00041400:'UL',0x00041410:'US',0x00041420:'UL',0x00041430:'CS',0x00041500:'CS',0x00041510:'UI',0x00080008:'CS',0x00080023:'DA',0x00080100:'SH',0x00080104:'LO',0x00081030:'LO',0x0008103E:'LO',0x00089007:'CS',0x00180015:'CS',0x00189082:'FD',0x00189087:'FD',0x00200011:'IS',0x0020000D:'UI',0x0020000E:'UI',0x00209056:'SH',0x00209057:'UL',0x00209128:'UL',0x00281050:'DS',0x00281051:'DS',0x00281054:'LO',0x20500020:'CS',0x30020002:'SH',0x30020004:'LO',0x30020011:'DS',0x30020012:'DS',0x30020022:'DS',0x30020026:'DS',0x30020032:'DS',0x00081155:'UI',0x300E0002:'CS',0x30060036:'CS',0x300600C6:'DS',0x00080018:'UI',0x30060050:'DS',0x3006002A:'IS',0x30060026:'LO',0x30060022:'IS',0x30060084:'IS',0x30060024:'UI',0x30060042:'CS',0x30060002:'SH',0x00181074:'DS',0x00181075:'DS',0x00181072:'TM',0x00181078:'DT',0x3004000C:'DS',0x3004000E:'DS',0x00101030:'DS',0x00541102:'CS',0x00541001:'CS',0x00080031:'TM',0x00080032:'TM',0x00080016:'UI',0x00080060:'CS',0x30080022:'IS',0x3008002A:'CS',0x3008002C:'CS',0x3008003B:'DS',0x30080250:'DA',0x30080251:'TM',0x300A0002:'SH',0x300A0003:'LO',0x300A0006:'DA',0x300A000A:'CS',0x300A000C:'CS',0x300A0026:'DS',0x300A0055:'CS',0x300A0078:'IS',0x300A0086:'DS',0x300A0084:'DS',0x300C0006:'IS',0x300A00B8:'CS',0x300A00BE:'DS',0x300A00C0:'IS',0x300A00C2:'LO',0x300A00C3:'ST',0x300A00C6:'CS',0x300A00B2:'SH',0x300A0114:'DS',0x300A011C:'DS',0x300A011E:'DS',0x300A011F:'CS',0x300A0120:'DS',0x300A0122:'DS',0x300A012C:'DS',0x300A00CE:'CS',0x300A0200:'CS',0x300A0202:'CS',0x300A0212:'IS',0x300A0226:'LO',0x300A0228:'DS',0x300A022A:'DS',0x300A0232:'CS',0x300A0234:'IS',0x300A0282:'IS',0x300A0284:'DS',0x300A0286:'DS',0x300A02C8:'DS',0x300A02D2:'DS',0x300A02D4:'DS',0x300A02D6:'DS',0x300C000C:'IS',0x00185100:'CS',0x00200052:'UI',0x00100010:'PN',0x00100020:'LO',0x00100030:'DA',0x00080020:'DA',0x0040A040:'CS',0x0040A120:'DT',0x0040A121:'DA',0x0040A122:'TM',0x0040A123:'PN',0x0040A124:'UI',0x0040A160:'UT',0x0040A30A:'DS',0x0040A491:'CS',0x0040A493:'CS',0x00420010:'ST',0x00420012:'LO',0x00620001:'CS',0x00620004:'US',0x00620005:'LO',0x00620008:'CS',0x0062000B:'US',0x0062000D:'US',0x00640003:'UI',0x00640007:'UL',0x00640008:'FD',0x00700002:'CS',0x00700003:'CS',0x00700004:'CS',0x00700005:'CS',0x00700006:'ST',0x00700010:'FL',0x00700011:'FL',0x00700012:'CS',0x00700014:'FL',0x00700015:'CS',0x00700020:'US',0x00700021:'UL',0x00700022:'FL',0x00700023:'CS',0x00700024:'CS',0x00700041:'CS',0x00700042:'US',0x00700052:'SL',0x00700053:'SL',0x00700080:'CS',0x00700081:'LO',0x00700082:'DA',0x00700084:'PN',0x0070030C:'CS'};
const CHARSETS={'ISO_IR 192':'utf-8','ISO_IR 148':'iso-8859-9','ISO_IR 100':'iso-8859-1','ISO_IR 144':'iso-8859-5','ISO_IR 126':'iso-8859-7'};

function decodeVal(c,vr,p,len){
  const {dv,u8,le}=c;
  const arr=(sz,f,mx=64)=>{const n=Math.min(Math.floor(len/sz),mx),a=[];for(let i=0;i<n;i++)a.push(f(p+i*sz));return a;};
  switch(vr){
    case 'US':return arr(2,q=>dv.getUint16(q,le));
    case 'SS':return arr(2,q=>dv.getInt16(q,le));
    case 'UL':return arr(4,q=>dv.getUint32(q,le));
    case 'SL':return arr(4,q=>dv.getInt32(q,le));
    case 'FL':return arr(4,q=>+dv.getFloat32(q,le).toPrecision(6),4096);
    case 'FD':return arr(8,q=>+dv.getFloat64(q,le).toPrecision(10));
    case 'OB':case 'OW':case 'OF':case 'OD':case 'OL':case 'OV':case 'SQ':case 'AT':return null;
    case 'UN':
      if(len>64)return null;
      for(let i=0;i<len;i++){const b=u8[p+i];if((b<32||b>126)&&b!==0)return null;}
  }
  const s=c.dec.decode(u8.subarray(p,p+len)).replace(/[\0 ]+$/,'');
  return (vr==='UT'||vr==='LT'||vr==='ST')?[s]:s.split('\\').map(x=>x.trim());
}

function readFragments(c,p,end){
  const {dv,le}=c;const frags=[],bot=[];let first=true,sawDelim=false;
  while(p+8<=end){
    const tag=((dv.getUint16(p,le)<<16)|dv.getUint16(p+2,le))>>>0,len=dv.getUint32(p+4,le);
    p+=8;
    if(tag===0xFFFEE0DD){sawDelim=true;break;}
    if(tag!==0xFFFEE000){c.eofRecovered=true;break;}
    const avail=end-p;
    if(len>avail){c.eofRecovered=true;}
    const useLen=Math.min(len,avail);
    if(first){for(let i=0;i+4<=useLen;i+=4)bot.push(dv.getUint32(p+i,true));}
    else if(useLen>0)frags.push({start:p,len:useLen,item:p-8});
    first=false;p+=useLen;
  }
  /* Siemens EOF kurtarma: piksel dizisi FFFE,E0DD olmadan kesildiyse yine de okunur */
  if(!sawDelim&&frags.length>0)c.eofRecovered=true;
  c.bot=bot;
  return {frags,pos:p};
}
function skipSeq(c,p,end,explicit){
  const {dv,le}=c;
  while(p+8<=end){
    const tag=((dv.getUint16(p,le)<<16)|dv.getUint16(p+2,le))>>>0,len=dv.getUint32(p+4,le);
    if(tag!==0xFFFEE000)return p+8;
    p+=8;
    if(len===0xFFFFFFFF)p=readElements(c,p,end,explicit,null,undefined,true).pos;else p+=len;
  }
  return p;
}
/* dizi (SQ): öğeler Map listesi olarak döner */
function readSeq(c,p,end,explicit){
  const {dv,le}=c,items=[];
  while(p+8<=end){
    const tag=((dv.getUint16(p,le)<<16)|dv.getUint16(p+2,le))>>>0,len=dv.getUint32(p+4,le);
    if(tag===0xFFFEE0DD){p+=8;break;}
    if(tag!==0xFFFEE000)break;
    const itemPos=p;
    p+=8;const m=new Map();m._off=itemPos;
    if(len===0xFFFFFFFF)p=readElements(c,p,end,explicit,m,undefined,true).pos;
    else{readElements(c,p,Math.min(end,p+len),explicit,m,undefined,true);p+=len;}
    items.push(m);
  }
  return {items,pos:p};
}
function readElements(c,start,end,explicit,out,onlyGroup,nested){
  const {dv,u8,le}=c;let p=start;
  while(p+8<=end){
    const g=dv.getUint16(p,le),e=dv.getUint16(p+2,le),tag=((g<<16)|e)>>>0;
    if(onlyGroup!==undefined&&g!==onlyGroup)break;
    if(g===0xFFFE){if(tag===0xFFFEE00D||tag===0xFFFEE0DD)return {pos:p+8};p+=8;continue;}
    let vr,len,hdr;
    if(explicit){
      vr=String.fromCharCode(u8[p+4],u8[p+5]);
      if(LONG_VR.has(vr)){if(p+12>end)break;len=dv.getUint32(p+8,le);hdr=12;}else{len=dv.getUint16(p+6,le);hdr=8;}
    }else{vr=US_TAGS.has(tag)?'US':(IMPL_VR[tag]||'UN');len=dv.getUint32(p+4,le);hdr=8;}
    const vs=p+hdr;
    if((tag===T.pix||tag===0x7FE00008||tag===0x7FE00009)&&!nested){
      if(tag===0x7FE00008||tag===0x7FE00009){
        if(len>end-vs)c.eofRecovered=true;
        c.floatPix={start:vs,len:Math.min(len,end-vs),dbl:tag===0x7FE00009};
        return {pos:end};
      }
      if(len===0xFFFFFFFF)c.frags=readFragments(c,vs,end).frags;
      else{if(len>end-vs)c.eofRecovered=true;c.pixel={start:vs,len:Math.min(len,end-vs)};}
      return {pos:end};
    }
    if(len===0xFFFFFFFF){
      if(tag===T.pix){p=readFragments(c,vs,end).pos;continue;}
      if(out){const r=readSeq(c,vs,end,explicit);out.set(tag,{vr:'SQ',v:null,items:r.items});p=r.pos;}else p=skipSeq(c,vs,end,explicit);
      continue;
    }
    if(vs+len>end)break;
    if(out&&(vr==='SQ'||(!explicit&&SQ_TAGS.has(tag)))){out.set(tag,{vr:'SQ',v:null,items:readSeq(c,vs,vs+len,explicit).items});p=vs+len;continue;}
    if(out){
      if(PAL_DATA.has(tag)){const a=[];for(let i=0;i<(len>>1);i++)a.push(dv.getUint16(vs+2*i,le));out.set(tag,{vr:'OW',v:a});}
      else if(tag===0x00420011||tag===0x00640009||tag===0x54001010||(((tag>>>16)>=0x6000&&(tag>>>16)<=0x601E&&(((tag>>>16)&1)===0))&&(tag&0xFFFF)===0x3000)){out.set(tag,{vr,v:null,raw:u8.slice(vs,vs+len)});}
      else{
        const v=decodeVal(c,vr,vs,len);out.set(tag,{vr,v});
        if(tag===T.cs&&v&&CHARSETS[v[v.length-1]]){try{c.dec=new TextDecoder(CHARSETS[v[v.length-1]]);}catch(_){}}
      }
    }
    p=vs+len;
  }
  return {pos:p};
}
async function inflate(buf){
  const s=new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return await new Response(s).arrayBuffer();
}

/* ---------- RLE ---------- */
function decodeRLE(b,n,bpp,spp){
  const dv=new DataView(b.buffer,b.byteOffset,b.byteLength),nseg=dv.getUint32(0,true),offs=[];
  for(let i=0;i<nseg;i++)offs.push(dv.getUint32(4+4*i,true));
  const out=new Uint8Array(n*bpp*spp);
  for(let s=0;s<nseg;s++){
    const seg=new Uint8Array(n),end=s+1<nseg?offs[s+1]:b.length;let p=offs[s],q=0;
    while(q<n&&p<end){
      const h=b[p++];
      if(h<128){for(let k=0;k<=h&&q<n;k++)seg[q++]=b[p++];}
      else if(h>128){const v=b[p++];for(let k=0;k<257-h&&q<n;k++)seg[q++]=v;}
    }
    const sample=Math.floor(s/bpp),byteIdx=s%bpp;
    if(spp>1)out.set(seg,sample*n);
    else for(let i=0;i<n;i++)out[i*bpp+(bpp-1-byteIdx)]=seg[i];
  }
  return out;
}

/* ---------- JPEG baseline (tarayıcı çözer; Worker içinde OffscreenCanvas + saf JS yedekli) ---------- */
async function jpegDecode(bytes,color){
  try{
    const bmp=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));
    let cv;
    if(typeof document!=='undefined'){cv=document.createElement('canvas');cv.width=bmp.width;cv.height=bmp.height;}
    else if(typeof OffscreenCanvas!=='undefined'){cv=new OffscreenCanvas(bmp.width,bmp.height);}
    else{try{bmp.close&&bmp.close();}catch(_){}throw new Error('__NEED_MAIN__');}
    const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(bmp,0,0);
    try{bmp.close&&bmp.close();}catch(_){}
    const d=x.getImageData(0,0,bmp.width,bmp.height).data,n=bmp.width*bmp.height;
    if(color){const o=new Uint8Array(n*3);for(let i=0;i<n;i++){o[3*i]=d[4*i];o[3*i+1]=d[4*i+1];o[3*i+2]=d[4*i+2];}return o;}
    const o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=d[4*i];return o;
  }catch(err){
    if(err&&err.message==='__NEED_MAIN__')throw err;
    /* Yedek yol: tarayıcı createImageBitmap başarısız olursa saf JS JPEG çözücü */
    if(typeof jpegExtDecode==='function'){
      const r=jpegExtDecode(bytes);
      if(color)return r.data instanceof Uint8Array?r.data:new Uint8Array(r.data);
      const o=new Uint8Array(r.w*r.h);for(let i=0;i<o.length;i++)o[i]=r.data[i]&255;return o;
    }
    throw err;
  }
}

/* ---------- JPEG kayıpsız (SOF3, Huffman) ---------- */
function huffBuild(cnt,vals){
  const mincode=new Int32Array(17),maxcode=new Int32Array(18).fill(-1),valptr=new Int32Array(17);
  let code=0,k=0;
  for(let l=1;l<=16;l++){valptr[l]=k;mincode[l]=code;code+=cnt[l-1];k+=cnt[l-1];maxcode[l]=cnt[l-1]?code-1:-1;code<<=1;}
  return {mincode,maxcode,valptr,vals};
}
function jpegLossless(b){
  let p=2,w=0,h=0,P=16,Nf=1,Ri=0,Ss=1;const dht={},comps=[];
  while(p<b.length){
    if(b[p]!==0xFF){p++;continue;}
    const m=b[p+1];p+=2;
    if(m===0xD8||m===0x01||m===0xFF||(m>=0xD0&&m<=0xD7))continue;
    if(m===0xD9)break;
    const L=(b[p]<<8)|b[p+1];
    if(m===0xC4){
      let q=p+2;const end=p+L;
      while(q<end){const th=b[q]&15;q++;const cnt=b.subarray(q,q+16);q+=16;let n=0;for(let i=0;i<16;i++)n+=cnt[i];dht[th]=huffBuild(cnt,b.subarray(q,q+n));q+=n;}
    }else if(m===0xC3){P=b[p+2];h=(b[p+3]<<8)|b[p+4];w=(b[p+5]<<8)|b[p+6];Nf=b[p+7];for(let i=0;i<Nf;i++)comps.push({});}
    else if(m===0xDD)Ri=(b[p+2]<<8)|b[p+3];
    else if(m===0xDA){
      const ns=b[p+2];for(let i=0;i<ns;i++)comps[i].td=b[p+4+2*i]>>4;
      Ss=b[p+3+2*ns];const Pt=b[p+5+2*ns]&15;
      return scanLossless(b,p+L,w,h,P,Nf,Ri,Ss,Pt,comps.map(c=>dht[c.td]));
    }else if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC)throw new Error('Bu JPEG türü desteklenmiyor');
    p+=L;
  }
  throw new Error('JPEG verisi çözülemedi');
}
function scanLossless(b,start,w,h,P,Nf,Ri,Ss,Pt,tabs){
  const out=new Uint16Array(w*h*Nf);let bp=start,bb=0,bc=0;
  const bit=()=>{
    if(!bc){let v=b[bp++];if(v===0xFF){if(b[bp]===0)bp++;else{bp--;v=0;}}bb=v;bc=8;}
    bc--;return (bb>>bc)&1;
  };
  const dec=(t)=>{let code=0;for(let l=1;l<=16;l++){code=(code<<1)|bit();if(t.maxcode[l]>=0&&code<=t.maxcode[l])return t.vals[t.valptr[l]+code-t.mincode[l]];}throw new Error('Huffman hatası');};
  const mask=P>=16?0xFFFF:(1<<P)-1,init=1<<(P-Pt-1),row=w*Nf;let mcu=0,fresh=true;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++,mcu++){
    if(Ri&&mcu>0&&mcu%Ri===0){bc=0;while(bp<b.length&&!(b[bp]===0xFF&&b[bp+1]>=0xD0&&b[bp+1]<=0xD7))bp++;bp+=2;fresh=true;}
    const first=fresh;fresh=false;
    for(let c=0;c<Nf;c++){
      const i=(y*w+x)*Nf+c;let pred;
      if(first)pred=init;
      else if(y===0||(Ri&&mcu%Ri<w))pred=x===0?init:out[i-Nf];
      else if(x===0)pred=out[i-row];
      else{
        const a=out[i-Nf],bq=out[i-row],cq=out[i-row-Nf];
        switch(Ss){case 1:pred=a;break;case 2:pred=bq;break;case 3:pred=cq;break;case 4:pred=a+bq-cq;break;case 5:pred=a+((bq-cq)>>1);break;case 6:pred=bq+((a-cq)>>1);break;case 7:pred=(a+bq)>>1;break;default:pred=0;}
      }
      const s=dec(tabs[c]);let diff=0;
      if(s===16)diff=32768;
      else if(s>0){let v=0;for(let k=0;k<s;k++)v=(v<<1)|bit();diff=v<(1<<(s-1))?v-(1<<s)+1:v;}
      out[i]=(pred+diff)&mask;
    }
  }
  if(Pt)for(let i=0;i<out.length;i++)out[i]<<=Pt;
  return {w,h,P,Nf,data:out};
}

/* çözülmüş tek kanal değerleri DICOM piksel tipine çevirir (imzalı veride işaret genişletme) */
function packMono(src,info,prec,signedSrc){
  const n=src.length,pr=!!info.pr,bs=info.stored||prec||info.bits;
  if(info.bits<=8&&!pr){const o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=src[i];return o;}
  const o=pr?new Int16Array(n):new Uint16Array(n);
  if(pr&&!signedSrc){const lim=1<<(bs-1),full=1<<bs;for(let i=0;i<n;i++){let v=src[i];if(v>=lim)v-=full;o[i]=v;}}
  else for(let i=0;i<n;i++)o[i]=src[i];
  return o;
}
/* ---------- Piksel kareleri ---------- */
function applyPal(idx,pal){
  const n=idx.length,o=new Uint8Array(n*3),L=pal.lr.length;
  for(let i=0;i<n;i++){let q=idx[i]-pal.first;q=q<0?0:q>=L?L-1:q;o[3*i]=pal.lr[q]>>pal.shift;o[3*i+1]=pal.lg[q]>>pal.shift;o[3*i+2]=pal.lb[q]>>pal.shift;}
  return o;
}
function nativeFrame(buf,off,info,le,planar){
  const {rows,cols,spp,bits,pr,photo}=info,n=rows*cols;
  if(spp===1){
    if(bits===8)return new Uint8Array(buf.slice(off,off+n));
    if(bits===32){
      const A=pr?Int32Array:Uint32Array,dv=new DataView(buf,off,n*4),a=new Float32Array(n);
      for(let i=0;i<n;i++)a[i]=pr?dv.getInt32(4*i,le):dv.getUint32(4*i,le);
      return a;
    }
    const A=pr?Int16Array:Uint16Array;let a;
    if(le&&off%2===0)a=new A(buf.slice(off,off+n*2));
    else{a=new A(n);const dv=new DataView(buf,off,n*2);for(let i=0;i<n;i++)a[i]=pr?dv.getInt16(2*i,le):dv.getUint16(2*i,le);}
    /* BitsStored < 16: kullanılmayan üst bitler (gömülü overlay ya da işaret genişletilmemiş değer) temizlenir */
    const st=info.stored;
    if(st>0&&st<16){const M=(1<<st)-1,H=1<<(st-1),F=1<<st;
      if(pr){for(let i=0;i<n;i++){let v=a[i]&M;if(v>=H)v-=F;a[i]=v;}}else for(let i=0;i<n;i++)a[i]&=M;}
    return a;
  }
  const b=new Uint8Array(buf,off,n*3),o=new Uint8Array(n*3),ybr=photo.startsWith('YBR');
  for(let i=0;i<n;i++){
    let r=planar?b[i]:b[3*i],g=planar?b[n+i]:b[3*i+1],bl=planar?b[2*n+i]:b[3*i+2];
    if(ybr){const Y=r,cb=g-128,cr=bl-128;r=Y+1.402*cr;g=Y-0.344136*cb-0.714136*cr;bl=Y+1.772*cb;r=r<0?0:r>255?255:r;g=g<0?0:g>255?255:g;bl=bl<0?0:bl>255?255:bl;}
    o[3*i]=r;o[3*i+1]=g;o[3*i+2]=bl;
  }
  return o;
}
/* Tek bir sıkıştırılmış DICOM karesini çözer (hem ana iş parçacığı hem paralel Web Worker kullanır) */
async function decodeOneCompressedFrame(bytes,info,ts){
  const {rows,cols,spp,bits}=info,n=rows*cols;
  let out;
  if(ts===TS.RLE){
    out=nativeFrame(decodeRLE(bytes,n,bits/8,spp).buffer,0,info,true,true);
  }else if(ts===TS.JPB||ts===TS.JPE){
    if(ts===TS.JPE||bits>8){
      const r=jpegExtDecode(bytes);
      if(r.w*r.h!==n)throw new Error('JPEG boyutu etiketle uyuşmuyor');
      out=r.Nf===1?packMono(r.data,info,r.P,false):r.data;
    }else out=await jpegDecode(bytes,spp===3);
  }else if(ts===TS.HTJ2K1||ts===TS.HTJ2K2||ts===TS.HTJ2K3){
    const r=htj2kDecode(bytes,spp===3);
    if(r.w*r.h!==n)throw new Error('HTJ2K boyutu etiketle uyuşmuyor');
    out=spp===3?r.data:packMono(r.data,info,r.precision,r.isSigned);
  }else if(ts===TS.JPL||ts===TS.JPL1){
    const r=jpegLossless(bytes);
    if(r.w*r.h!==n)throw new Error('JPEG boyutu etiketle uyuşmuyor');
    if(r.Nf===1)out=packMono(r.data,info,r.P);
    else{const o=new Uint8Array(n*3);for(let i=0;i<n*3;i++)o[i]=r.data[i];out=o;}
  }else if(ts===TS.JLS||ts===TS.JLS2){
    const r=jlsDecode(bytes);
    if(r.w*r.h!==n)throw new Error('JPEG-LS boyutu etiketle uyuşmuyor');
    if(r.Nf===1)out=packMono(r.data,info,r.P,false);
    else{if(r.Nf!==3||spp!==3)throw new Error('JPEG-LS renk bileşeni eksik');const o=new Uint8Array(n*3);for(let i=0;i<n*3;i++)o[i]=r.data[i];out=o;}
  }else if(ts===TS.J2K||ts===TS.J2K2||ts===TS.J2KM||ts===TS.J2KM2){
    const r=jpxDecode(bytes,spp===3);
    if(r.w*r.h!==n)throw new Error('JPEG 2000 boyutu etiketle uyuşmuyor');
    out=spp===3?r.data:packMono(r.data,info,r.precision,r.isSigned);
  }else throw new Error('Sıkıştırma desteklenmiyor: '+(TSNAME[ts]||ts)+'. Bu dosyayı sıkıştırılmamış (decompressed) dışa aktarın');
  return info.pal?applyPal(out,info.pal):out;
}
async function getFrames(c,info,ts,le,opts){
  const {rows,cols,spp,bits,nf}=info,n=rows*cols;
  if(c.floatPix){
    const bpe=c.floatPix.dbl?8:4,per=n*bpe,frames=[];
    for(let f=0;f<nf;f++){
      const off=c.floatPix.start+f*per;
      if(off+per>c.buf.byteLength)break;
      const out=new Float32Array(n),dv=new DataView(c.buf,off,per);
      if(c.floatPix.dbl){for(let i=0;i<n;i++)out[i]=dv.getFloat64(8*i,le);}
      else{for(let i=0;i<n;i++)out[i]=dv.getFloat32(4*i,le);}
      frames.push(out);
    }
    if(!frames.length)throw new Error('Kayan noktalı piksel verisi eksik');
    return frames;
  }
  if(bits!==1&&bits!==8&&bits!==16&&bits!==32)throw new Error('Desteklenmeyen piksel biti: '+bits);
  if(spp!==1&&!(spp===3&&bits===8))throw new Error('Desteklenmeyen örnek sayısı: '+spp);
  let frames=[];
  if(c.pixel){
    if(bits===1){
      const per=Math.ceil(n/8);
      for(let f=0;f<nf;f++){
        const off=c.pixel.start+f*per;
        if(off>=c.buf.byteLength)break;
        const out=new Uint8Array(n),u=c.u8;
        for(let i=0;i<n;i++){const b=u[off+(i>>3)];out[i]=(b>>(i&7))&1;}
        frames.push(out);
      }
      if(!frames.length)throw new Error('Piksel verisi eksik');
      return frames;
    }
    /* Katman 1: Yedekli Zero-Copy 16-bit LE hızlı yol (540 MB çok-kareli dosyalarda 0 kopya, 3x düşük RAM) */
    if(le&&spp===1&&bits===16&&!info.pal&&(c.pixel.start%2===0)){
      try{
        const cnt=Math.min(nf,Math.floor((c.buf.byteLength-c.pixel.start)/(n*2)));
        if(cnt>0){
          const A=info.pr?Int16Array:Uint16Array;
          const rawVol=new A(c.buf,c.pixel.start,n*cnt);
          const st=info.stored;
          if(st>0&&st<16){
            const hiMask=~((1<<st)-1)&0xFFFF;
            let needMask=false;
            const step=Math.max(1,Math.floor(rawVol.length/256));
            for(let i=0;i<rawVol.length;i+=step){if((rawVol[i]&hiMask)!==0){needMask=true;break;}}
            if(needMask){
              const M=(1<<st)-1,H=1<<(st-1),F=1<<st;
              if(info.pr){for(let i=0;i<rawVol.length;i++){let v=rawVol[i]&M;if(v>=H)v-=F;rawVol[i]=v;}}
              else{for(let i=0;i<rawVol.length;i++)rawVol[i]&=M;}
            }
          }
          for(let f=0;f<cnt;f++)frames.push(rawVol.subarray(f*n,(f+1)*n));
          c._rawVol=rawVol;
          return frames;
        }
      }catch(_){frames=[];c._rawVol=null;}
    }
    const per=n*spp*bits/8;
    for(let f=0;f<nf;f++){
      const off=c.pixel.start+f*per;
      if(off+per>c.buf.byteLength)break;
      frames.push(nativeFrame(c.buf,off,info,le,info.planar===1));
    }
    if(!frames.length)throw new Error('Piksel verisi eksik');
  }else{
    const fr=c.frags||[];
    if(!fr.length)throw new Error('Piksel verisi yok');
    const cat=(list)=>{let L=0;list.forEach(f=>L+=f.len);const o=new Uint8Array(L);let q=0;list.forEach(f=>{o.set(c.u8.subarray(f.start,f.start+f.len),q);q+=f.len;});return o;};
    let groups=nf===1?[fr]:(fr.length===nf?fr.map(f=>[f]):null);
    if(!groups&&c.bot&&c.bot.length===nf&&fr.length){
      /* temel ofset tablosu: her karenin ilk parçası */
      const base=fr[0].item,starts=c.bot.map(o=>base+o);groups=starts.map(()=>[]);
      let gi=-1;for(const f of fr){while(gi+1<nf&&f.item>=starts[gi+1])gi++;if(gi<0){groups=null;break;}groups[gi].push(f);}
    }
    if(!groups){
      /* ofset tablosu yoksa: kare başı işaretine göre (JPEG FFD8, JPEG 2000 FF4F ya da jP kutusu) */
      const isStart=f=>{const a=c.u8[f.start],b=c.u8[f.start+1];return (a===0xFF&&(b===0xD8||b===0x4F))||(c.u8[f.start+4]===0x6A&&c.u8[f.start+5]===0x50);};
      const g=[];for(const f of fr){if(isStart(f)||!g.length)g.push([f]);else g[g.length-1].push(f);}
      if(ts!==TS.RLE&&g.length===nf)groups=g;
      else if(ts!==TS.RLE&&g.length>0&&g.length<nf){groups=g;c.eofRecovered=true;}
    }
    if(!groups||groups.some(x=>!x.length))throw new Error('Çok kareli sıkıştırılmış veri desteklenmiyor');
    /* Katman 2: Çok kareli sıkıştırılmış DICOM'da paralel worker dağıtımı için ilk kareyi çöz, kalanını ham döndür */
    if(opts&&opts.deferFrames&&!info.pal&&groups.length>=4){
      frames.push(await decodeOneCompressedFrame(cat(groups[0]),info,ts));
      c._pendingFrags=groups.slice(1).map(g=>cat(g));
      return frames;
    }
    for(const g of groups)frames.push(await decodeOneCompressedFrame(cat(g),info,ts));
    return frames;
  }
  if(info.pal)frames=frames.map(f=>applyPal(f,info.pal));
  return frames;
}

async function parseDicom(buf,opts){
  if(buf&&buf.byteLength>=18){
    const h0=new Uint8Array(buf,0,2);
    if(h0[0]===0x1F&&h0[1]===0x8B&&typeof DecompressionStream!=='undefined'){
      buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }
  }
  const c={dv:new DataView(buf),u8:new Uint8Array(buf),le:true,dec:new TextDecoder('iso-8859-1'),pixel:null,frags:null,buf};
  const tags=new Map();let p=0,ts=TS.IMPL,explicit=false;
  const u8=c.u8,has=buf.byteLength>132&&u8[128]===68&&u8[129]===73&&u8[130]===67&&u8[131]===77;
  if(buf.byteLength<16)throw new Error('DICOM dosyası değil');
  const g0=c.dv.getUint16(0,true);
  if(has)p=132;
  if(has||g0===2){
    p=readElements(c,p,buf.byteLength,true,tags,2).pos;
    const t=tags.get(T.ts),tsRaw=t&&t.v&&t.v[0]?t.v[0]:'';
    if(tsRaw){ts=tsRaw;explicit=ts!==TS.IMPL;}
    else{
      const exGuess=p+5<buf.byteLength&&u8[p+4]>=65&&u8[p+4]<=90&&u8[p+5]>=65&&u8[p+5]<=90;
      explicit=exGuess;ts=explicit?TS.EXPL:TS.IMPL;
    }
  }else if(g0===8){explicit=u8[4]>=65&&u8[4]<=90&&u8[5]>=65&&u8[5]<=90;}
  else if(c.dv.getUint16(0,false)===8&&u8[4]>=65&&u8[4]<=90&&u8[5]>=65&&u8[5]<=90){ts=TS.BE;explicit=true;}
  else if(buf.byteLength>140&&(c.dv.getUint16(128,true)===8||c.dv.getUint16(128,true)===2)){
    p=128;
    if(c.dv.getUint16(128,true)===2){
      p=readElements(c,p,buf.byteLength,true,tags,2).pos;
      const t=tags.get(T.ts),tsRaw=t&&t.v&&t.v[0]?t.v[0]:'';
      if(tsRaw){ts=tsRaw;explicit=ts!==TS.IMPL;}
      else{explicit=p+5<buf.byteLength&&u8[p+4]>=65&&u8[p+4]<=90&&u8[p+5]>=65&&u8[p+5]<=90;ts=explicit?TS.EXPL:TS.IMPL;}
    }else{explicit=u8[132]>=65&&u8[132]<=90&&u8[133]>=65&&u8[133]<=90;}
  }
  else throw new Error('DICOM dosyası değil');
  if(ts===TS.DEFL){
    const rest=await inflate(buf.slice(p));
    c.buf=rest;c.dv=new DataView(rest);c.u8=new Uint8Array(rest);p=0;
  }
  c.le=ts!==TS.BE;
  readElements(c,p,c.buf.byteLength,explicit,tags);
  const num=(t,i=0,d)=>{const e=tags.get(t);if(!e||!e.v)return d;const x=Number(e.v[i]);return Number.isFinite(x)&&e.v[i]!==''?x:d;};
  const nums=(t)=>{const e=tags.get(t);if(!e||!e.v)return null;const a=e.v.map(Number);return a.every(Number.isFinite)?a:null;};
  const str=(t,d='')=>{const e=tags.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]):d;};
  const info={rows:num(T.rows),cols:num(T.cols),spp:num(T.spp,0,1),bits:num(T.bits,0,16),stored:num(0x00280101,0,0),pr:num(T.pr,0,0),nf:num(T.nf,0,1)||1,planar:num(T.planar,0,0),photo:str(T.photo,'MONOCHROME2')};
  const sop=str(0x00080016),mod0=str(T.mod);
  /* V.13: DICOM Video (MPEG-2 / H.264 / HEVC) */
  if(VIDEO_TS.has(ts)&&(c.frags&&c.frags.length||c.pixel)){
    let bytes;
    if(c.frags&&c.frags.length){
      let L=0;c.frags.forEach(f=>L+=f.len);bytes=new Uint8Array(L);
      let q=0;c.frags.forEach(f=>{bytes.set(c.u8.subarray(f.start,f.start+f.len),q);q+=f.len;});
    }else bytes=c.u8.slice(c.pixel.start,c.pixel.start+c.pixel.len);
    const isMp2=ts===TS.MPEG2_ML||ts===TS.MPEG2_HL,isHevc=ts===TS.HEVC_M||ts===TS.HEVC_M10;
    const mime=isMp2?'video/mpeg':(isHevc?'video/mp4':'video/mp4');
    return {video:{bytes,ts,tsName:TSNAME[ts]||ts,mime,isMp2,isHevc,rows:info.rows||0,cols:info.cols||0,nf:info.nf||0,fps:num(0x00180040,0,0)||num(0x00181063,0,0)?(num(0x00180040,0,0)||(1000/num(0x00181063,0,33.3))):30,desc:str(T.desc,'DICOM Video'),patient:str(0x00100010,'').replace(/\^+/g,' ').trim(),mod:mod0||'VID',sopUid:str(0x00080018,'')},tags,mod:mod0||'VID'};
  }
  if(!info.rows||!info.cols){
    if(mod0==='RTSTRUCT'||sop==='1.2.840.10008.5.1.4.1.1.481.3')return {rtstruct:parseRTStruct(tags),tags,mod:'RTSTRUCT'};
    if(mod0==='RTPLAN'||sop==='1.2.840.10008.5.1.4.1.1.481.5')return {rtplan:parseRTPlan(tags),tags,mod:'RTPLAN'};
    if(mod0==='RTRECORD'||/^1\.2\.840\.10008\.5\.1\.4\.1\.1\.481\.(4|6|7|8|9)$/.test(sop))return {rtrecord:parseRTRecord(tags),tags,mod:'RTRECORD'};
    if(sop==='1.2.840.10008.5.1.4.1.1.104.3'||sop==='1.2.840.10008.5.1.4.1.1.104.4'){
      const enc=tags.get(0x00420011);
      if(enc&&enc.raw)return {mesh:{fmt:sop.endsWith('.4')?'obj':'stl',raw:enc.raw,title:str(0x00420010,str(T.desc,'DICOM 3B Model')),patient:str(0x00100010,'').replace(/\^+/g,' ').trim()},tags,mod:'M3D'};
    }
    if(sop==='1.2.840.10008.5.1.4.1.1.104.1'||tags.has(0x00420011))return {pdf:parseEncapPDF(tags),tags,mod:'DOC'};
    if(tags.has(0x54000100)||/^1\.2\.840\.10008\.5\.1\.4\.1\.1\.9\./.test(sop))return {waveform:parseWaveform(tags),tags,mod:mod0||'ECG'};
    if(mod0==='KO'||sop==='1.2.840.10008.5.1.4.1.1.88.59')return {ko:parseKO(tags),tags,mod:'KO'};
    if(mod0==='SR'||/^1\.2\.840\.10008\.5\.1\.4\.1\.1\.88\./.test(sop))return {sr:parseSR(tags),tags,mod:'SR'};
    if(mod0==='REG'||sop==='1.2.840.10008.5.1.4.1.1.66.1'||sop==='1.2.840.10008.5.1.4.1.1.66.3')return {reg:parseREG(tags),tags,mod:'REG'};
    if(mod0==='PR'||sop==='1.2.840.10008.5.1.4.1.1.11.1'||sop==='1.2.840.10008.5.1.4.1.1.11.2')return {gsps:parseGSPS(tags),tags,mod:'PR'};
    if(mod0==='MOTIONMTPROTOCOL'||mod0==='MOTIONMTWAVEFORM'||/^1\.2\.246\.352\.70\.1\./.test(sop)||mod0==='RWV'||mod0==='FID'||mod0==='RAW'||mod0==='AU'||sop==='1.2.840.10008.5.1.4.1.1.67'||sop==='1.2.840.10008.5.1.4.1.1.66.2')return {sr:parseMetaDoc(tags,mod0,sop),tags,mod:mod0||'DOC'};
    throw new Error('Görüntü verisi içermiyor (RT yapı, rapor vb. olabilir)');
  }
  if(info.photo==='PALETTE COLOR'){
    const d=tags.get(0x00281101),R=tags.get(0x00281201),G=tags.get(0x00281202),B=tags.get(0x00281203);
    if(d&&R&&G&&B)info.pal={first:d.v[1]|0,lr:R.v,lg:G.v,lb:B.v,shift:d.v[2]===16?8:0};
  }
  info.color=info.spp===3||!!info.pal;
  const frames=await getFrames(c,info,ts,c.le,opts);
  if(mod0==='SEG'||sop==='1.2.840.10008.5.1.4.1.1.66.4')return {seg:parseSEG(tags,info,frames),tags,mod:'SEG'};
  /* Portal Dozimetri (EPID): CALCULATED_DOSE (hesaplanan) ya da ACQUIRED_DOSE (ölçülen) RTIMAGE */
  if(mod0==='RTIMAGE'&&!info.color){
    const itE=tags.get(0x00080008),itype=itE&&itE.v?itE.v.join('/').toUpperCase():'';
    const rtType=str(0x00281054,'');
    const isCalc=itype.includes('CALCULATED_DOSE')||(itype.includes('PORTAL')&&/GY\/MU/i.test(rtType));
    const isAcq=itype.includes('ACQUIRED_DOSE')||(itype.includes('PORTAL')&&/^CU$/i.test(rtType));
    if(isCalc||isAcq){
      const px2=nums(0x30020011)||nums(T.ps)||[1,1],pos2=nums(0x30020012)||[-info.cols*px2[0]/2,info.rows*px2[1]/2];
      const rpE=tags.get(0x300C0002),rpIt=rpE&&rpE.items&&rpE.items[0],rpU=rpIt&&rpIt.get(0x00081155);
      const exE=tags.get(0x30020030),exIt=exE&&exE.items&&exE.items[0],msE=exIt&&exIt.get(0x30020032);
      const muVal=msE&&msE.v&&msE.v[0]!=null&&msE.v[0]!==''?Number(msE.v[0]):null;
      const slopeP=num(T.slope,0,1)||1,icptP=num(T.icpt,0,0)||0;
      const d0=str(0x00080023,str(0x00080020,''));
      const fmtD=s=>/^\d{8}$/.test(s)?`${s.slice(6,8)}.${s.slice(4,6)}.${s.slice(0,4)}`:s;
      return {portal:{kind:isCalc?'pred':'meas',sop:str(0x00080018,''),label:str(0x30020002,'')||str(T.desc,'RTIMAGE'),
        desc:str(0x30020004,'').replace(/[\r\n]+/g,' ').trim(),rows:info.rows,cols:info.cols,data:frames[0],
        slope:slopeP,icpt:icptP,rtType,px:[px2[0],px2[1]??px2[0]],pos:[pos2[0],pos2[1]],
        sad:num(0x30020022,0,1000)||1000,sid:num(0x30020026,0,1000)||1000,gantry:num(0x300A011E,0,null),
        refPlan:rpU&&rpU.v?String(rpU.v[0]):'',refBeam:num(0x300C0006,0,null),
        mu:Number.isFinite(muVal)&&muVal>0?muVal:null,date:fmtD(d0),
        patient:str(0x00100010,'').replace(/\^+/g,' ').trim(),patId:str(0x00100020,'')},tags,mod:'RTIMAGE'};
    }
  }
  /* Enhanced Multi-Frame (5200,9229 Shared + 5200,9230 PerFrame Functional Groups) çıkarımı */
  const shSeq=tags.get(0x52009229),pfSeq=tags.get(0x52009230);
  const shIt=shSeq&&shSeq.items&&shSeq.items[0]?shSeq.items[0]:null;
  const pfItems=pfSeq&&pfSeq.items?pfSeq.items:null;
  const isEnh=!!(pfItems&&pfItems.length)||!!shIt||/^1\.2\.840\.10008\.5\.1\.4\.1\.1\.(2\.1|4\.1|130)$/.test(sop);
  let perFrame=null;
  if(isEnh){
    const fgRaw=(fg,sTag,lTag)=>{const s=fg&&fg.get(sTag),it=s&&s.items&&s.items[0];return it&&it.get(lTag)||null;};
    const fgGet=(pf,sTag,lTag)=>fgRaw(pf,sTag,lTag)||fgRaw(shIt,sTag,lTag);
    const fgNums=(pf,sTag,lTag)=>{const e=fgGet(pf,sTag,lTag);if(!e||!e.v||!e.v.length)return null;const a=e.v.map(Number);return a.every(Number.isFinite)?a:null;};
    const fgNum=(pf,sTag,lTag,d=null)=>{const a=fgNums(pf,sTag,lTag);return a&&a.length?a[0]:d;};
    const fgStr=(pf,sTag,lTag,d='')=>{const e=fgGet(pf,sTag,lTag);return e&&e.v&&e.v[0]!=null?String(e.v[0]):d;};
    perFrame=[];
    const nF=frames.length;
    for(let fi=0;fi<nF;fi++){
      const pf=pfItems&&pfItems[fi]?pfItems[fi]:null;
      const fPs=fgNums(pf,0x00289110,0x00280030);
      const fIpp=fgNums(pf,0x00209113,0x00200032);
      const fIop=fgNums(pf,0x00209116,0x00200037);
      const fThick=fgNum(pf,0x00289110,0x00180088,null)??fgNum(pf,0x00289110,0x00180050,null);
      const fSlope=fgNum(pf,0x00289145,0x00281053,null);
      const fIcpt=fgNum(pf,0x00289145,0x00281052,null);
      const fWc=fgNum(pf,0x00289132,0x00281050,null);
      const fWw=fgNum(pf,0x00289132,0x00281051,null);
      const stackId=fgStr(pf,0x00209111,0x00209056,'');
      const inStackPos=fgNum(pf,0x00209111,0x00209057,null);
      const tempPos=fgNum(pf,0x00209111,0x00209128,null);
      const bval=fgNum(pf,0x00189117,0x00189087,null);
      const echo=fgNum(pf,0x00189114,0x00189082,null);
      const fType=fgStr(pf,0x00189226,0x00089007,'')||fgStr(pf,0x00189227,0x00089007,'')||fgStr(pf,0x00209111,0x00089007,'');
      perFrame.push({
        ipp:fIpp&&fIpp.length>=3?fIpp.slice(0,3):null,
        iop:fIop&&fIop.length>=6?fIop.slice(0,6):null,
        ps:fPs&&fPs.length>=1?[fPs[0],fPs[1]??fPs[0]]:null,
        thick:fThick,slope:fSlope,icpt:fIcpt,wc:fWc,ww:fWw,
        stackId,inStackPos,tempPos,bval,echo,frameType:fType
      });
    }
  }
  /* V.13: Real World Value Mapping (0040,9096) — Parametric Map (PMAP) / ADC / SUV birimleri */
  let rwvSlope=null,rwvIcpt=null,rwvUnits='';
  const rwvSq=tags.get(0x00409096)||(shIt&&shIt.get(0x00409096))||(pfItems&&pfItems[0]&&pfItems[0].get(0x00409096));
  if(rwvSq&&rwvSq.items&&rwvSq.items[0]){
    const ri=rwvSq.items[0],gnR=t=>{const e=ri.get(t);const v=e&&e.v&&e.v[0]!=null?Number(e.v[0]):NaN;return Number.isFinite(v)?v:null;};
    rwvSlope=gnR(0x00409225);rwvIcpt=gnR(0x00409224);
    const uSq=ri.get(0x004008EA),uIt=uSq&&uSq.items&&uSq.items[0];
    if(uIt){const c1=uIt.get(0x00080100),c2=uIt.get(0x00080104);rwvUnits=(c1&&c1.v&&c1.v[0])||(c2&&c2.v&&c2.v[0])||'';}
  }
  const pf0=perFrame&&perFrame[0]?perFrame[0]:null;
  const psTag=nums(T.ps)||nums(0x00181164)||nums(0x00182010)||nums(0x30020011)||(pf0&&pf0.ps),ps=psTag||[1,1];
  const vec=(t,n)=>{const a=nums(t);return a&&a.length>=n?a:null;};
  /* RT doz: kesit konumları Grid Frame Offset Vector, ölçek Dose Grid Scaling */
  const gfov=mod0==='RTDOSE'?nums(0x3004000C):null,dgs=mod0==='RTDOSE'?num(0x3004000E,0,null):null;
  const gthick=gfov&&gfov.length>1?Math.abs(gfov[1]-gfov[0]):null;
  /* V.15: 60xx,3000 gömülü DICOM Overlay katmanları (bit maskesi grafik/etiket) */
  const overlays=parseOverlays(tags,info);
  return {frames,rawVol:c._rawVol||null,pendingFrags:c._pendingFrags||null,info,tags,ts,slope:dgs||(pf0&&pf0.slope!=null?pf0.slope:null)||rwvSlope||num(T.slope,0,1)||1,icpt:(pf0&&pf0.icpt!=null?pf0.icpt:null)??(rwvIcpt!=null?rwvIcpt:num(T.icpt,0,0)),ps:[ps[0],ps[1]??ps[0]],psKnown:!!psTag,gfov:gfov&&gfov.length===info.nf?gfov:null,suv:mod0==='PT'?suvFactor(tags,str,num):null,
    thick:gthick||(pf0&&pf0.thick)||num(T.sbs,0,num(T.thick,0,1))||1,ipp:vec(T.ipp,3)||(pf0&&pf0.ipp)||null,iop:vec(T.iop,6)||(pf0&&pf0.iop)||null,inst:num(T.inst,0,0),snum:num(T.snum,0,0),suid:str(T.suid,'?'),sopUid:str(0x00080018,''),forUid:str(T.for),
    wc:num(T.wc,0,null)??(pf0?pf0.wc:null),ww:num(T.ww,0,null)??(pf0?pf0.ww:null),mod:str(T.mod)||(c.floatPix?'PMAP':''),desc:str(T.desc),units:rwvUnits||str(T.units),
    enhanced:isEnh,perFrame,eofRecovered:!!c.eofRecovered,isPmap:!!c.floatPix||sop==='1.2.840.10008.5.1.4.1.1.30',overlays,
    refPlan:mod0==='RTDOSE'?(()=>{const e=tags.get(0x300C0002),it=e&&e.items&&e.items[0],u=it&&it.get(0x00081155);return u&&u.v?String(u.v[0]):'';})():''};
}

/* V.15: 6000..601E,3000 DICOM OverlayData okuyucu (#dcmCore içinde DOM'suz çalışır) */
function parseOverlays(tags,info){
  const out=[];
  for(let g=0x6000;g<=0x601E;g+=2){
    const base=g*0x10000;
    const dEl=tags.get(base+0x3000);
    if(!dEl||!dEl.raw||!dEl.raw.length)continue;
    const gn=(e,d)=>{const x=tags.get(base+e);const v=x&&x.v&&x.v[0]!=null?Number(x.v[0]):NaN;return Number.isFinite(v)?v:d;};
    const gs=(e,d='')=>{const x=tags.get(base+e);return x&&x.v&&x.v[0]!=null?String(x.v[0]).trim():d;};
    const rows=gn(0x0010,info.rows||0),cols=gn(0x0011,info.cols||0);
    if(!rows||!cols)continue;
    const oEl=tags.get(base+0x0050);
    const r0=oEl&&oEl.v&&oEl.v[0]!=null?Number(oEl.v[0]):1;
    const c0=oEl&&oEl.v&&oEl.v[1]!=null?Number(oEl.v[1]):1;
    out.push({group:g,rows,cols,r0:Number.isFinite(r0)?r0-1:0,c0:Number.isFinite(c0)?c0-1:0,type:gs(0x0040,'G'),label:gs(0x1500,''),desc:gs(0x0022,''),bits:dEl.raw});
  }
  return out.length?out:null;
}

/* ---------- PET SUVbw çarpanı (Bq/ml -> g/ml) ---------- */
function dcmTime(t){/* HHMMSS.frac -> saniye */
  if(!t)return null;t=String(t).replace(/:/g,'');if(t.length<2)return null;
  const h=+t.slice(0,2),m=+(t.slice(2,4)||0),s=parseFloat(t.slice(4)||0);
  return Number.isFinite(h+m+s)?h*3600+m*60+s:null;
}
function suvFactor(tags,str,num){
  const units=str(T.units).toUpperCase();
  if(units==='GML')return {f:1,perKg:null,w:null};
  if(units&&units!=='BQML')return null;
  const w=num(0x00101030,0,0);/* kg; anonim dosyalarda olmayabilir, sonra elle girilir */
  const rs=tags.get(0x00540016),it=rs&&rs.items&&rs.items[0];
  if(!it)return null;
  const g=t=>{const e=it.get(t);return e&&e.v?e.v[0]:null;};
  const dose=+g(0x00181074),half=+g(0x00181075);
  let t0=dcmTime(g(0x00181072));const sdt=g(0x00181078);if(t0==null&&sdt&&sdt.length>=10)t0=dcmTime(sdt.slice(8));
  const t1=dcmTime(str(0x00080031))??dcmTime(str(0x00080032));
  if(!(dose>0)||!(half>0)||t0==null||t1==null)return null;
  let dt=t1-t0;if(dt<0)dt+=86400;
  const corr=str(0x00541102,'START').toUpperCase(),decayed=corr==='START'||corr==='NONE'?dose*Math.exp(-Math.LN2*dt/half):dose;
  const perKg=1000/decayed;
  return {f:w>0?w*perKg:null,perKg,w:w>0?w:null};
}

/* ---------- RT yapı seti (RTSTRUCT) ---------- */
function parseRTStruct(tags){
  const sq=(m,t)=>{const e=m.get(t);return e&&e.items?e.items:[];};
  const sv=(m,t,d='')=>{const e=m.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]):d;};
  const names=new Map(),rois=[];let forUid='',refSeries='';
  const gens=new Set();
  sq(tags,0x30060020).forEach(it=>{names.set(sv(it,0x30060022),sv(it,0x30060026,'?'));if(!forUid)forUid=sv(it,0x30060024);const g=sv(it,0x30060036,'');if(g)gens.add(g.toUpperCase());});
  sq(tags,0x30060010).forEach(rf=>{
    if(!forUid)forUid=sv(rf,0x00200052);
    sq(rf,0x30060012).forEach(rs=>sq(rs,0x30060014).forEach(sr=>{if(!refSeries)refSeries=sv(sr,0x0020000E);}));
  });
  sq(tags,0x30060039).forEach(it=>{
    const no=sv(it,0x30060084),ce=it.get(0x3006002A),col=ce&&ce.v&&ce.v.length>=3?ce.v.slice(0,3).map(Number):null;
    const contours=[];
    sq(it,0x30060040).forEach(ct=>{
      const e=ct.get(0x30060050);if(!e||!e.v)return;
      const a=e.v.map(Number),pts=[];for(let i=0;i+2<a.length;i+=3)pts.push([a[i],a[i+1],a[i+2]]);
      if(pts.length)contours.push({type:sv(ct,0x30060042,'CLOSED_PLANAR'),pts});
    });
    if(contours.length)rois.push({no,name:names.get(no)||('ROI '+no),color:col,contours});
  });
  /* yapay zekâ/otomatik kontur: ART-Plan gibi açıklama ya da AUTOMATIC/SEMIAUTOMATIC üretim algoritması */
  const desc=sv(tags,0x0008103E,''),appr=sv(tags,0x300E0002,'').toUpperCase();
  const auto=/ART[- ]?Plan|auto|deep|AI\b/i.test(desc)||[...gens].some(g=>/AUTOMATIC/.test(g));
  return {sop:sv(tags,0x00080018),refSeries,label:sv(tags,0x30060002,'RTSTRUCT'),desc,appr,auto,forUid,rois};
}

/* ---------- RT plan (RTPLAN): alanlar, açılar, MU, reçete ---------- */
function parseRTPlan(tags){
  const sq=(m,t)=>{const e=m.get(t);return e&&e.items?e.items:[];};
  const sv=(m,t,d='')=>{const e=m.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]):d;};
  const nv=(m,t)=>{const v=parseFloat(sv(m,t,''));return Number.isFinite(v)?v:null;};
  const intent=sv(tags,0x300A000A,'').toUpperCase(),geomType=sv(tags,0x300A000C,'').toUpperCase();
  const rsIt=sq(tags,0x300C0060)[0],rpIt=sq(tags,0x300C0002)[0];
  const plan={label:sv(tags,0x300A0002,'RTPLAN'),name:sv(tags,0x300A0003,''),forUid:sv(tags,0x00200052),sop:sv(tags,0x00080018),appr:sv(tags,0x300E0002,'').toUpperCase(),date:sv(tags,0x300A0006,sv(tags,0x00080020,'')),intent,geomType,isVerif:intent==='VERIFICATION'||geomType==='TREATMENT_DEVICE',refStruct:rsIt?sv(rsIt,0x00081155,''):'',refPlan:rpIt?sv(rpIt,0x00081155,''):'',pos:'HFS',rx:null,fx:null,beams:[]};
  const ps=sq(tags,0x300A0180)[0];if(ps)plan.pos=(sv(ps,0x00185100,'HFS')||'HFS').toUpperCase();
  for(const d of sq(tags,0x300A0010)){const v=nv(d,0x300A0026);if(v!=null){plan.rx=v;break;}}
  const fg=sq(tags,0x300A0070)[0],mu=new Map();
  let fxDose=0;
  if(fg){plan.fx=nv(fg,0x300A0078);sq(fg,0x300C0004).forEach(rb=>{mu.set(sv(rb,0x300C0006),nv(rb,0x300A0086));const bd=nv(rb,0x300A0084);if(bd>0)fxDose+=bd;});}
  /* plan toplam dozu = alanların fraksiyon dozu (BeamDose) toplamı × fraksiyon sayısı. Reçete alanı bundan farklıysa
     (ör. Eclipse'in fraksiyon dozunu yazması: 3 Gy / 10 fx, ya da kür ortasında değişen planda kürün toplamı: 30 Gy / 9 fx)
     doz dosyasıyla tutarlı olan plan toplamı kullanılır; dosyadaki değer rxRaw'da saklanır. */
  plan.fxDose=fxDose||null;
  if(fxDose>0&&plan.fx>0){const tot=Math.round(fxDose*plan.fx*1000)/1000;
    if(!(plan.rx>0)||Math.abs(plan.rx-tot)>0.02*tot){plan.rxRaw=plan.rx;plan.rx=tot;plan.rxFromBeams=true;}}
  sq(tags,0x300A00B0).forEach(b=>{
    const cps=sq(b,0x300A0111);
    const first=t=>{for(const c of cps){const v=nv(c,t);if(v!=null)return v;}return null;};
    const last=t=>{for(let i=cps.length-1;i>=0;i--){const v=nv(cps[i],t);if(v!=null)return v;}return null;};
    const isoE=cps.map(c=>c.get(0x300A012C)).find(e=>e&&e.v&&e.v.length>=3);
    let dir='NONE';for(const c of cps){const v=sv(c,0x300A011F,'');if(v){dir=v;break;}}
    const num=sv(b,0x300A00C0);
    /* BEV + MLC: yaprak sınırları (300A,00B6 -> 300A,00BE) ve kontrol noktası çene/MLC konumları */
    let mlcBounds=null,mlcType='';
    sq(b,0x300A00B6).forEach(d=>{
      const tp=sv(d,0x300A00B8,'');
      if(/MLC/i.test(tp)){const be=d.get(0x300A00BE);if(be&&be.v&&be.v.length>=2){mlcBounds=be.v.map(Number);mlcType=tp;}}
    });
    const cpList=[];
    let curG=first(0x300A011E),curC=first(0x300A0120)||0,curX=null,curY=null,curM=null;
    cps.forEach(c=>{
      const g=nv(c,0x300A011E);if(g!=null)curG=g;
      const cl=nv(c,0x300A0120);if(cl!=null)curC=cl;
      sq(c,0x300A011A).forEach(p=>{
        const tp=sv(p,0x300A00B8,''),pe=p.get(0x300A011C);
        if(!pe||!pe.v||!pe.v.length)return;
        const arr=pe.v.map(Number);
        if(/^ASYMX$|^X$/i.test(tp)&&arr.length>=2)curX=[arr[0],arr[1]];
        else if(/^ASYMY$|^Y$/i.test(tp)&&arr.length>=2)curY=[arr[0],arr[1]];
        else if(/MLC/i.test(tp)&&arr.length>=4)curM=arr;
      });
      cpList.push({g:curG,c:curC,x:curX?curX.slice():null,y:curY?curY.slice():null,mlc:curM?curM.slice():null});
    });
    plan.beams.push({num,name:sv(b,0x300A00C2,'')||('#'+num),type:sv(b,0x300A00C6,''),machine:sv(b,0x300A00B2,''),treat:sv(b,0x300A00CE,''),
      energy:first(0x300A0114),gantry:first(0x300A011E),gantryEnd:last(0x300A011E),dir,coll:first(0x300A0120),couch:first(0x300A0122),
      iso:isoE?isoE.v.slice(0,3).map(Number):null,mu:mu.has(num)?mu.get(num):null,mlcBounds,mlcType,cps:cpList});
  });
  /* V.14: Brakiterapi RTPLAN (SourceSequence 300A,0210 + ApplicationSetupSequence 300A,0230 -> ChannelSequence 300A,0280 -> BrachyControlPointSequence 300A,02D0) */
  const srcMap=new Map();
  sq(tags,0x300A0210).forEach((s,si)=>{
    const sn=sv(s,0x300A0212,String(si+1));
    srcMap.set(sn,{num:sn,isotope:sv(s,0x300A0226,'Ir-192'),sk:nv(s,0x300A0228),rate:nv(s,0x300A022A)});
  });
  const brChannels=[];
  sq(tags,0x300A0230).forEach((ap,ai)=>{
    const apType=sv(ap,0x300A0232,''),apNum=sv(ap,0x300A0234,String(ai+1));
    sq(ap,0x300A0280).forEach((ch,ci)=>{
      const chNum=nv(ch,0x300A0282)||(brChannels.length+1),chLen=nv(ch,0x300A0284),totTime=nv(ch,0x300A0286)||0,finalW=nv(ch,0x300A02C8)||0;
      const refSrc=sv(ch,0x300C000C,'1');
      const bcps=sq(ch,0x300A02D0);
      const pts=[],dwells=[];
      let prevW=0;
      for(let i=0;i<bcps.length;i++){
        const cp=bcps[i],pe=cp.get(0x300A02D4),pos=(pe&&pe.v&&pe.v.length>=3)?pe.v.slice(0,3).map(Number):null;
        const rel=nv(cp,0x300A02D2),cw=nv(cp,0x300A02D6);
        if(pos&&(!pts.length||Math.hypot(pos[0]-pts[pts.length-1][0],pos[1]-pts[pts.length-1][1],pos[2]-pts[pts.length-1][2])>0.05))pts.push(pos);
        /* DICOM Brachy CP: ya çiftli [CP_i(pos,w0), CP_i+1(pos,w1)] ya da ardışık kümülatif ağırlık */
        const nextCp=bcps[i+1],nextW=nextCp?nv(nextCp,0x300A02D6):null;
        const nextPe=nextCp&&nextCp.get(0x300A02D4),nextPos=(nextPe&&nextPe.v&&nextPe.v.length>=3)?nextPe.v.slice(0,3).map(Number):null;
        if(pos&&nextPos&&cw!=null&&nextW!=null&&Math.hypot(pos[0]-nextPos[0],pos[1]-nextPos[1],pos[2]-nextPos[2])<0.1&&nextW>cw){
          const dw=nextW-cw,dt=finalW>0?(dw/finalW)*totTime:(totTime>0&&bcps.length?dw:dw);
          if(dt>1e-4)dwells.push({pos,relPos:rel,time:dt,weight:dw});
          prevW=nextW;i++;
        }else if(pos&&cw!=null&&cw>prevW){
          const dw=cw-prevW,dt=finalW>0?(dw/finalW)*totTime:dw;
          if(dt>1e-4)dwells.push({pos,relPos:rel,time:dt,weight:dw});
          prevW=cw;
        }
      }
      if(pts.length||dwells.length)brChannels.push({num:chNum,apNum,apType,len:chLen,totTime,finalW,srcNum:refSrc,pts,dwells});
    });
  });
  if(brChannels.length||srcMap.size){
    const s0=[...srcMap.values()][0]||{isotope:'Ir-192',sk:40700,rate:null};
    plan.brachy={tech:sv(tags,0x300A0200,'HDR'),type:sv(tags,0x300A0202,'MANUAL'),isotope:s0.isotope||'Ir-192',sk:s0.sk||40700,sources:[...srcMap.values()],channels:brChannels};
  }
  return plan;
}

/* ---------- RT tedavi kaydı (RTRECORD) & piksel dışı DICOM üstveri nesneleri ---------- */
function parseRTRecord(tags){
  const sq=(m,t)=>{const e=m.get(t);return e&&e.items?e.items:[];};
  const sv=(m,t,d='')=>{const e=m.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]):d;};
  const nv=(m,t)=>{const v=parseFloat(sv(m,t,''));return Number.isFinite(v)?v:null;};
  const rpIt=sq(tags,0x300C0002)[0],tmIt=sq(tags,0x300A0206)[0],bsIt=sq(tags,0x30080020)[0];
  return {
    sop:sv(tags,0x00080018,''),
    date:sv(tags,0x30080250,sv(tags,0x00080020,'')),
    time:sv(tags,0x30080251,''),
    plannedFx:nv(tags,0x300A0078),
    refPlan:rpIt?sv(rpIt,0x00081155,''):'',
    machine:tmIt?sv(tmIt,0x300A00B2,sv(tags,0x00081090,'')):sv(tags,0x00081090,''),
    curFx:bsIt?nv(bsIt,0x30080022):null,
    status:bsIt?sv(bsIt,0x3008002A,''):''
  };
}
function parseMetaDoc(tags,mod0,sop){
  const sv=(t,d='')=>{const e=tags.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]):d;};
  const desc=sv(0x0008103E,''),title=(mod0||'DICOM')+(desc?' · '+desc:'');
  const fields=[
    ['Modality',mod0||sv(0x00080060,'')],['Manufacturer',sv(0x00080070,'')],['Model',sv(0x00081090,'')],
    ['Station',sv(0x00081010,'')],['Study ID',sv(0x00200010,'')],['Series Description',desc],['SOP Class',sop]
  ].filter(x=>x[1]);
  return {
    title,patient:sv(0x00100010,'').replace(/\^+/g,' ').trim(),date:sv(0x00080020,sv(0x00080021,'')),
    completion:'COMPLETE',verification:'',sop:sv(0x00080018,''),
    root:{vt:'CONTAINER',nm:mod0||'DICOM',val:'',children:fields.map(([nm,val])=>({vt:'TEXT',nm,val,children:[]}))}
  };
}

/* --- V.12: Encapsulated PDF, DICOM SR, DICOM REG/DVF ve DICOM SEG ayrıştırıcıları --- */
function parseEncapPDF(tags){
  const str=t=>{const e=tags.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]):'';};
  const doc=tags.get(0x00420011);
  if(!doc||!doc.raw)throw new Error('Gömülü PDF verisi eksik');
  return {bytes:new Uint8Array(doc.raw),title:str(0x00420010)||str(0x0008103E)||'DICOM PDF',patient:str(0x00100010).replace(/\^+/g,' ').trim(),date:str(0x00080020),sop:str(0x00080018)};
}
function parseSR(tags){
  const str=(m,t)=>{const e=m.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]):'';};
  const codeName=m=>{
    const sq=m.get(0x0040A043),it=sq&&sq.items&&sq.items[0];
    return it?(str(it,0x00080104)||str(it,0x00080100)):'';
  };
  const walk=m=>{
    const vt=str(m,0x0040A040),nm=codeName(m);
    let val='';
    if(vt==='TEXT')val=str(m,0x0040A160);
    else if(vt==='CODE'){const sq=m.get(0x0040A168),it=sq&&sq.items&&sq.items[0];val=it?(str(it,0x00080104)||str(it,0x00080100)):'';}
    else if(vt==='NUM'){
      const sq=m.get(0x0040A300),it=sq&&sq.items&&sq.items[0];
      if(it){const nv=str(it,0x0040A30A),us=it.get(0x004008EA),ui=us&&us.items&&us.items[0];val=nv+(ui?' '+(str(ui,0x00080100)||str(ui,0x00080104)):'');}
    }else if(vt==='PNAME')val=str(m,0x0040A123).replace(/\^+/g,' ').trim();
    else if(vt==='DATETIME'||vt==='DATE'||vt==='TIME')val=str(m,0x0040A120)||str(m,0x0040A121)||str(m,0x0040A122);
    else if(vt==='UIDREF')val=str(m,0x0040A124);
    const chSq=m.get(0x0040A730),children=chSq&&chSq.items?chSq.items.map(walk):[];
    return {vt,nm,val,children};
  };
  return {title:codeName(tags)||str(tags,0x0008103E)||'DICOM SR',patient:str(tags,0x00100010).replace(/\^+/g,' ').trim(),date:str(tags,0x00080020),completion:str(tags,0x0040A491),verification:str(tags,0x0040A493),sop:str(tags,0x00080018),root:walk(tags)};
}
function parseREG(tags){
  const str=(m,t)=>{const e=m.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]):'';};
  const nums=(m,t)=>{const e=m.get(t);return e&&e.v?e.v.map(Number).filter(Number.isFinite):null;};
  const rigids=[],deforms=[];
  const rSq=tags.get(0x00700308);
  if(rSq&&rSq.items){
    for(const it of rSq.items){
      const forUid=str(it,0x00200052),mSq=it.get(0x00700309);
      if(mSq&&mSq.items)for(const mi of mSq.items){
        const ms=mi.get(0x0070030A),m0=ms&&ms.items&&ms.items[0],mat=m0?nums(m0,0x300600C6):null;
        if(mat&&mat.length===16){
          const isId=mat.every((v,i)=>Math.abs(v-(i%5===0?1:0))<1e-5);
          rigids.push({forUid,type:str(m0,0x0070030C)||'RIGID',mat,isIdentity:isId});
        }
      }
    }
  }
  const dSq=tags.get(0x00640002);
  if(dSq&&dSq.items){
    for(const it of dSq.items){
      const srcFor=str(it,0x00640003),gSq=it.get(0x00640005),g0=gSq&&gSq.items&&gSq.items[0];
      if(!g0)continue;
      const dims=nums(g0,0x00640007),res=nums(g0,0x00640008),ipp=nums(g0,0x00200032),iop=nums(g0,0x00200037);
      const vg=g0.get(0x00640009);
      if(dims&&dims.length===3&&res&&res.length===3&&vg&&vg.raw){
        const buf=vg.raw.slice().buffer;
        deforms.push({srcFor,dims,res,ipp:ipp||[0,0,0],iop:iop||[1,0,0,0,1,0],vec:new Float32Array(buf)});
      }
    }
  }
  return {sop:str(tags,0x00080018),desc:str(tags,0x0008103E)||'DICOM REG',forUid:str(tags,0x00200052),rigids,deforms};
}
function parseSEG(tags,info,frames){
  const str=(m,t)=>{const e=m.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]):'';};
  const nums=(m,t)=>{const e=m.get(t);return e&&e.v?e.v.map(Number).filter(Number.isFinite):null;};
  const segSq=tags.get(0x00620002),segs=new Map();
  const lab2rgb=(L,a,b)=>{
    const y=(L*100/65535+16)/116,x=(a/65535*255-128)/500+y,z=y-(b/65535*255-128)/200;
    const f=v=>v>0.206897?v*v*v:(v-16/116)/7.787;
    const X=0.95047*f(x),Y=f(y),Z=1.08883*f(z);
    const c=v=>{const u=v>0.0031308?1.055*Math.pow(v,1/2.4)-0.055:12.92*v;return Math.max(0,Math.min(255,Math.round(u*255)));};
    return [c(3.2406*X-1.5372*Y-0.4986*Z),c(-0.9689*X+1.8758*Y+0.0415*Z),c(0.0557*X-0.2040*Y+1.0570*Z)];
  };
  if(segSq&&segSq.items)for(const it of segSq.items){
    const num=Number(str(it,0x00620004))||1,name=str(it,0x00620005)||('SEG_'+num);
    const lab=nums(it,0x0062000D);
    segs.set(num,{num,name,color:lab&&lab.length===3?lab2rgb(lab[0],lab[1],lab[2]):[76,194,176],frames:[]});
  }
  const shSq=tags.get(0x52009229),shIt=shSq&&shSq.items&&shSq.items[0];
  const pfSq=tags.get(0x52009230),pfItems=pfSq&&pfSq.items?pfSq.items:[];
  const getS=(it,t)=>{const m=it&&it.get(t);if(m)return m;return shIt?shIt.get(t):null;};
  const pxSq=getS(null,0x00289110),pxIt=pxSq&&pxSq.items&&pxSq.items[0];
  const psBase=pxIt?nums(pxIt,0x00280030):nums(tags,0x00280030);
  const orSq=getS(null,0x00209116),orIt=orSq&&orSq.items&&orSq.items[0];
  const iopBase=orIt?nums(orIt,0x00200037):nums(tags,0x00200037);
  for(let fi=0;fi<frames.length;fi++){
    const pf=pfItems[fi];
    const siSq=pf?pf.get(0x0062000A):null,siIt=siSq&&siSq.items&&siSq.items[0];
    const segNum=siIt?(Number(str(siIt,0x0062000B))||1):1;
    const pSq=pf?pf.get(0x00209113):null,pIt=pSq&&pSq.items&&pSq.items[0];
    const ipp=pIt?nums(pIt,0x00200032):nums(tags,0x00200032);
    const poSq=pf?pf.get(0x00209116):null,poIt=poSq&&poSq.items&&poSq.items[0];
    const iop=poIt?nums(poIt,0x00200037):iopBase;
    const ppSq=pf?pf.get(0x00289110):null,ppIt=ppSq&&ppSq.items&&ppSq.items[0];
    const ps=ppIt?nums(ppIt,0x00280030):psBase;
    if(!segs.has(segNum))segs.set(segNum,{num:segNum,name:'SEG_'+segNum,color:[76,194,176],frames:[]});
    segs.get(segNum).frames.push({data:frames[fi],ipp:ipp||[0,0,fi],iop:iop||[1,0,0,0,1,0],ps:ps||[1,1]});
  }
  return {sop:str(tags,0x00080018),desc:str(tags,0x0008103E)||'DICOM SEG',forUid:str(tags,0x00200052),rows:info.rows,cols:info.cols,segs:[...segs.values()]};
}

/* Hafif mod: 384 pikselden büyük kesitleri 2x2 ortalamayla yarıya indirir */
function downsample2(m){
  const {rows,cols,color}=m.info;
  if(rows<384||cols<384)return false;
  const R=rows>>1,C=cols>>1,st=color?3:1;
  m.frames=m.frames.map(f=>{
    const o=new f.constructor(R*C*st);
    for(let y=0;y<R;y++)for(let x=0;x<C;x++)for(let c=0;c<st;c++){
      const i=((2*y)*cols+2*x)*st+c;
      o[(y*C+x)*st+c]=(f[i]+f[i+st]+f[i+cols*st]+f[i+cols*st+st])/4;
    }
    return o;
  });
  m.info.rows=R;m.info.cols=C;m.ps=[m.ps[0]*2,m.ps[1]*2];
  return true;
}

/* ---------- ZIP okuyucu (saklama ve deflate) ---------- */
function zipEntries(buf){
  const dv=new DataView(buf),u8=new Uint8Array(buf),td=new TextDecoder('utf-8');
  let e=buf.byteLength-22;
  while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw new Error('ZIP dosyası okunamadı');
  const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out=[];
  for(let i=0;i<n&&p+46<=buf.byteLength&&dv.getUint32(p,true)===0x02014b50;i++){
    const method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lho=dv.getUint32(p+42,true);
    const name=td.decode(u8.subarray(p+46,p+46+nl));
    p+=46+nl+xl+cl;
    if(name.endsWith('/')||/(^|\/)(__MACOSX|\.DS_Store|DICOMDIR)/i.test(name))continue;
    out.push({name,read:async()=>{
      if(dv.getUint32(lho,true)!==0x04034b50)throw new Error('ZIP kaydı bozuk');
      const s=lho+30+dv.getUint16(lho+26,true)+dv.getUint16(lho+28,true),raw=u8.subarray(s,s+csize);
      if(method===0)return raw.slice().buffer;
      if(method===8)return await inflate(raw);
      throw new Error('ZIP sıkıştırma yöntemi desteklenmiyor');
    }});
  }
  return out;
}

/* ---------- DICOMDIR okuyucu (CD/DVD seri dizini) ---------- */
function parseDicomDir(buf){
  const u8=new Uint8Array(buf);if(u8.length<64)return null;
  const c={dv:new DataView(buf),u8,le:true,dec:new TextDecoder('iso-8859-1')};
  const hasM=u8.length>136&&u8[128]===68&&u8[129]===73&&u8[130]===67&&u8[131]===77;
  const g0=c.dv.getUint16(0,true);
  if(!hasM&&g0!==2&&g0!==4)return null;
  const tags=new Map();
  let pos=hasM?132:0;
  if(hasM||g0===2)pos=readElements(c,pos,u8.length,true,tags,0x0002).pos;
  const ts=tags.get(T.ts)&&tags.get(T.ts).v?tags.get(T.ts).v[0]:(u8[pos+4]>=65&&u8[pos+4]<=90?TS.EXPL:TS.IMPL);
  c.le=ts!==TS.BE;
  readElements(c,pos,u8.length,ts!==TS.IMPL,tags);
  const seq=tags.get(0x00041220);
  if(!seq||!seq.items||!seq.items.length)return null;
  const items=seq.items;
  const sv=(m,t,d='')=>{const e=m.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]).trim():d;};
  const nv=(m,t)=>{const e=m.get(t);return e&&e.v&&e.v[0]!=null?Number(e.v[0]):0;};
  const filePath=m=>{const e=m.get(0x00041500);if(!e||!e.v||!e.v.length)return '';return e.v.filter(Boolean).join('/').replace(/\\/g,'/');};
  const fmtD=s=>/^\d{8}$/.test(s)?`${s.slice(6,8)}.${s.slice(4,6)}.${s.slice(0,4)}`:s;
  const byOff=new Map();items.forEach(m=>{if(m._off!=null)byOff.set(m._off,m);});
  const rootOff=nv(tags,0x00041200);
  const studies=[];let totalFiles=0;
  const addNode=(m,cur)=>{
    const rt=sv(m,0x00041430,'').toUpperCase();
    if(rt==='PATIENT'){cur.pat=sv(m,0x00100010,'').replace(/\^+/g,' ').trim();}
    else if(rt==='STUDY'){
      const st={patient:cur.pat||'',date:fmtD(sv(m,0x00080020,'')),desc:sv(m,0x00081030,''),uid:sv(m,0x0020000D,''),series:[]};
      studies.push(st);cur.st=st;cur.ser=null;
    }else if(rt==='SERIES'){
      if(!cur.st){cur.st={patient:cur.pat||'',date:'',desc:'',uid:'',series:[]};studies.push(cur.st);}
      const ser={mod:sv(m,0x00080060,'?').toUpperCase(),snum:parseInt(sv(m,0x00200011,'0'),10)||0,desc:sv(m,0x0008103E,''),uid:sv(m,0x0020000E,''),files:[]};
      cur.st.series.push(ser);cur.ser=ser;
    }else{
      const fp=filePath(m);
      if(fp){
        if(!cur.st){cur.st={patient:cur.pat||'',date:'',desc:'',uid:'',series:[]};studies.push(cur.st);}
        if(!cur.ser){cur.ser={mod:rt||'?',snum:0,desc:rt||'',uid:'',files:[]};cur.st.series.push(cur.ser);}
        cur.ser.files.push(fp);totalFiles++;
      }
    }
  };
  if(rootOff&&byOff.has(rootOff)){
    const seen=new Set();
    const walk=(off,ctx)=>{
      let p=off;
      while(p&&byOff.has(p)&&!seen.has(p)){
        seen.add(p);const m=byOff.get(p);
        const inUse=m.has(0x00041410)?nv(m,0x00041410):1;
        const nextCtx=Object.assign({},ctx);
        if(inUse!==0){
          addNode(m,nextCtx);
          const child=nv(m,0x00041420);if(child)walk(child,nextCtx);
        }
        p=nv(m,0x00041400);
      }
    };
    walk(rootOff,{pat:'',st:null,ser:null});
  }else{
    const cur={pat:'',st:null,ser:null};
    for(const m of items){
      const inUse=m.has(0x00041410)?nv(m,0x00041410):1;
      if(inUse!==0)addNode(m,cur);
    }
  }
  const clean=studies.map(st=>Object.assign({},st,{series:st.series.filter(s=>s.files.length)})).filter(st=>st.series.length);
  if(!clean.length||!totalFiles)return null;
  return {studies:clean,totalFiles};
}

/* ---------- V.12.4: DICOM GSPS (Grayscale Softcopy Presentation State, PR) ayrıştırıcı ---------- */
function parseGSPS(tags){
  const gv=(m,t,d='')=>{const e=m&&m.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]).trim():d;};
  const gn=(m,t,d=null)=>{const e=m&&m.get(t);const n=e&&e.v&&e.v[0]!=null?Number(e.v[0]):NaN;return Number.isFinite(n)?n:d;};
  const ga=(m,t)=>{const e=m&&m.get(t);return e&&e.v?e.v.map(Number).filter(Number.isFinite):null;};
  const refSeries=[],refSops=[];
  const rs=tags.get(0x00081115);
  if(rs&&rs.items)rs.items.forEach(si=>{
    const su=gv(si,0x0020000E);if(su)refSeries.push(su);
    const ri=si.get(0x00081140);
    if(ri&&ri.items)ri.items.forEach(ii=>{const u=gv(ii,0x00081155);if(u)refSops.push(u);});
  });
  let wc=gn(tags,0x00281050,null),ww=gn(tags,0x00281051,null);
  const voi=tags.get(0x00283110);
  if((wc==null||ww==null)&&voi&&voi.items&&voi.items[0]){
    if(wc==null)wc=gn(voi.items[0],0x00281050,null);
    if(ww==null)ww=gn(voi.items[0],0x00281051,null);
  }
  const invert=gv(tags,0x20500020,'').toUpperCase()==='INVERSE';
  const rot=((gn(tags,0x00700042,0)||0)%360+360)%360;
  const flipH=gv(tags,0x00700041,'N').toUpperCase()==='Y';
  const annots=[];
  const gas=tags.get(0x00700001);
  if(gas&&gas.items)gas.items.forEach(it=>{
    const sops=[];
    const ri=it.get(0x00081140);
    if(ri&&ri.items)ri.items.forEach(ii=>{const u=gv(ii,0x00081155);if(u)sops.push(u);});
    const layer=gv(it,0x00700002,'');
    const graphics=[],texts=[];
    const gos=it.get(0x00700009);
    if(gos&&gos.items)gos.items.forEach(g=>{
      const d=ga(g,0x00700022);if(!d||d.length<2)return;
      const pts=[];for(let i=0;i+1<d.length;i+=2)pts.push([d[i],d[i+1]]);
      graphics.push({
        type:gv(g,0x00700023,'POLYLINE').toUpperCase(),
        units:gv(g,0x00700005,'PIXEL').toUpperCase(),
        filled:gv(g,0x00700024,'N').toUpperCase()==='Y',
        pts
      });
    });
    const tos=it.get(0x00700008);
    if(tos&&tos.items)tos.items.forEach(tx=>{
      const txt=gv(tx,0x00700006,'');if(!txt)return;
      const anc=ga(tx,0x00700014),tl=ga(tx,0x00700010),br=ga(tx,0x00700011);
      texts.push({
        text:txt,
        anchor:anc&&anc.length>=2?[anc[0],anc[1]]:null,
        anchorVis:gv(tx,0x00700015,'Y').toUpperCase()!=='N',
        anchorUnits:gv(tx,0x00700004,'PIXEL').toUpperCase(),
        tl:tl&&tl.length>=2?[tl[0],tl[1]]:null,
        br:br&&br.length>=2?[br[0],br[1]]:null,
        bbUnits:gv(tx,0x00700003,'PIXEL').toUpperCase()
      });
    });
    if(graphics.length||texts.length)annots.push({layer,sops,graphics,texts});
  });
  return {
    sopUid:gv(tags,0x00080018,''),
    label:gv(tags,0x00700080,'')||gv(tags,0x0008103E,'GSPS'),
    desc:gv(tags,0x00700081,''),
    creator:gv(tags,0x00700084,'').replace(/\^+/g,' ').trim(),
    date:gv(tags,0x00700082,gv(tags,0x00080020,'')),
    patient:gv(tags,0x00100010,'').replace(/\^+/g,' ').trim(),
    refSeries,refSops,wc,ww,invert,rot,flipH,annots,show:true
  };
}

/* ---------- V.13: DICOM Waveform (ECG / HD / EEG) ayrıştırıcı ---------- */
function parseWaveform(tags){
  const gv=(m,t,d='')=>{const e=m&&m.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]).trim():d;};
  const gn=(m,t,d=0)=>{const e=m&&m.get(t);const n=e&&e.v&&e.v[0]!=null?Number(e.v[0]):NaN;return Number.isFinite(n)?n:d;};
  const seq=tags.get(0x54000100),groups=[];
  if(seq&&seq.items){
    seq.items.forEach((it,gi)=>{
      const nCh=gn(it,0x003A0005,0),nSamp=gn(it,0x003A0010,0),fs=gn(it,0x003A001A,500)||500;
      const bits=gn(it,0x54001004,16)||16,interp=gv(it,0x54001006,'SS').toUpperCase();
      const label=gv(it,0x003A0020,'Grup '+(gi+1));
      const chSeq=it.get(0x003A0200),chDefs=[];
      if(chSeq&&chSeq.items){
        chSeq.items.forEach((cd,ci)=>{
          const src=cd.get(0x003A0208),sIt=src&&src.items&&src.items[0];
          const nm=gv(cd,0x003A0203,'')||(sIt&&gv(sIt,0x00080104,''))||('CH'+(ci+1));
          const sens=gn(cd,0x003A0210,1)||1,cf=gn(cd,0x003A0212,1)||1,base=gn(cd,0x003A0213,0)||0;
          const uSq=cd.get(0x003A0211),uIt=uSq&&uSq.items&&uSq.items[0];
          const unit=(uIt&&gv(uIt,0x00080100,''))||'uV';
          /* uV -> mV çevrimi */
          const scale=unit==='uV'||unit==='µV'?(sens*cf/1000):(sens*cf);
          chDefs.push({name:nm.replace(/^Lead\s+/i,''),scale,base,unit:unit==='uV'||unit==='µV'?'mV':unit});
        });
      }
      const rawE=it.get(0x54001010),raw=rawE&&rawE.raw;
      if(!raw||!nCh||!nSamp)return;
      const dv=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
      const channels=[];
      for(let c=0;c<nCh;c++){
        const def=chDefs[c]||{name:'CH'+(c+1),scale:0.005,base:0,unit:'mV'};
        const arr=new Float32Array(nSamp);
        for(let s=0;s<nSamp;s++){
          const idx=s*nCh+c;let v=0;
          if(bits===16){if((idx+1)*2<=raw.byteLength)v=interp==='US'?dv.getUint16(idx*2,true):dv.getInt16(idx*2,true);}
          else if(bits===8){if(idx<raw.byteLength)v=interp==='UB'?raw[idx]:(raw[idx]>127?raw[idx]-256:raw[idx]);}
          else if(bits===32){if((idx+1)*4<=raw.byteLength)v=dv.getInt32(idx*4,true);}
          arr[s]=(v-def.base)*def.scale;
        }
        channels.push({name:def.name,unit:def.unit,samples:arr});
      }
      groups.push({label,fs,nSamp,duration:nSamp/fs,channels});
    });
  }
  return {
    kind:'dicom',
    title:gv(tags,0x0008103E,'')||gv(tags,0x00080060,'ECG')+' Dalga Formu',
    patient:gv(tags,0x00100010,'').replace(/\^+/g,' ').trim(),
    patId:gv(tags,0x00100020,''),
    date:gv(tags,0x00080020,''),
    mod:gv(tags,0x00080060,'ECG'),
    groups
  };
}

/* ---------- V.13: DICOM Key Object Selection (KO) ayrıştırıcı ---------- */
function parseKO(tags){
  const gv=(m,t,d='')=>{const e=m&&m.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]).trim():d;};
  const titleSq=tags.get(0x0040A043),tIt=titleSq&&titleSq.items&&titleSq.items[0];
  const title=(tIt&&gv(tIt,0x00080104,''))||gv(tags,0x0008103E,'Key Object Selection');
  const refs=[],notes=[];
  const seen=new Set();
  const addRef=(sop,ser,note='')=>{if(!sop||seen.has(sop))return;seen.add(sop);refs.push({sop,ser:ser||'',note});};
  const ev=tags.get(0x0040A375);
  if(ev&&ev.items)ev.items.forEach(st=>{
    const rs=st.get(0x00081115);
    if(rs&&rs.items)rs.items.forEach(si=>{
      const su=gv(si,0x0020000E,'');
      const ri=si.get(0x00081199)||si.get(0x00081140);
      if(ri&&ri.items)ri.items.forEach(ii=>addRef(gv(ii,0x00081155,''),su));
    });
  });
  const walk=sq=>{
    if(!sq||!sq.items)return;
    sq.items.forEach(it=>{
      const vt=gv(it,0x0040A040,'');
      if(vt==='TEXT'){const tx=gv(it,0x0040A160,'');if(tx)notes.push(tx);}
      if(vt==='IMAGE'){
        const ri=it.get(0x00081199);
        if(ri&&ri.items)ri.items.forEach(ii=>addRef(gv(ii,0x00081155,''),''));
      }
      walk(it.get(0x0040A730));
    });
  };
  walk(tags.get(0x0040A730));
  return {
    sopUid:gv(tags,0x00080018,''),
    title,
    desc:notes.join(' · ')||gv(tags,0x0008103E,''),
    patient:gv(tags,0x00100010,'').replace(/\^+/g,' ').trim(),
    date:gv(tags,0x00080023,gv(tags,0x00080020,'')),
    refs
  };
}
