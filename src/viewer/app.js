/* ===================== 도면 뷰어 — 앱에서 보기만 떼어 낸 것 =====================
   그리기·도면 나누기는 앱 코드를 그대로 쓴다(CORE 자리에 tools/viewer-build.js가 골라 넣음). 여기에는 화면·열기·빠른 버전만.
   빠른 버전(.gdz): 한 번 해석한 도면을 묶은 것. 열면 저절로 만들어 이 기기에 두고(다음부터 바로 열림), 파일로도 내보낸다. */
var EMB=document.getElementById('gdz'),EMBN=EMB&&EMB.dataset.name||'',EMBT=EMB&&EMB.textContent||'';if(EMB)EMB.remove();
var SELF='<!DOCTYPE html>\n'+document.documentElement.outerHTML;/* 도면을 넣은 파일로 내보낼 때 쓸 이 뷰어 자신(화면을 바꾸기 전에) */
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ls(k,v){k='gv-'+k;try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v))}catch(e){return null}}
var toT=0;function toast(s,ms){var t=$('toast');t.textContent=s;t.hidden=false;clearTimeout(toT);toT=setTimeout(function(){t.hidden=true},ms||4000)}
var MOB=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent),dpr=Math.min(window.devicePixelRatio||1,3);
var stage=$('stage'),cv=$('cv'),ctx=cv.getContext('2d'),raf=0,ptrs={},pinch=null,drag=null;
var S={pdf:null,pageNum:0,pw:1190,ph:842,segs:[],fills:[],texts:[],view:{x:0,y:0,z:1},fitZ:1,mode:'pan',tab:'qty',cad:null,cadS:null,cadHid:{},cadSolo:null,cadCol:ls('col')==='dark'?'dark':'color',cadDim:false,rv:ls('bg')!=='0'};
/* 앱에만 있는 것들의 빈자리 */
var PV={on:0},PGC={peek:function(){return null}};
function paintOv(){}function paintZones(){}function pfSharp(){}function pdfColOn(){return false}function cxErApply(C,n,q){return q}function cxBld(){return null}function vMakeImg(){return Promise.resolve()}function pgTip(){}function fitTop(){return 0}function fitBot(){return 0}function fitLt(){return 0}function fitRt(){return 0}

/*CORE*/

/* ---------- 그리기 ---------- */
function draw(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;if(!VW.hold)paint()})}
function paint(){if(!S.cad)return;paintCore();if(!S.pageNum)paintNames();vDone()}
/* 전체 배치: 도면마다 번호와 이름 */
function paintNames(){var k=S.view.z*dpr,v=S.view;ctx.setTransform(1,0,0,1,0,0);ctx.textBaseline='bottom';S.cad.fr.forEach(function(f,i){var w=(f.x1-f.x0)*k;if(w<70*dpr)return;var x=(f.x0-v.x)*k,y=(f.y0-v.y)*k,z=Math.max(11*dpr,Math.min(15*dpr,w/22));if(x>cv.width||x+w<0||y<0||y-z*2>cv.height)return;ctx.font='600 '+z+'px sans-serif';ctx.fillStyle=S.rv?'#7fb0ff':'#1f5fd0';var s=(i+1)+'  '+nmOf(i+1);while(s.length>4&&ctx.measureText(s).width>w)s=s.slice(0,-2);ctx.fillText(s,x,y-4*dpr)});ctx.textBaseline='alphabetic'}
function resize(){var r=stage.getBoundingClientRect(),w=Math.max(10,Math.round(r.width*dpr)),h=Math.max(10,Math.round(r.height*dpr));if(cv.width===w&&cv.height===h)return;var f=S.fitZ&&S.view.z<=S.fitZ*1.02;cv.width=w;cv.height=h;if(!S.cad)return;var o=fitNow();S.fitZ=o.z;if(f)S.view=o;paint()}
new ResizeObserver(resize).observe(stage);
function nmOf(n){var f=S.cad.fr[n-1]||{};return (f.no?f.no+' ':'')+(f.t||n+'번 도면')}
async function loadPage(n){var C=S.cad;if(!C)return;n=Math.max(0,Math.min(C.fr.length,n|0));S.pageNum=n;
  if(n){var s=S.cadS=cxSub(C,n);S.segs=s.segs;S.texts=s.texts;S.pw=s.pw;S.ph=s.ph}else{S.cadS=null;cxFitTx(C);cxEdgeAll(C);S.segs=C.segs;S.texts=C.texts;S.pw=C.pw;S.ph=C.ph}
  fitView();draw();barUp();if(!$('pop').hidden&&POP==='lay')layShow();if(CUR.k)DB.page(CUR.k,n)}

