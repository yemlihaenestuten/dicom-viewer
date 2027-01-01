/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */

/* ---------- V.5 araçları: SUV birimi, elips ROI, küre VOI, sine, kalın kesit, RT yapı ve doz, DVH ---------- */
S.rt={sets:[],doseSi:-1};
const unitOf=vol=>!vol?'':vol.units==='SUVbw'?' SUV':(vol.mod==='RTDOSE'||vol.mod==='DOSEDIFF')?' Gy':vol.mod==='CT'?' HU':'';
const unitName=vol=>!vol?'':vol.units==='SUVbw'?'SUV':(vol.mod==='RTDOSE'||vol.mod==='DOSEDIFF')?'Gy':vol.mod==='CT'?'HU':'';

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
  const st=statDone(acc);if(st){st.vol=st.n*sx*sy*sz/1000;st.pet=petSphere(sp,vol);}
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
    li.querySelector('.del').insertAdjacentHTML('beforebegin','<button class="hist" type="button" title="Histogram" aria-label="Histogram">▥</button>');li.querySelector('.hist').onclick=()=>showHist('ell',r,()=>`${TX('Elips')} ${i+1}`);try{roiExtraBtns(li,s,r,i);}catch(_){}
    li.querySelector('.go').textContent=`${TX('Elips')} ${i+1} · ${TX(v.name)} · ${TX('kesit '+(r.depth+1))} · ${r.st?(r.st.area).toFixed(1)+' mm² · '+statText(r.st,vol):''}`;
    li.querySelector('.go').onclick=()=>{S.main=r.id;S.full=false;S.c[v.d]=r.depth;layout();syncUI();requestRender();};
    li.querySelector('.del').onclick=()=>{s.rois.splice(i,1);renderRulers();requestRender();};
    li.setAttribute('data-nt','');ul.appendChild(li);
  });
  s.vois.forEach((sp,i)=>{
    sp.st=sphereStats(sp,vol);n++;
    const li=document.createElement('li');
    li.innerHTML='<button class="go"></button><button class="del" aria-label="Ölçümü sil">×</button>';
    li.querySelector('.del').insertAdjacentHTML('beforebegin','<button class="hist" type="button" title="Histogram" aria-label="Histogram">▥</button>');li.querySelector('.hist').onclick=()=>showHist('sph',sp,()=>`${TX('Küre')} ${i+1}`);
    const go=li.querySelector('.go');
    go.textContent=`${TX('Küre')} ${i+1} · r ${sp.r.toFixed(1)} mm · ${sp.st?sp.st.vol.toFixed(2)+' cm³ · '+statText(sp.st,vol)+petText(sp.st.pet):''}`;
    if(sp.st&&sp.st.pet&&sp.st.pet.peak!=null){
      go.title=TX('PERCIST SUVpeak: 1 cm³ sabit küre (r = 6,2 mm, voksel merkeziyle, kısmi hacim ağırlıksız). < 1 cm³ lezyonlarda çevre arka plan dahil olduğundan SUVpeak düşer; SUVmaks ise tek voksel gürültüsüne duyarlıdır — ikisini birlikte değerlendirin.');
    }
    go.onclick=()=>{S.c=[...sp.c];syncUI();requestRender();};
    li.querySelector('.del').onclick=()=>{s.vois.splice(i,1);renderRulers();requestRender();};
    li.setAttribute('data-nt','');ul.appendChild(li);
    if(sp.st&&sp.st.pet&&sp.st.pet.small){
      const note=document.createElement('li');
      note.style.cssText='border:0;padding:2px 6px 4px;font-size:11px;color:#f2b84b;line-height:1.35';
      note.textContent=TX('Not (< 1 cm³): Sabit 1 cm³ SUVpeak küresi çevre arka planı da içerdiğinden SUVpeak düşer; SUVmaks ise tek voksel gürültüsüne daha duyarlıdır. İkisini birlikte değerlendirin.');
      ul.appendChild(note);
    }
  });
  n+=renderRadList(ul);
  $('#rlN').textContent=n;
}

