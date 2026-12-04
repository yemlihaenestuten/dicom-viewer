/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.10: Portal Dozimetri Hasta QA (Varian EPID Predicted vs Acquired 2B Gamma, AAPM TG-218) ===== */
const PORTAL={pred:[],meas:[],pairs:[],cur:0,dd:3,dta:2,thr:10,norm:'global',passLim:95,relNorm:false,dx:0,dy:0,muOvr:0,cx:0,cy:0,res:null,batch:[],inst:'',phys:'',cmt:''};

function portalPlanLabel(refPlan){
  if(!refPlan||!S.rt||!S.rt.plans)return '';
  const p=S.rt.plans.find(x=>x.sop===refPlan);
  return p?p.label:'';
}
function portalPlanMU(refPlan,refBeam){
  if(!refPlan||refBeam==null||!S.rt||!S.rt.plans)return null;
  const p=S.rt.plans.find(x=>x.sop===refPlan);if(!p)return null;
  const b=p.beams.find(x=>String(x.num)===String(refBeam));
  return b&&b.mu>0?b.mu:null;
}
function portalMU(pred,meas){
  if(PORTAL.muOvr>0)return PORTAL.muOvr;
  if(meas&&meas.mu>0)return meas.mu;
  const pm=portalPlanMU((meas&&meas.refPlan)||(pred&&pred.refPlan),meas&&meas.refBeam!=null?meas.refBeam:(pred?pred.refBeam:null));
  if(pm>0)return pm;
  if(pred&&pred.mu>0)return pred.mu;
  return null;
}

function portalRebuildPairs(){
  const pairs=[],usedM=new Set();
  /* 1) aynı RTPLAN SOP + aynı alan numarası */
  PORTAL.pred.forEach((pr,pi)=>{
    const mi=PORTAL.meas.findIndex((ms,i)=>!usedM.has(i)&&pr.refPlan&&ms.refPlan===pr.refPlan&&pr.refBeam!=null&&ms.refBeam===pr.refBeam);
    if(mi>=0){usedM.add(mi);pairs.push({pi,mi,pred:pr,meas:PORTAL.meas[mi]});}
  });
  /* 2) yedek: yalnız alan numarası ya da gantri açısı yakınlığı */
  PORTAL.pred.forEach((pr,pi)=>{
    if(pairs.some(x=>x.pi===pi))return;
    const mi=PORTAL.meas.findIndex((ms,i)=>!usedM.has(i)&&((pr.refBeam!=null&&ms.refBeam===pr.refBeam)||(pr.gantry!=null&&ms.gantry!=null&&Math.abs(pr.gantry-ms.gantry)<2)));
    if(mi>=0){usedM.add(mi);pairs.push({pi,mi,pred:pr,meas:PORTAL.meas[mi]});}
  });
  pairs.sort((a,b)=>{
    const pa=portalPlanLabel(a.pred.refPlan)||a.pred.refPlan||'',pb=portalPlanLabel(b.pred.refPlan)||b.pred.refPlan||'';
    return pa.localeCompare(pb)||((a.pred.refBeam||0)-(b.pred.refBeam||0));
  });
  PORTAL.pairs=pairs;
  if(PORTAL.cur>=pairs.length)PORTAL.cur=0;
}

function portalAdd(item){
  if(!item)return false;
  const arr=item.kind==='pred'?PORTAL.pred:PORTAL.meas;
  if(item.sop&&arr.some(x=>x.sop===item.sop))return false;
  arr.push(item);
  portalRebuildPairs();
  return true;
}

/* fiziksel koordinat ölçeği (izomerkez düzlemi: SAD/SID) */
function portalScale(im){return im.sad>0&&im.sid>0?im.sad/im.sid:1;}

