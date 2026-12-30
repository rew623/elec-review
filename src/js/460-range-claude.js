/* ===================== v10.0 도면 범위 → 분야별 분석: 사용자가 간선·분전반·전등·전열 쪽을 정하면 그 쪽만 그 분야 방식으로 ===================== */
var RNG=[
 {k:'trunk',nm:'간선',c:'#e8590c',from:['riser','feeder','sld'],d:'간선표·계통도 — 케이블 허용전류↔차단기, 전압강하, 보호도체'},
 {k:'panel',nm:'분전반',c:'#7048e8',from:['panel'],d:'결선도 — 분기 차단기↔전선, 누전차단기, 회로 수'},
 {k:'light',nm:'전등',c:'#f59f00',from:['light'],d:'평면도 — 등기구 세기(전등표 타입별) → 내역 대조'},
 {k:'outlet',nm:'전열',c:'#1c7ed6',from:['outlet'],d:'평면도 — 콘센트·스위치 세기, 물기 있는 곳 방수형, 누전차단기'},
 {k:'t_sys',tr:'T',nm:'통신 계통도',c:'#0b7285',from:['t_sys'],d:'계통도 — 층별 수량 ↔ 평면도, 케이블·배관, 단자함'},{k:'t_lan',tr:'T',nm:'통합배선',c:'#1098ad',from:['t_lan'],d:'전화·LAN·AP 인출구, UTP 배관 충전율, 단자함'},{k:'t_pa',tr:'T',nm:'방송',c:'#2b8a3e',from:['t_pa'],d:'스피커·음량조절기, 비상방송 겸용 기준'},{k:'t_sec',tr:'T',nm:'CCTV·비상벨',c:'#5f3dc4',from:['t_sec','t_tv'],d:'카메라·비상벨·TV·출입통제 위치와 배관'},
 {k:'f_sys',tr:'F',nm:'소방 계통도',c:'#c92a2a',from:['f_sys'],d:'계통도 — 층별 수량 ↔ 평면도, 수신기 회로 수, 배선'},{k:'f_det',tr:'F',nm:'감지·경보',c:'#e03131',from:['f_det'],d:'감지기 종류·위치, 발신기, 시각경보기'},{k:'f_exit',tr:'F',nm:'유도등',c:'#0ca678',from:['f_exit'],d:'유도등·비상조명등 위치와 간격'},{k:'f_ext',tr:'F',nm:'소화',c:'#a61e4d',from:['f_ext'],d:'소화기·옥내소화전 위치와 간격'}];
/* 화면에 보일 범위: 이 도면 묶음의 공종 + 실제로 쪽이 있는 것 */
function rngL(){var t=docTr();return RNG.filter(function(g){return (g.tr||'E')===t||rngPages(g.k).length})}
function rngKey(){return 'ed-rng-'+scanKey()}
function rngGet(){try{var v=JSON.parse(localStorage.getItem(rngKey())||'null');return v&&v.pages?v:null}catch(e){return null}}
function rngGuess(){var o={};(S.idx||[]).forEach(function(r){var t=sheetType(r.title||'');RNG.forEach(function(g){if(t&&g.from.indexOf(t.k)>=0&&!/확대|상세/.test(r.title||'')||(t&&g.from.indexOf(t.k)>=0&&g.k==='panel'))o[r.page]=g.k})});return o}
function rngOf(){var r=rngGet();return r||{pages:rngGuess(),set:false}}
function rngSave(pages,set){try{localStorage.setItem(rngKey(),JSON.stringify({pages:pages,set:set!==false,mt:Date.now()}))}catch(e){}if(typeof syncKick==='function')try{syncKick()}catch(e){}}
function rngPages(k){var P=rngOf().pages;return Object.keys(P).filter(function(p){return P[p]===k}).map(Number).sort(function(a,b){return a-b})}
function rngText(a){var o=[],i=0;while(i<a.length){var j=i;while(j+1<a.length&&a[j+1]===a[j]+1)j++;o.push(j>i?a[i]+'-'+a[j]:String(a[i]));i=j+1}return o.join(', ')}
function rngParse(s,n){var o=[];String(s||'').split(/[,\s]+/).forEach(function(t){var m=t.match(/^(\d+)(?:[-~](\d+))?$/);if(!m)return;var a=+m[1],b=m[2]?+m[2]:a;if(b<a){var x=a;a=b;b=x}for(var p=a;p<=b&&p<=(n||9999);p++)if(o.indexOf(p)<0)o.push(p)});return o}
/* 기존 '전부 세기'가 범위를 따름 */
var _lightPages10=lightPages;lightPages=function(){var R=rngGet();return R&&R.set?rngPages('light'):_lightPages10()};
var _symPages10=symPages;symPages=function(){var R=rngGet();if(!(R&&R.set))return _symPages10();return rngPages('outlet').map(function(p){return {page:p,k:'outlet'}}).concat(rngPages('light').map(function(p){return {page:p,k:'light'}}))};
/* 간선·분전반 검토는 범위 안의 간선표·결선도만 */
var _runReview10=runReview;runReview=function(){var R=rngGet();if(!(R&&R.set)||!S.an){return _runReview10()}
  var tp=rngPages('trunk'),pp=rngPages('panel'),cand=[];if(S.an.sched&&S.an.sched.length)cand.push({page:S.an.schedPage,rows:S.an.sched,complete:S.an.sched.filter(function(r){return r.complete}).length});(S.an.extra||[]).forEach(function(x){cand.push(x)});
  var inT=cand.filter(function(x){return tp.indexOf(x.page)>=0||pp.indexOf(x.page)>=0}),best=null;(inT.length?inT:cand).forEach(function(x){if(!best||x.complete>best.complete)best=x});
  var pan=(S.an.panels||[]).filter(function(x){return pp.indexOf(x.page)>=0||tp.indexOf(x.page)>=0});if(!pan.length)pan=S.an.panels||[];
  S.rev=buildReview({settings:S.set,panels:pan,schedule:best?best.rows:[],schedPage:best?best.page:0,extra:cand.filter(function(x){return x!==best})});S.rngUsed={sched:best?best.page:0,inT:inT.length>0,pan:pan.length};renderAll()};
