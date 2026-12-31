/* ===================== v8.0 현장 업무 줄이기: 출장 모드 · 지적사항 · 사진 가져오기·공유 · 오늘 할 일 =====================
   출장 모드(localStorage ed-trip — 이 기기만): 출장 갈 학교를 고르고 시작 → 찍는 사진은 위치(GPS)로 가까운 학교 사업에 자동으로 들어가고(학교 위치는 출장 사진으로 배움 plan.geo),
   '출장 끝'이면 들른 학교를 모두 묶은 출장복명서 한 장(tripMulti). 지적사항 p.sup.issues [{id,date,ts,ph,loc,txt,due,st:'open'|'sent'|'done',sent,fix,done}] —
   사진에서 '지적사항으로', 업체에 보내기(공유창·업무메일), 조치 사진을 넣으면 전·후 쌍, 준공 전에 남은 것 모아 보기. 받은 사진 가져오기(phImport — EXIF 날짜·위치로 사업·날짜 자동).
   날짜별 사진 공유(공유창·zip)·드라이브 보기 링크(그 날짜 폴더를 '링크 있는 사람 보기'로). 홈 맨 위 '오늘 할 일'(todayItems — 모든 사업의 기한을 늦은 것부터). */
function tripLS(){try{return JSON.parse(localStorage.getItem('ed-trip')||'null')}catch(e){return null}}
function tripSave(T){try{if(T)localStorage.setItem('ed-trip',JSON.stringify(T));else localStorage.removeItem('ed-trip')}catch(e){}}
function tripOn(){var T=tripLS();return !!(T&&T.on)}
function issuesOf(p){var s=supOf(p);return s.issues||(s.issues=[])}
function issOpen(p){return issuesOf(p).filter(function(i){return i.st!=='done'})}
function dayAdd(n,d){var x=d?new Date(d):new Date();x.setDate(x.getDate()+n);return ymd(x)}
function shortD(d){return d?String(d).slice(5).replace('-','.'):''}
/* 위치: 두 점 거리(m), 학교 위치 배우기, 가까운 사업 찾기 */
function geoDist(a,b){var R=6371e3,r=Math.PI/180,dl=(b.lat-a.lat)*r,dn=(b.lng-a.lng)*r,x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dn/2)*Math.sin(dn/2);return 2*R*Math.asin(Math.min(1,Math.sqrt(x)))}
function geoLearn(p,g){if(!p||!g)return;var sib=p.biz?bizSibs(p):[p];if(!sib.length)sib=[p];var pl=planOf(sib[0]),o=pl.geo;
  if(!o||geoDist(o,g)>1500)o={lat:g.lat,lng:g.lng,n:1};else{var n=Math.min(o.n||1,19);o={lat:(o.lat*n+g.lat)/(n+1),lng:(o.lng*n+g.lng)/(n+1),n:n+1}}
  sib.forEach(function(s){planOf(s).geo=o})}
function geoNear(g,cand){var best=null,bd=1e9;(cand||S.projs||[]).forEach(function(p){var o=p&&p.plan&&p.plan.geo;if(!o||p.test&&!cand)return;var d=geoDist(o,g);if(d<bd){bd=d;best=p}});return bd<=600?best:null}
/* 출장 중이면 카메라가 늘 위치를 받게 */
var _camCfg80=camCfg;camCfg=function(){var c=_camCfg80.apply(this,arguments);if(tripOn())c.geo=true;return c};
var GEO_SAVE=0;
var _phMeta80=PHDB.meta;PHDB.meta=function(m){try{if(m&&m.geo&&!m.gchk&&!m.video){m.gchk=1;var T=tripLS();if(T&&T.on){m.trip=T.id;var cand=(T.pids||[]).map(projById).filter(Boolean),nr=geoNear(m.geo,cand)||geoNear(m.geo);
      if(nr&&nr.id!==m.pid){var cp=projById(m.pid),same=cp&&nr.biz&&cp.biz===nr.biz;if(!same){m.pid=nr.id;m.pname=nr.name;toast('위치로 ‘'+(nr.bizName||nr.name)+'’ 사진에 넣었어요.',2600)}}
      else if(!nr){var p=projById(m.pid);if(p&&(T.pids||[]).indexOf(p.id)>=0){geoLearn(p,m.geo);clearTimeout(GEO_SAVE);GEO_SAVE=setTimeout(function(){PDB.save(S.projs)},3000)}}}}}catch(e){}
  return _phMeta80.apply(PHDB,arguments)};
/* 음성으로 적기(크롬·삼성인터넷, 한국어) */
function micOk(){return !!(window.SpeechRecognition||window.webkitSpeechRecognition)}
function micTo(inp,btn){var R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){toast('이 브라우저는 음성 입력을 지원하지 않아요. 키보드의 마이크를 쓰세요.',4000);return}
  if(micTo.cur){try{micTo.cur.stop()}catch(e){}micTo.cur=null;return}var r=new R();r.lang='ko-KR';r.interimResults=false;r.maxAlternatives=1;micTo.cur=r;if(btn)btn.classList.add('on');
  r.onresult=function(e){var t=Array.from(e.results).map(function(x){return x[0].transcript}).join(' ').trim();if(t){inp.value=(inp.value?inp.value.replace(/\s+$/,'')+' ':'')+t;inp.dispatchEvent(new Event('change'))}};
  r.onerror=function(e){if(e.error==='not-allowed')toast('마이크 권한을 허락해 주세요.');};r.onend=function(){micTo.cur=null;if(btn)btn.classList.remove('on')};try{r.start()}catch(e){micTo.cur=null;if(btn)btn.classList.remove('on')}}
function micBtn(id){return micOk()?'<button type="button" class="chip tm-mic" data-mic="'+id+'" aria-label="말로 적기">'+ico('mic')+'말로</button>':''}
function micBind(root){root.querySelectorAll('[data-mic]').forEach(function(b){b.addEventListener('click',function(){var i=$(b.dataset.mic);if(i)micTo(i,b)})})}
/* ---------- 받은 사진 가져오기: EXIF 날짜·GPS ---------- */
function exifRead(buf){var v=new DataView(buf),o={};try{if(v.getUint16(0)!==0xFFD8)return o;var off=2;while(off<v.byteLength-4){var mk=v.getUint16(off),len=v.getUint16(off+2);if(mk===0xFFE1&&v.getUint32(off+4)===0x45786966){var t=off+10,le=v.getUint16(t)===0x4949,u16=function(p){return v.getUint16(p,le)},u32=function(p){return v.getUint32(p,le)};
      var ifd=function(p){var n=u16(p),E={};for(var i=0;i<n;i++){var e=p+2+i*12;E[u16(e)]={type:u16(e+2),cnt:u32(e+4),vo:e+8}}return E};
      var str=function(x){var a=x.cnt>4?t+u32(x.vo):x.vo,s='';for(var i=0;i<x.cnt-1;i++)s+=String.fromCharCode(v.getUint8(a+i));return s};
      var rat=function(x){var a=t+u32(x.vo),r=[];for(var i=0;i<x.cnt;i++)r.push(u32(a+i*8)/(u32(a+i*8+4)||1));return r};
      var I0=ifd(t+u32(t+4)),dt='';if(I0[0x8769]){var EX=ifd(t+u32(I0[0x8769].vo));if(EX[0x9003])dt=str(EX[0x9003])}if(!dt&&I0[0x0132])dt=str(I0[0x0132]);
      var m=/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/.exec(dt);if(m)o.date=new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5],+m[6]);
      if(I0[0x8825]){var G=ifd(t+u32(I0[0x8825].vo));if(G[2]&&G[4]){var la=rat(G[2]),ln=rat(G[4]),f=function(a){return a[0]+a[1]/60+a[2]/3600},lat=f(la),lng=f(ln);if(G[1]&&String.fromCharCode(v.getUint8(G[1].vo))==='S')lat=-lat;if(G[3]&&String.fromCharCode(v.getUint8(G[3].vo))==='W')lng=-lng;if(lat||lng)o.geo={lat:lat,lng:lng}}}
      return o}if((mk&0xFF00)!==0xFF00)break;off+=2+len}}catch(e){}return o}
