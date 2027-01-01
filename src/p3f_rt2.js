/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */

/* ---------- V.7: kalemle kontur, ara kesit doldurma, doz kısıtları, RT plan, doz karşılaştırma, PET MTV/TLG, PNG ve rapor, ad gizleme ---------- */
S.rt.plans=[];S.rt.records=[];S.rt.active=null;S.showBeams=true;S.mtvMode='p40';S.diffThr=0;
try{S.hideNames=localStorage.getItem('dicomHideNames')==='1';}catch(_){S.hideNames=false;}
const ROI_COLORS=[[255,80,80],[80,200,255],[120,255,120],[255,220,60],[220,120,255],[255,160,60],[60,255,220],[255,120,200]];

/* --- yapı listesi (RT sekmesi) --- */
function roiVolume(r){
  if(r.cc!=null)return r.cc;
  let n=0;const dv=scanROI(r,()=>{n++;});r.cc=n*dv/1000;return r.cc;
}
function renderRT(){
  const ul=$('#rtList');if(!ul)return;ul.innerHTML='';let n=0;
  S.rt.sets.forEach(st=>{
    const h=document.createElement('li');h.className='set';h.textContent=(st.user?TX('Çizilen yapılar'):stLabel(st))+(st.forUid&&S.cur&&S.cur.vol&&S.cur.vol.forUid&&st.forUid!==S.cur.vol.forUid?' · '+TX('başka referans çerçevesi'):'');ul.appendChild(h);
    st.rois.forEach(r=>{
      n++;const li=document.createElement('li');
      li.innerHTML=(r.user?'<input type="radio" name="actRoi" class="act">':'')+'<input type="checkbox" class="vis"><span class="sw"></span><span class="nm"></span><span class="cc"></span>';
      li.querySelector('.vis').checked=r.show;li.querySelector('.sw').style.background=r.css;li.querySelector('.nm').textContent=r.name;
      let cc='';try{const v=roiVolume(r);cc=v>0?' · '+v.toFixed(2)+' cm³':'';}catch(_){}
      li.querySelector('.cc').textContent=cc;
      li.querySelector('.vis').onchange=e=>{r.show=e.target.checked;requestRender();};
      if(r.user){const a=li.querySelector('.act');a.checked=S.rt.active===r;a.title=TX('Kalemle çizilen konturlar bu yapıya eklenir');a.onchange=()=>{S.rt.active=r;};}
      ul.appendChild(li);
    });
  });
  $('#rtN').textContent=n;
  /* doz serileri */
  const fillSel=(sel,none)=>{const cur=sel.value;sel.innerHTML='';if(none)sel.add(new Option(TX('Yok'),''));
    S.series.forEach((s,i)=>{if(s.mod==='RTDOSE')sel.add(new Option(s.desc||('RTDOSE '+(i+1)),i));});
    if(!none&&!sel.options.length)sel.add(new Option(TX('Doz serisi yok'),''));
    if([...sel.options].some(o=>o.value===cur))sel.value=cur;};
  fillSel($('#rtDoseSel'),false);fillSel($('#rtDose2'),true);
  const has=$('#rtDoseSel').value!=='';
  ['rtDoseOv','doseMode','refDose'].forEach(id=>$('#'+id).disabled=!has);
  $('#dvhBtn').disabled=!has||!n;
  $('#rtDiffBtn').disabled=!has||$('#rtDose2').value===''||$('#rtDose2').value===$('#rtDoseSel').value;
  $('#doseMode').value=S.doseMode;
  if(has&&!(S.refDose>0)){const d=S.series[+$('#rtDoseSel').value];$('#refDose').placeholder=d&&d.vol?fmt(d.vol.hmax):'';}
  else $('#refDose').value=S.refDose>0?S.refDose:'';
  if(!(S.refDose>0)){const d=has?S.series[+$('#rtDoseSel').value]:null,pl=S.rt.plans;
    const p=(d&&d.refPlan&&pl.find(x=>x.sop===d.refPlan&&x.rx>0))||(d&&d.vol&&d.vol.forUid&&pl.find(x=>x.forUid===d.vol.forUid&&x.rx>0))||pl.find(x=>x.rx>0);
    if(p)$('#refDose').placeholder=fmt(p.rx);}
  const us=S.rt.sets.find(x=>x.user);
  ['interpBtn','delSliceBtn','undoPenBtn','delStBtn'].forEach(id=>$('#'+id).disabled=!(us&&S.rt.active));
  renderPlan();
  if(typeof syncPlanHud==='function')syncPlanHud();
}
$('#rtDoseSel').onchange=()=>{renderRT();if($('#rtDoseSel').value!=='')$('#rtDoseOv').click();};
$('#rtDose2').onchange=()=>renderRT();

/* --- kullanıcı yapısı: oluştur, sil, geri al --- */
function userSet(){
  let st=S.rt.sets.find(x=>x.user);
  if(!st){st={label:'',forUid:S.cur&&S.cur.vol?S.cur.vol.forUid||'':'',rois:[],user:true};S.rt.sets.push(st);}
  return st;
}
const penUndo=[];
$('#newStBtn').onclick=()=>{
  if(!S.cur||!S.cur.vol||!S.cur.vol.geom||!S.cur.vol.geom.hasPos||S.cur.vol.color){setStatus('Kontur çizmek için konum bilgisi olan bir BT ya da MR serisi açın.',true);return;}
  const st=userSet(),nm=($('#newStName').value||'').trim()||(TX('Yapı')+' '+(st.rois.length+1));
  /* rengi yüklü tüm yapılarda kullanılmayan bir renkten seç */
  const used=new Set();S.rt.sets.forEach(x=>x.rois.forEach(q=>used.add(q.css)));
  let col=ROI_COLORS.find(c=>!used.has(`rgb(${c.join(',')})`));
  if(!col){const h=(st.rois.length*67+200)%360,f=n=>{const k=(n+h/30)%12,a=.6*Math.min(.65,1-.65);return Math.round(255*(.65-a*Math.max(-1,Math.min(k-3,9-k,1))));};col=[f(0),f(8),f(4)];}
  const r={no:'u'+(st.rois.length+1),name:nm,color:col,css:`rgb(${col.join(',')})`,contours:[],show:true,vox:{},user:true,cc:null};
  st.rois.push(r);S.rt.active=r;$('#newStName').value='';
  if(S.mode!=='mpr')goMPR(S.cur);
  setTool('pen');if(!S._penAuto){S.main='ax';layout();}renderRT();
  setStatus(TX('Yeni yapı: ')+nm+'. '+TX('Kalem aracıyla aksiyel kesitte kapalı bir çizgi çizin.'));
};
$('#delStBtn').onclick=()=>{
  const st=S.rt.sets.find(x=>x.user),r=S.rt.active;if(!st||!r)return;
  st.rois.splice(st.rois.indexOf(r),1);S.rt.active=st.rois[st.rois.length-1]||null;
  if(!st.rois.length)S.rt.sets.splice(S.rt.sets.indexOf(st),1);
  renderRT();requestRender();
};
function roiChanged(r){r.vox={};r.cc=null;renderRT();requestRender();}
$('#undoPenBtn').onclick=()=>{
  const u=penUndo.pop();if(!u)return;
  u.r.contours=u.before;roiChanged(u.r);
};
$('#delSliceBtn').onclick=()=>{
  const r=S.rt.active;if(!r||!S.cur)return;const vol=S.cur.vol;
  const cs=roiVox(r,vol),k=S.c[2],before=r.contours.slice();
  r.contours=r.contours.filter((ct,i)=>cs[i].k!==k);
  if(r.contours.length!==before.length){penUndo.push({r,before});roiChanged(r);}
};

/* --- kalem: aksiyel kesitte kapalı çizgi --- */
function drawPenTmp(v,ctx,T,dpr){
  if(!v.tmpP||v.tmpP.length<2)return;
  const r=S.rt.active;ctx.save();ctx.strokeStyle=r?r.css:'#fff';ctx.lineWidth=1.8*dpr;ctx.beginPath();
  v.tmpP.forEach((p,i)=>{const [X,Y]=T.P(p[0],p[1]);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);});
  ctx.stroke();ctx.restore();
}
function vox2pat(vol,i,j,k){const G=vol.geom;return [0,1,2].map(a=>G.O[a]+G.r[a]*vol.sx*i+G.c[a]*vol.sy*j+G.n[a]*vol.sz*k);}
function pat2vox(vol,p){const G=vol.geom,dx=p[0]-G.O[0],dy=p[1]-G.O[1],dz=p[2]-G.O[2];return [(dx*G.r[0]+dy*G.r[1]+dz*G.r[2])/vol.sx,(dx*G.c[0]+dy*G.c[1]+dz*G.c[2])/vol.sy,(dx*G.n[0]+dy*G.n[1]+dz*G.n[2])/vol.sz];}
function finishPen(v){
  const pts=v.tmpP;v.tmpP=null;
  const r=S.rt.active,vol=S.cur.vol;
  if(!r||!pts||pts.length<3){requestRender();return;}
  let a=0;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];a+=p[0]*q[1]-q[0]*p[1];}
  if(Math.abs(a)/2*vol.sx*vol.sy<2){requestRender();return;}
  const k=S.c[2];
  const ct={type:'CLOSED_PLANAR',pts:pts.map(p=>vox2pat(vol,p[0]-.5,p[1]-.5,k)),user:true,sz:vol.sz};
  penUndo.push({r,before:r.contours.slice()});
  r.contours.push(ct);
  const st=S.rt.sets.find(x=>x.user);if(st&&!st.forUid)st.forUid=vol.forUid||'';
  roiChanged(r);
}