/* ---------- 목록·아래 단추 ---------- */
function listUp(){var C=S.cad,q=$('q').value.replace(/\s+/g,'').toUpperCase(),h='',src=-1,k=0;if(!C){$('list').innerHTML='';return}
  C.fr.forEach(function(f,i){if(q&&((f.no||'')+(f.t||'')).replace(/\s+/g,'').toUpperCase().indexOf(q)<0)return;k++;if(C.src&&C.src.length>1&&f.src!==src){src=f.src;h+='<h3>'+esc(C.src[src])+'</h3>'}h+='<button type="button" data-p="'+(i+1)+'" aria-current="'+(i+1===S.pageNum)+'"><i>'+(i+1)+'</i><span>'+(f.no?'<em>'+esc(f.no)+'</em>':'')+esc(f.t||(i+1)+'번 도면')+'</span></button>'});
  $('list').innerHTML=h||'<p>‘'+esc($('q').value)+'’이(가) 들어간 도면이 없어요.</p>'}
function barUp(){var N=S.cad?S.cad.fr.length:0,p=S.pageNum;$('name').querySelector('b').textContent=p?nmOf(p):'전체 배치';$('name').querySelector('small').textContent=p?p+' / '+N:'도면 '+N+'장';$('prev').disabled=p<=1;$('next').disabled=p>=N;$('all').textContent=p?'전체':'한 장';
  [].forEach.call($('list').children,function(b){if(!b.dataset.p)return;var on=+b.dataset.p===p;b.setAttribute('aria-current',on);if(on)b.scrollIntoView({block:'nearest'})})}
function sd(on){document.body.classList.toggle('sd',on)}
$('list').addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(b){sd(false);loadPage(+b.dataset.p)}});
$('q').addEventListener('input',listUp);
$('menu').onclick=$('name').onclick=function(){sd(true)};$('shade').onclick=$('sideX').onclick=function(){sd(false)};
$('prev').onclick=function(){turn(-1)};$('next').onclick=function(){turn(1)};
$('all').onclick=function(){if(S.pageNum){S.back=S.pageNum;loadPage(0)}else loadPage(S.back||1)};
$('fit').onclick=function(){vTo(fitNow(),180)};
function look(){$('bg').setAttribute('aria-pressed',S.rv);$('col').setAttribute('aria-pressed',S.cadCol==='color');stage.classList.toggle('lt',!S.rv)}
$('bg').onclick=function(){S.rv=!S.rv;ls('bg',S.rv?'1':'0');look();GLX.setLay();GLX.pk=null;draw()};
$('col').onclick=function(){S.cadCol=S.cadCol==='color'?'dark':'color';ls('col',S.cadCol);look();GLX.pk=null;draw()};
async function turn(d){if(!S.cad)return;if(!S.pageNum){loadPage(d>0?S.back||1:1);return}await pgTurn(d)}

