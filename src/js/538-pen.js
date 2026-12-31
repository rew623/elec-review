/* ===================== v12.72 필기(pn*): 펜·형광펜 획 =====================
   {k:'pen'|'hl', p:[시작x,시작y], q:이어지는 점들, u:눈금(쪽 1칸 = u눈금), w:굵기(쪽 단위), r:1 누르는 힘 있음, c:색}
   q는 앞 점과의 차이를 64진 글자로(점 하나에 4~5자) → 필기를 많이 해도 저장이 작다. 옮기면 p만 바뀐다. 눈금은 쓸 때의 확대에 맞춘다(크게 보고 쓴 작은 글씨도 또렷하게)
   그림은 획마다 한 번만 만들어 기억한다(PN.c). 화면·출력·PDF가 같은 pnGeo를 쓴다 */
var PN={c:new Map(),A:'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',D:null};
function pnIs(o){return o.k==='pen'||o.k==='hl'}
/* 점 [x,y,힘0~1] → 획. z는 쓸 때의 확대 */
function pnMk(P,o,z){var t=.4/z,K=pnThin(P,t,o.r),u=+Math.max(1,4*z).toPrecision(2),A=PN.A,s='',V=function(v){v=v<0?-v*2-1:v*2;do{var d=v&31;v>>>=5;s+=A[v?d|32:d]}while(v)},x=Math.round(K[0][0]*u),y=Math.round(K[0][1]*u),R=function(p){if(o.r)s+=A[Math.max(0,Math.min(63,Math.round(p[2]*63)))]};o.p=[+(x/u).toFixed(3),+(y/u).toFixed(3)];o.u=u;R(K[0]);
  for(var i=1;i<K.length;i++){var a=Math.round(K[i][0]*u),b=Math.round(K[i][1]*u);V(a-x);V(b-y);R(K[i]);x=a;y=b}o.q=s;return o}
/* 없어도 모양이 같은 점은 뺀다 */
function pnThin(P,t,pr){var n=P.length;if(n<3)return P;var k=new Uint8Array(n),Q=[[0,n-1]];k[0]=k[n-1]=1;while(Q.length){var s=Q.pop(),a=P[s[0]],b=P[s[1]],dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,m=1,mi=0;for(var i=s[0]+1;i<s[1];i++){var p=P[i],v=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0,d=Math.hypot(a[0]+dx*v-p[0],a[1]+dy*v-p[1])/t;if(pr)d=Math.max(d,Math.abs(p[2]-a[2]-(b[2]-a[2])*v)/.08);if(d>m){m=d;mi=i}}if(mi){k[mi]=1;Q.push([s[0],mi],[mi,s[1]])}}return P.filter(function(_,i){return k[i]})}
function pnPts(o){var D=PN.D,s=o.q||'',i=0,x=0,y=0,u=o.u||1,R=[],V=function(){var v=0,h=0,d;do{d=D[s[i++]]||0;v|=(d&31)<<h;h+=5}while(d&32&&i<s.length);return v&1?-(v+1)/2:v/2};if(!D){D=PN.D={};for(var a=0;a<64;a++)D[PN.A[a]]=a}R.push([0,0,o.r?(D[s[i++]]||0)/63:.5]);while(i<s.length){x+=V();y+=V();R.push([x/u,y/u,o.r?(D[s[i++]]||0)/63:.5])}return R}
/* 점들을 지나는 부드러운 굽은 선. 뾰족하게 꺾인 곳은 그대로 */
function pnBez(P){var B=[],n=P.length;for(var i=0;i<n-1;i++){var a=P[i],b=P[i+1],z=P[i-1]||a,e=P[i+2]||b,l=Math.hypot(b[0]-a[0],b[1]-a[1])/3,f=function(s,t,m,o){var dx=t[0]-s[0],dy=t[1]-s[1],d=Math.hypot(dx,dy);if(!d||(m[0]-s[0])*(t[0]-m[0])+(m[1]-s[1])*(t[1]-m[1])<0){dx=b[0]-a[0];dy=b[1]-a[1];d=Math.hypot(dx,dy)||1}return [m[0]+o*dx/d*l,m[1]+o*dy/d*l]},c=f(z,b,a,1),d=f(a,e,b,-1);B.push([a[0],a[1],c[0],c[1],d[0],d[1],b[0],b[1]])}return B}
function pnWd(r){return .42+1.2*r}
/* 획 그림: ln 가운데 선 · fl 힘에 따라 굵기가 바뀌는 속 · cp 양 끝 동그라미. 모두 시작점 기준 */
function pnPath(P,o){var B=pnBez(P),L=new Path2D(),F=null,C=null,bb=[0,0,0,0],w=o.w||1;L.moveTo(P[0][0],P[0][1]);if(!B.length)L.lineTo(P[0][0]+1e-4,P[0][1]);B.forEach(function(b){L.bezierCurveTo(b[2],b[3],b[4],b[5],b[6],b[7])});P.forEach(function(p){bb[0]=Math.min(bb[0],p[0]);bb[1]=Math.min(bb[1],p[1]);bb[2]=Math.max(bb[2],p[0]);bb[3]=Math.max(bb[3],p[1])});
  if(o.r){var lf=[],rt=[],pt=function(x,y,dx,dy,r){var d=Math.hypot(dx,dy)||1,h=w*pnWd(r)/2;lf.push(x-dy/d*h,y+dx/d*h);rt.push(x+dy/d*h,y-dx/d*h)};C=new Path2D();[P[0],P[P.length-1]].forEach(function(p){var h=w*pnWd(p[2])/2;C.moveTo(p[0]+h,p[1]);C.arc(p[0],p[1],h,0,7)});
    B.forEach(function(b,i){var n=Math.max(1,Math.min(6,Math.ceil(Math.hypot(b[6]-b[0],b[7]-b[1])/w*.6)));for(var k=i?1:0;k<=n;k++){var t=k/n,s=1-t,x=s*s*s*b[0]+3*s*s*t*b[2]+3*s*t*t*b[4]+t*t*t*b[6],y=s*s*s*b[1]+3*s*s*t*b[3]+3*s*t*t*b[5]+t*t*t*b[7];pt(x,y,s*s*(b[2]-b[0])+2*s*t*(b[4]-b[2])+t*t*(b[6]-b[4]),s*s*(b[3]-b[1])+2*s*t*(b[5]-b[3])+t*t*(b[7]-b[5]),P[i][2]+(P[i+1][2]-P[i][2])*t)}});
    if(lf.length){F=new Path2D();F.moveTo(lf[0],lf[1]);for(var i=2;i<lf.length;i+=2)F.lineTo(lf[i],lf[i+1]);for(i=rt.length-2;i>=0;i-=2)F.lineTo(rt[i],rt[i+1]);F.closePath()}}return {ln:L,fl:F,cp:C,bb:bb,P:P,B:B}}
