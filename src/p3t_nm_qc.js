/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.11 Modül 4 (p3t_nm_qc.js): PERCIST/TMTV, Dinamik PET Patlak & Bozunma, SIRT Y-90 LDM Dozimetri, NEMA IEC / NPS (2D FFT) / BT SSDE ===== */

/* --- 1) Boylamsal PERCIST 1.0 & Toplam MTV (TMTV / TLG) --- */
function collectPetVois(ser){
  if(!ser||!ser.vois||!ser.vois.length)return {n:0,tmtv:0,ttlg:0,maxPeak:0,maxSuv:0,items:[]};
  let tmtv=0,ttlg=0,maxPeak=0,maxSuv=0;const items=[];
  ser.vois.forEach((sp,i)=>{
    const p=sp.st&&sp.st.pet;if(!p)return;
    if(p.mtv>0)tmtv+=p.mtv;
    if(p.tlg>0)ttlg+=p.tlg;
    if(p.peak>maxPeak)maxPeak=p.peak;
    if(p.max>maxSuv)maxSuv=p.max;
    items.push({i:i+1,r:sp.r,max:p.max,peak:p.peak,mtv:p.mtv,tlg:p.tlg,small:p.small});
  });
  return {n:items.length,tmtv,ttlg,maxPeak,maxSuv,items};
}
function evalPercist(p0,p1,t0,t1,newLesion,cmr){
  if(cmr)return {cls:'CMR',col:'#4fd18b',desc:TX('Tam Metabolik Yanıt (CMR): hedef lezyonlar arka plan düzeyine indi.')};
  if(newLesion)return {cls:'PMD',col:'#ff6b6b',desc:TX('Progresif Metabolik Hastalık (PMD): yeni FDG-avid lezyon.')};
  if(!(p0>0))return {cls:'–',col:'var(--mute)',desc:TX('Başlangıç SUVpeak değeri girin.')};
  const d=p1-p0,pctChg=d/p0*100;
  const mtvPct=t0>0?(t1-t0)/t0*100:null;
  if(pctChg<=-30&&Math.abs(d)>=0.8)return {cls:'PMR',col:'#4fd18b',pct:pctChg,mtvPct,desc:`${TX('Kısmi Metabolik Yanıt (PMR)')}: SUVpeak ${pctChg.toFixed(1)}% (${d.toFixed(2)} ${TX('azalma')}, ≥30% & ≥0.8).`};
  if(pctChg>=30&&d>=0.8)return {cls:'PMD',col:'#ff6b6b',pct:pctChg,mtvPct,desc:`${TX('Progresif Metabolik Hastalık (PMD)')}: SUVpeak +${pctChg.toFixed(1)}% (+${d.toFixed(2)} ${TX('artış')}, ≥30% & ≥0.8).`};
  return {cls:'SMD',col:'#f2b84b',pct:pctChg,mtvPct,desc:`${TX('Stabil Metabolik Hastalık (SMD)')}: SUVpeak ${pctChg>=0?'+':''}${pctChg.toFixed(1)}% (${TX('PMR/PMD eşikleri dışında')}).`};
}
function percistWin(){
  const w=mkWin('percistWin','Boylamsal PERCIST 1.0 & Toplam MTV (TMTV)',780);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('Boylamsal PERCIST 1.0 & Toplam MTV (TMTV)');
  w.querySelector('.sub').textContent=TX('Açık PET serisindeki tüm küre VOI ölçümlerinin toplam yükünü (TMTV, TLG) hesaplar ve başlangıç/takip PERCIST 1.0 yanıtını sınıflar.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');
  const curSum=collectPetVois(S.cur);
  const petSers=S.series.filter(s=>isPET(s.mod)||s.vois&&s.vois.some(v=>v.st&&v.st.pet));
  b.innerHTML=`
    <div class="cp-sec" style="border-top:0;margin-top:0;padding-top:0">
      <h3>${T_('Aktif Seri Toplam Tümör Yükü (TMTV / TLG)')}</h3>
      ${curSum.n?`
        <p style="font-size:13px;margin:4px 0"><b>${curSum.n}</b> ${T_('lezyon')} · TMTV: <b>${curSum.tmtv.toFixed(2)} cm³</b> · ${T_('Toplam')} TLG: <b>${curSum.ttlg.toFixed(1)}</b> · ${T_('En yüksek')} SUVpeak: <b>${curSum.maxPeak.toFixed(2)}</b> · SUVmax: <b>${curSum.maxSuv.toFixed(2)}</b></p>
        <div class="tagwrap" style="max-height:160px"><table class="dvhtbl" style="width:100%">
          <tr><th>#</th><th>SUVmax</th><th>SUVpeak (1 cm³)</th><th>MTV (cm³)</th><th>TLG</th></tr>
          ${curSum.items.map(it=>`<tr><td>${it.i}</td><td>${it.max.toFixed(2)}</td><td>${it.peak!=null?it.peak.toFixed(2):'–'}${it.small?' (&lt;1 cm³)':''}</td><td>${it.mtv!=null?it.mtv.toFixed(2):'–'}</td><td>${it.tlg!=null?it.tlg.toFixed(1):'–'}</td></tr>`).join('')}
        </table></div>
      `:`<p class="menuhint">${T_('Aktif seride henüz PET küre (K) ölçümü yok. Küre çizince TMTV/TLG otomatik dolar; aşağıya elle değer de girebilirsiniz.')}</p>`}
    </div>
    <div class="cp-sec">
      <h3>${T_('Başlangıç vs. Takip — PERCIST 1.0 Yanıt Değerlendirmesi')}</h3>
      ${petSers.length>=2?`<div class="cdbar"><button class="btn" id="prFill" type="button">${T_('Yüklü 2 PET serisinden otomatik doldur')}</button></div>`:''}
      <div class="cp-ctrl">
        <label>${T_('Başlangıç SUVpeak')} <input id="prP0" type="number" step="0.01" value="${curSum.maxPeak?curSum.maxPeak.toFixed(2):''}"></label>
        <label>${T_('Takip SUVpeak')} <input id="prP1" type="number" step="0.01"></label>
        <label>${T_('Başlangıç TMTV (cm³)')} <input id="prT0" type="number" step="0.1" value="${curSum.tmtv?curSum.tmtv.toFixed(2):''}"></label>
        <label>${T_('Takip TMTV (cm³)')} <input id="prT1" type="number" step="0.1"></label>
        <label class="chk"><input id="prNew" type="checkbox"> ${T_('Yeni lezyon var')}</label>
        <label class="chk"><input id="prCmr" type="checkbox"> ${T_('Tam metabolik kaybolma (CMR)')}</label>
        <button class="btn go" id="prCalc" type="button">${T_('Hesapla')}</button>
        <button class="btn" id="prCsv" type="button">${T_('CSV kopyala')}</button>
      </div>
      <div id="prRes" class="calcres" style="margin-top:8px"></div>
    </div>`;
  const run=()=>{
    const r=evalPercist(+b.querySelector('#prP0').value,+b.querySelector('#prP1').value,+b.querySelector('#prT0').value,+b.querySelector('#prT1').value,b.querySelector('#prNew').checked,b.querySelector('#prCmr').checked);
    b.querySelector('#prRes').innerHTML=`<p style="color:${r.col};font-size:15px"><b>PERCIST: ${r.cls}</b></p><p>${esc(r.desc)}</p>${r.mtvPct!=null?`<p>TMTV ${T_('değişimi')}: ${r.mtvPct>=0?'+':''}${r.mtvPct.toFixed(1)}%</p>`:''}`;
    return r;
  };
  b.querySelector('#prCalc').onclick=run;
  if(b.querySelector('#prFill'))b.querySelector('#prFill').onclick=()=>{
    const a=collectPetVois(petSers[0]),c=collectPetVois(petSers[1]);
    b.querySelector('#prP0').value=a.maxPeak.toFixed(2);b.querySelector('#prT0').value=a.tmtv.toFixed(2);
    b.querySelector('#prP1').value=c.maxPeak.toFixed(2);b.querySelector('#prT1').value=c.tmtv.toFixed(2);
    run();
  };
  b.querySelector('#prCsv').onclick=async()=>{
    const r=run();
    const csv=['Metric,Baseline,FollowUp,Change','SUVpeak,'+b.querySelector('#prP0').value+','+b.querySelector('#prP1').value+','+(r.pct!=null?r.pct.toFixed(1)+'%':''),'TMTV_cm3,'+b.querySelector('#prT0').value+','+b.querySelector('#prT1').value+','+(r.mtvPct!=null?r.mtvPct.toFixed(1)+'%':''),'PERCIST_Class,'+r.cls+',,'].join('\n');
    try{await navigator.clipboard.writeText(csv);setStatus(TX('PERCIST özeti CSV olarak kopyalandı.'));}catch(_){}
  };
  w.hidden=false;
}

