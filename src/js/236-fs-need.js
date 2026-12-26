/* ===================== v12.1 소방시설 설치 대상 — 건물 규모만 넣으면 소방시설법 시행령 별표 4(교육연구시설·유치원)로 있어야 할 설비를 알려 준다 =====================
   o = {use 쓰임, ga 연면적, up 지상층수, dn 지하층수, da 지하·무창층 바닥(가장 넓은 층), hi 4층 이상 층 바닥(가장 넓은 층), pk 지하주차장, kit 급식실} */
var FS_U=[['sch','교사동'],['dorm','기숙사'],['camp','합숙소'],['lib','도서관'],['kid','유치원']];
function fsNeed(o){var R=[],ga=+o.ga||0,up=+o.up||0,dn=+o.dn||0,da=+o.da||0,hi=up>=4?+o.hi||0:0,pk=+o.pk||0,u=o.use||'sch',kid=u==='kid',f=function(n){return n.toLocaleString()+' ㎡'},add=function(n,all,why,r,re,x){R.push({n:n,all:all,why:why,r:r,re:re,x:x||''})},A1='L:fad:별표 4(1)',A2='L:fad:별표 4(2)',A3='L:fad:별표 4(3)',A5='L:fad:별표 4(5)';
  if(ga>=33)add('소화기','각 층','연면적 33 ㎡ 이상',A1,/소화기/);
  if(o.kit)add('상업용 주방자동소화장치','조리실','집단급식소의 후드·덕트 있는 주방',A1,/자동\s*소화\s*장치/);
  if(ga>=3000)add('옥내소화전','모든 층','연면적 3,000 ㎡ 이상',A1,/옥내\s*소화전|소화전함/);else if(da>=600)add('옥내소화전','모든 층','지하·무창층 바닥 600 ㎡ 이상',A1,/옥내\s*소화전|소화전함/);else if(hi>=600)add('옥내소화전','모든 층','4층 이상 층 바닥 600 ㎡ 이상',A1,/옥내\s*소화전|소화전함/);
  var sp=up>=6?['모든 층','6층 이상']:u==='dorm'&&ga>=5000?['모든 층','기숙사 연면적 5,000 ㎡ 이상']:kid&&ga>=600?['모든 층','유치원 바닥면적 합계 600 ㎡ 이상']:da>=1000||hi>=1000?['그 층','지하·무창층이나 4층 이상 층 바닥 1,000 ㎡ 이상']:null;if(sp)add('스프링클러',sp[0],sp[1],A1,/스프링클러|헤드/);
  else if(u==='camp'&&ga>=100)add('간이스프링클러','모든 층','합숙소 연면적 100 ㎡ 이상',A1,/스프링클러/);else if(kid&&ga>=300)add('간이스프링클러','모든 층','유치원 바닥면적 합계 300~600 ㎡',A1,/스프링클러/);
  var fa=kid&&ga>=400?'유치원 연면적 400 ㎡ 이상':!kid&&ga>=2000?'교육연구시설 연면적 2,000 ㎡ 이상':up>=6?'6층 이상':pk>=200?'지하주차장 200 ㎡ 이상':'';
  if(fa)add('자동화재탐지설비','모든 층',fa,A2,/자동\s*화재|감지기|수신기/);
  else{if((u==='dorm'||u==='camp')&&ga)add('단독경보형 감지기','각 방','기숙사·합숙소 연면적 2,000 ㎡ 미만',A2,/단독\s*경보/);if(kid&&ga)add('단독경보형 감지기','각 방','유치원 연면적 400 ㎡ 미만',A2,/단독\s*경보/);if(ga>=400||da>=150)add('비상경보설비','모든 층',ga>=400?'연면적 400 ㎡ 이상':'지하·무창층 바닥 150 ㎡ 이상',A2,/비상\s*경보|비상벨/)}
  if(fa&&(u==='lib'||kid))add('시각경보기','공용 부분',u==='lib'?'도서관(자동화재탐지설비 대상)':'노유자 시설(자동화재탐지설비 대상)',A2,/시각\s*경보/);
  if(ga>=3500||up>=11||dn>=3)add('비상방송설비','모든 층',ga>=3500?'연면적 3,500 ㎡ 이상':up>=11?'11층 이상':'지하 3층 이상',A2,/비상\s*방송|전관\s*방송|스피커/);
  add('유도등','피난구·통로','모든 건물',A3,/유도등/);
  if(up+dn>=5&&ga>=3000)add('비상조명등','모든 층','지하 포함 5층 이상 + 연면적 3,000 ㎡ 이상',A3,/비상\s*조명/,'학교 거실과 유도등이 비추는 범위는 빠질 수 있어요');else if(da>=450)add('비상조명등','그 층','지하·무창층 바닥 450 ㎡ 이상',A3,/비상\s*조명/);
  if(up>=3)add('피난기구(완강기 등)',up>10?'3~10층':'3층 이상 층','지상 3층 이상',A3,/완강기|피난\s*기구|구조대/);
  if(ga>=5000)add('상수도소화용수설비','대지','연면적 5,000 ㎡ 이상','L:fad:별표 4(4)',/소화\s*용수|옥외\s*소화전/);
  if(up>=5&&ga>=6000||up+dn>=7)add('연결송수관설비','모든 층',up>=5&&ga>=6000?'5층 이상 + 연면적 6,000 ㎡ 이상':'지하 포함 7층 이상',A5,/연결\s*송수/);
  if(dn&&da>=(kid?150:700))add('연결살수설비','지하층',kid?'지하층 바닥 150 ㎡ 이상':'학교 지하층 바닥 700 ㎡ 이상',A5,/연결\s*살수/);
  if(up>=11)add('비상콘센트','11층 이상','11층 이상',A5,/비상\s*콘센트/);if(da>=3000)add('무선통신보조설비','지하층','지하층 바닥 합계 3,000 ㎡ 이상',A5,/무선\s*통신\s*보조/);
  return R}