/* 분야별 글자 점검(이 기기 안 — 도면 글자만) */
async function rngChk(k){var P=await allText(),pg=rngPages(k),out=[],txt={};
  P.forEach(function(x){if(pg.indexOf(x.page)>=0)txt[x.page]=lines(x.items).map(function(l){return l.s}).join('\n')});
  var all=pg.map(function(p){return txt[p]||''}).join('\n'),noTxt=pg.filter(function(p){return (txt[p]||'').length<40});
  if(noTxt.length)out.push({sev:'warn',t:'글자를 거의 못 읽은 쪽: '+rngText(noTxt)+' (그림으로 저장된 PDF는 자동 검토가 안 돼요)'});
  if(k==='trunk'){if(!/F-?CV|TFR-?CV|HF-?CO|CV\s*\d|UTP|HFBT|F\/O|광\s*케이블|FR-?[38]/i.test(all))out.push({sev:'warn',t:'간선 범위에서 케이블 규격(F-CV 등)을 찾지 못했어요 — 간선표가 있는 쪽인지 확인'});
    var c=S.rev?(S.rev.cables||[]).filter(function(x){return !x.skip}).length:0;out.push(c?{sev:'ok',t:'간선표에서 케이블 '+c+'개를 읽었어요'+(S.rngUsed&&S.rngUsed.sched?' ('+S.rngUsed.sched+'쪽)':'')}:{sev:'warn',t:'간선표를 읽지 못했어요 — 간선표(케이블 규격·길이 표)가 있는 쪽을 간선 범위에 넣어 주세요'});
    if(!/\d+(\.\d+)?\s*m\b|길이|거리/i.test(all))out.push({sev:'info',t:'간선 길이 표기를 찾지 못했어요 — 전압강하는 설정의 길이 기본값으로 계산돼요 (KEC 232.3.9)'})}
  if(k==='panel'){var n=S.rev?(S.rev.panels||[]).length:0;out.push(n?{sev:'ok',t:'분전반 '+n+'면을 읽었어요'}:{sev:'warn',t:'분전반 결선도를 읽지 못했어요 — 결선도 쪽이 맞는지 확인'});
    if(pg.length&&!/ELB|누전|ELCB|RCD|RCBO/i.test(all))out.push({sev:'warn',t:'누전차단기(ELB) 표기를 찾지 못했어요 — 콘센트·물기 있는 곳 회로 확인 (KEC 211.2.4)',pp:pg});
    if(pg.length&&!/예비|SPARE/i.test(all))out.push({sev:'info',t:'예비 회로 표기를 찾지 못했어요 — 증설 여유 확인',pp:pg})}
  if(k==='light'){var ltx=all+'\n'+(S.idx||[]).map(function(r){return r.title||''}).join('\n')+'\n'+(S.cad&&S.cad._el&&S.cad._el.lights.length?'등기구 일람':'');if(!/전등표|조명\s*기구\s*(일람|표|상세)|기구\s*(일람|상세)|등기구\s*(일람|표|상세)|LIGHTING\s*FIXTURE/i.test(ltx)&&!(S.cad&&cxLegend(S.cad).boxes.some(function(b){return pg.indexOf(b.s+1)>=0})))out.push({sev:'warn',t:'전등표(조명기구 일람)를 찾지 못했어요 — 타입별 수량 대조가 어려워요. 전등표가 있는 쪽(범례 등)도 확인'});
    var pw=function(re){return pg.filter(function(p){return re.test(txt[p]||'')})};if(/교실/.test(all))out.push({sev:'info',t:'교실이 있어요 — 조도(학교보건법 시행규칙 기준 300 lx 이상)·칠판 조명 확인',pp:pw(/교실/),q:'교실'});
    if(/비상\s*조명|비상등|유도등/.test(all))out.push({sev:'info',t:'비상조명·유도등 표기가 있어요 — 소방(NFTC) 도서와 겹치는지 확인',pp:pw(/비상\s*조명|비상등|유도등/)})}
  if(k==='outlet'){var wet=[],oc={};if(S.cad)cxCount(S.cad,{map:cxMap().m,off:cxOff()}).forEach(function(r){if(r.k==='콘센트')Object.keys(r.by).forEach(function(q){oc[+q+1]=(oc[+q+1]||0)+r.by[q]})});pg.forEach(function(p){var s=txt[p]||'',ti=((S.idx||[]).filter(function(r){return r.page===p})[0]||{}).title||'';if(S.cad?!oc[p]:/간선|통신|소방|계통/.test(ti))return;var m=s.match(/화장실|샤워|조리실|급식실|세척|세탁|욕실|수영장|옥외|발코니/g);if(m&&!/방수|방적|방우|WP|W\.P/i.test(s))wet.push(p+'쪽('+Array.from(new Set(m)).slice(0,3).join('·')+')')});
    if(wet.length)out.push({sev:'warn',t:'물기 있는 곳이 있는데 방수(방적)형 표기가 없는 쪽: '+wet.join(', ')+' (KEC 234.5)'});
    var ep=S.cad&&S.cad._el?S.cad._el.panels:[],nq=0,nb=0;ep.forEach(function(q){q.P.forEach(function(p){p.br.forEach(function(b){if(b.sp||!/전열|콘센트/.test(b.desc||''))return;nq++;if(!/^(ELB|ELCB|ELD|RCBO|RCCB|CBR)$/.test(b.type))nb++})})});if(nq)out.push({sev:'ok',t:nb?'결선도의 전열 회로 '+nq+'개 중 '+nb+'개가 누전차단기가 아니에요':'결선도의 전열 회로 '+nq+'개가 모두 누전차단기예요 (KEC 211.2.4)'});else if(pg.length&&!/ELB|누전/i.test(all))out.push({sev:'info',t:'전열 평면도에 누전차단기 표기가 없어요 — 분전반 결선도에서 전열 회로 ELB 확인 (KEC 211.2.4)',pp:rv2KP(/결선도/).concat(pg)})}
  if(S.spec&&S.spec.res){var sp=S.spec.res.filter(function(o){return pg.indexOf(o.page)>=0});if(sp.length)out.push({sev:'warn',t:'시방·법규에 걸린 문장 '+sp.length+'개 ('+Array.from(new Set(sp.map(function(o){return o.R.t}))).slice(0,3).join(' · ')+')',go:'spec'})}
  return out}
var _renderCls10=renderCls;renderCls=function(){_renderCls10.apply(this,arguments);var v=$('v-cls');if(!v)return;var b=$('rngBox');if(!b){b=document.createElement('div');b.id='rngBox';b.className='rng';v.insertBefore(b,v.firstChild)}rngPaint()};
/* ---- v10.0 글자만으로 읽기(좌표 표 읽기가 못 읽는 도면 — 돌려 저장한 PDF 등): 간선 케이블 목록·분전반 차단기 요약 ---- */
function rngCables(txt){var o=[],seen={};String(txt).split('\n').forEach(function(l){var re=/(?:([A-Z])\s+)?((?:[A-Z]{1,3}-?[\w가-힣]*[\d,~]*[\w]*)?)\s*F-?CV\s*(\d+(?:\.\d+)?)\s*[°㎟]?\s*(?:sq|SQ|mm2)?\s*[x×]\s*(\d)\s*C(?:\s*[x×]\s*(\d+)\s*L)?\s*,?\s*(?:E|F-?GV|GV)\s*(\d+(?:\.\d+)?)/g,m;
  while((m=re.exec(l))){if(!m[2]){var mt=l.slice(re.lastIndex).match(/\)\s*([A-Z]{1,3}-[\w,~가-힣]+)/);if(mt)m[2]=mt[1]}var S0=+m[3],E0=+m[6],k=(m[2]||'')+'|'+S0+'|'+m[4]+'|'+E0;if(seen[k])continue;seen[k]=1;var need=S0<=16?S0:S0<=35?16:S0/2;o.push({id:m[1]||'',to:m[2]||'',s:S0,c:+m[4],l:m[5]?+m[5]:0,e:E0,need:need,ok:E0>=need-1e-9})}});return o}
