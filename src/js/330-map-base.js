/* ===================== v8.3 현장 지도(공사감독) — 사업노트 지도 틀을 참고해 감독에 맞춤: 공사 중·착공 전·준공 지남·지적 기한 지남을 색으로, 공기 진행률·업체·지적·마지막 사진, 출장에 담기·길찾기·찍기
   학교 91곳(원주교육지원청, data/wonju-schools.json — 사업노트에서 옮김). 지도 Leaflet 1.9.4(cdnjs). 위성: 브이월드 키(이 기기 ed-vwkey, 등록 도메인 ed-vwdomain)가 있으면 브이월드, 없으면 Esri 위성.
   학교 땅(지적도 지목 '학')·건물(도로명주소 건물) 모양은 브이월드 데이터 API — 키가 있을 때만. 키는 이 기기에만(백업·동기화 안 함). */
var WJ={rows:null,map:null,Lf:null,base:null,mk:null,site:null,flt:{mode:''},me:null,bm:localStorage.getItem('ed-wj-base')||'sat',err:0,ok:0};
var LEAF_CSS='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',LEAF_JS='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
function wjLib(){if(WJ.Lf)return Promise.resolve(WJ.Lf);return new Promise(function(ok,no){if(!document.querySelector('link[data-leaf]')){var l=document.createElement('link');l.rel='stylesheet';l.href=LEAF_CSS;l.setAttribute('data-leaf','1');document.head.appendChild(l)}
  var old=window.L,s=document.createElement('script');s.src=LEAF_JS;s.onload=function(){WJ.Lf=window.L;window.L=old;ok(WJ.Lf)};s.onerror=function(){no(new Error('지도 라이브러리를 못 불러왔어요(인터넷 연결 확인).'))};document.head.appendChild(s)})}
async function wjLoad(){if(WJ.rows)return WJ.rows;try{var r=await fetch('data/wonju-schools.json');var j=await r.json();WJ.rows=j.rows.map(function(a){return {id:a[0],name:a[1],kind:a[2],est:a[3],br:a[4],state:a[5],jibun:a[6],road:a[7],lat:a[8],lng:a[9],open:a[10]}})}catch(e){WJ.rows=[]}return WJ.rows}
function wjShort(n){return String(n||'').replace(/(초|중|고)등?학교(.+)분교장?$/,'$1 $2분교').replace(/초등학교$/,'초').replace(/중학교$/,'중').replace(/고등학교$/,'고').replace(/학교$/,'')}
function wjKind(r){return /초/.test(r.kind)?'초':/중/.test(r.kind)?'중':/고/.test(r.kind)?'고':'기타'}
function wjFind(id){return (WJ.rows||[]).filter(function(r){return r.id===id})[0]||gwFind(id)}
var WJ_CITY=/(춘천|강릉|동해|태백|속초|삼척|홍천|횡성|영월|평창|정선|철원|화천|양구|인제|고성|양양|서울|부산|대구|인천|광주|대전|울산|세종|경기|충북|충남|전북|전남|경북|경남|제주|충주|제천|여주|이천)(특별자치도|광역시|특별시|시|군|도)?(교육지원청|교육청)?$/;
/* 띄어쓰기를 뺀 글자와 낱말이 시작하는 자리 */
function wjWords(s){var t='',w=[],pv=' ';for(var c of String(s||'')){if(!/\s/.test(c)){w.push(!/[가-힣]/.test(pv));t+=c}pv=c}return {t:t,w:w}}
function wjHas(T,k){for(var i=T.t.indexOf(k);i>=0;i=T.t.indexOf(k,i+1)){var b=T.t.slice(0,i);if(WJ_CITY.test(b))continue;if(T.w[i]||/(원주시?|교육지원청|강원)$/.test(b))return true}return false}
/* 사업 ↔ 학교: plan.wjId(직접 고른 것) → 학교·사업 이름에 학교 이름(긴 것 먼저) */
function wjMatch(p){var sib=p.biz?bizSibs(p):[p];if(!sib.length)sib=[p];for(var s of sib){var id=(s.plan||{}).wjId;if(id&&wjFind(id))return wjFind(id)}
  var tx=sib.map(function(s){return [(s.plan||{}).school,s.bizName,s.name].join(' | ')}).join(' | ');if(WJ.mR!==WJ.rows){/* 같은 이름은 한 번만 찾는다(홈을 그릴 때마다 사업 × 학교 × 4) */WJ.mR=WJ.rows;WJ.mM=new Map()}if(WJ.mM.has(tx))return WJ.mM.get(tx);var best=null,bl=0,T=wjWords(tx);
  (WJ.rows||[]).forEach(function(r){[r.name,wjShort(r.name),wjShort(r.name).replace(/(초|중|고)$/,'$1등'),wjShort(r.name).replace(/여자(중|고)$/,'여$1')].forEach(function(k){if(k.length>=3&&k.length>bl&&wjHas(T,k)){best=r;bl=k.length}})});if(WJ.rows){if(WJ.mM.size>800)WJ.mM.clear();WJ.mM.set(tx,best)}return best}
var WJ_SS={late:['준공 지남','#dc2626'],iss:['지적 기한 지남','#db2777'],build:['공사 중','#f97316'],pre:['착공 전','#0ea5e9'],plan:['설계·검토','#8b5cf6'],done:['준공','#10b981']},WJ_ORD=['late','iss','build','pre','plan','done'];
function wjDays(a,b){return Math.round((new Date(b)-new Date(a))/864e5)}
/* 공종 하나의 감독 상태: 계약·공기(착공~준공)·진행률·미조치 지적·마지막 사진·다음 할 일 */
function wjSup(s){var td=ymd(),c=ctOf(s,'공사'),cv=c&&(c.contractor||c.amount)?c:null,st=cv&&cv.start,en=cv&&cv.end,m=null;try{m=pjModel(s,s)}catch(e){}
  var fin=!!(m&&m.M&&m.M[3]&&m.M[3].ok),io=issOpen(s),od=io.filter(function(i){return i.due&&i.due<td}).length;
  var k=fin?'done':(en&&td>en)?'late':(st&&td>=st)?'build':cv?'pre':'plan';if(od&&k!=='done'&&k!=='late')k='iss';
  var pct=st&&en&&td>=st?Math.min(100,Math.round(wjDays(st,td)/Math.max(1,wjDays(st,en))*100)):null;
  var ph=(S.photos||[]).filter(function(x){return x.pid===s.id}).map(function(x){return x.date||''}).sort().pop()||'';
  return {p:s,k:k,c:cv,st:st,en:en,pct:pct,dEnd:en?wjDays(td,en):null,dSt:st?wjDays(td,st):null,io:io.length,od:od,ph:ph,next:m?m.next:''}}