/* --- ara kesit doldurma: işaretli uzaklık alanlarının doğrusal ara değeri --- */
function maskPolys(polys,W,H,ox,oy){
  const m=new Uint8Array(W*H);
  for(let y=0;y<H;y++){
    const yy=y+oy,xs=[];
    polys.forEach(p=>{for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[1]<=yy)!==(b[1]<=yy))xs.push(a[0]+(yy-a[1])/(b[1]-a[1])*(b[0]-a[0]));}});
    xs.sort((a,b)=>a-b);
    for(let i=0;i+1<xs.length;i+=2){const x0=Math.max(0,Math.ceil(xs[i]-ox)),x1=Math.min(W-1,Math.floor(xs[i+1]-ox));for(let x=x0;x<=x1;x++)m[y*W+x]^=1;}
  }
  return m;
}
function chamfer(m,W,H,val,sx,sy){
  /* m==val olan noktaların diğer bölgeye uzaklığı (mm), 2 geçişli yaklaşık Öklid */
  const INF=1e9,d=new Float32Array(W*H),dg=Math.hypot(sx,sy);
  for(let i=0;i<W*H;i++)d[i]=m[i]===val?INF:0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!d[i])continue;let v=d[i];
    if(x>0)v=Math.min(v,d[i-1]+sx);if(y>0){v=Math.min(v,d[i-W]+sy);if(x>0)v=Math.min(v,d[i-W-1]+dg);if(x<W-1)v=Math.min(v,d[i-W+1]+dg);}d[i]=v;}
  for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;if(!d[i])continue;let v=d[i];
    if(x<W-1)v=Math.min(v,d[i+1]+sx);if(y<H-1){v=Math.min(v,d[i+W]+sy);if(x<W-1)v=Math.min(v,d[i+W+1]+dg);if(x>0)v=Math.min(v,d[i+W-1]+dg);}d[i]=v;}
  return d;
}
function sdf(m,W,H,sx,sy){
  const din=chamfer(m,W,H,1,sx,sy),dout=chamfer(m,W,H,0,sx,sy),f=new Float32Array(W*H);
  for(let i=0;i<W*H;i++)f[i]=m[i]?-(din[i]-Math.min(sx,sy)/2):(dout[i]-Math.min(sx,sy)/2);
  return f;
}
/* sıfır eş-çizgisini kapalı döngüler olarak çıkarır (kare yürüme + uç birleştirme) */
function isoLoops(f,W,H){
  const P=new Map(),adj=new Map();
  const ek=(t,x,y)=>t+x+','+y;
  const pt=(t,x,y)=>{const k=ek(t,x,y);if(!P.has(k)){let a,b,px,py;if(t==='h'){a=f[y*W+x];b=f[y*W+x+1];const s=a/(a-b);px=x+s;py=y;}else{a=f[y*W+x];b=f[(y+1)*W+x];const s=a/(a-b);px=x;py=y+s;}P.set(k,[px,py]);}return k;};
  const link=(a,b)=>{if(!adj.has(a))adj.set(a,[]);if(!adj.has(b))adj.set(b,[]);adj.get(a).push(b);adj.get(b).push(a);};
  for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){
    const a=f[y*W+x]<0,b=f[y*W+x+1]<0,c=f[(y+1)*W+x+1]<0,d=f[(y+1)*W+x]<0;
    const idx=(a?8:0)|(b?4:0)|(c?2:0)|(d?1:0);if(idx===0||idx===15)continue;
    const T=()=>pt('h',x,y),R=()=>pt('v',x+1,y),B=()=>pt('h',x,y+1),L=()=>pt('v',x,y);
    switch(idx){
      case 1:case 14:link(L(),B());break;case 2:case 13:link(B(),R());break;case 3:case 12:link(L(),R());break;
      case 4:case 11:link(T(),R());break;case 6:case 9:link(T(),B());break;case 7:case 8:link(L(),T());break;
      case 5:link(L(),T());link(B(),R());break;case 10:link(T(),R());link(L(),B());break;
    }
  }
  const seen=new Set(),loops=[];
  for(const s of adj.keys()){
    if(seen.has(s))continue;const loop=[];let prev=null,cur=s;
    for(let g=0;g<1e6;g++){seen.add(cur);loop.push(P.get(cur));const nb=adj.get(cur);const nx=nb[0]!==prev?nb[0]:nb[1];if(nx==null||nx===s)break;prev=cur;cur=nx;if(seen.has(cur))break;}
    if(loop.length>=3)loops.push(loop);
  }
  return loops;
}
function interpolateROI(r,vol){
  const before=r.contours.slice();
  r.contours=r.contours.filter(c=>!c.interp);r.vox={};
  const cs=roiVox(r,vol),byK=new Map();
  cs.forEach(c=>{if(!byK.has(c.k))byK.set(c.k,[]);byK.get(c.k).push(c.pts);});
  const ks=[...byK.keys()].sort((a,b)=>a-b);let added=0;
  for(let q=0;q+1<ks.length;q++){
    const ka=ks[q],kb=ks[q+1];if(kb-ka<2)continue;
    const all=[...byK.get(ka),...byK.get(kb)];let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    all.forEach(p=>p.forEach(v=>{if(v[0]<x0)x0=v[0];if(v[0]>x1)x1=v[0];if(v[1]<y0)y0=v[1];if(v[1]>y1)y1=v[1];}));
    const pad=4,ox=Math.floor(x0)-pad,oy=Math.floor(y0)-pad,W=Math.ceil(x1)-ox+pad+1,H=Math.ceil(y1)-oy+pad+1;
    if(W*H>4e6)continue;
    const fa=sdf(maskPolys(byK.get(ka),W,H,ox,oy),W,H,vol.sx,vol.sy),fb=sdf(maskPolys(byK.get(kb),W,H,ox,oy),W,H,vol.sx,vol.sy);
    for(let k=ka+1;k<kb;k++){
      const t=(k-ka)/(kb-ka),f=new Float32Array(W*H);
      for(let i=0;i<W*H;i++){let v=(1-t)*fa[i]+t*fb[i];if(v===0)v=1e-4;f[i]=v;}
      for(let x=0;x<W;x++){f[x]=Math.max(f[x],1);f[(H-1)*W+x]=Math.max(f[(H-1)*W+x],1);}
      for(let y=0;y<H;y++){f[y*W]=Math.max(f[y*W],1);f[y*W+W-1]=Math.max(f[y*W+W-1],1);}
      isoLoops(f,W,H).forEach(L=>{r.contours.push({type:'CLOSED_PLANAR',pts:L.map(p=>vox2pat(vol,p[0]+ox,p[1]+oy,k)),user:true,interp:true,sz:vol.sz});added++;});
    }
  }
  penUndo.push({r,before});roiChanged(r);
  return added;
}
$('#interpBtn').onclick=()=>{
  const r=S.rt.active;if(!r||!S.cur)return;
  const n=interpolateROI(r,S.cur.vol);
  setStatus(n?TX('Ara kesitler dolduruldu: ')+n:TX('Doldurulacak ara kesit yok. En az iki ayrı kesitte kontur çizin.'),!n);
};

