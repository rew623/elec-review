/* CAD 판독 작업자(Web Worker): 큰 DWG·DXF를 화면이 멈추지 않게 따로 읽는다. index.html의 openCad가 부른다.
   판독기: @mlightcad/libredwg-web 0.9.4 (WebAssembly, GPL-3.0)
   v11.1: 선을 객체가 아니라 숫자 배열(pts·off·lay·col)로 모음 → 메모리 1/6, 300만 선까지. 레이어·색·채움(tri)·글자 맞춤·블록 크기도 같이 보냄. */
const BASE='https://cdn.jsdelivr.net/npm/@mlightcad/libredwg-web@0.9.4';
let M=null,LIB=null;
function say(step,pct){postMessage({type:'step',step:step,pct:pct})}
var CP1252={0x20ac:0x80,0x201a:0x82,0x192:0x83,0x201e:0x84,0x2026:0x85,0x2020:0x86,0x2021:0x87,0x2c6:0x88,0x2030:0x89,0x160:0x8a,0x2039:0x8b,0x152:0x8c,0x17d:0x8e,0x2018:0x91,0x2019:0x92,0x201c:0x93,0x201d:0x94,0x2022:0x95,0x2013:0x96,0x2014:0x97,0x2dc:0x98,0x2122:0x99,0x161:0x9a,0x203a:0x9b,0x153:0x9c,0x17e:0x9e,0x178:0x9f};
var _tdU=new TextDecoder('utf-8',{fatal:true}),_tdK=null;try{_tdK=new TextDecoder('euc-kr',{fatal:true})}catch(e){}
function fixStr(s){
  if(typeof s!=='string'||!/[\u0080-ÿŒ-™]/.test(s)||/[가-힣]/.test(s))return s;
  var b=[];for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(c<256)b.push(c);else if(CP1252[c]!=null)b.push(CP1252[c]);else return s}
  var u=new Uint8Array(b);
  try{return _tdU.decode(u)}catch(e){}
  if(_tdK)try{return _tdK.decode(u)}catch(e){}
  return s;
}
function mtextPlain(t){return String(t||'').replace(/\\[Pp]/g,'\n').replace(/\\[A-Za-z][^;\\{}]*;/g,'').replace(/\\[~]/g,' ').replace(/[{}]/g,'').replace(/%%[cC]/g,'Ø').replace(/%%[dD]/g,'°').replace(/%%[pP]/g,'±')}
/* 2D 아핀 변환 [a,b,c,d,e,f]: x'=a x + c y + e, y'=b x + d y + f */
function amul(m,n){return [m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]]}
function ap(m,x,y){return [m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]}
function twid(s){var w=0;for(var i=0;i<s.length;i++)w+=s.charCodeAt(i)>0x2e7f?1:.62;return w}
function cadParse(db,name,tick){
  var blocks={},recs=db.tables.BLOCK_RECORD&&db.tables.BLOCK_RECORD.entries||[];recs.forEach(function(b){blocks[b.name]=b});
  var unit={1:25.4,2:304.8,4:1,5:10,6:1000}[db.header&&db.header.INSUNITS]||1;
  /* 레이어 */
  var LN={},layers=[];function lix(n){n=String(n==null?'0':n);var i=LN[n];if(i==null){i=LN[n]=layers.length;layers.push({n:fixStr(n),c:7,hid:false})}return i}
  (db.tables.LAYER&&db.tables.LAYER.entries||[]).forEach(function(l){var o=layers[lix(l.name)];o.c=Math.abs(l.colorIndex)||7;if(o.c>255)o.c=7;o.hid=!!(l.off||l.frozen||l.colorIndex<0);o.frz=!!l.frozen;o.np=l.plotFlag===0});var L0=lix('0');
  /* 선: 실제 좌표(Float64)로 모은 뒤 화면 좌표(Float32)로 */
  var CAP=3000000,n=0,k=0,P=new Float64Array(1<<20),LE=new Uint8Array(1<<18),LA=new Uint16Array(1<<18),CO=new Uint8Array(1<<18),over=false,texts=[],ins=[],T=[],TL=[],TC=[],cl=0,cc=7;
  function need(m){if(k+m>P.length){var q=new Float64Array(Math.ceil(P.length*1.7));q.set(P);P=q}if(n+1>LE.length){var z=Math.ceil(LE.length*1.7),a=new Uint8Array(z),b=new Uint16Array(z),c=new Uint8Array(z);a.set(LE);b.set(LA);c.set(CO);LE=a;LA=b;CO=c}}
  function seg(m,x0,y0,x1,y1){if(n>=CAP){over=true;return}need(4);P[k++]=m[0]*x0+m[2]*y0+m[4];P[k++]=m[1]*x0+m[3]*y0+m[5];P[k++]=m[0]*x1+m[2]*y1+m[4];P[k++]=m[1]*x1+m[3]*y1+m[5];LE[n]=4;LA[n]=cl;CO[n]=cc;n++}
  function bez(m,p){if(n>=CAP){over=true;return}need(8);for(var i=0;i<8;i+=2){P[k++]=m[0]*p[i]+m[2]*p[i+1]+m[4];P[k++]=m[1]*p[i]+m[3]*p[i+1]+m[5]}LE[n]=8;LA[n]=cl;CO[n]=cc;n++}
  function tri(m,a,b,c){if(T.length>3e6)return;[a,b,c].forEach(function(p){T.push(m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5])});TL.push(cl);TC.push(cc)}
  function fillPoly(m,v){/* 단순 다각형 채우기(귀 자르기) */
    var i,A=0;v=v.filter(function(p,j){var q=v[(j+1)%v.length];return Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])>1e-9});if(v.length<3||v.length>400)return;
    for(i=0;i<v.length;i++){var q=v[(i+1)%v.length];A+=v[i][0]*q[1]-q[0]*v[i][1]}if(A<0)v=v.slice().reverse();
    var ix=v.map(function(_,j){return j}),g=0;
    while(ix.length>3&&g++<2000){var ok=false;for(i=0;i<ix.length;i++){var a=v[ix[(i+ix.length-1)%ix.length]],b=v[ix[i]],c=v[ix[(i+1)%ix.length]];if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<=0)continue;
        var inn=false;for(var j=0;j<ix.length&&!inn;j++){var p=v[ix[j]];if(p===a||p===b||p===c)continue;var s1=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),s2=(c[0]-b[0])*(p[1]-b[1])-(c[1]-b[1])*(p[0]-b[0]),s3=(a[0]-c[0])*(p[1]-c[1])-(a[1]-c[1])*(p[0]-c[0]);if(s1>=0&&s2>=0&&s3>=0)inn=true}
        if(inn)continue;tri(m,a,b,c);ix.splice(i,1);ok=true;break}if(!ok)break}
    if(ix.length===3)tri(m,v[ix[0]],v[ix[1]],v[ix[2]])}
  function arc(m,cx,cy,r,a0,a1){/* 반시계 a0→a1, 90°마다 베지어 */
    while(a1<=a0)a1+=2*Math.PI;var q=Math.max(1,Math.ceil((a1-a0)/(Math.PI/2)-1e-9)),da=(a1-a0)/q,kk=4/3*Math.tan(da/4);
    for(var i=0;i<q;i++){var s=a0+i*da,e=s+da,c0=Math.cos(s),s0=Math.sin(s),c1=Math.cos(e),s1=Math.sin(e);
      bez(m,[cx+r*c0,cy+r*s0,cx+r*(c0-kk*s0),cy+r*(s0+kk*c0),cx+r*(c1+kk*s1),cy+r*(s1-kk*c1),cx+r*c1,cy+r*s1])}
  }
  function bulgeSeg(m,p,q){var b=p.bulge||0;if(Math.abs(b)<1e-9){seg(m,p.x,p.y,q.x,q.y);return}
    var th=4*Math.atan(b),dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy);if(L<1e-12)return;var r=L/(2*Math.sin(Math.abs(th)/2)),mx=(p.x+q.x)/2,my=(p.y+q.y)/2,h=Math.sqrt(Math.max(0,r*r-L*L/4))*(Math.abs(th)>Math.PI?-1:1),sg=b>0?1:-1;
    var cx=mx-sg*h*dy/L,cy=my+sg*h*dx/L,a0=Math.atan2(p.y-cy,p.x-cx),a1=Math.atan2(q.y-cy,q.x-cx);
    if(b>0)arc(m,cx,cy,r,a0,a1);else arc(m,cx,cy,r,a1,a0)}
  function wide(m,p,q,w0,w1){var dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy);if(L<1e-9)return;var nx=-dy/L/2,ny=dx/L/2,a=[p.x+nx*w0,p.y+ny*w0],b=[p.x-nx*w0,p.y-ny*w0],c=[q.x-nx*w1,q.y-ny*w1],d=[q.x+nx*w1,q.y+ny*w1];if(w0>0)tri(m,a,b,c);if(w1>0||w0<=0)tri(m,a,c,d)}
  function ocs(m,e){return e.extrusionDirection&&e.extrusionDirection.z<0?amul(m,[-1,0,0,1,0,0]):m}
  /* hx: 0 왼쪽 .5 가운데 1 오른쪽, vy: 글자 높이의 몇 배를 내릴지 */
  function txt(m,s,x,y,h,rot,hx,vy,xs){s=fixStr(String(s||'')).replace(/%%[cC]/g,'Ø').replace(/%%[dD]/g,'°').replace(/%%[pP]/g,'±').replace(/%%[uUoO]/g,'');if(!s.trim())return;var p=ap(m,x,y),sc=Math.hypot(m[0],m[1]),ang=rot+Math.atan2(m[1],m[0]),H=h*sc,ca=Math.cos(ang),sa=Math.sin(ang);xs=xs&&xs>.2&&xs<4?xs:1;
    s.split('\n').forEach(function(line,i){if(!line.trim())return;var w=twid(line)*H*xs,ox=-(hx||0)*w,oy=-(vy||0)*H-H*1.6*i;texts.push({s:line,X:p[0]+ca*ox-sa*oy,Y:p[1]+sa*ox+ca*oy,h:H,a:ang,W:w,l:cl,c:cc,xs:xs})})}
  /* 블록 모양 지문(이름 없는 *U 동적 블록을 모양으로 묶는다) */
  var SIG={};function sig(b){if(SIG[b.name])return SIG[b.name];var c={},r=0;(b.entities||[]).forEach(function(e){if(e.isVisible===false)return;c[e.type]=(c[e.type]||0)+1;if(e.radius)r+=e.radius});var s=Object.keys(c).sort().map(function(t){return t.slice(0,2)+c[t]}).join('')+'r'+Math.round(r);return SIG[b.name]='동적블록 '+s}
  var PI=-1;/* 지금 펼치는 블록의 바깥 블록 번호 */
  function walk(ents,m,depth,top,bl,bc){
    for(var i=0;i<ents.length;i++){var e=ents[i];if(e.isVisible===false)continue;var t=e.type,M=m,li=lix(e.layer);if(depth&&li===L0)li=bl;var ci=e.colorIndex;ci=ci===0?bc:(ci==null||ci>=256||ci<0)?layers[li].c:ci;cl=li;cc=ci;
      try{
      if(t==='LINE')seg(m,e.startPoint.x,e.startPoint.y,e.endPoint.x,e.endPoint.y);
      else if(t==='LWPOLYLINE'||t==='POLYLINE2D'||t==='POLYLINE3D'){M=t==='LWPOLYLINE'?ocs(m,e):m;var v=e.vertices||[],cw=e.constantWidth||0,nv=v.length;for(var j=1;j<=nv;j++){if(j===nv&&!((e.flag&1)&&nv>2))break;var a=v[j-1],b1=v[j%nv],w0=a.startWidth||cw,w1=a.endWidth||cw;if((w0>0||w1>0)&&!a.bulge)wide(M,a,b1,w0,w1);bulgeSeg(M,a,b1)}
        if(cw>0&&nv===2&&Math.abs(v[0].bulge)>.99&&Math.abs(v[1].bulge)>.99){/* 도넛(점) */var dx=(v[0].x+v[1].x)/2,dy=(v[0].y+v[1].y)/2,dr=Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)/2+cw/2,pp=[];for(var q0=0;q0<16;q0++)pp.push([dx+dr*Math.cos(q0*Math.PI/8),dy+dr*Math.sin(q0*Math.PI/8)]);if(cw>=dr*.95)fillPoly(M,pp)}}
      else if(t==='CIRCLE'){M=ocs(m,e);arc(M,e.center.x,e.center.y,e.radius,0,2*Math.PI)}
      else if(t==='ARC'){M=ocs(m,e);arc(M,e.center.x,e.center.y,e.radius,e.startAngle,e.endAngle)}
      else if(t==='ELLIPSE'){var c=e.center,ma=e.majorAxisEndPoint,R=Math.hypot(ma.x,ma.y),rb=R*e.axisRatio,ro=Math.atan2(ma.y,ma.x),a0=e.startAngle,a1=e.endAngle;while(a1<=a0)a1+=2*Math.PI;var nn=Math.max(8,Math.ceil((a1-a0)/(Math.PI/12))),pv=null;
        for(var u=0;u<=nn;u++){var g=a0+(a1-a0)*u/nn,px=c.x+R*Math.cos(g)*Math.cos(ro)-rb*Math.sin(g)*Math.sin(ro),py=c.y+R*Math.cos(g)*Math.sin(ro)+rb*Math.sin(g)*Math.cos(ro);if(pv)seg(m,pv[0],pv[1],px,py);pv=[px,py]}}
      else if(t==='SPLINE'){var cp=(e.fitPoints&&e.fitPoints.length?e.fitPoints:e.controlPoints)||[];for(var j2=1;j2<cp.length;j2++)seg(m,cp[j2-1].x,cp[j2-1].y,cp[j2].x,cp[j2].y)}
      else if(t==='SOLID'||t==='3DFACE'){M=ocs(m,e);var cs=[e.corner1,e.corner2,e.corner4||e.corner3,e.corner3].filter(Boolean).map(function(p){return [p.x,p.y]});if(t==='SOLID')fillPoly(M,cs);for(var j3=0;j3<cs.length;j3++){var A=cs[j3],B=cs[(j3+1)%cs.length];seg(M,A[0],A[1],B[0],B[1])}}
      else if(t==='HATCH'){if(e.solidFill)(e.boundaryPaths||[]).forEach(function(bp){var vv=bp.vertices;if(vv&&vv.length>2)fillPoly(ocs(m,e),vv.map(function(p){return [p.x,p.y]}))})}
      else if(t==='TEXT'){var ha=e.halign||0,va=e.valign||0,al=(ha||va)&&e.endPoint&&(e.endPoint.x||e.endPoint.y)?e.endPoint:e.startPoint,use=al===e.endPoint;if(ha===3||ha===5){al=e.startPoint;use=false}txt(ocs(m,e),e.text,al.x,al.y,e.textHeight||1,e.rotation||0,use?(ha===1||ha===4?.5:ha===2?1:0):0,use?(va===3?1:va===2||ha===4?.5:0):0,e.xScale)}
      else if(t==='MTEXT'){var h=e.textHeight||1,rot=e.direction?Math.atan2(e.direction.y,e.direction.x):(e.rotation||0),ap1=e.attachmentPoint||1,ip=e.insertionPoint,s0=mtextPlain(e.text),nl=s0.split('\n').length,cx=(ap1-1)%3,rw=ap1<=3?0:ap1<=6?1:2;txt(m,s0,ip.x,ip.y,h,rot,cx/2,rw===0?1:rw===1?1-((nl-1)*1.6+1)/2:-(nl-1)*1.6,1)}
      else if(t==='INSERT'){
        var b=blocks[e.name],ip2=e.insertionPoint,r2=e.rotation||0,sx=e.xScale||1,sy=e.yScale||1,bp=b&&b.basePoint||{x:0,y:0},nc=Math.min(200,e.columnCount||1),nr=Math.min(200,e.rowCount||1);
        var at={},hasA=false;(e.attribs||[]).forEach(function(a){var tt=a.text||{},v=fixStr(tt.text||'');at[fixStr(a.tag||'')]=v;hasA=true;if(!(a.flags&1)&&tt.startPoint)txt(m,v,tt.startPoint.x,tt.startPoint.y,tt.textHeight||1,tt.rotation||0)});
        for(var ic=0;ic<nc;ic++)for(var ir=0;ir<nr;ir++){
          var L=amul(amul(amul(ocs(m,e),[1,0,0,1,ip2.x,ip2.y]),[Math.cos(r2),Math.sin(r2),-Math.sin(r2),Math.cos(r2),ic||ir?Math.cos(r2)*ic*(e.columnSpacing||0)-Math.sin(r2)*ir*(e.rowSpacing||0):0,ic||ir?Math.sin(r2)*ic*(e.columnSpacing||0)+Math.cos(r2)*ir*(e.rowSpacing||0):0]),amul([sx,0,0,sy,0,0],[1,0,0,1,-bp.x,-bp.y]));
          var w=ap(L,bp.x,bp.y),nm=e.name||'',o=null,n0=n,k0=k;
          if(nm&&(nm[0]!=='*'||/^\*U/i.test(nm))){o={n:nm[0]==='*'?(b?sig(b):nm):fixStr(nm),l:li,x:w[0],y:w[1],top:!!top,r:Math.atan2(L[1],L[0]),h:e.handle,p:PI};if(hasA)o.at=at;ins.push(o)}
          if(b&&b.entities&&depth<8){var pi=PI;if(o)PI=ins.length-1;walk(b.entities,L,depth+1,false,li,ci);PI=pi}
          if(o){/* 펼친 뒤 이 블록이 차지한 자리(크기) */var x0=1e300,y0=1e300,x1=-1e300,y1=-1e300;for(var z=k0;z<k;z+=2){if(P[z]<x0)x0=P[z];if(P[z]>x1)x1=P[z];if(P[z+1]<y0)y0=P[z+1];if(P[z+1]>y1)y1=P[z+1]}if(n>n0){o.bb=[x0,y0,x1,y1];o.sn=n-n0;o.s0=n0}}
        }
      }else if(t==='DIMENSION'&&e.name&&blocks[e.name]&&depth<6)walk(blocks[e.name].entities||[],m,depth+1,false,li,ci);
      }catch(err){}
    }
  }
  walk(db.entities||[],[unit,0,0,unit,0,0],0,true,L0,7);
  /* 화면 좌표: 그림이 A1 정도(약 2400pt)에 들어가게 줄이고 위아래를 뒤집는다(CAD는 y가 위로). 멀리 떨어진 부스러기는 빼고 재되, 그림 자체는 모두 남긴다 */
  var xs=[],ys=[],off=0,st=Math.max(1,n/40000|0);for(var i=0;i<n;i++){if(i%st===0){xs.push(P[off]);ys.push(P[off+1])}off+=LE[i]}
  xs.sort(function(a,b){return a-b});ys.sort(function(a,b){return a-b});
  var q=function(a,p){return a.length?a[Math.min(a.length-1,Math.max(0,Math.round(p*(a.length-1))))]:0};
  var x0=q(xs,0.003),x1=q(xs,0.997),y0=q(ys,0.003),y1=q(ys,0.997),W=Math.max(1,x1-x0),H=Math.max(1,y1-y0),pad=0.03*Math.max(W,H);
  x0-=pad;y1+=pad;W+=2*pad;H+=2*pad;var f=2400/Math.max(W,H);
  function tx(x){return (x-x0)*f}function ty(y){return (y1-y)*f}
  var pts=new Float32Array(k);for(i=0;i<k;i+=2){pts[i]=(P[i]-x0)*f;pts[i+1]=(y1-P[i+1])*f}P=null;
  var tp=new Float32Array(T.length);for(i=0;i<T.length;i+=2){tp[i]=(T[i]-x0)*f;tp[i+1]=(y1-T[i+1])*f}
  var T2=texts.map(function(t){return {s:t.s,x:tx(t.X),y:ty(t.Y),r:-t.a,z:t.h*f,w:t.W*f,l:t.l,c:t.c,xs:t.xs}});
  var I2=ins.map(function(o){var r={n:o.n,l:layers[o.l].n,li:o.l,x:tx(o.x),y:ty(o.y),top:o.top,at:o.at||{},r:-o.r,h:o.h,p:o.p};if(o.bb){r.bb=[tx(o.bb[0]),ty(o.bb[3]),tx(o.bb[2]),ty(o.bb[1])];r.sn=o.sn;r.s0=o.s0}return r});
  return {v:2,name:name,nseg:n,pts:pts,lens:LE.slice(0,n),lay:LA.slice(0,n),col:CO.slice(0,n),tri:tp,triL:Uint16Array.from(TL),triC:Uint8Array.from(TC),texts:T2,ins:I2,f:f,ox:x0,oy:y1,pw:W*f,ph:H*f,over:over,units:{1:'inch',2:'feet',4:'mm',5:'cm',6:'m'}[db.header&&db.header.INSUNITS]||'mm(가정)',L:layers,layers:layers.map(function(l){return l.n})};
}
self.onmessage=async function(e){
  const d=e.data;
  /* 미리 띄우기: 파일 고르는 동안 판독기(8MB WebAssembly)를 먼저 준비해 둔다 */
  if(d&&d.warm){try{if(!LIB){M=await import(BASE+'/dist/libredwg-web.js');LIB=await M.LibreDwg.create(BASE+'/wasm')}postMessage({type:'warm'})}catch(x){}return}
  try{
    say('판독기 준비 중… (처음 한 번은 약 8MB를 내려받아요)',5);
    if(!LIB){M=await import(BASE+'/dist/libredwg-web.js');LIB=await M.LibreDwg.create(BASE+'/wasm')}
    say('파일 해석 중… (큰 파일은 몇십 초 걸려요)',20);
    let dwg=LIB.dwg_read_data(new Uint8Array(d.buf),d.isDxf?M.Dwg_File_Type.DXF:M.Dwg_File_Type.DWG);
    d.buf=null;
    if(!dwg)throw new Error('READ');
    say('도면 데이터 정리 중…',45);
    let db;try{db=LIB.convert(dwg)}finally{try{LIB.dwg_free(dwg)}catch(x){}}
    say('선·블록 펼치는 중…',85);
    const C=cadParse(db,d.name);db=null;
    postMessage({type:'done',C:C},[C.pts.buffer,C.lens.buffer,C.lay.buffer,C.col.buffer,C.tri.buffer,C.triL.buffer,C.triC.buffer]);
  }catch(err){
    const m=String(err&&err.message||err);
    postMessage({type:'err',msg:/READ/.test(m)?'READ':/memory|Memory|allocation|OOM|Aborted/i.test(m)?'MEM':m});
  }
};