function wjSiteSt(site){var best='done',T=[];site.B.forEach(function(p){var sib=p.biz?bizSibs(p):[p];if(!sib.length)sib=[p];sib.forEach(function(s){var u=wjSup(s);T.push(u);if(WJ_ORD.indexOf(u.k)<WJ_ORD.indexOf(best))best=u.k})});
  var b=T.filter(function(u){return u.k===best}),lab=best==='build'||best==='iss'?(function(){var d=Math.min.apply(0,T.filter(function(u){return u.dEnd!=null&&u.k!=='done'}).map(function(u){return u.dEnd}).concat([1e9]));return d<1e9?'준공 D-'+d:''})():best==='late'?Math.max.apply(0,b.map(function(u){return -u.dEnd}))+'일 지남':best==='pre'?(function(){var d=Math.min.apply(0,b.filter(function(u){return u.dSt!=null}).map(function(u){return u.dSt}).concat([1e9]));return d<1e9?'착공 D-'+d:''})():'';
  return {k:best,T:T,lab:lab,io:T.reduce(function(a,u){return a+u.io},0),od:T.reduce(function(a,u){return a+u.od},0)}}
function wjActive(k){return k==='late'||k==='iss'||k==='build'||k==='pre'}
function wjDur(u){return u.k==='done'?'준공':u.k==='late'?'준공 '+(-u.dEnd)+'일 지남':u.k==='pre'?(u.dSt!=null?'착공 D-'+u.dSt:'착공일 미정'):u.dEnd!=null?'진행 '+u.pct+'% · 준공 D-'+u.dEnd:''}
/* 내 현장 묶음: 학교마다 사업 목록 */
function wjSites(){var seen={},S2={},noM=[];(S.projs||[]).forEach(function(p){var k=p.biz||p.id;if(seen[k])return;seen[k]=1;var r=wjMatch(p);if(!r){noM.push(p);return}(S2[r.id]=S2[r.id]||{r:r,B:[]}).B.push(p)});return {sites:Object.keys(S2).map(function(k){return S2[k]}),noM:noM}}
/* 학교 위치를 사업에 배워 둠(출장 모드가 사진 위치로 학교를 알아보게) */
function wjGeoFill(){var ch=0;wjSites().sites.forEach(function(x){x.B.forEach(function(p){var sib=p.biz?bizSibs(p):[p];if(!sib.length)sib=[p];if(!sib.some(function(s){return s.plan&&s.plan.geo})){sib.forEach(function(s){planOf(s).geo={lat:x.r.lat,lng:x.r.lng,n:1,src:'학교'}});ch++}})});if(ch)PDB.save(S.projs);return ch}
/* 나라장터 원주 공고 중 그 학교 이름이 든 것 */
function wjBids(r){if(r.gw&&r.sgg!=='원주시')return [];/* 다른 시군의 같은 이름 학교 */var b=(G2B&&G2B.bids)||[],sh=wjShort(r.name).replace(/(초|중|고)$/,'');if(sh.length<2)return [];return b.filter(function(x){var n=String(x.name||'');return n.indexOf(wjShort(r.name))>=0||n.indexOf(r.name)>=0||(n.indexOf(sh)>=0&&/[초중고]|학교/.test(n.slice(n.indexOf(sh)+sh.length,n.indexOf(sh)+sh.length+3)))})}
function wjKey(){return localStorage.getItem('ed-vwkey')||''}
function wjDom(){return localStorage.getItem('ed-vwdomain')||location.hostname||'localhost'}
function wjBase(){if(WJ.A)WJ.A.base(WJ.bm)}
/* v8.4 지도 엔진 — 카카오맵(기본, 소은다이어리와 같은 JavaScript 키: rew623.github.io 도메인에 묶인 공개 키 — 설정에서 바꿀 수 있음 ed-kakaokey) / 기본 지도(Leaflet — 카카오가 안 뜰 때, ed-wj-eng='leaflet').
   어느 엔진이든 같은 모양(WJ.A): base·view·fit·dot·poly·popup·close·resize. 학교 땅·건물 모양은 엔진과 상관없이 브이월드 데이터. */
var KAKAO_KEY0='22500b54313f428141fbfe1d303335fc';
function wjKakaoKey(){return localStorage.getItem('ed-kakaokey')||KAKAO_KEY0}
function wjKakao(){if(window.kakao&&kakao.maps&&kakao.maps.Map)return Promise.resolve(true);return new Promise(function(ok,no){var t=setTimeout(function(){no(new Error('카카오맵 응답이 없어요'))},12000),s=document.createElement('script');s.src='https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&libraries=services&appkey='+encodeURIComponent(wjKakaoKey());
  s.onload=function(){try{kakao.maps.load(function(){clearTimeout(t);ok(true)})}catch(e){clearTimeout(t);no(e)}};s.onerror=function(){clearTimeout(t);no(new Error('카카오맵을 못 불러왔어요'))};document.head.appendChild(s)})}
function wjLv(z){return Math.max(1,Math.min(14,20-(z||12)))}
function wjPopEl(html,close){var d=document.createElement('div');d.className='wj-pw';d.innerHTML='<button type="button" class="wj-px" aria-label="닫기">✕</button>'+html;d.querySelector('.wj-px').addEventListener('click',function(e){e.stopPropagation();close()});['mousedown','touchstart','pointerdown','wheel','dblclick'].forEach(function(t){d.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});return d}
function wjAdK(el,c,z){var K=kakao.maps,LL=function(a,b){return new K.LatLng(a,b)},map=new K.Map(el,{center:LL(c[0],c[1]),level:wjLv(z)}),pop=null,cad=false;
  try{if(innerWidth>=1100)map.addControl(new K.ZoomControl(),K.ControlPosition.BOTTOMLEFT)}catch(e){}
  var A={kind:'kakao',map:map,
    base:function(b){var T=K.MapTypeId;map.setMapTypeId(b==='map'?T.ROADMAP:b==='sat'?T.SKYVIEW:T.HYBRID);var w=b==='cad';if(w!==cad){try{if(w)map.addOverlayMapTypeId(T.USE_DISTRICT);else map.removeOverlayMapTypeId(T.USE_DISTRICT)}catch(e){}cad=w}},
    view:function(a,b,zz){map.setLevel(wjLv(zz));map.setCenter(LL(a,b))},
    fit:function(P,pad){if(!P.length)return;if(P.length===1){A.view(P[0][0],P[0][1],16);return}var bd=new K.LatLngBounds();P.forEach(function(p){bd.extend(LL(p[0],p[1]))});var q=pad||40;map.setBounds(bd,q,q,q,q)},
    dot:function(a,b,node,z){var o=new K.CustomOverlay({position:LL(a,b),content:node,xAnchor:0,yAnchor:0,clickable:true,zIndex:z||3});o.setMap(map);return {rm:function(){o.setMap(null)}}},
    poly:function(rings,st,html){var pg=new K.Polygon({path:rings.map(function(R){return R.map(function(q){return LL(q[1],q[0])})}),strokeWeight:st.w,strokeColor:st.c,strokeOpacity:st.o==null?1:st.o,fillColor:st.fc||st.c,fillOpacity:st.f,zIndex:st.z||2});pg.setMap(map);if(html)K.event.addListener(pg,'click',function(ev){if(typeof html==='function'){html(ev);return}var l=ev&&ev.latLng;if(l)A.popup(l.getLat(),l.getLng(),html)});return {rm:function(){pg.setMap(null)}}},
    popup:function(a,b,html){A.close();pop=new K.CustomOverlay({position:LL(a,b),content:wjPopEl(html,A.close),xAnchor:.5,yAnchor:1.04,clickable:true,zIndex:9});pop.setMap(map);
      try{var pr=map.getProjection(),pt=pr.containerPointFromCoords(LL(a,b)),h=el.clientHeight,w=el.clientWidth;map.panTo(pr.coordsFromContainerPoint(new K.Point(w/2,pt.y-h*0.3)))}catch(e){map.panTo(LL(a,b))}},
    close:function(){if(pop){pop.setMap(null);pop=null}},
    resize:function(){try{map.relayout()}catch(e){}}};
  K.event.addListener(map,'click',function(){A.close()});return A}
