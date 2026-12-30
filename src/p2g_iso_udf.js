/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.14.0.1 (p2g_iso_udf.js): Sıfır-RAM File.slice() Optik Disk & Sıkıştırılmış ISO Okuyucu
   Desteklenen kalıplar:
   - UDF 1.02 / 1.50 / 2.00 / 2.01 / 2.50 / 2.60 (Physical & Metadata Partition, FE/EFE, Inline/Short/Long/Ext AD, AED devam blokları, OSTA CS0 UTF-8/UTF-16BE)
   - ISO-9660 + Joliet (UTF-16BE) + RockRidge (NM uzun adlar, CL derin klasör, ZF zisofs şeffaf zlib sıkıştırması, Multi-Extent >4 GB dosyalar)
   - Ham CD sektör kalıpları (.bin / .img / .mdf 2352 bayt Mode 1 & Mode 2 XA) ve Nero (.nrg 300 KB lead-in)
   - Sıkıştırılmış ISO kalıpları: UltraISO (.isz, IsZ! XOR tablosu + Zlib/Raw/Zero/Bzip2), CISO (.cso), Gzip ISO (.iso.gz) ===== */

const DISC_NAME_RE=/\.(iso|udf|img|isz|cso|nrg|mdf)$/i;

async function dsDecompress(u8,fmt){
  const ds=new DecompressionStream(fmt);
  const s=new Blob([u8]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(s).arrayBuffer());
}
async function inflateAnyDeflate(u8){
  /* 0x78 ile başlıyorsa zlib sarmalayıcılı ('deflate'), değilse ham ('deflate-raw') dene; hata olursa diğerine düş */
  const looksZlib=u8.length>=2&&u8[0]===0x78&&(u8[1]===0x01||u8[1]===0x5E||u8[1]===0x9C||u8[1]===0xDA||((u8[0]<<8|u8[1])%31===0));
  try{return await dsDecompress(u8,looksZlib?'deflate':'deflate-raw');}
  catch(_){return await dsDecompress(u8,looksZlib?'deflate-raw':'deflate');}
}
function hasZisofsMagic(u8){
  return u8.length>=16&&u8[0]===0x37&&u8[1]===0xE4&&u8[2]===0x53&&u8[3]===0x96&&u8[4]===0xC9&&u8[5]===0xDB&&u8[6]===0xD6&&u8[7]===0x07;
}
async function unzisofsBuf(buf){
  const u8=buf instanceof Uint8Array?buf:new Uint8Array(buf);
  if(!hasZisofsMagic(u8))return u8.buffer.byteLength===u8.byteLength&&u8.byteOffset===0?u8.buffer:u8.slice().buffer;
  const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
  const uncompSize=dv.getUint32(8,true),hdrSize=(u8[12]||4)*4,blkShift=u8[13]||15;
  if(blkShift<10||blkShift>24||uncompSize>1536*1024*1024)throw new Error('Geçersiz zisofs başlığı');
  const blkSize=1<<blkShift,nBlocks=Math.ceil(uncompSize/blkSize);
  const out=new Uint8Array(uncompSize);
  for(let i=0;i<nBlocks;i++){
    const p0=dv.getUint32(hdrSize+i*4,true),p1=dv.getUint32(hdrSize+(i+1)*4,true);
    const expLen=Math.min(blkSize,uncompSize-i*blkSize);
    if(p1>p0&&p1<=u8.length){
      const dec=await inflateAnyDeflate(u8.subarray(p0,p1));
      out.set(dec.subarray(0,expLen),i*blkSize);
    }
  }
  return out.buffer;
}
async function bzip2ViaLibarchive(bzBytes,expectedLen){
  /* Tek dosyalık sahte TAR sarmalayıcısı (veya doğrudan ham filtre): libarchive archive_read_support_format_raw/all üzerinden bzip2 bloğu çöz */
  if(typeof laModule!=='function')throw new Error('Bzip2 çözücü kullanılamıyor');
  /* 512-bayt minimal ustar başlığı üretip sıkıştırmak yerine libarchive raw format ile doğrudan okut */
  const M=await laModule(),c=(n,r,a)=>M.cwrap(n,r,a);
  const nw=c('archive_read_new','number',[]),supFilt=c('archive_read_support_filter_all','number',['number']);
  const openMem=c('archive_read_open_memory','number',['number','number','number']),next=c('archive_read_next_entry','number',['number']);
  const rdata=c('archive_read_data','number',['number','number','number']),free=c('archive_read_free','number',['number']);
  /* archive_read_support_format_raw yoksa laEntries yedek yolu */
  const ptr=M._malloc(bzBytes.length||1);if(!ptr)throw new Error('Bellek yetersiz');
  M.HEAPU8.set(bzBytes,ptr);
  let a=0;
  try{
    if(M._archive_read_new_memory){
      const openAll=c('archive_read_new_memory','number',['number','number','string']);
      a=openAll(ptr,bzBytes.length,null);
      if(a){
        const e=next(a);
        if(e){
          const cap=Math.max(expectedLen||65536,65536),dst=M._malloc(cap);
          if(dst){
            let got=0;
            while(got<cap){const r=rdata(a,dst+got,cap-got);if(r<=0)break;got+=r;}
            const res=M.HEAPU8.slice(dst,dst+got);M._free(dst);return res;
          }
        }
      }
    }
  }finally{if(a)free(a);M._free(ptr);}
  void nw;void supFilt;void openMem;
  throw new Error('Bzip2 ISZ bloğu çözülemedi');
}

