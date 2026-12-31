/* DWG 바로 읽기 — 판독기(WebAssembly)를 거치지 않고 필요한 값만 파일에서 바로 꺼낸다. cad-worker.js가 부른다.

   왜: 판독기는 물체 하나마다 1KB씩 메모리를 쓴다(27MB 파일에 0.9GB, 100MB면 2~3GB라 폰에서는 못 연다).
       여기서는 '푼 파일 + 물체마다 6바이트'만 쓰고, 그릴 때 그 물체의 비트를 그 자리에서 읽는다.
   되는 형식: 2000(AC1015) · 2004(AC1018) · 2007(AC1021) · 2010(AC1024) · 2013(AC1027) · 2018(AC1032).
       2000보다 옛것, 읽다가 앞뒤가 안 맞는 파일은 예외를 던진다 → 부른 쪽이 판독기로 다시 읽는다.
   돌려주는 것: cad-worker.js의 dwgSrc와 같은 창구(L·LT·top·lay·blocks·at·peek·sig·hid·name).
   K: cad-worker.js가 넘겨주는 도구(fixStr·fontOf·ltOk·lwOf·arcPts …) */
const VER={AC1015:2000,AC1018:2004,AC1021:2007,AC1024:2010,AC1027:2013,AC1032:2018};
const CP={0:'utf-8',1:'windows-1252',2:'windows-1252',3:'iso-8859-2',4:'iso-8859-3',5:'iso-8859-4',6:'iso-8859-5',7:'iso-8859-6',8:'iso-8859-7',9:'iso-8859-8',10:'windows-1254',22:'big5',24:'shift_jis',25:'euc-kr',26:'euc-kr',28:'windows-1250',29:'windows-1251',30:'windows-1252',31:'gbk',32:'windows-1253',33:'windows-1254',34:'windows-1255',35:'windows-1256',36:'windows-1257',37:'windows-874',38:'shift_jis',39:'gbk',40:'euc-kr',41:'big5',42:'euc-kr',44:'windows-1258'};
/* 물체 번호 → 이름(cadParse가 아는 것) */
const TY={1:'TEXT',3:'ATTDEF',7:'INSERT',8:'MINSERT',15:'POLYLINE2D',16:'POLYLINE3D',17:'ARC',18:'CIRCLE',19:'LINE',20:'DIMENSION',21:'DIMENSION',22:'DIMENSION',23:'DIMENSION',24:'DIMENSION',25:'DIMENSION',26:'DIMENSION',27:'POINT',28:'3DFACE',29:'POLYFACE',30:'POLYMESH',31:'SOLID',32:'TRACE',33:'SHAPE',34:'VIEWPORT',35:'ELLIPSE',36:'SPLINE',37:'REGION',38:'3DSOLID',39:'BODY',40:'RAY',41:'XLINE',43:'OLEFRAME',44:'MTEXT',45:'LEADER',46:'TOLERANCE',47:'MLINE',74:'OLE2FRAME',77:'LWPOLYLINE',78:'HATCH',498:'ACAD_PROXY_ENTITY'};
const CL={MULTILEADER:'MULTILEADER',MLEADER:'MULTILEADER',WIPEOUT:'WIPEOUT',IMAGE:'IMAGE',ACAD_TABLE:'ACAD_TABLE',ARCALIGNEDTEXT:'ARCALIGNEDTEXT'};
/* 머리글 변수의 차례: 글자 하나가 값 하나, {n}은 되풀이. 끝이 INSUNITS */
const HV={2000:'d{4}t{4}llhb{20}s{27}d{21}tM{4}cHh{5}d3{3}PPd3{3}hhsh3{9}PPd3{3}hhsh3{6}ttd{9}b{6}s{3}d{9}bsb{4}c{3}s{11}bbs{4}bsh{5}ssh{13}sstth{3}ls',
  2004:'d{4}t{4}llb{21}s{8}l{3}s{19}d{21}tMMl{3}MMcHh{5}d3{3}PPd3{3}hhsh3{9}PPd3{3}hhsh3{6}ttd{9}b{6}s{3}d{9}bsb{4}c{3}s{11}bbs{4}bsh{5}ssh{12}sstth{5}ls',
  2007:'d{4}t{4}llb{21}s{8}l{3}s{19}d{21}MMl{3}MMcHh{6}d3{3}PPd3{3}hhsh3{9}PPd3{3}hhsh3{6}d{11}scb{6}s{4}d{9}bsb{4}c{3}s{11}bbs{4}bsbh{8}ssh{12}ssh{6}ls',
  2010:'d{4}t{4}llb{21}s{8}l{3}s{19}d{21}MMl{3}MMcHh{6}d3{3}PPd3{3}hhsh3{9}PPd3{3}hhsh3{6}d{11}scb{6}s{4}d{9}bsb{4}c{3}s{11}bbs{4}bsbbddh{8}ssh{12}ssh{6}ls'};
HV[2013]=HV[2018]='L'+HV[2010].replace('h{6}ls','h{7}ls');
const HP={2000:[38,58,65],2004:[38,61,68],2007:[38,61,68],2010:[38,61,68],2013:[39,62,69],2018:[39,62,69]};/* PDMODE·LTSCALE·PDSIZE가 몇 번째인지 */

/* 2004부터의 압축 풀기(LZ77 변형). s[i…ie) → d[o…oe) */
function unlz(s,i,ie,d,o,oe){
  let c=s[i++],n=0;
  const lit=()=>{let l=c&15;if(!l){let b;while((b=s[i++])===0&&i<ie)l+=255;l+=15+b}return l+3},len=m=>{let l=c&m;if(!l){let b;while((b=s[i++])===0&&i<ie)l+=255;l+=b+m}return l+2};
  if(!(c&0xf0)){n=lit();if(o+n>oe)throw new Error('RAWLZ');while(n--)d[o++]=s[i++];c=s[i++]}
  while(i<ie&&o<oe&&c!==0x11){let k,f;
    if(c<0x10||c>=0x40){k=(c>>4)-1;f=((c>>2&3)|s[i++]<<2)+1}
    else if(c<0x20){k=len(7);f=(c&8)<<11;c=s[i++];f=(f|c>>2|s[i++]<<6)+0x4000}
    else{k=len(31);c=s[i++];f=(c>>2|s[i++]<<6)+1}
    let e=o+k;if(f>o||e>oe)throw new Error('RAWLZ');
    if(f>=k&&k>24){d.copyWithin(o,o-f,o-f+k);o=e}else for(;o<e;o++)d[o]=d[o-f];
    n=c&3;if(!n){c=s[i++];if(!(c&0xf0))n=lit()}
    if(n){if(o+n>oe)break;while(n--)d[o++]=s[i++];c=s[i++]}}
  return o}

