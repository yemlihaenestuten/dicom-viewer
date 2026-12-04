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
    data=new (list[0].data.constructor)(nxy*stride*nz);
    list.forEach((e,k)=>data.set(e.data,k*nxy*stride));
  }
  let mn=Infinity,mx=-Infinity;
  for(let i=0;i<data.length;i++){const v=data[i];if(v<mn)mn=v;if(v>mx)mx=v;}
  let hist=null;
  if(!color){hist=new Uint32Array(mx-mn+1);for(let i=0;i<data.length;i++)hist[data[i]-mn]++;}
  /* PET: Bq/ml -> SUVbw (çarpan tüm kesitlerde aynıysa) */
  let units=m0.units;
  const sf=m0.suv&&m0.suv.f&&list.every(e=>e.m.suv&&e.m.suv.f&&Math.abs(e.m.suv.f-m0.suv.f)<=1e-6*m0.suv.f)?m0.suv.f:null;
  const suvPerKg=!sf&&m0.suv&&m0.suv.perKg?m0.suv.perKg:null;
  if(sf&&sf!==1){slope*=sf;icpt*=sf;}
  if(sf)units='SUVbw';
  const hA=mn*slope+icpt,hB=mx*slope+icpt;
  const e0=list[0],O0=hasPos?e0.m.ipp.map((x,i)=>x+nrm[i]*(e0.pos-dot(e0.m.ipp,nrm))):[0,0,0];
  return {id:++volCounter,nx,ny,nz,sx:m0.ps[1],sy:m0.ps[0],sz:Math.abs(sz)||1,data,color,stride,min:mn,max:mx,slope,icpt,hist,
    psKnown:m0.psKnown,hmin:Math.min(hA,hB),hmax:Math.max(hA,hB),mono1:m0.info.photo==='MONOCHROME1',wc:sf&&m0.wc!=null?m0.wc*sf:m0.wc,ww:sf&&m0.ww!=null?m0.ww*sf:m0.ww,uniform,mod:m0.mod,units,suv:!!sf,suvF:sf||1,suvPerKg,forUid:m0.forUid,
    geom:{O:O0,r,c:cc,n:nrm,hasPos},
    std:Math.abs(r[0]-1)<.05&&Math.abs(cc[1]-1)<.05&&nrm[2]>.95,sliceTags:list.map(e=>e.m.tags),lut:null,lutKey:''};
}
function ensureVol(s){if(!s.vol){s.vol=buildVolume(s.entries);s.entries=null;}return s.vol;}

