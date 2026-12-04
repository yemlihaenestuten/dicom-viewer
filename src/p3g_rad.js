/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- V.7 radyoloji araçları: döndürme ve aynalama, açı ve Cobb, RECIST ve lezyon takibi, ok ve not, büyüteç, tek tıkla hacim, eğik kesit ---------- */

/* --- görünüm dönüşümü: görüntü pikseli (u,w) -> tuval pikseli. 90° döndürme ve aynalama dahil ---
   o={rot:0..3 (saat yönünde 90° adım), fh: yatay aynala, fv: dikey aynala} */
function viewT(gw,gh,pw,ph,W,H,zoom,panx,pany,o){
  o=o||{};const r=(((o.rot|0)%4)+4)%4,Wm=gw*pw,Hm=gh*ph,odd=r&1,Dw=odd?Hm:Wm,Dh=odd?Wm:Hm;
  const s=Math.min(W/Dw,H/Dh)*zoom,x0=(W-Dw*s)/2+panx,y0=(H-Dh*s)/2+pany;
  /* ekran mm: X=p*x+q*y+tx, Y=rr*x+t*y+ty (x=u*pw, y=w*ph) */
  let p=1,q=0,tx=0,rr=0,t=1,ty=0;
  if(r===1){p=0;q=-1;tx=Hm;rr=1;t=0;ty=0;}
  else if(r===2){p=-1;q=0;tx=Wm;rr=0;t=-1;ty=Hm;}
  else if(r===3){p=0;q=1;tx=0;rr=-1;t=0;ty=Wm;}
  if(o.fh){p=-p;q=-q;tx=Dw-tx;}
  if(o.fv){rr=-rr;t=-t;ty=Dh-ty;}
  const a=s*p*pw,c=s*q*ph,e=x0+s*tx,b=s*rr*pw,d=s*t*ph,f=y0+s*ty,det=a*d-b*c||1e-12;
  return {a,b,c,d,e,f,s,x0,y0,dw:Dw*s,dh:Dh*s,w:gw,h:gh,pw,ph,
    P:(u,w)=>[a*u+c*w+e,b*u+d*w+f],
    inv:(X,Y)=>{const x=X-e,y=Y-f;return [(d*x-c*y)/det,(a*y-b*x)/det];},
    dir:(du,dw)=>[a*du+c*dw,b*du+d*dw],
    idir:(dx,dy)=>[(d*dx-c*dy)/det,(a*dy-b*dx)/det],
    ext:(ru,rw)=>[Math.abs(a)*ru+Math.abs(c)*rw,Math.abs(b)*ru+Math.abs(d)*rw],
    ident:!r&&!o.fh&&!o.fv};
}
const isIdent=o=>!o||(!((o.rot|0)%4)&&!o.fh&&!o.fv);
/* yön harfleri: görüntünün sol, sağ, üst, alt kenarının ekranda nereye düştüğüne göre */
function orientLabels(T,L){
  const c=T.P(T.w/2,T.h/2),out={};
  [[0,T.h/2,L[0]],[T.w,T.h/2,L[1]],[T.w/2,0,L[2]],[T.w/2,T.h,L[3]]].forEach(([u,w,l])=>{
    const [X,Y]=T.P(u,w),dx=X-c[0],dy=Y-c[1];
    if(Math.abs(dx)>Math.abs(dy))out[dx<0?'l':'r']=l;else out[dy<0?'t':'b']=l;
  });
  return out;
}
/* --- döndürme ve aynalama düğmeleri: masaüstü 3 kesitte etkin görünüm, ızgarada seçili kutu --- */
function orientTarget(){
  if(S.mode==='grid'){const c=S.grid.cells[S.grid.sel];return c&&c.vol?c:null;}
  if(!S.cur)return null;return VIEWS.find(v=>v.id===S.active)||VIEWS.find(v=>v.id===S.main);
}
function orientDo(f){
  const t=orientTarget();if(!t)return;
  const o=t.o=Object.assign({rot:0,fh:false,fv:false},t.o||{});
  /* aynalanmış görüntüde döndürme yönü ekrana göre kalsın */
  const flip1=!!o.fh!==!!o.fv;
  if(f==='l')o.rot=(o.rot+(flip1?1:3))%4;
  else if(f==='r')o.rot=(o.rot+(flip1?3:1))%4;
  else if(f==='h')o.fh=!o.fh;   /* aynalama ekran eksenine göre (döndürmeden sonra) uygulanır */
  else if(f==='v')o.fv=!o.fv;
  t.panx=0;t.pany=0;requestRender();
}
$('#rotL').onclick=()=>orientDo('l');$('#rotR').onclick=()=>orientDo('r');
$('#flipH').onclick=()=>orientDo('h');$('#flipV').onclick=()=>orientDo('v');
function resetOrient(){VIEWS.forEach(v=>{v.o=null;});(S.grid.cells||[]).forEach(c=>{c.o=null;});S.obl=0;}

