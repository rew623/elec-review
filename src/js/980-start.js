/* ===================== 앱 켜기 — 모든 조각이 준비된 뒤 한 번만 그린다 =====================
   새 기능을 만들 때 '맨 바깥에서 바로 그리기'를 넣지 말고 여기 차례에 더한다(앞 조각에서 그리면 뒤 조각이 고쳐 쓴 화면이 두 번 그려지고, 아직 없는 함수를 부르게 된다) */
function appStart(){renderGroups();resize();draw();renderAll();projLoad().then(function(){if(S.tab==='home'||SM.on)renderHome();xkHash()});xkListen()}
if(!updFirst(appStart))appStart();   /* 받아 둔 새 버전이 있으면 먼저 바꾼다 */
function checkLib(n){
  if(lib()){if(!S.file)setStatus('');return}
  if(n>0){setTimeout(function(){checkLib(n-1)},800);return}
  setStatus('PDF 라이브러리를 불러오지 못했습니다. 인터넷 연결을 확인하고 페이지를 새로 열어 주세요.',true);
}
checkLib(10);
/* 검토 화면의 허용전류표 카드 → 전체 표(548) */document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-amgo]');if(b){e.preventDefault();amOpen()}});
/* 인터넷이 될 때 미리 받아 두기(250) */setTimeout(datPre,25000);ofKeys().then(ofDraw).catch(function(){});ofSoon(4000);
/* 고칠 점 단추(700) */fxDot();
