/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- V.7 radyoloji araçları 2: pencere kısayolları, çıkarma, kalibrasyon, anahtar görüntü, bölge histogramı,
   omurga numaralama, önceki tetkikle karşılaştırma, hesaplayıcılar, anonim DICOM dışa aktarma ---------- */

/* --- ortak küçük pencere (iletişim kutusu) --- */
function mkWin(id,title,width){
  let w=document.getElementById(id);if(w)return w;
  w=document.createElement('div');w.className='welcome';w.id=id;w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.hidden=true;
  w.innerHTML=`<div class="wbox" style="width:min(${width||640}px,100%)"><header><h2></h2><p class="sub"></p><span class="whbtns"><button class="btn wmin" type="button" title="Küçült" aria-label="Küçült">—</button><button class="btn wx" type="button" title="Kapat" aria-label="Kapat">×</button></span></header><div class="wbody"></div><div class="wfoot"><span></span><button class="btn go" type="button">Kapat</button></div></div>`;
  w.querySelector('h2').textContent=title;
  /* pencere ×, arka plan ya da Esc ile kapanınca bekleyen soru da İptal sayılır (w._onclose) */
  const close=()=>{w.hidden=true;if(typeof unminimizeWin==='function')unminimizeWin(id);const f=w._onclose;w._onclose=null;if(f)f();};
  w.querySelector('.wfoot .go').onclick=close;
  w.querySelector('.whbtns .wx').onclick=close;
  w.querySelector('.whbtns .wmin').onclick=e=>{e.stopPropagation();if(typeof minimizeWin==='function')minimizeWin(w);else close();};
  w.addEventListener('click',e=>{if(e.target===w)close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!w.hidden)close();});
  document.body.appendChild(w);return w;
}
function pickDialog(title,items){
  return new Promise(res=>{
    const w=mkWin('pickWin2',title,520);w.querySelector('h2').textContent=TX(title);w.querySelector('.sub').textContent='';
    const b=w.querySelector('.wbody');b.innerHTML='';const ul=document.createElement('div');ul.className='pklist';
    let done=false;const fin=v=>{if(done)return;done=true;w._onclose=null;w.hidden=true;res(v);};w._onclose=()=>fin(null);
    items.forEach(it=>{const bt=document.createElement('button');bt.className='btn';bt.type='button';bt.textContent=it.label;bt.onclick=()=>fin(it.value);ul.appendChild(bt);});
    b.appendChild(ul);w.querySelector('.wfoot .go').onclick=()=>fin(null);w.hidden=false;
  });
}
function curSeries(){if(S.mode==='grid'){const c=S.grid.cells[S.grid.sel];return c&&c.vol?c.series:null;}return S.cur;}

/* --- 1) pencere kısayolları (1–6): BT, CBCT, MR ve PET modalitesine göre otomatik --- */
const WIN_KEYS_BY_MOD={
  CT:{'1':'lung','2':'medi','3':'bone','4':'brain','5':'abd','6':'liver'},
  CBCT:{'1':'cbct_lung','2':'cbct_pelvis','3':'cbct_bone','4':'cbct_hn','5':'cbct_soft','6':'cbct_hi'},
  MR:{'1':'mr_std','2':'mr_t1','3':'mr_t2','4':'mr_flair','5':'mr_dwi','6':'mr_pelvis'},
  PET:{'1':'pet_s6','2':'pet_s10','3':'pet_s15','4':'pet_s4','5':'pet_s8','6':'pet'}
};
addEventListener('keydown',e=>{
  if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey||!S.cur)return;
  if(!'123456'.includes(e.key))return;
  /* doz kaplaması açıkken rakamlar 'Doz … cGy' kutusuna gider (p3f_rt2.js) */
  if(S.ov&&S.ov.vol&&S.ov.vol.mod==='RTDOSE')return;
  const s=curSeries();if(!s||!s.vol||s.vol.color)return;
  const mk=modKind(s.vol,s),p=(WIN_KEYS_BY_MOD[mk]||WIN_KEYS_BY_MOD.CT)[e.key];
  if(!p)return;
  $('#preset').value=p;applyPreset(p);
  const o=$('#preset').selectedOptions[0];setStatus(`${TX('Pencere')} (${mk}): ${o?o.textContent:p}`);
});

/* --- 2) çıkarma görüntüsü: ana seri − kaplama (füzyon eşlemesiyle, hizalama dahil) --- */
async function makeSubtraction(){
  if(S.mode!=='mpr'||!S.cur||!S.ov){setStatus('Çıkarma için önce iki seriyi füzyonla birleştirin: kontrastlı seri ana görüntü, kontrastsız seri kaplama olsun.',true);return;}
  const A=S.cur.vol,O=S.ov.vol,M=S.ov.M;
  if(A.color||O.color){setStatus('Renkli görüntüde çıkarma yapılamaz.',true);return;}
  setStatus(TX('Çıkarma görüntüsü hesaplanıyor'));await tick();
  const {nx,ny,nz}=A,nxy=nx*ny,f=new Float32Array(nxy*nz);let lo=Infinity,hi=-Infinity;
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const q=k*nxy+j*nx+i,x=M[0][0]*i+M[0][1]*j+M[0][2]*k+M[0][3],y=M[1][0]*i+M[1][1]*j+M[1][2]*k+M[1][3],z=M[2][0]*i+M[2][1]*j+M[2][2]*k+M[2][3];
    const b=sampleVol(O,x,y,z),d=b!==b?0:(A.data[q]*A.slope+A.icpt)-(b*O.slope+O.icpt);f[q]=d;if(d<lo)lo=d;if(d>hi)hi=d;
  }
  if(!(hi>lo)){hi=lo+1;}
  const slope=(hi-lo)/65535,icpt=lo,data=new Uint16Array(f.length);
  for(let i=0;i<f.length;i++)data[i]=Math.round((f[i]-icpt)/slope);
  const hist=new Uint32Array(65536);let mn=65535,mxi=0;for(let i=0;i<data.length;i++){const v=data[i];hist[v]++;if(v<mn)mn=v;if(v>mxi)mxi=v;}
  const ww=Math.max(1,Math.min(hi-lo,Math.max(Math.abs(lo),Math.abs(hi)))),
    vol=Object.assign({},A,{id:++volCounter,data,min:mn,max:mxi,slope,icpt,hist:hist.slice(mn,mxi+1),hmin:mn*slope+icpt,hmax:mxi*slope+icpt,wc:0,ww,lut:null,lutKey:'',sliceTags:A.sliceTags,suvF:1});
  const desc=`${S.cur.desc||'A'} − ${S.ov.series.desc||'B'}`;
  const s={key:'sub'+vol.id,name:`SUB · ${desc}`,desc,snum:0,n:nz,entries:null,vol,markers:[],mod:A.mod,color:false,derived:true};
  S.series.push(s);refreshSeriesList();goMPR(s);
  setStatus(`SUB · ${desc}: ${fmt(lo)} … ${fmt(hi)}${unitOf(A)}`);
}

/* --- 3) kalibrasyon: son cetvelin gerçek uzunluğuna göre piksel aralığı --- */
async function calibrate(){
  let vol,len=null;
  if(S.mode==='grid'){const c=S.grid.cells[S.grid.sel];if(!c||!c.vol)return;vol=c.vol;const r=(c.series.trul||[]).slice(-1)[0];if(r)len=Math.hypot((r.b[0]-r.a[0])*vol.sx,(r.b[1]-r.a[1])*vol.sy);}
  else{if(!S.cur)return;vol=S.cur.vol;const r=(S.cur.rulers||[]).filter(x=>x.id==='ax').slice(-1)[0];if(r)len=rulerLen('ax',vol,r);}
  if(!(len>0)){setStatus('Önce uzunluğu bilinen bir nesnenin üzerine aksiyel görünümde (ya da ızgara kutusunda) cetvel çizin.',true);return;}
  const cur=vol.psKnown?`${len.toFixed(2)} mm`:`${len.toFixed(1)} px`;
  const ans=await askText('Cetvelle kalibre et',`${TX('Bu cetvelin gerçek uzunluğu (mm):')} (${TX('şu an')} ${cur})`,'',true);if(ans==null)return;
  const real=parseFloat(String(ans).replace(',','.'));if(!(real>0)){setStatus('Geçerli bir uzunluk girin.',true);return;}
  const f=real/len;vol.sx*=f;vol.sy*=f;vol.psKnown=true;vol.cal=true;
  VIEWS.forEach(v=>{v.key='';});(S.grid.cells||[]).forEach(c=>{if(c.el)c.el.key='';});
  renderRulers();requestRender();
  setStatus(`${TX('Kalibrasyon yapıldı')}: 1 ${TX('piksel')} = ${vol.sx.toFixed(4)} mm`);
}

