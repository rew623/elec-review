/* ===================== v2.6 발주처 검토 흐름: 시방·주기 법규 점검, 규격 대조(도면 표기↔내역), 분전반 회로 수량 ===================== */
/* ---------- 도면 전체 글자(쪽마다 위치 포함) ---------- */
async function allText(){
  if(S._at&&S._at.k===scanKey())return S._at.p;var P=[];if(!S.pdf)return P;
  var k=scanKey(),pdf=S.pdf,sv=S.cad?null:await SCANSAVE.getTx(scanCacheKey());if(S.pdf!==pdf)return P;if(sv&&sv.length===pdf.numPages){S._at={k:k,p:sv};return sv}
  var TP=txPool(pdf,S.cad?null:S.file);try{for(var i=1;i<=pdf.numPages;i++){var tc=await TP.get(i);P.push({page:i,w:tc.vp.width,items:txPos(tc.items,tc.vp)});var e=$('specProg');if(e)e.textContent=i+' / '+pdf.numPages}}finally{TP.end()}
  if(S.pdf===pdf){S._at={k:k,p:P};if(!S.cad)SCANSAVE.putTx(scanCacheKey(),P).catch(function(){})}return P;
}
/* 한 쪽 글자를 줄로 묶기(가까운 y끼리) */
function lines(items){var L=[];items.slice().sort(function(a,b){return a.y-b.y||a.x-b.x}).forEach(function(t){var l=L[L.length-1];if(l&&Math.abs(l.y-t.y)<2.5&&t.x-l.x1<40){l.s+=(t.x-l.x1>3?' ':'')+t.s;l.x1=t.x+t.s.length*3}else L.push({s:t.s,x:t.x,y:t.y,x1:t.x+t.s.length*3})});return L}

