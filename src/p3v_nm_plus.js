/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- V.11.4 İleri Nükleer Tıp, Teranostik & Gama Kamera QC Paketi ----------
   1) Teranostik MIRD Çok Zaman Noktalı Dozimetri (Lu-177, I-131, Y-90)
   2) SUL (SUVlbm Janmahasatian/James) / SUVbsa & Otomatik Deauville 1–5 Skoru
   3) Gama Kamera NEMA NU-1 Uniformite (UFOV/CFOV), COR, FWHM/FWTM & PET EARL 1/2 RC
   4) Planar Dinamik NM (Renogram Split/Tmax/T1/2 & Mide Boşalma / Geometrik Ortalama)
   5) Klinik NT Hesaplayıcıları (EANM Pediatrik Doz Kartı, Taburcu Süresi, PVC)
   0 dış kütüphane, 0 AI. */

/* ==================== 1) TERANOSTİK MIRD DOZİMETRİ ==================== */
const MIRD_NUC={
  Lu177:{name:'Lu-177 (PSMA / DOTATATE)',hl:159.5,dnp:0.0853,
    organs:{kidney:{n:'Böbrekler (310 g)',m:310,S:0.289,lim:23},liver:{n:'Karaciğer (1910 g)',m:1910,S:0.0490,lim:30},spleen:{n:'Dalak (183 g)',m:183,S:0.489,lim:0},salivary:{n:'Tükürük Bezi (85 g)',m:85,S:1.04,lim:25},marrow:{n:'Kırmızı Kemik İliği (1120 g)',m:1120,S:0.078,lim:2},tumor:{n:'Tümör / Özel Küre',m:50,S:0,lim:0}}},
  I131:{name:'I-131 (Tiroid / MIBG)',hl:192.48,dnp:0.1105,
    organs:{thyroid:{n:'Tiroid (20 g)',m:20,S:5.86,lim:0},kidney:{n:'Böbrekler (310 g)',m:310,S:0.380,lim:23},marrow:{n:'Kırmızı Kemik İliği (1120 g)',m:1120,S:0.115,lim:2},tumor:{n:'Tümör / Özel Küre',m:30,S:0,lim:0}}},
  Y90:{name:'Y-90 (DOTATOC / Mikroküre)',hl:64.05,dnp:0.538,
    organs:{liver:{n:'Karaciğer (1910 g)',m:1910,S:0.282,lim:40},kidney:{n:'Böbrekler (310 g)',m:310,S:1.74,lim:23},tumor:{n:'Tümör / Özel Küre',m:50,S:0,lim:0}}}
};

function fitExpTAC(pts,hlPhys){
  /* pts: [{t (h), a (MBq)}], artan t sıralı. Mono-üstel uyum + Trapez + Fiziksel/Efektif kuyruk */
  const s=pts.filter(p=>isFinite(p.t)&&isFinite(p.a)&&p.t>=0&&p.a>0).sort((a,b)=>a.t-b.t);
  if(s.length<2)return null;
  const n=s.length;
  let sx=0,sy=0,sxx=0,sxy=0;
  for(const p of s){const y=Math.log(p.a);sx+=p.t;sy+=y;sxx+=p.t*p.t;sxy+=p.t*y;}
  const den=n*sxx-sx*sx;
  const slope=Math.abs(den)>1e-12?(n*sxy-sx*sy)/den:0;
  const inter=(sy-slope*sx)/n;
  const A0=Math.exp(inter);
  const lamPhys=Math.LN2/hlPhys;
  const lamEff=slope<0?-slope:lamPhys;
  const teff=Math.LN2/lamEff;
  const lamBio=lamEff-lamPhys;
  const tbio=lamBio>1e-7?Math.LN2/lamBio:Infinity;
  /* R^2 log-uzayında */
  const ybar=sy/n;let sst=0,ssr=0;
  for(const p of s){const y=Math.log(p.a),yh=inter+slope*p.t;sst+=(y-ybar)**2;ssr+=(y-yh)**2;}
  const r2=sst>1e-12?Math.max(0,1-ssr/sst):1;
  /* Mono-üstel kümülatif aktivite: A0 / lamEff (MBq·h) */
  const cumExp=A0/lamEff;
  /* Trapez + kuyruk: t=0'dan ilk noktaya doğrusal/sabit başlangıç (t0>0 ise A0_fit ile veya sabit s[0].a) + ara trapezler + son noktadan sonsuza kuyruk */
  let cumTrap=0;
  if(s[0].t>0)cumTrap+=0.5*(A0+s[0].a)*s[0].t;
  for(let i=1;i<n;i++)cumTrap+=0.5*(s[i-1].a+s[i].a)*(s[i].t-s[i-1].t);
  const tailEff=s[n-1].a/lamEff;
  const tailPhys=s[n-1].a/lamPhys;
  return {s,A0,lamEff,lamPhys,teff,tbio,r2,cumExp,cumTrapEff:cumTrap+tailEff,cumTrapPhys:cumTrap+tailPhys};
}

