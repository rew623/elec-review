/* ===================== 서류 받는 곳(v7.3) — 사업을 고르지 않고 파일만 넣으면: 어느 사업·공종(학교·사업명·공종 글자), 어느 절차(파일 이름·첫 쪽 글자)를 앱이 골라 절차 폴더에 넣고,
   계약서면 업체·금액·착공·준공을 읽어 사업대장·달력에 반영. 넣은 서류가 곧 그 절차의 완료 근거라 다음 할 일로 저절로 넘어감(pjModel).
   PC 폴더를 연결했으면 그 아래 '_서류 넣는 곳' 폴더에 넣어 두기만 해도 앱을 열 때 정리하고 넣는 곳에서는 지움. ===================== */
var INBOX_DIR='_서류 넣는 곳',INBOX={open:false};
var INB_RULES=[[/과업\s*(지시|내용|설명)서/,'g_task'],[/용역비\s*산출|설계\s*용역비|설계비\s*(산출|내역)/,'g_fee'],[/설계\s*용역.{0,12}(품의|계약\s*의뢰)/,'g_edu'],
  [/착공\s*(계|신고|보고|전\s*(설계도|현장|사진))|설계도\s*확인|감리자\s*지정|기술자\s*배치|현장\s*대리인|하도급/,'s_start'],[/준공\s*검사|완공\s*검사|사용\s*전\s*검사|감리\s*결과/,'d_insp'],[/준공\s*(계|신고)/,'d_report'],[/준공\s*정산|정산\s*(서|내역)|(납입|납부)\s*(확인|증명)/,'d_settle'],[/인수\s*인계|하자\s*(검사|보수|이행)/,'d_hand'],
  [/설계\s*변경|변경\s*(내역|계약)/,'s_change'],[/실정\s*보고/,'s_silj'],[/출장\s*(복명|보고)|복명서/,'s_trip'],[/기성/,'s_gisung'],[/자재\s*(승인|공급원|검수)/,'s_mat'],[/검측|절연\s*저항|접지\s*저항|링크\s*성능|작동\s*(시험|기능)/,'s_build'],[/선금/,'o_ct'],
  [/관급/,'o_gov'],[/개찰|입찰\s*(공고|결과)|낙찰/,'o_bid'],[/공사\s*(계약\s*의뢰|품의)/,'o_edu'],[/산출\s*내역/,'o_ct'],[/발주\s*내역|공사\s*내역/,'o_boq'],[/실시\s*설계|설계\s*도서|설계\s*납품|준공\s*도면/,'o_design']];
function inbNorm(x){return String(x||'').replace(/[\s()\[\]{}·_\-.,]/g,'')}
function inbStep(name,txt){var isCt=/계약서|계약\s*체결|표준\s*계약|계약\s*내역서/.test(name)||(!/(착공|준공|기성|변경|정산)/.test(name)&&/계약\s*(서|체결)|계\s*약\s*서/.test(String(txt).slice(0,500)));
  if(isCt){var c=ctParse(txt||name),k=/용역/.test(name)?'용역':/공사/.test(name)?'공사':c.kind;c.kind=k;return {step:k==='용역'?'g_ct':'o_ct',ct:c}}
  for(var i=0;i<INB_RULES.length;i++)if(INB_RULES[i][0].test(name))return {step:INB_RULES[i][1]};
  var h=String(txt||'').slice(0,800);for(i=0;i<INB_RULES.length;i++)if(INB_RULES[i][0].test(h))return {step:INB_RULES[i][1]};
  var g=docGuess(name);if(g==='etc')g=docGuess(h);return {step:g==='etc'?'':stepOfDoc({cat:g})}}
