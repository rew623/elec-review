/* ===================== 뷰어 도구 — 재기·표시·글자 찾기·그림으로 저장·크게 보기 =====================
   덧그린 것은 도면 위의 따로 있는 그림판(#drCv)에 그린다(옮기는 동안은 111 vTrans가 도면과 같이 옮긴다). 저장: gv-mk-<도면> = {쪽:[{k,p:[x,y…],s 글,c 색}]}, 쪽 좌표
   k: d 거리 · n 이어 재기 · a 넓이 · pen 펜 · box 네모 · arr 화살표 · t 글 */
var TL={m:'',p:[],c:'#ff3b30',cur:null,U:[]},ov=$('drCv'),MK={k:null,o:{}},COLS=['#ff3b30','#ff9500','#1e90ff','#12b04a'];
function mkAll(){if(MK.k!==CUR.id){MK.k=CUR.id;try{MK.o=CUR.mk||JSON.parse(ls('mk-'+CUR.id)||'{}')||{}}catch(e){MK.o={}}TL.U=[]}return MK.o}
function mkPg(n){return mkAll()[n]||[]}
function mkSet(n,L){var o=mkAll();TL.U.push([n,(o[n]||[]).slice()]);if(TL.U.length>60)TL.U.shift();if(L.length)o[n]=L;else delete o[n];mkSave();ovUp()}
function mkSave(){var o=mkAll();if(CUR.mk)CUR.mk=o;ls('mk-'+CUR.id,Object.keys(o).length?JSON.stringify(o):null)}
function mkUndo(){if(TL.p.length){TL.p.length=Math.max(0,TL.p.length-2);ovUp();tbUp();return}var u=TL.U.pop();if(!u)return;if(u[1].length)mkAll()[u[0]]=u[1];else delete mkAll()[u[0]];mkSave();if(u[0]!==S.pageNum)loadPage(u[0]);else ovUp()}

/* ---------- 길이 ---------- 쪽 한 칸이 실제 몇 mm인가. CAD는 도면 치수 그대로, 용지에 줄여 그린 것·PDF는 적힌 축척, 안 맞으면 아는 길이로 맞춘다 */
function scGet(n){var h=ls('sc-'+CUR.id+'-'+n);if(h)return {k:+h,t:'맞춘 축척'};var q=S.cadS;
  if(q){var u={inch:25.4,feet:304.8,cm:10,m:1000}[S.cad.units]||1,k=u/q.f,W=q.pw*k,m=null;if(W<1300){q.texts.some(function(t){m=t.s.replace(/\s/g,'').match(/1[\/:](\d{2,4})(?!\d)/);return m});if(m)return {k:k*+m[1],t:'축척 1/'+m[1]}}return {k:k,t:'도면 치수'}}
  var f=(S.pfr[n-1]||{}).T,v=f&&fdSc(f,S.pw,S.ph);return v?{k:v,t:'축척 1/'+Math.round(v/.3528)}:null}
function mmT(mm){return mm>=1000?(mm/1000).toFixed(2)+' m':Math.round(mm)+' mm'}
function plen(P){for(var L=0,i=2;i<P.length;i+=2)L+=Math.hypot(P[i]-P[i-2],P[i+1]-P[i-1]);return L}
function area(P){for(var A=0,i=0,n=P.length;i<n;i+=2)A+=P[i]*P[(i+3)%n]-P[(i+2)%n]*P[i+1];return Math.abs(A/2)}
function mLab(o,n){var s=scGet(n);if(!s)return '축척?';return o.k==='a'?(area(o.p)*s.k*s.k/1e6).toFixed(2)+' ㎡':mmT(plen(o.p)*s.k)}
/* 가까운 끝점에 붙기, 없으면 가까운 선 위 */
function snap(p,co,want){var q=S.cadS;if(!q)return want?null:p;var P=q.pts,L=q.lens,r=(co?20:11)/S.view.z,B=null,C=null,bd=r,cd=r*.6,k=0,hid=S.cadHid;for(var i=0;i<q.nseg;i++){var m=L[i],o=k;k+=m;if(hid[q.lay[i]])continue;var a=P[o],b=P[o+1],c=P[o+m-2],d=P[o+m-1];if(Math.min(a,c)>p.x+r||Math.max(a,c)<p.x-r||Math.min(b,d)>p.y+r||Math.max(b,d)<p.y-r)continue;var e=Math.hypot(a-p.x,b-p.y),f=Math.hypot(c-p.x,d-p.y);if(e<bd){bd=e;B={x:a,y:b,e:1,i:i}}if(f<bd){bd=f;B={x:c,y:d,e:1,i:i}}
    if(m===4){var X=c-a,Y=d-b,l=X*X+Y*Y,u=l?Math.max(0,Math.min(1,((p.x-a)*X+(p.y-b)*Y)/l)):0,z=Math.hypot(a+X*u-p.x,b+Y*u-p.y);if(z<cd){cd=z;C={x:a+X*u,y:b+Y*u,i:i}}}}return want?(C||B):B||C||p}

