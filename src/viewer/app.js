/* ===================== 도면 뷰어 — 앱에서 보기만 떼어 낸 것 =====================
   그리기·도면 나누기는 앱 코드를 그대로 쓴다(CORE 자리에 tools/viewer-build.js가 골라 넣음). 여기에는 화면·열기·빠른 버전만.
   빠른 버전(.gdz): 한 번 해석한 도면을 묶은 것. 열면 저절로 만들어 이 기기에 두고(다음부터 바로 열림), 파일로도 내보낸다. */
var EMB=document.getElementById('gdz'),EMBN=EMB&&EMB.dataset.name||'',EMBT=EMB&&EMB.textContent||'',EMBM=null;try{EMBM=EMB&&JSON.parse(EMB.dataset.mk||'{}')}catch(e){}if(EMB)EMB.remove();
var SELF='<!DOCTYPE html>\n'+document.documentElement.outerHTML;/* 도면을 넣은 파일로 내보낼 때 쓸 이 뷰어 자신(화면을 바꾸기 전에) */
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ls(k,v){k='gv-'+k;try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v))}catch(e){return null}}
var toT=0;function toast(s,ms){var t=$('toast');t.textContent=s;t.hidden=false;clearTimeout(toT);toT=setTimeout(function(){t.hidden=true},ms||4000)}
var MOB=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent),dpr=Math.min(window.devicePixelRatio||1,3);
var view=$('view'),stage=$('stage'),cv=$('cv'),ctx=cv.getContext('2d'),raf=0,ptrs={},pinch=null,drag=null;
var S={pdf:null,pageNum:0,pw:1190,ph:842,segs:[],fills:[],texts:[],view:{x:0,y:0,z:1},fitZ:1,mode:'pan',tab:'qty',cad:null,cadS:null,cadHid:{},cadSolo:null,cadCol:ls('col')==='dark'?'dark':'color',cadDim:ls('dim')!=='0',cadAk:'mid',rv:ls('bg')!=='0'};
/* 앱에만 있는 것들의 빈자리 */
var PV={on:0},SU={on:0,pal:0},PGC={peek:function(){return null}};
function paintOv(){}function paintZones(){}function pdfColOn(){return false}function cxErApply(C,n,q){return q}function pgTip(){}function pgNm(n){return nmOf(n)}function fitTop(){return 0}function fitBot(){return 0}function fitLt(){return 0}function fitRt(){return 0}

/* 바탕·글자 색: CAD는 앱과 같게, PDF는 종이 둘레 */
function rvColors(){return S.rv?{cv:'#212830',seg:'#e8edf3',seg2:'rgba(140,156,176,.5)',txt:'#a9b8c8'}:{cv:S.cad?'#ffffff':'#c9ced4',seg:'#191f28',seg2:'rgba(90,104,122,.6)',txt:'#4b5866'}}

/*CORE*/


/* ---------- 그리기 ---------- */
var READY=0;/* 첫 장을 고르기 전에는 그리지 않는다(전체 배치를 괜히 한 번 그리면 큰 도면은 폰에서 3초) */
function draw(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;if(!VW.hold)paint()})}
function paint(){if(!S.pdf||!READY)return;paintCore();if(S.cad&&!S.pageNum)paintNames();ovUp();vDone()}
/* 전체 배치: 도면마다 번호와 이름 */
function paintNames(){var k=S.view.z*dpr,v=S.view;ctx.setTransform(1,0,0,1,0,0);ctx.textBaseline='bottom';S.cad.fr.forEach(function(f,i){var w=(f.x1-f.x0)*k;if(w<70*dpr)return;w-=8*dpr;var x=(f.x0-v.x)*k,y=(f.y0-v.y)*k,z=Math.max(11*dpr,Math.min(15*dpr,w/22));if(x>cv.width||x+w<0||y<0||y-z*2>cv.height)return;ctx.font='600 '+z+'px sans-serif';var s=(i+1)+'  '+nmOf(i+1);while(s.length>4&&ctx.measureText(s).width>w)s=s.slice(0,-2);ctx.fillStyle=S.rv?'rgba(33,40,48,.85)':'rgba(255,255,255,.88)';ctx.fillRect(x,y-z*1.45,ctx.measureText(s).width+4*dpr,z*1.4);ctx.fillStyle=S.rv?'#7fb0ff':'#1f5fd0';ctx.fillText(s,x,y-4*dpr)});ctx.textBaseline='alphabetic'}
function resize(){var w=Math.max(10,Math.round(stage.clientWidth*dpr)),h=Math.max(10,Math.round(stage.clientHeight*dpr));if(cv.width===w&&cv.height===h)return;var f=S.fitZ&&S.view.z<=S.fitZ*1.02;cv.width=w;cv.height=h;if(!S.pdf||!READY)return;var o=fitNow();S.fitZ=o.z;if(f)S.view=o;paint()}
/* 회전: 도면 칸(#stage)을 통째로 돌린다. 안쪽 셈은 돌리기 전 크기로 하고, 손가락 자리(pos)만 되돌린다. 파일마다 기억 */
var ROT=0;stage.getBoundingClientRect=function(){var r=view.getBoundingClientRect();return {left:r.left,top:r.top,width:stage.clientWidth,height:stage.clientHeight}};
function rotLay(){var w=view.clientWidth,h=view.clientHeight,o=ROT%2,t=stage.style;t.width=o?h+'px':'';t.height=o?w+'px':'';t.transform=['','translate('+w+'px,0) rotate(90deg)','translate('+w+'px,'+h+'px) rotate(180deg)','translate(0,'+h+'px) rotate(270deg)'][ROT];resize()}
function rotGo(d){if(!S.pdf)return;S.clamp=(S.clamp||0)+1;if(VW.turn)vFin();ROT=(ROT+d+4)%4;ls('ro-'+CUR.id,ROT||null);rotLay();fitView();paint()}
new ResizeObserver(rotLay).observe(view);
function FR(){return S.cad?S.cad.fr:S.pfr||[]}
function nmOf(n){var f=FR()[n-1]||{};return (f.no?f.no+' ':'')+(f.t||n+(S.cad?'번 도면':'쪽'))}
async function loadPage(n){var C=S.cad;if(!C)return S.pdf?pdfPage(n):null;n=Math.max(0,Math.min(C.fr.length,n|0));S.pageNum=n;
  if(n){var s=S.cadS=cxSub(C,n);S.segs=s.segs;S.texts=s.texts;S.pw=s.pw;S.ph=s.ph}else{S.cadS=null;cxFitTx(C);cxEdgeAll(C);S.segs=C.segs;S.texts=C.texts;S.pw=C.pw;S.ph=C.ph}
  READY=1;fitView();draw();barUp();tbUp();if(!$('pop').hidden&&POP==='lay')layShow();if(CUR.k)DB.page(CUR.k,n)}

