/* ===================== v9.3 나이스 복무 가져오기 (nx*) =====================
   나이스(NEIS) › 복무 › 근무상황 목록을 엑셀로 저장하거나 표를 끌어 복사해 붙여 넣으면 → 달력 메모(ed-cal)에 연가·병가·출장·외출·조퇴 등으로 넣음.
   공개 API가 없어 파일·붙여넣기만(이 기기 안에서 읽음). 같은 건은 id(nx+종류·시작·끝)로 덮어쓰고, 다시 가져올 때 그 기간에 없어진 것(취소·반려)은 지움.
   넣은 일정은 src:'neis' — 폰↔PC 동기화·구글 캘린더 'VOLT 일정'으로 같이 감. 서류 받는 곳·PC '_서류 넣는 곳'에 '근무상황·복무' 이름 엑셀을 넣어도 됨. */
var NX_KIND=[[/연가/,'leave','연가'],[/병가/,'sick','병가'],[/자녀\s*돌봄|육아\s*시간|모성\s*보호|임신|출산|배우자\s*출산|자녀/,'child',''],[/출장/,'trip','출장'],[/공가/,'etc','공가'],[/특별\s*휴가|경조/,'etc','특별휴가'],[/외출/,'etc','외출'],[/조퇴/,'etc','조퇴'],[/지각/,'etc','지각'],[/연수|교육/,'conf','연수'],[/재택|원격/,'etc','재택'],[/휴직|파견/,'etc','']];
var NX_BAD=/반려|취소|회수|삭제/;
function nxDates(s){var re=/(20\d{2})\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})\s*일?(?:\s*\(?[월화수목금토일]\)?)?(?:\s*(\d{1,2})\s*[:시]\s*(\d{2})?)?/g,m,R=[];s=String(s||'');while((m=re.exec(s)))R.push({d:m[1]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2),t:m[4]!=null?('0'+m[4]).slice(-2)+':'+(m[5]||'00'):''});return R}
function nxKind(t){for(var i=0;i<NX_KIND.length;i++){var k=NX_KIND[i],m=String(t).match(k[0]);if(m)return {type:k[1],lab:k[2]||m[0].replace(/\s+/g,'')}}return null}
/* 표(행=칸 배열) → 근무상황 건. 머리줄(근무상황·종별·기간·사유·행선지·상태…)이 있으면 칸 이름으로, 없으면 줄마다 종류 낱말 + 날짜로 */
function nxParse(rows){var H=null,hi=-1,col={};
  for(var i=0;i<Math.min(rows.length,30);i++){var r=(rows[i]||[]).map(function(v){return String(v==null?'':v).replace(/\s+/g,'')});if(r.some(function(v){return /^(근무상황|근무상황구분|종별|구분|복무구분|근태구분)$/.test(v)})&&r.some(function(v){return /기간|일시|일자|시작|신청일/.test(v)})){H=r;hi=i;break}}
  if(H)H.forEach(function(v,j){var put=function(k){if(col[k]==null)col[k]=j};if(/^(근무상황|근무상황구분|종별|복무구분|근태구분)$/.test(v))put('kind');else if(/^구분$/.test(v))put('kind2');else if(/시작|^기간|일시$|^복무기간|^근무일자$/.test(v))put('st');else if(/종료|끝|까지/.test(v))put('en');else if(/사유|목적|내용|용무/.test(v))put('why');else if(/행선지|출장지|장소|방문/.test(v))put('where');else if(/상태|결재|진행/.test(v))put('stt');else if(/일수|시간|기간\(일/.test(v))put('len')});
  if(H&&col.kind==null&&col.kind2!=null)col.kind=col.kind2;
  var out=[],seen={};
  rows.forEach(function(row,ri){if(ri<=hi)return;row=(row||[]).map(function(v){return String(v==null?'':v).trim()});var all=row.join(' ');if(!all.trim())return;
    var kt=H&&col.kind!=null?row[col.kind]:'',k=nxKind(kt)||nxKind(all);if(!k)return;
    var ds=H&&col.st!=null?nxDates(row[col.st]+(col.en!=null?' ~ '+row[col.en]:'')):[];if(!ds.length)ds=nxDates(all);if(!ds.length)return;
    if(H&&col.stt!=null&&NX_BAD.test(row[col.stt]))return;if(!H&&NX_BAD.test(all))return;
    var a=ds[0],b=ds.length>1?ds[1]:ds[0];if(b.d<a.d)b=a;
    var why=H&&col.why!=null?row[col.why]:'',where=H&&col.where!=null?row[col.where]:'',full=!a.t||((a.t<='09:00'||a.t==='')&&(!b.t||b.t>='17:00'))||b.d>a.d;
    var sub=(String(kt||all).match(/\(([^)]{1,8})\)/)||[])[1],lab=k.lab+(sub&&!/\d/.test(sub)?'('+sub+')':'');
    var x={type:k.type,lab:lab,kind:kt||k.lab,due:a.d,end:b.d>a.d?b.d:'',time:full?'':a.t,tend:full?'':b.t,why:why,where:where};
    x.id='nx'+strHash(k.lab+'|'+a.d+(full?'':a.t)+'|'+b.d+(full?'':b.t)).replace('.','');if(seen[x.id])return;seen[x.id]=1;out.push(x)});
  return out.sort(function(p,q){return p.due.localeCompare(q.due)||String(p.time).localeCompare(String(q.time))})}
