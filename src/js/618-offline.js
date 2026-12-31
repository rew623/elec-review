/* ===================== v12.70 현장 도면 미리 받아 두기(of*) =====================
   넣은 기기에는 원본이 있고 다른 기기는 열 때 드라이브에서 받는다 → 인터넷 없는 아이패드에서는 한 번도 안 연 도면이 안 열린다.
   갈 만한 현장(출장에 담은 곳 + 공사 중·착공 앞둔 곳, 연습용 빼고)의 도면·변경 도면·내역서를 드라이브에 연결된 동안 저절로 받아 둔다.
   무엇을 받나 ofFiles: 이 기기가 실제로 여는 것만(빠른 도면 → 폰용 PDF → 원본). 모바일 데이터·남은 공간이 적을 때·아주 큰 파일은 저절로 받지 않고 단추로.
   이 기기에 있나는 OF.K(파일 이름표 모음)로 바로 안다. 지우지는 않는다. 켜고 끄기는 동기화 설정 pre(이 기기만) */
var OF={K:null,P:{},on:null,err:{},t:0,why:''},OF_BIG=(MOB?60:150)*1048576;
var _putOf=PDB.put,_delOf=PDB.del,_getOf=PDB.get;
PDB.put=function(id){return _putOf.apply(this,arguments).then(function(v){if(OF.K)OF.K[id]=1;return v})};
PDB.del=function(id){return _delOf.apply(this,arguments).then(function(v){if(OF.K)delete OF.K[id];return v})};
/* 뒤에서 받고 있는 파일을 누르면 두 번 받지 않고 기다린다 */
PDB.get=async function(id){if(OF.P[id])await OF.P[id].catch(function(){});return _getOf.apply(this,arguments)};
async function ofKeys(){if(!OF.K){var L=await PDB.tx('blob','readonly',function(o){return o.getAllKeys()})||[],K={};L.forEach(function(k){K[k]=1});OF.K=K}return OF.K}
function ofFiles(p){var F=[],seen={},put=function(f){if(f&&f.fid&&!seen[f.fid]){seen[f.fid]=1;F.push(f)}},t=suTop(p),d=t&&t.r?t:qkRevs(p)[0];if(d){var r=d.r;if(fxUse(r))put(r.fx);else if(vwPhone()&&vwOk(r))put(r.vw);else rvDraws(r).forEach(put)}
  var D=qkDocs(p);D.filter(function(x,i){return stepOfDoc(x)==='s_change'||!d&&!i}).forEach(put);put(qkNae(p)[0]);return F}
/* 한 현장(여러 공종): all 모두, miss 받을 것, no 다른 기기에서 아직 안 올린 것 */
function ofState(L){var o={all:[],miss:[],no:[],sz:0};L.forEach(function(p){ofFiles(p).forEach(function(f){if(o.all.indexOf(f)>=0)return;o.all.push(f);if((OF.K||{})[f.fid])return;if(gidOfFid(f.fid)){o.miss.push(f);o.sz+=f.size||0}else o.no.push(f)})});return o}
/* 저절로 받을 현장: 출장에 담은 곳 먼저 */
function ofSites(){var T=tripLS()||{},t={};(T.pids||[]).forEach(function(i){var p=projById(i);if(p)t[p.biz||p.id]=1});return smBiz().map(function(b){var k=b.p.biz||b.p.id;return {b:b,k:k,trip:!!t[k],on:!!t[k]||wjActive(b.k)}}).sort(function(a,b){return b.trip-a.trip||b.on-a.on})}
function ofLineHtml(L){var o=ofState(L),n=o.miss.length;if(!OF.K||!o.all.length)return '';
  if(OF.on&&o.miss.some(function(f){return OF.on.L.indexOf(f.fid)>=0}))return '<span><i class="spin"></i> 이 기기로 받는 중 · '+n+'개 남음</span>';
  if(n)return '<span>'+n+'개가 이 기기에 아직 없어요'+(o.sz>=52429?' · '+mbTxt(o.sz):'')+(OF.err[o.miss[0].fid]?' · 받지 못했어요':'')+'</span>'+(navigator.onLine?'<button type="button" data-ofg="1">'+(syncOn()?'받아 두기':'연결하고 받기')+'</button>':'');
  if(o.no.length)return '<span>'+o.no.length+'개는 넣은 기기에서 아직 드라이브에 안 올렸어요</span>';
  return '<span class="ok">✓ 이 기기에 받아 둠 · 인터넷 없이 열려요</span>'}
