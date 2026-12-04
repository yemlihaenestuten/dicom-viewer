/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.10.6: Tam DICOM Dökümü (iç içe SQ + özel etiketler), Özelleştirilebilir QC Etiket Grupları ve Boylamsal QC Karşılaştırma ===== */
const TAG_GRP_KEY='dicomTagGroupsV1';
let USER_TAG_GRPS=[];

/* Klinik PET/EARL, BT/CBCT, MR ve RT etiket sözlüğü (NAMES üzerine eklenir) */
Object.assign(NAMES,{
  0x00020002:'Media Storage SOP Class',0x00020003:'Media Storage SOP Instance',0x00020012:'Implementation Class UID',0x00020013:'Implementation Version',
  0x00080018:'SOP Instance UID',0x00080021:'Series Date',0x00080022:'Acquisition Date',0x00080023:'Content Date',
  0x00080030:'Study Time',0x00080031:'Series Time',0x00080032:'Acquisition Time',0x00080033:'Content Time',
  0x00081030:'Study Description',0x00081090:'Manufacturer Model Name',
  0x00101010:'Patient Age',0x00101020:'Patient Size (m)',0x00101030:'Patient Weight (kg)',
  0x00180015:'Body Part Examined',0x00180020:'Scanning Sequence',0x00180021:'Sequence Variant',0x00180022:'Scan Options',0x00180023:'MR Acquisition Type',
  0x00180031:'Radiopharmaceutical',0x00180080:'Repetition Time (TR)',0x00180081:'Echo Time (TE)',0x00180082:'Inversion Time (TI)',
  0x00180086:'Echo Numbers',0x00180087:'Magnetic Field Strength (T)',0x00180091:'Echo Train Length',
  0x00181020:'Software Versions',0x00181030:'Protocol Name',
  0x00181071:'Radiopharmaceutical Volume',0x00181072:'Radiopharmaceutical Start Time',0x00181074:'Radionuclide Total Dose (Bq)',
  0x00181075:'Radionuclide Half Life (s)',0x00181076:'Radionuclide Positron Fraction',0x00181078:'Radiopharmaceutical Start DateTime',
  0x00181100:'Reconstruction Diameter',0x00181120:'Gantry/Detector Tilt',0x00181150:'Exposure Time (ms)',
  0x00181151:'X-Ray Tube Current (mA)',0x00181152:'Exposure (mAs)',0x00181210:'Convolution Kernel',
  0x00181314:'Flip Angle',0x00185100:'Patient Position',0x00189087:'Diffusion b-value',
  0x0020000D:'Study Instance UID',0x0020000E:'Series Instance UID',0x00200010:'Study ID',0x00200011:'Series Number',0x00200012:'Acquisition Number',
  0x00280008:'Number of Frames',0x00281054:'Rescale Type',0x00281056:'VOI LUT Function',
  0x00540016:'Radiopharmaceutical Info Seq',0x00540081:'Number of Slices',0x00541000:'Series Type',
  0x00541002:'Counts Source',0x00541100:'Randoms Correction Method',0x00541101:'Attenuation Correction Method',
  0x00541102:'Decay Correction',0x00541103:'Reconstruction Method',0x00541104:'Detector Lines of Response',
  0x00541105:'Scatter Correction Method',0x00541300:'Frame Reference Time',0x00541321:'Decay Factor',0x00541322:'Dose Calibration Factor',
  0x30040002:'Dose Units',0x30040004:'Dose Type',0x3004000A:'Dose Summation Type',0x3004000E:'Dose Grid Scaling'
});

