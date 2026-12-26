/* ===================== v2.2 검토 작업대 2: 검사창 탭·검토 가이드·컬러 보기·3D 조감도·겹쳐보기 자동·간섭·의견서 ===================== */
/* ---------- 오른쪽 검사창 탭 ---------- */
var INSP=[['guide','가이드'],['mark','검토 표시'],['qty','수량'],['note','노트'],['ov','겹쳐보기'],['mdl','모델링']];
function setInsp(g){S.insp=g;var sd=document.querySelector('#v-qty .side');if(sd)sd.dataset.insp=g;renderInsp();if(g==='ov')renderOvPanel()}
function renderInsp(){
  var b=$('inspTabs');if(!b)return;var M=mkLoad(),here=mkHere().length,cl=(S.ovClash||[]).length;
  b.innerHTML=INSP.filter(function(t){return t[0]!=='mdl'||S.mode==='mdl'}).map(function(t){var n=t[0]==='mark'?here:t[0]==='ov'?cl:0;return '<button type="button" data-ig="'+t[0]+'" aria-pressed="'+(S.insp===t[0])+'">'+t[1]+(n?'<span class="ibadge'+(t[0]==='ov'?' bad':'')+'">'+n+'</span>':'')+'</button>'}).join('');
  b.querySelectorAll('[data-ig]').forEach(function(x){x.addEventListener('click',function(){setInsp(x.dataset.ig)})});
}

