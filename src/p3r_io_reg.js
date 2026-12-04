/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */
/* ===== V.11 Modül 2 (p3r_io_reg.js): NIfTI (.nii/.nii.gz), DICOM RTSTRUCT Dışa Aktarma, 3B Landmark Kabsch Hizalama, Canlı/Çift Eşikleme + Vücut Konturu, 3B Marj / Boolean / DSC & HD95 ===== */

/* --- 1) NIfTI-1 (.nii / .nii.gz) Okuyucu (tarayıcı yerleşik DecompressionStream ile) --- */
async function niftiGunzip(buf){
  const u8=new Uint8Array(buf);
  if(u8.length>=2&&u8[0]===0x1F&&u8[1]===0x8B){
    if(typeof gunzipBuf==='function')return await gunzipBuf(buf);
    if(typeof DecompressionStream!=='function')throw new Error(TX('Tarayıcı gzip açmayı desteklemiyor'));
    const ds=new DecompressionStream('gzip'),w=ds.writable.getWriter();
    w.write(u8);w.close();
    return await new Response(ds.readable).arrayBuffer();
  }
  return buf;
}
async function parseNifti(buf,name){
  const raw=await niftiGunzip(buf);
  if(raw.byteLength<352)throw new Error(TX('Geçersiz NIfTI dosyası'));
  const dv=new DataView(raw);
  const szLE=dv.getInt32(0,true),szBE=dv.getInt32(0,false);
  const le=szLE===348?true:szBE===348?false:null;
  if(le===null)throw new Error(TX('NIfTI-1 başlığı bulunamadı (348 bayt değil)'));
  const nx=dv.getInt16(42,le),ny=dv.getInt16(44,le),nz=Math.max(1,dv.getInt16(46,le));
  if(nx<2||ny<2||nx>4096||ny>4096||nz>4096)throw new Error(TX('Geçersiz NIfTI boyutları'));
  const dtype=dv.getInt16(70,le);
  const sx=Math.abs(dv.getFloat32(80,le))||1,sy=Math.abs(dv.getFloat32(84,le))||1,sz=Math.abs(dv.getFloat32(88,le))||1;
  const voxOff=Math.max(352,Math.round(dv.getFloat32(108,le))||352);
  let scl=dv.getFloat32(112,le),icp=dv.getFloat32(116,le);
  if(!Number.isFinite(scl)||scl===0){scl=1;icp=0;}
  if(!Number.isFinite(icp))icp=0;
  const n=nx*ny*nz,f=new Float32Array(n);
  let mn=Infinity,mx=-Infinity;
  const checkLen=b=>{if(voxOff+n*b>raw.byteLength)throw new Error('NIfTI veri boyutu eksik');};
  if(dtype===2){checkLen(1);const u=new Uint8Array(raw,voxOff,n);for(let i=0;i<n;i++){const v=u[i]*scl+icp;f[i]=v;if(v<mn)mn=v;if(v>mx)mx=v;}}
  else if(dtype===256){checkLen(1);const u=new Int8Array(raw,voxOff,n);for(let i=0;i<n;i++){const v=u[i]*scl+icp;f[i]=v;if(v<mn)mn=v;if(v>mx)mx=v;}}
  else if(dtype===4){checkLen(2);for(let i=0;i<n;i++){const v=dv.getInt16(voxOff+i*2,le)*scl+icp;f[i]=v;if(v<mn)mn=v;if(v>mx)mx=v;}}
  else if(dtype===512){checkLen(2);for(let i=0;i<n;i++){const v=dv.getUint16(voxOff+i*2,le)*scl+icp;f[i]=v;if(v<mn)mn=v;if(v>mx)mx=v;}}
  else if(dtype===8){checkLen(4);for(let i=0;i<n;i++){const v=dv.getInt32(voxOff+i*4,le)*scl+icp;f[i]=v;if(v<mn)mn=v;if(v>mx)mx=v;}}
  else if(dtype===768){checkLen(4);for(let i=0;i<n;i++){const v=dv.getUint32(voxOff+i*4,le)*scl+icp;f[i]=v;if(v<mn)mn=v;if(v>mx)mx=v;}}
  else if(dtype===16){checkLen(4);for(let i=0;i<n;i++){const v=dv.getFloat32(voxOff+i*4,le)*scl+icp;f[i]=Number.isFinite(v)?v:0;if(f[i]<mn)mn=f[i];if(f[i]>mx)mx=f[i];}}
  else if(dtype===64){checkLen(8);for(let i=0;i<n;i++){const v=dv.getFloat64(voxOff+i*8,le)*scl+icp;f[i]=Number.isFinite(v)?v:0;if(f[i]<mn)mn=f[i];if(f[i]>mx)mx=f[i];}}
  else throw new Error('Desteklenmeyen NIfTI veri tipi: '+dtype);
  if(!(mx>mn)){mx=mn+1;}
  /* sform matrisi varsa RAS -> DICOM LPS dönüşümü (-x, -y, +z) */
  const sformCode=dv.getInt16(254,le);
  let O=[0,0,0],r=[1,0,0],c=[0,1,0],nv=[0,0,1];
  if(sformCode>0){
    const s0=[dv.getFloat32(280,le),dv.getFloat32(284,le),dv.getFloat32(288,le),dv.getFloat32(292,le)];
    const s1=[dv.getFloat32(296,le),dv.getFloat32(300,le),dv.getFloat32(304,le),dv.getFloat32(308,le)];
    const s2=[dv.getFloat32(312,le),dv.getFloat32(316,le),dv.getFloat32(320,le),dv.getFloat32(324,le)];
    const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
    O=[-s0[3],-s1[3],s2[3]];
    r=norm([-s0[0],-s1[0],s2[0]]);
    c=norm([-s0[1],-s1[1],s2[1]]);
    nv=norm([-s0[2],-s1[2],s2[2]]);
  }
  /* 16-bit nicemleme ile hacim oluştur */
  const intLike=Number.isInteger(mn)&&Number.isInteger(mx)&&mn>=-32768&&mx<=32767&&f.every((v,i)=>i%64!==0||Math.abs(v-Math.round(v))<1e-4);
  let data,slope=1,icpt=0,dmin,dmax;
  if(intLike){
    data=new Int16Array(n);dmin=Math.round(mn);dmax=Math.round(mx);
    for(let i=0;i<n;i++)data[i]=Math.round(f[i]);
  }else{
    slope=(mx-mn)/65534;icpt=mn;data=new Uint16Array(n);dmin=0;dmax=65534;
    for(let i=0;i<n;i++)data[i]=Math.round((f[i]-icpt)/slope);
  }
  const hist=new Uint32Array(dmax-dmin+1);for(let i=0;i<n;i++)hist[data[i]-dmin]++;
  /* tamsayı maske tespiti (ör. TotalSegmentator / nnU-Net .nii.gz çıktısı) */
  let uniqLabels=[];
  if(intLike&&dmin>=0&&dmax<=64){
    for(let i=1;i<hist.length;i++)if(hist[i]>0)uniqLabels.push(i+dmin);
  }
  const mod=mn<-400&&mx>400?'CT':uniqLabels.length?'SEG':'MR';
  const desc=(name||'NIfTI').replace(/\.nii(\.gz)?$/i,'');
  const t0=new Map([[0x00080060,{vr:'CS',v:[mod]}],[0x0008103E,{vr:'LO',v:[desc]}],[0x00280010,{vr:'US',v:[ny]}],[0x00280011,{vr:'US',v:[nx]}],[0x00280030,{vr:'DS',v:[sy.toFixed(3),sx.toFixed(3)]}],[0x00180050,{vr:'DS',v:[sz.toFixed(3)]}]]);
  const forUid=(S.cur&&S.cur.vol&&S.cur.vol.forUid&&S.cur.vol.nx===nx&&S.cur.vol.ny===ny&&S.cur.vol.nz===nz)?S.cur.vol.forUid:('nii_'+Date.now().toString(36));
  const vol={id:++volCounter,nx,ny,nz,sx,sy,sz,data,color:false,stride:1,psKnown:true,min:dmin,max:dmax,slope,icpt,hist,hmin:mn,hmax:mx,mono1:false,wc:null,ww:null,
    uniform:true,mod,units:mod==='CT'?'HU':'',suv:false,suvF:1,suvPerKg:null,forUid,geom:{O,r,c,n:nv,hasPos:true},std:true,
    sliceTags:Array.from({length:nz},()=>t0),lut:null,lutKey:''};
  const ser={key:`nii_${vol.id}`,name:`${mod} · ${desc} · ${nz} kesit · ${nx}×${ny}`,desc,snum:0,n:nz,entries:null,vol,markers:[],mod,color:false,forUid,niftiLabels:uniqLabels};
  return ser;
}
/* NIfTI tamsayı maskesini doğrudan RTSTRUCT yapısına çevirir */
function niftiMaskToRT(ser){
  const V=ser.vol,labels=ser.niftiLabels||[];if(!labels.length)return 0;
  let added=0;const nxy=V.nx*V.ny;
  for(const lb of labels.slice(0,24)){
    const r=newUserRoi(`${ser.desc}_L${lb}`);
    for(let k=0;k<V.nz;k++){
      const f=new Float32Array(nxy);let has=0;
      for(let i=0;i<nxy;i++){if(V.data[k*nxy+i]===lb){f[i]=-1;has=1;}else f[i]=1;}
      if(!has)continue;
      isoLoops(f,V.nx,V.ny).forEach(L=>{if(L.length>=3)r.contours.push({type:'CLOSED_PLANAR',pts:L.map(p=>vox2pat(V,p[0],p[1],k)),user:true,sz:V.sz});});
    }
    if(r.contours.length){roiChanged(r);added++;}
  }
  return added;
}