/* --- Rastgele erişimli sanal kaynak (File.slice veya ArrayBuffer + ISZ / CSO şeffaf blok açıcı) --- */
function makeRawSource(src){
  if(src instanceof Blob){
    return {
      size:src.size,
      read:async(off,len)=>{
        if(off>=src.size||len<=0)return new Uint8Array(0);
        const ab=await src.slice(off,Math.min(src.size,off+len)).arrayBuffer();
        return new Uint8Array(ab);
      }
    };
  }
  const u8=src instanceof Uint8Array?src:new Uint8Array(src);
  return {
    size:u8.byteLength,
    read:async(off,len)=>{
      if(off>=u8.byteLength||len<=0)return new Uint8Array(0);
      return u8.subarray(off,Math.min(u8.byteLength,off+len));
    }
  };
}

async function wrapCompressedDisc(raw){
  const h=await raw.read(0,64);
  if(h.length<24)return raw;
  const sig4=String.fromCharCode(h[0],h[1],h[2],h[3]);
  /* 1) Gzip sıkıştırmalı ISO (.iso.gz) */
  if(h[0]===0x1F&&h[1]===0x8B){
    if(raw.size>1400*1024*1024)throw new Error('Sıkıştırılmış .iso.gz 1,4 GB üstünde; önce klasöre çıkarın.');
    const all=await raw.read(0,raw.size);
    const dec=await dsDecompress(all,'gzip');
    return makeRawSource(dec);
  }
  /* 2) CISO (.cso) sıkıştırılmış ISO */
  if(sig4==='CISO'){
    const dv=new DataView(h.buffer,h.byteOffset,h.byteLength);
    const totalBytes=Number(dv.getBigUint64(8,true));
    const blockSize=dv.getUint32(16,true)||2048;
    const align=h[21]||0;
    const nBlocks=Math.ceil(totalBytes/blockSize);
    const idxBytes=await raw.read(24,(nBlocks+1)*4);
    const idv=new DataView(idxBytes.buffer,idxBytes.byteOffset,idxBytes.byteLength);
    const cache=new Map();
    const getBlock=async bi=>{
      if(cache.has(bi)){const v=cache.get(bi);cache.delete(bi);cache.set(bi,v);return v;}
      const e0=idv.getUint32(bi*4,true),e1=idv.getUint32((bi+1)*4,true);
      const plain=!!(e0&0x80000000);
      const o0=Number(BigInt(e0&0x7FFFFFFF)<<BigInt(align)),o1=Number(BigInt(e1&0x7FFFFFFF)<<BigInt(align));
      const chunk=await raw.read(o0,Math.max(0,o1-o0));
      const blk=plain?chunk:await inflateAnyDeflate(chunk);
      cache.set(bi,blk);if(cache.size>48)cache.delete(cache.keys().next().value);
      return blk;
    };
    return makeChunkedReader(totalBytes,blockSize,getBlock);
  }
  /* 3) UltraISO (.isz, "IsZ!") sıkıştırılmış ISO */
  if(sig4==='IsZ!'||sig4==='ISZ!'){
    const dv=new DataView(h.buffer,h.byteOffset,h.byteLength);
    const hdrSize=h[4]||64,secSize=dv.getUint16(10,true)||2048,totSecs=dv.getUint32(12,true);
    const encType=h[16];
    if(encType!==0)throw new Error('Parola korumalı (şifreli) ISZ dosyası açılamaz.');
    const nBlocks=dv.getUint32(25,true),blockSize=dv.getUint32(29,true)||65536;
    const ptrLen=h[33]||3,segNo=h[34];
    if(segNo>0)throw new Error('Çok parçalı (.isz/.is01) ISZ kalıbı; ana parçayı açın veya klasöre çıkarın.');
    const ptrOff=dv.getUint32(35,true),dataOff=dv.getUint32(43,true)||hdrSize;
    const totalBytes=totSecs>0?totSecs*secSize:nBlocks*blockSize;
    if(!ptrOff||!nBlocks){
      /* Tek parça sıkıştırılmamış ISZ */
      return {size:totalBytes,read:(off,len)=>raw.read(dataOff+off,len)};
    }
    const tblRaw=new Uint8Array(await raw.read(ptrOff,nBlocks*ptrLen));
    /* UltraISO ~'IsZ!' = [0xB6, 0x8C, 0xA5, 0xDE] XOR maskesi: maskeli ve maskesiz adaydan toplam dosya boyutuyla tutarlı olanı seç */
    const MASK=[0xB6,0x8C,0xA5,0xDE];
    const parsePtrs=useXor=>{
      const b=new Uint8Array(tblRaw.length);
      for(let i=0;i<tblRaw.length;i++)b[i]=useXor?(tblRaw[i]^MASK[i&3]):tblRaw[i];
      const shift=ptrLen*8-2,lenMask=(1<<shift)-1;
      const list=[];let fileCur=dataOff;
      for(let i=0;i<nBlocks;i++){
        let v=0;for(let k=0;k<ptrLen;k++)v|=(b[i*ptrLen+k]<<(8*k));
        v=v>>>0;
        const flag=v>>>shift,val=v&lenMask;
        if(flag===0){
          /* sıfır bloğu: val bayt (ya da sektör) sıfır, dosyada yer kaplamaz */
          list.push({flag:0,off:fileCur,len:0});
        }else{
          list.push({flag,off:fileCur,len:val});
          fileCur+=val;
        }
      }
      return {list,endOff:fileCur};
    };
    const cXor=parsePtrs(true),cPlain=parsePtrs(false);
    const chosen=Math.abs(cXor.endOff-raw.size)<=Math.abs(cPlain.endOff-raw.size)?cXor.list:cPlain.list;
    const cache=new Map();
    const getBlock=async bi=>{
      if(bi<0||bi>=chosen.length)return new Uint8Array(blockSize);
      if(cache.has(bi)){const v=cache.get(bi);cache.delete(bi);cache.set(bi,v);return v;}
      const info=chosen[bi];
      let blk;
      if(info.flag===0||info.len===0){
        blk=new Uint8Array(blockSize);
      }else{
        const chunk=await raw.read(info.off,info.len);
        if(info.flag===1){
          blk=chunk;
        }else if(info.flag===2){
          blk=await inflateAnyDeflate(chunk);
        }else{
          /* flag===3: Bzip2 ('IsZ' başlığı 'BZh' olarak düzeltilir) */
          const bz=new Uint8Array(chunk);
          if(bz.length>=3&&bz[0]===0x49&&bz[1]===0x73&&bz[2]===0x5A){bz[0]=0x42;bz[1]=0x5A;bz[2]=0x68;}
          blk=await bzip2ViaLibarchive(bz,blockSize);
        }
      }
      cache.set(bi,blk);if(cache.size>32)cache.delete(cache.keys().next().value);
      return blk;
    };
    return makeChunkedReader(totalBytes,blockSize,getBlock);
  }
  return raw;
}

