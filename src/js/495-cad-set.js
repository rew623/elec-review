/* ===================== v12.26 나뉜 도면 한 벌(cxs*) =====================
   한 차수에 DWG·DXF가 여럿이면(r.pdf + r.more) 이어 붙여 도면 하나처럼 연다 → 도면 목록·심벌 세기·간선 따라가기·내역 대조가 파일을 넘어 그대로 된다.
   묶음 = 첫 파일(File)에 _set 목록을 단 것. 저장 이름(지문·쪽 번호·좌표)은 첫 파일 것을 그대로 쓰고 나머지는 뒤에 붙이므로, 파일을 더 넣어도 남긴 메모·고친 수량이 그 자리에 있다.
   파일마다 크기 단위가 달라 축척은 도곽에 적어 둔다(fr.sf, 490 cxSub). 합친 결과는 기억하지 않고(파일마다 읽은 것은 기억) 열 때마다 잇는다 */
var CXS_P=3000,CXS_COL=5;
function rvDraws(r){return r?[].concat(r.pdf||[],r.more||[]):[]}
function rvCadN(n){return /\.(dwg|dxf)$/i.test(n||'')}
/* 다른 도면이 불러다 쓰는 바탕 파일(x-plan.dwg·xref-…): 따로 넘겨 볼 도면이 아니다 */
function cxsX(n){return /^(x|xr|xref)[-_ ]/i.test(n||'')}
/* ---------- 외부참조(xref) 끼우기(cxr*) ---------- 판독기가 '이 이름의 DWG가 필요하다'고 물으면(need) 이름이 같은 파일을 찾아 준다.
   찾는 곳: 같은 차수의 파일 → 사업의 건축 도면 자리 → 같은 사업의 다른 공종 도면 → 방금 고른 파일(CXR). 다른 학교 것은 쓰지 않는다(x-plan.dwg 같은 이름은 흔하다) */
var CXR=[];
function cxrK(n){n=String(n||'').split(/[\\/]/).pop().replace(/\.(dwg|dxf|dws|dwt)$/i,'').trim();try{n=n.normalize('NFC')}catch(e){}return n.toUpperCase()}
function cxrOwn(r){return (S.projs||[]).filter(function(p){return (p.revs||[]).indexOf(r)>=0||(p.ax||[]).indexOf(r)>=0})[0]||null}
/* 이름으로 찾기: 똑같은 것 먼저. 없으면 메일·카톡으로 받으며 바뀐 이름('x-plan (1)'·'x-plan - 복사본'·빈칸과 _)까지 — 하나뿐일 때만 */
function cxrFind(L,n){var k=cxrK(n),x=L.filter(function(f){return cxrK(f.name)===k})[0];if(x)return x;var z=function(s){return cxrK(s).replace(/\s*\(\d+\)$|\s*-\s*(복사본|COPY)(\s*\(\d+\))?$/,'').replace(/[\s_]+/g,'_')},q=z(n),A=L.filter(function(f){return z(f.name)===q}),K={};A.forEach(function(f){K[f.name+'|'+f.size]=1});return Object.keys(K).length===1?A[0]:null}
/* 차수 r의 도면이 쓸 수 있는 파일들 [{name,size,f 기록 또는 File}] */
function cxrPool(r){var o=rvDraws(r).slice(),p=cxrOwn(r),B=p?bizSibsOf(p):[];B.forEach(function(s){(s.ax||[]).forEach(function(a){o=o.concat(rvDraws(a))})});B.forEach(function(s){revsOf(s).slice().reverse().forEach(function(q){if(q!==r)o=o.concat(rvDraws(q))})});return o.filter(function(f){return rvCadN(f.name)})}
function cxrHit(file,n){return cxrFind((file._xs||[]).concat(CXR).filter(function(f){return !(f.name===file.name&&f.size===file.size)}),n)}
/* 기억해 둔 것(C)에 없던 외부참조가 생겼나, 끼웠던 파일이 바뀌었나 */
async function cxrNew(C,file){var m=C.miss&&C.miss.xref&&C.miss.xref.v||[];for(var n of m){var f=cxrHit(file,n);if(f&&(f instanceof Blob||await PDB.get(f.fid)))return true}var X=C.xr||{};return Object.keys(X).some(function(k){var f=cxrHit(file,k);return f&&f.size!==X[k]})}
async function cxrGive(file,names,xr){var A=[];for(var n of names){var f=cxrHit(file,n);if(!f)continue;try{var b=f instanceof Blob?f:await fileOf(f);if(!b)continue;xr[cxrK(n)]=f.size;A.push({name:n.replace(/\.(dwg|dxf)$/i,'')+(/\.dxf$/i.test(f.name)?'.dxf':'.dwg'),buf:await b.arrayBuffer()})}catch(e){console.warn('XREF',e)}}return A}
/* '파일 넣기': 사업의 도면이면 그 차수에 바탕으로 보관하고 다시 연다 */
function cxrPut(){var C=S.cad,need=(C&&C.miss&&C.miss.xref&&C.miss.xref.v||[]).slice(),d=docRev(),r=d&&d.r,p=d&&d.p,file=S.file;pickFile(MOB?'':'.dwg,.dxf',function(F){F=F.filter(function(f){return rvCadN(f.name)});if(!F.length)return;var ok=F.filter(function(f){return need.some(function(n){return cxrFind([f],n)})});if(need.length&&!ok.length){/* 이름을 바꿔 받은 파일: 하나씩이면 그대로 짝지음 */if(need.length===1&&F.length===1){F=[new File([F[0]],need[0].replace(/\.(dwg|dxf)$/i,'')+(F[0].name.match(/\.[a-z]+$/i)||['.dwg'])[0],{type:F[0].type})]}else{toast('이름이 맞는 파일이 없어요. 필요한 것: '+need.slice(0,4).join(', '),6000);return}}
  (async function(){if(p){await edDo('외부참조 '+F.length+'개를 넣었어요',[p],function(){return rvAdd(r,F)});await revOpen(p,r)}else{CXR=F.concat(CXR).slice(0,30);await openCad(file)}})().catch(function(e){toast('넣지 못했어요: '+(e&&e.message||e),5000)})},{many:1})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-xrput]');if(b)cxrPut()});
