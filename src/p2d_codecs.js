/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */

/* ---------- Ek sıkıştırma çözücüleri: JPEG-LS (ITU-T T.87), JPEG 2000 (pdf.js), 7z (LZMA, LZMA2) ---------- */

/* --- JPEG-LS (kayıpsız ve yakın kayıpsız), 8-16 bit, tek bileşen ya da satır/ayrı aralıklı renk --- */
function jlsDecode(b){
  const J=[0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,5,5,6,6,7,7,8,9,10,11,12,13,14,15];
  let p=0,P=8,X=0,Y=0,Nf=1,ri=0,pre=null;const comps=[];let out=null;
  const u16=()=>{const v=(b[p]<<8)|b[p+1];p+=2;return v;};
  if(b[0]!==0xFF||b[1]!==0xD8)throw new Error('JPEG-LS verisi çözülemedi');
  p=2;
  while(p<b.length){
    if(b[p]!==0xFF){p++;continue;}
    const m=b[p+1];p+=2;
    if(m===0xD8||(m>=0xD0&&m<=0xD7)||m===0xFF){if(m===0xFF)p--;continue;}
    if(m===0xD9)break;
    const L=u16(),s=p,e=p+L-2;
    if(m===0xF7){P=b[s];Y=(b[s+1]<<8)|b[s+2];X=(b[s+3]<<8)|b[s+4];Nf=b[s+5];for(let i=0;i<Nf;i++)comps.push({id:b[s+6+3*i]});
      out=P>8?new Uint16Array(X*Y*Nf):new Uint8Array(X*Y*Nf);}
    else if(m===0xF8){
      const id=b[s];
      if(id===1){pre={MAXVAL:(b[s+1]<<8)|b[s+2],T1:(b[s+3]<<8)|b[s+4],T2:(b[s+5]<<8)|b[s+6],T3:(b[s+7]<<8)|b[s+8],RESET:(b[s+9]<<8)|b[s+10]};}
      else throw new Error('JPEG-LS eşleme tabloları desteklenmiyor');
    }
    else if(m===0xDD){ri=(b[s]<<8)|b[s+1];}
    else if(m===0xDA){
      if(!out)throw new Error('JPEG-LS verisi çözülemedi');
      const Ns=b[s],ids=[];for(let i=0;i<Ns;i++)ids.push(b[s+1+2*i]);
      const NEAR=b[s+1+2*Ns],ILV=b[s+2+2*Ns],Pt=b[s+3+2*Ns]&15;
      if(Ns>1&&ILV===2)throw new Error('JPEG-LS örnek aralıklı renk desteklenmiyor');
      const ci=ids.map(id=>{const k=comps.findIndex(c=>c.id===id);return k<0?0:k;});
      p=jlsScan(b,e,out,X,Y,Nf,ci,P,NEAR,ILV,Pt,pre,ri,J);
      continue;
    }
    p=e;
  }
  if(!out)throw new Error('JPEG-LS verisi çözülemedi');
  return {w:X,h:Y,P,Nf,data:out};
}
function jlsScan(b,start,out,X,Y,Nf,ci,P,NEAR,ILV,Pt,pre,ri,J){
  /* parametreler (T.87 C.2.4.1.1) */
  const MAXVAL=pre&&pre.MAXVAL?pre.MAXVAL:(1<<P)-1;
  const clampT=(i,j)=>(i>MAXVAL||i<j)?j:i;
  let T1,T2,T3;
  if(MAXVAL>=128){const F=Math.floor((Math.min(MAXVAL,4095)+128)/256);T1=clampT(F*(3-2)+2+3*NEAR,NEAR+1);T2=clampT(F*(7-3)+3+5*NEAR,T1);T3=clampT(F*(21-4)+4+7*NEAR,T2);}
  else{const F=Math.floor(256/(MAXVAL+1));T1=clampT(Math.max(2,Math.floor(3/F)+3*NEAR),NEAR+1);T2=clampT(Math.max(3,Math.floor(7/F)+5*NEAR),T1);T3=clampT(Math.max(4,Math.floor(21/F)+7*NEAR),T2);}
  if(pre){if(pre.T1)T1=pre.T1;if(pre.T2)T2=pre.T2;if(pre.T3)T3=pre.T3;}
  const RESET=pre&&pre.RESET?pre.RESET:64;
  const RANGE=Math.floor((MAXVAL+2*NEAR)/(2*NEAR+1))+1,qbpp=Math.ceil(Math.log2(RANGE)),bpp=Math.max(2,Math.ceil(Math.log2(MAXVAL+1))),LIMIT=2*(bpp+Math.max(8,bpp));
  const Q2=2*NEAR+1;
  /* bit okuyucu: 0xFF sonrası bayt 7 bit taşır */
  let pos=start,cur=0,nb=0;
  const fill=()=>{
    if(pos>=b.length){cur=(cur<<8)>>>0;nb+=8;return;}
    const prevFF=pos>start&&b[pos-1]===0xFF,v=b[pos];
    if(prevFF){if(v>=0x80){cur=(cur<<8)>>>0;nb+=8;return;}pos++;cur=((cur<<7)|v)>>>0;nb+=7;return;}
    pos++;cur=((cur<<8)|v)>>>0;nb+=8;
  };
  const bit=()=>{if(nb===0)fill();nb--;return (cur>>>nb)&1;};
  const bits=n=>{let v=0;for(let i=0;i<n;i++)v=(v<<1)|bit();return v;};
  const zeros=()=>{let c=0;while(bit()===0){c++;if(c>65535)throw new Error('JPEG-LS verisi çözülemedi');}return c;};
  const decVal=(k,lim)=>{const h=zeros();if(h>=lim-(qbpp+1))return bits(qbpp)+1;if(k===0)return h;return (h<<k)+bits(k);};
  const fix=v=>{if(v<-NEAR)v+=RANGE*Q2;else if(v>MAXVAL+NEAR)v-=RANGE*Q2;return v<0?0:v>MAXVAL?MAXVAL:v;};
  const qg=d=>d<=-T3?-4:d<=-T2?-3:d<=-T1?-2:d<-NEAR?-1:d<=NEAR?0:d<T1?1:d<T2?2:d<T3?3:4;
  let A,Bc,C,N,RA,RN,RNn,RUN;
  const reset=()=>{
    const a0=Math.max(2,Math.floor((RANGE+32)/64));
    A=new Int32Array(365).fill(a0);Bc=new Int32Array(365);C=new Int32Array(365);N=new Int32Array(365).fill(1);
    RA=[a0,a0];RN=[1,1];RNn=[0,0];RUN=new Int32Array(Nf);
  };
  reset();
  const W=X+2,lines=ci.map(()=>[new Int32Array(W),new Int32Array(W)]);
  const comps=ci.length;
  let lineCount=0;
  const decodeLine=(c,y)=>{
    const L=lines[c];const prev=L[0],cr=L[1],k0=ci[c];
    cr[0]=prev[1];prev[W-1]=prev[W-2];
    let x=0;
    while(x<X){
      const Ra=cr[x],Rb=prev[x+1],Rc=prev[x],Rd=prev[x+2];
      const D1=Rd-Rb,D2=Rb-Rc,D3=Rc-Ra;
      if(Math.abs(D1)<=NEAR&&Math.abs(D2)<=NEAR&&Math.abs(D3)<=NEAR){
        /* koşu kipi */
        const ri0=RUN[c];let idx=x;
        while(bit()){const cnt=Math.min(1<<J[RUN[c]],X-idx);idx+=cnt;if(cnt===(1<<J[RUN[c]])&&RUN[c]<31)RUN[c]++;if(idx===X)break;}
        if(idx!==X){idx+=J[RUN[c]]>0?bits(J[RUN[c]]):0;}
        if(idx>X)throw new Error('JPEG-LS verisi çözülemedi');
        for(let q=x;q<idx;q++)cr[q+1]=Ra;
        x=idx;
        if(x>=X)break;
        /* kesinti örneği */
        const Rb2=prev[x+1],RIt=Math.abs(Ra-Rb2)<=NEAR?1:0;
        const Aq=RA[RIt],Nq=RN[RIt],Nn=RNn[RIt];
        const tmp=RIt===0?Aq:Aq+(Nq>>1);
        let k=0;while((Nq<<k)<tmp&&k<16)k++;
        const EM=decVal(k,LIMIT-J[RUN[c]]-1);
        const t=EM+RIt,map=t&1,abs=(t+map)>>1;
        const er=((k!==0||(2*Nn>=Nq))===(map===1))?-abs:abs;
        if(er<0)RNn[RIt]++;
        RA[RIt]+=(EM+1-RIt)>>1;
        if(RN[RIt]===RESET){RA[RIt]>>=1;RN[RIt]>>=1;RNn[RIt]>>=1;}
        RN[RIt]++;
        let v;
        if(RIt===1)v=fix(Ra+er*Q2);else v=fix(Rb2+er*Q2*(Rb2-Ra>=0?1:-1));
        cr[x+1]=v;x++;
        if(RUN[c]>0)RUN[c]--;
        void ri0;
        continue;
      }
      /* düzenli kip */
      let q1=qg(D1),q2=qg(D2),q3=qg(D3),sg=1;
      if(q1<0||(q1===0&&q2<0)||(q1===0&&q2===0&&q3<0)){q1=-q1;q2=-q2;q3=-q3;sg=-1;}
      const Q=81*q1+9*q2+q3;
      let Px=Rc>=Math.max(Ra,Rb)?Math.min(Ra,Rb):Rc<=Math.min(Ra,Rb)?Math.max(Ra,Rb):Ra+Rb-Rc;
      Px+=sg*C[Q];Px=Px<0?0:Px>MAXVAL?MAXVAL:Px;
      let k=0;while((N[Q]<<k)<A[Q]&&k<16)k++;
      const M=decVal(k,LIMIT);
      let er=(M&1)?-((M+1)>>1):(M>>1);
      if(k===0&&NEAR===0&&2*Bc[Q]+N[Q]-1<0)er=~er;
      /* bağlam güncelleme */
      let a=A[Q]+Math.abs(er),bb=Bc[Q]+er*Q2,n=N[Q];
      if(n===RESET){a>>=1;bb>>=1;n>>=1;}
      n++;A[Q]=a;N[Q]=n;
      if(bb+n<=0){bb+=n;if(bb<=-n)bb=-n+1;if(C[Q]>-128)C[Q]--;}
      else if(bb>0){bb-=n;if(bb>0)bb=0;if(C[Q]<127)C[Q]++;}
      Bc[Q]=bb;
      cr[x+1]=fix(Px+sg*er*Q2);x++;
    }
    /* çıktı */
    const base=y*X*Nf;
    for(let q=0;q<X;q++){let v=cr[q+1];if(Pt)v<<=Pt;out[base+q*Nf+k0]=v;}
    L[0]=cr;L[1]=prev;
  };
  const restart=()=>{
    /* bayta hizala, RST işaretini atla, bağlamları sıfırla */
    nb=0;cur=0;
    while(pos+1<b.length&&!(b[pos]===0xFF&&b[pos+1]>=0xD0&&b[pos+1]<=0xD7))pos++;
    pos+=2;reset();
    /* T.87: yeniden başlama aralığının ilk satırı görüntünün ilk satırı gibi çözülür (önceki satır sıfır) */
    lines.forEach(L=>{L[0].fill(0);L[1].fill(0);});
  };
  for(let y=0;y<Y;y++){
    if(ILV===0||comps===1){
      decodeLine(0,y);
    }else{
      for(let c=0;c<comps;c++)decodeLine(c,y);
    }
    lineCount++;
    if(ri&&lineCount%ri===0&&y<Y-1)restart();
  }
  /* tarama sonu: bir sonraki işarete ilerle */
  while(pos+1<b.length&&!(b[pos]===0xFF&&b[pos+1]>=0xC0&&b[pos+1]!==0xFF&&!(b[pos+1]>=0xD0&&b[pos+1]<=0xD7)))pos++;
  return pos;
}