/* --- görünüm üstü çizimler: elips, küre, RT konturları, izodoz --- */
function labelAt(ctx,txt,x,y,col,dpr){
  const tw=ctx.measureText(txt).width;
  ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect(x-3*dpr,y-12*dpr,tw+6*dpr,16*dpr);
  ctx.fillStyle=col;ctx.fillText(txt,x,y);
}
function drawExtras(v,ctx,vol,g,T,dpr,obl){
  const s=S.cur,P=T.P;
  ctx.save();ctx.globalAlpha=1;ctx.textAlign='left';
  /* izodoz çizgileri (görüntü pikseli biriminde yol, görünüm dönüşümüyle) */
  if(v.iso&&S.ov){
    const sc=Math.max(Math.hypot(T.a,T.b),Math.hypot(T.c,T.d))||1;
    ctx.save();ctx.setTransform(T.a,T.b,T.c,T.d,T.e,T.f);
    v.iso.forEach(L=>{ctx.strokeStyle=L.col;ctx.lineWidth=1.6*dpr/sc;ctx.stroke(L.path);});
    ctx.restore();
    if(W_ok(v,dpr)){let yy=34*dpr;v.iso.forEach(L=>{labelAt(ctx,S.doseQ>0?`≥ ${fmt(L.val*100)} cGy · ${L.pct.toFixed(1)}%`:`${L.pct}% · ${fmt(L.val)} Gy`,v.cv.width-(S.doseQ>0?150:110)*dpr,yy,L.col,dpr);yy+=16*dpr;});}
  }
  if(v.id===S.main)drawPatInfo(ctx,S.cur,v.cv.width,v.cv.height,dpr);
  if(obl){ctx.restore();return;}
  /* RT yapı konturları, GSPS sunum katmanı, plan alanları, kalem çizimi ve yüksek zoom piksel değer ızgarası */
  if(typeof drawPixelGrid==='function')drawPixelGrid(v,ctx,vol,g,T,dpr);
  drawStructs(v,ctx,vol,g,T,dpr);
  if(typeof drawGSPS==='function')drawGSPS(v,ctx,vol,g,T,dpr);
  drawPlan(v,ctx,vol,g,T,dpr);
  if(typeof drawBrachyOverlay==='function')drawBrachyOverlay(v,ctx,vol,g,T,dpr);
  drawPenTmp(v,ctx,T,dpr);
  /* etiket sağa sığmıyorsa şeklin soluna yazılır (× düğmesi de görünür kalır) */
  const lx=(t,cx,rx)=>{const w=ctx.measureText(t).width+26*dpr;let x=cx+rx+6*dpr;if(x+w>v.cv.width-4*dpr)x=Math.max(4*dpr,cx-rx-6*dpr-w);return x;};
  /* elipsler (görüntü eksenlerine paralel; 90° döndürmede ekranda da eksenlere paralel kalır) */
  const el=(s.rois||[]).filter(r=>r.id===v.id&&r.depth===S.c[v.d]);if(v.tmpE)el.push(v.tmpE);
  el.forEach(r=>{
    const [cx,cy]=P((r.a[0]+r.b[0])/2,(r.a[1]+r.b[1])/2),[rx,ry]=T.ext(Math.abs(r.b[0]-r.a[0])/2,Math.abs(r.b[1]-r.a[1])/2);
    ctx.strokeStyle='#5fe3ff';ctx.lineWidth=1.6*dpr;ctx.beginPath();ctx.ellipse(cx,cy,Math.max(rx,.1),Math.max(ry,.1),0,0,6.2832);ctx.stroke();
    if(r.st){const t=statText(r.st,vol,true),X=lx(t,cx,rx);labelAt(ctx,t,X,cy-ry+12*dpr,'#5fe3ff',dpr);
      if(r!==v.tmpE){const del=()=>{if(rmFrom(s.rois,r))renderRulers();};xBtn(v,ctx,X+ctx.measureText(t).width+6*dpr,cy-ry+12*dpr,dpr,del);
        v.shapes.push({test:(X,Y)=>{const a=Math.max(rx,4*dpr),b=Math.max(ry,4*dpr);return ((X-cx)/a)**2+((Y-cy)/b)**2<=1.1;},del});}}
  });
  /* küreler: bu düzlemdeki kesit dairesi */
  const sps=(s.vois||[]).slice();if(v.tmpS&&v.tmpS.id===v.id)sps.push(v.tmpS);
  const spc=[vol.sx,vol.sy,vol.sz];
  sps.forEach(sp=>{
    const d=(S.c[v.d]-sp.c[v.d])*spc[v.d];if(Math.abs(d)>=sp.r)return;
    const rin=Math.sqrt(sp.r*sp.r-d*d),[u,w]=toUV(v.id,sp.c,vol),[cx,cy]=P(u+.5,w+.5);
    const [rx,ry]=T.ext(rin/g.pw,rin/g.ph);
    ctx.strokeStyle='#ff9be0';ctx.lineWidth=1.6*dpr;ctx.setLineDash(d===0?[]:[5*dpr,3*dpr]);
    ctx.beginPath();ctx.ellipse(cx,cy,Math.max(rx,.1),Math.max(ry,.1),0,0,6.2832);ctx.stroke();ctx.setLineDash([]);
    if(sp!==v.tmpS){const del=()=>{if(rmFrom(s.vois,sp))renderRulers();};v.shapes.push({test:(X,Y)=>{const a=Math.max(rx,4*dpr),b=Math.max(ry,4*dpr);return ((X-cx)/a)**2+((Y-cy)/b)**2<=1.1;},del});
      if(sp.st&&d===0){const t=statText(sp.st,vol,true);xBtn(v,ctx,lx(t,cx,rx)+ctx.measureText(t).width+6*dpr,cy-ry+12*dpr,dpr,del);}}
    if(sp.st&&d===0){const t=statText(sp.st,vol,true),X=lx(t,cx,rx);labelAt(ctx,t,X,cy-ry+12*dpr,'#ff9be0',dpr);if(sp.st.pet)labelAt(ctx,petText(sp.st.pet).replace(/^ · /,''),X,cy-ry+30*dpr,'#ff9be0',dpr);}
    else if(!sp.st)labelAt(ctx,`r ${sp.r.toFixed(1)} mm`,cx+rx+6*dpr,cy,'#ff9be0',dpr);
  });
  ctx.restore();
}
const W_ok=(v,dpr)=>v.cv.width/dpr>320;

