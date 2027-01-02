/* ===================== v12.51 빠른 도면(fx*) — DWG는 한 기기에서 한 번만 해석하고, 그 결과를 작은 파일(.gdz)로 묶어 차수에 같이 둔다 =====================
   r.fx = {fid,name,size,type,mod, of:[그 결과를 만든 CAD 파일 fid들], n:선 개수, pv:[CADVER,CADPV]}. revFiles에 들어 있어 드라이브로 저절로 올라가고 내려온다.
   여는 쪽(fxDoc): 원본 DWG(수십 MB)를 받지도 해석하지도 않고 .gdz(4MB쯤)만 받아 푼다 → 원본과 한 비트도 다르지 않은 자료라 세기·검토 결과도 같다(시험 tools/fast-test.js). 묶고 푸는 일은 작업자 cad-fast.js가 뒤에서.
   만드는 때: 도면을 열어 해석한 뒤(fxKick), PC에서는 한가할 때 아직 없는 차수도(fxIdle). 도면이 바뀌면(of가 다르면) 다시 만든다 */
var FX={w:null,n:0,q:{},on:null,busy:0};
function fxAsk(m,tr){if(!FX.w){FX.w=new Worker('cad-fast.js');FX.w.onmessage=function(e){var d=e.data,q=FX.q[d.id];delete FX.q[d.id];if(q)d.err?q[1](new Error(d.err)):q[0](d.r)};FX.w.onerror=function(){var Q=FX.q;FX.q={};FX.w=null;Object.keys(Q).forEach(function(k){Q[k][1](new Error('빠른 도면 작업자를 켜지 못했어요'))})}}return new Promise(function(ok,no){m.id=++FX.n;FX.q[m.id]=[ok,no];FX.w.postMessage(m,tr||[])})}
function fxCads(r){return rvDraws(r).filter(function(f){return rvCadN(f.name)})}
function fxKey(r){return fxCads(r).map(function(f){return f.fid}).join()}
function fxOk(r){var x=r&&r.fx;return !!(x&&x.fid&&vwCad(r)&&(x.of||[]).join()===fxKey(r)&&x.pv&&x.pv[0]===CADVER&&x.pv[1]>=CADPV)}
/* 이 기기에서 이것으로 열까: 폰은 견딜 만한 크기일 때 */
function fxUse(r){return fxOk(r)&&(!MOB||(r.fx.n||0)<=cadCap(true))}
/* 원본이 이 기기에 없으면 이름·크기만 있는 껍데기 파일(저장 이름이 원본과 같아야 메모·고친 것이 이어진다). 속이 필요하면 그때 받는다(_real) */
function fxShell(f){var o=new File([],f.name,{type:f.type||'',lastModified:f.mod||0});Object.defineProperty(o,'size',{value:f.size});o._real=function(){return fileOf(f)};o.arrayBuffer=async function(){var b=await PDB.get(f.fid);if(!b)throw new Error('원본 도면이 아직 이 기기에 없어요.');return b.arrayBuffer()};return o}
async function fxDoc(r){var b=await PDB.get(r.fx.fid);if(!b)return null;var buf=await b.arrayBuffer(),D=await fxAsk({op:'un',buf:buf},[buf]),L=fxMain(r),F=[];if(!L.length||!D[0])return null;if(!await fxSame(r,L,D[0].fp))return null;
  /* 빠른 도면을 만들 때 없던 외부참조(건축 바탕)가 나중에 들어왔으면 원본으로 다시 읽고 새로 만든다. 같은 파일로 한 번 해 본 것은 되풀이하지 않는다 */
  var ms=D[0].K.miss&&D[0].K.miss.xref&&D[0].K.miss.xref.v||[];if(ms.length){var xs={name:'',size:-1,_xs:cxrPool(r)},hv=ms.map(function(n){return cxrHit(xs,n)}).filter(Boolean),hk=hv.map(function(f){return f.name+f.size}).join('|');if(hv.length&&r.fx.xt!==hk){var got=true;for(var q of L.concat(hv))if(!(q instanceof Blob)&&!await PDB.get0(q.fid))got=false;if(got){r.fx.pv=[0,0];FX.xt={k:fxKey(r),h:hk};return null}}}
  for(var i=0;i<L.length;i++){var f=L[i],lb=await PDB.get0(f.fid);F.push(lb?new File([lb],f.name,{type:f.type||'',lastModified:f.mod||0}):fxShell(f))}
  if(F.length>1)F[0]._set=F;F[0]._fx=fxMem(r.fx.fid,D[0]);return F[0]}
