/* ===================== v11.7 전기 그림 카드(2026-12 사용자: '인스타 카드처럼 그림으로 만들어서 까먹으면 찾아서 한번에 이해') =====================
   자료 › 그림 카드(숨김 탭 'card'). 카드 내용·그림은 cards-data.js(CARDS.list — 카드를 더할 때 그 파일만 고친다), 화면을 열 때만 불러온다.
   한 카드 = 도형 목록(CARDS.frame) → 화면은 crdSvg, 사진 저장·공유·PDF는 crdPng(같은 목록을 캔버스에). 별표·내 메모는 ed-cards{v:{카드:{f,m,mt}}}(동기화 — 카드마다 늦은 쪽) */
var CRD={L:null,p:null,cat:'',q:'',ids:[]};
function crdLoad(){if(window.CARDS){CRD.L=window.CARDS;return Promise.resolve(CRD.L)}if(!CRD.p)CRD.p=new Promise(function(ok,no){var s=document.createElement('script');s.src='cards-data.js';s.onload=function(){CRD.L=window.CARDS;ok(CRD.L)};s.onerror=function(){CRD.p=null;s.remove();no(new Error('그림 카드 파일을 불러오지 못했어요. 인터넷을 확인하고 다시 열어 주세요.'))};document.head.appendChild(s)});return CRD.p}
function crdCfg(){var o=null;try{o=JSON.parse(localStorage.getItem('ed-cards')||'null')}catch(e){}o=o||{};o.v=o.v||{};return o}
function crdPut(id,x){var o=crdCfg(),r=Object.assign({},o.v[id],x,{mt:Date.now()});o.v[id]=r;try{localStorage.setItem('ed-cards',JSON.stringify(o))}catch(e){toast('기기 저장 공간이 모자라요.');return}if(typeof cloudSoon==='function')cloudSoon()}
function crdMerge(rv){var R=null;try{R=JSON.parse(rv||'null')}catch(e){}if(!R||!R.v)return false;var L=crdCfg(),ch=false;Object.keys(R.v).forEach(function(k){if(!L.v[k]||(+R.v[k].mt||0)>(+L.v[k].mt||0)){L.v[k]=R.v[k];ch=true}});if(ch)try{localStorage.setItem('ed-cards',JSON.stringify(L))}catch(e){}return ch}
function crdSvg(A,vb,lab){return '<svg class="crd" viewBox="'+(vb||'0 0 400 560')+'" role="img" aria-label="'+esc(lab||'')+'" xmlns="http://www.w3.org/2000/svg" font-family="inherit">'+A.map(function(a){
  if(a[0]==='r')return '<rect x="'+a[1]+'" y="'+a[2]+'" width="'+a[3]+'" height="'+a[4]+'" rx="'+a[6]+'" fill="'+a[5]+'" stroke="'+a[7]+'" stroke-width="'+a[8]+'"'+(a[9]?' stroke-dasharray="'+a[9]+'"':'')+'/>';
  if(a[0]==='c')return '<circle cx="'+a[1]+'" cy="'+a[2]+'" r="'+a[3]+'" fill="'+a[4]+'" stroke="'+a[5]+'" stroke-width="'+a[6]+'"/>';
  if(a[0]==='p')return '<path d="'+a[1]+'" fill="'+a[2]+'" stroke="'+a[3]+'" stroke-width="'+a[4]+'"'+(a[5]?' stroke-dasharray="'+a[5]+'"':'')+' stroke-linecap="'+a[6]+'" stroke-linejoin="round"/>';
  return '<text x="'+a[1]+'" y="'+a[2]+'" font-size="'+a[4]+'" font-weight="'+a[5]+'" fill="'+a[6]+'" text-anchor="'+({s:'start',m:'middle',e:'end'})[a[7]]+'">'+esc(a[3])+'</text>'}).join('')+'</svg>'}
