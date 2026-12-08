/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.12: DICOM SEG, SR/PDF Görüntüleyici, 3B Hacim/Yüzey Görselleştirici, DICOM REG/DIR & Genel Amaçlı DICOM Anonimleştirici ===== */

/* ==================== 1) DICOM SEG İÇE AKTARMA & DIŞA AKTARMA ==================== */
function addSegSet(seg){
  if(!seg||!seg.segs||!seg.segs.length)return false;
  if(S.rt.sets.some(x=>x.sop&&x.sop===seg.sop))return false;
  const W=seg.cols,H=seg.rows;
  const traceFrame=(data,ipp,iop,ps)=>{
    const r=[iop[0],iop[1],iop[2]],c=[iop[3],iop[4],iop[5]],sx=ps[1]||ps[0]||1,sy=ps[0]||1;
    const pts=[];
    for(let y=0;y<H;y++){
      for(let x=0;x<W;x++){
        if(!data[y*W+x])continue;
        if(x===0||y===0||x===W-1||y===H-1||!data[y*W+x-1]||!data[y*W+x+1]||!data[(y-1)*W+x]||!data[(y+1)*W+x]){
          pts.push([ipp[0]+x*sx*r[0]+y*sy*c[0],ipp[1]+x*sx*r[1]+y*sy*c[1],ipp[2]+x*sx*r[2]+y*sy*c[2]]);
        }
      }
    }
    if(pts.length<3)return null;
    let cx=0,cy=0,cz=0;pts.forEach(p=>{cx+=p[0];cy+=p[1];cz+=p[2];});cx/=pts.length;cy/=pts.length;cz/=pts.length;
    const step=Math.max(1,Math.floor(pts.length/120));
    const sub=pts.filter((_,i)=>i%step===0);
    sub.sort((a,b)=>Math.atan2((a[1]-cy)*c[1]+(a[0]-cx)*c[0],(a[0]-cx)*r[0]+(a[1]-cy)*r[1])-Math.atan2((b[1]-cy)*c[1]+(b[0]-cx)*c[0],(b[0]-cx)*r[0]+(b[1]-cy)*r[1]));
    return {type:'CLOSED_PLANAR',pts:sub};
  };
  const rois=seg.segs.map((sg,idx)=>{
    const contours=[];
    for(const f of sg.frames){
      const tr=traceFrame(f.data,f.ipp,f.iop,f.ps);
      if(tr)contours.push(tr);
    }
    const col=sg.color||[76,194,176];
    return {no:String(sg.num||idx+1),name:sg.name||('SEG_'+(idx+1)),color:col,css:`rgb(${col[0]},${col[1]},${col[2]})`,show:true,contours};
  }).filter(r=>r.contours.length>0);
  if(!rois.length)return false;
  S.rt.sets.push({sop:seg.sop,label:(seg.desc||'DICOM SEG')+' (SEG)',desc:seg.desc||'DICOM SEG',forUid:seg.forUid||'',rois,user:false});
  return true;
}

function exportDicomSeg(){
  if(!S.cur){setStatus(TX('Önce bir görüntü serisi açın.'),true);return;}
  const vol=ensureVol(S.cur);
  const rois=[];
  (S.rt&&S.rt.sets||[]).forEach(st=>(st.rois||[]).forEach(r=>{if(r.show&&r.contours&&r.contours.length)rois.push(r);}));
  if(!rois.length){setStatus(TX('Dışa aktarılacak açık RT yapısı seçin.'),true);return;}
  const te=new TextEncoder();
  const u16=v=>{const b=new Uint8Array(2);new DataView(b.buffer).setUint16(0,v,true);return b;};
  const u32=v=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,v,true);return b;};
  const cat=arr=>{let L=0;arr.forEach(a=>L+=a.length);const o=new Uint8Array(L);let p=0;arr.forEach(a=>{o.set(a,p);p+=a.length;});return o;};
  const LONG=new Set(['OB','OW','OF','SQ','UT','UN']);
  const el=(tag,vr,bytes)=>{
    const pad=(bytes.length&1)?cat([bytes,new Uint8Array([vr==='UI'?0:32])]):bytes;
    const g=tag>>>16,e=tag&0xFFFF;
    if(LONG.has(vr))return cat([u16(g),u16(e),te.encode(vr),u16(0),u32(pad.length),pad]);
    return cat([u16(g),u16(e),te.encode(vr),u16(pad.length),pad]);
  };
  const sEl=(t,vr,s)=>el(t,vr,te.encode(String(s||'')));
  const sq=(t,items)=>{
    const body=cat(items.map(it=>{const c=cat(it);return cat([u16(0xFFFE),u16(0xE000),u32(c.length),c]);}));
    return el(t,'SQ',body);
  };
  const uid=(sub)=>`1.2.826.0.1.3680043.10.511.${Date.now()}.${sub}.${Math.floor(Math.random()*99999)}`;
  const t0=vol.sliceTags&&vol.sliceTags[0]?vol.sliceTags[0]:null;
  const stE=t0&&t0.get&&t0.get(0x0020000D);
  const sopUid=uid('seg'),serUid=uid('ser'),stUid=(stE&&stE.v&&stE.v[0])?String(stE.v[0]):uid('st');
  const {nx,ny,nz,sx,sy,sz,geom}=vol;
  const segItems=[],pfItems=[],frameChunks=[];
  const perFrameBytes=Math.ceil((nx*ny)/8);
  rois.forEach((roi,ri)=>{
    const mask=rasterizeROI3D(roi,vol);
    const col=roi.color||[76,194,176];
    const r=col[0]/255,g=col[1]/255,b=col[2]/255;
    const L=Math.round((0.2126*r+0.7152*g+0.0722*b)*65535);
    const lab=new Uint8Array(6),dv=new DataView(lab.buffer);
    dv.setUint16(0,L,true);dv.setUint16(2,32768,true);dv.setUint16(4,32768,true);
    const sn=u16(ri+1);
    segItems.push([
      el(0x00620004,'US',sn),
      sEl(0x00620005,'LO',roi.name||'ROI_'+(ri+1)),
      sEl(0x00620008,'CS','AUTOMATIC'),
      el(0x0062000D,'US',lab)
    ]);
    for(let k=0;k<nz;k++){
      const slOff=k*nx*ny;let any=false;
      for(let i=0;i<nx*ny;i++)if(mask[slOff+i]){any=true;break;}
      if(!any)continue;
      const packed=new Uint8Array(perFrameBytes);
      for(let i=0;i<nx*ny;i++)if(mask[slOff+i])packed[i>>3]|=(1<<(i&7));
      frameChunks.push(packed);
      const ipp=[geom.O[0]+k*sz*geom.n[0],geom.O[1]+k*sz*geom.n[1],geom.O[2]+k*sz*geom.n[2]];
      pfItems.push([
        sq(0x00209113,[[sEl(0x00200032,'DS',ipp.map(v=>v.toFixed(4)).join('\\'))]]),
        sq(0x0062000A,[[el(0x0062000B,'US',u16(ri+1))]])
      ]);
    }
  });
  if(!frameChunks.length){setStatus(TX('Seçili yapılarda dolu voksel bulunamadı.'),true);return;}
  const pix=cat(frameChunks);
  const shSeq=sq(0x52009229,[
    [
      sq(0x00209116,[[sEl(0x00200037,'DS',[...geom.r,...geom.c].map(v=>v.toFixed(6)).join('\\'))]]),
      sq(0x00289110,[[sEl(0x00280030,'DS',`${sy.toFixed(4)}\\${sx.toFixed(4)}`),sEl(0x00180050,'DS',sz.toFixed(4))]])
    ]
  ]);
  const ds=cat([
    sEl(0x00080005,'CS','ISO_IR 192'),
    sEl(0x00080016,'UI','1.2.840.10008.5.1.4.1.1.66.4'),
    sEl(0x00080018,'UI',sopUid),
    sEl(0x00080060,'CS','SEG'),
    sEl(0x0008103E,'LO',(S.cur.desc||'DICOM')+' SEG'),
    sEl(0x0020000D,'UI',stUid),
    sEl(0x0020000E,'UI',serUid),
    sEl(0x00200052,'UI',vol.forUid||uid('for')),
    el(0x00280002,'US',u16(1)),
    sEl(0x00280004,'CS','MONOCHROME2'),
    sEl(0x00280008,'IS',String(frameChunks.length)),
    el(0x00280010,'US',u16(ny)),
    el(0x00280011,'US',u16(nx)),
    el(0x00280100,'US',u16(1)),
    el(0x00280101,'US',u16(1)),
    el(0x00280102,'US',u16(0)),
    el(0x00280103,'US',u16(0)),
    sEl(0x00620001,'CS','BINARY'),
    sq(0x00620002,segItems),
    shSeq,
    sq(0x52009230,pfItems),
    el(0x7FE00010,'OB',pix)
  ]);
  const fmiBody=cat([
    el(0x00020001,'OB',new Uint8Array([0,1])),
    sEl(0x00020002,'UI','1.2.840.10008.5.1.4.1.1.66.4'),
    sEl(0x00020003,'UI',sopUid),
    sEl(0x00020010,'UI','1.2.840.10008.1.2.1'),
    sEl(0x00020012,'UI','1.2.826.0.1.3680043.10.511')
  ]);
  const fmi=cat([el(0x00020000,'UL',u32(fmiBody.length)),fmiBody]);
  const pre=new Uint8Array(132);pre[128]=68;pre[129]=73;pre[130]=67;pre[131]=77;
  const blob=new Blob([cat([pre,fmi,ds])],{type:'application/dicom'});
  download(URL.createObjectURL(blob),`DICOM_SEG_${stamp()}.dcm`);
  setStatus(`${TX('DICOM SEG dışa aktarıldı')}: ${rois.length} ${TX('yapı')}, ${frameChunks.length} ${TX('kare')}.`);
}