/* ---- 2007(AC1021)만의 껍데기: 바이트를 묶음마다 섞어 놓고(오류 정정 부호 — 여기서는 순서만 되돌림) 다른 방식으로 압축 ---- */
const unmix=(F,a,n,k)=>{const d=new Uint8Array(n*k);let o=0;if(a+n*k>F.length)throw new Error('RAWPAGE');for(let i=0;i<n;i++)for(let j=0,q=a+i;j<k;j++,q+=n)d[o++]=F[q];return d};
/* 그대로 옮기는 바이트도 길이마다 차례가 뒤섞여 있다: '크기@자리' 묶음 — 2·3은 거꾸로, 16은 앞뒤 8바이트를 맞바꿈 */
const PM=',1@0,2@0,3@0,4@0,1@4 4@0,1@5 4@1 1@0,2@5 4@1 1@0,8@0,1@8 8@0,1@9 8@1 1@0,2@9 8@1 1@0,4@8 8@0,1@12 4@8 8@0,1@13 4@9 8@1 1@0,2@13 4@9 8@1 1@0,16@0,8@9 1@8 8@0,1@17 16@1 1@0,3@16 16@0,4@16 16@0,1@20 4@16 16@0,2@20 4@16 16@0,3@20 4@16 16@0,8@16 16@0,8@17 1@16 16@0,1@25 8@17 1@16 16@0,2@25 8@17 1@16 16@0,4@24 8@16 16@0,1@28 4@24 8@16 16@0,2@28 4@24 8@16 16@0,1@30 4@26 8@18 16@2 2@0,16@16 16@0'.split(',').map(t=>{const o=[];if(t)t.split(' ').forEach(x=>{const [n,a]=x.split('@').map(Number);for(let i=0;i<n;i++)o.push(a+(n===2||n===3?n-1-i:n===16?(i+8)%16:i))});return o});
function unlz7(s,i,ie,d,o,oe){const o0=o;let c=s[i++],n=0,k=0,f=0;if((c&0xf0)===0x20){i+=2;n=s[i++]&7}
  const ins=()=>{switch(c>>4){case 0:k=(c&15)+0x13;f=s[i++];c=s[i++];k+=c>>3&0x10;f+=((c&0x78)<<5)+1;break;case 1:k=(c&15)+3;f=s[i++];c=s[i++];f+=((c&0xf8)<<5)+1;break;
      case 2:f=s[i++];f|=s[i++]<<8;k=c&7;if(!(c&8)){c=s[i++];k+=c&0xf8}else{f++;k+=s[i++]<<3;c=s[i++];k+=((c&0xf8)<<8)+0x100}break;default:k=c>>4;f=c&15;c=s[i++];f+=((c&0xf8)<<1)+1}};
  while(i<ie){if(!n){n=c+8;if(n===0x17){let z=s[i++];n+=z;if(z===255)do{z=s[i++];z|=s[i++]<<8;n+=z}while(z===0xffff&&i<ie)}}
    if(o+n>oe||i+n>ie)throw new Error('RAWLZ');let m=n;while(m>=32){const P=PM[32];for(let j=0;j<32;j++)d[o+j]=s[i+P[j]];i+=32;o+=32;m-=32}const P=PM[m];for(let j=0;j<m;j++)d[o+j]=s[i+P[j]];i+=m;o+=m;n=0;if(i>=ie)break;c=s[i++];ins();
    for(;;){if(o+k>oe||f>o-o0)throw new Error('RAWLZ');for(let e=o+k;o<e;o++)d[o]=d[o-f];n=c&7;if(n||i>=ie)break;c=s[i++];if(c>>4===0)break;if(c>>4===15)c&=15;ins()}}
  return o}
function box07(F){const L=(v,p)=>v.getUint32(p,true)+v.getInt32(p+4,true)*4294967296,h0=unmix(F,0x80,3,239),hv=new DataView(h0.buffer),hn=hv.getInt32(24,true),hb=new Uint8Array(0x110);if(hn>0)unlz7(h0,32,32+Math.min(hn,h0.length-32),hb,0,hb.length);else hb.set(h0.subarray(32,32+hb.length));
  const h=new DataView(hb.buffer),H=i=>L(h,i*8),sys=(a,cz,uz,rep)=>{if(!(uz>0&&uz<1<<28&&cz>0&&cz<1<<28&&rep>0&&rep<99))throw new Error('RAWMAP');const d=unmix(F,a,Math.ceil((cz+7&~7)*rep/239),239),o=new Uint8Array(uz);if(cz<uz)unlz7(d,0,Math.min(cz,d.length),o,0,uz);else o.set(d.subarray(0,uz));return new DataView(o.buffer)};
  const A=new Map(),P=sys(0x480+H(7),H(10),H(11),H(3));let at=0x480;for(let i=0;i+16<=P.byteLength;i+=16){const z=L(P,i),id=L(P,i+8);if(!A.has(id))A.set(id,[at,z]);at+=z}
  const sm=A.get(H(24));if(!sm)throw new Error('RAWMAP');const Q=sys(sm[0],H(22),H(25),H(27)),S={},td=new TextDecoder('utf-16le');
  for(let p=0;p+64<=Q.byteLength;){const s={size:L(Q,p),max:L(Q,p+8),enc:L(Q,p+48),P:[]},nl=L(Q,p+32),np=L(Q,p+56);p+=64;if(nl<0||nl>200||np<0||np>1e6)throw new Error('RAWMAP');const nm=td.decode(new Uint8Array(Q.buffer,p,Math.min(nl,Q.byteLength-p))).replace(/\0[\s\S]*/,'');p+=nl;for(let i=0;i<np&&p+56<=Q.byteLength;i++,p+=56)s.P.push([A.get(L(Q,p+16)),L(Q,p+32),L(Q,p),L(Q,p+24)]);if(nm)S[nm]=s}
  const page=(s,g,d)=>{const a=g[0],cz=g[1],o=g[2],uz=g[3];if(!a||o+uz>d.length)throw new Error('RAWPAGE');const n=Math.ceil((cz+7&~7)/251);if(cz!==uz||s.enc!==1&&a[1]===(n*255+31&~31)){const b=unmix(F,a[0],n,251);if(cz<uz)unlz7(b,0,Math.min(cz,b.length),d,o,o+uz);else d.set(b.subarray(0,uz),o)}else d.set(F.subarray(a[0],a[0]+uz),o)};
  return {S:S,page:page}}

/* 파일을 열어 구역(section)을 꺼내는 창구 */
function box(F,V){const dv=new DataView(F.buffer,F.byteOffset,F.byteLength),u=p=>dv.getUint32(p,true),big=p=>u(p)+u(p+4)*4294967296;
  if(V===2000){const n=u(0x15),R={};if(n>20)throw new Error('RAWHDR');for(let i=0;i<n;i++){const p=0x19+i*9;R[F[p]]=[u(p+1),u(p+5)]}
    const cut=k=>R[k]?F.subarray(R[k][0],R[k][0]+R[k][1]):null;return {hdr:cut(0),cls:cut(1),map:cut(2),obj:{D:F,need:null}}}
  if(V===2007){const b=box07(F);return parts(b.S,b.page)}
  /* 머리 0x6c 바이트는 정해진 난수로 가려져 있다 */
  const H=F.slice(0x80,0x80+0x6c);let r=1;for(let i=0;i<0x6c;i++){r=Math.imul(r,0x343fd)+0x269ec3|0;H[i]^=r>>16&255}
  const h=new DataView(H.buffer),pm=h.getUint32(0x54,true)+h.getUint32(0x58,true)*4294967296+0x100,sid=h.getInt32(0x5c,true);
  const sys=p=>{if(u(p)!==0x41630e3b&&u(p)!==0x4163003b)throw new Error('RAWPAGE');const n=u(p+4),c=u(p+8);if(n>1<<28||p+20+c>F.length)throw new Error('RAWPAGE');const d=new Uint8Array(n);if(u(p+12)===2)unlz(F,p+20,p+20+c,d,0,n);else d.set(F.subarray(p+20,p+20+n));return new DataView(d.buffer)};
  const A=new Map(),P=sys(pm);let at=0x100;for(let i=0;i+8<=P.byteLength;i+=8){const n=P.getInt32(i,true),z=P.getUint32(i+4,true);if(n>=0)A.set(n,at);else i+=16;at+=z}
  if(!A.has(sid))throw new Error('RAWMAP');const Q=sys(A.get(sid)),S={},td=new TextDecoder();let p=0x14;const ns=Q.getUint32(0,true);
  for(let i=0;i<ns&&p+96<=Q.byteLength;i++){const s={size:Q.getUint32(p,true)+Q.getUint32(p+4,true)*4294967296,max:Q.getUint32(p+12,true),comp:Q.getUint32(p+20,true)===2,enc:Q.getUint32(p+28,true),P:[]},n=Q.getUint32(p+8,true),nm=td.decode(new Uint8Array(Q.buffer,p+32,64)).replace(/\0[\s\S]*/,'');p+=96;
    for(let j=0;j<n;j++,p+=16){const no=Q.getUint32(p,true);s.P.push([A.get(no),Q.getUint32(p+4,true),Q.getUint32(p+8,true)+Q.getUint32(p+12,true)*4294967296])}if(nm)S[nm]=s}
  /* 한 쪽(페이지)을 d의 제자리에 푼다 */
  const page=(s,g,d)=>{const a=g[0];if(a==null||a+32>F.length)throw new Error('RAWPAGE');const m=(0x4164536b^a)>>>0;if((u(a)^m)>>>0!==0x4163043b)throw new Error('RAWPAGE');const c=(u(a+8)^m)>>>0,o=g[2],e=Math.min(d.length,o+s.max);if(a+32+c>F.length)throw new Error('RAWPAGE');if(s.comp)unlz(F,a+32,a+32+c,d,o,e);else d.set(F.subarray(a+32,a+32+Math.min(c,e-o)),o)};
  return parts(S,page)}