function inbTrade(s){return /정보\s*통신|구내\s*통신|통신\s*(공사|설비|선로)|방송|CCTV|\bUTP\b/i.test(s)?'통신':/소방|화재\s*(탐지|수신)/.test(s)?'소방':/전기/.test(s)?'전기':''}
/* 사업 고르기: 학교 이름·사업명이 파일 이름이나 글자에 있으면 점수, 같은 사업 묶음 안에서는 공종 글자로 */
function inbCtLine(c){return c?[c.kind+' 계약',c.contractor,c.amount?wonS(c.amount)+'원':'',(c.start||c.end)?(c.start||'?')+' ~ '+(c.end||'?'):''].filter(Boolean).join(' · '):''}
async function inboxRun(files,src){if(!files.length)return;if(INBOX.open){toast('정리 창이 이미 열려 있어요.');return}INBOX.open=true;
  try{var rows=[];toast(files.length+'개 서류를 읽는 중…',2500);
    for(var f of files){var txt=await docPeek(f),g=inbStep(f.name,txt),p=inbProj(f.name,txt,g.step);if(p&&g.step==='d_settle'&&/(납입|납부)\s*(확인|증명)/.test(f.name+' '+txt.slice(0,160))&&!hasDoc(p,'d_report')&&!sdOf(p,'d_report'))g.step='s_gisung';rows.push({f:f,txt:txt,step:g.step,ct:g.ct||null,pid:p?p.id:''})}
  }catch(e){INBOX.open=false;toast('읽지 못했어요: '+e.message,5000);return}
  closeSheet();INBOX.open=true;var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);S.m3dClose=function(){INBOX.open=false;closeSheet()};
  ov.addEventListener('click',function(ev){if(ev.target===ov)S.m3dClose()});
  function draw(){var ok=rows.filter(function(r){return r.pid&&r.step}).length,h='<div class="es-box inb"><div class="es-head"><span class="es-ic">'+ico('folder')+'</span><div><b>서류 '+rows.length+'개 정리</b><div class="mini">파일 이름·첫 쪽 글자로 사업과 절차를 골랐어요. 틀린 것만 바꾸고 ‘정리하기’를 누르세요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
    h+=rows.map(function(r,i){var miss=!r.pid||!r.step;return '<div class="inb-r'+(miss?' miss':'')+'"><div class="inb-n">'+ico(/\.pdf$/i.test(r.f.name)?'pdf':'file')+'<b>'+esc(r.f.name)+'</b></div><div class="inb-s"><select data-ip="'+i+'" class="ovsel" aria-label="사업">'+inbOpts(r.pid)+'</select><select data-is="'+i+'" class="ovsel" aria-label="절차"><option value="">— 절차 고르기 —</option>'+stepOpts(r.step)+'</select></div>'+(r.ct?'<div class="inb-ct">'+esc(inbCtLine(r.ct))+' <span class="mini">→ 사업대장·달력에 넣어요</span></div>':'')+(miss?'<div class="mini inb-w">'+(!r.pid?'어느 사업인지 못 찾았어요':'어느 절차인지 못 정했어요')+' — 골라 주세요(안 고르면 그대로 둬요)</div>':'')+'</div>'}).join('');
    h+='<div class="g3 mk-act"><button type="button" class="primary" id="inbGo">'+ok+'개 정리하기</button></div>'+(src&&src.dir?'<p class="v7-note">정리한 파일은 PC의 ‘'+INBOX_DIR+'’에서 사업 폴더로 옮겨요.</p>':'')+'</div>';
    ov.innerHTML=h;$('esX').addEventListener('click',S.m3dClose);
    ov.querySelectorAll('[data-ip]').forEach(function(e){e.addEventListener('change',function(){rows[+e.dataset.ip].pid=e.value;draw()})});
    ov.querySelectorAll('[data-is]').forEach(function(e){e.addEventListener('change',function(){var r=rows[+e.dataset.is];r.step=e.value;if(/_ct$/.test(r.step)&&!r.ct){r.ct=ctParse(r.txt||r.f.name);r.ct.kind=r.step==='g_ct'?'용역':'공사'}else if(!/_ct$/.test(r.step))r.ct=null;else r.ct.kind=r.step==='g_ct'?'용역':'공사';draw()})});
    $('inbGo').addEventListener('click',function(){var b=$('inbGo');busyBtn(b,(async function(){var n=0,cts=[],touched={};
      for(var r of rows){if(!r.pid||!r.step)continue;var p=(S.projs||[]).filter(function(x){return x.id===r.pid})[0];if(!p)continue;var c=conStep(r.step),rec=await fileRec(r.f),d={id:pid(),cat:c?c.s.cats[0]:'etc',step:r.step,name:r.f.name,size:r.f.size,type:r.f.type,fid:rec.fid,ts:Date.now(),synced:false};if(DOC_AUX[r.step]&&DOC_AUX[r.step].test(String(r.txt||'').slice(0,160)))d.aux=1;
        docsOf(p).push(d);n++;touched[p.id]=p;if(r.ct&&(r.ct.amount||r.ct.start||r.ct.end||r.ct.contractor)){ctApply(p,d,Object.assign({},r.ct));cts.push(p.name+': '+inbCtLine(r.ct))}
        if(src&&src.dir){try{await src.dir.removeEntry(r.f.name)}catch(e){}}}
      await PDB.save(S.projs);syncKick();INBOX.open=false;closeSheet();
      var tk=Object.keys(touched),c0=S.cur&&S.cur.p;if(tk.length&&tk.indexOf(c0)<0){S.cur={p:tk[0],r:null};v7save()}
      if(S.tab==='docs')renderDocs();else renderHome();
      snack(n+'개를 정리했어요.'+(cts.length?' 계약 '+cts.length+'건은 업체·금액·공기까지 넣었어요.':''),'사업 화면',function(){setTab(SM.on?'smi':'pj')})})())})}
  draw()}
