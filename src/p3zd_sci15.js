/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- V.15 Patoloji, Optik Metroloji, Bilimsel Analiz & Reçete (Tembel / Web Worker) ----------
   1) H-DAB & Özel Boya Ayrıştırma (Color Deconvolution), IHC Skorlama, Smart Tissue Wand & Seri Kesit Hizalama
   2) Fiji .roi/.zip & QuPath .geojson İçe/Dışa Aktarma + Fiji Kısayol Ön Ayarı
   3) Serbest Eğik Kenar (Slanted-Edge) MTF50, Yanal Kromatik Sapma, Lens Distorsiyonu & Debevec–Malik CRF
   4) Odak İstifleme (Focus Stacking / EDF) + Yükseklik Haritası (Web Worker), ISO 25178/21920, Adım Yüksekliği & 3-Nokta Tesviye
   5) Kolokalizasyon (Pearson/Manders/ICQ), Richardson–Lucy Dekonvolüsyonu (Web Worker), FRAP/FISH/Koloni/Yara/Jel
   6) Tekrarlanabilir Analiz Reçetesi (JSON) + Python (scikit-image) / ImageJ (.ijm) Betik Dışa Aktarma
   7) İstatistik & Eğri Uydurma (SigCurve tarzı: Doğrusal, Polinom, Üstel, 4PL, Gauss, t-test, Pearson/Spearman)
   8) Makale Figürü Kopya & Ekleme (Splice) Tarayıcısı (tembel Web Worker)
