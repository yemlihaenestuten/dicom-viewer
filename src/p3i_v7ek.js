/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- V.7 ek araçlar: 1B profil, plan indeksleri, ızgarada 3B imleç, zaman-yoğunluk eğrisi, Dixon yağ oranı,
   ek hesaplayıcılar (EQD2/BED, PSA dansitesi, TI-RADS, Bosniak), oturum kaydı (JSON), dönen 3B MIP, hasta/tetkik gruplaması ---------- */

/* ortak: küçük çizgi grafiği (x: mm ya da sn, y: değer) */
function lineChart(cv,series,opt){
  const x=cv.getContext('2d'),W=cv.width,H=cv.height,L=58,R=12,T=12,B=34;
  x.fillStyle='#05080a';x.fillRect(0,0,W,H);
  /* ax:2 olan seriler sağdaki ikinci eksene göre ölçeklenir (ör. BT üzerinde PET kaplaması) */
  const s2=series.some(s=>s.ax===2),R2=s2?52:R;
  const all=series.flatMap(s=>s.pts).filter(p=>p[1]!=null);if(!all.length)return null;
  const rng=f=>{const v=series.filter(f).flatMap(s=>s.pts).filter(p=>p[1]!=null).map(p=>p[1]);let a=Math.min(...v),b=Math.max(...v);if(!(b>a))b=a+1;const pd=(b-a)*.06;return [a-pd,b+pd];};
  let x0=Math.min(...all.map(p=>p[0])),x1=Math.max(...all.map(p=>p[0]));if(x1<=x0)x1=x0+1;
  const [y0,y1]=rng(s=>s.ax!==2),[z0,z1]=s2?rng(s=>s.ax===2):[0,1];
  const R_=R2,X=v=>L+(W-L-R_)*(v-x0)/(x1-x0),Y=v=>H-B-(H-T-B)*(v-y0)/(y1-y0),Y2=v=>H-B-(H-T-B)*(v-z0)/(z1-z0);
  x.strokeStyle='#26313a';x.lineWidth=1;x.fillStyle='#9aa7b2';x.font='11px sans-serif';
  for(let t=0;t<=5;t++){const gx=L+(W-L-R_)*t/5,gy=T+(H-T-B)*t/5;x.beginPath();x.moveTo(gx,T);x.lineTo(gx,H-B);x.moveTo(L,gy);x.lineTo(W-R_,gy);x.stroke();
    x.textAlign='center';x.fillText(fmt(x0+(x1-x0)*t/5),gx,H-B+15);x.textAlign='right';x.fillText(fmt(y1-(y1-y0)*t/5),L-5,gy+4);
    if(s2){x.fillStyle='#ff8c1a';x.textAlign='left';x.fillText(fmt(z1-(z1-z0)*t/5),W-R_+5,gy+4);x.fillStyle='#9aa7b2';}}
  x.textAlign='center';x.fillText(opt.xl||'',L+(W-L-R_)/2,H-4);
  x.save();x.translate(12,T+(H-T-B)/2);x.rotate(-Math.PI/2);x.fillText(opt.yl||'',0,0);x.restore();
  series.forEach(s=>{const YY=s.ax===2?Y2:Y;x.strokeStyle=s.col;x.lineWidth=2;x.setLineDash(s.dash?[5,4]:[]);x.beginPath();let pen=false;
    s.pts.forEach(p=>{if(p[1]==null){pen=false;return;}if(pen)x.lineTo(X(p[0]),YY(p[1]));else{x.moveTo(X(p[0]),YY(p[1]));pen=true;}});x.stroke();
    if(s.dots){x.fillStyle=s.col;s.pts.forEach(p=>{if(p[1]==null)return;x.beginPath();x.arc(X(p[0]),YY(p[1]),3,0,6.2832);x.fill();});}});
  x.setLineDash([]);(opt.marks||[]).forEach(m=>{x.strokeStyle=m.col||'#ffd54a';x.setLineDash([4,3]);x.beginPath();x.moveTo(X(m.x),T);x.lineTo(X(m.x),H-B);x.stroke();x.setLineDash([]);});
  x.fillStyle='#5c6b77';x.textAlign='right';x.fillText(signTx(),W-R_-2,T+12);x.textAlign='left';
  return {X,Y};
}
const tblRows=rows=>rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('');