/* PC 폴더의 '_서류 넣는 곳' 훑기 — 앱을 열 때·돌아올 때 */
async function inboxScan(loud){if(INBOX.open||!pcCan())return 0;await pcLoad();if(!PC.h||!PC.ok){if(loud)toast('PC 폴더를 먼저 연결·허용해 주세요(사업 폴더 화면).');return 0}
  var dir;try{dir=await PC.h.getDirectoryHandle(INBOX_DIR,{create:true})}catch(e){return 0}var fs=[];
  try{for await(var en of dir.values()){if(en.kind!=='file'||/^[~.$]|\.(tmp|crdownload|part)$/i.test(en.name))continue;fs.push(await en.getFile())}}catch(e){}
  if(!fs.length){if(loud)toast('‘'+INBOX_DIR+'’ 폴더가 비어 있어요.');return 0}await inboxRun(fs,{dir:dir});return fs.length}
function inboxBind(box){var i=box.querySelector('#inbIn');if(i)i.addEventListener('change',function(e){var fs=[].slice.call(e.target.files);e.target.value='';if(fs.length)inboxRun(fs)});var sc=box.querySelector('#inbScan');if(sc)sc.addEventListener('click',function(){busyBtn(sc,inboxScan(true))})}

var _pcKick73=pcKick;pcKick=function(){_pcKick73.apply(this,arguments);if(pcCan())pcLoad().then(function(){if(PC.h&&PC.ok)inboxScan(false)})};
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&PC.h&&PC.ok)setTimeout(function(){inboxScan(false)},800)});
setTimeout(function(){if(pcCan())pcLoad().then(function(){if(PC.h&&PC.ok)inboxScan(false)})},2500);
/* hwpx(한글 새 형식)도 글자 읽기 — zip 안 Contents/section*.xml */
var _docPeek73=docPeek;docPeek=async function(f){if(/\.hwpx$/i.test(f.name)){try{var z=await unzipEntries(await f.arrayBuffer()),t='';for(var nm of z.names.filter(function(n){return /^Contents\/section\d+\.xml$/i.test(n)}).slice(0,3)){var x=await z.get(nm);t+=xmlUnesc(x.replace(/<[^>]+>/g,' '))+' '}return t.replace(/\s+/g,' ').slice(0,4000)}catch(e){return ''}}return _docPeek73.apply(this,arguments)};

/* ===================== v7.4 업체 안내 메일(업무메일 반자동) — 앱이 받는 사람·제목·본문·제출 서류 목록·기한·첨부 서식(zip)을 만들어 주고,
   본문 복사 → 서식 묶음 내려받기 → 업무메일(또는 메일 프로그램 mailto) 쓰기 화면 열기. 업무메일은 외부에서 대신 보낼 길(API)이 없어 '보내기'는 사람이.
   '보냈어요'를 누르면 사업에 보낸 기록(p.sup.mails)·제출 기한이 남고, 기한은 달력에 뜨며 그 서류가 들어오면(서류 받는 곳) 끝난 것으로 봄.
   틀·내 정보·업무메일 주소는 localStorage ed-mails(동기화), 첨부 서식 파일은 이 기기 IndexedDB(fid). ===================== */