/* ---------- 시방·주기 법규 점검 규칙 ---------- */
var SPEC_RULES=[
 {id:'grd',re:/(특별\s*)?제\s*[123]\s*종\s*접지|[123]\s*종\s*접지|종별\s*접지/,lv:'fix',t:'종별 접지 표기(제1·2·3종·특별 제3종)',d:'통신설비 접지는 구내통신 기술기준(고시) 제5조의 접지저항(10 Ω 이하, 예외 100 Ω 이하)으로 적어요. 2021년 KEC 시행으로 종별 접지는 없어졌어요. 계통접지 방식(TN·TT·IT), 보호도체·접지도체 굵기, 접지극 기준으로 고쳐 써야 해요.',tr:{T:['L:gt:제5조'],F:['K:142']},r:['K:141','K:203.1','K:142.3.2']},
 {id:'jud',re:/판단\s*기준/,lv:'fix',t:'「전기설비기술기준의 판단기준」 인용',d:'판단기준은 KEC(한국전기설비규정) 시행으로 대체돼 현행 법령·행정규칙에 없어요(국가법령정보센터 확인). 근거를 KEC 조항으로 고쳐야 해요.',r:['L:tech:제1조']},
 {id:'nae',re:/내선\s*규정|내외선\s*공사|기술\s*준령/,lv:'fix',t:'내선규정 등 옛 기준 인용',d:'현행 법적 기준 체계는 전기사업법·전기안전관리법 → 전기설비기술기준(고시) → 한국전기설비규정(KEC, 2026.1.5 시행 기후에너지환경부공고 제2025-227호)이에요. 내선규정·한전 내외선 공사요령은 법적 근거가 아니므로, 시방의 근거 문구를 「전기설비기술기준 및 한국전기설비규정(KEC)」으로 고치고 세부 조항은 KEC 번호로 적도록 요청하세요.',r:['K:101','L:tech:제1조']},
 {id:'cdc',re:/((천장|천정|반자)[^\n]{0,24}(CD|합성수지))|((CD|합성수지)[^\n]{0,24}(천장|천정|반자))/,neg:/금지|불가|할\s*수\s*없|사용하지\s*않|제외|노출\s*(구간|부분)[^\n]{0,12}(HI|금속|강제|STEEL)|HI[^\n]{0,8}노출/,lv:'warn',t:'천장 안 합성수지관(CD관) 배관',d:'KEC 232.11.1의 5: 이중천장(반자 속 포함) 안에는 합성수지관(CD관 포함) 공사를 할 수 없어요(2021.7.1 개정). 슬래브 매입이면 괜찮지만, 이중천장 속 노출 배관이면 금속관·금속제 가요전선관 등으로 바꿔야 해요.',r:['K:232.11.1','K:232.2']},
 {id:'nfsc',re:/NFSC|화재안전\s*기준\s*\(?\s*NFSC/i,lv:'fix',t:'NFSC(화재안전기준) 표기',d:'2022.12부터 화재안전기준은 NFPC(성능기준)·NFTC(기술기준)로 나뉘었어요. 인용 번호를 새 기준으로 고쳐야 해요.',tr:{T:['L:f202:2.1'],F:['L:f203:2.1']},r:['L:f303:2.1']},
 {id:'vd',re:/전압\s*강하/,lv:'chk',t:'전압강하 기준값',d:'KEC 232.3.9: 저압 수전 조명 3%·기타 5%, 고압 이상 수전 조명 6%·기타 8%(100 m 넘는 부분은 1 m마다 0.005% 더해 최대 0.5%). 시방·계산서의 값이 이와 맞는지, 옛 내선규정 값(간선 2%·분기 2% 등)이 아닌지 확인하세요.',r:['K:232.3.9']},
 {id:'elb',re:/누전\s*차단기[^\n]*[가-힣]{2,}[^\n]*[가-힣]{2,}/,neg:/15\s*mA/i,lv:'chk',t:'누전차단기 시설 대상·정격감도전류',d:'물기 있는 곳·콘센트 회로 등 시설 대상과 정격감도전류(예: 30 mA 이하 인체감전보호용)가 KEC 211.2.4에 맞는지 확인하세요.',r:['K:211.2.4']},
 {id:'iv',re:/(^|[^A-Z0-9])H?IV\s*\d|(^|[^A-Z0-9-])CV\s*\d|(^|[^A-Z])VV\s*\d/,lv:'chk',t:'옛 전선 규격 표기(IV·HIV·CV·VV)',d:'학교 등 공공시설은 저독성 난연 전선(HFIX, F-CV 등)을 주로 써요. 도면 표기·시방·내역 규격이 서로 같은지 확인하세요.',r:[]},
 {id:'kecy',re:/(KEC|한국전기설비규정)\s*\(?\s*20(1\d|2[0-5])/,lv:'chk',t:'예전 KEC 판본 표기',d:'현재 KEC는 2026.1.5 시행본이에요. 개정된 조항이 설계에 반영됐는지 확인하세요.',r:[]},
 {id:'pum',re:/표준\s*품셈\s*\(?\s*20(1\d|2[0-5])/,lv:'chk',t:'예전 표준품셈 연도 표기',d:'2026 전기부문 표준품셈 적용 여부를 내역과 함께 확인하세요.',r:[]},
 {id:'res',re:/접지\s*저항[^\n]{0,20}?\d+\s*Ω/,lv:'chk',t:'접지저항 목표값',d:'KEC는 종별 접지저항값을 정하지 않아요. 목표값의 근거(계통·감전보호 조건, 피뢰 등)를 확인하세요.',r:['K:142.4']}
];
async function specRun(){
  S.spec={busy:true,res:[]};renderSpec();var P=await allText(),out=[];
  P.forEach(function(pg){var row=(S.idx||[]).filter(function(r){return r.page===pg.page})[0]||{};lines(pg.items).forEach(function(l){SPEC_RULES.forEach(function(R){if(R.re.test(l.s)&&!(R.neg&&R.neg.test(l.s))&&!(R.id==='elb'&&l.s.length<14))out.push({R:R,page:pg.page,no:row.no,title:row.title||'',s:l.s.slice(0,120),x:l.x,y:l.y})})})});
  var seen={};out=out.filter(function(o){var k=o.R.id+'|'+o.page+'|'+o.s;if(seen[k])return false;seen[k]=1;return true});
  S.spec={busy:false,res:out};renderSpec();
}
function renderSpec(){
  var box=$('v-spec');if(!box)return;var Sp=S.spec,h='<div class="card"><h2>시방·주기 법규 점검</h2><div class="mini">도면 안의 글자(주기·시방·범례)를 모두 읽어, 없어진 기준(종별 접지·판단기준·NFSC)이나 꼭 확인할 기준값(전압강하·누전차단기·접지저항)을 찾아요. 찾은 문장을 KEC·법령 원문과 바로 대조할 수 있어요.</div><div class="spec-ed"><b>앱의 기준 판본</b> KEC 2026.1.5 시행(기후에너지환경부공고 제2025-227호, 직전 2025.12.30 공고 제2025-198호: 아크차단기·접지도체 선정·화재확산 방지 배선) · 전기공사업법·전기안전관리법 2026.9.18 · 전력기술관리법 2025.10.1 · 건축물 설비기준 규칙 2026.8.24 · 에너지절약설계기준 2026.7.8 · 전기설비기술기준 2025.10.1 · 공사감리업무 수행지침 2025.12.18 · NFTC 203 2026.3.1·303 2024.7.1·304 2022.12.1·504 2024.1.1·202 2023.2.10·602 2022.12.1 — 2026.11.29 국가법령정보센터 현행본과 모두 같음</div>';
  if(!S.pdf){box.innerHTML=h+'<div class="mini" style="margin-top:8px">먼저 도면을 여세요.</div></div>';return}
  h+='<button type="button" class="primary" id="specGo" style="margin-top:8px"'+(Sp&&Sp.busy?' disabled':'')+'>'+(Sp&&Sp.busy?'읽는 중… <span id="specProg"></span>':Sp?'다시 점검':'점검 시작')+'</button></div>';
  if(Sp&&!Sp.busy){
    var by={};Sp.res.forEach(function(o){(by[o.R.id]||(by[o.R.id]=[])).push(o)});
    if(!Sp.res.length)h+='<div class="card"><b>찾은 것이 없어요.</b><div class="mini">글자 정보가 없는(그림으로 된) PDF는 읽을 수 없어요.</div></div>';
    SPEC_RULES.forEach(function(R){var L=by[R.id];if(!L)return;var lv=mkLv(R.lv);
      h+='<details class="card spec" open><summary><span class="mk-n" style="background:'+lv[2]+'">'+L.length+'</span> <b>'+esc(R.t)+'</b> <span class="mini">'+lv[1]+'</span></summary><div class="mini" style="margin:6px 0">'+esc(R.d)+'</div>'+(R.r.length?'<div class="chips">'+R.r.map(refChip).join('')+'</div>':'')+
       '<div class="spec-list">'+L.slice(0,40).map(function(o,i){return '<div class="spec-row"><span class="cmp-no">'+esc(o.no!=null?shNo(o.no):o.page+'쪽')+'</span><span class="spec-s">'+esc(o.s)+'</span><span class="spec-b"><button type="button" class="linkbtn" data-sgo="'+R.id+':'+i+'">보기</button><button type="button" class="linkbtn" data-smk="'+R.id+':'+i+'">표시</button></span></div>'}).join('')+(L.length>40?'<div class="mini">… 외 '+(L.length-40)+'곳</div>':'')+'</div></details>'});
  }
  box.innerHTML=h;bindStudy(box);
  $('specGo').addEventListener('click',function(){if(!(S.spec&&S.spec.busy))specRun()});
  function pick(v){var a=v.split(':'),L=S.spec.res.filter(function(o){return o.R.id===a[0]});return L[+a[1]]}
  box.querySelectorAll('[data-sgo]').forEach(function(b){b.addEventListener('click',async function(){var o=pick(b.dataset.sgo);setTab('qty');await loadPage(o.page);S.view.z=Math.max(S.view.z,S.fitZ*5);centerOn(o.x,o.y)})});
  box.querySelectorAll('[data-smk]').forEach(function(b){b.addEventListener('click',async function(){var o=pick(b.dataset.smk);setTab('qty');await loadPage(o.page);S.view.z=Math.max(S.view.z,S.fitZ*5);centerOn(o.x,o.y);
    mkForm({pg:o.page,x:o.x,y:o.y-4,cat:/접지/.test(o.R.t)?'접지·피뢰':'표기 오류',lv:o.R.lv==='warn'?'chk':o.R.lv,txt:o.R.t+': “'+o.s.slice(0,60)+'” — '+o.R.d.split('.')[0]+'.',ref:o.R.r.map(function(r){return r.replace(/^K:/,'KEC ').replace(/^L:[a-z0-9]+:/,'')}).join(', '),st:'open'},true)})});
}

/* ---------- 규격 대조: 도면에 적힌 전선·케이블·전선관 규격 ↔ 내역 ---------- */
var SPK=[['HFIX',/HFIX/i],['F-CV',/F-?CV(?!V)|가교폴리에틸렌/i],['TFR-CV',/TFR-?CV/i],['GV',/(^|[^A-Z])F?-?GV(?![A-Z])|접지용\s*비닐/i],['FR-8',/FR-?8/i],['CD관',/(^|[^A-Z])CD(?![A-Z])/i],['HI-PVC관',/HI-?PVC|경질비닐/i],['강제전선관',/강제|후강|박강|ST(?:EEL)?\s*전선관/i],['ELP관',/ELP|파형/i],['가요전선관',/(^|[^A-Z])F?L?C?\s*가요|PLICA|플렉시블/i]];
function spKind(s){for(var i=0;i<SPK.length;i++)if(SPK[i][1].test(s))return SPK[i][0];return null}
function spSizes(kind,s){var o=[],m,re=/관$/.test(kind)?/(\d{2,3})\s*(?:C|㎜|mm)(?![A-Za-z])/g:/(\d{1,3}(?:\.\d)?)\s*(?:㎟|mm2|mm²|SQ|sq)/g;while((m=re.exec(s)))o.push(kind+' '+m[1].replace(/\.0$/,'')+(/관$/.test(kind)?'C':'㎟'));return o}
async function specCross(){
  var P=await allText(),D={},B={};
  P.forEach(function(pg){lines(pg.items).forEach(function(l){var re=/(HFIX|F-?CV|TFR-?CV|F-?GV|GV|FR-?8)\s*(\d{1,3}(?:\.\d)?)\s*(?:㎟|mm2|mm²|SQ|sq)|(CD|HI-?PVC|ELP|ST|E)\s*(\d{2,3})\s*C/gi,m;
    while((m=re.exec(l.s))){var k=m[1]?(spKind(m[1])||m[1].toUpperCase())+' '+m[2].replace(/\.0$/,'')+'㎟':(m[3].toUpperCase()==='CD'?'CD관':/PVC/i.test(m[3])?'HI-PVC관':/ELP/i.test(m[3])?'ELP관':'강제전선관')+' '+m[4]+'C';(D[k]||(D[k]={})).p=1;D[k][pg.page]=1}})});
  (S.qaFiles||[]).forEach(function(F){F.parts.forEach(function(p){if(p.role!=='nae')return;var R=p.rows;for(var i=Math.max(0,p.h+1);i<R.length;i++){var r=R[i]||[],nm=qS(r,0),sp=qS(r,1),q=qNum(r[3]);if(!nm||q==null)continue;var k=/커넥터|콘넥터|노말밴드|부품|행가|행거|지지|압착|단자|박스|관로구|접속/.test(nm+sp)?'':/관급/.test(qS(r,12))?'':spKind(sp)||spKind(nm);if(!k)continue;spSizes(k,sp+' ').forEach(function(x){B[x]=(B[x]||0)+q})}})});
  var keys=Object.keys(D).concat(Object.keys(B).filter(function(k){return !D[k]})).sort();
  return keys.map(function(k){return {k:k,pages:D[k]?Object.keys(D[k]).filter(function(x){return x!=='p'}).map(Number):[],q:B[k]||0,inD:!!D[k],inB:B[k]!=null}});
}

/* ---------- 분전반 회로 수량 ---------- */
function panelLines(){
  var P=(S.an&&S.an.panels)||[],L=[],tot={};if(!P.length)return L;
  L.push('');L.push('## 분전반 (분전반 | 도면 | 위치 | 인입 차단기 | 분기 회로 수 | 예비 | 분기 차단기 규격별 수량)');
  P.forEach(function(p){var m={};(p.br||[]).forEach(function(b){var k=(b.type||'?')+' '+(b.poles?b.poles+'P ':'')+b.af+'AF/'+b.at+'AT';m[k]=(m[k]||0)+1;tot[k]=(tot[k]||0)+1});
    var mn=p.main?(p.main.type||'')+' '+(p.main.poles?p.main.poles+'P ':'')+p.main.af+'AF/'+p.main.at+'AT':'';if(p.main){var k2=mn.trim();tot[k2]=(tot[k2]||0)+1}
    L.push([p.name,p.no?shNo(p.no):'',p.loc||'',mn,(p.br||[]).length,p.sp!=null?p.sp:'',Object.keys(m).map(function(k){return k+'×'+m[k]}).join(', ')].join(' | '))});
  L.push('');L.push('## 차단기 규격별 합계 (인입 포함)');Object.keys(tot).sort().forEach(function(k){L.push(k+' | '+tot[k])});
  return L;
}

/* ---------- 대조 자료에 추가 ---------- */
async function aiPackFull(){var t=aiPack().split('\n'),i=t.findIndex(function(l){return /^## 내역 \(/.test(l)});var add=panelLines();
  try{var X=await specCross();if(X.length){add.push('');add.push('## 전선·케이블·전선관 규격 대조 (규격 | 도면에 나온 쪽 | 내역 수량)');X.forEach(function(x){add.push(x.k+' | '+(x.pages.length?x.pages.join(','):'도면에 없음')+' | '+(x.inB?fmtQ(x.q):'내역에 없음'))})}}catch(e){}
  if(S.spec&&S.spec.res&&S.spec.res.length){add.push('');add.push('## 시방·주기 법규 점검에서 찾은 문장');S.spec.res.slice(0,60).forEach(function(o){add.push('- ['+o.R.t+'] '+(o.no!=null?shNo(o.no):o.page+'쪽')+': '+o.s)})}
  t.splice(i<0?t.length:i,0,...add);
  var j=t.findIndex(function(l){return /^3\) 내역에는/.test(l)});if(j>0)t.splice(j,0,'   분전반은 분전반 면수와 차단기 규격별 합계를 내역의 분전반·차단기 품목(관급 여부 포함)과 맞춰 봐. 전선·관 규격은 도면에 나온 규격이 내역에 모두 있는지, 내역에만 있는 규격이 없는지 봐.','   시방·주기 문장은 현행 KEC·NFTC와 어긋나는지 판단해 줘.');
  var D=doubtList();if(D.length){t.push('');t.push('## 앱이 확신하지 못한 부분 — 네가 직접 확인해 줘');D.slice(0,80).forEach(function(d){t.push('- '+d.t)});t.push('');t.push('위 항목 중 숫자만으로 판단하기 어려운 것은 "○쪽 그림을 올려 달라"고 쪽 번호를 콕 집어 요청해 줘. 내가 앱에서 그 쪽만 그림으로 저장해 올릴게. 그림을 보면 기호 수·표기·규격을 직접 읽어서 앱 숫자가 맞는지 판정해 줘.')}
  return t.join('\n')}
/* ---------- 규격 대조 카드(내역 대조 탭) ---------- */
function specCrossCard(){return '<div class="card"><div class="ph"><h2>규격 대조 (도면 표기 ↔ 내역)</h2><button type="button" id="spxGo">'+(S.spx?'다시 보기':'보기')+'</button></div><div class="mini">도면 글자에서 전선·케이블·전선관 규격(HFIX 2.5㎟, F-CV 6㎟, CD 16C…)을 모두 찾아, 내역서에 같은 규격이 있는지 맞춰 봐요.</div>'+(S.spx?'<div class="tablewrap" style="margin-top:8px"><table class="sum"><tr><th>규격</th><th>도면</th><th>내역 수량</th></tr>'+S.spx.map(function(x){var bad=!x.inD||!x.inB;return '<tr'+(bad?' style="background:var(--warnbg)"':'')+'><td>'+esc(x.k)+'</td><td>'+(x.inD?x.pages.length+'장':'<b style="color:var(--bad)">없음</b>')+'</td><td>'+(x.inB?fmtQ(x.q):'<b style="color:var(--bad)">없음</b>')+'</td></tr>'}).join('')+'</table></div><div class="mini">노란 줄: 도면에만 있거나 내역에만 있는 규격이에요. 내역을 먼저 넣어야 내역 수량이 나와요.</div>':'')+'</div>'}
/* ---------- 발주처 검토 단계(홈 프로젝트 카드) ---------- */
var ROLE=[['recv','도면·내역 접수','차수로 보관','home'],['spec','시방·법규 점검','없어진 기준·기준값','spec'],['mark','도면 검토 표시','이상한 곳 핀 남기기','qty'],['qty','수량·규격 대조','도면↔내역·분전반 맞추기','qa'],['claude','Claude 2차 검토','앱에서 보내고 의견 반영','claude'],['send','최종 수정·의견서 보내기','인쇄·엑셀','qty'],['fix','수정본 반영 확인','차수 비교','cmp'],['done','납품 승인 → 공사감독','최종본 확정 후 감독 시작','site']];
function roleState(r){var st=(r&&r.steps)||{},a={recv:!!r,spec:!!(S.spec&&S.spec.res&&!S.spec.busy),mark:!!(S.mk&&S.mk.list&&S.mk.list.length),qty:!!S.aiCopied,claude:!!clLoad(),fix:!!(S.cmp&&S.cmp.b===r&&!S.cmp.busy)};return ROLE.map(function(x){return {k:x[0],on:!!(st[x[0]]||a[x[0]])}})}

/* ===================== v2.7 Claude 최종 확인: 앱이 확신하지 못한 부분 묶기 + 그 쪽 그림 저장 ===================== */
function doubtList(){
  var D=[],pg={};
  aiLegPages().forEach(function(p){var r=LEGRES[p];aiItems(r).forEach(function(it){if(it.qty!=null&&it.n!==it.qty){D.push({page:+p,t:(r.pn||p+'쪽')+' '+it.type+'형('+(it.desc||'')+'): 전등표 '+it.qty+' / 앱이 센 수 '+it.n+(it.bare?' (기호 없는 기구 추정)':'')});pg[p]=1}})});
  (S.idx||[]).forEach(function(r){if((!r.no||!r.title)&&!r.bk){D.push({page:r.page,t:r.page+'쪽: 도면번호·도면명을 못 읽음(분류·짝짓기에서 빠졌을 수 있음)'})}});
  ((S.rev&&S.rev.panels)||[]).forEach(function(p){if(p.sev&&p.sev!=='ok'&&p.findings&&p.findings.length){D.push({page:p.page,t:'분전반 '+p.name+': '+p.findings.slice(0,2).map(function(f){return typeof f==='string'?f:(f.t||f.msg||'')}).join(' / ')})}});
  (S.spx||[]).forEach(function(x){if(x.inD&&!x.inB)D.push({page:x.pages[0],t:'규격 '+x.k+': 도면('+x.pages.join(',')+'쪽)에는 있는데 내역에서 못 찾음'});else if(!x.inD&&x.inB)D.push({page:null,t:'규격 '+x.k+': 내역('+fmtQ(x.q)+')에만 있고 도면 글자에서 못 찾음'})});
  return D;
}
function doubtPages(){var o=[];doubtList().forEach(function(d){if(d.page&&o.indexOf(d.page)<0)o.push(d.page)});return o.slice(0,8)}
async function savePagePng(n){
  if(!S.pdf)return;var p=await S.pdf.getPage(n),v1=p.getViewport({scale:1}),sc=Math.min(4,3000/Math.max(v1.width,v1.height)),vp=p.getViewport({scale:sc}),c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
  await p.render({canvasContext:g,viewport:vp}).promise;var row=(S.idx||[]).filter(function(r){return r.page===n})[0]||{};
  await new Promise(function(res){c.toBlob(function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n+'쪽'+(row.no!=null?'_'+shNo(row.no):'')+'.png';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();res()},400)},'image/png')});
}
function doubtCardHtml(){var D=doubtList(),P=doubtPages();return '<div class="card ai-card"><div class="ph"><h2>Claude 최종 확인</h2><span class="ibadge">'+D.length+'건</span></div><div class="mini">앱이 확신하지 못한 부분(수량 불일치·기호 없는 기구 추정·못 읽은 도면명·규격 불일치)은 대조 자료 끝에 따로 묶여 Claude에게 가요. Claude가 그림을 봐야 한다고 하면, 아래에서 그 쪽만 그림으로 저장해 대화에 올려 주세요.</div>'+
  (D.length?'<details style="margin-top:6px"><summary class="mini">확인 필요 목록 보기</summary><ul class="dbt">'+D.slice(0,40).map(function(d){return '<li>'+esc(d.t)+'</li>'}).join('')+'</ul></details>':'')+
  '<div class="g3" style="margin-top:8px">'+(P.length?'<button type="button" id="dbtSave">확인 필요 쪽 그림 저장('+P.length+'장)</button>':'')+'<input type="text" id="dbtPg" placeholder="쪽 번호(예: 16,17)" style="flex:1;min-width:0"><button type="button" id="dbtSave2">그 쪽 저장</button></div><div class="mini">그림 저장은 회원님 기기에 파일로만 저장돼요. Claude에게 올릴지는 직접 고르세요.</div></div>'}
function bindDoubt(){var a=$('dbtSave');if(a)a.addEventListener('click',async function(){a.disabled=true;var P=doubtPages();for(var i=0;i<P.length;i++){a.textContent='저장 중 '+(i+1)+'/'+P.length;await savePagePng(P[i])}a.disabled=false;a.textContent='다시 저장';toast(P.length+'장을 저장했어요.')});
  var b=$('dbtSave2');if(b)b.addEventListener('click',async function(){var L=($('dbtPg').value||'').split(/[^\d]+/).map(Number).filter(function(n){return n>=1&&S.pdf&&n<=S.pdf.numPages}).slice(0,10);if(!L.length){toast('쪽 번호를 적어 주세요.');return}for(var i=0;i<L.length;i++)await savePagePng(L[i]);toast(L.length+'장을 저장했어요.')})}

/* ===================== v2.8 Claude 2차 검토: 내 검토(표시·대조·시방)를 앱에서 바로 Claude에게 — 사용자 본인 API 키, 이 기기에서 Anthropic으로 직접 ===================== */
var CL_SDK='https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.8.0/+esm';
var CL_MODELS=[['claude-opus-5-5','Claude Opus 5.5 (기본·정확)'],['claude-sonnet-5-5','Claude Sonnet 5.5 (절반 가격)']];
function clKey(){try{return localStorage.getItem('ed-ak')||''}catch(e){return ''}}
function clModel(){try{return localStorage.getItem('ed-am')||CL_MODELS[0][0]}catch(e){return CL_MODELS[0][0]}}
function clStoreKey(){return 'ed-cl-'+(scanKey()||'none')}
function clLoad(){try{return JSON.parse(localStorage.getItem(clStoreKey())||'null')}catch(e){return null}}
var CL_SYS='너는 학교시설 전기설계를 발주처 입장에서 검토하는 전기 기술자(감독관 보조)야. 사용자는 업체가 낸 설계도서(도면·시방·내역)를 검토해 수정 요청하고 최종 납품까지 관리해. 판단 근거는 현행 한국전기설비규정(KEC, 2026.1.5 시행 기후에너지환경부공고 제2025-227호), 전기설비기술기준, 관련 법령, NFTC, 2026 표준품셈이야. 내선규정·판단기준 같은 옛 기준은 근거로 쓰지 마.\n'+
 '할 일: (1) 사용자의 검토 의견마다 동의/보완/이견을 근거 조항과 함께 짧게 판단 (2) 숫자 자료(도면 수량·분전반·규격 대조·내역)에서 놓친 지적을 찾아 추가 (3) "앱이 확신하지 못한 부분"을 판정하고, 그림이 필요하면 쪽 번호를 콕 집어 요청 (4) 의견서에 바로 쓸 수 있게 문장을 다듬기. 확실하지 않으면 "확인 필요"라고 써. 조항 번호를 지어내지 마.\n'+
 '출력: 먼저 한국어 검토 보고(제목 ## 사용, 짧게). 맨 끝에 ```json 코드 블록 하나로 {"items":[{"kind":"new|revise|agree","mark":내 표시 번호 또는 null,"page":쪽 번호 또는 null,"sheet":"도면번호","cat":"전등|전열|동력|간선|분전반|접지·피뢰|약전·통신|소방|건축 간섭|수량·내역|표기 오류|기타","lv":"chk|fix|crit","txt":"의견서 문장","ref":"근거"}],"need_pages":[쪽 번호]} 형식.';
function clUserText(){
  var M=mkLoad(),L=M.list.slice().sort(function(a,b){return a.pg-b.pg||a.id-b.id}),t=['# 내 검토 의견(검토 표시) '+L.length+'건','(번호 | 쪽 | 도면 | 분류 | 등급 | 상태 | 내용 | 근거)'];
  L.forEach(function(m){var d=mkDocNo(m.pg);t.push([m.id,m.pg,d.no?shNo(d.no):'',m.cat,mkLv(m.lv)[1],m.st==='done'?'해결':'미해결',m.txt,m.ref||''].join(' | '))});
  var PR=docPR(),r=PR.r,p=PR.p;if(p)t.unshift('# 프로젝트: '+p.name+(r?' · '+r.label+(r.memo?' ('+r.memo+')':''):''));
  return t.join('\n');
}
async function clRun(withImg,extraPages){
  var key=clKey();if(!key){toast('먼저 API 키를 넣어 주세요.');return}
  S.clBusy=true;S.clErr='';renderClaude();
  try{
    var mod=await import(CL_SDK),Anthropic=mod.default||mod.Anthropic,client=new Anthropic({apiKey:key,dangerouslyAllowBrowser:true});
    var pack=await aiPackFull(),content=[{type:'text',text:clUserText()+'\n\n'+pack}];
    var pg=(extraPages&&extraPages.length?extraPages:(withImg?doubtPages():[]));if(pg.length&&S.pdf){setStatus('그림 준비 중…');content=content.concat(await clImages(pg))}
    setStatus('Claude가 검토 중이에요… (1~3분)');
    var model=clModel(),msg=await clSend(client,model,content);
    if(msg.stop_reason==='refusal'){throw new Error('Claude가 이 요청을 거절했어요'+(msg.stop_details&&msg.stop_details.explanation?': '+msg.stop_details.explanation:''))}
    var srcs=[];msg.content.forEach(function(b){if(b.type==='web_search_tool_result'&&Array.isArray(b.content))b.content.forEach(function(x){if(x.url&&srcs.indexOf(x.url)<0)srcs.push(x.url)})});var text=msg.content.filter(function(b){return b.type==='text'}).map(function(b){return b.text}).join('\n'),js=null,m=text.match(/```json\s*([\s\S]*?)```/);
    if(m){try{js=JSON.parse(m[1])}catch(e){}}
    var R={ts:Date.now(),model:msg.model||model,text:m?text.replace(m[0],'').trim():text,items:(js&&js.items)||[],need:(js&&js.need_pages)||[],imgs:pg,usage:msg.usage,srcs:srcs,trunc:msg.stop_reason==='max_tokens'};
    try{localStorage.setItem(clStoreKey(),JSON.stringify(R))}catch(e){}
    S.clDone=true;setStatus('Claude 검토가 끝났어요.');
  }catch(e){S.clErr=(e&&e.status===401)?'API 키가 맞지 않아요. 키를 다시 확인해 주세요.':(e&&e.status===429)?'요청이 많아 잠시 막혔어요. 1분 뒤 다시 해 주세요.':(e&&e.message)||String(e);setStatus('')}
  S.clBusy=false;renderClaude();
}
function mdLite(s){return esc(s).replace(/^### (.*)$/gm,'<h4>$1</h4>').replace(/^## (.*)$/gm,'<h3>$1</h3>').replace(/^# (.*)$/gm,'<h3>$1</h3>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/^[-*] (.*)$/gm,'<div class="cl-li">• $1</div>').replace(/\n{2,}/g,'<br>').replace(/\n/g,'<br>')}
function renderClaude(){
  var box=$('v-claude');if(!box)return;var R=clLoad(),k=clKey(),h='';
  h+='<div class="card"><div class="ph"><h2>Claude 2차 검토</h2><span class="ibadge">앱에서 바로</span></div><div class="mini">회원님이 맞춘 수량·대조 결과와 검토 표시(의견)를 Claude에게 보내 한 번 더 봐 달라고 해요. 보내는 것: 검토 의견 글, 숫자 표(도면 수량·분전반·규격·내역·시방 문장). 도면 그림은 아래에서 고를 때만 가요. 회원님 API 키로 이 기기에서 Anthropic에 바로 보내고, 다른 곳을 거치지 않아요.</div>';
  h+='<div class="cl-set"><label class="exp">API 키 <input type="password" id="clKey" placeholder="sk-ant-…" value="'+(k?'••••••••'+esc(k.slice(-4)):'')+'" autocomplete="off"></label><select id="clModel" class="ovsel">'+CL_MODELS.map(function(x){return '<option value="'+x[0]+'"'+(clModel()===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select>'+(k?'<button type="button" class="linkbtn" id="clKeyDel">키 지우기</button>':'')+'</div><div class="mini">키는 이 기기 브라우저에만 저장돼요. 키는 console.anthropic.com에서 만들어요(사용량만큼 요금). 공용 PC에서는 쓰고 나서 ‘키 지우기’를 누르세요. Claude는 검토 중 공식 사이트(국가법령정보센터·대한전기협회 KEC·소방청 등)만 검색해 현행 법령을 확인해요.</div><details class="mini" style="margin-top:6px"'+(clOc()?' open':'')+'><summary>법령 MCP 연결(선택) '+(clOc()||clMcp()?'— 켜짐':'')+'</summary><div>법제처 Open API 인증키(OC)를 넣으면 Claude가 검토 중에 국가법령정보센터 조문 원문을 직접 조회해요(korean-law-mcp 공개 서버 mcp.gomdori.app/law, 조회 전용). 키는 주소에 붙이지 않고 인증 헤더로 보내요.</div><input type="password" id="clOc" value="'+(clOc()?'••••'+esc(clOc().slice(-3)):'')+'" placeholder="법제처 OC 인증키" autocomplete="off" style="width:100%;margin-top:4px"><div style="margin-top:6px">직접 띄운 서버가 있으면 주소(https…):</div><input type="text" id="clMcp" value="'+esc(clMcp())+'" placeholder="(비워 두면 위 공개 서버)" style="width:100%;margin-top:4px"></details>';
  var M=mkLoad(),dp=doubtPages();
  h+='<div class="cl-sum"><span>검토 의견 <b>'+M.list.length+'</b>건</span><span>확인 필요 <b>'+doubtList().length+'</b>건</span><span>그림 후보 <b>'+dp.length+'</b>쪽</span></div>';
  h+='<label class="exp"><input type="checkbox" id="clImg"> 확인 필요 쪽 그림도 함께 보내기('+Math.min(5,dp.length)+'장, 도면이 이 기기 밖으로 나가요)</label>';
  h+='<button type="button" class="primary" id="clGo" style="width:100%;margin-top:8px"'+(S.clBusy||!k?' disabled':'')+'>'+(S.clBusy?'Claude가 검토 중…':R?'다시 검토 요청':'Claude에게 검토 요청')+'</button>'+(S.clBusy?'<pre class="ai-pre" id="clLive"></pre>':'')+(S.clErr?'<div class="mini" style="color:var(--bad);margin-top:6px">'+esc(S.clErr)+'</div>':'')+'</div>';
  if(R){
    var d=new Date(R.ts);h+='<div class="card"><div class="ph"><h2>검토 결과</h2><span class="mini">'+esc(R.model)+' · '+(d.getMonth()+1)+'/'+d.getDate()+' '+d.getHours()+':'+('0'+d.getMinutes()).slice(-2)+(R.imgs&&R.imgs.length?' · 그림 '+R.imgs.length+'장':'')+'</span></div>'+(R.trunc?'<div class="mini" style="color:var(--warn)">답이 길어 중간에 끊겼어요. 다시 요청해 주세요.</div>':'');
    if(R.items.length){h+='<div class="cl-items">'+R.items.map(function(it,i){var lv=mkLv(it.lv||'chk'),kn={new:'새 지적',revise:'내 의견 보완',agree:'동의'}[it.kind]||it.kind;return '<div class="cl-it"><div class="cl-h"><span class="shb '+(it.kind==='agree'?'ok':it.kind==='new'?'bad':'')+'">'+esc(kn)+'</span>'+(it.mark?'<span class="mk-n" style="background:'+lv[2]+'">'+it.mark+'</span>':'')+'<b>'+esc((it.sheet||'')+(it.page?' ('+it.page+'쪽)':''))+'</b><span class="mini">'+esc(it.cat||'')+' · '+lv[1]+'</span></div><div>'+esc(it.txt||'')+'</div>'+(it.ref?'<div class="mini">근거: '+esc(it.ref)+'</div>':'')+
      (it.kind==='new'?'<button type="button" class="linkbtn" data-cla="'+i+'">도면에 표시로 추가</button>':it.kind==='revise'&&it.mark?'<button type="button" class="linkbtn" data-clr="'+i+'">내 '+it.mark+'번 의견을 이 문장으로</button>':'')+'</div>'}).join('')+'</div>'}
    if(R.need&&R.need.length)h+='<div class="cl-need">Claude가 그림을 보고 싶어 해요: <b>'+R.need.join(', ')+'쪽</b> <button type="button" id="clNeed"'+(S.clBusy?' disabled':'')+'>그 쪽 그림 보내서 다시 검토</button></div>';
    h+='<details class="cl-text" open><summary><b>보고 전문</b></summary><div class="cl-md">'+mdLite(R.text)+'</div></details>'+(R.srcs&&R.srcs.length?'<details class="cl-text"><summary><b>Claude가 확인한 출처 '+R.srcs.length+'곳</b></summary>'+R.srcs.map(function(u){return '<div class="mini"><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u)+'</a></div>'}).join('')+'</details>':'')+'<div class="mini">반영할 것은 반영하고, 검토 표시 탭에서 최종 수정한 뒤 검토의견서·표시 넣은 PDF로 내보내세요.</div><button type="button" id="clPdf" style="margin-top:6px">표시 넣은 PDF 내보내기(업체용)</button></div>';
  }
  box.innerHTML=h;
  var ki=$('clKey');ki.addEventListener('change',function(){var v=ki.value.trim();if(!v||/^•/.test(v))return;try{localStorage.setItem('ed-ak',v)}catch(e){}toast('API 키를 이 기기에 저장했어요.');setTimeout(renderClaude,0)});
  $('clModel').addEventListener('change',function(e){try{localStorage.setItem('ed-am',e.target.value)}catch(x){}});
  var cp=$('clPdf');if(cp)cp.addEventListener('click',exportMarkedPdf);
  var oi=$('clOc');if(oi)oi.addEventListener('change',function(){var v=oi.value.trim();if(/^•/.test(v))return;try{if(v)localStorage.setItem('ed-aoc',v);else localStorage.removeItem('ed-aoc')}catch(e){}toast(v?'법제처 인증키를 이 기기에 저장했어요.':'법령 MCP를 껐어요.');setTimeout(renderClaude,0)});
  var mc=$('clMcp');if(mc)mc.addEventListener('change',function(){var v=mc.value.trim();try{if(v)localStorage.setItem('ed-amcp',v);else localStorage.removeItem('ed-amcp')}catch(e){}toast(v?'법령 MCP 주소를 저장했어요.':'법령 MCP를 껐어요.')});
  var kd=$('clKeyDel');if(kd)kd.addEventListener('click',function(){try{localStorage.removeItem('ed-ak')}catch(e){}renderClaude()});
  $('clGo').addEventListener('click',function(){if(!S.clBusy)busyBtn($('clGo'),clRun($('clImg').checked))});
  var nd=$('clNeed');if(nd)nd.addEventListener('click',function(){if(confirm(R.need.join(', ')+'쪽 그림을 Claude에게 보낼까요? 도면 그림이 이 기기 밖(Anthropic)으로 나가요.'))clRun(true,R.need.map(Number).filter(Boolean))});
  box.querySelectorAll('[data-cla]').forEach(function(b){b.addEventListener('click',async function(){var it=R.items[+b.dataset.cla];S.mkPend={txt:it.txt,cat:MK_CAT.indexOf(it.cat)>=0?it.cat:'기타',ref:it.ref||''};setTab('qty');if(it.page&&it.page!==S.pageNum)await loadPage(+it.page);setMode('mark');setInsp('mark');toast('도면에서 그 위치를 누르세요.',4000)})});
  box.querySelectorAll('[data-clr]').forEach(function(b){b.addEventListener('click',function(){var it=R.items[+b.dataset.clr],M2=mkLoad(),m=M2.list.filter(function(x){return x.id===+it.mark})[0];if(!m){toast('그 번호의 표시를 찾지 못했어요.');return}m.txt=it.txt;if(it.ref)m.ref=it.ref;if(it.lv)m.lv=it.lv;mkSave();b.textContent='반영했어요 ✓';b.disabled=true})});
}

/* ===================== v2.9 Claude가 현행 법령을 직접 확인(웹 검색·법령 MCP) + 표시 넣은 PDF 내보내기(pdf-lib) ===================== */
var CL_DOMAINS=['law.go.kr','kea.kr','nfsc.go.kr','nifds.go.kr','nfa.go.kr','standard.go.kr','kesco.or.kr','mcee.go.kr','motir.go.kr','kcsc.re.kr'];
function clMcp(){try{return localStorage.getItem('ed-amcp')||''}catch(e){return ''}}
function clOc(){try{return localStorage.getItem('ed-aoc')||''}catch(e){return ''}}
function clTools(){var T=[{type:'web_search_20260209',name:'web_search',max_uses:6,allowed_domains:CL_DOMAINS}],srv=[];var u=clMcp(),oc=clOc();
  if(/^https:\/\//.test(u))srv.push({type:'url',url:u,name:'korean-law'});
  else if(oc)srv.push({type:'url',url:'https://mcp.gomdori.app/law',name:'korean-law',authorization_token:oc});
  if(srv.length)T.push({type:'mcp_toolset',mcp_server_name:'korean-law'});return {tools:T,mcp:srv}}
async function clSend(client,model,content){
  var X=clTools(),betas=['server-side-fallback-2026-07-01'];if(X.mcp.length)betas.push('mcp-client-2025-11-20');
  var msgs=[{role:'user',content:content}],acc='',msg=null;
  for(var turn=0;turn<5;turn++){
    var req={model:model,max_tokens:32000,thinking:{type:'adaptive'},output_config:{effort:'high'},betas:betas,fallbacks:'default',system:CL_SYS+'\n법령·기준이 최신인지 의심되면 web_search(공식 사이트만 허용됨)'+(X.mcp.length?'나 korean-law 도구':'')+'로 현행본을 확인하고, 확인한 출처를 보고에 적어.',tools:X.tools,messages:msgs};
    if(X.mcp.length)req.mcp_servers=X.mcp;
    var stream=client.beta.messages.stream(req);stream.on('text',function(d){acc+=d;var e=$('clLive');if(e)e.textContent=acc.slice(-600)});
    msg=await stream.finalMessage();
    if(msg.stop_reason!=='pause_turn')break;
    msgs=[{role:'user',content:content},{role:'assistant',content:msg.content}];
  }
  return msg;
}
/* ---------- 표시 넣은 PDF(업체에 보낼 검토본) ---------- */
var PDFLIB_URL='https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
function loadPdfLib(){return window.PDFLib?Promise.resolve():new Promise(function(ok,no){var s=document.createElement('script');s.src=PDFLIB_URL;s.onload=ok;s.onerror=function(){no(new Error('PDF 편집 라이브러리를 불러오지 못했어요(인터넷 연결 필요).'))};document.head.appendChild(s)})}
async function exportMarkedPdf(ret){
  var M=mkLoad();var DL=drAll(mkId()).filter(function(o){return o.k!=='mk'});if(!M.list.length&&!DL.length){toast('검토 표시나 덧그림이 아직 없어요.');return}if(!S.file||!S.pdf){toast('도면 PDF를 먼저 여세요.');return}
  try{await loadPdfLib()}catch(e){toast(e.message,5000);return}
  if(!ret)toast('표시 넣은 PDF를 만드는 중…');
  var P=window.PDFLib,doc=await P.PDFDocument.load(await S.file.arrayBuffer(),{ignoreEncryption:true}),font=await doc.embedFont(P.StandardFonts.HelveticaBold),pages=doc.getPages();
  var col={chk:[.15,.39,.92],fix:[.85,.47,.02],crit:[.86,.15,.15]},byPg={};M.list.forEach(function(m){(byPg[m.pg]||(byPg[m.pg]=[])).push(m);(m.also||[]).forEach(function(q){(byPg[q[0]]||(byPg[q[0]]=[])).push(Object.assign({},m,{pg:q[0],x:q[1],y:q[2]}))})});
  for(var pg in byPg){var page=pages[+pg-1];if(!page)continue;var vp=(await S.pdf.getPage(+pg)).getViewport({scale:1}),ctx=doc.context,annots=page.node.lookup(P.PDFName.of('Annots'))||ctx.obj([]);
    byPg[pg].forEach(function(m){var q=vp.convertToPdfPoint(m.x,m.y-10),c=m.st==='done'?[.42,.45,.5]:(col[m.lv]||col.fix),r=Math.max(7,Math.min(vp.width,vp.height)/120);
      page.drawCircle({x:q[0],y:q[1],size:r,color:P.rgb(c[0],c[1],c[2]),borderColor:P.rgb(1,1,1),borderWidth:1});
      var s=String(m.id),fs=r*1.05;page.drawText(s,{x:q[0]-font.widthOfTextAtSize(s,fs)/2,y:q[1]-fs*0.36,size:fs,font:font,color:P.rgb(1,1,1)});
      var d=mkDocNo(m.pg),body='['+m.id+'] '+m.cat+' · '+mkLv(m.lv)[1]+(m.st==='done'?' · 해결':'')+'\n'+m.txt+(m.ref?'\n근거: '+m.ref:'');
      var a=ctx.obj({Type:'Annot',Subtype:'Text',Rect:[q[0]+r,q[1]-r,q[0]+r+18,q[1]+r],Contents:P.PDFHexString.fromText(body),T:P.PDFHexString.fromText('발주처 검토 '+(d.no?shNo(d.no):'')),Name:'Comment',C:c,F:4,Open:false});
      annots.push(ctx.register(a))});
    page.node.set(P.PDFName.of('Annots'),annots)}
  /* 덧그린 선·구름·글자 */var dg={};DL.forEach(function(o){(dg[o.g]||(dg[o.g]=[])).push(o)});for(var pd in dg){if(!pages[+pd-1])continue;var v2=(await S.pdf.getPage(+pd)).getViewport({scale:1});await drLib(P,doc,pages[+pd-1],dg[pd],function(x,y){return v2.convertToPdfPoint(x,y)})}
  var bytes=await doc.save(),r0=(docRev()||{}).r,nm=(S.file.name||'도면').replace(/\.pdf$/i,'')+'_검토표시'+(r0?'_'+r0.label:'')+'.pdf';if(ret)return {bytes:bytes,name:nm};
  var a2=document.createElement('a');a2.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));a2.download=nm;document.body.appendChild(a2);a2.click();setTimeout(function(){URL.revokeObjectURL(a2.href);a2.remove()},800);
  toast('“'+nm+'”을 저장했어요. 번호 동그라미 옆 메모 아이콘을 누르면 의견이 보여요.',6000);
}

