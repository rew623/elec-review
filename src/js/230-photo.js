/* ===================== v3.0 공사감독: 현장 절차(감리업무 수행지침) · 현장 사진첩(보드판 촬영·현장/날짜 정리·구글 드라이브 자동 올리기) · 기록·보고 ===================== */
ICON.helmet='<path d="M4 16h16"/><path d="M5 16a7 7 0 0 1 14 0"/><path d="M10 9.5V7h4v2.5"/><path d="M3 16v2h18v-2"/>';
ICON.camera='<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>';
/* ---------- 감독 절차(전력시설물 공사감리업무 수행지침 조문 연결) ---------- */
var SUP=[
 {id:'start',t:'착공',d:'착공신고서를 받아 7일 이내 검토·보고',r:['L:sup:제11조'],chk:['시공관리책임자 지정통지서(현장관리조직·안전관리자)','공사 예정공정표(선행·후행 관계, 예정 공정률)','품질관리계획서(자재 투입시기·시험방법·빈도)','공사도급 계약서 사본·산출내역서','공사 시작 전 사진(전경)','현장기술자 경력확인서·자격증 사본','안전관리계획서','작업인원·장비투입 계획서'],log:'착공계'},
 {id:'ready',t:'공사 준비',d:'설계도서 검토, 표지판, 합동회의, 하도급, 현지 여건',r:['L:sup:제8조','L:sup:제10조','L:sup:제12조','L:sup:제13조','L:sup:제15조'],chk:['설계도서 검토(납품본과 현장 여건 차이)','공사표지판 설치','공사관계자 합동회의','하도급 적정성(전기공사업법)','현지 여건조사'],log:'회의록'},
 {id:'plan',t:'시공계획·자재승인',d:'시공계획서·시공상세도, 주요기자재 공급원 승인(반입 7일 전 신청, 7일 이내 승인)',r:['L:sup:제30조','L:sup:제31조','L:sup:제37조','L:sup:제38조'],chk:['시공계획서 검토·확인','시공상세도 승인','주요기자재 공급원 승인(KS·시험성적서·납품실적)','반입 자재 검수(승인 제품과 같은지)'],log:'자재승인'},
 {id:'build',t:'시공·검측',d:'검사 체크리스트로 검측, 매몰 부분은 덮기 전에 사진',r:['L:sup:제33조','L:sup:제34조','L:sup:제23조','L:sup:제32조'],chk:['검측(검사) 요청서·시공기술자 실명부 확인','매몰 배관·접지·배전반 주변 배관 — 덮기 전 사진','공종별 시공 전·중·후 같은 자리 사진','금일 작업실적·계획 확인'],log:'검측'},
 {id:'mgmt',t:'공정·안전·환경',d:'공정 관리, 부진 시 만회대책, 안전관리, 사고 처리',r:['L:sup:제43조','L:sup:제45조','L:sup:제48조','L:sup:제50조','L:sup:제51조'],chk:['공정률 확인(예정 대비)','부진공정 만회대책','안전관리(전기 작업 정전·활선 절차)','환경관리'],log:'점검'},
 {id:'change',t:'실정보고·설계변경',d:'현장상황 보고(육하원칙), 경미한 변경은 우선 시공 후 서면 보고',r:['L:sup:제40조','L:sup:제52조','L:sup:제53조'],chk:['현장상황(실정) 보고 — 육하원칙, 검토의견 첨부','설계변경 개요서·도면·수량산출조서·내역','경미한 변경 범위 확인(전압·변압기·간선규격 등은 경미하지 않음)','물가변동 조정 검토'],log:'실정보고'},
 {id:'gisung',t:'기성',d:'기성부분이 설계도서대로 시공됐는지, 주요 시공 사진 확인',r:['L:sup:제55조','L:sup:제57조'],chk:['기성부분 내역과 시공 일치','자재 규격·품질 시험 실시','지급자재 수불','주요 시공과정 사진 확인'],log:'기성'},
 {id:'done',t:'준공',d:'예비준공검사 → 사용전검사 → 준공검사 → 준공도면·인수인계',r:['L:sup:제60조','L:sup:제57조','L:sup:제61조','L:sup:제63조','L:sup:제64조','L:sup:제23조'],chk:['예비준공검사','사용전검사(전기안전공사) 합격','준공검사(설계도서대로 시공, 가설물 정리)','준공도면 검토·확인(시공 실제와 같은지)','시설물·현장문서 인수인계','공사 사진 디지털 파일 제출(제23조)'],log:'준공'},
 {id:'defect',t:'하자',d:'하자보수 의견, 유지관리',r:['L:sup:제65조','L:sup:제66조'],chk:['하자보수 보증·기간 확인','하자 발생 시 의견 제시'],log:'하자'}
];
var LOG_KINDS=['착공계','회의록','자재승인','검측','점검','실정보고','설계변경','출장보고','기성','준공','하자','기타'];
var LOG_ST=[['in','접수','#2563eb'],['rev','검토 중','#d97706'],['ok','승인·완료','#16a34a'],['back','보완 요청','#dc2626']];
function supOf(p){if(!p.sup)p.sup={chk:{},logs:[],info:{}};return p.sup}
/* ---------- 사진 저장소(IndexedDB) ---------- */
var PHDB={
  db:function(){if(PHDB._d)return PHDB._d;return PHDB._d=new Promise(function(res,rej){var q=indexedDB.open('elec-review-photo',1);q.onupgradeneeded=function(){q.result.createObjectStore('meta',{keyPath:'id'});q.result.createObjectStore('blob')};q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}})},
  tx:function(st,mode,fn){return PHDB.db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(st,mode),r=fn(t);t.oncomplete=function(){res(r&&r.result)};t.onerror=function(){rej(t.error)}})})},
  all:function(){return PHDB.tx(['meta'],'readonly',function(t){return t.objectStore('meta').getAll()}).then(function(v){return v||[]})},
  put:function(m,blob){return PHDB.tx(['meta','blob'],'readwrite',function(t){t.objectStore('meta').put(m);if(blob)t.objectStore('blob').put(blob,m.id)})},
  meta:function(m){return PHDB.tx(['meta'],'readwrite',function(t){t.objectStore('meta').put(m)})},
  blob:function(id){return PHDB.tx(['blob'],'readonly',function(t){return t.objectStore('blob').get(id)})},
  del:function(id){return PHDB.tx(['meta','blob'],'readwrite',function(t){t.objectStore('meta').delete(id);t.objectStore('blob').delete(id);t.objectStore('blob').delete(id+'_o')})}
};
async function phLoad(){try{S.photos=await PHDB.all()}catch(e){S.photos=[]}return S.photos}
function ymd(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
/* ---------- 카메라(보드판) ---------- */
var PH_TAGS=['시공 전','시공 중','시공 후','매몰·은폐(덮기 전)','자재 반입','검측','지적사항','안전','전경'];

/* ---------- 보드판 서식 ---------- */
var BOARDS=[['일반 공사',['공사명','위치','일자','내용','업체명']],['공종 포함',['공사명','공종','위치','내용','일자']],['점검',['점검명','장소','점검일','점검결과','점검자']],['자재 검수',['품명','규격','수량','보관 위치','확인일','확인자']],['하자 보수',['하자 부위','하자 내용','처리일','처리 결과','처리 업체']],['간단형',['위치','내용','일자']],['기성',['공사명','기성 회차','위치','일자','내용','업체명']],['검측',['공사명','공종','검측 구분','위치','내용','일자','입회자']],['안전관리비',['공사명','사용 항목','위치','일자','내용','업체명']]];
var DATE_F=/^(일자|점검일|확인일|처리일)$/,STAGE_BOARD={start:'일반 공사',ready:'일반 공사',plan:'자재 검수',build:'검측',mgmt:'점검',change:'공종 포함',gisung:'기성',done:'일반 공사',defect:'하자 보수'};
function myBoards(){try{return JSON.parse(localStorage.getItem('ed-myboards')||'[]')}catch(e){return []}}
/* 공사명·업체는 늘 고른 현장의 것. 사람이 다르게 적은 값은 그 현장에만(st.pv[사업]), 점검자처럼 사람 이름은 어디서나(st.hv) 기억한다.
   예전에는 '완료'를 누른 때의 값이 서식마다 하나로 남아 다른 현장 사진에 그대로 찍혔다(옛 st.v는 사람 이름만 이어 쓴다) */
var BD_1=/^(위치|장소|내용|하자 부위|하자 내용|보관 위치|점검결과|처리 결과|품명|규격|수량)$/,/* 사진마다 다른 칸: 카메라를 닫으면 잊는다(다음 사진에 묵은 내용이 찍히지 않게) */BD_HM=/^(점검자|확인자|입회자)$/,BD_VN=/^(업체명|처리 업체)$/;
function boardLs(){try{return JSON.parse(localStorage.getItem('ed-board2')||'{}')||{}}catch(e){return {}}}
function boardNm(p){return [edTitle(p),p.name,p.bizName].filter(Boolean)}
/* 이 공사명은 다른 현장의 것인가 → 그 사업 */
function boardOth(v,p){if(!v||p&&boardNm(p).indexOf(v)>=0)return null;return (S.projs||[]).filter(function(q){return q!==p&&boardNm(q).indexOf(v)>=0})[0]||null}
function boardAuto(p){var o={};if(p){o['공사명']=edTitle(p);var n=edVend(p);if(n)o['업체명']=o['처리 업체']=n}return o}
function boardGet(tpl,pj){var st=boardLs(),name=tpl||st.tpl||'일반 공사',T=BOARDS.concat(myBoards().map(function(m){return [m.n,m.f,m.v]})).filter(function(x){return x[0]===name})[0]||BOARDS[0];
  var p=pj===undefined?curProj():pj,A=boardAuto(p),v={},my=Object.assign({},T[2]||{}),q=p&&boardOth(my['공사명'],p);if(q){delete my['공사명'];Object.keys(my).forEach(function(k){if(BD_VN.test(k)&&my[k]===edVend(q))delete my[k]})}
  Object.keys(st.v||{}).forEach(function(t){Object.keys(st.v[t]||{}).forEach(function(k){if(BD_HM.test(k)&&st.v[t][k])v[k]=st.v[t][k]})});[st.hv,A,Object.keys((st.pv||{})[p?p.id:'']||{}).reduce(function(a,k){if(!BD_1.test(k))a[k]=st.pv[p?p.id:''][k];return a},{}),my].forEach(function(o){Object.keys(o||{}).forEach(function(k){if(o[k])v[k]=o[k]})});
  return {tpl:T[0],fields:T[1].slice(),v:v,on:st.on!==false,size:st.size||1,pos:st.pos||'bl',p:p||null}}
function boardSet(b){if(b.past)return;/* 찍어 둔 사진을 고칠 때는 다음 촬영에 남기지 않는다 */var st=boardLs(),A=boardAuto(b.p),o={};st.tpl=b.tpl;st.on=b.on;st.size=b.size;st.pos=b.pos;st.hv=st.hv||{};Object.keys(b.v).forEach(function(k){if(BD_HM.test(k))st.hv[k]=b.v[k];else if(b.v[k]&&b.v[k]!==A[k]&&!DATE_F.test(k)&&!BD_1.test(k))o[k]=b.v[k]});st.pv=st.pv||{};st.pv[b.p?b.p.id:'']=o;delete st.v;ls('ed-board2',JSON.stringify(st))}
function boardRows(b,date){return b.fields.map(function(f){return [f,DATE_F.test(f)?date:(b.v[f]||'')]})}
function drawBoard(g,W,H,b,date,base){
  /* 채워진 칸만 그린다: 장소·내용은 비어 있으면 줄도 안 나오고, 나중에 고칠 때 적으면 생긴다 */var rows=boardRows(b,date).filter(function(r){return String(r[1]||'').trim()});if(!rows.length)return [0,0,0,0];var s=(base||Math.max(W,H))/1500*(b.size||1),fs=Math.round(15*s),rh=Math.round(fs*1.75);g.font='600 '+fs+'px Pretendard,sans-serif';var c1=Math.round(Math.max.apply(0,rows.map(function(r){return g.measureText(r[0]).width}))+fs*1.2);g.font=fs+'px Pretendard,sans-serif';
  var c2=Math.round(Math.min(W*0.42,Math.max(fs*7,Math.max.apply(0,rows.map(function(r){return g.measureText(r[1]||'').width}))+fs*1.2))),x=Math.round(W*0.012),y=H-rows.length*rh-Math.round(H*0.015);if(/r/.test(b.pos||''))x=W-(c1+c2)-Math.round(W*0.012);if(/^t/.test(b.pos||''))y=Math.round(H*0.015);
  g.fillStyle='#fff';g.fillRect(x,y,c1+c2,rh*rows.length);g.strokeStyle='#111';g.lineWidth=Math.max(1,s*1.4);g.textBaseline='middle';
  rows.forEach(function(r,i){var yy=y+i*rh;g.strokeRect(x,yy,c1,rh);g.strokeRect(x+c1,yy,c2,rh);g.fillStyle='#111';g.font='600 '+fs+'px Pretendard,sans-serif';g.textAlign='center';g.fillText(r[0],x+c1/2,yy+rh/2);g.textAlign='left';g.font=fs+'px Pretendard,sans-serif';var t=String(r[1]||'');while(t&&g.measureText(t).width>c2-fs*0.8)t=t.slice(0,-1);g.fillText(t,x+c1+fs*0.4,yy+rh/2)});
  g.textAlign='start';g.textBaseline='alphabetic';return [x,y,c1+c2,rh*rows.length];
}
function boardEditor(b,done){if($('bvX'))return;/* 빨리 두 번 누르면 두 겹으로 열려 뒤 것이 안 닫혔다 */
  var ov=document.createElement('div');ov.className='esheet';ov.style.zIndex=80;
  function paint(){var my=myBoards(),h='<div class="es-head"><div><b>보드판</b><div class="mini">공사명·업체·일자는 저절로 들어가요. 빈 칸은 사진에 안 나오고, 찍은 뒤에 적어도 돼요.</div></div><button type="button" id="bvX">완료</button></div>';
    h+='<label class="exp"><input type="checkbox" id="bvOn"'+(b.on?' checked':'')+'> 사진에 보드판 넣기</label>';
    h+='<table class="bd-tbl">'+boardRows(b,ymd().replace(/-/g,'.')).map(function(r){return '<tr><th>'+esc(r[0])+'</th><td>'+(DATE_F.test(r[0])?esc(r[1]):'<input type="text" data-bf="'+esc(r[0])+'" value="'+esc(r[1])+'">')+'</td></tr>'}).join('')+'</table>';
    h+='<div class="ov-row"><span>크기</span><input type="range" id="bvSz" min="50" max="220" step="10" value="'+Math.round((b.size||1)*100)+'"><b id="bvSzV" style="width:44px;text-align:right">'+Math.round((b.size||1)*100)+'%</b></div><div class="ov-row"><span>자리</span><div class="seg">'+[['tl','↖ 왼쪽 위'],['tr','↗ 오른쪽 위'],['bl','↙ 왼쪽 아래'],['br','↘ 오른쪽 아래']].map(function(x){return '<button type="button" data-bp="'+x[0]+'" aria-pressed="'+((b.pos||'bl')===x[0])+'">'+x[1]+'</button>'}).join('')+'</div></div>';
    h+='<div class="es-sec"><h4>서식</h4><div class="seg wrapseg">'+BOARDS.map(function(x){return '<button type="button" data-bt="'+esc(x[0])+'" aria-pressed="'+(b.tpl===x[0])+'">'+esc(x[0])+'</button>'}).join('')+'</div>'+(my.length?'<h4 style="margin-top:8px">내 보드판</h4><div class="seg wrapseg">'+my.map(function(x){return '<button type="button" data-bt="'+esc(x.n)+'" aria-pressed="'+(b.tpl===x.n)+'">'+esc(x.n)+'</button>'}).join('')+'</div>':'')+'</div>';
    h+='<div class="g3 mk-act"><button type="button" id="bvSave">내 보드판으로 저장</button>'+(my.some(function(x){return x.n===b.tpl})?'<button type="button" id="bvDel">이 보드판 지우기</button>':'')+'</div><div class="mini">보드판을 넣고 찍은 사진은 원본과 쌍으로 저장돼요.</div>';
    ov.innerHTML='<div class="es-box">'+h+'</div>';
    $('bvX').addEventListener('click',function(){boardSet(b);ov.remove();done&&done()});
    $('bvOn').addEventListener('change',function(e){b.on=e.target.checked});
    $('bvSz').addEventListener('input',function(e){b.size=e.target.value/100;$('bvSzV').textContent=e.target.value+'%';done&&done()});
    ov.querySelectorAll('[data-bp]').forEach(function(x){x.addEventListener('click',function(){b.pos=x.dataset.bp;ov.querySelectorAll('[data-bp]').forEach(function(y){y.setAttribute('aria-pressed',y===x)});done&&done()})});
    ov.querySelectorAll('[data-bt]').forEach(function(x){x.addEventListener('click',function(){boardSet(b);var nb=boardGet(x.dataset.bt,b.p),ov0=b.v;b.tpl=nb.tpl;b.fields=nb.fields;b.v=nb.v;/* 적던 값은 서식을 바꿔도 이어진다 */Object.keys(ov0).forEach(function(k){if(ov0[k]&&(b.past||!nb.v[k]))b.v[k]=ov0[k]});paint()})});
    ov.querySelectorAll('[data-bf]').forEach(function(x){x.addEventListener('input',function(){b.v[x.dataset.bf]=x.value})});
    $('bvSave').addEventListener('click',function(){var n=prompt('내 보드판 이름(예: ○○초 1층 검측)',b.tpl);if(!n)return;var my=myBoards().filter(function(x){return x.n!==n});var A=boardAuto(b.p),sv={};Object.keys(b.v).forEach(function(k){if(b.v[k]&&b.v[k]!==A[k])sv[k]=b.v[k]});/* 공사명·업체는 현장을 따라가게 두고 나머지만 */my.push({n:n.trim(),f:b.fields,v:sv});try{localStorage.setItem('ed-myboards',JSON.stringify(my))}catch(e){}b.tpl=n.trim();paint();toast('내 보드판에 저장했어요.')});
    var dl=$('bvDel');if(dl)dl.addEventListener('click',function(){try{localStorage.setItem('ed-myboards',JSON.stringify(myBoards().filter(function(x){return x.n!==b.tpl})))}catch(e){}var nb=boardGet('일반 공사',b.p);b.tpl=nb.tpl;b.fields=nb.fields;b.v=nb.v;paint()});
  }
  document.body.appendChild(ov);paint();
}
async function photoSave(canvas,orig,b,tags){
  var p=curProj(),id=Date.now().toString(36)+Math.random().toString(36).slice(2,5),d=new Date(),blob=await new Promise(function(r){canvas.toBlob(r,'image/jpeg',0.9)}),ob=orig?await new Promise(function(r){orig.toBlob(r,'image/jpeg',0.9)}):null;
  var t=document.createElement('canvas'),k=320/Math.max(canvas.width,canvas.height);t.width=Math.round(canvas.width*k);t.height=Math.round(canvas.height*k);t.getContext('2d').drawImage(canvas,0,0,t.width,t.height);
  var bd=b.on?boardRows(b,ymd(d).replace(/-/g,'.')):[],g=function(k2){var r=bd.filter(function(x){return x[0]===k2})[0];return r?r[1]:''};
  var m={id:id,pid:p?p.id:'',pname:p?p.name:'미분류',date:ymd(d),ts:d.getTime(),tpl:b.on?b.tpl:'',board:bd,loc:g('위치')||g('장소')||g('하자 부위')||g('보관 위치'),work:g('내용')||g('점검결과')||g('하자 내용')||g('품명'),vendor:g('업체명')||g('처리 업체'),tags:tags||[],th:t.toDataURL('image/jpeg',0.7),w:canvas.width,h:canvas.height,orig:!!ob,synced:false};if(b.on){m.bz=b.size||1;m.bp=b.pos||'bl'}
  await PHDB.put(m,blob);if(ob)await PHDB.tx(['blob'],'readwrite',function(tx){tx.objectStore('blob').put(ob,id+'_o')});(S.photos||(S.photos=[])).push(m);syncKick();return m;
}
/* ---------- 카메라 v2: 플래시·전후면·렌즈·줌·해상도·타이머·격자·타임스탬프·워터마크·위치·셔터음·촬영 방식·풀 프레임·초점·동영상 ---------- */
function camCfg(){var d={sound:true,geo:false,stamp:false,wm:'',grid:false,res:'max',timer:0,mode:'focus',full:true,flash:'off',facing:'environment',dev:''};try{return Object.assign(d,JSON.parse(localStorage.getItem('ed-cam')||'{}'))}catch(e){return d}}
function camSave(c){try{localStorage.setItem('ed-cam',JSON.stringify(c))}catch(e){}}
var CAM_RES=[['max','최대 해상도',0,0],['12','12MP · 4:3',4000,3000],['8','8MP · 4:3',3264,2448],['4k','8.3MP · 16:9',3840,2160],['3','3MP · 4:3 (용량 작게)',2048,1536],['fhd','1080p · 16:9',1920,1080]];
var shutterCtx=null;
function shutterSound(){try{shutterCtx=shutterCtx||new (window.AudioContext||window.webkitAudioContext)();var c=shutterCtx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type='square';o.frequency.setValueAtTime(1800,t);o.frequency.exponentialRampToValueAtTime(300,t+0.06);g.gain.setValueAtTime(0.18,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.08);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+0.09)}catch(e){}}
function stampDraw(g,W,H,cfg,when,geo,base){var s=(base||Math.max(W,H))/1500,fs=Math.round(16*s);g.save();g.font='600 '+fs+'px Pretendard,sans-serif';g.textBaseline='bottom';g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=4*s;g.fillStyle='#ffd24a';
  var lines=[];if(cfg.stamp){var d=when||new Date();lines.push(ymd(d).replace(/-/g,'.')+' '+d.toTimeString().slice(0,5))}if(cfg.stamp&&geo)lines.push(geo.lat.toFixed(5)+', '+geo.lng.toFixed(5));
  lines.reverse().forEach(function(t,i){g.textAlign='right';g.fillText(t,W-fs*0.8,H-fs*0.6-i*fs*1.3)});
  if(cfg.wm){g.font='700 '+Math.round(fs*2.2)+'px Pretendard,sans-serif';g.globalAlpha=0.28;g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(cfg.wm,W/2,H/2)}g.restore()}