/* --- 1) 1B profil: cetvel boyunca değer eğrisi, FWHM ve %20-%80 penumbra --- */
function planeVal(vol,id,depth,u,w){
  /* görünüm düzleminde çift doğrusal ara değer (piksel merkezleri u+.5) */
  const g=geo[id](vol),d=VIEWS.find(x=>x.id===id).d,base=[0,0,0];base[d]=depth;
  const uu=clamp(u-.5,0,g.w-1),ww=clamp(w-.5,0,g.h-1),u0=Math.floor(uu),w0=Math.floor(ww),u1=Math.min(g.w-1,u0+1),w1=Math.min(g.h-1,w0+1),fu=uu-u0,fw=ww-w0;
  const v=(a,b)=>volAt(vol,fromUV(id,a,b,base,vol));
  return (v(u0,w0)*(1-fu)+v(u1,w0)*fu)*(1-fw)+(v(u0,w1)*(1-fu)+v(u1,w1)*fu)*fw;
}
function profileOf(s,r,bandPx=1){
  const vol=s.vol,g=geo[r.id](vol),du=r.b[0]-r.a[0],dw=r.b[1]-r.a[1],Lmm=Math.hypot(du*g.pw,dw*g.ph);
  const Lpx=Math.hypot(du,dw)||1,nu=-dw/Lpx,nw=du/Lpx,bw=Math.max(1,Math.min(21,bandPx|0)),half=(bw-1)/2;
  const n=clamp(Math.ceil(Lpx*4),8,2000),pts=[],ov=[];
  const d=VIEWS.find(x=>x.id===r.id).d;
  for(let i=0;i<=n;i++){
    const t=i/n,u=r.a[0]+du*t,w=r.a[1]+dw*t;
    let val=0;
    if(bw<=1){val=planeVal(vol,r.id,r.depth,u,w);}
    else{
      let sum=0,cnt=0;
      for(let b=-half;b<=half;b++){
        const ub=clamp(u+nu*b,0,g.w-1),wb=clamp(w+nw*b,0,g.h-1);
        sum+=planeVal(vol,r.id,r.depth,ub,wb);cnt++;
      }
      val=cnt?sum/cnt:0;
    }
    pts.push([Lmm*t,val]);
    if(S.ov){const base=[0,0,0];base[d]=r.depth;const c=fromUV(r.id,clamp(Math.floor(u),0,g.w-1),clamp(Math.floor(w),0,g.h-1),base,vol);const o=ovValueAt(c);ov.push([Lmm*t,o==null?null:o]);}
  }
  /* kaplama dizisi pts ile aynı sırada, hacim dışında null */
  return {pts,ov:ov.some(p=>p[1]!=null)?ov:[],L:Lmm,band:bw};
}
/* Radix-2 1B FFT büyüklük spektrumu (Hann pencereli, DC çıkarılmış, lp/mm frekans ekseni) */
function profileFFT(pts,Lmm){
  const m=pts.length;if(m<8||!(Lmm>0))return [];
  let N=1;while(N<m&&N<1024)N<<=1;if(N>m)N>>=1;if(N<8)return [];
  const re=new Float64Array(N),im=new Float64Array(N);
  let mean=0;
  for(let i=0;i<N;i++){const idx=Math.min(m-1,Math.round(i*(m-1)/(N-1)));re[i]=pts[idx][1];mean+=re[i];}
  mean/=N;
  for(let i=0;i<N;i++){const hann=0.5*(1-Math.cos(2*Math.PI*i/(N-1)));re[i]=(re[i]-mean)*hann;}
  for(let i=1,j=0;i<N;i++){let bit=N>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){const tr=re[i];re[i]=re[j];re[j]=tr;}}
  for(let len=2;len<=N;len<<=1){
    const ang=-2*Math.PI/len,wR=Math.cos(ang),wI=Math.sin(ang);
    for(let i=0;i<N;i+=len){
      let cR=1,cI=0;
      for(let j=0;j<len/2;j++){
        const uR=re[i+j],uI=im[i+j],k=i+j+len/2;
        const vR=re[k]*cR-im[k]*cI,vI=re[k]*cI+im[k]*cR;
        re[i+j]=uR+vR;im[i+j]=uI+vI;re[k]=uR-vR;im[k]=uI-vI;
        const nR=cR*wR-cI*wI;cI=cR*wI+cI*wR;cR=nR;
      }
    }
  }
  const dx=Lmm/(N-1),out=[];
  for(let k=1;k<N/2;k++)out.push([k/(N*dx),Math.hypot(re[k],im[k])*2/N]);
  return out;
}
/* düzeyi geçtiği noktayı doğrusal ara değerle bulur (i0'dan dir yönünde) */
function crossAt(pts,i0,dir,lv){for(let i=i0;i+dir>=0&&i+dir<pts.length;i+=dir){const a=pts[i],b=pts[i+dir];if((a[1]-lv)*(b[1]-lv)<=0&&a[1]!==b[1])return a[0]+(lv-a[1])/(b[1]-a[1])*(b[0]-a[0]);}return null;}
function profileStats(pts){
  let mi=0,ni=0,sum=0;pts.forEach((p,i)=>{if(p[1]>pts[mi][1])mi=i;if(p[1]<pts[ni][1])ni=i;sum+=p[1];});
  const mx=pts[mi][1],mn=pts[ni][1],mean=sum/pts.length;
  let sq=0;pts.forEach(p=>{const d=p[1]-mean;sq+=d*d;});
  const st={max:mx,min:mn,mean,sd:Math.sqrt(sq/pts.length),maxAt:pts[mi][0]};
  /* tepe profili (doz, PET, yoğun lezyon): taban en düşük değer kabul edilir */
  const lv=p=>mn+(mx-mn)*p;
  if(mi>0&&mi<pts.length-1&&mx>mn){
    const l50=crossAt(pts,mi,-1,lv(.5)),r50=crossAt(pts,mi,1,lv(.5));if(l50!=null&&r50!=null)st.fwhm=r50-l50;
    const l20=crossAt(pts,mi,-1,lv(.2)),l80=crossAt(pts,mi,-1,lv(.8)),r20=crossAt(pts,mi,1,lv(.2)),r80=crossAt(pts,mi,1,lv(.8));
    if(l20!=null&&l80!=null)st.penL=Math.abs(l80-l20);if(r20!=null&&r80!=null)st.penR=Math.abs(r20-r80);
    /* düzlük: tepenin %80 genişliğinin orta %80'inde (Dmaks−Dmin)/(Dmaks+Dmin) */
    if(l80!=null&&r80!=null&&r80>l80){const c=(l80+r80)/2,h=(r80-l80)*.4,inn=pts.filter(p=>p[0]>=c-h&&p[0]<=c+h).map(p=>p[1]);
      if(inn.length>2){const a=Math.max(...inn),b=Math.min(...inn);st.flat=b>=0&&(a+b)>0?(a-b)/(a+b)*100:null;}}
  }
  return st;
}
function showProfile(s,r,title0,bandPx=1){
  const title=typeof title0==='function'?title0():title0;
  const pr=profileOf(s,r,bandPx),st=profileStats(pr.pts),u=unitOf(s.vol),fft=profileFFT(pr.pts,pr.L);
  const w=mkWin('profWin','Profil',780);w.querySelector('h2').textContent=TX('Profil');w.querySelector('.sub').textContent=title+` · ${pr.L.toFixed(1)} mm`+(pr.band>1?` · ${TX('Bant')} ${pr.band} px`:'');
  const b=w.querySelector('.wbody');
  b.innerHTML=`<div class="row" style="align-items:center;margin-bottom:6px;font-size:12.5px">
    <label style="display:inline-flex;align-items:center;gap:6px">${esc(TX('Bant genişliği'))}:
      <select id="profBand">${[1,3,5,9,15,21].map(v=>`<option value="${v}"${v===pr.band?' selected':''}>${v} px</option>`).join('')}</select>
    </label>
    <span id="profFftInfo" style="margin-left:auto;color:var(--mute);font:11.5px var(--mono)"></span>
  </div>
  <canvas id="profCv" width="720" height="240" class="histcv" aria-label="Profil"></canvas>
  ${fft.length?`<div style="font-size:11.5px;color:var(--mute);margin:6px 0 2px">${esc(TX('1B FFT Frekans Spektrumu (lp/mm)'))}</div><canvas id="profFftCv" width="720" height="140" class="histcv" aria-label="FFT"></canvas>`:''}
  <div class="tagwrap"><table class="dvhtbl"></table></div>
  <div class="row"><button class="btn" type="button" id="profCsv">${esc(TX('CSV kopyala'))}</button></div>`;
  const ser=[{pts:pr.pts,col:'#4cc2b0'}];if(pr.ov.length)ser.push({pts:pr.ov,col:'#ff8c1a',dash:true,ax:2});
  lineChart(b.querySelector('#profCv'),ser,{xl:TX('Uzaklık (mm)'),yl:TX('Değer')+(u?' ('+u.trim()+')':''),marks:[{x:st.maxAt}]});
  const fftCv=b.querySelector('#profFftCv');
  if(fftCv&&fft.length){
    let pk=fft[0];fft.forEach(p=>{if(p[1]>pk[1])pk=p;});
    lineChart(fftCv,[{pts:fft,col:'#7aa2ff'}],{xl:'Frekans (lp/mm)',yl:'Genlik',marks:[{x:pk[0]}]});
    b.querySelector('#profFftInfo').textContent=`FFT tepe: ${pk[0].toFixed(3)} lp/mm (${fmt(pk[1])})`;
    fftCv.onpointermove=e=>{
      const rc=fftCv.getBoundingClientRect(),t=clamp((e.clientX-rc.left-54)/Math.max(1,rc.width-70),0,1);
      const p=fft[Math.min(fft.length-1,Math.round(t*(fft.length-1)))];
      if(p)b.querySelector('#profFftInfo').textContent=`f = ${p[0].toFixed(3)} lp/mm · |FFT| = ${fmt(p[1])}`;
    };
  }
  const rows=[[TX('Uzunluk'),pr.L.toFixed(1)+' mm'+(pr.band>1?` (${TX('Bant')} ${pr.band} px)`:'')],[TX('En düşük')+' · '+TX('En yüksek'),`${fmt(st.min)} · ${fmt(st.max)}${u}`],[TX('Ortalama')+' ± SD',`${fmt(st.mean)} ± ${fmt(st.sd)}${u}`]];
  /* hava içeren BT profilinde (en düşük < −100 HU) tepe ölçüleri anlamsızdır, gösterilmez */
  if(s.vol.mod==='CT'&&st.min<-100){delete st.fwhm;delete st.penL;delete st.penR;}
  if(st.fwhm!=null)rows.push(['FWHM',st.fwhm.toFixed(2)+' mm']);
  if(st.penL!=null||st.penR!=null)rows.push([TX('Penumbra %20-%80 (sol · sağ)'),`${st.penL!=null?st.penL.toFixed(2):'–'} · ${st.penR!=null?st.penR.toFixed(2):'–'} mm`]);
  if(st.flat!=null)rows.push([TX('Düzlük (orta %80)'),st.flat.toFixed(2)+' %']);
  if(pr.ov.length)rows.push([TX('Turuncu kesikli çizgi: füzyon kaplaması (sağ eksen)'),'']);
  b.querySelector('table').innerHTML=tblRows(rows);
  b.querySelector('#profBand').onchange=e=>showProfile(s,r,title0,+e.target.value||1);
  b.querySelector('#profCsv').onclick=async()=>{const t=['# '+SIGN.full+' · '+VER,'mm,deger'+(pr.ov.length?',kaplama':''),...pr.pts.map((p,i)=>`${p[0].toFixed(3)},${p[1]}${pr.ov.length?','+(pr.ov[i]&&pr.ov[i][1]!=null?pr.ov[i][1]:''):''}`)].join('\n');
    try{await navigator.clipboard.writeText(t);setStatus(TX('Profil panoya kopyalandı.'));}catch(_){setStatus('Pano erişimi reddedildi. Metni kutudan elle kopyalayın.',true);}};
  w._redraw=()=>showProfile(s,r,title0,pr.band);w.hidden=false;
}
/* cetvel listesindeki satıra Profil düğmesi */
function rulerExtraBtn(li,s,r,i){
  li.querySelector('.del').insertAdjacentHTML('beforebegin','<button class="hist" type="button" title="Profil" aria-label="Profil">📈</button>');
  li.querySelector('.hist').onclick=()=>showProfile(s,r,()=>`${TX('Cetvel')} ${i+1}`);
}

