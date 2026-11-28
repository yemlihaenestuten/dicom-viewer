
/* ---------- V.5 araçları: SUV birimi, elips ROI, küre VOI, sine, kalın kesit, RT yapı ve doz, DVH ---------- */
S.rt={sets:[],doseSi:-1};
const unitOf=vol=>!vol?'':vol.units==='SUVbw'?' SUV':vol.mod==='RTDOSE'?' Gy':vol.mod==='CT'?' HU':'';
const unitName=vol=>!vol?'':vol.units==='SUVbw'?'SUV':vol.mod==='RTDOSE'?'Gy':vol.mod==='CT'?'HU':'';

/* --- istatistik yardımcıları --- */
function statAcc(){return {n:0,s:0,s2:0,mn:Infinity,mx:-Infinity,on:0,os:0,omx:-Infinity,omn:Infinity};}
function statAdd(a,v,o){a.n++;a.s+=v;a.s2+=v*v;if(v<a.mn)a.mn=v;if(v>a.mx)a.mx=v;if(o!=null){a.on++;a.os+=o;if(o>a.omx)a.omx=o;if(o<a.omn)a.omn=o;}}
function statDone(a){
  if(!a.n)return null;
  const mean=a.s/a.n,sd=Math.sqrt(Math.max(0,a.s2/a.n-mean*mean));
  return {n:a.n,mean,sd,min:a.mn,max:a.mx,ovMean:a.on?a.os/a.on:null,ovMax:a.on?a.omx:null,ovMin:a.on?a.omn:null};
}
function statText(st,vol,short){
  if(!st)return '';
  const u=unitName(vol),ou=S.ov?unitName(S.ov.vol):'';
  if(short&&st.ovMax!=null)return `${S.ov?(S.ov.vol.mod||''):''} ${TX('Maks.')} ${fmt(st.ovMax)}${ou?' '+ou:''} · ${TX('Ort.')} ${fmt(st.ovMean)}`;
  let t=`${TX('Ort.')} ${fmt(st.mean)}${u?' '+u:''} ± ${fmt(st.sd)} · ${TX('Maks.')} ${fmt(st.max)}`;
  if(!short)t+=` · ${TX('Min.')} ${fmt(st.min)}`;
  if(st.ovMax!=null)t+=` · ${S.ov?(S.ov.vol.mod||''):''} ${TX('Maks.')} ${fmt(st.ovMax)}${ou?' '+ou:''} ${TX('Ort.')} ${fmt(st.ovMean)}`;
  return t;
}

/* --- elips ROI --- */
function ellipseStats(r,vol){
  const g=geo[r.id](vol),cu=(r.a[0]+r.b[0])/2,cw=(r.a[1]+r.b[1])/2,ru=Math.abs(r.b[0]-r.a[0])/2,rw=Math.abs(r.b[1]-r.a[1])/2;
  if(ru<.5||rw<.5)return null;
  const d=VIEWS.find(x=>x.id===r.id).d,base=[...S.c];base[d]=r.depth;
  const acc=statAcc();
  for(let w=Math.max(0,Math.floor(cw-rw));w<=Math.min(g.h-1,Math.ceil(cw+rw));w++)
    for(let u=Math.max(0,Math.floor(cu-ru));u<=Math.min(g.w-1,Math.ceil(cu+ru));u++){
      const a=(u+.5-cu)/ru,b=(w+.5-cw)/rw;if(a*a+b*b>1)continue;
      const c=fromUV(r.id,u,w,base,vol);
      statAdd(acc,volAt(vol,c),S.ov?ovValueAt(c):null);
    }
  const st=statDone(acc);if(st)st.area=st.n*g.pw*g.ph;
  return st;
}
function finishEllipse(v){
  const t=v.tmpE;v.tmpE=null;
  const vol=S.cur.vol,g=geo[t.id](vol);
  if(Math.abs(t.b[0]-t.a[0])*g.pw<1||Math.abs(t.b[1]-t.a[1])*g.ph<1){requestRender();return;}
  t.st=ellipseStats(t,vol);
  if(t.st){(S.cur.rois=S.cur.rois||[]).push(t);renderRulers();}
  requestRender();
}

