/* ===================== v12.4 수량 고치기 — 도면 어디서나 같은 방식(PDF 심벌·CAD 심벌·그림 도면·간선) =====================
   누르면 빼기/더하기, 네모로 한꺼번에, 수량 직접 쓰기, 되돌리기, 처음으로(이 기구·이 도면·모든 도면), 내역과 다시 비교.
   고친 것은 바로 저장된다: PDF ed-pxed-지문 {v,mt,p:{쪽:{심벌:{a:[[x,y]] 더한 것,x:[[x,y]] 뺀 것,q 직접 쓴 수}}}}, CAD는 ed-cxadd-지문(490) */
var ED={box:0,U:[]};
function pxEdK(){return 'ed-pxed-'+(S.fileFp||scanKey())}
function pxEd(){var k=pxEdK();if(S.pxE&&S.pxE.k===k)return S.pxE.o;var o=null;try{o=JSON.parse(ls(k)||'null')}catch(e){}if(!o||!o.p)o={v:1,mt:0,p:{}};S.pxE={k:k,o:o};return o}
function pxEdSave(){var o=pxEd(),n=0;o.mt=Date.now();Object.keys(o.p).forEach(function(p){Object.keys(o.p[p]).forEach(function(k){var e=o.p[p][k];if((e.a||[]).length||(e.x||[]).length||e.q!=null)n++;else delete o.p[p][k]});if(!Object.keys(o.p[p]).length)delete o.p[p]});ls(pxEdK(),n?JSON.stringify(o):null)}
/* 심벌 이름표: 이름(없으면 타입)+꼬리표 — 쪽마다 세는 것과 전체 합계가 같은 이름표를 쓴다 */
function pxEk(o){return pxKey((o.nm||o.ty||'')+(o.tag?'~'+o.tag:''))||'?'}
function pxGk(g){return g.pxo?pxEk(g.pxo):'U:'+pxKey(g.name)}
function pxEdE(p,k,mk){var o=pxEd(),P=o.p[p];if(!P){if(!mk)return null;P=o.p[p]={}}return P[k]||(mk?P[k]={}:null)}
/* 쪽을 열 때 고친 것 다시 입히기 */
function pxEdApply(g){var e=pxEdE(S.pageNum,pxGk(g));g.qo=e&&e.q!=null?e.q:null;if(!e)return;(e.x||[]).forEach(function(q){var b=null,bd=Math.max(1.5,.35*g.tw);g.hits.forEach(function(h){var d=Math.hypot(h.x-q[0],h.y-q[1]);if(d<bd){bd=d;b=h}});if(b)b.off=true});g.manual=(e.a||[]).map(function(q){return {x:q[0],y:q[1]}})}
function pxEdPut(g){var r=function(h){return [+h.x.toFixed(1),+h.y.toFixed(1)]},e=pxEdE(S.pageNum,pxGk(g),1);e.a=g.manual.map(r);e.x=g.hits.filter(function(h){return h.off}).map(r);if(!e.a.length)delete e.a;if(!e.x.length)delete e.x;if(g.qo!=null)e.q=g.qo;else delete e.q;pxEdSave()}
/* 고친 뒤의 수: 직접 쓴 수 → 센 수 − 뺀 것 + 더한 것 */
function pxCnt(g){return pxShN(g)}
/* 화면에 보일 수: 직접 쓴 수 → (고쳤으면) 고친 수 → 확대도·그림 도면은 표 수량 → 센 수 */
function pxShN(g){var o=g.pxo,ed=g.manual.length||g.hits.some(function(h){return h.off});return g.qo!=null?g.qo:o&&o.q!=null&&(o.zoom||o.sc)&&!ed?o.q:count(g)}
function pxEdN(p,e){var d=e.ek&&pxEdE(p,e.ek);if(!d)return null;return d.q!=null?d.q:Math.max(0,e.n-(d.x||[]).length+(d.a||[]).length)}
var _pxShow124=pxShow;pxShow=function(){var r=_pxShow124.apply(this,arguments);(S.auto&&S.auto.items||[]).forEach(function(g){if(g.pxo)pxEdApply(g)});if(S.auto&&S.auto.items&&S.auto.items.length){renderAutoPanel();draw()}return r};
var _pageApply124=pageApply;pageApply=function(){var r=_pageApply124.apply(this,arguments);S.groups.forEach(function(g){if(!g.auto)pxEdApply(g)});ED.U=[];return r};