function nxTitle(x){return x.lab.replace(/\(\)/,'')+(x.time?' '+x.time+(x.tend?'~'+x.tend:''):'')+(x.type==='trip'&&x.where?' · '+x.where:'')}
/* 파일 → 행. xlsx · csv · 나이스의 HTML '엑셀'(.xls 실제 HTML) */
async function nxRows(f){var buf=await f.arrayBuffer(),u=new Uint8Array(buf.slice(0,8));
  if(u[0]===0x50&&u[1]===0x4b){var sh=await readXlsx(buf),R=[];sh.forEach(function(s){(s.rows||[]).forEach(function(r){R.push(r||[])})});return R}
  if(u[0]===0xd0&&u[1]===0xcf)throw new Error('old-xls');
  var t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){t=new TextDecoder('euc-kr').decode(buf)}
  return nxTextRows(t)}
function nxTextRows(t){t=String(t||'');if(/<t[dh][\s>]/i.test(t)){var doc=new DOMParser().parseFromString(t,'text/html');return Array.from(doc.querySelectorAll('tr')).map(function(tr){return Array.from(tr.children).map(function(c){return c.textContent.replace(/\s+/g,' ').trim()})})}
  return t.split(/\r?\n/).map(function(l){return l.indexOf('\t')>=0?l.split('\t'):l.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(function(v){return v.replace(/^"|"$/g,'')})})}
/* 넣기: 같은 id는 덮어쓰기, 이번 자료 기간(첫~끝 날) 안의 옛 나이스 건 중 이번에 없는 것은 지움 */
function nxApply(L,prune,rng){var o=cmLoad(),now=Date.now(),ids={},add=0,upd=0,del=0;if(!L.length&&!rng)return {add:0,upd:0,del:0};
  var lo=rng?rng[0]:L[0].due,hi=rng?rng[1]:L.reduce(function(m,x){var e=x.end||x.due;return e>m?e:m},lo);
  L.forEach(function(x){ids[x.id]=1;var it={id:x.id,src:'neis',type:x.type,title:nxTitle(x),time:x.time||'',due:x.due,end:x.end||'',area:x.where||'',memo:[x.kind,x.why].filter(Boolean).join(' — '),status:x.due<ymd()?'done':'todo',rep:'',ph:[],mt:now};
    var i=o.items.findIndex(function(z){return z.id===x.id});if(i>=0){var old=o.items[i];if(['type','title','time','due','end','area','memo'].every(function(k){return String(old[k]||'')===String(it[k]||'')}))return;o.items[i]=Object.assign(old,it,{ph:old.ph||[],status:old.status||it.status});upd++}else{o.items.push(it);add++}});
  if(prune)o.items=o.items.filter(function(z){if(z.src==='neis'&&!ids[z.id]&&z.due>=lo&&z.due<=hi){o.del[z.id]=now;del++;return false}return true});
  if((add||upd||del)&&cmStore(o)){try{syncKick()}catch(e){}try{gcKick()}catch(e){}}
  try{localStorage.setItem('ed-nxat',JSON.stringify({at:now,n:L.length,lo:lo,hi:hi}))}catch(e){}
  return {add:add,upd:upd,del:del}}
function nxPrevHtml(L){var o=cmLoad(),have={};o.items.forEach(function(z){if(z.src==='neis')have[z.id]=1});
  return L.length?'<div class="nx-list">'+L.map(function(x,i){return '<label class="nx-r"><input type="checkbox" data-nxi="'+i+'" checked><span class="nx-e">'+(CK_E[x.type]||'📌')+'</span><span class="nx-t"><b>'+esc(nxTitle(x))+'</b><em class="mini">'+cmMd(x.due)+(x.end?'~'+cmMd(x.end):'')+(x.why?' · '+esc(x.why.slice(0,40)):'')+'</em></span>'+(have[x.id]?'<i class="nx-b">있음</i>':'<i class="nx-b nx-new">새로</i>')+'</label>'}).join('')+'</div>':''}
