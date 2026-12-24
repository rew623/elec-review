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
/* 버전은 src/VERSION 한 곳에서(tools/build.js가 채움). 업데이트 흐름: 새 버전을 뒤에서 받아 둠 → 쓰는 중이면 위에 막대, 앱을 새로 켰고 창이 하나뿐이면 저절로 바뀜(ed-upd='ask'면 묻기만) → 바뀐 뒤 '새로워진 점'(data/news.json) 한 번 */
var APP_VERSION='__VERSION__';
(function(){
  var vb=$('verBtn');if(vb)vb.textContent='v'+APP_VERSION;
  var web=/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator;
  var reg=null;
  var t0=Date.now(),used=false;['pointerdown','keydown'].forEach(function(k){window.addEventListener(k,function(){used=true},{capture:true,once:true})});
  function showUpdate(w){var bar=$('updateBar');if(!bar)return;var ask=function(){bar.hidden=false;$('updateBtn').onclick=function(){w.postMessage({type:'SKIP_WAITING'});$('updateBtn').textContent='업데이트 중…';nudge()}};
    if(used||Date.now()-t0>4000||localStorage.getItem('ed-upd')==='ask'||/[?&]win=2/.test(location.search)||location.hash){ask();return}/* 막 켰고 아직 아무것도 안 눌렀으면 저절로 */
    var m=new MessageChannel(),done=false;m.port1.onmessage=function(e){done=true;if(e.data)nudge(ask);else ask()};w.postMessage({type:'SKIP_IF_ALONE'},[m.port2]);setTimeout(function(){if(!done)ask()},2500);}
  /* 옛 서비스워커가 붙잡고 있는 요청(다 안 읽은 응답 등)이 있으면 교체가 미뤄짐 → 2.5초 안에 안 바뀌면 화면을 한 번 새로 열어 놓아 줌(되풀이하지 않게 1분에 한 번) */
  function nudge(no){setTimeout(function(){var t=+sessionStorage.getItem('ed-updr')||0;if(Date.now()-t<60000){if(no)no();return}try{sessionStorage.setItem('ed-updr',String(Date.now()))}catch(e){}location.reload()},2500)}
  if(web){
    navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){
      reg=r;
      if(r.waiting&&navigator.serviceWorker.controller)showUpdate(r.waiting);
      r.addEventListener('updatefound',function(){var w=r.installing;if(w)w.addEventListener('statechange',function(){if(w.state==='installed'&&navigator.serviceWorker.controller)showUpdate(w)})});
      setInterval(function(){r.update().catch(function(){})},30*60*1000);
      document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')r.update().catch(function(){})});
    }).catch(function(){});
    var reloading=false;
    navigator.serviceWorker.addEventListener('controllerchange',function(){if(reloading)return;reloading=true;location.reload()});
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
    d.innerHTML='<div class="ibox"><h2>앱으로 설치하기</h2>'+(sam?
      '<p><b>삼성 인터넷</b>에서는 아래 순서로 설치하세요.</p><ol><li>아래쪽 메뉴(≡) 누르기</li><li><b>현재 페이지 추가</b> → <b>홈 화면</b></li><li>홈 화면의 공감 아이콘으로 열기</li></ol><p class="mini">“앱을 열 수 없음”이 뜨면 <b>크롬</b>으로 이 주소를 열어 설치하는 게 가장 확실합니다.</p>':
      '<p><b>크롬</b>에서는 아래 순서로 설치하세요.</p><ol><li>오른쪽 위 메뉴(⋮) 누르기</li><li><b>앱 설치</b>(또는 홈 화면에 추가 → 설치)</li><li>홈 화면의 공감 아이콘으로 열기</li></ol><p class="mini">PC 크롬은 주소창 오른쪽의 설치 아이콘(⊕)을 눌러도 됩니다.</p>')+
      '<p class="mini">주소: '+location.href.split('#')[0]+'</p><button type="button" class="primary" id="ihClose">확인</button></div>';
    document.body.appendChild(d);d.querySelector('#ihClose').onclick=function(){d.remove()};d.onclick=function(e){if(e.target===d)d.remove()};
  }
  window.addEventListener('appinstalled',function(){if(ib)ib.hidden=true;deferred=null;toast('앱으로 설치했습니다. 홈 화면에서 여세요.')});
})();

loadSet();loadGroups();
/* ---------- 새로워진 점: data/news.json [{v,d,t:[…]}] — 버전이 바뀐 뒤 한 번 알리고, 더보기에서 언제나 ---------- */
function nwSeen(){var L=localStorage.getItem('ed-ver');if(L===APP_VERSION)return;try{localStorage.setItem('ed-ver',APP_VERSION)}catch(e){}if(!L&&!(S.projs||[]).length)return;snack('공감이 v'+APP_VERSION+'로 바뀌었어요','새로워진 점',function(){nwSheet(L)})}
async function nwSheet(from){closeSheet();var N=[];try{N=await (await fetch('data/news.json')).json()}catch(e){}
  var num=function(v){return String(v||'0').split('.').reduce(function(a,x){return a*1000+(+x||0)},0)},f=from?num(from):0,ov=document.createElement('div');ov.className='esheet';
  ov.innerHTML='<div class="es-box nw-box" role="dialog" aria-label="새로워진 점"><div class="es-head"><div><b>새로워진 점</b><div class="mini">지금 v'+APP_VERSION+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+(N.length?N.map(function(x,i){var nw=f&&num(x.v)>f;return '<details class="nw-v"'+(i===0||nw?' open':'')+'><summary><b>v'+esc(x.v)+'</b> <span class="mini">'+esc(x.d||'')+'</span></summary><ul>'+(x.t||[]).map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul></details>'}).join(''):'<p class="mini">인터넷이 되는 곳에서 다시 열어 주세요.</p>')+'</div>';
  document.body.appendChild(ov);S.m3dClose=closeSheet;ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});$('esX').addEventListener('click',closeSheet)}
