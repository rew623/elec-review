/* ---------- 앱 설치·업데이트 (웹 주소로 열었을 때만) ---------- */
(function(){
  var waitExit=false,exitT=null;
  try{history.scrollRestoration='manual'}catch(e){}
  function guard(){if(!(history.state&&history.state.erGuard))history.pushState({erGuard:1},'')}
  try{history.replaceState({erRoot:1},'');guard()}catch(e){}
  /* 크롬은 화면을 만지기 전에 넣은 칸을 건너뛸 수 있어 첫 터치 때 한 번 더 */
  window.addEventListener('pointerdown',function(){if(!waitExit)guard()},true);
  window.addEventListener('popstate',function(){
    if(history.state&&history.state.erGuard)return;
    if(bkBack()||goBack()||bkPrev()){guard();return}
    waitExit=true;toast('한 번 더 누르면 종료돼요',2000);
    clearTimeout(exitT);exitT=setTimeout(function(){waitExit=false;guard()},2000);
  });
})();
/* 버전은 src/VERSION 한 곳에서(tools/build.js가 채움). 업데이트 흐름:
   ① 새 버전은 뒤에서 받아 두고 기다린다 ② 앱을 다 닫았다 열면 브라우저가 저절로 새 버전으로 ③ 켰는데 기다리는 것이 있으면(새로 고침 등) 아무것도 읽기 전에 먼저 바꾼다(updFirst)
   ④ 홈을 보다 다른 앱으로 갔을 때 하던 일이 없으면 그때 바꿔 둔다 → 돌아오면 새 버전 ⑤ 그 밖에는 위에 막대로 묻는다. 설정 '묻고 바꾸기'(ed-upd='ask')면 ⑤만. 바뀐 뒤 '새로워진 점'(data/news.json) 한 번 */
var APP_VERSION='__VERSION__';
var UPD={want:false,busy:false};
/* 새 버전으로 바꾸기. 옛 서비스워커가 읽던 요청이 남아 있으면 교체가 미뤄지고, 크롬은 교체하는 순간에 온 요청을 잃어버리기도 한다 → 걸린 요청만 끊는다(window.stop).
   여기서 '다시 열기'(location.reload)를 하면 그 이동까지 같이 걸려 화면이 멈춘다 — 하지 말 것 */
function updSwap(w,type,no){if(UPD.busy)return;UPD.busy=UPD.want=true;var end=function(){if(!UPD.busy)return;UPD.busy=UPD.want=false;if(no)no()},m=new MessageChannel();m.port1.onmessage=function(e){if(!e.data)end()};w.postMessage({type:type},[m.port2]);/* 사파리는 바뀌고도 controllerchange를 안 주는 때가 있다 → 새 것이 켜진 것을 보고 새로 연다 */w.addEventListener('statechange',function(){if(w.state==='activated')setTimeout(function(){if(UPD.busy){UPD.busy=false;location.reload()}},900)});
  [600,1600,3200].forEach(function(t){setTimeout(function(){if(UPD.busy)try{window.stop()}catch(e){}},t)});setTimeout(end,5000)}
function updAsk(){try{return localStorage.getItem('ed-upd')==='ask'}catch(e){return false}}
/* 켤 때: index.html이 미리 본 '기다리는 새 버전'이 있으면 화면을 그리기 전에 바꾼다. 못 바꾸면 그대로 켠다 */
function updFirst(go){var w=window.__updW;if(!w||w.state!=='installed'||updAsk()||/[?&]win=2/.test(location.search)||location.hash)return false;
  var d=document.createElement('div');d.id='updSp';d.setAttribute('style','position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:var(--bg);color:var(--muted);font-size:15px');d.textContent='새 버전으로 바꾸는 중…';document.body.appendChild(d);updSwap(w,'SKIP_IF_ALONE',function(){d.remove();go()});return true}
