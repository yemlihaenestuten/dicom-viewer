/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.7 hasta QA: ölçüm (PTW VeriSoft .mcc) ile hesaplanan RTDOSE karşılaştırması, gamma 3B/2B ===== */
/* Ölçüm düzlemi koronal kabul edilir: crossplane ekseni hasta x, inplane ekseni hasta z, düzlem derinliği hasta y.
   Otomatik eşleştirme ölçüm düzlemini doz hacminde arar (8 eksen yönü, kaba kafes + sürekli iyileştirme, kareler toplamı). */
const QAST={dd:3,dta:3,thr:20,thrRef:'meas',norm:'local',gRef:'meas',gVal:'',gPt:'0, 0',pass:95,green:90,yellow:75,mode:'3d',scale:1,autoFx:0,userScale:false,auto:true,
  p:null,fl:0,mi:0,di:-1,inst:'',phys:'',cmt:''};
S.qa={meas:[],res:null};
function qaDetectScale(m,dSer){
  if(!m||!dSer)return {scale:1,fx:0,warn:false};
  const D=ensureVol(dSer),ratio=m.max>0?D.hmax/m.max:1;
  if(ratio<=2.5)return {scale:1,fx:0,warn:false};
  const pls=(S.rt&&S.rt.plans)||[];
  const pl=(dSer.refPlan&&pls.find(p=>p.sop===dSer.refPlan&&p.fx>=2))
    ||(dSer.forUid&&pls.find(p=>p.forUid===dSer.forUid&&p.fx>=2))
    ||(pls.length===1&&pls[0].fx>=2?pls[0]:null);
  if(pl&&Math.abs(ratio/pl.fx-1)<0.6)return {scale:pl.fx,fx:pl.fx,warn:false};
  return {scale:1,fx:0,warn:ratio>3.5};
}

/* --- .mcc ayrıştırıcı (CC-Export): her BEGIN_SCAN bir profil; crossplane profili inplane ofsetinde, inplane profili crossplane ofsetinde --- */
function parseMCC(txt,name){
  const blocks=txt.split(/BEGIN_SCAN\s+\d+/).slice(1),pts=[];let meta={};
  const gv=(b,k)=>{const m=b.match(new RegExp('\\b'+k+'=([^\\r\\n]*)'));return m?m[1].trim():'';};
  for(const b of blocks){
    if(!meta.det){meta={det:gv(b,'DETECTOR'),date:gv(b,'MEAS_DATE'),unit:gv(b,'MEAS_UNIT'),dev:gv(b,'SCAN_DEVICE'),prog:gv(b,'PROGRAM'),task:gv(b,'TASK_NAME'),inDir:gv(b,'INPLANE_AXIS_DIR'),crDir:gv(b,'CROSSPLANE_AXIS_DIR'),depth:parseFloat(gv(b,'SCAN_DEPTH'))||0};}
    const ty=gv(b,'SCAN_CURVETYPE'),oi=parseFloat(gv(b,'SCAN_OFFAXIS_INPLANE'))||0,oc=parseFloat(gv(b,'SCAN_OFFAXIS_CROSSPLANE'))||0;
    const dm=b.match(/BEGIN_DATA([\s\S]*?)END_DATA/);if(!dm)continue;
    dm[1].split(/\r?\n/).forEach(ln=>{const p=ln.trim().split(/\s+/);if(p.length<2)return;const u=parseFloat(p[0]),d=parseFloat(p[1]);if(!isFinite(u)||!isFinite(d))return;
      if(/INPLANE_PROFILE/.test(ty))pts.push({a:oc,b:u,d});else pts.push({a:u,b:oi,d});});
  }
  if(!pts.length)throw new Error(TX('Ölçüm dosyasında veri bulunamadı.'));
  const f=/^CGY$/i.test(meta.unit)?.01:/^MGY$/i.test(meta.unit)?.001:1;if(f!==1)pts.forEach(p=>p.d*=f);
  /* aynı konumdaki tekrarlar (ör. iki kez yazılmış profil) ortalanır */
  const mp=new Map();pts.forEach(p=>{const k=p.a.toFixed(2)+'|'+p.b.toFixed(2);if(mp.has(k)){const q=mp.get(k);q.d=(q.d*q.n+p.d)/(q.n+1);q.n++;}else mp.set(k,Object.assign({n:1},p));});
  const P=[...mp.values()],as=[...new Set(P.map(p=>p.a))].sort((x,y)=>x-y),bs=[...new Set(P.map(p=>p.b))].sort((x,y)=>x-y);
  const pitch=Math.min(...[as,bs].map(v=>{let m=Infinity;for(let i=1;i<v.length;i++)m=Math.min(m,v[i]-v[i-1]);return m;}).filter(isFinite))||10;
  return Object.assign(meta,{name,pts:P,as,bs,pitch,max:Math.max(...P.map(p=>p.d)),gy:/^C?M?GY$/i.test(meta.unit)||!meta.unit});
}
function qaAdd(name,buf){
  const txt=new TextDecoder('latin1').decode(buf instanceof ArrayBuffer?new Uint8Array(buf):buf);
  if(!/BEGIN_SCAN/.test(txt))throw new Error(TX('Ölçüm dosyası tanınmadı.'));
  const m=parseMCC(txt,name.split('/').pop());S.qa.meas.push(m);QAST.mi=S.qa.meas.length-1;QAST.p=null;return m;
}