/* iki görüntüyü CU biriminde 2B gamma analizine sokar */
function portalGamma(pred,meas,opts){
  const ddPct=opts.dd>0?opts.dd:3,dtaMm=opts.dta>0?opts.dta:2,thrPct=opts.thr>=0?opts.thr:10;
  const local=opts.norm==='local',dx=opts.dx||0,dy=opts.dy||0;
  const scP=portalScale(pred),scM=portalScale(meas);
  const pxP=pred.px[0]*scP,pyP=pred.px[1]*scP,pxM=meas.px[0]*scM,pyM=meas.px[1]*scM;
  const posPx=pred.pos[0]*scP,posPy=pred.pos[1]*scP,posMx=meas.pos[0]*scM,posMy=meas.pos[1]*scM;

  /* ölçülen ve hesaplanan maksimumlar */
  const nP=pred.rows*pred.cols,nM=meas.rows*meas.cols;
  const pDat=pred.data,mDat=meas.data,pSl=pred.slope,pIc=pred.icpt,mSl=meas.slope,mIc=meas.icpt;
  let pRawMax=0,mMax=0;
  for(let i=0;i<nP;i++){const v=pDat[i]*pSl+pIc;if(v>pRawMax)pRawMax=v;}
  for(let i=0;i<nM;i++){const v=mDat[i]*mSl+mIc;if(v>mMax)mMax=v;}
  if(!(pRawMax>0)||!(mMax>0))throw new Error(TX('Portal doz görüntüsünde geçerli doz verisi yok.'));

  const autoMu=portalMU(pred,meas);
  const mu=opts.relNorm?(mMax/pRawMax):(autoMu||(mMax/pRawMax));
  const pMax=pRawMax*mu;
  const refGlob=Math.max(pMax,mMax);
  const ddGlob=refGlob*(ddPct/100);
  const thrVal=mMax*(thrPct/100);

  /* değerlendirme ızgarası: 1190x1190'da step=2 (0,67 mm), küçük görüntüde step=1 */
  const step=Math.max(meas.rows,meas.cols)>700?2:1;
  const H=Math.ceil(meas.rows/step),W=Math.ceil(meas.cols/step),N=H*W;
  const mSub=new Float32Array(N),pSub=new Float32Array(N),gMap=new Float32Array(N),dMap=new Float32Array(N);
  gMap.fill(-1);

  /* önceden sıralanmış dairesel arama ofsetleri (en yakından en uzağa erken çıkış) */
  const rLim=dtaMm*1.5,rPx=Math.ceil(rLim/Math.min(pxP,pyP));
  const offs=[];
  for(let dv=-rPx;dv<=rPx;dv++)for(let du=-rPx;du<=rPx;du++){
    const dr2=(du*pxP)*(du*pxP)+(dv*pyP)*(dv*pyP);
    if(dr2<=rLim*rLim)offs.push([du,dv,dr2/(dtaMm*dtaMm)]);
  }
  offs.sort((a,b)=>a[2]-b[2]);
  const nOff=offs.length,oDu=new Int16Array(nOff),oDv=new Int16Array(nOff);
  for(let i=0;i<nOff;i++){oDu[i]=offs[i][0];oDv[i]=offs[i][1];}

  const pCols=pred.cols,pRows=pred.rows,mCols=meas.cols;
  const invDta2=1/(dtaMm*dtaMm),invDdG2=1/(ddGlob*ddGlob),ddFrac=ddPct/100;
  let evalN=0,passN=0,gSum=0,gMax=0;
  const gList=[];

  for(let y=0;y<H;y++){
    const mr=y*step,ym=posMy-mr*pyM+dy;
    const vF=(posPy-ym)/pyP,v0=Math.round(vF);
    const mRow=mr*mCols,outRow=y*W;
    for(let x=0;x<W;x++){
      const mc=x*step,dm=mDat[mRow+mc]*mSl+mIc;
      const idx=outRow+x;
      mSub[idx]=dm;
      const xm=posMx+mc*pxM+dx,uF=(xm-posPx)/pxP,u0=Math.round(uF);
      /* çift doğrusal ara değerle karşılık gelen hesaplanan doz */
      let dp0=0;
      const ux=Math.floor(uF),vy=Math.floor(vF);
      if(ux>=0&&vy>=0&&ux+1<pCols&&vy+1<pRows){
        const fx=uF-ux,fy=vF-vy,rA=vy*pCols+ux,rB=rA+pCols;
        const a=(pDat[rA]*pSl+pIc)*(1-fx)+(pDat[rA+1]*pSl+pIc)*fx;
        const b=(pDat[rB]*pSl+pIc)*(1-fx)+(pDat[rB+1]*pSl+pIc)*fx;
        dp0=(a*(1-fy)+b*fy)*mu;
      }else if(u0>=0&&v0>=0&&u0<pCols&&v0<pRows){
        dp0=(pDat[v0*pCols+u0]*pSl+pIc)*mu;
      }
      pSub[idx]=dp0;
      dMap[idx]=dm-dp0;
      if(dm<thrVal)continue;

      let best=1e9;
      for(let oi=0;oi<nOff;oi++){
        const ui=u0+oDu[oi],vi=v0+oDv[oi];
        if(ui<0||vi<0||ui>=pCols||vi>=pRows)continue;
        const xp=posPx+ui*pxP,yp=posPy-vi*pyP;
        const dr2=((xp-xm)*(xp-xm)+(yp-ym)*(yp-ym))*invDta2;
        if(dr2>=best)continue;
        const dp=(pDat[vi*pCols+ui]*pSl+pIc)*mu;
        const diff=dp-dm;
        let dd2;
        if(local){
          const loc=Math.max(Math.abs(dp),1e-6)*ddFrac;
          dd2=(diff*diff)/(loc*loc);
        }else dd2=diff*diff*invDdG2;
        const g2=dr2+dd2;
        if(g2<best)best=g2;
      }
      const g=Math.sqrt(best);
      gMap[idx]=g;
      evalN++;if(g<=1.0)passN++;
      gSum+=g;if(g>gMax)gMax=g;
      gList.push(g);
    }
  }
  gList.sort((a,b)=>a-b);
  const p95=gList.length?gList[Math.min(gList.length-1,Math.floor(gList.length*0.95))]:0;
  const passRate=evalN?passN/evalN*100:0;
  return {pred,meas,W,H,step,px:pxM*step,py:pyM*step,ox:posMx+dx,oy:posMy+dy,
    mSub,pSub,gMap,dMap,pMax,mMax,mu,autoMu:!!autoMu,evalN,passN,passRate,
    meanG:evalN?gSum/evalN:0,maxG:gMax,p95G:p95,ok:passRate>=(opts.passLim||95),
    dd:ddPct,dta:dtaMm,thr:thrPct,norm:opts.norm,passLim:opts.passLim||95,relNorm:!!opts.relNorm,dx,dy};
}

