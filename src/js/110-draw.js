/* ===================== v11.1 도면 빨리 그리기(GLX) — 그래픽카드(WebGL2)로 선을 한 번에, 안 보이는 칸은 건너뛰고, 멀리서 볼 땐 굵게 묶은 선으로 =====================
   ① 선을 숫자 배열로 모아 그래픽카드 메모리에 한 번만 올림(움직일 때마다 다시 만들지 않음) ② 도면을 칸(타일)으로 나눠 화면에 걸린 칸만 그림
   ③ 크기 단계(LOD) 3개 — 멀리서 보면 1픽셀보다 짧게 이어진 선은 하나로 합친 것을 그림 ④ 레이어 끄기·색은 작은 표(텍스처)만 바꿈(선은 그대로)
   WebGL이 안 되는 기기는 같은 칸·단계를 캔버스로(그래도 전보다 빠름). 가까이 볼 때(선이 적을 때)는 곡선을 진짜 곡선으로 그림. */
var ACI=(function(){var o=[[0,0,0],[255,0,0],[255,255,0],[0,255,0],[0,255,255],[0,0,255],[255,0,255],[255,255,255],[128,128,128],[192,192,192]],v=[255,189,129,104,79],h=[0,15,30,45,60,75,90,105,120,135,150,165,180,195,210,225,240,255,270,285,300,315,330,345];
  for(var i=10;i<250;i++){var hh=h[Math.floor((i-10)/10)]/60,d=i%10,val=v[d>>1]/255,s=d&1?.5:1,c=val*s,x=c*(1-Math.abs(hh%2-1)),m=val-c,r=hh<1?[c,x,0]:hh<2?[x,c,0]:hh<3?[0,c,x]:hh<4?[0,x,c]:hh<5?[x,0,c]:[c,0,x];o[i]=r.map(function(z){return Math.round((z+m)*255)})}
  [51,80,105,130,190,255].forEach(function(g,i){o[250+i]=[g,g,g]});return o})();
/* 선 종류(점선·일점쇄선): 이어진 점들 Q=[x,y,…]을 무늬 p=[선,-틈,선,-틈…]대로 토막 내 cb(x0,y0,x1,y1). CAD처럼 양 끝이 선으로 맺히게 남는 길이를 앞뒤로 나눈다. 무늬 한 바퀴보다 짧거나 400바퀴가 넘으면 실선 */
function dashSum(p){var t=0;for(var i=0;i<p.length;i++)t+=Math.abs(p[i]);return t}
function dashPath(p,tot,Q,cb){var n=Q.length,L=0,i;for(i=2;i<n;i+=2)L+=Math.hypot(Q[i]-Q[i-2],Q[i+1]-Q[i-1]);var r=Math.floor(L/tot);if(r<1||r>400||!(p[0]>=0)){for(i=2;i<n;i+=2)cb(Q[i-2],Q[i-1],Q[i],Q[i+1]);return}
  var h=(p[0]+L-r*tot)/2,s=0,at=2,done=0,sl=Math.hypot(Q[2]-Q[0],Q[3]-Q[1]),dot=tot*.012,
    put=function(a,b){/* 길이 a~b를 그린다 */if(b-a<dot){var m=(a+b)/2;a=Math.max(0,m-dot/2);b=Math.min(L,m+dot/2)}while(at<n){if(a>=done+sl-1e-9&&at+2<n){done+=sl;at+=2;sl=Math.hypot(Q[at]-Q[at-2],Q[at+1]-Q[at-1]);continue}var k=sl||1,u=(a-done)/k,e=Math.min(b,done+sl),v=(e-done)/k,X=Q[at-2],Y=Q[at-1],dx=Q[at]-X,dy=Q[at+1]-Y;cb(X+dx*u,Y+dy*u,X+dx*v,Y+dy*v);if(b<=done+sl+1e-9||at+2>=n)return;a=e}};
  put(0,h);s=h;for(var j=0;j<r;j++)for(i=1;i<=p.length;i++){if(i===p.length){if(j===r-1){put(s,L);return}put(s,s+p[0]);s+=p[0]}else{var l=Math.abs(p[i]);if(p[i]>=0)put(s,s+l);s+=l}}}