/* 도면·내역서 단추 밑 한 줄. 받는 동안 이 줄만 바뀐다 */
function ofLine(L){return '<div class="of-l" data-of="'+esc(L.map(function(p){return p.id}).join())+'">'+ofLineHtml(L)+'</div>'}
function ofDraw(){document.querySelectorAll('[data-of]').forEach(function(e){var h=ofLineHtml(e.dataset.of.split(',').map(projById).filter(Boolean));if(e._h!==h){e._h=h;e.innerHTML=h}});var s=$('ofSum');if(s)s.innerHTML=ofSum()}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ofg]');if(!b)return;var h=b.closest('[data-of]');e.stopPropagation();ofGet(h.dataset.of.split(',').map(projById).filter(Boolean))});
/* 사람이 누른 받기 */
async function ofGet(L){if(!syncOn()){OF.want=L.map(function(p){return p.id});if(gcid())gConnect();else stSheet('gd');return}await ofKeys();var o=ofState(L);if(!o.miss.length)return;if(netCell()&&o.sz>3145728&&!confirm('모바일 데이터로 '+mbTxt(o.sz)+'를 받아요. 받을까요?'))return;await ofRun(o.miss,true)}
async function ofRun(F,man){if(OF.on){if(man){F.forEach(function(f){if(OF.on.L.indexOf(f.fid)<0){OF.on.F.unshift(f);OF.on.L.push(f.fid)}});ofDraw();return OF.on.p}return}
  var J=OF.on={F:F.slice(),L:F.map(function(f){return f.fid})};OF.why='';return J.p=(async function(){try{while(J.F.length){var f=J.F.shift();if(!syncOn()||!navigator.onLine){OF.why=navigator.onLine?'드라이브 연결이 쉬고 있어요':'인터넷이 끊겼어요';break}if(OF.K[f.fid])continue;var gid=gidOfFid(f.fid);if(!gid)continue;
      var q=await navigator.storage.estimate().catch(function(){return {}});if(q.quota&&q.quota-q.usage<(f.size||0)*2+2e8){OF.why='이 기기에 남은 공간이 적어 멈췄어요';break}
      /* 물어보기(430)는 위에서 끝냈으니 바로 받는다 */OF.P[f.fid]=(async function(){var b=await _gDown92(gid);if(!b||!b.size)throw new Error('빈 파일');await PDB.put(f.fid,b)})();
      try{await OF.P[f.fid];delete OF.err[f.fid]}catch(e){OF.err[f.fid]=Date.now();console.warn('미리 받기',e);if(/드라이브 401/.test(e.message)){OF.why='드라이브 연결이 쉬고 있어요';break}if(/quota/i.test(e.name+e.message)){OF.why='이 기기에 남은 공간이 적어 멈췄어요';break}}finally{delete OF.P[f.fid]}ofDraw()}}finally{OF.on=null;ofDraw()}
    if(man){var bad=F.filter(function(f){return !OF.K[f.fid]}).length;toast(bad?bad+'개는 받지 못했어요'+(OF.why?' — '+OF.why:''):'이 기기에 받아 뒀어요. 인터넷 없이도 열려요.',4000)}})()}
/* 저절로: 맞추기가 끝난 뒤·출장을 시작할 때 */
function ofSoon(ms){clearTimeout(OF.t);OF.t=setTimeout(ofAuto,ms||3000)}
async function ofAuto(){try{await ofKeys();ofDraw();if(!syncOn()||!navigator.onLine||OF.on)return;var W=OF.want;if(W){OF.want=null;return await ofGet(W.map(projById).filter(Boolean))}if(!syncPol().pre||netCell())return;var F=[];ofSites().forEach(function(s){if(s.on)ofState(s.b.sib).miss.forEach(function(f){if((f.size||0)<=OF_BIG&&!(Date.now()-OF.err[f.fid]<6e5)&&F.indexOf(f)<0)F.push(f)})});if(F.length)await ofRun(F)}catch(e){console.warn('미리 받기',e)}}
var _syncOf=cloudSync0;cloudSync0=async function(){var v=await _syncOf.apply(this,arguments);ofSoon();return v};
var _tripOf=tripSave;tripSave=function(){_tripOf.apply(this,arguments);ofSoon(1500)};
window.addEventListener('online',function(){ofSoon(5000)});window.addEventListener('offline',function(){setTimeout(ofDraw,300)});
/* 모아 보기 */
function ofSum(){var A=[];ofSites().forEach(function(s){if(s.on)A=A.concat(s.b.sib)});var o=ofState(A);return OF.on?'<i class="spin"></i> 받는 중 · '+(OF.on.F.length+1)+'개 남음':(OF.why?esc(OF.why)+' · ':'')+(!A.length?'공사 중이거나 출장에 담은 현장이 없어요':o.miss.length?'갈 현장 도면 '+o.miss.length+'개를 아직 안 받았어요':o.all.length-o.no.length?'갈 현장 도면·내역서를 모두 받아 뒀어요':'받을 도면이 없어요')}
async function ofSheet(){await ofKeys();var S0=ofSites().filter(function(s){return ofState(s.b.sib).all.length}),row=function(s){return '<div class="of-r"><b>'+esc(s.b.nm)+(s.trip?' <em>출장</em>':'')+'</b>'+ofLine(s.b.sib)+'</div>'},A=S0.filter(function(s){return s.on}),B=S0.filter(function(s){return !s.on}),P=syncPol();
  var ov=budSheet('<div class="es-head"><span class="es-ic">'+ico('download')+'</span><div><b>현장 도면 받아 두기</b><div class="mini" id="ofSum">'+ofSum()+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><label class="of-a"><input type="checkbox" id="ofPre"'+(P.pre?' checked':'')+'><span><b>갈 현장은 저절로 받기</b><small>출장에 담은 곳과 공사 중인 곳. 모바일 데이터이거나 '+mbTxt(OF_BIG)+'가 넘는 파일은 저절로 받지 않아요.</small></span></label>'+
    (A.length?A.map(row).join('')+'<div class="g3 mk-act"><button type="button" class="primary" id="ofAll">갈 현장 모두 받기</button></div>':'')+(B.length?'<details class="of-d"'+(A.length?'':' open')+'><summary>다른 현장 '+B.length+'곳</summary>'+B.map(row).join('')+'</details>':'')+(S0.length?'':'<div class="v7-note">도면이나 내역서를 넣은 현장이 아직 없어요.</div>'));
  ov.querySelector('#ofPre').addEventListener('change',function(){var o=syncPol();o.pre=this.checked?1:0;o.v=2;ls('ed-syncpol',JSON.stringify(o));if(o.pre)ofSoon(200)});var a=ov.querySelector('#ofAll');if(a)a.addEventListener('click',function(){var L=[];A.forEach(function(s){L=L.concat(s.b.sib)});if(syncOn()&&!ofState(L).miss.length){toast('모두 받아 뒀어요.');return}ofGet(L)})}
