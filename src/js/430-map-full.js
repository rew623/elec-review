/* ===================== v9.2 현장 지도 새로(사업노트 지도 바탕 — 사용자: '지도가 불편하다, 사업노트 방식으로, 필요한 것만 넣고 디자인은 새로') =====================
   전체 화면 지도(위: 검색·칩, 오른쪽: 지도 종류·내 위치·설정) + 아래에서 끌어 올리는 시트(학교: 한눈에·공사·건물·사진·기록 / 학교를 안 골랐을 때: 감독할 현장 목록)
   PC(1100px↑)는 왼쪽 지도 + 오른쪽 판. 학교 자료(통합정보망 건물정보·지도·공사대장·내진·공간·용지)는 사업노트 백업(.saeop)에서 원주만 뽑아 이 기기(IndexedDB 'sndata')에만 —
   공개 저장소에 넣지 않는다(내진 미확보 같은 업무 자료). 드라이브 동기화를 켰으면 'VOLT 동기화/school-data.json'으로 다른 기기와 나눔. */
var SN={d:null,p:null};
function snLoad(){if(SN.d)return Promise.resolve(SN.d);if(SN.p)return SN.p;SN.p=PDB.tx('meta','readonly',function(o){return o.get('sndata')}).then(function(v){SN.d=v||null;SN.p=null;return SN.d}).catch(function(){SN.p=null;return null});return SN.p}
function snSave(d){var g=d.gw;delete d.gw;SN.d=d;WJ.snC={};if(g)gwSave(g).catch(function(e){console.warn(e)});return PDB.tx('meta','readwrite',function(o){o.put(d,'sndata')})}
function snNorm(n){return String(n||'').replace(/\s/g,'').replace(/^강원(특별자치도)?/,'').replace(/\(.*?\)/g,'')}
async function snFromFile(f){
  var buf=await f.arrayBuffer(),z=await unzipEntries(buf);
  if(z.names.some(function(n){return /GW_TSX_\w+\.shp$/i.test(n)})){var all=[];for(var n of z.names)if(/\.(shp|dbf)$/i.test(n))all.push({name:n.split('/').pop(),u8:await z.bin(n)});buf=null;return snFromTsx(TSXR.parse(all),f.name)}
  var txt=await z.get('pack.json');buf=null;
  if(!txt)throw new Error('사업노트 백업(.saeop)이나 통합정보망 지도 묶음(GW_TSX_….shp zip)이 아니에요.');
  var j=JSON.parse(txt);txt=null;var st=j.storage||{};
  var G=function(k){var v=st[k];if(typeof v==='string'&&/^[\[{]/.test(v))try{v=JSON.parse(v)}catch(e){}return v||null};
  await wjLoad();var ids={},byNm={};(WJ.rows||[]).forEach(function(r){ids[r.id]=r;byNm[snNorm(r.name)]=r.id});
  var out={v:1,at:new Date().toISOString(),file:f.name,src:{},B:{},T:{},L:{},E:{},C:null,SP:{},LD:{},SH:{}};
  var pk=G('bldPick');if(pk&&pk.list){out.src.bld='건물정보 '+(pk.srcDate||String(pk.at||'').slice(0,10));pk.list.forEach(function(x){if(!ids[x.id])return;(out.B[x.id]=out.B[x.id]||[]).push([x.code||'',x.name||'',x.use||'',x.st||'',x.safe||'',x.up||0,x.dn||0,x.area||0,x.ba||0,String(x.apr||'')])})}
  var tx=G('bldTsx');if(tx&&tx.b)snTsxInto(out,tx,ids,byNm);
  var eq=G('bldEq');if(eq&&eq.rows&&eq.cols){out.src.eq='내진 '+(eq.asOf||'');var ci={};eq.cols.forEach(function(k,i){ci[k]=i});eq.rows.forEach(function(x){if(!/원주/.test(String(x[ci.of]||'')))return;var o={};['sc','nm','st','dsg','gr','pe','peY','ds','dsY','cs','csY','pY','dY','wY'].forEach(function(k){var v=ci[k]!=null?x[ci[k]]:null;if(v!=null&&v!=='')o[k]=v});if(x[ci.bc])out.E[x[ci.bc]]=o})}
  var con=G('bldCon');if(con&&con.rows&&con.cols){out.src.con='공사대장 '+(con.asOf||'')+'까지';out.C={cols:con.cols,rows:con.rows.filter(function(r){return r[0]==='원주'})}}
  var sp=G('bldSpace'),ld=G('bldLand');Object.keys(ids).forEach(function(id){if(sp&&sp[id])out.SP[id]=sp[id];if(ld&&ld[id])out.LD[id]=ld[id]});
  j=null;st=null;
  if(!Object.keys(out.B).length&&!Object.keys(out.T).length&&!(out.C&&out.C.rows.length))throw new Error('이 백업에는 통합정보망 자료(건물정보·지도·공사대장)가 없어요.');
  return out}
function snSum(d){if(!d)return '';var n=Object.keys(d.B||{}).length,b=Object.keys(d.T||{}).length,c=d.C?d.C.rows.length:0,e=Object.keys(d.E||{}).length;return [n?'학교 '+n+'곳 건물정보':'',b?'건물 모양 '+b+'동':'',e?'내진 '+e+'동':'',c?'공사 이력 '+c.toLocaleString()+'건':''].filter(Boolean).join(' · ')}
function snImportPick(){pickFile('.saeop,.zip,application/zip,application/x-zip-compressed',function(F){snTake(F[0])})}
async function snCloudUp(){try{if(!SN.d||typeof syncOn!=='function'||!syncOn())return;var fo=await cloudFolder(),gw=await gwLoad(),blob=await gzBlob(JSON.stringify(gw?Object.assign({},SN.d,{gw:gw}):SN.d)),id=ls('ed-sn-gid'),r=null;if(id)try{r=await gUp({},blob,id)}catch(e){r=null}if(!r)r=await gUp({name:'school-data.json',parents:[fo]},blob);if(r&&r.id)ls('ed-sn-gid',r.id)}catch(e){console.warn('학교 자료 올리기',e)}}
async function snCloudDown(force){try{if(typeof syncOn!=='function'||!syncOn()){if(force)toast('먼저 구글 드라이브를 연결해 주세요 — 설정 › 구글 연결.');return}if(!force&&Date.now()-(+ls('ed-sn-chk')||0)<36e5)return;if(!force&&syncPol().wifi&&netCell())return;ls('ed-sn-chk',Date.now());if(force)toast('드라이브에서 학교 자료를 찾는 중…',2500);var fo=await cloudFolder(),q=encodeURIComponent("name='school-data.json' and trashed=false and '"+fo+"' in parents");
    var L=await gApi('https://www.googleapis.com/drive/v3/files?q='+q+'&fields=files(id,modifiedTime)&orderBy=modifiedTime%20desc'),f=L&&L.files&&L.files[0];if(!f){if(force)toast('드라이브에 아직 학교 자료가 없어요. 사업노트 백업을 넣은 기기(PC)에서 드라이브 동기화를 켜면 올라가요.',6000);return}await snLoad();if(SN.d&&Date.parse(SN.d.at)>=Date.parse(f.modifiedTime)-12e4){if(force)toast('이미 최신 학교 자료예요.');return}
    var d=JSON.parse(await blobText(await gDown(f.id)));if(d&&d.v){await snSave(d);ls('ed-sn-gid',f.id);toast('다른 기기에서 넣은 학교 자료(통합정보망)를 받았어요.');try{if(S.tab==='map'){if(WJ.sel)wjPanel(WJ.sel,WJ.tab);else if(typeof wjfHome==='function')renderMap()}}catch(e2){}}}catch(e){if(force)toast('학교 자료를 못 받았어요 — '+e.message)}}


/* 학교 하나의 자료 묶음: 건물(통합정보망 건물정보+지도 모양+내진+공간, 없으면 GIS 내장) · 학교 땅 · 공사 이력 */
function dec6(a){var o=[],x=0,y=0;for(var i=0;i+1<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x/1e6,y/1e6])}return o}
function wjCen(R){var n=R.length,x=0,y=0;R.forEach(function(q){x+=q[0];y+=q[1]});return [y/n,x/n]}
function wjFace(R){if(!R||R.length<3)return null;var la=R[0][1]*Math.PI/180,best=0,az=0,sec=0;for(var i=0;i+1<R.length;i++){var dx=(R[i+1][0]-R[i][0])*Math.cos(la),dy=R[i+1][1]-R[i][1],L=dx*dx+dy*dy;if(L>best){sec=best;best=L;az=Math.atan2(dx,dy)*180/Math.PI}else if(L>sec)sec=L}
  var n1=(az+90+360)%360,n2=(n1+180)%360,d=function(a){var t=Math.abs(a-180);return t>180?360-t:t},f=d(n1)<=d(n2)?n1:n2,N=['북','북동','동','남동','남','남서','서','북서'];return {az:Math.round(f),txt:N[Math.round(f/45)%8]+'향',sq:sec/best>.7}}