function makeChunkedReader(totalBytes,blockSize,getBlock){
  return {
    size:totalBytes,
    read:async(off,len)=>{
      if(off>=totalBytes||len<=0)return new Uint8Array(0);
      const end=Math.min(totalBytes,off+len),out=new Uint8Array(end-off);
      let cur=off,dst=0;
      while(cur<end){
        const bi=Math.floor(cur/blockSize),inBlk=cur-bi*blockSize;
        const blk=await getBlock(bi);
        const take=Math.min(end-cur,blockSize-inBlk,Math.max(0,blk.length-inBlk));
        if(take>0)out.set(blk.subarray(inBlk,inBlk+take),dst);
        const adv=Math.min(end-cur,blockSize-inBlk);
        cur+=adv;dst+=adv;
      }
      return out;
    }
  };
}

/* --- Sektör geometrisi algılama (2048 ISO/UDF, 2352 ham CD .bin/.img, 307200 ofsetli .nrg) --- */
async function detectDiscGeometry(src){
  const checkSig=b=>{
    if(b.length<6)return false;
    const id=String.fromCharCode(b[1],b[2],b[3],b[4],b[5]);
    return id==='CD001'||id==='BEA01'||id==='NSR02'||id==='NSR03'||id==='BOOT2'||id==='CDW02';
  };
  const layouts=[
    {base:0,stride:2048,off:0},
    {base:0,stride:2352,off:16},
    {base:0,stride:2352,off:24},
    {base:307200,stride:2048,off:0}
  ];
  for(const L of layouts){
    const pos16=L.base+16*L.stride+L.off;
    if(pos16+16<=src.size){
      const b=await src.read(pos16,16);
      if(checkSig(b))return L;
    }
    /* Saf UDF'de VRS boş bırakılmışsa sektör 256'da AVDP Tag==2 kontrolü */
    const pos256=L.base+256*L.stride+L.off;
    if(pos256+16<=src.size){
      const a=await src.read(pos256,16);
      if(a.length>=16&&(a[0]|(a[1]<<8))===2&&udfTagChecksumOk(a))return L;
    }
  }
  return null;
}
function udfTagChecksumOk(b){
  if(b.length<16)return false;
  let s=0;for(let i=0;i<16;i++)if(i!==4)s=(s+b[i])&0xFF;
  return s===b[4];
}

