/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- V.7 doz toplama: aynı BT'de doğrudan, farklı BT'lerde kendi rijit füzyonumuzla (REG dosyası kullanılmaz) ----------
   Füzyon: sabit BT (hedef) hasta koordinatı → hareketli BT (dozun BT'si) hasta koordinatı, P_m = R(P_f − c) + c + t.
   Toplama: hedef BT eksenlerinde 2,5 mm'lik ızgara; her doz kendi koordinatında üç doğrusal örneklenir.
   Fiziksel toplam ya da EQD2 (fraksiyon başı doz = plan dozu / planlanan fraksiyon). */

S.regT=S.regT||{};
/* --- 4×4 matris yardımcıları (satır düzeni) --- */
function m4ap(M,p){return [M[0]*p[0]+M[1]*p[1]+M[2]*p[2]+M[3],M[4]*p[0]+M[5]*p[1]+M[6]*p[2]+M[7],M[8]*p[0]+M[9]*p[1]+M[10]*p[2]+M[11]];}
function m4inv(M){
  const R=[M[0],M[1],M[2],M[4],M[5],M[6],M[8],M[9],M[10]],t=[M[3],M[7],M[11]];
  return [R[0],R[3],R[6],-(R[0]*t[0]+R[3]*t[1]+R[6]*t[2]),R[1],R[4],R[7],-(R[1]*t[0]+R[4]*t[1]+R[7]*t[2]),R[2],R[5],R[8],-(R[2]*t[0]+R[5]*t[1]+R[8]*t[2]),0,0,0,1];
}
/* parametreler [tx,ty,tz (mm), ax,ay,az (derece)], döndürme merkezi c */
function regMatrix(p,c){
  const [tx,ty,tz]=p,[a,b,g]=p.slice(3).map(x=>x*Math.PI/180);
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cg=Math.cos(g),sg=Math.sin(g);
  const R=[cb*cg,sa*sb*cg-ca*sg,ca*sb*cg+sa*sg, cb*sg,sa*sb*sg+ca*cg,ca*sb*sg-sa*cg, -sb,sa*cb,ca*cb];
  const Rc=[R[0]*c[0]+R[1]*c[1]+R[2]*c[2],R[3]*c[0]+R[4]*c[1]+R[5]*c[2],R[6]*c[0]+R[7]*c[1]+R[8]*c[2]];
  return [R[0],R[1],R[2],c[0]-Rc[0]+tx,R[3],R[4],R[5],c[1]-Rc[1]+ty,R[6],R[7],R[8],c[2]-Rc[2]+tz,0,0,0,1];
}
/* sabit FoR → hareketli FoR dönüşümü: aynı FoR ise null (birim), füzyon yoksa undefined */
function regGet(fFor,mFor){
  if(!fFor||!mFor||fFor===mFor)return null;
  const a=S.regT[fFor+'|'+mFor];if(a)return a.M;
  const b=S.regT[mFor+'|'+fFor];if(b)return m4inv(b.M);
  return undefined;
}
const forOf=s=>(s.vol&&s.vol.forUid)||s.forUid||(s.entries&&s.entries[0]&&s.entries[0].m.forUid)||'';
const anatSeries=()=>S.series.filter(s=>isAnat(s.mod)&&!s.color);
const ctOfFor=f=>anatSeries().filter(s=>forOf(s)===f).sort((a,b)=>(a.mod==='CT'?0:1)-(b.mod==='CT'?0:1)||b.n-a.n)[0]||null;
const planOfDose=s=>s.refPlan?S.rt.plans.find(p=>p.sop===s.refPlan):null;
function stLabel(st){
  const a=[st.desc&&st.desc!==st.label?st.desc:'',st.label].filter(Boolean).join(' · ');
  const tag=st.auto?TX('yapay zekâ / otomatik kontur'):st.appr==='APPROVED'?TX('onaylı'):st.appr?TX('onaysız'):'';
  return a+(tag?' ('+tag+')':'');
}

/* --- hacmin voksel ↔ hasta dönüşümü --- */
function v2p(V){const G=V.geom;return (i,j,k)=>[G.O[0]+G.r[0]*V.sx*i+G.c[0]*V.sy*j+G.n[0]*V.sz*k,G.O[1]+G.r[1]*V.sx*i+G.c[1]*V.sy*j+G.n[1]*V.sz*k,G.O[2]+G.r[2]*V.sx*i+G.c[2]*V.sy*j+G.n[2]*V.sz*k];}
/* hasta noktasını voksel koordinatına çeviren doğrusal dönüşüm, M (sabit→hareketli) ile birleşik: voxel = A·P + b */
function p2vAffine(V,M){
  const G=V.geom,rows=[[G.r,V.sx],[G.c,V.sy],[G.n,V.sz]];
  const R=M?[[M[0],M[1],M[2]],[M[4],M[5],M[6]],[M[8],M[9],M[10]]]:[[1,0,0],[0,1,0],[0,0,1]],t=M?[M[3],M[7],M[11]]:[0,0,0];
  return rows.map(([a,sp])=>{const row=[0,1,2].map(j=>(a[0]*R[0][j]+a[1]*R[1][j]+a[2]*R[2][j])/sp);
    const off=(a[0]*(t[0]-G.O[0])+a[1]*(t[1]-G.O[1])+a[2]*(t[2]-G.O[2]))/sp;return [...row,off];});
}

/* --- otomatik rijit füzyon (BT → BT) --- */
function regSamples(F,roi,step,maxN){
  const P=[],V=[],si=Math.max(1,Math.round(step/F.sx)),sj=Math.max(1,Math.round(step/F.sy)),sk=Math.max(1,Math.round(step/F.sz)),pf=v2p(F);
  for(let k=0;k<F.nz;k+=sk)for(let j=0;j<F.ny;j+=sj)for(let i=0;i<F.nx;i+=si){
    const v=volAt(F,[i,j,k]);if(v<-400)continue;
    const p=pf(i,j,k);if(roi&&(p[0]<roi.lo[0]||p[1]<roi.lo[1]||p[2]<roi.lo[2]||p[0]>roi.hi[0]||p[1]>roi.hi[1]||p[2]>roi.hi[2]))continue;
    P.push(p[0],p[1],p[2]);V.push(Math.max(-400,Math.min(1600,v)));
  }
  let n=V.length;
  /* fazla nokta varsa eşit aralıkla seçilir (rastgele seçim bazı n değerlerinde bitmeyebilir) */
  if(n>maxN){const st=n/maxN,P2=new Float32Array(3*maxN),V2=new Float32Array(maxN);
    for(let q=0;q<maxN;q++){const o=Math.min(n-1,Math.floor(q*st));P2[3*q]=P[3*o];P2[3*q+1]=P[3*o+1];P2[3*q+2]=P[3*o+2];V2[q]=V[o];}
    return {P:P2,v:V2};}
  return {P:Float32Array.from(P),v:Float32Array.from(V)};
}
/* normalize çapraz ilinti (−1…1), çakışma oranı düşükse ceza */
function regCost(smp,Mv,M){
  const A=p2vAffine(Mv,M),P=smp.P,v=smp.v,n=v.length,sl=Mv.slope,ic=Mv.icpt;
  let k=0,sa=0,sb=0,saa=0,sbb=0,sab=0;
  for(let q=0;q<n;q++){
    const x=P[3*q],y=P[3*q+1],z=P[3*q+2];
    const u=A[0][0]*x+A[0][1]*y+A[0][2]*z+A[0][3],w=A[1][0]*x+A[1][1]*y+A[1][2]*z+A[1][3],kk=A[2][0]*x+A[2][1]*y+A[2][2]*z+A[2][3];
    let b=sampleVol(Mv,u,w,kk);if(b!==b)continue;b=b*sl+ic;if(b<-400)b=-400;else if(b>1600)b=1600;
    const a=v[q];k++;sa+=a;sb+=b;saa+=a*a;sbb+=b*b;sab+=a*b;
  }
  if(k<50)return 1;
  const cov=sab-sa*sb/k,va=saa-sa*sa/k,vb=sbb-sb*sb/k,ncc=va>0&&vb>0?cov/Math.sqrt(va*vb):0;
  return -ncc*Math.min(1,k/(.5*n));
}
/* z doğrultusunda kemik profili ile kaba başlangıç kayması (hasta z ekseni) */
function zProfile(V,step){
  const pf=v2p(V),out=new Map(),sj=Math.max(1,Math.round(4/V.sy)),si=Math.max(1,Math.round(4/V.sx));
  for(let k=0;k<V.nz;k++){let c=0;for(let j=0;j<V.ny;j+=sj)for(let i=0;i<V.nx;i+=si)if(volAt(V,[i,j,k])>200)c++;
    const z=Math.round(pf(0,0,k)[2]/step);out.set(z,(out.get(z)||0)+c);}
  return out;
}
function bodyCentroid(V,zlo,zhi){
  const pf=v2p(V),s=[0,0,0];let n=0;const st=Math.max(1,Math.round(6/V.sx));
  for(let k=0;k<V.nz;k++){const z=pf(0,0,k)[2];if(zlo!=null&&(z<zlo||z>zhi))continue;
    for(let j=0;j<V.ny;j+=st)for(let i=0;i<V.nx;i+=st)if(volAt(V,[i,j,k])>-300){const p=pf(i,j,k);s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];n++;}}
  return n?s.map(x=>x/n):null;
}
function initShift(F,Mv){
  const step=4,pa=zProfile(F,step),pb=zProfile(Mv,step);
  const za=[...pa.keys()],zb=[...pb.keys()];
  const lo=Math.min(...zb)-Math.max(...za),hi=Math.max(...zb)-Math.min(...za);
  let best=-Infinity,bs=0;
  for(let s=lo;s<=hi;s++){let num=0,n=0,ma=0,mb=0;
    for(const [z,a] of pa){const b=pb.get(z+s);if(b==null)continue;n++;num+=a*b;ma+=a*a;mb+=b*b;}
    if(n<10)continue;const sc=num/Math.sqrt(ma*mb+1e-9)*Math.min(1,n/40);if(sc>best){best=sc;bs=s;}}
  const dz=bs*step;
  /* x, y: çakışan z aralığında gövde ağırlık merkezi farkı */
  const zf=za.map(z=>z*step),zlo=Math.max(Math.min(...zf),Math.min(...zb.map(z=>z*step))-dz),zhi=Math.min(Math.max(...zf),Math.max(...zb.map(z=>z*step))-dz);
  const cf=bodyCentroid(F,zlo,zhi),cm=bodyCentroid(Mv,zlo+dz,zhi+dz);
  return [cm&&cf?cm[0]-cf[0]:0,cm&&cf?cm[1]-cf[1]:0,dz];
}
/* dozun yüksek bölgesi (hareketli koordinat) → sabit BT'de odak kutusu */
function doseRoi(D,M0inv,frac,margin){
  const pf=v2p(D),thr=(D.hmax||0)*frac,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];let any=false;
  const st=2;
  for(let k=0;k<D.nz;k+=st)for(let j=0;j<D.ny;j+=st)for(let i=0;i<D.nx;i+=st){
    if(D.data[k*D.nx*D.ny+j*D.nx+i]*D.slope+D.icpt<thr)continue;any=true;
    const p=m4ap(M0inv,pf(i,j,k));for(let a=0;a<3;a++){if(p[a]<lo[a])lo[a]=p[a];if(p[a]>hi[a])hi[a]=p[a];}}
  return any?{lo:lo.map(x=>x-margin),hi:hi.map(x=>x+margin)}:null;
}
async function autoRegister(F,Mv,opt){
  opt=opt||{};
  const t0=initShift(F,Mv);
  let roi=null;
  if(opt.dose){roi=doseRoi(opt.dose,m4inv(regMatrix([...t0,0,0,0],[0,0,0])),.3,40);}
  const smp0=regSamples(F,roi,6,6000);
  if(smp0.v.length<500&&roi){roi=null;}
  const smpC=regSamples(F,roi,6,8000),smpF=regSamples(F,roi,3,25000);
  const c=[0,0,0];{const P=smpF.P,n=P.length/3;if(!n)return {p:[...t0,0,0,0],c:[0,0,0],M:regMatrix([...t0,0,0,0],[0,0,0]),ncc:0,roi:false,n:0};for(let q=0;q<n;q++){c[0]+=P[3*q];c[1]+=P[3*q+1];c[2]+=P[3*q+2];}c.forEach((x,i)=>c[i]=x/n);}
  /* t0 dünya kayması; döndürme merkezi c etrafında aynı kaydırma */
  let p=[...t0,0,0,0];
  const f=(q,smp)=>regCost(smp,Mv,regMatrix(q,c));
  /* z için ±60 mm kaba tarama (kemik profili tekrar eden omurlarda yanılabilir) */
  {let best=f(p,smpC),bp=p;for(let dz=-60;dz<=60;dz+=6){const q=[p[0],p[1],t0[2]+dz,0,0,0],v=f(q,smpC);if(v<best){best=v;bp=q;}}p=bp;}
  const levels=[{smp:smpC,st:[8,8,8,4,4,4],min:[1,1,1,.5,.5,.5]},{smp:smpF,st:[2,2,2,1,1,1],min:[.25,.25,.25,.1,.1,.1]}];
  let it=0;
  for(const L of levels){
    let cur=f(p,L.smp),st=L.st.slice();
    while(st.some((s,i)=>s>=L.min[i])){
      let imp=false;
      for(let d=0;d<6;d++){if(st[d]<L.min[d])continue;
        for(const sg of [1,-1]){const q=p.slice();q[d]+=sg*st[d];const v=f(q,L.smp);if(v<cur-1e-6){cur=v;p=q;imp=true;break;}}}
      if(!imp)st=st.map(s=>s/2);
      if(++it%6===0){if(opt.progress)opt.progress(-cur);await tick();}
    }
  }
  const ncc=-f(p,smpF);
  return {p,c,M:regMatrix(p,c),ncc,roi:!!roi,n:smpF.v.length};
}