async function crdPng(c,type){var A=CRD.L.frame(c),k=3,cv=document.createElement('canvas');cv.width=400*k;cv.height=560*k;var x=cv.getContext('2d'),ff=getComputedStyle(document.body).fontFamily||'sans-serif';
  try{var tx=A.filter(function(a){return a[0]==='t'}).map(function(a){return a[3]}).join('');await Promise.all([500,600,700,800].map(function(w){return document.fonts.load(w+' 16px '+ff,tx)}))}catch(e){}
  x.scale(k,k);x.lineJoin='round';A.forEach(function(a){x.setLineDash([]);x.lineCap='butt';
    if(a[0]==='t'){x.font=a[5]+' '+a[4]+'px '+ff;x.fillStyle=a[6];x.textAlign={s:'left',m:'center',e:'right'}[a[7]];x.fillText(a[3],a[1],a[2]);return}
    var P,f,s,w,d='';if(a[0]==='r'){P=new Path2D();var r=Math.min(a[6],a[3]/2,a[4]/2);if(r>0&&P.roundRect)P.roundRect(a[1],a[2],a[3],a[4],r);else P.rect(a[1],a[2],a[3],a[4]);f=a[5];s=a[7];w=a[8];d=a[9]}else if(a[0]==='c'){P=new Path2D();P.arc(a[1],a[2],a[3],0,Math.PI*2);f=a[4];s=a[5];w=a[6]}else{P=new Path2D(a[1]);f=a[2];s=a[3];w=a[4];d=a[5];x.lineCap=a[6]}
    if(f&&f!=='none'){x.fillStyle=f;x.fill(P)}if(s&&s!=='none'&&w>0){x.strokeStyle=s;x.lineWidth=w;if(d)x.setLineDash(d.split(' ').map(Number));x.stroke(P)}});
  return new Promise(function(ok,no){cv.toBlob(function(b){b?ok(b):no(new Error('그림을 만들지 못했어요.'))},type||'image/png',.92)})}
