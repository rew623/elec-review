/* ---------- v8.7 현장 지도 다시(사용자: '사업노트처럼 — 원주 학교를 초·중·고 배지로, 누르면 학교 정보 다 띄우고 그 위에 추진 중인 공사 상세') ----------
   학교 배지(초 초록·중 파랑·고 보라, 내 현장은 크게+상태색 테두리+이름표, 가까이 보면 모든 학교 이름) · 학교 찾기 · 학교 정보 창 wjPanel(주소·개교·건물 n동·연면적·가장 오래된 동·건물 목록,
   추진 중인 공사 — 공사명·업체·계약금액·기간·진행률·공사 동·내용·미조치 지적·최근 기록·한 줄 기록·현장 사진) · 학교를 열면 그 학교 건물 모양(내장 자료)을 바로 그림 */
var WJ_K={'초':'#16a34a','중':'#2563eb','고':'#9333ea','기타':'#64748b'};
function wjKindL(r){var k=wjKind(r);return k==='기타'?(/특수/.test(r.kind)?'특':/유치원/.test(r.kind)?'유':/대학/.test(r.kind)?'대':'기'):k}
var _wjMapMake87=wjMapMake;wjMapMake=async function(el){var A=await _wjMapMake87.apply(this,arguments);try{
    if(A.kind==='kakao'){A.zoom=function(){return 20-A.map.getLevel()};A.onZoom=function(cb){kakao.maps.event.addListener(A.map,'zoom_changed',cb)};A.panBy=function(x,y){try{A.map.panBy(x,y)}catch(e){}}}
    else{A.zoom=function(){return A.map.getZoom()};A.onZoom=function(cb){A.map.on('zoomend',cb)};A.panBy=function(x,y){try{A.map.panBy([x,y])}catch(e){}}}}catch(e){}return A};