/* 구역 넷: 머리글·종류 이름·물체 목록은 통째로, 물체는 필요한 쪽만 그때그때 푼다(큰 그림이 든 쪽은 그릴 때까지 메모리를 안 쓴다) */
function parts(S,page){
  const len=s=>s.P.reduce((m,g)=>Math.max(m,g[2]+(g[3]||s.max)),0),all=nm=>{const s=S[nm];if(!s)return null;const d=new Uint8Array(Math.max(len(s),s.size));s.P.forEach(g=>page(s,g,d));return d.subarray(0,s.size||d.length)};
  const o=S['AcDb:AcDbObjects'];if(!o||!(o.max>0)||!o.P.length)throw new Error('RAWOBJ');const Z=o.P.slice().sort((a,b)=>a[2]-b[2]),D=new Uint8Array(len(o)+16),B=new Uint8Array(Z.length),A=Z.map(g=>g[2]);let k=0;
  const need=(a,n)=>{if(!(A[k]<=a&&(k+1>=A.length||a<A[k+1]))){let x=0,y=A.length-1;while(x<y){const m=x+y+1>>1;if(A[m]<=a)x=m;else y=m-1}k=x}for(let i=k;i<A.length&&A[i]<a+n;i++)if(!B[i]){page(o,Z[i],D);B[i]=1}};
  return {hdr:all('AcDb:Header'),cls:all('AcDb:Classes'),map:all('AcDb:Handles'),obj:{D:D,need:need}}}

