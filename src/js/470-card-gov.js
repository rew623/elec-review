/* ===== v10.4 업체 명함 → 업체 정보 자동 (bc*) =====
   명함 사진을 이 기기 안에서 글자로 읽고(Tesseract.js 5.1.1, jsdelivr — 사진은 밖으로 안 나감) 상호·대표·담당자·전화·휴대폰·팩스·이메일·주소·사업자번호를 채움.
   공사 업체 = plan.vendorInfo(공종마다), 설계 업체 = 대표 공종 plan.designerInfo. {corp,ceo,bizNo,tel,fax,email,addr,memo,ppl:[{id,n,role,mobile,tel,email,img}],mt}
   이메일은 업체 안내 메일 받는 곳(plan.builderEmail)으로 같이. 틀리게 읽으면 'Claude로'(명함 그림, 사용자가 누를 때만). */
var BC={w:null,ld:null,log:null};
var BC_TESS='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
function bcKey(k){return k==='d'?'designerInfo':'vendorInfo'}
function bcOwner(p,k){return k==='d'?bizLead(p):p}
function bcOf(p,k){var pl=planOf(bcOwner(p,k)),o=pl[bcKey(k)];if(!o||typeof o!=='object')o={};if(!Array.isArray(o.ppl))o.ppl=[];return o}
function bcHas(p,k){var o=bcOf(p,k);return !!(o.ppl.length||o.tel||o.email)}
function bcLoad(){if(window.Tesseract)return Promise.resolve();if(BC.ld)return BC.ld;
  BC.ld=new Promise(function(ok,no){var s=document.createElement('script');s.src=BC_TESS;s.onload=function(){ok()};s.onerror=function(){BC.ld=null;no(new Error('글자 읽기 도구를 받지 못했어요(인터넷 확인)'))};document.head.appendChild(s)});return BC.ld}
async function bcWorker(){if(BC.w)return BC.w;await bcLoad();
  BC.w=await Tesseract.createWorker('kor+eng',1,{logger:function(m){if(BC.log&&m&&m.status){var t=/recogniz/.test(m.status)?'읽는 중':/load|init|download/.test(m.status)?'처음 한 번 글자 읽기 도구 준비 중(약 3MB)':'';if(t)BC.log(t+(m.progress?' '+Math.round(m.progress*100)+'%':''))}}});return BC.w}
/* 사진 → 글자 줄 [{t,h}] (h = 글자 높이, 큰 글자가 이름·상호) */
async function bcOcr(bl){if(await koOk(BC.log))try{var bm=await createImageBitmap(bl),z=Math.min(1,1800/Math.max(bm.width,bm.height)),cv0=document.createElement('canvas');cv0.width=Math.round(bm.width*z);cv0.height=Math.round(bm.height*z);cv0.getContext('2d').drawImage(bm,0,0,cv0.width,cv0.height);bm.close();if(BC.log)BC.log('읽는 중');var K=await koPage(cv0,1280);if(K.length)return K.map(function(q){return {t:q.t,h:q.y1-q.y0}})}catch(e){console.warn('명함 글자',e)}
  var j=await clJpeg(bl,2000)||bl,w=await bcWorker(),r=await w.recognize(j),L=[];
  ((r.data&&r.data.lines)||[]).forEach(function(l){var t=String(l.text||'').trim();if(t)L.push({t:t,h:l.bbox?l.bbox.y1-l.bbox.y0:0})});
  if(!L.length)String((r.data&&r.data.text)||'').split(/\n/).forEach(function(t){t=t.trim();if(t)L.push({t:t,h:0})});return L}
var BC_ROLE=/(현장\s*대리인|현장\s*소장|대표\s*이사|부\s*사장|사장|대표|전무|상무|이사|본부장|부장|차장|과장|대리|팀장|소장|실장|주임|사원|기사|공무|안전\s*관리자|책임|선임|수석|연구원|감리원)/g;
var BC_CORP=/(\(주\)|㈜|주식\s*회사|\(유\)|유한\s*회사|\(합\)|합자\s*회사|\(재\)|협동\s*조합)/;
function bcPhone(s){var d=String(s||'').replace(/[^\d]/g,'');if(/^02/.test(d))return d.length===9?d.replace(/^(02)(\d{3})(\d{4})$/,'$1-$2-$3'):d.replace(/^(02)(\d{4})(\d{4})$/,'$1-$2-$3');return d.length===11?d.replace(/^(\d{3})(\d{4})(\d{4})$/,'$1-$2-$3'):d.replace(/^(\d{3})(\d{3})(\d{4})$/,'$1-$2-$3')}
function bcParse(L){if(typeof L==='string')L=L.split(/\n/).map(function(t){return {t:t,h:0}});
  var o={corp:'',ceo:'',n:'',role:'',tel:'',mobile:'',fax:'',email:'',addr:'',bizNo:''},rest=[],all=L.map(function(x){return x.t}).join('\n');
  var em=all.replace(/\s*@\s*/g,'@').replace(/@([\w-]+)\s*\.\s*/g,'@$1.').match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/);if(em)o.email=em[0].toLowerCase();
  L.forEach(function(x){var t=x.t.replace(/[ㆍ·•|]/g,' ').replace(/\s+/g,' ').trim(),u=t;
    var bn=u.match(/(\d{3})\s*-\s*(\d{2})\s*-\s*(\d{5})/);if(bn){o.bizNo=bn[1]+'-'+bn[2]+'-'+bn[3];u=u.replace(bn[0],' ')}
    if(o.email)u=u.replace(/[A-Za-z0-9._%+-]+\s*@\s*\S+/,' ');
    var re=/(?:^|[^\d])(0\d{1,2}|1\d{3})[\s.)\-]*(\d{3,4})[\s.\-]*(\d{4})(?!\d)/g,m,ph=0;
    while((m=re.exec(u))){var pre=u.slice(Math.max(0,m.index-14),m.index+1),num=bcPhone(m[1]+m[2]+m[3]);ph++;
      if(/^1\d{3}/.test(m[1]))num=m[1]+'-'+m[2]+'-'+m[3];
      if(/(M|H\.?\s?P|C\.?\s?P|Mobile|Mob|Cell|휴대|핸드폰|손전화)\W*$/i.test(pre)||(/^01/.test(m[1])&&!/(F|Fax|팩스)\W*$/i.test(pre))){if(!o.mobile)o.mobile=num}
      else if(/(F|Fax|팩스|팩)\W*$/i.test(pre)){if(!o.fax)o.fax=num}
      else{if(!o.tel)o.tel=num;else if(!o.fax&&/(F|팩)/i.test(u.slice(m.index-20,m.index)))o.fax=num}}
    if(ph){u=u.replace(re,' ').replace(/(^|\s)(T|F|M|H\.?P|Tel|Fax|Mobile|전화|팩스|휴대폰)\W*(?=\s|$)/gi,' ').trim();if(!/(로|길|동|리)\s*\d/.test(u))return}
    if(!o.addr&&(/(특별자치도|특별자치시|특별시|광역시|[가-힣]{1,4}도|[가-힣]{1,4}시|[가-힣]{1,4}군|서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)\s/.test(u)||/^\W*\d{5}\s/.test(u))&&/([가-힣\d]+(로|길)\s*\d|[가-힣]+(동|리|읍|면)\s*\d)/.test(u)){o.addr=u.replace(/^\W*(우\)?\s*)?\(?\d{5}\)?\s*/,'').replace(/^(주소|A\.?|Add\.?|Addr\.?)\s*[:.]?\s*/i,'').trim();return}
    if(o.addr&&!o._ad2&&rest.length===0&&/(층|호|빌딩|타워|센터|B\/?D)/.test(u)&&u.length<30){o.addr+=' '+u.trim();o._ad2=1;return}
    if(/^[\s\W]*(www\.|http)/i.test(u))return;
    rest.push({t:u.trim(),h:x.h})});
  /* 상호 */
  var cands=rest.filter(function(x){var c=x.t.replace(/\s/g,'');return !/공사업|정보통신공사업|소방시설|등록|면허|사업자/.test(c)&&(BC_CORP.test(x.t)||/(전기|통신|소방|건설|기술|엔지니어링|이엔씨|E&C|시스템|전력|테크|산업|기업|설비|ENG)$/i.test(c))&&c.length<=24});
  if(cands.length){cands.sort(function(a,b){return (BC_CORP.test(b.t)-BC_CORP.test(a.t))||(b.h-a.h)});o.corp=cands[0].t.replace(/\s*(CO\.?,?\s*LTD\.?|Co\.,?\s*Ltd\.?)$/i,'').trim();
    o.corp=o.corp.replace(/^주식\s*회사\s*/,'(주)').replace(/\s*주식\s*회사$/,'(주)').replace(/㈜/,'(주)').replace(/\(주\)\s+/,'(주)');}
  /* 이름·직함 */
  var fix=function(s){return s.replace(/대.이사/,'대표이사').replace(/대\s?표/,'대표')};
  var withRole=rest.filter(function(x){return x.t!==(cands[0]||{}).t&&(BC_ROLE.lastIndex=0,BC_ROLE.test(fix(x.t)))&&x.t.replace(/\s/g,'').length<=22});
  var nameOf=function(s){s=fix(s).replace(BC_ROLE,' ').replace(/[\/,()\[\]·:.\-]/g,' ');var hs=s.replace(/(^|\s)([가-힣])(?=\s[가-힣](\s|$))/g,'$1$2').replace(/(^|\s)([가-힣])\s(?=[가-힣](\s|$))/g,'$1$2');
    hs=hs.replace(/([가-힣])\s(?=[가-힣](\s|$))/g,'$1');var m=hs.match(/(^|\s)([가-힣]{2,4})(?=\s|$)/g)||[];m=m.map(function(z){return z.trim()}).filter(function(z){return !/(현장|대리인|사무|기술|본사|지사|공무|담당)/.test(z)});return m[0]||''};
  if(withRole.length){var wr=withRole.slice().sort(function(a,b){return b.h-a.h})[0],f=fix(wr.t),rl=[];BC_ROLE.lastIndex=0;var mm;while((mm=BC_ROLE.exec(f)))rl.push(mm[1].replace(/\s/g,''));o.role=rl.join(' / ');o.n=nameOf(wr.t);
    if(!o.n){var big=rest.filter(function(x){return x!==wr&&/^[가-힣\s]{2,9}$/.test(x.t)&&x.t.replace(/\s/g,'').length<=4}).sort(function(a,b){return b.h-a.h})[0];if(big)o.n=big.t.replace(/\s/g,'')}}
  else{var big2=rest.filter(function(x){return x.t!==(cands[0]||{}).t&&/^[가-힣\s]{2,9}$/.test(x.t)&&x.t.replace(/\s/g,'').length>=2&&x.t.replace(/\s/g,'').length<=4}).sort(function(a,b){return b.h-a.h})[0];if(big2)o.n=big2.t.replace(/\s/g,'')}
  if(/대표/.test(o.role)&&o.n)o.ceo=o.n;delete o._ad2;return o}