/* 차수의 도면: 하나면 그 파일, DWG가 여럿이면 묶음. fid를 주면 그 파일만 */
async function revDoc(r,fid){var f=await revDoc0(r,fid);if(f&&r)try{var P=cxrPool(r);(f._set||[f]).forEach(function(q){q._xs=P})}catch(e){console.warn('XREF',e)}return f}
async function revDoc0(r,fid){var L=rvDraws(r);if(fid)return fileOf(L.filter(function(f){return f.fid===fid})[0]);var C=L.filter(function(f){return rvCadN(f.name)}),D=C.filter(function(f){return !cxsX(f.name)});if(D.length)C=D;if(L.length<2||C.length<2)return L.length?fileOf(C[0]||L[0]):null;
  var F=[],no=0;for(var f of C){var x=await fileOf(f);if(x)F.push(x);else no++}if(no&&F.length)toast('도면 '+no+'개는 아직 이 기기에 없어 빼고 열어요. 동기화된 뒤 다시 열면 다 보여요.',5000);if(!F.length)return null;if(F.length>1)F[0]._set=F;return F[0]}
/* 고른 파일 여러 개 → 한 벌로 열 File. DWG·DXF는 묶음(바탕 x-는 끼우기용으로), PDF끼리는 하나로. 이름 차례대로 */
async function cxsFile(L){var by=function(a,b){return a.name.localeCompare(b.name,'ko',{numeric:true})},A=L.filter(function(f){return rvCadN(f.name)}).sort(by),P=L.filter(function(f){return /\.pdf$/i.test(f.name)}).sort(by),D=A.filter(function(f){return !cxsX(f.name)});if(!D.length)D=A;
  if(!D.length)return P.length>1?rvMerge(P):P[0]||null;D.forEach(function(f){f._xs=A});var h=new File([D[0]],D[0].name,{type:D[0].type,lastModified:D[0].lastModified});h._xs=A;if(D.length>1)h._set=D;return h}