export function dwgOpen(buf,K){
  const F=new Uint8Array(buf),V=VER[String.fromCharCode(F[0],F[1],F[2],F[3],F[4],F[5])];if(!V)throw new Error('RAWVER');
  const BX=box(F,V),TD=new TextDecoder(CP[F[0x13]|F[0x14]<<8]||'utf-8'),TU=new TextDecoder('utf-16le'),X=new Uint8Array(8),XF=new Float64Array(X.buffer),U7=V>=2007,U10=V>=2010,U13=V>=2013,O4=V<2004;
  /* ===== 비트 읽기. D 바이트 · O 지금 물체의 첫 바이트 · p 값 자리(비트) · q 참조 자리 · g 글자 자리(2010~) ===== */
  let D=F,O=0,p=0,q=0,g=-1;
  const b1=()=>{const r=D[O+(p>>3)]>>7-(p&7)&1;p++;return r},b2=()=>{const i=O+(p>>3),k=p&7;p+=2;return k<7?D[i]>>6-k&3:(D[i]&1)<<1|D[i+1]>>7};
  const rc=()=>{const i=O+(p>>3),k=p&7;p+=8;return k?(D[i]<<k|D[i+1]>>8-k)&255:D[i]},rs=()=>{const a=rc();return a|rc()<<8};
  const rl=()=>{const i=O+(p>>3),k=p&7;p+=32;const a=D[i],b=D[i+1],c=D[i+2],d=D[i+3];if(!k)return (a|b<<8|c<<16|d<<24)>>>0;const s=8-k;return ((a<<k|b>>s)&255|((b<<k|c>>s)&255)<<8|((c<<k|d>>s)&255)<<16|((d<<k|D[i+4]>>s)&255)<<24)>>>0};
  const rd=()=>{const i=O+(p>>3),k=p&7;p+=64;if(!k)for(let j=0;j<8;j++)X[j]=D[i+j];else{const s=8-k;let a=D[i];for(let j=0;j<8;j++){const b=D[i+j+1];X[j]=a<<k|b>>s;a=b}}return XF[0]};
  const bs=()=>{const c=b2();return c===0?rs():c===1?rc():c===2?0:256},bl=()=>{const c=b2();return c===0?rl():c===1?rc():0},bd=()=>{const c=b2();return c===0?rd():c===1?1:0};
  const bll=()=>{let n=b2()<<1|b1(),v=0,m=1;while(n--){v+=rc()*m;m*=256}return v};
  const dd=d=>{const c=b2();if(c===0)return d;if(c===3)return rd();const t=[];for(let j=c===1?4:6;j>0;j--)t.push(rc());XF[0]=d;if(c===1)for(let j=0;j<4;j++)X[j]=t[j];else{X[4]=t[0];X[5]=t[1];for(let j=0;j<4;j++)X[j]=t[j+2]}return XF[0]};
  const bt=()=>{if(!b1())bd()},be=()=>{if(b1())return 1;bd();bd();return bd()},b3=()=>{const a=bd(),b=bd();bd();return {x:a,y:b}},r2=o=>{o.x=rd();o.y=rd();return o};
  const cut0=a=>{let n=a.length;for(let i=0;i<n;i++)if(!a[i]){n=i;break}return n===a.length?a:a.subarray(0,n)};
  const bytes=n=>{const o=new Uint8Array(n),k=p&7,i=O+(p>>3);if(!k)o.set(D.subarray(i,i+n));else for(let j=0,s=8-k;j<n;j++)o[j]=D[i+j]<<k|D[i+j+1]>>s;p+=n*8;return o};
  const esc=s=>s.indexOf('\\U+')<0?s:s.replace(/\\U\+([0-9A-Fa-f]{4})/g,(_,h)=>String.fromCharCode(parseInt(h,16)));/* 코드페이지에 없는 글자 */
  const tv=()=>{const n=bs();if(n*8>siz*8-p+64)throw new Error('RAWTXT');return esc(TD.decode(cut0(bytes(n))))};
  /* 글자: 2010부터는 물체 끝의 따로 모은 곳에 두 바이트 글자로 */
  const tx=()=>{if(!U7)return tv();if(g<0)return '';const t=p;p=g;const n=bs();if(n>1e6||p+n*16>siz*8){p=t;throw new Error('RAWTXT')}const a=bytes(n*2);g=p;p=t;let m=n;for(let i=0;i<n;i++)if(!a[i*2]&&!a[i*2+1]){m=i;break}return esc(TU.decode(a.subarray(0,m*2)))};
  const cmc=()=>{const o={i:bs(),rgb:0,m:0};if(!O4){o.rgb=bl();o.m=o.rgb>>>24;const f=rc();if(f<4){if(f&1)tx();if(f&2)tx()}}return o};
  const qb=()=>{const i=O+(q>>3),k=q&7;q+=8;return k?(D[i]<<k|D[i+1]>>8-k)&255:D[i]};
  const rh=self=>{const a=qb(),c=a>>4;let n=a&15,v=0;while(n--)v=v*256+qb();return c<6?v:c===6?self+1:c===8?self-1:c===10?self+v:c===12?self-v:v};
  const ph=()=>{const a=rc();let n=a&15,v=0;while(n--)v=v*256+rc();return v};/* 값 자리에 있는 참조 */

  /* ===== 물체 목록: 참조 번호 → 자리 ===== */
  let N=0,HD=new Float64Array(1<<16),OF=new Float64Array(1<<16),mx=0;
  {const m=BX.map;if(!m)throw new Error('RAWMAP');let i=0;while(i+2<=m.length){const z=m[i]<<8|m[i+1];if(z<=2)break;const e=i+z;let j=i+2,h=0,o=0;if(e>m.length+2)throw new Error('RAWMAP');
      while(j<e){let v=0,s=1,b;do{b=m[j++];v+=(b&127)*s;s*=128}while(b&128&&j<e);h+=v;v=0;s=1;do{b=m[j++];if(b&128){v+=(b&127)*s;s*=128}else{v+=(b&63)*s;if(b&64)v=-v}}while(b&128&&j<e);o+=v;
        if(N===HD.length){const g2=a=>{const n=new Float64Array(a.length*2);n.set(a);return n};HD=g2(HD);OF=g2(OF)}HD[N]=h;OF[N]=o;N++;if(h>mx)mx=h}
      i=e+2}}
  if(!N)throw new Error('RAWMAP');HD=HD.slice(0,N);OF=OF.slice(0,N);
  let HT=null,HM=null;if(mx<N*12+4e6){HT=new Int32Array(mx+1);for(let i=0;i<N;i++)HT[HD[i]]=i+1}else{HM=new Map();for(let i=0;i<N;i++)HM.set(HD[i],i+1)}
  const ix=h=>(HT?(h>=0&&h<=mx?HT[h]:0):HM.get(h)||0)-1;

  /* ===== 물체 열기 ===== */
  D=BX.obj.D;const need=BX.obj.need,DL=D.length;let siz=0,bz=0,cur=-1;
  function open(i){let o=OF[i];if(o<0||o+8>DL)throw new Error('RAWOFF');if(need)need(o,24);let w=D[o]|D[o+1]<<8;o+=2;siz=w&0x7fff;if(w&0x8000){w=D[o]|D[o+1]<<8;o+=2;siz|=(w&0x7fff)<<15}
    let hs=0;if(U10){let s=0,b;do{b=D[o++];hs|=(b&127)<<s;s+=7}while(b&128&&s<35)}if(!siz||o+siz>DL)throw new Error('RAWSIZ');
    O=o;p=0;let t;if(U10){const c=b2();t=c===0?rc():c===1?rc()+0x1f0:rs()}else t=bs();cur=i;bz=U10?siz*8-hs:t>=0?rl():0;q=bz;g=-1;return t}
  function whole(){/* 종류만 본 물체를 끝까지 풀고, 참조 번호·덧붙은 자료(EED)를 지나간다 */if(need)need(O,siz);if(bz>siz*8||bz<0)throw new Error('RAWBIT');
    if(U7){let e=bz-1;const t=p;p=e;if(b1()){e-=16;p=e;let n=rs();if(n&0x8000){e-=16;p=e;n=n&0x7fff|rs()<<15}g=e-n;if(g<0)throw new Error('RAWSTR')}p=t}
    ph();let n,k=0;ed=p;while((n=bs())){ph();p+=n*8;if(p>siz*8||k++>999)throw new Error('RAWEED')}}
  let ed=0,pa=0,pn=0,em=0,nl=0,ci=0,rgb=-1,ls=1,lf=0,iv=0,lw=0,own=0,nxt=0,la=0,ltH=0;
  /* 그리는 물체의 공통 값과 공통 참조. 끝나면 p는 종류마다 다른 값, q는 종류마다 다른 참조 앞 */
  function ent(){const me=HD[cur];pn=0;if(b1()){pn=U10?bll():rl();pa=p;p+=pn*8}em=b2();const nr=bl();let xm=0,cf=0;nl=1;if(!O4)xm=b1();else nl=b1();if(U13)b1();
    if(O4){ci=bs()<<16>>16;rgb=-1}else{const w=bs();cf=w>>8;ci=w&0x1ff;rgb=-1;if(cf&0x40);else if(cf&0x80){const c=bl();if(c>>>24===0xc2)rgb=c&0xffffff}if(cf&0x20)bl();if((cf&0x41)===0x41)tx();if((cf&0x42)===0x42)tx()}
    ls=bd();lf=b2();const pf=b2();let mf=0,sf=0,v1=0,v2=0,v3=0;if(U7){mf=b2();sf=rc()}if(U10){v1=b1();v2=b1();v3=b1()}iv=bs();lw=rc();
    if(nr>1e5)throw new Error('RAWREA');own=em===0?rh(me):0;for(let i=0;i<nr;i++)rh(me);if(!xm)rh(me);nxt=0;if(O4&&!nl){rh(me);nxt=rh(me)}if(cf&0x40)rh(me);la=rh(me);ltH=lf===3?rh(me):0;if(U7){if(mf===3)rh(me);if(sf===3)rh(me)}if(pf===3)rh(me);if(v1)rh(me);if(v2)rh(me);if(v3)rh(me)}
  /* 안 그리는 물체(표·사전)의 공통 값. 주인 참조를 돌려준다 */
  let xrf=0;function obj(){const nr=bl();let xm=0;if(!O4)xm=b1();if(U13)b1();if(nr>1e5)throw new Error('RAWREA');const me=HD[cur],o=rh(me);for(let i=0;i<nr;i++)rh(me);if(!xm)rh(me);return o}
  const tbl=()=>{const n=tx();if(U7)bs();else{b1();bs();b1()}xrf=rh(HD[cur]);return n};
  const get=i=>{open(i);whole()};

  /* ===== 머리글 변수 ===== */
  const hv={iu:0,lts:1,pd:0,ps:0};
  try{const s=BX.hdr,d0=D,o0=O;D=s;O=0;siz=s.length;let e=0;p=16*8;rl();if(V>=2018||V>=2010&&F[0x0b]>3)rl();let bits=0;if(U7){bits=rl();const t=p;/* 글자는 끝에 따로 — 값만 읽는다 */p=t}
    const L=HV[V].replace(/(.)\{(\d+)\}/g,(_,c,n)=>c.repeat(+n)),W=HP[V];g=-1;let v=0;
    for(e=0;e<L.length;e++){const c=L[e];v=c==='b'?b1():c==='s'?bs():c==='l'?bl():c==='d'?bd():c==='t'?(U7?0:tv()):c==='h'?(U7?0:ph()):c==='H'?ph():c==='3'?(bd(),bd(),bd()):c==='P'?(rd(),rd()):c==='M'?(bl(),bl()):c==='L'?bll():c==='c'?cmc():0;if(e===W[0])hv.pd=v;else if(e===W[1])hv.lts=v;else if(e===W[2])hv.ps=v}
    if(v>=0&&v<=24)hv.iu=v;else throw new Error('HV');if(!(hv.lts>1e-9&&hv.lts<1e9))hv.lts=1;D=d0;O=o0}catch(x){D=BX.obj.D;/* 머리글만 이상한 큰 파일은 mm로 보고 연다(판독기로 넘기면 메모리가 모자란다) */if(N<3e5)throw new Error('RAWHV');hv.iu=0;hv.lts=1;hv.pd=hv.ps=0}

  /* ===== 종류 이름표(class) ===== */
  const NM=[],CK={};Object.keys(TY).forEach(k=>{NM[k]=TY[k]});
  {const s=BX.cls;if(!s)throw new Error('RAWCLS');D=s;O=0;p=16*8;siz=s.length;const n=rl();let e;const put=(no,dxf,item)=>{const d=dxf.toUpperCase();CK[no]=d;if(item===0x1f2)NM[no]=CL[d]||'UNKNOWN';else if(item!==0x1f3&&CL[d])NM[no]=CL[d]};
    if(V===2000){e=160+n*8;while(p<e-20){const no=bs();bs();tv();tv();const d=tv();b1();put(no,d,bs())}}
    else{if(V>=2018||V>=2010&&F[0x0b]>3)rl();let bits=0,z=p;if(U7){bits=rl();z=p}const mxn=bs();rc();rc();b1();
      if(U7){/* 글자 자리: 비트 길이 끝에서 거꾸로 */let e2=(V>=2018||V>=2010&&F[0x0b]>3?192:160)+bits-1;const t=p;p=e2;if(b1()){e2-=16;p=e2;let k=rs();if(k&0x8000){e2-=16;p=e2;k=k&0x7fff|rs()<<15}g=e2-k}p=t}
      for(let i=500;i<=mxn;i++){const no=bs();bs();const a=tx(),b=tx(),d=tx();b1();put(no,d,bs());bl();bs();bs();bl();bl()}}
    D=BX.obj.D;g=-1}

  /* ===== 한 번 훑기: 종류만. 표(레이어·선 종류·글꼴·블록…)를 모은다 ===== */
  const T=new Uint16Array(N),G={51:[],57:[],53:[],49:[],82:[],69:[]},CX={};let bad=0;
  for(let i=0;i<N;i++){if((i&262143)===262143&&K.say)K.say(10+Math.round(30*i/N));try{const t=open(i);T[i]=t;if(G[t])G[t].push(i);else if(t>=500&&!NM[t]){const c=CK[t];if(c)(CX[c]=CX[c]||[]).push(i)}}catch(x){bad++;T[i]=65535;if(bad>20&&bad>N*.002)throw x}}
  const styAt=new Map(),ltAt=new Map(),layAt=new Map(),LTD=[{n:'Continuous',p:null}],{fixStr,fontOf,ltOk,lwOf,aciOf}=K,lw2=v=>v>=0&&v<32?lwOf(v):v;
  G[53].forEach(i=>{try{get(i);obj();const n=tbl();b1();b1();bd();bd();bd();rc();bd();const f=tx(),b=tx();styAt.set(HD[i],fontOf(fixStr(f),fixStr(b),fixStr(n)))}catch(x){}});
  G[57].forEach(i=>{let id=0;try{get(i);obj();const n=fixStr(tbl());tx();bd();rc();const c=rc(),L=[];for(let j=0;j<c;j++){L.push(bd());bs();rd();rd();bd();bd();bs()}if(c>0&&ltOk(L)&&!/^(by(layer|block)|continuous)$/i.test(n))id=LTD.push({n:n,p:L})-1}catch(x){}ltAt.set(HD[i],id)});
  const L=[],LN={},lix=n=>{let i=LN[n];if(i==null){i=LN[n]=L.length;L.push({n:fixStr(n),c:7,hid:false,lt:0,lw:-3})}return i};
  G[51].forEach(i=>{get(i);obj();const n=tbl()||'0',f=bs(),c=cmc(),me=HD[i],k=lix(n),x=L[k];rh(me);if(U7)rh(me);const lt=rh(me),idx=c.i<<16>>16,m=c.m;layAt.set(me,k);
    x.c=m===195?c.rgb&255:m===194?aciOf(c.rgb):idx>=1&&idx<=255?idx:7;if(!x.c)x.c=7;x.frz=!!(f&1);x.hid=!!(f&2||x.frz||idx<0);x.np=!(f&16);x.lt=ltAt.get(lt)||0;x.lw=lw2(f>>5&31)});
  const L0=lix('0');

  /* ===== 블록: 이름·기준점·안에 든 물체 ===== */
  const claimed=new Uint8Array(N),blk=new Map(),BL=[],SUB={2:1,4:1,5:1,6:1,10:1,11:1,12:1,13:1,14:1},nx1=i=>{while(++i<N)if(NM[T[i]]||SUB[T[i]])return i;return -1};/* 이음 참조가 없으면 번호로 바로 다음 물체 */
  G[49].forEach((i,id)=>{get(i);obj();const hn=tbl();b1();b1();const xr=b1(),xo=b1();b1();let no=0;if(!O4&&!xr&&!xo)no=bl();const base=b3(),path=tx(),me=HD[i],hb=rh(me),E=[];let a=0,z=0;
    if(O4){if(!xr&&!xo){a=rh(me);z=rh(me)}}else{if(no>N)throw new Error('RAWOWN');for(let j=0;j<no;j++){const e=ix(rh(me));if(e>=0&&!claimed[e]){claimed[e]=1;E.push(e)}}}
    BL.push({o:i,id:id,n:hn,hn:hn,base:base,ents:E,xr:!!(xr||xo),xo:!!xo,path:fixStr(path),hb:hb,a:a,z:z});blk.set(me,BL[BL.length-1])});
  BL.forEach(b=>{const j=ix(b.hb);if(j>=0&&T[j]===4)try{get(j);ent();const n=tx();if(n)b.n=n}catch(x){}
    if(!O4||!b.a)return;/* 2000: 첫 물체부터 '다음'을 따라간다. 속성·꼭짓점은 건너뜀 */const last=ix(b.z);let e=ix(b.a),k=0;while(e>=0&&k++<=N){if(claimed[e])break;const t=T[e];if(!(k>1&&(t===2||t===3||t>=10&&t<=14))||e===last){claimed[e]=1;b.ents.push(e)}if(e===last)break;try{get(e);ent()}catch(x){break}e=nxt?ix(nxt):nx1(e)}});
  const isM=b=>/^\*model_space/i.test(b.hn),isP=b=>/^\*paper_space/i.test(b.hn),MS=BL.filter(isM)[0]||{ents:[],id:-1},PS=BL.filter(b=>/^\*paper_space$/i.test(b.hn))[0];
  for(let i=0;i<N;i++){const t=T[i];if(claimed[i]||!NM[t]||SUB[t])continue;try{get(i);ent()}catch(x){continue}let b=null;if(em===0){b=blk.get(own);if(!b&&own&&ix(own)<0)continue;/* 지운 블록의 찌꺼기 */}else if(em===1)b=PS;else b=MS;(b||MS).ents.push(i)}

  /* ===== 그리는 순서표(DRAWORDER) — 가림이 같이 있는 블록만 ===== */
  let so=0;
  if(CX.SORTENTSTABLE){const hw=new Set();BL.forEach(b=>{for(const e of b.ents)if(NM[T[e]]==='WIPEOUT'){hw.add(b);break}});if(hw.size)CX.SORTENTSTABLE.forEach(i=>{try{get(i);obj();const n=bl();if(!n||n>N)return;if(n>5e4)so=1;const S=[],me=HD[i];for(let j=0;j<n;j++)S.push(ph());const b=blk.get(rh(me));if(!b||!hw.has(b))return;const M=new Map();for(let j=0;j<n;j++){const e=ix(rh(me));if(e>=0)M.set(e,S[j])}
        const k=b.ents.map(e=>{const v=M.get(e);return v==null?HD[e]:v}),od=b.ents.map((_,j)=>j).sort((x,y)=>k[x]-k[y]||x-y);b.ents=od.map(j=>b.ents[j])}catch(x){}})}
  /* ===== 잘라낸 블록(XCLIP): 필터 → 사전 → 사전 → 블록 삽입 ===== */
  const clip=new Map(),ownOf=i=>{get(i);const t=T[i];if(NM[t]||SUB[t]){ent();return own}return obj()};
  (CX.SPATIAL_FILTER||[]).forEach(i=>{try{let e=i,k=0,ok=false;while(e>=0&&k++<5){e=ix(ownOf(e));if(e<0)break;const t=T[e];if(t===7||t===8){ok=true;break}if(t!==42)break}if(!ok)return;
      get(i);obj();const n=bs(),P=[];if(n<2||n>1e4)return;for(let j=0;j<n;j++)P.push([rd(),rd()]);b3();b3();const on=bs();if(bs())bd();if(bs())bd();const I=[];for(let j=0;j<12;j++)I.push(bd());if(!on)return;
      const W=n===2?[[P[0][0],P[0][1]],[P[1][0],P[0][1]],[P[1][0],P[1][1]],[P[0][0],P[1][1]]]:P;clip.set(e,W.map(v=>[I[0]*v[0]+I[1]*v[1]+I[3],I[4]*v[0]+I[5]*v[1]+I[7]]))}catch(x){}});

  /* ===== 종류마다 읽기. 돌려주는 물체는 다음 읽기 때 다시 쓰인다(블록 삽입만 새것) ===== */
  const P2=()=>({x:0,y:0}),fLine={type:'LINE',a:P2(),b:P2()},fArc={type:'ARC',c:P2(),r:0,a0:0,a1:0,ez:1},fCir={type:'CIRCLE',c:P2(),r:0,ez:1},fEl={type:'ELLIPSE',c:P2(),mx:P2(),k:1,a0:0,a1:0,ez:1},fPl={type:'LWPOLYLINE',v:[],closed:false,cw:0,ez:1},fTx={type:'TEXT',s:'',sp:P2(),ap:P2(),rot:0,h:1,xs:1,ha:0,va:0,ez:1},fSo={type:'SOLID',v:[],ez:1},fPt={type:'POINT'};
  const v3=o=>{o.x=bd();o.y=bd();bd();return o},{arcPts,elPts,plPts,spPts,joinE,imgE,oleImg,wfix,sigOf}=K,R={};
  R.LINE=()=>{b1();const x=rd();fLine.b.x=dd(x);const y=rd();fLine.b.y=dd(y);fLine.a.x=x;fLine.a.y=y;return fLine};
  R.ARC=()=>{v3(fArc.c);fArc.r=bd();bt();fArc.ez=be();fArc.a0=bd();fArc.a1=bd();return fArc};
  R.CIRCLE=()=>{v3(fCir.c);fCir.r=bd();bt();fCir.ez=be();return fCir};
  R.ELLIPSE=()=>{v3(fEl.c);v3(fEl.mx);bd();bd();fEl.ez=bd();fEl.k=bd();fEl.a0=bd();fEl.a1=bd();return fEl};
  R.LWPOLYLINE=()=>{const f=bs();fPl.cw=f&4?bd():0;if(f&8)bd();if(f&2)bd();fPl.ez=0;if(f&1){bd();bd();fPl.ez=bd()}const n=bl(),nb=f&16?bl():0,ni=U10&&f&1024?bl():0,nw=f&32?bl():0;if(n*4>siz*8)throw new Error('RAWCNT');const W=new Array(n);let x=0,y=0;for(let i=0;i<n;i++){if(i){x=dd(x);y=dd(y)}else{x=rd();y=rd()}W[i]={x:x,y:y}}
    for(let i=0;i<nb;i++){const b=bd();if(i<n)W[i].b=b}for(let i=0;i<ni;i++)bl();for(let i=0;i<nw;i++){const a=bd(),b=bd();if(i<n){W[i].w0=a;W[i].w1=b}}fPl.v=W;fPl.closed=!!(f&512);return fPl};
  R.SPLINE=()=>{let s=bl();if(U13){const f=bl(),k=bl();if(f&1)s=2;if(k===15)s=1}const e={type:'SPLINE',d:bl(),u:[],cp:[],w:null,fp:[],t0:null,t1:null};if(s&1){b1();b1();b1();bd();bd();const nk=bl(),nc=bl(),w=b1();if(nk+nc>siz*4)throw new Error('RAWCNT');for(let i=0;i<nk;i++)e.u.push(bd());if(w)e.w=[];for(let i=0;i<nc;i++){e.cp.push(b3());if(w)e.w.push(bd())}if(!nc)e.u=[]}
    else{bd();const a=b3(),b=b3(),n=bl();if(n>siz*4)throw new Error('RAWCNT');for(let i=0;i<n;i++)e.fp.push(b3());if(n){e.t0=a;e.t1=b}}return e};
  const txt=(e,noS)=>{const f=rc();if(!(f&1))rd();r2(e.sp);if(!(f&2)){e.ap.x=dd(e.sp.x);e.ap.y=dd(e.sp.y)}else e.ap.x=e.ap.y=0;/* 맞춤점을 안 적은 글자는 왼쪽 아래(sp)가 진짜 자리 */e.ez=be();bt();if(!(f&4))rd();e.rot=f&8?0:rd();e.h=rd();e.xs=f&16?1:rd();e.s=tx();e.gf=f&32?0:bs();e.ha=f&64?0:bs();e.va=f&128?0:bs();return e};
  const sty=()=>styAt.get(rh(HD[cur]));
  R.TEXT=()=>{txt(fTx);fTx.type='TEXT';fTx.sf=sty();return fTx};
  /* 여러 줄 속성(2018)의 딸린 MTEXT 자료는 길이가 제각각이라, 이름표가 필요한 곳에서만 지나간다 */
  const mtIn=()=>{b3();b3();b3();bd();bd();bd();bs();bs();bd();bd();tx();bs();bd();b1();const f=bl();if(f&(V>=2018?17:1)){bd();cmc();bl()}if(b1()){const c=bs();b1();bl();b3();b3();bd();bd();bd();bd();const t=bs();if(t){const n=bl();bd();bd();const a=b1();b1();if(!a&&t===2)for(let i=0;i<n;i++)bd()}}const m=bs();if(m){bytes(m);rh(0)}};
  R.ATTDEF=()=>{txt(fTx);fTx.type='ATTDEF';if(U10)rc();let mt=1;if(V>=2018)mt=rc();if(mt>1)mtIn();fTx.s=tx();fTx.fl=adf();fTx.sf=sty();return fTx};
  const adf=()=>{bs();return rc()};
  const attr=i=>{get(i);ent();const e={sp:P2(),ap:P2()};txt(e);if(U10)rc();let mt=1;if(V>=2018)mt=rc();const s=e.s;if(mt>1)mtIn();e.tag=tx();bs();e.fl=rc();e.s=s;e.sf=sty();return com(e,cmn())};
  R.SOLID=()=>{bt();bd();const a=[];for(let i=0;i<4;i++)a.push([rd(),rd()]);fSo.v=[a[0],a[1],a[3],a[2]];fSo.ez=be();fSo.type='SOLID';return fSo};R.TRACE=R.SOLID;
  R['3DFACE']=()=>{b1();const z=b1(),a=[rd(),rd()];if(!z)rd();const o=[a];let l=a;for(let i=0;i<3;i++){const c=[dd(l[0]),dd(l[1])];dd(0);o.push(c);l=c}fSo.v=o;fSo.ez=1;fSo.type='3DFACE';return fSo};
  R.POINT=()=>{fPt.x=bd();fPt.y=bd();return fPt};
  R.XLINE=()=>{const a=b3(),d=b3();return {type:'XLINE',ray:false,x:a.x,y:a.y,dx:d.x,dy:d.y}};R.RAY=()=>{const e=R.XLINE();e.ray=true;return e};
  const ins=(o,m)=>{const a=b3(),f=b2();let sx=1,sy=1;if(f===1){sy=dd(1);dd(1)}else if(f===2)sx=sy=rd();else if(f===0){sx=rd();sy=dd(sx);dd(sx)}const rot=bd();bd();bd();const ez=bd(),h=b1();let n=0;if(!O4&&h)n=bl();const e={type:'INSERT',o:o,x:a.x,y:a.y,sx:sx||1,sy:sy||1,rot:rot,ez:ez,b:null,nc:1,nr:1,ds:0,dr:0};if(m){e.nc=bs()||1;e.nr=bs()||1;e.ds=bd();e.dr=bd()}
    const me=HD[o];e.b=blk.get(rh(me))||null;if(h){const c=cmn(),A=[];try{if(O4){let i=ix(rh(me));const z=ix(rh(me));let k=0;while(i>=0&&k++<2000){if(T[i]!==2)break;const t=attr(i);A.push(t);if(i===z)break;i=nxt?ix(nxt):nx1(i)}}else{if(n>1e4)throw new Error('RAWCNT');const I=[];for(let j=0;j<n;j++)I.push(ix(rh(me)));I.forEach(i=>{if(i>=0&&T[i]===2)A.push(attr(i))})}}catch(x){}e.at=A;cmb(c)}
    const cl=clip.get(o);if(cl)e.clip=cl;return e};
  R.INSERT=o=>ins(o,0);R.MINSERT=o=>ins(o,1);
  R.ACAD_TABLE=o=>{const a=b3(),f=b2();if(f===0){dd(1);dd(1)}else if(f===1){dd(1);dd(1)}else if(f===2)rd();let rot=bd();bd();bd();bd();const h=b1();let n=0;if(!O4&&h)n=bl();const me=HD[o],b=blk.get(rh(me))||null;if(!U10){bs();const d=b3();rot=d.x||d.y?Math.atan2(d.y,d.x):0}return {type:'TABLE',o:o,x:a.x,y:a.y,sx:1,sy:1,rot:rot,ez:1,b:b,nc:1,nr:1,ds:0,dr:0}};
  R.DIMENSION=()=>{const me=HD[cur];rh(me);return {type:'DIMENSION',b:blk.get(rh(me))||null}};
  R.MTEXT=()=>{const a=b3();bd();bd();const ez=bd(),x=b3(),rw=bd();if(U7)bd();const h=bd(),at=bs();bs();const eh=bd(),ew=bd(),s=tx();bs();const l=bd();return {type:'MTEXT',x:a.x,y:a.y,h:h||1,rw:rw,eh:eh,ew:ew,sf:sty(),at:at||1,rot:x.x||x.y?Math.atan2(x.y,x.x):0,ls:l||1,s:s,ez:ez}};
  const poly=(o,k)=>{let f,w0=0,w1=0,ez=1;if(k===2){f=bs();bs();w0=bd();w1=bd();bt();bd();ez=be()}else{rc();f=rc()}const n=O4?0:bl(),me=HD[o],W=[],I=[];if(O4){let i=ix(rh(me));const z=ix(rh(me));let m=0;const c=cmn();while(i>=0&&m++<1e6){if(T[i]!==10&&T[i]!==11)break;vtx(i,W,w0,w1);if(i===z)break;i=nxt?ix(nxt):nx1(i)}cmb(c)}
    else{if(n>N)throw new Error('RAWCNT');for(let j=0;j<n;j++)I.push(ix(rh(me)));const c=cmn();I.forEach(i=>{if(i>=0&&(T[i]===10||T[i]===11))vtx(i,W,w0,w1)});cmb(c)}return {type:'POLYLINE2D',v:W,closed:!!(f&1),cw:0,ez:ez}};
  const vtx=(i,W,w0,w1)=>{get(i);ent();const f=rc(),a=b3();let s=0,e=0,b=0;if(T[i]===10){s=bd();if(s<0)e=s=-s;else e=bd();b=bd()}if(!(f&16))W.push({x:a.x,y:a.y,b:b,w0:s||w0,w1:e||w1})};
  R.POLYLINE2D=o=>poly(o,2);R.POLYLINE3D=o=>poly(o,3);
  R.HATCH=()=>{let gr=0;if(!O4){gr=bl();bl();bd();bd();bl();bd();const n=bl();if(n>1000)throw new Error('RAWCNT');for(let i=0;i<n;i++){bd();cmc()}tx()}bd();bd();bd();const ez=bd();tx();const so=b1();b1();const np=bl(),e={type:'HATCH',ez:ez,solid:!!so||!!gr,loops:[],def:[]};let dv=0;if(np>siz*8)throw new Error('RAWCNT');
    for(let i=0;i<np;i++){const f=bl();if(f&4)dv=1;if(f&2){const hb=b1();b1();const n=bl(),W=[];if(n>siz)throw new Error('RAWCNT');for(let j=0;j<n;j++){const x=rd(),y=rd();W.push({x:x,y:y,b:hb?bd():0})}if(n)e.loops.push(plPts(W,true))}
      else{const n=bl(),E=[];if(n>siz)throw new Error('RAWCNT');for(let j=0;j<n;j++){const t=rc();if(t===1)E.push([[rd(),rd()],[rd(),rd()]]);else if(t===2){const x=rd(),y=rd(),r=bd(),a=bd(),b=bd();E.push(arcPts(x,y,r,0,1,a,b,b1()))}else if(t===3){const c={x:rd(),y:rd()},m={x:rd(),y:rd()},k=bd(),a=bd(),b=bd();E.push(elPts(c,m,k,a,b,b1()))}
          else if(t===4){const d=bl(),ra=b1();b1();const nk=bl(),nc=bl(),u=[],C=[],w=ra?[]:null,Fp=[];if(nk+nc>siz)throw new Error('RAWCNT');for(let z=0;z<nk;z++)u.push(bd());for(let z=0;z<nc;z++){C.push({x:rd(),y:rd()});if(ra)w.push(bd()||1)}if(U10){const nf=bl();if(nf>siz)throw new Error('RAWCNT');for(let z=0;z<nf;z++)Fp.push({x:rd(),y:rd()});if(nf){rd();rd();rd();rd()}}const s=spPts({d:d,u:u,cp:C,w:w,fp:Fp});if(s)E.push(s)}else throw new Error('RAWSEG')}
        if(n)e.loops.push(joinE(E))}
      bl()}
    bs();bs();if(!so){bd();bd();b1();const n=bs();for(let i=0;i<n;i++){const a=bd(),x=bd(),y=bd(),ox=bd(),oy=bd(),m=bs(),d=[];for(let j=0;j<m;j++)d.push(bd());if(!e.solid)e.def.push({a:a,x:x,y:y,ox:ox,oy:oy,d:d})}}return e};
  /* 지시선: 화살표 크기·모양은 치수 스타일 + 물체에 덮어쓴 값(EED의 DSTYLE) */
  const DS=new Map(),arN=h=>{const b=h?blk.get(h):null;return b?b.n:''},dsOf=h=>{let d=DS.get(h);if(d)return d;d={a:2.5,s:1,b:''};const i=ix(h);if(i>=0&&T[i]===69){const c=[O,p,q,g,siz,bz,cur];try{get(i);obj();tbl();tx();tx();d.s=bd()||1;d.a=bd();const me=HD[i];rh(me);d.b=arN(rh(me))}catch(x){}[O,p,q,g,siz,bz,cur]=c}DS.set(h,d);return d};
  const eed=(p0,f)=>{const t=p;p=p0;try{let n;while((n=bs())){ph();const e=p+n*8;const L=[];while(p<e){const c=rc();let v=null;if(c===0){if(U7){const m=rs();const a=bytes(m*2);v=TU.decode(a)}else{const m=rc();rs();v=TD.decode(bytes(m))}}else if(c===2)v=rc();else if(c===3||c===5){v=0;for(let j=0;j<8;j++)v=v*256+rc()}else if(c===4){const m=rc();bytes(m)}else if(c>=10&&c<=15){v=[rd(),rd(),rd()]}else if(c>=40&&c<=42)v=rd();else if(c===70)v=rs();else if(c===71)v=rl();else break;L.push([c,v])}f(L);p=e}}catch(x){}p=t};
  R.LEADER=()=>{const e0=ed;b1();bs();const pt=bs(),n=bl(),W=[];if(n>siz*4)throw new Error('RAWCNT');for(let i=0;i<n;i++)W.push(b3());b3();bd();bd();const ez=bd();b3();b3();b3();if(!U10){bd();bd()}b1();const ar=b1(),me=HD[cur];rh(me);const d=Object.assign({},dsOf(rh(me)));
    eed(e0,A=>{for(let i=0;i<A.length-1;i++)if(A[i][0]===70&&A[i+1][0]!==70){const k=A[i][1],v=A[i+1][1];if(k===41&&v>0)d.a=v;else if(k===40&&v>0)d.s=v;else if(k===341&&A[i+1][0]===5)d.b=arN(v)}});return {type:'LEADER',v:W,ar:!!ar,sp:pt>0,ez:ez,as:d.a*(d.s||1),an:d.b}};
  R.MULTILEADER=()=>{const me=HD[cur];if(U10)bs();const e={type:'MULTILEADER',L:[],kind:0,as:0,an:'',dl:0},nd=bl(),Z=[];if(nd>5000)throw new Error('RAWCNT');
    for(let i=0;i<nd;i++){const hl=b1(),hd=b1(),z={l:hl?b3():null,d:hd?b3():null,n:0,V:[]},nb=bl();if(nb>5000)throw new Error('RAWCNT');for(let j=0;j<nb;j++){b3();b3()}bl();z.n=bd();const m=bl();if(m>5000)throw new Error('RAWCNT');for(let j=0;j<m;j++){const c=bl(),W=[];if(c>siz*4)throw new Error('RAWCNT');for(let k=0;k<c;k++)W.push(b3());const nk=bl();if(nk>5000)throw new Error('RAWCNT');for(let k=0;k<nk;k++){b3();b3()}bl();if(U10){bs();cmc();rh(me);bl();bd();rh(me);bl()}z.V.push(W)}if(U10)bs();Z.push(z)}
    bd();b3();const th=bd(),as=bd();bd();bs();bs();bs();bs();if(b1()){const s=tx();b3();const st=rh(me),a=b3(),di=b3(),ro=bd(),w=bd();bd();const lsf=bd();bs();cmc();const al=bs();bs();cmc();bd();bl();b1();b1();bs();b1();bd();bd();b1();const nc=bl();if(nc>5000)throw new Error('RAWCNT');for(let i=0;i<nc;i++)bd();b1();b1();e.t={x:a.x,y:a.y,h:th||1,s:wfix(s),at:al>=1&&al<=3?al:1,rot:di.x||di.y?Math.atan2(di.y,di.x):ro,rw:w,ls:lsf||1}}
    else if(b1()){const b=blk.get(rh(me));b3();const a=b3(),sc=b3(),ro=bd();cmc();for(let i=0;i<16;i++)bd();if(b)e.i={b:b,x:a.x,y:a.y,sx:sc.x||1,sy:sc.y||1,rot:ro}}
    b3();b3();b3();b1();if(U10){bs();bs()}rh(me);bl();e.kind=bs();cmc();rh(me);bl();b1();const dg=b1();e.dl=bd();const ah=rh(me),a2=bd();bs();rh(me);bs();bs();bs();bs();cmc();if(b1()&&e.t)e.fr=1;rh(me);cmc();b3();bd();bs();b1();if(!U10){const n=bl();if(n>5000)throw new Error('RAWCNT');for(let i=0;i<n;i++){b1();rh(me)}}
    {const n=bl(),A=[];if(n>5000)throw new Error('RAWCNT');for(let i=0;i<n;i++){rh(me);A.push(tx());bs();bd()}if(n&&e.i)e.i.lab=A.slice(0,20)}
    e.as=as||a2||0;e.an=arN(ah);Z.slice(0,200).forEach(z=>{const dn=z.n||e.dl;z.V.slice(0,200).forEach(W=>{if(z.l){W.push({x:z.l.x,y:z.l.y});if(z.d&&dg&&dn>0)W.push({x:z.l.x+z.d.x*dn,y:z.l.y+z.d.y*dn})}if(W.length>1)e.L.push(W)})});return e};
  R.MLINE=()=>{bd();rc();b3();bd();bd();const ez=bd(),f=bs(),nl2=rc(),n=bs(),W=[];if(n*nl2>siz*4)throw new Error('RAWCNT');for(let i=0;i<n;i++){const a=b3();b3();const m=b3(),o=[];for(let j=0;j<nl2;j++){const c=bs();let s0=0;for(let k=0;k<c;k++){const v=bd();if(!k)s0=v}o.push(s0);const d=bs();for(let k=0;k<d;k++)bd()}W.push({x:a.x,y:a.y,mx:m.x,my:m.y,o:o})}return {type:'MLINE',closed:!!(f&2),ez:ez,v:W}};
  const img=k=>()=>{bl();const a=b3(),x=b3(),y=b3(),z={x:rd(),y:rd()};bs();const cl=b1();rc();rc();rc();if(U10)b1();const t=bs(),n=t===1?2:bl(),W=[];if(n>siz)throw new Error('RAWCNT');for(let i=0;i<n;i++)W.push([rd(),rd()]);let nm='';if(k==='IMAGE'){const j=ix(rh(HD[cur]));if(j>=0&&CK[T[j]]==='IMAGEDEF'){const c=cmn();try{get(j);obj();bl();rd();rd();nm=fixStr(tx())}catch(x2){}cmb(c)}}return imgE(k,a,x,y,z,cl?W:[],nm)};
  R.IMAGE=img('IMAGE');R.WIPEOUT=img('WIPEOUT');
  const OI=new Map();
  R.OLE2FRAME=o=>{bs();bs();const n=bl();if(n>siz)throw new Error('RAWCNT');let a=P2(),b=P2(),D2=n>98?bytes(n):null;if(D2){const v=new DataView(D2.buffer),z=[2,10,50,58].map(i=>v.getFloat64(i,true));if(z.every(Number.isFinite)){a={x:z[0],y:z[1]};b={x:z[2],y:z[3]}}}if(!OI.has(o))OI.set(o,oleImg(D2));return {type:'OLE',im:OI.get(o),x0:a.x,y0:a.y,x1:b.x,y1:b.y}};
  R.UNKNOWN=R.ACAD_PROXY_ENTITY=()=>{let d=null;if(pn>16&&pn<siz){const t=p;p=pa;d=bytes(pn);p=t}return {type:'PROXY',d:d}};
  R['3DSOLID']=R.REGION=R.BODY=R.POLYFACE=R.POLYMESH=()=>({type:'ACIS'});
  R.VIEWPORT=()=>{const c=b3(),w=bd(),h=bd(),t=b3(),dx=bd(),dy=bd(),dz=bd(),tw=bd(),vh=bd();bd();bd();bd();bd();const vx=rd(),vy=rd();rd();rd();rd();rd();rd();rd();bs();if(U7)bs();const n=bl(),sf=bl(),me=HD[cur],Z={};if(n<1e5)for(let i=0;i<n;i++){const k=layAt.get(rh(me));if(k!=null)Z[k]=1}return {type:'VIEWPORT',id:0,on:!(sf&0x20000),x:c.x,y:c.y,w:w,h:h,vx:vx,vy:vy,tx:t.x,ty:t.y,vh:vh,tw:tw,flat:Math.abs(dx)<1e-6&&Math.abs(dy)<1e-6&&dz>0,fz:Z}};

  /* 공통 값 옮겨 담기 */
  const cmn=()=>[ci,rgb,iv,lw,lf,ltH,ls,la,O,p,q,g,siz,bz,cur,nxt,pa,pn,ed],cmb=c=>{[ci,rgb,iv,lw,lf,ltH,ls,la,O,p,q,g,siz,bz,cur,nxt,pa,pn,ed]=c};
  function com(e,c){e.ci=c[0];e.rgb=c[1];e.vis=!(c[2]&1);e.lw=lwOf(c[3]);e.lt=c[4]===0?-2:c[4]===1?-1:c[4]===2?0:ltAt.get(c[5])||0;e.ls=c[6]||1;const i=layAt.get(c[7]);e.li=i===undefined?L0:i;return e}
  const RR=[];NM.forEach((n,k)=>{RR[k]=R[n]||null});
  const st={n:0,e:0};/* 읽은 것·못 읽은 것 */
  const read=o=>{st.n++;try{return read0(o)}catch(x){st.e++;throw x}},read0=o=>{const t=T[o],r=RR[t];if(!r)return null;open(o);if(need)need(O,siz);whole();ent();const c0=ci,c1=rgb,c2=iv,c3=lw,c4=lf,c5=ltH,c6=ls,c7=la,e=r(o);if(!e)return null;e.ci=c0;e.rgb=c1;e.vis=!(c2&1);e.lw=lwOf(c3);e.lt=c4===0?-2:c4===1?-1:c4===2?0:ltAt.get(c5)||0;e.ls=c6||1;const i=layAt.get(c7);e.li=i===undefined?L0:i;return e};
  /* 배치 */
  const lay=[];BL.filter(isP).forEach(b=>{let n='',k=99;G[82].forEach(i=>{try{get(i);obj();const me=HD[i];tx();tx();bs();for(let j=0;j<6;j++)bd();tx();bd();bd();bs();bs();bs();for(let j=0;j<4;j++)bd();if(O4)tx();else rh(me);bd();bd();tx();bs();bd();bd();bd();if(!O4){bs();bs();bs()}if(U7)rh(me);const nm=tx(),to=bs(),bh=rh(me);if(blk.get(bh)===b){n=fixStr(nm);k=to}}catch(x){}});lay.push({n:n||'배치',k:k,ents:b.ents})});
  return {raw:V,N:N,bad:bad,st:st,so:so,iu:hv.iu,lts:hv.lts||1,pd:hv.pd,ps:hv.ps,L:L,L0:L0,LT:LTD,top:MS.ents,lay:lay.sort((a,b)=>a.k-b.k),blocks:BL,at:(E,i)=>read(E[i]),peek:o=>NM[T[o]],
    sig:b=>{const c={};let r=0;b.ents.forEach(o=>{const n=NM[T[o]];if(!n||/^(REGION|BODY|POLYFACE|POLYMESH|UNKNOWN)$/.test(n))return;try{get(o);ent()}catch(x){return}if(iv&1)return;c[n]=(c[n]||0)+1;if(n==='ARC'||n==='CIRCLE')r+=R[n](o).r});return sigOf(c,r)},
    hid:o=>HD[o].toString(16).toUpperCase(),name:b=>b.n}}