const BUILTIN_TAG_GRPS=[
  {id:'all',name:'Tümü (Tam döküm)',tags:null},
  {id:'pet_qc',name:'PET / EARL QC',tags:[
    0x00080020,0x00080021,0x00080031,0x00080032,0x00080060,0x00080070,0x00081090,0x0008103E,
    0x00101030,0x00181020,0x00180050,0x00280010,0x00280011,0x00280030,0x00281052,0x00281053,
    0x00540016,0x00180031,0x00181072,0x00181074,0x00181075,0x00181078,
    0x00541000,0x00541001,0x00541002,0x00541100,0x00541101,0x00541102,0x00541103,0x00541105,0x00541300,0x00541321,0x00541322
  ]},
  {id:'ct_qc',name:'BT / CBCT QC',tags:[
    0x00080020,0x00080021,0x00080060,0x00080070,0x00081090,0x0008103E,0x00181020,0x00181030,
    0x00180050,0x00180060,0x00180088,0x00181100,0x00181150,0x00181151,0x00181152,0x00181210,0x00185100,
    0x00280010,0x00280011,0x00280030,0x00281050,0x00281051,0x00281052,0x00281053
  ]},
  {id:'mr_qc',name:'MR QC',tags:[
    0x00080020,0x00080021,0x00080060,0x00080070,0x00081090,0x0008103E,0x00181020,0x00181030,
    0x00180020,0x00180021,0x00180023,0x00180050,0x00180080,0x00180081,0x00180082,0x00180087,0x00180088,0x00180091,0x00181314,0x00189087,
    0x00280010,0x00280011,0x00280030
  ]}
];

function parseTagCodes(s){
  const out=new Set(),rx=/\(?([0-9a-f]{4})\s*[,:-]?\s*([0-9a-f]{4})\)?/gi;
  let m;while((m=rx.exec(String(s||'')))!==null){out.add(((parseInt(m[1],16)<<16)|parseInt(m[2],16))>>>0);}
  return out;
}
function fmtTagKey(t){return `(${hex4(t>>>16)},${hex4(t&0xFFFF)})`;}

function loadUserTagGroups(){
  try{
    const arr=JSON.parse(localStorage.getItem(TAG_GRP_KEY)||'[]');
    USER_TAG_GRPS=Array.isArray(arr)?arr.filter(g=>g&&g.id&&g.name&&Array.isArray(g.tags)):[];
  }catch(_){USER_TAG_GRPS=[];}
  populateTagGroupSelect();
}
function saveUserTagGroups(){
  try{localStorage.setItem(TAG_GRP_KEY,JSON.stringify(USER_TAG_GRPS));}catch(_){}
  populateTagGroupSelect();
}
function allTagGroups(){return [...BUILTIN_TAG_GRPS,...USER_TAG_GRPS.map(g=>({id:'u:'+g.id,name:'★ '+g.name,tags:g.tags,uid:g.id}))];}
function getTagGroup(id){return allTagGroups().find(g=>g.id===id)||BUILTIN_TAG_GRPS[0];}

function populateTagGroupSelect(){
  const sel=$('#tagGrp');if(!sel)return;
  const prev=sel.value||'all';sel.innerHTML='';
  allTagGroups().forEach(g=>sel.add(new Option(typeof TX==='function'&&!g.uid?TX(g.name):g.name,g.id)));
  if([...sel.options].some(o=>o.value===prev))sel.value=prev;
}

/* Özyinelemeli tam DICOM dökümü: dosya meta, tüm standart etiketler, private etiketler ve iç içe SQ dizileri */
function flattenTags(tagMap,opts){
  const hide=!!(opts&&opts.hidePHI),expandSeq=opts&&opts.expandSeq!==undefined?!!opts.expandSeq:true;
  const filterSet=opts&&opts.tagSet?opts.tagSet:null;
  const out=[];
  function walk(mp,depth,prefix){
    if(!mp||depth>8)return;
    [...mp.entries()].sort((a,b)=>a[0]-b[0]).forEach(([t,e])=>{
      const g=t>>>16,priv=(g&1)===1,key=fmtTagKey(t),vr=e.vr||'';
      const nm=NAMES[t]||(priv?'Private':'');
      const path=prefix?`${prefix}/${key}`:key;
      const isSq=!!(e.items&&Array.isArray(e.items));
      const matched=!filterSet||filterSet.has(t);
      if(isSq){
        const childStart=out.length;
        if(matched)out.push({tag:t,key,vr:'SQ',name:nm,val:`(${TX('dizi')}, ${e.items.length} ${TX('öğe')})`,depth,path,isSq:true,priv});
        if(expandSeq){
          e.items.forEach((it,idx)=>{
            const before=out.length;
            walk(it,depth+1,`${path}[${idx+1}]`);
            if(!matched&&out.length>before&&!out.slice(childStart,before).some(r=>r.path===path)){
              /* alt öğede eşleşen etiket varsa üst dizi başlığını bağlam olarak ekle */
              out.splice(childStart,0,{tag:t,key,vr:'SQ',name:nm,val:`(${TX('dizi')}, ${e.items.length} ${TX('öğe')})`,depth,path,isSq:true,priv});
            }
          });
        }
        return;
      }
      if(!matched)return;
      let val=e.v==null?`(${TX('ikili veri')})`:e.v.join(' \\ ');
      if(hide&&(g===0x10||t===0x00080080||t===0x00080090))val='••••••';
      out.push({tag:t,key,vr,name:nm,val,depth,path,isSq:false,priv});
    });
  }
  walk(tagMap,0,'');
  return out;
}

