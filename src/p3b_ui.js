/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- Arayüz: kontrast, füzyon, işaret, etiket, fare, yükleme ---------- */
const NAMES={0x00020010:'Transfer Syntax',0x00080005:'Specific Character Set',0x00080008:'Image Type',0x00080016:'SOP Class',0x00080020:'Study Date',0x00080060:'Modality',0x00080070:'Manufacturer',0x00080080:'Institution',0x00080090:'Referring Physician',0x0008103E:'Series Description',0x00100010:'Patient Name',0x00100020:'Patient ID',0x00100030:'Birth Date',0x00100040:'Sex',0x00180050:'Slice Thickness',0x00180060:'kVp',0x00180088:'Spacing Between Slices',0x00181164:'Imager Pixel Spacing',0x00200013:'Instance Number',0x00200032:'Image Position',0x00200037:'Image Orientation',0x00200052:'Frame of Reference',0x00201041:'Slice Location',0x00280002:'Samples/Pixel',0x00280004:'Photometric',0x00280010:'Rows',0x00280011:'Columns',0x00280030:'Pixel Spacing',0x00280100:'Bits Allocated',0x00280101:'Bits Stored',0x00280103:'Pixel Representation',0x00281050:'Window Center',0x00281051:'Window Width',0x00281052:'Rescale Intercept',0x00281053:'Rescale Slope',0x00541001:'Units (PET)'};
const PRESET_GROUPS=[
 ['Otomatik',[['dicom','Dosyadaki pencere'],['p1_99','Otomatik %1–%99'],['p01_999','Kontrastı artır %0,1–%99,9'],['p5_95','Yüksek kontrast %5–%95'],['pet','PET sıcak nokta %0–%99,5'],['full','Tam aralık']]],
 ['BT',[['abd','Abdomen 400 / 50'],['soft','Yumuşak doku 400 / 40'],['medi','Mediasten 350 / 50'],['hn','Baş-Boyun 350 / 50'],['liver','Karaciğer 150 / 60'],['renal','Böbrek 500 / 100'],['fat','Yağ 250 / −80'],['lung','Akciğer 1500 / −600'],['lungn','Akciğer dar 800 / −600'],['bone','Kemik 2000 / 500'],['bonen','Kemik dar 1000 / 300'],['spine','Omurga yumuşak doku 250 / 50'],['brain','Beyin 80 / 40'],['stroke','İnme 40 / 40'],['subd','Subdural 250 / 80'],['pf','Posterior fossa 140 / 40'],['angio','Anjiyo 700 / 200']]],
 ['CBCT (IGRT)',[['cbct_pelvis','CBCT Pelvis 300 / 45'],['cbct_soft','CBCT Yumuşak doku 320 / 40'],['cbct_hn','CBCT Baş-Boyun 350 / 50'],['cbct_lung','CBCT Akciğer 1100 / −350'],['cbct_bone','CBCT Kemik 1800 / 400'],['cbct_hi','CBCT Yüksek kontrast %2–%98']]],
 ['MR',[['mr_std','MR Standart %1–%99'],['mr_t1','MR T1 / Beyin (%2–%98 · Sigmoid)'],['mr_t2','MR T2 / Ödem (%1–%99,5 · Sigmoid)'],['mr_flair','MR FLAIR Net (%3–%97 · Sigmoid)'],['mr_dwi','MR DWI / Difüzyon (%5–%99,8)'],['mr_pelvis','MR Pelvis / Prostat (%2–%96 · Sigmoid)']]],
 ['PET',[['pet_s6','PET Onkoloji SUV 0–6'],['pet_s10','PET Standart SUV 0–10'],['pet_s15','PET Yüksek SUV 0–15'],['pet_s4','PET Hassas SUV 0–4'],['pet_s8','PET Beyin SUV 0–8']]],
 ['Elle',[['custom','Özel']]]];
const PRE={abd:[400,50],soft:[400,40],medi:[350,50],hn:[350,50],liver:[150,60],renal:[500,100],fat:[250,-80],lung:[1500,-600],lungn:[800,-600],bone:[2000,500],bonen:[1000,300],spine:[250,50],brain:[80,40],stroke:[40,40],subd:[250,80],pf:[140,40],angio:[700,200],
  cbct_pelvis:[300,45],cbct_soft:[320,40],cbct_hn:[350,50],cbct_lung:[1100,-350],cbct_bone:[1800,400]};
const PCT={p1_99:[1,99],p01_999:[.1,99.9],p5_95:[5,95],pet:[0,99.5],cbct_hi:[2,98],mr_std:[1,99],mr_t1:[2,98],mr_t2:[1,99.5],mr_flair:[3,97],mr_dwi:[5,99.8],mr_pelvis:[2,96]};
const PET_SUV={pet_s4:4,pet_s6:6,pet_s8:8,pet_s10:10,pet_s15:15};
const PRESET_CURVE={mr_t1:'sigmoid',mr_t2:'sigmoid',mr_flair:'sigmoid',mr_pelvis:'sigmoid',cbct_hi:'sstrong'};
const isPET=m=>m==='PT'||m==='NM',isAnat=m=>m==='CT'||m==='MR';
function isCBCT(vol,ser){
  if(!vol||vol.mod!=='CT')return false;
  const rx=/cbct|cone[\s_-]*beam|kv[\s_-]*cbct|mvct|\bobi\b|\bxvi\b|\bigrt\b/i;
  if(ser&&rx.test((ser.desc||'')+' '+(ser.name||'')))return true;
  const t0=vol.sliceTags&&vol.sliceTags[0];
  if(t0){
    const imgT=t0.get(0x00080008),mdl=t0.get(0x00081090),desc=t0.get(0x0008103E);
    const txt=[imgT&&imgT.v,mdl&&mdl.v,desc&&desc.v].flat().filter(Boolean).join(' ');
    if(rx.test(txt))return true;
  }
  return false;
}
function modKind(vol,ser){
  if(!vol)return 'CT';
  if(isPET(vol.mod))return 'PET';
  if(vol.mod==='MR')return 'MR';
  if(isCBCT(vol,ser))return 'CBCT';
  return 'CT';
}
function populatePresetSelect(customList){
  const sel=$('#preset'),prev=sel.value;sel.innerHTML='';
  PRESET_GROUPS.forEach(([n,items])=>{const g=document.createElement('optgroup');g.label=typeof TX==='function'?TX(n):n;items.forEach(([v,t])=>g.appendChild(new Option(typeof TX==='function'?TX(t):t,v)));sel.appendChild(g);});
  if(customList&&customList.length){
    const g=document.createElement('optgroup');g.label=typeof TX==='function'?TX('Kayıtlı profillerim'):'Kayıtlı profillerim';
    customList.forEach(p=>g.appendChild(new Option('★ '+p.name,'uprof:'+p.id)));
    sel.appendChild(g);
  }
  if(prev&&[...sel.options].some(o=>o.value===prev))sel.value=prev;
}
function populateCmapSelects(customList){
  [$('#cmap'),$('#ovCmap')].forEach(sel=>{
    const prev=sel.value;sel.innerHTML='';
    CMAP_GROUPS.forEach(([n,items])=>{
      const g=document.createElement('optgroup');g.label=typeof TX==='function'?TX(n):n;
      items.forEach(([v,t])=>g.appendChild(new Option(typeof TX==='function'?TX(t):t,v)));
      sel.appendChild(g);
    });
    if(customList&&customList.length){
      const g=document.createElement('optgroup');g.label=typeof TX==='function'?TX('Özel renk profillerim'):'Özel renk profillerim';
      customList.forEach(p=>{if(p.stops&&p.stops.length>=2)g.appendChild(new Option('★ '+p.name,'ucm:'+p.id));});
      if(g.children.length)sel.appendChild(g);
    }
    if(prev&&[...sel.options].some(o=>o.value===prev))sel.value=prev;
  });
}
{
  populatePresetSelect();
  populateCmapSelects();
  const cs=$('#curveSel');if(cs)CURVE_LIST.forEach(([v,t])=>cs.add(new Option(t,v)));
}
const fmt=x=>Math.abs(x)>=100?String(Math.round(x)):String(+x.toFixed(2));

/* --- arayüz eşitleme --- */
function syncUI(){
  const vol=S.cur.vol,dims=dimsOf(vol);
  VIEWS.forEach(v=>{const r=$('#rg-'+v.id);r.max=dims[v.d]-1;r.value=S.c[v.d];r.disabled=dims[v.d]<2;$('#sl-'+v.id).textContent=`${S.c[v.d]+1} / ${dims[v.d]}`;});
  ['ww','wl'].forEach(k=>{$(`#${k}R`).value=S[k];$(`#${k}N`).value=fmt(S[k]);});
  $('#inv').checked=S.invert;
  if($('#curveSel'))$('#curveSel').value=S.curve||'linear';
  if($('#sharpR')){$('#sharpR').value=Math.round((S.sharp||0)*100);$('#sharpO').textContent='%'+Math.round((S.sharp||0)*100);}
  renderTags();
}
function setWL(ww,wl,custom=true){
  S.ww=Math.max(1e-6,ww);S.wl=wl;if(custom)$('#preset').value='custom';
  $('#wwR').value=S.ww;$('#wlR').value=S.wl;$('#wwN').value=fmt(S.ww);$('#wlN').value=fmt(S.wl);requestRender();
}
function presetWL(vol,val){
  if(val&&val.startsWith('uprof:')&&typeof getUserProfile==='function'){
    const p=getUserProfile(val.slice(6));
    if(p){
      if(p.wlMode==='fixed'&&p.ww>0)return [p.ww,p.wl];
      if(p.wlMode==='pct'){const lo=pct(vol,p.pLo??1),hi=pct(vol,p.pHi??99);return [hi-lo||1,(hi+lo)/2];}
      return [S.ww||vol.hmax-vol.hmin||1,S.wl??(vol.hmax+vol.hmin)/2];
    }
  }
  if(val==='dicom'&&vol.ww>0)return [vol.ww,vol.wc];
  if(PET_SUV[val]!=null){
    const hi=PET_SUV[val];
    if(vol.suv||/suv/i.test(vol.units||''))return [hi,hi/2];
    const p995=pct(vol,99.5),p0=Math.max(0,pct(vol,0)),sc=Math.max(1e-6,(p995-p0)*(hi/8));
    return [sc,p0+sc/2];
  }
  if(PCT[val]){const lo=pct(vol,PCT[val][0]),hi=pct(vol,PCT[val][1]);return [hi-lo||1,(hi+lo)/2];}
  if(PRE[val])return PRE[val];
  return [vol.hmax-vol.hmin||1,(vol.hmax+vol.hmin)/2];
}
function defaultPreset(vol,ser){
  if(vol.color)return 'full';
  if(vol.ww>0)return 'dicom';
  if(isPET(vol.mod))return 'pet';
  if(isCBCT(vol,ser))return 'cbct_soft';
  if(vol.mod==='CT')return 'soft';
  if(vol.mod==='MR')return 'mr_std';
  return 'p1_99';
}
function applyPreset(val){
  const vol=S.cur.vol;
  if(val&&val.startsWith('uprof:')&&typeof applyUserProfile==='function'){applyUserProfile(val.slice(6));return;}
  const [a,b]=presetWL(vol,val);
  if(PRESET_CURVE[val]){S.curve=PRESET_CURVE[val];if($('#curveSel'))$('#curveSel').value=S.curve;}
  else if(PRE[val]&&!val.startsWith('cbct_')){S.curve='linear';if($('#curveSel'))$('#curveSel').value='linear';}
  setWL(a,b,false);
}
function configWLRange(vol){
  const range=Math.max(1e-6,vol.hmax-vol.hmin),stp=range>500?1:range/500;
  $('#wwR').min=stp;$('#wwR').max=range*1.5;$('#wwR').step=stp;$('#wlR').min=vol.hmin-range*.25;$('#wlR').max=vol.hmax+range*.25;$('#wlR').step=stp;
  $('#wwN').step=$('#wlN').step=stp;
}
/* t bir fonksiyon olabilir: parçaları TX ile kurulan mesaj dil değişince yeniden yazılır (applyLang) */
let ST_F=null;
function setStatus(t,err){ST_F=typeof t==='function'?[t,err]:null;if(ST_F)t=t();const e=$('#status');e.textContent=t;e.title=t;e.classList.toggle('err',!!err);}

function setSeries(s){
  const vol=ensureVol(s);
  s.rulers=s.rulers||[];
  S.cur=s;S.ov=null;S.c=[vol.nx>>1,vol.ny>>1,vol.nz>>1];S.invert=false;S.gamma=1;S.curve='linear';S.sharp=0;S.cmap=isPET(vol.mod)?'igray':'gray';S.full=false;
  VIEWS.forEach(v=>{v.zoom=1;v.panx=0;v.pany=0;v.key='';v.o=null;v.rtmp=null;v.lens=null;});S.obl=0;
  configWLRange(vol);
  const pre=defaultPreset(vol,s);
  $('#preset').value=pre;applyPreset(pre);
  $('#cmap').value=S.cmap;$('#gamR').value=1;$('#gamO').textContent='1,00';$('#cmap').disabled=vol.color;$('#gamR').disabled=vol.color;
  if($('#curveSel')){$('#curveSel').value=S.curve;$('#curveSel').disabled=vol.color;}
  if($('#sharpR')){$('#sharpR').value=0;$('#sharpO').textContent='%0';}
  refreshOvSelect();updateOvUI();layout();renderMarks();renderRulers();syncUI();requestRender();markStudies();syncSeriesSel();updateKgUI();
  if(typeof refreshColorProf==='function')refreshColorProf();
  if(!vol.uniform)setStatus(`${s.name}. Uyarı: kesit aralığı düzensiz ya da kesitler aynı konumda, koronal ve sagittal görünümler bozuk olabilir.`);
}