async function cxsOpen(L){var n=L.filter(function(f){return rvCadN(f.name)}).length,p=L.length-n;toast('도면 '+(n||p)+'개를 한 벌로 여는 중…',2500);try{var f=await cxsFile(L);if(!f)return;await openPdf(f);if(!n)PDFSAVE.put(f).catch(function(){});if(S.file===f)snack((n||p)+'개를 한 벌로 열었어요 — 도면 '+((S.cad?S.cad.fr.length:S.pdf&&S.pdf.numPages)||0)+'장'+(n&&p?'. PDF '+p+'개는 따로 열어 주세요':''),'파일 하나로 저장',function(){fcSheet(L,'join')})}catch(e){toast('열지 못했어요: '+(e&&e.message||e),6000)}}
/* 더보기 › 도면 합치기 */
function cxsPick(){pickFile(MOB?'':'.dwg,.dxf,.pdf',function(F){F=F.filter(function(f){return rvCadN(f.name)||/\.pdf$/i.test(f.name)});if(F.length<2){toast(F.length?'합칠 도면을 두 개 이상 골라 주세요.':'도면(DWG·DXF·PDF)을 골라 주세요.');return}fcSheet(F,null,{jn:1})},{many:1})}
var _cadReadS=cadRead;cadRead=async function(file){var F=file&&file._set;if(!F||F.length<2)return _cadReadS.apply(this,arguments);
  var A=[],bad=[],tot=0,lim=MOB?45e5:9e6;for(var i=0;i<F.length;i++){S.cxsN=(i+1)+' / '+F.length+' · '+F[i].name;try{var C=await _cadReadS(F[i]);if(!C.fr||!C.fr.length)C.fr=cxFrames(C);A.push(cxsCut(C,F[i].name,A.length));tot+=A[A.length-1].n;if(tot>lim)tot=cxsThin(A,lim)}catch(e){if(!e.message)throw e;bad.push(F[i].name);console.warn('CXS',e)}finally{S.cxsN=''}await sleep0()}
  /* 다른 도면이 바탕으로 끼워 쓴 파일은 그 안에 이미 보이므로 따로 한 장으로 세지 않는다(도면번호가 있는 진짜 도면은 그대로) */var ub={};A.forEach(function(a){(a.C.xb||[]).forEach(function(n){ub[cxrK(n)]=1})});var bs=function(a){return ub[cxrK(a.name)]&&!a.C.fr.some(function(f){return f.no})};if(Object.keys(ub).length&&A.some(function(a){return !bs(a)})){A=A.filter(function(a,i){return !i||!bs(a)});if(bs(A[0]))A[0].nofr=1}
  if(!A.length)throw new Error('도면을 하나도 읽지 못했어요.');if(bad.length)toast('읽지 못한 파일 '+bad.length+'개는 빼고 열었어요: '+bad.slice(0,3).join(', '),7000);var J=cxsJoin(A);A.length=0;return J};