function wjEqTag(o){if(!o)return null;var need=o.st==='내진보강필요'&&o.cs!=='완료';return need?'미확보':o.cs==='완료'?'보강완료':'확보'}
function wjEqLong(o){if(!o)return '';var t=wjEqTag(o),pl=[o.pY?'평가 '+o.pY:'',o.dY?'설계 '+o.dY:'',o.wY?'공사 '+o.wY:''].filter(Boolean).join(' · ');return t==='미확보'?'보강 필요'+(pl?' (계획 '+pl+')':''):t==='보강완료'?'보강공사 완료'+(o.csY?' ('+o.csY+')':''):o.st==='내진설계'?'건축 때 내진설계':'성능평가로 확보'+(o.peY?' ('+o.peY+')':'')}
function wjEqChip(o){var t=wjEqTag(o);return t?'<span class="wjb-eq '+(t==='미확보'?'no':t==='보강완료'?'fix':'ok')+'">'+t+'</span>':''}
function wjAgeC(y){return y==null?'#BDB6A8':y>=50?'#B3261E':y>=40?'#E0533D':y>=30?'#F2A33A':y>=20?'#E9D58A':'#7DB46C'}
/* 지도 자료의 건물 한 줄 [이름,지상,지하,연면적,건축면적,사용승인,모양,학교코드,용도,구조,안전등급,내진설계 Y/N] */
function snBt(b){return [b.nm||'',b.fl||0,b.dn||0,b.fa||0,b.ba||0,String(b.apr||''),b.g||[],b.s||'',b.us||'',b.st||'',b.sf||'',b.eq||'']}
function snBo(c,t,eq){var R=(t[6]||[]).map(dec6).filter(function(q){return q.length>2});return {code:c,n:t[0],use:t[8]||'',str:t[9]||'',safe:t[10]||'',up:+t[1]||0,dn:+t[2]||0,fa:+t[3]||0,ba:+t[4]||0,apr:t[5],rings:R,c:R.length?wjCen(R[0]):null,eq:eq,eqd:t[11]||'',sp:null,src:'통합정보망 지도'}}
function snCon(d,name){if(!d.C||!d.C.rows)return [];var ci={};d.C.cols.forEach(function(k,i){ci[k]=i});var me=snNorm(name);return d.C.rows.filter(function(x){var s=snNorm(x[ci.sc]);return s===me||(s.indexOf(me)===0&&s.length-me.length<8)}).map(function(x){return {nm:x[ci.nm],kd:x[ci.kd]||'',gb:x[ci.gb]||'',ty:x[ci.ty]||'',c:x[ci.c]||'',s:x[ci.s]||'',e:x[ci.e]||'',d:x[ci.d]||'',amt:+x[ci.amt]||0,fin:+x[ci.fin]||0,st:x[ci.st]||'',co:x[ci.co]||'',how:x[ci.how]||''}}).sort(function(a,b){return String(b.c||b.s).localeCompare(String(a.c||a.s))})}
async function wjSchool(r){WJ.snC=WJ.snC||{};if(WJ.snC[r.id])return WJ.snC[r.id];await snLoad();var d=SN.d,SB=r.gw?[]:await wjSbOf(r.id),out=r.gw?await gwSchool(r):{B:[],lots:[],con:[],land:null,F:d&&d.F&&d.F[r.id]||[],src:'GIS'};
  if(d&&!r.gw){var Bs=(d.B||{})[r.id]||[],seen={};
    Bs.forEach(function(x){var t=(d.T||{})[x[0]],R=t?(t[6]||[]).map(dec6).filter(function(q){return q.length>2}):[];seen[x[0]]=1;
      out.B.push({code:x[0],n:x[1],use:x[2]||t&&t[8]||'',str:x[3]||t&&t[9]||'',safe:x[4]||t&&t[10]||'',eqd:t&&t[11]||'',up:+x[5]||0,dn:+x[6]||0,fa:+x[7]||0,ba:+x[8]||0,apr:x[9]||(t?t[5]:''),rings:R,c:R.length?wjCen(R[0]):null,eq:(d.E||{})[x[0]]||null,sp:((d.SP||{})[r.id]||{})[x[1]]||null,src:'통합정보망'})});
    var sh={};Object.keys(d.SH||{}).forEach(function(k){if(d.SH[k]===r.id)sh[k]=1});
    Object.keys(d.T||{}).forEach(function(c){var t=d.T[c];if(seen[c]||!sh[t[7]])return;out.B.push(snBo(c,t,(d.E||{})[c]||null))});
    if(out.B.length)out.src='통합정보망';
    Object.keys(d.L||{}).forEach(function(c){var l=d.L[c],P=(l[4]||[]).map(function(pg){return pg.map(dec6)});if(!P.length)return;var mine=sh[l[5]]||P.some(function(pg){return pg[0]&&wjInRing(r.lng,r.lat,pg[0])});if(mine)out.lots.push({nm:l[0],a:l[1],bcr:l[2],far:l[3],P:P,jb:l[6]})});
    out.land=(d.LD||{})[r.id]||null;
    out.con=snCon(d,r.name)}
  if(!out.B.length)out.B=SB.map(function(b){var fl=String(b.fl||''),up=+(fl.match(/지상\s*(\d+)/)||[0,0])[1],dn=+(fl.match(/지하\s*(\d+)/)||[0,0])[1];return {code:'',n:b.n,use:b.use||'',str:b.str||'',safe:'',up:up,dn:dn,fa:b.ga||0,ba:b.ba||0,apr:b.apr||'',rings:[b.ring],c:b.c,eq:null,sp:null,src:'GIS'}});
  /* 통합정보망 건물이 있으면 그것만(사업노트와 같게) — GIS는 이 기기에 통합정보망 자료가 없을 때만 */
  out.B.forEach(function(b){b.age=wjAge(b.apr);if(!b.c&&b.rings[0])b.c=wjCen(b.rings[0])});
  out.B.sort(function(a,b){return (b.fa||0)-(a.fa||0)});WJ.snC[r.id]=out;return out}

