/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.14 Modül A (p3za_ui14.js): Görüntü Üstü Hızlı Plan Değiştirici HUD, Ctrl+K Komut Paleti,
   Seriler Modalite Filtre Çipleri + Arama, Açık Sunum Teması Geçişi & Küçültülmüş Pencere Tepsisi ===== */

/* ---Yardımcı: Türkçe aksan duyarsız arama normalleştirici --- */
function foldTr(s){
  return String(s||'').toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ö/g,'o').replace(/ç/g,'c');
}

/* =========================================================================
   4.1) GÖRÜNTÜ ÜSTÜ HIZLI PLAN DEĞİŞTİRİCİ ROZETİ (#planHud)
   ========================================================================= */
function ensurePlanHud(){
  let hud=document.getElementById('planHud');
  if(hud)return hud;
  hud=document.createElement('div');
  hud.id='planHud';hud.className='planhud';hud.hidden=true;
  hud.innerHTML=`<button type="button" class="btn ph-b" id="phPrev" title="Önceki plan dozu">◀</button><select id="phSel" aria-label="Aktif RT plan dozu"></select><button type="button" class="btn ph-b" id="phNext" title="Sonraki plan dozu">▶</button><button type="button" class="btn ph-b" id="phEye" title="Doz kaplamasını göster / gizle">👁</button>`;
  ['pointerdown','pointermove','pointerup','click','dblclick','wheel'].forEach(ev=>{
    hud.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
  });
  const switchTo=si=>{
    if(!(si>=0)||!S.series[si])return;
    S._lastHudDoseSi=si;
    const ds=$('#rtDoseSel');
    if(ds){ds.value=String(si);if(typeof renderRT==='function')renderRT();const ovBtn=$('#rtDoseOv');if(ovBtn)ovBtn.click();}
    else if(typeof showDoseOnBase==='function')showDoseOnBase(S.series[si]);
    syncPlanHud();
  };
  hud.querySelector('#phSel').onchange=e=>switchTo(+e.target.value);
  hud.querySelector('#phPrev').onclick=()=>{
    const doses=hudDoseList();if(doses.length<2)return;
    const cur=currentHudDoseIdx(doses);
    switchTo(doses[(cur-1+doses.length)%doses.length].si);
  };
  hud.querySelector('#phNext').onclick=()=>{
    const doses=hudDoseList();if(doses.length<2)return;
    const cur=currentHudDoseIdx(doses);
    switchTo(doses[(cur+1)%doses.length].si);
  };
  hud.querySelector('#phEye').onclick=()=>{
    const doses=hudDoseList();if(!doses.length)return;
    const ovOn=!!(S.ov&&S.ov.series&&S.ov.series.mod==='RTDOSE');
    if(ovOn){
      S._lastHudDoseSi=S.series.indexOf(S.ov.series);
      setOverlay(null);
    }else{
      const selVal=+hud.querySelector('#phSel').value;
      const target=Number.isFinite(selVal)&&S.series[selVal]&&S.series[selVal].mod==='RTDOSE'?selVal:(S._lastHudDoseSi>=0&&S.series[S._lastHudDoseSi]?S._lastHudDoseSi:doses[0].si);
      switchTo(target);
    }
  };
  return hud;
}
function hudDoseList(){
  const out=[];
  const plans=(S.rt&&S.rt.plans)||[];
  S.series.forEach((s,si)=>{
    if(s.mod!=='RTDOSE')return;
    const pl=(s.refPlan&&plans.find(p=>p.sop===s.refPlan))||(s.forUid&&plans.find(p=>!p.isVerif&&p.forUid===s.forUid))||null;
    const nm=(pl&&(pl.label||pl.name))||s.desc||('RTDOSE '+(out.length+1));
    const rx=pl&&pl.rx>0?` · ${fmt(pl.rx)} Gy`:(s.vol&&s.vol.hmax>0?` · max ${fmt(s.vol.hmax)} Gy`:'');
    out.push({s,si,pl,label:nm+rx});
  });
  return out;
}
function currentHudDoseIdx(doses){
  if(S.ov&&S.ov.series&&S.ov.series.mod==='RTDOSE'){
    const k=doses.findIndex(d=>d.s===S.ov.series);
    if(k>=0)return k;
  }
  const ds=$('#rtDoseSel'),sv=ds&&ds.value!==''?+ds.value:-1;
  const k2=doses.findIndex(d=>d.si===sv);
  return k2>=0?k2:0;
}
function syncPlanHud(){
  const hud=ensurePlanHud();
  const host=document.getElementById('cw-'+(S.main||'ax'))||document.getElementById('cw-ax');
  if(host&&hud.parentElement!==host)host.appendChild(hud);
  const doses=hudDoseList();
  if(S.mode!=='mpr'||!S.cur||!doses.length||(S.cur.mod==='RTDOSE'&&S.series.length===1)){
    hud.hidden=true;return;
  }
  hud.hidden=false;
  const sel=hud.querySelector('#phSel');
  sel.innerHTML='';
  doses.forEach((d,i)=>sel.add(new Option(`${i+1}/${doses.length} · ${d.label}`,String(d.si))));
  const idx=currentHudDoseIdx(doses);
  sel.value=String(doses[idx].si);
  const multi=doses.length>1;
  hud.querySelector('#phPrev').hidden=!multi;
  hud.querySelector('#phNext').hidden=!multi;
  const ovOn=!!(S.ov&&S.ov.series&&S.ov.series.mod==='RTDOSE');
  const eye=hud.querySelector('#phEye');
  eye.classList.toggle('on',ovOn);
  eye.setAttribute('aria-pressed',String(ovOn));
  eye.title=TX(ovOn?'Doz kaplamasını gizle':'Doz kaplamasını göster');
}