function theranosticsWin(){
  const w=mkWin('theraWin','Teranostik MIRD Dozimetri (Lu-177 · I-131 · Y-90)',820);const wb=w.querySelector('.wbody');
  wb.innerHTML=`
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <label class="chk">${esc(TX('İzotop'))} <select id="thNuc">${Object.keys(MIRD_NUC).map(k=>`<option value="${k}">${esc(MIRD_NUC[k].name)}</option>`).join('')}</select></label>
      <label class="chk">${esc(TX('Organ / Hedef'))} <select id="thOrg"></select></label>
      <label class="chk">${esc(TX('Kütle (g)'))} <input id="thMass" type="number" step="1" min="1" value="310" style="width:72px"></label>
      <label class="chk">${esc(TX('Verilen Aktivite (GBq)'))} <input id="thInj" type="number" step="0.1" min="0.01" value="7.4" style="width:72px"></label>
      <label class="chk">${esc(TX('S-değeri (mGy/MBq·h)'))} <input id="thS" type="number" step="0.001" min="0" value="0.289" style="width:82px"></label>
    </div>
    <p class="hint" style="margin:4px 0 6px">${esc(TX('2–6 zaman noktasında ölçülen organ/tümör aktivitesini (MBq) girin (ör. 4, 24, 72, 168 saat). Kümülatif aktivite (Ã) hem mono-üstel hem trapez+kuyruk yöntemiyle hesaplanır.'))}</p>
    <div id="thPts" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px;margin-bottom:8px"></div>
    <div class="row" style="gap:8px;margin-bottom:8px">
      <button class="btn pri" id="thCalc" type="button">${esc(TX('Doz Hesapla'))}</button>
      <button class="btn" id="thDemo" type="button">${esc(TX('Örnek Lu-177 Böbrek'))}</button>
      <button class="btn" id="thCsv" type="button">${esc(TX('CSV kopyala'))}</button>
    </div>
    <div id="thOut" style="font-size:12.5px;margin-bottom:8px"></div>
    <canvas id="thCan" width="760" height="230" style="position:static;width:100%;height:230px;background:#050708;border:1px solid var(--line);border-radius:8px"></canvas>
  `;
  const nucSel=wb.querySelector('#thNuc'),orgSel=wb.querySelector('#thOrg'),massIn=wb.querySelector('#thMass'),sIn=wb.querySelector('#thS'),injIn=wb.querySelector('#thInj'),ptsDiv=wb.querySelector('#thPts'),out=wb.querySelector('#thOut'),can=wb.querySelector('#thCan');
  const defPts=[[4,240],[24,185],[72,98],[168,31],[0,0],[0,0]];
  ptsDiv.innerHTML=defPts.map((p,i)=>`<div style="display:flex;gap:4px;align-items:center;border:1px solid var(--line);border-radius:6px;padding:4px 6px"><span style="font-size:11px;color:var(--mute)">t${i+1}</span><input class="thT" type="number" step="0.5" min="0" value="${p[0]||''}" placeholder="saat" style="width:54px"><input class="thA" type="number" step="0.1" min="0" value="${p[1]||''}" placeholder="MBq" style="width:66px"></div>`).join('');
  function updateOrg(){
    const N=MIRD_NUC[nucSel.value];
    orgSel.innerHTML=Object.keys(N.organs).map(k=>`<option value="${k}">${esc(TX(N.organs[k].n))}</option>`).join('');
    syncS();
  }
  function syncS(){
    const N=MIRD_NUC[nucSel.value],O=N.organs[orgSel.value];if(!O)return;
    massIn.value=O.m;
    const sVal=O.S>0?O.S:(N.dnp*1000/Math.max(1,O.m))*(1+0.035*Math.pow(O.m/100,1/3));
    sIn.value=sVal.toFixed(4);
  }
  massIn.onchange=()=>{
    const N=MIRD_NUC[nucSel.value],O=N.organs[orgSel.value];
    if(O&&O.S===0){
      const m=Math.max(1,+massIn.value||50);
      sIn.value=((N.dnp*1000/m)*(1+0.035*Math.pow(m/100,1/3))).toFixed(4);
    }
  };
  nucSel.onchange=updateOrg;orgSel.onchange=syncS;
  let lastRes=null;
  function run(){
    const N=MIRD_NUC[nucSel.value],O=N.organs[orgSel.value];
    const ts=[...ptsDiv.querySelectorAll('.thT')],as=[...ptsDiv.querySelectorAll('.thA')];
    const pts=[];for(let i=0;i<ts.length;i++){const t=+ts[i].value,a=+as[i].value;if(t>=0&&a>0)pts.push({t,a});}
    const f=fitExpTAC(pts,N.hl);
    if(!f){out.innerHTML=`<span style="color:#f59e0b">${esc(TX('En az 2 geçerli zaman-aktivite noktası girin.'))}</span>`;return;}
    const Sval=+sIn.value||0,inj=Math.max(0.001,+injIn.value||7.4);
    const doseExp=f.cumExp*Sval/1000,doseTrap=f.cumTrapEff*Sval/1000,dosePhys=f.cumTrapPhys*Sval/1000;
    const gyPerGbq=doseTrap/inj,tau=f.cumTrapEff/(inj*1000);
    const warn=O&&O.lim>0&&doseTrap>O.lim?`<span style="color:#ef4444;font-weight:600"> · ⚠ ${esc(TX('Kritik sınır aşımı'))} (> ${O.lim} Gy)</span>`:(O&&O.lim>0?`<span style="color:#4ade80"> · ✓ ≤ ${O.lim} Gy</span>`:'');
    lastRes={N,O,f,Sval,inj,doseExp,doseTrap,dosePhys,gyPerGbq,tau};
    out.innerHTML=`
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px">
        <div style="border:1px solid var(--line);border-radius:7px;padding:6px 8px"><b>${esc(TX('Absorbe Doz (Trapez)'))}</b><div style="font-size:16px;color:var(--accent)">${doseTrap.toFixed(2)} Gy${warn}</div><div style="font-size:11px;color:var(--mute)">${gyPerGbq.toFixed(3)} Gy/GBq · Mono-üstel: ${doseExp.toFixed(2)} Gy</div></div>
        <div style="border:1px solid var(--line);border-radius:7px;padding:6px 8px"><b>${esc(TX('Kümülatif Aktivite (Ã)'))}</b><div style="font-size:15px">${f.cumTrapEff.toFixed(0)} MBq·h</div><div style="font-size:11px;color:var(--mute)">τ = ${tau.toFixed(2)} h · Fiz. kuyruk: ${dosePhys.toFixed(2)} Gy</div></div>
        <div style="border:1px solid var(--line);border-radius:7px;padding:6px 8px"><b>${esc(TX('Efektif Yarı Ömür'))}</b><div style="font-size:15px">${f.teff.toFixed(1)} h</div><div style="font-size:11px;color:var(--mute)">T_bio: ${isFinite(f.tbio)?f.tbio.toFixed(1)+' h':'∞'} · R² = ${f.r2.toFixed(4)}</div></div>
      </div>`;
    /* Grafik çiz */
    const g=can.getContext('2d'),W=can.width,H=can.height;
    g.clearRect(0,0,W,H);g.fillStyle='#050708';g.fillRect(0,0,W,H);
    const padL=54,padR=18,padT=18,padB=32,pw=W-padL-padR,ph=H-padT-padB;
    const tMax=Math.max(...f.s.map(p=>p.t))*1.25,aMax=Math.max(f.A0,...f.s.map(p=>p.a))*1.15;
    const X=t=>padL+(t/tMax)*pw,Y=a=>padT+ph-(a/aMax)*ph;
    g.strokeStyle='#24303a';g.lineWidth=1;
    for(let i=0;i<=4;i++){const yy=padT+ph*i/4;g.beginPath();g.moveTo(padL,yy);g.lineTo(W-padR,yy);g.stroke();g.fillStyle='#8c9aa8';g.font='11px monospace';g.fillText((aMax*(1-i/4)).toFixed(0),6,yy+4);}
    for(let i=0;i<=5;i++){const tt=tMax*i/5;g.fillText(tt.toFixed(0)+'h',X(tt)-10,H-10);}
    /* Mono-üstel eğri */
    g.strokeStyle='#4cc2b0';g.lineWidth=2;g.beginPath();
    for(let i=0;i<=120;i++){const t=tMax*i/120,a=f.A0*Math.exp(-f.lamEff*t);if(i===0)g.moveTo(X(t),Y(a));else g.lineTo(X(t),Y(a));}
    g.stroke();
    /* Trapez çizgisi */
    g.strokeStyle='#f59e0b';g.setLineDash([4,4]);g.lineWidth=1.5;g.beginPath();
    f.s.forEach((p,i)=>{if(i===0)g.moveTo(X(p.t),Y(p.a));else g.lineTo(X(p.t),Y(p.a));});
    g.stroke();g.setLineDash([]);
    /* Noktalar */
    g.fillStyle='#f8fafc';
    for(const p of f.s){g.beginPath();g.arc(X(p.t),Y(p.a),4.5,0,Math.PI*2);g.fill();}
    g.fillStyle='#4cc2b0';g.fillText('— Mono-üstel   --- Trapez TAC (MBq)',padL+8,padT+12);
  }
  wb.querySelector('#thCalc').onclick=run;
  wb.querySelector('#thDemo').onclick=()=>{
    nucSel.value='Lu177';updateOrg();orgSel.value='kidney';syncS();injIn.value='7.4';
    const ts=ptsDiv.querySelectorAll('.thT'),as=ptsDiv.querySelectorAll('.thA');
    [[4,240],[24,185],[72,98],[168,31],['',''],['','']].forEach((p,i)=>{ts[i].value=p[0];as[i].value=p[1];});
    run();
  };
  wb.querySelector('#thCsv').onclick=()=>{
    if(!lastRes)return;
    const r=lastRes;
    const csv=['Isotope,Organ,Mass_g,Inj_GBq,S_mGy_MBqh,Teff_h,Tbio_h,R2,CumAct_Trap_MBqh,Dose_Trap_Gy,Gy_per_GBq,Dose_Exp_Gy',
      `"${r.N.name}","${r.O.n}",${massIn.value},${r.inj},${r.Sval},${r.f.teff.toFixed(2)},${isFinite(r.f.tbio)?r.f.tbio.toFixed(2):'inf'},${r.f.r2.toFixed(4)},${r.f.cumTrapEff.toFixed(1)},${r.doseTrap.toFixed(3)},${r.gyPerGbq.toFixed(4)},${r.doseExp.toFixed(3)}`].join('\n');
    navigator.clipboard&&navigator.clipboard.writeText(csv).then(()=>setStatus(TX('MIRD dozimetri CSV kopyalandı.'))).catch(()=>{});
  };
  updateOrg();run();
}

/* ==================== 2) SUL (SUVlbm) / SUVbsa & DEAUVILLE 1–5 ==================== */
function calcSULFactors(wKg,hCm,sex){
  if(!(wKg>0&&hCm>0))return null;
  const hM=hCm/100,bmi=wKg/(hM*hM),fem=(sex==='F');
  const lbmJan=fem?(9270*wKg)/(8780+244*bmi):(9270*wKg)/(6680+216*bmi);
  const lbmJam=Math.max(10,fem?(1.07*wKg-148*(wKg/hCm)**2):(1.10*wKg-128*(wKg/hCm)**2));
  const bsa=Math.sqrt(hCm*wKg/3600);
  return {bmi,lbmJan,lbmJam,bsa,kJan:lbmJan/wKg,kJam:lbmJam/wKg,kBsa:(bsa*10)/wKg};
}
function evalDeauville(lesion,mbp,liver,newSite){
  if(newSite)return {score:5,cls:'#ef4444',lugano:'PMD',desc:'Skor 5 — Yeni FDG-avid lezyon (progresif metabolik hastalık)'};
  if(!(lesion>0))return {score:1,cls:'#4ade80',lugano:'CMR',desc:'Skor 1 — Arka plan üzerinde tutulum yok'};
  if(mbp>0&&lesion<=mbp)return {score:2,cls:'#4ade80',lugano:'CMR',desc:'Skor 2 — Tutulum ≤ mediastinal kan havuzu (tam metabolik yanıt)'};
  if(liver>0&&lesion<=liver)return {score:3,cls:'#4cc2b0',lugano:'CMR',desc:'Skor 3 — Mediasten > tutulum ≤ karaciğer (tam metabolik yanıt)'};
  if(liver>0&&lesion>liver*2.0)return {score:5,cls:'#ef4444',lugano:'PMD/PMR',desc:`Skor 5 — Karaciğerin belirgin üzerinde (${(lesion/liver).toFixed(2)}× karaciğer)`};
  return {score:4,cls:'#f59e0b',lugano:'PMR/NR',desc:`Skor 4 — Karaciğerin orta derecede üzerinde (${liver>0?(lesion/liver).toFixed(2)+'× karaciğer':''})`};
}

