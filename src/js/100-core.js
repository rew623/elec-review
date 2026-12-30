var $=function(id){if(id==='esX'){var L=document.querySelectorAll('#esX');return L[L.length-1]||null}return document.getElementById(id)};
/* 기기: 아이패드 사파리는 자기를 맥(Macintosh)이라고 하므로 손가락 터치로 가려낸다. MOB = 폰·태블릿, IOS = 아이폰·아이패드 */
var IOS=/iPhone|iPad|iPod/i.test(navigator.userAgent)||/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1,MOB=IOS||/Android/i.test(navigator.userAgent);
var COLORS=['#d9480f','#1c7ed6','#2f9e44','#ae3ec9','#e8590c','#0b7285','#c2255c','#5c940d'];
var S={pdf:null,file:null,pageNum:0,pw:1190,ph:842,segs:[],D:[],texts:[],grid:null,
  view:{x:0,y:0,z:1},mode:'pan',groups:[],active:null,sel:null,loading:false,fitZ:1};
var cv=$('cv'),ctx=cv.getContext('2d'),stage=$('stage');
var dpr=Math.min(window.devicePixelRatio||1,3);
var toastT=null;
function toast(m,ms){var t=$('toast');if(!t.hidden&&t.classList.contains('snack')&&t.querySelector('#snA')){var u=$('toast2');if(!u){u=document.createElement('div');u.id='toast2';u.className='toast';document.body.appendChild(u)}u.textContent=m;u.hidden=false;u.style.transform='translate(-50%,'+(-t.offsetHeight-8)+'px)';clearTimeout(u._t);u._t=setTimeout(function(){u.hidden=true},ms||3200);return}t.classList.remove('snack');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},ms||3200)}
function css(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()}

/* ---------- PDF 열기 ---------- */
function lib(){var L=window.pdfjsLib||window['pdfjs-dist/build/pdf'];return L?cidLib(L):L}
function setStatus(m,bad){var s=$('status');s.textContent=m;s.className=bad?'bad':''}
/* 다른 도면을 열면 앞 도면에서 나온 결과를 모두 비운다(PDF·CAD 모두) — 안 비우면 앞 도면의 지적이 새 도면 목록에 섞인다. 도면마다 생기는 결과를 새로 만들면 여기에도 더한다 */
function docNew(){S.rngRes={};S.spec=null;S.spx=null;S.tfS=null;S.pxA=null;S._rcx=null;S._shl=null;S.cf=null;S.rvAt=null;S.rngUsed=null;RV2.k='';RV2.f='all';RV2.all=0;TQ.i=null;TQ.on=null;TQ.z='';TQ.seq=null}
async function openPdf(file){
  S.cad=null;S.cadPick=null;if($('cadPanel'))$('cadPanel').hidden=true;
  setStatus('선택한 파일: '+file.name+' ('+(file.size/1048576).toFixed(1)+'MB)');
  if(!lib()){setStatus('PDF 라이브러리를 불러오지 못했습니다. 인터넷 연결을 확인하고 페이지를 새로 열어 주세요.',true);toast('PDF 라이브러리를 불러오지 못했습니다.',5000);return}
  S.loading=true;$('hint').textContent='PDF 여는 중…';setStatus('PDF 여는 중… ('+file.name+')');
  var L=lib();
  try{if(L.GlobalWorkerOptions&&!L.GlobalWorkerOptions.workerSrc)L.GlobalWorkerOptions.workerSrc=(window.__pdfWorker||'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js')}catch(e){}
  try{
    S.pdf=await L.getDocument(pdfRange(file,new Uint8Array(await file.slice(0,Math.min(file.size,65536)).arrayBuffer()))).promise;
  }catch(e1){
    try{
      $('hint').textContent='PDF 전체를 읽는 중…';
      S.pdf=await L.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
    }catch(e2){S.loading=false;$('hint').textContent='PDF를 열 수 없습니다.';setStatus('PDF를 열 수 없습니다: '+(e2&&e2.message||e2),true);toast('PDF를 열 수 없습니다.',6000);return}
  }
  S.file=file;docNew();pfOpen(file,S.pdf);S.fileFp=await fileFp(file);await dsLoad();PGC.clear();S.loading=false;setStatus('열었습니다: '+file.name+' · 총 '+S.pdf.numPages+'쪽');
  $('pageTotal').textContent='/ '+S.pdf.numPages;$('pageNo').max=S.pdf.numPages;
  /* (앱을 켤 때마다 뜨던 '총 n쪽' 안내는 뺌 — 목차·쪽 선택은 자동으로 채워진다) */
  $('hint').textContent='쪽 번호를 입력하고 ‘열기’를 누르세요.';
  scanAll().catch(function(e){setStatus('도면 분류에 실패했습니다: '+(e&&e.message||e),true)});
}