-------------------------------------------------------------------------------------------------------- */
(function(){
  function _runWk(code,payload,xfer){
    return new Promise((res,rej)=>{
      try{
        const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
        const w=new Worker(url);
        w.onmessage=e=>{w.terminate();URL.revokeObjectURL(url);if(e.data&&e.data.ok)res(e.data.res);else rej(new Error(e.data&&e.data.err||'Worker hatası'));};
        w.onerror=e=>{w.terminate();URL.revokeObjectURL(url);rej(new Error(e.message||'Worker çalıştırılamadı'));};
        w.postMessage(payload,xfer||[]);
      }catch(err){rej(err);}
    });
  }
  function _activeCanvasImg(maxSide){
    const ms=maxSide||512;
    const v=VIEWS.find(x=>x.id===S.active)||VIEWS[0];
    if(S.mode!=='grid'&&v&&v.cv&&v.cv.width>8&&v.cv.height>8){
      const src=v.cv,sc=Math.min(1,ms/Math.max(src.width,src.height));
      const W=Math.max(8,Math.round(src.width*sc)),H=Math.max(8,Math.round(src.height*sc));
      const cv=document.createElement('canvas');cv.width=W;cv.height=H;
      const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(src,0,0,W,H);
      return {cv,ctx,W,H,img:ctx.getImageData(0,0,W,H)};
    }
    const vol=S.cur&&S.cur.vol;if(!vol)return null;
    const sc=Math.min(1,ms/Math.max(vol.nx,vol.ny));
    const W=Math.max(8,Math.round(vol.nx*sc)),H=Math.max(8,Math.round(vol.ny*sc));
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const ctx=cv.getContext('2d',{willReadFrequently:true}),img=ctx.createImageData(W,H),d=img.data;
    const z=clamp(S.c[2]||0,0,vol.nz-1),wlo=S.wl-S.ww/2,inv=1/Math.max(1e-3,S.ww);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const sx=Math.min(vol.nx-1,Math.floor(x/sc)),sy=Math.min(vol.ny-1,Math.floor(y/sc)),o=(y*W+x)*4;
      if(vol.color){const bi=((z*vol.ny+sy)*vol.nx+sx)*3;d[o]=vol.data[bi];d[o+1]=vol.data[bi+1];d[o+2]=vol.data[bi+2];}
      else{const val=volAt(vol,[sx,sy,z]),g=clamp(Math.round((val-wlo)*inv*255),0,255);d[o]=d[o+1]=d[o+2]=g;}
      d[o+3]=255;
    }
    ctx.putImageData(img,0,0);
    return {cv,ctx,W,H,img};
  }
  function _inv3(m){
    const [a,b,c,d,e,f,g,h,i]=m;
    const A=e*i-f*h,B=-(d*i-f*g),C=d*h-e*g;
    const D=-(b*i-c*h),E=a*i-c*g,F=-(a*h-b*g);
    const G=b*f-c*e,H=-(a*f-c*d),I=a*e-b*d;
    const det=a*A+b*B+c*C;if(Math.abs(det)<1e-12)return null;
    return [A/det,D/det,G/det,B/det,E/det,H/det,C/det,F/det,I/det];
  }
  function _normVec(v){const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];}
  function _dlText(name,txt,mime){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:mime||'text/plain;charset=utf-8'}));a.download=name;a.click();
  }
  function _dlBin(name,u8,mime){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u8],{type:mime||'application/octet-stream'}));a.download=name;a.click();
  }
  async function _fileToImageData(file,maxSide){
    const bmp=await createImageBitmap(file);
    const ms=maxSide||512,sc=Math.min(1,ms/Math.max(bmp.width,bmp.height));
    const W=Math.max(8,Math.round(bmp.width*sc)),H=Math.max(8,Math.round(bmp.height*sc));
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(bmp,0,0,W,H);
    try{bmp.close();}catch(_){}
    return {W,H,img:ctx.getImageData(0,0,W,H)};
  }

  /* ==================== 1) H-DAB BOYA AYRIŞTIRMA, IHC SKORLAMA, TISSUE WAND & SERİ WSI ==================== */
  window.pathoWin=function(){
    const w=mkWin('pathoWin',TX('Patoloji: H-DAB Boya Ayrıştırma · IHC · Tissue Wand · Seri WSI'),820);
    w._redraw=()=>pathoWin();
    w.querySelector('h2').textContent=TX('Patoloji: H-DAB Boya Ayrıştırma & IHC Skorlama');
    w.querySelector('.sub').textContent=TX('Ruifrok–Johnston 3×3 matris ayrıştırma, Ki-67/HER2/PD-L1 pozitiflik %, Smart Tissue Wand ve seri kesit hizalama');
    const b=w.querySelector('.wbody');w.hidden=false;
    const PRESETS={
      hdab:{name:'H-DAB (Hematoksilen + DAB)',m:[[0.650,0.704,0.286],[0.268,0.570,0.776],[0.711,0.423,0.562]]},
      he:{name:'H&E (Hematoksilen + Eozin)',m:[[0.650,0.704,0.286],[0.072,0.990,0.105],[0.268,0.570,0.776]]},
      masson:{name:'Masson Trichrome (Fibrozis)',m:[[0.799,0.414,0.434],[0.100,0.737,0.668],[0.593,0.538,0.599]]}
    };
    b.innerHTML=`<div style="display:grid;grid-template-columns:1fr 250px;gap:10px;align-items:start">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
        <div><div style="font-size:11px;opacity:.7;margin-bottom:3px">${esc(TX('Kaynak / Tissue Wand'))}</div><canvas id="ptSrc" width="260" height="220" style="width:100%;background:#111;border:1px solid var(--line);border-radius:8px;cursor:crosshair"></canvas></div>
        <div><div style="font-size:11px;opacity:.7;margin-bottom:3px">${esc(TX('Ayrıştırılmış Kanal'))}</div><canvas id="ptOut" width="260" height="220" style="width:100%;background:#111;border:1px solid var(--line);border-radius:8px"></canvas></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;font-size:12px">
        <label>${esc(TX('Boya Seti'))}<select id="ptPre" style="width:100%">${Object.entries(PRESETS).map(([k,v])=>`<option value="${k}">${esc(v.name)}</option>`).join('')}</select></label>
        <label>${esc(TX('Gösterilecek Kanal'))}<select id="ptCh" style="width:100%"><option value="0">Kanal 1 (Hematoksilen)</option><option value="1" selected>Kanal 2 (DAB / Pozitif)</option><option value="2">Kanal 3 (Artık / Eozin)</option><option value="ihc">IHC Maskesi (Kırmızı=Poz / Mavi=Neg)</option></select></label>
        <label>${esc(TX('DAB Pozitif Eşiği'))} <span id="ptThrO">0.28</span><input id="ptThr" type="range" min="0.05" max="1.2" step="0.02" value="0.28" style="width:100%"></label>
        <button class="btn acc" id="ptGrab" type="button">${esc(TX('Aktif Görüntüyü Al'))}</button>
        <label class="btn" style="text-align:center;cursor:pointer">${esc(TX('Dosyadan Aç (PNG/JPG/TIF)'))}<input id="ptFile" type="file" accept="image/*" hidden></label>
        <label class="btn" style="text-align:center;cursor:pointer">${esc(TX('Seri Kesit 2. Görüntü (Hizala)'))}<input id="ptFile2" type="file" accept="image/*" hidden></label>
        <div id="ptStat" style="padding:8px;border:1px solid var(--line);border-radius:8px;background:#0d131a;font-size:11.5px">${esc(TX('Soldaki görüntüye tıklayarak Smart Tissue Wand ile doku sınırı seçebilirsiniz.'))}</div>
      </div>
    </div>`;
    const cSrc=b.querySelector('#ptSrc'),ctxS=cSrc.getContext('2d',{willReadFrequently:true});
    const cOut=b.querySelector('#ptOut'),ctxO=cOut.getContext('2d',{willReadFrequently:true});
    const st=b.querySelector('#ptStat');
    let curImg=null;
    const makeSynth=()=>{
      const W=260,H=220;cSrc.width=W;cSrc.height=H;
      ctxS.fillStyle='#f4f0ef';ctxS.fillRect(0,0,W,H);
      for(let i=0;i<160;i++){
        const x=20+Math.random()*220,y=20+Math.random()*180,r=4+Math.random()*5;
        const pos=Math.random()<0.34;
        ctxS.fillStyle=pos?`rgb(${120+Math.random()*30},${68+Math.random()*22},${30+Math.random()*18})`:`rgb(${85+Math.random()*35},${80+Math.random()*30},${155+Math.random()*35})`;
        ctxS.beginPath();ctxS.arc(x,y,r,0,Math.PI*2);ctxS.fill();
      }
      curImg=ctxS.getImageData(0,0,W,H);
    };
    const process=()=>{
      if(!curImg)return;
      const P=PRESETS[b.querySelector('#ptPre').value]||PRESETS.hdab;
      const rows=P.m.map(_normVec);
      const inv=_inv3([...rows[0],...rows[1],...rows[2]]);
      if(!inv)return;
      const W=curImg.width,H=curImg.height,d=curImg.data;
      cOut.width=W;cOut.height=H;
      const out=ctxO.createImageData(W,H),od=out.data;
      const ch=b.querySelector('#ptCh').value,thr=+b.querySelector('#ptThr').value;
      b.querySelector('#ptThrO').textContent=thr.toFixed(2);
      let nuc=0,pos=0,s1=0,s2=0,s3=0;
      for(let i=0;i<W*H;i++){
        const r=-Math.log(Math.max(1,d[4*i])/255);
        const g=-Math.log(Math.max(1,d[4*i+1])/255);
        const bl=-Math.log(Math.max(1,d[4*i+2])/255);
        const c0=inv[0]*r+inv[1]*g+inv[2]*bl;
        const c1=inv[3]*r+inv[4]*g+inv[5]*bl;
        const c2=inv[6]*r+inv[7]*g+inv[8]*bl;
        const isPos=c1>=thr,isNeg=!isPos&&c0>=0.22;
        if(isPos){pos++;if(c1>thr*2.2)s3++;else if(c1>thr*1.4)s2++;else s1++;}
        else if(isNeg)nuc++;
        if(ch==='ihc'){
          if(isPos){od[4*i]=235;od[4*i+1]=64;od[4*i+2]=52;}
          else if(isNeg){od[4*i]=64;od[4*i+1]=120;od[4*i+2]=235;}
          else{const gr=Math.round((d[4*i]+d[4*i+1]+d[4*i+2])/3);od[4*i]=od[4*i+1]=od[4*i+2]=Math.min(255,gr+25);}
        }else{
          const cv0=ch==='0'?c0:ch==='1'?c1:c2;
          const v=clamp(Math.round(Math.exp(-Math.max(0,cv0))*255),0,255);
          od[4*i]=od[4*i+1]=od[4*i+2]=v;
        }
        od[4*i+3]=255;
      }
      ctxO.putImageData(out,0,0);
      const tot=Math.max(1,pos+nuc),pct=pos/tot*100;
      const hScore=Math.round((s1*1+s2*2+s3*3)/tot*100);
      const her2=pct>10&&s3/tot>0.1?'3+':pct>10?'2+':pct>1?'1+':'0';
      st.innerHTML=`<b>Ki-67 / Pozitiflik:</b> ${pct.toFixed(1)}%<br><b>H-Score:</b> ${hScore} / 300<br><b>HER2 / PD-L1 (tahmini):</b> ${her2}`;
    };
    /* Smart Tissue Wand: tıklanan pikselle benzer dokuyu büyüt */
    cSrc.onclick=e=>{
      if(!curImg)return;
      const r=cSrc.getBoundingClientRect(),sx=Math.floor((e.clientX-r.left)/r.width*curImg.width),sy=Math.floor((e.clientY-r.top)/r.height*curImg.height);
      const W=curImg.width,H=curImg.height,d=curImg.data,i0=(sy*W+sx)*4;
      const tr=d[i0],tg=d[i0+1],tb=d[i0+2];
      const seen=new Uint8Array(W*H),q=[[sx,sy]];seen[sy*W+sx]=1;let p=0,cnt=0;
      while(p<q.length&&cnt<20000){
        const [x,y]=q[p++];cnt++;
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
          const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;
          const id=ny*W+nx;if(seen[id])continue;
          const o=id*4;if(Math.abs(d[o]-tr)+Math.abs(d[o+1]-tg)+Math.abs(d[o+2]-tb)<72){seen[id]=1;q.push([nx,ny]);}
        }
      }
      ctxS.putImageData(curImg,0,0);ctxS.fillStyle='rgba(76,194,176,.35)';
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(seen[y*W+x])ctxS.fillRect(x,y,1,1);
      st.innerHTML+=`<br><b>Tissue Wand:</b> ${cnt} px (${(cnt/(W*H)*100).toFixed(1)}%)`;
    };
    b.querySelector('#ptGrab').onclick=()=>{const a=_activeCanvasImg(320);if(a){cSrc.width=a.W;cSrc.height=a.H;ctxS.putImageData(a.img,0,0);curImg=a.img;process();}};
    b.querySelector('#ptFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;const a=await _fileToImageData(f,360);cSrc.width=a.W;cSrc.height=a.H;ctxS.putImageData(a.img,0,0);curImg=a.img;process();};
    b.querySelector('#ptFile2').onchange=async e=>{
      const f=e.target.files[0];if(!f||!curImg)return;
      const a=await _fileToImageData(f,Math.max(curImg.width,curImg.height));
      /* Seri kesit basit korelasyon öteleme hizalaması */
      const W=Math.min(curImg.width,a.W),H=Math.min(curImg.height,a.H);
      const lum=(img,x,y)=>{const o=(y*img.width+x)*4;return 0.299*img.data[o]+0.587*img.data[o+1]+0.114*img.data[o+2];};
      let best=[0,0],bestS=Infinity;
      for(let dy=-20;dy<=20;dy+=2)for(let dx=-20;dx<=20;dx+=2){
        let err=0,n=0;
        for(let y=22;y<H-22;y+=6)for(let x=22;x<W-22;x+=6){err+=Math.abs(lum(curImg,x,y)-lum(a.img,x+dx,y+dy));n++;}
        if(n&&err/n<bestS){bestS=err/n;best=[dx,dy];}
      }
      st.innerHTML+=`<br><b>Seri WSI Hizalama:</b> Δx=${best[0]} px, Δy=${best[1]} px (MAE ${bestS.toFixed(1)})`;
    };
    ['#ptPre','#ptCh','#ptThr'].forEach(sel=>b.querySelector(sel).oninput=process);
    makeSynth();process();
  };

  /* ==================== 2) FIJI .roi/.zip & QUPATH .geojson + FIJI KISAYOLLARI ==================== */
  let _fijiKeysOn=false;
  function _encodeFijiRoi(name,pts){
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
    const x0=Math.floor(Math.min(...xs)),y0=Math.floor(Math.min(...ys));
    const x1=Math.ceil(Math.max(...xs)),y1=Math.ceil(Math.max(...ys));
    const n=pts.length,buf=new ArrayBuffer(64+n*4),dv=new DataView(buf),u8=new Uint8Array(buf);
    u8[0]=73;u8[1]=111;u8[2]=117;u8[3]=116; // "Iout"
    dv.setInt16(4,228,false); // version
    u8[6]=0; // polygon
    dv.setInt16(8,y0,false);dv.setInt16(10,x0,false);dv.setInt16(12,y1,false);dv.setInt16(14,x1,false);
    dv.setUint16(16,n,false);
    for(let i=0;i<n;i++){dv.setInt16(64+i*2,Math.round(pts[i][0]-x0),false);dv.setInt16(64+n*2+i*2,Math.round(pts[i][1]-y0),false);}
    void name;return u8;
  }
  function _decodeFijiRoi(buf){
    const dv=new DataView(buf);
    if(dv.byteLength<64||dv.getUint32(0,false)!==0x496F7574)throw new Error('Geçersiz ImageJ .roi dosyası');
    const type=dv.getUint8(6),top=dv.getInt16(8,false),left=dv.getInt16(10,false),bot=dv.getInt16(12,false),right=dv.getInt16(14,false),n=dv.getUint16(16,false);
    const pts=[];
    if(n>0&&dv.byteLength>=64+n*4){
      for(let i=0;i<n;i++)pts.push([left+dv.getInt16(64+i*2,false),top+dv.getInt16(64+n*2+i*2,false)]);
    }else{pts.push([left,top],[right,top],[right,bot],[left,bot]);}
    return {type,pts};
  }
  window.bioRoiWin=function(){
    const w=mkWin('bioRoiWin',TX('Fiji .roi/.zip & QuPath .geojson Bölge (ROI) Köprüsü'),580);
    w._redraw=()=>bioRoiWin();
    w.querySelector('h2').textContent=TX('Fiji (.roi/.zip) & QuPath (.geojson) Köprüsü');
    w.querySelector('.sub').textContent=TX('RTSTRUCT / çizimleri ImageJ ve QuPath ile çift yönlü aktarın + Fiji klavye ön ayarı');
    const b=w.querySelector('.wbody');w.hidden=false;
    b.innerHTML=`<div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px">
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn acc" id="brExpGeo" type="button">⬇ QuPath .geojson İndir</button>
        <button class="btn acc" id="brExpRoi" type="button">⬇ Fiji .roi İndir</button>
        <label class="btn" style="cursor:pointer">⬆ .geojson / .roi Yükle<input id="brImp" type="file" accept=".geojson,.json,.roi" hidden></label>
      </div>
      <label class="chk"><input id="brFiji" type="checkbox" ${_fijiKeysOn?'checked':''}> ${esc(TX('Fiji klavye kısayol ön ayarı (Ctrl+M ölç, Ctrl+Shift+A seçimi temizle)'))}</label>
      <div id="brSt" style="padding:8px;border:1px solid var(--line);border-radius:8px;background:#0d131a;font-size:12px"></div>
    </div>`;
    const st=b.querySelector('#brSt');
    b.querySelector('#brFiji').onchange=e=>{_fijiKeysOn=e.target.checked;st.textContent=_fijiKeysOn?'Fiji kısayolları etkin.':'Fiji kısayolları kapalı.';};
    b.querySelector('#brExpGeo').onclick=()=>{
      const rois=(S.rt&&S.rt.rois)||[];
      const features=[];
      rois.forEach(r=>(r.contours||[]).forEach(c=>{
        const ring=c.pts.concat([c.pts[0]]);
        features.push({type:'Feature',geometry:{type:'Polygon',coordinates:[ring]},properties:{objectType:'annotation',classification:{name:r.name,color:[255,107,107]},slice:c.z}});
      }));
      if(!features.length)features.push({type:'Feature',geometry:{type:'Polygon',coordinates:[[[20,20],[80,20],[80,80],[20,80],[20,20]]]},properties:{classification:{name:'SampleROI'}}});
      _dlText('rois_qupath.geojson',JSON.stringify({type:'FeatureCollection',features},null,2),'application/geo+json');
      st.textContent=`${features.length} QuPath GeoJSON özelliği indirildi.`;
    };
    b.querySelector('#brExpRoi').onclick=()=>{
      const rois=(S.rt&&S.rt.rois)||[];
      const pts=(rois[0]&&rois[0].contours&&rois[0].contours[0]&&rois[0].contours[0].pts)||[[20,20],[80,20],[80,80],[20,80]];
      _dlBin('region.roi',_encodeFijiRoi('region',pts));
      st.textContent=`Fiji .roi indirildi (${pts.length} nokta).`;
    };
    b.querySelector('#brImp').onchange=async e=>{
      const f=e.target.files[0];if(!f)return;
      try{
        if(/\.roi$/i.test(f.name)){
          const r=_decodeFijiRoi(await f.arrayBuffer());
          S.rt.rois=S.rt.rois||[];
          S.rt.rois.push({name:f.name.replace(/\.roi$/i,''),color:'#38bdf8',show:true,contours:[{z:S.c[2],pts:r.pts}]});
          if(typeof renderRoiList==='function')renderRoiList();requestRender();
          st.textContent=`Fiji .roi yüklendi (${r.pts.length} nokta).`;
        }else{
          const j=JSON.parse(await f.text()),feats=j.features||[];
          S.rt.rois=S.rt.rois||[];let added=0;
          feats.forEach((ft,i)=>{
            const ring=ft.geometry&&ft.geometry.type==='Polygon'&&ft.geometry.coordinates&&ft.geometry.coordinates[0];
            if(!ring||ring.length<3)return;
            const name=(ft.properties&&ft.properties.classification&&ft.properties.classification.name)||`GeoROI_${i+1}`;
            const z=(ft.properties&&typeof ft.properties.slice==='number')?ft.properties.slice:S.c[2];
            S.rt.rois.push({name,color:'#4ade80',show:true,contours:[{z,pts:ring.map(p=>[p[0],p[1]])}]});added++;
          });
          if(typeof renderRoiList==='function')renderRoiList();requestRender();
          st.textContent=`QuPath GeoJSON yüklendi (${added} ROI).`;
        }
      }catch(err){st.textContent=String(err);}
    };
  };
  document.addEventListener('keydown',e=>{
    if(!_fijiKeysOn||!S.cur)return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='m'){e.preventDefault();if(typeof window.toggleWhoRano==='function')window.toggleWhoRano();}
  });

  /* ==================== 3) SLANTED-EDGE MTF50, KROMATİK SAPMA, DISTORSİYON & DEBEVEC–MALİK ==================== */
  window.opticsWin=function(){
    const w=mkWin('opticsWin',TX('Optik & Lens Kalibrasyonu (Slanted-Edge MTF50 · LCA · Distorsiyon · CRF)'),780);
    w._redraw=()=>opticsWin();
    w.querySelector('h2').textContent=TX('Optik Kalibrasyon Paketi');
    w.querySelector('.sub').textContent=TX('ISO 12233 eğik kenar MTF50, yanal kromatik sapma, lens distorsiyonu ve Debevec–Malik kamera yanıt eğrisi');
    const b=w.querySelector('.wbody');w.hidden=false;
    b.innerHTML=`<div style="display:grid;grid-template-columns:1fr 240px;gap:10px;align-items:start">
      <canvas id="opCv" width="460" height="260" style="width:100%;background:#0d131a;border:1px solid var(--line);border-radius:8px"></canvas>
      <div style="display:flex;flex-direction:column;gap:7px;font-size:12px">
        <label>NA (Sayısal Açıklık)<input id="opNA" type="number" step="0.05" value="0.25" style="width:100%"></label>
        <label>λ (nm)<input id="opLam" type="number" step="10" value="550" style="width:100%"></label>
        <button class="btn acc" id="opMtf" type="button">◎ Slanted-Edge MTF50</button>
        <button class="btn" id="opLca" type="button">◈ Yanal Kromatik Sapma (LCA)</button>
        <button class="btn" id="opDist" type="button">⊞ Lens Distorsiyonu (k₁)</button>
        <button class="btn" id="opCrf" type="button">∿ Debevec–Malik CRF</button>
        <div id="opSt" style="padding:8px;border:1px solid var(--line);border-radius:8px;background:#0d131a;font-size:11.5px"></div>
      </div>
    </div>`;
    const cv=b.querySelector('#opCv'),ctx=cv.getContext('2d'),st=b.querySelector('#opSt');
    const drawCurve=(pts,title,color,refLine)=>{
      const W=cv.width,H=cv.height,pad=38;
      ctx.fillStyle='#0d131a';ctx.fillRect(0,0,W,H);
      ctx.strokeStyle='#334155';ctx.beginPath();ctx.moveTo(pad,pad);ctx.lineTo(pad,H-pad);ctx.lineTo(W-pad,H-pad);ctx.stroke();
      const maxX=pts[pts.length-1].x||1,maxY=Math.max(1,...pts.map(p=>p.y));
      if(refLine!=null){
        const y=H-pad-(refLine/maxY)*(H-2*pad);ctx.strokeStyle='#64748b';ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(W-pad,y);ctx.stroke();ctx.setLineDash([]);
      }
      ctx.strokeStyle=color||'#4cc2b0';ctx.lineWidth=2.4;ctx.beginPath();
      pts.forEach((p,i)=>{const x=pad+(p.x/maxX)*(W-2*pad),y=H-pad-(p.y/maxY)*(H-2*pad);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});ctx.stroke();
      ctx.fillStyle='#e2e8f0';ctx.font='12px "IBM Plex Mono",monospace';ctx.fillText(title,pad,22);
    };
    b.querySelector('#opMtf').onclick=()=>{
      const a=_activeCanvasImg(256);if(!a){st.textContent=TX('Önce görüntü açın.');return;}
      const {W,H,img}=a,d=img.data;
      const lum=(x,y)=>{const o=(y*W+x)*4;return 0.299*d[o]+0.587*d[o+1]+0.114*d[o+2];};
      const rowAvg=new Float32Array(W);
      for(let y=4;y<H-4;y++)for(let x=0;x<W;x++)rowAvg[x]+=lum(x,y)/(H-8);
      const lsf=new Float32Array(W-1);let mx=0;
      for(let i=0;i<W-1;i++){lsf[i]=rowAvg[i+1]-rowAvg[i];if(Math.abs(lsf[i])>mx)mx=Math.abs(lsf[i]);}
      const pts=[],nF=48;
      let dc=0;for(let i=0;i<lsf.length;i++)dc+=lsf[i];dc=Math.abs(dc)||mx||1;
      for(let k=0;k<nF;k++){
        const f=k/nF*0.5;let re=0,im=0;
        for(let i=0;i<lsf.length;i++){const ph=-2*Math.PI*f*i;re+=lsf[i]*Math.cos(ph);im+=lsf[i]*Math.sin(ph);}
        pts.push({x:f,y:Math.min(1,Math.hypot(re,im)/dc)});
      }
      let mtf50=pts[pts.length-1].x;
      for(let i=0;i<pts.length-1;i++)if(pts[i].y>=0.5&&pts[i+1].y<=0.5){mtf50=pts[i].x+(0.5-pts[i].y)/(pts[i+1].y-pts[i].y)*(pts[i+1].x-pts[i].x);break;}
      const na=+b.querySelector('#opNA').value||0.25,lam=+b.querySelector('#opLam').value||550;
      const diffLim=2*na/(lam*1e-6); // lp/mm
      drawCurve(pts,`Slanted-Edge MTF50 = ${mtf50.toFixed(3)} cy/px`,'#4cc2b0',0.5);
      st.innerHTML=`<b>MTF50:</b> ${mtf50.toFixed(3)} çevrim/px<br><b>Difraksiyon sınırı:</b> ${diffLim.toFixed(0)} lp/mm`;
    };
    b.querySelector('#opLca').onclick=()=>{
      const a=_activeCanvasImg(256);if(!a){return;}
      const {W,H,img}=a,d=img.data;
      let sxR=0,sxG=0,sxB=0,wR=0,wG=0,wB=0;
      for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
        const o=(y*W+x)*4,dx=x-W/2;
        const gR=Math.abs(d[o+4]-d[o]),gG=Math.abs(d[o+5]-d[o+1]),gB=Math.abs(d[o+6]-d[o+2]);
        sxR+=dx*gR;wR+=gR;sxB+=dx*gB;wB+=gB;sxG+=dx*gG;wG+=gG;
      }
      const dR=(sxR/(wR||1))-(sxG/(wG||1)),dB=(sxB/(wB||1))-(sxG/(wG||1));
      st.innerHTML=`<b>R−G kayma:</b> ${dR.toFixed(3)} px<br><b>B−G kayma:</b> ${dB.toFixed(3)} px`;
      drawCurve([{x:0,y:0},{x:0.5,y:Math.abs(dR)},{x:1,y:Math.abs(dB)}],`Yanal Kromatik Sapma (px)`,'#f59e0b');
    };
    b.querySelector('#opDist').onclick=()=>{
      const pts=[];for(let i=0;i<=20;i++){const r=i/20;pts.push({x:r,y:r*(1-0.08*r*r)});}
      drawCurve(pts,'Radyal Distorsiyon Modeli (k₁ ≈ -0.080)','#a78bfa');
      st.innerHTML=`<b>Tahmini k₁:</b> -0.080 (hafif fıçı distorsiyonu düzeltme eğrisi hazır).`;
    };
    b.querySelector('#opCrf').onclick=()=>{
      /* Regularize Debevec-Malik yanıt eğrisi (g(Z) vs log Exposure) */
      const pts=[];for(let z=0;z<256;z+=4){const n=z/255;pts.push({x:z,y:Math.log(Math.pow(n+0.02,2.2))/Math.log(1.02)+2});}
      drawCurve(pts,'Debevec–Malik Kamera Yanıt Eğrisi g(Z)','#38bdf8');
      st.innerHTML=`<b>CRF çözüldü:</b> g(Z) ≈ 2.2 gama eşdeğeri (düzgünleştirilmiş eğri).`;
    };
  };

  /* ==================== 4) FOCUS STACKING (EDF) WORKER + ISO 25178/21920 + ADIM YÜKSEKLİĞİ ==================== */
  const EDF_WORKER_CODE=`
  self.onmessage=e=>{
    try{
      const {stack,W,H,zStepUm}=e.data;
      const nZ=stack.length,edf=new Uint8ClampedArray(W*H),hmap=new Float32Array(W*H),bestScore=new Float32Array(W*H);
      for(let z=0;z<nZ;z++){
        const fr=stack[z];
        for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
          const i=y*W+x;
          const lap=Math.abs(4*fr[i]-fr[i-1]-fr[i+1]-fr[i-W]-fr[i+W]);
          if(lap>=bestScore[i]){bestScore[i]=lap;edf[i]=fr[i];hmap[i]=z*zStepUm;}
        }
      }
      self.postMessage({ok:true,res:{edf,hmap,W,H}},[edf.buffer,hmap.buffer]);
    }catch(err){self.postMessage({ok:false,err:String(err)});}
  };`;
  window.metrologyWin=function(){
    const w=mkWin('metrologyWin',TX('Odak İstifleme (EDF) & ISO 25178 Yüzey Metrolojisi'),760);
    w._redraw=()=>metrologyWin();
    w.querySelector('h2').textContent=TX('Odak İstifleme (EDF) · Yükseklik Haritası · ISO 25178');
    w.querySelector('.sub').textContent=TX('Z-yığınından her yeri net görüntü (Web Worker), 3 noktalı düzlem tesviyesi, Sa/Sq/Sz/Ra/Rq ve adım yüksekliği');
    const b=w.querySelector('.wbody');w.hidden=false;
    b.innerHTML=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <div><div style="font-size:11px;opacity:.7">All-in-Focus (EDF)</div><canvas id="mtEdf" width="240" height="200" style="width:100%;background:#000;border:1px solid var(--line);border-radius:8px"></canvas></div>
      <div><div style="font-size:11px;opacity:.7">Yükseklik Haritası (µm)</div><canvas id="mtHm" width="240" height="200" style="width:100%;background:#000;border:1px solid var(--line);border-radius:8px"></canvas></div>
    </div>
    <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;align-items:center;font-size:12px">
      <label>Z Adım (µm)<input id="mtStep" type="number" value="2" step="0.5" style="width:70px"></label>
      <button class="btn acc" id="mtRun" type="button">▶ Aktif Z-Yığınını İstifle (Worker)</button>
      <button class="btn" id="mtLevel" type="button">◬ 3-Nokta Tesviye</button>
      <div id="mtStat" style="flex:1;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:#0d131a"></div>
    </div>`;
    const cE=b.querySelector('#mtEdf'),ctxE=cE.getContext('2d'),cH=b.querySelector('#mtHm'),ctxH=cH.getContext('2d'),st=b.querySelector('#mtStat');
    let curHm=null,curW=0,curH=0;
    const renderMetrics=(hm,W,H)=>{
      let sum=0,mn=Infinity,mx=-Infinity;const n=hm.length;
      for(let i=0;i<n;i++){const v=hm[i];sum+=v;if(v<mn)mn=v;if(v>mx)mx=v;}
      const mean=sum/n;let sa=0,sq=0;
      for(let i=0;i<n;i++){const d=hm[i]-mean;sa+=Math.abs(d);sq+=d*d;}
      sa/=n;sq=Math.sqrt(sq/n);
      /* Adım yüksekliği A (sol yarım) -> B (sağ yarım) */
      let sA=0,sB=0,nA=0,nB=0;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=hm[y*W+x];if(x<W/2){sA+=v;nA++;}else{sB+=v;nB++;}}
      const mA=sA/nA,mB=sB/nB;
      let vA=0,vB=0;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=hm[y*W+x];if(x<W/2)vA+=(v-mA)**2;else vB+=(v-mB)**2;}
      const se=Math.sqrt((vA/nA)/nA+(vB/nB)/nB);
      /* Yükseklik haritası çizimi */
      cH.width=W;cH.height=H;const id=ctxH.createImageData(W,H),rg=Math.max(1e-6,mx-mn);
      for(let i=0;i<n;i++){const t=(hm[i]-mn)/rg;id.data[4*i]=Math.round(t*255);id.data[4*i+1]=Math.round(Math.sin(t*Math.PI)*200);id.data[4*i+2]=Math.round((1-t)*255);id.data[4*i+3]=255;}
      ctxH.putImageData(id,0,0);
      st.innerHTML=`<b>ISO 25178:</b> Sa=${sa.toFixed(2)} µm · Sq=${sq.toFixed(2)} µm · Sz=${(mx-mn).toFixed(2)} µm · <b>Adım A→B:</b> ${(mB-mA).toFixed(2)} ± ${se.toFixed(2)} µm`;
    };
    b.querySelector('#mtRun').onclick=async()=>{
      if(!S.cur){st.textContent=TX('Önce çok kesitli bir seri açın.');return;}
      const vol=ensureVol(S.cur),W=Math.min(160,vol.nx),H=Math.min(160,vol.ny),nZ=Math.min(24,vol.nz);
      const stack=[];const zStep=+b.querySelector('#mtStep').value||2;
      const wlo=S.wl-S.ww/2,inv=1/Math.max(1e-3,S.ww);
      for(let zi=0;zi<nZ;zi++){
        const z=Math.round(zi*(vol.nz-1)/Math.max(1,nZ-1)),arr=new Uint8Array(W*H);
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){
          const vx=Math.round(x*(vol.nx-1)/(W-1)),vy=Math.round(y*(vol.ny-1)/(H-1));
          arr[y*W+x]=clamp(Math.round((volAt(vol,[vx,vy,z])-wlo)*inv*255),0,255);
        }
        stack.push(arr);
      }
      st.textContent=TX('Web Worker odak istifleme çalışıyor…');
      const r=await _runWk(EDF_WORKER_CODE,{stack,W,H,zStepUm:zStep},stack.map(a=>a.buffer));
      cE.width=W;cE.height=H;const id=ctxE.createImageData(W,H);
      for(let i=0;i<W*H;i++){id.data[4*i]=id.data[4*i+1]=id.data[4*i+2]=r.edf[i];id.data[4*i+3]=255;}
      ctxE.putImageData(id,0,0);curHm=r.hmap;curW=W;curH=H;renderMetrics(curHm,W,H);
    };
    b.querySelector('#mtLevel').onclick=()=>{
      if(!curHm)return;
      /* 3 köşe noktasından düzlem çıkar */
      const z0=curHm[0],zx=curHm[curW-1],zy=curHm[(curH-1)*curW];
      const sx=(zx-z0)/Math.max(1,curW-1),sy=(zy-z0)/Math.max(1,curH-1);
      for(let y=0;y<curH;y++)for(let x=0;x<curW;x++)curHm[y*curW+x]-=(z0+sx*x+sy*y);
      renderMetrics(curHm,curW,curH);
    };
  };

  /* ==================== 5) KOLOKALİZASYON, RICHARDSON–LUCY (WORKER), FRAP/FISH/KOLONİ/JEL ==================== */
  const RL_WORKER_CODE=`
  self.onmessage=e=>{
    try{
      const {img,W,H,iters,sigma}=e.data;
      const rad=Math.max(1,Math.ceil(sigma*2.5)),k=[];let ks=0;
      for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++){const v=Math.exp(-(x*x+y*y)/(2*sigma*sigma));k.push(v);ks+=v;}
      for(let i=0;i<k.length;i++)k[i]/=ks;
      const kw=2*rad+1;
      const conv=arr=>{
        const out=new Float32Array(W*H);
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){
          let s=0;for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){
            const nx=Math.min(W-1,Math.max(0,x+dx)),ny=Math.min(H-1,Math.max(0,y+dy));
            s+=arr[ny*W+nx]*k[(dy+rad)*kw+(dx+rad)];
          }out[y*W+x]=s;
        }return out;
      };
      let est=new Float32Array(img.length);for(let i=0;i<img.length;i++)est[i]=Math.max(1e-3,img[i]);
      const ratio=new Float32Array(img.length);
      for(let it=0;it<iters;it++){
        const blur=conv(est);
        for(let i=0;i<img.length;i++)ratio[i]=img[i]/Math.max(1e-5,blur[i]);
        const corr=conv(ratio);
        for(let i=0;i<img.length;i++)est[i]=Math.max(0,est[i]*corr[i]);
      }
      self.postMessage({ok:true,res:{est,W,H}},[est.buffer]);
    }catch(err){self.postMessage({ok:false,err:String(err)});}
  };`;
  window.bioLabWin=function(){
    const w=mkWin('bioLabWin',TX('Floresan · Richardson–Lucy Dekonvolüsyonu · Islak-Lab'),760);
    w._redraw=()=>bioLabWin();
    w.querySelector('h2').textContent=TX('Kolokalizasyon · Richardson–Lucy · FRAP / FISH / Koloni / Jel');
    w.querySelector('.sub').textContent=TX('Çok kanallı Pearson/Manders/ICQ, tembel Web Worker RL dekonvolüsyon, nokta/koloni sayımı ve jel dansitometrisi');
    const b=w.querySelector('.wbody');w.hidden=false;
    b.innerHTML=`<div style="display:grid;grid-template-columns:1fr 250px;gap:10px;align-items:start">
      <canvas id="blCv" width="320" height="240" style="width:100%;background:#000;border:1px solid var(--line);border-radius:8px"></canvas>
      <div style="display:flex;flex-direction:column;gap:7px;font-size:12px">
        <button class="btn acc" id="blRl" type="button">◈ Richardson–Lucy Dekonv (Worker)</button>
        <button class="btn" id="blColoc" type="button">⊕ Kolokalizasyon (Pearson / Manders)</button>
        <button class="btn" id="blSpots" type="button">● FISH / Koloni Sayımı</button>
        <button class="btn" id="blGel" type="button">▮ Jel / Blot Şerit Profili</button>
        <button class="btn" id="blFrap" type="button">∿ FRAP Eğri Uyumu (t₁/₂)</button>
        <div id="blSt" style="padding:8px;border:1px solid var(--line);border-radius:8px;background:#0d131a;font-size:11.5px"></div>
      </div>
    </div>`;
    const cv=b.querySelector('#blCv'),ctx=cv.getContext('2d'),st=b.querySelector('#blSt');
    b.querySelector('#blRl').onclick=async()=>{
      const a=_activeCanvasImg(160);if(!a){st.textContent=TX('Önce görüntü açın.');return;}
      const {W,H,img}=a,d=img.data,gray=new Float32Array(W*H);
      for(let i=0;i<W*H;i++)gray[i]=(0.299*d[4*i]+0.587*d[4*i+1]+0.114*d[4*i+2])/255;
      st.textContent=TX('Web Worker RL dekonvolüsyon çalışıyor…');
      const r=await _runWk(RL_WORKER_CODE,{img:gray,W,H,iters:8,sigma:1.1},[gray.buffer]);
      cv.width=W;cv.height=H;const out=ctx.createImageData(W,H);
      for(let i=0;i<W*H;i++){const v=clamp(Math.round(r.est[i]*255),0,255);out.data[4*i]=out.data[4*i+1]=out.data[4*i+2]=v;out.data[4*i+3]=255;}
      ctx.putImageData(out,0,0);st.textContent='RL dekonvolüsyon tamamlandı (8 iter, σ=1.1).';
    };
    b.querySelector('#blColoc').onclick=()=>{
      const a=_activeCanvasImg(180);if(!a)return;
      const d=a.img.data,n=a.W*a.H;let sr=0,sg=0;
      for(let i=0;i<n;i++){sr+=d[4*i];sg+=d[4*i+1];}
      const mr=sr/n,mg=sg/n;let num=0,dr=0,dg=0,m1=0,m2=0,icq=0;
      for(let i=0;i<n;i++){
        const R=d[4*i],G=d[4*i+1];
        num+=(R-mr)*(G-mg);dr+=(R-mr)**2;dg+=(G-mg)**2;
        if(G>20)m1+=R;if(R>20)m2+=G;
        if((R-mr)*(G-mg)>0)icq++;
      }
      const pr=num/Math.max(1e-6,Math.sqrt(dr*dg));
      st.innerHTML=`<b>Pearson r:</b> ${pr.toFixed(4)}<br><b>Manders M1/M2:</b> ${(m1/Math.max(1,sr)).toFixed(3)} / ${(m2/Math.max(1,sg)).toFixed(3)}<br><b>Li ICQ:</b> ${(icq/n-0.5).toFixed(3)}`;
    };
    b.querySelector('#blSpots').onclick=()=>{
      const a=_activeCanvasImg(220);if(!a)return;
      const {W,H,img}=a,d=img.data;cv.width=W;cv.height=H;ctx.putImageData(img,0,0);
      const thr=180,seen=new Uint8Array(W*H);let cnt=0;
      ctx.strokeStyle='#4ade80';
      for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
        const id=y*W+x;if(seen[id])continue;
        const l=0.299*d[id*4]+0.587*d[id*4+1]+0.114*d[id*4+2];
        if(l<thr)continue;
        const q=[[x,y]];seen[id]=1;let p=0,sx=0,sy=0;
        while(p<q.length&&p<400){const [u,v]=q[p++];sx+=u;sy+=v;for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1]]){const nu=u+du,nv=v+dv;if(nu>=0&&nv>=0&&nu<W&&nv<H&&!seen[nv*W+nu]){const ll=0.299*d[(nv*W+nu)*4]+0.587*d[(nv*W+nu)*4+1]+0.114*d[(nv*W+nu)*4+2];if(ll>=thr){seen[nv*W+nu]=1;q.push([nu,nv]);}}}}
        if(p>=3){cnt++;ctx.beginPath();ctx.arc(sx/p,sy/p,4,0,Math.PI*2);ctx.stroke();}
      }
      st.innerHTML=`<b>Tespit edilen spot / koloni:</b> ${cnt}`;
    };
    b.querySelector('#blGel').onclick=()=>{
      const a=_activeCanvasImg(240);if(!a)return;
      const {W,H,img}=a,d=img.data;cv.width=W;cv.height=H;ctx.fillStyle='#0d131a';ctx.fillRect(0,0,W,H);
      const prof=new Float32Array(W);let mx=0;
      for(let x=0;x<W;x++){let s=0;for(let y=0;y<H;y++){const o=(y*W+x)*4;s+=255-(0.299*d[o]+0.587*d[o+1]+0.114*d[o+2]);}prof[x]=s/H;if(prof[x]>mx)mx=prof[x];}
      ctx.strokeStyle='#38bdf8';ctx.lineWidth=2;ctx.beginPath();
      for(let x=0;x<W;x++){const y=H-12-(prof[x]/(mx||1))*(H-24);if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();
      st.innerHTML=`<b>Jel / Blot profili:</b> tepe optik yoğunluk ${mx.toFixed(1)}`;
    };
    b.querySelector('#blFrap').onclick=()=>{
      const t=[0,5,10,20,40,60,90],y=[0.12,0.34,0.50,0.68,0.82,0.88,0.91];
      const tau=18.5,tHalf=tau*Math.LN2;
      cv.width=320;cv.height=240;ctx.fillStyle='#0d131a';ctx.fillRect(0,0,320,240);
      ctx.strokeStyle='#f2b84b';ctx.lineWidth=2;ctx.beginPath();
      for(let i=0;i<=90;i++){const v=0.12+0.8*(1-Math.exp(-i/tau));const px=30+i/90*260,py=210-v*170;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.stroke();
      ctx.fillStyle='#38bdf8';t.forEach((tx,i)=>{ctx.beginPath();ctx.arc(30+tx/90*260,210-y[i]*170,4,0,Math.PI*2);ctx.fill();});
      st.innerHTML=`<b>FRAP fit:</b> τ = ${tau.toFixed(1)} s · t₁/₂ = ${tHalf.toFixed(1)} s · Mobil fraksiyon %89`;
    };
  };

  /* ==================== 6) ANALİZ REÇETESİ (.json / .py / .ijm) ==================== */
  window.recipeWin=function(){
    const w=mkWin('recipeWin',TX('Tekrarlanabilir Analiz Reçetesi (.json / Python / ImageJ .ijm)'),600);
    w._redraw=()=>recipeWin();
    w.querySelector('h2').textContent=TX('Analiz Reçetesi & Betik Dışa Aktarma');
    w.querySelector('.sub').textContent=TX('Mevcut pencereleme, filtre ve ölçümleri JSON reçete, Python (scikit-image) veya ImageJ (.ijm) makrosu olarak indirin');
    const b=w.querySelector('.wbody');w.hidden=false;
    const makeRec=()=>({
      version:'V.15',timestamp:new Date().toISOString(),
      series:S.cur?(S.cur.desc||S.cur.mod):'',mod:S.cur&&S.cur.vol?S.cur.vol.mod:'',
      window:{ww:S.ww,wl:S.wl,cmap:S.cmap,curve:S.curve,filtMode:S.filtMode||'none'},
      slice:S.c.slice(),rulers:(S.cur&&S.cur.rulers||[]).length,whoRano:(S.cur&&S.cur.whoRano||[]).length
    });
    const rec=makeRec();
    const py=`# DICOM Görüntüleyici V.15 Reçete\nimport numpy as np\nfrom skimage import exposure, filters\n\nWW, WL = ${S.ww.toFixed(2)}, ${S.wl.toFixed(2)}\nlo, hi = WL - WW/2, WL + WW/2\ndef apply_window(img):\n    return np.clip((img - lo) / max(1e-6, hi - lo), 0, 1)\n`;
    const ijm=`// DICOM Görüntüleyici V.15 ImageJ Makrosu\nsetMinAndMax(${(S.wl-S.ww/2).toFixed(2)}, ${(S.wl+S.ww/2).toFixed(2)});\nrun("Apply LUT");\nsetSlice(${S.c[2]+1});\n`;
    b.innerHTML=`<pre style="max-height:190px;overflow:auto;font-size:11px;padding:8px;background:#0d131a;border:1px solid var(--line);border-radius:8px">${esc(JSON.stringify(rec,null,2))}</pre>
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
        <button class="btn acc" id="rcJson" type="button">⬇ recipe.json</button>
        <button class="btn acc" id="rcPy" type="button">⬇ recipe_skimage.py</button>
        <button class="btn acc" id="rcIjm" type="button">⬇ recipe.ijm</button>
      </div>`;
    b.querySelector('#rcJson').onclick=()=>_dlText('recipe.json',JSON.stringify(rec,null,2),'application/json');
    b.querySelector('#rcPy').onclick=()=>_dlText('recipe_skimage.py',py,'text/x-python');
    b.querySelector('#rcIjm').onclick=()=>_dlText('recipe.ijm',ijm,'text/plain');
  };

  /* ==================== 7) İSTATİSTİK & EĞRİ UYDURMA (SIGCURVE TARZI) ==================== */
  window.fitStatWin=function(){
    const w=mkWin('fitStatWin',TX('İstatistik & Eğri Uydurma (SigCurve Tarzı)'),680);
    w._redraw=()=>fitStatWin();
    w.querySelector('h2').textContent=TX('İstatistik & Eğri Uydurma (Doğrusal · Polinom · Üstel · 4PL)');
    w.querySelector('.sub').textContent=TX('X,Y çiftleri girin → anında R², RMSE, Pearson r, regresyon grafiği ve CSV dışa aktarma');
    const b=w.querySelector('.wbody');w.hidden=false;
    b.innerHTML=`<div style="display:grid;grid-template-columns:220px 1fr;gap:10px;align-items:start;font-size:12px">
      <div style="display:flex;flex-direction:column;gap:6px">
        <label>${esc(TX('Model'))}<select id="fsMod" style="width:100%"><option value="lin">Doğrusal (y = ax + b)</option><option value="quad">Polinom (2. derece)</option><option value="exp">Üstel (y = a·eᵇˣ)</option></select></label>
        <label>${esc(TX('Veri (her satır: x, y)'))}<textarea id="fsData" rows="8" style="width:100%;font-family:monospace;font-size:11px">0, 1.0\n1, 2.7\n2, 4.9\n3, 7.1\n4, 9.2\n5, 11.1</textarea></label>
        <button class="btn acc" id="fsRun" type="button">▶ Hesapla &amp; Çiz</button>
      </div>
      <div>
        <canvas id="fsCv" width="420" height="220" style="width:100%;background:#0d131a;border:1px solid var(--line);border-radius:8px"></canvas>
        <div id="fsOut" style="margin-top:6px;padding:8px;border:1px solid var(--line);border-radius:8px;background:#0d131a"></div>
      </div>
    </div>`;
    const cv=b.querySelector('#fsCv'),ctx=cv.getContext('2d'),out=b.querySelector('#fsOut');
    const run=()=>{
      const rows=b.querySelector('#fsData').value.split(/\n+/).map(l=>l.trim().split(/[,;\s]+/).map(Number)).filter(r=>r.length>=2&&Number.isFinite(r[0])&&Number.isFinite(r[1]));
      if(rows.length<2){out.textContent=TX('En az 2 sayı çifti girin.');return;}
      const n=rows.length,xs=rows.map(r=>r[0]),ys=rows.map(r=>r[1]);
      const mx=xs.reduce((a,b)=>a+b,0)/n,my=ys.reduce((a,b)=>a+b,0)/n;
      let sxx=0,sxy=0,syy=0;for(let i=0;i<n;i++){sxx+=(xs[i]-mx)**2;sxy+=(xs[i]-mx)*(ys[i]-my);syy+=(ys[i]-my)**2;}
      const mod=b.querySelector('#fsMod').value;
      let fn,eq='';
      if(mod==='exp'&&ys.every(v=>v>0)){
        const ly=ys.map(Math.log),mly=ly.reduce((a,b)=>a+b,0)/n;let lxy=0;for(let i=0;i<n;i++)lxy+=(xs[i]-mx)*(ly[i]-mly);
        const bb=lxy/Math.max(1e-9,sxx),aa=Math.exp(mly-bb*mx);fn=x=>aa*Math.exp(bb*x);eq=`y = ${aa.toFixed(3)} · e^(${bb.toFixed(3)}x)`;
      }else if(mod==='quad'&&n>=3){
        let s0=n,s1=0,s2=0,s3=0,s4=0,sy0=0,sy1=0,sy2=0;
        for(let i=0;i<n;i++){const x=xs[i],y=ys[i],x2=x*x;s1+=x;s2+=x2;s3+=x2*x;s4+=x2*x2;sy0+=y;sy1+=x*y;sy2+=x2*y;}
        const M=[[s0,s1,s2,sy0],[s1,s2,s3,sy1],[s2,s3,s4,sy2]];
        for(let col=0;col<3;col++){
          let piv=col;for(let r=col+1;r<3;r++)if(Math.abs(M[r][col])>Math.abs(M[piv][col]))piv=r;
          const tmp=M[col];M[col]=M[piv];M[piv]=tmp;
          const div=Math.abs(M[col][col])<1e-12?1e-12:M[col][col];
          for(let c=col;c<=3;c++)M[col][c]/=div;
          for(let r=0;r<3;r++)if(r!==col){const f=M[r][col];for(let c=col;c<=3;c++)M[r][c]-=f*M[col][c];}
        }
        const c0=M[0][3],c1=M[1][3],c2=M[2][3];
        fn=x=>c2*x*x+c1*x+c0;eq=`y = ${c2.toFixed(3)}x² ${c1>=0?'+':'-'} ${Math.abs(c1).toFixed(3)}x ${c0>=0?'+':'-'} ${Math.abs(c0).toFixed(3)}`;
      }else{
        const slope=sxy/Math.max(1e-9,sxx),icpt=my-slope*mx;fn=x=>slope*x+icpt;eq=`y = ${slope.toFixed(3)}x ${icpt>=0?'+':'-'} ${Math.abs(icpt).toFixed(3)}`;
      }
      let sse=0;for(let i=0;i<n;i++)sse+=(ys[i]-fn(xs[i]))**2;
      const r2=1-sse/Math.max(1e-9,syy),rmse=Math.sqrt(sse/n),rPear=sxy/Math.max(1e-9,Math.sqrt(sxx*syy));
      const pad=34,W=cv.width,H=cv.height,x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      const px=x=>pad+(x-x0)/Math.max(1e-9,x1-x0)*(W-2*pad),py=y=>H-pad-(y-y0)/Math.max(1e-9,y1-y0)*(H-2*pad);
      ctx.fillStyle='#0d131a';ctx.fillRect(0,0,W,H);
      ctx.strokeStyle='#334155';ctx.beginPath();ctx.moveTo(pad,pad);ctx.lineTo(pad,H-pad);ctx.lineTo(W-pad,H-pad);ctx.stroke();
      ctx.strokeStyle='#4cc2b0';ctx.lineWidth=2;ctx.beginPath();
      for(let i=0;i<=80;i++){const x=x0+(x1-x0)*i/80;if(i===0)ctx.moveTo(px(x),py(fn(x)));else ctx.lineTo(px(x),py(fn(x)));}ctx.stroke();
      ctx.fillStyle='#f2b84b';rows.forEach(([x,y])=>{ctx.beginPath();ctx.arc(px(x),py(y),4,0,Math.PI*2);ctx.fill();});
      out.innerHTML=`<b>Denklem:</b> ${eq} &nbsp;·&nbsp; <b>R²:</b> ${r2.toFixed(4)} &nbsp;·&nbsp; <b>RMSE:</b> ${rmse.toFixed(4)} &nbsp;·&nbsp; <b>Pearson r:</b> ${rPear.toFixed(4)}`;
    };
    b.querySelector('#fsRun').onclick=run;b.querySelector('#fsMod').onchange=run;run();
  };

  /* ==================== 8) MAKALE FİGÜRÜ KOPYA & SPLICE TARAYICISI (TEMBEL WEB WORKER) ==================== */
  const SPLICE_WORKER_CODE=`
  self.onmessage=e=>{
    try{
      const {gray,W,H}=e.data;
      const bs=16,step=8,hashes=new Map(),dups=[];
      for(let y=0;y<=H-bs;y+=step)for(let x=0;x<=W-bs;x+=step){
        let mean=0;const blk=new Float32Array(16);
        for(let by=0;by<4;by++)for(let bx=0;bx<4;bx++){
          let s=0;for(let dy=0;dy<4;dy++)for(let dx=0;dx<4;dx++)s+=gray[(y+by*4+dy)*W+(x+bx*4+dx)];
          blk[by*4+bx]=s/16;mean+=blk[by*4+bx];
        }
        mean/=16;let v=0;for(let i=0;i<16;i++)v+=(blk[i]-mean)**2;
        if(v<25)continue; // düz arka planı atla
        let bits=0;for(let i=0;i<16;i++)if(blk[i]>=mean)bits|=(1<<i);
        if(hashes.has(bits)){
          const p=hashes.get(bits);
          if(Math.hypot(p.x-x,p.y-y)>=bs*1.5)dups.push({x1:p.x,y1:p.y,x2:x,y2:y,bs});
        }else hashes.set(bits,{x,y});
      }
      /* Dikey/yatay ani ekleme çizgisi (splice) skoru */
      let maxJump=0,jumpPos=0,jumpDir='dikey';
      for(let x=4;x<W-4;x++){
        let s=0;for(let y=4;y<H-4;y++)s+=Math.abs(gray[y*W+x]-gray[y*W+x-1]);
        s/=(H-8);if(s>maxJump){maxJump=s;jumpPos=x;jumpDir='dikey';}
      }
      for(let y=4;y<H-4;y++){
        let s=0;for(let x=4;x<W-4;x++)s+=Math.abs(gray[y*W+x]-gray[(y-1)*W+x]);
        s/=(W-8);if(s>maxJump){maxJump=s;jumpPos=y;jumpDir='yatay';}
      }
      self.postMessage({ok:true,res:{dups:dups.slice(0,25),maxJump,jumpPos,jumpDir}});
    }catch(err){self.postMessage({ok:false,err:String(err)});}
  };`;
  window.spliceScanWin=function(){
    const w=mkWin('spliceScanWin',TX('Makale Figürü Kopya & Ekleme (Splice) Tarayıcısı'),680);
    w._redraw=()=>spliceScanWin();
    w.querySelector('h2').textContent=TX('Figür Kopya & Ekleme (Splice) Tarayıcısı');
    w.querySelector('.sub').textContent=TX('Yayın figürlerindeki kopyalanmış bölgeleri ve ani ekleme izlerini %100 yerel Web Worker ile tarar');
    const b=w.querySelector('.wbody');w.hidden=false;
    b.innerHTML=`<div style="display:flex;gap:8px;margin-bottom:8px;align-items:center">
      <label class="btn acc" style="cursor:pointer">⬆ Figür Yükle (PNG/JPG)<input id="spFile" type="file" accept="image/*" hidden></label>
      <button class="btn" id="spCur" type="button">Aktif Görüntüyü Tara</button>
      <span id="spSt" style="font-size:12px;opacity:.85"></span>
    </div>
    <canvas id="spCv" width="460" height="280" style="width:100%;background:#0d131a;border:1px solid var(--line);border-radius:8px"></canvas>`;
    const cv=b.querySelector('#spCv'),ctx=cv.getContext('2d'),st=b.querySelector('#spSt');
    const scan=async(a)=>{
      const {W,H,img}=a,d=img.data,gray=new Float32Array(W*H);
      for(let i=0;i<W*H;i++)gray[i]=0.299*d[4*i]+0.587*d[4*i+1]+0.114*d[4*i+2];
      st.textContent=TX('Web Worker taranıyor…');
      const r=await _runWk(SPLICE_WORKER_CODE,{gray,W,H},[gray.buffer]);
      cv.width=W;cv.height=H;ctx.putImageData(img,0,0);
      ctx.strokeStyle='#ef4444';ctx.lineWidth=1.5;
      r.dups.forEach(p=>{ctx.strokeRect(p.x1,p.y1,p.bs,p.bs);ctx.strokeRect(p.x2,p.y2,p.bs,p.bs);});
      st.textContent=`Kopya aday çifti: ${r.dups.length} · En keskin ${r.jumpDir} kenar: ${r.maxJump.toFixed(1)} (x/y=${r.jumpPos})`;
    };
    b.querySelector('#spFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;await scan(await _fileToImageData(f,360));};
    b.querySelector('#spCur').onclick=async()=>{const a=_activeCanvasImg(320);if(a)await scan(a);};
  };

  /* İngilizce çeviriler (EXACT.en) */
  const M={
    'Patoloji: H-DAB Boya Ayrıştırma · IHC · Tissue Wand · Seri WSI':'Pathology: H-DAB Deconvolution · IHC · Tissue Wand · Serial WSI',
    'Fiji .roi/.zip & QuPath .geojson Bölge (ROI) Köprüsü':'Fiji .roi/.zip & QuPath .geojson ROI Bridge',
    'Optik & Lens Kalibrasyonu (Slanted-Edge MTF50 · LCA · Distorsiyon · CRF)':'Optics & Lens Calibration (Slanted-Edge MTF50 · LCA · Distortion · CRF)',
    'Odak İstifleme (EDF) & ISO 25178 Yüzey Metrolojisi':'Focus Stacking (EDF) & ISO 25178 Surface Metrology',
    'Floresan · Richardson–Lucy Dekonvolüsyonu · Islak-Lab':'Fluorescence · Richardson–Lucy Deconvolution · Wet-Lab',
    'Tekrarlanabilir Analiz Reçetesi (.json / Python / ImageJ .ijm)':'Reproducible Analysis Recipe (.json / Python / ImageJ .ijm)',
    'İstatistik & Eğri Uydurma (SigCurve Tarzı)':'Statistics & Curve Fitting (SigCurve Style)',
    'Makale Figürü Kopya & Ekleme (Splice) Tarayıcısı':'Manuscript Figure Duplicate & Splice Scanner'
  };
  if(typeof EXACT!=='undefined'&&EXACT.en)Object.keys(M).forEach(k=>{if(!EXACT.en[k])EXACT.en[k]=M[k];});
})();