/* --- küre VOI (3B) --- */
function sphereStats(sp,vol){
  const {sx,sy,sz,nx,ny,nz}=vol,[ci,cj,ck]=sp.c,r=sp.r,acc=statAcc();
  const di=Math.ceil(r/sx),dj=Math.ceil(r/sy),dk=Math.ceil(r/sz);
  for(let k=Math.max(0,ck-dk);k<=Math.min(nz-1,ck+dk);k++)
    for(let j=Math.max(0,cj-dj);j<=Math.min(ny-1,cj+dj);j++)
      for(let i=Math.max(0,ci-di);i<=Math.min(nx-1,ci+di);i++){
        const x=(i-ci)*sx,y=(j-cj)*sy,z=(k-ck)*sz;if(x*x+y*y+z*z>r*r)continue;
        const c=[i,j,k];statAdd(acc,volAt(vol,c),S.ov?ovValueAt(c):null);
      }
  const st=statDone(acc);if(st)st.vol=st.n*sx*sy*sz/1000;
  return st;
}
function finishSphere(v){
  const t=v.tmpS;v.tmpS=null;
  if(!(t.r>=1)){requestRender();return;}
  const sp={c:[...t.c],r:t.r};sp.st=sphereStats(sp,S.cur.vol);
  if(sp.st){(S.cur.vois=S.cur.vois||[]).push(sp);renderRulers();}
  requestRender();
}

/* --- ölçüm listesine ROI ve VOI ekleme --- */
function renderRoiList(ul){
  const s=S.cur;if(!s)return;
  const vol=s.vol;s.rois=s.rois||[];s.vois=s.vois||[];
  let n=s.rulers.length;
  s.rois.forEach((r,i)=>{
    r.st=ellipseStats(r,vol);n++;
    const li=document.createElement('li'),v=VIEWS.find(x=>x.id===r.id);
    li.innerHTML='<button class="go"></button><button class="del" aria-label="Ölçümü sil">×</button>';
    li.querySelector('.go').textContent=`${TX('Elips')} ${i+1} · ${TX(v.name)} · ${TX('kesit '+(r.depth+1))} · ${r.st?(r.st.area).toFixed(1)+' mm² · '+statText(r.st,vol):''}`;
    li.querySelector('.go').onclick=()=>{S.main=r.id;S.full=false;S.c[v.d]=r.depth;layout();syncUI();requestRender();};
    li.querySelector('.del').onclick=()=>{s.rois.splice(i,1);renderRulers();requestRender();};
    li.setAttribute('data-nt','');ul.appendChild(li);
  });
  s.vois.forEach((sp,i)=>{
    sp.st=sphereStats(sp,vol);n++;
    const li=document.createElement('li');
    li.innerHTML='<button class="go"></button><button class="del" aria-label="Ölçümü sil">×</button>';
    li.querySelector('.go').textContent=`${TX('Küre')} ${i+1} · r ${sp.r.toFixed(1)} mm · ${sp.st?sp.st.vol.toFixed(2)+' cm³ · '+statText(sp.st,vol):''}`;
    li.querySelector('.go').onclick=()=>{S.c=[...sp.c];syncUI();requestRender();};
    li.querySelector('.del').onclick=()=>{s.vois.splice(i,1);renderRulers();requestRender();};
    li.setAttribute('data-nt','');ul.appendChild(li);
  });
  $('#rlN').textContent=n;
}

