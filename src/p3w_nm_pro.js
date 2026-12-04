/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ---------- V.11.5 Sıcak Oda QC, Tiroid I-131, Nöro/Kardiyak/Akciğer NM & 3B Voksel Teranostik DVK ----------
   1) Sıcak Oda & Doz Kalibratörü QC (Doğrusallık, Sabitlik, Mo-99/Tc-99m Breakthrough, HVL/TVL Zırhlama)
   2) Tiroid I-131 Tedavi Dozimetrisi (Marinelli–Quimby & %RAIU)
   3) DaTscan (I-123 Ioflupane) SBR & Beyin PET SUVr
   4) Akciğer V/Q 6-Bölge Kantitatif Perfüzyon & PPO-FEV1
   5) Kardiyak 17-Segment AHA Polar Harita (Bull's Eye) & SSS/SRS/SDS
   6) 3B Voksel Bazlı Teranostik Doz Haritası (DVK → RTDOSE)
   0 dış kütüphane, 0 AI. */

/* ==================== 1) SICAK ODA & DOZ KALİBRATÖRÜ QC + ZIRHLAMA ==================== */
const HL_ISO={
  Tc99m:{n:'Tc-99m (6,01 h)',hl:6.006,gam:0.019,hvlPb:0.25,hvlW:0.15},
  F18:{n:'F-18 (1,83 h)',hl:1.8295,gam:0.143,hvlPb:4.1,hvlW:2.8},
  I131:{n:'I-131 (192,5 h)',hl:192.48,gam:0.059,hvlPb:2.5,hvlW:1.7},
  Lu177:{n:'Lu-177 (159,5 h)',hl:159.5,gam:0.005,hvlPb:0.6,hvlW:0.4},
  Ga68:{n:'Ga-68 (1,13 h)',hl:1.1285,gam:0.134,hvlPb:4.1,hvlW:2.8},
  I123:{n:'I-123 (13,22 h)',hl:13.22,gam:0.044,hvlPb:0.4,hvlW:0.25}
};

function calcCalibLinearity(pts,hlHours){
  const s=pts.filter(p=>isFinite(p.t)&&isFinite(p.a)&&p.t>=0&&p.a>0).sort((a,b)=>a.t-b.t);
  if(s.length<2)return null;
  const lam=Math.LN2/hlHours;
  /* A0 = sum(A_i * e^{-lam t_i}) / sum(e^{-2 lam t_i}) — ağırlıklı en küçük kareler */
  let num=0,den=0;
  for(const p of s){const e=Math.exp(-lam*p.t);num+=p.a*e;den+=e*e;}
  const A0=num/Math.max(1e-12,den);
  let maxErr=0;
  const rows=s.map(p=>{
    const exp=A0*Math.exp(-lam*p.t),err=100*(p.a-exp)/exp;
    if(Math.abs(err)>maxErr)maxErr=Math.abs(err);
    return {t:p.t,obs:p.a,exp,err};
  });
  return {A0,maxErr,pass5:maxErr<=5,pass10:maxErr<=10,rows};
}

function calcMoBreakthrough(mo_uCi,tc_mCi,hoursLater){
  if(!(tc_mCi>0&&mo_uCi>=0))return null;
  const r0=mo_uCi/tc_mCi;
  const lamTc=Math.LN2/6.006,lamMo=Math.LN2/65.94;
  const rt=r0*Math.exp((lamTc-lamMo)*(hoursLater||0));
  return {r0,rt,pass0:r0<0.15,passT:rt<0.15};
}

function calcShielding(isoKey,actMBq,distM,targetUsvH){
  const I=HL_ISO[isoKey]||HL_ISO.F18;
  if(!(actMBq>0&&distM>0&&targetUsvH>0))return null;
  const d0=I.gam*actMBq/(distM*distM);
  const af=Math.max(1,d0/targetUsvH);
  const nHvl=Math.log(af)/Math.LN2;
  return {I,d0,af,nHvl,pbMm:nHvl*I.hvlPb,wMm:nHvl*I.hvlW};
}