/* ---------- 레이어·저장 창 ---------- */
var POP='';
function popX(){$('pop').hidden=true;POP='';$('lay').setAttribute('aria-expanded',false);$('save').setAttribute('aria-expanded',false)}
function popUp(k,h){popX();POP=k;$('pop').innerHTML=h;$('pop').hidden=false;$(k).setAttribute('aria-expanded',true)}
function layShow(){var C=S.cad,q=S.cadS||C,n=new Uint32Array(C.L.length),i,o=$('pop').querySelector('.sc'),y=POP==='lay'&&o?o.scrollTop:0;for(i=0;i<q.lay.length;i++)n[q.lay[i]]++;q.texts.forEach(function(t){n[t.l]++});var P=GLX.pal();
  popUp('lay','<div class="hd"><b>레이어</b><button type="button" data-l="on">모두 켜기</button><button type="button" data-l="off">모두 끄기</button><button type="button" data-l="x" aria-label="닫기">✕</button></div><div class="sc">'+C.L.map(function(l,i){return {l:l,i:i,n:n[i]}}).filter(function(r){return r.n}).sort(function(a,b){return b.n-a.n}).map(function(r){var c=r.l.c*4;return '<label><input type="checkbox" data-i="'+r.i+'"'+(S.cadHid[r.i]?'':' checked')+'><i style="background:rgb('+P[c]+','+P[c+1]+','+P[c+2]+')"></i><span>'+esc(r.l.n)+'</span><small>'+r.n.toLocaleString()+'</small></label>'}).join('')+'</div>');$('pop').querySelector('.sc').scrollTop=y}
function layDone(){GLX.setLay();draw()}
function saveShow(){var b=CUR.gz;popUp('save','<div class="hd"><b>빠른 버전으로 저장</b><button type="button" data-l="x" aria-label="닫기">✕</button></div><div class="sc">'+(b?'<button type="button" class="sv" data-sv="html"><b>뷰어까지 한 파일로 (.html)</b><small>받은 사람은 두 번 누르기만 하면 이 도면이 바로 열려요. 프로그램도 인터넷도 필요 없어요 · '+mb(b.size*4/3+SELF.length)+'</small></button><button type="button" class="sv" data-sv="gdz"><b>도면만 (.gdz)</b><small>이 뷰어로 여는 작은 파일 · '+mb(b.size)+'</small></button>':'<p style="padding:0 8px">빠른 버전을 아직 만드는 중이에요. 잠시 뒤에 다시 눌러 주세요.</p>')+'</div>')}
$('lay').onclick=function(){POP==='lay'?popX():layShow()};$('save').onclick=function(){POP==='save'?popX():saveShow()};
$('pop').addEventListener('change',function(e){var i=e.target.dataset.i;if(i==null)return;if(e.target.checked)delete S.cadHid[i];else S.cadHid[i]=1;layDone()});
$('pop').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var l=b.dataset.l;if(l==='x')popX();else if(l==='on'){S.cadHid={};layDone();layShow()}else if(l==='off'){S.cad.L.forEach(function(_,i){S.cadHid[i]=1});layDone();layShow()}else if(b.dataset.sv)saveAs(b.dataset.sv)});
function mb(n){return n<1048576?Math.max(1,Math.round(n/1024))+'KB':(n/1048576).toFixed(1)+'MB'}
function down(b,name){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},60000)}
function b64(b){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result.slice(r.result.indexOf(',')+1))};r.onerror=function(){no(r.error)};r.readAsDataURL(b)})}
async function saveAs(k){var b=CUR.gz,n=CUR.name.replace(/\.(dwg|dxf|gdz)$/i,'').replace(/_빠른도면$/,'');if(!b)return;popX();if(k==='gdz'){down(b,n+'_빠른도면.gdz');return}
  var m='<!--'+'GDZ-->',i=SELF.indexOf(m)+m.length,t=await b64(b);down(new Blob([SELF.slice(0,i).replace('<title>도면 뷰어</title>',function(){return '<title>'+esc(n)+' · 도면 뷰어</title>'}),'\n<script type="text/plain" id="gdz" data-name="'+esc(CUR.name)+'">',t,'</'+'script>',SELF.slice(i)],{type:'text/html'}),n+'_도면.html')}