/* --- görünüm üstü çizimler: elips, küre, RT konturları, izodoz --- */
function labelAt(ctx,txt,x,y,col,dpr){
  const tw=ctx.measureText(txt).width;
  ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect(x-3*dpr,y-12*dpr,tw+6*dpr,16*dpr);
  ctx.fillStyle=col;ctx.fillText(txt,x,y);
}
function drawExtras(v,ctx,vol,g,x0,y0,dw,dh,dpr){
  const sxp=dw/g.w,syp=dh/g.h,s=S.cur;
  ctx.save();ctx.globalAlpha=1;ctx.textAlign='left';
  /* izodoz çizgileri */
  if(v.iso&&S.ov){
    ctx.save();ctx.translate(x0,y0);ctx.scale(sxp,syp);
    v.iso.forEach(L=>{ctx.strokeStyle=L.col;ctx.lineWidth=1.6*dpr/Math.max(sxp,syp);ctx.stroke(L.path);});
    ctx.restore();
    if(W_ok(v,dpr)){let yy=34*dpr;v.iso.forEach(L=>{labelAt(ctx,`${L.pct}% · ${fmt(L.val)} Gy`,v.cv.width-110*dpr,yy,L.col,dpr);yy+=16*dpr;});}
  }
  /* RT yapı konturları */
  drawStructs(v,ctx,vol,g,x0,y0,sxp,syp,dpr);
  /* elipsler */
  const el=(s.rois||[]).filter(r=>r.id===v.id&&r.depth===S.c[v.d]);if(v.tmpE)el.push(v.tmpE);
  el.forEach(r=>{
    const cx=x0+(r.a[0]+r.b[0])/2*sxp,cy=y0+(r.a[1]+r.b[1])/2*syp,rx=Math.abs(r.b[0]-r.a[0])/2*sxp,ry=Math.abs(r.b[1]-r.a[1])/2*syp;
    ctx.strokeStyle='#5fe3ff';ctx.lineWidth=1.6*dpr;ctx.beginPath();ctx.ellipse(cx,cy,Math.max(rx,.1),Math.max(ry,.1),0,0,6.2832);ctx.stroke();
    if(r.st)labelAt(ctx,statText(r.st,vol,true),cx+rx+6*dpr,cy-ry+12*dpr,'#5fe3ff',dpr);
  });
  /* küreler: bu düzlemdeki kesit dairesi */
  const sps=(s.vois||[]).slice();if(v.tmpS&&v.tmpS.id===v.id)sps.push(v.tmpS);
  const spc=[vol.sx,vol.sy,vol.sz];
  sps.forEach(sp=>{
    const d=(S.c[v.d]-sp.c[v.d])*spc[v.d];if(Math.abs(d)>=sp.r)return;
    const rin=Math.sqrt(sp.r*sp.r-d*d),[u,w]=toUV(v.id,sp.c,vol),cx=x0+(u+.5)*sxp,cy=y0+(w+.5)*syp;
    const rx=rin/g.pw*sxp,ry=rin/g.ph*syp;
    ctx.strokeStyle='#ff9be0';ctx.lineWidth=1.6*dpr;ctx.setLineDash(d===0?[]:[5*dpr,3*dpr]);
    ctx.beginPath();ctx.ellipse(cx,cy,Math.max(rx,.1),Math.max(ry,.1),0,0,6.2832);ctx.stroke();ctx.setLineDash([]);
    if(sp.st&&d===0)labelAt(ctx,statText(sp.st,vol,true),cx+rx+6*dpr,cy-ry+12*dpr,'#ff9be0',dpr);
    else if(!sp.st)labelAt(ctx,`r ${sp.r.toFixed(1)} mm`,cx+rx+6*dpr,cy,'#ff9be0',dpr);
  });
  ctx.restore();
}
const W_ok=(v,dpr)=>v.cv.width/dpr>320;

/* --- izodoz: kare yürüme (marching squares), görüntü pikseli biriminde Path2D --- */
const ISO_LV=[[107,'#ff2bd6'],[100,'#ff3030'],[95,'#ff8c1a'],[90,'#ffe11a'],[80,'#7dff3a'],[70,'#1ad9ff'],[50,'#3a6bff'],[30,'#a07bff']];
function isoPaths(vals,W,H,O){
  const ref=S.refDose>0?S.refDose:O.hmax;if(!(ref>0))return null;
  const out=[];
  for(const [pct,col] of ISO_LV){
    const t=ref*pct/100,p=new Path2D();let any=false;
    for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){
      const a=vals[y*W+x],b=vals[y*W+x+1],c=vals[(y+1)*W+x+1],d=vals[(y+1)*W+x];
      if(a!==a||b!==b||c!==c||d!==d)continue;
      const idx=(a>=t?8:0)|(b>=t?4:0)|(c>=t?2:0)|(d>=t?1:0);if(idx===0||idx===15)continue;
      const X=x+.5,Y=y+.5,f=(p,q)=>(t-p)/(q-p);
      const T_=[X+f(a,b),Y],R_=[X+1,Y+f(b,c)],B_=[X+f(d,c),Y+1],L_=[X,Y+f(a,d)];
      const seg=(P,Q)=>{p.moveTo(P[0],P[1]);p.lineTo(Q[0],Q[1]);any=true;};
      switch(idx){
        case 1:case 14:seg(L_,B_);break;case 2:case 13:seg(B_,R_);break;case 3:case 12:seg(L_,R_);break;
        case 4:case 11:seg(T_,R_);break;case 6:case 9:seg(T_,B_);break;case 7:case 8:seg(L_,T_);break;
        case 5:seg(L_,T_);seg(B_,R_);break;case 10:seg(T_,R_);seg(L_,B_);break;
      }
    }
    if(any)out.push({pct,col,val:t,path:p});
  }
  return out;
}