/* renderTags'i tam DICOM dökümü + özelleştirilebilir QC grubu desteğiyle güncelle */
let LAST_TAG_ROWS=[];
renderTags=function(){
  if($('#tabTags').hidden||!S.cur)return;
  const tg=S.cur.vol.sliceTags[S.c[2]];
  const q=($('#tagQ').value||'').toLowerCase().trim();
  const hide=$('#hidePHI').checked;
  const expandSeq=$('#tagSeq')?$('#tagSeq').checked:true;
  const grp=getTagGroup($('#tagGrp')?$('#tagGrp').value:'all');
  const tagSet=grp.tags?new Set(grp.tags):null;
  let rows=flattenTags(tg,{hidePHI:hide,expandSeq,tagSet});
  if(q){
    rows=rows.filter(r=>(r.key+' '+r.vr+' '+r.name+' '+r.val+' '+r.path).toLowerCase().includes(q));
  }
  LAST_TAG_ROWS=rows;
  if($('#tagCnt'))$('#tagCnt').textContent=`${rows.length} ${TX('etiket')}`;
  if(!rows.length){$('#tagTbl').innerHTML=`<tr><td>${esc(TX('Etiket yok'))}</td></tr>`;return;}
  $('#tagTbl').innerHTML=rows.map(r=>{
    const ind=r.depth?'&nbsp;'.repeat(r.depth*2)+'↳ ':'';
    const cls=r.isSq?' class="tagsq"':r.priv?' class="tagpriv"':'';
    const dispVal=r.val.length>240?r.val.slice(0,240)+'…':r.val;
    return `<tr${cls}><td title="${esc(r.path)}">${ind}${r.key} <span style="opacity:.55">${esc(r.vr)}</span></td><td>${esc(r.name)}</td><td title="${esc(r.val)}">${esc(dispVal)}</td></tr>`;
  }).join('');
};

/* Tam dökümü (kesilmeden) panoya kopyala */
if($('#tagCopy'))$('#tagCopy').onclick=async()=>{
  const txt=LAST_TAG_ROWS.map(r=>`${'  '.repeat(r.depth)}${r.key}\t${r.vr}\t${r.name}\t${r.val}`).join('\n');
  try{await navigator.clipboard.writeText(txt);setStatus(`${TX('Etiketler panoya kopyalandı.')} (${LAST_TAG_ROWS.length})`);}
  catch(_){setStatus(TX('Pano erişimi reddedildi. Metni kutudan elle kopyalayın.'),true);}
};