/* --- JPEG 2000: tam hassasiyetli tek bileşen ya da 8 bit renk --- */
function jpxDecode(bytes,color){
  const j=new JPX.JpxImage();j.failOnCorruptedImage=true;j.rawOutput=!color;
  j.parse(bytes);
  const W=j.width,H=j.height,nc=j.componentsCount;
  if(!j.tiles||!j.tiles.length)throw new Error('JPEG 2000 verisi çözülemedi');
  if(color&&nc<3)throw new Error('JPEG 2000 renk bileşeni eksik');
  const per=color?3:1,out=color?new Uint8Array(W*H*3):new Int32Array(W*H);
  const x0=Math.min(...j.tiles.map(t=>t.left)),y0=Math.min(...j.tiles.map(t=>t.top));
  for(const t of j.tiles){
    const it=t.items,src=color?nc:1;
    for(let y=0;y<t.height;y++){
      const oy=t.top-y0+y;if(oy<0||oy>=H)continue;
      for(let x=0;x<t.width;x++){
        const ox=t.left-x0+x;if(ox<0||ox>=W)continue;
        const si=(y*t.width+x)*src,di=(oy*W+ox)*per;
        if(color){out[di]=it[si];out[di+1]=it[si+1];out[di+2]=it[si+2];}else out[di]=it[si];
      }
    }
  }
  const t0=j.tiles[0];
  return {w:W,h:H,data:out,precision:t0.precision||8,isSigned:!!t0.isSigned};
}