/* ---------- 그리기 ---------- v 보는 자리, k 확대(점), D 점 배율 */
function mkDraw(g,L,n,v,k,D,live){var X=function(x){return (x-v.x)*k},Y=function(y){return (y-v.y)*k},lw=Math.max(2*D,S.pw*.0014*k);g.lineJoin=g.lineCap='round';
  L.forEach(function(o){var P=o.p,c=o.c||'#ff2d95',i;g.strokeStyle=g.fillStyle=c;g.lineWidth=lw;var M=o.k==='d'||o.k==='n'||o.k==='a',lab=function(s,x,y){var z=Math.max(13*D,Math.min(34*D,S.pw*.011*k));g.font='600 '+z+'px sans-serif';var w=g.measureText(s).width;g.fillStyle='rgba(255,255,255,.94)';g.fillRect(x-w/2-4*D,y-z*.72,w+8*D,z*1.35);g.fillStyle='#b8005f';g.textBaseline='middle';g.fillText(s,x-w/2,y);g.textBaseline='alphabetic'};
    g.beginPath();if(o.k==='box'){g.strokeRect(Math.min(X(P[0]),X(P[2])),Math.min(Y(P[1]),Y(P[3])),Math.abs(P[2]-P[0])*k,Math.abs(P[3]-P[1])*k);return}
    if(o.k==='t'){var z=Math.max(14*D,S.pw*.013*k);g.font='600 '+z+'px sans-serif';g.lineWidth=z*.22;g.strokeStyle='rgba(255,255,255,.92)';String(o.s).split('\n').forEach(function(s,j){g.strokeText(s,X(P[0]),Y(P[1])+j*z*1.25);g.fillText(s,X(P[0]),Y(P[1])+j*z*1.25)});return}
    g.moveTo(X(P[0]),Y(P[1]));for(i=2;i<P.length;i+=2)g.lineTo(X(P[i]),Y(P[i+1]));if(o.k==='a'&&P.length>4){g.closePath();g.globalAlpha=.16;g.fill();g.globalAlpha=1}g.stroke();
    if(o.k==='arr'){var a=Math.atan2(P[3]-P[1],P[2]-P[0]),h=lw*5;g.beginPath();g.moveTo(X(P[2]),Y(P[3]));[-.42,.42].forEach(function(q){g.lineTo(X(P[2])-h*Math.cos(a+q),Y(P[3])-h*Math.sin(a+q))});g.closePath();g.fill()}
    if(M){for(i=0;i<P.length;i+=2){g.beginPath();g.arc(X(P[i]),Y(P[i+1]),lw*1.5,0,7);g.fill()}if(P.length>3&&(o.k!=='a'||P.length>5)){var cx=0,cy=0;if(o.k==='a'){for(i=0;i<P.length;i+=2){cx+=P[i];cy+=P[i+1]}cx/=P.length/2;cy/=P.length/2}else{var t=P.length-4;cx=(P[t]+P[t+2])/2;cy=(P[t+1]+P[t+3])/2}lab(mLab(o,n),X(cx),Y(cy)-(o.k==='a'?0:16*D))}}})}