/* CAD 선 굵기(기기 점): 한 장이 다 보일 때는 가늘게, 다가가면 1.15px까지. 전체 배치는 도면 한 장이 화면에서 차지하는 크기로 */
function cadLw(k){var C=S.cad,u=1;if(C&&!S.cadS&&!GLX.ov&&C.fr&&C.fr.length){if(!C._fw){var L=C.fr.map(function(f){return f.x1-f.x0}).sort(function(a,b){return a-b});C._fw=L[L.length>>1]/1190.55}u=C._fw}return Math.min(1.15*dpr,Math.max(1.15,.5*dpr,.55*k*u))}
var GLX={cv:null,gl:null,off:false,D:null,
  init:function(){if(this.gl||this.off)return !!this.gl;try{var c=document.createElement('canvas'),g=c.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance',desynchronized:false});if(!g)throw 0;this.cv=c;this.gl=g;var self=this;try{var dx=g.getExtension('WEBGL_debug_renderer_info'),rn=String(dx?g.getParameter(dx.UNMASKED_RENDERER_WEBGL):'');this.sw=/swiftshader|llvmpipe|software|basic render/i.test(rn)}catch(x){}c.addEventListener('webglcontextlost',function(e){e.preventDefault();self.gl=null;self.off=true;self.D&&(self.D.up=false);draw()});c.addEventListener('webglcontextrestored',function(){self.off=false;self.gl=null;self.cv=null;draw()});
      var sh=function(t,s){var x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x));return x},pr=function(v,f){var p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,v));g.attachShader(p,sh(g.FRAGMENT_SHADER,f));g.bindAttribLocation(p,0,'a');g.bindAttribLocation(p,1,'b');g.bindAttribLocation(p,2,'m');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));var u={};['V','pal','lay','S','w0','ov'].forEach(function(n){u[n]=g.getUniformLocation(p,n)});return {p:p,u:u}};
      var head='#version 300 es\nprecision highp float;precision highp int;uniform vec4 V;uniform highp sampler2D pal;uniform highp sampler2D lay;uniform vec4 ov;',colr='vec4 col(uvec4 m){vec4 L=texelFetch(lay,ivec2(int(m.x)+int(m.y)*256&1023,(int(m.x)+int(m.y)*256)>>10),0);if(L.a<0.25)return vec4(0.);vec4 c=L.a<0.75?vec4(L.rgb,1.):texelFetch(pal,ivec2(int(m.z),0),0);return vec4(c.rgb*c.a,c.a);}';
      var fs='#version 300 es\nprecision mediump float;in vec4 c;out vec4 o;void main(){o=c;}';
      this.P1=pr(head+'in vec2 a;in uvec4 m;out vec4 c;'+colr+'void main(){c=col(m);gl_Position=c.a<.02?vec4(2.,2.,2.,1.):vec4(a.x*V.x+V.z,a.y*V.y+V.w,0.,1.);}',fs);
      this.P2=pr(head+'in vec2 a;in vec2 b;in uvec4 m;uniform vec2 S;uniform vec2 w0;out vec4 c;'+colr+'void main(){c=col(m);vec2 p=vec2(a.x*V.x+V.z,a.y*V.y+V.w)*S,q=vec2(b.x*V.x+V.z,b.y*V.y+V.w)*S,d=q-p;float L=length(d);d=L>1e-4?d/L:vec2(1.,0.);float w=(m.w&1u)==1u?w0.x:w0.y;vec2 n=vec2(-d.y,d.x)*w*.5;int i=gl_VertexID;vec2 r=(i&1)==0?p-d*w*.3:q+d*w*.3;r+=(i&2)==0?n:-n;gl_Position=c.a<.02?vec4(2.,2.,2.,1.):vec4(r/S,0.,1.);}',fs);
      this.tp=g.createTexture();this.tl=g.createTexture();return true}catch(e){this.gl=null;this.off=true;try{console.warn('WebGL',e)}catch(x){}return false}},
  /* 자료 만들기: {pts,lens,lay,col,tri,triL,triC} 또는 S.segs(객체) → 단계 3개 × 칸 */
  fromSegs:function(G,fl){var n=G.length,k=0,i,j,on=pdfColOn(G),dk=new Uint8Array(n);for(i=0;i<n;i++)k+=G[i].p.length;var pts=new Float32Array(k),lens=new Uint8Array(n),col=new Uint8Array(n),lay=new Uint16Array(n);k=0;for(i=0;i<n;i++){var s=G[i],p=s.p;lens[i]=p.length;dk[i]=s.dk?1:0;col[i]=on?s.c||(s.dk?7:9):dk[i];for(j=0;j<p.length;j++)pts[k++]=p[j]}var tr=[];var tc=[];(fl||[]).forEach(function(f){if(f.poly&&(on||!f.lt)){for(var z=0;z<f.poly.length;z++)tr.push(f.poly[z]);for(z=0;z<f.poly.length;z+=6)tc.push(on?f.c||7:1)}});return {pts:pts,lens:lens,col:col,dk:dk,pc:on,lay:lay,pdf:true,tri:tr.length?Float32Array.from(tr):null,triL:new Uint16Array(tr.length/6),triC:Uint8Array.from(tc)}},
  build:function(C,pw,ph){var n=C.lens.length,W=pw||S.pw||2400,H=ph||S.ph||1700,T=n>400000?40:n>60000?24:10,cs=Math.max(W,H)/T,nx=Math.max(1,Math.ceil(W/cs))+2,ny=Math.max(1,Math.ceil(H/cs))+2,NT=nx*ny,big=!C.sub&&!C.pdf&&n>2.5e6,D={big:big,C:C,cs:cs,nx:nx,ny:ny,NT:NT,L:[],up:false,pdf:!!C.pdf,pc:!!C.pc,off:null};
    var off=D.off=new Uint32Array(n+1),i,k=0;for(i=0;i<n;i++){off[i]=k;k+=C.lens[i]}off[n]=k;
    var P=C.pts,cell=function(x,y){var a=Math.floor(x/cs)+1,b=Math.floor(y/cs)+1;return (a<0?0:a>=nx?nx-1:a)+(b<0?0:b>=ny?ny-1:b)*nx};
    /* 단계별 한계: 이어진 짧은 선을 t(도면 단위)까지 합침 */
    /* 도면이 넓게 흩어져 한 장이 작으면 그만큼 잘게(안 그러면 여러 장을 볼 때 짧은 선이 통째로 빠진다) */
    var fw=0;if(!C.sub&&C.fr&&C.fr.length){var ws=C.fr.map(function(f){return f.x1-f.x0}).sort(function(a,b){return a-b});fw=ws[ws.length>>1]}var th=D.th=fw?[0,Math.min(.28,fw/500),Math.min(1.1,fw/130)]:[0,.28,1.1],nq=[6,3,1];
    /* 단계 하나 만들기. 보는 크기에 쓰이는 단계만 그때 만든다(셋을 미리 만들면 큰 도면은 폰에서 몇 초) */
    D.lv=function(l){if(D.L[l])return D.L[l];mk(l);return D.L[l]};
    var mk=function(l){if(l===0&&big){/* 아주 큰 도면의 전체 배치: 자세한 단계는 도면 한 장씩(sheets) */D.L[l]={n:0,st:new Uint32Array(NT+2),buf:new ArrayBuffer(0),F:new Float32Array(0),U:new Uint32Array(0)};return}var t=th[l],q=nq[l],cap=0,X,M,A,m=0;if(l===0){for(i=0;i<n;i++)cap+=C.lens[i]===8?q:1}else cap=Math.min(n*3+16,1<<19);
      X=new Float32Array(cap*4);M=new Uint32Array(cap);var on=false,sx=0,sy=0,ex=0,ey=0,mm=0,acc=0,qx=NaN,qy=0,qm=0,add=function(x0,y0,x1,y1,me){qx=x1;qy=y1;qm=me;if(m>=cap){cap=Math.ceil(cap*1.7);var X2=new Float32Array(cap*4),M2=new Uint32Array(cap);X2.set(X);M2.set(M);X=X2;M=M2}X[m*4]=x0;X[m*4+1]=y0;X[m*4+2]=x1;X[m*4+3]=y1;M[m++]=me},flush=function(){if(on){if(acc>=t*.45||qx===sx&&qy===sy&&qm===mm&&acc>t*.02)add(sx,sy,ex,ey,mm);on=false}};
      var line=function(x0,y0,x1,y1,me){if(l===0){add(x0,y0,x1,y1,me);return}var L=Math.abs(x1-x0)+Math.abs(y1-y0);if(on&&me===mm&&Math.abs(x0-ex)+Math.abs(y0-ey)<t*.15){acc+=L;ex=x1;ey=y1;if(acc>=t)flush();return}flush();if(L>=t){add(x0,y0,x1,y1,me);return}on=true;sx=x0;sy=y0;ex=x1;ey=y1;mm=me;acc=L};
      var EH=C._eh;for(i=0;i<n;i++){if(EH&&EH[i])continue;var o=off[i],me=C.lay[i]|C.col[i]<<16|(C.pdf?C.dk[i]:1)<<24,ld=C.lt&&C.lt[i]?C.LT[C.lt[i]]:null,lt=ld&&ld.p?dashSum(ld.p):0;if(lt>t*3){/* 점선 */var Q=[P[o],P[o+1]];if(C.lens[i]===4)Q.push(P[o+2],P[o+3]);else{var zn=Math.max(6,Math.min(24,Math.ceil((Math.abs(P[o+6]-P[o])+Math.abs(P[o+7]-P[o+1]))/3)));for(var zz=1;zz<=zn;zz++){var u1=zz/zn,v1=1-u1,a1=v1*v1*v1,b1=3*v1*v1*u1,c1=3*v1*u1*u1,d1=u1*u1*u1;Q.push(a1*P[o]+b1*P[o+2]+c1*P[o+4]+d1*P[o+6],a1*P[o+1]+b1*P[o+3]+c1*P[o+5]+d1*P[o+7])}}dashPath(ld.p,lt,Q,function(x0,y0,x1,y1){if(l)flush();line(x0,y0,x1,y1,me)});if(l)flush();continue}if(C.lens[i]===4)line(P[o],P[o+1],P[o+2],P[o+3],me);else{var px=P[o],py=P[o+1],qn=q,ch=Math.abs(P[o+6]-px)+Math.abs(P[o+7]-py);/* 곡선 나누기: 큰 원은 잘게, 작은 원은 성글게(각져 보이지 않게) */if(l)qn=Math.max(1,Math.min(16,Math.ceil(Math.sqrt(ch*(l===2?.5:2)))));else if(ch>16)qn=Math.min(48,Math.ceil(Math.sqrt(ch)*1.6));for(var z=1;z<=qn;z++){var u=z/qn,v=1-u,a=v*v*v,b=3*v*v*u,c=3*v*u*u,d=u*u*u,nxp=a*P[o]+b*P[o+2]+c*P[o+4]+d*P[o+6],nyp=a*P[o+1]+b*P[o+3]+c*P[o+5]+d*P[o+7];line(px,py,nxp,nyp,me);px=nxp;py=nyp}}}
      flush();
      /* 칸으로 나누기(계수 정렬). 칸 두 개보다 긴 선은 '긴 선' 묶음(항상 그림) */
      var cnt=new Uint32Array(NT+2),wh=new Uint16Array(m),lim=cs*1.0;for(i=0;i<m;i++){var x0=X[i*4],y0=X[i*4+1],x1=X[i*4+2],y1=X[i*4+3],w=Math.abs(x1-x0)>lim||Math.abs(y1-y0)>lim?NT:cell((x0+x1)/2,(y0+y1)/2);wh[i]=w;cnt[w+1]++}
      for(i=1;i<NT+2;i++)cnt[i]+=cnt[i-1];var pos=cnt.slice(0,NT+1),buf=new ArrayBuffer(m*24),F=new Float32Array(buf),U=new Uint32Array(buf);
      for(i=0;i<m;i++){var g=pos[wh[i]]++,e=g*6;F[e]=X[i*4];F[e+1]=X[i*4+1];U[e+2]=M[i];F[e+3]=X[i*4+2];F[e+4]=X[i*4+3];U[e+5]=M[i]}
      D.L[l]={n:m,st:cnt,F:F,U:U,buf:buf};X=M=null};
    if(C.tri&&C.tri.length){var tn=C.triL.length,tb=new ArrayBuffer(tn*36),tf=new Float32Array(tb),tu=new Uint32Array(tb);for(i=0;i<tn;i++)for(var y=0;y<3;y++){var w3=i*9+y*3;tf[w3]=C.tri[i*6+y*2];tf[w3+1]=C.tri[i*6+y*2+1];tu[w3+2]=C.triL[i]|C.triC[i]<<16|1<<24}D.tri={n:tn,buf:tb,F:tf,U:tu}}
    return D},
  drop:function(){var g=this.gl,D=this.D;if(D&&D.up&&g){D.L.forEach(function(l){if(l&&l.b){g.deleteBuffer(l.b);l.b=null}});D.tri&&D.tri.b&&g.deleteBuffer(D.tri.b);D.up=false}this.D=null},
  /* 지금 화면에 걸린 칸들을 [시작,개수] 줄로. 이웃한 칸은 이어 붙임 */
  runs:function(L,x0,y0,x1,y1){var D=this.D,cs=D.cs,a=Math.max(0,Math.floor((x0-cs*.5)/cs)+1),b=Math.min(D.nx-1,Math.floor((x1+cs*.5)/cs)+1),c=Math.max(0,Math.floor((y0-cs*.5)/cs)+1),d=Math.min(D.ny-1,Math.floor((y1+cs*.5)/cs)+1),R=[],n=0;if(x0<=0)a=0;if(y0<=0)c=0;if(x1>=(D.nx-2)*cs)b=D.nx-1;if(y1>=(D.ny-2)*cs)d=D.ny-1;
    if(a===0&&b===D.nx-1&&c===0&&d===D.ny-1)return {R:L.n?[[0,L.n]]:[],n:L.n};
    for(var y=c;y<=d;y++){var s=L.st[y*D.nx+a],e=L.st[y*D.nx+b+1];if(e>s){R.push([s,e-s]);n+=e-s}}var ls=L.st[D.NT],le=L.n;if(le>ls){R.push([ls,le-ls]);n+=le-ls}return {R:R,n:n}},
  pal:function(){/* 색표: PDF는 검정·회색, CAD는 레이어 색(밝은 바탕에서는 어둡게) */
    var RC=rvColors(),pd=(this.D||0).pdf,pc=pd&&this.D.pc,mode=pc?'color':S.cadCol||'dark',key=[RC.seg,RC.seg2,S.rv?1:0,mode,pd?1:0,pc?1:0].join();if(this.pk===key&&this.PA)return this.PA;var A=new Uint8Array(1024),hx=function(c){var x=GLX._t||(GLX._t=document.createElement('canvas').getContext('2d',{willReadFrequently:true}));x.clearRect(0,0,1,1);x.fillStyle=c;x.fillRect(0,0,1,1);return x.getImageData(0,0,1,1).data},d=hx(RC.seg),g=hx(RC.seg2);
    for(var i=0;i<256;i++){var c;if(pd&&!pc)c=i?d:g;else if(pc&&i===255)c=hx(RC.cv);/* 흰 선 = 지운 자리 */else if(mode!=='color')c=d;else{c=ACI[i]||[0,0,0];var lu=(c[0]*.3+c[1]*.59+c[2]*.11);if(S.rv){if(lu<70)c=c.map(function(v){return Math.min(255,v+110)});if(i===0||i===250)c=[210,220,235]}else{if(i===7||i===255||lu>235)c=[25,31,40];else if(lu>150){var k=130/lu;c=c.map(function(v){return Math.round(v*k)})}}}A[i*4]=c[0];A[i*4+1]=c[1];A[i*4+2]=c[2];A[i*4+3]=c.length>3?c[3]:255}
    this.pk=key;this.PA=A;this.ptx=false;return A},
  /* 레이어 표: 알파 255 보임(제 색) · 128 강조색(rgb) · 0 숨김 */
  lay:function(){if(this.LA&&!this.ldirty)return this.LA;var A=new Uint8Array(4096),C=S.cad,hid=S.cadHid||{},on=S.cadSolo,ak=C&&C.v===2&&!(this.D&&this.D.pdf)&&S.cadDim!==false&&typeof cxBld==='function'?cxBld(C):null,g=S.rv?[58,68,80]:[222,226,232],d=S.cadAk==='lite'?(S.rv?[84,96,112]:[190,197,206]):S.rv?[142,152,164]:[104,116,130];for(var i=0;i<1024;i++)A[i*4+3]=255;if(C&&C.L&&!(this.D&&this.D.pdf))C.L.forEach(function(l,i){if(i>1023)return;var c=null,t=128;if(on!=null){if(on!==i)c=g}else if(hid[i])A[i*4+3]=0;else if(ak&&ak[i]){c=d;t=150}if(c){A[i*4]=c[0];A[i*4+1]=c[1];A[i*4+2]=c[2];A[i*4+3]=t}});this.LA=A;this.ldirty=false;this.ltx=false;return A},
  setLay:function(){this.ldirty=true;this.LA=null},
  free:function(D){if(!D)return;var g=this.gl;if(D.up&&g){D.L.forEach(function(l){if(l&&l.b){g.deleteBuffer(l.b);l.b=null}});D.tri&&D.tri.b&&g.deleteBuffer(D.tri.b)}D.up=false;if(this.D===D){this.D=null;this.src=null}},
  use:function(){var C=this.ov||(S.cad&&S.cad.pts?(S.cadS||S.cad):null),src=C||S.segs;if(!src||!(C?C.nseg:src.length)){return null}if(this.src!==src){this.src=src;this.LA=null;this.pk=null;if(!src._glx){src._glx=this.build(C||this.fromSegs(src,S.fills));if(C)src._glx.C=C}this.D=src._glx}return this.D},
  /* 큰 도면의 전체 배치를 확대하면: 화면에 걸린 도면(6장까지)을 한 장씩 자세한 선으로 겹쳐 그림. 아직 안 만든 장은 한 번에 하나씩 만들고 그동안은 굵은 단계로 */
  sheets:function(k,x0,y0,x1,y1){var C=S.cad,F=C&&C.fr||[],V=[],self=this,no=0,v=S.view;F.forEach(function(f,i){if(f.x1>x0&&f.x0<x1&&f.y1>y0&&f.y0<y1)V.push(i+1)});if(!V.length||V.length>6)return false;
    V.forEach(function(n){var s=(C._sub||[]).filter(function(q){return q.sub===n})[0];if(!s||!s._glx)no=no||n});
    if(no){clearTimeout(this.shT);this.shT=setTimeout(function go(){if(S.cad!==C||S.cadS)return;if(vBusy()){self.shT=setTimeout(go,150);return}var s=cxSub(C,no);if(!s._glx){s._glx=self.build(s);s._glx.C=s}draw()},30);return false}
    var L=V.map(function(n){return cxSub(C,n)}),T=ctx.getTransform();try{L.forEach(function(s){self.ov=s;var q=k/s.k,w={x:(v.x-s.x0)*s.k,y:(v.y-s.y0)*s.k,z:v.z/s.k};S.view=w;ctx.setTransform(q,0,0,q,-w.x*q,-w.y*q);self.paint(q,w.x,w.y,w.x+(x1-x0)*s.k,w.y+(y1-y0)*s.k)})}finally{self.ov=null;S.view=v;ctx.setTransform(T)}return true},
  paint:function(k,x0,y0,x1,y1){var D=this.use();if(!D)return;var px=1/k,li=px>D.th[2]*.955?2:px>D.th[1]*.93?1:0;if(D.big&&!li){if(this.sheets(k,x0,y0,x1,y1))return;D=this.use();li=1}var L=D.lv(li),r=this.runs(L,x0,y0,x1,y1);this.last={lod:li,n:r.n,all:D.C.lens.length};
    /* 적으면(가까이 보면) 캔버스로 진짜 곡선 */
    if(li===0&&r.n<(this.off?1e9:this.sw?20000:2500)){this.vec(D,r,k,x0,y0,x1,y1);return}
    if(!this.init()||D.bad===this.gl||this.sw&&r.n<60000){this.soft(D,L,r,k,x0,y0,x1,y1);return}
    var g=this.gl,c=this.cv,W=cv.width,H=cv.height;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
    /* 화면을 껐다 켜거나 메모리가 모자라면 그래픽카드가 자료를 비우고 새로 시작한다(gl이 바뀜). 전에 올려 둔 다른 장도 다시 올린다 — 안 그러면 앞서 그린 장의 선으로 칠이 그려져 도면이 부채꼴로 깨진다 */if(D.up&&D.g!==g)D.up=false;if(!D.up){while(g.getError()){}D.g=g;D.L.forEach(function(l){if(l)l.b=null});if(D.tri){D.tri.b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,D.tri.b);g.bufferData(g.ARRAY_BUFFER,D.tri.buf,g.STATIC_DRAW)}D.up=true;if(g.isContextLost()||g.getError()){/* 그래픽카드 메모리가 모자람 → 이번에는 캔버스로 */D.up=false;D.bad=g;this.soft(D,L,r,k,x0,y0,x1,y1);return}}
    if(!L.b){L.b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,L.b);g.bufferData(g.ARRAY_BUFFER,L.buf,g.STATIC_DRAW);if(g.isContextLost()||g.getError()){L.b=null;D.up=false;D.bad=g;this.soft(D,L,r,k,x0,y0,x1,y1);return}}
    var PA=this.pal(),LA=this.lay(),tx=function(u,t,w,h,A){g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,t);if(A){g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,A);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST)}};
    tx(0,this.tp,256,1,this.ptx?null:PA);this.ptx=true;tx(1,this.tl,1024,1,this.ltx?null:LA);this.ltx=true;
    g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    var v=S.view,V=[2*k/W,-2*k/H,-2*v.x*k/W-1,2*v.y*k/H+1],w0=D.pdf?Math.max(.35*k,1):cadLw(k),w1=D.pdf?Math.max(.15*k,1):w0,thick=w0>1.35&&r.n<400000;
    var set=function(p){g.useProgram(p.p);g.uniform4fv(p.u.V,V);g.uniform1i(p.u.pal,0);g.uniform1i(p.u.lay,1);g.uniform4f(p.u.ov,0,0,0,0)};
    if(D.tri){set(this.P1);g.bindBuffer(g.ARRAY_BUFFER,D.tri.b);this.at(g,12,0);g.drawArrays(g.TRIANGLES,0,D.tri.n*3)}
    g.bindBuffer(g.ARRAY_BUFFER,L.b);
    if(thick){set(this.P2);g.uniform2f(this.P2.u.S,W/2,H/2);g.uniform2f(this.P2.u.w0,w0,w1);var self=this;r.R.forEach(function(q){g.enableVertexAttribArray(0);g.enableVertexAttribArray(1);g.enableVertexAttribArray(2);var o=q[0]*24;g.vertexAttribPointer(0,2,g.FLOAT,false,24,o);g.vertexAttribPointer(1,2,g.FLOAT,false,24,o+12);g.vertexAttribIPointer(2,4,g.UNSIGNED_BYTE,24,o+8);g.vertexAttribDivisor(0,1);g.vertexAttribDivisor(1,1);g.vertexAttribDivisor(2,1);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,q[1])});g.vertexAttribDivisor(0,0);g.vertexAttribDivisor(1,0);g.vertexAttribDivisor(2,0);g.disableVertexAttribArray(1)}
    else{set(this.P1);this.at(g,12,0);r.R.forEach(function(q){g.drawArrays(g.LINES,q[0]*2,q[1]*2)})}
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,0,0);ctx.restore()},
  at:function(g,st,o){g.enableVertexAttribArray(0);g.disableVertexAttribArray(1);g.enableVertexAttribArray(2);g.vertexAttribPointer(0,2,g.FLOAT,false,st,o);g.vertexAttribIPointer(2,4,g.UNSIGNED_BYTE,st,o+8)},
  css:function(m){var L=(this.lay()),i=(m&65535)*4,a=L[i+3];if(!a)return null;if(a<200)return 'rgb('+L[i]+','+L[i+1]+','+L[i+2]+')';var P=this.pal(),j=(m>>>16&255)*4;return 'rgba('+P[j]+','+P[j+1]+','+P[j+2]+','+(P[j+3]/255).toFixed(3)+')'},
  /* 캔버스(가까이·WebGL 없음): 색끼리 모아 한 번에 */
  soft:function(D,L,r,k,x0,y0,x1,y1){var F=L.F,U=L.U,G={},self=this,minw=1/k;r.R.forEach(function(q){for(var i=q[0],e=q[0]+q[1];i<e;i++){var o=i*6,m=U[o+2];(G[m]||(G[m]=new Path2D()));var p=G[m];p.moveTo(F[o],F[o+1]);p.lineTo(F[o+3],F[o+4])}});this.tris(D,k,x0,y0,x1,y1);Object.keys(G).forEach(function(m){var c=self.css(+m);if(!c)return;ctx.strokeStyle=c;ctx.lineWidth=D.pdf?(+m>>>24&1?Math.max(.35,minw):Math.max(.15,minw)):cadLw(k)/k;ctx.stroke(G[m])})},
  /* 칠: 같은 색끼리 한 길로 모아 한 번에(세모마다 칠하면 맞닿은 자리에 실금이 보임) */
  tris:function(D,k,x0,y0,x1,y1){if(!D.tri)return;var F=D.tri.F,U=D.tri.U,G={},CN={},sn=D.tri.n>4000?new Set():null,dn=function(m,p){var c=GLX.css(+m);if(c){ctx.fillStyle=c;ctx.fill(p)}};for(var i=0;i<D.tri.n;i++){var o=i*9,ax=F[o],ay=F[o+1],bx=F[o+3],by=F[o+4],cx=F[o+6],cy=F[o+7],X0=Math.min(ax,bx,cx),X1=Math.max(ax,bx,cx),Y0=Math.min(ay,by,cy),Y1=Math.max(ay,by,cy);if(X1<x0||X0>x1||Y1<y0||Y0>y1)continue;var m0=U[o+2];/* 한 점보다 작은 칠은 점마다 한 번만 */if(sn&&(X1-X0)*k<.7&&(Y1-Y0)*k<.7){var q=(Math.floor((X0-x0)*k)*20011+Math.floor((Y0-y0)*k))*1021+m0%1021;if(sn.has(q))continue;sn.add(q)}/* 한 길에 세모가 너무 많으면(수만 개) 칠하는 데 수십 초가 걸린다 → 나눠서 칠한다 */if((CN[m0]=(CN[m0]||0)+1)%3000===0){dn(m0,G[m0]);G[m0]=null}var p=G[m0]||(G[m0]=new Path2D());p.moveTo(ax,ay);if((bx-ax)*(cy-ay)-(by-ay)*(cx-ax)>0){p.lineTo(bx,by);p.lineTo(cx,cy)}else{p.lineTo(cx,cy);p.lineTo(bx,by)}p.closePath()}
    Object.keys(G).forEach(function(m){if(G[m])dn(m,G[m])})},
  vec:function(D,r,k,x0,y0,x1,y1){/* 원래 선(곡선 그대로) — 칸마다 원래 번호를 기억 */
    if(!D.ix){var C=D.C,n=C.lens.length,cs=D.cs,cnt=new Uint32Array(D.NT+2),wh=new Uint16Array(n),P=C.pts,i;for(i=0;i<n;i++){var o=D.off[i],e=o+C.lens[i],a=1e9,b=1e9,c=-1e9,d=-1e9;for(var j=o;j<e;j+=2){var X=P[j],Y=P[j+1];if(X<a)a=X;if(X>c)c=X;if(Y<b)b=Y;if(Y>d)d=Y}var w;if(c-a>cs||d-b>cs)w=D.NT;else{var p=Math.floor((a+c)/2/cs)+1,q=Math.floor((b+d)/2/cs)+1;w=(p<0?0:p>=D.nx?D.nx-1:p)+(q<0?0:q>=D.ny?D.ny-1:q)*D.nx}wh[i]=w;cnt[w+1]++}for(i=1;i<D.NT+2;i++)cnt[i]+=cnt[i-1];var pos=cnt.slice(0,D.NT+1),ord=new Uint32Array(n);for(i=0;i<n;i++)ord[pos[wh[i]]++]=i;D.ix={n:n,st:cnt,o:ord}}
    var R=this.runs(D.ix,x0,y0,x1,y1),C2=D.C,P2=C2.pts,G={},self=this,minw=1/k;R.R.forEach(function(q){for(var i=q[0];i<q[0]+q[1];i++){var s=D.ix.o[i];if(C2._eh&&C2._eh[s])continue;var o=D.off[s],e=C2.lens[s],a=P2[o],b=P2[o+1],c=P2[o+e-2],d=P2[o+e-1],mg=e===8?Math.abs(P2[o+2]-a)+Math.abs(P2[o+3]-b)+Math.abs(P2[o+4]-c)+Math.abs(P2[o+5]-d):0;if(Math.max(a,c)+mg<x0||Math.min(a,c)-mg>x1||Math.max(b,d)+mg<y0||Math.min(b,d)-mg>y1)continue;var m=(C2.lay[s]|C2.col[s]<<16|(C2.pdf?C2.dk[s]:1)<<24)*128+(C2.lt?C2.lt[s]:0),p=G[m]||(G[m]=new Path2D());p.moveTo(a,b);if(e===4)p.lineTo(c,d);else p.bezierCurveTo(P2[o+2],P2[o+3],P2[o+4],P2[o+5],c,d)}});
    this.tris(D,k,x0,y0,x1,y1);ctx.lineCap='round';Object.keys(G).forEach(function(q){var i=(+q%128+128)%128,m=(+q-i)/128,c=self.css(m);if(!c)return;var d=i&&C2.LT[i]&&C2.LT[i].p;ctx.strokeStyle=c;ctx.lineWidth=D.pdf?(m>>>24&1?Math.max(.35,minw):Math.max(.15,minw)):cadLw(k)/k;if(d&&dashSum(d)*k>3)ctx.setLineDash(d.map(function(v){return Math.abs(v)||minw}));ctx.stroke(G[q]);if(d)ctx.setLineDash([])});ctx.lineCap='butt'}
};