/* --- RT plan --- */
function addPlan(p){if(!p||(p.sop&&S.rt.plans.some(x=>x.sop===p.sop)))return false;S.rt.plans.push(p);return true;}
function addRTRecord(r){if(!r)return false;S.rt.records=S.rt.records||[];if(r.sop&&S.rt.records.some(x=>x.sop===r.sop))return false;S.rt.records.push(r);return true;}
function renderPlan(){
  const box=$('#planBox');if(!box)return;
  if(!S.rt.plans.length){box.innerHTML='<p class="hint">'+esc(TX('RT plan (RTPLAN) dosyası yüklenmedi.'))+'</p>';$('#beamLbl').hidden=true;return;}
  $('#beamLbl').hidden=false;
  const f=v=>v==null?'–':fmt(v);
  const recsAll=S.rt.records||[];
  box.innerHTML=S.rt.plans.map((p,idx)=>{
    const di=S.series.findIndex(s=>s.mod==='RTDOSE'&&(s.refPlan===p.sop||(!s.refPlan&&!p.isVerif&&p.forUid&&((s.vol&&s.vol.forUid)||s.forUid)===p.forUid)));
    const isShown=!!(di>=0&&S.ov&&S.ov.series===S.series[di]);
    const recs=recsAll.filter(r=>r.refPlan===p.sop);
    const fxDone=recs.length?(new Set(recs.map(r=>r.curFx||r.date).filter(Boolean)).size||recs.length):0;
    const mach=recs.find(r=>r.machine);
    const verTag=p.isVerif?' <span class="mtag">Portal QA</span>':'';
    const brDwells=p.brachy?p.brachy.channels.reduce((a,c)=>a+c.dwells.length,0):0;
    const brTag=p.brachy?` <span class="mtag" style="color:#f59e0b;border-color:#f59e0b">${esc(p.brachy.tech||'HDR')} ${esc(p.brachy.isotope||'Ir-192')} · ${p.brachy.channels.length} ${esc(TX('kanal'))} · ${brDwells} dwell</span> <button class="btn" type="button" data-brplan="${idx}" style="margin-left:4px;padding:1px 8px;font-size:11.5px">${esc(TX('Kateter / TG-43'))}</button>`:'';
    const doseBtn=di>=0?` <button class="btn${isShown?' go':''}" type="button" data-pldose="${di}" style="margin-left:6px;padding:1px 8px;font-size:11.5px">${esc(TX(isShown?'Ekranda':'Dozu göster'))}</button>`:'';
    const recInfo=fxDone?` · ${esc(TX('Tedavi kaydı'))}: ${fxDone} ${esc(TX('seans'))}${mach?' ('+esc(mach.machine)+')':''}`:'';
    const head=`<b>${esc(p.label)}</b>${verTag}${brTag}${p.name?' · '+esc(p.name):''} · ${esc(TX('Reçete'))}: ${p.rx!=null?fmt(p.rx)+' Gy':'–'}${p.rxFromBeams&&p.rxRaw!=null?` (${esc(TX('planda yazan'))} ${fmt(p.rxRaw)} Gy)`:''} · ${esc(TX('Fraksiyon'))}: ${f(p.fx)} · ${esc(TX('Pozisyon'))}: ${esc(p.pos)}${recInfo}${doseBtn}`;
    const tbl=`<div class="tagwrap"><table class="dvhtbl"><tr><th>${esc(TX('Alan'))}</th><th>${esc(TX('Tür'))}</th><th>${esc(TX('Enerji'))}</th><th>${esc(TX('Gantri'))}</th><th>${esc(TX('Kolimatör'))}</th><th>${esc(TX('Masa'))}</th><th>MU</th></tr>
${p.beams.map(b=>`<tr><td>${esc(b.name)}</td><td>${esc(b.type||'')}${b.treat?' '+esc(b.treat):''}</td><td>${f(b.energy)}</td><td>${f(b.gantry)}${b.gantryEnd!=null&&b.gantryEnd!==b.gantry?' → '+f(b.gantryEnd)+(b.dir&&b.dir!=='NONE'?' '+esc(b.dir):''):''}</td><td>${f(b.coll)}</td><td>${f(b.couch)}</td><td>${b.mu!=null?b.mu.toFixed(1):'–'}</td></tr>`).join('')}</table></div>`;
    return S.rt.plans.length>2?`<details${isShown||(!S.ov&&idx===0)?' open':''} style="margin-bottom:6px"><summary class="pl" style="cursor:pointer;list-style:revert">${head}</summary>${tbl}</details>`:`<p class="pl">${head}</p>${tbl}`;
  }).join('');
  box.querySelectorAll('[data-pldose]').forEach(btn=>btn.onclick=e=>{e.stopPropagation();$('#rtDoseSel').value=btn.dataset.pldose;renderRT();$('#rtDoseOv').click();});
  box.querySelectorAll('[data-brplan]').forEach(btn=>btn.onclick=e=>{e.stopPropagation();if(typeof brachyWin==='function')brachyWin(+btn.dataset.brplan);});
}
$('#beamChk').onchange=e=>{S.showBeams=e.target.checked;requestRender();};
/* gantri açısından kaynak yönü (DICOM hasta koordinatı, IEC 61217) */
function beamDir(pos,deg){
  const t=deg*Math.PI/180,s=Math.sin(t),c=Math.cos(t);
  switch(pos){case 'FFS':return [-s,-c,0];case 'HFP':return [-s,c,0];case 'FFP':return [s,c,0];case 'HFDL':return [-c,-s,0];case 'HFDR':return [c,s,0];case 'FFDL':return [-c,s,0];case 'FFDR':return [c,-s,0];default:return [s,-c,0];}
}
function drawPlan(v,ctx,vol,g,T,dpr){
  if(v.id!=='ax'||!S.rt.plans.length||!vol.geom||!vol.geom.hasPos||vol.color)return;
  const G=vol.geom,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  ctx.save();ctx.font=`${11*dpr}px "IBM Plex Mono",monospace`;
  /* ekranda bir planın dozu gösteriliyorsa yalnız o planın alanları çizilir */
  const shown=S.ov&&S.ov.series&&S.ov.series.refPlan?S.rt.plans.find(x=>x.sop===S.ov.series.refPlan):null;let arcN=0,drawn=0;
  S.rt.plans.forEach(p=>{
    if(p.forUid&&vol.forUid&&p.forUid!==vol.forUid)return;
    if(shown&&p!==shown)return;
    const isos=new Map();
    p.beams.forEach((b,bi)=>{
      if(!b.iso||b.gantry==null)return;
      drawn++;
      if(!S.showBeams)return;
      const d=[b.iso[0]-G.O[0],b.iso[1]-G.O[1],b.iso[2]-G.O[2]],i=dot(d,G.r)/vol.sx,j=dot(d,G.c)/vol.sy,k=dot(d,G.n)/vol.sz;
      const [X,Y]=T.P(i+.5,j+.5),near=Math.abs(k-S.c[2])<=.5;
      isos.set(b.iso.join(','),{X,Y,near});
      const col=`hsl(${(bi*67)%360} 90% 65%)`;
      /* ark (VMAT): izomerkez çevresinde başlangıçtan bitişe yön oklu yay */
      const isArc=b.gantryEnd!=null&&Math.abs(b.gantryEnd-b.gantry)>.5&&/^(CW|CC)$/.test(b.dir||'');
      if(isArc){
        const sweep=b.dir==='CW'?((b.gantryEnd-b.gantry)%360+360)%360:-(((b.gantry-b.gantryEnd)%360+360)%360);
        const R=Math.min(v.cv.width,v.cv.height)*.3+bi*9*dpr,n=Math.max(8,Math.ceil(Math.abs(sweep)/4)),pt=a=>{const s=beamDir(p.pos,a),[du,dv]=T.dir(dot(s,G.r)/vol.sx,dot(s,G.c)/vol.sy),L=Math.hypot(du,dv)||1;return [X+du/L*R,Y+dv/L*R];};
        ctx.globalAlpha=near?.95:.6;ctx.strokeStyle=col;ctx.lineWidth=3*dpr;ctx.beginPath();
        for(let q=0;q<=n;q++){const [x,y]=pt(b.gantry+sweep*q/n);q?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
        /* bitişte ok ucu */
        const [ex,ey]=pt(b.gantry+sweep),[px,py]=pt(b.gantry+sweep*(1-4/Math.abs(sweep||1))),ang0=Math.atan2(ey-py,ex-px),hd=9*dpr;
        ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(ex-hd*Math.cos(ang0-.45),ey-hd*Math.sin(ang0-.45));ctx.lineTo(ex-hd*Math.cos(ang0+.45),ey-hd*Math.sin(ang0+.45));ctx.closePath();ctx.fill();
        ctx.globalAlpha=1;
        /* ark etiketleri sol üstte alt alta (yay üzerinde üst üste binmesin) */
        labelAt(ctx,`${p.label} · ${b.name} ${fmt(b.gantry)}°→${fmt(b.gantryEnd)}° ${b.dir}${b.coll!=null?' K'+fmt(b.coll)+'°':''}`,8*dpr,(62+arcN*16)*dpr,col,dpr);arcN++;
        return;
      }
      const ang=[b.gantry];if(b.gantryEnd!=null&&b.gantryEnd!==b.gantry)ang.push(b.gantryEnd);
      ang.forEach((a,ai)=>{
        const s=beamDir(p.pos,a),[du,dv]=T.dir(dot(s,G.r)/vol.sx,dot(s,G.c)/vol.sy),L=Math.hypot(du,dv)||1,len=Math.max(v.cv.width,v.cv.height);
        const ex=X+du/L*len,ey=Y+dv/L*len;
        ctx.globalAlpha=near?.95:.55;ctx.strokeStyle=col;ctx.lineWidth=1.5*dpr;ctx.setLineDash(ai?[6*dpr,4*dpr]:[]);
        ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(ex,ey);ctx.stroke();ctx.setLineDash([]);
        const dd=Math.min(len*.3,110*dpr)+((bi*2+ai)%5)*20*dpr,lx=X+du/L*dd,ly=Y+dv/L*dd;
        ctx.globalAlpha=1;labelAt(ctx,`${b.name} G${fmt(a)}°${b.couch?' T'+fmt(b.couch)+'°':''}`,lx+4*dpr,ly,col,dpr);
      });
    });
    isos.forEach(o=>{ctx.globalAlpha=o.near?1:.6;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5*dpr;const r=7*dpr;
      ctx.beginPath();ctx.arc(o.X,o.Y,r,0,6.2832);ctx.moveTo(o.X-r*1.6,o.Y);ctx.lineTo(o.X+r*1.6,o.Y);ctx.moveTo(o.X,o.Y-r*1.6);ctx.lineTo(o.X,o.Y+r*1.6);ctx.stroke();});
  });
  if(drawn>0){
    const ht=S.showBeams?('✕ '+TX('Hepsini kapat')):('↻ '+TX('Hepsini aç')),hx=8*dpr,hy=44*dpr,hw=ctx.measureText(ht).width+10*dpr,hh=16*dpr;
    ctx.globalAlpha=1;ctx.textAlign='left';
    ctx.fillStyle='rgba(20,26,34,.85)';ctx.fillRect(hx-3*dpr,hy-12*dpr,hw,hh);
    ctx.strokeStyle=S.showBeams?'rgba(255,255,255,.28)':'rgba(76,194,176,.65)';ctx.lineWidth=1*dpr;ctx.strokeRect(hx-3*dpr,hy-12*dpr,hw,hh);
    ctx.fillStyle='#e5edf5';ctx.fillText(ht,hx+2*dpr,hy);
    v.hits.push({x0:hx-3*dpr,y0:hy-12*dpr,x1:hx-3*dpr+hw,y1:hy-12*dpr+hh,del:()=>{S.showBeams=!S.showBeams;const c=$('#beamChk');if(c)c.checked=S.showBeams;}});
  }
  ctx.restore();
}

/* --- DVH (A ve isteğe bağlı karşılaştırma B) --- */
function dvhFor(D,rois,NB,ref){
  const res=[],bw=(D.hmax||1)*1.05/NB;
  for(const r of rois){
    const hist=new Float64Array(NB+1);let n=0,sum=0,mn=Infinity,mx=-Infinity;
    const dv=scanROI(r,P=>{const d=doseAtPatient(D,P);hist[Math.min(NB,Math.max(0,Math.floor(d/bw)))]++;n++;sum+=d;if(d<mn)mn=d;if(d>mx)mx=d;});
    if(!n)continue;
    const cum=new Float64Array(NB+1);let acc=0;for(let b=NB;b>=0;b--){acc+=hist[b];cum[b]=acc/n*100;}
    const o={r,cc:n*dv/1000,min:mn,max:mx,mean:sum/n,cum,bw};
    o.Dx=p=>{for(let b=NB;b>=0;b--)if(cum[b]>=p)return (b+.5)*bw;return 0;};
    o.Vd=d=>d<=0?100:cum[Math.min(NB,Math.max(0,Math.floor(d/bw)))];
    o.D98=o.Dx(98);o.D95=o.Dx(95);o.D50=o.Dx(50);o.D2=o.Dx(2);
    o.V95=ref?o.Vd(ref*.95):null;o.V100=ref?o.Vd(ref):null;
    res.push(o);
  }
  return res;
}
let dvhRes=null;
async function computeDVH(){
  const si=$('#rtDoseSel').value;if(si==='')return;
  const ds=S.series[+si],D=ensureVol(ds);
  let ref=S.refDose>0?S.refDose:null;
  if(!ref){const pl=S.rt.plans,p=(ds.refPlan&&pl.find(x=>x.sop===ds.refPlan&&x.rx>0))||(D.forUid&&pl.find(x=>x.forUid===D.forUid&&x.rx>0))||pl.find(x=>x.rx>0);if(p)ref=p.rx;}
  const rois=[];structsFor(D).forEach(st=>st.rois.forEach(r=>{if(r.show)rois.push(r);}));
  if(!rois.length){setStatus('DVH için gösterilen bir yapı yok. RT sekmesinde yapı seçin.',true);return;}
  setStatus(`DVH hesaplanıyor: ${ds.desc||'RTDOSE'}`);await tick();
  const res=dvhFor(D,rois,2000,ref);
  let res2=null,ds2=null;const s2=$('#rtDose2').value;
  if(s2!==''&&s2!==si){ds2=S.series[+s2];setStatus(`DVH hesaplanıyor: ${ds2.desc||'RTDOSE'}`);await tick();res2=dvhFor(ensureVol(ds2),rois,2000,ref);}
  showDVH(res,ds,ref,res2,ds2);setStatus(`DVH hazır: ${res.length} yapı.`);
}
/* DVH'de gizlenen yapılar (yapı nesnesi); pencere kapanıp açılsa da korunur */
const dvhHide=new Set();
function showDVH(res,ds,ref,res2,ds2,pick,fast){
  if(pick&&dvhHide.has(pick.x.r))pick=null;
  dvhRes={res,ref,res2,ds,ds2,pick:pick||null};
  const vis=x=>!dvhHide.has(x.r);
  const cv=$('#dvhCv'),ctx=cv.getContext('2d'),W=cv.width,H=cv.height,L=56,B=40,R=14,T=14;
  const xmax=Math.max(...res.map(x=>x.max),...(res2||[]).map(x=>x.max),ref||0)*1.05||1;
  ctx.fillStyle='#05080a';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#26313a';ctx.fillStyle='#9aa7b2';ctx.font='12px sans-serif';ctx.lineWidth=1;
  for(let i=0;i<=10;i++){const y=T+(H-T-B)*i/10;ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(W-R,y);ctx.stroke();ctx.textAlign='right';ctx.fillText((100-i*10)+'%',L-6,y+4);}
  const st=xmax>40?10:xmax>15?5:xmax>6?2:xmax>2?.5:.1;
  for(let d=0;d<=xmax+1e-9;d+=st){const x=L+(W-L-R)*d/xmax;ctx.beginPath();ctx.moveTo(x,T);ctx.lineTo(x,H-B);ctx.stroke();ctx.textAlign='center';ctx.fillText(fmt(d),x,H-B+16);}
  ctx.textAlign='center';ctx.fillText(TX('Doz (Gy)'),L+(W-L-R)/2,H-6);
  ctx.save();ctx.translate(14,T+(H-T-B)/2);ctx.rotate(-Math.PI/2);ctx.fillText(TX('Hacim (%)'),0,0);ctx.restore();
  if(ref){const x=L+(W-L-R)*ref/xmax;ctx.strokeStyle='#ffffff55';ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(x,T);ctx.lineTo(x,H-B);ctx.stroke();ctx.setLineDash([]);}
  const curve=(x,dash)=>{ctx.strokeStyle=x.r.css;ctx.lineWidth=2;ctx.setLineDash(dash?[6,4]:[]);ctx.beginPath();
    for(let b=0;b<x.cum.length;b++){const d=(b+.5)*x.bw;if(d>xmax)break;const X=L+(W-L-R)*d/xmax,Y=T+(H-T-B)*(1-x.cum[b]/100);b?ctx.lineTo(X,Y):ctx.moveTo(X,Y);}ctx.stroke();ctx.setLineDash([]);};
  res.filter(vis).forEach(x=>curve(x,false));(res2||[]).filter(vis).forEach(x=>curve(x,true));
  ctx.fillStyle='#5c6b77';ctx.font='11px sans-serif';ctx.textAlign='right';ctx.fillText(signTx(),W-R-4,T+12);
  dvhRes.geo={L,B,R,T,W,H,xmax};if(pick)dvhPickDraw(ctx,pick);
  if(res2){ctx.fillStyle='#9aa7b2';ctx.fillText(`— A: ${ds.desc||'RTDOSE'}   - - B: ${ds2.desc||'RTDOSE'}`,W-R-4,T+28);}
  if(fast)return;   /* sürüklerken yalnız grafik yeniden çizilir */
  ctx.textAlign='left';
  const hd=['Yapı','Hacim (cm³)','Dmin','Dort','Dmaks','D98','D95','D50','D2'].map(TX);if(ref)hd.push(`V95% (${fmt(ref*.95)} Gy)`,`V100% (${fmt(ref)} Gy)`);
  const sets=S.rt.sets.filter(st=>st.rois.some(r=>res.some(x=>x.r===r))),setNo=x=>{const i=sets.findIndex(st=>st.rois.includes(x.r));return sets.length>1&&i>=0?` <span class="menuhint">S${i+1}</span>`:'';};
  const row=(x,tag)=>`<tr class="${vis(x)?'':'dvhoff'}"><td><input type="checkbox" data-dvh="${res.indexOf(x)>=0?res.indexOf(x):res.findIndex(z=>z.r===x.r)}" ${vis(x)?'checked':''} title="${esc(TX('Eğriyi göster ya da gizle'))}"><span class="sw" style="display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;background:${x.r.css}"></span>${esc(x.r.name)}${tag}${setNo(x)}</td><td>${x.cc.toFixed(2)}</td>${[x.min,x.mean,x.max,x.D98,x.D95,x.D50,x.D2].map(v=>`<td>${v.toFixed(2)}</td>`).join('')}${ref?`<td>${x.V95.toFixed(1)}%</td><td>${x.V100.toFixed(1)}%</td>`:''}</tr>`;
  let rows='';res.forEach(x=>{rows+=row(x,res2?' (A)':'');const y=res2&&res2.find(z=>z.r===x.r);if(y)rows+=row(y,' (B)');});
  $('#dvhTbl').innerHTML='<tr>'+hd.map(h=>`<th>${esc(h)}</th>`).join('')+'</tr>'+rows;
  /* yapı setleri: her set için onay kutusu (kısmi seçimde ara durum) ve tümünü göster/gizle */
  const redraw=()=>showDVH(res,ds,ref,res2,ds2,dvhRes&&dvhRes.pick);
  const box=$('#dvhSets');
  box.innerHTML=`<b>${esc(TX('Yapı setleri'))}:</b>`+sets.map((st,i)=>{const rr=res.filter(x=>st.rois.includes(x.r)),on=rr.filter(vis).length;
    return `<label><input type="checkbox" data-dset="${i}" ${on?'checked':''} ${on&&on<rr.length?'data-part="1"':''}> ${sets.length>1?'S'+(i+1)+': ':''}${esc(typeof stLabel==='function'?stLabel(st):(st.desc||st.label||'RTSTRUCT'))} (${on}/${rr.length})</label>`;}).join('')
    +`<button class="btn" type="button" id="dvhAllOn">${esc(TX('Tümünü göster'))}</button><button class="btn" type="button" id="dvhAllOff">${esc(TX('Tümünü gizle'))}</button>`;
  box.querySelectorAll('[data-part]').forEach(c=>c.indeterminate=true);
  box.querySelectorAll('[data-dset]').forEach(c=>c.onchange=()=>{const st=sets[+c.dataset.dset];res.forEach(x=>{if(st.rois.includes(x.r)){if(c.checked)dvhHide.delete(x.r);else dvhHide.add(x.r);}});redraw();});
  box.querySelector('#dvhAllOn').onclick=()=>{res.forEach(x=>dvhHide.delete(x.r));redraw();};
  box.querySelector('#dvhAllOff').onclick=()=>{res.forEach(x=>dvhHide.add(x.r));redraw();};
  $('#dvhTbl').querySelectorAll('[data-dvh]').forEach(c=>c.onchange=()=>{const x=res[+c.dataset.dvh];if(!x)return;if(c.checked)dvhHide.delete(x.r);else dvhHide.add(x.r);redraw();});
  $('#dvhSub').textContent=`${shortName(ds)}${ds2?' / '+shortName(ds2):''} · ${TX('Doz birimi Gy. D değerleri Gy, V değerleri yapı hacminin yüzdesi.')}${ref?'':' '+TX('V95% ve V100% için RT sekmesinde referans doz girin.')}`;
  renderConstraints();
  try{renderPlanIdx();}catch(_){}
  $('#dvhSub').textContent+=' '+TX('Bir yapının eğrisine tıklayın; basılı tutup sürükleyince o yapının değerleri eğri boyunca gösterilir.');
  $('#dvhSub').textContent+=' '+TX('Tablodaki kutularla yapıları tek tek, üstteki kutularla yapı setlerini açıp kapatabilirsiniz.');
  $('#dvhWin')._redraw=()=>showDVH(res,ds,ref,res2,ds2,dvhRes&&dvhRes.pick);
  $('#dvhWin').hidden=false;
}
/* DVH'de tıklanan noktanın karşılıkları: o dozdaki V (% ve cm³), o hacimdeki D */
function dvhPickDraw(ctx,pk){
  const {geo:{L,B,R,T,W,H,xmax}}=dvhRes,x=pk.x,d=pk.d,v=pk.v,X=L+(W-L-R)*d/xmax,Y=T+(H-T-B)*(1-v/100);
  ctx.save();ctx.strokeStyle='#ffd34d';ctx.lineWidth=1;ctx.setLineDash([3,3]);
  ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X,H-B);ctx.moveTo(L,Y);ctx.lineTo(X,Y);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle=x.r.css;ctx.beginPath();ctx.arc(X,Y,5,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();
  ctx.font='bold 13px sans-serif';const l1=`${x.r.name}${pk.tag}`;ctx.font='12px sans-serif';
  const l2=`${TX('Doz')} ${d.toFixed(2)} Gy`,l3=`${TX('Hacim')} ${v.toFixed(1)}% · ${(x.cc*v/100).toFixed(2)} cm³`;
  ctx.font='bold 13px sans-serif';const w1=ctx.measureText(l1).width;ctx.font='12px sans-serif';
  const tw=Math.max(w1,ctx.measureText(l2).width,ctx.measureText(l3).width)+20,th=62;
  let bx=X+12,by=Y-th-8;if(bx+tw>W-R)bx=X-12-tw;if(bx<L+2)bx=L+2;if(by<T+2)by=Y+10;if(by+th>H-B)by=H-B-th-2;
  ctx.fillStyle='rgba(5,8,10,.92)';ctx.strokeStyle=x.r.css;ctx.lineWidth=1.5;ctx.fillRect(bx,by,tw,th);ctx.strokeRect(bx,by,tw,th);
  ctx.textAlign='left';ctx.fillStyle=x.r.css;ctx.fillRect(bx+8,by+9,10,10);ctx.font='bold 13px sans-serif';ctx.fillStyle='#ffffff';ctx.fillText(l1,bx+24,by+18);
  ctx.font='12px sans-serif';ctx.fillStyle='#ffd34d';ctx.fillText(l2,bx+8,by+37);ctx.fillText(l3,bx+8,by+54);
  ctx.restore();
}
/* tıklanan noktaya en yakın eğri (yapı) seçilir; basılı tutup sürükleyince seçili yapının eğrisi üzerinde fareyle birlikte kayar */
const dvhXY=e=>{const cv=$('#dvhCv'),r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];};
function dvhCumAt(x,d){const f=d/x.bw-.5,b=Math.floor(f);if(b<0)return x.cum[0];if(b>=x.cum.length-1)return x.cum[x.cum.length-1]||0;const t=f-b;return x.cum[b]*(1-t)+x.cum[b+1]*t;}
let dvhDrag=null;
$('#dvhCv').addEventListener('pointerdown',e=>{
  if(!dvhRes||!dvhRes.geo||e.button>0)return;const cv=$('#dvhCv'),{L,B,R,T,W,H,xmax}=dvhRes.geo,[X,Y]=dvhXY(e);
  const all=[...dvhRes.res.map(x=>[x,dvhRes.res2?' (A)':'']),...(dvhRes.res2||[]).map(x=>[x,' (B)'])].filter(([x])=>!dvhHide.has(x.r));
  let best=null;
  all.forEach(([x,tag])=>{for(let b=0;b<x.cum.length;b++){const d=(b+.5)*x.bw;if(d>xmax)break;
    const px=L+(W-L-R)*d/xmax,py=T+(H-T-B)*(1-x.cum[b]/100),q=(px-X)*(px-X)+(py-Y)*(py-Y);if(!best||q<best.q)best={q,x,tag,d,v:x.cum[b]};}});
  /* yakın eğri yoksa ve zaten bir yapı seçiliyse: aynı yapıda o doza git; hiç seçim yoksa kutu kalkar */
  let pk=null;
  if(best&&best.q<=18*18)pk={x:best.x,tag:best.tag,d:best.d,v:best.v};
  else if(dvhRes.pick&&X>=L&&X<=W-R&&Y>=T&&Y<=H-B){const x=dvhRes.pick.x,d=Math.max(0,(X-L)/(W-L-R)*xmax);pk={x,tag:dvhRes.pick.tag,d,v:dvhCumAt(x,d)};}
  showDVH(dvhRes.res,dvhRes.ds,dvhRes.ref,dvhRes.res2,dvhRes.ds2,pk,true);
  if(pk){dvhDrag={x:pk.x,tag:pk.tag};try{cv.setPointerCapture(e.pointerId);}catch(_){} e.preventDefault();}
});
$('#dvhCv').addEventListener('pointermove',e=>{
  if(!dvhDrag||!dvhRes||!dvhRes.geo)return;const {L,R,W,xmax}=dvhRes.geo,[X]=dvhXY(e);
  const d=Math.min(xmax,Math.max(0,(X-L)/(W-L-R)*xmax));
  showDVH(dvhRes.res,dvhRes.ds,dvhRes.ref,dvhRes.res2,dvhRes.ds2,{x:dvhDrag.x,tag:dvhDrag.tag,d,v:dvhCumAt(dvhDrag.x,d)},true);
});
const dvhEnd=()=>{dvhDrag=null;};
$('#dvhCv').addEventListener('pointerup',dvhEnd);$('#dvhCv').addEventListener('pointercancel',dvhEnd);
$('#dvhBtn').onclick=()=>computeDVH().catch(err=>setStatus('DVH hesaplanamadı: '+err.message,true));
$('#dvhClose').onclick=()=>{$('#dvhWin').hidden=true;};
$('#dvhWin').addEventListener('click',e=>{if(e.target===$('#dvhWin'))$('#dvhWin').hidden=true;});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#dvhWin').hidden)$('#dvhWin').hidden=true;});
$('#dvhCopy').onclick=async()=>{
  if(!dvhRes)return;const {res,ref,res2}=dvhRes;
  const q=s=>`"${String(s).replace(/"/g,'""')}"`;
  const rows=['# '+SIGN.full+' · '+VER,'yapi,doz,hacim_cm3,dmin_gy,dort_gy,dmaks_gy,d98_gy,d95_gy,d50_gy,d2_gy'+(ref?',v95_yuzde,v100_yuzde':'')];
  const add=(L,tag)=>L.forEach(x=>rows.push([q(x.r.name),tag,x.cc.toFixed(3),...[x.min,x.mean,x.max,x.D98,x.D95,x.D50,x.D2].map(v=>v.toFixed(3)),...(ref?[x.V95.toFixed(2),x.V100.toFixed(2)]:[])].join(',')));
  add(res,'A');if(res2)add(res2,'B');
  const cr=constraintRows();if(cr.length){rows.push('','yapi,kisit,deger_a,sonuc_a,deger_b,sonuc_b');cr.forEach(c=>rows.push([q(c.name),q(c.text),c.a==null?'':c.a.toFixed(3),c.okA==null?'':c.okA?'uygun':'asim',c.b==null?'':c.b.toFixed(3),c.okB==null?'':c.okB?'uygun':'asim'].join(',')));}
  rows.push('','doz_gy,'+res.map(x=>q(x.r.name)).join(','));
  const n=res[0]?res[0].cum.length:0,stp=Math.max(1,Math.round(n/400));
  for(let b=0;b<n;b+=stp)rows.push([((b+.5)*res[0].bw).toFixed(3),...res.map(x=>x.cum[b].toFixed(2))].join(','));
  try{await navigator.clipboard.writeText(rows.join('\n'));setStatus('DVH tablosu panoya kopyalandı.');}
  catch(_){setStatus('Pano erişimi reddedildi. Metni kutudan elle kopyalayın.',true);}
};