/* ---------- 자주 나오는 지적(도면 종류별) ---------- */
var COMMON={
 light:[['전등표 수량·평면도 기호 수·내역 수량이 서로 다름','수량·내역'],['기호 없이 그린 기구(화장실 다운라이트 등)·확대평면도 기구 누락','전등'],['창측 조명이 별도 점멸회로로 나뉘지 않음','전등','L:en:제10조'],['비상조명등·유도등 위치가 소방도면과 다름','소방'],['한 분기회로에 기구가 너무 많음(차단기 정격 대비 부하)','분전반','K:212.4.1'],['보·몰딩·덕트 위치와 등기구가 겹침(반사천장도 대조)','건축 간섭'],['천장 배관을 CD관(합성수지관)으로 표기 — 이중천장 속이면 시설 불가, 슬래브 매입인지 확인','전등','K:232.11.1']],
 exit:[['피난구유도등이 출입구 위치와 맞지 않음','소방'],['복도통로유도등 간격 초과·구부러진 곳 누락','소방'],['전기도면과 소방도면에 같은 기구가 중복 또는 누락','소방']],
 outlet:[['물 쓰는 곳(화장실·조리실·실습실) 콘센트 누전차단기·방수형 표기 누락','전열'],['교실 전자칠판·TV·냉난방기 전용 회로 누락','전열'],['평면도 콘센트 회로번호가 분전반 결선도와 다름','표기 오류'],['보호도체(접지선) 가닥 누락·굵기 미달','전열','K:142.3.2'],['바닥·벽 콘센트가 가구·칠판 위치와 겹침','건축 간섭']],
 panel:[['차단기 정격이 전선 허용전류보다 큼(과부하 보호 협조)','분전반','K:212.4.1'],['예비 회로·여유 공간 부족','분전반'],['분전반 앞 작업공간·문 열림 공간 부족(EPS)','건축 간섭'],['상별 부하 불균형','분전반'],['결선도 회로 수와 평면도 회로 표기 불일치','표기 오류']],
 feeder:[['긴 간선의 전압강하 초과','간선','K:232.3.9'],['보호도체 굵기 미달','간선','K:142.3.2'],['케이블 굵기에 비해 차단기 정격 과대','간선','K:212.4.1'],['계통도와 간선배치도의 케이블 규격·경로 불일치','표기 오류'],['트레이 케이블 충전 과다','간선','K:232.41.1']],
 tray:[['트레이 경로가 덕트·배관·보와 겹침','건축 간섭'],['방화구획 관통부 내화충전 표기 누락','간선'],['트레이 폭·단수에 비해 케이블이 많음','간선','K:232.41.1'],['트레이 접지(본딩) 표기 누락','접지·피뢰']],
 sub:[['변압기 용량 산정 근거(수용률·부등률) 누락','간선'],['비상전원수전설비: 소방회로 전용 방화구획·일반회로와 불연 격벽(또는 15 cm 이격)·"소방시설용" 표시 누락','소방','L:f602:2.2'],['수배전반 앞·뒤 이격 거리 부족','건축 간섭'],['전기실 장비 반입 경로·출입문 크기 검토 누락','건축 간섭'],['차단기 차단용량·보호계전기 정정 검토 누락','간선']],
 ltn:[['피뢰 인하도선 수·간격 표기 누락','접지·피뢰'],['접지저항 목표값·측정단자함 위치 누락','접지·피뢰'],['등전위본딩 대상(수도관·가스관·철골) 누락','접지·피뢰'],['SPD 설치 위치(인입부·분전반) 누락','접지·피뢰']],
 pv:[['모듈 배치가 옥상 설비·난간·점검로와 겹침','건축 간섭'],['인버터 용량과 모듈 용량 비율 확인 누락','기타'],['직류 측 케이블·차단기 표기 누락','간선']],
 fire:[['비상콘센트 설치 층·위치 누락','소방'],['소방회로 개폐기·차단기에 "소방시설용" 표시 누락, 소방회로가 일반회로 사고에 영향받는 결선','소방','L:f602:2.3'],['비상방송·감지기 회로의 비상전원 누락','소방']],
 seis:[['분전반·트레이·발전기 내진 고정 상세 누락','기타']],
 sub2:[]
};
function guideTopics(){try{return studyTopics().list}catch(e){return []}}
function mkPendStart(o){S.mkPend=o;setMode('mark');setInsp('mark');stage.scrollIntoView({block:'center'});toast('도면에서 그 위치를 누르세요: '+o.txt,4500)}
function renderGuidePanel(){
  var box=$('guidePanel');if(!box)return;if(!S.segs.length){box.hidden=true;return}box.hidden=false;
  var T=guideTopics(),M=mkLoad(),h='';
  var com=[];T.forEach(function(s){(COMMON[s.id]||[]).forEach(function(c){com.push(c)})});
  if(com.length)h+='<div class="ph"><h2>자주 나오는 지적</h2><span class="mini">누르면 그 자리에 검토 표시</span></div><div class="gd-com">'+com.map(function(c,i){return '<button type="button" class="gd-row" data-cm="'+i+'"><span class="gd-cat">'+esc(c[1])+'</span><span>'+esc(c[0])+'</span>'+ico('pin')+'</button>'}).join('')+'</div>';
  T.forEach(function(s){
    var key=function(i){return S.pageNum+'|s:'+s.id+':'+i},dn=s.chk.filter(function(c,i){return M.chk[key(i)]}).length;
    h+='<div class="gd-sec"><div class="ph"><h2>'+esc(s.t)+'</h2><span class="mini">'+dn+' / '+s.chk.length+'</span></div><div class="gd-bar"><i style="width:'+Math.round(dn/s.chk.length*100)+'%"></i></div>';
    h+=s.chk.map(function(c,i){var on=M.chk[key(i)];return '<div class="gd-it'+(on?' on':'')+'"><button type="button" class="ck'+(on?' on':'')+'" data-gk="'+key(i)+'"><i>'+(on?'✓':'')+'</i><span>'+(c.a?'<em class="tag auto">자동</em> ':'')+esc(c.t)+'</span></button>'+
      (c.d||c.r?'<details><summary>설명·근거</summary>'+(c.d?'<div class="mini">'+esc(c.d)+'</div>':'')+(c.r?'<div class="chips">'+c.r.map(refChip).join('')+'</div>':'')+'</details>':'')+
      '<button type="button" class="linkbtn" data-gm="'+s.id+':'+i+'">지적으로 표시</button></div>'}).join('');
    if(s.site&&s.site.length)h+='<details class="gd-site"><summary>공사감독 때 볼 것</summary><ul>'+s.site.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></details>';
    h+='</div>';
  });
  if(!T.length&&!com.length)h+='<div class="mini">이 도면의 분야를 판단하지 못했어요. ‘노트’ 탭이나 자료 › 검토 노트에서 분야별 항목을 볼 수 있어요.</div>';
  box.innerHTML=h;bindStudy(box);
  box.querySelectorAll('[data-cm]').forEach(function(b){b.addEventListener('click',function(){var c=com[+b.dataset.cm];mkPendStart({txt:c[0],cat:c[1],ref:c[2]?String(c[2]).replace(/^K:/,'KEC ').replace(/^L:[a-z0-9]+:/,''):''})})});
  box.querySelectorAll('[data-gk]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.gk;if(M.chk[k])delete M.chk[k];else M.chk[k]=1;mkSave();renderGuidePanel();renderHomeBadges()})});
  box.querySelectorAll('[data-gm]').forEach(function(b){b.addEventListener('click',function(){var p=b.dataset.gm.split(':'),s=T.filter(function(x){return x.id===p[0]})[0],c=s&&s.chk[+p[1]];if(!c)return;
    mkPendStart({txt:c.t,cat:mkGuess(),ref:(c.r||[]).filter(function(r){return r.indexOf('Q:')}).map(function(r){return r.replace(/^K:/,'KEC ').replace(/^L:[a-z0-9]+:/,'')}).join(', ')})})});
}
function renderHomeBadges(){}

/* ---------- 보기 방식: 기본 / 어둡게 / 컬러 ---------- */
try{S.vs=localStorage.getItem('ed-vs')||(localStorage.getItem('ed-rv')==='1'?'dark':'base')}catch(e){S.vs='base'}
S.rv=S.vs!=='base';
function setVS(v){S.vs=v;S.rv=v!=='base';try{localStorage.setItem('ed-vs',v)}catch(e){}document.querySelectorAll('[data-vs]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.vs===v?'true':'false')});renderVLeg();draw()}
var ROOMS=[[/화장실|샤워|탈의|세면|조리|세척|위생/,'#38bdf8','물 쓰는 곳'],[/복도|홀$|로비|계단|현관|E\.?V|엘리베이터|승강|램프|통로/,'#94a3b8','이동'],[/EPS|TPS|전기실|기계실|발전기실|MDF|IDF|통신실|공조실|PIT|창고|설비/,'#fb923c','설비'],[/교실|실습|과학|음악|미술|도서|컴퓨터|특별실|강의|교과|학습|돌봄|유치/,'#a3e635','학습'],[/교무|행정|교장|회의|상담|보건|방송|당직|휴게|준비실|자료실|사무|숙직/,'#c084fc','관리'],[/강당|체육|다목적|식당|급식|공연|시청각/,'#facc15','큰 공간']];
function roomLabels(){
  if(S._rlFor===S.texts)return S._rl;var out=[];
  S.texts.forEach(function(t){var s=String(t.s).trim();if(s.length<2||s.length>14||/\d{3,}|[=:]/.test(s))return;for(var i=0;i<ROOMS.length;i++)if(ROOMS[i][0].test(s)){out.push({s:s,x:t.x+(t.w||0)/2,y:t.y-t.z/2,c:ROOMS[i][1],z:t.z});break}});
  out=out.filter(function(a,i){return !out.slice(0,i).some(function(b){return b.s===a.s&&Math.hypot(a.x-b.x,a.y-b.y)<a.z*4})});
  var mpt=planScale();out.forEach(function(a){var d=1e9;out.forEach(function(b){if(b!==a)d=Math.min(d,Math.hypot(a.x-b.x,a.y-b.y))});a.r=Math.max(1.5/mpt,Math.min(9/mpt,d*0.55))});
  S._rlFor=S.texts;S._rl=out;return out;
}
var GLOW={};
function glowSp(col){if(GLOW[col])return GLOW[col];var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,col);r.addColorStop(.18,col);r.addColorStop(.45,col+'66');r.addColorStop(1,col+'00');g.fillStyle=r;g.fillRect(0,0,64,64);return GLOW[col]=c}
function paintZones(k){if(S.vs!=='color')return;roomLabels().forEach(function(a){var g=ctx.createRadialGradient(a.x,a.y,0,a.x,a.y,a.r);g.addColorStop(0,a.c+'3a');g.addColorStop(1,a.c+'00');ctx.fillStyle=g;ctx.fillRect(a.x-a.r,a.y-a.r,a.r*2,a.r*2)})}
function paintColorFx(k){
  if(S.vs!=='color')return;var u=dpr/k;
  ctx.save();ctx.globalCompositeOperation='lighter';
  if(S.wire&&S.wire.W){var byN={};S.wire.W.forEach(function(s){(byN[s._n||2]||(byN[s._n||2]=[])).push(s)});
    Object.keys(byN).forEach(function(n){var col=WCOL2[n]||'#e2e8f0';[[5,.18],[1.6,.95]].forEach(function(p){ctx.beginPath();byN[n].forEach(function(s){ctx.moveTo(s.p[0],s.p[1]);ctx.lineTo(s.p[2],s.p[3])});ctx.strokeStyle=col;ctx.globalAlpha=p[1];ctx.lineWidth=Math.max(p[0]*u,p[0]*0.12);ctx.stroke()})})}
  ctx.globalAlpha=1;
  S.groups.forEach(function(g){if(!g.show||!g.hits.length)return;var sp=glowSp(g.color),R=(Math.max(g.tw,g.th)*0.5+1.4)*3.2;g.hits.forEach(function(h){if(h.off)return;ctx.drawImage(sp,h.x-R,h.y-R,R*2,R*2)})});
  ctx.restore();
  if(S.view.z>0.6){ctx.font='600 '+11*u+'px Pretendard,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    roomLabels().forEach(function(a){var w=ctx.measureText(a.s).width+12*u,hh=18*u;ctx.fillStyle='rgba(10,16,32,.78)';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(a.x-w/2,a.y-hh/2,w,hh,4*u);else ctx.rect(a.x-w/2,a.y-hh/2,w,hh);ctx.fill();ctx.strokeStyle=a.c;ctx.lineWidth=1*u;ctx.stroke();ctx.fillStyle='#f1f5f9';ctx.fillText(a.s,a.x,a.y+.5*u)});
    ctx.textAlign='start';ctx.textBaseline='alphabetic'}
}
var WCOL2={2:'#94a3b8',3:'#fb923c',4:'#38bdf8',5:'#e879f9',6:'#4ade80',7:'#f87171',8:'#2dd4bf'};
function renderVLeg(){
  var L=$('vleg');if(!L)return;if(S.vs!=='color'||!S.segs.length){L.hidden=true;return}
  var G=S.groups.filter(function(g){return g.show&&g.hits.length}),h='';
  if(G.length)h+='<div class="vl-h">기구</div>'+G.slice(0,10).map(function(g){return '<div><i style="background:'+g.color+'"></i>'+esc(g.type||g.name||'')+' <b>'+g.hits.filter(function(x){return !x.off}).length+'</b></div>'}).join('');
  if(S.wire&&S.wire.W&&S.wire.W.length){var ns={};S.wire.W.forEach(function(s){ns[s._n||2]=1});h+='<div class="vl-h">배선 가닥</div><div class="vl-w">'+Object.keys(ns).sort().map(function(n){return '<span><i style="background:'+(WCOL2[n]||'#ccc')+'"></i>'+n+'</span>'}).join('')+'</div>'}
  var R=roomLabels(),rc={};R.forEach(function(a){ROOMS.forEach(function(x){if(x[1]===a.c)rc[x[2]]=x[1]})});var rk=Object.keys(rc);
  if(rk.length)h+='<div class="vl-h">실 구분</div><div class="vl-w">'+rk.map(function(n){return '<span><i style="background:'+rc[n]+'"></i>'+n+'</span>'}).join('')+'</div>';
  if(S.vlegMin==null)S.vlegMin=window.innerWidth<700;
  L.innerHTML=S.vlegMin?'<div class="vl-h">범례 보기 ▸</div>':h+'<div class="vl-h" style="text-align:right">접기 ▾</div>';L.hidden=!h;L.classList.toggle('min',!!S.vlegMin);
}

/* ---------- 축척 추정(1pt → m) ---------- */
function planScale(){
  if(S.mdl&&S.mdl.k)return S.mdl.k/1000;
  var c={};(S.texts||[]).forEach(function(t){var m=String(t.s).match(/1\s*\/\s*(50|100|150|200|250|300|400|500|600|1000|1200)(?!\d)/);if(m)c[m[1]]=(c[m[1]]||0)+1});
  var ks=Object.keys(c).map(Number).sort(function(a,b){return c[b]-c[a]||b-a}),den=ks.length?ks[0]:100;
  if(Math.max(S.pw,S.ph)<1400){if(ks.length>1)den=Math.max(ks[0],ks[1]);else if(ks.length&&!(S.texts||[]).some(function(t){return /A3/.test(t.s)}))den=den*2}
  S.scaleDen=den;return 0.0003528*den;
}
/* 건축 배경선에서 벽(평행한 두 선)을 찾는다 */
function planWalls(mpt){
  function run(useDk){
    var H=[],V=[],minL=0.7/mpt,maxL=40/mpt;
    for(var i=0;i<S.segs.length;i++){var s=segAt(i);if(s.p.length!==4||(!useDk&&s.dk))continue;var p=s.p,dx=p[2]-p[0],dy=p[3]-p[1],L=Math.hypot(dx,dy);if(L<minL||L>maxL)continue;
      if(Math.abs(dy)<L*0.02)H.push({a:Math.min(p[0],p[2]),b:Math.max(p[0],p[2]),c:(p[1]+p[3])/2});else if(Math.abs(dx)<L*0.02)V.push({a:Math.min(p[1],p[3]),b:Math.max(p[1],p[3]),c:(p[0]+p[2])/2})}
    function pair(L){L.sort(function(x,y){return x.c-y.c});var out=[],lo=0.07/mpt,hi=0.65/mpt;
      for(var i=0;i<L.length&&out.length<9000;i++){var A=L[i];if(A.u)continue;for(var j=i+1,n=0;j<L.length&&L[j].c-A.c<=hi&&n<80;j++,n++){var B=L[j];if(B.u||B.c-A.c<lo)continue;var a=Math.max(A.a,B.a),b=Math.min(A.b,B.b);if(b-a>0.6*Math.min(A.b-A.a,B.b-B.a)){out.push({a:a,b:b,c0:A.c,c1:B.c});A.u=B.u=1;break}}}
      return out}
    return {h:pair(H),v:pair(V)};
  }
  var w=run(false);if(w.h.length+w.v.length<15)w=run(true);return w;
}

/* ---------- 3D 조감도 ---------- */
async function openBird(){
  if(!S.segs.length){toast('먼저 도면을 여세요.');return}
  if(document.querySelector('.m3d'))return;/* 두 번 누르면 두 겹이 되어 위 창이 비고 닫기도 안 먹는다 */
  var ov=document.createElement('div');ov.className='m3d bird';
  ov.innerHTML='<div class="m3dbar"><b>3D 조감도</b><span class="mini" id="bdInfo"></span><div class="seg"><button type="button" id="bdN" aria-pressed="true">밤</button><button type="button" id="bdW" aria-pressed="true">벽</button><button type="button" id="bdL" aria-pressed="true">빛</button><button type="button" id="bdT" aria-pressed="true">실 이름</button></div><button type="button" id="bdX">닫기</button></div><div id="bdBox"><div class="mini ln-w" id="bdWt"><i class="spin"></i>3D 만드는 중…</div></div><div class="mini m3dhelp">끌기: 돌리기 · 두 손가락(오른쪽 버튼·Shift+끌기): 이동 · 벌리기(휠): 확대</div>';
  document.body.appendChild(ov);
  /* 닫기는 가장 먼저 잇는다: 만들다 멈추거나 실패해도 닫을 수 있게 */
  var R=null,onR=null;function close(){if(!ov.parentNode)return;if(onR)window.removeEventListener('resize',onR);try{if(R){R.dispose();if(R.forceContextLoss)R.forceContextLoss()}}catch(e){}ov.remove();S.m3dClose=null;S.bird=null}
  $('bdX').addEventListener('click',close);S.m3dClose=close;
  try{await loadThree();await new Promise(function(r){requestAnimationFrame(function(){setTimeout(r,30)})});if(!ov.parentNode)return;birdBuild()}catch(e){console.warn('3D',e);close();toast(e&&e.message&&/불러|인터넷/.test(e.message)?e.message:'3D를 만들지 못했어요. 도면을 다시 열고 눌러 보세요.',5000)}
  function birdBuild(){var T=THREE,mpt=planScale(),night=true,show={wall:true,light:true,label:true};
  var host=$('bdBox'),W=host.clientWidth,H=host.clientHeight;
  R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.setSize(W,H);$('bdWt').remove();host.appendChild(R.domElement);
  var sc=new T.Scene(),cam=new T.PerspectiveCamera(40,W/H,0.1,5000);
  var hemi=new T.HemisphereLight(0xffffff,0x667788,0.8);sc.add(hemi);var dl=new T.DirectionalLight(0xffffff,0.55);dl.position.set(-40,80,30);sc.add(dl);
  var PW=S.pw*mpt,PH=S.ph*mpt;
  /* 바닥: 도면을 그림으로 깐다 */
  function floorTex(){var f=Math.min((matchMedia('(pointer:coarse)').matches?3072:4096)/Math.max(S.pw,S.ph),6),c=document.createElement('canvas');c.width=Math.round(S.pw*f);c.height=Math.round(S.ph*f);var g=c.getContext('2d');
    g.fillStyle=night?'#0c1322':'#eef1f5';g.fillRect(0,0,c.width,c.height);g.setTransform(f,0,0,f,0,0);
    [[false,night?'rgba(120,145,180,.45)':'rgba(90,100,120,.45)'],[true,night?'rgba(200,214,230,.7)':'rgba(30,40,60,.85)']].forEach(function(pp){g.beginPath();S.segs.forEach(function(s){if(s.dk!==pp[0])return;var p=s.p;g.moveTo(p[0],p[1]);if(p.length===4)g.lineTo(p[2],p[3]);else g.bezierCurveTo(p[2],p[3],p[4],p[5],p[6],p[7])});g.strokeStyle=pp[1];g.lineWidth=pp[0]?0.5:0.3;g.stroke()});
    var t=new T.CanvasTexture(c);t.anisotropy=8;return t}
  var floorM=new T.MeshBasicMaterial({color:0xffffff}),floor=new T.Mesh(new T.PlaneGeometry(PW,PH),floorM);floor.rotation.x=-Math.PI/2;floor.position.set(PW/2,0,PH/2);sc.add(floor);
  /* 벽 */
  var Wl=planWalls(mpt),wh=2.1,pos=[],x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;
  function box(xa,xb,za,zb){var y0=0,y1=wh;[[xa,za],[xb,za],[xb,zb],[xa,zb]];var v=[[xa,y0,za],[xb,y0,za],[xb,y0,zb],[xa,y0,zb],[xa,y1,za],[xb,y1,za],[xb,y1,zb],[xa,y1,zb]],f=[[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]];f.forEach(function(t){t.forEach(function(i){pos.push(v[i][0],v[i][1],v[i][2])})});x0=Math.min(x0,xa);x1=Math.max(x1,xb);z0=Math.min(z0,za);z1=Math.max(z1,zb)}
  Wl.h.forEach(function(w){box(w.a*mpt,w.b*mpt,w.c0*mpt,w.c1*mpt)});Wl.v.forEach(function(w){box(w.c0*mpt,w.c1*mpt,w.a*mpt,w.b*mpt)});
  var wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(pos,3));wg.computeVertexNormals();
  var wallM=new T.MeshLambertMaterial({color:0x334155}),walls=new T.Mesh(wg,wallM);sc.add(walls);
  /* 등기구·빛 */
  var pool=document.createElement('canvas');pool.width=pool.height=128;var pg2=pool.getContext('2d'),rg=pg2.createRadialGradient(64,64,0,64,64,64);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(.35,'rgba(255,255,255,.45)');rg.addColorStop(1,'rgba(255,255,255,0)');pg2.fillStyle=rg;pg2.fillRect(0,0,128,128);
  var poolT=new T.CanvasTexture(pool),lights=new T.Group(),nf=0,ch=2.7;sc.add(lights);
  var poolG=new T.PlaneGeometry(1,1),lumG=new T.BoxGeometry(1,0.05,1);
  S.groups.forEach(function(g){if(!g.show||!g.hits.length)return;var col=new T.Color(g.color),pm=new T.MeshBasicMaterial({map:poolT,color:col,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),lm=new T.MeshBasicMaterial({color:col.clone().lerp(new T.Color(0xffffff),.55)});
    var sz=Math.max(0.35,Math.min(1.2,Math.max(g.tw,g.th)*mpt));
    g.hits.forEach(function(h){if(h.off)return;nf++;var x=h.x*mpt,z=h.y*mpt;var p=new T.Mesh(poolG,pm);p.rotation.x=-Math.PI/2;p.scale.set(3.4,3.4,1);p.position.set(x,0.02,z);lights.add(p);var l=new T.Mesh(lumG,lm);l.scale.set(sz,1,sz);l.position.set(x,ch,z);lights.add(l);
      x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)})});
  /* 배선(가닥 수 색) */
  if(S.wire&&S.wire.W&&S.wire.W.length){var byN={};S.wire.W.forEach(function(s){(byN[s._n||2]||(byN[s._n||2]=[])).push(s)});Object.keys(byN).forEach(function(n){var a=[];byN[n].forEach(function(s){a.push(s.p[0]*mpt,ch-0.1,s.p[1]*mpt,s.p[2]*mpt,ch-0.1,s.p[3]*mpt)});var gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(a,3));lights.add(new T.LineSegments(gg,new T.LineBasicMaterial({color:WCOL2[n]||'#ffffff'})))})}
  /* 분전반 이름 → 빨간 함 */
  S.texts.forEach(function(t){if(/^(?:LP|PP|EP|ELP|MCC|PL|[LPE])-?\d{1,3}[A-Z]?$/i.test(String(t.s).trim())){var m=new T.Mesh(new T.BoxGeometry(0.7,1.4,0.25),new T.MeshLambertMaterial({color:0xef4444,emissive:0x5a0a0a}));m.position.set((t.x+(t.w||0)/2)*mpt,1.2,t.y*mpt);sc.add(m)}});
  /* 글자 표지(실 이름·검토 표시) */
  function sprite(txt,bg,fg,hgt){var c=document.createElement('canvas'),g=c.getContext('2d');g.font='600 44px Pretendard,sans-serif';var w=Math.ceil(g.measureText(txt).width)+40;c.width=w;c.height=72;g=c.getContext('2d');g.font='600 44px Pretendard,sans-serif';g.fillStyle=bg;if(g.roundRect){g.beginPath();g.roundRect(0,0,w,72,14);g.fill()}else g.fillRect(0,0,w,72);g.fillStyle=fg;g.textBaseline='middle';g.fillText(txt,20,38);var s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}));s.scale.set(hgt*w/72,hgt,1);return s}
  var labels=new T.Group();sc.add(labels);
  roomLabels().slice(0,120).forEach(function(a){var s=sprite(a.s,'rgba(10,16,32,.82)','#f8fafc',Math.max(0.9,Math.max(x1-x0,z1-z0,10)/90));s.position.set(a.x*mpt,2.2,a.y*mpt);labels.add(s)});
  mkHere().forEach(function(m){if(m.pg!==S.pageNum){var q0=mkOn(m,S.pageNum);m=Object.assign({},m,{x:q0[0],y:q0[1]})}var s=sprite(String(m.id)+' '+m.txt.slice(0,14),m.st==='done'?'#6b7280':mkLv(m.lv)[2],'#fff',Math.max(1.1,Math.max(x1-x0,z1-z0,10)/70));s.position.set(m.x*mpt,3.6,m.y*mpt);labels.add(s)});
  if(x0>x1){x0=0;x1=PW;z0=0;z1=PH}
  var cx=(x0+x1)/2,cz=(z0+z1)/2,span=Math.max(x1-x0,z1-z0,10),th=-0.9,ph=0.9,dist=span*0.62;
  function theme(){sc.background=new T.Color(night?0x0a0f1c:0xdfe6ee);sc.fog=new T.Fog(night?0x0a0f1c:0xdfe6ee,span*1.2,span*4);hemi.intensity=night?0.45:0.95;dl.intensity=night?0.25:0.6;wallM.color.set(night?0x64748b:0xf8fafc);wallM.emissive&&wallM.emissive.set(night?0x1e293b:0x000000);if(floorM.map)floorM.map.dispose();floorM.map=floorTex();floorM.needsUpdate=true;
    lights.children.forEach(function(o){if(o.material&&o.material.blending===T.AdditiveBlending)o.material.opacity=night?.9:.45})}
  function place(){cam.position.set(cx+dist*Math.cos(ph)*Math.cos(th),dist*Math.sin(ph),cz+dist*Math.cos(ph)*Math.sin(th));cam.lookAt(cx,0,cz);R.render(sc,cam)}
  theme();place();
  $('bdInfo').textContent=' 축척 1/'+(S.scaleDen||'?')+' 추정 · 벽 '+(Wl.h.length+Wl.v.length)+' · 등기구 '+nf+(S.wire&&S.wire.W?' · 배선 '+S.wire.W.length:'');
  function tg(id,f){$(id).addEventListener('click',function(){var on=$(id).getAttribute('aria-pressed')!=='true';$(id).setAttribute('aria-pressed',on);f(on);place()})}
  tg('bdN',function(on){night=on;theme()});tg('bdW',function(on){walls.visible=on});tg('bdL',function(on){lights.visible=on});tg('bdT',function(on){labels.visible=on});
  var P={},pd=null,el=R.domElement;el.style.touchAction='none';el.addEventListener('contextmenu',function(e){e.preventDefault()});
  function pan(dx,dy){var s=dist*0.0018;cx-=(Math.cos(th+Math.PI/2)*dx+Math.cos(th)*dy)*s*-1;cz-=(Math.sin(th+Math.PI/2)*dx+Math.sin(th)*dy)*s*-1}
  el.addEventListener('pointerdown',function(e){el.setPointerCapture(e.pointerId);P[e.pointerId]={x:e.clientX,y:e.clientY,b:e.button,sh:e.shiftKey};var id=Object.keys(P);if(id.length===2){var a=P[id[0]],b=P[id[1]];pd={d:Math.hypot(a.x-b.x,a.y-b.y),dist:dist,mx:(a.x+b.x)/2,my:(a.y+b.y)/2}}});
  el.addEventListener('pointermove',function(e){var o=P[e.pointerId];if(!o)return;var id=Object.keys(P),dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;
    if(id.length===2&&pd){var a=P[id[0]],b=P[id[1]],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;dist=Math.max(2,pd.dist*pd.d/d);pan(mx-pd.mx,my-pd.my);pd.mx=mx;pd.my=my;place();return}
    if(o.b===2||o.sh){pan(dx,dy)}else{th+=dx*0.008;ph=Math.max(0.12,Math.min(1.52,ph+dy*0.006))}place()});
  function up(e){delete P[e.pointerId];if(Object.keys(P).length<2)pd=null}
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',function(e){e.preventDefault();dist=Math.max(2,dist*(e.deltaY>0?1.12:0.89));place()},{passive:false});
  onR=function(){var w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();place()};window.addEventListener('resize',onR);S.bird={place:place}}
}

