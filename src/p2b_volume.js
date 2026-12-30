/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- Hacim oluşturma ---------- */
let volCounter=0;
function buildVolume(entries){
  const m0=entries[0].m,ny=m0.info.rows,nx=m0.info.cols,color=!!m0.info.color,stride=color?3:1;
  const iop=m0.iop||[1,0,0,0,1,0],r=iop.slice(0,3),cc=iop.slice(3,6);
  const nrm=[r[1]*cc[2]-r[2]*cc[1],r[2]*cc[0]-r[0]*cc[2],r[0]*cc[1]-r[1]*cc[0]];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const hasPos=entries.every(e=>e.m.ipp);
  entries.forEach(e=>{e.pos=hasPos?dot(e.m.ipp,nrm)+(e.m.gfov?e.m.gfov[e.fi]:e.fi*e.m.thick):(e.m.inst||0)*1000+e.fi;});
  entries.sort((a,b)=>a.pos-b.pos);
  const list=entries;
  const nz=list.length;let sz=m0.thick||1,uniform=true;
  if(hasPos&&nz>1){
    const d=[];for(let i=1;i<nz;i++)d.push(list[i].pos-list[i-1].pos);
    const pos=d.filter(x=>Math.abs(x)>1e-3).sort((a,b)=>a-b);
    if(pos.length){sz=pos[pos.length>>1];uniform=d.every(x=>Math.abs(x-sz)<=0.1*Math.abs(sz));}else uniform=false;
  }
  const nxy=nx*ny;let data,slope=m0.slope,icpt=m0.icpt;
  const needQ=!color&&list.some(e=>e.data instanceof Float32Array||e.m.slope!==m0.slope||e.m.icpt!==m0.icpt);
  if(needQ){
    /* kesit başına farklı rescale (PET gibi): fiziksel değere çevirip 16 bite nicemle */
    let lo=Infinity,hi=-Infinity;
    for(const e of list){
      let a=Infinity,b=-Infinity;const d=e.data;
      for(let i=0;i<d.length;i++){const v=d[i];if(v<a)a=v;if(v>b)b=v;}
      const A=a*e.m.slope+e.m.icpt,B=b*e.m.slope+e.m.icpt;lo=Math.min(lo,A,B);hi=Math.max(hi,A,B);
    }
    const rng=hi-lo||1;slope=rng/65535;icpt=lo;data=new Uint16Array(nxy*nz);
    list.forEach((e,k)=>{const d=e.data,s=e.m.slope,o=e.m.icpt,b=k*nxy;for(let i=0;i<nxy;i++)data[b+i]=Math.round(((d[i]*s+o)-lo)/rng*65535);});
  }else{
    /* Katman 1: Yedekli Zero-Copy tek dosya çok-kareli hacim (0 kopya, 3x düşük RAM) */
    let zeroOk=false;
    try{
      if(!color&&m0.rawVol&&m0.rawVol.length===nxy*nz&&list.every((e,k)=>e.m===m0&&e.fi===k)){
        data=m0.rawVol;zeroOk=true;
      }
    }catch(_){zeroOk=false;}
    if(!zeroOk){
      data=new (list[0].data.constructor)(nxy*stride*nz);
      list.forEach((e,k)=>data.set(e.data,k*nxy*stride));
    }
  }
  /* Dev hacimlerde (>4M piksel) yedekli hızlı örneklemeli min/max ve histogram */
  const hStep=data.length>4000000?Math.max(1,Math.min(8,Math.floor(data.length/2000000))):1;
  let mn=Infinity,mx=-Infinity;
  for(let i=0;i<data.length;i+=hStep){const v=data[i];if(v<mn)mn=v;if(v>mx)mx=v;}
  if(!Number.isFinite(mn)){mn=0;mx=1;}
  let hist=null,histTotal=0;
  if(!color){
    try{
      hist=new Uint32Array(mx-mn+1);
      for(let i=0;i<data.length;i+=hStep){
        const idx=data[i]-mn;
        if(idx>=0&&idx<hist.length){hist[idx]++;histTotal++;}
      }
    }catch(_){
      mn=Infinity;mx=-Infinity;for(let i=0;i<data.length;i++){const v=data[i];if(v<mn)mn=v;if(v>mx)mx=v;}
      hist=new Uint32Array(mx-mn+1);histTotal=data.length;
      for(let i=0;i<data.length;i++)hist[data[i]-mn]++;
    }
  }
  /* PET: Bq/ml -> SUVbw (çarpan tüm kesitlerde aynıysa) */
  let units=m0.units;
  const sf=m0.suv&&m0.suv.f&&list.every(e=>e.m.suv&&e.m.suv.f&&Math.abs(e.m.suv.f-m0.suv.f)<=1e-6*m0.suv.f)?m0.suv.f:null;
  const suvPerKg=!sf&&m0.suv&&m0.suv.perKg?m0.suv.perKg:null;
  if(sf&&sf!==1){slope*=sf;icpt*=sf;}
  if(sf)units='SUVbw';
  const hA=mn*slope+icpt,hB=mx*slope+icpt;
  const e0=list[0],O0=hasPos?e0.m.ipp.map((x,i)=>x+nrm[i]*(e0.pos-dot(e0.m.ipp,nrm))):[0,0,0];
  return {id:++volCounter,nx,ny,nz,sx:m0.ps[1],sy:m0.ps[0],sz:Math.abs(sz)||1,data,color,stride,min:mn,max:mx,slope,icpt,hist,histTotal:histTotal||(nx*ny*nz),
    psKnown:m0.psKnown,hmin:Math.min(hA,hB),hmax:Math.max(hA,hB),mono1:m0.info.photo==='MONOCHROME1',wc:sf&&m0.wc!=null?m0.wc*sf:m0.wc,ww:sf&&m0.ww!=null?m0.ww*sf:m0.ww,uniform,mod:m0.mod,units,suv:!!sf,suvF:sf||1,suvPerKg,forUid:m0.forUid,
    geom:{O:O0,r,c:cc,n:nrm,hasPos},
    overlays:list.some(e=>e.m.overlays&&e.m.overlays.length)?list.map(e=>e.m.overlays||null):null,
    std:Math.abs(r[0]-1)<.05&&Math.abs(cc[1]-1)<.05&&nrm[2]>.95,sliceTags:list.map(e=>e.m.tags),lut:null,lutKey:''};
}
function ensureVol(s){if(!s.vol){s.vol=buildVolume(s.entries);s.entries=null;}return s.vol;}

/* yüzde dilimi (histogramdan), fiziksel değer döndürür */
function pct(vol,p){
  if(!vol.hist)return vol.hmin;
  const target=(vol.histTotal||vol.nx*vol.ny*vol.nz)*p/100;let acc=0;
  for(let i=0;i<vol.hist.length;i++){acc+=vol.hist[i];if(acc>=target)return (i+vol.min)*vol.slope+vol.icpt;}
  return vol.hmax;
}