function sulDeauvilleWin(){
  const w=mkWin('sulDeauWin','SUL (SUVlbm) · SUVbsa & Deauville 5-Puan Skoru',780);const wb=w.querySelector('.wbody');
  /* Yüklü PET serisinden hasta bilgilerini çek */
  const pet=S.series.find(s=>s.mod==='PT')||S.cur;
  let w0=70,h0=170,sex0='M';
  if(pet&&pet.slices&&pet.slices[0]&&pet.slices[0].tags){
    const tg=pet.slices[0].tags;
    const wt=tg.find(x=>x[0]==='0010,1030'),ht=tg.find(x=>x[0]==='0010,1020'),sx=tg.find(x=>x[0]==='0010,0040');
    if(wt&&+wt[2]>0)w0=+wt[2];
    if(ht&&+ht[2]>0)h0=+ht[2]<3?(+ht[2]*100):+ht[2];
    if(sx&&/^F/i.test(String(sx[2]).trim()))sex0='F';
  }
  wb.innerHTML=`
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <label class="chk">${esc(TX('Kilo (kg)'))} <input id="sdW" type="number" step="0.5" min="10" value="${w0}" style="width:68px"></label>
      <label class="chk">${esc(TX('Boy (cm)'))} <input id="sdH" type="number" step="1" min="50" value="${Math.round(h0)}" style="width:68px"></label>
      <label class="chk">${esc(TX('Cinsiyet'))} <select id="sdSex"><option value="M" ${sex0==='M'?'selected':''}>${esc(TX('Erkek'))}</option><option value="F" ${sex0==='F'?'selected':''}>${esc(TX('Kadın'))}</option></select></label>
      <label class="chk">${esc(TX('Ölçülen SUVbw'))} <input id="sdSuv" type="number" step="0.1" min="0" value="8.5" style="width:68px"></label>
    </div>
    <div id="sdFact" style="margin-bottom:10px;font-size:12.5px"></div>
    <h4 style="margin:6px 0;color:var(--accent)">${esc(TX('Otomatik Deauville 5-Puan Skoru (Lugano / Lenfoma PET)'))}</h4>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <label class="chk">${esc(TX('Lezyon SUVmaks'))} <input id="dvLes" type="number" step="0.1" min="0" value="6.4" style="width:68px"></label>
      <label class="chk">${esc(TX('Mediasten (MBP)'))} <input id="dvMbp" type="number" step="0.1" min="0" value="2.1" style="width:68px"></label>
      <label class="chk">${esc(TX('Karaciğer (3 cm)'))} <input id="dvLiv" type="number" step="0.1" min="0" value="3.0" style="width:68px"></label>
      <label class="chk"><input id="dvNew" type="checkbox"> ${esc(TX('Yeni FDG-avid lezyon'))}</label>
    </div>
    <div id="dvOut" style="margin-bottom:10px"></div>
    <div id="sdTbl" style="font-size:12px"></div>
  `;
  const run=()=>{
    const f=calcSULFactors(+wb.querySelector('#sdW').value,+wb.querySelector('#sdH').value,wb.querySelector('#sdSex').value);
    const suv=+wb.querySelector('#sdSuv').value||0;
    if(f){
      wb.querySelector('#sdFact').innerHTML=`
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px">
          <div style="border:1px solid var(--line);border-radius:7px;padding:6px 8px"><b>SUL (Janmahasatian)</b><div style="font-size:16px;color:var(--accent)">${(suv*f.kJan).toFixed(2)}</div><div style="font-size:11px;color:var(--mute)">LBM: ${f.lbmJan.toFixed(1)} kg · BMI: ${f.bmi.toFixed(1)}</div></div>
          <div style="border:1px solid var(--line);border-radius:7px;padding:6px 8px"><b>SUL (James)</b><div style="font-size:16px">${(suv*f.kJam).toFixed(2)}</div><div style="font-size:11px;color:var(--mute)">LBM: ${f.lbmJam.toFixed(1)} kg</div></div>
          <div style="border:1px solid var(--line);border-radius:7px;padding:6px 8px"><b>SUVbsa (Mosteller)</b><div style="font-size:16px">${(suv*f.kBsa).toFixed(2)}</div><div style="font-size:11px;color:var(--mute)">BSA: ${f.bsa.toFixed(2)} m²</div></div>
        </div>`;
    }
    const dv=evalDeauville(+wb.querySelector('#dvLes').value,+wb.querySelector('#dvMbp').value,+wb.querySelector('#dvLiv').value,wb.querySelector('#dvNew').checked);
    wb.querySelector('#dvOut').innerHTML=`<div style="border:1px solid ${dv.cls};border-left:4px solid ${dv.cls};border-radius:7px;padding:8px 10px"><b style="color:${dv.cls};font-size:14px">Deauville ${dv.score} (${dv.lugano})</b><div style="font-size:12.5px;margin-top:2px">${esc(TX(dv.desc))}</div></div>`;
    /* Yüklü PET serisindeki küre ölçümlerini otomatik SUL/SUVbsa tablosuna dök */
    const sphs=(pet&&pet.spheres)||[];
    if(sphs.length&&f){
      const rows=sphs.map((sp,i)=>{
        const st=typeof petSphere==='function'?petSphere(pet,sp):null;
        const mx=st&&st.max!=null?st.max:0,pk=st&&st.peak!=null?st.peak:0;
        return `<tr><td>#${i+1}</td><td>${mx.toFixed(2)}</td><td>${(mx*f.kJan).toFixed(2)}</td><td>${pk?(pk*f.kJan).toFixed(2):'—'}</td><td>${(mx*f.kBsa).toFixed(2)}</td></tr>`;
      }).join('');
      wb.querySelector('#sdTbl').innerHTML=`<h4 style="margin:6px 0">${esc(TX('Mevcut PET Küre Ölçümleri'))}</h4><table class="gtb" style="width:100%"><tr><th>ROI</th><th>SUVbw maks</th><th>SUL (Jan.) maks</th><th>SULpeak (1 cm³)</th><th>SUVbsa maks</th></tr>${rows}</table>`;
    }else wb.querySelector('#sdTbl').innerHTML='';
  };
  wb.querySelectorAll('input,select').forEach(el=>el.oninput=el.onchange=run);
  run();
}