/* ---------- 쪽 추출 ---------- */
function mul(a,b){return [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]}
function ap(m,x,y){return [m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]}
function parseColor(args){
  if(!args||!args.length)return null;
  var a=args[0],r,g,b;
  if(typeof a==='string'){var h=a.replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];r=parseInt(h.substr(0,2),16);g=parseInt(h.substr(2,2),16);b=parseInt(h.substr(4,2),16);return Math.max(r,g,b)<77}
  if(args.length>=3){r=args[0];g=args[1];b=args[2];var m=Math.max(r,g,b);return (m>1?m/255:m)<0.3}
  if(args.length===1&&typeof a==='number'){return (a>1?a/255:a)<0.3}
  return null;
}
/* 색(0~255 세 값): 색 그대로 보기와 색깔 도면 세기에 씀 */
function rgbOf(args){if(!args||!args.length)return null;var a=args[0];if(typeof a==='string'){var h=a.replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];var n=parseInt(h,16);return isNaN(n)?null:[n>>16&255,n>>8&255,n&255]}if(typeof a!=='number')return null;var v=args.length>=3?[args[0],args[1],args[2]]:[a,a,a];if(Math.max(v[0],v[1],v[2])<=1)v=v.map(function(x){return Math.round(x*255)});return v}
/* 가장 가까운 CAD 색 번호. 검정 7 · 흰색 255 */
var _aciM=new Map();
function aciNear(c){if(!c)return 7;var r=c[0],g=c[1],b=c[2],k=r<<16|g<<8|b,i=_aciM.get(k);if(i)return i;var bd=1e9;if(Math.max(r,g,b)<40)i=7;else if(Math.min(r,g,b)>246)i=255;else for(var j=1;j<255;j++){if(j===7)continue;var q=ACI[j],d=(q[0]-r)*(q[0]-r)*3+(q[1]-g)*(q[1]-g)*4+(q[2]-b)*(q[2]-b)*2;if(d<bd){bd=d;i=j}}_aciM.set(k,i);return i}
async function loadPage(n){
  if(!S.pdf){toast('먼저 PDF를 열어 주세요.');return}
  n=Math.max(1,Math.min(S.pdf.numPages,n|0));pgSnapSave();S.pageLoading=true;var seq=S.pgSeq=(S.pgSeq||0)+1;/* 쪽을 빨리 넘기거나 두 곳에서 동시에 열면 늦게 끝난 옛 쪽이 화면을 덮지 않게 */
  $('hint').textContent=n+'쪽 분석 중… (큰 도면은 몇 초 걸립니다)';
  await new Promise(function(r){setTimeout(r,30)});
  var page=await S.pdf.getPage(n);
  var vp=page.getViewport({scale:1});
  if(seq!==S.pgSeq)return;var hit=PGC.get(S.pdf,n);if(hit){pageApply(n,vp,hit.segs,hit.fills,hit.texts,hit);if(hit.scan)pdfBg(page,vp,n,S.pdf);pgAhead(n);return}
  /* 그림뿐인 쪽(스캔)은 선을 뽑지 않는다 */var im0=pfOn()&&await pfScan(n);if(seq!==S.pgSeq)return;
  var pdf0=S.pdf,PR=im0&&!(S.pdf.scan&&S.pdf.scan.vec)?{segs:[],fills:[],texts:await pageTexts(page,vp)}:await pageParse(page,vp,false,function(){return seq!==S.pgSeq});if(!PR)return;var segs=PR.segs,fills=PR.fills,texts=PR.texts;
  /* 글자 정보(ToUnicode)가 없는 PDF는 읽은 글자가 깨져 도면 위 글자가 안 보인다 → pdf.js가 그린 글자 그림을 바탕으로 깔아 준다 */
  S.bg=null;var scan=!segs.length||S.pdf.scan&&!S.pdf.scan.vec;
  if(PR.odd||scan){
    pdfBg(page,vp,n,pdf0);
  }
  if(seq!==S.pgSeq)return;/* 그림 쪽도 표시·고치기가 되게 보이지 않는 선 하나 */if(!segs.length)segs=[{p:[0,0,.01,.01],lw:.01,dk:false}];
  pageApply(n,vp,segs,fills,texts,null);
  if(scan){/* 그림은 따로 기억(PDFM.L) */PGC.put(S.pdf,n,{segs:segs,fills:fills,texts:texts,D:S.D,grid:S.grid,cell:S.cell,circles:S.circles,w:vp.width,h:vp.height,scan:1});return}
  PGC.put(S.pdf,n,{segs:segs,fills:fills,texts:texts,D:S.D,grid:S.grid,cell:S.cell,circles:S.circles,w:vp.width,h:vp.height});pgAhead(n);
}
/* 다음 쪽 미리 읽기: 한가할 때 다음(PC는 앞쪽도) 쪽을 조금씩 읽어 두면 넘길 때 바로 뜬다 */
var PGAT=0;
function pgAhead(n){clearTimeout(PGAT);if(!S.pdf||S.win2)return;var mob=MOB,pdf=S.pdf;if(mob&&navigator.deviceMemory&&navigator.deviceMemory<4)return;
  PGAT=setTimeout(async function(){var L=mob?[n+1]:[n+1,n-1];for(var i=0;i<L.length;i++){var p=L[i];if(p<1||p>pdf.numPages||PGC.has(pdf,p))continue;for(var w=0;w<40&&(S.pageLoading||S.auto&&S.auto.busy||S.symBusy||S.aiBusy||S.scanOn);w++)await new Promise(function(r){setTimeout(r,400)});if(S.pdf!==pdf||S.pageNum!==n||document.hidden)return;
      try{var pg=await pdf.getPage(p),vp=pg.getViewport({scale:1}),stop=function(){return S.pdf!==pdf||S.pageNum!==n||S.pageLoading},R=await pageParse(pg,vp,true,stop);if(!R||R.odd||!R.segs.length||pdf.scan&&!pdf.scan.vec||stop())return;await sleep0();var o=darkOf(R.segs);await sleep0();if(stop())return;if(R.segs.length)R.segs._glx=GLX.build(GLX.fromSegs(R.segs,R.fills),vp.width,vp.height);PGC.put(pdf,p,{segs:R.segs,fills:R.fills,texts:R.texts,D:o.D,grid:o.grid,cell:o.cell,circles:o.circles,w:vp.width,h:vp.height},true);pgPre()}catch(e){return}}},900)}