function makeDiscSectorAccessor(src,geom){
  const totalSecs=Math.floor((src.size-geom.base)/geom.stride);
  const readSecs=async(lba,count)=>{
    if(count<=0||lba<0||lba>=totalSecs)return new Uint8Array(0);
    const n=Math.min(count,totalSecs-lba);
    if(geom.stride===2048&&geom.off===0){
      return await src.read(geom.base+lba*2048,n*2048);
    }
    const raw=await src.read(geom.base+lba*geom.stride,n*geom.stride);
    const out=new Uint8Array(n*2048);
    for(let i=0;i<n;i++){
      const s0=i*geom.stride+geom.off;
      if(s0+2048<=raw.length)out.set(raw.subarray(s0,s0+2048),i*2048);
    }
    return out;
  };
  const readSpan=async(sec,byteLen)=>{
    if(byteLen<=0)return new Uint8Array(0);
    if(geom.stride===2048&&geom.off===0){
      return await src.read(geom.base+sec*2048,byteLen);
    }
    const nSec=Math.ceil(byteLen/2048);
    const full=await readSecs(sec,nSec);
    return full.subarray(0,Math.min(byteLen,full.length));
  };
  return {totalSecs,readSecs,readSpan,src,geom};
}

/* =========================================================================
   1) OSTA UDF (1.02 / 1.50 / 2.01 / 2.50 / 2.60) DİZİN VE DOSYA AĞACI OKUYUCU
   ========================================================================= */
function decodeOstaCS0(bytes){
  if(!bytes||!bytes.length)return '';
  const comp=bytes[0];
  if(comp===8){
    let s='';for(let i=1;i<bytes.length;i++)if(bytes[i])s+=String.fromCharCode(bytes[i]);
    try{return decodeURIComponent(escape(s));}catch(_){return s;}
  }
  if(comp===16){
    let s='';
    for(let i=1;i+1<bytes.length;i+=2){
      const ch=(bytes[i]<<8)|bytes[i+1];
      if(ch)s+=String.fromCharCode(ch);
    }
    return s;
  }
  return new TextDecoder('utf-8',{fatal:false}).decode(bytes).replace(/\0/g,'');
}

