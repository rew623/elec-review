/* ===================== v12.20 도면 보기(VW) — 캐드·지도 앱처럼 =====================
   ① 손가락으로 옮기고 키우는 동안에는 이미 그린 그림(cv)을 통째로 옮기고 키우기만 한다(그래픽카드가 하는 일이라 선이 백만 개여도 끊기지 않음). 멈추면 0.1초 안에 선명하게 다시 그림
   ② 그림이 비키는 자리에는 한 장 전체를 미리 떠 둔 밑그림(VW.P)을 깔아 빈 곳이 안 보이게 ③ 앞뒤 도면도 한가할 때 미리 그려 두고, 옆으로 밀면 손가락을 따라 들어옴
   r 지금 cv에 그려져 있는 자리 · cost 한 번 그리는 데 걸리는 ms(재서 고침) · P 밑그림들 · turn 넘기는 중 · hold 넘기는 동안 다시 그리기 멈춤 */
var VW={/* 마우스로 만지는 중(더 자유롭게 옮김) */ms:!MOB,r:null,tr:0,cost:MOB?24:6,at:0,last:0,raf:0,tm:0,gt:0,pt:0,hold:0,turn:null,q:0,P:[],U:null,o:null,back:0};
function vBig(){return document.body.classList.contains('stbig')}
function vBusy(){return !!(pinch||drag||VW.turn||performance.now()-VW.last<160)}
/* ---------- 밑그림 ---------- 도면 칸 크기 그대로, 한 장이 다 보이게 맞춘 그림 */
function vKey(){return [S.rv?1:0,S.vs||'',S.cadCol||'',S.cadAk||'',S.cadDim===false?0:1,S.cadSolo==null?'':S.cadSolo,Object.keys(S.cadHid||{}).filter(function(k){return S.cadHid[k]}).join(),stage.clientWidth,stage.clientHeight,document.documentElement.dataset.theme||''].join('|')}
function vGet(n){var a=S.cad?S.cad._sub:null,k=VW.key||(VW.key=vKey());for(var i=0;i<VW.P.length;i++){var e=VW.P[i];if(e.n===n&&e.d===S.pdf&&e.k===k&&(!n||e.a===a))return e}return null}
function vPut(n,c,v){VW.P=VW.P.filter(function(e){if(e.d===S.pdf&&e.n!==n&&e.k===VW.key)return true;e.c.width=0;return false});VW.P.unshift({n:n,c:c,d:S.pdf,k:VW.key,a:S.cad?S.cad._sub:null,bg:v.bg||(n===S.pageNum&&!!S.bg)?1:0,im:v.im||0,x:v.x,y:v.y,z:v.z});while(VW.P.length>(MOB?6:8))VW.P.pop().c.width=0}
/* 밑그림 촘촘함: 180만 점까지(아이패드 메모리) */function vDd(){return Math.min(dpr,2,Math.sqrt(1.8e6/Math.max(1,stage.clientWidth*stage.clientHeight)))}
function vCan(dd){var c=document.createElement('canvas');c.width=Math.max(8,Math.round(stage.clientWidth*dd));c.height=Math.max(8,Math.round(stage.clientHeight*dd));return c}
/* 아직 안 본 쪽을 화면 밖에서 그린다(상태를 잠깐 바꿔 끼웠다가 되돌림) */
function vMake(n){var C=S.cad,q=null;if(!n)return false;if(C){if(n>(C.fr||[]).length)return false;var s=cxSub(C,n);q={cadS:s,segs:s.segs,fills:[],texts:s.texts,pw:s.pw,ph:s.ph}}else{var e=S.pdf&&PGC.peek(S.pdf,n);if(!e||!e.w)return false;q={cadS:null,segs:e.segs,fills:e.fills,texts:e.texts,pw:e.w,ph:e.h}}
  VW.key=vKey();var K=['cadS','segs','fills','texts','pw','ph','bg','view','pageNum','vdm'],o={},v0=cv,x0=ctx,d0=dpr,dd=vDd(),c=vCan(dd),f=fitFor(q.pw,q.ph);K.forEach(function(k){o[k]=S[k]});
  try{Object.assign(S,q,{bg:null,view:f,pageNum:n});cv=c;ctx=c.getContext('2d');dpr=dd;paintCore(true)}finally{cv=v0;ctx=x0;dpr=d0;Object.assign(S,o)}vPut(n,c,f);return true}
