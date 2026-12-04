/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- V.11.6 İsteğe Bağlı DICOMweb (QIDO-RS / WADO-RS) İstemcisi ----------
   Yalnızca Standart sürümde yer alır (Güncellemesiz / Air-Gapped sürümde tamamen çıkarılır).
   Açılışta 0 ağ çağrısı yapar; yalnızca kullanıcı PACS adresini girip Ara / Yükle dediğinde bağlanır.
   PS3.18 uyumlu: QIDO-RS (studies/series), WADO-RS (multipart/related; type="application/dicom").
   0 dış kütüphane, 0 AI. */

function dwVal(ds,tag){
  if(!ds||!ds[tag]||!ds[tag].Value||!ds[tag].Value.length)return '';
  const v=ds[tag].Value[0];
  if(v&&typeof v==='object')return v.Alphabetic||v.Ideographic||v.Phonetic||'';
  return String(v);
}

/* Saf JS ikili multipart/related; type="application/dicom" ayrıştırıcı (UTF-8 bozulması olmadan) */
function parseMultipartDicom(arrayBuf,contentType){
  const u8=new Uint8Array(arrayBuf);
  if(u8.length<132)return [];
  /* Tek parça doğrudan application/dicom yanıtıysa */
  if(contentType&&/application\/dicom\b/i.test(contentType)&&!/multipart/i.test(contentType)){
    return [arrayBuf];
  }
  let boundary='';
  if(contentType){
    const m=/boundary\s*=\s*"?([^";\s]+)"?/i.exec(contentType);
    if(m)boundary=m[1];
  }
  /* CORS Content-Type gizlediyse ilk satırdan --boundary yakala */
  if(!boundary){
    let eol=0;while(eol<Math.min(u8.length,256)&&u8[eol]!==10)eol++;
    const line=String.fromCharCode(...u8.subarray(0,eol)).replace(/\r$/,'').trim();
    if(line.startsWith('--')&&line.length>3)boundary=line.slice(2);
  }
  if(!boundary){
    /* DICM magic 128. baytta varsa ham tek DICOM olarak döndür */
    if(u8[128]===68&&u8[129]===73&&u8[130]===67&&u8[131]===77)return [arrayBuf];
    return [];
  }
  const delim=new TextEncoder().encode('--'+boundary);
  const dlen=delim.length;
  /* Sınır indekslerini bul */
  const pos=[];
  for(let i=0;i<=u8.length-dlen;i++){
    if(u8[i]!==delim[0])continue;
    let ok=1;for(let j=1;j<dlen;j++){if(u8[i+j]!==delim[j]){ok=0;break;}}
    if(ok){pos.push(i);i+=dlen-1;}
  }
  const out=[];
  for(let p=0;p<pos.length-1;p++){
    let start=pos[p]+dlen;
    /* -- kapanış işaretiyse dur */
    if(u8[start]===45&&u8[start+1]===45)break;
    if(u8[start]===13&&u8[start+1]===10)start+=2;
    else if(u8[start]===10)start+=1;
    let end=pos[p+1];
    if(end>=2&&u8[end-2]===13&&u8[end-1]===10)end-=2;
    else if(end>=1&&u8[end-1]===10)end-=1;
    /* Parça başlığı sonu (\r\n\r\n veya \n\n) */
    let bodyStart=-1;
    for(let i=start;i<end-3;i++){
      if(u8[i]===13&&u8[i+1]===10&&u8[i+2]===13&&u8[i+3]===10){bodyStart=i+4;break;}
      if(u8[i]===10&&u8[i+1]===10){bodyStart=i+2;break;}
    }
    if(bodyStart<0||bodyStart>=end)continue;
    out.push(u8.slice(bodyStart,end).buffer);
  }
  return out;
}