async function phImport(files,opt){opt=opt||{};await phLoad();var out=[],have={};(S.photos||[]).forEach(function(m){if(m.src)have[m.src]=1});var byGeo=0;
  for(var f of files){if(!/^image\//.test(f.type||'')&&!/\.(jpe?g|png|heic|webp)$/i.test(f.name||''))continue;var key=(f.name||'')+'|'+f.size;if(have[key])continue;
    var buf=await f.arrayBuffer(),ex=exifRead(buf),bm;try{bm=await createImageBitmap(f)}catch(e){continue}
    var d=ex.date||kakaoDate(f.name)||new Date(f.lastModified||Date.now()),p=opt.pid?projById(opt.pid):null;if(!p&&ex.geo){p=geoNear(ex.geo);if(p)byGeo++}if(!p&&!opt.noCur)p=curProj();
    var t=document.createElement('canvas'),k=320/Math.max(bm.width,bm.height);t.width=Math.round(bm.width*k);t.height=Math.round(bm.height*k);t.getContext('2d').drawImage(bm,0,0,t.width,t.height);
    var m={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),pid:p?p.id:'',pname:p?p.name:'미분류',date:ymd(d),ts:d.getTime(),tpl:'',board:[],loc:opt.loc||'',work:'',vendor:opt.vendor||'',tags:(opt.tags||[]).slice(),th:t.toDataURL('image/jpeg',0.7),w:bm.width,h:bm.height,orig:false,synced:false,src:key,imp:1,gchk:1};
    if(ex.geo)m.geo=ex.geo;await PHDB.put(m,new Blob([buf],{type:f.type||'image/jpeg'}));(S.photos||(S.photos=[])).push(m);have[key]=1;out.push(m)}
  out.byGeo=byGeo;if(out.length)syncKick();return out}
function phImportPick(opt,done){pickFile('image/*',async function(f){toast('사진을 읽는 중…',8000);
  var A=await phImport(f,opt);var by={};A.forEach(function(m){by[m.pname]=(by[m.pname]||0)+1});
  toast(A.length?A.length+'장을 넣었어요 — '+Object.keys(by).map(function(k){return k+' '+by[k]+'장'}).join(', ')+(A.byGeo?' (위치로 '+A.byGeo+'장 자동)':''):'새로 넣을 사진이 없어요(이미 넣은 사진은 건너뛰어요).',5000);if(done)done(A)},{many:1})}
