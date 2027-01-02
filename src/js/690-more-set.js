/* ===================== 더보기(일하는 도구) · 설정(한 곳) =====================
   더보기 MORE = [묶음, [[이름, 설명, 아이콘(V9I), 색, 하는 일, 조건?]…]] — 도구를 더할 때 여기 한 줄.
   설정 SET_G = [{k,t,ic,c,sum:지금 상태 한 줄, rows:fn→[줄…]}] — 설정을 더할 때 그 묶음에 한 줄:
     {t:이름, d:설명, q:찾기 낱말}에  v:값 글자+go:누르면 / sw:()=>켜짐+set:바꾸기 / op:[[값,이름]…]+get+set / html+bind 중 하나, hide:()=>숨김
   폰은 묶음을 눌러 펼치고, PC(900px↑)는 왼쪽 묶음·오른쪽 내용. 찾기는 모든 묶음에서.
   기기별 설정은 ed-ui(이 기기만). 테마 = 바탕(tm) × 포인트 색(ac), 색은 src/css/130-theme.css */
var MORE=[
 ['업무',[['하자 관리','담보기간 · 연 2회 검사 · 만료 검사','flag','#db2777',function(){dfSheet()}],['업무 정리','주간·월간 한 일과 할 일을 보고 글로','list','#0891b2',function(){wkSheet()}],['사업대장','계약·업체·금액·기간 한 표, 엑셀','reg','#3182f6',function(){setTab('reg')}],
  ['나라장터','공고·개찰을 찾아 사업에 연결','gavel','#0369a1',function(){GB.v='bid';GB.for=null;setTab('bid')}],['업체 명부','원주 전기·통신·소방 업체와 낙찰 공사','corp','#0f766e',function(){GB.v='crp';GB.for=null;setTab('bid')}],['업체 메일','착공·기성·준공 서류 안내','mail','#0ea5e9',function(){mrPj('어느 공사 업체에 보낼까요?',function(p){mailForm(p,'start')})}],
  ['사업 목록 넣기','엑셀 사업 목록으로 한꺼번에 만들기','biz','#7c3aed',function(){biPick()}],['지운 것 되살리기','30일 안에 지운 사진·서류·기록·사업','trash','#64748b',function(){trSheet()}]]],
 ['도면 · 서식',[['단축키','키보드·오른쪽 단추로 빠르게 (PC) — F1','keys','#475569',function(){kyHelp()}],['현장 도면 받아 두기','인터넷 없는 현장에서도 열리게 이 기기에','inbox','#2563eb',function(){ofSheet()}],['한 장 표','CD 16C에 HFIX 몇 가닥, 굵기마다 몇 A — 쫙 펴서 보고 인쇄','sheet','#16a34a',function(){o1Open()}],['허용전류표','전선·케이블 굵기마다 몇 A까지, 전류로 굵기 찾기','bolt','#f59f00',function(){amOpen()}],['트레이·전선관 3D','케이블을 깔아 보고 폭·굵기가 기준에 맞는지','cube','#0ea5e9',function(){t3Open()}],['천장·옥외 한 장에','전기·통신·소방 도면을 겹쳐 천장 기구, 옥외 간선·맨홀 보기','layers','#2563eb',function(){mrPj('어느 사업 도면을 겹칠까요?',cgOpen)}],['건축 도면 정보','사업(학교)마다 — 방 천장고·마감을 내 도면에 적고 매입등·트레이 틈 점검','home','#0d9488',function(){ahWho()}],['한 번에 인쇄','DWG·DXF·PDF 여러 개를 미리 보고 인쇄·PDF','pdf','#e11d48',function(){plSheet([])}],['파일 바꾸기','PDF·그림·엑셀·캐드(DXF)로, 글자 뽑기, 합치기, 가리기','swap','#0891b2',function(){fcSheet()}],['도면 합치기','나뉘어 온 DWG·PDF를 한 벌로 열거나 파일 하나로 저장','layers','#3182f6',function(){cxsPick()}],['용량 줄이기','사진·PDF를 작게 — 선·글자는 그대로','shrink','#2563eb',function(){szSheet()}],['도면만 열기','사업에 넣지 않고 PDF·DWG 보기','open','#0d9488',function(){var f=$('pdfFile');if(f)f.click()}],['서식함','기성·준공검사 조서, 준공계, 감독일지…','form','#8b5cf6',function(){mrPj('어느 공사의 서식인가요?',mrForms)}],['문장 틀','출장복명서 초안에 쓰는 말투','pen','#f59e0b',function(){phrEdit()}]]],
 ['자료',[['단가 찾기','자재 단가·노임 — 교육청 일위대가 엑셀을 넣어 두고 찾기','reg','#0d9488',function(){udSheet()}],['소방시설 대상','건물 규모로 있어야 할 소방시설','fire','#e03131',function(){fsSheet()}],['그림 카드','접지·차단기·감지기… 그림 한 장으로','cards','#f97316',function(){setTab('card')}],['시공요소','기구·배관·케이블별 내역·품셈·감독 포인트','bolt','#ea580c',function(){setTab('elem')}],['법규','KEC · 통신·소방 기준 · 공사업법 원문','law','#475569',function(){S.kSel=null;setTab('kec')}],['검토 노트','도면 종류별로 볼 것과 근거','book','#14b8a6',function(){setTab('gd')}],['업무 흐름','설계 → 공사 → 준공 절차와 근거','flow','#6366f1',function(){setTab('flow')}]]]];