function rngPanelSum(txt){var t=String(txt),at=(t.match(/\b\d{2,4}\s*\/\s*\d{1,4}\s*AT\b/g)||[]).length,elb=(t.match(/\bELB\b|ELCB|RCBO/g)||[]).length,mccb=(t.match(/MCCB/g)||[]).length,sp=(t.match(/SPARE/g)||[]).length,ma=/15\s*mA/i.test(t),lp={};(t.match(/\bL[PV]-[\w가-힣]+/g)||[]).forEach(function(x){lp[x]=1});return {at:at,elb:elb,mccb:mccb,sp:sp,ma:ma,lp:Object.keys(lp)}}
var _rngChk10=rngChk;rngChk=async function(k){var out=await _rngChk10(k);if(k!=='trunk'&&k!=='panel'&&k!=='light')return out;
  var P=await allText(),pg=rngPages(k),T=P.filter(function(x){return pg.indexOf(x.page)>=0}).map(function(x){return lines(x.items).map(function(l){return l.s}).join('\n')}).join('\n');
  if(k==='trunk'&&!(S.rev&&(S.rev.cables||[]).filter(function(x){return !x.skip}).length)){var C=rngCables(T);if(C.length){out=out.filter(function(f){return !/간선표를 읽지 못했어요|케이블 규격\(F-CV 등\)/.test(f.t)});S.rngCab=C;
      out.unshift({sev:'ok',t:'간선 범위 글자에서 케이블 '+C.length+'개를 읽었어요: '+C.slice(0,8).map(function(c){return (c.to||c.id||'?')+' '+c.s+'㎟'+(c.l?'×'+c.l:'')+'/E'+c.e}).join(', ')+(C.length>8?' …':'')});
      C.filter(function(c){return !c.ok}).forEach(function(c){out.push({sev:'warn',t:(c.to||c.id)+': 상도체 '+c.s+'㎟에 보호도체 E '+c.e+'㎟ — 같은 재질 표 기준 '+c.need+'㎟ 이상 (KEC 142.3.2, 계산으로 정했으면 근거 확인)'})});
      out.push({sev:'info',t:'차단기 정격↔허용전류(KEC 212.4.1)·전압강하(KEC 232.3.9)는 간선마다 차단기·길이가 필요해요 — 자세히(간선·분전반)에서 확인'})}}
  if(k==='panel'&&!(S.rev&&(S.rev.panels||[]).length)){var Q=rngPanelSum(T);if(Q.at){out=out.filter(function(f){return !/분전반 결선도를 읽지 못했어요|누전차단기\(ELB\) 표기를|예비 회로 표기를/.test(f.t)});
      out.unshift({sev:'ok',t:'결선도 글자에서 차단기 정격 표기 '+Q.at+'개 · 누전(ELB) 표기 '+Q.elb+' · 배선용(MCCB) '+Q.mccb+' · 예비 '+Q.sp+'회로'+(Q.lp.length?' · '+Q.lp.slice(0,6).join(', ')+(Q.lp.length>6?' …':''):'')});
      if(!Q.elb)out.push({sev:'warn',t:'누전차단기가 보이지 않아요 — 전열·물기 있는 곳 회로 확인 (KEC 211.2.4)',pp:pg});else if(!Q.ma)out.push({sev:'info',t:'감도전류 15 mA 표기가 없어요 — 욕실·샤워 콘센트 회로는 15 mA 인체감전보호용 (KEC 234.5)',pp:pg});
      if(!Q.sp)out.push({sev:'info',t:'예비(SPARE) 회로가 없어요 — 증설 여유 확인',pp:pg})}}
  if(k==='light'&&/LIGHT\s*TYPE|조명\s*기구|등기구\s*타입|TYPE\s*[A-Z]\b/i.test(T)){out=out.filter(function(f){return !/전등표\(조명기구 일람\)를 찾지 못했어요/.test(f.t)});var lt=P.filter(function(x){return pg.indexOf(x.page)>=0&&/LIGHT\s*TYPE|조명\s*기구/i.test(x.items.map(function(i){return i.s}).join(''))}).map(function(x){return x.page});out.unshift({sev:'ok',t:'전등표(기구 타입별 수량 표)가 있는 쪽: '+(lt.length?rngText(lt):'범위 안')+' — 등기구 세기 결과와 맞춰 봐요'})}
  return out};
/* ---- v10.0 분야마다 Claude와 주고받기(무료 — Claude 앱): 글이 기본, 도면 그림은 고를 때만. 공사명·학교·업체 글자는 가림 ---- */
/* 고른 사업과 지금 연 도면의 사업이 다르면 둘 다 가린다 */
function rngMaskRe(){var w=[],P=[curProj(),(docRev()||{}).p].filter(Boolean);if(P.length){[].concat.apply([],P.map(function(p){return [p.bizName,p.plan&&p.plan.school,p.name]})).forEach(function(s){String(s||'').split(/[\s·,()]+/).forEach(function(x){if(/[가-힣]{2,}/.test(x)&&!/^(전기|통신|소방|공사|설비|개선|교체|신설|증축|개축|리모델링|기숙사|본관|체육관)$/.test(x))w.push(x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))})})}
  return new RegExp((w.length?w.join('|')+'|':'')+'[가-힣]+(?:초등학교|중학교|고등학교|학교|교육지원청|교육청)|\\(주\\)|주식회사|이엔지|E\\.?N\\.?G\\b|엔지니어링|기술사사무소|건축사사무소|[가-힣]{2,}(?:초|중|고)\\s*(?=기숙사|본관|체육관|증|개|리모델링)','g')}
var RNG_TB=/REVISION|DESIGN\s*&|SUPERVISION|ENGINEERS|대\s*표\s*이\s*사|기\s*술\s*사|기\s*사\s*[:(]|설\s*계\s*업|감\s*리\s*업|사\s*업\s*자|Tel\b|Fax|E-?mail|WEBHARD|PW\s*[:/]|@|\(\s*[0-9A-Z]{10,}\s*\)|DRAWN\s*BY|CHECKED|APPROVED|DESIGNED|PROJECT\s*(TITLE|NUMBER)|NAME\s*OF\s*DRAWING|DRAWING\s*NO/i;
function rngMask(s,re){re=re||rngMaskRe();if(RNG_TB.test(s))return '';s=String(s).replace(/\(주\)\s*[가-힣A-Za-z]+|[가-힣A-Za-z]+\s*(?:이엔지|엔지니어링|E\.?\s*N\.?\s*G)/g,'○○').replace(re,'○○');return /^.{0,30}(리모델링|증개축|개축|증축|개선|교체)?\s*(전기)?공사$/.test(s.trim())&&s.trim().length<40?'(공사명 가림)':s}
async function rngPageImg(p,re){var pg=await S.pdf.getPage(p),vp=pg.getViewport({scale:1.6}),cv=document.createElement('canvas');cv.width=Math.floor(vp.width);cv.height=Math.floor(vp.height);var g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);
  await pg.render({canvasContext:g,viewport:vp}).promise;var tc=await pg.getTextContent();g.fillStyle='#fff';rngMkR(tc,vp,re).forEach(function(q){g.fillRect(q[0],q[1],q[2],q[3])});
  try{pg.cleanup()}catch(e){}return await new Promise(function(r){cv.toBlob(r,'image/png')})}
/* 가릴 자리(표제란·이름): 1.6배 쪽 좌표의 [x,y,너비,높이]… */
function rngMkR(tc,vp,re){var O=[],W=Math.floor(vp.width),H=Math.floor(vp.height),g={fillRect:function(x,y,w,h){O.push([x,y,w,h])}};
  var vi=tc.items.map(function(it){var q=vp.convertToViewportPoint(it.transform[4],it.transform[5]);return {s:String(it.str||''),x:q[0],y:q[1]}}).filter(function(t){return t.s.trim()}),tb=lines(vi).filter(function(l){return RNG_TB.test(l.s)}).map(function(l){return [l.x,l.y]});
  var mn=function(a){return Math.min.apply(null,a)},R=tb.filter(function(q){return q[0]>W*0.62}),B=tb.filter(function(q){return q[1]>H*0.7}),L=tb.filter(function(q){return q[0]<W*0.3});
  if(R.length>=3&&R.length>=B.length){var rx=mn(R.map(function(q){return q[0]}));g.fillRect(rx-12,0,W-rx+12,H)}else if(B.length>=3){var by=mn(B.map(function(q){return q[1]}));g.fillRect(0,by-24,W,H-by+24)}else if(L.length>=3){var lx=Math.max.apply(null,L.map(function(q){return q[0]}));g.fillRect(0,0,lx+160,H)}
  tc.items.forEach(function(it){var s=String(it.str||'');re.lastIndex=0;var hit=re.test(s);re.lastIndex=0;if(!hit&&!/PROJECT\s*TITLE|공사명/i.test(s)&&!(/공사$/.test(s.trim())&&s.trim().length<40))return;
    var t=it.transform,w=it.width||s.length*Math.hypot(t[0],t[1]),h=Math.hypot(t[2],t[3])||Math.hypot(t[0],t[1]),ang=Math.atan2(t[1],t[0]),pts=[[0,-h*0.25],[w,-h*0.25],[w,h*1.1],[0,h*1.1]].map(function(q){var x=t[4]+q[0]*Math.cos(ang)-q[1]*Math.sin(ang),y=t[5]+q[0]*Math.sin(ang)+q[1]*Math.cos(ang);return vp.convertToViewportPoint(x,y)});
    var xs=pts.map(function(q){return q[0]}),ys=pts.map(function(q){return q[1]});g.fillRect(Math.min.apply(null,xs)-3,Math.min.apply(null,ys)-3,Math.max.apply(null,xs)-Math.min.apply(null,xs)+6,Math.max.apply(null,ys)-Math.min.apply(null,ys)+6)});return O}
