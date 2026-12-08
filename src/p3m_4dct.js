/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.10: 4D-CT (solunum fazları eşleştirme, 3 düzlem oynatma, hareket ölçümü, 4D-MIP / Ortalama BT / MinIP) ===== */
const CT4D={groups:[],gi:0,phases:[],pi:0,playing:false,timer:0,fps:4,P:null,refP:null,wl:'lung',wc:-600,ww:1500,cmap:'gray',showRS:true,doseSi:-1,pingpong:false,dir:1,vols:[]};
const CT4D_WL={lung:[-600,1500,'Akciğer'],med:[40,400,'Mediasten'],bone:[400,1800,'Kemik'],abd:[50,350,'Batın'],cbct_lung:[-350,1100,'CBCT Akciğer'],cbct_soft:[40,320,'CBCT Yumuşak doku']};

/* seri adından solunum fazını ve fizyolojik sırasını çıkarır (Siemens Ex/In/TPS_SORT, GE/Philips 0%-90%, T00-T90) */
function parse4DPhase(desc,snum){
  const s=String(desc||'').trim();
  if(!s||/\b(average|avg|mip|minip|aip|mean|scout|topogram|dose\s*report|cor|sag)\b/i.test(s))return null;
  let m;
  /* Siemens TPS_SORT: "... 100 Ex TPS_SORT 1%" .. "80 In TPS_SORT 10%" */
  if((m=/(\d{1,3})\s*%?\s*(ex|in)\b/i.exec(s))){
    const pct=parseInt(m[1],10),kind=m[2].toLowerCase()==='ex'?'Ex':'In';
    const tps=/tps_sort\s*(\d+)/i.exec(s);
    /* fizyolojik döngü: 100 Ex -> 80 Ex -> ... -> 0 Ex -> 20 In -> ... -> 80 In */
    const ord=tps?parseInt(tps[1],10):(kind==='Ex'?(100-pct):(100+pct));
    return {label:`${pct}% ${kind}`,order:ord};
  }
  /* genel yüzde / faz adı: "0%", "10%", "Phase 20", "T30" */
  if((m=/(?:phase|ph|faz|t)\s*0*(\d{1,3})\s*%?/i.exec(s))||(m=/\b(0|10|20|30|40|50|60|70|80|90|100)\s*%/i.exec(s))){
    const pct=parseInt(m[1],10);
    if(pct<=100)return {label:`${pct}%`,order:pct};
  }
  if(/max\s*ex|end[\s-]*ex/i.test(s))return {label:'End-Ex',order:0};
  if(/max\s*in|end[\s-]*in/i.test(s))return {label:'End-In',order:50};
  void snum;
  return null;
}

/* yüklü BT serilerinden 4D-CT gruplarını otomatik bulur (aynı FrameOfReferenceUID + ≥3 solunum fazı) */
function detect4D(){
  const cts=S.series.filter(s=>!s.sample&&s.mod==='CT'&&!s.color&&s.n>=5);
  const byFor=new Map();
  cts.forEach(s=>{const k=s.forUid||'_';if(!byFor.has(k))byFor.set(k,[]);byFor.get(k).push(s);});
  const groups=[];
  for(const [forUid,list] of byFor){
    const tagged=[];
    list.forEach(s=>{const ph=parse4DPhase(s.desc,s.snum);if(ph)tagged.push({s,ph});});
    /* aynı faz etiketinin yinelenen rekonstrüksiyonu varsa en çok kesitli olanı al */
    const byLbl=new Map();
    tagged.forEach(x=>{const prev=byLbl.get(x.ph.label);if(!prev||x.s.n>prev.s.n)byLbl.set(x.ph.label,x);});
    const uniq=[...byLbl.values()].sort((a,b)=>a.ph.order-b.ph.order||(a.s.snum||0)-(b.s.snum||0));
    if(uniq.length>=3){
      groups.push({forUid,name:`4D-CT (${uniq.length} ${TX('faz')})`,phases:uniq.map(x=>({s:x.s,label:x.ph.label,order:x.ph.order}))});
    }
  }
  CT4D.groups=groups;
  const b=$('#ct4dBtn');if(b)b.hidden=!groups.length;
  return groups;
}

function stop4DCine(){
  CT4D.playing=false;
  if(CT4D.timer){clearInterval(CT4D.timer);CT4D.timer=0;}
  const pb=document.getElementById('c4Play');if(pb)pb.textContent='▶ '+TX('Oynat');
}

