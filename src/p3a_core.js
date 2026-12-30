/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- Görüntüleyici: durum, düzen, çizim ---------- */
const $=s=>document.querySelector(s);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const S={cur:null,series:[],c:[0,0,0],ww:400,wl:40,gamma:1,curve:'linear',sharp:0,filtMode:'none',colorbar:true,cmap:'gray',cmapRev:0,invert:false,tool:'cross',active:'ax',main:'ax',full:false,closed:[],angles:false,angDev:'varian',
  slab:0,slabMode:'avg',doseMode:'wash',refDose:0,ov:null,ovCmap:'fire',ovA:.55,ovLo:0,ovHi:1,ovOff:[0,0,0],fusMode:'blend',curtainX:.5,chkSize:32,offs:{},mode:'mpr',lastGrid:null,
  grid:{r:2,c:2,cells:[],sel:0,sync:true,sameScale:false}};
const VIEWS=[{id:'ax',name:'Aksiyel',hex:'#4cc2b0',d:2},{id:'co',name:'Koronal',hex:'#7aa2ff',d:1},{id:'sa',name:'Sagittal',hex:'#e58fc0',d:0}];
const HEX={ax:'#4cc2b0',co:'#7aa2ff',sa:'#e58fc0'},MARK='#f2b84b';
const CROSS={ax:[HEX.sa,HEX.co],co:[HEX.sa,HEX.ax],sa:[HEX.co,HEX.ax]}; /* [dikey çizgi, yatay çizgi] */
const geo={ax:v=>({w:v.nx,h:v.ny,pw:v.sx,ph:v.sy}),co:v=>({w:v.nx,h:v.nz,pw:v.sx,ph:v.sz}),sa:v=>({w:v.ny,h:v.nz,pw:v.sy,ph:v.sz})};
const toUV=(id,c,v)=>id==='ax'?[c[0],c[1]]:id==='co'?[c[0],v.nz-1-c[2]]:[c[1],v.nz-1-c[2]];
const fromUV=(id,u,w,c,v)=>id==='ax'?[u,w,c[2]]:id==='co'?[u,c[1],v.nz-1-w]:[c[0],u,v.nz-1-w];
const dimsOf=v=>[v.nx,v.ny,v.nz];

/* --- panelleri kur --- */
const viewsEl=$('#views');
VIEWS.forEach(v=>{
  viewsEl.insertAdjacentHTML('beforeend',`<section class="pane mini" id="pane-${v.id}"><div class="ph"><span class="dot" style="background:${v.hex}"></span><h2>${v.name}</h2><span class="sl" id="sl-${v.id}"></span></div><div class="cvw" id="cw-${v.id}"><canvas id="cv-${v.id}" aria-label="${v.name} kesit"></canvas><button class="mx" id="mx-${v.id}" type="button"></button></div><input class="slice" type="range" id="rg-${v.id}" min="0" max="0" value="0" aria-label="${v.name} kesit numarası"></section>`);
  Object.assign(v,{cv:$('#cv-'+v.id),zoom:1,panx:0,pany:0,key:'',dpr:1,g:null,off:document.createElement('canvas')});
  v.ctx=v.cv.getContext('2d');v.octx=v.off.getContext('2d');
  new ResizeObserver(()=>{const r=$('#cw-'+v.id).getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);v.dpr=d;v.cv.width=Math.max(1,Math.round(r.width*d));v.cv.height=Math.max(1,Math.round(r.height*d));requestRender();}).observe($('#cw-'+v.id));
});

/* --- düzen: büyük ana görünüm (2) + sağda küçük iki görünüm (1) --- */
const EXPAND='<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2h4v4M6 14H2v-4M14 2L9.5 6.5M2 14l4.5-4.5"/></svg>';
const SHRINK='<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6h-4V2M2 10h4v4M10 6l4-4M6 10l-4 4"/></svg>';
function layout(){
  const single=!!(S.cur&&S.cur.vol.nz<2);
  if(single)S.main='ax';
  $('#views').classList.toggle('full',S.full||single);
  VIEWS.forEach(v=>{
    const main=v.id===S.main,p=$('#pane-'+v.id),b=$('#mx-'+v.id);
    p.classList.toggle('main',main);p.classList.toggle('mini',!main);
    b.hidden=single;b.innerHTML=main&&S.full?SHRINK:EXPAND;
    b.title=b.ariaLabel=main?(S.full?'Küçült':'Tam genişlik'):'Büyüt';
    v.panx=0;v.pany=0;
  });
  S.active=S.main;if(typeof syncPlanHud==='function')syncPlanHud();requestRender();
}
VIEWS.forEach(v=>{$('#mx-'+v.id).onclick=()=>{if(v.id===S.main)S.full=!S.full;else{S.main=v.id;S.full=false;}layout();};});