/* --- RT yapı setleri --- */
function addStructSet(st){
  if(!st||!st.rois.length)return false;
  st.rois.forEach((r,i)=>{r.show=true;r.vox={};if(!r.color)r.color=[[255,80,80],[80,200,255],[120,255,120],[255,220,60],[220,120,255],[255,160,60]][i%6];r.css=`rgb(${r.color.join(',')})`;});
  S.rt.sets.push(st);return true;
}
const structsFor=vol=>S.rt.sets.filter(st=>!st.forUid||!vol.forUid||st.forUid===vol.forUid);
/* konturları bu hacmin voksel koordinatına çevir (önbellekli) */
function roiVox(r,vol){
  if(r.vox[vol.id])return r.vox[vol.id];
  const G=vol.geom,O=G.O,inv=P=>{const d=[P[0]-O[0],P[1]-O[1],P[2]-O[2]];return [(d[0]*G.r[0]+d[1]*G.r[1]+d[2]*G.r[2])/vol.sx,(d[0]*G.c[0]+d[1]*G.c[1]+d[2]*G.c[2])/vol.sy,(d[0]*G.n[0]+d[1]*G.n[1]+d[2]*G.n[2])/vol.sz];};
  const out=r.contours.map(ct=>{const p=ct.pts.map(inv);let k=0;p.forEach(q=>k+=q[2]);return {k:Math.round(k/p.length),pts:p};});
  r.vox[vol.id]=out;return out;
}
function drawStructs(v,ctx,vol,g,x0,y0,sxp,syp,dpr){
  if(!S.rt.sets.length||!vol.geom.hasPos||vol.color)return;
  const sets=structsFor(vol);if(!sets.length)return;
  ctx.lineWidth=1.5*dpr;
  for(const st of sets)for(const r of st.rois){
    if(!r.show)continue;ctx.strokeStyle=r.css;ctx.fillStyle=r.css;
    const cs=roiVox(r,vol);
    if(v.id==='ax'){
      ctx.beginPath();
      for(const ct of cs){if(ct.k!==S.c[2])continue;ct.pts.forEach((q,i)=>{const X=x0+(q[0]+.5)*sxp,Y=y0+(q[1]+.5)*syp;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);});ctx.closePath();}
      ctx.stroke();
    }else{
      /* koronal/sagittal: aksiyel konturların bu düzlemi kestiği noktalar kısa çizgi olarak */
      const plane=v.id==='co'?S.c[1]+.0:S.c[0]+.0,ax=v.id==='co'?1:0,ot=v.id==='co'?0:1;
      ctx.beginPath();
      for(const ct of cs){
        if(ct.k<0||ct.k>=vol.nz)continue;
        const P=ct.pts,n=P.length,wy=vol.nz-1-ct.k;
        for(let i=0;i<n;i++){
          const a=P[i],b=P[(i+1)%n];
          if((a[ax]<=plane)===(b[ax]<=plane))continue;
          const t=(plane-a[ax])/(b[ax]-a[ax]),u=a[ot]+t*(b[ot]-a[ot]),X=x0+(u+.5)*sxp;
          ctx.moveTo(X,y0+wy*syp);ctx.lineTo(X,y0+(wy+1)*syp);
        }
      }
      ctx.stroke();
    }
  }
}
function renderRT(){
  const ul=$('#rtList');if(!ul)return;ul.innerHTML='';let n=0;
  S.rt.sets.forEach(st=>{
    const h=document.createElement('li');h.className='set';h.textContent=st.label+(st.forUid&&S.cur&&S.cur.vol&&S.cur.vol.forUid&&st.forUid!==S.cur.vol.forUid?' · '+TX('başka referans çerçevesi'):'');ul.appendChild(h);
    st.rois.forEach(r=>{
      n++;const li=document.createElement('li');
      li.innerHTML='<input type="checkbox"><span class="sw"></span><span class="nm"></span>';
      li.querySelector('input').checked=r.show;li.querySelector('.sw').style.background=r.css;li.querySelector('.nm').textContent=r.name;
      li.querySelector('input').onchange=e=>{r.show=e.target.checked;requestRender();};
      ul.appendChild(li);
    });
  });
  $('#rtN').textContent=n;
  /* doz serileri */
  const sel=$('#rtDoseSel'),cur=sel.value;sel.innerHTML='';
  S.series.forEach((s,i)=>{if(s.mod==='RTDOSE')sel.add(new Option(s.desc||('RTDOSE '+(i+1)),i));});
  if(!sel.options.length)sel.add(new Option(TX('Doz serisi yok'),''));
  if([...sel.options].some(o=>o.value===cur))sel.value=cur;
  const has=sel.value!=='';['rtDoseOv','doseMode','refDose','dvhBtn'].forEach(id=>$('#'+id).disabled=!has&&id!=='dvhBtn');
  $('#dvhBtn').disabled=!has||!n;
  $('#doseMode').value=S.doseMode;
  if(has&&!(S.refDose>0)){const d=S.series[+sel.value];$('#refDose').placeholder=d&&d.vol?fmt(d.vol.hmax):'';}
  else $('#refDose').value=S.refDose>0?S.refDose:'';
}
$('#rtAll').onclick=()=>{S.rt.sets.forEach(st=>st.rois.forEach(r=>r.show=true));renderRT();requestRender();};
$('#rtNone').onclick=()=>{S.rt.sets.forEach(st=>st.rois.forEach(r=>r.show=false));renderRT();requestRender();};
$('#doseMode').onchange=e=>{S.doseMode=e.target.value;requestRender();};
$('#refDose').onchange=e=>{S.refDose=+e.target.value||0;requestRender();};
$('#rtDoseOv').onclick=()=>{
  const si=$('#rtDoseSel').value;if(si==='')return;const dose=S.series[+si];
  let base=S.mode==='mpr'&&S.cur&&S.cur!==dose&&isAnat(S.cur.mod)?S.cur:null;
  if(!base)base=S.series.find(s=>isAnat(s.mod)&&!s.color&&(!s.vol||!dose.vol||!s.vol.forUid||s.vol.forUid===dose.vol.forUid))||S.series.find(s=>isAnat(s.mod)&&!s.color);
  if(!base){setStatus('Dozu göstermek için bir BT ya da MR serisi gerekli.',true);return;}
  try{if(S.mode==='grid')S.lastGrid=[S.grid.r,S.grid.c];goMPR(base);setOverlay(dose);setStatus(`${shortName(base)} + ${shortName(dose)}`);}
  catch(err){setStatus('Füzyon kurulamadı: '+err.message,true);}
};