(function(){
  var vb=$('verBtn');if(vb)vb.textContent='v'+APP_VERSION;
  var web=/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator;
  var reg=null;
  function showUpdate(w){var bar=$('updateBar');if(!bar||UPD.busy)return;bar.hidden=false;$('updateBtn').textContent='업데이트';$('updateBtn').onclick=function(){$('updateBtn').textContent='업데이트 중…';updSwap(w,'SKIP_WAITING',function(){$('updateBtn').textContent='업데이트';toast('앱을 완전히 닫았다가 다시 열면 새 버전으로 바뀌어요.',5000)})}}
  /* ④ 홈에서 아무것도 안 하고 있을 때만 */
  var idle=function(){var a=document.activeElement;return document.visibilityState==='hidden'&&!updAsk()&&/^(home|smh)$/.test(S.tab)&&!S.pdf&&!S.cad&&!bkTop()&&!CLOUD.busy&&!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))};
  if(web){
    var had=!!navigator.serviceWorker.controller,gone=false;
    navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){
      reg=r;
      if(r.waiting&&navigator.serviceWorker.controller)showUpdate(r.waiting);
      r.addEventListener('updatefound',function(){var w=r.installing;if(w)w.addEventListener('statechange',function(){if(w.state==='installed'&&navigator.serviceWorker.controller)showUpdate(w)})});
      setInterval(function(){r.update().catch(function(){})},30*60*1000);
      document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')r.update().catch(function(){});else if(r.waiting&&idle())setTimeout(function(){if(r.waiting&&idle())updSwap(r.waiting,'SKIP_IF_ALONE')},1500)});
    }).catch(function(){});
    /* 바뀌면 새로 연다. 처음 설치(전에 없던 서비스워커가 붙음)면 그대로 두고, 다른 창에서 바꾼 것이면 묻는다 */
    navigator.serviceWorker.addEventListener('controllerchange',function(){if(!had){had=true;return}if(gone)return;if(UPD.want){gone=true;UPD.busy=false;/* window.stop이 이 이동을 끊지 않게 */location.reload();return}var b=$('updateBar');if(b){b.hidden=false;$('updateBtn').textContent='다시 열기';$('updateBtn').onclick=function(){location.reload()}}});
  }
  setTimeout(nwSeen,1500);
  if(vb)vb.addEventListener('click',function(){
    if(!web||!reg){toast('지금 버전은 v'+APP_VERSION+'입니다. 웹 주소로 설치한 앱에서 업데이트를 확인할 수 있어요.',4200);return}
    vb.textContent='확인 중…';
    reg.update().then(function(){
      setTimeout(function(){vb.textContent='v'+APP_VERSION;
        if(reg.waiting){showUpdate(reg.waiting);toast('새 버전이 있습니다. 위의 ‘업데이트’를 누르세요.')}
        else if(reg.installing){toast('새 버전을 받는 중입니다. 잠시 뒤 업데이트 버튼이 나타납니다.')}
        else toast('최신 버전입니다 (v'+APP_VERSION+').')},1200);
    }).catch(function(){vb.textContent='v'+APP_VERSION;toast('업데이트를 확인하지 못했습니다. 인터넷 연결을 확인하세요.')});
  });
  var deferred=null,ib=$('installBtn');
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;if(ib)ib.hidden=false});
  var standalone=window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(ib&&web&&!standalone)ib.hidden=false;
  try{matchMedia('(display-mode: standalone)').addEventListener('change',function(e){if(e.matches&&ib)ib.hidden=true})}catch(e){}/* 설치하면 열려 있던 탭이 그대로 앱 창이 됨 */
  if(ib)ib.addEventListener('click',function(){
    if(deferred){deferred.prompt();deferred.userChoice.finally(function(){deferred=null});return}
    var sam=/SamsungBrowser/i.test(navigator.userAgent);
    showInstallHelp(sam);
  });
  function showInstallHelp(sam){
    var d=document.createElement('div');d.className='ihelp';
    d.innerHTML='<div class="ibox"><h2>'+(IOS?'홈 화면에 놓기':'앱으로 설치하기')+'</h2>'+(IOS?
      '<p>아이패드·아이폰은 <b>사파리</b>로 여세요. 카톡 안에서 열면 구글 로그인이 막혀요.</p><ol><li>사파리 주소창 옆 <b>공유</b>(네모에 위쪽 화살표) 누르기</li><li><b>홈 화면에 추가</b></li><li>‘웹 앱으로 열기’를 <b>켜고</b>(초록색) 추가</li><li>새 아이콘으로 열어 <b>드라이브 연결</b></li></ol><p class="mini">켜야 주소창 없이 앱처럼 열려요. 끄면 사파리로 열려요. 앱은 사파리와 저장 공간이 따로라 드라이브를 한 번 더 연결해야 해요. 로그인 창이 멈추면 아이콘을 지우고 ‘웹 앱으로 열기’를 끈 채 다시 추가하세요. 공감 도우미(크롬 확장)와 내 컴퓨터 폴더는 PC에서만 돼요.</p>':sam?
      '<p><b>삼성 인터넷</b>에서는 아래 순서로 설치하세요.</p><ol><li>아래쪽 메뉴(≡) 누르기</li><li><b>현재 페이지 추가</b> → <b>홈 화면</b></li><li>홈 화면의 공감 아이콘으로 열기</li></ol><p class="mini">“앱을 열 수 없음”이 뜨면 <b>크롬</b>으로 이 주소를 열어 설치하는 게 가장 확실합니다.</p>':
      '<p><b>크롬</b>에서는 아래 순서로 설치하세요.</p><ol><li>오른쪽 위 메뉴(⋮) 누르기</li><li><b>앱 설치</b>(또는 홈 화면에 추가 → 설치)</li><li>홈 화면의 공감 아이콘으로 열기</li></ol><p class="mini">PC 크롬은 주소창 오른쪽의 설치 아이콘(⊕)을 눌러도 됩니다.</p>')+
      '<p class="mini">주소: '+location.href.split('#')[0]+'</p><button type="button" class="primary" id="ihClose">확인</button></div>';
    document.body.appendChild(d);d.querySelector('#ihClose').onclick=function(){d.remove()};d.onclick=function(e){if(e.target===d)d.remove()};
  }
  window.addEventListener('appinstalled',function(){if(ib)ib.hidden=true;deferred=null;toast('앱으로 설치했습니다. 홈 화면에서 여세요.')});
})();