/* --- ortak çizim yardımcıları --- */
function mmFmt(vol,d){return vol.psKnown?`${d.toFixed(1)} mm`:`${d.toFixed(1)} px`;}
function lenMM(g,a,b){return Math.hypot((b[0]-a[0])*g.pw,(b[1]-a[1])*g.ph);}
function angle3(g,A,B,C){
  const u=[(A[0]-B[0])*g.pw,(A[1]-B[1])*g.ph],v=[(C[0]-B[0])*g.pw,(C[1]-B[1])*g.ph],n=Math.hypot(...u)*Math.hypot(...v);
  if(!(n>0))return null;return Math.acos(clamp((u[0]*v[0]+u[1]*v[1])/n,-1,1))*180/Math.PI;
}
function angleCobb(g,A,B,C,D){
  const u=[(B[0]-A[0])*g.pw,(B[1]-A[1])*g.ph],v=[(D[0]-C[0])*g.pw,(D[1]-C[1])*g.ph],n=Math.hypot(...u)*Math.hypot(...v);
  if(!(n>0))return null;return Math.acos(clamp(Math.abs(u[0]*v[0]+u[1]*v[1])/n,0,1))*180/Math.PI;
}
function lineCv(ctx,P,A,B){const a=P(A[0],A[1]),b=P(B[0],B[1]);line(ctx,a[0],a[1],b[0],b[1]);return [a,b];}
function dotCv(ctx,X,Y,r){ctx.beginPath();ctx.arc(X,Y,r,0,6.2832);ctx.fill();}
function segsTest(segs,tol){return (X,Y)=>segs.some(([a,b])=>segDist(X,Y,a[0],a[1],b[0],b[1])<tol);}
const RAD_COL={ang:'#ffb86b',cobb:'#ffb86b',rec:'#7dffb0',note:'#ffd54a'};

/* --- açı, Cobb, RECIST ve not çizimi (3 kesit görünümleri) --- */
function drawRad(v,ctx,vol,g,T,dpr){
  const s=S.cur,P=T.P,depth=S.c[v.d],on=o=>o.id===v.id&&o.depth===depth;
  ctx.save();ctx.globalAlpha=1;ctx.lineWidth=1.6*dpr;
  /* açılar */
  const angs=(s.angs||[]).filter(on);if(v.rtmp&&(v.rtmp.type==='ang'||v.rtmp.type==='cobb'))angs.push(v.rtmp);
  angs.forEach(o=>{
    const col=RAD_COL[o.type],tmp=o===v.rtmp,p=o.pts;ctx.strokeStyle=col;ctx.fillStyle=col;
    const segs=[];let txt='',lp=null;
    if(o.type==='ang'){
      segs.push(lineCv(ctx,P,p[0],p[1]));if(p.length>2)segs.push(lineCv(ctx,P,p[1],p[2]));
      p.forEach(q=>{const [X,Y]=P(q[0],q[1]);dotCv(ctx,X,Y,3*dpr);});
      if(p.length>2){const a=angle3(g,p[0],p[1],p[2]);if(a!=null)txt=`${a.toFixed(1)}°`;lp=P(p[1][0],p[1][1]);}
    }else{
      segs.push(lineCv(ctx,P,p[0],p[1]));if(p.length>3)segs.push(lineCv(ctx,P,p[2],p[3]));
      p.forEach(q=>{const [X,Y]=P(q[0],q[1]);dotCv(ctx,X,Y,3*dpr);});
      if(p.length>3){const a=angleCobb(g,p[0],p[1],p[2],p[3]);if(a!=null)txt=`Cobb ${a.toFixed(1)}°`;
        const m1=P((p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2),m2=P((p[2][0]+p[3][0])/2,(p[2][1]+p[3][1])/2);lp=[(m1[0]+m2[0])/2,(m1[1]+m2[1])/2];
        ctx.save();ctx.setLineDash([4*dpr,3*dpr]);ctx.globalAlpha=.7;line(ctx,m1[0],m1[1],m2[0],m2[1]);ctx.restore();}
    }
    if(txt&&lp){const X=lp[0]+10*dpr,Y=lp[1]-8*dpr;labelAt(ctx,txt,X,Y,col,dpr);
      if(!tmp){const del=()=>{if(rmFrom(s.angs,o))renderRulers();};xBtn(v,ctx,X+ctx.measureText(txt).width+6*dpr,Y,dpr,del);v.shapes.push({test:segsTest(segs,7*dpr),del});}}
  });
  /* RECIST lezyonları: uzun ve kısa eksen */
  const recs=(s.recs||[]).filter(on);if(v.rtmp&&v.rtmp.type==='rec')recs.push(v.rtmp);
  recs.forEach(o=>{
    const col=RAD_COL.rec,tmp=o===v.rtmp;ctx.strokeStyle=col;ctx.fillStyle=col;
    const segs=[lineCv(ctx,P,o.long[0],o.long[1])];o.long.forEach(q=>{const [X,Y]=P(q[0],q[1]);dotCv(ctx,X,Y,3*dpr);});
    if(o.short){ctx.save();ctx.setLineDash([5*dpr,3*dpr]);segs.push(lineCv(ctx,P,o.short[0],o.short[1]));ctx.restore();}
    const L=lenMM(g,o.long[0],o.long[1]),Sh=o.short?lenMM(g,o.short[0],o.short[1]):null;
    const txt=`${o.name||'L'} ${mmFmt(vol,L).replace(/ (mm|px)$/,'')}${Sh!=null?' × '+mmFmt(vol,Sh):' '+(vol.psKnown?'mm':'px')}`;
    const e=P(o.long[1][0],o.long[1][1]),X=e[0]+8*dpr,Y=e[1]-6*dpr;labelAt(ctx,txt,X,Y,col,dpr);
    if(!tmp){const del=()=>{if(rmFrom(s.recs,o)){renameRecs(s);renderRulers();}};xBtn(v,ctx,X+ctx.measureText(txt).width+6*dpr,Y,dpr,del);v.shapes.push({test:segsTest(segs,7*dpr),del});}
  });
  /* ok ve not */
  const notes=(s.notes||[]).filter(on);if(v.rtmp&&v.rtmp.type==='note')notes.push(v.rtmp);
  notes.forEach(o=>{
    const col=RAD_COL.note,tmp=o===v.rtmp;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2*dpr;
    const a=P(o.a[0],o.a[1]),b=P(o.b[0],o.b[1]),segs=[];
    if(Math.hypot(b[0]-a[0],b[1]-a[1])>4*dpr){
      line(ctx,a[0],a[1],b[0],b[1]);segs.push([a,b]);
      const ang=Math.atan2(a[1]-b[1],a[0]-b[0]),h=12*dpr;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]-h*Math.cos(ang-.45),a[1]-h*Math.sin(ang-.45));ctx.lineTo(a[0]-h*Math.cos(ang+.45),a[1]-h*Math.sin(ang+.45));ctx.closePath();ctx.fill();
    }else{dotCv(ctx,a[0],a[1],4*dpr);segs.push([a,a]);}
    const txt=o.text||'',X=b[0]+(b[0]>=a[0]?6:-6)*dpr,Y=b[1]+4*dpr;
    let tx=X;if(txt){const tw=ctx.measureText(txt).width;if(b[0]<a[0])tx=X-tw;labelAt(ctx,txt,tx,Y,col,dpr);}
    if(!tmp){const del=()=>{if(rmFrom(s.notes,o))renderRulers();};
      const bx=txt?(b[0]<a[0]?tx-20*dpr:tx+ctx.measureText(txt).width+6*dpr):b[0]+6*dpr;xBtn(v,ctx,bx,Y,dpr,del);
      const tw=txt?ctx.measureText(txt).width:0;v.shapes.push({test:(PX,PY)=>segsTest(segs,8*dpr)(PX,PY)||(txt&&PX>=tx-3*dpr&&PX<=tx+tw+3*dpr&&PY>=Y-12*dpr&&PY<=Y+4*dpr),del});}
  });
  drawSpine(v,ctx,vol,T,dpr);
  ctx.restore();
}
function renameRecs(s){(s.recs||[]).forEach((o,i)=>{o.name='L'+(i+1);});}