/* 그림으로 된 쪽(스캔 PDF)은 pdf.js로 */
async function vMakeImg(n){var pdf=S.pdf,k0=VW.key=vKey();try{var pg=await pdf.getPage(n),v1=pg.getViewport({scale:1}),dd=vDd(),c=vCan(dd),g=c.getContext('2d'),f=fitFor(v1.width,v1.height),k=f.z*dd,rc=rvColors();g.fillStyle='#fff';g.fillRect(-f.x*k,-f.y*k,v1.width*k,v1.height*k);var pi=pfOn()&&await pfScan(n)&&await pfPage(n).catch(function(){return null});if(pi)g.drawImage(pi,-f.x*k,-f.y*k,v1.width*k,v1.height*k);else await pg.render({canvasContext:g,viewport:pg.getViewport({scale:k,offsetX:-f.x*k,offsetY:-f.y*k})}).promise;if(S.pdf!==pdf||vKey()!==k0)return;var o=vCan(dd),h=o.getContext('2d');h.fillStyle=rc.cv;h.fillRect(0,0,o.width,o.height);if(S.rv)h.filter='invert(1) hue-rotate(180deg)';h.drawImage(c,0,0);c.width=0;f.bg=f.im=1;VW.key=k0;vPut(n,o,f)}catch(e){}}
/* 지금 쪽은 다 보이게 그려진 그림을 그대로 떠 둔다 */
function vGrab(){VW.key=vKey();var r=VW.r,v=S.view,n=S.pageNum||0;var e0=vGet(n);if(!S.segs.length||!r||e0&&e0.bg===(S.bg?1:0)||!S.cad&&!S.bg&&S.segs.length<2)return;if(r.pg===S.pageNum&&r.s===S.segs&&r.z===v.z&&r.x===v.x&&r.y===v.y&&Math.abs(v.z/S.fitZ-1)<.012&&cv.width>9){var c=vCan(vDd());c.getContext('2d').drawImage(cv,0,0,c.width,c.height);vPut(n,c,{x:v.x,y:v.y,z:v.z})}else if(n)vMake(n)}
function vSoon(){clearTimeout(VW.gt);VW.gt=setTimeout(function(){if(S.tab!=='qty'||document.hidden)return;if(vBusy()||VW.hold){vSoon();return}vGrab();pgPre()},vBig()?150:600)}
/* 앞뒤 도면 미리 그려 두기: 한가할 때 하나씩(다음 → 앞 → 다다음) */
function pgPre(){clearTimeout(VW.pt);if(!S.pdf||!S.pageNum||S.tab!=='qty'||S.win2)return;var n=S.pageNum,N=S.pdf.numPages,lo=navigator.deviceMemory&&navigator.deviceMemory<3,L=(vBig()&&!lo?[n+1,n-1,n+2]:[n+1]).filter(function(p){return p>0&&p<=N});
  VW.pt=setTimeout(function(){if(document.hidden||S.pageNum!==n)return;if(vBusy()||S.pageLoading||VW.hold){pgPre();return}VW.key=vKey();for(var i=0;i<L.length;i++)if(!vGet(L[i])){if(vMake(L[i])){pgPre();return}if(!S.cad&&S.bg){var q=L[i];vMakeImg(q).then(function(){if(vGet(q))pgPre()});return}}},vBig()?70:500)}
