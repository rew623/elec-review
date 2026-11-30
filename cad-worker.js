/* CAD 판독 작업자(Web Worker): 큰 DWG·DXF를 화면이 멈추지 않게 따로 읽는다. index.html의 openCad가 부른다.
   판독기: @mlightcad/libredwg-web 0.9.4 (WebAssembly, GPL-3.0) */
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
function cadParse(db,name,tick){
  var blocks={};(db.tables.BLOCK_RECORD&&db.tables.BLOCK_RECORD.entries||[]).forEach(function(b){blocks[b.name]=b});
  var unit={1:25.4,2:304.8,4:1,5:10,6:1000}[db.header&&db.header.INSUNITS]||1;
  var segs=[],texts=[],ins=[],cap=900000,over=false;
  function seg(m,pts){if(segs.length>=cap){over=true;return}var q=[];for(var i=0;i<pts.length;i+=2){var r=ap(m,pts[i],pts[i+1]);q.push(r[0],r[1])}segs.push(q)}
  function arc(m,cx,cy,r,a0,a1){/* 반시계 a0→a1, 90°마다 베지어 */
    while(a1<=a0)a1+=2*Math.PI;var n=Math.max(1,Math.ceil((a1-a0)/(Math.PI/2)-1e-9)),da=(a1-a0)/n,k=4/3*Math.tan(da/4);
    for(var i=0;i<n;i++){var s=a0+i*da,e=s+da,c0=Math.cos(s),s0=Math.sin(s),c1=Math.cos(e),s1=Math.sin(e);
      seg(m,[cx+r*c0,cy+r*s0,cx+r*(c0-k*s0),cy+r*(s0+k*c0),cx+r*(c1+k*s1),cy+r*(s1-k*c1),cx+r*c1,cy+r*s1])}
  }
  function bulgeSeg(m,p,q){var b=p.bulge||0;if(Math.abs(b)<1e-9){seg(m,[p.x,p.y,q.x,q.y]);return}
    var th=4*Math.atan(b),dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy);if(L<1e-12)return;var r=L/(2*Math.sin(Math.abs(th)/2)),mx=(p.x+q.x)/2,my=(p.y+q.y)/2,h=Math.sqrt(Math.max(0,r*r-L*L/4))*(Math.abs(th)>Math.PI?-1:1),sg=b>0?1:-1;
    var cx=mx-sg*h*dy/L,cy=my+sg*h*dx/L,a0=Math.atan2(p.y-cy,p.x-cx),a1=Math.atan2(q.y-cy,q.x-cx);
    if(b>0)arc(m,cx,cy,r,a0,a1);else arc(m,cx,cy,r,a1,a0)}
  function ocs(m,e){return e.extrusionDirection&&e.extrusionDirection.z<0?amul(m,[-1,0,0,1,0,0]):m}
  function txt(m,s,x,y,h,rot){s=fixStr(String(s||''));if(!s.trim())return;var p=ap(m,x,y),sc=Math.hypot(m[0],m[1]),ang=rot+Math.atan2(m[1],m[0]);
    s.split('\n').forEach(function(line,i){if(!line.trim())return;texts.push({s:line,X:p[0]+Math.sin(ang)*h*sc*1.6*i,Y:p[1]-Math.cos(ang)*h*sc*1.6*i,h:h*sc,a:ang})})}
  function walk(ents,m,depth,top){
    for(var i=0;i<ents.length;i++){var e=ents[i];if(e.isVisible===false)continue;var t=e.type,M=m;
      try{
      if(t==='LINE')seg(m,[e.startPoint.x,e.startPoint.y,e.endPoint.x,e.endPoint.y]);
      else if(t==='LWPOLYLINE'||t==='POLYLINE2D'||t==='POLYLINE3D'){M=t==='LWPOLYLINE'?ocs(m,e):m;var v=e.vertices||[];for(var j=1;j<v.length;j++)bulgeSeg(M,v[j-1],v[j]);if((e.flag&1)&&v.length>2)bulgeSeg(M,v[v.length-1],v[0])}
      else if(t==='CIRCLE'){M=ocs(m,e);arc(M,e.center.x,e.center.y,e.radius,0,2*Math.PI)}
      else if(t==='ARC'){M=ocs(m,e);arc(M,e.center.x,e.center.y,e.radius,e.startAngle,e.endAngle)}
      else if(t==='ELLIPSE'){var c=e.center,ma=e.majorAxisEndPoint,R=Math.hypot(ma.x,ma.y),rb=R*e.axisRatio,ro=Math.atan2(ma.y,ma.x),a0=e.startAngle,a1=e.endAngle;while(a1<=a0)a1+=2*Math.PI;var n=Math.max(8,Math.ceil((a1-a0)/(Math.PI/16))),pv=null;
        for(var k=0;k<=n;k++){var a=a0+(a1-a0)*k/n,px=c.x+R*Math.cos(a)*Math.cos(ro)-rb*Math.sin(a)*Math.sin(ro),py=c.y+R*Math.cos(a)*Math.sin(ro)+rb*Math.sin(a)*Math.cos(ro);if(pv)seg(m,[pv[0],pv[1],px,py]);pv=[px,py]}}
      else if(t==='SPLINE'){var cp=(e.fitPoints&&e.fitPoints.length?e.fitPoints:e.controlPoints)||[];for(var j2=1;j2<cp.length;j2++)seg(m,[cp[j2-1].x,cp[j2-1].y,cp[j2].x,cp[j2].y])}
      else if(t==='SOLID'||t==='3DFACE'){var cs=[e.corner1,e.corner2,e.corner4||e.corner3,e.corner3].filter(Boolean);for(var j3=0;j3<cs.length;j3++){var A=cs[j3],B=cs[(j3+1)%cs.length];seg(m,[A.x,A.y,B.x,B.y])}}
      else if(t==='TEXT'){var al=(e.halign||e.valign)&&e.endPoint&&(e.endPoint.x||e.endPoint.y)?e.endPoint:e.startPoint;txt(ocs(m,e),e.text,al.x,al.y,e.textHeight||1,e.rotation||0)}
      else if(t==='MTEXT'){var h=e.textHeight||1,rot=e.direction?Math.atan2(e.direction.y,e.direction.x):(e.rotation||0),ap1=e.attachmentPoint||1,ip=e.insertionPoint;txt(m,mtextPlain(e.text),ip.x,ip.y-(ap1<=3?h:ap1<=6?-h/2:0),h,rot)}
      else if(t==='INSERT'){
        var b=blocks[e.name],ip2=e.insertionPoint,r2=e.rotation||0,sx=e.xScale||1,sy=e.yScale||1,bp=b&&b.basePoint||{x:0,y:0};
        var L=amul(amul(amul(ocs(m,e),[1,0,0,1,ip2.x,ip2.y]),[Math.cos(r2),Math.sin(r2),-Math.sin(r2),Math.cos(r2),0,0]),amul([sx,0,0,sy,0,0],[1,0,0,1,-bp.x,-bp.y]));
        var at={};(e.attribs||[]).forEach(function(a){var tt=a.text||{},v=fixStr(tt.text||'');at[fixStr(a.tag||'')]=v;if(!(a.flags&1)&&tt.startPoint)txt(m,v,tt.startPoint.x,tt.startPoint.y,tt.textHeight||1,tt.rotation||0)});
        var w=ap(L,bp.x,bp.y);
        if(e.name&&e.name[0]!=='*')ins.push({n:fixStr(e.name),l:fixStr(e.layer||''),x:w[0],y:w[1],top:!!top,at:at,r:Math.atan2(L[1],L[0])});
        if(b&&b.entities&&depth<6)walk(b.entities,L,depth+1,false);
      }else if(t==='DIMENSION'&&e.name&&blocks[e.name]&&depth<6)walk(blocks[e.name].entities||[],m,depth+1,false);
      }catch(err){}
    }
  }
  walk(db.entities||[],[unit,0,0,unit,0,0],0,true);
  /* 화면 좌표: 그림이 A1 정도(약 2400pt)에 들어가게 줄이고 위아래를 뒤집는다(CAD는 y가 위로) */
  var xs=[],ys=[];for(var i=0;i<segs.length;i+=Math.max(1,segs.length/20000|0)){xs.push(segs[i][0]);ys.push(segs[i][1])}
  xs.sort(function(a,b){return a-b});ys.sort(function(a,b){return a-b});
  var q=function(a,p){return a.length?a[Math.min(a.length-1,Math.max(0,Math.round(p*(a.length-1))))]:0};
  var x0=q(xs,0.005),x1=q(xs,0.995),y0=q(ys,0.005),y1=q(ys,0.995),W=Math.max(1,x1-x0),H=Math.max(1,y1-y0),pad=0.03*Math.max(W,H);
  x0-=pad;y1+=pad;W+=2*pad;H+=2*pad;var f=2400/Math.max(W,H);
  function tx(x){return (x-x0)*f}function ty(y){return (y1-y)*f}
  var S2=segs.map(function(p){var o=[];for(var i=0;i<p.length;i+=2)o.push(tx(p[i]),ty(p[i+1]));return {p:o,lw:1,dk:true}});
  var T2=texts.map(function(t){var z=t.h*f;return {s:t.s,x:tx(t.X),y:ty(t.Y),r:-t.a,z:z,w:t.s.length*z*0.85}});
  var I2=ins.map(function(o){return {n:o.n,l:o.l,x:tx(o.x),y:ty(o.y),top:o.top,at:o.at}});
  return {name:name,segs:S2,texts:T2,ins:I2,f:f,pw:W*f,ph:H*f,over:over,units:{1:'inch',2:'feet',4:'mm',5:'cm',6:'m'}[db.header&&db.header.INSUNITS]||'mm(가정)',layers:(db.tables.LAYER&&db.tables.LAYER.entries||[]).map(function(l){return fixStr(l.name)})};
}
self.onmessage=async function(e){
  const d=e.data;
  /* 미리 띄우기: 파일 고르는 동안 판독기(8MB WebAssembly)를 먼저 준비해 둔다 */
  if(d&&d.warm){try{if(!LIB){M=await import(BASE+'/dist/libredwg-web.js');LIB=await M.LibreDwg.create(BASE+'/wasm')}postMessage({type:'warm'})}catch(x){}return}
  try{
    say('판독기 준비 중… (처음 한 번은 약 8MB를 내려받아요)',5);
    if(!LIB){M=await import(BASE+'/dist/libredwg-web.js');LIB=await M.LibreDwg.create(BASE+'/wasm')}
    say('파일 해석 중… (큰 파일은 몇 분 걸려요)',20);
    let dwg=LIB.dwg_read_data(new Uint8Array(d.buf),d.isDxf?M.Dwg_File_Type.DXF:M.Dwg_File_Type.DWG);
    d.buf=null;
    if(!dwg)throw new Error('READ');
    say('도면 데이터 정리 중…',55);
    let db;try{db=LIB.convert(dwg)}finally{try{LIB.dwg_free(dwg)}catch(x){}}
    say('선·블록 펼치는 중…',80);
    const C=cadParse(db,d.name);db=null;
    say('화면으로 보내는 중…',95);
    let n=0;C.segs.forEach(function(s){n+=s.p.length});
    const pts=new Float32Array(n),lens=new Uint8Array(C.segs.length);let k=0;
    C.segs.forEach(function(s,i){lens[i]=s.p.length;for(let j=0;j<s.p.length;j++)pts[k++]=s.p[j]});
    C.segs=null;
    postMessage({type:'done',C:C,pts:pts,lens:lens},[pts.buffer,lens.buffer]);
  }catch(err){
    const m=String(err&&err.message||err);
    postMessage({type:'err',msg:/READ/.test(m)?'READ':/memory|Memory|allocation|OOM|Aborted/i.test(m)?'MEM':m});
  }
};
