/* ===================== v12.83 보던 자리로 왔다 갔다(jb*) =====================
   도면을 보다가 다른 도면·검토 목록·내역으로 건너가면 떠난 자리(장·확대·위치·동그라미, 목록은 스크롤)를 기억하고 [← 이전] [다음 →]로 오간다(인터넷 창의 뒤로·앞으로와 같음).
   같은 파일 안에서만, 다른 파일을 열면 비운다. 감독용 화면(SU)은 따로 기억한다. ◀▶로 빨리 넘긴 장은 멈춘 장만 남긴다.
   단추 자리: 검토 막대(#tabs3) · 크게 볼 때 #pgNav · 감독용 막대 .su-n. 글쇠 Alt+← → · 마우스 옆 단추 */
var JB={k:'',L:[],i:-1,bz:0,tu:0},JB_T={qty:1,cls:'목록',sum:'검토',qa:'내역',spec:'시방',cab:'간선',cmp:'차수 비교',claude:'Claude'},JB_A={b:'M20 12H5M11 5.500 4.500 12l6.500 6.500',f:'M4 12h15M13 5.500l6.500 6.500-6.500 6.500'};
function jbKey(){return scanKey()+(SU.on===1?'|su':'')}
function jbCur(){return JB.k===jbKey()&&JB.L[JB.i]||null}
/* 지금 자리 → {t 화면, pg 장(0 = 전체 배치)}. 아직 여는 중이면 null */
function jbNow(){return !JB_T[S.tab]||!S.file||S.loading||!(S.pdf||S.cad)?null:S.tab!=='qty'?{t:S.tab,pg:-1}:S.segs.length||S.pageNum?{t:'qty',pg:S.pageNum||0}:null}
/* 떠나기 바로 전에: 보던 모습을 적어 둔다 */
function jbSave(){if(!JB.bz&&!jbCur()&&!S.pageLoading){/* 파일을 열고 처음 보던 자리 */jbAt('',0);if(jbCur())jbCur().ts=0}var q=jbCur();if(!q||JB.bz||q.t!==S.tab)return;if(q.t!=='qty'){q.y=window.scrollY||0;return}if(q.pg!==(S.pageNum||0))return;var r=stage.getBoundingClientRect(),v=S.view;if(r.width<40)return;q.v={r:v.z/(S.fitZ||v.z),x:v.x+r.width/2/v.z,y:v.y+r.height/2/v.z};q.big=vBig()?1:0;q.rv=S.rvAt&&S.rvAt.pg===q.pg?S.rvAt:null}
/* 닿은 뒤에: 새 자리면 더한다. how = 'tab' 화면만 바뀜(곧 장을 고르면 그 장으로 바뀐다) · 'turn' ◀▶ · '' 건너뜀. rep = 지나온 자리라 바꿔 적음 */
function jbAt(how,rep){if(JB.bz)return;var k=jbKey(),n=jbNow();if(!n){jbUp();return}if(JB.k!==k){JB.k=k;JB.L=[];JB.i=-1}var L=JB.L,c=L[JB.i];if(c&&c.t===n.t&&c.pg===n.pg){jbUp();return}n.ts=Date.now();n.how=how||'';L.length=JB.i+1;if(c&&rep)L.pop();var b=L[L.length-1];if(!b||b.t!==n.t||b.pg!==n.pg)L.push(n);if(L.length>60)L.shift();JB.i=L.length-1;jbUp()}
/* 이 자리는 지나가기만 했나: 방금 온 자리이거나, 화면만 바꾸고 바로 장을 골랐거나, ◀▶로 빨리 넘기는 중 */
function jbPass(how){var c=jbCur(),d=c?Date.now()-c.ts:0;return !!c&&(d<500||c.how==='tab'&&c.t==='qty'&&d<1200||how==='turn'&&c.how==='turn'&&d<3000)}
function jbNm(q){return q.t!=='qty'?JB_T[q.t]:q.pg?rv2Sh(q.pg)||q.pg+'쪽':'전체'}
function jbTo(d){return jbCur()?JB.L[JB.i+d]||null:null}
/* d = -1 앞 자리 · 1 다음 자리. 갈 곳이 없으면 false */
function jbGo(d){var q=jbTo(d);if(!q||JB.bz||VW.turn||S.pageLoading)return false;jbSave();JB.i+=d;JB.bz=1;(async function(){try{if(S.mode!=='pan'&&!SU.pal)setMode('pan');
    if(q.t!=='qty'){if(BK.h[BK.h.length-1]===q.t)bkPrev();else setTab(q.t);window.scrollTo(0,q.y||0);requestAnimationFrame(function(){window.scrollTo(0,q.y||0)})}
    else{var tb=S.tab!=='qty';if(tb){if(BK.h[BK.h.length-1]==='qty')bkPrev();else setTab('qty')}if(!SU.on&&q.big&&!vBig()){stBig(false,true);tb=1}if((S.pageNum||0)!==q.pg){await loadPage(q.pg);if($('pageNo')&&q.pg)$('pageNo').value=q.pg}if(tb)await new Promise(function(r){setTimeout(r,70)});S.rvAt=q.rv||null;jbView(q)}
  }catch(e){console.warn('JB',e)}JB.bz=0;q.ts=0;q.how='';jbUp()})();return true}
