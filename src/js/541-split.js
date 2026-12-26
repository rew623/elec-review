/* ===================== v12.19 화면 나누기 · 도면 넘기기 ===================== */
/* 막대를 끌면 크기, 누르면 접기·펴기. 기기마다 기억(ed-split: q 도면 옆 칸 폭 · h 세로 화면의 도면 높이(vh) · m 지도 옆 칸 폭 · q0·m0 접음) */
var SP={o:null};
function spGet(){if(!SP.o){try{SP.o=JSON.parse(ls('ed-split')||'{}')||{}}catch(e){SP.o={}}}return SP.o}
function spPut(){var o=spGet(),r=document.documentElement.style,b=document.body.classList,W=innerWidth,mx=function(v,l){return Math.max(240,Math.min(v,l))+'px'},st=function(k,v){if(v)r.setProperty(k,v);else r.removeProperty(k)};
  st('--sd',o.q&&mx(o.q,W*.62));st('--qh',o.h&&Math.max(26,Math.min(82,o.h))+'vh');st('--mw',o.m&&mx(o.m,W*.55));b.toggle('sp-q0',!!o.q0);b.toggle('sp-m0',!!o.m0)}
function spMap(){var A=WJ.A;if(!A||!A.map||S.tab!=='map')return;try{var c=A.map.getCenter();A.resize();if(A.kind==='kakao')A.map.setCenter(c)}catch(e){}}
function spOpen(k){var o=spGet();if(!o[k+'0']||innerWidth<1100)return;delete o[k+'0'];spSave(k)}
function spSave(k){ls('ed-split',JSON.stringify(spGet()));spPut();if(k==='m')setTimeout(spMap,30)}
(function(){var g=null,raf=0;
  var tog=function(k){var o=spGet();if(k==='q'&&innerWidth<980){if(o.h)delete o.h;else o.h=76}else if(o[k+'0'])delete o[k+'0'];else o[k+'0']=1;spSave(k)};
  document.addEventListener('pointerdown',function(e){var s=e.target.closest&&e.target.closest('.sp');if(!s||e.button)return;var k=s.dataset.sp,v=k==='q'&&innerWidth<980;g={s:s,k:k,v:v,x:e.clientX,y:e.clientY,w:v?stage.offsetHeight:(k==='q'?document.querySelector('#v-qty .side'):$('wjPn')).offsetWidth};s.classList.add('on');try{s.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
  document.addEventListener('pointermove',function(e){if(!g)return;var d=g.v?e.clientY-g.y:g.x-e.clientX;if(!g.mv&&Math.abs(d)<5)return;g.mv=1;document.body.classList.add('sp-dr');var o=spGet(),w=g.w+d;if(g.v)o.h=Math.round(Math.max(26,Math.min(82,w/innerHeight*100))*10)/10;else if(w<150)o[g.k+'0']=1;else{delete o[g.k+'0'];o[g.k]=Math.round(Math.max(240,Math.min(innerWidth*(g.k==='q'?.62:.55),w)))}if(!raf)raf=requestAnimationFrame(function(){raf=0;spPut();if(g&&g.k==='m')spMap()})});
  var end=function(e){if(!g)return;var q=g;g=null;q.s.classList.remove('on');document.body.classList.remove('sp-dr');if(q.mv)spSave(q.k);else if(e.type==='pointerup')tog(q.k)};document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
  document.addEventListener('keydown',function(e){var s=e.target.closest&&e.target.closest('.sp');if(!s)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();tog(s.dataset.sp)}})})();
/* 크게 볼 때: ◀ 도면 이름 ▶ (가운데를 누르면 목록) */
function pgAt(){/* 전체 배치를 확대해 보는 중이면 화면 가운데 도면 */if(S.pageNum||!S.cad)return S.pageNum||0;var r=stage.getBoundingClientRect(),v=S.view;return cxShAt(S.cad,v.x+r.width/2/v.z,v.y+r.height/2/v.z)+1}
function pgNav(){var n=$('pgNav'),N=S.pdf?S.pdf.numPages:0,on=document.body.classList.contains('stbig')&&S.tab==='qty'&&N>1&&S.segs.length>0;if(!on){if(n)n.hidden=true;return}
  if(!n){n=document.createElement('div');n.id='pgNav';n.innerHTML='<button type="button" aria-label="앞 도면">◀</button><label><b></b><small></small><select id="pgNavS" aria-label="도면 고르기"></select></label><button type="button" aria-label="다음 도면">▶</button>';stage.appendChild(n);var B=n.querySelectorAll('button');B[0].addEventListener('click',function(){pgTurn(-1)});B[1].addEventListener('click',function(){pgTurn(1)});$('pgNavS').addEventListener('change',function(){loadPage(+this.value||0)})}
  var p=S.pageNum||0,s=$('pgNavS'),B=n.querySelectorAll('button');n.hidden=false;s.innerHTML=$('pageSel').innerHTML;s.value=p;n.querySelector('b').textContent=p?S.pageName||p+'쪽':'전체 배치';n.querySelector('small').textContent=(p||'전체')+' / '+N;B[0].disabled=p===1;B[1].disabled=p>=N}
async function pgTurn(d){var N=S.pdf?S.pdf.numPages:0,n=pgAt()+d;if(!N||n<1||n>N||S.pageLoading)return false;await loadPage(n);if(S.pageNum===n&&cv.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)cv.animate([{transform:'translateX('+d*70+'px)',opacity:.35},{transform:'none',opacity:1}],{duration:190,easing:'ease-out'});return true}
/* 손가락으로 옆으로 밀기: 한 장이 다 보일 때, 또는 확대해서 이미 그 쪽 끝까지 가 있을 때 */
function pgSwipe(d,p){var N=S.pdf?S.pdf.numPages:0,n=S.pageNum,dx=p.x-d.sx,dy=p.y-d.sy,W=stage.clientWidth,z=S.view.z,fit=z<=S.fitZ*1.08;if(!n||N<2||S.tab!=='qty'||Math.abs(dx)<Math.max(56,W*(fit?.1:.2))||Math.abs(dx)<Math.abs(dy)*1.8)return false;var s=dx<0?1:-1;if(n+s<1||n+s>N)return false;if(!fit&&(s>0?(S.pw-d.vx)*z>W+14:d.vx*z<-14))return false;pgTurn(s);return true}
document.addEventListener('keydown',function(e){if(S.tab!=='qty'||S.mode!=='pan'||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||'')||document.querySelector('.esheet'))return;var k=e.key,d=k==='PageDown'||k==='ArrowRight'?1:k==='PageUp'||k==='ArrowLeft'?-1:0;if(d&&S.pageNum){e.preventDefault();pgTurn(d)}});
var _loadPageSp=loadPage;loadPage=async function(){var r=await _loadPageSp.apply(this,arguments);pgNav();return r};
spPut();