function wjAdL(Lf,el,c,z){var map=Lf.map(el,{zoomControl:false}).setView(c,z),T=[];if(innerWidth>=1100)Lf.control.zoom({position:'bottomleft'}).addTo(map);
  var A={kind:'leaflet',map:map,
    base:function(b){T.forEach(function(l){map.removeLayer(l)});WJ.err=0;WJ.ok=0;var k=wjKey();T=[];
      var vw=function(ly,ext){return Lf.tileLayer('https://api.vworld.kr/req/wmts/1.0.0/'+k+'/'+ly+'/{z}/{y}/{x}.'+ext,{minZoom:6,maxZoom:19,attribution:'© 브이월드'})};
      if(k&&!WJ.noVw){if(b==='map')T=[vw('Base','png')];else{T=[vw('Satellite','jpeg')];if(b!=='sat')T.push(vw('Hybrid','png'))}}
      else if(b==='map')T=[Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'})];
      else T=[Lf.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Esri World Imagery'})];
      T.forEach(function(l){l.on('tileload',function(){WJ.ok++});l.on('tileerror',function(){WJ.err++;if(k&&!WJ.noVw&&WJ.err>6&&!WJ.ok){WJ.noVw=1;wjNote('브이월드 지도를 못 받아 Esri 위성으로 바꿨어요 — 키·등록 도메인('+wjDom()+')을 확인하세요.');A.base(b)}});l.addTo(map)})},
    view:function(a,b,zz){map.setView([a,b],zz)},
    fit:function(P,pad){var q=pad||40;if(P.length>1)map.fitBounds(P,{padding:[q,q],maxZoom:17});else if(P.length)map.setView(P[0],16)},
    dot:function(a,b,node,z){var m=Lf.marker([a,b],{icon:Lf.divIcon({html:node,className:'wj-di',iconSize:[0,0]}),keyboard:false,zIndexOffset:((z||3)-3)*1000}).addTo(map);return {rm:function(){map.removeLayer(m)}}},
    poly:function(rings,st,html){var p=Lf.polygon(rings.map(function(R){return R.map(function(q){return [q[1],q[0]]})}),{color:st.c,weight:st.w,opacity:st.o==null?1:st.o,fillColor:st.fc||st.c,fillOpacity:st.f}).addTo(map);if(html)p.on('click',function(ev){if(typeof html==='function'){Lf.DomEvent.stopPropagation(ev);html(ev);return}A.popup(ev.latlng.lat,ev.latlng.lng,html)});return {rm:function(){map.removeLayer(p)}}},
    popup:function(a,b,html){Lf.popup({maxWidth:320,autoPanPadding:[16,16],closeButton:false,className:'wj-lp'}).setLatLng([a,b]).setContent(wjPopEl(html,A.close)).openOn(map)},
    close:function(){map.closePopup()},
    resize:function(){map.invalidateSize()}};return A}
async function wjMapMake(el){var c=[37.3422,127.9202],eng=localStorage.getItem('ed-wj-eng')||'kakao';/* 간이 지도(576): 고른 때와 인터넷이 없을 때 */if(WJ.bm==='lite'||!navigator.onLine){mlTell();return wjAdO(el,c,12)}
  if(eng==='kakao'){try{await wjKakao();el.innerHTML='';return wjAdK(el,c,12)}catch(e){if(!await mlNet()){mlTell();return wjAdO(el,c,12)}wjNote('카카오맵을 못 불러와 기본 지도로 보여요 — '+(e.message||e))}}
  var Lf;try{Lf=await wjLib()}catch(e){mlTell();return wjAdO(el,c,12)}el.innerHTML='';return wjAdL(Lf,el,c,12)}
function wjNote(t){var n=$('wjNote');if(n){n.textContent=t||'';n.hidden=!t}}
async function vwData(data,box){var k=wjKey();var q=new URLSearchParams({service:'data',request:'GetFeature',data:data,key:k,domain:wjDom(),format:'json',errorFormat:'json',geometry:'true',attribute:'true',crs:'EPSG:4326',size:'1000',page:'1',geomFilter:'BOX('+box.join(',')+')'});
  var r=await fetch('https://api.vworld.kr/req/data?'+q,{credentials:'omit'}),j=null;try{j=await r.json()}catch(e){}var res=j&&j.response;if(!res||res.status==='ERROR')throw new Error(res&&res.error?(res.error.text||res.error.code):'HTTP '+r.status);
  return (((res.result||{}).featureCollection||{}).features||[]).map(function(f){var g=f.geometry||{};return {pr:f.properties||{},polys:g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[]}}).filter(function(f){return f.polys.length})}
function wjInRing(x,y,R){var c=false;for(var i=0,j=R.length-1;i<R.length;j=i++){var a=R[i],b=R[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function wjInPolys(x,y,P){return P.some(function(pg){return wjInRing(x,y,pg[0])&&!pg.slice(1).some(function(h){return wjInRing(x,y,h)})})}
function wjC(r){var n=r.length;return [r.reduce(function(t,q){return t+q[0]},0)/n,r.reduce(function(t,q){return t+q[1]},0)/n]}
/* 학교 땅(지목 '학' 필지 — 학교 점이 든 것부터 맞붙은 것까지) + 그 안 건물 */
async function wjBld(id){var r=wjFind(id),A=WJ.A;if(!r||!A)return;if(!wjKey()){await wjSbShow(r);return}
  A.close();wjNote('‘'+r.name+'’ 학교 땅·건물을 받는 중…');var dy=320/111000,dx=dy/Math.cos(r.lat*Math.PI/180),box=[r.lng-dx,r.lat-dy,r.lng+dx,r.lat+dy].map(function(v){return v.toFixed(6)}),P=[],F=[],site=[],note='';
  try{P=(await vwData('LP_PA_CBND_BUBUN',box)).map(function(f){f.hak=/학$|학교용지/.test(String(f.pr.jibun||'').trim())||/학/.test(String(f.pr.jimok||''));return f})}catch(e){wjNote('지적도를 못 받았어요 — '+(e.message||e)+' (키·등록 도메인 '+wjDom()+' 확인)');return}
  var sel=P.filter(function(f){return f.hak&&wjInPolys(r.lng,r.lat,f.polys)});
  if(!sel.length){var mx=Math.cos(r.lat*Math.PI/180)*111000,near=P.filter(function(f){return f.hak}).map(function(f){return [f,Math.min.apply(0,f.polys[0][0].map(function(q){return Math.hypot((q[0]-r.lng)*mx,(q[1]-r.lat)*111000)}))]}).filter(function(x){return x[1]<200}).sort(function(a,b){return a[1]-b[1]});
    if(near.length){sel=[near[0][0]];note='학교 점이 학교용지 밖이라 가장 가까운 학교용지부터'}else{var own=P.filter(function(f){return wjInPolys(r.lng,r.lat,f.polys)})[0];if(own){sel=[own];note='둘레에 학교용지(학) 필지가 없어 학교 점이 든 필지만'}}}
  var vk=function(f){var s={};f.polys.forEach(function(pg){pg[0].forEach(function(q){s[q[0].toFixed(6)+','+q[1].toFixed(6)]=1})});return s},grew=true;
  while(grew&&sel.length<40){grew=false;var V={};sel.forEach(function(f){Object.assign(V,vk(f))});P.forEach(function(f){if(!f.hak||sel.indexOf(f)>=0)return;for(var k in vk(f))if(V[k]){sel.push(f);grew=true;break}})}
  site=[].concat.apply([],sel.map(function(f){return f.polys}));
  try{F=await vwData('LT_C_SPBD',box)}catch(e){note+=(note?' · ':'')+'건물을 못 받음 — '+(e.message||e)}
  var nm=function(pr){return (String(pr.buld_nm||pr.bld_nm||pr.bd_nm||'')+' '+String(pr.buld_nm_dc||pr.bul_dpn_nm||'')).trim()},keys=[r.name,wjShort(r.name)];
  var B=F.filter(function(f){var c=wjC(f.polys[0][0]);if(site.length)return wjInPolys(c[0],c[1],site);var n=nm(f.pr).replace(/\s/g,'');return keys.some(function(x){return n.indexOf(x)>=0})});
  var SB=await wjSbOf(id);B=B.filter(function(f){var c=wjC(f.polys[0][0]);return !SB.some(function(b){return wjInRing(c[0],c[1],b.ring)})});WJ.bldR=id;
  (WJ.site||[]).forEach(function(h){h.rm()});WJ.site=[];
  sel.forEach(function(f){var pop='<div class="wj-pop"><b>'+esc(String(f.pr.addr||'').trim()||'필지')+'</b><small>'+esc(String(f.pr.jibun||''))+(f.pr.jimok?' · 지목 '+esc(f.pr.jimok):'')+'</small></div>';f.polys.forEach(function(pg){WJ.site.push(A.poly(pg,{c:'#facc15',w:2.5,f:.12},pop))})});
  B.forEach(function(f,i){var pr=f.pr,fl=[pr.gro_flo_co?'지상 '+pr.gro_flo_co+'층':'',+pr.und_flo_co?'지하 '+pr.und_flo_co+'층':''].filter(Boolean).join(' · '),pop='<div class="wj-pop"><b>'+esc(nm(pr)||('건물 '+(i+1)))+'</b><small>'+esc(fl||'층수 정보 없음')+'</small>'+(pr.rd_nm||pr.rn?'<small>'+esc([pr.rd_nm||pr.rn,pr.buld_mnnm||pr.bld_mnnm||''].join(' ').trim())+'</small>':'')+wjPkBtn(SB.length+i)+'</div>';
    f.polys.forEach(function(pg){WJ.site.push(A.poly(pg,{c:'#fb923c',w:1.5,f:.45},pop))})});
  SB.forEach(function(b,i){WJ.site.push(A.poly([b.ring],{c:'#fb923c',w:1.5,f:.45},wjSbPop(b,i)))});
  WJ.blds=SB.map(function(b){return {n:b.n,fl:b.fl,c:b.c,ring:b.ring}}).concat(B.map(function(f,i){var w=wjRing(f.polys[0]),c=wjC(w);return {n:nm(f.pr)||('건물 '+(SB.length+i+1)),fl:f.pr.gro_flo_co?'지상 '+f.pr.gro_flo_co+'층':'',c:[c[1],c[0]],ring:w}}));
  if(site.length){var all=[];site.forEach(function(pg){pg[0].forEach(function(q){all.push([q[1],q[0]])})});A.fit(all,24)}else A.view(r.lat,r.lng,18);
  wjNote('‘'+r.name+'’ 학교 땅 '+sel.length+'필지 · 건물 '+(SB.length+B.length)+'동'+(note?' — '+note:'')+'. 노란 선=학교 땅, 주황=건물(누르면 이름·층수'+(WJ.pick===id?' — ‘공사 동으로’를 눌러 고르세요':'')+').');WJ.pick=null}
function wjTripHtml(){var T=tripLS()||{pids:[]},P=(T.pids||[]).map(projById).filter(Boolean),n={};P.forEach(function(p){n[p.biz||p.id]=1});var k=Object.keys(n).length;
  return T.on?'<div class="wj-trip on"><span>출장 중 · '+k+'곳</span><button type="button" class="v7-btn s p" data-wjgo-trip="1">출장 보기</button></div>':k?'<div class="wj-trip"><span>출장에 담은 현장 '+k+'곳</span><button type="button" class="v7-btn s p" data-wjgo-trip="1">출장 시작</button></div>':'<div class="wj-trip mini">현장의 ‘출장’을 눌러 오늘 들를 곳을 담으면 출장 모드로 바로 시작해요.</div>'}
function wjTripAdd(ids){var T=tripLS()||{on:false,pids:[]};T.pids=T.pids||[];var add=ids.filter(function(i){return T.pids.indexOf(i)<0});if(add.length)T.pids=T.pids.concat(add);else T.pids=T.pids.filter(function(i){return ids.indexOf(i)<0});tripSave(T);toast(add.length?'출장에 담았어요'+(T.on?' — 출장 중 목록에 들어갔어요.':''):'출장에서 뺐어요.');wjRefresh()}
function wjBidHtml(){var b=((G2B&&G2B.bids)||[]).filter(function(x){return /원주/.test(String(x.inst||'')+String(x.dinst||''))&&/공사/.test(String(x.kind||'')+String(x.name||''))});if(!b.length)return '<div class="mini">원주 공사 공고가 아직 없어요(매일 07:17 자동 수집).</div>';
  var sch=b.map(function(x){var hit=(WJ.rows||[]).filter(function(r){return wjBids(r).indexOf(x)>=0})[0];return [x,hit]});
  return '<div class="mini">곧 감독할 수 있는 원주 공사 공고 '+b.length+'건 · 학교 이름이 든 것 '+sch.filter(function(z){return z[1]}).length+'건(누르면 지도에서)</div>'+sch.slice(0,6).map(function(z){var x=z[0];return '<button type="button" class="wj-li s"'+(z[1]?' data-wjf="'+esc(z[1].id)+'"':'')+'><span>'+esc(x.name)+'</span><small>'+esc([x.budget?'예산 '+wonK(x.budget):'',x.opengDt?'개찰 '+String(x.opengDt).slice(0,10):'',z[1]?z[1].name:''].filter(Boolean).join(' · '))+'</small></button>'}).join('')}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-wjgo],[data-wjb],[data-wjis],[data-wjcam],[data-wjtrip],[data-wjgo-trip]');if(!b)return;var d=b.dataset;
  if(d.wjgo)v7go(d.wjgo);else if(d.wjb)wjBld(d.wjb);else if(d.wjis){var p=projById(d.wjis);if(p)issueList(p)}else if(d.wjcam){S.cur={p:d.wjcam,r:null};v7save();if(WJ.A)WJ.A.close();openCamera()}else if(d.wjtrip)wjTripAdd(d.wjtrip.split(','));else if(d.wjgoTrip)tripMode()});
/* 들어가는 곳: 사업(진행 현황)·홈·더보기 */

var _renderHome783=renderHome7;renderHome7=function(){_renderHome783.apply(this,arguments);var l=document.querySelector('#v-home .v7-links');if(l&&!l.querySelector('[data-wjh]')){var b=document.createElement('button');b.type='button';b.className='linkbtn';b.setAttribute('data-wjh','1');b.textContent='현장 지도';b.addEventListener('click',function(){setTab('map')});l.insertBefore(b,l.firstChild)}};

/* ===================== v8.3 PC Claude Code 연결 — 사업 폴더(PC 폴더 연결)를 Claude Code 작업 폴더로
   VOLT → PC: 폴더 맨 위에 CLAUDE.md(폴더 구조·검토 기준·가져오기 형식), .claude/skills/volt-*(도면검토·출장복명서·내역 비교·현황 보고·서류 정리), _VOLT/현황.json(사업·계약·일정·지적·기록 — 키·사진 없음), _VOLT/검토기준.md
   PC → VOLT: Claude Code가 '_VOLT 가져오기' 폴더에 JSON을 쓰면 앱을 열거나 돌아올 때 읽음 — review(도면 검토 결과 → Claude 2차 검토 결과), issues(지적사항), log(기록), rule(검토 교정) → 읽은 파일은 '_VOLT 가져오기/처리함'으로.
   공감이 만든 안내 파일은 첫 줄 표시(CC_MARK)가 있을 때만 새로 씀 — 담당자가 고쳐 쓰려면 그 줄을 지우면 됨. */
var CC_MARK='<!-- VOLT가 만든 파일 — 이 줄을 지우면 VOLT가 더는 덮어쓰지 않아요 -->',CC_IN='_VOLT 가져오기',CC={busy:false};
async function ccWrite(parts,name,txt,guard){var d=PC.h;for(var x of parts)d=await d.getDirectoryHandle(x,{create:true});var old=null;try{var fh0=await d.getFileHandle(name);old=await (await fh0.getFile()).text()}catch(e){}
  if(old!=null&&(old===txt||(guard&&old.indexOf(CC_MARK)!==0)))return false;var fh=await d.getFileHandle(name,{create:true}),w=await fh.createWritable();await w.write(new Blob([txt],{type:'text/plain;charset=utf-8'}));await w.close();return true}
function ccSnap(){var now=ymd();return {app:'VOLT',ver:typeof APP_VERSION!=='undefined'?APP_VERSION:'',today:ymd(),note:'공감이 PC 폴더에 쓰는 현황(읽기 전용). 키·비밀값·사진 그림은 없음. 바꾸려면 _VOLT 가져오기 폴더에 JSON을 쓰세요(CLAUDE.md 참고).',
  projects:(S.projs||[]).map(function(p){var pl=p.plan||{},sp=p.sup||{},m=null;try{m=pjModel(p,p)}catch(e){}var r=null;try{r=WJ.rows?wjMatch(p):null}catch(e){}
    return {id:p.id,name:p.name,biz:p.bizName||'',trade:p.trade||'',folder:fpBiz(p),school:pl.school||'',year:pl.year||'',kind:pl.kind||'',budget:+pl.budget||0,fee:+pl.fee||0,stage:m?['설계','검토','공사','준공'][Math.min(3,m.cur)]:'',next:m?m.next:'',
      contracts:(pl.contracts||[]).map(function(c){return {kind:c.kind||'',name:c.name||'',contractor:c.contractor||'',amount:+c.amount||0,date:c.date||'',start:c.start||'',end:c.end||''}}),
      revs:(p.revs||[]).map(function(v){return {label:v.label,date:v.date||'',pdf:v.pdf?v.pdf.name:'',xlsx:(v.xlsx||[]).map(function(x){return x.name}),folder:fpKey(revPath(p,v))}}),
      docs:(sp.docs||[]).map(function(d){return {name:d.name,step:stepOfDoc(d)||'',date:d.date||'',folder:fpKey(docPath(p,d))}}),
      done:Object.keys(sp.stepDone||{}).filter(function(k){return sp.stepDone[k]}),
      logs:(sp.logs||[]).map(function(l){return {date:l.date||'',kind:l.kind||'',title:l.title||'',memo:l.memo||'',st:l.st||''}}),
      issues:(sp.issues||[]).map(function(i){return {id:i.id,date:i.date||'',loc:i.loc||'',txt:i.txt||'',due:i.due||'',st:i.st||'',fix:i.fix||'',done:i.done||''}}),
      school_info:r?{name:r.name,kind:r.kind,road:r.road,lat:r.lat,lng:r.lng}:null}}),
  calendar:(function(){try{return calEvents().filter(function(e){return e.d>=now}).sort(function(a,b){return a.d.localeCompare(b.d)}).slice(0,60).map(function(e){return {date:e.d,title:e.t,project:e.p?e.p.name:''}})}catch(e){return []}})()}}
function ccClaudeMd(){return CC_MARK+'\n# 공감 사업 폴더 — Claude Code 작업 안내\n\n이 폴더는 공감(옛 이름 VOLT — 학교 공사 관리 앱, 원주교육지원청 학교시설 전기·통신·소방)가 정리하는 사업 폴더예요. 담당자는 이 폴더에서 Claude Code를 켜고 한국어로 일을 맡겨요.\n\n'+
'## 폴더 구조\n- `사업명/1. 설계`, `2. 도면검토/차수 (날짜)`(도면 PDF·내역서 xlsx), `3. 발주/절차`, `4. 계약서`, `5. 공사/절차`(착공·자재·검측·실정보고·설계변경·출장보고·기성), `6. 현장사진/날짜`(보드판, 안에 `원본(보드판 없음)/`), `7. 준공/절차`, `8. 하자`, `9. 기타`\n- 한 사업에 공종이 둘 이상이면 파트 아래에 `전기`·`통신`·`소방`이 한 칸 더 있음(정확한 자리는 `_VOLT/현황.json`의 folder)\n- `_서류 넣는 곳/` — 아무 서류나 넣으면 공감이 사업·절차를 알아서 골라 옮김\n- `_VOLT/현황.json` — 사업·계약·일정·지적·기록 요약(공감이 씀, **읽기만**)\n- `_VOLT/검토기준.md` — 도면 검토 기준 + 담당자 교정\n- `'+CC_IN+'/` — **Claude Code가 결과를 쓰는 곳** (아래 형식). 공감이 앱을 열 때 읽고 `처리함/`으로 옮김\n\n'+
'## 지킬 것\n- 원본 서류·도면·사진은 지우거나 옮기거나 고치지 않는다. 새 파일은 `'+CC_IN+'/` 또는 담당자가 말한 곳에만.\n- 도면 그림은 `_VOLT/도면검토/<도면>/<분야>/n쪽.png`(공감이 공사명·표제란을 가린 것)를 쓴다. 원본 PDF 쪽 그림을 열려면 담당자 허락.\n- 담당자가 교정한 것(`_VOLT/검토기준.md` 끝)은 꼭 지킨다.\n- 검토 근거: 현행 KEC(2026.1.5 시행), 전기설비기술기준, 전기공사업법·전력기술관리법·전기안전관리법, NFTC, 2026 표준품셈. 내선규정·판단기준 같은 옛 기준은 근거로 쓰지 않는다. 조항 번호를 지어내지 않는다 — 모르면 "확인 필요".\n- 금액은 원 단위 숫자, 날짜는 YYYY-MM-DD.\n\n'+
'## 공감으로 돌려보내는 형식 (`'+CC_IN+'/아무이름.json`, UTF-8)\n```json\n{"volt":"review","file":"도면 PDF 파일 이름","text":"검토 보고(마크다운)","items":[{"kind":"new|revise|agree","mark":null,"page":3,"sheet":"E-03","cat":"전등|전열|동력|간선|분전반|접지·피뢰|약전·통신|소방|건축 간섭|수량·내역|표기 오류|기타","lv":"chk|fix|crit","txt":"의견서 문장","ref":"근거 조항"}]}\n```\n→ 공감에서 그 도면을 열고 검토 › Claude 2차 검토에서 ‘Claude Code 결과 불러오기’.\n```json\n{"volt":"issues","project":"사업 id 또는 이름","items":[{"date":"2027-01-05","loc":"2층 복도","txt":"지적 내용","due":"2027-01-12"}]}\n{"volt":"log","project":"사업 id 또는 이름","date":"2027-01-05","kind":"점검|출장보고|실정보고|설계변경|기성|준공|기타","title":"제목","memo":"내용"}\n{"volt":"rule","text":"검토 교정 — 다음 검토부터 지킬 규칙"}\n{"volt":"rng","file":"범위.json의 file","k":"trunk|panel|light|outlet","items":[{"sev":"bad|warn|info","page":6,"t":"의견서 문장","ref":"KEC 142.3.2"}],"app":[{"t":"앱 결과 문장 앞부분","v":"ok|no","why":"틀린 이유"}],"rules":[{"t":"앱이 자동으로 잡을 규칙 제안"}]}\n```\n\n'+
'## 자주 맡기는 일 (스킬: `.claude/skills/`)\n- `/volt-rng` 도면 범위별 검토 — 공감이 넘긴 간선·분전반·전등·전열 자료(`_VOLT/도면검토/`)를 분야별로 보고 rng JSON으로 (카드에 저절로)\n- `/volt-review` 도면 검토 — 차수 폴더의 도면·내역을 기준에 맞춰 검토하고 review JSON으로\n- `/volt-trip` 출장복명서 — 그날 사진·지적·기록으로 초안(.md)\n- `/volt-boq` 내역 비교 — 두 내역서(당초·변경) 품목·수량·금액 차이 표(.xlsx)\n- `/volt-status` 현황 보고 — 현황.json으로 주간·월간 사업 현황 보고(.md/.xlsx)\n- `/volt-files` 서류 정리 — 흩어진 파일을 이름 규칙대로 `_서류 넣는 곳/`에 모음\n'}
var CC_SKILLS={
 'volt-rng':['도면 범위별 검토 — 공감이 _VOLT/도면검토/에 넘긴 간선·분전반·전등·전열 자료를 분야별로 보고 결과를 공감 카드로 돌려보냄','1. `_VOLT/도면검토/`에서 담당자가 말한 도면 폴더(말이 없으면 가장 최근)를 고른다. `범위.json`(file·분야별 쪽·앱이 이미 찾은 것 app)과 `_VOLT/검토기준.md`(끝의 담당자 교정 포함)를 읽는다.\n2. 담당자가 말한 분야(없으면 전부: 간선·분전반·전등·전열 폴더)마다 `요청.md`(가린 글자·앱 결과·볼 것)와 같은 폴더 `n쪽.png`(가린 그림)를 모두 본다. 원본 PDF 그림은 허락 없이 열지 않는다.\n3. 분야별로 본다 — 간선: 케이블 허용전류↔차단기(KEC 212.4.1)·전압강하(232.3.9)·보호도체(142.3.2)·트레이(232.41.1)·간선표↔계통도 일치 / 분전반: 분기 차단기↔전선 굵기·누전차단기(211.2.4)·예비 회로·회로 수와 결선도 표 / 전등: 전등표 타입별 수량↔평면 개수·비상조명·회로 번호 / 전열: 물기 있는 곳 방수형(234.5)·누전차단기·회로당 콘센트 수. 앱 결과(app)가 틀렸으면 app 칸에 v "no"와 이유를 꼭 쓴다.\n4. `_VOLT 가져오기/rng-<도면>-<분야 영문 k>.json`에 쓴다(CLAUDE.md의 rng 형식): items의 t는 의견서에 그대로 쓸 문장, page는 PDF 쪽 번호, sev는 bad 고칠 것·warn 확인·info 참고. 조항이 확실하지 않으면 ref를 비우고 t에 "확인 필요". rules에는 앱이 다음부터 스스로 잡을 수 있는 규칙(무엇을 보고 어떻게 판단)을 제안한다.\n5. 공감을 켜 두면 결과가 그 분야 카드에 저절로 들어간다. 담당자에게 분야별 개수와 중요한 것 3개를 짧게 말한다.'],
 'volt-review':['도면 검토 — 차수 폴더의 도면 PDF·내역서를 검토 기준으로 보고 공감으로 결과를 돌려보냄','1. `_VOLT/검토기준.md`와 `_VOLT/현황.json`을 읽는다(어느 사업·공종·차수인지 담당자에게 확인).\n2. `사업명/2. 도면검토/`(공종이 여럿이면 그 아래 공종) 차수 폴더의 PDF 글자를 뽑는다(pdftotext 또는 python pypdf). 쪽마다 도면번호·도면명을 적는다.\n3. 검토 기준에 따라 전압강하(KEC 232.3.9)·보호도체(KEC 142.3.2)·과부하 협조(KEC 212.4.1)·트레이(KEC 232.41.1)·옛 기준 표기·도면↔내역 수량/규격을 본다. 확실하지 않으면 lv "chk"와 "확인 필요".\n4. 결과를 `_VOLT 가져오기/검토-YYYYMMDD-차수.json`에 review 형식(CLAUDE.md)으로 쓴다. file은 PDF 파일 이름 그대로.\n5. 담당자에게 지적 개수·중요 지적 3개를 짧게 말한다. 도면 그림이 필요하면 쪽 번호를 말하고 허락을 받는다.'],
 'volt-trip':['출장복명서 초안 — 그날 현장사진·지적·기록으로','1. 날짜(기본 오늘)와 들른 사업을 담당자에게 확인. `_VOLT/현황.json`의 logs·issues, `사업명/6. 현장사진/` 아래 그 날짜 폴더의 사진 파일 이름(시각_위치)을 본다.\n2. 학교별로 □ 출장 목적 / □ 점검 내용(사진 위치·작업) / □ 지적사항·조치 요구 / □ 향후 계획 순서로 공문 말투(~함, ~임) 초안을 쓴다. 사진 그림은 담당자가 허락할 때만 본다.\n3. `_VOLT 가져오기/복명서-YYYYMMDD.md`에 저장하고, 사업마다 log JSON(kind "출장보고")도 쓴다.'],
 'volt-boq':['내역 비교 — 당초·변경 내역서의 품목·수량·금액 차이','1. 비교할 두 xlsx를 담당자에게 확인(보통 도면검토 차수 폴더 또는 설계변경 절차 폴더).\n2. python openpyxl로 공종별 내역서의 품명·규격·단위·수량·단가(재료·노무·경비)를 읽어 품명+규격으로 짝짓는다.\n3. 증·감·신규·삭제 품목과 금액 차이를 표로 `_VOLT 가져오기/내역비교-YYYYMMDD.xlsx`(+요약 .md)에 쓴다. 원본은 고치지 않는다.'],
 'volt-status':['사업 현황 보고 — 현황.json으로 주간·월간 보고','1. `_VOLT/현황.json`을 읽어 사업별 단계·계약(업체·금액·기간)·다가오는 일정·미조치 지적·최근 기록을 모은다.\n2. 원주교육지원청 보고 말투로 표(사업명|공종|단계|계약금액|업체|공기|이번 주 한 일|다음 할 일|문제)를 만든다.\n3. `_VOLT 가져오기/현황보고-YYYYMMDD.md`와 같은 내용의 .xlsx를 쓴다.'],
 'volt-files':['서류 정리 — 흩어진 파일을 공감이 읽게 모음','1. 담당자가 말한 폴더(다운로드 등)에서 계약서·착공계·기성·준공·설계변경·실정보고·도면·내역서로 보이는 파일을 찾는다.\n2. 파일 이름 앞에 학교·사업명이 없으면 `학교명_서류종류_원래이름`으로 바꾼 복사본을 `_서류 넣는 곳/`에 둔다(원본은 그대로). 공감이 사업·절차를 골라 옮긴다.\n3. 무엇을 옮겼는지 목록으로 알려 준다.']};
async function ccExport(loud){if(!PC.h||!PC.ok||CC.busy)return 0;CC.busy=true;var n=0;try{
  if(await ccWrite([],'CLAUDE.md',ccClaudeMd(),true))n++;
  for(var k in CC_SKILLS){var s=CC_SKILLS[k];if(await ccWrite(['.claude','skills',k],'SKILL.md','---\nname: '+k+'\ndescription: '+s[0]+'\n---\n'+CC_MARK+'\n\n'+s[1]+'\n',false))n++}
  await wjLoad();if(await ccWrite(['_VOLT'],'현황.json',JSON.stringify(ccSnap(),null,1),false))n++;
  var std='';try{std=await rvStd()}catch(e){}var rn=(rvNote().t||'').trim();if(await ccWrite(['_VOLT'],'검토기준.md',(std||'# 검토 기준\n')+(rn?'\n\n## 이 기기에서 쌓은 교정(VOLT)\n'+rn+'\n':''),false))n++;
  try{await PC.h.getDirectoryHandle(CC_IN,{create:true})}catch(e){}
}catch(e){if(loud)toast('Claude Code 안내 파일을 못 썼어요: '+e.message)}finally{CC.busy=false}if(loud)toast(n?'PC 폴더에 Claude Code 안내·현황 '+n+'개를 새로 썼어요.':'Claude Code 안내·현황이 이미 최신이에요.');return n}
function ccProj(q){q=String(q||'').trim();if(!q)return null;var L=S.projs||[];return L.filter(function(p){return p.id===q})[0]||L.filter(function(p){return p.name===q})[0]||L.filter(function(p){return p.name.indexOf(q)>=0||q.indexOf(p.name)>=0})[0]||null}
function ccPend(){try{return JSON.parse(localStorage.getItem('ed-ccrv')||'{}')}catch(e){return {}}}
async function ccImport(loud){if(!PC.h||!PC.ok)return 0;var dir;try{dir=await PC.h.getDirectoryHandle(CC_IN,{create:true})}catch(e){return 0}var F=[];try{for await(var en of dir.values()){if(en.kind==='file'&&/\.json$/i.test(en.name))F.push(en)}}catch(e){}
  if(!F.length){if(loud)toast('‘'+CC_IN+'’에 새 결과가 없어요.');return 0}var done=0,msg=[],ch=false;
  for(var en of F){var j=null;try{j=JSON.parse((await (await en.getFile()).text()).replace(/^\uFEFF/,''))}catch(e){msg.push(en.name+': JSON을 못 읽음');continue}var J=[].concat(j),ok=0;
    for(var x of J){if(!x||!x.volt)continue;
      if(x.volt==='review'){var P=ccPend();P[x.file||'']={ts:Date.now(),src:en.name,text:x.text||'',items:x.items||[],need:x.need_pages||[]};try{localStorage.setItem('ed-ccrv',JSON.stringify(P))}catch(e){}ok++;msg.push('도면 검토 '+(x.items||[]).length+'건('+(x.file||'')+')')}
      else if(x.volt==='issues'){var p=ccProj(x.project);if(!p){msg.push(en.name+': 사업 ‘'+(x.project||'')+'’을 못 찾음');continue}(x.items||[]).forEach(function(i){issuesOf(p).push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),date:i.date||ymd(),loc:i.loc||'',txt:i.txt||'',due:i.due||'',st:'open',src:'Claude Code'})});ch=true;ok++;msg.push(p.name+' 지적 '+(x.items||[]).length+'건')}
      else if(x.volt==='log'){var p2=ccProj(x.project);if(!p2){msg.push(en.name+': 사업 ‘'+(x.project||'')+'’을 못 찾음');continue}var sp=supOf(p2);sp.logs=sp.logs||[];sp.logs.push({id:Date.now().toString(36),stage:'build',kind:x.kind||'기타',date:x.date||ymd(),title:x.title||'Claude Code',memo:x.memo||'',st:'in',ts:Date.now()});ch=true;ok++;msg.push(p2.name+' 기록')}
      else if(x.volt==='rng'&&x.k){var Q;try{Q=JSON.parse(localStorage.getItem('ed-ccrng')||'{}')}catch(e){Q={}}var fq=x.file||'';Q[fq]=Q[fq]||{};Q[fq][x.k]={items:x.items||[],app:x.app||[],rules:x.rules||[],ts:Date.now(),src:en.name};try{localStorage.setItem('ed-ccrng',JSON.stringify(Q))}catch(e){}ok++;msg.push('도면 '+(RNG_NM[x.k]||x.k)+' 검토 '+(x.items||[]).length+'건');if($('rngBox'))setTimeout(rngPaint,0)}
      else if(x.volt==='rule'&&x.text){var N=rvNote();rvNoteSave(((N.t||'').trim()+'\n- '+String(x.text).trim()).trim());ok++;msg.push('검토 교정 1건')}}
    if(ok){done++;try{var pd=await dir.getDirectoryHandle('처리함',{create:true}),fh=await pd.getFileHandle(ymd()+'_'+en.name,{create:true}),w=await fh.createWritable();await w.write(await en.getFile());await w.close();await dir.removeEntry(en.name)}catch(e){}}}
  if(ch)await PDB.save(S.projs);if(msg.length)toast('Claude Code 결과: '+msg.slice(0,4).join(' · ')+(msg.length>4?' 외 '+(msg.length-4):''),5000);if(ch&&(S.tab==='home'||S.tab==='pj'))renderHome();return done}