function jbView(q){var v=q.v,r=stage.getBoundingClientRect();if(!v||v.r<1.02)fitView();else{var z=v.r*S.fitZ;S.view=vBound({x:v.x-r.width/2/z,y:v.y-r.height/2/z,z:z})}draw()}
/* 단추: 오갈 자리가 생기면 나온다 */
function jbUp(){var on=JB.L.length>1&&!!jbCur(),h='';if(on)h=[[-1,'b','이전에 보던 자리'],[1,'f','다음 자리']].map(function(x){var q=jbTo(x[0]),n=q?jbNm(q):'',a='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+JB_A[x[1]]+'"/></svg>',s='<span>'+esc(n||(x[0]<0?'이전':'다음'))+'</span>';return '<button type="button" class="jb-'+x[1]+'" data-jb="'+x[0]+'"'+(q?'':' disabled')+' aria-label="'+x[2]+(n?' '+esc(n):'')+'" title="'+x[2]+(n?' — '+esc(q.pg>0?pgNm(q.pg):n):'')+' (Alt+'+(x[0]<0?'←':'→')+')">'+(x[0]<0?a+s:s+a)+'</button>'}).join('');
  var T=$('tabs3'),W=[[T,T&&!T.hidden&&!!JB_T[S.tab]&&!vBig()],[$('pgNav'),vBig()&&!SU.on],[document.querySelector('#suBar .su-n'),SU.on===1]];W.forEach(function(w){var e=w[0],b=e&&e.querySelector(':scope>.jb');if(!e)return;if(!on||!w[1]){if(b)b.remove();if(e===T)e.classList.remove('has-jb');return}if(!b){b=document.createElement('span');b.className='jb';b.setAttribute('role','group');b.setAttribute('aria-label','보던 자리로');e.appendChild(b)}if(b._h!==h){b._h=h;b.innerHTML=h}if(e===T)e.classList.add('has-jb')})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-jb]');if(b){e.stopPropagation();b.blur();jbGo(+b.dataset.jb)}},true);
/* 마우스 옆 단추(뒤로·앞으로): 오갈 자리가 있을 때만 가로챈다 */
['mousedown','mouseup'].forEach(function(t){document.addEventListener(t,function(e){if(e.button!==3&&e.button!==4||document.querySelector('.esheet')||!JB_T[S.tab])return;var d=e.button===3?-1:1;if(!jbTo(d))return;e.preventDefault();if(t==='mouseup')jbGo(d)},true)});
var _pgTurnJb=pgTurn;pgTurn=function(){if(!VW.turn&&!S.pageLoading){jbSave();JB.tu=Date.now()}return _pgTurnJb.apply(this,arguments)};
var _loadPageJb=loadPage;loadPage=async function(){var how=VW.turn||Date.now()-JB.tu<900?'turn':'';if(how!=='turn'||Date.now()-JB.tu>=900)jbSave();var rep=jbPass(how),r=await _loadPageJb.apply(this,arguments);jbAt(how,rep);return r};
var _setTabJb=setTab;setTab=function(t){jbSave();var r=_setTabJb.apply(this,arguments);jbAt('tab',jbPass(''));return r};
var _revBarJb=v7revBar;v7revBar=function(){var r=_revBarJb.apply(this,arguments);jbUp();return r};
var _pgNavJb=pgNav;pgNav=function(){var r=_pgNavJb.apply(this,arguments);jbUp();return r};
