/* ===================== v4.6 데이터 지키기: 데이터 버전·바뀐 시각(mt), 백업 파일(.volt)·되살리기, 구글 드라이브로 폰↔PC 동기화 ===================== */
/* 데이터 버전: 사업 모양이 바뀌면 DATA_VER를 올리고 migrate()에 옛 모양 → 새 모양 바꾸기를 더한다(앱을 열 때 한 번 실행). */
var DATA_VER=2;   /* 2: 사업↔공종(p.biz·p.bizName·p.trade) */
function migrate(L){(L||[]).forEach(function(p){p.plan=p.plan||{};p.revs=p.revs||[];
  if(p.sup){var s=p.sup;s.chk=s.chk||{};s.logs=s.logs||[];s.info=s.info||{};s.docs=s.docs||[];s.stepDone=s.stepDone||{};s.docs.forEach(function(d){if(!d.step){var st=stepOfDoc(d);if(st)d.step=st}})}
  if(!p.trade)p.trade=tradeGuess(p.name+' '+((p.plan&&p.plan.cat)||''));if(!p.biz)p.biz=p.id;if(!p.bizName)p.bizName=bizBase(p.name);
  if(!p.mt)p.mt=p.ts||Date.now();p.v=DATA_VER});return L||[]}
/* 사업마다 바뀐 시각(p.mt) — 저장할 때 내용이 달라진 사업만 시각을 새로 찍는다. 지운 사업은 ed-tomb에 남겨 다른 기기에서도 지운다. */
var PSNAP={};
function pKey(p){var m=p.mt;delete p.mt;var j=JSON.stringify(p);if(m!==undefined)p.mt=m;return j}
function projSnapInit(){PSNAP={};(S.projs||[]).forEach(function(p){PSNAP[p.id]=pKey(p)})}
function tombs(){try{return JSON.parse(localStorage.getItem('ed-tomb')||'{}')}catch(e){return {}}}
var _pdbSave0=PDB.save;
PDB.save=function(L){var now=Date.now(),seen={},T=null;(L||[]).forEach(function(p){seen[p.id]=1;var k=pKey(p);if(PSNAP[p.id]!==k){p.mt=now;p.v=DATA_VER;PSNAP[p.id]=pKey(p)}});
  Object.keys(PSNAP).forEach(function(id){if(!seen[id]){T=T||tombs();T[id]=now;delete PSNAP[id]}});if(T)try{localStorage.setItem('ed-tomb',JSON.stringify(T))}catch(e){}
  var r=_pdbSave0.call(PDB,L);cloudSoon();r.then(function(){syTell('p')}).catch(function(){});return r};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v))}catch(e){return null}}
var BK_SECRET=/^ed-(ver$|kyr$|supg$|surot$|sucf$|suold$|fx|tsm$|split$|upd|pgm-|simple|dfc|nx|ak|aoc|amcp|g2b-key|gtok|sync-|syncpol|bk-|vwkey|vwdomain|ccrv|kakaokey|wj-eng|sikey|sistu|wx)/;   /* 키·토큰·기기별 상태는 백업·동기화에 넣지 않는다 */
function lsPick(re){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(re.test(k)&&!BK_SECRET.test(k))o[k]=localStorage.getItem(k)}}catch(e){}return o}
function fmtMB(n){return n>=1048576?(n/1048576).toFixed(n>=104857600?0:1)+'MB':Math.max(1,Math.round(n/1024))+'KB'}
function agoStr(t){if(!t)return '없음';var d=Math.floor((Date.now()-t)/864e5);if(d<1){var h=Math.floor((Date.now()-t)/36e5);return h<1?'방금':h+'시간 전'}return d+'일 전'}

/* ---------- 백업 파일(.volt): 'VOLTBK1\n' + 머리 길이(12자리)\n + 머리(JSON: 사업·사진 메타·설정·파일 목록) + 파일 본문을 차례로 이어 붙임 ---------- */
PDB.get0=PDB.get;PHDB.blob0=PHDB.blob;
async function backupMake(withPh){var enc=new TextEncoder(),files=[],parts=[],off=0;
  var pk=await PDB.tx('blob','readonly',function(o){return o.getAllKeys()})||[];
  for(var k of pk){var b=await PDB.get0(k);if(b){files.push({k:'p:'+k,n:b.size,t:b.type||'',o:off});parts.push(b);off+=b.size}}
  var ph=await PHDB.all();
  if(withPh){var hk=await PHDB.tx(['blob'],'readonly',function(t){return t.objectStore('blob').getAllKeys()})||[];for(var k2 of hk){var b2=await PHDB.blob0(k2);if(b2){files.push({k:'h:'+k2,n:b2.size,t:b2.type||'',o:off});parts.push(b2);off+=b2.size}}}
  var head={app:'VOLT',kind:'backup',ver:DATA_VER,appVer:APP_VERSION,ts:Date.now(),dev:devName(),projs:S.projs||[],photos:ph,withPh:!!withPh,ls:lsPick(/^(ed-|dm-)/),files:files};
  var hb=enc.encode(JSON.stringify(head));return {blob:new Blob([enc.encode('VOLTBK1\n'+String(hb.length).padStart(12,'0')+'\n'),hb].concat(parts),{type:'application/octet-stream'}),head:head,size:off}}
async function backupRead(file){var t=await file.slice(0,21).text(),m=t.match(/^VOLTBK1\n(\d{12})\n$/);if(!m)throw new Error('백업 파일(.volt)이 아니에요.');var hl=+m[1],head=JSON.parse(await file.slice(21,21+hl).text());if(head.app!=='VOLT')throw new Error('백업 파일(.volt)이 아니에요.');head.base=21+hl;return head}
async function backupRestore(file,head,mode){
  if(mode==='replace'){await PDB.tx('blob','readwrite',function(o){o.clear()});await PHDB.tx(['meta','blob'],'readwrite',function(t){t.objectStore('meta').clear();t.objectStore('blob').clear()})}
  for(var f of head.files){var b=file.slice(head.base+f.o,head.base+f.o+f.n,f.t),k=f.k.slice(2);b=new Blob([await b.arrayBuffer()],{type:f.t});
    if(f.k[0]==='p')await PDB.put(k,b);else await PHDB.tx(['blob'],'readwrite',function(t){t.objectStore('blob').put(b,k)})}
  var have={};(mode==='replace'?[]:await PHDB.all()).forEach(function(m){have[m.id]=1});for(var m of head.photos||[])if(!have[m.id]){if(!head.withPh)m.synced=!!m.gid;await PHDB.meta(m)}
  var L=mode==='replace'?[]:(S.projs||[]).slice(),by={},n=0;L.forEach(function(p){by[p.id]=p});
  (head.projs||[]).forEach(function(rp){var lp=by[rp.id];if(!lp){L.push(rp);n++}else if((rp.mt||0)>(lp.mt||0)){L[L.indexOf(lp)]=rp;n++}});
  Object.keys(head.ls||{}).forEach(function(k){if(mode==='replace'||ls(k)==null)ls(k,head.ls[k])});
  if(mode==='replace')ls('ed-tomb',null);
  S.projs=migrate(L);await _pdbSave0.call(PDB,S.projs);projSnapInit();S.photos=null;await phLoad();cloudSoon();return n}