/* --- fare ile çizim: aşamalı araçlar (açı 3 nokta, Cobb 2 çizgi, RECIST uzun + kısa eksen, not) --- */
function radDown(v,e,tool){
  const p=pickF(v,e);if(!p)return;const s=S.cur,depth=S.c[v.d],pt=[p.u,p.w];
  const t=v.rtmp;
  if(t&&(t.id!==v.id||t.depth!==depth||t.type!==({ang:'ang',cobb:'cobb'}[tool]||t.type)))v.rtmp=null;
  if(tool==='ang'){
    if(v.rtmp&&v.rtmp.stage===1){v.rtmp.pts[2]=pt;v.rtmp.stage=2;}
    else v.rtmp={type:'ang',id:v.id,depth,pts:[pt,[...pt]],stage:0};
  }else if(tool==='cobb'){
    if(v.rtmp&&v.rtmp.stage===1){v.rtmp.pts[2]=pt;v.rtmp.pts[3]=[...pt];v.rtmp.stage=2;}
    else v.rtmp={type:'cobb',id:v.id,depth,pts:[pt,[...pt]],stage:0};
  }else if(tool==='rec'){
    /* son lezyonun kısa ekseni eksikse ve tıklanan nokta ona yakınsa kısa eksen çizilir */
    const g=geo[v.id](s.vol),last=(s.recs||[]).filter(o=>o.id===v.id&&o.depth===depth&&!o.short).pop();
    if(last){const L=lenMM(g,last.long[0],last.long[1]),A=last.long[0],B=last.long[1];
      const d=segDistMM(g,pt,A,B);if(d<Math.max(6,L*.6)){v.rtmp={type:'recS',lesion:last,id:v.id,depth,p0:pt};return;}}
    v.rtmp={type:'rec',id:v.id,depth,long:[pt,[...pt]],short:null,name:'L'+(((s.recs||[]).length)+1)};
  }else if(tool==='note'){
    v.rtmp={type:'note',id:v.id,depth,a:pt,b:[...pt],text:''};
  }
  requestRender();
}
function segDistMM(g,P0,A,B){return segDist(P0[0]*g.pw,P0[1]*g.ph,A[0]*g.pw,A[1]*g.ph,B[0]*g.pw,B[1]*g.ph);}
function radMove(v,e,dragging){
  const t=v.rtmp;if(!t)return false;
  if(t.depth!==S.c[v.d]){v.rtmp=null;return false;}
  const p=pickF(v,e);if(!p)return false;const pt=[p.u,p.w];
  if(t.type==='ang'){if(t.stage===0&&dragging)t.pts[1]=pt;else if(t.stage>=1)t.pts[2]=pt;else return false;}
  else if(t.type==='cobb'){if(t.stage===0&&dragging)t.pts[1]=pt;else if(t.stage===2&&dragging)t.pts[3]=pt;else return false;}
  else if(t.type==='rec'){if(!dragging)return false;t.long[1]=pt;}
  else if(t.type==='recS'){if(!dragging)return false;t.short=shortAxis(geo[v.id](S.cur.vol),t.lesion.long,t.p0,pt);t.lesion.short=t.short;}
  else if(t.type==='note'){if(!dragging)return false;t.b=pt;}
  requestRender();return true;
}
function shortAxis(g,long,p0,q){
  const L=[(long[1][0]-long[0][0])*g.pw,(long[1][1]-long[0][1])*g.ph],n0=Math.hypot(...L)||1,n=[-L[1]/n0,L[0]/n0];
  const d=(q[0]-p0[0])*g.pw*n[0]+(q[1]-p0[1])*g.ph*n[1];
  return [p0,[p0[0]+n[0]*d/g.pw,p0[1]+n[1]*d/g.ph]];
}
function radUp(v){
  const t=v.rtmp;if(!t)return;const s=S.cur,g=geo[v.id](s.vol),px=T=>Math.hypot((T[1][0]-T[0][0])*g.pw,(T[1][1]-T[0][1])*g.ph);
  if(t.type==='ang'){
    if(t.stage===0){if(px(t.pts)<1){v.rtmp=null;}else{t.stage=1;t.pts[2]=[...t.pts[1]];setStatus('Açının ikinci kolu için üçüncü noktaya tıklayın.');}}
    else if(t.stage===2){delete t.stage;(s.angs=s.angs||[]).push(t);v.rtmp=null;renderRulers();}
  }else if(t.type==='cobb'){
    if(t.stage===0){if(px(t.pts)<1){v.rtmp=null;}else{t.stage=1;setStatus('İkinci çizgiyi çizin (örneğin alttaki omurun üst ya da alt yüzeyi).');}}
    else if(t.stage===2){if(px([t.pts[2],t.pts[3]])<1){t.stage=1;t.pts.length=2;}else{delete t.stage;(s.angs=s.angs||[]).push(t);v.rtmp=null;renderRulers();}}
  }else if(t.type==='rec'){
    if(lenMM(g,t.long[0],t.long[1])<1){v.rtmp=null;}
    else{(s.recs=s.recs||[]).push(t);renameRecs(s);v.rtmp=null;renderRulers();setStatus('Uzun eksen kaydedildi. Kısa ekseni çizmek için lezyonun üzerinden dik yönde sürükleyin.');}
  }else if(t.type==='recS'){
    if(t.lesion.short&&lenMM(g,t.lesion.short[0],t.lesion.short[1])<1)t.lesion.short=null;
    v.rtmp=null;renderRulers();
  }else if(t.type==='note'){
    v.rtmp=null;(s.notes=s.notes||[]).push(t);renderRulers();requestRender();
    /* yazı sayfa içi pencereyle sorulur; boş bırakılırsa yalnız ok kalır */
    askText('Not','Not yazın (boş bırakılabilir):','',false).then(txt=>{if(txt==null){rmFrom(s.notes,t);}else t.text=String(txt).trim().slice(0,120);renderRulers();requestRender();});
  }
  requestRender();
}