/* ---------- 화면 틀 ---------- */
function wjfIco(n){var P={back:'<path d="M15 18l-6-6 6-6"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',layers:'<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',me:'<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8"/>',more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'};return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(P[n]||'')+'</svg>'}
var WJF_BM=[['hyb','위성+지명'],['sat','위성'],['map','일반'],['cad','지적도']];

/* ---------- 아래 시트(폰: 끌어 올리기 — 조금·반·크게 / PC: 오른쪽 판) ---------- */
function wjfWide(){return innerWidth>=1100}
function wjfSnHtml(){var d=SN.d;return '<div class="wjs-sn">'+(d?'<b>넣은 자료</b><small>'+esc(snSum(d))+'</small><small>'+esc(Object.keys(d.src||{}).map(function(k){return d.src[k]}).join(' · '))+' — '+esc(String(d.at).slice(0,10))+' 넣음</small>'+(gwN()?'<small>강원 다른 학교·기관 '+gwN().s.toLocaleString()+'곳 · 건물 '+gwN().b.toLocaleString()+'동</small>':''):'<b>통합정보망 자료가 아직 없어요</b><small>통합정보망 지도 묶음(GW_TSX_….shp가 든 zip)을 넣으면 강원 모든 학교의 건물 모양·용도·구조·안전등급이, 사업노트 백업(.saeop)을 넣으면 내진·공간·지난 공사 이력까지 떠요. 파일을 화면에 끌어다 놓아도 돼요. 내진 같은 업무 자료라 앱 저장소엔 넣지 않고 이 기기(드라이브 동기화를 켰으면 내 드라이브)에만 둬요.</small>')+'<button type="button" class="v7-btn s'+(d?'':' p')+'" data-snimp="1">'+(d?'새 파일로 바꾸기':'파일 넣기')+'</button>'+(d?' <button type="button" class="v7-btn s" data-snclr="1">지우기</button>':'')+'</div>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-snimp]');if(b)snImportPick();var c=e.target.closest&&e.target.closest('[data-sndl]');if(c)snCloudDown(true)});
var _wjTabSum92=wjTabSum;wjTabSum=function(r,D){return wjNoSnHtml()+_wjTabSum92.apply(this,arguments)};
var _wjTabBld92=wjTabBld;wjTabBld=function(r,D){return wjNoSnHtml()+_wjTabBld92.apply(this,arguments)};

/* 학교 시트 */
var WJT=[['sum','한눈에'],['con','공사'],['bld','건물'],['ph','사진·기록']];
function wjDrawSchool(r,D){var A=WJ.A;(WJ.selB||[]).forEach(function(h){h.rm()});WJ.selB=[];if(!A)return;WJ.bldR=r.id;WJ.blds=D.B.map(function(b){return {n:b.n,fl:b.up?'지상 '+b.up+'층':'',c:b.c,ring:b.rings[0]}});
  var kc=WJ_K[wjKind(r)]||'#1A73E8';
  D.lots.forEach(function(l){l.P.forEach(function(pg){WJ.selB.push(A.poly(pg,{c:kc,w:3,f:.05},null))})});
  (D.F||[]).forEach(function(f){(f[4]||[]).map(dec6).forEach(function(q){WJ.selB.push(A.line(q.map(function(c){return [c[1],c[0]]}),'#B45309'))})});
  D.B.forEach(function(b,i){if(!b.rings.length)return;var mis=b.eq&&wjEqTag(b.eq)==='미확보';WJ.selB.push(A.poly(b.rings,{c:'#ffffff',w:3,o:.9,f:0},null));WJ.selB.push(A.poly(b.rings,{c:mis?'#B3261E':'#2B3440',w:mis?2:1.2,fc:wjAgeC(b.age),f:.82},function(){wjBldCard(r.id,i)}))})}
var _wjBldCard92b=wjBldCard;wjBldCard=function(id,i){var r=_wjBldCard92b.apply(this,arguments);try{if(WJ.hiB)WJ.hiB.rm();WJ.hiB=null;var D=(WJ.snC||{})[id],b=D&&D.B[i];if(b&&b.rings.length&&WJ.A)WJ.hiB=WJ.A.poly(b.rings,{c:'#FFD43B',w:4,f:0,z:5},null)}catch(e){}return r};
var _wjBcClose92=wjBcClose;wjBcClose=function(){if(WJ.hiB){WJ.hiB.rm();WJ.hiB=null}return _wjBcClose92.apply(this,arguments)};
function wjTabHtml(r,D){var t=WJ.tab||'sum';return t==='con'?wjTabCon(r,D):t==='bld'?wjTabBld(r,D):t==='ph'?wjTabPh(r,D):wjTabSum(r,D)}
function wjTabSum(r,D){var st=siOf(r),B=D.B,age=r.open?new Date().getFullYear()-(+String(r.open).slice(0,4)):null,fa=B.reduce(function(a,b){return a+(b.fa||0)},0),old=B.filter(function(b){return b.age!=null}).sort(function(a,b){return b.age-a.age})[0],hi=B.slice().sort(function(a,b){return (b.up||0)-(a.up||0)})[0];
  var E=B.filter(function(b){return b.eq}),eqNo=E.filter(function(b){return wjEqTag(b.eq)==='미확보'}),sf=B.filter(function(b){return /^[C-E]$/.test(b.safe)}),land=(D.land||[]).filter(function(l){return /교지|교사/.test(l.gb||l.nm||'')}),la=land.reduce(function(a,l){return a+(+l.a||0)},0)||D.lots.reduce(function(a,l){return a+(+l.a||0)},0);
  var h='<div class="wjs-tags"><span>'+esc(r.kind||'')+'</span><span>'+esc(r.est||'')+'</span>'+(r.br&&r.br!=='본교'?'<span>'+esc(r.br)+'</span>':'')+(age!=null?'<span>개교 '+esc(String(r.open).slice(0,4))+' ('+age+'년)</span>':'')+(r.gw&&r.state!=='운영'?'<span>'+esc(r.state)+'</span>':'')+'</div>';
  h+='<div class="wjs-addr">'+ico('pin')+'<span>'+esc(r.road||'')+(r.jibun?' <small>('+esc(r.jibun)+')</small>':'')+'</span></div>';
  h+='<div class="wjs-kpi">'+(st?'<div class="a"><i>학생</i><b>'+st.stu.toLocaleString()+'<em>명</em></b><small>'+[st.cls?st.cls+'학급':'',st.avg?'학급당 '+st.avg:'',st.sp?'특수 '+st.sp:''].filter(Boolean).join(' · ')+'</small></div>':'<div class="a"><i>학생</i><b>—</b><small>'+(r.gw?'자료 없음':'학교알리미 공시 없음')+'</small></div>')+
    '<div><i>건물</i><b>'+(B.length||'—')+'<em>'+(B.length?'동':'')+'</em></b><small>'+(fa?'연면적 '+Math.round(fa).toLocaleString()+'㎡':(B.length?'면적 자료 없음':'건물 자료 없음'))+'</small></div>'+
    (old?'<div><i>가장 오래된 동</i><b style="color:'+wjAgeC(old.age)+'">'+old.age+'<em>년</em></b><small>'+esc(old.n)+' · '+esc(String(old.apr).slice(0,4))+'</small></div>':'')+
    (hi&&hi.up?'<div><i>가장 높은 동</i><b>'+hi.up+'<em>층</em></b><small>'+esc(hi.n)+(hi.dn?' · 지하 '+hi.dn:'')+'</small></div>':'')+
    (E.length?'<div class="'+(eqNo.length?'w':'')+'"><i>내진</i><b>'+(E.length-eqNo.length)+'<em>/'+E.length+'동 확보</em></b><small>'+(eqNo.length?'미확보 '+eqNo.map(function(b){return b.n}).slice(0,2).join(', ')+(eqNo.length>2?' 외 '+(eqNo.length-2):''):'모두 확보')+'</small></div>':'')+
    (la?'<div><i>학교 땅</i><b>'+Math.round(la).toLocaleString()+'<em>㎡</em></b><small>'+(D.lots[0]&&D.lots[0].bcr?'건폐율 '+(+D.lots[0].bcr).toFixed(1)+'% · 용적률 '+(+D.lots[0].far).toFixed(1)+'%':'교지')+'</small></div>':'')+
    (sf.length?'<div class="w"><i>안전등급</i><b>'+sf.map(function(b){return b.safe}).sort().reverse()[0]+'<em>등급 '+sf.length+'동</em></b><small>'+esc(sf.map(function(b){return b.n}).slice(0,2).join(', '))+'</small></div>':'')+'</div>';
  var site=siteById(r.id);if(site){var ss=wjSiteSt(site);h+='<div class="wjs-sec">추진 중인 공사 <small>'+ss.T.length+'건</small></div>'+ss.T.map(function(u){var c=u.c,p=u.p;return '<button type="button" class="wjs-pj" data-wjt="con" style="--st:'+WJ_SS[u.k][1]+'"><span class="wjs-pjt"><i style="background:'+WJ_SS[u.k][1]+'">'+WJ_SS[u.k][0]+'</i><b>'+esc(p.trade||'공사')+'</b><small>'+esc(wjDur(u)||'')+'</small></span><span class="wjs-pjn">'+esc(p.name)+'</span><span class="wjs-pjm">'+esc([c&&c.contractor,c&&c.amount?wonK(c.amount):'',u.pct!=null?'공기 '+u.pct+'%':''].filter(Boolean).join(' · ')||'공사 계약 전')+'</span>'+(u.pct!=null?'<span class="wj-bar"><i style="width:'+u.pct+'%"></i></span>':'')+'</button>'}).join('')}
  var hist=D.con.filter(function(x){return /전기|통신|소방/.test(x.kd)});if(D.con.length)h+='<button type="button" class="wjs-more" data-wjt="con">지난 공사 '+D.con.length+'건'+(hist.length?' (전기·통신·소방 '+hist.length+'건)':'')+' — 최근: '+esc(String(D.con[0].nm||'').slice(0,26))+' ›</button>';
  h+='<div class="wjs-act">'+(site?'<button type="button" class="v7-btn s p" data-wjtrip="'+esc(wjSiteSt(site).T.map(function(u){return u.p.id}).join(','))+'">출장에 담기</button><button type="button" class="v7-btn s" data-wjcam="'+esc(wjSiteSt(site).T[0].p.id)+'">찍기</button>':'')+'<a class="v7-btn s" target="_blank" rel="noopener" href="https://map.kakao.com/link/to/'+encodeURIComponent(r.name)+','+r.lat+','+r.lng+'">길찾기</a><a class="v7-btn s" target="_blank" rel="noopener" href="https://map.kakao.com/link/roadview/'+r.lat+','+r.lng+'">로드뷰</a><a class="v7-btn s" target="_blank" rel="noopener" href="https://www.schoolinfo.go.kr/ei/ss/Pneiss_a01_l0.do?SEARCH_KIND=&SEARCH_SCHUL_NM='+encodeURIComponent(r.name)+'">학교알리미</a></div>';
  var bd=wjBids(r).slice(0,3);if(bd.length)h+='<div class="wjs-sec">나라장터</div>'+bd.map(function(x){return '<div class="mini">· '+esc(x.name)+(x.budget?' · '+wonK(x.budget):'')+(x.opengDt?' · 개찰 '+esc(String(x.opengDt).slice(5,10)):'')+'</div>'}).join('');
  h+=wjSrcHtml(D,st);return h}