function hotLabWin(){
  const w=mkWin('hotLabWin','Sıcak Oda (Hot Lab) · Doz Kalibratörü QC & Zırhlama',840);
  const wb=w.querySelector('.wbody');
  wb.innerHTML=`
    <div class="row" style="gap:6px;margin-bottom:8px">
      <button class="btn pri" data-t="lin" type="button">${esc(TX('Kalibratör Doğrusallık & Sabitlik'))}</button>
      <button class="btn" data-t="mo" type="button">${esc(TX('Mo-99 / Tc-99m Kırılma'))}</button>
      <button class="btn" data-t="sh" type="button">${esc(TX('Zırhlama (HVL/TVL) & Doz Hızı'))}</button>
    </div>
    <div id="hlBody"></div>
  `;
  const bd=wb.querySelector('#hlBody'),tabs=[...wb.querySelectorAll('[data-t]')];
  function show(t){tabs.forEach(b=>b.classList.toggle('pri',b.dataset.t===t));if(t==='lin')renderLin();else if(t==='mo')renderMo();else renderSh();}
  tabs.forEach(b=>b.onclick=()=>show(b.dataset.t));

  function renderLin(){
    bd.innerHTML=`
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:6px">
        <label class="chk">${esc(TX('İzotop'))} <select id="hlIso"><option value="6.006">Tc-99m (6,006 h)</option><option value="1.8295">F-18 (1,83 h)</option></select></label>
        <button class="btn pri" id="hlRun" type="button">${esc(TX('Doğrusallık Hesapla'))}</button>
      </div>
      <div id="hlPts" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:5px;margin-bottom:8px"></div>
      <div id="hlOut" style="font-size:12.5px;margin-bottom:8px"></div>
      <canvas id="hlCan" width="760" height="190" style="position:static;width:100%;height:190px;background:#050708;border:1px solid var(--line);border-radius:8px;margin-bottom:10px"></canvas>
      <h4 style="margin:6px 0;color:var(--accent)">${esc(TX('Günlük Sabitlik (Constancy)'))}</h4>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:6px">
        <label class="chk">${esc(TX('Kaynak'))} <select id="csSrc"><option value="10986.5">Cs-137 (30,08 yıl)</option><option value="271.74">Co-57 (271,7 gün)</option></select></label>
        <label class="chk">${esc(TX('Ref. Aktivite (MBq)'))} <input id="csA0" type="number" step="0.01" value="7.40" style="width:68px"></label>
        <label class="chk">${esc(TX('Geçen gün'))} <input id="csDays" type="number" step="1" value="365" style="width:68px"></label>
        <label class="chk">${esc(TX('Ölçülen (MBq)'))} <input id="csObs" type="number" step="0.01" value="7.22" style="width:68px"></label>
      </div>
      <div id="csOut" style="font-size:12.5px"></div>
    `;
    const def=[[0,3700],[6,1845],[12,928],[24,230],[36,58.1],[48,14.4]];
    bd.querySelector('#hlPts').innerHTML=def.map((p,i)=>`<div style="display:flex;gap:3px;border:1px solid var(--line);border-radius:6px;padding:3px 5px"><input class="hlT" type="number" step="0.5" value="${p[0]}" placeholder="h" style="width:46px"><input class="hlA" type="number" step="0.1" value="${p[1]}" placeholder="MBq" style="width:68px"></div>`).join('');
    const runLin=()=>{
      const hl=+bd.querySelector('#hlIso').value||6.006;
      const ts=[...bd.querySelectorAll('.hlT')],as=[...bd.querySelectorAll('.hlA')];
      const pts=[];for(let i=0;i<ts.length;i++){const t=+ts[i].value,a=+as[i].value;if(t>=0&&a>0)pts.push({t,a});}
      const r=calcCalibLinearity(pts,hl);if(!r)return;
      const col=r.pass5?'#4ade80':(r.pass10?'#f59e0b':'#ef4444');
      bd.querySelector('#hlOut').innerHTML=`A₀ = <b>${r.A0.toFixed(1)} MBq</b> · Maks. sapma: <b style="color:${col}">${r.maxErr.toFixed(2)}%</b> (${r.pass5?'PASS ≤ ±5%':r.pass10?'PASS ≤ ±10%':'FAIL > ±10%'})`;
      const can=bd.querySelector('#hlCan'),g=can.getContext('2d'),W=can.width,H=can.height;
      g.fillStyle='#050708';g.fillRect(0,0,W,H);
      const padL=48,padR=16,padT=14,padB=24,pw=W-padL-padR,ph=H-padT-padB;
      const tMax=Math.max(...r.rows.map(x=>x.t),1);
      const X=t=>padL+(t/tMax)*pw,Y=e=>padT+ph*(0.5-e/20);
      g.strokeStyle='#ef4444';g.setLineDash([4,4]);[10,-10].forEach(e=>{g.beginPath();g.moveTo(padL,Y(e));g.lineTo(W-padR,Y(e));g.stroke();});
      g.strokeStyle='#4ade80';[5,-5].forEach(e=>{g.beginPath();g.moveTo(padL,Y(e));g.lineTo(W-padR,Y(e));g.stroke();});
      g.setLineDash([]);g.strokeStyle='#334155';g.beginPath();g.moveTo(padL,Y(0));g.lineTo(W-padR,Y(0));g.stroke();
      g.strokeStyle='#4cc2b0';g.lineWidth=2;g.beginPath();
      r.rows.forEach((x,i)=>{if(i===0)g.moveTo(X(x.t),Y(x.err));else g.lineTo(X(x.t),Y(x.err));});g.stroke();
      r.rows.forEach(x=>{g.fillStyle=Math.abs(x.err)<=5?'#4ade80':'#f59e0b';g.beginPath();g.arc(X(x.t),Y(x.err),4,0,Math.PI*2);g.fill();});
      g.fillStyle='#8c9aa8';g.font='11px monospace';[-10,-5,0,5,10].forEach(e=>g.fillText((e>0?'+':'')+e+'%',4,Y(e)+4));
    };
    const runCs=()=>{
      const hl=+bd.querySelector('#csSrc').value,a0=+bd.querySelector('#csA0').value||0,d=+bd.querySelector('#csDays').value||0,obs=+bd.querySelector('#csObs').value||0;
      const exp=a0*Math.pow(0.5,d/hl),err=exp>0?100*(obs-exp)/exp:0,ok=Math.abs(err)<=5;
      bd.querySelector('#csOut').innerHTML=`${esc(TX('Beklenen'))}: <b>${exp.toFixed(3)} MBq</b> · ${esc(TX('Sapma'))}: <b style="color:${ok?'#4ade80':'#ef4444'}">${err>=0?'+':''}${err.toFixed(2)}%</b> (${ok?'PASS ≤ ±5%':'FAIL > ±5%'})`;
    };
    bd.querySelector('#hlRun').onclick=runLin;
    bd.querySelector('#hlIso').onchange=runLin;
    ['#csSrc','#csA0','#csDays','#csObs'].forEach(s=>bd.querySelector(s).oninput=bd.querySelector(s).onchange=runCs);
    runLin();runCs();
  }

  function renderMo(){
    bd.innerHTML=`
      <p class="hint" style="margin:0 0 8px">${esc(TX('Mo-99/Tc-99m jeneratör elüatında kurşun kap ile ölçülen Mo-99 kırılma oranını (USP / Avrupa Farmakopesi sınırı: < 0,15 µCi Mo-99 / mCi Tc-99m) ve son kullanma saatindeki artışı hesaplar.'))}</p>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <label class="chk">Mo-99 (µCi / kBq) <input id="moA" type="number" step="0.1" value="12" style="width:74px"></label>
        <label class="chk">Tc-99m (mCi / MBq) <input id="tcA" type="number" step="1" value="450" style="width:74px"></label>
        <label class="chk">${esc(TX('Son kullanım (+saat)'))} <input id="moH" type="number" step="1" value="12" style="width:62px"></label>
      </div>
      <div id="moOut" style="font-size:13px"></div>
    `;
    const run=()=>{
      const r=calcMoBreakthrough(+bd.querySelector('#moA').value,+bd.querySelector('#tcA').value,+bd.querySelector('#moH').value);if(!r)return;
      bd.querySelector('#moOut').innerHTML=`
        <div style="border:1px solid ${r.pass0?'#4ade80':'#ef4444'};border-radius:7px;padding:8px 10px">
          <div>${esc(TX('Elüsyon anı (t=0)'))}: <b style="color:${r.pass0?'#4ade80':'#ef4444'}">${r.r0.toFixed(4)} µCi/mCi</b> (${r.pass0?'PASS < 0,15':'FAIL ≥ 0,15 — KULLANILMAZ'})</div>
          <div style="margin-top:4px">+${bd.querySelector('#moH').value} ${esc(TX('saat sonra'))}: <b style="color:${r.passT?'#4ade80':'#ef4444'}">${r.rt.toFixed(4)} µCi/mCi</b> (${r.passT?'PASS < 0,15':'FAIL ≥ 0,15'})</div>
        </div>`;
    };
    bd.querySelectorAll('input').forEach(e=>e.oninput=run);run();
  }

  function renderSh(){
    bd.innerHTML=`
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <label class="chk">${esc(TX('İzotop'))} <select id="shIso">${Object.keys(HL_ISO).map(k=>`<option value="${k}">${esc(HL_ISO[k].n)}</option>`).join('')}</select></label>
        <label class="chk">${esc(TX('Aktivite (MBq)'))} <input id="shA" type="number" step="10" value="370" style="width:74px"></label>
        <label class="chk">${esc(TX('Mesafe (m)'))} <input id="shD" type="number" step="0.1" value="1.0" style="width:64px"></label>
        <label class="chk">${esc(TX('Hedef doz hızı (µSv/h)'))} <input id="shT" type="number" step="1" value="10" style="width:68px"></label>
      </div>
      <div id="shOut" style="font-size:13px"></div>
    `;
    const run=()=>{
      const r=calcShielding(bd.querySelector('#shIso').value,+bd.querySelector('#shA').value,+bd.querySelector('#shD').value,+bd.querySelector('#shT').value);if(!r)return;
      bd.querySelector('#shOut').innerHTML=`
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px">
          <div style="border:1px solid var(--line);border-radius:7px;padding:6px 8px"><b>${esc(TX('Zırhsız Doz Hızı'))}</b><div style="font-size:16px;color:#f59e0b">${r.d0.toFixed(2)} µSv/h</div><div style="font-size:11px;color:var(--mute)">Γ = ${r.I.gam} µSv·m²/MBq·h</div></div>
          <div style="border:1px solid var(--line);border-radius:7px;padding:6px 8px"><b>${esc(TX('Gereken Kurşun (Pb)'))}</b><div style="font-size:16px;color:var(--accent)">${r.pbMm.toFixed(1)} mm</div><div style="font-size:11px;color:var(--mute)">HVL = ${r.I.hvlPb} mm · ${r.nHvl.toFixed(2)} HVL</div></div>
          <div style="border:1px solid var(--line);border-radius:7px;padding:6px 8px"><b>${esc(TX('Gereken Tungsten (W)'))}</b><div style="font-size:16px">${r.wMm.toFixed(1)} mm</div><div style="font-size:11px;color:var(--mute)">HVL = ${r.I.hvlW} mm</div></div>
        </div>`;
    };
    bd.querySelectorAll('input,select').forEach(e=>e.oninput=e.onchange=run);run();
  }
  show('lin');
}