/* hızlı otomatik hizalama: ölçülen ve hesaplanan arasındaki sub-mm EPID kaymasını bulur */
function portalAutoAlign(pred,meas,opts){
  const scP=portalScale(pred),scM=portalScale(meas);
  const pxP=pred.px[0]*scP,pyP=pred.px[1]*scP,pxM=meas.px[0]*scM,pyM=meas.px[1]*scM;
  const posPx=pred.pos[0]*scP,posPy=pred.pos[1]*scP,posMx=meas.pos[0]*scM,posMy=meas.pos[1]*scM;
  const pDat=pred.data,mDat=meas.data,pSl=pred.slope,pIc=pred.icpt,mSl=meas.slope,mIc=meas.icpt;
  let pRawMax=0,mMax=0;
  for(let i=0;i<pDat.length;i++){const v=pDat[i]*pSl+pIc;if(v>pRawMax)pRawMax=v;}
  for(let i=0;i<mDat.length;i++){const v=mDat[i]*mSl+mIc;if(v>mMax)mMax=v;}
  const mu=opts.relNorm?(mMax/pRawMax):(portalMU(pred,meas)||(mMax/pRawMax));
  const pts=[];const st=8;
  for(let r=0;r<meas.rows;r+=st)for(let c=0;c<meas.cols;c+=st){
    const dm=mDat[r*meas.cols+c]*mSl+mIc;
    if(dm>=0.2*mMax)pts.push([posMx+c*pxM,posMy-r*pyM,dm]);
  }
  if(!pts.length)return [0,0];
  const score=(dx,dy)=>{
    let sum=0;const pC=pred.cols,pR=pred.rows;
    for(let i=0;i<pts.length;i++){
      const xm=pts[i][0]+dx,ym=pts[i][1]+dy;
      const u=(xm-posPx)/pxP,v=(posPy-ym)/pyP,ux=Math.floor(u),vy=Math.floor(v);
      let dp=0;
      if(ux>=0&&vy>=0&&ux+1<pC&&vy+1<pR){
        const fx=u-ux,fy=v-vy,a0=vy*pC+ux,b0=a0+pC;
        const a=(pDat[a0]*pSl+pIc)*(1-fx)+(pDat[a0+1]*pSl+pIc)*fx;
        const b=(pDat[b0]*pSl+pIc)*(1-fx)+(pDat[b0+1]*pSl+pIc)*fx;
        dp=(a*(1-fy)+b*fy)*mu;
      }
      const d=dp-pts[i][2];sum+=d*d;
    }
    return sum;
  };
  let bx=0,by=0,bs=score(0,0);
  for(let dy=-4;dy<=4;dy+=0.5)for(let dx=-4;dx<=4;dx+=0.5){const s=score(dx,dy);if(s<bs){bs=s;bx=dx;by=dy;}}
  const x0=bx,y0=by;
  for(let dy=y0-0.5;dy<=y0+0.501;dy+=0.1)for(let dx=x0-0.5;dx<=x0+0.501;dx+=0.1){const s=score(dx,dy);if(s<bs){bs=s;bx=dx;by=dy;}}
  return [Math.round(bx*10)/10,Math.round(by*10)/10];
}

/* harita çizici (dose / gamma / diff) */
function portalDrawMap(cv,R,kind,cx,cy){
  const ctx=cv.getContext('2d'),CW=cv.width,CH=cv.height;
  ctx.fillStyle='#05080a';ctx.fillRect(0,0,CW,CH);
  const {W,H,px,py,ox,oy,pMax,mMax}=R;
  /* ışınlanan bölgeye yakınlaştırılmış kutu (kenarlardaki sıfır boşluk kırpılır) */
  const maxD=Math.max(pMax,mMax)||1;
  let x0=W-1,x1=0,y0=H-1,y1=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x;
    if(R.mSub[i]>=maxD*0.03||R.pSub[i]>=maxD*0.03){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  }
  const pad=Math.max(12,Math.round(Math.max(x1-x0,y1-y0)*0.12));
  x0=Math.max(0,x0-pad);x1=Math.min(W-1,x1+pad);y0=Math.max(0,y0-pad);y1=Math.min(H-1,y1+pad);
  if(x1<=x0||y1<=y0){x0=0;x1=W-1;y0=0;y1=H-1;}
  const rw=x1-x0+1,rh=y1-y0+1;
  const off=document.createElement('canvas');off.width=rw;off.height=rh;
  const octx=off.getContext('2d'),img=octx.createImageData(rw,rh),d=img.data;
  const hot=CMAPS.hot||CMAPS.gray;
  let o=0;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const i=y*W+x;
    if(kind==='pred'||kind==='meas'){
      const v=kind==='pred'?R.pSub[i]:R.mSub[i];
      const ci=Math.max(0,Math.min(255,Math.round(v/maxD*255)));
      const col=hot[ci];
      d[o++]=col&255;d[o++]=(col>>8)&255;d[o++]=(col>>16)&255;d[o++]=255;
    }else if(kind==='gamma'){
      const g=R.gMap[i];
      if(g<0){d[o++]=12;d[o++]=16;d[o++]=20;d[o++]=255;}
      else if(g<=1.0){const t=g;d[o++]=Math.round(20+60*t);d[o++]=Math.round(130+95*t);d[o++]=Math.round(180-110*t);d[o++]=255;}
      else{const t=Math.min(1,(g-1));d[o++]=245;d[o++]=Math.round(210-185*t);d[o++]=Math.round(50-35*t);d[o++]=255;}
    }else{
      const df=R.dMap[i]/(maxD*0.08);
      if(Math.abs(R.mSub[i])<maxD*0.02&&Math.abs(R.pSub[i])<maxD*0.02){d[o++]=12;d[o++]=16;d[o++]=20;d[o++]=255;}
      else if(df>=0){const t=Math.min(1,df);d[o++]=Math.round(30+220*t);d[o++]=Math.round(30+20*(1-t));d[o++]=Math.round(35*(1-t));d[o++]=255;}
      else{const t=Math.min(1,-df);d[o++]=Math.round(30*(1-t));d[o++]=Math.round(30+100*t);d[o++]=Math.round(35+215*t);d[o++]=255;}
    }
  }
  octx.putImageData(img,0,0);
  const sc=Math.min(CW/(rw*px),CH/(rh*py)),dw=rw*px*sc,dh=rh*py*sc,mx=(CW-dw)/2,my=(CH-dh)/2;
  ctx.drawImage(off,mx,my,dw,dh);
  cv._pmap={mx,my,dw,dh,x0,y0,rw,rh,ox,oy,px,py};
  /* çapraz çizgi */
  const u=(cx-ox)/px,v=(oy-cy)/py;
  const X=mx+(u-x0+.5)/rw*dw,Y=my+(v-y0+.5)/rh*dh;
  ctx.save();ctx.strokeStyle='rgba(255,255,255,.65)';ctx.lineWidth=1;ctx.setLineDash([3,3]);
  ctx.beginPath();ctx.moveTo(X,my);ctx.lineTo(X,my+dh);ctx.moveTo(mx,Y);ctx.lineTo(mx+dw,Y);ctx.stroke();
  ctx.setLineDash([]);
  const ttl=kind==='pred'?TX('Hesaplanan (CU)'):kind==='meas'?TX('Ölçülen (CU)'):kind==='gamma'?`${TX('Gamma')} (${R.dd}%/${R.dta}mm)`:TX('Fark (Ölç − Hes)');
  ctx.font='600 11px sans-serif';const tw=ctx.measureText(ttl).width+10;
  ctx.fillStyle='rgba(5,8,10,.78)';ctx.fillRect(5,5,tw,18);ctx.fillStyle='#e6edf3';ctx.fillText(ttl,10,17);
  ctx.restore();
}