/* ==================== 2) DICOM SR & ENCAPSULATED PDF GÖRÜNTÜLEYİCİ ==================== */
function srPdfWin(){
  const docs=S.docs||[];
  const w=mkWin('srPdfWin',TX('DICOM SR / PDF Raporları'),880);
  w._redraw=()=>srPdfWin();
  w.querySelector('h2').textContent=TX('DICOM SR / PDF Raporları');
  w.querySelector('.sub').textContent=TX('Yapılandırılmış DICOM Raporları (SR) ve gömülü PDF belgeleri');
  const b=w.querySelector('.wbody');w.hidden=false;
  if(!docs.length){
    b.innerHTML=`<p class="hint" style="margin:12px 0">${esc(TX('Henüz DICOM SR veya Encapsulated PDF dosyası yüklenmedi. Dosya Aç veya Sürükle-Bırak ile yükleyebilirsiniz.'))}</p>`;
    return;
  }
  b.innerHTML=`<div style="display:grid;grid-template-columns:240px 1fr;gap:12px;align-items:start">
    <div id="docList" style="display:flex;flex-direction:column;gap:5px;max-height:480px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px"></div>
    <div id="docView" style="min-height:460px;max-height:540px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:10px;background:var(--bg)"></div>
  </div>`;
  const list=b.querySelector('#docList'),view=b.querySelector('#docView');
  const renderSrNode=(node,depth)=>{
    const pad=depth*14;
    const head=node.nm?`<b style="color:var(--acc)">${esc(node.nm)}</b>`:`<span style="color:var(--mute)">${esc(node.vt||'ITEM')}</span>`;
    const val=node.val?`<span>: ${esc(node.val)}</span>`:'';
    const kids=(node.children||[]).map(ch=>renderSrNode(ch,depth+1)).join('');
    return `<div style="margin-left:${pad}px;padding:3px 0;border-bottom:1px solid rgba(255,255,255,.04);font-size:12.5px">${head}${val}</div>${kids}`;
  };
  const srToTxt=(node,depth=0)=>'  '.repeat(depth)+(node.nm||node.vt||'ITEM')+(node.val?': '+node.val:'')+'\n'+(node.children||[]).map(c=>srToTxt(c,depth+1)).join('');
  const showDoc=idx=>{
    list.querySelectorAll('button').forEach((bt,i)=>bt.classList.toggle('acc',i===idx));
    const d=docs[idx];
    if(d.type==='pdf'){
      const url=URL.createObjectURL(new Blob([d.bytes],{type:'application/pdf'}));
      view.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap">
        <div><b>${esc(d.title)}</b> <span style="color:var(--mute);font-size:12px">${esc(d.patient||'')} · ${esc(d.date||'')}</span></div>
        <button class="btn acc" id="docPdfDl" type="button">${esc(TX('PDF İndir'))}</button>
      </div>
      <iframe src="${url}" style="width:100%;height:440px;border:1px solid var(--line);border-radius:6px;background:#fff"></iframe>`;
      view.querySelector('#docPdfDl').onclick=()=>download(url,(d.title||'dicom_rapor').replace(/[^\w\-]+/g,'_')+'.pdf');
    }else{
      view.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap">
        <div><b>${esc(d.title)}</b> <span style="color:var(--mute);font-size:12px">${esc(d.patient||'')} · ${esc(d.date||'')} · ${esc(d.completion||'')} ${esc(d.verification||'')}</span></div>
        <div style="display:flex;gap:6px"><input id="srQ" type="search" placeholder="${esc(TX('Raporda ara…'))}" style="padding:3px 8px;border-radius:6px;border:1px solid var(--line);background:var(--bg2);color:var(--fg)"><button class="btn" id="srTxtDl" type="button">TXT</button></div>
      </div>
      <div id="srTree">${renderSrNode(d.root,0)}</div>`;
      view.querySelector('#srTxtDl').onclick=()=>download(URL.createObjectURL(new Blob([srToTxt(d.root)],{type:'text/plain;charset=utf-8'})),`DICOM_SR_${stamp()}.txt`);
      view.querySelector('#srQ').oninput=e=>{
        const q=e.target.value.trim().toLowerCase();
        view.querySelectorAll('#srTree > div').forEach(row=>{row.style.display=!q||row.textContent.toLowerCase().includes(q)?'':'none';});
      };
    }
  };
  docs.forEach((d,i)=>{
    const btn=document.createElement('button');btn.type='button';btn.className='btn';btn.style.textAlign='left';
    btn.innerHTML=`<b>${d.type==='pdf'?'📄 PDF':'📋 SR'}</b> · ${esc(d.title)}<br><small style="color:var(--mute)">${esc(d.patient||'—')}</small>`;
    btn.onclick=()=>showDoc(i);list.appendChild(btn);
  });
  showDoc(0);
}

