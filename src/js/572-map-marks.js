/* ===================== v12.22 지도 표시: 확대하는 동안에도 그대로, 학교 이름은 모두, 겹치지 않게 =====================
   · wjMarks — 표시마다 모양(sig)이 같으면 그대로 두고 바뀐 것만 더하고 뺀다(학교를 열거나 내 위치가 바뀔 때 깜빡이지 않게). MP.mm {학교 id:표시}
   · mh* — 카카오맵은 확대하는 동안(벌리기·두 번 누르기·휠) 표시판을 통째로 끈다(display:none). 판을 켜 둔 채, 지도 그림 한 조각의 자리·크기를 프레임마다 읽어 표시도 같은 비율로 옮긴다
   · 카카오맵은 화면 밖 표시를 판에서 빼 두었다가 손을 떼야 붙인다 → 밀거나 오므려서 화면에 들어오는 학교는 그동안 복사본(mhGho)을 띄운다
   · mpTidy — 이름을 아래 → 오른쪽 → 왼쪽 → 위 순으로 빈 자리에. 고른 학교·내 현장·즐겨찾기·학생 많은 학교부터 놓고, 자리가 없을 때만 숨긴다. 확대하는 중에도 자리가 생기면 이름이 나온다
   · mpSpread — 초·중이 붙어 있어 표시가 겹치면 조금 벌린다 */
var MH={ov:null,ob:null,gb:null,on:0,raf:0,pr:0,M:null,k:1,t:0,k0:1,re:0};
var wjMarks=function(){var A=WJ.A;if(!A)return;if(MH.on){/* 확대가 끝난 뒤에 */MH.re=1;return}if(MP.A!==A){MP.A=A;MP.mm={};MP.cl=[];MP.clO=[];MP.clK='';MP.me=null}
  var X=wjSites(),by={},md=wjMode(),fav=mpLS().fav,o=mpOpt(),old=MP.mm,nw={};X.sites.forEach(function(s){by[s.r.id]=s});MP.mk=[];var gv=gwView(md);GW.vk=gwKey(gv);
  (WJ.rows||[]).concat(gv).forEach(function(r){var s=by[r.id],ss=s?wjSiteSt(s):null,k=wjKind(r),sel=WJ.sel===r.id;if(!sel){if(md==='df'){if(!(WJ.dfN||{})[r.id])return}else if(md==='fav'){if(!fav[r.id])return}else if(md!=='all'&&!s)return;if(md==='build'&&!wjActive(ss.k))return;if(WJ.kd&&k!==WJ.kd&&(!s||md==='all'))return}
    var c=WJ_K[k]||WJ_K['기타'],st=siOf(r),big=s||sel||md==='df',z=sel?8:s?6:fav[r.id]?5:3,cls='wj-mk'+(sel?' ms':s?' mm':'')+(r.gw?' gw':''),
      h='<button type="button" class="wj-sbg'+(s?' mine':'')+(sel?' sel':'')+(fav[r.id]?' fv':'')+'"'+(ss?' style="--st:'+WJ_SS[ss.k][1]+'"':'')+' aria-label="'+esc(r.name)+'"><b>'+wjKindL(r)+'</b></button><span class="wj-lb'+(big?'':' o')+'">'+esc(wjShort(r.name))+(s&&ss&&ss.lab?' <em class="st" style="color:'+WJ_SS[ss.k][1]+'">'+esc(ss.lab)+'</em>':st&&o.stu?' <em>'+st.stu.toLocaleString()+'명</em>':'')+(ss&&ss.io?' <em class="is">지적 '+ss.io+'</em>':'')+(md==='df'?' <em class="is">하자검사 '+WJ.dfN[r.id]+'</em>':'')+'</span>',
      sig=[z,cls,r.lat,r.lng,h].join('|'),m=old[r.id];
    if(!m||m.sig!==sig){var n=document.createElement('div');n.className=cls;n.style.setProperty('--k',c);n.innerHTML=h;n.addEventListener('click',function(e){e.stopPropagation();if(!MP.ms)wjPanel(r.id)});m={sig:sig,r:r,n:n,lb:n.lastChild,h:A.dot(r.lat,r.lng,n,z),ox:0,oy:0}}
    m.mine=!!s;m.sel=sel;m.big=!!big;m.c=ss?WJ_SS[ss.k][1]:'';m.p=sel?-9:ss?WJ_ORD.indexOf(ss.k):fav[r.id]?20:(r.gw?60:50)+['고','중','초','기타'].indexOf(k)-Math.min(1,(st?st.stu:0)/1500);nw[r.id]=m;MP.mk.push(m)});
  Object.keys(old).forEach(function(i){if(nw[i]!==old[i])old[i].h.rm()});MP.mm=nw;
  var me=WJ.me?WJ.me.lat+'|'+WJ.me.lng:'';if(MP.me&&MP.me.k!==me){MP.me.h.rm();MP.me=null}if(me&&!MP.me){var q=document.createElement('div');q.className='wj-mk me';q.innerHTML='<span class="wj-me"></span>';MP.me={k:me,h:A.dot(WJ.me.lat,WJ.me.lng,q,7)}}
  gwBub();try{wjCons();wjPhMarks()}catch(e){console.warn('MP',e)}mpTidy();requestAnimationFrame(mpTidy)};