var wjMode=function(){return WJ.flt.mode||'all'};
var wjOpen=function(id){wjPanel(id)};
function wjDong(r){var m=String(r.jibun||'').match(/원주시\s+(\S+?(?:동|읍|면))/);if(m)return m[1];m=r.gw&&String(r.jibun||'').match(/^(\S+[시군])\s+(\S+)/);return m?m[1]+' '+m[2]:''}
function wjAge(apr){var y=+String(apr||'').slice(0,4);return y?new Date().getFullYear()-y:null}
function wjLogs(p){return ((supOf(p).logs)||[]).slice().sort(function(a,b){return (b.ts||0)-(a.ts||0)||String(b.date).localeCompare(String(a.date))})}
function wjProjHtml(u){var p=u.p,c=u.c,pl=p.plan||{},t=wjSiteTxt(p),I=issOpen(p).slice().sort(function(a,b){return String(a.due||'9').localeCompare(String(b.due||'9'))}),Lg=wjLogs(p).slice(0,3),td=ymd();
  var h='<div class="wj-pc" style="--st:'+WJ_SS[u.k][1]+'"><div class="wj-pch"><span class="wj-st" style="background:'+WJ_SS[u.k][1]+'">'+WJ_SS[u.k][0]+'</span><b>'+esc(p.trade||'공사')+'</b><span class="mini">'+esc(wjDur(u)||'')+'</span></div>';
  h+='<div class="wj-pn-t">'+esc(p.name)+'</div>';
  h+='<div class="wj-kv">'+(c?'<span><i>업체</i>'+esc(c.contractor||pl.builder||'—')+'</span><span><i>계약금액</i>'+(c.amount?wonK(c.amount):'—')+'</span><span><i>공사 기간</i>'+esc((u.st||'?').slice(2).replace(/-/g,'.')+' ~ '+(u.en||'?').slice(2).replace(/-/g,'.'))+'</span>':'<span><i>단계</i>공사 계약 전</span>'+(pl.budget?'<span><i>사업비</i>'+wonK(pl.budget)+'</span>':''))+'</div>';
  if(u.pct!=null)h+='<div class="wj-bar"><i style="width:'+u.pct+'%"></i></div><div class="mini">공기 경과 '+u.pct+'%</div>';
  h+='<div class="wj-row2"><i>공사 동·내용</i><span>'+(t.b||t.w?esc([t.b,t.w].filter(Boolean).join(' — ')):'<em>아직 안 정함</em>')+'</span></div>';
  if(I.length)h+='<div class="wj-row2"><i>미조치 지적 '+I.length+'</i><span>'+I.slice(0,3).map(function(i){return '<button type="button" data-ise="'+esc(p.id+'|'+i.id)+'" class="wj-iss1'+(i.due&&i.due<td?' late':'')+'">'+esc((i.loc?i.loc+' · ':'')+i.txt)+(i.due?' <small>'+(i.due<td?'기한 지남':'~'+esc(i.due.slice(5).replace('-','.')))+'</small>':'')+'</button>'}).join('')+'</span></div>';
  h+='<div class="wj-row2"><i>기록·지시</i><span>'+(Lg.length?Lg.map(function(l){return '<button type="button" class="wj-lg1" data-lge="'+esc(p.id+'|'+(l.id||''))+'"><small>'+esc(String(l.date||'').slice(5).replace('-','.'))+' '+esc(l.kind||'')+'</small> '+esc(l.title||String(l.memo||'').slice(0,60))+'</button>'}).join(''):'<em>기록 없음</em>')+'</span></div>';
  h+='<div class="wj-qlog"><input type="text" data-wjql="'+esc(p.id)+'" placeholder="한 줄 기록 (예: 3층 배관 검측 완료, 분전반 위치 변경 지시)" autocomplete="off"><button type="button" class="v7-btn s" data-wjqls="'+esc(p.id)+'">남기기</button></div>';
  if(u.next)h+='<div class="mini">다음: '+esc(u.next)+'</div>';
  h+='<div class="wj-pa"><button type="button" class="v7-btn s p" data-wjgo="'+esc(p.id)+'">사업 열기</button><button type="button" class="v7-btn s" data-wjcam="'+esc(p.id)+'">찍기</button><button type="button" class="v7-btn s" data-wjis="'+esc(p.id)+'">지적</button></div></div>';return h}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-wjbz],[data-wjqls]');if(!b)return;var d=b.dataset;
  if(d.wjbz!=null){var B=(WJ.pnSB||[])[+d.wjbz];if(B&&WJ.A){WJ.A.view(B.c[0],B.c[1],18);setTimeout(function(){WJ.A.popup(B.c[0],B.c[1],wjSbPop(B,+d.wjbz))},150);var pn=$('wjPn');if(pn)pn.classList.remove('big')}}
  else if(d.wjqls){var p=projById(d.wjqls),inp=document.querySelector('[data-wjql="'+d.wjqls+'"]'),v=inp&&inp.value.trim();if(!p||!v){toast('한 줄 기록을 적어 주세요.');return}var sp=supOf(p);sp.logs=sp.logs||[];sp.logs.push({id:pid(),stage:'build',kind:/지시|요청|하도록|할 것/.test(v)?'지시':'현장 기록',date:ymd(),title:v,memo:'',st:'ok',ts:Date.now()});
    PDB.save(S.projs).then(function(){toast('기록했어요 — 사업 ‘기록·보고’와 출장복명서에 들어가요.');if(WJ.sel)wjPanel(WJ.sel)})}});
document.addEventListener('keydown',function(e){var t=e.target;if(e.key==='Enter'&&t&&t.dataset&&t.dataset.wjql){e.preventDefault();var b=document.querySelector('[data-wjqls="'+t.dataset.wjql+'"]');if(b)b.click()}});

var _setTab87m=setTab;setTab=function(t){if(t!=='map'&&WJ.sel)wjPanelClose();return _setTab87m.apply(this,arguments)};
setTimeout(function(){try{Object.assign(window.__app||{},{wjPanel:function(i){return wjPanel(i)},wjPanelClose:wjPanelClose})}catch(e){}},0);
/* ---------- v8.7 학교알리미 학생 수(공시 apiType 62 — 학년별·학급별 학생 수, 원주 51130) ----------
   ① data/wonju-stu.json — GitHub Actions(schoolinfo.yml)가 저장소 시크릿 SCHOOLINFO_KEY로 매달 받아 둠(폰도 그대로 보임)
   ② 이 기기 키(ed-sikey, 백업·동기화 안 함)로 바로 받기 — 브라우저가 막으면 공감 도우미(PC 확장)로. 받은 숫자는 ed-sistu(키 없음) */