/* ---------- 사진 공유: 공유창(카톡·밴드·메일) · 드라이브 보기 링크 ---------- */
async function phFiles(A,max){var fs=[];for(var m of A.slice(0,max||30)){if(m.video)continue;var bl=await PHDB.blob(m.id);if(bl)fs.push(new File([bl],m.date.replace(/-/g,'')+'_'+(m.loc?m.loc.replace(/[\\\/:*?"<>|\s]/g,'')+'_':'')+m.id+'.jpg',{type:'image/jpeg'}))}return fs}
/* 파일 고르기는 모두 이것으로: 칸을 화면에(안 보이게) 붙여 두고 누른다 — 붙이지 않으면 폰에서 고르는 사이 브라우저가 칸을 치워 고른 파일이 사라질 수 있다. o = {many 여러 개, cam 카메라} */
/* 아이폰·아이패드는 모르는 확장자(.dwg·.hwpx)를 적어 두면 그 파일이 흐려져 못 고른다 → 종류를 가리지 않는다 */
if(IOS)document.addEventListener('click',function(e){var i=e.target;if(i&&i.matches&&i.matches('input[type=file]')&&/\./.test(i.accept||''))i.removeAttribute('accept')},true);
function pickFile(acc,cb,o){var i=document.createElement('input'),x=$('pickF');if(x)x.remove();o=o||{};i.type='file';i.id='pickF';i.hidden=true;if(acc)i.accept=acc;if(o.many)i.multiple=true;if(o.dir)i.webkitdirectory=true;if(o.cam)i.capture='environment';i.addEventListener('change',function(){var f=[].slice.call(i.files);i.remove();if(f.length)cb(f)});document.body.appendChild(i);i.click()}
function dlBlob(bl,name){var a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href)},800)}
async function clipCopy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){var x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();var ok=false;try{ok=document.execCommand('copy')}catch(e2){}x.remove();return ok}}
async function phShareSet(A,text){A=A.filter(function(m){return !m.video});if(!A.length){toast('공유할 사진이 없어요.');return}var fs=await phFiles(A,30);
  if(navigator.canShare&&navigator.canShare({files:fs})){try{await navigator.share({files:fs,text:text,title:text});return}catch(e){if(e&&e.name==='AbortError')return}}
  await clipCopy(text);var z=await zipMake(await Promise.all(fs.map(async function(f){return {name:f.name,data:new Uint8Array(await f.arrayBuffer())}})),'application/zip');dlBlob(z,'현장사진_'+A[0].date+'.zip');toast('이 기기는 공유창이 없어서 사진을 zip으로 내려받았어요(설명 글은 복사됨).',4500)}
async function phDayLink(A){if(!syncOn()){toast('드라이브가 연결돼 있어야 링크를 만들 수 있어요(사진 › 설정·연결).',4500);return}
  var un=A.filter(function(m){return !m.synced});if(un.length){toast('안 올라간 사진 '+un.length+'장을 먼저 올리는 중…',6000);await syncKick()}
  var by={};A.forEach(function(m){var k=m.pid+'|'+m.date;(by[k]=by[k]||[]).push(m)});var lines=[];
  for(var k in by){var m0=by[k][0],PP=projById(m0.pid),f=await gDir(phPath(m0));
    try{await gApi('https://www.googleapis.com/drive/v3/files/'+f+'/permissions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:'reader',type:'anyone'})})}catch(e){toast('링크 공개를 못 했어요: '+e.message,5000);return}
    lines.push('['+((PP&&(PP.bizName||PP.name))||m0.pname)+(PP&&PP.trade?' · '+PP.trade:'')+'] '+m0.date+' 현장사진 '+by[k].length+'장\nhttps://drive.google.com/drive/folders/'+f)}
  var t=lines.join('\n\n');await clipCopy(t);if(navigator.share&&MOB){try{await navigator.share({text:t});return}catch(e){}}toast('링크를 복사했어요 — 링크가 있는 사람은 로그인 없이 볼 수 있어요.',4500)}

/* 사진 보기: 말로 메모, 지적사항으로, 사업 바꾸기 */
var _phView80=phView;phView=async function(id){await _phView80.apply(this,arguments);var m=(S.photos||[]).filter(function(x){return x.id===id})[0],ov=document.querySelector('.esheet'),mi=$('phMemo');if(!m||!ov||!mi)return;
  var sec=mi.closest('.es-sec'),iss=null,ip=null;(S.projs||[]).some(function(p){var i=issuesOf(p).filter(function(x){return x.ph===id||x.fix===id})[0];if(i){iss=i;ip=p}return !!i});
  var x=document.createElement('div');x.className='tm-pv';x.innerHTML=micBtn('phMemo')+(iss?'<button type="button" class="chip on" id="pvIss">'+ico('flag')+(iss.fix===id?'조치 사진 · ':'지적 · ')+esc(iss.txt.slice(0,20))+'</button>':'<button type="button" class="chip" id="pvIss">'+ico('flag')+'지적사항으로</button>')+
    '<select id="pvPj" class="ovsel" aria-label="사업 바꾸기"><option value="">사업: 미분류</option>'+(S.projs||[]).map(function(p){return '<option value="'+esc(p.id)+'"'+(p.id===m.pid?' selected':'')+'>'+esc(p.name)+'</option>'}).join('')+'</select>';
  sec.appendChild(x);micBind(x);
  $('pvIss').addEventListener('click',function(){if(iss){closeSheet();issueList(ip)}else{var p=projById(m.pid)||curProj();if(!p){toast('먼저 사진의 사업을 고르세요.');return}issueForm(p,null,m)}});
  $('pvPj').addEventListener('change',function(){var p=projById(this.value);m.pid=p?p.id:'';m.pname=p?p.name:'미분류';m.synced=false;PHDB.meta(m);syncKick();toast('사업을 바꿨어요'+(p?' — '+p.name:''));if(S.tab==='photo')renderPhoto()})};
/* ---------- 지적사항 ---------- */
function issueForm(p,it,ph){closeSheet();var isNew=!it;it=it||{id:pid(),date:ymd(),ts:Date.now(),ph:ph?ph.id:'',loc:ph?ph.loc||'':'',txt:ph?ph.memo||ph.work||'':'',due:dayAdd(7),st:'open'};
  var P=projById(it.ph?((S.photos||[]).filter(function(x){return x.id===it.ph})[0]||{}).pid:'')||p,phm=it.ph?(S.photos||[]).filter(function(x){return x.id===it.ph})[0]:null;if(isNew&&dfDoneOf(P))it.df=1;
  var ov=document.createElement('div');ov.className='esheet';ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('flag')+'</span><div><b>'+(it.df?(isNew?'하자 적기':'하자'):isNew?'지적사항 등록':'지적사항')+'</b><div class="mini">'+esc(p.name)+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
    (phm?'<img src="'+phm.th+'" alt="" class="is-ph">':'')+'<div class="es-sec" id="isDwS" hidden></div><div class="es-sec"><h4>위치</h4><input aria-label="위치" type="text" id="isL" value="'+esc(it.loc)+'" placeholder="예: 2층 복도 분전반"></div>'+
    '<div class="es-sec"><h4>지적 내용 '+micBtn('isT')+'</h4><textarea id="isT" rows="3" placeholder="예: 분전반 내 접지선 미결선 — 결선 후 조치 사진 제출">'+esc(it.txt)+'</textarea><div class="tr-q" style="margin-top:6px">'+ISS_QUICK.map(function(q){return '<button type="button" class="chip" data-iq="'+esc(q)+'">'+esc(q)+'</button>'}).join('')+'</div></div>'+
    '<div class="g3"><div class="es-sec"><h4>조치 기한</h4><input type="date" id="isD" aria-label="조치 기한" value="'+esc(it.due||'')+'"></div><div class="es-sec"><h4>상태</h4><div class="seg" id="isS">'+[['open','미조치'],['sent','요청함'],['done','조치 완료']].map(function(s){return '<button type="button" data-v="'+s[0]+'" aria-pressed="'+(it.st===s[0])+'">'+s[1]+'</button>'}).join('')+'</div></div></div>'+
    '<div class="g3 mk-act">'+(isNew?'':'<button type="button" id="isDel">삭제</button>')+'<button type="button" class="primary" id="isOk">저장</button></div></div>';
  document.body.appendChild(ov);ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});$('esX').addEventListener('click',closeSheet);micBind(ov);try{dwBlock(P,it)}catch(e){}
  ov.querySelectorAll('[data-iq]').forEach(function(b){b.addEventListener('click',function(){var t=$('isT');t.value=(t.value?t.value.replace(/\s+$/,'')+' ':'')+b.dataset.iq})});
  ov.querySelectorAll('#isS button').forEach(function(b){b.addEventListener('click',function(){it.st=b.dataset.v;ov.querySelectorAll('#isS button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})})});
  $('isOk').addEventListener('click',function(){if(ISS_DW.it===it){if(ISS_DW.v)it.dw=ISS_DW.v;else delete it.dw}it.loc=$('isL').value.trim();it.txt=$('isT').value.trim();it.due=$('isD').value;if(!it.txt){toast('지적 내용을 적어 주세요.');return}if(it.st==='done'&&!it.done)it.done=ymd();
    if(isNew){issuesOf(P).push(it);if(phm){if(phm.tags.indexOf('지적사항')<0)phm.tags.push('지적사항');if(!phm.memo)phm.memo=it.txt;PHDB.meta(phm)}}
    PDB.save(S.projs).then(function(){closeSheet();if(isNew&&it.st!=='done')issAfterSave(P);else toast(isNew?'지적사항을 넣었어요.':'저장했어요.',3500);issueRefresh()})});
  if(!isNew)$('isDel').addEventListener('click',function(){var L=issuesOf(P);L.splice(L.indexOf(it),1);PDB.save(S.projs).then(function(){closeSheet();issueRefresh()})})}
var ISS_QUICK=['조치 후 사진 제출','재시공','자재 승인 후 시공','덮기 전 확인 요청','안전시설 보완','시방서 기준 준수'];
function issueRefresh(){if(S.tab==='photo')renderPhoto();else if(S.tab==='home')renderHome7();else if(S.tab==='pj')renderPj()}
function issueList(p,flt){closeSheet();var all=!p,L=[],V={f:flt||'open'};var collect=function(){L=[];(all?(S.projs||[]).filter(function(x){return !x.test||TS.on}):[p]).forEach(function(x){issuesOf(x).forEach(function(i){L.push({p:x,i:i})})})};collect();
  var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});
  var thumb=function(id){var m=id&&(S.photos||[]).filter(function(x){return x.id===id})[0];return m?'<img src="'+m.th+'" alt="">':'<i class="is-noph">사진 없음</i>'};
  function draw(){var td=ymd(),V2=L.filter(function(r){return V.f==='all'||(V.f==='open'?r.i.st!=='done':r.i.st==='done')}).sort(function(a,b){return String(a.i.due||'9').localeCompare(String(b.i.due||'9'))}),no=L.filter(function(r){return r.i.st!=='done'}).length;
    var h='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('flag')+'</span><div><b>지적사항</b><div class="mini">'+esc(all?'모든 사업':p.name)+' · 미조치 '+no+'건 / 전체 '+L.length+'건</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
    h+='<div class="seg full"><button type="button" data-if="open" aria-pressed="'+(V.f==='open')+'">미조치</button><button type="button" data-if="done" aria-pressed="'+(V.f==='done')+'">조치 완료</button><button type="button" data-if="all" aria-pressed="'+(V.f==='all')+'">전체</button></div>';
    if(!all)h+='<div class="tr-q" style="margin:8px 0"><button type="button" class="chip" id="isNew">+ 지적 추가</button>'+(no?'<button type="button" class="chip" id="isSend">업체에 보내기</button>':'')+(L.length?'<button type="button" class="chip" id="isPr">조치 현황 인쇄</button>':'')+'</div>';
    else h+='<div class="mini" style="margin:8px 0">업체에 보내기·인쇄는 사업을 고르면 나와요(아래 사업 이름을 누르세요).</div>';
    h+=V2.length?V2.map(function(r){var i=r.i,late=i.st!=='done'&&i.due&&i.due<td;return '<div class="is-row'+(i.st==='done'?' ok':late?' late':'')+'"><div class="is-im">'+thumb(i.ph)+(i.fix?'<span class="is-ar">→</span>'+thumb(i.fix):'')+'</div><div class="is-b">'+(all?'<button type="button" class="linkbtn" data-ipj="'+esc(r.p.id)+'">'+esc(r.p.name)+'</button>':'')+'<b>'+esc(i.txt)+'</b><span class="mini">'+esc([i.loc,'지적 '+shortD(i.date),i.st==='done'?'조치 '+shortD(i.done||''):i.due?(late?'기한 지남 ':'기한 ')+shortD(i.due):'',i.st==='sent'?'요청함':''].filter(Boolean).join(' · '))+'</span><div class="is-a">'+
      (i.st!=='done'?'<button type="button" class="chip" data-ifx="'+esc(i.id)+'">조치 사진 넣기</button><button type="button" class="chip" data-idn="'+esc(i.id)+'">조치 완료</button>':'<button type="button" class="chip" data-idn="'+esc(i.id)+'">다시 열기</button>')+'<button type="button" class="chip" data-ied="'+esc(i.id)+'">고치기</button></div></div></div>'}).join(''):'<div class="v7-note">'+(V.f==='open'?'미조치 지적사항이 없어요. 사진을 열고 ‘지적사항으로’를 누르면 여기 모여요.':'없어요.')+'</div>';
    h+='</div>';var y=ov.querySelector('.es-box')?ov.querySelector('.es-box').scrollTop:0;ov.innerHTML=h;ov.querySelector('.es-box').scrollTop=y;$('esX').addEventListener('click',closeSheet);
    var find=function(id){return L.filter(function(r){return r.i.id===id})[0]};
    ov.querySelectorAll('[data-if]').forEach(function(b){b.addEventListener('click',function(){V.f=b.dataset.if;draw()})});
    ov.querySelectorAll('[data-ipj]').forEach(function(b){b.addEventListener('click',function(){issueList(projById(b.dataset.ipj),V.f)})});
    ov.querySelectorAll('[data-ied]').forEach(function(b){b.addEventListener('click',function(){var r=find(b.dataset.ied);issueForm(r.p,r.i)})});
    ov.querySelectorAll('[data-idn]').forEach(function(b){b.addEventListener('click',function(){var r=find(b.dataset.idn);if(r.i.st==='done'){r.i.st='open';delete r.i.done}else{r.i.st='done';r.i.done=ymd()}PDB.save(S.projs).then(draw)})});
    ov.querySelectorAll('[data-ifx]').forEach(function(b){b.addEventListener('click',function(){var r=find(b.dataset.ifx);phImportPick({pid:r.p.id,tags:['시공 후'],loc:r.i.loc},function(A){if(!A.length)return;var m=A[0];m.memo='조치: '+r.i.txt;PHDB.meta(m);r.i.fix=m.id;r.i.st='done';r.i.done=m.date||ymd();PDB.save(S.projs).then(function(){toast('조치 사진을 넣고 조치 완료로 바꿨어요.');draw()})})})});
    var nw=$('isNew');if(nw)nw.addEventListener('click',function(){issueForm(p)});var sd=$('isSend');if(sd)sd.addEventListener('click',function(){issueSend(p)});var pr=$('isPr');if(pr)pr.addEventListener('click',function(){issuePrint(p)})}
  draw()}
function issueText(p,L){var pl=planOf(p),M=mailLS(),me=M.me||{},due=L.map(function(i){return i.due}).filter(Boolean).sort()[0]||'',fd=function(d){return d?d.replace(/^(\d{4})-0?(\d+)-0?(\d+)$/,'$1. $2. $3.'):''};
  return '[지적사항 조치 요청] '+(p.name)+'\n'+(pl.builder?pl.builder+' 귀하\n':'')+'\n현장 점검 결과 아래 사항을 조치하시고'+(due?' '+fd(due)+'까지':'')+' 조치 전·후 사진을 보내 주시기 바랍니다.\n\n'+
    L.map(function(i,n){return (n+1)+'. '+(i.loc?'('+i.loc+') ':'')+i.txt+(i.due?' — 기한 '+fd(i.due):'')}).join('\n')+'\n\n'+[me.inst,me.name,me.tel].filter(Boolean).join(' ')}
async function issueSend(p){var L=issOpen(p);if(!L.length){toast('미조치 지적사항이 없어요.');return}closeSheet();var txt=issueText(p,L),pl=planOf(p);
  var ov=document.createElement('div');ov.className='esheet';ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('send')+'</span><div><b>업체에 지적사항 보내기</b><div class="mini">'+esc(p.name)+' · '+L.length+'건'+(pl.builder?' · '+esc(pl.builder):'')+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
    '<div class="es-sec"><h4>보낼 글 <span class="mini">고쳐도 돼요</span></h4><textarea id="isTx" rows="10">'+esc(txt)+'</textarea></div><label class="tr-src on"><input type="checkbox" id="isPh" checked><span><b>지적 사진 함께 보내기</b><em class="mini">사진 있는 지적 '+L.filter(function(i){return i.ph}).length+'장</em></span></label>'+
    '<div class="g3 mk-act"><button type="button" class="primary" id="isShr">카톡·문자로 (공유창)</button><button type="button" id="isGm">구글 메일로</button><button type="button" id="isMl">업무메일로</button></div><div class="mini" style="margin-top:6px">보내면 상태가 ‘요청함’으로 바뀌고 기록·보고에 남아요.</div></div>';
  document.body.appendChild(ov);ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});$('esX').addEventListener('click',closeSheet);
  var phs=function(){return $('isPh').checked?L.map(function(i){return (S.photos||[]).filter(function(m){return m.id===i.ph})[0]}).filter(Boolean):[]};
  var mark=function(how){var d=ymd();L.forEach(function(i){if(i.st==='open')i.st='sent';i.sent=d});var sp=supOf(p);sp.logs=sp.logs||[];sp.logs.push({id:Date.now().toString(36),stage:'build',kind:'점검',date:d,title:'지적사항 '+L.length+'건 조치 요청('+how+')',memo:$('isTx').value,st:'in',ts:Date.now()});return PDB.save(S.projs)};
  $('isShr').addEventListener('click',function(){var t=$('isTx').value,A=phs();busyBtn($('isShr'),(async function(){var fs=await phFiles(A,20);if(navigator.share){try{var o={text:t};if(fs.length&&navigator.canShare&&navigator.canShare({files:fs}))o.files=fs;await navigator.share(o)}catch(e){if(e&&e.name==='AbortError')return;await clipCopy(t);toast('글을 복사했어요.')}}else{await clipCopy(t);toast('이 기기는 공유창이 없어요 — 글을 복사했어요. 업무메일로 보내기를 쓰세요.',4500);return}await mark('공유');closeSheet();toast('보냈어요 — 요청함으로 표시했어요.')})())});
  $('isGm').addEventListener('click',function(){var t=$('isTx').value,A=phs();busyBtn($('isGm'),phFiles(A,20).then(function(F){gmConfirm({to:mailTo(p),subj:'[지적사항 조치 요청] '+p.name,body:t,files:gmFs(F)},function(to){if(!pl.builderEmail)pl.builderEmail=gmTo(to)[0];mark('구글 메일').then(function(){closeSheet();toast('보냈어요 — 요청함으로 표시했어요.')})})}))});
  $('isMl').addEventListener('click',function(){var t=$('isTx').value,A=phs(),M=mailLS();busyBtn($('isMl'),(async function(){await clipCopy(t);if(A.length){var fs=await phFiles(A,30),z=await zipMake(await Promise.all(fs.map(async function(f){return {name:f.name,data:new Uint8Array(await f.arrayBuffer())}})),'application/zip');dlBlob(z,'지적사항_사진_'+ymd()+'.zip')}
    var u=M.url;if(!u){u=prompt('업무메일 주소(처음 한 번만) — 예: 교육청 메일 웹 주소','https://');if(u&&/^https?:\/\/./.test(u)){M.url=u;M.mt=Date.now();try{localStorage.setItem('ed-mails',JSON.stringify(M))}catch(e){}}else u=''}
    if(u)window.open(u,'_blank','noopener');else if(pl.builderEmail)location.href='mailto:'+encodeURIComponent(pl.builderEmail)+'?subject='+encodeURIComponent('[지적사항 조치 요청] '+p.name);
    await mark('메일');closeSheet();toast('글을 복사했어요'+(A.length?'·사진 zip을 내려받았어요':'')+' — 메일에 붙여 넣고 첨부하세요.',5000)})())})}
async function issuePrint(p){var L=issuesOf(p).slice().sort(function(a,b){return String(a.date).localeCompare(String(b.date))}),ids=[];L.forEach(function(i){if(i.ph)ids.push(i.ph);if(i.fix)ids.push(i.fix)});
  var M={};(S.photos||[]).forEach(function(m){if(ids.indexOf(m.id)>=0)M[m.id]=m});var ks=Object.keys(M),U=await photoUrls(ks.map(function(k){return M[k]})),UR={};ks.forEach(function(k,n){UR[k]=U[n]});
  var im=function(id){return id&&UR[id]?'<img src="'+UR[id]+'" style="width:100%;max-height:52mm;object-fit:contain">':''};
  openPrint('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>지적사항 조치 현황</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><style>'+PRINT_CSS+'@page{size:A4 landscape;margin:10mm}td{text-align:left}tr{page-break-inside:avoid}.c{text-align:center;white-space:nowrap}</style></head><body><div class="bar"><button onclick="print()">인쇄 · PDF로 저장</button></div><h1>지적사항 조치 현황</h1><table style="margin-bottom:8px"><tr><th>공사명</th><td contenteditable="true">'+esc(p.name)+'</td><th>시공사</th><td contenteditable="true">'+esc(planOf(p).builder||'')+'</td></tr></table>'+
    '<table><tr><th style="width:28px">번호</th><th>위치·지적 내용</th><th style="width:26%">지적 사진</th><th style="width:26%">조치 사진</th><th style="width:64px">지적일</th><th style="width:64px">조치일</th><th style="width:56px">상태</th></tr>'+L.map(function(i,n){return '<tr><td class="c">'+(n+1)+'</td><td contenteditable="true">'+(i.loc?'<b>'+esc(i.loc)+'</b><br>':'')+esc(i.txt)+'</td><td>'+im(i.ph)+(i.dw&&i.dw.img?'<img src="'+i.dw.img+'" style="width:100%;max-height:40mm;object-fit:contain;margin-top:2mm">':'')+'</td><td>'+im(i.fix)+'</td><td class="c">'+esc(i.date||'')+'</td><td class="c">'+esc(i.done||'')+'</td><td class="c">'+(i.st==='done'?'완료':i.st==='sent'?'요청':'미조치')+'</td></tr>'}).join('')+'</table></body></html>')}
/* ---------- 출장 모드 ---------- */
function tripMode(){closeSheet();var T=tripLS()||{on:false,pids:[]},pick=!T.on,sel={},TG=[];(T.pids||[]).forEach(function(i){sel[i]=1});
  var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});
  function draw(){var td=ymd(),h='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('pin')+'</span><div><b>'+(T.on?'출장 중 · '+esc(shortD(T.date)):'출장 시작')+'</b><div class="mini">'+(T.on?'학교를 누르고 찍으면 그 사업으로 들어가요. 위치가 잡히면 가까운 학교로 자동으로 넣어요.':'오늘 들를 학교(사업)를 고르세요. 끝나면 들른 곳을 묶은 복명서 한 장이 나와요.')+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
    if(pick){var L=(S.projs||[]).filter(function(p){return !p.test||TS.on||sel[p.id]})/* 연습용은 뺀다(695) */,seen={},G=[];L.forEach(function(p){var k=p.biz||p.id;if(!seen[k]){seen[k]={n:p.bizName||p.name,school:(p.plan||{}).school||'',L:[],st:bizStage(p).cur};G.push(seen[k])}seen[k].L.push(p)});G.forEach(function(g){g.r=tmRank(g);g.L.sort(function(a,b){return trdCmp(a.trade,b.trade)})});G.sort(function(a,b){return a.r-b.r||a.n.localeCompare(b.n)});if(!T.on&&!ov._pre){ov._pre=1;var g0=G.filter(function(g){return g.r===0});if(!Object.keys(sel).length&&g0.length===1)g0[0].L.forEach(function(p){sel[p.id]=1})}TG=G;
      h+=G.length?G.map(function(g,gi){var all=g.L.every(function(p){return sel[p.id]});var one=g.L.length===1;return '<div class="tp-g'+(g.L.some(function(p){return sel[p.id]})?' on':'')+'"><button type="button" class="tp-h" data-tg="'+gi+'" aria-pressed="'+all+'"><i class="tp-c'+(all?' on':'')+'">✓</i><b>'+esc(g.n)+'</b>'+(one&&g.L[0].trade?tradeTag(g.L[0].trade):'')+'<em class="'+(g.r===0?'on':'')+'">'+(['공사 중','발주','준공','설계','하자담보'][g.r]||'')+'</em></button>'+(one?'':'<div class="tp-l">'+g.L.map(function(p){return '<label class="tp-p'+(sel[p.id]?' on':'')+'" style="--c:'+trC(p)+'"><input type="checkbox" data-tpk="'+esc(p.id)+'"'+(sel[p.id]?' checked':'')+'>'+esc(p.trade||p.name)+(p.plan&&p.plan.geo?' <small>위치</small>':'')+'</label>'}).join('')+'</div>')+'</div>'}).join(''):'<div class="v7-note">사업이 없어요. 홈에서 사업을 먼저 넣으세요.</div>';h+=dfTripHtml(Object.assign({},T,{on:false}));if(!T.on)h+=tripLastHtml();
      h+='<div class="g3 mk-act">'+(T.on?'<button type="button" id="tmBack">돌아가기</button>':'')+'<button type="button" class="primary" id="tmStart">'+(T.on?'학교 바꾸기':'출장 시작')+' ('+(function(){var z={};Object.keys(sel).forEach(function(i){var p=projById(i);if(p)z[p.biz||p.id]=1});return Object.keys(z).length+(T.dfs||[]).filter(function(i){return !Object.keys(sel).some(function(q){var p=projById(q),w=p&&WJ.rows?wjMatch(p):null;return w&&w.id===i})}).length})()+'곳)</button></div>'}
    else{var P=(T.pids||[]).map(projById).filter(Boolean),ph=(S.photos||[]).filter(function(m){return m.date===T.date});
      h+=tmCards(P,ph);
      var un=ph.filter(function(m){return !m.pid||(T.pids||[]).indexOf(m.pid)<0}).length;
      h+=ofLine(P)+dfTripHtml(T);
      h+='<div class="tr-q" style="margin:10px 0"><button type="button" class="chip" id="tmPick">+ 학교 바꾸기</button><button type="button" class="chip" id="tmImp">받은 사진 가져오기</button>'+(un?'<button type="button" class="chip" id="tmPh">다른 사업 사진 '+un+'장</button>':'')+'</div>';
      h+='<div class="g3 mk-act"><button type="button" class="primary" id="tmEnd">출장 끝내기</button></div>'}
    h+='</div>';ov.innerHTML=h;$('esX').addEventListener('click',closeSheet);
    ov.querySelectorAll('[data-tpk]').forEach(function(c){c.addEventListener('change',function(){if(c.checked)sel[c.dataset.tpk]=1;else delete sel[c.dataset.tpk];draw()})});
    ov.querySelectorAll('[data-tg]').forEach(function(b){b.addEventListener('click',function(){var g=TG[+b.dataset.tg];if(!g)return;var all=g.L.every(function(p){return sel[p.id]});g.L.forEach(function(p){if(all)delete sel[p.id];else sel[p.id]=1});var y=ov.querySelector('.es-box').scrollTop;draw();ov.querySelector('.es-box').scrollTop=y})});
    var st=$('tmStart');if(st)st.addEventListener('click',function(){var ids=Object.keys(sel);if(!ids.length&&!(T.dfs||[]).length){toast('학교를 하나 이상 고르세요.');return}if(!T.on){T={on:true,id:pid(),date:ymd(),t0:Date.now(),pids:ids,dfs:T.dfs||[]}}else T.pids=ids;tripSave(T);if(ids.length&&(!S.cur||ids.indexOf(S.cur.p)<0)){S.cur={p:ids[0],r:null};v7save()}pick=false;draw();tmFab();toast('출장 모드 — 찍는 사진에 위치가 같이 저장돼요.',3500)});
    var bk=$('tmBack');if(bk)bk.addEventListener('click',function(){pick=false;draw()});
    var pk=$('tmPick');if(pk)pk.addEventListener('click',function(){pick=true;draw()});
    var im=$('tmImp');if(im)im.addEventListener('click',function(){phImportPick({},function(){draw()})});
    var tp=$('tmPh');if(tp)tp.addEventListener('click',function(){closeSheet();S.phFilter='all';setTab('photo')});
    ov.querySelectorAll('[data-tc]').forEach(function(b){b.addEventListener('click',function(){S.cur={p:b.dataset.tc,r:null};v7save();closeSheet();openCamera()})});
    ov.querySelectorAll('[data-tmt]').forEach(function(b){b.addEventListener('click',function(){S.cur={p:b.dataset.tmt,r:null};v7save();draw()})});ov.querySelectorAll('[data-ti]').forEach(function(b){b.addEventListener('click',function(){var q=projById(b.dataset.ti);if(issOpen(q).length)issueList(q);else issueForm(q)})});
    var sp=$('tmStop');if(sp)sp.addEventListener('click',function(){if(!confirm('출장을 끝내지 않고 취소할까요? (찍은 사진은 그대로 남아요)'))return;tripSave(null);closeSheet();tmFab();if(S.tab==='photo')renderPhoto();else if(S.tab==='home')renderHome7()});
    var en=$('tmEnd');if(en)en.addEventListener('click',function(){tripEnd(T)})}
  draw()}
function tmFab(){}   /* 출장이 시작·끝날 때 부름 — 막대(330)·간단 모드(540)가 감싸 씀 */
/* 들른 학교 모두 묶은 출장복명서 */
async function tripMulti(T){await phLoad();closeSheet();var d=T.date||ymd(),ph=(S.photos||[]).filter(function(m){return m.date===d&&!m.video}),ids=(T.pids||[]).slice();ph.forEach(function(m){if(m.pid&&ids.indexOf(m.pid)<0&&m.trip===T.id)ids.push(m.pid)});
  var P=ids.map(projById).filter(Boolean),who='';try{who=meWho()}catch(e){}
  var V={date:d,who:who,place:Array.from(new Set(P.map(function(p){return (p.plan&&p.plan.school)||p.bizName||p.name}).concat(dfTripTxt(T,d,P).filter(function(g){return !P.some(function(p){var w=WJ.rows?wjMatch(p):null;return w&&w.id===g.sid||(p.plan&&p.plan.school)===g.n})}).map(function(g){return g.n})))).join(', '),purpose:(tripNm({pids:P.map(function(p){return p.id})}).length===1?(P[0].bizName||P[0].name)+' 현장 점검(공정·품질·안전 확인)':'관내 학교 시설공사 현장 점검(공정·품질·안전 확인)')+(dfTripTxt(T,d,P).length?' 및 하자검사':''),content:'',edited:false,withPh:true};
  var issDay=function(p){return issuesOf(p).filter(function(i){return i.date===V.date||(i.st!=='done'&&i.sent)})};
  var auto=function(){return tmBody(P,ph,issDay,dfTripTxt(T,V.date,P))};V.content=auto();
  var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});
  function draw(){if(!V.edited)V.content=auto();var nI=P.reduce(function(a,p){return a+issDay(p).length},0);
    var h='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('sheet')+'</span><div><b>출장복명서'+(tmPlaces(V.place)>1?' ('+tmPlaces(V.place)+'곳)':'')+'</b><div class="mini">사진 '+ph.filter(function(m){return ids.indexOf(m.pid)>=0}).length+'장 · 지적 '+nI+'건을 학교별로 묶었어요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
    h+='<div class="g3"><div class="es-sec"><h4>출장일</h4><input aria-label="출장일" type="date" id="mD" value="'+esc(V.date)+'"></div><div class="es-sec"><h4>출장자</h4><input aria-label="출장자" type="text" id="mW" value="'+esc(V.who)+'" placeholder="직·성명"></div></div><div class="es-sec"><h4>출장지</h4><input aria-label="출장지" type="text" id="mP" value="'+esc(V.place)+'"></div><div class="es-sec"><h4>목적</h4><input aria-label="목적" type="text" id="mO" value="'+esc(V.purpose)+'"></div>';
    h+='<div class="es-sec"><h4>점검 내용 '+micBtn('mC')+'</h4><textarea id="mC" rows="12">'+esc(V.content)+'</textarea><div class="tr-q" style="margin-top:6px"><button type="button" class="chip" id="mRe">초안 다시 쓰기</button></div>'+freeClaudeBox('mCl','mPs')+'</div>';
    h+='<label class="tr-src'+(V.withPh?' on':'')+'"><input type="checkbox" id="mWp"'+(V.withPh?' checked':'')+'><span><b>현장 사진 넣기</b><em class="mini">학교마다 최대 6장(지적 사진 먼저)</em></span></label>';
    h+='<div class="g3 mk-act"><button type="button" class="primary" id="mGo">복명서 만들기 · 인쇄</button></div></div>';
    ov.innerHTML=h;$('esX').addEventListener('click',closeSheet);micBind(ov);
    var keep=function(){V.date=$('mD').value||V.date;V.who=$('mW').value;V.place=$('mP').value;V.purpose=$('mO').value;var c=$('mC').value;if(c!==V.content){V.content=c;V.edited=true}V.withPh=$('mWp').checked};
    ['mD','mW','mP','mO','mC','mWp'].forEach(function(id){$(id).addEventListener('change',keep)});
    $('mRe').addEventListener('click',function(){keep();V.edited=false;draw()});
    freeClaudeBind('mCl','mPs',$('mC'),function(){keep();return '아래는 교육청 시설 담당자가 쓴 출장복명서의 \'점검 내용\' 초안이에요(여러 학교를 하루에 들름). 공문서 말투(~하였음, ~함)로 간결하게 다듬어 주세요. 학교별 □ 묶음과 ○ 표시는 유지하고, 숫자·날짜·위치는 바꾸지 말고, 없는 내용은 지어내지 마세요. 다듬은 본문만 답해 주세요.\n\n[출장일] '+V.date+'\n[목적] '+V.purpose+'\n\n[초안]\n'+V.content},function(){V.content=$('mC').value;V.edited=true});
    $('mGo').addEventListener('click',function(){keep();try{localStorage.setItem('ed-trip-who',V.who)}catch(e){}busyBtn($('mGo'),(async function(){var A=[];
      if(V.withPh)P.forEach(function(p){var I=issuesOf(p).map(function(i){return i.ph}),X=ph.filter(function(m){return m.pid===p.id}).sort(function(a,b){return (I.indexOf(b.id)>=0)-(I.indexOf(a.id)>=0)||a.ts-b.ts});A=A.concat(X.slice(0,6))});
      var issH=P.map(function(p){var I=issDay(p);return I.length?'<b>'+esc((p.plan&&p.plan.school)||p.name)+'</b><br>'+I.map(function(i,n){return (n+1)+'. '+esc((i.loc?i.loc+' ':'')+i.txt)+(i.due?' (기한 '+esc(i.due)+')':'')}).join('<br>'):''}).filter(Boolean).join('<br>');
      var html=await tripReport(A,{date:V.date,who:V.who,place:V.place,purpose:V.purpose,content:esc(V.content).replace(/\n/g,'<br>').replace(/  /g,'&nbsp;&nbsp;'),noMk:true,noPh:true,issueHtml:issH});
      var nm='출장복명서_'+V.date+'.html',f=new File([html],nm,{type:'text/html'});
      for(var p of P){var rec=await fileRec(f),D=docsOf(p),old=D.filter(function(x){return x.step==='s_trip'&&x.name===nm})[0];if(old){old.fid=rec.fid;old.size=f.size;old.ts=Date.now();old.synced=false}else D.push({id:pid(),cat:'trip',step:'s_trip',name:nm,size:f.size,type:'text/html',fid:rec.fid,ts:Date.now(),synced:false});
        var sp=supOf(p);sp.logs=sp.logs||[];var lg=sp.logs.filter(function(l){return l.kind==='출장보고'&&l.date===V.date})[0];if(!lg){lg={id:pid(),stage:'build',kind:'출장보고',date:V.date,title:'',memo:'',st:'ok',ts:Date.now()};sp.logs.push(lg)}lg.title=V.purpose+(function(n){return n>1?' ('+n+'곳)':''})(tripNm({pids:P.map(function(p){return p.id})}).length)}
      await PDB.save(S.projs);syncKick();var cur=tripLS();if(cur&&cur.id===T.id)tripSave(null);tripLastDone(T);tmFab();closeSheet();tripDailyOffer(P);if(S.tab==='home')renderHome7();else if(S.tab==='photo')renderPhoto()})())})}
  draw()}