/* --- doz farkı haritası (A − B), A ızgarasında --- */
$('#rtDiffBtn').onclick=async()=>{
  const a=$('#rtDoseSel').value,b=$('#rtDose2').value;if(a===''||b===''||a===b)return;
  const sa=S.series[+a],sb=S.series[+b],A=ensureVol(sa),Bv=ensureVol(sb);
  setStatus(TX('Doz farkı hesaplanıyor'));await tick();
  const {nx,ny,nz}=A,nxy=nx*ny,f=new Float32Array(nxy*nz);let mx=0;
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const q=k*nxy+j*nx+i,va=A.data[q]*A.slope+A.icpt,vb=doseAtPatient(Bv,vox2pat(A,i,j,k)),d=va-vb;f[q]=d;if(Math.abs(d)>mx)mx=Math.abs(d);
  }
  mx=mx||1;const slope=2*mx/65534,icpt=-mx,data=new Uint16Array(f.length);
  for(let i=0;i<f.length;i++)data[i]=Math.round((f[i]-icpt)/slope);
  const hist=new Uint32Array(65535);for(let i=0;i<data.length;i++)hist[data[i]]++;
  let mn=65535,mxi=0;for(let i=0;i<data.length;i++){if(data[i]<mn)mn=data[i];if(data[i]>mxi)mxi=data[i];}
  const vol=Object.assign({},A,{id:++volCounter,data,min:mn,max:mxi,slope,icpt,hist:hist.slice(mn,mxi+1),hmin:mn*slope+icpt,hmax:mxi*slope+icpt,mod:'DOSEDIFF',units:'Gy',wc:null,ww:null,lut:null,lutKey:'',sliceTags:A.sliceTags});
  const desc=`${TX('Doz farkı')} (A−B)`;
  const s={key:'diff'+vol.id,name:`DOSEDIFF · ${desc}`,desc,snum:0,n:nz,entries:null,vol,markers:[],mod:'DOSEDIFF',color:false};
  S.series.push(s);refreshSeriesList();
  const base=S.series.find(x=>isAnat(x.mod)&&!x.color&&(!x.vol||!x.vol.forUid||x.vol.forUid===A.forUid));
  if(base){goMPR(base);setOverlay(s);}
  setStatus(`${desc}: ${TX('en büyük fark')} ${fmt(mx)} Gy`);renderRT();
};