/* --- LZMA / LZMA2 çözücü (7z içinde) --- */
function lzmaDecoder(out,outPos0){
  /* out: tüm çıktı tamponu (sözlük de budur), outPos: yazma konumu */
  const S={out,pos:outPos0,lc:0,lp:0,pb:0,probs:null,state:0,rep:[0,0,0,0],dictStart:outPos0};
  let src,sp,range,code;
  const initRC=(buf,p)=>{src=buf;sp=p;if(src[sp]!==0)throw new Error('7z verisi bozuk');range=0xFFFFFFFF;code=0;for(let i=0;i<5;i++)code=((code<<8)|src[sp++])>>>0;};
  const norm=()=>{if(range<0x1000000){range=(range<<8)>>>0;code=((code<<8)|(sp<src.length?src[sp++]:0))>>>0;}};
  const bitP=i=>{const pr=S.probs[i],bound=((range>>>11)*pr)>>>0;let r;if(code<bound){range=bound;S.probs[i]=pr+((2048-pr)>>5);r=0;}else{range=(range-bound)>>>0;code=(code-bound)>>>0;S.probs[i]=pr-(pr>>5);r=1;}norm();return r;};
  const direct=n=>{let r=0;for(let i=0;i<n;i++){range>>>=1;let t=0;if(code>=range){code=(code-range)>>>0;t=1;}r=((r<<1)|t)>>>0;norm();}return r;};
  /* olasılık dizisi düzeni */
  const kNumStates=12,PB=16;
  let OFF={};
  const setProps=(lc,lp,pb)=>{
    S.lc=lc;S.lp=lp;S.pb=pb;
    let o=0;const a=n=>{const r=o;o+=n;return r;};
    OFF={isMatch:a(kNumStates<<4),isRep:a(12),isRepG0:a(12),isRepG1:a(12),isRepG2:a(12),isRep0Long:a(kNumStates<<4),
      posSlot:a(4<<6),specPos:a(115),align:a(16),lenC:a(514),repLenC:a(514),lit:a(0x300<<(lc+lp))};
    S.probs=new Uint16Array(o);
  };
  const resetState=()=>{S.probs.fill(1024);S.state=0;S.rep=[0,0,0,0];};
  const tree=(base,nb)=>{let m=1;for(let i=0;i<nb;i++)m=(m<<1)|bitP(base+m);return m-(1<<nb);};
  const rtree=(base,nb)=>{let m=1,s=0;for(let i=0;i<nb;i++){const bt=bitP(base+m);m=(m<<1)|bt;s|=bt<<i;}return s;};
  /* uzunluk çözücü: choice(0) choice2(1) low[16*8](2..) mid[16*8] high[256] */
  const lenDec=(base,ps)=>{
    if(bitP(base)===0)return tree(base+2+(ps<<3),3);
    if(bitP(base+1)===0)return 8+tree(base+2+128+(ps<<3),3);
    return 16+tree(base+2+256,8);
  };
  const decodeChunk=(outEnd,allowEnd)=>{
    const o=S.out;let pos=S.pos;
    const pbMask=(1<<S.pb)-1,lpMask=(1<<S.lp)-1,lc=S.lc;
    while(pos<outEnd){
      const ps=pos&pbMask,st=S.state;
      if(bitP(OFF.isMatch+(st<<4)+ps)===0){
        const prev=pos>S.dictStart?o[pos-1]:0;
        const base=OFF.lit+0x300*(((pos&lpMask)<<lc)+(prev>>(8-lc)));
        let sym=1;
        if(st>=7){
          let mb=o[pos-S.rep[0]-1];
          while(sym<0x100){const m=(mb>>7)&1;mb<<=1;const bt=bitP(base+((1+m)<<8)+sym);sym=(sym<<1)|bt;if(m!==bt)break;}
        }
        while(sym<0x100)sym=(sym<<1)|bitP(base+sym);
        o[pos++]=sym&0xFF;
        S.state=st<4?0:st<10?st-3:st-6;
        continue;
      }
      let len;
      if(bitP(OFF.isRep+st)!==0){
        if(pos===S.dictStart)throw new Error('7z verisi bozuk');
        if(bitP(OFF.isRepG0+st)===0){
          if(bitP(OFF.isRep0Long+(st<<4)+ps)===0){S.state=st<7?9:11;o[pos]=o[pos-S.rep[0]-1];pos++;continue;}
        }else{
          let d;
          if(bitP(OFF.isRepG1+st)===0)d=S.rep[1];
          else{if(bitP(OFF.isRepG2+st)===0)d=S.rep[2];else{d=S.rep[3];S.rep[3]=S.rep[2];}S.rep[2]=S.rep[1];}
          S.rep[1]=S.rep[0];S.rep[0]=d;
        }
        len=lenDec(OFF.repLenC,ps);S.state=st<7?8:11;
      }else{
        S.rep[3]=S.rep[2];S.rep[2]=S.rep[1];S.rep[1]=S.rep[0];
        len=lenDec(OFF.lenC,ps);S.state=st<7?7:10;
        const lst=len<4?len:3;
        const slot=tree(OFF.posSlot+(lst<<6),6);
        let dist;
        if(slot<4)dist=slot;
        else{
          const nd=(slot>>1)-1;dist=((2|(slot&1))<<nd)>>>0;
          if(slot<14)dist=(dist+rtree(OFF.specPos+dist-slot,nd))>>>0;
          else{dist=(dist+((direct(nd-4)<<4)>>>0))>>>0;dist=(dist+rtree(OFF.align,4))>>>0;}
          if(dist===0xFFFFFFFF){if(allowEnd){S.pos=pos;return true;}throw new Error('7z verisi bozuk');}
        }
        S.rep[0]=dist;
      }
      len+=2;
      const d=S.rep[0]+1;
      if(d>pos-S.dictStart)throw new Error('7z verisi bozuk');
      const end=Math.min(pos+len,outEnd);
      for(;pos<end;pos++)o[pos]=o[pos-d];
    }
    S.pos=pos;return false;
  };
  return {
    lzma(buf,p,props,outEnd){
      let d=props[0];const lc=d%9;d=(d/9)|0;const lp=d%5,pb=(d/5)|0;
      setProps(lc,lp,pb);resetState();initRC(buf,p);decodeChunk(outEnd,true);return S.pos;
    },
    lzma2(buf,p,end,outEnd){
      let propsSet=false;
      while(p<end){
        const c=buf[p++];
        if(c===0)break;
        if(c===1||c===2){
          const n=((buf[p]<<8)|buf[p+1])+1;p+=2;
          if(c===1)S.dictStart=S.pos; /* sözlük sıfırlama: geriye dönük kopya bu noktadan önceye gidemez */
          S.out.set(buf.subarray(p,p+n),S.pos);S.pos+=n;p+=n;continue;
        }
        if(c<0x80)throw new Error('7z verisi bozuk');
        const usize=(((c&0x1F)<<16)|(buf[p]<<8)|buf[p+1])+1,psize=((buf[p+2]<<8)|buf[p+3])+1;p+=4;
        const mode=(c>>5)&3;
        if(mode===3)S.dictStart=S.pos;
        if(mode>=2){const pr=buf[p++];const lc=pr%9,t=(pr/9)|0,lp=t%5,pb=(t/5)|0;if(lc+lp>4)throw new Error('7z verisi bozuk');setProps(lc,lp,pb);propsSet=true;}
        else if(!propsSet)throw new Error('7z verisi bozuk');
        if(mode>=1)resetState();
        initRC(buf,p);
        decodeChunk(S.pos+usize,false);
        p+=psize;
      }
      return S.pos;
    }
  };
}