/* X ve Y profilleri (ölçülen düz camgöbeği, hesaplanan kesikli sarı) */
function portalDrawProf(cv,R,axis,cx,cy){
  const ctx=cv.getContext('2d'),CW=cv.width,CH=cv.height,L=46,B=24,T_=18,Rr=12;
  ctx.fillStyle='#05080a';ctx.fillRect(0,0,CW,CH);
  const {W,H,px,py,ox,oy,pMax,mMax}=R,maxD=Math.max(pMax,mMax)*1.08||1;
  const uC=Math.max(0,Math.min(W-1,Math.round((cx-ox)/px))),vC=Math.max(0,Math.min(H-1,Math.round((oy-cy)/py)));
  const pts=[];
  if(axis==='x'){for(let x=0;x<W;x++){const i=vC*W+x;pts.push([ox+x*px,R.mSub[i],R.pSub[i]]);}}
  else{for(let y=0;y<H;y++){const i=y*W+uC;pts.push([oy-y*py,R.mSub[i],R.pSub[i]]);}}
  /* yalnız sıfır üstü aralığı göster (+15 mm kenar) */
  let a0=0,a1=pts.length-1;
  for(let i=0;i<pts.length;i++)if(pts[i][1]>maxD*0.02||pts[i][2]>maxD*0.02){a0=Math.max(0,i-15);break;}
  for(let i=pts.length-1;i>=0;i--)if(pts[i][1]>maxD*0.02||pts[i][2]>maxD*0.02){a1=Math.min(pts.length-1,i+15);break;}
  const sub=pts.slice(a0,a1+1);if(sub.length<2)return;
  const xMin=Math.min(sub[0][0],sub[sub.length-1][0]),xMax=Math.max(sub[0][0],sub[sub.length-1][0]),xRng=xMax-xMin||1;
  const X=v=>L+(v-xMin)/xRng*(CW-L-Rr),Y=v=>T_+(1-v/maxD)*(CH-T_-B);
  ctx.strokeStyle='#22303a';ctx.lineWidth=1;
  for(let i=0;i<=4;i++){const y=T_+(CH-T_-B)*i/4;ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(CW-Rr,y);ctx.stroke();}
  ctx.fillStyle='#9aa7b2';ctx.font='10px sans-serif';ctx.textAlign='right';
  ctx.fillText(maxD.toFixed(2),L-4,T_+8);ctx.fillText('0',L-4,CH-B);
  ctx.textAlign='center';ctx.fillText(`${xMin.toFixed(0)} mm`,L+16,CH-6);ctx.fillText(`${xMax.toFixed(0)} mm`,CW-Rr-18,CH-6);
  /* hesaplanan (kesikli sarı) */
  ctx.strokeStyle='#f2b84b';ctx.lineWidth=1.6;ctx.setLineDash([5,3]);ctx.beginPath();
  sub.forEach((p,i)=>{i?ctx.lineTo(X(p[0]),Y(p[2])):ctx.moveTo(X(p[0]),Y(p[2]));});ctx.stroke();ctx.setLineDash([]);
  /* ölçülen (düz camgöbeği) */
  ctx.strokeStyle='#4cc2b0';ctx.lineWidth=1.8;ctx.beginPath();
  sub.forEach((p,i)=>{i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1]));});ctx.stroke();
  /* aktif çizgi konumu */
  const curCoord=axis==='x'?cx:cy;
  ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X(curCoord),T_);ctx.lineTo(X(curCoord),CH-B);ctx.stroke();
  ctx.textAlign='left';ctx.fillStyle='#e6edf3';ctx.font='600 11px sans-serif';
  ctx.fillText(axis==='x'?`${TX('Yatay profil (X)')} · Y=${cy.toFixed(1)} mm`:`${TX('Dikey profil (Y)')} · X=${cx.toFixed(1)} mm`,L+4,12);
  ctx.textAlign='right';ctx.fillStyle='#4cc2b0';ctx.fillText('— '+TX('Ölçülen'),CW-Rr-90,12);
  ctx.fillStyle='#f2b84b';ctx.fillText('- - '+TX('Hesaplanan'),CW-Rr,12);
}