function nxSheet(pre){var last=null;try{last=JSON.parse(localStorage.getItem('ed-nxat')||'null')}catch(e){}
  var ov=budSheet('<div class="es-head"><span class="es-ic">'+ico('cal')+'</span><div><b>나이스 복무 가져오기</b><div class="mini">연가·병가·출장·외출·조퇴를 달력에 — 이 기기 안에서만 읽어요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
   '<div class="card nx-how"><b>또는 엑셀·복사로</b><ol class="mini"><li>나이스 › 복무 › <b>근무상황</b> 목록(개인)을 열고 기간을 고른 뒤 조회</li><li><b>엑셀 저장</b>한 파일을 아래에 넣거나, 표를 끌어 <b>복사</b>해 아래 칸에 붙여 넣기</li></ol>'+(last?'<div class="mini">지난번: '+new Date(last.at).toLocaleDateString('ko-KR')+' · '+last.n+'건('+cmMd(last.lo)+'~'+cmMd(last.hi)+')</div>':'')+'</div>'+
   '<label class="btn nx-file">엑셀·CSV 파일 고르기<input type="file" id="nxF" accept=".xlsx,.xls,.csv,.txt,.htm,.html" hidden></label>'+
   '<textarea id="nxT" rows="4" placeholder="또는 나이스 표를 복사해 여기에 붙여 넣기"></textarea>'+
   '<div id="nxP"></div><label class="mini nx-pr"><input type="checkbox" id="nxPr" checked> 이 기간에 나이스에서 없어진 것(취소·반려)은 달력에서도 지우기</label>'+
   '<div class="nx-act"><button type="button" class="btn pri" id="nxGo" disabled>달력에 넣기</button></div>');
  var L=[],show=function(rows,src){L=nxParse(rows);$('nxP').innerHTML=L.length?'<div class="mini nx-cnt">'+esc(src)+' — <b>'+L.length+'건</b> 찾았어요</div>'+nxPrevHtml(L):'<div class="mini nx-none">근무상황(연가·병가·출장…)과 날짜가 있는 줄을 못 찾았어요. 나이스 근무상황 목록을 그대로 저장·복사했는지 봐 주세요.</div>';$('nxGo').disabled=!L.length};
  ov.querySelector('#nxF').addEventListener('change',async function(){var f=this.files[0];if(!f)return;try{show(await nxRows(f),f.name)}catch(e){$('nxP').innerHTML='<div class="mini nx-none">'+(e.message==='old-xls'?'옛 엑셀(.xls) 형식이라 못 읽어요. 엑셀에서 열어 ‘다른 이름으로 저장 › .xlsx’로 저장하거나, 표를 복사해 붙여 넣어 주세요.':'파일을 읽지 못했어요.')+'</div>'}});
  var tt=null;ov.querySelector('#nxT').addEventListener('input',function(){var v=this.value;clearTimeout(tt);tt=setTimeout(function(){if(v.trim())show(nxTextRows(v),'붙여 넣은 표')},250)});
  ov.querySelector('#nxGo').addEventListener('click',function(){var pick=L.filter(function(x,i){var c=ov.querySelector('[data-nxi="'+i+'"]');return !c||c.checked});if(!pick.length){toast('넣을 건을 골라 주세요.');return}
    var r=nxApply(pick,$('nxPr').checked);closeSheet();toast('나이스 복무 — 새로 '+r.add+'건'+(r.upd?' · 고침 '+r.upd+'건':'')+(r.del?' · 지움 '+r.del+'건':'')+' 달력에 넣었어요.',5000);try{useHit('nx')}catch(e){}try{if($('v-cal')&&!$('v-cal').hidden)renderCal();else renderHome()}catch(e){}});
  if(pre&&pre.rows)show(pre.rows,pre.name||'파일');return ov}
/* 달력 ⋯ 메뉴에 한 줄 */
var _cmMenu93=cmMenu;cmMenu=function(){_cmMenu93.apply(this,arguments);var ov=document.querySelector('.esheet');if(!ov)return;var a=ov.querySelector('[data-cmm="wx"]');if(!a)return;var b=document.createElement('button');b.type='button';b.className='cs-r';b.innerHTML='<span><b>🏫 나이스 복무 가져오기</b></span><em class="mini">근무상황(연가·병가·출장…) 엑셀·복사 → 달력</em>';b.addEventListener('click',function(){closeSheet();nxSheet()});a.parentNode.insertBefore(b,a)};
/* 서류 받는 곳: 이름에 근무상황·복무가 있는 엑셀·csv는 나이스 복무로 */
var _inboxRun93=inboxRun;inboxRun=function(files,src){files=files||[];var N=files.filter(function(f){return /\.(xlsx|xls|csv)$/i.test(f.name||'')&&/근무\s*상황|복무|근태/.test(f.name||'')}),O=files.filter(function(f){return N.indexOf(f)<0});
  if(N.length){(async function(){var R=[];for(var f of N){try{R=R.concat(await nxRows(f))}catch(e){}}nxSheet({rows:R,name:N.map(function(f){return f.name}).join(', ')})})()}
  return O.length?_inboxRun93.call(this,O,src):Promise.resolve()};
setTimeout(function(){if(window.__app)Object.assign(window.__app,{cmMenu:function(){cmMenu()},nxParse:nxParse,nxTextRows:nxTextRows,nxApply:nxApply,nxSheet:nxSheet,nxRows:nxRows})},0);

/* ===================== v9.4 나이스 복무 자동 가져오기 (nxa*) — 사업노트 neis.js 방식 =====================
   PC에 공감 도우미 1.2를 깔고 나이스에 로그인한 창이 열려 있으면: 나이스 복무 › 일일근무상황조회(또는 개인 근무상황)에서 [조회]를 한 번 누를 때
   그 조회 요청을 배워 두고(ed-nxauto — 이 기기에만, 백업·동기화 안 함), 그 뒤로는 앱을 열거나 돌아올 때(30분마다) 날짜만 바꿔 지난달~다음 달을 다시 불러
   고른 사람(ed-nxppl: me 나, show 같이 볼 사람)의 근무상황을 달력 메모(src:'neis')로 넣음. 달력 메모는 드라이브 동기화로 폰에도 감.
   못 배웠으면 지금 나이스 화면에 떠 있는 표라도 읽음. 나이스 로그인이 끝나면 조용히 멈추고, 다시 로그인하면 이어짐. */