var _pcSync83=pcSync;pcSync=async function(){var r=await _pcSync83.apply(this,arguments);try{await ccExport(false)}catch(e){}return r};
var _pcKick83=pcKick;pcKick=function(){_pcKick83.apply(this,arguments);if(pcCan())pcLoad().then(function(){if(PC.h&&PC.ok)ccImport(false)})};
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&PC.h&&PC.ok)setTimeout(function(){ccImport(false)},1200)});
setTimeout(function(){if(pcCan())pcLoad().then(function(){if(PC.h&&PC.ok){ccImport(false);ccExport(false)}})},3500);
/* Claude 2차 검토: 이 도면에 Claude Code 결과가 있으면 불러오기 */
var _renderClaude83=renderClaude;renderClaude=function(){var r=_renderClaude83.apply(this,arguments);try{var box=$('v-claude'),P=ccPend(),nm=S.file&&S.file.name,x=nm&&P[nm];if(box&&x&&!box.querySelector('.cc-in')){var d=document.createElement('div');d.className='card cc-in';d.innerHTML='<div class="ph"><h2>'+ico('review')+'Claude Code 검토 결과</h2></div><div class="mini">PC Claude Code가 이 도면(‘'+esc(nm)+'’)을 검토한 결과 '+(x.items||[]).length+'건이 있어요('+esc(x.src||'')+').</div><div class="v7-btns"><button type="button" class="v7-btn p" id="ccLoad">결과로 불러오기</button><button type="button" class="v7-btn" id="ccDrop">버리기</button></div>';box.insertBefore(d,box.firstChild);
  $('ccLoad').addEventListener('click',function(){var R=clParse('```json\n'+JSON.stringify({items:x.items,need_pages:x.need})+'\n```','Claude Code(PC)');R.text=x.text||'';clSaveR(R);var Q=ccPend();delete Q[nm];try{localStorage.setItem('ed-ccrv',JSON.stringify(Q))}catch(e){}toast('불러왔어요 — 항목마다 맞음/틀림을 눌러 교정해 주세요.');renderClaude()});
  $('ccDrop').addEventListener('click',function(){var Q=ccPend();delete Q[nm];try{localStorage.setItem('ed-ccrv',JSON.stringify(Q))}catch(e){}renderClaude()})}}catch(e){}return r};