var FSN={};
async function fsSheet(r){var p=(S.pdf||S.cad)&&docTr()==='F'&&docPR().p||curProj(),o=FSN.o||(FSN.o={use:'sch'}),B=[],tx='',ov;if(!r&&p)try{r=wjMatch(p)}catch(e){}
  if(r)try{B=(await wjSchool(r)).B.filter(function(b){return b.fa>=33}).slice(0,10)}catch(e){}
  if(docTr()==='F'&&(S.pdf||S.cad)&&S.idx)try{tx=S.idx.map(function(x){return x.title||''}).join('\n')+'\n'+(await allText()).map(function(x){return lines(x.items).map(function(l){return l.s}).join('\n')}).join('\n')}catch(e){}
  var F=[['ga','연면적(㎡)'],['up','지상 층수'],['dn','지하 층수'],['da','지하·무창층 바닥(㎡)'],['hi','4층 이상 층 바닥(㎡)'],['pk','지하주차장(㎡)']];
  ov=budSheet('<div class="es-head"><span class="es-ic">'+ico('flag')+'</span><div><b>있어야 할 소방시설</b><div class="mini">소방시설법 시행령 별표 4 · 신축·증축 때 지금 기준으로</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
    (B.length?'<div class="mini">'+esc(r.name||'')+' 건물에서 고르기</div><div class="chips fs-b">'+B.map(function(b,i){return '<button type="button" class="chip" data-fb="'+i+'">'+esc(b.n||'건물')+' <span class="mini">'+Math.round(b.fa).toLocaleString()+'㎡·'+(b.up||'?')+'층</span></button>'}).join('')+'</div>':'')+
    '<div class="cx-seg w" id="fsU">'+FS_U.map(function(u){return '<button type="button" data-fu="'+u[0]+'">'+u[1]+'</button>'}).join('')+'</div><div class="bd-fs">'+F.map(function(x){return '<label class="bd-f">'+x[1]+'<input type="number" inputmode="decimal" min="0" data-fi="'+x[0]+'"></label>'}).join('')+'</div><label class="exp"><input type="checkbox" id="fsK"> 급식실(조리실)이 있어요</label><div id="fsR"></div>');
  var paint=function(){ov.querySelectorAll('[data-fu]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.fu===o.use))});ov.querySelectorAll('[data-fi]').forEach(function(i){if(document.activeElement!==i)i.value=o[i.dataset.fi]||''});$('fsK').checked=!!o.kit;var L=fsNeed(o);
    $('fsR').innerHTML=!+o.ga?'<div class="mini cx-tip">연면적과 층수를 넣으면 바로 나와요.</div>':'<div class="fs-l">'+L.map(function(x){var has=tx?x.re.test(tx):null;return '<div class="fs-i'+(has===false?' no':'')+'"><div><b>'+esc(x.n)+'</b><small>'+esc(x.all+' · '+x.why)+(x.x?'<br>'+esc(x.x):'')+'</small></div>'+(has==null?'':'<em>'+(has?'도면에 있음':'도면에서 못 찾음')+'</em>')+'<button type="button" class="chip" data-kec="'+esc(x.r)+'">근거</button></div>'}).join('')+'</div><div class="mini cx-tip">기존 건물은 지을 때 기준이 적용될 수 있어요. 최종은 관할 소방서 협의로 정해요.</div>';
    $('fsR').querySelectorAll('[data-kec]').forEach(function(b){b.addEventListener('click',function(){openKEC(b.dataset.kec)})})};
  ov.querySelectorAll('[data-fb]').forEach(function(b){b.addEventListener('click',function(){var x=B[+b.dataset.fb];FSN.o=o={use:/기숙/.test(x.n+x.use)?'dorm':/합숙/.test(x.n+x.use)?'camp':/유치원/.test(x.n+x.use)?'kid':/도서관/.test(x.n)?'lib':'sch',ga:Math.round(x.fa),up:x.up||'',dn:x.dn||'',kit:/급식|식당/.test(x.n+x.use)};paint()})});
  ov.querySelectorAll('[data-fu]').forEach(function(b){b.addEventListener('click',function(){o.use=b.dataset.fu;paint()})});ov.querySelectorAll('[data-fi]').forEach(function(i){i.addEventListener('input',function(){o[i.dataset.fi]=i.value;paint()})});$('fsK').addEventListener('change',function(){o.kit=$('fsK').checked;paint()});paint()}