/* --- 2) plan kalite indeksleri (DVH penceresi): RTOG ve Paddick CI, HI (ICRU 83), Paddick GI --- */
/* eşik: doz kayıt adımının yarısı kadar tolerans (60 Gy plato 59,9997 olarak saklanabilir) */
const doseThr=(D,lv)=>lv-Math.abs(D.slope||0)/2;
function dosePIV(D,lv){const n=D.data.length,vv=D.sx*D.sy*D.sz/1000,t=doseThr(D,lv);let c=0;for(let i=0;i<n;i++)if(D.data[i]*D.slope+D.icpt>=t)c++;return c*vv;}
/* hedefin referans dozu alan hacmi (TV_PIV), yapı örneklemesiyle */
function tvPIV(D,r,lv){const t=doseThr(D,lv);let n=0;const dv=scanROI(r,P=>{if(doseAtPatient(D,P)>=t)n++;});return n*dv/1000;}
function renderPlanIdx(){
  const tb=$('#dvhTbl');if(!tb||!dvhRes)return;let box=$('#piBox');
  if(!box){box=document.createElement('div');box.id='piBox';tb.parentElement.insertAdjacentElement('afterend',box);}
  const {res,res2,ref,ds,ds2}=dvhRes,isT=x=>/ptv|ctv|gtv|hedef|target/i.test(x.r.name),hi=x=>x.D50>0?(x.D2-x.D98)/x.D50:null;
  if(!res.some(isT)){box.innerHTML='';return;}
  /* A ve (varsa) B planı için ayrı satırlar */
  const rows=[];
  [[res,ds,res2?' (A)':''],[res2,ds2,' (B)']].forEach(([L,dset,tag])=>{if(!L||!dset)return;const D=ensureVol(dset);
    let piv=null,piv50=null;if(ref){piv=dosePIV(D,ref);piv50=dosePIV(D,ref*.5);}
    /* yalnız bu dozun hedefleri: reçete dozunun en az yarısını alan (D50 ≥ %50 Rx); başka planların hedefleri gösterilmez */
    L.filter(isT).filter(x=>!ref||x.D50>=0.5*ref).forEach(x=>{const tvp=ref?tvPIV(D,x.r,ref):null;
      rows.push([x.r.name+tag,x.cc.toFixed(2),ref?(piv/x.cc).toFixed(2):'–',ref&&piv>0?(tvp*tvp/(x.cc*piv)).toFixed(2):'–',hi(x)!=null?hi(x).toFixed(3):'–',ref&&piv>0?(piv50/piv).toFixed(2):'–']);});});
  if(!rows.length){box.innerHTML='';return;}
  box.innerHTML=`<h3 class="dch"><span>${esc(TX('Plan kalite indeksleri'))}</span></h3><div class="tagwrap"><table class="dvhtbl"><tr>${[TX('Yapı'),TX('Hacim (cm³)'),'CI RTOG','CI Paddick','HI (ICRU 83)','GI Paddick'].map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${tblRows(rows)}</table></div>
<p class="menuhint">${ref?esc(TX('Referans doz'))+': '+fmt(ref)+' Gy · ':''}${esc(TX('CI RTOG = PIV / TV · CI Paddick = TV_PIV² / (TV × PIV) · HI = (D2 − D98) / D50 · GI = PIV %50 / PIV %100. PIV: referans dozu alan hacim (doz ızgarasının tamamı).'))}${ref?' '+esc(TX('Yalnız referans dozun en az yarısını alan hedefler gösterilir; başka planların hedefleri listelenmez.')):' '+esc(TX('CI ve GI için RT sekmesinde referans doz girin.'))}</p>`;
}

/* --- 3) ızgarada 3B imleç: tıklanan nokta aynı referans çerçevesindeki tüm kutularda işaretlenir --- */
S.xref=null;
function patOf(vol,i,j,k){const G=vol.geom;return [0,1,2].map(a=>G.O[a]+G.r[a]*vol.sx*i+G.c[a]*vol.sy*j+G.n[a]*vol.sz*k);}
function voxOf(vol,P){const G=vol.geom,d=[P[0]-G.O[0],P[1]-G.O[1],P[2]-G.O[2]],dt=a=>d[0]*a[0]+d[1]*a[1]+d[2]*a[2];return [dt(G.r)/vol.sx,dt(G.c)/vol.sy,dt(G.n)/vol.sz];}
const sameFor=(a,b)=>(a.forUid||'')===(b.forUid||'');
function setXref(c,u,w){
  const vol=c.vol;if(!vol||!vol.geom||!vol.geom.hasPos)return;
  const P=patOf(vol,u-.5,w-.5,c.k);S.xref={P,for:vol.forUid||''};
  S.grid.cells.forEach(o=>{if(o===c||!o.vol||!o.vol.geom||!o.vol.geom.hasPos||!sameFor(o.vol,vol))return;const v=voxOf(o.vol,P);
    if(v[2]>-.5&&v[2]<o.vol.nz-.5&&v[0]>-.5&&v[0]<o.vol.nx-.5&&v[1]>-.5&&v[1]<o.vol.ny-.5)o.k=clamp(Math.round(v[2]),0,o.vol.nz-1);});
  $('#probe').textContent=`${TX('3B imleç')} · x ${P[0].toFixed(1)}  y ${P[1].toFixed(1)}  z ${P[2].toFixed(1)} mm`;
  requestRender();
}
function drawXref(c,ctx,T,dpr){
  const X=S.xref,vol=c.vol;if(!X||!vol||!vol.geom||!vol.geom.hasPos||(vol.forUid||'')!==X.for)return;
  const v=voxOf(vol,X.P);if(v[0]<-.5||v[1]<-.5||v[0]>vol.nx-.5||v[1]>vol.ny-.5)return;
  const [x,y]=T.P(v[0]+.5,v[1]+.5),on=Math.abs(v[2]-c.k)<=.6,r=9*dpr,g=3*dpr;
  ctx.save();ctx.strokeStyle=on?'#ffb020':'rgba(255,176,32,.55)';ctx.lineWidth=1.8*dpr;if(!on)ctx.setLineDash([3*dpr,3*dpr]);
  ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x-g,y);ctx.moveTo(x+g,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y-g);ctx.moveTo(x,y+g);ctx.lineTo(x,y+r);ctx.stroke();ctx.restore();
}