/* --- 4) anahtar görüntüler: ekrandaki ana görüntünün kopyası --- */
S.keys=[];
function addKey(){
  let cv,name,ctx;
  if(S.mode==='grid'){const c=S.grid.cells[S.grid.sel];if(!c||!c.vol)return;cv=c.el.cv;name={s:shortName(c.series),v:null,k:c.k};ctx={grid:true,s:c.series,k:c.k};}
  else{if(!S.cur)return;const v=VIEWS.find(x=>x.id===S.main);cv=v.cv;name={s:shortName(S.cur),v:v.name,k:S.c[v.d]};ctx={grid:false,s:S.cur,c:[...S.c],main:S.main};}
  const sc=Math.min(1,720/Math.max(cv.width,cv.height)),o=document.createElement('canvas');o.width=Math.max(1,Math.round(cv.width*sc));o.height=Math.max(1,Math.round(cv.height*sc));
  o.getContext('2d').drawImage(cv,0,0,o.width,o.height);
  S.keys.push({name,img:o.toDataURL('image/png'),w:o.width,h:o.height,ctx});renderRulers();
  setStatus(TX('Anahtar görüntü eklendi')+': '+keyName(S.keys[S.keys.length-1]));
}
/* ad gösterim anında dile göre kurulur */
function keyName(k){const n=k.name;if(typeof n==='string')return n;return [n.s,n.v?TX(n.v):null,TX('kesit '+(n.k+1))].filter(Boolean).join(' · ');}
function renderKeys(){
  let box=$('#keyBox');
  if(!box){box=document.createElement('div');box.id='keyBox';const after=$('#recistBox')||$('#rulerList');if(!after)return;after.after(box);}
  if(!S.keys.length){box.innerHTML='';return;}
  box.innerHTML=`<h3 class="dch"><span>${esc(TX('Anahtar görüntüler'))}</span> (${S.keys.length})</h3><div class="keylist"></div><div class="row"><button class="btn" type="button" id="keyDl">${esc(TX('PNG olarak indir'))}</button></div>`;
  const L=box.querySelector('.keylist');
  S.keys.forEach((k,i)=>{const d=document.createElement('div');d.className='keyitem';d.setAttribute('data-nt','');
    d.innerHTML=`<img alt=""><span></span><button class="del" type="button">×</button>`;d.querySelector('.del').setAttribute('aria-label',TX('Sil'));/* data-nt içinde: etiket TX ile */d.querySelector('img').src=k.img;d.querySelector('span').textContent=`${i+1}. ${keyName(k)}`;
    d.querySelector('img').onclick=()=>goKey(k);d.querySelector('.del').onclick=()=>{S.keys.splice(i,1);renderRulers();};L.appendChild(d);});
  box.querySelector('#keyDl').onclick=keysPNG;
}
function goKey(k){
  const c=k.ctx;if(!c||!c.s)return;
  if(!S.series.includes(c.s)){setStatus(TX('Bu anahtar görüntünün serisi kapatıldı.'),true);return;}
  if(c.grid){
    /* ızgarada alınan görüntü: seri ızgaradaysa o kutuda o kesite, değilse 3 kesitte aksiyel o kesite */
    if(S.mode==='grid'){const i=S.grid.cells.findIndex(x=>x.series===c.s&&x.vol);if(i>=0){selectCell(i);setCellK(S.grid.cells[i],c.k);setStatus(keyName(k));return;}}
    goMPR(c.s);const v=S.cur.vol;S.c=[v.nx>>1,v.ny>>1,clamp(c.k,0,v.nz-1)];S.main='ax';
  }else{if(S.mode!=='mpr'||S.cur!==c.s)goMPR(c.s);S.c=[...c.c];S.main=c.main;}
  S.full=false;layout();syncUI();requestRender();setStatus(keyName(k));
}
function keysPNG(){
  if(!S.keys.length)return;
  const cols=Math.min(2,S.keys.length),cw=Math.max(...S.keys.map(k=>k.w)),ch=Math.max(...S.keys.map(k=>k.h)),lab=24,pad=8,rows=Math.ceil(S.keys.length/cols);
  const out=document.createElement('canvas');out.width=cols*(cw+pad)+pad;out.height=rows*(ch+lab+pad)+pad+28;const x=out.getContext('2d');
  x.fillStyle='#0d1013';x.fillRect(0,0,out.width,out.height);x.font='13px sans-serif';x.textBaseline='middle';
  let pending=S.keys.length;
  S.keys.forEach((k,i)=>{const im=new Image();im.onload=()=>{const c=i%cols,r=Math.floor(i/cols),X=pad+c*(cw+pad),Y=pad+r*(ch+lab+pad);
    x.fillStyle='#e8eef3';x.fillText(`${i+1}. ${keyName(k)}`,X,Y+lab/2);x.drawImage(im,X,Y+lab);
    if(--pending===0){x.fillStyle='#7f8d98';x.fillText(`${signTx()} · ${VER} · ${new Date().toLocaleString()}`,pad,out.height-14);download(out.toDataURL('image/png'),`DICOM_anahtar_${stamp()}.png`);}};im.src=k.img;});
}

/* --- 5) bölge histogramı (elips ve küre içi değerler) --- */
function roiValues(kind,o,vol){
  const vals=[];
  if(kind==='ell'){
    const g=geo[o.id](vol),cu=(o.a[0]+o.b[0])/2,cw=(o.a[1]+o.b[1])/2,ru=Math.abs(o.b[0]-o.a[0])/2,rw=Math.abs(o.b[1]-o.a[1])/2;
    const d=VIEWS.find(x=>x.id===o.id).d,base=[...S.c];base[d]=o.depth;
    for(let w=Math.max(0,Math.floor(cw-rw));w<=Math.min(g.h-1,Math.ceil(cw+rw));w++)for(let u=Math.max(0,Math.floor(cu-ru));u<=Math.min(g.w-1,Math.ceil(cu+ru));u++){
      const a=(u+.5-cu)/ru,b=(w+.5-cw)/rw;if(a*a+b*b>1)continue;vals.push(volAt(vol,fromUV(o.id,u,w,base,vol)));}
  }else{
    const {sx,sy,sz,nx,ny,nz}=vol,[ci,cj,ck]=o.c,r=o.r,di=Math.ceil(r/sx),dj=Math.ceil(r/sy),dk=Math.ceil(r/sz);
    for(let k=Math.max(0,ck-dk);k<=Math.min(nz-1,ck+dk);k++)for(let j=Math.max(0,cj-dj);j<=Math.min(ny-1,cj+dj);j++)for(let i=Math.max(0,ci-di);i<=Math.min(nx-1,ci+di);i++){
      const x=(i-ci)*sx,y=(j-cj)*sy,z=(k-ck)*sz;if(x*x+y*y+z*z>r*r)continue;vals.push(volAt(vol,[i,j,k]));}
  }
  return vals;
}
function histStats(vals){
  const a=Float64Array.from(vals).sort(),n=a.length;if(!n)return null;
  const q=p=>a[Math.min(n-1,Math.max(0,Math.round(p/100*(n-1))))];let s=0,s2=0;for(const v of a){s+=v;s2+=v*v;}
  const mean=s/n;return {n,mean,sd:Math.sqrt(Math.max(0,s2/n-mean*mean)),min:a[0],max:a[n-1],med:q(50),p10:q(10),p90:q(90),sorted:a};
}
function showHist(kind,o,title0){
  const title=typeof title0==='function'?title0():title0;
  const s=S.cur;if(!s)return;const vol=s.vol,vals=roiValues(kind,o,vol),st=histStats(vals);if(!st)return;
  const w=mkWin('histWin','Bölge histogramı',720);w.querySelector('h2').textContent=TX('Bölge histogramı');w.querySelector('.sub').textContent=title;
  const u=unitOf(vol),b=w.querySelector('.wbody');
  b.innerHTML='<canvas width="680" height="260" class="histcv" aria-label="Histogram"></canvas><div class="tagwrap"><table class="dvhtbl"></table></div>';
  const cv=b.querySelector('canvas'),x=cv.getContext('2d'),W=cv.width,H=cv.height,L=44,R=10,T=10,B=30,NB=60,lo=st.min,hi=st.max>st.min?st.max:st.min+1,bw=(hi-lo)/NB,h=new Array(NB).fill(0);
  for(const v of st.sorted)h[Math.min(NB-1,Math.floor((v-lo)/bw))]++;
  const mx=Math.max(...h);x.fillStyle='#05080a';x.fillRect(0,0,W,H);x.strokeStyle='#3a4550';x.strokeRect(L,T,W-L-R,H-T-B);
  x.fillStyle='#4cc2b0';h.forEach((c,i)=>{const bh=(H-T-B)*c/mx,bx=L+(W-L-R)*i/NB;x.fillRect(bx+.5,H-B-bh,(W-L-R)/NB-1,bh);});
  x.fillStyle='#c9d3dc';x.font='11px sans-serif';x.textAlign='center';
  for(let t=0;t<=4;t++){const v=lo+(hi-lo)*t/4;x.fillText(fmt(v),L+(W-L-R)*t/4,H-B+16);}
  x.textAlign='right';x.fillText(String(mx),L-4,T+10);x.fillText('0',L-4,H-B);
  if(vol.mod==='CT'&&lo<-10&&hi>-10){const X=L+(W-L-R)*(-10-lo)/(hi-lo);x.strokeStyle='#ffd54a';x.setLineDash([4,3]);x.beginPath();x.moveTo(X,T);x.lineTo(X,H-B);x.stroke();x.setLineDash([]);}
  const rows=[[TX('Nokta sayısı'),String(st.n)],[TX('Ortalama'),fmt(st.mean)+u],[TX('Standart sapma'),fmt(st.sd)+u],[TX('Ortanca'),fmt(st.med)+u],['P10 · P90',`${fmt(st.p10)} · ${fmt(st.p90)}${u}`],[TX('En düşük')+' · '+TX('En yüksek'),`${fmt(st.min)} · ${fmt(st.max)}${u}`]];
  if(vol.mod==='CT'){const fat=st.sorted.filter(v=>v<=-10).length/st.n*100;rows.push([TX('−10 HU ve altı'),fat.toFixed(1)+' %']);}
  b.querySelector('table').innerHTML=rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('');
  w._redraw=()=>{w.querySelector('h2').textContent=TX('Bölge histogramı');showHist(kind,o,title0);};w.hidden=false;
}