function ovUp(){if(ov.width!==cv.width||ov.height!==cv.height){ov.width=cv.width;ov.height=cv.height}var g=ov.getContext('2d'),v=S.view,k=v.z*dpr;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,ov.width,ov.height);if(!S.pdf||!S.pageNum)return;
  /* 찾은 글자 */if(FD.L.length)FD.L.forEach(function(h,i){if(h.n!==S.pageNum)return;g.save();g.translate((h.x-v.x)*k,(h.y-v.y)*k);g.rotate(h.r||0);var p=h.z*.25*k,on=i===FD.i;g.fillStyle=on?'rgba(255,150,0,.45)':'rgba(255,220,0,.32)';g.fillRect(-p,-h.z*k-p,h.w*k+p*2,h.z*k+p*2.4);if(on){g.strokeStyle='#ff8a00';g.lineWidth=2.5*dpr;g.strokeRect(-p,-h.z*k-p,h.w*k+p*2,h.z*k+p*2.4)}g.restore()});
  mkDraw(g,mkPg(S.pageNum),S.pageNum,v,k,dpr);var l=TL.cur||(TL.p.length?{k:TL.m,p:TL.p}:null);if(l)mkDraw(g,[l],S.pageNum,v,k,dpr)}

/* ---------- 도구 막대 ---------- */
var TG={ms:[['d','거리'],['n','이어 재기'],['a','넓이'],['sc','축척']],mk:[['pen','펜'],['box','네모'],['arr','화살표'],['t','글']]},
  TH={d:'잴 두 점을 누르세요. 선 끝에 저절로 붙어요.',n:'꺾이는 곳을 차례로 누르고 ‘끝’을 누르세요.',a:'모서리를 차례로 누르고 ‘끝’을 누르세요.',sc:'길이를 아는 두 점을 누르세요.',pen:'손가락으로 그리세요. 두 손가락은 확대·이동이에요.',box:'한쪽 모서리에서 끌어서 그리세요.',arr:'시작점에서 가리킬 곳까지 끄세요.',t:'글을 넣을 곳을 누르세요.',x:'지울 것을 누르세요.',off:'끌 레이어의 선을 누르세요.',iso:'남길 레이어의 선을 누르세요.'};
function tbUp(){var g=TL.g,m=TL.m,o=$('tb');o.hidden=!m;['ms','mk'].forEach(function(k){$(k).setAttribute('aria-pressed',!!m&&g===k)});if(!m){cv.style.cursor='';return}cv.style.cursor=m==='t'?'text':'crosshair';var h='<div class="hn"><span>'+TH[m]+(g==='ms'&&S.pageNum?' <b>'+((scGet(S.pageNum)||{}).t||'축척을 몰라요 — 축척을 눌러 맞추세요')+'</b>':'')+'</span><button type="button" data-t="q" aria-label="도구 닫기">✕</button></div><div class="bt">';
  (TG[g]||[]).forEach(function(t){h+='<button type="button" data-t="'+t[0]+'" aria-pressed="'+(t[0]===m)+'">'+t[1]+'</button>'});if(g==='mk')h+=COLS.map(function(c){return '<button type="button" class="cl" data-c="'+c+'" aria-label="색" aria-pressed="'+(c===TL.c)+'"><i style="background:'+c+'"></i></button>'}).join('');
  if((m==='n'||m==='a')&&TL.p.length>(m==='a'?5:3))h+='<button type="button" class="pri" data-t="ok">끝</button>';if(g!=='ly')h+='<button type="button" data-t="u">되돌리기</button><button type="button" data-t="x" aria-pressed="'+(m==='x')+'">지우기</button>';else h+='<button type="button" data-t="on">모두 켜기</button>';o.innerHTML=h+'</div>'}