/* --- doz kısıtları --- */
const DC_DEFAULT=[
 {lab:'PTV',pat:'ptv',m:'D',x:95,op:'>=',v:95,u:'%Rx'},{lab:'PTV',pat:'ptv',m:'D',x:2,op:'<=',v:107,u:'%Rx'},
 {lab:'Omurilik',pat:'omurilik|spinal|cord|medulla',m:'Dmax',op:'<',v:45,u:'Gy'},
 {lab:'Beyin sapı',pat:'beyin ?sap|brain ?stem|brainstem',m:'Dmax',op:'<',v:54,u:'Gy'},
 {lab:'Akciğer',pat:'akci[gğ]er|lung',m:'V',x:20,op:'<',v:30,u:'%'},{lab:'Akciğer',pat:'akci[gğ]er|lung',m:'Dmean',op:'<',v:20,u:'Gy'},{lab:'Akciğer',pat:'akci[gğ]er|lung',m:'V',x:5,op:'<',v:65,u:'%'},
 {lab:'Kalp',pat:'kalp|heart|cardi',m:'Dmean',op:'<',v:26,u:'Gy'},{lab:'Kalp',pat:'kalp|heart|cardi',m:'V',x:25,op:'<',v:10,u:'%'},
 {lab:'Özofagus',pat:'[öo]zofag|oesophag|esophag',m:'Dmean',op:'<',v:34,u:'Gy'},
 {lab:'Böbrek',pat:'b[öo]brek|kidney|renal',m:'Dmean',op:'<',v:18,u:'Gy'},
 {lab:'Karaciğer',pat:'karaci[gğ]er|liver|hepar',m:'Dmean',op:'<',v:30,u:'Gy'},
 {lab:'Parotis',pat:'parot',m:'Dmean',op:'<',v:26,u:'Gy'},
 {lab:'Rektum',pat:'rekt|rect',m:'V',x:50,op:'<',v:50,u:'%'},{lab:'Rektum',pat:'rekt|rect',m:'V',x:60,op:'<',v:35,u:'%'},{lab:'Rektum',pat:'rekt|rect',m:'V',x:70,op:'<',v:20,u:'%'},
 {lab:'Mesane',pat:'mesane|bladder|vesic',m:'V',x:65,op:'<',v:50,u:'%'},{lab:'Mesane',pat:'mesane|bladder|vesic',m:'V',x:70,op:'<',v:35,u:'%'},{lab:'Mesane',pat:'mesane|bladder|vesic',m:'V',x:80,op:'<',v:15,u:'%'},
 {lab:'Femur başı',pat:'femur|femoral',m:'V',x:50,op:'<',v:5,u:'%'},
 {lab:'Optik sinir / kiazma',pat:'optik|optic|kiazma|chiasm',m:'Dmax',op:'<',v:55,u:'Gy'},
 {lab:'Lens',pat:'lens',m:'Dmax',op:'<',v:7,u:'Gy'},
 {lab:'Koklea',pat:'koklea|cochlea',m:'Dmean',op:'<',v:45,u:'Gy'},
 {lab:'Larenks',pat:'larenks|larynx',m:'Dmean',op:'<',v:44,u:'Gy'},
 {lab:'Mandibula',pat:'mandib',m:'Dmax',op:'<',v:70,u:'Gy'}
];
let DC=null;
function loadDC(){try{const j=JSON.parse(localStorage.getItem('dicomConstraints')||'null');if(Array.isArray(j)&&j.every(c=>c&&c.pat&&c.m))return j;}catch(_){}return DC_DEFAULT.map(c=>Object.assign({},c));}
function saveDC(){try{localStorage.setItem('dicomConstraints',JSON.stringify(DC));}catch(_){}}
DC=loadDC();
function dcText(c){
  const op={'<':'<','<=':'≤','>':'>','>=':'≥'}[c.op]||c.op,val=`${fmt(c.v)} ${c.u==='%Rx'?TX('% reçete'):c.u}`;
  switch(c.m){
    case 'Dmax':return `Dmax ${op} ${val}`;case 'Dmean':return `${TX('Dort')} ${op} ${val}`;case 'Dmin':return `Dmin ${op} ${val}`;
    case 'D':return `D${fmt(c.x)}% ${op} ${val}`;case 'Dcc':return `D${fmt(c.x)}cm³ ${op} ${val}`;
    case 'V':return `V${fmt(c.x)}Gy ${op} ${val}`;case 'Vrx':return `V${fmt(c.x)}%${TX('reçete')} ${op} ${val}`;
    case 'CV':return `CV(<${fmt(c.x)}Gy) ${op} ${val}`;
  }
  return c.m;
}
function dcEval(c,x,ref){
  const needRef=c.u==='%Rx'||c.m==='Vrx';if(needRef&&!ref)return {val:null,ok:null,why:TX('referans doz gerekli')};
  let val;
  switch(c.m){
    case 'Dmax':val=x.max;break;case 'Dmean':val=x.mean;break;case 'Dmin':val=x.min;break;
    case 'D':val=x.Dx(c.x);break;case 'Dcc':val=x.cc>0?x.Dx(Math.min(100,c.x/x.cc*100)):null;break;
    case 'V':val=c.u==='cm³'?x.Vd(c.x)*x.cc/100:x.Vd(c.x);break;case 'Vrx':val=x.Vd(ref*c.x/100);break;
    case 'CV':val=Math.max(0,x.cc*(1-x.Vd(c.x)/100));break;
  }
  if(val==null)return {val:null,ok:null,why:''};
  let lim=c.v;if(c.u==='%Rx')lim=ref*c.v/100;
  let shown=val;if(c.u==='%Rx'&&(c.m==='Dmax'||c.m==='Dmean'||c.m==='Dmin'||c.m==='D'||c.m==='Dcc'))shown=val;
  const ok=c.op==='<'?val<lim:c.op==='<='?val<=lim+1e-9:c.op==='>'?val>lim:val>=lim-1e-9;
  return {val:shown,ok,lim};
}
function constraintRows(){
  if(!dvhRes)return [];const {res,res2,ref}=dvhRes,out=[];
  DC.forEach((c,ci)=>{
    let re;try{re=new RegExp(c.pat,'i');}catch(_){return;}
    res.forEach(x=>{
      if(!re.test(x.r.name))return;
      if(c.lab!=='PTV'&&c.pat.charAt(0)!=='^'&&/ptv|ctv|gtv/i.test(x.r.name))return;
      const a=dcEval(c,x,ref),y=res2&&res2.find(z=>z.r===x.r),b=y?dcEval(c,y,ref):null;
      out.push({ci,name:x.r.name,text:dcText(c),a:a.val,okA:a.ok,whyA:a.why,b:b?b.val:null,okB:b?b.ok:null,unit:(c.m==='V'||c.m==='Vrx')?(c.u==='cm³'?'cm³':'%'):'Gy'});
    });
  });
  return out;
}
function renderConstraints(){
  const tb=$('#dcTbl');if(!tb)return;const rows=constraintRows(),two=!!(dvhRes&&dvhRes.res2);
  const mark=ok=>ok==null?'<td class="dcna">–</td>':ok?`<td class="dcok">✓ ${esc(TX('Uygun'))}</td>`:`<td class="dcno">✗ ${esc(TX('Aşıldı'))}</td>`;
  const hd=two?['Yapı','Kısıt','Değer (A)','Sonuç (A)','Değer (B)','Sonuç (B)'].map(TX):['Yapı','Kısıt','Değer','Sonuç'].map(TX);
  tb.innerHTML='<tr>'+hd.map(h=>`<th>${esc(h)}</th>`).join('')+'<th></th></tr>'+(rows.length?rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.text)}</td><td>${r.a==null?esc(r.whyA||'–'):r.a.toFixed(2)+' '+r.unit}</td>${mark(r.okA)}${two?`<td>${r.b==null?'–':r.b.toFixed(2)+' '+r.unit}</td>${mark(r.okB)}`:''}<td><button class="btn dcdel" data-ci="${r.ci}" type="button" aria-label="${esc(TX('Kısıtı sil'))}" title="${esc(TX('Kısıtı sil'))}">×</button></td></tr>`).join(''):`<tr><td colspan="${two?7:5}">${esc(TX('Yapı adlarıyla eşleşen kısıt yok. Aşağıdan kısıt ekleyin.'))}</td></tr>`);
  tb.querySelectorAll('.dcdel').forEach(b=>b.onclick=()=>{DC.splice(+b.dataset.ci,1);saveDC();renderConstraints();});
  const sel=$('#dcRoi');if(sel&&dvhRes){const cur=sel.value;sel.innerHTML='';dvhRes.res.forEach(x=>sel.add(new Option(x.r.name,x.r.name)));if([...sel.options].some(o=>o.value===cur))sel.value=cur;}
}
$('#dcAdd').onclick=()=>{
  const nm=$('#dcRoi').value;if(!nm)return;
  const m=$('#dcM').value,x=parseFloat($('#dcX').value),v=parseFloat($('#dcV').value);
  if(!Number.isFinite(v)||((m==='D'||m==='Dcc'||m==='V'||m==='Vrx')&&!Number.isFinite(x))){setStatus('Kısıt için değerleri girin.',true);return;}
  const u=$('#dcU').value;
  DC.push({lab:nm,pat:'^'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$',m,x:Number.isFinite(x)?x:null,op:$('#dcOp').value,v,u});
  saveDC();renderConstraints();
};
$('#dcReset').onclick=()=>{DC=DC_DEFAULT.map(c=>Object.assign({},c));saveDC();renderConstraints();};
$('#dcM').onchange=()=>{const m=$('#dcM').value;$('#dcX').disabled=!(m==='D'||m==='Dcc'||m==='V'||m==='Vrx'||m==='CV');const u=$('#dcU');
  [...u.options].forEach(o=>{o.disabled=(m==='V'||m==='Vrx')?!(o.value==='%'||o.value==='cm³'):!(o.value==='Gy'||o.value==='%Rx');});if(u.selectedOptions[0].disabled)u.value=(m==='V'||m==='Vrx')?'%':'Gy';};

/* --- PET: küre içinde PERCIST SUVpeak (1 cm³, r = 6,2 mm), MTV ve TLG --- */
function petSphere(sp,vol){
  let P=null,M=null;
  if(isPET(vol.mod))P=vol;else if(S.ov&&isPET(S.ov.vol.mod)){P=S.ov.vol;M=S.ov.M;}
  if(!P)return null;
  const c=sp.c,pc=M?[0,1,2].map(r=>M[r][0]*c[0]+M[r][1]*c[1]+M[r][2]*c[2]+M[r][3]):c.slice();
  const di=Math.ceil(sp.r/P.sx)+1,dj=Math.ceil(sp.r/P.sy)+1,dk=Math.ceil(sp.r/P.sz)+1,pts=[];
  const nxy=P.nx*P.ny,sl=P.slope,ic=P.icpt,pd=P.data;
  for(let k=Math.max(0,Math.floor(pc[2]-dk));k<=Math.min(P.nz-1,Math.ceil(pc[2]+dk));k++)
    for(let j=Math.max(0,Math.floor(pc[1]-dj));j<=Math.min(P.ny-1,Math.ceil(pc[1]+dj));j++)
      for(let i=Math.max(0,Math.floor(pc[0]-di));i<=Math.min(P.nx-1,Math.ceil(pc[0]+di));i++){
        const x=(i-pc[0])*P.sx,y=(j-pc[1])*P.sy,z=(k-pc[2])*P.sz;if(x*x+y*y+z*z>sp.r*sp.r)continue;
        pts.push([i,j,k,pd[k*nxy+j*P.nx+i]*sl+ic]);
      }
  if(!pts.length)return null;
  let mx=-Infinity;pts.forEach(p=>{if(p[3]>mx)mx=p[3];});
  /* PERCIST 1 cm³ sabit küre (r = 6,2035 mm), merkez noktasıyla (kısmi hacim ağırlıksız), en sıcak voksellerde aranır */
  const R_PEAK=6.203504908994001,R2=R_PEAK*R_PEAK;
  const pi=Math.floor(R_PEAK/P.sx),pj=Math.floor(R_PEAK/P.sy),pk=Math.floor(R_PEAK/P.sz),kern=[];
  for(let ok=-pk;ok<=pk;ok++)for(let oj=-pj;oj<=pj;oj++)for(let oi=-pi;oi<=pi;oi++){
    const dx=oi*P.sx,dy=oj*P.sy,dz=ok*P.sz;if(dx*dx+dy*dy+dz*dz<=R2)kern.push([oi,oj,ok]);
  }
  if(!kern.length)kern.push([0,0,0]);
  const sorted=pts.slice().sort((a,b)=>b[3]-a[3]);
  const hotCut=mx*0.85;
  let cands=sorted.filter(p=>p[3]>=hotCut);
  if(cands.length<Math.min(32,sorted.length))cands=sorted.slice(0,32);
  if(cands.length>256)cands=cands.slice(0,256);
  let peak=-Infinity,peakN=0;
  for(const [ci,cj,ck] of cands){
    let s=0,cnt=0;
    for(const [oi,oj,ok] of kern){
      const xi=ci+oi,yj=cj+oj,zk=ck+ok;
      if(xi<0||xi>=P.nx||yj<0||yj>=P.ny||zk<0||zk>=P.nz)continue;
      s+=pd[zk*nxy+yj*P.nx+xi]*sl+ic;cnt++;
    }
    if(cnt){const m=s/cnt;if(m>peak){peak=m;peakN=cnt;}}
  }
  const suv=P.units==='SUVbw'||/suv/i.test(P.units||'');
  const thr=S.mtvMode==='s25'?2.5:mx*(S.mtvMode==='p50'?.5:.4);
  const voiVol=(4/3)*Math.PI*sp.r*sp.r*sp.r/1000;
  if(S.mtvMode==='s25'&&!suv)return {max:mx,peak:peak>-1e8?peak:null,peakN,suv,mtv:null,mean:null,tlg:null,thr,mode:S.mtvMode,small:voiVol<1};
  if(S.mtvMode!=='s25'&&!(mx>0))return {max:mx,peak:peak>-1e8?peak:null,peakN,suv,mtv:0,mean:0,tlg:suv?0:null,thr,mode:S.mtvMode,small:true};
  let n=0,sum=0;pts.forEach(p=>{if(p[3]>=thr){n++;sum+=p[3];}});
  const vv=P.sx*P.sy*P.sz/1000,mtv=n*vv,mean=n?sum/n:0;
  const small=(mtv<1)||(voiVol<1);
  return {max:mx,peak:peak>-1e8?peak:null,peakN,suv,mtv,mean,tlg:suv?mtv*mean:null,thr,mode:S.mtvMode,small};
}
function petText(p){
  if(!p)return '';
  const parts=[];
  if(p.peak!=null)parts.push(`${p.suv?'SUVpeak':'Peak (1 cm³)'} ${p.peak.toFixed(2)}${p.small?' (<1 cm³)':''}`);
  if(p.mtv!=null)parts.push(`MTV ${p.mtv.toFixed(2)} cm³ (${p.mode==='s25'?'SUV ≥ 2,5':(p.mode==='p50'?'%50':'%40')+' SUVmax'})`);
  if(p.tlg!=null)parts.push(`TLG ${p.tlg.toFixed(1)}`);
  return parts.length?' · '+parts.join(' · '):'';
}
$('#mtvMode').onchange=e=>{S.mtvMode=e.target.value;if(S.cur)renderRulers();requestRender();};

/* --- hasta bilgisi ve gizleme --- */
function patInfo(s){
  if(!s||!s.vol||!s.vol.sliceTags||!s.vol.sliceTags[0])return null;
  const t=s.vol.sliceTags[0],g=k=>{const e=t.get(k);return e&&e.v&&e.v[0]?String(e.v[0]).trim():'';};
  const dt=d=>/^\d{8}$/.test(d)?`${d.slice(6,8)}.${d.slice(4,6)}.${d.slice(0,4)}`:d;
  const name=g(0x00100010).replace(/\^+/g,' ').trim(),id=g(0x00100020),bd=dt(g(0x00100030)),sd=dt(g(0x00080020));
  if(!name&&!id&&!sd)return null;
  return {name,id,bd,sd};
}
function drawPatInfo(ctx,s,W,H,dpr){
  if(S.hideNames)return;const p=patInfo(s);if(!p||W/dpr<220)return;
  const l1=[p.name,p.id].filter(Boolean).join(' · '),l2=[p.bd?TX('Doğum')+' '+p.bd:'',p.sd?TX('Çekim')+' '+p.sd:''].filter(Boolean).join(' · ');
  ctx.save();ctx.font=`${11*dpr}px "IBM Plex Mono",monospace`;ctx.textAlign='left';
  if(l1)labelAt(ctx,l1,8*dpr,16*dpr,'#e8eef3',dpr);if(l2)labelAt(ctx,l2,8*dpr,32*dpr,'#b8c4ce',dpr);
  ctx.restore();
}
function setHideNames(h,init){
  S.hideNames=!!h;try{localStorage.setItem('dicomHideNames',h?'1':'0');}catch(_){}
  const b=$('#phiBtn');b.setAttribute('aria-pressed',S.hideNames);b.textContent=TX(S.hideNames?'Adları göster':'Adları gizle');
  const c=$('#hidePHI');/* açılışta etiket kutusunun varsayılanı (işaretli) korunur; kullanıcı düğmeye basınca kutu düğmeyle eşlenir */
  if(c)c.checked=init?(S.hideNames||c.checked):S.hideNames;
  renderTags();requestRender();try{renderStudies();}catch(_){}
  const cw=$('#cdWin');if(cw&&!cw.hidden&&cw._redraw)cw._redraw();
}
$('#phiBtn').onclick=()=>setHideNames(!S.hideNames);

/* --- PNG ve rapor --- */
function snapshot(){
  const cvs=S.mode==='grid'?[...document.querySelectorAll('#grid canvas')]:VIEWS.map(v=>v.cv);
  const box=(S.mode==='grid'?$('#grid'):$('#views')).getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2),head=30*dpr,foot=22*dpr;
  const out=document.createElement('canvas');out.width=Math.round(box.width*dpr);out.height=Math.round(box.height*dpr)+head+foot;
  const x=out.getContext('2d');x.fillStyle='#0d1013';x.fillRect(0,0,out.width,out.height);
  cvs.forEach(c=>{const r=c.getBoundingClientRect();if(!r.width||!r.height)return;x.drawImage(c,Math.round((r.left-box.left)*dpr),head+Math.round((r.top-box.top)*dpr),Math.round(r.width*dpr),Math.round(r.height*dpr));});
  x.fillStyle='#e8eef3';x.font=`${13*dpr}px sans-serif`;x.textBaseline='middle';
  const os=outSeries(),p=!S.hideNames&&os?patInfo(os):null;
  x.fillText([os?shortName(os):'',p&&p.name?p.name:'',p&&p.sd?p.sd:''].filter(Boolean).join('  ·  '),10*dpr,head/2);
  x.fillStyle='#7f8d98';x.font=`${11*dpr}px sans-serif`;x.fillText(`${signTx()} · ${VER} · ${new Date().toLocaleString()}`,10*dpr,out.height-foot/2);
  return out;
}
/* blob adresi indirme başladıktan sonra serbest bırakılır (büyük ZIP bellekte kalmasın) */
function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();},100);if(/^blob:/.test(url))setTimeout(()=>{try{URL.revokeObjectURL(url);}catch(_){}},60000);}
/* çıktı başlığındaki seri: ızgarada seçili kutunun serisi (boş kutuda yok), 3 kesitte açık seri */
const outSeries=()=>S.mode==='grid'?(typeof curSeries==='function'?curSeries():null):S.cur;
const stamp=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return `${z(d.getDate())}.${z(d.getMonth()+1)}.${d.getFullYear()}_${z(d.getHours())}.${z(d.getMinutes())}`;};
$('#pngBtn').onclick=()=>{
  try{const c=snapshot();download(c.toDataURL('image/png'),`DICOM_${stamp()}.png`);setStatus(TX('Görüntü PNG olarak kaydedildi.'));}
  catch(err){setStatus(TX('Görüntü kaydedilemedi: ')+err.message,true);}
};
$('#repBtn').onclick=()=>{
  try{
    const img=snapshot().toDataURL('image/png'),s=outSeries(),p=!S.hideNames&&s?patInfo(s):null;
    const T_=t=>esc(TX(t)),tbl=(h,rows)=>rows.length?`<table><tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`:'';
    let body=`<h1>${T_('DICOM GÖRÜNTÜLEYİCİ')} · ${T_('Rapor')}</h1><p class="m">${esc(new Date().toLocaleString())}${s?' · '+esc(shortName(s)):''}</p>`;
    if(p)body+=`<p>${esc([p.name,p.id,p.bd?TX('Doğum')+' '+p.bd:'',p.sd?TX('Çekim')+' '+p.sd:''].filter(Boolean).join(' · '))}</p>`;
    body+=`<img src="${img}" alt="">`;
    if(s&&S.mode==='mpr'){
      const vol=s.vol;
      body+=tbl([TX('İşaretler'),TX('Konum'),TX('Değer')],(s.markers||[]).map(m=>[m.name,`${m.c.join(', ')}`,fmt(volAt(vol,m.c))+unitOf(vol)]));
      body+=tbl([TX('Ölçümler'),''],[...(s.rulers||[]).map((r,i)=>[`${i+1}`,rulerText(r.id,vol,r)]),...(s.rois||[]).map((r,i)=>[`${TX('Elips')} ${i+1}`,r.st?r.st.area.toFixed(1)+' mm² · '+statText(r.st,vol):'']),...(s.vois||[]).map((v,i)=>[`${TX('Küre')} ${i+1}`,v.st?v.st.vol.toFixed(2)+' cm³ · '+statText(v.st,vol)+petText(v.st.pet):''])]);
      body+=tbl([TX('Açı'),''],(s.angs||[]).map(o=>{const g=geo[o.id](vol),x=o.type==='ang'?angle3(g,...o.pts):angleCobb(g,...o.pts);return [o.type==='ang'?TX('Açı'):'Cobb',`${x==null?'–':x.toFixed(1)+'°'} · ${TX(VIEWS.find(q=>q.id===o.id).name)} · ${TX('kesit '+(o.depth+1))}`];}));
      body+=tbl(['RECIST',''],(s.recs||[]).map(o=>{const g=geo[o.id](vol);return [o.name,`${mmFmt(vol,lenMM(g,o.long[0],o.long[1]))}${o.short?' × '+mmFmt(vol,lenMM(g,o.short[0],o.short[1])):''} · ${TX(VIEWS.find(q=>q.id===o.id).name)} · ${TX('kesit '+(o.depth+1))}`];}));
      body+=tbl([TX('Hacim'),''],(s.grows||[]).map(o=>[growName(o),growText(o)]));
      body+=tbl([TX('Omur'),''],spineSorted(s).map(o=>[o.name,`${TX('kesit '+(o.c[2]+1))} · ${o.c.join(', ')}`]));
      body+=tbl([TX('Not'),''],(s.notes||[]).filter(o=>o.text).map(o=>[`${TX(VIEWS.find(q=>q.id===o.id).name)} · ${TX('kesit '+(o.depth+1))}`,o.text]));
    }
    {const rr=recistRows();if(rr.length>1||(rr.length===1&&rr[0].n))body+=`<h2>${T_('Lezyon takibi (RECIST 1.1)')}</h2>`+tbl([TX('Tetkik'),TX('Lezyon'),TX('Uzun çap toplamı'),TX('Başlangıca göre'),TX('En düşüğe göre'),TX('Sonuç')],rr.map(r=>[(r.date?r.date+' · ':'')+shortName(r.s),String(r.n),r.sum.toFixed(1)+(r.mm?' mm':' px'),r.chB==null?'–':(r.chB>0?'+':'')+r.chB.toFixed(1)+' %',r.chN==null?'–':(r.chN>0?'+':'')+r.chN.toFixed(1)+' %',r.res]));}
    if(S.keys&&S.keys.length)body+=`<h2>${T_('Anahtar görüntüler')}</h2>`+S.keys.map((k,i)=>`<p class="m">${i+1}. ${esc(keyName(k))}</p><img src="${k.img}" alt="">`).join('');
    if(dvhRes){
      body+=`<h2>${T_('Doz-hacim histogramı (DVH)')}</h2><img src="${$('#dvhCv').toDataURL('image/png')}" alt=""><div>${$('#dvhTbl').outerHTML}</div><h2>${T_('Doz kısıtları')}</h2><div>${$('#dcTbl').outerHTML}</div>`+($('#piBox')&&$('#piBox').querySelector('table')?$('#piBox').outerHTML:'');
    }
    if(S.rt.plans.length)body+=`<h2>${T_('Plan')}</h2>${$('#planBox').innerHTML}`;
    body+=`<p class="m">${esc(signTx())} · ${esc(VER)} · ${T_('Tanı amaçlı değildir.')}</p>`;
    const html=`<!doctype html><html lang="${LANG}" dir="${document.documentElement.dir||'ltr'}"><head><meta charset="utf-8"><meta name="author" content="${esc(SIGN.full)}"><title>${T_('Rapor')}</title><style>body{font:13px/1.45 sans-serif;margin:18px;color:#111}h1{font-size:18px;margin:0}h2{font-size:15px;margin:18px 0 6px}img{max-width:100%;border:1px solid #ccc;margin:8px 0}table{border-collapse:collapse;margin:6px 0;font-size:12px}td,th{border:1px solid #bbb;padding:3px 6px;text-align:left}.m{color:#555}.dcok{color:#0a7a2f;font-weight:600}.dcno{color:#b00020;font-weight:600}button{display:none}</style></head><body>${body}</body></html>`;
    const w=window.open('','_blank');
    if(w){w.document.open();w.document.write(html);w.document.close();setTimeout(()=>{try{w.focus();w.print();}catch(_){}},400);setStatus(TX('Rapor açıldı. PDF için yazdır penceresinde PDF olarak kaydet seçin.'));}
    else{download(URL.createObjectURL(new Blob([html],{type:'text/html'})),`DICOM_rapor_${stamp()}.html`);setStatus(TX('Açılır pencere engellendi. Rapor HTML dosyası olarak indirildi.'));}
  }catch(err){setStatus(TX('Rapor oluşturulamadı: ')+err.message,true);}
};

/* --- kalem için klavye: Ctrl/Cmd + Z son çizimi geri alır --- */
addEventListener('keydown',e=>{
  if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&penUndo.length){e.preventDefault();$('#undoPenBtn').click();}
});
setHideNames(S.hideNames,true);
/* loadSample() en sonda p3d_update.js içinde çağrılır (tüm parçalar yüklendikten sonra) */