async function backupSheet(){closeSheet();var est=navigator.storage&&navigator.storage.estimate?await navigator.storage.estimate().catch(function(){return {}}):{},ph=(await PHDB.all()).length,ov=document.createElement('div');ov.className='esheet';
  ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('layers')+'</span><div><b>백업 파일 만들기</b><div class="mini">사업 '+(S.projs||[]).length+'개 · 사진 '+ph+'장'+(est.usage?' · 이 기기에 저장된 양 약 '+fmtMB(est.usage):'')+'</div></div><button type="button" id="esX">✕</button></div>'+
    '<div class="es-sec"><div class="mini">사업·도면검토 차수·서류·검토 표시·설정을 파일 하나(.volt)로 만들어요. 새 폰이나 PC에서 ‘백업에서 되살리기’로 그대로 살릴 수 있어요. API 키 같은 비밀값은 넣지 않아요.</div></div>'+
    '<label class="exp"><input type="checkbox" id="bkPh" checked> 현장 사진도 넣기 (파일이 커져요)</label>'+(PC.h&&PC.ok?'<label class="exp"><input type="checkbox" id="bkPc" checked> 내 컴퓨터 폴더(‘'+esc(PC.h.name)+'/VOLT 백업’)에도 저장</label>':'')+(syncOn()?'<label class="exp"><input type="checkbox" id="bkG"> 구글 드라이브(앱 폴더의 ‘VOLT 백업’)에도 올리기</label>':'')+
    '<div class="g3 mk-act"><button type="button" class="primary" id="bkGo">백업 파일 만들기</button></div></div>';
  document.body.appendChild(ov);S.m3dClose=closeSheet;$('esX').addEventListener('click',closeSheet);
  $('bkGo').addEventListener('click',function(){busyBtn($('bkGo'),(async function(){var R=await backupMake($('bkPh').checked),nm='공감-백업-'+ymd()+'.volt',msg=[];dlBlob(R.blob,nm);msg.push('내려받기');
    var pc=$('bkPc');if(pc&&pc.checked){try{await pcPut(['VOLT 백업'],nm,R.blob);msg.push('PC 폴더')}catch(e){toast('PC 폴더 저장 실패: '+e.message)}}
    var g=$('bkG');if(g&&g.checked){try{var f=await gFolder('VOLT 백업',await gRoot());await gUp({name:nm,parents:[f]},R.blob);msg.push('드라이브')}catch(e){toast('드라이브 올리기 실패: '+e.message)}}
    ls('ed-bk-at',Date.now());closeSheet();toast('백업을 만들었어요('+fmtMB(R.blob.size)+') — '+msg.join('·'),4500);if(S.tab==='home')renderHome()})())});
}
async function restoreSheet(file){var head;try{head=await backupRead(file)}catch(e){toast(e.message,4000);return}closeSheet();var ov=document.createElement('div'),d=new Date(head.ts);ov.className='esheet';
  ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('layers')+'</span><div><b>백업에서 되살리기</b><div class="mini">'+esc(file.name)+' · '+d.toLocaleString('ko-KR')+' · '+esc(head.dev||'')+' · v'+esc(head.appVer||'')+'</div></div><button type="button" id="esX">✕</button></div>'+
    '<div class="es-sec"><div class="mini">사업 '+head.projs.length+'개 · 파일 '+head.files.length+'개 · 사진 '+(head.photos||[]).length+'장'+(head.withPh?'':' (사진 본문 없음)')+'</div></div>'+
    '<div class="es-sec"><h4>어떻게 살릴까요?</h4><div class="seg wrapseg" id="rsM"><button type="button" data-v="merge" aria-pressed="true">합치기 — 같은 사업은 더 최근 것</button><button type="button" data-v="replace" aria-pressed="false">모두 바꾸기 — 이 기기 자료를 지우고 백업대로</button></div></div>'+
    '<div class="g3 mk-act"><button type="button" class="primary" id="rsGo">되살리기</button></div></div>';
  document.body.appendChild(ov);S.m3dClose=closeSheet;$('esX').addEventListener('click',closeSheet);var mode='merge';
  ov.querySelectorAll('#rsM button').forEach(function(b){b.addEventListener('click',function(){mode=b.dataset.v;ov.querySelectorAll('#rsM button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})})});
  $('rsGo').addEventListener('click',function(){if(mode==='replace'&&!confirm('이 기기의 사업·서류·사진을 모두 지우고 백업 파일대로 바꿔요. 계속할까요?'))return;busyBtn($('rsGo'),backupRestore(file,head,mode).then(function(n){closeSheet();toast(mode==='replace'?'백업대로 모두 바꿨어요.':'사업 '+n+'개를 더하거나 최신으로 바꿨어요.',4500);renderAll()}).catch(function(e){toast('되살리기 실패: '+e.message,5000)}))});
}

/* ---------- 구글 드라이브: 큰 파일도 올리기(재개 가능 업로드)·내려받기 ---------- */
/* 재개 가능 업로드가 네트워크·CORS로 막히면(TypeError) 5MB 이하는 한 번에 올리기로 다시 */
async function gUp(meta,blob,fileId){try{return await gUpR(meta,blob,fileId)}catch(e){if(!(e instanceof TypeError)||blob.size>5e6)throw e;return gUpM(meta,blob,fileId)}}
async function gUpM(meta,blob,fileId){var fd=new FormData();fd.append('metadata',new Blob([JSON.stringify(meta||{})],{type:'application/json'}));fd.append('file',blob);var r=await fetch('https://www.googleapis.com/upload/drive/v3/files'+(fileId?'/'+fileId:'')+'?uploadType=multipart&fields=id,modifiedTime,headRevisionId',{method:fileId?'PATCH':'POST',headers:{Authorization:'Bearer '+S.gtok.t},body:fd});if(!r.ok)throw new Error('드라이브 '+r.status+' '+(await r.text().catch(function(){return ''})).slice(0,120));return r.json()}
/* 재개 가능 업로드: 8MB씩 나눠 보내고, 끊기면 같은 조각부터 다시(최대 5번). 폰 네트워크에서 큰 도면 PDF도 올라가게 */
async function gUpR(meta,blob,fileId){var r;
  try{r=await fetch('https://www.googleapis.com/upload/drive/v3/files'+(fileId?'/'+fileId:'')+'?uploadType=resumable&fields=id,modifiedTime,headRevisionId',{method:fileId?'PATCH':'POST',headers:{Authorization:'Bearer '+S.gtok.t,'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':blob.type||'application/octet-stream','X-Upload-Content-Length':String(blob.size)},body:JSON.stringify(meta||{})})}catch(e){throw new TypeError('올리기 시작 — '+e.message)}
  if(!r.ok)throw new Error('드라이브 '+r.status+' '+(await r.text().catch(function(){return ''})).replace(/\s+/g,' ').slice(0,140));var loc=r.headers.get('Location');if(!loc)throw new Error('드라이브 올리기 주소를 받지 못했어요');
  var size=blob.size,CH=8*1024*1024,off=0,tries=0;
  while(true){var end=size<=CH?size:Math.min(off+CH,size),u,h=size<=CH?{}:{'Content-Range':'bytes '+off+'-'+(end-1)+'/'+size};
    try{u=await fetch(loc,{method:'PUT',headers:h,body:size<=CH?blob:blob.slice(off,end)})}catch(e){if(++tries>5)throw new TypeError('보내기('+fmtMB(off)+'/'+fmtMB(size)+') — '+e.message);await new Promise(function(z){setTimeout(z,2000*tries)});continue}
    if(u.status===308){var rg=u.headers.get('Range');off=rg?(+rg.split('-')[1]+1):end;tries=0;continue}
    if(u.ok)return u.json();if(u.status>=500&&++tries<=5){await new Promise(function(z){setTimeout(z,2000*tries)});continue}
    throw new Error('드라이브 '+u.status)}}
async function gDown(id){var r=await fetch('https://www.googleapis.com/drive/v3/files/'+id+'?alt=media',{headers:{Authorization:'Bearer '+S.gtok.t}});if(!r.ok)throw new Error('드라이브 '+r.status);return r.blob()}
/* 다른 기기에서 넣은 파일은 이 기기에 없다 → 드라이브에 올라가 있으면(gid) 열 때 받아와 저장 */
function gidOfFid(fid){for(var p of S.projs||[]){for(var d of (p.sup&&p.sup.docs)||[])if(d.fid===fid&&d.gid&&(d.gf?d.gf===fid:d.synced))return d.gid;for(var r of revAll(p))for(var f of revFiles(r))if(f.fid===fid&&f.gid)return f.gid}return null}
PDB.get=async function(id){var b=await PDB.get0(id);if(b||!syncOn())return b;var gid=gidOfFid(id);if(!gid)return b;try{toast('드라이브에서 파일을 받는 중…',2000);b=await gDown(gid);await PDB.put(id,b);return b}catch(e){return undefined}};
PHDB.blob=async function(id){var b=await PHDB.blob0(id);if(b||!syncOn())return b;var o=/_o$/.test(id),m=(S.photos||[]).filter(function(x){return x.id===id.replace(/_o$/,'')})[0],gid=m&&(o?m.gido:m.gid);if(!gid)return b;try{b=await gDown(gid);await PHDB.tx(['blob'],'readwrite',function(t){t.objectStore('blob').put(b,id)});return b}catch(e){return undefined}};
/* 로그인 토큰(1시간)은 이 기기에 잠깐 보관 — 앱을 다시 열어도 그 사이엔 다시 로그인하지 않게 */
function gtokSave(){ls('ed-gtok',S.gtok?JSON.stringify(S.gtok):null)}
try{var _gt=JSON.parse(ls('ed-gtok')||'null');if(_gt&&_gt.exp>Date.now())S.gtok=_gt}catch(e){}
function devName(){return IOS&&!/iPhone|iPod/i.test(navigator.userAgent)?'아이패드':MOB||/Mobi/i.test(navigator.userAgent)?'폰':'PC'}

/* ---------- v11.8 폰↔PC 동기화(새로) — 드라이브 '큰 폴더(gRoot)/VOLT 동기화/volt-sync.json' 한 파일(gzip) ----------
   한 번 맞추기(cloudSync) = ① 파일이 바뀌었나 보고(modifiedTime) 바뀌었으면 받아 합치기(cloudMerge) ② 이 기기에만 있는 것이 있으면 올리기 ③ 사진·서류·도면 파일 올리기 ④ 그 사이 바뀐 것 한 번 더.
   ★ 올리기 전에 늘 먼저 받는다(전에는 받지 않고 올려 다른 기기 것을 덮었음).
   합치기는 세 갈래(jm3): 지난번 맞춘 모습(base, IndexedDB 'sybase'·'sybase0') ↔ 이 기기 ↔ 드라이브 — 한쪽만 고친 칸은 그쪽 것, 목록(지적·서류·기록…)은 id마다, 둘 다 고친 칸만 늦은 쪽.
   snapshot = {app,kind,ver,sv:2,rid,hist:[이 파일이 이어받은 rid들],ts,dev,devs:{기기:{n,at,ver}},projs,tomb,photos,phx(지운 사진),ls}. hist에 내 base가 없으면(누가 덮음) 그 앞 base로, 그것도 없으면 합집합(jm2 — 옛 버전 앱이 올린 파일도 이 길).
   합친 결과는 원래 객체 안에 채워 넣는다(jInto) — 열어 둔 창이 잡고 있는 사업 객체가 끊기지 않게.
   같은 기기의 다른 창은 BroadcastChannel 'gk-data'로 바로 맞추고, 드라이브에는 한 창만(navigator.locks) 올린다.
   드라이브 연결은 1시간짜리라 SYA가 아래 메뉴를 누를 때 저절로 다시 잇는다. 날마다 한 번 이 기기 모습을 'sybak:날짜'로 5개까지 남긴다(되돌리기 — sySheet). */
var CLOUD={id:null,busy:false,t:0,at:0,err:'',step:''};
var SY_LS=/^ed-(mk-|bw-|dr-|grp-|rng-|cl-|in-|leg-|mdl-|cxer-|cxadd-|pxed-|lned-|b3n-|mfs-|tp3$|mtod$|pvl-|fl-|flowprojs$|myboards$|g2b-inst$|g2b-hist$|forms$|phrases$|mails$|rvnote$|cal$|gcal$|eduup$|qxv$|cxmap$|dfx$|cards$|trip$|trip-last$|trip-who$|trip-sign$|set-v1$|wxreg$|wjx$|udb$|lxl$)/;
var SY_PHX={th:1,synced:1,synced0:1,lb:1};   /* 사진에서 기기마다 다른 것 */
var SY={act:Date.now(),q:false,last:0,wait:0,ch:null,wid:Math.random().toString(36).slice(2),n:null};
function syDev(){var d=ls('ed-sync-dev');if(!d){d=Math.random().toString(36).slice(2,10);ls('ed-sync-dev',d)}return d}
function syDirty(){if(SY.q)return;if(ls('ed-sync-dirty')!=='1')ls('ed-sync-dirty','1');syDot()}
/* 설정 글이 바뀌면(어디서 저장하든) 저절로 '올릴 것 있음' */
(function(){try{var P=Storage.prototype,s0=P.setItem,r0=P.removeItem;P.setItem=function(k,v){var hit=this===window.localStorage&&!SY.q&&SY_LS.test(k)&&this.getItem(k)!==String(v);s0.apply(this,arguments);if(hit)cloudSoon()};
  P.removeItem=function(k){var hit=this===window.localStorage&&!SY.q&&SY_LS.test(k)&&this.getItem(k)!=null;r0.apply(this,arguments);if(hit)cloudSoon()}}catch(e){}})();
function cloudSoon(){syDirty();if(!syncOn())return;if(CLOUD.busy){CLOUD.again=true;return}clearTimeout(CLOUD.t);CLOUD.t=setTimeout(function(){cloudSync()},2500)}

/* ---- 비교·합치기 ---- */
function jObj(x){return x!==null&&typeof x==='object'&&!Array.isArray(x)}
function jNil(x){return x===undefined||x===null||(typeof x==='number'&&x!==x)}
function jEq(a,b){if(a===b)return true;if(jNil(a)&&jNil(b))return true;if(typeof a!==typeof b||a===null||b===null||typeof a!=='object')return false;var A=Array.isArray(a);if(A!==Array.isArray(b))return false;
  if(A){if(a.length!==b.length)return false;for(var i=0;i<a.length;i++)if(!jEq(a[i],b[i]))return false;return true}
  var k;for(k in a)if(a[k]!==undefined&&!(k in b&&b[k]!==undefined?jEq(a[k],b[k]):false))return false;for(k in b)if(b[k]!==undefined&&(!(k in a)||a[k]===undefined))return false;return true}
function jClone(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x))}
/* 목록의 이름표: 모두 객체이고 id(없으면 fid)가 겹치지 않을 때만 */
function jKey(){var ks=['id','fid'];for(var q=0;q<ks.length;q++){var k=ks[q],ok=true,any=false;for(var i=0;i<arguments.length&&ok;i++){var L=arguments[i],seen={};if(!Array.isArray(L))continue;for(var j=0;j<L.length;j++){var v=L[j]&&L[j][k];if(!jObj(L[j])||v===undefined||v===null||v===''||seen[v]){ok=false;break}seen[v]=1;any=true}}if(ok&&any)return k}return ''}
function jMap(L,k){var o={};(L||[]).forEach(function(x){o[x[k]]=x});return o}
function jT(x){return x&&(+x.mt||+x.ts)||0}
/* 세 갈래: nw = 둘 다 고친 칸에서 이기는 쪽 'l'|'r' */
function jm3(b,l,r,nw){if(jEq(l,r))return l;if(jEq(b,r))return l;if(jEq(b,l))return r;
  if(jObj(l)&&jObj(r)){var o={},B=jObj(b)?b:{},k,w=nw;if(+l.mt&&+r.mt&&+l.mt!==+r.mt)w=+l.mt>+r.mt?'l':'r';for(k in l)o[k]=1;for(k in r)o[k]=1;for(k in o){var v=k==='mt'&&+l.mt&&+r.mt?Math.max(+l.mt,+r.mt):jm3(B[k],l[k],r[k],w);if(v===undefined)delete o[k];else o[k]=v}return o}
  if(Array.isArray(l)&&Array.isArray(r)){var ky=jKey(b,l,r);
    if(ky){var mb=jMap(b,ky),ml=jMap(l,ky),mr=jMap(r,ky),A=nw==='l'?l:r,Z=nw==='l'?r:l,out=[],done={};
      var one=function(id){if(done[id])return;done[id]=1;var v=jm3(mb[id],ml[id],mr[id],nw);if(v!==undefined&&v!==null)out.push(v)};A.forEach(function(x){one(x[ky])});Z.forEach(function(x){one(x[ky])});return out}
    /* 이름표 없는 목록: 양쪽이 더하거나 빼기만 했으면 둘 다 반영, 아니면 이긴 쪽 */
    var J=JSON.stringify,bs=(Array.isArray(b)?b:[]).map(J),ls0=l.map(J),rs=r.map(J),gone=function(X){return bs.filter(function(x){return X.indexOf(x)<0})},add=function(X){return X.filter(function(x){return bs.indexOf(x)<0})},gl=gone(ls0),gr=gone(rs),al=add(ls0),ar=add(rs);
    if((!gl.length||!al.length)&&(!gr.length||!ar.length)){var res=bs.filter(function(x){return gl.indexOf(x)<0&&gr.indexOf(x)<0}).concat(al,ar.filter(function(x){return al.indexOf(x)<0}));return res.map(function(x){return JSON.parse(x)})}
    return nw==='l'?l:r}
  if(l===undefined)return r;if(r===undefined)return l;   /* 한쪽이 지우고 한쪽이 고침 → 고친 것을 남긴다 */
  return nw==='l'?l:r}
/* 두 갈래(지난 모습을 모를 때): 늦은 쪽이 바탕, 다른 쪽에만 있는 것 중 since 뒤에 생긴 것은 더한다 */
function jm2(l,r,nw,since){if(jEq(l,r))return l;if(l===undefined)return r;if(r===undefined)return l;
  if(jObj(l)&&jObj(r)){var o={},k,w=nw;if(+l.mt&&+r.mt&&+l.mt!==+r.mt)w=+l.mt>+r.mt?'l':'r';for(k in l)o[k]=1;for(k in r)o[k]=1;for(k in o)o[k]=jm2(l[k],r[k],w,since);return o}
  if(Array.isArray(l)&&Array.isArray(r)){var ky=jKey(l,r);if(!ky)return nw==='l'?(l.length?l:r):(r.length?r:l);var A=nw==='l'?l:r,Z=nw==='l'?r:l,mz=jMap(Z,ky),ma=jMap(A,ky);
    return A.map(function(x){return mz[x[ky]]?jm2(nw==='l'?x:mz[x[ky]],nw==='l'?mz[x[ky]]:x,nw,since):x}).concat(Z.filter(function(x){return !ma[x[ky]]&&(!jT(x)||jT(x)>since)}))}
  return nw==='l'?l:r}
/* 결과를 원래 객체 안에 채워 넣기 */
function jInto(d,s){if(d===s)return d;if(jObj(d)&&jObj(s)){Object.keys(d).forEach(function(k){if(!(k in s)||s[k]===undefined)delete d[k]});Object.keys(s).forEach(function(k){if(s[k]!==undefined)d[k]=jIn2(d[k],s[k])});return d}
  if(Array.isArray(d)&&Array.isArray(s)){var ky=jKey(d,s),m=ky?jMap(d,ky):null,out=s.map(function(x,i){return ky?jIn2(m[x[ky]],x):jIn2(d[i],x)});d.length=0;out.forEach(function(x){d.push(x)});return d}return s}
function jIn2(a,b){return (jObj(a)&&jObj(b))||(Array.isArray(a)&&Array.isArray(b))?jInto(a,b):b}

/* ---- 드라이브 파일 ---- */
async function cloudFolder(){return gFolder('VOLT 동기화',await gRoot())}
var SY_MF='id,modifiedTime,headRevisionId,trashed';
function syRev(m){return (m.modifiedTime||'')+'|'+(m.headRevisionId||'')}
/* 어느 폴더에 있든 이름으로 찾아 가장 먼저 만든 것 하나로(두 기기가 동시에 처음 연결하면 두 개가 생길 수 있음 → 나머지는 합치고 휴지통) */
async function cloudFind(){if(CLOUD.id&&Date.now()-(CLOUD.idt||0)<6e5)return CLOUD.id;CLOUD.idt=Date.now();var L=(await gApi('https://www.googleapis.com/drive/v3/files?orderBy=createdTime&fields=files(id,createdTime)&q='+encodeURIComponent("name='volt-sync.json' and trashed=false"))).files||[];
  L.sort(function(a,b){return String(a.createdTime||'').localeCompare(String(b.createdTime||''))});CLOUD.dup=L.slice(1).map(function(f){return f.id});var was=CLOUD.id||ls('ed-sync-id');CLOUD.id=L[0]?L[0].id:null;if(was&&was!==CLOUD.id)ls('ed-sync-rev',null);ls('ed-sync-id',CLOUD.id);return CLOUD.id}
async function sySnap(){var ph=(await PHDB.all()).filter(function(m){return m.gid}).map(function(m){var c={};Object.keys(m).forEach(function(k){if(!SY_PHX[k])c[k]=m[k]});return c}).sort(function(a,b){return a.id<b.id?-1:1});
  return {projs:S.projs||[],tomb:tombs(),photos:ph,phx:syPhx(),ls:lsPick(SY_LS)}}
function syPhx(){try{return JSON.parse(ls('ed-sync-phx')||'{}')||{}}catch(e){return {}}}
function syBase(k){return PDB.tx('meta','readonly',function(o){return o.get(k||'sybase')}).catch(function(){return null})}
async function syBaseSet(b){var p=await syBase();if(p&&p.rid!==b.rid)await PDB.tx('meta','readwrite',function(o){o.put(p,'sybase0')});await PDB.tx('meta','readwrite',function(o){o.put(b,'sybase')})}
/* 설정 글 비교는 뜻으로(칸 차례·일정 차례가 달라도 같은 것) — 글자로만 보면 두 기기가 서로 끝없이 올린다 */
function syLsEq(k,a,b){if(a===b)return true;if(a==null||b==null)return false;var A,B;try{A=JSON.parse(a);B=JSON.parse(b)}catch(e){return false}if(/^ed-(cal|dfx|cards)$/.test(k)&&A&&B){delete A.mt;delete B.mt;if(k==='ed-cal')[A,B].forEach(function(o){(o.items||[]).sort(function(x,y){return x.id<y.id?-1:1})})}return jEq(A,B)}
function syLsSame(a,b){a=a||{};b=b||{};for(var k in a)if(!syLsEq(k,a[k],b[k]))return false;for(k in b)if(!(k in a))return false;return true}
function sySame(a,b){return jEq(a.projs,b.projs)&&jEq(a.photos,b.photos)&&syLsSame(a.ls,b.ls)&&jEq(a.tomb,b.tomb)&&jEq(a.phx,b.phx)}
/* 적는 중(창·입력칸)이면 받은 것을 넣지 않고 기다린다 */
function syHold(){if(document.querySelector('.esheet'))return true;var a=document.activeElement;return !!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&!/checkbox|radio|button|file/.test(a.type||''))}

async function cloudSync(o){o=o||{};if(!syncOn()||!navigator.onLine){if(o.loud)toast(navigator.onLine?'구글 드라이브가 끊겨 있어요.':'인터넷이 끊겨 있어요 — 이어지면 저절로 맞춰요.');syDot();return}
  if(CLOUD.busy){CLOUD.again=true;return CLOUD.p}
  var run=function(){return cloudSync0(o)};
  CLOUD.p=navigator.locks&&navigator.locks.request?navigator.locks.request('gk-sync',{ifAvailable:!o.loud},function(k){return k?run():null}):run();return CLOUD.p}
async function cloudSync0(o){if(CLOUD.busy)return;CLOUD.busy=true;CLOUD.again=false;clearTimeout(CLOUD.t);syDot();var R={add:0,upd:0,del:0,ph:0,pd:0,ls:0,dev:''},ok=false;
  try{await syCore(o,R);ok=true;
    if(!R.held){CLOUD.step='사진·서류 올리기';await syncKick();await syRevFiles();await gdEmpty().catch(function(){});if(ls('ed-sync-dirty')==='1')await syCore(o,R)}
    CLOUD.at=Date.now();SY.last=CLOUD.at;if(!R.held)ls('ed-sync-at',CLOUD.at);CLOUD.err='';
  }catch(e){CLOUD.err=(CLOUD.step||'')+' — '+(e.message||e);if(/드라이브 401/.test(e.message)){S.gtok=null;gtokSave();SYA.need()}else if(/404/.test(e.message)){CLOUD.id=null;ls('ed-sync-id',null)}}
  finally{CLOUD.busy=false;CLOUD.step=''}
  SY.wait=R.held?1:0;var n=R.add+R.upd+R.del+R.ph+R.pd+R.ls;
  if(n){syRefresh(o.loud);var T=[R.add?'새 사업 '+R.add:'',R.upd?'바뀐 사업 '+R.upd:'',R.del?'지운 사업 '+R.del:'',R.ph?'사진 '+R.ph:'',R.pd?'지운 사진 '+R.pd:'',!R.add&&!R.upd&&!R.ph&&R.ls?'일정·설정':''].filter(Boolean).join(' · ');toast((R.dev?R.dev+'에서 ':'')+'받았어요'+(T?' — '+T:''),2600)}
  else if(o.loud&&ok)toast(R.held?'창을 닫으면 다른 기기 것을 넣을게요.':'두 기기가 같아요.');
  syDot();syncCardRefresh();thumbFill();if(ok&&typeof snCloudDown==='function')snCloudDown();
  if(CLOUD.again){CLOUD.again=false;cloudSoon()}}
/* 받기 → 합치기 → 올리기. 올리기 직전에 다시 보고, 그 사이 바뀌었으면 처음부터(최대 5번) */
async function syCore(o,R){for(var t=0;t<5;t++){
    CLOUD.step='동기화 파일 찾기';var id=await cloudFind(),meta=null;
    if(id){try{meta=await gApi('https://www.googleapis.com/drive/v3/files/'+id+'?fields='+SY_MF)}catch(e){if(!/404/.test(e.message))throw e}if(!meta||meta.trashed){CLOUD.id=null;CLOUD.idt=0;ls('ed-sync-rev',null);id=await cloudFind();meta=id?await gApi('https://www.googleapis.com/drive/v3/files/'+id+'?fields='+SY_MF):null}}
    if(CLOUD.dup&&CLOUD.dup.length&&!(syHold()&&!o.loud)){CLOUD.step='겹친 동기화 파일 합치기';for(var x of CLOUD.dup){try{await cloudMerge(JSON.parse(await blobText(await gDown(x))),R);await gApi('https://www.googleapis.com/drive/v3/files/'+x+'?fields=id',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:true})})}catch(e){}}CLOUD.dup=[];syDirty()}
    if(meta&&syRev(meta)!==ls('ed-sync-rev')){if(syHold()&&!o.loud){R.held=true;return}
      CLOUD.step='동기화 파일 받기';var rem=JSON.parse(await blobText(await gDown(id)));CLOUD.step='합치기';await cloudMerge(rem,R);
      await syBaseSet({rid:rem.rid||'old'+Date.now(),hist:rem.hist||[],projs:rem.projs||[],tomb:rem.tomb||{},photos:(rem.photos||[]).map(function(m){var c=Object.assign({},m);for(var k in SY_PHX)delete c[k];return c}).sort(function(a,b){return a.id<b.id?-1:1}),phx:rem.phx||{},ls:rem.ls||{}});
      SY.devs=rem.devs||{};SY.old=rem.sv?'':(rem.dev||'다른 기기');ls('ed-sync-rev',syRev(meta));syDirty()}
    else if(id&&ls('ed-sync-dirty')!=='1')return;
    ls('ed-sync-dirty',null);var B=await syBase(),L=await sySnap();if(id&&B&&sySame(L,B)){syDot();return}
    CLOUD.step='동기화 파일 올리기';var rid=syDev()+'.'+Date.now().toString(36),devs=Object.assign({},SY.devs||(B&&B.devs)||{});devs[syDev()]={n:devName(),at:Date.now(),ver:APP_VERSION};
    var snap={app:'VOLT',kind:'sync',ver:DATA_VER,sv:2,rid:rid,hist:[rid].concat(B?[B.rid]:[],(B&&B.hist)||[]).filter(function(v,i,a){return v&&a.indexOf(v)===i}).slice(0,80),ts:Date.now(),dev:devName(),devs:devs,projs:L.projs,tomb:L.tomb,photos:L.photos,phx:L.phx,ls:L.ls},js=JSON.stringify(snap),blob=await gzBlob(js),up;
    try{if(id){var m2=await gApi('https://www.googleapis.com/drive/v3/files/'+id+'?fields='+SY_MF);if(syRev(m2)!==ls('ed-sync-rev')){syDirty();continue}up=await gUp({},blob,id)}else{if(!L.projs.length&&!L.photos.length&&!Object.keys(L.ls).length)return;up=await gUp({name:'volt-sync.json',parents:[await cloudFolder()]},blob);
        /* 두 기기가 동시에 처음 만들었나 — 먼저 만든 것이 내 것이 아니면 그쪽에 합친다 */
        CLOUD.id=null;var fid=await cloudFind();if(fid&&fid!==up.id){ls('ed-sync-rev',null);syDirty();continue}}}catch(e){syDirty();throw e}
    if(!up.modifiedTime)up=await gApi('https://www.googleapis.com/drive/v3/files/'+up.id+'?fields='+SY_MF);
    CLOUD.id=up.id;ls('ed-sync-id',up.id);SY.devs=devs;CLOUD.sent=(CLOUD.sent||0)+blob.size;var s2=JSON.parse(js);await syBaseSet({rid:rid,hist:s2.hist,devs:devs,projs:s2.projs,tomb:s2.tomb,photos:s2.photos,phx:s2.phx,ls:s2.ls});ls('ed-sync-rev',syRev(up));syDot();return}
  syDirty();CLOUD.again=true}