async function readUdfTree(disc){
  /* AVDP (Tag 2) bul: sektör 256, son sektör veya N-257 */
  let avdp=null;
  for(const cand of [256,disc.totalSecs-1,disc.totalSecs-257,512]){
    if(cand<16||cand>=disc.totalSecs)continue;
    const b=await disc.readSecs(cand,1);
    if(b.length>=32&&(b[0]|(b[1]<<8))===2&&udfTagChecksumOk(b)){avdp=b;break;}
  }
  if(!avdp)return [];
  const adv=new DataView(avdp.buffer,avdp.byteOffset,avdp.byteLength);
  const vdsList=[
    {len:adv.getUint32(16,true),loc:adv.getUint32(20,true)},
    {len:adv.getUint32(24,true),loc:adv.getUint32(28,true)}
  ];
  const partitions=new Map();
  let lbSize=2048,fsdLba=0,fsdPartRef=0,hasLvd=false,partMaps=[];
  for(const seq of vdsList){
    if(!seq.loc||!seq.len)continue;
    const nSec=Math.min(64,Math.ceil(seq.len/2048));
    const vbuf=await disc.readSecs(seq.loc,nSec);
    for(let i=0;i*2048+512<=vbuf.length;i++){
      const b=vbuf.subarray(i*2048,(i+1)*2048);
      const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
      const tag=dv.getUint16(0,true);
      if(tag===8)break;/* Terminating Descriptor */
      if(tag===5){
        const pnum=dv.getUint16(22,true),pstart=dv.getUint32(188,true),plen=dv.getUint32(192,true);
        partitions.set(pnum,{start:pstart,len:plen});
      }else if(tag===6){
        lbSize=dv.getUint32(212,true)||2048;
        fsdLba=dv.getUint32(252,true);
        fsdPartRef=dv.getUint16(256,true);
        const mapLen=dv.getUint32(264,true),nMaps=dv.getUint32(268,true);
        partMaps=[];let p=440;
        for(let m=0;m<nMaps&&p+2<=440+mapLen&&p+2<=b.length;m++){
          const mt=b[p],ml=b[p+1]||6;
          if(mt===1&&p+6<=b.length){
            partMaps.push({kind:'phys',partNum:dv.getUint16(p+4,true)});
          }else if(mt===2&&p+44<=b.length){
            let idStr='';for(let k=5;k<28;k++)if(b[p+k])idStr+=String.fromCharCode(b[p+k]);
            const pnum=dv.getUint16(p+38,true);
            if(/Metadata/i.test(idStr)){
              partMaps.push({kind:'meta',partNum:pnum,metaFileLoc:dv.getUint32(p+40,true),metaMirrorLoc:dv.getUint32(p+44,true)});
            }else{
              partMaps.push({kind:'phys',partNum:pnum});
            }
          }
          p+=ml;
        }
        hasLvd=true;
      }
    }
    if(hasLvd&&partitions.size)break;
  }
  if(!hasLvd||!partitions.size)return [];
  const secPerLb=Math.max(1,Math.round(lbSize/2048));
  const firstPart=[...partitions.values()][0];
  let metaExtents=null;

  const physSec=(partNum,lba)=>{
    const pt=partitions.get(partNum)||firstPart;
    return (pt.start+lba)*secPerLb;
  };
  const resolveRefToSec=(partRef,lba)=>{
    const pm=partMaps[partRef];
    if(!pm)return physSec(partRef,lba);
    if(pm.kind==='phys')return physSec(pm.partNum,lba);
    if(pm.kind==='meta'&&metaExtents){
      let rem=lba*lbSize;
      for(const ex of metaExtents){
        if(rem<ex.len)return ex.sec+Math.floor(rem/2048);
        rem-=ex.len;
      }
    }
    return physSec(pm.partNum,lba);
  };

  async function parseFeAt(sec,selfPartRef){
    const b=await disc.readSecs(sec,secPerLb);
    if(b.length<176)return null;
    const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
    const tag=dv.getUint16(0,true);
    if(tag!==261&&tag!==266)return null;
    const fileType=b[27],adType=dv.getUint16(34,true)&7;
    const infoLen=Number(dv.getBigUint64(56,true));
    const hdrEnd=tag===266?216:176;
    const lEA=dv.getUint32(hdrEnd-8,true),lAD=dv.getUint32(hdrEnd-4,true);
    const adStart=hdrEnd+lEA;
    if(adStart>b.length)return null;
    if(adType===3){
      const inline=b.slice(adStart,Math.min(b.length,adStart+Math.min(infoLen,lAD)));
      return {fileType,infoLen,inline,extents:null};
    }
    const extents=[];
    const collectAds=async(buf,off0,byteLen,curPartRef,depth)=>{
      if(depth>16)return;
      const d2=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);
      const step=adType===0?8:adType===1?16:20;
      const end=Math.min(buf.length,off0+byteLen);
      for(let q=off0;q+step<=end;q+=step){
        const rawLen=d2.getUint32(q,true);
        if(rawLen===0)break;
        const et=rawLen>>>30,elen=rawLen&0x3FFFFFFF;
        let lba=0,pRef=curPartRef;
        if(adType===0){lba=d2.getUint32(q+4,true);}
        else if(adType===1){lba=d2.getUint32(q+4,true);pRef=d2.getUint16(q+8,true);}
        else{lba=d2.getUint32(q+12,true);pRef=d2.getUint16(q+16,true);}
        if(et===3){
          /* Allocation Extent Descriptor (Tag 258): devam eden extent listesi */
          const nextSec=resolveRefToSec(pRef,lba);
          const aed=await disc.readSecs(nextSec,secPerLb);
          if(aed.length>=24&&(aed[0]|(aed[1]<<8))===258){
            const aedDv=new DataView(aed.buffer,aed.byteOffset,aed.byteLength);
            const nextLen=aedDv.getUint32(20,true);
            await collectAds(aed,24,nextLen,pRef,depth+1);
          }
          break;
        }
        if(elen>0)extents.push({sec:et===0?resolveRefToSec(pRef,lba):-1,len:elen});
      }
    };
    await collectAds(b,adStart,lAD,selfPartRef,0);
    return {fileType,infoLen,inline:null,extents};
  }

  /* UDF 2.50 Metadata Partition varsa önce Metadata File FE/EFE'sini çöz */
  for(const pm of partMaps){
    if(pm&&pm.kind==='meta'){
      let mf=await parseFeAt(physSec(pm.partNum,pm.metaFileLoc),0);
      if(!mf&&pm.metaMirrorLoc)mf=await parseFeAt(physSec(pm.partNum,pm.metaMirrorLoc),0);
      if(mf&&mf.extents&&mf.extents.length)metaExtents=mf.extents;
    }
  }

  const readFeBytes=async(fe,maxCap)=>{
    if(fe.inline)return fe.inline;
    const total=Math.min(fe.infoLen,maxCap!=null?maxCap:fe.infoLen);
    const out=new Uint8Array(total);
    let pos=0;
    for(const ex of (fe.extents||[])){
      if(pos>=total)break;
      const take=Math.min(ex.len,total-pos);
      if(ex.sec>=0){
        const chunk=await disc.readSpan(ex.sec,take);
        out.set(chunk.subarray(0,take),pos);
      }
      pos+=take;
    }
    return out;
  };

  /* FSD (Tag 256) -> Root Directory ICB */
  const fsdSec=resolveRefToSec(fsdPartRef,fsdLba);
  const fsd=await disc.readSecs(fsdSec,secPerLb);
  if(fsd.length<416||(fsd[0]|(fsd[1]<<8))!==256)return [];
  const fsdDv=new DataView(fsd.buffer,fsd.byteOffset,fsd.byteLength);
  const rootLba=fsdDv.getUint32(404,true),rootPart=fsdDv.getUint16(408,true);

  const entries=[],visited=new Set();
  const walkDir=async(partRef,lba,prefix,depth)=>{
    if(depth>24||entries.length>80000)return;
    const key=partRef+':'+lba;if(visited.has(key))return;visited.add(key);
    const fe=await parseFeAt(resolveRefToSec(partRef,lba),partRef);
    if(!fe||fe.fileType!==4)return;
    const dirBytes=await readFeBytes(fe,16*1024*1024);
    const ddv=new DataView(dirBytes.buffer,dirBytes.byteOffset,dirBytes.byteLength);
    let p=0;
    while(p+38<=dirBytes.length){
      const tag=ddv.getUint16(p,true);
      if(tag!==257){
        /* sektör hizalamasında boşluk kalmışsa sonraki 2048 sınırına ilerle */
        const nxt=((p>>11)+1)<<11;
        if(nxt<=p||nxt>=dirBytes.length)break;
        p=nxt;continue;
      }
      const chars=dirBytes[p+18],lFI=dirBytes[p+19];
      const cLba=ddv.getUint32(p+24,true),cPart=ddv.getUint16(p+28,true);
      const lIU=ddv.getUint16(p+36,true);
      const recLen=(38+lIU+lFI+3)&~3;
      if(recLen<38)break;
      const fiStart=p+38+lIU;
      p+=recLen;
      if((chars&4)||(chars&8)||lFI===0||fiStart+lFI>dirBytes.length)continue;
      const name=decodeOstaCS0(dirBytes.subarray(fiStart,fiStart+lFI)).trim();
      if(!name||name==='.'||name==='..')continue;
      const rel=prefix?prefix+'/'+name:name;
      if(chars&2){
        if(typeof SKIP_DIR!=='undefined'&&SKIP_DIR.test(name))continue;
        await walkDir(cPart,cLba,rel,depth+1);
      }else{
        const cfe=await parseFeAt(resolveRefToSec(cPart,cLba),cPart);
        if(!cfe||cfe.infoLen<=0)continue;
        entries.push({
          name,rel,size:cfe.infoLen,
          read:async()=>{
            const b=await readFeBytes(cfe);
            return hasZisofsMagic(b)?await unzisofsBuf(b):b.buffer;
          }
        });
      }
    }
  };
  await walkDir(rootPart,rootLba,'',0);
  return entries;
}