function portalWin(){
  let w=$('#portalWin');
  if(!w){
    w=document.createElement('div');w.id='portalWin';w.className='welcome';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
    w.innerHTML='<div class="wbox" style="width:min(1180px,100%)"><header><h2 id="pqTitle"></h2><p class="sub" id="pqSub"></p></header><div class="wbody" id="pqBody"></div><div class="wfoot"><span class="menuhint" id="pqPt"></span><span style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="pqCsv" type="button" disabled></button><button class="btn" id="pqRep" type="button" disabled></button><button class="btn go" id="pqClose" type="button"></button></span></div></div>';
    document.body.appendChild(w);
    w.querySelector('#pqClose').onclick=()=>{w.hidden=true;};
    w.addEventListener('click',e=>{if(e.target===w)w.hidden=true;});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!w.hidden)w.hidden=true;});
  }
  const T_=t=>esc(TX(t)),O=PORTAL;
  portalRebuildPairs();
  w.querySelector('#pqTitle').textContent=TX('Portal Dozimetri QA (EPID)');
  w.querySelector('#pqSub').textContent=`${O.pred.length} ${TX('hesaplanan')} · ${O.meas.length} ${TX('ölçülen')} · ${O.pairs.length} ${TX('eşleşen alan')}`;
  w.querySelector('#pqCsv').textContent=TX('CSV kopyala');
  w.querySelector('#pqRep').textContent=TX('Rapor');
  w.querySelector('#pqClose').textContent=TX('Kapat');

  const pairLabel=pr=>{
    const pl=portalPlanLabel(pr.pred.refPlan);
    const b=pr.pred.refBeam!=null?`#${pr.pred.refBeam}`:'';
    return `${pl?pl+' · ':''}${TX('Alan')} ${b} (${pr.pred.label} ↔ ${pr.meas.label})`;
  };
  const pairOpts=O.pairs.length
    ?O.pairs.map((p,i)=>`<option value="${i}"${i===O.cur?' selected':''}>${esc(pairLabel(p))}</option>`).join('')
    :`<option value="">${T_('Eşleşen çift yok')}</option>`;
  const pOpts=O.pred.map((p,i)=>`<option value="${i}">${esc((portalPlanLabel(p.refPlan)?portalPlanLabel(p.refPlan)+' · ':'')+(p.refBeam!=null?'#'+p.refBeam+' ':'')+p.label)}</option>`).join('');
  const mOpts=O.meas.map((m,i)=>`<option value="${i}">${esc((portalPlanLabel(m.refPlan)?portalPlanLabel(m.refPlan)+' · ':'')+(m.refBeam!=null?'#'+m.refBeam+' ':'')+m.label)}</option>`).join('');

  w.querySelector('#pqBody').innerHTML=`
<div class="cdbar" style="gap:8px">
  <label style="flex:1;min-width:220px">${T_('Alan çifti')} <select id="pqPair" style="max-width:100%">${pairOpts}</select></label>
  <button class="btn go" id="pqGo" type="button">${T_('Gamma hesapla')}</button>
  <button class="btn" id="pqAll" type="button"${O.pairs.length<2?' disabled':''}>${T_('Tüm alanları hesapla')} (${O.pairs.length})</button>
  <button class="btn" id="pqAlign" type="button">${T_('Otomatik hizala')}</button>
</div>
${!O.pairs.length&&(O.pred.length||O.meas.length)?`<div class="cdbar" style="gap:8px"><label>${T_('Hesaplanan')} <select id="pqPMan">${pOpts}</select></label><label>${T_('Ölçülen')} <select id="pqMMan">${mOpts}</select></label></div>`:''}
<div class="cdbar" style="gap:8px;font-size:12.5px">
  <label>DD <input id="pqDd" type="number" step="0.5" min="0.5" max="10" value="${O.dd}" style="width:54px"> %</label>
  <label>DTA <input id="pqDta" type="number" step="0.5" min="0.5" max="10" value="${O.dta}" style="width:54px"> mm</label>
  <label>${T_('Eşik')} <input id="pqThr" type="number" step="1" min="0" max="50" value="${O.thr}" style="width:54px"> %</label>
  <label>${T_('Normalizasyon')} <select id="pqNorm"><option value="global"${O.norm==='global'?' selected':''}>${T_('Global (Maks)')}</option><option value="local"${O.norm==='local'?' selected':''}>${T_('Yerel')}</option></select></label>
  <label>${T_('Geçme sınırı')} <input id="pqLim" type="number" step="1" min="50" max="100" value="${O.passLim}" style="width:56px"> %</label>
  <label>ΔX <input id="pqDx" type="number" step="0.1" value="${O.dx}" style="width:60px"> mm</label>
  <label>ΔY <input id="pqDy" type="number" step="0.1" value="${O.dy}" style="width:60px"> mm</label>
  <label class="chk"><input id="pqRel" type="checkbox"${O.relNorm?' checked':''}> ${T_('Göreli (maks eşitle)')}</label>
</div>
<div id="pqBatch"></div>
<div id="pqStat" style="margin:6px 0"></div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px" id="pqMaps">
  <canvas id="pqC1" width="320" height="320" style="width:100%;height:auto;border:1px solid var(--line);border-radius:6px;cursor:crosshair"></canvas>
  <canvas id="pqC2" width="320" height="320" style="width:100%;height:auto;border:1px solid var(--line);border-radius:6px;cursor:crosshair"></canvas>
  <canvas id="pqC3" width="320" height="320" style="width:100%;height:auto;border:1px solid var(--line);border-radius:6px;cursor:crosshair"></canvas>
  <canvas id="pqC4" width="320" height="320" style="width:100%;height:auto;border:1px solid var(--line);border-radius:6px;cursor:crosshair"></canvas>
</div>
<div class="pqprofs" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
  <canvas id="pqPx" width="540" height="190" style="width:100%;height:auto;border:1px solid var(--line);border-radius:6px"></canvas>
  <canvas id="pqPy" width="540" height="190" style="width:100%;height:auto;border:1px solid var(--line);border-radius:6px"></canvas>
</div>
<div class="cdbar" style="gap:8px;font-size:12px">
  <label>${T_('Kurum')} <input id="pqInst" type="text" value="${esc(O.inst)}" style="width:150px"></label>
  <label>${T_('Fizikçi')} <input id="pqPhys" type="text" value="${esc(O.phys)}" style="width:150px"></label>
  <label style="flex:1">${T_('Not')} <input id="pqCmt" type="text" value="${esc(O.cmt)}" style="width:100%"></label>
</div>`;

  const $q=s=>w.querySelector(s);
  const readOpts=()=>{
    O.dd=Math.max(0.5,+$q('#pqDd').value||3);O.dta=Math.max(0.5,+$q('#pqDta').value||2);
    O.thr=Math.max(0,+$q('#pqThr').value||10);O.norm=$q('#pqNorm').value;
    O.passLim=Math.max(50,Math.min(100,+$q('#pqLim').value||95));
    O.dx=+$q('#pqDx').value||0;O.dy=+$q('#pqDy').value||0;
    O.relNorm=$q('#pqRel').checked;
    O.inst=$q('#pqInst').value;O.phys=$q('#pqPhys').value;O.cmt=$q('#pqCmt').value;
  };
  const curPair=()=>{
    if(O.pairs.length)return O.pairs[O.cur]||O.pairs[0];
    const pi=$q('#pqPMan')?+$q('#pqPMan').value:-1,mi=$q('#pqMMan')?+$q('#pqMMan').value:-1;
    if(O.pred[pi]&&O.meas[mi])return {pred:O.pred[pi],meas:O.meas[mi]};
    return null;
  };
  const drawAll=()=>{
    const R=O.res;if(!R)return;
    portalDrawMap($q('#pqC1'),R,'pred',O.cx,O.cy);
    portalDrawMap($q('#pqC2'),R,'meas',O.cx,O.cy);
    portalDrawMap($q('#pqC3'),R,'gamma',O.cx,O.cy);
    portalDrawMap($q('#pqC4'),R,'diff',O.cx,O.cy);
    portalDrawProf($q('#pqPx'),R,'x',O.cx,O.cy);
    portalDrawProf($q('#pqPy'),R,'y',O.cx,O.cy);
    const u=Math.max(0,Math.min(R.W-1,Math.round((O.cx-R.ox)/R.px))),v=Math.max(0,Math.min(R.H-1,Math.round((R.oy-O.cy)/R.py)));
    const i=v*R.W+u,dm=R.mSub[i],dp=R.pSub[i],g=R.gMap[i];
    w.querySelector('#pqPt').textContent=`X ${O.cx.toFixed(1)} · Y ${O.cy.toFixed(1)} mm · ${TX('Ölçülen')} ${dm.toFixed(3)} CU · ${TX('Hesaplanan')} ${dp.toFixed(3)} CU · γ ${g>=0?g.toFixed(2):'–'}`;
  };
  const showRes=R=>{
    O.res=R;
    const badge=R.ok?`<b class="dcok">${T_('GEÇTİ')}</b>`:`<b class="dcno">${T_('KALDI')}</b>`;
    $q('#pqStat').innerHTML=`<div class="tagwrap"><table class="dvhtbl"><tr><th>${T_('Kriter')}</th><th>${T_('Geçme oranı')}</th><th>${T_('Değerlendirilen')}</th><th>${T_('Ortalama γ')}</th><th>${T_('γ %95')}</th><th>${T_('Maks γ')}</th><th>MU</th><th>${T_('Maks (Ölç / Hes)')}</th><th>${T_('Sonuç')}</th></tr>
<tr><td>${R.dd}% / ${R.dta} mm · ${T_(R.norm==='local'?'Yerel':'Global')} · ≥${R.thr}%</td><td><b>${R.passRate.toFixed(2)}%</b></td><td>${R.passN} / ${R.evalN}</td><td>${R.meanG.toFixed(3)}</td><td>${R.p95G.toFixed(3)}</td><td>${R.maxG.toFixed(2)}</td><td>${R.mu.toFixed(1)}</td><td>${R.mMax.toFixed(2)} / ${R.pMax.toFixed(2)} CU</td><td>${badge}</td></tr></table></div>`;
    w.querySelector('#pqRep').disabled=false;w.querySelector('#pqCsv').disabled=false;
    drawAll();
  };
  const showBatch=()=>{
    const box=$q('#pqBatch');if(!O.batch.length){box.innerHTML='';return;}
    box.innerHTML=`<div class="tagwrap" style="margin-bottom:6px"><table class="dvhtbl"><tr><th>${T_('Plan / Alan')}</th><th>MU</th><th>${T_('Geçme oranı')}</th><th>${T_('Ortalama γ')}</th><th>${T_('Maks γ')}</th><th>${T_('Sonuç')}</th></tr>${O.batch.map((b,bi)=>`<tr data-pqb="${bi}" style="cursor:pointer${bi===O.cur?';background:#13262c':''}"><td>${esc(b.name)}</td><td>${b.R.mu.toFixed(1)}</td><td><b>${b.R.passRate.toFixed(2)}%</b></td><td>${b.R.meanG.toFixed(3)}</td><td>${b.R.maxG.toFixed(2)}</td><td>${b.R.ok?`<b class="dcok">${T_('GEÇTİ')}</b>`:`<b class="dcno">${T_('KALDI')}</b>`}</td></tr>`).join('')}</table></div>`;
    box.querySelectorAll('[data-pqb]').forEach(tr=>tr.onclick=()=>{
      const bi=+tr.dataset.pqb;O.cur=bi;$q('#pqPair').value=String(bi);O.cx=0;O.cy=0;showRes(O.batch[bi].R);showBatch();
    });
  };
  const runOne=async()=>{
    readOpts();const pr=curPair();
    if(!pr){setStatus(TX('Portal QA için hesaplanan ve ölçülen RTIMAGE dosyalarını yükleyin.'),true);return;}
    setStatus(TX('Portal gamma hesaplanıyor...'));await tick();
    try{
      const R=portalGamma(pr.pred,pr.meas,O);
      O.cx=0;O.cy=0;
      if(O.batch.length){
        const b0=O.batch[0].R;
        const same=b0.dd===R.dd&&b0.dta===R.dta&&b0.thr===R.thr&&b0.norm===R.norm&&b0.relNorm===R.relNorm&&(b0.passLim||95)===(O.passLim||95);
        if(!same)O.batch=[];
        else if(O.batch[O.cur])O.batch[O.cur].R=R;
        showBatch();
      }
      showRes(R);
      setStatus(`${TX('Portal QA tamam')}: ${R.passRate.toFixed(2)}% (${R.dd}%/${R.dta} mm)`);
    }catch(err){setStatus(TX('Portal QA hesaplanamadı')+': '+err.message,true);}
  };
  $q('#pqGo').onclick=runOne;
  $q('#pqPair').onchange=e=>{O.cur=+e.target.value||0;O.dx=0;O.dy=0;$q('#pqDx').value='0';$q('#pqDy').value='0';runOne();};
  if($q('#pqPMan'))$q('#pqPMan').onchange=()=>{O.dx=0;O.dy=0;$q('#pqDx').value='0';$q('#pqDy').value='0';runOne();};
  if($q('#pqMMan'))$q('#pqMMan').onchange=()=>{O.dx=0;O.dy=0;$q('#pqDx').value='0';$q('#pqDy').value='0';runOne();};
  $q('#pqAlign').onclick=async()=>{
    readOpts();const pr=curPair();if(!pr)return;
    setStatus(TX('Otomatik hizalanıyor...'));await tick();
    const [dx,dy]=portalAutoAlign(pr.pred,pr.meas,O);
    O.dx=dx;O.dy=dy;$q('#pqDx').value=String(dx);$q('#pqDy').value=String(dy);
    await runOne();
  };
  $q('#pqAll').onclick=async()=>{
    readOpts();if(!O.pairs.length)return;
    O.dx=0;O.dy=0;$q('#pqDx').value='0';$q('#pqDy').value='0';
    O.batch=[];
    for(let i=0;i<O.pairs.length;i++){
      setStatus(`${TX('Portal QA')}: ${i+1} / ${O.pairs.length}`);await tick();
      const p=O.pairs[i],R=portalGamma(p.pred,p.meas,O);
      O.batch.push({name:pairLabel(p),R});
    }
    showBatch();if(O.batch[O.cur])showRes(O.batch[O.cur].R);
    const okN=O.batch.filter(x=>x.R.ok).length;
    setStatus(`${TX('Tüm alanlar hesaplandı')}: ${okN}/${O.batch.length} ${TX('GEÇTİ')}`);
  };
  ['#pqC1','#pqC2','#pqC3','#pqC4'].forEach(sel=>{
    const cv=$q(sel);let drag=false;
    const pick=e=>{
      const m=cv._pmap;if(!m||!O.res)return;
      const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)*cv.width/r.width,Y=(e.clientY-r.top)*cv.height/r.height;
      const u=m.x0+(X-m.mx)/m.dw*m.rw,v=m.y0+(Y-m.my)/m.dh*m.rh;
      O.cx=m.ox+u*m.px;O.cy=m.oy-v*m.py;drawAll();
    };
    cv.onpointerdown=e=>{drag=true;try{cv.setPointerCapture(e.pointerId);}catch(_){}pick(e);};
    cv.onpointermove=e=>{if(drag)pick(e);};
    cv.onpointerup=cv.onpointercancel=()=>{drag=false;};
  });
  w.querySelector('#pqCsv').onclick=async()=>{
    const R=O.res;if(!R)return;
    const rows=['# '+SIGN.full+' · '+VER,'alan,mu,kriter,esik_pct,gecme_pct,ort_gamma,p95_gamma,maks_gamma,sonuc'];
    const list=O.batch.length?O.batch:[{name:curPair()?pairLabel(curPair()):R.pred.label,R}];
    list.forEach(b=>rows.push(`"${b.name.replace(/"/g,'""')}",${b.R.mu.toFixed(1)},"${b.R.dd}%/${b.R.dta}mm ${b.R.norm}",${b.R.thr},${b.R.passRate.toFixed(2)},${b.R.meanG.toFixed(3)},${b.R.p95G.toFixed(3)},${b.R.maxG.toFixed(3)},${b.R.ok?'GECTI':'KALDI'}`));
    try{await navigator.clipboard.writeText(rows.join('\n'));setStatus(TX('Portal QA CSV panoya kopyalandı.'));}
    catch(_){setStatus('Pano erişimi reddedildi. Metni kutudan elle kopyalayın.',true);}
  };
  w.querySelector('#pqRep').onclick=()=>{readOpts();portalReport();};

  w._redraw=()=>{readOpts();portalWin();};
  w.hidden=false;
  if(O.res)showRes(O.res);
  else if(O.pairs.length)runOne();
  if(O.batch.length)showBatch();
}

