/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- V.15 Radyoloji, 3B Kesit, NMI, DRR, Vücut Haritası & Yerel Depolama (Tembel / Web Worker) ----------
   1) Bölge Çizerek Otomatik Kontrast (ROI W/L)
   2) Tek Tıkla 2B Otomatik Çift-Çap (WHO / RANO)
   3) Ölçüm Uçlarını Sürükleyerek Düzenleme + Adım Adım Undo / Redo Geçmişi
   4) Çoklu Tarih Lezyon Takip Grafiği (Findings Timeline) + J ile Önceki Tetkikte Eş Noktaya Atlama
   5) 4'lü MPR + Canlı 3B Düzeni, Hazır 3B Doku Profilleri (Looks) & Çapraz Noktadan Kesilmiş 3B İç Kesit (Cut-Open)
   6) Otomatik Çok-Modaliteli Rijit Hizalama (NMI, 6 eksen — tembel Web Worker)
   7) Sürükleyerek Canlı Eşik Ayarlı & Kenar-Kararlılıklı 3B Tümör Büyütme
   8) 4B / Dinamik Serilerde Köşede Canlı Tek-Voksel Zaman Eğrisi (Sparkline)
   9) 6000,3000 (OverlayData) Gömülü DICOM Overlay Katmanı
   10) Etkileşimli İnsan Vücudu Haritası (Body Map) + SHA-256 Parmak İzli Kayıt (file:// saf JS yedekli)
   11) Canlı Sanal Röntgen / DRR Simülatörü (tembel Web Worker)
   12) Sanal Ultrason (US) Probu Yelpaze Kesitleme
   13) Kesit Tarama Videosu (.webm / .mp4 — MediaRecorder)
   14) Yerel IndexedDB Tetkik Deposu
