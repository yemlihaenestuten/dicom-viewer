/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- Çevrimdışı kayıt (PWA) ve sürüm güncelleme ---------- */
const NO_UPD_KEY='dicomNoUpd';
function isNoUpd(){try{return localStorage.getItem(NO_UPD_KEY)==='1';}catch(_){return false;}}
function setNoUpd(v){try{if(v)localStorage.setItem(NO_UPD_KEY,'1');else localStorage.removeItem(NO_UPD_KEY);}catch(_){}}
function bindUpdOff(btn,onToggle){
  const lbl=document.getElementById('updOffLbl'),chk=document.getElementById('updOff');
  if(!lbl||!chk)return;
  lbl.hidden=false;chk.checked=isNoUpd();
  chk.addEventListener('change',()=>{
    setNoUpd(chk.checked);
    if(chk.checked){
      btn.classList.remove('ready');setUpdState('');
      const ask=document.getElementById('updAsk');if(ask)ask.hidden=true;
      setStatus(TX('Güncelleme kontrolü kapatıldı. Program GitHub\'a bakmaz.'));
    }
    if(onToggle)onToggle(chk.checked);
  });
}
(function(){
  const btn=$('#updBtn');if(!btn)return;
  /* Tek dosya olarak (file://) açıldığında: yalnızca yayın adresi varsa düğme o adresi açar */
  if(UPD_FILE){fileUpdater(btn);return;}
  const net=()=>setNetOff(!navigator.onLine);
  window.addEventListener('online',net);window.addEventListener('offline',net);net();
  if(!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol))return;
  let reg=null,waiting=null,busy=false;
  function head(tag,attrs){const e=document.createElement(tag);Object.keys(attrs).forEach(k=>e.setAttribute(k,attrs[k]));document.head.appendChild(e);}
  function waitInstalled(w){
    return new Promise((res,rej)=>{
      if(!w)return rej(new Error('no worker'));
      if(w.state==='installed')return res(w);
      w.addEventListener('statechange',()=>{if(w.state==='installed')res(w);else if(w.state==='redundant')rej(new Error('redundant'));});
    });
  }
  function ready(ver){
    btn.classList.add('ready');setUpdState('new');
    setStatus('Yeni sürüm hazır: '+ver+'. Yüklü görüntüler kapanacak. Güncellemek için düğmeye tekrar basın.');
  }
  async function check(silent){
    if(isNoUpd()){if(!silent)setStatus(TX('Güncelleme alma seçili; GitHub kontrol edilmiyor. Kontrol etmek için işareti kaldırın.'));return;}
    if(!navigator.onLine){setNetOff(true);if(!silent)setStatus('Çevrimdışısınız. Güncelleme için internet gerekir. Program mevcut sürümle çalışmaya devam eder.',true);return;}
    if(!silent)setStatus('Sürüm kontrol ediliyor.');
    let j;
    try{
      const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});
      if(!r.ok)throw new Error('http '+r.status);
      j=await r.json();
    }catch(_){setNetOff(true);if(!silent)setStatus('Sürüm bilgisi alınamadı. İnternet bağlantısını kontrol edin.',true);return;}
    setNetOff(false);
    if(!j||!j.version||j.version===VER){setUpdState('ok');if(!silent)setStatus('Program güncel. Sürüm: '+VER);return;}
    setUpdState('new');if(!silent)setStatus('Yeni sürüm indiriliyor.');
    try{
      await reg.update();
      waiting=reg.waiting||await waitInstalled(reg.installing).catch(()=>null);
      /* henüz kendi görüntüsünü yüklememiş kullanıcı için kendiliğinden yenile */
      const fresh=!S.series.length||S.series.every(s=>s.sample);
      if(fresh){setStatus('Yeni sürüm yükleniyor: '+j.version);setTimeout(()=>location.reload(),600);return;}
      if(waiting)ready(j.version);else{btn.classList.add('ready');setUpdState('new');setStatus('Yeni sürüm hazır: '+j.version+'. Yüklü görüntüler kapanacak. Güncellemek için düğmeye tekrar basın.');}
    }catch(_){waiting=null;if(!silent)setStatus('Güncelleme tamamlanamadı. Sayfayı yenileyip tekrar deneyin.',true);}
  }
  function apply(){
    let done=false;
    const go=()=>{if(done)return;done=true;location.reload();};
    navigator.serviceWorker.addEventListener('controllerchange',go);
    try{if(waiting)waiting.postMessage('skip');}catch(_){}
    setTimeout(go,waiting?4000:300);
  }
  btn.addEventListener('click',async()=>{
    if(isNoUpd()){setStatus(TX('Güncelleme alma seçili; GitHub kontrol edilmiyor. Kontrol etmek için işareti kaldırın.'));return;}
    if(busy)return;busy=true;btn.disabled=true;
    try{if(btn.classList.contains('ready'))apply();else await check(false);}
    finally{busy=false;btn.disabled=false;}
  });
  /* yeni service worker etkinleşince haber verir: yanıtla, kendi görüntüsü yoksa yeni sürümle yenile */
  navigator.serviceWorker.addEventListener('message',e=>{
    const d=e.data;if(!d||d.t!=='swnew')return;
    try{if(e.ports&&e.ports[0])e.ports[0].postMessage('ok');}catch(_){}
    if(isNoUpd()||d.v===VER)return;
    const fresh=!S.series.length||S.series.every(s=>s.sample);
    if(fresh){setStatus('Yeni sürüm yükleniyor: '+d.v);setTimeout(()=>location.reload(),600);}
    else{btn.classList.add('ready');setUpdState('new');setStatus('Yeni sürüm hazır: '+d.v+'. Yüklü görüntüler kapanacak. Güncellemek için düğmeye tekrar basın.');}
  });
  try{navigator.serviceWorker.startMessages();}catch(_){}
  navigator.serviceWorker.register('sw.js').then(r=>{
    reg=r;btn.hidden=false;
    bindUpdOff(btn,off=>{if(!off&&navigator.onLine&&!busy)check(true);});
    head('link',{rel:'manifest',href:'manifest.webmanifest'});
    head('link',{rel:'apple-touch-icon',href:'icon-192.png'});
    if(!isNoUpd()&&navigator.onLine)setTimeout(()=>check(true),2500);
  }).catch(()=>{});
})();