/* v12.84까지는 도면을 여는 사이에 앞 도면의 내용이 새 차수의 빠른 도면으로 저장될 수 있었다 → 확인 표시(ok)가 없는 것은 원본 지문과 견주고, 원본이 없는 기기에서는 선 개수가 다른 도면의 것과 똑같은지 본다. 틀리면 버리고 원본으로 */
async function fxSame(r,L,fp){var x=r.fx;if(x.ok)return true;var b=await PDB.get0(L[0].fid),bad=false;if(b){bad=!!fp&&await fileFp(b)!==fp;if(!bad)x.ok=1}else bad=(S.projs||[]).some(function(p){return revAll(p).some(function(q){return q!==r&&q.fx&&q.fx.n===x.n&&q.pdf&&L[0].size!==q.pdf.size})});if(bad)x.pv=[0,0];return !bad}
async function fxVf(r){var b=await PDB.get(r.fx.fid);if(!b)return;var buf=await b.arrayBuffer(),D=await fxAsk({op:'un',buf:buf},[buf]);if(D[0])await fxSame(r,fxMain(r),D[0].fp);await PDB.save(S.projs)}
/* 차수의 진짜 도면(바탕 x- 빼고, 495 revDoc0과 같은 약속) */
function fxMain(r){var L=fxCads(r),X=L.filter(function(f){return !cxsX(f.name)});return X.length?X:L}
/* 처음에는 풀어 둔 것을, 또 부르면 다시 푼다(메모리에 두 벌 두지 않게) */
function fxMem(fid,d){var K=d.K;return {fp:d.fp,get:async function(){if(K){var k=K;K=null;return k}var b=await PDB.get(fid),buf=await b.arrayBuffer();return (await fxAsk({op:'un',buf:buf},[buf]))[0].K}}}
var _revDocFx=revDoc0;revDoc0=async function(r,fid){if(!fid&&fxUse(r)&&!FX.raw)try{var f=await fxDoc(r);if(f)return f}catch(e){console.warn('빠른 도면',e)}return _revDocFx.apply(this,arguments)};
var _fileFpFx=fileFp;fileFp=async function(f){return f&&f._fx?f._fx.fp:_fileFpFx.apply(this,arguments)};
/* 읽기: 빠른 도면이면 해석 없이. 뒤에서 만들던 일은 사람이 도면을 열면 물러난다 */
var _cadReadFx=cadRead;cadRead=async function(f,bg){if(FX.on&&!bg)FX.on();if(f&&f._fx){var K=await f._fx.get();K.name=f.name;K.fp=f._fx.fp;return K}return _cadReadFx.call(this,f)};
/* 끌어다 놓은 .gdz: 풀어서 도면으로(지문은 원본 DWG의 것이라 메모·고친 것이 이어진다) */
async function fxTake(f){var b=await f.arrayBuffer(),D;try{D=await fxAsk({op:'un',buf:b},[b])}catch(e){throw new Error('빠른 도면 파일이 아니거나 깨졌어요')}if(!D[0])throw new Error('빠른 도면 속이 비었어요');var d=D[0];f._fx={fp:d.fp,get:async function(){if(d){var k=d.K;d=null;return k}var q=await f.arrayBuffer();return (await fxAsk({op:'un',buf:q},[q]))[0].K}};return f}
var _openCadFx=openCad;openCad=async function(f){if(f&&/\.gdz$/i.test(f.name||'')&&!f._fx)try{await fxTake(f)}catch(e){toast(e.message,5000);return}return _openCadFx.apply(this,arguments)};
/* 묶을 것만(다시 만들 수 있는 것·밑줄로 시작하는 것은 뺌) */
function fxBare(C){var q={};Object.keys(C).forEach(function(k){if(k.charAt(0)!=='_'&&k!=='segs'&&k!=='fr')q[k]=C[k]});return q}
/* 만들기 */
/* 여러 DWG를 이은 도면은 이은 결과를 통째로(여는 쪽에서 다시 잇지 않게) */
async function fxMake(p,r,quiet){if(!vwCad(r)||fxOk(r)||FX.busy)return null;FX.busy=1;try{var key=fxKey(r),d=S.cad&&!S.cad.thin&&docIn(),C=d&&d.r===r&&S.cad.pv>=CADPV?S.cad:null;if(!C){if(!quiet)return null;for(var f of fxMain(r))if(!await PDB.get0(f.fid))return null;FX.raw=1;var o;try{o=await revDoc(r)}finally{FX.raw=0}if(!o)return null;C=await fxRead(o);if(!C||!(C.pv>=CADPV))return null}
    var q=fxBare(C),n=C.nseg,fp=C.fp,pv=Math.floor(C.pv);C=null;var g=await fxAsk({op:'pack',L:[{fp:fp,name:r.pdf.name,size:r.pdf.size,mod:r.pdf.mod||0,K:q}]});q=null;if(fxKey(r)!==key)return null;var id=pid(),nf=fxMain(r).length;await PDB.put(id,g);var old=r.fx;r.fx={fid:id,name:r.pdf.name.replace(/\.[^.]+$/,'')+(nf>1?' 외 '+(nf-1):'')+'_빠른도면.gdz',size:g.size,type:'application/octet-stream',mod:Date.now(),of:key.split(','),xt:FX.xt&&FX.xt.k===key?FX.xt.h:undefined,n:n,ok:1,pv:[CADVER,pv]};
    await PDB.save(S.projs);try{syncKick()}catch(e){}if(old&&old.fid!==id){PDB.del(old.fid).catch(function(){});if(old.gid&&syncOn())trG(old.gid,true).catch(function(){})}return r.fx}finally{FX.busy=0}}
