/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.11 Modül 1 (p3q_view_plus.js): Colorbar, İmleçte Tüm Seriler, Aynı Ölçek, Perde/Dama Füzyon, Gauss/Medyan Filtre, Plan A|B Yan Yana, Hanging Protocols, Saf JS GIF ===== */

/* --- 1) Ekran katmanı Gauss / Medyan yumuşatma filtresi (ham DICOM pikseline dokunmaz) --- */
function applyImgFilter(rgba,w,h,mode){
  if(w<3||h<3)return;
  const src=new Uint8Array(rgba),row=w*4;
  if(mode==='gauss'){
    for(let y=1;y<h-1;y++){
      let p=y*row+4;
      for(let x=1;x<w-1;x++,p+=4){
        for(let c=0;c<3;c++){
          rgba[p+c]=(src[p-row-4+c]+2*src[p-row+c]+src[p-row+4+c]
            +2*src[p-4+c]+4*src[p+c]+2*src[p+4+c]
            +src[p+row-4+c]+2*src[p+row+c]+src[p+row+4+c]+8)>>4;
        }
      }
    }
  }else if(mode==='median'){
    const a=new Uint8Array(9);
    for(let y=1;y<h-1;y++){
      let p=y*row+4;
      for(let x=1;x<w-1;x++,p+=4){
        for(let c=0;c<3;c++){
          a[0]=src[p-row-4+c];a[1]=src[p-row+c];a[2]=src[p-row+4+c];
          a[3]=src[p-4+c];a[4]=src[p+c];a[5]=src[p+4+c];
          a[6]=src[p+row-4+c];a[7]=src[p+row+c];a[8]=src[p+row+4+c];
          /* kısmi sıralama ile medyan (indeks 4) */
          for(let i=0;i<5;i++){let mi=i;for(let j=i+1;j<9;j++)if(a[j]<a[mi])mi=j;const t=a[i];a[i]=a[mi];a[mi]=t;}
          rgba[p+c]=a[4];
        }
      }
    }
  }
}