/* ---------- 목록·아래 단추 ---------- */
function listUp(){var C=S.cad||{fr:FR(),src:S.psrc},q=$('q').value.replace(/\s+/g,'').toUpperCase(),h='',src=-1,k=0;
  C.fr.forEach(function(f,i){if(q&&((f.no||'')+(f.t||'')).replace(/\s+/g,'').toUpperCase().indexOf(q)<0)return;k++;if(C.src&&C.src.length>1&&f.src!==src){src=f.src;h+='<h3>'+esc(C.src[src])+'</h3>'}h+='<button type="button" data-p="'+(i+1)+'" aria-current="'+(i+1===S.pageNum)+'"><i>'+(i+1)+'</i><span>'+(f.no?'<em>'+esc(f.no)+'</em>':'')+esc(f.t||(i+1)+(S.cad?'번 도면':'쪽'))+'</span></button>'});
  if(q!==FD.q||!q)fdRun(q);var G={};FD.L.forEach(function(x,i){(G[x.n]||(G[x.n]=[])).push(i)});var K=Object.keys(G);if(K.length)h+='<h3>도면 속 글자 '+FD.L.length+'곳</h3>'+K.map(function(n){var x=FD.L[G[n][0]];return '<button type="button" data-h="'+G[n][0]+'"><i>'+n+'</i><span>'+esc(x.s.trim().slice(0,60))+'<em class="un">'+esc(nmOf(+n))+(G[n].length>1?' · '+G[n].length+'곳':'')+'</em></span></button>'}).join('');
  $('list').innerHTML=h||'<p>‘'+esc($('q').value)+'’을(를) 찾지 못했어요.</p>'}
function barUp(){var N=FR().length,p=S.pageNum;$('name').querySelector('b').textContent=p?nmOf(p):'전체 배치';$('name').querySelector('small').textContent=(p?p+' / '+N:'도면 '+N+'장')+(missN()?' · 외부참조 '+missN()+'개 빠짐':'');$('bT').textContent=(p?p+' / '+N:'전체')+(p?'  '+nmOf(p):'');$('prev').disabled=p<=1;$('next').disabled=p>=N;$('all').querySelector('span').textContent=p?'전체':'한 장';
  [].forEach.call($('list').children,function(b){if(!b.dataset.p)return;var on=+b.dataset.p===p;b.setAttribute('aria-current',on);if(on)b.scrollIntoView({block:'nearest'})})}
function sd(on){document.body.classList.toggle('sd',on)}
$('list').addEventListener('click',function(e){var t=e.target.closest('[data-h]');if(t){sd(false);fdGo(+t.dataset.h);return}var b=e.target.closest('[data-p]');if(b){sd(false);loadPage(+b.dataset.p)}});
var qT=0;$('q').addEventListener('input',function(){clearTimeout(qT);qT=setTimeout(listUp,140)});$('q').addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing){clearTimeout(qT);listUp();if(FD.L.length){sd(false);fdGo(FD.i+(e.shiftKey?-1:1))}}});
$('menu').onclick=$('name').onclick=function(){if(innerWidth>860)side(document.body.classList.contains('ns'));else sd(true)};$('shade').onclick=$('sideX').onclick=function(){sd(false)};
$('prev').onclick=function(){turn(-1)};$('next').onclick=function(){turn(1)};
$('all').onclick=function(){if(S.pageNum){S.back=S.pageNum;loadPage(0)}else loadPage(S.view.z>S.fitZ*1.4&&pgAt()||S.back||1)};
$('rot').onclick=$('bR').onclick=function(){rotGo(1)};
$('fit').onclick=function(){vTo(fitNow(),180)};
function look(){stage.classList.toggle('lt',!S.rv);$('all').hidden=!S.cad;$('lay').querySelector('span').textContent=S.cad?'레이어':'바탕'}
/* 보기 바꾸기: 바탕·색·건축 흐리게 */
function vwSet(k){if(k==='bg'){S.rv=!S.rv;ls(S.cad?'bg':'pbg',S.rv?'1':'0')}else if(k==='col'){S.cadCol=S.cadCol==='color'?'dark':'color';ls('col',S.cadCol)}else{S.cadDim=!S.cadDim;ls('dim',S.cadDim?'1':'0')}look();GLX.setLay();GLX.pk=null;draw();layShow()}
async function turn(d){if(!S.pdf)return;if(!S.pageNum){loadPage(d>0?S.back||1:1);return}await pgTurn(d)}

/* ---------- 레이어·저장 창 ---------- */
var POP='';
function popX(){$('pop').hidden=true;POP='';$('lay').setAttribute('aria-expanded',false);$('save').setAttribute('aria-expanded',false)}
function popUp(k,h){popX();POP=k;$('pop').innerHTML=h;$('pop').hidden=false;$(k).setAttribute('aria-expanded',true)}
function vwHtml(){var b=function(k,on,t){return '<button type="button" data-v="'+k+'" aria-pressed="'+on+'">'+t+'</button>'};return '<div class="vw">'+b('bg',S.rv,'검은 바탕')+(S.cad?b('col',S.cadCol==='color','CAD 색')+b('dim',S.cadDim,'건축 흐리게'):'')+'</div>'}
function layShow(){if(!S.cad){popUp('lay','<div class="hd"><b>바탕</b><button type="button" data-l="x" aria-label="닫기">✕</button></div>'+vwHtml());return}var C=S.cad,q=S.cadS||C,n=new Uint32Array(C.L.length),i,o=$('pop').querySelector('.sc'),y=POP==='lay'&&o?o.scrollTop:0;for(i=0;i<q.lay.length;i++)n[q.lay[i]]++;q.texts.forEach(function(t){n[t.l]++});var P=GLX.pal();
  popUp('lay','<div class="hd"><b>레이어</b><button type="button" data-l="on">모두 켜기</button><button type="button" data-l="off">모두 끄기</button><button type="button" data-l="x" aria-label="닫기">✕</button></div>'+vwHtml()+'<div class="vw"><button type="button" data-l="tap">도면에서 눌러 끄기</button><button type="button" data-l="iso">누른 것만 남기기</button></div><div class="sc">'+C.L.map(function(l,i){return {l:l,i:i,n:n[i]}}).filter(function(r){return r.n}).sort(function(a,b){return b.n-a.n}).map(function(r){var c=r.l.c*4;return '<label><input type="checkbox" data-i="'+r.i+'"'+(S.cadHid[r.i]?'':' checked')+'><i style="background:rgb('+P[c]+','+P[c+1]+','+P[c+2]+')"></i><span>'+esc(r.l.n)+'</span><small>'+r.n.toLocaleString()+'</small></label>'}).join('')+'</div>');$('pop').querySelector('.sc').scrollTop=y}