/* PDF 한 쪽의 선·칠·글자 읽기. slow=true면 화면이 멈추지 않게 조금씩 쉬어 가며 */
async function pageParse(page,vp,slow,stop){
  var OPS=lib().OPS,V=vp.transform;
  var ol=await page.getOperatorList();if(stop())return null;
  var fn=ol.fnArray,ar=ol.argsArray;
  var ctm=[1,0,0,1,0,0],lw=1,dark=true,fdark=true,scl=7,fcl=7,stack=[],cur=[];
  var segs=[],fills=[],pf=[],nf=0,tick=Date.now();
  function full(){return mul(V,ctm)}
  function sc(){var m=full();return Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]))}
  var CP=[null,null,null,null];/* 현재 점은 경로 묶음을 넘어 이어짐 — 없으면(시작이 lineTo) 왼쪽 위 0,0에서 긋던 대각선 버그 */
  function pushSeg(pts){if(pts[0]==null||pts[1]==null)return;cur.push(pts)}
  function commit(){
    var pc=polyCircle();if(pc&&dark)fills.push(pc);
    var s=sc(),w=lw*s,dk=dark;
    for(var i=0;i<cur.length;i++){segs.push({p:cur[i],lw:w,dk:dk,c:scl})}
    cur=[];
  }
  function polyCircle(){ /* 짧은 직선 여러 개로 근사한 원(채운 점·선으로 그린 고리)을 찾는다 */
    if(cur.length<8||cur.length>48)return null;
    var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,i;
    for(i=0;i<cur.length;i++){var q=cur[i];if(q.length!==4)return null;x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
    var w=x1-x0,h=y1-y0;
    if(w<0.2||Math.abs(w-h)>0.08*(w+h)/2)return null;
    var cx=(x0+x1)/2,cy=(y0+y1)/2,r=(w+h)/4;
    for(i=0;i<cur.length;i++)if(Math.abs(Math.hypot(cur[i][0]-cx,cur[i][1]-cy)-r)>0.1*r)return null;
    return {cx:cx,cy:cy,r:r,n:cur.length};
  }
  function commitFill(){var c=fdark!==false?polyCircle():null;if(c){c.filled=true;c.c=fcl;fills.push(c)}/* lt: 연한·색 칠 — 색 그대로 보기에서만 그린다 */if((fdark!==false||fcl!==255)&&cur.length>1&&cur.length<240){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(var i=0;i<cur.length;i++){var q=cur[i];for(var j=0;j<q.length;j+=2){if(q[j]<x0)x0=q[j];if(q[j]>x1)x1=q[j];if(q[j+1]<y0)y0=q[j+1];if(q[j+1]>y1)y1=q[j+1]}}if(Math.max(x1-x0,y1-y0)<40&&nf<60000){var t=fillPolyOf(cur);if(t.length){nf++;if(c)c.poly=t;else pf.push(fdark!==false?{poly:t,c:fcl}:{poly:t,c:fcl,lt:1})}}}cur=[]}
  function readPath(ops,coords){ // 구버전 형식
    var m=full(),ci=0,px=CP[0],py=CP[1],sx=CP[2],sy=CP[3],pt;
    for(var i=0;i<ops.length;i++){
      var o=ops[i];
      if(o===OPS.moveTo){pt=ap(m,coords[ci],coords[ci+1]);ci+=2;px=pt[0];py=pt[1];sx=px;sy=py}
      else if(o===OPS.lineTo){pt=ap(m,coords[ci],coords[ci+1]);ci+=2;pushSeg([px,py,pt[0],pt[1]]);px=pt[0];py=pt[1]}
      else if(o===OPS.curveTo){var a=ap(m,coords[ci],coords[ci+1]),b=ap(m,coords[ci+2],coords[ci+3]),c=ap(m,coords[ci+4],coords[ci+5]);ci+=6;pushSeg([px,py,a[0],a[1],b[0],b[1],c[0],c[1]]);px=c[0];py=c[1]}
      else if(o===OPS.curveTo2){var b2=ap(m,coords[ci],coords[ci+1]),c2=ap(m,coords[ci+2],coords[ci+3]);ci+=4;pushSeg([px,py,px,py,b2[0],b2[1],c2[0],c2[1]]);px=c2[0];py=c2[1]}
      else if(o===OPS.curveTo3){var a3=ap(m,coords[ci],coords[ci+1]),c3=ap(m,coords[ci+2],coords[ci+3]);ci+=4;pushSeg([px,py,a3[0],a3[1],c3[0],c3[1],c3[0],c3[1]]);px=c3[0];py=c3[1]}
      else if(o===OPS.closePath){if(sx!=null&&(px!==sx||py!==sy))pushSeg([px,py,sx,sy]);px=sx;py=sy}
      else if(o===OPS.rectangle){
        var x=coords[ci],y=coords[ci+1],w=coords[ci+2],h=coords[ci+3];ci+=4;
        var p0=ap(m,x,y),p1=ap(m,x+w,y),p2=ap(m,x+w,y+h),p3=ap(m,x,y+h);
        pushSeg([p0[0],p0[1],p1[0],p1[1]]);pushSeg([p1[0],p1[1],p2[0],p2[1]]);pushSeg([p2[0],p2[1],p3[0],p3[1]]);pushSeg([p3[0],p3[1],p0[0],p0[1]]);
        px=p0[0];py=p0[1];sx=px;sy=py;
      }
    }
    CP=[px,py,sx,sy];
  }
  function readPathNew(d){ // 신버전 형식: [코드,좌표...]
    var m=full(),i=0,px=CP[0],py=CP[1],sx=CP[2],sy=CP[3],pt;
    while(i<d.length){
      var o=d[i++];
      if(o===0){pt=ap(m,d[i],d[i+1]);i+=2;px=pt[0];py=pt[1];sx=px;sy=py}
      else if(o===1){pt=ap(m,d[i],d[i+1]);i+=2;pushSeg([px,py,pt[0],pt[1]]);px=pt[0];py=pt[1]}
      else if(o===2){var a=ap(m,d[i],d[i+1]),b=ap(m,d[i+2],d[i+3]),c=ap(m,d[i+4],d[i+5]);i+=6;pushSeg([px,py,a[0],a[1],b[0],b[1],c[0],c[1]]);px=c[0];py=c[1]}
      else if(o===3){var q=ap(m,d[i],d[i+1]),e=ap(m,d[i+2],d[i+3]);i+=4;pushSeg([px,py,q[0],q[1],q[0],q[1],e[0],e[1]]);px=e[0];py=e[1]}
      else if(o===4){if(sx!=null&&(px!==sx||py!==sy))pushSeg([px,py,sx,sy]);px=sx;py=sy}
      else break;
    }
    CP=[px,py,sx,sy];
  }
  var strokeOps={};[OPS.stroke,OPS.closeStroke,OPS.fillStroke,OPS.eoFillStroke,OPS.closeFillStroke,OPS.closeEOFillStroke].forEach(function(o){strokeOps[o]=1});
  for(var i=0;i<fn.length;i++){
    if(slow&&(i&255)===0&&Date.now()-tick>12){await sleep0();if(stop())return null;tick=Date.now()}
    var f=fn[i],a=ar[i];
    if(f===OPS.save){stack.push([ctm,lw,dark,fdark,scl,fcl])}
    else if(f===OPS.restore){var st=stack.pop();if(st){ctm=st[0];lw=st[1];dark=st[2];fdark=st[3];scl=st[4];fcl=st[5]}}
    else if(f===OPS.transform){ctm=mul(ctm,a)}
    else if(f===OPS.paintFormXObjectBegin){stack.push([ctm,lw,dark,fdark,scl,fcl]);if(a&&a[0])ctm=mul(ctm,a[0])}
    else if(f===OPS.paintFormXObjectEnd){var st2=stack.pop();if(st2){ctm=st2[0];lw=st2[1];dark=st2[2];fdark=st2[3];scl=st2[4];fcl=st2[5]}}
    else if(f===OPS.setLineWidth){lw=a[0]}
    else if(f===OPS.setGState){var g=a[0]||[];for(var k=0;k<g.length;k++){if(g[k][0]==='LW')lw=g[k][1]}}
    else if(f===OPS.setStrokeRGBColor||f===OPS.setStrokeGray||f===OPS.setStrokeColor){var c=parseColor(a);if(c!==null){dark=c;scl=aciNear(rgbOf(a))}}
    else if(f===OPS.setFillRGBColor||f===OPS.setFillGray||f===OPS.setFillColor){var fc=parseColor(a);if(fc!==null){fdark=fc;fcl=aciNear(rgbOf(a))}}
    else if(f===OPS.setStrokeCMYKColor){dark=(a.length>=4)?(1-Math.min(1,(a[0]+a[3])))<0.3&&true:dark;if(a.length>=4)scl=aciNear([0,1,2].map(function(z){return Math.round(255*(1-Math.min(1,a[z]+a[3])))}))}
    else if(f===OPS.constructPath){
      if(typeof a[0]==='number'){ // 신버전: [그리기코드, [데이터], minMax]
        var d=a[1][0]||a[1];readPathNew(d);
        if(strokeOps[a[0]]||a[0]===OPS.stroke)commit();else if(a[0]===OPS.fill||a[0]===OPS.eoFill)commitFill();else cur=[];
      }else{readPath(a[0],a[1])}
    }
    else if(strokeOps[f]){commit()}
    else if(f===OPS.fill||f===OPS.eoFill){commitFill()}
    else if(f===OPS.endPath){cur=[]}
  }
  /* 색깔로 찍은 도면: 검은 선이 거의 없고 색 선이 대부분이면 색 선을 '진한 선'으로 본다(전에는 색 선을 건축 바탕처럼 여겨 하나도 못 셌음) */
  var nb=0,ncl=0;segs.forEach(function(s){if(s.dk)nb++;else if(s.c>9&&s.c<250&&s.c%10<6||s.c<7)ncl++});if(ncl>200&&ncl>nb*3)segs.forEach(function(s){if(!s.dk&&(s.c>9&&s.c<250&&s.c%10<6||s.c<7))s.dk=true}),pf.forEach(function(f){if(f.lt&&(f.c<7||f.c>9&&f.c<250&&f.c%10<6))delete f.lt});segs.nc=ncl;
  /* 글자 */
  var texts=await pageTexts(page,vp,V);
  fills=fills.concat(pf);
  var odd=texts.filter(function(t){return /[^\u0020-\u007e\uac00-\ud7af\u3131-\u318e\u3200-\u33ff\u00b2\u00b3\u00b0-\u00bf\u2460-\u24ff]/.test(t.s)}).length;
  return {segs:segs,fills:fills,texts:texts,odd:texts.length>20&&odd/texts.length>.25};
}
/* 쪽의 글자만(그림뿐인 쪽은 선을 뽑지 않고 이것만) */
async function pageTexts(page,vp,V){V=V||vp.transform;var texts=[];try{var tc=await page.getTextContent();tc.items.forEach(function(it){if(!it.str||!it.str.trim())return;var m=mul(V,it.transform),size=Math.hypot(m[0],m[1]);if(size<0.5)return;texts.push({s:it.str,x:m[4],y:m[5],r:Math.atan2(m[1],m[0]),z:size,w:(it.width||0)})})}catch(e){}return texts}
/* 최근에 연 쪽 6개(폰 3개)는 읽은 선·글자를 기억해 두고 다시 열 때 PDF를 다시 해석하지 않는다 */
var PGC={L:[],max:MOB?3:6,
  has:function(pdf,n){return this.L.some(function(e){return e.pdf===pdf&&e.n===n})},
  get:function(pdf,n){for(var i=0;i<this.L.length;i++){var e=this.L[i];if(e.pdf===pdf&&e.n===n){this.L.splice(i,1);this.L.unshift(e);return e.v}}return null},
  peek:function(pdf,n){var e=this.L.filter(function(e){return e.pdf===pdf&&e.n===n})[0];return e?e.v:null},
  put:function(pdf,n,v,ahead){this.L=this.L.filter(function(e){return !(e.pdf===pdf&&e.n===n)});if(ahead)this.L.splice(1,0,{pdf:pdf,n:n,v:v});else this.L.unshift({pdf:pdf,n:n,v:v});if(this.L.length>this.max)this.L.length=this.max},
  clear:function(){this.L=[]}};