function dicomWebWin(){
  const w=mkWin('dicomWebWin','DICOMweb · PACS Bağlantısı (QIDO-RS / WADO-RS)',860);
  const wb=w.querySelector('.wbody');
  let savedUrl='';try{savedUrl=localStorage.getItem('dicomWebUrl')||'';}catch(_){}
  wb.innerHTML=`
    <p class="hint" style="margin:0 0 8px">${esc(TX('Yerel veya hastane PACS sunucusuna (Clarus, Orthanc, dcm4chee vb.) yalnızca siz tıkladığınızda PS3.18 QIDO-RS / WADO-RS ile bağlanır. Açılışta otomatik bağlantı yapılmaz.'))}</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <label style="flex:2;min-width:240px;display:flex;flex-direction:column;gap:2px;font-size:12px">${esc(TX('DICOMweb Kök Adresi (URL)'))}<input id="dwUrl" type="url" placeholder="http://localhost:8024" value="${esc(savedUrl||'http://localhost:8024')}" style="width:100%"></label>
      <label style="flex:1;min-width:160px;display:flex;flex-direction:column;gap:2px;font-size:12px">${esc(TX('Authorization (isteğe bağlı, saklanmaz)'))}<input id="dwAuth" type="password" placeholder="Bearer ... / Basic ..." style="width:100%"></label>
    </div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <label class="chk">${esc(TX('Hasta Adı'))} <input id="dwName" type="text" placeholder="*" style="width:110px"></label>
      <label class="chk">${esc(TX('Hasta ID'))} <input id="dwPid" type="text" style="width:92px"></label>
      <label class="chk">${esc(TX('Modalite'))} <input id="dwMod" type="text" placeholder="CT, MR, PT" style="width:82px"></label>
      <label class="chk">${esc(TX('Tarih'))} <input id="dwDate" type="text" placeholder="YYYYMMDD" style="width:92px"></label>
      <button class="btn pri" id="dwSearch" type="button">${esc(TX('Tetkik Ara (QIDO-RS)'))}</button>
    </div>
    <div id="dwMsg" style="font-size:12px;margin-bottom:8px;color:var(--mute)"></div>
    <div id="dwStudies" style="max-height:200px;overflow:auto;margin-bottom:8px"></div>
    <div id="dwSeries" style="max-height:220px;overflow:auto"></div>
  `;
  const urlIn=wb.querySelector('#dwUrl'),authIn=wb.querySelector('#dwAuth'),msg=wb.querySelector('#dwMsg'),stDiv=wb.querySelector('#dwStudies'),srDiv=wb.querySelector('#dwSeries');
  function baseUrl(){return urlIn.value.trim().replace(/\/+$/,'');}
  function hdrs(accept){
    const h={'Accept':accept};
    const a=authIn.value.trim();if(a)h['Authorization']=a;
    return h;
  }
  function setMsg(t,err){msg.style.color=err?'#f59e0b':'var(--accent)';msg.textContent=t;}

  async function searchStudies(){
    const base=baseUrl();if(!base){setMsg(TX('DICOMweb adresini girin.'),true);return;}
    try{localStorage.setItem('dicomWebUrl',base);}catch(_){}
    const qs=new URLSearchParams({includefield:'all',limit:'50'});
    const nm=wb.querySelector('#dwName').value.trim(),pid=wb.querySelector('#dwPid').value.trim(),md=wb.querySelector('#dwMod').value.trim(),dt=wb.querySelector('#dwDate').value.trim();
    if(nm){qs.set('PatientName',nm);qs.set('fuzzymatching','true');}
    if(pid)qs.set('PatientID',pid);
    if(md)qs.set('ModalitiesInStudy',md);
    if(dt)qs.set('StudyDate',dt);
    setMsg(TX('QIDO-RS tetkik listesi sorgulanıyor…'));
    stDiv.innerHTML='';srDiv.innerHTML='';
    try{
      const r=await fetch(base+'/studies?'+qs.toString(),{headers:hdrs('application/dicom+json')});
      if(!r.ok)throw new Error('HTTP '+r.status);
      const list=r.status===204?[]:await r.json();
      if(!Array.isArray(list)||!list.length){setMsg(TX('Eşleşen tetkik bulunamadı.'));return;}
      setMsg(`${list.length} ${TX('tetkik bulundu. Serileri görmek için bir tetkik seçin.')}`);
      stDiv.innerHTML=`<table class="gtb" style="width:100%"><tr><th>${esc(TX('Hasta'))}</th><th>ID</th><th>${esc(TX('Tarih'))}</th><th>${esc(TX('Modalite'))}</th><th>${esc(TX('Açıklama'))}</th><th></th></tr>`+
        list.map((ds,i)=>{
          const uid=dwVal(ds,'0020000D'),pn=dwVal(ds,'00100010')||'—',id=dwVal(ds,'00100020')||'—',d=dwVal(ds,'00080020')||'—',mod=(ds['00080061']&&ds['00080061'].Value?ds['00080061'].Value.join('/'):'—'),desc=dwVal(ds,'00081030')||'—';
          return `<tr><td>${esc(pn)}</td><td>${esc(id)}</td><td>${esc(d)}</td><td>${esc(mod)}</td><td>${esc(desc)}</td><td><button class="btn dwOpenSt" data-uid="${esc(uid)}" type="button">${esc(TX('Seriler'))}</button></td></tr>`;
        }).join('')+'</table>';
      stDiv.querySelectorAll('.dwOpenSt').forEach(b=>b.onclick=()=>loadSeriesList(b.dataset.uid));
    }catch(e){
      setMsg(`${TX('Bağlantı hatası')}: ${e.message}. ${TX('Sunucunun çalıştığından ve CORS (Access-Control-Allow-Origin) izninin açık olduğundan emin olun.')}`,true);
    }
  }

  async function loadSeriesList(studyUid){
    const base=baseUrl();
    setMsg(TX('QIDO-RS seri listesi alınıyor…'));
    srDiv.innerHTML='';
    try{
      const r=await fetch(`${base}/studies/${encodeURIComponent(studyUid)}/series?includefield=all`,{headers:hdrs('application/dicom+json')});
      if(!r.ok)throw new Error('HTTP '+r.status);
      const list=r.status===204?[]:await r.json();
      if(!Array.isArray(list)||!list.length){setMsg(TX('Bu tetkikte seri bulunamadı.'));return;}
      setMsg(`${list.length} ${TX('seri listelendi. Yüklemek istediklerinizi seçin.')}`);
      srDiv.innerHTML=`<div class="row" style="gap:8px;margin-bottom:6px"><button class="btn pri" id="dwLoadSel" type="button">${esc(TX('Seçili Serileri Yükle (WADO-RS)'))}</button></div>`+
        `<table class="gtb" style="width:100%"><tr><th></th><th>#</th><th>${esc(TX('Modalite'))}</th><th>${esc(TX('Seri Açıklaması'))}</th><th>${esc(TX('Kesit'))}</th></tr>`+
        list.map(ds=>{
          const suid=dwVal(ds,'0020000E'),sn=dwVal(ds,'00200011')||'—',mod=dwVal(ds,'00080060')||'OT',desc=dwVal(ds,'0008103E')||'—',cnt=dwVal(ds,'00201209')||'—';
          return `<tr><td><input class="dwChk" type="checkbox" value="${esc(suid)}" checked></td><td>${esc(sn)}</td><td><b>${esc(mod)}</b></td><td>${esc(desc)}</td><td>${esc(cnt)}</td></tr>`;
        }).join('')+'</table>';
      srDiv.querySelector('#dwLoadSel').onclick=()=>retrieveSelected(studyUid);
    }catch(e){
      setMsg(`${TX('Seri listesi alınamadı')}: ${e.message}`,true);
    }
  }

  async function retrieveSelected(studyUid){
    const suids=[...srDiv.querySelectorAll('.dwChk:checked')].map(c=>c.value);
    if(!suids.length){setMsg(TX('En az bir seri seçin.'),true);return;}
    const base=baseUrl(),files=[];
    let idx=0;
    for(const suid of suids){
      idx++;setMsg(`WADO-RS (${idx}/${suids.length}) ${TX('indiriliyor…')}`);
      try{
        const r=await fetch(`${base}/studies/${encodeURIComponent(studyUid)}/series/${encodeURIComponent(suid)}`,{headers:hdrs('multipart/related; type="application/dicom"')});
        if(!r.ok)throw new Error('HTTP '+r.status);
        const ct=r.headers.get('content-type')||'';
        const ab=await r.arrayBuffer();
        const parts=parseMultipartDicom(ab,ct);
        parts.forEach((buf,k)=>files.push(new File([buf],`wado_${idx}_${k+1}.dcm`,{type:'application/dicom'})));
      }catch(e){
        setMsg(`WADO-RS ${TX('hatası')}: ${e.message}`,true);return;
      }
    }
    if(!files.length){setMsg(TX('DICOM verisi ayrıştırılamadı (multipart/related yanıtı boş).'),true);return;}
    setMsg(`${files.length} ${TX('DICOM dosyası alındı, görüntüleyiciye yükleniyor…')}`);
    w.hidden=true;
    if(typeof loadFiles==='function')await loadFiles(files);
  }

  wb.querySelector('#dwSearch').onclick=searchStudies;
}

