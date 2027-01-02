/* ===================== v2.3 도면·내역 대조: 앱이 숫자를 뽑고, 이름 맞추기·해석만 Claude에게 ===================== */
function aiLegPages(){if(!LEGRES.__k||LEGRES.__k!==scanKey()){legLoad();LEGRES.__k=scanKey()}return Object.keys(LEGRES).filter(function(k){return /^\d+$/.test(k)}).map(Number).sort(function(a,b){return a-b})}
function lightPages(){return (S.idx||[]).filter(function(r){var t=sheetType(r.title||'');return t&&t.k==='light'}).map(function(r){return r.page})}
async function countAllLight(){
  var P=lightPages();if(!P.length){toast('전등 평면도로 보이는 쪽을 찾지 못했어요.');return}
  var cur=S.pageNum,done=0;S.aiBusy=true;renderQA();
  for(var i=0;i<P.length;i++){var p=P[i];if(!S.aiBusy)break;setStatus('전등 도면 세는 중 '+(i+1)+'/'+P.length+' ('+p+'쪽)');
    try{await loadPage(p);var t0=Date.now();while(Date.now()-t0<90000){await new Promise(function(r){setTimeout(r,300)});var A=S.auto;if(S.pageNum===p&&A&&!A.busy&&A.mode)break}legStore();done++}catch(e){}
    var pr=$('aiProg');if(pr)pr.textContent=(i+1)+' / '+P.length;}
  S.aiBusy=false;setStatus('전등 도면 '+done+'장을 셌어요.');if(cur&&cur!==S.pageNum)loadPage(cur);renderQA();
}
function boqLines(max){
  var out=[];(S.qaFiles||[]).forEach(function(F){F.parts.forEach(function(p){if(!/^(jip|nae)$/.test(p.role))return;var R=p.rows;
    for(var i=Math.max(0,p.h+1);i<R.length&&out.length<max;i++){var r=R[i]||[],nm=p.role==='jip'?qS(r,1):qS(r,0),sp=p.role==='jip'?qS(r,2):qS(r,1);if(!nm)continue;
      var q=p.role==='jip'?qNum(r[6]):qNum(r[3]);if(q==null)continue;out.push([F.disc,p.role==='jip'?'집계표':'내역서',nm,sp||'',q])}})});
  return out;
}
function aiItems(r){var its=r.items||[];return its.filter(function(it){return it.bare||!its.some(function(o){return o.bare&&o.type===it.type})})}
function aiPack(){
  var pg=aiLegPages(),L=[];/* 파일 이름에는 학교 이름이 들어 있어 보내지 않는다 */
  L.push('너는 학교 전기공사 설계도서를 검토하는 전기 기술자야. 아래는 내 검토 앱이 기기 안에서 뽑은 숫자 자료야(도면 그림은 없음).');
  L.push('할 일:');
  L.push('1) 도면 수량(전등표 타입별 설명·수량, 앱이 도면에서 센 수)과 내역서·집계표 품목을 품명·규격·W수로 짝지어 표로 만들어 줘: 타입 | 도면 수량 | 내역 품목·규격 | 내역 수량 | 차이 | 판단.');
  L.push('2) 차이가 나면 이유 후보를 적어 줘(확대평면도 누락, 기호 없는 기구, 타입 오기, 할증 포함 여부 등). 등기구는 할증 없이 개수로 맞아야 해. 전선·관은 표준품셈 1-6 할증(옥내 전선 10%, 케이블 옥내 5%, 전선관 옥내 10% 등)을 감안해.');
  L.push('   콘센트·스위치는 심벌별 합계를 내역의 콘센트·스위치 품목(그리고 스위치박스·콘센트박스 수)과 맞춰 봐.');
  L.push('3) 내역에는 있는데 도면 쪽 자료에 없는 품목, 도면에는 있는데 내역에 없는 품목을 따로 적어 줘.');
  L.push('4) 마지막에 검토의견서에 바로 넣을 문장으로 지적사항을 번호 매겨 정리해 줘. 확실하지 않은 건 "확인 필요"로 표시해.');
  L.push('');L.push('## 도서: '+(S.cad?'CAD 도면':'도면 PDF')+(S.idx?' (총 '+S.idx.length+'장)':''));
  L.push('');L.push('## 도면 수량 (쪽 | 층 | 도면명 | 타입 | 설명 | 전등표 수량 | 앱이 센 수)');
  if(!pg.length)L.push('(아직 센 도면 없음)');
  pg.forEach(function(p){var r=LEGRES[p];aiItems(r).forEach(function(it){L.push([p,r.floor||'',r.pn||'',it.type,it.desc,it.qty==null?'':it.qty,it.n+(it.bare?'(기호 없는 기구 추정)':'')].join(' | '))})});
  var tot={};pg.forEach(function(p){aiItems(LEGRES[p]).forEach(function(it){var k=it.type+' '+(it.bare?'(기호 없는 기구)':it.desc);tot[k]=tot[k]||{q:0,n:0};tot[k].q+=it.qty||0;tot[k].n+=it.n||0})});
  if(pg.length){L.push('');L.push('## 타입별 합계 (타입 설명 | 전등표 합 | 센 수 합)');Object.keys(tot).forEach(function(k){L.push(k+' | '+tot[k].q+' | '+tot[k].n)})}
  symPackLines().forEach(function(x){L.push(x)});
  var B=boqLines(700);L.push('');L.push('## 내역 (분야 | 문서 | 품명 | 규격 | 수량)');if(!B.length)L.push('(내역 파일 없음)');B.forEach(function(r){L.push(r.join(' | '))});
  if(S.qaRes){L.push('');L.push('## 앱이 이미 찾은 내역 내부 문제(참고)');S.qaRes.forEach(function(c){if(c.items.length)L.push('- '+c.t+': '+c.items.length+'건')})}
  return L.join('\n');
}
function aiCardHtml(){
  var pg=aiLegPages(),lp=lightPages(),B=(S.qaFiles||[]).length;
  return '<details class="card ai-card"'+(S.aiOp?' open':'')+'><summary><b>Claude 앱에 따로 물어볼 때</b><small>안 해도 돼요 — 검토는 앱이 이미 했고, 결과는 검토 목록에 있어요</small></summary>'+
   '<ol class="ai-steps">'+(S.cad?'<li class="ok"><b>도면 수량</b><span>캐드 도면은 앱이 저절로 세요</span></li>':'<li class="'+(pg.length?'ok':'')+'"><b>도면 수량 모으기</b><span>'+(pg.length?'센 도면 '+pg.length+'장':'아직 없음')+(lp.length?' · 전등 도면 '+lp.length+'장':'')+'</span>'+(lp.length?'<button type="button" id="aiCount"'+(S.aiBusy?' disabled':'')+'>'+(S.aiBusy?'세는 중… <span id="aiProg"></span>':'전등 도면 전부 세기')+'</button>':'')+'</li>'+
   symStepHtml())+'<li class="'+((S.an&&S.an.panels||[]).length?'ok':'')+'"><b>분전반 회로</b><span>'+((S.an&&S.an.panels||[]).length?'결선도에서 읽은 분전반 '+S.an.panels.length+'면 · 차단기 규격별 수량 포함':'분전반 결선도를 찾지 못했어요')+'</span></li>'+'<li class="'+(B?'ok':'')+'"><b>내역 넣기</b><span>'+(B?'파일 '+B+'개':'위에서 엑셀을 넣으세요')+'</span></li>'+
   '<li><b>Claude에게 맡기기</b><span>자료를 복사해 Claude 앱에 붙여 넣으면, 품명 짝짓기·차이 원인·의견서 문장을 만들어 줘요.</span><div class="g3"><button type="button" class="primary" id="aiCopy">대조 자료 복사</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Claude 열기</a><button type="button" id="aiView">미리 보기</button></div></li></ol>'+
   '<div class="mini">보내는 것: 도면명·타입·수량 숫자와 내역 품목 표뿐이에요. 도면 그림과 PDF 파일은 이 기기 밖으로 나가지 않아요. 복사·붙여넣기는 직접 하시는 거라 무엇이 가는지 미리 보기로 확인할 수 있어요.</div><pre class="ai-pre" id="aiPre" hidden></pre></details>';
}
function symStepHtml(){var G=symGroups(),R=grpLoad(),n=Object.keys(R).length,P=symPages();return '<li class="'+(n?'ok':'')+'"><b>콘센트·스위치 세기</b><span>'+(G.length?'지정한 심벌 '+G.length+'종'+(n?' · 센 도면 '+n+'장':''):'심벌을 한 번 지정하면 모든 도면에서 같은 모양을 찾아 세요')+(P.length?' · 전열·전등 도면 '+P.length+'장':'')+'</span><div class="g3"><button type="button" id="symPick">심벌 지정'+(G.length?'·추가':'')+'</button>'+(G.length&&P.length?'<button type="button" id="symCount"'+(S.symBusy?' disabled':'')+'>'+(S.symBusy?'세는 중… <span id="symProg"></span>':'전부 세기')+'</button>':'')+'</div></li>'}
function bindAi(){var dt=document.querySelector('#v-qa details.ai-card');if(dt)dt.addEventListener('toggle',function(){S.aiOp=dt.open});
  var sp=$('symPick');if(sp)sp.addEventListener('click',symStart);var sc=$('symCount');if(sc)sc.addEventListener('click',function(){if(!S.symBusy)countAllSym()});
  var c=$('aiCount');if(c)c.addEventListener('click',function(){if(!S.aiBusy)countAllLight()});
  var cp=$('aiCopy');if(cp)cp.addEventListener('click',async function(){var t=clMaskTx(await aiPackFull());S.aiCopied=true;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('대조 자료를 복사했어요('+t.length.toLocaleString()+'자). Claude 앱에 붙여 넣으세요.',5000)},function(){var p=$('aiPre');p.hidden=false;p.textContent=t;toast('자동 복사가 안 돼요. 아래 글을 길게 눌러 복사하세요.')})});
  var v=$('aiView');if(v)v.addEventListener('click',async function(){var p=$('aiPre');p.hidden=!p.hidden;if(!p.hidden){p.textContent='만드는 중…';p.textContent=clMaskTx(await aiPackFull())}});
  var sx=$('spxGo');if(sx)sx.addEventListener('click',async function(){sx.disabled=true;sx.textContent='읽는 중…';S.spx=await specCross();renderQA()});
}
var _renderQA0=renderQA;renderQA=function(){_renderQA0.apply(this,arguments);var box=$('v-qa');if(!box)return;var d=document.createElement('div');d.innerHTML=aiCardHtml();var first=box.querySelector('.card');var ai=d.firstChild;if(first)first.after(ai);else box.appendChild(ai);var d2=document.createElement('div');d2.innerHTML=specCrossCard();var sc=d2.firstChild;ai.after(sc);var d3=document.createElement('div');d3.innerHTML=doubtCardHtml();sc.after(d3.firstChild);bindAi();bindDoubt()};