/* ==================== 3) 3B HACİM & YÜZEY GÖRSELLEŞTİRİCİ (RAYCASTING / RTSTRUCT / İZODOZ) ==================== */
function view3dWin(){
  if(!S.cur){setStatus(TX('Önce bir seri açın.'),true);return;}
  const vol=ensureVol(S.cur);
  const w=mkWin('view3dWin',TX('3B Hacim & Yüzey Görselleştirici'),920);
  w._redraw=()=>view3dWin();
  w.querySelector('h2').textContent=TX('3B Hacim & Yüzey Görselleştirici');
  w.querySelector('.sub').textContent=TX('Etkileşimli 3B ışın izleme (MIP/DVR), RTSTRUCT yüzeyleri ve 3B izodoz bulutu');
  const b=w.querySelector('.wbody');w.hidden=false;
  const doses=S.series.map((s,i)=>({s,i})).filter(x=>x.s.mod==='RTDOSE');
  b.innerHTML=`<div style="display:grid;grid-template-columns:1fr 270px;gap:12px;align-items:start">
    <div style="position:relative;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#05080b">
      <canvas id="v3c" width="580" height="480" style="width:100%;height:auto;display:block;cursor:grab"></canvas>
      <div style="position:absolute;left:10px;bottom:8px;font-size:11px;color:#9fb4c7;pointer-events:none">${esc(TX('Sürükle: döndür · Tekerlek: yakınlaştır'))}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px">
      <label>${esc(TX('Görünüm Modu'))}
        <select id="v3Mode" style="width:100%">
          <option value="dvr">${esc(TX('3B Hacim (Işın İzleme DVR)'))}</option>
          <option value="mip">${esc(TX('3B MIP (Maksimum Yoğunluk)'))}</option>
          <option value="roi">${esc(TX('RTSTRUCT 3B Yüzey / Kontur'))}</option>
        </select>
      </label>
      <label>${esc(TX('Ön Ayar'))}
        <select id="v3Pre" style="width:100%">
          <option value="bone">${esc(TX('Kemik (BT > 250 HU)'))}</option>
          <option value="soft">${esc(TX('Yumuşak Doku (BT > -100 HU)'))}</option>
          <option value="lung">${esc(TX('Akciğer / Hava Yolu'))}</option>
          <option value="wwl">${esc(TX('Mevcut Pencereleme (WW/WL)'))}</option>
        </select>
      </label>
      <label>${esc(TX('Alt Eşik'))} <input id="v3Thr" type="range" min="-1000" max="1500" step="10" value="180" style="width:100%"><span id="v3ThrO">180</span></label>
      <label>${esc(TX('Saydamlık'))} <input id="v3Op" type="range" min="0.05" max="1" step="0.05" value="0.35" style="width:100%"></label>
      <label class="chk"><input id="v3ShowRoi" type="checkbox" checked> ${esc(TX('Açık RTSTRUCT yapılarını bindir'))}</label>
      ${doses.length?`<label>${esc(TX('3B İzodoz (RTDOSE)'))} <select id="v3Dose"><option value="-1">${esc(TX('Yok'))}</option>${doses.map(x=>`<option value="${x.i}">${esc(x.s.desc||'RTDOSE')}</option>`).join('')}</select></label>
      <label>${esc(TX('İzodoz Eşiği (%)'))} <input id="v3IsoPct" type="range" min="10" max="100" step="5" value="80" style="width:100%"><span id="v3IsoO">80%</span></label>`:''}
      <div style="display:flex;gap:6px;margin-top:4px">
        <button class="btn" id="v3Reset" type="button" style="flex:1">${esc(TX('Sıfırla'))}</button>
        <button class="btn acc" id="v3Png" type="button" style="flex:1">PNG</button>
      </div>
    </div>
  </div>`;
  const cv=b.querySelector('#v3c'),ctx=cv.getContext('2d');
  let yaw=0.45,pitch=0.35,zoom=1.0,drag=false,lx=0,ly=0;
  const maxDim=112,sc=Math.max(1,Math.ceil(Math.max(vol.nx,vol.ny,vol.nz)/maxDim));
  const dx=Math.max(1,Math.floor(vol.nx/sc)),dy=Math.max(1,Math.floor(vol.ny/sc)),dz=Math.max(1,Math.floor(vol.nz/sc));
  const sub=new Float32Array(dx*dy*dz);
  let vmin=1e9,vmax=-1e9;
  for(let z=0;z<dz;z++)for(let y=0;y<dy;y++)for(let x=0;x<dx;x++){
    const v=vol.data[(z*sc)*vol.nx*vol.ny+(y*sc)*vol.nx+(x*sc)]*vol.slope+vol.icpt;
    sub[(z*dy+y)*dx+x]=v;if(v<vmin)vmin=v;if(v>vmax)vmax=v;
  }
  const physX=vol.nx*vol.sx,physY=vol.ny*vol.sy,physZ=vol.nz*vol.sz,physMax=Math.max(physX,physY,physZ)||1;
  const rx=physX/physMax,ry=physY/physMax,rz=physZ/physMax;

  const draw=(hi)=>{
    const mode=b.querySelector('#v3Mode').value,thr=+b.querySelector('#v3Thr').value,op=+b.querySelector('#v3Op').value;
    const pre=b.querySelector('#v3Pre').value,showRoi=b.querySelector('#v3ShowRoi').checked;
    const W=cv.width,H=cv.height,rw=hi?240:140,rh=Math.round(rw*H/W);
    const cy=Math.cos(yaw),sy_=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const rot=(x,y,z)=>{
      const x1=x*cy-z*sy_,z1=x*sy_+z*cy;
      const y2=y*cp-z1*sp,z2=y*sp+z1*cp;
      return [x1,y2,z2];
    };
    const invRot=(x,y,z)=>{
      const y1=y*cp+z*sp,z1=-y*sp+z*cp;
      return [x*cy+z1*sy_,y1,-x*sy_+z1*cy];
    };
    const off=document.createElement('canvas');off.width=rw;off.height=rh;
    const octx=off.getContext('2d'),img=octx.createImageData(rw,rh),d=img.data;
    if(mode!=='roi'){
      const steps=hi?76:42,stepLen=1.8/steps,win=Math.max(50,S.ww||400),loW=(S.wl||40)-win/2;
      for(let py=0;py<rh;py++){
        const ny_=((py/rh)-0.5)*(1.35/zoom);
        for(let px=0;px<rw;px++){
          const nx_=((px/rw)-0.5)*(1.35*rw/rh/zoom);
          const dir=invRot(0,0,1),orig=invRot(nx_,ny_,-0.9);
          let accR=0,accG=0,accB=0,accA=0,mipV=-1e9;
          for(let s=0;s<steps;s++){
            const t=s*stepLen;
            const wx=(orig[0]+dir[0]*t)/rx+0.5,wy=(orig[1]+dir[1]*t)/ry+0.5,wz=(orig[2]+dir[2]*t)/rz+0.5;
            if(wx<0||wx>=1||wy<0||wy>=1||wz<0||wz>=1)continue;
            const ix=(wx*dx)|0,iy=(wy*dy)|0,iz=(wz*dz)|0;
            const val=sub[(iz*dy+iy)*dx+ix];
            if(mode==='mip'){if(val>mipV)mipV=val;continue;}
            if(pre==='lung'){if(val<-950||val>-400)continue;}
            else if(val<thr)continue;
            const k=pre==='wwl'?Math.max(0,Math.min(1,(val-loW)/win)):Math.max(0,Math.min(1,(val-thr)/Math.max(200,vmax-thr)));
            const a=k*op*0.42;
            let cr=235,cg=228,cb=210;
            if(pre==='soft'){cr=220*k+40;cg=130*k+30;cb=115*k+30;}
            else if(pre==='lung'){cr=110;cg=200;cb=235;}
            else if(isPET(vol.mod)){cr=255;cg=Math.round(220*k);cb=Math.round(80*k);}
            accR+=(1-accA)*cr*a;accG+=(1-accA)*cg*a;accB+=(1-accA)*cb*a;accA+=(1-accA)*a;
            if(accA>0.96)break;
          }
          const idx=(py*rw+px)*4;
          if(mode==='mip'){
            const g=mipV>-1e8?Math.max(0,Math.min(255,((mipV-Math.max(thr,vmin))/Math.max(100,vmax-Math.max(thr,vmin)))*255))|0:0;
            d[idx]=g;d[idx+1]=g;d[idx+2]=g;d[idx+3]=255;
          }else{
            d[idx]=accR|0;d[idx+1]=accG|0;d[idx+2]=accB|0;d[idx+3]=255;
          }
        }
      }
      octx.putImageData(img,0,0);
    }
    ctx.fillStyle='#05080b';ctx.fillRect(0,0,W,H);
    if(mode!=='roi'){ctx.imageSmoothingEnabled=true;ctx.drawImage(off,0,0,W,H);}
    const proj=pt=>{
      const nx_=(pt[0]/physX)-0.5,ny_=(pt[1]/physY)-0.5,nz_=(pt[2]/physZ)-0.5;
      const p=rot(nx_*rx,ny_*ry,nz_*rz);
      const f=Math.min(W,H)*0.68*zoom;
      return [W/2+p[0]*f,H/2+p[1]*f,p[2]];
    };
    /* RTSTRUCT 3B kontur noktaları/çizgileri (roi.show & roi.contours şeması) */
    if(showRoi||mode==='roi'){
      const c0=vol.geom.O;
      (S.rt&&S.rt.sets||[]).forEach(st=>(st.rois||[]).forEach(roi=>{
        if(!roi.show||!roi.contours||!roi.contours.length)return;
        const col=roi.color||[76,194,176];
        ctx.strokeStyle=roi.css||`rgba(${col[0]},${col[1]},${col[2]},0.75)`;ctx.lineWidth=1.2;
        roi.contours.forEach(ct=>{
          const poly=ct.pts;
          if(!poly||poly.length<3)return;
          ctx.beginPath();
          const stp=Math.max(1,Math.floor(poly.length/40));
          for(let i=0;i<poly.length;i+=stp){
            const P=poly[i],dx_=P[0]-c0[0],dy_=P[1]-c0[1],dz_=P[2]-c0[2];
            const u=dx_*vol.geom.r[0]+dy_*vol.geom.r[1]+dz_*vol.geom.r[2];
            const v=dx_*vol.geom.c[0]+dy_*vol.geom.c[1]+dz_*vol.geom.c[2];
            const w_=dx_*vol.geom.n[0]+dy_*vol.geom.n[1]+dz_*vol.geom.n[2];
            const q=proj([u,v,w_]);
            if(i===0)ctx.moveTo(q[0],q[1]);else ctx.lineTo(q[0],q[1]);
          }
          if(ct.type!=='OPEN_PLANAR')ctx.closePath();
          ctx.stroke();
        });
      }));
    }
    /* 3B İzodoz nokta bulutu */
    const dSel=b.querySelector('#v3Dose');
    if(dSel&&+dSel.value>=0){
      const ds=S.series[+dSel.value],dv=ds?ensureVol(ds):null;
      if(dv){
        const isoPct=(+b.querySelector('#v3IsoPct').value)/100,thrD=(dv.hmax||1)*isoPct;
        const stpD=Math.max(1,Math.ceil(Math.max(dv.nx,dv.ny,dv.nz)/36));
        const dP=v2p(dv),c0=vol.geom.O;
        ctx.fillStyle='rgba(255,95,70,0.48)';
        for(let z=0;z<dv.nz;z+=stpD)for(let y=0;y<dv.ny;y+=stpD)for(let x=0;x<dv.nx;x+=stpD){
          const val=dv.data[(z*dv.ny+y)*dv.nx+x]*dv.slope+dv.icpt;
          if(val<thrD)continue;
          const P=dP(x,y,z),dx_=P[0]-c0[0],dy_=P[1]-c0[1],dz_=P[2]-c0[2];
          const u=dx_*vol.geom.r[0]+dy_*vol.geom.r[1]+dz_*vol.geom.r[2];
          const v=dx_*vol.geom.c[0]+dy_*vol.geom.c[1]+dz_*vol.geom.c[2];
          const w_=dx_*vol.geom.n[0]+dy_*vol.geom.n[1]+dz_*vol.geom.n[2];
          const q=proj([u,v,w_]);
          ctx.fillRect(q[0]-1.5,q[1]-1.5,3,3);
        }
      }
    }
  };
  let raf=0;const sched=(hi)=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>draw(hi));};
  cv.onmousedown=e=>{drag=true;lx=e.clientX;ly=e.clientY;cv.style.cursor='grabbing';};
  const onMove=e=>{if(!drag)return;yaw+=(e.clientX-lx)*0.012;pitch+=(e.clientY-ly)*0.012;lx=e.clientX;ly=e.clientY;sched(false);};
  const onUp=()=>{if(drag){drag=false;cv.style.cursor='grab';sched(true);}};
  window.addEventListener('mousemove',onMove);
  window.addEventListener('mouseup',onUp);
  w._onclose=()=>{window.removeEventListener('mousemove',onMove);window.removeEventListener('mouseup',onUp);};
  cv.onwheel=e=>{e.preventDefault();zoom=Math.max(0.4,Math.min(3.0,zoom*(e.deltaY>0?0.9:1.1)));sched(true);};
  b.querySelector('#v3Pre').onchange=e=>{
    const v=e.target.value,t=b.querySelector('#v3Thr');
    if(v==='bone')t.value=250;else if(v==='soft')t.value=-100;else if(v==='lung')t.value=-750;
    b.querySelector('#v3ThrO').textContent=t.value;sched(true);
  };
  ['v3Mode','v3Thr','v3Op','v3ShowRoi','v3Dose','v3IsoPct'].forEach(id=>{
    const el=b.querySelector('#'+id);if(!el)return;
    el.oninput=()=>{
      if(id==='v3Thr')b.querySelector('#v3ThrO').textContent=el.value;
      if(id==='v3IsoPct')b.querySelector('#v3IsoO').textContent=el.value+'%';
      sched(true);
    };
  });
  b.querySelector('#v3Reset').onclick=()=>{yaw=0.45;pitch=0.35;zoom=1;sched(true);};
  b.querySelector('#v3Png').onclick=()=>download(cv.toDataURL('image/png'),`3D_gorunum_${stamp()}.png`);
  draw(true);
}