/* --- 4) dinamik seride zaman-yoğunluk eğrisi ve Dixon faz-içi/faz-dışı yağ oranı (elips üzerinden) --- */
const baseKey=s=>s.key.split('|').slice(0,3).join('|'),splitId=s=>{const p=s.key.split('|')[3];return p?p.split('=')[0]:null;};
function phaseSiblings(s){
  const id=splitId(s);if(!id||!['t','acq','tt'].includes(id))return [];
  const L=S.series.filter(o=>baseKey(o)===baseKey(s)&&splitId(o)===id).sort((a,b)=>a.sub-b.sub);return L.length>=3?L:[];
}
function seriesTime(o){
  const v=ensureVol(o),t=v.sliceTags&&v.sliceTags[0];if(!t)return null;const g=k=>{const e=t.get(k);return e&&e.v&&e.v[0]!=null?String(e.v[0]):'';};
  const tt=parseFloat(g(0x00181060));if(isFinite(tt)&&tt>0)return tt/1000;
  return dcmTime(g(0x00080032))??dcmTime(g(0x00080033));
}
function showTIC(s,r,title0){
  const title=typeof title0==='function'?title0():title0;
  const L=phaseSiblings(s);if(!L.length)return;
  setStatus(TX('Zaman-yoğunluk eğrisi hesaplanıyor.'));
  const rows=[],pts=[];let t0=null;
  L.forEach((o,i)=>{const v=ensureVol(o);if(v.nx!==s.vol.nx||v.ny!==s.vol.ny||v.nz!==s.vol.nz)return;const st=ellipseStats(r,v);if(!st)return;
    let t=seriesTime(o);if(t!=null){if(t0==null)t0=t;t-=t0;if(t<-43200)t+=86400;}
    pts.push([t!=null?t:i,st.mean]);rows.push([String(i+1),t!=null?t.toFixed(0):'–',fmt(st.mean)]);});
  if(pts.length<3){setStatus(TX('Fazların boyutu uyuşmuyor. Eğri çizilemedi.'),true);return;}
  const b0=pts[0][1],pct=v=>b0?(v-b0)/Math.abs(b0)*100:0;rows.forEach((r,i)=>r.push(pct(pts[i][1]).toFixed(1)+' %'));
  /* sınıflama: erken tepe (fazların ilk yarısı) ile son faz arasındaki değişim */
  const half=Math.max(1,Math.ceil((pts.length-1)/2));let pk=1;for(let i=1;i<=half;i++)if(pts[i][1]>pts[pk][1])pk=i;
  const ch=pts[pk][1]?(pts[pts.length-1][1]-pts[pk][1])/Math.abs(pts[pk][1])*100:0;
  const typ=ch>10?TX('Tip I: süregelen artış'):ch<-10?TX('Tip III: yıkanma (washout)'):TX('Tip II: plato');
  const w=mkWin('ticWin','Zaman-yoğunluk eğrisi',760);w.querySelector('h2').textContent=TX('Zaman-yoğunluk eğrisi');w.querySelector('.sub').textContent=title;
  const b=w.querySelector('.wbody');
  b.innerHTML=`<canvas width="720" height="280" class="histcv"></canvas><p class="calcres"><b></b></p><div class="tagwrap"><table class="dvhtbl"></table></div><p class="menuhint"></p>`;
  lineChart(b.querySelector('canvas'),[{pts,col:'#4cc2b0',dots:true}],{xl:t0!=null?TX('Zaman (sn)'):TX('Faz'),yl:TX('Ortalama sinyal')});
  b.querySelector('b').textContent=`${typ} · ${TX('erken tepeden son faza değişim')} ${ch.toFixed(1)} %`;
  b.querySelector('table').innerHTML=`<tr>${[TX('Faz'),TX('Zaman (sn)'),TX('Ortalama sinyal'),TX('İlk faza göre')].map(h=>`<th>${esc(h)}</th>`).join('')}</tr>`+tblRows(rows);
  b.querySelector('.menuhint').textContent=TX('Sınıflama yaklaşık: erken tepeden son faza %10 üstü artış Tip I, ±%10 Tip II, %10 üstü düşüş Tip III. Kontrast öncesi faz ilk fazdır. Tanı için protokol ve kılavuz esas alınır.');
  w._redraw=()=>showTIC(s,r,title0);w.hidden=false;setStatus(typ);
}
const DIX={ip:/(^|[^a-z])(in|ip|inphase|in[ _-]phase)([^a-z]|$)/i,op:/(^|[^a-z])(opp|op|out|outphase|out[ _-]phase|opposed)([^a-z]|$)/i,f:/(^|[^a-z])(f|fat)([^a-z]|$)/i,w:/(^|[^a-z])(w|water)([^a-z]|$)/i};
function dixonBase(d){return String(d||'').replace(/[_ -](in|ip|inphase|in[ _-]phase|opp|op|out|outphase|out[ _-]phase|opposed|f|fat|w|water)([_ -].*)?$/i,'').toLowerCase();}
function dixonSet(s){
  if(s.mod!=='MR')return null;const kind=d=>['ip','op','f','w'].find(k=>DIX[k].test(String(d||'').split(' · ')[0].replace(/.*?(_[a-z]+)$/i,'$1')))||null;
  const me=kind(s.desc);if(!me)return null;const bs=dixonBase(s.desc),set={[me]:s};
  /* aynı ad kökü, aynı alt seri eki (· #n) ve aynı referans çerçevesi; kendi serisi öncelikli */
  const subOf=d=>String(d||'').split(' · ').slice(1).join(' · '),fr=x=>(x.vol&&x.vol.forUid)||sTag(x,0x00200052);
  S.series.forEach(o=>{if(o===s||o.mod!=='MR'||dixonBase(o.desc)!==bs||subOf(o.desc)!==subOf(s.desc)||fr(o)!==fr(s))return;const k=kind(o.desc);if(!k||set[k])return;
    const v=o.vol||null,sv=s.vol;if(v&&(v.nx!==sv.nx||v.ny!==sv.ny||v.nz!==sv.nz))return;if(!v&&o.entries&&o.entries.length!==s.n)return;set[k]=o;});
  return (set.ip&&set.op)||(set.f&&set.w)?set:null;
}
function showDixon(s,r,title0){
  const title=typeof title0==='function'?title0():title0;
  const set=dixonSet(s);if(!set)return;const m=o=>{const v=ensureVol(o);if(v.nx!==s.vol.nx||v.ny!==s.vol.ny||v.nz!==s.vol.nz)return null;const st=ellipseStats(r,v);return st?st.mean:null;};
  const rows=[];
  if(set.ip&&set.op){const ip=m(set.ip),op=m(set.op);if(ip!=null&&op!=null&&ip>0){const si=(ip-op)/ip*100;
    rows.push([TX('Faz-içi ortalama'),fmt(ip)],[TX('Faz-dışı ortalama'),fmt(op)],[TX('Sinyal düşüşü (IP − OP) / IP'),si.toFixed(1)+' %'],[TX('Yaklaşık yağ sinyal oranı (IP − OP) / 2IP'),(si/2).toFixed(1)+' %'],
      [TX('Sürrenal: sinyal düşüşü %16,5 üstü lipitten zengin adenomla uyumlu'),si>16.5?TX('Evet'):TX('Hayır')]);}}
  if(set.f&&set.w){const f=m(set.f),wv=m(set.w);if(f!=null&&wv!=null&&f+wv>0)rows.push([TX('Yağ oranı F / (F + W)'),(f/(f+wv)*100).toFixed(1)+' %'],[TX('Karaciğer: %5 üstü yağlanma lehine (proton yoğunluğu yağ oranı değildir)'),'']);}
  if(!rows.length){setStatus(TX('Dixon serilerinde değer okunamadı.'),true);return;}
  const w=mkWin('dixWin','Dixon yağ oranı',620);w.querySelector('h2').textContent=TX('Dixon yağ oranı');w.querySelector('.sub').textContent=title+' · '+Object.values(set).map(o=>o.desc).join(' / ');
  w.querySelector('.wbody').innerHTML=`<div class="tagwrap"><table class="dvhtbl">${tblRows(rows)}</table></div><p class="menuhint">${esc(TX('Değerler aynı elips konumundan okunur. Seriler aynı boyutta ve aynı konumda olmalıdır. Tanı için kılavuz esas alınır.'))}</p>`;
  w._redraw=()=>showDixon(s,r,title0);w.hidden=false;
}
function roiExtraBtns(li,s,r,i){
  const del=li.querySelector('.del');
  if(phaseSiblings(s).length){del.insertAdjacentHTML('beforebegin','<button class="hist tic" type="button" title="Zaman-yoğunluk eğrisi" aria-label="Zaman-yoğunluk eğrisi">⌁</button>');li.querySelector('.tic').onclick=()=>showTIC(s,r,()=>`${TX('Elips')} ${i+1}`);}
  if(dixonSet(s)){del.insertAdjacentHTML('beforebegin','<button class="hist dix" type="button" title="Dixon yağ oranı" aria-label="Dixon yağ oranı">◐</button>');li.querySelector('.dix').onclick=()=>showDixon(s,r,()=>`${TX('Elips')} ${i+1}`);}
}

