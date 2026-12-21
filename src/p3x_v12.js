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

/* ============================================================================
   V.12.4 — GSPS (Sunum Durumu), Piksel Değer Izgarası, DICOM Etiket Düzenleyici
   ============================================================================ */

/* 1) Piksel Değer Izgarası (Pixel-Value Grid — yüksek yakınlaştırmada her pikselde ham değer) */
S.pixGrid=true;
function togglePixGrid(){
  S.pixGrid=!S.pixGrid;
  setStatus(S.pixGrid?TX('Piksel değer ızgarası açık (yüksek yakınlaştırmada görünür).'):TX('Piksel değer ızgarası kapalı.'));
  requestRender();
}
function drawPixelGrid(v,ctx,vol,g,T,dpr){
  if(!S.pixGrid||!vol||!g||!T)return;
  const pxW=Math.hypot(T.a,T.b),pxH=Math.hypot(T.c,T.d);
  if(Math.min(pxW,pxH)<26*dpr)return;
  const [uA,wA]=T.inv(0,0),[uB,wB]=T.inv(v.cv.width,0),[uC,wC]=T.inv(0,v.cv.height),[uD,wD]=T.inv(v.cv.width,v.cv.height);
  const u0=Math.max(0,Math.floor(Math.min(uA,uB,uC,uD))),u1=Math.min(g.w-1,Math.ceil(Math.max(uA,uB,uC,uD)));
  const w0=Math.max(0,Math.floor(Math.min(wA,wB,wC,wD))),w1=Math.min(g.h-1,Math.ceil(Math.max(wA,wB,wC,wD)));
  if((u1-u0+1)*(w1-w0+1)>1400)return;
  const P=T.P,fs=clamp(Math.floor(Math.min(pxW,pxH)*0.27),8*dpr,14*dpr);
  ctx.save();
  ctx.strokeStyle='rgba(76,194,176,0.28)';ctx.lineWidth=Math.max(1,0.8*dpr);
  ctx.beginPath();
  for(let u=u0;u<=u1+1;u++){const p1=P(u,w0),p2=P(u,w1+1);ctx.moveTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1]);}
  for(let w=w0;w<=w1+1;w++){const p1=P(u0,w),p2=P(u1+1,w);ctx.moveTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1]);}
  ctx.stroke();
  ctx.font=`600 ${fs}px ${getComputedStyle(document.documentElement).getPropertyValue('--mono')||'monospace'}`;
  ctx.textAlign='center';ctx.textBaseline='middle';
  const lo=S.wl-S.ww/2,ww=Math.max(1e-6,S.ww),inv=S.invert!==vol.mono1;
  const isFloat=vol.mod==='PT'||vol.mod==='RTDOSE'||(vol.slope&&Math.abs(vol.slope-Math.round(vol.slope))>1e-4);
  for(let w=w0;w<=w1;w++){
    for(let u=u0;u<=u1;u++){
      const c=fromUV(v.id,u,w,S.c,vol);
      const val=volAt(vol,c);
      let t=(val-lo)/ww;if(t<0)t=0;else if(t>1)t=1;
      if(inv)t=1-t;
      const [cx,cy]=P(u+0.5,w+0.5);
      ctx.fillStyle=t>0.55?'rgba(10,14,18,0.92)':'rgba(240,246,252,0.92)';
      const txt=isFloat?(Math.abs(val)>=100?val.toFixed(0):val.toFixed(1)):String(Math.round(val));
      ctx.fillText(txt,cx,cy);
    }
  }
  ctx.restore();
}

