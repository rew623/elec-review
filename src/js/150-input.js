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
  return S.mode==='pan'?S.cad?(S.cadS?'심벌을 누르면 같은 것을 모두 찾아 세요. 끌면 이동, 휠·두 손가락으로 확대.':'마우스 휠·두 손가락으로 확대 · 도면을 누르면 한 장으로'):'한 손가락으로 이동, 두 손가락으로 확대·축소 (PC는 휠).':
    S.mode==='sel'?S.cad?'셀 심벌 하나를 네모로 감싸세요. 같은 모양을 도면 전체에서 찾아요.':'확대한 뒤, 심벌 하나가 완전히 들어오게 네모로 드래그하세요.':
    S.mode==='mark'?'이상한 곳을 누르면 검토 표시가 생겨요. 표시를 누르면 고칠 수 있어요. 끌면 화면 이동.':
    S.mode==='align'?alHint():
    S.mode==='mdl'?'오른쪽(아래) 모델링 도구를 고르고 도면을 눌러요. 끌면 화면 이동.':
    '동그라미를 누르면 제외/복구, 빈 곳을 누르면 선택한 그룹에 직접 추가됩니다.';
}
var ptrs={},pinch=null,drag=null;
function pos(e){var r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function toPage(p){return {x:S.view.x+p.x/S.view.z,y:S.view.y+p.y/S.view.z}}
cv.addEventListener('pointerdown',function(e){
  cv.setPointerCapture(e.pointerId);ptrs[e.pointerId]=pos(e);
  var ids=Object.keys(ptrs);
  if(ids.length===2){
    var a=ptrs[ids[0]],b=ptrs[ids[1]];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:S.view.z};drag=null;S.sel=null;
  }else{
    var p=pos(e);drag={sx:p.x,sy:p.y,vx:S.view.x,vy:S.view.y,moved:false,start:toPage(p)};
    if(S.mode==='mdl'&&S.mdl&&mdlDragStart(drag.start))drag.m=true;
    if((S.mode==='sel'||S.mode==='er')&&S.segs.length){S.sel={x0:drag.start.x,y0:drag.start.y,x1:drag.start.x,y1:drag.start.y}}
  }
});
cv.addEventListener('pointermove',function(e){
  if(!ptrs[e.pointerId])return;ptrs[e.pointerId]=pos(e);
  var ids=Object.keys(ptrs);
  if(ids.length===2&&pinch){
    var a=ptrs[ids[0]],b=ptrs[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    var target=pinch.z*d/pinch.d;zoomAt(target/S.view.z,mx,my);return;
  }
  if(!drag)return;var p=pos(e);
  if(Math.hypot(p.x-drag.sx,p.y-drag.sy)>4)drag.moved=true;
  if((S.mode==='sel'||S.mode==='er')&&S.sel){var q=toPage(p);S.sel.x1=q.x;S.sel.y1=q.y;draw()}
  else if(drag.m){if(drag.moved)mdlDragMove(toPage(p))}
  else if(drag.moved){S.view.x=drag.vx-(p.x-drag.sx)/S.view.z;S.view.y=drag.vy-(p.y-drag.sy)/S.view.z;draw()}
});
function endPtr(e){
  var had=ptrs[e.pointerId];delete ptrs[e.pointerId];
  if(Object.keys(ptrs).length<2)pinch=null;
  if(!had||!drag)return;
  var d=drag;drag=null;
  if(d.m){mdlDragEnd();return}
  if(S.mode==='mdl'&&!d.moved&&S.segs.length){if(!S.mdl)mdlLoad();mdlTap(d.start);return}
  if(NM.pin&&!d.moved&&S.segs.length&&nmPinTap(d.start))return;
  if(S.mode==='mark'&&!d.moved&&S.segs.length){mkTap(d.start);return}
  if(S.mode==='align'&&!d.moved&&S.segs.length){ovTap(d.start);return}
  if((S.mode==='pan'||S.mode==='fix')&&!d.moved&&S.segs.length){var mh=mkHit(d.start);if(mh){mkForm(mh,false);return}if(S.mode==='pan'&&(S.cad?cxTap(d.start):pxTap(d.start)))return}
  if(S.mode==='fix'&&S.cad){if(!d.moved&&S.segs.length)cxFix(d.start);return}
  if(S.mode==='er'){var er=S.sel;S.sel=null;if(S.segs.length){if(er&&d.moved&&Math.abs(er.x1-er.x0)*S.view.z>8&&Math.abs(er.y1-er.y0)*S.view.z>8)erBox(er.x0,er.y0,er.x1,er.y1);else if(!d.moved)erTap(d.start)}draw();return}
  if(S.mode==='sel'&&S.sel){
    var q=S.sel;S.sel=null;
    if(Math.abs(q.x1-q.x0)*S.view.z>8&&Math.abs(q.y1-q.y0)*S.view.z>8){if(S.assign)assignFromBox(q.x0,q.y0,q.x1,q.y1);else addGroupFromBox(q.x0,q.y0,q.x1,q.y1)}
    else toast('네모를 조금 더 크게 드래그해 주세요.');
    draw();
  }else if(S.mode==='fix'&&!d.moved&&S.segs.length){
    var pt=d.start,done=false;
    S.groups.forEach(function(g){
      if(done||!g.show)return;var R=Math.max(g.tw,g.th)*0.5+1.4;
      for(var i=0;i<g.manual.length;i++){if(Math.hypot(g.manual[i].x-pt.x,g.manual[i].y-pt.y)<=R){g.manual.splice(i,1);done=true;return}}
      for(var j=0;j<g.hits.length;j++){var h=g.hits[j];if(Math.hypot(h.x-pt.x,h.y-pt.y)<=R){h.off=!h.off;done=true;S.active=g.id;return}}
    });
    if(!done){var ag=S.groups.find(function(g){return g.id===S.active});if(ag){ag.manual.push({x:pt.x,y:pt.y})}else toast('먼저 그룹을 선택해 주세요.')}
    renderGroups();draw();
  }
}
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('wheel',function(e){e.preventDefault();var p=pos(e);zoomAt(e.deltaY<0?1.25:0.8,p.x,p.y)},{passive:false});

/* 마지막으로 연 도면은 이 기기 브라우저(IndexedDB)에 저장해 두고, 앱을 다시 켜면 자동으로 연다(서버로는 보내지 않음) */
var PDFSAVE={
  db:function(){return new Promise(function(res,rej){var q=indexedDB.open('elec-review-pdf',1);q.onupgradeneeded=function(){q.result.createObjectStore('f')};q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}})},
  put:function(f){return PDFSAVE.db().then(function(d){return new Promise(function(res,rej){var t=d.transaction('f','readwrite');t.objectStore('f').put(f,'last');t.objectStore('f').put({name:f.name,type:f.type,mod:f.lastModified},'meta');t.oncomplete=res;t.onerror=rej})})},
  get:function(){return PDFSAVE.db().then(function(d){return new Promise(function(res,rej){var t=d.transaction('f','readonly'),a=t.objectStore('f').get('last'),m=t.objectStore('f').get('meta');t.oncomplete=function(){res(a.result?{blob:a.result,meta:m.result||{}}:null)};t.onerror=rej})})}
};
$('pdfFile').addEventListener('click',function(){if(ls('ed-cad-used'))cadWarm()});
$('pdfFile').addEventListener('change',function(e){var fl=[].slice.call(e.target.files||[]);if(fl.length>1){e.target.value='';plSheet(fl);return}var f=fl[0];if(f&&/\.(dwg|dxf)$/i.test(f.name)){openCad(f);return}if(f){openPdf(f);PDFSAVE.put(f).catch(function(){toast('도면을 이 기기에 저장하지 못했습니다(저장 공간 부족일 수 있음). 다시 켜면 다시 열어야 합니다.',5000)})}});
setTimeout(function(){
  try{if(/[?&]win=2/.test(location.search))throw 0;PDFSAVE.get().then(function(r){if(r&&!S.pdf&&!S.loading){var m=r.meta;openPdf(new File([r.blob],m.name||'도면.pdf',{type:m.type||'application/pdf',lastModified:m.mod||Date.now()}))}}).catch(function(){})}catch(e){}
},800);
$('goPage').addEventListener('click',function(){loadPage(parseInt($('pageNo').value,10)||1)});
$('pageNo').addEventListener('keydown',function(e){if(e.key==='Enter')loadPage(parseInt($('pageNo').value,10)||1)});
$('modePan').addEventListener('click',function(){setMode('pan')});
$('modeSel').addEventListener('click',function(){setMode('sel')});
$('modeFix').addEventListener('click',function(){setMode('fix')});$('modeEr').addEventListener('click',function(){setMode(S.mode==='er'?'pan':'er')});$('plotBtn').addEventListener('click',function(){plSheet()});
$('modeMdl').addEventListener('click',function(){setMode(S.mode==='mdl'?'pan':'mdl')});
$('zin').addEventListener('click',function(){var r=stage.getBoundingClientRect();zoomAt(1.6,r.width/2,r.height/2)});
$('zout').addEventListener('click',function(){var r=stage.getBoundingClientRect();zoomAt(1/1.6,r.width/2,r.height/2)});
$('zfit').addEventListener('click',function(){fitView();draw()});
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
window.addEventListener('resize',function(){resize();draw()});
if(window.ResizeObserver)new ResizeObserver(function(){resize();draw()}).observe(stage);

/*AN-START*/