/* PDF를 색 그대로 볼지: 색 선이 있는 쪽이면 켜짐(도구에서 끌 수 있음) */
function pdfColOn(G){return (G.nc||0)>30&&ls('ed-pdfcol')!=='0'}
/* CAD 선 목록: 객체 수십만 개를 만들지 않고 필요할 때 하나씩 꺼내 준다(S.segs 자리에 그대로 쓰임) */
/* 글자 배율 [가로, 세로] (글꼴이 20px일 때). CAD 글자는 글꼴 크기 = 글자 높이 × m, 폭은 캐드에서 잰 폭(w)에 맞춘다 */
function txK(g,t){if(!t.m)return [t.z/20*(t.xs||1),t.z/20];if(t._n===undefined)t._n=g.measureText(t.s).width;var y=t.z*t.m/20,x=t._n>0&&t.w>0?t.w/t._n:y*(t.xs||1);return [Math.max(y*.35,Math.min(y*3,x)),y]}
function SegL(C){this.C=C;this.length=C.nseg}/* 진짜 선만(뒤에 붙은 해치 무늬는 빼고) */
SegL.prototype.forEach=function(fn){var C=this.C,P=C.pts,k=0;for(var i=0;i<this.length;i++){var n=C.lens[i],p=new Array(n);for(var j=0;j<n;j++)p[j]=P[k++];fn({p:p,lw:1,dk:true,l:C.lay[i],i:i},i)}};
SegL.prototype.at=function(i){if(!this.off){var o=this.off=new Uint32Array(this.length+1),k=0;for(var z=0;z<this.length;z++){o[z]=k;k+=this.C.lens[z]}o[this.length]=k}var a=this.off[i],n=this.C.lens[i];return {p:Array.prototype.slice.call(this.C.pts,a,a+n),lw:1,dk:true,l:this.C.lay[i],i:i}};
/* 다각형을 세모로(귀 자르기) — PDF의 칠한 기호(점·화살표·반원)를 그리기 위해 */
function earTri(v){var out=[],i,A=0,n=v.length;if(n<3||n>240)return out;for(i=0;i<n;i++){var q=v[(i+1)%n];A+=v[i][0]*q[1]-q[0]*v[i][1]}if(A<0)v=v.slice().reverse();var ix=v.map(function(_,j){return j}),g=0;
  while(ix.length>2&&g++<900){var ok=false;for(i=0;i<ix.length;i++){var a=v[ix[(i+ix.length-1)%ix.length]],b=v[ix[i]],c=v[ix[(i+1)%ix.length]],cr=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(cr<0)continue;var inn=false;if(cr>0)for(var j=0;j<ix.length&&!inn;j++){var p=v[ix[j]];if(p===a||p===b||p===c)continue;if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0&&(c[0]-b[0])*(p[1]-b[1])-(c[1]-b[1])*(p[0]-b[0])>0&&(a[0]-c[0])*(p[1]-c[1])-(a[1]-c[1])*(p[0]-c[0])>0)inn=true}if(inn)continue;if(cr>0)out.push(a[0],a[1],b[0],b[1],c[0],c[1]);ix.splice(i,1);ok=true;break}if(!ok)break}return out}