/* ---------- 이 기기에 두는 빠른 버전 ---------- m = 이름·크기·본 쪽, b = 묶은 것. 최근 것부터 PC 1.5GB·폰 400MB까지 */
var DB={lim:(MOB?400:1500)*1048576,
  tx:function(s,m,f){return new Promise(function(ok,no){var q=indexedDB.open('gdz-viewer',1);q.onupgradeneeded=function(){q.result.createObjectStore('m');q.result.createObjectStore('b')};q.onerror=function(){no(q.error)};q.onsuccess=function(){var d=q.result,t=d.transaction(s,m),r=f(t);t.oncomplete=function(){d.close();ok(r&&r.result)};t.onerror=t.onabort=function(){d.close();no(t.error)}}})},
  all:function(){return DB.tx(['m'],'readonly',function(t){return t.objectStore('m').getAll()}).then(function(L){return (L||[]).sort(function(a,b){return b.t-a.t})}).catch(function(){return []})},
  meta:function(k){return DB.tx(['m'],'readonly',function(t){return t.objectStore('m').get(k)}).catch(function(){return null})},
  blob:function(k){return DB.tx(['b'],'readonly',function(t){return t.objectStore('b').get(k)})},
  put:async function(m,b){var L=(await DB.all()).filter(function(x){return x.k!==m.k}),s=b.size,del=[];L.forEach(function(x,i){s+=x.gz;if(s>DB.lim||i>38)del.push(x.k)});return DB.tx(['m','b'],'readwrite',function(t){del.forEach(function(k){t.objectStore('m').delete(k);t.objectStore('b').delete(k)});t.objectStore('b').put(b,m.k);t.objectStore('m').put(m,m.k)})},
  del:function(k){return DB.tx(['m','b'],'readwrite',function(t){t.objectStore('m').delete(k);t.objectStore('b').delete(k)})},
  page:function(k,n){return DB.tx(['m'],'readwrite',function(t){var o=t.objectStore('m'),r=o.get(k);r.onsuccess=function(){if(r.result){r.result.pg=n;r.result.t=Date.now();o.put(r.result,k)}}}).catch(function(){})}};
async function recUp(){var L=await DB.all();$('rec').innerHTML=L.length?'<h2>최근 도면 — 바로 열려요</h2>'+L.map(function(m){return '<div class="rc"><button type="button" data-k="'+esc(m.k)+'"><b>'+esc(m.name)+'</b><small>도면 '+m.n+'장 · '+mb(m.gz)+' · '+new Date(m.t).toLocaleDateString('ko')+'</small></button><button type="button" data-x="'+esc(m.k)+'" aria-label="'+esc(m.name)+' 목록에서 지우기">✕</button></div>'}).join(''):''}
$('rec').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.x)DB.del(b.dataset.x).then(recUp);else run(function(J){return openRec(b.dataset.k,J)})});