loadSet();loadGroups();
/* ---------- 새로워진 점: data/news.json [{v,d,t:[…]}] — 버전이 바뀐 뒤 한 번 알리고, 더보기에서 언제나 ---------- */
function nwSeen(){var L=localStorage.getItem('ed-ver');if(L===APP_VERSION)return;/* 되돌리기 띠를 덮지 않는다 */if($('snA')&&!$('toast').hidden){setTimeout(nwSeen,3000);return}try{localStorage.setItem('ed-ver',APP_VERSION)}catch(e){}if(!L&&!(S.projs||[]).length)return;snack('공감이 v'+APP_VERSION+'로 바뀌었어요','새로워진 점',function(){nwSheet(L)})}
async function nwSheet(from){closeSheet();var N=[];try{N=await (await fetch('data/news.json')).json()}catch(e){}
  var num=function(v){return String(v||'0').split('.').reduce(function(a,x){return a*1000+(+x||0)},0)},f=from?num(from):0,ov=document.createElement('div');ov.className='esheet';
  ov.innerHTML='<div class="es-box nw-box" role="dialog" aria-label="새로워진 점"><div class="es-head"><div><b>새로워진 점</b><div class="mini">지금 v'+APP_VERSION+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+(N.length?N.map(function(x,i){var nw=f&&num(x.v)>f;return '<details class="nw-v"'+(i===0||nw?' open':'')+'><summary><b>v'+esc(x.v)+'</b> <span class="mini">'+esc(x.d||'')+'</span></summary><ul>'+(x.t||[]).map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul></details>'}).join(''):'<p class="mini">인터넷이 되는 곳에서 다시 열어 주세요.</p>')+'</div>';
  document.body.appendChild(ov);S.m3dClose=closeSheet;ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});$('esX').addEventListener('click',closeSheet)}