/* --- füzyon --- */
function refreshOvSelect(){
  const sel=$('#ovSel');sel.innerHTML='';sel.add(new Option('Yok',''));
  S.series.forEach((s,i)=>{if(s!==S.cur&&!s.color)sel.add(new Option(s.name,i));});
  sel.value=S.ov?String(S.series.indexOf(S.ov.series)):'';
}
function updateOvUI(){
  const on=!!S.ov;
  if(typeof updateFusUI==='function')updateFusUI();
  ['ovCmap','ovA','ovLo','ovHi','ovAuto'].forEach(id=>$('#'+id).disabled=!on);
  /* doz kaplamasında 'Doz … cGy' kutusu görünür; kaplama değişince tüm doz gösterimine dönülür */
  {const dl=$('#doseQLbl'),isD=on&&S.ov.vol.mod==='RTDOSE';if(dl){dl.hidden=!isD;if(!isD&&S.doseQ){S.doseQ=0;$('#doseQ').value='';}}}
  $('#ovCmap').value=S.ovCmap;$('#ovA').value=Math.round(S.ovA*100);
  $('#ovLo').value=on?fmt(S.ovLo):'';$('#ovHi').value=on?fmt(S.ovHi):'';
  if(on){const r=S.ov.vol.hmax-S.ov.vol.hmin,st=r>500?1:r/200;$('#ovLo').step=$('#ovHi').step=st;}
  /* füzyonda kaplama kilosuz PET ise Kilo kutusu görünsün */
  try{updateKgUI();}catch(_){}
}
function ovAuto(){
  const O=S.ov.vol,hi=pct(O,99.7);
  S.ovHi=hi;S.ovLo=isPET(O.mod)?hi*.08:pct(O,5);updateOvUI();requestRender();
}
let SID_N=0;
function setOverlay(s){
  if(!s){S.ov=null;refreshOvSelect();updateOvUI();if(typeof syncPlanHud==='function')syncPlanHud();requestRender();return;}
  if(s===S.cur){setStatus('Taban ve kaplama aynı seri olamaz.',true);return;}
  try{
    const O=ensureVol(s);
    /* kaydırma seri nesnesine bağlı anahtarla saklanır (seri kapatılınca diğer serilere kaymaz) */
    const sid=x=>x._sid||(x._sid=++SID_N),key=sid(S.cur)+'-'+sid(s);
    S.ovOff=(S.offs[key]||[0,0,0]).slice();
    S.ov={series:s,vol:O,key,M:makeOverlayMap(S.cur.vol,O,S.ovOff)};
    S.ovCmap=isPET(O.mod)?'fire':'jet';S.ovA=.55;ovAuto();
    const b=S.cur.vol;
    if(b.forUid&&O.forUid&&b.forUid!==O.forUid&&!(typeof regGet==='function'&&regGet(b.forUid,O.forUid)))setStatus('Uyarı: iki seri farklı referans çerçevesinde (Frame of Reference). Hizalama doğru olmayabilir.',true);
  }catch(err){S.ov=null;setStatus('Füzyon kurulamadı: '+err.message,true);}
  refreshOvSelect();updateOvUI();if(typeof syncPlanHud==='function')syncPlanHud();requestRender();
}
$('#ovSel').onchange=e=>{const s=e.target.value===''?null:S.series[+e.target.value];if(s&&S.mode==='grid')goMPR(S.cur);setOverlay(s);};
$('#ovCmap').onchange=e=>{S.ovCmap=e.target.value;requestRender();};
$('#ovA').oninput=e=>{S.ovA=+e.target.value/100;requestRender();};
$('#ovLo').onchange=e=>{S.ovLo=+e.target.value;requestRender();};
$('#ovHi').onchange=e=>{S.ovHi=+e.target.value;requestRender();};
$('#ovAuto').onclick=ovAuto;
$('#cmap').onchange=e=>{S.cmap=e.target.value;requestRender();};
$('#gamR').oninput=e=>{S.gamma=+e.target.value;$('#gamO').textContent=S.gamma.toFixed(2).replace('.',',');requestRender();};
if($('#curveSel'))$('#curveSel').onchange=e=>{S.curve=e.target.value;requestRender();};
if($('#sharpR'))$('#sharpR').oninput=e=>{S.sharp=+e.target.value/100;$('#sharpO').textContent='%'+e.target.value;requestRender();};
if($('#profBtn'))$('#profBtn').onclick=()=>{if(typeof colorProfWin==='function')colorProfWin();};
if($('#cprofTopBtn'))$('#cprofTopBtn').onclick=()=>{if(typeof colorProfWin==='function')colorProfWin();};

/* --- değer okuma --- */
function volAt(vol,c){
  if(vol.isWsi)return 0;
  const q=c[2]*vol.nx*vol.ny+c[1]*vol.nx+c[0];
  if(vol.color){const b=3*q,d=vol.data;return Math.round(.299*d[b]+.587*d[b+1]+.114*d[b+2]);}
  return vol.data[q]*vol.slope+vol.icpt;
}
function ovValueAt(c){
  if(!S.ov)return null;const M=S.ov.M,O=S.ov.vol;
  const v=sampleVol(O,M[0][0]*c[0]+M[0][1]*c[1]+M[0][2]*c[2]+M[0][3],M[1][0]*c[0]+M[1][1]*c[1]+M[1][2]*c[2]+M[1][3],M[2][0]*c[0]+M[2][1]*c[1]+M[2][2]*c[2]+M[2][3]);
  return v!==v?null:v*O.slope+O.icpt;
}

/* --- işaretler --- */
function addMarker(c){const s=S.cur;s.markers.push({name:'İşaret '+(s.markers.length+1),c:[...c]});renderMarks();}
function renderMarks(){
  const s=S.cur,vol=s.vol,ul=$('#markList');$('#mkN').textContent=s.markers.length;ul.innerHTML='';
  s.markers.forEach((m,i)=>{
    const li=document.createElement('li'),ov=ovValueAt(m.c);
    li.innerHTML=`<button class="go" aria-label="İşarete git">${i+1}</button><input class="nm" type="text" aria-label="İşaret adı"><button class="del" aria-label="İşareti sil">×</button><span class="co"></span>`;
    li.querySelector('.nm').value=m.name;
    li.querySelector('.co').textContent=`kesit ${m.c[2]+1} · x ${(m.c[0]*vol.sx).toFixed(1)} y ${(m.c[1]*vol.sy).toFixed(1)} z ${(m.c[2]*vol.sz).toFixed(1)} mm · ${fmt(volAt(vol,m.c))}${ov==null?'':' · '+fmt(ov)}`;
    li.querySelector('.go').onclick=()=>{S.c=[...m.c];syncUI();requestRender();};
    li.querySelector('.nm').oninput=e=>{m.name=e.target.value;renderAllMarks();};
    li.querySelector('.del').onclick=()=>{s.markers.splice(i,1);renderMarks();requestRender();};
    ul.appendChild(li);
  });
  renderAllMarks();requestRender();
}
function renderRulers(){
  const s=S.cur,ul=$('#rulerList');$('#rlN').textContent=s.rulers.length;ul.innerHTML='';
  s.rulers.forEach((r,i)=>{
    const li=document.createElement('li'),v=VIEWS.find(x=>x.id===r.id);
    li.innerHTML='<button class="go"></button><button class="del" aria-label="Ölçümü sil">×</button>';
    li.querySelector('.go').textContent=`${i+1}. ${v.name} · kesit ${r.depth+1} · ${rulerText(r.id,s.vol,r)}`;
    li.querySelector('.go').onclick=()=>{S.main=r.id;S.full=false;S.c[v.d]=r.depth;layout();syncUI();requestRender();};
    li.querySelector('.del').onclick=()=>{s.rulers.splice(i,1);renderRulers();requestRender();};
    try{rulerExtraBtn(li,s,r,i);}catch(_){}
    ul.appendChild(li);
  });
  renderRoiList(ul);
}
$('#mkClear').onclick=()=>{const s=S.cur;s.markers.length=0;s.rulers.length=0;s.trul=[];s.rois=[];s.vois=[];s.angs=[];s.recs=[];s.notes=[];s.spine=[];(s.grows||[]).forEach(o=>{if(o.roi)delUserRoi(o.roi);});s.grows=[];VIEWS.forEach(v=>v.rtmp=null);renderMarks();renderRulers();requestRender();};
$('#mkCopy').onclick=async()=>{
  const vol=S.cur.vol,rows=['# '+SIGN.full+' · '+VER,'ad,i,j,k,x_mm,y_mm,z_mm,deger,bindirme_degeri'];
  S.cur.markers.forEach(m=>{const ov=ovValueAt(m.c);rows.push([`"${m.name.replace(/"/g,'""')}"`,...m.c,(m.c[0]*vol.sx).toFixed(2),(m.c[1]*vol.sy).toFixed(2),(m.c[2]*vol.sz).toFixed(2),fmt(volAt(vol,m.c)),ov==null?'':fmt(ov)].join(','));});
  const txt=rows.join('\n'),box=$('#csvBox');
  try{await navigator.clipboard.writeText(txt);box.hidden=true;setStatus('İşaretler panoya kopyalandı.');}
  catch(_){box.hidden=false;box.value=txt;box.select();setStatus('Pano erişimi reddedildi. Metni kutudan elle kopyalayın.',true);}
};

/* --- etiketler --- */
const hex4=n=>n.toString(16).toUpperCase().padStart(4,'0');
function renderTags(){
  if($('#tabTags').hidden||!S.cur)return;
  const tg=S.cur.vol.sliceTags[S.c[2]],q=$('#tagQ').value.toLowerCase(),hide=$('#hidePHI').checked,rows=[];
  [...tg.entries()].sort((a,b)=>a[0]-b[0]).forEach(([t,e])=>{
    const g=t>>>16;let val=e.items?`(dizi, ${e.items.length} öğe)`:e.v==null?'(ikili veri)':e.v.join(' \\ ');
    if(hide&&(g===0x10||t===0x00080080||t===0x00080090))val='••••••';
    const key=`(${hex4(g)},${hex4(t&0xFFFF)})`,nm=NAMES[t]||'';
    if(q&&!(key+nm+val).toLowerCase().includes(q))return;
    rows.push(`<tr><td>${key}</td><td>${esc(nm)}</td><td>${esc(val.slice(0,160))}</td></tr>`);
  });
  $('#tagTbl').innerHTML=rows.slice(0,400).join('')||'<tr><td>Etiket yok</td></tr>';
}
function showTab(t){
  $('#tabMarks').hidden=t!=='m';$('#tabTags').hidden=t!=='t';$('#tabRT').hidden=t!=='r';
  $('#tbMarks').setAttribute('aria-selected',t==='m');$('#tbTags').setAttribute('aria-selected',t==='t');$('#tbRT').setAttribute('aria-selected',t==='r');renderTags();if(t==='r')renderRT();
}
$('#tbMarks').onclick=()=>showTab('m');$('#tbTags').onclick=()=>showTab('t');$('#tbRT').onclick=()=>showTab('r');
$('#tagQ').oninput=renderTags;$('#hidePHI').onchange=renderTags;

/* --- fare, dokunma, klavye --- */
const dims3=()=>dimsOf(S.cur.vol);
function step(v,dir){S.c[v.d]=clamp(S.c[v.d]+dir,0,dims3()[v.d]-1);syncUI();requestRender();}
function pick(v,e){
  const g=v.g;if(!g)return null;
  const r=v.cv.getBoundingClientRect(),k=v.cv.width/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k;
  const [uf,wf]=g.T.inv(x,y),u=Math.floor(uf),w=Math.floor(wf);
  if(u<0||w<0||u>=g.w||w>=g.h)return null;
  if(typeof viewIsObl==='function'?viewIsObl(v):(v.id!=='ax'&&oblOn())){const c=oblVox(v,S.cur.vol,u,w);return c?{c,x,y}:null;}
  return {c:fromUV(v.id,u,w,S.c,S.cur.vol),x,y};
}
function pickF(v,e){
  const g=v.g;if(!g)return null;
  const r=v.cv.getBoundingClientRect(),k=v.cv.width/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k;
  const [uf,wf]=g.T.inv(x,y);return {u:clamp(uf,0,g.w),w:clamp(wf,0,g.h)};
}
function zoomAt(v,f,x,y){
  const maxZ=(S.cur&&S.cur.wsi)?Math.max(24,Math.ceil(Math.max(S.cur.vol.nx,S.cur.vol.ny)/128)):24;
  const z=clamp(v.zoom*f,.5,maxZ),ff=z/v.zoom,W=v.cv.width,H=v.cv.height;
  v.panx=x-ff*(x-W/2-v.panx)-W/2;v.pany=y-ff*(y-H/2-v.pany)-H/2;v.zoom=z;requestRender();
}
function zoomAll(f){if(S.mode==='grid'){gridZoom(f);return;}VIEWS.forEach(v=>zoomAt(v,f,v.cv.width/2,v.cv.height/2));}
function pointAction(v,e,mark){const p=pick(v,e);if(!p)return;S.c=p.c;if(mark)addMarker(p.c);syncUI();requestRender();}