/* ---------- 겹쳐보기: 같은 층 자동 찾기·테두리 맞추기·간섭 ---------- */
function floorOf(s){s=String(s||'').replace(/\s+/g,'');var m=s.match(/(?:지하|B)(\d+)층?/i);if(m)return 'B'+m[1];m=s.match(/(\d+)층/);if(m)return m[1]+'F';m=s.match(/(\d+)F(?![A-Z])/i);if(m)return m[1]+'F';if(/옥탑|지붕|옥상|PH/.test(s))return 'R';return ''}
function ovBest(){var o=S.ov;if(!o||!o.titles)return 0;var et=pageTitle(),ef=floorOf(et),lt=/전등|조명/.test(et),best=0,bs=-1e9;
  o.titles.forEach(function(t,i){if(!t)return;var s=0,f=floorOf(t);if(ef&&f===ef)s+=6;else if(ef&&f)s-=4;if(/천장|천정/.test(t))s+=lt?3:-1;if(/평면도/.test(t))s+=2;if(/입면|단면|상세|창호|구조|목록|배치도/.test(t))s-=4;if(t==='(도면 목록)')s-=20;if(s>bs){bs=s;best=i+1}});
  return bs>0?best:0}
function ovFrame(){
  var o=S.ov;if(!o||!o.alpha||!S.segs.length)return false;
  var ex0=1e9,ey0=1e9,ex1=-1e9,ey1=-1e9;S.segs.forEach(function(s){var p=s.p;for(var i=0;i<p.length;i+=2){if(p[i]<ex0)ex0=p[i];if(p[i]>ex1)ex1=p[i];if(p[i+1]<ey0)ey0=p[i+1];if(p[i+1]>ey1)ey1=p[i+1]}});
  var cw=o.cw,chh=o.ch,A=o.alpha,ax0=cw,ay0=chh,ax1=-1,ay1=-1;
  for(var y=0;y<chh;y+=2){var r=y*cw;for(var x=0;x<cw;x+=2){if(A[r+x]>60){if(x<ax0)ax0=x;if(x>ax1)ax1=x;if(y<ay0)ay0=y;if(y>ay1)ay1=y}}}
  if(ax1<=ax0||ex1<=ex0)return false;
  var f=o.W/cw,u0=ax0*f,u1=ax1*f,v0=ay0*f,v1=ay1*f,s=(ex1-ex0)/(u1-u0),s2=(ey1-ey0)/(v1-v0);
  if(Math.abs(s-s2)/s>0.08)s=Math.min(s,s2);
  o.s=s;o.dx=ex0-s*u0;o.dy=ey0-s*v0;return true;
}
function ovClash(){
  var o=S.ov;S.ovClash=[];if(!o||!o.alpha||!o.on)return S.ovClash;var f=o.cw/o.W;
  S.groups.forEach(function(g){if(!g.show)return;var r=Math.max(g.tw,g.th)*0.45;g.hits.forEach(function(h){if(h.off)return;
    var ux=(h.x-o.dx)/o.s*f,uy=(h.y-o.dy)/o.s*f,rp=r/o.s*f,st=Math.max(1,rp/6),n=0,k=0;
    for(var yy=uy-rp;yy<=uy+rp;yy+=st)for(var xx=ux-rp;xx<=ux+rp;xx+=st){var X=Math.round(xx),Y=Math.round(yy);if(X<0||Y<0||X>=o.cw||Y>=o.ch)continue;n++;if(o.alpha[Y*o.cw+X]>80)k++}
    if(n&&k/n>0.33)S.ovClash.push({g:g,h:h,d:k/n})})});
  S.ovClash.sort(function(a,b){return b.d-a.d});S.ovClash=S.ovClash.slice(0,80);return S.ovClash;
}
function paintClash(k){if(!S.ov||!S.ov.on||!S.ovClash||!S.ovClash.length)return;var u=dpr/k;ctx.strokeStyle='#ef4444';ctx.lineWidth=2*u;ctx.setLineDash([4*u,3*u]);S.ovClash.forEach(function(c){var R=Math.max(c.g.tw,c.g.th)*0.5+6*u;ctx.beginPath();ctx.arc(c.h.x,c.h.y,R,0,7);ctx.stroke()});ctx.setLineDash([])}