/* --- DVH --- */
function doseAtPatient(D,P){
  const G=D.geom,d=[P[0]-G.O[0],P[1]-G.O[1],P[2]-G.O[2]];
  const v=sampleVol(D,(d[0]*G.r[0]+d[1]*G.r[1]+d[2]*G.r[2])/D.sx,(d[0]*G.c[0]+d[1]*G.c[1]+d[2]*G.c[2])/D.sy,(d[0]*G.n[0]+d[1]*G.n[1]+d[2]*G.n[2])/D.sz);
  return v!==v?0:v*D.slope+D.icpt;
}
/* yapı içini tarama çizgisiyle (çift-tek kuralı) örnekler; her örnek için cb(P) çağırır, döner: örnek başına hacim mm³ */
function scanROI(r,cb){
  /* düzlem koordinatları: kontur noktalarının ortalama normali (çoğunlukla z) */
  const planes=new Map();
  r.contours.forEach(ct=>{if(ct.type==='POINT'||ct.pts.length<3)return;const z=Math.round(ct.pts[0][2]*100)/100;if(!planes.has(z))planes.set(z,[]);planes.get(z).push(ct.pts);});
  const zs=[...planes.keys()].sort((a,b)=>a-b);if(!zs.length)return 0;
  const dz=zs.length>1?(()=>{const d=[];for(let i=1;i<zs.length;i++)d.push(zs[i]-zs[i-1]);d.sort((a,b)=>a-b);return d[d.length>>1]||1;})():1;
  /* örnek aralığı: toplam alana göre (en çok ~2 milyon nokta) */
  let area=0;planes.forEach(L=>L.forEach(p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[i],w=p[(i+1)%p.length];a+=q[0]*w[1]-w[0]*q[1];}area+=Math.abs(a)/2;}));
  const h=clamp(Math.sqrt(area/2e6),.5,3);
  for(const z of zs){
    const polys=planes.get(z);let y0=Infinity,y1=-Infinity;
    polys.forEach(p=>p.forEach(q=>{if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}));
    for(let y=Math.ceil(y0/h)*h+h/2;y<y1;y+=h){
      const xs=[];
      polys.forEach(p=>{for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[1]<=y)!==(b[1]<=y))xs.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]));}});
      xs.sort((a,b)=>a-b);
      for(let i=0;i+1<xs.length;i+=2){for(let x=Math.ceil((xs[i]-h/2)/h)*h+h/2;x<xs[i+1];x+=h)cb([x,y,z]);}
    }
  }
  return h*h*dz;
}
async function computeDVH(){
  const si=$('#rtDoseSel').value;if(si==='')return;
  const ds=S.series[+si],D=ensureVol(ds),ref=S.refDose>0?S.refDose:null;
  const rois=[];structsFor(D).forEach(st=>st.rois.forEach(r=>{if(r.show)rois.push(r);}));
  if(!rois.length){setStatus('DVH için gösterilen bir yapı yok. RT sekmesinde yapı seçin.',true);return;}
  const res=[],dmaxAll=D.hmax||1,NB=2000,bw=dmaxAll*1.05/NB;
  for(let i=0;i<rois.length;i++){
    const r=rois[i];setStatus(`DVH hesaplanıyor: ${r.name} (${i+1}/${rois.length})`);await tick();
    const hist=new Float64Array(NB+1);let n=0,sum=0,mn=Infinity,mx=-Infinity;
    const dv=scanROI(r,P=>{const d=doseAtPatient(D,P);hist[Math.min(NB,Math.max(0,Math.floor(d/bw)))]++;n++;sum+=d;if(d<mn)mn=d;if(d>mx)mx=d;});
    if(!n)continue;
    const cum=new Float64Array(NB+1);let acc=0;for(let b=NB;b>=0;b--){acc+=hist[b];cum[b]=acc/n*100;}
    const Dx=p=>{for(let b=NB;b>=0;b--)if(cum[b]>=p)return (b+.5)*bw;return 0;};
    const Vd=d=>cum[Math.min(NB,Math.max(0,Math.floor(d/bw)))];
    res.push({r,cc:n*dv/1000,min:mn,max:mx,mean:sum/n,D98:Dx(98),D95:Dx(95),D50:Dx(50),D2:Dx(2),V95:ref?Vd(ref*.95):null,V100:ref?Vd(ref):null,cum});
  }
  showDVH(res,bw,ds,ref);setStatus(`DVH hazır: ${res.length} yapı.`);
}
let dvhRes=null;
function showDVH(res,bw,ds,ref){
  dvhRes={res,bw,ref};
  const cv=$('#dvhCv'),ctx=cv.getContext('2d'),W=cv.width,H=cv.height,L=56,B=40,R=14,T=14;
  const xmax=Math.max(...res.map(x=>x.max),ref||0)*1.05||1;
  ctx.fillStyle='#05080a';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#26313a';ctx.fillStyle='#9aa7b2';ctx.font='12px sans-serif';ctx.lineWidth=1;
  for(let i=0;i<=10;i++){const y=T+(H-T-B)*i/10;ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(W-R,y);ctx.stroke();ctx.textAlign='right';ctx.fillText((100-i*10)+'%',L-6,y+4);}
  const st=xmax>40?10:xmax>15?5:xmax>6?2:xmax>2?.5:.1;
  for(let d=0;d<=xmax;d+=st){const x=L+(W-L-R)*d/xmax;ctx.beginPath();ctx.moveTo(x,T);ctx.lineTo(x,H-B);ctx.stroke();ctx.textAlign='center';ctx.fillText(fmt(d),x,H-B+16);}
  ctx.textAlign='center';ctx.fillText(TX('Doz (Gy)'),L+(W-L-R)/2,H-6);
  ctx.save();ctx.translate(14,T+(H-T-B)/2);ctx.rotate(-Math.PI/2);ctx.fillText(TX('Hacim (%)'),0,0);ctx.restore();
  if(ref){const x=L+(W-L-R)*ref/xmax;ctx.strokeStyle='#ffffff55';ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(x,T);ctx.lineTo(x,H-B);ctx.stroke();ctx.setLineDash([]);}
  res.forEach(x=>{
    ctx.strokeStyle=x.r.css;ctx.lineWidth=2;ctx.beginPath();
    for(let b=0;b<x.cum.length;b++){const d=(b+.5)*bw;if(d>xmax)break;const X=L+(W-L-R)*d/xmax,Y=T+(H-T-B)*(1-x.cum[b]/100);b?ctx.lineTo(X,Y):ctx.moveTo(X,Y);}
    ctx.stroke();
  });
  const hd=['Yapı','Hacim (cm³)','Dmin','Dort','Dmaks','D98','D95','D50','D2'].map(TX);if(ref)hd.push(`V95% (${fmt(ref*.95)} Gy)`,`V100% (${fmt(ref)} Gy)`);
  ctx.fillStyle='#5c6b77';ctx.font='11px sans-serif';ctx.textAlign='right';ctx.fillText(SIGN.full,W-R-4,T+12);ctx.textAlign='left';
  $('#dvhTbl').innerHTML='<tr>'+hd.map(h=>`<th>${esc(h)}</th>`).join('')+'</tr>'+res.map(x=>`<tr><td><span class="sw" style="display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;background:${x.r.css}"></span>${esc(x.r.name)}</td><td>${x.cc.toFixed(2)}</td>${[x.min,x.mean,x.max,x.D98,x.D95,x.D50,x.D2].map(v=>`<td>${v.toFixed(2)}</td>`).join('')}${ref?`<td>${x.V95.toFixed(1)}%</td><td>${x.V100.toFixed(1)}%</td>`:''}</tr>`).join('');
  $('#dvhSub').textContent=`${shortName(ds)} · ${TX('Doz birimi Gy. D değerleri Gy, V değerleri yapı hacminin yüzdesi.')}${ref?'':' '+TX('V95% ve V100% için RT sekmesinde referans doz girin.')}`;
  $('#dvhWin').hidden=false;
}
$('#dvhBtn').onclick=()=>computeDVH().catch(err=>setStatus('DVH hesaplanamadı: '+err.message,true));
$('#dvhClose').onclick=()=>{$('#dvhWin').hidden=true;};
$('#dvhWin').addEventListener('click',e=>{if(e.target===$('#dvhWin'))$('#dvhWin').hidden=true;});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#dvhWin').hidden)$('#dvhWin').hidden=true;});
$('#dvhCopy').onclick=async()=>{
  if(!dvhRes)return;const {res,bw,ref}=dvhRes;
  const rows=['# '+SIGN.full+' · '+VER,'yapi,hacim_cm3,dmin_gy,dort_gy,dmaks_gy,d98_gy,d95_gy,d50_gy,d2_gy'+(ref?',v95_yuzde,v100_yuzde':'')];
  res.forEach(x=>rows.push([`"${x.r.name.replace(/"/g,'""')}"`,x.cc.toFixed(3),...[x.min,x.mean,x.max,x.D98,x.D95,x.D50,x.D2].map(v=>v.toFixed(3)),...(ref?[x.V95.toFixed(2),x.V100.toFixed(2)]:[])].join(',')));
  rows.push('','doz_gy,'+res.map(x=>`"${x.r.name.replace(/"/g,'""')}"`).join(','));
  const n=res[0]?res[0].cum.length:0,stp=Math.max(1,Math.round(n/400));
  for(let b=0;b<n;b+=stp)rows.push([((b+.5)*bw).toFixed(3),...res.map(x=>x.cum[b].toFixed(2))].join(','));
  try{await navigator.clipboard.writeText(rows.join('\n'));setStatus('DVH tablosu panoya kopyalandı.');}
  catch(_){setStatus('Pano erişimi reddedildi. Metni kutudan elle kopyalayın.',true);}
};