/* --- doz toplama --- */
async function doseSum(cfg){
  const F=ensureVol(cfg.target);
  const items=cfg.items.map(it=>({...it,D:ensureVol(it.s)}));
  /* ızgara: hedef BT'deki (aynı FoR) ilk dozun kendi ızgarası ve çözünürlüğü (o doz yeniden örneklenmez);
     yoksa hedef BT eksenlerinde en ince doz aralığı. Kapsam: tüm dozların (hedefe taşınmış) sınır kutularının birleşimi ∩ BT */
  const baseD=(items.find(it=>!it.M)||{}).D,G=baseD?baseD.geom:F.geom;
  const hx=baseD?baseD.sx:Math.min(...items.map(it=>it.D.sx)),hy=baseD?baseD.sy:Math.min(...items.map(it=>it.D.sy)),hz=baseD?baseD.sz:Math.min(...items.map(it=>it.D.sz));
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],rel=p=>{const d=[p[0]-G.O[0],p[1]-G.O[1],p[2]-G.O[2]];return [d[0]*G.r[0]+d[1]*G.r[1]+d[2]*G.r[2],d[0]*G.c[0]+d[1]*G.c[1]+d[2]*G.c[2],d[0]*G.n[0]+d[1]*G.n[1]+d[2]*G.n[2]];};
  for(const it of items){const D=it.D,pf=v2p(D),Mi=it.M?m4inv(it.M):null;
    for(const i of [0,D.nx-1])for(const j of [0,D.ny-1])for(const k of [0,D.nz-1]){const q=rel(Mi?m4ap(Mi,pf(i,j,k)):pf(i,j,k));for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],q[a]);hi[a]=Math.max(hi[a],q[a]);}}}
  /* BT kapsamı (aynı eksen sisteminde) */
  {const pf=v2p(F),cl=[Infinity,Infinity,Infinity],ch=[-Infinity,-Infinity,-Infinity];
    for(const i of [0,F.nx-1])for(const j of [0,F.ny-1])for(const k of [0,F.nz-1]){const q=rel(pf(i,j,k));for(let a=0;a<3;a++){cl[a]=Math.min(cl[a],q[a]);ch[a]=Math.max(ch[a],q[a]);}}
    for(let a=0;a<3;a++){lo[a]=Math.max(lo[a],cl[a]);hi[a]=Math.min(hi[a],ch[a]);}}
  if(!(hi[0]>lo[0]&&hi[1]>lo[1]&&hi[2]>lo[2]))throw new Error(TX('Dozlar hedef BT ile çakışmıyor.'));
  /* taban doz ızgarasına hizala */
  const hs=[hx,hy,hz];for(let a=0;a<3;a++){lo[a]=Math.floor(lo[a]/hs[a]+1e-6)*hs[a];hi[a]=Math.ceil(hi[a]/hs[a]-1e-6)*hs[a];}
  const nx=Math.round((hi[0]-lo[0])/hx)+1,ny=Math.round((hi[1]-lo[1])/hy)+1,nz=Math.round((hi[2]-lo[2])/hz)+1,nxy=nx*ny;
  const O=[0,1,2].map(a=>G.O[a]+G.r[a]*lo[0]+G.c[a]*lo[1]+G.n[a]*lo[2]);
  const out=new Float32Array(nxy*nz);let mx=0;
  const pre=items.map(it=>({A:p2vAffine(it.D,it.M),D:it.D,sc:it.fxDel/it.nfx,dpf:it.nfx>0?1/it.nfx:0}));
  for(let k=0;k<nz;k++){
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const x=O[0]+G.r[0]*hx*i+G.c[0]*hy*j+G.n[0]*hz*k,y=O[1]+G.r[1]*hx*i+G.c[1]*hy*j+G.n[1]*hz*k,z=O[2]+G.r[2]*hx*i+G.c[2]*hy*j+G.n[2]*hz*k;
      let v=0;
      for(const q of pre){const A=q.A,D=q.D;
        let d=sampleVol(D,A[0][0]*x+A[0][1]*y+A[0][2]*z+A[0][3],A[1][0]*x+A[1][1]*y+A[1][2]*z+A[1][3],A[2][0]*x+A[2][1]*y+A[2][2]*z+A[2][3]);
        if(d!==d)continue;d=d*D.slope+D.icpt;if(d<=0)continue;
        if(cfg.mode==='eqd2'){const df=d*q.dpf;v+=d*q.sc*(df+cfg.ab)/(2+cfg.ab);}else v+=d*q.sc;
      }
      const o=k*nxy+j*nx+i;out[o]=v;if(v>mx)mx=v;
    }
    if(k%8===7){if(cfg.progress)cfg.progress((k+1)/nz);await tick();}
  }
  mx=mx||1;const slope=mx/65535,data=new Uint16Array(out.length);
  for(let i=0;i<out.length;i++)data[i]=Math.round(out[i]/slope);
  let mxi=0;for(let i=0;i<data.length;i++)if(data[i]>mxi)mxi=data[i];
  const hist=new Uint32Array(mxi+1);for(let i=0;i<data.length;i++)hist[data[i]]++;
  const t0=F.sliceTags&&F.sliceTags[0];
  const vol={id:++volCounter,nx,ny,nz,sx:hx,sy:hy,sz:hz,data,color:false,stride:1,min:0,max:mxi,slope,icpt:0,hist,psKnown:true,hmin:0,hmax:mxi*slope,mono1:false,wc:null,ww:null,uniform:true,
    mod:'RTDOSE',units:'Gy',suv:false,suvF:1,suvPerKg:null,forUid:F.forUid,geom:{O,r:G.r.slice(),c:G.c.slice(),n:G.n.slice(),hasPos:true},std:F.std,sliceTags:Array.from({length:nz},()=>t0),lut:null,lutKey:''};
  const names=items.map(it=>{const p=planOfDose(it.s);return (p?p.label:it.s.desc||'RTDOSE')+(it.fxDel!==it.nfx?` ${it.fxDel}/${it.nfx}fx`:'');}).join(' + ');
  const desc=`${TX('Doz toplamı')} (${cfg.mode==='eqd2'?'EQD2 α/β '+fmt(cfg.ab):TX('fiziksel')}): ${names}`;
  const s={key:'sum'+vol.id,name:`RTDOSE · ${desc}`,desc,snum:0,n:nz,entries:null,vol,markers:[],mod:'RTDOSE',color:false,sum:true,forUid:F.forUid};
  S.series.push(s);refreshSeriesList();
  return s;
}