async function openCamera(stage){
  closeSheet();var b=boardGet(typeof stage==='string'?STAGE_BOARD[stage]:null),cfg=camCfg(),tags=[],ov=document.createElement('div');ov.className='cam';
  ov.innerHTML='<div class="cam-top"><select id="camProj" class="ovsel">'+pjOpts((curProj()||{}).id)+(S.projs&&S.projs.length?'':'<option value="">현장 없음(미분류)</option>')+'</select>'+
   '<button type="button" class="cam-ic" id="camFl" aria-label="플래시"></button><button type="button" class="cam-ic" id="camFlip" aria-label="앞뒤 카메라"><svg class="ico" viewBox="0 0 24 24"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><path d="M9 13a3 3 0 0 1 5.2-2M15 13a3 3 0 0 1-5.2 2M14 9.5v1.7h-1.7M10 16.5v-1.7h1.7"/></svg></button><button type="button" class="cam-ic" id="camMore" aria-label="설정"><svg class="ico" viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/></svg></button><button type="button" class="cam-ic" id="camX" aria-label="닫기">✕</button></div>'+
   '<div class="cam-view" id="camBox"><video id="camV" playsinline muted autoplay></video><canvas id="camO"></canvas><div class="cam-grid" id="camGrid" hidden></div><div class="cam-focus" id="camFoc" hidden></div><div class="cam-count" id="camCnt" hidden></div><div class="cam-rec" id="camRec" hidden>● REC <span></span></div></div>'+
   '<div class="cam-zoom" id="camZ"></div><div class="cam-mode seg"><button type="button" data-cm="photo" aria-pressed="true">사진</button><button type="button" data-cm="video" aria-pressed="false">동영상</button></div>'+
   '<div class="cam-tags">'+PH_TAGS.map(function(t){return '<button type="button" data-tg="'+esc(t)+'">'+esc(t)+'</button>'}).join('')+'</div>'+
   '<div class="cam-bot"><button type="button" id="camEd">보드판<br><small id="camBdN"></small></button><button type="button" id="camShot" class="cam-shot" aria-label="촬영"></button><label class="cam-gal">사진 가져오기<input type="file" id="camIn" accept="image/*" multiple hidden></label></div><div class="cam-msg" id="camMsg"></div>';
  document.body.appendChild(ov);var V=$('camV'),O=$('camO'),BR=null/* 화면에 그린 보드판 자리 */,stream=null,track=null,cap=null,pcaps=null,tcaps={},geo=null,mode='photo',rec=null,recChunks=[],recT=0,zoom=1;
  function msg(t){var m=$('camMsg');if(m)m.textContent=t;else if(!/닫음/.test(t))toast(t)}
  function close(){if(rec&&rec.state==='recording')rec.stop();if(stream)stream.getTracks().forEach(function(t){t.stop()});window.removeEventListener('resize',overlay);ov.remove();S.m3dClose=null;if(S.tab==='photo')renderPhoto()}
  S.m3dClose=close;$('camX').addEventListener('click',close);
  function rect(){var r=V.getBoundingClientRect(),vw=V.videoWidth||r.width,vh=V.videoHeight||r.height,k=cfg.full?Math.max(r.width/vw,r.height/vh):Math.min(r.width/vw,r.height/vh);return {r:r,dw:vw*k,dh:vh*k}}
  /* 화면에 실제로 보이는 사진 영역(0~1) — 풀 프레임(cover)이면 위아래나 양옆이 잘려 보이므로 보드판을 그 안에 둔다 */
  function vis(){var R=rect(),r=R.r;if(!cfg.full)return {x:0,y:0,w:1,h:1};var vw=Math.min(r.width,R.dw)/R.dw,vh=Math.min(r.height,R.dh)/R.dh;return {x:(1-vw)/2,y:(1-vh)/2,w:vw,h:vh}}
  function overlay(){if(!ov.isConnected)return;var R=rect(),r=R.r,F=vis();O.width=r.width;O.height=r.height;var g=O.getContext('2d');g.clearRect(0,0,O.width,O.height);g.save();g.beginPath();g.rect(0,0,r.width,r.height);g.clip();g.translate((r.width-R.dw)/2+F.x*R.dw,(r.height-R.dh)/2+F.y*R.dh);
    var base=Math.max(R.dw,R.dh);BR=null;if(b.on&&mode==='photo'){BR=drawBoard(g,F.w*R.dw,F.h*R.dh,b,ymd().replace(/-/g,'.'),base);BR[0]+=(r.width-R.dw)/2+F.x*R.dw;BR[1]+=(r.height-R.dh)/2+F.y*R.dh}stampDraw(g,F.w*R.dw,F.h*R.dh,cfg,null,geo,base);g.restore();
    V.style.objectFit=cfg.full?'cover':'contain';$('camGrid').hidden=!cfg.grid;$('camBdN').textContent=b.on?b.tpl:'끔';
    var FB='<path d="M13 3 6 13h5l-1 8 7-10h-5z"/>';$('camFl').innerHTML='<svg class="ico" viewBox="0 0 24 24">'+({off:FB+'<path d="M4 4l16 16"/>',auto:FB+'<path d="M17 21l2-5 2 5M17.7 19.5h2.6"/>',on:FB,torch:'<path d="M8 3h8l-1 5H9zM9 8h6v13H9zM12 12v3"/>'}[cfg.flash]||FB)+'</svg>';$('camFl').setAttribute('aria-label','플래시: '+{off:'끔',auto:'자동',on:'켬',torch:'손전등'}[cfg.flash])}
  async function start(){
    if(stream)stream.getTracks().forEach(function(t){t.stop()});cap=null;pcaps=null;
    var res=CAM_RES.filter(function(x){return x[0]===cfg.res})[0]||CAM_RES[0],vc={width:{ideal:res[2]||4096},height:{ideal:res[3]||3072}};
    if(cfg.dev)vc.deviceId={exact:cfg.dev};else vc.facingMode={ideal:cfg.facing};
    try{stream=await navigator.mediaDevices.getUserMedia({video:vc,audio:false})}catch(e){try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:cfg.facing}},audio:false})}catch(e2){msg('카메라를 열 수 없어요(권한 확인). ‘사진 가져오기’로 넣을 수 있어요.');overlay();return}}
    if(!ov.isConnected){stream.getTracks().forEach(function(t){t.stop()});return}/* 켜는 사이에 닫았으면 카메라를 바로 끈다 */
    V.srcObject=stream;try{await V.play()}catch(e){}track=stream.getVideoTracks()[0];tcaps=track.getCapabilities?track.getCapabilities():{};
    if(window.ImageCapture)try{cap=new ImageCapture(track);pcaps=await cap.getPhotoCapabilities()}catch(e){}
    if(!ov.isConnected){stream.getTracks().forEach(function(t){t.stop()});return}zoomUI();applyFlash();setTimeout(overlay,250)}
  function zoomUI(){var z=tcaps.zoom,box=$('camZ');if(!z||!(z.max>z.min)){box.innerHTML='';return}zoom=(track.getSettings&&track.getSettings().zoom)||1;var opts=[z.min,1,2,5,10].filter(function(v,i,a){return v>=z.min&&v<=z.max&&a.indexOf(v)===i}).sort(function(a,b){return a-b});
    box.innerHTML=opts.map(function(v){return '<button type="button" data-z="'+v+'" aria-pressed="'+(Math.abs(zoom-v)<0.05)+'">'+(Math.round(v*10)/10)+'×</button>'}).join('');
    box.querySelectorAll('[data-z]').forEach(function(x){x.addEventListener('click',function(){setZoom(+x.dataset.z)})})}
  function setZoom(v){var z=tcaps.zoom;if(!z)return;zoom=Math.max(z.min,Math.min(z.max,v));track.applyConstraints({advanced:[{zoom:zoom}]}).catch(function(){});$('camZ').querySelectorAll('[data-z]').forEach(function(x){x.setAttribute('aria-pressed',Math.abs(zoom-(+x.dataset.z))<0.05)})}
  function applyFlash(){if(!track)return;if(tcaps.torch)track.applyConstraints({advanced:[{torch:cfg.flash==='torch'}]}).catch(function(){})}
  try{if(cfg.geo&&navigator.geolocation)navigator.geolocation.getCurrentPosition(function(p){geo={lat:p.coords.latitude,lng:p.coords.longitude};overlay()},function(){},{enableHighAccuracy:true,timeout:8000})}catch(e){}
  $('camFl').addEventListener('click',function(){var L=['off','auto','on'];if(tcaps.torch)L.push('torch');cfg.flash=L[(L.indexOf(cfg.flash)+1)%L.length];camSave(cfg);applyFlash();overlay()});
  $('camFlip').addEventListener('click',function(){cfg.facing=cfg.facing==='user'?'environment':'user';cfg.dev='';camSave(cfg);start()});
  $('camProj').addEventListener('change',function(e){var p=(S.projs||[]).filter(function(x){return x.id===e.target.value})[0];if(p){S.cur={p:p.id,r:(p.revs[p.revs.length-1]||{}).id||null};try{localStorage.setItem('ed-cur',JSON.stringify(S.cur))}catch(x){}var nb=boardGet(b.tpl);b.v=nb.v;b.p=nb.p;overlay()}});
  $('camEd').addEventListener('click',function(){boardEditor(b,overlay)});
  ov.querySelectorAll('[data-tg]').forEach(function(x){x.addEventListener('click',function(){var t=x.dataset.tg,i=tags.indexOf(t);if(i<0)tags.push(t);else tags.splice(i,1);x.setAttribute('aria-pressed',i<0)})});
  ov.querySelectorAll('[data-cm]').forEach(function(x){x.addEventListener('click',function(){if(rec&&rec.state==='recording')return;mode=x.dataset.cm;ov.querySelectorAll('[data-cm]').forEach(function(y){y.setAttribute('aria-pressed',y===x)});$('camShot').classList.toggle('vid',mode==='video');overlay()})});
  /* 화면 눌러 초점, 두 손가락 확대 */
  var P={},pd=null;$('camBox').addEventListener('pointerdown',function(e){P[e.pointerId]={x:e.clientX,y:e.clientY,t:Date.now()};var k=Object.keys(P);if(k.length===2){var a=P[k[0]],c=P[k[1]];pd={d:Math.hypot(a.x-c.x,a.y-c.y),z:zoom}}});
  $('camBox').addEventListener('pointermove',function(e){if(!P[e.pointerId])return;P[e.pointerId].x=e.clientX;P[e.pointerId].y=e.clientY;var k=Object.keys(P);if(k.length===2&&pd){var a=P[k[0]],c=P[k[1]];setZoom(pd.z*Math.hypot(a.x-c.x,a.y-c.y)/pd.d)}});
  $('camBox').addEventListener('pointerup',function(e){var p=P[e.pointerId];delete P[e.pointerId];if(Object.keys(P).length<2)pd=null;if(!p||pd||Date.now()-p.t>400)return;var r=$('camBox').getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,f=$('camFoc'),bx=e.clientX-r.left,by=e.clientY-r.top;/* 보드판 그림을 누르면 바로 고치기 */if(BR&&bx>BR[0]-6&&bx<BR[0]+BR[2]+6&&by>BR[1]-6&&by<BR[1]+BR[3]+6){setTimeout(function(){boardEditor(b,overlay)},0);return}f.style.left=(x*100)+'%';f.style.top=(y*100)+'%';f.hidden=false;f.classList.remove('on');void f.offsetWidth;f.classList.add('on');setTimeout(function(){f.hidden=true},900);
    if(track&&tcaps.focusMode)track.applyConstraints({advanced:[{pointsOfInterest:[{x:x,y:y}],focusMode:(tcaps.focusMode.indexOf('single-shot')>=0?'single-shot':'continuous')}]}).catch(function(){})});
  async function finish(img,w,h,when,F){F=F||{x:0,y:0,w:1,h:1};var base=Math.max(w,h),o=document.createElement('canvas');o.width=w;o.height=h;var og=o.getContext('2d');og.drawImage(img,0,0,w,h);og.save();og.translate(F.x*w,F.y*h);stampDraw(og,F.w*w,F.h*h,cfg,when,geo,base);og.restore();var c=o;if(b.on){c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');g.drawImage(o,0,0);g.save();g.translate(F.x*w,F.y*h);drawBoard(g,F.w*w,F.h*h,b,ymd(when).replace(/-/g,'.'),base);g.restore()}var m=await photoSave(c,b.on?o:null,b,tags.slice());if(geo){m.geo=geo}if(b.on&&(F.x||F.y||F.w!==1||F.h!==1))m.bf=F;if(when&&when.getTime){m.date=ymd(when);m.ts=when.getTime()}await PHDB.meta(m);return m}
  async function snap(){var res=CAM_RES.filter(function(x){return x[0]===cfg.res})[0]||CAM_RES[0],bmp=null;
    if(cfg.mode==='focus'&&cap&&cap.takePhoto){try{var ps={};if(pcaps&&pcaps.fillLightMode&&cfg.flash!=='torch'&&pcaps.fillLightMode.indexOf(cfg.flash)>=0)ps.fillLightMode=cfg.flash;if(pcaps&&pcaps.imageWidth){var mw=pcaps.imageWidth.max;ps.imageWidth=res[2]?Math.min(res[2],mw):mw;if(res[3]&&pcaps.imageHeight)ps.imageHeight=Math.min(res[3],pcaps.imageHeight.max)}bmp=await createImageBitmap(await cap.takePhoto(ps))}catch(e){bmp=null}}
    if(!bmp)bmp=V;var w=bmp.videoWidth||bmp.width,h=bmp.videoHeight||bmp.height;
    if(res[2]&&Math.max(w,h)>Math.max(res[2],res[3])*1.05){var k=Math.max(res[2],res[3])/Math.max(w,h);w=Math.round(w*k);h=Math.round(h*k)}
    if(cfg.sound)shutterSound();ov.classList.add('flash');setTimeout(function(){ov.classList.remove('flash')},120);
    var m=await finish(bmp,w,h,new Date(),vis());msg('저장했어요 · '+m.w+'×'+m.h+' · 오늘 '+(S.photos||[]).filter(function(x){return x.date===ymd()}).length+'장'+(syncOn()?' · 올리는 중':''))}
  async function countdown(n){var c=$('camCnt');c.hidden=false;for(var i=n;i>0;i--){if(!ov.isConnected)throw new Error('닫음');c.textContent=i;await new Promise(function(r){setTimeout(r,1000)})}c.hidden=true}
  async function recToggle(){if(rec&&rec.state==='recording'){rec.stop();return}if(!window.MediaRecorder){toast('이 브라우저는 동영상 녹화를 지원하지 않아요.');return}
    var mt=['video/mp4','video/webm;codecs=vp9','video/webm'].filter(function(t){return MediaRecorder.isTypeSupported(t)})[0]||'';recChunks=[];rec=new MediaRecorder(stream,mt?{mimeType:mt}:{});rec.ondataavailable=function(e){if(e.data.size)recChunks.push(e.data)};
    rec.onstop=async function(){clearInterval(recT);if(ov.isConnected){$('camRec').hidden=true;$('camShot').classList.remove('recording')}var bl=new Blob(recChunks,{type:rec.mimeType||'video/webm'}),p=curProj(),d=new Date(),id=Date.now().toString(36)+'v',t=document.createElement('canvas'),k=320/Math.max(V.videoWidth,V.videoHeight);t.width=Math.round(V.videoWidth*k);t.height=Math.round(V.videoHeight*k);t.getContext('2d').drawImage(V,0,0,t.width,t.height);
      var m={id:id,pid:p?p.id:'',pname:p?p.name:'미분류',date:ymd(d),ts:d.getTime(),tpl:'',board:[],loc:b.v['위치']||'',work:b.v['내용']||'',vendor:b.v['업체명']||'',tags:tags.slice(),th:t.toDataURL('image/jpeg',0.7),w:V.videoWidth,h:V.videoHeight,video:true,mime:bl.type,synced:false,geo:geo};
      await PHDB.put(m,bl);(S.photos||(S.photos=[])).push(m);syncKick();msg('동영상을 저장했어요 · '+(bl.size/1048576).toFixed(1)+'MB')};
    rec.start(1000);var t0=Date.now();$('camRec').hidden=false;$('camShot').classList.add('recording');recT=setInterval(function(){var s=Math.round((Date.now()-t0)/1000);$('camRec').querySelector('span').textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2)},500)}
  $('camShot').addEventListener('click',async function(){if(!stream)return;if(mode==='video'){recToggle();return}var bt=$('camShot');bt.disabled=true;try{if(cfg.timer)await countdown(cfg.timer);await snap()}catch(e){msg('저장 실패: '+(e&&e.message||e))}bt.disabled=false});
  $('camIn').addEventListener('change',async function(e){var fs=[].slice.call(e.target.files);for(var i=0;i<fs.length;i++){var bm=await createImageBitmap(fs[i]);await finish(bm,bm.width,bm.height,new Date(fs[i].lastModified||Date.now()))}msg(fs.length+'장을 가져왔어요.')});
  /* 설정 */
  $('camMore').addEventListener('click',async function(){var devs=[];try{devs=(await navigator.mediaDevices.enumerateDevices()).filter(function(d){return d.kind==='videoinput'})}catch(e){}
    var st=track&&track.getSettings?track.getSettings():{},sh=document.createElement('div');sh.className='cam-set';
    function row(k,l,v){return '<button type="button" class="cs-r" data-cs="'+k+'"><span>'+l+'</span><b>'+v+'</b></button>'}
    function tog(k,l){return '<label class="cs-r"><span>'+l+'</span><input type="checkbox" data-ct="'+k+'"'+(cfg[k]?' checked':'')+'></label>'}
    function paint(){var rs=CAM_RES.filter(function(x){return x[0]===cfg.res})[0];sh.innerHTML='<div class="cs-box"><div class="cs-h"><b>카메라 설정</b><button type="button" data-cs="x">완료</button></div>'+
      tog('sound','셔터 소리')+tog('geo','위치 정보 저장')+row('board','보드판',b.on?esc(b.tpl):'끔')+tog('stamp','타임스탬프(날짜·시각'+(cfg.geo?'·좌표':'')+')')+row('wm','워터마크',cfg.wm?esc(cfg.wm):'끔')+tog('grid','격자')+
      row('res','해상도',rs?rs[1]:'최대')+row('timer','타이머',cfg.timer?cfg.timer+'초':'끔')+row('mode','촬영 방식',cfg.mode==='focus'?'초점·화질 우선':'속도 우선')+tog('full','풀 프레임(화면 꽉 차게)')+
      (devs.length>1?row('dev','렌즈(카메라)',esc(((devs.filter(function(d){return d.deviceId===(cfg.dev||st.deviceId)})[0]||{}).label||'기본').slice(0,24))):'')+
      '<div class="mini" style="padding:8px 4px">지금: '+(st.width||'?')+'×'+(st.height||'?')+' 미리보기'+(pcaps&&pcaps.imageWidth?' · 사진 최대 '+pcaps.imageWidth.max+'px':'')+(tcaps.zoom?' · 줌 '+tcaps.zoom.min+'~'+tcaps.zoom.max+'×':'')+'</div></div>';
      sh.querySelectorAll('[data-ct]').forEach(function(x){x.addEventListener('change',function(){cfg[x.dataset.ct]=x.checked;camSave(cfg);if(x.dataset.ct==='geo'&&x.checked&&navigator.geolocation)navigator.geolocation.getCurrentPosition(function(p){geo={lat:p.coords.latitude,lng:p.coords.longitude};overlay()},function(){toast('위치 권한을 허용해 주세요.')});overlay();paint()})});
      sh.querySelectorAll('[data-cs]').forEach(function(x){x.addEventListener('click',function(){var k=x.dataset.cs;
        if(k==='x'){sh.remove();return}
        if(k==='board'){boardEditor(b,function(){overlay();paint()});return}
        if(k==='wm'){var v=prompt('워터마크 글자(비우면 끔)',cfg.wm||'');if(v!=null){cfg.wm=v.trim();camSave(cfg);overlay();paint()}return}
        var opts=k==='res'?CAM_RES.map(function(r){return [r[0],r[1]]}):k==='timer'?[[0,'끔'],[3,'3초'],[10,'10초']]:k==='mode'?[['focus','초점·화질 우선(느림)'],['speed','속도 우선(빠름, 화면 그대로)']]:devs.map(function(d,i){return [d.deviceId,d.label||('카메라 '+(i+1))]});
        var cur=k==='dev'?(cfg.dev||st.deviceId):cfg[k],pk=document.createElement('div');pk.className='cs-pick';pk.innerHTML='<div class="cs-box"><div class="cs-h"><b>'+x.querySelector('span').textContent+'</b></div>'+opts.map(function(o){return '<button type="button" class="cs-r" data-v="'+esc(String(o[0]))+'"><span>'+esc(o[1])+'</span><b>'+(String(o[0])===String(cur)?'✓':'')+'</b></button>'}).join('')+'</div>';sh.appendChild(pk);
        pk.addEventListener('click',function(e){if(e.target===pk)pk.remove()});
        pk.querySelectorAll('[data-v]').forEach(function(o){o.addEventListener('click',function(){var v=o.dataset.v;cfg[k]=k==='timer'?+v:v;camSave(cfg);pk.remove();if(k==='res'||k==='dev')start();paint()})})})});
    }
    ov.appendChild(sh);paint();sh.addEventListener('click',function(e){if(e.target===sh)sh.remove()})});
  /* 단추를 다 살린 뒤에 카메라를 켠다: 켜지는 데 오래 걸려도(권한 창·느린 폰) 현장·보드판·가져오기는 눌린다 */overlay();await start();
}
/* ---------- 구글 드라이브 자동 올리기(drive.file 권한: 이 앱이 만든 파일만) ---------- */
var GIS_URL='https://accounts.google.com/gsi/client';
function gcid(){try{return localStorage.getItem('ed-gcid')||''}catch(e){return ''}}
function syncOn(){return !!(S.gtok&&S.gtok.exp>Date.now())}
function loadGis(){return window.google&&google.accounts?Promise.resolve():new Promise(function(ok,no){var s=document.createElement('script');s.src=GIS_URL;s.onload=ok;s.onerror=function(){no(new Error('구글 로그인 모듈을 불러오지 못했어요.'))};document.head.appendChild(s)})}
async function gConnect(){return gLink()}
/* 구글이 잠깐 쉬라고 하면(너무 빠름·서버 바쁨) 조금 기다렸다 다시 — 새로 만드는 요청(POST)은 두 개가 생길 수 있어 서버 오류 때는 다시 하지 않는다 */
async function gApi(url,opt,n){opt=opt||{};n=n||0;opt.headers=Object.assign({},opt.headers||{},{Authorization:'Bearer '+S.gtok.t});var r=await fetch(url,opt);if(r.ok)return r.json();var t=(await r.text().catch(function(){return ''})).replace(/\s+/g,' ');
  if(n<4&&(r.status===429||r.status===403&&/rate ?limit/i.test(t))||n<2&&r.status>=500&&opt.method!=='POST'){await new Promise(function(k){setTimeout(k,600*Math.pow(2,n)+Math.random()*300)});return gApi(url,opt,n+1)}
  throw new Error('드라이브 '+r.status+' '+t.slice(0,140))}