/* --- ölçüm listesi: açılar, RECIST, notlar, hacimler + lezyon takibi tablosu --- */
function renderRadList(ul){
  const s=S.cur;if(!s)return 0;const vol=s.vol;let n=0;
  const go=o=>{const v=VIEWS.find(x=>x.id===o.id);S.main=o.id;S.full=false;S.c[v.d]=o.depth;layout();syncUI();requestRender();};
  const add=(txt,onGo,onDel)=>{const li=document.createElement('li');li.innerHTML='<button class="go"></button><button class="del" aria-label="Ölçümü sil">×</button>';
    li.querySelector('.go').textContent=txt;li.querySelector('.go').onclick=onGo;li.querySelector('.del').onclick=onDel;li.setAttribute('data-nt','');ul.appendChild(li);n++;};
  (s.angs||[]).forEach(o=>{const g=geo[o.id](vol),a=o.type==='ang'?angle3(g,...o.pts):angleCobb(g,...o.pts),v=VIEWS.find(x=>x.id===o.id);
    add(`${o.type==='ang'?TX('Açı'):'Cobb'} · ${TX(v.name)} · ${TX('kesit '+(o.depth+1))} · ${a==null?'–':a.toFixed(1)+'°'}`,()=>go(o),()=>{rmFrom(s.angs,o);renderRulers();requestRender();});});
  (s.recs||[]).forEach(o=>{const g=geo[o.id](vol),v=VIEWS.find(x=>x.id===o.id);
    add(`RECIST ${o.name} · ${TX(v.name)} · ${TX('kesit '+(o.depth+1))} · ${mmFmt(vol,lenMM(g,o.long[0],o.long[1]))}${o.short?' × '+mmFmt(vol,lenMM(g,o.short[0],o.short[1])):''}`,()=>go(o),()=>{rmFrom(s.recs,o);renameRecs(s);renderRulers();requestRender();});});
  (s.notes||[]).forEach(o=>{const v=VIEWS.find(x=>x.id===o.id);
    add(`${TX('Not')} · ${TX(v.name)} · ${TX('kesit '+(o.depth+1))}${o.text?' · '+o.text:''}`,()=>go(o),()=>{rmFrom(s.notes,o);renderRulers();requestRender();});});
  (s.grows||[]).forEach(o=>{
    add(`${growName(o)} · ${growText(o)}`,()=>{S.c=[...o.seed];syncUI();requestRender();},()=>{rmFrom(s.grows,o);if(o.roi)delUserRoi(o.roi);renderRulers();requestRender();});});
  spineSorted(s).forEach(o=>{add(`${TX('Omur')} ${o.name} · ${TX('kesit '+(o.c[2]+1))}`,()=>{S.c=[...o.c];syncUI();requestRender();},()=>{if(rmFrom(s.spine,o)&&s.spineAnchor===o)s.spineAnchor=spineSorted(s)[0]||null;renderRulers();requestRender();});});
  renderRecist();renderKeys();
  return n;
}
/* RECIST 1.1 özeti: her seride uzun çap toplamı, başlangıca ve en düşüğe (nadir) göre değişim */
function recistRows(){
  const key=s=>{const p=patInfo(s),d=p&&p.sd?p.sd.split('.').reverse().join(''):'';return d;};
  const rows=S.series.filter(s=>s.vol&&(s.recs||[]).length).map(s=>{const g0=o=>geo[o.id](s.vol);
    return {s,date:(patInfo(s)||{}).sd||'',k:key(s),n:s.recs.length,sum:s.recs.reduce((a,o)=>a+lenMM(g0(o),o.long[0],o.long[1]),0),mm:s.vol.psKnown};});
  rows.sort((a,b)=>(a.k||'').localeCompare(b.k||'')||S.series.indexOf(a.s)-S.series.indexOf(b.s));
  let base=null,nadir=Infinity;
  rows.forEach((r,i)=>{
    if(i===0){base=r.sum;r.res=TX('Başlangıç');r.chB=null;r.chN=null;nadir=r.sum;return;}
    r.chB=base>0?(r.sum-base)/base*100:null;r.chN=nadir>0?(r.sum-nadir)/nadir*100:null;
    if(r.sum<0.5)r.res=TX('Tam yanıt (CR)');
    else if(r.chN!=null&&r.chN>=20&&r.sum-nadir>=5)r.res=TX('Progresyon (PD)');
    else if(r.chB!=null&&r.chB<=-30)r.res=TX('Kısmi yanıt (PR)');
    else r.res=TX('Stabil (SD)');
    nadir=Math.min(nadir,r.sum);
  });
  return rows;
}
function renderRecist(){
  let box=$('#recistBox');
  if(!box){box=document.createElement('div');box.id='recistBox';box.setAttribute('data-nt','');const ul=$('#rulerList');if(!ul)return;ul.after(box);}
  const rows=recistRows();
  if(!rows.length){box.innerHTML='';return;}
  const pc=x=>x==null?'–':(x>0?'+':'')+x.toFixed(1)+' %';
  box.innerHTML=`<h3 class="dch">${esc(TX('Lezyon takibi (RECIST 1.1)'))}</h3><div class="tagwrap"><table class="dvhtbl"><tr><th>${esc(TX('Tetkik'))}</th><th>${esc(TX('Lezyon'))}</th><th>${esc(TX('Uzun çap toplamı'))}</th><th>${esc(TX('Başlangıca göre'))}</th><th>${esc(TX('En düşüğe göre'))}</th><th>${esc(TX('Sonuç'))}</th></tr>`+
    rows.map(r=>`<tr><td>${esc((r.date?r.date+' · ':'')+shortName(r.s))}</td><td>${r.n}</td><td>${r.sum.toFixed(1)} ${r.mm?'mm':'px'}</td><td>${pc(r.chB)}</td><td>${pc(r.chN)}</td><td>${esc(r.res)}</td></tr>`).join('')+
    `</table></div><p class="hint">${esc(TX('Hedef lezyonların uzun çapları toplanır. Kısmi yanıt: başlangıca göre en az %30 azalma. Progresyon: en düşük toplama göre en az %20 ve en az 5 mm artış. Lenf nodlarında kısa eksen kullanılmalıdır. Karar için kılavuzu esas alın.'))}</p>`;
}