/* ---------- 무료 Claude 연계(복사 → Claude 앱·웹 → 답 붙여넣기) 공통 상자 ---------- */
/* ---------- 홈 '오늘 할 일' — 모든 사업의 기한을 한 줄로 ---------- */
/* 분리발주라 공종마다 똑같이 나오는 할 일은 한 줄로(전기·통신·소방). 화면에 뿌릴 때만 — 사업 화면은 공종마다 따로 봐야 한다 */
function tdMerge(R){var M={},O=[];R.forEach(function(x){var k=x.p&&x.p.trade&&!x.fn&&x.go!=='iss'?[x.d||'',x.late?1:0,x.t,x.p.biz||x.p.id].join('|'):'';if(!k||!M[k]){var o=Object.assign({},x,{_T:x.p&&x.p.trade?[x.p.trade]:[]});if(k)M[k]=o;O.push(o);return}if(M[k]._T.indexOf(x.p.trade)<0)M[k]._T.push(x.p.trade)});
  O.forEach(function(o){if(o._T.length<2)return;var t=o._T.join('·'),s=String(o.s||''),q=' · '+o.p.trade;o.s=s.indexOf(q)>=0?s.replace(q,' · '+t):s+' · '+t});return O}
function todayItems(){var td=ymd(),lim=dayAdd(14),R=[],seen={};var add=function(o){var k=o.key;if(k&&seen[k])return;if(k)seen[k]=1;o.late=o.d&&o.d<td;R.push(o)};
  var T=tripLS();if(T&&T.on)add({d:T.date,t:'출장 중 · '+(T.pids||[]).length+'곳',s:'끝나면 복명서 한 장으로',go:'trip',key:'trip'});
  (S.projs||[]).forEach(function(p){var nm=(p.bizName||p.name)+(p.trade?' · '+p.trade:'');
    issuesOf(p).forEach(function(i){if(i.st==='done')return;if(!i.due||i.due<=lim)add({d:i.due||i.date,t:'지적 조치: '+(i.loc?i.loc+' ':'')+i.txt,s:nm+(i.st==='sent'?' · 요청함':' · 아직 안 보냄'),go:'iss',p:p})});
    var r=regRows().filter(function(x){return x.p===p&&x.kind==='공사'})[0];if(!r)return;
    if(r.start&&r.start<=dayAdd(3)&&!hasDoc(p,'s_start')&&!sdOf(p,'s_start'))add({d:r.start,t:'착공계 받기',s:nm+(planOf(p).builder?' · '+planOf(p).builder:''),go:'pj',p:p,key:p.id+':start'});
    if(r.end&&r.end<=lim&&!hasDoc(p,'d_report')&&!sdOf(p,'d_report')){var io=issOpen(p).length;add({d:r.end,t:'준공'+(r.end<td?' 지남 — 준공계 확인':' 준비 — 준공계·준공검사')+(io?' (지적 '+io+'건 남음)':''),s:nm,go:'pj',p:p,key:p.id+':end'})}});
  calEvents().forEach(function(e){if(!e.d||e.d>lim||e.k==='df')return;if(e.d<td&&e.k!=='log'&&e.k!=='due')return;var key=(e.p&&e.p.id)+':'+e.k;if(e.k==='start'&&e.kind!=='설계용역'||e.k==='end'&&e.kind!=='설계용역'){if(seen[key])return}add({d:e.d,t:e.t,s:(e.biz||'').split(' · ')[0],go:'pj',p:e.p,key:key+':'+e.d+':'+e.t})});
  return R.sort(function(a,b){return (b.late-a.late)||String(a.d||'9').localeCompare(String(b.d||'9'))})}