function pageApply(n,vp,segs,fills,texts,hit){
  try{localStorage.setItem(lastPageKey(),String(n))}catch(e){}
  if(hit)S.bg=null;
  S.pageNum=n;S.pw=vp.width;S.ph=vp.height;S.segs=segs;S.fills=fills;S.texts=texts;
  if(hit){S.D=hit.D;S.grid=hit.grid;S.cell=hit.cell;S.circles=hit.circles}else buildDark();
  var pn='';
  var joined=texts.map(function(t){return t.s}).join(' ');
  var mm=joined.match(/E\s*-\s*\d{3,4}/g);
  if(mm)pn=mm[mm.length-1].replace(/\s+/g,'');pn=pgNoOf(n)||pn;
  $('pageInfo').textContent=n+'쪽 '+(pn?'· '+pn+' ':'')+'· 선 '+segs.length.toLocaleString()+'개';
  S.pageName=pn;
  fitView();
  /* 저장된 심벌을 이 쪽에 적용 */
  S.groups=S.groups.filter(function(g){return !g.auto});S.auto={mode:null};
  S.groups.forEach(function(g){g.manual=[];g.hits=findHits(g)});
  renderGroups();draw();
  $('hint').textContent=modeHint();
  if($('pageSel'))$('pageSel').value=n;$('pageNo').value=n;
  S.pageLoading=false;S.mdl=null;if(S.mode==='mdl'){mdlLoad();renderMdlPanel()}if(typeof fillPageSelect==='function'&&S.idx&&!(vBig()&&$('pageSel').options.length>1))fillPageSelect();
  winSend(n);
  if(hit&&hit.snap){S.groups=S.groups.concat(hit.snap.groups);S.auto=hit.snap.auto;renderGroups();renderAutoPanel();renderSumTable();draw()}else autoSoon();
}
/* 자동 집계는 쪽을 연 바로 뒤에. 크게 볼 때는 넘기고 확대하는 것이 먼저라 손을 뗀 지 1초 뒤에 */
var autoT=0;function autoSoon(){clearTimeout(autoT);var f=function(){if(vBig()&&(VW.hold||vBusy())){autoT=setTimeout(f,500);return}autoPage()};autoT=setTimeout(f,vBig()?1100:30)}
/* 쪽을 떠날 때 그 쪽의 자동 집계 결과(고친 것 포함)를 기억 → 돌아오면 다시 세지 않고 그대로 */
function pgSnapSave(){if(!S.pdf||!S.pageNum||!S.auto||S.auto.busy||!S.auto.mode)return;for(var i=0;i<PGC.L.length;i++){var e=PGC.L[i];if(e.pdf===S.pdf&&e.n===S.pageNum){e.v.snap={auto:S.auto,groups:S.groups.filter(function(g){return g.auto})};return}}}
function buildDark(){/* 큰 CAD는 블록으로 세므로 기호 맞추기용 자료를 미리 만들지 않는다(필요할 때 cadDark) */if(S.segs instanceof SegL&&S.segs.length>150000){S.D=[];S.grid={};S.cell=.5;S.circles=[];return}var o=darkOf(S.segs);S.D=o.D;S.grid=o.grid;S.cell=o.cell;S.circles=o.circles}
function darkOf(segs){
  var D=[],g={};
  segs.forEach(function(s){
    if(!s.dk||s.lw<0.3)return;
    var p=s.p,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(var i=0;i<p.length;i+=2){if(p[i]<x0)x0=p[i];if(p[i]>x1)x1=p[i];if(p[i+1]<y0)y0=p[i+1];if(p[i+1]>y1)y1=p[i+1]}
    s.cx=(x0+x1)/2;s.cy=(y0+y1)/2;s.w=x1-x0;s.h=y1-y0;s.bx0=x0;s.by0=y0;s.bx1=x1;s.by1=y1;
    D.push(s);
  });
  var cell=0.5;
  D.forEach(function(s){var k=Math.floor(s.cx/cell)*8192+Math.floor(s.cy/cell);(g[k]||(g[k]=[])).push(s)});
  return {D:D,grid:g,cell:cell,circles:findCircles(D)};
}
function near(cx,cy,w,h,tol){
  var cell=S.cell,gx=Math.floor(cx/cell),gy=Math.floor(cy/cell),r=Math.ceil(tol/cell);
  for(var a=gx-r;a<=gx+r;a++)for(var b=gy-r;b<=gy+r;b++){
    var l=S.grid[a*8192+b];if(!l)continue;
    for(var i=0;i<l.length;i++){var s=l[i];
      if(Math.abs(s.cx-cx)<=tol&&Math.abs(s.cy-cy)<=tol&&Math.abs(s.w-w)<=tol&&Math.abs(s.h-h)<=tol)return true}
  }
  return false;
}