var MAIL_DEF={
  start:{t:'착공 서류 제출 안내',step:'s_start',subj:'[{기관}] {공사명} 착공 서류 제출 안내',
    docs:['착공신고서','현장대리인 지정신고서(자격증·재직증명서·경력수첩 사본)','공사예정공정표','공사비 산출내역서','안전관리계획서(해당 시)·안전보건관리계획','품질관리계획서(해당 시)','근로자 재해보험·건설공사보험 가입 증명','착공 전 현장 사진','하도급 계획서(해당 시)']},
  gisung:{t:'기성 서류 제출 안내',step:'s_gisung',subj:'[{기관}] {공사명} 기성 서류 제출 안내',
    docs:['기성부분 검사원','기성내역서','기성 사진(공종별)','보험료 납입확인서(건강·연금·장기요양·퇴직공제)','자재 반입·검수 기록','시험·검사 성적서(해당 시)']},
  done:{t:'준공 서류 제출 안내',step:'d_report',subj:'[{기관}] {공사명} 준공 서류 제출 안내',
    docs:['준공계(준공신고서)','준공내역서','준공 사진첩(시공 전·중·후)','절연저항·접지저항 측정 성적서','사용전검사 필증(해당 시)','준공도면','하자보수보증서','자재 반입·검수 기록','폐기물 처리 확인서(해당 시)']},
  etc:{t:'일반 안내',step:'',subj:'[{기관}] {공사명} 관련 안내',docs:[]}};