var NXA={busy:false,watch:null,last:''};
var NXA_COLS={name:/^(성명|이름|교직원명|신청자|신청자명)$/,dept:/^(소속|부서|부서명|소속부서|기관|기관명|학교|학교명)$/,kind:/^(근무상황|근무상황구분|근무상황명|복무구분|구분|종류|휴가종류)$/,start:/^(시작일시|시작일자|시작일|시작|기간시작|근무시작일시|부터)$/,end:/^(종료일시|종료일자|종료일|종료|기간종료|근무종료일시|까지)$/,period:/^(기간|근무기간|일시|근무일시|신청기간)$/,reason:/^(사유|용무|내용|사유\(용무\)|출장목적|목적)$/,place:/^(행선지|출장지|목적지|장소|연락처\(행선지\))$/,status:/^(결재상태|진행상태|상태|처리상태|결재여부)$/,stime:/^(시작시간|시작시각|출발시간)$/,etime:/^(종료시간|종료시각|복귀시간)$/};
function nxaLS(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}}
function nxaSet(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var nxaNz=function(v){return String(v==null?'':v).replace(/\s+/g,'')},nxaDg=function(v){return nxaNz(v).replace(/[^0-9]/g,'')};
function nxaDT(v){if(v==null||v==='')return null;var s=String(v).trim(),dd=/^(20\d{2})(\d{2})(\d{2})(\d{2})?(\d{2})?(\d{2})?$/.exec(s);if(dd)return {d:dd[1]+'-'+dd[2]+'-'+dd[3],t:dd[4]?dd[4]+':'+(dd[5]||'00'):''};
  var m=/(\d{4})\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})/.exec(s);if(!m)return null;var t=/(\d{1,2}):(\d{2})/.exec(s.slice(m.index+m[0].length));return {d:m[1]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2),t:t?('0'+t[1]).slice(-2)+':'+t[2]:''}}
/* 표(머리글+줄) → 근무상황 기록 {name,dept,kind,s,st,e,et,reason,place,status} */
function nxaRows(head,body){var idx={};head.forEach(function(h,i){var k=Object.keys(NXA_COLS).find(function(c){return NXA_COLS[c].test(nxaNz(h))});if(k&&idx[k]==null)idx[k]=i});if(idx.name==null||idx.kind==null)return null;
  var g=function(r,k){return idx[k]==null?'':String(r[idx[k]]==null?'':r[idx[k]]).trim()},tm=function(v){var m=/(\d{1,2}):?(\d{2})/.exec(v||'');return m&&+m[1]<24&&+m[2]<60?('0'+m[1]).slice(-2)+':'+m[2]:''};
  return body.map(function(r){var s=nxaDT(g(r,'start')),e=nxaDT(g(r,'end'));if(!s&&idx.period!=null){var p=g(r,'period').split(/~|∼|부터/);s=nxaDT(p[0]);e=nxaDT(p[1]);if(!e&&s&&/\d{1,2}:\d{2}/.test(p[1]||''))e={d:s.d,t:tm(p[1])}}
    if(!s)return null;if(!e)e={d:s.d,t:''};if(!s.t)s.t=tm(g(r,'stime'));if(!e.t)e.t=tm(g(r,'etime'));
    return {name:g(r,'name'),dept:g(r,'dept'),kind:g(r,'kind'),s:s.d,st:s.t,e:e.d<s.d?s.d:e.d,et:e.t,reason:g(r,'reason'),place:g(r,'place'),status:g(r,'status')}}).filter(function(x){return x&&x.name&&!/^(합계|계|소계)$/.test(x.name)})}