/* 파일 하나에서 도곽 안의 것만 골라 둔다. 첫 파일은 지우기 기록이 선 번호로 되어 있어 그대로 */
function cxsCut(C,name,first){var B=cxBk(C),N=C.lens.length,k=new Uint8Array(N),n=0,i;if(!first)k.fill(1);else{for(i=0;i<B.ix.length;i++)k[B.ix[i]]=1;(B.ex||[]).forEach(function(L){(L||[]).forEach(function(e){k[e.s]=1})})}for(i=0;i<N;i++)n+=k[i];return {C:C,k:k,n:n,name:name,first:!first}}
/* 너무 크면 눈에 안 보일 만큼 짧은 건축 선부터 던다 */
function cxsThin(A,lim){var t=0;[.0004,.0008,.0016,.003].some(function(q){t=0;A.forEach(function(a){if(!a.first&&(a.q||0)<q){a.q=q;var C=a.C,W=C.fr.map(function(f){return f.x1-f.x0}).sort(function(x,y){return x-y})[C.fr.length>>1]||C.pw,m=W*q,ak=cxAk(C),P=C.pts,o=0;for(var i=0;i<C.lens.length;i++){var l=C.lens[i];if(a.k[i]&&ak[C.lay[i]]&&Math.abs(P[o]-P[o+l-2])+Math.abs(P[o+1]-P[o+l-1])<m){a.k[i]=0;a.n--}o+=l}}t+=a.n});return t<=lim});return t}
function cxsJoin(A){var nr=0,nh=0,np=0,nt=0;A.forEach(function(a){var C=a.C,s=C.nseg;for(var i=0;i<C.lens.length;i++)if(a.k[i]){if(i<s)nr++;else nh++;np+=C.lens[i]}nt+=(C.tri||[]).length});
  var N=nr+nh,pts=new Float32Array(np),lens=new Uint8Array(N),lay=new Uint16Array(N),col=new Uint8Array(N),lt=new Uint8Array(N),lw=new Uint8Array(N),anyT=false,anyW=false,tri=new Float32Array(nt),triL=new Uint16Array(nt/6|0),triC=new Uint8Array(nt/6|0),X=[],I=[],L=[],LK={},LT=[{n:'Continuous',p:null}],TK={},FR=[],im=[],oi=[],miss={},c0=A[0].C,at=0,ap=0,tz=0,mx=0,my=0;
  A.forEach(function(a,q){a.dx=q%CXS_COL*CXS_P;a.dy=Math.floor(q/CXS_COL)*CXS_P;var C=a.C;mx=Math.max(mx,a.dx+C.pw);my=Math.max(my,a.dy+C.ph);
    a.l=C.L.map(function(l){var k=l.n+'|'+l.c+'|'+(l.hid?1:0)+(l.frz?1:0)+(l.np?1:0)+'|'+(l.lw==null?'':l.lw);if(LK[k]==null){LK[k]=L.length;L.push(l)}return LK[k]});
    a.t=(C.LT||[]).map(function(t){if(!t.p)return 0;var k=t.n+'|'+t.p.map(function(v){return v.toFixed(3)}).join();if(TK[k]==null)TK[k]=LT.length<255?LT.push(t)-1:0;return TK[k]})});
  /* 진짜 선 모두 → 해치 무늬 모두 */[0,1].forEach(function(h){A.forEach(function(a){var C=a.C,P=C.pts,s=C.nseg,o=0,M=h?null:(a.m=new Uint32Array(s+1));for(var i=0;i<C.lens.length;i++){var l=C.lens[i],r=i<s;if(!h&&r)M[i]=at;if(a.k[i]&&r===!h){for(var j=0;j<l;j+=2){pts[ap++]=P[o+j]+a.dx;pts[ap++]=P[o+j+1]+a.dy}lens[at]=l;lay[at]=a.l[C.lay[i]];col[at]=C.col[i];if(C.lt&&C.lt[i]){lt[at]=a.t[C.lt[i]]||0;anyT=true}if(C.lw&&C.lw[i]){lw[at]=C.lw[i];anyW=true}at++}o+=l}if(M)M[s]=at})});
  A.forEach(function(a,q){var C=a.C,dx=a.dx,dy=a.dy,t0=X.length,i0=I.length,o0=oi.length;C.texts.forEach(function(t){X.push(Object.assign({},t,{x:t.x+dx,y:t.y+dy,l:a.l[t.l]}))});
    C.ins.forEach(function(o){var r=Object.assign({},o,{x:o.x+dx,y:o.y+dy,li:a.l[o.li],p:o.p>=0?o.p+i0:o.p});Object.keys(r).forEach(function(k){if(k.charAt(0)==='_')delete r[k]});if(q&&/^\*/.test(r.n))r.n=r.n+'@'+q;if(o.bb){r.bb=[o.bb[0]+dx,o.bb[1]+dy,o.bb[2]+dx,o.bb[3]+dy];if(o.sn!=null&&o.s0+o.sn<=C.nseg){r.s0=a.m[o.s0];r.sn=a.m[o.s0+o.sn]-r.s0}}I.push(r)});
    for(var i=0;i<(C.tri||[]).length;i+=2){tri[tz+i]=C.tri[i]+dx;tri[tz+i+1]=C.tri[i+1]+dy}for(i=0;i<(C.triL||[]).length;i++){triL[tz/6+i]=a.l[C.triL[i]];triC[tz/6+i]=C.triC[i]}tz+=(C.tri||[]).length;
    (C.oi||[]).forEach(function(b){oi.push(b)});(C.im||[]).forEach(function(z){im.push(Object.assign({},z,{i:z.i>=0?z.i+o0:-1,l:a.l[z.l],q:z.q.map(function(p){return [p[0]+dx,p[1]+dy]})}))});
    Object.keys(C.miss||{}).forEach(function(k){var m=miss[k]||(miss[k]={n:0,v:[]});m.n+=C.miss[k].n||0;(C.miss[k].v||[]).forEach(function(v){if(m.v.indexOf(v)<0)m.v.push(v)})});
    (a.nofr?[]:C.fr).forEach(function(f){FR.push(Object.assign({},f,{x0:f.x0+dx,x1:f.x1+dx,y0:f.y0+dy,y1:f.y1+dy,tx:f.tx.map(function(i){return i+t0}),sf:C.f,src:q,num:f.num==null?null:f.num%10000}))})});
  var J={v:2,cap:c0.cap,name:c0.name,nseg:nr,pts:pts,lens:lens,lay:lay,col:col,tri:tri,triL:triL,triC:triC,texts:X,ins:I,f:c0.f,ox:c0.ox,oy:c0.oy,pw:mx,ph:my,over:A.some(function(a){return a.C.over})?1:0,units:c0.units,L:L,layers:L.map(function(l){return l.n}),fp:c0.fp,pv:c0.pv,opg:c0.opg,ofr:c0.ofr,src:A.map(function(a){return a.name})};
  if(anyT){J.lt=lt;J.LT=LT}if(anyW)J.lw=lw;if(im.length)J.im=im;if(oi.length)J.oi=oi;if(Object.keys(miss).length)J.miss=miss;
  /* 도면번호 머리(EE-·ET-)가 섞이면 번호가 겹치지 않게(490 cxFrames와 같은 약속) */var pc={};FR.forEach(function(u){if(u.pre)pc[u.pre]=(pc[u.pre]||0)+1});var ps=Object.keys(pc).sort(function(a,b){return pc[b]-pc[a]});FR.forEach(function(u){var i=ps.indexOf(u.pre);if(i>0&&u.num!=null)u.num+=i*10000});J.sfr=FR;J.frPs=ps;return J}
var _cxFramesS=cxFrames;cxFrames=function(C,old){var F=C.sfr||_cxFramesS.apply(this,arguments);if(!old)try{shlFix(C,F)}catch(e){console.warn('목록표',e)}return F};
var _cadProgS=cadProg;cadProg=function(step,pct){return _cadProgS.call(this,(S.cxsN?S.cxsN+' — ':'')+step,pct)};