/* --- 6) omurga numaralama ---
   Adlar tıklama sırasına göre değil, omurların hasta ekseninde (yukarıdan aşağı) sırasına göre verilir.
   Bir etiketin adı sabittir (çapa); diğerleri ona göre numaralanır. Etikete tekrar tıklanınca adı değiştirilir. */
const SPINE=['C1','C2','C3','C4','C5','C6','C7','T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12','L1','L2','L3','L4','L5','S1'];
function zOfVox(vol,c){const G=vol.geom;return G.hasPos?G.O[2]+G.r[2]*vol.sx*c[0]+G.c[2]*vol.sy*c[1]+G.n[2]*vol.sz*c[2]:c[2];}
function mmBetween(vol,a,b){const G=vol.geom,d=[0,1,2].map(i=>a[i]-b[i]);if(!G.hasPos)return Math.hypot(d[0]*vol.sx,d[1]*vol.sy,d[2]*vol.sz);
  const P=x=>[0,1,2].map(q=>G.r[q]*vol.sx*x[0]+G.c[q]*vol.sy*x[1]+G.n[q]*vol.sz*x[2]),p=P(a),r=P(b);return Math.hypot(p[0]-r[0],p[1]-r[1],p[2]-r[2]);}
/* sayfa içi seçim penceresi (tarayıcının prompt penceresi bazı ortamlarda engellenir) */
function spinePick(title,cur){
  return new Promise(res=>{
    const w=mkWin('spineWin',title,560);w.querySelector('h2').textContent=TX(title);
    w.querySelector('.sub').textContent=TX('Tıkladığınız omurun adını seçin. Diğer etiketler yukarı ve aşağı doğru sırayla numaralanır. Bir etiketin üzerine tıklayarak adını değiştirebilirsiniz.');
    const b=w.querySelector('.wbody');b.innerHTML='';const g=document.createElement('div');g.className='spgrid';
    let done=false;const fin=v=>{if(done)return;done=true;w._onclose=null;w.hidden=true;res(v);};w._onclose=()=>fin(null);
    SPINE.forEach(n=>{const bt=document.createElement('button');bt.type='button';bt.className='btn'+(n===cur?' on':'');bt.textContent=n;bt.onclick=()=>fin(n);g.appendChild(bt);});
    b.appendChild(g);w.querySelector('.wfoot .go').onclick=()=>fin(null);w.hidden=false;
  });
}
/* her etiketin sıra numarası (idx) saklanır; ad SPINE[idx]. Silme diğer adları değiştirmez. */
function spineSorted(s){const vol=s.vol;return (s.spine||[]).slice().sort((a,b)=>zOfVox(vol,b.c)-zOfVox(vol,a.c));}
function spineApply(s){(s.spine||[]).forEach(o=>{o.name=SPINE[o.idx];});}
function spineOk(s){return (s.spine||[]).every(o=>o.idx>=0&&o.idx<SPINE.length);}
function spineInsert(s,o){
  const vol=s.vol,L=spineSorted(s),z=zOfVox(vol,o.c);let p=0;while(p<L.length&&zOfVox(vol,L[p].c)>z)p++;
  const up=L[p-1],lo=L[p],save=L.map(x=>x.idx);
  if(up&&lo){
    if(lo.idx-up.idx>1)o.idx=up.idx+1;
    else{
      /* boşluk yok: çapanın karşı tarafındaki etiketler bir kaydırılır */
      const ar=s.spineAnchor?L.indexOf(s.spineAnchor):-1;
      if(ar>=p){L.slice(0,p).forEach(x=>x.idx--);o.idx=lo.idx-1;}else{L.slice(p).forEach(x=>x.idx++);o.idx=up.idx+1;}
    }
  }else if(lo)o.idx=lo.idx-1;else o.idx=up.idx+1;
  s.spine.push(o);
  if(!spineOk(s)){rmFrom(s.spine,o);L.forEach((x,i)=>{x.idx=save[i];});return false;}
  spineApply(s);return true;
}
async function spineAdd(c){
  const s=S.cur;if(!s)return;s.spine=s.spine||[];const vol=s.vol;
  s.spine.forEach(o=>{if(o.idx==null)o.idx=SPINE.indexOf(o.name);});
  /* var olan bir etiketin yakınına tıklandıysa: adını değiştir, tüm dizi aynı miktarda kayar (boşluklar korunur) */
  const near=s.spine.find(o=>mmBetween(vol,o.c,c)<8);
  if(near){const n=await spinePick('Omur adını seçin',near.name);if(!n)return;
    const d=SPINE.indexOf(n)-near.idx;s.spine.forEach(o=>{o.idx+=d;});
    if(!spineOk(s)){s.spine.forEach(o=>{o.idx-=d;});setStatus('Bu adla diğer omurlar C1-S1 aralığının dışına çıkıyor.',true);return;}
    s.spineAnchor=near;spineApply(s);renderRulers();requestRender();return;}
  const o={c:[...c],name:'',idx:-1};
  if(!s.spine.length){const n=await spinePick('İlk omuru seçin','L5');if(!n)return;o.idx=SPINE.indexOf(n);o.name=n;s.spine.push(o);s.spineAnchor=o;}
  else if(!spineInsert(s,o)){setStatus('Omur sırası bitti (C1-S1). Daha fazla omur eklenemez.',true);return;}
  renderRulers();requestRender();
  setStatus(`${TX('Omur')} ${o.name}`);
}
function drawSpine(v,ctx,vol,T,dpr){
  const s=S.cur;(s.spine||[]).forEach(o=>{
    if(v.id==='ax'&&o.c[2]!==S.c[2])return;
    const [u,w]=toUV(v.id,o.c,vol),[X,Y]=T.P(u+.5,w+.5);
    ctx.save();ctx.globalAlpha=1;ctx.strokeStyle='#9fe870';ctx.fillStyle='#9fe870';ctx.lineWidth=2*dpr;ctx.beginPath();ctx.arc(X,Y,5*dpr,0,6.2832);ctx.stroke();
    labelAt(ctx,o.name,X+9*dpr,Y+4*dpr,'#9fe870',dpr);const tw=ctx.measureText(o.name).width;ctx.restore();
    const del=()=>{if(rmFrom(s.spine,o)){if(s.spineAnchor===o)s.spineAnchor=spineSorted(s)[0]||null;renderRulers();}};xBtn(v,ctx,X+9*dpr+tw+6*dpr,Y+4*dpr,dpr,del);
    v.shapes.push({test:(PX,PY)=>Math.hypot(PX-X,PY-Y)<9*dpr,del});
  });
}

/* --- sayfa içi yazı girişi (not, kalibrasyon) --- */
function askText(title,label,def,numeric){
  return new Promise(res=>{
    const w=mkWin('askWin',title,460);w.querySelector('h2').textContent=TX(title);w.querySelector('.sub').textContent='';
    const b=w.querySelector('.wbody');b.innerHTML=`<label class="cf askf"><span></span><input type="${numeric?'number':'text'}" ${numeric?'step="any" min="0"':'maxlength="120"'}></label>`;
    b.querySelector('span').textContent=TX(label);const inp=b.querySelector('input');inp.value=def||'';
    let done=false;const fin=v=>{if(done)return;done=true;w._onclose=null;w.hidden=true;res(v);};w._onclose=()=>fin(null);
    const foot=w.querySelector('.wfoot');foot.innerHTML='<button class="btn" type="button">İptal</button><button class="btn go" type="button">Tamam</button>';
    foot.children[0].onclick=()=>fin(null);foot.children[1].onclick=()=>fin(inp.value);
    inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();fin(inp.value);}else if(e.key==='Escape'){e.preventDefault();fin(null);}};
    w.hidden=false;setTimeout(()=>inp.focus(),30);
  });
}