/* 옛 이름으로 부르는 곳 */
function cloudPull(loud){return cloudSync({loud:!!loud})}
/* 도면검토 차수 파일(도면 PDF·내역 엑셀) 올리기 */
async function syRevFiles(){var ch=false,fail=[];CLOUD.step='도면검토 파일 올리기';for(var p of (S.projs||[]).slice())for(var r of revAll(p))for(var f of revFiles(r)){if(f.gid||!syncOn())continue;
      try{var b=await PDB.get0(f.fid);if(!b)continue;var P=revPath(p,r),res=await gUp({name:f.name,parents:[await gDir(P)]},b);f.gid=res.id;f.gp=fpKey(P);ch=true}catch(e){if(!e.skip)fail.push(f.name+': '+e.message)}}
  if(ch)await PDB.save(S.projs);CLOUD.warn=fail.length?'도면 파일 '+fail.length+'개는 다음에 다시 올려요 ('+fail[0]+')':SYNCW.n?syncWaitTxt():''}

/* ---- 합치기 ---- */
async function cloudMerge(rem,R){R=R||{add:0,upd:0,del:0,ph:0,pd:0,ls:0};if(!rem||rem.app!=='VOLT')return R;await syBak();
  var base=null,hist=rem.hist||[];if(rem.sv){var b1=await syBase(),b0=await syBase('sybase0');base=b1&&hist.indexOf(b1.rid)>=0?b1:b0&&hist.indexOf(b0.rid)>=0?b0:null}
  var since=+ls('ed-sync-at')||0,Lp=S.projs||(S.projs=[]),T=tombs(),RT=rem.tomb||{};Object.keys(RT).forEach(function(id){if(!T[id]||T[id]<RT[id])T[id]=RT[id]});
  if(rem.dev&&rem.dev!==devName())R.dev=rem.dev;
  /* 사업 */
  var ml=jMap(Lp,'id'),mb=base?jMap(base.projs,'id'):{};SY.q=true;
  try{(rem.projs||[]).forEach(function(rp){var lp=ml[rp.id];if(T[rp.id]&&T[rp.id]>=Math.max(rp.mt||0,lp&&lp.mt||0))return;if(!lp){Lp.push(migrate([rp])[0]);R.add++;return}if(jEq(lp,rp))return;
      var nw=(rp.mt||0)>(lp.mt||0)?'r':'l',bp=mb[rp.id],m=bp?jm3(syNoMt(bp),syNoMt(lp),syNoMt(rp),nw):jm2(syNoMt(lp),syNoMt(rp),nw,since),same=(m=tsMix(m,lp,rp),0)||jEq(m,syNoMt(lp)),mt=jEq(m,syNoMt(rp))?Math.max(rp.mt||0,same?lp.mt||0:0):same?Math.max(lp.mt||0,rp.mt||0):Math.max(Date.now(),(rp.mt||0)+1,(lp.mt||0)+1);
      if(!same){m=jClone(m);jInto(lp,Object.assign(m,{mt:mt}));migrate([lp]);R.upd++}else lp.mt=mt});
    for(var i=Lp.length-1;i>=0;i--)if(T[Lp[i].id]&&T[Lp[i].id]>=(Lp[i].mt||0)){Lp.splice(i,1);R.del++}
    ls('ed-tomb',JSON.stringify(T));
    /* 설정·검토 표시·달력 */
    var RL=rem.ls||{},BL=base?base.ls||{}:null,ks={};Object.keys(RL).forEach(function(k){ks[k]=1});if(BL)Object.keys(BL).forEach(function(k){ks[k]=1});
    Object.keys(ks).forEach(function(k){if(!SY_LS.test(k)||BK_SECRET.test(k))return;var lv=ls(k),rv=RL[k]===undefined?null:RL[k],bv=BL&&BL[k]!==undefined?BL[k]:null;if(syLsEq(k,lv,rv))return;
      if(rv===null){if(bv!==null&&syLsEq(k,lv,bv)&&rem.sv){ls(k,null);R.ls++;syLsCh(k)}return}
      if(lv===null){if(bv!==null&&syLsEq(k,rv,bv))return;ls(k,rv);R.ls++;syLsCh(k);return}
      if(k==='ed-cal'){if(cmMergeRemote(rv))R.ls++;return}if(k==='ed-dfx'){if(dfMerge(rv))R.ls++;return}if(k==='ed-cards'){if(crdMerge(rv))R.ls++;return}
      var nv=syLs(k,bv,lv,rv,since);if(nv!==lv){ls(k,nv);R.ls++;syLsCh(k)}})}
  finally{SY.q=false}
  /* 사진: 고친 메모·위치·사업도, 지운 것도 */
  var RV={},X=syPhx(),RX=rem.phx||{},PH=await PHDB.all(),pm=jMap(PH,'id'),pb=base?jMap(base.photos,'id'):{};Object.keys(RX).forEach(function(id){if(!X[id]||X[id]<RX[id])X[id]=RX[id]});
  for(var rm of rem.photos||[]){var lm=pm[rm.id];if(rm.rv)RV[rm.id]=rm.rv;if(X[rm.id]>(rm.rv||0))continue;if(!lm){await PHDB.meta0(Object.assign({},rm,{synced:true,synced0:1}));R.ph++;continue}
    var lc={},th=lm.th;Object.keys(lm).forEach(function(k){if(!SY_PHX[k])lc[k]=lm[k]});if(jEq(lc,rm))continue;var pmx=pb[rm.id]?jm3(pb[rm.id],lc,rm,jT2(rm)>jT2(lc)?'r':'l'):jm2(lc,rm,jT2(rm)>jT2(lc)?'r':'l',since);if(!jEq(pmx,lc)){var keep={synced:lm.synced,synced0:1};if(lm.lb)keep.lb=lm.lb;if(pmx.bv!==lm.bv)th='';pmx=Object.assign(jClone(pmx),keep);if(th)pmx.th=th;var live=(S.photos||[]).filter(function(q){return q.id===rm.id})[0];if(live)jInto(live,pmx);await PHDB.meta0(pmx);R.ph++}}
  for(var dm of PH)if(X[dm.id]>Math.max(dm.rv||0,RV[dm.id]||0)){await PHDB.del0(dm.id);R.pd++}
  ls('ed-sync-phx',JSON.stringify(X));
  try{bizDesignSync(Lp);budSync(Lp);tsEven(Lp)}catch(e){}
  await _pdbSave0.call(PDB,Lp);projSnapInit();await syPhReload();syTell();
  if(S.cur&&!Lp.some(function(p){return p.id===S.cur.p}))S.cur=null;return R}