/* --- doz örnekleyici (hasta mm → Gy), hacim dışı 0 --- */
function qaSampler(V){
  const A=p2vAffine(V,null),a=A[0],b=A[1],c=A[2],sl=V.slope,ic=V.icpt;
  return (x,y,z)=>{const v=sampleVol(V,a[0]*x+a[1]*y+a[2]*z+a[3],b[0]*x+b[1]*y+b[2]*z+b[3],c[0]*x+c[1]*y+c[2]*z+c[3]);return v!==v?0:v*sl+ic;};
}
/* eksen yönü: 0-7 (bit0 crossplane ters, bit1 inplane ters, bit2 eksenler yer değiştirir) */
const qaUV=(fl,a,b)=>{let u=a,v=b;if(fl&4){u=b;v=a;}if(fl&1)u=-u;if(fl&2)v=-v;return [u,v];};
const QA_FL=['crossplane → x, inplane → z','crossplane → −x, inplane → z','crossplane → x, inplane → −z','crossplane → −x, inplane → −z','inplane → x, crossplane → z','inplane → −x, crossplane → z','inplane → x, crossplane → −z','inplane → −x, crossplane → −z'];
function qaPos(m,p,fl,a,b){const [u,v]=qaUV(fl,a,b);return [p[0]+u,p[1],p[2]+v];}
function qaSSE(m,f,p,fl,k){let s=0;for(const q of m.pts){const P=qaPos(m,p,fl,q.a,q.b),e=f(P[0],P[1],P[2])-q.d*k;s+=e*e;}return s/m.pts.length;}

/* --- otomatik eşleştirme --- */
async function qaAlign(m,D,progress){
  const f=qaSampler(D),k=QAST.scale||1,h=m.pitch,G=D.geom;
  /* hacmin hasta koordinatlarındaki sınırları */
  const cs=[];for(const i of[0,D.nx-1])for(const j of[0,D.ny-1])for(const kk of[0,D.nz-1])cs.push(v2p(D)(i,j,kk));
  const lo=[0,1,2].map(a=>Math.min(...cs.map(c=>c[a]))),hi=[0,1,2].map(a=>Math.max(...cs.map(c=>c[a])));void G;
  const nX=Math.floor((hi[0]-lo[0])/h)+1,nZ=Math.floor((hi[2]-lo[2])/h)+1,gmax=D.hmax||1;
  /* ölçüm kafesleri (8 yön) */
  const grids=[];
  for(let fl=0;fl<8;fl++){
    const uv=m.pts.map(q=>qaUV(fl,q.a,q.b)),u0=Math.min(...uv.map(x=>x[0])),v0=Math.min(...uv.map(x=>x[1]));
    const ga=Math.round((Math.max(...uv.map(x=>x[0]))-u0)/h)+1,gb=Math.round((Math.max(...uv.map(x=>x[1]))-v0)/h)+1;
    const idx=[],val=[];uv.forEach((x,i)=>{idx.push(Math.round((x[1]-v0)/h)*nX+Math.round((x[0]-u0)/h));val.push(m.pts[i].d*k);});
    grids.push({fl,u0,v0,ga,gb,idx:Int32Array.from(idx),val:Float64Array.from(val)});
  }
  const cand=[],P=new Float64Array(nX*nZ),ystep=Math.max(2,Math.min(4,h/2.5));let ny=0;
  for(let y=lo[1];y<=hi[1];y+=ystep)ny++;
  let yi=0;
  for(let y=lo[1];y<=hi[1];y+=ystep,yi++){
    let pm=0;for(let iz=0;iz<nZ;iz++)for(let ix=0;ix<nX;ix++){const v=f(lo[0]+ix*h,y,lo[2]+iz*h);P[iz*nX+ix]=v;if(v>pm)pm=v;}
    if(pm<.4*gmax)continue;
    for(const g of grids){
      if(g.ga>nX||g.gb>nZ)continue;
      for(let kz=0;kz+g.gb<=nZ;kz++)for(let kx=0;kx+g.ga<=nX;kx++){
        const o=kz*nX+kx;let s=0;for(let t=0;t<g.idx.length;t++){const e=P[o+g.idx[t]]-g.val[t];s+=e*e;}
        if(cand.length<12||s<cand[cand.length-1].s){cand.push({s,fl:g.fl,p:[lo[0]+kx*h-g.u0,y,lo[2]+kz*h-g.v0]});cand.sort((a,b)=>a.s-b.s);if(cand.length>12)cand.pop();}
      }
    }
    if(yi%4===0){progress&&progress(.6*yi/ny);await tick();}
  }
  if(!cand.length)throw new Error(TX('Ölçüm doz hacmine sığmıyor.'));
  /* sürekli iyileştirme: desen araması (x, derinlik, z), birbirine yakın adaylar tek sayılır */
  let best=null,n=0;
  for(const c of cand){
    if(best&&c.fl===best.fl&&Math.hypot(c.p[0]-best.p0[0],c.p[1]-best.p0[1],c.p[2]-best.p0[2])<h/2)continue;
    let p=c.p.slice(),e=qaSSE(m,f,p,c.fl,k),st=h/2;
    while(st>.04){let imp=false;for(let a=0;a<3;a++)for(const sg of[-1,1]){const q=p.slice();q[a]+=sg*st;const eq=qaSSE(m,f,q,c.fl,k);if(eq<e){e=eq;p=q;imp=true;}}if(!imp)st/=2;}
    if(!best||e<best.e)best={e,p,fl:c.fl,p0:c.p};
    progress&&progress(.6+.4*(++n)/cand.length);await tick();
  }
  return {p:best.p,fl:best.fl,rms:Math.sqrt(best.e)};
}