/* --- 5) ek hesaplayıcılar --- */
const XCALC={
  eqd:{label:'EQD2 / BED',form:(L,S2)=>L('Toplam doz (Gy)','eD')+L('Fraksiyon sayısı','eN')+L('α/β (Gy)','eAB')+`<p class="menuhint">${esc(TX('Örnek α/β: tümör ve erken yanıt veren doku 10, geç yanıt veren doku 3, prostat 1,5.'))}</p>`,
    init:()=>{$('#eAB').value=10;},
    run:()=>{const D=num('eD'),n=num('eN'),ab=num('eAB');if(D==null||!(n>0)||!(ab>0))return [];const d=D/n,bed=D*(1+d/ab),eqd=bed/(1+2/ab);
      return [`${TX('Fraksiyon dozu')} ${fmt(d)} Gy`,`BED ${bed.toFixed(2)} Gy`,`EQD2 ${eqd.toFixed(2)} Gy`,TX('Doğrusal-kuadratik model. Tedavi süresi ve onarım etkisi hesaba katılmaz.')];}},
  psa:{label:'PSA dansitesi',form:L=>L('PSA (ng/ml)','pP')+L('Uzunluk (mm)','pL')+L('Genişlik (mm)','pW')+L('Yükseklik (mm)','pH')+L('ya da hacim (ml)','pV'),
    run:()=>{const p=num('pP'),a=num('pL'),b=num('pW'),c=num('pH');let v=num('pV');if(v==null&&a!=null&&b!=null&&c!=null)v=a*b*c*Math.PI/6/1000;if(p==null||!(v>0))return v>0?[`${TX('Prostat hacmi')} ${v.toFixed(1)} ml`]:[];
      const d=p/v;return [`${TX('Prostat hacmi')} ${v.toFixed(1)} ml (${TX('elipsoid: U × G × Y × 0,52')})`,`${TX('PSA dansitesi')} ${d.toFixed(3)} ng/ml/ml`,d>=0.15?TX('0,15 ve üstü: klinik anlamlı kanser riski artmış (PI-RADS ile birlikte değerlendirilir).'):TX('0,15 altı.')];}},
  tir:{label:'ACR TI-RADS',form:(L,S2)=>S2('Bileşim','tC',[['0','Kistik ya da süngerimsi'],['1','Karışık kistik-solid'],['2','Solid ya da neredeyse solid']])+
      S2('Ekojenite','tE',[['0','Anekoik'],['1','Hiper ya da izoekoik'],['2','Hipoekoik'],['3','Çok hipoekoik']])+S2('Şekil','tS',[['0','Genişliği boyundan fazla'],['3','Boyu genişliğinden fazla']])+
      S2('Kenar','tM',[['0','Düzgün ya da belirsiz'],['2','Loblu ya da düzensiz'],['3','Tiroid dışına uzanım']])+
      `<fieldset class="cf"><legend>${esc(TX('Ekojenik odaklar (birden çok seçilebilir)'))}</legend>${[['tF1',1,'Makrokalsifikasyon'],['tF2',2,'Periferik (kenar) kalsifikasyon'],['tF3',3,'Noktasal ekojenik odak']].map(([id,p,t])=>`<label class="chk"><input type="checkbox" id="${id}" data-p="${p}"> ${esc(TX(t))}</label>`).join('')}</fieldset>`+L('En büyük çap (mm)','tD'),
    run:()=>{const pt=['tC','tE','tS','tM'].reduce((a,id)=>a+(+$('#'+id).value||0),0)+['tF1','tF2','tF3'].reduce((a,id)=>a+($('#'+id).checked?+$('#'+id).dataset.p:0),0);
      const tr=pt<=1?1:pt===2?2:pt===3?3:pt<=6?4:5,d=num('tD'),lim={3:[25,15],4:[15,10],5:[10,5]}[tr];
      const out=[`${TX('Puan')} ${pt} · TR${tr}`,TX(['','Benign. İİAB gerekmez.','Şüpheli değil. İİAB gerekmez.','Hafif şüpheli.','Orta şüpheli.','Yüksek şüpheli.'][tr])];
      if(lim)out.push(`${TX('İİAB')} ≥ ${lim[0]/10} cm · ${TX('izlem')} ≥ ${lim[1]/10} cm`);
      if(lim&&d!=null)out.push(d>=lim[0]?TX('Bu boyutta İİAB önerilir.'):d>=lim[1]?TX('Bu boyutta ultrason izlemi önerilir.'):TX('Bu boyutta işlem gerekmez.'));
      out.push(TX('ACR TI-RADS 2017. Süngerimsi nodül ve diğer ayrıntılar için kılavuza bakın.'));return out;}},
  bos:{label:'Bosniak 2019 (BT)',form:(L,S2)=>S2('Kontrastlanan duvar, septa ya da nodül','bE',[['0','Yok'],['1','Var']])+L('En kalın duvar ya da septa (mm)','bT')+L('Septa sayısı','bS')+
      S2('Düzensiz kalınlaşma (≤ 3 mm geniş açılı çıkıntı)','bI',[['0','Yok'],['1','Var']])+S2('Nodül (≥ 4 mm geniş açılı ya da her boyutta dar açılı çıkıntı)','bN',[['0','Yok'],['1','Var']])+L('Yoğunluk (HU)','bH')+
      S2('Faz','bP',[['u','Kontrastsız'],['p','Portal venöz']]),
    run:()=>{const e=$('#bE').value==='1',t=num('bT'),ns=num('bS')||0,irr=$('#bI').value==='1',nod=$('#bN').value==='1',hu=num('bH'),ph=$('#bP').value;let c,why;
      /* yağ yoğunluğu: kistik kitle değil, Bosniak uygulanmaz */
      if(hu!=null&&hu<=-10)return [TX('Yağ yoğunluğu (−10 HU ve altı): anjiyomiyolipom düşünülür. Bosniak sınıflaması yağ içeren kitlelere uygulanmaz.'),...(nod||e||irr?[TX('Nodül ya da kontrastlanan kısım varsa AML ile RCC ayırımı için MR önerilir.')]:[])];
      if(nod&&e){c='IV';why='Kontrastlanan nodül.';}
      else if(e&&((t!=null&&t>=4)||irr)){c='III';why='Kontrastlanan kalın (≥ 4 mm) ya da düzensiz duvar veya septa.';}
      else if(e&&((t!=null&&t>=3)||ns>=4)){c='IIF';why='Düzgün, hafif kalın (3 mm) kontrastlanan duvar ya da septa veya 4 ve üstü ince septa.';}
      else if(ns>=1&&ns<=3){c='II';why='1-3 ince (≤ 2 mm) septa.';}
      else if(hu!=null&&hu>=-9&&hu<=20){c='I';why='İnce düzgün duvar, septa yok, sıvı yoğunluğu (−9 ile 20 HU).';}
      else if(hu!=null&&ph==='u'&&hu>=70){c='II';why='Kontrastsız BT\'de homojen, belirgin hiperdens (≥ 70 HU).';}
      else if(hu!=null&&ph==='p'&&hu>=21&&hu<=30){c='II';why='Portal venöz fazda homojen 21-30 HU.';}
      else if(hu!=null&&ph==='u'&&hu>20&&hu<70)return [TX('Kontrastsız BT\'de 21-69 HU tanısal değildir. Kontrastlı BT ya da MR gerekir.'),TX('Bosniak 2019 BT sürümünün özetidir. Kalsifikasyon sınıfı değiştirmez. Ayrıntı için kılavuza bakın.')];
      else if(hu!=null&&ph==='p'&&hu>30&&!e){c='II';why='Homojen, kontrastlanmayan, 20 HU üstü (kontrastlanma gösterildiyse).';}
      else if(hu==null)return [TX('Bilgileri girin.')];
      /* ör. portal venözde 30 HU üstü, ince duvarlı, septasız: 2019 BT sınıflarında karşılığı yok */
      else return [TX('Bu bulgu birleşimi Bosniak 2019 BT sınıflarına uymuyor. Kistik kitle için MR ile değerlendirme önerilir.'),TX('Bosniak 2019 BT sürümünün özetidir. Kalsifikasyon sınıfı değiştirmez. Ayrıntı için kılavuza bakın.')];
      return [`Bosniak ${c}`,TX(why),TX({I:'Benign. İzlem gerekmez.',II:'Benign. İzlem gerekmez.',IIF:'İzlem önerilir (6. ay, 12. ay, sonra yıllık 5 yıl).',III:'Cerrahi ya da aktif izlem değerlendirilir.',IV:'Cerrahi değerlendirme.'}[c]),TX('Bosniak 2019 BT sürümünün özetidir. Kalsifikasyon sınıfı değiştirmez. Ayrıntı için kılavuza bakın.')];}},
};