/* ---------- 읽기 ---------- */
function wk(id){return URL.createObjectURL(new Blob([$(id).textContent.replace(/<\\\/script/gi,'</'+'script').replace(/<\\!--/g,'<'+'!--')],{type:'text/javascript'}))}
var URLS={},WF=null,WQ={},WN=0;function wkUrl(id){return URLS[id]||(URLS[id]=wk(id))}
function fxAsk(m,tr){if(!WF){WF=new Worker(wkUrl('wkFast'));WF.onmessage=function(e){var d=e.data,q=WQ[d.id];delete WQ[d.id];if(q)d.err?q[1](new Error(d.err)):q[0](d.r)};WF.onerror=function(){var Q=WQ;WQ={};WF=null;Object.keys(Q).forEach(function(k){Q[k][1](new Error('작업자를 켜지 못했어요'))})}}return new Promise(function(ok,no){m.id=++WN;WQ[m.id]=[ok,no];WF.postMessage(m,tr||[])})}
function prog(n,s,p){$('prog').hidden=false;if(n)$('progN').textContent=n;$('progT').textContent=s||'';$('progB').style.width=(p||0)+'%'}
var CUR={},JOB=null;/* 여는 일 하나: {off 취소됨, w 작업자} */
$('progX').onclick=function(){if(JOB){JOB.off=1;if(JOB.stop)JOB.stop();JOB=null}$('prog').hidden=true};
async function run(f){if(JOB)return;var J=JOB={};popX();try{prog('도면 여는 중','준비 중…',2);await f(J)}catch(e){if(!J.off){console.warn(e);toast(e&&e.message||'열지 못했어요',9000)}}finally{if(JOB===J){JOB=null;$('prog').hidden=true}}}
var MSG={EMPTY:'이 파일에는 그려 보여 줄 것이 없어요(빈 도면이거나 3차원 입체만 들어 있어요).',XREF:'이 파일은 다른 DWG(외부참조)를 불러오는 껍데기예요. 불러오는 DWG도 같이 골라 열어 주세요.',READ:'이 CAD 파일을 읽지 못했어요. AutoCAD에서 2018 이하 형식 DWG나 DXF로 다시 저장해 보세요.',MEM:'파일이 너무 커서 메모리가 모자라요. PC에서 열어 빠른 버전으로 저장한 것을 여세요.'};
async function readCad(f,pool,J,nm){var m=f.size/1048576;if(await cadTooBig(f,m,MOB)&&!confirm(f.name+' — '+Math.round(m)+'MB예요. 이 기기에서는 메모리가 모자라 실패할 수 있어요. 그래도 열까요?')){J.off=1;throw new Error('')}
  var buf=await f.arrayBuffer();return new Promise(function(ok,no){var w=new Worker(wkUrl('wkCad')),end=function(){w.terminate();J.stop=null};J.stop=function(){end();no(new Error('취소'))};
    w.onerror=function(e){end();no(new Error('CAD 판독기를 켜지 못했어요. '+(e.message||'')))};
    w.onmessage=function(ev){var d=ev.data;if(d.type==='step')prog(nm,d.step,d.pct);
      else if(d.type==='need')Promise.all(d.names.map(async function(n){var x=pool.filter(function(p){return p!==f&&cxrK(p.name)===cxrK(n)})[0];return x?{name:n.replace(/\.(dwg|dxf)$/i,'')+(/\.dxf$/i.test(x.name)?'.dxf':'.dwg'),buf:await x.arrayBuffer()}:null})).then(function(A){A=A.filter(Boolean);w.postMessage({refs:A},A.map(function(a){return a.buf}))}).catch(function(){w.postMessage({refs:[]})});
      else if(d.type==='err'){end();no(new Error(f.name+' — '+(MSG[d.msg]||(/dynamically imported|Failed to fetch|import/i.test(d.msg)?'아주 옛 형식(R14 이전)이거나 깨진 파일이에요. 옛 형식은 인터넷에 연결돼 있어야 열려요. CAD에서 2018 형식으로 다시 저장하면 바로 열려요.':'여는 중 문제가 생겼어요: '+d.msg))))}
      else if(d.type==='done'){end();d.C.pv=CADPV+(d.C.so?.5:0);ok(d.C)}};
    w.postMessage({ask:1,cap:cadCap(MOB),buf:buf,name:f.name,isDxf:/\.dxf$/i.test(f.name)},[buf])})}