/* ==================== 3) GAMA KAMERA NEMA QC & PET EARL RC ==================== */
function calcNemaUniformity(img,W,H){
  /* Aktif alan (UFOV) = maks'ın %50'si üstündeki pikseller, 9-nokta NEMA yumuşatma, UFOV ve %75 doğrusal CFOV */
  let mx=0;for(let i=0;i<img.length;i++)if(img[i]>mx)mx=img[i];
  if(!(mx>0))return null;
  const thr=mx*0.5;
  let x0=W,x1=0,y0=H,y1=0,cnt=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(img[y*W+x]>=thr){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;cnt++;}}
  if(cnt<25)return null;
  const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2,ry=(y1-y0)/2;
  /* 9-nokta NEMA yumuşatma filtresi [1,2,1;2,4,2;1,2,1]/16 */
  const sm=new Float64Array(W*H);
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const i=y*W+x;
    sm[i]=(img[i-W-1]+2*img[i-W]+img[i-W+1]+2*img[i-1]+4*img[i]+2*img[i+1]+img[i+W-1]+2*img[i+W]+img[i+W+1])/16;
  }
  function stats(scale){
    /* scale=0.95 (UFOV kenar hariç) veya 0.75 (CFOV) */
    const rxS=rx*scale,ryS=ry*scale;
    const mask=new Uint8Array(W*H);
    let mn=Infinity,mxV=-Infinity,nIn=0;
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
      const dx=(x-cx)/rxS,dy=(y-cy)/ryS;
      if(dx*dx+dy*dy<=1){const v=sm[y*W+x];mask[y*W+x]=1;if(v<mn)mn=v;if(v>mxV)mxV=v;nIn++;}
    }
    if(nIn<9||!(mxV+mn>0))return {iu:0,du:0,mn:0,mx:0,n:0};
    const iu=100*(mxV-mn)/(mxV+mn);
    let du=0;
    /* 5 ardışık piksel diferansiyel uniformite (satır & sütun) */
    for(let y=1;y<H-1;y++)for(let x=1;x<W-5;x++){
      let ok=1,lmn=Infinity,lmx=-Infinity;
      for(let k=0;k<5;k++){if(!mask[y*W+x+k]){ok=0;break;}const v=sm[y*W+x+k];if(v<lmn)lmn=v;if(v>lmx)lmx=v;}
      if(ok&&lmx+lmn>0){const d=100*(lmx-lmn)/(lmx+lmn);if(d>du)du=d;}
    }
    for(let x=1;x<W-1;x++)for(let y=1;y<H-5;y++){
      let ok=1,lmn=Infinity,lmx=-Infinity;
      for(let k=0;k<5;k++){if(!mask[(y+k)*W+x]){ok=0;break;}const v=sm[(y+k)*W+x];if(v<lmn)lmn=v;if(v>lmx)lmx=v;}
      if(ok&&lmx+lmn>0){const d=100*(lmx-lmn)/(lmx+lmn);if(d>du)du=d;}
    }
    return {iu,du,mn,mx:mxV,n:nIn};
  }
  return {ufov:stats(0.95),cfov:stats(0.75),cx,cy,rx,ry,sm};
}

function calcProfileFWHM(arr,pxMm){
  let mx=-Infinity,mi=0,mn=Infinity;
  for(let i=0;i<arr.length;i++){if(arr[i]>mx){mx=arr[i];mi=i;}if(arr[i]<mn)mn=arr[i];}
  if(!(mx>mn))return null;
  function widthAt(frac){
    const thr=mn+(mx-mn)*frac;
    let l=mi,r=mi;
    while(l>0&&arr[l]>=thr)l--;
    while(r<arr.length-1&&arr[r]>=thr)r++;
    const xl=l<mi&&arr[l+1]!==arr[l]?l+(thr-arr[l])/(arr[l+1]-arr[l]):l;
    const xr=r>mi&&arr[r-1]!==arr[r]?(r-1)+(arr[r-1]-thr)/(arr[r-1]-arr[r]):r;
    return (xr-xl)*pxMm;
  }
  return {fwhm:widthAt(0.5),fwtm:widthAt(0.1),peakIdx:mi,peak:mx};
}

/* EANM EARL 1 (2015) & EARL 2 (2019) RC_max kabul aralıkları (10, 13, 17, 22, 28, 37 mm) */
const EARL_BANDS={
  d:[10,13,17,22,28,37],
  e1_lo:[0.34,0.46,0.63,0.76,0.82,0.88],e1_hi:[0.57,0.70,0.86,0.97,1.02,1.08],
  e2_lo:[0.52,0.70,0.85,0.92,0.95,0.97],e2_hi:[0.88,1.08,1.16,1.18,1.18,1.18]
};