async function rngPrompt(k){var g=RNG.filter(function(x){return x.k===k})[0],re=rngMaskRe(),P=await allText(),pg=rngPages(k),rr=(S.rngRes||{})[k],sh=sheetOf({trunk:'riser'}[k]||k)||{look:[]},L=[],tr=g.tr||'E';
  L.push('학교 시설 '+{E:'전기',T:'정보통신',F:'소방'}[tr]+'공사 발주처 담당자의 도면 검토를 도와줘. 분야: '+g.nm+' ('+g.d+').');
  L.push('근거는 '+{E:'한국전기설비규정(KEC, 2026.1.5 시행)·전기설비기술기준·관련 법령·NFTC',T:'「접지설비·구내통신설비·선로설비 및 통신공동구등에 대한 기술기준」(고시)·「방송통신설비의 기술기준에 관한 규정」·정보통신공사업법령, 비상방송은 NFTC 202',F:'화재안전기술기준(NFTC)·성능기준(NFPC)·소방시설법 시행령 별표 4·5·소방시설공사업법령'}[tr]+'로 들고, 확실하지 않으면 "확인 필요"라고 써 줘. 도면에서 읽은 글자라 표 칸이 섞였을 수 있어.');
  L.push('답은 한 줄에 하나씩: "- [고칠 것|확인|참고] (쪽 번호) 내용 — 근거 조항" 꼴로만.');
  if(sh.look&&sh.look.length)L.push('','## 사람이 보는 항목',sh.look.map(function(x){return '- '+x}).join('\n'));
  if(rr&&rr.list&&rr.list.length)L.push('','## 앱이 먼저 찾은 것',rr.list.map(function(f){return '- ['+f.sev+'] '+rngMask(f.t,re)}).join('\n'));
  var body='';P.filter(function(x){return pg.indexOf(x.page)>=0}).forEach(function(x){var row=(S.idx||[]).filter(function(r){return r.page===x.page})[0]||{};body+='\n### '+x.page+'쪽 '+rngMask(row.title||'',re)+'\n'+lines(x.items).map(function(l){return rngMask(l.s,re)}).filter(function(s){return s.replace(/[\s\-–]/g,'').length>1}).join('\n')});
  if(body.length>14000)body=body.slice(0,14000)+'\n(이하 생략 — 쪽이 많아 앞부분만)';L.push('','## 도면 글자 (공사명·학교·업체는 ○○로 가림)',body);return L.join('\n')}
function rngClaude(k){closeSheet();var g=RNG.filter(function(x){return x.k===k})[0],pg=rngPages(k),rr=(S.rngRes||{})[k]||{};
  var ov=document.createElement('div');ov.className='esheet';ov.innerHTML='<div class="es-box"><div class="es-head"><div><b>'+g.nm+' — Claude와 같이 보기</b><div class="mini">무료(Claude 앱). 공사명·학교·업체 글자는 ○○로 가려서 보내요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
    '<div class="es-sec"><label class="exp"><input type="checkbox" id="rcImg" checked> 도면 그림도 같이 ('+pg.length+'장'+(pg.length>8?' 중 앞 8장':'')+' — 공사명·학교·업체 글자는 흰 칸으로 가림)</label><div class="mini">그림을 같이 보내면 배치·심벌까지 봐요. API 키가 있으면 앱 안에서 바로 묻고, 없으면 Claude 앱으로 보내요(PDF 한 개) — 답을 복사해서 돌아오면 카드에 저절로 들어가요.</div></div>'+
    '<div class="g3 mk-act"><button type="button" class="primary" id="rcGo">'+(clKey()?'Claude에게 바로 묻기':'Claude로 보내기')+'</button></div>'+
    '<div class="es-sec"><h4>Claude 답 붙여넣기</h4><textarea aria-label="Claude 답 붙여넣기" id="rcAns" rows="6" placeholder="- [확인] 7쪽 …">'+esc(rr.claude||'')+'</textarea><div class="g3 mk-act"><button type="button" id="rcOk">카드에 넣기</button></div></div></div>';
  document.body.appendChild(ov);ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});S.m3dClose=closeSheet;$('esX').addEventListener('click',closeSheet);
  $('rcGo').addEventListener('click',function(){var b=$('rcGo'),useImg=$('rcImg').checked,P=pg.slice(0,8);busyBtn(b,clGo(b,$('rcAns'),async function(){var pr=await rngPrompt(k);return useImg&&P.length?pr+'\n\n(도면 그림 '+P.length+'장을 같이 보냈어 — 순서대로 '+P.join(', ')+'쪽. 그림에서 보이는 배치·심벌도 봐 줘.)':pr},
      useImg?async function(){var re=rngMaskRe(),F=[];for(var i=0;i<P.length;i++){var bl=await rngPageImg(P[i],re);if(bl)F.push({name:g.nm+'_'+P[i]+'쪽.png',cap:P[i]+'쪽 그림',blob:bl,max:2200})}return F}:null,'도면_'+g.nm+'.pdf',function(){var o=$('rcOk');if(o)o.click()}))});
  $('rcOk').addEventListener('click',function(){var a=$('rcAns').value.trim();S.rngRes=S.rngRes||{};var R0=S.rngRes[k]||(S.rngRes[k]={list:[]});R0.claude=a;R0.list=(R0.list||[]).filter(function(f){return !f.cl}).concat(a.split('\n').map(function(l){var m=l.match(/^\s*[-•*]\s*\[?(고칠 것|확인|참고)\]?\s*(.+)$/);return m?{sev:{'고칠 것':'bad','확인':'warn','참고':'info'}[m[1]],t:'Claude: '+m[2].trim(),cl:1}:null}).filter(Boolean));closeSheet();rngPaint()})}
/* ===================== v10.1 Claude와 자연스럽게 주고받기 — ① API 키가 있으면 앱 안에서 바로 묻고 답이 그 자리에 들어감(그림·사진 같이) ② 키가 없으면 Claude 앱으로 보내고(도면·사진은 PDF 한 개로 같이), 답을 복사해 돌아오면 앱이 알아서 붙여 넣음(clWait) ===================== */
async function clJpeg(bl,max){max=max||1800;try{var bm=await createImageBitmap(bl),k=Math.min(1,max/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(bm,0,0,c.width,c.height);try{bm.close()}catch(e){}
  return await new Promise(function(r){c.toBlob(r,'image/jpeg',0.85)})}catch(e){return null}}
function clB64(bl){return new Promise(function(r){var fr=new FileReader();fr.onload=function(){r(String(fr.result).split(',')[1])};fr.readAsDataURL(bl)})}
async function clPdf(F){await loadPdfLib();var P=window.PDFLib,doc=await P.PDFDocument.create();for(var i=0;i<F.length;i++){var j=await clJpeg(F[i].blob,F[i].max);if(!j)continue;var im=await doc.embedJpg(new Uint8Array(await j.arrayBuffer())),pg=doc.addPage([im.width,im.height]);pg.drawImage(im,{x:0,y:0,width:im.width,height:im.height})}
  if(!doc.getPageCount())return null;return new Blob([await doc.save()],{type:'application/pdf'})}
/* ① 앱 안에서 바로(사용자 API 키, 이 기기 → Anthropic). live(지금까지 글) */
async function clAsk(pr,F,live){var key=clKey();if(!key)throw new Error('API 키가 없어요');var mod=await import(CL_SDK),A=mod.default||mod.Anthropic,client=new A({apiKey:key,dangerouslyAllowBrowser:true}),content=[{type:'text',text:pr}];
  for(var i=0;i<(F||[]).length&&i<12;i++){var j=await clJpeg(F[i].blob,F[i].max||1600);if(j){content.push({type:'text',text:F[i].cap||F[i].name});content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:await clB64(j)}})}}
  var acc='',st=client.beta.messages.stream({model:clModel(),max_tokens:16000,thinking:{type:'adaptive'},output_config:{effort:'high'},betas:['server-side-fallback-2026-07-01'],fallbacks:'default',messages:[{role:'user',content:content}]});
  st.on('text',function(d){acc+=d;if(live)live(acc)});var m=await st.finalMessage();if(m.stop_reason==='refusal')throw new Error('Claude가 이 요청을 거절했어요');
  return m.content.filter(function(b){return b.type==='text'}).map(function(b){return b.text}).join('\n').trim()}