function layDone(){GLX.setLay();draw()}
function saveShow(){var b=CUR.gz,N=FR().length;popUp('save','<div class="hd"><b>저장·보내기</b><button type="button" data-l="x" aria-label="닫기">✕</button></div><div class="sc"><button type="button" class="sv" data-sv="png"><b>이 도면을 그림으로 (.png)</b><small>카톡·메일로 보내기 좋아요. 표시한 것도 같이 들어가요.</small></button><button type="button" class="sv" data-sv="p1"><b>이 도면 인쇄 · PDF로 저장</b></button>'+(N>1?'<button type="button" class="sv" data-sv="pa"><b>모든 도면 인쇄 · PDF로 저장</b><small>'+N+'장</small></button>':'')+(!S.cad?'':b?'<button type="button" class="sv" data-sv="html"><b>뷰어까지 한 파일로 (.html)</b><small>받은 사람은 두 번 누르기만 하면 이 도면이 바로 열려요. 프로그램도 인터넷도 필요 없어요 · '+mb(b.size*4/3+SELF.length)+'</small></button><button type="button" class="sv" data-sv="gdz"><b>도면만 (.gdz)</b><small>이 뷰어로 여는 작은 파일 · '+mb(b.size)+'</small></button>':'<p style="padding:0 8px">빠른 버전을 아직 만드는 중이에요. 잠시 뒤에 다시 눌러 주세요.</p>')+'</div>')}
$('lay').onclick=function(){if(POP==='lay')return popX();if(TL.m)tool('');layShow()};$('save').onclick=function(){if(POP==='save')return popX();if(TL.m)tool('');saveShow()};
$('pop').addEventListener('change',function(e){var i=e.target.dataset.i;if(i==null)return;if(e.target.checked)delete S.cadHid[i];else S.cadHid[i]=1;layDone()});
$('pop').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var l=b.dataset.l;if(l==='x')popX();else if(l==='on'){S.cadHid={};layDone();layShow()}else if(l==='off'){S.cad.L.forEach(function(_,i){S.cadHid[i]=1});layDone();layShow()}else if(l==='tap')tool('off','ly');else if(l==='iso')tool('iso','ly');else if(b.dataset.v)vwSet(b.dataset.v);else if(b.dataset.sv==='png'){popX();pngSave()}else if(b.dataset.sv==='p1'||b.dataset.sv==='pa'){popX();pdfPrint(b.dataset.sv==='pa')}else if(b.dataset.sv)saveAs(b.dataset.sv)});
function mb(n){return n<1048576?Math.max(1,Math.round(n/1024))+'KB':(n/1048576).toFixed(1)+'MB'}
function down(b,name){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},60000)}
function b64(b){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result.slice(r.result.indexOf(',')+1))};r.onerror=function(){no(r.error)};r.readAsDataURL(b)})}
async function saveAs(k){var b=CUR.gz,n=CUR.name.replace(/\.(dwg|dxf|gdz)$/i,'').replace(/_빠른도면$/,'');if(!b)return;popX();if(k==='gdz'){down(b,n+'_빠른도면.gdz');return}
  var m='<!--'+'GDZ-->',i=SELF.indexOf(m)+m.length,t=await b64(b);down(new Blob([SELF.slice(0,i).replace('<title>도면 뷰어</title>',function(){return '<title>'+esc(n)+' · 도면 뷰어</title>'}),'\n<script type="text/plain" id="gdz" data-name="'+esc(CUR.name)+'" data-mk="'+esc(JSON.stringify(mkAll()))+'">',t,'</'+'script>',SELF.slice(i)],{type:'text/html'}),n+'_도면.html')}

/* ---------- 이 기기에 두는 빠른 버전 ---------- m = 이름·크기·본 쪽, b = 묶은 것. 최근 것부터 PC 1.5GB·폰 400MB까지 */
var DB={lim:(MOB?400:1500)*1048576,
  tx:function(s,m,f){return new Promise(function(ok,no){var q=indexedDB.open('gdz-viewer',1);q.onupgradeneeded=function(){q.result.createObjectStore('m');q.result.createObjectStore('b')};q.onerror=function(){no(q.error)};q.onsuccess=function(){var d=q.result,t=d.transaction(s,m),r=f(t);t.oncomplete=function(){d.close();ok(r&&r.result)};t.onerror=t.onabort=function(){d.close();no(t.error)}}})},
  all:function(){return DB.tx(['m'],'readonly',function(t){return t.objectStore('m').getAll()}).then(function(L){return (L||[]).sort(function(a,b){return b.t-a.t})}).catch(function(){return []})},
  meta:function(k){return DB.tx(['m'],'readonly',function(t){return t.objectStore('m').get(k)}).catch(function(){return null})},
  blob:function(k){return DB.tx(['b'],'readonly',function(t){return t.objectStore('b').get(k)})},
  put:async function(m,b){var L=(await DB.all()).filter(function(x){return x.k!==m.k}),s=b.size,del=[];L.forEach(function(x,i){s+=x.gz;if(s>DB.lim||i>38)del.push(x.k)});return DB.tx(['m','b'],'readwrite',function(t){del.forEach(function(k){t.objectStore('m').delete(k);t.objectStore('b').delete(k)});t.objectStore('b').put(b,m.k);t.objectStore('m').put(m,m.k)})},
  del:function(k){return DB.tx(['m','b'],'readwrite',function(t){t.objectStore('m').delete(k);t.objectStore('b').delete(k)})},
  page:function(k,n){return DB.tx(['m'],'readwrite',function(t){var o=t.objectStore('m'),r=o.get(k);r.onsuccess=function(){if(r.result){r.result.pg=n;r.result.t=Date.now();o.put(r.result,k)}}}).catch(function(){})}};
async function recUp(){var L=await DB.all();$('rec').innerHTML=L.length?'<h2>최근 도면 — 바로 열려요</h2>'+L.map(function(m){return '<div class="rc"><button type="button" data-k="'+esc(m.k)+'"><b>'+esc(m.name)+'</b><small>'+(m.kind==='pdf'?'PDF '+m.n+'쪽':'도면 '+m.n+'장')+' · '+mb(m.gz)+' · '+new Date(m.t).toLocaleDateString('ko')+'</small></button><button type="button" data-x="'+esc(m.k)+'" aria-label="'+esc(m.name)+' 목록에서 지우기">✕</button></div>'}).join(''):''}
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
      else if(d.type==='need')Promise.all(d.names.map(async function(n){var x=cxrFind(pool.filter(function(p){return p!==f}),n);if(x)J.xr[cxrK(n)]=[x.size,x.lastModified];return x?{name:n.replace(/\.(dwg|dxf)$/i,'')+(/\.dxf$/i.test(x.name)?'.dxf':'.dwg'),buf:await x.arrayBuffer()}:null})).then(function(A){A=A.filter(Boolean);w.postMessage({refs:A},A.map(function(a){return a.buf}))}).catch(function(){w.postMessage({refs:[]})});
      else if(d.type==='err'){end();no(new Error(f.name+' — '+(MSG[d.msg]||(/dynamically imported|Failed to fetch|import/i.test(d.msg)?'아주 옛 형식(R14 이전)이거나 깨진 파일이에요. 옛 형식은 인터넷에 연결돼 있어야 열려요. CAD에서 2018 형식으로 다시 저장하면 바로 열려요.':'여는 중 문제가 생겼어요: '+d.msg))))}
      else if(d.type==='done'){end();d.C.pv=CADPV+(d.C.so?.5:0);ok(d.C)}};
    w.postMessage({ask:1,cap:cadCap(MOB),buf:buf,name:f.name,isDxf:/\.dxf$/i.test(f.name)},[buf])})}