/* ---------- 지금 고치는 것(기구 하나)을 PDF·CAD 같은 모양으로 ---------- */
function eqIt(){if(LN.ed)return lnIt();if(S.cad){var n=S.cadPick;if(!n)return null;var L=cxHere(n),o=cxAd(),r=(typeof cxNow==='function'&&cxNow())||{},ad=0,rm=0,base=0;L.forEach(function(h){if(h.ad){if(cxAdK(h.ad)===n&&h.ad.key)ad++;else base++}else if(h.st===4)rm++;else if(h.st===0)base++});return {k:n,nm:cxLab(r)||n,col:cxPc(n),base:base+rm,add:ad,rm:rm,n:base+ad}}
  var g=S.groups.filter(function(x){return x.id===S.active})[0];if(!g)return null;return {k:pxGk(g),g:g,nm:g.pxo?pxLab(g.pxo):g.name,col:g.color,base:g.hits.length,add:g.manual.length,rm:g.hits.filter(function(h){return h.off}).length,n:pxCnt(g),q:g.pxo?g.pxo.q:null,qo:g.qo}}
function eqSnap(){return S.cad?{c:ls('ed-cxadd-'+(S.cadFp||''))||'',p:S.pageNum}:{c:JSON.stringify(pxEd()),p:S.pageNum,a:S.active}}
function eqPush(){ED.U.push(eqSnap());if(ED.U.length>40)ED.U.shift()}
/* 저장된 모양으로 화면 다시 맞추기 */
function eqLoad(s){if(S.cad){ls('ed-cxadd-'+(S.cadFp||''),s.c||null);S.cad._ad=null;S.cad._adx=null;S.cad._hr=null;S.cxCt=null;cxPicked()}else{var o=JSON.parse(s.c);o.mt=Date.now();S.pxE={k:pxEdK(),o:o};pxEdSave();S.groups.forEach(function(g){g.hits.forEach(function(h){h.off=false});g.manual=[];pxEdApply(g)});eqPaint()}}
function eqPaint(){if(!S.cad){renderAutoPanel();renderGroups()}draw();eqBar()}
function eqUndo(){if(LN.ed)return lnBack();var s=ED.U.pop();if(!s){toast('되돌릴 것이 없어요.');return}eqLoad(s);eqBar()}
/* 누르기: 센 것은 빼고, 뺀 것은 되살리고, 빈 곳은 더한다 */
function eqTap(pt){if(LN.ed)return lnTap(pt);if(S.cad){eqPush();cxFix(pt);eqBar();return}var g=S.groups.filter(function(x){return x.id===S.active})[0];if(!g){toast('먼저 왼쪽 목록이나 도면에서 고칠 기구를 골라 주세요.');return}var R=Math.max(g.tw*.55+1.2,9/S.view.z),b=null,bd=R;eqPush();
  g.manual.forEach(function(h,i){var d=Math.hypot(h.x-pt.x,h.y-pt.y);if(d<bd){bd=d;b={m:i}}});g.hits.forEach(function(h,i){var d=Math.hypot(h.x-pt.x,h.y-pt.y);if(d<bd){bd=d;b={h:h}}});
  if(b&&b.m!=null)g.manual.splice(b.m,1);else if(b)b.h.off=!b.h.off;else{/* 누른 곳의 그림 가운데로 붙인다 */var q=null;try{var t=pxPickAt(pt);if(t&&t.x!=null&&Math.hypot(t.x-pt.x,t.y-pt.y)<g.tw)q=t}catch(e){}g.manual.push({x:q?q.x:pt.x,y:q?q.y:pt.y})}
  g.qo=null;pxEdPut(g);eqPaint()}