function tool(m,g){if(m&&S.cad&&!S.pageNum){loadPage(pgAt()||S.back||1)}if(g)TL.g=g;TL.m=m;TL.p=[];TL.cur=null;$('tx').hidden=true;popX();tbUp();ovUp()}
$('ms').onclick=function(){TL.m&&TL.g==='ms'?tool(''):tool('d','ms')};$('mk').onclick=function(){TL.m&&TL.g==='mk'?tool(''):tool('pen','mk')};
$('tb').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var t=b.dataset.t;if(b.dataset.c){TL.c=b.dataset.c;if(TL.m==='x')TL.m='pen';tbUp()}else if(t==='q')tool('');else if(t==='u')mkUndo();else if(t==='ok')tlEnd();else if(t==='on'){S.cadHid={};layDone();tool('')}else tool(t)});
function tlEnd(){var P=TL.p,m=TL.m;TL.p=[];if(P.length>=(m==='a'?6:4))mkSet(S.pageNum,mkPg(S.pageNum).concat([{k:m,p:P}]));tbUp();ovUp()}
/* 끌어서 그리는 도구인가(한 손가락이 도면 이동 대신 그리기) */
function tlDrag(e){return S.pageNum&&(TL.m==='pen'||TL.m==='box'||TL.m==='arr')&&e.button!==1}
function tlMove(p){var o=TL.cur,P=o.p;if(o.k==='pen'){var n=P.length;if(Math.hypot(p.x-P[n-2],p.y-P[n-1])*S.view.z>1.5)P.push(+p.x.toFixed(2),+p.y.toFixed(2))}else{P[2]=p.x;P[3]=p.y}ovUp()}
function tlDrop(){var o=TL.cur;TL.cur=null;if(o&&o.p.length>3&&plen(o.p)*S.view.z>5)mkSet(S.pageNum,mkPg(S.pageNum).concat([o]));else ovUp()}
/* 누른 자리. 여기서 처리했으면 true */
function tlTap(p,co){var m=TL.m,n=S.pageNum;if(!m||!n)return false;if(m==='pen'||m==='box'||m==='arr')return true;
  if(m==='x'){var L=mkPg(n),r=(co?20:10)/S.view.z,b=-1;L.forEach(function(o,i){var P=o.p,z=1e9,j;if(o.k==='t'){var h=Math.max(14/S.view.z,S.pw*.013);z=p.x>P[0]-r&&p.x<P[0]+h*o.s.length&&p.y>P[1]-h&&p.y<P[1]+r?0:1e9}else{var Q=o.k==='box'?[P[0],P[1],P[2],P[1],P[2],P[3],P[0],P[3],P[0],P[1]]:o.k==='a'?P.concat(P.slice(0,2)):P;for(j=2;j<Q.length;j+=2){var X=Q[j]-Q[j-2],Y=Q[j+1]-Q[j-1],l=X*X+Y*Y,u=l?Math.max(0,Math.min(1,((p.x-Q[j-2])*X+(p.y-Q[j-1])*Y)/l)):0;z=Math.min(z,Math.hypot(Q[j-2]+X*u-p.x,Q[j-1]+Y*u-p.y))}}if(z<=r)b=i});if(b>=0)mkSet(n,L.filter(function(_,i){return i!==b}));return true}
  if(m==='off'||m==='iso'){var h=snap(p,co,1);if(!h){toast('선을 눌러 주세요.',1500);return true}var ly=S.cadS.lay[h.i],nm=S.cad.L[ly].n;if(m==='off')S.cadHid[ly]=1;else S.cad.L.forEach(function(_,i){if(i!==ly)S.cadHid[i]=1});layDone();toast('레이어 ‘'+nm+'’'+(m==='off'?'을(를) 껐어요.':'만 남겼어요.'),2500);if(m==='iso')tool('off');return true}
  if(m==='t'){txAsk('글',function(s){mkSet(n,mkPg(n).concat([{k:'t',p:[p.x,p.y],s:s,c:TL.c}]))});return true}
  var q=snap(p,co);TL.p.push(q.x,q.y);if(m==='d'&&TL.p.length>3)tlEnd();else if(m==='sc'&&TL.p.length>3){var d=plen(TL.p);ovUp();txAsk('이 길이는 실제 몇 mm인가요?',function(s){var v=parseFloat(s.replace(/,/g,''));TL.p=[];if(v>0&&d>0){ls('sc-'+CUR.id+'-'+n,v/d);TL.m='d';toast('축척을 맞췄어요. 이 도면은 이제 이 축척으로 재요.')}else toast('숫자로 적어 주세요.');tbUp();ovUp()},1)}else{ovUp();tbUp()}return true}