var MAIL_BODY='{업체} 담당자님께\n\n안녕하십니까. {기관} {담당자}입니다.\n「{공사명}」 관련 {제목말}을 안내드립니다.\n\n1. 공사 개요\n  가. 공사명: {공사명}\n[  나. 계약금액: {계약금액}\n][  다. 공사기간: {착공일} ~ {준공일}\n]\n2. 제출 서류\n  {서류목록}\n\n[3. 제출 기한: {기한}까지\n]4. 제출 방법: 이 메일로 회신(날인한 서류를 스캔한 PDF)\n\n붙임 서식을 참고하여 작성·날인 후 제출하여 주시기 바랍니다.\n[문의: {연락처}\n]\n{기관} {담당자} 드림';
function mailLS(){try{return JSON.parse(localStorage.getItem('ed-mails')||'{}')||{}}catch(e){return {}}}
function mailSave(o){o.mt=Date.now();try{localStorage.setItem('ed-mails',JSON.stringify(o))}catch(e){}if(typeof cloudSoon==='function')cloudSoon()}
function mailTpl(k,p){var o=mailLS(),t=(o.tpl||{})[k]||{},d=MAIL_DEF[k],x=TRP[p&&p.trade];return {subj:t.subj||d.subj,body:t.body||MAIL_BODY,docs:(t.dt&&t.dt[p&&p.trade||'']||t.docs||x&&x.mail&&x.mail[k]||d.docs).slice()}}
function mailsOf(p){var sp=supOf(p);if(!sp.mails)sp.mails=[];return sp.mails}
function mailVars(p,k,o){var pl=p.plan||{},C=ctOf(p,'공사')||{},me=mailLS().me||{},inst='';try{inst=g2bInsts()[0]||''}catch(e){}inst=me.inst||inst.replace(/\+.*/,'')||'';
  var docs=(o.docs||[]).map(function(x,i){return '가나다라마바사아자차카타파하'.charAt(i)+'. '+x}).join('\n  '),dt=function(d){var m=String(d||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[1]+'. '+(+m[2])+'. '+(+m[3])+'.':d||''};
  return {기관:inst,담당자:me.name||'',연락처:me.tel||'',공사명:C.name||(p.sup&&p.sup.info&&p.sup.info.title)||cnName(p),업체:pl.builder||C.contractor||'',계약금액:(C.amount||0)?'금'+korWon(C.amount)+'원정(₩'+wonS(C.amount)+')':'',착공일:dt(pl.buildStart||C.start),준공일:dt(pl.buildEnd||C.end),기한:dt(o.due),서류목록:docs||'  (붙임 참고)',제목말:MAIL_DEF[k].t.replace(/ 안내$/,'')}}
async function mailZip(ids){var L=(mailLS().lib||[]).filter(function(f){return ids.indexOf(f.id)>=0}),files=[];for(var f of L){var b=await PDB.get(f.fid);if(b)files.push({name:f.name,data:new Uint8Array(await b.arrayBuffer()),blob:b})}
  if(!files.length)return null;if(files.length===1)return {blob:files[0].blob,name:files[0].name};return {blob:await zipMake(files.map(function(f){return {name:f.name,data:f.data}})),name:'붙임 서식.zip'}}
function mailForm(p,k){k=k||'start';closeSheet();var T=mailTpl(k,p),pl=planOf(p),o={to:mailTo(p),docs:T.docs.slice(),due:'',att:null,kind:k},M=mailLS();
  var d7=new Date();d7.setDate(d7.getDate()+7);o.due=ymd(d7);var lib=M.lib||[];o.att=lib.filter(function(f){return (f.kinds||[]).indexOf(k)>=0}).map(function(f){return f.id});
  var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);S.m3dClose=closeSheet;ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});
  var subj='',body='',edited=false;function build(){var v=mailVars(p,k,o);subj=String(T.subj).replace(/\{([^{}]+)\}/g,function(a,key){return v[key]!=null?String(v[key]):''});if(!edited)body=phrFill(T.body,v).replace(/([가-힣]) 입니다\./g,'$1입니다.')}
  function draw(){build();M=mailLS();lib=M.lib||[];var me=M.me||{},sent=mailsOf(p).filter(function(m){return m.kind===k}).slice(-1)[0];
    var h='<div class="es-box ml"><div class="es-head"><span class="es-ic">'+ico('doc')+'</span><div><b>업체에 '+esc(MAIL_DEF[k].t)+'</b><div class="mini">'+esc(p.name)+' — 앱이 메일을 다 만들어 둬요. 고칠 것만 고치고 보내세요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
    h+='<div class="seg ml-k">'+Object.keys(MAIL_DEF).map(function(x){return '<button type="button" data-mk2="'+x+'" aria-pressed="'+(x===k)+'">'+esc(MAIL_DEF[x].t.replace(/ (제출 )?안내$/,'').replace(' 서류',''))+'</button>'}).join('')+'</div>';
    if(sent)h+='<div class="v7-note ml-sent">'+esc(sent.sent)+'에 보냄'+(sent.due?' · 기한 '+esc(sent.due)+(sent.due<ymd()&&!(MAIL_DEF[k].step&&hasDoc(p,MAIL_DEF[k].step))?' <b class="ml-late">지남</b>':''):'')+(MAIL_DEF[k].step&&hasDoc(p,MAIL_DEF[k].step)?' · 서류 받음 ✓':'')+'</div>';
    if(!me.name)h+='<div class="v7-note ml-me">처음 한 번: 아래 ‘내 정보’에 이름·연락처를 넣으면 본문 끝에 들어가요.</div>';
    h+='<label class="ml-f">받는 사람(업체 이메일)<input type="email" id="mlTo" value="'+esc(o.to)+'" placeholder="업체 담당자 이메일 — 한 번 넣으면 이 사업에 기억해요"></label>';
    h+='<label class="ml-f">제출 기한<input type="date" id="mlDue" value="'+esc(o.due)+'"></label>';
    h+='<div class="ml-f"><span>제출 서류 (체크한 것만 본문에)</span><div class="ml-docs">'+T.docs.map(function(x,i){return '<label><input type="checkbox" data-md="'+i+'"'+(o.docs.indexOf(x)>=0?' checked':'')+'><span>'+esc(x)+'</span></label>'}).join('')+'</div><button type="button" class="linkbtn" id="mlAddDoc">+ 서류 더하기</button></div>';
    h+='<div class="ml-f"><span>붙임 서식 '+(lib.length?'':'<em class="mini">(아직 없어요 — 우리 기관 서식 파일을 한 번 넣어 두면 계속 써요)</em>')+'</span><div class="ml-docs">'+lib.map(function(f){return '<label><input type="checkbox" data-ma="'+f.id+'"'+(o.att.indexOf(f.id)>=0?' checked':'')+'><span>'+esc(f.name)+'</span><button type="button" class="linkbtn" data-mx="'+f.id+'">빼기</button></label>'}).join('')+'</div><label class="linkbtn">+ 서식 파일 넣기<input type="file" multiple hidden id="mlLib"></label></div>';
    h+='<label class="ml-f">제목<input type="text" id="mlSubj" value="'+esc(subj)+'"></label><label class="ml-f">본문<textarea id="mlBody" rows="14">'+esc(body)+'</textarea></label>';
    h+='<div class="g3 mk-act ml-act"><button type="button" class="primary" id="mlGm">구글 메일로 바로 보내기</button><button type="button" id="mlGo">업무메일에 붙여넣기</button></div>';
    h+='<details class="ml-set"><summary>따로 복사하기 · 이미 보냈다면</summary><div class="v7-btns"><button type="button" class="v7-btn" id="mlCTo">받는 사람 복사</button><button type="button" class="v7-btn" id="mlCS">제목 복사</button><button type="button" class="v7-btn" id="mlCB">본문 복사</button><button type="button" class="v7-btn" id="mlZ">서식 내려받기</button><button type="button" class="v7-btn" id="mlTo2">메일 프로그램으로(mailto)</button><button type="button" class="v7-btn" id="mlSent">보냈어요 — 기록 남기기</button></div></details>';
    h+='<details class="ml-set"><summary>내 정보 · 업무메일 주소 · 문장 틀</summary><label class="ml-f">기관<input type="text" id="mlI" value="'+esc(me.inst||'')+'" placeholder="예: 강원특별자치도원주교육지원청"></label><label class="ml-f">담당자(이름·직급)<input type="text" id="mlN" value="'+esc(me.name||'')+'" placeholder="예: 시설과 전기 담당 홍길동"></label><label class="ml-f">연락처<input type="text" id="mlT" value="'+esc(me.tel||'')+'" placeholder="033-000-0000"></label><label class="ml-f">업무메일 주소(웹)<input type="url" id="mlU" value="'+esc(M.url||'')+'" placeholder="업무메일 사이트 주소 — 쓰기 화면 주소면 더 좋아요"></label><div class="v7-btns"><button type="button" class="v7-btn" id="mlMe">저장</button><button type="button" class="v7-btn" id="mlTpl">지금 본문을 이 안내의 틀로 저장</button><button type="button" class="linkbtn" id="mlTplR">틀 기본으로</button></div><p class="v7-note">틀의 {업체}·{공사명}·{계약금액}·{착공일}·{준공일}·{기한}·{서류목록}·{담당자}·{연락처}·{기관}은 사업 자료로 채워요. [ ] 안은 비면 빠져요.</p></details></div>';
    var y=ov.querySelector('.es-box')?ov.querySelector('.es-box').scrollTop:0;ov.innerHTML=h;ov.querySelector('.es-box').scrollTop=y;bind()}
  function grab(){o.to=$('mlTo').value.trim();o.due=$('mlDue').value;subj=$('mlSubj').value;var nb=$('mlBody').value;if(nb!==body){body=nb;edited=true}}
  function bind(){$('esX').addEventListener('click',closeSheet);
    ov.querySelectorAll('[data-mk2]').forEach(function(b){b.addEventListener('click',function(){mailForm(p,b.dataset.mk2)})});
    $('mlTo').addEventListener('change',function(){o.to=$('mlTo').value.trim();if(/@/.test(o.to)){pl.builderEmail=o.to;PDB.save(S.projs)}});
    $('mlDue').addEventListener('change',function(){grab();edited=false;draw()});
    $('mlBody').addEventListener('input',function(){edited=true;body=$('mlBody').value});
    ov.querySelectorAll('[data-md]').forEach(function(c){c.addEventListener('change',function(){grab();o.docs=T.docs.filter(function(x,i){var e=ov.querySelector('[data-md="'+i+'"]');return e&&e.checked});edited=false;draw()})});
    $('mlAddDoc').addEventListener('click',function(){var v=prompt('더할 제출 서류 이름');if(!v)return;grab();T.docs.push(v.trim());o.docs.push(v.trim());edited=false;draw()});
    ov.querySelectorAll('[data-ma]').forEach(function(c){c.addEventListener('change',function(){var id=c.dataset.ma;o.att=o.att.filter(function(x){return x!==id});if(c.checked)o.att.push(id)})});
    ov.querySelectorAll('[data-mx]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();var m=mailLS();m.lib=(m.lib||[]).filter(function(f){return f.id!==b.dataset.mx});mailSave(m);grab();draw()})});
    $('mlLib').addEventListener('change',async function(e){var fs=[].slice.call(e.target.files),m=mailLS();m.lib=m.lib||[];for(var f of fs){var r=await fileRec(f),id=pid();m.lib.push({id:id,name:f.name,fid:r.fid,size:f.size,type:f.type,kinds:[k]});o.att.push(id)}mailSave(m);grab();draw();toast(fs.length+'개 서식을 넣었어요. 다음부터 ‘'+MAIL_DEF[k].t+'’에 자동으로 붙어요.')});
    var cp=function(t,msg){copyText(t);toast(msg)};
    $('mlCTo').addEventListener('click',function(){grab();if(!o.to){toast('받는 사람 이메일을 넣어 주세요.');return}cp(o.to,'받는 사람을 복사했어요.')});
    $('mlCS').addEventListener('click',function(){grab();cp(subj,'제목을 복사했어요.')});
    $('mlCB').addEventListener('click',function(){grab();cp(body,'본문을 복사했어요.')});
    $('mlZ').addEventListener('click',function(){var b=$('mlZ');busyBtn(b,mailZip(o.att).then(function(z){if(!z){toast('붙일 서식이 없어요.');return}dlBlob(z.blob,z.name);toast('‘'+z.name+'’를 내려받았어요 — 메일에 끌어 넣으세요.')}))});
    $('mlTo2').addEventListener('click',function(){grab();location.href='mailto:'+encodeURIComponent(o.to)+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body.slice(0,1800));toast('메일 프로그램이 열려요. 서식 파일은 따로 붙여 주세요.',4000)});
    $('mlGo').addEventListener('click',function(){grab();var m=mailLS(),go=function(url){copyText(body);mailZip(o.att).then(function(z){if(z)dlBlob(z.blob,z.name)});if(url)window.open(url,'_blank','noopener');toast('본문을 복사했어요'+(o.att.length?'·서식을 내려받았어요':'')+'. 업무메일에서 받는 사람·제목을 넣고(아래 ‘따로 복사하기’) 본문 붙여넣기 → 서식 끌어넣기 → 보내기',8000);var ac=ov.querySelector('.ml-act'),ms=$('mlSent');if(ac&&ms){ms.className='primary';ac.insertBefore(ms,ac.firstChild);$('mlGm').className=''}};
      if(!m.url){var u=prompt('업무메일 사이트 주소를 한 번 넣어 주세요(쓰기 화면 주소면 더 좋아요). 비우면 본문 복사·서식 내려받기만 해요.','https://');if(u&&/^https?:\/\/.+\..+/.test(u.trim())){m.url=u.trim();mailSave(m)}}go(mailLS().url||'')});
    $('mlGm').addEventListener('click',function(){grab();busyBtn($('mlGm'),gmLib(o.att).then(function(F){gmConfirm({to:o.to,subj:subj,body:body,files:F},function(to){o.to=to;$('mlTo').value=to;o.via='구글 메일';$('mlSent').click()})}))});
    $('mlSent').addEventListener('click',function(){grab();if(!o.to&&!confirm('받는 사람 없이 보낸 것으로 기록할까요?'))return;var L=mailsOf(p);L.push({id:pid(),kind:k,t:MAIL_DEF[k].t,to:o.to,subj:subj,sent:ymd(),due:o.due,docs:o.docs.slice(),att:(mailLS().lib||[]).filter(function(f){return o.att.indexOf(f.id)>=0}).map(function(f){return f.name})});
      if(/@/.test(o.to))pl.builderEmail=gmTo(o.to)[0]||o.to;var lg=supOf(p).logs=supOf(p).logs||[];lg.push({id:Date.now().toString(36),kind:'업체 안내',title:MAIL_DEF[k].t+(o.to?' → '+o.to:'')+(o.via?' ('+o.via+')':''),date:ymd(),memo:'제출 서류: '+o.docs.join(', ')+(o.due?'\n기한: '+o.due:''),st:'ok',ts:Date.now()});
      PDB.save(S.projs).then(function(){closeSheet();toast('보낸 기록을 남겼어요.'+(o.due?' 기한 '+o.due+'은 달력에 떠요.':''));try{if(S.tab==='pj')renderPjKeep();else renderHome()}catch(e){}})});
    $('mlMe').addEventListener('click',function(){var m=mailLS();m.me={inst:$('mlI').value.trim(),name:$('mlN').value.trim(),tel:$('mlT').value.trim()};var u=$('mlU').value.trim();if(u)m.url=u;else delete m.url;mailSave(m);grab();edited=false;draw();toast('저장했어요.')});
    $('mlTpl').addEventListener('click',function(){grab();var m=mailLS(),v=mailVars(p,k,o),back=body;Object.keys(v).forEach(function(key){if(v[key]&&String(v[key]).length>1&&key!=='서류목록')back=back.split(String(v[key])).join('{'+key+'}')});back=back.split(v['서류목록']).join('{서류목록}');
      m.tpl=m.tpl||{};var ot=m.tpl[k]||{};/* 서류 목록은 공종마다 따로 기억 */m.tpl[k]={subj:T.subj,body:back,docs:ot.docs,dt:Object.assign({},ot.dt)};m.tpl[k].dt[p.trade||'']=T.docs;mailSave(m);T=mailTpl(k,p);toast('이 안내의 틀로 저장했어요(사업마다 바뀌는 값은 {키}로 바꿔 저장).')});
    $('mlTplR').addEventListener('click',function(){if(!confirm('이 안내의 틀을 기본으로 되돌릴까요?'))return;var m=mailLS();if(m.tpl)delete m.tpl[k];mailSave(m);T=mailTpl(k,p);edited=false;o.docs=T.docs.slice();draw()})}
  draw()}