/* ---------- 옮기고 키우기 ---------- */
/* 다 그리고 나면: 옮겨 두었던 그림을 제자리로 */
function vDone(){var v=S.view;VW.r={x:v.x,y:v.y,z:v.z,pg:S.pageNum,s:S.segs,w:cv.width,h:cv.height};VW.at=performance.now();clearTimeout(VW.tm);if(VW.tr)vRest();vSoon();pfSharp()}
/* 도면 위에 얹힌 판(그리는 중 #drCv · 감독용 표시 #suCv)도 같이 움직인다 */
function vOvs(){return [$('drCv'),$('suCv')].filter(Boolean)}
function vRest(){VW.tr=0;cv.style.transition=cv.style.transform=cv.style.opacity='';vOvs().forEach(function(d){d.style.transition=d.style.transform=d.style.opacity=''});if(VW.U){VW.U.hidden=true;VW.U.textContent=''}VW.o=null;stage.classList.remove('pg-mv')}
function vSame(){var r=VW.r;return !!r&&r.pg===S.pageNum&&r.s===S.segs&&r.w===cv.width&&r.h===cv.height}
/* 보는 자리만 바뀌었을 때(글·표시가 바뀌면 draw) */
function vdraw(){VW.last=performance.now();if(VW.raf||raf)return;VW.raf=requestAnimationFrame(vStep)}
function vStep(){VW.raf=0;if(VW.hold)return;var n=performance.now(),c=VW.cost,ok=vSame();if(c<9||!ok&&!vGet(S.pageNum||0)){vPaint();return}
  var q=ok?S.view.z/VW.r.z:1,w=n-VW.at;/* 웬만한 기기는 사이사이 다시 그리고, 무거우면 많이 커지거나 작아졌을 때만 */if(w>(c<28?Math.max(70,c*4):1e9)||ok&&(q>2.4||q<.4)&&w>c*5){vPaint();return}
  vTrans(0);clearTimeout(VW.tm);VW.tm=setTimeout(function(){if(!VW.hold)vPaint()},c>60?130:90)}
/* 그리면서 걸린 시간을 잼(그래픽카드가 밀리면 다음 화면이 늦게 온다) */
function vPaint(){var t=performance.now();paint();var j=performance.now()-t;requestAnimationFrame(function(){requestAnimationFrame(function(){var d=performance.now()-t;VW.cost=VW.cost*.55+.45*Math.min(400,d>44?Math.max(j,d-17):j)})})}
function vTf(x,y,s){return 'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) scale('+s.toFixed(5)+')'}
function vTrans(off){var r=VW.r,v=S.view;off=off||0;if(!VW.tr)VW.key=vKey();if(!VW.o||VW.o.pg!==S.pageNum)vOpen();
  if(vSame()){cv.style.opacity='';cv.style.transform=vTf((r.x-v.x)*v.z+off,(r.y-v.y)*v.z,v.z/r.z)}else{cv.style.opacity='0';cv.style.transform=''}
  vOvs().forEach(function(d){if(!d.hidden){d.style.transform=cv.style.transform;d.style.opacity=cv.style.opacity}});VW.tr=1;var o=VW.o;if(o.cur)o.cur.el.style.transform=vTf((o.cur.e.x-v.x)*v.z+off,(o.cur.e.y-v.y)*v.z,v.z/o.cur.e.z);if(off||o.off){o.off=off;vNb(off)}}