/* ===================== v2.4 프로젝트·차수(초안·1차·2차…) 보관과 차수 비교 — 모두 이 기기 안(IndexedDB) ===================== */
var PDB={
  db:function(){if(PDB._d)return PDB._d;return PDB._d=new Promise(function(res,rej){var q=indexedDB.open('elec-review-proj',1);q.onupgradeneeded=function(){q.result.createObjectStore('meta');q.result.createObjectStore('blob')};q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}})},
  tx:function(st,mode,fn){return PDB.db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(st,mode),o=t.objectStore(st),r=fn(o);t.oncomplete=function(){res(r&&r.result)};t.onerror=function(){rej(t.error)}})})},
  list:function(){return PDB.tx('meta','readonly',function(o){return o.get('list')}).then(function(v){return v||[]})},
  save:function(L){S.projs=L;return PDB.tx('meta','readwrite',function(o){o.put(L,'list')})},
  put:function(id,blob){return PDB.tx('blob','readwrite',function(o){o.put(blob,id)})},
  get:function(id){return PDB.tx('blob','readonly',function(o){return o.get(id)})},
  del:function(id){return PDB.tx('blob','readwrite',function(o){o.delete(id)})}
};
function pid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
try{S.cur=JSON.parse(localStorage.getItem('ed-cur')||'null')}catch(e){S.cur=null}
function curProj(){return (S.projs||[]).filter(function(p){return S.cur&&p.id===S.cur.p})[0]||null}
function curRev(){var p=curProj();return p&&revAll(p).filter(function(r){return r.id===S.cur.r})[0]||null}
async function projLoad(){try{S.projs=migrate(await PDB.list())}catch(e){S.projs=[]}projSnapInit();pjSortL(S.projs);if(syncOn())setTimeout(function(){cloudSync()},600);else setTimeout(function(){SYA.need()},900)}
async function fileOf(f){var b=await PDB.get(f.fid);return b?new File([b],f.name,{type:f.type||'',lastModified:f.mod||0}):null}
/* 지금 연 도면이 든 사업과 차수 {p,r} — 없으면 null. 고른 사업(S.cur)과 다를 수 있다(도면을 연 채 다른 사업을 보거나, 사업에 안 넣고 연 것).
   도면에서 나온 것(건축 정보·의견서·가림 글자)은 고른 사업이 아니라 이것에 붙인다. 여는 중(S.opn)이면 열 도면 쪽 */