/* 계약서에서 업체 이메일도 읽기 */

var _ctApply74=ctApply;ctApply=function(p,d,c){_ctApply74.apply(this,arguments);if(c.email&&c.kind!=='용역'){var pl=planOf(p);if(!pl.builderEmail)pl.builderEmail=c.email}};
/* 사업 화면: 착공·준공 할 일에 '업체에 안내 메일' 버튼, 공사 중에 기성 안내 */
var _pjBody74=pjBody;pjBody=function(m,t){var h=_pjBody74.apply(this,arguments),k=t.body==='start'?'start':'';if(!k)return h;
  var x=m.x,sent=mailsOf(x).filter(function(q){return q.kind===k}).slice(-1)[0],late=sent&&sent.due&&sent.due<ymd()&&!hasDoc(x,MAIL_DEF[k].step);
  return h+'<div class="ml-pj">'+(sent?'<span class="mini">'+esc(sent.sent)+' 안내 보냄'+(sent.due?' · 기한 '+esc(sent.due):'')+(late?' <b class="ml-late">지남</b>':'')+'</span>':'')+'<button type="button" class="v7-btn" data-mail="'+k+'">'+(sent?'안내 다시 보내기':'업체에 '+esc(MAIL_DEF[k].t))+'</button></div>'};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-mail]');if(!b)return;var p=curProj();if(!p)return;var x=(typeof V7!=='undefined'&&V7.tr)?(bizSibs(p).filter(function(s){return s.id===V7.tr})[0]||p):p;mailForm(x,b.dataset.mail)});
/* 달력: 제출 기한(서류가 아직 안 들어온 것) */
var _calEvents74=calEvents;calEvents=function(){var E=_calEvents74.apply(this,arguments);(S.projs||[]).forEach(function(p){((p.sup&&p.sup.mails)||[]).forEach(function(q){if(!q.due||(MAIL_DEF[q.kind]&&MAIL_DEF[q.kind].step&&hasDoc(p,MAIL_DEF[q.kind].step)))return;E.push({d:q.due,t:(p.trade||'')+' '+(MAIL_DEF[q.kind]?MAIL_DEF[q.kind].t.replace(' 안내',''):'제출')+' 기한',biz:p.bizName||p.name,p:p,k:'due'})})});return E};

ICON.tel='<path d="M6 3.5h3l1.6 4.2-2 1.5a12 12 0 0 0 6.2 6.2l1.5-2 4.2 1.6v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.7a2 2 0 0 1 2-2.2z"/>';ICON.flag='<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>';ICON.mic='<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>';ICON.download='<path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M4.5 19.5h15"/>';ICON.send='<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4z"/>';