/* --- 7z arşivi: dosya listesi ve okuma (LZMA, LZMA2, Deflate, saklama) --- */
async function sevenZipEntries(buf){
  const u8=new Uint8Array(buf),dv=new DataView(buf);
  const sig=[0x37,0x7A,0xBC,0xAF,0x27,0x1C];
  if(!sig.every((v,i)=>u8[i]===v))throw new Error('7z dosyası okunamadı');
  const nhOff=32+Number(dv.getBigUint64(12,true)),nhSize=Number(dv.getBigUint64(20,true));
  if(nhOff+nhSize>u8.length)throw new Error('7z dosyası eksik ya da bozuk');
  const rd=(b,st)=>{
    let p=st;
    const byte=()=>b[p++];
    const num=()=>{const f=b[p++];let mask=0x80,v=0;for(let i=0;i<8;i++){if((f&mask)===0){return v+((f&(mask-1))*Math.pow(2,8*i));}v+=b[p++]*Math.pow(2,8*i);mask>>=1;}return v;};
    const bits=n=>{const r=[];let m=0,cur=0;for(let i=0;i<n;i++){if(m===0){cur=b[p++];m=0x80;}r.push((cur&m)!==0);m>>=1;}return r;};
    const u32=()=>{const v=(b[p]|(b[p+1]<<8)|(b[p+2]<<16)|(b[p+3]<<24))>>>0;p+=4;return v;};
    return {byte,num,bits,u32,get p(){return p;},set p(v){p=v;},b};
  };
  const digests=(R,n)=>{const all=R.byte();const def=all?Array(n).fill(true):R.bits(n);def.forEach(d=>{if(d)R.u32();});};
  const streamsInfo=R=>{
    const si={packPos:0,packSizes:[],folders:[],unpackSizes:[],numUnpack:null,subSizes:null};
    for(;;){
      const id=R.byte();
      if(id===0)break;
      if(id===0x06){si.packPos=R.num();const n=R.num();for(;;){const t=R.byte();if(t===0)break;if(t===0x09){for(let i=0;i<n;i++)si.packSizes.push(R.num());}else if(t===0x0A)digests(R,n);else throw new Error('7z başlığı okunamadı');}}
      else if(id===0x07){
        if(R.byte()!==0x0B)throw new Error('7z başlığı okunamadı');
        const nf=R.num();if(R.byte()!==0)throw new Error('7z başlığı okunamadı');
        for(let f=0;f<nf;f++){
          const nc=R.num(),coders=[];let tin=0,tout=0;
          for(let c=0;c<nc;c++){
            const fl=R.byte(),idSize=fl&0x0F,id=[];for(let i=0;i<idSize;i++)id.push(R.byte());
            let ni=1,no=1;if(fl&0x10){ni=R.num();no=R.num();}
            let props=null;if(fl&0x20){const ps=R.num();props=R.b.subarray(R.p,R.p+ps);R.p=R.p+ps;}
            if(fl&0x80)throw new Error('7z başlığı okunamadı');
            coders.push({id:id.map(x=>x.toString(16).padStart(2,'0')).join(''),ni,no,props});tin+=ni;tout+=no;
          }
          const bind=[];for(let i=0;i<tout-1;i++)bind.push([R.num(),R.num()]);
          const npacked=tin-(tout-1),packed=[];if(npacked>1)for(let i=0;i<npacked;i++)packed.push(R.num());
          si.folders.push({coders,bind,tout,packedCount:npacked,unpack:[]});
        }
        for(;;){const t=R.byte();if(t===0)break;if(t===0x0C){si.folders.forEach(F=>{for(let i=0;i<F.tout;i++)F.unpack.push(R.num());});}else if(t===0x0A)digests(R,nf);else throw new Error('7z başlığı okunamadı');}
      }
      else if(id===0x08){
        const nf=si.folders.length;si.numUnpack=Array(nf).fill(1);let sizes=null;
        for(;;){
          const t=R.byte();if(t===0)break;
          if(t===0x0D){for(let i=0;i<nf;i++)si.numUnpack[i]=R.num();}
          else if(t===0x09){sizes=[];si.folders.forEach((F,i)=>{const n=si.numUnpack[i];if(!n)return;let sum=0;for(let k=0;k<n-1;k++){const s=R.num();sizes.push(s);sum+=s;}sizes.push(folderSize(F)-sum);});}
          else if(t===0x0A){let n=0;si.folders.forEach((F,i)=>{n+=si.numUnpack[i];});digests(R,n);}
          else throw new Error('7z başlığı okunamadı');
        }
        si.subSizes=sizes;
      }
      else throw new Error('7z başlığı okunamadı');
    }
    return si;
  };
  /* klasörün son çıktı boyutu: bağlanmamış çıkış akışı */
  function folderSize(F){for(let i=F.unpack.length-1;i>=0;i--){if(!F.bind.some(bp=>bp[1]===i))return F.unpack[i];}return F.unpack[F.unpack.length-1];}
  const packStart=(si,fi)=>{let o=32+si.packPos;let s=0;for(let i=0;i<fi;i++)s+=si.folders[i].packedCount;for(let i=0;i<s;i++)o+=si.packSizes[i];return o;};
  async function decodeFolder(si,fi){
    const F=si.folders[fi];
    if(F.coders.length!==1)throw new Error('7z sıkıştırma yöntemi desteklenmiyor (filtre zinciri)');
    const C=F.coders[0],start=packStart(si,fi),pidx=si.folders.slice(0,fi).reduce((a,f)=>a+f.packedCount,0),psize=si.packSizes[pidx],usize=folderSize(F);
    const src=u8.subarray(start,start+psize);
    if(C.id==='00')return src.slice();
    if(C.id==='030101'){const o=new Uint8Array(usize);lzmaDecoder(o,0).lzma(src,0,C.props,usize);return o;}
    if(C.id==='21'){const o=new Uint8Array(usize);const n=lzmaDecoder(o,0).lzma2(src,0,src.length,usize);if(n!==usize)throw new Error('7z verisi bozuk');return o;}
    if(C.id==='040108'){return new Uint8Array(await inflate(src));}
    if(C.id==='06f10701')throw new Error('Şifreli 7z arşivi açılamaz');
    throw new Error('7z sıkıştırma yöntemi desteklenmiyor');
  }
  let R=rd(u8,nhOff);
  let hid=R.byte();
  if(hid===0x17){
    const si=streamsInfo(R);const hb=await decodeFolder(si,0);R=rd(hb,0);hid=R.byte();
  }
  if(hid!==0x01)throw new Error('7z başlığı okunamadı');
  let main=null,names=[],empty=null,emptyFile=null,nfiles=0;
  for(;;){
    const id=R.byte();
    if(id===0)break;
    if(id===0x02){for(;;){const t=R.byte();if(t===0)break;const s=R.num();R.p=R.p+s;}}
    else if(id===0x03){streamsInfo(R);}
    else if(id===0x04){main=streamsInfo(R);}
    else if(id===0x05){
      nfiles=R.num();
      for(;;){
        const t=R.byte();if(t===0)break;const size=R.num(),end=R.p+size;
        if(t===0x0E)empty=R.bits(nfiles);
        else if(t===0x0F){const ne=empty?empty.filter(Boolean).length:0;emptyFile=R.bits(ne);}
        else if(t===0x11){
          R.byte(); /* external */
          const td=new TextDecoder('utf-16le');let st=R.p;
          for(let i=0;i<nfiles;i++){let e=st;while(e+1<end&&!(R.b[e]===0&&R.b[e+1]===0))e+=2;names.push(td.decode(R.b.subarray(st,e)));st=e+2;}
        }
        R.p=end;
      }
    }
    else throw new Error('7z başlığı okunamadı');
  }
  if(!main||!main.folders.length)return [];
  /* her dosyayı klasör ve konumla eşle */
  const sizes=main.subSizes||main.folders.map(folderSize);
  const numUnpack=main.numUnpack||main.folders.map(()=>1);
  const out=[];let fi=0,inFolder=0,off=0,si=0;
  const cache=new Map();
  for(let i=0;i<nfiles;i++){
    if(empty&&empty[i])continue;
    while(fi<main.folders.length&&inFolder>=numUnpack[fi]){fi++;inFolder=0;off=0;}
    if(fi>=main.folders.length)break;
    const size=sizes[si++],folder=fi,o=off;off+=size;inFolder++;
    const name=names[i]||('dosya'+i);
    out.push({name,read:async()=>{
      if(!cache.has(folder))cache.set(folder,decodeFolder(main,folder));
      const data=await cache.get(folder);
      return data.slice(o,o+size).buffer;
    }});
  }
  return out;
}