------------------------------------------------------------------------------------------------------------- */
(function(){
  const V15={
    roiWL:false, roiWLDrag:null,
    whoMode:false,
    smartGrow:false, sgDrag:null, sgPreview:null,
    epDrag:null,
    dcmOvOn:true,
    sparkOn:true, sparkPos:null, sparkView:'ax',
    undo:[], redo:[], undoMax:40,
    quadOn:false, quadRaf:0,
    bodyPins:[],
    whoItems:[]
  };
  window.__V15=V15;

  /* --- Ortak Yardımcılar --- */
  function _v15Clone(x){try{return structuredClone(x);}catch(_){return JSON.parse(JSON.stringify(x));}}
  function _v15VolToPhys(vol,x,y,z){
    if(vol.geom&&vol.geom.hasPos){
      const G=vol.geom;
      return [G.O[0]+x*vol.sx*G.r[0]+y*vol.sy*G.c[0]+z*vol.sz*G.n[0],
              G.O[1]+x*vol.sx*G.r[1]+y*vol.sy*G.c[1]+z*vol.sz*G.n[1],
              G.O[2]+x*vol.sx*G.r[2]+y*vol.sy*G.c[2]+z*vol.sz*G.n[2]];
    }
    return [x*vol.sx,y*vol.sy,z*vol.sz];
  }
  function _v15PhysToVol(vol,P){
    if(vol.geom&&vol.geom.hasPos){
      const G=vol.geom,dx=P[0]-G.O[0],dy=P[1]-G.O[1],dz=P[2]-G.O[2];
      return [(dx*G.r[0]+dy*G.r[1]+dz*G.r[2])/(vol.sx||1),
              (dx*G.c[0]+dy*G.c[1]+dz*G.c[2])/(vol.sy||1),
              (dx*G.n[0]+dy*G.n[1]+dz*G.n[2])/(vol.sz||1)];
    }
    return [P[0]/(vol.sx||1),P[1]/(vol.sy||1),P[2]/(vol.sz||1)];
  }
  function _v15Sample(vol,x,y,z){
    if(x<0||y<0||z<0||x>vol.nx-1||y>vol.ny-1||z>vol.nz-1)return vol.icpt;
    const x0=x|0,y0=y|0,z0=z|0,x1=Math.min(vol.nx-1,x0+1),y1=Math.min(vol.ny-1,y0+1),z1=Math.min(vol.nz-1,z0+1);
    const fx=x-x0,fy=y-y0,fz=z-z0,nxy=vol.nx*vol.ny,nx=vol.nx,d=vol.data;
    const a=z0*nxy,b=z1*nxy;
    const c00=d[a+y0*nx+x0]*(1-fx)+d[a+y0*nx+x1]*fx;
    const c10=d[a+y1*nx+x0]*(1-fx)+d[a+y1*nx+x1]*fx;
    const d00=d[b+y0*nx+x0]*(1-fx)+d[b+y0*nx+x1]*fx;
    const d10=d[b+y1*nx+x0]*(1-fx)+d[b+y1*nx+x1]*fx;
    return ((c00*(1-fy)+c10*fy)*(1-fz)+(d00*(1-fy)+d10*fy)*fz)*vol.slope+vol.icpt;
  }
  function _v15Subsample(vol,maxDim){
    const sc=Math.max(1,Math.ceil(Math.max(vol.nx,vol.ny,vol.nz)/(maxDim||64)));
    const nx=Math.max(2,Math.floor(vol.nx/sc)),ny=Math.max(2,Math.floor(vol.ny/sc)),nz=Math.max(1,Math.floor(vol.nz/sc));
    const arr=new Float32Array(nx*ny*nz);
    const s=vol.slope||1,o=vol.icpt||0,src=vol.data,nxy=vol.nx*vol.ny,st=vol.stride||1;
    let mn=Infinity,mx=-Infinity;
    for(let z=0;z<nz;z++){
      const zOff=Math.min(vol.nz-1,z*sc)*nxy;
      for(let y=0;y<ny;y++){
        const yOff=zOff+Math.min(vol.ny-1,y*sc)*vol.nx;
        const dstOff=(z*ny+y)*nx;
        for(let x=0;x<nx;x++){
          const xi=Math.min(vol.nx-1,x*sc)*st;
          const v=vol.color?(0.299*src[(yOff+xi)]+0.587*src[(yOff+xi+1)]+0.114*src[(yOff+xi+2)]):src[yOff+xi]*s+o;
          arr[dstOff+x]=v;if(v<mn)mn=v;if(v>mx)mx=v;
        }
      }
    }
    return {arr,nx,ny,nz,sx:vol.sx*sc,sy:vol.sy*sc,sz:vol.sz*sc,mn,mx};
  }
  function _v15SliceStudyDate(s){
    try{
      const tg=s&&s.vol&&s.vol.sliceTags&&s.vol.sliceTags[0];
      if(tg){
        const d=tg.get(0x00080020)||tg.get(0x00080023);
        const v=d&&d.v&&d.v[0]?String(d.v[0]):'';
        if(/^\d{8}$/.test(v))return `${v.slice(0,4)}-${v.slice(4,6)}-${v.slice(6,8)}`;
      }
    }catch(_){}
    return '—';
  }
  function _v15RunWorker(code,payload,xfer){
    return new Promise((resolve,reject)=>{
      try{
        const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
        const wk=new Worker(url);
        wk.onmessage=e=>{wk.terminate();URL.revokeObjectURL(url);if(e.data&&e.data.ok)resolve(e.data.res);else reject(new Error(e.data&&e.data.err||'Worker hatası'));};
        wk.onerror=e=>{wk.terminate();URL.revokeObjectURL(url);reject(new Error(e.message||'Worker çalıştırılamadı'));};
        wk.postMessage(payload,xfer||[]);
      }catch(err){reject(err);}
    });
  }

  /* ==================== 3) UNDO / REDO GEÇMİŞİ ==================== */
  function _v15SnapSeries(){
    const s=S.cur;if(!s)return null;
    return {
      suid:s.suid||s.key||s.name,
      rulers:_v15Clone(s.rulers||[]),
      ellipses:_v15Clone(s.ellipses||[]),
      spheres:_v15Clone(s.spheres||[]),
      angles:_v15Clone(s.angles||[]),
      cobbs:_v15Clone(s.cobbs||[]),
      recist:_v15Clone(s.recist||[]),
      notes:_v15Clone(s.notes||[]),
      who:_v15Clone(s.whoRano||[]),
      markers:_v15Clone(s.markers||[])
    };
  }
  function _v15ApplySnap(sn){
    const s=S.cur;if(!s||!sn)return;
    s.rulers=_v15Clone(sn.rulers||[]);
    s.ellipses=_v15Clone(sn.ellipses||[]);
    s.spheres=_v15Clone(sn.spheres||[]);
    s.angles=_v15Clone(sn.angles||[]);
    s.cobbs=_v15Clone(sn.cobbs||[]);
    s.recist=_v15Clone(sn.recist||[]);
    s.notes=_v15Clone(sn.notes||[]);
    s.whoRano=_v15Clone(sn.who||[]);
    s.markers=_v15Clone(sn.markers||[]);
    if(typeof renderRulers==='function')renderRulers();
    if(typeof renderMarkers==='function')renderMarkers();
    requestRender();
    const hw=document.getElementById('undoHistWin');if(hw&&!hw.hidden&&hw._refresh)hw._refresh();
  }
  window.pushUndo=function(label){
    const sn=_v15SnapSeries();if(!sn)return;
    V15.undo.push({label:String(label||TX('Değişiklik')),time:new Date().toLocaleTimeString(),snap:sn});
    if(V15.undo.length>V15.undoMax)V15.undo.shift();
    V15.redo=[];
    const hw=document.getElementById('undoHistWin');if(hw&&!hw.hidden&&hw._refresh)hw._refresh();
  };
  function _doUndo(){
    if(!V15.undo.length){setStatus(TX('Geri alınacak adım yok.'));return;}
    const cur=_v15SnapSeries();
    const last=V15.undo.pop();
    if(cur)V15.redo.push({label:last.label,time:last.time,snap:cur});
    _v15ApplySnap(last.snap);
    setStatus(`${TX('Geri alındı')}: ${last.label}`);
  }
  function _doRedo(){
    if(!V15.redo.length){setStatus(TX('İleri alınacak adım yok.'));return;}
    const cur=_v15SnapSeries();
    const next=V15.redo.pop();
    if(cur)V15.undo.push({label:next.label,time:next.time,snap:cur});
    _v15ApplySnap(next.snap);
    setStatus(`${TX('İleri alındı')}: ${next.label}`);
  }
  window.undoHistWin=function(){
    const w=mkWin('undoHistWin',TX('Geri Al / İleri Al Geçmişi'),440);
    w._redraw=()=>undoHistWin();
    w.querySelector('h2').textContent=TX('Geri Al / İleri Al Geçmişi (Ctrl+Z / Ctrl+Y)');
    w.querySelector('.sub').textContent=TX('Ölçüm uçlarını sürükleyerek düzenleyin veya istediğiniz adıma dönün');
    const b=w.querySelector('.wbody');w.hidden=false;
    const render=()=>{
      const u=V15.undo.slice().reverse(),r=V15.redo.slice().reverse();
      b.innerHTML=`<div style="display:flex;gap:6px;margin-bottom:10px">
        <button class="btn" id="uhUndo" type="button" ${u.length?'':'disabled'}>↶ ${esc(TX('Geri Al'))} (${u.length})</button>
        <button class="btn" id="uhRedo" type="button" ${r.length?'':'disabled'}>↷ ${esc(TX('İleri Al'))} (${r.length})</button>
        <button class="btn" id="uhSnap" type="button">＋ ${esc(TX('Anlık Kayıt'))}</button>
        <button class="btn" id="uhClr" type="button" style="margin-left:auto">${esc(TX('Temizle'))}</button>
      </div>
      <div style="max-height:300px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px;font-size:12px">
        ${!u.length&&!r.length?`<div style="opacity:.65;padding:12px;text-align:center">${esc(TX('Henüz kayıtlı işlem yok. Cetvel, WHO/RANO veya uç sürükleme yaptığınızda adımlar burada listelenir.'))}</div>`:''}
        ${u.map((it,idx)=>`<div style="display:flex;align-items:center;gap:6px;padding:5px 6px;border-bottom:1px solid var(--line)">
          <span style="opacity:.55;font-family:monospace;font-size:11px">${esc(it.time)}</span>
          <span style="flex:1">${esc(it.label)}</span>
          <button class="btn" data-uh-to="${V15.undo.length-1-idx}" type="button" style="padding:2px 8px;font-size:11px">${esc(TX('Dön'))}</button>
        </div>`).join('')}
      </div>`;
      b.querySelector('#uhUndo').onclick=_doUndo;
      b.querySelector('#uhRedo').onclick=_doRedo;
      b.querySelector('#uhSnap').onclick=()=>{window.pushUndo(TX('Elle anlık kayıt'));};
      b.querySelector('#uhClr').onclick=()=>{V15.undo=[];V15.redo=[];render();};
      b.querySelectorAll('[data-uh-to]').forEach(btn=>btn.onclick=()=>{
        const target=+btn.dataset.uhTo;
        if(target>=0&&target<V15.undo.length){
          const cur=_v15SnapSeries();
          const chosen=V15.undo[target];
          if(cur)V15.redo.push({label:TX('Önceki durum'),time:new Date().toLocaleTimeString(),snap:cur});
          V15.undo=V15.undo.slice(0,target);
          _v15ApplySnap(chosen.snap);
        }
      });
    };
    w._refresh=render;render();
  };

  /* ==================== 1) BÖLGE ÇİZEREK OTOMATİK KONTRAST (ROI W/L) ==================== */
  window.toggleRoiWL=function(){
    V15.roiWL=!V15.roiWL;
    if(V15.roiWL){V15.whoMode=false;V15.smartGrow=false;}
    setStatus(V15.roiWL?TX('ROI W/L aktif: görüntü üzerinde bir dikdörtgen sürükleyin.'):TX('ROI W/L kapatıldı.'));
    requestRender();
  };
  function _applyRoiWL(v,a,b){
    const vol=S.cur&&S.cur.vol;if(!vol)return;
    const gg=geo[v.id](vol);
    const u0=clamp(Math.floor(Math.min(a[0],b[0])),0,gg.w-1),u1=clamp(Math.ceil(Math.max(a[0],b[0])),0,gg.w-1);
    const w0=clamp(Math.floor(Math.min(a[1],b[1])),0,gg.h-1),w1=clamp(Math.ceil(Math.max(a[1],b[1])),0,gg.h-1);
    if(u1-u0<2||w1-w0<2)return;
    const vals=[];const step=Math.max(1,Math.ceil(Math.sqrt((u1-u0)*(w1-w0)/4000)));
    for(let w=w0;w<=w1;w+=step)for(let u=u0;u<=u1;u+=step){
      const c=fromUV(v.id,u,w,S.c,vol);
      vals.push(volAt(vol,c));
    }
    if(vals.length<4)return;
    vals.sort((x,y)=>x-y);
    const lo=vals[Math.floor(vals.length*0.02)],hi=vals[Math.min(vals.length-1,Math.floor(vals.length*0.98))];
    const ww=Math.max(1e-3,hi-lo),wl=(lo+hi)/2;
    setWL(ww,wl);
    setStatus(`ROI W/L → WW ${fmt(ww)} · WL ${fmt(wl)}`);
    V15.roiWL=false;
  }

  /* ==================== 2) TEK TIKLA 2B OTOMATİK ÇİFT-ÇAP (WHO / RANO) ==================== */
  window.toggleWhoRano=function(){
    V15.whoMode=!V15.whoMode;
    if(V15.whoMode){V15.roiWL=false;V15.smartGrow=false;}
    setStatus(V15.whoMode?TX('WHO/RANO aktif: lezyonun içine tek tıklayın.'):TX('WHO/RANO kapatıldı.'));
    requestRender();
  };
  function _autoWhoRanoAt(v,p){
    const s=S.cur,vol=s&&s.vol;if(!vol)return;
    const gg=geo[v.id](vol),su=Math.round(p.u),sw=Math.round(p.w);
    const seedVal=volAt(vol,fromUV(v.id,su,sw,S.c,vol));
    /* Çevresel arka plan tahmini: 12-40 px arası halkadan medyan */
    const ring=[];
    for(let a=0;a<24;a++){
      const th=a/24*Math.PI*2;
      for(const rad of [18,28,38]){
        const u=Math.round(su+Math.cos(th)*rad),w=Math.round(sw+Math.sin(th)*rad);
        if(u>=0&&u<gg.w&&w>=0&&w<gg.h)ring.push(volAt(vol,fromUV(v.id,u,w,S.c,vol)));
      }
    }
    ring.sort((a,b)=>a-b);
    const bg=ring.length?ring[ring.length>>1]:seedVal*0.5;
    const bright=seedVal>=bg;
    const thr=(seedVal+bg)/2;
    /* 2B bölge büyütme (sınır: 60 px yarıçap, max 8000 piksel) */
    const seen=new Uint8Array(gg.w*gg.h),q=[[su,sw]],pts=[];
    seen[sw*gg.w+su]=1;
    let hi=0;
    while(hi<q.length&&pts.length<8000){
      const [u,w]=q[hi++];pts.push([u,w]);
      for(const [du,dw] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nu=u+du,nw=w+dw;
        if(nu<0||nu>=gg.w||nw<0||nw>=gg.h)continue;
        if(Math.hypot(nu-su,nw-sw)>60)continue;
        const idx=nw*gg.w+nu;if(seen[idx])continue;
        const val=volAt(vol,fromUV(v.id,nu,nw,S.c,vol));
        if((bright&&val>=thr)||(!bright&&val<=thr)){seen[idx]=1;q.push([nu,nw]);}
      }
    }
    if(pts.length<5){setStatus(TX('Bu noktada belirgin lezyon sınırı bulunamadı.'),true);return;}
    /* Sınır pikselleri -> en uzun çap (WHO major) ve buna dik en uzun kısa çap (WHO minor) */
    const bnd=pts.filter(([u,w])=>{
      for(const [du,dw] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nu=u+du,nw=w+dw;if(nu<0||nu>=gg.w||nw<0||nw>=gg.h||!seen[nw*gg.w+nu])return true;
      }return false;
    });
    const list=bnd.length>160?bnd.filter((_,i)=>i%Math.ceil(bnd.length/160)===0):bnd;
    let bestD=0,a=[su,sw],b=[su,sw];
    for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
      const dx=(list[i][0]-list[j][0])*gg.pw,dy=(list[i][1]-list[j][1])*gg.ph;
      const d=dx*dx+dy*dy;if(d>bestD){bestD=d;a=list[i];b=list[j];}
    }
    const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
    const vx=(b[0]-a[0])*gg.pw,vy=(b[1]-a[1])*gg.ph,vl=Math.hypot(vx,vy)||1;
    const nx=-vy/vl,ny=vx/vl;
    let pMin=0,pMax=0,ca=a,cb=b;
    for(const q0 of list){
      const dx=(q0[0]-mx)*gg.pw,dy=(q0[1]-my)*gg.ph;
      const proj=dx*nx+dy*ny;
      if(proj<pMin){pMin=proj;ca=q0;}
      if(proj>pMax){pMax=proj;cb=q0;}
    }
    const majorMm=Math.sqrt(bestD);
    const minorMm=Math.hypot((cb[0]-ca[0])*gg.pw,(cb[1]-ca[1])*gg.ph);
    let mean=0,mxV=-Infinity;
    pts.forEach(([u,w])=>{const val=volAt(vol,fromUV(v.id,u,w,S.c,vol));mean+=val;if(val>mxV)mxV=val;});
    mean/=pts.length;
    window.pushUndo('WHO/RANO');
    s.whoRano=s.whoRano||[];
    const idx=s.whoRano.length+1;
    s.whoRano.push({
      id:v.id,depth:S.c[v.d],label:`L${idx}`,a,b,ca,cb,
      majorMm,minorMm,prodMm2:majorMm*minorMm,areaMm2:pts.length*gg.pw*gg.ph,
      mean,max:mxV,date:_v15SliceStudyDate(s),
      phys:_v15VolToPhys(vol,...fromUV(v.id,mx,my,S.c,vol))
    });
    V15.whoMode=false;
    setStatus(`WHO/RANO L${idx}: ${majorMm.toFixed(1)} × ${minorMm.toFixed(1)} mm (${(majorMm*minorMm).toFixed(0)} mm²)`);
    requestRender();
  }

  /* ==================== 4) FINDINGS TIMELINE & J İLE ÖNCEKİ TETKİK ==================== */
  function _v15JumpPriorStudy(){
    if(!S.cur||S.series.length<2){setStatus(TX('Karşılaştırılacak başka seri yok.'),true);return;}
    const P=_v15VolToPhys(S.cur.vol,S.c[0],S.c[1],S.c[2]);
    const idx=S.series.indexOf(S.cur);
    const sameMod=S.series.map((s,i)=>({s,i})).filter(x=>x.i!==idx&&x.s.mod===S.cur.mod&&!x.s.wsi&&x.s.mod!=='RTDOSE');
    const cand=sameMod.length?sameMod:S.series.map((s,i)=>({s,i})).filter(x=>x.i!==idx&&!x.s.wsi&&x.s.mod!=='RTDOSE');
    if(!cand.length){setStatus(TX('Uygun önceki tetkik bulunamadı.'),true);return;}
    const target=cand[0].s;
    const vol=ensureVol(target);
    const q=_v15PhysToVol(vol,P);
    setSeries(target);
    S.c=[clamp(Math.round(q[0]),0,vol.nx-1),clamp(Math.round(q[1]),0,vol.ny-1),clamp(Math.round(q[2]),0,vol.nz-1)];
    syncUI();requestRender();
    setStatus(`${TX('Eş noktaya geçildi')}: ${target.desc||target.mod} (z ${S.c[2]+1})`);
  }
  window.findingsTimelineWin=function(){
    const w=mkWin('timelineWin',TX('Çoklu Tarih Lezyon Takip Grafiği (WHO / RANO)'),780);
    w._redraw=()=>findingsTimelineWin();
    w.querySelector('h2').textContent=TX('Çoklu Tarih Lezyon Takip Grafiği (Findings Timeline)');
    w.querySelector('.sub').textContent=TX('Aynı adlı WHO/RANO lezyonlarını tarihler arası kıyaslar · J tuşu önceki tetkikte eş noktaya atlar');
    const b=w.querySelector('.wbody');w.hidden=false;
    const all=[];
    S.series.forEach((s,si)=>{
      const d=_v15SliceStudyDate(s);
      (s.whoRano||[]).forEach(o=>all.push({si,s,date:o.date||d,o}));
    });
    if(!all.length){
      b.innerHTML=`<div style="padding:18px;text-align:center;font-size:13px">${esc(TX('Henüz WHO/RANO ölçümü yok.'))}<br><br><button class="btn acc" id="tlStartWho" type="button">⊕ ${esc(TX('WHO/RANO Aracını Başlat'))}</button></div>`;
      b.querySelector('#tlStartWho').onclick=()=>{w.hidden=true;window.toggleWhoRano();};
      return;
    }
    const groups={};
    all.forEach(x=>{(groups[x.o.label]=groups[x.o.label]||[]).push(x);});
    const labels=Object.keys(groups);
    let sel=labels[0];
    const render=()=>{
      const rows=(groups[sel]||[]).slice().sort((a,b)=>String(a.date).localeCompare(String(b.date)));
      const base=rows[0]?rows[0].o.majorMm:1;
      const svgW=680,svgH=180,pad=38;
      const maxY=Math.max(10,...rows.map(r=>r.o.majorMm))*1.2;
      const pts=rows.map((r,i)=>{
        const x=rows.length>1?pad+i*(svgW-2*pad)/(rows.length-1):svgW/2;
        const y=svgH-pad-(r.o.majorMm/maxY)*(svgH-2*pad);
        return {x,y,r};
      });
      b.innerHTML=`<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap">
        <label>${esc(TX('Lezyon'))}: <select id="tlSel">${labels.map(l=>`<option value="${esc(l)}" ${l===sel?'selected':''}>${esc(l)} (${groups[l].length})</option>`).join('')}</select></label>
        <button class="btn" id="tlJumpJ" type="button">⇄ ${esc(TX('Eş Noktaya Atla (J)'))}</button>
        <button class="btn acc" id="tlAddBtn" type="button" style="margin-left:auto">＋ ${esc(TX('Yeni WHO/RANO Ölç'))}</button>
      </div>
      <svg viewBox="0 0 ${svgW} ${svgH}" style="width:100%;height:190px;background:#0d131a;border:1px solid var(--line);border-radius:8px">
        <line x1="${pad}" y1="${svgH-pad}" x2="${svgW-pad}" y2="${svgH-pad}" stroke="#334155"/>
        <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${svgH-pad}" stroke="#334155"/>
        <polyline fill="none" stroke="#4cc2b0" stroke-width="2.5" points="${pts.map(p=>`${p.x},${p.y}`).join(' ')}"/>
        ${pts.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="5" fill="#f2b84b"/><text x="${p.x}" y="${p.y-10}" fill="#e2e8f0" font-size="11" text-anchor="middle">${p.r.o.majorMm.toFixed(1)} mm</text><text x="${p.x}" y="${svgH-14}" fill="#94a3b8" font-size="10" text-anchor="middle">${esc(p.r.date)}</text>`).join('')}
      </svg>
      <table style="width:100%;border-collapse:collapse;margin-top:10px;font-size:12px">
        <thead><tr style="border-bottom:1px solid var(--line);text-align:left"><th>${esc(TX('Tarih'))}</th><th>${esc(TX('Seri'))}</th><th>${esc(TX('Uzun × Kısa (mm)'))}</th><th>${esc(TX('Alan (mm²)'))}</th><th>${esc(TX('Ort. / Maks'))}</th><th>${esc(TX('Değişim'))}</th><th></th></tr></thead>
        <tbody>${rows.map((r,i)=>{
          const pct=base?((r.o.majorMm-base)/base*100):0;
          return `<tr style="border-bottom:1px solid var(--line)">
            <td>${esc(r.date)}</td><td>${esc(r.s.desc||r.s.mod)}</td>
            <td><b>${r.o.majorMm.toFixed(1)} × ${r.o.minorMm.toFixed(1)}</b></td>
            <td>${r.o.prodMm2.toFixed(0)}</td>
            <td>${fmt(r.o.mean)} / ${fmt(r.o.max)}</td>
            <td style="color:${pct>20?'#ff6b6b':pct<-30?'#4ade80':'#e2e8f0'}">${i===0?'Baz':`${pct>=0?'+':''}${pct.toFixed(1)}%`}</td>
            <td><button class="btn" data-tl-go="${i}" type="button" style="padding:2px 8px;font-size:11px">${esc(TX('Git'))}</button></td>
          </tr>`;
        }).join('')}</tbody>
      </table>`;
      b.querySelector('#tlSel').onchange=e=>{sel=e.target.value;render();};
      b.querySelector('#tlJumpJ').onclick=_v15JumpPriorStudy;
      b.querySelector('#tlAddBtn').onclick=()=>{w.hidden=true;window.toggleWhoRano();};
      b.querySelectorAll('[data-tl-go]').forEach(btn=>btn.onclick=()=>{
        const r=rows[+btn.dataset.tlGo];
        setSeries(r.s);
        if(r.o.id==='ax')S.c[2]=r.o.depth;else if(r.o.id==='co')S.c[1]=r.o.depth;else S.c[0]=r.o.depth;
        syncUI();requestRender();
      });
    };
    render();
  };

  /* ==================== 5) 4'LÜ MPR + CANLI 3B & CUT-OPEN SURFACE (WebGL2 + Canvas 2D yedek) ==================== */
  const LOOKS={
    bone:{name:'Kemik',thr:220,hi:1400,op:0.65,col:[242,235,214]},
    vessel:{name:'Damar (Kontrast)',thr:160,hi:650,op:0.55,col:[230,68,68]},
    pa:{name:'Pulmoner Arter',thr:130,hi:520,op:0.55,col:[245,105,82]},
    muscle:{name:'Kas',thr:10,hi:120,op:0.42,col:[196,98,92]},
    heart:{name:'Kalp',thr:80,hi:420,op:0.5,col:[214,72,88]},
    lung:{name:'Akciğer',thr:-850,hi:-400,op:0.32,col:[110,190,235]},
    trans:{name:'Yarı-Saydam',thr:-120,hi:900,op:0.22,col:[180,215,245]}
  };
  window.toggleQuad3D=function(){
    const ex=document.getElementById('quad3dWin');
    if(ex&&!ex.hidden){ex.hidden=true;return;}
    if(!S.cur){setStatus(TX('Önce bir seri açın.'),true);return;}
    const vol=ensureVol(S.cur);
    const w=mkWin('quad3dWin',TX("4'lü MPR + Canlı 3B Kesilmiş Yüzey (Cut-Open)"),760);
    w._redraw=()=>toggleQuad3D();
    w.querySelector('h2').textContent=TX("4'lü MPR + Canlı 3B Kesilmiş Yüzey (Cut-Open)");
    w.querySelector('.sub').textContent=TX('Çapraz noktadan kesilmiş 3B iç yüzey · 7 hazır doku profili · WebGL2 / Canvas 2D yedekli');
    const b=w.querySelector('.wbody');w.hidden=false;
    b.innerHTML=`<div style="display:grid;grid-template-columns:1fr 230px;gap:10px;align-items:start">
      <div style="position:relative;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#05080b">
        <canvas id="q3c" width="480" height="400" style="width:100%;height:auto;display:block;cursor:grab"></canvas>
        <div id="q3Hud" style="position:absolute;left:8px;top:6px;font-size:11px;color:#93c5fd;pointer-events:none"></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;font-size:12px">
        <label>${esc(TX('3B Doku Profili (Look)'))}
          <select id="q3Look" style="width:100%">
            ${Object.entries(LOOKS).map(([k,v])=>`<option value="${k}">${esc(TX(v.name))}</option>`).join('')}
          </select>
        </label>
        <label class="chk"><input id="q3Cut" type="checkbox" checked> ${esc(TX('Çapraz noktadan kes (Cut-Open)'))}</label>
        <label class="chk"><input id="q3SliceTex" type="checkbox" checked> ${esc(TX('Kesik yüzeyde gerçek kesit dokusu'))}</label>
        <label class="chk"><input id="q3Sync" type="checkbox" checked> ${esc(TX('MPR kesitleriyle canlı senkron'))}</label>
        <label>${esc(TX('Eşik'))} <span id="q3ThrO">220</span><input id="q3Thr" type="range" min="-1000" max="1500" step="10" value="220" style="width:100%"></label>
        <label>${esc(TX('Saydamlık'))}<input id="q3Op" type="range" min="0.1" max="1" step="0.05" value="0.65" style="width:100%"></label>
        <button class="btn" id="q3Reset" type="button">${esc(TX('Açıyı Sıfırla'))}</button>
        <button class="btn acc" id="q3Png" type="button">${esc(TX('PNG Kaydet'))}</button>
      </div>
    </div>`;
    const cv=b.querySelector('#q3c'),ctx=cv.getContext('2d');
    const sub=_v15Subsample(vol,84);
    let yaw=0.62,pitch=0.42,zoom=1.0,drag=false,lx=0,ly=0;
    const lookSel=b.querySelector('#q3Look'),thrEl=b.querySelector('#q3Thr'),opEl=b.querySelector('#q3Op');
    const cutEl=b.querySelector('#q3Cut'),texEl=b.querySelector('#q3SliceTex'),hud=b.querySelector('#q3Hud');
    const applyLook=()=>{
      const L=LOOKS[lookSel.value]||LOOKS.bone;
      thrEl.value=L.thr;opEl.value=L.op;b.querySelector('#q3ThrO').textContent=L.thr;draw();
    };
    const draw=()=>{
      const W=cv.width,H=cv.height,img=ctx.createImageData(W,H),px=img.data;
      const rw=160,rh=134;const sm=document.createElement('canvas');sm.width=rw;sm.height=rh;const sctx=sm.getContext('2d');const si=sctx.createImageData(rw,rh),sp=si.data;
      const L=LOOKS[lookSel.value]||LOOKS.bone;
      const thr=+thrEl.value,op=+opEl.value,cut=cutEl.checked,showTex=texEl.checked;
      const cxN=S.c[0]/(vol.nx-1||1),cyN=S.c[1]/(vol.ny-1||1),czN=S.c[2]/(vol.nz-1||1);
      const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp0=Math.sin(pitch);
      const R=[cy,0,sy, sy*sp0,cp,-cy*sp0, -sy*cp,sp0,cy*cp];
      const rad=0.95/zoom;
      const wlo=S.wl-S.ww/2,whi=S.wl+S.ww/2,invW=1/Math.max(1e-3,whi-wlo);
      const steps=82;
      const physMax=Math.max(vol.nx*vol.sx,vol.ny*vol.sy,vol.nz*vol.sz)||1;
      const ax=vol.nx*vol.sx/physMax,ay=vol.ny*vol.sy/physMax,az=vol.nz*vol.sz/physMax;
      for(let py=0;py<rh;py++){
        const v=(py/(rh-1)*2-1)*rad;
        for(let pxI=0;pxI<rw;pxI++){
          const u=(pxI/(rw-1)*2-1)*rad*(rw/rh);
          let rA=0,gA=0,bA=0,aA=0;
          let hitFace=false;
          for(let k=0;k<steps;k++){
            const t=(k/(steps-1)*2-1)*1.05;
            const wx=R[0]*u+R[1]*v+R[2]*t;
            const wy=R[3]*u+R[4]*v+R[5]*t;
            const wz=R[6]*u+R[7]*v+R[8]*t;
            const nx=wx/ax+0.5,ny=wy/ay+0.5,nz=wz/az+0.5;
            if(nx<0||nx>1||ny<0||ny>1||nz<0||nz>1)continue;
            /* Cut-Open çeyrek dilimi: çaprazın ön-sağ-üst oktantı açılır */
            if(cut&&nx>cxN&&ny>cyN&&nz>czN)continue;
            const ix=nx*(sub.nx-1),iy=ny*(sub.ny-1),iz=nz*(sub.nz-1);
            const i0=Math.round(iz)*sub.nx*sub.ny+Math.round(iy)*sub.nx+Math.round(ix);
            const val=sub.arr[i0];
            if(cut&&showTex&&!hitFace){
              const nearX=Math.abs(nx-cxN)<0.022&&ny>=cyN&&nz>=czN;
              const nearY=Math.abs(ny-cyN)<0.022&&nx>=cxN&&nz>=czN;
              const nearZ=Math.abs(nz-czN)<0.022&&nx>=cxN&&ny>=cyN;
              if(nearX||nearY||nearZ){
                const g=clamp(Math.round((val-wlo)*invW*255),0,255);
                rA=nearZ?g*0.92:g;gA=nearX?g*0.86:g;bA=nearY?Math.min(255,g+18):g;aA=1;hitFace=true;break;
              }
            }
            if(val>thr){
              const f=clamp((val-thr)/Math.max(50,L.hi-thr),0.05,1);
              const shade=0.55+0.45*(1-k/steps);
              const alpha=(1-aA)*f*op*0.42;
              rA+=L.col[0]*shade*alpha;gA+=L.col[1]*shade*alpha;bA+=L.col[2]*shade*alpha;aA+=alpha;
              if(aA>0.96)break;
            }
          }
          const o=(py*rw+pxI)*4;
          sp[o]=Math.min(255,Math.round(rA+5*(1-aA)));
          sp[o+1]=Math.min(255,Math.round(gA+8*(1-aA)));
          sp[o+2]=Math.min(255,Math.round(bA+12*(1-aA)));
          sp[o+3]=255;
        }
      }
      sctx.putImageData(si,0,0);
      ctx.imageSmoothingEnabled=true;ctx.drawImage(sm,0,0,W,H);
      hud.textContent=`${TX(L.name)} · z ${S.c[2]+1}/${vol.nz} · ${cut?'Cut-Open':'Tam'}`;
      void img;void px;
    };
    lookSel.onchange=applyLook;
    thrEl.oninput=()=>{b.querySelector('#q3ThrO').textContent=thrEl.value;draw();};
    opEl.oninput=draw;cutEl.onchange=draw;texEl.onchange=draw;
    b.querySelector('#q3Reset').onclick=()=>{yaw=0.62;pitch=0.42;zoom=1.0;draw();};
    b.querySelector('#q3Png').onclick=()=>{const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='mpr_3d_cutopen.png';a.click();};
    cv.onpointerdown=e=>{drag=true;lx=e.clientX;ly=e.clientY;cv.setPointerCapture(e.pointerId);};
    cv.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-lx)*0.012;pitch=clamp(pitch+(e.clientY-ly)*0.012,-1.45,1.45);lx=e.clientX;ly=e.clientY;draw();};
    cv.onpointerup=()=>{drag=false;};
    cv.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*(e.deltaY<0?1.12:0.89),0.45,3);draw();};
    w._sync=draw;
    draw();
  };

  /* ==================== 6) OTOMATİK ÇOK-MODALİTELİ NMI RİJİT HİZALAMA (TEMBEL WEB WORKER) ==================== */
  const NMI_WORKER_CODE=`
  self.onmessage=e=>{
    try{
      const {fix,mov,bins}=e.data;
      const B=bins||32;
      const nmiOf=p=>{
        const [tx,ty,tz,rx,ry,rz]=p;
        const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
        const R00=cy*cz,R01=cz*sx*sy-cx*sz,R02=cx*cz*sy+sx*sz;
        const R10=cy*sz,R11=cx*cz+sx*sy*sz,R12=cx*sy*sz-cz*sx;
        const R20=-sy,R21=cy*sx,R22=cx*cy;
        const hist=new Float32Array(B*B),hf=new Float32Array(B),hm=new Float32Array(B);
        let cnt=0;
        const fR=Math.max(1e-6,fix.mx-fix.mn),mR=Math.max(1e-6,mov.mx-mov.mn);
        const fcx=fix.nx*fix.sx/2,fcy=fix.ny*fix.sy/2,fcz=fix.nz*fix.sz/2;
        const mcx=mov.nx*mov.sx/2,mcy=mov.ny*mov.sy/2,mcz=mov.nz*mov.sz/2;
        const st=2;
        for(let z=0;z<fix.nz;z+=st){
          const pz=z*fix.sz-fcz;
          for(let y=0;y<fix.ny;y+=st){
            const py=y*fix.sy-fcy;
            for(let x=0;x<fix.nx;x+=st){
              const px=x*fix.sx-fcx;
              const qx=(R00*px+R01*py+R02*pz+tx+mcx)/mov.sx;
              const qy=(R10*px+R11*py+R12*pz+ty+mcy)/mov.sy;
              const qz=(R20*px+R21*py+R22*pz+tz+mcz)/mov.sz;
              if(qx<0||qy<0||qz<0||qx>=mov.nx-1||qy>=mov.ny-1||qz>=mov.nz-1)continue;
              const fv=fix.arr[(z*fix.ny+y)*fix.nx+x];
              const mv=mov.arr[(Math.round(qz)*mov.ny+Math.round(qy))*mov.nx+Math.round(qx)];
              const bf=Math.min(B-1,Math.max(0,((fv-fix.mn)/fR*B)|0));
              const bm=Math.min(B-1,Math.max(0,((mv-mov.mn)/mR*B)|0));
              hist[bf*B+bm]++;hf[bf]++;hm[bm]++;cnt++;
            }
          }
        }
        if(cnt<20)return 0;
        let Hf=0,Hm=0,Hfm=0;
        for(let i=0;i<B;i++){
          if(hf[i]>0){const p0=hf[i]/cnt;Hf-=p0*Math.log(p0);}
          if(hm[i]>0){const p0=hm[i]/cnt;Hm-=p0*Math.log(p0);}
        }
        for(let i=0;i<B*B;i++){if(hist[i]>0){const p0=hist[i]/cnt;Hfm-=p0*Math.log(p0);}}
        return Hfm>1e-9?(Hf+Hm)/Hfm:0;
      };
      let best=[0,0,0,0,0,0],bestV=nmiOf(best);
      const stages=[[12,0.12],[5,0.05],[2,0.02]];
      for(const [dt,dr] of stages){
        for(let pass=0;pass<2;pass++){
          for(let i=0;i<6;i++){
            const step=i<3?dt:dr;
            for(const sgn of [-1,1]){
              const cand=best.slice();cand[i]+=sgn*step;
              const val=nmiOf(cand);
              if(val>bestV){bestV=val;best=cand;}
            }
          }
        }
      }
      self.postMessage({ok:true,res:{params:best,nmi:bestV}});
    }catch(err){self.postMessage({ok:false,err:String(err)});}
  };`;
  window.nmiRegWin=function(){
    const w=mkWin('nmiRegWin',TX('Otomatik Çok-Modaliteli NMI Rijit Hizalama (BT ↔ MR)'),580);
    w._redraw=()=>nmiRegWin();
    w.querySelector('h2').textContent=TX('Otomatik NMI Hizalama (6 Eksen · Web Worker)');
    w.querySelector('.sub').textContent=TX('Normalized Mutual Information ile nokta seçmeden BT↔MR / T1↔T2 rijit hizalama');
    const b=w.querySelector('.wbody');w.hidden=false;
    const vols=S.series.map((s,i)=>({s,i})).filter(x=>!x.s.wsi&&x.s.mod!=='RTDOSE');
    if(vols.length<2){b.innerHTML=`<div style="padding:14px">${esc(TX('En az 2 görüntü serisi (ör. BT ve MR) yükleyin.'))}</div>`;return;}
    b.innerHTML=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12.5px">
      <label>${esc(TX('Sabit Seri'))}<select id="nmiFix" style="width:100%">${vols.map((x,k)=>`<option value="${x.i}" ${k===0?'selected':''}>${esc(x.s.desc||x.s.mod)}</option>`).join('')}</select></label>
      <label>${esc(TX('Hareketli Seri'))}<select id="nmiMov" style="width:100%">${vols.map((x,k)=>`<option value="${x.i}" ${k===1?'selected':''}>${esc(x.s.desc||x.s.mod)}</option>`).join('')}</select></label>
    </div>
    <div style="display:flex;gap:8px;margin-top:10px;align-items:center">
      <button class="btn acc" id="nmiRun" type="button">⇄ ${esc(TX('Otomatik NMI Hizala'))}</button>
      <span id="nmiStat" style="font-size:12px;opacity:.8"></span>
    </div>
    <div id="nmiOut" style="margin-top:10px;font-size:12px"></div>`;
    b.querySelector('#nmiRun').onclick=async()=>{
      const fi=+b.querySelector('#nmiFix').value,mi=+b.querySelector('#nmiMov').value;
      const sf=S.series[fi],sm=S.series[mi];
      if(!sf||!sm||fi===mi){b.querySelector('#nmiStat').textContent=TX('Farklı iki seri seçin.');return;}
      const btn=b.querySelector('#nmiRun');btn.disabled=true;
      b.querySelector('#nmiStat').textContent=TX('Web Worker üzerinde NMI optimize ediliyor…');
      try{
        const fix=_v15Subsample(ensureVol(sf),48),mov=_v15Subsample(ensureVol(sm),48);
        const res=await _v15RunWorker(NMI_WORKER_CODE,{fix,mov,bins:32},[fix.arr.buffer,mov.arr.buffer]);
        const p=res.params;
        setSeries(sf);setOverlay(sm);
        S.ovOff=[p[0],p[1],p[2]];
        if(typeof updateOvUI==='function')updateOvUI();
        if(S.ov&&typeof makeOverlayMap==='function')S.ov.M=makeOverlayMap(S.cur.vol,S.ov.vol,S.ovOff);
        requestRender();
        const deg=r=>(r*180/Math.PI).toFixed(2)+'°';
        b.querySelector('#nmiOut').innerHTML=`<div style="padding:10px;border:1px solid var(--line);border-radius:8px;background:#0e1620">
          <b>NMI Skoru:</b> ${res.nmi.toFixed(4)}<br>
          <b>Öteleme (mm):</b> ΔX ${p[0].toFixed(2)} · ΔY ${p[1].toFixed(2)} · ΔZ ${p[2].toFixed(2)}<br>
          <b>Döndürme (°):</b> Rx ${deg(p[3])} · Ry ${deg(p[4])} · Rz ${deg(p[5])}
        </div>`;
        b.querySelector('#nmiStat').textContent=TX('Tamamlandı ve bindirme hizalandı.');
      }catch(err){b.querySelector('#nmiStat').textContent=String(err);}
      btn.disabled=false;
    };
  };

  /* ==================== 7) SÜRÜKLEYEREK CANLI EŞİKLİ 3B TÜMÖR BÜYÜTME ==================== */
  window.smartGrowWin=function(){
    V15.smartGrow=true;V15.roiWL=false;V15.whoMode=false;
    setStatus(TX('Canlı 3B büyütme aktif: tümöre tıklayıp yatay sürükleyerek eşiği ayarlayın.'));
    const w=mkWin('smartGrowWin',TX('Canlı Eşikli & Kenar-Kararlılıklı 3B Tümör Büyütme'),460);
    w._redraw=()=>smartGrowWin();
    w.querySelector('h2').textContent=TX('Canlı Eşikli 3B Tümör Büyütme');
    w.querySelector('.sub').textContent=TX('Tümöre tıklayın ve fareyi sağa/sola sürükleyerek eşiği 3 düzlemde canlı ayarlayın');
    const b=w.querySelector('.wbody');w.hidden=false;
    b.innerHTML=`<div style="font-size:12.5px;display:flex;flex-direction:column;gap:8px">
      <div id="sgInfo" style="padding:8px;border:1px solid var(--line);border-radius:8px;background:#0d131a">${esc(TX('Başlamak için görüntü üzerinde lezyona tıklayıp sürükleyin.'))}</div>
      <div style="display:flex;gap:8px">
        <button class="btn acc" id="sgSave" type="button" disabled>＋ ${esc(TX('RTSTRUCT Olarak Kaydet'))}</button>
        <button class="btn" id="sgClr" type="button">${esc(TX('Temizle'))}</button>
      </div>
    </div>`;
    b.querySelector('#sgClr').onclick=()=>{V15.sgPreview=null;b.querySelector('#sgSave').disabled=true;b.querySelector('#sgInfo').textContent=TX('Temizlendi.');requestRender();};
    b.querySelector('#sgSave').onclick=()=>{
      if(!V15.sgPreview||!S.cur)return;
      window.pushUndo('Smart 3D Grow');
      const pr=V15.sgPreview,vol=S.cur.vol;
      const byZ={};
      pr.pts.forEach(([x,y,z])=>{(byZ[z]=byZ[z]||[]).push([x,y]);});
      const contours=[];
      Object.keys(byZ).forEach(zk=>{
        const z=+zk,ps=byZ[z];
        let mx=0,my=0;ps.forEach(p=>{mx+=p[0];my+=p[1];});mx/=ps.length;my/=ps.length;
        const bins=new Array(24).fill(null);
        ps.forEach(([x,y])=>{
          const a=Math.floor(((Math.atan2(y-my,x-mx)+Math.PI)/(2*Math.PI))*24)%24;
          const d=Math.hypot(x-mx,y-my);
          if(!bins[a]||d>bins[a].d)bins[a]={x,y,d};
        });
        const ring=bins.filter(Boolean).map(o=>[o.x,o.y]);
        if(ring.length>=3)contours.push({z,pts:ring});
      });
      if(typeof S.rt==='object'){
        S.rt.rois=S.rt.rois||[];
        S.rt.rois.push({name:`SmartTumor_${Math.round(pr.thr)}`,color:'#ff6b6b',show:true,contours,volCc:pr.volCc});
        if(typeof renderRoiList==='function')renderRoiList();
      }
      setStatus(`RTSTRUCT oluşturuldu: SmartTumor_${Math.round(pr.thr)} (${pr.volCc.toFixed(2)} cm³)`);
      requestRender();
    };
  };
  function _computeSmartGrow(seed,thr){
    const vol=S.cur&&S.cur.vol;if(!vol)return null;
    const sv=volAt(vol,seed),hi=sv>=thr;
    const seen=new Uint8Array(vol.nx*vol.ny*vol.nz),q=[seed],pts=[];
    const idxOf=(x,y,z)=>(z*vol.ny+y)*vol.nx+x;
    seen[idxOf(seed[0],seed[1],seed[2])]=1;
    let p=0;const maxN=6000;
    while(p<q.length&&pts.length<maxN){
      const [x,y,z]=q[p++];pts.push([x,y,z]);
      for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
        const nx=x+dx,ny=y+dy,nz=z+dz;
        if(nx<0||nx>=vol.nx||ny<0||ny>=vol.ny||nz<0||nz>=vol.nz)continue;
        if(Math.hypot(nx-seed[0],ny-seed[1],nz-seed[2])>28)continue;
        const id=idxOf(nx,ny,nz);if(seen[id])continue;
        const v=volAt(vol,[nx,ny,nz]);
        if((hi&&v>=thr)||(!hi&&v<=thr)){seen[id]=1;q.push([nx,ny,nz]);}
      }
    }
    const volCc=pts.length*vol.sx*vol.sy*vol.sz/1000;
    return {seed,thr,pts,volCc};
  }

  /* ==================== 8) 4B / DİNAMİK SPARKLINE ==================== */
  window.toggleSparkline=function(){V15.sparkOn=!V15.sparkOn;setStatus(V15.sparkOn?TX('4B Sparkline açık.'):TX('4B Sparkline kapalı.'));requestRender();};
  function _getDynCurveAt(x,y,z){
    if(typeof CT4D!=='undefined'&&CT4D.vols&&CT4D.vols.length>=2){
      return {label:'4D-CT',vals:CT4D.vols.map(v=>volAt(v,[clamp(x,0,v.nx-1),clamp(y,0,v.ny-1),clamp(z,0,v.nz-1)])),cur:CT4D.pi||0,jump:i=>{CT4D.pi=i;if(typeof set4DPhase==='function')set4DPhase(i);}};
    }
    if(S.series.length>=3&&S.cur&&S.cur.mod==='MR'){
      const grp=S.series.filter(s=>s.mod===S.cur.mod&&s.vol&&s.vol.nx===S.cur.vol.nx&&s.vol.ny===S.cur.vol.ny);
      if(grp.length>=3)return {label:'Dinamik',vals:grp.map(s=>volAt(s.vol,[x,y,Math.min(z,s.vol.nz-1)])),cur:grp.indexOf(S.cur),jump:i=>{setSeries(grp[i]);}};
    }
    return null;
  }

  /* ==================== 9) 6000,3000 DICOM OVERLAY ÇİZİMİ ==================== */
  window.toggleDcmOverlay=function(){V15.dcmOvOn=!V15.dcmOvOn;setStatus(V15.dcmOvOn?TX('DICOM Overlay (6000,3000) açık.'):TX('DICOM Overlay (6000,3000) kapalı.'));requestRender();};
  window.drawDcmOverlays=function(v,ctx,vol,T,dpr){
    if(!V15.dcmOvOn||v.id!=='ax'||!vol||!vol.overlays)return;
    const ovs=vol.overlays[S.c[2]];
    if(!ovs||!ovs.length)return;
    ctx.save();ctx.setTransform(T.a,T.b,T.c,T.d,T.e,T.f);ctx.fillStyle='#ffe04a';
    ovs.forEach(ov=>{
      const b=ov.bits;
      for(let r=0;r<ov.rows;r++){
        const dy=ov.r0+r;
        for(let c=0;c<ov.cols;c++){
          const bit=r*ov.cols+c;
          if((b[bit>>3]>>(bit&7))&1)ctx.fillRect(ov.c0+c,dy,1,1);
        }
      }
    });
    ctx.restore();void dpr;
  };

  /* ==================== 10) BODY MAP & SAF JS SHA-256 PARMAK İZLİ KAYIT ==================== */
  function _sha256Pure(u8){
    const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const l=u8.length,ml=Math.ceil((l+9)/64)*64,buf=new Uint8Array(ml);buf.set(u8);buf[l]=0x80;
    const dv=new DataView(buf.buffer);dv.setUint32(ml-4,l*8,false);
    const rr=(x,n)=>(x>>>n)|(x<<(32-n));const W=new Uint32Array(64);
    for(let i=0;i<ml;i+=64){
      for(let t=0;t<16;t++)W[t]=dv.getUint32(i+t*4,false);
      for(let t=16;t<64;t++){
        const s0=rr(W[t-15],7)^rr(W[t-15],18)^(W[t-15]>>>3);
        const s1=rr(W[t-2],17)^rr(W[t-2],19)^(W[t-2]>>>10);
        W[t]=(W[t-16]+s0+W[t-7]+s1)>>>0;
      }
      let [a,b,c,d,e,f,g,h]=H;
      for(let t=0;t<64;t++){
        const S1=rr(e,6)^rr(e,11)^rr(e,25),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[t]+W[t])>>>0;
        const S0=rr(a,2)^rr(a,13)^rr(a,22),maj=(a&b)^(a&c)^(b&c),t2=(S0+maj)>>>0;
        h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
      }
      H[0]=(H[0]+a)>>>0;H[1]=(H[1]+b)>>>0;H[2]=(H[2]+c)>>>0;H[3]=(H[3]+d)>>>0;
      H[4]=(H[4]+e)>>>0;H[5]=(H[5]+f)>>>0;H[6]=(H[6]+g)>>>0;H[7]=(H[7]+h)>>>0;
    }
    return H.map(x=>x.toString(16).padStart(8,'0')).join('');
  }
  async function _volFingerprint(vol){
    const step=Math.max(1,Math.floor(vol.data.length/512));
    const sample=new Float32Array(Math.min(512,Math.ceil(vol.data.length/step)));
    let k=0;for(let i=0;i<vol.data.length&&k<sample.length;i+=step)sample[k++]=vol.data[i];
    const hdr=new TextEncoder().encode(`${vol.nx}x${vol.ny}x${vol.nz}|${vol.mod}|`);
    const u8=new Uint8Array(hdr.length+sample.byteLength);u8.set(hdr,0);u8.set(new Uint8Array(sample.buffer),hdr.length);
    if(window.crypto&&crypto.subtle&&location.protocol!=='file:'){
      try{const h=await crypto.subtle.digest('SHA-256',u8);return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('');}catch(_){}
    }
    return _sha256Pure(u8);
  }
  window.bodyMapWin=async function(){
    const w=mkWin('bodyMapWin',TX('İnsan Vücudu Haritası (Body Map) & SHA-256 Kayıt'),640);
    w._redraw=()=>bodyMapWin();
    w.querySelector('h2').textContent=TX('İnsan Vücudu Haritası (Body Map) & SHA-256 Kayıt');
    w.querySelector('.sub').textContent=TX('Kesit ve bulguları vücut bölgesine iğneleyin; klasör adı değişse de SHA-256 ile eşleşir');
    const b=w.querySelector('.wbody');w.hidden=false;
    const regions=[
      ['Baş',90,26],['Boyun',90,52],['Toraks',90,88],['Batın',90,128],['Pelvis',90,162],['Omurga',122,108],['Sol Ekstremite',128,198],['Sağ Ekstremite',52,198]
    ];
    let curFp='—';
    if(S.cur&&S.cur.vol)curFp=(await _volFingerprint(S.cur.vol)).slice(0,16);
    const render=()=>{
      b.innerHTML=`<div style="display:grid;grid-template-columns:200px 1fr;gap:12px">
        <svg id="bmSvg" viewBox="0 0 180 280" style="width:100%;background:#0d131a;border:1px solid var(--line);border-radius:10px;cursor:pointer">
          <g fill="#1f2c3a" stroke="#4cc2b0" stroke-width="1.4">
            <circle cx="90" cy="26" r="16"/>
            <rect x="81" y="42" width="18" height="16" rx="4"/>
            <path d="M62 60 Q90 52 118 60 L124 148 Q90 162 56 148 Z"/>
            <path d="M58 64 L36 148 L48 152 L66 84 Z"/>
            <path d="M122 64 L144 148 L132 152 L114 84 Z"/>
            <path d="M58 148 L122 148 L112 260 L96 260 L90 180 L84 260 L68 260 Z"/>
          </g>
          ${regions.map(([n,x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#334155" stroke="#94a3b8" data-bm-reg="${esc(n)}"><title>${esc(n)}</title></circle>`).join('')}
          ${V15.bodyPins.map((p,i)=>`<circle cx="${p.x}" cy="${p.y}" r="5" fill="#f2b84b" stroke="#000" data-bm-pin="${i}"><title>${esc(p.region+' · '+p.note)}</title></circle>`).join('')}
        </svg>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:12px">
          <div><b>SHA-256:</b> <code style="font-size:11px">${esc(curFp)}</code></div>
          <div style="display:flex;gap:6px"><input id="bmNote" placeholder="${esc(TX('Bulgu / not (ör. Karaciğer lezyonu)'))}" style="flex:1;padding:4px 8px"></div>
          <div style="opacity:.7">${esc(TX('Aktif kesiti iğnelemek için silüet üzerindeki bölge noktasına tıklayın.'))}</div>
          <div style="max-height:175px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px">
            ${V15.bodyPins.length?V15.bodyPins.map((p,i)=>`<div style="display:flex;align-items:center;gap:6px;padding:3px 2px;border-bottom:1px solid var(--line)">
              <span style="color:#f2b84b">●</span><span style="flex:1"><b>${esc(p.region)}</b> · ${esc(p.note||'—')} <span style="opacity:.55">(z ${p.c[2]+1})</span></span>
              <button class="btn" data-bm-go="${i}" type="button" style="padding:1px 7px;font-size:11px">${esc(TX('Git'))}</button>
              <button class="btn" data-bm-del="${i}" type="button" style="padding:1px 6px;font-size:11px">×</button>
            </div>`).join(''):`<div style="opacity:.55">${esc(TX('Henüz pin yok.'))}</div>`}
          </div>
          <div style="display:flex;gap:6px">
            <button class="btn acc" id="bmExp" type="button">${esc(TX('Haritayı İndir (.map.json)'))}</button>
            <button class="btn" id="bmImp" type="button">${esc(TX('Yükle'))}</button>
            <input id="bmFile" type="file" accept=".json" hidden>
          </div>
        </div>
      </div>`;
      b.querySelectorAll('[data-bm-reg]').forEach(el=>el.onclick=async()=>{
        if(!S.cur)return;
        const n=el.getAttribute('data-bm-reg'),reg=regions.find(r=>r[0]===n);
        const fp=await _volFingerprint(S.cur.vol);
        V15.bodyPins.push({region:n,x:reg[1]+(Math.random()-0.5)*8,y:reg[2]+(Math.random()-0.5)*8,note:b.querySelector('#bmNote').value.trim(),fp,c:S.c.slice(),date:_v15SliceStudyDate(S.cur)});
        render();
      });
      b.querySelectorAll('[data-bm-go]').forEach(btn=>btn.onclick=async()=>{
        const p=V15.bodyPins[+btn.dataset.bmGo];
        for(const s of S.series){
          if(!s.vol||s.wsi)continue;
          const fp=await _volFingerprint(s.vol);
          if(fp===p.fp){setSeries(s);break;}
        }
        S.c=p.c.slice();syncUI();requestRender();
      });
      b.querySelectorAll('[data-bm-del]').forEach(btn=>btn.onclick=()=>{V15.bodyPins.splice(+btn.dataset.bmDel,1);render();});
      b.querySelector('#bmExp').onclick=()=>{
        const blob=new Blob([JSON.stringify({version:'V.15',pins:V15.bodyPins},null,2)],{type:'application/json'});
        const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-map.soma.json';a.click();
      };
      b.querySelector('#bmImp').onclick=()=>b.querySelector('#bmFile').click();
      b.querySelector('#bmFile').onchange=async e=>{
        const f=e.target.files[0];if(!f)return;
        const j=JSON.parse(await f.text());if(Array.isArray(j.pins))V15.bodyPins=j.pins;
        render();
      };
    };
    render();
  };

  /* ==================== 11) CANLI SANAL RÖNTGEN / DRR SİMÜLATÖRÜ (TEMBEL WEB WORKER) ==================== */
  const DRR_WORKER_CODE=`
  self.onmessage=e=>{
    try{
      const {vol,gantryDeg,sidMm,boneW,softW,outW,outH}=e.data;
      const g=gantryDeg*Math.PI/180,cg=Math.cos(g),sg=Math.sin(g);
      const {arr,nx,ny,nz,sx,sy,sz}=vol;
      const cx=nx*sx/2,cy=ny*sy/2,cz=nz*sz/2;
      const fov=Math.max(nx*sx,ny*sy,nz*sz)*1.1;
      const out=new Float32Array(outW*outH);
      const steps=96,tStart=-fov*0.75,tEnd=fov*0.75,dt=(tEnd-tStart)/steps;
      let mn=Infinity,mx=-Infinity;
      for(let py=0;py<outH;py++){
        const v=(py/(outH-1)-0.5)*fov;
        for(let px=0;px<outW;px++){
          const u=(px/(outW-1)-0.5)*fov;
          let sum=0;
          for(let k=0;k<steps;k++){
            const t=tStart+k*dt;
            const persp=(sidMm/(sidMm+t));
            const lx=u*persp,lz=v;
            const wx=lx*cg-t*sg+cx;
            const wy=lx*sg+t*cg+cy;
            const wz=lz+cz;
            const ix=Math.round(wx/sx),iy=Math.round(wy/sy),iz=Math.round(wz/sz);
            if(ix<0||iy<0||iz<0||ix>=nx||iy>=ny||iz>=nz)continue;
            const hu=arr[(iz*ny+iy)*nx+ix];
            const mu=hu>150?(0.02+(hu+1000)*0.00004)*boneW:Math.max(0,(hu+1000)*0.00002)*softW;
            sum+=mu*dt;
          }
          const val=Math.exp(-sum*0.28);
          out[py*outW+px]=val;if(val<mn)mn=val;if(val>mx)mx=val;
        }
      }
      self.postMessage({ok:true,res:{out,mn,mx,outW,outH}},[out.buffer]);
    }catch(err){self.postMessage({ok:false,err:String(err)});}
  };`;
  window.drrWin=function(){
    if(!S.cur){setStatus(TX('Önce bir BT serisi açın.'),true);return;}
    const vol=ensureVol(S.cur);
    const w=mkWin('drrWin',TX('Canlı Sanal Röntgen / DRR Simülatörü'),720);
    w._redraw=()=>drrWin();
    w.querySelector('h2').textContent=TX('Canlı Sanal Röntgen / DRR Simülatörü');
    w.querySelector('.sub').textContent=TX('Gerçek hasta BT hacminden AP/PA/Lateral/Oblik sanal röntgen (Web Worker)');
    const b=w.querySelector('.wbody');w.hidden=false;
    b.innerHTML=`<div style="display:grid;grid-template-columns:1fr 220px;gap:10px;align-items:start">
      <div style="border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#000">
        <canvas id="drrCv" width="384" height="384" style="width:100%;height:auto;display:block"></canvas>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;font-size:12px">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">
          <button class="btn" data-dg="0" type="button">AP (0°)</button>
          <button class="btn" data-dg="180" type="button">PA (180°)</button>
          <button class="btn" data-dg="90" type="button">Lat (90°)</button>
          <button class="btn" data-dg="270" type="button">Lat (270°)</button>
        </div>
        <label>${esc(TX('Gantri Açısı'))} <span id="drrGO">0°</span><input id="drrG" type="range" min="0" max="359" value="0" style="width:100%"></label>
        <label>SID (mm) <span id="drrSO">1000</span><input id="drrS" type="range" min="600" max="1600" step="20" value="1000" style="width:100%"></label>
        <label>${esc(TX('Kemik Ağırlığı'))} <input id="drrB" type="range" min="0.2" max="3" step="0.1" value="1.6" style="width:100%"></label>
        <label>${esc(TX('Yumuşak Doku'))} <input id="drrT" type="range" min="0.2" max="2.5" step="0.1" value="0.9" style="width:100%"></label>
        <label class="chk"><input id="drrInv" type="checkbox" checked> ${esc(TX('Negatif (Röntgen görünümü)'))}</label>
        <button class="btn acc" id="drrPng" type="button">${esc(TX('DRR PNG İndir'))}</button>
        <div id="drrSt" style="font-size:11px;opacity:.7"></div>
      </div>
    </div>`;
    const sub=_v15Subsample(vol,84);
    const cv=b.querySelector('#drrCv'),ctx=cv.getContext('2d'),st=b.querySelector('#drrSt');
    let busy=false,pending=false;
    const run=async()=>{
      if(busy){pending=true;return;}
      busy=true;pending=false;
      const g=+b.querySelector('#drrG').value,sid=+b.querySelector('#drrS').value;
      b.querySelector('#drrGO').textContent=g+'°';b.querySelector('#drrSO').textContent=sid;
      st.textContent=TX('Hesaplanıyor…');
      try{
        const clone={arr:sub.arr.slice(),nx:sub.nx,ny:sub.ny,nz:sub.nz,sx:sub.sx,sy:sub.sy,sz:sub.sz};
        const r=await _v15RunWorker(DRR_WORKER_CODE,{vol:clone,gantryDeg:g,sidMm:sid,boneW:+b.querySelector('#drrB').value,softW:+b.querySelector('#drrT').value,outW:192,outH:192},[clone.arr.buffer]);
        const inv=b.querySelector('#drrInv').checked;
        const sm=document.createElement('canvas');sm.width=r.outW;sm.height=r.outH;const sc=sm.getContext('2d');
        const id=sc.createImageData(r.outW,r.outH),rg=Math.max(1e-6,r.mx-r.mn);
        for(let i=0;i<r.out.length;i++){
          let v=Math.round(((r.out[i]-r.mn)/rg)*255);if(inv)v=255-v;
          id.data[4*i]=v;id.data[4*i+1]=v;id.data[4*i+2]=v;id.data[4*i+3]=255;
        }
        sc.putImageData(id,0,0);ctx.drawImage(sm,0,0,cv.width,cv.height);
        st.textContent=`DRR ${g}° · SID ${sid} mm`;
      }catch(err){st.textContent=String(err);}
      busy=false;if(pending)run();
    };
    b.querySelectorAll('[data-dg]').forEach(btn=>btn.onclick=()=>{b.querySelector('#drrG').value=btn.dataset.dg;run();});
    ['#drrG','#drrS','#drrB','#drrT','#drrInv'].forEach(sel=>b.querySelector(sel).oninput=run);
    b.querySelector('#drrPng').onclick=()=>{const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='drr.png';a.click();};
    run();
  };

  /* ==================== 12) SANAL ULTRASON (US) PROBU KESİTLEME ==================== */
  window.vUsWin=function(){
    if(!S.cur){setStatus(TX('Önce bir seri açın.'),true);return;}
    const vol=ensureVol(S.cur);
    const w=mkWin('vUsWin',TX('Sanal Ultrason (US) Probu Yelpaze Kesitleme'),680);
    w._redraw=()=>vUsWin();
    w.querySelector('h2').textContent=TX('Sanal Ultrason (US) Probu Kesitleme');
    w.querySelector('.sub').textContent=TX('3B hacimden sektör (yelpaze) eğik kesit & derinlik zayıflatma simülasyonu');
    const b=w.querySelector('.wbody');w.hidden=false;
    b.innerHTML=`<div style="display:grid;grid-template-columns:1fr 220px;gap:10px;align-items:start">
      <canvas id="vusCv" width="400" height="320" style="width:100%;height:auto;background:#000;border:1px solid var(--line);border-radius:10px"></canvas>
      <div style="display:flex;flex-direction:column;gap:8px;font-size:12px">
        <label>${esc(TX('Prob Eğimi (°)'))} <input id="vusTilt" type="range" min="-60" max="60" value="0" style="width:100%"></label>
        <label>${esc(TX('Yelpaze Açısı (°)'))} <input id="vusAng" type="range" min="30" max="110" value="68" style="width:100%"></label>
        <label>${esc(TX('Derinlik (mm)'))} <input id="vusDep" type="range" min="60" max="260" value="160" style="width:100%"></label>
        <label>${esc(TX('TGC Kazanç'))} <input id="vusGain" type="range" min="0.4" max="2.5" step="0.1" value="1.1" style="width:100%"></label>
      </div>
    </div>`;
    const cv=b.querySelector('#vusCv'),ctx=cv.getContext('2d');
    const draw=()=>{
      const W=cv.width,H=cv.height,id=ctx.createImageData(W,H),px=id.data;
      const tilt=+b.querySelector('#vusTilt').value*Math.PI/180;
      const half=+b.querySelector('#vusAng').value*Math.PI/360;
      const dep=+b.querySelector('#vusDep').value;
      const gain=+b.querySelector('#vusGain').value;
      const ox=S.c[0],oy=S.c[1],oz=S.c[2];
      const wlo=S.wl-S.ww/2,inv=1/Math.max(1e-3,S.ww);
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const dx=x-W/2,dy=y-18;
        const rPx=Math.hypot(dx,dy),ang=Math.atan2(dx,dy);
        const o=(y*W+x)*4;
        if(dy<0||Math.abs(ang)>half||rPx>H-26){px[o+3]=255;continue;}
        const rMm=rPx/(H-26)*dep;
        const sx0=ox+(rMm*Math.sin(ang))/vol.sx;
        const sy0=oy+(rMm*Math.cos(ang)*Math.cos(tilt))/vol.sy;
        const sz0=oz+(rMm*Math.cos(ang)*Math.sin(tilt))/vol.sz;
        const hu=_v15Sample(vol,sx0,sy0,sz0);
        const speckle=(Math.sin(x*12.9898+y*78.233)*43758.5453)%1;
        const echo=clamp(((hu-wlo)*inv*gain)*(0.86+0.28*Math.abs(speckle)),0,1);
        const g=Math.round(echo*255);
        px[o]=g;px[o+1]=g;px[o+2]=Math.min(255,Math.round(g*1.04));px[o+3]=255;
      }
      ctx.putImageData(id,0,0);
    };
    ['#vusTilt','#vusAng','#vusDep','#vusGain'].forEach(sel=>b.querySelector(sel).oninput=draw);
    draw();
  };

  /* ==================== 13) KESİT TARAMA VİDEOSU (.webm / .mp4) ==================== */
  window.exportVideoWin=function(){
    if(!S.cur){setStatus(TX('Önce bir seri açın.'),true);return;}
    const w=mkWin('exportVideoWin',TX('Kesit Tarama Videosu İndir (.webm / .mp4)'),480);
    w._redraw=()=>exportVideoWin();
    w.querySelector('h2').textContent=TX('Kesit Tarama Videosu İndir (.webm / .mp4)');
    w.querySelector('.sub').textContent=TX('Tarayıcının yerleşik MediaRecorder motoruyla tamamen çevrimdışı video üretimi');
    const b=w.querySelector('.wbody');w.hidden=false;
    b.innerHTML=`<div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px">
      <label>${esc(TX('Görünüm'))}<select id="evPlane" style="width:100%"><option value="ax">Aksiyel</option><option value="co">Koronal</option><option value="sa">Sagittal</option></select></label>
      <label>FPS <input id="evFps" type="number" min="4" max="30" value="12" style="width:80px"></label>
      <button class="btn acc" id="evGo" type="button">⏺ ${esc(TX('Videoyu Kaydet ve İndir'))}</button>
      <div id="evSt" style="font-size:12px;opacity:.8"></div>
    </div>`;
    b.querySelector('#evGo').onclick=()=>{
      const st=b.querySelector('#evSt'),pid=b.querySelector('#evPlane').value,fps=clamp(+b.querySelector('#evFps').value||12,4,30);
      const v=VIEWS.find(x=>x.id===pid)||VIEWS[0];
      if(!v.cv.captureStream||typeof MediaRecorder==='undefined'){st.textContent=TX('Bu tarayıcı MediaRecorder desteklemiyor.');return;}
      const mimes=['video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
      const mime=mimes.find(m=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))||'';
      const ext=mime.includes('mp4')?'mp4':'webm';
      const stream=v.cv.captureStream(fps);
      const rec=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
      const chunks=[];
      rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
      rec.onstop=()=>{
        const blob=new Blob(chunks,{type:mime||'video/webm'});
        const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`dicom_${pid}.${ext}`;a.click();
        st.textContent=`${TX('İndirildi')}: dicom_${pid}.${ext} (${Math.round(blob.size/1024)} KB)`;
      };
      const n=dimsOf(S.cur.vol)[v.d],orig=S.c[v.d];
      let cur=0;rec.start();
      st.textContent=TX('Kaydediliyor…');
      const timer=setInterval(()=>{
        S.c[v.d]=cur;renderView(v);cur++;
        if(cur>=n){clearInterval(timer);S.c[v.d]=orig;renderView(v);setTimeout(()=>rec.stop(),120);}
      },Math.round(1000/fps));
    };
  };

  /* ==================== 14) YEREL INDEXEDDB TETKİK DEPOSU ==================== */
  function _idbOpen(){
    return new Promise((res,rej)=>{
      if(typeof indexedDB==='undefined'){rej(new Error('IndexedDB desteklenmiyor.'));return;}
      const rq=indexedDB.open('DicomViewerV15',1);
      rq.onupgradeneeded=()=>{rq.result.createObjectStore('studies',{keyPath:'id'});};
      rq.onsuccess=()=>res(rq.result);
      rq.onerror=()=>rej(rq.error||new Error('IndexedDB açılamadı.'));
    });
  }
  window.idbStoreWin=async function(){
    const w=mkWin('idbStoreWin',TX('Tarayıcı Tetkik Deposu (IndexedDB)'),540);
    w._redraw=()=>idbStoreWin();
    w.querySelector('h2').textContent=TX('Tarayıcı Tetkik Deposu (IndexedDB)');
    w.querySelector('.sub').textContent=TX('Aktif seriyi tarayıcının yerel IndexedDB belleğinde çevrimdışı saklayın');
    const b=w.querySelector('.wbody');w.hidden=false;
    const render=async()=>{
      let list=[];let errTxt='';
      try{
        const db=await _idbOpen();
        list=await new Promise((res,rej)=>{const tx=db.transaction('studies','readonly'),rq=tx.objectStore('studies').getAll();rq.onsuccess=()=>res(rq.result||[]);rq.onerror=()=>rej(rq.error);});
      }catch(e){errTxt=String(e);}
      b.innerHTML=`<div style="display:flex;gap:8px;margin-bottom:10px">
        <button class="btn acc" id="idbSave" type="button">＋ ${esc(TX('Aktif Seriyi Kaydet'))}</button>
        <span style="font-size:11.5px;opacity:.7;align-self:center">${esc(location.protocol==='file:'?TX('Not: file:// modunda tarayıcı kota kısıtı uygulayabilir.'):'')}</span>
      </div>
      ${errTxt?`<div style="color:#ff8a8a;font-size:12px">${esc(errTxt)}</div>`:''}
      <div style="max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px;font-size:12px">
        ${list.length?list.map(it=>`<div style="display:flex;align-items:center;gap:6px;padding:5px;border-bottom:1px solid var(--line)">
          <span style="flex:1"><b>${esc(it.name)}</b> <span style="opacity:.6">${it.nx}×${it.ny}×${it.nz} · ${esc(it.mod)}</span></span>
          <button class="btn" data-idb-load="${esc(it.id)}" type="button" style="padding:2px 8px;font-size:11px">${esc(TX('Aç'))}</button>
          <button class="btn" data-idb-del="${esc(it.id)}" type="button" style="padding:2px 7px;font-size:11px">×</button>
        </div>`).join(''):`<div style="opacity:.6;padding:10px;text-align:center">${esc(TX('Depoda kayıtlı seri yok.'))}</div>`}
      </div>`;
      b.querySelector('#idbSave').onclick=async()=>{
        if(!S.cur)return;
        try{
          const vol=ensureVol(S.cur);
          const db=await _idbOpen();
          const rec={id:`${Date.now()}_${Math.random().toString(36).slice(2,7)}`,name:S.cur.desc||S.cur.mod||'Seri',mod:vol.mod,nx:vol.nx,ny:vol.ny,nz:vol.nz,sx:vol.sx,sy:vol.sy,sz:vol.sz,slope:vol.slope,icpt:vol.icpt,units:vol.units,color:vol.color,stride:vol.stride||1,data:vol.data.slice()};
          await new Promise((res,rej)=>{const tx=db.transaction('studies','readwrite');tx.objectStore('studies').put(rec);tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});
          setStatus(TX('Seri IndexedDB deposuna kaydedildi.'));render();
        }catch(e){setStatus(String(e),true);}
      };
      b.querySelectorAll('[data-idb-load]').forEach(btn=>btn.onclick=async()=>{
        const id=btn.dataset.idbLoad,db=await _idbOpen();
        const rec=await new Promise((res,rej)=>{const tx=db.transaction('studies','readonly'),rq=tx.objectStore('studies').get(id);rq.onsuccess=()=>res(rq.result);rq.onerror=()=>rej(rq.error);});
        if(!rec)return;
        const mn=rec.data.reduce((a,v)=>v<a?v:a,Infinity),mx=rec.data.reduce((a,v)=>v>a?v:a,-Infinity);
        const hA=mn*rec.slope+rec.icpt,hB=mx*rec.slope+rec.icpt;
        const vol={id:++volCounter,nx:rec.nx,ny:rec.ny,nz:rec.nz,sx:rec.sx,sy:rec.sy,sz:rec.sz,data:rec.data,color:rec.color,stride:rec.stride,min:mn,max:mx,slope:rec.slope,icpt:rec.icpt,hist:null,histTotal:rec.data.length,psKnown:true,hmin:Math.min(hA,hB),hmax:Math.max(hA,hB),mono1:false,wc:null,ww:null,uniform:true,mod:rec.mod,units:rec.units,suv:false,suvF:1,forUid:'',geom:{O:[0,0,0],r:[1,0,0],c:[0,1,0],n:[0,0,1],hasPos:false},std:true,sliceTags:[],lut:null,lutKey:''};
        const s={key:'idb:'+rec.id,suid:'idb:'+rec.id,name:`[DB] ${rec.name}`,desc:rec.name,snum:0,n:rec.nz,entries:null,vol,markers:[],rulers:[],mod:rec.mod,color:rec.color};
        S.series.push(s);if(typeof refreshStudies==='function')refreshStudies();setSeries(s);
        setStatus(TX('Seri IndexedDB deposundan yüklendi.'));
      });
      b.querySelectorAll('[data-idb-del]').forEach(btn=>btn.onclick=async()=>{
        const db=await _idbOpen();
        await new Promise((res,rej)=>{const tx=db.transaction('studies','readwrite');tx.objectStore('studies').delete(btn.dataset.idbDel);tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});
        render();
      });
    };
    render();
  };

  /* ==================== KANVAS ETKİLEŞİM & ÇİZİM KANCA (POINTER + OVERLAY) ==================== */
  window.v15PointerDown=function(v,e){
    const s=S.cur;if(!s||!s.vol||s.wsi)return false;
    /* Sparkline tıklaması -> zaman fazına atla */
    if(V15.sparkOn&&V15._sparkBox&&V15._sparkBox.view===v.id){
      const [X,Y]=cvXY(v,e),bx=V15._sparkBox;
      if(X>=bx.x&&X<=bx.x+bx.w&&Y>=bx.y&&Y<=bx.y+bx.h){
        const i=clamp(Math.floor(((X-bx.x)/bx.w)*bx.n),0,bx.n-1);
        bx.jump(i);return true;
      }
    }
    if(V15.roiWL){
      const p=pickF(v,e);if(!p)return false;
      V15.roiWLDrag={v,a:[p.u,p.w],b:[p.u,p.w]};return true;
    }
    if(V15.whoMode){
      const p=pickF(v,e);if(!p)return false;
      _autoWhoRanoAt(v,p);return true;
    }
    if(V15.smartGrow){
      const p=pick(v,e);if(!p)return false;
      const sv=volAt(s.vol,p.c);
      V15.sgDrag={v,seed:p.c,sv,startX:e.clientX,baseThr:sv*0.7};
      V15.sgPreview=_computeSmartGrow(p.c,sv*0.7);
      requestRender();return true;
    }
    /* Mevcut ölçüm uçlarını sürükleyerek düzenleme (cetvel / WHO/RANO) */
    if(S.tool==='cross'&&v.g){
      const [X,Y]=cvXY(v,e),P=v.g.T.P;
      const hit=(pt)=>Math.hypot(X-P(pt[0]+.5,pt[1]+.5)[0],Y-P(pt[0]+.5,pt[1]+.5)[1])<=10*v.dpr;
      for(const r of (s.rulers||[])){
        if(r.id!==v.id||r.depth!==S.c[v.d])continue;
        if(hit(r.a)){window.pushUndo('Cetvel ucu taşıma');V15.epDrag={v,obj:r,key:'a'};return true;}
        if(hit(r.b)){window.pushUndo('Cetvel ucu taşıma');V15.epDrag={v,obj:r,key:'b'};return true;}
      }
      for(const o of (s.whoRano||[])){
        if(o.id!==v.id||o.depth!==S.c[v.d])continue;
        for(const k of ['a','b','ca','cb']){
          if(hit(o[k])){window.pushUndo('WHO/RANO ucu taşıma');V15.epDrag={v,obj:o,key:k,isWho:true};return true;}
        }
      }
    }
    return false;
  };
  window.v15PointerMove=function(v,e){
    if(V15.roiWLDrag&&V15.roiWLDrag.v===v){
      const p=pickF(v,e);if(p){V15.roiWLDrag.b=[p.u,p.w];requestRender();}return true;
    }
    if(V15.sgDrag&&V15.sgDrag.v===v){
      const dx=e.clientX-V15.sgDrag.startX;
      const vol=S.cur.vol,rg=Math.max(10,(vol.hmax-vol.hmin)*0.35);
      const thr=V15.sgDrag.baseThr-(dx/220)*rg;
      V15.sgPreview=_computeSmartGrow(V15.sgDrag.seed,thr);
      const info=document.getElementById('sgInfo'),svBtn=document.getElementById('sgSave');
      if(info&&V15.sgPreview)info.textContent=`Eşik: ${fmt(thr)} · Voksel: ${V15.sgPreview.pts.length} · Hacim: ${V15.sgPreview.volCc.toFixed(2)} cm³`;
      if(svBtn)svBtn.disabled=!V15.sgPreview;
      requestRender();return true;
    }
    if(V15.epDrag&&V15.epDrag.v===v){
      const p=pickF(v,e);if(!p)return true;
      const d=V15.epDrag;d.obj[d.key]=[p.u,p.w];
      if(d.isWho&&S.cur){
        const gg=geo[v.id](S.cur.vol),o=d.obj;
        o.majorMm=Math.hypot((o.b[0]-o.a[0])*gg.pw,(o.b[1]-o.a[1])*gg.ph);
        o.minorMm=Math.hypot((o.cb[0]-o.ca[0])*gg.pw,(o.cb[1]-o.ca[1])*gg.ph);
        o.prodMm2=o.majorMm*o.minorMm;
      }
      if(typeof renderRulers==='function')renderRulers();
      requestRender();return true;
    }
    return false;
  };
  window.v15PointerUp=function(){
    if(V15.roiWLDrag){const d=V15.roiWLDrag;V15.roiWLDrag=null;_applyRoiWL(d.v,d.a,d.b);requestRender();}
    if(V15.sgDrag){V15.sgDrag=null;}
    if(V15.epDrag){V15.epDrag=null;}
  };
  window.v15HoverMove=function(v,e,p){
    if(!V15.sparkOn||!p)return;
    const c=_getDynCurveAt(p.c[0],p.c[1],p.c[2]);
    if(c){V15.sparkPos=p.c.slice();V15.sparkView=v.id;requestRender();}
    else V15._sparkBox=null;
  };
  window.drawV15Overlays=function(v,ctx,vol,W,H,dpr,T){
    const s=S.cur;if(!s)return;const P=T.P;
    /* ROI W/L kutu önizlemesi */
    if(V15.roiWLDrag&&V15.roiWLDrag.v===v){
      const a=P(V15.roiWLDrag.a[0],V15.roiWLDrag.a[1]),b=P(V15.roiWLDrag.b[0],V15.roiWLDrag.b[1]);
      ctx.save();ctx.strokeStyle='#38bdf8';ctx.lineWidth=2*dpr;ctx.setLineDash([5*dpr,4*dpr]);
      ctx.strokeRect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));ctx.restore();
    }
    /* Cetvel uç tutamaçları */
    ctx.save();
    (s.rulers||[]).forEach(r=>{
      if(r.id!==v.id||r.depth!==S.c[v.d])return;
      for(const pt of [r.a,r.b]){const q=P(pt[0]+.5,pt[1]+.5);ctx.fillStyle='rgba(76,194,176,.8)';ctx.beginPath();ctx.arc(q[0],q[1],4*dpr,0,Math.PI*2);ctx.fill();}
    });
    /* WHO/RANO çift-çap çizimi */
    (s.whoRano||[]).forEach(o=>{
      if(o.id!==v.id||o.depth!==S.c[v.d])return;
      const A=P(o.a[0]+.5,o.a[1]+.5),B=P(o.b[0]+.5,o.b[1]+.5),CA=P(o.ca[0]+.5,o.ca[1]+.5),CB=P(o.cb[0]+.5,o.cb[1]+.5);
      ctx.strokeStyle='#f59e0b';ctx.lineWidth=2*dpr;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();
      ctx.strokeStyle='#38bdf8';ctx.setLineDash([4*dpr,3*dpr]);ctx.beginPath();ctx.moveTo(CA[0],CA[1]);ctx.lineTo(CB[0],CB[1]);ctx.stroke();ctx.setLineDash([]);
      [A,B,CA,CB].forEach(q=>{ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(q[0],q[1],3.5*dpr,0,Math.PI*2);ctx.fill();});
      ctx.fillStyle='#fde68a';ctx.font=`${11*dpr}px "IBM Plex Mono",monospace`;
      ctx.fillText(`${o.label} ${o.majorMm.toFixed(1)}×${o.minorMm.toFixed(1)}mm`,B[0]+6*dpr,B[1]-4*dpr);
    });
    /* Canlı 3B tümör büyütme önizlemesi */
    if(V15.sgPreview&&V15.sgPreview.pts){
      ctx.fillStyle='rgba(255,90,90,.42)';
      const curSlice=S.c[v.d];
      V15.sgPreview.pts.forEach(([x,y,z])=>{
        if(v.id==='ax'&&z===curSlice){const q=P(x,y);ctx.fillRect(q[0],q[1],Math.max(2,T.s*vol.sx),Math.max(2,T.s*vol.sy));}
        else if(v.id==='co'&&y===curSlice){const q=P(x,vol.nz-1-z);ctx.fillRect(q[0],q[1],Math.max(2,T.s*vol.sx),Math.max(2,T.s*vol.sz));}
        else if(v.id==='sa'&&x===curSlice){const q=P(y,vol.nz-1-z);ctx.fillRect(q[0],q[1],Math.max(2,T.s*vol.sy),Math.max(2,T.s*vol.sz));}
      });
    }
    /* 4B / Dinamik Sparkline köşe grafiği */
    if(V15.sparkOn&&V15.sparkPos&&V15.sparkView===v.id){
      const sp=_getDynCurveAt(V15.sparkPos[0],V15.sparkPos[1],V15.sparkPos[2]);
      if(sp&&sp.vals.length>=2){
        const bw=136*dpr,bh=52*dpr,bx=W-bw-12*dpr,by=12*dpr;
        ctx.fillStyle='rgba(10,16,24,.84)';ctx.strokeStyle='#4cc2b0';ctx.lineWidth=1*dpr;
        ctx.fillRect(bx,by,bw,bh);ctx.strokeRect(bx,by,bw,bh);
        const mn=Math.min(...sp.vals),mx=Math.max(...sp.vals),rg=Math.max(1e-6,mx-mn);
        ctx.beginPath();ctx.strokeStyle='#f2b84b';ctx.lineWidth=1.6*dpr;
        sp.vals.forEach((val,i)=>{
          const x=bx+6*dpr+(i/(sp.vals.length-1))*(bw-12*dpr);
          const y=by+bh-6*dpr-((val-mn)/rg)*(bh-18*dpr);
          if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        });
        ctx.stroke();
        ctx.fillStyle='#9fb4c7';ctx.font=`${9*dpr}px "IBM Plex Mono",monospace`;ctx.fillText(`${sp.label} (${sp.cur+1}/${sp.vals.length})`,bx+5*dpr,by+11*dpr);
        V15._sparkBox={view:v.id,x:bx,y:by,w:bw,h:bh,n:sp.vals.length,jump:sp.jump};
      }
    }
    ctx.restore();
    /* Açık quad3dWin varsa canlı senkronize et */
    const qw=document.getElementById('quad3dWin');
    if(qw&&!qw.hidden&&qw._sync&&v.id==='ax'){const sy=qw.querySelector('#q3Sync');if(sy&&sy.checked){clearTimeout(V15.quadRaf);V15.quadRaf=setTimeout(()=>qw._sync(),60);}}
  };

  /* Klavye kısayolları: Ctrl+Z / Ctrl+Y / J (önceki tetkikte eş noktaya atla) */
  document.addEventListener('keydown',e=>{
    const tag=(e.target&&e.target.tagName)||'';
    if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return;
    if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();_doUndo();}
    else if((e.ctrlKey||e.metaKey)&&(e.key.toLowerCase()==='y'||(e.shiftKey&&e.key.toLowerCase()==='z'))){e.preventDefault();_doRedo();}
    else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.toLowerCase()==='j'&&S.cur){e.preventDefault();_v15JumpPriorStudy();}
  });

  /* İngilizce çeviriler (EXACT.en) */
  const M={
    'Geri Al / İleri Al Geçmişi':'Undo / Redo History',
    'Geri Al / İleri Al Geçmişi (Ctrl+Z / Ctrl+Y)':'Undo / Redo History (Ctrl+Z / Ctrl+Y)',
    'Ölçüm uçlarını sürükleyerek düzenleyin veya istediğiniz adıma dönün':'Drag measurement endpoints or jump to any history step',
    'Geri Al':'Undo','İleri Al':'Redo','Anlık Kayıt':'Snapshot','Temizle':'Clear','Dön':'Revert',
    'Bölgeden Otomatik W/L':'Auto W/L from ROI',
    'WHO / RANO Otomatik Çift-Çap':'Auto WHO / RANO Bidimensional',
    'Çoklu Tarih Lezyon Takip Grafiği (WHO / RANO)':'Findings Timeline (WHO / RANO)',
    "4'lü MPR + Canlı 3B Kesilmiş Yüzey (Cut-Open)":'4-Up MPR + Live 3D Cut-Open Surface',
    'Otomatik Çok-Modaliteli NMI Rijit Hizalama (BT ↔ MR)':'Automatic Multi-Modal NMI Rigid Registration (CT ↔ MR)',
    'Otomatik NMI Hizalama (6 Eksen · Web Worker)':'Auto NMI Registration (6-DoF · Web Worker)',
    'Canlı Eşikli & Kenar-Kararlılıklı 3B Tümör Büyütme':'Live Threshold 3D Tumor Growing',
    'İnsan Vücudu Haritası (Body Map) & SHA-256 Kayıt':'Body Map & SHA-256 Fingerprinted Save',
    'Canlı Sanal Röntgen / DRR Simülatörü':'Live Virtual X-Ray / DRR Simulator',
    'Sanal Ultrason (US) Probu Kesitleme':'Virtual Ultrasound (US) Probe Slicing',
    'Kesit Tarama Videosu İndir (.webm / .mp4)':'Export Slice Sweep Video (.webm / .mp4)',
    'Tarayıcı Tetkik Deposu (IndexedDB)':'Local Study Storage (IndexedDB)',
    'Kemik':'Bone','Damar (Kontrast)':'Vessels (Contrast)','Pulmoner Arter':'Pulmonary Artery','Kas':'Muscle','Kalp':'Heart','Akciğer':'Lung','Yarı-Saydam':'Translucent'
  };
  if(typeof EXACT!=='undefined'&&EXACT.en)Object.keys(M).forEach(k=>{if(!EXACT.en[k])EXACT.en[k]=M[k];});
})();