function clErrMsg(e){return (e&&e.status===401)?'API 키가 맞지 않아요(자동 검토 › Claude 2차 검토에서 다시 넣기).':(e&&e.status===429)?'요청이 많아 잠시 막혔어요. 1분 뒤 다시 해 주세요.':(e&&e.message)||String(e)}
/* ② Claude 앱으로: 폰은 공유창(PDF+글), PC는 글 복사+PDF 내려받기+claude.ai 열기 */
async function clHand(pr,F,nm){if(!F||!F.length)return toClaude(pr);var out=null;try{var pdf=await clPdf(F);if(pdf)out=[{name:nm,blob:pdf}]}catch(e){}
  if(!out){out=[];for(var i=0;i<F.length;i++){var j=await clJpeg(F[i].blob,F[i].max);if(j)out.push({name:F[i].name.replace(/\.\w+$/,'')+'.jpg',blob:j})}}
  if(!out.length)return toClaude(pr);
  var fs=out.map(function(f){return new File([f.blob],f.name,{type:f.blob.type})});await clipCopy(pr);
  if(navigator.share&&navigator.canShare&&MOB&&navigator.canShare({files:fs})){try{await navigator.share({files:fs,text:pr});return 'share'}catch(e){if(e&&e.name==='AbortError')return 'cancel'}}
  out.forEach(function(f,i){setTimeout(function(){dlBlob(f.blob,f.name)},i*400)});setTimeout(function(){window.open('https://claude.ai/new','_blank','noopener')},out.length*400+200);return 'files'}
/* 돌아오면 저절로 붙이기: Claude 답을 복사해서 앱으로 돌아오면(화면이 다시 보일 때) 클립보드를 읽어 그 칸에 넣고 after() */
var CLW=null;function clWait(ta,after,pr){CLW={ta:ta,after:after,pr:String(pr||'').trim(),ts:Date.now()}}
async function clWaitChk(){var w=CLW;if(!w||document.hidden)return;if(Date.now()-w.ts>90*60000||!document.body.contains(w.ta)){CLW=null;return}
  var t='';try{t=await navigator.clipboard.readText()}catch(e){return}t=String(t||'').trim();if(t.length<12||t===w.pr||w.pr.indexOf(t)===0||t===w.got)return;
  var old=w.ta.value;w.got=t;t=clShow(t);w.ta.value=t;w.ta.dispatchEvent(new Event('change'));CLW=null;try{if(w.after)w.after(t)}catch(e){}
  snack('Claude 답을 가져와 넣었어요','되돌리기',function(){if(document.body.contains(w.ta)){w.ta.value=old;w.ta.dispatchEvent(new Event('change'))}})}
document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(clWaitChk,350)});window.addEventListener('focus',function(){setTimeout(clWaitChk,350)});
function clHandToast(r){if(r==='share')toast('Claude로 보냈어요. 답이 나오면 복사해서 돌아오세요 — 앱이 알아서 넣어요.',6000);else if(r==='files')toast('글은 복사했고 PDF를 내려받았어요. Claude 새 대화에 PDF를 끌어다 놓고 글을 붙여 넣으세요. 답을 복사해서 돌아오면 앱이 알아서 넣어요.',7500);else if(r==='open')toast('복사했어요. Claude에 붙여 넣고 보내세요. 답을 복사해서 돌아오면 앱이 알아서 넣어요.',6000)}
/* 글 다듬기(복명서·업무 보고)로 보낼 때: 공사명·학교·업체를 〔학교1〕처럼 바꿔 보내고, 돌아온 답은 원래 이름으로. 짝은 사업 목록에서 그때그때 만들어(차례가 늘 같음) 앱이 꺼졌다 켜져도 이어진다 */
function clNames(){var O=[],has={},n={},add=function(s,k){s=String(s||'').replace(/\s+/g,' ').trim();if(s.length<2||has[s]||/^[\d\s.,-]+$/.test(s))return;has[s]=1;n[k]=(n[k]||0)+1;O.push([s,'〔'+k+n[k]+'〕'])};
  (S.projs||[]).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0)||(a.id<b.id?-1:1)}).forEach(function(p){var l=p.plan||{},s=String(l.school||'').trim();add(s,'학교');if(/등학교$/.test(s))add(s.replace(/등학교$/,''),'학교');else if(/[가-힣]{2,}중학교$/.test(s))add(s.replace(/학교$/,''),'학교');add(p.name,'공사');add(p.bizName,'공사');['c','d'].forEach(function(k){var D={};try{D=bcOf(p,k)||{}}catch(e){}add(D.corp,'업체');add(String(D.corp||'').replace(/\(주\)|㈜|주식회사/g,''),'업체')});(l.contracts||[]).forEach(function(c){add(c.contractor,'업체')});add(l.designer,'업체')});
  return O.sort(function(a,b){return b[0].length-a[0].length})}
function clHide(t){t=String(t==null?'':t);clNames().forEach(function(x){t=t.split(x[0]).join(x[1])});return /〔(학교|공사|업체)\d+〕/.test(t)?t+'\n\n(〔학교1〕처럼 〔 〕로 묶은 말은 이름을 가린 것이에요. 바꾸지 말고 그대로 두세요.)':t}
function clShow(t){t=String(t==null?'':t);if(t.indexOf('〔')>=0)clNames().forEach(function(x){t=t.split(x[1]).join(x[0])});return t}
/* 공통 '바로 묻기/보내기' — run(btn, ta, mk, files, nm, after) */
async function clGo(btn,ta,mk,files,nm,after){var pr=clHide(await mk()),F=files?await files():[];
  if(clKey()){var old=ta.value,box=document.createElement('div');box.className='cl-live mini';box.textContent='Claude가 보고 있어요…';ta.after(box);ta.classList.add('cl-wait');
    try{var a=await clAsk(pr,F,function(x){box.textContent=clShow(x.slice(-260))});a=clShow(a);ta.value=a;ta.dispatchEvent(new Event('change'));if(after)after(a);snack('Claude 답을 넣었어요','되돌리기',function(){if(document.body.contains(ta)){ta.value=old;ta.dispatchEvent(new Event('change'))}})}
    catch(e){toast(clErrMsg(e),6000)}finally{box.remove();ta.classList.remove('cl-wait')}return}
  var r=await clHand(pr,F,nm||'자료.pdf');if(r!=='cancel'){clWait(ta,after,pr);clHandToast(r)}}
/* 쉬운 Claude 상자: 키가 있으면 '바로 묻기', 없으면 'Claude 앱으로' — 답은 저절로 들어감. 6번째 인수 files() → [{name,blob,cap}] */
var freeClaudeBox=function(a,b,note){var k=!!clKey(),img=a==='tCl';return '<div class="tr-cl"><div class="mini"><b>Claude로 다듬기</b> — '+(k?'앱 안에서 바로 물어요(내 API 키). 답이 이 칸에 저절로 들어가요.':'Claude 앱으로 보내요(무료). 답을 복사해서 돌아오면 이 칸에 저절로 들어가요.')+'</div>'+
  (img?'<label class="exp" style="margin-top:6px"><input type="checkbox" id="tCi"'+(S.tpNoImg?'':' checked')+'> 고른 현장사진도 같이 (최대 12장)</label>':'')+
  '<div class="tr-q" style="margin-top:6px"><button type="button" class="chip primary" id="'+a+'">'+(k?'Claude에게 바로 묻기':'Claude로 보내기')+'</button><button type="button" class="chip" id="'+b+'">답 붙여넣기</button></div></div>'};