/* --- 7) önceki tetkikle karşılaştırma: iki seri yan yana, kesitler konuma göre (ve elle eşlenen farkla) birlikte kayar --- */
S.cmp=null;
function sAlong(vol,k,n){const g=vol.geom;return (g.O[0]+g.n[0]*vol.sz*k)*n[0]+(g.O[1]+g.n[1]*vol.sz*k)*n[1]+(g.O[2]+g.n[2]*vol.sz*k)*n[2];}
function kSync(c,o){
  let k=kFrom(c.vol,c.k,o.vol);const C=S.cmp;
  if(C&&C.off&&((C.a===c&&C.b===o)||(C.a===o&&C.b===c))&&c.vol.geom&&c.vol.geom.hasPos&&o.vol.geom&&o.vol.geom.hasPos){
    const na=C.a.vol.geom.n,dn=(o.vol.geom.n[0]*na[0]+o.vol.geom.n[1]*na[1]+o.vol.geom.n[2]*na[2])>=0?1:-1;
    k=clamp(Math.round(k+(c===C.a?-1:1)*dn*C.off/o.vol.sz),0,o.vol.nz-1);
  }
  return k;
}
function sDate(s){const p=patInfo(s);return p&&p.sd?p.sd.split('.').reverse().join(''):'';}
async function startCompare(){
  const cur=curSeries();if(!cur){return;}
  ensureVol(cur);
  const cands=S.series.filter(s=>s!==cur&&!s.sample&&s.mod!=='RTDOSE'&&s.mod!=='DOSEDIFF');
  if(!cands.length){setStatus('Karşılaştırmak için aynı hastanın başka bir tetkikini de yükleyin.',true);return;}
  cands.forEach(s=>{try{ensureVol(s);}catch(_){}});
  const other=cands.length===1?cands[0]:await pickDialog('Karşılaştırılacak seriyi seçin',cands.map(s=>{const p=patInfo(s);return {label:`${p&&p.sd?p.sd+' · ':''}${s.name}`,value:s};}));
  if(!other)return;
  let A=cur,B=other;if(sDate(B)&&sDate(A)&&sDate(B)<sDate(A)){A=other;B=cur;}  /* eski tetkik solda */
  S.grid.cells=[{si:S.series.indexOf(A)},{si:S.series.indexOf(B)}];S.grid.sel=1;
  S.grid.sync=true;$('#syncChk').checked=true;
  await goGrid(1,2);$('#layoutSel').value='1x2';
  const ca=S.grid.cells[0],cb=S.grid.cells[1];S.cmp={a:ca,b:cb,off:0};
  if(ca.vol&&cb.vol&&ca.vol.forUid&&cb.vol.forUid&&ca.vol.forUid!==cb.vol.forUid)
    setStatus('Tetkikler yan yana açıldı. Referans çerçeveleri farklı: iki kutuda aynı anatomik kesite gelip Diğer menüsünden Konumları eşle seçin.');
  else setStatus('Tetkikler yan yana açıldı. Kesitler konuma göre birlikte kayar.');
  setCellK(cb,cb.k);
}
function alignCompare(){
  const C=S.cmp;if(!C||!C.a.vol||!C.b.vol||S.mode!=='grid'||!S.grid.cells.includes(C.a)||!S.grid.cells.includes(C.b)){setStatus('Önce Önceki tetkikle karşılaştır seçeneğiyle iki tetkiki yan yana açın.',true);return;}
  if(!C.a.vol.geom||!C.a.vol.geom.hasPos||!C.b.vol.geom||!C.b.vol.geom.hasPos){setStatus('Bu serilerde konum bilgisi yok, eşleme yapılamaz.',true);return;}
  const na=C.a.vol.geom.n;C.off=sAlong(C.a.vol,C.a.k,na)-sAlong(C.b.vol,C.b.k,na);
  setStatus(`${TX('Konumlar eşlendi')}: ${fmt(C.off)} mm`);
}

/* --- 8) hesaplayıcılar --- */
function calcWin(){
  const w=mkWin('calcWin','Hesaplayıcılar',680);w.querySelector('h2').textContent=TX('Hesaplayıcılar');w.querySelector('.sub').textContent=TX('Sonuçlar kılavuz özetidir. Karar için ilgili kılavuzu esas alın.');
  const b=w.querySelector('.wbody');
  b.innerHTML=`<div class="row"><select id="calcSel" aria-label="Hesaplayıcı"><option value="fl">Fleischner 2017</option><option value="lr">Lung-RADS v2022</option><option value="adr">${esc(TX('Sürrenal yıkanma'))}</option><option value="ctr">${esc(TX('Kardiyotorasik oran'))}</option>${Object.entries(typeof XCALC!=='undefined'?XCALC:{}).map(([k,o])=>`<option value="${k}">${esc(TX(o.label))}</option>`).join('')}</select></div><div id="calcBody" class="calcbody"></div><div id="calcRes" class="calcres" role="status"></div>`;
  const sel=b.querySelector('#calcSel');sel.onchange=()=>calcForm(sel.value);calcForm(sel.value);
  /* dil değişince: seçili hesaplayıcı ve girilen değerler korunarak yeniden kurulur */
  w._redraw=()=>{const t=sel.value,vals=[...b.querySelectorAll('#calcBody input,#calcBody select')].map(x=>[x.id,x.type==='checkbox'?x.checked:x.value]);
    calcWin();const s2=$('#calcSel');s2.value=t;calcForm(t);vals.forEach(([id,v])=>{const x=document.getElementById(id);if(x){if(x.type==='checkbox')x.checked=v;else x.value=v;}});calcRun(t);};
  w.hidden=false;
}
const num=id=>{const v=parseFloat(String(($('#'+id)||{}).value||'').replace(',','.'));return isFinite(v)?v:null;};
function lastRecMean(){const s=S.cur;if(!s||!s.recs||!s.recs.length)return null;const o=s.recs[s.recs.length-1],g=geo[o.id](s.vol),L=lenMM(g,...o.long);return o.short?(L+lenMM(g,...o.short))/2:L;}
function lastEllMean(){const s=S.cur;if(!s||!s.rois||!s.rois.length)return null;const r=s.rois[s.rois.length-1];return r.st?r.st.mean:null;}
function calcForm(t){
  const B=$('#calcBody');const L=(lab,id,extra)=>`<label class="cf">${esc(TX(lab))} <input id="${id}" type="number" step="any">${extra||''}</label>`;
  const S2=(lab,id,opts)=>`<label class="cf">${esc(TX(lab))} <select id="${id}">${opts.map(([v,tx])=>`<option value="${v}">${esc(TX(tx))}</option>`).join('')}</select></label>`;
  if(typeof XCALC!=='undefined'&&XCALC[t]){const X=XCALC[t];B.innerHTML=X.form(L,S2);if(X.init)X.init();B.querySelectorAll('input,select').forEach(x=>x.oninput=x.onchange=()=>calcRun(t));calcRun(t);return;}
  if(t==='fl'||t==='lr'){
    B.innerHTML=S2('Nodül tipi','cType',[['s','Solid'],['p','Yarı solid'],['g','Buzlu cam']])+L('Ortalama çap (mm)','cSize',` <button class="btn" type="button" id="cRec">${esc(TX('RECIST ölçümünden al'))}</button>`)+
      (t==='lr'?L('Solid bileşen (mm)','cSolid'):S2('Sayı','cNum',[['1','Tek'],['m','Çok sayıda']])+S2('Risk','cRisk',[['l','Düşük risk'],['h','Yüksek risk']]));
    $('#cRec').onclick=()=>{const m=lastRecMean();if(m==null){setStatus('Bu seride RECIST ölçümü yok.',true);return;}$('#cSize').value=m.toFixed(1);calcRun(t);};
  }else if(t==='adr'){
    const btn=id=>` <button class="btn" type="button" data-f="${id}">${esc(TX('Son elipsten al'))}</button>`;
    B.innerHTML=L('Kontrastsız (HU)','cU',btn('cU'))+L('Portal venöz faz (HU)','cE',btn('cE'))+L('Geç faz, 15 dk (HU)','cD',btn('cD'));
    B.querySelectorAll('[data-f]').forEach(x=>x.onclick=()=>{const m=lastEllMean();if(m==null){setStatus('Bu seride elips ölçümü yok.',true);return;}$('#'+x.dataset.f).value=m.toFixed(1);calcRun(t);});
  }else{
    B.innerHTML=L('Kalp genişliği (mm)','cC')+L('Toraks genişliği (mm)','cT')+`<button class="btn" type="button" id="cRul">${esc(TX('Son iki cetvelden al'))}</button>`;
    $('#cRul').onclick=()=>{const s=S.cur,grid=S.mode==='grid';/* ızgarada yalnız seçili kutunun cetvelleri, 3 kesitte açık serinin cetvelleri */
      const rs=grid?[]:(s&&s.rulers||[]).slice(-2);const tr=grid?((S.grid.cells[S.grid.sel]||{}).series||{}).trul||[]:[];
      let L2=rs.map(r=>rulerLen(r.id,s.vol,r));if(grid&&tr.length>=2){const c=S.grid.cells[S.grid.sel];L2=tr.slice(-2).map(r=>Math.hypot((r.b[0]-r.a[0])*c.vol.sx,(r.b[1]-r.a[1])*c.vol.sy));}
      if(L2.length<2){setStatus('Önce kalbi ve toraksı iki cetvelle ölçün.',true);return;}L2.sort((a,b)=>a-b);$('#cC').value=L2[0].toFixed(1);$('#cT').value=L2[1].toFixed(1);calcRun(t);};
  }
  B.querySelectorAll('input,select').forEach(x=>x.oninput=x.onchange=()=>calcRun(t));calcRun(t);
}
function calcRun(t){
  const R=$('#calcRes');let out=[];
  if(typeof XCALC!=='undefined'&&XCALC[t]){out=XCALC[t].run()||[];R.innerHTML=out.map(x=>`<p>${esc(TX(x))}</p>`).join('');return;}
  if(t==='fl'){
    const ty=$('#cType').value,d=num('cSize'),multi=$('#cNum').value==='m',hi=$('#cRisk').value==='h';
    if(d==null){R.textContent='';return;}
    if(ty==='s'){
      if(!multi){out=d<6?[hi?'İsteğe bağlı 12. ayda BT.':'Rutin takip gerekmez.']:d<=8?[hi?'6-12. ayda BT, sonra 18-24. ayda BT.':'6-12. ayda BT, sonra 18-24. ayda BT düşünülebilir.']:['3. ayda BT, PET/BT ya da doku örneklemesi düşünülmelidir.'];}
      else{out=d<6?[hi?'İsteğe bağlı 12. ayda BT.':'Rutin takip gerekmez.']:d<=8?[hi?'3-6. ayda BT, sonra 18-24. ayda BT.':'3-6. ayda BT, sonra 18-24. ayda BT düşünülebilir.']:['3-6. ayda BT, sonra 18-24. ayda BT düşünülebilir.'];}
    }else if(ty==='g'){out=multi?(d<6?['3-6. ayda BT. Stabilse 2. ve 4. yılda BT düşünülebilir.']:['3-6. ayda BT. Sonraki yönetim en şüpheli nodüle göre belirlenir.']):(d<6?['Rutin takip gerekmez.']:['Kalıcılığı doğrulamak için 6-12. ayda BT, sonra 5 yıla kadar 2 yılda bir BT.']);}
    else{out=multi?(d<6?['3-6. ayda BT. Stabilse 2. ve 4. yılda BT düşünülebilir.']:['3-6. ayda BT. Sonraki yönetim en şüpheli nodüle göre belirlenir.']):(d<6?['Rutin takip gerekmez.']:['Kalıcılığı doğrulamak için 3-6. ayda BT. Değişmezse ve solid bileşen 6 mm altındaysa 5 yıl boyunca yılda bir BT.']);}
    out.push('Fleischner 2017: 35 yaş ve üstü, tesadüfi saptanan nodüller içindir. Kanser taraması, bağışıklığı baskılanmış ve bilinen kanserli hastalarda kullanılmaz.');
  }else if(t==='lr'){
    const ty=$('#cType').value,d=num('cSize'),so=num('cSolid')||0;if(d==null){R.textContent='';return;}
    let c;
    if(ty==='s')c=d<6?'2':d<8?'3':d<15?'4A':'4B';
    else if(ty==='g')c=d<30?'2':'3';
    else c=d<6?'2':so<6?'3':so<8?'4A':'4B';
    const mg={'2':'12. ayda düşük doz BT (yıllık tarama).','3':'6. ayda düşük doz BT.','4A':'3. ayda düşük doz BT. Solid bileşen 8 mm ve üstündeyse PET/BT düşünülebilir.','4B':'Kontrastlı ya da kontrastsız göğüs BT; PET/BT ve/veya doku örneklemesi.'};
    out=[`Lung-RADS ${c}`,mg[c],'Yalnızca başlangıç taraması kuralları. Yeni ya da büyüyen nodül ve 4X kategorisi için kılavuza bakın.'];
  }else if(t==='adr'){
    const U=num('cU'),E=num('cE'),D=num('cD');
    if(U!=null)out.push(U<=10?`${TX('Kontrastsız')} ${fmt(U)} HU ≤ 10: ${TX('lipitten zengin adenomla uyumlu.')}`:`${TX('Kontrastsız')} ${fmt(U)} HU > 10.`);
    if(U!=null&&E!=null&&D!=null&&E<=U)out.push(TX('Kontrastlı değer kontrastsızdan yüksek olmalı. Mutlak yıkanma hesaplanamaz.'));
    if(U!=null&&E!=null&&D!=null&&E>U){const a=(E-D)/(E-U)*100;out.push(`${TX('Mutlak yıkanma')} ${a.toFixed(1)} % (${a>=60?TX('≥ %60: adenomla uyumlu'):TX('< %60')})`);}
    if(E!=null&&D!=null&&E>0){const r=(E-D)/E*100;out.push(`${TX('Göreli yıkanma')} ${r.toFixed(1)} % (${r>=40?TX('≥ %40: adenomla uyumlu'):TX('< %40')})`);}
    if(!out.length){R.textContent='';return;}
  }else{
    const c=num('cC'),th=num('cT');if(c==null||th==null||th<=0){R.textContent='';return;}
    const r=c/th;out=[`${TX('Kardiyotorasik oran')} ${r.toFixed(2)}`,r>0.5?'0,50 üstü: PA grafide kardiyomegali lehine.':'0,50 ve altı: normal sınırlarda.','AP ve yatarak çekilen grafilerde oran yüksek çıkabilir.'];
  }
  R.innerHTML=out.map(x=>`<p>${esc(TX(x))}</p>`).join('');
}