function jT2(m){return +m.mt||+m.ts||0}
function syNoMt(p){var c=Object.assign({},p);delete c.mt;return c}
/* 설정 한 칸: JSON이면 칸마다, 글이면 이 기기 것(방금 고친 쪽) */
function syLs(k,bv,lv,rv,since){var l,r,b=null;if(bv!==null&&bv===lv)return rv;if(bv!==null&&bv===rv)return lv;try{l=JSON.parse(lv);r=JSON.parse(rv);if(bv!==null)b=JSON.parse(bv)}catch(e){return lv}
  if(l===null||r===null||typeof l!=='object'||typeof r!=='object')return lv;var nw=jT(r)>jT(l)?'r':'l';
  if(/^ed-mk-/.test(k)&&l.list&&r.list){var ln=jMap(l.list,'id'),m0=b?jm3(b,l,r,nw):jm2(l,r,nw,0),nmax=0,used={};m0=jClone(m0);(r.list||[]).forEach(function(x){used[x.n]=x.id;nmax=Math.max(nmax,+x.n||0)});m0.list.forEach(function(x){nmax=Math.max(nmax,+x.n||0)});m0.list.forEach(function(x){if(x.n!=null&&used[x.n]&&used[x.n]!==x.id)x.n=++nmax;used[x.n]=x.id});m0.n=Math.max(nmax,+l.n||0,+r.n||0);m0.list.sort(function(a,b){return (+a.n||0)-(+b.n||0)});return JSON.stringify(m0)}
  var m=b?jm3(b,l,r,nw):jm2(l,r,nw,0);return jEq(m,l)?lv:jEq(m,r)?rv:JSON.stringify(m)}
