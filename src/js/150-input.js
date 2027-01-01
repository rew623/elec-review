/* ---------- 조작 ---------- */
function setMode(m){
  S.mode=m;
  [['pan','modePan'],['mark','modeMark'],['sel','modeSel'],['fix','modeFix'],['mdl','modeMdl']].forEach(function(a){$(a[1]).setAttribute('aria-pressed',a[0]===m?'true':'false')});
  $('hint').textContent=modeHint();
  if(m==='mdl'&&!S.mdl&&S.segs.length)mdlLoad();
  if(m!=='align')S.al=null;
  if(m!=='mark')S.mkPend=null;
  if(m==='mark')S.insp='mark';else if(m==='mdl')S.insp='mdl';else if(S.insp==='mdl')S.insp='guide';
  renderMdlPanel();renderMarkPanel();if(typeof setInsp==='function')setInsp(S.insp);draw();
}
function modeHint(){
  if(!S.segs.length)return S.pdf?'쪽 번호를 입력하고 ‘열기’를 누르세요.':'PDF를 열면 여기에 도면이 표시됩니다.';
  return S.mode==='pan'?S.cad?'':'한 손가락으로 이동, 두 손가락으로 확대·축소 (PC는 휠).':
    S.mode==='sel'?S.cad?'셀 심벌 하나를 네모로 감싸세요. 같은 모양을 도면 전체에서 찾아요.':'확대한 뒤, 심벌 하나가 완전히 들어오게 네모로 드래그하세요.':
    S.mode==='mark'?'이상한 곳을 누르면 검토 표시가 생겨요. 표시를 누르면 고칠 수 있어요. 끌면 화면 이동.':
    S.mode==='align'?alHint():
    S.mode==='mdl'?'오른쪽(아래) 모델링 도구를 고르고 도면을 눌러요. 끌면 화면 이동.':
    '동그라미를 누르면 제외/복구, 빈 곳을 누르면 선택한 그룹에 직접 추가됩니다.';
}
var ptrs={},pinch=null,drag=null;
function pos(e){var r=stage.getBoundingClientRect();return {x:e.clientX-r.left-stage.clientLeft,y:e.clientY-r.top-stage.clientTop}}/* 그림(cv)은 움직이는 동안 옮겨지므로 도면 칸 기준으로 */
function toPage(p){return {x:S.view.x+p.x/S.view.z,y:S.view.y+p.y/S.view.z}}
function cvDown(e){
  if(SU.on&&suPalm(e))return;/* 펜슬로 쓰는 중에 닿은 손바닥 */
  VW.ms=e.pointerType==='mouse';if(VW.turn)vFin(true);S.clamp=(S.clamp||0)+1;/* 미끄러지던 것 멈춤 */
  try{cv.setPointerCapture(e.pointerId)}catch(x){}ptrs[e.pointerId]=pos(e);
  if(e.button===1){/* 휠을 누르고 끌면 어떤 상태에서든 이동(CAD처럼) */e.preventDefault();var w=pos(e);drag={sx:w.x,sy:w.y,vx:S.view.x,vy:S.view.y,moved:false,mid:true,start:toPage(w)};S.sel=null;return}
  var ids=Object.keys(ptrs);
  if(ids.length===2){
    suCancel();if(drag&&drag.sw===1)vTrans(0);var a=ptrs[ids[0]],b=ptrs[ids[1]];pinch={d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),z:S.view.z,p:toPage({x:(a.x+b.x)/2,y:(a.y+b.y)/2})};drag=null;S.sel=null;
  }else{
    var p=pos(e);drag={sx:p.x,sy:p.y,vx:S.view.x,vy:S.view.y,moved:false,start:toPage(p)};
    if(S.mode==='mdl'&&S.mdl&&mdlDragStart(drag.start))drag.m=1;else if(S.mode==='dr'&&SU.pal&&suDown(drag.start,e))drag.m=4;else if(S.mode==='dr'&&drDragStart(drag.start,e.pointerType))drag.m=2;else if(S.mode==='pv'&&pvDragStart(drag.start,e.pointerType))drag.m=3;
    if((S.mode==='sel'||S.mode==='er'||S.mode==='fix'&&(ED.box||e.shiftKey))&&S.segs.length){S.sel={x0:drag.start.x,y0:drag.start.y,x1:drag.start.x,y1:drag.start.y}}
  }
}
cv.addEventListener('pointerdown',cvDown);/* 브라우저가 튕기기(플링)로 여기면 바로 다음 단추 누름을 먹어 버린다 */cv.addEventListener('touchmove',function(e){if(e.cancelable)e.preventDefault()},{passive:false});
/* 도면을 넘기는 중에는 그림이 옆으로 나가 있어 손가락이 빈 바탕에 닿는다 */stage.addEventListener('pointerdown',function(e){if(e.target===stage&&S.segs.length)cvDown(e)});
cv.addEventListener('pointermove',function(e){
  if(!ptrs[e.pointerId])return;ptrs[e.pointerId]=pos(e);
  var ids=Object.keys(ptrs);
  if(ids.length===2&&pinch){
    var a=ptrs[ids[0]],b=ptrs[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    /* 두 손가락: 처음 잡은 자리가 손가락 가운데를 따라오게(확대와 이동을 한 번에) */
    DR.dg=null;zoomAt(pinch.z*d/pinch.d/S.view.z,mx,my);S.view.x=pinch.p.x-mx/S.view.z;S.view.y=pinch.p.y-my/S.view.z;return;
  }
  if(!drag)return;if(drag.m===4){suMove(e);return}var p=pos(e);
  if(Math.hypot(p.x-drag.sx,p.y-drag.sy)>4)drag.moved=true;
  if(!drag.mid&&(S.mode==='sel'||S.mode==='er'||S.mode==='fix')&&S.sel){var q=toPage(p);S.sel.x1=q.x;S.sel.y1=q.y;draw()}
  else if(drag.m){if(drag.moved)(drag.m===3?pvDragMove:drag.m===2?drDragMove:mdlDragMove)(toPage(p))}
  else if(drag.moved){vTrack(drag,p,e);if(pgDrag(drag,p,e))return;S.view.x=drag.vx-(p.x-drag.sx)/S.view.z;S.view.y=drag.vy-(p.y-drag.sy)/S.view.z;vdraw()}
});
function endPtr(e){
  var had=ptrs[e.pointerId],pin=pinch;delete ptrs[e.pointerId];var rest=Object.keys(ptrs);
  if(rest.length<2)pinch=null;
  if(pin&&rest.length===1){/* 한 손가락을 먼저 떼면 남은 손가락으로 이어서 이동 */var r1=ptrs[rest[0]];drag={sx:r1.x,sy:r1.y,vx:S.view.x,vy:S.view.y,moved:true,pz:1,start:toPage(r1)};return}
  if(!had||!drag)return;if(e.button===2&&!drag.moved&&e.pointerType==='mouse'){drag=null;return}/* 오른쪽 단추는 차림표(720)·캐드의 끝(538) */
  if(drag.m===4){if(!suUp(e))return drag=null;drag.m=0;drag.moved=false}/* 펜슬로 톡 누른 것은 누름으로 */
  var d=drag;drag=null;if(d.sw===1){pgDrop(d,had,e.type==='pointerup');return}if(d.sw===2){if(e.type==='pointerup'&&Math.abs(d.off)>36)pgTurn(d.off<0?1:-1);return}if(d.moved&&!(e.type==='pointerup'&&!d.m&&!d.pz&&!d.mid&&!S.sel&&e.pointerType!=='mouse'&&vGlide(d,e)))viewClamp();
  if(d.mid){if(!d.moved&&S.midT&&Date.now()-S.midT<400){fitView();draw()}S.midT=Date.now();return}/* 휠 두 번 누르기 = 전체 맞춤 */
  if(d.m&&(d.m===1||d.moved)){(d.m===3?pvDragEnd:d.m===2?drDragEnd:mdlDragEnd)();return}DR.dg=null;
  if(S.mode==='pv'){if(!d.moved)pvTap(d.start);return}
  if(S.mode==='dr'&&!d.moved&&S.segs.length){if(SU.pal&&suTool1(d.start,e))return;drTap(d.start,e.pointerType!=='mouse');return}
  if(S.mode==='mdl'&&!d.moved&&S.segs.length){if(!S.mdl)mdlLoad();mdlTap(d.start);return}
  if(NM.pin&&!d.moved&&S.segs.length&&nmPinTap(d.start))return;
  if(S.mode==='mark'&&!d.moved&&S.segs.length){mkTap(d.start);return}
  if(S.mode==='align'&&!d.moved&&S.segs.length){ovTap(d.start);return}
  if((S.mode==='pan'||S.mode==='fix')&&!d.moved&&S.segs.length){if(SU.on&&suTap(d.start,e.pointerType!=='mouse'))return;var mh=mkHit(d.start);if(mh){mkForm(mh,false);return}if(S.mode==='pan'){var dh=!SU.on&&drHere().length&&drHit(d.start,e.pointerType!=='mouse');if(dh){setMode('dr');DR.sel=dh;drBar();draw();return}if(ahHit(d.start)||rvOff(d.start))return;/* 감독용은 [검토]를 켰을 때만(전체 배치에서 장 고르기는 늘) */if((SU.on!==1||SU.ck||S.cad&&!S.cadS)&&(S.cad?cxTap(d.start):pxTap(d.start))){S.tapT=0;return}/* 빈 곳 두 번: 그 자리 크게 ↔ 전체 맞춤 */var n=Date.now();if(S.tapT&&n-S.tapT<340&&Math.hypot(d.sx-S.tapX,d.sy-S.tapY)<28){S.tapT=0;if(S.view.z>S.fitZ*1.6)vTo(fitNow(),220);else vZoomTo(3.2,d.sx,d.sy);return}S.tapT=n;S.tapX=d.sx;S.tapY=d.sy}}
  if(S.mode==='fix'){var fs=S.sel;S.sel=null;if(!S.segs.length)return;if(fs&&d.moved&&Math.abs(fs.x1-fs.x0)*S.view.z>8&&Math.abs(fs.y1-fs.y0)*S.view.z>8)eqBox(fs.x0,fs.y0,fs.x1,fs.y1);else if(!d.moved)eqTap(d.start);else if(fs)draw();return}
  if(S.mode==='er'){var er=S.sel;S.sel=null;if(S.segs.length){if(er&&d.moved&&Math.abs(er.x1-er.x0)*S.view.z>8&&Math.abs(er.y1-er.y0)*S.view.z>8)erBox(er.x0,er.y0,er.x1,er.y1);else if(!d.moved)erTap(d.start)}draw();return}
  if(S.mode==='sel'&&S.sel){
    var q=S.sel;S.sel=null;
    if(Math.abs(q.x1-q.x0)*S.view.z>8&&Math.abs(q.y1-q.y0)*S.view.z>8){if(S.assign)assignFromBox(q.x0,q.y0,q.x1,q.y1);else addGroupFromBox(q.x0,q.y0,q.x1,q.y1)}
    else toast('네모를 조금 더 크게 드래그해 주세요.');
    draw();
  }
}
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
var whT=0;cv.addEventListener('wheel',function(e){e.preventDefault();VW.ms=1;var p=pos(e),dy=Math.max(-140,Math.min(140,e.deltaY*(e.deltaMode?33:1)));zoomAt(Math.exp(-dy*.0021),p.x,p.y);clearTimeout(whT);whT=setTimeout(viewClamp,260)},{passive:false});
cv.addEventListener('mousedown',function(e){if(e.button===1)e.preventDefault()});
/* 손을 떼었을 때: 도면이 화면 밖으로 거의 다 나갔을 때만 되돌린다. 마우스는 캐드처럼 도면의 15%만 보이면 그대로 두고, 손가락은 65%(그쪽 끝에서 더 밀면 다음 장이라 너무 멀리 가지 않게).
   전에는 화면의 18%만 비어도 끌려와 표제란·가장자리를 가운데에 놓고 볼 수 없었다(사용자가 답답해함) */
function vBound(v){var R=fitBox(),r=stage.getBoundingClientRect(),tp=fitTop()/v.z,bt=fitBot()/v.z,lt=fitLt()/v.z,W=(r.width-fitRt())/v.z-lt,H=r.height/v.z-tp-bt,fr=VW.ms||SU.lk/* 이 장에 고정: 가장자리 너머까지 */,k=fr?.15:.65,ax=function(p,s,q){if(!fr&&p<=s)return (p-s)/2;var m=Math.min(p,s)*k;return Math.max(m-s,Math.min(p-m,q))};return {z:v.z,x:R.x+ax(R.w,W,v.x-R.x+lt)-lt,y:R.y+ax(R.h,H,v.y-R.y+tp)-tp}}
function viewClamp(){if(!S.pw||!S.ph||!S.segs.length||pinch||drag)return;var v=S.view;if(v.z<S.fitZ*(VW.ms?.4:.985)){vTo(fitNow(),190);return}var b=vBound(v);if(Math.abs(b.x-v.x)+Math.abs(b.y-v.y)<.5/v.z)return;vTo(b,170)}

/* 마지막으로 연 도면은 이 기기 브라우저(IndexedDB)에 저장해 두고, 다음에 도면 화면에 들어가면 자동으로 연다(서버로는 보내지 않음) */
var PDFSAVE={
  db:function(){return new Promise(function(res,rej){var q=indexedDB.open('elec-review-pdf',1);q.onupgradeneeded=function(){q.result.createObjectStore('f')};q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}})},
  put:function(f){return PDFSAVE.db().then(function(d){return new Promise(function(res,rej){var t=d.transaction('f','readwrite');t.objectStore('f').put(f,'last');t.objectStore('f').put({name:f.name,type:f.type,mod:f.lastModified,vw:f.vw||null},'meta');t.oncomplete=res;t.onerror=rej})})},
  get:function(){return PDFSAVE.db().then(function(d){return new Promise(function(res,rej){var t=d.transaction('f','readonly'),a=t.objectStore('f').get('last'),m=t.objectStore('f').get('meta');t.oncomplete=function(){res(a.result?{blob:a.result,meta:m.result||{}}:null)};t.onerror=rej})})}
};
$('pdfFile').addEventListener('click',function(){if(ls('ed-cad-used'))cadWarm()});
$('pdfFile').addEventListener('change',function(e){var fl=[].slice.call(e.target.files||[]);if(fl.length>1){e.target.value='';cxsOpen(fl);return}var f=fl[0];if(f&&/\.(dwg|dxf)$/i.test(f.name)){openCad(f);return}if(f){openPdf(f);PDFSAVE.put(f).catch(function(){toast('도면을 이 기기에 저장하지 못했습니다(저장 공간 부족일 수 있음). 다시 켜면 다시 열어야 합니다.',5000)})}});
/* 켤 때는 열지 않는다(캐드 도면을 열면 도면 화면으로 끌려가서, 켤 때마다 그 창이 떴다). 도면·검토 화면에 들어갔는데 열린 것이 없을 때 한 번 */
function lastOpen(t){if(PDFSAVE.did||S.file||/[?&]win=2/.test(location.search)||!/^(cls|qty|sum|qa|spec|cab|cmp)$/.test(t))return;var no=function(){return !!(S.file||S.pdf||S.loading||S.opn||SU.on||S.tab!==t)};setTimeout(function(){if(PDFSAVE.did||no())return;PDFSAVE.did=1;PDFSAVE.get().then(async function(r){if(!r)return;var m=r.meta,f=m.fx?await fxLast(m.fx):vwTag(new File([r.blob],m.name||'도면.pdf',{type:m.type||'application/pdf',lastModified:m.mod||Date.now()}),m.vw);if(!f||no()){PDFSAVE.did=0;return}await openPdf(f);if(S.file===f&&S.tab==='qty'&&t!=='qty')setTab(t)}).catch(function(){})},300)}
$('goPage').addEventListener('click',function(){loadPage(parseInt($('pageNo').value,10)||1)});
$('pageNo').addEventListener('keydown',function(e){if(e.key==='Enter')loadPage(parseInt($('pageNo').value,10)||1)});
$('modePan').addEventListener('click',function(){setMode('pan')});
$('modeSel').addEventListener('click',function(){setMode('sel')});
$('modeFix').addEventListener('click',function(){setMode('fix')});$('modeEr').addEventListener('click',function(){setMode(S.mode==='er'?'pan':'er')});$('plotBtn').addEventListener('click',function(){plSheet()});
$('modeMdl').addEventListener('click',function(){setMode(S.mode==='mdl'?'pan':'mdl')});
$('zin').addEventListener('click',function(){var r=stage.getBoundingClientRect();vZoomTo(1.6,r.width/2,r.height/2)});
$('zout').addEventListener('click',function(){var r=stage.getBoundingClientRect();vZoomTo(1/1.6,r.width/2,r.height/2)});
$('zfit').addEventListener('click',function(){vTo(fitNow(),200)});
$('stageOpen').addEventListener('click',function(){$('pdfFile').click()});
$('liteBtn').addEventListener('click',function(){liteSheet()});
$('winBtn').addEventListener('click',function(){if(!S.pdf){toast('먼저 도면을 열어 주세요.');return}winSheet()});
['tol','frac','rot'].forEach(function(id){$(id).addEventListener('change',function(){S.groups.forEach(function(g){g.hits=findHits(g)});renderGroups();draw()})});
$('clearBtn').addEventListener('click',function(){var k=S.groups;S.groups=k.filter(function(g){return g.auto});pxOff();saveGroups();renderGroups();draw();snack('직접 지정한 심벌을 모두 지웠어요','되돌리기',function(){S.groups=k;saveGroups();renderGroups();draw()})});
$('copyBtn').addEventListener('click',function(){
  var rows=[['쪽','도면번호','이름','찾은 수','도면 표기','차이']];
  S.groups.forEach(function(g){var c=count(g),e=g.expected!==''?parseFloat(g.expected):'';rows.push([S.pageNum,S.pageName||'',g.name,c,e,e===''?'':c-e])});
  var txt=rows.map(function(r){return r.join('\t')}).join('\n');
  function fb(){var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');$('copyNote').textContent='복사했습니다. 엑셀에 붙여넣으세요.'}catch(e){$('copyNote').textContent='복사하지 못했습니다. 아래 내용을 직접 선택해 복사해 주세요.'}document.body.removeChild(ta)}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){$('copyNote').textContent='복사했습니다. 엑셀에 붙여넣으세요.'},fb)}else fb();
});
/* 화면 크기가 바뀌면(폰 돌리기·옆 칸 열기): 전체 맞춤으로 보고 있었으면 새 크기에 다시 맞추고, 확대해 보고 있었으면 보던 가운데를 지킨다 */
var stSz=null;
function stResize(){var r=stage.getBoundingClientRect(),o=stSz,v=S.view,z=S.fitZ;if(r.width<10||r.height<10)return;if(o&&Math.abs(o[0]-r.width)<1&&Math.abs(o[1]-r.height)<1){resize();draw();return}stSz=[r.width,r.height];resize();
  if(o&&z&&S.segs.length&&v.z){if(!(S.cad&&!S.cadS)&&Math.abs(v.z-z)<z*.06)fitView();else{var cx=v.x+o[0]/2/v.z,cy=v.y+o[1]/2/v.z;if(S.cad&&!S.cadS){var k=Math.min(r.width/o[0],r.height/o[1]);S.fitZ=z*k;if(Math.abs(v.z-z)<z*.06)v.z*=k}else S.fitZ=fitZof();v.x=cx-r.width/2/v.z;v.y=cy-r.height/2/v.z}}draw()}
window.addEventListener('resize',stResize);
if(window.ResizeObserver)new ResizeObserver(stResize).observe(stage);

/*AN-START*/