/* --- 13) anonim DICOM dışa aktarma (ZIP): görüntü verisinden yeni dosyalar yazılır --- */
const enc8=new TextEncoder();
function uidNew(){const b=new Uint8Array(16);crypto.getRandomValues(b);let n=0n;for(const x of b)n=(n<<8n)|BigInt(x);return '2.25.'+n.toString();}
function dElem(tag,vr,bytes){
  const lng=['OB','OW','OF','SQ','UT','UN','UC','UR','OD','OL','OV'].includes(vr),h=new Uint8Array(lng?12:8),dv=new DataView(h.buffer);
  dv.setUint16(0,tag>>>16,true);dv.setUint16(2,tag&0xFFFF,true);h[4]=vr.charCodeAt(0);h[5]=vr.charCodeAt(1);
  if(lng)dv.setUint32(8,bytes.length,true);else dv.setUint16(6,bytes.length,true);
  const o=new Uint8Array(h.length+bytes.length);o.set(h);o.set(bytes,h.length);return o;
}
function dStr(tag,vr,s){let b=enc8.encode(s==null?'':String(s));if(b.length&1){const p=new Uint8Array(b.length+1);p.set(b);p[b.length]=vr==='UI'?0:32;b=p;}return dElem(tag,vr,b);}
function dNum(tag,vr,arr){const sz={US:2,SS:2,UL:4,SL:4,FL:4,FD:8}[vr],b=new Uint8Array(sz*arr.length),dv=new DataView(b.buffer);
  arr.forEach((v,i)=>{const p=i*sz;if(vr==='US')dv.setUint16(p,v,true);else if(vr==='SS')dv.setInt16(p,v,true);else if(vr==='UL')dv.setUint32(p,v,true);else if(vr==='SL')dv.setInt32(p,v,true);else if(vr==='FL')dv.setFloat32(p,v,true);else dv.setFloat64(p,v,true);});return dElem(tag,vr,b);}
function dSeq(tag,items){const parts=items.map(it=>{const body=cat(it),h=new Uint8Array(8),dv=new DataView(h.buffer);dv.setUint16(0,0xFFFE,true);dv.setUint16(2,0xE000,true);dv.setUint32(4,body.length,true);return cat([h,body]);});return dElem(tag,'SQ',cat(parts));}
function cat(list){let n=0;list.forEach(a=>n+=a.length);const o=new Uint8Array(n);let p=0;list.forEach(a=>{o.set(a,p);p+=a.length;});return o;}
const DS=x=>{let s=String(+(+x).toPrecision(10));if(s.length>16)s=(+x).toExponential(8).replace(/\.?0+e/,'e');return s;};
const DSa=a=>a.map(DS).join('\\');
const COPY_TAGS=[[0x00080008,'CS'],[0x00080020,'DA'],[0x00080021,'DA'],[0x00080022,'DA'],[0x00080030,'TM'],[0x00080031,'TM'],[0x00080032,'TM'],[0x00080060,'CS'],[0x00080070,'LO'],[0x00081030,'LO'],[0x0008103E,'LO'],[0x00081090,'LO'],
  [0x00100040,'CS'],[0x00101010,'AS'],[0x00101020,'DS'],[0x00101030,'DS'],[0x00180015,'CS'],[0x00180050,'DS'],[0x00180060,'DS'],[0x00180088,'DS'],[0x00181242,'IS'],[0x00185100,'CS'],[0x00200011,'IS'],[0x00281050,'DS'],[0x00281051,'DS'],
  [0x00541001,'CS'],[0x00541002,'CS'],[0x00541102,'CS'],[0x00541300,'DS'],
  [0x00200012,'IS'],[0x00200100,'IS'],[0x00180081,'DS'],[0x00180086,'IS'],[0x00181060,'DS'],[0x00180082,'DS'],[0x00180080,'DS'],[0x00180087,'DS'],[0x00180020,'CS'],[0x00180021,'CS'],[0x00180023,'CS']];