/* 네모: 안에 센 것이 있으면 모두 빼고, 뺀 것만 있으면 모두 되살린다 */
function eqBox(a,b,c,d){if(LN.ed)return lnBox(a,b,c,d);var x0=Math.min(a,c),x1=Math.max(a,c),y0=Math.min(b,d),y1=Math.max(b,d),inn=function(x,y){return x>=x0&&x<=x1&&y>=y0&&y<=y1},n=0,on;eqPush();
  if(S.cad){var k=S.cadPick,o=cxAd(),L=cxHere(k).filter(function(h){return (h.st===0||h.st===4)&&inn((h.b[0]+h.b[2])/2,(h.b[1]+h.b[3])/2)});on=L.some(function(h){return h.st===0});var rmA=[];L.forEach(function(h){if(h.ad){if(on)rmA.push(h)}else if((h.st===0)===on){cxOut(h);n++}});rmA.sort(function(p,q){return q.j-p.j}).forEach(function(h){h.ad.p.splice(h.j,1);h.ad.keep=1;n++});cxAdSave();cxPicked()}
  else{var g=S.groups.filter(function(x){return x.id===S.active})[0];if(!g)return;var H=g.hits.filter(function(h){return inn(h.x,h.y)});on=H.some(function(h){return !h.off})||g.manual.some(function(h){return inn(h.x,h.y)});H.forEach(function(h){if(h.off!==on){h.off=on;n++}});if(on){var m0=g.manual.length;g.manual=g.manual.filter(function(h){return !inn(h.x,h.y)});n+=m0-g.manual.length}g.qo=null;pxEdPut(g)}
  if(!n)ED.U.pop();toast(n?n+'개를 '+(on?'뺐어요':'다시 넣었어요')+'.':'네모 안에 이 기구가 없어요.');eqPaint()}
/* 처음으로 */
function eqReset(w){eqPush();var n=0,P=S.pageNum;if(S.cad){var C=S.cad,o=cxAd(),k=S.cadPick,here=function(p){return !S.cadS||cxShAt(C,p[0],p[1])===P-1},all=w==='all'||w==='itall';Object.keys(o.X).forEach(function(z){if((w==='it'||w==='itall')&&z!==k)return;var L=o.X[z].filter(function(p){return !all&&!here(p)});n+=o.X[z].length-L.length;o.X[z]=L});o.L.forEach(function(x){if((w==='it'||w==='itall')&&cxAdK(x)!==k)return;if(!x.key&&w!=='it'&&w!=='itall')return;/* 이름 붙여 센 심벌은 그 기구를 고른 때만 */var L=x.p.filter(function(p){return !all&&!here(p)});if(!x.key&&(w==='it'||w==='itall'))return;n+=x.p.length-L.length;x.p=L});cxAdSave();cxPicked()}
  else{var E=pxEd(),it=eqIt();Object.keys(E.p).forEach(function(p){if((w==='it'||w==='pg')&&+p!==P)return;Object.keys(E.p[p]).forEach(function(k){if((w==='it'||w==='itall')&&(!it||k!==it.k))return;var e=E.p[p][k];n+=(e.a||[]).length+(e.x||[]).length+(e.q!=null?1:0);delete E.p[p][k]})});pxEdSave();S.groups.forEach(function(g){g.hits.forEach(function(h){h.off=false});g.manual=[];pxEdApply(g)})}
  if(!n){ED.U.pop();toast('고친 것이 없어요.');return}eqPaint();snack('고친 '+n+'곳을 처음으로 되돌렸어요','취소',eqUndo)}