/* --- gamma --- */
async function qaGamma(m,D,o,progress){
  const f=qaSampler(D),k=o.scale||1,mmax=m.max*k,cmaxVol=D.hmax||1;
  const thr=o.thr/100*(o.thrRef==='calc'?cmaxVol:mmax);
  let gref=mmax;
  if(o.norm==='global'){
    if(o.gRef==='calc')gref=cmaxVol;
    else if(o.gRef==='val'&&+o.gVal>0)gref=+o.gVal;
    else if(o.gRef==='pt'){const [a,b]=String(o.gPt).split(/[,;\s]+/).map(Number);if(isFinite(a)&&isFinite(b)){const q=m.pts.reduce((x,y)=>Math.hypot(y.a-a,y.b-b)<Math.hypot(x.a-a,x.b-b)?y:x);gref=q.d*k;}}
    if(!(gref>0))gref=mmax||cmaxVol||1;
  }
  /* arama noktaları: DTA/6 adım, 2·DTA yarıçap, yakından uzağa sıralı (erken bitirme) */
  const R=2*o.dta,st=Math.min(.5,o.dta/6),n=Math.ceil(R/st),off=[];
  for(let i=-n;i<=n;i++)for(let j=(o.mode==='2d'?0:-n);j<=(o.mode==='2d'?0:n);j++)for(let l=-n;l<=n;l++){const r2=(i*i+j*j+l*l)*st*st;if(r2<=R*R+1e-9)off.push([i*st,j*st,l*st,r2]);}
  off.sort((x,y)=>x[3]-y[3]);
  const dta2=o.dta*o.dta,res=[];let ev=0,ps=0,gsum=0,gmx=0,t0=performance.now();
  for(let i=0;i<m.pts.length;i++){
    const q=m.pts[i],dm=q.d*k,P=qaPos(m,o.p,o.fl,q.a,q.b),dc=f(P[0],P[1],P[2]);
    const r={a:q.a,b:q.b,dm,dc,g:null,diff:dm>0?(dc-dm)/dm*100:null};res.push(r);
    if(dm<thr||(o.norm==='local'&&dm<=0))continue;
    const ref=(o.norm==='local'?dm:gref)*o.dd/100;if(!(ref>0))continue;const ref2=ref*ref;let g2=Infinity;
    for(const w of off){
      if(w[3]/dta2>=g2)break;
      const e=f(P[0]+w[0],P[1]+w[1],P[2]+w[2])-dm,v=e*e/ref2+w[3]/dta2;if(v<g2)g2=v;
    }
    r.g=Math.sqrt(g2);ev++;if(r.g<=1)ps++;gsum+=Math.min(r.g,2);if(r.g>gmx)gmx=r.g;
    if(performance.now()-t0>60){t0=performance.now();progress&&progress(i/m.pts.length);await tick();}
  }
  const rate=ev?100*ps/ev:0,band=rate>=o.green?'g':rate>=o.yellow?'y':'r';
  return {pts:res,n:m.pts.length,ev,ps,fail:ev-ps,rate,band,ok:rate>=o.pass,thr,gref,gmean:ev?gsum/ev:0,gmax:gmx,mmax,o:Object.assign({},o,{p:o.p.slice()})};
}