/* 명함 한 장 반영: 회사 칸은 비어 있을 때만(덮어쓰기는 고르기), 사람은 이름으로 찾아 고침 */
function bcCn(s){return String(s||'').replace(/주식\s*회사|\(주\)|㈜|\(유\)|유한\s*회사|\s/g,'')}
function bcMerge(V,r,img,over){var oth=!over&&r.corp&&V.corp&&bcCn(r.corp)!==bcCn(V.corp)&&bcCn(r.corp).indexOf(bcCn(V.corp))<0&&bcCn(V.corp).indexOf(bcCn(r.corp))<0;
  if(!oth){['corp','bizNo','tel','fax','addr','ceo'].forEach(function(k){if(r[k]&&(over||!V[k]))V[k]=r[k]});if(r.email&&!V.email)V.email=r.email}
  if(r.n||r.mobile||r.email){var P=V.ppl.filter(function(x){return r.n&&x.n===r.n})[0];if(!P){P={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5)};V.ppl.push(P)}
    ['n','role','mobile','email'].forEach(function(k){if(r[k]&&(over||!P[k]))P[k]=r[k]});if(r.tel&&!P.tel)P.tel=r.tel;if(img)P.img=img;if(oth)P.corp=r.corp;else delete P.corp;return P}return null}
function bcThumb(bl){return new Promise(function(ok){szPic(bl,560,.72).then(function(j){if(!j)return ok('');var fr=new FileReader();fr.onload=function(){ok(String(fr.result))};fr.readAsDataURL(j)})})}
function bcLine(p,k){var V=bcOf(p,k),P=V.ppl,s='';
  if(!bcHas(p,k))return '<div class="bc-line"><span class="mini">업체 명함 사진을 넣으면 담당자·연락처·메일이 채워져요.</span><button type="button" class="v7-btn s" data-bcp="'+esc(bcOwner(p,k).id)+'" data-bck="'+k+'">명함 넣기</button></div>';
  s='<div class="bc-line"><div class="bc-ls">'+(V.corp?'<b>'+esc(V.corp)+'</b>':'')+P.slice(0,3).map(function(x){var ph=x.mobile||x.tel;return '<span>'+esc((x.n||'담당')+(x.role?' · '+x.role.split(' / ')[0]:''))+(ph?' <a href="tel:'+esc(ph.replace(/[^\d+]/g,''))+'">'+esc(ph)+'</a>':'')+'</span>'}).join('')+
    (!P.length&&V.tel?'<span><a href="tel:'+esc(V.tel.replace(/[^\d+]/g,''))+'">'+esc(V.tel)+'</a></span>':'')+(V.email?'<span class="mini">'+esc(V.email)+'</span>':'')+'</div><button type="button" class="v7-btn s" data-bcp="'+esc(bcOwner(p,k).id)+'" data-bck="'+k+'">업체 정보</button></div>';return s}