function eqResetAsk(){if(LN.ed)return lnRsAsk();var it=eqIt();closeSheet();var ov=document.createElement('div');ov.className='esheet';ov.innerHTML='<div class="es-box" role="dialog"><div class="es-head"><div><b>처음으로 되돌리기</b><div class="mini">프로그램이 처음 센 수로 돌아가요. 되돌린 뒤에도 취소할 수 있어요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div class="ed-rs">'+(it?'<button type="button" data-er="it"><b>'+esc(it.nm)+'</b><span>이 도면에서만</span></button><button type="button" data-er="itall"><b>'+esc(it.nm)+'</b><span>모든 도면에서</span></button>':'')+'<button type="button" data-er="pg"><b>이 도면 전체</b><span>모든 기구</span></button><button type="button" data-er="all"><b>모든 도면</b><span>고친 것 전부</span></button></div></div>';document.body.appendChild(ov);S.m3dClose=closeSheet;ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});$('esX').addEventListener('click',closeSheet);ov.querySelectorAll('[data-er]').forEach(function(b){b.addEventListener('click',function(){closeSheet();eqReset(b.dataset.er)})})}
/* 수량 직접 쓰기 */
function eqNum(){if(LN.ed)return lnNum();var it=eqIt();if(!it||S.cad)return;var v=prompt('이 도면의 ‘'+it.nm+'’ 수량을 직접 써 주세요. 비우면 센 수로 돌아가요.',it.n);if(v==null)return;eqPush();v=v.trim();it.g.qo=v===''?null:Math.max(0,Math.round(+v.replace(/,/g,'')))||0;if(v!==''&&!/^[\d,]+$/.test(v)){toast('숫자만 넣어 주세요.');it.g.qo=it.qo;ED.U.pop();return}pxEdPut(it.g);eqPaint()}
/* 내역에서 이 기구의 짝과 수 */
function eqBoq(){if(LN.ed)return null;if(!S.qx||!Object.keys(S.qx.D||{}).length)return null;var it=eqIt();if(!it)return null;var M;try{M=cxMatch()}catch(e){return null}var k=S.cad?it.k:'px:',x=M.R.filter(function(r){var L=[r.r].concat(r.r.pt||[]);return L.some(function(q){return S.cad?q.n===it.k||String(q.n).split('#')[0]===it.k:q.ek&&q.ek[it.k]})})[0];return x||null}
var ED_T=0;
function eqBar(){var o=$('edBar'),on=S.mode==='fix'&&S.tab==='qty';if(!on){if(o)o.remove();if(ED.big){ED.big=0;stBig(true)}return}if(!o){/* 폰은 도면을 크게 열고 고친다 */if(innerWidth<700&&!document.body.classList.contains('stbig')){ED.big=1;stBig(false,true)}o=document.createElement('div');o.id='edBar';o.className='ed-bar';stage.appendChild(o);['pointerdown','wheel'].forEach(function(t){o.addEventListener(t,function(e){e.stopPropagation()})})}
  var it=eqIt(),B=function(d,t,c,a){return '<button type="button" data-ed="'+d+'"'+(c?' class="'+c+'"':'')+(a!=null?' aria-pressed="'+a+'"':'')+'>'+t+'</button>'};
  o.innerHTML='<div class="ed-1">'+(it?'<i style="background:'+it.col+'"></i><b>'+esc(it.nm)+'</b><strong>'+(it.vt||it.n.toLocaleString()+'개')+'</strong>':'<b>고칠 기구를 목록이나 도면에서 골라 주세요</b>')+B('end','끝내기','primary')+'</div>'+(it?'<div class="ed-2"><span>'+(it.sub!=null?esc(it.sub):it.qo!=null?'직접 쓴 수 '+it.qo:it.g&&it.g.pxo&&it.g.pxo.sc?(it.add?'직접 찍은 '+it.add:'그림 도면이라 표 수량을 써요'):'찾은 '+it.base+(it.rm?' − 뺀 '+it.rm:'')+(it.add?' + 더한 '+it.add:''))+(it.q!=null?' · 도면 표 '+it.q:'')+'</span><span id="edQ"></span></div>':'')+'<div class="ed-3"><small>'+(it&&it.tip?esc(it.tip):ED.box?'네모로 감싸면 안에 있는 것을 한꺼번에 빼거나 되살려요':'센 것을 누르면 빼기, 빈 곳을 누르면 더하기')+'</small></div><div class="ed-4">'+(LN.ed==='f'?B('off',it&&it.off?'다시 넣기':'빼기'):B('box','네모로<span> 여러 개</span>','',ED.box?'true':'false'))+B('undo','되돌리기')+(LN.ed?B('num',LN.ed==='f'?'길이 쓰기':'규격 쓰기'):S.cad?'':B('num','수량 쓰기'))+B('rs','처음으로')+B('cmp','내역<span>과 다시</span> 비교')+'</div>';
  o.querySelectorAll('[data-ed]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();var d=b.dataset.ed;if(d==='end'){ED.box=0;setMode('pan')}else if(d==='box'){ED.box=ED.box?0:1;eqBar()}else if(d==='off')lnOff();else if(d==='undo')eqUndo();else if(d==='num')eqNum();else if(d==='rs')eqResetAsk();else eqCmp()})});
  clearTimeout(ED_T);if(it&&!LN.ed&&S.qx&&Object.keys(S.qx.D||{}).length)ED_T=setTimeout(function(){var x=eqBoq(),q=$('edQ');if(!q)return;q.innerHTML=!x?'':!x.b?'<em>내역에서 짝을 못 찾음</em>':'<em class="'+(x.d?'bad':'ok')+'">내역 '+x.q.toLocaleString()+' · 도면 합계 '+x.tot.toLocaleString()+(x.d?' → '+(x.d>0?'+':'')+x.d:' 맞음')+'</em>'},S.cad?350:120)}
/* 비교 창의 한 줄마다: 어느 도면에 몇 개 — 누르면 그 도면을 열어 바로 고친다 */
function eqWhere(x){var L=[],R=x.r.pt||[x.r];if(S.cad){var F=S.cad.fr||[];R.forEach(function(r){Object.keys(r.by||{}).forEach(function(s){if(F[s]&&r.by[s])L.push([+s+1,String(r.n).split('#')[0],r.by[s],F[s].no,F[s].t])})})}else{var X=pxAGet(),T=X&&(X._t&&X._te===pxEd().mt?X._t:pxTot(X));if(X){Object.defineProperty(X,'_t',{value:T,configurable:true,writable:true});Object.defineProperty(X,'_te',{value:pxEd().mt,configurable:true,writable:true})}R.forEach(function(r){var t=T&&T.filter(function(q){return q.i===r.px})[0];if(t)t.pg.forEach(function(q){var g=X.pg[q.p],v=q.e.ed||q.e.q==null?q.e.n:q.e.q;if(v)L.push([q.p,r.px,v,g.no,g.t])})})}
  if(!L.length)return '';L.sort(function(a,b){return a[0]-b[0]});return '<details class="eq-w"'+(x.d&&L.length<5?' open':'')+'><summary>도면별 '+L.length+'장 · 눌러서 고치기</summary><div>'+L.map(function(q){return '<button type="button" data-ew="'+q[0]+'" data-ek="'+esc(q[1])+'"><span>'+esc([typeof q[3]==='number'&&q[3]?shNo(q[3]):q[3]||'',q[4]||q[0]+'쪽'].filter(Boolean).join(' '))+'</span><b>'+q[2].toLocaleString()+'</b></button>'}).join('')+'</div></details>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ew]');if(!b)return;var p=+b.dataset.ew,k=b.dataset.ek;closeSheet();if(S.tab!=='qty')setTab('qty');busyBtn(null,(async function(){if(S.cad){if(S.pageNum!==p)await loadPage(p);cxPick(k)}else{var X=pxAGet();if(X)await pxGo(p,X.C[+k])}setMode('fix')})())});
/* 고친 수량으로 내역과 다시 맞춰 보기 */
function eqCmp(){ED.box=0;if(LN.ed)return lnCmp();cxBoqSheet()}
/* 기존 '빠진 곳 찍기' 안내 막대 대신 */
var _mdBar124=mdBar;mdBar=function(){eqBar();if(S.mode==='fix'&&S.tab==='qty'){var m=$('mdBar');if(m)m.hidden=true;return}return _mdBar124.apply(this,arguments)};
/* PDF 합계(pxTot)가 읽는 고친 수 */
function pxEdFix(X,p,e){var n=pxEdN(p,e);return n==null?e:Object.assign({},e,{n:n,ed:1})}