/* --- Özel QC Etiket Grubu Düzenleyici --- */
function tagGrpWin(){
  const w=mkWin('tagGrpWin','Özel DICOM etiket grupları (QC)',720);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('Özel DICOM etiket grupları (QC)');
  w.querySelector('.sub').textContent=TX('Boylamsal takip ve QC için yalnız görmek istediğiniz DICOM etiketlerini gruplayıp kaydedin.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');

  function draw(){
    const curSlice=S.cur&&S.cur.vol?flattenTags(S.cur.vol.sliceTags[S.c[2]],{hidePHI:$('#hidePHI').checked,expandSeq:true}):[];
    const uniqMap=new Map();curSlice.forEach(r=>{if(!uniqMap.has(r.tag))uniqMap.set(r.tag,r);});
    const curList=[...uniqMap.values()];
    b.innerHTML=`
      <div class="cp-sec" style="border-top:0;margin-top:0;padding-top:0">
        <h3>${T_('Kayıtlı özel gruplar')} (${USER_TAG_GRPS.length})</h3>
        ${USER_TAG_GRPS.length?USER_TAG_GRPS.map(g=>`
          <div class="cdrow" style="margin-bottom:4px">
            <b>${esc(g.name)}</b>
            <span class="cdcnt">${g.tags.length} ${T_('etiket')}</span>
            <button class="btn" type="button" data-useg="${esc(g.id)}" style="min-height:26px;padding:2px 8px">${T_('Seç')}</button>
            <button class="btn" type="button" data-edg="${esc(g.id)}" style="min-height:26px;padding:2px 8px">${T_('Düzenle')}</button>
            <button class="btn" type="button" data-delg="${esc(g.id)}" style="min-height:26px;padding:2px 8px">×</button>
          </div>`).join(''):`<p class="menuhint" style="margin:2px 0">${T_('Henüz özel etiket grubu yok. Aşağıdan yeni grup oluşturabilirsiniz.')}</p>`}
      </div>
      <div class="cp-sec">
        <h3>${T_('Yeni / Düzenle QC Etiket Grubu')}</h3>
        <div class="cdbar">
          <input id="tgName" type="text" placeholder="${T_('Grup adı (ör. EARL Longitudinal PET)')}" style="flex:1;min-width:180px">
          <button class="btn go" id="tgSave" type="button">${T_('Grubu kaydet')}</button>
        </div>
        <label style="display:block;font-size:12px;margin:6px 0 4px;color:var(--mute)">${T_('Etiket kodları (virgül veya boşlukla ayırın, ör: 0018,0050, 0028,0030, 0054,1103, 0018,1074)')}</label>
        <textarea id="tgCodes" rows="3" style="width:100%;font-family:var(--mono);font-size:12px" placeholder="0008,0070, 0008,1090, 0018,0050, 0028,0030, 0054,1103"></textarea>
        <div class="cdbar" style="margin-top:8px">
          <input id="tgPickQ" type="search" placeholder="${T_('Açık kesitteki etiketlerden seçmek için ara…')}" style="flex:1;min-width:160px">
        </div>
        <div id="tgPickList" style="max-height:190px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:4px"></div>
      </div>
    `;
    const codesEl=b.querySelector('#tgCodes'),nameEl=b.querySelector('#tgName'),pickEl=b.querySelector('#tgPickList');
    let editId=null;
    const getCodesSet=()=>parseTagCodes(codesEl.value);
    const renderPick=()=>{
      const q=(b.querySelector('#tgPickQ').value||'').toLowerCase().trim(),sel=getCodesSet();
      const filtered=curList.filter(r=>!q||(r.key+' '+r.name+' '+r.val).toLowerCase().includes(q)).slice(0,150);
      pickEl.innerHTML=filtered.map(r=>`<label class="chk" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${esc(r.key+' '+r.name+': '+r.val)}"><input type="checkbox" data-ptag="${r.tag}"${sel.has(r.tag)?' checked':''}> ${r.key} ${esc(r.name||r.vr)}</label>`).join('')||`<span class="menuhint">${T_('Etiket bulunamadı')}</span>`;
      pickEl.querySelectorAll('[data-ptag]').forEach(ch=>ch.onchange=()=>{
        const s=getCodesSet(),t=+ch.dataset.ptag;
        if(ch.checked)s.add(t);else s.delete(t);
        codesEl.value=[...s].sort((a,b)=>a-b).map(x=>`${hex4(x>>>16)},${hex4(x&0xFFFF)}`).join(', ');
      });
    };
    renderPick();
    b.querySelector('#tgPickQ').oninput=renderPick;
    codesEl.onchange=renderPick;
    b.querySelectorAll('[data-useg]').forEach(bt=>bt.onclick=()=>{
      $('#tagGrp').value='u:'+bt.dataset.useg;renderTags();w.hidden=true;
    });
    b.querySelectorAll('[data-edg]').forEach(bt=>bt.onclick=()=>{
      const g=USER_TAG_GRPS.find(x=>x.id===bt.dataset.edg);if(!g)return;
      editId=g.id;nameEl.value=g.name;
      codesEl.value=g.tags.map(x=>`${hex4(x>>>16)},${hex4(x&0xFFFF)}`).join(', ');
      renderPick();
    });
    b.querySelectorAll('[data-delg]').forEach(bt=>bt.onclick=()=>{
      USER_TAG_GRPS=USER_TAG_GRPS.filter(x=>x.id!==bt.dataset.delg);
      saveUserTagGroups();renderTags();draw();
    });
    b.querySelector('#tgSave').onclick=()=>{
      const tags=[...getCodesSet()].sort((a,b)=>a-b);
      if(!tags.length){setStatus(TX('En az bir geçerli DICOM etiket kodu girin (ör. 0018,0050).'),true);return;}
      const nm=(nameEl.value||'').trim()||`${TX('QC Grubu')} ${USER_TAG_GRPS.length+1}`;
      if(editId){const g=USER_TAG_GRPS.find(x=>x.id===editId);if(g){g.name=nm;g.tags=tags;}}
      else{const id='g'+Date.now().toString(36);USER_TAG_GRPS.push({id,name:nm,tags});editId=id;}
      saveUserTagGroups();
      $('#tagGrp').value='u:'+editId;renderTags();
      setStatus(`${TX('Etiket grubu kaydedildi')}: ${nm} (${tags.length})`);
      draw();
    };
  }
  w._redraw=draw;
  draw();
  w.hidden=false;
}