/* 받은 데이터(JSON·XML) → 표들 */
function nxaTables(text){var out=[],t=String(text||'').trim();
  if(/^[\[{]/.test(t)){var j;try{j=JSON.parse(t)}catch(e){return out}(function walk(o,dp){if(!o||dp>8)return;if(Array.isArray(o)){var ob=o.filter(function(x){return x&&typeof x==='object'&&!Array.isArray(x)});if(ob.length&&ob.length===o.length){var s30=ob.slice(0,30),cols=[];s30.forEach(function(x){Object.keys(x).forEach(function(k){if(cols.indexOf(k)<0)cols.push(k)})});cols=cols.filter(function(k){return s30.some(function(x){return x[k]==null||typeof x[k]!=='object'})});if(cols.length>=3)out.push({cols:cols,rows:ob.map(function(x){return cols.map(function(c){return x[c]==null||typeof x[c]==='object'?'':String(x[c])})})})}o.forEach(function(x){walk(x,dp+1)})}else if(typeof o==='object')Object.keys(o).forEach(function(k){walk(o[k],dp+1)})})(j,0)}
  else if(/^</.test(t)){var doc=new DOMParser().parseFromString(t,'text/xml'),G=new Map();doc.querySelectorAll('*').forEach(function(el){var k=Array.from(el.children);if(k.length>=3&&k.every(function(c){return !c.children.length})){var p=el.parentNode;if(!G.has(p))G.set(p,[]);G.get(p).push(el)}});
    var nm=function(k){return k.getAttribute('id')||k.getAttribute('name')||k.tagName};G.forEach(function(list){var cols=[];list.slice(0,30).forEach(function(el){Array.from(el.children).forEach(function(k){if(cols.indexOf(nm(k))<0)cols.push(nm(k))})});out.push({cols:cols,rows:list.map(function(el){return cols.map(function(c){var k=Array.from(el.children).find(function(x){return nm(x)===c});return k?k.textContent:''})})})})}
  return out}
/* 화면 표의 보이는 칸 ↔ 데이터 열 짝 */
function nxaMap(dom,tbl){var n=Math.min(dom.rows.length,tbl.rows.length,30);if(!n)return null;var map={},hit=0;
  dom.head.forEach(function(h,j){if(!h||map[h])return;var best=-1,bs=0;tbl.cols.forEach(function(c,k){var sc=0;for(var i=0;i<n;i++){var a=nxaNz(dom.rows[i][j]),b=nxaNz(tbl.rows[i][k]);if(!a)continue;if(a===b||(nxaDg(a).length>=6&&nxaDg(a)===nxaDg(b).slice(0,nxaDg(a).length)))sc++}if(sc>bs){bs=sc;best=k}});
    if(best>=0&&bs>=Math.max(1,Math.ceil(n*.6))){map[h]=tbl.cols[best];hit++}});
  return hit>=3&&Object.keys(map).some(function(h){return NXA_COLS.name.test(nxaNz(h))})?map:null}
function nxaApplyMap(map,tbl){var head=Object.keys(map);return nxaRows(head,tbl.rows.map(function(r){return head.map(function(h){return r[tbl.cols.indexOf(map[h])]})}))||[]}
var NXA_DT=/(20\d{2})([-.\/]?)(\d{2})\2(\d{2})/g;
function nxaWith(str,a,b){var f=[];(String(str).match(NXA_DT)||[]).forEach(function(x){if(f.indexOf(x)<0)f.push(x)});f.sort();if(!f.length)return str;
  return String(str).replace(NXA_DT,function(m0){var sep=/(20\d{2})([-.\/]?)/.exec(m0)[2],d=f.length>1&&m0===f[f.length-1]?b:a;return [d.slice(0,4),d.slice(5,7),d.slice(8,10)].join(sep)})}
function nxaDates(req){var s={};(String(req.u).match(NXA_DT)||[]).concat(String(req.b).match(NXA_DT)||[]).forEach(function(x){s[x]=1});return Object.keys(s).length}
function nxaOk(){return VEXT.ready&&!!VEXT.v&&VEXT.v.localeCompare('1.2.0',undefined,{numeric:true})>=0}
/* 방금 [조회]한 요청 중 화면 표와 맞는 것을 배움 — 여러 사람·부서가 나오는 표(일일근무상황조회)를 먼저 */
async function nxaLearn(){var mem=await vextCall('neis',{act:'mem'}),caps=await vextCall('neis',{act:'caps'}),doms=[];
  (mem||[]).forEach(function(m){(m.dom||[]).forEach(function(g){if(g.rows.length&&g.head.some(function(h){return NXA_COLS.name.test(nxaNz(h))}))doms.push(g)})});var best=null;
  for(var ci=(caps||[]).length-1;ci>=0;ci--){var c=caps[ci],ts=nxaTables(c.t);for(var ti=0;ti<ts.length;ti++)for(var gi=0;gi<doms.length;gi++){var map=nxaMap(doms[gi],ts[ti]);if(!map)continue;
    var hs=Object.keys(map),nh=hs.find(function(h){return NXA_COLS.name.test(nxaNz(h))}),ix=ts[ti].cols.indexOf(map[nh]),names={};ts[ti].rows.forEach(function(r){var v=nxaNz(r[ix]);if(v)names[v]=1});
    var many=Object.keys(names).length>1,dept=hs.some(function(h){return NXA_COLS.dept.test(nxaNz(h))}),sc=(many?2:0)+(dept?1:0),cand={req:{m:c.m,u:c.u,h:c.h,b:c.b},map:map,tbl:ti,tab:c.tab,f:c.f,solo:!many&&!dept,sc:sc};
    if(!best||sc>best.sc)best=cand;if(sc>=2)break}if(best&&best.sc>=2)break}
  if(best){delete best.sc;best.at=Date.now();nxaSet('ed-nxauto',best)}return best}
/* 지금 나이스 화면에 떠 있는 표(받아 둔 전체 줄 → 없으면 보이는 줄) */
async function nxaScreen(){var mem=await vextCall('neis',{act:'mem'});for(var m of mem||[]){var doms=(m.dom||[]).filter(function(g){return g.rows.length&&g.head.some(function(h){return NXA_COLS.name.test(nxaNz(h))})});
  for(var g of doms)for(var t of m.sets||[]){var mp=nxaMap(g,t);if(mp)return nxaApplyMap(mp,t)}for(var g2 of doms){var r=nxaRows(g2.head,g2.rows);if(r&&r.length)return r}}return null}
/* 배운 조회로 [from,to]를 가져옴 (하루짜리 조회면 날짜마다 — 4개씩) */
async function nxaReplay(A,from,to,step){var days=[];for(var x=new Date(from+'T00:00:00'),e=new Date(to+'T00:00:00');x<=e;x.setDate(x.getDate()+1))days.push(ymd(x));
  var reqs=nxaDates(A.req)>1?[[from,to]]:days.map(function(d){return [d,d]}),rows=[],done=0;
  var one=async function(ab){var req=Object.assign({},A.req,{u:nxaWith(A.req.u,ab[0],ab[1]),b:nxaWith(A.req.b||'',ab[0],ab[1])}),r=await vextCall('neis',{act:'fetch',req:req,tab:A.tab,f:A.f});
    if(!r||!r.ok)throw new Error('NEIS_LOGIN');var ts=nxaTables(r.t),cols=Object.keys(A.map).map(function(h){return A.map[h]}),tb=ts.find(function(t){return cols.every(function(c){return t.cols.indexOf(c)>=0})})||ts[A.tbl];
    if(tb)rows=rows.concat(nxaApplyMap(A.map,tb));else if(/<html/i.test(r.t)||!/^\s*[\[{<]/.test(r.t))throw new Error('NEIS_LOGIN');done++;if(step)step(done,reqs.length)};
  for(var i=0;i<reqs.length;i+=4)await Promise.all(reqs.slice(i,i+4).map(one));
  var seen={};return rows.filter(function(r){var k=[r.name,r.kind,r.s,r.st,r.e,r.et].join('|');if(seen[k])return false;seen[k]=1;return true})}
/* 기록 → 달력 건 (nxApply 모양). 나 아닌 사람은 이름을 앞에 */
function nxaItems(R,ppl){var me=ppl.me||'',show=ppl.show||[],out=[],seen={};
  R.forEach(function(r){if(r.name!==me&&show.indexOf(r.name)<0)return;if(NX_BAD.test(r.status||''))return;var k=nxKind(r.kind);if(!k)return;
    var full=!r.st||(r.st<='09:00'&&(!r.et||r.et>='17:00'||r.et==='00:00'))||r.e>r.s,sub=(String(r.kind).match(/\(([^)]{1,8})\)/)||[])[1],lab=k.lab+(sub&&!/\d/.test(sub)?'('+sub+')':''),who=r.name===me?'':r.name+' ';
    var x={type:k.type,lab:who+lab,kind:r.kind,due:r.s,end:r.e>r.s?r.e:'',time:full?'':r.st,tend:full?'':(r.et==='00:00'?'':r.et),why:r.reason,where:r.place};
    x.id='nx'+strHash(r.name+'|'+k.lab+'|'+r.s+(full?'':r.st)+'|'+r.e+(full?'':r.et)).replace('.','');if(seen[x.id])return;seen[x.id]=1;out.push(x)});
  return out.sort(function(p,q){return p.due.localeCompare(q.due)})}
function nxaRange(){var d=new Date();return [ymd(new Date(d.getFullYear(),d.getMonth()-1,1)),ymd(new Date(d.getFullYear(),d.getMonth()+2,0))]}
/* 가져오기: quiet면 조용히(자동), 아니면 상태 글자를 el에 */
async function nxaPull(quiet,el){if(NXA.busy||!nxaOk())return null;NXA.busy=true;var say=function(t){if(el)el.innerHTML=t},rng=nxaRange();
  try{var A=nxaLS('ed-nxauto',null),R=null,src='';
    if(A&&A.req){try{R=await nxaReplay(A,rng[0],rng[1],quiet?null:function(n,a){say('나이스에서 가져오는 중… '+n+'/'+a)});src='auto'}catch(e){if(quiet)return null;if(e.message==='NEIS_NOTAB'){say('열린 나이스 창이 없어요 — 이 PC 크롬·엣지에서 나이스에 로그인해 두세요.');return null}if(e.message==='NEIS_LOGIN')say('나이스 로그인이 끝난 것 같아요 — 다시 로그인한 뒤 눌러 주세요.')}}
    if(!R&&!quiet){var L=await nxaLearn().catch(function(e){if(e.message==='NEIS_NOTAB')throw e;return null});
      if(L){say('조회를 배웠어요. 가져오는 중…');R=await nxaReplay(L,rng[0],rng[1],function(n,a){say('가져오는 중… '+n+'/'+a)});src='auto'}
      else{R=await nxaScreen();src='screen';if(!R||!R.length){say('처음 한 번만: 나이스 <b>복무 › 일일근무상황조회</b>(또는 근무상황 목록)에서 <b>[조회]</b>를 눌러 주세요. 공감이 그 조회를 배워 그 뒤로는 자동으로 가져와요.');nxaWatch(el);return null}}}
    if(!R)return null;var ppl=nxaLS('ed-nxppl',{});
    if(!ppl.me){if(quiet)return null;nxaWho(R,el);return R}
    var items=nxaItems(R,ppl),r=nxApply(items,src==='auto',src==='auto'?rng:null);nxaSet('ed-nxpull',{at:Date.now(),n:items.length,src:src});
    if(!quiet)say('✓ '+items.length+'건 — 새로 '+r.add+(r.upd?' · 고침 '+r.upd:'')+(r.del?' · 지움 '+r.del:'')+(src==='screen'?' (화면에 보이던 것만 — 다음엔 [조회]를 배워 자동)':''));
    else if(r.add||r.del)toast('나이스 복무 — 새로 '+r.add+(r.del?' · 지움 '+r.del:'')+'건 달력에 반영했어요.');
    try{if($('v-cal')&&!$('v-cal').hidden)renderCal()}catch(e){}return R}
  catch(e){if(!quiet)say(e.message==='NEIS_NOTAB'?'열린 나이스 창이 없어요 — 이 PC 크롬·엣지에서 나이스에 로그인해 두세요.':'가져오지 못했어요: '+esc(e.message||e));return null}
  finally{NXA.busy=false}}
/* 아직 못 배웠으면 3초마다 다시 배워 봄(최대 5분) — 사용자가 나이스에서 [조회]를 누르면 바로 */
function nxaWatch(el){clearInterval(NXA.watch);var t0=Date.now();NXA.watch=setInterval(async function(){if(Date.now()-t0>3e5){clearInterval(NXA.watch);return}
  var L=await nxaLearn().catch(function(){return null});if(L){clearInterval(NXA.watch);toast('나이스 조회를 배웠어요 — 가져와요.');nxaPull(false,el&&document.contains(el)?el:null)}},3000)}
/* 나는 누구? 같이 볼 사람? (처음 한 번 — ed-nxppl) */
function nxaWho(R,el){var cnt={};R.forEach(function(r){cnt[r.name]=(cnt[r.name]||0)+1});var names=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]||a.localeCompare(b)}),ppl=nxaLS('ed-nxppl',{});
  var box=el||$('nxP');if(!box){nxSheet();box=$('nxA')}if(!box)return;
  box.innerHTML='<div class="nx-who"><b>나는 누구예요?</b><div class="mini">고른 사람 것만 달력에 넣어요. ‘같이’는 이름을 붙여 넣어요(동료 연가·출장 보기). 나중에 여기서 바꿀 수 있어요.</div>'+
    names.map(function(n){return '<div class="nx-wr"><span>'+esc(n)+' <em class="mini">'+cnt[n]+'건</em></span><label><input type="radio" name="nxme" value="'+esc(n)+'"'+(ppl.me===n?' checked':'')+'> 나</label><label><input type="checkbox" data-nxs="'+esc(n)+'"'+((ppl.show||[]).indexOf(n)>=0?' checked':'')+'> 같이</label></div>'}).join('')+
    '<div class="nx-act"><button type="button" class="btn pri" id="nxWho">이대로 넣기</button></div></div>';
  box.querySelector('#nxWho').addEventListener('click',function(){var me=box.querySelector('input[name=nxme]:checked');if(!me){toast('‘나’를 하나 골라 주세요.');return}
    var show=Array.from(box.querySelectorAll('[data-nxs]:checked')).map(function(c){return c.dataset.nxs}).filter(function(n){return n!==me.value});nxaSet('ed-nxppl',{me:me.value,show:show});box.innerHTML='넣는 중…';nxaPull(false,box)})}