/* --- 6) oturumu kaydet / geri yükle (JSON): ölçümler, işaretler, çizilen yapılar, füzyon kaydırması --- */
const SESS_KEYS=['markers','rulers','trul','rois','vois','angs','recs','notes'];
const strip=o=>JSON.parse(JSON.stringify(o,(k,v)=>k==='st'||k==='roi'||k==='vox'?undefined:v));
function sessionSave(){
  const ser=S.series.filter(s=>!s.sample);if(!ser.length){setStatus(TX('Kaydedilecek görüntü yok.'),true);return;}
  const out={app:'DICOM GÖRÜNTÜLEYİCİ',ver:VER,author:'Medical Physicist Yemliha Enes Tuten',license:'GPL-3.0-or-later',saved:new Date().toISOString(),series:{},rt:[],offs:{},keys:[]};
  ser.forEach(s=>{const o={};SESS_KEYS.forEach(k=>{if(s[k]&&s[k].length)o[k]=strip(s[k]);});
    if(s.spine&&s.spine.length){o.spine=s.spine.map(x=>({c:x.c,idx:x.idx,name:x.name}));o.spineAnchor=s.spineAnchor?s.spine.indexOf(s.spineAnchor):-1;}
    if(s.grows&&s.grows.length)o.grows=s.grows.map(g=>({no:g.no,name:g.name,seed:g.seed,st:g.st,roi:g.roi?g.roi.name:null}));
    if(Object.keys(o).length)out.series[s.key]=o;});
  const us=S.rt.sets.find(x=>x.user);if(us){out.rtFor=us.forUid||'';out.rt=us.rois.map(r=>({name:r.name,color:r.color,show:r.show,contours:r.contours.map(c=>({type:c.type,pts:c.pts,user:true,grow:!!c.grow,interp:!!c.interp,sz:c.sz}))}));}
  const bySid=new Map(S.series.map(s=>[s._sid,s]));
  Object.entries(S.offs||{}).forEach(([k,v])=>{const [a,b]=k.split('-').map(Number),A=bySid.get(a),B=bySid.get(b);if(A&&B&&v.some(x=>x))out.offs[A.key+'>>'+B.key]=v;});
  (S.keys||[]).forEach(k=>{if(k.ctx&&k.ctx.s&&!k.ctx.s.sample)out.keys.push({name:k.name,img:k.img,w:k.w,h:k.h,ctx:{...k.ctx,s:k.ctx.s.key}});});
  const blob=new Blob([JSON.stringify(out)],{type:'application/json'});
  download(URL.createObjectURL(blob),`DICOM_oturum_${stamp()}.json`);
  setStatus(TX('Oturum kaydedildi. Dosyada hasta adı yoktur; seri kimlikleri (UID) vardır.'));
}
function sessionLoad(){
  let inp=$('#sessIn');if(!inp){inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.id='sessIn';inp.hidden=true;document.body.appendChild(inp);}
  inp.value='';inp.onchange=async()=>{const f=inp.files[0];if(!f)return;
    try{const j=JSON.parse(await f.text());if(!j||j.app!=='DICOM GÖRÜNTÜLEYİCİ'||!j.series)throw new Error(TX('Bu dosya bir oturum dosyası değil.'));
      const byKey=new Map(S.series.map(s=>[s.key,s]));let hit=0,miss=0;
      Object.entries(j.series).forEach(([k,o])=>{const s=byKey.get(k);if(!s){miss++;return;}hit++;
        SESS_KEYS.forEach(q=>{if(o[q])s[q]=o[q];});
        if(o.spine){s.spine=o.spine.map(x=>({...x}));s.spineAnchor=o.spineAnchor>=0?s.spine[o.spineAnchor]:s.spine[0]||null;}
        if(o.grows)s.grows=o.grows.map(g=>({...g,roi:null,_roi:g.roi}));});
      if(j.rt&&j.rt.length){const fresh=!S.rt.sets.some(x=>x.user),us=userSet();
        /* yapılar kaydedildikleri referans çerçevesine bağlanır (açık seriye değil) */
        if(j.rtFor!=null&&(fresh||!us.rois.length))us.forUid=j.rtFor;j.rt.forEach(r=>{if(us.rois.some(q=>q.name===r.name))return;const nr=newUserRoi(r.name);
        if(r.color){nr.color=r.color;nr.css=`rgb(${r.color.join(',')})`;}nr.show=r.show!==false;nr.contours=r.contours;roiChanged(nr);});
        S.series.forEach(s=>(s.grows||[]).forEach(g=>{if(g._roi){g.roi=us.rois.find(q=>q.name===g._roi)||null;delete g._roi;}}));}
      Object.entries(j.offs||{}).forEach(([k,v])=>{const [a,b]=k.split('>>'),A=byKey.get(a),B=byKey.get(b);if(!A||!B)return;const sid=x=>x._sid||(x._sid=++SID_N);S.offs[sid(A)+'-'+sid(B)]=v;});
      (j.keys||[]).forEach(k=>{const s=byKey.get(k.ctx&&k.ctx.s);if(s&&!S.keys.some(q=>q.img===k.img))S.keys.push({...k,ctx:{...k.ctx,s}});});
      if(S.ov&&S.cur){const ov=S.ov.series;setOverlay(ov);}
      if(S.cur){renderMarks();renderRulers();}renderRT();requestRender();
      setStatus(`${TX('Oturum yüklendi')}: ${hit} ${TX('seri eşleşti')}${miss?`, ${miss} ${TX('seri bulunamadı (önce aynı görüntüleri yükleyin)')}`:''}.`,!hit);}
    catch(err){setStatus(TX('Oturum yüklenemedi: ')+err.message,true);}};
  inp.click();
}