var freeClaudeBind=function(a,b,ta,mk,after,files,nm){var A=$(a),B=$(b);
  if(a==='tCl'&&!files){nm='현장사진.pdf';files=async function(){var c=$('tCi');S.tpNoImg=c&&!c.checked;if(S.tpNoImg)return [];var on=[].slice.call(document.querySelectorAll('.tp2-box [data-tph].on')).map(function(x){return x.dataset.tph}).slice(0,12),F=[];
    for(var i=0;i<on.length;i++){var bl=await PHDB.blob(on[i]);if(bl)F.push({name:'사진'+(i+1)+'.jpg',cap:'사진 '+(i+1),blob:bl,max:1600})}return F}}
  if(A)A.addEventListener('click',function(){busyBtn(A,clGo(A,ta,mk,files,nm,after))});
  if(B)B.addEventListener('click',function(){pasteFrom(ta).then(function(ok){if(ok){if(after)after();toast('답을 넣었어요.')}})})};
/* 출장복명서 글: 증감표(표 모양)·사진 설명을 같이 */
var _tp2Prompt101=tp2Prompt;tp2Prompt=function(p,V){var s=_tp2Prompt101(p,V),A=V._A||[],it=V._items||[];
  if(it.length)s+='\n\n[설계변경 증감표]\n| 품명 | 규격 | 단위 | 당초 | 변경 | 증감 |\n|---|---|---|---|---|---|\n'+it.slice(0,40).map(function(r){var q0=+r.q0||0,q1=+r.q1||0,d=Math.round((q1-q0)*1000)/1000;return '| '+[r.n||(r.it&&r.it.n)||'',r.s||(r.it&&r.it.s)||'',r.u||(r.it&&r.it.u)||'',q0,q1,(d>0?'+':'')+d].join(' | ')+' |'}).join('\n');
  if(A.length&&!S.tpNoImg)s+='\n\n[같이 보낸 현장사진 — 순서대로]\n'+A.slice(0,12).map(function(m,i){return '사진 '+(i+1)+': '+[m.date,m.loc,m.work,(m.tags||[]).join('·'),m.memo].filter(Boolean).join(' · ')}).join('\n')+'\n사진에서 글에 없는 시공·안전 상태가 확실히 보이면 "(사진 n)"을 붙여 ○ 줄로 더해 주세요. 확실하지 않으면 쓰지 마세요.';
  return s};
var _tp2Doc101=tp2Doc;tp2Doc=function(p,V,A,U,items){V._A=A;V._items=items;return _tp2Doc101.apply(this,arguments)};
/* 도면검토 Claude 2차 검토: 그림 기본 켬 + 무료 상자도 확인 쪽 그림 PDF·답 저절로 */
var _renderClaude101=renderClaude;renderClaude=function(){_renderClaude101.apply(this,arguments);var c=$('clImg');if(c){if(!S.clNoImg)c.checked=true;c.addEventListener('change',function(){S.clNoImg=!c.checked})}
  var cf=$('cfGo');if(cf&&!$('cfImg')){var dp=doubtPages(),l=document.createElement('label');l.className='exp';l.style.marginTop='8px';l.innerHTML='<input type="checkbox" id="cfImg"'+(S.cfNoImg?'':' checked')+'> 확인 필요 쪽 도면 그림도 같이 ('+Math.min(8,dp.length)+'장, PDF 한 개 — 공사명·학교·업체·표제란은 가림)';cf.parentNode.before(l);
    var n=cf.cloneNode(true);cf.replaceWith(n);n.addEventListener('click',function(){busyBtn(n,(async function(){var t=await clFreePrompt(),ck=$('cfImg');S.cfNoImg=ck&&!ck.checked;var F=[];
      if(!S.cfNoImg&&S.pdf){var re=rngMaskRe(),P=doubtPages().slice(0,8);for(var i=0;i<P.length;i++){var bl=await rngPageImg(P[i],re);if(bl)F.push({name:P[i]+'쪽.png',blob:bl,max:2200})}if(F.length)t+='\n\n(같이 보낸 PDF: 도면 '+P.slice(0,F.length).join(', ')+'쪽 — PDF 1쪽부터 이 순서. 그림에서 보이는 것도 검토해.)'}
      var r=await clHand(t,F,'도면_확인쪽.pdf');if(r!=='cancel'){clWait($('cfAns'),function(){S.cfAns=$('cfAns').value;var rd=$('cfRead');if(rd)rd.click()},t);clHandToast(r)}})())})}};
/* Claude에 보내는 글에서 공사명·학교·업체 가리기 */
function clMaskTx(t){var re=rngMaskRe();return String(t).split('\n').map(function(l){return l.replace(re,'○○')}).join('\n')}
var _clFreePrompt101=clFreePrompt;clFreePrompt=async function(){return clMaskTx(await _clFreePrompt101())};
var clImages=async function(pages){var out=[],re=rngMaskRe();for(var i=0;i<pages.length&&i<5;i++){var bl=await rngPageImg(pages[i],re),j=bl&&await clJpeg(bl,1800);if(!j)continue;out.push({type:'text',text:pages[i]+'쪽 그림'});out.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:await clB64(j)}})}return out};
/* ===================== v10.2 도면 범위 ↔ PC Claude Code · 맞음/틀림 피드백
   - 'PC Claude Code로'(#rgCC): _VOLT/도면검토/<도면>/범위.json + 분야/요청.md + 분야/n쪽.png(가린 그림) → PC에서 /volt-rng
   - Claude Code가 '_VOLT 가져오기/rng-*.json'(volt:'rng')에 쓰면 ccImport가 ed-ccrng에 두고, 그 도면을 열면 카드에 저절로(rclTake)
   - Claude 결과(앱 안·Claude 앱·Claude Code)는 도면마다 ed-rng-cl-+scanKey(동기화)에 남고, 줄마다 맞음/틀림·도면에 표시
   - 틀림 → ed-rvnote(다음 Claude 요청·PC 검토기준.md에 같이), '앱 개선 요청 복사'(rclFixText) → 개발 대화에 붙이면 자동 검토 규칙을 고침 ===================== */