var VGAP=14;
/* 밑에 까는 그림들: 지금 쪽 + (밀 때) 앞뒤 쪽 */
function vOpen(){var U=VW.U;if(!U){U=VW.U=document.createElement('div');U.id='pgU';U.hidden=true;stage.insertBefore(U,cv)}U.textContent='';U.style.background=rvColors().cv;var e=vGet(S.pageNum||0);VW.o={pg:S.pageNum,W:stage.clientWidth,H:stage.clientHeight,cur:null,nb:{}};if(e){vSize(e.c);/* 고른 것이 있어 나머지를 흐리게 그린 중이면, 옮길 때 새로 드러나는 자리도 흐리게 */if(vDim())e.c.style.opacity='.38';U.appendChild(e.c);VW.o.cur={e:e,el:e.c}}U.hidden=false}
/* 고른 것(심벌·회로·규격)이 있어 나머지를 흐리게 그리는 중인가 */
function vDim(){return !!(S.vdm&&S.vdm.pg===S.pageNum)}
function vSize(c){c.style.width=VW.o.W+'px';c.style.height=VW.o.H+'px';c.style.transition=c.style.opacity=''}
function vNb(off){var o=VW.o,s=off<0?1:-1,n=(S.pageNum||0)+s,N=S.pdf?S.pdf.numPages:0;stage.classList.toggle('pg-mv',!!off);[1,-1].forEach(function(z){var b=o.nb[z];if(z!==s||!off){if(b)b.style.visibility='hidden';return}if(n<1||n>N)return;if(!b){var e=vGet(n);if(e)b=e.c;else{b=document.createElement('div');b.className='pg-ph';b.innerHTML='<b>'+esc(pgNm(n))+'</b><small>'+n+' / '+N+'</small>'}o.nb[z]=b;vSize(b);VW.U.appendChild(b)}b.style.visibility='';b.style.transform=vTf(off+z*(o.W+VGAP),0,1)})}
function pgNm(n){if(S.cad){var f=(S.cad.fr||[])[n-1]||{};return (f.no?f.no+' ':'')+(f.t||n+'번 도면')}var o=[].filter.call($('pageSel').options,function(q){return +q.value===n})[0];return o?o.textContent:n+'쪽'}
/* 부드럽게 옮겨 가기(두 번 누르기·맞춤·가장자리 되돌리기) */
function vTo(t,ms){var a={x:S.view.x,y:S.view.y,z:S.view.z},t0=performance.now(),id=S.clamp=(S.clamp||0)+1,r=Math.log(t.z/a.z);(function step(){if(S.clamp!==id||pinch||drag)return;var u=Math.min(1,(performance.now()-t0)/(ms||180)),e=1-Math.pow(1-u,3),z=a.z*Math.exp(r*e),w=Math.abs(r)>.002?(z-a.z)/(t.z-a.z):e,X=-a.x*a.z+(a.x*a.z-t.x*t.z)*w,Y=-a.y*a.z+(a.y*a.z-t.y*t.z)*w;S.view={x:-X/z,y:-Y/z,z:z};if(u<1){vdraw();requestAnimationFrame(step)}else{S.view={x:t.x,y:t.y,z:t.z};vdraw()}})()}
function vZoomTo(f,sx,sy){var v=S.view,z=Math.max(S.fitZ*.8,Math.min(S.cad?3000:60,v.z*f)),t={z:z,x:v.x+sx/v.z-sx/z,y:v.y+sy/v.z-sy/z};if(z<=S.fitZ*1.01)t=fitNow();else t=vBound(t);vTo(t,200)}
/* 손을 뗐을 때 미끄러지기 */
function vTrack(d,p,e){var h=d.h||(d.h=[]),t=performance.now();h.push([t,p.x,p.y]);while(h.length>2&&t-h[0][0]>90)h.shift()}
function vVel(d){var h=d.h||[],n=h.length;if(n<2||performance.now()-h[n-1][0]>60)return [0,0];var t=Math.max(8,h[n-1][0]-h[0][0]);return [(h[n-1][1]-h[0][1])/t,(h[n-1][2]-h[0][2])/t]}
function vGlide(d,e){if(S.mode!=='pan'&&S.mode!=='mark'&&!SU.pal)return false;var q=vVel(d),vx=q[0],vy=q[1];if(Math.hypot(vx,vy)<.35||S.view.z<S.fitZ*1.02)return false;var id=S.clamp=(S.clamp||0)+1,l=performance.now();(function step(){if(S.clamp!==id||pinch||drag)return;var n=performance.now(),dt=Math.min(40,n-l);l=n;var v=S.view;v.x-=vx*dt/v.z;v.y-=vy*dt/v.z;var k=Math.exp(-dt/260);vx*=k;vy*=k;vdraw();var b=vBound(v);if(Math.hypot(vx,vy)<.03||Math.abs(b.x-v.x)*v.z+Math.abs(b.y-v.y)*v.z>26){viewClamp();return}requestAnimationFrame(step)})();return true}
/* ---------- 도면 넘기기 ---------- */
/* 확대해서 볼 때 그쪽 끝(여백까지 다 보이는 자리)에 이미 가 있나. s 1 오른쪽 끝, -1 왼쪽 끝 */
function pgEdge(s,x,z){var y=S.view.y,l=vBound({z:z,x:s>0?1e9:-1e9,y:y}).x;return s>0?x>l-14/z:x<l+14/z}
/* 옆으로 밀기: 한 장이 다 보일 때, 또는 확대해서 이미 그쪽 끝까지 가 있을 때. true면 여기서 처리 */
function pgDrag(d,p,e){if(d.sw===-1)return false;var dx=p.x-d.sx,dy=p.y-d.sy;if(VW.turn){/* 앞 장을 아직 읽는 중에 또 밀면: 세어 두었다가 이어서 넘김 */d.sw=2;d.off=Math.abs(dx)>Math.abs(dy)*1.3?dx:0;return true}if(d.sw===2){d.sw=-1;return false}
  if(!d.sw){if(e.pointerType==='mouse'||S.mode!=='pan'&&!SU.pal||d.mid||d.m||d.pz||!S.pageNum||S.tab!=='qty'||!S.pdf||S.pdf.numPages<2||PV.on||SU.lk){d.sw=-1;return false}if(Math.hypot(dx,dy)<8)return true;var z=S.view.z,fit=z<=S.fitZ*1.08,s=dx<0?1:-1;if(Math.abs(dx)<Math.abs(dy)*1.3||!fit&&!pgEdge(s,d.vx,z)){d.sw=-1;return false}d.sw=1;d.dir=fit?0:s;d.x8=dx}
  var o=dx-d.x8,t=o<0?1:-1,n=S.pageNum+t;if(d.dir&&t!==d.dir&&o){/* 확대 중에 반대로 끌면 그냥 이동 */d.sw=-1;vTrans(0);return false}if(n<1||n>S.pdf.numPages)o*=.25;d.off=o;VW.last=performance.now();clearTimeout(VW.tm);vTrans(o);return true}