/* ==================== 4) DICOM REG & DEFORMABLE HİZALAMA (DIR) ==================== */
function dirRegWin(){
  const regs=S.regs||[];
  const w=mkWin('dirRegWin',TX('DICOM REG / Deformable Hizalama'),820);
  w._redraw=()=>dirRegWin();
  w.querySelector('h2').textContent=TX('DICOM REG / Deformable Hizalama');
  w.querySelector('.sub').textContent=TX('DICOM Spatial Registration (REG), Deformable Vector Field (DVF) ve deformable doz/görüntü aktarımı');
  const b=w.querySelector('.wbody');w.hidden=false;
  const anatOpts=S.series.map((s,i)=>({s,i})).filter(x=>x.s.mod!=='RTDOSE');
  const doseOpts=S.series.map((s,i)=>({s,i})).filter(x=>x.s.mod==='RTDOSE');
  b.innerHTML=`<div style="display:flex;flex-direction:column;gap:10px;font-size:12.5px">
    <div style="border:1px solid var(--line);border-radius:8px;padding:8px">
      <b>${esc(TX('1) Yüklü DICOM REG / DVF Nesneleri'))} (${regs.length})</b>
      <div id="regList" style="margin-top:6px;display:flex;flex-direction:column;gap:6px">${regs.length?'':`<span class="hint">${esc(TX('Henüz DICOM REG dosyası yüklenmedi. Aşağıdan otomatik blok-eşlemeli Deformable (DIR) hesaplayabilirsiniz.'))}</span>`}</div>
    </div>
    <div style="border:1px solid var(--line);border-radius:8px;padding:8px;display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:end">
      <div style="grid-column:1/-1"><b>${esc(TX('2) Hızlı 3B Deformable Hizalama (Blok-Eşleme DIR) & Deformable Doz Aktarımı'))}</b></div>
      <label>${esc(TX('Referans Seri (Sabit)'))} <select id="dirRef" style="width:100%">${anatOpts.map((x,k)=>`<option value="${x.i}"${k===0?' selected':''}>${esc(shortName(x.s))}</option>`).join('')}</select></label>
      <label>${esc(TX('Hareketli Seri (Deforme Edilecek)'))} <select id="dirMov" style="width:100%">${anatOpts.map((x,k)=>`<option value="${x.i}"${k===Math.min(1,anatOpts.length-1)?' selected':''}>${esc(shortName(x.s))}</option>`).join('')}</select></label>
      <label>${esc(TX('Aktarılacak RTDOSE (İsteğe bağlı)'))} <select id="dirDose" style="width:100%"><option value="-1">${esc(TX('Yok (yalnız görüntü)'))}</option>${doseOpts.map(x=>`<option value="${x.i}">${esc(shortName(x.s))}</option>`).join('')}</select></label>
      <button class="btn acc" id="dirRun" type="button">${esc(TX('DIR Hesapla & Yeni Seri Oluştur'))}</button>
    </div>
    <div id="dirMsg" style="color:var(--mute)"></div>
  </div>`;
  const rl=b.querySelector('#regList');
  regs.forEach(rg=>{
    const nonId=rg.rigids.filter(r=>!r.isIdentity);
    const pick=nonId[0]||rg.rigids[0];
    const txInfo=pick?`Δ=(${pick.mat[3].toFixed(1)}, ${pick.mat[7].toFixed(1)}, ${pick.mat[11].toFixed(1)}) mm`:'';
    const row=document.createElement('div');row.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:8px;border:1px solid var(--line);border-radius:6px;padding:6px 8px';
    row.innerHTML=`<div><b>${esc(rg.desc)}</b> · ${rg.rigids.length} ${esc(TX('matris'))}${txInfo?' · '+esc(txInfo):''} · ${rg.deforms.length} DVF</div>`;
    if(pick){
      const bt=document.createElement('button');bt.type='button';bt.className='btn';bt.textContent=TX('Rijit Matrisi Uygula');
      bt.onclick=()=>{
        if(!S.regT||Array.isArray(S.regT))S.regT={};
        const M=pick.mat.slice(0,16);
        /* DICOM REG: P_ref(rg.forUid) = M * P_mov(pick.forUid) -> S.regT[movFor|refFor].M = M */
        if(pick.forUid&&rg.forUid&&pick.forUid!==rg.forUid){
          S.regT[`${pick.forUid}|${rg.forUid}`]={p:[M[3],M[7],M[11],0,0,0],c:[0,0,0],M};
        }
        if(S.cur&&S.ov&&S.ov.series){
          const fA=forOf(S.cur),fB=forOf(S.ov.series);
          if(fA&&fB&&fA!==fB&&!regGet(fA,fB)){
            const inv=m4inv(M);
            S.regT[`${fA}|${fB}`]={p:[inv[3],inv[7],inv[11],0,0,0],c:[0,0,0],M:inv};
          }
        }
        requestRender();b.querySelector('#dirMsg').textContent=`${TX('DICOM REG rijit matrisi uygulandı')} (${txInfo}).`;
      };
      row.appendChild(bt);
    }
    rl.appendChild(row);
  });
  b.querySelector('#dirRun').onclick=async()=>{
    const rSi=+b.querySelector('#dirRef').value,mSi=+b.querySelector('#dirMov').value,dSi=+b.querySelector('#dirDose').value;
    if(rSi===mSi||!S.series[rSi]||!S.series[mSi]){b.querySelector('#dirMsg').textContent=TX('İki farklı seri seçin.');return;}
    const refV=ensureVol(S.series[rSi]),movV=ensureVol(S.series[mSi]);
    b.querySelector('#dirMsg').textContent=TX('3B Deformable vektör alanı hesaplanıyor…');await tick();
    const refP=v2p(refV);
    const RM=typeof regGet==='function'?regGet(refV.forUid,movV.forUid):null;
    const A_mov=p2vAffine(movV,RM);
    const p2vMov=P=>[
      A_mov[0][0]*P[0]+A_mov[0][1]*P[1]+A_mov[0][2]*P[2]+A_mov[0][3],
      A_mov[1][0]*P[0]+A_mov[1][1]*P[1]+A_mov[1][2]*P[2]+A_mov[1][3],
      A_mov[2][0]*P[0]+A_mov[2][1]*P[1]+A_mov[2][2]*P[2]+A_mov[2][3]
    ];
    const gx=8,gy=8,gz=Math.min(8,Math.max(3,Math.floor(refV.nz/4)));
    const dvx=new Float32Array(gx*gy*gz),dvy=new Float32Array(gx*gy*gz),dvz=new Float32Array(gx*gy*gz);
    for(let kz=0;kz<gz;kz++)for(let ky=0;ky<gy;ky++)for(let kx=0;kx<gx;kx++){
      const rx_=Math.floor((kx+0.5)*refV.nx/gx),ry_=Math.floor((ky+0.5)*refV.ny/gy),rz_=Math.floor((kz+0.5)*refV.nz/gz);
      const P=refP(rx_,ry_,rz_),mv0=p2vMov(P);
      let bestS=1e18,bx=0,by=0,bz=0;
      for(let dz_=-2;dz_<=2;dz_+=2)for(let dy_=-3;dy_<=3;dy_+=3)for(let dx_=-3;dx_<=3;dx_+=3){
        let ssd=0,cnt=0;
        for(let oz=-1;oz<=1;oz++)for(let oy=-2;oy<=2;oy+=2)for(let ox=-2;ox<=2;ox+=2){
          const x1=rx_+ox,y1=ry_+oy,z1=rz_+oz;
          const x2=Math.round(mv0[0])+dx_+ox,y2=Math.round(mv0[1])+dy_+oy,z2=Math.round(mv0[2])+dz_+oz;
          if(x1<0||x1>=refV.nx||y1<0||y1>=refV.ny||z1<0||z1>=refV.nz||x2<0||x2>=movV.nx||y2<0||y2>=movV.ny||z2<0||z2>=movV.nz)continue;
          const a=refV.data[(z1*refV.ny+y1)*refV.nx+x1]*refV.slope+refV.icpt;
          const b_=movV.data[(z2*movV.ny+y2)*movV.nx+x2]*movV.slope+movV.icpt;
          const d=a-b_;ssd+=d*d;cnt++;
        }
        if(cnt>4&&ssd/cnt<bestS){bestS=ssd/cnt;bx=dx_*movV.sx;by=dy_*movV.sy;bz=dz_*movV.sz;}
      }
      const gi=(kz*gy+ky)*gx+kx;dvx[gi]=bx;dvy[gi]=by;dvz[gi]=bz;
    }
    const trilinearVec=(fx,fy,fz)=>{
      const x0=Math.max(0,Math.min(gx-2,Math.floor(fx))),y0=Math.max(0,Math.min(gy-2,Math.floor(fy))),z0=Math.max(0,Math.min(gz-2,Math.floor(fz)));
      const tx=Math.max(0,Math.min(1,fx-x0)),ty=Math.max(0,Math.min(1,fy-y0)),tz=Math.max(0,Math.min(1,fz-z0));
      const samp=(arr)=>{
        const c00=arr[(z0*gy+y0)*gx+x0]*(1-tx)+arr[(z0*gy+y0)*gx+x0+1]*tx;
        const c10=arr[(z0*gy+y0+1)*gx+x0]*(1-tx)+arr[(z0*gy+y0+1)*gx+x0+1]*tx;
        const c01=arr[((z0+1)*gy+y0)*gx+x0]*(1-tx)+arr[((z0+1)*gy+y0)*gx+x0+1]*tx;
        const c11=arr[((z0+1)*gy+y0+1)*gx+x0]*(1-tx)+arr[((z0+1)*gy+y0+1)*gx+x0+1]*tx;
        return (c00*(1-ty)+c10*ty)*(1-tz)+(c01*(1-ty)+c11*ty)*tz;
      };
      return [samp(dvx),samp(dvy),samp(dvz)];
    };
    const tgtS=dSi>=0?S.series[dSi]:S.series[mSi];
    const tgtV=ensureVol(tgtS);
    const RM_t=typeof regGet==='function'?regGet(refV.forUid,tgtV.forUid):null;
    const A_tgt=p2vAffine(tgtV,RM_t);
    const isDose=tgtS.mod==='RTDOSE';
    const N=refV.nx*refV.ny*refV.nz;
    const out=isDose?new Float32Array(N):new Int16Array(N);
    let mn=1e9,mx=-1e9;
    for(let z=0;z<refV.nz;z++)for(let y=0;y<refV.ny;y++)for(let x=0;x<refV.nx;x++){
      const disp=trilinearVec((x/Math.max(1,refV.nx-1))*(gx-1),(y/Math.max(1,refV.ny-1))*(gy-1),(z/Math.max(1,refV.nz-1))*(gz-1));
      const P=refP(x,y,z),Px=P[0]+disp[0],Py=P[1]+disp[1],Pz=P[2]+disp[2];
      const vx=A_tgt[0][0]*Px+A_tgt[0][1]*Py+A_tgt[0][2]*Pz+A_tgt[0][3];
      const vy=A_tgt[1][0]*Px+A_tgt[1][1]*Py+A_tgt[1][2]*Pz+A_tgt[1][3];
      const vz=A_tgt[2][0]*Px+A_tgt[2][1]*Py+A_tgt[2][2]*Pz+A_tgt[2][3];
      const sv=sampleVol(tgtV,vx,vy,vz);
      const val=sv===sv?(sv*tgtV.slope+tgtV.icpt):(isDose?0:(tgtV.hmin||0));
      const wv=isDose?Math.max(0,val):Math.max(-32768,Math.min(32767,Math.round(val)));
      const idx=(z*refV.ny+y)*refV.nx+x;
      out[idx]=wv;
      if(wv<mn)mn=wv;if(wv>mx)mx=wv;
    }
    if(mn>mx){mn=0;mx=1;}
    let hist=null;
    if(!isDose){
      const span=Math.max(1,Math.round(mx-mn)+1);
      hist=new Uint32Array(span);
      for(let i=0;i<N;i++)hist[Math.max(0,Math.min(span-1,out[i]-Math.round(mn)))]++;
    }
    const newVol=Object.assign({},refV,{
      id:typeof volCounter!=='undefined'?(++volCounter):Date.now(),
      data:out,slope:1,icpt:0,min:mn,max:mx,hmin:mn,hmax:mx,hist,lut:null,lutKey:'',
      mod:tgtS.mod,desc:(tgtS.desc||'DIR')+' (DIR)'
    });
    const ns={key:'dir_'+Date.now(),name:`${tgtS.mod} · ${newVol.desc} · ${refV.nz} kesit · ${refV.nx}×${refV.ny}`,desc:newVol.desc,snum:999,sub:0,n:refV.nz,entries:null,vol:newVol,markers:[],mod:tgtS.mod,color:false,forUid:refV.forUid,derived:true};
    S.series.push(ns);refreshSeriesList();
    if(isDose)renderRT();else setSeries(ns);
    b.querySelector('#dirMsg').textContent=TX('Deformable seri oluşturuldu ve listeye eklendi.');
  };
}

