/* ===================== 검토 모델링: 축척·측정, 장비 배치·이격, 문 회전반경, 케이블트레이, 실 조도, 3D ===================== */
/* 좌표는 PDF 쪽 단위(pt). 실제 길이(mm) = 쪽 단위 × M.k. 쪽마다 이 기기(localStorage)에 저장 */
var EQ_TYPES=[
  /* [키, 이름, 가로W, 깊이D, 높이H(mm), 앞면, 뒷면, 열상호간(옆), 기타면] — 이격: KDS 32 10 11 4.1.5·학교건축 표준업무매뉴얼 2.2.4 가 */
  ['hv','특고압반',1000,2000,2350,1700,800,1400,0],
  ['mv','고압 배전반',800,1800,2350,1500,800,1200,0],
  ['lv','저압 배전반',800,1000,2350,1500,600,1200,0],
  ['tr','변압기',1600,1100,2000,1500,600,1200,300],
  ['iv','일체형 배전반(변압기 내장)',2400,1800,2350,1500,2000,1200,0],
  ['pnl','분전반(EPS)',700,250,1800,800,0,0,0],
  ['gen','발전기',3200,1300,1900,1000,1000,1000,1000],
  ['ups','UPS·축전지',800,800,2000,1000,600,600,0],
  ['box','기타 장비(직접 입력)',1000,1000,1500,600,0,0,0]
];
var LUX_STD=300;
function mdlKey(){return 'ed-mdl-'+(typeof scanKey==='function'?scanKey():'')+'#'+S.pageNum}
function mdlLoad(){
  var M=null;try{M=JSON.parse(localStorage.getItem(mdlKey())||'null')}catch(e){}
  if(!M)M={k:0,ks:'',items:[]};
  if(!M.k&&S.cad){M.k=1/(S.cadS||S.cad).f;M.ks='CAD 원본 치수(mm)'}
  if(!M.k){var sc=drSc(S.segs||[],S.texts||[],S.pw,S.ph,drDimK());if(sc){M.k=sc.k;M.ks=sc.s}}
  S.mdl=M;S.mSel=null;S.mPend=[];
}
function mdlSave(){try{localStorage.setItem(mdlKey(),JSON.stringify(S.mdl))}catch(e){toast('이 브라우저에서는 모델을 저장할 수 없어요.')}}
function mdlScaleText(T,w,h){
  var tx=(T||[]).map(function(t){return t.s}).join(' '),m,a3=Math.abs(Math.max(w||0,h||0)-1190.55)<6;
  if(a3&&(m=tx.match(/A3\s*[:：]\s*1\s*\/\s*(\d{2,4})/)))return +m[1];
  if((m=tx.match(/A1\s*[:：]\s*1\s*\/\s*(\d{2,4})/))){var s=+m[1];return a3?s*2:s}
  if((m=tx.match(/(?:S|SCALE|축척)\s*[:：]?\s*1\s*\/\s*(\d{2,4})/i)))return +m[1];
  if((m=tx.match(/\b1\s*\/\s*(50|100|150|200|250|300|400|500|600|1000)\b/)))return +m[1];
  return 0;
}
function u2mm(u){return u*(S.mdl&&S.mdl.k||0)}
function mm2u(mm){return S.mdl&&S.mdl.k?mm/S.mdl.k:0}
function fmtmm(mm){return mm>=1000?(mm/1000).toFixed(2)+' m':Math.round(mm)+' mm'}
function eqT(k){return EQ_TYPES.filter(function(t){return t[0]===k})[0]||EQ_TYPES[EQ_TYPES.length-1]}
/* 장비 사각형(쪽 단위). 회전 r(도): 0이면 앞면이 아래(+y) */
function eqCorners(it,ex){
  ex=ex||[0,0,0,0];/* 앞,뒤,왼,오 추가(mm) */
  var w=mm2u(it.w),d=mm2u(it.d),f=mm2u(ex[0]),b=mm2u(ex[1]),l=mm2u(ex[2]),r=mm2u(ex[3]);
  var pts=[[-w/2-l,-d/2-b],[w/2+r,-d/2-b],[w/2+r,d/2+f],[-w/2-l,d/2+f]],a=it.r*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  return pts.map(function(p){return [it.x+p[0]*c-p[1]*s,it.y+p[0]*s+p[1]*c]});
}
function mdlNew(kind,o){var it=Object.assign({id:Date.now()+Math.random(),kind:kind},o);S.mdl.items.push(it);S.mSel=it.id;mdlSave();return it}
function mdlItem(id){return S.mdl.items.filter(function(x){return x.id===id})[0]}
/* ---------- 이격 검토: 장비 각 면에서 바깥쪽으로 가장 가까운 장애물(다른 장비·실 경계·도면의 긴 선)까지 ---------- */
function mdlObstacles(self){
  var L=[];
  S.mdl.items.forEach(function(o){
    if(o===self)return;
    if(o.kind==='eq'){var c=eqCorners(o);for(var i=0;i<4;i++)L.push([c[i],c[(i+1)%4],'장비']);}
    if(o.kind==='room'&&o.wall!==false){for(var j=0;j<o.pts.length;j++)L.push([o.pts[j],o.pts[(j+1)%o.pts.length],'벽']);}
  });
  if(S.mdl.useDrw){
    var c0=eqCorners(self),cx=self.x,cy=self.y,R=mm2u(6000),minL=mm2u(400);
    (S.segs||[]).forEach(function(s){var p=s.p,n=p.length;if(n!==4)return;var x0=p[0],y0=p[1],x1=p[2],y1=p[3];
      if(Math.hypot(x1-x0,y1-y0)<minL)return;if(Math.min(x0,x1)>cx+R||Math.max(x0,x1)<cx-R||Math.min(y0,y1)>cy+R||Math.max(y0,y1)<cy-R)return;
      L.push([[x0,y0],[x1,y1],'도면 선'])});
  }
  return L;
}
function raySeg(ox,oy,dx,dy,a,b){
  var ex=b[0]-a[0],ey=b[1]-a[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-12)return null;
  var t=((a[0]-ox)*ey-(a[1]-oy)*ex)/den,u=((a[0]-ox)*dy-(a[1]-oy)*dx)/den;
  return t>1e-6&&u>=0&&u<=1?t:null;
}
function eqClear(it){
  var T=eqT(it.t),req=[it.cf!=null?it.cf:T[5],it.cb!=null?it.cb:T[6],it.cs!=null?it.cs:(T[7]||T[8]),it.cs!=null?it.cs:(T[7]||T[8])];
  var a=it.r*Math.PI/180,c=Math.cos(a),s=Math.sin(a),w=mm2u(it.w)/2,d=mm2u(it.d)/2;
  /* 면별: 법선(로컬), 면 위 점들 */
  var faces=[[0,1,'앞면'],[0,-1,'뒷면'],[-1,0,'왼쪽'],[1,0,'오른쪽']],obs=mdlObstacles(it),out=[];
  faces.forEach(function(f,fi){
    var best=Infinity,what='';
    for(var q=-0.45;q<=0.451;q+=0.15){
      var lx=f[0]?f[0]*w:q*2*w,ly=f[1]?f[1]*d:q*2*d,px=it.x+lx*c-ly*s,py=it.y+lx*s+ly*c,nx=f[0]*c-f[1]*s,ny=f[0]*s+f[1]*c;
      obs.forEach(function(o){var t=raySeg(px,py,nx,ny,o[0],o[1]);if(t!=null&&t<best){best=t;what=o[2]}});
    }
    var mm=best===Infinity?null:u2mm(best);
    out.push({face:f[2],req:req[fi],got:mm,what:what,ok:!req[fi]||mm==null||mm+1>=req[fi]});
  });
  return out;
}
/* 문: 경첩 a, 문짝 끝 b, 회전 방향 s(±1). 90° 부채꼴 안에 장비가 들어오면 간섭 */
function doorHit(dr){
  var a=dr.a,R=Math.hypot(dr.b[0]-a[0],dr.b[1]-a[1]),a0=Math.atan2(dr.b[1]-a[1],dr.b[0]-a[0]),hits=[];
  S.mdl.items.forEach(function(o){if(o.kind!=='eq')return;var c=eqCorners(o),pts=c.slice();for(var i=0;i<4;i++){pts.push([(c[i][0]+c[(i+1)%4][0])/2,(c[i][1]+c[(i+1)%4][1])/2])}pts.push([o.x,o.y]);
    if(pts.some(function(p){var r=Math.hypot(p[0]-a[0],p[1]-a[1]);if(r>R||r<1e-6)return false;var t=Math.atan2(p[1]-a[1],p[0]-a[0])-a0;t=(t*dr.s+4*Math.PI)%(2*Math.PI);return t<=Math.PI/2}))hits.push(eqT(o.t)[1]+(o.nm?' '+o.nm:''))});
  return hits;
}
/* ---------- 실 조도: 광속법(평균) + 점별 분포 ---------- */
function polyArea(P){var a=0;for(var i=0;i<P.length;i++){var p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2}
function polyPerim(P){var s=0;for(var i=0;i<P.length;i++){var p=P[i],q=P[(i+1)%P.length];s+=Math.hypot(q[0]-p[0],q[1]-p[1])}return s}
function inPoly(x,y,P){var c=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
/* 조명률 근사(직접형 LED, 반사율 천장 70%·벽 50%·바닥 20% 기준). 등기구 조명률표가 있으면 직접 입력 */
var UTAB=[[0.6,0.38],[0.8,0.45],[1,0.5],[1.25,0.55],[1.5,0.59],[2,0.64],[2.5,0.68],[3,0.7],[4,0.73],[5,0.75]];
function uLookup(K){if(K<=UTAB[0][0])return UTAB[0][1];for(var i=1;i<UTAB.length;i++){if(K<=UTAB[i][0]){var a=UTAB[i-1],b=UTAB[i];return a[1]+(b[1]-a[1])*(K-a[0])/(b[0]-a[0])}}return UTAB[UTAB.length-1][1]}
function roomFix(rm){return S.mdl.items.filter(function(o){return o.kind==='lum'&&inPoly(o.x,o.y,rm.pts)})}
function roomLux(rm){
  var A=polyArea(rm.pts)*Math.pow(S.mdl.k/1000,2),P=polyPerim(rm.pts)*S.mdl.k/1000;
  var H=(rm.h||2.7),wp=(rm.wp!=null?rm.wp:0.85),hm=Math.max(0.3,H-wp),K=2*A/(hm*P);
  var U=rm.u||uLookup(K),MF=rm.mf||0.8,fx=roomFix(rm),F=fx.reduce(function(s,o){return s+(o.lm||0)},0);
  var Eavg=A>0?F*U*MF/A:0;
  /* 점별: 직접광(코사인 배광, I0=F/π) 분포를 구해 평균이 광속법 값이 되도록 맞춘다(간접광 포함 근사) */
  var xs=rm.pts.map(function(p){return p[0]}),ys=rm.pts.map(function(p){return p[1]}),x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys);
  var step=Math.max((x1-x0),(y1-y0))/28,grid=[],sum=0,n=0;
  for(var gy=y0+step/2;gy<y1;gy+=step)for(var gx=x0+step/2;gx<x1;gx+=step){
    if(!inPoly(gx,gy,rm.pts))continue;var e=0;
    fx.forEach(function(o){var dx=(gx-o.x)*S.mdl.k/1000,dy=(gy-o.y)*S.mdl.k/1000,d2=dx*dx+dy*dy+hm*hm,d=Math.sqrt(d2);var lt=o.ies&&mdLx(o.ies);if(lt)e+=lxI(lt,Math.atan2(dy,dx),Math.acos(hm/d))*hm/(d2*d);else e+=(o.lm||0)/Math.PI*hm*hm/(d2*d2)});
    grid.push([gx,gy,e]);sum+=e;n++;
  }
  var f=n&&sum>0?Eavg/(sum/n):0,mn=Infinity,mx=0;
  grid.forEach(function(g){g[2]*=f;mn=Math.min(mn,g[2]);mx=Math.max(mx,g[2])});
  return {A:A,K:K,U:U,MF:MF,N:fx.length,F:F,Eavg:Eavg,min:n?mn:0,max:mx,grid:grid,step:step,uni:mn>0?mx/mn:Infinity};
}
/* 배광: 보관함 번호(문자) 또는 옛 저장본 {va,cd} */
function mdLx(v){if(typeof v==='string')return lxTb(v);if(!v||!v.va)return null;if(!v._t)Object.defineProperty(v,'_t',{value:lxMk({A:[0],G:v.va,I:[v.cd]},function(a,g){return [0,g]})});return v._t}
function luxCol(e){var t=Math.max(0,Math.min(1,e/(LUX_STD*2))),h=(1-t)*240;return 'hsla('+h+',85%,50%,0.45)'}
/* ---------- 그리기 ---------- */
function paintMdl(k){
  if(!S.mdl||!S.mdl.items)return;
  var lw=function(px){return Math.max(0.2,px/k)},fs=function(px){return px/k};
  ctx.save();
  S.mdl.items.forEach(function(it){
    var sel=S.mSel===it.id;
    if(it.kind==='room'){
      var R=S.mdl.k?roomLux(it):null;
      if(R&&S.mdl.showLux&&R.N){R.grid.forEach(function(g){ctx.fillStyle=luxCol(g[2]);ctx.fillRect(g[0]-R.step/2,g[1]-R.step/2,R.step,R.step)})}
      ctx.beginPath();it.pts.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.closePath();
      ctx.fillStyle='rgba(28,126,214,0.06)';ctx.fill();ctx.strokeStyle=sel?'#e8590c':'#1c7ed6';ctx.lineWidth=lw(sel?3:2);ctx.setLineDash([6/k,4/k]);ctx.stroke();ctx.setLineDash([]);
      var c=it.pts.reduce(function(a,p){return [a[0]+p[0]/it.pts.length,a[1]+p[1]/it.pts.length]},[0,0]);
      ctx.fillStyle='#1c7ed6';ctx.font='bold '+fs(12)+'px sans-serif';ctx.fillText((it.nm||'실')+(R?' '+R.A.toFixed(1)+'㎡'+(R.N?' · '+Math.round(R.Eavg)+' lx':''):''),c[0],c[1]);
    }else if(it.kind==='eq'&&S.mdl.k){
      var cl=eqClear(it),bad=cl.some(function(x){return !x.ok}),T=eqT(it.t);
      var z=eqCorners(it,[cl[0].req,cl[1].req,cl[2].req,cl[3].req]);
      ctx.beginPath();z.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.closePath();ctx.fillStyle=bad?'rgba(201,42,42,0.18)':'rgba(47,158,68,0.14)';ctx.fill();
      ctx.setLineDash([4/k,3/k]);ctx.strokeStyle=bad?'#c92a2a':'#2f9e44';ctx.lineWidth=lw(1.2);ctx.stroke();ctx.setLineDash([]);
      var b=eqCorners(it);ctx.beginPath();b.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.closePath();ctx.fillStyle=sel?'rgba(232,89,12,0.55)':'rgba(73,80,87,0.55)';ctx.fill();ctx.strokeStyle='#212529';ctx.lineWidth=lw(1.5);ctx.stroke();
      /* 앞면 표시 */
      ctx.beginPath();ctx.moveTo(b[2][0],b[2][1]);ctx.lineTo(b[3][0],b[3][1]);ctx.strokeStyle='#fab005';ctx.lineWidth=lw(3);ctx.stroke();
      ctx.fillStyle='#fff';ctx.font='bold '+fs(11)+'px sans-serif';ctx.fillText(it.nm||T[1],b[0][0]+2/k,(b[0][1]+b[2][1])/2);
      if(sel)cl.forEach(function(x,i){if(x.got==null)return;ctx.fillStyle=x.ok?'#2b8a3e':'#c92a2a';ctx.font='bold '+fs(11)+'px sans-serif';var p=[[ (b[2][0]+b[3][0])/2,(b[2][1]+b[3][1])/2 ],[(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2],[(b[0][0]+b[3][0])/2,(b[0][1]+b[3][1])/2],[(b[1][0]+b[2][0])/2,(b[1][1]+b[2][1])/2]][i];ctx.fillText(Math.round(x.got)+(x.req?'/'+x.req:''),p[0],p[1])});
    }else if(it.kind==='door'){
      var a=it.a,R2=Math.hypot(it.b[0]-a[0],it.b[1]-a[1]),a0=Math.atan2(it.b[1]-a[1],it.b[0]-a[0]),hit=doorHit(it).length;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.arc(a[0],a[1],R2,a0,a0+it.s*Math.PI/2,it.s<0);ctx.closePath();ctx.fillStyle=hit?'rgba(201,42,42,0.22)':'rgba(250,176,5,0.2)';ctx.fill();
      ctx.strokeStyle=hit?'#c92a2a':'#e67700';ctx.lineWidth=lw(sel?3:1.8);ctx.stroke();
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]+R2*Math.cos(a0+it.s*Math.PI/2),a[1]+R2*Math.sin(a0+it.s*Math.PI/2));ctx.lineWidth=lw(3);ctx.stroke();
      if(S.mdl.k){ctx.fillStyle=ctx.strokeStyle;ctx.font='bold '+fs(11)+'px sans-serif';ctx.fillText('문 '+Math.round(u2mm(R2)),a[0],a[1]-3/k)}
    }else if(it.kind==='tray'){
      ctx.beginPath();it.pts.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.lineCap='square';ctx.lineJoin='miter';
      ctx.strokeStyle=sel?'rgba(232,89,12,0.6)':'rgba(112,72,232,0.45)';ctx.lineWidth=Math.max(mm2u(it.w),lw(3));ctx.stroke();ctx.lineCap='butt';
      ctx.fillStyle='#7048e8';ctx.font='bold '+fs(11)+'px sans-serif';ctx.fillText('트레이 '+it.w+'×'+it.ht+' H='+it.z,it.pts[0][0],it.pts[0][1]-3/k);
    }else if(it.kind==='lum'){
      var r=Math.max(mm2u(300),lw(4));ctx.fillStyle=sel?'#e8590c':'#fab005';ctx.strokeStyle='#e67700';ctx.lineWidth=lw(1);ctx.fillRect(it.x-r,it.y-r,2*r,2*r);ctx.strokeRect(it.x-r,it.y-r,2*r,2*r);
    }else if(it.kind==='dim'){
      ctx.beginPath();ctx.moveTo(it.a[0],it.a[1]);ctx.lineTo(it.b[0],it.b[1]);ctx.strokeStyle='#d6336c';ctx.lineWidth=lw(2);ctx.stroke();
      ctx.fillStyle='#d6336c';ctx.font='bold '+fs(12)+'px sans-serif';ctx.fillText(S.mdl.k?fmtmm(u2mm(Math.hypot(it.b[0]-it.a[0],it.b[1]-it.a[1]))):'축척 없음',(it.a[0]+it.b[0])/2,(it.a[1]+it.b[1])/2-3/k);
    }
  });
  /* 찍는 중인 점 */
  if(S.mPend&&S.mPend.length){ctx.fillStyle='#d6336c';ctx.strokeStyle='#d6336c';ctx.lineWidth=lw(1.5);ctx.beginPath();S.mPend.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.stroke();S.mPend.forEach(function(p){ctx.beginPath();ctx.arc(p[0],p[1],lw(4),0,7);ctx.fill()})}
  ctx.restore();
}
/* ---------- 도면에서 트레이 규격 글자 읽기(탭한 곳 근처 'W600×H100', '600×100' 등) ---------- */
function trayTextNear(x,y){
  var best=null,bd=1e9;(S.texts||[]).forEach(function(t){var m=t.s.replace(/\s+/g,'').match(/(?:W)?(\d{3,4})[x×X*](?:H)?(\d{2,3})/);if(!m)return;var d=Math.hypot(t.x-x,t.y-y);if(d<bd){bd=d;best={w:+m[1],h:+m[2]}}});
  return bd<mm2u(8000)?best:null;
}
function trayHeightNear(x,y){
  var best=null,bd=1e9;(S.texts||[]).forEach(function(t){var m=t.s.replace(/\s+/g,'').match(/(?:H|EL|FL\+?)[=:]?\+?(\d{3,5})/i);if(!m)return;var d=Math.hypot(t.x-x,t.y-y);if(d<bd){bd=d;best=+m[1]}});
  return bd<mm2u(8000)?best:null;
}
/* ---------- 탭 처리 ---------- */
function mdlTap(pt){
  var tool=S.mTool||'pick',P=[pt.x,pt.y];
  if(tool==='pick'){S.mSel=mdlPick(pt);renderMdlPanel();draw();return}
  if(!S.mdl.k&&tool!=='cal'){toast('먼저 축척을 맞춰 주세요(‘축척 맞추기’).',4000);return}
  if(tool==='cal'||tool==='dim'||tool==='door'){
    S.mPend.push(P);
    if(S.mPend.length===2){var a=S.mPend[0],b=S.mPend[1];S.mPend=[];
      if(tool==='cal'){var v=parseFloat(prompt('두 점 사이 실제 길이(mm)를 입력하세요 (예: 문 폭 900, 기둥 간격 8100)',''));if(v>0){S.mdl.k=v/Math.hypot(b[0]-a[0],b[1]-a[1]);S.mdl.ks='두 점 보정 ('+v+' mm)';mdlSave();toast('축척을 맞췄어요: 1 mm = '+(1/S.mdl.k).toFixed(4)+' 도면 단위')}}
      else if(tool==='dim')mdlNew('dim',{a:a,b:b});
      else mdlNew('door',{a:a,b:b,s:1});
    }
  }else if(tool==='room'||tool==='tray'){
    if(S.mPend.length>=3&&Math.hypot(P[0]-S.mPend[0][0],P[1]-S.mPend[0][1])*S.view.z<14&&tool==='room'){mdlFinish();return}
    S.mPend.push(P);
  }else if(tool==='eq'){
    var T=eqT(S.mEqT||'lv');mdlNew('eq',{t:T[0],x:pt.x,y:pt.y,r:0,w:T[2],d:T[3],h:T[4],nm:''});
  }else if(tool==='lum'){
    mdlNew('lum',S.mIes&&lxLib()[S.mIes]?{x:pt.x,y:pt.y,lm:lxLib()[S.mIes].lm,ies:S.mIes}:{x:pt.x,y:pt.y,lm:S.mLm||4000});
  }
  renderMdlPanel();draw();
}
function mdlFinish(){
  var tool=S.mTool,P=S.mPend;S.mPend=[];
  if(tool==='room'&&P.length>=3){var n=S.mdl.items.filter(function(o){return o.kind==='room'}).length+1;mdlNew('room',{pts:P,nm:'실 '+n,h:2.7,wp:0.85,mf:0.8,wall:true})}
  else if(tool==='tray'&&P.length>=2){var sp=trayTextNear(P[0][0],P[0][1])||{w:300,h:100},z=trayHeightNear(P[0][0],P[0][1]);mdlNew('tray',{pts:P,w:sp.w,ht:sp.h,z:z||2700});if(trayTextNear(P[0][0],P[0][1]))toast('도면 글자에서 트레이 규격 '+sp.w+'×'+sp.h+'을 읽었어요. 다르면 고쳐 주세요.',4000)}
  else if(P.length)toast(tool==='room'?'점을 3개 이상 찍어 주세요.':'점을 2개 이상 찍어 주세요.');
  renderMdlPanel();draw();
}
function mdlPick(pt){
  var best=null,bd=1e9,its=S.mdl.items;
  for(var i=its.length-1;i>=0;i--){var o=its[i],d=1e9;
    if(o.kind==='eq'&&S.mdl.k){if(inPoly(pt.x,pt.y,eqCorners(o)))d=0}
    else if(o.kind==='lum'||o.kind==='eq')d=Math.hypot(o.x-pt.x,o.y-pt.y);
    else if(o.kind==='door')d=Math.hypot(o.a[0]-pt.x,o.a[1]-pt.y);
    else if(o.kind==='dim')d=Math.hypot((o.a[0]+o.b[0])/2-pt.x,(o.a[1]+o.b[1])/2-pt.y);
    else if(o.kind==='tray'){o.pts.forEach(function(p){d=Math.min(d,Math.hypot(p[0]-pt.x,p[1]-pt.y))})}
    else if(o.kind==='room'){if(inPoly(pt.x,pt.y,o.pts))d=30/S.view.z}
    if(d<bd){bd=d;best=o}
  }
  return best&&bd*S.view.z<30?best.id:null;
}
/* 선택한 장비는 끌어서 옮긴다 */
function mdlDragStart(pt){if(S.mTool!=='pick'||!S.mSel)return false;var o=mdlItem(S.mSel);if(!o)return false;
  if((o.kind==='eq'&&S.mdl.k&&inPoly(pt.x,pt.y,eqCorners(o)))||(o.kind==='lum'&&Math.hypot(o.x-pt.x,o.y-pt.y)*S.view.z<20)){S.mDrag={o:o,dx:o.x-pt.x,dy:o.y-pt.y};return true}return false}