function portalReport(){
  const O=PORTAL,R=O.res;if(!R)return;
  const T_=t=>esc(TX(t));
  const pat=S.hideNames?'':(R.meas.patient||R.pred.patient||'');
  const pid=S.hideNames?'':(R.meas.patId||R.pred.patId||'');
  const mkImg=(kind)=>{const c=document.createElement('canvas');c.width=340;c.height=340;portalDrawMap(c,R,kind,O.cx,O.cy);return c.toDataURL('image/png');};
  const mkProf=(ax)=>{const c=document.createElement('canvas');c.width=520;c.height=190;portalDrawProf(c,R,ax,O.cx,O.cy);return c.toDataURL('image/png');};
  const list=O.batch.length?O.batch:[{name:`${portalPlanLabel(R.pred.refPlan)||''} #${R.pred.refBeam||''} (${R.pred.label} ↔ ${R.meas.label})`.trim(),R}];
  const tbl=`<table><tr><th>${T_('Plan / Alan')}</th><th>MU</th><th>${T_('Geçme oranı')}</th><th>${T_('Ortalama γ')}</th><th>${T_('γ %95')}</th><th>${T_('Maks γ')}</th><th>${T_('Sonuç')}</th></tr>${list.map(b=>`<tr><td>${esc(b.name)}</td><td>${b.R.mu.toFixed(1)}</td><td><b>${b.R.passRate.toFixed(2)}%</b></td><td>${b.R.meanG.toFixed(3)}</td><td>${b.R.p95G.toFixed(3)}</td><td>${b.R.maxG.toFixed(2)}</td><td><b class="${b.R.ok?'bg':'br'}">${T_(b.R.ok?'GEÇTİ':'KALDI')}</b></td></tr>`).join('')}</table>`;
  const body=`<h1>${T_('Portal Dozimetri QA raporu')}</h1>
<table class="kv">${pat?`<tr><td>${T_('Hasta')}</td><td>${esc(pat)} ${pid?'('+esc(pid)+')':''}</td></tr>`:''}<tr><td>${T_('Kurum')}</td><td>${esc(O.inst)}</td></tr><tr><td>${T_('Fizikçi')}</td><td>${esc(O.phys)}</td></tr><tr><td>${T_('Kriter')}</td><td>2B Gamma ${R.dd}% / ${R.dta} mm · ${T_(R.norm==='local'?'Yerel':'Global')} · ≥${R.thr}% · ${T_('Geçme sınırı')} ≥${O.passLim}% · ΔX=${R.dx} mm, ΔY=${R.dy} mm</td></tr>${O.cmt?`<tr><td>${T_('Not')}</td><td>${esc(O.cmt)}</td></tr>`:''}</table>
<h2>${T_('Sonuçlar')}</h2>${tbl}
<h2>${T_('Haritalar')}</h2><div class="g4"><img src="${mkImg('pred')}"><img src="${mkImg('meas')}"><img src="${mkImg('gamma')}"><img src="${mkImg('diff')}"></div>
<h2>${T_('Profiller')}</h2><div class="g2"><img src="${mkProf('x')}"><img src="${mkProf('y')}"></div>
<div class="sig"><div>${T_('Tarih')}</div><div>${T_('Ad ve görev')}</div><div>${T_('İmza')}</div></div>
<p class="m">${esc(signTx())} · ${esc(VER)} · ${esc(new Date().toLocaleString())} · ${T_('Tanı amaçlı değildir.')}</p>`;
  const html=`<!doctype html><html lang="${LANG}" dir="${document.documentElement.dir||'ltr'}"><head><meta charset="utf-8"><meta name="author" content="${esc(SIGN.full)}"><title>${T_('Portal Dozimetri QA raporu')}</title><style>body{font:12.5px/1.4 sans-serif;margin:18px 24px;color:#111}h1{font-size:17px;margin:0 0 8px}h2{font-size:13.5px;margin:12px 0 4px;border-bottom:1.5px solid #222;padding-bottom:2px}table{border-collapse:collapse;margin:4px 0;width:100%}td,th{border:1px solid #bbb;padding:3px 7px;text-align:left}table.kv{width:auto}table.kv td{border:none;padding:1px 8px 1px 0}.g4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}img{width:100%;border:1px solid #ccc}.bg{color:#0a7a2f}.br{color:#b00020}.sig{display:flex;gap:40px;margin-top:34px}.sig div{flex:1;border-top:1.5px solid #111;padding-top:3px}.m{color:#555;margin-top:16px}</style></head><body>${body}</body></html>`;
  const win=window.open('','_blank');
  if(win){win.document.open();win.document.write(html);win.document.close();setTimeout(()=>{try{win.focus();win.print();}catch(_){}},400);setStatus(TX('Rapor açıldı. PDF için yazdır penceresinde PDF olarak kaydet seçin.'));}
  else{download(URL.createObjectURL(new Blob([html],{type:'text/html'})),`Portal_QA_${stamp()}.html`);setStatus(TX('Açılır pencere engellendi. Rapor HTML dosyası olarak indirildi.'));}
}
if($('#rtPortalBtn'))$('#rtPortalBtn').onclick=()=>portalWin();
