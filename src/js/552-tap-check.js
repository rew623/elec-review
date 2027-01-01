/* ===================== v12.82 누르면 맞는지(tc*) =====================
   도면에서 배관(512 tpPop)·번호(508 cirPop)·트레이(tcTap)를 누르면 549의 판정을 그 카드에 바로 붙인다: 작은 단면 + 맞음·확인·안 맞음 + 까닭. 누르면 같은 상태로 3D 창.
   앱이 확실히 읽지 못한 것(soft: 도면에서 잰 폭, 산출서로 고른 길, 관 하나에 케이블 여러 줄)은 안 맞아도 ‘확인’까지만 */
var TC={run:0};
/* A=[{st 549 상태, nm 이름, soft 까닭}] → 카드에 넣을 글. 카드 요소에는 tcPut이 단면을 그린다 */
function tcJ(a){var J=t3Judge(t3Fix(a.st)),v=J.ok===0&&a.soft?1:J.ok,l=J.L.filter(function(x){return x[0]==='bad'})[0]||J.L.filter(function(x){return x[0]==='warn'})[0]||J.L.filter(function(x){return x[0]==='ok'})[0]||J.L[0]||['','',''];return {J:J,v:v,l:l}}
function tcHtml(A){return A.map(function(a,i){var q=a.q=tcJ(a);return '<button type="button" class="tc-b v'+q.v+'" data-tc="'+i+'"><canvas width="168" height="120" aria-hidden="true"></canvas><span><b><em>'+['안 맞음','확인','맞음'][q.v]+'</em> '+esc(a.nm)+'</b><small>'+esc(q.l[1])+(q.v<2&&a.soft?' · '+esc(a.soft):'')+(q.l[2]?' <i>'+esc(q.l[2])+'</i>':'')+'</small></span><u>3D ›</u></button>'}).join('')}
function tcPut(o,A){o._tc=A;o.querySelectorAll('.tc-b canvas').forEach(function(c,i){try{var a=A[i];t3Draw(c,t3Fix(a.st),a.q.J,{f:2,dk:!!document.documentElement.dataset.dk})}catch(e){c.hidden=true}})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tc]'),o=b&&b.closest('.cx-pop'),a=o&&o._tc&&o._tc[+b.dataset.tc];if(a)t3Open(a.st,a.nm,a.q.J.ok===0&&a.q.v===1?a.soft:'')});
/* 번호 하나(508): 표의 배관마다 + 그 번호가 지나는 트레이 가운데 가장 찬 자리 */
function tcCir(r){var A=[],seen={},one=r.cab.length>1&&r.pip.length===1,pp=function(st,soft){var k=st&&JSON.stringify(st);if(!st||seen[k])return;seen[k]=1;A.push({st:st,nm:'전선관 '+st.p.k+' '+st.p.z+'C',soft:soft})};
  if(one)pp(t3Ps(r.cab.join(' + '),r.pip[0]),'이 줄의 케이블을 모두 한 관에 넣었을 때');else r.cab.forEach(function(c,j){pp(t3Ps(c,r.pip[j]||(r.cab.length===1?r.pip.join(' '):'')))});
  A=A.sort(function(a,b){return tcJ(a).v-tcJ(b).v}).slice(0,2);var s=lnSet(),si=s&&LN.F?LN.F.S.indexOf(s):-1;if(si>=0){var T=t3Fd().filter(function(t){return t.si===si&&t.cs.indexOf(r.no)>=0}).sort(function(a,b){return b.sum/b.W-a.sum/a.W})[0];if(T)A.push({st:T.st,nm:'트레이 '+T.W+'×'+T.H+(T.pg!==S.pageNum?' · '+rv2Sh(T.pg):'')+' 가장 찬 곳'+(T.gk?'':'('+tcNo(T.cs)+')'),soft:tcSoft(T.wr,T.gk)})}return A}