/* --- çizim --- */
let raf=0;
const requestRender=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;renderAll();});};
function ensureLUT(vol){
  const key=`${S.ww}|${S.wl}|${S.invert}|${S.gamma}|${S.curve}|${S.cmap}|${S.cmapRev}`;if(vol.lutKey===key)return;
  const n=vol.max-vol.min+1;
  if(!vol.lutG||vol.lutG.length!==n){vol.lutG=new Uint8Array(n);vol.lut=new Uint32Array(n);}
  const lo=S.wl-S.ww/2,inv=S.invert!==vol.mono1,cm=getCmap(S.cmap),crv=S.curve||'linear',gm=S.gamma;
  for(let i=0;i<n;i++){
    let t=((i+vol.min)*vol.slope+vol.icpt-lo)/S.ww;t=t<0?0:t>1?1:t;
    if(crv!=='linear'||gm!==1)t=applyCurve(t,crv,gm);
    let g=Math.round(t*255);if(inv)g=255-g;
    vol.lutG[i]=g;vol.lut[i]=cm[g];
  }
  vol.lutKey=key;
}
/* Doz eşiği (S.doseQ) için mavi → turkuaz → yeşil → sarı → kırmızı gradyan LUT (256 renk) */
const DOSE_Q_LUT=(()=>{
  const stops=[[0,24,96,255],[.25,0,210,255],[.5,40,220,80],[.75,255,220,20],[1,255,28,28]];
  const a=new Uint32Array(256);
  for(let i=0;i<256;i++){
    const t=i/255;let s=0;while(s<stops.length-2&&t>stops[s+1][0])s++;
    const [t0,r0,g0,b0]=stops[s],[t1,r1,g1,b1]=stops[s+1],f=(t-t0)/Math.max(1e-9,t1-t0);
    a[i]=0xFF000000|(((b0+(b1-b0)*f)|0)<<16)|(((g0+(g1-g0)*f)|0)<<8)|((r0+(r1-r0)*f)|0);
  }
  return a;
})();
const ovKey=()=>S.ov?`${S.ov.vol.id}|${S.ovLo}|${S.ovHi}|${S.ovA}|${S.ovCmap}|${S.cmapRev}|${S.ovOff}|${S.doseMode}|${S.refDose}|${S.doseQ}|${S.fusMode}|${S.curtainX}|${S.chkSize}`:'';
function blendOverlay(v,vol,g,px){
  const O=S.ov.vol,M=S.ov.M;
  const {bi,ui,wi,bj,uj,wj,bk,uk,wk}=planeMap(v,vol);
  const co=r=>[M[r][0]*ui+M[r][1]*uj+M[r][2]*uk,M[r][0]*wi+M[r][1]*wj+M[r][2]*wk,M[r][0]*bi+M[r][1]*bj+M[r][2]*bk+M[r][3]];
  const [xu,xw,xb]=co(0),[yu,yw,yb]=co(1),[zu,zw,zb]=co(2);
  const lo=S.ovLo,rng=Math.max(1e-9,S.ovHi-S.ovLo),cm=getCmap(S.ovCmap),a0=S.ovA,sl=O.slope,ic=O.icpt;
  const fMode=S.fusMode||'blend',cutU=Math.round((S.curtainX??.5)*g.w),chkN=Math.max(4,S.chkSize||32);
  const ovGray=isAnat(O.mod)&&fMode!=='blend';
  const gCm=ovGray?getCmap('gray'):cm;
  /* S.doseQ (Gy): girilen eşik (mavi) ile maksimum doz (kırmızı) arasında mavi→kırmızı renk gradyanı + eşik izodoz çizgisi */
  const dose=O.mod==='RTDOSE',dq=dose&&S.doseQ>0?S.doseQ:0,dqHi=dq?Math.max(O.hmax||S.ovHi||dq,dq):0,dqRng=dqHi-dq,keep=dose&&(dq||S.doseMode!=='wash'),wash=!dose||dq||S.doseMode!=='iso',diff=O.mod==='DOSEDIFF';
  const vals=keep?new Float32Array(g.w*g.h).fill(NaN):null;
  for(let w=0;w<g.h;w++)for(let u=0;u<g.w;u++){
    const val=sampleVol(O,xb+xu*u+xw*w,yb+yu*u+yw*w,zb+zu*u+zw*w);
    if(val!==val)continue;
    if(vals)vals[w*g.w+u]=val*sl+ic;
    if(!wash)continue;
    if(fMode==='curtain'&&u<cutU)continue;
    if(fMode==='checker'&&((((u/chkN)|0)+((w/chkN)|0))&1)===0)continue;
    const ph=val*sl+ic;if(diff&&Math.abs(ph)<S.diffThr)continue;
    if(dq){if(ph<dq)continue;
      const t0=dqRng>1e-9?Math.min(1,Math.max(0,(ph-dq)/dqRng)):1,t=Math.pow(t0,.72),c=DOSE_Q_LUT[Math.round(t*255)];
      const o=w*g.w+u,b=px[o],a=a0<=.02?0:Math.min(.92,Math.max(a0,.58)+.30*t),br=b&255,bg=(b>>8)&255,bb=(b>>16)&255;
      px[o]=0xFF000000|(((bb+(((c>>16)&255)-bb)*a)|0)<<16)|(((bg+(((c>>8)&255)-bg)*a)|0)<<8)|((br+((c&255)-br)*a)|0);continue;}
    let t=(ph-lo)/rng;
    if(fMode!=='blend'){
      t=t<0?0:t>1?1:t;
      const c=gCm[Math.round(t*255)];
      if(ovGray){px[w*g.w+u]=c;continue;}
      const a=Math.max(a0,.88),o=w*g.w+u,b=px[o],br=b&255,bg=(b>>8)&255,bb=(b>>16)&255;
      px[o]=0xFF000000|(((bb+(((c>>16)&255)-bb)*a)|0)<<16)|(((bg+(((c>>8)&255)-bg)*a)|0)<<8)|((br+((c&255)-br)*a)|0);
      continue;
    }
    if(diff){t=t<0?0:t>1?1:t;}else{if(t<=0)continue;if(t>1)t=1;}
    const c=cm[Math.round(t*255)],a=diff?a0:a0*(t<.25?t*4:1),o=w*g.w+u,b=px[o];
    const br=b&255,bg=(b>>8)&255,bb=(b>>16)&255;
    px[o]=0xFF000000|(((bb+(((c>>16)&255)-bb)*a)|0)<<16)|(((bg+(((c>>8)&255)-bg)*a)|0)<<8)|((br+((c&255)-br)*a)|0);
  }
  v.iso=vals?isoPaths(vals,g.w,g.h,O):null;
}
function doseSS(vol,pw,ph,gw,gh){
  if(vol.color||(vol.mod!=='RTDOSE'&&vol.mod!=='DOSEDIFF'))return 1;
  let ss=Math.min(4,Math.max(1,Math.round(Math.max(pw,ph)/0.65)));
  while(ss>1&&(gw*ss>1024||gh*ss>1024))ss--;
  return ss;
}
function fillSupersampledSlice(px,d,lut,mn,nx,ny,nz,id,i0,j0,k0,gw,gh,ss){
  const ow=gw*ss,oh=gh*ss,nxy=nx*ny;let o=0;
  for(let sw=0;sw<oh;sw++){
    const rf=(sw+0.5)/ss-0.5;
    let b0,b1,fw,sy0,sy1;
    if(id==='ax'){
      const y=rf<0?0:rf>ny-1?ny-1:rf,y0=y|0,y1=y0+1<ny?y0+1:y0;fw=y-y0;
      b0=k0*nxy+y0*nx;b1=k0*nxy+y1*nx;sy0=1;sy1=1;
    }else{
      const z0f=nz-1-rf,z=z0f<0?0:z0f>nz-1?nz-1:z0f,z0=z|0,z1=z0+1<nz?z0+1:z0;fw=z-z0;
      if(id==='co'){b0=z0*nxy+j0*nx;b1=z1*nxy+j0*nx;sy0=1;sy1=1;}
      else{b0=z0*nxy+i0;b1=z1*nxy+i0;sy0=nx;sy1=nx;}
    }
    const nu=id==='sa'?ny:nx;
    for(let su=0;su<ow;su++){
      const uf=(su+0.5)/ss-0.5,u=uf<0?0:uf>nu-1?nu-1:uf,u0=u|0,u1=u0+1<nu?u0+1:u0,fu=u-u0;
      const v00=d[b0+u0*sy0],v10=d[b0+u1*sy0],v01=d[b1+u0*sy1],v11=d[b1+u1*sy1];
      const val=(v00*(1-fu)+v10*fu)*(1-fw)+(v01*(1-fu)+v11*fu)*fw;
      px[o++]=lut[Math.round(val)-mn];
    }
  }
}
function renderSlice(v,vol,g){
  const {nx,ny,nz}=vol,[i0,j0,k0]=S.c,lut=vol.lut,lg=vol.lutG,mn=vol.min,d=vol.data,nxy=nx*ny;
  const obl=typeof viewIsObl==='function'?viewIsObl(v):(v.id!=='ax'&&oblOn());
  const ss=!S.ov&&!obl&&S.slab===0?doseSS(vol,g.pw,g.ph,g.w,g.h):1;
  const ow=g.w*ss,oh=g.h*ss;
  if(v.off.width!==ow||v.off.height!==oh){v.off.width=ow;v.off.height=oh;v.img=v.octx.createImageData(ow,oh);}
  const px=new Uint32Array(v.img.data.buffer);let o=0;
  let put=vol.color?q=>{const b=3*q;px[o++]=0xFF000000|(lg[d[b+2]-mn]<<16)|(lg[d[b+1]-mn]<<8)|lg[d[b]-mn];}:q=>{px[o++]=lut[d[q]-mn];};
  /* kalın kesit: görünüm ekseni boyunca ortalama, MIP ya da MinIP */
  const sp=[vol.sx,vol.sy,vol.sz][v.d],h=!vol.color&&S.slab>0?Math.round(S.slab/2/sp):0;
  if(h>0){
    const st=[1,nx,nxy][v.d],idx=S.c[v.d],t0=-Math.min(h,idx),t1=Math.min(h,dimsOf(vol)[v.d]-1-idx),cnt=t1-t0+1,md=S.slabMode;
    put=q=>{
      let a=md==='avg'?0:d[q+t0*st];
      for(let t=t0;t<=t1;t++){const x=d[q+t*st];if(md==='avg')a+=x;else if(md==='mip'?x>a:x<a)a=x;}
      if(md==='avg')a=Math.round(a/cnt);
      px[o++]=lut[a-mn];
    };
  }
  if(ss>1)fillSupersampledSlice(px,d,lut,mn,nx,ny,nz,v.id,i0,j0,k0,g.w,g.h,ss);
  else if(obl)renderOblique(v,vol,g,px);
  else if(v.id==='ax'){
    /* Katman 4: Yedekli WebGL2 GPU Fragment Shader hızlı yolu (hata/desteksizlikte otomatik Canvas 2D CPU'ya düşer) */
    if(!vol.color&&!S.ov&&(!S.filtMode||S.filtMode==='none')&&!(S.sharp>0)&&(S.slab||1)<=1&&typeof gpuRenderAxial==='function'&&gpuRenderAxial(v,vol,k0))return;
    const b=k0*nxy;for(let n=0;n<nxy;n++)put(b+n);
  }
  else if(v.id==='co'){for(let r=0;r<nz;r++){const b=(nz-1-r)*nxy+j0*nx;for(let u=0;u<nx;u++)put(b+u);}}
  else{for(let r=0;r<nz;r++){const b=(nz-1-r)*nxy+i0;for(let u=0;u<ny;u++)put(b+u*nx);}}
  if(S.filtMode&&S.filtMode!=='none'&&typeof applyImgFilter==='function')applyImgFilter(v.img.data,ow,oh,S.filtMode);
  if(S.sharp>0)applySharp(v.img.data,ow,oh,S.sharp);
  if(S.ov)blendOverlay(v,vol,g,px);
  v.octx.putImageData(v.img,0,0);
}
function rulerLen(id,vol,r){const g=geo[id](vol);return Math.hypot((r.b[0]-r.a[0])*g.pw,(r.b[1]-r.a[1])*g.ph);}
function rulerText(id,vol,r){const d=rulerLen(id,vol,r);return vol.psKnown?`${d.toFixed(1)} mm`:`${d.toFixed(1)} px`;}
function line(ctx,a,b,c,d){ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();}
/* çizim nesnelerinin silinmesi: × düğmesi (v.hits) ve silgi (v.shapes), tuval pikseli biriminde */
function xBtn(v,ctx,x,y,dpr,del){
  const w=14*dpr,h=16*dpr,bx=x,by=y-12*dpr,p=4*dpr,pad=(matchMedia('(pointer:coarse)').matches?9:3)*dpr;
  ctx.save();ctx.globalAlpha=1;ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect(bx,by,w,h);
  ctx.strokeStyle='#ff6b6b';ctx.lineWidth=1.6*dpr;line(ctx,bx+p,by+p,bx+w-p,by+h-p);line(ctx,bx+w-p,by+p,bx+p,by+h-p);ctx.restore();
  v.hits.push({x0:bx-pad,y0:by-pad,x1:bx+w+pad,y1:by+h+pad,del});
}
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy;let t=L?((px-ax)*dx+(py-ay)*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-t*dx,py-ay-t*dy);}
function rmFrom(a,o){const i=a.indexOf(o);if(i<0)return false;a.splice(i,1);return true;}
function renderView(v){
  if(v.cv.width<=2||v.cv.height<=2){const cw=$('#cw-'+v.id),r=cw&&cw.getBoundingClientRect();if(r&&r.width>2&&r.height>2){const d=Math.min(window.devicePixelRatio||1,2);v.dpr=d;v.cv.width=Math.round(r.width*d);v.cv.height=Math.round(r.height*d);}}
  const vol=S.cur.vol,ctx=v.ctx,W=v.cv.width,H=v.cv.height,dpr=v.dpr,g=geo[v.id](vol);
  if(!vol.isWsi)ensureLUT(vol);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  ctx.font=`${11*dpr}px "IBM Plex Mono",monospace`;
  v.hits=[];v.shapes=[];
  if(v.id!=='ax'&&vol.nz<2){v.g=null;return;}
  const T=viewT(g.w,g.h,g.pw,g.ph,W,H,v.zoom,v.panx,v.pany,v.o),P=T.P;
  if(vol.isWsi&&typeof renderWsiView==='function'){
    renderWsiView(v,ctx,vol,W,H,dpr,T);
  }else{
    const obl=typeof viewIsObl==='function'?viewIsObl(v):(oblOn()&&v.id!=='ax');
    const key=`${S.c[v.d]}|${vol.lutKey}|${vol.id}|${ovKey()}|${S.slab}|${S.slabMode}|${S.sharp}|${S.filtMode||'none'}|${obl?S.c.join(',')+'|'+S.obl+'|'+(S.oblCor||0)+'|'+(S.oblSag||0):''}`;
    if(key!==v.key){renderSlice(v,vol,g);v.key=key;}
    const isDose=vol.mod==='RTDOSE'||vol.mod==='DOSEDIFF'||(S.ov&&(S.ov.vol.mod==='RTDOSE'||S.ov.vol.mod==='DOSEDIFF'));
    ctx.save();ctx.setTransform(T.a,T.b,T.c,T.d,T.e,T.f);ctx.imageSmoothingEnabled=isDose||T.s*Math.min(g.pw,g.ph)<3;if(ctx.imageSmoothingEnabled)ctx.imageSmoothingQuality='high';ctx.drawImage(v.off,0,0,g.w,g.h);ctx.restore();
  }
  const obl=!vol.isWsi&&(typeof viewIsObl==='function'?viewIsObl(v):(oblOn()&&v.id!=='ax'));
  v.g={x0:T.x0,y0:T.y0,dw:T.dw,dh:T.dh,w:g.w,h:g.h,T};
  v.oblHandles=[];
  const [u,w]=toUV(v.id,S.c,vol);
  if(vol.nz>1&&!vol.isWsi){
    ctx.lineWidth=Math.max(1,dpr);ctx.globalAlpha=.75;
    if(typeof drawOblCross==='function'&&(oblOn()||S.tool==='obl')){ctx.globalAlpha=1;drawOblCross(v,ctx,vol,T,dpr,g);}
    else{
      ctx.strokeStyle=CROSS[v.id][0];{const a=P(u+.5,0),b=P(u+.5,g.h);line(ctx,a[0],a[1],b[0],b[1]);}
      ctx.strokeStyle=CROSS[v.id][1];{const a=P(0,w+.5),b=P(g.w,w+.5);line(ctx,a[0],a[1],b[0],b[1]);}
      if(typeof drawOblHandles==='function')drawOblHandles(v,ctx,vol,g,T,dpr,u+.5,w+.5);
    }
  }
  if(!obl){
    S.cur.markers.forEach((m,i)=>{
      const dist=Math.abs(m.c[v.d]-S.c[v.d]);if(dist!==0)return;
      const [mu,mv]=toUV(v.id,m.c,vol),[mx,my]=P(mu+.5,mv+.5);
      ctx.globalAlpha=1;ctx.strokeStyle=MARK;ctx.lineWidth=2*dpr;ctx.beginPath();ctx.arc(mx,my,7*dpr,0,6.2832);ctx.stroke();
      ctx.fillStyle=MARK;ctx.fillText(String(i+1),mx+9*dpr,my-6*dpr);
      v.shapes.push({test:(X,Y)=>Math.hypot(X-mx,Y-my)<11*dpr,del:()=>{if(rmFrom(S.cur.markers,m))renderMarks();}});
    });
    const rl=S.cur.rulers.filter(r=>r.id===v.id&&r.depth===S.c[v.d]);if(v.tmp)rl.push(v.tmp);
    rl.forEach(r=>{
      const [ax,ay]=P(r.a[0],r.a[1]),[bx,by]=P(r.b[0],r.b[1]);
      ctx.globalAlpha=1;ctx.strokeStyle='#ffe066';ctx.fillStyle='#ffe066';ctx.lineWidth=1.6*dpr;line(ctx,ax,ay,bx,by);
      [[ax,ay],[bx,by]].forEach(([px,py])=>{ctx.beginPath();ctx.arc(px,py,3.5*dpr,0,6.2832);ctx.fill();});
      const txt=rulerText(v.id,vol,r),tw=ctx.measureText(txt).width,mx=(ax+bx)/2,my=(ay+by)/2-10*dpr;
      ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(mx-tw/2-4*dpr,my-11*dpr,tw+8*dpr,16*dpr);
      ctx.fillStyle='#ffe066';ctx.textAlign='center';ctx.fillText(txt,mx,my+1*dpr);ctx.textAlign='left';
      if(r!==v.tmp){const del=()=>{if(rmFrom(S.cur.rulers,r))renderRulers();};xBtn(v,ctx,mx+tw/2+6*dpr,my+1*dpr,dpr,del);v.shapes.push({test:(X,Y)=>segDist(X,Y,ax,ay,bx,by)<7*dpr,del});}
    });
    drawRad(v,ctx,vol,g,T,dpr);
  }
  drawExtras(v,ctx,vol,g,T,dpr,obl);
  ctx.globalAlpha=.85;ctx.fillStyle='#c9d3dc';
  const narrow=W/dpr<300;
  if(S.slab>0&&!vol.color&&!narrow&&!obl){ctx.textAlign='left';ctx.fillText(TX({avg:'Ortalama',mip:'MIP',minip:'MinIP'}[S.slabMode])+' '+S.slab+' mm',8*dpr,H-22*dpr);}
  ctx.fillText(narrow?`${fmt(S.ww)}/${fmt(S.wl)}`:`W ${fmt(S.ww)}  L ${fmt(S.wl)}`,8*dpr,H-8*dpr);
  ctx.textAlign='right';if(!narrow)ctx.fillText(`×${v.zoom.toFixed(2)}`,W-8*dpr,H-8*dpr);
  if(vol.std){
    const O=orientLabels(T,{ax:['R','L','A','P'],co:['R','L','S','I'],sa:['A','P','S','I']}[v.id]);
    ctx.fillStyle=HEX[v.id];ctx.textAlign='left';ctx.fillText(O.l||'',8*dpr,H/2);ctx.textAlign='right';ctx.fillText(O.r||'',W-8*dpr,H/2);
    ctx.textAlign='center';ctx.fillText(O.t||'',W/2,16*dpr);ctx.fillText(O.b||'',W/2,H-22*dpr);
  }
  ctx.textAlign='left';ctx.globalAlpha=1;
  drawAngles(ctx,W,H,dpr,T);
  if(typeof drawViewPlus==='function')drawViewPlus(v,ctx,vol,W,H,dpr,T,g);
  if(typeof drawDcmOverlays==='function')drawDcmOverlays(v,ctx,vol,T,dpr);
  if(typeof drawV15Overlays==='function')drawV15Overlays(v,ctx,vol,W,H,dpr,T,g);
  if(v.lens)drawLens(ctx,v.off,T,v.lens,dpr);
}
/* --- gantri açı skalası: görüntünün kenarında 0-360° (açı düğmesi açıkken) --- */
function drawAngles(ctx,W,H,dpr,T){
  if(!S.angles)return;
  let n1=[1,0],n2=[0,1];if(T&&!T.ident){const a=T.dir(1,0),b=T.dir(0,1),la=Math.hypot(...a)||1,lb=Math.hypot(...b)||1;n1=[a[0]/la,a[1]/la];n2=[b[0]/lb,b[1]/lb];}
  const cx=W/2,cy=H/2,elekta=S.angDev==='elekta';
  const small=W/dpr<190||H/dpr<190;
  ctx.save();ctx.globalAlpha=1;ctx.font=`${(small?9:11)*dpr}px sans-serif`;ctx.textBaseline='middle';ctx.textAlign='center';
  for(let a=0;a<360;a+=10){
    const phi=((elekta?a+180:a)%360)*Math.PI/180;
    const ix=Math.sin(phi),iy=-Math.cos(phi),dx=ix*n1[0]+iy*n2[0],dy=ix*n1[1]+iy*n2[1];
    const tx=Math.abs(dx)>1e-9?(W/2)/Math.abs(dx):1e9,ty=Math.abs(dy)>1e-9?(H/2)/Math.abs(dy):1e9;
    const t=Math.min(tx,ty),bx=cx+dx*t,by=cy+dy*t;
    const vert=tx<ty;                       /* dikey kenara mı çarptı */
    const nx=vert?-Math.sign(dx):0,ny=vert?0:-Math.sign(dy);
    const major=a%30===0,len=(major?14:7)*dpr;
    ctx.strokeStyle=a===0?'#7dffb0':major?'#ffd54a':'rgba(255,213,74,.65)';ctx.lineWidth=(major?1.8:1)*dpr;
    ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+nx*len,by+ny*len);ctx.stroke();
    if(major&&(!small||a%90===0)){
      const txt=a+'°',tw=ctx.measureText(txt).width;
      let lx=bx+nx*(vert?tw/2+20*dpr:0),ly=by+ny*(vert?0:30*dpr);
      lx=Math.min(Math.max(lx,tw/2+4*dpr),W-tw/2-4*dpr);ly=Math.min(Math.max(ly,10*dpr),H-10*dpr);
      ctx.fillStyle='rgba(0,0,0,.62)';ctx.fillRect(lx-tw/2-3*dpr,ly-7*dpr,tw+6*dpr,14*dpr);
      ctx.fillStyle=a===0?'#7dffb0':'#ffd54a';ctx.fillText(txt,lx,ly);
    }
  }
  ctx.restore();
}
function renderAll(){if(typeof updateTopCprofIco==='function')updateTopCprofIco();if(S.mode==='grid'){renderGrid();return;}if(!S.cur)return;ensureLUT(S.cur.vol);VIEWS.forEach(renderView);}
