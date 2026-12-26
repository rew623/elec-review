/* ===================== v11.9 처음 설정 한 장(stSheet) — 앱 설치·드라이브·내 정보·캘린더·PC 폴더·공감 도우미·공공데이터 키를 한 화면에서. 다른 기기는 '주소 보내기'(#gid=)로 구글 ID를 다시 안 넣음.
   더보기 묶음 정리(stMore) — 업무 / 서식·문장 / 자료(폰) / 연결 / 이 기기 */
var SU_WEB='https://rew623.github.io/elec-review/',SU_GID=/^#gid=([\w-]+\.apps\.googleusercontent\.com)$/;
function stApp(){return !!(window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone)}
function stPC(){return !MOB&&!/Mobile/i.test(navigator.userAgent)}
function stEdge(){return /Edg\//.test(navigator.userAgent)}
function stList(){var L=[],me=meInfo(),pc=stPC(),key='';try{key=localStorage.getItem('ed-g2b-key')||''}catch(e){}
  L.push({k:'app',t:'앱으로 설치',d:IOS?'사파리 › 공유 › 홈 화면에 추가':pc?'바탕화면·작업표시줄에서 바로 열려요':'홈 화면에서 바로 열려요',ok:stApp(),b:'설치'});
  L.push({k:'gd',t:'구글 드라이브 연결',d:'폰·아이패드·PC가 같은 내용이 돼요',ok:!!gcid()&&(syncOn()||!!ls('ed-gtokmail')),b:gcid()?'로그인':'연결'});
  if(gcid())L.push({k:'gr',t:'연결 끊기지 않게',d:'1시간마다 로그인하지 않아도 돼요',ok:grOn(),b:'하기',o:1});
  L.push({k:'me',t:'내 정보',d:meWho()?[me.inst,meWho(),me.tel].filter(Boolean).join(' · '):'품의서·복명서·검사조서·메일에 저절로 들어가요',ok:!!meWho(),b:meWho()?'고치기':'적기'});
  L.push({k:'gc',t:'구글 캘린더',d:'폰 달력·위젯에 착공·준공·제출 기한이 떠요',ok:!!gcLS().on,b:'켜기',o:1});
  if(pc&&pcCan())L.push({k:'pc',t:'내 컴퓨터 폴더',d:PC.h?'‘'+PC.h.name+'’에 사업별로 정리해요':'서류·도면·사진이 사업별 폴더로 저절로 정리돼요',ok:!!PC.h,b:'폴더 고르기',o:1});
  if(pc)L.push({k:'ex',t:'공감 도우미',d:VEXT.ready?'연결됨 '+(VEXT.v||''):'나라장터 단가·나이스 복무·인증서 로그인 (크롬·엣지 확장)',ok:VEXT.ready,b:'설치 순서',o:1});
  L.push({k:'key',t:'공공데이터포털 키',d:'나라장터 공고·관급 단가·기상청 날씨',ok:!!key,b:key?'바꾸기':'넣기',o:1});return L}
/* 글에서 클라이언트 ID만(‘다른 기기에’로 받은 주소를 통째로 붙여도 됨 — 홈 화면 앱은 주소로 못 여니까) */
function stGid(t){return (String(t||'').match(/[\w-]+\.apps\.googleusercontent\.com/)||[''])[0]}
function stNeed(){return !gcid()||!meWho()}
async function stSheet(open){closeSheet();if(pcCan())await pcLoad();var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);var op=open||'';
  function draw(){var L=stList(),n=L.filter(function(x){return x.ok}).length,me=meInfo();
    ov.innerHTML='<div class="es-box st-box"><div class="es-head"><div><b>처음 설정</b><div class="mini">기기마다 한 번만 · '+n+' / '+L.length+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
    L.map(function(x){return '<div class="st-r'+(x.ok?' ok':'')+'"><span class="st-c">'+(x.ok?ico('check'):'')+'</span><span class="st-t"><b>'+x.t+(x.o&&!x.ok?' <em>선택</em>':'')+'</b><small>'+esc(x.d)+'</small></span>'+(x.ok&&!/me|key/.test(x.k)?(x.k==='gd'?'<button type="button" class="v7-btn s" data-stp="lk">다른 기기에</button>':''):'<button type="button" class="v7-btn s'+(x.ok||x.o?'':' p')+'" data-stp="'+x.k+'">'+x.b+'</button>')+'</div>'+
      (x.k==='me'&&op==='me'?'<div class="st-f"><label>기관<input type="text" id="stI" value="'+esc(me.inst||'')+'" placeholder="예: ○○교육지원청"></label><label>직·성명<input type="text" id="stN" value="'+esc(meWho())+'" placeholder="예: 주무관 홍길동"></label><label>연락처<input type="tel" id="stT" value="'+esc(me.tel||'')+'"></label><label>결재란<input type="text" id="stG" value="'+esc(tp2Sign().join(', '))+'"></label><button type="button" class="v7-btn p" id="stOk">저장</button></div>':'')+
      (x.k==='gd'&&op==='gd'&&!gcid()?'<div class="st-f"><label>받은 주소 또는 구글 클라이언트 ID<input type="text" id="stGd" placeholder="…apps.googleusercontent.com"></label><button type="button" class="v7-btn p" id="stGo">저장하고 로그인</button><p class="mini">이미 쓰는 기기가 있으면 그 기기의 처음 설정에서 ‘다른 기기에’를 눌러 받은 주소를 열거나 여기에 붙여 넣으세요.</p></div>':'')+
      (x.k==='ex'&&op==='ex'?'<ol class="st-f st-ol"><li><a href="volt-helper.zip" download>공감 도우미 받기</a> → 받은 zip 압축 풀기<br><small>‘문서’처럼 지우지 않을 폴더에 푸세요.</small></li><li>주소창에 <button type="button" class="linkbtn" id="stCp">'+(stEdge()?'edge':'chrome')+'://extensions</button> 붙여 넣기</li><li><b>개발자 모드</b> 켜기</li><li><b>압축해제된 확장 프로그램 로드</b> → 푼 폴더 고르기</li><li>공감을 새로 고침</li></ol>':'')}).join('')+'</div>';bind()}
  function bind(){$('esX').addEventListener('click',closeSheet);ov.onclick=function(e){if(e.target===ov)closeSheet()};
    ov.querySelectorAll('[data-stp]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.stp;
      if(k==='app'){$('installBtn').click();return}
      if(k==='gd'){if(!gcid()){op=op==='gd'?'':'gd';draw();return}busyBtn(b,gConnect().then(function(){if(ov.isConnected)draw()}));return}
      if(k==='lk'){stLink();return}
      if(k==='gc'){busyBtn(b,Promise.resolve(gcPush(true)).then(function(){if(ov.isConnected)draw()}));return}
      if(k==='pc'){busyBtn(b,pcConnect().then(function(){if(ov.isConnected)draw()}));return}
      if(k==='gr'){grSheet(function(){if(ov.isConnected)draw()});return}
      if(k==='gm'){gmHelp();return}
      if(k==='key'){gbKeyAsk(function(){stSheet()});return}
      op=op===k?'':k;draw()})});
    if($('stCp'))$('stCp').addEventListener('click',function(){clipCopy((stEdge()?'edge':'chrome')+'://extensions');toast('복사했어요 — 주소창에 붙여 넣으세요.')});
    if($('stGo'))$('stGo').addEventListener('click',function(){var v=stGid($('stGd').value);if(!v){toast('받은 주소나 …apps.googleusercontent.com으로 끝나는 ID를 넣어 주세요.');return}try{localStorage.setItem('ed-gcid',v)}catch(e){}op='';draw();gConnect().then(function(){if(ov.isConnected)draw()})});
    if($('stOk'))$('stOk').addEventListener('click',function(){var M=mailLS(),w=$('stN').value.trim();M.me=Object.assign({},M.me||{},{inst:$('stI').value.trim(),name:w,tel:$('stT').value.trim()});mailSave(M);try{localStorage.setItem('ed-trip-who',w);var g=$('stG').value.split(',').map(function(x){return x.trim()}).filter(Boolean).join(',');if(g)localStorage.setItem('ed-trip-sign',g)}catch(e){}op='';draw();if(!stNeed())document.querySelectorAll('.st-h').forEach(function(x){x.remove()});toast('저장했어요 — 서식에 저절로 들어가요.')})}
  draw()}