/* ---------- Füzyon: taban voksel dizini -> bindirme voksel dizini (3x4 matris) ---------- */
function makeOverlayMap(B,O,off){
  off=off||[0,0,0];
  const gb=B.geom,go=O.geom;
  if(gb.hasPos&&go.hasPos){
    /* iki BT arasında rijit füzyon yapıldıysa (S.regT): taban hasta koordinatı → kaplama hasta koordinatı */
    const RM=typeof regGet==='function'?regGet(B.forUid,O.forUid):null;
    const L=v=>RM?[RM[0]*v[0]+RM[1]*v[1]+RM[2]*v[2],RM[4]*v[0]+RM[5]*v[1]+RM[6]*v[2],RM[8]*v[0]+RM[9]*v[1]+RM[10]*v[2]]:v;
    const OB=RM?m4ap(RM,gb.O):gb.O;
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],d0=[OB[0]-go.O[0]-off[0],OB[1]-go.O[1]-off[1],OB[2]-go.O[2]-off[2]];
    const vi=L(gb.r.map(x=>x*B.sx)),vj=L(gb.c.map(x=>x*B.sy)),vk=L(gb.n.map(x=>x*B.sz));
    return [[go.r,O.sx],[go.c,O.sy],[go.n,O.sz]].map(([a,sp])=>[dot(vi,a)/sp,dot(vj,a)/sp,dot(vk,a)/sp,dot(d0,a)/sp]);
  }
  const f=(no,nb)=>nb>1?(no-1)/(nb-1):0;
  return [[f(O.nx,B.nx),0,0,0],[0,f(O.ny,B.ny),0,0],[0,0,f(O.nz,B.nz),0]];
}
function sampleVol(O,x,y,z){
  const {nx,ny,nz,data}=O;
  if(x<-0.5||y<-0.5||z<-0.5||x>nx-0.5||y>ny-0.5||z>nz-0.5)return NaN;
  x=x<0?0:x>nx-1?nx-1:x;y=y<0?0:y>ny-1?ny-1:y;z=z<0?0:z>nz-1?nz-1:z;
  const x0=x|0,y0=y|0,z0=z|0,x1=x0+1<nx?x0+1:x0,y1=y0+1<ny?y0+1:y0,z1=z0+1<nz?z0+1:z0,fx=x-x0,fy=y-y0,fz=z-z0,nxy=nx*ny;
  const a=z0*nxy,b=z1*nxy;
  const c00=data[a+y0*nx+x0]*(1-fx)+data[a+y0*nx+x1]*fx,c10=data[a+y1*nx+x0]*(1-fx)+data[a+y1*nx+x1]*fx;
  const d00=data[b+y0*nx+x0]*(1-fx)+data[b+y0*nx+x1]*fx,d10=data[b+y1*nx+x0]*(1-fx)+data[b+y1*nx+x1]*fx;
  return (c00*(1-fy)+c10*fy)*(1-fz)+(d00*(1-fy)+d10*fy)*fz;
}

/* ---------- Renk haritaları ve VOI LUT kontrast eğrileri ---------- */
function mkCmap(stops,stepped){
  const o=new Uint32Array(256);
  const st=stops.slice().sort((a,b)=>a[0]-b[0]);
  if(stepped&&st.length>=2){
    const n=st.length;
    for(let i=0;i<256;i++){
      const c=st[Math.min(n-1,Math.floor(i/256*n))][1];
      o[i]=0xFF000000|(c[2]<<16)|(c[1]<<8)|c[0];
    }
    return o;
  }
  for(let i=0;i<256;i++){
    const t=i/255;let k=0;while(k<st.length-2&&t>st[k+1][0])k++;
    const [t0,a]=st[k],[t1,b]=st[k+1],f=t1>t0?Math.min(1,Math.max(0,(t-t0)/(t1-t0))):0;
    const c=a.map((v,j)=>Math.round(v+(b[j]-v)*f));
    o[i]=0xFF000000|(c[2]<<16)|(c[1]<<8)|c[0];
  }
  return o;
}
const CMAP_STOPS={
  gray:[[0,[0,0,0]],[1,[255,255,255]]],
  igray:[[0,[255,255,255]],[1,[0,0,0]]],
  bone:[[0,[0,0,0]],[.375,[84,84,116]],[.75,[166,198,198]],[1,[255,255,255]]],
  gold:[[0,[0,0,0]],[.25,[72,38,8]],[.55,[188,118,22]],[.82,[248,204,88]],[1,[255,252,232]]],
  cyan:[[0,[0,0,0]],[.28,[12,48,96]],[.6,[32,154,204]],[.85,[148,232,250]],[1,[255,255,255]]],
  sepia:[[0,[0,0,0]],[.35,[86,58,36]],[.7,[186,148,108]],[1,[252,242,226]]],
  turbo:[[0,[48,18,59]],[.125,[65,69,171]],[.25,[42,155,235]],[.375,[31,218,175]],[.5,[121,252,102]],[.625,[221,234,53]],[.75,[253,166,47]],[.875,[229,76,12]],[1,[122,4,3]]],
  inferno:[[0,[0,0,4]],[.14,[27,12,65]],[.28,[74,12,107]],[.43,[120,28,109]],[.57,[165,44,96]],[.71,[207,68,70]],[.86,[247,130,18]],[1,[252,255,164]]],
  magma:[[0,[0,0,4]],[.14,[24,15,61]],[.28,[69,16,119]],[.43,[114,31,129]],[.57,[159,47,127]],[.71,[205,64,113]],[.86,[241,96,93]],[.93,[253,154,106]],[1,[252,253,191]]],
  plasma:[[0,[13,8,135]],[.16,[84,2,163]],[.33,[139,10,165]],[.5,[185,50,137]],[.66,[219,92,104]],[.83,[244,136,73]],[.92,[254,188,43]],[1,[240,249,33]]],
  viridis:[[0,[68,1,84]],[.25,[59,82,139]],[.5,[33,145,140]],[.75,[94,201,98]],[1,[253,231,37]]],
  cividis:[[0,[0,32,77]],[.2,[42,64,108]],[.4,[87,92,109]],[.6,[124,123,120]],[.8,[178,166,111]],[1,[253,234,69]]],
  hotiron:[[0,[0,0,0]],[.25,[128,0,0]],[.5,[255,0,0]],[.68,[255,128,0]],[.85,[255,230,0]],[1,[255,255,255]]],
  pet20:[[0,[0,0,0]],[.05,[48,0,64]],[.1,[72,0,128]],[.15,[0,0,160]],[.2,[0,48,220]],[.25,[0,120,255]],[.3,[0,180,220]],[.35,[0,210,160]],[.4,[0,190,80]],[.45,[0,160,0]],[.5,[96,200,0]],[.55,[180,225,0]],[.6,[245,245,0]],[.65,[255,205,0]],[.7,[255,160,0]],[.75,[255,110,0]],[.8,[255,55,0]],[.85,[225,0,0]],[.92,[255,120,160]],[1,[255,255,255]]],
  ge:[[0,[0,0,0]],[.1,[0,0,90]],[.22,[0,90,210]],[.36,[0,190,190]],[.5,[30,210,70]],[.65,[240,235,0]],[.8,[255,135,0]],[.92,[235,20,20]],[1,[255,255,255]]],
  fire:[[0,[0,0,0]],[.2,[60,0,110]],[.45,[200,30,60]],[.7,[255,150,0]],[.9,[255,240,80]],[1,[255,255,255]]],
  hot:[[0,[0,0,0]],[.4,[230,0,0]],[.8,[255,220,0]],[1,[255,255,255]]],
  nih:[[0,[0,0,0]],[.12,[0,0,128]],[.25,[0,0,255]],[.4,[0,180,255]],[.55,[0,215,60]],[.72,[255,245,0]],[.88,[255,60,0]],[1,[255,255,255]]],
  perfusion:[[0,[0,0,0]],[.15,[16,24,120]],[.35,[0,128,220]],[.55,[20,205,110]],[.75,[250,230,20]],[.9,[240,55,16]],[1,[255,220,220]]],
  jet:[[0,[0,0,128]],[.125,[0,0,255]],[.375,[0,255,255]],[.625,[255,255,0]],[.875,[255,0,0]],[1,[128,0,0]]],
  rainbow:[[0,[75,0,130]],[.2,[0,0,255]],[.4,[0,200,0]],[.6,[255,255,0]],[.8,[255,128,0]],[1,[255,0,0]]],
  coolwarm:[[0,[59,76,192]],[.5,[221,221,221]],[1,[180,4,38]]]
};
const CMAP_GROUPS=[
  ['Monokrom & Netlik',[['gray','Gri'],['igray','Ters gri'],['bone','Kemik'],['gold','Altın (CBCT/BT)'],['cyan','Buz (MR/CBCT)'],['sepia','Sepya (Göz dostu)']]],
  ['Algısal Düzgün (En Net)',[['turbo','Turbo (Net spektrum)'],['inferno','Inferno (PET net)'],['magma','Magma (MR/PET)'],['plasma','Plasma'],['viridis','Viridis'],['cividis','Cividis (Renk körü dostu)']]],
  ['DICOM & Klinik PET / Akım',[['hotiron','Hot Iron (DICOM PET)'],['pet20','PET 20-Adım (DICOM)'],['ge','GE Color (PET-BT)'],['fire','Ateş (PET)'],['hot','Sıcak'],['nih','NIH (Nöro)'],['perfusion','Perfüzyon'],['jet','Jet'],['rainbow','Gökkuşağı'],['coolwarm','Soğuk-sıcak']]]
];
const CMAP_LIST=CMAP_GROUPS.flatMap(([,items])=>items);
const CMAPS={};
Object.keys(CMAP_STOPS).forEach(k=>{CMAPS[k]=mkCmap(CMAP_STOPS[k],k==='pet20');});
function getCmap(id){return CMAPS[id]||CMAPS.gray;}
function registerCustomCmap(id,stops){CMAP_STOPS[id]=stops.map(([p,c])=>[p,c.slice()]);CMAPS[id]=mkCmap(stops,false);}
function removeCustomCmap(id){delete CMAP_STOPS[id];delete CMAPS[id];}