/* hasta koordinatı P <-> voksel koordinatı (i, j, k) */
function ct4dP2V(V,P){
  const G=V.geom,d=[P[0]-G.O[0],P[1]-G.O[1],P[2]-G.O[2]];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  return [dot(d,G.r)/V.sx,dot(d,G.c)/V.sy,dot(d,G.n)/V.sz];
}
function ct4dV2P(V,i,j,k){
  const G=V.geom;
  return [0,1,2].map(a=>G.O[a]+G.r[a]*V.sx*i+G.c[a]*V.sy*j+G.n[a]*V.sz*k);
}

/* tek düzlemi (ax/cor/sag) tuvale çizer ve tıklama/sürükleme eşlemesini cv._map'e kaydeder */
function draw4DPlane(cv,V,plane,P,wc,ww,refP,showRS,phaseLbl,doseVol){
  const ctx=cv.getContext('2d'),CW=cv.width,CH=cv.height;
  ctx.fillStyle='#05080a';ctx.fillRect(0,0,CW,CH);
  const v=ct4dP2V(V,P);
  const ci=Math.max(0,Math.min(V.nx-1,Math.round(v[0])));
  const cj=Math.max(0,Math.min(V.ny-1,Math.round(v[1])));
  const ck=Math.max(0,Math.min(V.nz-1,Math.round(v[2])));
  let W,H,pw,ph,cu,cvIdx;
  if(plane==='ax'){W=V.nx;H=V.ny;pw=V.sx;ph=V.sy;cu=ci;cvIdx=cj;}
  else if(plane==='cor'){W=V.nx;H=V.nz;pw=V.sx;ph=V.sz;cu=ci;cvIdx=V.nz-1-ck;}
  else{W=V.ny;H=V.nz;pw=V.sy;ph=V.sz;cu=cj;cvIdx=V.nz-1-ck;}

  if(!cv._off||cv._off.width!==W||cv._off.height!==H){
    cv._off=document.createElement('canvas');cv._off.width=W;cv._off.height=H;
    cv._octx=cv._off.getContext('2d');cv._img=cv._octx.createImageData(W,H);
  }
  const px32=new Uint32Array(cv._img.data.buffer),cm=getCmap(CT4D.cmap||'gray'),data=V.data,sl=V.slope,ic=V.icpt,lo=wc-ww/2,inv=255/(ww||1),nxy=V.nx*V.ny;
  let o=0;
  if(plane==='ax'){
    const base=ck*nxy;
    for(let y=0;y<H;y++){
      const row=base+y*V.nx;
      for(let x=0;x<W;x++){
        let g=((data[row+x]*sl+ic)-lo)*inv;g=g<0?0:g>255?255:g|0;
        px32[o++]=cm[g];
      }
    }
  }else if(plane==='cor'){
    const rowOff=cj*V.nx;
    for(let y=0;y<H;y++){
      const k=V.nz-1-y,base=k*nxy+rowOff;
      for(let x=0;x<W;x++){
        let g=((data[base+x]*sl+ic)-lo)*inv;g=g<0?0:g>255?255:g|0;
        px32[o++]=cm[g];
      }
    }
  }else{
    for(let y=0;y<H;y++){
      const k=V.nz-1-y,base=k*nxy+ci;
      for(let x=0;x<W;x++){
        let g=((data[base+x*V.nx]*sl+ic)-lo)*inv;g=g<0?0:g>255?255:g|0;
        px32[o++]=cm[g];
      }
    }
  }
  if(doseVol){
    const M=makeOverlayMap(V,doseVol),dSl=doseVol.slope,dIc=doseVol.icpt,a0=S.ovA||.55;
    const dq=S.doseQ>0?S.doseQ:0,dqHi=dq?Math.max(doseVol.hmax||dq,dq):0,dqRng=dqHi-dq;
    const dLo=S.ov&&S.ov.vol===doseVol?S.ovLo:(doseVol.hmax||1)*.05,dHi=S.ov&&S.ov.vol===doseVol?S.ovHi:(doseVol.hmax||1),dRng=Math.max(1e-9,dHi-dLo);
    const dCm=getCmap(S.ovCmap||'jet');
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const ix=plane==='sag'?ci:x,iy=plane==='ax'?y:plane==='cor'?cj:x,iz=plane==='ax'?ck:V.nz-1-y;
      const val=sampleVol(doseVol,M[0][0]*ix+M[0][1]*iy+M[0][2]*iz+M[0][3],M[1][0]*ix+M[1][1]*iy+M[1][2]*iz+M[1][3],M[2][0]*ix+M[2][1]*iy+M[2][2]*iz+M[2][3]);
      if(val!==val)continue;
      const ph=val*dSl+dIc;
      let c,a;
      if(dq){if(ph<dq)continue;const t0=dqRng>1e-9?Math.min(1,Math.max(0,(ph-dq)/dqRng)):1,t=Math.pow(t0,.72);c=DOSE_Q_LUT[Math.round(t*255)];a=a0<=.02?0:Math.min(.92,Math.max(a0,.58)+.30*t);}
      else{let t=(ph-dLo)/dRng;if(t<=0)continue;if(t>1)t=1;c=dCm[Math.round(t*255)];a=a0*(t<.25?t*4:1);}
      const idx=y*W+x,b=px32[idx],br=b&255,bg=(b>>8)&255,bb=(b>>16)&255;
      px32[idx]=0xFF000000|(((bb+(((c>>16)&255)-bb)*a)|0)<<16)|(((bg+(((c>>8)&255)-bg)*a)|0)<<8)|((br+((c&255)-br)*a)|0);
    }
  }
  cv._octx.putImageData(cv._img,0,0);
  const physW=W*pw,physH=H*ph,sc=Math.min(CW/physW,CH/physH);
  const dw=physW*sc,dh=physH*sc,ox=(CW-dw)/2,oy=(CH-dh)/2;
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(cv._off,ox,oy,dw,dh);
  const toX=u=>ox+(u+.5)/W*dw,toY=w=>oy+(w+.5)/H*dh;
  cv._map={ox,oy,dw,dh,W,H,plane,V};

  /* RTSTRUCT konturlarını aksiyel düzlemde bindir (ITV / PTV / GTV kontrolü) */
  if(showRS&&plane==='ax'&&S.rt&&S.rt.sets&&S.rt.sets.length){
    const G=V.geom,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    ctx.save();ctx.lineWidth=1.6;
    S.rt.sets.forEach(st=>{
      if(st.forUid&&V.forUid&&st.forUid!==V.forUid)return;
      st.rois.forEach(r=>{
        if(!r.show)return;
        ctx.strokeStyle=r.css;
        r.contours.forEach(ct=>{
          if(!ct.pts||ct.pts.length<2)return;
          const p0=ct.pts[0],kz=dot([p0[0]-G.O[0],p0[1]-G.O[1],p0[2]-G.O[2]],G.n)/V.sz;
          if(Math.abs(kz-ck)>0.6)return;
          ctx.beginPath();
          ct.pts.forEach((pt,idx)=>{
            const d=[pt[0]-G.O[0],pt[1]-G.O[1],pt[2]-G.O[2]];
            const x=toX(dot(d,G.r)/V.sx),y=toY(dot(d,G.c)/V.sy);
            idx?ctx.lineTo(x,y):ctx.moveTo(x,y);
          });
          if(ct.type==='CLOSED_PLANAR')ctx.closePath();
          ctx.stroke();
        });
      });
    });
    ctx.restore();
  }

  /* çapraz çizgi */
  const X=toX(cu),Y=toY(cvIdx);
  ctx.save();ctx.strokeStyle='rgba(76,194,176,.65)';ctx.lineWidth=1;ctx.setLineDash([4,4]);
  ctx.beginPath();ctx.moveTo(X,oy);ctx.lineTo(X,oy+dh);ctx.moveTo(ox,Y);ctx.lineTo(ox+dw,Y);ctx.stroke();
  ctx.setLineDash([]);

  /* referans nokta (hareket ölçümü) */
  if(refP){
    const rv=ct4dP2V(V,refP);
    let ru,rw;
    if(plane==='ax'){ru=rv[0];rw=rv[1];}
    else if(plane==='cor'){ru=rv[0];rw=V.nz-1-rv[2];}
    else{ru=rv[1];rw=V.nz-1-rv[2];}
    const RX=toX(ru),RY=toY(rw);
    ctx.strokeStyle='#f2b84b';ctx.lineWidth=1.8;
    ctx.beginPath();ctx.arc(RX,RY,6,0,6.2832);ctx.moveTo(RX-10,RY);ctx.lineTo(RX+10,RY);ctx.moveTo(RX,RY-10);ctx.lineTo(RX,RY+10);ctx.stroke();
  }

  /* başlık etiketi */
  const plName=plane==='ax'?TX('Aksiyel'):plane==='cor'?TX('Koronal'):TX('Sagittal');
  const coord=plane==='ax'?`Z ${P[2].toFixed(1)} mm`:plane==='cor'?`Y ${P[1].toFixed(1)} mm`:`X ${P[0].toFixed(1)} mm`;
  ctx.font='600 12px sans-serif';ctx.fillStyle='rgba(5,8,10,.72)';
  const tag=`${plName} · ${coord}${plane==='ax'?' · '+phaseLbl:''}`;
  const tw=ctx.measureText(tag).width+12;
  ctx.fillRect(6,6,tw,20);ctx.fillStyle='#4cc2b0';ctx.fillText(tag,12,20);
  ctx.restore();
}

