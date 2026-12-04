/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.11 Modül 3 (p3s_rt_onc.js): TG-101/HyTEC Fraksiyon Kısıtları, Sıcak/Soğuk Nokta Atlama, Gap & Re-RT EQD2, BEV + MLC Oynatıcı ===== */

/* --- 1) Fraksiyona Duyarlı Klinik OAR Kısıt Şablonları (QUANTEC / AAPM TG-101 / HyTEC / Timmerman / UK SABR) --- */
const DC_TEMPLATES={
  conv:{name:'Konvansiyonel (QUANTEC / HyTEC · ≥15 fx)',rules:DC_DEFAULT.concat([
    {lab:'Omurilik (D0.03cc)',pat:'omurilik|spinal|cord|medulla',m:'Dcc',x:0.03,op:'<',v:50,u:'Gy'},
    {lab:'Beyin sapı (D0.03cc)',pat:'beyin ?sap|brain ?stem|brainstem',m:'Dcc',x:0.03,op:'<',v:54,u:'Gy'},
    {lab:'İnce bağırsak (V45)',pat:'bowel|ba[gğ][ıi]rsak|intestin',m:'V',x:45,op:'<',v:195,u:'cm³'}
  ])},
  srs1:{name:'SRS · 1 Fraksiyon (AAPM TG-101)',rules:[
    {lab:'PTV',pat:'ptv',m:'D',x:95,op:'>=',v:95,u:'%Rx'},
    {lab:'Omurilik',pat:'omurilik|spinal|cord|medulla',m:'Dcc',x:0.03,op:'<',v:14,u:'Gy'},
    {lab:'Omurilik (D0.35cc)',pat:'omurilik|spinal|cord|medulla',m:'Dcc',x:0.35,op:'<',v:10,u:'Gy'},
    {lab:'Beyin sapı',pat:'beyin ?sap|brain ?stem|brainstem',m:'Dcc',x:0.03,op:'<',v:15,u:'Gy'},
    {lab:'Beyin sapı (D0.5cc)',pat:'beyin ?sap|brain ?stem|brainstem',m:'Dcc',x:0.5,op:'<',v:10,u:'Gy'},
    {lab:'Optik / Kiazma',pat:'optik|optic|kiazma|chiasm',m:'Dcc',x:0.03,op:'<',v:10,u:'Gy'},
    {lab:'Koklea',pat:'koklea|cochlea',m:'Dcc',x:0.03,op:'<',v:9,u:'Gy'},
    {lab:'Beyin (V12Gy)',pat:'beyin$|brain$',m:'V',x:12,op:'<',v:10,u:'cm³'},
    {lab:'Kalp',pat:'kalp|heart|cardi',m:'Dcc',x:0.03,op:'<',v:22,u:'Gy'},
    {lab:'Özofagus',pat:'[öo]zofag|oesophag|esophag',m:'Dcc',x:0.03,op:'<',v:15.4,u:'Gy'},
    {lab:'Akciğer (CV)',pat:'akci[gğ]er|lung',m:'CV',x:7,op:'>=',v:1500,u:'cm³'},
    {lab:'Karaciğer (CV)',pat:'karaci[gğ]er|liver|hepar',m:'CV',x:9.1,op:'>=',v:700,u:'cm³'}
  ]},
  sbrt3:{name:'SBRT · 3 Fraksiyon (AAPM TG-101 / Timmerman)',rules:[
    {lab:'PTV',pat:'ptv',m:'D',x:95,op:'>=',v:95,u:'%Rx'},
    {lab:'Omurilik',pat:'omurilik|spinal|cord|medulla',m:'Dcc',x:0.03,op:'<',v:21.9,u:'Gy'},
    {lab:'Omurilik (D0.35cc)',pat:'omurilik|spinal|cord|medulla',m:'Dcc',x:0.35,op:'<',v:18,u:'Gy'},
    {lab:'Beyin sapı',pat:'beyin ?sap|brain ?stem|brainstem',m:'Dcc',x:0.03,op:'<',v:23.1,u:'Gy'},
    {lab:'Optik / Kiazma',pat:'optik|optic|kiazma|chiasm',m:'Dcc',x:0.03,op:'<',v:17.4,u:'Gy'},
    {lab:'Kalp',pat:'kalp|heart|cardi',m:'Dcc',x:0.03,op:'<',v:30,u:'Gy'},
    {lab:'Özofagus',pat:'[öo]zofag|oesophag|esophag',m:'Dcc',x:0.03,op:'<',v:25.2,u:'Gy'},
    {lab:'Trakea / Bronş',pat:'trakea|trachea|bron[sşc]',m:'Dcc',x:0.03,op:'<',v:30,u:'Gy'},
    {lab:'Akciğer (CV)',pat:'akci[gğ]er|lung',m:'CV',x:11.6,op:'>=',v:1500,u:'cm³'},
    {lab:'Karaciğer (CV)',pat:'karaci[gğ]er|liver|hepar',m:'CV',x:17.1,op:'>=',v:700,u:'cm³'},
    {lab:'Böbrek (CV)',pat:'b[öo]brek|kidney|renal',m:'CV',x:16,op:'>=',v:200,u:'cm³'},
    {lab:'Bağırsak',pat:'bowel|ba[gğ][ıi]rsak|duoden',m:'Dcc',x:0.03,op:'<',v:25.2,u:'Gy'}
  ]},
  sbrt5:{name:'SBRT · 5 Fraksiyon (AAPM TG-101 / Timmerman)',rules:[
    {lab:'PTV',pat:'ptv',m:'D',x:95,op:'>=',v:95,u:'%Rx'},
    {lab:'Omurilik',pat:'omurilik|spinal|cord|medulla',m:'Dcc',x:0.03,op:'<',v:30,u:'Gy'},
    {lab:'Omurilik (D0.35cc)',pat:'omurilik|spinal|cord|medulla',m:'Dcc',x:0.35,op:'<',v:23,u:'Gy'},
    {lab:'Beyin sapı',pat:'beyin ?sap|brain ?stem|brainstem',m:'Dcc',x:0.03,op:'<',v:31,u:'Gy'},
    {lab:'Optik / Kiazma',pat:'optik|optic|kiazma|chiasm',m:'Dcc',x:0.03,op:'<',v:25,u:'Gy'},
    {lab:'Kalp',pat:'kalp|heart|cardi',m:'Dcc',x:0.03,op:'<',v:38,u:'Gy'},
    {lab:'Özofagus',pat:'[öo]zofag|oesophag|esophag',m:'Dcc',x:0.03,op:'<',v:35,u:'Gy'},
    {lab:'Rektum',pat:'rekt|rect',m:'Dcc',x:0.03,op:'<',v:38,u:'Gy'},
    {lab:'Mesane',pat:'mesane|bladder|vesic',m:'Dcc',x:0.03,op:'<',v:38,u:'Gy'},
    {lab:'Bağırsak',pat:'bowel|ba[gğ][ıi]rsak|duoden',m:'Dcc',x:0.03,op:'<',v:35,u:'Gy'},
    {lab:'Akciğer (CV)',pat:'akci[gğ]er|lung',m:'CV',x:12.5,op:'>=',v:1500,u:'cm³'},
    {lab:'Karaciğer (CV)',pat:'karaci[gğ]er|liver|hepar',m:'CV',x:21,op:'>=',v:700,u:'cm³'},
    {lab:'Böbrek (CV)',pat:'b[öo]brek|kidney|renal',m:'CV',x:17.5,op:'>=',v:200,u:'cm³'}
  ]},
  sbrt8:{name:'SBRT · 8 Fraksiyon (UK SABR)',rules:[
    {lab:'PTV',pat:'ptv',m:'D',x:95,op:'>=',v:95,u:'%Rx'},
    {lab:'Omurilik',pat:'omurilik|spinal|cord|medulla',m:'Dcc',x:0.03,op:'<',v:32,u:'Gy'},
    {lab:'Kalp',pat:'kalp|heart|cardi',m:'Dcc',x:0.03,op:'<',v:46,u:'Gy'},
    {lab:'Özofagus',pat:'[öo]zofag|oesophag|esophag',m:'Dcc',x:0.03,op:'<',v:40,u:'Gy'},
    {lab:'Trakea / Bronş',pat:'trakea|trachea|bron[sşc]',m:'Dcc',x:0.03,op:'<',v:44,u:'Gy'},
    {lab:'Akciğer (V20)',pat:'akci[gğ]er|lung',m:'V',x:20,op:'<',v:12,u:'%'}
  ]}
};
let DC_TPL='conv';
function autoDetectDCTemplate(ds){
  const pl=S.rt&&S.rt.plans||[];
  const p=(ds&&ds.refPlan&&pl.find(x=>x.sop===ds.refPlan))||pl.find(x=>x.fx>0);
  if(!p||!(p.fx>0))return 'conv';
  if(p.fx===1)return 'srs1';
  if(p.fx<=3)return 'sbrt3';
  if(p.fx<=6)return 'sbrt5';
  if(p.fx<=10)return 'sbrt8';
  return 'conv';
}
function applyDCTemplate(key){
  const t=DC_TEMPLATES[key];if(!t)return;
  DC_TPL=key;DC=t.rules.map(c=>Object.assign({},c));saveDC();renderConstraints();
}