function bcView(src){var ov=document.createElement('div');ov.className='esheet bc-zoom';ov.innerHTML='<img src="'+esc(src)+'" alt="명함">';ov.addEventListener('click',function(){ov.remove()});document.body.appendChild(ov)}
function bcForm(p,k){if(!p)return;k=k||'b';closeSheet();var own=bcOwner(p,k),pl=planOf(own),V=JSON.parse(JSON.stringify(bcOf(p,k))),ct=ctOf(own,k==='d'?'용역':'공사')||{},last=null,dirty=false,keep=[];
  if(!V.corp&&(ct.contractor||(k==='d'?pl.designer:pl.builder)))V.corp=ct.contractor||(k==='d'?pl.designer:pl.builder);if(!V.email&&k!=='d'&&pl.builderEmail)V.email=pl.builderEmail;
  var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});S.m3dClose=closeSheet;
  var F=[['corp','상호','text'],['ceo','대표자','text'],['bizNo','사업자등록번호','text'],['tel','대표 전화','tel'],['fax','팩스','tel'],['email','이메일 (안내 메일 받는 곳)','email'],['addr','주소','text'],['memo','메모','text']];
  function grab(){F.forEach(function(f){var x=$('bc_'+f[0]);if(x)V[f[0]]=x.value.trim()});ov.querySelectorAll('[data-bpi]').forEach(function(x){var P=V.ppl.filter(function(z){return z.id===x.dataset.bpi})[0];if(P)P[x.dataset.bpk]=x.value.trim()})}
  function draw(msg){var h='<div class="es-head"><div><b>'+(k==='d'?'설계 업체':'공사 업체')+' 정보</b><div class="mini">'+esc(own.bizName||own.name)+(k==='d'?'':' · '+esc(own.trade||'')+'공사')+' — 명함 사진을 넣으면 이 기기 안에서 글자를 읽어 채워요(사진은 밖으로 안 나가요).</div></div><button type="button" id="esX">✕</button></div>'+
      '<div class="es-sec"><div class="g3"><button type="button" class="primary" id="bcCam">'+ico('camera')+' 명함 찍기</button><button type="button" id="bcPick">사진에서 고르기</button></div><div class="mini bc-st" id="bcSt">'+esc(msg||'대표·현장대리인 등 여러 장 넣어도 돼요. 사람마다 따로 남아요.')+'</div></div>'+
      (V.ppl.length?'<div class="es-sec"><h4>사람 ('+V.ppl.length+')</h4>'+V.ppl.map(function(P){return '<div class="bc-p">'+(P.img?'<img src="'+esc(P.img)+'" data-bcz="'+esc(P.id)+'" alt="명함">':'<span class="bc-noimg">명함 없음</span>')+'<div class="bc-pf">'+(P.corp?'<div class="v7-note">명함 상호가 ‘'+esc(P.corp)+'’예요 — 다른 업체 명함이면 빼세요.</div>':'')+'<div class="bc-two"><input type="text" placeholder="이름" data-bpi="'+esc(P.id)+'" data-bpk="n" value="'+esc(P.n||'')+'"><input type="text" placeholder="직함 (현장대리인 등)" data-bpi="'+esc(P.id)+'" data-bpk="role" value="'+esc(P.role||'')+'"></div><div class="bc-two"><input type="tel" placeholder="휴대폰" data-bpi="'+esc(P.id)+'" data-bpk="mobile" value="'+esc(P.mobile||'')+'"><input type="email" placeholder="이메일" data-bpi="'+esc(P.id)+'" data-bpk="email" value="'+esc(P.email||'')+'"></div>'+
        '<div class="bc-pa">'+(P.mobile?'<a class="chip" href="tel:'+esc(P.mobile.replace(/[^\d+]/g,''))+'">전화</a><a class="chip" href="sms:'+esc(P.mobile.replace(/[^\d+]/g,''))+'">문자</a>':'')+(P.img?'<button type="button" class="chip" data-bcx="'+esc(P.id)+'">명함만 자르기</button>':'')+'<button type="button" class="chip" data-bcr="'+esc(P.id)+'">'+(P.img?'사진 바꾸기':'명함 넣기')+'</button><button type="button" class="chip" data-bcd="'+esc(P.id)+'">빼기</button></div></div></div>'}).join('')+'<button type="button" class="linkbtn" id="bcAddP">+ 사람 직접 넣기</button></div>':'<div class="es-sec"><button type="button" class="linkbtn" id="bcAddP">+ 명함 없이 사람 직접 넣기</button></div>')+
      '<div class="es-sec"><h4>업체</h4><div class="bc-f">'+F.map(function(f){return '<label><span>'+f[1]+'</span><input type="'+f[2]+'" id="bc_'+f[0]+'" value="'+esc(V[f[0]]||'')+'"></label>'}).join('')+'</div>'+(ct.contractor&&V.corp&&subNorm(String(V.corp).replace(/주식회사|\(주\)|㈜/g,''))!==subNorm(String(ct.contractor).replace(/주식회사|\(주\)|㈜/g,''))?'<div class="v7-note" style="margin-top:6px">계약서의 업체는 ‘'+esc(ct.contractor)+'’예요. 명함 상호와 다른지 확인하세요.</div>':'')+'</div>'+
      (last?'<div class="es-sec" id="bcClW"><div class="mini">잘못 읽은 글자가 많으면 이 명함 그림을 Claude에게 보여 다시 읽게 할 수 있어요(누를 때만 보내요).</div>'+freeClaudeBox('bcCl','bcPs')+'<textarea id="bcCa" hidden></textarea></div>':'')+
      '<div class="g3 mk-act"><button type="button" class="primary" id="bcOk">저장</button></div>';
    ov.innerHTML='<div class="es-box">'+h+'</div>';
    $('esX').addEventListener('click',function(){if(dirty&&!confirm('넣은 명함을 저장하지 않고 닫을까요?'))return;closeSheet()});
    var pick=function(cap){pickFile('image/*',run,cap?{cam:1}:{many:1})};
    $('bcCam').addEventListener('click',function(){pick(true)});$('bcPick').addEventListener('click',function(){pick(false)});
    ov.querySelectorAll('input').forEach(function(x){x.addEventListener('input',function(){dirty=true})});
    ov.querySelectorAll('[data-bcz]').forEach(function(x){x.addEventListener('click',function(){bcSrc(own,V.ppl.filter(function(z){return z.id===x.dataset.bcz})[0]).then(bcView)})});
    ov.querySelectorAll('[data-bcd]').forEach(function(x){x.addEventListener('click',function(){grab();V.ppl=V.ppl.filter(function(z){return z.id!==x.dataset.bcd});dirty=true;draw()})});
    var ph1=function(id,bl,read){var P=V.ppl.filter(function(z){return z.id===id})[0];if(!P)return;var st=function(t){var x=$('bcSt');if(x)x.textContent=t};return (async function(){grab();P.img=await bcThumb(bl);keep=keep.filter(function(q){return q.pid!==id});keep.push({bl:bl,pid:id});dirty=true;var m='명함 사진을 바꿨어요.';if(read){BC.log=st;try{var L=await bcOcr(bl),r=bcParse(L);['n','role','mobile','email'].forEach(function(k){if(r[k]&&!P[k])P[k]=r[k]});['corp','bizNo','tel','fax','addr','ceo','email'].forEach(function(k){if(r[k]&&!V[k])V[k]=r[k]});last={bl:bl,img:P.img,txt:L.map(function(x){return x.t}).join('\n'),pid:id};m+=' 비어 있던 칸도 채웠어요.'}catch(e){m+=' (글자는 읽지 못했어요)'}finally{BC.log=null}}draw(m)})()};
    ov.querySelectorAll('[data-bcx]').forEach(function(x){x.addEventListener('click',function(){var P=V.ppl.filter(function(z){return z.id===x.dataset.bcx})[0],k0=keep.filter(function(q){return q.pid===P.id})[0];(k0?Promise.resolve(URL.createObjectURL(k0.bl)):bcSrc(own,P)).then(function(u){return bqSheet(u,function(b){ph1(P.id,b,1)})}).catch(function(e){toast('자르지 못했어요: '+(e&&e.message||e))})})});
    ov.querySelectorAll('[data-bcr]').forEach(function(x){x.addEventListener('click',function(){pickFile('image/*',function(F){busyBtn(x,bqAuto(F[0]).then(function(b){return ph1(x.dataset.bcr,b||F[0],1)}))})})});
    $('bcAddP').addEventListener('click',function(){grab();V.ppl.push({id:Date.now().toString(36)});dirty=true;draw()});
    if(last){freeClaudeBind('bcCl','bcPs',$('bcCa'),function(){return '이 명함 사진의 글자를 읽어 아래 JSON 한 개로만 답해 주세요(설명 없이). 없는 칸은 빈 문자열.\n{"corp":"상호","ceo":"대표자","n":"이 명함 주인 이름","role":"직함","tel":"대표 전화","mobile":"휴대폰","fax":"팩스","email":"이메일","addr":"주소","bizNo":"사업자등록번호"}\n\n참고 — 기기에서 먼저 읽은 글자:\n'+last.txt},
      function(a){var m=String(a||$('bcCa').value||'').match(/\{[\s\S]*\}/),r=null;try{r=m&&JSON.parse(m[0])}catch(e){}if(!r){toast('답에서 JSON을 찾지 못했어요.');return}grab();var op=last.pid;if(op)V.ppl=V.ppl.filter(function(z){return z.id!==op});var P=bcMerge(V,r,last.img,true);if(P){last.pid=P.id;keep.forEach(function(q){if(q.pid===op)q.pid=P.id})}dirty=true;draw('Claude가 다시 읽은 값으로 바꿨어요. 확인하고 저장하세요.')},
      async function(){return [{name:'명함.jpg',cap:'명함',blob:last.bl,max:1600}]},'명함.pdf')}
    $('bcOk').addEventListener('click',async function(){grab();var ok=$('bcOk');ok.disabled=true;var nk=await bcKeep(own,k,V,keep).catch(function(){return 0});bcSave(p,k,V);dirty=false;closeSheet();toast('업체 정보를 저장했어요.'+(nk?' 명함 사진 '+nk+'장은 ‘'+(k==='d'?'설계 계약':'공사 계약')+'’ 서류에 보관했어요.':''));if(S.tab==='pj'&&typeof renderPj==='function')renderPj();if(S.tab==='reg'&&typeof renderReg==='function')renderReg()})}
  async function run(fs){grab();var st=function(t){var x=$('bcSt');if(x)x.textContent=t};BC.log=st;var n=0,miss=0,oc=0;
    try{for(var i=0;i<fs.length;i++){st('명함 '+(i+1)+'/'+fs.length+' 읽는 중…');var bl=await bqAuto(fs[i])||fs[i],L=await bcOcr(bl),r=bcParse(L),img=await bcThumb(bl);
        if(!(r.n||r.mobile||r.email||r.tel||r.corp)){miss++;continue}var P=bcMerge(V,r,img,false);if(P)keep.push({bl:bl,pid:P.id});if(P&&P.corp)oc++;last={bl:bl,img:img,txt:L.map(function(x){return x.t}).join('\n'),pid:P&&P.id};n++;dirty=true}
      draw(n?'명함 '+n+'장을 읽었어요. 틀린 글자는 고쳐서 저장하세요.'+(miss?' (글자를 못 찾은 사진 '+miss+'장)':'')+(oc?' 상호가 다른 명함 '+oc+'장은 업체 칸을 바꾸지 않았어요.':''):'글자를 찾지 못했어요. 명함이 화면에 가득 차게, 밝은 곳에서 찍어 주세요.')}
    catch(e){st('읽지 못했어요: '+(e&&e.message||e))}finally{BC.log=null}}
  draw()}
function bcSave(p,k,V){var own=bcOwner(p,k),pl=planOf(own);V.ppl=V.ppl.filter(function(x){return x.n||x.mobile||x.email||x.tel});V.mt=Date.now();pl[bcKey(k)]=V;
  if(k!=='d'){var em=V.email||((V.ppl.filter(function(x){return x.email})[0]||{}).email)||'';if(em&&/@/.test(em))pl.builderEmail=em;if(V.corp&&!pl.builder)pl.builder=V.corp}
  else if(V.corp&&!pl.designer)pl.designer=V.corp;
  PDB.save(S.projs);try{syncKick()}catch(e){}}