async function unGdz(b,name){var buf=await b.arrayBuffer(),D;try{D=await fxAsk({op:'un',buf:buf},[buf])}catch(e){throw new Error(name+' — 빠른 버전 파일이 아니거나 깨졌어요.')}if(!D[0])throw new Error(name+' — 속이 비었어요.');D[0].K.fp=D[0].fp;return D[0]}
function frs(C){C.segs=new SegL(C);if(C.vfr){C.fr=C.vfr;C.frPs=C.vfp;return C}C.fr=C.sfr||cxFrames(C);try{shlFix(C,C.fr)}catch(e){}return C}
/* L 열 파일, X 외부참조로만 쓸 파일(폴더 안의 것·뒤에 넣은 것) */
function openFiles(L,X){L=[].slice.call(L);X=X||[];var by=function(a,b){return a.name.localeCompare(b.name,'ko',{numeric:true})},A=L.filter(function(f){return rvCadN(f.name)||/\.gdz$/i.test(f.name)}).sort(by),P=L.filter(function(f){return /\.pdf$/i.test(f.name)}).sort(by);
  if(!A.length&&!P.length){if(L.length||X.length)toast('DWG·DXF·PDF·GDZ 파일을 골라 주세요.');return}
  return run(async function(J){J.xr={};if(!A.length)return openPdfs(P,J);await openSet(A,X,J);if(P.length)toast('캐드 도면을 열었어요. PDF '+P.length+'개는 따로 열어 주세요.',6000)})}
/* 폴더: 맨 위에 있는 도면을 열고, 그 아래 폴더의 것은 외부참조를 찾는 데 쓴다 */
function openDir(L){L=L.filter(function(o){return /\.(dwg|dxf|pdf|gdz)$/i.test(o.f.name)});if(!L.length){toast('이 폴더에는 열 수 있는 도면이 없어요.');return}var m=Math.min.apply(null,L.map(function(o){return o.d})),top=L.filter(function(o){return o.d===m}).map(function(o){return o.f}),cad=top.filter(function(f){return !/\.pdf$/i.test(f.name)});if(cad.length)top=cad;
  if(top.length>12&&!confirm('이 폴더에 도면 파일이 '+top.length+'개 있어요. 모두 한 벌로 열까요?'))return;return openFiles(top,L.map(function(o){return o.f}).filter(function(f){return top.indexOf(f)<0}))}
async function openSet(A,X,J){
  var D=A.filter(function(f){return !cxsX(f.name)});if(!D.length)D=A;var pool=A.concat(X);
  /* 전에 연 것이면 묶어 둔 것으로. 그때 없던 외부참조가 이번에 있거나 그 파일이 바뀌었으면 다시 읽는다 */
  var fp=[],f;for(f of D)fp.push(await fileFp(f)||f.name+f.size+f.lastModified);var k=fp.join('-').slice(0,800),m=await DB.meta(k),again=m&&((m.ms||[]).some(function(n){var x=cxrFind(pool,n);return x&&(m.bad||[]).indexOf(n+x.size)<0})||Object.keys(m.xr||{}).some(function(n){var x=cxrFind(pool,n);return x&&(x.size!==m.xr[n][0]||x.lastModified!==m.xr[n][1])}));
  if(m&&m.pv>=CADPV&&!again)try{return await openRec(k,J,A)}catch(e){console.warn(e);if(J.off)throw e}
  var G=[],bad=[],tot=0,lim=MOB?45e5:9e6;
  for(var i=0;i<D.length;i++){f=D[i];var nm=(D.length>1?(i+1)+' / '+D.length+' · ':'')+f.name,C;prog(nm,'파일 불러오는 중…',3);
    try{if(/\.gdz$/i.test(f.name)){var u=await unGdz(f,f.name);C=u.K;C.name=u.name||f.name}else C=await readCad(f,pool,J,nm)}catch(e){if(J.off||D.length===1)throw e;bad.push(e.message);continue}
    if(J.off)return;if(D.length===1)G=[{C:C}];else{frs(C);G.push(cxsCut(C,f.name,G.length));tot+=G[G.length-1].n;if(tot>lim)tot=cxsThin(G,lim)}}
  if(!G.length)throw new Error(bad[0]||'도면을 읽지 못했어요.');
  /* 다른 도면이 바탕으로 끼워 쓴 파일은 그 안에 이미 보인다 */
  if(G.length>1){var ub={};G.forEach(function(a){(a.C.xb||[]).forEach(function(n){ub[cxrK(n)]=1})});var bs=function(a){return ub[cxrK(a.name)]&&!a.C.fr.some(function(q){return q.no})};if(!G.every(bs)){G=G.filter(function(a,i){return !i||!bs(a)});if(bs(G[0]))G[0].nofr=1}}
  prog(null,'도면을 나누는 중…',95);await new Promise(function(r){setTimeout(r,20)});var one=D.length===1,T=one?G[0].C:cxsJoin(G);G=null;
  var sz=D.reduce(function(a,f){return a+f.size},0),gz=one&&/\.gdz$/i.test(D[0].name)?D[0]:null,ms=T.miss&&T.miss.xref&&T.miss.xref.v||[];
  show(T,{k:k,name:D[0].name+(D.length>1?' 외 '+(D.length-1)+'개':''),size:sz,mod:D[0].lastModified,gz:gz,src:one?1:D.length,xr:J.xr,ms:ms,bad:ms.map(function(n){var x=cxrFind(pool,n);return x?n+x.size:''}).filter(Boolean),A:A,X:X},0);
  if(bad.length)toast('읽지 못한 파일 '+bad.length+'개는 빼고 열었어요. '+bad[0],9000);else miss(T)}
async function openRec(k,J,A){var m=await DB.meta(k),b=await DB.blob(k);if(!m||!b)throw new Error('이 기기에 남아 있지 않아요. 원본을 다시 열어 주세요.');prog(m.name,'빠른 버전 여는 중…',40);if(m.kind==='pdf'){J.pg=m.pg;return openPdfs(b,J,m)}var u=await unGdz(b,m.name);if(J.off)return;show(u.K,Object.assign({},m,{gz:b,kept:1,A:A}),m.pg)}