/* --- 2) Sıcak Nokta (Dmax) / Soğuk Nokta (<%95 Rx) 3B Voksel Atlama --- */
function findRoiExtreme(roi,doseVol,mode,refDose){
  const cs=(roi.contours||[]).filter(c=>c.pts&&c.pts.length>=3);
  if(!cs.length)return null;
  let bestP=null,bestD=mode==='cold'?Infinity:-Infinity;
  const thr=refDose>0?refDose*0.95:Infinity;
  /* kontur kutusu içinde 2 mm adım veya doz ızgarası örneklemesi */
  const sx=Math.max(1.5,doseVol.sx),sy=Math.max(1.5,doseVol.sy);
  for(const c of cs){
    const pts=c.pts;let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    const z=pts[0][2];
    for(const p of pts){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}
    for(let y=y0;y<=y1;y+=sy){
      /* scanline kesişimleri */
      const xs=[];
      for(let i=0,j=pts.length-1;i<pts.length;j=i++){
        const yi=pts[i][1],yj=pts[j][1];
        if((yi>y)!==(yj>y))xs.push(pts[i][0]+(y-yi)*(pts[j][0]-pts[i][0])/(yj-yi));
      }
      xs.sort((a,b)=>a-b);
      for(let m=0;m+1<xs.length;m+=2){
        for(let x=xs[m];x<=xs[m+1];x+=sx){
          const d=doseAtPatient(doseVol,[x,y,z]);
          if(!(d>=0))continue;
          if(mode==='hot'&&d>bestD){bestD=d;bestP=[x,y,z];}
          else if(mode==='cold'&&d<bestD&&d<thr){bestD=d;bestP=[x,y,z];}
        }
      }
    }
  }
  return bestP?{pt:bestP,dose:bestD}:null;
}
function jumpToDosePoint(roi,mode){
  if(!dvhRes||!dvhRes.ds||!S.cur)return;
  const dVol=ensureVol(dvhRes.ds),ref=dvhRes.ref||0;
  const ex=findRoiExtreme(roi,dVol,mode,ref);
  if(!ex){setStatus(TX(mode==='cold'?'%95 reçete altında soğuk nokta bulunamadı.':'Nokta bulunamadı.'),true);return;}
  const base=S.cur.vol,v=pat2vox(base,ex.pt);
  S.c=[clamp(Math.round(v[0]),0,base.nx-1),clamp(Math.round(v[1]),0,base.ny-1),clamp(Math.round(v[2]),0,base.nz-1)];
  S._jumpMark={c:S.c.slice(),txt:`${roi.name} ${mode==='hot'?'Dmax':TX('Soğuk')} ${ex.dose.toFixed(2)} Gy`,t:Date.now()};
  $('#dvhWin').hidden=true;
  syncUI();requestRender();
  setStatus(`${roi.name} · ${mode==='hot'?'Dmax':TX('Soğuk nokta (<%95)')}: ${ex.dose.toFixed(2)} Gy · ${TX('kesit')} ${S.c[2]+1}`);
  return ex;
}