/* =========================================================================
   2) ISO-9660 + JOLIET (UTF-16BE) + ROCKRIDGE (NM / CL / ZF zisofs) OKUYUCU
   ========================================================================= */
function stripIsoVer(nm){
  return nm.replace(/;\d+$/,'').replace(/\.$/,'');
}
function decodeIsoName(bytes,isJoliet){
  if(isJoliet){
    let s='';
    for(let i=0;i+1<bytes.length;i+=2){
      const ch=(bytes[i]<<8)|bytes[i+1];
      if(ch)s+=String.fromCharCode(ch);
    }
    return stripIsoVer(s);
  }
  return stripIsoVer(new TextDecoder('utf-8',{fatal:false}).decode(bytes));
}

async function readIso9660Volume(disc,rootLba,rootLen,isJoliet){
  const entries=[],visited=new Set();
  const walkDir=async(dirLba,dirLen,prefix,depth)=>{
    if(depth>24||dirLen<=0||entries.length>80000)return;
    if(visited.has(dirLba))return;visited.add(dirLba);
    const dir=await disc.readSpan(dirLba,Math.min(dirLen,16*1024*1024));
    const dv=new DataView(dir.buffer,dir.byteOffset,dir.byteLength);
    let p=0,multi=null;
    while(p<dir.length){
      const recLen=dir[p];
      if(recLen===0){
        const nxt=((p>>11)+1)<<11;
        if(nxt<=p||nxt>=dir.length)break;
        p=nxt;continue;
      }
      if(recLen<34||p+recLen>dir.length)break;
      const extLba0=dv.getUint32(p+2,true),dataLen=dv.getUint32(p+10,true);
      const flags=dir[p+25],nameLen=dir[p+32];
      const nameBytes=dir.subarray(p+33,p+33+nameLen);
      const isSelf=nameLen===1&&nameBytes[0]===0;
      const isParent=nameLen===1&&nameBytes[0]===1;
      let extLba=extLba0,rrName='',isZf=false,isRelocPlaceholder=false;
      /* RockRidge System Use Area (SUA) taraması */
      let sua=p+33+nameLen+((nameLen&1)?0:1);
      const end=p+recLen;
      while(!isJoliet&&sua+4<=end){
        const c0=dir[sua],c1=dir[sua+1],elen=dir[sua+2];
        if(elen<4||sua+elen>end)break;
        if(c0===78&&c1===77&&elen>5){/* 'NM' */
          const nmFlags=dir[sua+4];
          if(!(nmFlags&6))rrName+=new TextDecoder('utf-8',{fatal:false}).decode(dir.subarray(sua+5,sua+elen));
        }else if(c0===90&&c1===70){/* 'ZF' zisofs */
          isZf=true;
        }else if(c0===67&&c1===76&&elen>=12){/* 'CL' Child Link */
          extLba=dv.getUint32(sua+4,true);
        }else if(c0===82&&c1===69){/* 'RE' Relocated entry (CL üzerinden zaten ziyaret edilir) */
          isRelocPlaceholder=true;
        }
        sua+=elen;
      }
      p+=recLen;
      if(isSelf||isParent||isRelocPlaceholder)continue;
      const name=(rrName?stripIsoVer(rrName):decodeIsoName(nameBytes,isJoliet)).trim();
      if(!name)continue;
      const isDir=!!(flags&2)&&extLba===extLba0?!!(flags&2):true;
      const rel=prefix?prefix+'/'+name:name;
      if((flags&2)||extLba!==extLba0){
        if(typeof SKIP_DIR!=='undefined'&&SKIP_DIR.test(name))continue;
        let subLen=dataLen;
        if(extLba!==extLba0||subLen<=0){
          const sb=await disc.readSecs(extLba,1);
          if(sb.length>=34&&sb[0]>=34)subLen=new DataView(sb.buffer,sb.byteOffset,34).getUint32(10,true)||2048;
          else subLen=2048;
        }
        await walkDir(extLba,subLen,rel,depth+1);
      }else{
        /* Multi-Extent (>4 GB dosya parçaları bit 7 = 0x80) */
        if(flags&0x80){
          if(!multi||multi.rel!==rel)multi={name,rel,isZf,parts:[]};
          if(dataLen>0)multi.parts.push({sec:extLba,len:dataLen});
          continue;
        }
        if(multi&&multi.rel===rel){
          if(dataLen>0)multi.parts.push({sec:extLba,len:dataLen});
          const parts=multi.parts,tot=parts.reduce((a,x)=>a+x.len,0),zf=multi.isZf||isZf;
          multi=null;
          if(tot>0)entries.push({name,rel,size:tot,read:async()=>{
            const out=new Uint8Array(tot);let o=0;
            for(const pt of parts){const ch=await disc.readSpan(pt.sec,pt.len);out.set(ch.subarray(0,pt.len),o);o+=pt.len;}
            return (zf||hasZisofsMagic(out))?await unzisofsBuf(out):out.buffer;
          }});
          continue;
        }
        multi=null;
        if(dataLen<=0)continue;
        const zf=isZf;
        entries.push({
          name,rel,size:dataLen,
          read:async()=>{
            const b=await disc.readSpan(extLba,dataLen);
            if(zf||hasZisofsMagic(b))return await unzisofsBuf(b);
            return b.buffer.byteLength===b.byteLength&&b.byteOffset===0?b.buffer:b.slice().buffer;
          }
        });
      }
    }
  };
  await walkDir(rootLba,rootLen,'',0);
  return entries;
}