/* --- izodoz: kare yürüme (marching squares), görüntü pikseli biriminde Path2D --- */
const ISO_LV=[[107,'#ff2bd6'],[100,'#ff3030'],[95,'#ff8c1a'],[90,'#ffe11a'],[80,'#7dff3a'],[70,'#1ad9ff'],[50,'#3a6bff'],[30,'#a07bff']];
function doseRefGy(){
  const O=S.ov&&S.ov.vol;if(!O)return 0;
  const pl=S.rt&&S.rt.plans||[],os=S.ov&&S.ov.series;
  const rx=(os&&os.refPlan&&pl.find(x=>x.sop===os.refPlan&&x.rx>0))||(O.forUid&&pl.find(x=>x.forUid===O.forUid&&x.rx>0))||pl.find(x=>x.rx>0);
  return S.refDose>0?S.refDose:rx?rx.rx:O.hmax||0;
}
function isoPaths(vals,W,H,O){
  /* %100: girilen referans doz, yoksa açık dozun kendi plan reçetesi (yoksa aynı FoR / ilk plan), o da yoksa en yüksek doz */
  const ref=doseRefGy();if(!(ref>0))return null;
  const out=[],dq=O.mod==='RTDOSE'&&S.doseQ>0?S.doseQ:0;
  /* yazılan doz varsa yalnız o düzey çizilir */
  for(const [pct,col] of (dq?[[dq/ref*100,'#ffe11a']]:ISO_LV)){
    const t=dq||ref*pct/100,p=new Path2D();let any=false;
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
  if(st.sop&&S.rt.sets.some(x=>x.sop===st.sop))return false;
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
function drawStructs(v,ctx,vol,g,T,dpr){
  const P=T.P;
  if(!S.rt.sets.length||!vol.geom||!vol.geom.hasPos||vol.color)return;
  const sets=structsFor(vol);if(!sets.length)return;
  ctx.lineWidth=1.5*dpr;
  for(const st of sets)for(const r of st.rois){
    if(!r.show)continue;ctx.strokeStyle=r.css;ctx.fillStyle=r.css;
    const cs=roiVox(r,vol);
    if(v.id==='ax'){
      ctx.beginPath();
      cs.forEach((ct,ci)=>{if(ct.k!==S.c[2])return;const Pp=ct.pts.map(q=>P(q[0]+.5,q[1]+.5));Pp.forEach(([X,Y],i)=>{i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);});ctx.closePath();
        /* kalemle çizilen kontur silgiyle silinebilir (içine ya da çizgisine dokunarak) */
        if(r.user&&v.shapes){const src=r.contours[ci];v.shapes.push({test:(X,Y)=>{let inn=false,near=1e9;for(let i=0,j=Pp.length-1;i<Pp.length;j=i++){const a=Pp[i],b=Pp[j];if((a[1]>Y)!==(b[1]>Y)&&X<(b[0]-a[0])*(Y-a[1])/(b[1]-a[1])+a[0])inn=!inn;near=Math.min(near,segDist(X,Y,a[0],a[1],b[0],b[1]));}return inn||near<6*dpr;},
          del:()=>{const i=r.contours.indexOf(src);if(i<0)return;penUndo.push({r,before:r.contours.slice()});r.contours=r.contours.filter((_,j)=>j!==i);roiChanged(r);}});}
      });
      ctx.stroke();
    }else{
      /* koronal/sagittal: aksiyel konturların bu düzlemi kestiği noktalar kısa çizgi olarak */
      const plane=v.id==='co'?S.c[1]+.0:S.c[0]+.0,ax=v.id==='co'?1:0,ot=v.id==='co'?0:1;
      ctx.beginPath();
      for(const ct of cs){
        if(ct.k<0||ct.k>=vol.nz)continue;
        const Q=ct.pts,n=Q.length,wy=vol.nz-1-ct.k;
        for(let i=0;i<n;i++){
          const a=Q[i],b=Q[(i+1)%n];
          if((a[ax]<=plane)===(b[ax]<=plane))continue;
          const t=(plane-a[ax])/(b[ax]-a[ax]),u=a[ot]+t*(b[ot]-a[ot]),p1=P(u+.5,wy),p2=P(u+.5,wy+1);
          ctx.moveTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1]);
        }
      }
      ctx.stroke();
    }
  }
}
/* --- RTSTRUCT kontur hover etiketi: çizgiye veya içine gelip ~1 sn bekleyince organ adını gösterir --- */
let _rtTipT=0,_rtTipEl=null,_rtTipPos=null;
function hideRtTip(){
  if(_rtTipT){clearTimeout(_rtTipT);_rtTipT=0;}
  if(_rtTipEl)_rtTipEl.hidden=true;
  _rtTipPos=null;
}
function rtHoverHits(v,clientX,clientY){
  if(!S.cur||!S.cur.vol||!v||!v.g||!v.g.T||!S.rt||!S.rt.sets.length)return [];
  const vol=S.cur.vol;if(!vol.geom||!vol.geom.hasPos||vol.color)return [];
  const sets=structsFor(vol);if(!sets.length)return [];
  const rect=v.cv.getBoundingClientRect();
  if(!rect.width||!rect.height||clientX<rect.left||clientX>rect.right||clientY<rect.top||clientY>rect.bottom)return [];
  const k=v.cv.width/rect.width,X=(clientX-rect.left)*k,Y=(clientY-rect.top)*k;
  const dpr=v.dpr||1,tol=9*dpr,P=v.g.T.P,[uF,wF]=v.g.T.inv(X,Y);
  const hits=[];
  sets.forEach((st,si)=>{
    for(const r of st.rois){
      if(!r.show)continue;
      const cs=roiVox(r,vol);
      let bestEdge=1e9,inside=false,bestArea=1e18;
      if(v.id==='ax'){
        for(const ct of cs){
          if(ct.k!==S.c[2]||ct.pts.length<2)continue;
          const Pp=ct.pts.map(q=>P(q[0]+.5,q[1]+.5)),n=Pp.length;
          let inn=false,near=1e9,area2=0;
          for(let i=0,j=n-1;i<n;j=i++){
            const a=Pp[i],b=Pp[j];
            if((a[1]>Y)!==(b[1]>Y)&&X<(b[0]-a[0])*(Y-a[1])/(b[1]-a[1])+a[0])inn=!inn;
            near=Math.min(near,segDist(X,Y,a[0],a[1],b[0],b[1]));
            area2+=a[0]*b[1]-b[0]*a[1];
          }
          if(near<bestEdge)bestEdge=near;
          if(inn){inside=true;bestArea=Math.min(bestArea,Math.abs(area2)*0.5);}
        }
      }else{
        const plane=v.id==='co'?S.c[1]+.0:S.c[0]+.0,ax=v.id==='co'?1:0,ot=v.id==='co'?0:1;
        for(const ct of cs){
          if(ct.k<0||ct.k>=vol.nz)continue;
          const Q=ct.pts,n=Q.length,wy=vol.nz-1-ct.k,us=[];
          for(let i=0;i<n;i++){
            const a=Q[i],b=Q[(i+1)%n];
            if((a[ax]<=plane)===(b[ax]<=plane))continue;
            const t=(plane-a[ax])/(b[ax]-a[ax]),u=a[ot]+t*(b[ot]-a[ot]);
            us.push(u);
            const p1=P(u+.5,wy),p2=P(u+.5,wy+1);
            bestEdge=Math.min(bestEdge,segDist(X,Y,p1[0],p1[1],p2[0],p2[1]));
          }
          if(us.length>=2&&Math.abs(wy+0.5-wF)<=1.15){
            us.sort((a,b)=>a-b);
            for(let m=0;m+1<us.length;m+=2){
              if(uF>=us[m]-0.4&&uF<=us[m+1]+1.4){inside=true;bestArea=Math.min(bestArea,Math.max(1,us[m+1]-us[m]));}
            }
          }
        }
      }
      const onEdge=bestEdge<=tol;
      if(onEdge||inside)hits.push({r,si,multi:sets.length>1,edge:onEdge,dist:bestEdge,area:bestArea});
    }
  });
  hits.sort((a,b)=>(b.edge-a.edge)||(a.edge?a.dist-b.dist:a.area-b.area));
  return hits;
}
function showRtTip(hits,clientX,clientY){
  if(!hits||!hits.length){hideRtTip();return;}
  if(!_rtTipEl){_rtTipEl=document.createElement('div');_rtTipEl.id='rtTip';_rtTipEl.className='tip';_rtTipEl.setAttribute('data-nt','');_rtTipEl.hidden=true;document.body.appendChild(_rtTipEl);}
  _rtTipEl.innerHTML='';
  const maxShow=5;
  hits.slice(0,maxShow).forEach(h=>{
    const row=document.createElement('div');row.className='rttip-row';
    const sw=document.createElement('span');sw.className='rttip-sw';sw.style.background=h.r.css;
    const nm=document.createElement('span');nm.className='rttip-nm';nm.textContent=h.r.name||'ROI';
    row.appendChild(sw);row.appendChild(nm);
    if(h.multi){const tg=document.createElement('span');tg.className='rttip-tag';tg.textContent='S'+(h.si+1);row.appendChild(tg);}
    _rtTipEl.appendChild(row);
  });
  if(hits.length>maxShow){
    const more=document.createElement('div');more.className='rttip-tag';more.style.marginLeft='17px';more.textContent=`+${hits.length-maxShow}`;
    _rtTipEl.appendChild(more);
  }
  _rtTipEl.hidden=false;
  const r=_rtTipEl.getBoundingClientRect();
  const lx=Math.min(Math.max(8,clientX+14),Math.max(8,innerWidth-r.width-8));
  const ty=(clientY+18+r.height<=innerHeight-8)?clientY+18:Math.max(8,clientY-r.height-12);
  _rtTipEl.style.left=lx+'px';_rtTipEl.style.top=ty+'px';
  _rtTipPos=[clientX,clientY];
}
function rtHoverMove(v,e){
  if(e.pointerType==='touch'||!S.rt||!S.rt.sets.length){hideRtTip();return;}
  const cx=e.clientX,cy=e.clientY;
  if(_rtTipPos&&Math.hypot(cx-_rtTipPos[0],cy-_rtTipPos[1])>6)hideRtTip();
  if(_rtTipT)clearTimeout(_rtTipT);
  _rtTipT=setTimeout(()=>{
    _rtTipT=0;
    if(S.mode!=='mpr')return;
    const hits=rtHoverHits(v,cx,cy);
    if(hits.length)showRtTip(hits,cx,cy);else hideRtTip();
  },1000);
}
/* renderRT: p3f_rt2.js içinde */
$('#rtAll').onclick=()=>{S.rt.sets.forEach(st=>st.rois.forEach(r=>r.show=true));renderRT();requestRender();};
$('#rtNone').onclick=()=>{S.rt.sets.forEach(st=>st.rois.forEach(r=>r.show=false));renderRT();requestRender();};
$('#doseMode').onchange=e=>{S.doseMode=e.target.value;requestRender();};
$('#refDose').onchange=e=>{S.refDose=+e.target.value||0;if(typeof applyDoseQ==='function'&&$('#doseQ')&&$('#doseQ').value)applyDoseQ();else requestRender();};
const serFor=s=>(s&&((s.vol&&s.vol.forUid)||s.forUid||(s.entries&&s.entries[0]&&s.entries[0].m.forUid)))||'';
const serSuid=s=>(s&&(s.suid||(s.key&&s.key.split('|')[0])))||'';
function findBaseForDose(dose){
  const dFor=serFor(dose),plans=S.rt&&S.rt.plans?S.rt.plans:[];
  const plan=(dose.refPlan&&plans.find(p=>p.sop===dose.refPlan))||(dFor&&plans.find(p=>!p.isVerif&&p.forUid===dFor))||null;
  const rs=(plan&&plan.refStruct&&S.rt.sets.find(st=>st.sop===plan.refStruct))||(dFor&&S.rt.sets.find(st=>!st.user&&!st.auto&&st.forUid===dFor&&st.refSeries))||null;
  if(rs&&rs.refSeries){
    const exact=S.series.find(s=>s!==dose&&isAnat(s.mod)&&!s.color&&serSuid(s)===rs.refSeries);
    if(exact)return {base:exact,plan,rs};
  }
  if(S.mode==='mpr'&&S.cur&&S.cur!==dose&&isAnat(S.cur.mod)&&!S.cur.color&&(!dFor||serFor(S.cur)===dFor))return {base:S.cur,plan,rs};
  const cts=S.series.filter(s=>s!==dose&&s.mod==='CT'&&!s.color&&(!dFor||serFor(s)===dFor));
  if(cts.length){
    const score=s=>{const d=s.desc||'';return (/average|avg/i.test(d)?2:/\b\d+\s*%/.test(d)?0:1)*1e5+s.n;};
    cts.sort((a,b)=>score(b)-score(a));
    return {base:cts[0],plan,rs};
  }
  const sameAnat=S.series.find(s=>s!==dose&&isAnat(s.mod)&&!s.color&&(!dFor||serFor(s)===dFor));
  if(sameAnat)return {base:sameAnat,plan,rs};
  if(typeof regGet==='function'&&dFor){
    const regAnat=S.series.find(s=>s!==dose&&isAnat(s.mod)&&!s.color&&serFor(s)&&regGet(serFor(s),dFor));
    if(regAnat)return {base:regAnat,plan,rs};
  }
  const fallback=(S.cur&&S.cur!==dose&&isAnat(S.cur.mod)&&!S.cur.color&&S.cur)||S.series.find(s=>s!==dose&&s.mod==='CT'&&!s.color)||S.series.find(s=>s!==dose&&isAnat(s.mod)&&!s.color)||null;
  return {base:fallback,plan,rs};
}
function focusDoseTarget(base,dose,plan){
  if(!S.ov||S.cur!==base||!base.vol||!dose.vol)return;
  const O=dose.vol,B=base.vol,hmax=O.hmax||0;
  if(!(hmax>0))return;
  const curV=ovValueAt(S.c);
  if(curV!=null&&curV>=0.15*hmax)return;
  const toBase=P=>typeof pat2vox==='function'?pat2vox(B,P):null;
  if(plan&&plan.beams){
    const bm=plan.beams.find(b=>b.iso&&b.iso.length>=3);
    if(bm&&B.geom&&B.geom.hasPos){
      const vb=toBase(bm.iso);
      if(vb){
        const c=[clamp(Math.round(vb[0]),0,B.nx-1),clamp(Math.round(vb[1]),0,B.ny-1),clamp(Math.round(vb[2]),0,B.nz-1)];
        const iv=ovValueAt(c);
        if(iv!=null&&iv>=0.02*hmax){S.c=c;syncUI();requestRender();return;}
      }
    }
  }
  const data=O.data,nxy=O.nx*O.ny;
  let qMax=-1,vMax=-Infinity;
  for(let q=0;q<data.length;q++){if(data[q]>vMax){vMax=data[q];qMax=q;}}
  if(qMax>=0&&O.geom&&O.geom.hasPos&&B.geom&&B.geom.hasPos&&typeof vox2pat==='function'){
    const kM=Math.floor(qMax/nxy),rem=qMax-kM*nxy,jM=Math.floor(rem/O.nx),iM=rem-jM*O.nx;
    const vb=toBase(vox2pat(O,iM,jM,kM));
    if(vb&&vb[0]>=-2&&vb[0]<=B.nx+1&&vb[1]>=-2&&vb[1]<=B.ny+1&&vb[2]>=-2&&vb[2]<=B.nz+1){
      S.c=[clamp(Math.round(vb[0]),0,B.nx-1),clamp(Math.round(vb[1]),0,B.ny-1),clamp(Math.round(vb[2]),0,B.nz-1)];
      syncUI();requestRender();
    }
  }
}
function showDoseOnBase(dose){
  if(!dose)return false;
  const {base,plan,rs}=findBaseForDose(dose);
  if(!base){setStatus('Dozu göstermek için bir BT ya da MR serisi gerekli.',true);return false;}
  try{
    if(S.mode==='grid')S.lastGrid=[S.grid.r,S.grid.c];
    goMPR(base);setOverlay(dose);focusDoseTarget(base,dose,plan);
    if(rs&&rs.rois&&rs.rois.length&&!rs.rois.some(r=>r.show)){
      rs.rois.forEach(r=>{if(!/couch|masa/i.test(r.name))r.show=true;});
    }
    if(typeof renderRT==='function')renderRT();
    requestRender();
    setStatus(`${shortName(base)} + ${shortName(dose)}`);
    return true;
  }catch(err){setStatus('Füzyon kurulamadı: '+err.message,true);return false;}
}
$('#rtDoseOv').onclick=()=>{
  const si=$('#rtDoseSel').value;if(si==='')return;
  showDoseOnBase(S.series[+si]);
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
  /* katman kalınlığı: çizilen konturlarda görüntünün kesit kalınlığı, RTSTRUCT'ta düzlemler arası ortanca aralık */
  const czs=r.contours.find(c=>c.sz>0);
  const dz=czs?czs.sz:zs.length>1?(()=>{const d=[];for(let i=1;i<zs.length;i++)d.push(zs[i]-zs[i-1]);d.sort((a,b)=>a-b);return d[d.length>>1]||1;})():1;
  /* örnek aralığı: toplam alana göre (en çok ~2 milyon nokta) */
  let area=0;planes.forEach(L=>L.forEach(p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[i],w=p[(i+1)%p.length];a+=q[0]*w[1]-w[0]*q[1];}area+=Math.abs(a)/2;}));
  const h=clamp(Math.sqrt(area/2e6),.5,3);
  for(const z of zs){
    const polys=planes.get(z);let y0=Infinity,y1=-Infinity;
    polys.forEach(p=>p.forEach(q=>{if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}));
    for(let y=Math.ceil((y0-h/2)/h)*h+h/2;y<y1;y+=h){
      const xs=[];
      polys.forEach(p=>{for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[1]<=y)!==(b[1]<=y))xs.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]));}});
      xs.sort((a,b)=>a-b);
      for(let i=0;i+1<xs.length;i+=2){for(let x=Math.ceil((xs[i]-h/2)/h)*h+h/2;x<xs[i+1];x+=h)cb([x,y,z]);}
    }
  }
  return h*h*dz;
}
/* computeDVH, showDVH, CSV: p3f_rt2.js içinde */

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
  /* dosyada kilo yoksa: suvBase = kg başına çarpan. Yeni kilo girilince önceki çarpan geri alınıp yenisi uygulanır */
  if(vol.suvBase==null){if(!vol.suvPerKg)return;vol.suvBase=vol.suvPerKg;}
  const f=vol.suvBase*kg/(vol.suvKg?vol.suvBase*vol.suvKg:1);
  vol.slope*=f;vol.icpt*=f;vol.hmin*=f;vol.hmax*=f;if(vol.wc!=null)vol.wc*=f;if(vol.ww!=null)vol.ww*=f;
  vol.units='SUVbw';vol.suv=true;vol.suvKg=kg;vol.suvPerKg=null;vol.lutKey='';vol.suvF=(vol.suvF||1)*f;
}
/* kilosu girilebilecek PET: ana seri, yoksa füzyon kaplaması, yoksa ızgarada seçili kutu */
const kgAble=v=>!!(v&&(v.suvPerKg||v.suvBase!=null));
function kgTarget(){
  const c=S.mode==='grid'&&S.grid.cells[S.grid.sel];
  const L=[S.mode!=='grid'&&S.cur&&S.cur.vol,S.mode!=='grid'&&S.ov&&S.ov.vol,c&&c.vol];
  return L.find(kgAble)||null;
}
function updateKgUI(){
  const v=kgTarget();$('#kgLbl').hidden=!v;
  if(v){$('#kgLbl').title=TX('Bu PET dosyasında hasta kilosu yok. SUV için kiloyu girin');if(document.activeElement!==$('#kgIn'))$('#kgIn').value=v.suvKg||'';}
}
$('#kgIn').onchange=e=>{
  const kg=+e.target.value,v=kgTarget();if(!(kg>0)||!v)return;
  applySUV(v,kg);S.series.forEach(o=>{if(o.vol&&o.vol!==v&&kgAble(o.vol)&&o.vol.forUid===v.forUid)applySUV(o.vol,kg);});
  if(S.mode==='mpr'&&S.cur){const ov=S.ov&&S.ov.series;setSeries(S.cur);if(ov)setOverlay(ov);}
  S.grid.cells.forEach(c=>{c.lutKey='';if(c.vol){c.preset=defaultPreset(c.vol);[c.ww,c.wl]=presetWL(c.vol,c.preset);}});
  updateKgUI();requestRender();setStatus(()=>TX('SUVbw hesaplandı. Kilo: ')+kg+' kg');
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
  if(S.ov&&S.ov.vol.mod==='DOSEDIFF'){const O=S.ov.vol,m=Math.max(Math.abs(O.hmin),Math.abs(O.hmax))||1;S.ovHi=m;S.ovLo=-m;S.diffThr=m*.02;S.ovCmap='coolwarm';S.ovA=.7;updateOvUI();requestRender();return;}
  _ovAuto();
};
$('#ovAuto').onclick=()=>ovAuto();