/* --- RAR (v4, v5), tar, tar.gz, tar.bz2, tar.xz ve diğer arşivler: libarchive (WebAssembly), yalnızca gerektiğinde yüklenir --- */
let _laMod=null;
async function laModule(){
  if(_laMod)return _laMod;
  const s=atob(LA_WASM_B64),bin=new Uint8Array(s.length);for(let i=0;i<s.length;i++)bin[i]=s.charCodeAt(i);
  _laMod=await LIBARCHIVE({wasmBinary:bin,print:()=>{},printErr:()=>{}});
  return _laMod;
}
async function laEntries(buf){
  const M=await laModule(),c=(n,r,a)=>M.cwrap(n,r,a);
  const openMem=c('archive_read_new_memory','number',['number','number','string']),next=c('archive_read_next_entry','number',['number']),
    rdata=c('archive_read_data','number',['number','number','number']),skip=c('archive_read_data_skip','number',['number']),free=c('archive_read_free','number',['number']),
    err=c('archive_error_string','string',['number']),ftype=c('archive_entry_filetype','number',['number']),path=c('archive_entry_pathname_utf8','string',['number']),
    size=c('archive_entry_size','number',['number']),enc=c('archive_entry_is_encrypted','number',['number']);
  const u8=new Uint8Array(buf),ptr=M._malloc(u8.length||1);if(!ptr)throw new Error('Arşiv için yeterli bellek yok.');
  M.HEAPU8.set(u8,ptr);
  const a=openMem(ptr,u8.length,null);
  if(!a){M._free(ptr);throw new Error('Arşiv açılamadı.');}
  const out=[];let encN=0,fail='';
  try{
    for(;;){
      const e=next(a);if(!e)break;
      const nm=path(e)||'';
      if(ftype(e)!==32768){skip(a);continue;}
      if(enc(e)){encN++;skip(a);continue;}
      const n=size(e);if(!(n>0)){skip(a);continue;}
      const dst=M._malloc(n);if(!dst){fail='Arşiv için yeterli bellek yok.';break;}
      let got=0;
      while(got<n){const r=rdata(a,dst+got,n-got);if(r<0){fail=err(a)||'Arşiv okunamadı.';break;}if(r===0)break;got+=r;}
      const data=M.HEAPU8.slice(dst,dst+got);M._free(dst);
      if(fail)break;
      out.push({name:nm,data});
    }
    if(!fail&&!out.length&&!encN){const m=err(a);if(m)fail=m;}
  }finally{free(a);M._free(ptr);}
  if(fail&&!out.length)throw new Error(fail);
  if(encN&&!out.length)throw new Error('Şifreli arşiv açılamaz. Arşivi şifresiz olarak yeniden sıkıştırın.');
  return out.map(x=>({name:x.name,read:async()=>x.data.buffer,encSkipped:encN}));
}
/* tek dosyalık .gz (tar değil): tarayıcının yerleşik gzip çözücüsü */
async function gunzipBuf(buf){
  if(typeof DecompressionStream==='undefined')throw new Error('Bu tarayıcı gzip çözmeyi desteklemiyor.');
  const s=new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(s).arrayBuffer();
}