/* --- 2) Dinamik PET: Zaman-Aktivite Eğrisi (TAC), Patlak Analizi (Ki, V0) & Bozunma Düzeltmesi --- */
const ISOTOPES=[
  ['F18','F-18 (109,77 dk)',109.77],
  ['Ga68','Ga-68 (67,71 dk)',67.71],
  ['C11','C-11 (20,36 dk)',20.36],
  ['Tc99m','Tc-99m (360,4 dk · 6,01 sa)',360.4],
  ['Y90','Y-90 (3840 dk · 64,0 sa)',3840],
  ['Lu177','Lu-177 (9571,7 dk · 6,647 gün)',9571.7],
  ['I131','I-131 (11548,8 dk · 8,02 gün)',11548.8]
];
function computePatlak(rows,tStar){
  /* rows: [[t_min, Cp, Ct], ...] sorted by t */
  const pts=rows.filter(r=>r[0]>=0&&r[1]>0&&r[2]>=0).sort((a,b)=>a[0]-b[0]);
  if(pts.length<3)return null;
  let integ=0;const xy=[];
  for(let i=0;i<pts.length;i++){
    if(i>0)integ+=0.5*(pts[i][1]+pts[i-1][1])*(pts[i][0]-pts[i-1][0]);
    else integ+=0.5*pts[0][1]*pts[0][0];
    xy.push({t:pts[i][0],x:integ/pts[i][1],y:pts[i][2]/pts[i][1],cp:pts[i][1],ct:pts[i][2]});
  }
  const fit=xy.filter(p=>p.t>=tStar);
  const use=fit.length>=2?fit:xy.slice(Math.floor(xy.length/2));
  const n=use.length;let sx=0,sy=0,sxx=0,sxy=0;
  use.forEach(p=>{sx+=p.x;sy+=p.y;sxx+=p.x*p.x;sxy+=p.x*p.y;});
  const den=n*sxx-sx*sx;if(Math.abs(den)<1e-12)return null;
  const Ki=(n*sxy-sx*sy)/den,V0=(sy-Ki*sx)/n;
  const my=sy/n;let sst=0,ssr=0;
  use.forEach(p=>{const yh=Ki*p.x+V0;sst+=(p.y-my)**2;ssr+=(p.y-yh)**2;});
  const r2=sst>1e-12?Math.max(0,1-ssr/sst):1;
  return {Ki,V0,r2,xy,nFit:n};
}
function dynPetWin(){
  const w=mkWin('dynPetWin','Dinamik PET · Patlak Analizi & Radyoaktif Bozunma',820);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('Dinamik PET · Patlak Analizi & Radyoaktif Bozunma');
  w.querySelector('.sub').textContent=TX('Zaman-aktivite eğrisinden (TAC) doğrusal Patlak eğimi (Ki, V0, R²) ve izotop bozunma / etkin yarı ömür hesabı.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');
  b.innerHTML=`
    <div class="cp-sec" style="border-top:0;margin-top:0;padding-top:0">
      <h3>${T_('Patlak Grafik Analizi (t [dk], C_plazma, C_doku)')}</h3>
      <div style="display:grid;grid-template-columns:1fr 340px;gap:10px;align-items:start">
        <div>
          <textarea id="pkData" rows="7" style="width:100%;font-family:var(--mono);font-size:12px">5, 12.0, 2.4
10, 8.5, 3.8
20, 5.2, 5.6
30, 3.8, 7.1
45, 2.9, 8.9
60, 2.3, 10.4</textarea>
          <div class="cp-ctrl" style="margin-top:6px">
            <label>t* (${T_('denge başlangıcı, dk')}) <input id="pkT0" type="number" step="1" value="20"></label>
            <button class="btn go" id="pkGo" type="button">${T_('Patlak hesapla')}</button>
          </div>
          <div id="pkOut" class="calcres" style="margin-top:6px"></div>
        </div>
        <canvas id="pkCv" width="340" height="230" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;background:#080c10"></canvas>
      </div>
    </div>
    <div class="cp-sec">
      <h3>${T_('Radyoaktif Bozunma & Etkin Yarı Ömür')}</h3>
      <div class="cp-ctrl">
        <label>${T_('İzotop')} <select id="dcIso">${ISOTOPES.map(([k,lb])=>`<option value="${k}">${esc(lb.replace(/\bdk\b/g,TX('dk')).replace(/\bsa\b/g,TX('sa')).replace(/\bgün\b/g,TX('gün')))}</option>`).join('')}</select></label>
        <label>A₀ (MBq) <input id="dcA0" type="number" step="0.1" value="370"></label>
        <label>Δt (${T_('dk')}) <input id="dcDt" type="number" step="1" value="60"></label>
        <label>T_bio (${T_('dk')}, ${T_('isteğe bağlı')}) <input id="dcTb" type="number" step="1" placeholder="—"></label>
        <button class="btn go" id="dcGo" type="button">${T_('Hesapla')}</button>
      </div>
      <div id="dcOut" class="calcres" style="margin-top:6px"></div>
    </div>`;
  const runPatlak=()=>{
    const rows=b.querySelector('#pkData').value.trim().split(/\n+/).map(l=>l.split(/[\s,;]+/).map(Number)).filter(r=>r.length>=3&&r.every(Number.isFinite));
    const tStar=+b.querySelector('#pkT0').value||0,res=computePatlak(rows,tStar);
    if(!res){b.querySelector('#pkOut').innerHTML=`<p>${T_('En az 3 geçerli satır girin (t, Cp, Ct).')}</p>`;return;}
    b.querySelector('#pkOut').innerHTML=`<p><b>Ki = ${res.Ki.toFixed(5)} ${T_('dk')}⁻¹</b> · V₀ = ${res.V0.toFixed(3)} · R² = ${res.r2.toFixed(4)} (${res.nFit} ${T_('nokta')})</p>`;
    const cv=b.querySelector('#pkCv'),ctx=cv.getContext('2d'),W=cv.width,H=cv.height,P=34;
    ctx.fillStyle='#080c10';ctx.fillRect(0,0,W,H);
    const xm=Math.max(...res.xy.map(p=>p.x))*1.1||1,ym=Math.max(...res.xy.map(p=>p.y))*1.15||1;
    const px=x=>P+(W-P-12)*x/xm,py=y=>H-P-(H-P-14)*y/ym;
    ctx.strokeStyle='#2a3540';line(ctx,P,12,P,H-P);line(ctx,P,H-P,W-10,H-P);
    ctx.strokeStyle='#4cc2b0';ctx.lineWidth=2;line(ctx,px(0),py(res.V0),px(xm*.95),py(res.Ki*xm*.95+res.V0));
    res.xy.forEach(p=>{ctx.fillStyle=p.t>=tStar?'#ffd54a':'#6b7b8c';ctx.beginPath();ctx.arc(px(p.x),py(p.y),4,0,6.2832);ctx.fill();});
    ctx.fillStyle='#9fb0c0';ctx.font='10px monospace';ctx.fillText(`∫Cp/Cp (${TX('dk')})`,W-84,H-6);ctx.fillText('Ct/Cp',6,14);
  };
  const runDecay=()=>{
    const iso=ISOTOPES.find(x=>x[0]===b.querySelector('#dcIso').value)||ISOTOPES[0];
    const T12=iso[2],A0=+b.querySelector('#dcA0').value||0,dt=+b.querySelector('#dcDt').value||0,tb=+b.querySelector('#dcTb').value||0;
    const lam=Math.LN2/T12,fac=Math.exp(-lam*dt),At=A0*fac,Aback=fac>0?A0/fac:0;
    const teff=tb>0?(T12*tb)/(T12+tb):null;
    b.querySelector('#dcOut').innerHTML=`
      <p><b>A(t) = ${At.toFixed(2)} MBq</b> (${(At/37).toFixed(2)} mCi) · ${T_('Bozunma çarpanı')}: ${fac.toFixed(4)}</p>
      <p>${T_('Geri düzeltilmiş (t=0)')}: ${Aback.toFixed(2)} MBq${teff!=null?` · <b>T_eff = ${teff.toFixed(2)} ${T_('dk')}</b> (${(teff/60).toFixed(2)} ${T_('sa')})`:''}</p>`;
  };
  b.querySelector('#pkGo').onclick=runPatlak;b.querySelector('#dcGo').onclick=runDecay;
  runPatlak();runDecay();
  w.hidden=false;
}