var GFOLD={};
var GFP={},GDUP={},GDE={};/* 만드는 중 · 겹친 폴더 · 비었을지 모를 폴더 */
async function gFolder(name,parent){var k=(parent||'root')+'/'+name;if(GFOLD[k])return GFOLD[k];if(GFP[k])return GFP[k];return GFP[k]=(async function(){try{var q="mimeType='application/vnd.google-apps.folder' and trashed=false and name='"+name.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"' and '"+(parent||'root')+"' in parents";
  var L=await gApi('https://www.googleapis.com/drive/v3/files?orderBy=createdTime&fields=files(id,createdTime)&q='+encodeURIComponent(q));if(L.files&&L.files[0]){L.files.slice(1).forEach(function(x){GDUP[x.id]=L.files[0].id});return GFOLD[k]=L.files[0].id}
  var c=await gApi('https://www.googleapis.com/drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name,mimeType:'application/vnd.google-apps.folder',parents:[parent||'root']})});
  /* 그 사이 다른 기기가 먼저 만들었으면 그쪽을 쓰고 방금 만든 빈 것은 치운다 */
  try{L=await gApi('https://www.googleapis.com/drive/v3/files?orderBy=createdTime&fields=files(id,createdTime)&q='+encodeURIComponent(q));if(L.files&&L.files[0]&&L.files[0].id!==c.id&&L.files.some(function(x){return x.id===c.id})){trG(c.id,true).catch(function(){});c=L.files[0]}}catch(e){}
  return GFOLD[k]=c.id}finally{delete GFP[k]}})()}
async function gUpload(m){var f=await gDir(phPath(m)),nm=gPhName(m),raw=nm.replace(/\.jpg$/,'_원본.jpg');
  if(m.gid){try{await gMove(m.gid,nm,f);if(m.gido)await gMove(m.gido,raw,await gFolder(FP_RAW,f));m.synced=true;m.gp=fpKey(phPath(m));await PHDB.meta(m);return}catch(e){if(!/404/.test(e.message))throw e;m.gid=null}}
  var blob=await PHDB.blob(m.id);if(!blob)return;var r=await gUp({name:nm,parents:[f],description:[m.pname,m.loc,m.work,m.vendor].filter(Boolean).join(' / ')},blob);
  if(m.orig){var ob=await PHDB.blob(m.id+'_o');if(ob){var r2=await gUp({name:raw,parents:[await gFolder(FP_RAW,f)]},ob);m.gido=r2.id}}
  m.synced=true;m.gid=r.id;m.gp=fpKey(phPath(m));await PHDB.meta(m)}
var syncing=false;
async function syncKick(){if(syncing||!syncOn()||!navigator.onLine)return;syncing=true;try{var L=(S.photos||[]).filter(function(m){return !m.synced||m.gid&&m.gp!==fpKey(phPath(m))}).sort(function(a,b){return a.ts-b.ts});for(var i=0;i<L.length&&syncOn();i++){try{await gUpload(L[i])}catch(e){if(e.skip)continue;if(SY.upE!==e.message||Date.now()-SY.upT>6e5){SY.upE=e.message;SY.upT=Date.now();toast('사진 올리기 실패: '+e.message+' (다음에 다시 해요)',4000)}if(/404/.test(e.message))GFOLD={};break}}
    for(var P of (S.projs||[])){var DD=(P.sup&&P.sup.docs)||[],ch=false;for(var d of DD){if(d.synced&&(!d.gid||d.gp===fpKey(docPath(P,d)))||!syncOn())continue;try{await gUploadDoc(P,d);ch=true}catch(e){if(e.skip)continue;break}}if(ch)await PDB.save(S.projs)}}finally{syncing=false}if(S.tab==='photo')renderPhoto()}
window.addEventListener('online',syncKick);
/* ---------- 사진첩 화면 ---------- */
async function phView(id){var m=(S.photos||[]).filter(function(x){return x.id===id})[0];if(!m)return;var bl=await PHDB.blob(id),u=bl?URL.createObjectURL(bl):m.th;closeSheet();
  var ov=document.createElement('div');ov.className='esheet';ov.innerHTML='<div class="es-box"><div class="es-head"><div><b>'+esc(m.date+' '+new Date(m.ts).toTimeString().slice(0,5))+'</b><div class="mini">'+esc([m.pname,m.loc,m.work].filter(Boolean).join(' · '))+'</div></div><button type="button" id="esX">✕</button></div>'+(m.video?'<video src="'+u+'" controls playsinline style="width:100%;border-radius:8px"></video>':'<img src="'+u+'" style="width:100%;border-radius:8px" alt="">')+'<div class="es-sec"><h4>구분</h4><div class="seg wrapseg">'+PH_TAGS.map(function(t){return '<button type="button" data-vt="'+esc(t)+'" aria-pressed="'+(m.tags.indexOf(t)>=0)+'">'+esc(t)+'</button>'}).join('')+'</div></div><div class="es-sec"><h4>메모</h4><input aria-label="메모" type="text" id="phMemo" value="'+esc(m.memo||'')+'" placeholder="예: 2층 복도 CD관 매입 전 확인"></div>'+(m.orig?'<button type="button" class="linkbtn" id="phOrig">원본(보드판 없는 사진) 보기</button>':'')+'<div class="mini">'+(m.tpl?'보드판: '+esc(m.tpl)+' · ':'')+(m.synced?'구글 드라이브에 올라감':'아직 안 올라감')+'</div></div>';
  document.body.appendChild(ov);ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});S.m3dClose=closeSheet;$('esX').addEventListener('click',closeSheet);
  ov.querySelectorAll('[data-vt]').forEach(function(b){b.addEventListener('click',function(){var t=b.dataset.vt,i=m.tags.indexOf(t);if(i<0)m.tags.push(t);else m.tags.splice(i,1);b.setAttribute('aria-pressed',i<0);PHDB.meta(m)})});
  $('phMemo').addEventListener('change',function(e){m.memo=e.target.value;PHDB.meta(m)});
  var po=$('phOrig');if(po)po.addEventListener('click',async function(){var ob=await PHDB.blob(id+'_o');if(ob)ov.querySelector('img').src=URL.createObjectURL(ob);po.remove()});
}
function gSettings(){var v=prompt('구글 OAuth 클라이언트 ID(…apps.googleusercontent.com)\n— 처음 한 번만 넣으면 돼요. 지우려면 비워 두세요.',gcid());if(v==null)return;if(v.trim()&&!stGid(v)){toast('…apps.googleusercontent.com으로 끝나는 ID를 넣어 주세요.');return}try{if(stGid(v))localStorage.setItem('ed-gcid',stGid(v));else localStorage.removeItem('ed-gcid')}catch(e){}if(S.tab==='photo')renderPhoto();syncCardRefresh();if(stGid(v))toast('저장했어요. 이제 ‘드라이브 연결’을 누르세요.')}
/* ---------- 사진대지·출장보고서(인쇄용) ---------- */
var PRINT_CSS='@page{size:A4;margin:12mm}body{font-family:"Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif;margin:0;padding:14px;color:#111;font-size:12px}h1{text-align:center;font-size:20px;letter-spacing:.3em;margin:4px 0 12px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #555;padding:5px 7px;vertical-align:top}th{background:#eef0f3;width:90px}[contenteditable]{background:#fffde8}.ph{page-break-inside:avoid;margin-bottom:10px}.ph img{width:100%;max-height:105mm;object-fit:contain;display:block;border:1px solid #555;border-bottom:0}.bar{position:sticky;top:0;background:#fff;padding:8px 0;text-align:right}.bar button{font:inherit;padding:8px 14px;border-radius:6px;border:1px solid #1f47c8;background:#1f47c8;color:#fff}@media print{.bar{display:none}[contenteditable]{background:none}body{padding:0}}';
function openPrint(html){var w=window.open('','_blank');if(w){w.document.open();w.document.write(html);w.document.close()}else{var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download='문서.html';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}}
async function photoSheet(A){A=A.filter(function(m){return !m.video});if(!A.length){toast('사진대지에는 사진만 들어가요.');return}var U=await photoUrls(A),p=curProj();
  openPrint('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>공사 사진대지</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><style>'+PRINT_CSS+'</style></head><body><div class="bar"><button onclick="print()">인쇄 · PDF로 저장</button></div><h1>공 사 사 진 대 지</h1><table style="margin-bottom:10px"><tr><th>공사명</th><td contenteditable="true">'+esc((p&&((p.sup&&p.sup.info.title)||p.name))||A[0].pname)+'</td></tr></table>'+
  A.map(function(m,i){return '<div class="ph"><img src="'+U[i]+'"><table><tr><th>일자</th><td>'+esc(m.date)+'</td><th>위치</th><td>'+esc(m.loc||'')+'</td></tr><tr><th>구분</th><td>'+esc((m.tags||[]).join(', '))+'</td><th>내용</th><td contenteditable="true">'+esc(m.memo||m.work||'')+'</td></tr></table></div>'}).join('')+'</body></html>')}