async function stLink(){var u=SU_WEB+'#gid='+gcid();if(navigator.share&&!stPC()){try{await navigator.share({title:'공감',text:'공감 열기 — 이 주소로 열면 구글 연결 준비가 끝나 있어요.',url:u});return}catch(e){if(e&&e.name==='AbortError')return}}
  await clipCopy(u);toast('주소를 복사했어요 — 카톡 나에게 보내기 등으로 보내 다른 기기에서 여세요. 로그인만 하면 돼요.',6000)}
(function(){var m=(location.hash||'').match(SU_GID);if(!m)return;try{var o=localStorage.getItem('ed-gcid')||'';history.replaceState(history.state,'',location.pathname+location.search);if(o===m[1])return;if(o&&!confirm('이 기기에 넣어 둔 구글 연결을 받은 주소의 것으로 바꿀까요?'))return;localStorage.setItem('ed-gcid',m[1])}catch(e){return}setTimeout(function(){stSheet()},900)})();
/* 홈: 아직 안 한 기기에만 한 줄 */
function stHint(box){if(!box||box.querySelector('.st-h')||!stNeed())return;try{if(localStorage.getItem('ed-set-x'))return}catch(e){}
  var d=document.createElement('div');d.className='st-h';d.innerHTML='<button type="button" class="st-hb"><b>처음 설정</b><span>앱 설치 · 폰과 PC 맞추기 · 내 정보</span></button><button type="button" class="st-hx" aria-label="숨기기">✕</button>';d.querySelector('.st-hb').onclick=function(){stSheet()};d.querySelector('.st-hx').onclick=function(){try{localStorage.setItem('ed-set-x','1')}catch(e){}d.remove();toast('설정 › 앱에 있어요.')};
  var a=box.querySelector('.v9-hero');if(a)a.after(d);else box.insertBefore(d,box.firstChild)}
/* 아이콘 */
['check','trash','pdf','open'].forEach(function(n){if(!V9I[n]&&ICON[n])V9I[n]=ICON[n]});V9I.cards='<rect x="4" y="7" width="12" height="13" rx="2"/><path d="M8 4h10a2 2 0 0 1 2 2v11"/>';
var _renderHomeSt=renderHome7;renderHome7=function(){var r=_renderHomeSt.apply(this,arguments);try{stHint($('v-home'))}catch(e){}return r};
var _smHomeSt=smHome;smHome=function(){var r=_smHomeSt.apply(this,arguments);try{stHint($('v-smh'))}catch(e){}return r};