/* --- 3) SIRT Y-90 Lokal Birikim (LDM) İç Dozimetri --- */
function sirtWin(){
  const w=mkWin('sirtWin','SIRT Y-90 Lokal Birikim (LDM) Dozimetri',740);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('SIRT Y-90 Lokal Birikim (LDM) Dozimetri');
  w.querySelector('.sub').textContent=TX('Y-90 radyoembolizasyon bölme modeli (49,67 Gy·kg/GBq) ve yüklü PET/SPECT hacminden 3B Y-90 RTDOSE (Gy) üretimi.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');
  const nmSers=S.series.filter(s=>isPET(s.mod)&&!s.color);
  b.innerHTML=`
    <div class="cp-ctrl">
      <label>${T_('Verilen aktivite (GBq)')} <input id="yA" type="number" step="0.05" value="2.0"></label>
      <label>${T_('Akciğer şantı LSF (%)')} <input id="yLsf" type="number" step="0.5" value="5"></label>
      <label>${T_('Artık aktivite (%)')} <input id="yRes" type="number" step="0.5" value="2"></label>
      <label>${T_('Hedef karaciğer kütlesi (g)')} <input id="yMl" type="number" step="10" value="1200"></label>
      <label>${T_('Tümör kütlesi (g)')} <input id="yMt" type="number" step="10" value="200"></label>
      <label>T/N ${T_('oranı')} <input id="yTn" type="number" step="0.5" value="4"></label>
      <label>${T_('Akciğer kütlesi (g)')} <input id="yMlu" type="number" step="50" value="1000"></label>
      <button class="btn go" id="yCalc" type="button">${T_('LDM Hesapla')}</button>
    </div>
    <div id="yOut" class="calcres" style="margin-top:8px"></div>
    ${nmSers.length?`
    <div class="cp-sec">
      <h3>${T_('3B Voksel Y-90 LDM Doz Haritası (RTDOSE Üret)')}</h3>
      <div class="cp-ctrl">
        <label>PET / SPECT <select id="ySer">${nmSers.map((s,i)=>`<option value="${i}">${esc(s.desc||s.name)}</option>`).join('')}</select></label>
        <button class="btn go" id="y3d" type="button">${T_('3B Y-90 RTDOSE (Gy) Oluştur')}</button>
      </div>
    </div>`:''}
  `;
  const calc=()=>{
    const A=+b.querySelector('#yA').value||0,lsf=(+b.querySelector('#yLsf').value||0)/100,res=(+b.querySelector('#yRes').value||0)/100;
    const ml=(+b.querySelector('#yMl').value||1000)/1000,mt=(+b.querySelector('#yMt').value||0)/1000,tn=+b.querySelector('#yTn').value||1,mlu=(+b.querySelector('#yMlu').value||1000)/1000;
    const Aeff=A*(1-res),Aliv=Aeff*(1-lsf),Alung=Aeff*lsf;
    const Dmean=49.67*Aliv/ml;
    const mn=Math.max(1e-4,ml-mt),Dnorm=49.67*Aliv/(mn+tn*mt),Dtum=Dnorm*tn,Dlung=49.67*Alung/mlu;
    const warn=Dlung>30?` <span style="color:#ff6b6b;font-weight:700">⚠ &gt; 30 Gy!</span>`:'';
    b.querySelector('#yOut').innerHTML=`
      <p><b>${T_('Tümör dozu')}: ${Dtum.toFixed(1)} Gy</b> · ${T_('Normal karaciğer')}: <b>${Dnorm.toFixed(1)} Gy</b> · ${T_('Ortalama hedef')}: ${Dmean.toFixed(1)} Gy</p>
      <p>${T_('Akciğer dozu')}: <b>${Dlung.toFixed(1)} Gy</b>${warn} · ${T_('Karaciğer net aktivitesi')}: ${Aliv.toFixed(3)} GBq</p>
      <p class="menuhint">${T_('Sabit: 49,67 Gy·kg/GBq (Y-90 LDM). Klinik uygulama öncesi onaylı dozimetri yazılımıyla doğrulayın.')}</p>`;
    return {Aliv};
  };
  b.querySelector('#yCalc').onclick=calc;
  if(b.querySelector('#y3d'))b.querySelector('#y3d').onclick=()=>{
    const {Aliv}=calc(),s=nmSers[+b.querySelector('#ySer').value],V=ensureVol(s);
    const n=V.nx*V.ny*V.nz;let tot=0;
    for(let i=0;i<n;i++){const v=V.data[i]*V.slope+V.icpt;if(v>0)tot+=v;}
    if(!(tot>0)){setStatus(TX('Pozitif aktivite vokseli bulunamadı.'),true);return;}
    const voxKg=(V.sx*V.sy*V.sz/1e6)*1.03; /* karaciğer yoğunluğu ~1,03 g/cm³ */
    const scaleGy=49.67*Aliv/(tot*voxKg);
    let mx=0;const f=new Float32Array(n);
    for(let i=0;i<n;i++){const v=V.data[i]*V.slope+V.icpt,g=v>0?v*scaleGy:0;f[i]=g;if(g>mx)mx=g;}
    const slope=(mx||1)/65534,data=new Uint16Array(n);
    for(let i=0;i<n;i++)data[i]=Math.round(f[i]/slope);
    const hist=new Uint32Array(65535);for(let i=0;i<n;i++)hist[data[i]]++;
    const vol=Object.assign({},V,{id:++volCounter,data,min:0,max:65534,slope,icpt:0,hist,hmin:0,hmax:mx,mod:'RTDOSE',units:'Gy',suv:false,suvF:1,lut:null,lutKey:''});
    const desc=`Y-90 LDM (${Aliv.toFixed(2)} GBq · max ${mx.toFixed(0)} Gy)`;
    const ns={key:'y90_'+vol.id,name:`RTDOSE · ${desc}`,desc,snum:0,n:V.nz,entries:null,vol,markers:[],mod:'RTDOSE',color:false,forUid:V.forUid||''};
    S.series.push(ns);refreshSeriesList();renderRT();
    const base=S.series.find(x=>x.mod==='CT'&&!x.color)||s;
    goMPR(base);setOverlay(ns);
    setStatus(`${desc} ${TX('oluşturuldu ve açıldı.')}`);
    w.hidden=true;
  };
  calc();w.hidden=false;
}