function pgDrop(d,p,up){var o=d.off||0,W=stage.clientWidth,q=vVel(d)[0],s=o<0?1:-1,n=S.pageNum+s;if(up&&n>0&&n<=S.pdf.numPages&&(Math.abs(o)>W*(d.dir?.36:.24)&&q*o>-.05||Math.abs(q)>(d.dir?.8:.3)&&q*o>0&&Math.abs(o)>(d.dir?60:12)))pgGo(s,o);else pgBack(o)}
function vEase(ms){[cv].concat(vOvs(),VW.U?[].slice.call(VW.U.children):[]).forEach(function(c){c.style.transition='transform '+ms+'ms cubic-bezier(.22,.75,.28,1)'})}
function pgBack(o){if(!o){vPaint();return}var t=VW.turn={n:S.pageNum,bk:1};VW.hold=1;vEase(180);vTrans(o<0?-.01:.01);t.tm=setTimeout(function(){vFin()},190)}
/* s 방향으로 한 장. 그림이 옆으로 나가는 동안(그래픽카드가 함) 새 도면을 읽는다 */
async function pgGo(s,o){var n=S.pageNum+s,t=VW.turn={n:n},W=stage.clientWidth;VW.hold=1;clearTimeout(VW.tm);o=o||0;if(!o){VW.key=vKey();vTrans(s>0?-.01:.01);void cv.offsetWidth}var ms=Math.round(Math.max(120,240*(1-Math.abs(o)/W)));vEase(ms);vTrans(s>0?-(W+VGAP):W+VGAP);var end=performance.now()+ms+20;
  await new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r)})});pgTip(n);setTimeout(function(){/* 끝내 못 읽어도 화면이 멈춰 있지 않게 */if(VW.turn===t&&!t.ld){t.ld=1;vFin()}},12000);try{await loadPage(n)}catch(e){try{console.warn(e)}catch(x){}}
  if(VW.turn!==t)return true;t.ld=1;t.tm=setTimeout(function(){if(VW.turn===t)vFin()},Math.max(0,end-performance.now()));return true}