/* 자동: 앱을 열거나 돌아올 때 30분마다 (배운 조회·사람이 있을 때만) */
function nxaKick(){var A=nxaLS('ed-nxauto',null),p=nxaLS('ed-nxppl',{}),last=nxaLS('ed-nxpull',{});if(!A||!p.me||!nxaOk()||document.hidden)return;if(Date.now()-(last.at||0)<18e5)return;nxaPull(true)}
setTimeout(nxaKick,6000);document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(nxaKick,2500)});setInterval(nxaKick,6e5);
/* 나이스 복무 창 맨 위: 바로 가져오기 칸 */
var _nxSheet94=nxSheet;nxSheet=function(pre){var ov=_nxSheet94.apply(this,arguments);if(!ov)return ov;var how=ov.querySelector('.nx-how');if(!how)return ov;
  var A=nxaLS('ed-nxauto',null),p=nxaLS('ed-nxppl',{}),last=nxaLS('ed-nxpull',null),d=document.createElement('div');d.className='card nx-auto';
  d.innerHTML=nxaOk()?'<div class="nx-ah"><b>나이스에서 바로 가져오기</b><button type="button" class="btn pri" id="nxPull">가져오기</button></div><div class="mini" id="nxA">'+(A?(A.solo?'내 근무상황 조회를 기억해요':'근무상황 조회를 기억해요')+' — 나이스에 로그인한 창만 열려 있으면 앱을 열 때 자동으로 가져와요'+(p.me?' ('+esc(p.me)+(p.show&&p.show.length?' 외 '+p.show.length+'명':'')+')':'')+(last?' · 마지막 '+new Date(last.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):''):'이 PC 크롬·엣지에서 나이스에 로그인해 두고 ‘가져오기’ → 처음 한 번 나이스에서 [조회]를 누르면 그 뒤로 자동이에요.')+'</div>'+(A||p.me?'<div class="nx-al"><button type="button" class="btn ghost sm" id="nxWhoB">사람 다시 고르기</button><button type="button" class="btn ghost sm" id="nxForget">조회 잊기</button></div>':'')
   :'<b>나이스에서 자동으로 가져오기 (PC)</b><div class="mini">PC 크롬·엣지에 <b>공감 도우미 1.2</b>를 설치하면, 로그인해 둔 나이스 창에서 근무상황을 앱이 알아서 가져와요(사업노트 복무 달력과 같은 방식). 폰은 동기화로 같이 봐요.'+(VEXT.ready?' 지금 도우미는 '+esc(VEXT.v||'옛 버전')+' — 새 파일로 바꾸고 확장 화면에서 새로고침해 주세요.':'')+'</div><a class="btn ghost sm" href="volt-helper.zip" download>공감 도우미 받기</a>';
  how.parentNode.insertBefore(d,how);var b=d.querySelector('#nxPull');if(b)b.addEventListener('click',function(){nxaPull(false,$('nxA'))});
  var w=d.querySelector('#nxWhoB');if(w)w.addEventListener('click',async function(){var R=await nxaScreen().catch(function(){return null});var A2=nxaLS('ed-nxauto',null);if((!R||!R.length)&&A2){var g=nxaRange();R=await nxaReplay(A2,g[0],g[1]).catch(function(){return null})}if(!R||!R.length){$('nxA').textContent='나이스 창에서 근무상황을 읽지 못했어요 — 로그인·[조회] 뒤 다시.';return}nxaSet('ed-nxppl',{});nxaWho(R,$('nxA'))});
  var f=d.querySelector('#nxForget');if(f)f.addEventListener('click',function(){nxaSet('ed-nxauto',null);nxaSet('ed-nxpull',null);$('nxA').textContent='잊었어요 — 다시 ‘가져오기’를 누르고 나이스에서 [조회]를 눌러 주세요.';f.remove()});
  return ov};