var TX=null;function txAsk(t,cb,num){TX=cb;$('tx').hidden=false;$('txL').textContent=t;var i=$('txI');i.value='';i.inputMode=num?'decimal':'text';i.focus()}
$('tx').addEventListener('submit',function(e){e.preventDefault();var v=$('txI').value.trim(),f=TX;TX=null;$('tx').hidden=true;$('txI').blur();if(v&&f)f(v);else{TL.p=[];ovUp()}});$('txX').onclick=function(){TX=null;TL.p=[];$('tx').hidden=true;ovUp()};

/* ---------- 도면 속 글자 찾기 ---------- */
var FD={q:'',L:[],i:-1};
function fdNz(s){return String(s||'').replace(/\s+/g,'').toUpperCase()}
function fdRun(q){q=fdNz(q);FD.q=q;FD.L=[];FD.i=-1;if(q.length<2){fdBar();return}var C=S.cad,N=FR();N.some(function(f,j){var A=C?f.tx.map(function(i){return C.texts[i]}):f.T||[],k=C?1190.55/(f.x1-f.x0):1,H=[];A.forEach(function(t){if(C&&S.cadHid[t.l]||fdNz(t.s).indexOf(q)<0)return;H.push({n:j+1,x:C?(t.x-f.x0)*k:t.x,y:C?(t.y-f.y0)*k:t.y,z:t.z*k,w:t.w*k,r:t.r,s:t.s})});H.sort(function(a,b){return a.y-b.y||a.x-b.x});FD.L=FD.L.concat(H);return FD.L.length>3000});fdBar()}
function fdBar(){var o=$('fd');o.hidden=FD.i<0;if(FD.i>=0)$('fdN').textContent=(FD.i+1)+' / '+FD.L.length;ovUp()}
async function fdGo(i){var n=FD.L.length;if(!n)return;FD.i=i=(i+n)%n;var h=FD.L[i];if(h.n!==S.pageNum)await loadPage(h.n);var z=Math.max(S.fitZ,Math.min(S.fitZ*14,15/h.z)),co=Math.cos(h.r||0),si=Math.sin(h.r||0),x=h.x+co*h.w/2,y=h.y+si*h.w/2;vTo({z:z,x:x-stage.clientWidth/2/z,y:y-stage.clientHeight/2/z},260);fdBar()}
$('fdP').onclick=function(){fdGo(FD.i-1)};$('fdX').onclick=function(){$('q').value='';fdRun('');listUp()};$('fdNx').onclick=function(){fdGo(FD.i+1)};
$('find').onclick=function(){sd(true);if(document.body.classList.contains('ns'))side(1);$('q').focus();$('q').select()};

/* ---------- 그림으로 ---------- 한 장을 흰 종이에 px 폭으로 */
async function pgCan(n,px){var C=S.cad,c=document.createElement('canvas'),q=null;if(C){q=cxSub(C,n);if(C.oi){for(var i=0;i<C.oi.length;i++)oiBmp(C,i);await new Promise(function(r){setTimeout(r,120)})}}else{var g=S.pdf.G[n-1],pg=await g.d.getPage(g.p),v=pdfVp(pg);q={pw:v.width,ph:v.height}}
  var h=Math.round(px*q.ph/q.pw),k=px/q.pw;if(h>px*1.05&&h>4000){px=Math.round(px*4000/h);h=4000;k=px/q.pw}c.width=px;c.height=h;var x=c.getContext('2d');
  if(C){var K=['cadS','segs','texts','pw','ph','view','pageNum','rv'],o={},v0=cv,x0=ctx,d0=dpr;K.forEach(function(a){o[a]=S[a]});try{cv=c;ctx=x;dpr=2;Object.assign(S,{cadS:q,segs:q.segs,texts:q.texts,pw:q.pw,ph:q.ph,view:{x:0,y:0,z:k/2},pageNum:n,rv:false});GLX.setLay();paintCore(true)}finally{cv=v0;ctx=x0;dpr=d0;Object.assign(S,o);GLX.setLay()}}
  else await pg.render({canvasContext:x,viewport:pdfVp(pg,{scale:k})}).promise;
  x.setTransform(1,0,0,1,0,0);var w=S.pw;S.pw=q.pw;try{mkDraw(x,mkPg(n),n,{x:0,y:0},k,px/1600)}finally{S.pw=w}return c}