/* =========================================================================
   4.2) CTRL+K / ⌘K HIZLI ARAÇ, PENCERE VE SERİ ARAMA PALETİ (#cmdPal)
   ========================================================================= */
const CMD_KW={
  cmdpal:'search command palette hizli arama',
  themetog:'light dark theme aydinlik acik koyu sunum tema',
  cprof:'lut colormap palette contrast window profile renk kontrast',
  hp:'hanging protocol layout ekran duzeni',
  mip:'3d mip rotating maximum intensity',
  view3d:'3d volume rendering dvr surface hacim',
  dirreg:'deformable registration reg dvf hizalama fuzyon',
  srpdf:'structured report encapsulated pdf sr rapor',
  gsps:'grayscale softcopy presentation state pr',
  wave:'ecg ekg edf eeg waveform dalga kalp',
  video:'mp4 h264 hevc mpeg2 video cine endoscopy',
  mesh:'stl obj 3d mesh surface yuzey',
  oct:'optical coherence tomography retina fundus opt op',
  ko:'key object selection bookmark yer imi',
  tagedit:'dicom tag editor metadata ctrl+shift+t etiket duzenle',
  pixgrid:'pixel value grid piksel deger izgarasi',
  gpuaccel:'webgl2 gpu shader acceleration hizlandirma',
  lmreg:'landmark registration kabsch svd 3d',
  sub:'subtraction difference cikarma',
  tpsharm:'eclipse monaco varian elekta tps harmonizer hazirla',
  plancmp:'plan a b side by side dose comparison kiyaslama',
  bev:'beams eye view mlc leaf player isin gozu yaprak',
  dsum:'dose summation eqd2 rigid registration doz toplama',
  ct4d:'4d-ct respiratory phase mip aip solunum',
  thresh:'threshold segmentation auto body esikleme kontur',
  roiops:'margin boolean dsc dice hd95 kontur marj',
  eqd2map:'3d eqd2 bed alpha beta voxel biological dose biyolojik harita',
  brachy:'brachytherapy catheter dwell time tg-43 tg43 ir-192 ir192 fletcher point a brakiterapi',
  rtsexp:'export rtstruct dicom contour indir',
  segexp:'export dicom seg mask indir',
  percist:'percist suvlbm sul mtv tlg pet response',
  suldeau:'sul deauville lymphoma pet',
  thera:'theranostics mird lu-177 lu177 i-131 dosimetry',
  voxthera:'3d voxel dose kernel dvk theranostics rtdose',
  sirt:'sirt y-90 y90 microsphere ldm liver',
  thyroid:'thyroid i-131 marinelli quimby raiu tiroid',
  dynpet:'dynamic pet patlak ki decay tac',
  planarnm:'renogram gastric emptying mag3 dtpa planar',
  neuronm:'datscan sbr brain pet suvr striatum',
  lungvq:'lung vq perfusion ventilation fev1 akciger',
  cardiac:'cardiac bullseye polar map 17 segment aha',
  linaclog:'linac trajectory log dynalog trf bin dlg mlc rms varian elekta',
  tg142:'tg-142 tg142 winston lutz picket fence star shot catphan mtf ctp404 ctp486 linac ct qa',
  qa:'patient qa gamma analysis ptw verisoft mcc',
  portal:'portal dosimetry epid tg-218 varian gamma',
  film:'film qa tomotherapy tg-148 tiff rit',
  nmqc:'gamma camera nema earl pet uniformity fwhm',
  hotlab:'hot lab dose calibrator mo-99 shielding hvl sicak oda',
  imgqc:'phantom nema iec fft nps ct ssde tg-220',
  calc:'calculator eqd2 bed gap rert psad tirads bosniak',
  anon:'anonymize zip dicom indir',
  anonfull:'research full anonymize deface',
  genanon:'ps3.15 general anonymizer uid',
  gif:'animated gif export',
  guide:'manual help kullanim kilavuzu',
  roiwl:'roi w/l window contrast auto dikdortgen kontrast pencereleme',
  whorano:'who rano bidimensional lesion auto measure cift cap lezyon',
  undohist:'undo redo history geri al ileri al gecmis ctrl+z',
  timeline:'findings timeline longitudinal follow up lezyon takip grafik tarih',
  quad3d:'quad 4-up mpr 3d cut-open looks bone vessel heart lung canli 3b kesit',
  nmireg:'nmi normalized mutual information rigid registration ct mr t1 t2 otomatik hizalama',
  smartgrow:'smart grow 3d tumor drag threshold kenar buyutme tumor',
  dcmov:'dicom overlay 6000 3000 embedded katman',
  bodymap:'body map silhouette pin sha-256 vucut haritasi parmak izi',
  drr:'drr digitally reconstructed radiograph virtual xray sanal rontgen sid ap pa lat',
  vus:'virtual ultrasound probe sector fan sanal ultrason probu',
  expvid:'video webm mp4 mediarecorder kesit tarama video kayit',
  idbstore:'indexeddb local storage cache tetkik sakla depola',
  sparkline:'sparkline 4d dynamic voxel time curve zaman egrisi',
  patho:'h-dab ihc ki-67 her2 pd-l1 color deconvolution smart tissue wand serial section patoloji boya',
  bioroi:'fiji imagej roi zip qupath geojson keyboard preset bolge',
  optics:'slanted edge mtf50 chromatic aberration distortion debevec malik lens optik',
  metrology:'focus stacking edf height map iso 25178 21920 roughness step height 3 point odak puruzluluk',
  biolab:'colocalization pearson manders richardson lucy deconvolution frap fish colony wound gel blot floresan',
  recipe:'recipe json python scikit-image imagej ijm macro recete betik',
  fitstat:'curve fitting statistics 4pl gaussian polynomial linear t-test pearson sigcurve istatistik egri',
  splicescan:'manuscript figure duplicate splice scanner kopya ekleme tarayici'
};
function buildCmdItems(){
  const items=[];
  /* 1) Üst çubuk & temel kısayollar */
  const quick=[
    {label:TX('Doz-hacim histogramı (DVH)'),cat:'RT / DVH',kw:'dvh dose volume histogram quantec tg101',run:()=>{const b=$('#dvhTopBtn');if(b)b.click();}},
    {label:TX('Açık / Koyu Sunum Teması'),cat:TX('Görünüm'),kw:'light dark theme sunum acik koyu tema',run:()=>toggleLightTheme()},
    {label:TX('Çift-Eğik (Double-Oblique) MPR Aracı (O)'),cat:'MPR',kw:'oblique double egik kesit dondurme mpr',run:()=>{if(S.mode!=='mpr'&&S.cur)goMPR(S.cur);setTool('obl');}},
    {label:TX('Eğik Açıları ve Görünümü Sıfırla (0)'),cat:'MPR',kw:'reset zoom oblique sifirla',run:()=>{const b=$('#zReset');if(b)b.click();}},
    {label:TX('Temiz Ekran Modu (F)'),cat:TX('Görünüm'),kw:'zen fullscreen temiz tam ekran',run:()=>toggleZen()},
    {label:TX('Füzyon Aç / Kapat'),cat:TX('Görünüm'),kw:'fusion pet ct overlay fuzyon',run:()=>{const b=$('#fusBtn');if(b)b.click();}},
    {label:TX('PNG Ekran Görüntüsü İndir'),cat:TX('Dışa Aktar'),kw:'png screenshot capture ekran goruntusu',run:()=>{const b=$('#pngBtn');if(b)b.click();}},
    {label:TX('Rapor Oluştur'),cat:TX('Dışa Aktar'),kw:'report print rapor',run:()=>{const b=$('#repBtn');if(b)b.click();}}
  ];
  items.push(...quick);
  /* 2) Diğer menüsündeki tüm araçlar */
  const menu=$('#moreMenu');
  if(menu){
    menu.querySelectorAll('.mgrp').forEach(grp=>{
      const catEl=grp.querySelector('.mcat'),cat=catEl?catEl.textContent.trim():TX('Araç');
      grp.querySelectorAll('button[data-a]').forEach(btn=>{
        const a=btn.dataset.a;
        if(a==='cmdpal'||a==='themetog')return;
        items.push({label:btn.textContent.trim(),cat,kw:(CMD_KW[a]||'')+' '+a,run:()=>btn.click()});
      });
    });
  }
  /* 3) Yüklü RT plan dozları */
  hudDoseList().forEach((d,i)=>{
    items.push({
      label:`🎯 ${TX('Plan Dozu')} ${i+1}: ${d.label}`,
      cat:'RTPLAN / RTDOSE',
      kw:`plan dose rtdose ${d.label}`,
      run:()=>{const ds=$('#rtDoseSel');if(ds){ds.value=String(d.si);renderRT();$('#rtDoseOv').click();syncPlanHud();}}
    });
  });
  /* 4) Yüklü seriler */
  S.series.forEach((s,i)=>{
    items.push({
      label:`📁 ${s.mod||'OT'} · ${s.desc||s.name} (${s.n} ${TX('görüntü')})`,
      cat:TX('Seriler'),
      kw:`seri series ${s.mod||''} ${s.desc||''} ${s.name||''}`,
      run:()=>pickSeries(i)
    });
  });
  return items;
}
function cmdPalWin(){
  const ex=document.getElementById('cmdPal');
  if(ex&&!ex.hidden){ex.hidden=true;return;}
  const w=mkWin('cmdPal',TX('Hızlı Araç, Pencere ve Seri Arama (Ctrl+K)'),620);
  w.querySelector('h2').textContent=TX('Hızlı Araç, Pencere ve Seri Arama');
  w.querySelector('.sub').textContent=TX('Türkçe veya İngilizce yazın (ör. DVH, TG-142, Linac Log, Braki, EQD2, WSI, EKG, Patlak) · ↑↓ ve Enter ile çalıştırın');
  const wb=w.querySelector('.wbody');
  wb.innerHTML=`<input id="cmdIn" type="search" autocomplete="off" style="width:100%;padding:9px 12px;font-size:14px;border-radius:7px;border:1px solid var(--accent)" placeholder="${esc(TX('Araç, klinik modül, seri veya RT planı ara…'))}"><div class="cmd-list" id="cmdList" role="listbox"></div>`;
  const inp=wb.querySelector('#cmdIn'),listEl=wb.querySelector('#cmdList');
  const all=buildCmdItems();
  let filtered=all.slice(),sel=0;
  const runIdx=idx=>{
    const it=filtered[idx];if(!it)return;
    w.hidden=true;if(typeof unminimizeWin==='function')unminimizeWin('cmdPal');
    try{it.run();}catch(err){setStatus(err.message,true);}
  };
  const draw=()=>{
    const q=foldTr(inp.value.trim());
    if(!q)filtered=all.slice(0,45);
    else{
      const toks=q.split(/\s+/).filter(Boolean);
      const scored=[];
      all.forEach(it=>{
        const lbl=foldTr(it.label),hay=lbl+' '+foldTr(it.cat)+' '+foldTr(it.kw||'');
        if(!toks.every(t=>hay.includes(t)))return;
        let sc=0;
        if(lbl.startsWith(toks[0]))sc+=50;
        else if(lbl.includes(toks[0]))sc+=25;
        toks.forEach(t=>{if(lbl.includes(t))sc+=10;});
        scored.push({it,sc});
      });
      scored.sort((a,b)=>b.sc-a.sc);
      filtered=scored.slice(0,45).map(x=>x.it);
    }
    if(sel>=filtered.length)sel=0;
    if(!filtered.length){
      listEl.innerHTML=`<p class="hint" style="padding:10px">${esc(TX('Eşleşen araç veya seri bulunamadı.'))}</p>`;
      return;
    }
    listEl.innerHTML=filtered.map((it,i)=>`<button type="button" role="option" class="cmd-it${i===sel?' act':''}" data-ci="${i}"><span>${esc(it.label)}</span><span class="cmd-cat">${esc(it.cat)}</span></button>`).join('');
    listEl.querySelectorAll('.cmd-it').forEach(b=>{
      b.onclick=()=>runIdx(+b.dataset.ci);
      b.onmouseenter=()=>{sel=+b.dataset.ci;listEl.querySelectorAll('.cmd-it').forEach((x,k)=>x.classList.toggle('act',k===sel));};
    });
    const actEl=listEl.querySelector('.cmd-it.act');
    if(actEl&&actEl.scrollIntoView)actEl.scrollIntoView({block:'nearest'});
  };
  inp.oninput=()=>{sel=0;draw();};
  inp.onkeydown=e=>{
    if(e.key==='ArrowDown'){e.preventDefault();if(filtered.length){sel=(sel+1)%filtered.length;draw();}}
    else if(e.key==='ArrowUp'){e.preventDefault();if(filtered.length){sel=(sel-1+filtered.length)%filtered.length;draw();}}
    else if(e.key==='Enter'){e.preventDefault();runIdx(sel);}
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();w.hidden=true;}
  };
  w._redraw=()=>cmdPalWin();
  draw();w.hidden=false;
  setTimeout(()=>{try{inp.focus();inp.select();}catch(_){}},15);
}
if($('#cmdBtn'))$('#cmdBtn').onclick=()=>cmdPalWin();
addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='k'){
    e.preventDefault();cmdPalWin();
  }
});

