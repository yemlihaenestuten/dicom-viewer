#!/usr/bin/env python3
"""Kullanım: python3 tools/make_site.py V.1 [YAYIN_URL]  -> depo köküne yazar"""
import sys,os,json,re,subprocess
from PIL import Image,ImageDraw
ver=sys.argv[1] if len(sys.argv)>1 else 'V.1'
url=sys.argv[2] if len(sys.argv)>2 else ''
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d=root+'/src/'
o=root+'/'
os.makedirs(o,exist_ok=True)
parts=['p1_head.html','p0b_i18n_more.js','p0_i18n.js','p0c_v7.js','p0e_i18n_v11.js','p0d_guide.js','p2a_dicom.js','p2c_jpx.js','p2d_codecs.js','p2e_libarchive.js','p2f_libarchive_wasm.js','p2b_volume.js','p3a_core.js','p3b_ui.js','p3c_studies.js','p3e_tools.js','p3f_rt2.js','p3g_rad.js','p3h_rad2.js','p3i_v7ek.js','p3j_dosesum.js','p3k_qa.js','p3l_film.js','p3m_4dct.js','p3n_portal.js','p3o_colorprof.js','p3p_tags.js','p3q_view_plus.js','p3r_io_reg.js','p3s_rt_onc.js','p3t_nm_qc.js','p3u_tps_harm.js','p3v_nm_plus.js','p3w_nm_pro.js','p3x_dicomweb.js','p3d_update.js','p4_tail.html']
SIG='/*! DICOM GÖRÜNTÜLEYİCİ · © 2026 Medikal Fizik Uzmanı Yemliha Enes Tüten · yemlihaenestutenwork@gmail.com · GNU GPLv3 (LICENSE). JPEG 2000 çözücü: Mozilla pdf.js, Apache 2.0. RAR/tar: libarchive, BSD (THIRD_PARTY_NOTICES.md). */\n'
# p2a_dicom + p2c_jpx + p2d_codecs ayrı <script id="dcmCore"> bloğunda durur: ana iş parçacığında normal çalışır,
# Web Worker havuzu da aynı kodu sıfır boyut artışı ile arka plan çekirdeklerinde çalıştırır.
chunks=[]
for p in parts:
    if p=='p2a_dicom.js':chunks.append('\n</script>\n<script id="dcmCore">\n')
    chunks.append((SIG if p.endswith('.js') else '')+open(d+p,encoding='utf-8').read())
    if p=='p2d_codecs.js':chunks.append('\n</script>\n<script>\n')
html=''.join(chunks)
assert len(re.findall(r"const VER='[^']*';",html))==1
html=re.sub(r"const VER='[^']*';","const VER='%s';"%ver,html)
html=html.replace("const UPDATE_URL='';","const UPDATE_URL=%s;"%json.dumps(url))
import datetime as _dt
assert html.count("const BUILD_DATE='';")==1
html=html.replace("const BUILD_DATE='';","const BUILD_DATE='%s';"%_dt.date.today().strftime('%d.%m.%Y'))
open(o+'index.html','w',encoding='utf-8').write(html)
open(o+'DICOM_Goruntuleyici.html','w',encoding='utf-8').write(html)

# Güncellemesiz / %100 Ağsız (Air-Gapped) sürüm: p3d_update.js, p3x_dicomweb.js, UPDATE_URL ve #updBtn yok; CSP connect-src 'none'
chunks_off=[]
for p in parts:
    if p=='p2a_dicom.js':chunks_off.append('\n</script>\n<script id="dcmCore">\n')
    if p=='p3x_dicomweb.js':
        continue
    if p=='p3d_update.js':
        chunks_off.append(SIG+'/* Güncellemesiz / %100 Ağsız sürüm (Air-Gapped) */\nloadSample();\n')
    else:
        chunks_off.append((SIG if p.endswith('.js') else '')+open(d+p,encoding='utf-8').read())
    if p=='p2d_codecs.js':chunks_off.append('\n</script>\n<script>\n')