function mdlDragMove(pt){var d=S.mDrag;if(!d)return;d.o.x=pt.x+d.dx;d.o.y=pt.y+d.dy;draw()}
function mdlDragEnd(){if(S.mDrag){S.mDrag=null;mdlSave();renderMdlPanel()}}
/* ---------- 패널 ---------- */
var MDL_TOOLS=[['pick','선택·이동'],['cal','축척 맞추기'],['dim','거리 재기'],['room','⬛ 실 그리기'],['eq','장비 놓기'],['door','문'],['tray','〓 트레이'],['lum','등기구']];
var MDL_HINT={pick:'모델을 눌러 고르고, 장비·등기구는 끌어서 옮겨요.',cal:'길이를 아는 두 점(문 폭, 기둥 간격 등)을 차례로 찍은 뒤 실제 길이를 넣어요.',dim:'두 점을 찍으면 실제 거리가 표시돼요.',room:'실 모서리를 차례로 찍고 첫 점을 다시 누르거나 ‘완료’를 눌러요. 벽으로 써서 이격을 재요.',eq:'장비 종류를 고르고 놓을 곳을 눌러요. 노란 선이 앞면이에요.',door:'경첩 쪽 점, 문짝 끝 점을 차례로 찍어요. 열리는 방향은 ‘방향 바꾸기’로.',tray:'트레이 중심선 꺾이는 점을 차례로 찍고 ‘완료’를 눌러요. 근처 도면 글자에서 규격을 읽어요.',lum:'등기구 위치를 눌러 놓아요. 실 안의 자동 집계 등기구는 실 속성에서 한 번에 가져올 수 있어요.'};
function renderMdlPanel(){
  var box=$('mdlPanel');if(!box)return;
  box.hidden=S.mode!=='mdl';if(box.hidden)return;
  if(!S.mdl)mdlLoad();
  var M=S.mdl,tool=S.mTool||'pick',h='<h2>검토 모델링</h2>';
  h+='<div class="mini">축척: '+(M.k?'<b>'+esc(M.ks||'')+'</b>':'<b style="color:#c92a2a">없음 — 축척 맞추기를 먼저</b>')+'</div>';
  h+='<div class="chips" style="margin:6px 0">'+MDL_TOOLS.map(function(t){return '<button type="button" class="chip" data-mt="'+t[0]+'" aria-pressed="'+(tool===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>';
  h+='<div class="mini">'+MDL_HINT[tool]+'</div>';
  if(tool==='eq')h+='<select id="mEqT" style="width:100%;margin-top:6px;min-height:38px">'+EQ_TYPES.map(function(t){return '<option value="'+t[0]+'"'+((S.mEqT||'lv')===t[0]?' selected':'')+'>'+t[1]+' '+t[2]+'×'+t[3]+(t[5]?' · 앞 '+t[5]+'/뒤 '+t[6]+'/옆 '+(t[7]||t[8]):'')+'</option>'}).join('')+'</select>';
  if(tool==='lum')h+='<label class="mini">등기구 광속(lm) <input id="mLm" inputmode="numeric" value="'+(S.mLm||4000)+'" style="width:90px"></label> <label class="mini">배광 <select id="mIes">'+lxOpts(S.mIes)+'</select></label>';
  if(tool==='room'||tool==='tray'||S.mPend.length)h+='<div class="g3" style="margin-top:6px"><button type="button" id="mDone" class="primary">완료</button><button type="button" id="mUndo">점 하나 지우기</button><button type="button" id="mCancel">취소</button></div>';
  /* 선택한 것의 속성 */
  var o=S.mSel&&mdlItem(S.mSel);
  if(o)h+='<div class="fl-tool">'+mdlProps(o)+'</div>';
  /* 요약 */
  var eqs=M.items.filter(function(x){return x.kind==='eq'}),bad=M.k?eqs.filter(function(x){return eqClear(x).some(function(c){return !c.ok})}):[];
  var doors=M.items.filter(function(x){return x.kind==='door'}),dbad=doors.filter(function(x){return doorHit(x).length});
  var rooms=M.items.filter(function(x){return x.kind==='room'});
  h+='<div class="fl-tool"><h3>검토 결과</h3>';
  h+='<div class="mini">장비 '+eqs.length+'대 · 이격 부족 <b style="color:'+(bad.length?'#c92a2a':'#2b8a3e')+'">'+bad.length+'</b> · 문 '+doors.length+'개 · 회전반경 간섭 <b style="color:'+(dbad.length?'#c92a2a':'#2b8a3e')+'">'+dbad.length+'</b></div>';
  if(M.k)rooms.forEach(function(rm){var R=roomLux(rm);h+='<div class="mini">'+esc(rm.nm)+': '+R.A.toFixed(1)+'㎡ · 등기구 '+R.N+'개'+(R.N?' · 평균 <b style="color:'+(R.Eavg>=LUX_STD?'#2b8a3e':'#c92a2a')+'">'+Math.round(R.Eavg)+' lx</b> · 최대/최소 '+(isFinite(R.uni)?R.uni.toFixed(1):'-')+(isFinite(R.uni)&&R.uni>3?' <b style="color:#c92a2a">(3 초과)</b>':''):'')+'</div>'});
  h+='<label class="mini" style="display:block;margin-top:6px"><input type="checkbox" id="mDrw"'+(M.useDrw?' checked':'')+'> 도면의 긴 선(벽)도 장애물로 보기</label>';
  h+='<label class="mini" style="display:block"><input type="checkbox" id="mLux"'+(M.showLux?' checked':'')+'> 조도 분포 색으로 보기(파랑 어두움 → 빨강 밝음)</label>';
  h+='<div class="g3" style="margin-top:8px"><button type="button" id="m3d" class="primary">3D로 보기</button><button type="button" id="mCopy">결과 복사</button><button type="button" id="mClr">이 쪽 모델 지우기</button></div>';
  h+='<div class="chips" style="margin-top:6px">'+refChip('L:kds321011:4.1.5')+refChip('L:man:2.2.4 가')+refChip('L:sch:별표 2')+refChip('K:232.41')+'</div></div>';
  box.innerHTML=h;
  bindStudy(box);
  box.querySelectorAll('[data-mt]').forEach(function(b){b.addEventListener('click',function(){S.mTool=b.dataset.mt;S.mPend=[];renderMdlPanel();draw()})});
  var et=$('mEqT');if(et)et.addEventListener('change',function(){S.mEqT=et.value});
  var lm=$('mLm');if(lm)lm.addEventListener('change',function(){S.mLm=+lm.value||4000});
  var mi=$('mIes');if(mi)mi.addEventListener('change',function(){if(mi.value!=='+'){S.mIes=mi.value;renderMdlPanel();return}pickFile(innerWidth<900?'':'.ies,.ldt,.zip,.gldf',async function(F){var r=await lxTake(F);if(r.L.length)S.mIes=r.L[0];else toast(r.e||'배광 파일을 읽지 못했어요.',5000);renderMdlPanel()},{many:1})});
  if($('mDone')){$('mDone').addEventListener('click',mdlFinish);$('mUndo').addEventListener('click',function(){S.mPend.pop();renderMdlPanel();draw()});$('mCancel').addEventListener('click',function(){S.mPend=[];renderMdlPanel();draw()})}
  $('mDrw').addEventListener('change',function(){M.useDrw=$('mDrw').checked;mdlSave();renderMdlPanel();draw()});
  $('mLux').addEventListener('change',function(){M.showLux=$('mLux').checked;mdlSave();draw()});
  $('m3d').addEventListener('click',open3D);
  $('mCopy').addEventListener('click',mdlCopy);
  $('mClr').addEventListener('click',function(){if(!confirm('이 쪽에 그린 모델을 모두 지울까요?'))return;M.items=[];S.mSel=null;mdlSave();renderMdlPanel();draw()});
  box.querySelectorAll('[data-mp]').forEach(function(el){el.addEventListener('change',function(){var it=mdlItem(S.mSel);if(!it)return;var f=el.dataset.mp,v=el.type==='checkbox'?el.checked:el.value;
    if(['w','d','h','r','z','ht','lm','cf','cb','cs','wp','mf','u'].indexOf(f)>=0)v=v===''?null:parseFloat(v);
    if(f==='t'){var T=eqT(v);it.w=T[2];it.d=T[3];it.h=T[4];it.cf=it.cb=it.cs=null}
    it[f]=v;mdlSave();renderMdlPanel();draw()})});
  box.querySelectorAll('[data-ma]').forEach(function(b){b.addEventListener('click',function(){var it=mdlItem(S.mSel);if(!it)return;var a=b.dataset.ma;
    if(a==='rot'){it.r=((it.r||0)+90)%360}else if(a==='flip'){it.s=-it.s}else if(a==='del'){S.mdl.items=S.mdl.items.filter(function(x){return x!==it});S.mSel=null}
    else if(a==='imp'){mdlImportFix(it)}else if(a==='ies'){if(!S.mIes||!lxLib()[S.mIes]){toast('등기구 도구에서 배광 파일을 먼저 골라 주세요.');return}roomFix(it).forEach(function(f){f.ies=S.mIes;f.lm=lxLib()[S.mIes].lm})}else if(a==='lmall'){var v=parseFloat(prompt('이 실 등기구의 광속(lm)을 모두 같은 값으로',''));if(v>0)roomFix(it).forEach(function(f){f.lm=v})}
    mdlSave();renderMdlPanel();draw()})});
}
function numIn(f,v,lab,w){return '<label class="mini mp">'+lab+' <input data-mp="'+f+'" inputmode="decimal" value="'+(v==null?'':v)+'" style="width:'+(w||70)+'px"></label>'}
function mdlProps(o){
  var h='';
  if(o.kind==='eq'){var T=eqT(o.t),cl=S.mdl.k?eqClear(o):[];
    h+='<h3>장비</h3><select data-mp="t" style="width:100%;min-height:36px">'+EQ_TYPES.map(function(t){return '<option value="'+t[0]+'"'+(o.t===t[0]?' selected':'')+'>'+t[1]+'</option>'}).join('')+'</select>';
    h+='<div>'+'<label class="mini mp">이름 <input data-mp="nm" value="'+esc(o.nm||'')+'" style="width:90px"></label>'+numIn('w',o.w,'가로')+numIn('d',o.d,'깊이')+numIn('h',o.h,'높이')+'</div>';
    h+='<div class="mini">필요 이격(mm, 비우면 기준값): </div><div>'+numIn('cf',o.cf,'앞 '+T[5])+numIn('cb',o.cb,'뒤 '+T[6])+numIn('cs',o.cs,'옆 '+(T[7]||T[8]))+'</div>';
    h+='<table class="sum"><tr><th>면</th><th class="n">필요</th><th class="n">확보</th><th>판정</th></tr>'+cl.map(function(c){return '<tr><td>'+c.face+'</td><td class="n">'+(c.req||'-')+'</td><td class="n">'+(c.got==null?'막힘 없음':Math.round(c.got))+'</td><td style="color:'+(c.ok?'#2b8a3e':'#c92a2a')+'">'+(c.ok?'적합':'부족'+(c.what?' ('+c.what+')':''))+'</td></tr>'}).join('')+'</table>';
    if(o.t==='iv')h+='<div class="mini">일체형 배전반은 변압기 교체를 위해 뒷면 2,000mm 이상(매뉴얼 2.2.4 가).</div>';
    h+='<div class="g3" style="margin-top:6px"><button type="button" data-ma="rot">↻ 90° 돌리기</button><button type="button" data-ma="del">지우기</button></div>';
  }else if(o.kind==='room'){var R=S.mdl.k?roomLux(o):null;
    h+='<h3>⬛ 실</h3><div><label class="mini mp">이름 <input data-mp="nm" value="'+esc(o.nm||'')+'" style="width:90px"></label>'+numIn('h',o.h,'천장고 m')+numIn('wp',o.wp,'작업면 m')+numIn('mf',o.mf,'보수율')+numIn('u',o.u,'조명률(비우면 근사)',60)+'</div>';
    h+='<label class="mini"><input type="checkbox" data-mp="wall"'+(o.wall!==false?' checked':'')+'> 이 실 경계를 벽(장애물)으로</label>';
    if(R)h+='<div class="mini" style="margin-top:4px">면적 '+R.A.toFixed(2)+'㎡ · 실지수 '+R.K.toFixed(2)+' · 조명률 '+R.U.toFixed(2)+(o.u?'':'(근사)')+' · 보수율 '+R.MF+' · 등기구 '+R.N+'개 합계 '+Math.round(R.F).toLocaleString()+' lm</div>'+
      (R.N?'<div style="margin-top:4px"><b>평균 '+Math.round(R.Eavg)+' lx</b> · 최소 '+Math.round(R.min)+' · 최대 '+Math.round(R.max)+' · 최대/최소 '+(isFinite(R.uni)?R.uni.toFixed(2):'-')+'</div><div class="mini" style="color:'+(R.Eavg>=LUX_STD&&R.uni<=3?'#2b8a3e':'#c92a2a')+'">학교보건법 시행규칙 별표 2(교실): 책상면 300 lx 이상, 최대:최소 3:1 이하 → '+(R.Eavg>=LUX_STD?'평균 적합':'평균 부족')+' / '+(R.uni<=3?'균제 적합':'균제 부적합')+'</div><div class="mini">평균은 광속법(E=N·F·U·M/A), 분포는 점광원 계산(IES를 적용한 등기구는 실제 배광, 아니면 코사인 배광)을 평균에 맞춘 근사예요. 기구 배광(IES)·조명률표가 있으면 조명률을 직접 넣으세요.</div>':'<div class="mini">등기구가 없어요. ‘등기구 가져오기’나 등기구 도구로 놓아 주세요.</div>');
    h+='<div class="g3" style="margin-top:6px"><button type="button" data-ma="imp">자동 집계 등기구 가져오기</button><button type="button" data-ma="lmall">광속 한 번에</button><button type="button" data-ma="ies">IES 배광 적용</button><button type="button" data-ma="del">지우기</button></div>';
  }else if(o.kind==='door'){var hs=doorHit(o);
    h+='<h3>문</h3><div class="mini">문 폭 '+(S.mdl.k?Math.round(u2mm(Math.hypot(o.b[0]-o.a[0],o.b[1]-o.a[1])))+' mm':'-')+' · '+(hs.length?'<b style="color:#c92a2a">회전반경 안에 '+esc(hs.join(', '))+'</b>':'<span style="color:#2b8a3e">회전반경 간섭 없음</span>')+'</div>';
    h+='<div class="mini">전기실 출입문은 갑종방화문으로 비상구 방향 개폐, 문턱 없이(매뉴얼 2.2.4 가). 장비 반입 폭도 함께 확인하세요.</div>';
    h+='<div class="g3" style="margin-top:6px"><button type="button" data-ma="flip">방향 바꾸기</button><button type="button" data-ma="del">지우기</button></div>';
  }else if(o.kind==='tray'){var Ln=0;for(var i=1;i<o.pts.length;i++)Ln+=Math.hypot(o.pts[i][0]-o.pts[i-1][0],o.pts[i][1]-o.pts[i-1][1]);
    h+='<h3>〓 케이블트레이</h3><div>'+numIn('w',o.w,'폭 mm')+numIn('ht',o.ht,'측판 높이 mm')+numIn('z',o.z,'설치 높이(바닥) mm',80)+'</div><div class="mini">길이 '+fmtmm(u2mm(Ln))+' · 3D에서 장비·다른 트레이와 높이 간섭을 봐요. 케이블 점유율은 간선표 탭의 트레이 검토(KEC 232.41)에서.</div>';
    h+='<div class="g3" style="margin-top:6px"><button type="button" data-ma="del">지우기</button></div>';
  }else if(o.kind==='lum'){h+='<h3>등기구</h3><div>'+numIn('lm',o.lm,'광속 lm')+'</div><div class="g3" style="margin-top:6px"><button type="button" data-ma="del">지우기</button></div>'}
  else if(o.kind==='dim'){h+='<h3>치수</h3><div class="mini">'+(S.mdl.k?fmtmm(u2mm(Math.hypot(o.b[0]-o.a[0],o.b[1]-o.a[1]))):'')+'</div><div class="g3" style="margin-top:6px"><button type="button" data-ma="del">지우기</button></div>'}
  return h;
}
function mdlImportFix(rm){
  var n=0,ask={};
  (S.groups||[]).forEach(function(g){(g.hits||[]).concat(g.manual||[]).forEach(function(p){if(p.off||!inPoly(p.x,p.y,rm.pts))return;if(S.mdl.items.some(function(o){return o.kind==='lum'&&Math.hypot(o.x-p.x,o.y-p.y)<1}))return;
    if(ask[g.type]==null){var w=wNum(g.desc||'')||0,v=parseFloat(prompt((g.type||'')+'형 '+(g.desc||'')+' 광속(lm)?'+(w?' (LED '+w+'W, 효율 130 lm/W 가정이면 '+Math.round(w*130)+')':''),w?String(Math.round(w*130)):'4000'));ask[g.type]=v>0?v:0}
    if(!ask[g.type])return;S.mdl.items.push({id:Date.now()+Math.random(),kind:'lum',x:p.x,y:p.y,lm:ask[g.type],src:g.type});n++})});
  toast(n?'등기구 '+n+'개를 가져왔어요.':'이 실 안에 자동 집계된 등기구가 없어요.');
}
function mdlCopy(){
  var M=S.mdl,L=['['+(S.pageName||S.pageNum+'쪽')+'] 검토 모델링 · 축척 '+(M.ks||'-')];
  M.items.forEach(function(o){
    if(o.kind==='eq'&&M.k){L.push('장비 '+(o.nm||eqT(o.t)[1])+' '+o.w+'×'+o.d+' : '+eqClear(o).map(function(c){return c.face+' '+(c.got==null?'막힘없음':Math.round(c.got))+'/'+(c.req||'-')+(c.ok?'':' 부족')}).join(', '))}
    if(o.kind==='door'){var hs=doorHit(o);L.push('문 '+Math.round(u2mm(Math.hypot(o.b[0]-o.a[0],o.b[1]-o.a[1])))+'mm : '+(hs.length?'회전반경 간섭 '+hs.join(', '):'간섭 없음'))}
    if(o.kind==='room'&&M.k){var R=roomLux(o);L.push(o.nm+' '+R.A.toFixed(1)+'㎡ 등기구 '+R.N+' 평균 '+Math.round(R.Eavg)+'lx 최소 '+Math.round(R.min)+' 최대 '+Math.round(R.max)+' 최대/최소 '+(isFinite(R.uni)?R.uni.toFixed(2):'-')+' (기준 300lx 이상, 3:1 이하)')}
    if(o.kind==='tray'){L.push('트레이 '+o.w+'×'+o.ht+' H='+o.z)}
  });
  copyText(L.join('\n'));
}
/* ===================== 3D 보기 (three.js) ===================== */
var THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
function loadThree(){return window.THREE?Promise.resolve():new Promise(function(ok,no){var s=document.createElement('script');s.src=THREE_URL;s.onload=ok;s.onerror=function(){no(new Error('3D 라이브러리를 불러오지 못했어요(인터넷 연결 필요).'))};document.head.appendChild(s)})}
function box3(o){/* 축정렬 근사 상자 [x0,y0,z0,x1,y1,z1] (m) */
  var k=S.mdl.k/1000;
  if(o.kind==='eq'){var c=eqCorners(o),xs=c.map(function(p){return p[0]*k}),ys=c.map(function(p){return p[1]*k});return [Math.min.apply(0,xs),Math.min.apply(0,ys),0,Math.max.apply(0,xs),Math.max.apply(0,ys),o.h/1000]}
  return null;
}
function trayBoxes(o){var k=S.mdl.k/1000,out=[],w=o.w/2000;for(var i=1;i<o.pts.length;i++){var a=o.pts[i-1],b=o.pts[i];out.push([Math.min(a[0],b[0])*k-w,Math.min(a[1],b[1])*k-w,o.z/1000,Math.max(a[0],b[0])*k+w,Math.max(a[1],b[1])*k+w,(o.z+o.ht)/1000])}return out}
function boxHit(a,b){return a[0]<b[3]&&b[0]<a[3]&&a[1]<b[4]&&b[1]<a[4]&&a[2]<b[5]&&b[2]<a[5]}
function clash3(){
  var B=[];S.mdl.items.forEach(function(o){if(o.kind==='eq')B.push({o:o,b:box3(o),n:o.nm||eqT(o.t)[1]});if(o.kind==='tray')trayBoxes(o).forEach(function(b){B.push({o:o,b:b,n:'트레이 '+o.w+'×'+o.ht})})});
  var hits=[];for(var i=0;i<B.length;i++)for(var j=i+1;j<B.length;j++){if(B[i].o===B[j].o)continue;if(boxHit(B[i].b,B[j].b))hits.push([B[i],B[j]])}
  /* 천장고보다 높은 트레이 */
  S.mdl.items.forEach(function(rm){if(rm.kind!=='room')return;S.mdl.items.forEach(function(t){if(t.kind==='tray'&&inPoly(t.pts[0][0],t.pts[0][1],rm.pts)&&(t.z+t.ht)/1000>(rm.h||2.7))hits.push([{o:t,n:'트레이 '+t.w+'×'+t.ht},{o:rm,n:rm.nm+' 천장(H '+(rm.h||2.7)+'m)'}])})});
  return hits;
}
async function open3D(){
  if(!S.mdl.k){toast('먼저 축척을 맞춰 주세요.');return}
  if(!S.mdl.items.length){toast('먼저 실·장비·트레이를 그려 주세요.');return}
  if(document.querySelector('.m3d'))return;try{await loadThree()}catch(e){toast(e.message,5000);return}
  if(document.querySelector('.m3d'))return;var ov=document.createElement('div');ov.className='m3d';ov.innerHTML='<div class="m3dbar"><b>3D 검토</b><span class="mini" id="m3dInfo"></span><button type="button" id="m3dClose">닫기</button></div><div id="m3dBox"></div><div class="mini m3dhelp">한 손가락 끌기: 돌리기 · 두 손가락/휠: 확대 · 빨간색: 높이 간섭</div>';
  document.body.appendChild(ov);var R=null;function close(){if(!ov.parentNode)return;try{if(R){R.dispose();if(R.forceContextLoss)R.forceContextLoss()}}catch(e){}ov.remove();S.m3dClose=null}
  $('m3dClose').addEventListener('click',close);S.m3dClose=close;
  var T=THREE,host=$('m3dBox'),W=host.clientWidth,H=host.clientHeight,k=S.mdl.k/1000;
  R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.setSize(W,H);host.appendChild(R.domElement);
  var sc=new T.Scene();sc.background=new T.Color(0xf1f3f5);
  var cam=new T.PerspectiveCamera(45,W/H,0.05,2000);
  sc.add(new T.HemisphereLight(0xffffff,0x888888,0.9));var dl=new T.DirectionalLight(0xffffff,0.6);dl.position.set(10,20,10);sc.add(dl);
  var hits=clash3(),bad=new Set();hits.forEach(function(h){bad.add(h[0].o);bad.add(h[1].o)});
  var xs=[],ys=[];
  function add(geo,col,x,y,z,op){var m=new T.Mesh(geo,new T.MeshLambertMaterial({color:col,transparent:op<1,opacity:op}));m.position.set(x,z,y);sc.add(m);return m}
  S.mdl.items.forEach(function(o){
    if(o.kind==='room'){var h=o.h||2.7,P=o.pts;
      var sh=new T.Shape();P.forEach(function(p,i){i?sh.lineTo(p[0]*k,p[1]*k):sh.moveTo(p[0]*k,p[1]*k)});
      var fl=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshLambertMaterial({color:0xdee2e6,side:T.DoubleSide}));fl.rotation.x=Math.PI/2;sc.add(fl);
      for(var i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1])*k;var w=add(new T.BoxGeometry(L,h,0.05),0xadb5bd,(a[0]+b[0])/2*k,(a[1]+b[1])/2*k,h/2,0.25);w.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);xs.push(a[0]*k);ys.push(a[1]*k)}
      var cg=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color:0x74c0fc,transparent:true,opacity:0.08,side:T.DoubleSide}));cg.rotation.x=Math.PI/2;cg.position.y=h;sc.add(cg);
    }else if(o.kind==='eq'){var m=add(new T.BoxGeometry(o.w/1000,o.h/1000,o.d/1000),bad.has(o)?0xe03131:0x495057,o.x*k,o.y*k,o.h/2000,1);m.rotation.y=-o.r*Math.PI/180;xs.push(o.x*k);ys.push(o.y*k);
      var cl=eqClear(o),z=eqCorners(o,[cl[0].req,cl[1].req,cl[2].req,cl[3].req]),sh2=new T.Shape();z.forEach(function(p,i){i?sh2.lineTo(p[0]*k,p[1]*k):sh2.moveTo(p[0]*k,p[1]*k)});
      var zm=new T.Mesh(new T.ShapeGeometry(sh2),new T.MeshBasicMaterial({color:cl.some(function(c){return !c.ok})?0xff8787:0x8ce99a,transparent:true,opacity:0.45,side:T.DoubleSide}));zm.rotation.x=Math.PI/2;zm.position.y=0.01;sc.add(zm);
    }else if(o.kind==='tray'){for(var j=1;j<o.pts.length;j++){var a2=o.pts[j-1],b2=o.pts[j],L2=Math.hypot(b2[0]-a2[0],b2[1]-a2[1])*k+o.w/1000;var tm=add(new T.BoxGeometry(L2,o.ht/1000,o.w/1000),bad.has(o)?0xe03131:0x7048e8,(a2[0]+b2[0])/2*k,(a2[1]+b2[1])/2*k,(o.z+o.ht/2)/1000,0.85);tm.rotation.y=-Math.atan2(b2[1]-a2[1],b2[0]-a2[0]);xs.push(a2[0]*k);ys.push(a2[1]*k)}}
    else if(o.kind==='lum'){var rm=S.mdl.items.filter(function(r){return r.kind==='room'&&inPoly(o.x,o.y,r.pts)})[0];add(new T.BoxGeometry(0.6,0.05,0.6),0xffd43b,o.x*k,o.y*k,(rm?rm.h||2.7:2.7)-0.03,1)}
    else if(o.kind==='door'){var R2=Math.hypot(o.b[0]-o.a[0],o.b[1]-o.a[1])*k,a0=Math.atan2(o.b[1]-o.a[1],o.b[0]-o.a[0]);var ring=new T.Mesh(new T.CircleGeometry(R2,24,0,Math.PI/2),new T.MeshBasicMaterial({color:doorHit(o).length?0xff6b6b:0xffc078,transparent:true,opacity:0.5,side:T.DoubleSide}));ring.rotation.x=Math.PI/2;ring.rotation.z=o.s>0?a0:a0-Math.PI/2;ring.position.set(o.a[0]*k,0.02,o.a[1]*k);sc.add(ring)}
  });
  var cx=xs.length?(Math.min.apply(0,xs)+Math.max.apply(0,xs))/2:0,cy=ys.length?(Math.min.apply(0,ys)+Math.max.apply(0,ys))/2:0,span=xs.length?Math.max(4,Math.max.apply(0,xs)-Math.min.apply(0,xs),Math.max.apply(0,ys)-Math.min.apply(0,ys)):10;
  var th=0.8,ph=0.85,dist=span*2.1;
  function place(){cam.position.set(cx+dist*Math.cos(ph)*Math.cos(th),dist*Math.sin(ph),cy+dist*Math.cos(ph)*Math.sin(th));cam.lookAt(cx,0.8,cy);R.render(sc,cam)}
  place();
  $('m3dInfo').textContent=hits.length?' 높이 간섭 '+hits.length+'건: '+hits.slice(0,3).map(function(h){return h[0].n+' ↔ '+h[1].n}).join(', '):' 높이 간섭 없음';
  var P={},pd=null;var el=R.domElement;el.style.touchAction='none';
  el.addEventListener('pointerdown',function(e){el.setPointerCapture(e.pointerId);P[e.pointerId]=[e.clientX,e.clientY];var id=Object.keys(P);if(id.length===2)pd={d:Math.hypot(P[id[0]][0]-P[id[1]][0],P[id[0]][1]-P[id[1]][1]),dist:dist}});
  el.addEventListener('pointermove',function(e){if(!P[e.pointerId])return;var o=P[e.pointerId],id=Object.keys(P);if(id.length===2&&pd){P[e.pointerId]=[e.clientX,e.clientY];var d=Math.hypot(P[id[0]][0]-P[id[1]][0],P[id[0]][1]-P[id[1]][1]);dist=Math.max(1,pd.dist*pd.d/d);place();return}
    th+=(e.clientX-o[0])*0.01;ph=Math.max(0.1,Math.min(1.5,ph+(e.clientY-o[1])*0.01));P[e.pointerId]=[e.clientX,e.clientY];place()});
  function up(e){delete P[e.pointerId];if(Object.keys(P).length<2)pd=null}
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',function(e){e.preventDefault();dist=Math.max(1,dist*(e.deltaY>0?1.15:0.87));place()},{passive:false});
}