setTimeout(function(){if(window.__app)Object.assign(window.__app,{nxaRows:nxaRows,nxaTables:nxaTables,nxaMap:nxaMap,nxaWith:nxaWith,nxaItems:nxaItems,nxaPull:nxaPull,nxaWho:nxaWho})},0);

ICON.lock='<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>';
/* ===================== v9.5 인증서 바로 로그인 (gk*) — 공감 도우미 1.3 (사업노트 업무포털 바로 로그인 방식) =====================
   비밀번호·PIN은 확장(작은 창)에만 — 이 웹앱은 '상태'와 '열어 줘'만 묻는다(vextCall 'login' act status·go). PC 크롬·엣지에서만. */
var GK=[['portal','업무포털'],['edufine','K-에듀파인'],['neis','나이스'],['mail','공직자메일']];
function gkOk(){return VEXT.ready&&!!VEXT.v&&VEXT.v.localeCompare('1.3.0',undefined,{numeric:true})>=0}
async function gkGo(t,el){if(!gkOk()){toast('PC에 공감 도우미 1.3을 설치하면 돼요 (더보기 › 인증서 바로 로그인).');return}
  try{var r=await vextCall('login',{act:'go',target:t});if(r&&r.need)toast('잠겨 있어요 — 브라우저 오른쪽 위 공감 도우미 단추를 눌러 PIN을 넣고 다시 눌러 주세요.',6000);else toast((GK.concat((r&&r.sites||[]).map(function(s){return [s.id,s.name]})).find(function(x){return x[0]===t})||[0,'사이트'])[1]+' 여는 중 — 인증서로 로그인해요.');setTimeout(function(){gkPaint(el)},1500)}catch(e){toast('열지 못했어요: '+e.message)}}