function wjSrcHtml(D,st){var d=SN.d;return '<div class="mini wjs-src">자료: 학교 = '+(D.gw?'통합정보망 지도':'한국교육시설안전원 표준데이터')+' · 건물 = '+(D.src!=='GIS'&&(D.gw||!(d&&(d.src||{}).bld))?'통합정보망 지도(SHP)':D.src==='GIS'?'국토교통부 GIS건물통합정보(2026.10)':'교육시설 통합정보망('+esc([(d.src||{}).bld,(d.src||{}).eq].filter(Boolean).join(' · '))+')')+(st&&st.tsx?' · 학생 = 통합정보망':st&&SI.d?' · 학생 = 학교알리미 '+esc(String(SI.d.yr))+'년 공시':'')+(d?'':' · <button type="button" class="linkbtn" data-snimp="1">통합정보망 자료 넣기</button>')+'</div>'}
function wjTabCon(r,D){var site=siteById(r.id),h='';
  if(site){var ss=wjSiteSt(site);h+='<div class="wjs-sec">추진 중인 공사 <small>'+ss.T.length+'건</small></div>'+ss.T.map(wjProjHtml).join('')+'<div class="wjs-act"><button type="button" class="v7-btn s" data-wjsf="'+esc(r.id)+'">공사 동·내용 정하기</button></div>'}
  else h+='<div class="wjs-empty">이 학교에 추진 중인 내 사업이 없어요.</div>';
  var f=WJ.cf||'eft',L=D.con.filter(function(x){return f==='all'||/전기|통신|소방/.test(x.kd)}),sum=L.reduce(function(a,x){return a+(x.fin||x.amt||0)},0);
  h+='<div class="wjs-sec">지난 공사 <small>통합정보망 공사대장</small></div>';
  if(!SN.d||!SN.d.C){h+='<div class="wjs-empty">통합정보망 공사대장을 넣으면 이 학교에서 했던 공사(공사명·업체·금액·준공)가 여기 떠요.<br><button type="button" class="v7-btn s p" data-snimp="1" style="margin-top:8px">사업노트 백업 넣기</button></div>';return h}
  h+='<div class="wjs-seg"><button type="button" data-wjcf="eft" aria-pressed="'+(f==='eft')+'">전기·통신·소방</button><button type="button" data-wjcf="all" aria-pressed="'+(f==='all')+'">전체 '+D.con.length+'</button></div>';
  if(!L.length)return h+'<div class="wjs-empty">기록된 공사가 없어요.</div>';
  h+='<div class="mini" style="margin:2px 0 8px">'+L.length+'건 · 합계 '+wonK(sum)+'</div><div class="wjs-hist">';var yy='';
  L.forEach(function(x,i){var y=String(x.c||x.s||'').slice(0,4);if(y!==yy){h+='<div class="wjs-yr"'+(i>=12?' hidden':'')+'>'+(y||'날짜 없음')+'</div>';yy=y}
    var kd=String(x.kd||'').split(',')[0];h+='<div class="wjs-h1"'+(i>=12?' hidden':'')+'><span class="wjs-kd" data-k="'+esc(kd)+'">'+esc(kd||'기타')+'</span><div><b>'+esc(x.nm)+'</b><small>'+esc([x.co,x.fin||x.amt?wonK(x.fin||x.amt):'',x.d?'준공 '+x.d.slice(2).replace(/-/g,'.'):x.e?'준공 예정 '+x.e.slice(2).replace(/-/g,'.'):'',x.st&&x.st!=='준공'?x.st:''].filter(Boolean).join(' · '))+'</small></div></div>'});
  h+='</div>'+(L.length>12?'<button type="button" class="ck-more2" data-wjhm="1">더 보기 <b>'+(L.length-12)+'</b> ⌄</button>':'');return h}