function docRev(){var f=S.file,c=S.cur||{},q=S._dr;if(!f&&!S.opn||!S.projs)return null;if(q&&q.f===f&&q.o===S.opn&&q.p===c.p&&q.r===c.r&&q.L===S.projs&&Date.now()-q.t<2500)return q.v;
  var hit=function(x){return !!(x&&f&&x.name===f.name&&x.size===f.size)},at=function(p){var r=p&&revAll(p).filter(function(r){return revFiles(r).some(hit)})[0];return r?{p:p,r:r}:null},p0=curProj(),r0=curRev(),v=null,o=S.opn;
  if(o){var P1=projById(o.p),R1=P1&&revAll(P1).filter(function(r){return r.id===o.r})[0];if(!R1||revFiles(R1).some(hit)||Date.now()-o.t>9e4)S.opn=null;else v={p:P1,r:R1}}
  if(!v&&r0&&revFiles(r0).some(hit))v={p:p0,r:r0};if(!v&&p0)bizSibsOf(p0).some(function(s){return v=at(s)});if(!v)S.projs.some(function(s){return v=at(s)});
  S._dr={f:f,o:S.opn,p:c.p,r:c.r,L:S.projs,t:Date.now(),v:v};return v}
/* 화면의 도면 내용(S.cad·S.pdf)을 차수에 붙여 저장하거나 '이미 열려 있음'을 볼 때: 여는 중에는 docRev가 벌써 새 차수를 가리키지만 내용은 아직 앞 도면이다 → null */
function docIn(){var d=docRev();return !d||S.opn||S.loading?null:d}
/* 검토 화면·의견서에 적을 사업·차수. 사업에 안 넣고 연 도면이면 비운다(다른 학교 이름이 찍히지 않게). 도면 없이 내역만 든 차수는 고른 것 그대로 */
function docPR(){var d=docRev(),r;if(d)return d;r=curRev();return S.file&&!(r&&!r.pdf)?{p:null,r:null}:{p:curProj(),r:r}}
async function revOpen(p,r){
  S.homeView='proj';
  S.cur={p:p.id,r:r.id};try{localStorage.setItem('ed-cur',JSON.stringify(S.cur))}catch(e){}
  if(r.pdf){S.opn={p:p.id,r:r.id,t:Date.now()};var f=await revDoc(r);if(!f)S.opn=null;if(f){openPdf(f);PDFSAVE.put(f).catch(function(){})}}
  S.qaFiles=[];S.qaRes=null;S.qaRaw=[];S.qx=null;
  if(r.xlsx&&r.xlsx.length&&!SU.on){var fs=[];for(var i=0;i<r.xlsx.length;i++){var x=await fileOf(r.xlsx[i]);if(x)fs.push(x)}if(fs.length){S.qaOff=null;S.qaBz=qaAddFiles(fs);if(S.tab==='qa')renderQA();try{await S.qaBz}finally{S.qaBz=null}if(S.tab==='qa')renderQA()}}
  renderHome();
}
/* 새로고침·최근 도면처럼 '검토 열기'를 거치지 않고 도면이 열리면 내역이 비어 있다 → 그 차수에 넣어 둔 내역을 저절로 불러온다. 직접 비운 것은 다시 넣지 않는다 */
async function qaAuto(){if(S.qaBz)return S.qaBz;var d=S.file&&docRev(),r=d&&d.r,p=d&&d.p,f=S.file;if(!r||!(r.xlsx||[]).length||(S.qaFiles||[]).length||S.qaOff===r.id)return false;S.qaBz=(async function(){try{var fs=[];for(var i=0;i<r.xlsx.length;i++){var x=await fileOf(r.xlsx[i]);if(x)fs.push(x)}if(S.file!==f||(S.qaFiles||[]).length)return false;if(!fs.length){S.qaOff=r.id;return false}await qaAddFiles(fs);if(S.file===f&&S.tab==='sum'&&!RV2.busy&&RV2.k===scanKey())setTimeout(rv2Run,50);return true}catch(e){console.warn('내역',e);S.qaOff=r.id;return false}})();try{return await S.qaBz}finally{S.qaBz=null}}
async function fileRec(f){if(f._real)f=await f._real()||f;var id=pid();await PDB.put(id,f);return {fid:id,name:f.name,size:f.size,type:f.type,mod:f.lastModified}}
function revForm(p,useCur){
  closeSheet();var n=p.revs.length,h='<div class="es-head"><span class="es-ic">'+ico('layers')+'</span><div><b>'+esc(p.name)+' · 새 차수</b><div class="mini">도면 PDF와 내역 엑셀을 차수별로 이 기기에 보관해요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
  h+='<div class="es-sec"><h4>차수 이름</h4><input aria-label="차수 이름" type="text" id="rvL" value="'+esc(revLabel(n))+'"></div>';
  h+='<div class="es-sec"><h4>받은 날짜</h4><input aria-label="받은 날짜" type="text" id="rvD" value="'+new Date().toISOString().slice(0,10)+'"></div>';
  h+='<div class="es-sec"><h4>도면 (PDF·DWG)</h4>'+(useCur&&S.file?'<div class="mini">지금 연 도면: '+esc(S.file.name)+'</div>':'')+'<input type="file" id="rvP" accept="application/pdf,.pdf,.dwg,.dxf"></div>';
  h+='<div class="es-sec"><h4>내역서(엑셀·PDF, 여러 개)</h4>'+(useCur&&S.qaRaw&&S.qaRaw.length?'<div class="mini">지금 넣은 내역: '+S.qaRaw.map(function(f){return esc(f.name)}).join(', ')+'</div>':'')+'<input type="file" id="rvX" accept=".xlsx,.xlsm,.xls,.pdf" multiple></div>';
  h+='<div class="es-sec"><h4>메모</h4><input aria-label="메모" type="text" id="rvM" placeholder="예: 1차 검토의견 반영본, 조명 타입 변경"></div>';
  h+='<div class="g3 mk-act"><button type="button" class="primary" id="rvOk">보관하고 열기</button></div>';
  var ov=document.createElement('div');ov.className='esheet';ov.innerHTML='<div class="es-box" role="dialog" aria-label="새 차수">'+h+'</div>';document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});S.m3dClose=closeSheet;
  $('esX').addEventListener('click',closeSheet);
  $('rvOk').addEventListener('click',async function(){
    var pf=$('rvP').files[0]||(useCur?S.file:null),xs=[].slice.call($('rvX').files);if(!xs.length&&useCur&&S.qaRaw)xs=S.qaRaw.slice();
    if(!pf&&!xs.length){toast('도면 PDF나 내역 엑셀을 하나 이상 골라 주세요.');return}
    $('rvOk').disabled=true;$('rvOk').textContent='보관하는 중…';
    try{var r={id:pid(),label:$('rvL').value.trim()||revLabel(n),date:$('rvD').value.trim(),memo:$('rvM').value.trim(),ts:Date.now(),pdf:pf?await fileRec(pf):null,xlsx:[]};xs=await boqFiles(xs);
      for(var i=0;i<xs.length;i++)r.xlsx.push(await fileRec(xs[i]));
      var L=(S.projs||[]).slice(),P=L.filter(function(x){return x.id===p.id})[0];P.revs.push(r);await PDB.save(L);closeSheet();
      if(!useCur)await revOpen(P,r);else{S.cur={p:P.id,r:r.id};try{localStorage.setItem('ed-cur',JSON.stringify(S.cur))}catch(e){}renderHome();toast('지금 연 도면·내역을 '+r.label+'(으)로 보관했어요.')}
    }catch(e){toast('보관하지 못했어요(저장 공간 부족일 수 있어요): '+(e&&e.message||e),6000);$('rvOk').disabled=false;$('rvOk').textContent='보관하고 열기'}
  });
}