/* 넘기기 끝: 새 도면을 제자리에. 손가락이 벌써 다시 닿았으면(연달아 넘기기) 밑그림으로 이어 가고 멈춘 뒤 그림 */
function vFin(touch){var t=VW.turn;if(!t||!t.bk&&!t.ld)return;clearTimeout(t.tm);VW.turn=null;VW.hold=0;VW.last=performance.now();if(!touch||t.bk||!vGet(S.pageNum)){vPaint()}else{vRest();vTrans(0);clearTimeout(VW.tm);VW.tm=setTimeout(function(){if(!VW.hold)vPaint()},70)}
  if(VW.q){var n=Math.max(1,Math.min(S.pdf.numPages,S.pageNum+VW.q));VW.q=0;if(n!==S.pageNum)loadPage(n)}}
/* 단추·화살표 키. 빨리 여러 번 누르면 그만큼 건너뜀 */
async function pgTurn(d){var N=S.pdf?S.pdf.numPages:0;if(!N)return false;if(VW.turn||S.pageLoading){VW.q+=d;return true}var n=pgAt()+d;if(n<1||n>N)return false;if(!S.pageNum){await loadPage(n);return true}S.clamp=(S.clamp||0)+1;if(matchMedia('(prefers-reduced-motion:reduce)').matches){await loadPage(n);return true}if(S.view.z>S.fitZ*1.02||!vSame()){S.view=fitNow();paint()}return pgGo(d,0)}
/* 위에 이름이 안 보일 때(가로로 든 폰) 넘긴 도면 이름을 잠깐 */
function pgTip(n){if(!vBig()||!matchMedia('(max-width:979px) and (orientation:landscape)').matches)return;var t=$('pgTip');if(t)t.remove();t=document.createElement('div');t.id='pgTip';t.textContent=pgNm(n)+'  '+n+' / '+S.pdf.numPages;t.addEventListener('animationend',function(){t.remove()});stage.appendChild(t)}
/* 전체 ↔ 한 장 */
function pgAll(){if(!S.cad)return;if(S.pageNum){VW.back=S.pageNum;loadPage(0).then(function(){fillPageSelect()});return}var n=S.view.z>S.fitZ*1.4&&pgAt()||VW.back||1;loadPage(Math.min(n,S.pdf.numPages))}
/* 폰: 도면부터 보이고, 손이 멈추면 아래 칸(수량)을 센다 */
function sideSoon(){S.sideD=1;clearTimeout(VW.sd);VW.sd=setTimeout(function go(){if(!S.sideD||vBig()||!S.cad)return;if(vBusy()||S.pageLoading||VW.hold){VW.sd=setTimeout(go,350);return}S.sideD=0;renderCadPanel()},420)}
/* 크게 보는 동안 미뤄 둔 옆 칸 */
function sideNow(){if(!S.sideD)return;S.sideD=0;setTimeout(function(){if(S.idx)fillPageSelect();if(S.cad)renderCadPanel();renderAutoPanel();renderGroups();lnKick()},60)}
