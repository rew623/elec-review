/* 구글 연결 끊기지 않게(272-keep) 시험: 가짜 구글 서버로 로그인 → 1시간 뒤 조용히 새 열쇠 → 끊긴 열쇠·틀린 비밀번호·인터넷 끊김을 돌려 본다.
   node tools/keep-test.js      (272·270의 gLink·SYA, 350의 gcConnect, 680의 gmTok을 고쳤을 때. 10초) */
const {chromium}=(()=>{try{return require('playwright')}catch(e){return require('/opt/node22/lib/node_modules/playwright')}})(),http=require('http'),B=require('./build.js');
(async()=>{const h=B.single(),i=h.lastIndexOf('window.__app={'),page=h.slice(0,i)+'window.__ev=function(s){return eval(s)};'+h.slice(i),srv=http.createServer((q,s)=>{if(q.url==='/'){s.writeHead(200,{'content-type':'text/html; charset=utf-8'});return s.end(page)}s.writeHead(404);s.end()});await new Promise(r=>srv.listen(0,r));
const b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost']}),c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),SEC='GOCSPX-test_secret_0123456789',G={n:0,log:[],mode:'ok',scope:null,pop:0,tok:0,norf:0};let bad=0;const ok=(n,v,t)=>{if(!v)bad++;console.log(v?'✓':'✗',n,t==null?'':t)};
const CORS={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
await c.route(/^https:\/\//,async r=>{const u=r.request().url();
  if(u.includes('/gsi/client'))return r.fulfill({contentType:'text/javascript',body:`window.google={accounts:{oauth2:{initCodeClient:c=>({requestCode(){window.__pop=(window.__pop||0)+1;window.__sc=c.scope;setTimeout(()=>window.__close?c.error_callback({type:'popup_closed'}):c.callback({code:'CODE',state:c.state,scope:c.scope}),20)}}),initTokenClient:c=>({requestAccessToken(){window.__old=(window.__old||0)+1;setTimeout(()=>c.callback({access_token:'OLD',expires_in:3600,scope:c.scope}),20)}}),hasGrantedAllScopes:()=>true}}}`});
  if(u.startsWith('https://oauth2.googleapis.com/token')){const q=Object.fromEntries(new URLSearchParams(r.request().postData()));G.log.push(q);if(G.mode==='net')return r.abort();const E=(e,s)=>r.fulfill({status:s||400,headers:CORS,contentType:'application/json',body:JSON.stringify({error:e})});if(q.client_secret!==SEC)return E('invalid_client',401);if(q.grant_type==='authorization_code'){G.scope=G.sc;if(!/^http:\/\/localhost:\d+$/.test(q.redirect_uri))return E('redirect_uri_mismatch')}else if(G.mode==='gone')return E('invalid_grant');G.n++;const o={access_token:'T'+G.n,expires_in:3600,scope:await p.evaluate(()=>window.__sc||'https://www.googleapis.com/auth/drive.file')};if(q.grant_type==='authorization_code'&&!G.norf)o.refresh_token='RF'+G.n;return r.fulfill({headers:CORS,contentType:'application/json',body:JSON.stringify(o)})}
  if(u.includes('googleapis.com')){G.auth=r.request().headers().authorization;return r.fulfill({headers:CORS,contentType:'application/json',body:JSON.stringify({files:[],id:'x',user:{emailAddress:'a@example.com'}})})}r.abort()});
const p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));const ev=async s=>JSON.parse(await p.evaluate(async x=>JSON.stringify((await window.__ev(x))??null),s)),W=ms=>p.waitForTimeout(ms);
await c.addInitScript(()=>{if(!localStorage.getItem('ed-gcid'))localStorage.setItem('ed-gcid','t.apps.googleusercontent.com')});
const go=async()=>{await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__app&&window.__app.S.projs)};await go();
try{await ev('(grSheet(),1)');await W(400);ok('안내 창이 넘치지 않음',await ev("!!document.getElementById('grS')&&document.documentElement.scrollWidth<=innerWidth"));
  const put=async v=>{await p.fill('#grS',v);await p.click('#grGo');await W(500)};await put('t.apps.googleusercontent.com');ok('ID를 넣으면 창을 안 띄움',!(await p.evaluate(()=>window.__pop)));
  await put('GOCSPX-wrong_wrong_wrong_00');ok('틀린 비밀번호는 저장하지 않음',await ev("!grSec()&&!grOn()&&!syncOn()"));
  await put(SEC);ok('맞는 비밀번호로 로그인 → 연결·오래가는 열쇠',await ev("grOn()&&syncOn()&&S.gtok.t[0]==='T'"));ok('돌아갈 주소는 앱 주소',/^http:\/\/localhost/.test(G.log[G.log.length-1].redirect_uri));
  ok('비밀번호·열쇠는 백업·동기화에 안 들어감',await ev("BK_SECRET.test('ed-gtoksec')&&BK_SECRET.test('ed-gtokrf')&&!/GOCSPX|RF\\d/.test(JSON.stringify(lsPick(SY_LS)))"));
  await W(1500);let pop=await p.evaluate(()=>window.__pop),n=G.n;await ev("(S.gtok.exp=Date.now()-1,GRK.no=0,SYA.need(),1)");await W(500);ok('1시간 뒤 창 없이 새 열쇠',G.n===n+1&&await ev('syncOn()')&&await p.evaluate(()=>window.__pop)===pop,'T'+G.n);
  n=G.n;await ev("(S.gtok.exp=Date.now()-1,GRK.no=0,Promise.all([grTok(),grTok(),grTok()]))");ok('한꺼번에 불러도 한 번만 받음',G.n===n+1);
  await ev("(S.gtok=null,gtokSave(),1)");n=G.n;await go();await W(2500);ok('다음 날 앱을 열면 저절로 이어짐',G.n>n&&await ev('syncOn()')&&!(await p.evaluate(()=>window.__pop)));
  G.mode='net';await ev("(S.gtok.exp=Date.now()-1,GRK.no=0,grTok())");ok('인터넷이 없으면 열쇠는 그대로',await ev('grOn()&&!syncOn()'));G.mode='ok';await ev('(GRK.no=0,grTok())');ok('인터넷이 이어지면 다시 연결',await ev('syncOn()'));
  await ev("(function(){window.google||loadGis()})()");await W(300);await ev("gmTok().then(function(){return 1},function(e){return e.message})");ok('메일 권한을 더 받을 때 드라이브 권한도 같이',/drive\.file/.test(await p.evaluate(()=>window.__sc))&&/gmail\.send/.test(await p.evaluate(()=>window.__sc))&&await ev('!!S.gmtok&&grHas(GM_SCOPE)&&grHas(GR_DRV)'));
  pop=await p.evaluate(()=>window.__pop);await ev("(S.gmtok=null,gmTok())");ok('다음 메일은 창 없이',await p.evaluate(()=>window.__pop)===pop&&await ev('!!S.gmtok'));
  await ev("(gcConnect(function(){}))");ok('캘린더도 같은 방식',await ev('gcOn()&&gcLS().on===1&&grHas(GM_SCOPE)&&grHas(GC_SCOPE)'));
  await p.evaluate(()=>{window.__close=1});await ev("(ls('ed-gcal',null),ls('ed-gtokrf',null),S.gctok=null,gcConnect())");ok('캘린더 창을 닫으면 켜진 것으로 안 남음',await ev('!gcLS().on'));await p.evaluate(()=>{window.__close=0});
  await ev('gLink()');ok('비밀번호가 있으면 ‘다시 연결’ 한 번으로 이어짐',await ev('grOn()'));
  G.mode='gone';await ev("(S.gtok.exp=Date.now()-1,GRK.no=0,grTok())");ok('끊긴 열쇠는 지우고 까닭을 알림',await ev("!grRf()&&!!grSec()&&/프로덕션/.test(GRK.why)"),await ev('GRK.why'));G.mode='ok';
  await ev("(ls('ed-gtoksec',null),S.gtok=null,window.__old=0,gLink())");await W(300);ok('비밀번호를 안 넣은 기기는 예전 방식 그대로',await ev('syncOn()&&S.gtok.t')==='OLD');
  G.norf=1;const m=await ev(`grAsk('','${SEC}').then(function(){return ''},function(e){return e.message})`);ok('오래가는 열쇠를 안 주면 알려 줌',/연결된 앱/.test(m)&&await ev('!grOn()&&syncOn()'),m);
  await ev('(ls("ed-sync-at",1),sySheet())');await W(300);ok('동기화 창에 ‘안 끊기게 하기’',await ev("!!document.getElementById('syGr')&&document.documentElement.scrollWidth<=innerWidth"));
  ok('받은 주소를 통째로 붙여도 ID만',await ev("stGid('https://a.github.io/x/#gid=12-ab.apps.googleusercontent.com')==='12-ab.apps.googleusercontent.com'&&!stGid('abc')"));
  ok('오류 없음',!er.length,er.join(' | '))}catch(e){bad++;console.log('✗ 멈춤',e.message.slice(0,300))}
console.log(bad?'틀림 '+bad:'모두 맞음');await b.close();srv.close();process.exit(bad?1:0)})();