var RNG_NM={};RNG.forEach(function(g){RNG_NM[g.k]=g.nm});
function rclKey(){return 'ed-rng-cl-'+scanKey()}
function rclGet(){var o=null;try{o=JSON.parse(localStorage.getItem(rclKey())||'null')}catch(e){}o=o||{};o.k=o.k||{};o.fb=o.fb||{};o.rules=o.rules||[];o.cc=o.cc||{};return o}
function rclSave(o){o.mt=Date.now();try{localStorage.setItem(rclKey(),JSON.stringify(o))}catch(e){}if(typeof syncKick==='function')try{syncKick()}catch(e){}}
function rclParse(a){return String(a||'').split('\n').map(function(l){var m=l.match(/^\s*[-•*]\s*\[?(고칠 것|확인|참고)\]?\s*(.+)$/);if(!m)return null;var t=m[2].trim(),pm=t.match(/^\(?\s*(\d{1,3})\s*쪽\s*\)?/),rf=t.match(/\s[—-]\s*([^—]*?(KEC|NFTC|기술기준|법|규칙|기준)[^—]*)$/);return {sev:{'고칠 것':'bad','확인':'warn','참고':'info'}[m[1]],t:t,page:pm?+pm[1]:null,ref:rf?rf[1].trim():''}}).filter(Boolean)}
function rclPut(k,items,src){var o=rclGet();o.k[k]=(items||[]).map(function(it,i){return {id:strHash(src+'|'+it.t),sev:it.sev||'warn',t:String(it.t||''),page:it.page||null,ref:it.ref||'',src:src}});rclSave(o);return o}
/* Claude Code가 보낸 결과를 지금 연 도면으로 옮김 */
function rclTake(){if(!S.file)return;var P;try{P=JSON.parse(localStorage.getItem('ed-ccrng')||'{}')}catch(e){P={}}var x=P[S.file.name];if(!x)return;var o=rclGet();
  Object.keys(x).forEach(function(k){var r=x[k];o.k[k]=(r.items||[]).map(function(it){return {id:strHash('cc|'+it.t),sev:it.sev||'warn',t:(it.page?'('+it.page+'쪽) ':'')+String(it.t||''),page:it.page||null,ref:it.ref||'',src:'Claude Code'}});o.cc[k]={app:r.app||[],ts:r.ts};(r.rules||[]).forEach(function(u){if(u&&u.t&&!o.rules.some(function(z){return z.t===u.t}))o.rules.push({k:k,t:u.t,ts:Date.now()})})});
  rclSave(o);delete P[S.file.name];try{localStorage.setItem('ed-ccrng',JSON.stringify(P))}catch(e){}toast('PC Claude Code 검토 결과를 도면 범위 카드에 넣었어요.',4500)}
/* 저장된 Claude 결과를 화면 결과(S.rngRes)에 합침 */
function rclMerge(){if(!S.file)return;rclTake();var o=rclGet();S.rngRes=S.rngRes||{};Object.keys(o.k).forEach(function(k){var L=o.k[k];if(!L||!L.length)return;var R0=S.rngRes[k];if(R0&&R0.busy)return;if(!R0)R0=S.rngRes[k]={list:[]};
  R0.list=(R0.list||[]).filter(function(f){return !f.cl}).concat(L.map(function(it){return {sev:it.sev,t:it.src+': '+it.t,cl:1,cid:it.id,page:it.page,ref:it.ref,raw:it.t,src:it.src}}))})}