function wjTabBld(r,D){var B=D.B;if(!B.length)return '<div class="wjs-empty">건물 자료가 없어요.</div>'+wjSrcHtml(D,null);
  var h='<div class="mini" style="margin:2px 0 8px">'+B.length+'동 · 누르면 지도에서 그 동을 보여 줘요'+(D.src==='GIS'?' · 통합정보망 자료를 넣으면 구조·내진·안전등급까지':'')+'</div>';
  h+=B.map(function(b,i){return '<button type="button" class="wjs-b1" data-wjbk="'+i+'"><span class="wjs-age" style="--c:'+wjAgeC(b.age)+'">'+(b.age!=null?b.age+'<small>년</small>':'—')+'</span><span class="wjs-bt"><b>'+esc(b.n||'이름 없음')+'</b><small>'+esc([b.use,b.str,b.up?'지상 '+b.up+(b.dn?'·지하 '+b.dn:'')+'층':'',b.fa?Math.round(b.fa).toLocaleString()+'㎡':''].filter(Boolean).join(' · '))+'</small></span><span class="wjs-bc">'+wjEqChip(b.eq)+(b.safe&&b.safe!=='-'?'<span class="wjb-sf" data-g="'+esc(b.safe)+'">'+esc(b.safe)+'</span>':'')+'</span></button>'}).join('');
  if((D.F||[]).length)h+='<div class="wjs-sec">옹벽·비탈 <small>'+D.F.length+'곳</small></div>'+D.F.map(function(f){return '<div class="mini">· '+esc(f[0]||f[1])+' — '+[f[1],f[2]?'길이 '+Math.round(f[2])+' m':'',f[3]?'높이 '+(+f[3].toFixed(1))+' m':''].filter(Boolean).join(' · ')+'</div>'}).join('');
  return h+wjSrcHtml(D,null)}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-wjt],[data-wjcf],[data-wjbk],[data-wjhm],[data-wjkd]');if(!b||!$('v-map'))return;var d=b.dataset;
  if(d.wjt){if(!WJ.sel)return;WJ.tab=d.wjt;wjPanel(WJ.sel,d.wjt);var pn=$('wjPn');if(pn&&pn.dataset.st==='peek')wjsSet('half')}
  else if(d.wjcf){WJ.cf=d.wjcf;wjPanel(WJ.sel,'con')}
  else if(d.wjhm){var box=b.previousElementSibling;if(box)box.querySelectorAll('[hidden]').forEach(function(x){x.hidden=false});b.remove()}
  else if(d.wjkd){WJ.kd=WJ.kd===d.wjkd?null:d.wjkd;wjChips();wjMarks()}
  else if(d.wjbk!=null&&WJ.sel){var D=(WJ.snC||{})[WJ.sel],B=D&&D.B[+d.wjbk];if(!B)return;if(B.c&&WJ.A){WJ.A.view(B.c[0],B.c[1],18)}if(!wjfWide())wjsSet('peek');setTimeout(function(){wjBldCard(WJ.sel,+d.wjbk)},120)}});

/* 건물 카드(지도 위에 뜸) — 용도·구조·내진·향·층·면적·사용승인·안전등급·공간 */
function wjBcPos(){var bc=$('wjBc'),pn=$('wjPn');if(!bc||bc.hidden||wjfWide())return;bc.style.bottom=((pn?pn.offsetHeight:0)+10)+'px'}
function wjBcClose(){var bc=$('wjBc');if(bc){bc.hidden=true;bc.innerHTML=''}}
function wjBldCard(id,i){var r=wjFind(id),D=(WJ.snC||{})[id],b=D&&D.B[i],bc=$('wjBc');if(!r||!b||!bc)return;if(WJ.A)WJ.A.close();
  var row=function(k,v){return v==null||v===''?'':'<tr><th>'+k+'</th><td>'+v+'</td></tr>'},f=wjFace(b.rings[0]),sp=b.sp,site=siteById(id),inCon=site&&siteSibs(site).some(function(p){return siteOf(p).bld.some(function(x){return x.n===b.n})});
  bc.innerHTML='<div class="wjb-h"><b>'+esc(b.n||'건물')+'</b><button type="button" class="wjs-x" data-wjbcx="1" aria-label="닫기">'+wjfIco('x')+'</button></div><div class="wjb-s">'+esc(wjShort(r.name))+(b.age!=null?' · <span class="wjb-age" style="--c:'+wjAgeC(b.age)+'">'+b.age+'년</span>':'')+(inCon?' · <b class="wjb-con">공사 동</b>':'')+'</div>'+
    '<table class="wjb-t">'+row('용도',esc(b.use||''))+row('구조',esc(b.str||''))+(b.eq?row('내진',wjEqChip(b.eq)+' <small>'+esc(wjEqLong(b.eq))+'</small>'):b.eqd?row('내진설계',b.eqd==='Y'?'했음 <small>(지도 자료)</small>':'표시 없음 <small>(지도 자료 — 보강 여부는 안 나와요)</small>'):'')+(f?row('향',f.txt+' <small>('+f.az+'°'+(f.sq?' · 거의 정사각형':'')+' · 지도 윤곽 긴 변 기준)</small>'):'')+row('층',b.up?'지상 '+b.up+'층'+(b.dn?' · 지하 '+b.dn+'층':''):'')+row('연면적',b.fa?Math.round(b.fa*100/100).toLocaleString()+'㎡':'')+row('건축면적',b.ba?Math.round(b.ba).toLocaleString()+'㎡':'')+row('사용승인',b.apr?esc(String(b.apr).replace(/^(\d{4})-?(\d{2})-?(\d{2}).*/,function(m,y,mo,d){return y+'.'+(+mo)+'.'+(+d)+'.'})):'')+row('안전등급',b.safe&&b.safe!=='-'?esc(b.safe):'')+(sp?row('공간',(sp.sn||0)+'개 · '+Math.round(sp.sa||0).toLocaleString()+'㎡'+(sp.use?' <small>('+esc(sp.use)+')</small>':'')):'')+'</table>'+
    '<div class="wjb-a">'+(site?'<button type="button" class="v7-btn s p" data-wjpk="'+i+'">'+(inCon?'공사 동에서 빼기':'공사 동으로')+'</button>':'')+'<span class="mini">'+esc(b.src)+'</span></div>';
  bc.hidden=false;wjBcPos()}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-wjbcx]');if(b)wjBcClose()});

/* 지도 설정(카카오·브이월드 키) — 예전 화면의 접힌 칸을 창으로 */
function wjfSettings(){var ov=budSheet('<div class="es-head"><span class="es-ic">🗺️</span><div><b>지도 설정</b><div class="mini">지도 바탕은 카카오맵(소은다이어리와 같은 키). 학교 땅·건물은 통합정보망 자료(넣었을 때) → 국토교통부 GIS(내장) 순서로 그려요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
    '<div class="wjs-sec" style="margin-top:4px">학교 자료(통합정보망)</div><div id="wjfSnBox">'+wjfSnHtml()+'</div>'+
    '<div class="wjs-sec">카카오맵</div><label class="wj-f">카카오 JavaScript 키 (비우면 기본 키)<input type="text" id="wjKK" autocomplete="off" placeholder="기본 키 사용 중"></label><label class="wj-c"><input type="checkbox" id="wjEng"> 기본 지도로 보기 (카카오맵이 안 뜰 때)</label>'+
    '<div class="wjs-sec">브이월드 (선택)</div><div class="mini">기본 지도로 볼 때 위성 사진·지적도 바탕, 통합정보망 자료가 없는 학교의 학교 땅 경계. 이 기기에만 저장(백업·동기화 안 함). 등록한 서비스 주소가 이 앱 주소(<b>'+esc(location.hostname||'')+'</b>)와 같아야 해요.</div><label class="wj-f">인증키<input type="password" id="wjK" autocomplete="off" placeholder="브이월드 인증키"></label><label class="wj-f">등록 도메인<input type="text" id="wjD" placeholder="'+esc(location.hostname||'localhost')+'"></label>'+
    '<div class="v7-btns"><button type="button" class="v7-btn p" id="wjKS">저장</button><button type="button" class="v7-btn" id="wjKX">브이월드 키 지우기</button></div>');
  $('wjK').value=wjKey();$('wjD').value=localStorage.getItem('ed-vwdomain')||'';$('wjKK').value=localStorage.getItem('ed-kakaokey')||'';$('wjEng').checked=localStorage.getItem('ed-wj-eng')==='leaflet';
  $('wjEng').addEventListener('change',function(){try{if($('wjEng').checked)localStorage.setItem('ed-wj-eng','leaflet');else localStorage.removeItem('ed-wj-eng')}catch(e){}toast('지도를 다시 불러올게요.');setTimeout(function(){location.reload()},600)});
  $('wjKS').addEventListener('click',function(){var k=$('wjK').value.trim(),d=$('wjD').value.trim(),kk=$('wjKK').value.trim(),kch=kk!==(localStorage.getItem('ed-kakaokey')||'');try{if(kk)localStorage.setItem('ed-kakaokey',kk);else localStorage.removeItem('ed-kakaokey');if(k)localStorage.setItem('ed-vwkey',k);else localStorage.removeItem('ed-vwkey');if(d)localStorage.setItem('ed-vwdomain',d);else localStorage.removeItem('ed-vwdomain')}catch(e){}WJ.noVw=0;wjBase();closeSheet();toast(kch?'카카오 키를 바꿨어요 — 지도를 다시 불러올게요.':'저장했어요.');if(kch)setTimeout(function(){location.reload()},700)});
  $('wjKX').addEventListener('click',function(){try{localStorage.removeItem('ed-vwkey')}catch(e){}$('wjK').value='';WJ.noVw=0;wjBase();toast('브이월드 키를 지웠어요.')})}