/* Tek dosya (file://) güncellemesi: yayın adresindeki version.json okunur, yeni sürüm varsa
   HTML dosyası indirilip "DICOM GÖRÜNTÜLEYİCİ_GG.AA.YYYY_V.n.html" adıyla kaydedilir.
   Otomatik kontrol yalnızca açılıştan sonraki ilk 1 dakika içinde yapılır (15 sn arayla dener).
   Sonrasında yalnızca Güncelle düğmesi kontrol eder. */
function fileUpdater(btn){
  if(!UPDATE_URL)return;
  btn.hidden=false;
  const BASE=UPDATE_URL.replace(/\/?$/,'/');
  const WINDOW_MS=60000,RETRY_MS=15000,T0=Date.now();
  let busy=false,autoDone=false,timer=0,file=null,pending=null,asked=false;
  /* sürüm karşılaştırma: V.8 < V.8.1 < V.8.1.1 < V.9 (parça parça) */
  const cmpV=(a,b)=>{const x=String(a||'').match(/\d+/g)||[],y=String(b||'').match(/\d+/g)||[];for(let i=0;i<Math.max(x.length,y.length);i++){const d=(+x[i]||0)-(+y[i]||0);if(d)return d;}return 0;};
  const pad=n=>String(n).padStart(2,'0');
  function fdate(iso){
    const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(iso||'');
    if(m)return m[3]+'.'+m[2]+'.'+m[1];
    const d=new Date();return pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+d.getFullYear();
  }
  async function getJSON(){
    const r=await fetch(BASE+'version.json?t='+Date.now(),{cache:'no-store'});
    if(!r.ok)throw new Error('http '+r.status);
    return r.json();
  }
  function save(){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(file.blob);a.download=file.name;a.style.display='none';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},60000);
    btn.classList.add('ready');
    setStatus('Yeni sürüm kaydedildi: '+file.name+'. Dosyayı İndirilenler klasöründen açın. İndirme başlamadıysa Güncelle düğmesine tekrar basın.');
  }
  async function download(j){
    setStatus('Yeni sürüm bulundu: '+j.version+'. İndiriliyor.');
    const r=await fetch(BASE+'DICOM_Goruntuleyici.html?t='+Date.now(),{cache:'no-store'});
    if(!r.ok)throw new Error('http '+r.status);
    const t=await r.text();
    if(t.indexOf('const '+"VER='"+j.version+"';")<0)throw new Error('sürüm uyuşmuyor');
    file={blob:new Blob([t],{type:'text/html;charset=utf-8'}),name:'DICOM GÖRÜNTÜLEYİCİ_'+fdate(j.date)+'_'+j.version+'.html'};
    save();
  }
  /* silent: otomatik kontrol. Ağ hatasında false döner (yeniden denenebilir). */
  function ask(j){
    asked=true;pending=j;btn.classList.add('ready');setUpdState('new');
    const A=document.getElementById('updAsk');
    document.getElementById('uaText').textContent='Yeni sürüm yayınlandı: '+fdate(j.date)+' · '+j.version+'. İndirmek ister misiniz?';
    A.hidden=false;document.getElementById('uaYes').focus();
  }
  function closeAsk(){document.getElementById('updAsk').hidden=true;}
  document.getElementById('uaYes').addEventListener('click',async()=>{
    closeAsk();if(!pending||busy)return;busy=true;btn.disabled=true;
    try{await download(pending);pending=null;}catch(_){setStatus('Güncelleme indirilemedi. İnternet bağlantısını kontrol edin.',true);}
    finally{busy=false;btn.disabled=false;}
  });
  document.getElementById('uaNo').addEventListener('click',()=>{closeAsk();setStatus('Yeni sürüm şimdi indirilmedi. İstediğinizde Güncelle düğmesine basın.');});
  const net=()=>setNetOff(!navigator.onLine);
  window.addEventListener('online',net);window.addEventListener('offline',net);net();
  async function check(silent){
    if(isNoUpd()){if(!silent)setStatus(TX('Güncelleme alma seçili; GitHub kontrol edilmiyor. Kontrol etmek için işareti kaldırın.'));return false;}
    if(!navigator.onLine){setNetOff(true);if(!silent)setStatus('Çevrimdışısınız. Güncelleme için internet gerekir. Program mevcut sürümle çalışmaya devam eder.',true);return false;}
    if(!silent)setStatus('Sürüm kontrol ediliyor.');
    let j;
    try{j=await getJSON();}catch(_){setNetOff(true);if(!silent)setStatus('Sürüm bilgisi alınamadı. İnternet bağlantısını kontrol edin.',true);return false;}
    setNetOff(false);
    if(!j||!j.version||cmpV(j.version,VER)<=0){setUpdState('ok');if(!silent)setStatus('Program güncel. Sürüm: '+VER);return true;}
    setUpdState('new');
    if(silent){if(!asked)ask(j);return true;}   /* otomatik kontrolde yalnızca bir kez sorulur */
    try{await download(j);}catch(_){setStatus('Güncelleme indirilemedi. İnternet bağlantısını kontrol edin.',true);return false;}
    return true;
  }
  function stopAuto(){autoDone=true;clearTimeout(timer);window.removeEventListener('online',onOnline);}
  async function auto(){
    if(autoDone||busy||isNoUpd())return;
    if(Date.now()-T0>WINDOW_MS){stopAuto();return;}
    busy=true;let ok=false;
    try{ok=await check(true);}finally{busy=false;}
    if(ok||file){stopAuto();return;}
    const left=WINDOW_MS-(Date.now()-T0);
    if(left<=0){stopAuto();return;}
    timer=setTimeout(auto,Math.min(RETRY_MS,left));
  }
  function onOnline(){if(isNoUpd())return;clearTimeout(timer);auto();}
  bindUpdOff(btn,off=>{
    if(off){clearTimeout(timer);}
    else if(navigator.onLine&&!busy){busy=true;check(true).finally(()=>{busy=false;});}
  });
  window.addEventListener('online',onOnline);
  if(!isNoUpd())setTimeout(auto,1500);
  btn.addEventListener('click',async()=>{
    if(isNoUpd()){setStatus(TX('Güncelleme alma seçili; GitHub kontrol edilmiyor. Kontrol etmek için işareti kaldırın.'));return;}
    if(busy)return;
    if(file){save();return;}
    closeAsk();
    busy=true;btn.disabled=true;
    try{if(await check(false))stopAuto();}
    finally{busy=false;btn.disabled=false;}
  });
}

/* --- açılış: tüm parçalar yüklendikten sonra örnek fantom --- */
loadSample();