/* --- 2) Canlı Renk Ölçeği Çubuğu (Colorbar) + Perde (Split-Curtain) çizgisi --- */
function drawViewPlus(v,ctx,vol,W,H,dpr,T,g){
  /* Perde (curtain) ayırıcı çizgisi */
  if(S.ov&&S.fusMode==='curtain'&&T&&g){
    const cu=(S.curtainX??.5)*g.w;
    const p0=T.P(cu,0),p1=T.P(cu,g.h);
    ctx.save();ctx.strokeStyle='#4cc2b0';ctx.lineWidth=2*dpr;ctx.setLineDash([6*dpr,3*dpr]);
    line(ctx,p0[0],p0[1],p1[0],p1[1]);ctx.setLineDash([]);
    const mx=(p0[0]+p1[0])/2,my=(p0[1]+p1[1])/2;
    ctx.fillStyle='#0c1418';ctx.beginPath();ctx.arc(mx,my,10*dpr,0,6.2832);ctx.fill();
    ctx.strokeStyle='#4cc2b0';ctx.lineWidth=1.8*dpr;ctx.stroke();
    ctx.fillStyle='#4cc2b0';ctx.font=`bold ${10*dpr}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('⇆',mx,my);ctx.restore();
  }
  /* Colorbar: yalnız ana görünümde, yeterli genişlikte, kaplama açıkken ya da renkli LUT seçiliyken */
  if(!S.colorbar||v.id!==S.main||W/dpr<260||H/dpr<180)return;
  const dqMode=!!(S.ov&&S.doseQ>0&&S.ov.vol.mod==='RTDOSE');
  const useOv=!!S.ov;
  const showMain=!useOv&&!vol.color&&(S.cmap!=='gray'&&S.cmap!=='igray'||isPET(vol.mod));
  if(!useOv&&!showMain)return;
  const cm=dqMode&&typeof DOSE_Q_LUT!=='undefined'?DOSE_Q_LUT:getCmap(useOv?S.ovCmap:S.cmap);
  const lo=dqMode?S.doseQ:(useOv?S.ovLo:(S.wl-S.ww/2));
  const hi=dqMode?Math.max(S.ov.vol.hmax||S.ovHi||S.doseQ,S.doseQ):(useOv?S.ovHi:(S.wl+S.ww/2));
  const unit=useOv?unitOf(S.ov.vol).trim():unitOf(vol).trim();
  const bw=12*dpr,bh=Math.min(180*dpr,H*.48),bx=W-bw-10*dpr,by=Math.round((H-bh)/2);
  ctx.save();
  ctx.fillStyle='rgba(8,12,16,.78)';ctx.fillRect(bx-52*dpr,by-18*dpr,bw+56*dpr,bh+32*dpr);
  const steps=Math.max(32,Math.round(bh));
  for(let i=0;i<steps;i++){
    const f=1-i/(steps-1),idx=dqMode?Math.round(Math.pow(f,.72)*255):(useOv?Math.round(f*255):(()=>{let t=applyCurve(f,S.curve||'linear',S.gamma);let g0=Math.round(t*255);if(S.invert!==vol.mono1)g0=255-g0;return g0;})());
    const c=cm[idx];
    ctx.fillStyle=`rgb(${c&255},${(c>>8)&255},${(c>>16)&255})`;
    ctx.fillRect(bx,by+i*bh/steps,bw,Math.ceil(bh/steps)+1);
  }
  ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1*dpr;ctx.strokeRect(bx,by,bw,bh);
  ctx.font=`${10*dpr}px "IBM Plex Mono",monospace`;ctx.fillStyle='#e6edf3';ctx.textAlign='right';ctx.textBaseline='middle';
  ctx.fillText(fmt(hi),bx-5*dpr,by+2*dpr);
  ctx.fillText(fmt((hi+lo)/2),bx-5*dpr,by+bh/2);
  ctx.fillText(fmt(lo),bx-5*dpr,by+bh-2*dpr);
  if(unit){ctx.fillStyle='#4cc2b0';ctx.fillText(unit,bx+bw,by-9*dpr);}
  ctx.restore();
}

/* --- 3) İmleçte tüm yüklü serilerin fiziksel noktadaki değeri --- */
function multiProbeText(c){
  if(!S.cur||!S.cur.vol||!S.cur.vol.geom||!S.cur.vol.geom.hasPos||S.series.length<2)return '';
  const base=S.cur.vol,P=vox2pat(base,c[0],c[1],c[2]);
  const out=[];
  for(const s of S.series){
    if(s===S.cur||s.color||(S.ov&&s===S.ov.series)||!s.vol||!s.vol.geom||!s.vol.geom.hasPos)continue;
    const V=s.vol;
    if(base.forUid&&V.forUid&&base.forUid!==V.forUid&&!(typeof regGet==='function'&&regGet(base.forUid,V.forUid)))continue;
    const M=makeOverlayMap(base,V,[0,0,0]);
    const val=sampleVol(V,M[0][0]*c[0]+M[0][1]*c[1]+M[0][2]*c[2]+M[0][3],M[1][0]*c[0]+M[1][1]*c[1]+M[1][2]*c[2]+M[1][3],M[2][0]*c[0]+M[2][1]*c[1]+M[2][2]*c[2]+M[2][3]);
    if(val!==val)continue;
    const ph=val*V.slope+V.icpt;
    const tag=(s.mod||'').slice(0,4)+(s.mod==='RTDOSE'?'':'');
    out.push(`${tag} ${fmt(ph)}${unitOf(V)}`);
    if(out.length>=4)break;
  }
  void P;
  return out.length?'  ·  ['+out.join(' | ')+']':'';
}

/* --- 4) Plan A | Plan B Yan Yana Senkron Doz Kıyaslama --- */
function planCmpWin(){
  const doses=S.series.filter(s=>s.mod==='RTDOSE');
  const cts=S.series.filter(s=>isAnat(s.mod)&&!s.color);
  if(doses.length<2||!cts.length){setStatus(TX('Plan A | B kıyaslaması için en az 1 BT ve 2 RTDOSE serisi yükleyin.'),true);return;}
  const w=mkWin('planCmpWin','Plan A | Plan B Yan Yana Doz Kıyaslama',1160);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('Plan A | Plan B Yan Yana Doz Kıyaslama');
  w.querySelector('.sub').textContent=TX('İki planın doz dağılımını aynı BT kesitinde senkron olarak yan yana ve fark haritasıyla karşılaştırın.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');

  let ctI=Math.max(0,cts.indexOf(S.cur)),aI=0,bI=1,plane='ax',slK=0,opA=0.55,showDiff=true,maxD=0;
  const getV=()=>{const ct=ensureVol(cts[ctI]),da=ensureVol(doses[aI]),db=ensureVol(doses[bI]);return {ct,da,db};};
  {const {ct,da,db}=getV();slK=ct.nz>>1;maxD=Math.max(da.hmax,db.hmax)||1;}

  function renderUI(){
    const {ct,da,db}=getV();
    maxD=Math.max(da.hmax,db.hmax)||1;
    const nSl=plane==='ax'?ct.nz:plane==='co'?ct.ny:ct.nx;
    slK=clamp(slK,0,nSl-1);
    b.innerHTML=`
      <div class="cdbar" style="gap:8px">
        <label>${T_('BT')} <select id="pcCt">${cts.map((s,i)=>`<option value="${i}"${i===ctI?' selected':''}>${esc(s.desc||s.name)}</option>`).join('')}</select></label>
        <label>Plan A <select id="pcA">${doses.map((s,i)=>`<option value="${i}"${i===aI?' selected':''}>${esc(s.desc||s.name)}</option>`).join('')}</select></label>
        <label>Plan B <select id="pcB">${doses.map((s,i)=>`<option value="${i}"${i===bI?' selected':''}>${esc(s.desc||s.name)}</option>`).join('')}</select></label>
        <label>${T_('Düzlem')} <select id="pcPl"><option value="ax"${plane==='ax'?' selected':''}>${T_('Aksiyel')}</option><option value="co"${plane==='co'?' selected':''}>${T_('Koronal')}</option><option value="sa"${plane==='sa'?' selected':''}>${T_('Sagittal')}</option></select></label>
        <label>${T_('Saydamlık')} <input id="pcOp" type="range" min="10" max="100" value="${Math.round(opA*100)}" style="width:80px"></label>
        <label class="chk"><input id="pcDiff" type="checkbox"${showDiff?' checked':''}> A − B</label>
      </div>
      <div class="cdbar" style="gap:8px">
        <input id="pcSl" type="range" min="0" max="${nSl-1}" value="${slK}" style="flex:1;accent-color:var(--accent)">
        <span id="pcSlTx" style="font-family:var(--mono);font-size:12px">${slK+1}/${nSl}</span>
        <span id="pcProbe" style="font-family:var(--mono);font-size:12px;color:var(--accent)"></span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(${showDiff?3:2},minmax(0,1fr));gap:8px">
        <div><div style="font-size:12px;color:var(--accent);margin-bottom:4px">Plan A: ${esc(doses[aI].desc||doses[aI].name)}</div><canvas id="pcCvA" width="380" height="380" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;cursor:crosshair"></canvas></div>
        <div><div style="font-size:12px;color:#7aa2ff;margin-bottom:4px">Plan B: ${esc(doses[bI].desc||doses[bI].name)}</div><canvas id="pcCvB" width="380" height="380" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;cursor:crosshair"></canvas></div>
        ${showDiff?`<div><div style="font-size:12px;color:#f2b84b;margin-bottom:4px">${T_('Fark')} (A − B)</div><canvas id="pcCvD" width="380" height="380" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;cursor:crosshair"></canvas></div>`:''}
      </div>
    `;
    const drawAll=(hx,hy)=>{
      const g=geo[plane](ct),W=g.w,H=g.h;
      const cmD=getCmap('jet'),cmF=getCmap('coolwarm');
      const mA=makeOverlayMap(ct,da,[0,0,0]),mB=makeOverlayMap(ct,db,[0,0,0]);
      const loCT=S.wl-S.ww/2,invCT=255/(S.ww||1),nxy=ct.nx*ct.ny;
      const cA=b.querySelector('#pcCvA'),cB=b.querySelector('#pcCvB'),cD=b.querySelector('#pcCvD');
      const mkImg=()=>{const oc=document.createElement('canvas');oc.width=W;oc.height=H;const ox=oc.getContext('2d');return {oc,ox,im:ox.createImageData(W,H)};};
      const iA=mkImg(),iB=mkImg(),iD=showDiff?mkImg():null;
      const pA=new Uint32Array(iA.im.data.buffer),pB=new Uint32Array(iB.im.data.buffer),pD=iD?new Uint32Array(iD.im.data.buffer):null;
      const dMax=Math.max(1e-3,maxD*.25);
      let o=0;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const i=plane==='ax'?x:plane==='co'?x:slK;
        const j=plane==='ax'?y:plane==='co'?slK:x;
        const k=plane==='ax'?slK:ct.nz-1-y;
        const hu=ct.data[k*nxy+j*ct.nx+i]*ct.slope+ct.icpt;
        let g0=((hu-loCT)*invCT)|0;g0=g0<0?0:g0>255?255:g0;
        const basePx=0xFF000000|(g0<<16)|(g0<<8)|g0;
        const va=sampleVol(da,mA[0][0]*i+mA[0][1]*j+mA[0][2]*k+mA[0][3],mA[1][0]*i+mA[1][1]*j+mA[1][2]*k+mA[1][3],mA[2][0]*i+mA[2][1]*j+mA[2][2]*k+mA[2][3]);
        const vb=sampleVol(db,mB[0][0]*i+mB[0][1]*j+mB[0][2]*k+mB[0][3],mB[1][0]*i+mB[1][1]*j+mB[1][2]*k+mB[1][3],mB[2][0]*i+mB[2][1]*j+mB[2][2]*k+mB[2][3]);
        const gyA=va===va?va*da.slope+da.icpt:0,gyB=vb===vb?vb*db.slope+db.icpt:0;
        const mix=(gy,cm)=>{
          const t=clamp((gy-maxD*.05)/(maxD*.95),0,1);if(t<=0)return basePx;
          const col=cm[Math.round(t*255)],a=opA*(t<.2?t*5:1);
          const rr=(g0+((col&255)-g0)*a)|0,gg=(g0+(((col>>8)&255)-g0)*a)|0,bb=(g0+(((col>>16)&255)-g0)*a)|0;
          return 0xFF000000|(bb<<16)|(gg<<8)|rr;
        };
        pA[o]=mix(gyA,cmD);pB[o]=mix(gyB,cmD);
        if(pD){
          const df=gyA-gyB;
          if(Math.abs(df)<dMax*.05)pD[o]=basePx;
          else{
            const col=cmF[Math.round(clamp((df+dMax)/(2*dMax),0,1)*255)],a=opA;
            pD[o]=0xFF000000|(((g0+(((col>>16)&255)-g0)*a)|0)<<16)|(((g0+(((col>>8)&255)-g0)*a)|0)<<8)|((g0+((col&255)-g0)*a)|0);
          }
        }
        o++;
      }
      const blit=(cv,obj)=>{
        if(!cv)return;obj.ox.putImageData(obj.im,0,0);
        const ctx=cv.getContext('2d');ctx.fillStyle='#05080a';ctx.fillRect(0,0,cv.width,cv.height);
        const sc=Math.min(cv.width/(W*g.pw),cv.height/(H*g.ph)),dw=W*g.pw*sc,dh=H*g.ph*sc,ox=(cv.width-dw)/2,oy=(cv.height-dh)/2;
        ctx.drawImage(obj.oc,ox,oy,dw,dh);cv._m={ox,oy,dw,dh,W,H};
        if(hx!=null){const px=ox+(hx+.5)/W*dw,py=oy+(hy+.5)/H*dh;ctx.strokeStyle='#ffd54a';ctx.lineWidth=1.2;line(ctx,px-10,py,px+10,py);line(ctx,px,py-10,px,py+10);}
      };
      blit(cA,iA);blit(cB,iB);if(cD)blit(cD,iD);
      if(hx!=null){
        const i=plane==='ax'?hx:plane==='co'?hx:slK,j=plane==='ax'?hy:plane==='co'?slK:hx,k=plane==='ax'?slK:ct.nz-1-hy;
        const va=sampleVol(da,mA[0][0]*i+mA[0][1]*j+mA[0][2]*k+mA[0][3],mA[1][0]*i+mA[1][1]*j+mA[1][2]*k+mA[1][3],mA[2][0]*i+mA[2][1]*j+mA[2][2]*k+mA[2][3]);
        const vb=sampleVol(db,mB[0][0]*i+mB[0][1]*j+mB[0][2]*k+mB[0][3],mB[1][0]*i+mB[1][1]*j+mB[1][2]*k+mB[1][3],mB[2][0]*i+mB[2][1]*j+mB[2][2]*k+mB[2][3]);
        const ga=va===va?va*da.slope+da.icpt:0,gb=vb===vb?vb*db.slope+db.icpt:0;
        b.querySelector('#pcProbe').textContent=`A: ${ga.toFixed(2)} Gy · B: ${gb.toFixed(2)} Gy · Δ: ${(ga-gb)>=0?'+':''}${(ga-gb).toFixed(2)} Gy`;
      }
      b.querySelector('#pcSlTx').textContent=`${slK+1}/${nSl}`;
    };
    const bind=cv=>{
      if(!cv)return;
      cv.onwheel=e=>{e.preventDefault();slK=clamp(slK+(e.deltaY>0?1:-1),0,nSl-1);b.querySelector('#pcSl').value=slK;drawAll();};
      cv.onmousemove=e=>{const m=cv._m;if(!m)return;const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)*cv.width/r.width,Y=(e.clientY-r.top)*cv.height/r.height;
        const u=Math.floor((X-m.ox)/m.dw*m.W),v=Math.floor((Y-m.oy)/m.dh*m.H);if(u>=0&&u<m.W&&v>=0&&v<m.H)drawAll(u,v);};
    };
    [b.querySelector('#pcCvA'),b.querySelector('#pcCvB'),b.querySelector('#pcCvD')].forEach(bind);
    b.querySelector('#pcCt').onchange=e=>{ctI=+e.target.value;slK=ensureVol(cts[ctI]).nz>>1;renderUI();};
    b.querySelector('#pcA').onchange=e=>{aI=+e.target.value;renderUI();};
    b.querySelector('#pcB').onchange=e=>{bI=+e.target.value;renderUI();};
    b.querySelector('#pcPl').onchange=e=>{plane=e.target.value;slK=0;renderUI();};
    b.querySelector('#pcOp').oninput=e=>{opA=+e.target.value/100;drawAll();};
    b.querySelector('#pcDiff').onchange=e=>{showDiff=e.target.checked;renderUI();};
    b.querySelector('#pcSl').oninput=e=>{slK=+e.target.value;drawAll();};
    drawAll();
  }
  w._redraw=renderUI;renderUI();w.hidden=false;
}

/* --- 5) Kayıtlı Ekran Düzenleri (Hanging Protocols) --- */
const HP_KEY='dicomHP_v1';
function loadHPs(){try{const a=JSON.parse(localStorage.getItem(HP_KEY)||'[]');return Array.isArray(a)?a:[];}catch(_){return [];}}
function saveHPs(a){try{localStorage.setItem(HP_KEY,JSON.stringify(a));}catch(_){}}
function applyHP(hp){
  if(!hp)return;
  if(hp.layout&&$('#layoutSel')){$('#layoutSel').value=hp.layout;$('#layoutSel').dispatchEvent(new Event('change'));}
  S.grid.sync=!!hp.sync;if($('#syncChk'))$('#syncChk').checked=S.grid.sync;
  S.grid.sameScale=!!hp.sameScale;if($('#sameScaleChk'))$('#sameScaleChk').checked=S.grid.sameScale;
  S.colorbar=hp.colorbar!==false;if($('#cbChk'))$('#cbChk').checked=S.colorbar;
  if(hp.cmap&&CMAPS[hp.cmap]){S.cmap=hp.cmap;if($('#cmap'))$('#cmap').value=S.cmap;}
  if(hp.curve){S.curve=hp.curve;if($('#curveSel'))$('#curveSel').value=S.curve;}
  if(hp.fusMode){S.fusMode=hp.fusMode;if($('#fusMode'))$('#fusMode').value=S.fusMode;}
  if(hp.filtMode){S.filtMode=hp.filtMode;if($('#filtSel'))$('#filtSel').value=S.filtMode;}
  requestRender();
  setStatus(`${TX('Ekran düzeni uygulandı')}: ${hp.name}`);
}
function hpWin(){
  const w=mkWin('hpWin','Kayıtlı Ekran Düzenleri (Hanging Protocols)',620);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('Kayıtlı Ekran Düzenleri (Hanging Protocols)');
  w.querySelector('.sub').textContent=TX('Mevcut görünüm düzenini (MPR/ızgara, aynı ölçek, renk haritası, eğri, füzyon modu, colorbar) adlandırıp tek tıkla geri çağırın.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');
  const draw=()=>{
    const list=loadHPs();
    b.innerHTML=`
      <div class="cdbar">
        <input id="hpName" type="text" placeholder="${T_('Düzen adı (ör. PET-BT Okuma, Plan Onay 2×2)')}" style="flex:1;min-width:180px">
        <button class="btn go" id="hpSave" type="button">${T_('Mevcut düzeni kaydet')}</button>
      </div>
      <div class="cdlist">${list.length?list.map((h,i)=>`
        <div class="cdrow">
          <b>${esc(h.name)}</b>
          <span class="cdcnt">${esc(h.layout)} · ${esc(h.cmap)}${h.sameScale?' · mm=mm':''}</span>
          <button class="btn" type="button" data-hpuse="${i}" style="min-height:26px;padding:2px 8px">${T_('Uygula')}</button>
          <button class="btn" type="button" data-hpdel="${i}" style="min-height:26px;padding:2px 8px">×</button>
        </div>`).join(''):`<p class="menuhint">${T_('Henüz kayıtlı ekran düzeni yok.')}</p>`}</div>`;
    b.querySelector('#hpSave').onclick=()=>{
      const nm=(b.querySelector('#hpName').value||'').trim()||`${TX('Düzen')} ${list.length+1}`;
      list.push({name:nm,layout:$('#layoutSel')?$('#layoutSel').value:'mpr',sync:S.grid.sync,sameScale:S.grid.sameScale,colorbar:S.colorbar,cmap:S.cmap,curve:S.curve,fusMode:S.fusMode,filtMode:S.filtMode});
      saveHPs(list);setStatus(`${TX('Ekran düzeni kaydedildi')}: ${nm}`);draw();
    };
    b.querySelectorAll('[data-hpuse]').forEach(bt=>bt.onclick=()=>{applyHP(list[+bt.dataset.hpuse]);w.hidden=true;});
    b.querySelectorAll('[data-hpdel]').forEach(bt=>bt.onclick=()=>{list.splice(+bt.dataset.hpdel,1);saveHPs(list);draw();});
  };
  w._redraw=draw;draw();w.hidden=false;
}

/* --- 6) Saf JS GIF89a (LZW) Hareketli GIF Kodlayıcı (0 dış kütüphane) --- */
function encodeGIF(frames,w,h,delayCs){
  /* 6x6x6 renk küpü (216) + 40 gri seviyesi = 256 renkli sabit global palet */
  const pal=new Uint8Array(768);
  let pi=0;
  for(let r=0;r<6;r++)for(let g=0;g<6;g++)for(let b=0;b<6;b++){pal[pi++]=r*51;pal[pi++]=g*51;pal[pi++]=b*51;}
  for(let i=0;i<40;i++){const v=Math.round(i*255/39);pal[pi++]=v;pal[pi++]=v;pal[pi++]=v;}
  const out=[];
  const put=(...a)=>{for(const x of a)out.push(x&255);};
  const put16=v=>{out.push(v&255,(v>>8)&255);};
  /* Header + Logical Screen Descriptor */
  [71,73,70,56,57,97].forEach(x=>out.push(x)); /* GIF89a */
  put16(w);put16(h);put(0xF7,0,0);
  for(let i=0;i<768;i++)out.push(pal[i]);
  /* NETSCAPE2.0 sonsuz döngü */
  put(0x21,0xFF,11,78,69,84,83,67,65,80,69,50,46,48,3,1,0,0,0);

  const lzw=idxArr=>{
    const minCode=8,clear=256,eoi=257;
    const bytes=[];let buf=0,bits=0;
    const emit=(code,sz)=>{buf|=(code<<bits);bits+=sz;while(bits>=8){bytes.push(buf&255);buf>>=8;bits-=8;}};
    let dict=new Map(),next=258,sz=9;
    const reset=()=>{dict.clear();next=258;sz=9;};
    emit(clear,sz);
    let prefix=idxArr[0];
    for(let i=1;i<idxArr.length;i++){
      const k=idxArr[i],key=(prefix<<8)|k,hit=dict.get(key);
      if(hit!==undefined){prefix=hit;}
      else{
        emit(prefix,sz);
        if(next<4096){dict.set(key,next++);if(next>(1<<sz)&&sz<12)sz++;}
        else{emit(clear,sz);reset();}
        prefix=k;
      }
    }
    emit(prefix,sz);emit(eoi,sz);
    if(bits>0)bytes.push(buf&255);
    return bytes;
  };

  const idx=new Uint8Array(w*h);
  for(const rgba of frames){
    for(let i=0,p=0;i<idx.length;i++,p+=4){
      const r=rgba[p],g=rgba[p+1],b=rgba[p+2];
      if(Math.abs(r-g)<=4&&Math.abs(g-b)<=4)idx[i]=216+Math.round(r*39/255);
      else idx[i]=Math.round(r/51)*36+Math.round(g/51)*6+Math.round(b/51);
    }
    put(0x21,0xF9,4,0);put16(Math.max(2,delayCs|0));put(0,0);
    put(0x2C);put16(0);put16(0);put16(w);put16(h);put(0,8);
    const enc=lzw(idx);
    for(let off=0;off<enc.length;off+=255){
      const n=Math.min(255,enc.length-off);put(n);
      for(let j=0;j<n;j++)out.push(enc[off+j]);
    }
    put(0);
  }
  put(0x3B);
  return new Uint8Array(out);
}

async function exportGifWin(){
  if(!S.cur||!S.cur.vol){setStatus(TX('Önce bir görüntü yükleyin.'),true);return;}
  const w=mkWin('gifWin','Hareketli GIF Dışa Aktarma',520);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('Hareketli GIF Dışa Aktarma');
  w.querySelector('.sub').textContent=TX('Aktif seri sine kesitlerini ya da 4D-CT solunum fazlarını sunum için hareketli GIF olarak indirir.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');
  const has4d=typeof CT4D!=='undefined'&&CT4D.groups&&CT4D.groups.length>0;
  b.innerHTML=`
    <div class="cp-ctrl">
      <label>${T_('Kaynak')} <select id="gifSrc"><option value="cine">${T_('Aktif seri (Sine)')}</option>${has4d?`<option value="4dct">4D-CT (${CT4D.groups[0].phases.length} ${T_('faz')})</option>`:''}</select></label>
      <label>${T_('Boyut')} <select id="gifSz"><option value="256">256 px</option><option value="320" selected>320 px</option><option value="400">400 px</option></select></label>
      <label>${T_('Hız')} <select id="gifFps"><option value="5">5 ${T_('kare/sn')}</option><option value="8" selected>8 ${T_('kare/sn')}</option><option value="12">12 ${T_('kare/sn')}</option></select></label>
      <label>${T_('Adım')} <select id="gifStep"><option value="1">1 ${T_('kesit')}</option><option value="2" selected>2 ${T_('kesit')}</option><option value="4">4 ${T_('kesit')}</option><option value="8">8 ${T_('kesit')}</option></select></label>
      <button class="btn go" id="gifGo" type="button">${T_('GIF oluştur ve indir')}</button>
    </div>
    <p id="gifMsg" class="menuhint" style="margin-top:8px"></p>
  `;
  b.querySelector('#gifGo').onclick=async()=>{
    const src=b.querySelector('#gifSrc').value,sz=+b.querySelector('#gifSz').value,fps=+b.querySelector('#gifFps').value,stp=+b.querySelector('#gifStep').value;
    const msg=b.querySelector('#gifMsg');
    msg.textContent=TX('GIF kareleri hazırlanıyor…');await tick();
    const cv=document.createElement('canvas');cv.width=sz;cv.height=sz;const ctx=cv.getContext('2d');
    const frames=[];
    if(src==='4dct'&&has4d){
      const grp=CT4D.groups[0],vols=grp.phases.map(p=>ensureVol(p.s)),V0=vols[0],ck=S.c[2]<V0.nz?S.c[2]:(V0.nz>>1);
      const lo=S.wl-S.ww/2,inv=255/(S.ww||1),cm=getCmap(S.cmap);
      const oc=document.createElement('canvas');oc.width=V0.nx;oc.height=V0.ny;const ox=oc.getContext('2d'),im=ox.createImageData(V0.nx,V0.ny),p32=new Uint32Array(im.data.buffer);
      for(const V of vols){
        const k=Math.min(V.nz-1,ck),base=k*V.nx*V.ny;
        for(let n=0;n<V.nx*V.ny;n++){let g=((V.data[base+n]*V.slope+V.icpt)-lo)*inv;g=g<0?0:g>255?255:g|0;p32[n]=cm[g];}
        ox.putImageData(im,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,sz,sz);ctx.drawImage(oc,0,0,sz,sz);
        frames.push(new Uint8Array(ctx.getImageData(0,0,sz,sz).data));
      }
    }else{
      const vol=S.cur.vol,v=VIEWS[0],origK=S.c[2];
      ensureLUT(vol);
      const g=geo.ax(vol);
      const maxFrames=60,inc=Math.max(stp,Math.ceil(vol.nz/maxFrames));
      for(let k=0;k<vol.nz;k+=inc){
        S.c[2]=k;renderSlice(v,vol,g);
        ctx.fillStyle='#000';ctx.fillRect(0,0,sz,sz);ctx.drawImage(v.off,0,0,sz,sz);
        frames.push(new Uint8Array(ctx.getImageData(0,0,sz,sz).data));
      }
      S.c[2]=origK;renderAll();
    }
    if(!frames.length){msg.textContent=TX('Kare oluşturulamadı.');return;}
    msg.textContent=`${TX('GIF kodlanıyor')} (${frames.length})…`;await tick();
    const bytes=encodeGIF(frames,sz,sz,Math.round(100/fps));
    const blob=new Blob([bytes],{type:'image/gif'}),a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=`DICOM_${src}_${frames.length}f.gif`;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    msg.textContent=`${TX('GIF indirildi')}: ${frames.length} ${TX('kare')} · ${(bytes.length/1024).toFixed(0)} KB`;
    setStatus(msg.textContent);
  };
  w.hidden=false;
}

/* Ayarlar şeridi yeni kontrolleri bağla */
if($('#cbChk'))$('#cbChk').onchange=e=>{S.colorbar=e.target.checked;requestRender();};
if($('#sameScaleChk'))$('#sameScaleChk').onchange=e=>{S.grid.sameScale=e.target.checked;requestRender();};
if($('#filtSel'))$('#filtSel').onchange=e=>{S.filtMode=e.target.value;requestRender();};
if($('#fusMode'))$('#fusMode').onchange=e=>{S.fusMode=e.target.value;if($('#curtWrap'))$('#curtWrap').hidden=S.fusMode!=='curtain';if($('#chkWrap'))$('#chkWrap').hidden=S.fusMode!=='checker';requestRender();};
if($('#curtR'))$('#curtR').oninput=e=>{S.curtainX=+e.target.value/100;requestRender();};
if($('#chkSz'))$('#chkSz').onchange=e=>{S.chkSize=+e.target.value||32;requestRender();};