/* ==================== 5) GENEL AMAÇLI DICOM ANONİMLEŞTİRİCİ ==================== */
function buildAnonRTDose(s,vol,metaInfo){
  const te=new TextEncoder();
  const u16=v=>{const b=new Uint8Array(2);new DataView(b.buffer).setUint16(0,v,true);return b;};
  const u32=v=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,v,true);return b;};
  const cat=arr=>{let L=0;arr.forEach(a=>L+=a.length);const o=new Uint8Array(L);let p=0;arr.forEach(a=>{o.set(a,p);p+=a.length;});return o;};
  const LONG=new Set(['OB','OW','OF','SQ','UT','UN']);
  const el=(tag,vr,bytes)=>{
    const pad=(bytes.length&1)?cat([bytes,new Uint8Array([vr==='UI'?0:32])]):bytes;
    const g=tag>>>16,e=tag&0xFFFF;
    if(LONG.has(vr))return cat([u16(g),u16(e),te.encode(vr),u16(0),u32(pad.length),pad]);
    return cat([u16(g),u16(e),te.encode(vr),u16(pad.length),pad]);
  };
  const sEl=(t,vr,str)=>el(t,vr,te.encode(String(str||'')));
  const sopUid=uidNew(),serUid=uidNew();
  const {nx,ny,nz,sx,sy,sz,geom}=vol;
  const N=nx*ny*nz;
  let maxD=0;
  for(let i=0;i<N;i++){const v=vol.data[i]*vol.slope+vol.icpt;if(v>maxD)maxD=v;}
  const scale=maxD>0?(maxD/65535):1e-5;
  const px16=new Uint16Array(N);
  for(let i=0;i<N;i++){
    const v=Math.max(0,vol.data[i]*vol.slope+vol.icpt);
    px16[i]=Math.min(65535,Math.round(v/scale));
  }
  const gfov=[];for(let k=0;k<nz;k++)gfov.push((k*sz).toFixed(4));
  const ds=cat([
    sEl(0x00080005,'CS','ISO_IR 192'),
    sEl(0x00080016,'UI','1.2.840.10008.5.1.4.1.1.481.2'),
    sEl(0x00080018,'UI',sopUid),
    sEl(0x00080020,'DA',metaInfo.dateStr||'19000101'),
    sEl(0x00080060,'CS','RTDOSE'),
    sEl(0x00081030,'LO',metaInfo.studyDesc||'ANONYMIZED_STUDY'),
    sEl(0x0008103E,'LO',s.desc||'RTDOSE'),
    sEl(0x00100010,'PN',metaInfo.patName||'ANONYMOUS'),
    sEl(0x00100020,'LO',metaInfo.patId||'ANON'),
    sEl(0x00100030,'DA',''),
    sEl(0x00120062,'CS','YES'),
    sEl(0x0020000D,'UI',metaInfo.studyUid),
    sEl(0x0020000E,'UI',serUid),
    sEl(0x00200032,'DS',geom.O.map(v=>v.toFixed(4)).join('\\')),
    sEl(0x00200037,'DS',[...geom.r,...geom.c].map(v=>v.toFixed(6)).join('\\')),
    sEl(0x00200052,'UI',metaInfo.forUid),
    el(0x00280002,'US',u16(1)),
    sEl(0x00280004,'CS','MONOCHROME2'),
    sEl(0x00280008,'IS',String(nz)),
    el(0x00280009,'AT',cat([u16(0x3004),u16(0x000C)])),
    el(0x00280010,'US',u16(ny)),
    el(0x00280011,'US',u16(nx)),
    sEl(0x00280030,'DS',`${sy.toFixed(4)}\\${sx.toFixed(4)}`),
    el(0x00280100,'US',u16(16)),
    el(0x00280101,'US',u16(16)),
    el(0x00280102,'US',u16(15)),
    el(0x00280103,'US',u16(0)),
    sEl(0x30040002,'CS','GY'),
    sEl(0x30040004,'CS','PHYSICAL'),
    sEl(0x3004000C,'DS',gfov.join('\\')),
    sEl(0x3004000E,'DS',scale.toExponential(6)),
    el(0x7FE00010,'OW',new Uint8Array(px16.buffer))
  ]);
  const fmiB=cat([
    el(0x00020001,'OB',new Uint8Array([0,1])),
    sEl(0x00020002,'UI','1.2.840.10008.5.1.4.1.1.481.2'),
    sEl(0x00020003,'UI',sopUid),
    sEl(0x00020010,'UI','1.2.840.10008.1.2.1'),
    sEl(0x00020012,'UI','1.2.826.0.1.3680043.10.511')
  ]);
  const pre=new Uint8Array(132);pre[128]=68;pre[129]=73;pre[130]=67;pre[131]=77;
  return cat([pre,el(0x00020000,'UL',u32(fmiB.length)),fmiB,ds]);
}