/* --- Doz toplama penceresi --- */
const SUMST={fx:{},use:{},mode:'phys',ab:3,focus:true};
function sumWin(){
  const w=mkWin('sumWin','Doz toplama',900);w.querySelector('h2').textContent=TX('Doz toplama');
  w.querySelector('.sub').textContent=TX('Aynı BT\'deki planlar doğrudan toplanır. Farklı BT\'deki planlar için önce iki BT otomatik rijit füzyonla eşlenir; sonucu kontrol edip gerekirse düzeltin.');
  const b=w.querySelector('.wbody'),targets=anatSeries();
  const doses=S.series.filter(s=>s.mod==='RTDOSE'&&!s.sum);
  if(!targets.length||!doses.length){b.innerHTML=`<p class="hint">${esc(TX('Doz toplama için en az bir BT ve bir RTDOSE yükleyin.'))}</p>`;w._redraw=()=>sumWin();w.hidden=false;return;}
  let tgt=SUMST.target&&targets.includes(SUMST.target)?SUMST.target:(S.cur&&targets.includes(S.cur)?S.cur:targets.find(s=>doses.some(d=>forOf(d)===forOf(s)))||targets[0]);SUMST.target=tgt;
  const fT=forOf(tgt);
  const rows=doses.map((d,i)=>{
    const p=planOfDose(d),nfx=p&&p.fx>0?p.fx:1,key=d.key;if(SUMST.fx[key]==null)SUMST.fx[key]=nfx;if(SUMST.use[key]==null)SUMST.use[key]=forOf(d)===fT;
    const fD=forOf(d),ct=ctOfFor(fD);let rel,btn='';
    if(fD===fT)rel=TX('Aynı BT');
    else if(!ct)rel=TX('Bu dozun BT\'si yüklü değil');
    else{const R=S.regT[fT+'|'+fD];
      rel=R?`${TX('Füzyon')}: ${R.p.slice(0,3).map(x=>x.toFixed(1)).join(', ')} mm · ${R.p.slice(3).map(x=>x.toFixed(1)).join(', ')}°${R.ncc!=null?' · NCC '+R.ncc.toFixed(3):''}${R.manual?' · '+TX('elle düzeltildi'):''}`:TX('Füzyon yapılmadı');
      btn=`<button class="btn" type="button" data-reg="${i}">${esc(TX(R?'Füzyonu yenile':'Füzyon yap'))}</button>${R?` <button class="btn" type="button" data-show="${i}">${esc(TX('Füzyonu göster'))}</button>`:''}`;}
    const ok=fD===fT||!!S.regT[fT+'|'+fD];
    return `<tr><td><input type="checkbox" data-use="${i}" ${SUMST.use[key]&&ok?'checked':''} ${ok?'':'disabled'}></td><td>${esc(p?p.label:d.desc||'RTDOSE')}${p&&p.rx?` · ${fmt(p.rx)} Gy`:''}${p&&p.appr?` · ${esc(p.appr==='APPROVED'?TX('onaylı'):p.appr)}`:''}</td><td>${p&&p.fx?p.fx:'–'}</td><td><input type="number" min="0" step="1" data-fx="${i}" value="${SUMST.fx[key]}" style="width:64px"></td><td>${fmt(ensureVol(d).hmax)} Gy</td><td>${esc(rel)} ${btn}</td></tr>`;
  }).join('');
  b.innerHTML=`<div class="row"><label>${esc(TX('Hedef BT'))} <select id="sumTgt">${targets.map((s,i)=>`<option value="${i}" ${s===tgt?'selected':''}>${esc(shortName(s))}</option>`).join('')}</select></label>
<label class="chk"><input type="checkbox" id="sumFocus" ${SUMST.focus?'checked':''}> ${esc(TX('Füzyonu doz bölgesine odakla'))}</label></div>
<div class="tagwrap"><table class="dvhtbl"><tr><th></th><th>${esc(TX('Plan'))}</th><th>${esc(TX('Planlanan fraksiyon'))}</th><th>${esc(TX('Uygulanan fraksiyon'))}</th><th>${esc(TX('Dmaks'))}</th><th>${esc(TX('BT ilişkisi'))}</th></tr>${rows}</table></div>
<div class="row"><label>${esc(TX('Toplama'))} <select id="sumMode"><option value="phys" ${SUMST.mode==='phys'?'selected':''}>${esc(TX('Fiziksel doz'))}</option><option value="eqd2" ${SUMST.mode==='eqd2'?'selected':''}>EQD2</option></select></label>
<label>α/β (Gy) <input id="sumAB" type="number" step="0.5" min="0.5" value="${SUMST.ab}" style="width:70px" ${SUMST.mode==='eqd2'?'':'disabled'}></label>
<button class="btn go" type="button" id="sumGo">${esc(TX('Topla'))}</button></div>
<div id="sumAdj"></div>
<p class="menuhint">${esc(TX('Plan dozu, uygulanan fraksiyon / planlanan fraksiyon oranıyla ölçeklenir. EQD2\'de fraksiyon başı doz = plan dozu / planlanan fraksiyon. Füzyon rijittir (döndürme + kaydırma); organ hareketi ve şekil değişimi hesaba girmez. Klinik karar için planlama sisteminin toplamıyla karşılaştırın.'))}</p>`;
  b.querySelector('#sumTgt').onchange=e=>{SUMST.target=targets[+e.target.value];SUMST.use={};sumWin();};
  b.querySelector('#sumFocus').onchange=e=>{SUMST.focus=e.target.checked;};
  b.querySelector('#sumMode').onchange=e=>{SUMST.mode=e.target.value;b.querySelector('#sumAB').disabled=SUMST.mode!=='eqd2';};
  b.querySelector('#sumAB').onchange=e=>{SUMST.ab=+e.target.value||3;};
  b.querySelectorAll('[data-use]').forEach(x=>x.onchange=()=>{SUMST.use[doses[+x.dataset.use].key]=x.checked;});
  b.querySelectorAll('[data-fx]').forEach(x=>x.onchange=()=>{SUMST.fx[doses[+x.dataset.fx].key]=Math.max(0,+x.value||0);});
  b.querySelectorAll('[data-reg]').forEach(x=>x.onclick=()=>runReg(tgt,doses[+x.dataset.reg]));
  b.querySelectorAll('[data-show]').forEach(x=>x.onclick=()=>showReg(tgt,doses[+x.dataset.show]));
  b.querySelector('#sumGo').onclick=async()=>{
    const sel=doses.filter(d=>SUMST.use[d.key]&&(forOf(d)===fT||S.regT[fT+'|'+forOf(d)]));
    if(!sel.length){setStatus(TX('Toplanacak doz seçin.'),true);return;}
    const items=sel.map(d=>{const p=planOfDose(d),nfx=p&&p.fx>0?p.fx:1;return {s:d,nfx,fxDel:SUMST.fx[d.key]!=null?SUMST.fx[d.key]:nfx,M:forOf(d)===fT?null:S.regT[fT+'|'+forOf(d)].M};});
    try{w.hidden=true;setStatus(TX('Doz toplamı hesaplanıyor.'));await tick();
      const s=await doseSum({target:tgt,items,mode:SUMST.mode,ab:SUMST.ab,progress:f=>setStatus(`${TX('Doz toplamı hesaplanıyor.')} %${Math.round(f*100)}`)});
      renderRT();$('#rtDoseSel').value=String(S.series.indexOf(s));renderRT();goMPR(tgt);setOverlay(s);
      setStatus(()=>`${s.desc} · ${TX('Dmaks')} ${fmt(s.vol.hmax)} Gy`);
    }catch(err){setStatus(TX('Doz toplanamadı: ')+err.message,true);}
  };
  w._redraw=()=>sumWin();w.hidden=false;
}
async function runReg(tgt,dose){
  const F=ensureVol(tgt),fD=forOf(dose),ct=ctOfFor(fD);if(!ct)return;
  const Mv=ensureVol(ct),D=ensureVol(dose),w=$('#sumWin');
  setStatus(TX('Füzyon hesaplanıyor (otomatik rijit).'));await tick();
  try{
    const r=await autoRegister(F,Mv,{dose:SUMST.focus?D:null,progress:v=>setStatus(`${TX('Füzyon hesaplanıyor (otomatik rijit).')} NCC ${v.toFixed(3)}`)});
    S.regT[forOf(tgt)+'|'+fD]={p:r.p,c:r.c,M:r.M,ncc:r.ncc,roi:r.roi};
    setStatus(()=>`${TX('Füzyon tamam')}: ${r.p.slice(0,3).map(x=>x.toFixed(1)).join(', ')} mm · ${r.p.slice(3).map(x=>x.toFixed(1)).join(', ')}° · NCC ${r.ncc.toFixed(3)}${r.roi?' · '+TX('doz bölgesine odaklı'):''}`);
    if(S.ov)setOverlay(S.ov.series);sumWin();
  }catch(err){setStatus(TX('Füzyon yapılamadı: ')+err.message,true);}
}
/* füzyonu görsel kontrol: hedef BT üzerinde hareketli BT kaplama; elle düzeltme alanları */
function showReg(tgt,dose){
  const fT=forOf(tgt),fD=forOf(dose),ct=ctOfFor(fD),R=S.regT[fT+'|'+fD];if(!ct||!R)return;
  goMPR(tgt);setOverlay(ct);S.ovCmap='hot';S.ovA=.6;S.ovLo=150;S.ovHi=1000;updateOvUI();requestRender();
  const box=$('#sumAdj');if(!box)return;
  box.innerHTML=`<h3 class="dch"><span>${esc(TX('Füzyonu elle düzelt'))}</span> · ${esc(shortName(ct))}</h3><div class="row">${['x','y','z'].map((a,i)=>`<label>${a} (mm) <input type="number" step="0.5" data-p="${i}" value="${R.p[i].toFixed(1)}" style="width:72px"></label>`).join('')}${['x','y','z'].map((a,i)=>`<label>${esc(TX('dönme'))} ${a} (°) <input type="number" step="0.2" data-p="${i+3}" value="${R.p[i+3].toFixed(1)}" style="width:66px"></label>`).join('')}<button class="btn" type="button" id="sumFold">${esc(TX('Kaydırma düğmelerini füzyona ekle'))}</button></div>
<p class="menuhint">${esc(TX('Kaplama olarak hareketli BT gösteriliyor (kemik sıcak renkte). Kemikler örtüşmeli. Değerleri değiştirince görüntü hemen güncellenir. Ayarlar\'daki kaydırma okları da kullanılabilir; sonra Kaydırma düğmelerini füzyona ekle\'ye basın.'))}</p>`;
  box.querySelectorAll('[data-p]').forEach(x=>x.oninput=()=>{R.p[+x.dataset.p]=+x.value||0;R.M=regMatrix(R.p,R.c);R.manual=true;R.ncc=null;if(S.ov&&S.ov.series===ct)setOverlay(ct);});
  box.querySelector('#sumFold').onclick=()=>{
    /* kaplama kaydırması (hareketli koordinatta −off) çevrilip öteleme parametresine katılır */
    const off=S.ovOff||[0,0,0];R.p[0]-=off[0];R.p[1]-=off[1];R.p[2]-=off[2];R.M=regMatrix(R.p,R.c);R.manual=true;R.ncc=null;S.ovOff=[0,0,0];if(S.ov&&S.ov.key)delete S.offs[S.ov.key];if(S.ov)setOverlay(S.ov.series);showReg(tgt,dose);
  };
}