function ctSummary(p){var C=(p.plan&&p.plan.contracts)||[];if(!C.length)return '';return '<div class="card"><div class="ph"><h2>'+ico('folder')+'계약</h2><button type="button" class="linkbtn" id="ctGo">사업 폴더</button></div>'+C.map(function(c){return '<div class="g2b-r"><div class="g2b-h"><span class="g2b-st" style="background:'+(c.kind==='공사'?'color-mix(in srgb,var(--accent) 30%,#26303f)':'var(--abg)')+'">'+esc(c.kind)+(c.sui?' · 수의':'')+'</span><b>'+esc(c.name||'')+'</b></div><div class="g2b-tl"><span><em>계약 상대자</em>'+esc(c.contractor||'-')+'</span><span><em>금액</em>'+(c.amount?won(c.amount)+'원':'-')+'</span><span><em>기간</em>'+esc(dStr(c.start)+'~'+dStr(c.end))+'</span></div></div>'}).join('')+'</div>'}
var _qaAdd0=qaAddFiles;qaAddFiles=async function(list){var a=[].slice.call(list);S.qaRaw=(S.qaRaw||[]).filter(function(f){return !a.some(function(x){return x.name===f.name})}).concat(a.filter(function(f){return isXl(f.name)}));return _qaAdd0(list)};

/* ---------- 차수 비교 ---------- */
async function cmpIndex(pdf,tick){var out=[];for(var i=1;i<=pdf.numPages;i++){var pg=await pdf.getPage(i),tc=await pg.getTextContent(),vp=pg.getViewport({scale:1}),it=tc.items,no=null,t='';if(pdf.cad){no=pdf.fr[i-1].num;t=pdf.fr[i-1].t}else try{no=findSheetNo(it,vp.width,vp.height);t=no?blockTitle(it,vp.width,vp.height):''}catch(e){}
  out.push({page:i,no:no,title:t||'',strs:it.map(function(x){return String(x.str).trim()}).filter(Boolean),w:vp.width,h:vp.height});if(tick)tick(i,pdf.numPages)}return out}
async function pgGray(pdf,n,W){var p=await pdf.getPage(n),v1=p.getViewport({scale:1}),sc=W/v1.width,vp=p.getViewport({scale:sc}),c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);await p.render({canvasContext:g,viewport:vp}).promise;
  var a=g.getImageData(0,0,c.width,c.height).data,d=new Uint8Array(c.width*c.height);for(var i=0,j=0;i<d.length;i++,j+=4)d[i]=255-Math.min(a[j],a[j+1],a[j+2]);return {w:c.width,h:c.height,d:d,sc:sc}}
function dil(m,w,h,r){var t=new Uint8Array(m.length),o=new Uint8Array(m.length);for(var y=0;y<h;y++){var b=y*w;for(var x=0;x<w;x++){if(!m[b+x])continue;for(var k=Math.max(0,x-r);k<=Math.min(w-1,x+r);k++)t[b+k]=1}}for(var x2=0;x2<w;x2++)for(var y2=0;y2<h;y2++){if(!t[y2*w+x2])continue;for(var k2=Math.max(0,y2-r);k2<=Math.min(h-1,y2+r);k2++)o[k2*w+x2]=1}return o}
function pxDiff(A,B,keep){
  var w=Math.min(A.w,B.w),h=Math.min(A.h,B.h),N=w*h,ma=new Uint8Array(N),mb=new Uint8Array(N),inkB=0;
  for(var y=0;y<h;y++)for(var x=0;x<w;x++){var i=y*w+x;ma[i]=A.d[y*A.w+x]>70?1:0;mb[i]=B.d[y*B.w+x]>70?1:0;inkB+=mb[i]}
  var da=dil(ma,w,h,2),db=dil(mb,w,h,2),cs=16,gw=Math.ceil(w/cs),gh=Math.ceil(h/cs),cell=new Uint16Array(gw*gh),rem=0,add=0,img=keep?new Uint8ClampedArray(N*4):null;
  for(var i2=0;i2<N;i2++){var r=ma[i2]&&!db[i2],a=mb[i2]&&!da[i2];if(r)rem++;if(a)add++;if(r||a){var yy=(i2/w)|0,xx=i2-yy*w;cell[((yy/cs)|0)*gw+((xx/cs)|0)]++}
    if(img){var j=i2*4;if(r){img[j]=224;img[j+1]=49;img[j+2]=49;img[j+3]=255}else if(a){img[j]=28;img[j+1]=110;img[j+2]=214;img[j+3]=255}else if(mb[i2]){img[j]=img[j+1]=img[j+2]=150;img[j+3]=255}else{img[j]=img[j+1]=img[j+2]=255;img[j+3]=255}}}
  var seen=new Uint8Array(gw*gh),zones=[];
  for(var c=0;c<gw*gh;c++){if(seen[c]||cell[c]<5)continue;var q=[c],x0=1e9,y0=1e9,x1=-1,y1=-1,n=0;seen[c]=1;
    while(q.length){var k=q.pop(),cx=k%gw,cy=(k/gw)|0;n+=cell[k];x0=Math.min(x0,cx);x1=Math.max(x1,cx);y0=Math.min(y0,cy);y1=Math.max(y1,cy);
      for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++){var nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;var nk=ny*gw+nx;if(!seen[nk]&&cell[nk]>=5){seen[nk]=1;q.push(nk)}}}
    if(n>=25)zones.push({x0:x0*cs/B.sc,y0:y0*cs/B.sc,x1:(x1+1)*cs/B.sc,y1:(y1+1)*cs/B.sc,n:n})}
  zones.sort(function(a,b){return b.n-a.n});
  return {rem:rem,add:add,ratio:(rem+add)/Math.max(1,inkB),zones:zones.slice(0,40),img:img,w:w,h:h};
}
function strDiff(a,b){var ca={},cb={};a.forEach(function(s){ca[s]=(ca[s]||0)+1});b.forEach(function(s){cb[s]=(cb[s]||0)+1});var rm=[],ad=[];Object.keys(ca).forEach(function(s){for(var i=0;i<ca[s]-(cb[s]||0);i++)rm.push(s)});Object.keys(cb).forEach(function(s){for(var i=0;i<cb[s]-(ca[s]||0);i++)ad.push(s)});
  var f=function(s){return s.length>1&&!/^[\d.,\-\/:]+$/.test(s)};return {rm:rm.filter(f),ad:ad.filter(f)}}