/* --- 4) Fantom & Görüntü Fizik QC: NEMA IEC · 2D/1D Radial NPS (Saf JS FFT) · BT SSDE (AAPM TG-220) --- */
function fft1d(re,im){
  const n=re.length;
  for(let i=1,j=0;i<n;i++){
    let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;
    if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}
  }
  for(let len=2;len<=n;len<<=1){
    const ang=-2*Math.PI/len,wR=Math.cos(ang),wI=Math.sin(ang);
    for(let i=0;i<n;i+=len){
      let cR=1,cI=0;
      for(let j=0;j<(len>>1);j++){
        const uR=re[i+j],uI=im[i+j],vR=re[i+j+(len>>1)]*cR-im[i+j+(len>>1)]*cI,vI=re[i+j+(len>>1)]*cI+im[i+j+(len>>1)]*cR;
        re[i+j]=uR+vR;im[i+j]=uI+vI;re[i+j+(len>>1)]=uR-vR;im[i+j+(len>>1)]=uI-vI;
        const nR=cR*wR-cI*wI;cI=cR*wI+cI*wR;cR=nR;
      }
    }
  }
}
function computeNPS(vol,k,cx,cy,N){
  const x0=clamp(cx-(N>>1),0,Math.max(0,vol.nx-N)),y0=clamp(cy-(N>>1),0,Math.max(0,vol.ny-N));
  if(x0+N>vol.nx||y0+N>vol.ny)return null;
  const base=k*vol.nx*vol.ny,mat=new Float64Array(N*N);
  let mean=0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=vol.data[base+(y0+y)*vol.nx+(x0+x)]*vol.slope+vol.icpt;mat[y*N+x]=v;mean+=v;}
  mean/=N*N;
  let vr=0;const re=new Float64Array(N*N),im=new Float64Array(N*N);
  for(let i=0;i<N*N;i++){const d=mat[i]-mean;re[i]=d;vr+=d*d;}
  const sd=Math.sqrt(vr/(N*N-1));
  /* 2D FFT: önce satırlar sonra sütunlar */
  const rR=new Float64Array(N),rI=new Float64Array(N);
  for(let y=0;y<N;y++){for(let x=0;x<N;x++){rR[x]=re[y*N+x];rI[x]=0;}fft1d(rR,rI);for(let x=0;x<N;x++){re[y*N+x]=rR[x];im[y*N+x]=rI[x];}}
  for(let x=0;x<N;x++){for(let y=0;y<N;y++){rR[y]=re[y*N+x];rI[y]=im[y*N+x];}fft1d(rR,rI);for(let y=0;y<N;y++){re[y*N+x]=rR[y];im[y*N+x]=rI[y];}}
  /* NPS(fx,fy) = (dx*dy / (N*N)) * |FFT|^2 -> 1B radyal ortalama */
  const fac=(vol.sx*vol.sy)/(N*N),dfx=1/(N*vol.sx),dfy=1/(N*vol.sy),fNyq=0.5/Math.max(vol.sx,vol.sy);
  const nBin=N>>1,sum=new Float64Array(nBin),cnt=new Uint32Array(nBin);
  for(let y=0;y<N;y++){
    const ky=y<=N/2?y:y-N,fy=ky*dfy;
    for(let x=0;x<N;x++){
      const kx=x<=N/2?x:x-N,fx=kx*dfx,fr=Math.hypot(fx,fy);
      const bi=Math.min(nBin-1,Math.floor(fr/fNyq*(nBin-1)));
      sum[bi]+=(re[y*N+x]**2+im[y*N+x]**2)*fac;cnt[bi]++;
    }
  }
  const freq=[],nps=[];let pkF=0,pkV=-1,wSum=0,vSum=0;
  for(let i=1;i<nBin;i++){
    if(!cnt[i])continue;
    const f=(i+0.5)/nBin*fNyq,v=sum[i]/cnt[i];
    freq.push(f);nps.push(v);
    if(v>pkV){pkV=v;pkF=f;}
    wSum+=f*v;vSum+=v;
  }
  return {sd,mean,freq,nps,pkF,pkV,meanF:vSum?wSum/vSum:0,N};
}
function computeSSDE(vol,k,ctdi,head){
  const W=vol.nx,H=vol.ny,base=k*W*H,pxA=vol.sx*vol.sy/100; /* cm² */
  let aw=0,bodyArea=0;
  for(let i=0;i<W*H;i++){
    const hu=vol.data[base+i]*vol.slope+vol.icpt;
    if(hu>-500){aw+=Math.max(0,(hu/1000+1))*pxA;bodyArea+=pxA;}
  }
  const dw=2*Math.sqrt(aw/Math.PI); /* cm */
  const f=head?(1.874799*Math.exp(-0.03871313*dw)):(3.704369*Math.exp(-0.03671937*dw));
  return {dw,bodyArea,f,ssde:ctdi>0?ctdi*f:null};
}
function imgQcWin(){
  const w=mkWin('imgQcWin','Fantom & Görüntü Fizik QC (NEMA IEC · NPS · BT SSDE)',840);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('Fantom & Görüntü Fizik QC (NEMA IEC · NPS · BT SSDE)');
  w.querySelector('.sub').textContent=TX('NEMA IEC Recovery Coefficient, 2D FFT Gürültü Güç Spektrumu (NPS) ve AAPM TG-220 BT SSDE / Yoğunluk haritası.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');
  let tab='nps';
  const draw=()=>{
    const vol=S.cur&&S.cur.vol;
    b.innerHTML=`
      <div class="cp-tabs">
        <button class="btn${tab==='nps'?' on':''}" type="button" data-qct="nps">NPS (2D FFT)</button>
        <button class="btn${tab==='ssde'?' on':''}" type="button" data-qct="ssde">${T_('BT')} SSDE &amp; ${T_('Yoğunluk')}</button>
        <button class="btn${tab==='nema'?' on':''}" type="button" data-qct="nema">NEMA IEC</button>
      </div>
      <div id="qcPane"></div>`;
    b.querySelectorAll('[data-qct]').forEach(bt=>bt.onclick=()=>{tab=bt.dataset.qct;draw();});
    const p=b.querySelector('#qcPane');
    if(tab==='nps'){
      p.innerHTML=`
        <div class="cp-ctrl">
          <label>ROI ${T_('boyutu')} <select id="npsN"><option value="64" selected>64×64 px</option><option value="128">128×128 px</option></select></label>
          <button class="btn go" id="npsGo" type="button">${T_('Aktif kesit imlecinde NPS hesapla')}</button>
        </div>
        <div id="npsOut" class="calcres" style="margin:8px 0"></div>
        <canvas id="npsCv" width="680" height="220" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;background:#080c10"></canvas>`;
      const run=()=>{
        if(!vol){p.querySelector('#npsOut').innerHTML=`<p>${T_('Görüntü yüklü değil.')}</p>`;return;}
        const r=computeNPS(vol,S.c[2],S.c[0],S.c[1],+p.querySelector('#npsN').value);
        if(!r){p.querySelector('#npsOut').innerHTML=`<p>${T_('Görüntü ROI boyutundan küçük.')}</p>`;return;}
        p.querySelector('#npsOut').innerHTML=`<p><b>SD = ${r.sd.toFixed(2)} ${unitOf(vol).trim()}</b> · ${T_('Ort.')} ${r.mean.toFixed(1)} · <b>f_peak = ${r.pkF.toFixed(3)} lp/mm</b> · f_mean = ${r.meanF.toFixed(3)} lp/mm</p>`;
        const cv=p.querySelector('#npsCv'),ctx=cv.getContext('2d'),W=cv.width,H=cv.height,P=38;
        ctx.fillStyle='#080c10';ctx.fillRect(0,0,W,H);
        const fm=r.freq[r.freq.length-1]||1,vm=Math.max(...r.nps)*1.15||1;
        const px=x=>P+(W-P-16)*x/fm,py=y=>H-P-(H-P-16)*y/vm;
        ctx.strokeStyle='#2a3540';line(ctx,P,12,P,H-P);line(ctx,P,H-P,W-12,H-P);
        ctx.strokeStyle='#4cc2b0';ctx.lineWidth=2;ctx.beginPath();
        r.freq.forEach((f,i)=>{i?ctx.lineTo(px(f),py(r.nps[i])):ctx.moveTo(px(f),py(r.nps[i]));});ctx.stroke();
        ctx.fillStyle='#9fb0c0';ctx.font='11px monospace';ctx.fillText(TX('Frekans (lp/mm)'),W-120,H-8);ctx.fillText('NPS',8,16);
      };
      p.querySelector('#npsGo').onclick=run;run();
    }else if(tab==='ssde'){
      let ctdiTag='';
      if(vol&&vol.sliceTags&&vol.sliceTags[S.c[2]]){const e=vol.sliceTags[S.c[2]].get(0x00189345);if(e&&e.v&&e.v[0])ctdiTag=String(e.v[0]);}
      p.innerHTML=`
        <div class="cp-ctrl">
          <label>CTDIvol (mGy) <input id="sdCtdi" type="number" step="0.1" value="${esc(ctdiTag||'12.0')}"></label>
          <label>${T_('Fantom')} <select id="sdPh"><option value="0">32 cm (${T_('Gövde')})</option><option value="1">16 cm (${T_('Baş')})</option></select></label>
          <button class="btn go" id="sdGo" type="button">${T_('SSDE Hesapla')}</button>
          <button class="btn" id="sdDens" type="button">${T_('Yoğunluk Haritası (g/cm³) Üret')}</button>
        </div>
        <div id="sdOut" class="calcres" style="margin-top:8px"></div>`;
      const run=()=>{
        if(!vol){p.querySelector('#sdOut').innerHTML=`<p>${T_('BT hacmi açık değil.')}</p>`;return;}
        const r=computeSSDE(vol,S.c[2],+p.querySelector('#sdCtdi').value,p.querySelector('#sdPh').value==='1');
        p.querySelector('#sdOut').innerHTML=`<p><b>Dw = ${r.dw.toFixed(2)} cm</b> · f_size = ${r.f.toFixed(3)} · <b>SSDE = ${r.ssde!=null?r.ssde.toFixed(2)+' mGy':'–'}</b></p><p>${T_('Kesit gövde alanı')}: ${r.bodyArea.toFixed(1)} cm² (AAPM TG-220)</p>`;
      };
      p.querySelector('#sdGo').onclick=run;
      p.querySelector('#sdDens').onclick=()=>{
        if(!vol||vol.mod!=='CT'){setStatus(TX('Yoğunluk haritası için BT serisi açın.'),true);return;}
        const n=vol.nx*vol.ny*vol.nz,data=new Uint16Array(n),slope=3.0/65534;
        for(let i=0;i<n;i++){
          const hu=vol.data[i]*vol.slope+vol.icpt;
          /* Schneider parçalı BT HU -> kütle yoğunluğu (g/cm³) yaklaşımı */
          const rho=hu<=-1000?0.001:hu<=100?(1+hu/1000):(1.1+0.00055*(hu-100));
          data[i]=clamp(Math.round(rho/slope),0,65534);
        }
        const hist=new Uint32Array(65535);for(let i=0;i<n;i++)hist[data[i]]++;
        const nv=Object.assign({},vol,{id:++volCounter,data,min:0,max:65534,slope,icpt:0,hist,hmin:0,hmax:3,mod:'OT',units:'g/cm³',lut:null,lutKey:''});
        const ns={key:'rho_'+nv.id,name:`OT · ${TX('Yoğunluk')} (g/cm³) · ${vol.nz} ${TX('kesit')}`,desc:TX('Yoğunluk (g/cm³)'),snum:0,n:vol.nz,entries:null,vol:nv,markers:[],mod:'OT',color:false,forUid:vol.forUid||''};
        S.series.push(ns);refreshSeriesList();goMPR(ns);w.hidden=true;
        setStatus(TX('Kütle yoğunluğu haritası (g/cm³) oluşturuldu.'));
      };
      run();
    }else{
      p.innerHTML=`
        <div class="cp-ctrl" style="margin-bottom:6px">
          <label>${T_('Arka plan ort.')} <input id="nmBg" type="number" step="0.01" value="1.00"></label>
          <label>${T_('Arka plan SD')} <input id="nmSd" type="number" step="0.01" value="0.08"></label>
          <label>${T_('Gerçek oran (S:B)')} <input id="nmRat" type="number" step="0.5" value="4"></label>
          <button class="btn go" id="nmGo" type="button">${T_('NEMA IEC Hesapla')}</button>
        </div>
        <textarea id="nmRows" rows="6" style="width:100%;font-family:var(--mono);font-size:12px">10, 2.15, 2.85
13, 2.65, 3.35
17, 3.10, 3.70
22, 3.45, 3.90
28, 3.72, 4.02
37, 3.88, 4.06</textarea>
        <p class="menuhint">${T_('Satır biçimi: Çap_mm, Küre_Ort, Küre_Maks')}</p>
        <div id="nmOut" class="calcres" style="margin-top:6px"></div>`;
      const run=()=>{
        const bg=+p.querySelector('#nmBg').value||1,sd=+p.querySelector('#nmSd').value||0,rat=+p.querySelector('#nmRat').value||4;
        const rows=p.querySelector('#nmRows').value.trim().split(/\n+/).map(l=>l.split(/[\s,;]+/).map(Number)).filter(r=>r.length>=3&&r.every(Number.isFinite));
        const bv=sd/bg*100;
        const html=rows.map(([d,mn,mx])=>{
          const qh=((mn/bg-1)/(rat-1))*100,rcm=mn/(bg*rat),rcx=mx/(bg*rat),snr=(mn-bg)/(sd||1e-6);
          return `<tr><td>${d} mm</td><td>${qh.toFixed(1)}%</td><td>${rcm.toFixed(3)}</td><td>${rcx.toFixed(3)}</td><td>${snr.toFixed(1)}</td></tr>`;
        }).join('');
        p.querySelector('#nmOut').innerHTML=`<p>${T_('Arka plan değişkenliği')} (N): <b>${bv.toFixed(2)}%</b></p><table class="dvhtbl" style="width:100%"><tr><th>${T_('Küre')}</th><th>QH (%)</th><th>RC_mean</th><th>RC_max</th><th>SNR</th></tr>${html}</table>`;
      };
      p.querySelector('#nmGo').onclick=run;run();
    }
  };
  w._redraw=draw;draw();w.hidden=false;
}
