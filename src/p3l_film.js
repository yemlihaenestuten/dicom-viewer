/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.9 Tomoterapi film QA (TG-148, RITG148+ testlerine karşılık) =====
   Film taraması: sıkıştırmasız TIFF (8/16 bit, gri ya da RGB). Kırmızı kanal kullanılır, kararma = 1 − değer / arka plan (%99'luk değer).
   Testler: ışın düzlemi ve çene dönmesi (Beam Planarity / Jaw Twist), alan merkezi ve çene ayarı (Field Center vs Jaw Setting), MLC dönmesi ve dönme merkezi (MLC Twist / Center of Rotation), tavan lazeri (Overhead Laser).
   Yöntemler ve RIT ile karşılaştırma: masaüstü rehberi 18c. */
const FILM={list:[],cur:-1,test:'bp',dist:23,sad:85,gantry:'',mirror:true,mode:'',res:null,inst:'',phys:'',cmt:''};
const FILM_TESTS=[['bp','Işın düzlemi ve çene dönmesi (Beam Planarity / Jaw Twist)'],['fc','Alan merkezi ve çene ayarı (Field Center vs Jaw Setting)'],['mlc','MLC dönmesi ve dönme merkezi (MLC Twist / Center of Rotation)'],['las','Tavan lazeri (Overhead Laser)']];
const FILM_TOL={bp:[0.5,0.5],fc:[0.5],mlc:[1.5,0.5],las:[1,0.3]};

/* --- TIFF okuyucu (sıkıştırmasız) --- */
function readTIFF(buf){
  if(buf.byteLength<8)throw new Error(TX('TIFF dosyası tanınmadı.'));
  const dv=new DataView(buf),le=dv.getUint16(0)===0x4949;
  const u16=o=>dv.getUint16(o,le),u32=o=>dv.getUint32(o,le);
  if(u16(2)!==42)throw new Error(TX('TIFF dosyası tanınmadı.'));
  const off=u32(4),n=u16(off),T={};
  const sz={1:1,2:1,3:2,4:4,5:8,16:8};
  for(let i=0;i<n;i++){
    const e=off+2+12*i,tag=u16(e),ty=u16(e+2),c=u32(e+4),bytes=(sz[ty]||1)*c,p=bytes<=4?e+8:u32(e+8),v=[];
    const lim=(tag===273||tag===279)?c:Math.min(c,4096);
    for(let k=0;k<lim;k++){
      if(ty===3)v.push(u16(p+2*k));else if(ty===4)v.push(u32(p+4*k));else if(ty===5)v.push(u32(p+8*k)/(u32(p+8*k+4)||1));else if(ty===1||ty===2)v.push(dv.getUint8(p+k));
    }
    T[tag]=v;
  }
  if(!T[256]||!T[257]||!T[273]||!T[279])throw new Error(TX('Bu TIFF düzeni desteklenmiyor.'));
  const W=T[256][0],H=T[257][0],bps=(T[258]||[8])[0],spp=(T[277]||[1])[0],comp=(T[259]||[1])[0],planar=(T[284]||[1])[0];
  if(comp!==1)throw new Error(TX('Sıkıştırılmış TIFF desteklenmiyor. Filmi sıkıştırmasız TIFF olarak kaydedin.'));
  if(planar!==1||(bps!==8&&bps!==16))throw new Error(TX('Bu TIFF düzeni desteklenmiyor.'));
  const offs=T[273],cnts=T[279],ch=Math.min(spp,3)===3?0:0,R=new Float32Array(W*H);
  const bpp=bps/8,row=W*spp*bpp;let k=0;
  for(let s=0;s<offs.length&&k<W*H;s++){
    const o0=offs[s],len=cnts[s];
    for(let b=0;b+bpp*spp<=len&&k<W*H;b+=bpp*spp){const o=o0+b+ch*bpp;R[k++]=bps===16?dv.getUint16(o,le):dv.getUint8(o);}
  }
  void row;
  const dpi=T[282]?T[282][0]:72,unit=(T[296]||[2])[0];
  return {W,H,R,px:unit===3?10/dpi:25.4/dpi,dpi:unit===3?dpi*2.54:dpi,spp,bps};
}
function filmAdd(name,buf){
  const t=readTIFF(buf instanceof ArrayBuffer?buf:buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
  /* arka plan ve kararma */
  const s=Float32Array.from(t.R).sort(),bg=s[Math.floor(s.length*0.99)]||1,d=new Float32Array(t.R.length);let mx=0;
  for(let i=0;i<d.length;i++){const v=1-t.R[i]/bg;d[i]=v>0?v:0;if(d[i]>mx)mx=d[i];}
  const f=Object.assign(t,{name:name.split('/').pop(),d,max:mx,marks:{t:[],s:[]}});
  /* ada göre test tahmini */
  const nm=f.name.toLowerCase();
  f.test=/mlc|34|35/.test(nm)?'mlc':/33/.test(nm)?'fc':/40|laser|lazer/.test(nm)?'las':'bp';
  FILM.list.push(f);FILM.cur=FILM.list.length-1;FILM.test=f.test;FILM.res=null;return f;
}

/* --- yardımcılar: yarı yükseklik kenarları (doğrusal ara değer) --- */
function fEdges(p,frac){
  let m=0;for(const v of p)if(v>m)m=v;const h=m*(frac||0.5);let l=-1,r=-1;
  for(let i=0;i<p.length;i++)if(p[i]>=h){if(l<0)l=i;r=i;}
  if(l<0)return null;
  const lx=l>0?l-1+(h-p[l-1])/((p[l]-p[l-1])||1):l,rx=r<p.length-1?r+(p[r]-h)/((p[r]-p[r+1])||1):r;
  return [lx,rx,m];
}
function polyfit1(x,y){let n=x.length,sx=0,sy=0,sxx=0,sxy=0;for(let i=0;i<n;i++){sx+=x[i];sy+=y[i];sxx+=x[i]*x[i];sxy+=x[i]*y[i];}const b=(n*sxy-sx*sy)/((n*sxx-sx*sx)||1);return [b,(sy-b*sx)/n];}
const pAt=(k,x)=>k[0]*x+k[1],deg=r=>r*180/Math.PI;
/* filmi "satır = uzun eksen boyunca konum" olacak şekilde okuyan erişim: tr=true ise eksenler yer değiştirir */
function fView(f,tr){const W=tr?f.H:f.W,H=tr?f.W:f.H;return {W,H,at:(y,x)=>tr?f.d[x*f.W+y]:f.d[y*f.W+x]};}
function fRowProfile(v,y,avg){const p=new Float32Array(v.W),a=Math.max(0,y-avg),b=Math.min(v.H-1,y+avg),n=b-a+1;for(let yy=a;yy<=b;yy++)for(let x=0;x<v.W;x++)p[x]+=v.at(yy,x)/n;return p;}
/* her satır için merkez ve genişlik (mm) */
function fCenters(f,tr,avg,maxW){
  const v=fView(f,tr),c=new Float64Array(v.H).fill(NaN),w=new Float64Array(v.H).fill(NaN);
  for(let y=0;y<v.H;y++){const p=fRowProfile(v,y,avg||0),e=fEdges(p,0.5);if(!e||e[2]<0.3*f.max)continue;const ww=(e[1]-e[0])*f.px;if(maxW&&ww>maxW)continue;c[y]=(e[0]+e[1])/2*f.px;w[y]=ww;}
  return {v,c,w};
}
const nanMed=a=>{const b=a.filter(x=>x===x).sort((p,q)=>p-q);return b.length?b[b.length>>1]:NaN;};

/* --- 31-32: ışın düzlemi ve çene dönmesi --- */
function filmBP(f){
  const tr=f.W>f.H,{v,c,w}=fCenters(f,tr,2,25),px=f.px,H=v.H;
  /* birleşme: iki yanındaki 40 satırın medyan genişliği en çok değişen yer */
  let best=0,kb=-1;
  for(let k=60;k<H-60;k++){const L=Array.from(w.slice(k-40,k)),Rr=Array.from(w.slice(k,k+40));if(L.filter(x=>x!==x).length>10||Rr.filter(x=>x!==x).length>10)continue;const dd=Math.abs(nanMed(L)-nanMed(Rr));if(dd>best){best=dd;kb=k;}}
  if(kb<0||best<2)throw new Error(TX('Filmde iki pozlama (0° ve 180°) bulunamadı.'));
  const idxOK=[];for(let y=0;y<H;y++)if(c[y]===c[y])idxOK.push(y);
  const half=(lo,hi)=>{let id=idxOK.filter(y=>y>=lo&&y<=hi);const n=id.length;id=id.slice(Math.floor(n*.05),Math.ceil(n*.95));
    let k=polyfit1(id.map(y=>y*px),id.map(y=>c[y]));const r=id.map(y=>c[y]-pAt(k,y*px)),sd=Math.sqrt(r.reduce((s,x)=>s+x*x,0)/r.length)||1e-9;
    id=id.filter((y,i)=>Math.abs(r[i])<3*sd);k=polyfit1(id.map(y=>y*px),id.map(y=>c[y]));return {id,k,w:id.reduce((s,y)=>s+w[y],0)/id.length};};
  const A=half(idxOK[0],kb-10),B=half(kb+10,idxOK[idxOK.length-1]),wideA=A.w>B.w,G0=wideA?A:B,G18=wideA?B:A;
  const yb=kb*px,F=FILM.sad/(2*FILM.dist),sgn=filmSign(tr);
  const offFilm=pAt(G0.k,yb)-pAt(G18.k,yb),off=sgn*offFilm*F;
  const twist=sgn*(deg(Math.atan(G0.k[0]))-deg(Math.atan(G18.k[0])))/2;
  return {test:'bp',tr,kb,G0,G18,off,offFilm,twist,F,yb,wG0:G0.w,wG18:G18.w,
    rows:[['Çene kayması, izomerkeze izdüşmüş (IEC Y)',fmtMM(off),FILM_TOL.bp[0]+' mm',Math.abs(off)<=FILM_TOL.bp[0],'±0,1 mm'],
          ['Çene dönmesi',fmtDeg(twist),FILM_TOL.bp[1]+'°',Math.abs(twist)<=FILM_TOL.bp[1],''],
          ['Filmdeki kayma (0° − 180°)',fmtMM(sgn*offFilm),'','',''],
          ['Film-izomerkez mesafesi (IEC Z)',FILM.dist.toFixed(1)+' cm','','',''],
          ['Pozlama genişliği 0° / 180°',G0.w.toFixed(2)+' / '+G18.w.toFixed(2)+' mm','','','']]};
}
/* işaret: kullanıcı gantri tarafını seçer; ölçülen merkez koordinatı o yöne artıyorsa + */
function filmSign(tr){const g=FILM.gantry;if(!g)return 1;
  /* tr=false: şerit dikey, merkez x yönünde (sağ +); tr=true: şerit yatay, merkez y yönünde (aşağı +) */
  if(!tr)return g==='right'?1:g==='left'?-1:1;return g==='bottom'?1:g==='top'?-1:1;}
const fmtMM=x=>(x>=0?'+':'')+x.toFixed(2)+' mm',fmtDeg=x=>(x>=0?'+':'')+x.toFixed(2)+'°';

/* --- 34-35: MLC --- */
function filmSegs(p,frac){let m=0;for(const v of p)if(v>m)m=v;const out=[];let i=0;while(i<p.length){if(p[i]>=m*frac){let j=i;while(j<p.length&&p[j]>=m*frac)j++;out.push([i,j]);i=j;}else i++;}return out;}
function filmMLC(f){
  let tr=false,v=fView(f,false);
  const colMean=v=>{const p=new Float32Array(v.W);for(let y=0;y<v.H;y++)for(let x=0;x<v.W;x++)p[x]+=v.at(y,x)/v.H;return p;};
  let bars=filmSegs(colMean(v),0.5);if(bars.length!==3){tr=true;v=fView(f,true);bars=filmSegs(colMean(v),0.5);}
  if(bars.length!==3)throw new Error(TX('Filmde üç MLC pozlaması bulunamadı.'));
  const rowMean=new Float32Array(v.H);for(let y=0;y<v.H;y++){let s=0;for(let x=0;x<v.W;x++)s+=v.at(y,x);rowMean[y]=s/v.W;}
  const seg=filmSegs(rowMean,0.5).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0],L=seg[1]-seg[0],y0=seg[0]+Math.floor(.2*L),y1=seg[1]-Math.floor(.2*L);
  const cents=bars.map(([a0,a1])=>{const lo=Math.max(0,a0-15),hi=Math.min(v.W,a1+15),ys=[],cs=[];
    for(let y=y0;y<y1;y++){const p=new Float32Array(hi-lo);for(let x=lo;x<hi;x++)p[x-lo]=v.at(y,x);const e=fEdges(p,0.5);if(!e)continue;ys.push(y*f.px);cs.push((lo+(e[0]+e[1])/2)*f.px);}
    const k=polyfit1(ys,cs);return {c:cs.reduce((s,x)=>s+x,0)/cs.length,ang:deg(Math.atan(k[0]))};});
  let [l,cc,r]=cents;if(FILM.mirror){[l,r]=[r,l];}
  const dl=Math.abs(cc.c-l.c),dr=Math.abs(r.c-cc.c),off=(dr-dl)/2,tw=((l.ang+r.ang)/2-cc.ang)/2;
  return {test:'mlc',tr,bars,cents,off,
    rows:[['MLC kayması (fiziksel, IEC X)',fmtMM(off),FILM_TOL.mlc[0]+' mm',Math.abs(off)<=FILM_TOL.mlc[0],''],
          ['Sol pozlama – orta pozlama',dl.toFixed(2)+' mm','','',''],['Sağ pozlama – orta pozlama',dr.toFixed(2)+' mm','','',''],
          ['MLC dönmesi (fiziksel)',fmtDeg(tw),FILM_TOL.mlc[1]+'°',Math.abs(tw)<=FILM_TOL.mlc[1],'doğrulanmadı']]};
}

/* --- 33: alan merkezi ve çene ayarı --- */
function filmFC(f){
  const tr=f.W>f.H,{v,c,w}=fCenters(f,tr,0,0),H=v.H,px=f.px,regs=[];let st=-1;
  for(let y=0;y<H;y++){
    if(w[y]!==w[y]){if(st>=0){regs.push([st,y]);st=-1;}continue;}
    if(st<0){st=y;continue;}
    const prev=nanMed(Array.from(w.slice(Math.max(st,y-6),y)));if(Math.abs(w[y]-prev)>4){regs.push([st,y]);st=y;}
  }
  if(st>=0)regs.push([st,H]);
  const R=regs.filter(r=>(r[1]-r[0])*px>8);if(R.length<2)throw new Error(TX('Filmde ayrı pozlama bölgeleri bulunamadı.'));
  const cs=R.map(([a,b])=>{const m=b-a,s=[];for(let y=a+(m>>2);y<b-(m>>2);y++)if(c[y]===c[y])s.push(c[y]);return s.reduce((p,q)=>p+q,0)/s.length;});
  const yc=R.map(([a,b])=>(a+b)/2*px),ws=R.map(([a,b])=>nanMed(Array.from(w.slice(a,b))));
  const k=polyfit1(yc,cs),sg=filmSign(tr),res=cs.map((x,i)=>x-pAt(k,yc[i])),mean=res.reduce((s,x)=>s+x,0)/res.length,dev=res.map(x=>sg*(x-mean));
  const maxd=Math.max(...dev)-Math.min(...dev),wmax=Math.max(...ws);
  const lab=x=>x>0.7*wmax?'5,0 cm':x>0.4*wmax?'2,5 cm':'1,0 cm';
  return {test:'fc',tr,R,cs,yc,ws,k,dev,maxd,
    rows:[['İki alan merkezi arası en büyük fark (IEC Y)',maxd.toFixed(2)+' mm',FILM_TOL.fc[0]+' mm',maxd<=FILM_TOL.fc[0],''],
      ...dev.map((x,i)=>[()=>`${TX('Alan')} ${i+1} (${lab(ws[i])}) ${TX('merkez − ortalama')}`,fmtMM(x),'','',''])]};
}

/* --- 40: tavan lazeri (işaretler kullanıcı tarafından tıklanır, mm) --- */
function filmLAS(f){
  const tr=f.W>f.H,{v,c,w}=fCenters(f,tr,2,20),px=f.px,ok=[];for(let y=0;y<v.H;y++)if(c[y]===c[y])ok.push(y);
  const L=ok[ok.length-1]-ok[0],core=ok.filter(y=>y>ok[0]+.1*L&&y<ok[ok.length-1]-.1*L),k=polyfit1(core.map(y=>y*px),core.map(y=>c[y]));
  /* şerit uçları: merkez çizgisi üzerindeki kararmanın %50'si */
  const along=new Float32Array(v.H);for(let y=0;y<v.H;y++){const x=Math.round(pAt(k,y*px)/px);let s=0,n=0;for(let dx=-3;dx<=3;dx++){if(x+dx>=0&&x+dx<v.W){s+=v.at(y,x+dx);n++;}}along[y]=n?s/n:0;}
  const e=fEdges(along,0.5);if(!e)throw new Error(TX('Pozlama bulunamadı.'));
  const yc=(e[0]+e[1])/2*px,xc=pAt(k,yc);
  /* tıklanan işaretler görüntü koordinatında (mm); "uzun eksen" görünümüne çevir */
  const toV=p=>tr?[p[1],p[0]]:[p[0],p[1]];   /* [x(dik), y(uzun)] */
  const T=f.marks.t.map(toV),Sg=f.marks.s.map(toV);
  if(T.length<2)throw new Error(TX('Enine lazer için iki işaret tıklayın (pozlamanın iki ucunda).'));
  /* enine lazer çizgisi: uzun eksen boyunca giden doğru x = a*y + b */
  const a=(T[1][0]-T[0][0])/((T[1][1]-T[0][1])||1e-9),b=T[0][0]-a*T[0][1];
  const sg=filmSign(tr),offY=sg*(xc-(a*yc+b))*Math.cos(Math.atan(a));
  const rot=deg(Math.atan(a)-Math.atan(k[0]));
  const rows=[['Pozlama merkezi − enine lazer (IEC Y)',fmtMM(offY),FILM_TOL.las[0]+' mm',Math.abs(offY)<=FILM_TOL.las[0],''],
    ['Enine lazerin pozlamaya göre dönmesi',fmtDeg(rot),FILM_TOL.las[1]+'°',Math.abs(rot)<=FILM_TOL.las[1],'']];
  let offX=null;
  if(Sg.length>=2){const m=(Sg[1][1]-Sg[0][1])/((Sg[1][0]-Sg[0][0])||1e-9),yS=Sg[0][1]+m*(xc-Sg[0][0]);offX=(yS-yc);rows.push(['Pozlama merkezi − sagital lazer (IEC X)',fmtMM(offX),FILM_TOL.las[0]+' mm',Math.abs(offX)<=FILM_TOL.las[0],'işaret yönü doğrulanmadı']);}
  return {test:'las',tr,k,yc,xc,e:[e[0]*px,e[1]*px],offY,rot,offX,rows};
}

/* tıklanan noktayı çevresindeki koyu mürekkep işaretinin ağırlık merkezine oturtur (3 mm yarıçap) */
function filmSnap(f,p){
  const r=Math.ceil(3/f.px),cx=Math.round(p[0]/f.px),cy=Math.round(p[1]/f.px);let mx=0;
  for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){if(x<0||y<0||x>=f.W||y>=f.H)continue;const v=f.d[y*f.W+x];if(v>mx)mx=v;}
  if(mx<0.15)return p;const th=0.6*mx;let sx=0,sy=0,sw=0;
  for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){if(x<0||y<0||x>=f.W||y>=f.H||(x-cx)**2+(y-cy)**2>r*r)continue;const v=f.d[y*f.W+x];if(v>=th){sx+=x*v;sy+=y*v;sw+=v;}}
  return sw?[sx/sw*f.px,sy/sw*f.px]:p;
}
/* --- çizim: film gri, sonuç katmanları --- */
function filmDraw(cv,f,R){
  const x=cv.getContext('2d'),s=Math.min(cv.width/f.W,cv.height/f.H),W=Math.round(f.W*s),H=Math.round(f.H*s);
  x.fillStyle='#111';x.fillRect(0,0,cv.width,cv.height);
  let tmp=f._cv;
  if(!tmp){const id=x.createImageData(f.W,f.H),m=f.max||1;for(let i=0;i<f.d.length;i++){const g=255-Math.min(255,f.d[i]/m*255);id.data[4*i]=id.data[4*i+1]=id.data[4*i+2]=g;id.data[4*i+3]=255;}
    tmp=document.createElement('canvas');tmp.width=f.W;tmp.height=f.H;tmp.getContext('2d').putImageData(id,0,0);f._cv=tmp;}
  const ox=(cv.width-W)/2,oy=(cv.height-H)/2;x.imageSmoothingEnabled=true;x.drawImage(tmp,ox,oy,W,H);
  const P=(xm,ym)=>[ox+xm/f.px*s,oy+ym/f.px*s],Pv=(tr,dik,uzun)=>tr?P(uzun,dik):P(dik,uzun);
  cv._map={ox,oy,s,f};
  x.lineWidth=1.5;
  if(R&&R.test==='bp'){for(const [G,col] of [[R.G0,'#ff5a5a'],[R.G18,'#3fa9ff']]){const y0=G.id[0]*f.px,y1=G.id[G.id.length-1]*f.px;x.strokeStyle=col;x.beginPath();x.moveTo(...Pv(R.tr,pAt(G.k,y0),y0));x.lineTo(...Pv(R.tr,pAt(G.k,y1),y1));x.stroke();}
    x.strokeStyle='#ffd34d';x.setLineDash([4,3]);const a=Pv(R.tr,0,R.yb),b=Pv(R.tr,(R.tr?f.H:f.W)*f.px,R.yb);x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();x.setLineDash([]);}
  if(R&&R.test==='fc'){x.strokeStyle='#ffd34d';R.R.forEach(([a,b],i)=>{const y=(a+b)/2*f.px,p=Pv(R.tr,R.cs[i],y);x.beginPath();x.arc(p[0],p[1],4,0,7);x.stroke();});
    const y0=R.yc[0],y1=R.yc[R.yc.length-1];x.strokeStyle='#3fa9ff';x.beginPath();x.moveTo(...Pv(R.tr,pAt(R.k,y0),y0));x.lineTo(...Pv(R.tr,pAt(R.k,y1),y1));x.stroke();}
  if(R&&R.test==='mlc'){x.strokeStyle='#ffd34d';const v=fView(f,R.tr);R.cents.forEach(cn=>{const a=Pv(R.tr,cn.c,0),b=Pv(R.tr,cn.c,v.H*f.px);x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();});}
  if(R&&R.test==='las'){x.strokeStyle='#3fa9ff';const y0=R.e[0],y1=R.e[1];x.beginPath();x.moveTo(...Pv(R.tr,pAt(R.k,y0),y0));x.lineTo(...Pv(R.tr,pAt(R.k,y1),y1));x.stroke();const c=Pv(R.tr,R.xc,R.yc);x.strokeStyle='#ffd34d';x.beginPath();x.arc(c[0],c[1],5,0,7);x.stroke();}
  /* işaretler */
  for(const [arr,col] of [[f.marks.t,'#ff3b3b'],[f.marks.s,'#2ee66b']]){
    if(arr.length===2){x.strokeStyle=col;x.setLineDash([5,4]);const a=P(...arr[0]),b=P(...arr[1]),dx=b[0]-a[0],dy=b[1]-a[1];x.beginPath();x.moveTo(a[0]-dx*.1,a[1]-dy*.1);x.lineTo(b[0]+dx*.1,b[1]+dy*.1);x.stroke();x.setLineDash([]);}
    arr.forEach(p=>{const q=P(...p);x.strokeStyle=col;x.lineWidth=2;x.beginPath();x.moveTo(q[0]-6,q[1]);x.lineTo(q[0]+6,q[1]);x.moveTo(q[0],q[1]-6);x.lineTo(q[0],q[1]+6);x.stroke();x.lineWidth=1.5;});
  }
  /* işaret girerken imlecin çevresi 4 kat büyütülür (sol üst köşe) */
  if(cv._hover&&FILM.mode){const [hx,hy]=cv._hover,Z=4,S=150,src=S/Z/s;
    x.save();x.fillStyle='#000';x.fillRect(6,6,S+4,S+4);x.imageSmoothingEnabled=false;
    x.drawImage(tmp,(hx-ox)/s-src/2,(hy-oy)/s-src/2,src,src,8,8,S,S);
    x.strokeStyle='#ffd34d';x.lineWidth=1;x.beginPath();x.moveTo(8+S/2,8);x.lineTo(8+S/2,8+S);x.moveTo(8,8+S/2);x.lineTo(8+S,8+S/2);x.stroke();x.strokeRect(7,7,S+2,S+2);x.restore();}
}

