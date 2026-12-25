/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.14 Modül B (p3zb_clin14.js):
   5.1) Linac Log Analizi (Varian Trajectory Log .bin VOSTL, Varian Dynalog .dlg, Elekta .trf)
   5.2) AAPM TG-142 Linac & Catphan BT Fizik QA Paketi (Winston-Lutz 3B, Picket Fence, Star-Shot, Catphan HU/Tekdüzelik/MTF)
   5.3) Brakiterapi (DICOM RTPLAN Kateter & Dwell Time 3B MPR Görselleştirme + AAPM TG-43 3B RTDOSE Üretici)
   5.4) Organ Bazlı α/β Atamalı 3B Voksel Biyolojik Doz (EQD2 / BED) Haritası & EQD2-DVH ===== */

S.linacLogs=S.linacLogs||[];
S.showBrachy=true;

/* =========================================================================
   5.1) LİNAC LOG ANALİZİ (.bin VOSTL · .dlg Dynalog · .trf Elekta)
   ========================================================================= */
function parseVostlBin(name,buf){
  const u8=new Uint8Array(buf);
  if(u8.length<64||String.fromCharCode(u8[0],u8[1],u8[2],u8[3],u8[4])!=='VOSTL')throw new Error('Geçersiz VOSTL başlığı');
  const dv=new DataView(buf);
  let ver='';for(let i=16;i<32;i++){if(!u8[i])break;ver+=String.fromCharCode(u8[i]);}
  const headerSize=dv.getInt32(32,true)||1024;
  const dtMs=dv.getInt32(36,true)||20;
  const numAxes=dv.getInt32(40,true);
  if(numAxes<1||numAxes>64)throw new Error('Geçersiz VOSTL eksen sayısı');
  const axisEnums=[],samplesPerAxis=[];
  for(let i=0;i<numAxes;i++)axisEnums.push(dv.getInt32(44+i*4,true));
  const spOff=44+numAxes*4;
  let totalSamples=0;
  for(let i=0;i<numAxes;i++){const s=dv.getInt32(spOff+i*4,true);samplesPerAxis.push(s);totalSamples+=s;}
  const metaOff=spOff+numAxes*4;
  const axisScale=dv.getInt32(metaOff,true);
  const numSubbeams=dv.getInt32(metaOff+4,true);
  const numSnapshots=dv.getInt32(metaOff+12,true);
  const mlcModel=dv.getInt32(metaOff+16,true);
  if(numSnapshots<1||totalSamples<1)throw new Error('VOSTL anlık görüntü verisi boş');
  const floatsPerSnap=totalSamples*2;
  const snapBytes=numSnapshots*floatsPerSnap*4;
  const dataStart=Math.max(headerSize,buf.byteLength-snapBytes);
  if(dataStart+snapBytes>buf.byteLength)throw new Error('VOSTL veri boyutu eksik');
  const fl=new Float32Array(buf.slice(dataStart,dataStart+snapBytes));
  /* eksen ofsetlerini bul (her sample [exp, act] 2 float) */
  const axOff={};let cur=0;
  for(let i=0;i<numAxes;i++){axOff[axisEnums[i]]={off:cur*2,n:samplesPerAxis[i]};cur+=samplesPerAxis[i];}
  const mlcAx=axOff[50];
  const nLeavesTotal=mlcAx?Math.max(0,mlcAx.n-2):0;
  const nPairs=nLeavesTotal>>1;
  /* VOSTL doğrusal eksenleri cm birimindedir -> mm için ×10 */
  const linScale=10;
  return summarizeLogSnapshots({
    name,vendor:'Varian Trajectory Log (VOSTL v'+ver.trim()+')',dtMs,numSnapshots,numSubbeams,axisScale,
    mlcName:mlcModel===3?'HD120':mlcModel===2?'Millennium 120':(nPairs+' çift MLC'),
    nPairs,
    getGantry:axOff[1]?s=>[fl[s*floatsPerSnap+axOff[1].off],fl[s*floatsPerSnap+axOff[1].off+1]]:null,
    getColl:axOff[0]?s=>[fl[s*floatsPerSnap+axOff[0].off],fl[s*floatsPerSnap+axOff[0].off+1]]:null,
    getMU:axOff[40]?s=>[fl[s*floatsPerSnap+axOff[40].off],fl[s*floatsPerSnap+axOff[40].off+1]]:null,
    getHold:axOff[41]?s=>Math.round(fl[s*floatsPerSnap+axOff[41].off+1]):null,
    getLeafA:nPairs?(s,p)=>{const o=s*floatsPerSnap+mlcAx.off+4+p*2;return [fl[o]*linScale,fl[o+1]*linScale];}:null,
    getLeafB:nPairs?(s,p)=>{const o=s*floatsPerSnap+mlcAx.off+4+(nPairs+p)*2;return [fl[o]*linScale,fl[o+1]*linScale];}:null
  });
}
function parseDynalogDlg(name,buf){
  const txt=new TextDecoder('iso-8859-1').decode(new Uint8Array(buf));
  const lines=txt.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  if(lines.length<8)throw new Error('Dynalog satır sayısı yetersiz');
  const ver=lines[0],pat=lines[1],planFile=lines[2],nLeaves=parseInt(lines[4],10)||60;
  const rows=[];
  for(let i=6;i<lines.length;i++){
    const a=lines[i].split(',').map(Number);
    if(a.length>=14+nLeaves*2&&Number.isFinite(a[0]))rows.push(a);
  }
  if(!rows.length)throw new Error('Dynalog veri satırı okunamadı');
  /* Dynalog yaprak birimi: MLC düzleminde 0.01 mm; izomerkeze izdüşüm katsayısı ~1.961 (0.01 / 1.961 ≈ 1/196.1 mm) */
  const kIso=1/196.1;
  const bank=/(^|[_\-\s])B/i.test(name)?'B':'A';
  const maxDoseFrac=rows[rows.length-1][0]||25000;
  return summarizeLogSnapshots({
    name,vendor:`Varian Dynalog (${ver} · Bank ${bank}${planFile?' · '+planFile:''})`,dtMs:50,numSnapshots:rows.length,numSubbeams:1,
    mlcName:`${nLeaves} yaprak (Bank ${bank})`,
    nPairs:nLeaves,singleBank:bank,
    getGantry:s=>{const g=(rows[s][6]||0)/10;return [g,g];},
    getColl:s=>{const c=(rows[s][7]||0)/10;return [c,c];},
    getMU:s=>{const m=((rows[s][0]||0)/Math.max(1,maxDoseFrac))*100;return [m,m];},
    getHold:s=>(rows[s][2]?1:0),
    getLeafA:(s,p)=>{const o=14+p*4;return [(rows[s][o]||0)*kIso,(rows[s][o+1]||0)*kIso];},
    getLeafB:null,pat
  });
}
function parseElektaTrf(name,buf){
  const txt=new TextDecoder('utf-8',{fatal:false}).decode(new Uint8Array(buf));
  const lines=txt.split(/\r?\n/).filter(l=>l.trim().length>0);
  let hdrIdx=-1,delim='\t';
  for(let i=0;i<Math.min(80,lines.length);i++){
    if(/(gantry|step|prf|mu|y1|leaf)/i.test(lines[i])&&(lines[i].includes('\t')||lines[i].split(',').length>6)){
      hdrIdx=i;delim=lines[i].includes('\t')?'\t':',';break;
    }
  }
  if(hdrIdx<0)throw new Error('Elekta .trf sütun başlığı bulunamadı');
  const cols=lines[hdrIdx].split(delim).map(s=>s.trim());
  const findCol=re=>cols.findIndex(c=>re.test(c));
  const gExpI=findCol(/gantry.*(exp|plan|set|cmd)/i),gActI=findCol(/^gantry(\s*\(deg\)|\s*actual|\s*pos)?$/i);
  const cExpI=findCol(/coll.*(exp|plan|set)/i),cActI=findCol(/^coll(imator)?(\s*\(deg\)|\s*actual)?$/i);
  const muExpI=findCol(/(mu|dose).*(exp|plan|set)/i),muActI=findCol(/^(mu|dose|cum.*mu|prf)/i);
  /* yaprak çiftleri: Plan/Act çiftleri varsa doğrudan, yalnız gerçek sütunlar (Y1_1..Y1_80 / Y2_1..Y2_80) varsa komşu yumuşatma referanslı */
  const y1Act=[],y1Exp=[],y2Act=[],y2Exp=[];
  cols.forEach((c,ci)=>{
    let m=c.match(/^(?:Y1|LeafA|BankA)[_\-\s]*(\d+)$/i);if(m){y1Act[(+m[1])-1]=ci;return;}
    m=c.match(/^(?:Y1|LeafA|BankA)[_\-\s]*(\d+)[_\-\s]*(?:exp|plan|set|cmd)/i);if(m){y1Exp[(+m[1])-1]=ci;return;}
    m=c.match(/^(?:Y2|LeafB|BankB)[_\-\s]*(\d+)$/i);if(m){y2Act[(+m[1])-1]=ci;return;}
    m=c.match(/^(?:Y2|LeafB|BankB)[_\-\s]*(\d+)[_\-\s]*(?:exp|plan|set|cmd)/i);if(m){y2Exp[(+m[1])-1]=ci;return;}
  });
  const rows=[];
  for(let i=hdrIdx+1;i<lines.length;i++){
    const p=lines[i].split(delim);
    if(p.length<Math.min(cols.length,5))continue;
    const nums=p.map(x=>{const v=parseFloat(x);return Number.isFinite(v)?v:0;});
    rows.push(nums);
  }
  if(!rows.length)throw new Error('Elekta .trf veri satırı bulunamadı');
  const nPairs=Math.max(y1Act.filter(x=>x!=null).length,y2Act.filter(x=>x!=null).length);
  return summarizeLogSnapshots({
    name,vendor:'Elekta Linac Log (.trf)',dtMs:40,numSnapshots:rows.length,numSubbeams:1,
    mlcName:nPairs===80?'Agility 160 (80 çift)':`${nPairs} çift MLC`,
    nPairs,
    getGantry:gActI>=0?s=>{const a=rows[s][gActI];return [gExpI>=0?rows[s][gExpI]:a,a];}:null,
    getColl:cActI>=0?s=>{const a=rows[s][cActI];return [cExpI>=0?rows[s][cExpI]:a,a];}:null,
    getMU:muActI>=0?s=>{const a=rows[s][muActI];return [muExpI>=0?rows[s][muExpI]:a,a];}:null,
    getHold:null,
    getLeafA:nPairs?(s,p)=>{const ai=y1Act[p],ei=y1Exp[p];if(ai==null)return [0,0];const a=rows[s][ai];const e=ei!=null?rows[s][ei]:a;return [e,a];}:null,
    getLeafB:y2Act.some(x=>x!=null)?(s,p)=>{const ai=y2Act[p],ei=y2Exp[p];if(ai==null)return [0,0];const a=rows[s][ai];const e=ei!=null?rows[s][ei]:a;return [e,a];}:null
  });
}
function summarizeLogSnapshots(cfg){
  const N=cfg.numSnapshots,P=cfg.nPairs||0;
  const rmsA=new Float32Array(P),maxA=new Float32Array(P),rmsB=new Float32Array(P),maxB=new Float32Array(P);
  const cntA=new Uint32Array(P),cntB=new Uint32Array(P);
  /* 2B Akı (Fluence) ızgarası: X = [-100..+100 mm] -> 120 bin, Y = P yaprak çifti */
  const FW=120,FH=Math.max(1,P),fluExp=new Float32Array(FW*FH),fluAct=new Float32Array(FW*FH);
  const xMin=-100,xMax=100,dx=(xMax-xMin)/FW;
  let gSq=0,gMax=0,gN=0,cSq=0,cMax=0,cN=0,muSq=0,muMax=0,holdCnt=0;
  let gStart=null,gEnd=null,coll0=null,muTotExp=0,muTotAct=0;
  const traceG=[],traceMU=[],traceErr=[];
  const allAbsErr=[];
  let prevMuExp=0,prevMuAct=0;
  const stepTrace=Math.max(1,Math.floor(N/300));
  for(let s=0;s<N;s++){
    let dMuExp=1/N,dMuAct=1/N,beamOn=true;
    if(cfg.getMU){
      const [me,ma]=cfg.getMU(s);
      if(s===0){prevMuExp=me;prevMuAct=ma;}
      dMuExp=Math.max(0,me-prevMuExp);dMuAct=Math.max(0,ma-prevMuAct);
      prevMuExp=me;prevMuAct=ma;muTotExp=Math.max(muTotExp,me);muTotAct=Math.max(muTotAct,ma);
      const em=Math.abs(ma-me);muSq+=em*em;if(em>muMax)muMax=em;
      beamOn=dMuExp>1e-5||dMuAct>1e-5||s===0;
    }
    if(cfg.getHold){const h=cfg.getHold(s);if(h>0)holdCnt++;if(h===2)beamOn=false;}
    let ga=0;
    if(cfg.getGantry){
      const [ge,gac]=cfg.getGantry(s);ga=gac;
      if(gStart==null)gStart=gac;gEnd=gac;
      let eg=Math.abs(gac-ge);if(eg>180)eg=Math.abs(eg-360);
      gSq+=eg*eg;if(eg>gMax)gMax=eg;gN++;
    }
    if(cfg.getColl){
      const [ce,ca]=cfg.getColl(s);if(coll0==null)coll0=ca;
      let ec=Math.abs(ca-ce);if(ec>180)ec=Math.abs(ec-360);
      cSq+=ec*ec;if(ec>cMax)cMax=ec;cN++;
    }
    let snapMaxErr=0;
    for(let p=0;p<P;p++){
      let aExp=-20,aAct=-20,bExp=20,bAct=20;
      if(cfg.getLeafA){
        const [ea,aa]=cfg.getLeafA(s,p);aExp=ea;aAct=aa;
        if(beamOn){
          const err=Math.abs(aa-ea);
          rmsA[p]+=err*err;if(err>maxA[p])maxA[p]=err;cntA[p]++;
          if(err>snapMaxErr)snapMaxErr=err;
          if(s%2===0)allAbsErr.push(err);
        }
      }
      if(cfg.getLeafB){
        const [eb,ab]=cfg.getLeafB(s,p);bExp=eb;bAct=ab;
        if(beamOn){
          const err=Math.abs(ab-eb);
          rmsB[p]+=err*err;if(err>maxB[p])maxB[p]=err;cntB[p]++;
          if(err>snapMaxErr)snapMaxErr=err;
          if(s%2===0)allAbsErr.push(err);
        }
      }else{
        /* tek banka Dynalog ise açıklığı simetrik göster */
        bExp=Math.max(aExp+10,30);bAct=Math.max(aAct+10,30);
      }
      /* 2B MU ağırlıklı açıklık entegrasyonu: VOSTL'de Bank A ve Bank B karşıt yönlü olabilir -> [-a, +b] ya da [min,max] */
      if(P>0&&(dMuExp>0||dMuAct>0)){
        /* Varian VOSTL: Bank B ve Bank A kendi tarafındaki konumu (+ uzama / - geri çekilme) ya da koordinat olarak tutabilir */
        const loE=cfg.getLeafB?(aExp<=bExp?aExp:-bExp):aExp;
        const hiE=cfg.getLeafB?(aExp<=bExp?bExp:aExp):bExp;
        const loA=cfg.getLeafB?(aAct<=bAct?aAct:-bAct):aAct;
        const hiA=cfg.getLeafB?(aAct<=bAct?bAct:aAct):bAct;
        if(hiE-loE>0.2&&dMuExp>0){
          const i0=clamp(Math.floor((loE-xMin)/dx),0,FW-1),i1=clamp(Math.ceil((hiE-xMin)/dx),0,FW-1);
          for(let xi=i0;xi<=i1;xi++)fluExp[p*FW+xi]+=dMuExp;
        }
        if(hiA-loA>0.2&&dMuAct>0){
          const i0=clamp(Math.floor((loA-xMin)/dx),0,FW-1),i1=clamp(Math.ceil((hiA-xMin)/dx),0,FW-1);
          for(let xi=i0;xi<=i1;xi++)fluAct[p*FW+xi]+=dMuAct;
        }
      }
    }
    if(s%stepTrace===0||s===N-1){traceG.push(ga);traceMU.push(prevMuAct);traceErr.push(snapMaxErr);}
  }
  let worstRms=0,worstMax=0,worstLeaf=1;
  for(let p=0;p<P;p++){
    rmsA[p]=cntA[p]?Math.sqrt(rmsA[p]/cntA[p]):0;
    rmsB[p]=cntB[p]?Math.sqrt(rmsB[p]/cntB[p]):0;
    const r=Math.max(rmsA[p],rmsB[p]),m=Math.max(maxA[p],maxB[p]);
    if(r>worstRms){worstRms=r;worstLeaf=p+1;}
    if(m>worstMax)worstMax=m;
  }
  allAbsErr.sort((a,b)=>a-b);
  const p95=allAbsErr.length?allAbsErr[Math.min(allAbsErr.length-1,Math.floor(allAbsErr.length*0.95))]:0;
  /* 2B Akı (Fluence) Gamma (2% / 2 mm, %10 eşik) */
  let fMax=0;for(let i=0;i<fluExp.length;i++)if(fluExp[i]>fMax)fMax=fluExp[i];
  let gPass=0,gTot=0;
  const gammaMap=new Float32Array(FW*FH);
  if(fMax>0){
    const dd=0.02*fMax,dta=2.0,py=P>40?5:10;
    const rx=Math.ceil(dta/dx)+1,ry=Math.ceil(dta/py)+1;
    for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){
      const ref=fluExp[y*FW+x];
      if(ref<0.1*fMax){gammaMap[y*FW+x]=-1;continue;}
      let best=1e9;
      for(let yy=Math.max(0,y-ry);yy<=Math.min(FH-1,y+ry);yy++){
        const dyMm=(yy-y)*py;
        for(let xx=Math.max(0,x-rx);xx<=Math.min(FW-1,x+rx);xx++){
          const dxMm=(xx-x)*dx;
          const dist2=(dxMm*dxMm+dyMm*dyMm)/(dta*dta);
          if(dist2>=best)continue;
          const dv=fluAct[yy*FW+xx]-ref;
          const g2=dist2+(dv*dv)/(dd*dd);
          if(g2<best)best=g2;
        }
      }
      const gm=Math.sqrt(best);
      gammaMap[y*FW+x]=gm;gTot++;if(gm<=1)gPass++;
    }
  }
  return {
    name:cfg.name,vendor:cfg.vendor,mlcName:cfg.mlcName,dtMs:cfg.dtMs,numSnapshots:N,numSubbeams:cfg.numSubbeams||1,
    nPairs:P,singleBank:cfg.singleBank||'',rmsA,maxA,rmsB,maxB,
    worstRms,worstMax,worstLeaf,p95,
    gantryRms:gN?Math.sqrt(gSq/gN):0,gantryMax:gMax,gStart,gEnd,
    collRms:cN?Math.sqrt(cSq/cN):0,collMax:cMax,coll0,
    muRms:Math.sqrt(muSq/Math.max(1,N)),muMax,muTotExp,muTotAct,holdCnt,
    fluExp,fluAct,gammaMap,FW,FH,fMax,gammaPassPct:gTot?(gPass/gTot*100):100,
    traceG,traceMU,traceErr
  };
}
function parseLinacLog(name,buf){
  const u8=new Uint8Array(buf,0,Math.min(8,buf.byteLength));
  if(u8.length>=5&&String.fromCharCode(u8[0],u8[1],u8[2],u8[3],u8[4])==='VOSTL')return parseVostlBin(name,buf);
  if(/\.trf$/i.test(name))return parseElektaTrf(name,buf);
  return parseDynalogDlg(name,buf);
}
function linacLogAdd(name,buf){
  try{
    const lg=parseLinacLog(name,buf);
    const ex=S.linacLogs.findIndex(x=>x.name===name);
    if(ex>=0)S.linacLogs[ex]=lg;else S.linacLogs.push(lg);
    return true;
  }catch(err){setStatus(`Linac log okunamadı (${name}): ${err.message}`,true);return false;}
}
function makeSynthVostlBuf(){
  /* Gerçek ikili VOSTL v4.0 Trajectory Log (60 çift Millennium 120 MLC, 250 anlık görüntü, 20 ms, VMAT arkı) */
  const numAxes=5,axisEnums=[0,1,40,41,50],samplesPerAxis=[1,1,1,1,122];
  const totalSamples=126,numSnapshots=250,headerSize=1024,subbeamSize=560;
  const floatsPerSnap=totalSamples*2,dataStart=headerSize+subbeamSize;
  const buf=new ArrayBuffer(dataStart+numSnapshots*floatsPerSnap*4);
  const u8=new Uint8Array(buf),dv=new DataView(buf);
  'VOSTL'.split('').forEach((c,i)=>u8[i]=c.charCodeAt(0));
  '4.0'.split('').forEach((c,i)=>u8[16+i]=c.charCodeAt(0));
  dv.setInt32(32,headerSize,true);dv.setInt32(36,20,true);dv.setInt32(40,numAxes,true);
  axisEnums.forEach((v,i)=>dv.setInt32(44+i*4,v,true));
  samplesPerAxis.forEach((v,i)=>dv.setInt32(44+numAxes*4+i*4,v,true));
  const mOff=44+numAxes*8;
  dv.setInt32(mOff,2,true);dv.setInt32(mOff+4,1,true);dv.setInt32(mOff+8,0,true);
  dv.setInt32(mOff+12,numSnapshots,true);dv.setInt32(mOff+16,2,true);
  const fl=new Float32Array(buf,dataStart,numSnapshots*floatsPerSnap);
  for(let s=0;s<numSnapshots;s++){
    const t=s/(numSnapshots-1),base=s*floatsPerSnap;
    /* Coll = 15° */
    fl[base]=15.0;fl[base+1]=15.0+0.02*Math.sin(s*0.2);
    /* Gantry 181° -> 179° CW */
    const gExp=(181+t*358)%360,gAct=(gExp+0.08*Math.sin(s*0.15)+360)%360;
    fl[base+2]=gExp;fl[base+3]=gAct;
    /* MU 0 -> 420 MU */
    const muE=t*420,muA=Math.max(0,muE+0.12*Math.sin(s*0.19));
    fl[base+4]=muE;fl[base+5]=muA;
    /* BeamHold = 0 */
    fl[base+6]=0;fl[base+7]=0;
    /* MLC Carriages (cm) */
    fl[base+8]=0;fl[base+9]=0;fl[base+10]=0;fl[base+11]=0;
    for(let p=0;p<60;p++){
      const yNorm=(p-29.5)/30;
      const env=Math.max(0,1-yNorm*yNorm*1.25);
      const centerCm=2.2*Math.sin(t*Math.PI*2+yNorm*1.4)*env;
      const halfGapCm=0.4+2.8*env*(0.55+0.45*Math.cos(t*Math.PI*3-p*0.08));
      const aCm=centerCm-halfGapCm,bCm=centerCm+halfGapCm;
      /* gerçekçi ~0.015 cm (0.15 mm) gecikme hatası */
      const lagA=0.016*Math.cos(t*Math.PI*2+p*0.17)*env;
      const lagB=0.018*Math.sin(t*Math.PI*3+p*0.13)*env;
      const oA=base+12+p*2,oB=base+12+(60+p)*2;
      fl[oA]=aCm;fl[oA+1]=aCm+lagA;
      fl[oB]=bCm;fl[oB+1]=bCm+lagB;
    }
  }
  return buf;
}
function linacLogWin(){
  const w=mkWin('linacLogWin',TX('Linac Log Analizi (Trajectory Log .bin · Dynalog .dlg · Elekta .trf)'),960);
  w.querySelector('h2').textContent=TX('Linac Log Analizi (Varian Trajectory Log · Dynalog · Elekta TRF)');
  w.querySelector('.sub').textContent=TX('AAPM TG-142 / TG-218 MLC yaprak RMS & maks hata, gantri/kolimatör/MU takibi, RTPLAN çapraz kontrol ve 2B akı (fluence) gamma');
  const wb=w.querySelector('.wbody');
  let curIdx=Math.max(0,S.linacLogs.length-1),viewMode='rms';
  const render=()=>{
    const has=S.linacLogs.length>0;
    if(curIdx>=S.linacLogs.length)curIdx=Math.max(0,S.linacLogs.length-1);
    const L=has?S.linacLogs[curIdx]:null;
    /* Yüklü RTPLAN ile çapraz doğrulama */
    let planMatchHtml='';
    if(L&&S.rt&&S.rt.plans&&S.rt.plans.length){
      let bestB=null,bestP=null,bestD=1e9;
      S.rt.plans.forEach(p=>(p.beams||[]).forEach(b=>{
        if(b.mu!=null&&L.muTotExp>0){
          const d=Math.abs(b.mu-L.muTotExp);
          if(d<bestD){bestD=d;bestB=b;bestP=p;}
        }
      }));
      if(bestB){
        const dMu=Math.abs((bestB.mu||0)-L.muTotAct);
        const okMu=dMu<=Math.max(1.0,0.01*(bestB.mu||1));
        planMatchHtml=`<div style="margin:6px 0;padding:6px 10px;border-radius:6px;border:1px solid var(--line);background:rgba(76,194,176,.08);font-size:12px"><b>${esc(TX('RTPLAN Çapraz Kontrol'))}:</b> ${esc(bestP.label)} → <b>${esc(bestB.name)}</b> · Plan MU: <b>${(bestB.mu||0).toFixed(1)}</b> vs Log MU: <b>${L.muTotAct.toFixed(1)}</b> (<span style="color:${okMu?'#4ade80':'#f59e0b'}">Δ ${dMu.toFixed(2)} MU</span>)${bestB.gantry!=null?` · Plan Gantri: ${bestB.gantry.toFixed(1)}°${bestB.gantryEnd!=null?'→'+bestB.gantryEnd.toFixed(1)+'°':''} vs Log: ${(L.gStart??0).toFixed(1)}°→${(L.gEnd??0).toFixed(1)}°`:''}</div>`;
      }
    }
    const passRms=L?L.worstRms<=0.5:true,passG=L?L.gantryMax<=0.5:true,passFl=L?L.gammaPassPct>=95:true;
    wb.innerHTML=`
      <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:8px">
        <label class="btn go" style="cursor:pointer">${esc(TX('Log Dosyası Yükle (.bin / .dlg / .trf)'))}<input id="llFileIn" type="file" accept=".bin,.dlg,.trf" multiple hidden></label>
        <button class="btn" id="llDemoBtn" type="button">${esc(TX('Örnek TrueBeam VMAT Logu (.bin) Üret'))}</button>
        ${has?`<select id="llSel" style="flex:1;min-width:180px">${S.linacLogs.map((x,i)=>`<option value="${i}"${i===curIdx?' selected':''}>${esc(x.name)} — ${esc(x.vendor)}</option>`).join('')}</select>
        <button class="btn" id="llCsvBtn" type="button">${esc(TX('CSV İndir'))}</button>`:''}
      </div>
      ${!L?`<p class="hint" style="padding:14px">${esc(TX('Varian TrueBeam Trajectory Log (.bin VOSTL), Clinac Dynalog (.dlg) veya Elekta (.trf) dosyasını sürükleyip bırakın ya da yukarıdan seçin. Hemen denemek için Örnek TrueBeam VMAT Logu düğmesine basabilirsiniz.'))}</p>`:`
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:6px;margin-bottom:8px;font-size:12px">
        <div style="padding:7px 9px;border:1px solid var(--line);border-radius:6px">
          <div style="color:var(--mute)">${esc(TX('Maks Yaprak RMS'))}</div>
          <div style="font-size:16px;font-weight:700;color:${passRms?'#4ade80':'#ff6b6b'}">${L.worstRms.toFixed(3)} mm <span style="font-size:11px">(${passRms?esc(TX('GEÇTİ ≤0.5')):'UYARI'})</span></div>
          <div style="color:var(--mute);font-size:11px">${esc(TX('Yaprak'))} #${L.worstLeaf} · P95: ${L.p95.toFixed(3)} mm</div>
        </div>
        <div style="padding:7px 9px;border:1px solid var(--line);border-radius:6px">
          <div style="color:var(--mute)">${esc(TX('Maks Anlık Yaprak Hatası'))}</div>
          <div style="font-size:16px;font-weight:700;color:${L.worstMax<=1.5?'#4ade80':'#f59e0b'}">${L.worstMax.toFixed(3)} mm</div>
          <div style="color:var(--mute);font-size:11px">${esc(L.mlcName)} · ${L.numSnapshots} örnek (${L.dtMs} ms)</div>
        </div>
        <div style="padding:7px 9px;border:1px solid var(--line);border-radius:6px">
          <div style="color:var(--mute)">${esc(TX('Gantri & Kolimatör'))}</div>
          <div style="font-size:16px;font-weight:700;color:${passG?'#4ade80':'#f59e0b'}">RMS ${L.gantryRms.toFixed(3)}° · Max ${L.gantryMax.toFixed(2)}°</div>
          <div style="color:var(--mute);font-size:11px">Coll RMS ${L.collRms.toFixed(3)}° · Hold: ${L.holdCnt}</div>
        </div>
        <div style="padding:7px 9px;border:1px solid var(--line);border-radius:6px">
          <div style="color:var(--mute)">${esc(TX('2B Akı Gamma (2%/2mm)'))}</div>
          <div style="font-size:16px;font-weight:700;color:${passFl?'#4ade80':'#ff6b6b'}">%${L.gammaPassPct.toFixed(1)}</div>
          <div style="color:var(--mute);font-size:11px">MU: ${L.muTotAct.toFixed(1)} / ${L.muTotExp.toFixed(1)}</div>
        </div>
      </div>
      ${planMatchHtml}
      <div class="row" style="gap:5px;margin-bottom:6px">
        <button type="button" class="btn${viewMode==='rms'?' go':''}" data-lvm="rms">${esc(TX('Yaprak RMS & Maks Hata'))}</button>
        <button type="button" class="btn${viewMode==='flu'?' go':''}" data-lvm="flu">${esc(TX('2B Beklenen / Gerçek Akı & Gamma'))}</button>
        <button type="button" class="btn${viewMode==='trc'?' go':''}" data-lvm="trc">${esc(TX('Zaman Serisi (Gantri · MU · Hata)'))}</button>
      </div>
      <canvas id="llCv" width="900" height="300" style="width:100%;height:auto;background:#070a0d;border:1px solid var(--line);border-radius:6px"></canvas>
      `}
    `;
    wb.querySelector('#llFileIn').onchange=async e=>{
      for(const f of e.target.files)linacLogAdd(f.name,await readFileBuf(f));
      curIdx=S.linacLogs.length-1;render();
    };
    wb.querySelector('#llDemoBtn').onclick=()=>{
      linacLogAdd('TrueBeam_VMAT_Arc1_Sample.bin',makeSynthVostlBuf());
      curIdx=S.linacLogs.length-1;render();
    };
    if(!L)return;
    wb.querySelector('#llSel').onchange=e=>{curIdx=+e.target.value;render();};
    wb.querySelectorAll('[data-lvm]').forEach(b=>b.onclick=()=>{viewMode=b.dataset.lvm;render();});
    wb.querySelector('#llCsvBtn').onclick=()=>{
      const rows=['LeafPair,BankA_RMS_mm,BankA_Max_mm,BankB_RMS_mm,BankB_Max_mm'];
      for(let p=0;p<L.nPairs;p++)rows.push(`${p+1},${L.rmsA[p].toFixed(4)},${L.maxA[p].toFixed(4)},${L.rmsB[p].toFixed(4)},${L.maxB[p].toFixed(4)}`);
      const blob=new Blob([rows.join('\n')],{type:'text/csv'});
      download(URL.createObjectURL(blob),`${L.name.replace(/\.[^.]+$/,'')}_MLC_QA.csv`);
    };
    drawLinacLogCanvas(wb.querySelector('#llCv'),L,viewMode);
  };
  w._redraw=render;
  render();w.hidden=false;
}
function drawLinacLogCanvas(cv,L,mode){
  if(!cv||!L)return;
  const ctx=cv.getContext('2d'),W=cv.width,H=cv.height;
  ctx.fillStyle='#070a0d';ctx.fillRect(0,0,W,H);
  ctx.font='12px "IBM Plex Mono",monospace';
  if(mode==='rms'){
    const padL=52,padR=18,padT=26,padB=34,pw=W-padL-padR,ph=H-padT-padB;
    const P=Math.max(1,L.nPairs);
    const yMax=Math.max(0.6,L.worstRms*1.35,L.worstMax*1.05);
    /* 0.5 mm TG-142 tolerans çizgisi */
    const yTol=padT+ph*(1-0.5/yMax);
    ctx.strokeStyle='#1f2937';ctx.lineWidth=1;
    for(let k=0;k<=4;k++){
      const v=yMax*k/4,yy=padT+ph*(1-k/4);
      ctx.beginPath();ctx.moveTo(padL,yy);ctx.lineTo(W-padR,yy);ctx.stroke();
      ctx.fillStyle='#94a3b8';ctx.textAlign='right';ctx.fillText(v.toFixed(2),padL-6,yy+4);
    }
    if(0.5<=yMax){
      ctx.save();ctx.strokeStyle='#f59e0b';ctx.setLineDash([5,4]);
      ctx.beginPath();ctx.moveTo(padL,yTol);ctx.lineTo(W-padR,yTol);ctx.stroke();
      ctx.fillStyle='#f59e0b';ctx.textAlign='left';ctx.fillText('TG-142 RMS 0.50 mm',padL+6,yTol-5);
      ctx.restore();
    }
    const bw=pw/P;
    for(let p=0;p<P;p++){
      const x=padL+p*bw;
      const hA=(L.rmsA[p]/yMax)*ph,hB=(L.rmsB[p]/yMax)*ph;
      ctx.fillStyle='#4cc2b0';ctx.fillRect(x+0.5,padT+ph-hA,Math.max(1,bw*0.44),hA);
      ctx.fillStyle='#60a5fa';ctx.fillRect(x+bw*0.48,padT+ph-hB,Math.max(1,bw*0.44),hB);
      const mY=padT+ph-(Math.max(L.maxA[p],L.maxB[p])/yMax)*ph;
      ctx.fillStyle='#f472b6';ctx.fillRect(x+bw*0.2,mY-1.5,Math.max(1.5,bw*0.6),2.5);
    }
    ctx.fillStyle='#cbd5e1';ctx.textAlign='left';
    ctx.fillText('■ Bank A RMS (mm)   ■ Bank B RMS (mm)   ▬ Maks Anlık Hata (mm)',padL,16);
    ctx.textAlign='center';
    for(let p=0;p<P;p+=Math.max(1,Math.round(P/12)))ctx.fillText(String(p+1),padL+(p+.5)*bw,H-10);
  }else if(mode==='flu'){
    const panels=[
      {title:TX('Beklenen Akı (MU)'),arr:L.fluExp,kind:'flu'},
      {title:TX('Gerçek Akı (MU)'),arr:L.fluAct,kind:'flu'},
      {title:`Gamma (2%/2mm) · %${L.gammaPassPct.toFixed(1)}`,arr:L.gammaMap,kind:'gam'}
    ];
    const pw=Math.floor((W-48)/3),ph=H-48,cm=getCmap('fire');
    panels.forEach((pn,pi)=>{
      const ox=12+pi*(pw+12),oy=28;
      const off=document.createElement('canvas');off.width=L.FW;off.height=L.FH;
      const octx=off.getContext('2d'),im=octx.createImageData(L.FW,L.FH),u32=new Uint32Array(im.data.buffer);
      for(let i=0;i<L.FW*L.FH;i++){
        if(pn.kind==='flu'){
          const t=L.fMax>0?clamp(Math.round(pn.arr[i]/L.fMax*255),0,255):0;
          u32[i]=cm[t];
        }else{
          const g=pn.arr[i];
          if(g<0)u32[i]=0xFF0B0F14;
          else if(g<=0.5)u32[i]=0xFF4ADE80;
          else if(g<=1.0)u32[i]=0xFF38BDF8;
          else u32[i]=0xFF4444EF;
        }
      }
      octx.putImageData(im,0,0);
      ctx.imageSmoothingEnabled=true;ctx.drawImage(off,ox,oy,pw,ph);
      ctx.strokeStyle='#263241';ctx.strokeRect(ox,oy,pw,ph);
      ctx.fillStyle='#e2e8f0';ctx.textAlign='center';ctx.fillText(pn.title,ox+pw/2,18);
    });
  }else{
    const padL=52,padR=20,padT=24,padB=28,pw=W-padL-padR,ph=H-padT-padB;
    const n=Math.max(2,L.traceG.length);
    const plot=(arr,minV,maxV,col)=>{
      ctx.strokeStyle=col;ctx.lineWidth=1.8;ctx.beginPath();
      arr.forEach((v,i)=>{
        const x=padL+(i/(n-1))*pw,y=padT+ph*(1-(v-minV)/Math.max(1e-6,maxV-minV));
        i?ctx.lineTo(x,y):ctx.moveTo(x,y);
      });
      ctx.stroke();
    };
    ctx.strokeStyle='#1f2937';ctx.strokeRect(padL,padT,pw,ph);
    plot(L.traceG,0,360,'#4cc2b0');
    plot(L.traceMU,0,Math.max(1,L.muTotAct,L.muTotExp),'#f59e0b');
    plot(L.traceErr,0,Math.max(0.5,L.worstMax*1.1),'#f472b6');
    ctx.fillStyle='#4cc2b0';ctx.textAlign='left';ctx.fillText('▬ Gantri (0–360°)',padL,16);
    ctx.fillStyle='#f59e0b';ctx.fillText(`▬ Kümülatif MU (0–${L.muTotAct.toFixed(0)})`,padL+180,16);
    ctx.fillStyle='#f472b6';ctx.fillText(`▬ Anlık Maks MLC Hatası (0–${Math.max(0.5,L.worstMax).toFixed(2)} mm)`,padL+390,16);
  }
}