var _renderHome780=renderHome7;renderHome7=function(){_renderHome780.apply(this,arguments);var box=$('v-home');if(!box)return;var hello=box.querySelector('.v7-hello');if(!hello)return;
  var R=tdMerge(todayItems()),td=ymd(),more=S.tdMore,h='<div class="td-box"><div class="td-h"><b>오늘 할 일</b><span class="mini">'+(R.length?R.filter(function(x){return x.late}).length+'건 늦음 · 2주 안 '+R.length+'건':'급한 일이 없어요')+'</span><button type="button" class="chip" id="tdTrip">'+ico('pin')+(tripOn()?'출장 중':'출장 시작')+'</button></div>';
  h+=(R.length?R.slice(0,more?40:5).map(function(x,n){return '<button type="button" class="td-it'+(x.late?' late':x.d===td?' now':'')+'" data-td="'+n+'"><i>'+(x.late?'지남':x.d===td?'오늘':esc(shortD(x.d)))+'</i><span><b>'+esc(x.t)+'</b><em>'+esc(x.s||'')+'</em></span></button>'}).join(''):'<div class="v7-note">기한이 2주 안에 있는 일·늦은 일이 여기 모여요(지적 조치·착공계·준공·업체 서류 기한·처리할 기록).</div>')+(R.length>5?'<button type="button" class="linkbtn" id="tdMore">'+(more?'접기':'모두 보기 ('+R.length+')')+'</button>':'')+'</div>';
  hello.insertAdjacentHTML('afterend',h);
  box.querySelectorAll('[data-td]').forEach(function(b){b.addEventListener('click',function(){var x=R[+b.dataset.td];if(x.fn)x.fn();else if(x.go==='trip')tripMode();else if(x.go==='iss')issueList(x.p);else if(x.p)v7go(x.p.id)})});
  $('tdTrip').addEventListener('click',tripMode);var mo=$('tdMore');if(mo)mo.addEventListener('click',function(){S.tdMore=!S.tdMore;renderHome7()})};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-iss]');if(!b)return;var p=projById(b.dataset.iss);if(!p)return;if(issuesOf(p).length)issueList(p);else issueForm(p)});