async function readIso9660Tree(disc){
  let pvd=null,joliet=null;
  for(let s=16;s<48&&s<disc.totalSecs;s++){
    const b=await disc.readSecs(s,1);
    if(b.length<200)break;
    const id=String.fromCharCode(b[1],b[2],b[3],b[4],b[5]);
    if(id!=='CD001'){if(pvd||joliet)break;continue;}
    const t=b[0];
    if(t===255)break;
    const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
    const rLba=dv.getUint32(158,true),rLen=dv.getUint32(166,true);
    if(t===1&&!pvd)pvd={rLba,rLen};
    else if(t===2&&b[88]===0x25&&b[89]===0x2F&&(b[90]===0x40||b[90]===0x43||b[90]===0x45))joliet={rLba,rLen};
  }
  let jList=[],pList=[];
  if(joliet){try{jList=await readIso9660Volume(disc,joliet.rLba,joliet.rLen,true);}catch(_){}}
  if(pvd){try{pList=await readIso9660Volume(disc,pvd.rLba,pvd.rLen,false);}catch(_){}}
  /* PVD RockRidge zisofs içeriyorsa veya Joliet'ten daha fazla dosya barındırıyorsa PVD'yi seç, aksi halde Unicode Joliet */
  return pList.length>jList.length?pList:(jList.length?jList:pList);
}