function nmCameraQcWin(){
  const w=mkWin('nmQcWin','Gama Kamera NEMA QC & PET EARL 1/2',840);const wb=w.querySelector('.wbody');
  wb.innerHTML=`
    <div class="row" style="gap:6px;margin-bottom:8px">
      <button class="btn pri" data-t="uni" type="button">${esc(TX('NEMA Uniformite (UFOV/CFOV)'))}</button>
      <button class="btn" data-t="cor" type="button">${esc(TX('COR & FWHM/FWTM'))}</button>
      <button class="btn" data-t="earl" type="button">${esc(TX('PET EARL 1 / 2 (RC)'))}</button>
    </div>
    <div id="nmQcBody"></div>
  `;
  const bd=wb.querySelector('#nmQcBody'),tabs=[...wb.querySelectorAll('[data-t]')];
  function showTab(t){
    tabs.forEach(b=>b.classList.toggle('pri',b.dataset.t===t));
    if(t==='uni')renderUni();else if(t==='cor')renderCor();else renderEarl();
  }
  tabs.forEach(b=>b.onclick=()=>showTab(b.dataset.t));

  function renderUni(){
    bd.innerHTML=`
      <p class="hint" style="margin:0 0 6px">${esc(TX('Açık serinin mevcut aksiyel kesitinde (veya sentetik NEMA flood fantomunda) 9-nokta yumuşatmalı UFOV ve %75 CFOV İntegral / Diferansiyel Uniformite hesaplar.'))}</p>
      <div class="row" style="gap:8px;margin-bottom:8px">
        <button class="btn pri" id="uRunCur" type="button">${esc(TX('Mevcut Kesiti Ölç'))}</button>
        <button class="btn" id="uRunSim" type="button">${esc(TX('Sentetik NEMA Flood (Test)'))}</button>
      </div>
      <div id="uOut" style="font-size:12.5px;margin-bottom:8px"></div>
      <canvas id="uCan" width="320" height="320" style="position:static;width:280px;height:280px;background:#050708;border:1px solid var(--line);border-radius:8px"></canvas>
    `;
    const evalImg=(arr,W,H,lbl)=>{
      const r=calcNemaUniformity(arr,W,H);
      const out=bd.querySelector('#uOut'),can=bd.querySelector('#uCan');
      if(!r){out.innerHTML=`<span style="color:#f59e0b">${esc(TX('Aktif flood alanı bulunamadı.'))}</span>`;return;}
      const passU=r.ufov.iu<=5&&r.ufov.du<=3.5,passC=r.cfov.iu<=4&&r.cfov.du<=3;
      out.innerHTML=`<b>${esc(lbl)}</b> (${W}×${H})<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">
        <div style="border:1px solid var(--line);border-radius:7px;padding:6px 8px"><b>UFOV</b> <span style="color:${passU?'#4ade80':'#f59e0b'}">${passU?'PASS':'CHECK'}</span><div>İntegral: <b>${r.ufov.iu.toFixed(2)}%</b> · Diferansiyel: <b>${r.ufov.du.toFixed(2)}%</b></div></div>
        <div style="border:1px solid var(--line);border-radius:7px;padding:6px 8px"><b>CFOV (%75)</b> <span style="color:${passC?'#4ade80':'#f59e0b'}">${passC?'PASS':'CHECK'}</span><div>İntegral: <b>${r.cfov.iu.toFixed(2)}%</b> · Diferansiyel: <b>${r.cfov.du.toFixed(2)}%</b></div></div>
      </div>`;
      const g=can.getContext('2d');can.width=W;can.height=H;
      const id=g.createImageData(W,H);
      const lo=r.ufov.mn,span=Math.max(1e-6,r.ufov.mx-lo);
      for(let i=0;i<W*H;i++){
        const v=Math.max(0,Math.min(1,(r.sm[i]-lo)/span))*255|0;
        id.data[i*4]=v;id.data[i*4+1]=v;id.data[i*4+2]=v;id.data[i*4+3]=255;
      }
      g.putImageData(id,0,0);
      g.strokeStyle='#4cc2b0';g.lineWidth=1.5;g.beginPath();g.ellipse(r.cx,r.cy,r.rx*0.95,r.ry*0.95,0,0,Math.PI*2);g.stroke();
      g.strokeStyle='#f59e0b';g.setLineDash([4,3]);g.beginPath();g.ellipse(r.cx,r.cy,r.rx*0.75,r.ry*0.75,0,0,Math.PI*2);g.stroke();g.setLineDash([]);
    };
    bd.querySelector('#uRunCur').onclick=()=>{
      const s=S.cur;if(!s||!s.vol){setStatus(TX('Açık seri yok.'),true);return;}
      const V=s.vol,k=Math.max(0,Math.min(V.nz-1,Math.round(S.pos[2])));
      const off=k*V.nx*V.ny,arr=new Float64Array(V.nx*V.ny);
      for(let i=0;i<arr.length;i++)arr[i]=V.data[off+i];
      evalImg(arr,V.nx,V.ny,s.desc||s.mod);
    };
    bd.querySelector('#uRunSim').onclick=()=>{
      const W=128,H=128,arr=new Float64Array(W*H);
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const dx=(x-64)/54,dy=(y-64)/54;
        if(dx*dx+dy*dy<=1)arr[y*W+x]=10000+180*Math.sin(x/14)*Math.cos(y/16);
      }
      evalImg(arr,W,H,'Sentetik NEMA Flood (±%1,8)');
    };
    bd.querySelector('#uRunSim').click();
  }

  function renderCor(){
    bd.innerHTML=`
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <label class="chk">${esc(TX('Piksel boyutu (mm)'))} <input id="corPx" type="number" step="0.1" min="0.1" value="4.42" style="width:68px"></label>
        <button class="btn pri" id="corCur" type="button">${esc(TX('Açık Seriden FWHM/COR'))}</button>
        <button class="btn" id="corSim" type="button">${esc(TX('Sentetik Nokta Kaynak (Test)'))}</button>
      </div>
      <div id="corOut" style="font-size:12.5px;margin-bottom:8px"></div>
      <canvas id="corCan" width="760" height="210" style="position:static;width:100%;height:210px;background:#050708;border:1px solid var(--line);border-radius:8px"></canvas>
    `;
    const draw=(prof,pxMm,corMm,lbl)=>{
      const r=calcProfileFWHM(prof,pxMm);
      const out=bd.querySelector('#corOut'),can=bd.querySelector('#corCan');
      if(!r){out.innerHTML=`<span style="color:#f59e0b">${esc(TX('Profil hesaplanamadı.'))}</span>`;return;}
      out.innerHTML=`<b>${esc(lbl)}</b> · FWHM: <b style="color:var(--accent)">${r.fwhm.toFixed(2)} mm</b> · FWTM: <b>${r.fwtm.toFixed(2)} mm</b> (FWTM/FWHM = ${(r.fwtm/Math.max(1e-6,r.fwhm)).toFixed(2)})${corMm!=null?` · COR sapması: <b style="color:${Math.abs(corMm)<=2?'#4ade80':'#ef4444'}">${corMm.toFixed(2)} mm</b>`:''}`;
      const g=can.getContext('2d'),W=can.width,H=can.height;
      g.fillStyle='#050708';g.fillRect(0,0,W,H);
      const padL=46,padR=16,padT=16,padB=26,pw=W-padL-padR,ph=H-padT-padB;
      const mx=Math.max(...prof,1e-6);
      g.strokeStyle='#4cc2b0';g.lineWidth=2;g.beginPath();
      prof.forEach((v,i)=>{const x=padL+pw*i/(prof.length-1),y=padT+ph*(1-v/mx);if(i===0)g.moveTo(x,y);else g.lineTo(x,y);});
      g.stroke();
      g.strokeStyle='#f59e0b';g.setLineDash([4,4]);const y50=padT+ph*0.5;g.beginPath();g.moveTo(padL,y50);g.lineTo(W-padR,y50);g.stroke();g.setLineDash([]);
      g.fillStyle='#f59e0b';g.font='11px monospace';g.fillText('50% (FWHM)',padL+6,y50-4);
    };
    bd.querySelector('#corCur').onclick=()=>{
      const s=S.cur;if(!s||!s.vol){setStatus(TX('Açık seri yok.'),true);return;}
      const V=s.vol,px=V.sx||+bd.querySelector('#corPx').value||4.42;
      bd.querySelector('#corPx').value=px.toFixed(2);
      const k=Math.max(0,Math.min(V.nz-1,Math.round(S.pos[2]))),off=k*V.nx*V.ny;
      /* En parlak pikseli bul, yatay profilini al */
      let mx=-Infinity,by=0;
      for(let y=0;y<V.ny;y++)for(let x=0;x<V.nx;x++){const v=V.data[off+y*V.nx+x];if(v>mx){mx=v;by=y;}}
      const prof=[];for(let x=0;x<V.nx;x++)prof.push(V.data[off+by*V.nx+x]);
      /* Çok kesitliyse sinogram COR tahmini: kesit başına centroid ortalamasının merkezden farkı */
      let corMm=null;
      if(V.nz>=16){
        let sx=0,n=0;
        for(let z=0;z<V.nz;z++){
          const o=z*V.nx*V.ny;let wsum=0,xsum=0;
          for(let y=0;y<V.ny;y++)for(let x=0;x<V.nx;x++){const v=Math.max(0,V.data[o+y*V.nx+x]);wsum+=v;xsum+=v*x;}
          if(wsum>0){sx+=xsum/wsum;n++;}
        }
        if(n>0)corMm=((sx/n)-(V.nx-1)/2)*px;
      }
      draw(prof,px,corMm,s.desc||s.mod);
    };
    bd.querySelector('#corSim').onclick=()=>{
      const px=+bd.querySelector('#corPx').value||4.42,sig=10/(2.3548*px);
      const prof=[];for(let i=0;i<64;i++)prof.push(1000*Math.exp(-0.5*((i-32)/sig)**2));
      draw(prof,px,0.65,'Sentetik Nokta Kaynak (10,0 mm FWHM)');
    };
    bd.querySelector('#corSim').click();
  }

  function renderEarl(){
    bd.innerHTML=`
      <p class="hint" style="margin:0 0 6px">${esc(TX('NEMA IEC fantomundaki 6 kürenin (10–37 mm) ölçülen maksimum aktivite/SUV değerlerini ve gerçek küre aktivitesini girin; EANM EARL 1 ve EARL 2 kabul bantları üzerinde değerlendirilir.'))}</p>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <label class="chk">${esc(TX('Gerçek Küre Değeri (SUV veya kBq/mL)'))} <input id="erTrue" type="number" step="0.1" min="0.1" value="10" style="width:74px"></label>
        <label class="chk">${esc(TX('Standart'))} <select id="erStd"><option value="e2">EARL 2 (2019 · Modern PSF/TOF)</option><option value="e1">EARL 1 (2015 · Standart)</option></select></label>
      </div>
      <div id="erIn" style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:8px"></div>
      <div id="erOut" style="font-size:12.5px;margin-bottom:8px"></div>
      <canvas id="erCan" width="760" height="230" style="position:static;width:100%;height:230px;background:#050708;border:1px solid var(--line);border-radius:8px"></canvas>
    `;
    const defM=[6.8,8.9,10.2,10.5,10.6,10.7];
    bd.querySelector('#erIn').innerHTML=EARL_BANDS.d.map((d,i)=>`<label style="font-size:11px;display:flex;flex-direction:column;gap:2px">${d} mm<input class="erV" type="number" step="0.1" min="0" value="${defM[i]}" style="width:100%"></label>`).join('');
    const run=()=>{
      const tr=Math.max(0.001,+bd.querySelector('#erTrue').value||10),std=bd.querySelector('#erStd').value;
      const lo=EARL_BANDS[std+'_lo'],hi=EARL_BANDS[std+'_hi'];
      const vals=[...bd.querySelectorAll('.erV')].map(el=>(+el.value||0)/tr);
      let pass=0;
      const badges=vals.map((rc,i)=>{
        const ok=rc>=lo[i]&&rc<=hi[i];if(ok)pass++;
        return `<span style="padding:2px 6px;border-radius:5px;border:1px solid ${ok?'#4ade80':'#ef4444'};color:${ok?'#4ade80':'#ef4444'}">${EARL_BANDS.d[i]}mm: ${rc.toFixed(2)}</span>`;
      }).join(' ');
      bd.querySelector('#erOut').innerHTML=`<b>${std==='e2'?'EARL 2':'EARL 1'}</b>: <b style="color:${pass===6?'#4ade80':'#f59e0b'}">${pass}/6 PASS</b> · ${badges}`;
      const can=bd.querySelector('#erCan'),g=can.getContext('2d'),W=can.width,H=can.height;
      g.fillStyle='#050708';g.fillRect(0,0,W,H);
      const padL=48,padR=20,padT=18,padB=30,pw=W-padL-padR,ph=H-padT-padB;
      const X=d=>padL+((d-8)/32)*pw,Y=r=>padT+ph*(1-r/1.35);
      /* Kabul bandı dolgusu */
      g.fillStyle='rgba(76,194,176,0.18)';g.beginPath();
      EARL_BANDS.d.forEach((d,i)=>{if(i===0)g.moveTo(X(d),Y(hi[i]));else g.lineTo(X(d),Y(hi[i]));});
      for(let i=5;i>=0;i--)g.lineTo(X(EARL_BANDS.d[i]),Y(lo[i]));
      g.closePath();g.fill();
      g.strokeStyle='#4cc2b0';g.lineWidth=1.5;g.setLineDash([4,4]);
      [hi,lo].forEach(b=>{g.beginPath();EARL_BANDS.d.forEach((d,i)=>{if(i===0)g.moveTo(X(d),Y(b[i]));else g.lineTo(X(d),Y(b[i]));});g.stroke();});
      g.setLineDash([]);
      /* Ölçülen eğri */
      g.strokeStyle='#f59e0b';g.lineWidth=2.2;g.beginPath();
      vals.forEach((rc,i)=>{const x=X(EARL_BANDS.d[i]),y=Y(rc);if(i===0)g.moveTo(x,y);else g.lineTo(x,y);});
      g.stroke();
      vals.forEach((rc,i)=>{const ok=rc>=lo[i]&&rc<=hi[i];g.fillStyle=ok?'#4ade80':'#ef4444';g.beginPath();g.arc(X(EARL_BANDS.d[i]),Y(rc),4.5,0,Math.PI*2);g.fill();});
      g.fillStyle='#8c9aa8';g.font='11px monospace';
      [0,0.4,0.8,1.0,1.2].forEach(r=>g.fillText(r.toFixed(1),8,Y(r)+4));
      EARL_BANDS.d.forEach(d=>g.fillText(d+'mm',X(d)-12,H-10));
    };
    bd.querySelectorAll('input,select').forEach(el=>el.oninput=el.onchange=run);
    run();
  }
  showTab('uni');
}