async function gkPaint(box){box=box||document.querySelector('.gk-card');if(!box)return;var body=box.querySelector('.gk-b');if(!body)return;
  if(!gkOk()){body.innerHTML='<div class="mini">PC 크롬·엣지에 <b>공감 도우미 1.3</b>을 설치하면, 업무포털(→ K-에듀파인·나이스)·공직자메일·학교시설통합정보망처럼 <b>인증서로 로그인하는 사이트</b>를 단추 하나로 열고 로그인해요. 인증서 비밀번호는 도우미 안에 PIN으로 암호화해 그 PC에만 두고, 이 앱으로는 오지 않아요.'+(VEXT.ready?' 지금 도우미 '+esc(VEXT.v||'옛 버전')+' — 새 파일로 바꾸고 확장 화면에서 새로고침해 주세요.':'')+'</div><a class="btn ghost sm" href="volt-helper.zip" download>공감 도우미 받기</a>';return}
  var st=null;try{st=await vextCall('login',{act:'status'})}catch(e){}st=st||{};
  body.innerHTML='<div class="gk-go">'+GK.concat((st.sites||[]).map(function(s){return [s.id,s.name]})).map(function(x){return '<button type="button" class="btn" data-gk="'+esc(x[0])+'">'+esc(x[1])+'</button>'}).join('')+'</div>'+
    '<div class="mini">'+(!st.set?'처음 한 번: 브라우저 오른쪽 위 <b>공감 도우미</b> 단추(퍼즐 조각에서 고정) → 인증서 비밀번호와 PIN 저장':st.open?'● 열림'+(st.exp?' · '+Math.max(0,Math.round((st.exp-Date.now())/6e4))+'분 뒤 잠김':''):'● 잠김 — 도우미 단추를 눌러 PIN')+(st.task&&st.task.state?' · 최근: '+esc(st.task.state):'')+'</div>';
  body.querySelectorAll('[data-gk]').forEach(function(b){b.addEventListener('click',function(){gkGo(b.dataset.gk,box)})})}
function gkCardHtml(){return '<div class="card gk-card"><div class="ph"><h2>'+ico('lock')+'인증서 바로 로그인</h2><span class="mini">PC · 공감 도우미</span></div><div class="gk-b"></div><details class="mini gk-faq"><summary>어떤 사이트가 되나요?</summary>업무포털(KCase)·K-에듀파인·나이스(업무포털 거쳐)는 비밀번호까지 넣어 로그인해요. 공직자통합메일은 키보드 보안 칸이라 인증서만 골라 두고 비밀번호는 직접 쳐요. 학교시설통합정보망 같은 다른 인증서 사이트는 도우미 단추 › 설정 › ‘인증서 사이트 더하기’에 로그인 주소를 넣으면 같은 방식으로 해 봐요(화면 모양이 달라 안 되면 그 화면을 저장해 보내 주세요). 내부망(업무망 PC)에서만 열리는 사이트는 그 PC에서만 돼요. 비밀번호를 틀리면 다시 넣지 않고 멈춰요(인증서 잠김 방지).</details></div>'}
window.addEventListener('message',function(e){if(e.source===window&&e.data&&e.data.volt==='ext-ready')setTimeout(function(){gkPaint()},50)});
/* 나이스 창이 없을 때: '나이스 열기(자동 로그인)' 단추 */
var _nxaPull95=nxaPull;nxaPull=async function(quiet,el){var R=await _nxaPull95.apply(this,arguments);try{if(!quiet&&el&&/열린 나이스 창이 없어요/.test(el.textContent)&&gkOk()&&!el.querySelector('[data-gkneis]')){el.insertAdjacentHTML('beforeend',' <button type="button" class="btn ghost sm" data-gkneis>나이스 열기 (인증서 로그인)</button>');el.querySelector('[data-gkneis]').addEventListener('click',function(){gkGo('neis');el.textContent='나이스를 여는 중… 로그인이 끝나면 다시 ‘가져오기’를 눌러 주세요.'})}}catch(e){}return R};
setTimeout(function(){if(window.__app)Object.assign(window.__app,{gkGo:gkGo,gkPaint:gkPaint,gkOk:gkOk,renderMore:function(){renderMore()}})},0);