/* --- Ana Giriş Noktası: Dosya/Tampon optik disk kalıbı mı yokla ve sıfır-RAM giriş listesini döndür --- */
async function probeAndReadDiscImage(fileOrBuf,fileName){
  const raw=makeRawSource(fileOrBuf);
  if(raw.size<34816&&!DISC_NAME_RE.test(fileName||''))return null;
  /* Hızlı ön kontrol: uzantısı disk uzantısı değilse sektör 16 veya 0'daki imzaya bak (gereksiz taramayı önle) */
  if(!DISC_NAME_RE.test(fileName||'')&&!/\.iso\.gz$/i.test(fileName||'')){
    const h0=await raw.read(0,8);
    const s0=h0.length>=4?String.fromCharCode(h0[0],h0[1],h0[2],h0[3]):'';
    if(s0!=='IsZ!'&&s0!=='ISZ!'&&s0!=='CISO'){
      const g0=await detectDiscGeometry(raw);
      if(!g0)return null;
    }
  }
  const src=await wrapCompressedDisc(raw);
  const geom=await detectDiscGeometry(src);
  if(!geom)return null;
  const disc=makeDiscSectorAccessor(src,geom);
  let udfList=[],isoList=[];
  try{udfList=await readUdfTree(disc);}catch(_){}
  try{isoList=await readIso9660Tree(disc);}catch(_){}
  /* UDF-Bridge disklerde ISO9660 yalnız tek bir README.TXT içerir, gerçek DICOM dosyaları UDF ağacındadır */
  const best=udfList.length>=isoList.length&&udfList.length>0?udfList:isoList;
  return best.length?best:null;
}