function crdName(c){return '공감카드_'+c.t.replace(/[\\/:*?"<>|]/g,' ').replace(/\s+/g,'_')}
function crdCat(c){return CRD.L.cats.filter(function(x){return x[0]===c.c})[0]}
function crdHit(){var o=crdCfg().v,w=CRD.q.toLowerCase().split(/\s+/).filter(Boolean),n=function(s){return String(s).toLowerCase().replace(/\s+/g,'')};
  return CRD.L.list.filter(function(c){if(CRD.cat==='*'){if(!(o[c.id]||{}).f)return false}else if(CRD.cat&&c.c!==CRD.cat)return false;if(!w.length)return true;var a=n(c.t+' '+c.s+' '+c.k),b=n([c.pt.join(' '),(c.mo||[]).join(' '),c.src,(o[c.id]||{}).m||''].join(' '));c._r=w.every(function(t){return a.indexOf(n(t))>=0})?0:1;return w.every(function(t){return (a+b).indexOf(n(t))>=0})}).sort(function(a,b){return w.length?(a._r||0)-(b._r||0):0})}
function crdGrid(){var g=$('crdG');if(!g)return;var o=crdCfg().v,L=crdHit();CRD.ids=L.map(function(c){return c.id});
  g.innerHTML=L.length?'<div class="crd-g">'+L.map(function(c){var A=c._a||(c._a=CRD.L.frame(c));return '<button type="button" class="crd-c" data-crd="'+c.id+'" style="--cc:'+crdCat(c)[2]+'">'+crdSvg(A,'0 84 400 276',c.t)+((o[c.id]||{}).f?'<i aria-label="즐겨찾기">★</i>':'')+'<span><b>'+esc(c.t)+'</b><small>'+esc(c.s)+'</small></span></button>'}).join('')+'</div>'
    :'<div class="crd-no">'+(CRD.cat==='*'&&!CRD.q?'별표한 카드가 아직 없어요.<br>카드를 열고 ☆를 누르면 여기 모여요.':'맞는 카드가 없어요.')+(CRD.q?'<br><button type="button" class="v7-btn" id="crdKec">법규 원문에서 ‘'+esc(CRD.q)+'’ 찾기</button>':'')+'</div>';
  g.querySelectorAll('[data-crd]').forEach(function(b){b.addEventListener('click',function(){crdOpen(b.dataset.crd)})});
  var k=$('crdKec');if(k)k.addEventListener('click',function(){var q=CRD.q;S.kSel=null;S.kSrc='all';setTab('kec');loadKEC().then(function(){setTimeout(function(){if($('kecQ')){$('kecQ').value=q;kecResults()}},0)})});
  var f=$('crdN');if(f)f.textContent=L.length+'장';var p=$('crdPdf');if(p)p.hidden=!L.length}
function renderCard(){var box=$('v-card');if(!box)return;if(!CRD.L){box.innerHTML='<div class="crd-no">그림 카드를 펼치는 중…</div>';crdLoad().then(function(){if(S.tab==='card')renderCard()}).catch(function(e){box.innerHTML='<div class="crd-no">'+esc(e.message)+'<br><button type="button" class="v7-btn" id="crdRe">다시 열기</button></div>';$('crdRe').addEventListener('click',renderCard)});return}
  var C=[['','전체'],['*','★ 즐겨찾기']].concat(CRD.L.cats);
  box.innerHTML='<div class="crd-top"><input type="search" id="crdQ" placeholder="찾기 — 접지선, 3로, 감지기, 하자…" autocomplete="off" value="'+esc(CRD.q)+'" aria-label="그림 카드 찾기"></div><div class="crd-cs">'+C.map(function(x){return '<button type="button" class="'+(x[2]?'':'all')+'" data-cc="'+x[0]+'" aria-pressed="'+(CRD.cat===x[0])+'"'+(x[2]?' style="--cc:'+x[2]+'"':'')+'>'+x[1]+'</button>'}).join('')+'</div><div id="crdG"></div><div class="crd-ft"><span class="mini"><b id="crdN"></b> · 숫자는 앱에 든 KEC·법령 원문과 맞춰 봤어요. ‘참고’라고 적힌 것은 관례예요.</span><button type="button" class="v7-btn" id="crdPdf">보이는 카드 PDF로 저장</button></div>';
  $('crdQ').addEventListener('input',function(){CRD.q=this.value.trim();if(CRD.q&&CRD.cat&&CRD.cat!=='*'){CRD.cat='';box.querySelectorAll('[data-cc]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.cc===''))})}crdGrid()});
  box.querySelectorAll('[data-cc]').forEach(function(b){b.addEventListener('click',function(){CRD.cat=b.dataset.cc;box.querySelectorAll('[data-cc]').forEach(function(y){y.setAttribute('aria-pressed',String(y===b))});crdGrid()})});
  $('crdPdf').addEventListener('click',function(){var b=this,L=crdHit();if(!L.length)return;busyBtn(b,(async function(){var F=[];for(var i=0;i<L.length;i++){F.push({blob:await crdPng(L[i],'image/jpeg'),max:1700});if(i%6===5)await new Promise(function(r){setTimeout(r,0)})}var f=await clPdf(F);dlBlob(f,'공감_그림카드_'+L.length+'장.pdf');toast('카드 '+L.length+'장을 PDF로 저장했어요.')})().catch(function(e){toast('PDF를 만들지 못했어요 — '+(e&&e.message||e))}))});
  crdGrid()}
function crdOpen(id,ids){crdLoad().then(function(L){if(ids)CRD.ids=ids;var I=CRD.ids.indexOf(id)>=0?CRD.ids:L.list.map(function(c){return c.id}),ov=document.createElement('div');closeSheet();ov.className='esheet';ov.innerHTML='<div class="es-box crd-box" role="dialog" aria-label="그림 카드"></div>';document.body.appendChild(ov);var box=ov.firstChild,cur=id,tm=0,ta=null;
  var keep=function(){if(!ta)return;clearTimeout(tm);var v=ta.value.trim(),k=ta.dataset.id;if(v!==((crdCfg().v[k]||{}).m||''))crdPut(k,{m:v});ov.dataset.dirty=''};
  var fin=function(){keep();document.removeEventListener('keydown',key);if(ov.isConnected)ov.remove();if(S.tab==='card')crdGrid()};
  var mv=function(d){keep();var i=I.indexOf(cur)+d;if(i<0||i>=I.length)return;cur=I[i];draw(d)};
  var key=function(e){if(!ov.isConnected){document.removeEventListener('keydown',key);return}if(/TEXTAREA|INPUT/.test((e.target||{}).tagName||''))return;if(e.key==='ArrowRight')mv(1);else if(e.key==='ArrowLeft')mv(-1)};
  var draw=function(){var c=L.list.filter(function(x){return x.id===cur})[0],o=crdCfg().v[cur]||{},ct=crdCat(c),i=I.indexOf(cur),el=(c.el||[]).map(function(k){var e=elemOf(k);return e?'<button type="button" class="chip" data-elc="'+k+'">'+esc(e.nm)+'</button>':''}).join('');
    var ref=(c.ref||[]).map(function(r){return r.indexOf('LAW:')===0?'<a class="chip" target="_blank" rel="noopener" href="https://www.law.go.kr/법령/'+encodeURI(r.slice(4))+'">'+esc(r.slice(4).replace(/^지방자치단체를당사자로하는계약에관한법률시행령/,'지방계약법 시행령').replace(/^산업안전보건기준에관한규칙/,'산업안전보건기준 규칙').replace('/',' '))+' ↗</a>':refChip(r)}).join('');
    box.innerHTML='<div class="es-head"><div><b>'+esc(ct[1])+'</b><div class="mini">'+(i+1)+' / '+I.length+'</div></div><button type="button" class="crd-st" aria-pressed="'+!!o.f+'" aria-label="즐겨찾기">'+(o.f?'★':'☆')+'</button><button type="button" id="esX" aria-label="닫기">✕</button></div><div class="crd-2"><div><div class="crd-v">'+crdSvg(c._a||(c._a=L.frame(c)),null,c.t+' — '+c.s)+'</div><div class="crd-nv"><button type="button" data-mv="-1" aria-label="앞 카드"'+(i?'':' disabled')+'>‹</button><button type="button" id="crdSv">사진 저장</button><button type="button" id="crdSh">보내기</button><button type="button" data-mv="1" aria-label="다음 카드"'+(i<I.length-1?'':' disabled')+'>›</button></div></div>'+
      '<div class="crd-m">'+((c.mo||[]).length?'<h4>더 알아두기</h4><ul>'+c.mo.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'')+(ref?'<h4>원문 보기</h4><div class="chips">'+ref+'</div>':'')+(el?'<h4>내역·감독 포인트</h4><div class="chips">'+el+'</div>':'')+'<h4>내 메모</h4><textarea data-id="'+c.id+'" placeholder="현장에서 겪은 것, 헷갈렸던 것" aria-label="내 메모">'+esc(o.m||'')+'</textarea></div></div>';
    box.scrollTop=0;ta=box.querySelector('textarea');ta.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(keep,700)});ta.addEventListener('blur',keep);
    box.querySelector('#esX').addEventListener('click',fin);box.querySelector('.crd-st').addEventListener('click',function(){keep();var f=!(crdCfg().v[cur]||{}).f;crdPut(cur,{f:f?1:0});this.setAttribute('aria-pressed',String(f));this.textContent=f?'★':'☆'});
    box.querySelectorAll('[data-mv]').forEach(function(b){b.addEventListener('click',function(){mv(+b.dataset.mv)})});
    box.querySelector('#crdSv').addEventListener('click',function(){busyBtn(this,crdPng(c).then(function(b){dlBlob(b,crdName(c)+'.png');toast('사진으로 저장했어요.')}).catch(function(e){toast(e.message||String(e))}))});
    box.querySelector('#crdSh').addEventListener('click',function(){busyBtn(this,crdPng(c).then(async function(b){var f=new File([b],crdName(c)+'.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:c.t});return}catch(e){if(e&&e.name==='AbortError')return}}try{await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);toast('그림을 복사했어요. 메신저나 문서에 붙여 넣으세요.')}catch(e){dlBlob(b,crdName(c)+'.png');toast('사진으로 저장했어요. 그 파일을 보내세요.')}}).catch(function(e){toast(e.message||String(e))}))});
    box.querySelectorAll('[data-kec]').forEach(function(b){b.addEventListener('click',function(){fin();openKEC(b.dataset.kec)})});box.querySelectorAll('[data-elc]').forEach(function(b){b.addEventListener('click',function(){fin();openElem(b.dataset.elc)})});
    var v=box.querySelector('.crd-v'),x0=null,y0=0;v.addEventListener('touchstart',function(e){if(e.touches.length===1){x0=e.touches[0].clientX;y0=e.touches[0].clientY}else x0=null},{passive:true});v.addEventListener('touchend',function(e){if(x0==null)return;var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>55&&Math.abs(dy)<Math.abs(dx)*.6)mv(dx<0?1:-1)},{passive:true})};
  ov.addEventListener('click',function(e){if(e.target===ov)fin()});document.addEventListener('keydown',key);draw()}).catch(function(e){toast(e.message||String(e))})}
/* 자료 안에서는 위 막대로 바로 오감 */
function refTabs(){var sb=$('tabs3');if(!sb||sb.hidden)return;var t=sb.querySelector('.v7-rb-t');if(t)t.remove();sb.classList.add('crd-rb');sb.insertAdjacentHTML('beforeend',[['card','그림 카드'],['elem','시공요소'],['kec','법규'],['gd','검토 노트'],['flow','흐름지도']].map(function(x){return '<button type="button" data-rf2="'+x[0]+'" aria-pressed="'+(S.tab===x[0])+'">'+x[1]+'</button>'}).join(''));sb.querySelectorAll('[data-rf2]').forEach(function(b){b.addEventListener('click',function(){if(b.dataset.rf2==='kec')S.kSel=null;setTab(b.dataset.rf2)})})}
var _refMenu117=refMenu;refMenu=function(){_refMenu117.apply(this,arguments);var f=document.querySelector('.esheet [data-rf="elem"]');if(!f)return;f.insertAdjacentHTML('beforebegin','<button type="button" class="cs-r" data-rf="card"><span><b>그림 카드</b></span><em class="mini">접지·차단기·감지기… 그림 한 장으로</em></button>');f.previousSibling.addEventListener('click',function(){closeSheet();setTab('card')})};
/* 시공요소 창에 관련 카드 */
var _openElem117=openElem;openElem=function(id){var r=_openElem117.apply(this,arguments),ov=[].slice.call(document.querySelectorAll('.esheet')).pop(),box=ov&&ov.querySelector('.es-box'),at=box&&box.querySelector('.es-sec');if(at)crdLoad().then(function(L){var A=L.list.filter(function(c){return (c.el||[]).indexOf(id)>=0});if(!A.length||!box.isConnected||box.querySelector('[data-crx]'))return;at.insertAdjacentHTML('beforebegin','<div class="es-sec"><h4>그림 카드</h4><div class="chips">'+A.map(function(c){return '<button type="button" class="chip" data-crx="'+c.id+'">'+esc(c.t)+'</button>'}).join('')+'</div></div>');box.querySelectorAll('[data-crx]').forEach(function(b){b.addEventListener('click',function(){crdOpen(b.dataset.crx,A.map(function(c){return c.id}))})})}).catch(function(){});return r};
setTimeout(function(){if(window.__app)Object.assign(window.__app,{crd:{load:crdLoad,open:crdOpen,png:crdPng,put:crdPut,cfg:crdCfg,merge:crdMerge,st:CRD,svg:crdSvg}})});
/* ---- 동기화 상태: 머리줄 구름 단추(#syB)와 상태 창 ---- */
function syPend(){var ph=0,f=0;(S.photos||[]).forEach(function(m){if(!m.synced)ph++});(S.projs||[]).forEach(function(p){((p.sup&&p.sup.docs)||[]).forEach(function(d){if(!d.synced)f++});(p.revs||[]).forEach(function(r){revFiles(r).forEach(function(x){if(!x.gid)f++})})});return {ph:ph,f:f}}
function sySt(){if(!gcid())return ['none','동기화 꺼짐'];if(!syncOn())return ['off',ls('ed-sync-dirty')==='1'?'눌러서 연결 · 올릴 것 있음':'눌러서 다시 연결'];if(!navigator.onLine)return ['off','인터넷 끊김'];if(CLOUD.err)return ['err','동기화 오류'];if(CLOUD.busy)return ['run','맞추는 중'];if(SY.wait)return ['wait','창을 닫으면 받아요'];if(ls('ed-sync-dirty')==='1')return ['wait','곧 올려요'];return ['ok','맞춰짐']}
function syDot(){clearTimeout(SY.dt);SY.dt=setTimeout(function(){var s=sySt();document.querySelectorAll('.sy-b').forEach(function(b){b.className='sy-b '+s[0]+(b.dataset.c?' '+b.dataset.c:'');b.title='동기화 — '+s[1];b.setAttribute('aria-label','동기화 상태: '+s[1]);var t=b.querySelector('span');if(t)t.textContent=s[1];b.hidden=s[0]==='none'&&!b.dataset.k});var c=$('syNow');if(c)c.textContent=s[1]},60)}
function syBtnHtml(c,txt){return '<button type="button" class="sy-b '+(c||'')+'" data-c="'+(c||'')+'" data-syb="1">'+ico('cloud')+'<i></i>'+(txt?'<span></span>':'')+'</button>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-syb]');if(!b)return;if(gcid()&&!syncOn()&&SYA.had()&&navigator.onLine){gLink({done:function(){syDot()}});return}sySheet()});
async function sySheet(){closeSheet();if(!S.photos)await phLoad();var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);S.m3dClose=closeSheet;
  var baks=(await PDB.tx('meta','readonly',function(o){return o.getAllKeys()})||[]).filter(function(k){return /^sybak:/.test(k)}).sort().reverse(),B=await syBase();
  function draw(){var s=sySt(),P=syPend(),D=SY.devs||(B&&B.devs)||{},me=syDev(),on=syncOn(),nf=0,nm=0;(S.projs||[]).forEach(function(p){nf+=((p.sup&&p.sup.docs)||[]).length;(p.revs||[]).forEach(function(r){nf+=(r.pdf?1:0)+(r.xlsx||[]).length})});try{for(var i=0;i<localStorage.length;i++)if(/^ed-mk-/.test(localStorage.key(i)))nm++}catch(e){}
    var ks=Object.keys(D).filter(function(k){return k===me||Date.now()-D[k].at<60*864e5}).sort(function(a,b){return (b===me)-(a===me)||D[b].at-D[a].at});
    var row=function(t,n,w){return '<div class="sy-r"><span>'+t+'</span><b>'+n+'</b>'+(w?'<em>'+w+'</em>':'<em class="ok">✓</em>')+'</div>'};
    ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('cloud')+'</span><div><b>폰 ↔ PC 동기화</b><div class="mini" id="syNow">'+esc(s[1])+'</div></div><button type="button" id="esX">✕</button></div>'+
      (CLOUD.err&&on?'<div class="banner warn">'+esc(CLOUD.err)+'</div>':'')+
      '<div class="sy-ds">'+(ks.length?ks.map(function(k){var d=D[k],old=verLt(d.ver,'11.8');return '<div class="sy-d'+(k===me?' me':'')+'">'+ico(d.n==='폰'?'phone':'pc')+'<b>'+esc(d.n)+(k===me?' <small>이 기기</small>':'')+'</b><span>'+syAgo(d.at)+'</span>'+(old?'<em>옛 버전 '+esc(d.ver)+'</em>':'')+'</div>'}).join(''):'<div class="mini">아직 맞춘 기기가 없어요.</div>')+'</div>'+
      (ks.length===1?'<div class="mini sy-tip">다른 기기가 안 보이면 그 기기에서도 앱을 열고 <b>같은 구글 계정</b>으로 연결해 주세요.</div>':'')+(SY.old?'<div class="mini sy-tip">'+esc(SY.old)+'의 앱이 옛 버전이에요 — 업데이트하면 따로 고친 것도 합쳐져요.</div>':'')+
      '<div class="sy-l">'+row('사업',(S.projs||[]).length+'개')+row('사진',(S.photos||[]).length+'장',P.ph?P.ph+'장 올릴 차례':'')+row('서류·도면 파일',nf+'개',P.f?P.f+'개 올릴 차례':'')+row('일정',cmLoad().items.length+'건')+row('검토 표시한 도면',nm+'개')+'</div>'+
      (SYNCW.n?'<div class="mini sy-tip">'+esc(syncWaitTxt())+'</div>':'')+
      '<div class="mini">'+(on?'구글 계정 <b>'+esc(ls('ed-gtokmail')||'확인 중')+'</b> · 저장하면 2~3초 뒤 올라가고, 다른 기기는 켜 둔 동안 저절로 받아요(만지는 중이면 15초 안).':gcid()?'구글 연결은 1시간마다 쉬어요. 아래 메뉴를 누를 때 저절로 다시 이어요.':'구글 드라이브 설정이 한 번 필요해요.')+'</div>'+
      '<div class="g3 mk-act"><button type="button" class="primary" id="syGo">'+(on?'지금 맞추기':gcid()?'다시 연결':'드라이브 설정')+'</button><button type="button" id="syPol">동기화 설정</button></div>'+
      (baks.length?'<details class="sy-bk"><summary>잘못됐을 때 되돌리기</summary><div class="mini">날마다 이 기기의 사업·일정·표시를 남겨 둬요(5일치, 사진·파일은 그대로).</div>'+baks.map(function(k){return '<button type="button" class="chip" data-sybk="'+k+'">'+k.slice(6).replace(/^\d+-0?(\d+)-0?(\d+)$/,'$1월 $2일')+' 모습으로</button>'}).join(' ')+'</details>':'')+'</div>';
    $('esX').addEventListener('click',closeSheet);$('syPol').addEventListener('click',function(){closeSheet();syncPolSheet()});
    $('syGo').addEventListener('click',function(){var b=$('syGo');if(syncOn())busyBtn(b,cloudSync({loud:true}).then(async function(){B=await syBase();if(ov.isConnected)draw()}));else if(gcid())gLink({done:function(){setTimeout(function(){if(ov.isConnected)draw()},1500)}});else{closeSheet();gSettings()}});
    ov.querySelectorAll('[data-sybk]').forEach(function(b){b.addEventListener('click',function(){syBack(b.dataset.sybk)})})}
  draw();if(syncOn()&&!ls('ed-gtokmail'))syMail().then(function(){if(ov.isConnected)draw()})}
function syAgo(t){var s=(Date.now()-t)/1000;return s<90?'방금':s<3600?Math.round(s/60)+'분 전':s<86400?Math.round(s/3600)+'시간 전':Math.round(s/86400)+'일 전'}
function verLt(a,b){var A=String(a||'0').split('.'),B=String(b).split('.');for(var i=0;i<3;i++){var d=(+A[i]||0)-(+B[i]||0);if(d)return d<0}return false}
async function syBack(k){var v=await syBase(k);if(!v)return;var d=k.slice(6);if(!confirm(d+' 모습으로 되돌릴까요?\n\n그 뒤에 고친 사업·일정·검토 표시가 그때 것으로 바뀌고, 다른 기기도 같이 바뀌어요. (그 뒤에 새로 만든 사업과 사진·파일은 그대로예요)'))return;
  var by=jMap(S.projs,'id'),now=Date.now(),n=0,T=tombs();v.projs.forEach(function(p){var l=by[p.id],c=jClone(p);if(l&&jEq(syNoMt(l),syNoMt(c)))return;n++;c.mt=now;delete T[p.id];if(l)jInto(l,c);else S.projs.push(c)});ls('ed-tomb',JSON.stringify(T));Object.keys(v.ls||{}).forEach(function(x){if(SY_LS.test(x)){ls(x,v.ls[x]);syLsCh(x)}});
  await PDB.save(S.projs);closeSheet();syRefresh(true);toast(d+' 모습으로 되돌렸어요 — 사업 '+n+'개',4000)}
/* ---- 서류·사진 올리기: 자리만 바뀐 것은 옮기고(다시 올리지 않음), 다시 만든 서류는 드라이브의 같은 파일을 새 내용으로 ---- */
async function gMove(id,name,parent){var m=await gApi('https://www.googleapis.com/drive/v3/files/'+id+'?fields=id,name,parents,trashed');if(m.trashed)throw new Error('드라이브 404');var old=(m.parents||[]).filter(function(x){return x!==parent}),r=m;
  if(old.length||m.name!==name||(m.parents||[]).indexOf(parent)<0)r=await gApi('https://www.googleapis.com/drive/v3/files/'+id+'?fields=id'+((m.parents||[]).indexOf(parent)<0?'&addParents='+parent:'')+(old.length?'&removeParents='+old.join(','):''),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name})});
  old.forEach(function(x){GDE[x]=1});return r}
var gUploadDoc=async function(p,d){var P=docPath(p,d),f2=await gDir(P);
  if(d.gid){try{var same=d.gf?d.gf===d.fid:!(await PDB.get0(d.fid));if(!same){var nb=await PDB.get0(d.fid);if(!nb)return;await gUp({},nb,d.gid)}await gMove(d.gid,d.name,f2);d.synced=true;d.gf=d.fid;d.gp=fpKey(P);return}catch(e){if(!/404/.test(e.message))throw e;d.gid=null}}
  var bl=await PDB.get(d.fid);if(!bl)return;var r=await gUp({name:d.name,parents:[f2]},bl);d.synced=true;d.gid=r.id;d.gf=d.fid;d.gp=fpKey(P)};
function gPhName(m){return m.date.replace(/-/g,'')+'_'+new Date(m.ts).toTimeString().slice(0,8).replace(/:/g,'')+(m.loc?'_'+m.loc.replace(/[\\\/:*?"<>|]/g,''):'')+(m.tags&&m.tags.length?'_'+m.tags.join('-'):'')+(m.video?(/mp4/.test(m.mime||'')?'.mp4':'.webm'):'.jpg')}
/* ===================== v11.8 화면 이동·전환 =====================
   ① 계산 한 번만: 한 화면을 그리는 동안 같은 사업의 단계·상태·할 일을 여러 곳에서 다시 세던 것을 그 순간만 기억(MM — 저장·화면 바뀜·그 순간이 끝나면 버림)
   ② 보던 자리 기억: 탭마다(사업·현장은 사업마다) 스크롤 자리를 두었다가 돌아오면 그대로, 켜진 탭을 또 누르면 맨 위로
   ③ 방향 있는 전환: 아래 탭끼리는 살짝 바뀌고(tab), 안으로 들어가면 오른쪽에서(push), 뒤로는 왼쪽에서(back) — body[data-nav], 움직임 줄이기 설정이면 없음
   ④ 창: 닫힐 때 내려가며 사라짐, 창 안을 다시 그릴 때 매번 올라오던 깜빡임 없앰, 창에서 창으로 바뀔 때는 제자리에서 바뀜 */
var MM={e:0,q:false,m:new Map()};
function mmClr(){MM.m.clear()}
function mmOf(name,f,arr){return function(a,b){if(b!==undefined||arguments.length>1||(a!==undefined&&(a===null||typeof a!=='object')))return f.apply(this,arguments);var k=MM.m.get(name);if(!k){k=new Map();MM.m.set(name,k)}if(k.has(a)){var v=k.get(a);return arr&&v?v.slice():v}
  if(!MM.q){MM.q=true;Promise.resolve().then(function(){MM.q=false;mmClr()})}var r=f.apply(this,arguments);k=MM.m.get(name);if(k)k.set(a,arr&&r?r.slice():r);return r}}
pjModel=mmOf('pj',pjModel);wjSup=mmOf('sup',wjSup);regRows=mmOf('reg',regRows,1);todayItems=mmOf('td',todayItems,1);calEvents=mmOf('ev',calEvents,1);dfRows=mmOf('df',dfRows,1);
(function(){var s=PDB.save;PDB.save=function(){mmClr();return s.apply(PDB,arguments)}})();
wonS=(function(){var F=new Intl.NumberFormat();return function(v){return F.format(Math.round(v)||0)}})();
/* 왼쪽 메뉴: 켜진 자리만 바로, 사업 목록·개수는 화면이 뜬 뒤 */
var _v9SideFill118=v9SideFill,v9sfT=0;v9SideFill=function(){var sb=$('v9side');if(!sb||innerWidth<1100)return;sb.querySelectorAll('[data-v9t]').forEach(function(b){var x=V9NAV[+b.dataset.v9t];b.setAttribute('aria-current',String(v9On(x,S.tab)))});clearTimeout(v9sfT);v9sfT=setTimeout(function(){_v9SideFill118()},40)};
window.addEventListener('resize',function(){if(innerWidth>=1100)v9SideFill()});

var NV={sc:{},t:0,calm:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)};
function nvKey(){return S.tab+(/^(pj|smi)$/.test(S.tab)?':'+(S.cur&&S.cur.p||''):'')}
var _setTab118=setTab;setTab=function(t){var from=S.tab,y0=window.scrollY||0,pop=!!BK.pop,n0=BK.h.length;NV.sc[nvKey()]={y:y0,t:Date.now()};
  var r=_setTab118.apply(this,arguments),to=S.tab;
  if(to===from){if(y0>30&&!NV.calm){window.scrollTo(0,y0);window.scrollTo({top:0,behavior:'smooth'})}return r}
  var dir=BK_RT[to]?(BK_RT[from]||!from?'tab':'back'):pop||BK.h.length<n0?'back':'push',s=NV.sc[nvKey()];
  if(dir!=='push'&&s&&s.y>0&&Date.now()-s.t<12e5&&to!=='qty'&&to!=='map')window.scrollTo(0,s.y);
  document.body.dataset.nav=dir;clearTimeout(NV.t);NV.t=setTimeout(function(){delete document.body.dataset.nav},340);return r};
var bkPrev=function(){var hm=SM.on?'smh':'home';if(S.tab===hm)return false;var t=BK.h.pop();if(!t||t===S.tab)t=hm;BK.pop=1;if(t==='pj'&&SM.on)SM.raw='pj';setTab(t);BK.pop=0;return true};

/* 창 닫힘·바뀜 */
var _closeSheet118=closeSheet;closeSheet=function(){var o=document.querySelector('.esheet'),b=o&&o.querySelector('.es-box');if(o)o._sy=b?b.scrollTop:0;return _closeSheet118.apply(this,arguments)};
function nvGhost(o){if(NV.calm||document.hidden||!o.firstElementChild)return;var g=document.createElement('div');g.className='esbye';g.setAttribute('aria-hidden','true');
  if(o.getElementsByTagName('*').length<700&&!o.querySelector('canvas,video,iframe')){var c=o.querySelector('.es-box');if(c){c=c.cloneNode(true);c.querySelectorAll('[id]').forEach(function(x){x.removeAttribute('id')});c.removeAttribute('id');c.querySelectorAll('.primary').forEach(function(x){x.tabIndex=-1});g.appendChild(c)}}
  g.inert=true;document.body.appendChild(g);if(g.firstChild&&o._sy)g.firstChild.scrollTop=o._sy;setTimeout(function(){g.remove()},190)}
try{new MutationObserver(function(L){var add=null,rem=null;L.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1&&n.classList.contains('esheet')&&n.isConnected)add=n});m.removedNodes.forEach(function(n){if(n.nodeType===1&&n.classList.contains('esheet')&&!n.isConnected)rem=n})});
  if(add){if(rem)add.classList.add('nvsw');setTimeout(function(){add.classList.add('in')},rem?10:300)}else if(rem&&!document.querySelector('.esheet'))nvGhost(rem);else if(rem)nvGhost(rem)}).observe(document.body,{childList:true})}catch(e){}