/* ==================== 2) TİROİD I-131 MARİNELLİ–QUİMBY & %RAIU ==================== */
function calcMarinelliQuimby(doseGy,massG,raiuPct,teffDays){
  if(!(doseGy>0&&massG>0&&raiuPct>0&&teffDays>0))return null;
  const mbq=(24.7*doseGy*massG)/(raiuPct*teffDays);
  return {mbq,mci:mbq/37};
}
function calcRAIU(neck,thigh,std,roomBg){
  const den=std-roomBg;if(!(den>0))return null;
  return Math.max(0,100*(neck-thigh)/den);
}

function thyroidI131Win(){
  const w=mkWin('thyroidWin','Tiroid I-131 Tedavi Dozimetrisi (Marinelli–Quimby & %RAIU)',780);
  const wb=w.querySelector('.wbody');
  wb.innerHTML=`
    <h4 style="margin:0 0 6px;color:var(--accent)">${esc(TX('1. %RAIU (24 saat Radyoaktif İyot Tutulumu)'))}</h4>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <label class="chk">${esc(TX('Boyun sayımı'))} <input id="trN" type="number" value="48500" style="width:78px"></label>
      <label class="chk">${esc(TX('Uyluk (BG)'))} <input id="trT" type="number" value="2500" style="width:72px"></label>
      <label class="chk">${esc(TX('Standart/Kapsül'))} <input id="trS" type="number" value="95000" style="width:78px"></label>
      <label class="chk">${esc(TX('Oda BG'))} <input id="trB" type="number" value="3000" style="width:68px"></label>
      <button class="btn" id="trUseR" type="button">${esc(TX('Aşağıya Aktar'))}</button>
    </div>
    <div id="trRaiuOut" style="font-size:12.5px;margin-bottom:10px"></div>
    <h4 style="margin:6px 0;color:var(--accent)">${esc(TX('2. Marinelli–Quimby I-131 Aktivite Hesabı'))}</h4>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <label class="chk">${esc(TX('Endikasyon'))} <select id="trInd"><option value="200">Graves (200 Gy)</option><option value="300">Toksik Adenom (300 Gy)</option><option value="150">Multinodüler Guatr (150 Gy)</option></select></label>
      <label class="chk">${esc(TX('Hedef Doz (Gy)'))} <input id="trD" type="number" step="10" value="200" style="width:68px"></label>
      <label class="chk">${esc(TX('Tiroid Kütlesi (g)'))} <input id="trM" type="number" step="1" value="35" style="width:68px"></label>
      <label class="chk">%RAIU (24s) <input id="trR" type="number" step="0.5" value="50" style="width:62px"></label>
      <label class="chk">Teff (${esc(TX('gün'))}) <input id="trTe" type="number" step="0.1" value="5.5" style="width:62px"></label>
    </div>
    <div id="trOut" style="font-size:13px"></div>
  `;
  const run=()=>{
    const raiu=calcRAIU(+wb.querySelector('#trN').value,+wb.querySelector('#trT').value,+wb.querySelector('#trS').value,+wb.querySelector('#trB').value);
    wb.querySelector('#trRaiuOut').innerHTML=raiu!=null?`24s <b>%RAIU = ${raiu.toFixed(1)}%</b> (${raiu>35?esc(TX('Yüksek tutulum — Graves/hipertiroidi uyumlu')):raiu<10?esc(TX('Düşük tutulum — tiroidit/iyot yükü?')):esc(TX('Normal aralık (%10–%35)'))})`:'';
    const mq=calcMarinelliQuimby(+wb.querySelector('#trD').value,+wb.querySelector('#trM').value,+wb.querySelector('#trR').value,+wb.querySelector('#trTe').value);
    if(mq){
      wb.querySelector('#trOut').innerHTML=`<div style="border:1px solid var(--accent);border-radius:7px;padding:8px 10px"><b>${esc(TX('Hesaplanan I-131 Tedavi Aktivitesi'))}:</b> <span style="font-size:17px;color:var(--accent)">${mq.mbq.toFixed(0)} MBq (${mq.mci.toFixed(1)} mCi)</span><div style="font-size:11.5px;color:var(--mute);margin-top:3px">Marinelli–Quimby: A = 24,7 × D × m / (%RAIU × Teff)</div></div>`;
    }
  };
  wb.querySelector('#trInd').onchange=e=>{wb.querySelector('#trD').value=e.target.value;run();};
  wb.querySelector('#trUseR').onclick=()=>{const r=calcRAIU(+wb.querySelector('#trN').value,+wb.querySelector('#trT').value,+wb.querySelector('#trS').value,+wb.querySelector('#trB').value);if(r!=null){wb.querySelector('#trR').value=r.toFixed(1);run();}};
  wb.querySelectorAll('input').forEach(e=>e.oninput=run);run();
}