function genAnonWin(){
  const w=mkWin('genAnonWin',TX('Genel Amaçlı DICOM Anonimleştirici'),860);
  w._redraw=()=>genAnonWin();
  w.querySelector('h2').textContent=TX('Genel Amaçlı DICOM Anonimleştirici');
  w.querySelector('.sub').textContent=TX('Tüm modaliteler (BT, MR, PET, RTSTRUCT, RTPLAN, RTDOSE) için UID tutarlıklı PS3.15 anonimleştirme');
  const defPid='ANON_'+Math.random().toString(36).slice(2,8).toUpperCase();
  const b=w.querySelector('.wbody');w.hidden=false;
  const loadedSer=S.series.filter(s=>!s.sample&&!s.derived);
  b.innerHTML=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start;font-size:12.5px">
    <div style="display:flex;flex-direction:column;gap:8px">
      <b>${esc(TX('1) Kaynak Dosyalar / Seriler'))}</b>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn" id="gaPickDir" type="button">${esc(TX('Klasör / Dosya Seç (.dcm)'))}</button>
        <span id="gaSrcInfo" style="color:var(--mute);align-self:center">${loadedSer.length?`${loadedSer.length} ${esc(TX('yüklü seri hazır'))}`:esc(TX('Dosya seçin veya açık serileri kullanın'))}</span>
      </div>
      <div id="gaList" style="max-height:180px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px;display:flex;flex-direction:column;gap:4px">
        ${loadedSer.map((s,i)=>`<label class="chk"><input type="checkbox" class="gaSerChk" value="${i}" checked> ${esc(shortName(s))}</label>`).join('')}
        ${(S.rt&&S.rt.sets||[]).map((st,i)=>`<label class="chk"><input type="checkbox" class="gaRtChk" value="${i}" checked> RTSTRUCT · ${esc(st.label||'Yapılar')}</label>`).join('')}
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:7px">
      <b>${esc(TX('2) Anonimleştirme Kuralları (UID İlişkileri Korunur)'))}</b>
      <label style="display:flex;gap:6px;align-items:center">${esc(TX('Yeni Hasta Adı'))}: <input id="gaName" type="text" value="ANONYMOUS" style="flex:1;padding:4px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--fg)"></label>
      <label style="display:flex;gap:6px;align-items:center">${esc(TX('Yeni Hasta ID'))}: <input id="gaId" type="text" value="${defPid}" style="flex:1;padding:4px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--fg)"></label>
      <label style="display:flex;gap:6px;align-items:center">${esc(TX('Çalışma Açıklaması'))}: <input id="gaDesc" type="text" value="ANONYMIZED_STUDY" style="flex:1;padding:4px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--fg)"></label>
      <label class="chk"><input id="gaShiftDate" type="checkbox" checked> ${esc(TX('Tarihleri sıfırla (19000101)'))}</label>
      <label class="chk"><input id="gaRmInst" type="checkbox" checked> ${esc(TX('Kurum, Doktor ve Operatör etiketlerini sil'))}</label>
      <label class="chk"><input id="gaRmPriv" type="checkbox" checked> ${esc(TX('Özel (Private) etiketleri temizle'))}</label>
      <label class="chk"><input id="gaKeepUid" type="checkbox" checked> ${esc(TX('Study / Series / FOR UID bağlarını tutarlı yeniden eşle'))}</label>
      <div style="display:flex;gap:8px;margin-top:6px">
        <button class="btn acc" id="gaRunZip" type="button" style="flex:1">${esc(TX('Anonim ZIP İndir'))}</button>
        ${typeof window.showDirectoryPicker==='function'?`<button class="btn" id="gaRunDir" type="button">${esc(TX('Klasöre Yaz'))}</button>`:''}
      </div>
      <div id="gaMsg" style="color:var(--mute)"></div>
    </div>
  </div>`;
  let extraRaw=[];
  b.querySelector('#gaPickDir').onclick=()=>{
    const inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.webkitdirectory=true;
    inp.onchange=()=>{
      extraRaw=[...inp.files].filter(f=>!/^\.|DICOMDIR$/i.test(f.name));
      b.querySelector('#gaSrcInfo').textContent=`${extraRaw.length} ${TX('harici dosya seçildi')}`;
    };
    inp.click();
  };
  /* Ham DICOM bayt akışında Explicit/Implicit VR etiketlerini uzunluk-korumalı yerinde anonimleştirir */
  const anonRawBuffer=(buf,opts,uidMap)=>{
    const u8=new Uint8Array(buf.slice(0)),dv=new DataView(u8.buffer),te=new TextEncoder(),td=new TextDecoder('iso-8859-1');
    const has=u8.length>132&&u8[128]===68&&u8[129]===73&&u8[130]===67&&u8[131]===77;
    if(!has&&!(u8.length>16&&dv.getUint16(0,true)===8))return null;
    const mapUid=old=>{
      const k=String(old||'').replace(/[\0 ]+$/,'').trim();
      if(!k||k.length<8)return '';
      if(!uidMap.has(k)){
        /* Orijinal UID uzunluğunu aşmayan deterministik 2.25.<rakamlar> UID üret (dosyalar arası %100 sığma ve tutarlılık garantisi) */
        const tgtLen=Math.max(8,Math.min(64,k.length));
        const need=tgtLen-5;
        let digits=String(opts.seed)+String(uidMap.size+1);
        let h=2166136261>>>0;
        for(let i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}
        while(digits.length<need){h=Math.imul(h^0x9e3779b9,1664525)+1013904223>>>0;digits+=String(h);}
        let body=digits.slice(0,need);
        if(body[0]==='0')body='1'+body.slice(1);
        uidMap.set(k,'2.25.'+body);
      }
      return uidMap.get(k);
    };
    const writeStr=(off,len,val,pad)=>{
      const enc=te.encode(val);
      for(let i=0;i<len;i++)u8[off+i]=i<enc.length?enc[i]:pad;
    };
    let p=has?132:0,ts=has?'1.2.840.10008.1.2.1':'1.2.840.10008.1.2';
    const LONG=new Set(['OB','OW','OF','OD','OL','OV','SQ','UC','UR','UT','UN']);
    const UID_TAGS=new Set([0x0020000D,0x0020000E,0x00080018,0x00200052,0x00081155,0x30060024,0x00020003,0x300C0002]);
    const scan=(start,end,expl,le)=>{
      let q=start;
      while(q+8<=end){
        const g=dv.getUint16(q,le),e=dv.getUint16(q+2,le),tag=((g<<16)|e)>>>0;
        if(g===0xFFFE){
          const itemLen=dv.getUint32(q+4,le);
          if(tag===0xFFFEE000){
            if(itemLen===0xFFFFFFFF){q+=8;continue;}
            scan(q+8,Math.min(end,q+8+itemLen),expl,le);
            q+=8+itemLen;continue;
          }
          q+=8;continue;
        }
        if(tag===0x7FE00010)break;
        let vr='',len=0,hdr=8;
        if(expl||g===2){
          vr=String.fromCharCode(u8[q+4],u8[q+5]);
          if(LONG.has(vr)){if(q+12>end)break;len=dv.getUint32(p===q?q+8:q+8,le);hdr=12;}
          else{len=dv.getUint16(q+6,le);hdr=8;}
        }else{len=dv.getUint32(q+4,le);hdr=8;}
        const valOff=q+hdr;
        if(len===0xFFFFFFFF){q=valOff;continue;}
        if(valOff+len>end)break;
        if(g===2&&e===0x0010)ts=td.decode(u8.subarray(valOff,valOff+len)).replace(/\0+$/,'').trim();
        const isSq=vr==='SQ'||(!expl&&typeof SQ_TAGS!=='undefined'&&SQ_TAGS.has(tag));
        if(isSq){scan(valOff,valOff+len,expl,le);q=valOff+len;continue;}
        if(tag===0x00100010)writeStr(valOff,len,opts.patName,32);
        else if(tag===0x00100020)writeStr(valOff,len,opts.patId,32);
        else if(tag===0x00081030)writeStr(valOff,len,opts.studyDesc,32);
        else if(opts.shiftDate&&(tag===0x00080020||tag===0x00080021||tag===0x00080022||tag===0x00080023||tag===0x00100030))writeStr(valOff,len,'19000101',32);
        else if(opts.rmInst&&(tag===0x00080080||tag===0x00080090||tag===0x00081050||tag===0x00081070||tag===0x00101000||tag===0x00101040||tag===0x00181000||tag===0x00700084))writeStr(valOff,len,'',32);
        else if(opts.rmPriv&&(g&1)===1&&g>8)writeStr(valOff,len,'',vr==='UI'?0:32);
        else if(opts.keepUid&&UID_TAGS.has(tag)){
          const old=td.decode(u8.subarray(valOff,valOff+len));
          const nw=mapUid(old);
          if(nw&&nw.length<=len)writeStr(valOff,len,nw,0);
        }
        q=valOff+len;
      }
    };
    if(has){
      let fmiEnd=132;
      while(fmiEnd+8<=u8.length&&dv.getUint16(fmiEnd,true)===2){
        const vr=String.fromCharCode(u8[fmiEnd+4],u8[fmiEnd+5]);
        const hdr=LONG.has(vr)?12:8,len=LONG.has(vr)?dv.getUint32(fmiEnd+8,true):dv.getUint16(fmiEnd+6,true);
        if(((2<<16)|dv.getUint16(fmiEnd+2,true))===0x00020010)ts=td.decode(u8.subarray(fmiEnd+hdr,fmiEnd+hdr+len)).replace(/\0+$/,'').trim();
        fmiEnd+=hdr+len;
      }
      scan(132,fmiEnd,true,true);
      if(ts!=='1.2.840.10008.1.2.1.99')scan(fmiEnd,u8.length,ts!=='1.2.840.10008.1.2',ts!=='1.2.840.10008.1.2.2');
    }else{
      const expl=u8[4]>=65&&u8[4]<=90&&u8[5]>=65&&u8[5]<=90;
      scan(0,u8.length,expl,true);
    }
    return u8;
  };
  /* Test ve dış kullanım için referans aç */
  w._anonRawBuffer=anonRawBuffer;
  const runExport=async(toDir)=>{
    const opts={
      patName:b.querySelector('#gaName').value||'ANONYMOUS',
      patId:b.querySelector('#gaId').value||defPid,
      studyDesc:b.querySelector('#gaDesc').value||'ANONYMIZED',
      shiftDate:b.querySelector('#gaShiftDate').checked,
      rmInst:b.querySelector('#gaRmInst').checked,
      rmPriv:b.querySelector('#gaRmPriv').checked,
      keepUid:b.querySelector('#gaKeepUid').checked,
      seed:Date.now()%100000000
    };
    const uidMap=new Map(),outFiles=[];
    if(extraRaw.length){
      b.querySelector('#gaMsg').textContent=TX('Harici DICOM dosyaları anonimleştiriliyor…');await tick();
      for(let i=0;i<extraRaw.length;i++){
        const f=extraRaw[i],buf=await f.arrayBuffer();
        const res=anonRawBuffer(buf,opts,uidMap);
        if(res)outFiles.push({name:(f.webkitRelativePath||f.name),data:res});
      }
    }else{
      const selSer=[...b.querySelectorAll('.gaSerChk:checked')].map(x=>loadedSer[+x.value]).filter(Boolean);
      const selRt=[...b.querySelectorAll('.gaRtChk:checked')].map(x=>S.rt.sets[+x.value]).filter(Boolean);
      if(!selSer.length&&!selRt.length){b.querySelector('#gaMsg').textContent=TX('En az bir seri veya yapı seti seçin.');return;}
      const sliceRecsByFor=new Map();
      let sharedStudyUid='';
      for(let si=0;si<selSer.length;si++){
        const s=selSer[si],vol=ensureVol(s),dir=`S${String(si+1).padStart(2,'0')}_${s.mod||'OT'}`;
        const origFor=forOf(s)||('for_'+opts.seed);
        b.querySelector('#gaMsg').textContent=`${TX('Anonimleştiriliyor')}: ${shortName(s)}`;await tick();
        if(s.mod==='RTDOSE'){
          if(opts.keepUid&&!uidMap.has(origFor))uidMap.set(origFor,uidNew());
          const mappedFor=opts.keepUid?uidMap.get(origFor):origFor;
          if(!sharedStudyUid)sharedStudyUid=uidNew();
          const doseBytes=buildAnonRTDose(s,vol,{
            patName:opts.patName,patId:opts.patId,studyDesc:opts.studyDesc,
            dateStr:opts.shiftDate?'19000101':'',
            studyUid:sharedStudyUid,forUid:mappedFor
          });
          outFiles.push({name:`${dir}/RTDOSE_${si+1}.dcm`,data:doseBytes});
          continue;
        }
        const recs=[];
        for(let k=0;k<vol.nz;k++){
          const rec=tpsDicomSlice(s,vol,k,{
            anon:true,anonPid:opts.patId,cleanUids:opts.keepUid,cleanTags:true,seed:String(opts.seed)
          },uidMap);
          if(!sharedStudyUid)sharedStudyUid=rec.studyUid;
          outFiles.push({name:`${dir}/IMG${String(k+1).padStart(4,'0')}.dcm`,data:rec.bytes});
          recs.push(rec);
        }
        if(recs.length&&!sliceRecsByFor.has(origFor))sliceRecsByFor.set(origFor,{recs,nrm:vol.geom.n});
      }
      if(selRt.length&&typeof buildHarmonizedRTStruct==='function'){
        const fallbackEntry=[...sliceRecsByFor.values()][0]||null;
        selRt.forEach((st,ri)=>{
          const match=sliceRecsByFor.get(st.forUid||'')||fallbackEntry;
          if(!match||!match.recs.length)return;
          const r0=match.recs[0];
          const rts=buildHarmonizedRTStruct(st,match.recs,{
            forUid:r0.forUid,studyUid:r0.studyUid,seriesUid:r0.seriesUid,
            nrm:match.nrm,patName:opts.patName,patId:opts.patId
          });
          if(rts)outFiles.push({name:`RTSTRUCT_${ri+1}.dcm`,data:rts});
        });
      }
    }
    if(!outFiles.length){b.querySelector('#gaMsg').textContent=TX('Anonimleştirilecek geçerli DICOM dosyası bulunamadı.');return;}
    w._lastAnonFiles=outFiles;
    if(toDir){
      const dirH=await window.showDirectoryPicker({mode:'readwrite'});
      for(const f of outFiles){
        const parts=f.name.split('/').filter(Boolean);let cur=dirH;
        for(let i=0;i<parts.length-1;i++)cur=await cur.getDirectoryHandle(parts[i],{create:true});
        const fh=await cur.getFileHandle(parts[parts.length-1],{create:true});
        const wr=await fh.createWritable();await wr.write(f.data);await wr.close();
      }
      b.querySelector('#gaMsg').textContent=`${outFiles.length} ${TX('anonim DICOM dosyası klasöre yazıldı.')}`;
    }else{
      const blob=zipStore(outFiles);
      download(URL.createObjectURL(blob),`Anonim_DICOM_${stamp()}.zip`);
      b.querySelector('#gaMsg').textContent=`${outFiles.length} ${TX('anonim DICOM dosyası ZIP olarak indirildi.')}`;
    }
  };
  b.querySelector('#gaRunZip').onclick=()=>runExport(false);
  const rd=b.querySelector('#gaRunDir');if(rd)rd.onclick=()=>runExport(true);
}

/* V.12 İngilizce geri düşüş anahtarları */
(function(){
  if(typeof EXACT==='undefined'||!EXACT.en)return;
  const M={
    'Genel Amaçlı DICOM Anonimleştirici':'General-Purpose DICOM Anonymizer',
    '3B Hacim & Yüzey Görselleştirici':'3D Volume & Surface Viewer',
    'DICOM REG / Deformable Hizalama':'DICOM REG / Deformable Registration',
    'DICOM SR / PDF Raporları':'DICOM SR / PDF Reports',
    'DICOM SEG indir':'Export DICOM SEG',
    'DICOM SEG dışa aktarıldı':'DICOM SEG exported',
    'DICOM SR / PDF raporu yüklendi.':'DICOM SR / PDF report(s) loaded.',
    'DICOM REG hizalama nesnesi yüklendi.':'DICOM REG registration object(s) loaded.',
    'Yapılandırılmış DICOM Raporları (SR) ve gömülü PDF belgeleri':'Structured DICOM Reports (SR) and encapsulated PDF documents',
    'Etkileşimli 3B ışın izleme (MIP/DVR), RTSTRUCT yüzeyleri ve 3B izodoz bulutu':'Interactive 3D raycasting (MIP/DVR), RTSTRUCT surfaces, and 3D isodose cloud',
    'DICOM Spatial Registration (REG), Deformable Vector Field (DVF) ve deformable doz/görüntü aktarımı':'DICOM Spatial Registration (REG), Deformable Vector Field (DVF), and deformable dose/image warping',
    'Tüm modaliteler (BT, MR, PET, RTSTRUCT, RTPLAN, RTDOSE) için UID tutarlıklı PS3.15 anonimleştirme':'UID-consistent PS3.15 anonymization for all modalities (CT, MR, PET, RTSTRUCT, RTPLAN, RTDOSE)'
  };
  Object.keys(M).forEach(k=>{if(!EXACT.en[k])EXACT.en[k]=M[k];});
})();