/* =========================================================================
   5.2) TG-142 LİNAC & CATPHAN BT FİZİK KALİTE KONTROL PAKETİ (tg142Win)
   ========================================================================= */
function sliceTagNum(vol,k,tag,def){
  const m=vol&&vol.sliceTags&&vol.sliceTags[k];
  if(!m||!m.get)return def;
  const e=m.get(tag);
  const v=e&&e.v&&e.v[0]!=null?parseFloat(e.v[0]):NaN;
  return Number.isFinite(v)?v:def;
}
function sliceIsoPs(vol,k){
  const sid=sliceTagNum(vol,k,0x30020026,0),sad=sliceTagNum(vol,k,0x30020022,1000);
  const e=vol.sliceTags&&vol.sliceTags[k]&&vol.sliceTags[k].get(0x30020011);
  let px=vol.sx||1,py=vol.sy||1;
  if(e&&e.v&&e.v.length>=1){const a=parseFloat(e.v[0]),b=parseFloat(e.v[1]??e.v[0]);if(a>0){px=a;py=b>0?b:a;}}
  const scale=(sid>400&&sad>400)?(sad/sid):1;
  return [px*scale,py*scale];
}
function analyzeWinstonLutz(vol,gantryOverrides){
  const {nx,ny,nz,data,slope,icpt}=vol,nxy=nx*ny;
  const frames=[];
  for(let k=0;k<nz;k++){
    const [psx,psy]=sliceIsoPs(vol,k);
    const gAng=(gantryOverrides&&Number.isFinite(gantryOverrides[k]))?gantryOverrides[k]:sliceTagNum(vol,k,0x300A011E,[0,90,180,270,45,135,225,315][k%8]);
    const cAng=sliceTagNum(vol,k,0x300A0120,0),couchAng=sliceTagNum(vol,k,0x300A0122,0);
    const base=k*nxy;
    /* köşe arka plan ve merkez tepe/çukur yönünü otomatik tanı (EPID'de açık alan yüksek veya ters çevrilmiş olabilir) */
    let bg=0,bgN=0,mn=Infinity,mx=-Infinity;
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      const v=data[base+y*nx+x]*slope+icpt;
      if(v<mn)mn=v;if(v>mx)mx=v;
      if(x<6||x>=nx-6||y<6||y>=ny-6){bg+=v;bgN++;}
    }
    bg/=Math.max(1,bgN);
    const hiField=Math.abs(mx-bg)>=Math.abs(mn-bg);
    const norm=v=>hiField?(v-bg)/Math.max(1e-6,mx-bg):(bg-v)/Math.max(1e-6,bg-mn);
    /* %50 alan eşiği ile radyasyon alanı ağırlık merkezi */
    let fx=0,fy=0,fw=0,x0=nx,x1=0,y0=ny,y1=0;
    for(let y=2;y<ny-2;y++)for(let x=2;x<nx-2;x++){
      const nv=norm(data[base+y*nx+x]*slope+icpt);
      if(nv>=0.5){
        fx+=x*nv;fy+=y*nv;fw+=nv;
        if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      }
    }
    if(!fw){fx=nx/2;fy=ny/2;x0=nx*0.35;x1=nx*0.65;y0=ny*0.35;y1=ny*0.65;}
    else{fx/=fw;fy/=fw;}
    /* Alan merkezi çevresinde (±%30 alan genişliği) tungsten BB (alan içi atenüasyon çukuru) alt-piksel merkezi */
    const rx=Math.max(4,Math.round((x1-x0)*0.30)),ry=Math.max(4,Math.round((y1-y0)*0.30));
    const cxI=Math.round(fx),cyI=Math.round(fy);
    let fieldPlateau=0,fpN=0;
    for(let y=Math.max(2,cyI-ry);y<=Math.min(ny-3,cyI+ry);y++)for(let x=Math.max(2,cxI-rx);x<=Math.min(nx-3,cxI+rx);x++){
      const d=Math.hypot(x-fx,y-fy);
      if(d>rx*0.55&&d<rx*0.95){fieldPlateau+=norm(data[base+y*nx+x]*slope+icpt);fpN++;}
    }
    fieldPlateau=fpN?fieldPlateau/fpN:0.9;
    let bx=0,by=0,bw=0;
    for(let y=Math.max(2,cyI-ry);y<=Math.min(ny-3,cyI+ry);y++)for(let x=Math.max(2,cxI-rx);x<=Math.min(nx-3,cxI+rx);x++){
      if(Math.hypot(x-fx,y-fy)>Math.max(rx,ry)*0.65)continue;
      const nv=norm(data[base+y*nx+x]*slope+icpt);
      const dip=fieldPlateau-nv;
      if(dip>0.06){const w2=dip*dip;bx+=x*w2;by+=y*w2;bw+=w2;}
    }
    if(bw>0){bx/=bw;by/=bw;}else{bx=fx;by=fy;}
    const du=(fx-bx)*psx,dv=(fy-by)*psy,dr=Math.hypot(du,dv);
    frames.push({k,gantry:gAng,coll:cAng,couch:couchAng,fx,fy,bx,by,du,dv,dr,psx,psy,x0,x1,y0,y1});
  }
  /* 3B en küçük kareler izomerkez kayması (ΔX_lat, ΔY_lng, ΔZ_vrt):
     Masa=0 için du(G) ≈ ΔX*cos(G) + ΔZ*sin(G), dv(G) ≈ -ΔY */
  let sCC=0,sSS=0,sCS=0,rC=0,rS=0,sumV=0;
  frames.forEach(f=>{
    const rad=f.gantry*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
    sCC+=c*c;sSS+=s*s;sCS+=c*s;rC+=c*f.du;rS+=s*f.du;sumV+=-f.dv;
  });
  const det=sCC*sSS-sCS*sCS;
  const dX=Math.abs(det)>1e-6?(rC*sSS-rS*sCS)/det:0;
  const dZ=Math.abs(det)>1e-6?(sCC*rS-sCS*rC)/det:0;
  const dY=frames.length?sumV/frames.length:0;
  const max2D=frames.reduce((a,f)=>Math.max(a,f.dr),0);
  const mean2D=frames.length?frames.reduce((a,f)=>a+f.dr,0)/frames.length:0;
  return {frames,dX,dY,dZ,mag3D:Math.hypot(dX,dY,dZ),max2D,mean2D};
}
function analyzePicketFence(vol,k){
  const {nx,ny,data,slope,icpt}=vol,[psx,psy]=sliceIsoPs(vol,k),base=k*nx*ny;
  /* yatay ortalama profil ile dikey picket tepelerini bul */
  const colProf=new Float32Array(nx);
  const yA=Math.floor(ny*0.15),yB=Math.ceil(ny*0.85);
  let mn=Infinity,mx=-Infinity;
  for(let x=0;x<nx;x++){
    let s=0;for(let y=yA;y<yB;y++)s+=data[base+y*nx+x]*slope+icpt;
    colProf[x]=s/Math.max(1,yB-yA);
    if(colProf[x]<mn)mn=colProf[x];if(colProf[x]>mx)mx=colProf[x];
  }
  const mid=(mn+mx)/2;
  /* kenarlardan yüksek mi düşük mü kontrol et */
  const edgeMean=(colProf[2]+colProf[nx-3])/2;
  const inv=Math.abs(mn-edgeMean)>Math.abs(mx-edgeMean);
  const sig=new Float32Array(nx);
  for(let x=0;x<nx;x++)sig[x]=inv?(mx-colProf[x])/(mx-mn||1):(colProf[x]-mn)/(mx-mn||1);
  const peaks=[];
  const minSep=Math.max(6,Math.round(8/psx));
  for(let x=4;x<nx-4;x++){
    if(sig[x]>0.38&&sig[x]>=sig[x-1]&&sig[x]>=sig[x+1]){
      if(!peaks.length||x-peaks[peaks.length-1].x>=minSep)peaks.push({x,v:sig[x]});
      else if(sig[x]>peaks[peaks.length-1].v)peaks[peaks.length-1]={x,v:sig[x]};
    }
  }
  /* HD120 (2.5 mm) ve Millennium 120 (5 mm) yapraklarını birlikte ayırabilmek için ~2.5 mm izomerkez adımı */
  const nLeaves=Math.min(60,Math.max(16,Math.floor((yB-yA)/Math.max(2,Math.round(2.5/psy)))));
  const bandH=(yB-yA)/nLeaves;
  const pickets=peaks.map(pk=>{
    const win=Math.max(4,Math.round(6/psx));
    const leaves=[];
    for(let li=0;li<nLeaves;li++){
      const r0=Math.floor(yA+li*bandH),r1=Math.max(r0+1,Math.floor(yA+(li+1)*bandH));
      let locMn=Infinity,locMx=-Infinity;
      const prof=[];
      for(let xx=Math.max(0,pk.x-win);xx<=Math.min(nx-1,pk.x+win);xx++){
        let s=0;for(let y=r0;y<r1;y++)s+=data[base+y*nx+xx]*slope+icpt;
        s/=r1-r0;if(inv)s=mx-s;
        if(s<locMn)locMn=s;if(s>locMx)locMx=s;
        prof.push({x:xx,v:s});
      }
      const thr=(locMn+locMx)/2;
      let wx=0,ww=0,lx=prof[0].x,rx2=prof[prof.length-1].x;
      for(let i=0;i<prof.length;i++){
        const w=Math.max(0,prof[i].v-thr);
        wx+=prof[i].x*w;ww+=w;
      }
      const cx=ww>0?wx/ww:pk.x;
      for(let i=0;i<prof.length-1;i++){if(prof[i].v<=thr&&prof[i+1].v>=thr){lx=prof[i].x+(thr-prof[i].v)/Math.max(1e-6,prof[i+1].v-prof[i].v);break;}}
      for(let i=prof.length-1;i>0;i--){if(prof[i].v<=thr&&prof[i-1].v>=thr){rx2=prof[i-1].x+(prof[i-1].v-thr)/Math.max(1e-6,prof[i-1].v-prof[i].v);break;}}
      leaves.push({li,y:(r0+r1)/2,cx,fwhmMm:Math.max(0,(rx2-lx)*psx)});
    }
    /* doğrusal referans çizgisi (cx = a + b*y) */
    let sy=0,sx=0,syy=0,sxy=0;
    leaves.forEach(l=>{sy+=l.y;sx+=l.cx;syy+=l.y*l.y;sxy+=l.y*l.cx;});
    const n=leaves.length,b=(n*sxy-sy*sx)/Math.max(1e-6,n*syy-sy*sy),a=(sx-b*sy)/n;
    const fwhms=leaves.map(l=>l.fwhmMm).slice().sort((p,q)=>p-q),medW=fwhms[fwhms.length>>1]||2;
    leaves.forEach(l=>{l.refX=a+b*l.y;l.errMm=(l.cx-l.refX)*psx;l.gapErrMm=l.fwhmMm-medW;});
    return {x:pk.x,a,b,medW,leaves};
  });
  let maxErr=0,rms=0,cnt=0,failCnt=0;
  pickets.forEach(pk=>pk.leaves.forEach(l=>{
    const ae=Math.abs(l.errMm);if(ae>maxErr)maxErr=ae;rms+=ae*ae;cnt++;if(ae>0.5)failCnt++;
  }));
  return {pickets,nLeaves,psx,psy,maxErr,rms:cnt?Math.sqrt(rms/cnt):0,failCnt,totalTests:cnt};
}
function analyzeStarShot(vol,k){
  const {nx,ny,data,slope,icpt}=vol,[psx,psy]=sliceIsoPs(vol,k),base=k*nx*ny;
  /* merkez bölgesini ağırlık merkeziyle bul */
  let mn=Infinity,mx=-Infinity;
  for(let i=0;i<nx*ny;i++){const v=data[base+i]*slope+icpt;if(v<mn)mn=v;if(v>mx)mx=v;}
  const edge=(data[base+2*nx+2]+data[base+2*nx+nx-3]+data[base+(ny-3)*nx+2])*slope/3+icpt;
  const inv=Math.abs(mn-edge)>Math.abs(mx-edge);
  const val=(x,y)=>{const ix=clamp(Math.round(x),0,nx-1),iy=clamp(Math.round(y),0,ny-1),v=data[base+iy*nx+ix]*slope+icpt;return inv?(mx-v)/(mx-mn||1):(v-mn)/(mx-mn||1);};
  let cx0=nx/2,cy0=ny/2,sw=0,sx=0,sy=0;
  for(let y=Math.floor(ny*0.25);y<Math.ceil(ny*0.75);y++)for(let x=Math.floor(nx*0.25);x<Math.ceil(nx*0.75);x++){
    const v=val(x,y);if(v>0.6){const w=v*v;sx+=x*w;sy+=y*w;sw+=w;}
  }
  if(sw>0){cx0=sx/sw;cy0=sy/sw;}
  /* R1 ve R2 çemberlerinde (360 nokta) açısal profil örnekleyip karşılıklı ışın kollarını bul */
  const R1=Math.min(nx,ny)*0.22,R2=Math.min(nx,ny)*0.36,N=360;
  const ring1=new Float32Array(N),ring2=new Float32Array(N);
  for(let a=0;a<N;a++){
    const th=a*Math.PI/180;
    ring1[a]=val(cx0+R1*Math.cos(th),cy0+R1*Math.sin(th));
    ring2[a]=val(cx0+R2*Math.cos(th),cy0+R2*Math.sin(th));
  }
  const findPeaks=ring=>{
    let rMn=Infinity,rMx=-Infinity;
    for(let a=0;a<N;a++){if(ring[a]<rMn)rMn=ring[a];if(ring[a]>rMx)rMx=ring[a];}
    const rRng=Math.max(1e-6,rMx-rMn);
    const nr=new Float32Array(N);
    for(let a=0;a<N;a++)nr[a]=(ring[a]-rMn)/rRng;
    const out=[];
    for(let a=0;a<N;a++){
      const p=nr[(a-1+N)%N],c=nr[a],n=nr[(a+1)%N];
      if(c>0.35&&c>=p&&c>=n&&(c>p||c>n)){
        const den=(p-2*c+n);
        const da=Math.abs(den)>1e-6?clamp(0.5*(p-n)/den,-0.5,0.5):0;
        const ang=(a+da+N)%N;
        if(!out.length||Math.min(Math.abs(ang-out[out.length-1].ang),360-Math.abs(ang-out[out.length-1].ang))>8)out.push({ang,v:c});
        else if(c>out[out.length-1].v)out[out.length-1]={ang,v:c};
      }
    }
    if(out.length>1&&Math.min(Math.abs(out[0].ang-out[out.length-1].ang),360-Math.abs(out[0].ang-out[out.length-1].ang))<=8){
      if(out[out.length-1].v>out[0].v)out[0]=out[out.length-1];
      out.pop();
    }
    return out;
  };
  const pk2=findPeaks(ring2);
  /* Karşılıklı R2 tepe çiftlerini (θ ve θ+180°) eşleştirerek tam çap boyunca yüksek hassasiyetli ışın doğruları çıkar (0°/360° sınırında kayıp olmaz) */
  const usedPk=new Set(),lines=[];
  for(let i=0;i<pk2.length;i++){
    if(usedPk.has(i))continue;
    const p1=pk2[i],oppAngle=(p1.ang+180)%360;
    let bestJ=-1,bestD=18;
    for(let j=i+1;j<pk2.length;j++){
      if(usedPk.has(j))continue;
      const d=Math.min(Math.abs(pk2[j].ang-oppAngle),360-Math.abs(pk2[j].ang-oppAngle));
      if(d<bestD){bestD=d;bestJ=j;}
    }
    if(bestJ>=0){
      usedPk.add(i);usedPk.add(bestJ);
      const p2=pk2[bestJ],t1=p1.ang*Math.PI/180,t2=p2.ang*Math.PI/180;
      const xA=(cx0+R2*Math.cos(t1))*psx,yA=(cy0+R2*Math.sin(t1))*psy;
      const xB=(cx0+R2*Math.cos(t2))*psx,yB=(cy0+R2*Math.sin(t2))*psy;
      const dx=xB-xA,dy=yB-yA,L=Math.hypot(dx,dy)||1;
      const nxL=-dy/L,nyL=dx/L,dL=nxL*xA+nyL*yA;
      lines.push({nx:nxL,ny:nyL,d:dL,xA:xA/psx,yA:yA/psy,xB:xB/psx,yB:yB/psy,ang:p1.ang<180?p1.ang:(p1.ang-180)});
    }
  }
  lines.sort((a,b)=>a.ang-b.ang);
  /* En küçük teğet çember (minimax): merkez (cx0*psx, cy0*psy) çevresinde ±4 mm hassas ızgara + alt-adım arama */
  let bestX=cx0*psx,bestY=cy0*psy,bestR=lines.length?1e9:0;
  if(lines.length>=2){
    const maxDist=(x,y)=>{let m=0;for(const l of lines){const r=Math.abs(l.nx*x+l.ny*y-l.d);if(r>m)m=r;}return m;};
    for(let step of [0.25,0.04,0.005]){
      const span=step*16,ox=bestX,oy=bestY;
      for(let y=oy-span;y<=oy+span;y+=step)for(let x=ox-span;x<=ox+span;x+=step){
        const r=maxDist(x,y);if(r<bestR){bestR=r;bestX=x;bestY=y;}
      }
    }
  }
  return {lines,cxMm:bestX,cyMm:bestY,cxPx:bestX/psx,cyPx:bestY/psy,radiusMm:bestR,diamMm:bestR*2,psx,psy};
}
function analyzeCatphan(vol,k){
  const {nx,ny,data,slope,icpt,sx,sy}=vol,base=k*nx*ny;
  /* fantom gövdesi (HU > -300) merkez ve yarıçapını bul */
  let sxm=0,sym=0,cnt=0,x0=nx,x1=0,y0=ny,y1=0;
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
    const hu=data[base+y*nx+x]*slope+icpt;
    if(hu>-300){sxm+=x;sym+=y;cnt++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  }
  const cx=cnt?sxm/cnt:nx/2,cy=cnt?sym/cnt:ny/2;
  const Rpx=cnt?Math.min(x1-x0,y1-y0)/2:Math.min(nx,ny)*0.35;
  const roiStats=(rx,ry,radPx)=>{
    const vals=[];
    const r2=radPx*radPx;
    for(let y=Math.max(0,Math.floor(ry-radPx));y<=Math.min(ny-1,Math.ceil(ry+radPx));y++){
      for(let x=Math.max(0,Math.floor(rx-radPx));x<=Math.min(nx-1,Math.ceil(rx+radPx));x++){
        if((x-rx)*(x-rx)+(y-ry)*(y-ry)<=r2)vals.push(data[base+y*nx+x]*slope+icpt);
      }
    }
    if(!vals.length)return {mean:0,sd:0,n:0};
    const mean=vals.reduce((a,b)=>a+b,0)/vals.length;
    const sd=Math.sqrt(vals.reduce((a,b)=>a+(b-mean)*(b-mean),0)/vals.length);
    return {mean,sd,n:vals.length,x:rx,y:ry,r:radPx};
  };
  /* 1) CTP486 5-ROI Tekdüzelik (Merkez + 12, 3, 6, 9 yönleri; kesit CTP404 pin halkası içeriyorsa otomatik temiz iç yarıçapa kayar) */
  const rU=Math.max(3,Rpx*0.09),dUOuter=Rpx*0.58,dUInner=Rpx*0.32;
  const centerSt=roiStats(cx,cy,rU);
  const pickUniRoi=(nm,ux,uy)=>{
    const sOut=roiStats(cx+ux*dUOuter,cy+uy*dUOuter,rU);
    if(sOut.sd>30||Math.abs(sOut.mean-centerSt.mean)>45)return {name:nm,...roiStats(cx+ux*dUInner,cy+uy*dUInner,rU)};
    return {name:nm,...sOut};
  };
  const uniRois=[
    {name:TX('Merkez'),...centerSt},
    pickUniRoi(TX('Üst (12)'),0,-1),
    pickUniRoi(TX('Sağ (3)'),1,0),
    pickUniRoi(TX('Alt (6)'),0,1),
    pickUniRoi(TX('Sol (9)'),-1,0)
  ];
  const cMean=uniRois[0].mean;
  const uiMax=uniRois.slice(1).reduce((m,r)=>Math.max(m,Math.abs(r.mean-cMean)),0);
  /* 2) CTP404 Sensitometri: %58 yarıçap halkasında yüksek/düşük kontrast pinleri otomatik tara + doğrusal regresyon R² */
  const KNOWN_PINS=[
    {name:'Air (-1000)',ref:-1000},{name:'PMP (-200)',ref:-200},{name:'LDPE (-100)',ref:-100},
    {name:'Polystyrene (-35)',ref:-35},{name:'Water (0)',ref:0},{name:'Acrylic (120)',ref:120},
    {name:'Delrin (340)',ref:340},{name:'Teflon (990)',ref:990}
  ];
  /* kesitteki gerçek yerel ekstremumları ve halka örneklerini topla */
  const ringSamples=[];
  const rPin=Math.max(2.5,Rpx*0.045),ringR=Rpx*0.58;
  for(let a=0;a<360;a+=5){
    const th=a*Math.PI/180;
    const st=roiStats(cx+ringR*Math.cos(th),cy+ringR*Math.sin(th),rPin);
    ringSamples.push({...st,ang:a});
  }
  ringSamples.push({...roiStats(cx,cy,rPin),ang:-1});
  /* dış hava örneği */
  ringSamples.push({...roiStats(Math.max(4,cx-Rpx*1.18),Math.max(4,cy),rPin),ang:-2});
  const pins=KNOWN_PINS.map(kp=>{
    let best=ringSamples[0],bd=1e9;
    ringSamples.forEach(rs=>{const d=Math.abs(rs.mean-kp.ref);if(d<bd){bd=d;best=rs;}});
    return {name:kp.name,ref:kp.ref,meas:best.mean,diff:best.mean-kp.ref,ok:Math.abs(best.mean-kp.ref)<=40};
  });
  const usedPins=pins.filter(p=>Math.abs(p.diff)<180);
  let r2=1;
  if(usedPins.length>=3){
    const mxX=usedPins.reduce((a,p)=>a+p.ref,0)/usedPins.length;
    const mxY=usedPins.reduce((a,p)=>a+p.meas,0)/usedPins.length;
    let num=0,denX=0,denY=0;
    usedPins.forEach(p=>{num+=(p.ref-mxX)*(p.meas-mxY);denX+=(p.ref-mxX)**2;denY+=(p.meas-mxY)**2;});
    r2=(denX>0&&denY>0)?(num*num)/(denX*denY):1;
  }
  /* 3) Aşırı-örneklemeli Radyal Kenar ESF -> LSF -> 1B FFT MTF (lp/cm) (fantom dış silindir kenarı: ~3500 çevre pikseli, sıfır pin girişimi) */
  const eRadExact=cnt>50?Math.sqrt(cnt/Math.PI):Rpx;
  const binMm=0.25,halfSpanMm=6.0;
  const nBins=Math.max(32,Math.round(2*halfSpanMm/binMm));
  const esfSum=new Float64Array(nBins),esfCnt=new Uint32Array(nBins);
  const rEdgeMm=eRadExact*Math.sqrt(sx*sy);
  const boxPx=Math.ceil((rEdgeMm+halfSpanMm)/Math.min(sx,sy))+2;
  for(let y=Math.max(0,Math.floor(cy-boxPx));y<=Math.min(ny-1,Math.ceil(cy+boxPx));y++){
    for(let x=Math.max(0,Math.floor(cx-boxPx));x<=Math.min(nx-1,Math.ceil(cx+boxPx));x++){
      const rMm=Math.hypot((x-cx)*sx,(y-cy)*sy)-rEdgeMm;
      const bi=Math.floor((rMm+halfSpanMm)/binMm);
      if(bi>=0&&bi<nBins){esfSum[bi]+=data[base+y*nx+x]*slope+icpt;esfCnt[bi]++;}
    }
  }
  const esf=new Float64Array(nBins);
  for(let i=0;i<nBins;i++)esf[i]=esfCnt[i]?esfSum[i]/esfCnt[i]:(i>0?esf[i-1]:-1000);
  /* 3-noktalı hafif ESF düzleştirme + Hann pencereli türev (LSF) */
  const esfS=new Float64Array(nBins);
  for(let i=0;i<nBins;i++)esfS[i]=0.25*esf[Math.max(0,i-1)]+0.5*esf[i]+0.25*esf[Math.min(nBins-1,i+1)];
  const lsf=new Float64Array(nBins);
  for(let i=1;i<nBins-1;i++){
    const w=0.5*(1-Math.cos(2*Math.PI*i/(nBins-1)));
    lsf[i]=(esfS[i+1]-esfS[i-1])*0.5*w;
  }
  /* Ayrık Fourier dönüşümü -> MTF(f) (f birim: lp/cm = devir / 10 mm) */
  const maxLpCm=15,nFreq=61,mtfPts=[];
  let re0=0;for(let i=0;i<nBins;i++)re0+=lsf[i];
  const norm0=Math.max(Math.abs(re0),1e-9);
  for(let fi=0;fi<nFreq;fi++){
    const fLpCm=fi*(maxLpCm/(nFreq-1)),fPerMm=fLpCm/10;
    let re=0,im=0;
    for(let i=0;i<nBins;i++){
      const ph=-2*Math.PI*fPerMm*(i*binMm);
      re+=lsf[i]*Math.cos(ph);im+=lsf[i]*Math.sin(ph);
    }
    const m=fi===0?1:clamp(Math.hypot(re,im)/norm0,0,1);
    mtfPts.push({f:fLpCm,m});
  }
  /* monoton azalan zarf & MTF50 / MTF10 ara değerleme */
  for(let i=1;i<mtfPts.length;i++)if(mtfPts[i].m>mtfPts[i-1].m)mtfPts[i].m=mtfPts[i-1].m;
  const crossAt=thr=>{
    for(let i=0;i<mtfPts.length-1;i++){
      if(mtfPts[i].m>=thr&&mtfPts[i+1].m<=thr){
        const t=(thr-mtfPts[i].m)/Math.min(-1e-6,mtfPts[i+1].m-mtfPts[i].m);
        return mtfPts[i].f+t*(mtfPts[i+1].f-mtfPts[i].f);
      }
    }
    return mtfPts[mtfPts.length-1].f;
  };
  return {cx,cy,Rpx,uniRois,uiMax,noiseSd:uniRois[0].sd,pins,r2,mtfPts,mtf50:crossAt(0.5),mtf10:crossAt(0.1)};
}
function makeSynthQaSeries(kind){
  if(kind==='wl'){
    /* 4 gantri açılı (0°, 90°, 180°, 270°) gerçekçi 3B izomerkez kaymalı (ΔX=+0.45 mm, ΔY=-0.30 mm, ΔZ=+0.35 mm) EPID RTIMAGE serisi */
    const nx=256,ny=256,nz=4,ps=0.25,data=new Uint16Array(nx*ny*nz),angs=[0,90,180,270];
    const dX=0.45,dY=-0.30,dZ=0.35;
    const sliceTags=[];
    for(let k=0;k<nz;k++){
      const G=angs[k]*Math.PI/180;
      const duMm=dX*Math.cos(G)+dZ*Math.sin(G),dvMm=-dY;
      const fcx=nx/2+duMm/ps,fcy=ny/2+dvMm/ps,bcx=nx/2,bcy=ny/2;
      const halfField=10/ps,bbR=2.5/ps;
      for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
        const ex=1/(1+Math.exp((Math.abs(x-fcx)-halfField)/1.4));
        const ey=1/(1+Math.exp((Math.abs(y-fcy)-halfField)/1.4));
        let sig=400+3600*ex*ey;
        const rBB=Math.hypot(x-bcx,y-bcy);
        if(rBB<bbR*1.5)sig*=1-0.42*Math.exp(-(rBB*rBB)/(0.65*bbR*bbR));
        data[k*nx*ny+y*nx+x]=Math.round(sig);
      }
      const tm=new Map();
      tm.set(0x300A011E,{vr:'DS',v:[String(angs[k])]});
      tm.set(0x300A0120,{vr:'DS',v:['0']});
      tm.set(0x300A0122,{vr:'DS',v:['0']});
      tm.set(0x30020011,{vr:'DS',v:['0.375','0.375']});
      tm.set(0x30020026,{vr:'DS',v:['1500']});
      tm.set(0x30020022,{vr:'DS',v:['1000']});
      sliceTags.push(tm);
    }
    return pushQaVolumeSeries('RTIMAGE','TG-142 Winston-Lutz (G0/90/180/270)',data,nx,ny,nz,ps,ps,1,1,0,sliceTags);
  }
  if(kind==='pf'){
    const nx=320,ny=240,ps=0.5,data=new Uint16Array(nx*ny);
    const picketXs=[50,95,140,185,230,275];
    for(let y=0;y<ny;y++){
      const leaf=Math.floor(y/6);
      for(let x=0;x<nx;x++){
        let v=300;
        picketXs.forEach((px,pi)=>{
          /* 14. yaprakta 3. picket'te gerçekçi +0.32 mm sapma */
          const errPx=(leaf===14&&pi===2)?(0.32/ps):((Math.sin(leaf*0.7+pi)*0.08)/ps);
          const d=Math.abs(x-(px+errPx));
          v+=3200*Math.exp(-(d*d)/(2*1.9*1.9));
        });
        data[y*nx+x]=clamp(Math.round(v),0,10000);
      }
    }
    return pushQaVolumeSeries('RTIMAGE','TG-142 Picket Fence (6 Picket MLC)',data,nx,ny,1,ps,ps,1,1,0,[new Map()]);
  }
  if(kind==='ss'){
    const nx=300,ny=300,ps=0.35,data=new Uint16Array(nx*ny);
    const angles=[0,30,60,90,120,150],offsMm=[0.22,-0.18,0.28,-0.24,0.15,-0.20];
    const cx=nx/2,cy=ny/2;
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      let v=250;
      const dxMm=(x-cx)*ps,dyMm=(y-cy)*ps;
      angles.forEach((a,i)=>{
        const th=a*Math.PI/180,perp=Math.abs(-Math.sin(th)*dxMm+Math.cos(th)*dyMm-offsMm[i]);
        if(perp<2.5)v+=2400*Math.exp(-(perp*perp)/(2*0.75*0.75));
      });
      data[y*nx+x]=clamp(Math.round(v),0,65000);
    }
    return pushQaVolumeSeries('RTIMAGE','TG-142 Star-Shot (6 Spoke Gantry)',data,nx,ny,1,ps,ps,1,1,0,[new Map()]);
  }
  /* Catphan CTP404 + CTP486 BT fantomu (ps=0.50 mm, klinik standart çekirdek MTF50 ~5 lp/cm, MTF10 ~10 lp/cm) */
  const nx=384,ny=384,ps=0.55,data=new Int16Array(nx*ny);
  const cx=nx/2,cy=ny/2,R=145;
  const pins=[
    {ang:0,hu:990},{ang:45,hu:340},{ang:90,hu:120},{ang:135,hu:-35},
    {ang:180,hu:-100},{ang:225,hu:-200},{ang:270,hu:-1000},{ang:315,hu:0}
  ];
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
    const r=Math.hypot(x-cx,y-cy);
    const bodyT=1/(1+Math.exp((r-R)/0.42));
    let hu=-1000+1008*bodyT;
    pins.forEach(p=>{
      const th=p.ang*Math.PI/180,px=cx+R*0.58*Math.cos(th),py=cy+R*0.58*Math.sin(th);
      const pr=Math.hypot(x-px,y-py);
      if(pr<14){const pt=1/(1+Math.exp((pr-9.5)/0.45));hu=hu*(1-pt)+p.hu*pt;}
    });
    data[y*nx+x]=Math.round(hu);
  }
  return pushQaVolumeSeries('CT','Catphan CTP404/486 BT Fizik QA Fantomu',data,nx,ny,1,ps,ps,2.5,1,0,[new Map()]);
}
function pushQaVolumeSeries(mod,desc,data,nx,ny,nz,sx,sy,sz,slope,icpt,sliceTags){
  let mn=Infinity,mx=-Infinity;
  for(let i=0;i<data.length;i++){if(data[i]<mn)mn=data[i];if(data[i]>mx)mx=data[i];}
  const span=Math.max(1,mx-mn+1),hist=new Uint32Array(Math.min(65536,span));
  if(span<=65536){for(let i=0;i<data.length;i++)hist[data[i]-mn]++;}
  const vol={
    id:++volCounter,nx,ny,nz,sx,sy,sz,data,min:mn,max:mx,slope,icpt,hist,
    hmin:mn*slope+icpt,hmax:mx*slope+icpt,mod,units:mod==='CT'?'HU':'',color:false,mono1:false,
    psKnown:true,suv:false,suvF:1,suvPerKg:null,forUid:'1.2.826.0.1.3680043.10.14.'+volCounter,
    geom:{O:[-nx*sx/2,-ny*sy/2,0],r:[1,0,0],c:[0,1,0],n:[0,0,1],hasPos:true},std:true,
    sliceTags:sliceTags||Array.from({length:nz},()=>new Map()),lut:null,lutKey:''
  };
  const ns={key:'tg142_'+vol.id,name:`${mod} · ${desc} · ${nz} kesit · ${nx}×${ny}`,desc,snum:900+volCounter,n:nz,entries:null,vol,markers:[],mod,color:false,forUid:vol.forUid};
  if(S.series.length&&S.series.every(s=>s.sample))S.series=[];
  S.series.push(ns);
  refreshSeriesList();goMPR(ns);
  return ns;
}
function tg142Win(initTab){
  const w=mkWin('tg142Win',TX('AAPM TG-142 Linac & Catphan BT Fizik Kalite Kontrol Paketi'),960);
  w.querySelector('h2').textContent=TX('AAPM TG-142 Linac & Catphan BT Kalite Kontrol Paketi');
  w.querySelector('.sub').textContent=TX('Winston-Lutz 3B İzomerkez · Picket Fence MLC · Star-Shot Dönme Merkezi · Catphan Tekdüzelik / HU / Kenar MTF');
  const wb=w.querySelector('.wbody');
  let tab=initTab||'wl',si=S.cur?S.series.indexOf(S.cur):0,slIdx=0;
  const render=()=>{
    const cand=S.series.filter(s=>!s.color&&!s.wsi);
    if(!cand.length){wb.innerHTML=`<p class="hint">${esc(TX('Önce bir seri açın.'))}</p>`;return;}
    if(!S.series[si]||S.series[si].color)si=S.series.indexOf(cand[0]);
    const ser=S.series[si],vol=ensureVol(ser);
    slIdx=clamp(slIdx,0,vol.nz-1);
    wb.innerHTML=`
      <div class="row" style="flex-wrap:wrap;gap:5px;margin-bottom:8px">
        <button type="button" class="btn${tab==='wl'?' go':''}" data-qt="wl">🎯 Winston-Lutz (3B)</button>
        <button type="button" class="btn${tab==='pf'?' go':''}" data-qt="pf">▥ Picket Fence (MLC)</button>
        <button type="button" class="btn${tab==='ss'?' go':''}" data-qt="ss">✳ Star-Shot</button>
        <button type="button" class="btn${tab==='ct'?' go':''}" data-qt="ct">◎ Catphan / BT MTF</button>
        <select id="tgSerSel" style="flex:1;min-width:190px">${S.series.map((s,i)=>s.color||s.wsi?'':`<option value="${i}"${i===si?' selected':''}>${esc(s.mod||'OT')} · ${esc(s.desc||s.name)} (${s.n})</option>`).join('')}</select>
        ${vol.nz>1&&tab!=='wl'?`<label style="font-size:12px">${esc(TX('Kesit'))} <input id="tgSl" type="number" min="1" max="${vol.nz}" value="${slIdx+1}" style="width:56px"></label>`:''}
        <button type="button" class="btn" id="tgSynthBtn">${esc(TX('Örnek QA Fantomu Üret'))}</button>
      </div>
      <div id="tgSummary" style="margin-bottom:8px;font-size:12.5px"></div>
      <canvas id="tgCv" width="900" height="320" style="width:100%;height:auto;background:#070a0d;border:1px solid var(--line);border-radius:6px"></canvas>
      <div id="tgTblWrap" class="tagwrap" style="max-height:190px;margin-top:8px"></div>
    `;
    wb.querySelectorAll('[data-qt]').forEach(b=>b.onclick=()=>{tab=b.dataset.qt;render();});
    wb.querySelector('#tgSerSel').onchange=e=>{si=+e.target.value;slIdx=0;render();};
    const slEl=wb.querySelector('#tgSl');if(slEl)slEl.onchange=e=>{slIdx=clamp((+e.target.value||1)-1,0,vol.nz-1);render();};
    wb.querySelector('#tgSynthBtn').onclick=()=>{const ns=makeSynthQaSeries(tab);si=S.series.indexOf(ns);slIdx=0;render();};
    const sumEl=wb.querySelector('#tgSummary'),cv=wb.querySelector('#tgCv'),tw=wb.querySelector('#tgTblWrap');
    const ctx=cv.getContext('2d');ctx.fillStyle='#070a0d';ctx.fillRect(0,0,cv.width,cv.height);
    if(tab==='wl'){
      const R=analyzeWinstonLutz(vol);
      const okSrs=R.max2D<=1.0,okImrt=R.max2D<=1.5;
      sumEl.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:12px;padding:8px 10px;border:1px solid var(--line);border-radius:6px">
        <span><b>Maks 2B Sapma:</b> <b style="color:${okSrs?'#4ade80':okImrt?'#f59e0b':'#ff6b6b'}">${R.max2D.toFixed(2)} mm</b> (${okSrs?'SRS ≤1.0 mm GEÇTİ':okImrt?'IMRT ≤1.5 mm GEÇTİ':'AŞIM'})</span>
        <span><b>Ort. 2B:</b> ${R.mean2D.toFixed(2)} mm</span>
        <span><b>3B Optimal İzomerkez Kayması:</b> ΔX (Lat) = <b>${R.dX>=0?'+':''}${R.dX.toFixed(2)}</b>, ΔY (Lng) = <b>${R.dY>=0?'+':''}${R.dY.toFixed(2)}</b>, ΔZ (Vrt) = <b>${R.dZ>=0?'+':''}${R.dZ.toFixed(2)} mm</b> (|Δ3B| = <b>${R.mag3D.toFixed(2)} mm</b>)</span>
      </div>`;
      tw.innerHTML=`<table class="dvhtbl"><tr><th>#</th><th>Gantri (°)</th><th>Kol. (°)</th><th>Masa (°)</th><th>Δu (mm)</th><th>Δv (mm)</th><th>|Δr| (mm)</th><th>SRS (≤1 mm)</th></tr>${R.frames.map(f=>`<tr><td>${f.k+1}</td><td>${f.gantry.toFixed(1)}</td><td>${f.coll.toFixed(1)}</td><td>${f.couch.toFixed(1)}</td><td>${f.du>=0?'+':''}${f.du.toFixed(2)}</td><td>${f.dv>=0?'+':''}${f.dv.toFixed(2)}</td><td><b>${f.dr.toFixed(2)}</b></td><td style="color:${f.dr<=1?'#4ade80':'#f59e0b'}">${f.dr<=1?'✓ GEÇTİ':'! >1 mm'}</td></tr>`).join('')}</table>`;
      /* İlk 4 kareyi yakınlaştırılmış alan(+) ve BB(×) merkeziyle çiz + sağda 2B hedef diyagramı */
      const showF=R.frames.slice(0,4),fw=145;
      showF.forEach((f,fi)=>{
        const ox=10+fi*(fw+8),oy=26,fh=145;
        drawGrayCrop(ctx,vol,f.k,f.bx-32,f.by-32,64,64,ox,oy,fw,fh);
        const scX=fw/64,scY=fh/64;
        const fxS=ox+(f.fx-(f.bx-32))*scX,fyS=oy+(f.fy-(f.by-32))*scY;
        const bxS=ox+32*scX,byS=oy+32*scY;
        ctx.strokeStyle='#38bdf8';ctx.lineWidth=1.6;line(ctx,fxS-8,fyS,fxS+8,fyS);line(ctx,fxS,fyS-8,fxS,fyS+8);
        ctx.strokeStyle='#f59e0b';line(ctx,bxS-6,byS-6,bxS+6,byS+6);line(ctx,bxS+6,byS-6,bxS-6,byS+6);
        ctx.fillStyle='#e2e8f0';ctx.font='11px "IBM Plex Mono",monospace';ctx.fillText(`G${f.gantry.toFixed(0)}° Δ${f.dr.toFixed(2)}mm`,ox+4,20);
      });
      /* Sağda bullseye 1.0 mm & 1.5 mm tolerans halkası */
      const tcx=760,tcy=160,scaleMm=65;
      [1.5,1.0,0.5].forEach((rm,ri)=>{
        ctx.strokeStyle=ri===1?'#4ade80':ri===0?'#f59e0b':'#334155';
        ctx.beginPath();ctx.arc(tcx,tcy,rm*scaleMm,0,6.2832);ctx.stroke();
      });
      R.frames.forEach(f=>{
        const px=tcx+clamp(f.du,-1.8,1.8)*scaleMm,py=tcy+clamp(f.dv,-1.8,1.8)*scaleMm;
        ctx.fillStyle=f.dr<=1?'#4ade80':'#f59e0b';ctx.beginPath();ctx.arc(px,py,4.5,0,6.2832);ctx.fill();
        ctx.fillStyle='#cbd5e1';ctx.fillText(`G${f.gantry.toFixed(0)}°`,px+6,py+4);
      });
      ctx.fillStyle='#94a3b8';ctx.fillText('Yeşil halka: 1.0 mm (SRS) · Turuncu: 1.5 mm',625,305);
    }else if(tab==='pf'){
      const R=analyzePicketFence(vol,slIdx);
      const ok=R.maxErr<=0.5&&R.pickets.length>=1;
      sumEl.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:14px;padding:8px 10px;border:1px solid var(--line);border-radius:6px">
        <span><b>Algılanan Picket:</b> ${R.pickets.length}</span>
        <span><b>Yaprak Çifti:</b> ${R.nLeaves}</span>
        <span><b>Maks Konum Hatası:</b> <b style="color:${ok?'#4ade80':'#f59e0b'}">${R.maxErr.toFixed(3)} mm</b> (${ok?'TG-142 ≤0.50 mm GEÇTİ':'AŞIM'})</span>
        <span><b>RMS Hata:</b> ${R.rms.toFixed(3)} mm</span>
        <span><b>>0.5 mm Test:</b> ${R.failCnt} / ${R.totalTests}</span>
      </div>`;
      drawGrayCrop(ctx,vol,slIdx,0,0,vol.nx,vol.ny,12,16,440,288);
      const sxS=440/vol.nx,syS=288/vol.ny;
      R.pickets.forEach(pk=>{
        ctx.strokeStyle='rgba(56,189,248,.65)';ctx.lineWidth=1;
        line(ctx,12+(pk.a)*sxS,16,12+(pk.a+pk.b*vol.ny)*sxS,16+288);
        pk.leaves.forEach(l=>{
          ctx.fillStyle=Math.abs(l.errMm)<=0.5?'#4ade80':'#ff4d4d';
          ctx.beginPath();ctx.arc(12+l.cx*sxS,16+l.y*syS,2.2,0,6.2832);ctx.fill();
        });
      });
      /* Sağda yaprak başına maks sapma grafiği */
      const gx=485,gy=24,gw=395,gh=270,yM=Math.max(0.6,R.maxErr*1.25);
      ctx.strokeStyle='#1f2937';ctx.strokeRect(gx,gy,gw,gh);
      const yTol=gy+gh*(1-0.5/yM);
      ctx.strokeStyle='#f59e0b';ctx.setLineDash([4,4]);line(ctx,gx,yTol,gx+gw,yTol);ctx.setLineDash([]);
      ctx.fillStyle='#f59e0b';ctx.font='11px "IBM Plex Mono",monospace';ctx.fillText('0.50 mm TG-142 sınırı',gx+8,yTol-5);
      const bw=gw/Math.max(1,R.nLeaves);
      for(let li=0;li<R.nLeaves;li++){
        let m=0;R.pickets.forEach(pk=>{if(pk.leaves[li])m=Math.max(m,Math.abs(pk.leaves[li].errMm));});
        const h=(m/yM)*gh;
        ctx.fillStyle=m<=0.5?'#4cc2b0':'#ff6b6b';
        ctx.fillRect(gx+li*bw+0.5,gy+gh-h,Math.max(1.5,bw-1),h);
      }
      tw.innerHTML=`<table class="dvhtbl"><tr><th>Picket #</th><th>X (px)</th><th>Ortanca Boşluk FWHM (mm)</th><th>Maks |ΔKonum| (mm)</th><th>Maks |ΔBoşluk| (mm)</th></tr>${R.pickets.map((p,i)=>`<tr><td>${i+1}</td><td>${p.x}</td><td>${p.medW.toFixed(2)}</td><td>${p.leaves.reduce((a,l)=>Math.max(a,Math.abs(l.errMm)),0).toFixed(3)}</td><td>${p.leaves.reduce((a,l)=>Math.max(a,Math.abs(l.gapErrMm)),0).toFixed(3)}</td></tr>`).join('')}</table>`;
    }else if(tab==='ss'){
      const R=analyzeStarShot(vol,slIdx);
      const ok=R.diamMm<=1.0&&R.lines.length>=2;
      sumEl.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:14px;padding:8px 10px;border:1px solid var(--line);border-radius:6px">
        <span><b>Algılanan Işın Kolu (Spoke):</b> ${R.lines.length}</span>
        <span><b>Min. Teğet Çember Yarıçapı:</b> ${R.radiusMm.toFixed(3)} mm</span>
        <span><b>Star-Shot Wobble Çapı:</b> <b style="color:${ok?'#4ade80':'#f59e0b'}">${R.diamMm.toFixed(3)} mm</b> (${ok?'TG-142 ≤1.00 mm GEÇTİ':'KONTROL'})</span>
      </div>`;
      drawGrayCrop(ctx,vol,slIdx,0,0,vol.nx,vol.ny,16,16,290,290);
      const sX=290/vol.nx,sY=290/vol.ny;
      R.lines.forEach((l,i)=>{
        ctx.strokeStyle=`hsl(${(i*55)%360} 85% 65%)`;ctx.lineWidth=1.4;
        line(ctx,16+l.xA*sX,16+l.yA*sY,16+l.xB*sX,16+l.yB*sY);
      });
      /* Sağda merkez kesişim teğet çember yakınlaştırması (±1.5 mm) */
      const zcx=600,zcy=160,zSc=80;
      ctx.strokeStyle='#1f2937';ctx.strokeRect(zcx-150,zcy-135,300,270);
      R.lines.forEach((l,i)=>{
        /* l.nx*(cxMm+dx) + l.ny*(cyMm+dy) = l.d */
        const c0=l.d-(l.nx*R.cxMm+l.ny*R.cyMm);
        const p0x=l.nx*c0,p0y=l.ny*c0,tx=-l.ny*2,ty=l.nx*2;
        ctx.strokeStyle=`hsl(${(i*55)%360} 85% 65%)`;ctx.lineWidth=1.5;
        line(ctx,zcx+(p0x-tx)*zSc,zcy+(p0y-ty)*zSc,zcx+(p0x+tx)*zSc,zcy+(p0y+ty)*zSc);
      });
      ctx.strokeStyle='#4ade80';ctx.lineWidth=2;ctx.beginPath();ctx.arc(zcx,zcy,Math.max(2,R.radiusMm*zSc),0,6.2832);ctx.stroke();
      ctx.strokeStyle='rgba(245,158,11,.5)';ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(zcx,zcy,0.5*zSc,0,6.2832);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#cbd5e1';ctx.font='11px "IBM Plex Mono",monospace';ctx.fillText(`Merkez Yakınlaştırma: Yeşil = Min Teğet Çember (Çap ${R.diamMm.toFixed(2)} mm), Kesikli = 1.0 mm TG-142`,365,308);
      tw.innerHTML=`<table class="dvhtbl"><tr><th>Spoke #</th><th>Açı (°)</th><th>Merkeze Uzaklık |d| (mm)</th></tr>${R.lines.map((l,i)=>`<tr><td>${i+1}</td><td>${l.ang.toFixed(1)}°</td><td>${Math.abs(l.nx*R.cxMm+l.ny*R.cyMm-l.d).toFixed(3)}</td></tr>`).join('')}</table>`;
    }else{
      const R=analyzeCatphan(vol,slIdx);
      const okU=R.uiMax<=5;
      sumEl.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:14px;padding:8px 10px;border:1px solid var(--line);border-radius:6px">
        <span><b>Tekdüzelik İndeksi (CTP486):</b> <b style="color:${okU?'#4ade80':'#f59e0b'}">±${R.uiMax.toFixed(1)} HU</b> (${okU?'≤5 HU GEÇTİ':'UYARI'})</span>
        <span><b>Merkez Gürültü (SD):</b> ${R.noiseSd.toFixed(2)} HU</span>
        <span><b>HU Doğrusallığı (CTP404 R²):</b> <b style="color:${R.r2>=0.99?'#4ade80':'#f59e0b'}">${R.r2.toFixed(5)}</b></span>
        <span><b>Kenar MTF50:</b> <b>${R.mtf50.toFixed(2)} lp/cm</b> · <b>MTF10:</b> <b>${R.mtf10.toFixed(2)} lp/cm</b></span>
      </div>`;
      drawGrayCrop(ctx,vol,slIdx,0,0,vol.nx,vol.ny,14,16,288,288);
      const sX=288/vol.nx,sY=288/vol.ny;
      R.uniRois.forEach(u=>{
        ctx.strokeStyle='#4cc2b0';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(14+u.x*sX,16+u.y*sY,Math.max(3,u.r*sX),0,6.2832);ctx.stroke();
      });
      /* Sağda MTF Eğrisi (0..15 lp/cm) */
      const gx=355,gy=26,gw=520,gh=260;
      ctx.strokeStyle='#1f2937';ctx.strokeRect(gx,gy,gw,gh);
      [0.5,0.1].forEach(lv=>{
        const yy=gy+gh*(1-lv);
        ctx.strokeStyle='#334155';ctx.setLineDash([4,4]);line(ctx,gx,yy,gx+gw,yy);ctx.setLineDash([]);
        ctx.fillStyle='#94a3b8';ctx.font='11px "IBM Plex Mono",monospace';ctx.fillText(`MTF${Math.round(lv*100)}`,gx-42,yy+4);
      });
      ctx.strokeStyle='#4cc2b0';ctx.lineWidth=2.2;ctx.beginPath();
      R.mtfPts.forEach((p,i)=>{
        const x=gx+(p.f/15)*gw,y=gy+gh*(1-p.m);
        i?ctx.lineTo(x,y):ctx.moveTo(x,y);
      });
      ctx.stroke();
      ctx.fillStyle='#e2e8f0';ctx.fillText(`Aşırı-Örneklemeli Kenar MTF Eğrisi · MTF50 = ${R.mtf50.toFixed(2)} lp/cm · MTF10 = ${R.mtf10.toFixed(2)} lp/cm`,gx,16);
      for(let f=0;f<=15;f+=3){ctx.fillStyle='#94a3b8';ctx.fillText(f+' lp/cm',gx+(f/15)*gw-16,gy+gh+18);}
      tw.innerHTML=`<table class="dvhtbl"><tr><th>Bölge / Materyal</th><th>Beklenen (HU)</th><th>Ölçülen (HU)</th><th>Fark / SD</th></tr>${R.uniRois.map(u=>`<tr><td>CTP486 · ${esc(u.name)}</td><td>${R.uniRois[0].mean.toFixed(1)}</td><td>${u.mean.toFixed(1)}</td><td>Δ ${(u.mean-R.uniRois[0].mean).toFixed(1)} · SD ${u.sd.toFixed(1)}</td></tr>`).join('')}${R.pins.map(p=>`<tr><td>CTP404 · ${esc(p.name)}</td><td>${p.ref}</td><td>${p.meas.toFixed(1)}</td><td>${p.diff>=0?'+':''}${p.diff.toFixed(1)} HU</td></tr>`).join('')}</table>`;
    }
  };
  w._redraw=render;
  render();w.hidden=false;
}
function drawGrayCrop(ctx,vol,k,x0,y0,cw,ch,dx,dy,dw,dh){
  const {nx,ny,data}=vol,base=k*nx*ny;
  const W=Math.max(8,Math.round(cw)),H=Math.max(8,Math.round(ch));
  const off=document.createElement('canvas');off.width=W;off.height=H;
  const octx=off.getContext('2d'),im=octx.createImageData(W,H),u32=new Uint32Array(im.data.buffer);
  let mn=Infinity,mx=-Infinity;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const ix=clamp(Math.round(x0+i*cw/W),0,nx-1),iy=clamp(Math.round(y0+j*ch/H),0,ny-1);
    const v=data[base+iy*nx+ix];if(v<mn)mn=v;if(v>mx)mx=v;
  }
  const rng=Math.max(1,mx-mn);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const ix=clamp(Math.round(x0+i*cw/W),0,nx-1),iy=clamp(Math.round(y0+j*ch/H),0,ny-1);
    const g=clamp(Math.round((data[base+iy*nx+ix]-mn)/rng*255),0,255);
    u32[j*W+i]=0xFF000000|(g<<16)|(g<<8)|g;
  }
  octx.putImageData(im,0,0);
  ctx.imageSmoothingEnabled=true;ctx.drawImage(off,dx,dy,dw,dh);
  ctx.strokeStyle='#263241';ctx.strokeRect(dx,dy,dw,dh);
}

/* =========================================================================
   5.3) BRAKİTERAPİ (RTPLAN KATETER & DWELL TIME + AAPM TG-43 3B RTDOSE)
   ========================================================================= */
/* AAPM TG-43 (Rivard et al., Med. Phys. 31, 2004) radyonüklid sabitleri & radyal doz fonksiyonu g_L(r) */
const TG43_ISO={
  'Ir-192':{lambda:1.109,L:0.35,g:[[0.1,0.998],[0.2,0.999],[0.5,1.000],[1.0,1.000],[1.5,1.002],[2.0,1.004],[3.0,1.005],[4.0,1.004],[5.0,0.999],[6.0,0.990],[8.0,0.964],[10.0,0.928],[12.0,0.885],[15.0,0.810]],F:[[0,0.64],[10,0.73],[20,0.85],[30,0.92],[45,0.97],[60,0.99],[90,1.00]]},
  'Co-60':{lambda:1.094,L:0.35,g:[[0.1,1.005],[0.5,1.002],[1.0,1.000],[2.0,0.993],[3.0,0.984],[5.0,0.963],[8.0,0.926],[10.0,0.899],[15.0,0.825]],F:[[0,0.93],[15,0.96],[30,0.98],[60,0.995],[90,1.00]]},
  'Cs-137':{lambda:1.112,L:1.40,g:[[0.2,1.002],[0.5,1.001],[1.0,1.000],[2.0,0.992],[3.0,0.982],[5.0,0.957],[8.0,0.913],[10.0,0.880],[15.0,0.795]],F:[[0,0.90],[20,0.95],[45,0.98],[90,1.00]]},
  'I-125':{lambda:0.965,L:0.30,g:[[0.1,1.050],[0.25,1.075],[0.5,1.071],[0.75,1.044],[1.0,1.000],[1.5,0.885],[2.0,0.751],[3.0,0.505],[4.0,0.324],[5.0,0.205],[7.0,0.082],[10.0,0.021]],F:[[0,0.51],[10,0.62],[20,0.77],[30,0.87],[45,0.95],[60,0.99],[90,1.00]]}
};
function interpTbl(tbl,x){
  if(x<=tbl[0][0])return tbl[0][1];
  if(x>=tbl[tbl.length-1][0])return tbl[tbl.length-1][1];
  for(let i=0;i<tbl.length-1;i++){
    if(x>=tbl[i][0]&&x<=tbl[i+1][0]){
      const t=(x-tbl[i][0])/Math.max(1e-9,tbl[i+1][0]-tbl[i][0]);
      return tbl[i][1]+t*(tbl[i+1][1]-tbl[i][1]);
    }
  }
  return 1;
}
function tg43LineGL(rCm,sinTh,cosTh,L){
  const hL=L*0.5;
  if(rCm<0.08)rCm=0.08;
  if(sinTh<0.015){
    const d=Math.max(0.05*0.05,Math.abs(rCm*rCm-hL*hL));
    return 1/d;
  }
  const x=rCm*sinTh,z=rCm*cosTh;
  const th1=Math.atan2(z-hL,x),th2=Math.atan2(z+hL,x);
  const beta=Math.abs(th2-th1);
  return beta/Math.max(1e-7,L*x);
}
function tg43DoseAtMm(Pmm,dwells,isoKey,skU){
  const iso=TG43_ISO[isoKey]||TG43_ISO['Ir-192'],L=iso.L;
  const GL0=tg43LineGL(1.0,1.0,0.0,L);
  let doseCGy=0;
  for(let i=0;i<dwells.length;i++){
    const dw=dwells[i];if(!(dw.time>0))continue;
    const dx=(Pmm[0]-dw.pos[0])*0.1,dy=(Pmm[1]-dw.pos[1])*0.1,dz=(Pmm[2]-dw.pos[2])*0.1;
    let rCm=Math.hypot(dx,dy,dz);
    if(rCm<0.08)rCm=0.08;
    const ax=dw.axis||[0,0,1];
    const cosTh=clamp((dx*ax[0]+dy*ax[1]+dz*ax[2])/rCm,-1,1);
    const sinTh=Math.sqrt(Math.max(0,1-cosTh*cosTh));
    const thDeg=Math.acos(Math.abs(cosTh))*180/Math.PI;
    const GL=tg43LineGL(rCm,sinTh,cosTh,L);
    const gL=interpTbl(iso.g,rCm);
    const F=interpTbl(iso.F,thDeg);
    doseCGy+=skU*iso.lambda*(GL/GL0)*gL*F*(dw.time/3600);
  }
  return doseCGy*0.01;/* cGy -> Gy */
}
function getActiveBrachyModel(){
  if(S.brachyEdit)return S.brachyEdit;
  const plans=(S.rt&&S.rt.plans)||[];
  const bp=plans.find(p=>p.brachy&&p.brachy.channels&&p.brachy.channels.length);
  if(!bp)return null;
  const b=bp.brachy;
  const isoKey=Object.keys(TG43_ISO).find(k=>new RegExp(k.replace('-','[- ]?'),'i').test(b.isotope||''))||'Ir-192';
  return {
    title:`${bp.label} (${b.tech||'HDR'} ${isoKey})`,
    iso:isoKey,sk:b.sk>0?b.sk:40700,rx:bp.rx>0?bp.rx:7.0,
    channels:b.channels.map(ch=>({
      num:ch.num,name:`Kanal ${ch.num}${ch.apType?' ('+ch.apType+')':''}`,
      pts:(ch.pts&&ch.pts.length?ch.pts:ch.dwells.map(d=>d.pos)).map(p=>p.slice()),
      dwells:ch.dwells.map(d=>({pos:d.pos.slice(),time:d.time,relPos:d.relPos}))
    })),
    refPts:makeDefaultBrachyRefPts(b.channels)
  };
}
function makeDefaultBrachyRefPts(channels){
  /* İlk kanalın (tandem) en alt dwell noktasını servikal os kabul ederek Manchester Nokta A (±20 mm X, +20 mm Z) & ICRU Mesane/Rektum */
  let os=[0,0,0];
  if(channels&&channels[0]&&channels[0].dwells&&channels[0].dwells.length){
    const ds=channels[0].dwells.slice().sort((a,b)=>a.pos[2]-b.pos[2]);
    os=ds[0].pos.slice();
  }else if(S.cur&&S.cur.vol){
    os=vox2pat(S.cur.vol,S.c[0],S.c[1],S.c[2]);
  }
  return [
    {name:'Nokta A (Sağ)',pos:[os[0]-20,os[1],os[2]+20]},
    {name:'Nokta A (Sol)',pos:[os[0]+20,os[1],os[2]+20]},
    {name:'ICRU Mesane',pos:[os[0],os[1]-18,os[2]+15]},
    {name:'ICRU Rektum',pos:[os[0],os[1]+20,os[2]+10]}
  ];
}
function makeFletcherTemplate(){
  const base=(S.cur&&S.cur.vol)?vox2pat(S.cur.vol,S.c[0],S.c[1],S.c[2]):[0,0,0];
  const ch1Dwells=[0,5,10,15,20,25,30,35,40].map(z=>({pos:[base[0],base[1]-z*0.12,base[2]+z],time:z<=25?24:18}));
  const ch2Dwells=[-5,0,5].map(y=>({pos:[base[0]-15,base[1]+y,base[2]-3],time:22}));
  const ch3Dwells=[-5,0,5].map(y=>({pos:[base[0]+15,base[1]+y,base[2]-3],time:22}));
  const channels=[
    {num:1,name:'Tandem (Kanal 1)',pts:ch1Dwells.map(d=>d.pos.slice()),dwells:ch1Dwells},
    {num:2,name:'Sağ Ovoid (Kanal 2)',pts:ch2Dwells.map(d=>d.pos.slice()),dwells:ch2Dwells},
    {num:3,name:'Sol Ovoid (Kanal 3)',pts:ch3Dwells.map(d=>d.pos.slice()),dwells:ch3Dwells}
  ];
  return {
    title:'HDR Fletcher Tandem + Ovoid (Şablon)',iso:'Ir-192',sk:40700,rx:7.0,
    channels,refPts:[
      {name:'Nokta A (Sağ)',pos:[base[0]-20,base[1]-2.4,base[2]+20]},
      {name:'Nokta A (Sol)',pos:[base[0]+20,base[1]-2.4,base[2]+20]},
      {name:'ICRU Mesane',pos:[base[0],base[1]-18,base[2]+15]},
      {name:'ICRU Rektum',pos:[base[0],base[1]+20,base[2]+10]}
    ]
  };
}
function flattenDwellsWithAxes(model){
  const out=[];
  model.channels.forEach((ch,ci)=>{
    const ds=ch.dwells||[];
    ds.forEach((d,di)=>{
      let ax=[0,0,1];
      if(ds.length>1){
        const p0=ds[Math.max(0,di-1)].pos,p1=ds[Math.min(ds.length-1,di+1)].pos;
        const dx=(p1[0]-p0[0]),dy=(p1[1]-p0[1]),dz=(p1[2]-p0[2]),L=Math.hypot(dx,dy,dz);
        if(L>1e-4)ax=[dx/L,dy/L,dz/L];
      }
      out.push({pos:d.pos,time:d.time,axis:ax,ch:ci+1});
    });
  });
  return out;
}
function drawBrachyOverlay(v,ctx,vol,g,T,dpr){
  if(!S.showBrachy||!vol.geom||!vol.geom.hasPos||vol.color)return;
  const M=getActiveBrachyModel();if(!M||!M.channels||!M.channels.length)return;
  const P=T.P,cols=['#f59e0b','#38bdf8','#f472b6','#4ade80','#a78bfa','#fb923c'];
  const spDepth=[vol.sx,vol.sy,vol.sz][v.d]||2;
  ctx.save();
  ctx.font=`${10.5*dpr}px "IBM Plex Mono",monospace`;
  M.channels.forEach((ch,ci)=>{
    const col=cols[ci%cols.length];
    const pts=ch.pts&&ch.pts.length?ch.pts:ch.dwells.map(d=>d.pos);
    if(pts.length>=2){
      ctx.strokeStyle=col;ctx.lineWidth=1.8*dpr;ctx.globalAlpha=0.82;
      ctx.beginPath();
      pts.forEach((pt,pi)=>{
        const vx=pat2vox(vol,pt),[u,w]=toUV(v.id,vx,vol),[X,Y]=P(u+.5,w+.5);
        pi?ctx.lineTo(X,Y):ctx.moveTo(X,Y);
      });
      ctx.stroke();
    }
    (ch.dwells||[]).forEach((dw,di)=>{
      const vx=pat2vox(vol,dw.pos),distMm=Math.abs(vx[v.d]-S.c[v.d])*spDepth;
      if(distMm>Math.max(6,spDepth*2.2))return;
      const [u,w]=toUV(v.id,vx,vol),[X,Y]=P(u+.5,w+.5);
      const near=distMm<=Math.max(1.8,spDepth*0.75);
      const rad=clamp(3+Math.sqrt(Math.max(0.5,dw.time))*0.75,3,13)*dpr*(near?1:0.7);
      ctx.globalAlpha=near?0.95:0.45;
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(X,Y,rad,0,6.2832);ctx.fill();
      ctx.strokeStyle='#000';ctx.lineWidth=1*dpr;ctx.stroke();
      if(near&&di%2===0)labelAt(ctx,`${dw.time.toFixed(1)}s`,X+rad+3*dpr,Y+3*dpr,col,dpr);
    });
  });
  (M.refPts||[]).forEach(rp=>{
    const vx=pat2vox(vol,rp.pos),distMm=Math.abs(vx[v.d]-S.c[v.d])*spDepth;
    if(distMm>Math.max(6,spDepth*2.2))return;
    const [u,w]=toUV(v.id,vx,vol),[X,Y]=P(u+.5,w+.5);
    ctx.globalAlpha=0.95;ctx.strokeStyle='#fde047';ctx.lineWidth=1.8*dpr;
    line(ctx,X-5*dpr,Y,X+5*dpr,Y);line(ctx,X,Y-5*dpr,X,Y+5*dpr);
    labelAt(ctx,rp.name,X+7*dpr,Y-3*dpr,'#fde047',dpr);
  });
  ctx.restore();
}
function brachyWin(planIdx){
  const w=mkWin('brachyWin',TX('Brakiterapi Kateter & Dwell Time Görselleştirme + AAPM TG-43 3B Doz'),880);
  w.querySelector('h2').textContent=TX('Brakiterapi (DICOM RTPLAN Kateter · Dwell Time · AAPM TG-43 3B RTDOSE)');
  w.querySelector('.sub').textContent=TX('3B MPR kateter/dwell izdüşümü, Manchester Nokta A & ICRU Mesane/Rektum dozları ve AAPM TG-43 çizgi-kaynak 3B RTDOSE üretimi');
  const wb=w.querySelector('.wbody');
  const brPlans=(S.rt&&S.rt.plans||[]).filter(p=>p.brachy&&p.brachy.channels&&p.brachy.channels.length);
  if(planIdx!=null&&S.rt&&S.rt.plans[planIdx]&&S.rt.plans[planIdx].brachy){
    S.brachyEdit=null;/* doğrudan seçilen DICOM RTPLAN'dan oku */
  }
  if(!getActiveBrachyModel())S.brachyEdit=makeFletcherTemplate();
  const render=()=>{
    const M=getActiveBrachyModel()||(S.brachyEdit=makeFletcherTemplate());
    const allDw=flattenDwellsWithAxes(M);
    const totTime=allDw.reduce((a,d)=>a+d.time,0);
    const refRows=(M.refPts||[]).map(rp=>({name:rp.name,pos:rp.pos,gy:tg43DoseAtMm(rp.pos,allDw,M.iso,M.sk)}));
    wb.innerHTML=`
      <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:8px">
        ${brPlans.length?`<select id="brPlanSel" style="min-width:200px">${brPlans.map((p,i)=>`<option value="${i}">${esc(p.label)} (${p.brachy.channels.length} kanal)</option>`).join('')}</select>`:''}
        <button type="button" class="btn" id="brFletcherBtn">${esc(TX('Merkezde Fletcher Tandem+Ovoid Şablonu Kur'))}</button>
        <label class="chk"><input type="checkbox" id="brShowChk" ${S.showBrachy?'checked':''}> ${esc(TX('MPR Kesitlerinde Kateterleri Göster'))}</label>
      </div>
      <div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:8px;font-size:12.5px">
        <label>${esc(TX('Radyonüklid'))} <select id="brIso">${Object.keys(TG43_ISO).map(k=>`<option value="${k}"${k===M.iso?' selected':''}>${k} (Λ=${TG43_ISO[k].lambda})</option>`).join('')}</select></label>
        <label>Air-Kerma Strength S<sub>K</sub> (U) <input id="brSk" type="number" step="100" min="1" value="${M.sk}" style="width:92px"></label>
        <label>${esc(TX('Reçete'))} Rx (Gy) <input id="brRx" type="number" step="0.5" min="0.5" value="${M.rx}" style="width:68px"></label>
        <button type="button" class="btn" id="brNormPtA">${esc(TX('Nokta A = Rx Normalize Et'))}</button>
        <button type="button" class="btn go" id="brGenDose">${esc(TX('3B TG-43 RTDOSE (Gy) Üret & Göster'))}</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:6px;margin-bottom:8px;font-size:12px">
        <div style="padding:6px 9px;border:1px solid var(--line);border-radius:6px"><div style="color:var(--mute)">${esc(TX('Toplam Kanal / Dwell'))}</div><div style="font-size:15px;font-weight:700">${M.channels.length} ${esc(TX('kanal'))} · ${allDw.length} dwell · ${totTime.toFixed(1)} s</div></div>
        ${refRows.map(r=>`<div style="padding:6px 9px;border:1px solid var(--line);border-radius:6px"><div style="color:var(--mute)">${esc(r.name)}</div><div style="font-size:15px;font-weight:700;color:#4cc2b0">${r.gy.toFixed(2)} Gy <span style="font-size:11px;color:var(--mute)">(%${(r.gy/Math.max(0.1,M.rx)*100).toFixed(0)})</span></div></div>`).join('')}
      </div>
      <div class="tagwrap" style="max-height:240px">
        <table class="dvhtbl">
          <tr><th>${esc(TX('Kanal'))}</th><th>Dwell #</th><th>X (mm)</th><th>Y (mm)</th><th>Z (mm)</th><th>${esc(TX('Süre (s)'))}</th><th>${esc(TX('Kesite Git'))}</th></tr>
          ${M.channels.map((ch,ci)=>ch.dwells.map((dw,di)=>`<tr><td>${esc(ch.name||('#'+ch.num))}</td><td>${di+1}</td><td>${dw.pos[0].toFixed(1)}</td><td>${dw.pos[1].toFixed(1)}</td><td>${dw.pos[2].toFixed(1)}</td><td><input type="number" step="0.5" min="0" value="${dw.time.toFixed(1)}" data-brc="${ci}" data-brd="${di}" style="width:68px"></td><td><button type="button" class="btn" data-brgo="${dw.pos.join(',')}" style="padding:1px 7px;font-size:11px">⌖</button></td></tr>`).join('')).join('')}
        </table>
      </div>
      <div id="brMsg" style="margin-top:8px;font-size:12.5px"></div>
    `;
    const ensureEditable=()=>{if(!S.brachyEdit)S.brachyEdit=JSON.parse(JSON.stringify(M));return S.brachyEdit;};
    wb.querySelector('#brShowChk').onchange=e=>{S.showBrachy=e.target.checked;requestRender();};
    wb.querySelector('#brFletcherBtn').onclick=()=>{S.brachyEdit=makeFletcherTemplate();requestRender();render();};
    const psEl=wb.querySelector('#brPlanSel');
    if(psEl)psEl.onchange=e=>{
      const bp=brPlans[+e.target.value];
      if(bp){S.brachyEdit=null;/* sırayı öne al */const idx=S.rt.plans.indexOf(bp);if(idx>0){S.rt.plans.splice(idx,1);S.rt.plans.unshift(bp);}requestRender();render();}
    };
    wb.querySelector('#brIso').onchange=e=>{ensureEditable().iso=e.target.value;render();};
    wb.querySelector('#brSk').onchange=e=>{ensureEditable().sk=Math.max(1,+e.target.value||40700);render();};
    wb.querySelector('#brRx').onchange=e=>{ensureEditable().rx=Math.max(0.1,+e.target.value||7);render();};
    wb.querySelectorAll('[data-brc]').forEach(inp=>inp.onchange=e=>{
      const E=ensureEditable();
      E.channels[+inp.dataset.brc].dwells[+inp.dataset.brd].time=Math.max(0,+e.target.value||0);
      requestRender();render();
    });
    wb.querySelectorAll('[data-brgo]').forEach(btn=>btn.onclick=()=>{
      if(!S.cur||!S.cur.vol)return;
      const p=btn.dataset.brgo.split(',').map(Number),vx=pat2vox(S.cur.vol,p);
      S.c=[clamp(Math.round(vx[0]),0,S.cur.vol.nx-1),clamp(Math.round(vx[1]),0,S.cur.vol.ny-1),clamp(Math.round(vx[2]),0,S.cur.vol.nz-1)];
      syncUI();requestRender();
    });
    wb.querySelector('#brNormPtA').onclick=()=>{
      const E=ensureEditable(),dw=flattenDwellsWithAxes(E);
      const ptAs=(E.refPts||[]).filter(r=>/Nokta A|Point A/i.test(r.name));
      if(!ptAs.length)return;
      const meanA=ptAs.reduce((a,r)=>a+tg43DoseAtMm(r.pos,dw,E.iso,E.sk),0)/ptAs.length;
      if(meanA>1e-6){
        const f=E.rx/meanA;
        E.channels.forEach(c=>c.dwells.forEach(d=>{d.time=Math.round(d.time*f*100)/100;}));
        requestRender();render();
      }
    };
    wb.querySelector('#brGenDose').onclick=()=>{
      const base=S.series.find(s=>isAnat(s.mod)&&!s.color)||(S.cur&&!S.cur.color?S.cur:null);
      if(!base){wb.querySelector('#brMsg').textContent=TX('Önce 3B bir BT/MR serisi açın.');return;}
      const V=ensureVol(base),G=V.geom,dw=flattenDwellsWithAxes(M);
      if(!dw.length){wb.querySelector('#brMsg').textContent=TX('Aktif dwell noktası yok.');return;}
      /* Hızlı 3B TG-43 ızgarası (~2.0-2.5 mm doz voksel adımı, TPS standardı) */
      const stepXY=Math.max(1,Math.round(2.2/Math.min(V.sx,V.sy))),stepZ=Math.max(1,Math.round(2.2/V.sz));
      const dnx=Math.max(16,Math.ceil(V.nx/stepXY)),dny=Math.max(16,Math.ceil(V.ny/stepXY)),dnz=Math.max(1,Math.ceil(V.nz/stepZ));
      const dsx=V.sx*stepXY,dsy=V.sy*stepXY,dsz=V.sz*stepZ;
      const nTot=dnx*dny*dnz,fDose=new Float32Array(nTot);
      const capGy=M.rx*6;
      let mx=0,o=0;
      for(let k=0;k<dnz;k++){
        const zk=k*dsz;
        for(let j=0;j<dny;j++){
          const yj=j*dsy;
          for(let i=0;i<dnx;i++){
            const xi=i*dsx;
            const Pmm=[
              G.O[0]+G.r[0]*xi+G.c[0]*yj+G.n[0]*zk,
              G.O[1]+G.r[1]*xi+G.c[1]*yj+G.n[1]*zk,
              G.O[2]+G.r[2]*xi+G.c[2]*yj+G.n[2]*zk
            ];
            const gy=Math.min(capGy,tg43DoseAtMm(Pmm,dw,M.iso,M.sk));
            fDose[o++]=gy;if(gy>mx)mx=gy;
          }
        }
      }
      const slope=Math.max(1e-6,mx)/65534,u16=new Uint16Array(nTot),hist=new Uint32Array(65535);
      for(let i=0;i<nTot;i++){const q=Math.round(fDose[i]/slope);u16[i]=q;hist[q]++;}
      const dVol={
        id:++volCounter,nx:dnx,ny:dny,nz:dnz,sx:dsx,sy:dsy,sz:dsz,data:u16,min:0,max:65534,
        slope,icpt:0,hist,hmin:0,hmax:mx,mod:'RTDOSE',units:'Gy',color:false,mono1:false,psKnown:true,
        suv:false,suvF:1,suvPerKg:null,forUid:V.forUid||'',
        geom:{O:G.O.slice(),r:G.r.slice(),c:G.c.slice(),n:G.n.slice(),hasPos:true},std:V.std,
        sliceTags:Array.from({length:dnz},()=>new Map()),lut:null,lutKey:''
      };
      const desc=`TG-43 ${M.iso} Brakiterapi (Rx ${M.rx} Gy)`;
      const ns={key:'tg43_'+dVol.id,name:`RTDOSE · ${desc} · ${dnz} kesit`,desc,snum:850+dVol.id,n:dnz,entries:null,vol:dVol,markers:[],mod:'RTDOSE',color:false,forUid:V.forUid||''};
      S.series.push(ns);S.refDose=M.rx;
      refreshSeriesList();renderRT();
      goMPR(base);setOverlay(ns);
      /* ilk dwell noktasına odaklan */
      const v0=pat2vox(V,dw[0].pos);
      S.c=[clamp(Math.round(v0[0]),0,V.nx-1),clamp(Math.round(v0[1]),0,V.ny-1),clamp(Math.round(v0[2]),0,V.nz-1)];
      syncUI();syncPlanHud();requestRender();
      wb.querySelector('#brMsg').innerHTML=`<b style="color:#4ade80">✓ ${esc(TX('3B AAPM TG-43 RTDOSE üretildi ve BT üzerine bindirildi'))}:</b> ${dnx}×${dny}×${dnz} voksel · Rx = <b>${M.rx.toFixed(2)} Gy</b>.`;
      setStatus(`${TX('3B AAPM TG-43 RTDOSE üretildi')} · Rx ${M.rx.toFixed(1)} Gy`);
    };
    requestRender();
  };
  w._redraw=render;
  render();w.hidden=false;
}

/* =========================================================================
   5.4) ORGAN BAZLI α/β ATAMALI 3B VOKSEL EQD2 / BED HARİTASI (eqd2MapWin)
   ========================================================================= */
function guessOrganAlphaBeta(name){
  const n=foldTr(name||'');
  if(/cord|medulla|spinal|omurilik|brainstem|beyin\s*sap|chiasm|kiyazma|optic|optik|cochlea|koklea|brachial|retina|lens|hippocamp|brain\b|beyin/.test(n))return 2.0;
  if(/prostat/.test(n))return 1.5;
  if(/breast|meme/.test(n))return 4.0;
  if(/gtv|ctv|ptv|itv|stv|tumor|hedef|target|boost|nod/.test(n))return 10.0;
  return 3.0;
}
function eqd2MapWin(){
  const w=mkWin('eqd2MapWin',TX('Organ Bazlı α/β Atamalı 3B Voksel Biyolojik Doz (EQD2 / BED) Haritası'),880);
  w.querySelector('h2').textContent=TX('Organ Bazlı α/β Atamalı 3B Voksel EQD2 / BED Haritası');
  w.querySelector('.sub').textContent=TX('Her yapıya kendi radyobiyolojik α/β değerini atayarak 3B voksel düzeyinde gerçek EQD2 veya BED RTDOSE hacmi ve EQD2-DVH üretir');
  const wb=w.querySelector('.wbody');
  const render=()=>{
    const doses=S.series.map((s,si)=>({s,si})).filter(x=>x.s.mod==='RTDOSE'&&!x.s.isBioDose);
    if(!doses.length){
      wb.innerHTML=`<p class="hint" style="padding:14px">${esc(TX('3B EQD2 / BED haritası üretmek için önce bir RTDOSE serisi yükleyin (veya Brakiterapi TG-43 ile doz üretin).'))}</p>`;
      return;
    }
    const curDoseSi=(S.ov&&S.ov.series&&S.ov.series.mod==='RTDOSE'&&!S.ov.series.isBioDose)?S.series.indexOf(S.ov.series):doses[0].si;
    const ds=S.series[curDoseSi]||doses[0].s;
    const pl=(ds.refPlan&&(S.rt&&S.rt.plans||[]).find(p=>p.sop===ds.refPlan))||(S.rt&&S.rt.plans||[]).find(p=>p.fx>0)||null;
    const defFx=(pl&&pl.fx>0)?pl.fx:25;
    const base=S.series.find(s=>isAnat(s.mod)&&!s.color&&(!ds.forUid||!s.forUid||s.forUid===ds.forUid))||S.series.find(s=>isAnat(s.mod)&&!s.color)||ds;
    const bVol=ensureVol(base);
    const rois=[];
    structsFor(bVol).forEach(st=>st.rois.forEach(r=>{if(r.contours&&r.contours.length)rois.push(r);}));
    wb.innerHTML=`
      <div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:8px;font-size:12.5px">
        <label>${esc(TX('Fiziksel RTDOSE'))} <select id="eqDoseSel">${doses.map(d=>`<option value="${d.si}"${d.si===curDoseSi?' selected':''}>${esc(d.s.desc||d.s.name)}</option>`).join('')}</select></label>
        <label>${esc(TX('Mod'))} <select id="eqMode"><option value="EQD2" selected>EQD2 (2 Gy eşdeğeri)</option><option value="BED">BED (Biyolojik Etkin Doz)</option></select></label>
        <label>${esc(TX('Fraksiyon Sayısı'))} (n) <input id="eqFx" type="number" min="1" max="120" step="1" value="${defFx}" style="width:68px"></label>
        <label>${esc(TX('Arka Plan α/β'))} <input id="eqBgAb" type="number" min="0.5" max="25" step="0.5" value="3.0" style="width:62px"> Gy</label>
        <button type="button" class="btn go" id="eqRunBtn">${esc(TX('3B EQD2 / BED Haritası Üret'))}</button>
        <button type="button" class="btn" id="eqDvhBtn" disabled>${esc(TX('📊 Biyolojik DVH Aç'))}</button>
      </div>
      ${rois.length?`<div class="tagwrap" style="max-height:220px;margin-bottom:8px">
        <table class="dvhtbl" id="eqRoiTbl">
          <tr><th>${esc(TX('Kullan'))}</th><th>${esc(TX('Yapı (ROI)'))}</th><th>${esc(TX('Hacim (cm³)'))}</th><th>α/β (Gy)</th><th>${esc(TX('Radyobiyolojik Sınıf'))}</th></tr>
          ${rois.map((r,ri)=>{
            const ab=r._abUser!=null?r._abUser:guessOrganAlphaBeta(r.name);
            let cc=0;try{cc=roiVolume(r);}catch(_){}
            const cls=ab<=2?'MSS / Geç Yan Etki (2 Gy)':ab<2.5?'Prostat (1.5 Gy)':ab>=8?'Tümör / Erken Yan Etki (10 Gy)':ab===4?'Meme (4 Gy)':'Normal Doku OAR (3 Gy)';
            return `<tr><td><input type="checkbox" class="eq-use" data-ri="${ri}" checked></td><td><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${r.css};margin-right:6px"></span><b>${esc(r.name)}</b></td><td>${cc>0?cc.toFixed(1):'–'}</td><td><input type="number" class="eq-ab" data-ri="${ri}" min="0.5" max="30" step="0.5" value="${ab}" style="width:68px"></td><td style="color:var(--mute);font-size:11.5px">${esc(TX(cls))}</td></tr>`;
          }).join('')}
        </table>
      </div>`:`<p class="hint">${esc(TX('RTSTRUCT yüklü değil: tüm vokksellere arka plan α/β değeri uygulanarak 3B biyolojik doz haritası üretilir.'))}</p>`}
      <div id="eqOut" class="tagwrap" style="max-height:210px;font-size:12.5px"></div>
    `;
    let lastBioSi=-1;
    wb.querySelector('#eqDoseSel').onchange=e=>{
      const nd=S.series[+e.target.value];
      const npl=nd&&nd.refPlan&&(S.rt&&S.rt.plans||[]).find(p=>p.sop===nd.refPlan);
      if(npl&&npl.fx>0)wb.querySelector('#eqFx').value=npl.fx;
    };
    wb.querySelectorAll('.eq-ab').forEach(inp=>inp.onchange=e=>{const r=rois[+inp.dataset.ri];if(r)r._abUser=Math.max(0.5,+e.target.value||3);});
    wb.querySelector('#eqRunBtn').onclick=()=>{
      const dSi=+wb.querySelector('#eqDoseSel').value,srcS=S.series[dSi],D=ensureVol(srcS);
      const mode=wb.querySelector('#eqMode').value,nFx=Math.max(1,+wb.querySelector('#eqFx').value||25),bgAb=Math.max(0.5,+wb.querySelector('#eqBgAb').value||3);
      const nTot=D.nx*D.ny*D.nz,abGrid=new Float32Array(nTot);abGrid.fill(bgAb);
      /* Seçili yapıları büyük hacimden (BODY) küçüğe (GTV/Kiyazma/Omurilik) doğru 3B doz ızgarasına rasterize et */
      const chosen=[];
      wb.querySelectorAll('.eq-use').forEach(chk=>{
        if(!chk.checked)return;
        const ri=+chk.dataset.ri,r=rois[ri],abIn=wb.querySelector(`.eq-ab[data-ri="${ri}"]`);
        const ab=Math.max(0.5,+(abIn&&abIn.value)||3);r._abUser=ab;
        let cc=0;try{cc=roiVolume(r);}catch(_){}
        chosen.push({r,ab,cc});
      });
      chosen.sort((a,b)=>b.cc-a.cc);
      chosen.forEach(({r,ab})=>{
        const cs=roiVox(r,D),byK=new Map();
        cs.forEach(c=>{if(c.k>=0&&c.k<D.nz&&c.pts.length>=3){if(!byK.has(c.k))byK.set(c.k,[]);byK.get(c.k).push(c.pts);}});
        byK.forEach((polys,k)=>{
          let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
          polys.forEach(p=>p.forEach(q=>{if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}));
          const iy0=clamp(Math.floor(y0),0,D.ny-1),iy1=clamp(Math.ceil(y1),0,D.ny-1);
          const kOff=k*D.nx*D.ny;
          for(let y=iy0;y<=iy1;y++){
            const xs=[];
            polys.forEach(p=>{for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[1]<=y)!==(b[1]<=y))xs.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]));}});
            xs.sort((a,b)=>a-b);
            for(let i=0;i+1<xs.length;i+=2){
              const ix0=clamp(Math.ceil(xs[i]),0,D.nx-1),ix1=clamp(Math.floor(xs[i+1]),0,D.nx-1);
              for(let x=ix0;x<=ix1;x++)abGrid[kOff+y*D.nx+x]=ab;
            }
          }
        });
      });
      const bio=new Float32Array(nTot);let mx=0;
      for(let i=0;i<nTot;i++){
        const phys=Math.max(0,D.data[i]*D.slope+D.icpt);
        if(phys<=0)continue;
        const dPerFx=phys/nFx,ab=abGrid[i];
        const val=mode==='BED'?phys*(1+dPerFx/ab):phys*(dPerFx+ab)/(2+ab);
        bio[i]=val;if(val>mx)mx=val;
      }
      const slope=Math.max(1e-6,mx)/65534,u16=new Uint16Array(nTot),hist=new Uint32Array(65535);
      for(let i=0;i<nTot;i++){const q=Math.round(bio[i]/slope);u16[i]=q;hist[q]++;}
      const bDoseVol=Object.assign({},D,{id:++volCounter,data:u16,min:0,max:65534,slope,icpt:0,hist,hmin:0,hmax:mx,mod:'RTDOSE',units:'Gy',lut:null,lutKey:''});
      const desc=`${mode} (${nFx} fx · Organ α/β) · ${srcS.desc||'Doz'}`;
      const ns={key:'bio_'+bDoseVol.id,name:`RTDOSE · ${desc}`,desc,snum:950+bDoseVol.id,n:D.nz,entries:null,vol:bDoseVol,markers:[],mod:'RTDOSE',color:false,isBioDose:true,refPlan:srcS.refPlan||'',forUid:D.forUid||srcS.forUid||''};
      S.series.push(ns);lastBioSi=S.series.indexOf(ns);
      refreshSeriesList();renderRT();
      if(isAnat(base.mod))goMPR(base);
      setOverlay(ns);
      const dsEl=$('#rtDoseSel');if(dsEl)dsEl.value=String(lastBioSi);
      syncPlanHud();
      /* Organ bazlı Fiziksel vs Biyolojik (Dort & Dmaks) karşılaştırma özeti */
      const compRows=chosen.slice().reverse().map(({r,ab})=>{
        let sP=0,mP=0,sB=0,mB=0,cnt=0;
        scanROI(r,P=>{
          const pGy=doseAtPatient(D,P),bGy=doseAtPatient(bDoseVol,P);
          sP+=pGy;if(pGy>mP)mP=pGy;sB+=bGy;if(bGy>mB)mB=bGy;cnt++;
        });
        return {name:r.name,css:r.css,ab,meanP:cnt?sP/cnt:0,maxP:mP,meanB:cnt?sB/cnt:0,maxB:mB};
      });
      wb.querySelector('#eqDvhBtn').disabled=!rois.length;
      wb.querySelector('#eqOut').innerHTML=`
        <div style="margin-bottom:6px;color:#4ade80"><b>✓ 3B ${esc(mode)} RTDOSE hacmi üretildi ve görüntü üzerine bindirildi:</b> Dmaks = <b>${mx.toFixed(2)} Gy<sub>${esc(mode)}</sub></b></div>
        ${compRows.length?`<table class="dvhtbl"><tr><th>${esc(TX('Yapı'))}</th><th>α/β</th><th>Fiziksel Dort (Gy)</th><th>${esc(mode)} Dort (Gy)</th><th>Fiziksel Dmaks (Gy)</th><th>${esc(mode)} Dmaks (Gy)</th></tr>
        ${compRows.map(c=>`<tr><td><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${c.css};margin-right:5px"></span><b>${esc(c.name)}</b></td><td>${c.ab}</td><td>${c.meanP.toFixed(2)}</td><td><b>${c.meanB.toFixed(2)}</b></td><td>${c.maxP.toFixed(2)}</td><td><b style="color:#4cc2b0">${c.maxB.toFixed(2)}</b></td></tr>`).join('')}</table>`:''}
      `;
      setStatus(`3B ${mode} RTDOSE üretildi (${nFx} fx, organ α/β) · Dmaks ${mx.toFixed(2)} Gy`);
    };
    wb.querySelector('#eqDvhBtn').onclick=()=>{
      if(lastBioSi>=0&&S.series[lastBioSi]){
        $('#rtDoseSel').value=String(lastBioSi);
        renderRT();
        w.hidden=true;
        computeDVH().catch(err=>setStatus(err.message,true));
      }
    };
  };
  w._redraw=render;
  render();w.hidden=false;
}