/* ==================== 3) DaTscan SBR & BEYİN PET SUVr ==================== */
function calcDaTscan(lc,rc,lp,rp,bg){
  if(!(bg>0))return null;
  const sbr=v=>(v-bg)/bg;
  const sLC=sbr(lc),sRC=sbr(rc),sLP=sbr(lp),sRP=sbr(rp);
  const ai=(a,b)=>Math.abs(a+b)>1e-6?100*Math.abs(a-b)/((a+b)/2):0;
  return {sLC,sRC,sLP,sRP,aiC:ai(sLC,sRC),aiP:ai(sLP,sRP),pcL:sLC>0?sLP/sLC:0,pcR:sRC>0?sRP/sRC:0};
}

function neuroNmWin(){
  const w=mkWin('neuroNmWin','DaTscan (I-123) SBR & Beyin PET SUVr',800);
  const wb=w.querySelector('.wbody');
  wb.innerHTML=`
    <h4 style="margin:0 0 6px;color:var(--accent)">${esc(TX('1. DaTscan (I-123 Ioflupane) Striatal Binding Ratio (SBR)'))}</h4>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <label class="chk">${esc(TX('Sol Kaudat'))} <input id="dtLC" type="number" value="320" style="width:68px"></label>
      <label class="chk">${esc(TX('Sağ Kaudat'))} <input id="dtRC" type="number" value="310" style="width:68px"></label>
      <label class="chk">${esc(TX('Sol Putamen'))} <input id="dtLP" type="number" value="280" style="width:68px"></label>
      <label class="chk">${esc(TX('Sağ Putamen'))} <input id="dtRP" type="number" value="195" style="width:68px"></label>
      <label class="chk">${esc(TX('Oksipital BG'))} <input id="dtBG" type="number" value="95" style="width:68px"></label>
    </div>
    <div id="dtOut" style="font-size:12.5px;margin-bottom:10px"></div>
    <h4 style="margin:6px 0;color:var(--accent)">${esc(TX('2. Beyin PET SUVr (Referans Bölgeye Oran)'))}</h4>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:6px">
      <label class="chk">${esc(TX('Referans (Serebellum/Pons)'))} <input id="brRef" type="number" step="0.1" value="5.2" style="width:66px"></label>
      <label class="chk">Frontal <input id="brF" type="number" step="0.1" value="6.8" style="width:60px"></label>
      <label class="chk">Temporal <input id="brT" type="number" step="0.1" value="4.9" style="width:60px"></label>
      <label class="chk">Parietal <input id="brP" type="number" step="0.1" value="5.1" style="width:60px"></label>
      <label class="chk">Post. Singulat <input id="brC" type="number" step="0.1" value="4.6" style="width:60px"></label>
    </div>
    <div id="brOut" style="font-size:12.5px"></div>
  `;
  const run=()=>{
    const r=calcDaTscan(+wb.querySelector('#dtLC').value,+wb.querySelector('#dtRC').value,+wb.querySelector('#dtLP').value,+wb.querySelector('#dtRP').value,+wb.querySelector('#dtBG').value);
    if(r){
      const asym=r.aiP>15||r.pcR<0.75||r.pcL<0.75;
      wb.querySelector('#dtOut').innerHTML=`
        <table class="gtb" style="width:100%"><tr><th>${esc(TX('Bölge'))}</th><th>${esc(TX('Sol'))} SBR</th><th>${esc(TX('Sağ'))} SBR</th><th>${esc(TX('Asimetri (%)'))}</th></tr>
        <tr><td>Kaudat</td><td><b>${r.sLC.toFixed(2)}</b></td><td><b>${r.sRC.toFixed(2)}</b></td><td>${r.aiC.toFixed(1)}%</td></tr>
        <tr><td>Putamen</td><td><b>${r.sLP.toFixed(2)}</b></td><td><b>${r.sRP.toFixed(2)}</b></td><td style="color:${r.aiP>15?'#ef4444':'#4ade80'}"><b>${r.aiP.toFixed(1)}%</b></td></tr>
        <tr><td>Putamen/Kaudat</td><td>${r.pcL.toFixed(2)}</td><td>${r.pcR.toFixed(2)}</td><td>${asym?`<span style="color:#f59e0b">⚠ ${esc(TX('Asimetrik putamen azalması'))}</span>`:`<span style="color:#4ade80">✓ ${esc(TX('Simetrik'))}</span>`}</td></tr></table>`;
    }
    const ref=Math.max(0.01,+wb.querySelector('#brRef').value||1);
    const regs=[['Frontal',+wb.querySelector('#brF').value],['Temporal',+wb.querySelector('#brT').value],['Parietal',+wb.querySelector('#brP').value],['Post. Singulat',+wb.querySelector('#brC').value]];
    wb.querySelector('#brOut').innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap">${regs.map(([n,v])=>`<span style="border:1px solid var(--line);border-radius:6px;padding:4px 8px">${n}: <b style="color:var(--accent)">SUVr ${(v/ref).toFixed(2)}</b></span>`).join('')}</div>`;
  };
  wb.querySelectorAll('input').forEach(e=>e.oninput=run);run();
}