/* 2) GSPS (Grayscale Softcopy Presentation State) Katman Çizimi ve Yönetim Penceresi */
function gspsForCur(vol){
  const list=S.gsps||[];if(!list.length||!vol)return [];
  const tags=vol.sliceTags&&vol.sliceTags[S.c[2]];
  const suid=tags&&tags.get(0x0020000E)&&tags.get(0x0020000E).v?String(tags.get(0x0020000E).v[0]).trim():'';
  const sop=tags&&tags.get(0x00080018)&&tags.get(0x00080018).v?String(tags.get(0x00080018).v[0]).trim():'';
  return list.filter(g=>{
    if(!g.show)return false;
    if(!g.refSeries.length&&!g.refSops.length)return true;
    if(suid&&g.refSeries.includes(suid))return true;
    if(sop&&g.refSops.includes(sop))return true;
    return !suid&&!sop;
  });
}
function drawGSPS(v,ctx,vol,g,T,dpr){
  if(v.id!=='ax'||!S.gsps||!S.gsps.length)return;
  const list=gspsForCur(vol);if(!list.length)return;
  const tags=vol.sliceTags&&vol.sliceTags[S.c[2]];
  const curSop=tags&&tags.get(0x00080018)&&tags.get(0x00080018).v?String(tags.get(0x00080018).v[0]).trim():'';
  const P=T.P;
  const toPt=(pt,units)=>units==='DISPLAY'?P(pt[0]*g.w,pt[1]*g.h):P(pt[0],pt[1]);
  ctx.save();
  ctx.strokeStyle='#ffd447';ctx.fillStyle='rgba(255,212,71,0.16)';ctx.lineWidth=1.8*dpr;
  for(const gs of list){
    for(const an of gs.annots){
      if(an.sops.length&&curSop&&!an.sops.includes(curSop))continue;
      for(const gr of an.graphics){
        const pts=gr.pts.map(p=>toPt(p,gr.units));
        if(!pts.length)continue;
        ctx.beginPath();
        if(gr.type==='POINT'){
          const [x,y]=pts[0];ctx.arc(x,y,4*dpr,0,Math.PI*2);ctx.stroke();
        }else if(gr.type==='CIRCLE'&&pts.length>=2){
          const [cx,cy]=pts[0],r=Math.hypot(pts[1][0]-cx,pts[1][1]-cy);
          ctx.arc(cx,cy,Math.max(1,r),0,Math.PI*2);if(gr.filled)ctx.fill();ctx.stroke();
        }else if(gr.type==='ELLIPSE'&&pts.length>=4){
          const cx=(pts[0][0]+pts[1][0])/2,cy=(pts[0][1]+pts[1][1])/2;
          const rx=Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1])/2;
          const ry=Math.hypot(pts[3][0]-pts[2][0],pts[3][1]-pts[2][1])/2;
          const rot=Math.atan2(pts[1][1]-pts[0][1],pts[1][0]-pts[0][0]);
          ctx.ellipse(cx,cy,Math.max(1,rx),Math.max(1,ry),rot,0,Math.PI*2);if(gr.filled)ctx.fill();ctx.stroke();
        }else{
          pts.forEach(([x,y],i)=>{i?ctx.lineTo(x,y):ctx.moveTo(x,y);});
          if(gr.filled){ctx.closePath();ctx.fill();}
          ctx.stroke();
        }
      }
      for(const tx of an.texts){
        const anc=tx.anchor?toPt(tx.anchor,tx.anchorUnits):null;
        const box=tx.tl?toPt(tx.tl,tx.bbUnits):(anc?[anc[0]+14*dpr,anc[1]-14*dpr]:null);
        if(!box)continue;
        if(anc&&tx.anchorVis){
          ctx.beginPath();ctx.moveTo(box[0],box[1]);ctx.lineTo(anc[0],anc[1]);ctx.stroke();
          ctx.beginPath();ctx.arc(anc[0],anc[1],3*dpr,0,Math.PI*2);ctx.fillStyle='#ffd447';ctx.fill();ctx.fillStyle='rgba(255,212,71,0.16)';
        }
        labelAt(ctx,tx.text,box[0],box[1],'#ffd447',dpr);
      }
    }
  }
  ctx.restore();
}
function applyGSPS(gs){
  if(!gs)return;
  if(gs.ww!=null&&gs.wl!=null){setWL(gs.ww,gs.wl);}
  else if(gs.ww!=null&&gs.wc!=null){setWL(gs.ww,gs.wc);}
  S.invert=!!gs.invert;if($('#inv'))$('#inv').checked=S.invert;
  const v=VIEWS[0];
  if(v&&v.o){
    v.o.rot=((gs.rot||0)/90)&3;
    v.o.fx=!!gs.flipH;v.o.fy=false;
  }
  gs.show=true;
  syncUI();requestRender();
  setStatus(`${TX('GSPS uygulandı')}: ${gs.label}`);
}
function gspsWin(){
  const w=mkWin('gspsWin',TX('GSPS (Sunum Durumu)'),760);
  w._redraw=()=>gspsWin();
  w.querySelector('h2').textContent=TX('GSPS (Sunum Durumu)');
  w.querySelector('.sub').textContent=TX('Grayscale Softcopy Presentation State (PR): W/L, yönelim, grafik çizimler ve metin notları');
  const b=w.querySelector('.wbody');w.hidden=false;
  const list=S.gsps||[];
  if(!list.length){
    b.innerHTML=`<p class="hint">${esc(TX('Yüklü GSPS (PR) sunum durumu dosyası yok. .dcm GSPS dosyalarını klasör veya ZIP ile görüntülerin yanında yükleyin.'))}</p>`;
    return;
  }
  b.innerHTML=list.map((g,i)=>{
    const nG=g.annots.reduce((a,x)=>a+x.graphics.length,0),nT=g.annots.reduce((a,x)=>a+x.texts.length,0);
    return `<div style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:8px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between">
      <div style="min-width:220px;flex:1">
        <b>${esc(g.label)}</b>${g.desc?` · <span style="color:var(--mute)">${esc(g.desc)}</span>`:''}
        <div style="font-size:11.5px;color:var(--mute);margin-top:3px">
          ${g.wc!=null&&g.ww!=null?`W/L: ${g.ww}/${g.wc} · `:''}${g.invert?'INVERSE · ':''}${g.rot?`Rot ${g.rot}° · `:''}${g.flipH?'FlipH · ':''}${nG} grafik · ${nT} metin${g.creator?` · ${esc(g.creator)}`:''}
        </div>
      </div>
      <div class="row" style="align-items:center">
        <label class="chk"><input type="checkbox" data-gs-show="${i}" ${g.show?'checked':''}> ${esc(TX('Katmanı göster'))}</label>
        <button class="btn go" type="button" data-gs-apply="${i}">${esc(TX('Sunumu uygula'))}</button>
      </div>
    </div>`;
  }).join('');
  b.querySelectorAll('input[data-gs-show]').forEach(ch=>ch.onchange=()=>{list[+ch.dataset.gsShow].show=ch.checked;requestRender();});
  b.querySelectorAll('button[data-gs-apply]').forEach(bt=>bt.onclick=()=>applyGSPS(list[+bt.dataset.gsApply]));
}