/* 메모리에 들고 있는 설정은 다시 읽게 */
function syLsCh(k){try{if(/^ed-mk-/.test(k)){S.mkFor=null;S.mk=null}else if(/^ed-bw-/.test(k)){BW.V=null;bwRender()}else if(k==='ed-cxmap'){S.cxM=null;S.cxCt=null}else if(k==='ed-udb')S.udb=null;else if(k==='ed-set-v1'&&typeof loadSet==='function')loadSet();else if(/^ed-cxer-/.test(k)&&S.cad)S.cad._er=null;else if(k==='ed-lxl'){LXL=null;LXT={};LXA=null}else if(/^ed-lned-/.test(k)){LN.E=null;LN.dirty=1}else if(/^ed-cxadd-/.test(k)&&S.cad){S.cad._ad=null;S.cad._adx=null;S.cad._hr=null;S.cxCt=null}}catch(e){}}
async function syPhReload(){var old=S.photos||[],L;try{L=await PHDB.all()}catch(e){return}if(!S.photos){S.photos=L;return}var m=jMap(old,'id');S.photos.length=0;L.forEach(function(x){var o=m[x.id];S.photos.push(o?jInto(o,x):x)})}
/* 받은 뒤 지금 화면만 다시 그리기(보던 자리 그대로) */
function syRefresh(force){if(syHold()&&!force){SY.paint=1;return}SY.paint=0;try{var y=window.scrollY,H=document.querySelector('.esheet');if(S.tab==='map'){if(typeof wjRefresh==='function')wjRefresh()}else if(S.tab!=='qty'){renderTabs();if(typeof smDraw==='function')smDraw();window.scrollTo(0,y)}else if(typeof renderMarkPanel==='function'){renderMarkPanel();draw()}if(H&&!H.isConnected)document.body.appendChild(H)}catch(e){console.warn(e)}}