async function unGdz(b,name){var buf=await b.arrayBuffer(),D;try{D=await fxAsk({op:'un',buf:buf},[buf])}catch(e){throw new Error(name+' — 빠른 버전 파일이 아니거나 깨졌어요.')}if(!D[0])throw new Error(name+' — 속이 비었어요.');D[0].K.fp=D[0].fp;return D[0]}
function frs(C){C.segs=new SegL(C);C.fr=C.sfr||cxFrames(C);try{shlFix(C,C.fr)}catch(e){}return C}
function openFiles(L){L=[].slice.call(L);var by=function(a,b){return a.name.localeCompare(b.name,'ko',{numeric:true})},A=L.filter(function(f){return rvCadN(f.name)||/\.gdz$/i.test(f.name)}).sort(by);if(!A.length){if(L.length)toast('DWG·DXF·GDZ 파일을 골라 주세요.');return}return run(function(J){return openSet(A,J)})}
async function openSet(A,J){
  /* 고른 파일이 모두 전에 연 것과 같으면 묶어 둔 것으로 */
  var fp=[];for(var f of A)fp.push(await fileFp(f)||f.name+f.size+f.lastModified);var k=fp.join('-').slice(0,800),m=await DB.meta(k);if(m&&m.pv>=CADPV)try{return await openRec(k,J)}catch(e){console.warn(e);if(J.off)throw e}
  var D=A.filter(function(f){return !cxsX(f.name)});if(!D.length)D=A;var G=[],bad=[],tot=0,lim=MOB?45e5:9e6;
  for(var i=0;i<D.length;i++){f=D[i];var nm=(D.length>1?(i+1)+' / '+D.length+' · ':'')+f.name,C;prog(nm,'파일 불러오는 중…',3);
    try{if(/\.gdz$/i.test(f.name)){var u=await unGdz(f,f.name);C=u.K;C.name=u.name||f.name}else C=await readCad(f,A,J,nm)}catch(e){if(J.off||D.length===1)throw e;bad.push(e.message);continue}
    if(J.off)return;if(D.length===1)G=[{C:C}];else{frs(C);G.push(cxsCut(C,f.name,G.length));tot+=G[G.length-1].n;if(tot>lim)tot=cxsThin(G,lim)}}
  if(!G.length)throw new Error(bad[0]||'도면을 읽지 못했어요.');
  /* 다른 도면이 바탕으로 끼워 쓴 파일은 그 안에 이미 보인다 */
  if(G.length>1){var ub={};G.forEach(function(a){(a.C.xb||[]).forEach(function(n){ub[cxrK(n)]=1})});var bs=function(a){return ub[cxrK(a.name)]&&!a.C.fr.some(function(q){return q.no})};if(!G.every(bs)){G=G.filter(function(a,i){return !i||!bs(a)});if(bs(G[0]))G[0].nofr=1}}
  prog(null,'도면을 나누는 중…',95);await new Promise(function(r){setTimeout(r,20)});var one=D.length===1,T=one?G[0].C:cxsJoin(G);G=null;
  var sz=A.reduce(function(a,f){return a+f.size},0),gz=one&&/\.gdz$/i.test(D[0].name)?D[0]:null;
  show(T,{k:k,name:D[0].name+(D.length>1?' 외 '+(D.length-1)+'개':''),size:sz,mod:D[0].lastModified,gz:gz,src:one?1:D.length},0);
  if(bad.length)toast('읽지 못한 파일 '+bad.length+'개는 빼고 열었어요. '+bad[0],9000);else miss(T)}
async function openRec(k,J){var m=await DB.meta(k),b=await DB.blob(k);if(!m||!b)throw new Error('이 기기에 남아 있지 않아요. 원본을 다시 열어 주세요.');prog(m.name,'빠른 버전 여는 중…',40);var u=await unGdz(b,m.name);if(J.off)return;show(u.K,{k:k,name:m.name,size:m.size,gz:b,kept:1,src:m.src},m.pg)}
/* 같이 오지 않은 외부참조·다 못 그린 것 알리기 */
function miss(C){var x=C.miss&&C.miss.xref;if(x)toast('외부참조 파일이 같이 오지 않아 그 부분은 비어 보여요'+(x.v&&x.v.length?' ('+x.v.slice(0,3).join(', ')+(x.v.length>3?' …':'')+')':'')+'. 그 DWG까지 한꺼번에 골라 여세요.',9000);else if(C.over)toast('도형이 아주 많아 일부 선은 안 보여요. CAD에서 필요한 도면만 따로 저장(WBLOCK)해 여세요.',9000)}
function show(C,m,pg){var o=S.cad;if(o){(o._sub||[]).forEach(function(s){GLX.free(s._glx)});GLX.free(o._glx)}VW.P.forEach(function(e){e.c.width=0});VW.P=[];VW.turn=null;VW.hold=0;VW.q=0;
  frs(C);S.cad=C;S.cadS=null;S.pdf={cad:true,numPages:C.fr.length};S.cadHid={};C.L.forEach(function(l,i){if(l.hid||/^defpoints$/i.test(l.n))S.cadHid[i]=1});S.back=0;S.pageNum=0;CUR=m;GLX.setLay();
  document.body.classList.add('op');$('hello').hidden=true;$('bar').hidden=$('q').hidden=$('fname').hidden=$('home').hidden=false;$('q').value='';$('fname').textContent=m.name+' · 도면 '+C.fr.length+'장';document.title=m.name+' · 도면 뷰어';resize();listUp();loadPage(pg==null?1:pg||1);fastUp();
  if(!m.gz)setTimeout(function(){fastMake(C,m)},700);else if(!m.kept)keep(C,m)}