/* ===================== v8.1 업체 제출 서류 검토 — 이 기기 안에서만(어디로도 안 보냄): 빠진 서류(MAIL_DEF 목록 ↔ 파일 이름·쪽 글자),
   쪽마다 도장(붉은 점 세기)·'(인)' 자리, 날짜 빈칸·계약 착공/준공일과 다른 날짜·이상한 날짜, 업체명·공사명·계약금액이 보이는지 → 보완 요청 글(공유창·업무메일), 확인 완료 표시.
   글만 Claude로 더 꼼꼼히(무료 — 복사 → Claude 앱). 결과는 p.sup.subchk[kind]={ts,miss,warn} */
function subNorm(s){return String(s||'').replace(/\s+/g,'').replace(/[()（）]/g,'')}
/* (v8.3) 착공·기성·준공 '제출 서류 검토' 버튼·스낵바는 뺌 — 사용자: 쓸데없는 확인 절차. subReview는 남겨 둠(부르는 곳 없음). */
/* ===================== v8.2 도면검토 — 무료 Claude 왕복 + 교정 쌓기(팩트체크)
   API 키 없이: 검토 자료(내 의견 글·숫자 표·검토 기준 문서 docs/review-std.md·지난 교정 ed-rvnote)를 복사 → Claude 앱·웹 → 답을 붙여 넣으면 API 결과와 똑같이 읽음(clParse).
   결과마다 맞음/틀림(이유) → 틀림은 '지난 교정'(ed-rvnote, 동기화)에 쌓여 다음 검토 글에 들어감. '교정 사례 복사' → Claude Code 대화에 붙이면 앱 규칙·기준 문서를 고침. */