/* =========================================================================
   4.3) SOL SERİLER PANELİ HIZLI MODALİTE FİLTRE ÇİPLERİ + ARAMA (#stFilt)
   ========================================================================= */
S.stModFilter='ALL';S.stQuery='';
function updateStudyChips(){
  const box=$('#stChips'),wrap=$('#stFilt');if(!box||!wrap)return;
  const cnt={ALL:S.series.length,CT:0,MR:0,PET:0,RTDOSE:0,OTHER:0};
  S.series.forEach(s=>{
    const m=(s.mod||'OT').toUpperCase();
    if(m==='CT')cnt.CT++;
    else if(m==='MR')cnt.MR++;
    else if(m==='PT'||m==='NM')cnt.PET++;
    else if(m==='RTDOSE'||m==='DOSEDIFF')cnt.RTDOSE++;
    else cnt.OTHER++;
  });
  const defs=[
    ['ALL',TX('Tümü')],
    ['CT','BT'],
    ['MR','MR'],
    ['PET','PET/NM'],
    ['RTDOSE',TX('Doz')],
    ['OTHER',TX('Diğer')]
  ];
  const cur=S.stModFilter||'ALL';
  box.innerHTML=defs.filter(([k])=>k==='ALL'||cnt[k]>0||cur===k).map(([k,lbl])=>`<button type="button" class="stchip" data-mf="${k}" aria-pressed="${cur===k}">${esc(lbl)} ${cnt[k]}</button>`).join('');
  box.querySelectorAll('.stchip').forEach(b=>b.onclick=()=>{
    const k=b.dataset.mf;
    S.stModFilter=(k!=='ALL'&&S.stModFilter===k)?'ALL':k;
    renderStudies();
  });
}
if($('#stSearch')){
  $('#stSearch').addEventListener('input',e=>{
    S.stQuery=e.target.value||'';
    renderStudies();
  });
}