$('#rtSumBtn').onclick=()=>sumWin();
if($('#sumTopBtn'))$('#sumTopBtn').onclick=()=>sumWin();

/* --- yapı seti varsayılanları: aynı BT'de onaylı/klinik set varsa yapay zekâ setleri ve masa konturları başta gizli --- */
function applyRsDefaults(){
  S.rt.sets.forEach(st=>{if(st._def||st.user)return;st._def=true;
    const clin=S.rt.sets.some(o=>o!==st&&!o.user&&!o.auto&&o.forUid===st.forUid&&o.rois.length>1);
    st.rois.forEach(r=>{if((st.auto&&clin)||/couch|masa/i.test(r.name))r.show=false;});});
}
/* --- üst çubuktaki DVH düğmesi: ekrandaki doz + aynı BT'nin yapı seti --- */
async function dvhTop(){
  let ds=S.ov&&S.ov.vol.mod==='RTDOSE'?S.ov.series:null;
  if(!ds){const v=$('#rtDoseSel').value;if(v!=='')ds=S.series[+v];}
  if(!ds||ds.mod!=='RTDOSE'){const f=S.cur?forOf(S.cur):'';ds=S.series.find(s=>s.mod==='RTDOSE'&&forOf(s)===f)||S.series.find(s=>s.mod==='RTDOSE');}
  if(!ds){setStatus(TX('DVH için doz serisi yok.'),true);return;}
  const D=ensureVol(ds),sets=structsFor(D).filter(st=>st.rois.length);
  if(!sets.length){setStatus(TX('DVH için bu dozun BT\'sinde yapı seti (RTSTRUCT) yok.'),true);return;}
  applyRsDefaults();
  if(!sets.some(st=>st.rois.some(r=>r.show)))sets.forEach(st=>st.rois.forEach(r=>{if(!/couch|masa/i.test(r.name))r.show=true;}));
  $('#rtDoseSel').value=String(S.series.indexOf(ds));renderRT();
  try{await computeDVH();}catch(err){setStatus('DVH hesaplanamadı: '+err.message,true);}
}
$('#dvhTopBtn').onclick=()=>dvhTop();