/* 3) DICOM Etiket Düzenleyici (Tag Editor — tek kesit .dcm veya tüm seri .zip olarak dışa aktarma) */
function buildEditedDicomSlice(vol,k,edits,removed){
  const u16=v=>new Uint8Array([v&255,(v>>8)&255]);
  const u32=v=>new Uint8Array([v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255]);
  const enc=s=>new TextEncoder().encode(String(s||''));
  const cat=parts=>{let tot=0;parts.forEach(p=>tot+=p.length);const o=new Uint8Array(tot);let off=0;parts.forEach(p=>{o.set(p,off);off+=p.length;});return o;};
  const longVR=new Set(['OB','OW','OF','OD','SQ','UC','UN','UR','UT']);
  const mkEl=(tag,vr,valBytes)=>{
    let vb=valBytes;
    if(vb.length&1){const p=new Uint8Array(vb.length+1);p.set(vb);p[vb.length]=(vr==='UI'||vr==='OB'||vr==='OW')?0:32;vb=p;}
    const g=(tag>>>16)&0xFFFF,e=tag&0xFFFF;
    if(longVR.has(vr))return cat([u16(g),u16(e),enc(vr),new Uint8Array([0,0]),u32(vb.length),vb]);
    return cat([u16(g),u16(e),enc(vr),u16(vb.length),vb]);
  };
  const baseTags=new Map(vol.sliceTags&&vol.sliceTags[k]?vol.sliceTags[k]:[]);
  const mod=vol.mod||'OT';
  const sopClass=mod==='CT'?'1.2.840.10008.5.1.4.1.1.2':mod==='MR'?'1.2.840.10008.5.1.4.1.1.4':mod==='PT'?'1.2.840.10008.5.1.4.1.1.128':mod==='RTDOSE'?'1.2.840.10008.5.1.4.1.1.481.2':'1.2.840.10008.5.1.4.1.1.7';
  const sopUid=(baseTags.get(0x00080018)&&baseTags.get(0x00080018).v&&baseTags.get(0x00080018).v[0])||`2.25.${Date.now()}${Math.floor(Math.random()*1e6)}.${k+1}`;
  /* Temel piksel & geometri etiketlerini hazırla */
  const map=new Map();
  baseTags.forEach((o,tag)=>{
    if(tag<0x00080000||tag===0x7FE00010||o.vr==='SQ'||o.v==null)return;
    if(removed&&removed.has(tag))return;
    map.set(tag,{vr:o.vr==='UN'?'LO':o.vr,val:Array.isArray(o.v)?o.v.join('\\'):String(o.v)});
  });
  /* Düzenlenen ve yeni eklenen etiketleri uygula */
  (edits||[]).forEach(ed=>{
    if(ed.tag<0x00080000||ed.tag===0x7FE00010)return;
    if(removed&&removed.has(ed.tag))return;
    map.set(ed.tag,{vr:ed.vr||'LO',val:String(ed.val??'')});
  });
  const setDef=(tag,vr,val)=>{if(!map.has(tag)&&!(removed&&removed.has(tag)))map.set(tag,{vr,val:String(val)});};
  setDef(0x00080005,'CS','ISO_IR 192');
  setDef(0x00080016,'UI',sopClass);
  setDef(0x00080018,'UI',sopUid);
  setDef(0x00080060,'CS',mod);
  setDef(0x00200013,'IS',String(k+1));
  const G=vol.geom;
  if(G&&G.hasPos){
    setDef(0x00200032,'DS',[G.O[0]+G.n[0]*vol.sz*k,G.O[1]+G.n[1]*vol.sz*k,G.O[2]+G.n[2]*vol.sz*k].map(x=>x.toFixed(4)).join('\\'));
    setDef(0x00200037,'DS',[...G.r,...G.c].map(x=>x.toFixed(5)).join('\\'));
  }
  setDef(0x00280030,'DS',`${vol.sy.toFixed(4)}\\${vol.sx.toFixed(4)}`);
  setDef(0x00180050,'DS',vol.sz.toFixed(4));
  /* Piksel verisi (16-bit int/uint, mevcut slope/icpt korunur) */
  const nxy=vol.nx*vol.ny,off=k*nxy*vol.stride;
  const signed=vol.min<0;
  const px=signed?new Int16Array(nxy):new Uint16Array(nxy);
  for(let i=0;i<nxy;i++)px[i]=vol.data[off+i*vol.stride];
  map.set(0x00280002,{vr:'US',val:'1'});
  map.set(0x00280004,{vr:'CS',val:vol.mono1?'MONOCHROME1':'MONOCHROME2'});
  map.set(0x00280010,{vr:'US',val:String(vol.ny)});
  map.set(0x00280011,{vr:'US',val:String(vol.nx)});
  map.set(0x00280100,{vr:'US',val:'16'});
  map.set(0x00280101,{vr:'US',val:'16'});
  map.set(0x00280102,{vr:'US',val:'15'});
  map.set(0x00280103,{vr:'US',val:signed?'1':'0'});
  if(!map.has(0x00281052))map.set(0x00281052,{vr:'DS',val:String(vol.icpt||0)});
  if(!map.has(0x00281053))map.set(0x00281053,{vr:'DS',val:String(vol.slope||1)});
  const sorted=[...map.entries()].sort((a,b)=>a[0]-b[0]);
  const dsParts=[];
  for(const [tag,{vr,val}] of sorted){
    let vb;
    if(vr==='US'){const a=val.split('\\').map(x=>parseInt(x,10)||0);vb=cat(a.map(u16));}
    else if(vr==='SS'){const a=val.split('\\').map(x=>parseInt(x,10)||0);const dv=new DataView(new ArrayBuffer(a.length*2));a.forEach((v,i)=>dv.setInt16(i*2,v,true));vb=new Uint8Array(dv.buffer);}
    else if(vr==='UL'){const a=val.split('\\').map(x=>parseInt(x,10)>>>0);vb=cat(a.map(u32));}
    else if(vr==='SL'){const a=val.split('\\').map(x=>parseInt(x,10)|0);const dv=new DataView(new ArrayBuffer(a.length*4));a.forEach((v,i)=>dv.setInt32(i*4,v,true));vb=new Uint8Array(dv.buffer);}
    else if(vr==='FL'){const a=val.split('\\').map(Number);const dv=new DataView(new ArrayBuffer(a.length*4));a.forEach((v,i)=>dv.setFloat32(i*4,Number.isFinite(v)?v:0,true));vb=new Uint8Array(dv.buffer);}
    else if(vr==='FD'){const a=val.split('\\').map(Number);const dv=new DataView(new ArrayBuffer(a.length*8));a.forEach((v,i)=>dv.setFloat64(i*8,Number.isFinite(v)?v:0,true));vb=new Uint8Array(dv.buffer);}
    else vb=enc(val);
    dsParts.push(mkEl(tag,vr,vb));
  }
  dsParts.push(mkEl(0x7FE00010,'OW',new Uint8Array(px.buffer)));
  const ds=cat(dsParts);
  const outSop=(map.get(0x00080018)&&map.get(0x00080018).val)||sopUid;
  const fmi=cat([
    mkEl(0x00020001,'OB',new Uint8Array([0,1])),
    mkEl(0x00020002,'UI',(map.get(0x00080016)&&map.get(0x00080016).val)||sopClass),
    mkEl(0x00020003,'UI',outSop),
    mkEl(0x00020010,'UI','1.2.840.10008.1.2.1'),
    mkEl(0x00020012,'UI','1.2.826.0.1.3680043.10.511')
  ]);
  const pre=new Uint8Array(132);pre[128]=68;pre[129]=73;pre[130]=67;pre[131]=77;
  return cat([pre,mkEl(0x00020000,'UL',u32(fmi.length)),fmi,ds]);
}
function tagEditWin(){
  const ser=S.mode==='grid'?(S.grid.cells[S.grid.sel]||{}).series:S.cur;
  if(!ser||!ser.vol){setStatus(TX('Etiket düzenlemek için bir seri açık olmalı.'),true);return;}
  const vol=ser.vol,k=S.mode==='grid'?(S.grid.cells[S.grid.sel].k||0):(S.c[2]||0);
  const w=mkWin('tagEditWin',TX('DICOM Etiket Düzenleyici'),860);
  w._redraw=()=>tagEditWin();
  w.querySelector('h2').textContent=TX('DICOM Etiket Düzenleyici');
  w.querySelector('.sub').textContent=`${shortName(ser)} · ${TX('kesit')} ${k+1}/${vol.nz} · ${TX('Orijinal dosyalara dokunulmaz, yeni DICOM olarak indirilir')}`;
  const b=w.querySelector('.wbody');w.hidden=false;
  const _tHex=t=>`(${((t>>>16)&0xFFFF).toString(16).padStart(4,'0').toUpperCase()},${(t&0xFFFF).toString(16).padStart(4,'0').toUpperCase()})`;
  const srcTags=vol.sliceTags&&vol.sliceTags[k]?vol.sliceTags[k]:new Map();
  const rows=[];
  const lockTags=new Set([0x00280002,0x00280010,0x00280011,0x00280100,0x00280101,0x00280102,0x00280103,0x7FE00010]);
  [...srcTags.entries()].sort((a,b)=>a[0]-b[0]).forEach(([tag,o])=>{
    if(tag<0x00080000||o.vr==='SQ'||o.v==null||lockTags.has(tag))return;
    rows.push({tag,hex:_tHex(tag),vr:o.vr==='UN'?'LO':o.vr,name:(typeof NAMES!=='undefined'&&NAMES[tag])||'',val:Array.isArray(o.v)?o.v.join('\\'):String(o.v),orig:Array.isArray(o.v)?o.v.join('\\'):String(o.v),del:false});
  });
  b.innerHTML=`<div class="row" style="align-items:center;margin-bottom:8px">
    <input id="teQ" type="search" placeholder="${esc(TX('Etiket ara (kod, ad veya değer)'))}" style="flex:1;min-width:180px">
    <input id="teNewTag" type="text" placeholder="0010,0010" style="width:96px;font-family:var(--mono)" title="Grup,Öğe (hex)">
    <select id="teNewVr" style="width:68px">${['LO','SH','PN','CS','DA','TM','DS','IS','UI','ST','UT','US'].map(v=>`<option>${v}</option>`).join('')}</select>
    <input id="teNewVal" type="text" placeholder="${esc(TX('Yeni değer'))}" style="width:150px">
    <button class="btn" id="teAdd" type="button">+ ${esc(TX('Ekle'))}</button>
  </div>
  <div class="tagwrap" style="max-height:360px"><table id="teTbl" style="width:100%;border-collapse:collapse;font:12px var(--mono)"></table></div>
  <div class="row" style="margin-top:10px;align-items:center">
    <button class="btn" id="teApplyMem" type="button">${esc(TX('Bellekte uygula'))}</button>
    <button class="btn go" id="teDlOne" type="button">${esc(TX('Bu kesiti indir (.dcm)'))}</button>
    <button class="btn go" id="teDlSer" type="button">${esc(TX('Tüm seriyi indir (.zip)'))}</button>
    <span id="teMsg" style="font-size:12px;color:var(--accent);margin-left:auto"></span>
  </div>`;
  const renderTbl=()=>{
    const q=(b.querySelector('#teQ').value||'').toLowerCase().trim();
    const tb=b.querySelector('#teTbl');
    tb.innerHTML=`<tr style="text-align:left;color:var(--mute);border-bottom:1px solid var(--line)"><th style="padding:4px 6px">Tag</th><th>VR</th><th>${esc(TX('Ad'))}</th><th style="width:45%">${esc(TX('Değer'))}</th><th></th></tr>`;
    rows.forEach((r,idx)=>{
      if(q&&!`${r.hex} ${r.name} ${r.val}`.toLowerCase().includes(q))return;
      const tr=document.createElement('tr');
      tr.style.borderBottom='1px solid var(--line)';
      if(r.del)tr.style.opacity='0.4';
      else if(r.val!==r.orig)tr.style.background='rgba(76,194,176,0.12)';
      tr.innerHTML=`<td style="padding:3px 6px;white-space:nowrap">${r.hex}</td><td style="color:var(--mute)">${esc(r.vr)}</td><td style="font-family:var(--font);font-size:12px">${esc(r.name)}</td><td style="padding:2px 4px"><input data-te-i="${idx}" type="text" value="${esc(r.val)}" ${r.del?'disabled':''} style="width:100%;min-height:26px;padding:2px 6px;font:12px var(--mono)"></td><td><button class="btn" data-te-d="${idx}" type="button" style="min-height:24px;padding:0 7px">${r.del?'↺':'×'}</button></td>`;
      tb.appendChild(tr);
    });
    tb.querySelectorAll('input[data-te-i]').forEach(inp=>inp.oninput=()=>{rows[+inp.dataset.teI].val=inp.value;});
    tb.querySelectorAll('button[data-te-d]').forEach(bt=>bt.onclick=()=>{const r=rows[+bt.dataset.teD];r.del=!r.del;renderTbl();});
  };
  b.querySelector('#teQ').oninput=renderTbl;
  b.querySelector('#teAdd').onclick=()=>{
    const m=(b.querySelector('#teNewTag').value||'').replace(/[() ]/g,'').match(/^([0-9a-fA-F]{4})[,:]?([0-9a-fA-F]{4})$/);
    if(!m){b.querySelector('#teMsg').textContent=TX('Geçersiz etiket kodu (ör. 0010,0010)');return;}
    const tag=((parseInt(m[1],16)<<16)|parseInt(m[2],16))>>>0;
    const vr=b.querySelector('#teNewVr').value,val=b.querySelector('#teNewVal').value;
    const ex=rows.find(r=>r.tag===tag);
    if(ex){ex.vr=vr;ex.val=val;ex.del=false;}
    else rows.push({tag,hex:_tHex(tag),vr,name:(typeof NAMES!=='undefined'&&NAMES[tag])||'',val,orig:'',del:false});
    rows.sort((a,b)=>a.tag-b.tag);
    b.querySelector('#teNewTag').value='';b.querySelector('#teNewVal').value='';
    renderTbl();
  };
  const collect=()=>{
    const edits=rows.filter(r=>!r.del&&(r.val!==r.orig||r.orig==='')).map(r=>({tag:r.tag,vr:r.vr,val:r.val}));
    const removed=new Set(rows.filter(r=>r.del).map(r=>r.tag));
    return {edits,removed};
  };
  b.querySelector('#teApplyMem').onclick=()=>{
    const {edits,removed}=collect();
    if(vol.sliceTags){
      const perSlice=new Set([0x00080018,0x00200013,0x00200032,0x00201041]);
      vol.sliceTags.forEach((m,ki)=>{
        if(!m)return;
        removed.forEach(t=>m.delete(t));
        edits.forEach(e=>{if(ki===k||!perSlice.has(e.tag))m.set(e.tag,{vr:e.vr,v:e.val.split('\\')});});
      });
    }
    if(typeof renderTags==='function')renderTags();
    b.querySelector('#teMsg').textContent=TX('Değişiklikler bellekte uygulandı.');
  };
  b.querySelector('#teDlOne').onclick=()=>{
    const {edits,removed}=collect();
    const bytes=buildEditedDicomSlice(vol,k,edits,removed);
    download(URL.createObjectURL(new Blob([bytes],{type:'application/dicom'})),`edited_slice_${k+1}_${stamp()}.dcm`);
    b.querySelector('#teMsg').textContent=TX('Düzenlenen DICOM kesiti indirildi.');
  };
  b.querySelector('#teDlSer').onclick=()=>{
    const {edits,removed}=collect();
    const perSlice=new Set([0x00080018,0x00200013,0x00200032,0x00201041]);
    const files=[];
    for(let ki=0;ki<vol.nz;ki++){
      const e2=edits.filter(e=>ki===k||!perSlice.has(e.tag));
      files.push({name:`IMG${String(ki+1).padStart(4,'0')}.dcm`,data:buildEditedDicomSlice(vol,ki,e2,removed)});
    }
    download(URL.createObjectURL(zipStore(files)),`edited_series_${stamp()}.zip`);
    b.querySelector('#teMsg').textContent=`${files.length} ${TX('DICOM kesiti ZIP olarak indirildi.')}`;
  };
  renderTbl();
}
if(document.getElementById('tagEditBtn'))document.getElementById('tagEditBtn').onclick=tagEditWin;
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='t'&&e.shiftKey){e.preventDefault();tagEditWin();}
});