/* 확대 정도에 따른 모양: 점 → 배지 → 이름에 흰 바탕(카카오가 그린 학교 이름을 덮게) → 학생 수·공사 동 이름까지 */
function mpZc(z){var e=$('wjMap');if(!e)return;e.classList.toggle('zmid',z>=12.6);e.classList.toggle('zin',z>=14.6);e.classList.toggle('znear',z>=16.6)}
/* 멀리서 볼 때 서로 겹치는 내 현장은 하나로(현장 수 + 이름). 누르면 그 학교들이 보이게 다가간다 */
function mpClu(M,z){var A=WJ.A,G=[];if(!WJ.sel&&!MP.ms&&z<14.6)M.forEach(function(m){if(!m.mine||!m.on)return;var g=G.filter(function(g){return g.some(function(o){return Math.hypot(o.x-m.x,o.y-m.y)<34})})[0];if(g)g.push(m);else G.push([m])});
  G=G.filter(function(g){return g.length>1});var K=G.map(function(g){return g.map(function(m){return m.r.id+m.c}).join()}).join('|'),inG=[];G.forEach(function(g){inG=inG.concat(g)});M.forEach(function(m){m.n.classList.toggle('gone',inG.indexOf(m)>=0)});
  if(K!==MP.clK){(MP.cl||[]).forEach(function(h){h.rm()});MP.clK=K;MP.cl=[];MP.clO=G.map(function(g){var a=0,b=0,k=g.length,n=document.createElement('div'),nm=g.map(function(m){return wjShort(m.r.name)});g.forEach(function(m){a+=m.r.lat/k;b+=m.r.lng/k});n.className='wj-mk mm cl';n.innerHTML='<button type="button" class="wj-cl" style="--st:'+g[0].c+'" aria-label="내 현장 '+k+'곳: '+esc(nm.join(', '))+'"><b>'+k+'</b></button><span class="wj-lb">'+esc(nm.slice(0,2).join('·'))+(k>2?' 외 '+(k-2):'')+'</span>';
    n.addEventListener('click',function(e){e.stopPropagation();if(!MP.ms)A.fit(g.map(function(m){return [m.r.lat,m.r.lng]}),70)});MP.cl.push(A.dot(a,b,n,6));return {n:n,lb:n.lastChild,p:0,mine:true,big:true,ox:0,oy:0}})}
  G.forEach(function(g,i){var x=0,y=0,k=g.length;g.forEach(function(m){m.on=0;x+=m.x/k;y+=m.y/k});var o=MP.clO[i];o.x=x;o.y=y;o.on=1});return MP.clO.slice()}
/* 서로 겹친 표시를 벌림(내 현장·고른 학교는 그 자리) */
function mpSpread(M){M.forEach(function(m){m.dx=m.dy=0});for(var t=0;t<5;t++){var mv=0;for(var i=0;i<M.length;i++)for(var j=i+1;j<M.length;j++){var a=M[i],b=M[j],fa=a.big,fb=b.big;if(fa&&fb)continue;var x=b.x+b.dx-a.x-a.dx,y=b.y+b.dy-a.y-a.dy,d=Math.hypot(x,y),q=(a.s+b.s)*.94;if(d>=q)continue;if(d<.6){x=1;y=.35;d=1.06}var u=(q-d)/d,wa=fa?0:fb?1:.5;a.dx-=x*u*wa;a.dy-=y*u*wa;b.dx+=x*u*(1-wa);b.dy+=y*u*(1-wa);mv=1}if(!mv)break}
  M.forEach(function(m){var l=Math.hypot(m.dx,m.dy);if(l>20){m.dx*=20/l;m.dy*=20/l}})}