/* --- sine (oynatma) --- */
let cineT=0;
function toggleCine(){
  const b=$('#cineBtn');
  if(cineT){clearInterval(cineT);cineT=0;b.setAttribute('aria-pressed',false);b.textContent=TX('Oynat');return;}
  if(!S.cur&&S.mode!=='grid')return;
  const tickC=()=>{
    if(S.mode==='grid'){const c=S.grid.cells[S.grid.sel];if(c&&c.vol)setCellK(c,(c.k+1)%c.vol.nz);return;}
    if(!S.cur)return;const v=VIEWS.find(x=>x.id===S.active)||VIEWS[0],n=dimsOf(S.cur.vol)[v.d];
    S.c[v.d]=(S.c[v.d]+1)%n;syncUI();requestRender();
  };
  cineT=setInterval(tickC,1000/(+$('#fps').value||10));b.setAttribute('aria-pressed',true);b.textContent=TX('Durdur');
}
$('#cineBtn').onclick=toggleCine;
$('#fps').onchange=()=>{if(cineT){toggleCine();toggleCine();}};

/* --- PET: dosyada kilo yoksa elle girilen kiloyla SUVbw --- */
function applySUV(vol,kg){
  const f=vol.suvPerKg*kg;
  vol.slope*=f;vol.icpt*=f;vol.hmin*=f;vol.hmax*=f;if(vol.wc!=null)vol.wc*=f;if(vol.ww!=null)vol.ww*=f;
  vol.units='SUVbw';vol.suv=true;vol.suvKg=kg;vol.suvPerKg=null;vol.lutKey='';
}
function updateKgUI(){
  const v=S.cur&&S.cur.vol,show=!!(v&&v.suvPerKg);$('#kgLbl').hidden=!show;
  if(show)$('#kgLbl').title=TX('Bu PET dosyasında hasta kilosu yok. SUV için kiloyu girin');
}
$('#kgIn').onchange=e=>{
  const kg=+e.target.value;if(!(kg>0)||!S.cur||!S.cur.vol.suvPerKg)return;
  const s=S.cur;applySUV(s.vol,kg);S.series.forEach(o=>{if(o!==s&&o.vol&&o.vol.suvPerKg&&o.vol.forUid===s.vol.forUid)applySUV(o.vol,kg);});
  if(S.mode==='mpr'){const ov=S.ov&&S.ov.series;setSeries(s);if(ov)setOverlay(ov);}
  S.grid.cells.forEach(c=>{c.lutKey='';if(c.vol){c.preset=defaultPreset(c.vol);[c.ww,c.wl]=presetWL(c.vol,c.preset);}});
  updateKgUI();requestRender();setStatus(TX('SUVbw hesaplandı. Kilo: ')+kg+' kg');
};