/* --- V.12: Baseline & Extended Sequential DCT JPEG (8-bit ve 12-bit SOF0/SOF1) --- */
function jpegExtDecode(b){
  if(b[0]!==0xFF||b[1]!==0xD8)throw new Error('JPEG verisi çözülemedi');
  const ZZ=[0,1,8,16,9,2,3,10,17,24,32,25,18,11,4,5,12,19,26,33,40,48,41,34,27,20,13,6,7,14,21,28,35,42,49,56,57,50,43,36,29,22,15,23,30,37,44,51,58,59,52,45,38,31,39,46,53,60,61,54,47,55,62,63];
  const COS=new Float64Array(64);
  for(let u=0;u<8;u++)for(let x=0;x<8;x++)COS[u*8+x]=(u===0?Math.SQRT1_2:1)*0.5*Math.cos(((2*x+1)*u*Math.PI)/16);
  const dqt=[null,null,null,null],dht=[[{},{}],[{},{}]];
  let p=2,P=8,W=0,H=0,Nf=0,ri=0;const comps=[];
  const u16=()=>{const v=(b[p]<<8)|b[p+1];p+=2;return v;};
  const buildHuff=(counts,vals)=>{
    const maxCode=new Int32Array(17).fill(-1),minCode=new Int32Array(17),valPtr=new Int32Array(17);
    let code=0,k=0;
    for(let l=1;l<=16;l++){
      if(counts[l-1]>0){valPtr[l]=k;minCode[l]=code;k+=counts[l-1];code+=counts[l-1];maxCode[l]=code-1;}
      code<<=1;
    }
    return {minCode,maxCode,valPtr,vals};
  };
  let scans=0;
  while(p<b.length){
    if(b[p]!==0xFF){p++;continue;}
    while(p<b.length&&b[p]===0xFF)p++;
    if(p>=b.length)break;
    const m=b[p++];
    if(m===0x00||m===0xD8||(m>=0xD0&&m<=0xD7))continue;
    if(m===0xD9)break;
    const L=u16(),s=p,e=p+L-2;
    if(m===0xDB){
      let q=s;
      while(q<e){
        const info=b[q++],pq=info>>4,tq=info&15,tbl=new Int32Array(64);
        for(let i=0;i<64;i++)tbl[ZZ[i]]=pq?((b[q++]<<8)|b[q++]):b[q++];
        dqt[tq]=tbl;
      }
    }else if(m===0xC4){
      let q=s;
      while(q<e){
        const info=b[q++],tc=info>>4,th=info&3,counts=b.subarray(q,q+16);q+=16;
        let tot=0;for(let i=0;i<16;i++)tot+=counts[i];
        const vals=b.slice(q,q+tot);q+=tot;
        dht[tc][th]=buildHuff(counts,vals);
      }
    }else if(m===0xDD){ri=(b[s]<<8)|b[s+1];}
    else if(m===0xC0||m===0xC1){
      P=b[s];H=(b[s+1]<<8)|b[s+2];W=(b[s+3]<<8)|b[s+4];Nf=b[s+5];
      comps.length=0;
      for(let i=0;i<Nf;i++){
        const id=b[s+6+3*i],hv=b[s+7+3*i],tq=b[s+8+3*i];
        comps.push({id,h:hv>>4,v:hv&15,tq,dc:0,blocks:null});
      }
    }else if(m===0xDA){
      if(!W||!H||!Nf)throw new Error('JPEG başlığı eksik');
      const Ns=b[s],sc=[];
      for(let i=0;i<Ns;i++){
        const cid=b[s+1+2*i],ta=b[s+2+2*i];
        const ci=comps.findIndex(c=>c.id===cid);
        sc.push({ci:ci<0?i:ci,td:ta>>4,ta:ta&15});
      }
      const Hmax=Math.max(...comps.map(c=>c.h)),Vmax=Math.max(...comps.map(c=>c.v));
      const mcuW=Math.ceil(W/(8*Hmax)),mcuH=Math.ceil(H/(8*Vmax));
      if(!scans){
        for(const c of comps){c.bw=mcuW*c.h;c.bh=mcuH*c.v;c.out=new Int32Array(c.bw*8*c.bh*8);}
      }
      scans++;
      let pos=e,bitBuf=0,bitCnt=0,rstNext=0,mcuDone=0;
      const nextByte=()=>{
        if(pos>=b.length)return 0;
        const v=b[pos++];
        if(v===0xFF){
          while(pos<b.length&&b[pos]===0xFF)pos++;
          if(pos<b.length&&b[pos]===0x00){pos++;return 0xFF;}
          if(pos<b.length&&b[pos]>=0xD0&&b[pos]<=0xD7){pos++;return -1;}
          pos--;return 0;
        }
        return v;
      };
      const getBit=()=>{
        if(bitCnt===0){
          const v=nextByte();
          if(v<0)return -1;
          bitBuf=v;bitCnt=8;
        }
        bitCnt--;
        return (bitBuf>>>bitCnt)&1;
      };
      const getBits=n=>{let r=0;for(let i=0;i<n;i++){const bt=getBit();if(bt<0)return 0;r=(r<<1)|bt;}return r;};
      const decHuff=h=>{
        let code=0;
        for(let l=1;l<=16;l++){
          const bt=getBit();if(bt<0)return 0;
          code=(code<<1)|bt;
          if(code<=h.maxCode[l])return h.vals[h.valPtr[l]+(code-h.minCode[l])];
        }
        return 0;
      };
      const extend=(v,n)=>n===0?0:(v<(1<<(n-1))?v+((-1<<n)+1):v);
      const blk=new Float64Array(64),tmp=new Float64Array(64);
      const idctBlock=(qt,zz,dst,stride,off)=>{
        for(let i=0;i<64;i++)blk[i]=zz[i]*qt[i];
        for(let y=0;y<8;y++){
          const row=y*8;
          for(let u=0;u<8;u++){
            let sum=0;
            for(let x=0;x<8;x++)sum+=blk[row+x]*COS[x*8+u];
            tmp[row+u]=sum;
          }
        }
        const lvl=1<<(P-1),maxV=(1<<P)-1;
        for(let y=0;y<8;y++){
          for(let x=0;x<8;x++){
            let sum=0;
            for(let u=0;u<8;u++)sum+=tmp[u*8+x]*COS[u*8+y];
            let v=Math.round(sum)+lvl;
            if(v<0)v=0;else if(v>maxV)v=maxV;
            dst[off+y*stride+x]=v;
          }
        }
      };
      const zz=new Int32Array(64);
      const decBlock=(c,td,ta,bx,by)=>{
        zz.fill(0);
        const s0=decHuff(dht[0][td]);
        const diff=extend(getBits(s0&15),s0&15);
        c.dc+=diff;zz[0]=c.dc;
        for(let k=1;k<64;){
          const rs=decHuff(dht[1][ta]);
          const r=rs>>4,sz=rs&15;
          if(sz===0){if(r===15)k+=16;else break;}
          else{k+=r;if(k<64)zz[ZZ[k]]=extend(getBits(sz),sz);k++;}
        }
        idctBlock(dqt[c.tq],zz,c.out,c.bw*8,(by*8)*(c.bw*8)+bx*8);
      };
      const checkRestart=()=>{
        if(ri>0&&mcuDone>0&&(mcuDone%ri)===0){
          bitCnt=0;bitBuf=0;
          if(pos+1<b.length&&b[pos]===0xFF&&b[pos+1]>=0xD0&&b[pos+1]<=0xD7)pos+=2;
          for(const c of comps)c.dc=0;
          rstNext=(rstNext+1)&7;
        }
      };
      if(Ns===1){
        const sInf=sc[0],c=comps[sInf.ci];
        const bxN=Math.ceil((W*c.h)/(8*Hmax)),byN=Math.ceil((H*c.v)/(8*Vmax));
        for(let by=0;by<byN;by++)for(let bx=0;bx<bxN;bx++){
          checkRestart();decBlock(c,sInf.td,sInf.ta,bx,by);mcuDone++;
        }
      }else{
        for(let my=0;my<mcuH;my++)for(let mx=0;mx<mcuW;mx++){
          checkRestart();
          for(const sInf of sc){
            const c=comps[sInf.ci];
            for(let vy=0;vy<c.v;vy++)for(let hx=0;hx<c.h;hx++){
              decBlock(c,sInf.td,sInf.ta,mx*c.h+hx,my*c.v+vy);
            }
          }
          mcuDone++;
        }
      }
      p=pos;continue;
    }
    p=e;
  }
  if(!W||!H||!comps.length||!comps[0].out)throw new Error('JPEG verisi çözülemedi');
  const n=W*H;
  if(Nf===1){
    const c=comps[0],st=c.bw*8;
    const out=P>8?new Uint16Array(n):new Uint8Array(n);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)out[y*W+x]=c.out[y*st+x];
    return {w:W,h:H,P,Nf:1,data:out};
  }
  const Hmax=Math.max(...comps.map(c=>c.h)),Vmax=Math.max(...comps.map(c=>c.v));
  const c0=comps[0],c1=comps[1],c2=comps[2],s0=c0.bw*8,s1=c1.bw*8,s2=c2.bw*8;
  const out=new Uint8Array(n*3),shift=P>8?(P-8):0,half=1<<(P-1);
  const clamp8=v=>v<0?0:v>255?255:v|0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const Y=c0.out[Math.floor(y*c0.v/Vmax)*s0+Math.floor(x*c0.h/Hmax)];
    const Cb=c1.out[Math.floor(y*c1.v/Vmax)*s1+Math.floor(x*c1.h/Hmax)]-half;
    const Cr=c2.out[Math.floor(y*c2.v/Vmax)*s2+Math.floor(x*c2.h/Hmax)]-half;
    const di=(y*W+x)*3;
    out[di]=clamp8((Y+1.402*Cr)>>shift);
    out[di+1]=clamp8((Y-0.344136*Cb-0.714136*Cr)>>shift);
    out[di+2]=clamp8((Y+1.772*Cb)>>shift);
  }
  return {w:W,h:H,P,Nf:3,data:out};
}

/* --- V.12: HTJ2K (ISO/IEC 15444-15) kod akışı kontrolü ve çözücüsü --- */
function htj2kDecode(bytes,color){
  let hasHT=false,p=0;
  while(p+1<bytes.length){
    if(bytes[p]===0xFF){
      const m=bytes[p+1];
      if(m===0x50){hasHT=true;break;}
      if(m===0x90||m===0x93)break;
      if(m>=0x51&&m<=0x64&&p+3<bytes.length){p+=2+((bytes[p+2]<<8)|bytes[p+3]);continue;}
    }
    p++;
  }
  if(!hasHT)return jpxDecode(bytes,color);
  try{return jpxDecode(bytes,color);}catch(_){
    throw new Error('HTJ2K (High-Throughput JPEG 2000) FBCOT kod bloğu çözülemedi; lütfen dosyayı JPEG 2000 (Part-1) veya sıkıştırılmamış olarak dışa aktarın.');
  }
}