/* V.11.6 İngilizce geri düşüş anahtarları */
(function(){
  if(typeof EXACT==='undefined'||!EXACT.en)return;
  const M={
    '🌐 DICOMweb (PACS: QIDO-RS / WADO-RS)':'🌐 DICOMweb (PACS: QIDO-RS / WADO-RS)',
    'DICOMweb · PACS Bağlantısı (QIDO-RS / WADO-RS)':'DICOMweb · PACS Connection (QIDO-RS / WADO-RS)',
    'DICOMweb Kök Adresi (URL)':'DICOMweb Base URL',
    'Authorization (isteğe bağlı, saklanmaz)':'Authorization (optional, not stored)',
    'Hasta Adı':'Patient Name',
    'Hasta ID':'Patient ID',
    'Modalite':'Modality',
    'Tarih':'Date',
    'Tetkik Ara (QIDO-RS)':'Search Studies (QIDO-RS)',
    'Seriler':'Series',
    'Seçili Serileri Yükle (WADO-RS)':'Load Selected Series (WADO-RS)',
    'Seri Açıklaması':'Series Description',
    'Kesit':'Instances',
    'Bağlantı hatası':'Connection error',
    'QIDO-RS tetkik listesi sorgulanıyor…':'Querying QIDO-RS studies…',
    'Eşleşen tetkik bulunamadı.':'No matching studies found.',
    'tetkik bulundu. Serileri görmek için bir tetkik seçin.':'studies found. Select a study to list its series.',
    'QIDO-RS seri listesi alınıyor…':'Fetching QIDO-RS series list…',
    'seri listelendi. Yüklemek istediklerinizi seçin.':'series listed. Select which to load.',
    'indiriliyor…':'retrieving…',
    'DICOM dosyası alındı, görüntüleyiciye yükleniyor…':'DICOM instances retrieved, loading into viewer…'
  };
  Object.keys(M).forEach(k=>{if(!EXACT.en[k])EXACT.en[k]=M[k];});
})();