/* --- 7) dönen 3B MIP (PET için ters gri) --- */
let MIP=null;
function mipSource(){
  if(S.mode!=='grid'&&S.ov&&isPET(S.ov.vol.mod))return S.ov.series;
  return curSeries();
}
async function startMIP(){
  const s=mipSource();if(!s){setStatus(TX('Önce bir seri açın.'),true);return;}
  const vol=ensureVol(s);if(vol.color||vol.nz<8){setStatus(TX('MIP için en az 8 kesitli gri tonlu seri gerekir.'),true);return;}
  if(MIP&&MIP.t)clearInterval(MIP.t);
  const w=mkWin('mipWin','3B MIP',720);w.querySelector('h2').textContent=TX('3B MIP (dönen)');w.querySelector('.sub').textContent=shortName(s);
  const b=w.querySelector('.wbody');
  b.innerHTML=`<canvas class="mipcv" aria-label="MIP"></canvas><div class="row"><button class="btn" type="button" id="mipPlay">${esc(TX('Durdur'))}</button><label>${esc(TX('Açı'))} <input id="mipAng" type="range" min="0" max="35" value="0"></label><label>${esc(TX('Üst sınır'))} <input id="mipHi" type="range" min="1" max="100" value="60"></label><span id="mipInfo" class="menuhint"></span></div>`;
  const prevClose=w._onclose;w._onclose=()=>{if(MIP&&MIP.t){clearInterval(MIP.t);MIP.t=0;}if(prevClose)prevClose();};
  w.hidden=false;
  const st=Math.max(1,Math.ceil(Math.max(vol.nx,vol.ny)/256)),sk=Math.max(1,Math.ceil(vol.nz/400));
  const px=Math.min(vol.sx,vol.sy)*st,cx=(vol.nx-1)/2,cy=(vol.ny-1)/2,Wd=Math.ceil(Math.hypot(vol.nx*vol.sx,vol.ny*vol.sy)/px)+2,Hd=Math.ceil(vol.nz/sk);
  const up=vol.geom&&vol.geom.hasPos?vol.geom.n[2]>=0:true,N=36,frames=new Array(N).fill(null),pet=isPET(vol.mod);
  const lo=pet?0:pct(vol,1),top=pct(vol,99.9),d=vol.data,nxy=vol.nx*vol.ny;
  const cv=b.querySelector('canvas'),ctx=cv.getContext('2d');
  /* çizim boyutu: hacim küçük olsa da yaklaşık 560 px yüksekliğe ölçeklenir (en-boy oranı mm'ye göre) */
  {const h0=Hd*vol.sz*sk/px,sc=Math.max(1,560/h0);cv.width=Math.round(Wd*sc);cv.height=Math.round(h0*sc);}
  MIP={s,ang:0,t:0,play:true,frames};
  const build=a=>{const th=a*2*Math.PI/N,co=Math.cos(th),si=Math.sin(th),out=new Float32Array(Wd*Hd).fill(-Infinity),h0=Wd/2;
    for(let kk=0;kk<Hd;kk++){const k=kk*sk,row=(up?Hd-1-kk:kk)*Wd,bk=k*nxy;
      for(let j=0;j<vol.ny;j+=st){const y=(j-cy)*vol.sy,bj=bk+j*vol.nx;for(let i=0;i<vol.nx;i+=st){const x=(i-cx)*vol.sx,u=Math.round((x*co+y*si)/px+h0);const v=d[bj+i];if(v>out[row+u])out[row+u]=v;}}}
    for(let q=0;q<out.length;q++){out[q]=out[q]===-Infinity?lo:out[q]*vol.slope+vol.icpt;}return out;};
  const off=document.createElement('canvas');off.width=Wd;off.height=Hd;const octx=off.getContext('2d'),img=octx.createImageData(Wd,Hd),P32=new Uint32Array(img.data.buffer);
  const draw=()=>{const f=frames[MIP.ang];if(!f)return;const hi=lo+(top-lo)*(+$('#mipHi').value/100);
    for(let q=0;q<f.length;q++){let g=Math.round(clamp((f[q]-lo)/(hi-lo||1),0,1)*255);if(pet)g=255-g;P32[q]=0xFF000000|(g<<16)|(g<<8)|g;}
    octx.putImageData(img,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(off,0,0,cv.width,cv.height);
    ctx.fillStyle=pet?'#333':'#ddd';ctx.font='12px sans-serif';ctx.fillText(`${MIP.ang*10}°`,6,16);
    $('#mipAng').value=MIP.ang;$('#mipInfo').textContent=`${TX('Üst sınır')} ${fmt(hi)}${unitOf(vol)}`;};
  w._redraw=()=>{w.querySelector('h2').textContent=TX('3B MIP (dönen)');$('#mipPlay').textContent=TX(MIP.play?'Durdur':'Oynat');draw();};
  $('#mipHi').oninput=draw;$('#mipAng').oninput=e=>{MIP.ang=+e.target.value;MIP.play=false;$('#mipPlay').textContent=TX('Oynat');draw();};
  $('#mipPlay').onclick=()=>{MIP.play=!MIP.play;$('#mipPlay').textContent=TX(MIP.play?'Durdur':'Oynat');};
  let drag=null;cv.onpointerdown=e=>{drag=e.clientX;MIP.play=false;$('#mipPlay').textContent=TX('Oynat');cv.setPointerCapture(e.pointerId);};
  cv.onpointermove=e=>{if(drag==null)return;const dx=e.clientX-drag;if(Math.abs(dx)>=6){MIP.ang=((MIP.ang+(dx>0?1:-1))%N+N)%N;drag=e.clientX;draw();}};
  cv.onpointerup=cv.onpointercancel=()=>{drag=null;};
  const me=MIP;setStatus(TX('3B MIP hazırlanıyor.'));
  for(let a=0;a<N;a++){if(MIP!==me||w.hidden)return;frames[a]=build(a);if(a===0)draw();if(a%4===3)await new Promise(r=>setTimeout(r));}
  setStatus(TX('3B MIP hazır. Sürükleyerek döndürebilirsiniz.'));
  me.t=setInterval(()=>{if(w.hidden){clearInterval(me.t);me.t=0;return;}if(me.play){me.ang=(me.ang+1)%N;draw();}},120);
}

/* --- 8) seri paneli: hasta → tetkik → seri gruplaması (katlanabilir) --- */
S.stFold=S.stFold||{};
function sTags(s){return s.vol&&s.vol.sliceTags&&s.vol.sliceTags[0]||(s.entries&&s.entries[0]&&s.entries[0].m.tags)||null;}
function sTag(s,k){const t=sTags(s),e=t&&t.get(k);return e&&e.v&&e.v[0]!=null?String(e.v[0]).trim():'';}
function studyGroups(){
  const pats=new Map();
  S.series.forEach((s,i)=>{
    const pid=s.sample?'~':(sTag(s,0x00100020)+'|'+sTag(s,0x00100010)),stu=s.sample?'~':(sTag(s,0x0020000D)||sTag(s,0x00080020)||'?');
    if(!pats.has(pid))pats.set(pid,{name:sTag(s,0x00100010).replace(/\^+/g,' ').trim(),id:sTag(s,0x00100020),studies:new Map()});
    const P=pats.get(pid);if(!P.studies.has(stu)){const d=sTag(s,0x00080020);P.studies.set(stu,{date:/^\d{8}$/.test(d)?`${d.slice(6,8)}.${d.slice(4,6)}.${d.slice(0,4)}`:d,desc:sTag(s,0x00081030),list:[]});}
    P.studies.get(stu).list.push(i);});
  return pats;
}
function groupHead(cls,key,text,n){
  const h=document.createElement('button');h.type='button';h.className='sgh '+cls;h.setAttribute('data-nt','');const fold=!!S.stFold[key];
  h.setAttribute('aria-expanded',String(!fold));h.textContent=`${fold?'▸':'▾'} ${text} (${n})`;
  h.onclick=()=>{S.stFold[key]=!S.stFold[key];renderStudies();};return h;
}


/* --- 9) yazılan dozu gösterme: 'Doz … cGy / %' kutusu (boşsa tüm doz) --- */
S.doseQ=0;
function doseRefFor(ds){
  const V=ds&&ds.vol;if(!V)return typeof doseRefGy==='function'?doseRefGy():0;
  const pl=S.rt&&S.rt.plans||[];
  const rx=(ds.refPlan&&pl.find(x=>x.sop===ds.refPlan&&x.rx>0))||(V.forUid&&pl.find(x=>x.forUid===V.forUid&&x.rx>0))||pl.find(x=>x.rx>0);
  return S.refDose>0?S.refDose:rx?rx.rx:V.hmax||0;
}
function parseDoseQ(t,unitVal,doseSer){
  t=String(t||'').trim().toLowerCase().replace(',','.');if(!t)return 0;
  const v=parseFloat(t);if(!(v>0))return 0;
  const gy=/gy/.test(t)&&!/cgy/.test(t);if(gy)return v;
  const u=unitVal||($('#doseQUnit')&&$('#doseQUnit').value)||'cgy';
  const pct=/%/.test(t)||(!/cgy/.test(t)&&u==='pct');
  if(pct){const ref=doseSer?doseRefFor(doseSer):(typeof doseRefGy==='function'?doseRefGy():(S.ov&&S.ov.vol?S.ov.vol.hmax:0));return ref>0?ref*v/100:0;}
  return v/100;
}
function applyDoseQ(){
  const q=parseDoseQ($('#doseQ').value);S.doseQ=q;requestRender();
  const c4i=$('#c4DoseQ'),c4u=$('#c4DoseQUnit');
  if(c4i)c4i.value=$('#doseQ').value;
  if(c4u&&$('#doseQUnit'))c4u.value=$('#doseQUnit').value;
  if(!S.ov||S.ov.vol.mod!=='RTDOSE')return;
  const mx=S.ov.vol.hmax,ref=typeof doseRefGy==='function'?doseRefGy():mx;
  if(q>0)setStatus(()=>`${TX('Gösterilen doz')}: ≥ ${fmt(q*100)} cGy (${fmt(q)} Gy${ref>0?' · '+fmt(q/ref*100)+'%':''})${mx>0&&q>mx?' · '+TX('Bu doz plandaki en yüksek dozdan büyük.')+' '+fmt(mx*100)+' cGy':''}`,mx>0&&q>mx);
  else setStatus(()=>TX('Tüm doz gösteriliyor.'));
}
$('#doseQ').addEventListener('input',applyDoseQ);
if($('#doseQUnit'))$('#doseQUnit').addEventListener('change',applyDoseQ);
$('#doseQ').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();$('#doseQ').value='';applyDoseQ();$('#doseQ').blur();}else if(e.key==='Enter'){e.preventDefault();$('#doseQ').blur();}});
$('#doseQX').onclick=()=>{$('#doseQ').value='';applyDoseQ();};
/* doz ekrandayken görüntü üzerinde rakam yazmak bu kutuya yazar (1-6 pencere kısayolları yerine) */
addEventListener('keydown',e=>{
  if(!S.ov||S.ov.vol.mod!=='RTDOSE'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.target.isContentEditable)return;
  if(!/^[0-9]$/.test(e.key))return;
  if([...document.querySelectorAll('.welcome')].some(w=>!w.hidden))return;
  e.preventDefault();e.stopImmediatePropagation();
  const i=$('#doseQ');i.value=e.key;i.focus();applyDoseQ();
},true);
