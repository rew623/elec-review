/* ===================== 앱 켜기 — 모든 조각이 준비된 뒤 한 번만 그린다 =====================
   새 기능을 만들 때 '맨 바깥에서 바로 그리기'를 넣지 말고 여기 차례에 더한다(앞 조각에서 그리면 뒤 조각이 고쳐 쓴 화면이 두 번 그려지고, 아직 없는 함수를 부르게 된다) */
renderGroups();resize();draw();renderAll();
projLoad().then(function(){if(S.tab==='home'||SM.on)renderHome()});
function checkLib(n){
  if(lib()){setStatus('준비됐습니다. ‘PDF 열기’를 눌러 도면 파일을 선택하세요.');return}
  if(n>0){setTimeout(function(){checkLib(n-1)},800);return}
  setStatus('PDF 라이브러리를 불러오지 못했습니다. 인터넷 연결을 확인하고 페이지를 새로 열어 주세요.',true);
}
checkLib(10);