/* mv: 확대하는 중(아직 카카오맵은 옛 단계) — 판에 적힌 자리에 배율을 곱해 쓴다 */
function mpTidy(mv){mv=mv===1;var A=WJ.A,el=$('wjMap');if(!A||!A.pt||!el||!el.offsetWidth||MH.on&&!mv)return;if(!mv)mhPane();var W=el.clientWidth,H=el.clientHeight,z=A.zoom()+(mv?Math.log2(MH.k):0),far=z<12.6,B=[],M=MP.mk||[],same=mv||MP.tz===z;/* 움직이는 동안은 이름이 붙은 쪽을 그대로 */if(!mv)MP.tz=z;mpZc(z);
  try{var of=!mv&&MH.ov?mhOff():null;M.forEach(function(m){var p;if(mv){if(!m.q){m.on=0;return}p={x:MH.X+MH.dx+m.q[0]*MH.k,y:MH.Y+MH.dy+m.q[1]*MH.k}}else{p=A.pt(m.r.lat,m.r.lng);m.q=of?[p.x-of[0],p.y-of[1]]:null}m.x=p.x;m.y=p.y;m.s=m.sel?21:m.mine?18:far?6.5:12.5;m.on=p.x>-40&&p.y>-40&&p.x<W+40&&p.y<H+40})}catch(e){return}
  if(mv)M=M.filter(function(m){return !m.n.classList.contains('gone')});else M=mpClu(M,z).concat(M);M=M.filter(function(m){if(m.on&&!m.s)m.s=19;return m.on}).sort(function(a,b){return a.p-b.p});
  if(far)M.forEach(function(m){m.dx=m.dy=0});else mpSpread(M);
  M.forEach(function(m){var a=Math.round(m.dx||0),b=Math.round(m.dy||0),t=m.g||m;if(a!==t.ox||b!==t.oy){t.ox=a;t.oy=b;t.n.style.left=a+'px';t.n.style.top=b+'px'}m.X=m.x+a;m.Y=m.y+b;B.push([m.X-m.s,m.Y-m.s,m.s*2,m.s*2])});
  /* 이름 크기는 한꺼번에 한 번만 잰다(하나 재고 하나 고치면 학교 수만큼 화면 배치를 다시 해 끊긴다) */var wk=z>=16.6?'w2':z>=14.6?'w1':'w0';M.forEach(function(m){if(!m[wk]){var l=(m.g||m).lb,a=l.offsetWidth;if(a)m[wk]=[a,l.offsetHeight]}});
  var hit=function(x,y,w,h){for(var i=0;i<B.length;i++){var q=B[i];if(x<q[0]+q[2]&&q[0]<x+w&&y<q[1]+q[3]&&q[1]<y+h)return true}return false};
  M.forEach(function(m){if(!m[wk])return;var w=m[wk][0],h=m[wk][1],f=m.s+(m.big?3:1),C={dn:[m.X-w/2,m.Y+f],rt:[m.X+f,m.Y-h/2],lf:[m.X-f-w,m.Y-h/2],up:[m.X-w/2,m.Y-f-h]},L=m.big?['rt','lf','dn','up']:['dn','rt','lf','up'],c='',ed=function(q){return q[0]<3||q[0]+w>W-3};if(same&&m.lc)L=[m.lc].concat(L);
    for(var i=0;i<L.length&&!c;i++){var q=C[L[i]];if(!ed(q)&&!hit(q[0],q[1],w,h))c=L[i]}/* 화면 가장자리에 걸린 학교는 이름이 조금 잘려도 */if(!c&&(m.X<w||m.X>W-w))for(i=0;i<L.length&&!c;i++){q=C[L[i]];if(!hit(q[0],q[1],w,h))c=L[i]}
    if(!c&&m.p<0)c='dn';m.lc=c;if(c)B.push([C[c][0],C[c][1],w,h]);var t='wj-lb'+(m.big?'':' o')+(c?' '+c:' nl'),l=(m.g||m).lb;if(l.className!==t)l.className=t})}