/* --- Boylamsal (Longitudinal) QC Etiket Karşılaştırma Penceresi --- */
function tagCmpWin(){
  if(S.series.length<2){setStatus(TX('Karşılaştırma için en az 2 seri yükleyin (ör. önceki ve güncel tarama).'),true);return;}
  const w=mkWin('tagCmpWin','Boylamsal QC Etiket Karşılaştırması',960);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('Boylamsal QC Etiket Karşılaştırması');
  w.querySelector('.sub').textContent=TX('İki taramanın (ör. başlangıç ve takip) DICOM etiketlerini seçili QC grubuna göre yan yana karşılaştırır; farkları vurgular.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');

  const idxA=Math.max(0,S.series.indexOf(S.cur));
  const idxB=S.series.findIndex((_,i)=>i!==idxA);
  let selA=idxA,selB=idxB>=0?idxB:0,selGrp=$('#tagGrp')?$('#tagGrp').value:'all',diffOnly=false;

  function draw(){
    const sOpts=sel=>S.series.map((s,i)=>`<option value="${i}"${i===sel?' selected':''}>${esc(s.name)}</option>`).join('');
    const gOpts=allTagGroups().map(g=>`<option value="${esc(g.id)}"${g.id===selGrp?' selected':''}>${esc(!g.uid?TX(g.name):g.name)}</option>`).join('');
    const sA=S.series[selA],sB=S.series[selB];
    const vA=sA?ensureVol(sA):null,vB=sB?ensureVol(sB):null;
    const hide=$('#hidePHI').checked,grp=getTagGroup(selGrp),tagSet=grp.tags?new Set(grp.tags):null;
    const rA=vA?flattenTags(vA.sliceTags[0],{hidePHI:hide,expandSeq:true,tagSet}).filter(r=>!r.isSq):[];
    const rB=vB?flattenTags(vB.sliceTags[0],{hidePHI:hide,expandSeq:true,tagSet}).filter(r=>!r.isSq):[];
    const mA=new Map(),mB=new Map(),keys=[];
    const addKey=r=>{if(!keys.some(k=>k.path===r.path))keys.push(r);};
    rA.forEach(r=>{mA.set(r.path,r);addKey(r);});
    rB.forEach(r=>{mB.set(r.path,r);addKey(r);});
    const comp=keys.map(k=>{
      const a=mA.get(k.path),bv=mB.get(k.path);
      const va=a?a.val:'—',vb=bv?bv.val:'—';
      const same=a&&bv&&va===vb;
      return {path:k.path,key:k.key,name:k.name,va,vb,same};
    });
    const shown=diffOnly?comp.filter(x=>!x.same):comp;
    const nDiff=comp.filter(x=>!x.same).length,nSame=comp.length-nDiff;

    b.innerHTML=`
      <div class="cdbar">
        <label>${T_('Seri A')} <select id="tcA" style="max-width:260px">${sOpts(selA)}</select></label>
        <label>${T_('Seri B')} <select id="tcB" style="max-width:260px">${sOpts(selB)}</select></label>
        <label>${T_('QC Grubu')} <select id="tcG">${gOpts}</select></label>
        <label class="chk"><input id="tcDiff" type="checkbox"${diffOnly?' checked':''}> ${T_('Yalnız farkları göster')}</label>
        <button class="btn" id="tcCsv" type="button">${T_('CSV kopyala')}</button>
      </div>
      <p class="menuhint" style="margin:4px 0 8px">${T_('Toplam')} ${comp.length} ${T_('etiket')} · <span style="color:#4fd18b">${nSame} ${T_('aynı')}</span> · <span style="color:#f2b84b">${nDiff} ${T_('farklı')}</span></p>
      <div class="tagwrap" style="max-height:54vh">
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead><tr><th style="text-align:left;padding:5px">Tag</th><th style="text-align:left;padding:5px">${T_('Ad')}</th><th style="text-align:left;padding:5px">${T_('Seri A')}</th><th style="text-align:left;padding:5px">${T_('Seri B')}</th><th style="text-align:left;padding:5px">${T_('Durum')}</th></tr></thead>
          <tbody>${shown.map(r=>`<tr class="${r.same?'tcmp-ok':'tcmp-diff'}"><td style="font-family:var(--mono);padding:4px 5px" title="${esc(r.path)}">${esc(r.key)}</td><td style="padding:4px 5px">${esc(r.name)}</td><td style="padding:4px 5px">${esc(r.va.slice(0,120))}</td><td style="padding:4px 5px">${esc(r.vb.slice(0,120))}</td><td class="tcmp-st" style="padding:4px 5px">${r.same?T_('Aynı'):T_('Farklı')}</td></tr>`).join('')||`<tr><td colspan="5" style="padding:8px">${T_('Fark bulunamadı.')}</td></tr>`}</tbody>
        </table>
      </div>
    `;
    b.querySelector('#tcA').onchange=e=>{selA=+e.target.value;draw();};
    b.querySelector('#tcB').onchange=e=>{selB=+e.target.value;draw();};
    b.querySelector('#tcG').onchange=e=>{selGrp=e.target.value;draw();};
    b.querySelector('#tcDiff').onchange=e=>{diffOnly=e.target.checked;draw();};
    b.querySelector('#tcCsv').onclick=async()=>{
      const lines=['Tag\tName\tSeries A\tSeries B\tStatus',...shown.map(r=>`${r.path}\t${r.name}\t${r.va}\t${r.vb}\t${r.same?'MATCH':'DIFF'}`)].join('\n');
      try{await navigator.clipboard.writeText(lines);setStatus(TX('Karşılaştırma CSV olarak panoya kopyalandı.'));}
      catch(_){setStatus(TX('Pano erişimi reddedildi.'),true);}
    };
  }
  w._redraw=draw;
  draw();
  w.hidden=false;
}

if($('#tagQ'))$('#tagQ').oninput=renderTags;
if($('#hidePHI'))$('#hidePHI').onchange=renderTags;
if($('#tagGrp'))$('#tagGrp').onchange=renderTags;
if($('#tagSeq'))$('#tagSeq').onchange=renderTags;
if($('#tagGrpEdit'))$('#tagGrpEdit').onclick=tagGrpWin;
if($('#tagCmpBtn'))$('#tagCmpBtn').onclick=tagCmpWin;
loadUserTagGroups();