const RP_TAGS=[[0x00180031,'LO'],[0x00181072,'TM'],[0x00181074,'DS'],[0x00181075,'DS'],[0x00181076,'DS'],[0x00181078,'DT']];
const SOP_BY_MOD={CT:'1.2.840.10008.5.1.4.1.1.2',MR:'1.2.840.10008.5.1.4.1.1.4',PT:'1.2.840.10008.5.1.4.1.1.128'};
function tval(t,tag){const e=t&&t.get(tag);return e&&e.v&&e.v.length?e.v:null;}
const DATE_TAGS=new Set([0x00080020,0x00080021,0x00080022,0x00080030,0x00080031,0x00080032]);
function sliceBgRaw(vol){
  if(vol.color)return 0;
  if(vol.mod==='CT'){
    let v=Math.round((-1000-vol.icpt)/(vol.slope||1));
    if(vol.data instanceof Int16Array)v=Math.max(-32768,Math.min(32767,v));
    else if(vol.data instanceof Uint16Array)v=Math.max(0,Math.min(65535,v));
    else if(vol.data instanceof Uint8Array)v=0;
    return v;
  }
  return 0;
}
function applySlicePrivacy(arr,vol,k,opts,markFn){
  if(!opts)return;
  const nx=vol.nx,ny=vol.ny,col=vol.color,st=col?3:1,bg=sliceBgRaw(vol);
  const put=(x,y)=>{if(markFn){markFn(x,y);return;}const i=(y*nx+x)*st;if(col){arr[i]=0;arr[i+1]=0;arr[i+2]=0;}else arr[i]=bg;};
  const paintRect=(x0,y0,x1,y1)=>{
    const a=Math.max(0,Math.floor(x0)),b=Math.min(nx-1,Math.ceil(x1)),c=Math.max(0,Math.floor(y0)),d=Math.min(ny-1,Math.ceil(y1));
    for(let y=c;y<=d;y++)for(let x=a;x<=b;x++)put(x,y);
  };
  if(opts.bandPct>0){const bh=Math.max(1,Math.round(ny*(opts.bandPct/100)));paintRect(0,0,nx-1,bh-1);paintRect(0,ny-bh,nx-1,ny-1);}
  if(opts.rects&&opts.rects.length)opts.rects.forEach(r=>paintRect(r.x0,r.y0,r.x1,r.y1));
  if(opts.deface&&vol.mod==='CT'&&!col){
    const G=vol.geom||{r:[1,0,0],c:[0,1,0]};
    const cy=Math.abs(G.c?G.c[1]:1),ry=Math.abs(G.r?G.r[1]:0);
    const alongY=cy>=ry;
    const dir=alongY?((G.c&&G.c[1]<0)?-1:1):((G.r&&G.r[1]<0)?-1:1);
    const stepMm=(alongY?vol.sy:vol.sx)||1;
    const maxSteps=Math.max(1,Math.round((opts.defaceMm||14)/stepMm));
    const sl=vol.slope||1,ic=vol.icpt||0;
    const skinRaw=(-350-ic)/sl,boneRaw=(350-ic)/sl;
    const outer=alongY?nx:ny,inner=alongY?ny:nx;
    for(let o=0;o<outer;o++){
      let hit=false,steps=0;
      for(let s=0;s<inner;s++){
        const i=dir>0?s:(inner-1-s);
        const x=alongY?o:i,y=alongY?i:o;
        const v=arr[y*nx+x];
        if(!hit){if(v>=skinRaw)hit=true;else continue;}
        if(v>=boneRaw||steps>=maxSteps)break;
        put(x,y);steps++;
      }
    }
  }
}
function dicomSlice(s,vol,k,ids,uids,opts){
  opts=opts||{};
  const t=vol.sliceTags[k]||vol.sliceTags[0],nxy=vol.nx*vol.ny,el=[];
  const sop=uidNew(),sopClass=(tval(t,0x00080016)||[])[0]||SOP_BY_MOD[vol.mod]||'1.2.840.10008.5.1.4.1.1.7';
  const map=(tag,key)=>{const o=(tval(t,tag)||[])[0]||key;if(!uids.has(o))uids.set(o,uidNew());return uids.get(o);};
  el.push(dStr(0x00080005,'CS','ISO_IR 192'));
  COPY_TAGS.forEach(([tag,vr])=>{if(tag===0x0008103E)return;if(opts.stripDates&&DATE_TAGS.has(tag))return;const v=tval(t,tag);if(v&&v.join('').trim()!=='')el.push(dStr(tag,vr,v.join('\\')));});
  /* seri açıklaması: alt seri etiketiyle (ör. "· b=800", "· #3") */
  {const d=s.desc||((tval(t,0x0008103E)||[])[0])||'';if(d)el.push(dStr(0x0008103E,'LO',d.slice(0,64)));}
  el.push(dStr(0x00080016,'UI',sopClass),dStr(0x00080018,'UI',sop));
  if(!tval(t,0x00080060))el.push(dStr(0x00080060,'CS',vol.mod||'OT'));
  const mList=['Header+Private+UID'];if(opts.stripDates)mList.push('NoDates');if(opts.bandPct>0||(opts.rects&&opts.rects.length))mList.push('PixelMask');if(opts.deface&&vol.mod==='CT')mList.push('Deface');
  el.push(dStr(0x00100010,'PN','ANONIM'),dStr(0x00100020,'LO',ids.pid),dStr(0x00100030,'DA',''),dStr(0x00120062,'CS','YES'),dStr(0x00120063,'LO','DICOM GORUNTULEYICI: '+mList.join('+')));
  if(opts.bandPct>0||(opts.rects&&opts.rects.length)||opts.deface)el.push(dStr(0x00280301,'CS','NO'));
  /* elle girilen kilo SUV için yazılır */
  if(vol.suvKg&&!tval(t,0x00101030))el.push(dStr(0x00101030,'DS',DS(vol.suvKg)));
  el.push(dStr(0x0020000D,'UI',map(0x0020000D,'st'+ids.sk)),dStr(0x0020000E,'UI',(()=>{const o=((tval(t,0x0020000E)||[])[0]||'')+'|'+s.key;if(!uids.has(o))uids.set(o,uidNew());return uids.get(o);})()),dStr(0x00200010,'SH',''),dStr(0x00200013,'IS',String(k+1)));
  const G=vol.geom,distinct=k===0||vol.sliceTags[k]!==vol.sliceTags[k-1];
  const ipp=distinct&&tval(t,0x00200032)?tval(t,0x00200032).map(Number):[0,1,2].map(a=>G.O[a]+G.n[a]*vol.sz*k);
  if(G.hasPos){el.push(dStr(0x00200032,'DS',DSa(ipp)),dStr(0x00200037,'DS',DSa([...G.r,...G.c])),dStr(0x00200052,'UI',map(0x00200052,'for'+ids.sk)));}
  {const bv=tval(t,0x00189087)||tval(t,0x0019100C);if(bv&&isFinite(parseFloat(bv[0])))el.push(dNum(0x00189087,'FD',[parseFloat(bv[0])]));}
  const rp=t&&t.get(0x00540016);
  if(rp&&rp.items&&rp.items.length){const it=rp.items[0],parts=[];RP_TAGS.forEach(([tag,vr])=>{const e=it.get&&it.get(tag);if(e&&e.v&&e.v.length)parts.push(dStr(tag,vr,e.v.join('\\')));});if(parts.length)el.push(dSeq(0x00540016,[parts]));}
  /* piksel verisi */
  const data=vol.data,col=vol.color,u8=data instanceof Uint8Array,i16=data instanceof Int16Array;
  el.push(dNum(0x00280002,'US',[col?3:1]),dStr(0x00280004,'CS',col?'RGB':vol.mono1?'MONOCHROME1':'MONOCHROME2'));
  if(col)el.push(dNum(0x00280006,'US',[0]));
  el.push(dNum(0x00280010,'US',[vol.ny]),dNum(0x00280011,'US',[vol.nx]),dStr(0x00280030,'DS',DSa([vol.sy,vol.sx])));
  el.push(dStr(0x00181020,'LO','DICOM Viewer (Yemliha Enes Tuten) '+VER));
  el.push(dNum(0x00280100,'US',[u8?8:16]),dNum(0x00280101,'US',[u8?8:16]),dNum(0x00280102,'US',[u8?7:15]),dNum(0x00280103,'US',[i16?1:0]));
  if(!col){const f=vol.suvF||1;el.push(dStr(0x00281052,'DS',DS(vol.icpt/f)),dStr(0x00281053,'DS',DS(vol.slope/f)));}
  const st=col?3:1,sub=data.subarray(k*nxy*st,(k+1)*nxy*st);
  const work=new data.constructor(sub);
  if(opts.bandPct>0||(opts.rects&&opts.rects.length)||opts.deface)applySlicePrivacy(work,vol,k,opts);
  let px=new Uint8Array(work.buffer,work.byteOffset,work.byteLength);
  if(px.length&1){const p=new Uint8Array(px.length+1);p.set(px);px=p;}
  /* sıralama: etiket numarasına göre artan */
  const all=el.concat([dElem(0x7FE00010,u8?'OB':'OW',px)]).map(b=>({tag:((b[0]|b[1]<<8)<<16|(b[2]|b[3]<<8))>>>0,b}));
  all.sort((a,b)=>a.tag-b.tag);
  const body=cat(all.map(x=>x.b));
  const ts='1.2.840.10008.1.2.1',meta=cat([dElem(0x00020001,'OB',new Uint8Array([0,1])),dStr(0x00020002,'UI',sopClass),dStr(0x00020003,'UI',sop),dStr(0x00020010,'UI',ts),dStr(0x00020012,'UI','2.25.1987052411235813213455'),dStr(0x00020013,'SH','YET_DCM_VIEWER')]);
  const gl=dNum(0x00020000,'UL',[meta.length]),pre=new Uint8Array(132);pre.set(enc8.encode('DICM'),128);
  return cat([pre,gl,meta,body]);
}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function zipStore(files){
  const parts=[],cen=[];let off=0;
  for(const f of files){
    const nm=enc8.encode(f.name),crc=crc32(f.data),h=new Uint8Array(30),dv=new DataView(h.buffer);
    dv.setUint32(0,0x04034b50,true);dv.setUint16(4,20,true);dv.setUint16(6,0x0800,true);dv.setUint16(8,0,true);dv.setUint32(14,crc,true);dv.setUint32(18,f.data.length,true);dv.setUint32(22,f.data.length,true);dv.setUint16(26,nm.length,true);
    parts.push(h,nm,f.data);
    const c=new Uint8Array(46),cd=new DataView(c.buffer);cd.setUint32(0,0x02014b50,true);cd.setUint16(4,20,true);cd.setUint16(6,20,true);cd.setUint16(8,0x0800,true);cd.setUint32(16,crc,true);cd.setUint32(20,f.data.length,true);cd.setUint32(24,f.data.length,true);cd.setUint16(28,nm.length,true);cd.setUint32(42,off,true);
    cen.push(c,nm);off+=30+nm.length+f.data.length;
  }
  let cl=0;cen.forEach(x=>cl+=x.length);
  const e=new Uint8Array(22),ed=new DataView(e.buffer);ed.setUint32(0,0x06054b50,true);ed.setUint16(8,files.length,true);ed.setUint16(10,files.length,true);ed.setUint32(12,cl,true);ed.setUint32(16,off,true);
  return new Blob([...parts,...cen,e],{type:'application/zip'});
}
async function exportAnon(onlyBlob){
  const list=S.series.filter(s=>!s.sample&&!s.derived&&s.mod!=='DOSEDIFF'&&s.mod!=='RTDOSE'&&(s.vol||s.entries));
  if(!list.length){setStatus('Dışa aktarılacak görüntü serisi yok. RT yapı, plan ve doz dosyaları bu aktarıma dahil değildir.',true);return null;}
  const files=[],uids=new Map(),pid='ANON'+(Math.random().toString(36).slice(2,8).toUpperCase()),ids={pid,sk:Date.now()};let n=0;
  for(const s of list){
    setStatus(`${TX('Anonim DICOM hazırlanıyor')}: ${shortName(s)}`);await tick();
    const vol=ensureVol(s),dir=`S${String(list.indexOf(s)+1).padStart(2,'0')}_${(vol.mod||'OT')}_${String(s.desc||'seri').replace(/[^\w\-]+/g,'_').slice(0,40)}`;
    for(let k=0;k<vol.nz;k++){files.push({name:`${dir}/IMG${String(k+1).padStart(4,'0')}.dcm`,data:dicomSlice(s,vol,k,ids,uids)});n++;}
  }
  const blob=zipStore(files);if(onlyBlob)return blob;
  download(URL.createObjectURL(blob),`DICOM_anonim_${stamp()}.zip`);
  setStatus(`${TX('Anonim DICOM indirildi')}: ${list.length} ${TX('seri')}, ${n} ${TX('dosya')}. ${TX('RT yapı, plan ve doz dosyaları bu aktarıma dahil değildir.')}`);
  return blob;
}

