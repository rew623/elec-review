/* ===================== v12.63 강원 전체 학교시설 지도 =====================
   통합정보망 지도 묶음(GW_TSX_….shp zip)을 넣으면 원주는 SN(430)에, 나머지 시군과 원주의 유치원·도서관·지원청·대학은 여기 GW에.
   업무 자료라 저장소에 넣지 않는다: 이 기기(IndexedDB 'gwdata')와 내 드라이브(school-data.json 안의 gw)에만.
   GW.d={at,S:[[코드,이름,종류,설립,지번,도로명,위도,경도,개교,전화,학생,상태]],T:{학교코드:[건물…430 snBt와 같은 모양]},L:{학교코드:[[이름,넓이,건폐율,용적률,모양]]},F:{학교코드:[[이름,'옹벽'|'비탈',길이,높이,모양]]}}
   학교 줄(WJ.rows)과 섞지 않는다 — 사업·공고의 학교 찾기는 원주 학교로만 한다 */
var GW={d:null,p:null,R:null,x:null,bub:[],bk:'',vk:'',t:0};
function gwSet(d){GW.d=d;GW.R=null;GW.x=null;WJ.snC={}}
function gwLoad(){if(GW.d)return Promise.resolve(GW.d);if(GW.p)return GW.p;GW.p=PDB.tx('meta','readonly',function(o){return o.get('gwdata')}).then(function(v){GW.p=null;if(v)gwSet(v);return GW.d}).catch(function(){GW.p=null;return null});return GW.p}
function gwSave(d){gwSet(d);return PDB.tx('meta','readwrite',function(o){o.put(d,'gwdata')})}
/* 이름 → 종류. 자료의 급별 번호보다 이름이 확실하다 */
function gwKind(n){return /유치원$/.test(n)?'유치원':/초등학교/.test(n)?'초등학교':/고등학교/.test(n)?'고등학교':/중학교/.test(n)?'중학교':/대학교?(\s|\(|$)|폴리텍/.test(n)?'대학':/학교$/.test(n)?'특수·각종':'기관'}
function gwSgg(jb){return (String(jb||'').match(/^(\S+?[시군])(?:\s|$)/)||[])[1]||''}
/* 병설·부설유치원은 그 학교에 붙인다(같은 시군, 500 m 안) */
function gwPar(p,by){var m=snNorm(p.nm).match(/^(.+?학교)(병설|부설)유치원$/);if(!m)return null;var b=null;(by[m[1]]||[]).forEach(function(q){var d=geoDist({lat:p.y,lng:p.x},{lat:q[1].y,lng:q[1].x});if(d<500&&(!b||d<b[0]))b=[d,q[0]]});return b&&b[1]}
function gwFrom(tx,SH){var P=tx.p||{},by={},to={},S=[],T={},L={},F={},lot={};Object.keys(P).forEach(function(k){var n=snNorm(P[k].nm);(by[n]||(by[n]=[])).push([k,P[k]])});Object.keys(P).forEach(function(k){if(SH[k])return;var q=gwPar(P[k],by);if(q&&!SH[q])to[k]=q;else if(q)to[k]=''});
  var at=function(s){return SH[s]||to[s]===''?null:to[s]||s};
  Object.keys(tx.b||{}).forEach(function(c){var b=tx.b[c],s=at(b.s);if(!s||!P[s])return;(T[s]||(T[s]=[])).push(snBt(b))});
  Object.keys(tx.l||{}).forEach(function(c){var l=tx.l[c],s=at(l.s);lot[c]=l.s;if(!s||!P[s])return;(L[s]||(L[s]=[])).push([l.nm||'',l.a||0,l.bcr||0,l.far||0,l.g||[]])});
  (tx.f||[]).forEach(function(f){var s=at(lot[f.l]);if(s&&P[s])(F[s]||(F[s]=[])).push([f.nm,f.k,f.len,f.h,f.g])});
  Object.keys(P).forEach(function(k){var p=P[k];if(SH[k]||to[k]!=null)return;var st=p.st==null||+p.st===2?'':+p.st===5?'폐교':+p.st===4?'휴원':'운영 안 함';if(st&&!T[k])return;S.push([k,p.nm,gwKind(p.nm),p.est||'',p.jb||'',p.rd||'',p.y,p.x,p.op||'',p.tel||'',p.stu||0,st])});
  return {v:1,at:new Date().toISOString(),S:S,T:T,L:L,F:F}}
function gwRows(){if(GW.R)return GW.R;if(!GW.d)return [];GW.x={};return GW.R=GW.d.S.map(function(a){var r={id:'G'+a[0],code:a[0],gw:1,name:a[1],kind:a[2],est:a[3],br:'본교',state:a[11]||'운영',jibun:a[4],road:a[5],lat:a[6],lng:a[7],open:a[8],tel:a[9],stu:a[10],sgg:gwSgg(a[4])};GW.x[r.id]=r;return r})}
function gwFind(id){if(!/^G/.test(id||''))return null;gwRows();return GW.x&&GW.x[id]||null}
function gwN(d){var b=0;d=d||GW.d;if(!d)return null;Object.keys(d.T).forEach(function(k){b+=d.T[k].length});return {s:d.S.length,b:b}}
/* 학교 하나의 건물·땅(430 wjSchool과 같은 모양) */
async function gwSchool(r){var d=await gwLoad(),out={B:[],lots:[],con:SN.d&&r.sgg==='원주시'?snCon(SN.d,r.name):[],land:null,F:[],src:'통합정보망',gw:1};if(!d)return out;out.B=(d.T[r.code]||[]).map(function(t){return snBo(t[7]||'',t,null)});(d.L[r.code]||[]).forEach(function(l){out.lots.push({nm:l[0],a:l[1],bcr:l[2],far:l[3],P:(l[4]||[]).map(function(pg){return pg.map(dec6)}),jb:r.jibun})});out.F=d.F[r.code]||[];return out}

/* ---------- 지도에 표시 ---------- 화면에 들어온 학교만 만든다(천 곳이 넘어 한꺼번에 두면 폰에서 느리다). 멀리서는 시군마다 한 덩어리 */
function gwOn(md){return !!GW.d&&(md||wjMode())==='all'&&mpOpt().gw!==0}
function gwView(md){var sel=gwFind(WJ.sel),A=WJ.A,el=$('wjMap'),O=sel?[sel]:[];GW.far=0;if(!gwOn(md)||!A||!A.pt||!el)return O;var z=A.zoom(),W=el.clientWidth,H=el.clientHeight,mx=W*.4,my=H*.4;if(z<10.6){GW.far=1;return O}try{gwRows().forEach(function(r){if(r===sel||z<12.6&&wjKind(r)==='기타')return;var p=A.pt(r.lat,r.lng);if(p.x>-mx&&p.y>-my&&p.x<W+mx&&p.y<H+my)O.push(r)})}catch(e){}return O}
function gwBub(){var A=WJ.A,on=GW.far&&A&&!WJ.sel,k=on?'1'+GW.d.at:'';if(k===GW.bk&&GW.bA===A)return;GW.bub.forEach(function(h){h.rm()});GW.bub=[];GW.bk=k;GW.bA=A;if(!on)return;var C={};gwRows().forEach(function(r){if(!r.sgg||r.sgg==='원주시'||wjKind(r)==='기타')return;(C[r.sgg]||(C[r.sgg]=[])).push(r)});Object.keys(C).forEach(function(s){var L=C[s],a=0,b=0,n=document.createElement('div');L.forEach(function(r){a+=r.lat/L.length;b+=r.lng/L.length});n.className='wj-mk gwc';n.innerHTML='<button type="button" class="gw-c" aria-label="'+esc(s)+' 학교 '+L.length+'곳">'+esc(s.replace(/[시군]$/,''))+' <b>'+L.length+'</b></button>';n.addEventListener('click',function(e){e.stopPropagation();if(!MP.ms)A.fit(L.map(function(r){return [r.lat,r.lng]}),40)});GW.bub.push(A.dot(a,b,n,4))})}
/* 지도를 옮기거나 확대한 뒤: 보이는 학교가 달라졌을 때만 다시 */
function gwIdle(){if(!GW.d||S.tab!=='map')return;clearTimeout(GW.t);GW.t=setTimeout(function(){if(MH.on){gwIdle();return}var k=gwKey(gwView());if(k!==GW.vk)wjMarks()},90)}
function gwKey(V){return (GW.far?'f':'n')+V.map(function(r){return r.code}).join()}

/* ---------- 넣기 ---------- 파일을 화면 아무 데나 놓아도, 지도 설정에서 골라도 같은 길로 */
async function snIsPack(f){if(/\.saeop$/i.test(f.name))return true;if(f.size>9e7)return false;try{return (await unzipEntries(await f.arrayBuffer())).names.some(function(n){return /GW_TSX_\w+\.shp$/i.test(n)})}catch(e){return false}}
async function snTake(f){toast('학교 지도 자료를 읽는 중이에요…',20000);try{var d=await snFromFile(f);await snSave(d);var n=gwN();toast('지도에 넣었어요 — 원주 '+snSum(d)+(n?' · 강원 다른 학교·기관 '+n.s.toLocaleString()+'곳(건물 '+n.b.toLocaleString()+'동)':'')+'. 이 기기'+(syncOn()?'와 내 드라이브':'')+'에만 둬요.',6000);snCloudUp();if($('wjfSnBox'))$('wjfSnBox').innerHTML=wjfSnHtml();if(S.tab==='map'){if(WJ.sel){var s=WJ.sel;WJ.sel=null;wjPanel(s,WJ.tab)}else wjRefresh()}else if(!$('wjfSnBox'))setTab('map')}catch(e){toast('못 읽었어요 — '+(e.message||e),7000)}}
var _fileTake163=fileTake;fileTake=function(L,el){var z=L.length===1&&/\.(zip|saeop)$/i.test(L[0].name)?L[0]:null;if(!z)return _fileTake163(L,el);snIsPack(z).then(function(y){if(y)snTake(z);else _fileTake163(L,el)})};