function ccSheet(){closeSheet();var ov=document.createElement('div');ov.className='esheet';var pc=pcCan(),on=PC.h&&PC.ok;
  ov.innerHTML='<div class="es-box"><div class="es-head"><div><b>PC Claude Code 연결</b><small>사업 폴더를 Claude Code 작업 폴더로</small></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div class="es-body">'+
  '<div class="mini">PC에 Claude Code를 깔고 <b>공감이 정리하는 사업 폴더</b>에서 켜면, Claude Code가 폴더 구조·검토 기준·사업 현황을 알고 일해요. 결과는 ‘'+CC_IN+'’ 폴더로 돌아와 앱에 들어가요(유료 API 키 필요 없음 — Claude 구독으로).</div>'+
  '<div class="cc-st">'+(!pc?'이 기기(브라우저)는 PC 폴더 연결이 안 돼요 — PC 크롬·엣지에서 열어 주세요.':on?'연결된 폴더: <b>'+esc(PC.h.name)+'</b>':'PC 폴더가 아직 연결 안 됨 — 서류 › 사업 폴더의 ‘내 컴퓨터 폴더’에서 연결하세요.')+'</div>'+
  '<div class="v7-sec">폴더에 두는 것</div><ul class="cc-ul"><li><b>CLAUDE.md</b> — 폴더 구조·지킬 것·돌려보내는 형식</li><li><b>.claude/skills</b> — /volt-review 도면 검토 · /volt-trip 출장복명서 · /volt-boq 내역 비교 · /volt-status 현황 보고 · /volt-files 서류 정리</li><li><b>_VOLT/현황.json</b> — 사업·계약·일정·지적·기록(키·사진 없음), <b>_VOLT/검토기준.md</b></li></ul>'+
  '<div class="v7-sec">돌아오는 것</div><ul class="cc-ul"><li>도면 검토 결과 → 검토 › Claude 2차 검토에서 불러오기(맞음/틀림 교정 그대로)</li><li>지적사항 · 기록 · 검토 교정 규칙</li></ul>'+
  '<div class="v7-btns"><button type="button" class="v7-btn p" id="ccW"'+(on?'':' disabled')+'>안내·현황 지금 쓰기</button><button type="button" class="v7-btn" id="ccR"'+(on?'':' disabled')+'>결과 지금 가져오기</button></div>'+
  '<p class="v7-note">PC에서: 사업 폴더에서 터미널을 열고 <code>claude</code> → “E-동 2차 도면 검토해줘(/volt-review)”처럼 맡기면 돼요. 앱을 켜 두면 결과가 자동으로 들어와요.</p></div></div>';
  document.body.appendChild(ov);ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});$('esX').addEventListener('click',closeSheet);
  var w=$('ccW');if(w)w.addEventListener('click',function(){busyBtn(w,ccExport(true))});var rr=$('ccR');if(rr)rr.addEventListener('click',function(){busyBtn(rr,ccImport(true))})}