function isResearchSkipSeries(s){
  const v=s.vol||(s.entries&&s.entries[0]&&s.entries[0].tags);
  const gv=t=>{const e=v&&v.get&&v.get(t);return e&&e.v?String(e.v.join(' ')).toUpperCase():'';};
  const txt=(String(s.desc||'')+' '+gv(0x00080008)+' '+gv(0x0008103E)).toUpperCase();
  const burned=gv(0x00280301)==='YES';
  return burned||/LOCALIZER|SCOUT|TOPOGRAM|SURVIEW|DOSE\s*REPORT|SECONDARY|SCREEN\s*SAVE/.test(txt)||s.mod==='SC';
}
function fullAnonWin(){
  const list=S.series.filter(s=>!s.sample&&!s.derived&&s.mod!=='DOSEDIFF'&&s.mod!=='RTDOSE'&&(s.vol||s.entries));
  if(!list.length){setStatus(TX('Dışa aktarılacak görüntü serisi yok.'),true);return;}
  const w=mkWin('fullAnonWin',TX('Tam Anonim Veri (Araştırma)'),880);
  w.querySelector('h2').textContent=TX('Tam Anonim Veri (Araştırma)');
  w.querySelector('.sub').textContent=TX('Header, Private tag, UID, piksel yazı maskesi ve kemik korumalı yüz maskeleme');
  const defPid='ANON'+Math.random().toString(36).slice(2,8).toUpperCase();
  const b=w.querySelector('.wbody');
  b.innerHTML=`<div style="display:grid;grid-template-columns:1.05fr 1fr;gap:14px;align-items:start">
    <div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px">
      <div style="font-weight:700;color:var(--acc)">${TX('1) Seriler (Scout / Doz Raporları otomatik çıkarılır)')}</div>
      <div id="faList" style="max-height:155px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px;display:flex;flex-direction:column;gap:4px"></div>
      <div style="font-weight:700;color:var(--acc);margin-top:4px">${TX('2) Tam De-identifikasyon Kuralları')}</div>
      <label style="display:flex;gap:8px;align-items:center">${TX('Anonim Hasta ID')}: <input id="faPid" type="text" value="${defPid}" style="flex:1;padding:4px 8px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--fg)"></label>
      <label class="chk"><input id="faDates" type="checkbox" checked> ${TX('Tarih ve saat etiketlerini temizle (Study/Series/Acq Date)')}</label>
      <label class="chk"><input id="faPriv" type="checkbox" checked disabled> ${TX('Tüm Private üretici etiketlerini sil & Yeni UID üret (her zaman aktif)')}</label>
      <label class="chk" style="display:flex;gap:8px;align-items:center"><input id="faBandChk" type="checkbox"> ${TX('Üst/Alt gömülü yazı bandını maskele (%)')}: <input id="faBandPct" type="number" min="2" max="30" value="10" style="width:54px;padding:2px 6px;border-radius:5px;border:1px solid var(--line);background:var(--bg);color:var(--fg)"></label>
      <label class="chk"><input id="faDeface" type="checkbox"> ${TX('Baş BT Yüz Maskeleme (Deface — kemik korumalı)')}</label>
      <label style="display:flex;gap:8px;align-items:center;padding-left:22px">${TX('Yüz derinliği (mm)')}: <input id="faDefMm" type="range" min="6" max="24" value="14" style="flex:1"><span id="faDefVal">14 mm</span></label>
      <div style="display:flex;gap:8px;margin-top:4px;flex-wrap:wrap">
        <button class="btn" id="faClrRect" type="button">${TX('Çizili Kutuları Temizle')}</button>
        <button class="btn acc" id="faExport" type="button" style="flex:1">${TX('Tam Anonim ZIP İndir')}</button>
      </div>
      <div id="faMsg" style="color:var(--mute);font-size:12px"></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px">
        <span style="font-weight:700">${TX('Canlı Maske Önizleme')}</span>
        <span style="color:var(--mute)">${TX('Gömülü yazıyı kapatmak için kutu çizin')}</span>
      </div>
      <canvas id="faCv" width="380" height="380" style="width:100%;max-width:380px;aspect-ratio:1/1;background:#000;border:1px solid var(--line);border-radius:8px;cursor:crosshair;align-self:center"></canvas>
      <div style="display:flex;gap:8px;align-items:center;font-size:12px">
        <span>${TX('Kesit')}:</span><input id="faSlice" type="range" min="0" max="0" value="0" style="flex:1"><span id="faSlTxt">1/1</span>
      </div>
    </div>
  </div>`;
  const faList=b.querySelector('#faList'),cv=b.querySelector('#faCv'),ctx=cv.getContext('2d'),slR=b.querySelector('#faSlice'),slTxt=b.querySelector('#faSlTxt');
  const rectsBySeries=new Map();let activeS=list[0];
  const getOpts=(s)=>{
    const bandOn=b.querySelector('#faBandChk').checked;
    return {
      stripDates:b.querySelector('#faDates').checked,
      bandPct:bandOn?(parseFloat(b.querySelector('#faBandPct').value)||10):0,
      rects:rectsBySeries.get(s)||[],
      deface:b.querySelector('#faDeface').checked,
      defaceMm:parseInt(b.querySelector('#faDefMm').value,10)||14
    };
  };
  list.forEach((s,idx)=>{
    const skip=isResearchSkipSeries(s),row=document.createElement('label');
    row.style.cssText='display:flex;align-items:center;gap:6px;cursor:pointer;padding:2px 4px;border-radius:4px';
    row.innerHTML=`<input type="checkbox" data-i="${idx}" ${skip?'':'checked'}> <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(shortName(s))}</span>${skip?`<span style="color:#f59e0b;font-size:11px">⚠ Scout/Rapor</span>`:''}`;
    row.onclick=()=>{activeS=s;syncSliceSlider();drawPrev();};
    faList.appendChild(row);
  });
  const syncSliceSlider=()=>{const vol=ensureVol(activeS);slR.max=Math.max(0,vol.nz-1);slR.value=Math.floor(vol.nz/2);};
  const drawPrev=(dragRect)=>{
    const vol=ensureVol(activeS),k=Math.min(vol.nz-1,Math.max(0,parseInt(slR.value,10)||0));
    slTxt.textContent=`${k+1}/${vol.nz}`;
    const nx=vol.nx,ny=vol.ny,nxy=nx*ny,col=vol.color,st=col?3:1;
    cv.width=nx;cv.height=ny;
    const img=ctx.createImageData(nx,ny),d=img.data,sub=vol.data.subarray(k*nxy*st,(k+1)*nxy*st);
    const ww=vol.ww||400,wl=vol.wl||40,lo=wl-ww/2,inv=255/(ww||1),sl=vol.slope||1,ic=vol.icpt||0;
    for(let i=0;i<nxy;i++){
      const p=i*4;
      if(col){d[p]=sub[i*3];d[p+1]=sub[i*3+1];d[p+2]=sub[i*3+2];d[p+3]=255;}
      else{const v=Math.max(0,Math.min(255,((sub[i]*sl+ic)-lo)*inv));d[p]=d[p+1]=d[p+2]=v;d[p+3]=255;}
    }
    applySlicePrivacy(sub,vol,k,getOpts(activeS),(x,y)=>{const p=(y*nx+x)*4;d[p]=Math.min(255,d[p]*0.45+140);d[p+1]*=0.35;d[p+2]*=0.35;});
    ctx.putImageData(img,0,0);
    if(dragRect){ctx.strokeStyle='#ef4444';ctx.lineWidth=Math.max(1,nx/180);ctx.strokeRect(dragRect.x0,dragRect.y0,dragRect.x1-dragRect.x0,dragRect.y1-dragRect.y0);}
  };
  let drag0=null;
  const pt=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*(cv.width/r.width),y:(e.clientY-r.top)*(cv.height/r.height)};};
  cv.onmousedown=e=>{drag0=pt(e);};
  cv.onmousemove=e=>{if(!drag0)return;const p=pt(e);drawPrev({x0:Math.min(drag0.x,p.x),y0:Math.min(drag0.y,p.y),x1:Math.max(drag0.x,p.x),y1:Math.max(drag0.y,p.y)});};
  window.addEventListener('mouseup',e=>{if(!drag0)return;const p=pt(e),r={x0:Math.min(drag0.x,p.x),y0:Math.min(drag0.y,p.y),x1:Math.max(drag0.x,p.x),y1:Math.max(drag0.y,p.y)};drag0=null;if(r.x1-r.x0>3&&r.y1-r.y0>3){const arr=rectsBySeries.get(activeS)||[];arr.push(r);rectsBySeries.set(activeS,arr);}drawPrev();});
  b.querySelector('#faClrRect').onclick=()=>{rectsBySeries.set(activeS,[]);drawPrev();};
  b.querySelector('#faDefMm').oninput=e=>{b.querySelector('#faDefVal').textContent=e.target.value+' mm';drawPrev();};
  ['#faBandChk','#faBandPct','#faDeface'].forEach(sel=>b.querySelector(sel).onchange=()=>drawPrev());
  slR.oninput=()=>drawPrev();
  b.querySelector('#faExport').onclick=async()=>{
    const chks=[...faList.querySelectorAll('input[type=checkbox]:checked')].map(c=>list[+c.dataset.i]);
    if(!chks.length){b.querySelector('#faMsg').textContent=TX('En az bir seri seçin.');return;}
    const pid=(b.querySelector('#faPid').value||defPid).trim(),uids=new Map(),ids={pid,sk:Date.now()},files=[];let n=0;
    for(let idx=0;idx<chks.length;idx++){
      const s=chks[idx],vol=ensureVol(s),opts=getOpts(s);
      b.querySelector('#faMsg').textContent=`${TX('Anonim DICOM hazırlanıyor')}: ${shortName(s)} (${idx+1}/${chks.length})`;await tick();
      const dir=`S${String(idx+1).padStart(2,'0')}_${(vol.mod||'OT')}_${String(s.desc||'seri').replace(/[^\w\-]+/g,'_').slice(0,40)}`;
      for(let k=0;k<vol.nz;k++){files.push({name:`${dir}/IMG${String(k+1).padStart(4,'0')}.dcm`,data:dicomSlice(s,vol,k,ids,uids,opts)});n++;}
    }
    const blob=zipStore(files);
    download(URL.createObjectURL(blob),`DICOM_research_anon_${stamp()}.zip`);
    b.querySelector('#faMsg').textContent=`✅ ${chks.length} ${TX('seri')}, ${n} ${TX('dosya')} (${pid}).`;
    setStatus(`${TX('Tam Anonim Veri indirildi')}: ${chks.length} ${TX('seri')}, ${n} ${TX('dosya')}`);
  };
  syncSliceSlider();drawPrev();w.hidden=false;
}