/* ---------- 외부참조가 빠졌을 때 ---------- 브라우저는 고른 파일만 볼 수 있어 옆에 있는 파일을 스스로 가져오지 못한다 → 무엇이 없는지 말하고 그 자리에서 넣게 */
function missN(){return S.cad&&!ls('xo-'+CUR.id)?(CUR.ms||[]).length:0}
function missUp(){var m=CUR,L=m.ms||[],o=$('miss');o.hidden=!missN();if(o.hidden)return;var bad=L.filter(function(n){return (m.bad||[]).some(function(b){return b.indexOf(n)===0})});
  o.innerHTML='<b>외부참조 '+L.length+'개가 빠져 있어요</b><p>'+L.map(esc).join(', ')+(bad.length?'<br>'+bad.map(esc).join(', ')+'은(는) 파일은 있는데 읽지 못했어요. CAD에서 2018 형식으로 다시 저장해 보세요.':'')+(m.A?'':'<br>원본 도면과 이 파일들을 같이 열어 주세요.')+'</p><div>'+(m.A?'<button type="button" data-xr="f">파일 넣기</button>':'')+(MOB?'':'<button type="button" data-xr="d">'+(m.A?'폴더에서 찾기':'폴더째 열기')+'</button>')+'<button type="button" data-xr="n">이대로 보기</button></div>'}
$('miss').addEventListener('click',function(e){var b=e.target.closest('[data-xr]');if(!b)return;var m=CUR;if(b.dataset.xr==='n'){ls('xo-'+m.id,'1');missUp();barUp();return}
  if(b.dataset.xr==='d')pick(1,function(L){if(!m.A)return openDir(L);put(L.map(function(o){return o.f}))});else pick(0,function(L){put(L.map(function(o){return o.f}))});
  function put(F){F=F.filter(function(f){return rvCadN(f.name)});var ok=m.ms.some(function(n){return cxrFind(F,n)});if(!ok&&F.length===1&&m.ms.length===1){/* 이름을 바꿔 받은 파일 하나 */F=[new File([F[0]],m.ms[0].replace(/\.(dwg|dxf)$/i,'')+F[0].name.match(/\.[a-z]+$/i)[0],{lastModified:F[0].lastModified})];ok=true}if(!ok){toast('이름이 맞는 파일이 없어요. 필요한 것: '+m.ms.slice(0,4).join(', '),7000);return}sd(false);openFiles(m.A,F.concat(m.X||[]))}});

/* ---------- PDF ---------- 쪽마다 그림으로(pdf.js): 한 장을 먼저 뜨고, 확대해서 멈추면 보이는 자리만 선명하게 다시 뜬다 */
var PD={L:null,B:[],job:null,sh:null,tm:0,seq:0};
async function unz(id){var s=atob($(id).textContent),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Blob([await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()],{type:'text/javascript'})}
function pdfLib(){return PD.L||(PD.L=(async function(){var a=await unz('pdfL'),w=await unz('pdfW');await new Promise(function(ok,no){var s=document.createElement('script');s.src=URL.createObjectURL(a);s.onload=ok;s.onerror=function(){no(new Error('PDF 읽는 기능을 켜지 못했어요.'))};document.head.appendChild(s)});var L=window.pdfjsLib;L.GlobalWorkerOptions.workerPort=new Worker(URL.createObjectURL(w));return cidLib(L)})().catch(function(e){PD.L=null;throw e}))}
async function openPdfs(P,J,m){var k=m&&m.k,fp=[],i,f,B=[],G=[],N=[],bad=[];if(!m){for(f of P)fp.push(await fileFp(f)||f.name+f.size+f.lastModified);k='pdf-'+fp.join('-').slice(0,800);var o=await DB.meta(k);if(o)J.pg=o.pg}
  prog(null,'PDF 여는 중…',10);var L=await pdfLib(),nm=m?m.src:P.map(function(f){return f.name});
  for(i=0;i<P.length;i++){prog(nm[i],'PDF 여는 중…',20+60*i/P.length);var buf=await P[i].arrayBuffer();try{B.push(m?P[i]:new Blob([buf],{type:'application/pdf'}));var d=await L.getDocument({data:new Uint8Array(buf)}).promise;for(var q=1;q<=d.numPages;q++)G.push({d:d,p:q,src:i});N.push(d)}catch(e){B.pop();B.push(null);bad.push(nm[i]+' — '+(/password/i.test(e.name+e.message)?'암호가 걸린 PDF예요.':'읽지 못했어요(깨진 파일일 수 있어요).'))}if(J.off){N.forEach(function(d){d.destroy()});return}}
  if(!G.length)throw new Error(bad[0]);wipe();S.cad=null;S.cadS=null;S.pfr=G.map(function(g){return {src:g.src,no:'',t:''}});S.psrc=nm;S.pdf={numPages:G.length,G:G,docs:N};S.pageNum=0;S.rv=ls('pbg')==='1';S.texts=[];S.segs=[{p:[0,0,.01,.01],lw:.01,dk:false}];
  CUR=m?Object.assign({},m,{kept:1}):{k:k,name:nm[0]+(nm.length>1?' 외 '+(nm.length-1)+'개':''),size:P.reduce(function(a,f){return a+f.size},0),kind:'pdf',src:nm};shown(G.length+'쪽');await pdfPage(Math.min(J.pg||1,G.length));if(bad.length)toast(bad[0],8000);pdfNames(S.pdf);
  if(!m&&!bad.length)DB.put({k:k,name:CUR.name,size:CUR.size,gz:CUR.size,n:G.length,pg:S.pageNum,t:Date.now(),src:nm,kind:'pdf'},B).then(function(){if(CUR.k===k)CUR.kept=1}).catch(function(e){console.warn('저장',e)})}
function pdfGet(n){return PD.B.filter(function(b){return b.n===n&&b.d===S.pdf})[0]}
function pdfVp(pg,o){return pg.getViewport(o||{scale:1})}
/* 한 쪽을 통째로 뜬 그림(몇 장은 남겨 둔다) */
async function pdfBase(n,D){var h=pdfGet(n);if(h){PD.B=[h].concat(PD.B.filter(function(b){return b!==h}));return h}var g=D.G[n-1],pg=await g.d.getPage(g.p),v=pdfVp(pg),f=Math.min(stage.clientWidth/v.width,stage.clientHeight/v.height),sc=Math.min(f*dpr*1.6,Math.sqrt((MOB?7e6:1.4e7)/(v.width*v.height))),w=pdfVp(pg,{scale:sc}),c=document.createElement('canvas');c.width=Math.round(w.width);c.height=Math.round(w.height);
  var t=pg.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:w});await t.promise;h=pdfGet(n);if(h){c.width=0;return h}if(S.pdf!==D){c.width=0;return null}h={n:n,d:D,c:c,k:sc,w:v.width,h:v.height};PD.B.unshift(h);while(PD.B.length>(MOB?3:5))PD.B.pop().c.width=0;return h}