var RVSTD=null;async function rvStd(){if(RVSTD!=null)return RVSTD;try{var r=await fetch('docs/review-std.md');RVSTD=r.ok?await r.text():''}catch(e){RVSTD=''}return RVSTD}
function rvNote(){try{return JSON.parse(localStorage.getItem('ed-rvnote')||'null')||{t:'',mt:0}}catch(e){return {t:'',mt:0}}}
function rvNoteSave(t){try{localStorage.setItem('ed-rvnote',JSON.stringify({t:t,mt:Date.now()}))}catch(e){}}
async function clFreePrompt(){var std=await rvStd(),nt=rvNote().t.trim();return CL_SYS+'\n(지금은 웹 검색·법령 도구 없이 답해. 조항이 확실하지 않으면 "확인 필요".)\n\n'+(std?'# 발주처 검토 기준\n'+std.replace(/^# .*\n/,'')+'\n\n':'')+(nt?'# 지난 검토에서 담당자가 교정한 것 — 같은 실수를 반복하지 마\n'+nt+'\n\n':'')+'---\n\n'+clUserText()+'\n\n'+await aiPackFull()}
function clParse(text,model){var m=String(text||'').match(/```json\s*([\s\S]*?)```/),js=null;if(!m){var a=text.lastIndexOf('{"items"');if(a>=0)m=[text.slice(a),text.slice(a)]}if(m){try{js=JSON.parse(m[1])}catch(e){}}
  return {ts:Date.now(),model:model||'Claude 앱(무료)',free:1,text:m?text.replace(m[0],'').trim():text,items:(js&&js.items)||[],need:(js&&js.need_pages)||[],imgs:[],srcs:[],ok:!!js}}
function clSaveR(R){try{localStorage.setItem(clStoreKey(),JSON.stringify(R))}catch(e){}}
function clCase(R){var PR=docPR(),p=PR.p,r=PR.r,M=mkLoad(),L=['# 도면검토 교정 사례 — '+(p?p.name:'')+(r?' · '+r.label:'')+' ('+ymd()+')','','## Claude 지적과 내 판정'];
  (R.items||[]).forEach(function(it,i){L.push((i+1)+'. ['+(it.kind||'')+'] '+(it.sheet||'')+(it.page?' '+it.page+'쪽':'')+' '+(it.cat||'')+' — '+(it.txt||'')+(it.ref?' (근거: '+it.ref+')':''));L.push('   → 판정: '+(it.v==='ok'?'맞음':it.v==='no'?'틀림':'안 봄')+(it.vn?' — '+it.vn:''))});
  L.push('','## 내 검토 표시 '+M.list.length+'건');M.list.forEach(function(m){L.push('- '+m.id+'. '+m.pg+'쪽 '+m.cat+' · '+mkLv(m.lv)[1]+' — '+m.txt+(m.ref?' (근거: '+m.ref+')':''))});
  L.push('','## 앱이 확신 못 한 것');doubtList().slice(0,30).forEach(function(d){L.push('- '+d.t)});
  L.push('','(이 사례로 앱 자동 검토 규칙과 docs/review-std.md를 고쳐 줘. 도면 그림은 없음.)');return L.join('\n')}
var _renderClaude82=renderClaude;renderClaude=function(){_renderClaude82.apply(this,arguments);var box=$('v-claude');if(!box)return;var R=clLoad(),first=box.querySelector('.card');if(!first)return;
  var c=document.createElement('div');c.className='card cl-free';c.innerHTML='<div class="ph"><h2>무료로 — Claude 앱에서</h2><span class="ibadge">API 키 없이</span></div><div class="mini">같은 검토 자료(내 의견·숫자 표)에 <b>발주처 검토 기준</b>과 <b>지난 교정</b>을 붙여 복사해요. Claude 앱·웹에 붙여 넣고 보낸 뒤, 답 전체를 복사해 와서 아래 칸에 넣으면 위와 똑같이 결과로 읽어요. 도면 그림은 안 가요(필요하면 ‘Claude 최종 확인’에서 쪽 그림을 저장해 직접 올리세요).</div>'+
    '<div class="tr-q" style="margin-top:8px"><button type="button" class="primary" id="cfGo">① 검토 자료 복사 · Claude 열기</button></div><textarea id="cfAns" rows="4" placeholder="② Claude 답 전체를 여기에 붙여 넣기 (끝에 ```json 블록이 있어야 표시로 넣을 수 있어요)" style="margin-top:8px;width:100%">'+esc(S.cfAns||'')+'</textarea><div class="tr-q" style="margin-top:6px"><button type="button" class="chip" id="cfPs">클립보드에서 붙여넣기</button><button type="button" class="chip" id="cfRead">③ 결과로 읽기</button></div>';
  first.after(c);
  $('cfGo').addEventListener('click',function(){var b=$('cfGo');busyBtn(b,clFreePrompt().then(function(t){return toClaude(t).then(function(r){toast(r==='share'?'보냈어요. Claude 답을 복사해 돌아와 ②에 넣으세요.':'복사했어요('+Math.round(t.length/1000)+'천 자). Claude 새 대화에 붙여 넣고 보내세요.',5000)})}))});
  var ca=$('cfAns');ca.addEventListener('input',function(){S.cfAns=ca.value});ca.addEventListener('change',function(){S.cfAns=ca.value});$('cfPs').addEventListener('click',function(){pasteFrom($('cfAns')).then(function(){S.cfAns=$('cfAns').value})});
  $('cfRead').addEventListener('click',function(){var t=String(S.cfAns||($('cfAns')&&$('cfAns').value)||'').trim();if(!t){toast('Claude 답을 먼저 붙여 넣으세요.');return}var R2=clParse(t);S.cfAns='';clSaveR(R2);S.clDone=true;toast(R2.ok?'결과 '+R2.items.length+'건을 읽었어요 — 하나씩 맞음/틀림을 눌러 교정해 주세요.':'json 블록을 못 찾아 보고 글만 넣었어요(표시로 넣기는 안 돼요).',4500);renderClaude()});
  if(!R)return;var nd=$('clNeed');if(nd&&R.free){var nb=nd.cloneNode(false);nb.textContent='그 쪽 그림 저장(Claude 대화에 직접 올리기)';nd.replaceWith(nb);nb.addEventListener('click',function(){busyBtn(nb,(async function(){var L=R.need.map(Number).filter(function(n){return S.pdf&&n>=1&&n<=S.pdf.numPages}).slice(0,8);for(var i=0;i<L.length;i++)await savePagePng(L[i]);toast(L.length?L.length+'장을 이 기기에 저장했어요 — Claude 대화에 올리세요(도면이 밖으로 나가는 건 회원님이 고를 때만).':'도면을 먼저 여세요.',5000)})())})}
  var its=box.querySelectorAll('.cl-it');its.forEach(function(el,i){var it=R.items[i];if(!it)return;var d=document.createElement('div');d.className='cl-v';d.innerHTML='<span class="mini">판정</span><button type="button" class="chip'+(it.v==='ok'?' on':'')+'" data-cv="ok">맞음</button><button type="button" class="chip'+(it.v==='no'?' on bad':'')+'" data-cv="no">틀림</button>'+(it.vn?'<em class="mini">'+esc(it.vn)+'</em>':'');el.appendChild(d);
    d.querySelectorAll('[data-cv]').forEach(function(b){b.addEventListener('click',function(){var v=b.dataset.cv;if(it.v===v){delete it.v;delete it.vn}else{it.v=v;if(v==='no'){var why=prompt('왜 틀렸나요? (다음 검토부터 Claude에게 알려 줘요)\n예: 이 실은 이중천장이 아니라 슬래브 매입이라 CD관 가능',it.vn||'');if(why==null){delete it.v;return}it.vn=why.trim();
          var N=rvNote(),line='- '+(it.cat||'')+' 「'+String(it.txt||'').slice(0,80)+'」 → 틀림'+(it.vn?': '+it.vn:'');if(N.t.indexOf(line)<0)rvNoteSave((N.t?N.t.replace(/\s+$/,'')+'\n':'')+line)}else delete it.vn}clSaveR(R);renderClaude()})})});
  var nt=rvNote(),nOk=R.items.filter(function(x){return x.v==='ok'}).length,nNo=R.items.filter(function(x){return x.v==='no'}).length,k=document.createElement('div');k.className='card cl-case';
  k.innerHTML='<div class="ph"><h2>교정 쌓기</h2><span class="mini">맞음 '+nOk+' · 틀림 '+nNo+' / '+R.items.length+'</span></div><div class="mini">‘틀림’과 이유는 아래 ‘지난 교정’에 쌓여 다음 검토 글에 같이 가요(이 기기·드라이브 동기화). <b>교정 사례 복사</b>를 Claude Code 대화에 붙여 넣으면 앱의 자동 검토 규칙과 검토 기준 문서를 고쳐요 — 그러면 모든 검토에 반영돼요.</div>'+
    '<details style="margin-top:6px"'+(nt.t?'':' open')+'><summary class="mini"><b>지난 교정</b> '+(nt.t?nt.t.split('\n').filter(Boolean).length+'줄':'(없음)')+'</summary><textarea id="cfNote" rows="5" style="width:100%" placeholder="- 전열 「…」 → 틀림: 이유">'+esc(nt.t)+'</textarea></details><div class="tr-q" style="margin-top:6px"><button type="button" class="primary" id="cfCase">교정 사례 복사 (대화용)</button></div>';
  var res=Array.from(box.querySelectorAll('.card')).filter(function(x){return x.querySelector('.cl-items')})[0];(res||box.lastElementChild).after(k);
  $('cfNote').addEventListener('change',function(){rvNoteSave(this.value)});
  $('cfCase').addEventListener('click',function(){clipCopy(clMaskTx(clCase(R))).then(function(){toast('복사했어요 — Claude Code 대화에 붙여 넣고 “이걸로 검토 규칙 고쳐 줘”라고 하세요.',5000)})})};
/* Claude 앱 열기: 긴 글은 주소에 넣지 않음(잘린 글이 들어가지 않게) */
var toClaude=async function(prompt){var ok=await clipCopy(prompt);if(navigator.share&&MOB){try{await navigator.share({text:prompt});return 'share'}catch(e){if(e&&e.name==='AbortError')return 'cancel'}}
  window.open(prompt.length>1800?'https://claude.ai/new':'https://claude.ai/new?q='+encodeURIComponent(prompt),'_blank','noopener');if(!ok)toast('복사가 막혔어요 — 다시 눌러 주세요.');return 'open'};