/* ==================== 4) AKCİĞER V/Q 6-BÖLGE PERFÜZYON & PPO-FEV1 ==================== */
function calcLungVQ(ant6,post6){
  /* ant6 / post6: [L_up, L_mid, L_low, R_up, R_mid, R_low] */
  const gm=ant6.map((a,i)=>Math.sqrt(Math.max(0,a*post6[i])));
  const tot=gm.reduce((s,v)=>s+v,0);if(!(tot>0))return null;
  const pct=gm.map(v=>100*v/tot);
  return {gm,pct,left:pct[0]+pct[1]+pct[2],right:pct[3]+pct[4]+pct[5]};
}

function lungVqWin(){
  const w=mkWin('lungVqWin','Akciğer V/Q Kantitatif 6-Bölge Perfüzyon & PPO-FEV1',780);
  const wb=w.querySelector('.wbody');
  const names=['Sol Üst','Sol Orta','Sol Alt','Sağ Üst','Sağ Orta','Sağ Alt'];
  const defA=[1400,2600,2200,1700,3100,2800],defP=[1500,2800,2400,1800,3200,2900];
  wb.innerHTML=`
    <p class="hint" style="margin:0 0 6px">${esc(TX('6 akciğer bölgesinin Anterior ve Posterior sayımlarından Geometrik Ortalama (√(Ant×Post)) ile % Sol / % Sağ paylaşımı ve lobektomi sonrası PPO-FEV1 hesaplar.'))}</p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px">
      ${names.map((n,i)=>`<div style="border:1px solid var(--line);border-radius:6px;padding:5px"><b style="font-size:11px">${esc(TX(n))}</b><div style="display:flex;gap:4px;margin-top:3px"><input class="vqA" type="number" value="${defA[i]}" placeholder="Ant" style="width:50%"><input class="vqP" type="number" value="${defP[i]}" placeholder="Post" style="width:50%"></div></div>`).join('')}
    </div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <label class="chk">Pre-op FEV1 (%) <input id="vqFev" type="number" value="78" style="width:62px"></label>
      <label class="chk">${esc(TX('Çıkarılacak bölge'))} <select id="vqRes">${names.map((n,i)=>`<option value="${i}">${esc(TX(n))}</option>`).join('')}<option value="L">${esc(TX('Tüm Sol Akciğer'))}</option><option value="R">${esc(TX('Tüm Sağ Akciğer'))}</option></select></label>
    </div>
    <div id="vqOut" style="font-size:12.5px"></div>
  `;
  const run=()=>{
    const A=[...wb.querySelectorAll('.vqA')].map(e=>+e.value||0),P=[...wb.querySelectorAll('.vqP')].map(e=>+e.value||0);
    const r=calcLungVQ(A,P);if(!r)return;
    const fev=+wb.querySelector('#vqFev').value||0,res=wb.querySelector('#vqRes').value;
    const remPct=res==='L'?r.left:res==='R'?r.right:r.pct[+res];
    const ppo=fev*(1-remPct/100);
    wb.querySelector('#vqOut').innerHTML=`
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
        <div style="border:1px solid #4cc2b0;border-radius:7px;padding:6px 8px"><b style="color:#4cc2b0">${esc(TX('Sol Akciğer'))}: ${r.left.toFixed(1)}%</b><div>${esc(TX('Üst'))} ${r.pct[0].toFixed(1)}% · ${esc(TX('Orta'))} ${r.pct[1].toFixed(1)}% · ${esc(TX('Alt'))} ${r.pct[2].toFixed(1)}%</div></div>
        <div style="border:1px solid #60a5fa;border-radius:7px;padding:6px 8px"><b style="color:#60a5fa">${esc(TX('Sağ Akciğer'))}: ${r.right.toFixed(1)}%</b><div>${esc(TX('Üst'))} ${r.pct[3].toFixed(1)}% · ${esc(TX('Orta'))} ${r.pct[4].toFixed(1)}% · ${esc(TX('Alt'))} ${r.pct[5].toFixed(1)}%</div></div>
      </div>
      <div style="border:1px solid ${ppo>=40?'#4ade80':'#ef4444'};border-radius:7px;padding:6px 8px"><b>PPO-FEV1</b>: <b style="color:${ppo>=40?'#4ade80':'#ef4444'}">${ppo.toFixed(1)}%</b> (${esc(TX('çıkarılan pay'))}: ${remPct.toFixed(1)}% · ${ppo>=40?esc(TX('≥ %40 düşük risk')):esc(TX('< %40 yüksek cerrahi risk'))})</div>`;
  };
  wb.querySelectorAll('input,select').forEach(e=>e.oninput=e.onchange=run);run();
}