function rclFbId(f){return f.cid||strHash('app|'+f.t)}
/* 개발 대화(Claude Code)에 붙여 넣을 '앱 개선 요청' */
function rclFixText(){var o=rclGet(),L=['# 공감 도면 범위 검토 — 앱 개선 요청 ('+ymd()+')','도면: '+(S.file?S.file.name.replace(/\.pdf$/i,''):'')+' · '+(S.idx||[]).length+'쪽','범위: '+rngL().map(function(g){return g.nm+' '+rngText(rngPages(g.k))}).join(' / '),''],F=Object.keys(o.fb).map(function(i){return o.fb[i]}),res=S.rngRes||{};
  L.push('## 앱 자동 검토가 틀린 것(담당자 판정)');F.filter(function(x){return x.src==='앱'&&x.v==='no'}).forEach(function(x){L.push('- ['+RNG_NM[x.k]+'] '+x.t+(x.vn?' → '+x.vn:''))});
  RNG.forEach(function(g){var A=(o.cc[g.k]||{}).app||[];A.filter(function(a){return a.v==='no'}).forEach(function(a){L.push('- ['+g.nm+'] (Claude Code 판정) '+a.t+(a.why?' → '+a.why:''))})});
  L.push('','## Claude가 찾았고 담당자가 맞다고 한 것(앱이 놓침 → 자동 규칙 후보)');F.filter(function(x){return x.src!=='앱'&&x.v==='ok'}).forEach(function(x){L.push('- ['+RNG_NM[x.k]+'] '+x.t)});
  L.push('','## Claude 지적 중 틀린 것(Claude 쪽 교정 — review-std.md에)');F.filter(function(x){return x.src!=='앱'&&x.v==='no'}).forEach(function(x){L.push('- ['+RNG_NM[x.k]+'] '+x.t+(x.vn?' → '+x.vn:''))});
  if(o.rules.length){L.push('','## Claude Code가 제안한 자동 규칙');o.rules.forEach(function(u){L.push('- ['+RNG_NM[u.k]+'] '+u.t)})}
  L.push('','## 앱이 읽은 값(판독 확인용)');RNG.forEach(function(g){var r=res[g.k];if(r&&r.list)r.list.filter(function(f){return !f.cl}).forEach(function(f){L.push('- ['+g.nm+'] '+f.t)})});
  L.push('','(이 사례로 rngChk·rngCables·rngPanelSum·SPEC_RULES와 docs/review-std.md를 고쳐 줘. 도면 그림·공사명은 없음.)');return L.filter(function(l,i){return !(/^## /.test(l)&&!/^- /.test(L[i+1]||''))}).join('\n').replace(/\n{3,}/g,'\n\n')}
function rclFixN(){var o=rclGet(),n=0;Object.keys(o.fb).forEach(function(i){var x=o.fb[i];if((x.src==='앱'&&x.v==='no')||x.v==='ok'&&x.src!=='앱'||x.src!=='앱'&&x.v==='no')n++});return n+o.rules.length}
/* PC 폴더로 넘기기 */
async function ccWriteBin(parts,name,blob){var d=PC.h;for(var x of parts)d=await d.getDirectoryHandle(x,{create:true});var fh=await d.getFileHandle(name,{create:true}),w=await fh.createWritable();await w.write(blob);await w.close()}
function rclBase(){return String(S.file?S.file.name:'도면').replace(/\.pdf$/i,'').replace(/[\\/:*?"<>|]/g,'_').slice(0,80)}
async function rngToCC(btn){if(!PC.h||!PC.ok){toast('먼저 설정 › PC에서 내 컴퓨터 폴더를 연결해 주세요.',4500);return}var base=rclBase(),re=rngMaskRe(),meta={volt:'rng-req',file:S.file.name,pages:(S.idx||[]).length,made:ymd(),ranges:{},app:{}},n=0;
  try{var vd=await PC.h.getDirectoryHandle('_VOLT',{create:true}),dd=await vd.getDirectoryHandle('도면검토',{create:true});try{await dd.removeEntry(base,{recursive:true})}catch(e){}}catch(e){}
  for(var g of RNG){var pg=rngPages(g.k);if(!pg.length)continue;meta.ranges[g.k]=pg;var rr=(S.rngRes||{})[g.k];meta.app[g.k]=rr&&rr.list?rr.list.filter(function(f){return !f.cl}).map(function(f){return {sev:f.sev,t:f.t}}):[];
    var pr=await rngPrompt(g.k),P=pg.slice(0,12);pr+='\n\n(같은 폴더의 그림: '+P.map(function(p){return p+'쪽.png'}).join(', ')+' — 공사명·표제란은 가림)\n결과는 _VOLT 가져오기/rng-'+base+'-'+g.k+'.json (volt-rng 스킬 형식)';
    await ccWriteBin(['_VOLT','도면검토',base,g.nm],'요청.md',new Blob([pr],{type:'text/markdown'}));
    for(var i=0;i<P.length;i++){if(btn)btn.textContent=g.nm+' '+(i+1)+'/'+P.length+'…';var bl=await rngPageImg(P[i],re);if(bl){await ccWriteBin(['_VOLT','도면검토',base,g.nm],P[i]+'쪽.png',bl);n++}}}
  await ccWriteBin(['_VOLT','도면검토',base],'범위.json',new Blob([JSON.stringify(meta,null,1)],{type:'application/json'}));try{await ccExport(false)}catch(e){}
  snack('PC 폴더에 넘겼어요(그림 '+n+'장). PC에서 Claude Code에 “/volt-rng 간선 검토해 줘”라고 하세요 — 결과는 이 카드에 저절로 들어와요.','명령 복사',function(){clipCopy('/volt-rng '+base+' 전부 검토해 줘')})}

/* 앱 안·Claude 앱으로 받은 답도 저장(도면마다·동기화) */
var _rngClaude102=rngClaude;rngClaude=function(k){_rngClaude102(k);var ok=$('rcOk');if(!ok)return;var n=ok.cloneNode(true);ok.replaceWith(n);n.addEventListener('click',function(){var a=$('rcAns').value.trim(),src=clKey()?'Claude':'Claude 앱';rclPut(k,rclParse(a),src);closeSheet();rngPaint()})};
/* 요청 글에 지난 교정을 같이 */
var _rngPrompt102=rngPrompt;rngPrompt=async function(k){var t=await _rngPrompt102(k),N=(rvNote().t||'').trim();t=t.split('\n').filter(function(l){return !/^\s*[-•]?\s*(\[[^\]]*\]\s*)?Claude( Code| 앱)?:/.test(l)}).join('\n');return N?t+'\n\n# 담당자가 전에 교정한 것 — 같은 실수를 하지 마\n'+N.split('\n').slice(-30).join('\n'):t};
/* ===================== v10.3 Claude Duet 맞춤 — Duet은 연결한 구글 캘린더·Gmail을 스스로 살펴 먼저 알려 줌. 공감은 'VOLT 일정'에 Duet이 읽기 좋은 일정(지적 기한·착공계·준공 준비·오늘 할 일 목록·사업 설명)을 넣고, Duet에 알려 줄 말(duetText)을 준다. 드라이브 연결 때 캘린더 권한도 같이 받아 자동으로 보냄 ===================== */
function gcAdd1(s){var d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)}
function gcProjLine(p){var pl=planOf(p),r=regRows().filter(function(x){return x.p===p&&x.kind==='공사'})[0]||{},io=issOpen(p).length,L=[];
  if(pl.school)L.push('학교: '+pl.school);if(p.trade)L.push('공종: '+p.trade);if(pl.builder||r.vendor)L.push('업체: '+(r.vendor||pl.builder));if(r.amount)L.push('계약금액: '+Number(r.amount).toLocaleString('ko-KR')+'원');if(r.start||r.end)L.push('공기: '+(r.start||'?')+' ~ '+(r.end||'?'));L.push('미조치 지적: '+io+'건');return L.join('\n')}
var GC_APP=location.origin+location.pathname.replace(/index\.html$/,'');
var _gcEvents103=gcEvents;gcEvents=function(){var E=_gcEvents103(),td=ymd();
  E.forEach(function(e){var m=/^v:([^:]*):/.exec(e.key),p=m&&projById(m[1]);if(p)e.body.description=e.body.description+'\n\n'+gcProjLine(p)+'\n\n공감에서 보기: '+GC_APP});
  (S.projs||[]).forEach(function(p){var pl=planOf(p),nm=(p.bizName||p.name)+(p.trade?' · '+p.trade:'');issuesOf(p).forEach(function(i){if(i.st==='done'||!i.due||i.due<dayAdd(-30))return;
    E.push({key:'i:'+p.id+':'+i.id,body:{summary:'[공감 지적] '+(pl.school||String(p.bizName||p.name).slice(0,12))+' '+(i.loc?i.loc+' ':'')+String(i.txt||'').slice(0,40),description:['업체 조치 기한(공감 지적사항)','사업: '+nm,pl.builder?'업체: '+pl.builder:'','내용: '+(i.txt||''),'상태: '+(i.st==='sent'?'업체에 요청함':'아직 업체에 안 보냄')+(i.due<td?' · 기한 지남':''),'조치 사진을 공감에 넣으면 이 일정은 사라져요.'].filter(Boolean).join('\n'),colorId:'11',start:{date:i.due},end:{date:gcAdd1(i.due)}}})})});
  var R=[];try{R=todayItems()}catch(e){}
  R.forEach(function(x){if(!x.d||!x.p||!/착공계|준공/.test(x.t))return;E.push({key:'t:'+x.key,body:{summary:'[공감 할 일] '+String(x.s||'').split(' · ')[0]+' '+x.t,description:gcProjLine(x.p)+'\n\n공감에서 보기: '+GC_APP,colorId:'5',start:{date:x.d},end:{date:gcAdd1(x.d)}}})});
  var late=R.filter(function(x){return x.late}).length;
  E.push({key:'td',body:{summary:'[공감] 오늘 할 일 '+R.length+'건'+(late?' · 늦음 '+late+'건':''),description:(R.length?R.slice(0,30).map(function(x){return (x.late?'⚠ 지남 ':x.d===td?'● 오늘 ':'· '+String(x.d||'').slice(5)+' ')+x.t+(x.s?' — '+x.s:'')}).join('\n'):'급한 일 없음')+'\n\n(공감이 '+new Date().toLocaleString('ko-KR')+'에 만든 목록 · 앱을 열 때마다 새로)',colorId:'5',transparency:'transparent',start:{date:td},end:{date:gcAdd1(td)}}});
  return E};
function duetText(){return ['나는 교육지원청 학교시설 전기·통신·소방 공사감독 담당이야. 내 업무 앱 ‘공감’이 구글 캘린더 ‘VOLT 일정’을 자동으로 채워. 그 캘린더는 읽기만 하고 고치지 마(고치는 건 공감에서 해).',
  '','일정 이름 머리말:','- [공감] 오늘 할 일 n건 — 설명에 오늘 목록(⚠ 지남 → ● 오늘 → 2주 안)','- [공감 지적] 업체 조치 기한 (설명에 업체·상태)','- [공감 할 일] 착공계 받기·준공 준비','- [공감] 사업명 … — 계약·착공·준공 같은 사업 일정(설명에 업체·계약금액·공기·미조치 지적)','- [제출]·[출장]·[회의]·[현장검사] 등 — 내 달력 메모',
  '','이렇게 알려 줘:','1. 평일 아침 8시 무렵: ‘[공감] 오늘 할 일’ 설명과 오늘·내일 VOLT 일정을 보고, 늦은 것 → 오늘 → 내일 순으로 3~5줄만.','2. [공감 지적] 조치 기한 하루 전과 당일, 준공일 7일 전과 3일 전, 착공일 당일에 한 줄로.','3. [출장]이 있는 날 아침: 그날 들를 학교와 그 학교의 남은 [공감 지적]을 묶어서.','4. Gmail에 시공업체가 착공계·기성·준공·설계변경·실정보고 서류를 보내오면 알려 주고, 첨부는 공감 ‘서류 받는 곳’에 넣으라고 말해 줘.','5. 아무 일도 없는 날은 말 걸지 마.',
  '','금액·날짜·업체 이름은 일정에 적힌 그대로 말하고 지어내지 마. 일정 설명이 오래됐으면(만든 시각이 하루 넘음) “공감을 한 번 열어 주세요”라고 해 줘.'].join('\n')}
/* gConnect → gLink(동기화 구역)가 캘린더 권한까지 같이 */
function gcTokSave(){try{localStorage.setItem('ed-gtokcal',S.gctok?JSON.stringify(S.gctok):'')}catch(e){}}
try{var _gct=JSON.parse(localStorage.getItem('ed-gtokcal')||'null');if(_gct&&_gct.exp>Date.now())S.gctok=_gct}catch(e){}
var _gcPush103=gcPush;gcPush=async function(loud){var r=await _gcPush103.apply(this,arguments);if(gcOn())gcTokSave();var o=gcLS();if(gcOn()&&o.at){o.pushAt=Date.now();gcSet(o)}return r};
/* 앱을 열거나 돌아올 때 30분마다 '오늘 할 일'을 새로(권한이 살아 있을 때만 — 묻는 창 없음) */
function gcAuto(){var o=gcLS();if(!o.on||!gcOn())return;if(o.pushAt&&Date.now()-o.pushAt<30*60000&&new Date(o.pushAt).toDateString()===new Date().toDateString())return;gcPush(false)}
document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(gcAuto,4000)});setTimeout(gcAuto,6000);