/* ============================================================================
   V.12.5 — Katman 4: Yedekli WebGL2 GPU Fragment Shader Hızlandırması
   (WebGL2 yoksa / context lost olursa / herhangi bir hatada sessizce Canvas 2D'ye düşer)
   ============================================================================ */
S.gpuAccel=true;
const _glState={ok:null,cv:null,gl:null,prog:null,texImg:null,texLut:null,loc:null,lastSliceKey:'',lastLutKey:'',w:0,h:0,lutU8:new Uint8Array(256*4)};
function toggleGpuAccel(){
  S.gpuAccel=!S.gpuAccel;
  VIEWS.forEach(v=>{v.key='';});
  requestRender();
  setStatus(S.gpuAccel?(_glState.ok===false?TX('GPU (WebGL2) bu tarayıcıda desteklenmiyor; güvenli CPU (Canvas 2D) kullanılıyor.'):TX('GPU Hızlandırma (WebGL2) açık (otomatik CPU yedekli).')):TX('GPU Hızlandırma kapalı (Canvas 2D CPU).'));
}
function _glInit(){
  if(_glState.ok!==null)return _glState.ok;
  try{
    const cv=document.createElement('canvas');
    cv.addEventListener('webglcontextlost',e=>{try{e.preventDefault();}catch(_){}_glState.ok=false;},false);
    const gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
    if(!gl){_glState.ok=false;return false;}
    const vsSrc=`#version 300 es
      in vec2 aPos; out vec2 vUv;
      void main(){ vUv=vec2(aPos.x*0.5+0.5, 0.5-aPos.y*0.5); gl_Position=vec4(aPos,0.0,1.0); }`;
    const fsSrc=`#version 300 es
      precision highp float;
      uniform sampler2D uImg; uniform sampler2D uLut;
      uniform float uSlope, uIcpt, uLo, uWw, uSigned;
      in vec2 vUv; out vec4 outCol;
      void main(){
        vec2 rg = texture(uImg, vUv).rg;
        float raw = floor(rg.r*255.0 + 0.5) + floor(rg.g*255.0 + 0.5)*256.0;
        if(uSigned > 0.5 && raw >= 32768.0) raw -= 65536.0;
        float t = clamp((raw*uSlope + uIcpt - uLo) / max(1e-6, uWw), 0.0, 1.0);
        outCol = texture(uLut, vec2(t, 0.5));
      }`;
    const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s)||'shader');return s;};
    const prog=gl.createProgram();
    gl.attachShader(prog,sh(gl.VERTEX_SHADER,vsSrc));
    gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fsSrc));
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error('link');
    gl.useProgram(prog);
    const buf=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const aPos=gl.getAttribLocation(prog,'aPos');
    gl.enableVertexAttribArray(aPos);gl.vertexAttribPointer(aPos,2,gl.FLOAT,false,0,0);
    const mkTex=unit=>{
      const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tx);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      return tx;
    };
    const texImg=mkTex(0),texLut=mkTex(1);
    gl.uniform1i(gl.getUniformLocation(prog,'uImg'),0);
    gl.uniform1i(gl.getUniformLocation(prog,'uLut'),1);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    _glState.cv=cv;_glState.gl=gl;_glState.prog=prog;_glState.texImg=texImg;_glState.texLut=texLut;
    _glState.loc={
      slope:gl.getUniformLocation(prog,'uSlope'),
      icpt:gl.getUniformLocation(prog,'uIcpt'),
      lo:gl.getUniformLocation(prog,'uLo'),
      ww:gl.getUniformLocation(prog,'uWw'),
      signed:gl.getUniformLocation(prog,'uSigned')
    };
    _glState.ok=true;
    return true;
  }catch(_){
    _glState.ok=false;return false;
  }
}
function gpuRenderAxial(v,vol,k0){
  if(!S.gpuAccel||!vol||vol.color||!(vol.data instanceof Int16Array||vol.data instanceof Uint16Array))return false;
  if(!_glInit())return false;
  try{
    const gl=_glState.gl,cv=_glState.cv,nx=vol.nx,ny=vol.ny;
    if(gl.isContextLost()){_glState.ok=false;return false;}
    const maxTex=gl.getParameter(gl.MAX_TEXTURE_SIZE)||4096;
    if(nx>maxTex||ny>maxTex)return false;
    if(_glState.w!==nx||_glState.h!==ny){cv.width=nx;cv.height=ny;_glState.w=nx;_glState.h=ny;gl.viewport(0,0,nx,ny);_glState.lastSliceKey='';}
    const sk=`${vol.id}|${k0}`;
    if(_glState.lastSliceKey!==sk){
      const nxy=nx*ny,byteOff=vol.data.byteOffset+k0*nxy*2;
      const bytes=new Uint8Array(vol.data.buffer,byteOff,nxy*2);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,_glState.texImg);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,nx,ny,0,gl.RG,gl.UNSIGNED_BYTE,bytes);
      _glState.lastSliceKey=sk;
    }
    const lk=`${S.invert!==vol.mono1}|${S.gamma}|${S.curve}|${S.cmap}|${S.cmapRev}`;
    if(_glState.lastLutKey!==lk){
      const inv=S.invert!==vol.mono1,cm=getCmap(S.cmap),crv=S.curve||'linear',gm=S.gamma,out=_glState.lutU8;
      for(let i=0;i<256;i++){
        let t=i/255;if(crv!=='linear'||gm!==1)t=applyCurve(t,crv,gm);
        let g=Math.round(t*255);if(inv)g=255-g;
        const c=cm[g];
        out[4*i]=c&255;out[4*i+1]=(c>>8)&255;out[4*i+2]=(c>>16)&255;out[4*i+3]=255;
      }
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,_glState.texLut);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,1,0,gl.RGBA,gl.UNSIGNED_BYTE,out);
      _glState.lastLutKey=lk;
    }
    gl.uniform1f(_glState.loc.slope,vol.slope||1);
    gl.uniform1f(_glState.loc.icpt,vol.icpt||0);
    gl.uniform1f(_glState.loc.lo,S.wl-S.ww/2);
    gl.uniform1f(_glState.loc.ww,Math.max(1e-6,S.ww));
    gl.uniform1f(_glState.loc.signed,vol.data instanceof Int16Array?1.0:0.0);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    v.octx.drawImage(cv,0,0,nx,ny);
    window.__gpuFrames=(window.__gpuFrames||0)+1;
    return true;
  }catch(_){
    _glState.ok=false;return false;
  }
}

/* V.12 İngilizce geri düşüş anahtarları */
(function(){
  if(typeof EXACT==='undefined'||!EXACT.en)return;
  const M={
    'Genel Amaçlı DICOM Anonimleştirici':'General-Purpose DICOM Anonymizer',
    '3B Hacim & Yüzey Görselleştirici':'3D Volume & Surface Viewer',
    'DICOM REG / Deformable Hizalama':'DICOM REG / Deformable Registration',
    'DICOM SR / PDF Raporları':'DICOM SR / PDF Reports',
    'GSPS (Sunum Durumu)':'GSPS (Presentation State)',
    'DICOM Etiket Düzenleyici':'DICOM Tag Editor',
    'Piksel Değer Izgarası (Aç/Kapat)':'Pixel-Value Grid (Toggle)',
    'Bant genişliği':'Band width',
    '1B FFT Frekans Spektrumu (lp/mm)':'1D FFT Frequency Spectrum (lp/mm)',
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