/* ==================== 4) PLANAR DİNAMİK NM (RENOGRAM & MİDE BOŞALMA) ==================== */
function calcRenogram(tMin,lRaw,rRaw,bgRaw){
  /* Arka plan çıkarılmış sol/sağ eğriler, 1–2 dk (veya ilk %15) split fonksiyonu, Tmax, T1/2 */
  const n=Math.min(tMin.length,lRaw.length,rRaw.length);if(n<4)return null;
  const L=[],R=[];
  for(let i=0;i<n;i++){const b=bgRaw?bgRaw[i]:0;L.push(Math.max(0,lRaw[i]-b));R.push(Math.max(0,rRaw[i]-b));}
  function met(arr){
    let mx=-1,mi=0;for(let i=0;i<n;i++)if(arr[i]>mx){mx=arr[i];mi=i;}
    const tmax=tMin[mi];
    let tHalf=null;
    for(let i=mi+1;i<n;i++){
      if(arr[i]<=mx*0.5){
        const f=(arr[i-1]-mx*0.5)/Math.max(1e-9,arr[i-1]-arr[i]);
        tHalf=(tMin[i-1]+f*(tMin[i]-tMin[i-1]))-tmax;break;
      }
    }
    const res20=mx>0?(arr[n-1]/mx)*100:0;
    return {mx,tmax,tHalf,res20};
  }
  /* 1–2. dk (veya 1–3. dk) aralığı split fonksiyonu */
  let sL=0,sR=0;
  for(let i=0;i<n;i++){if(tMin[i]>=1&&tMin[i]<=3){sL+=L[i];sR+=R[i];}}
  if(sL+sR<=0){for(let i=0;i<Math.max(2,Math.floor(n/4));i++){sL+=L[i];sR+=R[i];}}
  const tot=Math.max(1e-9,sL+sR);
  return {L,R,splitL:100*sL/tot,splitR:100*sR/tot,mL:met(L),mR:met(R)};
}

function planarNmWin(){
  const w=mkWin('planarNmWin','Planar Dinamik NM · Renogram & Mide Boşalma',820);const wb=w.querySelector('.wbody');
  wb.innerHTML=`
    <div class="row" style="gap:6px;margin-bottom:8px">
      <button class="btn pri" data-m="reno" type="button">${esc(TX('Böbrek Renogramı (MAG3/DTPA)'))}</button>
      <button class="btn" data-m="gast" type="button">${esc(TX('Mide Boşalma & Geometrik Ort.'))}</button>
    </div>
    <div id="pnmBody"></div>
  `;
  const bd=wb.querySelector('#pnmBody'),tabs=[...wb.querySelectorAll('[data-m]')];
  function show(m){tabs.forEach(b=>b.classList.toggle('pri',b.dataset.m===m));if(m==='reno')renderReno();else renderGast();}
  tabs.forEach(b=>b.onclick=()=>show(b.dataset.m));

  function renderReno(){
    bd.innerHTML=`
      <p class="hint" style="margin:0 0 6px">${esc(TX('Çok kareli NM serisinden (sol/sağ böbrek elips ROI veya varsayılan kadranlarla) ya da örnek renogramdan Split Fonksiyon (%L/%R), Tmax ve T1/2 hesaplar.'))}</p>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <label class="chk">${esc(TX('Kare süresi (sn)'))} <input id="rnDt" type="number" step="1" min="1" value="20" style="width:62px"></label>
        <button class="btn pri" id="rnCur" type="button">${esc(TX('Açık NM Serisini Analiz Et'))}</button>
        <button class="btn" id="rnDemo" type="button">${esc(TX('Örnek MAG3 Renogram'))}</button>
      </div>
      <div id="rnOut" style="font-size:12.5px;margin-bottom:8px"></div>
      <canvas id="rnCan" width="760" height="230" style="position:static;width:100%;height:230px;background:#050708;border:1px solid var(--line);border-radius:8px"></canvas>
    `;
    const draw=(tMin,lRaw,rRaw,bgRaw,lbl)=>{
      const r=calcRenogram(tMin,lRaw,rRaw,bgRaw);
      const out=bd.querySelector('#rnOut'),can=bd.querySelector('#rnCan');
      if(!r){out.innerHTML=`<span style="color:#f59e0b">${esc(TX('En az 4 kare gerekli.'))}</span>`;return;}
      out.innerHTML=`<b>${esc(lbl)}</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">
        <div style="border:1px solid #4cc2b0;border-radius:7px;padding:6px 8px"><b style="color:#4cc2b0">${esc(TX('Sol Böbrek'))}</b> · Split: <b>${r.splitL.toFixed(1)}%</b><div>Tmax: <b>${r.mL.tmax.toFixed(1)} dk</b> · T1/2: <b>${r.mL.tHalf!=null?r.mL.tHalf.toFixed(1)+' dk':'>'+tMin[tMin.length-1].toFixed(0)+' dk'}</b> · Son: ${r.mL.res20.toFixed(0)}%</div></div>
        <div style="border:1px solid #f59e0b;border-radius:7px;padding:6px 8px"><b style="color:#f59e0b">${esc(TX('Sağ Böbrek'))}</b> · Split: <b>${r.splitR.toFixed(1)}%</b><div>Tmax: <b>${r.mR.tmax.toFixed(1)} dk</b> · T1/2: <b>${r.mR.tHalf!=null?r.mR.tHalf.toFixed(1)+' dk':'>'+tMin[tMin.length-1].toFixed(0)+' dk'}</b> · Son: ${r.mR.res20.toFixed(0)}%</div></div>
      </div>`;
      const g=can.getContext('2d'),W=can.width,H=can.height;
      g.fillStyle='#050708';g.fillRect(0,0,W,H);
      const padL=48,padR=16,padT=16,padB=28,pw=W-padL-padR,ph=H-padT-padB;
      const tMax=Math.max(...tMin,1),yMax=Math.max(...r.L,...r.R,1)*1.12;
      const X=t=>padL+(t/tMax)*pw,Y=v=>padT+ph*(1-v/yMax);
      [[r.L,'#4cc2b0'],[r.R,'#f59e0b']].forEach(([arr,col])=>{
        g.strokeStyle=col;g.lineWidth=2.2;g.beginPath();
        arr.forEach((v,i)=>{if(i===0)g.moveTo(X(tMin[i]),Y(v));else g.lineTo(X(tMin[i]),Y(v));});
        g.stroke();
      });
      g.fillStyle='#8c9aa8';g.font='11px monospace';
      for(let i=0;i<=4;i++)g.fillText((tMax*i/4).toFixed(0)+' dk',X(tMax*i/4)-12,H-8);
      g.fillStyle='#4cc2b0';g.fillText('— Sol   ',padL+8,padT+12);
      g.fillStyle='#f59e0b';g.fillText('— Sağ',padL+64,padT+12);
    };
    bd.querySelector('#rnCur').onclick=()=>{
      const s=S.cur;if(!s||!s.vol||s.vol.nz<4){setStatus(TX('En az 4 kareli bir NM serisi açın.'),true);return;}
      const V=s.vol,dt=(+bd.querySelector('#rnDt').value||20)/60;
      const tMin=[],lRaw=[],rRaw=[],bgRaw=[];
      for(let z=0;z<V.nz;z++){
        tMin.push((z+0.5)*dt);
        const off=z*V.nx*V.ny;
        let sl=0,sr=0,sb=0,nl=0,nr=0,nb=0;
        const x1=Math.floor(V.nx*0.22),x2=Math.floor(V.nx*0.44),x3=Math.floor(V.nx*0.56),x4=Math.floor(V.nx*0.78);
        const y1=Math.floor(V.ny*0.30),y2=Math.floor(V.ny*0.65),yb1=Math.floor(V.ny*0.72),yb2=Math.floor(V.ny*0.82);
        for(let y=y1;y<y2;y++){
          for(let x=x1;x<x2;x++){sl+=V.data[off+y*V.nx+x];nl++;}
          for(let x=x3;x<x4;x++){sr+=V.data[off+y*V.nx+x];nr++;}
        }
        for(let y=yb1;y<yb2;y++)for(let x=x1;x<x4;x++){sb+=V.data[off+y*V.nx+x];nb++;}
        const bgAvg=nb?sb/nb:0;
        lRaw.push(sl);rRaw.push(sr);bgRaw.push(bgAvg*nl);
      }
      draw(tMin,lRaw,rRaw,bgRaw,s.desc||s.mod);
    };
    bd.querySelector('#rnDemo').onclick=()=>{
      const tMin=[],lRaw=[],rRaw=[],bgRaw=[];
      for(let i=0;i<60;i++){
        const t=(i+0.5)/3;tMin.push(t);
        const bg=120*Math.exp(-t/25);
        /* Sol normal (Tmax ~3.5 dk, T1/2 ~8 dk), Sağ gecikmeli drenaj */
        const l=1200*(1-Math.exp(-t/1.2))*Math.exp(-t/9.5)+bg;
        const r=980*(1-Math.exp(-t/1.6))*Math.exp(-t/22)+bg;
        lRaw.push(l);rRaw.push(r);bgRaw.push(bg);
      }
      draw(tMin,lRaw,rRaw,bgRaw,'Örnek MAG3 Renogram (Sol normal · Sağ gecikmeli)');
    };
    bd.querySelector('#rnDemo').click();
  }

  function renderGast(){
    bd.innerHTML=`
      <p class="hint" style="margin:0 0 6px">${esc(TX('Katı mide boşalma (Tc-99m) 0–4 saat Anterior ve Posterior sayımlarından bozunma düzeltmeli Geometrik Ortalama (√(Ant×Post)), % Retansiyon ve Tougas normallerini hesaplar.'))}</p>
      <div id="gaPts" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:8px"></div>
      <div id="gaOut" style="font-size:12.5px"></div>
    `;
    const hrs=[0,1,2,3,4],defA=[10000,7200,4100,1900,620],defP=[8100,6100,3600,1700,560];
    bd.querySelector('#gaPts').innerHTML=hrs.map((h,i)=>`<div style="border:1px solid var(--line);border-radius:6px;padding:5px"><b style="font-size:11px">${h} ${esc(TX('saat'))}</b><input class="gaA" type="number" value="${defA[i]}" placeholder="Ant" style="width:100%;margin-top:3px"><input class="gaP" type="number" value="${defP[i]}" placeholder="Post" style="width:100%;margin-top:3px"></div>`).join('');
    const run=()=>{
      const A=[...bd.querySelectorAll('.gaA')].map(e=>+e.value||0),P=[...bd.querySelectorAll('.gaP')].map(e=>+e.value||0);
      const gm=hrs.map((h,i)=>Math.sqrt(Math.max(0,A[i]*P[i]))*Math.exp(Math.LN2*h/6.006));
      const g0=Math.max(1e-6,gm[0]),ret=gm.map(v=>100*v/g0);
      const lim=[100,90,60,30,10];
      const rows=hrs.map((h,i)=>{
        const ok=h===0||ret[i]<=lim[i];
        return `<tr><td>${h} h</td><td>${gm[i].toFixed(0)}</td><td><b style="color:${ok?'#4ade80':'#ef4444'}">${ret[i].toFixed(1)}%</b></td><td>${h===0?'—':'≤ '+lim[i]+'%'}</td></tr>`;
      }).join('');
      const st=ret[4]>10?`<b style="color:#ef4444">${esc(TX('Gecikmiş mide boşalma'))} (4s > %10)</b>`:`<b style="color:#4ade80">${esc(TX('Normal mide boşalma'))} (4s ≤ %10)</b>`;
      bd.querySelector('#gaOut').innerHTML=`<div style="margin-bottom:6px">${st}</div><table class="gtb" style="width:100%"><tr><th>${esc(TX('Zaman'))}</th><th>GM (Tc-99m düz.)</th><th>${esc(TX('Retansiyon'))}</th><th>Tougas Normal</th></tr>${rows}</table>`;
    };
    bd.querySelectorAll('input').forEach(e=>e.oninput=run);
    run();
  }
  show('reno');
}