/* ---------- 검토의견서: 위치 사진·인쇄용 양식·엑셀 ---------- */
function mkSnap(m){var v0=S.view,vs0=S.vs,rv0=S.rv;try{var r0=stage.getBoundingClientRect();S.vs='base';S.rv=false;S.view={z:Math.max(v0.z,S.fitZ*5),x:0,y:0};S.view.x=m.x-r0.width/2/S.view.z;S.view.y=m.y-14/S.view.z-r0.height/2/S.view.z;paint();var v=S.view,sx=(m.x-v.x)*v.z*dpr,sy=(m.y-v.y)*v.z*dpr-14*dpr,w=330*dpr,h=210*dpr,x=Math.max(0,Math.min(cv.width-w,sx-w/2)),y=Math.max(0,Math.min(cv.height-h,sy-h/2));
  var c=document.createElement('canvas');c.width=330;c.height=210;c.getContext('2d').drawImage(cv,x,y,Math.min(w,cv.width),Math.min(h,cv.height),0,0,330,210);m.img=c.toDataURL('image/jpeg',0.72)}catch(e){}S.view=v0;S.vs=vs0;S.rv=rv0;paint()}

/* ---------- 홈 목차에 진행 표시 ---------- */

/* ---------- 화면 배치: 떠 있는 도구줄·검사창 ---------- */
(function(){
  var tools=document.querySelector('#v-qty .bar .tools');if(tools){tools.classList.add('ftools');stage.appendChild(tools)}
  var sd=document.querySelector('#v-qty .side');
  if(sd){var tb=document.createElement('nav');tb.className='insp';tb.id='inspTabs';sd.insertBefore(tb,sd.firstChild);
    var G={markPanel:'mark',ovPanel:'ov',pagePanel:'guide',guidePanel:'guide',cadPanel:'qty',mdlPanel:'mdl',autoPanel:'qty',lnPanel:'qty',mfPanel:'qty',studyPanel:'note',manualPanels:'qty'};
    var gp=document.createElement('div');gp.className='panel autop';gp.id='guidePanel';gp.hidden=true;$('pagePanel').after(gp);
    Object.keys(G).forEach(function(id){var e=$(id);if(e)e.dataset.g=G[id]});
    S.insp='guide';sd.dataset.insp='guide';}
  var lg=document.createElement('button');lg.type='button';lg.className='vleg';lg.id='vleg';lg.hidden=true;stage.appendChild(lg);lg.addEventListener('click',function(){S.vlegMin=!S.vlegMin;renderVLeg()});
  document.querySelectorAll('[data-vs]').forEach(function(b){b.addEventListener('click',function(){setVS(b.dataset.vs)})});
  var b3=$('v3dBtn');if(b3)b3.addEventListener('click',openBird);
  setVS(S.vs);renderInsp();
})();

