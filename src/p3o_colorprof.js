/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.10.5: Evrensel Renk ve Kontrast Profili Stüdyosu (BT, CBCT, MR, PET + manuel düzenleyici) ===== */
const CPROF_KEY='dicomProfV1';
let USER_PROFS=[];

function hexToRgb(h){
  const m=/^#?([0-9a-f]{6})$/i.exec(String(h||'').trim());
  if(!m)return [128,128,128];
  const v=parseInt(m[1],16);
  return [(v>>16)&255,(v>>8)&255,v&255];
}
function rgbToHex(c){
  return '#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
}
function valToPct(vol,v){
  const h=vol.hist;if(!h||!h.length)return 50;
  let tot=0,acc=0;const idx=Math.round((v-vol.icpt)/vol.slope)-vol.min;
  for(let i=0;i<h.length;i++){tot+=h[i];if(i<=idx)acc+=h[i];}
  return tot?clamp(+(acc/tot*100).toFixed(2),0,100):50;
}
function loadUserProfiles(){
  try{
    const raw=localStorage.getItem(CPROF_KEY);
    const arr=raw?JSON.parse(raw):[];
    USER_PROFS=Array.isArray(arr)?arr.filter(p=>p&&p.id&&p.name):[];
  }catch(_){USER_PROFS=[];}
  USER_PROFS.forEach(p=>{
    if(Array.isArray(p.stops)&&p.stops.length>=2)registerCustomCmap('ucm:'+p.id,p.stops);
  });
  if(typeof populateCmapSelects==='function')populateCmapSelects(USER_PROFS);
  if(typeof populatePresetSelect==='function')populatePresetSelect(USER_PROFS);
}
function saveUserProfiles(){
  try{localStorage.setItem(CPROF_KEY,JSON.stringify(USER_PROFS));}catch(_){}
  if(typeof populateCmapSelects==='function')populateCmapSelects(USER_PROFS);
  if(typeof populatePresetSelect==='function')populatePresetSelect(USER_PROFS);
}
function getUserProfile(id){return USER_PROFS.find(p=>p.id===id)||null;}
function applyUserProfile(id){
  const p=getUserProfile(id);if(!p||!S.cur)return;
  const vol=S.cur.vol;
  if(p.cmap&&CMAPS[p.cmap])S.cmap=p.cmap;
  else if(p.stops&&p.stops.length>=2&&CMAPS['ucm:'+p.id])S.cmap='ucm:'+p.id;
  if(p.curve)S.curve=p.curve;
  if(typeof p.gamma==='number'&&p.gamma>0)S.gamma=p.gamma;
  if(typeof p.sharp==='number')S.sharp=clamp(p.sharp,0,1);
  if(typeof p.invert==='boolean')S.invert=p.invert;
  if(p.wlMode==='fixed'&&p.ww>0)setWL(p.ww,p.wl,false);
  else if(p.wlMode==='pct'){const lo=pct(vol,p.pLo??1),hi=pct(vol,p.pHi??99);setWL(hi-lo||1,(hi+lo)/2,false);}
  $('#cmap').value=CMAPS[S.cmap]?S.cmap:'gray';
  $('#gamR').value=S.gamma;$('#gamO').textContent=S.gamma.toFixed(2).replace('.',',');
  if($('#curveSel'))$('#curveSel').value=S.curve;
  if($('#sharpR')){$('#sharpR').value=Math.round(S.sharp*100);$('#sharpO').textContent='%'+Math.round(S.sharp*100);}
  $('#inv').checked=S.invert;
  $('#preset').value='uprof:'+p.id;
  requestRender();
  setStatus(`${TX('Profil uygulandı')}: ${p.name}`);
}

const CPST={target:'main',tab:'CT',stops:[[0,[0,0,0]],[.5,[200,80,40]],[1,[255,250,210]]]};