/* showDVH kancası: otomatik fraksiyon kısıt şablon seçici + her satıra 🎯 Dmax ve ❄ Soğuk atlama düğmesi */
const _origShowDVH=showDVH;
showDVH=function(res,ds,ref,res2,ds2,pick,onlyCv){
  if(!onlyCv){
    const autoKey=autoDetectDCTemplate(ds);
    if(S._lastDvhDs!==ds){S._lastDvhDs=ds;if(autoKey!=='conv'){DC_TPL=autoKey;DC=DC_TEMPLATES[autoKey].rules.map(c=>Object.assign({},c));}}
  }
  _origShowDVH(res,ds,ref,res2,ds2,pick,onlyCv);
  if(onlyCv)return;
  /* şablon seçiciyi kısıtlar tablosunun üstüne ekle */
  const dcTbl=$('#dcTbl'),dcHost=dcTbl&&dcTbl.parentNode;
  if(dcHost&&!$('#dcTplSel')){
    const bar=document.createElement('div');bar.className='cdbar';bar.id='dcTplBar';bar.style.margin='4px 0 6px';
    bar.innerHTML=`<label style="font-size:12px">${esc(TX('Protokol şablonu'))} <select id="dcTplSel">${Object.entries(DC_TEMPLATES).map(([k,v])=>`<option value="${k}"${k===DC_TPL?' selected':''}>${esc(TX(v.name))}</option>`).join('')}</select></label>`;
    dcHost.parentNode.insertBefore(bar,dcHost);
    bar.querySelector('#dcTplSel').onchange=e=>applyDCTemplate(e.target.value);
  }else if($('#dcTplSel')){$('#dcTplSel').value=DC_TPL;}
  /* DVH tablosuna 🎯 Dmax ve PTV'lere ❄ Soğuk atlama düğmeleri ekle */
  const tbl=$('#dvhTbl');
  if(tbl){
    const trs=[...tbl.querySelectorAll('tr')];
    if(trs[0]){const th=document.createElement('th');th.textContent=TX('Atla');trs[0].appendChild(th);}
    let ri=0;
    res.forEach(x=>{
      const tr=trs[1+ri];ri++;
      if(tr){
        const td=document.createElement('td');
        const isTgt=/ptv|ctv|gtv|hedef|target/i.test(x.r.name||'');
        td.innerHTML=`<button class="btn" type="button" data-jhot style="min-height:22px;padding:1px 6px;font-size:11px" title="${esc(TX('Dmax sıcak noktasına git'))}">🎯</button>${isTgt&&ref?` <button class="btn" type="button" data-jcold style="min-height:22px;padding:1px 6px;font-size:11px" title="${esc(TX('%95 altı soğuk noktaya git'))}">❄</button>`:''}`;
        td.querySelector('[data-jhot]').onclick=()=>jumpToDosePoint(x.r,'hot');
        const cb=td.querySelector('[data-jcold]');if(cb)cb.onclick=()=>jumpToDosePoint(x.r,'cold');
        tr.appendChild(td);
      }
      if(res2&&res2.find(z=>z.r===x.r)){const tr2=trs[1+ri];ri++;if(tr2){const td2=document.createElement('td');tr2.appendChild(td2);}}
    });
  }
};
/* Atlama hedef halkasını view üzerinde göster */
const _origDrawViewPlus=typeof drawViewPlus==='function'?drawViewPlus:null;
drawViewPlus=function(v,ctx,vol,W,H,dpr,T,g){
  if(_origDrawViewPlus)_origDrawViewPlus(v,ctx,vol,W,H,dpr,T,g);
  if(S._jumpMark&&Date.now()-S._jumpMark.t<15000&&S._jumpMark.c[v.d]===S.c[v.d]&&T){
    const [u,w]=toUV(v.id,S._jumpMark.c,vol),[X,Y]=T.P(u+.5,w+.5);
    ctx.save();ctx.strokeStyle='#ff4d6d';ctx.lineWidth=2.4*dpr;
    ctx.beginPath();ctx.arc(X,Y,12*dpr,0,6.2832);ctx.stroke();
    ctx.beginPath();ctx.arc(X,Y,4*dpr,0,6.2832);ctx.stroke();
    labelAt(ctx,S._jumpMark.txt,X+15*dpr,Y-6*dpr,'#ff8fa3',dpr);
    ctx.restore();
  }
};