setTimeout(function(){try{Object.assign(window.__app||{},{SN:SN,snLoad:snLoad,snSave:snSave,snFromFile:snFromFile,wjSchool:wjSchool,wjBldCard:wjBldCard,wjsSet:wjsSet,wjFace:wjFace,renderMap:renderMap,wjPanel:wjPanel})}catch(e){}},0);

/* ===================== v9.2 동기화 아끼기 — 바뀐 게 없으면 안 올림·압축(gzip)·큰 파일은 와이파이에서·기기별 크기 한도(넘으면 그 기기에만)·원본 사진 올리기 여부·드라이브 용량 =====================
   설정은 이 기기에만(ed-syncpol — 동기화·백업 안 함). 비용: 구글 드라이브 무료 15GB 안에서, 폰 데이터는 큰 파일을 와이파이로 미룸. */
var SYNCW={n:0,sz:0};
function syncPol(){var ph=MOB||/Mobi/i.test(navigator.userAgent),d={wifi:0,max:ph?50:0,orig:ph?0:1,ask:0,rl:1,v:2};try{var o=JSON.parse(ls('ed-syncpol')||'{}');if(o.v!==2){delete o.wifi;delete o.ask;delete o.max}return Object.assign(d,o)}catch(e){return d}}
function netCell(){var c=navigator.connection;return !!(c&&(c.type==='cellular'||c.saveData))}
function bigWait(sz,nm){var P=syncPol();if(P.wifi&&netCell()&&sz>3145728)return 'wifi';if(P.max&&sz>P.max*1048576){var k=(nm||'')+'|'+sz,L={};try{L=JSON.parse(ls('ed-sync-big')||'{}')}catch(e){}
    if(L[k]==null){L[k]=confirm((nm?'「'+nm+'」 ':'')+mbTxt(sz)+' 파일을 드라이브에 올릴까요?\n\n올리면 다른 기기에서도 열 수 있어요. 아니면 이 기기에만 둬요.\n(이 크기 기준은 설정 › 동기화 · 백업 › 올릴 것 고르기에서 바꿔요)')?1:0;ls('ed-sync-big',JSON.stringify(L))}
    return L[k]?'':'max'}return ''}