async function pdfPage(n){var D=S.pdf,q=++PD.seq;n=Math.max(1,Math.min(D.numPages,n|0));S.pageNum=n;PD.sh&&PD.sh.cancel();S.hd=null;S.bg=null;S.pageLoading=true;barUp();if(CUR.k)DB.page(CUR.k,n);
  try{var g=D.G[n-1],v=pdfVp(await g.d.getPage(g.p));if(q!==PD.seq)return;S.pw=v.width;S.ph=v.height;S.segs=[{p:[0,0,.01,.01],lw:.01,dk:false}];READY=1;fitView();draw();tbUp();var t=pdfBase(n,D).then(function(b){if(q!==PD.seq||!b)return;S.bg=b.c;PD.k=b.k;draw()});VW.key=vKey();if(!vGet(n))await t;else t.catch(function(e){console.warn(e)})}
  catch(e){if(q===PD.seq)toast(n+'쪽을 그리지 못했어요.')}finally{if(q===PD.seq)S.pageLoading=false}}
/* 확대한 자리만 선명하게 */
function pfSharp(){clearTimeout(PD.tm);if(S.cad||!S.bg)return;PD.tm=setTimeout(async function(){if(S.cad||!S.bg)return;if(vBusy()){pfSharp();return}var D=S.pdf,n=S.pageNum,v=S.view,k=v.z*dpr;if(k<=PD.k*1.1)return;var x0=Math.max(0,v.x),y0=Math.max(0,v.y),x1=Math.min(S.pw,v.x+cv.width/k),y1=Math.min(S.ph,v.y+cv.height/k);if(x1-x0<.5||y1-y0<.5)return;var h=S.hd;if(h&&h.pg===n&&h.k>=k*.98&&h.x0<=x0+.01&&h.y0<=y0+.01&&h.x1>=x1-.01&&h.y1>=y1-.01)return;
  /* 둘레를 조금 더 떠서 살짝 옮겨도 그대로 */var mx=(x1-x0)*.15,my=(y1-y0)*.15;x0=Math.max(0,x0-mx);y0=Math.max(0,y0-my);x1=Math.min(S.pw,x1+mx);y1=Math.min(S.ph,y1+my);var c=document.createElement('canvas');c.width=Math.ceil((x1-x0)*k);c.height=Math.ceil((y1-y0)*k);x1=x0+c.width/k;y1=y0+c.height/k;
  try{var g=D.G[n-1],pg=await g.d.getPage(g.p);PD.sh&&PD.sh.cancel();var t=PD.sh=pg.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:pdfVp(pg,{scale:k,offsetX:-x0*k,offsetY:-y0*k})});await t.promise;if(S.pdf!==D||S.pageNum!==n){c.width=0;return}if(S.hd)S.hd.c.width=0;S.hd={pg:n,c:c,k:k,x0:x0,y0:y0,x1:x1,y1:y1};draw()}catch(e){c.width=0;if(e.name!=='RenderingCancelledException')console.warn(e)}},220)}
/* 앞뒤 쪽 미리(111 pgPre가 부른다) */
async function vMakeImg(n){var D=S.pdf,k=VW.key=vKey(),b=await pdfBase(n,D).catch(function(){return null});if(!b||S.pdf!==D||vKey()!==k)return;var dd=vDd(),o=vCan(dd),h=o.getContext('2d'),f=fitFor(b.w,b.h),z=f.z*dd;h.fillStyle=rvColors().cv;h.fillRect(0,0,o.width,o.height);if(S.rv)h.filter='invert(1) hue-rotate(180deg)';h.imageSmoothingQuality='high';h.drawImage(b.c,-f.x*z,-f.y*z,b.w*z,b.h*z);f.bg=f.im=1;VW.key=k;vPut(n,o,f)}
/* 글꼴이 바뀌며 끊긴 글('2'+'층 전열설비')을 잇는다: 같은 줄에 바로 붙어 있을 때만 */
function txJoin(T){var O=[];T.forEach(function(t){var a=O[O.length-1];if(a&&Math.abs(a.r)<.02&&Math.abs(t.r)<.02&&Math.abs(a.y-t.y)<a.z*.15&&Math.abs(a.z-t.z)<a.z*.15&&Math.abs(t.x-a.x-a.w)<a.z*.2){a.s+=t.s;a.w=t.x+t.w-a.x}else O.push(t)});return O}
/* 쪽마다 도면 번호·이름: 표제란 글자를 CAD와 같은 규칙(490 cxFrames)으로, 없으면 PDF 책갈피 */
async function pdfNames(D){var F=S.pfr,ti=0,up=function(){if(S.pdf!==D)return;var o=$('list').scrollTop;listUp();$('list').scrollTop=o;$('name').querySelector('b').textContent=nmOf(S.pageNum)},off=0;
  for(var d of D.docs){try{var O=await d.getOutline()||[],Q=O.slice();while(Q.length&&Q.length<3000){var x=Q.shift();if(x.items&&x.items.length)Q=x.items.concat(Q);var e=typeof x.dest==='string'?await d.getDestination(x.dest):x.dest;if(!e||!e[0])continue;var i=typeof e[0]==='object'?await d.getPageIndex(e[0]):e[0],r=F[off+i];if(r&&!r.t&&String(x.title||'').trim())r.t=String(x.title).trim().slice(0,80)}}catch(e){}off+=d.numPages}
  up();ti=performance.now();for(var n=1;n<=D.numPages;n++){if(S.pdf!==D)return;while(vBusy()||S.pageLoading)await new Promise(function(r){setTimeout(r,120)});try{var g=D.G[n-1],pg=await g.d.getPage(g.p),v=pdfVp(pg),T=F[n-1].T=txJoin(await pageTexts(pg,v));if(T.length>3){var C={pw:v.width,ph:v.height,nseg:1,pts:new Float32Array([0,0,v.width,v.height]),lens:[4],lay:[0],L:[{n:'0'}],ins:[],texts:T},q=cxFrames(C)[0];if(q){if(q.no)F[n-1].no=q.no;if(q.t&&q.t!=='전체 도면')F[n-1].t=q.t}}}catch(e){}if(performance.now()-ti>600){up();ti=performance.now()}await new Promise(function(r){setTimeout(r,0)})}up()}