html_off=''.join(chunks_off)
html_off=re.sub(r"const VER='[^']*';","const VER='%s';"%ver,html_off)
html_off=html_off.replace("const BUILD_DATE='';","const BUILD_DATE='%s';"%_dt.date.today().strftime('%d.%m.%Y'))
CSP='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\' blob:; worker-src blob:; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; connect-src \'none\';">'
html_off=html_off.replace('<meta charset="utf-8">','<meta charset="utf-8">\n'+CSP,1)
html_off=re.sub(r'<div class="welcome" id="updAsk"[\s\S]*?</div>\s*</div>\s*\n','',html_off,count=1)
html_off=html_off.replace('<button id="updBtn" class="upd" type="button" hidden>Güncelle</button>','')
html_off=html_off.replace('<label id="updOffLbl" class="updoff" hidden><input id="updOff" type="checkbox"><span id="updOffTx">Güncelleme</span></label>','')
html_off=re.sub(r'\s*<button type="button" role="menuitem" data-a="dicomweb">[^<]*</button>','',html_off)
assert abs(len(html)-len(html_off))<30000,'offline build size mismatch'
open(o+'DICOM_Goruntuleyici_Offline.html','w',encoding='utf-8').write(html_off)
open(o+'version.json','w').write(json.dumps({'version':ver,'date':__import__('datetime').date.today().isoformat(),'name':'DICOM Görüntüleyici'},ensure_ascii=False)+'\n')
open(o+'sw.js','w',encoding='utf-8').write(SIG+"""/* DICOM Görüntüleyici: çevrimdışı önbellek. Sürüm değişince bu dosya da değişir. */
const VERSION='%s';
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
"""%ver)
open(o+'indir.html','w',encoding='utf-8').write(open(d+'indir.html',encoding='utf-8').read())  # tek tıkla indirme sayfası
open(o+'manifest.webmanifest','w',encoding='utf-8').write(json.dumps({
 'name':'DICOM Görüntüleyici','short_name':'DICOM','description':'CT, MR, X-ray, PET DICOM viewer. Offline, single file.',
 'start_url':'./','scope':'./','display':'standalone','background_color':'#000000','theme_color':'#000000','lang':'tr',
 'icons':[{'src':'icon-192.png','sizes':'192x192','type':'image/png'},{'src':'icon-512.png','sizes':'512x512','type':'image/png'},{'src':'icon-maskable.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},ensure_ascii=False,indent=1)+'\n')
# ---- simge: koyu camgöbeği zemin, aksiyel beyin kesiti, nişangâh ----
LOGO_SVG=("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>"
 "<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1b4b55'/><stop offset='1' stop-color='#0a1317'/></linearGradient>"
 "<radialGradient id='b' cx='.5' cy='.45' r='.6'><stop offset='0' stop-color='#b3bec7'/><stop offset='1' stop-color='#6c7a85'/></radialGradient></defs>"
 "<rect width='64' height='64' rx='14' fill='url(#g)'/>"
 "<ellipse cx='32' cy='33' rx='15.5' ry='18.5' fill='#eef3f6'/>"
 "<ellipse cx='32' cy='33' rx='12.6' ry='15.6' fill='url(#b)'/>"
 "<path d='M32 18.5V47.5' stroke='#566470' stroke-width='.9'/>"
 "<ellipse cx='28.6' cy='31.5' rx='2.1' ry='5.2' transform='rotate(-14 28.6 31.5)' fill='#27323a'/>"
 "<ellipse cx='35.4' cy='31.5' rx='2.1' ry='5.2' transform='rotate(14 35.4 31.5)' fill='#27323a'/>"
 "<g stroke='#4cc2b0' stroke-width='2.4' stroke-linecap='round'><path d='M7 33H14M50 33H57M32 7V12M32 54V57'/></g>"
 "<circle cx='32' cy='33' r='2' fill='#f2b84b'/></svg>")
import urllib.parse as _up
LOGO_URI='data:image/svg+xml,'+_up.quote(LOGO_SVG,safe=":/=' ")
for f in ('index.html','DICOM_Goruntuleyici.html','DICOM_Goruntuleyici_Offline.html'):
    t=open(o+f,encoding='utf-8').read()
    assert t.count('LOGO_DATA_URI')==2
    open(o+f,'w',encoding='utf-8').write(t.replace('LOGO_DATA_URI',LOGO_URI))
def icon(size,full):
    """full=True: maskable (kenarsız zemin, içerik güvenli bölgede)"""
    S=size*4;im=Image.new('RGBA',(S,S),(0,0,0,0))
    bg=Image.new('RGBA',(S,S));gd=ImageDraw.Draw(bg)
    for y in range(S):
        k=y/(S-1);gd.line([(0,y),(S,y)],fill=(int(27+(10-27)*k),int(75+(19-75)*k),int(85+(23-85)*k),255))
    mask=Image.new('L',(S,S),0);md=ImageDraw.Draw(mask)
    if full:md.rectangle([0,0,S,S],fill=255)
    else:md.rounded_rectangle([0,0,S-1,S-1],radius=int(S*14/64),fill=255)
    im.paste(bg,(0,0),mask)
    g=ImageDraw.Draw(im)
    sc=(S/64)*(0.78 if full else 1.0);ox=S/2-32*sc;oy=S/2-32*sc
    X=lambda v:ox+v*sc;Y=lambda v:oy+v*sc
    def ell(cx,cy,rx,ry,fill):g.ellipse([X(cx-rx),Y(cy-ry),X(cx+rx),Y(cy+ry)],fill=fill)
    ell(32,33,15.5,18.5,(238,243,246,255))
    # beyin: içten dışa koyulaşan katmanlar
    for i in range(24):
        k=i/23;c=(int(108+(179-108)*k),int(122+(190-122)*k),int(133+(199-133)*k),255)
        ell(32,33-1.2*k,12.6*(1-0.55*k),15.6*(1-0.55*k),c)
    g.line([X(32),Y(18.5),X(32),Y(47.5)],fill=(86,100,112,255),width=max(1,int(.9*sc)))
    for cx,ang in ((28.6,-14),(35.4,14)):
        v=Image.new('RGBA',(S,S),(0,0,0,0));vd=ImageDraw.Draw(v)
        vd.ellipse([X(cx-2.1),Y(31.5-5.2),X(cx+2.1),Y(31.5+5.2)],fill=(39,50,58,255))
        v=v.rotate(-ang,center=(X(cx),Y(31.5)),resample=Image.BICUBIC);im.alpha_composite(v);g=ImageDraw.Draw(im)
    w=max(2,int(2.4*sc));ac=(76,194,176,255)
    for (x1,y1,x2,y2) in ((7,33,14,33),(50,33,57,33),(32,7,32,12),(32,54,32,57)):
        g.line([X(x1),Y(y1),X(x2),Y(y2)],fill=ac,width=w)
        for (px,py) in ((x1,y1),(x2,y2)):g.ellipse([X(px)-w/2,Y(py)-w/2,X(px)+w/2,Y(py)+w/2],fill=ac)
    ell(32,33,2,2,(242,184,75,255))
    return im.resize((size,size),Image.LANCZOS)
icon(192,False).save(o+'icon-192.png');icon(512,False).save(o+'icon-512.png');icon(512,True).save(o+'icon-maskable.png')
print('site hazır',ver,url or '(adres yok)',len(html)//1024,'KB')