/* --- 2) Standart DICOM RTSTRUCT (.dcm) Dışa Aktarma --- */
function exportRTStruct(){
  const sets=(S.rt&&S.rt.sets||[]).filter(st=>st.rois&&st.rois.some(r=>r.contours&&r.contours.length));
  if(!sets.length){setStatus(TX('Dışa aktarılacak RT yapısı yok. Önce bir yapı yükleyin veya çizin.'),true);return;}
  const rois=[];sets.forEach(st=>st.rois.forEach(r=>{if(r.show&&r.contours&&r.contours.length)rois.push(r);}));
  if(!rois.length){setStatus(TX('En az bir görünür RT yapısı seçili olmalıdır.'),true);return;}

  const te=new TextEncoder();
  const uidRoot='2.25.'+String(Date.now())+String(Math.floor(Math.random()*1e6));
  let uSeq=1;const mkUid=()=>uidRoot+'.'+(uSeq++);
  const concat=arrs=>{let n=0;arrs.forEach(a=>n+=a.length);const o=new Uint8Array(n);let p=0;arrs.forEach(a=>{o.set(a,p);p+=a.length;});return o;};
  const u16=(v)=>{const b=new Uint8Array(2);new DataView(b.buffer).setUint16(0,v,true);return b;};
  const u32=(v)=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,v,true);return b;};
  const LONG=new Set(['OB','OW','OF','SQ','UC','UN','UR','UT']);
  const elem=(tag,vr,bytes)=>{
    const pad=(bytes.length&1)?concat([bytes,new Uint8Array([vr==='UI'?0:32])]):bytes;
    const g=tag>>>16,e=tag&0xFFFF;
    if(LONG.has(vr))return concat([u16(g),u16(e),te.encode(vr),u16(0),u32(pad.length),pad]);
    return concat([u16(g),u16(e),te.encode(vr),u16(pad.length),pad]);
  };
  const strEl=(tag,vr,s)=>elem(tag,vr,te.encode(String(s||'')));
  const item=(parts)=>{const body=concat(parts);return concat([u16(0xFFFE),u16(0xE000),u32(body.length),body]);};
  const seqEl=(tag,items)=>elem(tag,'SQ',concat(items));

  const base=S.cur&&S.cur.vol?S.cur.vol:null;
  const t0=base&&base.sliceTags&&base.sliceTags[0]?base.sliceTags[0]:new Map();
  const gv=(t,d='')=>{const e=t0.get(t);return e&&e.v&&e.v[0]!=null?String(e.v[0]):d;};
  const forUid=(base&&base.forUid)||gv(0x00200052)||mkUid();
  const sopUid=mkUid(),studyUid=gv(0x0020000D)||mkUid(),seriesUid=mkUid();
  const now=new Date(),ds=`${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
  const ts=`${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}${String(now.getSeconds()).padStart(2,'0')}`;

  /* File Meta Information (0002,xxxx) */
  const metaBody=concat([
    elem(0x00020001,'OB',new Uint8Array([0,1])),
    strEl(0x00020002,'UI','1.2.840.10008.5.1.4.1.1.481.3'),
    strEl(0x00020003,'UI',sopUid),
    strEl(0x00020010,'UI','1.2.840.10008.1.2.1'),
    strEl(0x00020012,'UI','2.25.1062026'),
    strEl(0x00020013,'SH','YET_DCM_VIEWER')
  ]);
  const meta=concat([new Uint8Array(128),te.encode('DICM'),elem(0x00020000,'UL',u32(metaBody.length)),metaBody]);

  const parseCssRgb=css=>{
    const m=/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(css||'');
    if(m)return `${m[1]}\\${m[2]}\\${m[3]}`;
    const h=/^#([0-9a-f]{6})$/i.exec(css||'');
    if(h){const v=parseInt(h[1],16);return `${(v>>16)&255}\\${(v>>8)&255}\\${v&255}`;}
    return '76\\194\\176';
  };

  const ssRoiItems=[],contRoiItems=[],obsItems=[];
  rois.forEach((r,idx)=>{
    const num=String(idx+1);
    ssRoiItems.push(item([
      strEl(0x30060022,'IS',num),
      strEl(0x30060024,'UI',forUid),
      strEl(0x30060026,'LO',r.name||('ROI_'+num)),
      strEl(0x30060036,'CS','MANUAL')
    ]));
    const cItems=[];
    r.contours.forEach(c=>{
      if(!c.pts||c.pts.length<3)return;
      const flat=c.pts.map(p=>`${(+p[0]).toFixed(2)}\\${(+p[1]).toFixed(2)}\\${(+p[2]).toFixed(2)}`).join('\\');
      cItems.push(item([
        strEl(0x30060042,'CS',c.type||'CLOSED_PLANAR'),
        strEl(0x30060046,'IS',String(c.pts.length)),
        strEl(0x30060050,'DS',flat)
      ]));
    });
    contRoiItems.push(item([
      strEl(0x3006002A,'IS',parseCssRgb(r.css)),
      seqEl(0x30060040,cItems),
      strEl(0x30060084,'IS',num)
    ]));
    obsItems.push(item([
      strEl(0x30060082,'IS',num),
      strEl(0x30060084,'IS',num),
      strEl(0x300600A4,'CS',/ptv|ctv|gtv|target/i.test(r.name||'')?'PTV':'ORGAN')
    ]));
  });

  const dsElems=concat([
    strEl(0x00080005,'CS','ISO_IR 192'),
    strEl(0x00080016,'UI','1.2.840.10008.5.1.4.1.1.481.3'),
    strEl(0x00080018,'UI',sopUid),
    strEl(0x00080020,'DA',gv(0x00080020,ds)),
    strEl(0x00080030,'TM',gv(0x00080030,ts)),
    strEl(0x00080060,'CS','RTSTRUCT'),
    strEl(0x00080070,'LO','DICOM Viewer V.11'),
    strEl(0x0008103E,'LO','Exported RTSTRUCT'),
    strEl(0x00100010,'PN',S.hideNames?'ANONIM':gv(0x00100010,'ANONIM')),
    strEl(0x00100020,'LO',S.hideNames?'ANON':gv(0x00100020,'ANON')),
    strEl(0x00181020,'LO','DICOM Viewer (Yemliha Enes Tuten) '+VER),
    strEl(0x0020000D,'UI',studyUid),
    strEl(0x0020000E,'UI',seriesUid),
    strEl(0x00200052,'UI',forUid),
    strEl(0x30060002,'SH','RTSTRUCT'),
    strEl(0x30060004,'LO','DICOM Viewer Export'),
    strEl(0x30060008,'DA',ds),
    strEl(0x30060009,'TM',ts),
    seqEl(0x30060020,ssRoiItems),
    seqEl(0x30060039,contRoiItems),
    seqEl(0x30060080,obsItems)
  ]);

  const full=concat([meta,dsElems]);
  const blob=new Blob([full],{type:'application/dicom'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=`RTSTRUCT_${ds}_${rois.length}yapi.dcm`;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  setStatus(`${TX('DICOM RTSTRUCT dışa aktarıldı')}: ${rois.length} ${TX('yapı')} (${(full.length/1024).toFixed(1)} KB)`);
  return full;
}

/* --- 3) 3–4 Nokta 3B Landmark Rijit Hizalama (Tam Kabsch / 3×3 Jacobi SVD) --- */
function jacobiSym3(A){
  const M=A.map(r=>r.slice()),V=[[1,0,0],[0,1,0],[0,0,1]];
  for(let it=0;it<40;it++){
    let p=0,q=1,mx=Math.abs(M[0][1]);
    if(Math.abs(M[0][2])>mx){mx=Math.abs(M[0][2]);p=0;q=2;}
    if(Math.abs(M[1][2])>mx){mx=Math.abs(M[1][2]);p=1;q=2;}
    if(mx<1e-12)break;
    const phi=0.5*Math.atan2(2*M[p][q],M[q][q]-M[p][p]),c=Math.cos(phi),s=Math.sin(phi);
    const app=M[p][p],aqq=M[q][q],apq=M[p][q];
    M[p][p]=c*c*app-2*s*c*apq+s*s*aqq;M[q][q]=s*s*app+2*s*c*apq+c*c*aqq;M[p][q]=M[q][p]=0;
    const r=3-p-q,arp=M[r][p],arq=M[r][q];
    M[r][p]=M[p][r]=c*arp-s*arq;M[r][q]=M[q][r]=s*arp+c*arq;
    for(let i=0;i<3;i++){const vp=V[i][p],vq=V[i][q];V[i][p]=c*vp-s*vq;V[i][q]=s*vp+c*vq;}
  }
  const vals=[M[0][0],M[1][1],M[2][2]],ord=[0,1,2].sort((a,b)=>vals[b]-vals[a]);
  return {vals:ord.map(i=>vals[i]),V:[[0,1,2].map(j=>V[0][ord[j]]),[0,1,2].map(j=>V[1][ord[j]]),[0,1,2].map(j=>V[2][ord[j]])]};
}
/* Sabit nokta P_i -> Hareketli nokta Q_i eşlemesi: Q ≈ R*P + t (S.regT formatıyla birebir uyumlu: sabit->hareketli 4×4) */
function kabschRigid(P,Q){
  const n=Math.min(P.length,Q.length);if(n<3)return null;
  const cP=[0,0,0],cQ=[0,0,0];
  for(let i=0;i<n;i++)for(let a=0;a<3;a++){cP[a]+=P[i][a]/n;cQ[a]+=Q[i][a]/n;}
  /* H = sum (P_i - cP) * (Q_i - cQ)^T  =>  R = V * U^T maps P->Q */
  const H=[[0,0,0],[0,0,0],[0,0,0]];
  for(let i=0;i<n;i++)for(let a=0;a<3;a++)for(let b=0;b<3;b++)H[a][b]+=(P[i][a]-cP[a])*(Q[i][b]-cQ[b]);
  const HtH=[[0,0,0],[0,0,0],[0,0,0]];
  for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let k=0;k<3;k++)HtH[a][b]+=H[k][a]*H[k][b];
  const {vals,V}=jacobiSym3(HtH);
  const U=[[0,0,0],[0,0,0],[0,0,0]];
  for(let j=0;j<3;j++){
    const sig=Math.sqrt(Math.max(0,vals[j]));
    if(sig>1e-9){for(let a=0;a<3;a++){let s=0;for(let b=0;b<3;b++)s+=H[a][b]*V[b][j];U[a][j]=s/sig;}}
    else{
      const c0=[U[0][0],U[1][0],U[2][0]],c1=[U[0][1],U[1][1],U[2][1]];
      const cr=[c0[1]*c1[2]-c0[2]*c1[1],c0[2]*c1[0]-c0[0]*c1[2],c0[0]*c1[1]-c0[1]*c1[0]];
      const l=Math.hypot(...cr)||1;U[0][j]=cr[0]/l;U[1][j]=cr[1]/l;U[2][j]=cr[2]/l;
    }
  }
  const mulVUt=(sign)=>{
    const R=[[0,0,0],[0,0,0],[0,0,0]];
    for(let a=0;a<3;a++)for(let b=0;b<3;b++)R[a][b]=V[a][0]*U[b][0]+V[a][1]*U[b][1]+sign*V[a][2]*U[b][2];
    return R;
  };
  let R=mulVUt(1);
  const det=R[0][0]*(R[1][1]*R[2][2]-R[1][2]*R[2][1])-R[0][1]*(R[1][0]*R[2][2]-R[1][2]*R[2][0])+R[0][2]*(R[1][0]*R[2][1]-R[1][1]*R[2][0]);
  if(det<0)R=mulVUt(-1);
  const t=[0,1,2].map(a=>cQ[a]-(R[a][0]*cP[0]+R[a][1]*cP[1]+R[a][2]*cP[2]));
  const M=[[R[0][0],R[0][1],R[0][2],t[0]],[R[1][0],R[1][1],R[1][2],t[1]],[R[2][0],R[2][1],R[2][2],t[2]],[0,0,0,1]];
  let ss=0;const errs=[];
  for(let i=0;i<n;i++){
    const pr=[0,1,2].map(a=>R[a][0]*P[i][0]+R[a][1]*P[i][1]+R[a][2]*P[i][2]+t[a]);
    const e=Math.hypot(pr[0]-Q[i][0],pr[1]-Q[i][1],pr[2]-Q[i][2]);
    errs.push(e);ss+=e*e;
  }
  return {M,R,t,fre:Math.sqrt(ss/n),errs};
}

function landmarkRegWin(){
  const vols=S.series.filter(s=>!s.color&&s.n>=2);
  if(vols.length<2){setStatus(TX('Landmark hizalama için en az 2 hacim serisi yükleyin.'),true);return;}
  const w=mkWin('lmRegWin','3B Landmark Hizalama (3–4 Nokta · Kabsch)',1020);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('3B Landmark Hizalama (3–4 Nokta · Kabsch)');
  w.querySelector('.sub').textContent=TX('Sabit ve hareketli seride en az 3 ortak anatomik noktaya tıklayın; 6 serbestlik dereceli rijit matris hesaplanıp füzyona uygulanır.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');
  let iA=Math.max(0,vols.indexOf(S.cur)),iB=vols.findIndex((_,i)=>i!==iA);if(iB<0)iB=0;
  let kA=ensureVol(vols[iA]).nz>>1,kB=ensureVol(vols[iB]).nz>>1,ptsA=[],ptsB=[],lastRes=null;

  function drawUI(){
    const vA=ensureVol(vols[iA]),vB=ensureVol(vols[iB]);
    kA=clamp(kA,0,vA.nz-1);kB=clamp(kB,0,vB.nz-1);
    b.innerHTML=`
      <div class="cdbar" style="gap:8px">
        <label>${T_('Sabit')} <select id="lmA">${vols.map((s,i)=>`<option value="${i}"${i===iA?' selected':''}>${esc(s.desc||s.name)}</option>`).join('')}</select></label>
        <label>${T_('Hareketli')} <select id="lmB">${vols.map((s,i)=>`<option value="${i}"${i===iB?' selected':''}>${esc(s.desc||s.name)}</option>`).join('')}</select></label>
        <button class="btn go" id="lmGo" type="button"${Math.min(ptsA.length,ptsB.length)<3?' disabled':''}>${T_('Hizala ve Füzyona Uygula')}</button>
        <button class="btn" id="lmClr" type="button">${T_('Noktaları temizle')}</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0">
        <div>
          <div class="cdbar" style="margin-bottom:4px"><b style="color:var(--accent)">${T_('Sabit')} (${ptsA.length} ${T_('nokta')})</b><input id="lmSlA" type="range" min="0" max="${vA.nz-1}" value="${kA}" style="flex:1;accent-color:var(--accent)"><span id="lmLA">${kA+1}/${vA.nz}</span></div>
          <canvas id="lmCvA" width="420" height="420" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;cursor:crosshair"></canvas>
        </div>
        <div>
          <div class="cdbar" style="margin-bottom:4px"><b style="color:#f2b84b">${T_('Hareketli')} (${ptsB.length} ${T_('nokta')})</b><input id="lmSlB" type="range" min="0" max="${vB.nz-1}" value="${kB}" style="flex:1;accent-color:var(--accent)"><span id="lmLB">${kB+1}/${vB.nz}</span></div>
          <canvas id="lmCvB" width="420" height="420" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;cursor:crosshair"></canvas>
        </div>
      </div>
      <div id="lmOut" class="menuhint">${lastRes?`FRE (RMS): ${lastRes.fre.toFixed(2)} mm · Δ(${lastRes.t.map(x=>x.toFixed(1)).join(', ')}) mm`:T_('Her iki görüntüde aynı sırayla en az 3 anatomik nokta tıklayın (tekerlekle kesit değiştirin).')}</div>
    `;
    const drawCv=(cv,V,k,pts,col)=>{
      const ctx=cv.getContext('2d'),W=V.nx,H=V.ny;
      const oc=document.createElement('canvas');oc.width=W;oc.height=H;const ox=oc.getContext('2d'),im=ox.createImageData(W,H),p32=new Uint32Array(im.data.buffer);
      const [ww,wl]=presetWL(V,defaultPreset(V));const lo=wl-ww/2,inv=255/(ww||1),base=k*W*H;
      for(let i=0;i<W*H;i++){let g=((V.data[base+i]*V.slope+V.icpt)-lo)*inv;g=g<0?0:g>255?255:g|0;p32[i]=0xFF000000|(g<<16)|(g<<8)|g;}
      ox.putImageData(im,0,0);ctx.fillStyle='#05080a';ctx.fillRect(0,0,cv.width,cv.height);
      const sc=Math.min(cv.width/(W*V.sx),cv.height/(H*V.sy)),dw=W*V.sx*sc,dh=H*V.sy*sc,x0=(cv.width-dw)/2,y0=(cv.height-dh)/2;
      ctx.drawImage(oc,x0,y0,dw,dh);cv._m={x0,y0,dw,dh,W,H};
      pts.forEach((p,idx)=>{
        const px=x0+(p.v[0]+.5)/W*dw,py=y0+(p.v[1]+.5)/H*dh;
        ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=p.v[2]===k?2:1;ctx.globalAlpha=p.v[2]===k?1:.4;
        ctx.beginPath();ctx.arc(px,py,6,0,6.2832);ctx.stroke();ctx.font='bold 12px monospace';ctx.fillText(String(idx+1),px+8,py-5);
      });
      ctx.globalAlpha=1;
    };
    const cA=b.querySelector('#lmCvA'),cB=b.querySelector('#lmCvB');
    const redraw=()=>{drawCv(cA,vA,kA,ptsA,'#4cc2b0');drawCv(cB,vB,kB,ptsB,'#f2b84b');b.querySelector('#lmLA').textContent=`${kA+1}/${vA.nz}`;b.querySelector('#lmLB').textContent=`${kB+1}/${vB.nz}`;};
    redraw();
    const bind=(cv,V,getK,setK,pts)=>{
      cv.onwheel=e=>{e.preventDefault();setK(clamp(getK()+(e.deltaY>0?1:-1),0,V.nz-1));redraw();};
      cv.onclick=e=>{
        const m=cv._m;if(!m)return;const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)*cv.width/r.width,Y=(e.clientY-r.top)*cv.height/r.height;
        const u=clamp(Math.floor((X-m.x0)/m.dw*m.W),0,m.W-1),v=clamp(Math.floor((Y-m.y0)/m.dh*m.H),0,m.H-1),k=getK();
        pts.push({v:[u,v,k],p:vox2pat(V,u,v,k)});drawUI();
      };
    };
    bind(cA,vA,()=>kA,v=>{kA=v;b.querySelector('#lmSlA').value=v;},ptsA);
    bind(cB,vB,()=>kB,v=>{kB=v;b.querySelector('#lmSlB').value=v;},ptsB);
    b.querySelector('#lmSlA').oninput=e=>{kA=+e.target.value;redraw();};
    b.querySelector('#lmSlB').oninput=e=>{kB=+e.target.value;redraw();};
    b.querySelector('#lmA').onchange=e=>{iA=+e.target.value;ptsA=[];lastRes=null;kA=ensureVol(vols[iA]).nz>>1;drawUI();};
    b.querySelector('#lmB').onchange=e=>{iB=+e.target.value;ptsB=[];lastRes=null;kB=ensureVol(vols[iB]).nz>>1;drawUI();};
    b.querySelector('#lmClr').onclick=()=>{ptsA=[];ptsB=[];lastRes=null;drawUI();};
    b.querySelector('#lmGo').onclick=()=>{
      const n=Math.min(ptsA.length,ptsB.length);if(n<3)return;
      const res=kabschRigid(ptsA.slice(0,n).map(x=>x.p),ptsB.slice(0,n).map(x=>x.p));
      if(!res)return;
      lastRes=res;
      if(!S.regT)S.regT={};
      const fA=vA.forUid||('s'+vA.id),fB=vB.forUid||('s'+vB.id);
      vA.forUid=fA;vB.forUid=fB;
      S.regT[`${fA}|${fB}`]={p:[...res.t,0,0,0],c:[0,0,0],M:res.M};
      goMPR(vols[iA]);setOverlay(vols[iB]);
      setStatus(`${TX('Landmark hizalama uygulandı')}: FRE ${res.fre.toFixed(2)} mm (${n} ${TX('nokta')})`);
      drawUI();
    };
  }
  w._redraw=drawUI;drawUI();w.hidden=false;
}

/* --- 4) Canlı Eşikleme, Çift Görüntü Eşikleme (BT AND/OR PET) & Otomatik Vücut Konturu --- */
function threshSegWin(){
  if(!S.cur||!S.cur.vol||S.cur.vol.color){setStatus(TX('Eşikleme için gri tonlu bir hacim açın.'),true);return;}
  const vol=S.cur.vol;
  const w=mkWin('threshWin','Canlı & Çift Eşikleme · Otomatik Vücut Konturu',780);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('Canlı & Çift Eşikleme · Otomatik Vücut Konturu');
  w.querySelector('.sub').textContent=TX('Eşik aralığını canlı önizleyerek tek tıkla 3B RT yapısı oluşturun (isteğe bağlı ikinci seri AND/OR ile).');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');

  const others=S.series.filter(s=>s!==S.cur&&!s.color&&s.n>=2);
  let lo=isPET(vol.mod)?(vol.suv?2.5:pct(vol,90)):(vol.mod==='CT'?-450:pct(vol,60));
  let hi=vol.hmax;
  let use2=false,s2Idx=0,op2='AND',lo2=0,hi2=100,k0=S.c[2];
  const stp=(vol.hmax-vol.hmin)>500?1:+(Math.max(1e-4,(vol.hmax-vol.hmin)/200).toPrecision(2));

  function drawUI(){
    const s2=use2&&others[s2Idx]?others[s2Idx]:null,v2=s2?ensureVol(s2):null;
    const M2=v2?makeOverlayMap(vol,v2,[0,0,0]):null;
    b.innerHTML=`
      <div class="cp-ctrl" style="margin-bottom:8px">
        <label>${T_('Alt eşik')} <input id="thLoR" type="range" min="${vol.hmin}" max="${vol.hmax}" step="${stp}" value="${lo}"><input id="thLoN" type="number" step="${stp}" value="${fmt(lo)}"></label>
        <label>${T_('Üst eşik')} <input id="thHiR" type="range" min="${vol.hmin}" max="${vol.hmax}" step="${stp}" value="${hi}"><input id="thHiN" type="number" step="${stp}" value="${fmt(hi)}"></label>
        <label>${T_('Kesit')} <input id="thSl" type="range" min="0" max="${vol.nz-1}" value="${k0}" style="width:90px"> <span id="thSlN">${k0+1}/${vol.nz}</span></label>
      </div>
      ${others.length?`
      <div class="cp-ctrl" style="margin-bottom:8px;padding:6px 8px;border:1px solid var(--line);border-radius:8px">
        <label class="chk"><input id="thUse2" type="checkbox"${use2?' checked':''}> ${T_('Çift eşikleme (2. seri)')}</label>
        <select id="thS2"${use2?'':' disabled'}>${others.map((s,i)=>`<option value="${i}"${i===s2Idx?' selected':''}>${esc(s.desc||s.name)}</option>`).join('')}</select>
        <select id="thOp2"${use2?'':' disabled'}><option value="AND"${op2==='AND'?' selected':''}>AND (Ve)</option><option value="OR"${op2==='OR'?' selected':''}>OR (Veya)</option></select>
        <label>${T_('Alt')} <input id="thLo2" type="number" step="any" value="${fmt(lo2)}"${use2?'':' disabled'}></label>
        <label>${T_('Üst')} <input id="thHi2" type="number" step="any" value="${fmt(hi2)}"${use2?'':' disabled'}></label>
      </div>`:''}
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start">
        <canvas id="thCv" width="360" height="360" style="border:1px solid var(--line);border-radius:8px;max-width:100%"></canvas>
        <div style="flex:1;min-width:210px;display:flex;flex-direction:column;gap:8px">
          <input id="thName" type="text" value="${isPET(vol.mod)?T_('PET_Eşik'):T_('Eşik_Yapı')}" placeholder="${T_('Yapı adı')}">
          <button class="btn go" id="thMake" type="button">${T_('3B RT Yapısı Oluştur')}</button>
          ${vol.mod==='CT'?`<button class="btn" id="thBody" type="button">${T_('Otomatik Vücut Konturu (BODY)')}</button>`:''}
          <p id="thInfo" class="menuhint"></p>
        </div>
      </div>`;
    const cv=b.querySelector('#thCv'),ctx=cv.getContext('2d');
    const preview=()=>{
      const W=vol.nx,H=vol.ny,nxy=W*H,base=k0*nxy;
      const oc=document.createElement('canvas');oc.width=W;oc.height=H;const ox=oc.getContext('2d'),im=ox.createImageData(W,H),p32=new Uint32Array(im.data.buffer);
      const loW=S.wl-S.ww/2,invW=255/(S.ww||1);let hit=0;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const idx=y*W+x,val=vol.data[base+idx]*vol.slope+vol.icpt;
        let g=((val-loW)*invW)|0;g=g<0?0:g>255?255:g;
        let ok=val>=lo&&val<=hi;
        if(v2&&M2){
          const sv=sampleVol(v2,M2[0][0]*x+M2[0][1]*y+M2[0][2]*k0+M2[0][3],M2[1][0]*x+M2[1][1]*y+M2[1][2]*k0+M2[1][3],M2[2][0]*x+M2[2][1]*y+M2[2][2]*k0+M2[2][3]);
          const ok2=sv===sv&&(sv*v2.slope+v2.icpt)>=lo2&&(sv*v2.slope+v2.icpt)<=hi2;
          ok=op2==='AND'?(ok&&ok2):(ok||ok2);
        }
        if(ok){hit++;p32[idx]=0xFF000000|(((g*.45+176*.55)|0)<<16)|(((g*.45+194*.55)|0)<<8)|((g*.45+76*.55)|0);}
        else p32[idx]=0xFF000000|(g<<16)|(g<<8)|g;
      }
      ox.putImageData(im,0,0);ctx.fillStyle='#05080a';ctx.fillRect(0,0,cv.width,cv.height);
      const sc=Math.min(cv.width/(W*vol.sx),cv.height/(H*vol.sy)),dw=W*vol.sx*sc,dh=H*vol.sy*sc;
      ctx.drawImage(oc,(cv.width-dw)/2,(cv.height-dh)/2,dw,dh);
      b.querySelector('#thInfo').textContent=`${TX('Kesit alanı')}: ${(hit*vol.sx*vol.sy/100).toFixed(2)} cm² (${hit} px)`;
      b.querySelector('#thSlN').textContent=`${k0+1}/${vol.nz}`;
    };
    preview();
    const bindN=(rId,nId,set)=>{b.querySelector(rId).oninput=e=>{set(+e.target.value);b.querySelector(nId).value=fmt(+e.target.value);preview();};b.querySelector(nId).onchange=e=>{set(+e.target.value);b.querySelector(rId).value=+e.target.value;preview();};};
    bindN('#thLoR','#thLoN',v=>lo=v);bindN('#thHiR','#thHiN',v=>hi=v);
    b.querySelector('#thSl').oninput=e=>{k0=+e.target.value;preview();};
    if(others.length){
      b.querySelector('#thUse2').onchange=e=>{use2=e.target.checked;if(use2&&others[s2Idx]){const V2=ensureVol(others[s2Idx]);lo2=isPET(V2.mod)?(V2.suv?2.5:pct(V2,90)):pct(V2,50);hi2=V2.hmax;}drawUI();};
      b.querySelector('#thS2').onchange=e=>{s2Idx=+e.target.value;const V2=ensureVol(others[s2Idx]);lo2=isPET(V2.mod)?(V2.suv?2.5:pct(V2,90)):pct(V2,50);hi2=V2.hmax;drawUI();};
      b.querySelector('#thOp2').onchange=e=>{op2=e.target.value;preview();};
      b.querySelector('#thLo2').onchange=e=>{lo2=+e.target.value;preview();};
      b.querySelector('#thHi2').onchange=e=>{hi2=+e.target.value;preview();};
    }
    b.querySelector('#thMake').onclick=async()=>{
      const nm=(b.querySelector('#thName').value||'').trim()||TX('Eşik_Yapı');
      const r=newUserRoi(nm),W=vol.nx,H=vol.ny,nxy=W*H;
      for(let k=0;k<vol.nz;k++){
        const f=new Float32Array(nxy);let has=0,base=k*nxy;
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){
          const idx=y*W+x,val=vol.data[base+idx]*vol.slope+vol.icpt;
          let ok=val>=lo&&val<=hi;
          if(v2&&M2){
            const sv=sampleVol(v2,M2[0][0]*x+M2[0][1]*y+M2[0][2]*k+M2[0][3],M2[1][0]*x+M2[1][1]*y+M2[1][2]*k+M2[1][3],M2[2][0]*x+M2[2][1]*y+M2[2][2]*k+M2[2][3]);
            const ok2=sv===sv&&(sv*v2.slope+v2.icpt)>=lo2&&(sv*v2.slope+v2.icpt)<=hi2;
            ok=op2==='AND'?(ok&&ok2):(ok||ok2);
          }
          if(ok){f[idx]=-1;has=1;}else f[idx]=1;
        }
        if(!has)continue;
        isoLoops(f,W,H).forEach(L=>{if(L.length>=4)r.contours.push({type:'CLOSED_PLANAR',pts:L.map(p=>vox2pat(vol,p[0],p[1],k)),user:true,sz:vol.sz});});
      }
      roiChanged(r);setStatus(`${nm}: ${r.contours.length} ${TX('kontur oluşturuldu')} (${roiVolume(r).toFixed(1)} cm³)`);
      w.hidden=true;requestRender();
    };
    if(b.querySelector('#thBody'))b.querySelector('#thBody').onclick=async()=>{
      const r=newUserRoi('BODY'),W=vol.nx,H=vol.ny,nxy=W*H;
      /* her kesitte -450 HU üstünü al, kenardan flood-fill ile dış havayı işaretle -> iç boşluklar (akciğer) otomatik dolar */
      const ext=new Uint8Array(nxy),q=new Int32Array(nxy);
      for(let k=0;k<vol.nz;k++){
        const base=k*nxy;ext.fill(0);let qh=0,qt=0;
        const push=(x,y)=>{const i=y*W+x;if(ext[i])return;const hu=vol.data[base+i]*vol.slope+vol.icpt;if(hu<-450){ext[i]=1;q[qt++]=i;}};
        for(let x=0;x<W;x++){push(x,0);push(x,H-1);}
        for(let y=0;y<H;y++){push(0,y);push(W-1,y);}
        while(qh<qt){
          const i=q[qh++],x=i%W,y=(i/W)|0;
          if(x>0)push(x-1,y);if(x+1<W)push(x+1,y);if(y>0)push(x,y-1);if(y+1<H)push(x,y+1);
        }
        const f=new Float32Array(nxy);let inside=0;
        for(let i=0;i<nxy;i++){if(!ext[i]){f[i]=-1;inside++;}else f[i]=1;}
        if(inside<50)continue;
        /* yalnız en büyük dış konturu tut (masa/gürültü parçalarını at) */
        const loops=isoLoops(f,W,H).filter(L=>L.length>=8).sort((a,b)=>b.length-a.length);
        if(loops[0])r.contours.push({type:'CLOSED_PLANAR',pts:loops[0].map(p=>vox2pat(vol,p[0],p[1],k)),user:true,sz:vol.sz});
      }
      roiChanged(r);setStatus(`BODY: ${r.contours.length} ${TX('kontur')} · ${roiVolume(r).toFixed(1)} cm³`);
      w.hidden=true;requestRender();
    };
  }
  w._redraw=drawUI;drawUI();w.hidden=false;
}

/* --- 5) Kontur 3B Marj / Boolean (A∪B, A∩B, A−B) ve DSC / HD95 Karşılaştırma --- */
function rasterizeROI3D(roi,vol){
  const W=vol.nx,H=vol.ny,Z=vol.nz,nxy=W*H,mask=new Uint8Array(nxy*Z);
  const byK=new Map();
  (roi.contours||[]).forEach(c=>{
    if(!c.pts||c.pts.length<3)return;
    const pts=c.pts.map(p=>pat2vox(vol,p));
    const k=Math.round(pts.reduce((a,p)=>a+p[2],0)/pts.length);
    if(k<0||k>=Z)return;
    if(!byK.has(k))byK.set(k,[]);
    byK.get(k).push(pts.map(p=>[p[0],p[1]]));
  });
  for(const [k,polys] of byK){
    const sl=maskPolys(polys,W,H,0,0);
    for(let i=0;i<nxy;i++)if(sl[i])mask[k*nxy+i]=1;
  }
  return mask;
}
/* 1B Felzenszwalb-Huttenlocher parabolik uzaklık dönüşümü (mm cinsinden tam Öklidyen) */
function edt1d(f,n,sp){
  const v=new Int32Array(n),z=new Float64Array(n+1),d=new Float64Array(n),sp2=sp*sp;
  let k=0;v[0]=0;z[0]=-Infinity;z[1]=Infinity;
  for(let q=1;q<n;q++){
    let s=((f[q]+q*q*sp2)-(f[v[k]]+v[k]*v[k]*sp2))/(2*(q-v[k])*sp2);
    while(s<=z[k]){k--;s=((f[q]+q*q*sp2)-(f[v[k]]+v[k]*v[k]*sp2))/(2*(q-v[k])*sp2);}
    k++;v[k]=q;z[k]=s;z[k+1]=Infinity;
  }
  k=0;
  for(let q=0;q<n;q++){while(z[k+1]<q)k++;const dq=(q-v[k])*sp;d[q]=dq*dq+f[v[k]];}
  return d;
}
function edt3d(bin,nx,ny,nz,sx,sy,sz){
  const nxy=nx*ny,N=nxy*nz,D=new Float32Array(N);
  for(let i=0;i<N;i++)D[i]=bin[i]?0:1e12;
  const fX=new Float64Array(nx),fY=new Float64Array(ny),fZ=new Float64Array(nz);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++){
    const b=k*nxy+j*nx;for(let i=0;i<nx;i++)fX[i]=D[b+i];
    const r=edt1d(fX,nx,sx);for(let i=0;i<nx;i++)D[b+i]=r[i];
  }
  for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){
    const b=k*nxy+i;for(let j=0;j<ny;j++)fY[j]=D[b+j*nx];
    const r=edt1d(fY,ny,sy);for(let j=0;j<ny;j++)D[b+j*nx]=r[j];
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const b=j*nx+i;for(let k=0;k<nz;k++)fZ[k]=D[k*nxy+b];
    const r=edt1d(fZ,nz,sz);for(let k=0;k<nz;k++)D[k*nxy+b]=Math.sqrt(r[k]);
  }
  return D;
}
function maskToRoi(mask,vol,name){
  const r=newUserRoi(name),W=vol.nx,H=vol.ny,nxy=W*H;
  for(let k=0;k<vol.nz;k++){
    const f=new Float32Array(nxy);let has=0,b=k*nxy;
    for(let i=0;i<nxy;i++){if(mask[b+i]){f[i]=-1;has=1;}else f[i]=1;}
    if(!has)continue;
    isoLoops(f,W,H).forEach(L=>{if(L.length>=3)r.contours.push({type:'CLOSED_PLANAR',pts:L.map(p=>vox2pat(vol,p[0],p[1],k)),user:true,sz:vol.sz});});
  }
  roiChanged(r);return r;
}
function compareMasks(mA,mB,vol){
  const W=vol.nx,H=vol.ny,Z=vol.nz,nxy=W*H,N=nxy*Z,vv=vol.sx*vol.sy*vol.sz/1000;
  let a=0,b=0,inter=0;
  for(let i=0;i<N;i++){if(mA[i])a++;if(mB[i])b++;if(mA[i]&&mB[i])inter++;}
  const dsc=(a+b)?2*inter/(a+b):0,iou=(a+b-inter)?inter/(a+b-inter):0;
  /* yüzey vokselleri + 3B uzaklık dönüşümüyle tam HD95 ve MSD (mm) */
  const surf=m=>{
    const s=[];
    for(let k=0;k<Z;k++)for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const q=k*nxy+j*W+i;if(!m[q])continue;
      if(i===0||i===W-1||j===0||j===H-1||k===0||k===Z-1||!m[q-1]||!m[q+1]||!m[q-W]||!m[q+W]||!m[q-nxy]||!m[q+nxy])s.push(q);
    }
    return s;
  };
  const sA=surf(mA),sB=surf(mB);
  const dB=edt3d(mB,W,H,Z,vol.sx,vol.sy,vol.sz),dA=edt3d(mA,W,H,Z,vol.sx,vol.sy,vol.sz);
  const dists=[];
  sA.forEach(q=>dists.push(dB[q]));sB.forEach(q=>dists.push(dA[q]));
  dists.sort((x,y)=>x-y);
  const hd95=dists.length?dists[Math.min(dists.length-1,Math.floor(dists.length*.95))]:0;
  const hdMax=dists.length?dists[dists.length-1]:0;
  const msd=dists.length?dists.reduce((x,y)=>x+y,0)/dists.length:0;
  return {volA:a*vv,volB:b*vv,dsc,iou,hd95,hdMax,msd};
}

function roiOpsWin(){
  if(!S.cur||!S.cur.vol){setStatus(TX('Önce bir BT/MR hacmi açın.'),true);return;}
  const allRois=[];(S.rt&&S.rt.sets||[]).forEach((st,si)=>st.rois.forEach(r=>{if(r.contours&&r.contours.length)allRois.push({r,label:`${S.rt.sets.length>1?'S'+(si+1)+': ':''}${r.name}`});}));
  if(!allRois.length){setStatus(TX('İşlem için en az bir RT yapısı yükleyin veya çizin.'),true);return;}
  const w=mkWin('roiOpsWin','Kontur 3B Marj · Boolean · DSC / HD95',760);
  const T_=t=>esc(TX(t));
  w.querySelector('h2').textContent=TX('Kontur 3B Marj · Boolean · DSC / HD95');
  w.querySelector('.sub').textContent=TX('3B Öklidyen marj (CTV → PTV), Boolean (Birleştir / Kesiştir / Çıkar) ve iki kontur arasında Dice (DSC) + Hausdorff %95.');
  w.querySelector('.wfoot .go').textContent=TX('Kapat');
  const b=w.querySelector('.wbody');
  const opts=allRois.map((o,i)=>`<option value="${i}">${esc(o.label)}</option>`).join('');
  b.innerHTML=`
    <div class="cp-sec" style="border-top:0;margin-top:0;padding-top:0">
      <h3>${T_('3B Marj (Genişlet / Daralt)')}</h3>
      <div class="cp-ctrl">
        <label>${T_('Kaynak')} <select id="roSrc">${opts}</select></label>
        <label>${T_('Marj (mm)')} <input id="roM" type="number" step="0.5" value="5" style="width:70px"></label>
        <label>${T_('Yeni ad')} <input id="roNm" type="text" value="PTV_5mm" style="width:130px"></label>
        <button class="btn go" id="roMargin" type="button">${T_('Marj uygula')}</button>
      </div>
    </div>
    <div class="cp-sec">
      <h3>${T_('Boolean İşlemi (A ∪ B · A ∩ B · A − B)')}</h3>
      <div class="cp-ctrl">
        <label>A <select id="roA">${opts}</select></label>
        <select id="roOp"><option value="union">A ∪ B (${T_('Birleştir')})</option><option value="inter">A ∩ B (${T_('Kesiştir')})</option><option value="sub">A − B (${T_('Çıkar')})</option></select>
        <label>B <select id="roB">${opts}</select></label>
        <label>${T_('Yeni ad')} <input id="roBNm" type="text" value="Boolean_ROI" style="width:130px"></label>
        <button class="btn go" id="roBool" type="button">${T_('Oluştur')}</button>
      </div>
    </div>
    <div class="cp-sec">
      <h3>${T_('Kontur Karşılaştırma (DSC · Jaccard · HD95 · MSD)')}</h3>
      <div class="cp-ctrl">
        <label>A <select id="rcA">${opts}</select></label>
        <label>B <select id="rcB">${opts}</select></label>
        <button class="btn go" id="rcGo" type="button">${T_('Karşılaştır')}</button>
      </div>
      <div id="rcOut" class="calcres" style="margin-top:8px"></div>
    </div>`;
  if(allRois.length>1){b.querySelector('#roB').value='1';b.querySelector('#rcB').value='1';}
  const vol=S.cur.vol;
  b.querySelector('#roMargin').onclick=async()=>{
    const r=allRois[+b.querySelector('#roSrc').value].r,mm=+b.querySelector('#roM').value||0,nm=(b.querySelector('#roNm').value||'').trim()||`${r.name}_${mm}mm`;
    setStatus(TX('3B marj hesaplanıyor…'));await tick();
    const m=rasterizeROI3D(r,vol),out=new Uint8Array(m.length);
    if(mm>=0){const d=edt3d(m,vol.nx,vol.ny,vol.nz,vol.sx,vol.sy,vol.sz);for(let i=0;i<m.length;i++)if(d[i]<=mm)out[i]=1;}
    else{const inv=new Uint8Array(m.length);for(let i=0;i<m.length;i++)inv[i]=m[i]?0:1;const d=edt3d(inv,vol.nx,vol.ny,vol.nz,vol.sx,vol.sy,vol.sz);for(let i=0;i<m.length;i++)if(d[i]>-mm)out[i]=1;}
    const nr=maskToRoi(out,vol,nm);
    setStatus(`${nm}: ${roiVolume(nr).toFixed(2)} cm³ (${nr.contours.length} ${TX('kontur')})`);requestRender();
  };
  b.querySelector('#roBool').onclick=async()=>{
    const rA=allRois[+b.querySelector('#roA').value].r,rB=allRois[+b.querySelector('#roB').value].r,op=b.querySelector('#roOp').value,nm=(b.querySelector('#roBNm').value||'').trim()||'Boolean_ROI';
    setStatus(TX('Boolean hesaplanıyor…'));await tick();
    const mA=rasterizeROI3D(rA,vol),mB=rasterizeROI3D(rB,vol),out=new Uint8Array(mA.length);
    for(let i=0;i<out.length;i++)out[i]=op==='union'?(mA[i]||mB[i]):op==='inter'?(mA[i]&&mB[i]):(mA[i]&&!mB[i])?1:0;
    const nr=maskToRoi(out,vol,nm);
    setStatus(`${nm}: ${roiVolume(nr).toFixed(2)} cm³ (${nr.contours.length} ${TX('kontur')})`);requestRender();
  };
  b.querySelector('#rcGo').onclick=async()=>{
    const rA=allRois[+b.querySelector('#rcA').value].r,rB=allRois[+b.querySelector('#rcB').value].r;
    const out=b.querySelector('#rcOut');out.innerHTML=`<p>${T_('Hesaplanıyor…')}</p>`;await tick();
    const mA=rasterizeROI3D(rA,vol),mB=rasterizeROI3D(rB,vol),c=compareMasks(mA,mB,vol);
    const dv=c.volB-c.volA,dp=c.volA?dv/c.volA*100:0;
    out.innerHTML=`
      <p>DSC (Dice): <b>${c.dsc.toFixed(4)}</b> · Jaccard (IoU): <b>${c.iou.toFixed(4)}</b></p>
      <p>HD95: <b>${c.hd95.toFixed(2)} mm</b> · HDmax: ${c.hdMax.toFixed(2)} mm · MSD: <b>${c.msd.toFixed(2)} mm</b></p>
      <p>A (${esc(rA.name)}): ${c.volA.toFixed(2)} cm³ · B (${esc(rB.name)}): ${c.volB.toFixed(2)} cm³ · Δ: ${dv>=0?'+':''}${dv.toFixed(2)} cm³ (${dp>=0?'+':''}${dp.toFixed(1)}%)</p>`;
  };
  w.hidden=false;
}