async function tripReport(A,opt){opt=opt||{};A=A.filter(function(m){return !m.video});var U=await photoUrls(A),p=curProj(),d=opt.date||(A.length?A[0].date:ymd()),M=mkLoad(),openM=opt.noMk?[]:M.list.filter(function(m){return m.st!=='done'});
  var html=('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>출장 복명서</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><style>'+PRINT_CSS+'.g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.g2 img{max-height:70mm}</style></head><body><div class="bar"><button onclick="print()">인쇄 · PDF로 저장</button></div><h1>출 장 복 명 서</h1>'+
  '<table><tr><th>출장자</th><td contenteditable="true">'+esc(opt.who||'')+'</td><th>출장일</th><td contenteditable="true">'+esc(d)+'</td></tr><tr><th>출장지</th><td colspan="3" contenteditable="true">'+esc(opt.place||(p&&p.name)||A[0]&&A[0].pname||'')+'</td></tr><tr><th>목적</th><td colspan="3" contenteditable="true">'+esc(opt.purpose||'현장 점검(공정·품질·안전 확인)')+'</td></tr>'+
  '<tr><th>점검 내용</th><td colspan="3" contenteditable="true">'+(opt.content?opt.content+'<br>':'')+(opt.noPh?'':A.map(function(m){return esc([m.loc,(m.tags||[]).join('·'),m.memo||m.work].filter(Boolean).join(' — '))}).filter(Boolean).join('<br>'))+'</td></tr><tr><th>지적사항</th><td colspan="3" contenteditable="true">'+(opt.issueHtml!=null?opt.issueHtml:openM.length?openM.slice(0,10).map(function(m){return m.id+'. '+esc(m.txt)}).join('<br>'):'')+'</td></tr><tr><th>조치 계획</th><td colspan="3" contenteditable="true"></td></tr></table>'+(opt.items&&opt.items.length?'<h3 style="margin:12px 0 6px">설계변경 증감 품목</h3><table><tr><th>품명</th><th>규격</th><th>단위</th><th>당초</th><th>변경</th><th>증감</th><th>증감 금액</th></tr>'+opt.items.map(function(r){var dq=Math.round((r.q1-r.q0)*1000)/1000,da=Math.floor(r.q1*r.tp)-Math.floor(r.q0*r.tp);return '<tr><td>'+esc(r.it.n)+(r.isNew?' (신규)':'')+'</td><td>'+esc(r.it.s)+'</td><td>'+esc(r.it.u)+'</td><td style="text-align:right">'+(r.isNew?'-':r.q0)+'</td><td style="text-align:right">'+r.q1+'</td><td style="text-align:right">'+(dq>0?'+':'')+dq+'</td><td style="text-align:right">'+(da>0?'+':'')+Math.round(da).toLocaleString()+'</td></tr>'}).join('')+'</table>':'')+
  (A.length?'<h3 style="margin:12px 0 6px">현장 사진</h3><div class="g2">'+A.map(function(m,i){return '<div class="ph"><img src="'+U[i]+'"><table><tr><td>'+esc([m.date,m.loc,(m.tags||[]).join('·')].filter(Boolean).join(' · '))+'</td></tr></table></div>'}).join('')+'</div>':'')+'</body></html>');openPrint(html);return html}