/* =========================================================================
   V.14 İNGİLİZCE / ÇOK DİLLİ GERİ DÜŞÜŞ SÖZLÜĞÜ (EXACT.en)
   ========================================================================= */
(function(){
  if(typeof EXACT==='undefined'||!EXACT.en)return;
  const M={
    '🔍 Ara':'🔍 Search',
    '🔍 Hızlı Araç Arama (Ctrl+K)':'🔍 Quick Tool Search (Ctrl+K)',
    '☀️ Açık / Koyu Sunum Teması':'☀️ Light / Dark Presentation Theme',
    'Açık / Koyu Sunum Teması':'Light / Dark Presentation Theme',
    'Hızlı Araç, Pencere ve Seri Arama':'Quick Tool, Window & Series Search',
    'Hızlı Araç, Pencere ve Seri Arama (Ctrl+K)':'Quick Tool, Window & Series Search (Ctrl+K)',
    'Türkçe veya İngilizce yazın (ör. DVH, TG-142, Linac Log, Braki, EQD2, WSI, EKG, Patlak) · ↑↓ ve Enter ile çalıştırın':'Type in English or Turkish (e.g. DVH, TG-142, Linac Log, Brachy, EQD2, WSI, ECG, Patlak) · ↑↓ and Enter to run',
    'Araç, klinik modül, seri veya RT planı ara…':'Search tool, clinical module, series or RT plan…',
    'Eşleşen araç veya seri bulunamadı.':'No matching tool or series found.',
    'Seri veya modalite ara…':'Search series or modality…',
    'Tümü':'All',
    'Doz':'Dose',
    'Diğer':'Other',
    'Doz kaplamasını gizle':'Hide dose overlay',
    'Doz kaplamasını göster':'Show dose overlay',
    'Pencereyi geri aç':'Restore window',
    'Çift-Eğik (Double-Oblique) MPR Aracı (O)':'Double-Oblique MPR Tool (O)',
    'Eğik Açıları ve Görünümü Sıfırla (0)':'Reset Oblique Angles & View (0)',
    'Organ Bazlı α/β 3B EQD2 / BED Haritası':'Organ-Specific α/β 3D EQD2 / BED Map',
    'Organ Bazlı α/β Atamalı 3B Voksel EQD2 / BED Haritası':'Organ-Specific α/β 3D Voxel EQD2 / BED Map',
    'Organ Bazlı α/β Atamalı 3B Voksel Biyolojik Doz (EQD2 / BED) Haritası':'Organ-Specific α/β 3D Voxel Biological Dose (EQD2 / BED) Map',
    'Her yapıya kendi radyobiyolojik α/β değerini atayarak 3B voksel düzeyinde gerçek EQD2 veya BED RTDOSE hacmi ve EQD2-DVH üretir':'Assigns organ-specific radiobiological α/β values to generate a true 3D voxel EQD2 or BED RTDOSE volume and EQD2-DVH',
    '3B EQD2 / BED Haritası Üret':'Generate 3D EQD2 / BED Map',
    '📊 Biyolojik DVH Aç':'📊 Open Biological DVH',
    'Brakiterapi Kateter & TG-43 Doz':'Brachytherapy Catheter & TG-43 Dose',
    'Brakiterapi TG-43':'Brachytherapy TG-43',
    'Kateter / TG-43':'Catheter / TG-43',
    'kanal':'channels',
    'Brakiterapi (DICOM RTPLAN Kateter · Dwell Time · AAPM TG-43 3B RTDOSE)':'Brachytherapy (DICOM RTPLAN Catheter · Dwell Time · AAPM TG-43 3D RTDOSE)',
    '3B MPR kateter/dwell izdüşümü, Manchester Nokta A & ICRU Mesane/Rektum dozları ve AAPM TG-43 çizgi-kaynak 3B RTDOSE üretimi':'3D MPR catheter/dwell projection, Manchester Point A & ICRU Bladder/Rectum doses, and AAPM TG-43 line-source 3D RTDOSE generation',
    'Merkezde Fletcher Tandem+Ovoid Şablonu Kur':'Create Fletcher Tandem+Ovoid Template at Center',
    'MPR Kesitlerinde Kateterleri Göster':'Show Catheters on MPR Slices',
    'Nokta A = Rx Normalize Et':'Normalize Point A = Rx',
    '3B TG-43 RTDOSE (Gy) Üret & Göster':'Generate & Overlay 3D TG-43 RTDOSE (Gy)',
    '3B AAPM TG-43 RTDOSE üretildi':'3D AAPM TG-43 RTDOSE generated',
    'Linac Log Analizi (.bin / .dlg / .trf)':'Linac Log Analysis (.bin / .dlg / .trf)',
    'Linac Log QA':'Linac Log QA',
    'Linac Log Analizi (Varian Trajectory Log · Dynalog · Elekta TRF)':'Linac Log Analysis (Varian Trajectory Log · Dynalog · Elekta TRF)',
    'AAPM TG-142 / TG-218 MLC yaprak RMS & maks hata, gantri/kolimatör/MU takibi, RTPLAN çapraz kontrol ve 2B akı (fluence) gamma':'AAPM TG-142 / TG-218 MLC leaf RMS & max error, gantry/collimator/MU tracking, RTPLAN cross-check, and 2D fluence gamma',
    'Log Dosyası Yükle (.bin / .dlg / .trf)':'Load Log File (.bin / .dlg / .trf)',
    'Örnek TrueBeam VMAT Logu (.bin) Üret':'Generate Sample TrueBeam VMAT Log (.bin)',
    'Yaprak RMS & Maks Hata':'Leaf RMS & Max Error',
    '2B Beklenen / Gerçek Akı & Gamma':'2D Expected / Actual Fluence & Gamma',
    'Zaman Serisi (Gantri · MU · Hata)':'Time Series (Gantry · MU · Error)',
    'Linac log dosyası yüklendi.':'Linac log file loaded.',
    'TG-142 Linac & Catphan BT QA':'TG-142 Linac & Catphan CT QA',
    'TG-142 / Catphan QA':'TG-142 / Catphan QA',
    'AAPM TG-142 Linac & Catphan BT Kalite Kontrol Paketi':'AAPM TG-142 Linac & Catphan CT Quality Assurance Suite',
    'Winston-Lutz 3B İzomerkez · Picket Fence MLC · Star-Shot Dönme Merkezi · Catphan Tekdüzelik / HU / Kenar MTF':'Winston-Lutz 3D Isocenter · Picket Fence MLC · Star-Shot Wobble Circle · Catphan Uniformity / HU / Edge MTF',
    'Örnek QA Fantomu Üret':'Generate Sample QA Phantom'
  };
  Object.keys(M).forEach(k=>{if(!EXACT.en[k])EXACT.en[k]=M[k];});
})();