/* ---------- 심벌 찾기 ---------- */
function sigOf(p){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(var i=0;i<p.length;i+=2){if(p[i]<x0)x0=p[i];if(p[i]>x1)x1=p[i];if(p[i+1]<y0)y0=p[i+1];if(p[i+1]>y1)y1=p[i+1]}return {cx:(x0+x1)/2,cy:(y0+y1)/2,w:x1-x0,h:y1-y0}}
function variants(g,all){
  var out=[],seen={};
  var list=all?[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1]]:[[0,0]];
  list.forEach(function(v){
    var sigs=g.tmpl.map(function(rel){
      var q=[];
      for(var i=0;i<rel.length;i+=2){
        var x=rel[i],y=rel[i+1];
        if(v[1])x=-x;
        for(var r=0;r<v[0];r++){var t=x;x=-y;y=t}
        q.push(x,y);
      }
      return sigOf(q);
    });
    var key=sigs.map(function(s){return [s.cx,s.cy,s.w,s.h].map(function(n){return n.toFixed(2)}).join(',')}).sort().join('|');
    if(!seen[key]){seen[key]=1;out.push(sigs)}
  });
  return out;
}
function findHits(g){
  var tol=parseFloat($('tol').value)||0.15,frac=(parseFloat($('frac').value)||90)/100,all=$('rot').checked;
  var res=[];
  variants(g,all).forEach(function(T){
    var ai=0,best=-1;T.forEach(function(s,i){var v=s.w+s.h;if(v>best){best=v;ai=i}});
    var a=T[ai];
    for(var k=0;k<S.D.length;k++){
      var s=S.D[k];
      if(Math.abs(s.w-a.w)>tol||Math.abs(s.h-a.h)>tol)continue;
      var dx=s.cx-a.cx,dy=s.cy-a.cy,ok=0;
      for(var j=0;j<T.length;j++){if(near(T[j].cx+dx,T[j].cy+dy,T[j].w,T[j].h,tol))ok++}
      if(ok/T.length>=frac)res.push({x:dx,y:dy,f:ok/T.length});
    }
  });
  /* 중복 제거 */
  res.sort(function(a,b){return b.f-a.f});
  var thr=Math.max(0.6,0.35*Math.min(g.tw,g.th)),kept=[],cell=Math.max(thr,1),idx={};
  res.forEach(function(h){
    var gx=Math.floor(h.x/cell),gy=Math.floor(h.y/cell),dup=false;
    for(var a=gx-1;a<=gx+1&&!dup;a++)for(var b=gy-1;b<=gy+1&&!dup;b++){
      var l=idx[a+','+b];if(!l)continue;
      for(var i=0;i<l.length;i++){if(Math.hypot(l[i].x-h.x,l[i].y-h.y)<thr){dup=true;break}}
    }
    if(!dup){kept.push(h);var key=gx+','+gy;(idx[key]||(idx[key]=[])).push(h)}
  });
  return kept.map(function(h){return {x:h.x,y:h.y,off:false}});
}
function addGroupFromBox(x0,y0,x1,y1,name){
  var minx=Math.min(x0,x1),maxx=Math.max(x0,x1),miny=Math.min(y0,y1),maxy=Math.max(y0,y1);
  var sel=S.D.filter(function(s){return s.bx0>=minx&&s.bx1<=maxx&&s.by0>=miny&&s.by1<=maxy});
  if(!sel.length){toast('선택한 범위에 심벌 선이 없습니다. 심벌 전체가 네모 안에 들어오게 다시 지정해 주세요.');return null}
  var X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;
  sel.forEach(function(s){X0=Math.min(X0,s.bx0);Y0=Math.min(Y0,s.by0);X1=Math.max(X1,s.bx1);Y1=Math.max(Y1,s.by1)});
  var cx=(X0+X1)/2,cy=(Y0+Y1)/2;
  var tmpl=sel.map(function(s){var r=[];for(var i=0;i<s.p.length;i+=2){r.push(s.p[i]-cx,s.p[i+1]-cy)}return r});
  var n=S.groups.length+1;
  var g={id:Date.now()+Math.floor(Math.random()*1000),name:name||('심벌 '+n),color:COLORS[(n-1)%COLORS.length],expected:'',
    tmpl:tmpl,cx:cx,cy:cy,tw:X1-X0,th:Y1-Y0,hits:[],manual:[],show:true};
  g.hits=findHits(g);
  S.groups.push(g);S.active=g.id;saveGroups();renderGroups();draw();
  if(sel.length<3)toast('선택한 선이 '+sel.length+'개뿐이라 다른 도형이 섞여 잡힐 수 있습니다. 심벌 전체를 포함해 주세요.',5200);
  return g;
}
function count(g){var c=g.manual.length;g.hits.forEach(function(h){if(!h.off)c++});return c}