/* ==================== 5) KLİNİK NT HESAPLAYICILARI (XCALC) ==================== */
if(typeof XCALC!=='undefined'){
  /* EANM Pediatrik Doz Kartı (2016/2024): A = Base * Mult(weight), minA */
  const EANM_W=[3,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48,50,52,54,56,58,60,62,64,66,68];
  const EANM_M={
    A:[1,1.14,1.43,1.71,2.00,2.29,2.57,2.86,3.14,3.43,3.71,4.00,4.29,4.57,4.86,5.14,5.43,5.71,6.00,6.29,6.57,6.86,7.14,7.43,7.71,8.00,8.29,8.57,8.86,9.14,9.43,9.71,10.0,10.29],
    B:[1,1.14,1.71,2.14,2.71,3.14,3.57,4.00,4.43,4.86,5.29,5.71,6.14,6.43,6.86,7.29,7.72,8.00,8.43,8.86,9.14,9.57,10.0,10.29,10.71,11.29,11.57,12.0,12.43,12.71,13.14,13.57,14.0,14.29],
    C:[1,1.14,1.71,2.14,2.71,3.14,3.57,4.00,4.43,4.86,5.29,5.71,6.14,6.43,6.86,7.29,7.72,8.00,8.43,8.86,9.14,9.57,10.0,10.29,10.71,11.29,11.57,12.0,12.43,12.71,13.14,13.57,14.0,14.29]
  };
  const EANM_TRACERS={
    fdg_t:{n:'F-18 FDG (Gövde 3B)',cls:'B',base:25.9,min:26},
    fdg_b:{n:'F-18 FDG (Beyin 3B)',cls:'B',base:14.0,min:14},
    mdp:{n:'Tc-99m MDP/HDP (Kemik)',cls:'B',base:35.0,min:40},
    mag3:{n:'Tc-99m MAG3 (Renogram)',cls:'A',base:11.9,min:15},
    dmsa:{n:'Tc-99m DMSA (Böbrek)',cls:'A',base:6.8,min:18.5},
    tc_th:{n:'Tc-99m Perteknetat (Tiroid)',cls:'B',base:5.6,min:10},
    mibg:{n:'I-123 MIBG',cls:'B',base:28.0,min:37}
  };
  XCALC.eanmped={
    label:'EANM Pediatrik Doz Kartı',
    form:(L,S2)=>`<div class="cf">${L('Hasta kilosu (kg)','epW')}${S2('Radyofarmasötik','epTr',Object.keys(EANM_TRACERS).map(k=>[k,EANM_TRACERS[k].n]))}</div>`,
    run:v=>{
      const kg=v('epW'),tr=EANM_TRACERS[v('epTr')]||EANM_TRACERS.fdg_t;
      if(!(kg>=3&&kg<=100))return [TX('3–100 kg arası değer girin.')];
      let idx=0;for(let i=0;i<EANM_W.length;i++)if(kg>=EANM_W[i])idx=i;
      const mult=EANM_M[tr.cls][idx];
      const raw=tr.base*mult,mbq=Math.max(tr.min,raw);
      return [
        `${tr.n} (${kg} kg · Sınıf ${tr.cls}, çarpan ${mult.toFixed(2)})`,
        `${TX('Önerilen aktivite')}: ${mbq.toFixed(1)} MBq (${(mbq/37).toFixed(2)} mCi)${raw<tr.min?' · '+TX('Minimum eşik uygulandı'):''}`,
        `${TX('Referans')}: EANM Paediatric Dosage Card (min ${tr.min} MBq)`
      ];
    }
  };
  XCALC.nmrel={
    label:'I-131 / Lu-177 Hasta Taburcu Süresi',
    form:(L,S2)=>`<div class="cf">${S2('İzotop','nrIso',[['131','I-131 (T1/2 fiz: 192,5 h)'],['177','Lu-177 (T1/2 fiz: 159,5 h)']])}${L('1 m doz hızı (µSv/h)','nrR0')}${L('Taburcu sınırı (µSv/h)','nrLim')}${L('Efektif yarı ömür Teff (saat)','nrTeff')}</div>`,
    run:v=>{
      const r0=v('nrR0'),lim=v('nrLim')||30,teff=v('nrTeff')||(v('nrIso')==='177'?48:24);
      if(!(r0>0&&lim>0&&teff>0))return [TX('Pozitif değerler girin.')];
      if(r0<=lim)return [`${TX('Hasta şu an taburcu sınırının altında')}: ${r0.toFixed(1)} ≤ ${lim} µSv/h`];
      const hrs=teff*Math.log(r0/lim)/Math.LN2;
      return [
        `${TX('Taburcu için gereken süre')}: ${hrs.toFixed(1)} saat (${(hrs/24).toFixed(2)} gün)`,
        `24s: ${(r0*Math.pow(0.5,24/teff)).toFixed(1)} µSv/h · 48s: ${(r0*Math.pow(0.5,48/teff)).toFixed(1)} µSv/h · 72s: ${(r0*Math.pow(0.5,72/teff)).toFixed(1)} µSv/h`,
        TX('Not: Gerçek ölçümle teyit edilmelidir; ulusal düzenleyici (NDK/TAEK) sınırını kontrol edin.')
      ];
    }
  };
  XCALC.pvc={
    label:'Parsiyel Hacim Düzeltmesi (PVC)',
    form:(L)=>`<div class="cf">${L('Lezyon çapı (mm)','pvD')}${L('Sistem FWHM (mm)','pvF')}${L('Ölçülen SUV','pvM')}${L('Arka plan SUV','pvB')}</div>`,
    run:v=>{
      const D=v('pvD'),F=v('pvF')||6,M=v('pvM'),B=v('pvB')||0;
      if(!(D>0&&F>0&&M>0))return [TX('Pozitif çap, FWHM ve SUV girin.')];
      /* 3B Gauss çekirdeğiyle R yarıçaplı kürenin merkezindeki analitik RC: erf(u) - 2*u/sqrt(pi)*exp(-u^2), u = R/(sqrt(2)*sigma) */
      const sig=F/2.35482,u=(D/2)/(Math.SQRT2*sig);
      const erf=x=>{const a1=0.254829592,a2=-0.284496736,a3=1.421413741,a4=-1.453152027,a5=1.061405429,p=0.3275911;const t=1/(1+p*Math.abs(x));const y=1-(((((a5*t+a4)*t)+a3)*t+a2)*t+a1)*t*Math.exp(-x*x);return x<0?-y:y;};
      const rc=Math.max(0.05,Math.min(1,erf(u)-(2*u/Math.sqrt(Math.PI))*Math.exp(-u*u)));
      const corr=B+(M-B)/rc;
      return [
        `${TX('Tahmini Recovery Coefficient (RC)')}: ${rc.toFixed(3)} (${(rc*100).toFixed(1)}%)`,
        `${TX('PVC düzeltilmiş SUV')}: ${corr.toFixed(2)} (${TX('ölçülen')} ${M.toFixed(2)}, ${TX('arka plan')} ${B.toFixed(2)})`,
        TX('Not: Küresel homojen lezyon ve izotropik Gauss PSF yaklaşımı.')
      ];
    }
  };
}