function mbTxt(b){return b>=1073741824?(b/1073741824).toFixed(1)+'GB':(b/1048576).toFixed(b<10485760?1:0)+'MB'}
function syncWaitTxt(){return '큰 파일 '+SYNCW.n+'개('+mbTxt(SYNCW.sz)+')는 '+(netCell()&&syncPol().wifi?'와이파이에서 올려요':'이 기기에만 둬요(올리지 않기로 함)')}
function strHash(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+'.'+t.length}
async function gzBlob(t){if(typeof CompressionStream==='undefined')return new Blob([t],{type:'application/json'});try{var st=new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'));return new Blob([await new Response(st).arrayBuffer()],{type:'application/gzip'})}catch(e){return new Blob([t],{type:'application/json'})}}
async function blobText(b){var u=new Uint8Array(await b.slice(0,2).arrayBuffer());if(u[0]===0x1f&&u[1]===0x8b)return await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).text();return b.text()}
var _gUp92=gUp;gUp=async function(meta,blob,fileId){var P=syncPol();if(!fileId&&meta&&/_원본\.jpg$/.test(meta.name||'')&&!P.orig)return {id:null};
  var w=!fileId&&blob&&meta&&meta.name!=='volt-sync.json'&&meta.name!=='school-data.json'?bigWait(blob.size,meta.name):'';
  if(w){SYNCW.n++;SYNCW.sz+=blob.size;var e=new Error(w==='max'?'올리지 않기로 해서 이 기기에만 둬요':'와이파이에서 올려요');e.skip=w;throw e}
  return _gUp92.apply(this,arguments)};
var _gDown92=gDown;gDown=async function(id){var P=syncPol();if(P.ask&&netCell()&&id!==CLOUD.id&&id!==ls('ed-sn-gid')){try{var m=await gApi('https://www.googleapis.com/drive/v3/files/'+id+'?fields=size'),sz=+m.size||0;
    if(sz>3145728&&!confirm('모바일 데이터로 '+mbTxt(sz)+'를 받아요. 받을까요?\n(와이파이에서 열면 묻지 않아요 — 설정 › 동기화 · 백업 › 올릴 것 고르기)'))throw new Error('받지 않음')}catch(e){if(e.message==='받지 않음')throw e}}
  return _gDown92.apply(this,arguments)};
var _syncKick92=syncKick;syncKick=function(){if(!syncing){SYNCW.n=0;SYNCW.sz=0}return _syncKick92.apply(this,arguments)};
window.__sync={gzBlob:gzBlob,blobText:blobText,strHash:strHash,syncPol:syncPol,bigWait:bigWait,syncPolSheet:syncPolSheet};
try{navigator.connection&&navigator.connection.addEventListener('change',function(){if(!netCell()&&syncOn())cloudSoon()})}catch(e){}
async function syncPolSheet(){var P=syncPol(),c=navigator.connection,net=c&&c.type?(c.type==='cellular'?'모바일 데이터':c.type==='wifi'?'와이파이':c.type):'알 수 없음';
  var ck=function(k,t,sub){return '<label class="ck-row" style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--line)"><input type="checkbox" data-sp="'+k+'"'+(P[k]?' checked':'')+' style="margin-top:3px"><span><b style="font-size:14px">'+t+'</b><br><small class="mini">'+sub+'</small></span></label>'};
  budSheet('<div class="es-head" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>동기화 설정 <small class="mini">· 이 기기('+devName()+')만</small></b><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
   '<p class="mini" style="margin:6px 0 10px">사업·일정·검토 표시 같은 글 자료는 늘 맞춰요(바뀐 게 없으면 안 올리고, 압축해서 보내요). 아래는 <b>큰 파일</b>(도면·사진·동영상)만 정해요. 지금 연결: <b>'+esc(net)+'</b></p>'+
   ck('rl','구글 연결을 저절로 다시 잇기','연결은 1시간마다 쉬어요. 켜 두면 메뉴를 누를 때 구글 창이 잠깐 떴다 닫히며 이어져요.')+
   ck('wifi','큰 파일(3MB↑)은 와이파이에서만 주고받기','켜면 모바일 데이터일 땐 미뤘다가 와이파이가 되면 저절로 올려요. 꺼 두면 바로 올려요.')+
   ck('ask','모바일 데이터로 큰 파일을 받을 땐 먼저 묻기','다른 기기에서 넣은 도면을 열 때 크기를 알려 줘요.')+
   ck('orig','원본 사진(보드판 없는 것)도 드라이브에 올리기','끄면 원본은 이 기기에만 — 드라이브 용량·데이터가 절반쯤 줄어요.')+
   '<label style="display:flex;gap:10px;align-items:center;padding:12px 0"><span style="flex:1"><b style="font-size:14px">이보다 큰 파일은 올리기 전에 묻기</b><br><small class="mini">‘아니요’면 그 파일은 이 기기에만 둬요(폰·PC 따로 관리). 0 = 묻지 않고 다 올림</small></span><input type="number" min="0" step="10" data-sp="max" value="'+(+P.max||0)+'" style="width:84px" inputmode="numeric"> MB</label>'+
   '<div class="mini" id="spQ" style="padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--ink) 5%,transparent)">'+(syncOn()?'드라이브 용량 확인 중…':'드라이브에 연결하면 남은 용량이 보여요.')+'</div>'+
   (SYNCW.n?'<div class="mini" style="margin-top:8px;color:var(--warn)">'+esc(syncWaitTxt())+'</div>':''));
  document.querySelectorAll('[data-sp]').forEach(function(i){i.addEventListener('change',function(){var o=syncPol();o[i.dataset.sp]=i.type==='checkbox'?(i.checked?1:0):Math.max(0,+i.value||0);o.v=2;ls('ed-syncpol',JSON.stringify(o));toast('이 기기 동기화 설정을 바꿨어요.');if(syncOn())cloudSoon()})});
  if(syncOn())try{var a=await gApi('https://www.googleapis.com/drive/v3/about?fields=storageQuota'),q=a.storageQuota||{},el=$('spQ');if(el){var lim=+q.limit||0,use=+q.usage||0;el.innerHTML='구글 드라이브 '+(lim?'<b>'+mbTxt(use)+'</b> / '+mbTxt(lim)+' 사용 · 남은 '+mbTxt(lim-use)+(lim-use<1073741824?' <b style="color:var(--bad)">— 1GB도 안 남았어요</b>':''):'<b>'+mbTxt(use)+'</b> 사용(용량 제한 없음)')+'<br>무료 15GB는 지메일·구글 포토와 같이 써요. 공감은 돈이 드는 서버를 쓰지 않아요.'}}catch(e){var el2=$('spQ');if(el2)el2.textContent='드라이브 용량을 못 읽었어요 — '+e.message}}

/* ===== 9.2.3 통합정보망 지도(SHP) 바로 넣기 — 사업노트 tsxmap.js(1.86)를 옮김. GW_TSX_BLDGM_A 건물 윤곽·GW_TSX_LOTM_A 학교 땅·GW_TSX_SCHLINSTM_P 학교 점.
   좌표 KGD2002 중부원점 TM → 경위도. 업무 자료라 이 기기(IndexedDB 'sndata')와 내 드라이브에만. 이미 넣은 건물정보·내진·공사대장은 그대로 두고 지도만 바꿈 ===== */
var TSXR=(function(){
  var A=6378137,F=1/298.257222101,E2=F*(2-F),EP2=E2/(1-E2),K0=1,LAT0=38*Math.PI/180,LON0=127*Math.PI/180,FE=200000,FN=600000;
  var Mof=function(p){return A*((1-E2/4-3*E2*E2/64-5*Math.pow(E2,3)/256)*p-(3*E2/8+3*E2*E2/32+45*Math.pow(E2,3)/1024)*Math.sin(2*p)+(15*E2*E2/256+45*Math.pow(E2,3)/1024)*Math.sin(4*p)-(35*Math.pow(E2,3)/3072)*Math.sin(6*p))};
  var M0=Mof(LAT0),E1=(1-Math.sqrt(1-E2))/(1+Math.sqrt(1-E2));
  function tm2ll(x,y){var M=M0+(y-FN)/K0,mu=M/(A*(1-E2/4-3*E2*E2/64-5*Math.pow(E2,3)/256));
    var p1=mu+(3*E1/2-27*Math.pow(E1,3)/32)*Math.sin(2*mu)+(21*E1*E1/16-55*Math.pow(E1,4)/32)*Math.sin(4*mu)+(151*Math.pow(E1,3)/96)*Math.sin(6*mu)+(1097*Math.pow(E1,4)/512)*Math.sin(8*mu);
    var C1=EP2*Math.pow(Math.cos(p1),2),T1=Math.pow(Math.tan(p1),2),N1=A/Math.sqrt(1-E2*Math.pow(Math.sin(p1),2)),R1=A*(1-E2)/Math.pow(1-E2*Math.pow(Math.sin(p1),2),1.5),D=(x-FE)/(N1*K0);
    var lat=p1-(N1*Math.tan(p1)/R1)*(D*D/2-(5+3*T1+10*C1-4*C1*C1-9*EP2)*Math.pow(D,4)/24+(61+90*T1+298*C1+45*T1*T1-252*EP2-3*C1*C1)*Math.pow(D,6)/720);
    var lon=LON0+(D-(1+2*T1+C1)*Math.pow(D,3)/6+(5-2*C1+28*T1-3*C1*C1+8*EP2+24*T1*T1)*Math.pow(D,5)/120)/Math.cos(p1);
    return [lon*180/Math.PI,lat*180/Math.PI]}
  function readShp(u8){var v=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),out=[],o=100;
    while(o+8<=u8.length){var len=v.getInt32(o+4,false)*2,b=o+8;o=b+len;if(len<4){out.push(null);continue}var t=v.getInt32(b,true);
      if(t===1){out.push({pt:tm2ll(v.getFloat64(b+4,true),v.getFloat64(b+12,true))});continue}
      if(t!==5&&t!==15&&t!==25&&t!==3&&t!==13&&t!==23){out.push(null);continue}
      var np=v.getInt32(b+36,true),nP=v.getInt32(b+40,true),parts=[];for(var i=0;i<np;i++)parts.push(v.getInt32(b+44+4*i,true));
      var p0=b+44+4*np,rings=[];for(var i2=0;i2<np;i2++){var s=parts[i2],e=i2+1<np?parts[i2+1]:nP,r=[];for(var k=s;k<e;k++)r.push(tm2ll(v.getFloat64(p0+16*k,true),v.getFloat64(p0+16*k+8,true)));rings.push(r)}
      out.push({rings:rings})}return out}
  var area2=function(r){var a=0;for(var i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return a};
  var polysOf=function(rings){var P=[];rings.forEach(function(r){if(r.length<4)return;if(area2(r)<0||!P.length)P.push([r]);else P[P.length-1].push(r)});return P};
  function readDbf(u8){var v=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),n=v.getUint32(4,true),hl=v.getUint16(8,true),rl=v.getUint16(10,true),F2=[],dec;
    try{dec=new TextDecoder('euc-kr')}catch(e){dec=new TextDecoder()}
    for(var o=32;o<hl-1&&u8[o]!==0x0D;o+=32){var nm='';for(var i=0;i<11&&u8[o+i];i++)nm+=String.fromCharCode(u8[o+i]);F2.push({nm:nm,t:String.fromCharCode(u8[o+11]),len:u8[o+16]})}
    var rows=[];for(var i3=0;i3<n;i3++){var b=hl+i3*rl;if(b+rl>u8.length)break;var o2=b+1,r={};F2.forEach(function(f){var s=dec.decode(u8.subarray(o2,o2+f.len)).trim();o2+=f.len;if(s)r[f.nm]=f.t==='N'?+s:s});rows.push(r)}return rows}
  var enc=function(r){var o=[],px=0,py=0;r.forEach(function(q){var X=Math.round(q[0]*1e6),Y=Math.round(q[1]*1e6);o.push(X-px,Y-py);px=X;py=Y});return o};
  var ymd8=function(s){s=String(s||'');return /^\d{8}$/.test(s)?s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6):''};
  var jbOf=function(r){return String(r.LTNO_ADDR||'').replace(/^강원(특별자치도|도)?\s+/,'')};
  /* 구조는 건축행정 표준 구조코드. 용도·안전등급은 자료 6,137동의 이름·준공 연도와 맞춰 확실한 것만 이름을 붙인다(103 등은 비움) */
  var MST={10:'조적조',11:'벽돌구조',12:'블록구조',13:'석구조',21:'철근콘크리트구조',30:'철골구조',31:'일반철골구조',32:'경량철골구조',42:'철골철근콘크리트구조',50:'목구조',99:'기타구조'},MUS={101:'교사(校舍)',102:'도서관',105:'급식소',106:'체육관·강당',107:'기숙사·합숙소',108:'창고',109:'사택·관사',110:'숙직실',111:'경비실',112:'화장실',113:'기계·전기실',115:'매점'},SAF={1:'A',2:'B',3:'C',4:'D',5:'E'},FND={1:'국립',2:'공립',3:'사립'};
  function parse(all){var get=function(lay,ext){return all.filter(function(x){return new RegExp(lay+'\\.'+ext+'$','i').test(x.name)})[0]};
    var pair=function(lay){var s=get(lay,'shp'),d=get(lay,'dbf');if(!s||!d)return null;var G=readShp(s.u8),Rr=readDbf(d.u8);return Rr.map(function(r,i){r._g=G[i];return r})};
    var B=pair('GW_TSX_BLDGM_A'),Lt=pair('GW_TSX_LOTM_A'),Sp=pair('GW_TSX_SCHLINSTM_P');if(!B&&!Lt)throw new Error('묶음 안에 건물(GW_TSX_BLDGM_A)·학교 땅(GW_TSX_LOTM_A)의 .shp·.dbf가 함께 있어야 해요.');
    var out={at:new Date().toISOString(),b:{},l:{},p:{},f:[]};[['GW_TSX_BWALD_A','옹벽','BWAL'],['GW_TSX_ECVTD_A','비탈','ECVT']].forEach(function(z){(pair(z[0])||[]).forEach(function(r){if(!r._g||!r._g.rings||+r.MNIN_STTS_!==1)return;out.f.push({l:r.LOT_ID||'',nm:r.FCLT_EXPL||'',k:z[1],len:+r[z[2]+'_LEN']||0,h:+r[z[2]+'_HEGT']||0,g:r._g.rings.map(enc)})})});
    (B||[]).forEach(function(r){if(!r.BLDG_ID||!r._g||!r._g.rings)return;if(r.MNIN_STTS_&&+r.MNIN_STTS_!==1)return;
      out.b[r.BLDG_ID]={s:r.MNG_RPRS_S||'',nm:r.BLDG_NM||'',fl:r.GRND_LYNO||0,dn:r.UDGD_LYNO||0,apr:ymd8(r.USE_APRV_Y),ba:Math.round(r.ARCH_AREA||0),fa:Math.round(r.GRAR||0),us:MUS[+r.BLDG_MUSE_]||'',st:MST[+r.BLDG_MSTU_]||'',sf:SAF[+r.EFCLT_SFTY]||'',eq:/^[YN]$/.test(r.EQPF_DESN_||'')?r.EQPF_DESN_:'',jb:jbOf(r),g:r._g.rings.filter(function(q){return q.length>=4}).map(enc)}});
    (Lt||[]).forEach(function(r){if(!r.LOT_ID||!r._g||!r._g.rings)return;if(r.MNIN_STTS_&&+r.MNIN_STTS_!==1)return;
      out.l[r.LOT_ID]={s:r.MNG_RPRS_S||'',nm:r.LOT_NM||'',a:Math.round(r.BDLDG_LAND||0),bcr:r.BDCVRT||0,far:r.FART||0,io:r.INBD_OTBD_||'',jb:jbOf(r),g:polysOf(r._g.rings).map(function(pg){return pg.map(enc)})}});
    (Sp||[]).forEach(function(r){if(!r.SCHL_INST_||!r._g||!r._g.pt)return;out.p[r.SCHL_INST_]={nm:r.SCHL_INS_1||'',x:+r._g.pt[0].toFixed(6),y:+r._g.pt[1].toFixed(6),jb:jbOf(r),rd:String(r.WHOL_RADR||'').replace(/^강원(특별자치도|도)?\s+/,''),est:FND[+r.FNDN_SE_CD]||'',op:/^(18|19|20)\d\d/.test(r.OPSH_YR||'')?String(r.OPSH_YR).slice(0,4):'',tel:/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(r.RPRS_TLNO||'')?r.RPRS_TLNO:'',stu:(+r.MSTD_CNT||0)+(+r.FSTD_CNT||0),st:r.SCHL_INS_3}});
    return out}
  return {parse:parse,tm2ll:tm2ll}})();