/* ---------- 그룹 화면 ---------- */
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
function renderSumTable(){
  var t=$('sum');
  if(!S.groups.length){t.innerHTML='<tr><td class="empty">아직 지정한 심벌이 없습니다.</td></tr>';return}
  var h='<tr><th>이름</th><th class="n">찾음</th><th class="n">표기</th><th class="n">차이</th></tr>';
  S.groups.forEach(function(g){
    var c=count(g),e=g.expected!==''?parseFloat(g.expected):NaN;
    h+='<tr><td>'+esc(g.name)+'</td><td class="n">'+c+'</td><td class="n">'+(isNaN(e)?'-':e)+'</td><td class="n">'+(isNaN(e)?'-':(c-e>0?'+':'')+(c-e))+'</td></tr>';
  });
  t.innerHTML=h;
}
function saveGroups(){
  try{localStorage.setItem('dm-groups-v1',JSON.stringify(S.groups.filter(function(g){return !g.auto}).map(function(g){return {name:g.name,color:g.color,tmpl:g.tmpl,cx:g.cx,cy:g.cy,tw:g.tw,th:g.th,px:g.px}})))}catch(e){}
}
function loadGroups(){
  try{
    var raw=localStorage.getItem('dm-groups-v1');if(!raw)return;
    JSON.parse(raw).forEach(function(o,i){S.groups.push({id:Date.now()+i,name:o.name,color:o.color,expected:'',px:o.px,tmpl:o.tmpl||[],cx:o.cx,cy:o.cy,tw:o.tw,th:o.th,hits:[],manual:[],show:true})});
    if(S.groups.length)S.active=S.groups[0].id;
  }catch(e){}
}