function pnGet(o){var c=o.id&&PN.c.get(o.id);if(c&&c.q===o.q&&c.w===o.w)return c;c=pnPath(pnPts(o),o);c.q=o.q;c.w=o.w;if(o.id){if(PN.c.size>6000)PN.c.clear();PN.c.set(o.id,c)}return c}
/* v = 보이는 자리 [x0,y0,x1,y1](있으면 밖의 것은 건너뜀) */
function pnDraw(g,o,k,on,v,pt){var c=pt||pnGet(o),x=o.p[0],y=o.p[1],b=c.bb,u=dpr/k,h=o.w||1;if(v&&(x+b[2]+h<v[0]||y+b[3]+h<v[1]||x+b[0]-h>v[2]||y+b[1]-h>v[3]))return;g.save();g.translate(x,y);g.lineJoin=g.lineCap='round';g.strokeStyle=g.fillStyle=drCol(o.c,o.k==='hl');
  if(o.k==='hl'){g.globalAlpha=S.rv?.72:.55;g.lineWidth=Math.max(h,3*u);g.stroke(c.ln)}else{if(o.c===250&&S.rv){/* 검은 바탕의 검정: 옅은 테두리를 둘러 보이게 */g.strokeStyle='#ced4da';g.lineWidth=h+2.6*u;g.stroke(c.ln);g.strokeStyle='#000'}if(on){g.globalAlpha=.28;g.lineWidth=h+8*u;g.stroke(c.ln);g.globalAlpha=1}var thin=h<1.7*u;if(c.cp&&!thin){if(c.fl)g.fill(c.fl);g.fill(c.cp);g.lineWidth=Math.max(1.1*u,h*.5)}else g.lineWidth=Math.max(h,1.7*u);g.stroke(c.ln)}g.restore()}
/* 잘게 나눈 점들(쪽 좌표, 간격 d) — 문지른 만큼 지우기(619) */
function pnDense(o,d){var c=pnGet(o),x=o.p[0],y=o.p[1],P=c.P,R=[[P[0][0]+x,P[0][1]+y,P[0][2]]];c.B.forEach(function(b,i){var n=Math.max(1,Math.min(400,Math.ceil(Math.hypot(b[6]-b[0],b[7]-b[1])/d)));for(var k=1;k<=n;k++){var t=k/n,s=1-t;R.push([x+s*s*s*b[0]+3*s*s*t*b[2]+3*s*t*t*b[4]+t*t*t*b[6],y+s*s*s*b[1]+3*s*s*t*b[3]+3*s*t*t*b[5]+t*t*t*b[7],P[i][2]+(P[i+1][2]-P[i][2])*t])}});return R}
function pnGeo(o){var c=pnGet(o),x=o.p[0],y=o.p[1];return {ln:c.B.length?c.B.map(function(b){return b.map(function(v,i){return v+(i%2?y:x)})}):[[x,y,x+.01,y]],tx:[],tr:[],w:o.w,hl:o.k==='hl'}}
/* 누른 자리에서 획까지(쪽 단위). 멀면 Infinity */
function pnDist(o,X,Y,r){var c=pnGet(o),x=X-o.p[0],y=Y-o.p[1],b=c.bb,P=c.P,h=(o.w||0)/2+r,m=1/0;if(x<b[0]-h||y<b[1]-h||x>b[2]+h||y>b[3]+h)return m;for(var i=0;i<P.length;i++){var p=P[i],q=P[i+1]||p,dx=q[0]-p[0],dy=q[1]-p[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((x-p[0])*dx+(y-p[1])*dy)/l)):0;m=Math.min(m,Math.hypot(p[0]+dx*t-x,p[1]+dy*t-y))}return Math.max(0,m-(o.w||0)/2)}