/* 사업노트 bldTsx 모양(b·l·p) → SN의 T·L·SH (원주만) */
function snTsxInto(out,tx,ids,byNm){out.src.tsx='지도(SHP) '+String(tx.at||'').slice(0,10);var c2i={};Object.keys(out.B||{}).forEach(function(id){out.B[id].forEach(function(b){c2i[b[0]]=id})});
  out.T={};out.L={};out.SH={};out.P={};out.F={};
  var inWj=function(jb){return /^원주/.test(jb||'')};
  Object.keys(tx.p||{}).forEach(function(k){var p=tx.p[k];if(!inWj(p.jb))return;/* 이름이 맞는 학교와 그 병설유치원만. 가까운 곳에 붙이면 옆의 유치원·도서관·지원청 건물이 그 학교 것이 된다 */var n=snNorm(p.nm),id=byNm[n]||byNm[n.replace(/(병설|부설)유치원$/,'')];if(!id)return;out.SH[k]=id;if(byNm[n])out.P[id]={tel:p.tel||''}});
  Object.keys(tx.b).forEach(function(c){var b=tx.b[c],id=c2i[c];if(!id&&!inWj(b.jb))return;out.T[c]=snBt(b);if(id&&b.s&&!out.SH[b.s]&&!(tx.p||{})[b.s])out.SH[b.s]=id});(tx.f||[]).forEach(function(f){var l=(tx.l||{})[f.l],id=l&&out.SH[l.s];if(id)(out.F[id]||(out.F[id]=[])).push([f.nm,f.k,f.len,f.h,f.g])});var g=gwFrom(tx,out.SH);/* 옛 백업의 지도(용도·구조 없음)로 새 자료를 덮지 않는다 */if(g.S.length&&(tx.f||!GW.d))out.gw=g;
  Object.keys(tx.l||{}).forEach(function(c){var l=tx.l[c];if(!inWj(l.jb))return;out.L[c]=[l.nm||'',l.a||0,l.bcr||0,l.far||0,l.g||[],l.s||'',l.jb||'']})}
async function snFromTsx(tx,fname){await wjLoad();await snLoad();var ids={},byNm={};(WJ.rows||[]).forEach(function(r){ids[r.id]=r;byNm[snNorm(r.name)]=r.id});
  var out=SN.d?JSON.parse(JSON.stringify(SN.d)):{v:1,at:'',file:'',src:{},B:{},T:{},L:{},E:{},C:null,SP:{},LD:{},SH:{}};
  snTsxInto(out,tx,ids,byNm);out.at=new Date().toISOString();out.file=fname;
  if(!Object.keys(out.T).length)throw new Error('원주 학교 건물이 이 지도 묶음에 없어요.');return out}