/* ---- 사진 지움·고침 표시, 사진 메타 저장 원본 ---- */
PHDB.meta0=PHDB.meta;PHDB.del0=PHDB.del;
PHDB.del=function(id){var X=syPhx();X[id]=Date.now();ls('ed-sync-phx',JSON.stringify(X));cloudSoon();return PHDB.del0(id).then(function(r){syTell('ph');return r})};
PHDB.meta=function(m){var k=syPhK(m);if(m._k!==undefined&&m._k!==k)m.mt=Date.now();else if(m._k===undefined&&m.gid)m.mt=Date.now();Object.defineProperty(m,'_k',{value:k,writable:true,enumerable:false,configurable:true});if(m.gid)cloudSoon();return PHDB.meta0(m)};
function syPhK(m){return [m.pid,m.loc,m.work,m.memo,m.vendor,(m.tags||[]).join(),m.date].join('|')}

/* ---- 같은 기기의 다른 창 ---- */
try{if(typeof BroadcastChannel!=='undefined'){SY.ch=new BroadcastChannel('gk-data');SY.ch.onmessage=function(e){var m=e.data||{};if(m.w===SY.wid)return;if(m.t==='ph'){clearTimeout(SY.pt);SY.pt=setTimeout(function(){if(S.photos)syPhReload().then(function(){syRefresh()})},300);return}
  clearTimeout(SY.wt);SY.wt=setTimeout(async function(){var L=await PDB.list();if(!L||!S.projs)return;var by=jMap(S.projs,'id'),out=L.map(function(p){return by[p.id]?jInto(by[p.id],p):p});S.projs.length=0;out.forEach(function(p){S.projs.push(p)});projSnapInit();if(m.t==='all'&&S.photos)await syPhReload();S.mkFor=null;syRefresh()},120)}}}catch(e){}