function shKey(r){return r.no!=null?'N'+String(r.no).replace(/\s/g,''):'T'+String(r.title).replace(/\s/g,'')}
async function boqMap(files){var M={};for(var i=0;i<files.length;i++){var f=await fileOf(files[i]);if(!f)continue;try{var sh=await boqSheets(await f.arrayBuffer()),parts=qaClassify(sh,f.name),disc=QA_DISC(f.name);if(disc==='기타'){var tx=sh.slice(0,4).map(function(x){return x.rows.slice(0,8).map(function(r){return (r||[]).join(' ')}).join(' ')+' '+x.name}).join(' ');disc=/소방/.test(tx)?'소방':/통신/.test(tx)?'통신':/전기/.test(tx)?'전기':'기타'}
  parts.forEach(function(p){if(p.role!=='nae')return;var R=p.rows;for(var j=Math.max(0,p.h+1);j<R.length;j++){var r=R[j]||[],nm=qS(r,0).trim(),sp=qS(r,1).trim(),q=qNum(r[3]);if(!nm||q==null)continue;var k=disc+'|'+nm+'|'+sp;(M[k]||(M[k]={d:disc,nm:nm,sp:sp,u:qS(r,2),q:0})).q+=q}})}catch(e){}}return M}
function mkStore(file){try{var k='ed-mk-'+file.name+'|'+file.size+'|'+(file.mod||0);return {k:k,v:JSON.parse(localStorage.getItem(k)||'null')}}catch(e){return {k:'',v:null}}}
async function cmpRun(p,ra,rb){
  var C={p:p,a:ra,b:rb,busy:true,step:'',sheets:[],add:[],del:[],boq:null,marks:[]};S.cmp=C;renderCmp();
  function st(t){C.step=t;var e=$('cmpStep');if(e)e.textContent=t}
  try{
    if(ra.pdf&&rb.pdf){var L=lib(),fa=await fileOf(ra.pdf),fb=await fileOf(rb.pdf);
      var A=await docOf(fa),B=await docOf(fb);C.pa=A;C.pb=B;
      var IA=await cmpIndex(A,function(i,n){st('도면 목록 읽는 중(이전) '+i+'/'+n)}),IB=await cmpIndex(B,function(i,n){st('도면 목록 읽는 중(이번) '+i+'/'+n)});
      var mA={};IA.forEach(function(r){mA[shKey(r)]=r});var used={};
      IB.forEach(function(rb2){var ra2=mA[shKey(rb2)];if(ra2&&!used[ra2.page]){used[ra2.page]=1;C.sheets.push({a:ra2,b:rb2})}else C.add.push(rb2)});
      C.del=IA.filter(function(r){return !used[r.page]});
      for(var i=0;i<C.sheets.length;i++){var s=C.sheets[i];st('바뀐 곳 찾는 중 '+(i+1)+'/'+C.sheets.length+' · '+(s.b.no!=null?shNo(s.b.no):s.b.page+'쪽'));
        var gb=await pgGray(B,s.b.page,1400),ga=await pgGray(A,s.a.page,1400*(s.b.w/s.b.h)/(s.a.w/s.a.h)>1400?1400:1400);
        var D=pxDiff(ga,gb,false);s.ratio=D.ratio;s.zones=D.zones;s.sd=strDiff(s.a.strs,s.b.strs);s.title=s.a.title!==s.b.title?{a:s.a.title,b:s.b.title}:null;
        if(i%3===2){renderCmp();await new Promise(function(r){setTimeout(r,0)})}}
      C.sheets.sort(function(x,y){return (y.zones.length?1:0)-(x.zones.length?1:0)||y.ratio-x.ratio});
      /* 이전 차수 검토 표시 반영 확인 */
      var MS=mkStore(ra.pdf).v;if(MS&&MS.list){var pmap={};C.sheets.forEach(function(s){pmap[s.a.page]=s});
        C.marks=MS.list.map(function(m){var s=pmap[m.pg],st2='도면 없어짐';if(s){var near=s.zones.some(function(z){return m.x>=z.x0-30&&m.x<=z.x1+30&&m.y>=z.y0-30&&m.y<=z.y1+30});st2=near?'주변이 바뀜(반영 가능성)':'변화 없음(미반영 의심)'}return {m:m,s:s,st:st2}})}
    }
    if((ra.xlsx||[]).length&&(rb.xlsx||[]).length){st('내역 비교 중…');var MA=await boqMap(ra.xlsx),MB=await boqMap(rb.xlsx),ch=[];
      Object.keys(MA).concat(Object.keys(MB).filter(function(k){return !MA[k]})).forEach(function(k){var a=MA[k],b=MB[k],qa=a?a.q:0,qb=b?b.q:0;if(Math.abs(qa-qb)>1e-6)ch.push({d:(a||b).d,nm:(a||b).nm,sp:(a||b).sp,u:(a||b).u,qa:qa,qb:qb,k:a&&b?'변경':a?'삭제':'추가'})});
      ch.sort(function(x,y){return Math.abs(y.qb-y.qa)/Math.max(1,y.qa)-Math.abs(x.qb-x.qa)/Math.max(1,x.qa)});C.boq=ch}
  }catch(e){toast('비교 중 문제가 생겼어요: '+(e&&e.message||e),6000)}
  C.busy=false;st('');renderCmp();
}
function renderCmp(){
  var box=$('v-cmp');if(!box)return;var p=docPR().p||curProj(),C=S.cmp,h='';
  if(!p||p.revs.length<2){box.innerHTML='<div class="card"><h2>차수 비교</h2><div class="mini">'+(p?'지금 이 사업에는 ‘'+esc((p.revs[0]||{}).label||'차수 없음')+'’ 하나뿐이라 비교할 게 없어요. 의견서를 보내고 업체가 <b>수정본</b>을 보내오면 새 차수(1차)로 넣으세요. 그러면 여기서 도면에서 바뀐 자리, 내역 수량 변화, 지난 지적사항 반영 여부를 한 번에 비교해요.':'먼저 홈에서 사업을 만들고 도면을 차수(초안)로 넣으세요. 수정본이 오면 차수끼리 비교해요.')+'</div><button type="button" class="primary" id="cmpHome" style="margin-top:8px">'+(p?'+ 수정본(새 차수) 넣기':'홈으로')+'</button></div>';$('cmpHome').addEventListener('click',function(){if(p)revForm(p);else setTab('home')});return}
  var R=p.revs,ia=C&&C.p===p?R.indexOf(C.a):R.length-2,ib=C&&C.p===p?R.indexOf(C.b):R.length-1;
  h+='<div class="card"><div class="ph"><h2>차수 비교</h2><span class="mini">'+esc(p.name)+'</span></div><div class="cmp-sel"><select id="cmpA" class="ovsel">'+R.map(function(r,i){return '<option value="'+i+'"'+(i===ia?' selected':'')+'>'+esc(r.label)+'</option>'}).join('')+'</select><span>→</span><select id="cmpB" class="ovsel">'+R.map(function(r,i){return '<option value="'+i+'"'+(i===ib?' selected':'')+'>'+esc(r.label)+'</option>'}).join('')+'</select><button type="button" class="primary" id="cmpGo"'+(C&&C.busy?' disabled':'')+'>'+(C&&C.busy?'비교 중…':'비교')+'</button></div><div class="mini" id="cmpStep">'+(C&&C.step?esc(C.step):'')+'</div></div>';
  if(C&&C.p===p&&(C.sheets.length||C.boq||C.add.length||C.del.length)){
    var chg=C.sheets.filter(function(s){return s.zones&&s.zones.length}),openM=C.marks.filter(function(x){return x.m.st!=='done'});
    h+='<div class="qa-tiles"><a class="qa-tile" href="#cmp-sh" style="--c:'+(chg.length?'#d97706':'#2b8a3e')+'"><b>'+chg.length+'</b><span>바뀐 도면 / '+C.sheets.length+'</span></a><a class="qa-tile" href="#cmp-ls" style="--c:'+(C.add.length+C.del.length?'#d97706':'#2b8a3e')+'"><b>'+(C.add.length+C.del.length)+'</b><span>추가·삭제 도면</span></a><a class="qa-tile" href="#cmp-bq" style="--c:'+(C.boq&&C.boq.length?'#d97706':'#868e96')+'"><b>'+(C.boq?C.boq.length:'–')+'</b><span>내역 수량 변화</span></a><a class="qa-tile" href="#cmp-mk" style="--c:'+(openM.some(function(x){return /미반영/.test(x.st)})?'#dc2626':'#2b8a3e')+'"><b>'+C.marks.length+'</b><span>이전 지적 확인</span></a></div>';
    if(C.marks.length)h+='<details class="card" id="cmp-mk" open><summary><b>이전 차수 지적사항 반영 확인</b> <span class="mini">'+esc(C.a.label)+'에 남긴 검토 표시 '+C.marks.length+'건</span></summary><div class="mini" style="margin:4px 0 8px">표시한 자리 근처가 바뀌었는지로 먼저 골라 줘요. 실제 반영은 비교 화면에서 눈으로 확인하세요.</div>'+C.marks.map(function(x,i){var bad=/미반영|없어짐/.test(x.st);return '<div class="cl-row"><button type="button" class="mk-row" data-cmk="'+i+'"><span class="mk-n" style="background:'+(bad?'#dc2626':'#16a34a')+'">'+x.m.id+'</span>'+(x.m.img?'<img class="mk-img" src="'+x.m.img+'" alt="">':'')+'<span class="mk-b"><b>'+esc(x.st)+'</b><span>'+esc(x.m.txt)+'</span></span></button></div>'}).join('')+'<button type="button" id="cmpCarry" style="margin-top:8px">미해결 지적을 '+esc(joFix(C.b.label+'(으)로'))+' 넘기기</button></details>';
    h+='<details class="card" id="cmp-sh" open><summary><b>도면별 바뀐 곳</b> <span class="mini">빨강 = 지워진 것, 파랑 = 새로 그린 것</span></summary><div class="cmp-list">'+C.sheets.map(function(s,i){var n=s.zones?s.zones.length:0;return '<button type="button" class="cmp-row'+(n?'':' same')+'" data-cs="'+i+'"><span class="cmp-no">'+esc(s.b.no!=null?shNo(s.b.no):s.b.page+'쪽')+'</span><span class="cmp-t">'+esc(s.b.title||'')+(s.title?'<em>도면명 바뀜: '+esc(s.title.a)+'</em>':'')+(s.sd&&(s.sd.rm.length||s.sd.ad.length)?'<em>글자 '+s.sd.rm.length+'개 빠짐 · '+s.sd.ad.length+'개 생김</em>':'')+'</span><span class="cmp-n">'+(s.zones==null?'…':n?n+'곳':'변화 없음')+'</span></button>'}).join('')+'</div></details>';
    if(C.add.length||C.del.length)h+='<details class="card" id="cmp-ls" open><summary><b>추가·삭제된 도면</b></summary>'+C.add.map(function(r){return '<div class="mini"><span class="shb ok">추가</span>'+esc((r.no!=null?shNo(r.no)+' ':'')+(r.title||r.page+'쪽'))+'</div>'}).join('')+C.del.map(function(r){return '<div class="mini"><span class="shb bad">삭제</span>'+esc((r.no!=null?shNo(r.no)+' ':'')+(r.title||r.page+'쪽'))+'</div>'}).join('')+'</details>';
    if(C.boq)h+='<details class="card" id="cmp-bq"'+(C.boq.length<=60?' open':'')+'><summary><b>내역 수량 변화</b> <span class="mini">'+C.boq.length+'개 품목</span></summary><button type="button" id="cmpBqCopy" style="margin:6px 0">표 복사(엑셀용)</button><div class="tablewrap"><table class="sum"><tr><th>구분</th><th>품명·규격</th><th>'+esc(C.a.label)+'</th><th>'+esc(C.b.label)+'</th><th>차이</th></tr>'+C.boq.slice(0,300).map(function(r){var d=r.qb-r.qa;return '<tr><td><span class="shb '+(r.k==='추가'?'ok':r.k==='삭제'?'bad':'')+'">'+r.k+'</span>'+esc(r.d)+'</td><td>'+esc(r.nm)+'<div class="mini">'+esc(r.sp)+'</div></td><td>'+fmtQ(r.qa)+'</td><td>'+fmtQ(r.qb)+'</td><td style="color:'+(d>0?'var(--accent)':'var(--bad)')+'">'+(d>0?'+':'')+fmtQ(d)+'</td></tr>'}).join('')+'</table></div></details>';
    h+='<div class="card"><button type="button" id="cmpAi" class="primary">변경 요약 복사(Claude에게)</button><div class="mini" style="margin-top:6px">바뀐 도면 목록·바뀐 글자·내역 수량 변화만 글로 복사해요(도면 그림은 보내지 않음). Claude 앱에 붙여 넣으면 "무엇을 왜 고쳤는지" 정리와 확인할 점을 받을 수 있어요.</div></div>';
  }
  box.innerHTML=h;
  $('cmpGo').addEventListener('click',function(){var a=R[+$('cmpA').value],b=R[+$('cmpB').value];if(a===b){toast('서로 다른 차수를 고르세요.');return}if(S.cmp&&S.cmp.busy)return;cmpRun(p,a,b)});
  if(!C||C.p!==p)return;
  box.querySelectorAll('[data-cs]').forEach(function(b){b.addEventListener('click',function(){cmpView(C.sheets[+b.dataset.cs])})});
  box.querySelectorAll('[data-cmk]').forEach(function(b){b.addEventListener('click',function(){var x=C.marks[+b.dataset.cmk];if(x.s)cmpView(x.s,x.m)})});
  var cc=$('cmpCarry');if(cc)cc.addEventListener('click',function(){cmpCarry(C)});
  var bc=$('cmpBqCopy');if(bc)bc.addEventListener('click',function(){var t=['구분\t분야\t품명\t규격\t단위\t'+C.a.label+'\t'+C.b.label+'\t차이'].concat(C.boq.map(function(r){return [r.k,r.d,r.nm,r.sp,r.u,r.qa,r.qb,r.qb-r.qa].join('\t')})).join('\n');navigator.clipboard.writeText(t).then(function(){toast('복사했어요.')})});
  var ai=$('cmpAi');if(ai)ai.addEventListener('click',function(){var t=cmpPack(C);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('변경 요약을 복사했어요('+t.length.toLocaleString()+'자). Claude 앱에 붙여 넣으세요.',5000)},function(){prompt('복사해서 쓰세요',t)})});
}
function fmtQ(v){return (Math.round(v*100)/100).toLocaleString()}
function cmpPack(C){var L=['너는 발주처 전기 설계 검토자야. 설계사가 보내온 도면·내역 수정본('+C.a.label+' → '+C.b.label+')의 변경 내용을 내 앱이 기기 안에서 비교한 결과야(도면 그림 없음).','할 일: 1) 무엇이 바뀌었는지 분야별로 요약 2) 도면 변경과 내역 수량 변화가 서로 맞는지(도면은 바뀌었는데 내역은 그대로, 또는 그 반대) 3) 이전 지적사항 중 미반영 의심 항목 4) 다음 검토 때 꼭 확인할 점을 의견서 문장으로.',''];
  L.push('## 바뀐 도면 (도면번호 | 도면명 | 바뀐 곳 수 | 빠진 글자 | 생긴 글자)');C.sheets.filter(function(s){return s.zones&&s.zones.length}).forEach(function(s){L.push([s.b.no!=null?shNo(s.b.no):s.b.page+'쪽',s.b.title,s.zones.length,s.sd.rm.slice(0,25).join(', '),s.sd.ad.slice(0,25).join(', ')].join(' | '))});
  if(C.add.length)L.push('','## 추가된 도면',C.add.map(function(r){return (r.no!=null?shNo(r.no)+' ':'')+r.title}).join('\n'));if(C.del.length)L.push('','## 삭제된 도면',C.del.map(function(r){return (r.no!=null?shNo(r.no)+' ':'')+r.title}).join('\n'));
  if(C.boq){L.push('','## 내역 수량 변화 (구분 | 분야 | 품명 | 규격 | 이전 | 이번)');C.boq.slice(0,300).forEach(function(r){L.push([r.k,r.d,r.nm,r.sp,r.qa,r.qb].join(' | '))})}
  if(C.marks.length){L.push('','## 이전 지적사항 (번호 | 앱 판단 | 내용)');C.marks.forEach(function(x){L.push([x.m.id,x.st,x.m.txt].join(' | '))})}
  return L.join('\n')}