/* 사업이 있어야 하는 도구: 지금 사업이 있으면 그것, 없으면 고르기 */
function mrPj(t,f){var p=curProj();if(p&&(S.projs||[]).indexOf(p)>=0&&S.tab!=='more'){f(p);return}if(!(S.projs||[]).length){toast('먼저 사업을 하나 만들어 주세요.');return}pjPick({t:t,cur:p&&p.id},f)}
function mrForms(p){budSheet('<div class="es-head"><div><b>서식함</b><div class="mini">'+esc(p.name)+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div id="mrF">'+formsCardHtml()+'</div>');formsBind($('mrF'),p)}
/* 자주 쓰는 것: 두 번 넘게 쓴 도구를 위로(한 달 지나면 반으로 쳐서 요즘 쓰는 것이 앞에) */
function mrTop(){var M={},L=[];try{M=JSON.parse(ls('ed-mru')||'{}')}catch(e){}MORE.forEach(function(G,i){G[1].forEach(function(x,j){var m=M[x[0]];if(m&&m[0]>1)L.push([m[0]*Math.pow(.5,(Date.now()-m[1])/2592e6),i,j])})});return L.sort(function(a,b){return b[0]-a[0]}).slice(0,4)}
function mrUse(n){var M={};try{M=JSON.parse(ls('ed-mru')||'{}')}catch(e){}var m=M[n]||[0,0];M[n]=[m[0]*Math.pow(.5,m[1]?(Date.now()-m[1])/2592e6:0)+1,Date.now()];ls('ed-mru',JSON.stringify(M))}
var renderMore=function(){var box=$('v-more');if(!box)return;var T=mrTop(),tile=function(i,j){var x=MORE[i][1][j];return '<button type="button" class="mr-b" data-mr="'+i+','+j+'"><i class="v9-ic" style="--c:'+x[3]+'">'+v9ico(x[2])+'</i><span><b>'+x[0]+'</b><small>'+x[1]+'</small></span></button>'};var L=stList(),n=L.filter(function(x){return !x.ok&&!x.o}).length;
  box.innerHTML='<div class="mr-h"><div class="v7-big">더보기</div><button type="button" class="v7-btn mr-set" id="mrSet">'+v9ico('gear')+'<span>설정</span></button></div>'+(n?'<button type="button" class="mr-first" id="mrFirst"><b>처음 설정이 '+n+'개 남았어요</b><span>'+esc(L.filter(function(x){return !x.ok&&!x.o}).map(function(x){return x.t}).join(' · '))+'</span></button>':'')+
    (T.length>1?'<div class="v7-sec">자주 쓰는 것</div><div class="mr-g">'+T.map(function(t){return tile(t[1],t[2])}).join('')+'</div>':'')+MORE.map(function(G,i){return '<div class="v7-sec">'+G[0]+'</div><div class="mr-g">'+G[1].map(function(x,j){return tile(i,j)}).join('')+'</div>'}).join('')+
    '<div class="mr-ft"><button type="button" class="linkbtn" id="mrNew">새로워진 점</button><span>v'+APP_VERSION+'</span></div>';
  $('mrSet').onclick=function(){setTab('set')};if($('mrFirst'))$('mrFirst').onclick=function(){stSheet()};$('mrNew').onclick=function(){nwSheet()};
  box.querySelectorAll('[data-mr]').forEach(function(b){b.addEventListener('click',function(){var a=b.dataset.mr.split(','),x=MORE[a[0]][1][a[1]];mrUse(x[0]);x[4]()})})};

/* ---------- 테마 ---------- */
var TM=[['auto','자동','폰·PC 설정을 따라 밤에 어둡게'],['light','기본','밝고 깔끔한 회색 바탕'],['paper','종이','누르스름한 바탕 — 오래 봐도 눈이 편해요'],['sun','햇빛','현장용 — 진한 글씨와 굵은 테두리'],['dark','어둡게','어두운 회색 바탕'],['black','검정','밤·배터리 아끼기(완전 검정)']],
  AC=[['blue','파랑','#3182f6'],['teal','청록','#0d9488'],['green','초록','#16a34a'],['violet','보라','#7c5cf6'],['orange','주황','#e8650d'],['ink','먹색','#475569']];
function tmOf(){var o=uiCfg();return {tm:o.tm||'auto',ac:o.ac||'blue'}}
/* html에 붙이는 표시: data-theme(light|dark — 옛 어두운 규칙이 그대로 씀) + data-tone(paper|sun|black) + data-ac. 첫 화면이 번쩍이지 않게 index.html 머리에서도 같은 일을 한다 */
function tmApply(){var o=tmOf(),H=document.documentElement,dk=o.tm==='dark'||o.tm==='black';if(o.tm==='auto')delete H.dataset.theme;else H.dataset.theme=dk?'dark':'light';H.dataset.tone=/^(paper|sun|black)$/.test(o.tm)?o.tm:'';H.dataset.ac=o.ac;if(dk||o.tm==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches)H.dataset.dk='1';else delete H.dataset.dk;H.classList.toggle('ui-bold',!!uiCfg().bold);H.classList.toggle('ui-calm',!!uiCfg().calm);
  setTimeout(function(){var m=document.querySelector('meta[name="theme-color"]'),c=css('--bg');if(m&&c)m.content=c},30)}
var _uiApply12=uiApply;uiApply=function(){_uiApply12.apply(this,arguments);tmApply()};
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',tmApply)}catch(e){}
function tmHtml(){var o=tmOf();return '<div class="tm-g">'+TM.map(function(t){return '<button type="button" class="tm-t" data-tm="'+t[0]+'" aria-pressed="'+(o.tm===t[0])+'" title="'+t[2]+'"><i class="tm-p '+t[0]+'"><u></u><s></s><s></s><em></em></i><b>'+t[1]+'</b></button>'}).join('')+'</div><p class="mini tm-d">'+TM.filter(function(t){return t[0]===o.tm})[0][2]+'</p>'}
function acHtml(){var o=tmOf();return '<div class="tm-ac">'+AC.map(function(a){return '<button type="button" data-ac="'+a[0]+'" aria-pressed="'+(o.ac===a[0])+'" aria-label="'+a[1]+'" title="'+a[1]+'" style="--c:'+a[2]+'"></button>'}).join('')+'</div>'}

/* ---------- 설정 ---------- */
function setPC(){return innerWidth>=900}
function setLs(k,v){try{if(v==null||v==='')localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
var SET_G=[
 {k:'me',t:'내 정보',ic:'user',c:'#3182f6',sum:function(){var m=meInfo();return [m.inst,meWho()].filter(Boolean).join(' · ')||'서식·복명서·메일에 저절로 들어가요'},rows:function(){var m=meInfo();return [
  {q:'기관 직급 이름 성명 연락처 전화 결재란 업무메일',html:function(){return '<div class="set-f"><label>기관<input type="text" id="suI" value="'+esc(m.inst||'')+'" placeholder="예: ○○교육지원청"></label><label>직·성명<input type="text" id="suN" value="'+esc(meWho())+'" placeholder="예: 주무관 홍길동"></label><label>연락처<input type="tel" id="suT" value="'+esc(m.tel||'')+'"></label><label>결재란<input type="text" id="suG" value="'+esc(tp2Sign().join(', '))+'" placeholder="담당, 팀장, 과장"></label><label class="w2">업무메일 주소<input type="url" id="suU" value="'+esc(mailLS().url||'')+'" placeholder="업무메일 여는 주소"></label></div>'},
   bind:function(b){b.querySelectorAll('input').forEach(function(i){i.addEventListener('change',function(){var M=mailLS(),w=$('suN').value.trim(),u=$('suU').value.trim();M.me=Object.assign({},M.me||{},{inst:$('suI').value.trim(),name:w,tel:$('suT').value.trim()});if(u)M.url=u;else delete M.url;mailSave(M);setLs('ed-trip-who',w);setLs('ed-trip-sign',$('suG').value.split(',').map(function(x){return x.trim()}).filter(Boolean).join(','));toast('저장했어요.',1200)})})}}]}},
 {k:'ui',t:'화면 · 테마',ic:'screen',c:'#7c5cf6',sum:function(){var o=tmOf();return TM.filter(function(t){return t[0]===o.tm})[0][1]+' · 글씨 '+(+uiCfg().z||100)+'%'+(SM.on?' · 간단 모드':'')},rows:function(){return [
  {t:'테마',q:'어둡게 다크 밝게 햇빛 종이 눈 편한 색',html:tmHtml,bind:function(b){b.querySelectorAll('[data-tm]').forEach(function(x){x.addEventListener('click',function(){uiSet('tm',x.dataset.tm);renderSet()})})}},
  {t:'포인트 색',q:'강조색 색깔',html:acHtml,bind:function(b){b.querySelectorAll('[data-ac]').forEach(function(x){x.addEventListener('click',function(){uiSet('ac',x.dataset.ac);renderSet()})})}},
  {t:'글씨 크기',q:'글자 확대 크게 작게',html:function(){return '<span class="ui-z"><button type="button" class="v7-btn" data-uz="-1" aria-label="글씨 작게">가−</button><b id="uiZv">'+(+uiCfg().z||100)+'%</b><button type="button" class="v7-btn" data-uz="1" aria-label="글씨 크게">가+</button></span>'},il:1,bind:function(b){b.querySelectorAll('[data-uz]').forEach(function(x){x.addEventListener('click',function(){uiZoom(+x.dataset.uz)})})}},
  {t:'글자 굵게',q:'진하게',sw:function(){return !!uiCfg().bold},set:function(v){uiSet('bold',v)}},
  {t:'간단 모드',d:'현장·사진·도면 보기·일정만',hide:!smPhone(),sw:function(){return SM.on},set:function(v){smGo(v)}},
  {t:'화면 넓게',d:'큰 모니터에서 양옆 여백 없이',hide:UI_PH,sw:function(){return !!uiCfg().wide},set:function(v){uiSet('wide',v)}},
  {t:'왼쪽 메뉴 접기',d:'아이콘만 남겨요',hide:innerWidth<1100,sw:function(){return ls('ed-v9col')==='1'},set:function(v){ls('ed-v9col',v?'1':'0');v9SideFill()}},
  {t:'아래 메뉴 숨기기',d:'화면을 내릴 때만 숨겨요',hide:innerWidth>=1100,sw:function(){return uiCfg().nav==='auto'},set:function(v){uiSet('nav',v?'auto':'show')}},
  {t:'움직임 줄이기',d:'화면이 넘어가는 효과를 없애요',q:'애니메이션',sw:function(){return !!uiCfg().calm},set:function(v){uiSet('calm',v)}}]}},
 {k:'gg',t:'구글 연결',ic:'cloud',c:'#0ea5e9',sum:function(){return syncOn()?'드라이브 연결됨':gcid()?'드라이브 로그인이 필요해요':'폰과 PC를 맞추려면 연결하세요'},rows:function(){return [
  {t:'드라이브',d:'폰·집 PC·사무실 PC가 같은 내용이 돼요',q:'동기화 구글 로그인 클라이언트',v:syncOn()?'연결됨':gcid()?'로그인':'연결',go:function(){if(!gcid())stSheet('gd');else gConnect().then(renderSet)}},
  {t:'연결 끊기지 않게',d:grOn()?'이 기기는 계속 이어져요':'기기마다 한 번 해 두면 1시간마다 로그인하지 않아요',q:'로그인 유지 드라이브 끊김 보안 비밀번호',hide:!gcid(),v:grOn()?'켜짐':'하기',go:function(){grSheet(renderSet)}},
  {t:'다른 기기에 연결 주소 보내기',d:'받은 주소로 열면 로그인만 하면 돼요',hide:!gcid(),v:'보내기',go:function(){stLink()}},
  {t:'캘린더',d:gcLS().at?gcStatus():'달력 메모·착공·준공·기한이 폰 달력과 위젯에 떠요',q:'일정 위젯 삼성',v:gcLS().on?'지금 보내기':'켜기',go:function(){return Promise.resolve(gcPush(true)).then(renderSet)}},
  {t:'일정 파일(.ics)',d:'다른 달력 앱에 넣을 때',v:'내보내기',go:function(){cmIcs()}},
  {t:'메일',d:'업체 안내·지적·의견서를 앱에서 바로 보내기',q:'gmail 지메일',v:ls('ed-gmok')?'쓰는 중':'켜는 방법',go:function(){gmHelp()}}]}},
 {k:'pc',t:'PC · 업무 사이트',ic:'code',c:'#1f2937',hide:function(){return UI_PH},sum:function(){return [PC.h?'폴더 ‘'+PC.h.name+'’':'',VEXT.ready?'도우미 '+(VEXT.v||''):''].filter(Boolean).join(' · ')||'내 컴퓨터 폴더 · 공감 도우미 · Claude Code'},rows:function(){return [
  {t:'내 컴퓨터 폴더',d:PC.h?'서류·도면·사진을 사업별 폴더로 정리하고 있어요':'고른 폴더에 서류·도면·사진이 사업별로 저절로 정리돼요',hide:!pcCan(),v:PC.h?PC.h.name:'폴더 고르기',go:function(){return pcConnect().then(renderSet)}},
  {t:'공감 도우미',d:'나라장터 단가 · 나이스 복무 · 인증서 로그인 (크롬·엣지 확장)',q:'확장 프로그램 설치',v:VEXT.ready?'연결됨 '+(VEXT.v||''):'설치 순서',go:function(){stSheet('ex')}},
  {t:'인증서 바로 로그인',d:'업무포털 · K-에듀파인 · 나이스 · 공직자메일',v:'열기',go:function(){budSheet('<div class="es-head"><div><b>인증서 바로 로그인</b></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+gkCardHtml());gkPaint()}},
  {t:'나이스 복무',d:'연가·출장·당직을 달력으로',v:'가져오기',go:function(){nxSheet()}},
  {t:'PC Claude Code',d:'사업 폴더에 안내와 작업 틀을 두고 결과를 받아 와요',v:'열기',go:function(){ccSheet()}}]}},
 {k:'key',t:'인증키 · 외부 자료',ic:'key',c:'#0369a1',sum:function(){return ls('ed-g2b-key')?'공공데이터포털 키 넣음':'나라장터·날씨를 쓰려면 키가 필요해요'},rows:function(){return [
  {t:'공공데이터포털 키',d:'나라장터 공고 · 관급 단가 · 기상청 날씨. 이 기기에만 저장해요',q:'api 인증키 조달청',v:ls('ed-g2b-key')?'바꾸기':'넣기',go:function(){gbKeyAsk(function(){closeSheet();renderSet()})}},
  {t:'우리 기관',d:'나라장터에서 우리 공고로 볼 이름. 쉼표로 여러 개, ‘+’는 모두 들어 있을 때',q:'교육청 교육지원청 발령',html:function(){return '<input type="text" class="set-i" id="suB" value="'+esc(g2bInsts().join(', '))+'">'},bind:function(b){$('suB').addEventListener('change',function(){g2bSetInsts(this.value);toast('저장했어요.',1200)})}},
  {t:'지도',d:'카카오맵 · 브이월드 키, 학교 자료(통합정보망)',q:'카카오 위성 지적도 학교 자료',v:'열기',go:function(){wjfSettings()}},
  {t:'날씨 지역',v:wxReg(),go:function(){ckRegSheet()}},
  {t:'Claude API 키',d:'선택 — 없어도 Claude 앱으로 주고받아요. 넣으면 쓴 만큼 요금이 나와요',q:'클로드 유료',v:clKey()?'넣음':'없음',go:function(){setTab('claude')}},
  {t:'Claude Duet',d:'아침마다 할 일을 먼저 알려 줘요. Duet에 구글 캘린더를 연결하고 이 글을 붙여 넣으세요',q:'듀엣 알림',v:'글 복사',go:function(){clipCopy(duetText()).then(function(){toast('복사했어요 — Duet에 붙여 넣으세요.')})}}]}},
 {k:'bk',t:'동기화 · 백업',ic:'shield',c:'#16a34a',sum:function(){return (syncOn()?'마지막 맞춤 '+agoStr(+ls('ed-sync-at')||0):'이 기기에만 있어요')+' · 백업 '+agoStr(+ls('ed-bk-at')||0)},rows:function(){return [
  {t:'동기화 상태',d:'기기마다 마지막으로 맞춘 때 · 날마다 남긴 모습으로 되돌리기',v:CLOUD.err?'오류':syncOn()?'보기':'연결 안 됨',go:function(){sySheet()}},
  {t:'드라이브 폴더',d:'학교마다 설계·계약서·공사·준공으로 나눠 담아요 · 이름 바꾸기 · 합치기',q:'구글 전기검토 이름 정리 합치기 중복 나누기 계약서 준공',v:'열기',go:function(){gdSheet()}},
  {t:'현장 도면 받아 두기',d:'인터넷 없는 현장에서도 열리게 이 기기에',q:'미리 다운로드 오프라인 아이패드 저장',v:'열기',go:function(){ofSheet()}},
  {t:'올릴 것 고르기',d:'큰 파일·원본 사진·와이파이',q:'용량 데이터 와이파이 아끼기',v:'고르기',go:function(){syncPolSheet()}},
  {t:'백업 파일 만들기',d:'사업·서류·사진을 파일 하나로',v:agoStr(+ls('ed-bk-at')||0),go:function(){backupSheet()}},
  {t:'백업에서 되살리기',v:'파일 고르기',go:function(){pickFile('.volt,application/octet-stream',function(f){restoreSheet(f[0])})}},
  {t:'지운 것 되살리기',d:'30일 동안 이 기기에 남아 있어요',q:'휴지통',v:'열기',go:function(){trSheet()}},
  {t:'저장 공간',d:'이 기기에서 공감이 쓰는 크기',html:function(){return '<span class="set-v" id="suSp">재는 중…</span>'},il:1,bind:function(){try{navigator.storage.estimate().then(function(e){var x=$('suSp');if(x)x.textContent=setMB(e.usage)+(e.quota?' / '+setMB(e.quota):'')})}catch(e){}}},
  {t:'도면 읽은 기억 지우기',d:'한 번 연 도면을 빨리 여는 기억이에요. 지우면 다음에 한 번 다시 읽어요',q:'캐시 용량 줄이기',v:'지우기',go:function(){setCadClr()}}]}},
 {k:'dw',t:'도면 · 검토',ic:'doc',c:'#e11d48',sum:function(){return (ls('ed-cadbg')==='0'?'흰 바탕':'캐드 화면')+' · 기억한 심벌 '+Object.keys(cxMap().m||{}).length+'개'},rows:function(){return [
  {t:'CAD 바탕',op:[['1','캐드처럼 검정'],['0','흰 종이']],get:function(){return ls('ed-cadbg')==='0'?'0':'1'},set:function(v){if(S.cad)cxBg(v==='1');else ls('ed-cadbg',v)}},
  {t:'건축 배경',op:[['org','원래 색'],['deep','진하게'],['dim','흐리게']],get:function(){return ls('ed-cadak')||'deep'},set:function(v){if(S.cad)cxAkSet(v);else ls('ed-cadak',v)}},
  {t:'고른 심벌만 밝게',d:'심벌을 누르면 나머지를 흐리게',sw:function(){return dimOn()},set:function(v){ls('ed-cxdim',v?'1':'0')}},
  {t:'검토 기준값',d:'허용전류 · 전선 바깥지름 · 배관 충전율 · 전압강하',v:'열기',go:function(){if(!S.rev){toast('도면을 연 뒤에 고칠 수 있어요.');return}setTab('cab');setTimeout(function(){var d=$('setBox');if(d){d.open=true;d.scrollIntoView({block:'start'})}},60)}},
  {t:'이름 붙인 심벌',d:'한 번 붙인 이름을 기억해 다음 도면에도 써요',v:Object.keys(cxMap().m||{}).length+'개',go:function(){setCxm()}},
  {t:'지난 교정',d:'‘틀림’으로 표시한 것 — 다음 검토 때 Claude에게 같이 알려요',v:(rvNote().t||'').trim()?(rvNote().t.trim().split('\n').length+'줄'):'없음',go:function(){setRvn()}}]}},
 {k:'ph',t:'사진 · 서식',ic:'cam',c:'#f59e0b',sum:function(){var c=camCfg();return '위치 '+(c.geo?'켬':'끔')+' · 날짜 '+(c.stamp?'찍음':'안 찍음')},rows:function(){var cs=function(k,v){var c=camCfg();c[k]=v;camSave(c)};return [
  {t:'사진에 위치 남기기',d:'지도에 뜨고, 학교를 저절로 골라요',q:'gps',sw:function(){return !!camCfg().geo},set:function(v){cs('geo',v)}},
  {t:'보낼 때 사진 크기',d:'카톡·메일로 보낼 때. 앱에는 원본이 남아요',q:'용량 압축 화질 공유',op:[['','줄여서'],['org','원본']],get:function(){return uiCfg().phsz||''},set:function(v){uiSet('phsz',v)}},
  {t:'사진에 날짜 찍기',q:'타임스탬프',sw:function(){return !!camCfg().stamp},set:function(v){cs('stamp',v)}},
  {t:'셔터 소리',sw:function(){return camCfg().sound!==false},set:function(v){cs('sound',v)}},
  {t:'서식함',d:'기성·준공검사 조서 등의 틀과 결재란',v:'열기',go:function(){mrPj('어느 공사의 서식인가요?',mrForms)}},
  {t:'문장 틀',d:'출장복명서 초안에 쓰는 말투',v:'고치기',go:function(){phrEdit()}}]}},
 {k:'app',t:'앱 · 업데이트',ic:'info',c:'#64748b',sum:function(){return 'v'+APP_VERSION},rows:function(){return [
  {t:'업데이트 확인',d:'새 버전이 있으면 바뀐 파일만 받아요',v:'v'+APP_VERSION,go:function(){$('verBtn').click()}},
  {t:'저절로 업데이트',d:'앱을 켤 때나 홈에서 다른 앱에 다녀올 때 바꿔요. 끄면 위에 막대로 물어봐요',sw:function(){return ls('ed-upd')!=='ask'},set:function(v){ls('ed-upd',v?null:'ask')}},
  {t:'새로워진 점',v:'보기',go:function(){nwSheet()}},
  {t:'앱으로 설치',d:'바탕화면·홈 화면에서 바로 열려요',hide:stApp(),v:'설치',go:function(){$('installBtn').click()}},
  {t:'처음 설정',d:'새 기기에서 할 일을 순서대로',v:'보기',go:function(){stSheet()}},
  {t:'사용 기록',d:'자주 쓰는 기능과 누른 횟수(이 기기에만). 복사해 주면 그걸 보고 앱을 줄여요',v:'보기',go:function(){budSheet('<div class="es-head"><div><b>사용 기록</b></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div id="suUse">'+useCardHtml()+'</div>');useCardBind($('suUse'))}},
  {q:'개인정보 전송 보안',html:function(){return '<p class="mini set-note">도면·사진·서류는 이 기기 안에서만 읽어요. 밖으로 나가는 것은 내가 연결한 구글 드라이브·캘린더·메일과, 내가 누른 Claude 보내기뿐이에요.</p>'}}]}}];
function setMB(n){n=n||0;return n>1073741824?(n/1073741824).toFixed(1)+'GB':Math.round(n/1048576)+'MB'}
function setCadClr(){budSheet('<div class="es-head"><div><b>도면 읽은 기억을 지울까요?</b><div class="mini">사업·서류·사진·검토 표시는 그대로예요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div class="g3 mk-act"><button type="button" id="scN">그대로 두기</button><button type="button" class="primary" id="scY">지우기</button></div>');$('scN').onclick=closeSheet;$('scY').onclick=function(){busyBtn($('scY'),CADSAVE.clear().then(function(){closeSheet();toast('지웠어요.');renderSet()}))}}
function setCxm(){var M=cxMap(),K=Object.keys(M.m||{}),nm=function(v){return typeof v==='string'?v:v&&(v.name||v.n||v.nm)||''};budSheet('<div class="es-head"><div><b>이름 붙인 심벌 '+K.length+'개</b><div class="mini">지우면 다음부터 도면 범례의 이름으로 세요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+(K.length?'<div class="set-l">'+K.map(function(k,i){return '<div><span><b>'+esc(nm(M.m[k])||k)+'</b><small>'+esc(k)+'</small></span><button type="button" class="linkbtn" data-cm="'+i+'">지우기</button></div>'}).join('')+'</div>':emptyState('sheet','아직 없어요','도면에서 심벌을 누르고 이름을 고치면 여기에 모여요.')));
  document.querySelectorAll('[data-cm]').forEach(function(b){b.addEventListener('click',function(){var k=K[+b.dataset.cm],old=M.m[k];delete M.m[k];cxMapSave();S.cxCt=null;setCxm();snack('지웠어요','되돌리기',function(){var m=cxMap();m.m[k]=old;cxMapSave();if(S.tab==='set')renderSet()})})})}
function setRvn(){budSheet('<div class="es-head"><div><b>지난 교정</b><div class="mini">한 줄에 하나씩. Claude로 검토할 때 같이 보내요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><textarea id="srT" rows="12" style="width:100%">'+esc(rvNote().t||'')+'</textarea><div class="g3 mk-act"><button type="button" class="primary" id="srOk">저장</button></div>');$('srOk').onclick=function(){rvNoteSave($('srT').value.trim());closeSheet();toast('저장했어요.');renderSet()}}
function setRow(r,i){if(r.hide)return '';var h=(r.t?'<span class="set-t"><b>'+r.t+'</b>'+(r.d?'<small>'+esc(r.d)+'</small>':'')+'</span>':'');
  if(r.sw)return '<label class="set-r">'+h+'<input type="checkbox" class="set-sw" role="switch" data-si="'+i+'"'+(r.sw()?' checked':'')+'></label>';
  if(r.op){var g=r.get();return '<div class="set-r">'+h+'<div class="seg set-op">'+r.op.map(function(o){return '<button type="button" data-si="'+i+'" data-sv="'+o[0]+'" aria-pressed="'+(g===o[0])+'">'+o[1]+'</button>'}).join('')+'</div></div>'}
  if(r.html)return '<div class="set-r'+(r.il?'':' set-b')+'" data-sh="'+i+'">'+h+r.html()+'</div>';
  return '<button type="button" class="set-r" data-si="'+i+'">'+h+'<span class="set-v">'+esc(r.v||'')+'</span><i>›</i></button>'}
function setBind(el,R){el.querySelectorAll('[data-si]').forEach(function(b){var r=R[+b.dataset.si];if(r.sw)b.addEventListener('change',function(){r.set(b.checked);setSum()});else if(r.op)b.addEventListener('click',function(){r.set(b.dataset.sv);b.parentNode.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});setSum()});else b.addEventListener('click',function(){var p=r.go();if(p&&p.then)busyBtn(b,p)})});el.querySelectorAll('[data-sh]').forEach(function(b){var r=R[+b.dataset.sh];if(r.bind)r.bind(b)})}
function setSum(){document.querySelectorAll('#v-set [data-sg]').forEach(function(b){var g=SET_G.filter(function(x){return x.k===b.dataset.sg})[0],s=b.querySelector('small');if(g&&s)s.textContent=g.sum()})}
var SETV={c:'',q:''};
function renderSet(){var box=$('v-set');if(!box||S.tab!=='set')return;if(pcCan()&&!PC.t&&typeof pcLoad==='function'){PC.t=1;pcLoad().then(function(){if(S.tab==='set'&&!SETV.q)renderSet()})}
  var L=SET_G.filter(function(g){return !(g.hide&&g.hide())}),pc=setPC(),cur=SETV.c||(pc?'ui':''),q=SETV.q.replace(/\s/g,'').toLowerCase(),head='<div class="mr-h"><button type="button" class="set-bk" id="setBk" aria-label="더보기로">'+ico('back')+'</button><div class="v7-big">설정</div></div><input type="search" id="setQ" class="set-q" placeholder="설정 찾기 — 테마, 글씨, 백업, 날씨…" value="'+esc(SETV.q)+'">';
  var gb=function(g,on){return '<button type="button" class="set-g" data-sg="'+g.k+'" aria-expanded="'+on+'"><i class="v9-ic" style="--c:'+g.c+'">'+v9ico(g.ic)+'</i><span><b>'+g.t+'</b><small>'+esc(g.sum())+'</small></span><u>'+(pc?'':'›')+'</u></button>'},RS={};
  var bodyOf=function(g){RS[g.k]=g.rows();return '<div class="set-c" data-sb="'+g.k+'">'+RS[g.k].map(setRow).join('')+'</div>'},h=head;
  if(q){var n=0;h+='<div class="set-w">'+L.map(function(g){var R=g.rows();var K=R.filter(function(r){return (g.t+(r.t||'')+(r.d||'')+(r.q||'')).replace(/\s/g,'').toLowerCase().indexOf(q)>=0});if(!K.length)return '';n+=K.length;RS[g.k]=R;return '<div class="v7-sec">'+g.t+'</div><div class="set-c" data-sb="'+g.k+'">'+K.map(function(r){return setRow(r,R.indexOf(r))}).join('')+'</div>'}).join('')+(n?'':emptyState('sheet','찾는 설정이 없어요','다른 말로 찾아 보세요.'))+'</div>'}
  else if(pc){var g=L.filter(function(x){return x.k===cur})[0]||L[0];h+='<div class="set-2"><nav class="set-n">'+L.map(function(x){return gb(x,x===g)}).join('')+'</nav><div class="set-w"><div class="set-ti">'+g.t+'</div>'+bodyOf(g)+'</div></div>'}
  else h+='<div class="set-a">'+L.map(function(x){return gb(x,x.k===cur)+(x.k===cur?bodyOf(x):'')}).join('')+'</div>';
  box.innerHTML=h;Object.keys(RS).forEach(function(k){var e=box.querySelector('[data-sb="'+k+'"]');if(e)setBind(e,RS[k])});
  $('setBk').onclick=function(){if(!bkPrev())setTab(SM.on?'smh':'more')};
  box.querySelectorAll('[data-sg]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.sg;SETV.c=!pc&&SETV.c===k?'':k;renderSet();if(!pc){var x=box.querySelector('[data-sg="'+k+'"]');if(x&&SETV.c){var y=x.getBoundingClientRect().top;if(y<0||y>innerHeight*.5)window.scrollTo({top:scrollY+y-70,behavior:'smooth'})}}})});
  var i=$('setQ');i.addEventListener('input',function(){SETV.q=i.value;var p=i.selectionStart;renderSet();var j=$('setQ');j.focus();try{j.setSelectionRange(p,p)}catch(e){}})}
function setGo(k){SETV.c=k;SETV.q='';setTab('set')}