/* ==================== 5) KARDİYAK 17-SEGMENT AHA POLAR HARİTA (BULL'S EYE) ==================== */
/* AHA 17-segment koroner dağılımı (1-tabanlı): LAD=[1,2,7,8,13,14,17], RCA=[3,4,9,10,15], LCX=[5,6,11,12,16] */
const AHA_VES={LAD:[0,1,6,7,12,13,16],RCA:[2,3,8,9,14],LCX:[4,5,10,11,15]};

function calcCardiacScores(stress17,rest17){
  const sss=stress17.reduce((a,b)=>a+b,0),srs=rest17.reduce((a,b)=>a+b,0),sds=Math.max(0,sss-srs);
  const ischPct=100*sds/68;
  const byV={};
  Object.keys(AHA_VES).forEach(k=>{
    const idx=AHA_VES[k];
    const s=idx.reduce((a,i)=>a+stress17[i],0),r=idx.reduce((a,i)=>a+rest17[i],0);
    byV[k]={sss:s,srs:r,sds:Math.max(0,s-r)};
  });
  return {sss,srs,sds,ischPct,byV};
}

function cardiacPolarWin(){
  const w=mkWin('cardiacWin','Kardiyak 17-Segment AHA Polar Harita (Bull\'s Eye) & SSS/SRS/SDS',840);
  const wb=w.querySelector('.wbody');
  /* Örnek LAD orta dereceli iskemi (0=normal..4=defekt) */
  const defSt=[2,2,0,0,0,0, 3,2,0,0,0,0, 3,2,0,0, 2];
  const defRs=[0,0,0,0,0,0, 1,0,0,0,0,0, 1,0,0,0, 1];
  wb.innerHTML=`
    <p class="hint" style="margin:0 0 6px">${esc(TX('AHA 17 miyokard segmenti için Stres ve Rest defekt skorlarını (0=Normal, 1=Hafif, 2=Orta, 3=Şiddetli, 4=Yok) girin; Bull\'s Eye polar harita ve SSS/SRS/SDS anlık güncellenir.'))}</p>
    <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start;margin-bottom:8px">
      <canvas id="cBullS" width="230" height="230" style="position:static;width:210px;height:210px;background:#050708;border:1px solid var(--line);border-radius:8px"></canvas>
      <canvas id="cBullR" width="230" height="230" style="position:static;width:210px;height:210px;background:#050708;border:1px solid var(--line);border-radius:8px"></canvas>
      <div id="cOut" style="flex:1;min-width:220px;font-size:12.5px"></div>
    </div>
    <div id="cGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:4px"></div>
  `;
  wb.querySelector('#cGrid').innerHTML=defSt.map((v,i)=>`<div style="border:1px solid var(--line);border-radius:5px;padding:3px 4px;font-size:11px"><b>#${i+1}</b><div style="display:flex;gap:2px;margin-top:2px"><input class="cS" type="number" min="0" max="4" value="${v}" title="Stress" style="width:50%"><input class="cR" type="number" min="0" max="4" value="${defRs[i]}" title="Rest" style="width:50%"></div></div>`).join('');
  const cols=['#16a34a','#84cc16','#f59e0b','#ea580c','#dc2626'];
  function drawBull(can,vals,title){
    const g=can.getContext('2d'),W=can.width,H=can.height,cx=W/2,cy=H/2+6;
    g.fillStyle='#050708';g.fillRect(0,0,W,H);
    const ring=(rIn,rOut,n,startIdx,a0)=>{
      for(let i=0;i<n;i++){
        const t1=a0+i*2*Math.PI/n,t2=t1+2*Math.PI/n,v=Math.max(0,Math.min(4,Math.round(vals[startIdx+i]||0)));
        g.beginPath();g.arc(cx,cy,rOut,t1,t2);g.arc(cx,cy,rIn,t2,t1,true);g.closePath();
        g.fillStyle=cols[v];g.fill();g.strokeStyle='#050708';g.lineWidth=1.5;g.stroke();
        const tm=(t1+t2)/2,rm=(rIn+rOut)/2;
        g.fillStyle='#fff';g.font='bold 10px monospace';g.textAlign='center';g.fillText(String(startIdx+i+1),cx+rm*Math.cos(tm),cy+rm*Math.sin(tm)+3);
      }
    };
    ring(72,96,6,0,-Math.PI*2/3);
    ring(46,72,6,6,-Math.PI*2/3);
    ring(22,46,4,12,-Math.PI*3/4);
    g.beginPath();g.arc(cx,cy,22,0,Math.PI*2);g.fillStyle=cols[Math.max(0,Math.min(4,Math.round(vals[16]||0)))];g.fill();g.strokeStyle='#050708';g.stroke();
    g.fillStyle='#fff';g.textAlign='center';g.fillText('17',cx,cy+3);
    g.fillStyle='#e2e8f0';g.font='bold 12px sans-serif';g.fillText(title,cx,16);
  }
  const run=()=>{
    const st=[...wb.querySelectorAll('.cS')].map(e=>+e.value||0),rs=[...wb.querySelectorAll('.cR')].map(e=>+e.value||0);
    const r=calcCardiacScores(st,rs);
    drawBull(wb.querySelector('#cBullS'),st,'STRESS (SSS '+r.sss+')');
    drawBull(wb.querySelector('#cBullR'),rs,'REST (SRS '+r.srs+')');
    const sev=r.ischPct>=10?'#ef4444':r.ischPct>=5?'#f59e0b':'#4ade80';
    wb.querySelector('#cOut').innerHTML=`
      <div style="border:1px solid ${sev};border-radius:7px;padding:8px 10px;margin-bottom:6px">
        <div><b>SSS:</b> ${r.sss} · <b>SRS:</b> ${r.srs} · <b style="color:${sev}">SDS: ${r.sds}</b></div>
        <div style="margin-top:3px">${esc(TX('İskemik Miyokard'))}: <b style="color:${sev}">${r.ischPct.toFixed(1)}%</b> (${r.ischPct>=10?esc(TX('≥%10 orta-ağır iskemi')):r.ischPct>=5?esc(TX('%5–%10 hafif iskemi')):esc(TX('<%5 normal/minimal'))})</div>
      </div>
      <table class="gtb" style="width:100%"><tr><th>${esc(TX('Damar'))}</th><th>SSS</th><th>SRS</th><th>SDS</th></tr>
      ${Object.keys(r.byV).map(k=>`<tr><td><b>${k}</b></td><td>${r.byV[k].sss}</td><td>${r.byV[k].srs}</td><td><b>${r.byV[k].sds}</b></td></tr>`).join('')}</table>`;
  };
  wb.querySelectorAll('input').forEach(e=>e.oninput=run);run();
}