/* --- 3) Tedavi Arası (Gap) Telafi & Re-RT Doku İyileşme EQD2 Hesaplayıcıları --- */
if(typeof XCALC!=='undefined'){
  XCALC.gap={
    label:'Tedavi Arası (Gap) Telafi',
    form:(L)=>`<div class="cf">${L('Planlanan toplam doz (Gy)','gD')}${L('Fraksiyon','gN')}${L('α/β (Gy)','gAB')}${L('Ara (kayıp gün)','gDays')}${L('k repopülasyon (Gy/gün)','gK')}</div><p class="menuhint">${esc(TX('Örnek k: baş-boyun yassı hücreli 0,6 Gy/gün, serviks 0,5 Gy/gün, akciğer 0,45 Gy/gün (Tk sonrası).'))}</p>`,
    run:v=>{
      const D=v('gD'),N=v('gN'),ab=v('gAB')||10,days=v('gDays'),k=v('gK')||0.6;
      if(!(D>0&&N>0&&days>0))return [TX('Tüm değerleri pozitif girin.')];
      const d=D/N,bed0=D*(1+d/ab),lostBed=days*k,lostEqd=lostBed/(1+2/ab);
      const bedPerFx=d*(1+d/ab),extraFx=lostBed/bedPerFx;
      const bidFx=Math.ceil(extraFx);
      return [
        `${TX('Kayıp biyolojik doz')}: BED ${lostBed.toFixed(2)} Gy · EQD2 ${lostEqd.toFixed(2)} Gy`,
        `${TX('Planlanan')} BED ${bed0.toFixed(2)} Gy (${d.toFixed(2)} Gy/fx) → ${TX('etkin')} BED ${(bed0-lostBed).toFixed(2)} Gy`,
        `${TX('Telafi önerisi')}: +${extraFx.toFixed(2)} fx (${bidFx} ${TX('ek fraksiyon veya günde çift fraksiyon / ≥6 saat ara')})`,
        TX('Not: Radyobiyolojik tahmin; kritik organ toleransıyla birlikte değerlendirin.')
      ];
    }
  };
  XCALC.rert={
    label:'Re-RT (İkinci Işınlama) OAR Bütçesi',
    form:(L,S2)=>`<div class="cf">${L('İlk tedavi OAR dozu (Gy)','rD1')}${L('İlk fraksiyon','rN1')}${L('α/β (Gy)','rAB')}${S2('İyileşme payı','rRec',[['0','%0 (koruyucu)'],['25','%25 (6–12 ay)'],['50','%50 (≥1–2 yıl)']])}${L('Kümülatif EQD2 sınırı (Gy)','rLim')}${L('Yeni plan fraksiyonu','rN2')}</div>`,
    run:v=>{
      const D1=v('rD1'),N1=v('rN1'),ab=v('rAB')||2,rec=(+v('rRec')||0)/100,lim=v('rLim'),N2=v('rN2');
      if(!(D1>0&&N1>0&&lim>0&&N2>0))return [TX('Tüm alanları doldurun.')];
      const d1=D1/N1,eqd1=D1*(d1+ab)/(2+ab),eff1=eqd1*(1-rec),remEqd=Math.max(0,lim-eff1);
      /* remEqd = N2 * d2 * (d2 + ab) / (2 + ab)  =>  d2^2 + ab*d2 - remEqd*(2+ab)/N2 = 0 */
      const c=remEqd*(2+ab)/N2,d2=(-ab+Math.sqrt(ab*ab+4*c))/2,phys2=d2*N2;
      return [
        `${TX('Kalan güvenli EQD2 bütçesi')}: ${remEqd.toFixed(2)} Gy (${TX('ilk')} EQD2 ${eqd1.toFixed(2)} Gy, %${Math.round(rec*100)} ${TX('iyileşme')} → ${eff1.toFixed(2)} Gy)`,
        `${N2} fx ${TX('yeni planda güvenli fiziksel OAR dozu')}: ≤ ${phys2.toFixed(2)} Gy (${d2.toFixed(2)} Gy/fx)`,
        TX('Not: Omurilik için α/β=2 Gy, beyin sapı 2–2,5 Gy; klinik kılavuzla doğrulayın.')
      ];
    }
  };
}