/* --- büyüteç --- */
function drawLens(ctx,off,T,L,dpr){
  if(!L||!off)return;const R=(L.touch?70:85)*dpr,z=3,[X,Y]=L.at,cx=L.at[0],cy=L.touch?L.at[1]-R-24*dpr:L.at[1];
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.clip();ctx.fillStyle='#000';ctx.fillRect(cx-R,cy-R,2*R,2*R);
  ctx.setTransform(T.a*z,T.b*z,T.c*z,T.d*z,z*T.e+cx-z*X,z*T.f+cy-z*Y);ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0);ctx.restore();
  ctx.save();ctx.strokeStyle='#4cc2b0';ctx.lineWidth=2*dpr;ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.stroke();
  ctx.strokeStyle='rgba(76,194,176,.6)';ctx.lineWidth=1*dpr;line(ctx,cx-8*dpr,cy,cx+8*dpr,cy);line(ctx,cx,cy-8*dpr,cx,cy+8*dpr);ctx.restore();
}

/* --- tek tıkla hacim: 3B bölge büyütme --- */
function growAt(c){
  const s=S.cur;if(!s)return;const base=s.vol;
  if(base.color){setStatus('Hacim aracı renkli görüntüde çalışmaz.',true);return;}
  /* füzyonda PET kaplaması varsa PET üzerinde büyütülür */
  let G=base,seed=c.slice();
  if(S.ov&&isPET(S.ov.vol.mod)){const M=S.ov.M;G=S.ov.vol;seed=[0,1,2].map(r=>Math.round(M[r][0]*c[0]+M[r][1]*c[1]+M[r][2]*c[2]+M[r][3]));}
  const {nx,ny,nz,sx,sy,sz}=G,nxy=nx*ny,d=G.data,sl=G.slope,ic=G.icpt;
  if(seed.some((x,i)=>x<0||x>=[nx,ny,nz][i])){setStatus('Tıklanan nokta görüntü dışında.',true);return;}
  const val=q=>d[q]*sl+ic,idx=(i,j,k)=>k*nxy+j*nx+i,pet=isPET(G.mod);
  const RL=80;/* mm: sızmayı sınırlamak için en fazla yarıçap */
  const di=Math.ceil(RL/sx),dj=Math.ceil(RL/sy),dk=Math.ceil(RL/sz);
  const i0=Math.max(0,seed[0]-di),i1=Math.min(nx-1,seed[0]+di),j0=Math.max(0,seed[1]-dj),j1=Math.min(ny-1,seed[1]+dj),k0=Math.max(0,seed[2]-dk),k1=Math.min(nz-1,seed[2]+dk);
  const bw=i1-i0+1,bh=j1-j0+1,bd=k1-k0+1;
  let lo,hi,thrTxt;
  if(pet){
    /* 15 mm içindeki en yüksek değer; tohum eşiğin altındaysa en yüksek noktadan başla */
    let mx=-Infinity,mp=seed;const r=15,ri=Math.ceil(r/sx),rj=Math.ceil(r/sy),rk=Math.ceil(r/sz);
    for(let k=Math.max(0,seed[2]-rk);k<=Math.min(nz-1,seed[2]+rk);k++)for(let j=Math.max(0,seed[1]-rj);j<=Math.min(ny-1,seed[1]+rj);j++)for(let i=Math.max(0,seed[0]-ri);i<=Math.min(nx-1,seed[0]+ri);i++){
      const x=(i-seed[0])*sx,y=(j-seed[1])*sy,z=(k-seed[2])*sz;if(x*x+y*y+z*z>r*r)continue;const q=val(idx(i,j,k));if(q>mx){mx=q;mp=[i,j,k];}}
    const pct=clamp(+$('#growPct').value||40,1,99);lo=mx*pct/100;hi=Infinity;
    if(val(idx(...seed))<lo)seed=mp;
    thrTxt={pct,mx,lo};
  }else{
    /* aralık merkezi: 3×3×3 komşuluğun ortancası; tıklanan nokta bu aralığa düşmüyorsa (kenar, damar) kendi değeri */
    const nb=[];
    for(let k=Math.max(0,seed[2]-1);k<=Math.min(nz-1,seed[2]+1);k++)for(let j=Math.max(0,seed[1]-1);j<=Math.min(ny-1,seed[1]+1);j++)for(let i=Math.max(0,seed[0]-1);i<=Math.min(nx-1,seed[0]+1);i++)nb.push(val(idx(i,j,k)));
    nb.sort((x,y)=>x-y);const sv=val(idx(...seed)),tv=+$('#growTol').value,tol=tv>0?tv:Math.max(1e-6,S.ww*.1);
    let mu=nb[nb.length>>1];if(Math.abs(sv-mu)>tol)mu=sv;lo=mu-tol;hi=mu+tol;
    thrTxt={lo,hi};
  }
  const m=new Uint8Array(bw*bh*bd),Q=new Int32Array(bw*bh*bd);let qh=0,qt=0,n=0,sum=0,mx=-Infinity,limit=false;
  const L=(i,j,k)=>(k-k0)*bw*bh+(j-j0)*bw+(i-i0);
  const inR=(i,j,k)=>{const x=(i-seed[0])*sx,y=(j-seed[1])*sy,z=(k-seed[2])*sz;return x*x+y*y+z*z<=RL*RL;};
  const ok=(i,j,k)=>{const q=val(idx(i,j,k));return q>=lo&&q<=hi;};
  if(!ok(...seed)){setStatus('Tıklanan noktanın değeri eşik dışında. Lezyonun içine tıklayın.',true);return;}
  m[L(...seed)]=1;Q[qt++]=L(...seed);
  const N=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  while(qh<qt){
    const l=Q[qh++],k=k0+Math.floor(l/(bw*bh)),j=j0+Math.floor((l%(bw*bh))/bw),i=i0+l%bw,q=val(idx(i,j,k));
    n++;sum+=q;if(q>mx)mx=q;
    for(const [a,b,cc] of N){const I=i+a,J=j+b,K=k+cc;
      if(I<i0||I>i1||J<j0||J>j1||K<k0||K>k1){if(I>=0&&I<nx&&J>=0&&J<ny&&K>=0&&K<nz&&ok(I,J,K))limit=true;continue;}
      const ll=L(I,J,K);if(m[ll])continue;
      if(!ok(I,J,K))continue;
      if(!inR(I,J,K)){limit=true;continue;}
      m[ll]=1;Q[qt++]=ll;
    }
  }
  if(n<8){setStatus(`${TX('Bölge çok küçük')} (${n} voksel). ${TX('Lezyonun içine tıklayın ya da Ayarlar\'da toleransı artırın.')}`,true);return;}
  /* her kesitte iç boşlukları doldur (kenardan ulaşılamayan arka plan = delik) */
  let nf=0;
  for(let k=0;k<bd;k++){
    const W2=bw+2,H2=bh+2,bg=new Uint8Array(W2*H2),st=[0];bg[0]=1;
    const inM=(x,y)=>x>=1&&y>=1&&x<=bw&&y<=bh&&m[k*bw*bh+(y-1)*bw+(x-1)];
    while(st.length){const q=st.pop(),x=q%W2,y=(q/W2)|0;
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W2||Y>=H2)continue;const r=Y*W2+X;if(bg[r]||inM(X,Y))continue;bg[r]=1;st.push(r);}}
    for(let y=1;y<=bh;y++)for(let x=1;x<=bw;x++){const l=k*bw*bh+(y-1)*bw+(x-1);if(!m[l]&&!bg[y*W2+x]){m[l]=1;const q=val(idx(i0+x-1,j0+y-1,k0+k));sum+=q;if(q>mx)mx=q;}if(m[l])nf++;}
  }
  const ccm=nf*sx*sy*sz/1000,mean=nf?sum/nf:0;
  const st={n:nf,cc:ccm,mean,max:mx,pet,unit:unitOf(G),tlg:pet&&G.units==='SUVbw'?mean*ccm:null,thr:thrTxt,limit};
  s.grows=s.grows||[];
  /* ekrandaki ad ve eşik metni gösterimde dile göre kurulur (growName, growText); RT yapısının adı oluşturulduğu dilde kalır */
  const no=s.grows.length+1,name=TX('Hacim')+' '+no,o={no,name,seed:c.slice(),st,roi:null};
  /* RT yapısı olarak ekle (konum bilgisi varsa): her aksiyel kesitte sınır çizgileri */
  if(G.geom&&G.geom.hasPos){
    const roi=newUserRoi(name);const W2=bw+2,H2=bh+2;
    for(let k=k0;k<=k1;k++){
      const f=new Float32Array(W2*H2).fill(1);let any=false;
      for(let j=0;j<bh;j++)for(let i=0;i<bw;i++)if(m[(k-k0)*bw*bh+j*bw+i]){f[(j+1)*W2+i+1]=-1;any=true;}
      if(!any)continue;
      isoLoops(f,W2,H2).forEach(Lp=>{if(Lp.length<3)return;let ar=0;for(let i=0;i<Lp.length;i++){const p=Lp[i],q=Lp[(i+1)%Lp.length];ar+=p[0]*q[1]-q[0]*p[1];}if(Math.abs(ar)/2<2)return;roi.contours.push({type:'CLOSED_PLANAR',pts:Lp.map(p=>vox2pat(G,p[0]+i0-1,p[1]+j0-1,k)),user:true,grow:true,sz:G.sz});});
    }
    const us=S.rt.sets.find(x=>x.user);if(us&&!us.forUid)us.forUid=G.forUid||'';
    o.roi=roi;roiChanged(roi);
  }
  s.grows.push(o);renderRulers();requestRender();
  setStatus(()=>`${growName(o)}: ${growText(o)}`+(limit?' · '+TX('Uyarı: bölge 80 mm sınırına ulaştı, çevre dokuya taşmış olabilir. Eşiği değiştirip tekrar deneyin.'):''),limit);
}
const growName=o=>o.no?TX('Hacim')+' '+o.no:o.name;
function growThr(t){const h=t.thr;if(!h||typeof h==='string')return h||'';return h.pct!=null?`${TX('eşik')} %${h.pct} × ${fmt(h.mx)}${t.unit} = ${fmt(h.lo)}${t.unit}`:`${TX('aralık')} ${fmt(h.lo)} – ${fmt(h.hi)}${t.unit}`;}
function growText(o){
  const t=o.st;return `${t.cc.toFixed(2)} cm³ · ${TX('Ort.')} ${fmt(t.mean)}${t.unit} · ${TX('Maks.')} ${fmt(t.max)}${t.unit}${t.tlg!=null?' · TLG '+fmt(t.tlg):''} · ${growThr(t)}`;
}
function newUserRoi(nm){
  const st=userSet(),used=new Set();S.rt.sets.forEach(x=>x.rois.forEach(q=>used.add(q.css)));
  let col=ROI_COLORS.find(c=>!used.has(`rgb(${c.join(',')})`));
  if(!col){const h=(st.rois.length*67+200)%360,f=n=>{const k=(n+h/30)%12,a=.6*Math.min(.65,1-.65);return Math.round(255*(.65-a*Math.max(-1,Math.min(k-3,9-k,1))));};col=[f(0),f(8),f(4)];}
  const r={no:'u'+(st.rois.length+1),name:nm,color:col,css:`rgb(${col.join(',')})`,contours:[],show:true,vox:{},user:true,cc:null};
  st.rois.push(r);if(!S.rt.active)S.rt.active=r;return r;
}
function delUserRoi(r){
  const st=S.rt.sets.find(x=>x.user);if(!st)return;rmFrom(st.rois,r);
  if(S.rt.active===r)S.rt.active=st.rois[st.rois.length-1]||null;
  if(!st.rois.length)S.rt.sets.splice(S.rt.sets.indexOf(st),1);
  renderRT();
}