/* =========================================================================
   4.5) AÇIK SUNUM TEMASI GEÇİŞİ & KÜÇÜLTÜLMÜŞ PENCERE TEPSİSİ (#winTray)
   ========================================================================= */
function toggleLightTheme(){
  const cur=document.documentElement.getAttribute('data-theme')||'dark';
  if(cur==='light')applyTheme(S._lastDarkTheme||'black');
  else{S._lastDarkTheme=cur;applyTheme('light');}
}
if($('#themeTopBtn'))$('#themeTopBtn').onclick=()=>toggleLightTheme();

const MIN_WINS=new Map();
function renderWinTray(){
  const tray=$('#winTray');if(!tray)return;
  if(!MIN_WINS.size){tray.hidden=true;tray.innerHTML='';return;}
  tray.hidden=false;
  tray.innerHTML=[...MIN_WINS.entries()].map(([id,o])=>`<button type="button" class="wtray-item" data-wid="${esc(id)}" title="${esc(TX('Pencereyi geri aç'))}"><span>▢ ${esc(o.title)}</span><span class="wtx" data-wx="${esc(id)}" title="${esc(TX('Kapat'))}">×</span></button>`).join('');
  tray.querySelectorAll('.wtray-item').forEach(b=>b.onclick=e=>{
    const xId=e.target&&e.target.dataset&&e.target.dataset.wx;
    if(xId){
      e.stopPropagation();
      const w=document.getElementById(xId);
      MIN_WINS.delete(xId);
      if(w){w.hidden=true;const f=w._onclose;w._onclose=null;if(f)f();}
      renderWinTray();return;
    }
    restoreWin(b.dataset.wid);
  });
}
function minimizeWin(w){
  if(!w||!w.id)return;
  const h2=w.querySelector('header h2');
  const title=(h2&&h2.textContent.trim())||w.id;
  w.hidden=true;
  MIN_WINS.set(w.id,{title});
  renderWinTray();
}
function restoreWin(id){
  MIN_WINS.delete(id);
  const w=document.getElementById(id);
  if(w)w.hidden=false;
  renderWinTray();
}
function unminimizeWin(id){
  if(MIN_WINS.delete(id))renderWinTray();
}
function clearMinWins(){
  MIN_WINS.clear();renderWinTray();
}
if($('#dvhMin'))$('#dvhMin').onclick=e=>{e.stopPropagation();minimizeWin($('#dvhWin'));};
if($('#dvhTopX'))$('#dvhTopX').onclick=()=>{$('#dvhWin').hidden=true;unminimizeWin('dvhWin');};
if($('#dvhClose'))$('#dvhClose').addEventListener('click',()=>unminimizeWin('dvhWin'));