/* ---------- 현장·절차 화면 ---------- */
/* ---------- 기록·보고 ---------- */
function renderSlog(){
  var box=$('v-slog');if(!box)return;var p=curProj();if(!p){box.innerHTML=emptyState('folder','사업을 먼저 골라 주세요','홈의 사업 현황에서 사업을 누르면 기록·보고가 열려요.','홈으로','home');bindEmpty(box);return}supOf(p);p.sup.logs=p.sup.logs||[];
  var L=p.sup.logs.slice().sort(function(a,b){return (b.date||'').localeCompare(a.date||'')||b.ts-a.ts}),f=S.lgF||'',h='<div class="card"><div class="ph"><h2>기록·보고</h2><button type="button" class="primary" id="lgNew">+ 기록</button></div><div class="mini">착공계·실정보고·설계변경·검측·기성·준공 같은 문서를 접수하고 검토 상태를 관리해요.</div><div class="chips" style="margin-top:8px"><button type="button" class="chip" data-lf="" aria-pressed="'+(!f)+'">전체 '+L.length+'</button>'+LOG_KINDS.filter(function(k){return L.some(function(l){return l.kind===k})}).map(function(k){return '<button type="button" class="chip" data-lf="'+k+'" aria-pressed="'+(f===k)+'">'+k+' '+L.filter(function(l){return l.kind===k}).length+'</button>'}).join('')+'</div><div class="g3" style="margin-top:8px"><button type="button" id="lgTrip">오늘 출장보고서</button><button type="button" id="lgCsv">기록 엑셀(CSV)</button></div></div>';
  var V=L.filter(function(l){return !f||l.kind===f});
  h+=V.length?'<div class="card"><div class="mk-list" style="max-height:none">'+V.map(function(l){var st=LOG_ST.filter(function(s){return s[0]===l.st})[0]||LOG_ST[0];return '<button type="button" class="mk-row" data-lg="'+l.id+'"><span class="mk-n" style="background:'+st[2]+';border-radius:6px;min-width:44px;font-size:11px">'+st[1]+'</span><span class="mk-b"><b>'+esc(l.date+' · '+l.kind+(l.no?' · '+l.no:''))+'</b><span>'+esc(l.title)+'</span>'+(l.memo?'<em>'+esc(l.memo.slice(0,80))+'</em>':'')+'</span></button>'}).join('')+'</div></div>':'<div class="card mini">아직 기록이 없어요.</div>';
  box.innerHTML=h;
  $('lgNew').addEventListener('click',function(){logForm({stage:'',kind:f||'기타',date:ymd(),title:'',memo:'',st:'in'},true)});
  box.querySelectorAll('[data-lf]').forEach(function(b){b.addEventListener('click',function(){S.lgF=b.dataset.lf;renderSlog()})});
  box.querySelectorAll('[data-lg]').forEach(function(b){b.addEventListener('click',function(){logForm(p.sup.logs.filter(function(x){return x.id===b.dataset.lg})[0],false)})});
  $('lgTrip').addEventListener('click',async function(){await phLoad();var A=S.photos.filter(function(m){return m.pid===p.id&&m.date===ymd()}).sort(function(a,b){return a.ts-b.ts});tripReport(A);var L2=S.projs;if(!p.sup.logs.some(function(l){return l.kind==='출장보고'&&l.date===ymd()})){p.sup.logs.push({id:Date.now().toString(36),stage:'build',kind:'출장보고',date:ymd(),title:'현장 출장(사진 '+A.length+'장)',memo:'',st:'ok',ts:Date.now()});PDB.save(L2).then(renderSlog)}});
  $('lgCsv').addEventListener('click',function(){var R=[['일자','종류','문서번호','제목','상태','내용']].concat(L.map(function(l){return [l.date,l.kind,l.no||'',l.title,(LOG_ST.filter(function(s){return s[0]===l.st})[0]||[])[1],l.memo||'']}));var t='﻿'+R.map(function(r){return r.map(function(c){c=String(c==null?'':c);return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(',')}).join('\r\n');var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='감독기록_'+p.name+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)});
}