function cmpCarry(C){var src=mkStore(C.a.pdf).v,dst=mkStore(C.b.pdf);if(!src||!dst.k)return;var D=dst.v&&dst.v.list?dst.v:{list:[],chk:{},n:0};var pmap={};C.sheets.forEach(function(s){pmap[s.a.page]=s.b.page});var n=0;
  src.list.forEach(function(m){if(m.st==='done'||pmap[m.pg]==null)return;if(D.list.some(function(x){return x.from===C.a.label+'#'+m.id}))return;var c=JSON.parse(JSON.stringify(m));c.id=++D.n;c.pg=pmap[m.pg];c.from=C.a.label+'#'+m.id;c.txt='['+C.a.label+' '+m.id+'번] '+m.txt;D.list.push(c);n++});
  try{localStorage.setItem(dst.k,JSON.stringify(D))}catch(e){}S.mkFor=null;toast(n?'미해결 지적 '+n+'건을 '+C.b.label+'(으)로 넘겼어요. 그 차수를 열면 도면에 표시돼요.':'넘길 미해결 지적이 없어요.',5000)}
async function cmpView(s,mark){
  var C=S.cmp;closeSheet();var ov=document.createElement('div');ov.className='m3d cmpv';
  ov.innerHTML='<div class="m3dbar"><b>'+esc(s.b.no!=null?shNo(s.b.no):s.b.page+'쪽')+'</b><span class="mini">'+esc(C.a.label)+' → '+esc(C.b.label)+' · <i class="dot" style="background:#e03131"></i> 지워짐 <i class="dot" style="background:#1c6ed6"></i> 새로 그림</span><button type="button" id="cvX">닫기</button></div><div class="cmpv-box" id="cvBox"><canvas id="cvC"></canvas></div><div class="cmpv-z" id="cvZ"></div>';
  document.body.appendChild(ov);S.m3dClose=close;function close(){if(ov.parentNode)ov.remove();S.m3dClose=null}
  $('cvX').addEventListener('click',close);
  var box=$('cvBox'),cvs=$('cvC');$('cvZ').innerHTML='<span class="mini">그리는 중…</span>';
  var W=Math.min(3600,Math.round(2600*(window.devicePixelRatio>1?1.2:1))),gb=await pgGray(C.pb,s.b.page,W),ga=await pgGray(C.pa,s.a.page,W),D=pxDiff(ga,gb,true);
  cvs.width=D.w;cvs.height=D.h;cvs.style.width=D.w+'px';cvs.style.height=D.h+'px';cvs.getContext('2d').putImageData(new ImageData(D.img,D.w,D.h),0,0);
  var sc=gb.sc,T={z:Math.min(box.clientWidth/D.w,box.clientHeight/D.h),x:0,y:0},fit=T.z;
  function ap(){cvs.style.transform='translate('+T.x+'px,'+T.y+'px) scale('+T.z+')'}
  function go(x0,y0,x1,y1){var bw=box.clientWidth,bh=box.clientHeight,w=(x1-x0)*sc+80,h=(y1-y0)*sc+80;T.z=Math.min(bw/w,bh/h,2.5);T.x=bw/2-((x0+x1)/2*sc)*T.z;T.y=bh/2-((y0+y1)/2*sc)*T.z;ap()}
  T.x=(box.clientWidth-D.w*T.z)/2;T.y=(box.clientHeight-D.h*T.z)/2;ap();
  var zs=D.zones;$('cvZ').innerHTML=(zs.length?zs.map(function(z,i){return '<button type="button" class="chip" data-z="'+i+'">'+(i+1)+'</button>'}).join(''):'<span class="mini">눈에 띄는 변화가 없어요.</span>')+(s.sd&&(s.sd.rm.length||s.sd.ad.length)?'<details class="cv-txt"><summary>바뀐 글자</summary><div><b>빠짐</b> '+esc(s.sd.rm.slice(0,60).join(' · '))+'</div><div><b>생김</b> '+esc(s.sd.ad.slice(0,60).join(' · '))+'</div></details>':'');
  $('cvZ').querySelectorAll('[data-z]').forEach(function(b){b.addEventListener('click',function(){var z=zs[+b.dataset.z];go(z.x0,z.y0,z.x1,z.y1)})});
  if(mark){go(mark.x-60,mark.y-60,mark.x+60,mark.y+60);var g=cvs.getContext('2d');g.strokeStyle='#f59f00';g.lineWidth=4;g.beginPath();g.arc(mark.x*sc,mark.y*sc,40*sc,0,7);g.stroke()}else if(zs.length)go(zs[0].x0,zs[0].y0,zs[0].x1,zs[0].y1);
  var P={},pd=null;box.style.touchAction='none';
  box.addEventListener('pointerdown',function(e){box.setPointerCapture(e.pointerId);P[e.pointerId]={x:e.clientX,y:e.clientY};var k=Object.keys(P);if(k.length===2){var a=P[k[0]],b=P[k[1]];pd={d:Math.hypot(a.x-b.x,a.y-b.y),z:T.z}}});
  box.addEventListener('pointermove',function(e){var o=P[e.pointerId];if(!o)return;var k=Object.keys(P),r=box.getBoundingClientRect();
    if(k.length===2&&pd){P[e.pointerId]={x:e.clientX,y:e.clientY};var a=P[k[0]],b=P[k[1]],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2-r.left,my=(a.y+b.y)/2-r.top,nz=Math.max(fit*0.5,Math.min(4,pd.z*d/pd.d));T.x=mx-(mx-T.x)*nz/T.z;T.y=my-(my-T.y)*nz/T.z;T.z=nz;ap();return}
    T.x+=e.clientX-o.x;T.y+=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;ap()});
  function up(e){delete P[e.pointerId];if(Object.keys(P).length<2)pd=null}box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
  box.addEventListener('wheel',function(e){e.preventDefault();var r=box.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,nz=Math.max(fit*0.5,Math.min(4,T.z*(e.deltaY<0?1.25:0.8)));T.x=mx-(mx-T.x)*nz/T.z;T.y=my-(my-T.y)*nz/T.z;T.z=nz;ap()},{passive:false});
}
setTimeout(function(){winBoot()},0);