function fillPolyOf(cur){/* 이어진 선 묶음 → 세모들 */var out=[],P=[],lx=null,ly=null,done=function(){if(P.length>2){var t=earTri(P);for(var i=0;i<t.length;i++)out.push(t[i])}P=[]};
  for(var i=0;i<cur.length;i++){var q=cur[i],n=q.length;if(lx==null||Math.abs(q[0]-lx)+Math.abs(q[1]-ly)>.01){done();P=[[q[0],q[1]]]}if(n===8)for(var z=1;z<4;z++){var u=z/4,w=1-u;P.push([w*w*w*q[0]+3*w*w*u*q[2]+3*w*u*u*q[4]+u*u*u*q[6],w*w*w*q[1]+3*w*w*u*q[3]+3*w*u*u*q[5]+u*u*u*q[7]])}lx=q[n-2];ly=q[n-1];if(Math.abs(lx-P[0][0])+Math.abs(ly-P[0][1])>.005)P.push([lx,ly])}done();return out}
/* 한 번 읽은 CAD는 이 기기에 기억(파일 내용 지문) → 다시 열 때 판독 없이 바로. 최근 것부터 PC 1GB·폰 500MB까지(남은 저장 공간의 1/4을 넘지 않게) */
var CADSAVE={lim:MOB?500:1000,
  tx:function(m,f){return new Promise(function(ok,no){var q=indexedDB.open('elec-review-cad',1);q.onupgradeneeded=function(){q.result.createObjectStore('c')};q.onerror=function(){no(q.error)};q.onsuccess=function(){var d=q.result,t,r;try{t=d.transaction('c',m);r=f(t.objectStore('c'))}catch(e){/* 너무 커서 못 담는 것 */d.close();no(e);return}t.oncomplete=function(){d.close();ok(r&&r.result)};t.onerror=t.onabort=function(){d.close();no(t.error)}}})},
  size:function(C){return (C.pts.byteLength+C.lens.byteLength*(4+(C.lt?1:0)+(C.lw?1:0))+C.tri.byteLength+C.texts.length*160+C.ins.length*300+(C.oi||[]).reduce(function(a,o){return a+o.b.byteLength},0))/1048576},
  put:async function(fp,C,meta){var mb=CADSAVE.size(C),q=null;try{q=await navigator.storage.estimate()}catch(e){}if(mb>CADSAVE.lim*.7||q&&q.quota&&mb>(q.quota-q.usage)/4194304)throw new Error('SIZE');var ix=await CADSAVE.tx('readonly',function(o){return o.get('ix')})||{};ix[fp]={t:Date.now(),mb:mb,name:meta.name,size:meta.size,mod:meta.lastModified||0};var ks=Object.keys(ix).sort(function(a,b){return ix[b].t-ix[a].t}),sum=0,del=[];ks.forEach(function(k){sum+=ix[k].mb;if(sum>CADSAVE.lim&&k!==fp){del.push(k);delete ix[k]}});var K={};Object.keys(C).forEach(function(k){if(k.charAt(0)!=='_'&&k!=='segs'&&k!=='fr')K[k]=C[k]});await CADSAVE.tx('readwrite',function(o){del.forEach(function(k){o.delete('d:'+k)});o.put(K,'d:'+fp);return o.put(ix,'ix')})},
  get:function(fp){return CADSAVE.tx('readonly',function(o){return o.get('d:'+fp)})},
  clear:function(){return CADSAVE.tx('readwrite',function(o){return o.clear()})},
  ix:function(){return CADSAVE.tx('readonly',function(o){return o.get('ix')})}};