/* ==================== 6) 3B VOKSEL BAZLI TERANOSTİK DOZ HARİTASI (DVK → RTDOSE) ==================== */
function voxelTheraWin(){
  const w=mkWin('voxTheraWin','3B Voksel Teranostik Doz Haritası (DVK → RTDOSE)',740);
  const wb=w.querySelector('.wbody');
  wb.innerHTML=`
    <p class="hint" style="margin:0 0 8px">${esc(TX('Açık 3B PET/SPECT hacminden her vokselin kümülatif aktivitesini ve radyonüklid Lokal Enerji Birikimi (DVK) katsayısını kullanarak doğrudan 3B RTDOSE (Gy) haritası üretir; mevcut İzodoz ve DVH araçlarında kullanılabilir.'))}</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <label class="chk">${esc(TX('İzotop'))} <select id="vtIso"><option value="0.0853">Lu-177 (0,0853 Gy·g/MBq·h)</option><option value="0.1105">I-131 (0,1105 Gy·g/MBq·h)</option><option value="0.538">Y-90 (0,538 Gy·g/MBq·h)</option></select></label>
      <label class="chk">Teff (${esc(TX('saat'))}) <input id="vtTeff" type="number" step="1" value="65" style="width:66px"></label>
      <label class="chk">${esc(TX('Kalibrasyon (MBq/mL / birim)'))} <input id="vtCal" type="number" step="0.001" value="0.02" style="width:76px"></label>
      <label class="chk">${esc(TX('Doku yoğunluğu (g/cm³)'))} <input id="vtRho" type="number" step="0.01" value="1.04" style="width:64px"></label>
    </div>
    <div class="row" style="gap:8px;margin-bottom:8px">
      <button class="btn pri" id="vtGen" type="button">${esc(TX('3B Teranostik RTDOSE (Gy) Üret'))}</button>
    </div>
    <div id="vtOut" style="font-size:12.5px"></div>
  `;
  wb.querySelector('#vtGen').onclick=()=>{
    const src=S.series.find(s=>(s.mod==='PT'||s.mod==='NM')&&s.vol)||S.cur;
    if(!src||!src.vol){wb.querySelector('#vtOut').innerHTML=`<span style="color:#f59e0b">${esc(TX('Önce 3B bir PET/SPECT serisi açın.'))}</span>`;return;}
    const V=src.vol,dnp=+wb.querySelector('#vtIso').value||0.0853,teff=+wb.querySelector('#vtTeff').value||65,cal=+wb.querySelector('#vtCal').value||0.02,rho=+wb.querySelector('#vtRho').value||1.04;
    /* Dose(Gy) = (C_MBq_per_mL * Teff / ln2) * (dnp / rho) */
    const K=(cal*teff/Math.LN2)*(dnp/rho);
    const n=V.nx*V.ny*V.nz,f=new Float32Array(n);
    let mx=0,pos=0,sum=0;
    for(let i=0;i<n;i++){
      const raw=V.data[i]*(V.slope||1)+(V.icpt||0);
      if(raw>0){const d=raw*K;f[i]=d;if(d>mx)mx=d;sum+=d;pos++;}
    }
    if(!(mx>0)){wb.querySelector('#vtOut').innerHTML=`<span style="color:#f59e0b">${esc(TX('Pozitif aktivite vokseli bulunamadı.'))}</span>`;return;}
    const slope=(mx||1)/65534,data=new Uint16Array(n);
    for(let i=0;i<n;i++)data[i]=Math.round(f[i]/slope);
    const hist=new Uint32Array(65535);for(let i=0;i<n;i++)hist[data[i]]++;
    const vol=Object.assign({},V,{id:++volCounter,data,min:0,max:65534,slope,icpt:0,hist,hmin:0,hmax:mx,mod:'RTDOSE',units:'Gy',suv:false,suvF:1,lut:null,lutKey:''});
    const isoName=wb.querySelector('#vtIso').selectedOptions[0].textContent.split(' ')[0];
    const desc=`${isoName} DVK 3B Doz (Teff ${teff}h · max ${mx.toFixed(1)} Gy)`;
    const ns={key:'vox_thera_'+vol.id,name:`RTDOSE · ${desc}`,desc,snum:0,n:V.nz,entries:null,vol,markers:[],mod:'RTDOSE',color:false,forUid:V.forUid||src.forUid||''};
    S.series.push(ns);
    if(typeof refreshSeriesList==='function')refreshSeriesList();
    if(typeof renderRT==='function')renderRT();
    const base=S.series.find(x=>x.mod==='CT'&&!x.color&&x.vol)||src;
    if(typeof goMPR==='function')goMPR(base);
    if(typeof setOverlay==='function')setOverlay(ns);
    wb.querySelector('#vtOut').innerHTML=`<b style="color:#4ade80">✓ ${esc(TX('3B Teranostik RTDOSE oluşturuldu'))}:</b> ${esc(desc)} · Ort. (>0) = <b>${(sum/pos).toFixed(2)} Gy</b> (${pos} voksel).`;
    setStatus(TX('3B Teranostik RTDOSE oluşturuldu')+' · Dmax '+mx.toFixed(2)+' Gy');
  };
}