var SI={d:null,p:null};
function siNorm(n){return String(n||'').replace(/\s/g,'').replace(/^강원(특별자치도)?/,'')}
function siNum(v){var m=String(v==null?'':v).replace(/,/g,'').match(/(\d+)(?:\s*\((\d+)\))?/);return m?[+m[1],m[2]?+m[2]:0]:null}
function siParse(L){var s={};(L||[]).forEach(function(x){var nm=siNorm(x.SCHUL_NM),a=siNum(x.COL_FGR_SUM),c=siNum(x.COL_SUM);if(!nm||!a)return;s[nm]={stu:a[0],sp:a[1],cls:c?c[0]:0,avg:parseFloat(x.AVG_FGR_SUM)||0,code:x.SCHUL_CODE||''}});return s}
function siList(t){var j;try{j=JSON.parse(t)}catch(e){throw new Error('학교알리미 응답을 읽지 못했어요'+(/인증|key/i.test(t)?' (인증키 확인)':''))}if(Array.isArray(j))return j;if(j.list&&Array.isArray(j.list))return j.list;var a=Object.keys(j).map(function(k){return j[k]}).filter(Array.isArray)[0];if(a)return a;if(j.resultMsg&&!/success|정상/i.test(j.resultMsg))throw new Error('학교알리미: '+j.resultMsg);return []}
async function siGet(url){try{var r=await fetch(url,{credentials:'omit'});if(r.ok)return await r.text()}catch(e){}
  if(typeof VEXT!=='undefined'&&VEXT.ready){var x=await vextCall('fetch',{url:url});return x.text||''}
  throw new Error('이 브라우저에서는 학교알리미에 바로 연결이 안 돼요 — PC의 공감 도우미(확장)를 쓰거나, 저장소 자동 수집(시크릿 SCHOOLINFO_KEY)을 켜 주세요.')}
async function siFetch(key){var y0=new Date().getFullYear();for(var yr=y0;yr>=y0-1;yr--){var s={},n=0;for(var k of ['02','03','04','05']){var u='https://www.schoolinfo.go.kr/openApi.do?apiKey='+encodeURIComponent(key)+'&apiType=62&pbanYr='+yr+'&schulKndCode='+k+'&sidoCode=51&sggCode=51130';var L=siList(await siGet(u));n+=L.length;Object.assign(s,siParse(L))}
    if(n)return {src:'학교알리미 공시(학급별 학생 수)',yr:yr,at:Date.now(),s:s}}throw new Error('학교알리미에서 받은 학교가 없어요(올해·작년)')}
function siLoad(){if(SI.d)return Promise.resolve(SI.d);if(SI.p)return SI.p;SI.p=(async function(){try{var r=await datNet('data/wonju-stu.json','wonju-stu',{cache:'no-cache'});if(r.ok){var j=await r.json();if(j&&j.s&&Object.keys(j.s).length)SI.d=j}}catch(e){}
    if(!SI.d){try{var l=JSON.parse(localStorage.getItem('ed-sistu')||'null');if(l&&l.s)SI.d=l}catch(e){}}SI.p=null;return SI.d})();return SI.p}
function siOf(r){if(r&&r.gw)return r.stu?{stu:r.stu,tsx:1}:null;var d=SI.d;if(!d||!r)return null;return d.s[siNorm(r.name)]||null}
async function siAsk(btn){var k=(localStorage.getItem('ed-sikey')||'').trim();if(!k){k=(prompt('학교알리미 OPEN API 인증키를 넣어 주세요.\n(이 기기에만 저장 — 백업·동기화에 안 들어가요)')||'').trim();if(!k)return;try{localStorage.setItem('ed-sikey',k)}catch(e){}}
  var t=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='받는 중…'}
  try{var d=await siFetch(k);SI.d=d;try{localStorage.setItem('ed-sistu',JSON.stringify(d))}catch(e){}toast('학생 수를 받았어요 — '+Object.keys(d.s).length+'개 학교 ('+d.yr+'년 공시)');if(WJ.sel)wjPanel(WJ.sel)}
  catch(e){toast(e.message||String(e));if(/인증|key/i.test(e.message||''))localStorage.removeItem('ed-sikey')}finally{if(btn&&btn.isConnected){btn.disabled=false;btn.textContent=t}}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-wjsi]');if(b)siAsk(b)});
setTimeout(function(){try{Object.assign(window.__app||{},{siParse:siParse,siList:siList,siLoad:siLoad,siOf:siOf,SI:SI})}catch(e){}},0);