/* ---------- 그리기 ---------- */
var raf=0;
function draw(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;if(VW.hold)return;/* 도면을 넘기는 중: 끝나면 한 번에 그림 */paint()})}
function resize(){
  var r=stage.getBoundingClientRect();
  cv.width=Math.max(10,Math.round(r.width*dpr));cv.height=Math.max(10,Math.round(r.height*dpr));
}
/* 바탕·용지·그림·선·글자만. lite: 앞뒤 도면을 미리 그려 둘 때(겹쳐보기·실 구분 빼고) */
function paintCore(lite){S.vdm=null;
  var W=cv.width,H=cv.height,RC=rvColors();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=RC.cv;ctx.fillRect(0,0,W,H);
  var v=S.view,k=v.z*dpr;
  ctx.setTransform(k,0,0,k,-v.x*k,-v.y*k);
  /* 용지 */
  if(!S.cad||S.cadS){ctx.strokeStyle=RC.seg2;ctx.lineWidth=1/k;ctx.strokeRect(0,0,S.pw,S.ph)}
  var x0=v.x,y0=v.y,x1=v.x+W/k,y1=v.y+H/k;
  if(!lite){paintOv();paintZones(k)}
  if(S.bg){if(S.rv)ctx.filter='invert(1) hue-rotate(180deg)';ctx.drawImage(S.bg,0,0,S.pw,S.ph);if(S.hd&&S.hd.pg===S.pageNum&&!lite){var hd=S.hd;ctx.drawImage(hd.c,hd.x0,hd.y0,hd.x1-hd.x0,hd.y1-hd.y0)}ctx.filter='none'}else if(!lite&&S.pdf&&!S.cad){/* 스캔 쪽 그림이 아직이면 미리 그려 둔 것으로 */var pv=vGet(S.pageNum);if(pv&&pv.im)ctx.drawImage(pv.c,pv.x,pv.y,stage.clientWidth/pv.z,stage.clientHeight/pv.z)}
  if(S.cad&&S.cad.im)cxImDraw(ctx,S.cad,S.cadS,S.cadHid,k);
  /* 선: 그래픽카드(GLX) */
  GLX.paint(k,x0,y0,x1,y1);
  /* 글자: 화면에 걸린 것만, 글꼴은 한 번만 정하고 변환으로 크기를 맞춘다 */
  if(!S.bg&&!(S.pdf&&S.pdf.scan)){
    ctx.fillStyle=RC.txt;ctx.font='20px sans-serif';var cC=S.cad?1:0,LA=cC?GLX.lay():null,PA=cC?GLX.pal():null,colr=cC&&S.cadCol==='color',lc=-1,vk=v.z,tx0=-v.x*k,ty0=-v.y*k;
    for(var t=0;t<S.texts.length;t++){
      var T=S.texts[t],mg=(T.w||80)+T.z*2;if(T.z*vk<.6||T.x<x0-mg||T.x>x1+mg||T.y<y0-mg||T.y>y1+mg)continue;
      if(cC&&T.l!=null){var la=LA[T.l*4+3];if(!la)continue;var nc=la===128?-2:la===150?-4:colr?T.c:-3;if(nc!==lc){lc=nc;ctx.fillStyle=nc===-4||nc===-2?'rgb('+LA[T.l*4]+','+LA[T.l*4+1]+','+LA[T.l*4+2]+')':nc===-3?RC.seg:'rgb('+PA[nc*4]+','+PA[nc*4+1]+','+PA[nc*4+2]+')'}}
      var co=T.r?Math.cos(T.r):1,si=T.r?Math.sin(T.r):0;
      if(T.z*vk<2.5&&T.z*k<4.8){/* 촘촘한 화면(폰)에서는 작은 글자도 글자로 */ctx.setTransform(k*co,k*si,-k*si,k*co,T.x*k+tx0,T.y*k+ty0);ctx.globalAlpha=.4;ctx.fillRect(0,-T.z*.72,T.w&&cC?T.w:T.s.length*T.z*.8,T.z*.6);ctx.globalAlpha=1;continue}
      var tk=txK(ctx,T),q=k*tk[1],qx=k*tk[0];ctx.setTransform(qx*co,qx*si,-q*si,q*co,T.x*k+tx0,T.y*k+ty0);ctx.fillText(T.s,0,0);
    }
    ctx.setTransform(k,0,0,k,tx0,ty0);
  }
}
function paint(){
  var se=$('stageEmpty');if(se)se.hidden=!!(S.pdf||S.cad||(S.segs&&S.segs.length));stage.classList.toggle('rv',!!S.rv);
  paintCore();var k=S.view.z*dpr;
  paintMdl(k);
  paintCad(k);
  /* 표시 */
  if(!PV.on)(S.pxNew&&S.pxNew.rsT?S.groups.concat(S.pxNew):S.groups).forEach(function(g){
    if(!g.show)return;
    var R=Math.max(g.tw,g.th)*0.5+1.4,act=g.id===S.active;
    g.hits.forEach(function(h){
      ctx.beginPath();ctx.arc(h.x,h.y,R,0,6.2832);
      if(h.off){ctx.setLineDash([2/k*3,2/k*3]);ctx.strokeStyle=h.may?css('--warn'):css('--muted');ctx.lineWidth=h.may?2.4*dpr/k:Math.max(0.5,1.5/k)}
      else{ctx.setLineDash([]);ctx.strokeStyle=g.color;ctx.lineWidth=Math.max(act?1.0:0.7,(act?2.4:1.8)/k)}
      ctx.stroke();ctx.setLineDash([]);
    });
    g.manual.forEach(function(h){
      ctx.beginPath();ctx.rect(h.x-R,h.y-R,2*R,2*R);ctx.strokeStyle=g.color;ctx.lineWidth=Math.max(0.7,2/k);ctx.stroke();
    });
  });
  if(!S.cad)paintAuto(ctx,k);/* CAD는 심벌 목록·배선 띠로 보여 준다(겹쳐 그리지 않음) */
  paintColorFx(k);
  paintClash(k);
  paintMarks(k);
  /* 지정 중인 네모 */
  if(S.sel){
    var q=S.sel;ctx.setLineDash([4/k*3,3/k*3]);ctx.strokeStyle=css('--accent');ctx.lineWidth=Math.max(0.4,1.6/k);
    ctx.strokeRect(Math.min(q.x0,q.x1),Math.min(q.y0,q.y1),Math.abs(q.x1-q.x0),Math.abs(q.y1-q.y0));ctx.setLineDash([]);
  }
  vDone();
}
/* 넓은 화면은 위쪽 단추 자리를 비우고 맞춤 */
function fitTop(){if(PV.on)return 0;var b=document.getElementById('tb2');return innerWidth>=980&&b&&b.offsetHeight?b.offsetHeight+18:0}
/* 폰(세로)은 아래쪽 단추 줄 자리를 비움. 폰을 가로로 보면 단추가 옆이라 비울 것 없음 */
/* 폰을 가로로 들고 미리 보기 조건을 펼치면 막대가 오른쪽에 선다 */function pvSide(){var p=document.getElementById('pvBar');return p&&getComputedStyle(p).getPropertyValue('--side').trim()==='1'?p:null}
function fitBot(){var p=document.getElementById('pvBar');if(p)return pvSide()?0:p.offsetHeight+20;var b=document.getElementById('tb2');return innerWidth<980&&b&&b.offsetHeight&&b.offsetWidth>b.offsetHeight?b.offsetHeight+14:0}
/* 폰을 가로로 들면 오른쪽 세로 단추 줄 자리를 비움 */
function fitRt(){if(PV.on){var p=pvSide();return p?p.offsetWidth+16:0}var b=document.getElementById('tb2');return innerWidth<980&&b&&b.offsetHeight>b.offsetWidth?b.offsetWidth+12:0}
/* 왼쪽은 크게 볼 때의 ◀ ▶ */function fitLt(){var b=innerWidth<980&&vBig()&&document.getElementById('pgNav');return b&&b.offsetHeight>b.offsetWidth?b.offsetWidth+12:0}
function fitFor(pw,ph,x0,y0){var r=stage.getBoundingClientRect(),tp=fitTop(),lt=fitLt(),w=r.width-fitRt()-lt,h=r.height-tp-fitBot(),z=Math.min(w/pw,h/ph);return {z:z,x:(x0||0)-(w/z-pw)/2-lt/z,y:(y0||0)-(h/z-ph)/2-tp/z}}
/* 전체 배치는 도면들이 놓인 자리에 */
function fitBox(){var F=S.cad&&!S.cadS&&S.cad.fr||[];if(!F.length)return {x:0,y:0,w:S.pw,h:S.ph};if(S.cad._fb)return S.cad._fb;var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;F.forEach(function(f){x0=Math.min(x0,f.x0);y0=Math.min(y0,f.y0);x1=Math.max(x1,f.x1);y1=Math.max(y1,f.y1)});var w=x1-x0,h=y1-y0;return S.cad._fb={x:x0-w*.025,y:y0-h*.09,w:w*1.05,h:h*1.12}}
function fitNow(){var b=fitBox();return fitFor(b.w,b.h,b.x,b.y)}
function fitZof(){return fitNow().z}
function fitView(){S.view=fitNow();S.fitZ=S.view.z}
function centerOn(x,y){var r=stage.getBoundingClientRect();S.view.x=x-r.width/2/S.view.z;S.view.y=y-r.height/2/S.view.z;draw()}
function zoomAt(f,sx,sy){
  var v=S.view,nz=Math.max(S.fitZ*(VW.ms?.4:.8),Math.min(S.cad?3000:60,v.z*f));
  var px=v.x+sx/v.z,py=v.y+sy/v.z;
  v.z=nz;v.x=px-sx/nz;v.y=py-sy/nz;vdraw();
}