VIEWS.forEach(v=>{
  const el=v.cv,ptrs=new Map();let drag=null;
  const pdist=()=>{const a=[...ptrs.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);};
  el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('pointerdown',e=>{
    if(typeof hideRtTip==='function')hideRtTip();
    if(!S.cur)return;S.active=v.id;
    /* çizimlerin yanındaki × düğmesi */
    if(e.button===0&&v.hits&&v.hits.length){const [X,Y]=cvXY(v,e),h=v.hits.find(o=>X>=o.x0&&X<=o.x1&&Y>=o.y0&&Y<=o.y1);if(h){h.del();requestRender();e.preventDefault();return;}}
    if(e.button===0&&typeof v15PointerDown==='function'&&v15PointerDown(v,e)){e.preventDefault();return;}
    el.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(ptrs.size===2){v.tmp=null;drag={mode:'pinch',d0:pdist(),z0:v.zoom};return;}
    /* çift-eğik MPR döndürme tutamaçları: Çapraz / Eğik aracındayken doğrudan sürüklenebilir */
    if(e.button===0&&(S.tool==='cross'||S.tool==='obl')&&v.oblHandles&&v.oblHandles.length){
      const [X,Y]=cvXY(v,e);
      if(v.oblHandles.some(h=>Math.hypot(X-h.x,Y-h.y)<=h.r)){
        drag={mode:'obl',x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY};
        oblFromPointer(v,e,drag);e.preventDefault();return;
      }
    }
    const tool=e.button===2?'wl':e.button===1?'pan':S.tool;
    drag={mode:tool,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,ww:S.ww,wl:S.wl,px:v.panx,py:v.pany,sl:S.c[v.d]};
    /* eğik kesitte düzlem ölçümleri yapılmaz */
    if((typeof viewIsObl==='function'?viewIsObl(v):(v.id!=='ax'&&oblOn()))&&(RAD_DRAW.includes(tool)||tool==='pen')){drag=null;setStatus('Eğik kesitte bu araç kullanılamaz. Sıfırla ile düz kesite dönün.',true);e.preventDefault();return;}
    if(tool==='obl')oblFromPointer(v,e,drag);
    if(tool==='mag'){v.lens={at:cvXY(v,e),touch:e.pointerType==='touch'};requestRender();}
    if(tool==='grow'){const p=pick(v,e);if(p)growAt(p.c);}
    if(tool==='spine'){const p=pick(v,e);if(p)spineAdd(p.c);}
    if(tool==='ang'||tool==='cobb'||tool==='rec'||tool==='note')radDown(v,e,tool);
    if(tool==='cross'||tool==='mark')pointAction(v,e,tool==='mark');
    if(tool==='ruler'){const p=pickF(v,e);if(p){v.tmp={id:v.id,depth:S.c[v.d],a:[p.u,p.w],b:[p.u,p.w]};requestRender();}}
    if(tool==='ell'){const p=pickF(v,e);if(p){v.tmpE={id:v.id,depth:S.c[v.d],a:[p.u,p.w],b:[p.u,p.w]};requestRender();}}
    if(tool==='pen'){
      if(v.id!=='ax'){setStatus('Kalem yalnızca aksiyel görünümde çizer.',true);}
      else{if(!S.rt.active){S._penAuto=true;try{$('#newStBtn').click();}finally{S._penAuto=false;}}
        if(S.rt.active){const p=pickF(v,e);if(p){v.tmpP=[[p.u,p.w]];requestRender();}}}
    }
    if(tool==='sph'){const p=pick(v,e),q=pickF(v,e);if(p&&q){v.tmpS={c:p.c,r:0,u:q.u,w:q.w,id:v.id};requestRender();}}
    if(tool==='erase')eraseAt(v,e);
    e.preventDefault();
  });
  el.addEventListener('pointermove',e=>{
    if(!S.cur)return;
    if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(drag&&drag.mode==='pinch'){if(ptrs.size===2){const maxZ=(S.cur&&S.cur.wsi)?Math.max(24,Math.ceil(Math.max(S.cur.vol.nx,S.cur.vol.ny)/128)):24;const z=clamp(drag.z0*pdist()/drag.d0,.5,maxZ);zoomAt(v,z/v.zoom,v.cv.width/2,v.cv.height/2);}return;}
    if(typeof v15PointerMove==='function'&&v15PointerMove(v,e,!!drag))return;
    if(drag){
      if(typeof hideRtTip==='function')hideRtTip();
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y,k=v.cv.width/v.cv.getBoundingClientRect().width,vol=S.cur.vol;
      if(drag.mode==='cross'){if(S.cur.wsi){v.panx=drag.px+dx*k;v.pany=drag.py+dy*k;requestRender();}else pointAction(v,e,false);}
      else if(drag.mode==='scroll'){const n=dims3()[v.d],per=clamp(v.cv.getBoundingClientRect().height/n,1.5,14);S.c[v.d]=clamp(drag.sl+Math.round(dy/per),0,n-1);syncUI();requestRender();}
      else if(drag.mode==='erase')eraseAt(v,e);
      else if(drag.mode==='obl')oblFromPointer(v,e,drag);
      else if(drag.mode==='mag'){if(v.lens){v.lens.at=cvXY(v,e);requestRender();}}
      else if(drag.mode==='ang'||drag.mode==='cobb'||drag.mode==='rec'||drag.mode==='note')radMove(v,e,true);
      else if(drag.mode==='ruler'){const p=pickF(v,e);if(p&&v.tmp){v.tmp.b=[p.u,p.w];requestRender();}}
      else if(drag.mode==='ell'){const p=pickF(v,e);if(p&&v.tmpE){v.tmpE.b=[p.u,p.w];requestRender();}}
      else if(drag.mode==='pen'){const p=pickF(v,e);if(p&&v.tmpP){const l=v.tmpP[v.tmpP.length-1];if(Math.hypot(p.u-l[0],p.w-l[1])>.35)v.tmpP.push([p.u,p.w]);requestRender();}}
      else if(drag.mode==='sph'){const p=pickF(v,e);if(p&&v.tmpS){const gg=geo[v.id](vol);v.tmpS.r=Math.hypot((p.u-v.tmpS.u)*gg.pw,(p.w-v.tmpS.w)*gg.ph);requestRender();}}
      else if(drag.mode==='wl'){const rg=Math.max(1e-6,vol.hmax-vol.hmin),sens=rg/400;setWL(clamp(drag.ww+dx*sens,rg/2000,rg*2),drag.wl+dy*sens);}
      else if(drag.mode==='zoom'){zoomAt(v,Math.exp(-(e.clientY-drag.y)*.01),v.cv.width/2,v.cv.height/2);drag.y=e.clientY;}
      else if(drag.mode==='pan'){v.panx=drag.px+dx*k;v.pany=drag.py+dy*k;requestRender();}
      else if(drag.mode==='align'){
        if(S.ov&&v.g){const gg=geo[v.id](vol),[du,dw]=v.g.T.idir((e.clientX-drag.lx)*k,(e.clientY-drag.ly)*k);nudgeView(v.id,du*gg.pw,dw*gg.ph);}
        drag.lx=e.clientX;drag.ly=e.clientY;
      }
      return;
    }
    if(v.rtmp&&(S.tool==='ang'||S.tool==='cobb'))radMove(v,e,false);
    {const [X,Y]=cvXY(v,e);el.style.cursor=(v.hits||[]).some(o=>X>=o.x0&&X<=o.x1&&Y>=o.y0&&Y<=o.y1)?'pointer':((S.tool==='cross'||S.tool==='obl')&&(v.oblHandles||[]).some(h=>Math.hypot(X-h.x,Y-h.y)<=h.r))?'grab':S.tool==='erase'?'cell':'';}
    const p=pick(v,e);
    if(!p){$('#probe').textContent='';if(typeof hideRtTip==='function')hideRtTip();return;}
    const ov=ovValueAt(p.c);
    const extra=typeof multiProbeText==='function'?multiProbeText(p.c):'';
    $('#probe').textContent=`${v.name}  ·  x ${p.c[0]}  y ${p.c[1]}  kesit ${p.c[2]+1}  ·  ${S.cur.vol.color?'parlaklık':'değer'} ${fmt(volAt(S.cur.vol,p.c))}${unitOf(S.cur.vol)}${ov==null?'':'  ·  bindirme '+fmt(ov)+unitOf(S.ov.vol)}${extra}`;
    if(typeof rtHoverMove==='function')rtHoverMove(v,e);
    if(typeof v15HoverMove==='function')v15HoverMove(v,e,p);
  });
  el.addEventListener('pointerleave',()=>{if(typeof hideRtTip==='function')hideRtTip();});
  const up=e=>{
    if(typeof v15PointerUp==='function')v15PointerUp(v,e);
    if(drag&&drag.mode==='ruler'&&v.tmp){
      if(rulerLen(v.id,S.cur.vol,v.tmp)>0.3){if(typeof pushUndo==='function')pushUndo('Cetvel');S.cur.rulers.push(v.tmp);renderRulers();}
      v.tmp=null;requestRender();
    }
    if(drag&&drag.mode==='ell'&&v.tmpE){finishEllipse(v);}
    if(drag&&drag.mode==='pen'&&v.tmpP){finishPen(v);}
    if(drag&&drag.mode==='sph'&&v.tmpS){finishSphere(v);}
    if(drag&&(drag.mode==='ang'||drag.mode==='cobb'||drag.mode==='rec'||drag.mode==='note'))radUp(v);
    if(drag&&drag.mode==='mag'){v.lens=null;requestRender();}
    ptrs.delete(e.pointerId);if(!ptrs.size||(drag&&drag.mode==='pinch'))drag=null;};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{
    if(typeof hideRtTip==='function')hideRtTip();
    if(!S.cur)return;e.preventDefault();S.active=v.id;
    if(e.ctrlKey||e.metaKey||S.cur.wsi){const r=el.getBoundingClientRect(),k=el.width/r.width;zoomAt(v,e.deltaY<0?1.2:1/1.2,(e.clientX-r.left)*k,(e.clientY-r.top)*k);}
    else step(v,e.deltaY>0?1:-1);
  },{passive:false});
  $('#rg-'+v.id).oninput=e=>{if(typeof hideRtTip==='function')hideRtTip();S.c[v.d]=+e.target.value;syncUI();requestRender();};
});
function setTool(t){
  S.tool=t;document.querySelectorAll('.tool').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===t));
  const mb=$('#moreBtn');if(mb)mb.classList.toggle('on',!!document.querySelector(`#moreMenu .tool[data-tool="${t}"]`));
  /* çizim araçları 3 kesit görünümünde çalışır: ızgaradaysa seçili kutunun serisi 3 kesitte açılır */
  VIEWS.forEach(v=>{v.rtmp=null;v.lens=null;});
  if(['mark','ell','sph','pen','erase','ang','cobb','rec','note','grow','obl','spine'].includes(t)&&S.mode==='grid'&&S.grid){const c=S.grid.cells[S.grid.sel];if(c&&c.vol){openInMPR(S.grid.sel);setStatus('Seri 3 kesit görünümünde açıldı. Şimdi çizebilirsiniz.');}}
  if(t==='pen'&&S.mode==='mpr'&&S.main!=='ax'){S.main='ax';layout();}
}
function cvXY(v,e){const r=v.cv.getBoundingClientRect(),k=v.cv.width/r.width;return [(e.clientX-r.left)*k,(e.clientY-r.top)*k];}
function eraseAt(v,e){
  const [X,Y]=cvXY(v,e),sh=(v.shapes||[]).slice().reverse().find(o=>!o.dead&&o.test(X,Y));
  if(!sh)return false;sh.dead=true;sh.del();requestRender();return true;
}
/* seçili araca tekrar basınca kapanır, varsayılan Çapraz araca dönülür */
document.querySelectorAll('.tool').forEach(b=>b.onclick=()=>{const t=b.dataset.tool;setTool(S.tool===t&&t!=='cross'?'cross':t);if(b.closest('#moreMenu')){const mm=$('#moreMenu'),mb=$('#moreBtn');if(mm&&!mm.hidden){mm.hidden=true;if(mb)mb.setAttribute('aria-expanded','false');}}});
const touchUI=matchMedia('(pointer:coarse)').matches;
$('#lite').checked=touchUI;
$('#advBtn').onclick=()=>{const o=$('#adv').classList.toggle('open');$('#advBtn').setAttribute('aria-expanded',o);$('#advBtn').classList.toggle('on',o);if(o){const mm=$('#moreMenu');if(mm&&!mm.hidden){mm.hidden=true;const mb=$('#moreBtn');if(mb)mb.setAttribute('aria-expanded','false');}}try{localStorage.setItem('dicomAdvOpen',o?'1':'0');}catch(_){}};
/* --- V.10.3: Mobil platform algılama (iPhone / iOS Safari vs Samsung Galaxy / Android One UI) --- */
(function initMobPlatform(){
  const ua=navigator.userAgent||'',de=document.documentElement;
  const isIOS=/iPhone|iPod/i.test(ua)||(/iPad|Macintosh/i.test(ua)&&navigator.maxTouchPoints>1&&Math.min(screen.width,screen.height)<=500);
  const isSamsung=/SM-|Samsung|SamsungBrowser|Galaxy/i.test(ua);
  const isAndroid=/Android/i.test(ua);
  de.classList.remove('mob-ios','mob-samsung','mob-android');
  if(isIOS)de.classList.add('mob-ios');
  else if(isSamsung)de.classList.add('mob-samsung','mob-android');
  else if(isAndroid)de.classList.add('mob-android');
  const st=document.getElementById('status');
  if(st)st.addEventListener('click',()=>{if(typeof DESK==='undefined'||!DESK.matches)st.classList.toggle('exp');});
  if(isIOS){
    const addM=(n,c)=>{if(!document.querySelector(`meta[name="${n}"]`)){const m=document.createElement('meta');m.name=n;m.content=c;document.head.appendChild(m);}};
    addM('apple-mobile-web-app-capable','yes');
    addM('apple-mobile-web-app-status-bar-style','black-translucent');
  }
})();
try{if(localStorage.getItem('dicomAdvOpen')==='1'&&matchMedia('(min-width:721px)').matches){$('#adv').classList.add('open');$('#advBtn').setAttribute('aria-expanded',true);$('#advBtn').classList.add('on');}}catch(_){}
$('#zIn').onclick=()=>zoomAll(1.25);$('#zOut').onclick=()=>zoomAll(.8);
$('#zReset').onclick=()=>{resetOrient();if(S.mode==='grid'){gridZoom(0);return;}VIEWS.forEach(v=>{v.zoom=1;v.panx=0;v.pany=0;});requestRender();};
$('#preset').onchange=e=>applyPreset(e.target.value);
$('#wwR').oninput=e=>setWL(+e.target.value,S.wl);$('#wlR').oninput=e=>setWL(S.ww,+e.target.value);
$('#wwN').onchange=e=>setWL(+e.target.value||1,S.wl);$('#wlN').onchange=e=>setWL(S.ww,+e.target.value||0);
$('#inv').onchange=e=>{S.invert=e.target.checked;requestRender();};
function toggleZen(force){
  const on=force!==undefined?!!force:!document.body.classList.contains('zenMode');
  document.body.classList.toggle('zenMode',on);
  if($('#zenBtn'))$('#zenBtn').setAttribute('aria-pressed',String(on));
  if(on){
    if($('#moreMenu'))$('#moreMenu').hidden=true;
    if($('#adv'))$('#adv').classList.remove('open');
  }
  layout();requestRender();
  setTimeout(()=>{layout();requestRender();},40);
}
if($('#zenBtn'))$('#zenBtn').onclick=()=>toggleZen();
if($('#zenExit'))$('#zenExit').onclick=()=>toggleZen(false);
const THEME_META={dark:'#0d1013',black:'#000000',navy:'#080d16',light:'#f1f5f9'};
function applyTheme(t,skipStore){
  const v=THEME_META[t]?t:'black';
  if(v!=='light')S._lastDarkTheme=v;
  if(v==='dark')document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme',v);
  const mt=document.querySelector('meta[name="theme-color"]');if(mt)mt.setAttribute('content',THEME_META[v]);
  if($('#themeSel'))$('#themeSel').value=v;
  const tb=$('#themeTopBtn');
  if(tb){tb.textContent=v==='light'?'🌙':'☀️';tb.setAttribute('aria-pressed',String(v==='light'));}
  if(!skipStore){try{localStorage.setItem('dicomTheme',v);}catch(_){}}
}
try{const st=localStorage.getItem('dicomTheme');applyTheme(st&&THEME_META[st]?st:'black',true);}catch(_){applyTheme('black',true);}
if($('#themeSel'))$('#themeSel').onchange=e=>applyTheme(e.target.value);
addEventListener('keydown',e=>{
  if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||!S.cur)return;
  const k=e.key.toLowerCase(),m={c:'cross',w:'wl',s:'scroll',z:'zoom',p:'pan',r:'ruler',m:'mark',a:'align',e:'ell',k:'sph',d:'pen',x:'erase',q:'ang',j:'cobb',l:'rec',t:'note',b:'mag',h:'grow',o:'obl',v:'spine'};
  if(m[k]){if(k==='a'&&$('#alignBtn').hidden)return;setTool(m[k]);}
  else if(k==='f'){e.preventDefault();toggleZen();}
  else if(k==='escape'&&document.body.classList.contains('zenMode')&&[...document.querySelectorAll('.welcome')].every(w=>w.hidden)){toggleZen(false);}
  else if(k==='i'){S.invert=!S.invert;$('#inv').checked=S.invert;requestRender();}
  else if(k===' '){e.preventDefault();toggleCine();}
  else if(k==='+'||k==='=')zoomAll(1.25);else if(k==='-')zoomAll(.8);else if(k==='0')$('#zReset').click();
  else if(k==='arrowup'||k==='arrowdown'){e.preventDefault();if(S.mode==='grid')stepCell(k==='arrowup'?1:-1);else step(VIEWS.find(v=>v.id===S.active),k==='arrowup'?1:-1);}
});