/* 명함 원본 사진은 계약 절차 서류로 보관(사업 폴더·PC 폴더·드라이브로 같이 감, 계약서 읽기는 안 함) */
async function bcKeep(own,k,V,keep){var n=0,D=docsOf(own),st=k==='d'?'g_ct':'o_ct',c=conStep(st);
  for(var i=0;i<keep.length;i++){var P=V.ppl.filter(function(z){return z.id===keep[i].pid})[0];if(!P)continue;var bl=await bcSmall(keep[i].bl),old=!keep.slice(0,i).some(function(q){return q.pid===P.id})&&D.filter(function(d){return d.id===P.doc})[0],ext=(/png/.test(bl.type)?'png':'jpg'),nm='명함_'+String(P.corp||V.corp||'업체').replace(/[\\/:*?"<>|\s]+/g,'')+(P.n?'_'+P.n:'')+'_'+ymd()+(n?'_'+(n+1):'')+'.'+ext;
    var f=new File([bl],nm,{type:bl.type||'image/jpeg'}),rec=await fileRec(f),d={id:pid(),cat:c.s.cats[0],step:st,name:nm,size:f.size,type:f.type,fid:rec.fid,ts:Date.now(),synced:false,card:1};D.push(d);P.doc=d.id;n++;/* 같은 사람 명함을 새로 넣으면 앞의 것은 휴지통으로 */if(old){D.splice(D.indexOf(old),1);await trAdd({k:'arr',path:'sup.docs',d:jClone(old),p:own.id,n:old.name,s:'바꾸기 전 명함 · '+own.name,ic:'folder',fid:[old.fid],g:[old.gid]})}}
  return n}
/* 명함은 글자만 읽히면 된다: 긴 쪽 1200, 150KB쯤 */
async function bcSmall(bl){if(bl.size<220000)return bl;try{var s=await szPic(bl,1200,.7);return s&&s.size<bl.size*.8?s:bl}catch(e){return bl}}
/* 크게 볼 때는 서류에 둔 명함(또렷한 것), 없으면 작은 그림 */
async function bcSrc(own,P){var d=P&&P.doc&&docsOf(own).filter(function(x){return x.id===P.doc})[0],b=d&&await PDB.get(d.fid).catch(function(){return null});return b?URL.createObjectURL(b):P?P.img:''}
function bcIs(d){return !!d.card||/^명함_/.test(d.name||'')&&/^image\//.test(d.type||'image/')}
/* 전에 크게 넣은 명함을 한 번에 작게, 이름까지 똑같은 것은 하나만(되돌리기 있음). 사진이 이 기기에 있을 때만 */
async function bcTidy(){var A=[],X=[],P=[];for(var p of S.projs||[]){var seen={};for(var d of docsOf(p).slice().sort(function(a,b){return b.ts-a.ts})){if(!bcIs(d))continue;if(seen[d.name]){X.push([p,d]);continue}seen[d.name]=1;if((d.size||0)<260000)continue;var bl=await PDB.get0(d.fid).catch(function(){return null});if(!bl||!bl.size)continue;var s=await bcSmall(bl);if(s!==bl)A.push([p,d,s])}for(var k of ['vendorInfo','designerInfo'])for(var q of (((p.plan||{})[k]||{}).ppl)||[])if((q.img||'').length>130000){try{var t=await szPic(await (await fetch(q.img)).blob(),560,.72);if(t&&t.size*1.4<q.img.length)P.push([p,q,await new Promise(function(r){var f=new FileReader();f.onload=function(){r(f.result)};f.readAsDataURL(t)})])}catch(e){}}}
  if(!A.length&&!X.length&&!P.length)return 0;for(var a of A)a[3]=(await fileRec(new File([a[2]],a[1].name.replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'})));var w=0,z=0;A.forEach(function(a){w+=a[1].size;z+=a[2].size});X.forEach(function(x){w+=x[1].size||0});
  await edDo('명함 사진을 작게 정리했어요'+(w?' ('+szMb(w)+' → '+szMb(z||1)+')':'')+(X.length?' · 겹친 것 '+X.length+'장은 휴지통으로':''),A.concat(X,P).map(function(a){return a[0]}),async function(){for(var a of A){var d=a[1],o=jClone(d);o.id=pid();o.name=d.name.replace(/(\.[^.]+)?$/,' (줄이기 전)$1');await trAdd({k:'arr',path:'sup.docs',p:a[0].id,n:o.name,s:'명함 원본 · '+a[0].name,ic:'folder',fid:[o.fid],g:[d.gid],d:o});Object.assign(d,{fid:a[3].fid,size:a[3].size,type:a[3].type,name:a[3].name,synced:false,card:1});delete d.gid;delete d.gf}for(var x of X){var D=docsOf(x[0]);D.splice(D.indexOf(x[1]),1);await trAdd({k:'arr',path:'sup.docs',d:jClone(x[1]),p:x[0].id,n:x[1].name,s:'겹친 명함 · '+x[0].name,ic:'folder',fid:[x[1].fid],g:[x[1].gid]})}P.forEach(function(x){x[1].img=x[2]})});return A.length+X.length}
setTimeout(function(){if(S.projs&&!document.hidden&&!document.querySelector('.esheet'))bcTidy().catch(function(e){console.warn('명함',e)})},20000);
/* 사업 화면: 설계 계약·공사 계약 카드에 업체 줄 */
var _pjBody104=pjBody;pjBody=function(m,t){var b=_pjBody104.apply(this,arguments);var cb=t.body==='cct'?ctBox(m.x,'공사'):'';if(t.body==='cct')b=cb+(cb?b.replace(/^<p>[^<]*<\/p>/,'').replace('계약서 넣기','계약서·변경계약서 넣기').replace('v7-btn p','v7-btn'):b)+bcLine(m.x,'b');else if(t.body==='dct')b=ctBox(m.L,'용역')+b+bcLine(m.L,'d');return b};
/* 계약 칸: 처음 계약과 변경계약을 날짜 차례로. 누르면 고치기 */
function ctBox(x,k){var H=ctHist(x,k);if(!H.length)return '';return '<div class="ct-h">'+H.map(function(c,i){var v=H[i-1],d=v?budNum(c.amount)-budNum(v.amount):0;return '<button type="button" data-cth="'+esc(x.id+'|'+k+'|'+i)+'"><em>'+(i||c.chg?'변경'+(H.length>2?' '+i+'회':''):'계약')+'</em><span><b>'+esc(gbDt(c.date))+' · '+wonS(budNum(c.amount))+'원'+(d?' <i>('+(d>0?'+':'−')+wonS(Math.abs(d))+')</i>':'')+'</b><small>'+esc([i?'':c.contractor,(c.start||c.end)?(i&&v.end!==c.end?(k==='용역'?'납품':'준공')+' '+gbDt(v.end)+' → '+gbDt(c.end):gbDt(c.start)+' ~ '+gbDt(c.end)):'',c.g2b?'나라장터':c.doc?'계약서':''].filter(Boolean).join(' · '))+'</small></span>'+ico('more')+'</button>'}).join('')+'</div>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cth]');if(!b)return;var q=b.dataset.cth.split('|'),p=projById(q[0]),c=p&&ctHist(p,q[1])[+q[2]];if(c)ctEdit(p,c)});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bcp]');if(!b)return;e.preventDefault();e.stopPropagation();bcForm(projById(b.dataset.bcp),b.dataset.bck||'b')},true);


/* 구글 캘린더(Duet) 설명에 담당자 연락처 */
var _gcProjLine104=gcProjLine;gcProjLine=function(p){var s=_gcProjLine104.apply(this,arguments);try{var V=bcOf(p,'b'),P=V.ppl[0];if(P&&(P.n||P.mobile))s+='\n업체 담당: '+[P.n,P.role,P.mobile].filter(Boolean).join(' ');if(V.email||(P&&P.email))s+='\n업체 메일: '+(V.email||P.email)}catch(e){}return s};

/* ===== v10.5 관급자재 표 입력·품의 연결 · 공사대장 · 관급자재 현황 =====
   관급자재 발주내역서(govForm 새로): PC는 엑셀처럼 표(물품식별번호를 넣으면 그 줄을 나라장터에서 바로 채움 — 공감 도우미), 폰은 카드.
   번호 여러 개 붙여넣기('번호 수량' 줄마다) → 한꺼번에 채움. 물품가격+조달수수료(내림) = 합계 → 엑셀·관급 품의서(govA·govF·govR)·공사 품의서 관급자재·예산. */
function govSum(x){var G=govOf(x),a=(G.items||[]).reduce(function(s,it){return s+Math.floor((+it.q||0)*(+it.p||0))},0),f=a?Math.max(0,Math.ceil(a*(+G.rate||0)/100/1000-1e-9)*1000):0;return {a:a,f:f,t:Math.ceil((a+f)/1000)*1000,r:+G.rate||0,n:(G.items||[]).length}}
var govAmt=function(x){return govSum(x).t};
/* 최종 조달수수료: 분할납품요구서에 적힌 수수료가 있으면 그것으로(공사대장·발주 현황용 — 발주내역서·품의는 govSum 그대로) */
function govFin(x){var s=govSum(x),dl=dlvOf(x),fd=dl.filter(function(d){return budNum(d.fee)>0});if(!fd.length)return s;var f=fd.reduce(function(a,d){return a+budNum(d.fee)},0);return {a:s.a,f:f,t:s.a+f,r:s.r,n:s.n,fin:fd.length,f0:s.f}}
function govCan(){return VEXT.ready&&!!localStorage.getItem('ed-g2b-key')}
function govEduOver(x){var S2=govSum(x),It=(govOf(x).items||[]).filter(function(it){return it.n||it.s}),nm=It.map(function(it){return it.n||String(it.s).split(',')[0]});
  return {gov:S2.t,govA:S2.a,govF:S2.f,govR:S2.r,items:nm.length?nm[0]+(nm.length>1?' 외 '+(nm.length-1)+'종':'')+' (붙임 발주내역서 참조)':'',attach:'1. 관급자재 발주내역서 1부.\n      2. 물품 사진(나라장터 종합쇼핑몰) 1부.'}}
var _eduDefaults105=eduDefaults;eduDefaults=async function(p,form){var D=await _eduDefaults105.apply(this,arguments);
  try{if((form.id==='gov'||form.id==='order')&&govSum(p).a){var o=govEduOver(p);D.v.gov=o.gov;D.v.govA=o.govA;D.v.govF=o.govF;D.v.govR=o.govR;if(form.id==='gov'){D.v.items=o.items;D.v.attach=o.attach}D.m=Object.assign({},D.m||{},{gov:o.gov})}}catch(e){}return D};
(function(){var F=EDU_FORMS.filter(function(f){return f.id==='gov'})[0];if(!F)return;var ob=F.body;F.body=function(v){var t=ob(v);var _gs=(+v.govA)+(+v.govF||0);if(+v.govA&&(+v.gov===_gs||+v.gov===Math.ceil(_gs/1000)*1000))t=t.replace(/(  나\. 소요금액: [^\n]*)/,'$1\n    1) 물품가격: '+wonFull(v.govA)+'\n    2) 조달수수료(물품가격의 '+v.govR+'%, 천원 미만 올림): '+wonFull(v.govF)+(+v.gov!==_gs?'\n    ※ 합계는 천원 미만 올림':''));return t}})();
function govForm(x){useStart('관급자재');closeSheet();var G=govOf(x),ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});S.m3dClose=closeSheet;
  var wide=function(){return window.innerWidth>=760},save=function(){return PDB.save(S.projs)},busy={},pasteOpen=false;
  var cls=function(it){return it.cls==='gcon'?'도급자설치':it.cls==='gown'?'관급자설치':''};
  function totHtml(){var s=govSum(x);return '<div class="gv-tot"><div><span>물품가격</span><b>'+wonS(s.a)+'</b></div><div><span>조달수수료 '+esc(s.r)+'% · 천원 올림</span><b>'+wonS(s.f)+'</b></div><div class="t"><span>합계 · 천원 올림</span><b>'+wonS(s.t)+'원</b><em>일금 '+esc(korWon(s.t))+'원정</em></div></div>'}
  function rowT(it,i){var g=it.g2b,b=busy[it.id];return '<tr data-gr="'+i+'"'+(b?' class="busy"':'')+'><td class="c">'+(i+1)+'</td><td><input data-c="no" inputmode="numeric" value="'+esc(it.no||'')+'" placeholder="식별번호"></td><td><input data-c="n" value="'+esc(it.n||'')+'"></td><td><input data-c="s" value="'+esc(it.s||'')+'">'+(g?'<small>'+esc([g.corp,g.end?'계약종료 '+g.end:''].filter(Boolean).join(' · '))+'</small>':b?'<small>나라장터에서 가져오는 중…</small>':'')+'</td><td><input data-c="u" value="'+esc(it.u||'')+'"></td><td><input data-c="q" inputmode="decimal" class="r" value="'+esc(it.q==null?'':it.q)+'"></td><td><input data-c="p" inputmode="numeric" class="r" value="'+(+it.p?Number(it.p).toLocaleString():'')+'"></td><td class="r am">'+wonS(Math.floor((+it.q||0)*(+it.p||0)))+'</td><td class="c mini">'+esc(cls(it))+'</td><td class="c">'+(it.img?'<button type="button" class="gv-ph on" data-gph="'+i+'" title="사진 바꾸기">사진</button>':'<button type="button" class="gv-ph" data-gph="'+i+'" title="사진 넣기">+</button>')+'</td><td class="c"><button type="button" class="gv-x" data-gx="'+i+'" aria-label="빼기">✕</button></td></tr>'}
  function rowC(it,i){var g=it.g2b,b=busy[it.id];return '<div class="gv-c'+(b?' busy':'')+'" data-gr="'+i+'"><div class="gv-ch"><b>'+(i+1)+'</b><input data-c="no" inputmode="numeric" value="'+esc(it.no||'')+'" placeholder="물품식별번호"><button type="button" class="gv-x" data-gx="'+i+'" aria-label="빼기">✕</button></div>'+
    '<input data-c="n" value="'+esc(it.n||'')+'" placeholder="품명"><input data-c="s" value="'+esc(it.s||'')+'" placeholder="규격">'+(g?'<small>'+esc([g.corp,g.end?'계약종료 '+g.end:''].filter(Boolean).join(' · '))+'</small>':b?'<small>나라장터에서 가져오는 중…</small>':'')+
    '<div class="gv-cq"><label>단위<input data-c="u" value="'+esc(it.u||'')+'"></label><label>수량<input data-c="q" inputmode="decimal" value="'+esc(it.q==null?'':it.q)+'"></label><label>단가<input data-c="p" inputmode="numeric" value="'+(+it.p?Number(it.p).toLocaleString():'')+'"></label></div><div class="gv-cf"><span class="mini">'+esc(cls(it))+'</span><b class="am">'+wonS(Math.floor((+it.q||0)*(+it.p||0)))+'원</b><button type="button" class="gv-ph'+(it.img?' on':'')+'" data-gph="'+i+'">'+(it.img?'사진 있음':'사진 넣기')+'</button></div></div>'}
  function draw(focus){var y=ov.querySelector('.es-box')?ov.querySelector('.es-box').scrollTop:0,can=govCan();
    var h='<div class="es-box gv-box"><div class="es-head"><span class="es-ic">'+ico('table')+'</span><div><b>관급자재 발주내역서</b><div class="mini">'+esc(x.name)+' — 물품식별번호를 넣으면 '+(can?'그 줄을 나라장터에서 바로 채워요.':VEXT.ready?'인증키를 넣으면 나라장터에서 채워요.':'단가·규격을 직접 넣어요(PC에 공감 도우미가 있으면 자동).')+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
    h+='<div class="gv-bar"><label class="gv-rate">조달수수료율 <input type="number" step="0.01" inputmode="decimal" id="gvRate" value="'+esc(G.rate)+'">%</label><button type="button" class="v7-btn s" id="gvBoq">내역서에서 불러오기</button><button type="button" class="v7-btn s" id="gvPaste">번호 여러 개 붙여넣기</button><button type="button" class="v7-btn s" id="gvShop">쇼핑몰 열기</button>'+
      (VEXT.ready?'<span class="gv-ext ok">도우미 연결됨</span><button type="button" class="linkbtn" id="gvKey">'+(localStorage.getItem('ed-g2b-key')?'인증키 바꾸기':'인증키 넣기')+'</button>'+(G.items.some(function(it){return it.no&&!it.g2b})?'<button type="button" class="v7-btn s p" id="gvFillAll">빈 줄 모두 채우기</button>':''):'<span class="gv-ext">도우미 없음</span><a class="linkbtn" href="volt-helper.zip" download>받기</a><button type="button" class="linkbtn" id="gvHow">설치 방법</button>')+'</div>';
    if(pasteOpen)h+='<div class="gv-paste"><textarea id="gvPT" rows="4" placeholder="줄마다 물품식별번호와 수량 (예: 24118801 120)&#10;엑셀에서 두 칸을 복사해 붙여도 돼요."></textarea><div class="v7-btns"><button type="button" class="v7-btn p" id="gvPGo">넣고 '+(can?'나라장터에서 채우기':'목록에 더하기')+'</button></div></div>';
    if(wide())h+='<div class="gv-tw"><table class="gv-t"><thead><tr><th>#</th><th>물품식별번호</th><th>품명</th><th>규격</th><th>단위</th><th>수량</th><th>단가</th><th>금액</th><th>설치</th><th>사진</th><th></th></tr></thead><tbody>'+G.items.map(rowT).join('')+
      '<tr class="gv-new"><td class="c">+</td><td><input data-new="no" inputmode="numeric" placeholder="번호 넣고 Enter"></td><td colspan="9" class="mini">새 품목 — '+(can?'물품식별번호만 넣으면 품명·규격·단위·단가·사진을 채워요.':'번호를 넣고 나머지 칸을 직접 채워요.')+'</td></tr></tbody></table></div>';
    else h+='<div class="gv-cs">'+G.items.map(rowC).join('')+'<div class="gv-c gv-new"><input data-new="no" inputmode="numeric" placeholder="+ 새 품목 물품식별번호"></div></div>';
    if(!G.items.length)h+='<div class="v7-note">‘내역서에서 불러오기’를 누르면 설계 내역서의 관급자재(관급자설치·도급자설치) 품목이 들어와요. 비고에 물품식별번호가 있으면 같이 읽어요.</div>';
    h+=totHtml()+'<div class="gv-act"><button type="button" class="primary" id="gvGo">엑셀 만들기</button><button type="button" class="primary" id="gvEdu">품의서 작성</button><button type="button" id="gvEu">에듀파인 품목 엑셀</button></div></div>';
    ov.innerHTML=h;ov.querySelector('.es-box').scrollTop=y;bind();
    if(focus){var f=ov.querySelector(focus);if(f)f.focus()}}
  function upd(tr,i){var it=G.items[i],am=tr.querySelector('.am');if(am)am.textContent=wonS(Math.floor((+it.q||0)*(+it.p||0)))+(wide()?'':'원');var t=ov.querySelector('.gv-tot');if(t)t.outerHTML=totHtml()}
  async function fill(it,quiet){if(!govCan())return false;busy[it.id]=1;draw();try{await govFill(it);delete busy[it.id];await save();return true}catch(e){delete busy[it.id];if(!quiet)toast(it.no+': '+e.message,6000);return e}finally{draw()}}
  function bind(){$('esX').addEventListener('click',closeSheet);
    $('gvRate').addEventListener('change',function(){var v=parseFloat($('gvRate').value);G.rate=isNaN(v)?0.54:v;save();var t=ov.querySelector('.gv-tot');if(t)t.outerHTML=totHtml()});
    ov.querySelectorAll('[data-gr] input[data-c]').forEach(function(e){var tr=e.closest('[data-gr]'),i=+tr.dataset.gr;
      e.addEventListener('keydown',function(ev){if(ev.key!=='Enter')return;ev.preventDefault();e.blur();var nx=ov.querySelector('[data-gr="'+(i+1)+'"] input[data-c="'+e.dataset.c+'"]')||ov.querySelector('[data-new]');if(nx)setTimeout(function(){nx.focus()},0)});
      e.addEventListener('change',function(){var it=G.items[i],k=e.dataset.c,v=e.value.trim();if(k==='q'||k==='p'){it[k]=parseFloat(v.replace(/,/g,''))||0;if(k==='p'&&it[k])e.value=Number(it[k]).toLocaleString()}else if(k==='no'){var o=it.no;it.no=v.replace(/[^\d]/g,'');if(it.no!==o){delete it.g2b;save();if(it.no)fill(it);return}}else it[k]=v;save();upd(tr,i)})});
    ov.querySelectorAll('[data-new]').forEach(function(e){var go=function(){var v=e.value.replace(/[^\d]/g,'');if(!v)return;var it={id:pid(),no:v,n:'',s:'',u:'EA',q:1,p:0};G.items.push(it);e.value='';save();if(govCan())fill(it).then(function(){var f=ov.querySelector('[data-gr="'+G.items.indexOf(it)+'"] input[data-c="q"]');if(f){f.focus();f.select()}});else draw('[data-gr="'+(G.items.length-1)+'"] input[data-c="n"]')};
      e.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();go()}});e.addEventListener('change',go)});
    ov.querySelectorAll('[data-gx]').forEach(function(b){b.addEventListener('click',function(){var i=+b.dataset.gx,it=G.items[i];G.items.splice(i,1);save();draw();snack('‘'+(it.n||it.no||'품목')+'’을 뺐어요','되돌리기',function(){G.items.splice(i,0,it);save();draw()})})});
    ov.querySelectorAll('[data-gph]').forEach(function(b){b.addEventListener('click',function(){var i=+b.dataset.gph;pickFile('image/*',async function(F){var rec=await fileRec(F[0]);G.items[i].img=rec.fid;G.items[i].imgType=F[0].type;await save();draw()})})});
    $('gvPaste').addEventListener('click',function(){pasteOpen=!pasteOpen;draw(pasteOpen?'#gvPT':null)});
    if($('gvPGo'))$('gvPGo').addEventListener('click',function(){var L=$('gvPT').value.split(/\n/).map(function(l){var m=l.match(/(\d[\d\-\s]{6,}\d)\D+([\d.,]+)?/)||l.match(/(\d{8,})/);if(!m)return null;return {no:m[1].replace(/\D/g,''),q:m[2]?parseFloat(m[2].replace(/,/g,'')):1}}).filter(Boolean);
      if(!L.length){toast('물품식별번호를 찾지 못했어요.');return}var add=L.map(function(o){var it={id:pid(),no:o.no,n:'',s:'',u:'EA',q:o.q||1,p:0};G.items.push(it);return it});pasteOpen=false;save();draw();
      if(govCan())busyBtn($('gvGo'),(async function(){var ok=0,bad=[];for(var i=0;i<add.length;i++){var r=await fill(add[i],true);if(r===true)ok++;else{bad.push(add[i].no);if(r&&/인증키|SERVICE_KEY|활용신청/.test(r.message||''))break}}toast(ok+'개 채웠어요'+(bad.length?' · 못 채운 번호: '+bad.slice(0,3).join(', '):''),bad.length?7000:3000)})());else toast(add.length+'개 넣었어요. 단가·규격은 직접 넣어 주세요.')});
    if($('gvFillAll'))$('gvFillAll').addEventListener('click',function(){var L=G.items.filter(function(it){return it.no&&!it.g2b});busyBtn($('gvFillAll'),(async function(){var ok=0,bad=[];for(var i=0;i<L.length;i++){var r=await fill(L[i],true);if(r===true)ok++;else{bad.push(L[i].no+(r&&r.message?' ('+r.message+')':''));if(r&&/인증키|SERVICE_KEY|활용신청/.test(r.message||''))break}}toast(ok+'개 채웠어요'+(bad.length?' · 못 채움: '+bad[0]:''),bad.length?8000:3000)})())});
    if($('gvKey'))$('gvKey').addEventListener('click',function(){g2bKeyAsk();draw()});
    if($('gvHow'))$('gvHow').addEventListener('click',function(){alert('공감 도우미 설치(PC, 한 번만)\n\n1. ‘받기’로 받은 zip을 폴더에 압축 풀기\n2. 크롬 주소창에 chrome://extensions (엣지는 edge://extensions)\n3. ‘개발자 모드’ 켜기\n4. ‘압축해제된 확장 프로그램 로드’ → 풀어 둔 폴더 선택\n5. 공감 화면을 새로 고침\n\n그다음 ‘인증키 넣기’에 공공데이터포털 인증키(조달청 종합쇼핑몰 품목정보 활용신청)를 넣으면 돼요.')});
    $('gvShop').addEventListener('click',function(){window.open('https://shop.g2b.go.kr/','_blank','noopener')});
    $('gvBoq').addEventListener('click',function(){var b=$('gvBoq');busyBtn(b,govFromBoq(x).then(function(r){if(!r){toast('관급자재 품목이 있는 내역서를 찾지 못했어요. 검토 차수나 공사발주 서류에 내역서 엑셀을 넣어 주세요.',5000);return}var have={};G.items.forEach(function(it){have[it.n+'|'+it.s]=1});var n=0;r.items.forEach(function(it){if(!have[it.n+'|'+it.s]){G.items.push(it);n++}});save();toast('‘'+r.name+'’에서 관급 품목 '+n+'개를 불러왔어요.');draw()}))});
    $('gvGo').addEventListener('click',function(){var b=$('gvGo');if(!G.items.length){toast('품목을 먼저 넣어 주세요.');return}busyBtn(b,govXlsx(x).then(async function(bl){var nm='관급자재_발주내역서_'+(x.trade||'')+'.xlsx',f=new File([bl],nm,{type:bl.type}),rec=await fileRec(f),D=docsOf(x),old=D.filter(function(d){return d.step==='o_gov'&&d.name===nm})[0];if(old){old.fid=rec.fid;old.size=f.size;old.ts=Date.now();old.synced=false}else D.push({id:pid(),cat:'gov',step:'o_gov',name:nm,size:f.size,type:f.type,fid:rec.fid,ts:Date.now(),synced:false});await save();syncKick();dlBlob(bl,nm);snack('발주내역서를 ‘관급자재 발주’ 절차에 보관했어요','품의서 작성',function(){openEdu(x,'gov',govEduOver(x))})}).catch(function(e){toast('만들지 못했어요: '+e.message,5000)}))});
    $('gvEdu').addEventListener('click',function(){if(!govSum(x).a){toast('수량·단가가 있는 품목이 없어요.');return}openEdu(x,'gov',govEduOver(x))});
    $('gvEu').addEventListener('click',function(){if(!G.items.length){toast('품목을 먼저 넣어 주세요.');return}euSheet(x)})}
  var rz=function(){if(!ov.isConnected){window.removeEventListener('resize',rz);return}var w=wide();if(w!==ov._w){ov._w=w;draw()}};ov._w=wide();window.addEventListener('resize',rz);
  draw();ov._redraw=function(){draw()}};