/* --- kalın kesit --- */
$('#slabT').onchange=e=>{S.slab=Math.max(0,+e.target.value||0);requestRender();};
$('#slabMode').onchange=e=>{S.slabMode=e.target.value;requestRender();};

/* --- etiketleri kopyala --- */
$('#tagCopy').onclick=async()=>{
  const rows=[...$('#tagTbl').querySelectorAll('tr')].map(tr=>[...tr.children].map(td=>td.textContent).join('\t')).join('\n');
  try{await navigator.clipboard.writeText(rows);setStatus('Etiketler panoya kopyalandı.');}
  catch(_){setStatus('Pano erişimi reddedildi. Metni kutudan elle kopyalayın.',true);}
};

/* --- RT doz kaplaması: otomatik aralık ve renk --- */
const _ovAuto=ovAuto;
ovAuto=function(){
  if(S.ov&&S.ov.vol.mod==='RTDOSE'){const O=S.ov.vol;S.ovHi=O.hmax;S.ovLo=O.hmax*.1;S.ovCmap='jet';updateOvUI();requestRender();return;}
  _ovAuto();
};
$('#ovAuto').onclick=()=>ovAuto();

/* ---------- İmza: Medikal Fizik Uzmanı Yemliha Enes Tüten. Bu bölüm imzayı korur. ---------- */
/* © 2026 Yemliha Enes Tüten. DICOM GÖRÜNTÜLEYİCİ. Tüm hakları saklıdır. İmzanın kaldırılması lisansa aykırıdır. */
const _yet=String.fromCharCode(89,101,109,108,105,104,97,32,69,110,101,115,32,84,252,116,101,110);
const _yetS=(()=>{try{return new TextDecoder().decode(Uint8Array.from(atob('TWVkaWthbCBGaXppayBVem1hbsSxIFllbWxpaGEgRW5lcyBUw7x0ZW4gwrcgRElDT00gR8OWUsOcTlTDnExFWcSwQ8Sw'),c=>c.charCodeAt(0)));}catch(_){return 'Medikal Fizik Uzmanı '+_yet;}})();
const SIGN=Object.freeze({name:_yet,full:_yetS,mail:MAIL,year:2026});
try{Object.defineProperty(window,'DICOM_GORUNTULEYICI_IMZA',{value:SIGN,writable:false,configurable:false});}catch(_){}
try{console.info('%c'+SIGN.full+' · '+VER,'color:#4cc2b0;font-weight:bold');}catch(_){}
document.documentElement.setAttribute('data-author',_yet);
function _yetCheck(){
  /* alt bilgi, başlık ve karşılama imzası yoksa ya da değiştirildiyse yeniden yazılır */
  try{
    const ft=$('#foot');
    if(ft&&!(ft.textContent||'').includes(_yet.slice(0,13))){fillFooter();if(!(ft.textContent||'').includes(_yet.slice(0,13)))ft.insertAdjacentHTML('beforeend','<div class="credit">'+esc(SIGN.full)+'</div>');}
    const by=document.querySelector('.brand .by');
    if(!by||!(by.textContent||'').includes(_yet.slice(0,7))){const b=document.querySelector('.brand');if(b){if(by)by.remove();const s=document.createElement('span');s.className='by';s.textContent=TX('Medikal Fizik Uzmanı Yemliha Enes Tüten Tarafından geliştirilmiştir');const h=b.querySelector('h1');h?h.after(s):b.prepend(s);}}
    const ws=$('#wSign');if(ws&&!(ws.textContent||'').includes(_yet.slice(0,7)))fillWelcome();
  }catch(_){}
}
setInterval(_yetCheck,4000);
addEventListener('load',_yetCheck);
if(typeof MutationObserver!=='undefined'){const mo=new MutationObserver(()=>{clearTimeout(mo.t);mo.t=setTimeout(_yetCheck,300);});['#foot','.brand','#wSign'].forEach(q=>{const e=document.querySelector(q);if(e)mo.observe(e,{childList:true,subtree:true,characterData:true});});}

loadSample();