/* ---------- 빠른 버전: 열고 나면 뒤에서 저절로 ---------- */
function fastUp(s){var m=CUR,o=$('fast');o.hidden=!m.name;o.innerHTML=s||(m.gz?'<b>⚡ 빠른 버전 준비됨</b> '+(m.size>m.gz.size*1.05?mb(m.size)+' → ':'')+mb(m.gz.size)+(m.kept?'<br>다음부터 바로 열려요. ‘저장’으로 보낼 수도 있어요.':'<br>‘저장’으로 보낼 수 있어요.'):'⚡ 빠른 버전 만드는 중…');if(POP==='save')saveShow()}
async function fastMake(C,m){if(CUR!==m)return;if(vBusy()){setTimeout(function(){fastMake(C,m)},500);return}
  try{var q={};Object.keys(C).forEach(function(k){if(k.charAt(0)!=='_'&&k!=='segs'&&k!=='fr')q[k]=C[k]});m.gz=await fxAsk({op:'pack',L:[{fp:C.fp||m.k,name:m.name,size:m.size,mod:m.mod||0,K:q}]});await keep(C,m)}catch(e){console.warn(e);if(CUR===m)fastUp('빠른 버전을 만들지 못했어요(메모리 부족일 수 있어요). 보는 데는 지장 없어요.')}}
async function keep(C,m){if(m.k)try{await DB.put({k:m.k,name:m.name,size:m.size,gz:m.gz.size,n:C.fr.length,pv:C.pv||CADPV,pg:CUR===m?S.pageNum:1,t:Date.now(),src:m.src},m.gz);m.kept=1}catch(e){console.warn('저장',e)}if(CUR===m)fastUp()}

/* ---------- 열기 단추·끌어다 놓기 ---------- */
if(!MOB)$('file').accept='.dwg,.dxf,.gdz';
$('open').onclick=$('open2').onclick=function(){sd(false);$('file').click()};$('file').onchange=function(){var L=[].slice.call(this.files);this.value='';openFiles(L)};
$('home').onclick=function(){sd(false);popX();var h=$('hello');h.hidden=!h.hidden;$('home').textContent=h.hidden?'최근':'도면으로';if(!h.hidden)recUp()};
var dg=0;addEventListener('dragenter',function(e){e.preventDefault();dg++;stage.classList.add('drop')});addEventListener('dragleave',function(){if(--dg<=0){dg=0;stage.classList.remove('drop')}});addEventListener('dragover',function(e){e.preventDefault()});
addEventListener('drop',function(e){e.preventDefault();dg=0;stage.classList.remove('drop');openFiles(e.dataTransfer.files)});