/* --- dosya yükleme + otomatik PET/BT füzyonu --- */
const READ_HELP='Dosya okunamadı. Sayfa Dosyalar uygulamasının önizlemesinde açıldıysa tarayıcı seçilen dosyaya erişemez. Sayfayı tarayıcıda (Safari, Chrome) web adresinden ya da indirilen dosyadan açın.';
async function readFileBuf(f){
  try{return await f.arrayBuffer();}catch(_){}
  try{return await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsArrayBuffer(f);});}catch(_){}
  try{
    const CH=4<<20,out=new Uint8Array(f.size);
    for(let o=0;o<f.size;o+=CH)out.set(new Uint8Array(await f.slice(o,o+CH).arrayBuffer()),o);
    return out.buffer;
  }catch(_){}
  throw new Error(READ_HELP);
}
/* aynı seride aynı konumda birden fazla kesit varsa (difüzyon b değerleri, dinamik zaman noktaları, ekolar, Dixon türleri)
   seri, tekrarı gideren ilk etikete göre alt serilere ayrılır */
const SPLIT_KEYS=[
  ['stack',e=>e.m.stackId!=null&&e.m.stackId!==''?String(e.m.stackId):'',v=>'Stack '+v],
  ['b',e=>{if(e.m.bval!=null)return String(e.m.bval);const t=e.m.tags;for(const k of [0x00189087,0x0019100C,0x00431039]){const x=t&&t.get(k);if(x&&x.v&&x.v.length)return String(parseFloat(x.v[0]));}return '';},v=>'b='+v],
  ['t',e=>{if(e.m.tempPos!=null)return String(e.m.tempPos);const x=e.m.tags&&e.m.tags.get(0x00200100);return x&&x.v?String(x.v[0]):'';},v=>'t'+v],
  ['acq',e=>{const x=e.m.tags&&e.m.tags.get(0x00200012);return x&&x.v?String(x.v[0]):'';},v=>'#'+v],
  ['echo',e=>{const x=e.m.tags&&e.m.tags.get(0x00180086);return x&&x.v?String(x.v[0]):'';},v=>'E'+v],
  ['te',e=>{if(e.m.echo!=null)return String(e.m.echo);const x=e.m.tags&&e.m.tags.get(0x00180081);return x&&x.v?String(parseFloat(x.v[0])):'';},v=>'TE '+v],
  ['type',e=>{if(e.m.frameType)return e.m.frameType;const x=e.m.tags&&e.m.tags.get(0x00080008);return x&&x.v?x.v.slice(2).join('\\'):'';},v=>v],
  ['tt',e=>{const x=e.m.tags&&e.m.tags.get(0x00181060);return x&&x.v?String(parseFloat(x.v[0])):'';},v=>'TT '+v],
  ['ti',e=>{const x=e.m.tags&&e.m.tags.get(0x00180082);return x&&x.v?String(parseFloat(x.v[0])):'';},v=>'TI '+v]];
function orientTag(iop){
  if(!iop||iop.length<6)return '';
  const r=iop.slice(0,3),c=iop.slice(3,6),n=[r[1]*c[2]-r[2]*c[1],r[2]*c[0]-r[0]*c[2],r[0]*c[1]-r[1]*c[0]];
  const ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);
  if(az>0.92)return 'Ax';if(ay>0.92)return 'Cor';if(ax>0.92)return 'Sag';
  return 'Obl';
}
function splitDupSeries(groups){
  /* 0) Birden çok plan/klasörden gelen aynı SOPInstanceUID (+ kare) kopyalarını tekilleştir */
  for(const [key,es] of groups.entries()){
    if(es.length<2)continue;
    const seen=new Set(),dedup=[];
    for(const e of es){
      const su=e.m.sopUid;
      if(!su){dedup.push(e);continue;}
      const k=su+'|'+(e.fi||0);
      if(seen.has(k))continue;
      seen.add(k);dedup.push(e);
    }
    if(dedup.length<es.length)groups.set(key,dedup);
  }
  /* 1) Geometrik olarak karışık yönelimli (IOP > ~1.1° farklı) veya çoklu StackID'li serileri ayır */
  for(const [key,es] of [...groups.entries()]){
    if(es.length<2)continue;
    const clusters=[];
    for(const e of es){
      const iop=e.m.iop;
      let hit=null;
      if(iop&&iop.length>=6){
        for(const cl of clusters){
          if(!cl.iop)continue;
          const d1=iop[0]*cl.iop[0]+iop[1]*cl.iop[1]+iop[2]*cl.iop[2];
          const d2=iop[3]*cl.iop[3]+iop[4]*cl.iop[4]+iop[5]*cl.iop[5];
          if(d1>=0.9998&&d2>=0.9998){hit=cl;break;}
        }
        if(!hit){hit={iop,es:[]};clusters.push(hit);}
      }else{
        hit=clusters.find(cl=>!cl.iop);
        if(!hit){hit={iop:null,es:[]};clusters.push(hit);}
      }
      hit.es.push(e);
    }
    if(clusters.length>1){
      groups.delete(key);
      clusters.sort((a,b)=>b.es.length-a.es.length);
      clusters.forEach((cl,i)=>{
        const g=cl.es;
        g.subLabel=`${orientTag(cl.iop)||'Yön'} #${i+1}`;
        g.subOrder=i+1;g.mixedOrient=true;
        groups.set(key+'|ori='+i,g);
      });
    }
  }
  /* 2) Aynı seride farklı StackID'ler varsa ayır */
  for(const [key,es] of [...groups.entries()]){
    const by=new Map();
    for(const e of es){const v=e.m.stackId!=null&&e.m.stackId!==''?String(e.m.stackId):'';if(!by.has(v))by.set(v,[]);by.get(v).push(e);}
    if(by.size>1&&!(by.size===2&&by.has('')&&by.get('').length===es.length)){
      groups.delete(key);
      let idx=0;
      for(const [v,g] of by.entries()){
        idx++;g.subLabel=(es.subLabel?es.subLabel+' · ':'')+(v?'Stack '+v:'Stack ?');
        g.subOrder=(es.subOrder||0)*10+idx;if(es.mixedOrient)g.mixedOrient=true;
        groups.set(key+'|stk='+v,g);
      }
    }
  }
  /* 3) Aynı konumda yinelenen kesitleri (b değeri, zaman fazı, eko, Dixon) ayır */
  const posKey=e=>e.m.ipp?e.m.ipp.map(x=>Math.round(x*100)).join(',')+'|'+(e.m.frames&&e.m.frames.length>1?e.fi:0):null;
  const dups=es=>{const seen=new Set();let d=0;for(const e of es){const k=posKey(e);if(k==null)return 0;if(seen.has(k))d++;else seen.add(k);}return d;};
  for(const [key,es] of [...groups.entries()]){
    const d0=dups(es);if(!d0)continue;
    let best=null;
    for(const [id,fn,lab] of SPLIT_KEYS){
      const by=new Map();for(const e of es){const v=fn(e);if(!by.has(v))by.set(v,[]);by.get(v).push(e);}
      if(by.size<2)continue;
      const left=[...by.values()].reduce((a,g)=>a+dups(g),0);
      if(left<d0&&(!best||left<best.left))best={id,by,lab,left};
      if(left===0)break;
    }
    if(!best)continue;
    groups.delete(key);
    const vals=[...best.by.keys()].sort((a,b)=>{const x=parseFloat(a),y=parseFloat(b);return isFinite(x)&&isFinite(y)?x-y:String(a).localeCompare(String(b));});
    vals.forEach((v,i)=>{const g=best.by.get(v);const lb=v===''?'?':best.lab(v);g.subLabel=es.subLabel?es.subLabel+' · '+lb:lb;g.subOrder=(es.subOrder||0)*100+i+1;if(es.mixedOrient)g.mixedOrient=true;groups.set(key+'|'+best.id+'='+v,g);});
  }
}
const SKIP_EXT=/\.(exe|dll|msi|bat|cmd|sh|app|dmg|jpg|jpeg|png|gif|bmp|ico|webp|svg|pdf|htm|html|css|js|xml|txt|rtf|doc|docx|xls|xlsx|ppt|pptx|inf|ini|lnk|url|jar|class|mp4|avi|mov|wmv|mp3|wav|ttf|otf|woff2?|log|md|json|cfg|so|dylib|chm|hlp|ocx|cpl|scr|sys|drv|cur|ani|pdb)$/i;
const SKIP_DIR=/^(__MACOSX|\..*|jre|java|help|html|docs|autorun)$/i;
const SKIP_META=/(^|\/)(__MACOSX|\.DS_Store|DICOMDIR$|Thumbs\.db$|desktop\.ini$|autorun\.inf$)/i;

/* --- V.10.4: Çok çekirdekli Web Worker DICOM havuzu (izin yoksa ana iş parçacığına sorunsuz düşer) --- */
window.__dcmWorkerStats={workers:0,workerParsed:0,mainParsed:0,fallback:false};
const dcmPool=(()=>{
  let workers=[],url='',disabled=false,nextId=1,idleT=0;
  const q=[],inflight=new Map();
  const clearIdle=()=>{if(idleT){clearTimeout(idleT);idleT=0;}};
  const armIdle=()=>{clearIdle();if(workers.length)idleT=setTimeout(shutdown,30000);};
  function shutdown(){
    clearIdle();
    workers.forEach(s=>{try{s.w.terminate();}catch(_){}});
    workers=[];
    if(url){try{URL.revokeObjectURL(url);}catch(_){}url='';}
    window.__dcmWorkerStats.workers=0;
  }
  function failAll(){
    disabled=true;window.__dcmWorkerStats.fallback=true;
    const pending=[...inflight.values(),...q];
    inflight.clear();q.length=0;
    shutdown();
    pending.forEach(t=>t.res({fallback:true}));
  }
  function pump(){
    for(const s of workers){
      if(s.busy||!q.length)continue;
      const t=q.shift();
      s.busy=true;s.curId=t.id;
      inflight.set(t.id,t);
      try{
        if(t.op==='frame'){
          s.w.postMessage({id:t.id,op:'frame',buf:t.buf,info:t.info,ts:t.ts},[t.buf]);t.buf=null;
        }else{
          s.w.postMessage({id:t.id,buf:t.buf,lite:t.lite},[t.buf]);t.buf=null;
        }
      }catch(_){
        s.busy=false;s.curId=0;inflight.delete(t.id);
        t.res({fallback:true});
        failAll();return;
      }
    }
    if(!inflight.size&&!q.length)armIdle();
  }
  function ensure(){
    if(disabled)return false;
    if(workers.length)return true;
    if(typeof Worker!=='function'||typeof Blob!=='function'||typeof URL==='undefined'||!URL.createObjectURL){disabled=true;window.__dcmWorkerStats.fallback=true;return false;}
    const el=document.getElementById('dcmCore');
    if(!el||!el.textContent){disabled=true;window.__dcmWorkerStats.fallback=true;return false;}
    const cores=navigator.hardwareConcurrency||4;
    const mob=typeof DESK!=='undefined'?!DESK.matches:matchMedia('(max-width:720px)').matches;
    const n=Math.max(2,Math.min(mob?4:6,cores>2?cores-1:2));
    const boot=`\nself.onmessage=async e=>{\n  const {id,op,buf,lite,info,ts}=e.data;\n  try{\n    if(op==='frame'){\n      const f=await decodeOneCompressedFrame(new Uint8Array(buf),info,ts);\n      const xf=(f&&f.buffer instanceof ArrayBuffer)?[f.buffer]:[];\n      self.postMessage({id,ok:true,frame:f},xf);\n      return;\n    }\n    const m=await parseDicom(buf);\n    let liteApplied=false;\n    if(lite&&!m.rtstruct&&!m.rtplan&&!m.rtrecord&&!m.portal&&!m.pdf&&!m.sr&&!m.reg&&!m.seg&&!m.gsps&&!m.waveform&&!m.video&&!m.mesh&&!m.ko&&downsample2(m))liteApplied=true;\n    const xfer=new Set();\n    if(m.rawVol&&m.rawVol.buffer instanceof ArrayBuffer)xfer.add(m.rawVol.buffer);\n    if(m.frames)m.frames.forEach(f=>{if(f&&f.buffer instanceof ArrayBuffer)xfer.add(f.buffer);});\n    if(m.portal&&m.portal.data&&m.portal.data.buffer instanceof ArrayBuffer)xfer.add(m.portal.data.buffer);\n    if(m.pdf&&m.pdf.bytes&&m.pdf.bytes.buffer instanceof ArrayBuffer)xfer.add(m.pdf.bytes.buffer);\n    self.postMessage({id,ok:true,m,liteApplied},[...xfer]);\n  }catch(err){\n    const msg=err&&err.message?err.message:String(err);\n    if(msg==='__NEED_MAIN__')self.postMessage({id,ok:false,needMain:true,buf},[buf]);\n    else self.postMessage({id,ok:false,err:msg});\n  }\n};\n`;
    try{
      url=URL.createObjectURL(new Blob([el.textContent,boot],{type:'text/javascript'}));
      for(let i=0;i<n;i++){
        const w=new Worker(url);
        const slot={w,busy:false,curId:0};
        w.onmessage=ev=>{
          const d=ev.data,t=inflight.get(d.id);
          slot.busy=false;slot.curId=0;inflight.delete(d.id);
          if(t)t.res(d);
          pump();
        };
        w.onerror=ev=>{try{ev.preventDefault();}catch(_){}failAll();};
        w.onmessageerror=()=>failAll();
        workers.push(slot);
      }
      window.__dcmWorkerStats.workers=workers.length;
      return true;
    }catch(_){
      failAll();return false;
    }
  }
  async function decodeFrame(bytes,info,ts){
    /* Katman 2: Yedekli paralel kare çözücü — Worker hata verirse ana iş parçacığına düşer */
    const rawCopy=bytes.slice();
    if(ensure()){
      try{
        clearIdle();
        const id=nextId++;
        const ab=bytes.buffer.byteLength===bytes.byteLength&&bytes.byteOffset===0?bytes.buffer:bytes.slice().buffer;
        const r=await new Promise(res=>{q.push({op:'frame',id,buf:ab,info,ts,res});pump();});
        if(r&&r.ok&&r.frame){window.__dcmWorkerStats.parallelFrames=(window.__dcmWorkerStats.parallelFrames||0)+1;return r.frame;}
      }catch(_){}
    }
    return decodeOneCompressedFrame(rawCopy,info,ts);
  }
  async function finishDeferred(m,liteOn){
    if(m&&m.pendingFrags&&m.pendingFrags.length){
      const frags=m.pendingFrags;m.pendingFrags=null;
      const decoded=await Promise.all(frags.map(fb=>decodeFrame(fb,m.info,m.ts)));
      for(const f of decoded)m.frames.push(f);
    }
    const liteApplied=!!(liteOn&&!m.rtstruct&&!m.rtplan&&!m.rtrecord&&!m.portal&&!m.pdf&&!m.sr&&!m.reg&&!m.seg&&!m.gsps&&!m.waveform&&!m.video&&!m.mesh&&!m.ko&&downsample2(m));
    return {m,liteApplied};
  }
  async function parse(entry,liteOn,useWorker){
    const buf=await entry.read();
    if(useWorker&&ensure()){
      clearIdle();
      const id=nextId++;
      const r=await new Promise(res=>{q.push({id,buf,lite:liteOn,res});pump();});
      if(r&&r.ok){window.__dcmWorkerStats.workerParsed++;return {m:r.m,liteApplied:!!r.liteApplied};}
      if(r&&r.needMain&&r.buf){
        window.__dcmWorkerStats.mainParsed++;
        const m=await parseDicom(r.buf,{deferFrames:false});
        return finishDeferred(m,liteOn);
      }
      if(r&&r.fallback){
        /* Worker güvenlik/CSP engeli: veriyi kaybetmeden ana iş parçacığında yeniden oku ve çöz */
        const b2=await entry.read();
        window.__dcmWorkerStats.mainParsed++;
        const m=await parseDicom(b2,{deferFrames:false});
        return finishDeferred(m,liteOn);
      }
      throw new Error((r&&r.err)||'DICOM dosyası okunamadı');
    }
    window.__dcmWorkerStats.mainParsed++;
    const m=await parseDicom(buf,{deferFrames:!disabled&&ensure()});
    return finishDeferred(m,liteOn);
  }
  return {parse,decodeFrame,count:()=>workers.length,canUse:()=>!disabled,shutdown};
})();