/* 뒤에서 조용히 해석(진행 창 없이). 사람이 도면을 열면 멈춘다 */
function fxRead(o){return new Promise(function(ok){var end=function(v){if(!FX.on)return;FX.on=null;PR.now=null;clearTimeout(t);ok(v)},t=setTimeout(function(){end(null)},240000);FX.on=function(){end(null)};PR.now=function(){};cadRead(o,1).then(function(C){end(C)},function(){end(null)})})}
function fxKick(){setTimeout(function(){var d=S.cad&&docIn();if(d&&d.p&&d.r&&!fxOk(d.r))fxMake(d.p,d.r).catch(function(e){console.warn('빠른 도면',e)})},MOB?6000:2500)}
async function fxIdle(){if(MOB||document.hidden||S.loading||CADW||FX.busy||PR.now||S.win2||document.querySelector('.esheet,.cadprog,.m3d'))return;for(var p of (S.projs||[]).slice().sort(function(a,b){return (b.mt||b.ts||0)-(a.mt||a.ts||0)})){if(p.test)continue;var R=(p.revs||[]).slice(-1).concat(p.ax||[]);for(var r of R){if(fxOk(r)&&!r.fx.ok&&!(FX.vf||(FX.vf={}))[r.fx.fid]&&await PDB.get0(fxMain(r)[0].fid)){FX.vf[r.fx.fid]=1;await fxVf(r).catch(function(e){console.warn('빠른 도면',e)});if(fxOk(r)){setTimeout(fxIdle,4000);return}}if(!vwCad(r)||fxOk(r)||(FX.skip||(FX.skip={}))[fxKey(r)])continue;if(fxCads(r).some(function(f){return f.size>13e7}))continue;FX.skip[fxKey(r)]=1;if(await fxMake(p,r,1).catch(function(e){console.warn('빠른 도면',e);return null})){setTimeout(fxIdle,8000);return}}}}
setTimeout(function(){fxIdle();setInterval(fxIdle,90000)},25000);
/* 앱을 다시 켤 때: 껍데기 파일은 저장하지 않고 어느 차수였는지만 */
var _pdfPutFx=PDFSAVE.put;PDFSAVE.put=function(f){var d=f&&f._fx&&docRev();if(!f||!f._fx&&!f._real)return _pdfPutFx.apply(this,arguments);var q=S.cur||{};return PDFSAVE.db().then(function(db){return new Promise(function(res,rej){var t=db.transaction('f','readwrite');t.objectStore('f').put(new Blob([]),'last');t.objectStore('f').put({name:f.name,fx:{p:d&&d.p?d.p.id:q.p,r:d&&d.r?d.r.id:q.r}},'meta');t.oncomplete=res;t.onerror=rej})})};
async function fxLast(m){var p=projById(m.p),r=p&&revAll(p).filter(function(x){return x.id===m.r})[0];return r?revDoc(r):null}