/* VOI LUT kontrast eğrileri: DICOM LINEAR, SIGMOID, güçlü S-eğrisi, DICOM GSDF (Part 14 yaklaşımı) ve Logaritmik */
const CURVE_LIST=[
  ['linear','Doğrusal (Standart)'],
  ['sigmoid','Sigmoid (MR / PET net)'],
  ['sstrong','S-Eğrisi Güçlü (CBCT / MR)'],
  ['gsdf','DICOM GSDF (Gölge netliği)'],
  ['log','Logaritmik (Geniş aralık)']
];
const _S4_0=1/(1+Math.exp(2)),_S4_R=1/(1+Math.exp(-2))-_S4_0;
const _S7_0=1/(1+Math.exp(3.5)),_S7_R=1/(1+Math.exp(-3.5))-_S7_0;
function applyCurve(t,curve,gamma){
  if(t<=0)t=0;else if(t>=1)t=1;
  if(curve==='sigmoid')t=(1/(1+Math.exp(-4*(t-.5)))-_S4_0)/_S4_R;
  else if(curve==='sstrong')t=(1/(1+Math.exp(-7*(t-.5)))-_S7_0)/_S7_R;
  else if(curve==='gsdf')t=Math.pow(t,.82)*(.85+.15*t);
  else if(curve==='log')t=Math.log1p(t*9)/Math.LN10;
  if(gamma!==1&&gamma>0)t=Math.pow(t<0?0:t>1?1:t,1/gamma);
  return t<0?0:t>1?1:t;
}
/* Görüntü katmanı netleştirme (ham DICOM piksellerine dokunmaz, yalnız ekrandaki RGBA üzerinde 5-komşu unsharp mask) */
function applySharp(rgba,w,h,amt){
  if(!(amt>0)||w<3||h<3)return;
  const k=amt*0.48,src=new Uint8Array(rgba),row=w*4;
  for(let y=1;y<h-1;y++){
    let p=y*row+4;
    for(let x=1;x<w-1;x++,p+=4){
      for(let c=0;c<3;c++){
        const v=src[p+c],avg=(src[p-4+c]+src[p+4+c]+src[p-row+c]+src[p+row+c])*0.25;
        const out=v+(v-avg)*4*k;
        rgba[p+c]=out<0?0:out>255?255:out|0;
      }
    }
  }
}