async function loadFiles(list,opts){
  const picked=[...list];if(!picked.length)return;
  const cdMode=!!(opts&&opts.cd);
  const files=[];let zipErr='';
  setStatus('Dosyalar hazırlanıyor');
  const skipPath=p=>{
    const clean=String(p||'').replace(/\\/g,'/').replace(/;\d+$/,'');
    if(SKIP_META.test(clean)||SKIP_EXT.test(clean))return true;
    const parts=clean.split('/');
    for(let i=0;i<parts.length-1;i++)if(SKIP_DIR.test(parts[i]))return true;
    return false;
  };
  const skipName=n=>skipPath(n);
  let dicomdir=0;
  const ARCH_RE=/\.(zip|7z|rar|tar|tgz|tbz2?|txz|iso|udf|img|isz|cso|nrg|mdf|cab|lha|lzh|gz|bz2|xz|lzma)$/i;
  const expandOne=async(item,depth)=>{
    let rf=(item instanceof File)?item:(item&&item.rawFile instanceof File?item.rawFile:null);
    const fname=String((item&&item.name)||(rf&&rf.name)||'').replace(/;\d+$/,'');
    const relNm=String((item&&(item.webkitRelativePath||item._rel||item.rel))||fname).replace(/;\d+$/,'');
    /* CD / Klasör (showDirectoryPicker) içinden gelen arşiv/ISO sarmalayıcılarında gerçek File nesnesini sıfır-RAM ile al */
    if(!rf&&item&&typeof item.getFile==='function'&&(ARCH_RE.test(fname)||!/\.[^./]+$/.test(fname)||/\.bin$/i.test(fname))){
      try{rf=await item.getFile();item.rawFile=rf;}catch(_){}
    }
    if(rf&&rf.size===0)return;
    const getBytes=async()=>rf?await readFileBuf(rf):(item&&typeof item.read==='function'?await item.read():null);
    const fsize=rf?rf.size:(item&&item.size)||0;

    /* 1) Sıfır-RAM UDF / ISO-9660 / Joliet / RockRidge (zisofs) / UltraISO .isz / .cso / .iso.gz / CD kalıbı okuyucu */
    const maybeDisc=typeof probeAndReadDiscImage==='function'&&(
      /\.(iso|udf|img|isz|cso|nrg|mdf)$/i.test(fname)||/\.iso\.gz$/i.test(fname)||
      (depth===0&&(rf||item)&&(!/\.[^./]+$/.test(fname)||/\.bin$/i.test(fname))&&(fsize>=36864||!rf))
    );
    if(maybeDisc){
      try{
        setStatus(TX('Arşiv açılıyor')+': '+fname);await tick();
        const srcObj=rf||await getBytes();
        const discEs=srcObj?await probeAndReadDiscImage(srcObj,fname):null;
        if(discEs&&discEs.length){
          let n=0;
          for(const en of discEs){
            const cleanRel=String(en.rel||en.name||'').replace(/;\d+$/,'');
            const baseNm=cleanRel.split('/').pop();
            if(/(^|\/)DICOMDIR$/i.test(cleanRel)){dicomdir++;continue;}
            if(skipPath(cleanRel)||cleanRel.endsWith('/'))continue;
            if(depth<2&&ARCH_RE.test(baseNm)&&!/\.nii\.gz$/i.test(baseNm)){
              await expandOne({name:baseNm,rel:cleanRel,size:en.size,read:en.read},depth+1);
              n++;
            }else{
              files.push({name:baseNm,rel:cleanRel,read:en.read});
              n++;
            }
          }
          if(!n&&!zipErr)zipErr=`${fname}: ${TX('Arşivde okunacak dosya bulunamadı.')}`;
          return;
        }
      }catch(err){
        if(/\.(isz|cso)$/i.test(fname)){zipErr=`${fname}: ${TX(err.message)}`;return;}
      }
      /* probeAndReadDiscImage eşleşmediyse: gerçek .iso uzantılı <=1.5 GB dosyada libarchive yedeğine düş, uzantısız dosyada normal DICOM yoluna devam et */
      if(!/\.(iso|udf|img|isz|cso|nrg|mdf)$/i.test(fname)&&!/\.iso\.gz$/i.test(fname)){
        /* uzantısız veya .bin dosya optik disk değilmiş; aşağıda diğer arşiv imzalarını veya DICOM'u dene */
      }else if(fsize>1610612736){
        zipErr=`${fname}: ${TX('Disk kalıbı okunamadı veya desteklenmeyen dosya sistemi içeriyor.')}`;return;
      }
    }

    /* 2) Uzantısız dosyada ZIP / RAR / 7Z / GZIP sihirli bayt (magic header) kontrolü */
    let magicExt='';
    if(!/\.[^./]+$/.test(fname)&&(rf|| (item&&typeof item.read==='function'))){
      try{
        const h8=rf?new Uint8Array(await rf.slice(0,8).arrayBuffer()):new Uint8Array(await getBytes(),0,8);
        if(h8.length>=4&&h8[0]===0x50&&h8[1]===0x4B&&h8[2]===0x03&&h8[3]===0x04)magicExt='.zip';
        else if(h8.length>=6&&h8[0]===0x37&&h8[1]===0x7A&&h8[2]===0xBC&&h8[3]===0xAF&&h8[4]===0x27&&h8[5]===0x1C)magicExt='.7z';
        else if(h8.length>=4&&h8[0]===0x52&&h8[1]===0x61&&h8[2]===0x72&&h8[3]===0x21)magicExt='.rar';
        else if(h8.length>=2&&h8[0]===0x1F&&h8[1]===0x8B)magicExt='.gz';
      }catch(_){}
    }
    const testNm=magicExt?(fname+magicExt):fname;

    if(/\.zip$/i.test(testNm)||(rf&&(rf.type==='application/zip'||rf.type==='application/x-zip-compressed'))){
      try{
        const zList=zipEntries(await getBytes());
        for(const en of zList){
          const clean=en.name.replace(/;\d+$/,'');
          if(skipPath(clean)||clean.endsWith('/'))continue;
          const bnm=clean.split('/').pop();
          if(depth<2&&/\.(iso|udf|img|isz|cso|zip|rar|7z|tar|tgz)$/i.test(bnm))await expandOne({name:bnm,rel:clean,read:en.read},depth+1);
          else files.push({name:bnm,rel:clean,read:en.read});
        }
      }catch(err){zipErr=`${fname}: ${err.message}`;}
    }else if(/\.7z$/i.test(testNm)){
      try{
        const sList=await sevenZipEntries(await getBytes());
        for(const en of sList){
          const clean=en.name.replace(/;\d+$/,'');
          if(skipPath(clean)||clean.endsWith('/'))continue;
          const bnm=clean.split('/').pop();
          if(depth<2&&/\.(iso|udf|img|isz|cso|zip|rar)$/i.test(bnm))await expandOne({name:bnm,rel:clean,read:en.read},depth+1);
          else files.push({name:bnm,rel:clean,read:en.read});
        }
      }catch(err){zipErr=`${fname}: ${err.message}`;}
    }else if(/\.(rar|tar|tgz|tbz2?|txz|iso|cab|lha|lzh)$/i.test(testNm)||/\.tar\.(gz|bz2|xz|lzma)$/i.test(testNm)||(/\.(bz2|xz|lzma)$/i.test(testNm))){
      if(fsize>1610612736){zipErr=`${fname}: ${TX('Arşiv 1,5 GB sınırını aşıyor; önce klasöre çıkarıp klasörü açın.')}`;return;}
      try{setStatus(TX('Arşiv açılıyor')+': '+fname);await tick();
        const es=await laEntries(await getBytes());let n=0;
        for(const en of es){
          const clean=en.name.replace(/;\d+$/,'');
          if(skipPath(clean)||clean.endsWith('/'))continue;
          const bnm=clean.split('/').pop();
          if(depth<2&&/\.(iso|udf|img|isz|cso|zip)$/i.test(bnm)){await expandOne({name:bnm,rel:clean,read:en.read},depth+1);n++;}
          else{files.push({name:bnm,rel:clean,read:en.read});n++;}
        }
        if(es.length&&es[0].encSkipped)zipErr=`${fname}: ${TX('Şifreli dosyalar atlandı.')}`;
        if(!n&&!zipErr)zipErr=`${fname}: ${TX('Arşivde okunacak dosya bulunamadı.')}`;}
      catch(err){zipErr=`${fname}: ${TX(err.message)}`;}
    }else if(/\.nii(\.gz)?$/i.test(fname)){
      files.push({name:fname,read:getBytes,isNifti:true});
    }else if(/\.gz$/i.test(testNm)){
      try{const buf=await getBytes();let es=[];try{es=await laEntries(buf);}catch(_){}
        if(es.length){
          for(const en of es){
            const clean=en.name.replace(/;\d+$/,'');
            if(!skipPath(clean)&&!clean.endsWith('/'))files.push({name:clean.split('/').pop(),rel:clean,read:en.read});
          }
        }else{
          const d=await gunzipBuf(buf);
          const innerNm=fname.replace(/\.gz$/i,'')||('dosya_'+files.length);
          if(depth<2&&/\.(iso|udf|img|tar)$/i.test(innerNm))await expandOne({name:innerNm,size:d.byteLength,read:async()=>d},depth+1);
          else files.push({name:innerNm,read:async()=>d});
        }
      }catch(err){zipErr=`${fname}: ${TX(err.message)}`;}
    }else if(skipPath(relNm)){
      if(/(^|\/)DICOMDIR$/i.test(relNm))dicomdir++;
    }else if(item&&typeof item.read==='function'&&!(item instanceof File)){
      files.push(Object.assign({},item,{name:fname}));
    }else if(rf){
      files.push({name:fname,read:()=>readFileBuf(rf),rawFile:rf});
    }
  };
  for(const f of picked)await expandOne(f,0);
  if(!files.length){
    if(dicomdir&&!zipErr){setStatus(TX('DICOMDIR tek başına açılmaz; CD / DVD düğmesine basıp CD sürücüsünü (ya da DICOM klasörünü) seçin.'),true);return;}
    setStatus(zipErr||'Seçilen dosyalarda okunacak içerik bulunamadı.',true);return;
  }
  /* V.12.6.2: Streaming Tiled WSI (SM) sıfır-RAM ön-algılama (File + showDirectoryPicker getFile destekli) */
  const wsiMetas=[];
  if(typeof probeWsiFile==='function'){
    const candIdx=[];
    for(let i=0;i<files.length;i++){
      if(files[i].rawFile instanceof File||typeof files[i].getFile==='function')candIdx.push(i);
    }
    if(candIdx.length){
      const getRaw=async idx=>{
        if(files[idx].rawFile instanceof File)return files[idx].rawFile;
        if(typeof files[idx].getFile==='function'){
          try{const rf=await files[idx].getFile();files[idx].rawFile=rf;return rf;}catch(_){return null;}
        }
        return null;
      };
      const probeAllInit=candIdx.length<=25;
      const toProbe=[];
      if(probeAllInit){toProbe.push(...candIdx);}
      else{
        for(const i of candIdx){
          const nmI=files[i].name||'';
          if(/\.(svs|btf|ome\.tiff?)$/i.test(nmI)||(files[i].rawFile instanceof File&&files[i].rawFile.size>=16*1024*1024))toProbe.push(i);
        }
        /* showDirectoryPicker klasöründe ilk 2 dosyayı da hızlı yokla (SM ise tümünü tara) */
        if(!toProbe.length&&typeof files[candIdx[0]].getFile==='function'){
          toProbe.push(candIdx[0]);
          if(candIdx.length>1)toProbe.push(candIdx[1]);
        }
      }
      const probeAnyWsi=async rf=>{
        if(!rf)return null;
        if(typeof probeBigTiffWsi==='function'&&/\.(svs|btf|tiff?)$/i.test(rf.name||'')){
          const tLevels=await probeBigTiffWsi(rf);
          if(tLevels&&tLevels.length)return tLevels;
        }
        const wm=await probeWsiFile(rf);
        return wm?[wm]:null;
      };
      const probedSet=new Set();
      let foundAnyWsi=false;
      for(const idx of toProbe){
        probedSet.add(idx);
        const rf=await getRaw(idx);
        const wms=await probeAnyWsi(rf);
        if(wms&&wms.length){wms.forEach(wm=>wsiMetas.push({idx,wm}));foundAnyWsi=true;}
      }
      if(foundAnyWsi&&!probeAllInit){
        for(const idx of candIdx){
          if(probedSet.has(idx))continue;
          const rf=await getRaw(idx);
          const wms=await probeAnyWsi(rf);
          if(wms&&wms.length)wms.forEach(wm=>wsiMetas.push({idx,wm}));
        }
      }
      if(wsiMetas.length){
        const dropSet=new Set(wsiMetas.map(x=>x.idx));
        for(let i=files.length-1;i>=0;i--)if(dropSet.has(i))files.splice(i,1);
      }
    }
  }
  if(wsiMetas.length&&typeof buildWsiSeriesList==='function'){
    setStatus(TX('WSI piramit indeksi hazırlanıyor…'));
    const wsiSeries=await buildWsiSeriesList(wsiMetas.map(x=>x.wm));
    if(wsiSeries.length){
      const old=S.series.filter(s=>!s.sample&&!s._cdPart),have=new Set(old.map(s=>s.key));
      const added=wsiSeries.filter(s=>!have.has(s.key));
      if(added.length){
        const first=!old.length;
        if(first){S.offs={};S.ov=null;}
        S.series=[...old,...added];
        if(!files.length){
          const msg=`${added.length} WSI (SM) ${TX('serisi akışlı karo motoruyla açıldı')} (${wsiMetas.length} ${TX('dosya')}).`;
          try{await initStudies(msg,{add:!first});}catch(err){setStatus('WSI açılamadı: '+err.message,true);}
          return;
        }
      }
    }
  }
  /* V.13: MetaImage .mhd + .raw/.zraw eşleştirme (ham .raw dosyalarının hata vermemesi için) */
  const rawSidecars=new Map();
  if(files.some(f=>/\.mhd$/i.test(f.name))){
    for(let i=files.length-1;i>=0;i--){
      if(/\.(raw|zraw)$/i.test(files[i].name)){
        rawSidecars.set(files[i].name.toLowerCase(),files[i]);
        files.splice(i,1);
      }
    }
  }
  const all=[],why=new Map(),niftis=[];let ok=0,bad=0,lite=0,nrt=0,nplan=0,nrec=0,nqa=0,nfilm=0,nport=0,ndoc=0,nreg=0,nwave=0,nvid=0,nmesh=0,nko=0,nlog=0;
  setStatus(`0 / ${files.length} dosya okunuyor`);
  /* paralel okuma + çok çekirdekli Web Worker çözme; optik CD/DVD'de okuma sıralı (1) kalır */
  const liteOn=!!$('#lite').checked;
  const useW=files.length>=4&&dcmPool.canUse();
  let next=0,done=0;
  const handleParsed=(m,liteApplied)=>{
    if(m.rtstruct){if(addStructSet(m.rtstruct))nrt++;ok++;return;}
    if(m.rtplan){if(addPlan(m.rtplan))nplan++;ok++;return;}
    if(m.rtrecord){if(typeof addRTRecord==='function'&&addRTRecord(m.rtrecord))nrec++;ok++;return;}
    if(m.portal){if(typeof portalAdd==='function'&&portalAdd(m.portal))nport++;ok++;return;}
    if(m.pdf){S.docs=S.docs||[];if(!m.pdf.sop||!S.docs.some(x=>x.sop===m.pdf.sop)){S.docs.push({type:'pdf',...m.pdf});ndoc++;}ok++;return;}
    if(m.sr){S.docs=S.docs||[];if(!m.sr.sop||!S.docs.some(x=>x.sop===m.sr.sop)){S.docs.push({type:'sr',...m.sr});ndoc++;}ok++;return;}
    if(m.reg){S.regs=S.regs||[];if(!m.reg.sop||!S.regs.some(x=>x.sop===m.reg.sop)){S.regs.push(m.reg);nreg++;}ok++;return;}
    if(m.seg){if(typeof addSegSet==='function'&&addSegSet(m.seg))nrt++;ok++;return;}
    if(m.gsps){S.gsps=S.gsps||[];if(!m.gsps.sop||!S.gsps.some(x=>x.sop===m.gsps.sop)){S.gsps.push(m.gsps);ndoc++;}ok++;return;}
    if(m.waveform){S.waves=S.waves||[];if(!m.waveform.sopUid||!S.waves.some(x=>x.sopUid===m.waveform.sopUid)){S.waves.push(m.waveform);nwave++;}ok++;return;}
    if(m.video){S.videos=S.videos||[];if(!m.video.sopUid||!S.videos.some(x=>x.sopUid===m.video.sopUid)){S.videos.push(m.video);nvid++;}ok++;return;}
    if(m.mesh&&typeof parseMesh==='function'){S.meshes=S.meshes||[];S.meshes.push(parseMesh(m.mesh.raw,m.mesh.title,m.mesh.fmt));nmesh++;ok++;return;}
    if(m.ko){S.kos=S.kos||[];if(!m.ko.sop||!S.kos.some(x=>x.sop===m.ko.sop)){S.kos.push(m.ko);nko++;}ok++;return;}
    if(liteApplied)lite++;
    /* Enhanced Multi-Frame: kare başına geometri/ölçek/pencerelemeyi klasik tek-kareli dilim kayıtlarına aç */
    if(m.enhanced&&m.perFrame&&m.frames.length>=1&&m.mod!=='RTDOSE'){
      const baseInfo=Object.assign({},m.info,{nf:1});
      m.frames.forEach((d,fi)=>{
        const pf=m.perFrame[fi]||{};
        const ft=new Map(m.tags);
        ft.delete(0x52009229);ft.delete(0x52009230);ft.delete(0x00280008);
        if(pf.ipp)ft.set(0x00200032,{vr:'DS',v:pf.ipp.map(String)});
        if(pf.iop)ft.set(0x00200037,{vr:'DS',v:pf.iop.map(String)});
        if(pf.ps)ft.set(0x00280030,{vr:'DS',v:pf.ps.map(String)});
        if(pf.thick!=null)ft.set(0x00180050,{vr:'DS',v:[String(pf.thick)]});
        if(pf.slope!=null)ft.set(0x00281053,{vr:'DS',v:[String(pf.slope)]});
        if(pf.icpt!=null)ft.set(0x00281052,{vr:'DS',v:[String(pf.icpt)]});
        if(pf.wc!=null)ft.set(0x00281050,{vr:'DS',v:[String(pf.wc)]});
        if(pf.ww!=null)ft.set(0x00281051,{vr:'DS',v:[String(pf.ww)]});
        if(pf.bval!=null)ft.set(0x00189087,{vr:'FD',v:[pf.bval]});
        if(pf.echo!=null)ft.set(0x00180081,{vr:'DS',v:[String(pf.echo)]});
        ft.set(0x00200013,{vr:'IS',v:[String(pf.inStackPos!=null?pf.inStackPos:fi+1)]});
        const fm=Object.assign({},m,{
          frames:[d],info:baseInfo,tags:ft,
          ipp:pf.ipp||m.ipp,iop:pf.iop||m.iop,ps:pf.ps||m.ps,psKnown:!!(pf.ps||m.psKnown),
          thick:pf.thick!=null?pf.thick:m.thick,
          slope:pf.slope!=null?pf.slope:m.slope,icpt:pf.icpt!=null?pf.icpt:m.icpt,
          wc:pf.wc!=null?pf.wc:m.wc,ww:pf.ww!=null?pf.ww:m.ww,
          inst:pf.inStackPos!=null?pf.inStackPos:fi+1,
          stackId:pf.stackId||'',tempPos:pf.tempPos,bval:pf.bval,echo:pf.echo,frameType:pf.frameType||'',
          fromEnhanced:true,perFrame:null
        });
        all.push({data:d,m:fm,fi});
      });
      ok++;return;
    }
    m.frames.forEach((d,fi)=>all.push({data:d,m,fi}));ok++;
  };
  const one=async i=>{
    try{
      if(files[i].isNifti||/\.nii(\.gz)?$/i.test(files[i].name)){niftis.push(await parseNifti(await files[i].read(),files[i].name));ok++;return;}
      if(/\.nrrd$/i.test(files[i].name)&&typeof parseNrrd==='function'){niftis.push(await parseNrrd(await files[i].read(),files[i].name));ok++;return;}
      if(/\.(mha|mhd)$/i.test(files[i].name)&&typeof parseMha==='function'){
        const b=await files[i].read();
        let extRaw=null;
        if(/\.mhd$/i.test(files[i].name)&&rawSidecars.size){
          const txt=new TextDecoder('iso-8859-1').decode(new Uint8Array(b,0,Math.min(b.byteLength,4096)));
          const dm=txt.match(/ElementDataFile\s*=\s*([^\r\n]+)/i);
          const want=dm?dm[1].trim().split(/[\\/]/).pop().toLowerCase():'';
          const sc=rawSidecars.get(want)||rawSidecars.get(files[i].name.replace(/\.mhd$/i,'.raw').toLowerCase())||rawSidecars.get(files[i].name.replace(/\.mhd$/i,'.zraw').toLowerCase());
          if(sc)extRaw=await sc.read();
        }
        niftis.push(await parseMha(b,files[i].name,extRaw));ok++;return;
      }
      if(/\.(stl|obj)$/i.test(files[i].name)&&typeof parseMesh==='function'){S.meshes=S.meshes||[];S.meshes.push(parseMesh(await files[i].read(),files[i].name));nmesh++;ok++;return;}
      if(/\.edf$/i.test(files[i].name)&&typeof parseEDF==='function'){S.waves=S.waves||[];S.waves.push(parseEDF(await files[i].read(),files[i].name));nwave++;ok++;return;}
      if(/\.(dlg|trf)$/i.test(files[i].name)&&typeof linacLogAdd==='function'){if(linacLogAdd(files[i].name,await files[i].read())){nlog++;ok++;return;}}
      if(/\.bin$/i.test(files[i].name)&&typeof linacLogAdd==='function'){
        const b=await files[i].read(),u=new Uint8Array(b,0,Math.min(5,b.byteLength));
        if(u.length===5&&u[0]===86&&u[1]===79&&u[2]===83&&u[3]===84&&u[4]===76){if(linacLogAdd(files[i].name,b)){nlog++;ok++;return;}}
        files[i]={...files[i],read:async()=>b};
      }
      if(/\.mcc$/i.test(files[i].name)){qaAdd(files[i].name,await files[i].read());nqa++;ok++;return;}
      if(/\.tiff?$/i.test(files[i].name)){filmAdd(files[i].name,await files[i].read());nfilm++;ok++;return;}
      const {m,liteApplied}=await dcmPool.parse(files[i],liteOn,useW);
      handleParsed(m,liteApplied);
    }catch(err){bad++;why.set(err.message,(why.get(err.message)||0)+1);}
  };
  const CD_STEPS=[4,60,140,240,360,520,720,1000];
  let cdPreviewShown=false,cdStepIdx=0;
  const flushCDPreview=async()=>{
    if(!all.length)return;
    const groups=new Map();
    for(const e of all){const k=`${e.m.suid}|${e.m.info.rows}x${e.m.info.cols}|${e.m.info.color?'c':'g'}`;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(e);}
    const fresh=[...groups.entries()].map(([key,es])=>{const m=es[0].m;return {key,_cdPart:true,name:`${m.mod||'?'} · ${m.desc||'Seri'} · ${es.length} kesit · ${m.info.cols}×${m.info.rows}`,desc:m.desc||'',snum:m.snum||0,sub:0,n:es.length,entries:es.slice(),vol:null,markers:[],mod:m.mod,color:!!m.info.color,refPlan:m.refPlan||'',forUid:m.forUid||'',srcTS:m.ts||''};});
    const baseOld=S.series.filter(s=>!s.sample&&!s._cdPart);
    S.series=[...baseOld,...fresh];
    if(!cdPreviewShown){cdPreviewShown=true;try{await initStudies(`${done} / ${files.length} ${TX('dosya okundu')}…`,{add:!!baseOld.length});}catch(_){}}
    else{
      const prevCur=S.cur&&S.cur._cdPart?fresh.find(x=>x.key===S.cur.key)||fresh[0]:null;
      refreshSeriesList();
      if(prevCur&&S.mode==='mpr'){setSeries(prevCur);}
    }
  };
  const stepN=cdMode?4:12;
  if(cdMode){
    /* optik sürücüde kafa zıplamasın diye okuma daima sıralı (1); Worker açıksa çözme arka planda örtüşür */
    const inFlight=new Set();
    for(let i=0;i<files.length;i++){
      const f=files[i];
      if(/\.(mcc|dlg|trf|bin|tiff?|nii(\.gz)?|nrrd|mha|mhd|stl|obj|edf)$/i.test(f.name)){await one(i);done++;if(done%stepN===0||done===files.length){setStatus(`${done} / ${files.length} dosya okundu`);await new Promise(r=>setTimeout(r));}continue;}
      if(useW&&dcmPool.canUse()){
        try{
          const buf=await f.read();let used=false;
          const p=dcmPool.parse({read:()=>used?f.read():(used=true,Promise.resolve(buf))},liteOn,true).then(({m,liteApplied})=>handleParsed(m,liteApplied),err=>{bad++;why.set(err.message,(why.get(err.message)||0)+1);}).finally(()=>{inFlight.delete(p);done++;if(done%stepN===0||done===files.length)setStatus(`${done} / ${files.length} dosya okundu`);});
          inFlight.add(p);
          if(inFlight.size>=4)await Promise.race(inFlight);
        }catch(err){bad++;why.set(err.message,(why.get(err.message)||0)+1);done++;}
      }else{
        await one(i);done++;
        if(done%stepN===0||done===files.length){setStatus(`${done} / ${files.length} dosya okundu`);await new Promise(r=>setTimeout(r));}
      }
      const nextStep=cdStepIdx<CD_STEPS.length?CD_STEPS[cdStepIdx]:(1000+(cdStepIdx-CD_STEPS.length+1)*300);
      if(files.length>12&&all.length>=nextStep){cdStepIdx++;await flushCDPreview();}
    }
    if(inFlight.size)await Promise.all(inFlight);
    setStatus(`${done} / ${files.length} dosya okundu`);
  }else{
    /* Katman 5: Kontrollü eşzamanlı akış + büyük klasörlerde (>=60 dosya) ilk önizlemeyi anında göster */
    const conc=Math.min(files.length,useW?Math.max(6,Math.min(12,(navigator.hardwareConcurrency||4)*2)):6);
    const fastPrev=files.length>=250;
    let prevFlushed=false;
    const worker=async()=>{for(;;){const i=next++;if(i>=files.length)return;await one(i);done++;if(done%stepN===0||done===files.length){setStatus(`${done} / ${files.length} dosya okundu`);await new Promise(r=>setTimeout(r));}if(fastPrev&&!prevFlushed&&all.length>=16){prevFlushed=true;try{await flushCDPreview();}catch(_){}}}};
    await Promise.all(Array.from({length:conc},worker));
  }
  void dicomdir;
  if(niftis.length){
    const firstN=!S.series.some(s=>!s.sample&&!s._cdPart);
    if(S.series.length&&S.series.every(s=>s.sample))S.series=[];
    let maskRois=0;
    niftis.forEach(ns=>{
      S.series.push(ns);
      if(ns.niftiLabels&&ns.niftiLabels.length&&typeof niftiMaskToRT==='function')maskRois+=niftiMaskToRT(ns);
    });
    if(!all.length){
      const fmtLab=[...new Set(niftis.map(x=>x.mod==='NRRD'?'NRRD':x.mod==='MHA'?'MetaImage':'NIfTI'))].join(' / ');
      const nMsg=`${niftis.length} ${fmtLab} ${TX('yüklendi')}${maskRois?` · ${maskRois} ${TX('RT yapısı çıkarıldı')}`:''}${nmesh?` · ${nmesh} 3B model`:''}.`;
      try{await initStudies(nMsg,{add:!firstN});}catch(_){refreshSeriesList();if(S.series.length)goMPR(niftis[0]);}
      if(maskRois)renderRT();
      if(nmesh&&typeof meshWin==='function')setTimeout(()=>{try{meshWin();}catch(_){}},50);
      else if(nwave&&typeof waveformWin==='function')setTimeout(()=>{try{waveformWin();}catch(_){}},50);
      else if(nvid&&typeof videoWin==='function')setTimeout(()=>{try{videoWin();}catch(_){}},50);
      else if(nko&&typeof koWin==='function')setTimeout(()=>{try{koWin();}catch(_){}},50);
      setStatus(nMsg);
      return;
    }
  }
  if(nport&&typeof portalRebuildPairs==='function')portalRebuildPairs();
  const reason=[...why.entries()].sort((a,b)=>b[1]-a[1])[0];
  const rtMsg=`${nrt?nrt+' RT yapı seti yüklendi. ':''}${nplan?nplan+' RT plan yüklendi. ':''}${nrec?nrec+' '+TX('tedavi kaydı')+'. ':''}${nport?nport+' '+TX('portal doz görüntüsü yüklendi')+'. ':''}${nlog?nlog+' Linac log. ':''}${nwave?nwave+' EKG/EDF. ':''}${nvid?nvid+' video. ':''}${nmesh?nmesh+' 3B model. ':''}${nko?nko+' KO. ':''}`;
  if(!all.length&&nlog&&typeof linacLogWin==='function'){if(nrt||nplan)renderRT();setTimeout(()=>{try{linacLogWin();}catch(_){}},50);setStatus(`${nlog} ${TX('Linac log dosyası yüklendi.')}`);return;}
  if(!all.length&&nfilm){setTimeout(()=>{try{filmWin();}catch(_){}},50);setStatus(TX('Film taraması yüklendi. Film QA penceresi açıldı.'));return;}
  if(!all.length&&nqa){setTimeout(()=>{try{qaWin();}catch(_){}},50);setStatus(TX('Ölçüm dosyası yüklendi. Hasta QA penceresi açıldı.'));return;}
  if(!all.length&&nport){if(nrt||nplan)renderRT();setTimeout(()=>{try{portalWin();}catch(_){}},50);setStatus(TX('Portal dozimetri dosyaları yüklendi. Portal QA penceresi açıldı.'));return;}
  if(!all.length&&ndoc){setTimeout(()=>{try{if(typeof srPdfWin==='function')srPdfWin();}catch(_){}},50);setStatus(`${ndoc} ${TX('DICOM SR / PDF raporu yüklendi.')}`);return;}
  if(!all.length&&nreg){setTimeout(()=>{try{if(typeof dirRegWin==='function')dirRegWin();}catch(_){}},50);setStatus(`${nreg} ${TX('DICOM REG hizalama nesnesi yüklendi.')}`);return;}
  if(!all.length&&nwave){setTimeout(()=>{try{if(typeof waveformWin==='function')waveformWin();}catch(_){}},50);setStatus(`${nwave} ${TX('EKG / dalga formu yüklendi.')}`);return;}
  if(!all.length&&nvid){setTimeout(()=>{try{if(typeof videoWin==='function')videoWin();}catch(_){}},50);setStatus(`${nvid} ${TX('DICOM video yüklendi.')}`);return;}
  if(!all.length&&nmesh){setTimeout(()=>{try{if(typeof meshWin==='function')meshWin();}catch(_){}},50);setStatus(`${nmesh} ${TX('3B yüzey modeli yüklendi.')}`);return;}
  if(!all.length&&nko){setTimeout(()=>{try{if(typeof koWin==='function')koWin();}catch(_){}},50);setStatus(`${nko} ${TX('DICOM Key Object (KO) yüklendi.')}`);return;}
  if(!all.length&&(nrt||nplan||nrec)){
    renderRT();if(typeof syncPlanHud==='function')syncPlanHud();requestRender();
    const hasBr=S.rt&&S.rt.plans&&S.rt.plans.some(p=>p.brachy);
    if(hasBr&&typeof brachyWin==='function')setTimeout(()=>{try{brachyWin();}catch(_){}},50);
    setStatus(`${rtMsg}${TX('RT sekmesine bakın.')}`);return;
  }
  if(!all.length){setStatus(`Hiçbir dosya açılamadı.${reason?' '+reason[0]+'.':''}`,true);return;}
  if(nrt||nplan)renderRT();
  const groups=new Map();
  for(const e of all){const k=`${e.m.suid}|${e.m.info.rows}x${e.m.info.cols}|${e.m.info.color?'c':'g'}`;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(e);}
  splitDupSeries(groups);
  /* RTDOSE: bağlı olduğu planın adı seri adına eklenir (hepsi 'Eclipse Doses' olabilir) */
  const planOf=m=>m.refPlan?S.rt.plans.find(p=>p.sop===m.refPlan):null;
  const fresh=[...groups.entries()].map(([key,es])=>{const m=es[0].m,pl=m.mod==='RTDOSE'?planOf(m):null,lab=(es.subLabel?' · '+es.subLabel:'')+(pl?' · '+pl.label:'');
    const fromEnhanced=es.some(e=>e.m.fromEnhanced||e.m.enhanced);
    const eofRecovered=es.some(e=>e.m.eofRecovered);
    const srcTS=m.ts||'';
    return {key,suid:m.suid||'',name:`${m.mod||'?'} · ${m.desc||'Seri'}${lab} · ${es.length} kesit · ${m.info.cols}×${m.info.rows}${m.info.color?' · renkli':''}`,desc:(m.desc||'')+lab,snum:m.snum||0,sub:es.subOrder||0,n:es.length,entries:es,vol:null,markers:[],mod:m.mod,color:!!m.info.color,refPlan:m.refPlan||'',forUid:m.forUid||'',srcTS,fromEnhanced,mixedOrient:!!es.mixedOrient,eofRecovered};})
    .sort((a,b)=>(a.snum&&b.snum?a.snum-b.snum:0)||(a.key.split('|')[0]===b.key.split('|')[0]?a.sub-b.sub:0)||b.n-a.n);
  /* birikimli yükleme: önceki seriler kalır, örnek fantom ilk gerçek yüklemede kalkar */
  const old=S.series.filter(s=>!s.sample&&!s._cdPart),have=new Set(old.map(s=>s.key)),added=fresh.filter(s=>!have.has(s.key)),dup=fresh.length-added.length;
  if(!added.length){if(nrt||nplan){requestRender();setStatus(`${rtMsg}${TX('RT sekmesine bakın.')}`);return;}setStatus(`Seçilen seri${dup>1?'ler':''} zaten yüklü. Yeni seri eklenmedi.`,true);return;}
  const first=!old.length;
  if(first){S.offs={};S.ov=null;}
  S.series=[...old,...added];
  const msg=`${rtMsg}${ok} dosya okundu${bad?`, ${bad} dosya atlandı${reason?` (${reason[0]})`:''}`:''}. ${added.length} yeni seri eklendi${dup?`, ${dup} seri zaten yüklüydü`:''}. Toplam ${S.series.length} seri.${lite?' Hafif mod: görüntüler yarı çözünürlükte, ölçümler yine mm cinsinden.':''}`;
  try{await initStudies(msg,{add:!first});}
  catch(err){setStatus('Seri açılamadı: '+err.message,true);return;}
  /* RT sekmesi yeni serilerle yeniden kurulur (doz listesi); yapay zekâ setleri klinik set varsa gizli başlar */
  try{applyRsDefaults();}catch(_){}
  try{renderRT();}catch(_){}
  try{if(typeof detect4D==='function'){const g4=detect4D();if(g4.length)setStatus(`${msg} ${TX('4D-CT algılandı')}: ${g4[0].phases.length} ${TX('faz')}. ${TX('Oynatmak için 4D-CT düğmesine basın.')}`);}}catch(_){}
  /* BT/MR ile RTDOSE birlikte geldiyse doz kendiliğinden eşleşen planlama BT'si üzerinde gösterilir */
  try{
    const addedDoses=added.filter(s=>s.mod==='RTDOSE');
    if(addedDoses.length&&S.series.some(s=>isAnat(s.mod)&&!s.color)){
      const nd=addedDoses.find(d=>{
        const pl=d.refPlan?S.rt.plans.find(x=>x.sop===d.refPlan):null;
        return (!pl||!pl.isVerif)&&S.series.some(s=>isAnat(s.mod)&&!s.color&&(!d.forUid||!s.forUid||s.forUid===d.forUid));
      })||addedDoses[0];
      $('#rtDoseSel').value=String(S.series.indexOf(nd));renderRT();$('#rtDoseOv').click();
      const p=(nd.refPlan&&S.rt.plans.find(x=>x.sop===nd.refPlan&&x.rx>0))||(nd.forUid&&S.rt.plans.find(x=>x.forUid===nd.forUid&&x.rx>0))||S.rt.plans.find(x=>x.rx>0);
      const hasRS=S.rt.sets.some(st=>!st.user&&st.rois.length);
      const nDoses=S.series.filter(s=>s.mod==='RTDOSE').length;
      setStatus(()=>`${msg} ${TX(hasRS?'Doz BT üzerinde gösteriliyor.':'Doz BT üzerinde gösteriliyor. DVH için RT yapı seti (RTSTRUCT) gerekir.')}${p?' '+TX('Reçete')+': '+fmt(p.rx)+' Gy':''}${nDoses>1?` (${nDoses} plan dozu yüklü — RT sekmesinden plan değiştirebilirsiniz.)`:''}`);
    }
  }catch(_){}
  if(added.some(s=>s.mod==='OPT')&&typeof octWin==='function')setTimeout(()=>{try{octWin();}catch(_){}},60);
  if(typeof syncPlanHud==='function')syncPlanHud();
  if(nlog&&typeof linacLogWin==='function')try{linacLogWin();}catch(_){}
  else if(nqa)try{qaWin();}catch(_){}
  else if(nfilm)try{filmWin();}catch(_){}
}
/* --- CD / DVD açma ve DICOMDIR seri seçici --- */
let cdState=null;
function showCDPicker(cat,resolveEntry,cdMode,label){
  cdState={cat,resolveEntry,cdMode,label:label||''};
  const win=$('#cdWin'),list=$('#cdList'),sub=$('#cdSub'),info=$('#cdSelInfo'),lite=$('#cdLite');
  lite.checked=$('#lite').checked;
  const flat=[];
  cat.studies.forEach((st,si)=>st.series.forEach((sr,ri)=>flat.push({st,sr,si,ri,key:`${si}:${ri}`})));
  /* 500 kesitten azsa hepsi seçili; büyük CD'de her tetkikten ilk BT/MR ve ilk PET/RT seçili başlar */
  const pre=new Set();
  if(cat.totalFiles<=500)flat.forEach(x=>pre.add(x.key));
  else{
    cat.studies.forEach((st,si)=>{
      let hasAnat=false,hasFunc=false;
      st.series.forEach((sr,ri)=>{
        const m=sr.mod;
        if(/^(RTDOSE|RTSTRUCT|RTPLAN)$/.test(m)&&sr.files.length>=1){pre.add(`${si}:${ri}`);}
        else if(!hasAnat&&/^(CT|MR|CR|DX|MG|XA|US|SM)$/.test(m)&&sr.files.length>=1){pre.add(`${si}:${ri}`);hasAnat=true;}
        else if(!hasFunc&&/^(PT|NM)$/.test(m)&&sr.files.length>=1){pre.add(`${si}:${ri}`);hasFunc=true;}
      });
    });
    if(!pre.size&&flat.length)pre.add(flat[0].key);
  }
  const draw=()=>{
    const nSer=flat.length;
    sub.textContent=`${label?label+' · ':''}${cat.studies.length} ${TX('tetkik')} · ${nSer} ${TX('seri')} · ${cat.totalFiles} ${TX('dosya')}${cat.totalFiles>500?' · '+TX('İstediğiniz serileri seçip açın.'):''}`;
    list.innerHTML=cat.studies.map((st,si)=>{
      const pName=S.hideNames?'':(st.patient||'');
      const head=[pName,st.date,st.desc].filter(Boolean).join(' · ')||`${TX('Tetkik')} ${si+1}`;
      const rows=st.series.map((sr,ri)=>{
        const k=`${si}:${ri}`,chk=pre.has(k)?'checked':'';
        const nm=(sr.snum?'#'+sr.snum+' ':'')+(sr.desc||sr.mod||TX('Seri'));
        return `<label class="cdrow"><input type="checkbox" data-cdk="${k}" ${chk}><span class="cdmod">${esc(sr.mod||'?')}</span><span>${esc(nm)}</span><span class="cdcnt">${sr.files.length} ${TX('kesit')}</span></label>`;
      }).join('');
      return `<div class="cdst">${esc(head)}</div>${rows}`;
    }).join('');
    const upd=()=>{
      let sc=0,fc=0;
      list.querySelectorAll('[data-cdk]').forEach(c=>{if(c.checked){sc++;const o=flat.find(x=>x.key===c.dataset.cdk);if(o)fc+=o.sr.files.length;}});
      info.textContent=`${sc} ${TX('seri')} · ${fc} ${TX('kesit')}${fc>800?' ('+TX('Hafif mod önerilir')+')':''}`;
      $('#cdOpen').disabled=fc===0;
    };
    list.querySelectorAll('[data-cdk]').forEach(c=>c.onchange=()=>{if(c.checked)pre.add(c.dataset.cdk);else pre.delete(c.dataset.cdk);upd();});
    upd();
  };
  $('#cdAll').onclick=()=>{flat.forEach(x=>pre.add(x.key));draw();};
  $('#cdNone').onclick=()=>{pre.clear();draw();};
  $('#cdDiag').onclick=()=>{pre.clear();flat.forEach(x=>{if(/^(CT|MR|PT|NM|CR|DX|MG|XA|US|SM|RTDOSE|RTSTRUCT|RTPLAN)$/.test(x.sr.mod)&&x.sr.files.length>=1)pre.add(x.key);});if(!pre.size)flat.forEach(x=>pre.add(x.key));draw();};
  lite.onchange=()=>{$('#lite').checked=lite.checked;};
  $('#cdOpen').onclick=async()=>{
    const chosen=flat.filter(x=>pre.has(x.key));if(!chosen.length)return;
    $('#lite').checked=lite.checked;
    win.hidden=true;
    setStatus(TX('CD dosyaları hazırlanıyor'));await tick();
    const rels=[];
    chosen.forEach(x=>x.sr.files.forEach(rel=>rels.push(rel)));
    rels.sort((a,b)=>a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'}));
    const out=[];
    for(const rel of rels){
      try{const en=await resolveEntry(rel);if(en)out.push(en);}catch(_){}
    }
    if(!out.length){setStatus(TX('CD içindeki seçili dosyalar okunamadı.'),true);return;}
    await loadFiles(out,{cd:cdMode});
  };
  win._redraw=draw;
  draw();
  win.hidden=false;
}
$('#cdClose').onclick=()=>{$('#cdWin').hidden=true;};
$('#cdWin').addEventListener('click',e=>{if(e.target===$('#cdWin'))$('#cdWin').hidden=true;});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#cdWin').hidden)$('#cdWin').hidden=true;});

/* klasör/CD dosya listesinden (webkitdirectory ya da sürükle-bırak) DICOMDIR dizinini anında açar */
async function handleDirFiles(list,fromCD){
  const arr=[...list];if(!arr.length)return;
  const relOf=f=>(f.webkitRelativePath||f._rel||f.name||'').replace(/^\/+/,'').replace(/\\/g,'/');
  const ddir=arr.find(f=>/(^|\/)DICOMDIR$/i.test(relOf(f)));
  if(ddir){
    try{
      setStatus(TX('DICOMDIR okunuyor'));await tick();
      const cat=parseDicomDir(await readFileBuf(ddir));
      if(cat){
        const ddirRel=relOf(ddir),base=ddirRel.includes('/')?ddirRel.slice(0,ddirRel.lastIndexOf('/')+1):'';
        const byPath=new Map();
        for(const f of arr){
          const r=relOf(f),low=r.toLowerCase();
          byPath.set(low,f);
          if(base&&low.startsWith(base.toLowerCase()))byPath.set(low.slice(base.length),f);
          const idx=low.indexOf('/');
          if(idx>=0)byPath.set(low.slice(idx+1),f);
        }
        const match=p=>{const k=p.replace(/^\/+/,'').toLowerCase();return byPath.get(k)||byPath.get((base+p).toLowerCase())||null;};
        const filteredStudies=cat.studies.map(st=>Object.assign({},st,{series:st.series.map(sr=>Object.assign({},sr,{files:sr.files.filter(p=>!!match(p))})).filter(sr=>sr.files.length)})).filter(st=>st.series.length);
        const tot=filteredStudies.reduce((a,st)=>a+st.series.reduce((b,sr)=>b+sr.files.length,0),0);
        if(tot>0){
          const nSer=filteredStudies.reduce((a,st)=>a+st.series.length,0);
          if(fromCD||nSer>=2||tot>80){
            const rootName=ddirRel.includes('/')?ddirRel.split('/')[0]:'CD / DVD';
            showCDPicker({studies:filteredStudies,totalFiles:tot},rel=>{const f=match(rel);return f?{name:f.name,rawFile:f,read:()=>readFileBuf(f)}:null;},fromCD||tot>400,rootName);
            return;
          }
        }
      }
    }catch(_){}
  }
  /* DICOMDIR yoksa ama CD'de çok sayıda alt klasör varsa klasöre göre seri seçici sun */
  const skip=n=>SKIP_META.test(n)||/(^|\/)(jre|java|help|html|docs|autorun)(\/|$)/i.test(n)||SKIP_EXT.test(n);
  const kept=arr.filter(f=>!skip(relOf(f)));
  const hasArch=kept.some(f=>/\.(iso|udf|img|isz|cso|nrg|mdf|zip|7z|rar|tar|tgz)$/i.test(f.name||''));
  if(fromCD&&!hasArch&&kept.length>150){
    const byDir=new Map();
    for(const f of kept){const r=relOf(f),dir=r.includes('/')?r.slice(0,r.lastIndexOf('/')):'/';if(!byDir.has(dir))byDir.set(dir,[]);byDir.get(dir).push(f);}
    if(byDir.size>=2){
      const series=[...byDir.entries()].sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true,sensitivity:'base'})).map(([dir,fs],i)=>({mod:'DICOM',snum:i+1,desc:dir,uid:dir,files:fs.map(f=>relOf(f))}));
      const byPath=new Map(kept.map(f=>[relOf(f),f]));
      const rootName=relOf(kept[0]).split('/')[0]||'CD / DVD';
      showCDPicker({studies:[{patient:'',date:'',desc:rootName,uid:'',series}],totalFiles:kept.length},rel=>{const f=byPath.get(rel);return f?{name:f.name,rawFile:f,read:()=>readFileBuf(f)}:null;},true,rootName);
      return;
    }
  }
  return await loadFiles(kept.length?kept:arr,{cd:fromCD});
}