/* yüzde dilimi (histogramdan), fiziksel değer döndürür */
function pct(vol,p){
  if(!vol.hist)return vol.hmin;
  const target=vol.nx*vol.ny*vol.nz*p/100;let acc=0;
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
function makePhantom(){
  const sstep=(a,b,x)=>{const t=(x-a)/(b-a);return t<=0?0:t>=1?1:t*t*(3-2*t);};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const eDist=(x,y,z,cx,cy,cz,rx,ry,rz)=>{const a=(x-cx)/rx,b=(y-cy)/ry,c=(z-cz)/rz;return Math.sqrt(a*a+b*b+c*c);};
  const blur2D=(arr,nx,ny,nz,passes)=>{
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
  const blurZ=(arr,nx,ny,nz)=>{
    const nxy=nx*ny,tmp=new Float32Array(nz);
    for(let p=0;p<nxy;p++){
      for(let k=0;k<nz;k++)tmp[k]=arr[k*nxy+p];
      for(let k=1;k<nz-1;k++)arr[k*nxy+p]=0.25*tmp[k-1]+0.5*tmp[k]+0.25*tmp[k+1];
    }
  };
  /* Hızlı korelasyonlu BT/PET doku gürültüsü üretici */
  let seed=20261203;
  const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296-0.5;};

  function evalSlice(arr,nx,ny,k,z,isPet){
    const kOff=k*nx*ny;
    /* z'ye bağlı sabitleri kesit başına bir kez hesapla */
    const zScaleX=0.84-0.15*sstep(0.60,1.02,z)-0.08*sstep(-0.45,-1.0,z);
    const zScaleY=0.57-0.11*sstep(0.60,1.02,z)-0.05*sstep(-0.45,-1.0,z);
    const invSX=1/zScaleX,invSY=1/zScaleY;
    const disc=0.5+0.5*Math.cos(z*36);
    const discBone=sstep(0.12,0.38,disc);
    const inAbd=z<-0.08,inRibZ=z>-0.45&&z<0.76,inScapZ=z>0.06&&z<0.76;
    const inTrZ=z>0.28,inBrZ=z>0.12&&z<=0.34,inAscZ=z>0.05&&z<0.44,inDescZ=z<0.47,inSvcZ=z>0.05&&z<0.55,inPaZ=z>0.15&&z<0.36;
    const inNodZ=Math.abs(z-0.02)<0.13,inHlnZ=Math.abs(z-0.04)<0.09,inMetZ=Math.abs(z+0.46)<0.11;

    for(let j=0;j<ny;j++){
      const y=(j+0.5)/ny*2-1,rOff=kOff+j*nx;
      const inCouchY=!isPet&&y>0.60&&y<0.73;
      const yAnt=y<-0.30?sstep(-0.30,-0.55,y):0;
      const yBack=y>0.25?sstep(0.25,0.55,y):0;
      const lungTop=0.78-0.18*y*y;
      const zLungTop=1-sstep(lungTop-0.04,lungTop+0.04,z);

      for(let i=0;i<nx;i++){
        const x=(i+0.5)/nx*2-1;
        /* Kesintisiz kavisli karbon-fiber BT masası */
        if(inCouchY&&Math.abs(x)<0.68){
          const cy=0.630+0.036*(x*x)/0.46,dt=y-cy;
          if(dt>=0&&dt<=0.082){
            const edgeX=sstep(0.64,0.68,Math.abs(x));
            const topRim=1-sstep(0.016,0.024,dt);
            const botRim=sstep(0.058,0.066,dt);
            const shell=Math.max(topRim,botRim,edgeX);
            const vC=lerp(-420,240,shell);
            arr[rOff+i]=lerp(vC,-1000,sstep(0.072,0.082,dt)*Math.max(0,1-edgeX));
            continue;
          }
        }
        /* Hızlı dış kutu atlama */
        const backGroove=yBack?0.052*Math.exp(-x*x/0.020)*yBack:0;
        const antFlat=yAnt?0.030*Math.exp(-x*x/0.14)*yAnt:0;
        const bx=x*invSX,by=(y+backGroove-antFlat)*invSY;
        const br2=bx*bx+by*by;
        if(br2>1.10){arr[rOff+i]=isPet?0:-1000;continue;}

        const bodyR=Math.sqrt(br2);
        const inBody=1-sstep(0.97,1.02,bodyR);
        let hu=-1000,suv=0;
        const fatT=1-sstep(0.84,0.94,bodyR);
        const skinRing=sstep(0.955,0.978,bodyR)*(1-sstep(0.990,1.015,bodyR));
        const pec=y<-0.15?Math.max(1-sstep(0.84,1.08,eDist(x,y,z,-0.34,-0.38,0.20,0.33,0.11,0.48)),
                                   1-sstep(0.84,1.08,eDist(x,y,z, 0.34,-0.38,0.20,0.33,0.11,0.48))):0;
        const para=y>0.22?Math.max(1-sstep(0.78,1.06,eDist(x,y,z,-0.16,0.40,0,0.13,0.11,1.3)),
                                   1-sstep(0.78,1.06,eDist(x,y,z, 0.16,0.40,0,0.13,0.11,1.3))):0;
        const wallMuscle=Math.max(pec,para,sstep(0.75,0.82,bodyR)*(1-sstep(0.855,0.905,bodyR)));

        if(!isPet){
          /* Subkutan yağ içi hafif fibröz bağ dokusu dokusu */
          const septa=0.5+0.5*Math.sin(x*38+y*29+z*17);
          const baseInt=lerp(-108+septa*10,-86,fatT);
          hu=lerp(baseInt,50,wallMuscle*0.92);
          hu=lerp(hu,30,skinRing);
          hu=lerp(-1000,hu,inBody);
        }else{
          suv=inBody*(0.48+0.32*wallMuscle);
        }

        /* 1) Diyafram & Akciğerler (kalp çentiği + yerçekimi gradyanı + bronkovasküler ağaç) */
        const zDiaphR=-0.24+0.12*Math.exp(-((x+0.34)*(x+0.34)/0.14+(y+0.02)*(y+0.02)/0.16));
        const zDiaphL=-0.30+0.10*Math.exp(-((x-0.34)*(x-0.34)/0.14+(y+0.02)*(y+0.02)/0.16));
        const rxH=x*0.95+y*0.31,ryH=y*0.95-x*0.31;
        const heartMask=1-sstep(0.86,1.04,eDist(rxH,ryH,z,0.13,-0.15,-0.02,0.23,0.20,0.25));
        let lung=0;
        if(z>zDiaphL-0.06&&zLungTop>0.01&&Math.abs(x)>0.055){
          const medCut=sstep(0.055,0.11,Math.abs(x));
          if(x<0){
            const lrD=eDist(x,y,z,-0.34,0.02,0.22,0.31,0.36,0.58);
            lung=(1-sstep(0.90,1.02,lrD))*sstep(zDiaphR-0.04,zDiaphR+0.04,z)*zLungTop*medCut;
          }else{
            const llD=eDist(x,y,z,0.34,0.03,0.23,0.30,0.35,0.57);
            lung=(1-sstep(0.90,1.02,llD))*sstep(zDiaphL-0.04,zDiaphL+0.04,z)*zLungTop*medCut*(1-heartMask*0.95);
          }
        }
        if(lung>0.01){
          if(!isPet){
            const grav=-835+52*y;
            const hx=x<0?-0.16:0.16,dx=x-hx,dy=y-0.03,dz=z-0.12;
            const hr=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-4;
            const ang=Math.atan2(dy,dx),angZ=Math.atan2(dz,Math.hypot(dx,dy));
            const br1=Math.sin(ang*7+z*11+hr*8)*Math.cos(angZ*6+hr*22);
            const br2=Math.sin(ang*15-y*16+z*18)*Math.cos(ang*9+x*19);
            const vCore=sstep(0.66,0.92,br1)*Math.exp(-hr*2.2)+0.55*sstep(0.74,0.95,br2)*Math.exp(-hr*1.7);
            const hilar=Math.exp(-hr*hr/0.007)*0.72;
            hu=lerp(hu,grav+Math.min(1,vCore*0.82+hilar)*540,lung);
          }else{
            suv=lerp(suv,0.34,lung);
          }
        }

        /* 2) Trakea & Ana Bronşlar */
        if(inTrZ||inBrZ){
          const inTr=inTrZ?(1-sstep(0.038,0.054,Math.hypot(x-0.01,y+0.02)))*sstep(0.28,0.33,z):0;
          const brR=inBrZ?1-sstep(0.024,0.038,Math.hypot(x+(0.34-z)*0.85,y-0.01+(0.34-z)*0.12)):0;
          const brL=inBrZ?1-sstep(0.024,0.038,Math.hypot(x-(0.34-z)*0.90,y-0.01+(0.34-z)*0.12)):0;
          const airway=Math.max(inTr,brR,brL);
          if(airway>0.01){if(!isPet)hu=lerp(hu,-960,airway);else suv=lerp(suv,0.08,airway);}
        }

        /* 3) Kalp (Asimetrik sol ventrikül hilal miyokardı + kontrastlı odacıklar) & Büyük Damarlar */
        if(heartMask>0.01){
          const hx=rxH-0.13,hy=ryH+0.15,hz=z+0.02;
          const lvD=eDist(hx,hy,hz,0.055,0.015,-0.01,0.115,0.105,0.145);
          const rvD=eDist(hx,hy,hz,-0.08,-0.05,-0.02,0.105,0.085,0.135);
          const myoRing=sstep(0.56,0.72,lvD)*(1-sstep(0.92,1.06,lvD));
          const inChamb=Math.max(1-sstep(0.55,0.68,lvD),1-sstep(0.64,0.80,rvD));
          if(!isPet){
            let hHu=lerp(48,132,inChamb);
            hHu=lerp(hHu,52,myoRing*0.85);
            hu=lerp(hu,hHu,heartMask);
          }else{
            /* Sol lateral-anterior duvarda baskın fizyolojik hilal FDG tutulumu */
            const latBias=0.55+0.45*sstep(-0.08,0.10,hx-hy*0.5);
            suv=lerp(suv,lerp(1.65,4.2*latBias,myoRing),heartMask);
          }
        }
        const ascAo=inAscZ?1-sstep(0.058,0.074,Math.hypot(x-0.02,y+0.11)):0;
        const archAo=Math.abs(z-0.45)<0.10?1-sstep(0.82,1.04,eDist(x,y,z,0.04,0.05,0.45,0.09,0.15,0.07)):0;
        const descAo=inDescZ?1-sstep(0.048,0.064,Math.hypot(x-0.075,y-0.21)):0;
        const svc=inSvcZ?1-sstep(0.038,0.052,Math.hypot(x+0.11,y+0.09)):0;
        const pa=inPaZ?1-sstep(0.048,0.064,Math.hypot(x-0.08,y+0.09)):0;
        const vessel=Math.max(ascAo,archAo,descAo,svc,pa);
        if(vessel>0.01){if(!isPet)hu=lerp(hu,155,vessel);else suv=lerp(suv,1.65,vessel);}

        /* 4) Üst Batın Organları (Karaciğer, Dalak, Mide, Böbrekler) */
        if(inAbd){
          const livD=eDist(x,y,z,-0.28,-0.02,-0.50,0.42,0.34,0.36);
          const liv=(1-sstep(0.88,1.02,livD))*(1-sstep(zDiaphR-0.03,zDiaphR+0.04,z))*(1-sstep(0.14,0.26,x))*fatT;
          if(liv>0.01){
            if(!isPet){const pv=Math.exp(-Math.pow(Math.hypot(x+0.24,y-0.01,z+0.50)-0.08,2)/0.0005)*0.45;hu=lerp(hu,62+pv*52,liv);}
            else suv=lerp(suv,2.40,liv);
          }
          const spl=(1-sstep(0.86,1.02,eDist(x,y,z,0.46,0.14,-0.46,0.17,0.19,0.20)))*(1-sstep(zDiaphL-0.03,zDiaphL+0.04,z))*fatT;
          if(spl>0.01){if(!isPet)hu=lerp(hu,56,spl);else suv=lerp(suv,1.90,spl);}
          const stom=1-sstep(0.86,1.02,eDist(x,y,z,0.22,-0.16,-0.50,0.17,0.14,0.16));
          if(stom>0.01){const airLvl=1-sstep(-0.19,-0.15,y);if(!isPet)hu=lerp(hu,lerp(12,-935,airLvl),stom);else suv=lerp(suv,lerp(0.85,0.08,airLvl),stom);}
          if(z<-0.55){
            const kD=Math.min(eDist(x,y,z,-0.28,0.19,-0.80,0.11,0.12,0.17),eDist(x,y,z,0.28,0.19,-0.76,0.11,0.12,0.17));
            const kid=1-sstep(0.86,1.02,kD);
            if(kid>0.01){const cortex=sstep(0.45,0.68,kD);if(!isPet)hu=lerp(hu,lerp(42,145,cortex),kid);else suv=lerp(suv,lerp(4.7,2.6,cortex),kid);}
          }
        }

        /* 5) Kemikler: Kortikal/Trabeküler Omurga + Spinal Kanal + İnce 3B Kaburgalar + Sternum + Skapula */
        if(y>0.22&&Math.abs(x)<0.26){
          const vbD=Math.hypot(x/0.102,(y-0.34)/0.084);
          const vBody=1-sstep(0.86,1.02,vbD);
          const canalD=Math.hypot(x/0.050,(y-0.432)/0.042);
          const canal=1-sstep(0.80,1.04,canalD);
          const arch=sstep(0.86,1.04,canalD)*(1-sstep(1.36,1.58,canalD));
          const spinous=1-sstep(0.78,1.04,Math.hypot(x/0.025,(y-0.515)/0.072));
          const transv=(1-sstep(0.78,1.04,Math.hypot((x+0.125)/0.060,(y-0.415)/0.022)))+(1-sstep(0.78,1.04,Math.hypot((x-0.125)/0.060,(y-0.415)/0.022)));
          const spineBone=Math.min(1,Math.max(vBody*(0.30+0.70*discBone),arch,spinous,transv));
          if(spineBone>0.01){
            if(!isPet){
              /* Gerçekçi trabeküler süngerimsi kemik (+185 HU) + parlak kortikal kabuk (+760 HU) */
              const cort=Math.max(sstep(0.74,0.92,vbD)*vBody,arch*0.80,spinous*0.75);
              const bHu=lerp(185,760,cort);
              hu=lerp(hu,vBody>0.5?lerp(72,bHu,discBone):bHu,spineBone);
            }else suv=lerp(suv,1.35,spineBone);
          }
          if(canal>0.01&&!isPet)hu=lerp(hu,18,canal);
        }
        if(y<-0.42&&Math.abs(x)<0.10){
          const stern=1-sstep(0.80,1.02,eDist(x,y,z,0,-0.485,0.24,0.068,0.024,0.42));
          if(stern>0.01){if(!isPet)hu=lerp(hu,520,stern);else suv=lerp(suv,1.25,stern);}
        }
        /* İnce ve ayrık 3B eğimli kaburgalar */
        if(!isPet&&inRibZ&&bodyR>0.75&&bodyR<0.86&&Math.abs(x)>0.12&&y<0.46){
          const ribBand=sstep(0.765,0.792,bodyR)*(1-sstep(0.818,0.845,bodyR));
          const rib=ribBand*sstep(0.68,0.92,Math.cos(z*38+y*13.5));
          if(rib>0.01)hu=lerp(hu,680,rib);
        }
        /* Skapulalar (ince arka omuz kemikleri) */
        if(!isPet&&inScapZ&&y>0.36&&Math.abs(x)>0.32){
          const sc=x<0?1-sstep(0.76,1.02,eDist(x,y,z,-0.52,0.44-0.12*(x+0.52),0.40,0.16,0.018,0.32))
                      :1-sstep(0.76,1.02,eDist(x,y,z, 0.52,0.44+0.12*(x-0.52),0.40,0.16,0.018,0.32));
          if(sc>0.01)hu=lerp(hu,660,sc);
        }

        /* 6) Klinik Hipermetabolik Lezyonlar */
        if(inNodZ&&x<-0.26&&x>-0.58&&Math.abs(y+0.03)<0.16){
          const lx=x+0.42,ly=y+0.03,lz=z-0.02,lr=Math.sqrt(lx*lx+ly*ly+lz*lz);
          const a1=Math.atan2(ly,lx),spik=1+0.16*Math.sin(a1*3+0.8)+0.12*Math.cos(a1*7-lz*18)+0.09*Math.sin(a1*11+lz*26);
          const nod=1-sstep(0.062*spik,0.086*spik,lr);
          if(nod>0.01){
            const core=1-sstep(0.0,0.038,lr);
            if(!isPet)hu=lerp(hu,lerp(48,18,core*0.72),nod);
            else suv=lerp(suv,lerp(11.4,7.4,core*0.48),nod);
          }
        }
        if(inHlnZ&&x<-0.09&&x>-0.27&&Math.abs(y-0.04)<0.10){
          const hln=1-sstep(0.75,1.05,eDist(x,y,z,-0.18,0.04,0.04,0.048,0.044,0.052));
          if(hln>0.01){if(!isPet)hu=lerp(hu,48,hln);else suv=lerp(suv,6.8,hln);}
        }
        if(inMetZ&&x<-0.20&&x>-0.48&&Math.abs(y-0.08)<0.12){
          const met=1-sstep(0.78,1.05,eDist(x,y,z,-0.34,0.08,-0.46,0.066,0.062,0.070));
          if(met>0.01){if(!isPet)hu=lerp(hu,32,met);else suv=lerp(suv,8.0,met);}
        }

        arr[rOff+i]=isPet?suv:hu;
      }
    }
  }

  /* BT Hacmi: 192×192×96 (1,67×1,67×3,0 mm) — önce PSF kenar yumuşatma, sonra gerçekçi BT B30f kuantum greni */
  const cNx=192,cNy=192,cNz=96,cNxy=cNx*cNy;
  const ctF=new Float32Array(cNxy*cNz);
  for(let k=0;k<cNz;k++)evalSlice(ctF,cNx,cNy,k,(k+0.5)/cNz*2-1,false);
  blur2D(ctF,cNx,cNy,cNz,1);
  const ctData=new Int16Array(ctF.length);
  for(let i=0;i<ctF.length;i++){
    const v=ctF[i],g=v>-970?(rnd()+rnd())*16:rnd()*6;
    ctData[i]=Math.max(-1024,Math.min(3071,Math.round(v+g)));
  }
  const ct=phantomVol(cNx,cNy,cNz,320/cNx,320/cNy,3,[0,0],ctData,1,'CT','Örnek BT (yapay veri)',40,400);

  /* Eşleşik FDG-PET Hacmi: 128×128×48 (2,5×2,5×6,0 mm) — gerçekçi OSEM 3B PSF & Poisson doku */
  const pNx=128,pNy=128,pNz=48,pNxy=pNx*pNy;
  const petF=new Float32Array(pNxy*pNz);
  for(let k=0;k<pNz;k++)evalSlice(petF,pNx,pNy,k,(k+0.5)/pNz*2-1,true);
  for(let i=0;i<petF.length;i++){const s=petF[i];if(s>0)petF[i]=Math.max(0,s*(1+rnd()*0.26));}
  blur2D(petF,pNx,pNy,pNz,2);
  blurZ(petF,pNx,pNy,pNz);
  const petData=new Int16Array(petF.length);
  for(let i=0;i<petF.length;i++)petData[i]=Math.max(0,Math.round(petF[i]*100));
  const pet=phantomVol(pNx,pNy,pNz,320/pNx,320/pNy,6,[320/pNx/2-320/cNx/2,1.5],petData,0.01,'PT','Örnek PET (yapay veri)',3.5,7.0);

  return [
    {name:'BT · Örnek fantom (yapay veri)',desc:'Örnek BT (yapay veri)',snum:1,n:ct.nz,vol:ct,markers:[],entries:null,mod:'CT'},
    {name:'PET · Örnek fantom (yapay veri)',desc:'Örnek PET (yapay veri)',snum:2,n:pet.nz,vol:pet,markers:[],entries:null,mod:'PT'}
  ];
}