/* --- çizimler --- */
const qaHot=t=>{t=Math.max(0,Math.min(1,t));const r=Math.min(1,t*2.2),g=Math.max(0,Math.min(1,t*2.2-.75)),b=Math.max(0,Math.min(1,t*3-2.1));return `rgb(${r*255|0},${g*255|0},${(b*.9+.06*(1-t))*255|0})`;};
function qaGcol(g){if(g==null)return '#3a4148';if(g<=1){const t=g;return `rgb(${(40+200*t)|0},${(170+50*t)|0},${(60-30*t)|0})`;}const t=Math.min(1,(g-1)/1);return `rgb(${(230+25*t)|0},${(140-120*t)|0},30)`;}
/* tuvale mm ekseni olan harita kurar: ext=[u0,u1,v0,v1] (mm), çizim fonksiyonu (ctx, U(mm)->px, V(mm)->px) */
function qaAxes(cv,title,ext,draw){
  const x=cv.getContext('2d'),W=cv.width,H=cv.height,L=44,Bm=30,Tm=22,Rm=10,sw=(W-L-Rm)/(ext[1]-ext[0]),sh=(H-Tm-Bm)/(ext[3]-ext[2]),s=Math.min(sw,sh);
  const ox=L+((W-L-Rm)-s*(ext[1]-ext[0]))/2,oy=Tm+((H-Tm-Bm)-s*(ext[3]-ext[2]))/2;
  const U=u=>ox+(u-ext[0])*s,V=v=>oy+(ext[3]-v)*s;
  x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#f1f3f5';x.fillRect(ox,oy,s*(ext[1]-ext[0]),s*(ext[3]-ext[2]));
  draw(x,U,V,s);
  x.strokeStyle='#c9ced3';x.fillStyle='#444';x.font='10px sans-serif';x.lineWidth=1;
  const stp=(ext[1]-ext[0])>300?60:(ext[1]-ext[0])>150?40:20;
  x.textAlign='center';for(let u=Math.ceil(ext[0]/stp)*stp;u<=ext[1];u+=stp){x.beginPath();x.moveTo(U(u),oy);x.lineTo(U(u),V(ext[2]));x.globalAlpha=.35;x.stroke();x.globalAlpha=1;x.fillText(String(u),U(u),V(ext[2])+12);}
  x.textAlign='right';for(let v=Math.ceil(ext[2]/stp)*stp;v<=ext[3];v+=stp){x.beginPath();x.moveTo(ox,V(v));x.lineTo(U(ext[1]),V(v));x.globalAlpha=.35;x.stroke();x.globalAlpha=1;x.fillText(String(v),ox-4,V(v)+3);}
  x.strokeStyle='#888';x.strokeRect(ox,oy,s*(ext[1]-ext[0]),s*(ext[3]-ext[2]));
  x.fillStyle='#222';x.font='bold 11px sans-serif';x.textAlign='center';x.fillText(title,W/2,13);x.font='10px sans-serif';x.fillText('mm',W-14,H-6);
}
function qaDraw(R,m,D){
  const o=R.o,ga=m.as,gb=m.bs,h=m.pitch,ext=[ga[0]-h/2,ga[ga.length-1]+h/2,gb[0]-h/2,gb[gb.length-1]+h/2],top=Math.max(R.mmax,...R.pts.map(p=>p.dc))||1;
  const cell=(x,U,V,s,col)=>R.pts.forEach(p=>{x.fillStyle=col(p);x.fillRect(U(p.a-h/2),V(p.b+h/2),h*s+.5,h*s+.5);});
  qaAxes($('#qaCvM'),TX('Ölçüm')+' (Gy)',ext,(x,U,V,s)=>cell(x,U,V,s,p=>qaHot(p.dm/top)));
  /* hesaplanan doz: ölçüm alanının iki katı, aynı düzlem, ince örnekleme; ölçüm alanı çerçeveli */
  const f=qaSampler(D),cx=(ext[0]+ext[1])/2,cz=(ext[2]+ext[3])/2,hw=Math.max(ext[1]-ext[0],ext[3]-ext[2]),E2=[cx-hw,cx+hw,cz-hw,cz+hw];
  qaAxes($('#qaCvC'),TX('Hesaplanan doz')+' (Gy)',E2,(x,U,V,s)=>{
    const st=Math.max(1,hw/90);
    for(let a=E2[0];a<E2[1];a+=st)for(let b=E2[2];b<E2[3];b+=st){const P=qaPos(m,o.p,o.fl,a+st/2,b+st/2);x.fillStyle=qaHot(f(P[0],P[1],P[2])/top);x.fillRect(U(a),V(b+st),st*s+.6,st*s+.6);}
    x.strokeStyle='#00b7ff';x.lineWidth=1.5;x.strokeRect(U(ext[0]),V(ext[3]),(ext[1]-ext[0])*s,(ext[3]-ext[2])*s);
  });
  qaAxes($('#qaCvG'),`Gamma (${o.dd}% / ${o.dta} mm)`,ext,(x,U,V,s)=>cell(x,U,V,s,p=>qaGcol(p.g)));
  /* profiller: en yüksek ölçüm noktasından geçen crossplane ve inplane */
  const pk=R.pts.reduce((x,y)=>y.dm>x.dm?y:x),cv=$('#qaCvP'),c=cv.getContext('2d'),W=cv.width,H=cv.height;
  c.fillStyle='#fff';c.fillRect(0,0,W,H);
  const plot=(x0,w,title,pts,line,lo,hi)=>{
    const L=x0+40,Rr=x0+w-8,T=22,B=H-26,X=u=>L+(u-lo)/(hi-lo)*(Rr-L),Y=d=>B-d/(top*1.1)*(B-T);
    c.strokeStyle='#d5d9dd';c.fillStyle='#444';c.font='10px sans-serif';c.textAlign='right';
    for(let i=0;i<=4;i++){const d=top*1.1*i/4;c.beginPath();c.moveTo(L,Y(d));c.lineTo(Rr,Y(d));c.stroke();c.fillText(d.toFixed(2),L-3,Y(d)+3);}
    c.textAlign='center';for(let u=Math.ceil(lo/40)*40;u<=hi;u+=40)c.fillText(String(u),X(u),B+12);
    c.strokeStyle='#d0480f';c.lineWidth=1.6;c.beginPath();line.forEach(([u,d],i)=>i?c.lineTo(X(u),Y(d)):c.moveTo(X(u),Y(d)));c.stroke();
    pts.forEach(p=>{c.fillStyle=p.g==null?'#888':p.g<=1?'#1d8f3a':'#d32';c.beginPath();c.arc(X(p.u),Y(p.dm),3,0,7);c.fill();});
    c.fillStyle='#222';c.font='bold 11px sans-serif';c.fillText(title,(L+Rr)/2,13);c.lineWidth=1;
  };
  const crs=R.pts.filter(p=>p.b===pk.b).map(p=>Object.assign({u:p.a},p)),inp=R.pts.filter(p=>p.a===pk.a).map(p=>Object.assign({u:p.b},p));
  const ln=(lo,hi,fn)=>{const r=[];for(let u=lo;u<=hi;u+=1){const P=fn(u);r.push([u,f(P[0],P[1],P[2])]);}return r;};
  plot(0,W/2,`Crossplane (inplane ${fmt(pk.b)} mm)`,crs,ln(ext[0],ext[1],u=>qaPos(m,o.p,o.fl,u,pk.b)),ext[0],ext[1]);
  plot(W/2,W/2,`Inplane (crossplane ${fmt(pk.a)} mm)`,inp,ln(ext[2],ext[3],u=>qaPos(m,o.p,o.fl,pk.a,u)),ext[2],ext[3]);
}