/* ===================== v8.4 출장 중 막대 — 어느 화면에서든 한 번에 찍기·지적·출장 보기·끝 (사용자: 출장 모드가 폰에서 조작이 귀찮으면 안 씀) */
function tmBar(){var on=tripOn(),b=$('tmBar');document.body.classList.toggle('trip-on',on);if(!on){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='tmBar';document.body.appendChild(b);b.addEventListener('click',function(e){var t=e.target.closest('[data-tb]');if(!t)return;var T=tripLS()||{pids:[]},k=t.dataset.tb;
    if(k==='m')tripMode();else if(k==='c'){var p=curProj();if(!p||(T.pids||[]).indexOf(p.id)<0){S.cur={p:(T.pids||[])[0],r:null};v7save()}openCamera()}
    else if(k==='i'){var q=curProj();if(!q||(T.pids||[]).indexOf(q.id)<0)q=projById((T.pids||[])[0]);if(q)issueForm(q)}else if(k==='e')tripEnd(T)})}
  var T=tripLS()||{pids:[]},P=(T.pids||[]).map(projById).filter(Boolean),bz={};P.forEach(function(p){bz[p.biz||p.id]=1});var n=(S.photos||[]).filter(function(m){return m.trip===T.id||(m.date===T.date&&(T.pids||[]).indexOf(m.pid)>=0)}).length;
  b.innerHTML='<button type="button" class="tmb-t" data-tb="m">'+ico('pin')+'<span><b>출장 중</b><small>'+Object.keys(bz).length+'곳 · 사진 '+n+'장</small></span></button><button type="button" class="tmb-c" data-tb="c">'+ico('camera')+'찍기</button><button type="button" class="tmb-b" data-tb="i">지적</button><button type="button" class="tmb-b" data-tb="e">끝</button>'}
var _tmFab84=tmFab;tmFab=function(){_tmFab84.apply(this,arguments);tmBar();try{if(S.tab==='home')renderHome7();else if(S.tab==='map')wjRefresh();else if(S.tab==='photo')renderPhoto()}catch(e){}};
var _phMeta84=PHDB.meta;PHDB.meta=function(){var r=_phMeta84.apply(this,arguments);if(tripOn())setTimeout(tmBar,300);return r};
setTimeout(tmBar,1200);
