/*! DICOM GÖRÜNTÜLEYİCİ · © 2026 Medikal Fizik Uzmanı Yemliha Enes Tüten · yemlihaenestutenwork@gmail.com · MIT Lisansı (LICENSE). JPEG 2000 çözücü: Mozilla pdf.js, Apache 2.0. RAR/tar: libarchive, BSD (THIRD_PARTY_NOTICES.md). */
/* DICOM Görüntüleyici: çevrimdışı önbellek. Sürüm değişince bu dosya da değişir. */
const VERSION='V.10.3.1';
const CACHE='dicom-viewer-'+VERSION;
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png'];
self.addEventListener('install',e=>{
  /* yeni sürüm beklemeden devreye girer */
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('dicom-viewer-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
    .then(()=>self.clients.matchAll({type:'window'})).then(cs=>Promise.all(cs.map(c=>new Promise(res=>{
      /* V.7 ve sonraki sayfalar yanıt verir ve yenilemeye kendisi karar verir (görüntü yüklüyse yenilemez).
         Yanıt vermeyen eski sürüm sekmesi yeni sürümle bir kez yeniden açılır. */
      let ok=false;const ch=new MessageChannel();ch.port1.onmessage=()=>{ok=true;res();};
      try{c.postMessage({t:'swnew',v:VERSION},[ch.port2]);}catch(_){}
      setTimeout(()=>{if(!ok&&c.navigate)c.navigate(c.url).catch(()=>{});res();},2000);
    })))).catch(()=>{}));
});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting();});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.endsWith('/version.json'))return;           /* sürüm kontrolü her zaman ağdan */
  /* sayfanın kendisi: önce ağ (her açılışta en güncel sürüm), ağ yoksa önbellek */
  /* yalnızca görüntüleyicinin kendisi index.html anahtarına yazılır (indir.html gibi diğer sayfalar kendi adıyla) */
  const main=u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'),page=e.request.mode==='navigate'||main;
  if(page){
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(main?'index.html':e.request,c));}return r;})
      .catch(()=>caches.match(main?'index.html':e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html')).then(r=>r||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