/* --- Diğer menüsü --- */
(function(){
  const btn=$('#moreBtn'),menu=$('#moreMenu');if(!btn||!menu)return;
  const close=()=>{menu.hidden=true;btn.setAttribute('aria-expanded','false');};
  btn.onclick=e=>{e.stopPropagation();if(!menu.hidden){close();return;}
    menu.hidden=false;btn.setAttribute('aria-expanded','true');
    if(typeof DESK!=='undefined'&&!DESK.matches){
      const adv=$('#adv');if(adv&&adv.classList.contains('open')){adv.classList.remove('open');$('#advBtn').setAttribute('aria-expanded','false');$('#advBtn').classList.remove('on');}
      menu.style.top='';menu.style.left='';return;
    }
    const r=btn.getBoundingClientRect(),mh=menu.offsetHeight,mw=menu.offsetWidth;
    let top=r.bottom+4;if(top+mh>innerHeight-8)top=Math.max(8,r.top-mh-4);
    menu.style.top=top+'px';menu.style.left=Math.max(8,Math.min(innerWidth-mw-8,r.right-mw))+'px';};
  document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)close();});
  const act={cmdpal:()=>cmdPalWin(),themetog:()=>toggleLightTheme(),eqd2map:()=>eqd2MapWin(),brachy:()=>brachyWin(),linaclog:()=>linacLogWin(),tg142:()=>tg142Win(),cprof:()=>colorProfWin(),hp:()=>hpWin(),gif:()=>exportGifWin(),plancmp:()=>planCmpWin(),lmreg:()=>landmarkRegWin(),thresh:()=>threshSegWin(),roiops:()=>roiOpsWin(),rtsexp:()=>exportRTStruct(),tpsharm:()=>tpsHarmWin(),bev:()=>bevWin(),percist:()=>percistWin(),dynpet:()=>dynPetWin(),sirt:()=>sirtWin(),thera:()=>theranosticsWin(),suldeau:()=>sulDeauvilleWin(),nmqc:()=>nmCameraQcWin(),planarnm:()=>planarNmWin(),hotlab:()=>hotLabWin(),thyroid:()=>thyroidI131Win(),neuronm:()=>neuroNmWin(),lungvq:()=>lungVqWin(),cardiac:()=>cardiacPolarWin(),voxthera:()=>voxelTheraWin(),imgqc:()=>imgQcWin(),dsum:()=>sumWin(),ct4d:()=>ct4dWin(),qa:()=>qaWin(),portal:()=>portalWin(),film:()=>filmWin(),guide:()=>guideWin(),sessSave:()=>sessionSave(),sessLoad:()=>sessionLoad(),mip:()=>startMIP(),key:addKey,keydl:()=>{if(!S.keys.length){setStatus('Henüz anahtar görüntü yok.',true);return;}keysPNG();},cmp:startCompare,align:alignCompare,sub:makeSubtraction,cal:calibrate,calc:calcWin,anon:()=>exportAnon(),anonfull:()=>fullAnonWin(),genanon:()=>genAnonWin(),view3d:()=>view3dWin(),dirreg:()=>dirRegWin(),srpdf:()=>srPdfWin(),segexp:()=>exportDicomSeg(),gsps:()=>gspsWin(),tagedit:()=>tagEditWin(),pixgrid:()=>togglePixGrid(),gpuaccel:()=>toggleGpuAccel(),wave:()=>waveformWin(),video:()=>videoWin(),mesh:()=>meshWin(),oct:()=>octWin(),ko:()=>koWin(),
    roiwl:()=>toggleRoiWL(),whorano:()=>toggleWhoRano(),undohist:()=>undoHistWin(),timeline:()=>findingsTimelineWin(),quad3d:()=>toggleQuad3D(),nmireg:()=>nmiRegWin(),smartgrow:()=>smartGrowWin(),dcmov:()=>toggleDcmOverlay(),bodymap:()=>bodyMapWin(),drr:()=>drrWin(),vus:()=>vUsWin(),expvid:()=>exportVideoWin(),idbstore:()=>idbStoreWin(),sparkline:()=>toggleSparkline(),
    patho:()=>pathoWin(),bioroi:()=>bioRoiWin(),optics:()=>opticsWin(),metrology:()=>metrologyWin(),biolab:()=>bioLabWin(),recipe:()=>recipeWin(),fitstat:()=>fitStatWin(),splicescan:()=>spliceScanWin()};
  menu.querySelectorAll('button[data-a]').forEach(b=>b.onclick=()=>{close();try{const r=act[b.dataset.a]();if(r&&r.catch)r.catch(err=>setStatus(err.message,true));}catch(err){setStatus(err.message,true);}});
  ['pngBtn','repBtn','dvhTopBtn'].forEach(id=>{const el=document.getElementById(id);if(el&&el.closest('#moreMenu'))el.addEventListener('click',close);});
  const rtBtns={rtPlanCmpBtn:()=>planCmpWin(),rtBevBtn:()=>bevWin(),rtRoiOpsBtn:()=>roiOpsWin(),rtThreshBtn:()=>threshSegWin(),rtExpRtsBtn:()=>exportRTStruct(),rtTpsHarmBtn:()=>tpsHarmWin(),rtEqd2Btn:()=>eqd2MapWin(),rtBrachyBtn:()=>brachyWin(),rtLogQaBtn:()=>linacLogWin(),rtTg142Btn:()=>tg142Win()};
  Object.keys(rtBtns).forEach(id=>{const el=document.getElementById(id);if(el)el.onclick=()=>{try{const r=rtBtns[id]();if(r&&r.catch)r.catch(err=>setStatus(err.message,true));}catch(err){setStatus(err.message,true);}};});
})();