/* 다 못 그린 것 알리기(외부참조는 옆 칸에도 남는다) */
function miss(C){if(C.over)toast('도형이 아주 많아 일부 선은 안 보여요. CAD에서 필요한 도면만 따로 저장(WBLOCK)해 여세요.',9000)}
/* 열려 있던 것 치우기 */
function wipe(){READY=0;TL.m='';TL.p=[];FD.L=[];FD.i=-1;FD.q='';$('fd').hidden=true;tbUp();var o=S.cad;if(o){(o._sub||[]).forEach(function(s){GLX.free(s._glx)});GLX.free(o._glx)}VW.P.forEach(function(e){e.c.width=0});VW.P=[];VW.turn=null;VW.hold=0;VW.q=0;PD.seq++;PD.sh&&PD.sh.cancel();clearTimeout(PD.tm);PD.B.forEach(function(b){b.c.width=0});PD.B=[];S.bg=S.hd=null;S.pageLoading=false;if(S.pdf&&S.pdf.docs)S.pdf.docs.forEach(function(d){try{d.destroy()}catch(e){}})}
function shown(n){CUR.id=(CUR.k||'e-'+CUR.name+(CUR.gz?CUR.gz.size:'')).slice(0,240);document.body.classList.add('op');$('hello').hidden=true;$('home').textContent='최근';$('bar').hidden=$('q').hidden=$('fname').hidden=$('home').hidden=false;$('q').value='';$('fname').textContent=CUR.name+' · '+n;document.title=CUR.name+' · 도면 뷰어';ROT=+ls('ro-'+CUR.id)||0;look();rotLay();listUp();fastUp();missUp()}
function show(C,m,pg){wipe();
  frs(C);S.cad=C;S.cadS=null;S.pdf={cad:true,numPages:C.fr.length};S.rv=ls('bg')!=='0';S.cadHid={};C.L.forEach(function(l,i){if(l.hid||/^defpoints$/i.test(l.n))S.cadHid[i]=1});S.back=0;S.pageNum=0;CUR=m;if(!m.ms&&C.miss&&C.miss.xref)m.ms=C.miss.xref.v||[];GLX.setLay();shown('도면 '+C.fr.length+'장');loadPage(pg==null?1:pg||1);
  if(!m.gz)setTimeout(function(){fastMake(C,m)},700);else if(!m.kept)keep(C,m)}
/* ---------- 빠른 버전: 열고 나면 뒤에서 저절로 ---------- */
function fastUp(s){var m=CUR,o=$('fast');o.hidden=!m.name||m.kind==='pdf';o.innerHTML=s||(m.gz?'<b>⚡ 빠른 버전 준비됨</b> '+(m.size>m.gz.size*1.05?mb(m.size)+' → ':'')+mb(m.gz.size)+(m.kept?'<br>다음부터 바로 열려요. ‘저장’으로 보낼 수도 있어요.':'<br>‘저장’으로 보낼 수 있어요.'):'⚡ 빠른 버전 만드는 중…');if(POP==='save')saveShow()}
async function fastMake(C,m){if(CUR!==m)return;if(vBusy()){setTimeout(function(){fastMake(C,m)},500);return}
  try{var q={};Object.keys(C).forEach(function(k){if(k.charAt(0)!=='_'&&k!=='segs'&&k!=='fr')q[k]=C[k]});q.vfr=C.fr;q.vfp=C.frPs;m.gz=await fxAsk({op:'pack',L:[{fp:C.fp||m.k,name:m.name,size:m.size,mod:m.mod||0,K:q}]});await keep(C,m)}catch(e){console.warn(e);if(CUR===m)fastUp('빠른 버전을 만들지 못했어요(메모리 부족일 수 있어요). 보는 데는 지장 없어요.')}}
async function keep(C,m){if(m.k)try{await DB.put({k:m.k,name:m.name,size:m.size,gz:m.gz.size,n:C.fr.length,pv:C.pv||CADPV,pg:CUR===m?S.pageNum:1,t:Date.now(),src:m.src,xr:m.xr,ms:m.ms,bad:m.bad},m.gz);m.kept=1}catch(e){console.warn('저장',e)}if(CUR===m)fastUp()}

/* ---------- 열기 단추·끌어다 놓기 ---------- */
if(!MOB)$('file').accept='.dwg,.dxf,.pdf,.gdz';
$('open').onclick=$('open2').onclick=function(){sd(false);$('file').click()};$('file').onchange=function(){var L=[].slice.call(this.files);this.value='';openFiles(L)};
$('home').onclick=function(){sd(false);popX();var h=$('hello');h.hidden=!h.hidden;$('home').textContent=h.hidden?'최근':'도면으로';if(!h.hidden)recUp()};
var dg=0;addEventListener('dragenter',function(e){e.preventDefault();dg++;view.classList.add('drop')});addEventListener('dragleave',function(){if(--dg<=0){dg=0;view.classList.remove('drop')}});addEventListener('dragover',function(e){e.preventDefault()});
addEventListener('drop',function(e){e.preventDefault();dg=0;view.classList.remove('drop');dropIn(e.dataTransfer)});
/* 놓은 것에 폴더가 있으면 속까지 */
async function dropIn(t){var I=[].slice.call(t.items||[]).map(function(i){return i.webkitGetAsEntry&&i.webkitGetAsEntry()}).filter(Boolean),F=[].slice.call(t.files);if(!I.some(function(e){return e.isDirectory}))return openFiles(F);var O=[],walk=async function(e,d){if(O.length>5000||d>6)return;if(e.isFile){O.push({f:await new Promise(function(ok,no){e.file(ok,no)}),d:d});return}var r=e.createReader(),L;do{L=await new Promise(function(ok,no){r.readEntries(ok,no)});for(var x of L)await walk(x,d+1)}while(L.length)};for(var e of I)await walk(e,0);openDir(O)}
/* 파일(여러 개) 또는 폴더 고르기 → [{f 파일, d 깊이}] */
function pick(dir,cb){var i=document.createElement('input');i.type='file';i.id='pk';i.hidden=true;i.multiple=true;if(dir)i.webkitdirectory=true;else if(!MOB)i.accept='.dwg,.dxf';i.onchange=function(){var L=[].slice.call(i.files).map(function(f){return {f:f,d:(f.webkitRelativePath||'').split('/').length}});i.remove();if(L.length)cb(L)};if($('pk'))$('pk').remove();document.body.appendChild(i);i.click()}
$('dir').hidden=MOB;$('dir').onclick=function(){pick(1,openDir)};

/*TOOLS*/