/* ---------- Örnek fantom: gerçekçi anatomik 3B Toraks-Üst Batın BT + FDG-PET (tamamen yapay) ---------- */
function phantomTags(desc,mod){return new Map([[0x00080060,{vr:'CS',v:[mod]}],[0x0008103E,{vr:'LO',v:[desc]}]]);}
function phantomVol(nx,ny,nz,sx,sy,sz,o,data,slope,mod,desc,wc,ww){
  let mn=1e9,mx=-1e9;
  for(let i=0;i<data.length;i++){const v=data[i];if(v<mn)mn=v;if(v>mx)mx=v;}
  const hist=new Uint32Array(mx-mn+1);for(let i=0;i<data.length;i++)hist[data[i]-mn]++;
  const t=phantomTags(desc,mod);
  return {id:++volCounter,nx,ny,nz,sx,sy,sz,data,color:false,stride:1,psKnown:true,min:mn,max:mx,slope,icpt:0,hist,hmin:mn*slope,hmax:mx*slope,mono1:false,wc:wc??null,ww:ww??null,
    uniform:true,mod,units:mod==='PT'?'SUV (örnek)':'',forUid:'phantom',geom:{O:[-160+o[0],-160+o[0],-144+o[1]],r:[1,0,0],c:[0,1,0],n:[0,0,1],hasPos:true},std:true,
    sliceTags:Array.from({length:nz},()=>t),lut:null,lutKey:''};
}
function makePhantom(fast){
  const sstep=(a,b,x)=>{const t=(x-a)/(b-a);return t<=0?0:t>=1?1:t*t*(3-2*t);};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const eDist=(x,y,z,cx,cy,cz,rx,ry,rz)=>{const a=(x-cx)/rx,b=(y-cy)/ry,c=(z-cz)/rz;return Math.sqrt(a*a+b*b+c*c);};
  /* Hızlı 3-tap 2D/Z yumuşatma (gerçekçi korelasyonlu OSEM PET benek dokusu + hızlı 3B PSF) */
  const blur3=(arr,nx,ny,nz,passes)=>{
    const nxy=nx*ny,tmp=new Float32Array(nxy);
    for(let p=0;p<passes;p++){
      for(let k=0;k<nz;k++){
        const off=k*nxy;
        for(let j=0;j<ny;j++){
          const r=off+j*nx,tr=j*nx;
          tmp[tr]=arr[r];tmp[tr+nx-1]=arr[r+nx-1];
          for(let i=1;i<nx-1;i++)tmp[tr+i]=0.25*arr[r+i-1]+0.5*arr[r+i]+0.25*arr[r+i+1];
        }
        for(let j=1;j<ny-1;j++){
          const r=off+j*nx,tr=j*nx;
          for(let i=0;i<nx;i++)arr[r+i]=0.25*tmp[tr-nx+i]+0.5*tmp[tr+i]+0.25*tmp[tr+nx+i];
        }
      }
    }
  };
  const blurZ3=(arr,nx,ny,nz)=>{
    const nxy=nx*ny,tmp=new Float32Array(nz);
    for(let p=0;p<nxy;p++){
      for(let k=0;k<nz;k++)tmp[k]=arr[k*nxy+p];
      for(let k=1;k<nz-1;k++)arr[k*nxy+p]=0.25*tmp[k-1]+0.5*tmp[k]+0.25*tmp[k+1];
    }
  };
  /* Hızlı korelasyonlu BT/PET doku gürültüsü üretici */
  let seed=20261203;
  const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296-0.5;};
  const gRnd=()=>rnd()+rnd()+rnd(); /* yaklaşık Gauss (σ ≈ 0.5) */

  function evalSlice(arr,nx,ny,k,z,isPet){
    const kOff=k*nx*ny;
    /* z'ye bağlı vücut profili (omuzlar -> toraks -> bel -> üst pelvis) */
    const zScaleX=0.84-0.14*sstep(0.62,1.02,z)-0.07*sstep(-0.42,-0.82,z)+0.04*sstep(-0.78,-1.0,z);
    const zScaleY=0.57-0.11*sstep(0.62,1.02,z)-0.05*sstep(-0.45,-1.0,z);
    const invSX=1/zScaleX,invSY=1/zScaleY;
    const sinZ3=Math.sin(z*3.1),cosZ27=Math.cos(z*2.7),sinZ5=Math.sin(z*5.2);
    /* Vertebra korpusları & intervertebral disk periyodu (sagittalde gerçekçi merdiven omurga) */
    const disc=0.5+0.5*Math.cos(z*36);
    const discBone=sstep(0.14,0.40,disc);
    const inAbd=z<-0.06,inLowAbd=z<-0.52,inRibZ=z>-0.46&&z<0.78,inScapZ=z>0.06&&z<0.76,inNeckZ=z>0.68;
    const inTrZ=z>0.26,inBrZ=z>0.12&&z<=0.34,inAscZ=z>0.05&&z<0.44,inDescZ=z<0.47,inSvcZ=z>0.05&&z<0.55,inPaZ=z>0.15&&z<0.36;
    const inNodZ=Math.abs(z-0.02)<0.14,inHlnZ=Math.abs(z-0.04)<0.10,inSubcZ=Math.abs(z-0.16)<0.09,inMetZ=Math.abs(z+0.46)<0.12,inBmetZ=Math.abs(z-0.26)<0.09;

    for(let j=0;j<ny;j++){
      const y0=(j+0.5)/ny*2-1,rOff=kOff+j*nx;
      const inCouchY=!isPet&&y0>0.58&&y0<0.74;
      const yAnt=y0<-0.30?sstep(-0.30,-0.55,y0):0;
      const yBack=y0>0.25?sstep(0.25,0.55,y0):0;
      const lungTop=0.78-0.18*y0*y0;
      const zLungTop=1-sstep(lungTop-0.04,lungTop+0.04,z);
      const wy0=0.014*Math.sin(y0*4.3+sinZ3)+0.007*Math.cos(y0*7.1-cosZ27);

      for(let i=0;i<nx;i++){
        const x0=(i+0.5)/nx*2-1;
        /* Kesintisiz kavisli çift cidarlı karbon-fiber BT masası + ince köpük ped */
        if(inCouchY&&Math.abs(x0)<0.69){
          const cy=0.625+0.038*(x0*x0)/0.47,dt=y0-cy;
          if(dt>=-0.022&&dt<0&&Math.abs(x0)<0.62){
            arr[rOff+i]=-820; /* ince masa sünger pedi */
            continue;
          }
          if(dt>=0&&dt<=0.084){
            const edgeX=sstep(0.64,0.685,Math.abs(x0));
            const topRim=1-sstep(0.011,0.018,dt);
            const botRim=sstep(0.064,0.072,dt);
            const shell=Math.max(topRim,botRim,edgeX);
            const vC=lerp(-820,-140,shell);
            arr[rOff+i]=lerp(vC,-1000,sstep(0.076,0.084,dt)*Math.max(0,1-edgeX));
            continue;
          }
        }
        /* Hızlı dış kutu atlama */
        const backGroove=yBack?0.056*Math.exp(-x0*x0/0.020)*yBack:0;
        const antFlat=yAnt?0.032*Math.exp(-x0*x0/0.14)*yAnt:0;
        const bx0=x0*invSX,by0=(y0+backGroove-antFlat)*invSY;
        const br20=bx0*bx0+by0*by0;
        if(br20>1.15){arr[rOff+i]=isPet?0:-1000;continue;}

        /* Hızlı BT & PET ortak 3B organik koordinat bükmesi (sıfır elipsoid görüntüsü + piksel piksel eşleşik füzyon) */
        const x=x0+wy0+0.010*Math.sin(x0*4.7+y0*3.3+z*2.9);
        const y=y0+0.013*Math.cos(x0*4.1-y0*3.6+sinZ5)+0.006*Math.sin(x0*7.5+z*4.2);
        const bx=x*invSX,by=(y+backGroove-antFlat)*invSY;
        const br2=bx*bx+by*by;
        if(br2>1.10){arr[rOff+i]=isPet?0:-1000;continue;}

        const bodyR=Math.sqrt(br2);
        const inBody=1-sstep(0.978,1.012,bodyR);
        let hu=-1000,suv=0;
        const fatT=1-sstep(0.83,0.93,bodyR);
        const skinRing=sstep(0.962,0.978,bodyR)*(1-sstep(0.992,1.010,bodyR));
        /* Ayrı ayrı anatomik kas grupları (aralarında ince yağ düzlemleri) */
        const pec=y<-0.16&&z>-0.18?Math.max(
          1-sstep(0.82,1.03,eDist(x,y,z,-0.32,-0.41-0.06*Math.abs(x+0.32),0.22,0.28,0.065,0.44)),
          1-sstep(0.82,1.03,eDist(x,y,z, 0.32,-0.41-0.06*Math.abs(x-0.32),0.22,0.28,0.065,0.44))):0;
        const para=y>0.24?Math.max(
          1-sstep(0.76,1.03,eDist(x,y,z,-0.145,0.41,0,0.105,0.088,1.3)),
          1-sstep(0.76,1.03,eDist(x,y,z, 0.145,0.41,0,0.105,0.088,1.3))):0;
        const latDorsi=y>0.05&&bodyR>0.78&&bodyR<0.93?Math.max(
          1-sstep(0.76,1.03,eDist(x,y,z,-0.56,0.28,0.18,0.14,0.18,0.56)),
          1-sstep(0.76,1.03,eDist(x,y,z, 0.56,0.28,0.18,0.14,0.18,0.56))):0;
        const psoas=inLowAbd&&y>0.12&&y<0.40?Math.max(
          1-sstep(0.78,1.04,eDist(x,y,z,-0.155,0.25,-0.80,0.072,0.074,0.32)),
          1-sstep(0.78,1.04,eDist(x,y,z, 0.155,0.25,-0.80,0.072,0.074,0.32))):0;
        const rectus=inAbd&&y<-0.30?Math.max(
          1-sstep(0.75,1.03,eDist(x,y,z,-0.11,-0.44,-0.58,0.085,0.036,0.44)),
          1-sstep(0.75,1.03,eDist(x,y,z, 0.11,-0.44,-0.58,0.085,0.036,0.44))):0;
        const intercost=sstep(0.755,0.785,bodyR)*(1-sstep(0.835,0.862,bodyR));
        const wallMuscle=Math.max(pec,para,latDorsi*0.92,psoas,rectus,intercost*0.88);

        if(!isPet){
          /* Subkutan yağ (-104 HU) + ince fibröz bağ dokusu septaları + fasya ayrımı + kas (+52 HU) + cilt (+24 HU) */
          const septa=sstep(0.62,0.92,Math.sin(x*46+y*37+z*23)*Math.cos(x*29-y*41+z*19));
          const baseInt=lerp(-104+septa*38,-92,fatT);
          const mFib=48+8*Math.sin(x*32-y*26+z*14);
          hu=lerp(baseInt,mFib,wallMuscle*0.94);
          hu=lerp(hu,24,skinRing);
          hu=lerp(-1000,hu,inBody);
        }else{
          /* Gerçekçi FDG arka plan: subkutan yağ düşük (0.28), iskelet kası orta (0.80) */
          const muscVar=0.88+0.12*Math.sin(x*13+y*11+z*9);
          suv=inBody*lerp(0.28,0.80*muscVar,wallMuscle);
          if(inNeckZ&&inBody>0.1){
            const thy=1-sstep(0.75,1.05,Math.min(eDist(x,y,z,-0.07,-0.08,0.84,0.055,0.055,0.12),eDist(x,y,z,0.07,-0.08,0.84,0.055,0.055,0.12)));
            const trap=y>0.12?Math.max(1-sstep(0.75,1.06,eDist(x,y,z,-0.34,0.26,0.82,0.18,0.10,0.18)),1-sstep(0.75,1.06,eDist(x,y,z,0.34,0.26,0.82,0.18,0.10,0.18))):0;
            suv=Math.max(suv,thy*1.65,trap*1.15);
          }
        }

        /* 1) Diyafram & Akciğerler (kalp çentiği + yerçekimi gradyanı + 3B pulmoner damar/bronş ağacı + oblik fissür) */
        const zDiaphR=-0.24+0.12*Math.exp(-((x+0.34)*(x+0.34)/0.14+(y+0.02)*(y+0.02)/0.16));
        const zDiaphL=-0.30+0.10*Math.exp(-((x-0.34)*(x-0.34)/0.14+(y+0.02)*(y+0.02)/0.16));
        const rxH=x*0.95+y*0.31,ryH=y*0.95-x*0.31;
        const heartMask=1-sstep(0.87,1.03,eDist(rxH,ryH,z,0.13,-0.15,-0.02,0.23,0.20,0.25));
        let lung=0;
        if(z>zDiaphL-0.06&&zLungTop>0.01&&Math.abs(x)>0.055){
          const medCut=sstep(0.055,0.11,Math.abs(x));
          if(x<0){
            const lrD=eDist(x,y,z,-0.34,0.02,0.22,0.31,0.36,0.58);
            lung=(1-sstep(0.91,1.01,lrD))*sstep(zDiaphR-0.035,zDiaphR+0.035,z)*zLungTop*medCut;
          }else{
            const llD=eDist(x,y,z,0.34,0.03,0.23,0.30,0.35,0.57);
            lung=(1-sstep(0.91,1.01,llD))*sstep(zDiaphL-0.035,zDiaphL+0.035,z)*zLungTop*medCut*(1-heartMask*0.95);
          }
        }
        if(lung>0.01){
          const hx=x<0?-0.16:0.16,dx=x-hx,dy=y-0.03,dz=z-0.12;
          const hr=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-4;
          const hilar=Math.exp(-hr*hr/0.008);
          if(!isPet){
            const grav=-845+62*y;
            const ang=Math.atan2(dy,dx),angZ=Math.atan2(dz,Math.hypot(dx,dy));
            const br1=Math.sin(ang*8+z*12+hr*9)*Math.cos(angZ*7+hr*24);
            const br2=Math.sin(ang*17-y*18+z*20)*Math.cos(ang*11+x*21);
            const br3=Math.sin(ang*29+y*24-z*27)*Math.cos(angZ*15+hr*40);
            const vCore=sstep(0.68,0.92,br1)*Math.exp(-hr*2.0)+0.62*sstep(0.74,0.95,br2)*Math.exp(-hr*1.5)+0.32*sstep(0.80,0.96,br3)*Math.exp(-hr*1.1);
            /* İnce oblik fissür çizgisi */
            const fiss=Math.exp(-Math.pow((z-(y*0.62+0.08))/0.014,2))*sstep(0.08,0.18,hr)*0.22;
            hu=lerp(hu,grav+Math.min(1,vCore*0.88+hilar*0.82+fiss)*690,lung);
          }else{
            const lungSuv=0.38+0.15*y+0.06*(1-sstep(-0.2,0.5,z))+hilar*0.58;
            suv=lerp(suv,Math.max(0.18,lungSuv),lung);
          }
        }

        /* 2) Trakea (D-şeklinde ince duvarlı), Ana Bronşlar & Özofagus */
        if(inTrZ||inBrZ){
          const trR=Math.hypot(x-0.01,(y+0.02)*1.08);
          const inTr=inTrZ?(1-sstep(0.036,0.048,trR))*sstep(0.28,0.33,z):0;
          const trWall=!isPet&&inTrZ?sstep(0.038,0.048,trR)*(1-sstep(0.052,0.062,trR))*sstep(0.28,0.33,z):0;
          const brR=inBrZ?1-sstep(0.022,0.034,Math.hypot(x+(0.34-z)*0.85,y-0.01+(0.34-z)*0.12)):0;
          const brL=inBrZ?1-sstep(0.022,0.034,Math.hypot(x-(0.34-z)*0.90,y-0.01+(0.34-z)*0.12)):0;
          const airway=Math.max(inTr,brR,brL);
          if(trWall>0.01)hu=lerp(hu,45,trWall);
          if(airway>0.01){if(!isPet)hu=lerp(hu,-965,airway);else suv=lerp(suv,0.10,airway);}
        }
        if(z>-0.32&&z<0.85&&Math.abs(x-0.01)<0.06&&Math.abs(y-0.08)<0.06){
          const esR=Math.hypot(x-0.01+0.02*Math.sin(z*3),y-0.08);
          const eso=1-sstep(0.022,0.036,esR);
          if(eso>0.01){
            if(!isPet){const esAir=1-sstep(0.008,0.015,esR);hu=lerp(hu,lerp(42,-780,esAir),eso);}
            else suv=Math.max(suv,eso*1.35);
          }
        }

        /* 3) Kalp (4 odacık: LV, RV, LA, RA + interventriküler septum + perikardiyal yağ) & Kontrastlı Büyük Damarlar */
        if(heartMask>0.01){
          const hx=rxH-0.13,hy=ryH+0.15,hz=z+0.02;
          const lvD=eDist(hx,hy,hz,0.055,0.015,-0.01,0.118,0.108,0.148);
          const rvD=eDist(hx,hy,hz,-0.072,-0.065,-0.01,0.102,0.072,0.132);
          const laD=eDist(hx,hy,hz,0.015,0.095,0.06,0.095,0.068,0.095);
          const raD=eDist(hx,hy,hz,-0.105,0.035,0.02,0.078,0.082,0.105);
          const myoRing=sstep(0.54,0.70,lvD)*(1-sstep(0.92,1.06,lvD));
          const rvWall=sstep(0.76,0.88,rvD)*(1-sstep(0.96,1.08,rvD));
          const inLV=1-sstep(0.56,0.70,lvD);
          const inRV=1-sstep(0.72,0.86,rvD);
          const inLA=1-sstep(0.72,0.86,laD);
          const inRA=1-sstep(0.70,0.86,raD);
          if(!isPet){
            /* Gerçekçi venöz faz BT kalp: perikardiyal yağ (-88 HU) + miyokard (+58 HU) + odacıklar (+145/+120 HU) */
            const periFat=sstep(0.84,0.96,eDist(rxH,ryH,z,0.13,-0.15,-0.02,0.23,0.20,0.25));
            let hHu=lerp(56,-84,periFat*0.85);
            const chL=Math.max(inLV,inLA);
            const chR=Math.max(inRV,inRA);
            hHu=lerp(hHu,124,chR);
            hHu=lerp(hHu,152,chL);
            hHu=lerp(hHu,58,myoRing*0.92);
            hu=lerp(hu,hHu,heartMask);
          }else{
            const baseOpen=sstep(-0.045,0.025,hx*0.72-hy*0.58-hz*0.30);
            const latBias=0.62+0.38*sstep(-0.08,0.10,hx-hy*0.45);
            const apexFade=0.82+0.18*sstep(-0.14,0.06,hz);
            const lvSuv=lerp(1.65,7.9*latBias*apexFade,myoRing*baseOpen);
            suv=lerp(suv,Math.max(lvSuv,rvWall*2.15*baseOpen),heartMask);
          }
        }
        const ascAo=inAscZ?1-sstep(0.056,0.070,Math.hypot(x-0.02,y+0.11)):0;
        const archAo=Math.abs(z-0.45)<0.10?1-sstep(0.82,1.03,eDist(x,y,z,0.04,0.05,0.45,0.09,0.15,0.07)):0;
        const descAoR=inDescZ?Math.hypot(x-0.075,y-0.21):1;
        const descAo=inDescZ?1-sstep(0.046,0.060,descAoR):0;
        const svc=inSvcZ?1-sstep(0.036,0.048,Math.hypot(x+0.11,y+0.09)):0;
        const ivc=inAbd?1-sstep(0.042,0.056,Math.hypot(x+0.085,y-0.16)):0;
        const pa=inPaZ?1-sstep(0.046,0.062,Math.hypot(x-0.08,y+0.09)):0;
        const azg=!isPet&&inDescZ&&z>-0.1?1-sstep(0.016,0.026,Math.hypot(x+0.055,y-0.23)):0;
        const vessel=Math.max(ascAo,archAo,descAo,svc,ivc,pa,azg);
        if(vessel>0.01){
          if(!isPet){
            /* Portal/venöz faz kontrastlı damar (+165 HU) + inen aort duvarında fokal kalsifik plak (+580 HU) */
            const art=Math.max(ascAo,archAo,descAo,pa);
            const calc=descAo>0.1&&descAoR>0.040&&descAoR<0.054&&x>0.09&&Math.sin(z*19)>0.65?1:0;
            const vHu=calc?580:(art>0.2?168:(svc>0.2?185:132));
            hu=lerp(hu,vHu,vessel);
          }else suv=lerp(suv,1.72,vessel);
        }

        /* 4) Üst & Alt Batın (Karaciğer + portal/hepatik venler + safra kesesi, Dalak, Mide, Pankreas, Böbrek kortikomedüller + sinüs yağı + bağırsak) */
        if(inAbd){
          const livR=1-sstep(0.89,1.01,eDist(x,y,z,-0.28,-0.02,-0.50,0.42,0.34,0.36));
          const livL=1-sstep(0.85,1.01,eDist(x,y,z,0.04,-0.22,-0.46,0.22,0.14,0.22));
          const liv=Math.max(livR*(1-sstep(0.14,0.26,x)),livL*0.95)*(1-sstep(zDiaphR-0.03,zDiaphR+0.04,z))*fatT;
          if(liv>0.01){
            const pv1=Math.exp(-Math.pow(Math.hypot(x+0.24,y-0.01,z+0.50)-0.08,2)/0.00045);
            const pv2=Math.exp(-Math.pow(Math.hypot(x+0.36,y+0.04,z+0.44)-0.06,2)/0.00035);
            const pv=Math.min(1,pv1*0.6+pv2*0.45);
            if(!isPet)hu=lerp(hu,102+pv*72,liv);
            else suv=lerp(suv,2.55-pv*0.55,liv);
          }
          /* Safra kesesi (BT'de karaciğer altında koyu oval sıvı kesesi +10 HU) */
          if(!isPet&&z<-0.52&&z>-0.76&&x<-0.06&&x>-0.26&&y<-0.10&&y>-0.32){
            const gb=1-sstep(0.82,1.02,eDist(x,y,z,-0.16,-0.21,-0.64,0.055,0.062,0.085));
            if(gb>0.01)hu=lerp(hu,10,gb);
          }
          const spl=(1-sstep(0.87,1.01,eDist(x,y,z,0.46,0.14,-0.46,0.17,0.19,0.20)))*(1-sstep(zDiaphL-0.03,zDiaphL+0.04,z))*fatT;
          if(spl>0.01){if(!isPet)hu=lerp(hu,114,spl);else suv=lerp(suv,2.05,spl);}
          /* Pankreas (mide arkasında, aort/VCI önünde lobüle +78 HU) */
          if(!isPet&&z<-0.54&&z>-0.76&&y>-0.14&&y<0.12&&Math.abs(x-0.06)<0.32){
            const px=x-0.04,py=y+0.02-0.18*px,pz=z+0.64;
            const lob=1+0.10*Math.sin(px*48+pz*30);
            const panc=1-sstep(0.80*lob,1.02*lob,eDist(px,py,pz,0,0,0,0.22,0.048,0.065));
            if(panc>0.01)hu=lerp(hu,78,panc);
          }
          const stD=eDist(x,y,z,0.22,-0.16,-0.50,0.17,0.14,0.16);
          const stom=1-sstep(0.86,1.02,stD);
          if(stom>0.01){
            const airLvl=1-sstep(-0.185,-0.155,y);
            const stWall=sstep(0.72,0.88,stD)*stom;
            if(!isPet)hu=lerp(hu,Math.max(lerp(12,-940,airLvl),stWall*52),stom);
            else suv=lerp(suv,Math.max(lerp(0.65,0.10,airLvl),stWall*2.35),stom);
          }
          if(inLowAbd){
            /* Böbrek: kortikomedüller kontrastlanma (+195 korteks / +78 piramit / -85 sinüs yağı / +260 pelvis) */
            const kDR=eDist(x,y,z,-0.28,0.19,-0.79,0.115,0.125,0.175);
            const kDL=eDist(x,y,z, 0.28,0.19,-0.75,0.115,0.125,0.175);
            const kD=Math.min(kDR,kDL);
            const kid=1-sstep(0.87,1.01,kD);
            if(kid>0.01){
              const cortex=sstep(0.60,0.80,kD);
              const sinus=1-sstep(0.32,0.52,kD);
              const pelvR=1-sstep(0.60,1.02,eDist(x,y,z,-0.22,0.18,-0.79,0.055,0.052,0.072));
              const pelvL=1-sstep(0.60,1.02,eDist(x,y,z, 0.22,0.18,-0.75,0.055,0.052,0.072));
              const pelv=Math.max(pelvR,pelvL);
              if(!isPet){
                let kHu=lerp(82,195,cortex);
                kHu=lerp(kHu,-78,sinus*0.85);
                kHu=lerp(kHu,255,pelv*0.75);
                hu=lerp(hu,kHu,kid);
              }else suv=lerp(suv,Math.max(lerp(3.6,2.85,cortex),pelv*13.8),kid);
            }
            if(isPet&&z<-0.78){
              const urR=1-sstep(0.016,0.032,Math.hypot(x+0.19-0.03*(z+0.78),y-0.16-0.02*(z+0.78)));
              const urL=1-sstep(0.016,0.032,Math.hypot(x-0.19+0.03*(z+0.78),y-0.16-0.02*(z+0.78)));
              const ur=Math.max(urR,urL);
              if(ur>0.01)suv=Math.max(suv,ur*4.6);
            }
            /* Alt batın bağırsak kıvrımları (yalnız mezenterik yağda: karaciğer/dalak/böbrek/mide dışına kısıtlı) */
            if(z<-0.58&&y<0.14&&fatT>0.18&&liv<0.05&&spl<0.05&&stom<0.05&&kid<0.05){
              const bWave=Math.sin(x*16+Math.cos(y*14+z*15))*Math.cos(y*15-z*17);
              const bEnv=(1-sstep(0.80,1.0,Math.hypot(x/0.55,(y+0.12)/0.29)))*(1-liv)*(1-spl)*(1-stom)*(1-kid);
              const bTube=sstep(0.24,0.65,bWave)*bEnv;
              if(bTube>0.02){
                if(!isPet){
                  const bWall=sstep(0.20,0.34,bWave)*(1-sstep(0.40,0.52,bWave))*bEnv;
                  const bFill=bWave>0.58?-760:(bWave>0.46?-160:18);
                  hu=lerp(hu,bWall>0.3?44:bFill,Math.max(bTube*0.85,bWall));
                }else suv=Math.max(suv,bTube*(1.85+1.35*sstep(0.35,0.75,Math.sin(x*24-y*19+z*21))));
              }
            }
          }
        }

        /* 5) Kemikler: Kortikal/Trabeküler Omurga + Spinal Kord/BOS + İnce Gerçekçi 3B Kaburgalar + Sternum + Skapula + Klavikula */
        if(y>0.22&&Math.abs(x)<0.27){
          const vbD=Math.hypot(x/0.098,(y-0.34)/0.080);
          const vBody=1-sstep(0.88,1.01,vbD);
          const canalD=Math.hypot(x/0.048,(y-0.432)/0.040);
          const canal=1-sstep(0.82,1.02,canalD);
          const arch=sstep(0.88,1.02,canalD)*(1-sstep(1.32,1.52,canalD));
          const spinous=1-sstep(0.76,1.02,Math.hypot(x/0.020,(y-0.515)/0.070));
          const transv=(1-sstep(0.76,1.02,Math.hypot((x+0.125)/0.062,(y-0.415)/0.019)))+(1-sstep(0.76,1.02,Math.hypot((x-0.125)/0.062,(y-0.415)/0.019)));
          const spineBone=Math.min(1,Math.max(vBody*(0.30+0.70*discBone),arch,spinous,transv));
          if(spineBone>0.01){
            if(!isPet){
              const cort=Math.max(sstep(0.78,0.94,vbD)*vBody,arch*0.85,spinous*0.80,transv*0.78);
              const trab=210+gRnd()*32;
              const bHu=lerp(trab,880,cort);
              hu=lerp(hu,vBody>0.5?lerp(68,bHu,discBone):bHu,spineBone);
            }else{
              const marrow=vBody>0.35?lerp(0.42,1.88,discBone):0.92;
              suv=lerp(suv,marrow,spineBone);
            }
          }
          if(canal>0.01){
            if(!isPet){
              const cord=1-sstep(0.45,0.65,canalD);
              hu=lerp(hu,lerp(10,38,cord),canal);
            }else suv=lerp(suv,0.45,canal);
          }
        }
        if(y<-0.42&&Math.abs(x)<0.10){
          const stD=eDist(x,y,z,0,-0.485,0.24,0.064,0.020,0.42);
          const stern=1-sstep(0.82,1.01,stD);
          if(stern>0.01){
            if(!isPet)hu=lerp(hu,lerp(240,860,sstep(0.65,0.90,stD)),stern);
            else suv=lerp(suv,1.42,stern);
          }
        }
        /* İnce, ayrık, kortikal+trabeküler 3B eğimli kaburgalar (gerçek BT kesitleri) */
        if(inRibZ&&bodyR>0.755&&bodyR<0.845&&Math.abs(x)>0.10&&y<0.47){
          const ribBand=sstep(0.772,0.790,bodyR)*(1-sstep(0.812,0.830,bodyR));
          const ribPhase=Math.cos(z*44+y*16.5+Math.abs(x)*6.0);
          const rib=ribBand*sstep(0.72,0.93,ribPhase);
          if(rib>0.01){
            if(!isPet){
              const rCort=sstep(0.45,0.85,rib);
              hu=lerp(hu,lerp(280,880,rCort),rib);
            }else suv=Math.max(suv,rib*0.95);
          }
        }
        /* İnce skapulalar (arka omuz kemikleri) + üstte klavikulalar */
        if(inScapZ&&y>0.36&&Math.abs(x)>0.30){
          const sc=x<0?1-sstep(0.76,1.01,eDist(x,y,z,-0.52,0.44-0.12*(x+0.52),0.40,0.16,0.014,0.32))
                      :1-sstep(0.76,1.01,eDist(x,y,z, 0.52,0.44+0.12*(x-0.52),0.40,0.16,0.014,0.32));
          if(sc>0.01){if(!isPet)hu=lerp(hu,820,sc);else suv=Math.max(suv,sc*1.02);}
        }
        if(!isPet&&z>0.64&&z<0.78&&y<-0.18&&Math.abs(x)>0.06&&Math.abs(x)<0.64){
          const clY=-0.38+0.14*Math.abs(x)+0.03*Math.sin(Math.abs(x)*8);
          const cl=1-sstep(0.018,0.030,Math.hypot(y-clY,(z-0.71)*1.4));
          if(cl>0.01)hu=lerp(hu,860,cl);
        }

        /* 6) Klinik Hipermetabolik Lezyonlar (Spiküle Primer Akciğer + Hiler/Subkarinal LN + Karaciğer & Vertebra Metastazı) */
        if(inNodZ&&x<-0.25&&x>-0.59&&Math.abs(y+0.03)<0.17){
          const lx=x+0.42,ly=y+0.03,lz=z-0.02,lr=Math.sqrt(lx*lx+ly*ly+lz*lz);
          const a1=Math.atan2(ly,lx),spik=1+0.17*Math.sin(a1*3+0.8)+0.12*Math.cos(a1*7-lz*18)+0.09*Math.sin(a1*11+lz*26);
          const nod=1-sstep(0.064*spik,0.090*spik,lr);
          if(nod>0.01){
            const core=1-sstep(0.0,0.038,lr);
            const het=0.88+0.18*Math.sin(lx*70+ly*60-lz*55);
            if(!isPet)hu=lerp(hu,lerp(52,16,core*0.74),nod);
            else suv=lerp(suv,lerp(13.2*het,6.2,core*0.58),nod);
          }
        }
        if(inHlnZ&&x<-0.09&&x>-0.27&&Math.abs(y-0.04)<0.10){
          const hln=1-sstep(0.74,1.06,eDist(x,y,z,-0.18,0.04,0.04,0.050,0.046,0.055));
          if(hln>0.01){if(!isPet)hu=lerp(hu,52,hln);else suv=Math.max(suv,lerp(suv,7.6,hln));}
        }
        if(inSubcZ&&Math.abs(x+0.03)<0.09&&Math.abs(y-0.02)<0.09){
          const subc=1-sstep(0.72,1.06,eDist(x,y,z,-0.03,0.02,0.16,0.042,0.038,0.048));
          if(subc>0.01){if(!isPet)hu=lerp(hu,48,subc);else suv=Math.max(suv,lerp(suv,6.4,subc));}
        }
        if(inMetZ&&x<-0.20&&x>-0.48&&Math.abs(y-0.08)<0.12){
          const mD=eDist(x,y,z,-0.34,0.08,-0.46,0.068,0.064,0.072);
          const met=1-sstep(0.76,1.06,mD);
          if(met>0.01){
            if(!isPet){const rim=sstep(0.68,0.92,mD);hu=lerp(hu,lerp(36,128,rim*0.55),met);}
            else suv=Math.max(suv,lerp(suv,9.8,met));
          }
        }
        if(inBmetZ&&Math.abs(x)<0.10&&Math.abs(y-0.34)<0.08){
          const bmet=1-sstep(0.72,1.06,eDist(x,y,z,-0.02,0.34,0.26,0.054,0.048,0.045));
          if(bmet>0.01){if(!isPet)hu=lerp(hu,88,bmet*0.78);else suv=Math.max(suv,lerp(suv,7.4,bmet));}
        }

        arr[rOff+i]=isPet?suv:hu;
      }
    }
  }

  /* BT Hacmi: açılışta anlık (fast: 72×72×28) → arka plan Web Worker'da tam (224×224×96) */
  const cNx=fast?72:224,cNy=fast?72:224,cNz=fast?28:96,cNxy=cNx*cNy,cLen=cNxy*cNz;
  const ctF=new Float32Array(cLen);
  for(let k=0;k<cNz;k++)evalSlice(ctF,cNx,cNy,k,(k+0.5)/cNz*2-1,false);
  /* Hafif 2D korelasyonlu BT B30f kuantum gürültüsü (sadece doku içinde, kemikte hafif artış, havada düşük) */
  const ctData=new Int16Array(cLen);
  for(let k=0;k<cNz;k++){
    const kOff=k*cNxy;
    for(let j=0;j<cNy;j++){
      const rOff=kOff+j*cNx;
      let prevG=0;
      for(let i=0;i<cNx;i++){
        const v=ctF[rOff+i];
        const raw=gRnd();
        const corr=prevG*0.35+raw*0.65;prevG=raw;
        const amp=v>-970?(v>300?26:19):5;
        ctData[rOff+i]=Math.max(-1024,Math.min(3071,Math.round(v+corr*amp)));
      }
    }
  }
  const ct=phantomVol(cNx,cNy,cNz,320/cNx,320/cNy,288/cNz,[0,0],ctData,1,'CT','Örnek BT (yapay veri)',40,400);

  /* Eşleşik FDG-PET Hacmi: açılışta anlık (fast: 56×56×24) → arka plan Worker'da tam (144×144×80) */
  const pNx=fast?56:144,pNy=fast?56:144,pNz=fast?24:80,pNxy=pNx*pNy,pLen=pNxy*pNz;
  const petF=new Float32Array(pLen);
  for(let k=0;k<pNz;k++)evalSlice(petF,pNx,pNy,k,(k+0.5)/pNz*2-1,true);
  /* 1) Gerçek 3B dedektör PSF (XY 2 geçiş + Z 1 geçiş) — organ sınırlarına doğal kısmi hacim yumuşaklığı */
  blur3(petF,pNx,pNy,pNz,fast?1:2);
  blurZ3(petF,pNx,pNy,pNz);
  /* 2) Korelasyonlu 3B OSEM "benekli" (mottled) gürültü alanı: PSF SONRASI eklenir ki klinik OSEM dokusu korunsun */
  const mottle=new Float32Array(pLen);
  for(let i=0;i<pLen;i++)mottle[i]=petF[i]>0.02?gRnd():0;
  blur3(mottle,pNx,pNy,pNz,fast?1:2);
  blurZ3(mottle,pNx,pNy,pNz);
  /* 3) Poisson sayım istatistiği (σ ∝ √SUV): karaciğerde gerçekçi SD ~0.35, akciğerde ince gren, lezyonda yüksek SNR */
  const petData=new Int16Array(pLen);
  for(let i=0;i<pLen;i++){
    const s=petF[i];
    if(s<=0.015){petData[i]=0;continue;}
    const sq=Math.sqrt(s+0.06);
    const val=s+mottle[i]*1.15*sq+gRnd()*0.13*sq;
    petData[i]=Math.max(0,Math.round(val*100));
  }
  const pet=phantomVol(pNx,pNy,pNz,320/pNx,320/pNy,288/pNz,[320/pNx/2-320/cNx/2,288/pNz/2-288/cNz/2],petData,0.01,'PT','Örnek PET (yapay veri)',2.5,5.0);

  return [
    {name:'BT · Örnek fantom (yapay veri)',desc:'Örnek BT (yapay veri)',snum:1,n:ct.nz,vol:ct,markers:[],entries:null,mod:'CT'},
    {name:'PET · Örnek fantom (yapay veri)',desc:'Örnek PET (yapay veri)',snum:2,n:pet.nz,vol:pet,markers:[],entries:null,mod:'PT'}
  ];
}
/* Arka plan Web Worker'da tam çözünürlüklü (224×224×96 BT + 144×144×80 PET) fantom üretici (sıfır UI donması) */
function makePhantomAsync(){
  return new Promise(resolve=>{
    try{
      const code=`let volCounter=0;\n${phantomTags.toString()}\n${phantomVol.toString()}\n${makePhantom.toString()}\nself.onmessage=()=>{const r=makePhantom(false);const xf=[];r.forEach(s=>{if(s.vol&&s.vol.data&&s.vol.data.buffer)xf.push(s.vol.data.buffer);if(s.vol&&s.vol.hist&&s.vol.hist.buffer)xf.push(s.vol.hist.buffer);});self.postMessage(r,xf);};`;
      const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
      const wk=new Worker(url);
      wk.onmessage=e=>{
        wk.terminate();URL.revokeObjectURL(url);
        const res=e.data;
        if(res&&res.length===2){
          res.forEach(s=>{s.vol.id=++volCounter;const t=phantomTags(s.desc,s.mod);s.vol.sliceTags=Array.from({length:s.vol.nz},()=>t);});
          resolve(res);
        }else resolve(null);
      };
      wk.onerror=()=>{wk.terminate();URL.revokeObjectURL(url);resolve(null);};
      wk.postMessage(1);
    }catch(_){resolve(null);}
  });
}
