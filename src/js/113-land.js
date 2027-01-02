/* ===================== v12.89 크게 = 가로로(ld*) =====================
   폰을 세로로 든 채 도면을 크게 보면 화면을 가로로 눕힌다. 브라우저의 전체 화면(requestFullscreen)은 쓰지 않는다 — 크롬이 ‘전체 화면을 종료하려면…’ 하는 하얀 글을 띄우는데 앱이 없앨 수 없고, 방향 잠금은 전체 화면에서만 된다.
   body를 90도 돌리고, 창 크기 · 손가락 자리 · 요소 자리 · 화면 폭에 따른 모양(@media)을 ‘가로로 든 폰’의 것으로 돌려준다 → 다른 코드는 눕힌 줄 모른다.
   폰을 정말로 눕히면(창이 가로가 되면) 저절로 풀고, 다시 세우면 다시 눕힌다. 검토(530 stBig)·감독(619 suFull)·한번에 보기(556 cgBig)가 ldOn·ldOff만 부른다 */
var LD={on:0,want:0,mq:null,sy:0};
(function(){var de=function(o,k){while(o){var d=Object.getOwnPropertyDescriptor(o,k);if(d)return d;o=Object.getPrototypeOf(o)}return null},
  size=function(k){var d=de(window,k);return function(){return d.get?d.get.call(window):d.value}},gw=size('innerWidth'),gh=size('innerHeight');LD.w=gw;LD.h=gh;
  var def=function(o,k,f){try{Object.defineProperty(o,k,{configurable:true,enumerable:true,get:f})}catch(e){}};
  def(window,'innerWidth',function(){return LD.on?gh():gw()});def(window,'innerHeight',function(){return LD.on?gw():gh()});
  /* 손가락·마우스 자리: 눕힌 화면의 왼쪽 위가 폰의 오른쪽 위다 */
  [window.MouseEvent,window.Touch].forEach(function(C){if(!C)return;var P=C.prototype,X=de(P,'clientX'),Y=de(P,'clientY');if(!X||!X.get||!Y)return;var x=function(){return LD.on?Y.get.call(this):X.get.call(this)},y=function(){return LD.on?gw()-X.get.call(this):Y.get.call(this)};def(P,'clientX',x);def(P,'clientY',y);if(C===window.MouseEvent){def(P,'x',x);def(P,'y',y)}});
  var E=Element.prototype,r0=E.getBoundingClientRect;E.getBoundingClientRect=function(){var r=r0.call(this);return LD.on?new window.DOMRect(r.top,gw()-r.right,r.height,r.width):r};
  var D=window.Document.prototype,p0=D.elementFromPoint;D.elementFromPoint=function(x,y){return LD.on?p0.call(this,gw()-y,x):p0.call(this,x,y)};
  var m0=window.matchMedia;window.matchMedia=function(q){return m0.call(window,LD.on?ldQ(q):q)};
  /* 진짜로 눕히거나 다시 세움 */window.addEventListener('resize',function(){if(!LD.want)return;var wide=gw()>gh();if(LD.on===(wide?0:1)){if(LD.on)ldVar()}else ldSet(wide?0:1)})})();
/* @media 조건에서 폭·높이·방향만 눕힌 크기로 따져 남은 조건을 돌려준다 */
function ldQ(q){var w=LD.h(),h=LD.w();return String(q).split(',').map(function(p){var ok=true,L=p.trim().split(/\s+and\s+/i).filter(function(c){var m=c.match(/^\(\s*(min|max)-(width|height)\s*:\s*([\d.]+)px\s*\)$/i);if(m){var v=m[2].toLowerCase()==='width'?w:h;if(m[1].toLowerCase()==='min'?v<+m[3]:v>+m[3])ok=false;return false}m=c.match(/^\(\s*orientation\s*:\s*(\w+)\s*\)$/i);if(m){if((m[1].toLowerCase()==='landscape')!==w>=h)ok=false;return false}return true});return ok?L.join(' and ')||'all':'not all'}).join(',')}
function ldMq(on){if(!LD.mq){LD.mq=[];var go=function(R){[].forEach.call(R,function(r){if(r.media&&/width|height|orientation/.test(r.media.mediaText))LD.mq.push([r,r.media.mediaText]);if(r.cssRules)go(r.cssRules)})};[].forEach.call(document.styleSheets,function(s){try{go(s.cssRules)}catch(e){}})}LD.mq.forEach(function(q){q[0].media.mediaText=on?ldQ(q[1]):q[1]})}
function ldVar(){var s=document.documentElement.style;s.setProperty('--ldw',LD.h()+'px');s.setProperty('--ldh',LD.w()+'px')}
function ldSet(v){if(LD.on===v)return;var c=document.documentElement.classList;if(v)LD.sy=window.scrollY;LD.on=v;if(v)ldVar();ldMq(v);c.toggle('ld',!!v);if(!v)window.scrollTo(0,LD.sy);window.dispatchEvent(new Event('resize'))}
/* wide: 볼 것이 가로로 긴가. 폰(짧은 쪽 700 아래)을 세로로 들었을 때만 눕힌다 */
function ldOn(wide){if(!wide||!matchMedia('(pointer:coarse)').matches||Math.min(LD.w(),LD.h())>=700)return false;LD.want=1;if(LD.w()<LD.h())ldSet(1);return true}
function ldOff(){LD.want=0;ldSet(0)}
/* 크게 볼 때 오른쪽 기능 띠 접기: 띠 왼쪽 가장자리의 손잡이 하나(감독 #suBar · 한번에 보기 #cgBr · 검토 #tb2가 같이 씀). 접어도 도면 이름은 작게 남는다 */
function rlB(){var h=document.body.classList.contains('rl-h');return '<button type="button" class="rl-b" aria-expanded="'+!h+'" aria-label="'+(h?'기능 보이기':'기능 숨기기')+'"><i></i></button>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.rl-b');if(!b)return;e.stopPropagation();var h=document.body.classList.toggle('rl-h');[].forEach.call(document.querySelectorAll('.rl-b'),function(x){x.setAttribute('aria-expanded',!h);x.setAttribute('aria-label',h?'기능 보이기':'기능 숨기기')});if(CG.on)cgSize();else if(SU.on===1)suFit();else if(vBig()){var z=S.view.z/(S.fitZ||1);if(z<1.02){fitView();draw()}}},true);