/* ---- 공사대장(사업대장) 새로: 사업마다 설계·공종 줄 — 업체·담당 연락처·계약금액·공기 진행·관급자재 ---- */
function rgProg(r){var t=ymd();if(rgDone(r))return {k:'done',t:r.kind==='설계용역'?'납품 완료':'준공 완료',pct:100};if(!r.start||!r.end)return {k:'none',t:r.vendor?'기간 미정':'계약 전',pct:0};
  var s=new Date(r.start),e=new Date(r.end),n=new Date(t),D=864e5;if(n<s)return {k:'wait',t:(r.kind==='설계용역'?'착수':'착공')+' D-'+Math.ceil((s-n)/D),pct:0};
  if(n>e)return {k:'late',t:(r.kind==='설계용역'?'납품':'준공')+' '+Math.ceil((n-e)/D)+'일 지남',pct:100};var pc=Math.round((n-s)/(e-s)*100);return {k:'run',t:'공기 '+pc+'% · D-'+Math.ceil((e-n)/D),pct:pc}}
function rgFilter(R){var q=String(S.regQ||'').trim().toLowerCase();if(!q)return R;return R.filter(function(r){var V=bcOf(r.p,r.kind==='설계용역'?'d':'b');return [r.biz,r.vendor,r.trade,(planOf(r.p).school||''),V.corp,(V.ppl||[]).map(function(x){return x.n}).join(' ')].join(' ').toLowerCase().indexOf(q)>=0})}
var renderReg=function(){var box=$('v-reg');if(!box)return;var all=regRows(),yr=S.regYear||'all',R0=all.filter(function(r){return yr==='all'||String(r.year)===String(yr)}),R=rgFilter(R0);
  if(!all.length){box.innerHTML=emptyState('home','아직 사업이 없어요','사업을 만들면 설계용역·공사 계약이 여기 한 표로 모여요. 계약서를 넣으면 업체·금액·기간이 자동으로 채워져요.','사업 만들기','home');bindEmpty(box);return}
  var yrs={};all.forEach(function(r){if(r.year)yrs[r.year]=1});var by={},ord=[];R.forEach(function(r){if(!by[r.biz]){by[r.biz]=[];ord.push(r.biz)}by[r.biz].push(r)});
  var ct=R0.filter(function(r){return r.ct}),gv=R0.filter(function(r){return r.kind!=='설계용역'}).reduce(function(a,r){return a+govFin(r.p).t},0),run=R0.filter(function(r){return rgProg(r).k==='run'}).length,late=R0.filter(function(r){return rgProg(r).k==='late'}).length;
  var h='<div class="rg2-top"><div><div class="v7-big">사업대장</div><div class="mini">설계용역은 사업마다 1건, 공사는 공종마다. 계약서·명함을 넣으면 저절로 채워져요.</div></div><div class="rg2-tools"><select id="rgY" class="ovsel"><option value="all">전체 연도</option>'+Object.keys(yrs).sort().map(function(y){return '<option'+(String(y)===String(yr)?' selected':'')+'>'+y+'</option>'}).join('')+'</select><input type="search" id="rgQ" placeholder="학교·업체·담당 찾기" value="'+esc(S.regQ||'')+'"><button type="button" class="v7-btn s p" id="rgX">엑셀</button></div></div>'+
    '<div class="rg2-kpi"><div><b>'+Object.keys(R0.reduce(function(a,r){a[r.biz]=1;return a},{})).length+'</b><span>사업</span></div><div><b>'+ct.length+'<small>/'+R0.length+'</small></b><span>계약 완료</span></div><div><b>'+wonK(ct.reduce(function(a,r){return a+r.amount},0))+'</b><span>계약금액</span></div><div><b>'+wonK(gv)+'</b><span>관급자재</span></div><div'+(late?' class="bad"':'')+'><b>'+run+(late?'<small> · 지남 '+late+'</small>':'')+'</b><span>진행 중</span></div></div>';
  if(!R.length)h+='<div class="v7-note">찾는 사업이 없어요.</div>';
  ord.forEach(function(b){var L=by[b],p0=L[0].p,pl=planOf(p0),tot=bizTotal(p0);h+='<section class="rg2-b"><header><b>'+esc(b)+'</b><span>'+esc([pl.school,pl.year,pl.cat,tot?'사업비 '+wonK(tot):''].filter(Boolean).join(' · '))+'</span></header>'+
    '<div class="rg2-hd"><span>구분</span><span>업체 · 담당</span><span>계약금액</span><span>공기</span><span>관급자재</span><span></span></div>'+
    L.map(function(r){var k=r.kind==='설계용역'?'d':'b',V=bcOf(r.p,k),P=V.ppl[0]||{},ph=P.mobile||V.tel||'',em=V.email||P.email||'',g=k==='b'?govFin(r.p):null,pr=rgProg(r),own=k==='d'?r.p:r.p;
      return '<div class="rg2-r'+(r.ct?' ok':'')+'" data-rgo="'+esc(own.id)+'" tabindex="0" role="button"><span class="rg2-k">'+(k==='d'?'<i class="trd" style="--c:#6b7280">설계</i>':tradeTag(r.trade))+'</span>'+
        '<span class="rg2-v"><b>'+esc(r.vendor||V.corp||'계약 전')+'</b>'+(P.n||ph||em?'<em>'+esc([P.n?P.n+(P.role?' '+P.role.split(' / ')[0]:''):'',''].filter(Boolean).join(''))+(ph?' <a href="tel:'+esc(ph.replace(/[^\d+]/g,''))+'">'+esc(ph)+'</a>':'')+(em?' <a href="mailto:'+esc(em)+'">'+esc(em)+'</a>':'')+'</em>':'<em class="rg2-none">연락처 없음</em>')+'</span>'+
        '<span class="rg2-m"><b>'+(r.amount?wonS(r.amount):r.budget?'<i>사업비 '+wonK(r.budget)+'</i>':'—')+'</b>'+(r.date?'<em>계약 '+esc(r.date.slice(2).replace(/-/g,'.'))+'</em>':'')+'</span>'+
        '<span class="rg2-p"><em>'+(r.start||r.end?esc((r.start||'?').slice(2).replace(/-/g,'.')+' ~ '+(r.end||'?').slice(2).replace(/-/g,'.')):'')+'</em><i class="rg2-bar '+pr.k+'"><u style="width:'+pr.pct+'%"></u></i><em class="rg2-pt '+pr.k+'">'+esc(pr.t)+'</em></span>'+
        '<span class="rg2-g">'+(g?(g.n?'<button type="button" class="rg2-gb" data-rgg="'+esc(r.p.id)+'"><b>'+wonK(g.t)+'</b><em>'+g.n+'품목'+(eduHas(r.p,'gov')?' · 품의':'')+(g.fin?' · 수수료 확정':'')+'</em></button>':'<button type="button" class="rg2-gb e" data-rgg="'+esc(r.p.id)+'"><em>+ 발주내역서</em></button>'):'')+'</span>'+
        '<span class="rg2-a"><button type="button" class="chip" data-bcp="'+esc(own.id)+'" data-bck="'+k+'">'+(P.n||ph?'업체 정보':'명함 넣기')+'</button></span></div>'}).join('')+'</section>'});
  box.innerHTML=h;
  $('rgY').addEventListener('change',function(){S.regYear=$('rgY').value;renderReg()});
  var qt;$('rgQ').addEventListener('input',function(){clearTimeout(qt);var v=$('rgQ').value;qt=setTimeout(function(){S.regQ=v;renderReg();var q=$('rgQ');if(q){q.focus();q.setSelectionRange(v.length,v.length)}},250)});
  box.querySelectorAll('[data-rgo]').forEach(function(d){var go=function(e){if(e.target.closest('a,button'))return;v7go(d.dataset.rgo)};d.addEventListener('click',go);d.addEventListener('keydown',function(e){if(e.key==='Enter')go(e)})});
  box.querySelectorAll('[data-rgg]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();govForm(projById(b.dataset.rgg))})});
  $('rgX').addEventListener('click',function(){var Rx=R;busyBtn($('rgX'),xlsxTable('사업대장',['사업명','학교','구분','공종','계약상대자','담당자','휴대폰','대표 전화','이메일','계약금액','계약일','착수·착공','완료·준공','진행','관급자재(수수료 포함)'],Rx.map(function(r){var k=r.kind==='설계용역'?'d':'b',V=bcOf(r.p,k),P=V.ppl[0]||{};return [r.biz,planOf(r.p).school||'',r.kind,r.trade,r.vendor||V.corp||'',(P.n||'')+(P.role?' ('+P.role+')':''),P.mobile||'',V.tel||'',V.email||P.email||'',r.amount||'',r.date,r.start,r.end,rgProg(r).t,k==='b'?(govFin(r.p).t||''):'']}),{title:'사업대장 ('+(yr==='all'?'전체':yr+'년')+')',land:true,cols:[26,12,9,7,18,16,14,13,24,14,11,11,11,14,15]}).then(function(bl){dlBlob(bl,'공감-사업대장-'+ymd()+'.xlsx')}))})};
/* ---- 발주 현황의 관급자재: 품목·물품가격·수수료·품의·납품요구, 누르면 발주내역서 ---- */
var _renderOrd105=renderOrd;renderOrd=function(){_renderOrd105.apply(this,arguments);var box=$('v-ord');if(!box)return;var secs=box.querySelectorAll('.v7-sec'),gs=secs[1];if(!gs)return;
  var B=budYearList(),G=[];B.forEach(function(p){budSibs(p).forEach(function(x){var s=govFin(x),dl=dlvOf(x);if(s.n||dl.length)G.push({p:x,bn:String(p.bizName||p.name).split(' · ')[0],s:s,dl:dl,ds:dl.reduce(function(a,d){return a+budNum(d.amt)+budNum(d.fee)},0),edu:eduHas(x,'gov'),doc:hasDoc(x,'o_gov')})})});
  var tot=G.reduce(function(a,o){return a+o.s.t},0),h='<div class="v7-sec">관급자재 '+G.length+'건'+(tot?' <span class="mini">발주 합계 '+wonS(tot)+'원</span>':'')+'</div>';
  h+=G.length?G.map(function(o){var st=o.ds?'납품요구':o.edu?'품의':o.doc?'내역서':'작성 중';return '<button type="button" class="bd-o gv-o" data-odg="'+esc(o.p.id)+'"><span><b>'+tradeTag(o.p.trade)+esc(o.bn)+'</b><em>'+o.s.n+'품목 · 물품 '+wonS(o.s.a)+' + 수수료 '+wonS(o.s.f)+(o.s.fin?' (납품요구 '+o.s.fin+'건 확정)':' ('+o.s.r+'% 추정)')+'</em>'+o.dl.map(function(d){return '<em class="mini">납품요구 '+esc([d.no,d.vendor,d.due?'기한 '+d.due:''].filter(Boolean).join(' · '))+' '+wonS(d.amt)+'원</em>'}).join('')+
    '<i class="gv-steps"><u class="'+(o.doc?'on':'')+'">발주내역서</u><u class="'+(o.edu?'on':'')+'">품의</u><u class="'+(o.ds?'on':'')+'">납품요구</u></i></span><span class="bd-ov"><i>합계 '+wonK(o.s.t)+'</i>'+(o.ds?'<i>납품요구 '+wonK(o.ds)+'</i>':'')+'<b>'+st+'</b></span></button>'}).join(''):'<div class="v7-note">사업 화면 › 공사 › 관급자재 발주에서 발주내역서를 만들면 여기 모여요.</div>';
  var n=gs.nextSibling;while(n){var nx=n.nextSibling;n.remove();n=nx}gs.outerHTML=h;
  box.querySelectorAll('[data-odg]').forEach(function(b){b.addEventListener('click',function(){govForm(projById(b.dataset.odg))})})};

/* 시뮬레이션에서 찾은 것: 내역서 원가계산서의 '관급자설치관급자재'를 못 읽음 → 총공사비−도급액, 정산 기준이 없으면 사업에 넣어 둔 계약·발주 내역서에서 저절로, 낙찰차액은 음수로 세지 않음 */
var _boqMoney105=boqMoney;boqMoney=async function(p){var R=await _boqMoney105.apply(this,arguments);if(R&&!R.gov&&R.total&&R.contract&&R.total>R.contract)R.gov=R.total-R.contract;return R};
var _stlBase105=stlBase;stlBase=async function(p){var r=await _stlBase105.apply(this,arguments);if(r)return r;var st=stlOf(p),L=[];try{L=await chgPickBase(p)}catch(e){}
  for(var i=0;i<L.length;i++){try{var bl=await PDB.get(L[i].fid);if(!bl)continue;var c=costParse(await boqSheets(await bl.arrayBuffer()));if(c&&c.some(function(r){return stlKind(r)==='con'})){st.cost=c;st.costName=L[i].name;PDB.save(S.projs);return _stlBase105.apply(this,arguments)}}catch(e){}}return null};
var _budSum105=budSum;budSum=function(p){var S0=_budSum105.apply(this,arguments);S0.gap=0;S0.R.forEach(function(r){if(r.ord&&r.ct&&r.ord>=r.ct)S0.gap+=r.ord-r.ct});return S0};
var _eduDefaults105b=eduDefaults;eduDefaults=async function(p,form){var D=await _eduDefaults105b.apply(this,arguments);try{var v=D.v,prev=(p.edu||[]).filter(function(e){return e.form==='gisung'});
  if(form.id==='gisung'){v.pay='';v.round=prev.length+1}
  else if(form.id==='done'){var paid=gisPaid(p),st=(p.sup||{}).stl,base=st&&st.done&&+st.con?+st.con:(+v.amount||0);if(base)v.pay=Math.max(0,base-paid)}}catch(e){}return D};
/* v10.5.2 지출 넣기(용역비·관급자재 대금·기타) · 품의 후 원인행위 전 챙기기 */
function budPayOf(p){var b=budOf(p);if(!b.pay)b.pay={};return b.pay}
function eduTs(x,f){var e=(x&&x.edu||[]).filter(function(e){return e.form===f}).slice(-1)[0];return e?(e.ts||0):0}
var BUD_PAYK={'용역':'용역비 지급','관급':'관급자재 대금(조달청)','기타':'지급'};
var _budRows1052=budRows;budRows=function(p,noOv){var R=_budRows1052.apply(this,arguments),P=budPayOf(p);
  R.forEach(function(r){var L=P[r.key]||[];r.pays=L;var s=L.reduce(function(a,x){return a+budNum(x.amt)},0);if(s)r.paid=(r.paid||0)+s;
    var ts=r.kind==='용역'?eduTs(r.p,'design'):r.kind==='관급'?(eduTs(r.p,'gov')||(r.ord&&eduTs(r.p,'order'))):r.kind==='공사'?eduTs(r.p,'order'):0;
    if(r.ord&&!r.ct&&ts){r.noCt=ts;r.noCtD=Math.floor((Date.now()-ts)/86400000)}
    var c=budCur(r);if(r.ct&&(r.paid||0)<c){if(r.kind==='용역'&&(sdOf(r.p,'g_deliv')||hasDoc(r.p,'g_deliv')))r.payHint='설계 납품 끝 — 용역비를 지급했으면 지출로 넣으세요';else if(r.kind==='관급'&&r.dlv)r.payHint='납품요구 '+r.dlv+'건 — 대금을 지급했으면 지출로 넣으세요'}});
  return R};
var _budSt1052=budSt;budSt=function(r){if(r.noCt&&!r.ct)return '원인행위 대기 중';return _budSt1052.apply(this,arguments)};
var _budChecks1052=budChecks;budChecks=function(p,Sx){Sx=Sx||budSum(p);var C=_budChecks1052.call(this,p,Sx);
  Sx.R.forEach(function(r){if(!r.noCt||r.ct)return;var w=r.kind==='관급'?'납품요구':'계약';C.unshift([r.noCtD>=30?'bad':'warn',r.n+': 품의('+ymd(new Date(r.noCt))+', '+r.noCtD+'일째)는 했는데 원인행위('+w+')가 아직 없어요 — '+wonS(budCur(r))+'원이 원인행위 대기 중이라 품의 가능 금액에서 빠져 있어요.'])});return C};
function budPayForm(p,key){var R=budRows(p),r=R.filter(function(x){return x.key===key})[0];if(!r)return;var P=budPayOf(p);P[key]=P[key]||[];var L=P[key];
  closeSheet();var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});
  function draw(){var c=budCur(r),s=L.reduce(function(a,x){return a+budNum(x.amt)},0),base=(r.paid||0)-(r.pays||[]).reduce(function(a,x){return a+budNum(x.amt)},0),rem=Math.max(0,c-base-s);
    var h='<div class="es-box"><div class="es-h"><b>지출 넣기</b><button type="button" class="es-x" id="bpX" aria-label="닫기">✕</button></div><div class="es-b"><p class="v7-note"><b>'+esc(r.n)+'</b><br>원인행위 '+wonS(c)+'원 · 지출 '+wonS(base+s)+'원 · 남은 돈 '+wonS(rem)+'원</p>';
    h+=L.length?'<div class="bd-pl">'+L.map(function(x,i){return '<div><span>'+esc(x.date||'')+'</span><b>'+esc(x.memo||'')+'</b><em>'+wonS(budNum(x.amt))+'원</em><button type="button" class="chip" data-bpd="'+i+'">지우기</button></div>'}).join('')+'</div>':'';
    h+='<div class="bd-pf"><label>날짜<input type="date" id="bpD" value="'+ymd()+'"></label><label>금액<input type="text" inputmode="numeric" id="bpA" value="'+(rem?rem.toLocaleString():'')+'"></label><label class="w">내용<input type="text" id="bpM" value="'+esc(BUD_PAYK[r.kind]||'지급')+'"></label></div><div class="gv-act"><button type="button" class="v7-btn p" id="bpOk">지출로 넣기</button></div></div></div>';
    ov.innerHTML=h;$('bpX').addEventListener('click',closeSheet);
    ov.querySelectorAll('[data-bpd]').forEach(function(b){b.addEventListener('click',async function(){L.splice(+b.dataset.bpd,1);await save();draw()})});
    $('bpOk').addEventListener('click',async function(){var a=budNum($('bpA').value);if(!a){toast('금액을 넣어 주세요.');return}if(base+s+a>c+0.5&&!confirm('원인행위('+wonS(c)+'원)보다 지출이 많아져요. 그래도 넣을까요?'))return;L.push({id:pid(),date:$('bpD').value||ymd(),amt:a,memo:$('bpM').value.trim()});await save();closeSheet();toast('지출로 넣었어요.')})}
  async function save(){if(!L.length)delete P[key];budTouch(p);await PDB.save(S.projs);syncKick();if(S.tab==='bud')renderBud()}
  draw()}
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-bdpay]');if(!b)return;ev.preventDefault();ev.stopPropagation();var p=projById(b.dataset.bdpay);if(p)budPayForm(p,b.dataset.k)},true);
var _todayItems1052=todayItems;todayItems=function(){var R=_todayItems1052.apply(this,arguments);try{var seen={};(S.projs||[]).forEach(function(p){var k=p.biz||p.id;if(seen[k])return;seen[k]=1;budRows(p).forEach(function(r){if(r.noCt&&!r.ct&&r.noCtD>=14)R.unshift({d:ymd(new Date(r.noCt)),late:true,t:'원인행위 확인: '+r.n,s:'품의 '+r.noCtD+'일째 · '+(r.kind==='관급'?'납품요구':'계약')+' 아직 없음',go:'pj',p:r.p,key:'noct:'+r.key})})})}catch(e){}return R};
/* v10.5.3 사업관리카드(에듀파인) 줄을 집행 건에 붙여 원인행위·지출은 그 값으로 — 앱 품의·납품요구는 추정·대기 확인용 */
var BUD_TRW={'전기':/전기/,'통신':/통신|정보통신|방송|CCTV|네트워크/,'소방':/소방/};
function budEduFor(R,b){var E=((b&&b.edu&&b.edu.rows)||[]),used={},tr=R.filter(function(r){return r.kind==='공사'}).length;
  var t=function(e){return String((e.path||'')+' '+(e.cost||'')+' '+(e.txt||''))};
  var pick=function(r){var L=[];E.forEach(function(e,i){if(used[i])return;var x=t(e),mp=b.map&&b.map[eduRk(e)];if(mp&&mp!=='mine'&&mp!=='dsg')return;var tw=r.trade&&BUD_TRW[r.trade];
      var ok=r.kind==='용역'?(/설계|용역/.test(x)&&!/관급|공사비/.test(x)):r.kind==='관급'?(/관급/.test(x)&&(tw?tw.test(x):true)):r.kind==='공사'?(!/관급|설계|감리|용역/.test(x)&&(tw?tw.test(x):tr===1)):false;
      if(ok){used[i]=1;L.push(e)}});return L};
  ['관급','용역','공사'].forEach(function(k){R.forEach(function(r){if(r.kind!==k)return;var L=pick(r);if(!L.length)return;r.eRows=L;r.eCm=L.reduce(function(a,e){return a+(e.commit||0)},0);r.eSp=L.reduce(function(a,e){return a+(e.spent||0)},0);r.eCur=L.reduce(function(a,e){return a+(e.cur||0)},0);r.eOn=1;r.paidApp=r.paid||0;r.paid=r.eSp;if(r.eCm&&!r.ct){r.ct=r.eCm;r.ctE=1;r.noCt=0}})})}