function canB(c,t){return new Promise(function(ok,no){c.toBlob(function(b){c.width=0;b?ok(b):no(new Error('그림을 만들지 못했어요(메모리 부족일 수 있어요).'))},t,.92)})}
function fNm(n){return (nmOf(n)||n+'쪽').replace(/[\\\/:*?"<>|]/g,' ').trim()}
async function pngSave(){var n=S.pageNum||pgAt()||1;await run(async function(){prog(nmOf(n),'그림 만드는 중…',50);await new Promise(function(r){setTimeout(r,20)});down(await canB(await pgCan(n,MOB?3000:4000),'image/png'),fNm(n)+'.png')})}
async function pdfPrint(all){if(!window.print){toast('이 브라우저는 인쇄를 할 수 없어요. 크롬에서 열어 주세요.');return}var N=[],i;if(all)for(i=1;i<=FR().length;i++)N.push(i);else N=[S.pageNum||pgAt()||1];
  await run(async function(J){var o=$('pr'),U=[];o.textContent='';for(var j=0;j<N.length;j++){prog(all?'모든 도면':nmOf(N[j]),(j+1)+' / '+N.length+' 만드는 중…',100*j/N.length);await new Promise(function(r){setTimeout(r,0)});var c=await pgCan(N[j],all&&N.length>20?2600:3400),up=c.height>c.width,b=await canB(c,'image/jpeg');if(J.off){U.forEach(URL.revokeObjectURL);o.textContent='';return}var im=new Image();im.src=URL.createObjectURL(b);U.push(im.src);if(up)im.className='up';await im.decode().catch(function(){});o.appendChild(im)}$('prog').hidden=true;
    var t=document.title;document.title=CUR.name.replace(/\.[a-z]+$/i,'')+(all?'':' '+fNm(N[0]));addEventListener('afterprint',function(){document.title=t;setTimeout(function(){U.forEach(URL.revokeObjectURL);o.textContent=''},3000)},{once:true});setTimeout(function(){window.print()},60)})}

/* ---------- 크게 보기 ---------- 단추·목록을 치우고 도면만. 폰의 뒤로 가기로도 나온다 */
var WL=null;
function big(on){var b=document.body.classList;if(on===b.contains('full'))return;b.toggle('full',on);sd(false);popX();if(on){history.pushState({big:1},'');var e=document.documentElement;if(e.requestFullscreen)e.requestFullscreen({navigationUI:'hide'}).catch(function(){});if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(w){WL=w}).catch(function(){})}else{if(document.fullscreenElement)document.exitFullscreen().catch(function(){});if(WL){WL.release().catch(function(){});WL=null}if(history.state&&history.state.big)history.back()}}
$('big').onclick=function(){big(true)};$('bX').onclick=function(){big(false)};$('bP').onclick=function(){turn(-1)};$('bN').onclick=function(){turn(1)};$('bM').onclick=function(){$('ms').onclick()};$('bK').onclick=function(){$('mk').onclick()};
addEventListener('popstate',function(){if(document.body.classList.contains('full'))big(false)});document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement)big(false)});
/* PC: 왼쪽 목록 접기 */
function side(on){document.body.classList.toggle('ns',!on);ls('ns',on?null:'1')}
if(ls('ns'))side(0);