/* 지나는 회로 이름: 번호표가 있으면 번호, 산출서로 이은 것(번호 없음)은 도착 분전반 */
function tcNs(s,cs){if(!s.gk)return tcNo(t3Nos(s,cs));var L=cs.map(function(i){var r=s.rows[s.C[i].r]||{};return r.to||r.nm||''}).filter(function(v,j,a){return v&&a.indexOf(v)===j});return L.slice(0,4).join('·')+(L.length>4?' 외 '+(L.length-4)+'곳':'')+' 가는 간선'}
function tcNo(L){return L.slice(0,6).join('·')+(L.length>6?' 외 '+(L.length-6):'')+'번'}
function tcSoft(wr,gk){return gk?'지나는 길을 산출서로 짐작한 것':wr?'':'폭은 도면에서 잰 값'}
/* ---------- 트레이 누르기 ---------- */
/* 이 쪽의 간선 묶음: 다 잰 것이 있으면 그것, 없으면 이 쪽만 이은 것 */
function tcSet(){var s=lnSet();return s&&!s.ct?s:cirOk()?cirPgS(CIR.d):null}
/* 누른 자리의 트레이 줄 → {s,ki,t} */
function tcAt(pt){var s=tcSet(),b=null,bd=5/S.view.z;if(!s)return null;s.K.forEach(function(k,ki){if(k.n!==S.pageNum||k.sub)return;(k.T||[]).forEach(function(t){var d=fdPt(pt.x,pt.y,t.p)[0]-t.w/2;if(d<bd){bd=d;b={s:s,ki:ki,t:t}}})});return b}
/* 크기 글자도 없고 지나는 케이블도 없으면 트레이라고 말하지 않는다(경계석·난간 같은 두 줄) */
function tcReal(h,pt){var q=tcSec(h,pt);return !!(q.g&&(q.g.wr||q.c))}
/* 처리했으면 true. 같은 자리를 다시 누르면 끄고, 같은 트레이의 다른 자리면 그 자리 단면으로 */
function tcTap(pt){var h=tcAt(pt);if(!h||lnSet()&&!tcReal(h,pt))return false;var T=TP&&TP.t==='t'?TP:null;if(T&&Math.hypot(T.pt.x-pt.x,T.pt.y-pt.y)*S.view.z<36){tpOff();return true}tpOn({t:'t',pt:{x:pt.x,y:pt.y},tk:lnTrayAt(pt)});if(!lnSet())tcFull();return true}
/* 다른 장까지 이어 재기(번호를 눌렀을 때와 같은 일) */
function tcFull(){if(TC.run||CIR.run||LN.F&&LN.F.fp===lnFp()||!lnFdP(S.pageNum))return;TC.run=1;var tick=setInterval(function(){if(TP&&TP.t==='t')tpPop()},500);setTimeout(async function(){try{for(var i=0;(vBusy()||LN.busy)&&i<80;i++)await new Promise(function(r){setTimeout(r,200)});/* 번호표 없는 간선은 산출서로 잇는다(감독용은 내역을 안 읽고 열어서 여기서) */try{await qaAuto()}catch(e){}if(!LN.busy){LN.busy=lnMk();try{LN.F=await lnFdGet()||LN.F}finally{LN.busy=0;LN.pr=null}}}catch(e){console.warn('TC',e)}clearInterval(tick);TC.run=0;lnRender();if(TP&&TP.t==='t'&&TP.k===lnMk()){TP.tk=lnTrayAt(TP.pt);var h=tcAt(TP.pt);if(!h||!tcReal(h,TP.pt)){tpOff();toast('이 자리를 지나는 케이블을 못 찾았어요. 트레이가 아니거나 직접 보셔야 해요.',3500)}}tpPop();draw()},60)}
/* 누른 자리의 단면 */
function tcSec(h,pt){if(!h)return null;var g=t3Tg(h.s,h.ki,h.t);if(!g)return {h:h};var m=Math.max(0,Math.min(g.L,(pt.x-g.p[0])*g.ux+(pt.y-g.p[1])*g.uy)),c=t3Sc(h.s,g,m);/* 갈라지는 자리 바로 옆이면 가장 가까운 구간 */if(!c&&g.ct.length){var b=null,bd=1500/g.mm;for(var i=0;i+1<g.ct.length;i++){var v=(g.ct[i]+g.ct[i+1])/2,q=t3Sc(h.s,g,v),d=Math.max(0,g.ct[i]-m,m-g.ct[i+1]);if(q&&d<bd){bd=d;b=q}}c=b}return {h:h,g:g,c:c}}
function tcPop(o){var q=tcSec(tcAt(TP.pt),TP.pt),g=q&&q.g,c=q&&q.c,A=[],full=!!lnSet(),sub,nos=[];if(!g){sub='트레이 폭을 못 읽었어요'}else if(c){nos=t3Nos(q.h.s,c.cs);sub=t3Say(c.L);A.push({st:t3St(g,c.L),nm:(full?'':'이 도면의 선만 — ')+tcNs(q.h.s,c.cs)+'이 지나는 자리',soft:tcSoft(g.wr,q.h.s.gk)||(full?'':'다른 층에서 오는 것은 아직')})}else sub=TC.run?'':'이 자리를 지나는 케이블을 못 찾았어요 — 직접 보실 것';
  var D=cirOk()?CIR.d.rows:[];o.innerHTML='<div class="pp1"><em class="cir-n tc-t">'+tlI('cube')+'</em><div class="pp-t"><b>케이블트레이'+(g?' W'+g.W+'×H'+g.H:'')+'</b>'+(sub?'<small class="cir-s">'+esc(sub)+'</small>':'')+(g&&!g.wr?'<small>크기 글자가 없어 도면에서 잰 폭이에요</small>':'')+(TC.run?'<small><i class="spin"></i> 다른 층까지 이어 재는 중'+(LN.pr?' '+LN.pr[0]+'/'+LN.pr[1]:'')+'…</small>':'')+'</div><button type="button" class="cp-x" data-tz="x" aria-label="닫기">✕</button></div>'+tcHtml(A)+(nos.some(function(n){return D.some(function(r){return r.no===n})})?'<div class="cir-p">'+nos.filter(function(n){return D.some(function(r){return r.no===n})}).slice(0,12).map(function(n){return '<button type="button" data-tz="n'+esc(n)+'">'+esc(n)+'번</button>'}).join('')+'</div>':'');tcPut(o,A)}
/* 켤 줄: 누른 트레이 줄은 진하게, 같은 크기 트레이는 옅게, 누른 자리에 동그라미 */
function tcShow(o){var h=tcAt(TP.pt),s=h&&h.s,e=s&&s.sum&&s.sum.tray&&s.sum.tray[TP.tk];if(e)e.S.forEach(function(t){if(s.K[t[0]].n===S.pageNum)o.L.push({p:t.slice(1,5),c:'#2b9348',a:.55,w:t[5]})});if(h){o.L.push({p:h.t.p,c:'#2b9348',a:1,w:h.t.w});o.N.push([TP.pt.x,TP.pt.y,Math.max(h.t.w*.6,6/S.view.z)])}return o}