var _budRows1053=budRows;budRows=function(p,noOv){var R=_budRows1053.apply(this,arguments);try{budEduFor(R,budOf(p))}catch(e){}return R};
var budPayBtn=function(r){return r.eOn&&(r.eCm||r.eSp)?'<div class="bd-pay"><em class="bd-eo">원인행위·지출: 사업관리카드 '+wonS(r.eCm)+' · '+wonS(r.eSp)+'</em></div>':''};
var _budChecks1053=budChecks;budChecks=function(p,Sx){Sx=Sx||budSum(p);var C=_budChecks1053.call(this,p,Sx);if(Sx.R.some(function(r){return r.eOn}))C=C.filter(function(c){return !/^전통소 (지출|원인행위): 에듀파인/.test(c[1])});
  Sx.R.forEach(function(r){if(r.eOn&&r.ct&&!r.ctE&&r.eCm&&Math.abs(r.eCm-r.ct)>1000)C.push(['warn',r.n+': 원인행위가 앱 '+wonS(r.ct)+'원 · 사업관리카드 '+wonS(r.eCm)+'원으로 달라요(설계변경·계약서 확인).']);if(r.eOn&&r.kind==='공사'&&r.paidApp&&Math.abs(r.paidApp-r.eSp)>1000)C.push(['warn',r.n+': 지출이 앱 품의 '+wonS(r.paidApp)+'원 · 사업관리카드 '+wonS(r.eSp)+'원 — 지출 처리 중이거나 품의가 빠졌어요.'])});return C};