/* --- 4) BEV (Beam's Eye View) + Dinamik MLC Yaprak Oynatıcı --- */
function bevWin(){
  const plans=S.rt&&S.rt.plans||[];
  if(!plans.length){setStatus(TX('BEV / MLC görünümü için bir RTPLAN yükleyin.'),true);return;}
  const w=mkWin('bevWin','BEV (Işın Gözü) & MLC Yaprak Oynatıcı',780);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('BEV (Işın Gözü) & MLC Yaprak Oynatıcı');
  w.querySelector('.sub').textContent=TX('Seçili alanın izomerkez düzleminde çene açıklığı, MLC yaprakları ve görünür RT yapılarının izdüşümü.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');

  const bestBeamIdx=pl=>{
    if(!pl||!pl.beams||!pl.beams.length)return 0;
    const i1=pl.beams.findIndex(bm=>bm.cps&&bm.cps.length>2&&bm.cps.some(c=>c.mlc&&c.mlc.length));
    if(i1>=0)return i1;
    const i2=pl.beams.findIndex(bm=>bm.cps&&bm.cps.some(c=>c.mlc&&c.mlc.length));
    if(i2>=0)return i2;
    const i3=pl.beams.findIndex(bm=>bm.cps&&bm.cps.length>2);
    return i3>=0?i3:0;
  };
  let pi=0,bi=bestBeamIdx(plans[0]),cpi=0,playing=false,tm=0;
  const stop=()=>{playing=false;if(tm){clearInterval(tm);tm=0;}const pb=b.querySelector('#bevPlay');if(pb)pb.textContent='▶ '+TX('Oynat');};
  w._onclose=stop;

  function drawUI(){
    stop();
    const pl=plans[pi]||plans[0],beam=pl.beams[bi]||pl.beams[0];
    const cps=beam&&beam.cps&&beam.cps.length?beam.cps:[{g:beam?beam.gantry||0:0,c:beam?beam.coll||0:0,x:[-50,50],y:[-50,50],mlc:null}];
    cpi=clamp(cpi,0,cps.length-1);
    b.innerHTML=`
      <div class="cdbar" style="gap:8px">
        <label>Plan <select id="bevP">${plans.map((p,i)=>`<option value="${i}"${i===pi?' selected':''}>${esc(p.label)}</option>`).join('')}</select></label>
        <label>${T_('Alan')} <select id="bevB">${pl.beams.map((bm,i)=>`<option value="${i}"${i===bi?' selected':''}>${esc(bm.name)} (${bm.cps?bm.cps.length:1} CP)</option>`).join('')}</select></label>
        <button class="btn go" id="bevPlay" type="button">▶ ${T_('Oynat')}</button>
        <input id="bevSl" type="range" min="0" max="${Math.max(0,cps.length-1)}" value="${cpi}" style="flex:1;min-width:120px;accent-color:var(--accent)">
        <span id="bevInfo" style="font-family:var(--mono);font-size:12px;color:var(--accent)"></span>
      </div>
      <canvas id="bevCv" width="560" height="560" style="width:min(560px,100%);height:auto;margin:6px auto;border:1px solid var(--line);border-radius:8px;background:#05080a"></canvas>
    `;
    const cv=b.querySelector('#bevCv'),ctx=cv.getContext('2d');
    const drawFrame=()=>{
      const cp=cps[cpi]||cps[0],W=cv.width,H=cv.height,cx=W/2,cy=H/2;
      const fov=260,sc=W/(2*fov); /* ±260 mm izomerkez düzlemi */
      ctx.fillStyle='#05080a';ctx.fillRect(0,0,W,H);
      /* ızgara (50 mm) */
      ctx.strokeStyle='#18222b';ctx.lineWidth=1;
      for(let m=-250;m<=250;m+=50){
        line(ctx,cx+m*sc,0,cx+m*sc,H);line(ctx,0,cy-m*sc,W,cy-m*sc);
      }
      ctx.strokeStyle='#2a3b48';line(ctx,cx,0,cx,H);line(ctx,0,cy,W,cy);

      /* görünür RTSTRUCT konturlarının BEV izdüşümü (gantri G, kolimatör C, izomerkez iso) */
      const gRad=((cp.g||0)*Math.PI)/180,cRad=((cp.c||0)*Math.PI)/180,iso=beam.iso||[0,0,0];
      const sg=Math.sin(gRad),cg=Math.cos(gRad),scC=Math.sin(cRad),ccC=Math.cos(cRad),SAD=1000;
      const proj=p=>{
        const dx=p[0]-iso[0],dy=p[1]-iso[1],dz=p[2]-iso[2];
        /* IEC HFS yaklaşık BEV: kaynak (SAD*sinG, -SAD*cosG, 0) */
        const bx=dx*cg+dy*sg,by=dz,depth=SAD+(dx*sg-dy*cg);
        const mag=depth>200?SAD/depth:1;
        const ux=bx*mag,uy=by*mag;
        const rx=ux*ccC+uy*scC,ry=-ux*scC+uy*ccC;
        return [cx+rx*sc,cy-ry*sc];
      };
      (S.rt&&S.rt.sets||[]).forEach(st=>st.rois.forEach(r=>{
        if(!r.show||!r.contours||!r.contours.length)return;
        ctx.strokeStyle=r.css;ctx.lineWidth=1.2;ctx.globalAlpha=0.75;
        const step=Math.max(1,Math.floor(r.contours.length/30));
        for(let ci=0;ci<r.contours.length;ci+=step){
          const pts=r.contours[ci].pts;if(!pts||pts.length<3)continue;
          ctx.beginPath();
          pts.forEach((p,k)=>{const [x,y]=proj(p);k?ctx.lineTo(x,y):ctx.moveTo(x,y);});
          ctx.closePath();ctx.stroke();
        }
      }));
      ctx.globalAlpha=1;

      /* Çene (Jaw) açıklığı */
      const jx=cp.x||[-100,100],jy=cp.y||[-100,100];
      ctx.strokeStyle='#ffd54a';ctx.lineWidth=2;
      ctx.strokeRect(cx+jx[0]*sc,cy-jy[1]*sc,(jx[1]-jx[0])*sc,(jy[1]-jy[0])*sc);

      /* MLC yaprakları (Bank A sol, Bank B sağ) */
      if(cp.mlc&&cp.mlc.length>=4){
        const nLeaf=cp.mlc.length>>1,bounds=beam.mlcBounds;
        const isY=/MLCY/i.test(beam.mlcType||'');
        ctx.fillStyle='rgba(76,194,176,0.22)';ctx.strokeStyle='#4cc2b0';ctx.lineWidth=1;
        for(let i=0;i<nLeaf;i++){
          const a=cp.mlc[i],bv=cp.mlc[nLeaf+i];
          const y0=bounds&&bounds.length>i+1?bounds[i]:(-nLeaf*2.5+i*5);
          const y1=bounds&&bounds.length>i+1?bounds[i+1]:(y0+5);
          if(!isY){
            /* sol yaprak [-fov, a], sağ yaprak [bv, fov] */
            const py=cy-y1*sc,ph=Math.max(1,(y1-y0)*sc);
            ctx.fillRect(cx-fov*sc,py,(a+fov)*sc,ph);ctx.strokeRect(cx-fov*sc,py,(a+fov)*sc,ph);
            ctx.fillRect(cx+bv*sc,py,(fov-bv)*sc,ph);ctx.strokeRect(cx+bv*sc,py,(fov-bv)*sc,ph);
          }else{
            const px=cx+y0*sc,pw=Math.max(1,(y1-y0)*sc);
            ctx.fillRect(px,cy-a*sc,pw,(fov+a)*sc);ctx.strokeRect(px,cy-a*sc,pw,(fov+a)*sc);ctx.fillRect(px,cy-fov*sc,pw,(fov-bv)*sc);ctx.strokeRect(px,cy-fov*sc,pw,(fov-bv)*sc);
          }
        }
      }
      /* izomerkez artısı */
      ctx.strokeStyle='#ff6b6b';ctx.lineWidth=1.5;line(ctx,cx-8,cy,cx+8,cy);line(ctx,cx,cy-8,cx,cy+8);
      b.querySelector('#bevInfo').textContent=`CP ${cpi+1}/${cps.length} · G ${fmt(cp.g||0)}° · C ${fmt(cp.c||0)}°${cp.mlc?' · MLC '+(cp.mlc.length>>1)+' çift':''}`;
      b.querySelector('#bevSl').value=cpi;
    };
    drawFrame();
    b.querySelector('#bevP').onchange=e=>{pi=+e.target.value;bi=bestBeamIdx(plans[pi]);cpi=0;drawUI();};
    b.querySelector('#bevB').onchange=e=>{bi=+e.target.value;cpi=0;drawUI();};
    b.querySelector('#bevSl').oninput=e=>{cpi=+e.target.value;drawFrame();};
    b.querySelector('#bevPlay').onclick=()=>{
      if(playing){stop();return;}
      playing=true;b.querySelector('#bevPlay').textContent='⏸ '+TX('Durdur');
      tm=setInterval(()=>{cpi=(cpi+1)%cps.length;drawFrame();},120);
    };
  }
  w._redraw=drawUI;drawUI();w.hidden=false;
}