/* File System Access API ile doğrudan CD/DVD veya klasör tarama (DICOMDIR varsa seriler listelenir; destek yoksa webkitdirectory'ye düşer) */
async function openDirPicker(fromCD){
  const fallbackIn=fromCD?'#cdIn':'#dirIn';
  if(typeof window.showDirectoryPicker==='function'){
    let dir=null;
    try{dir=await window.showDirectoryPicker({id:fromCD?'dicom-cd':'dicom-dir',mode:'read'});}
    catch(err){
      if(err&&err.name==='AbortError')return;
      $(fallbackIn).click();return;
    }
    try{
      setStatus(TX(fromCD?'CD / DVD taranıyor':'Dosyalar hazırlanıyor'));await tick();
      const listDir=async dh=>{const m=new Map();for await(const [k,v] of dh.entries())m.set(k.toLowerCase(),v);return m;};
      const dirCache=new Map();
      const getMap=async(key,dh)=>{if(!dirCache.has(key))dirCache.set(key,await listDir(dh));return dirCache.get(key);};
      const rootMap=await getMap('',dir);
      let ddirH=rootMap.get('dicomdir'),baseH=dir,baseKey='';
      if(!ddirH){
        for(const [k,h] of rootMap){
          if(h.kind==='directory'&&(k==='dicom'||k==='images'||k==='ihe_pdi'||k==='data'||k==='studies'||k==='cd')){
            const sm=await getMap(k,h);
            if(sm.get('dicomdir')&&sm.get('dicomdir').kind==='file'){ddirH=sm.get('dicomdir');baseH=h;baseKey=k;break;}
          }
        }
      }
      if(ddirH&&ddirH.kind==='file'){
        setStatus(TX('DICOMDIR okunuyor'));await tick();
        const cat=parseDicomDir(await (await ddirH.getFile()).arrayBuffer());
        if(cat){
          const resolvePath=async rel=>{
            const parts=rel.replace(/^\/+/,'').split('/').filter(Boolean);
            let curH=baseH,curKey=baseKey;
            for(let i=0;i<parts.length-1;i++){
              const m=await getMap(curKey,curH),nx=m.get(parts[i].toLowerCase());
              if(!nx||nx.kind!=='directory')return null;
              curH=nx;curKey=curKey?curKey+'/'+parts[i].toLowerCase():parts[i].toLowerCase();
            }
            const m=await getMap(curKey,curH),fh=m.get(parts[parts.length-1].toLowerCase());
            if(!fh||fh.kind!=='file')return null;
            return {name:fh.name,getFile:()=>fh.getFile(),read:async()=>await (await fh.getFile()).arrayBuffer()};
          };
          showCDPicker(cat,resolvePath,fromCD||cat.totalFiles>400,dir.name||(fromCD?'CD / DVD':'Klasör'));
          setStatus(TX('CD / DVD içeriği hazır. Açmak istediğiniz serileri seçin.'));
          return;
        }
      }
      /* DICOMDIR yoksa alt klasörleri tara (gereksiz klasör ve uzantıları atla) */
      const byDir=new Map(),all=[];
      const walk=async(dh,pref)=>{
        for await(const [name,h] of dh.entries()){
          const rel=pref?pref+'/'+name:name;
          if(h.kind==='directory'){if(!SKIP_DIR.test(name))await walk(h,rel);}
          else if(h.kind==='file'){
            const cleanNm=name.replace(/;\d+$/,'');
            if(SKIP_META.test(rel.replace(/;\d+$/,''))||SKIP_EXT.test(cleanNm))continue;
            if(/\.(rar|tar|tgz|tbz2?|txz|cab|lha|lzh)$/i.test(cleanNm)){
              try{const rf=await h.getFile();if(rf.size>1610612736)continue;}catch(_){}
            }
            const en={name:cleanNm,rel,getFile:()=>h.getFile(),read:async()=>await (await h.getFile()).arrayBuffer()};
            all.push(en);
            const d=pref||'/';if(!byDir.has(d))byDir.set(d,[]);byDir.get(d).push(en);
          }
        }
      };
      await walk(dir,'');
      if(!all.length){setStatus(TX('CD / DVD içinde okunacak DICOM dosyası bulunamadı.'),true);return;}
      const hasDiscOrArch=all.some(x=>/\.(iso|udf|img|isz|cso|nrg|mdf|zip|7z|rar|tar|tgz)$/i.test(x.name));
      if(fromCD&&!hasDiscOrArch&&all.length>150&&byDir.size>=2){
        const byRel=new Map(all.map(x=>[x.rel,x]));
        const series=[...byDir.entries()].sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true,sensitivity:'base'})).map(([d,fs],i)=>({mod:'DICOM',snum:i+1,desc:d,uid:d,files:fs.map(x=>x.rel)}));
        showCDPicker({studies:[{patient:'',date:'',desc:dir.name||'CD / DVD',uid:'',series}],totalFiles:all.length},rel=>byRel.get(rel)||null,true,dir.name||'CD / DVD');
        setStatus(TX('CD / DVD içeriği hazır. Açmak istediğiniz serileri seçin.'));
        return;
      }
      await loadFiles(all,{cd:fromCD});
    }catch(err){setStatus(TX('CD / DVD okunamadı')+': '+err.message,true);}
    return;
  }
  $(fallbackIn).click();
}
function openCD(){return openDirPicker(true);}
function openDir(){return openDirPicker(false);}
$('#cdBtn').onclick=()=>openCD();
const _dirLbl=$('#dirLbl');
if(_dirLbl)_dirLbl.onclick=e=>{if(typeof window.showDirectoryPicker==='function'){e.preventDefault();openDir();}};
$('#cdIn').onchange=e=>{const l=[...e.target.files];e.target.value='';handleDirFiles(l,true);};
$('#fileIn').onchange=e=>{const l=[...e.target.files];e.target.value='';loadFiles(l);};
$('#dirIn').onchange=e=>{const l=[...e.target.files];e.target.value='';handleDirFiles(l,false);};
$('#seriesSel').onchange=e=>pickSeries(+e.target.value);
addEventListener('dragover',e=>e.preventDefault());
/* klasör sürüklenirse içindeki dosyalar da okunur (gereksiz CD/sistem klasörleri taranmadan atlanır) */
async function walkEntry(en,out){
  if(en.isDirectory){
    if(SKIP_DIR.test(en.name))return;
    const rd=en.createReader();
    for(;;){const part=await new Promise(r=>rd.readEntries(r,()=>r([])));if(!part.length)break;for(const c of part)await walkEntry(c,out);}
    return;
  }
  if(en.isFile){
    if(SKIP_META.test(en.name)||SKIP_EXT.test(en.name))return;
    await new Promise(r=>en.file(f=>{try{f._rel=en.fullPath||'';}catch(_){}if(f.size>0)out.push(f);r();},r));
  }
}
addEventListener('drop',async e=>{
  e.preventDefault();
  const items=e.dataTransfer&&e.dataTransfer.items?[...e.dataTransfer.items]:[];
  const ents=items.map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean);
  if(ents.some(x=>x.isDirectory)){const out=[];for(const x of ents)await walkEntry(x,out);handleDirFiles(out,false);return;}
  loadFiles(e.dataTransfer.files);
});