/* ---------- İmza: Medikal Fizik Uzmanı Yemliha Enes Tüten. Bu bölüm imzayı korur. ---------- */
/* © 2026 Yemliha Enes Tüten. DICOM GÖRÜNTÜLEYİCİ. GNU GPLv3 Lisansı: telif bildiriminin korunması ve türev çalışmaların açık kaynak kalması lisans koşuludur. */
const _yet=String.fromCharCode(89,101,109,108,105,104,97,32,69,110,101,115,32,84,252,116,101,110);
const _yetS=(()=>{try{return new TextDecoder().decode(Uint8Array.from(atob('TWVkaWthbCBGaXppayBVem1hbsSxIFllbWxpaGEgRW5lcyBUw7x0ZW4gwrcgRElDT00gR8OWUsOcTlTDnExFWcSwQ8Sw'),c=>c.charCodeAt(0)));}catch(_){return 'Medikal Fizik Uzmanı '+_yet;}})();
const SIGN=Object.freeze({name:_yet,full:_yetS,mail:MAIL,year:2026});
/* görünen imza: Türkçede tam unvan, diğer dillerde çevirisi (Medical Physicist vb.) */
function signTx(){try{return LANG==='tr'?SIGN.full:TX('Medikal Fizik Uzmanı')+' '+_yet+' · '+TX('DICOM GÖRÜNTÜLEYİCİ');}catch(_){return SIGN.full;}}
try{Object.defineProperty(window,'DICOM_GORUNTULEYICI_IMZA',{value:SIGN,writable:false,configurable:false});}catch(_){}
try{console.info('%c'+SIGN.full+' · '+VER,'color:#4cc2b0;font-weight:bold');}catch(_){}
document.documentElement.setAttribute('data-author',_yet);
function _yetCheck(){
  /* alt bilgi, başlık ve karşılama imzası yoksa ya da değiştirildiyse yeniden yazılır */
  try{
    const ft=$('#foot');
    if(ft&&!(ft.textContent||'').includes(_yet.slice(0,13))){fillFooter();if(!(ft.textContent||'').includes(_yet.slice(0,13)))ft.insertAdjacentHTML('beforeend','<div class="credit">'+esc(signTx())+'</div>');}
    const by=document.querySelector('.brand .by');
    if(!by||!(by.textContent||'').includes(_yet.slice(0,7))){const b=document.querySelector('.brand');if(b){if(by)by.remove();const s=document.createElement('span');s.className='by';s.textContent=TX('Medikal Fizik Uzmanı Yemliha Enes Tüten Tarafından geliştirilmiştir');const h=b.querySelector('h1');h?h.after(s):b.prepend(s);}}
    const ws=$('#wSign');if(ws&&!(ws.textContent||'').includes(_yet.slice(0,7)))fillWelcome();
  }catch(_){}
}
setInterval(_yetCheck,4000);
addEventListener('load',_yetCheck);
if(typeof MutationObserver!=='undefined'){const mo=new MutationObserver(()=>{clearTimeout(mo.t);mo.t=setTimeout(_yetCheck,300);});['#foot','.brand','#wSign'].forEach(q=>{const e=document.querySelector(q);if(e)mo.observe(e,{childList:true,subtree:true,characterData:true});});}


