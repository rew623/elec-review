/* 트레이·전선관 판정 시험: 답을 아는 배치를 넣어 KEC 232.41.1·232.31.1·통신 고시 제28조 판정, 맞는 크기 찾기, 글 읽기를 본다.
   node tools/tray-test.js      (547-mat·549-tray3d·160의 바깥지름 표를 고쳤을 때. 5초) */
const {chromium}=(()=>{try{return require('playwright')}catch(e){return require('/opt/node22/lib/node_modules/playwright')}})(),http=require('http'),B=require('./build.js');
(async()=>{const h=B.single(),i=h.lastIndexOf('window.__app={'),page=h.slice(0,i)+'window.__ev=function(s){return eval(s)};'+h.slice(i),srv=http.createServer((q,s)=>{if(q.url==='/'){s.writeHead(200,{'content-type':'text/html; charset=utf-8'});return s.end(page)}s.writeHead(404);s.end()});await new Promise(r=>srv.listen(0,r));
const b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost']}),p=await(await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage(),er=[];p.on('pageerror',e=>er.push(e.message));let bad=0;const ok=(n,v,t)=>{if(!v)bad++;console.log(v?'✓':'✗',n,t==null?'':t)},ev=async s=>JSON.parse(await p.evaluate(x=>window.__ev('JSON.stringify('+x+')'),s)),J=s=>ev(`(function(){var j=t3Judge(t3Fix(${JSON.stringify(s)}));return {ok:j.ok,L:j.L,need:j.R.need,sum:j.R.sum,over:j.R.over,fill:j.R.fill,jam:j.R.jam,wl:j.R.wl}})()`),T=(w,lay,L,x)=>({m:'t',t:Object.assign({ty:'L',mt:'st',w:w,h:100,lay:lay,gp:0,wl:0},x||{}),L:L}),c1=(s,n)=>({k:'F-CV',c:1,s:s,n:n});
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__app);
try{let r=await J(T(300,'1',[c1(120,4),{k:'F-GV',c:1,s:50,n:1}]));ok('한 줄: 20×4 + 13 = 93 mm ≤ 300',r.ok===2&&Math.abs(r.need-93)<.1,r.need);
  r=await J(T(100,'1',[c1(120,6)]));ok('폭이 모자라면 안 맞음(120 > 100)',r.ok===0&&r.over===1&&/150 mm이면/.test(r.L[0][1]),r.L[0][1]);
  r=await J(T(300,'2',[c1(120,20)]));ok('두 줄은 안 맞음(한 층만)',r.ok===0&&/한 층/.test(r.L[0][1]),r.L[0][1]);
  r=await J(T(300,'3',[c1(120,3),c1(120,3)].map((x,i)=>Object.assign(x,{s:i?70:120}))));ok('삼각: 40 + 간격 40 + 32 = 112 mm',Math.abs(r.need-112)<.1&&r.ok===2,r.need);
  r=await J(T(100,'3',[c1(120,3),c1(70,3)]));ok('삼각 간격까지 넣으면 폭 100은 부족',r.ok===0,r.L[0][1]);
  r=await J(T(300,'1',[c1(50,3),{k:'통신',c:0,s:'UTP CAT.6 4P',n:4}]));ok('통신+전력은 격벽이 있어야',r.ok===0&&r.L.some(l=>/격벽/.test(l[1])),'');r=await J(T(300,'1',[c1(50,3),{k:'통신',c:0,s:'UTP CAT.6 4P',n:4}],{wl:1}));ok('격벽을 치면 맞음',r.ok===2&&r.wl.length===1,r.wl.length);
  r=await J(T(400,'1',[c1(50,3),{k:'CNCV-W',c:1,s:60,n:3}]));ok('저압+특고압은 안 맞음',r.ok===0,'');
  r=await J({m:'p',p:{k:'CD',z:16},L:[{k:'통신',c:0,s:'UTP CAT.6 4P',n:3}]});ok('통신 배관 32% 넘음 → 안 맞음(고시)',r.ok===0&&Math.abs(r.fill-45)<1.5,r.fill.toFixed(1));
  r=await J({m:'p',p:{k:'HI',z:16},L:[{k:'통신',c:0,s:'UTP CAT.6 4P',n:2}]});ok('HI 16C는 안지름 18 mm로 계산',Math.abs(r.fill-23.7)<.5&&r.ok===2,r.fill.toFixed(1));
  r=await J({m:'p',p:{k:'CD',z:16},L:[{k:'HFIX',c:1,s:2.5,n:5}]});ok('HFIX 2.5㎟ 5가닥 CD 16C ≈ 30%',Math.abs(r.fill-29.7)<1&&r.ok===2,r.fill.toFixed(1));
  r=await J({m:'p',p:{k:'HI',z:28},L:[{k:'F-CV',c:4,s:35,n:1}]});ok('굵은 케이블은 관에 안 들어감',r.ok===0,r.L[0][1]);
  r=await J({m:'d',d:{w:100,h:50},L:[{k:'HFIX',c:1,s:4,n:60}]});ok('금속덕트 20%(60가닥 = 19%)',r.ok===2&&Math.abs(r.fill-19.1)<.6,r.fill.toFixed(1));r=await J({m:'d',d:{w:100,h:50},L:[{k:'HFIX',c:1,s:6,n:60}]});ok('금속덕트 20% 넘음',r.ok===0,r.fill.toFixed(1));
  ok('맞는 관 찾기',await ev(`t3FitP(t3Fix({m:'p',p:{k:'HI',z:16},L:[{k:'F-CV',c:1,s:70,n:4},{k:'F-GV',c:1,s:35,n:1}]}),'HI')`)===70,'HI 70');
  const R=await ev(`['F-CV 120㎟ - 1C x 4, (E)F-GV 50㎟, (HI 70), (TRAY)','UTP CAT.6 4P x 8','HFIX 2.5㎟×4, E 2.5㎟ (CD 22C)','F-FR-3 2.5㎟/4C x 2'].map(function(t){return mtRead(t).map(function(x){return mtNm(x)+'×'+x.n}).join('+')})`);ok('도면 글 읽기',JSON.stringify(R)===JSON.stringify(['F-CV 120㎟/1C×4+F-GV 50㎟×1','UTP CAT.6 4P×8','HFIX 2.5㎟×5','F-FR-3 2.5㎟/4C×2']),JSON.stringify(R));
  ok('검토 설정의 바깥지름 표와 같은 값',(await ev(`[1,2,3,4].reduce(function(a,c){Object.keys(OD_DEF['CV'+c]).forEach(function(z){if(MT_W['F-CV'].od[c][z]!==OD_DEF['CV'+c][z])a.push(c+'C '+z)});return a},[]).concat(Object.keys(OD_DEF.GV).filter(function(z){return MT_W['F-GV'].od[1][z]!==OD_DEF.GV[z]}),Object.keys(OD_DEF.HFIX).filter(function(z){return MT_W.HFIX.od[1][z]!==OD_DEF.HFIX[z]}))`)).length===0,'');
  ok('바깥지름은 굵을수록 큼',await ev(`Object.keys(MT_W).every(function(k){var W=MT_W[k];return W.m||Object.keys(W.od).every(function(c){var z=Object.keys(W.od[c]).map(Number).sort(function(a,b){return a-b});return z.every(function(v,i){return !i||W.od[c][v]>W.od[c][z[i-1]]})})})`),'');
  ok('전선관 안지름 < 바깥지름',await ev(`Object.keys(MT_P).every(function(k){return Object.keys(MT_P[k].z).every(function(z){var q=MT_P[k].z[z];return q[0]<q[1]})})`),'');
  await ev('(t3Open(),1)');await p.waitForTimeout(700);ok('창이 열리고 넘치지 않음',await ev("!!$('t3F')&&document.documentElement.scrollWidth<=innerWidth"),'');ok('오류 없음',!er.length,er.join(' | '))}catch(e){ok('끝까지',false,e.message)}
await b.close();srv.close();console.log(bad?'틀림 '+bad:'모두 맞음');process.exit(bad?1:0)})();