/* ---------- 손·마우스·글쇠 ---------- */
function pos(e){var r=stage.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function toPage(p){return {x:S.view.x+p.x/S.view.z,y:S.view.y+p.y/S.view.z}}
stage.addEventListener('pointerdown',function(e){if(!S.cad||e.target.closest('#hello'))return;if(POP)popX();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();VW.ms=e.pointerType==='mouse';if(VW.turn)vFin(true);S.clamp=(S.clamp||0)+1;try{stage.setPointerCapture(e.pointerId)}catch(x){}var p=ptrs[e.pointerId]=pos(e),I=Object.keys(ptrs);if(e.button===1)e.preventDefault();
  if(I.length===2){if(drag&&drag.sw===1)vTrans(0);var a=ptrs[I[0]],b=ptrs[I[1]];pinch={d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),p:toPage({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),z:S.view.z};drag=null}else drag={sx:p.x,sy:p.y,vx:S.view.x,vy:S.view.y,mid:e.button===1};cv.classList.add('mv')});
stage.addEventListener('pointermove',function(e){if(!ptrs[e.pointerId])return;var p=ptrs[e.pointerId]=pos(e),I=Object.keys(ptrs);
  if(I.length===2&&pinch){var a=ptrs[I[0]],b=ptrs[I[1]],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;zoomAt(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d/S.view.z,mx,my);S.view.x=pinch.p.x-mx/S.view.z;S.view.y=pinch.p.y-my/S.view.z;return}
  if(!drag)return;if(Math.hypot(p.x-drag.sx,p.y-drag.sy)>4)drag.moved=true;if(!drag.moved)return;vTrack(drag,p,e);if(pgDrag(drag,p,e))return;S.view.x=drag.vx-(p.x-drag.sx)/S.view.z;S.view.y=drag.vy-(p.y-drag.sy)/S.view.z;vdraw()});
function up(e){var had=ptrs[e.pointerId],pin=pinch;delete ptrs[e.pointerId];var I=Object.keys(ptrs);if(I.length<2)pinch=null;if(!I.length)cv.classList.remove('mv');
  if(pin&&I.length===1){var r=ptrs[I[0]];drag={sx:r.x,sy:r.y,vx:S.view.x,vy:S.view.y,moved:true,pz:1};return}if(!had||!drag)return;var d=drag;drag=null;
  if(d.sw===1){pgDrop(d,had,e.type==='pointerup');return}if(d.sw===2){if(e.type==='pointerup'&&Math.abs(d.off)>36)pgTurn(d.off<0?1:-1);return}
  if(d.moved){if(!(e.type==='pointerup'&&!d.pz&&!d.mid&&e.pointerType!=='mouse'&&vGlide(d,e)))viewClamp();return}if(e.type!=='pointerup')return;
  /* 누르기: 전체 배치에서는 그 도면으로, 한 장에서는 두 번 눌러 크게 ↔ 맞춤 */
  if(!S.pageNum){var q=toPage(had),j=cxShAt(S.cad,q.x,q.y);if(j>=0){loadPage(j+1);return}}
  var n=Date.now();if(S.tT&&n-S.tT<340&&Math.hypot(had.x-S.tX,had.y-S.tY)<28){S.tT=0;if(d.mid||S.view.z>S.fitZ*1.6)vTo(fitNow(),200);else vZoomTo(3.2,had.x,had.y);return}S.tT=n;S.tX=had.x;S.tY=had.y}
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
var whT=0;stage.addEventListener('wheel',function(e){if(!S.cad||e.target.closest('#hello'))return;e.preventDefault();VW.ms=1;S.clamp=(S.clamp||0)+1;var p=pos(e),dy=Math.max(-140,Math.min(140,e.deltaY*(e.deltaMode?33:1)));zoomAt(Math.exp(-dy*.0021),p.x,p.y);clearTimeout(whT);whT=setTimeout(viewClamp,260)},{passive:false});
stage.addEventListener('mousedown',function(e){if(e.button===1)e.preventDefault()});
addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='o'){e.preventDefault();$('file').click();return}if(e.key==='Escape'){popX();sd(false);return}if(!S.cad||e.ctrlKey||e.metaKey||e.altKey||/INPUT/.test(e.target.tagName)||!$('hello').hidden)return;var k=e.key,W=stage.clientWidth/2,H=stage.clientHeight/2;
  if(k==='ArrowRight'||k==='PageDown')turn(1);else if(k==='ArrowLeft'||k==='PageUp')turn(-1);else if(k==='+'||k==='=')zoomAt(1.3,W,H);else if(k==='-')zoomAt(1/1.3,W,H);else if(k==='Home'||k==='0')vTo(fitNow(),180);else return;e.preventDefault()});

/* ---------- 켜기 ---------- */
look();resize();
if(EMBT)run(async function(){prog(EMBN,'도면 여는 중…',30);await new Promise(function(r){setTimeout(r,20)});var s=atob(EMBT),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);var b=new Blob([u]);EMBT=s='';var d=await unGdz(b,EMBN);show(d.K,{k:'',name:EMBN,size:0,gz:b,src:1},0)});else recUp();
if(/^http/.test(location.protocol)&&!EMB){var ml=document.createElement('link');ml.rel='manifest';ml.href='manifest.json';document.head.appendChild(ml);if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){})}
if('launchQueue' in window)launchQueue.setConsumer(async function(p){if(p.files&&p.files.length)openFiles(await Promise.all(p.files.map(function(h){return h.getFile()})))});