function drawGradCanvas(cv,cmapId,curve,gamma,invert){
  const ctx=cv.getContext('2d'),w=cv.width,h=cv.height;
  const img=ctx.createImageData(w,h),px=new Uint32Array(img.data.buffer),cm=getCmap(cmapId);
  for(let x=0;x<w;x++){
    let t=x/(w-1);
    if(curve||gamma!==1)t=applyCurve(t,curve||'linear',gamma||1);
    let g=Math.round(t*255);if(invert)g=255-g;
    const col=cm[g];
    for(let y=0;y<h;y++)px[y*w+x]=col;
  }
  ctx.putImageData(img,0,0);
}
function curveSvgPath(curve,gamma,invert){
  const pts=[];
  for(let i=0;i<=40;i++){
    const x=i/40;let y=applyCurve(x,curve||'linear',gamma||1);
    if(invert)y=1-y;
    pts.push(`${(6+x*116).toFixed(1)},${(60-y*54).toFixed(1)}`);
  }
  return pts.join(' ');
}

function closeColorProf(){
  const w=document.getElementById('cprofWin');
  if(w)w.hidden=true;
  document.body.classList.remove('cpOpen');
  if($('#cprofTopBtn'))$('#cprofTopBtn').setAttribute('aria-pressed','false');
}
function refreshColorProf(){
  const w=document.getElementById('cprofWin');
  if(w&&!w.hidden)colorProfWin(true);
}