/* --- pencere --- */
function qaDoses(){return S.series.filter(s=>s.mod==='RTDOSE'&&!s.sum);}
function qaWin(){
  const w=mkWin('qaWin','Hasta QA (gamma analizi)',980);w.querySelector('h2').textContent=TX('Hasta QA (gamma analizi)');
  w.querySelector('.sub').textContent=TX('Ölçüm (PTW VeriSoft .mcc) hesaplanan RTDOSE ile karşılaştırılır. Ölçüm düzlemi doz hacminde otomatik bulunur; kriterler ayarlanabilir.');
  const b=w.querySelector('.wbody'),ms=S.qa.meas,ds=qaDoses();
  if(QAST.di<0||!ds[QAST.di])QAST.di=ds.length?ds.length-1:-1;
  const O=QAST,opt=(v,t,cur)=>`<option value="${v}" ${String(cur)===String(v)?'selected':''}>${esc(TX(t))}</option>`;
  let scaleHint='';
  if(!O.userScale&&ms[O.mi]&&ds[O.di]){
    const dsAuto=qaDetectScale(ms[O.mi],ds[O.di]);
    O.scale=dsAuto.scale;O.autoFx=dsAuto.fx;
    if(dsAuto.fx)scaleHint=`${TX('Otomatik fraksiyon çarpanı')}: ×${dsAuto.fx} (RTPLAN)`;
    else if(dsAuto.warn)scaleHint=TX('Uyarı: Hesaplanan doz toplam plan dozu olabilir; ölçüm çarpanına fraksiyon sayısını girin.');
  }
  const num=(id,v,st,wd)=>`<input id="${id}" type="number" step="${st}" value="${esc(String(v))}" style="width:${wd||64}px">`;
  b.innerHTML=`<div class="row"><label>${esc(TX('Ölçüm'))} <select id="qaM">${ms.length?ms.map((m,i)=>`<option value="${i}" ${i===O.mi?'selected':''}>${esc(m.name)} · ${esc(m.det||'')} · ${esc(m.date||'')}</option>`).join(''):`<option value="">${esc(TX('Ölçüm yok'))}</option>`}</select></label>
<label class="btn" for="qaFile">${esc(TX('Ölçüm ekle (.mcc)'))}</label><input id="qaFile" type="file" accept=".mcc,.txt" multiple hidden>
<label>${esc(TX('Hesaplanan doz'))} <select id="qaD">${ds.length?ds.map((d,i)=>`<option value="${i}" ${i===O.di?'selected':''}>${esc(shortName(d))} · ${fmt(ensureVol(d).hmax)} Gy</option>`).join(''):`<option value="">${esc(TX('RTDOSE yok'))}</option>`}</select></label></div>
<fieldset class="qafs"><legend>${esc(TX('Kriterler'))}</legend><div class="row">
<label>${esc(TX('Hazır'))} <select id="qaPre"><option value="">–</option><option value="vs">VeriSoft 3% / 3 mm ${esc(TX('yerel'))}, 20%</option><option value="g33">3% / 3 mm ${esc(TX('global'))}, 10%</option><option value="g32">3% / 2 mm ${esc(TX('global'))}, 10%</option><option value="g22">2% / 2 mm ${esc(TX('global'))}, 10%</option></select></label>
<label>${esc(TX('Doz farkı'))} ${num('qaDD',O.dd,.5,56)} %</label><label>DTA ${num('qaDTA',O.dta,.5,56)} mm</label>
<label>${esc(TX('Eşik'))} ${num('qaThr',O.thr,1,56)} % <select id="qaThrRef">${opt('meas','ölçümün en yükseği',O.thrRef)}${opt('calc','hesaplanan hacmin en yükseği',O.thrRef)}</select></label>
<label>${esc(TX('Yöntem'))} <select id="qaMode">${opt('3d','Gamma 3B (düzlem ↔ hacim)',O.mode)}${opt('2d','Gamma 2B (düzlem ↔ düzlem)',O.mode)}</select></label></div>
<div class="row"><label>${esc(TX('Normalizasyon'))} <select id="qaNorm">${opt('local','Yerel (her noktanın ölçülen dozu)',O.norm)}${opt('global','Global',O.norm)}</select></label>
<label id="qaGL">${esc(TX('Global referans'))} <select id="qaGRef">${opt('meas','Ölçümün en yükseği',O.gRef)}${opt('calc','Hesaplanan hacmin en yükseği',O.gRef)}${opt('pt','Normalizasyon noktası',O.gRef)}${opt('val','Elle (Gy)',O.gRef)}</select>
<input id="qaGPt" type="text" value="${esc(O.gPt)}" style="width:80px" title="${esc(TX('Normalizasyon noktası: ölçüm koordinatı crossplane, inplane (mm)'))}"> <input id="qaGVal" type="number" step="0.01" value="${esc(String(O.gVal))}" style="width:70px" title="Gy"></label>
<label>${esc(TX('Ölçüm çarpanı'))} ${num('qaK',O.scale,.001,72)}</label>${scaleHint?` <span id="qaScaleInfo" class="menuhint" style="color:var(--accent)">${esc(scaleHint)}</span>`:''}</div>
<div class="row"><label>${esc(TX('Geçme sınırı'))} ${num('qaPass',O.pass,.5,56)} %</label><label>${esc(TX('Yeşil'))} ≥ ${num('qaGr',O.green,1,52)} %</label><label>${esc(TX('Sarı'))} ≥ ${num('qaYe',O.yellow,1,52)} %</label></div></fieldset>
<fieldset class="qafs"><legend>${esc(TX('Eşleştirme'))}</legend><div class="row">
<label class="chk"><input type="checkbox" id="qaAuto" ${O.auto?'checked':''}> ${esc(TX('Otomatik eşleştir (ölçüm düzlemi doz hacminde aranır)'))}</label>
<label>${esc(TX('Eksen yönü'))} <select id="qaFl">${QA_FL.map((t,i)=>`<option value="${i}" ${i===O.fl?'selected':''}>${t}</option>`).join('')}</select></label></div>
<div class="row"><span>${esc(TX('Ölçüm koordinat başlangıcının (0, 0) hasta konumu'))}:</span><label>x ${num('qaPx',O.p?O.p[0].toFixed(2):'',.1,96)}</label><label>y (${esc(TX('derinlik'))}) ${num('qaPy',O.p?O.p[1].toFixed(2):'',.1,96)}</label><label>z ${num('qaPz',O.p?O.p[2].toFixed(2):'',.1,96)} mm</label>
<button class="btn" type="button" id="qaAlignBtn">${esc(TX('Eşleştir'))}</button><span id="qaAlInfo" class="menuhint"></span></div></fieldset>
<div class="row"><button class="btn go" type="button" id="qaGo">${esc(TX('Analiz et'))}</button><button class="btn" type="button" id="qaRep" disabled>${esc(TX('Rapor'))}</button><button class="btn" type="button" id="qaCsv" disabled>CSV</button>
<label>${esc(TX('Kurum'))} <input id="qaInst" type="text" value="${esc(O.inst)}" style="width:140px"></label><label>${esc(TX('Fizikçi'))} <input id="qaPhys" type="text" value="${esc(O.phys)}" style="width:140px"></label><label>${esc(TX('Not'))} <input id="qaCmt" type="text" value="${esc(O.cmt)}" style="width:160px"></label></div>
<div id="qaOut"></div>
<div class="qamaps"><canvas id="qaCvM" width="300" height="300"></canvas><canvas id="qaCvC" width="300" height="300"></canvas><canvas id="qaCvG" width="300" height="300"></canvas></div>
<canvas id="qaCvP" class="qaprof" width="920" height="210"></canvas>
<p class="menuhint">${esc(TX('Gamma 3B: her ölçüm noktası için hesaplanan doz hacminde DTA yarıçapının iki katına kadar 3 boyutta arama yapılır (VeriSoft Gamma 3D gibi). Yerel normalizasyonda doz farkı noktanın ölçülen dozuna, globalde seçilen referansa göredir. Eşiğin altındaki noktalar değerlendirilmez. Otomatik eşleştirme ölçümle hesabın kareler farkını en aza indirir; ölçüm ve kurulum hatasını gizleyebilir, sonucu konum değerleriyle birlikte değerlendirin.'))}</p>`;
  const $q=s=>b.querySelector(s),rd=()=>{
    O.mi=+$q('#qaM').value||0;O.di=$q('#qaD').value===''?-1:+$q('#qaD').value;O.dd=+$q('#qaDD').value||3;O.dta=+$q('#qaDTA').value||3;O.thr=+$q('#qaThr').value||0;O.thrRef=$q('#qaThrRef').value;O.mode=$q('#qaMode').value;
    O.norm=$q('#qaNorm').value;O.gRef=$q('#qaGRef').value;O.gPt=$q('#qaGPt').value;O.gVal=$q('#qaGVal').value;O.scale=+$q('#qaK').value||1;O.pass=+$q('#qaPass').value||95;O.green=+$q('#qaGr').value;O.yellow=+$q('#qaYe').value;
    O.auto=$q('#qaAuto').checked;O.fl=+$q('#qaFl').value;O.inst=$q('#qaInst').value;O.phys=$q('#qaPhys').value;O.cmt=$q('#qaCmt').value;
    const px=$q('#qaPx').value,py=$q('#qaPy').value,pz=$q('#qaPz').value;O.p=px!==''&&py!==''&&pz!==''?[+px,+py,+pz]:null;
  };
  const gl=()=>{const g=$q('#qaNorm').value==='global';$q('#qaGL').style.opacity=g?1:.45;$q('#qaGRef').disabled=!g;$q('#qaGPt').hidden=$q('#qaGRef').value!=='pt';$q('#qaGVal').hidden=$q('#qaGRef').value!=='val';};
  gl();$q('#qaNorm').onchange=gl;$q('#qaGRef').onchange=gl;
  $q('#qaPre').onchange=e=>{const v=e.target.value,set=(dd,dta,thr,ref,norm)=>{$q('#qaDD').value=dd;$q('#qaDTA').value=dta;$q('#qaThr').value=thr;$q('#qaThrRef').value=ref;$q('#qaNorm').value=norm;$q('#qaMode').value='3d';gl();};
    if(v==='vs')set(3,3,20,'meas','local');else if(v==='g33')set(3,3,10,'meas','global');else if(v==='g32')set(3,2,10,'meas','global');else if(v==='g22')set(2,2,10,'meas','global');};
  $q('#qaFile').onchange=async e=>{const l=[...e.target.files];e.target.value='';for(const f of l){try{qaAdd(f.name,await readFileBuf(f));}catch(err){setStatus(f.name+': '+err.message,true);}}rd();O.mi=S.qa.meas.length-1;O.p=null;O.userScale=false;qaWin();};
  $q('#qaK').oninput=()=>{O.userScale=true;const si=$q('#qaScaleInfo');if(si)si.textContent='';};
  $q('#qaM').onchange=()=>{rd();O.p=null;O.userScale=false;S.qa.res=null;qaWin();};
  $q('#qaD').onchange=()=>{rd();O.p=null;O.userScale=false;S.qa.res=null;qaWin();};
  const ctx=()=>{rd();const m=S.qa.meas[O.mi],dSer=O.di>=0?qaDoses()[O.di]:null,D=dSer?ensureVol(dSer):null;if(!m){setStatus(TX('Önce ölçüm dosyası (.mcc) yükleyin.'),true);return null;}if(!D){setStatus(TX('Hesaplanan doz (RTDOSE) yükleyin.'),true);return null;}return {m,D,dSer};};
  const align=async()=>{const c=ctx();if(!c)return false;
    setStatus(TX('Ölçüm düzlemi doz hacminde aranıyor'));await tick();
    const t=performance.now(),r=await qaAlign(c.m,c.D,f=>setStatus(`${TX('Ölçüm düzlemi doz hacminde aranıyor')} %${Math.round(f*100)}`));
    if(!S.series.includes(c.dSer))return false;
    O.p=r.p;O.fl=r.fl;O.rms=r.rms;$q('#qaPx').value=r.p[0].toFixed(2);$q('#qaPy').value=r.p[1].toFixed(2);$q('#qaPz').value=r.p[2].toFixed(2);$q('#qaFl').value=r.fl;
    $q('#qaAlInfo').textContent=`RMS ${r.rms.toFixed(3)} Gy · ${((performance.now()-t)/1000).toFixed(1)} s`;setStatus(TX('Eşleştirme tamam.'));return true;};
  $q('#qaAlignBtn').onclick=()=>align().catch(err=>setStatus(TX('Eşleştirme yapılamadı: ')+err.message,true));
  $q('#qaGo').onclick=async()=>{try{
    const c=ctx();if(!c)return;
    if(O.auto&&!O.p){if(!await align())return;}
    if(!O.p){setStatus(TX('Konum girin ya da otomatik eşleştirmeyi açın.'),true);return;}
    setStatus(TX('Gamma hesaplanıyor'));await tick();
    const R=await qaGamma(c.m,c.D,O,f=>setStatus(`${TX('Gamma hesaplanıyor')} %${Math.round(f*100)}`));
    if(!S.series.includes(c.dSer))return;
    R.rms=Math.sqrt(qaSSE(c.m,qaSampler(c.D),O.p,O.fl,O.scale||1));R.mName=c.m.name;R.dName=shortName(c.dSer);R.dSer=c.dSer;R.m=c.m;
    S.qa.res=R;qaShow();setStatus(`Gamma: ${R.rate.toFixed(1)} % (${R.ps}/${R.ev})`);
  }catch(err){setStatus(TX('Gamma hesaplanamadı: ')+err.message,true);}};
  $q('#qaRep').onclick=()=>{rd();qaReport();};
  $q('#qaCsv').onclick=()=>qaCsv();
  w._redraw=()=>{rd();qaWin();};
  w.hidden=false;if(S.qa.res)qaShow();
}
function qaShow(){
  const R=S.qa.res,w=$('#qaWin');if(!R||!w)return;const o=R.o,bn={g:'Yeşil',y:'Sarı',r:'Kırmızı'}[R.band];
  w.querySelector('#qaOut').innerHTML=`<div class="tagwrap"><table class="dvhtbl qares"><tr><th>${esc(TX('Ölçüm noktası'))}</th><th>${esc(TX('Değerlendirilen'))}</th><th>${esc(TX('Geçen'))}</th><th>${esc(TX('Kalan'))}</th><th>${esc(TX('Sonuç'))}</th><th>${esc(TX('Ortalama gamma'))}</th><th>${esc(TX('En yüksek gamma'))}</th><th>${esc(TX('Eşik'))}</th><th>RMS</th></tr>
<tr><td>${R.n}</td><td>${R.ev} (${(100*R.ev/R.n).toFixed(1)} %)</td><td>${R.ps}</td><td>${R.fail} (${R.ev?(100*R.fail/R.ev).toFixed(1):0} %)</td><td class="qab${R.band}"><b>${R.rate.toFixed(1)} %</b> · ${esc(TX(bn))} · ${esc(TX(R.ok?'GEÇTİ':'KALDI'))}</td><td>${R.gmean.toFixed(2)}</td><td>${R.gmax>=2*0.999?'≥ 2':R.gmax.toFixed(2)}</td><td>${R.thr.toFixed(3)} Gy</td><td>${R.rms.toFixed(3)} Gy</td></tr></table></div>
<p class="menuhint">${esc(QA_FL[o.fl])} · (0, 0) → x ${o.p[0].toFixed(1)}, y ${o.p[1].toFixed(1)}, z ${o.p[2].toFixed(1)} mm · ${esc(TX('ölçüm en yüksek'))} ${R.mmax.toFixed(3)} Gy</p>`;
  w.querySelector('#qaRep').disabled=false;w.querySelector('#qaCsv').disabled=false;
  qaDraw(R,R.m,ensureVol(R.dSer));
}
function qaCsv(){
  const R=S.qa.res;if(!R)return;const o=R.o;
  const rows=['# '+SIGN.full+' · '+VER,`# ${R.mName} · ${R.dName}`,`# ${o.mode==='2d'?'Gamma 2D':'Gamma 3D'} ${o.dd}% / ${o.dta} mm · ${o.norm} · thr ${o.thr}% ${o.thrRef} · ${R.ps}/${R.ev} = ${R.rate.toFixed(2)}%`,'crossplane_mm,inplane_mm,olcum_gy,hesap_gy,fark_yuzde,gamma'];
  R.pts.forEach(p=>rows.push([p.a,p.b,p.dm.toFixed(4),p.dc.toFixed(4),p.diff==null?'':p.diff.toFixed(2),p.g==null?'':p.g.toFixed(3)].join(',')));
  download(URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'})),`QA_gamma_${stamp()}.csv`);
}
function qaReport(){
  const R=S.qa.res;if(!R)return;const o=R.o,T_=t=>esc(TX(t)),pi=!S.hideNames?patInfo(R.dSer):null,bn={g:'Yeşil',y:'Sarı',r:'Kırmızı'}[R.band];
  const img=id=>`<img src="${$(id).toDataURL('image/png')}" alt="">`;
  const kv=rows=>`<table class="kv">${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`;
  const body=`<h1>${T_('Hasta QA raporu')} · ${o.mode==='2d'?'Gamma 2D':'Gamma 3D'}</h1>
<h2>${T_('Yönetim bilgileri')}</h2>${kv([[T_('Kurum'),esc(QAST.inst)],[T_('Fizikçi'),esc(QAST.phys)],[T_('Hasta kimliği'),esc(pi?pi.id:'')],[T_('Hasta adı'),esc(pi?pi.name:'')],[T_('Not'),esc(QAST.cmt)]])}
<h2>${T_('Gamma parametreleri')}</h2>${kv([[T_('Mesafe uyumu (DTA)'),o.dta.toFixed(1)+' mm'],[T_('Doz farkı'),o.dd.toFixed(1)+' % · '+(o.norm==='local'?T_('yerel doza göre'):T_('global')+': '+R.gref.toFixed(3)+' Gy')],[T_('Eşik'),`${o.thr.toFixed(1)} % · ${T_(o.thrRef==='calc'?'hesaplanan hacmin en yükseği':'ölçümün en yükseği')} = ${R.thr.toFixed(3)} Gy`],[T_('Yöntem'),T_(o.mode==='2d'?'Gamma 2B (düzlem ↔ düzlem)':'Gamma 3B (düzlem ↔ hacim)')],[T_('Ölçüm çarpanı'),String(o.scale||1)]])}
<h2>${T_('İstatistik')}</h2>${kv([[T_('Ölçüm noktası'),String(R.n)],[T_('Değerlendirilen'),`${R.ev} (${(100*R.ev/R.n).toFixed(1)} %)`],[T_('Geçen'),`${R.ps} (${R.rate.toFixed(1)} %)`],[T_('Kalan'),`${R.fail} (${R.ev?(100*R.fail/R.ev).toFixed(1):0} %)`],[T_('Sonuç'),`<b class="b${R.band}">${R.rate.toFixed(1)} % (${T_(bn)}) · ${T_(R.ok?'GEÇTİ':'KALDI')}</b>`],[T_('Ortalama gamma'),R.gmean.toFixed(2)]])}
<h2>${T_('Ayarlar')}</h2>${kv([[T_('Geçme ölçütü'),'Gamma ≤ 1,0'],[T_('Geçme sınırı'),o.pass.toFixed(1)+' %'],[T_('Yeşil'),`${o.green.toFixed(1)} % – 100 %`],[T_('Sarı'),`${o.yellow.toFixed(1)} % – ${o.green.toFixed(1)} %`],[T_('Kırmızı'),`0 % – ${o.yellow.toFixed(1)} %`]])}
<h2>${T_('Eşleştirme')}</h2>${kv([[T_('Ölçüm'),esc(R.mName)+' · '+esc(R.m.det||'')+' · '+esc(R.m.date||'')],[T_('Hesaplanan doz'),esc(R.dName)],[T_('Eksen yönü'),esc(QA_FL[o.fl])],[T_('Ölçüm koordinat başlangıcının (0, 0) hasta konumu'),`x ${o.p[0].toFixed(1)} · y ${o.p[1].toFixed(1)} · z ${o.p[2].toFixed(1)} mm`],['RMS',R.rms.toFixed(3)+' Gy']])}
<div class="maps">${img('#qaCvM')}${img('#qaCvC')}${img('#qaCvG')}</div>${img('#qaCvP')}
<p class="conf">${T_('Yukarıdaki tüm verileri kontrol ettiğimi ve bu verilere göre tedavinin uygulanabileceğini / uygulanamayacağını onaylarım.')}</p>
<div class="sig"><div>${T_('Tarih')}</div><div>${T_('Ad ve görev')}</div><div>${T_('İmza')}</div></div>
<p class="m">${esc(signTx())} · ${esc(VER)} · ${esc(new Date().toLocaleString())} · ${T_('Tanı amaçlı değildir.')}</p>`;
  const html=`<!doctype html><html lang="${LANG}" dir="${document.documentElement.dir||'ltr'}"><head><meta charset="utf-8"><meta name="author" content="${esc(SIGN.full)}"><title>${T_('Hasta QA raporu')}</title><style>body{font:12.5px/1.4 sans-serif;margin:18px 26px;color:#111}h1{font-size:17px;margin:0 0 8px}h2{font-size:13.5px;margin:14px 0 4px;border-bottom:1.5px solid #222;padding-bottom:2px}table.kv{border-collapse:collapse;width:100%;max-width:640px}table.kv td{padding:1px 4px}table.kv td:last-child{text-align:right}.maps{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.maps img{width:32%;min-width:200px;border:1px solid #ccc}img{max-width:100%}.bg{color:#0a7a2f}.by{color:#a07000}.br{color:#b00020}.conf{margin-top:22px}.sig{display:flex;gap:40px;margin-top:40px}.sig div{flex:1;border-top:1.5px solid #111;padding-top:3px}.m{color:#555;margin-top:24px}@media print{body{margin:10mm}}</style></head><body>${body}</body></html>`;
  const w=window.open('','_blank');
  if(w){w.document.open();w.document.write(html);w.document.close();setTimeout(()=>{try{w.focus();w.print();}catch(_){}},400);setStatus(TX('Rapor açıldı. PDF için yazdır penceresinde PDF olarak kaydet seçin.'));}
  else{download(URL.createObjectURL(new Blob([html],{type:'text/html'})),`QA_rapor_${stamp()}.html`);setStatus(TX('Açılır pencere engellendi. Rapor HTML dosyası olarak indirildi.'));}
}
$('#rtQaBtn').onclick=()=>qaWin();
