/* ===================== v2.1 검토 작업대: 검토 표시(마크업)·검토 화면·건축도 겹쳐보기 ===================== */
var ICON={cloud:'<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.6a4.95 4.95 0 0 1-.6 9.9z"/>',phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',nav:'<path d="M12 3.5 20 20l-8-4-8 4z"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',share:'<circle cx="6" cy="12" r="2.6"/><circle cx="17.5" cy="5.8" r="2.6"/><circle cx="17.5" cy="18.2" r="2.6"/><path d="M8.3 10.8l6.9-3.7M8.3 13.2l6.9 3.7"/>',ruler:'<path d="M3 15.5 15.5 3 21 8.5 8.5 21z"/><path d="M7 11.5l2 2M10.5 8l2.5 2.5M14 4.5l2 2"/>',trash:'<path d="M4.500 6.500h15M9.500 6.500V4h5v2.500M6.500 6.500l1 13.500h9l1-13.500M10.500 10.500v6M13.500 10.500v6"/>',pc:'<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/>',home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>',sheet:'<rect x="4.5" y="3" width="15" height="18" rx="1.5"/><path d="M8 8h8M8 12h8M8 16h5"/>',review:'<rect x="4.5" y="3" width="15" height="18" rx="1.5"/><path d="m8.5 12.5 2.3 2.3 4.7-5"/>',book:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/>',pin:'<path d="M12 21s-6-5.6-6-10.5a6 6 0 0 1 12 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2"/>',layers:'<path d="m12 4 8.5 4.5L12 13 3.5 8.5z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/>',open:'<path d="M3.5 7.5V18a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5V9.5A1.5 1.5 0 0 0 19 8h-7l-2-2.5H5A1.5 1.5 0 0 0 3.5 7z"/>',table:'<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10"/>'};
function ico(n){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(ICON[n]||'')+'</svg>'}
var ECODE={lum:'LT',led:'LED',dl:'DL',ceil:'CL',pend:'PD',wall:'BR',flood:'FL',exit:'EX',sw:'SW',sensor:'SN',outlet:'OL',panel:'PB',mccb:'MC',elb:'EL',fcv:'CV',hfix:'HF',gv:'GV',cd:'CD',flex:'FX',steel:'ST',elp:'EP',box:'BX',tray:'CT',earth:'E',lpz:'LP',spd:'SPD',tr:'TR',swgr:'SG',gen:'G',ups:'UPS',pvm:'PV',mh:'MH'};
function ecodeH(id){return '<i class="ecode">'+(ECODE[id]||String(id).slice(0,3).toUpperCase())+'</i>'}

/* ---------- 검토 표시(도면 위 마크업) ---------- */
var MK_CAT=['전등','전열','동력','간선','분전반','접지·피뢰','약전·통신','소방','건축 간섭','수량·내역','표기 오류','기타'];
var MK_LV=[['chk','확인 요청','#2563eb'],['fix','수정 필요','#d97706'],['crit','중대','#dc2626']];
function mkId(){return scanKey()||('cad|'+(S.pageName||''))}
function mkLoad(){var id=mkId();if(S.mkFor===id&&S.mk)return S.mk;S.mkFor=id;S.mk=null;try{S.mk=JSON.parse(localStorage.getItem('ed-mk-'+id)||'null')}catch(e){}if(!S.mk||!S.mk.list)S.mk={list:[],chk:{},n:0};if(!S.mk.chk)S.mk.chk={};return S.mk}
function mkSave(){try{S.mk.mt=Date.now();localStorage.setItem('ed-mk-'+mkId(),JSON.stringify(S.mk))}catch(e){toast('저장 공간이 부족해 검토 표시를 저장하지 못했어요.')}}
/* m.also = [[쪽,x,y]…] 같은 의견의 관련 도면 자리(같은 번호로 그림) */
function mkOn(m,p){if(m.pg===p)return [m.x,m.y];var a=(m.also||[]).filter(function(q){return q[0]===p})[0];return a?[a[1],a[2]]:null}
function mkHere(){return mkLoad().list.filter(function(m){return mkOn(m,S.pageNum)})}
function mkLv(l){for(var i=0;i<MK_LV.length;i++)if(MK_LV[i][0]===l)return MK_LV[i];return MK_LV[0]}
function mkHit(pt){var b=null,bd=16/S.view.z;mkHere().forEach(function(m){var q=mkOn(m,S.pageNum),d=Math.hypot(q[0]-pt.x,q[1]-pt.y);if(d<bd){bd=d;b=m}});return b}
function mkGuess(){var k=(pageElems().st||{}).k;if(/^[tf]_/.test(k))return k.charAt(0)==='t'?'약전·통신':'소방';return {light:'전등',outlet:'전열',power:'동력',hvac:'동력',feeder:'간선',riser:'간선',sld:'간선',panel:'분전반',earth:'접지·피뢰',weak:'약전·통신',arch:'건축 간섭'}[k]||'기타'}
function mkDocNo(pg){var r=S.idx&&S.idx.filter(function(x){return x.page===pg})[0];return r?{no:r.no||'',t:r.title||''}:{no:'',t:pg===S.pageNum?pageTitle():''}}
function paintMarks(k){
  if(!S.segs.length)return;var L=mkHere();
  if(S.mode==='align'&&S.al)S.al.forEach(function(p,i){var r=9*dpr/k;ctx.strokeStyle=i%2?'#16a34a':'#ea580c';ctx.lineWidth=2*dpr/k;ctx.beginPath();ctx.moveTo(p.x-r,p.y);ctx.lineTo(p.x+r,p.y);ctx.moveTo(p.x,p.y-r);ctx.lineTo(p.x,p.y+r);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,r*.6,0,7);ctx.stroke()});
  if(!L.length)return;
  var u=dpr/k;
  L.forEach(function(m){
    var r=11*u,c=m.st==='done'?'#6b7280':mkLv(m.lv)[2],sel=S.mkSel===m.id,q=mkOn(m,S.pageNum),mx=q[0],my=q[1];
    ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(mx-r*.55,my-r*1.2);ctx.lineTo(mx+r*.55,my-r*1.2);ctx.closePath();ctx.fillStyle=c;ctx.fill();
    ctx.beginPath();ctx.arc(mx,my-r*1.9,r,0,7);ctx.fillStyle=c;ctx.fill();ctx.lineWidth=(sel?3:1.6)*u;ctx.strokeStyle=sel?'#facc15':'#fff';ctx.stroke();
    ctx.fillStyle='#fff';ctx.font='700 '+(m.id>99?9:11)*u+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(m.st==='done'?'✓':String(m.id),mx,my-r*1.9+.5*u);
  });
  ctx.textAlign='start';ctx.textBaseline='alphabetic';
}
function mkTap(pt){var h=mkHit(pt),P=S.mkPend;S.mkPend=null;if(h){mkForm(h,false);return}mkForm({pg:S.pageNum,x:pt.x,y:pt.y,cat:(P&&P.cat)||mkGuess(),lv:'fix',txt:(P&&P.txt)||'',ref:(P&&P.ref)||'',st:'open'},true)}
function mkRefs(){var o={},a=[];try{pageElems().list.filter(function(x){return x.found}).forEach(function(x){(elemOf(x.id).ref||[]).forEach(function(r){if(!o[r]&&a.length<10){o[r]=1;a.push(r)}})})}catch(e){}return a}
function mkForm(m,isNew){
  closeSheet();var refs=mkRefs();
  var h='<div class="es-head"><span class="mk-n" style="background:'+mkLv(m.lv)[2]+'">'+(isNew?'+':m.id)+'</span><div><b>'+(isNew?'검토 표시 추가':'검토 표시 '+m.id+'번')+'</b><div class="mini">'+esc((mkDocNo(m.pg).no?mkDocNo(m.pg).no+' · ':'')+(mkDocNo(m.pg).t||m.pg+'쪽'))+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
  h+='<div class="es-sec"><h4>분류</h4><div class="seg wrapseg" id="mkCat">'+MK_CAT.map(function(c){return '<button type="button" aria-pressed="'+(m.cat===c)+'" data-v="'+esc(c)+'">'+esc(c)+'</button>'}).join('')+'</div></div>';
  h+='<div class="es-sec"><h4>등급</h4><div class="seg" id="mkLv">'+MK_LV.map(function(l){return '<button type="button" aria-pressed="'+(m.lv===l[0])+'" data-v="'+l[0]+'"><i class="dot" style="background:'+l[2]+'"></i>'+l[1]+'</button>'}).join('')+'</div></div>';
  h+='<div class="es-sec"><h4>내용</h4><textarea aria-label="내용" id="mkTxt" rows="3" placeholder="예: 화장실 조명 스위치 회로 표기 없음 / 분전반 앞 작업공간 부족">'+esc(m.txt||'')+'</textarea></div>';
  h+='<div class="es-sec"><h4>근거 <span class="mini">(선택)</span></h4><input type="text" id="mkRef" value="'+esc(m.ref||'')+'" placeholder="예: KEC 232.3.9">'+(refs.length?'<div class="chips" style="margin-top:6px">'+refs.map(function(r){return '<button type="button" class="chip" data-r="'+esc(r)+'">'+esc(String(r).replace(/^K:/,'KEC ').replace(/^L:[a-z]+:/,''))+'</button>'}).join('')+'</div>':'')+'</div>';
  h+='<div class="g3 mk-act">'+(isNew?'':'<button type="button" id="mkDel">삭제</button><button type="button" id="mkDone">'+(m.st==='done'?'다시 열기':'해결로 표시')+'</button>')+'<button type="button" class="primary" id="mkOk">저장</button></div>';
  var ov=document.createElement('div');ov.className='esheet';ov.innerHTML='<div class="es-box" role="dialog" aria-label="검토 표시">'+h+'</div>';
  document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});S.m3dClose=closeSheet;
  function seg(id,key){ov.querySelectorAll('#'+id+' button').forEach(function(b){b.addEventListener('click',function(){m[key]=b.dataset.v;ov.querySelectorAll('#'+id+' button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});if(key==='lv')ov.querySelector('.mk-n').style.background=mkLv(m.lv)[2]})})}
  seg('mkCat','cat');seg('mkLv','lv');
  ov.querySelectorAll('[data-r]').forEach(function(b){b.addEventListener('click',function(){var i=$('mkRef'),v=b.textContent;i.value=i.value?(i.value.indexOf(v)<0?i.value+', '+v:i.value):v})});
  $('esX').addEventListener('click',closeSheet);
  $('mkOk').addEventListener('click',function(){
    m.txt=$('mkTxt').value.trim();m.ref=$('mkRef').value.trim();
    if(!m.txt){toast('내용을 적어 주세요.');$('mkTxt').focus();return}
    var M=mkLoad();if(isNew){m.id=++M.n;m.ts=Date.now();M.list.push(m)}S.mkSel=m.id;closeSheet();if(m.pg===S.pageNum)mkSnap(m);mkSave();renderMarkPanel();renderInsp();draw();
  });
  if(!isNew){
    $('mkDel').addEventListener('click',function(){var M=mkLoad(),mi=M.list.indexOf(m),mk=mkId();M.list=M.list.filter(function(x){return x!==m});mkSave();closeSheet();renderMarkPanel();draw();snack(m.id+'번 검토 표시를 지웠어요','되돌리기',function(){if(mkId()!==mk){toast('그 도면을 다시 열고 되돌려 주세요.');return}mkLoad().list.splice(mi,0,m);mkSave();renderMarkPanel();draw()})});
    $('mkDone').addEventListener('click',function(){m.st=m.st==='done'?'open':'done';mkSave();closeSheet();renderMarkPanel();draw()});
  }
  if(isNew)setTimeout(function(){var t=$('mkTxt');if(t)t.focus()},60);
}
function mkRows(){var M=mkLoad();return M.list.slice().sort(function(a,b){return a.pg-b.pg||a.id-b.id}).map(function(m){var d=mkDocNo(m.pg),al=(m.also||[]).map(function(q){return mkDocNo(q[0]).no||q[0]+'쪽'});return [m.id,[d.no].concat(al).filter(Boolean).join(', '),(d.t||(m.pg+'쪽'))+(al.length?' 외 '+al.length+'장':''),m.cat,mkLv(m.lv)[1],m.txt,m.ref||'',m.st==='done'?'해결':'미해결']})}
var MK_HEAD=['번호','도면번호','도면명','분류','등급','검토 의견','근거','상태'];
function mkCopy(){var R=mkRows();if(!R.length){toast('검토 표시가 아직 없어요.');return}var t=[MK_HEAD].concat(R).map(function(r){return r.map(function(c){return String(c).replace(/[\t\n]+/g,' ')}).join('\t')}).join('\n');
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('검토 의견 '+R.length+'건을 복사했어요. 엑셀·한글 표에 붙여 넣으세요.')},function(){prompt('복사해서 쓰세요',t)})}
function mkCsv(){var R=mkRows();if(!R.length){toast('검토 표시가 아직 없어요.');return}var t='\ufeff'+[MK_HEAD].concat(R).map(function(r){return r.map(function(c){c=String(c);return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(',')}).join('\r\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='검토의견_'+((S.file&&S.file.name)||'도면').replace(/\.[^.]+$/,'')+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
function renderMarkPanel(){
  var box=$('markPanel');if(!box)return;if(!S.segs.length){box.hidden=true;return}box.hidden=false;
  var M=mkLoad(),here=mkHere(),open=M.list.filter(function(m){return m.st!=='done'}).length,h='';
  h+='<div class="ph"><h2>'+ico('pin')+'검토 표시</h2><span class="mini">이 도면 '+here.length+' · 전체 '+M.list.length+' · 미해결 '+open+'</span></div>';
  h+='<div class="seg full"><button type="button" id="mkMode" aria-pressed="'+(S.mode==='mark')+'">'+(S.mode==='mark'?'표시 중 — 도면을 누르세요':'도면에 표시하기')+'</button></div><div class="seg full" style="margin-top:6px"><button type="button" id="mkRep">검토의견서</button><button type="button" id="mkPdf">표시 PDF</button><button type="button" id="mkXls">엑셀</button><button type="button" id="mkCopy">복사</button><button type="button" id="mkCsv">CSV</button></div>';
  if(here.length)h+='<div class="mk-list">'+here.slice().sort(function(a,b){return a.id-b.id}).map(function(m){return '<button type="button" class="mk-row'+(m.st==='done'?' done':'')+(S.mkSel===m.id?' sel':'')+'" data-mk="'+m.id+'"><span class="mk-n" style="background:'+(m.st==='done'?'#6b7280':mkLv(m.lv)[2])+'">'+m.id+'</span>'+(m.img?'<img class="mk-img" src="'+m.img+'" alt="">':'')+'<span class="mk-b"><b>'+esc(m.cat)+' · '+esc(mkLv(m.lv)[1])+(m.st==='done'?' · 해결':'')+'</b><span>'+esc(m.txt)+'</span>'+(m.ref?'<em>'+esc(m.ref)+'</em>':'')+'</span></button>'}).join('')+'</div>';
  else h+='<div class="mini mk-empty">이상한 곳을 발견하면 ‘도면에 표시하기’를 누르고 그 자리를 누르세요. 분류·등급·근거와 함께 저장되고, 모아서 검토의견서로 내보낼 수 있어요.</div>';
  var other={};M.list.forEach(function(m){if(!mkOn(m,S.pageNum))other[m.pg]=(other[m.pg]||0)+1});var ok=Object.keys(other);
  if(ok.length)h+='<div class="mini" style="margin-top:8px">다른 도면: '+ok.map(function(p){var d=mkDocNo(+p);return '<button type="button" class="linkbtn" data-pgo="'+p+'">'+esc(d.no||p+'쪽')+' ('+other[p]+')</button>'}).join(' ')+'</div>';
  box.innerHTML=h;
  $('mkMode').addEventListener('click',function(){setMode(S.mode==='mark'?'pan':'mark')});
  $('mkCopy').addEventListener('click',mkCopy);$('mkRep').addEventListener('click',mkReport);$('mkPdf').addEventListener('click',exportMarkedPdf);$('mkXls').addEventListener('click',mkXls);$('mkCsv').addEventListener('click',mkCsv);
  box.querySelectorAll('[data-mk]').forEach(function(b){b.addEventListener('click',function(){var m=mkLoad().list.filter(function(x){return x.id===+b.dataset.mk})[0];if(!m)return;
    if(S.mkSel===m.id){mkForm(m,false);return}S.mkSel=m.id;S.view.z=Math.max(S.view.z,S.fitZ*3);centerOn(m.x,m.y-20/S.view.z);renderMarkPanel()})});
  box.querySelectorAll('[data-pgo]').forEach(function(b){b.addEventListener('click',function(){$('pageNo').value=b.dataset.pgo;loadPage(+b.dataset.pgo)})});
}

/* ---------- 검토 화면(어두운 배경, 눈 피로 줄이기) ---------- */

function rvColors(){if(S.cad)return S.rv?{cv:'#212830',seg:'#e8edf3',seg2:'rgba(140,156,176,.5)',txt:'#a9b8c8'}:{cv:'#ffffff',seg:'#191f28',seg2:'rgba(90,104,122,.6)',txt:'#4b5866'};if(S.vs==='color')return {cv:'#0a1020',seg:'rgba(203,213,225,.62)',seg2:'rgba(96,125,170,.30)',txt:'rgba(148,163,184,.5)'};return S.rv?{cv:'#0e141b',seg:'#e3e9f0',seg2:'rgba(126,146,170,.38)',txt:'#8fa3b8'}:{cv:css('--canvas'),seg:css('--seg'),seg2:css('--seg2'),txt:css('--muted')}}

/* ---------- 건축도 겹쳐보기 ---------- */
var OV_COL=[['#f97316','주황'],['#06b6d4','청록'],['#d946ef','자주']];
function paintOv(){var o=S.ov;if(!o||!o.on||!o.c)return;ctx.save();ctx.globalAlpha=o.a;ctx.drawImage(o.c,o.dx,o.dy,o.W*o.s,o.H*o.s);ctx.restore()}
async function ovOpen(f){
  var L=lib();if(!L){toast('PDF 라이브러리를 아직 못 불러왔어요.');return}
  try{var d=await docOf(f);
    S.ov={pdf:d,name:f.name,pg:1,n:d.numPages,a:.6,col:(S.ov&&S.ov.col)||OV_COL[0][0],dx:0,dy:0,s:1,on:true,auto:true,titles:[]};S.ovOpen=true;renderOvPanel();
    for(var i=1;i<=Math.min(d.numPages,300);i++){try{var tp=await d.getPage(i),tc=await tp.getTextContent();S.ov.titles[i-1]=ovTitle(tc.items.map(function(t){return t.str}).join(' '))}catch(e){}if(i%10===0&&$('ovInfo'))$('ovInfo').textContent='도면명 읽는 중 '+i+'/'+d.numPages}
    var b=ovBest();S.ov.forPg=S.pageNum;await ovPage(b||1,true);toast(b?'같은 층 건축도('+(S.ov.titles[b-1]||b+'쪽')+')를 찾아 테두리에 맞춰 겹쳤어요.':'건축도를 겹쳤어요. 쪽을 골라 주세요.',5000)}
  catch(e){toast('건축 PDF를 열 수 없어요: '+(e&&e.message||e),5000)}
}
async function ovPage(n,fit){
  var o=S.ov;if(!o)return;n=Math.max(1,Math.min(o.n,n));o.pg=n;$('ovInfo')&&($('ovInfo').textContent='그리는 중…');
  var p=await o.pdf.getPage(n),v1=p.getViewport({scale:1}),sc=Math.min(4,Math.sqrt(1.2e7/(v1.width*v1.height))),vp=p.getViewport({scale:sc});
  var c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
  await p.render({canvasContext:g,viewport:vp}).promise;
  var im=g.getImageData(0,0,c.width,c.height),a=im.data,col=o.col,R=parseInt(col.substr(1,2),16),G=parseInt(col.substr(3,2),16),B=parseInt(col.substr(5,2),16);
  for(var i=0;i<a.length;i+=4){var l=(a[i]+a[i+1]+a[i+2])/3,al=255-l;a[i]=R;a[i+1]=G;a[i+2]=B;a[i+3]=al<18?0:Math.min(255,al*1.4)}
  g.putImageData(im,0,0);
  if(o.pg!==n)return;var al=new Uint8Array(c.width*c.height);for(var q=0,j=3;q<al.length;q++,j+=4)al[q]=a[j];o.alpha=al;o.cw=c.width;o.ch=c.height;o.c=c;o.W=S.pw;o.H=S.pw*v1.height/v1.width;o.raw=null;
  o.title=(o.titles&&o.titles[n-1])||'';if(!o.title){try{var tc=await p.getTextContent();o.title=ovTitle(tc.items.map(function(t){return t.str}).join(' '))}catch(e){o.title=''}}
  if(fit)ovFrame();ovClash();renderOvPanel();renderInsp();draw();
}
function ovTitle(s){if((s.match(/평면도|천장도|천정도|계통도|결선도|상세도/g)||[]).length>=5)return '(도면 목록)';var m=s.match(/(?:지하\s*\d+\s*층|지상\s*\d+\s*층|\d+\s*층|옥탑\s*층?|지붕|B\d+)[^\n]{0,16}?(?:평면도|천장도|천정도|입면도|단면도|배치도)/);if(m)return m[0].replace(/\s+/g,' ').trim();m=s.match(/[가-힣0-9 ]{0,12}(?:평면도|천장도|천정도|배치도)/);return m?m[0].trim():''}
function ovTap(pt){
  S.al=S.al||[];S.al.push(pt);var n=S.al.length;
  if(n<4){$('hint').textContent=alHint();draw();return}
  var o=S.ov,A=S.al;S.al=null;
  var U1={x:(A[0].x-o.dx)/o.s,y:(A[0].y-o.dy)/o.s},U2={x:(A[2].x-o.dx)/o.s,y:(A[2].y-o.dy)/o.s},du=Math.hypot(U2.x-U1.x,U2.y-U1.y),de=Math.hypot(A[3].x-A[1].x,A[3].y-A[1].y);
  if(du<1||de<1){toast('두 점이 너무 가까워요. 멀리 떨어진 두 점으로 다시 해 주세요.');setMode('pan');return}
  var s=de/du;o.s=s;o.dx=A[1].x-s*U1.x;o.dy=A[1].y-s*U1.y;toast('맞췄어요. 크기 '+(s*100).toFixed(1)+'%');ovClash();setMode('pan');setInsp('ov');
}
function alHint(){var n=(S.al||[]).length;return ['① 건축도(색 선)의 기준점 — 기둥·벽 모서리처럼 분명한 점을 누르세요.','② 전기도에서 같은 점을 누르세요.','③ 건축도에서 멀리 떨어진 두 번째 점을 누르세요.','④ 전기도에서 같은 점을 누르세요.'][n]||''}
function renderOvPanel(){
  var box=$('ovPanel');if(!box)return;if(!S.ovOpen){box.hidden=true;return}box.hidden=false;var o=S.ov,h='';
  h+='<div class="ph"><h2>'+ico('layers')+'건축도 겹쳐보기</h2><button type="button" class="linkbtn" id="ovX">닫기</button></div>';
  h+='<div class="mini">같은 층 건축 평면도 PDF를 겹쳐서 기둥·보·문·천장과 전기 기구가 부딪히는지 봐요. 건축 PDF도 이 기기 안에서만 열어요.</div>';
  h+='<span class="filebtn btn'+(o?'':' primary')+'" style="margin-top:8px;width:100%">'+ico('open')+(o?esc(o.name)+' (바꾸기)':'건축 PDF 고르기')+'<input id="ovFile" type="file" accept="application/pdf,.pdf,.dwg,.dxf"></span>';
  if(o){
    h+='<div class="ov-row"><span>쪽</span><select id="ovSel" class="ovsel">'+Array.from({length:o.n},function(x,i){return '<option value="'+(i+1)+'"'+(o.pg===i+1?' selected':'')+'>'+(i+1)+'. '+esc((o.titles&&o.titles[i])||'')+'</option>'}).join('')+'</select><button type="button" id="ovOn" aria-pressed="'+o.on+'">'+(o.on?'보이기':'숨김')+'</button></div><div class="mini" id="ovInfo"></div>';
    h+='<label class="exp" style="margin-top:6px"><input type="checkbox" id="ovAuto"'+(o.auto?' checked':'')+'> 전기 도면을 넘기면 같은 층 건축도로 자동 전환</label>';
    h+='<div class="ov-row"><span>진하기</span><input type="range" id="ovA" min="10" max="100" value="'+Math.round(o.a*100)+'"></div>';
    h+='<div class="ov-row"><span>색</span><div class="seg">'+OV_COL.map(function(c){return '<button type="button" data-oc="'+c[0]+'" aria-pressed="'+(o.col===c[0])+'"><i class="dot" style="background:'+c[0]+'"></i>'+c[1]+'</button>'}).join('')+'</div></div>';
    h+='<div class="ov-row"><span>맞추기</span><button type="button" id="ovFr">테두리 맞추기</button><button type="button" class="primary" id="ovAl">2점 맞추기</button><div class="seg"><button type="button" data-mv="-1,0" aria-label="왼쪽">←</button><button type="button" data-mv="1,0" aria-label="오른쪽">→</button><button type="button" data-mv="0,-1" aria-label="위">↑</button><button type="button" data-mv="0,1" aria-label="아래">↓</button><button type="button" data-sz="0.998" aria-label="작게">－</button><button type="button" data-sz="1.002" aria-label="크게">＋</button></div></div>';
    h+='<div class="mini">위치 '+o.dx.toFixed(1)+', '+o.dy.toFixed(1)+' · 크기 '+(o.s*100).toFixed(1)+'% <button type="button" class="linkbtn" id="ovRs">처음대로</button></div>';
    var CL=S.ovClash||[];h+='<div class="ph" style="margin-top:12px"><h2>간섭 의심 <span class="ibadge bad">'+CL.length+'</span></h2><button type="button" class="linkbtn" id="ovCl">다시 찾기</button></div>';
    h+=CL.length?'<div class="mini">등기구 자리에 건축 선(기둥·벽·보)이 많이 겹친 곳이에요. 눌러서 보고, 맞으면 검토 표시로 남기세요.</div><div class="mk-list">'+CL.slice(0,40).map(function(c,i){return '<div class="cl-row"><button type="button" class="mk-row" data-cl="'+i+'"><span class="mk-n" style="background:#ef4444">!</span><span class="mk-b"><b>'+esc(c.g.type||c.g.name||'등기구')+' · 겹침 '+Math.round(c.d*100)+'%</b><span>'+esc(c.g.desc||'')+'</span></span></button><button type="button" class="linkbtn" data-clm="'+i+'">표시</button></div>'}).join('')+'</div>':'<div class="mini">'+(S.groups.some(function(g){return g.hits.length})?'겹친 곳을 찾지 못했어요. 위치가 맞는지 먼저 확인하세요.':'이 도면에서 센 등기구가 없어 간섭을 볼 수 없어요(전등 평면도에서 써 보세요).')+'</div>';
  }
  box.innerHTML=h;
  $('ovX').addEventListener('click',function(){S.ovOpen=false;renderOvPanel();syncViewBtns()});
  $('ovFile').addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];if(f)ovOpen(f)});
  if(!o)return;
  $('ovSel').addEventListener('change',function(e){ovPage(+e.target.value,true)});$('ovAuto').addEventListener('change',function(e){o.auto=e.target.checked});
  $('ovFr').addEventListener('click',function(){if(ovFrame()){ovClash();toast('도면 테두리끼리 맞췄어요.')}else toast('테두리를 찾지 못했어요. 2점 맞추기를 써 주세요.');renderOvPanel();renderInsp();draw()});
  $('ovCl').addEventListener('click',function(){ovClash();renderOvPanel();renderInsp();draw()});
  box.querySelectorAll('[data-cl]').forEach(function(b){b.addEventListener('click',function(){var c=S.ovClash[+b.dataset.cl];S.view.z=Math.max(S.view.z,S.fitZ*6);centerOn(c.h.x,c.h.y)})});
  box.querySelectorAll('[data-clm]').forEach(function(b){b.addEventListener('click',function(){var c=S.ovClash[+b.dataset.clm];S.view.z=Math.max(S.view.z,S.fitZ*6);centerOn(c.h.x,c.h.y);mkForm({pg:S.pageNum,x:c.h.x,y:c.h.y,cat:'건축 간섭',lv:'chk',txt:(c.g.type||'')+'형 등기구가 건축 선(기둥·벽·보)과 겹침 — 위치 확인',ref:'',st:'open'},true)})});
  $('ovOn').addEventListener('click',function(){o.on=!o.on;ovClash();renderOvPanel();renderInsp();draw()});
  $('ovA').addEventListener('input',function(e){o.a=e.target.value/100;draw()});
  box.querySelectorAll('[data-oc]').forEach(function(b){b.addEventListener('click',function(){o.col=b.dataset.oc;ovPage(o.pg)})});
  $('ovAl').addEventListener('click',function(){if(!o.on){o.on=true}S.al=[];setMode('align');stage.scrollIntoView({block:'center'});toast(alHint(),5000)});
  box.querySelectorAll('[data-mv]').forEach(function(b){b.addEventListener('click',function(){var d=b.dataset.mv.split(','),st=3/S.view.z;o.dx+=d[0]*st;o.dy+=d[1]*st;ovClash();renderOvPanel();renderInsp();draw()})});
  box.querySelectorAll('[data-sz]').forEach(function(b){b.addEventListener('click',function(){var f=+b.dataset.sz,cx=S.pw/2,cy=S.ph/2;o.dx=cx-(cx-o.dx)*f;o.dy=cy-(cy-o.dy)*f;o.s*=f;renderOvPanel();draw()})});
  $('ovRs').addEventListener('click',function(){o.dx=0;o.dy=0;o.s=1;renderOvPanel();draw()});
}
function syncViewBtns(){var r=$('rvBtn'),o=$('ovBtn');if(r)r.setAttribute('aria-pressed',S.rv?'true':'false');if(o)o.setAttribute('aria-pressed',S.ovOpen?'true':'false')}
(function(){
  var r=$('rvBtn'),o=$('ovBtn'),m=$('modeMark');
  if(r)r.addEventListener('click',function(){S.rv=!S.rv;try{localStorage.setItem('ed-rv',S.rv?'1':'0')}catch(e){}syncViewBtns();draw()});
  if(o)o.addEventListener('click',function(){S.ovOpen=true;setInsp('ov');syncViewBtns();var p=$('ovPanel');if(p&&window.innerWidth<980)p.scrollIntoView({behavior:'smooth',block:'nearest'})});
  if(m)m.addEventListener('click',function(){setMode(S.mode==='mark'?'pan':'mark')});
  syncViewBtns();
})();