/* --- yeni sekme: aynı programın boş kopyasını tek bir yeni sekmede açar (karşılama/yenilikler penceresi atlanır) --- */
const _nwb=document.getElementById('newWinBtn');
if(_nwb)_nwb.addEventListener('click',()=>{
  const a=document.createElement('a');a.href=location.href.split('#')[0]+'#new';a.target='_blank';a.rel='noopener';a.click();
});

/* --- karşılama penceresi: "Bir daha gösterme" işaretli değilse açılışta görünür (#new açılırsa atlanır; Yardım'dan her zaman açılır) --- */
(function(){
  const W=document.getElementById('welcome'),WKEY='dicomWelHide',wHide=document.getElementById('wHide');
  const isWHidden=()=>{try{return localStorage.getItem(WKEY)==='1';}catch(_){return false;}};
  const saveWHide=()=>{if(!wHide)return;try{if(wHide.checked)localStorage.setItem(WKEY,'1');else localStorage.removeItem(WKEY);}catch(_){}};
  if(wHide)wHide.addEventListener('change',saveWHide);
  const show=(force)=>{if(!force&&isWHidden())return;if(wHide)wHide.checked=isWHidden();W.hidden=false;document.getElementById('wClose').focus();};
  const hide=()=>{if(W.hidden)return;saveWHide();W.hidden=true;};
  document.getElementById('wClose').addEventListener('click',hide);
  document.getElementById('helpBtn').addEventListener('click',()=>show(true));
  W.addEventListener('click',e=>{if(e.target===W)hide();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!W.hidden)hide();});
  if(location.hash==='#new'){try{history.replaceState(null,'',location.href.split('#')[0]);}catch(_){}return;}
  /* Yenilikler banner'ı kullanıcı isteğiyle kaldırıldı: doğrudan karşılama kontrolüne geç */
  show(false);
})();