/* --- eğik kesit: koronal ve sagittal düzlem, aksiyel düzlemde çapraz noktası etrafında döner (S.obl derece) --- */
S.obl=0;
const oblOn=()=>!!S.obl&&S.mode==='mpr'&&S.cur&&S.cur.vol.nz>1;
/* görünüm pikselinden (u,w) voksel indeksine doğrusal eşleme */
function planeMap(v,vol){
  const [i0,j0,k0]=S.c,nz=vol.nz,m={ui:0,uj:0,uk:0,wi:0,wj:0,wk:0,bi:0,bj:0,bk:0};
  if(v.id==='ax'){m.ui=1;m.wj=1;m.bk=k0;return m;}
  m.wk=-1;m.bk=nz-1;
  const t=oblOn()?S.obl*Math.PI/180:0,cs=Math.cos(t),sn=Math.sin(t);
  if(v.id==='co'){m.ui=cs;m.uj=vol.sx*sn/vol.sy;m.bi=i0-i0*m.ui;m.bj=j0-i0*m.uj;}
  else{m.ui=-vol.sy*sn/vol.sx;m.uj=cs;m.bi=i0-j0*m.ui;m.bj=j0-j0*m.uj;}
  return m;
}
function oblVox(v,vol,u,w){
  const m=planeMap(v,vol),i=Math.round(m.bi+m.ui*u+m.wi*w),j=Math.round(m.bj+m.uj*u+m.wj*w),k=Math.round(m.bk+m.uk*u+m.wk*w);
  if(i<0||j<0||k<0||i>=vol.nx||j>=vol.ny||k>=vol.nz)return null;return [i,j,k];
}
function renderOblique(v,vol,g,px){
  const m=planeMap(v,vol),{nx,ny,nz}=vol,nxy=nx*ny,d=vol.data,lut=vol.lut,lg=vol.lutG,mn=vol.min;let o=0;
  for(let w=0;w<g.h;w++){
    const k=Math.round(m.bk+m.wk*w);
    for(let u=0;u<g.w;u++){
      const i=Math.round(m.bi+m.ui*u),j=Math.round(m.bj+m.uj*u);
      if(i<0||j<0||k<0||i>=nx||j>=ny||k>=nz){px[o++]=0xFF000000;continue;}
      const q=k*nxy+j*nx+i;
      if(vol.color){const b=3*q;px[o++]=0xFF000000|(lg[d[b+2]-mn]<<16)|(lg[d[b+1]-mn]<<8)|lg[d[b]-mn];}
      else px[o++]=lut[d[q]-mn];
    }
  }
}
/* aksiyelde eğik düzlem izleri */
function drawOblCross(v,ctx,vol,T,dpr){
  const t=S.obl*Math.PI/180,cs=Math.cos(t),sn=Math.sin(t),c=[S.c[0]+.5,S.c[1]+.5],Lg=4*Math.max(vol.nx,vol.ny);
  const tr=(dx,dy,col)=>{const n=Math.hypot(dx,dy)||1,ux=dx/n*Lg,uy=dy/n*Lg,a=T.P(c[0]-ux,c[1]-uy),b=T.P(c[0]+ux,c[1]+uy);ctx.strokeStyle=col;line(ctx,a[0],a[1],b[0],b[1]);};
  ctx.save();ctx.lineWidth=Math.max(1,dpr)*1.4;ctx.globalAlpha=.9;
  tr(-sn/vol.sx,cs/vol.sy,CROSS.ax[0]);tr(cs/vol.sx,sn/vol.sy,CROSS.ax[1]);
  ctx.globalAlpha=1;ctx.font=`${11*dpr}px "IBM Plex Mono",monospace`;labelAt(ctx,`${TX('Eğik')} ${S.obl.toFixed(1)}°`,8*dpr,v.cv.height-40*dpr,'#ffd54a',dpr);
  ctx.restore();
}
function oblFromPointer(v,e){
  if(v.id!=='ax'||!v.g)return;
  const [X,Y]=cvXY(v,e),[u,w]=v.g.T.inv(X,Y),vol=S.cur.vol,dx=(u-S.c[0]-.5)*vol.sx,dy=(w-S.c[1]-.5)*vol.sy;
  if(Math.hypot(dx,dy)<3)return;
  let a=Math.atan2(dy,dx)*180/Math.PI;if(a>90)a-=180;if(a<=-90)a+=180;
  S.obl=Math.round(a*2)/2;if(Math.abs(S.obl)<.5)S.obl=0;requestRender();
}
const RAD_DRAW=['ruler','ell','ang','cobb','rec','note'];