/* ===================== v2.5 콘센트·스위치 수량: 심벌 한 번 지정 → 전열·전등 도면 전부 세기 → 대조 자료에 ===================== */
var SYM_KINDS=['콘센트(일반)','콘센트(접지·2구)','콘센트(방수 WP)','콘센트(바닥)','콘센트(전용)','스위치(1구)','스위치(2구)','스위치(3구)','3로 스위치','센서 스위치'];
function grpKey(){return 'ed-grp-'+scanKey()}
function grpLoad(){try{return JSON.parse(localStorage.getItem(grpKey())||'{}')||{}}catch(e){return {}}}
function symGroups(){return S.groups.filter(function(g){return !g.auto&&(g.px||g.tmpl&&g.tmpl.length)})}
function symPages(){var o=[];(S.idx||[]).forEach(function(r){var t=sheetType(r.title||'');if(t&&(t.k==='outlet'||t.k==='light'))o.push({page:r.page,k:t.k})});return o}
function symStart(){
  closeSheet();var outl=symPages().filter(function(x){return x.k==='outlet'})[0]||symPages()[0];
  var h='<div class="es-head"><span class="es-ic">'+ico('pin')+'</span><div><b>콘센트·스위치 심벌 지정</b><div class="mini">종류를 고른 뒤, 도면에서 그 심벌 하나를 네모로 감싸세요. 한 번 지정하면 모든 도면에서 같은 모양을 찾아요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
  h+='<div class="es-sec"><div class="seg wrapseg">'+SYM_KINDS.map(function(k){return '<button type="button" data-sk="'+esc(k)+'">'+esc(k)+'</button>'}).join('')+'</div></div>';
  var G=symGroups();if(G.length)h+='<div class="es-sec"><h4>지정한 심벌</h4>'+G.map(function(g){return '<div class="mini"><i class="dot" style="background:'+g.color+'"></i> '+esc(g.name)+'</div>'}).join('')+'</div>';
  var ov=document.createElement('div');ov.className='esheet';ov.innerHTML='<div class="es-box" role="dialog">'+h+'</div>';document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});S.m3dClose=closeSheet;$('esX').addEventListener('click',closeSheet);
  ov.querySelectorAll('[data-sk]').forEach(function(b){b.addEventListener('click',async function(){S.symPend=b.dataset.sk;closeSheet();setTab('qty');var ck=(sheetType(pageTitle())||{}).k;if(outl&&ck!=='outlet'&&ck!=='light')await loadPage(outl.page);
    setMode('sel');stage.scrollIntoView({block:'center'});toast('「'+S.symPend+'」 심벌 하나를 확대해서 네모로 감싸세요.',5000)})});
}
async function countAllSym(){
  var P=symPages(),G=symGroups();if(!G.length){toast('먼저 콘센트·스위치 심벌을 지정해 주세요.');return}if(!P.length){toast('전열·전등 평면도로 보이는 쪽을 찾지 못했어요.');return}
  var R=grpLoad(),cur=S.pageNum;S.symBusy=true;renderQA();
  for(var i=0;i<P.length&&S.symBusy;i++){var p=P[i].page;setStatus('콘센트·스위치 세는 중 '+(i+1)+'/'+P.length+' ('+p+'쪽)');var e=$('symProg');if(e)e.textContent=(i+1)+' / '+P.length;
    try{await loadPage(p);var t0=Date.now();while(Date.now()-t0<60000){await new Promise(function(r){setTimeout(r,250)});if(S.pageNum===p&&!S.pageLoading&&S.segs.length)break}
      R[p]={floor:pageFloor(),pn:S.pageName||'',k:P[i].k,items:symGroups().map(function(g){return {name:g.name,n:count(g)}})}}catch(er){}}
  try{localStorage.setItem(grpKey(),JSON.stringify(R))}catch(er){}
  S.symBusy=false;setStatus('콘센트·스위치를 '+P.length+'장에서 셌어요.');if(cur&&cur!==S.pageNum)loadPage(cur);setTab('qa');
}
function symPackLines(){
  var R=grpLoad(),pg=Object.keys(R).map(Number).sort(function(a,b){return a-b}),L=[],tot={};
  if(!pg.length)return L;
  L.push('');L.push('## 콘센트·스위치 수량 (쪽 | 층 | 도면명 | 심벌 | 앱이 센 수)');
  pg.forEach(function(p){var r=R[p];(r.items||[]).forEach(function(it){if(!it.n)return;L.push([p,r.floor||'',r.pn||'',it.name,it.n].join(' | '));tot[it.name]=(tot[it.name]||0)+it.n})});
  L.push('');L.push('## 콘센트·스위치 합계 (심벌 | 합계)');Object.keys(tot).forEach(function(k){L.push(k+' | '+tot[k])});
  return L;
}
var _aiAddFn=addGroupFromBox;addGroupFromBox=function(x0,y0,x1,y1,name){var r=_aiAddFn.call(this,x0,y0,x1,y1,S.symPend||name);if(S.symPend){var g=S.groups[S.groups.length-1];if(g&&!g.auto){g.name=S.symPend;saveGroups();renderGroups()}toast('「'+S.symPend+'」 '+(g?count(g):0)+'개를 이 도면에서 찾았어요. 내역 대조 탭에서 ‘전부 세기’를 누르세요.',5000);S.symPend=null;setMode('pan')}return r};