/* ---------- 손·마우스·글쇠 ---------- */
function pos(e){var r=view.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,w=r.width,h=r.height;return ROT===1?{x:y,y:w-x}:ROT===2?{x:w-x,y:h-y}:ROT===3?{x:h-y,y:x}:{x:x,y:y}}
function toPage(p){return {x:S.view.x+p.x/S.view.z,y:S.view.y+p.y/S.view.z}}
stage.addEventListener('pointerdown',function(e){if(!S.pdf||e.target.closest('#hello,#tb,#tx,#fd,#bx'))return;if(POP)popX();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();VW.ms=e.pointerType==='mouse';if(VW.turn)vFin(true);S.clamp=(S.clamp||0)+1;try{stage.setPointerCapture(e.pointerId)}catch(x){}var p=ptrs[e.pointerId]=pos(e),I=Object.keys(ptrs);if(e.button===1)e.preventDefault();
  if(I.length===2){if(drag&&drag.sw===1)vTrans(0);var a=ptrs[I[0]],b=ptrs[I[1]];pinch={d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),p:toPage({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),z:S.view.z};drag=nullTL.cur=null}else if(tlDrag(e)){var g=toPage(p);drag=null;TL.cur={k:TL.m,p:[g.x,g.y],c:TL.c}}else drag={sx:p.x,sy:p.y,vx:S.view.x,vy:S.view.y,mid:e.button===1};cv.classList.add('mv')});
stage.addEventListener('pointermove',function(e){if(!ptrs[e.pointerId])return;var p=ptrs[e.pointerId]=pos(e),I=Object.keys(ptrs);
  if(I.length===2&&pinch){var a=ptrs[I[0]],b=ptrs[I[1]],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;zoomAt(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d/S.view.z,mx,my);S.view.x=pinch.p.x-mx/S.view.z;S.view.y=pinch.p.y-my/S.view.z;return}
  if(TL.cur){tlMove(toPage(p));return}
  if(!drag)return;if(Math.hypot(p.x-drag.sx,p.y-drag.sy)>4)drag.moved=true;if(!drag.moved)return;vTrack(drag,p,e);if(pgDrag(drag,p,e))return;S.view.x=drag.vx-(p.x-drag.sx)/S.view.z;S.view.y=drag.vy-(p.y-drag.sy)/S.view.z;vdraw()});
function up(e){var had=ptrs[e.pointerId],pin=pinch;delete ptrs[e.pointerId];var I=Object.keys(ptrs);if(I.length<2)pinch=null;if(!I.length)cv.classList.remove('mv');
  if(pin&&I.length===1){var r=ptrs[I[0]];drag={sx:r.x,sy:r.y,vx:S.view.x,vy:S.view.y,moved:true,pz:1};return}if(had&&TL.cur&&!I.length){if(e.type==='pointerup')tlDrop();else{TL.cur=null;ovUp()}return}if(!had||!drag)return;var d=drag;drag=null;
  if(d.sw===1){pgDrop(d,had,e.type==='pointerup');return}if(d.sw===2){if(e.type==='pointerup'&&Math.abs(d.off)>36)pgTurn(d.off<0?1:-1);return}
  if(d.moved){if(!(e.type==='pointerup'&&!d.pz&&!d.mid&&e.pointerType!=='mouse'&&vGlide(d,e)))viewClamp();return}if(e.type!=='pointerup')return;
  if(!d.mid&&!d.pz&&tlTap(toPage(had),e.pointerType!=='mouse'))return;
  /* 누르기: 전체 배치에서는 그 도면으로, 한 장에서는 두 번 눌러 크게 ↔ 맞춤 */
  if(S.cad&&!S.pageNum){var q=toPage(had),j=cxShAt(S.cad,q.x,q.y);if(j>=0){loadPage(j+1);return}}
  var n=Date.now();if(S.tT&&n-S.tT<340&&Math.hypot(had.x-S.tX,had.y-S.tY)<28){S.tT=0;if(d.mid||S.view.z>S.fitZ*1.6)vTo(fitNow(),200);else vZoomTo(3.2,had.x,had.y);return}S.tT=n;S.tX=had.x;S.tY=had.y}
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
var whT=0;stage.addEventListener('wheel',function(e){if(!S.pdf||e.target.closest('#hello'))return;e.preventDefault();VW.ms=1;S.clamp=(S.clamp||0)+1;var p=pos(e),dy=Math.max(-140,Math.min(140,e.deltaY*(e.deltaMode?33:1)));zoomAt(Math.exp(-dy*.0021),p.x,p.y);clearTimeout(whT);whT=setTimeout(viewClamp,260)},{passive:false});
stage.addEventListener('mousedown',function(e){if(e.button===1)e.preventDefault()});
addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='o'){e.preventDefault();$('file').click();return}if((e.ctrlKey||e.metaKey)&&S.pdf&&/^[fpz]$/i.test(e.key)&&!(e.key==='z'&&e.target.tagName==='INPUT')){e.preventDefault();var c=e.key.toLowerCase();c==='f'?$('find').onclick():c==='p'?pdfPrint():mkUndo();return}if(e.key==='Escape'){if(TL.m)tool('');else if(document.body.classList.contains('full'))big(false);popX();sd(false);return}if(!S.pdf||e.ctrlKey||e.metaKey||e.altKey||/INPUT/.test(e.target.tagName)||!$('hello').hidden)return;var k=e.key,W=stage.clientWidth/2,H=stage.clientHeight/2;
  if(k==='ArrowRight'||k==='PageDown')turn(1);else if(k==='ArrowLeft'||k==='PageUp')turn(-1);else if(k==='+'||k==='=')zoomAt(1.3,W,H);else if(k==='-')zoomAt(1/1.3,W,H);else if(k==='Enter'&&TL.p.length)tlEnd();else if(k==='f'||k==='F')big(!document.body.classList.contains('full'));else if(k==='r'||k==='R')rotGo(e.shiftKey?-1:1);else if(k==='d'||k==='D')$('ms').onclick();else if(k==='Home'||k==='0')vTo(fitNow(),180);else return;e.preventDefault()});

/* ---------- 켜기 ---------- */
look();resize();
if(EMBT)run(async function(){prog(EMBN,'도면 여는 중…',30);await new Promise(function(r){setTimeout(r,20)});var s=atob(EMBT),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);var b=new Blob([u]);EMBT=s='';var d=await unGdz(b,EMBN);show(d.K,{k:'',name:EMBN,size:0,gz:b,src:1,mk:EMBM},0)});else recUp();
/* 설치(주소로 열었을 때만): 브라우저가 된다고 알려 오면 단추를 보인다 */
var INS=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();INS=e;$('insP').hidden=false});addEventListener('appinstalled',function(){$('insP').hidden=true;toast('설치했어요. 이제 DWG를 오른쪽 단추 › 연결 프로그램에서 ‘도면 뷰어’로 열 수 있어요.',8000)});$('ins').onclick=async function(){if(!INS)return;INS.prompt();await INS.userChoice;INS=null;$('insP').hidden=true};
if(/^http/.test(location.protocol)&&!EMB){var ml=document.createElement('link');ml.rel='manifest';ml.href='manifest.json';document.head.appendChild(ml);if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){})}
if('launchQueue' in window)launchQueue.setConsumer(async function(p){if(p.files&&p.files.length)openFiles(await Promise.all(p.files.map(function(h){return h.getFile()})))});