function syTell(t){try{if(SY.ch)SY.ch.postMessage({w:SY.wid,t:t||'all'})}catch(e){}}

/* ---- 날마다 이 기기 모습 남기기(5일치) ---- */
async function syBak(){try{var k='sybak:'+ymd();if(SY.bk===k)return;var ks=await PDB.tx('meta','readonly',function(o){return o.getAllKeys()})||[],B=ks.filter(function(x){return /^sybak:/.test(x)}).sort();SY.bk=k;if(B.indexOf(k)>=0)return;if(!(S.projs||[]).length)return;
    var v=jClone({ts:Date.now(),projs:S.projs,ls:lsPick(SY_LS)});await PDB.tx('meta','readwrite',function(o){o.put(v,k);B.slice(0,Math.max(0,B.length-4)).forEach(function(x){o.delete(x)})})}catch(e){}}

/* ---- 드라이브 연결 저절로 잇기: 한 번 연결한 기기는 1시간이 지나도 메뉴를 누를 때 조용히 다시(동의 화면 없이 잠깐 떴다 닫힘). 닫아 버리면 2시간 쉼 ---- */
var SYA={tc:null,busy:false,
  had:function(){return !!(gcid()&&syncPol().rl!==0&&(ls('ed-gtokmail')||ls('ed-sync-at')||ls('ed-gtok')))},
  low:function(){return !S.gtok||S.gtok.exp-Date.now()<240000},
  need:function(){if(!SYA.low()||!navigator.onLine)return;if(grOn()){grTok();return}if(!SYA.had())return;loadGis().then(function(){SYA.rdy=true}).catch(function(){});syDot()},
  wait:function(){return Date.now()<(+ls('ed-gtokwait')||0)},
  go:function(){if(grOn()){SYA.need();return true}if(SYA.busy||!SYA.rdy)return false;SYA.busy=true;gLink({quiet:true,done:function(ok){SYA.busy=false;if(!ok)ls('ed-gtokwait',Date.now()+72e5);syDot()}});return true}};
/* 드라이브(+캘린더를 켠 적 있으면 캘린더) 권한 한 번에 */
async function gLink(o){o=o||{};var id=gcid();if(!id){stSheet('gd');return}var cal=!!gcLS().on,hint=ls('ed-gtokmail')||'';
  if(grOn()){GRK.no=0;if(await grTok()){if(!o.quiet)cloudSync({loud:true});if(o.done)o.done(true);return}if(grOn()){if(!o.quiet)toast('구글에 닿지 않아요. 인터넷이 되면 저절로 이어져요.',3500);if(o.done)o.done(false);return}}
  if(!(window.google&&google.accounts)){try{await loadGis()}catch(e){if(!o.quiet)toast(e.message,4000);if(o.done)o.done(false);return}}
  if(grSec()&&!o.quiet){try{await grAsk();toast('구글 드라이브에 연결했어요. 이제 안 끊겨요.');if(!hint)syMail();cloudSync({loud:true});if(o.done)o.done(true)}catch(e){toast(e.message,6000);if(e.g==='sec')grSheet();if(o.done)o.done(e.g==='norf')}return}
  var fin=false,end=function(ok){if(fin)return;fin=true;if(o.done)o.done(ok)};
  var cfg={client_id:id,scope:'https://www.googleapis.com/auth/drive.file'+(cal?' '+GC_SCOPE:''),callback:function(r){if(r.error){if(!o.quiet)toast('구글 연결 실패: '+r.error,5000);end(false);return}
      S.gtok={t:r.access_token,exp:Date.now()+(r.expires_in-60)*1000};gtokSave();ls('ed-gtokwait',null);
      if(cal&&(!google.accounts.oauth2.hasGrantedAllScopes||google.accounts.oauth2.hasGrantedAllScopes(r,GC_SCOPE))){S.gctok={t:r.access_token,exp:S.gtok.exp};gcTokSave();setTimeout(function(){gcPush(false)},3000)}
      if(!o.quiet)toast('구글 드라이브에 연결했어요. 다른 기기와 맞추고 사진·서류를 올려요.');end(true);cloudSync({loud:!o.quiet});if(!hint)syMail();if(S.tab==='photo')renderPhoto()},error_callback:function(e){if(!o.quiet)toast(e&&e.type==='popup_failed_to_open'?'구글 창이 막혔어요 — 주소창의 팝업 차단을 풀어 주세요.':'구글 연결 창을 닫았어요.',4000);end(false)}};
  if(hint)cfg.login_hint=hint;google.accounts.oauth2.initTokenClient(cfg).requestAccessToken(o.quiet?{prompt:''}:{})}
function syMail(){return gApi('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)').then(function(a){var m=a&&a.user&&a.user.emailAddress;if(m)ls('ed-gtokmail',m);return m||''}).catch(function(){return ''})}
document.addEventListener('click',function(e){if(!SYA.had()||!SYA.low()||SYA.wait()||!navigator.onLine)return;var b=e.target.closest&&e.target.closest('#tabs2 button,#v9side button');if(b)SYA.go()},true);   /* 누르면 단추를 새로 그리므로 먼저 본다(capture) */

/* ---- 언제 맞추나: 열 때·돌아올 때·창을 다시 누를 때·저장 2.5초 뒤·앱을 내릴 때·켜 둔 동안 12초마다(3분 넘게 안 만지면 45초, 바뀌었는지만 봄)·인터넷이 이어질 때 ---- */
function syTick(gap){if(!syncOn()){SYA.need();return}if(document.visibilityState!=='visible'||CLOUD.busy||Date.now()-SY.last<gap)return;cloudSync()}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')syTick(3000);else if(syncOn()&&ls('ed-sync-dirty')==='1'&&!CLOUD.busy){clearTimeout(CLOUD.t);cloudSync()}});
window.addEventListener('focus',function(){syTick(5000)});window.addEventListener('online',function(){syTick(0)});
setInterval(function(){if((SY.wait||SY.paint)&&!syHold()){if(SY.paint)syRefresh();if(SY.wait){SY.wait=0;cloudSync();return}}syTick(Date.now()-SY.act<18e4?12000:45000)},4000);
['pointerdown','keydown'].forEach(function(t){document.addEventListener(t,function(){SY.act=Date.now()},{capture:true,passive:true})});
setInterval(function(){if(SYA.had()&&SYA.low())SYA.need()},60000);
/* 다른 기기에서 온 사진은 작은 그림이 없다 → 드라이브에서 받아 만들어 둔다(다 될 때까지 이어서, 최근 것부터) */
var thumbing=false;
async function thumbFill(){if(thumbing||!syncOn())return;thumbing=true;var n=0;try{var L=(S.photos||[]).filter(function(m){return !m.th&&m.gid&&!m.video&&!m.thx}).sort(function(a,b){return b.ts-a.ts});for(var m of L){if(!syncOn()||document.visibilityState!=='visible')break;try{var b=await PHDB.blob(m.id);if(!b){m.thx=(m.thx||0)+1;continue}var bm=await createImageBitmap(b),c=document.createElement('canvas'),k=320/Math.max(bm.width,bm.height);c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);m.th=c.toDataURL('image/jpeg',0.7);var c2=Object.assign({},m);delete c2.thx;await PHDB.meta0(c2);if(++n%12===0&&!syHold())syPhPaint()}catch(e){m.thx=1}}}finally{thumbing=false}if(n&&!syHold())syPhPaint()}
function syPhPaint(){document.querySelectorAll('[data-phth]').forEach(function(i){var m=(S.photos||[]).filter(function(x){return x.id===i.dataset.phth})[0];if(m&&m.th&&i.getAttribute('src')!==m.th)i.src=m.th});if(/^(photo|smf|smi)$/.test(S.tab))syRefresh()}