/* V.11.5 İngilizce geri düşüş anahtarları */
(function(){
  if(typeof EXACT==='undefined'||!EXACT.en)return;
  const M={
    'Sıcak Oda QC & Zırhlama (Kalibratör · Mo-99 · HVL)':'Hot Lab QC & Shielding (Calibrator · Mo-99 · HVL)',
    'Sıcak Oda (Hot Lab) · Doz Kalibratörü QC & Zırhlama':'Hot Lab · Dose Calibrator QC & Shielding',
    'Tiroid I-131 Dozimetri (Marinelli–Quimby & %RAIU)':'Thyroid I-131 Dosimetry (Marinelli–Quimby & %RAIU)',
    'Tiroid I-131 Tedavi Dozimetrisi (Marinelli–Quimby & %RAIU)':'Thyroid I-131 Therapy Dosimetry (Marinelli–Quimby & %RAIU)',
    'DaTscan (I-123) SBR & Beyin PET SUVr':'DaTscan (I-123) SBR & Brain PET SUVr',
    'Akciğer V/Q 6-Bölge Perfüzyon & PPO-FEV1':'Lung V/Q 6-Zone Perfusion & PPO-FEV1',
    'Akciğer V/Q Kantitatif 6-Bölge Perfüzyon & PPO-FEV1':'Lung V/Q Quantitative 6-Zone Perfusion & PPO-FEV1',
    'Kardiyak 17-Segment AHA Polar Harita (Bull\'s Eye)':'Cardiac 17-Segment AHA Polar Map (Bull\'s Eye)',
    'Kardiyak 17-Segment AHA Polar Harita (Bull\'s Eye) & SSS/SRS/SDS':'Cardiac 17-Segment AHA Polar Map (Bull\'s Eye) & SSS/SRS/SDS',
    '3B Voksel Teranostik Doz Haritası (DVK → RTDOSE)':'3D Voxel Theranostic Dose Map (DVK → RTDOSE)',
    'Kalibratör Doğrusallık & Sabitlik':'Calibrator Linearity & Constancy',
    'Mo-99 / Tc-99m Kırılma':'Mo-99 / Tc-99m Breakthrough',
    'Zırhlama (HVL/TVL) & Doz Hızı':'Shielding (HVL/TVL) & Dose Rate',
    'Doğrusallık Hesapla':'Calculate Linearity',
    'Günlük Sabitlik (Constancy)':'Daily Constancy',
    'Zırhsız Doz Hızı':'Unshielded Dose Rate',
    'Gereken Kurşun (Pb)':'Required Lead (Pb)',
    'Gereken Tungsten (W)':'Required Tungsten (W)',
    'Hesaplanan I-131 Tedavi Aktivitesi':'Calculated I-131 Therapy Activity',
    'İskemik Miyokard':'Ischemic Myocardium',
    '3B Teranostik RTDOSE (Gy) Üret':'Generate 3D Theranostic RTDOSE (Gy)',
    '3B Teranostik RTDOSE oluşturuldu':'3D Theranostic RTDOSE generated',
    '🖥️ Görüntüleme & Radyoloji':'🖥️ Viewing & Radiology',
    '🎯 Radyoterapi & TPS':'🎯 Radiotherapy & TPS',
    '☢️ Nükleer Tıp & Teranostik':'☢️ Nuclear Medicine & Theranostics',
    '✅ Fizik QC & Sıcak Oda':'✅ Physics QC & Hot Lab',
    '🧰 Hesaplayıcılar, Dışa Aktarma & Oturum':'🧰 Calculators, Export & Session'
  };
  Object.keys(M).forEach(k=>{if(!EXACT.en[k])EXACT.en[k]=M[k];});
})();