/* --- pencere --- */
function filmWin(){
  const w=mkWin('filmWin','Film QA (Tomoterapi)',980);w.querySelector('h2').textContent=TX('Film QA (Tomoterapi)');
  w.querySelector('.sub').textContent=TX('Tomoterapi film testleri (TG-148): film taraması (TIFF) açılır, test seçilir, sonuç toleransla karşılaştırılır. Lazer testinde işaretler film üzerinde tıklanarak girilir.');
  const b=w.querySelector('.wbody'),O=FILM,f=O.list[O.cur];
  const opt=(v,t,cur)=>`<option value="${v}" ${String(cur)===String(v)?'selected':''}>${esc(TX(t))}</option>`;
  b.innerHTML=`<div class="row"><label>${esc(TX('Film'))} <select id="fmF">${O.list.length?O.list.map((x,i)=>`<option value="${i}" ${i===O.cur?'selected':''}>${esc(x.name)} · ${x.W}×${x.H} · ${x.px.toFixed(3)} mm</option>`).join(''):`<option value="">${esc(TX('Film yok'))}</option>`}</select></label>
<label class="btn" for="fmFile">${esc(TX('Film ekle (TIFF)'))}</label><input id="fmFile" type="file" accept=".tif,.tiff" multiple hidden>
<label>${esc(TX('Test'))} <select id="fmT">${FILM_TESTS.map(([v,t])=>opt(v,t,O.test)).join('')}</select></label></div>
<div class="row"><label>${esc(TX('Gantri tarafı (filmdeki ok)'))} <select id="fmG">${opt('','Seçilmedi',O.gantry)}${opt('top','Üst',O.gantry)}${opt('bottom','Alt',O.gantry)}${opt('left','Sol',O.gantry)}${opt('right','Sağ',O.gantry)}</select></label>
<label class="chk"><input type="checkbox" id="fmM" ${O.mirror?'checked':''}> ${esc(TX('Film yüzü cama bakarak tarandı (aynalı)'))}</label>
<label id="fmDL">${esc(TX('Film-izomerkez mesafesi'))} <input id="fmD" type="number" step="0.5" value="${O.dist}" style="width:64px"> cm</label>
<label>SAD <input id="fmS" type="number" step="1" value="${O.sad}" style="width:64px"> cm</label></div>
<div class="row" id="fmLasRow"><span class="menuhint">${esc(TX('İşaret girmek için düğmeye basıp film üzerinde tıklayın:'))}</span>
<button class="btn" type="button" id="fmMT">${esc(TX('Enine lazer işaretleri (2)'))}</button><button class="btn" type="button" id="fmMS">${esc(TX('Sagital lazer işaretleri (2)'))}</button><button class="btn" type="button" id="fmMC">${esc(TX('İşaretleri temizle'))}</button></div>
<div class="row"><button class="btn go" type="button" id="fmGo">${esc(TX('Analiz et'))}</button><button class="btn" type="button" id="fmRep" ${O.res?'':'disabled'}>${esc(TX('Rapor'))}</button>
<label>${esc(TX('Kurum'))} <input id="fmI" type="text" value="${esc(O.inst)}" style="width:140px"></label><label>${esc(TX('Fizikçi'))} <input id="fmP" type="text" value="${esc(O.phys)}" style="width:140px"></label><label>${esc(TX('Not'))} <input id="fmC" type="text" value="${esc(O.cmt)}" style="width:160px"></label></div>
<div class="filmwrap"><canvas id="fmCv" width="620" height="560"></canvas><div id="fmOut"></div></div>
<p class="menuhint">${esc(TX('Yöntem: kırmızı kanal, kararma = 1 − değer / arka plan; kenarlar yarı yükseklikten. Işın düzleminde 0° ve 180° yarılarına doğru oturtulur, birleşme yerindeki fark × SAD / (2 × mesafe) ile izomerkeze izdüşer; çene dönmesi iki doğru arasındaki açının yarısıdır. MLC kayması iki yan pozlamanın orta pozlamaya uzaklıkları farkının yarısıdır. 72-75 dpi taramada RIT ile fark ışın düzleminde yaklaşık ±0,1 mm, MLC ve alan merkezinde 0,03-0,06 mm bulundu; sınıra yakın sonuçları RIT ile teyit edin.'))}</p>`;
  const $q=s=>b.querySelector(s),rd=()=>{O.cur=$q('#fmF').value===''?-1:+$q('#fmF').value;O.test=$q('#fmT').value;O.gantry=$q('#fmG').value;O.mirror=$q('#fmM').checked;O.dist=+$q('#fmD').value||23;O.sad=+$q('#fmS').value||85;O.inst=$q('#fmI').value;O.phys=$q('#fmP').value;O.cmt=$q('#fmC').value;};
  const vis=()=>{$q('#fmLasRow').style.display=$q('#fmT').value==='las'?'':'none';$q('#fmDL').style.display=$q('#fmT').value==='bp'?'':'none';
    $q('#fmMT').classList.toggle('on',O.mode==='t');$q('#fmMS').classList.toggle('on',O.mode==='s');};
  vis();
  const cv=$q('#fmCv'),draw=()=>{const ff=O.list[O.cur];if(ff)filmDraw(cv,ff,O.res&&O.res.film===ff?O.res:null);else{const x=cv.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,cv.width,cv.height);}};
  $q('#fmFile').onchange=async e=>{const l=[...e.target.files];e.target.value='';for(const fl of l){try{filmAdd(fl.name,await readFileBuf(fl));}catch(err){setStatus(fl.name+': '+err.message,true);}}filmWin();};
  $q('#fmF').onchange=()=>{rd();const ff=O.list[O.cur];if(ff)O.test=ff.test;O.res=null;filmWin();};
  $q('#fmT').onchange=()=>{rd();const ff=O.list[O.cur];if(ff)ff.test=O.test;O.res=null;$q('#fmRep').disabled=true;vis();draw();$q('#fmOut').innerHTML='';};
  $q('#fmMT').onclick=()=>{O.mode=O.mode==='t'?'':'t';vis();};$q('#fmMS').onclick=()=>{O.mode=O.mode==='s'?'':'s';vis();};
  $q('#fmMC').onclick=()=>{const ff=O.list[O.cur];if(ff){ff.marks={t:[],s:[]};O.res=null;$q('#fmRep').disabled=true;$q('#fmOut').innerHTML='';draw();}};
  cv.onclick=e=>{const ff=O.list[O.cur],m=cv._map;if(!ff||!m||!O.mode)return;const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)*cv.width/r.width,Y=(e.clientY-r.top)*cv.height/r.height;
    const p=filmSnap(ff,[(X-m.ox)/m.s*ff.px,(Y-m.oy)/m.s*ff.px]),arr=ff.marks[O.mode];if(arr.length>=2)arr.length=0;arr.push(p);if(arr.length===2)O.mode='';vis();draw();};
  cv.onmousemove=e=>{if(!O.mode)return;const r=cv.getBoundingClientRect();cv._hover=[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];draw();};
  cv.onmouseleave=()=>{cv._hover=null;draw();};
  $q('#fmGo').onclick=()=>{rd();const ff=O.list[O.cur];if(!ff){setStatus(TX('Önce film (TIFF) yükleyin.'),true);return;}
    try{const R=({bp:filmBP,fc:filmFC,mlc:filmMLC,las:filmLAS})[O.test](ff);R.film=ff;R.o={dist:O.dist,sad:O.sad,gantry:O.gantry,mirror:O.mirror};O.res=R;filmShow();draw();setStatus(TX('Film analizi tamam.'));}
    catch(err){setStatus(TX('Film analiz edilemedi: ')+err.message,true);}};
  $q('#fmRep').onclick=()=>{rd();filmReport();};
  w._redraw=()=>{rd();filmWin();};w.hidden=false;draw();if(O.res)filmShow();
}
function filmShow(){
  const R=FILM.res,w=$('#filmWin');if(!R||!w)return;
  const allOk=R.rows.filter(r=>r[3]!=='').every(r=>r[3]),lbl=t=>typeof t==='function'?t():TX(t);
  w.querySelector('#fmOut').innerHTML=`<div class="tagwrap"><table class="dvhtbl"><tr><th>${esc(TX('Ölçüm'))}</th><th>${esc(TX('Değer'))}</th><th>${esc(TX('Tolerans'))}</th><th>${esc(TX('Sonuç'))}</th></tr>${R.rows.map(r=>`<tr><td>${esc(lbl(r[0]))}</td><td>${esc(r[1])}${r[4]?` <span class="menuhint">(${esc(TX(r[4]))})</span>`:''}</td><td>${r[2]?'± '+esc(String(r[2])):''}</td><td>${r[3]===''?'':r[3]?`<b class="dcok">${esc(TX('GEÇTİ'))}</b>`:`<b class="dcno">${esc(TX('KALDI'))}</b>`}</td></tr>`).join('')}</table></div>
<p><b class="${allOk?'dcok':'dcno'}">${esc(TX(allOk?'GEÇTİ':'KALDI'))}</b>${FILM.gantry||R.test==='mlc'?'':' · <span class="menuhint">'+esc(TX('Gantri tarafı seçilmedi: işaret (+/−) belirsiz.'))+'</span>'}</p>`;
  w.querySelector('#fmRep').disabled=false;
}
function filmReport(){
  const R=FILM.res;if(!R)return;const T_=t=>esc(TX(t)),lbl=t=>esc(typeof t==='function'?t():TX(t)),tn=FILM_TESTS.find(x=>x[0]===R.test)[1];
  const cv=document.createElement('canvas');cv.width=900;cv.height=700;filmDraw(cv,R.film,R);
  const allOk=R.rows.filter(r=>r[3]!=='').every(r=>r[3]);
  const tbl=`<table><tr><th>${T_('Ölçüm')}</th><th>${T_('Değer')}</th><th>${T_('Tolerans')}</th><th>${T_('Sonuç')}</th></tr>${R.rows.map(r=>`<tr><td>${lbl(r[0])}</td><td>${esc(r[1])}${r[4]?' ('+T_(r[4])+')':''}</td><td>${r[2]?'± '+esc(String(r[2])):''}</td><td>${r[3]===''?'':T_(r[3]?'GEÇTİ':'KALDI')}</td></tr>`).join('')}</table>`;
  const set=[[T_('Film'),esc(R.film.name)+` · ${R.film.W}×${R.film.H} · ${R.film.dpi.toFixed(0)} dpi (${R.film.px.toFixed(3)} mm)`],[T_('Gantri tarafı (filmdeki ok)'),T_(({top:'Üst',bottom:'Alt',left:'Sol',right:'Sağ'})[R.o.gantry]||'Seçilmedi')],[T_('Film yüzü cama bakarak tarandı (aynalı)'),T_(R.o.mirror?'Evet':'Hayır')]];
  if(R.test==='bp')set.push([T_('Film-izomerkez mesafesi'),R.o.dist+' cm · SAD '+R.o.sad+' cm']);
  if(R.test==='las'){const mk=a=>a.map(p=>`(${p[0].toFixed(2)}, ${p[1].toFixed(2)})`).join(' · ')||'–';set.push([T_('Enine lazer işaretleri (2)'),mk(R.film.marks.t)+' mm'],[T_('Sagital lazer işaretleri (2)'),mk(R.film.marks.s)+' mm']);}
  const body=`<h1>${T_('Film QA raporu')} · ${T_(tn)}</h1>
<h2>${T_('Yönetim bilgileri')}</h2><table class="kv"><tr><td>${T_('Kurum')}</td><td>${esc(FILM.inst)}</td></tr><tr><td>${T_('Fizikçi')}</td><td>${esc(FILM.phys)}</td></tr><tr><td>${T_('Not')}</td><td>${esc(FILM.cmt)}</td></tr></table>
<h2>${T_('Analiz edilen görüntü')}</h2><img src="${cv.toDataURL('image/png')}" alt="">
<h2>${T_('Sonuçlar')}</h2>${tbl}<p><b class="${allOk?'bg':'br'}">${T_(allOk?'GEÇTİ':'KALDI')}</b></p>
<h2>${T_('Ayarlar')}</h2><table class="kv">${set.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
<p class="m">${T_('Yöntem ve doğrulama: TG-148 tolerans değerleri. 72-75 dpi taramada RIT ile fark ışın düzleminde yaklaşık ±0,1 mm, MLC ve alan merkezinde 0,03-0,06 mm bulundu; sınıra yakın sonuçları RIT ile teyit edin.')}${R.test==='las'?' '+T_('Lazer testi sonucu tıklanan işaret noktalarına bağlıdır; RIT ile karşılaştırılamadı.'):''}</p>
<div class="sig"><div>${T_('Tarih')}</div><div>${T_('Ad ve görev')}</div><div>${T_('İmza')}</div></div>
<p class="m">${esc(signTx())} · ${esc(VER)} · ${esc(new Date().toLocaleString())} · ${T_('Tanı amaçlı değildir.')}</p>`;
  const html=`<!doctype html><html lang="${LANG}" dir="${document.documentElement.dir||'ltr'}"><head><meta charset="utf-8"><meta name="author" content="${esc(SIGN.full)}"><title>${T_('Film QA raporu')}</title><style>body{font:12.5px/1.4 sans-serif;margin:18px 26px;color:#111}h1{font-size:17px;margin:0 0 8px}h2{font-size:13.5px;margin:14px 0 4px;border-bottom:1.5px solid #222;padding-bottom:2px}table{border-collapse:collapse;margin:4px 0}td,th{border:1px solid #bbb;padding:3px 8px;text-align:left}table.kv td{border:none;padding:1px 6px}img{max-width:100%;border:1px solid #ccc}.bg{color:#0a7a2f}.br{color:#b00020}.sig{display:flex;gap:40px;margin-top:40px}.sig div{flex:1;border-top:1.5px solid #111;padding-top:3px}.m{color:#555;margin-top:18px}</style></head><body>${body}</body></html>`;
  const win=window.open('','_blank');
  if(win){win.document.open();win.document.write(html);win.document.close();setTimeout(()=>{try{win.focus();win.print();}catch(_){}},400);setStatus(TX('Rapor açıldı. PDF için yazdır penceresinde PDF olarak kaydet seçin.'));}
  else{download(URL.createObjectURL(new Blob([html],{type:'text/html'})),`Film_QA_${stamp()}.html`);setStatus(TX('Açılır pencere engellendi. Rapor HTML dosyası olarak indirildi.'));}
}
$('#rtFilmBtn').onclick=()=>filmWin();