/* V.11.4 İngilizce/uluslararası anahtar eşlemeleri (EXACT.en geri düşüşü) */
(function(){
  if(typeof EXACT==='undefined'||!EXACT.en)return;
  const M={
    'Teranostik MIRD dozimetri (Lu-177 / I-131)':'Theranostic MIRD dosimetry (Lu-177 / I-131)',
    'Teranostik MIRD Dozimetri (Lu-177 · I-131 · Y-90)':'Theranostic MIRD Dosimetry (Lu-177 · I-131 · Y-90)',
    'SUL (SUVlbm) & Deauville 1–5 skoru':'SUL (SUVlbm) & Deauville 1–5 score',
    'SUL (SUVlbm) · SUVbsa & Deauville 5-Puan Skoru':'SUL (SUVlbm) · SUVbsa & Deauville 5-Point Score',
    'Gama Kamera NEMA QC & PET EARL 1/2':'Gamma Camera NEMA QC & PET EARL 1/2',
    'Planar Dinamik NM (Renogram & Mide Boşalma)':'Planar Dynamic NM (Renogram & Gastric Emptying)',
    'Planar Dinamik NM · Renogram & Mide Boşalma':'Planar Dynamic NM · Renogram & Gastric Emptying',
    'EANM Pediatrik Doz Kartı':'EANM Paediatric Dosage Card',
    'I-131 / Lu-177 Hasta Taburcu Süresi':'I-131 / Lu-177 Patient Release Time',
    'Parsiyel Hacim Düzeltmesi (PVC)':'Partial Volume Correction (PVC)',
    'Organ / Hedef':'Organ / Target',
    'Kütle (g)':'Mass (g)',
    'Verilen Aktivite (GBq)':'Administered Activity (GBq)',
    'S-değeri (mGy/MBq·h)':'S-value (mGy/MBq·h)',
    'Doz Hesapla':'Calculate Dose',
    'Örnek Lu-177 Böbrek':'Sample Lu-177 Kidney',
    'Absorbe Doz (Trapez)':'Absorbed Dose (Trapezoid)',
    'Kümülatif Aktivite (Ã)':'Cumulated Activity (Ã)',
    'Efektif Yarı Ömür':'Effective Half-Life',
    'Kritik sınır aşımı':'Critical limit exceeded',
    'Kilo (kg)':'Weight (kg)',
    'Boy (cm)':'Height (cm)',
    'Cinsiyet':'Sex',
    'Erkek':'Male',
    'Kadın':'Female',
    'Ölçülen SUVbw':'Measured SUVbw',
    'Otomatik Deauville 5-Puan Skoru (Lugano / Lenfoma PET)':'Automated Deauville 5-Point Score (Lugano / Lymphoma PET)',
    'Lezyon SUVmaks':'Lesion SUVmax',
    'Mediasten (MBP)':'Mediastinum (MBP)',
    'Karaciğer (3 cm)':'Liver (3 cm)',
    'Yeni FDG-avid lezyon':'New FDG-avid lesion',
    'Mevcut PET Küre Ölçümleri':'Current PET Sphere Measurements',
    'NEMA Uniformite (UFOV/CFOV)':'NEMA Uniformity (UFOV/CFOV)',
    'Mevcut Kesiti Ölç':'Measure Current Slice',
    'Sentetik NEMA Flood (Test)':'Synthetic NEMA Flood (Test)',
    'Piksel boyutu (mm)':'Pixel size (mm)',
    'Açık Seriden FWHM/COR':'FWHM/COR from Open Series',
    'Sentetik Nokta Kaynak (Test)':'Synthetic Point Source (Test)',
    'Gerçek Küre Değeri (SUV veya kBq/mL)':'True Sphere Value (SUV or kBq/mL)',
    'Standart':'Standard',
    'Böbrek Renogramı (MAG3/DTPA)':'Renal Renogram (MAG3/DTPA)',
    'Mide Boşalma & Geometrik Ort.':'Gastric Emptying & Geometric Mean',
    'Kare süresi (sn)':'Frame duration (s)',
    'Açık NM Serisini Analiz Et':'Analyze Open NM Series',
    'Örnek MAG3 Renogram':'Sample MAG3 Renogram',
    'Sol Böbrek':'Left Kidney',
    'Sağ Böbrek':'Right Kidney',
    'Zaman':'Time',
    'Retansiyon':'Retention',
    'Normal mide boşalma':'Normal gastric emptying',
    'Gecikmiş mide boşalma':'Delayed gastric emptying',
    'Önerilen aktivite':'Recommended activity',
    'Minimum eşik uygulandı':'Minimum threshold applied',
    'Taburcu için gereken süre':'Time required for release',
    'Tahmini Recovery Coefficient (RC)':'Estimated Recovery Coefficient (RC)',
    'PVC düzeltilmiş SUV':'PVC-corrected SUV',
    'ölçülen':'measured',
    'arka plan':'background'
  };
  Object.keys(M).forEach(k=>{if(!EXACT.en[k])EXACT.en[k]=M[k];});
})();