/* ---------- 카카오맵: 확대하는 동안 표시판을 켜 둔다 ---------- */
function mhPane(){var a=(MP.mk||[]).filter(function(m){return m.n.isConnected})[0],v=a&&a.n.parentNode.parentNode;if(!WJ.A||WJ.A.kind!=='kakao'||!v||v===MH.ov||!window.MutationObserver)return;if(MH.ob)MH.ob.disconnect();MH.ov=v;v.classList.add('mp-ov');MH.gb=document.createElement('div');MH.gb.className='mp-gb';v.parentNode.insertBefore(MH.gb,v);MH.ob=new MutationObserver(function(){var off=v.style.display==='none';if(off&&!MH.on)mhBeg();else if(!off&&MH.on)mhEnd()});MH.ob.observe(v,{attributes:true,attributeFilter:['style']})}
/* 판의 자리와 지도 크기 [x,y,폭,높이] */
function mhOff(){var E=$('wjMap').getBoundingClientRect(),P=MH.ov.parentNode.getBoundingClientRect();return [P.left-E.left,P.top-E.top,E.width,E.height,P]}
/* 판에 없는 학교가 화면에 들어오면 복사본(판에 적힌 자리 m.q × 배율 k + dx,dy) */
function mhGho(k,dx,dy,o){(MP.mk||[]).forEach(function(m){if(!m.q||m.n.isConnected)return;var x=dx+m.q[0]*k,y=dy+m.q[1]*k,g=m.g,on=o[0]+x>-20&&o[0]+x<o[2]+20&&o[1]+y>-20&&o[1]+y<o[3]+20;if(!g){if(!on||m.n.classList.contains('gone'))return;var e=document.createElement('div'),n=m.n.cloneNode(true);e.appendChild(n);MH.gb.appendChild(e);g=m.g={e:e,n:n,lb:n.lastChild,ox:m.ox,oy:m.oy}}g.e.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)'})}
function mhClr(){(MP.mk||[]).forEach(function(m){m.g=null});if(MH.gb&&MH.gb.firstChild)MH.gb.textContent=''}
/* 밀 때(손가락·저절로 옮길 때) */
function mhPan(){if(MH.on||MH.pr||!MH.ov)return;MH.pr=requestAnimationFrame(function(){MH.pr=0;if(MH.on||!MH.ov||!MH.ov.isConnected)return;var o=mhOff(),n=MH.gb.childElementCount;mhGho(1,0,0,o);if(MH.gb.childElementCount>n){MH.k=1;MH.dx=MH.dy=0;MH.X=o[0];MH.Y=o[1];mpTidy(1)}})}
/* 멈추면: 진짜 표시가 붙었으니 복사본을 걷고 이름을 다시 놓는다 */
function mhIdle(){requestAnimationFrame(function(){if(MH.on)return;mhClr();mpTidy()})}
function mhBeg(){var o=mhOff(),P=o[4],x=P.left-o[0]+o[2]/2,y=P.top-o[1]+o[3]/2,b=null,bd=1e9;MH.on=1;MH.k=MH.k0=1;MH.dx=MH.dy=0;MH.M=null;MH.t=0;MH.s='';MH.ov.parentNode.querySelectorAll('img').forEach(function(i){var r=i.getBoundingClientRect();if(r.width<40||i.closest('.mp-ov,.mp-gb'))return;var d=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y);if(d<bd){bd=d;b=[i,r]}});
  if(!b){/* 지도 그림을 못 찾으면 카카오맵 하던 대로 */MH.im=null;MH.ov.classList.add('off');return}MH.im=b[0];MH.r=[b[1].left-P.left,b[1].top-P.top,b[1].width];$('wjMap').classList.add('mp-z');mhStep()}
function mhStep(){MH.raf=0;if(!MH.on)return;var o=mhOff(),P=o[4],r=MH.im.getBoundingClientRect(),nw=!MH.M||MH.M.length!==MH.ov.childElementCount;if(r.width>1){MH.k=r.width/MH.r[2];MH.dx=r.left-P.left-MH.r[0]*MH.k;MH.dy=r.top-P.top-MH.r[1]*MH.k}MH.X=o[0];MH.Y=o[1];
  if(nw)MH.M=[].map.call(MH.ov.children,function(e){e._mh=[parseFloat(e.style.left)||0,parseFloat(e.style.top)||0,0];return e});var s=[MH.k,MH.dx,MH.dy,MH.X,MH.Y].join();
  if(nw||s!==MH.s){MH.s=s;MH.M.forEach(function(e){var q=e._mh,x=MH.dx+q[0]*MH.k,y=MH.dy+q[1]*MH.k,on=MH.X+x>-90&&MH.X+x<o[2]+90&&MH.Y+y>-90&&MH.Y+y<o[3]+90;if(on||q[2])e.style.transform='translate3d('+(x-q[0]).toFixed(1)+'px,'+(y-q[1]).toFixed(1)+'px,0)';q[2]=on});mhGho(MH.k,MH.dx,MH.dy,o);
    var n=performance.now();if(n-MH.t>90&&Math.abs(MH.k/MH.k0-1)>.05){MH.t=n;MH.k0=MH.k;mpTidy(1)}}
  MH.raf=requestAnimationFrame(mhStep)}
function mhEnd(){MH.on=0;if(MH.raf)cancelAnimationFrame(MH.raf);MH.raf=0;(MH.M||[]).forEach(function(e){e.style.transform=''});MH.M=null;MH.ov.classList.remove('off');$('wjMap').classList.remove('mp-z');mhClr();if(MH.re){MH.re=0;wjMarks()}else mpTidy()}