/* ---------- 백업·동기화 카드(홈·사업 폴더) ---------- */
function syncCardHtml(){var at=+ls('ed-sync-at')||0,bk=+ls('ed-bk-at')||0,has=(S.projs||[]).length,warn=has&&!syncOn()&&(!bk||Date.now()-bk>14*864e5);
  return '<div class="card data-card'+(warn?' warn':'')+'" id="dataCard"><div class="ph"><h2>'+ico('layers')+'백업·동기화</h2><span class="mini">마지막 백업 '+agoStr(bk)+'</span></div>'+
   '<div class="sync-row"><span class="dot" style="background:'+(syncOn()?(CLOUD.err?'var(--bad)':'var(--ok)'):'var(--muted)')+'"></span><span class="mini">'+(syncOn()?(CLOUD.busy?'드라이브와 맞추는 중…':CLOUD.err?'동기화 오류: '+esc(CLOUD.err):'구글 드라이브로 폰·PC 동기화 중 · 마지막 '+agoStr(at)+(CLOUD.warn?'<br><span style="color:var(--warn)">'+esc(CLOUD.warn)+'</span>':'')):gcid()?'구글 드라이브에 연결하면 폰과 PC가 같은 사업·서류·사진을 봐요.':'폰과 PC를 맞추려면 구글 드라이브 설정(OAuth 클라이언트 ID)이 한 번 필요해요.')+'</span></div>'+
   (warn?'<div class="mini" style="color:var(--warn);margin-top:4px">사업 자료가 이 기기에만 있어요. 브라우저 데이터를 지우거나 폰을 바꾸면 사라지니 백업 파일을 만들어 두세요.</div>':'')+
   '<div class="con-act"><button type="button" id="dcSync">'+(syncOn()?'지금 맞추기':gcid()?'드라이브 연결':'드라이브 설정')+'</button><button type="button" id="dcPol">동기화 설정</button><button type="button" id="dcBk">백업 파일 만들기</button><label class="btn">백업에서 되살리기<input type="file" id="dcRs" accept=".volt,application/octet-stream" hidden></label></div></div>'}
function syncCardBind(box){var a=box.querySelector('#dcSync'),b=box.querySelector('#dcBk'),c=box.querySelector('#dcRs');
  if(a)a.addEventListener('click',function(){if(syncOn())busyBtn(a,cloudPull(true));else if(gcid())gConnect();else gSettings()});
  if(b)b.addEventListener('click',backupSheet);var dp=box.querySelector('#dcPol');if(dp)dp.addEventListener('click',syncPolSheet);if(c)c.addEventListener('change',function(e){var f=e.target.files[0];if(f)restoreSheet(f);e.target.value=''})}
function syncCardRefresh(){var c=$('dataCard');if(!c)return;var d=document.createElement('div');d.innerHTML=syncCardHtml();c.replaceWith(d.firstChild);syncCardBind($('dataCard').parentNode)}
/* ===================== v4.7 가벼운 사본: 큰 도면 PDF에서 필요한 쪽만 골라 새 PDF로(선·글자 그대로 — 자동 분석 그대로 됨). pdf-lib copyPages ===================== */
async function liteSheet(){if(!S.pdf||!S.file){toast('먼저 도면 PDF를 열어 주세요.');return}
  var n=S.pdf.numPages,rows=[];for(var i=1;i<=n;i++){var r=(S.idx||[]).filter(function(x){return x.page===i})[0]||{page:i};var st=r.title?sheetType(r.title):null;rows.push({page:i,no:r.no,title:r.title||'',t:st&&st.k!=='etc'?st.nm:(r.no?'기타 도면':'번호 없는 쪽')})}
  var types=[];rows.forEach(function(r){if(types.indexOf(r.t)<0)types.push(r.t)});var on={};rows.forEach(function(r){on[r.page]=true});
  closeSheet();var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);S.m3dClose=closeSheet;
  function draw(){var k=Object.keys(on).filter(function(x){return on[x]}).length;
    ov.innerHTML='<div class="es-box lite-box"><div class="es-head"><span class="es-ic">'+ico('sheet')+'</span><div><b>쪽 골라 가벼운 사본 만들기</b><div class="mini">'+esc(S.file.name)+' · '+n+'쪽 · '+(S.file.size/1048576).toFixed(1)+'MB</div></div><button type="button" id="esX">✕</button></div>'+
     '<div class="mini">고른 쪽만 새 PDF로 만들어요. 선·글자는 원본 그대로라 자동 분석·수량 세기가 그대로 되고, 쪽 수가 줄어든 만큼 빨리 열려요. (원본은 그대로 남아요. 검토 표시는 사본에 따로 남겨요.)</div>'+
     '<div class="lite-q"><button type="button" class="chip" data-la="all">전체</button><button type="button" class="chip" data-la="none">모두 빼기</button><button type="button" class="chip" data-la="elec">도면번호 있는 쪽만</button>'+types.map(function(t){var c=rows.filter(function(r){return r.t===t}),sel=c.every(function(r){return on[r.page]});return '<button type="button" class="chip'+(sel?' on':'')+'" data-lt="'+esc(t)+'">'+esc(t)+' '+c.length+'</button>'}).join('')+'</div>'+
     '<div class="lite-l">'+rows.map(function(r){return '<label class="lite-r'+(on[r.page]?' on':'')+'"><input type="checkbox" data-lp="'+r.page+'"'+(on[r.page]?' checked':'')+'><b>'+r.page+'</b><span>'+esc([r.no?shNo(r.no):'',r.title].filter(Boolean).join(' ')||'(도면명 없음)')+'</span></label>'}).join('')+'</div>'+
     '<div class="g3 mk-act">'+(curProj()?'<button type="button" class="primary" id="ltRev"'+(k?'':' disabled')+'>'+k+'쪽으로 새 차수 만들기</button>':'')+'<button type="button"'+(curProj()?'':' class="primary"')+' id="ltDl"'+(k?'':' disabled')+'>'+k+'쪽 PDF 내려받기</button></div></div>';
    $('esX').addEventListener('click',closeSheet);
    ov.querySelectorAll('[data-lp]').forEach(function(c){c.addEventListener('change',function(){on[c.dataset.lp]=c.checked;var y=ov.querySelector('.lite-l').scrollTop;draw();ov.querySelector('.lite-l').scrollTop=y})});
    ov.querySelectorAll('[data-la]').forEach(function(b){b.addEventListener('click',function(){var a=b.dataset.la;rows.forEach(function(r){on[r.page]=a==='all'||(a==='elec'&&!!r.no)});draw()})});
    ov.querySelectorAll('[data-lt]').forEach(function(b){b.addEventListener('click',function(){var t=b.dataset.lt,c=rows.filter(function(r){return r.t===t}),sel=c.every(function(r){return on[r.page]});c.forEach(function(r){on[r.page]=!sel});draw()})});
    var go=function(mode,btn){busyBtn(btn,(async function(){var pages=rows.filter(function(r){return on[r.page]}).map(function(r){return r.page}),f=await liteMake(pages);
      if(mode==='dl'){dlBlob(f,f.name);toast(pages.length+'쪽 사본('+fmtMB(f.size)+')을 내려받았어요.');closeSheet();return}
      var p=curProj(),cr=S.cur&&p.revs.filter(function(x){return x.id===S.cur.r})[0],r={id:pid(),label:(cr?cr.label:'도면')+' · 사본 '+pages.length+'쪽',date:ymd(),memo:'원본 '+S.file.name+'에서 '+pages.length+'쪽만 골라 만든 가벼운 사본',ts:Date.now(),pdf:await fileRec(f),xlsx:cr?cr.xlsx.slice():[],lite:{from:cr?cr.id:'',pages:pages}};
      p.revs.push(r);await PDB.save(S.projs);closeSheet();toast('‘'+r.label+'’ 차수로 보관하고 열어요 ('+fmtMB(f.size)+').',4000);revOpen(p,r)})().catch(function(e){toast('사본을 만들지 못했어요: '+e.message,5000)}))};
    var a=$('ltRev'),b2=$('ltDl');if(a)a.addEventListener('click',function(){go('rev',a)});if(b2)b2.addEventListener('click',function(){go('dl',b2)})}
  draw()}
async function liteMake(pages){await loadPdfLib();var P=window.PDFLib,src=await P.PDFDocument.load(await S.file.arrayBuffer(),{ignoreEncryption:true}),out=await P.PDFDocument.create();
  var cp=await out.copyPages(src,pages.map(function(x){return x-1}));cp.forEach(function(pg){out.addPage(pg)});
  var bytes=await out.save({useObjectStreams:true}),base=S.file.name.replace(/\.pdf$/i,'');return new File([bytes],base+'_사본'+pages.length+'쪽.pdf',{type:'application/pdf',lastModified:Date.now()})}