/* 4D-MIP / 4D-AIP (Ortalama BT) / 4D-MinIP 3B serisi üretir ve ana görüntüleyiciye ekler */
async function make4DProj(mode){
  const vols=(CT4D.vols||[]).filter(Boolean);
  if(!vols.length)return;
  const V0=vols[0],N=V0.nx*V0.ny*V0.nz,P=vols.length;
  const lbl=mode==='mip'?'4D-MIP':mode==='minip'?'4D-MinIP':'4D-AIP';
  setStatus(`${TX(lbl)} ${TX('hesaplanıyor')} (${P} ${TX('faz')})...`);await tick();
  const out=new Float32Array(N);
  if(mode==='mip')out.fill(-1e9);else if(mode==='minip')out.fill(1e9);
  const cnt=mode==='aip'?new Uint16Array(N):null;
  const nxy=V0.nx*V0.ny;
  for(let p=0;p<P;p++){
    const Vp=vols[p];if(!Vp||!Vp.geom)continue;
    const M=makeOverlayMap(V0,Vp,[0,0,0]);
    const m00=M[0][0],m01=M[0][1],m02=M[0][2],m03=M[0][3];
    const m10=M[1][0],m11=M[1][1],m12=M[1][2],m13=M[1][3];
    const m20=M[2][0],m21=M[2][1],m22=M[2][2],m23=M[2][3];
    const sameGrid=Math.abs(m00-1)<1e-3&&Math.abs(m11-1)<1e-3&&Math.abs(m22-1)<1e-3&&Math.abs(m01)<1e-3&&Math.abs(m02)<1e-3&&Math.abs(m10)<1e-3&&Math.abs(m12)<1e-3&&Math.abs(m20)<1e-3&&Math.abs(m21)<1e-3&&Math.abs(m03-Math.round(m03))<1e-2&&Math.abs(m13-Math.round(m13))<1e-2&&Math.abs(m23-Math.round(m23))<1e-2;
    const sl=Vp.slope,ic=Vp.icpt,dat=Vp.data,pnx=Vp.nx,pny=Vp.ny,pnz=Vp.nz,pnxy=pnx*pny;
    if(sameGrid){
      const ox=Math.round(m03),oy=Math.round(m13),oz=Math.round(m23);
      for(let k=0;k<V0.nz;k++){
        const pk=k+oz;if(pk<0||pk>=pnz)continue;
        const b0=k*nxy,bp=pk*pnxy;
        for(let j=0;j<V0.ny;j++){
          const pj=j+oy;if(pj<0||pj>=pny)continue;
          const r0=b0+j*V0.nx,rp=bp+pj*pnx;
          for(let i=0;i<V0.nx;i++){
            const pi=i+ox;if(pi<0||pi>=pnx)continue;
            const v=dat[rp+pi]*sl+ic,q=r0+i;
            if(mode==='mip'){if(v>out[q])out[q]=v;}
            else if(mode==='minip'){if(v<out[q])out[q]=v;}
            else{out[q]+=v;cnt[q]++;}
          }
        }
      }
    }else{
      for(let k=0;k<V0.nz;k++){
        const b0=k*nxy;
        for(let j=0;j<V0.ny;j++){
          const r0=b0+j*V0.nx;
          for(let i=0;i<V0.nx;i++){
            const x=Math.round(m00*i+m01*j+m02*k+m03),y=Math.round(m10*i+m11*j+m12*k+m13),z=Math.round(m20*i+m21*j+m22*k+m23);
            if(x<0||y<0||z<0||x>=pnx||y>=pny||z>=pnz)continue;
            const v=dat[z*pnxy+y*pnx+x]*sl+ic,q=r0+i;
            if(mode==='mip'){if(v>out[q])out[q]=v;}
            else if(mode==='minip'){if(v<out[q])out[q]=v;}
            else{out[q]+=v;cnt[q]++;}
          }
        }
      }
    }
    setStatus(`${TX(lbl)}: ${p+1} / ${P} ${TX('faz')}`);await new Promise(r=>setTimeout(r));
  }
  const data=new Int16Array(N);let mn=32767,mx=-32768;
  for(let i=0;i<N;i++){
    let v=mode==='aip'?(cnt[i]?out[i]/cnt[i]:-1000):(Math.abs(out[i])>1e8?-1000:out[i]);
    v=Math.max(-32768,Math.min(32767,Math.round(v)));
    data[i]=v;if(v<mn)mn=v;if(v>mx)mx=v;
  }
  const hist=new Uint32Array(mx-mn+1);for(let i=0;i<N;i++)hist[data[i]-mn]++;
  const vol=Object.assign({},V0,{id:++volCounter,data,min:mn,max:mx,slope:1,icpt:0,hist,hmin:mn,hmax:mx,lut:null,lutKey:''});
  const desc=`${lbl} (${P} ${TX('faz')})`;
  const ser={key:`ct4d_${mode}_${vol.id}`,name:`CT · ${desc} · ${V0.nz} kesit · ${V0.nx}×${V0.ny}`,desc,snum:0,n:V0.nz,entries:null,vol,markers:[],mod:'CT',color:false,forUid:V0.forUid||''};
  S.series.push(ser);refreshSeriesList();
  stop4DCine();const w=$('#ct4dWin');if(w)w.hidden=true;
  goMPR(ser);
  setStatus(`${desc} ${TX('oluşturuldu ve açıldı.')}`);
}