function colorProfWin(forceOpen){
  let w=document.getElementById('cprofWin');
  if(!forceOpen&&w&&!w.hidden){closeColorProf();return;}
  const s=typeof curSeries==='function'?curSeries():S.cur;
  if(!s||!s.vol){setStatus(TX('Önce bir görüntü yükleyin.'),true);return;}
  const vol=s.vol;
  const hasOv=!!(S.ov&&S.mode==='mpr');
  if(!hasOv)CPST.target='main';
  CPST.tab=modKind(vol,s);

  const curId=CPST.target==='ov'?S.ovCmap:S.cmap;
  if(CMAP_STOPS[curId])CPST.stops=CMAP_STOPS[curId].map(([p,c])=>[p,c.slice()]);
  else CPST.stops=[[0,[0,0,0]],[.5,[128,128,128]],[1,[255,255,255]]];

  /* mobilde başka alt çekmecelerle çakışmasın; masaüstünde yan panelle çakışmasın */
  if($('#adv')&&$('#adv').classList.contains('open')){$('#adv').classList.remove('open');if($('#advBtn'))$('#advBtn').setAttribute('aria-expanded','false');}
  if($('#moreMenu')&&!$('#moreMenu').hidden){$('#moreMenu').hidden=true;if($('#moreBtn'))$('#moreBtn').setAttribute('aria-expanded','false');}
  if(document.body.classList.contains('sideOpen')){document.body.classList.remove('sideOpen');if($('#mkBtn'))$('#mkBtn').setAttribute('aria-expanded','false');}

  if(!w){
    w=document.createElement('aside');w.id='cprofWin';w.className='cp-drawer';w.setAttribute('role','dialog');w.setAttribute('aria-label','Renk ve kontrast profili');w.hidden=true;
    w.innerHTML='<div class="cp-hd"><h2 id="cpTitle"></h2><span class="cdmod" id="cpModTag"></span><button class="btn sideX" id="cpX" type="button" aria-label="Kapat">×</button></div><div class="cp-bd"></div><div class="cp-ft"><span id="cpHint"></span><button class="btn go" id="cpClose" type="button"></button></div>';
    document.body.appendChild(w);
    w.querySelector('#cpX').onclick=closeColorProf;
    w.querySelector('#cpClose').onclick=closeColorProf;
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!w.hidden)closeColorProf();});
  }
  const T_=t=>esc(TX(t));
  w.querySelector('#cpTitle').textContent=TX('Renk ve kontrast profili');
  w.querySelector('#cpModTag').textContent=CPST.tab;
  w.querySelector('#cpHint').textContent=TX('Görüntü canlı güncellenir');
  w.querySelector('#cpClose').textContent=TX('Kapat');

  const b=w.querySelector('.cp-bd');
  const modPreMap={
    CT:[['lung','Akciğer'],['medi','Mediasten'],['soft','Yumuşak doku'],['hn','Baş-Boyun'],['abd','Abdomen'],['liver','Karaciğer'],['bone','Kemik'],['brain','Beyin'],['stroke','İnme'],['angio','Anjiyo'],['dicom','Dosyadaki']],
    CBCT:[['cbct_pelvis','CBCT Pelvis'],['cbct_soft','CBCT Yumuşak doku'],['cbct_hn','CBCT Baş-Boyun'],['cbct_lung','CBCT Akciğer'],['cbct_bone','CBCT Kemik'],['cbct_hi','CBCT Yüksek kontrast'],['dicom','Dosyadaki']],
    MR:[['mr_std','MR Standart'],['mr_t1','MR T1 / Beyin (Sigmoid)'],['mr_t2','MR T2 / Ödem (Sigmoid)'],['mr_flair','MR FLAIR Net'],['mr_dwi','MR DWI / Difüzyon'],['mr_pelvis','MR Pelvis (Sigmoid)'],['p01_999','Kontrastı artır'],['dicom','Dosyadaki']],
    PET:[['pet_s6','PET SUV 0–6'],['pet_s10','PET SUV 0–10'],['pet_s15','PET SUV 0–15'],['pet_s4','PET SUV 0–4'],['pet_s8','PET Beyin SUV 0–8'],['pet','PET %0–%99,5'],['full','Tam aralık']]
  };

  function renderModal(){
    const isOv=CPST.target==='ov'&&!!S.ov&&S.mode==='mpr';
    const actCm=isOv?S.ovCmap:S.cmap;
    const actCrv=isOv?'linear':(S.curve||'linear');
    const actGam=isOv?1:S.gamma;
    const actInv=isOv?false:S.invert;
    const range=Math.max(1e-6,vol.hmax-vol.hmin),stp=range>500?1:+(range/500).toPrecision(3);

    const swatchHtml=(id,label,delId)=>{
      const on=actCm===id?' on':'';
      const del=delId?`<button class="cp-del" type="button" data-delp="${esc(delId)}" title="${T_('Sil')}">×</button>`:'';
      return `<div class="cp-sw${on}" role="button" tabindex="0" data-cm="${esc(id)}"><canvas width="140" height="14" data-sw="${esc(id)}"></canvas><span>${esc(label)}</span>${del}</div>`;
    };

    const groupsHtml=CMAP_GROUPS.map(([gn,items])=>`
      <div class="cp-sec"><h3>${T_(gn)}</h3><div class="cp-grid">${items.map(([id,lb])=>swatchHtml(id,TX(lb))).join('')}</div></div>
    `).join('');

    const savedHtml=`<div class="cp-sec"><h3>${T_('Kayıtlı profillerim')} (${USER_PROFS.length})</h3>${
      USER_PROFS.length
        ? `<div class="cp-grid">${USER_PROFS.map(p=>swatchHtml(p.stops&&p.stops.length>=2?'ucm:'+p.id:(p.cmap||'gray'),p.name+(p.curve&&p.curve!=='linear'?' · '+p.curve:''),p.id)).join('')}</div>`
        : `<p class="menuhint" style="margin:2px 0">${T_('Henüz kayıtlı özel profil yok. Aşağıdan renk duraklarını ve kontrastı ayarlayıp kaydedebilirsiniz.')}</p>`
    }</div>`;

    const ctrlHtml=isOv?`
      <div class="cp-ctrl">
        <label>${T_('Alt')} <input id="cpOvLo" type="number" step="any" value="${fmt(S.ovLo)}"></label>
        <label>${T_('Üst')} <input id="cpOvHi" type="number" step="any" value="${fmt(S.ovHi)}"></label>
        <label>${T_('Saydamlık')} <input id="cpOvA" type="range" min="0" max="100" value="${Math.round(S.ovA*100)}"><output id="cpOvAO">%${Math.round(S.ovA*100)}</output></label>
        <button class="btn" id="cpOvAuto" type="button">${T_('Otomatik aralık')}</button>
      </div>
    `:`
      <div class="cp-ctrl">
        <label>${T_('Genişlik')} <input id="cpWwR" type="range" min="${stp}" max="${range*1.5}" step="${stp}" value="${S.ww}"><input id="cpWwN" type="number" step="${stp}" value="${fmt(S.ww)}"></label>
        <label>${T_('Merkez')} <input id="cpWlR" type="range" min="${vol.hmin-range*.25}" max="${vol.hmax+range*.25}" step="${stp}" value="${S.wl}"><input id="cpWlN" type="number" step="${stp}" value="${fmt(S.wl)}"></label>
        <label>${T_('Eğri')} <select id="cpCrv">${CURVE_LIST.map(([v,t])=>`<option value="${v}"${v===actCrv?' selected':''}>${T_(t)}</option>`).join('')}</select></label>
        <label>${T_('Gama')} <input id="cpGamR" type="range" min="0.3" max="3" step="0.05" value="${S.gamma}"><output id="cpGamO">${S.gamma.toFixed(2).replace('.',',')}</output></label>
        <label>${T_('Netlik')} <input id="cpShR" type="range" min="0" max="100" step="5" value="${Math.round((S.sharp||0)*100)}"><output id="cpShO">%${Math.round((S.sharp||0)*100)}</output></label>
        <label class="chk"><input id="cpInv" type="checkbox"${S.invert?' checked':''}> ${T_('Ters çevir')}</label>
        <button class="btn" id="cpReset" type="button">${T_('Sıfırla')}</button>
      </div>
    `;

    const preTabs=['CT','CBCT','MR','PET'];
    const preSec=isOv?'':`
      <div class="cp-sec">
        <h3>${T_('Modaliteye göre hazır kontrast profilleri (BT · CBCT · MR · PET)')}</h3>
        <div class="cp-tabs">${preTabs.map(m=>`<button class="btn${CPST.tab===m?' on':''}" type="button" data-mtab="${m}">${m==='CT'?T_('BT'):m}</button>`).join('')}</div>
        <div class="cp-pre">${(modPreMap[CPST.tab]||modPreMap.CT).map(([k,lb])=>`<button class="btn" type="button" data-mpre="${k}">${T_(lb)}</button>`).join('')}</div>
      </div>
    `;

    const stopsHtml=CPST.stops.map(([pos,rgb],idx)=>`
      <div class="cp-stop" data-si="${idx}">
        <input type="color" value="${rgbToHex(rgb)}" data-scol="${idx}" aria-label="${T_('Renk')} ${idx+1}">
        <input type="range" min="0" max="100" step="1" value="${Math.round(pos*100)}" data-srng="${idx}">
        <input type="number" min="0" max="100" step="1" value="${Math.round(pos*100)}" data-snum="${idx}"><span>%</span>
        ${CPST.stops.length>2?`<button class="btn" type="button" data-sdel="${idx}" style="padding:2px 8px">×</button>`:''}
      </div>
    `).join('');

    b.innerHTML=`
      <div class="cp-tabs">
        <button class="btn${!isOv?' on':''}" type="button" data-tgt="main">${T_('Ana görüntü')} (${esc(CPST.tab)})</button>
        <button class="btn${isOv?' on':''}" type="button" data-tgt="ov"${hasOv?'':' disabled'}>${T_('Füzyon kaplaması')}${hasOv?' ('+esc(S.ov.series.mod||'')+')':''}</button>
      </div>
      <div class="cp-top">
        <div class="cp-barwrap">
          <canvas class="cp-grad" id="cpLiveGrad" width="256" height="32"></canvas>
          <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--mute)">
            <span id="cpMinLbl">${isOv?fmt(S.ovLo):fmt(S.wl-S.ww/2)}</span>
            <span id="cpMidLbl">${esc(actCm)} · ${T_(CURVE_LIST.find(x=>x[0]===actCrv)?.[1]||'Doğrusal')}</span>
            <span id="cpMaxLbl">${isOv?fmt(S.ovHi):fmt(S.wl+S.ww/2)}</span>
          </div>
        </div>
        <svg class="cp-curve" id="cpCurveSvg" viewBox="0 0 128 66" aria-hidden="true">
          <line x1="6" y1="60" x2="122" y2="6" stroke="#2a3540" stroke-dasharray="3 3" stroke-width="1"/>
          <polyline id="cpCurveLn" fill="none" stroke="#4cc2b0" stroke-width="2" points="${curveSvgPath(actCrv,actGam,actInv)}"/>
        </svg>
      </div>
      <div class="cp-sec" style="border-top:0;padding-top:0;margin-top:0"><h3>${T_('Manuel kontrast, eğri ve netlik ayarı')}</h3>${ctrlHtml}</div>
      ${preSec}
      ${groupsHtml}
      ${savedHtml}
      <div class="cp-sec">
        <h3>${T_('Manuel renk paleti oluşturucu (canlı önizleme)')}</h3>
        <div class="cdbar" style="margin-bottom:6px">
          <button class="btn" id="cpAddStop" type="button">+ ${T_('Durak ekle')}</button>
          <button class="btn" id="cpCopyCur" type="button">${T_('Mevcut paleti al')}</button>
          <button class="btn" id="cpFlipStops" type="button">${T_('Paleti ters çevir')}</button>
        </div>
        <div class="cp-stops" id="cpStops">${stopsHtml}</div>
        <div class="cdbar" style="margin-top:8px">
          <input id="cpName" type="text" placeholder="${T_('Profil adı (ör. Benim PET / Net CBCT)')}" style="flex:1;min-width:170px">
          <label class="chk"><input id="cpSaveWL" type="checkbox" checked> ${T_('Kontrast, eğri ve netliği de kaydet')}</label>
          <button class="btn go" id="cpSaveBtn" type="button">${T_('Profili kaydet')}</button>
        </div>
      </div>
    `;

    const refreshPreview=()=>{
      const ovNow=CPST.target==='ov'&&!!S.ov&&S.mode==='mpr';
      const cid=ovNow?S.ovCmap:S.cmap,crv=ovNow?'linear':(S.curve||'linear'),gm=ovNow?1:S.gamma,iv=ovNow?false:S.invert;
      const gcv=b.querySelector('#cpLiveGrad');if(gcv)drawGradCanvas(gcv,cid,crv,gm,iv);
      const ln=b.querySelector('#cpCurveLn');if(ln)ln.setAttribute('points',curveSvgPath(crv,gm,iv));
      const mn=b.querySelector('#cpMinLbl'),md=b.querySelector('#cpMidLbl'),mx=b.querySelector('#cpMaxLbl');
      if(mn)mn.textContent=ovNow?fmt(S.ovLo):fmt(S.wl-S.ww/2);
      if(mx)mx.textContent=ovNow?fmt(S.ovHi):fmt(S.wl+S.ww/2);
      if(md)md.textContent=`${cid} · ${TX(CURVE_LIST.find(x=>x[0]===crv)?.[1]||'Doğrusal')}`;
    };

    refreshPreview();
    b.querySelectorAll('canvas[data-sw]').forEach(cv=>drawGradCanvas(cv,cv.dataset.sw,'linear',1,false));

    /* hedef ve modalite sekmeleri */
    b.querySelectorAll('[data-tgt]').forEach(bt=>bt.onclick=()=>{CPST.target=bt.dataset.tgt;renderModal();});
    b.querySelectorAll('[data-mtab]').forEach(bt=>bt.onclick=()=>{CPST.tab=bt.dataset.mtab;renderModal();});
    b.querySelectorAll('[data-mpre]').forEach(bt=>bt.onclick=()=>{
      const k=bt.dataset.mpre;$('#preset').value=k;applyPreset(k);renderModal();
    });

    /* palet seçimi */
    b.querySelectorAll('.cp-sw').forEach(el=>{
      const pick=()=>{
        const id=el.dataset.cm;
        if(isOv){S.ovCmap=id;if([...$('#ovCmap').options].some(o=>o.value===id))$('#ovCmap').value=id;requestRender();}
        else{
          const up=id.startsWith('ucm:')?getUserProfile(id.slice(4)):null;
          if(up&&up.saveWL){applyUserProfile(up.id);}
          else{S.cmap=id;if([...$('#cmap').options].some(o=>o.value===id))$('#cmap').value=id;requestRender();}
        }
        if(CMAP_STOPS[id])CPST.stops=CMAP_STOPS[id].map(([p,c])=>[p,c.slice()]);
        renderModal();
      };
      el.onclick=e=>{if(e.target.closest('[data-delp]'))return;pick();};
      el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick();}};
    });
    b.querySelectorAll('[data-delp]').forEach(bt=>bt.onclick=e=>{
      e.stopPropagation();
      const id=bt.dataset.delp;
      USER_PROFS=USER_PROFS.filter(p=>p.id!==id);
      removeCustomCmap('ucm:'+id);
      if(S.cmap==='ucm:'+id){S.cmap='gray';$('#cmap').value='gray';}
      if(S.ovCmap==='ucm:'+id){S.ovCmap='fire';$('#ovCmap').value='fire';}
      saveUserProfiles();requestRender();renderModal();
    });

    /* manuel ince ayarlar */
    if(isOv){
      b.querySelector('#cpOvLo').onchange=e=>{S.ovLo=+e.target.value;updateOvUI();requestRender();refreshPreview();};
      b.querySelector('#cpOvHi').onchange=e=>{S.ovHi=+e.target.value;updateOvUI();requestRender();refreshPreview();};
      b.querySelector('#cpOvA').oninput=e=>{S.ovA=+e.target.value/100;b.querySelector('#cpOvAO').textContent='%'+e.target.value;$('#ovA').value=e.target.value;requestRender();};
      b.querySelector('#cpOvAuto').onclick=()=>{ovAuto();renderModal();};
    }else{
      const syncWL=(ww,wl)=>{setWL(ww,wl);b.querySelector('#cpWwR').value=S.ww;b.querySelector('#cpWwN').value=fmt(S.ww);b.querySelector('#cpWlR').value=S.wl;b.querySelector('#cpWlN').value=fmt(S.wl);refreshPreview();};
      b.querySelector('#cpWwR').oninput=e=>syncWL(+e.target.value,S.wl);
      b.querySelector('#cpWwN').onchange=e=>syncWL(+e.target.value||1,S.wl);
      b.querySelector('#cpWlR').oninput=e=>syncWL(S.ww,+e.target.value);
      b.querySelector('#cpWlN').onchange=e=>syncWL(S.ww,+e.target.value||0);
      b.querySelector('#cpCrv').onchange=e=>{S.curve=e.target.value;if($('#curveSel'))$('#curveSel').value=S.curve;requestRender();refreshPreview();};
      b.querySelector('#cpGamR').oninput=e=>{S.gamma=+e.target.value;const tx=S.gamma.toFixed(2).replace('.',',');b.querySelector('#cpGamO').textContent=tx;$('#gamR').value=S.gamma;$('#gamO').textContent=tx;requestRender();refreshPreview();};
      b.querySelector('#cpShR').oninput=e=>{S.sharp=+e.target.value/100;b.querySelector('#cpShO').textContent='%'+e.target.value;if($('#sharpR')){$('#sharpR').value=e.target.value;$('#sharpO').textContent='%'+e.target.value;}requestRender();};
      b.querySelector('#cpInv').onchange=e=>{S.invert=e.target.checked;$('#inv').checked=S.invert;requestRender();refreshPreview();};
      b.querySelector('#cpReset').onclick=()=>{
        S.gamma=1;S.curve='linear';S.sharp=0;S.invert=false;S.cmap=isPET(vol.mod)?'igray':'gray';
        const pre=defaultPreset(vol,s);$('#preset').value=pre;applyPreset(pre);
        $('#cmap').value=S.cmap;$('#gamR').value=1;$('#gamO').textContent='1,00';$('#inv').checked=false;
        if($('#curveSel'))$('#curveSel').value='linear';
        if($('#sharpR')){$('#sharpR').value=0;$('#sharpO').textContent='%0';}
        requestRender();renderModal();
      };
    }

    /* canlı özel palet düzenleyici */
    const applyLiveStops=()=>{
      const sorted=CPST.stops.map(([p,c])=>[clamp(p,0,1),c.slice()]).sort((a,b)=>a[0]-b[0]);
      registerCustomCmap('__live',sorted);
      S.cmapRev=(S.cmapRev||0)+1;
      if(isOv)S.ovCmap='__live';else S.cmap='__live';
      requestRender();refreshPreview();
    };
    b.querySelectorAll('[data-scol]').forEach(inp=>inp.oninput=e=>{
      CPST.stops[+inp.dataset.scol][1]=hexToRgb(e.target.value);applyLiveStops();
    });
    b.querySelectorAll('[data-srng]').forEach(inp=>inp.oninput=e=>{
      const idx=+inp.dataset.srng;CPST.stops[idx][0]=+e.target.value/100;
      const num=b.querySelector(`[data-snum="${idx}"]`);if(num)num.value=e.target.value;
      applyLiveStops();
    });
    b.querySelectorAll('[data-snum]').forEach(inp=>inp.onchange=e=>{
      const idx=+inp.dataset.snum,v=clamp(+e.target.value||0,0,100);CPST.stops[idx][0]=v/100;
      const rng=b.querySelector(`[data-srng="${idx}"]`);if(rng)rng.value=v;
      applyLiveStops();
    });
    b.querySelectorAll('[data-sdel]').forEach(bt=>bt.onclick=()=>{
      if(CPST.stops.length<=2)return;
      CPST.stops.splice(+bt.dataset.sdel,1);applyLiveStops();renderModal();
    });
    b.querySelector('#cpAddStop').onclick=()=>{
      if(CPST.stops.length>=8){setStatus(TX('En fazla 8 renk durağı eklenebilir.'),true);return;}
      const sorted=CPST.stops.slice().sort((a,b)=>a[0]-b[0]);
      let bi=0,bg=-1;for(let i=0;i<sorted.length-1;i++){const d=sorted[i+1][0]-sorted[i][0];if(d>bg){bg=d;bi=i;}}
      const p=(sorted[bi][0]+sorted[bi+1][0])/2;
      const c=sorted[bi][1].map((v,j)=>Math.round((v+sorted[bi+1][1][j])/2));
      CPST.stops.push([p,c]);CPST.stops.sort((a,b)=>a[0]-b[0]);
      applyLiveStops();renderModal();
    };
    b.querySelector('#cpCopyCur').onclick=()=>{
      const src=CMAP_STOPS[actCm]||CMAP_STOPS.gray;
      CPST.stops=src.map(([p,c])=>[p,c.slice()]);renderModal();
    };
    b.querySelector('#cpFlipStops').onclick=()=>{
      CPST.stops=CPST.stops.map(([p,c])=>[+(1-p).toFixed(3),c.slice()]).sort((a,b)=>a[0]-b[0]);
      applyLiveStops();renderModal();
    };
    b.querySelector('#cpSaveBtn').onclick=()=>{
      const nm=(b.querySelector('#cpName').value||'').trim()||`${TX('Özel')} ${USER_PROFS.length+1}`;
      const saveWL=!!b.querySelector('#cpSaveWL').checked;
      const id='p'+Date.now().toString(36);
      const stops=CPST.stops.map(([p,c])=>[clamp(+p.toFixed(3),0,1),c.slice()]).sort((a,b)=>a[0]-b[0]);
      const prof={id,name:nm,stops,cmap:'ucm:'+id,saveWL};
      if(saveWL&&!isOv){
        prof.curve=S.curve||'linear';prof.gamma=S.gamma;prof.sharp=S.sharp||0;prof.invert=S.invert;
        if(CPST.tab==='CT'||CPST.tab==='CBCT'||(CPST.tab==='PET'&&(vol.suv||/suv/i.test(vol.units||'')))){
          prof.wlMode='fixed';prof.ww=S.ww;prof.wl=S.wl;
        }else{
          prof.wlMode='pct';prof.pLo=valToPct(vol,S.wl-S.ww/2);prof.pHi=valToPct(vol,S.wl+S.ww/2);
          if(prof.pHi<=prof.pLo){prof.pLo=1;prof.pHi=99;}
        }
      }
      registerCustomCmap('ucm:'+id,stops);
      USER_PROFS.push(prof);
      saveUserProfiles();
      if(isOv){S.ovCmap='ucm:'+id;$('#ovCmap').value='ucm:'+id;}
      else{S.cmap='ucm:'+id;$('#cmap').value='ucm:'+id;if(saveWL)$('#preset').value='uprof:'+id;}
      requestRender();
      setStatus(`${TX('Profil kaydedildi')}: ${nm}`);
      renderModal();
    };
  }

  w._redraw=renderModal;
  renderModal();
  w.hidden=false;
  document.body.classList.add('cpOpen');
  if($('#cprofTopBtn'))$('#cprofTopBtn').setAttribute('aria-pressed','true');
  requestRender();
}
function updateTopCprofIco(){
  const el=$('#cpTopIco');if(!el||typeof S==='undefined')return;
  const st=CMAP_STOPS[S.cmap]||CMAP_STOPS.gray;
  const grad=st.map(([p,c])=>`rgb(${c[0]},${c[1]},${c[2]}) ${Math.round(p*100)}%`).join(',');
  el.style.background=`linear-gradient(90deg,${grad})`;
}
loadUserProfiles();
updateTopCprofIco();
