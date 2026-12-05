/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- Sürüm güncelleme & Web PWA ---------- */
/* #updOff işaretliyse açılışta otomatik kontrol yapılmaz; yalnızca Güncelle düğmesine elle basılınca kontrol edilir. */
function _updNoAuto(){try{return localStorage.getItem('dicomNoUpd')==='1';}catch(_){return false;}}
(function(){
  const btn=$('#updBtn');if(!btn)return;
  const uo=document.getElementById('updOffLbl'),uoChk=document.getElementById('updOff');
  if(uoChk){
    uoChk.checked=_updNoAuto();
    uoChk.addEventListener('change',()=>{try{localStorage.setItem('dicomNoUpd',uoChk.checked?'1':'0');}catch(_){}});
  }
  if(UPD_FILE){fileUpdater(btn,uo,uoChk);return;}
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
  async function check(){
    if(!navigator.onLine){setNetOff(true);setStatus('Çevrimdışısınız. Güncelleme için internet gerekir. Program mevcut sürümle çalışmaya devam eder.',true);return;}
    setStatus('Sürüm kontrol ediliyor.');
    let j;
    try{
      const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});
      if(!r.ok)throw new Error('http '+r.status);
      j=await r.json();
    }catch(_){setNetOff(true);setStatus('Sürüm bilgisi alınamadı. İnternet bağlantısını kontrol edin.',true);return;}
    setNetOff(false);
    if(!j||!j.version||j.version===VER){setUpdState('ok');setStatus('Program güncel. Sürüm: '+VER);return;}
    setUpdState('new');setStatus('Yeni sürüm indiriliyor.');
    try{
      await reg.update();
      waiting=reg.waiting||await waitInstalled(reg.installing).catch(()=>null);
      if(waiting)ready(j.version);else{btn.classList.add('ready');setUpdState('new');setStatus('Yeni sürüm hazır: '+j.version+'. Yüklü görüntüler kapanacak. Güncellemek için düğmeye tekrar basın.');}
    }catch(_){waiting=null;setStatus('Güncelleme tamamlanamadı. Sayfayı yenileyip tekrar deneyin.',true);}
  }
  function apply(){
    let done=false;
    const go=()=>{if(done)return;done=true;location.reload();};
    navigator.serviceWorker.addEventListener('controllerchange',go);
    try{if(waiting)waiting.postMessage('skip');}catch(_){}
    setTimeout(go,waiting?4000:300);
  }
  btn.addEventListener('click',async()=>{
    if(busy)return;busy=true;btn.disabled=true;
    try{if(btn.classList.contains('ready'))apply();else await check();}
    finally{busy=false;btn.disabled=false;}
  });
  navigator.serviceWorker.addEventListener('message',e=>{
    const d=e.data;if(!d||d.t!=='swnew')return;
    try{if(e.ports&&e.ports[0])e.ports[0].postMessage('ok');}catch(_){}
    if(d.v===VER)return;
    btn.classList.add('ready');setUpdState('new');
    setStatus('Yeni sürüm hazır: '+d.v+'. Yüklü görüntüler kapanacak. Güncellemek için düğmeye tekrar basın.');
  });
  try{navigator.serviceWorker.startMessages();}catch(_){}
  navigator.serviceWorker.register('sw.js').then(r=>{
    reg=r;btn.hidden=false;if(uo)uo.hidden=false;
    head('link',{rel:'manifest',href:'manifest.webmanifest'});
    head('link',{rel:'apple-touch-icon',href:'icon-192.png'});
    if(!_updNoAuto()&&navigator.onLine)setTimeout(()=>{if(!_updNoAuto()&&!busy)check();},1200);
  }).catch(()=>{});
  if(uoChk)uoChk.addEventListener('change',()=>{if(!uoChk.checked&&reg&&navigator.onLine&&!busy)check();});
})();

/* Tek dosya (file://) güncellemesi:
   #updOff işaretli değilse açılışta bir kez sessizce version.json kontrol edilir;
   işaretliyse yalnızca kullanıcı "Güncelle" düğmesine elle bastığında kontrol edilip indirilir. */
function fileUpdater(btn,uo,uoChk){
  if(!UPDATE_URL)return;
  btn.hidden=false;if(uo)uo.hidden=false;
  const BASE=UPDATE_URL.replace(/\/?$/,'/');
  let busy=false,file=null;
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
  const net=()=>setNetOff(!navigator.onLine);
  window.addEventListener('online',net);window.addEventListener('offline',net);net();
  async function autoCheck(){
    if(_updNoAuto()||!navigator.onLine||busy||file)return;
    try{
      const j=await getJSON();
      setNetOff(false);
      if(!j||!j.version||cmpV(j.version,VER)<=0){setUpdState('ok');return;}
      setUpdState('new');
      const ask=$('#updAsk'),ut=$('#uaText'),yes=$('#uaYes'),no=$('#uaNo');
      if(ask&&ut&&yes&&no){
        ut.textContent=TX('Yeni sürüm mevcut')+': '+j.version+' ('+VER+' → '+j.version+').';
        ask.hidden=false;
        no.onclick=()=>{ask.hidden=true;};
        yes.onclick=async()=>{ask.hidden=true;if(!busy){busy=true;btn.disabled=true;try{await download(j);}catch(_){}finally{busy=false;btn.disabled=false;}}};
      }
    }catch(_){}
  }
  if(!_updNoAuto()&&navigator.onLine)setTimeout(autoCheck,1500);
  if(uoChk)uoChk.addEventListener('change',()=>{if(!uoChk.checked&&navigator.onLine)autoCheck();});
  btn.addEventListener('click',async()=>{
    if(busy)return;
    if(file){save();return;}
    if(!navigator.onLine){setNetOff(true);setStatus('Çevrimdışısınız. Güncelleme için internet gerekir. Program mevcut sürümle çalışmaya devam eder.',true);return;}
    busy=true;btn.disabled=true;
    setStatus('Sürüm kontrol ediliyor.');
    try{
      const j=await getJSON();
      setNetOff(false);
      if(!j||!j.version||cmpV(j.version,VER)<=0){setUpdState('ok');setStatus('Program güncel. Sürüm: '+VER);return;}
      setUpdState('new');
      await download(j);
    }catch(_){
      setStatus('Güncelleme indirilemedi. İnternet bağlantısını kontrol edin.',true);
    }finally{busy=false;btn.disabled=false;}
  });
}

/* --- açılış: tüm parçalar yüklendikten sonra örnek fantom --- */
loadSample();