async function ct4dWin(){
  detect4D();
  const cts=S.series.filter(s=>!s.sample&&s.mod==='CT'&&!s.color&&s.n>=5);
  if(cts.length<2){setStatus(TX('4D-CT için en az 2 BT faz serisi yükleyin.'),true);return;}
  let w=$('#ct4dWin');
  if(!w){
    w=document.createElement('div');w.id='ct4dWin';w.className='welcome';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
    w.innerHTML='<div class="wbox" style="width:min(1180px,100%)"><header><h2 id="c4Title"></h2><p class="sub" id="c4Sub"></p></header><div class="wbody" id="c4Body"></div><div class="wfoot"><span class="menuhint" id="c4Meas"></span><button class="btn go" id="c4Close" type="button"></button></div></div>';
    document.body.appendChild(w);
    const hide=()=>{stop4DCine();w.hidden=true;};
    w.querySelector('#c4Close').onclick=hide;
    w.addEventListener('click',e=>{if(e.target===w)hide();});
    document.addEventListener('keydown',e=>{
      if(w.hidden)return;
      if(e.key==='Escape')hide();
      else if(e.code==='Space'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();const pb=document.getElementById('c4Play');if(pb)pb.click();}
    });
  }
  const T_=t=>esc(TX(t));
  w.querySelector('#c4Title').textContent=TX('4D-CT (solunum fazları)');
  w.querySelector('#c4Close').textContent=TX('Kapat');

  /* grup yoksa aynı FrameOfReference'taki ya da tüm BT serilerinden geçici 4D grubu kur */
  let grp=CT4D.groups[CT4D.gi]||CT4D.groups[0];
  if(!grp){
    const byFor=new Map();cts.forEach(s=>{const k=s.forUid||'_';if(!byFor.has(k))byFor.set(k,[]);byFor.get(k).push(s);});
    const best=[...byFor.values()].sort((a,b)=>b.length-a.length)[0]||cts;
    grp={forUid:best[0].forUid||'',name:`4D-CT (${best.length} ${TX('faz')})`,phases:best.map((s,i)=>({s,label:s.desc||`${TX('Faz')} ${i+1}`,order:i}))};
  }
  CT4D.phases=grp.phases;
  if(CT4D.pi>=CT4D.phases.length)CT4D.pi=0;

  /* hacimleri hazırla */
  CT4D.vols=[];
  for(let i=0;i<CT4D.phases.length;i++){
    const s=CT4D.phases[i].s;
    if(!s.vol){setStatus(`${TX('4D-CT fazları hazırlanıyor')}: ${i+1} / ${CT4D.phases.length}`);await tick();}
    CT4D.vols.push(ensureVol(s));
  }
  const V0=CT4D.vols[0];
  if(CT4D.P){
    const pv=ct4dP2V(V0,CT4D.P);
    if(pv[0]<0||pv[0]>=V0.nx||pv[1]<0||pv[1]>=V0.ny||pv[2]<0||pv[2]>=V0.nz){CT4D.P=null;CT4D.refP=null;}
  }
  if(!CT4D.P)CT4D.P=ct4dV2P(V0,V0.nx>>1,V0.ny>>1,V0.nz>>1);

  w.querySelector('#c4Sub').textContent=`${CT4D.phases.length} ${TX('faz')} · ${V0.nx}×${V0.ny}×${V0.nz} · ${TX('Fiziksel koordinatta eşleştirildi. Kesitlere tıklayın, sürükleyin ya da tekerlekle gezin.')}`;
  const grpSel=CT4D.groups.length>1?`<label>${T_('4D seti')} <select id="c4Grp">${CT4D.groups.map((g,i)=>`<option value="${i}"${i===CT4D.gi?' selected':''}>${esc(g.name)}</option>`).join('')}</select></label>`:'';
  const doses=S.series.map((s,i)=>({s,i})).filter(x=>x.s.mod==='RTDOSE');
  if(!doses.length)CT4D.doseSi=-1;
  else if(CT4D.doseSi<0||!doses.some(x=>x.i===CT4D.doseSi)){
    const ovD=S.ov&&S.ov.vol.mod==='RTDOSE'?doses.find(x=>x.s===S.ov.series):null;
    const fD=doses.find(x=>!grp.forUid||!x.s.forUid||x.s.forUid===grp.forUid)||doses[0];
    CT4D.doseSi=(ovD||fD).i;
  }
  const curUnit=$('#doseQUnit')?$('#doseQUnit').value:'cgy';
  const curVal=$('#doseQ')?$('#doseQ').value:'';
  const doseSel=doses.length?`<label>${T_('Doz')} <select id="c4Dose"><option value="-1">${T_('Yok')}</option>${doses.map(x=>`<option value="${x.i}"${x.i===CT4D.doseSi?' selected':''}>${esc(x.s.desc||'RTDOSE')}</option>`).join('')}</select></label><label class="doseq" id="c4DoseQLbl"${CT4D.doseSi>=0?'':' hidden'}><select id="c4DoseQUnit" aria-label="${T_('Doz (cGy)')}"><option value="cgy"${curUnit==='cgy'?' selected':''}>${T_('Doz (cGy)')}</option><option value="pct"${curUnit==='pct'?' selected':''}>${T_('Yüzde (%)')}</option></select> <input id="c4DoseQ" type="text" inputmode="decimal" autocomplete="off" placeholder="${T_('tümü')}" value="${esc(curVal)}" style="width:68px"> <button class="btn" id="c4DoseQX" type="button">×</button></label>`:'';
  const wlOpts=Object.entries(CT4D_WL).map(([k,v])=>`<option value="${k}"${k===CT4D.wl?' selected':''}>${T_(v[2])}</option>`).join('');
  const cmOpts=CMAP_LIST.map(([v,t])=>`<option value="${v}"${v===CT4D.cmap?' selected':''}>${T_(t)}</option>`).join('');

  w.querySelector('#c4Body').innerHTML=`
<div class="cdbar" style="gap:8px">
  ${grpSel}
  <button class="btn go" id="c4Play" type="button">▶ ${T_('Oynat')}</button>
  <label>${T_('Hız')} <select id="c4Fps">${[2,4,6,8,12].map(v=>`<option value="${v}"${v===CT4D.fps?' selected':''}>${v} ${T_('faz/sn')}</option>`).join('')}</select></label>
  <label>${T_('Ön ayar')} <select id="c4Wl">${wlOpts}</select></label>
  <label>${T_('Renk')} <select id="c4Cmap">${cmOpts}</select></label>
  <label class="chk"><input id="c4Rs" type="checkbox"${CT4D.showRS?' checked':''}> ${T_('Konturları göster')}</label>
  ${doseSel}
  <label class="chk"><input id="c4Pp" type="checkbox"${CT4D.pingpong?' checked':''}> ${T_('İleri-geri')}</label>
  <button class="btn" id="c4Pin" type="button">${T_('Referans nokta koy')}</button>
  <button class="btn" id="c4Unpin" type="button"${CT4D.refP?'':' hidden'}>${T_('Noktayı sil')}</button>
</div>
<div class="cdbar" style="gap:6px">
  <input id="c4Rng" type="range" min="0" max="${Math.max(0,CT4D.phases.length-1)}" value="${CT4D.pi}" style="flex:1;min-width:140px;accent-color:var(--accent)">
  <span id="c4PhLbl" style="font-weight:600;color:var(--accent);min-width:120px"></span>
</div>
<div id="c4Pills" class="cdbar" style="gap:4px">${CT4D.phases.map((ph,i)=>`<button class="btn" data-c4p="${i}" type="button" style="padding:3px 8px;font-size:12px">${esc(ph.label)}</button>`).join('')}</div>
<div class="c4grid" style="display:grid;grid-template-columns:1.25fr 1fr;gap:8px;margin-bottom:10px">
  <canvas id="c4Ax" width="540" height="540" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;cursor:crosshair;touch-action:none"></canvas>
  <div class="c4sub" style="display:flex;flex-direction:column;gap:8px">
    <canvas id="c4Cor" width="440" height="266" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;cursor:crosshair;touch-action:none"></canvas>
    <canvas id="c4Sag" width="440" height="266" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;cursor:crosshair;touch-action:none"></canvas>
  </div>
</div>
<div class="cdbar" style="gap:8px">
  <button class="btn" id="c4Mip" type="button">${T_('4D-MIP oluştur')}</button>
  <button class="btn" id="c4Aip" type="button">${T_('Ortalama BT (AIP) oluştur')}</button>
  <button class="btn" id="c4Minip" type="button">${T_('4D-MinIP oluştur')}</button>
</div>`;

  const $q=s=>w.querySelector(s);
  const cAx=$q('#c4Ax'),cCor=$q('#c4Cor'),cSag=$q('#c4Sag');
  const draw=()=>{
    const V=CT4D.vols[CT4D.pi]||CT4D.vols[0],ph=CT4D.phases[CT4D.pi];
    const doseSer=CT4D.doseSi>=0?S.series[CT4D.doseSi]:null,doseVol=doseSer?ensureVol(doseSer):null;
    const lbl=`${TX('Faz')} ${CT4D.pi+1}/${CT4D.phases.length} · ${ph.label}`;
    $q('#c4PhLbl').textContent=lbl;
    $q('#c4Rng').value=CT4D.pi;
    w.querySelectorAll('[data-c4p]').forEach(b=>{const on=+b.dataset.c4p===CT4D.pi;b.style.borderColor=on?'var(--accent)':'';b.style.color=on?'var(--accent)':'';});
    draw4DPlane(cAx,V,'ax',CT4D.P,CT4D.wc,CT4D.ww,CT4D.refP,CT4D.showRS,lbl,doseVol);
    draw4DPlane(cCor,V,'cor',CT4D.P,CT4D.wc,CT4D.ww,CT4D.refP,CT4D.showRS,lbl,doseVol);
    draw4DPlane(cSag,V,'sag',CT4D.P,CT4D.wc,CT4D.ww,CT4D.refP,CT4D.showRS,lbl,doseVol);
    if(CT4D.refP){
      const dx=CT4D.P[0]-CT4D.refP[0],dy=CT4D.P[1]-CT4D.refP[1],dz=CT4D.P[2]-CT4D.refP[2],d3=Math.hypot(dx,dy,dz);
      $q('#c4Meas').textContent=`${TX('Hareket')}: ΔX ${dx.toFixed(1)} · ΔY ${dy.toFixed(1)} · ΔZ ${dz.toFixed(1)} · 3B ${d3.toFixed(1)} mm`;
    }else{
      $q('#c4Meas').textContent=`X ${CT4D.P[0].toFixed(1)} · Y ${CT4D.P[1].toFixed(1)} · Z ${CT4D.P[2].toFixed(1)} mm`;
    }
  };
  const bindPlane=cv=>{
    let drag=false;
    const pick=e=>{
      const m=cv._map;if(!m)return;
      const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)*cv.width/r.width,Y=(e.clientY-r.top)*cv.height/r.height;
      const u=Math.max(0,Math.min(m.W-1,Math.floor((X-m.ox)/m.dw*m.W)));
      const wv=Math.max(0,Math.min(m.H-1,Math.floor((Y-m.oy)/m.dh*m.H)));
      const cur=ct4dP2V(m.V,CT4D.P);
      let ni=cur[0],nj=cur[1],nk=cur[2];
      if(m.plane==='ax'){ni=u;nj=wv;}
      else if(m.plane==='cor'){ni=u;nk=m.V.nz-1-wv;}
      else{nj=u;nk=m.V.nz-1-wv;}
      CT4D.P=ct4dV2P(m.V,ni,nj,nk);draw();
    };
    cv.onpointerdown=e=>{drag=true;try{cv.setPointerCapture(e.pointerId);}catch(_){}pick(e);};
    cv.onpointermove=e=>{if(drag)pick(e);};
    cv.onpointerup=cv.onpointercancel=()=>{drag=false;};
    cv.onwheel=e=>{
      e.preventDefault();const m=cv._map;if(!m)return;
      const st=e.deltaY>0?1:-1,cur=ct4dP2V(m.V,CT4D.P);
      let ni=cur[0],nj=cur[1],nk=cur[2];
      if(m.plane==='ax')nk=Math.max(0,Math.min(m.V.nz-1,Math.round(nk)+st));
      else if(m.plane==='cor')nj=Math.max(0,Math.min(m.V.ny-1,Math.round(nj)+st));
      else ni=Math.max(0,Math.min(m.V.nx-1,Math.round(ni)+st));
      CT4D.P=ct4dV2P(m.V,ni,nj,nk);draw();
    };
  };
  [cAx,cCor,cSag].forEach(bindPlane);

  const startCine=()=>{
    stop4DCine();CT4D.playing=true;
    $q('#c4Play').textContent='⏸ '+TX('Durdur');
    CT4D.timer=setInterval(()=>{
      const n=CT4D.phases.length;if(n<2)return;
      if(CT4D.pingpong){
        let nx=CT4D.pi+CT4D.dir;
        if(nx>=n){CT4D.dir=-1;nx=n-2;}else if(nx<0){CT4D.dir=1;nx=1;}
        CT4D.pi=Math.max(0,Math.min(n-1,nx));
      }else CT4D.pi=(CT4D.pi+1)%n;
      draw();
    },Math.round(1000/CT4D.fps));
  };
  $q('#c4Play').onclick=()=>{if(CT4D.playing)stop4DCine();else startCine();};
  $q('#c4Fps').onchange=e=>{CT4D.fps=+e.target.value;if(CT4D.playing)startCine();};
  $q('#c4Wl').onchange=e=>{CT4D.wl=e.target.value;const v=CT4D_WL[CT4D.wl];if(v){CT4D.wc=v[0];CT4D.ww=v[1];}draw();};
  $q('#c4Cmap').onchange=e=>{CT4D.cmap=e.target.value;draw();};
  $q('#c4Rs').onchange=e=>{CT4D.showRS=e.target.checked;draw();};
  const applyC4DoseQ=()=>{
    const dqIn=$q('#c4DoseQ'),dqU=$q('#c4DoseQUnit'),dqLbl=$q('#c4DoseQLbl');
    if(dqLbl)dqLbl.hidden=CT4D.doseSi<0;
    if(!dqIn)return;
    const ds=CT4D.doseSi>=0?S.series[CT4D.doseSi]:null;
    const u=dqU?dqU.value:'cgy';
    S.doseQ=typeof parseDoseQ==='function'?parseDoseQ(dqIn.value,u,ds):0;
    if($('#doseQ'))$('#doseQ').value=dqIn.value;
    if($('#doseQUnit')&&dqU)$('#doseQUnit').value=u;
    requestRender();draw();
  };
  if($q('#c4Dose'))$q('#c4Dose').onchange=e=>{CT4D.doseSi=+e.target.value;applyC4DoseQ();};
  if($q('#c4DoseQ'))$q('#c4DoseQ').oninput=applyC4DoseQ;
  if($q('#c4DoseQUnit'))$q('#c4DoseQUnit').onchange=applyC4DoseQ;
  if($q('#c4DoseQ'))$q('#c4DoseQ').onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();$q('#c4DoseQ').value='';applyC4DoseQ();$q('#c4DoseQ').blur();}else if(e.key==='Enter'){e.preventDefault();$q('#c4DoseQ').blur();}};
  if($q('#c4DoseQX'))$q('#c4DoseQX').onclick=()=>{if($q('#c4DoseQ'))$q('#c4DoseQ').value='';applyC4DoseQ();};
  $q('#c4Pp').onchange=e=>{CT4D.pingpong=e.target.checked;};
  $q('#c4Rng').oninput=e=>{CT4D.pi=+e.target.value;draw();};
  w.querySelectorAll('[data-c4p]').forEach(b=>b.onclick=()=>{CT4D.pi=+b.dataset.c4p;draw();});
  $q('#c4Pin').onclick=()=>{CT4D.refP=CT4D.P.slice();$q('#c4Unpin').hidden=false;draw();};
  $q('#c4Unpin').onclick=()=>{CT4D.refP=null;$q('#c4Unpin').hidden=true;draw();};
  if($q('#c4Grp'))$q('#c4Grp').onchange=e=>{stop4DCine();CT4D.gi=+e.target.value;CT4D.P=null;CT4D.refP=null;ct4dWin();};
  $q('#c4Mip').onclick=()=>make4DProj('mip');
  $q('#c4Aip').onclick=()=>make4DProj('aip');
  $q('#c4Minip').onclick=()=>make4DProj('minip');

  w._redraw=()=>{const was=CT4D.playing;stop4DCine();ct4dWin().then(()=>{if(was)startCine();});};
  w.hidden=false;draw();
}
if($('#ct4dBtn'))$('#ct4dBtn').onclick=()=>ct4dWin();
if($('#rt4dBtn'))$('#rt4dBtn').onclick=()=>ct4dWin();
