/* ---------- 배관·트레이 화면 ---------- */
var OD_NAMES={CV1:'CV·F-CV 단심',CV2:'CV 2심',CV3:'CV 3심',CV4:'CV 4심',GV:'GV·F-GV(접지)',HFIX:'HFIX 절연전선'};
function odGrid(s){
  return Object.keys(OD_NAMES).map(function(k){var t=s.od[k]||{};return '<div class="mini" style="margin-top:6px">'+OD_NAMES[k]+'</div><div class="amp">'+Object.keys(t).sort(function(a,b){return a-b}).map(function(z){return '<label>'+z+'㎟<input type="number" step="0.1" data-od="'+k+':'+z+'" value="'+t[z]+'"></label>'}).join('')+'</div>'}).join('');
}
function condKV(cd){
  if(!cd)return '';
  var cl=cd.fill==null?'':(cd.fill>cd.lim?'warn':'ok');
  return '<div>배관 '+esc((cd.type?cd.type+' ':'')+cd.size)+'호 충전율<b class="'+cl+'">'+(cd.fill!=null?fnum(cd.fill,1)+'%':'-')+'</b><span style="font-size:11px">기준 '+cd.lim+'% · '+cd.count+'가닥</span></div>';
}
function wireCard(o){
  var h='<div class="card cab sev-'+o.sev+'"><div class="ch"><span class="no">'+(o.no?shNo(o.no):o.page+'쪽')+' #'+o.row+'</span><b>'+esc(o.cable)+'</b>'+badge(o.sev)+'</div><div class="cs">'+esc(o.route||'')+'</div><div class="kv">'+condKV(o.conduit)+'</div>';
  if(o.findings.length)h+='<ul class="fl">'+o.findings.map(function(f){return '<li class="'+f.sev+'">'+SEV_I[f.sev]+' '+lk(f.t)+'</li>'}).join('')+'</ul>';
  return h+'<div style="margin-top:8px">'+jumpBtn(o.page)+'</div></div>';
}
function trayHtml(){
  var T=S.set.trays||[],R=S.rev.trays||[],sizes=Object.keys(S.an.trays||{});
  var h='<div class="card"><h2>케이블트레이 적정성 '+lk('(KEC 232.41.1)')+'</h2><div class="mini">트레이 구간을 만들고, 그 구간을 지나가는 간선을 체크하세요. 케이블 바깥지름 합계가 트레이 내측폭 이하(단층 포설)인지, 저압·고압이 섞였는지 봅니다. 어떤 간선이 어느 트레이로 가는지는 도면 글자만으로 알 수 없어 직접 고릅니다.</div>'+
    (sizes.length?'<div class="mini" style="margin-top:8px">도면에서 찾은 트레이 규격: '+sizes.map(function(k){return '<b>'+k+'</b> ('+S.an.trays[k].slice(0,4).map(function(p){return p+'쪽'}).join(', ')+(S.an.trays[k].length>4?' 외':'')+')'}).join(' · ')+'</div>':'')+
    '<div class="chips" style="margin-top:10px">'+(sizes.length?sizes.map(function(k){return '<button type="button" class="chip" data-addtray="'+k+'">+ '+k+' 구간 추가</button>'}).join(''):'')+'<button type="button" class="chip" data-addtray="">+ 직접 입력 구간</button></div></div>';
  T.forEach(function(t,i){
    var r=R[i]||{sum:0,findings:[],sev:'ok'},W=parseFloat(t.w)||0,pct=W?Math.min(100,r.sum/W*100):0,cl=r.sum>W?'bad':(r.sum>W*0.9?'warn':'ok');
    h+='<div class="card cab sev-'+(r.n?r.sev:'info')+'"><div class="ch"><input type="text" data-tn="'+i+'" value="'+esc(t.name||'')+'" placeholder="구간 이름(예: 1층 복도 주트레이)" style="flex:1 1 160px;min-height:36px">'+(r.n?badge(r.sev):'<span class="badge info">간선 선택 전</span>')+'<button type="button" data-tdel="'+i+'">삭제</button></div>'+
      '<div class="vdin" style="margin-top:8px"><label>내측폭 <input type="number" data-tw="'+i+'" value="'+(t.w||'')+'"> mm</label><label>단심 포설 <select data-tl="'+i+'"><option value="flat"'+(t.lay!=='tri'?' selected':'')+'>단층 나란히</option><option value="tri"'+(t.lay==='tri'?' selected':'')+'>삼각(트레포일)</option></select></label><button type="button" data-tall="'+i+'">트레이 경유 간선 모두 체크</button><button type="button" data-tnone="'+i+'">모두 해제</button></div>'+
      '<div class="gauge"><i class="'+cl+'" style="width:'+pct+'%"></i><span>바깥지름 합계 '+fnum(r.sum,0)+'mm / 내측폭 '+(W||'-')+'mm · 간선 '+(r.n||0)+'개</span></div>';
    if(r.findings&&r.findings.length)h+='<ul class="fl">'+r.findings.map(function(f){return '<li class="'+f.sev+'">'+SEV_I[f.sev]+' '+lk(f.t)+'</li>'}).join('')+'</ul>';
    h+='<details style="margin-top:8px"'+(r.n?'':' open')+'><summary class="mini" style="cursor:pointer">간선 고르기</summary><div class="tchk">'+
      S.an.sched.filter(function(x){return x.cable&&x.cable.size}).map(function(x){var on=t.rows&&t.rows[x.no];return '<label><input type="checkbox" data-tr="'+i+':'+x.no+'"'+(on?' checked':'')+'> <b>#'+x.no+'</b> '+esc(x.to||'')+' ← '+esc(x.from||'')+' <span class="mini">'+esc(x.cableTxt||'')+'</span></label>'}).join('')+'</div></details></div>';
  });
  if(!T.length)h+='<div class="card empty2">아직 만든 트레이 구간이 없습니다. 위 버튼으로 추가하세요.</div>';
  return h;
}
function bindTray(box){
  function save(){saveIn();runReview()}
  box.querySelectorAll('[data-addtray]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.addtray,w=k?parseInt(k,10):'';S.set.trays.push({name:k?'트레이 '+k:'',w:w,lay:'flat',rows:{}});save()})});
  box.querySelectorAll('[data-tdel]').forEach(function(b){b.addEventListener('click',function(){S.set.trays.splice(+b.dataset.tdel,1);save()})});
  box.querySelectorAll('[data-tn]').forEach(function(i){i.addEventListener('change',function(){S.set.trays[+i.dataset.tn].name=i.value;saveIn()})});
  box.querySelectorAll('[data-tw]').forEach(function(i){i.addEventListener('change',function(){S.set.trays[+i.dataset.tw].w=parseFloat(i.value)||'';save()})});
  box.querySelectorAll('[data-tl]').forEach(function(i){i.addEventListener('change',function(){S.set.trays[+i.dataset.tl].lay=i.value;save()})});
  box.querySelectorAll('[data-tr]').forEach(function(i){i.addEventListener('change',function(){var a=i.dataset.tr.split(':'),t=S.set.trays[+a[0]];t.rows=t.rows||{};if(i.checked)t.rows[a[1]]=true;else delete t.rows[a[1]];save()})});
  box.querySelectorAll('[data-tall]').forEach(function(b){b.addEventListener('click',function(){var t=S.set.trays[+b.dataset.tall];t.rows={};S.an.sched.forEach(function(x){if(x.cable&&x.cable.size&&/TRAY/i.test((x.tray||'')+' '+(x.cableTxt||'')))t.rows[x.no]=true});save()})});
  box.querySelectorAll('[data-tnone]').forEach(function(b){b.addEventListener('click',function(){S.set.trays[+b.dataset.tnone].rows={};save()})});
}

$('pageSel').addEventListener('change',function(){var v=parseInt(this.value,10);if(v){S.userPicked=true;loadPage(v)}});
$('pgPrev').addEventListener('click',function(){if(S.pdf&&S.pageNum>1)loadPage(S.pageNum-1)});
$('pgNext').addEventListener('click',function(){if(S.pdf&&S.pageNum<S.pdf.numPages)loadPage(S.pageNum+1)});

/*AL-START*/
/* ===== 범례(전등표 등) 자동 인식: 'TYPE'·'심벌'·'수량' 머리글이 있는 표에서 줄마다 심벌을 잘라 도면 전체에서 찾는다 ===== */
function findLegends(texts){
  var out=[];
  var syms=texts.filter(function(t){return /^\s*(심\s*벌|기\s*호|SYMBOL)\s*$/i.test(t.s)});
  syms.forEach(function(sh){
    var row=texts.filter(function(t){return t!==sh&&Math.abs(t.y-sh.y)<4});
    var typeH=row.filter(function(t){return t.x<sh.x&&/TYPE|구\s*분|타\s*입|종\s*류|기\s*호|명\s*칭/i.test(t.s)}).sort(function(a,b){return b.x-a.x})[0];
    var qtyH=row.filter(function(t){return t.x>sh.x&&/수\s*량|개\s*수|QTY/i.test(t.s)}).sort(function(a,b){return a.x-b.x})[0];
    var right=row.filter(function(t){return t.x>sh.x+5}).sort(function(a,b){return a.x-b.x});
    var nextH=right[0];
    if(!typeH||!nextH)return;
    var descH=right.filter(function(t){return t!==qtyH});
    /* TYPE 열 글자: 머리글 아래, x가 TYPE 머리글 근처 */
    var col=texts.filter(function(t){return t.y>sh.y+5&&t.y<sh.y+400&&t.x>typeH.x-25&&t.x<sh.x-8&&t.s.trim().length<=14});
    col.sort(function(a,b){return a.y-b.y});
    var rows=[],lastY=sh.y;
    for(var i=0;i<col.length;i++){if(col[i].y-lastY>45)break;rows.push(col[i]);lastY=col[i].y}
    if(rows.length<1)return;
    var symL=(typeH.x+sh.x)/2+ (sh.x-typeH.x)*0.15, symR=sh.x+(nextH.x-sh.x)*0.78;
    var items=rows.map(function(r,i){
      var prev=i?rows[i-1].y:sh.y+4,next=i<rows.length-1?rows[i+1].y:r.y+(r.y-prev);
      var top=(prev+r.y)/2-3,bot=(r.y+next)/2-3;
      var same=texts.filter(function(t){return Math.abs(t.y-r.y)<4&&t.x>symR-2});
      var q=qtyH?same.filter(function(t){return Math.abs(t.x-qtyH.x)<25&&/^\d+$/.test(t.s.trim())})[0]:null;
      var desc=same.filter(function(t){return !q||t!==q}).sort(function(a,b){return a.x-b.x}).map(function(t){return t.s.trim()}).join(' ');
      return {type:r.s.trim(),desc:desc,qty:q?parseInt(q.s,10):null,box:[symL,top,symR,bot]};
    });
    var last=rows[rows.length-1];
    out.push({head:sh,typeH:typeH,qtyH:qtyH,items:items,bbox:[typeH.x-30,sh.y-15,(qtyH||nextH).x+60,last.y+15]});
  });
  return out;
}
function legendTemplate(box){
  var x0=box[0],y0=box[1],x1=box[2],y1=box[3],W=x1-x0,H=y1-y0;
  var sel=S.D.filter(function(s){return s.bx0>=x0&&s.bx1<=x1&&s.by0>=y0&&s.by1<=y1&&!(s.w>W*0.85)&&!(s.h>H*0.85)});
  return sel;
}
function groupFromSegs(sel,name,k){
  k=k||1;
  if(!sel.length)return null;
  var X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;
  sel.forEach(function(s){X0=Math.min(X0,s.bx0);Y0=Math.min(Y0,s.by0);X1=Math.max(X1,s.bx1);Y1=Math.max(Y1,s.by1)});
  var cx=(X0+X1)/2,cy=(Y0+Y1)/2;
  var tmpl=sel.map(function(s){var r=[];for(var i=0;i<s.p.length;i+=2){r.push((s.p[i]-cx)*k,(s.p[i+1]-cy)*k)}return r});
  return {name:name,k:k,tmpl:tmpl,cx:cx,cy:cy,tw:(X1-X0)*k,th:(Y1-Y0)*k,hits:[],manual:[],show:true,expected:''};
}
/* 범례 심벌과 도면 심벌의 축척 비율 찾기: 범례 심벌의 가장 긴 선과 같은 방향·비례 길이의 선이 도면에 많은 비율을 후보로 시험 */
function legendScale(sel,excl){
  var a=null;sel.forEach(function(s){if(!a||s.w+s.h>a.w+a.h)a=s});if(!a)return [];
  var hor=a.h<a.w,la=Math.max(a.w,a.h),hist={};
  S.D.forEach(function(s){
    if(excl&&s.cx>excl[0]&&s.cx<excl[2]&&s.cy>excl[1]&&s.cy<excl[3])return;
    var ratio=hor?(s.h/(s.w||1e-9)):(s.w/(s.h||1e-9)),ar=hor?(a.h/(a.w||1e-9)):(a.w/(a.h||1e-9));
    if(Math.abs(ratio-ar)>0.08)return;
    var L=Math.max(s.w,s.h),k=L/la;if(k<0.15||k>2.5)return;
    var key=Math.round(k*200)/200;hist[key]=(hist[key]||0)+1;
  });
  return Object.keys(hist).map(function(k){return {k:parseFloat(k),n:hist[k]}}).filter(function(o){return o.n>=2}).sort(function(x,y){return y.n-x.n}).slice(0,25).map(function(o){return o.k});
}
/* 범례의 원형 심벌들은 도면에서 모두 같은 비율(kc)로 줄어든다 → 반지름 비(예: D/B)가 맞는 비율을 한 번에 찾는다 */
function circleScale(tm,excl,exboxes){
  var items=[];
  tm.forEach(function(x){var cl=findCircles(x.sel);if(!cl.length)return;var o=cl.reduce(function(a,b){return b.r>a.r?b:a});items.push({r:o.r,q:x.it.qty})});
  if(items.length<1)return null;
  var plan=(S.circles||[]).concat(S.fills||[]).filter(function(c){return !(exboxes&&exboxes.some(function(b){return c.cx>b[0]&&c.cx<b[2]&&c.cy>b[1]&&c.cy<b[3]}))});
  var rs=plan.map(function(c){return c.r}),cand={};
  items.forEach(function(it){rs.forEach(function(r){var k=r/it.r;if(k>=0.1&&k<=1.2)cand[Math.round(k*200)/200]=1})});
  var best=null;
  Object.keys(cand).forEach(function(ks){
    var k=parseFloat(ks),sc=0,kinds=0;
    items.forEach(function(it){
      var n=0,t=k*it.r;rs.forEach(function(r){if(Math.abs(r-t)<=0.04*t)n++});
      if(n)kinds++;
      sc+=it.q==null?Math.min(n,30):Math.min(n,it.q)-0.02*Math.max(0,n-it.q);
    });
    sc+=kinds*0.5;
    if(!best||sc>best.sc)best={k:k,sc:sc};
  });
  return best&&best.sc>0?best.k:null;
}
/* ---------- 원형 심벌(B·F형): 곡선 조각을 끝점으로 이어 원을 찾고, 반지름 비율로 축척을 따로 구한다 ---------- */
function findCircles(segs){
  /* 곡선 조각마다 시작·중간·끝 세 점을 지나는 원을 구해 같은 원끼리 묶는다(이웃한 원과 맞닿아 있어도 따로 센다) */
  var cl=[],grid={};
  segs.forEach(function(s){
    if(s.p.length!==8)return;
    var p=s.p,t=0.5,u=1-t;
    var mx=u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],my=u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7];
    var ax=p[0],ay=p[1],bx=mx,by=my,cx=p[6],cy=p[7];
    var d=2*(ax*(by-cy)+bx*(cy-ay)+cx*(ay-by));if(Math.abs(d)<1e-9)return;
    var a2=ax*ax+ay*ay,b2=bx*bx+by*by,c2=cx*cx+cy*cy;
    var ox=(a2*(by-cy)+b2*(cy-ay)+c2*(ay-by))/d,oy=(a2*(cx-bx)+b2*(ax-cx)+c2*(bx-ax))/d,r=Math.hypot(ax-ox,ay-oy);
    if(r<0.3||r>40)return;
    var chord=Math.hypot(p[6]-p[0],p[7]-p[1]),ang=2*Math.asin(Math.min(1,chord/(2*r)));
    var gx=Math.floor(ox/1),gy=Math.floor(oy/1),hit=null;
    for(var i=gx-1;i<=gx+1&&!hit;i++)for(var j=gy-1;j<=gy+1&&!hit;j++){
      var l=grid[i+','+j];if(!l)continue;
      for(var m=0;m<l.length;m++){var c=l[m];if(Math.hypot(c.cx-ox,c.cy-oy)<0.03+0.03*r&&Math.abs(c.r-r)<0.05*r){hit=c;break}}
    }
    if(!hit){hit={cx:ox,cy:oy,r:r,segs:[],ang:0};(grid[gx+','+gy]||(grid[gx+','+gy]=[])).push(hit);cl.push(hit)}
    hit.segs.push(s);hit.ang+=ang;
  });
  return cl.filter(function(c){return c.ang>=5.4});
}
/* 틀(sel) 안의 가장 큰 원을 기준으로, 도면의 원 반지름 분포에서 축척 후보를 만들어 센다 */
function circleHits(sel,qty,excl,kFix){
  var cl=findCircles(sel);if(!cl.length)return null;
  var o=cl.reduce(function(a,b){return b.r>a.r?b:a});
  var twin=cl.filter(function(c){return Math.hypot(c.cx-o.cx,c.cy-o.cy)<0.1*o.r&&c.r>=0.8*o.r});
  var rest=sel.filter(function(s){return !twin.some(function(c){return c.segs.indexOf(s)>=0})&&Math.max(s.w,s.h)>=0.12*o.r});
  /* 원 한가운데 점(B형 등)이 있는지: 같은 크기 원이라도 점이 있고 없고로 구분한다 */
  var hasDot=sel.some(function(s){return !twin.some(function(c){return c.segs.indexOf(s)>=0})&&Math.max(s.w,s.h)<0.3*o.r&&Math.hypot(s.cx-o.cx,s.cy-o.cy)<0.4*o.r});
  /* 범례 원이 속 빈 고리면 도면의 채운 점(스위치 ● 등)은 후보에서 뺀다 */
  var lr=o.segs[0]&&o.segs[0].lw?o.segs[0].lw/o.r:0;
  function solid(c){if(c.filled)return true;var w=c.segs&&c.segs[0]&&c.segs[0].lw;return !!w&&w/c.r>Math.max(0.5,2.5*lr)}
  var plan=(S.circles||[]).concat(S.fills||[]).filter(function(c){return !solid(c)&&!(excl&&excl.some(function(b){return c.cx>b[0]&&c.cx<b[2]&&c.cy>b[1]&&c.cy<b[3]}))});
  var hist={};plan.forEach(function(c){var k=c.r/o.r;if(k<0.15||k>2.5)return;var kk=Math.round(k*100)/100;hist[kk]=(hist[kk]||0)+1});
  var ks=Object.keys(hist).map(function(k){return {k:parseFloat(k),n:hist[k]}}).sort(function(a,b){return b.n-a.n}).slice(0,10);
  if(kFix)ks=[{k:kFix,n:1}];
  var tol0=parseFloat($('tol').value)||0.15,all=$('rot').checked,best=null;
  ks.forEach(function(kc){
    var g={tmpl:rest.map(function(s){var r=[];for(var i=0;i<s.p.length;i+=2)r.push((s.p[i]-o.cx)*kc.k,(s.p[i+1]-o.cy)*kc.k);return r})};
    var T=rest.length?variants(g,all):[[]],hits=[];
    plan.forEach(function(c){
      if(Math.abs(c.r/o.r-kc.k)>0.03*kc.k)return;
      var tol=Math.max(tol0,0.04*c.r),found=false;
      for(var v=0;v<T.length&&!found;v++){
        var ok=0;T[v].forEach(function(t){if(near(t.cx+c.cx,t.cy+c.cy,t.w,t.h,tol))ok++});
        if(!T[v].length||ok/T[v].length>=0.8)found=true;
      }
      if(found)hits.push({x:c.cx,y:c.cy});
    });
    /* 같은 중심(이중 원 등) 중복 제거 */
    var kept=[];hits.forEach(function(h){if(!kept.some(function(m){return Math.hypot(m.x-h.x,m.y-h.y)<0.5*o.r*kc.k}))kept.push(h)});
    var score=qty!=null?-Math.abs(kept.length-qty):kept.length;
    if(kept.length&&(!best||score>best.score))best={k:kc.k,hits:kept,score:score,tmpl:sel.map(function(s){var r=[];for(var i=0;i<s.p.length;i+=2)r.push((s.p[i]-o.cx)*kc.k,(s.p[i+1]-o.cy)*kc.k);return r}),rest:rest.length};
  });
  if(best){var W=o.r*2*best.k;best.tw=W;best.th=W}
  return best;
}
/*AL-END*/

/* ===================== 도면 중심 자동 분석 ===================== */
var AUTO_COL=['#e8590c','#1c7ed6','#2f9e44','#c2255c','#7048e8','#0b7285','#e67700','#5c940d','#d6336c','#1098ad','#862e9c','#364fc7','#a61e4d','#087f5b'];
var SIZE_COL=[[240,'#c92a2a'],[150,'#e8590c'],[120,'#f08c00'],[95,'#e67700'],[70,'#5c940d'],[50,'#2b8a3e'],[35,'#0b7285'],[25,'#1971c2'],[16,'#3b5bdb'],[10,'#7048e8'],[6,'#ae3ec9'],[4,'#c2255c'],[0,'#868e96']];
function sizeColor(sz){for(var i=0;i<SIZE_COL.length;i++)if(sz>=SIZE_COL[i][0])return SIZE_COL[i][1];return '#868e96'}
S.auto={mode:null};S.tplCache={};S.kCache={};
function autoReset(){S.wire=null;S.wireOnly=null;S.focusOnly=null;S.auto={mode:null};S.groups=S.groups.filter(function(g){return !g.auto});S.assign=null}
function sleep0(){return new Promise(function(r){setTimeout(r,0)})}
async function autoPage(){
  var pn=S.pageNum;autoReset();renderAutoPanel();
  var L=findLegends(S.texts);
  if(L.length){await runLegend(L,pn);return}
  var brk=pageBreakers();
  if(brk.length>=4&&S.texts.some(function(t){return /설치위치|FROM\s*TO/.test(t.s)})){S.auto={mode:'panel',brk:brk,sel:null};renderAutoPanel();draw();return}
  var cab=pageCables();
  if(cab&&cab.tags.length>=3){S.auto=cab;renderAutoPanel();draw();return}
  renderAutoPanel();
}
/* ---------- 1. 전등표(범례) 자동 집계 ---------- */
function legendSig(lg){return lg.items.map(function(i){return i.type+':'+i.desc}).join('|')}
function cntHits(g,ex){return findHits(g).filter(function(h){return !ex.some(function(b){return h.x>b[0]&&h.x<b[2]&&h.y>b[1]&&h.y<b[3]})})}
async function runLegend(L,pn){
  S.auto={mode:'legend',busy:true,L:L,items:[]};renderAutoPanel();
  var ex=L.map(function(l){return l.bbox}),ci=0;
  for(var li=0;li<L.length;li++){
    var lg=L[li],sig=legendSig(lg);
    var tm=lg.items.map(function(it){return {it:it,sel:legendTemplate(it.box)}});
    /* 범례 → 도면 축척 비율(k): 모양이 복잡한 심벌들로 찾는다 */
    var k=S.kCache[sig];
    if(!k){
      var score={},cands=tm.filter(function(x){return x.sel.length>=4&&x.sel.length<=80&&x.sel.some(function(s){return s.p.length===4})}).slice(0,6);
      for(var c=0;c<cands.length;c++){
        var ks=legendScale(cands[c].sel,lg.bbox).slice(0,12);
        for(var j=0;j<ks.length;j++){var n=cntHits(groupFromSegs(cands[c].sel,'t',ks[j]),ex).length;if(n){score[ks[j]]=(score[ks[j]]||0)+1+Math.min(n,200)/1000}}
        setStatus('전등표 축척 찾는 중… '+(c+1)+'/'+cands.length);await sleep0();if(S.pageNum!==pn)return;
      }
      var bs=0;for(var kk in score)if(score[kk]>bs){bs=score[kk];k=parseFloat(kk)}
      if(k)S.kCache[sig]=k;
    }
    var kc=S.kCache[sig+'|c'];
    if(kc===undefined){kc=circleScale(tm,lg.bbox,ex);S.kCache[sig+'|c']=kc||0}
    for(var t=0;t<tm.length;t++){
      var it=tm[t].it,sel=tm[t].sel,key=it.type+'|'+it.desc,g=null,status='none',hits=[];
      var name=it.type+(it.desc?' · '+it.desc:'');
      if(S.tplCache[key]){var tc=S.tplCache[key];g={tmpl:tc.tmpl,tw:tc.tw,th:tc.th,cx:0,cy:0,k:1};hits=cntHits(g,ex);status=hits.length?'manual':'none'}
      else if(sel.length&&k){
        var best=null;[1,0.98,1.02,0.96,1.04].forEach(function(f){var gg=groupFromSegs(sel,name,k*f),h=cntHits(gg,ex);if(!best||h.length>best.h.length)best={g:gg,h:h}});
        g=best.g;hits=best.h;status=hits.length?'auto':'none';
        if(!hits.length){ /* 자기 비율로 추정 */
          var own=legendScale(sel,lg.bbox).slice(0,8),b2=null;
          own.forEach(function(kk){var gg=groupFromSegs(sel,name,kk),h=cntHits(gg,ex);if(h.length&&(!b2||Math.abs(h.length-(it.qty||0))<Math.abs(b2.h.length-(it.qty||0))))b2={g:gg,h:h}});
          if(b2){g=b2.g;hits=b2.h;status='guess'}
        }
      }
      if(sel.length&&status!=='auto'&&status!=='manual'){
        var cb=circleHits(sel,it.qty,ex,kc||null);
        if(cb&&(!hits.length||(it.qty!=null&&Math.abs(cb.hits.length-it.qty)<Math.abs(hits.length-it.qty)))){
          g={tmpl:cb.tmpl,tw:cb.tw,th:cb.th};hits=cb.hits;status=cb.hits.length===it.qty?'auto':'guess';
        }
      }
      var simple=sel.length&&sel.length<=2&&sel.every(function(s){return s.p.length===4});
      /* 선 하나 모양(A형 등): 옆에 스위치 회로 표시 소문자(a·b·c…)가 적힌 것만 센다 */
      var letters=S.texts.filter(function(t){return /^[a-z]$/.test(t.s.trim())});
      var lfilter=false;
      if(simple&&hits.length&&letters.length>=5){
        var rad=1.6*Math.max(g?g.tw:4,4)+3;
        var kept=hits.filter(function(h){return letters.some(function(t){return Math.hypot(t.x+t.w/2-h.x,t.y-t.z*0.35-h.y)<=rad})});
        if(kept.length){hits=kept;lfilter=true}
      }
      /* 선 하나 모양은 배선과 길이가 같으면 헷갈린다 → 대부분의 등기구 선과 굵기가 다른 것(배선 굵기)은 뺀다 */
      if(simple&&hits.length>=5&&g){
        var hl=hits.map(function(h){var m=S.D.filter(function(q){return q.p.length===4&&Math.hypot(q.cx-h.x,q.cy-h.y)<0.4&&Math.abs(Math.max(q.w,q.h)-g.tw)<0.3*g.tw})[0];return m?m.lw:null});
        var lc={},lb=null,ln=0;hl.forEach(function(w){if(w==null)return;var kk=w.toFixed(2);lc[kk]=(lc[kk]||0)+1;if(lc[kk]>ln){ln=lc[kk];lb=w}});
        if(lb&&ln>=0.7*hits.length){var h2=hits.filter(function(h,i){return hl[i]==null||Math.abs(hl[i]-lb)<=0.08*lb});if(h2.length<hits.length){hits=h2;lfilter=true}}
        var hd=[];hits.forEach(function(h){if(!hd.some(function(m){return Math.hypot(m.x-h.x,m.y-h.y)<0.2*g.tw}))hd.push(h)});hits=hd;
      }
      var grp={id:Date.now()+Math.random(),auto:true,name:name,type:it.type,desc:it.desc,qty:it.qty,status:status,simple:simple,lfilter:lfilter,
        color:AUTO_COL[ci++%AUTO_COL.length],expected:it.qty==null?'':String(it.qty),
        tmpl:g?g.tmpl:[],cx:0,cy:0,tw:g?g.tw:4,th:g?g.th:4,hits:hits.map(function(h){return {x:h.x,y:h.y,off:false}}),manual:[],show:!S.focusOnly,key:key,legend:li,circ:!!(sel.length&&findCircles(sel).length),pure:pureCircle(sel)};
      S.groups.push(grp);S.auto.items.push(grp);
      if(t%2===1){setStatus('전등 자동 집계 중… '+it.type);renderAutoPanel();draw();await sleep0();if(S.pageNum!==pn)return}
    }
  }
  /* 동그라미만 있는 심벌(D형 등)은 다른 원형 심벌(I형: 원+꼬리 등)의 원 부분에도 맞는다 → 다른 타입이 이미 잡은 자리는 그쪽으로 */
  S.auto.items.forEach(function(g){
    if(!g.pure||g.status==='manual')return;
    var others=S.auto.items.filter(function(o){return o!==g&&!o.pure&&o.hits.length&&Math.max(o.tw,o.th)>=0.8*g.tw});
    var h2=g.hits.filter(function(h){return !others.some(function(o){var rr=0.6*Math.max(o.tw,o.th);return o.hits.some(function(m){return Math.hypot(m.x-h.x,m.y-h.y)<rr})})});
    if(h2.length<g.hits.length){g.hits=h2;if(g.qty!=null)g.status=h2.length===g.qty?'auto':'guess';g.note='다른 심벌(원+꼬리 등)과 겹친 자리는 그쪽 타입으로 넘김'}
  });
  /* 표 한 칸에 두 타입(C1·C2 등)이 같이 그려져 같은 틀이 나오면 하나로 합쳐 표 합계와 비교 */
  for(var a1=0;a1<S.auto.items.length;a1++){var g1=S.auto.items[a1];
    for(var a2=a1+1;a2<S.auto.items.length;a2++){var g2=S.auto.items[a2];
      if(g1.bare||g2.bare||!g1.tmpl.length||g1.tmpl.length!==g2.tmpl.length||Math.abs(g1.tw-g2.tw)>0.01||Math.abs(g1.th-g2.th)>0.01||g1.hits.length!==g2.hits.length)continue;
      if(!g1.hits.every(function(h,i){return Math.hypot(h.x-g2.hits[i].x,h.y-g2.hits[i].y)<0.01}))continue;
      g1.type=g1.type+'·'+g2.type;g1.name=g1.type+(g1.desc?' · '+g1.desc:'');if(g1.qty!=null||g2.qty!=null)g1.qty=(g1.qty||0)+(g2.qty||0);g1.expected=g1.qty==null?'':String(g1.qty);
      g1.status=g1.qty===g1.hits.length?'auto':'guess';g1.note='전등표 한 칸에 같이 그려진 타입이라 합쳐 셈(표 합계와 비교)';
      S.auto.items.splice(a2,1);S.groups=S.groups.filter(function(x){return x!==g2});a2--;
    }
  }
  /* 크기가 비슷한 두 타입이 같은 자리를 잡으면(C1 점무늬 네모 ⊂ C2 점무늬+아치 등) 선이 더 많은(더 자세한) 타입이 갖는다 */
  S.auto.items.forEach(function(g){
    if(g.status==='manual'||!g.hits.length)return;
    var big=S.auto.items.filter(function(o){return o!==g&&o.hits.length&&o.tmpl.length>g.tmpl.length&&o.tw<=1.25*g.tw&&o.tw>=0.8*g.tw&&o.th<=1.25*g.th&&o.th>=0.8*g.th});
    if(!big.length)return;
    var h2=g.hits.filter(function(h){return !big.some(function(o){return o.hits.some(function(m){return Math.hypot(m.x-h.x,m.y-h.y)<0.3*Math.min(o.tw,g.tw)})})});
    if(h2.length<g.hits.length){g.hits=h2;if(g.qty!=null)g.status=h2.length===g.qty?'auto':'guess';g.note='더 자세한 다른 심벌과 같은 자리는 그쪽 타입으로 넘김'}
  });
  /* 원형 심벌(B·D·F형 등) 수가 표와 크게 다르면: PDF로 내보낼 때 등기구 심벌이 빠지고 배선 끝 꺾임 표시(/)와
     스위치 소문자만 남은 경우가 있다 → 그 위치를 '기호 없는 등기구'로 따로 센다 */
  var off=S.auto.items.filter(function(g){return g.circ&&g.qty>0&&g.status!=='manual'&&Math.abs(count(g)-g.qty)>0.3*g.qty});
  if(off.length){
    var near0=function(p){return S.auto.items.some(function(g){return !g.circ&&g.qty!==0&&g.hits.some(function(h){return Math.hypot(h.x-p.x,h.y-p.y)<2.5})})};
    var dots=smallDots(ex).filter(function(p){return !near0(p)});
    var bp=bareFixtures(ex).filter(function(p){return !near0(p)&&!dots.some(function(d){return Math.hypot(d.x-p.x,d.y-p.y)<2.5})});
    var sets=[];
    if(off.length>=2&&dots.length&&bp.length){
      var od=off.slice().sort(function(x,y){return Math.abs(x.qty-dots.length)-Math.abs(y.qty-dots.length)})[0];
      sets.push({pts:bp,types:off.filter(function(g){return g!==od}),how:'배선 끝 꺾임(/)+스위치 소문자'});
      sets.push({pts:dots,types:[od],how:'배선 끝 작은 점(•)+스위치 소문자'});
    }else if(bp.length||dots.length)sets.push({pts:bp.concat(dots),types:off,how:'배선 끝 꺾임(/)·작은 점(•)+스위치 소문자'});
    if(sets.length)off.forEach(function(g){g.status='guess';g.hits=[];g.note='도면에 이 심벌이 안 그려져 있음(비슷한 원은 스위치 등이라 뺌) — 아래 ‘기호 없는 등기구’로 셈'});
    sets.forEach(function(st){
      if(!st.pts.length)return;
      var q=st.types.reduce(function(x,g){return x+g.qty},0),tp=st.types.map(function(g){return g.type}).join('·');
      var bg={id:Date.now()+Math.random(),auto:true,bare:true,name:'기호 없는 등기구('+tp+' 추정)',type:tp,desc:st.how,qty:q,status:'guess',
        color:AUTO_COL[ci++%AUTO_COL.length],expected:String(q),tmpl:[],cx:0,cy:0,tw:3,th:3,hits:st.pts.map(function(h){return {x:h.x,y:h.y,off:false}}),manual:[],show:!S.focusOnly,key:'bare|'+tp,legend:0,
        note:'심벌 없이 '+st.how+'만 있는 자리를 등기구로 셈. 표의 '+tp+'형('+q+')과 비교'};
      S.groups.push(bg);S.auto.items.push(bg);
    });
  }
  try{S.wire=wireAnalyze()}catch(e){S.wire=null}
  S.auto.busy=false;setStatus('자동 집계 완료 · '+(S.pageName||S.pageNum+'쪽'));renderAutoPanel();renderSumTable();if(S.tab==='sum')renderSum();draw();
}
/* 틀 안 선이 모두 동그라미 조각이면(가운데 아주 작은 점은 허용) 동그라미만 있는 심벌 */
function pureCircle(sel){
  if(!sel.length)return false;var cl=findCircles(sel);if(!cl.length)return false;
  var o=cl.reduce(function(a,b){return b.r>a.r?b:a});
  return sel.every(function(q){return cl.some(function(c){return c.segs.indexOf(q)>=0})||Math.max(q.w,q.h)<0.3*o.r});
}
/* 배선 끝의 작은 채운 점(스위치 ●보다 작음) 중 옆에 스위치 소문자가 있는 자리 */
function smallDots(ex){
  var sol=[];
  (S.circles||[]).forEach(function(c){var w=c.segs[0]&&c.segs[0].lw;if(w&&w/c.r>0.5)sol.push({x:c.cx,y:c.cy,e:c.r+w/2})});
  (S.fills||[]).forEach(function(f){if(f.filled)sol.push({x:f.cx,y:f.cy,e:f.r})});
  if(sol.length<4)return [];
  var hc={},mode=0,mn=0;sol.forEach(function(c){var k=Math.round(c.e*20)/20;hc[k]=(hc[k]||0)+1;if(hc[k]>mn){mn=hc[k];mode=k}});
  var lt=S.texts.filter(function(t){return /^[a-z]$/.test(t.s.trim())}),out=[];
  sol.forEach(function(c){
    if(c.e>0.8*mode||c.e<0.3*mode)return;
    if(ex.some(function(b){return c.x>b[0]&&c.x<b[2]&&c.y>b[1]&&c.y<b[3]}))return;
    if(sol.some(function(o){return o!==c&&o.e>0.8*mode&&Math.hypot(o.x-c.x,o.y-c.y)<3*mode}))return; /* 스위치 무리 옆 */
    if(!lt.some(function(t){return Math.hypot(t.x+t.w/2-c.x,t.y-t.z*0.35-c.y)<6*c.e}))return;
    if(out.some(function(o){return Math.hypot(o.x-c.x,o.y-c.y)<c.e}))return;
    out.push({x:c.x,y:c.y});
  });
  return out;
}
/* 배선(가장 많이 쓴 굵기의 선) 끝에 걸친 45° 짧은 꺾임 표시 중 옆에 스위치 소문자가 있는 자리 */
function bareFixtures(ex){
  var L=S.D.filter(function(s){return s.p.length===4}),G={},lws={};
  L.forEach(function(s){var len=Math.hypot(s.w,s.h);if(len>3&&s.lw>0.5)lws[s.lw.toFixed(2)]=(lws[s.lw.toFixed(2)]||0)+len});
  var wl=0,wn=0;for(var k in lws)if(lws[k]>wn){wn=lws[k];wl=parseFloat(k)}
  if(!wl)return [];
  L.forEach(function(s){if(Math.abs(s.lw-wl)>0.1*wl)return;[[s.p[0],s.p[1]],[s.p[2],s.p[3]]].forEach(function(e){var kk=Math.floor(e[0])+','+Math.floor(e[1]);(G[kk]||(G[kk]=[])).push(e)})});
  var lt=S.texts.filter(function(t){return /^[a-z]$/.test(t.s.trim())}),pts=[];
  if(!lt.length)return [];var zs=lt.map(function(t){return t.z}).sort(function(a,b){return a-b}),zl=zs[zs.length>>1];
  L.forEach(function(s){
    if(s.lw>wl*1.05)return;
    var dx=s.p[2]-s.p[0],dy=s.p[3]-s.p[1],len=Math.hypot(dx,dy);
    if(len<0.26*zl||len>0.6*zl||Math.abs(Math.abs(dx)-Math.abs(dy))/len>0.15)return;
    var mx=s.cx,my=s.cy,ok=false;
    for(var i=-1;i<=1&&!ok;i++)for(var j=-1;j<=1&&!ok;j++){var l=G[(Math.floor(mx)+i)+','+(Math.floor(my)+j)];if(l)ok=l.some(function(e){return Math.hypot(e[0]-mx,e[1]-my)<0.47*len})}
    if(!ok)return;
    if(ex.some(function(b){return mx>b[0]&&mx<b[2]&&my>b[1]&&my<b[3]}))return;
    if(!lt.some(function(t){return Math.hypot(t.x+t.w/2-mx,t.y-t.z*0.35-my)<2.4*len}))return;
    if(pts.some(function(p){return Math.hypot(p.x-mx,p.y-my)<0.53*len}))return;
    pts.push({x:mx,y:my});
  });
  return pts;
}
function assignFromBox(x0,y0,x1,y1){
  var g=S.groups.filter(function(x){return x.id===S.assign})[0];S.assign=null;
  if(!g){return}
  var minx=Math.min(x0,x1),maxx=Math.max(x0,x1),miny=Math.min(y0,y1),maxy=Math.max(y0,y1);
  var sel=S.D.filter(function(s){return s.bx0>=minx&&s.bx1<=maxx&&s.by0>=miny&&s.by1<=maxy});
  if(!sel.length){toast('네모 안에 심벌 선이 없습니다. 심벌 전체가 들어오게 다시 감싸 주세요.');return}
  var ng=groupFromSegs(sel,g.name,1),ex=(S.auto.L||[]).map(function(l){return l.bbox});
  g.tmpl=ng.tmpl;g.tw=ng.tw;g.th=ng.th;g.manual=[];
  g.hits=cntHits(g,ex).map(function(h){return {x:h.x,y:h.y,off:false}});g.status='manual';
  S.tplCache[g.key]={tmpl:g.tmpl,tw:g.tw,th:g.th};
  setMode('pan');renderAutoPanel();renderSumTable();if(S.tab==='sum')renderSum();draw();
  toast(g.type+'형을 '+g.hits.length+'개 찾았습니다'+(g.qty!=null?' (표 '+g.qty+'개)':'')+'. 다른 층 도면에도 이 모양을 씁니다.',4200);
}
/* ---------- 2. 분전반 결선도: 차단기 위치·종류 ---------- */
var BRK_CAT={MCCB:['배선용(MCCB)','#1c7ed6'],MCB:['소형(MCB)','#0b7285'],LEAK:['누전(RCBO·CBR·ELCB)','#e8590c'],ACB:['기중(ACB)','#7048e8'],ETC:['기타','#868e96']};
function brkCat(t){return /RCBO|CBR|ELCB|ELB/.test(t)?'LEAK':(/MCCB/.test(t)?'MCCB':(/MCB/.test(t)?'MCB':(/ACB/.test(t)?'ACB':'ETC')))}
function pageBreakers(){
  var out=[];
  S.texts.forEach(function(t){
    var b=parseBreaker(t.s);if(!b)return;
    if(!b.type){var up=S.texts.filter(function(u){var dy=t.y-u.y;return u!==t&&dy>0&&dy<16&&Math.abs(u.x-t.x)<14&&/^(MCCB|MCB|RCBO|CBR|ELCB|ELB|ACB)\b/.test(u.s)})[0];
      if(up){var m=up.s.match(/^(MCCB|MCB|RCBO|CBR|ELCB|ELB|ACB)\s*([1-4])?/);b.type=m[1];if(m[2])b.poles=parseInt(m[2],10)}}
    b.x=t.x;b.y=t.y;b.w=t.w||t.s.length*t.z*0.55;b.z=t.z;b.cat=brkCat(b.type);
    b.key=(b.type||'?')+' '+(b.poles?b.poles+'P ':'')+b.af+'AF/'+b.at+'AT';
    out.push(b);
  });
  return out;
}
function brkTable(list){
  var m={};list.forEach(function(b){var k=b.key;(m[k]||(m[k]={key:k,cat:b.cat,type:b.type,poles:b.poles,af:b.af,at:b.at,n:0})).n++});
  return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return (a.type>b.type?1:a.type<b.type?-1:0)||b.poles-a.poles||b.af-a.af||b.at-a.at});
}
/* ---------- 3. 간선 평면도: 케이블 번호 표기 ---------- */
function pageCables(){
  if(!S.an||!S.an.sched||!S.an.sched.length)return null;
  var byNo={};S.an.sched.forEach(function(r){byNo[r.no]=r});
  var spec=S.texts.filter(function(t){return /㎟|sq\b/.test(t.s)});
  var bb=null;if(spec.length>=5){bb=[1e9,1e9,-1e9,-1e9];spec.forEach(function(t){bb[0]=Math.min(bb[0],t.x-30);bb[1]=Math.min(bb[1],t.y-10);bb[2]=Math.max(bb[2],t.x+(t.w||80)+120);bb[3]=Math.max(bb[3],t.y+8)})}
  var nums=S.texts.filter(function(t){return /^\d{1,2}$/.test(t.s.trim())&&byNo[parseInt(t.s,10)]&&!(bb&&t.x>bb[0]&&t.x<bb[2]&&t.y>bb[1]&&t.y<bb[3])});
  if(!nums.length)return null;
  var zc={};nums.forEach(function(t){var k=t.z.toFixed(1);zc[k]=(zc[k]||0)+1});
  var zb=null,zn=0;for(var k in zc)if(zc[k]>zn){zn=zc[k];zb=parseFloat(k)}
  var tags=nums.filter(function(t){return Math.abs(t.z-zb)<0.25}).map(function(t){var r=byNo[parseInt(t.s,10)];return {no:r.no,x:t.x,y:t.y,z:t.z,w:t.w||t.z,row:r,color:sizeColor(r.cable?r.cable.size:0)}});
  var keys={};S.an.sched.forEach(function(r){keys[panelKey(r.from)]=1;toList(r.to).forEach(function(k){keys[k]=1})});(S.an.panels||[]).forEach(function(p){keys[keyFromName(p.name)]=1});
  var labels=S.texts.filter(function(t){var k=panelKey(t.s);return t.s.length<20&&keys[k]&&!(bb&&t.x>bb[0]&&t.x<bb[2]&&t.y>bb[1]&&t.y<bb[3])}).map(function(t){return {k:panelKey(t.s),x:t.x,y:t.y,z:t.z,w:t.w||40}});
  var trays=S.texts.filter(function(t){return /TRAY\s*\d{2,4}\s*[*xX×]/.test(t.s)}).map(function(t){return {s:t.s,x:t.x,y:t.y,z:t.z,w:t.w||60}});
  return {mode:'cable',tags:tags,labels:labels,trays:trays,bb:bb,sel:null};
}
/* ---------- 도면 위 그리기 ---------- */
function paintAuto(ctx,k){
  var A=S.auto;if(!A||!A.mode)return;
  if(A.mode==='panel'){
    A.brk.forEach(function(b){
      var c=BRK_CAT[b.cat][1],on=A.sel&&A.sel===b.key;
      if(A.sel&&!on)return;
      ctx.fillStyle=c+'33';ctx.strokeStyle=c;ctx.lineWidth=Math.max(0.4,(on?2.2:1.2)/k);
      ctx.fillRect(b.x-1,b.y-b.z-1,b.w+2,b.z*1.35+2);ctx.strokeRect(b.x-1,b.y-b.z-1,b.w+2,b.z*1.35+2);
    });
  }else if(A.mode==='cable'){
    var sel=A.sel;
    A.trays.forEach(function(t){ctx.strokeStyle='#7048e8';ctx.setLineDash([3/k,2/k]);ctx.lineWidth=Math.max(0.4,1.2/k);ctx.strokeRect(t.x-1.5,t.y-t.z-1.5,t.w+3,t.z*1.4+3);ctx.setLineDash([])});
    A.tags.forEach(function(t){
      if(sel&&t.no!==sel)return;
      var r=Math.max(t.z*0.95,t.w*0.75)+(sel?1.5:0.6),cx=t.x+t.w/2,cy=t.y-t.z*0.35;
      ctx.beginPath();ctx.arc(cx,cy,r,0,6.2832);ctx.fillStyle=t.color+(sel?'55':'40');ctx.fill();
      ctx.strokeStyle=t.color;ctx.lineWidth=Math.max(0.5,(sel?2.6:1.4)/k);ctx.stroke();
    });
    if(sel){
      var row=(S.an.sched.filter(function(r){return r.no===sel})[0])||null;
      if(row){
        var fk=panelKey(row.from),tks=toList(row.to),col=sizeColor(row.cable?row.cable.size:0);
        var F=A.labels.filter(function(l){return l.k===fk}),T=A.labels.filter(function(l){return tks.indexOf(l.k)>=0});
        [F,T].forEach(function(arr,ii){arr.forEach(function(l){ctx.strokeStyle=col;ctx.lineWidth=Math.max(0.6,2.4/k);ctx.strokeRect(l.x-2,l.y-l.z-2,l.w+4,l.z*1.4+4);ctx.fillStyle=col;ctx.font='bold '+Math.max(5,11/k)+'px sans-serif';ctx.fillText(ii?'TO':'FROM',l.x,l.y-l.z-3/k)})});
        if(F.length&&T.length){var best=null;F.forEach(function(a){T.forEach(function(b){var d=Math.hypot(a.x-b.x,a.y-b.y);if(!best||d<best.d)best={a:a,b:b,d:d}})});
          ctx.strokeStyle=col;ctx.setLineDash([6/k,4/k]);ctx.lineWidth=Math.max(0.6,2/k);ctx.beginPath();ctx.moveTo(best.a.x+best.a.w/2,best.a.y-best.a.z/2);ctx.lineTo(best.b.x+best.b.w/2,best.b.y-best.b.z/2);ctx.stroke();ctx.setLineDash([])}
      }
    }
  }
}
function zoomToPts(pts){
  if(!pts.length)return;var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(function(p){x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y)});
  var r=stage.getBoundingClientRect(),w=Math.max(40,x1-x0)+60,h=Math.max(40,y1-y0)+60,z=Math.min(r.width/w,r.height/h,30);
  S.view.z=Math.max(S.fitZ,z);centerOn((x0+x1)/2,(y0+y1)/2);
}
/* ---------- 오른쪽(폰은 아래) 결과 패널 ---------- */
function stLabel(g){
  var n=count(g);
  if(g.status==='none'&&g.qty===0)return '<span class="badge ok">표 0 · 도면에도 없음</span>';
  if(g.status==='none')return '<span class="badge bad">못 찾음 · 지정 필요</span>';
  if(g.qty==null)return '<span class="badge info">표 수량 없음</span>';
  var d=n-g.qty;
  if(g.status==='guess')return '<span class="badge warn">추정 · 확인 필요</span>';
  return d===0?'<span class="badge ok">일치</span>':'<span class="badge '+(Math.abs(d)<=2?'warn':'bad')+'">차이 '+(d>0?'+':'')+d+'</span>';
}
/* ===================== 배선 가닥수(선 위 빗금) ===================== */
/* 빗금 개수 = 전선 가닥수(빗금 없음 = 2가닥). 빗금이 있는 배선 구간을 꺾인 곳(이음점 2개)까지 이어서 같은 가닥수로 본다 */
var WIRE_COL={2:'#868e96',3:'#e8590c',4:'#1c7ed6',5:'#ae3ec9',6:'#2b8a3e',7:'#c92a2a',8:'#0b7285'};
function wireAnalyze(){
  var L=S.D.filter(function(s){return s.p.length===4}),lws={};
  L.forEach(function(s){var len=Math.hypot(s.w,s.h);if(len>3&&s.lw>0.5)lws[s.lw.toFixed(2)]=(lws[s.lw.toFixed(2)]||0)+len});
  var wl=0,wn=0;for(var k in lws)if(lws[k]>wn){wn=lws[k];wl=parseFloat(k)}
  if(!wl)return null;
  var W=L.filter(function(s){return Math.abs(s.lw-wl)<0.1*wl&&Math.hypot(s.w,s.h)>0.5}),G={};
  W.forEach(function(s){for(var x=Math.floor(s.bx0/4);x<=Math.floor(s.bx1/4);x++)for(var y=Math.floor(s.by0/4);y<=Math.floor(s.by1/4);y++)(G[x+','+y]||(G[x+','+y]=[])).push(s)});
  function onWire(px,py){var l=G[Math.floor(px/4)+','+Math.floor(py/4)]||[];
    for(var i=0;i<l.length;i++){var s=l[i],ax=s.p[0],ay=s.p[1],dx=s.p[2]-ax,dy=s.p[3]-ay,L2=dx*dx+dy*dy,t=((px-ax)*dx+(py-ay)*dy)/L2;if(t<0.03||t>0.97)continue;if(Math.hypot(px-ax-t*dx,py-ay-t*dy)<0.35)return s}return null}
  var ex=(S.auto&&S.auto.L||[]).map(function(l){return l.bbox}),ticks=[];
  L.forEach(function(s){
    if(s.lw>=wl*0.95)return;
    var dx=s.p[2]-s.p[0],dy=s.p[3]-s.p[1],len=Math.hypot(dx,dy);
    if(len<0.5||len>6*wl||Math.abs(Math.abs(dx)-Math.abs(dy))/len>0.3)return;
    var w=onWire(s.cx,s.cy);if(!w)return;
    if(ticks.some(function(t){return Math.hypot(t.x-s.cx,t.y-s.cy)<0.2}))return;
    ticks.push({x:s.cx,y:s.cy,w:w,len:len});
  });
  var used={},marks=[];
  ticks.forEach(function(t,i){
    if(used[i])return;var c=[t],grow=true;used[i]=1;
    while(grow){grow=false;ticks.forEach(function(u,j){if(used[j]||u.w!==t.w)return;if(c.some(function(v){return Math.hypot(v.x-u.x,v.y-u.y)<1.2*t.len})){c.push(u);used[j]=1;grow=true}})}
    var m={x:0,y:0,n:c.length,w:t.w};c.forEach(function(v){m.x+=v.x/c.length;m.y+=v.y/c.length});
    if(m.n>=3&&!ex.some(function(b){return m.x>b[0]&&m.x<b[2]&&m.y>b[1]&&m.y<b[3]}))marks.push(m);
  });
  /* 배선만 남기기: 끝점·T자 이음으로 묶은 선 무리 중 등기구나 빗금에 닿는 무리만(표·글상자 테두리, 경계선 등 제외) */
  var par=W.map(function(_,i){return i});function fd(i){while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i}function un(a,b){a=fd(a);b=fd(b);if(a!==b)par[a]=b}
  W.forEach(function(s,i){s._i=i});
  var ek={};W.forEach(function(s){[[s.p[0],s.p[1]],[s.p[2],s.p[3]]].forEach(function(e){var kk=Math.round(e[0]/0.5)+','+Math.round(e[1]/0.5);if(ek[kk]!=null)un(ek[kk],s._i);else ek[kk]=s._i;var o=onWire(e[0],e[1]);if(o)un(o._i,s._i)})});
  var good={};
  marks.forEach(function(m){good[fd(m.w._i)]=1});
  var hp=[];(S.auto&&S.auto.items||[]).forEach(function(g){g.hits.forEach(function(h){if(!h.off)hp.push({x:h.x,y:h.y,r:Math.max(g.tw||3,g.th||3)*0.6+1})})});
  W.forEach(function(s){var c=fd(s._i);if(good[c])return;if(hp.some(function(h){return Math.hypot(h.x-s.p[0],h.y-s.p[1])<h.r||Math.hypot(h.x-s.p[2],h.y-s.p[3])<h.r||Math.hypot(h.x-s.cx,h.y-s.cy)<h.r}))good[c]=1});
  W=W.filter(function(s){return good[fd(s._i)]&&Math.hypot(s.w,s.h)<0.3*Math.max(S.pw,S.ph)});
  /* 이음점: 끝점이 겹치는 배선 수가 2개면 꺾인 곳 → 가닥수를 이어 준다 */
  var nd={};function key(x,y){return Math.round(x/0.4)+','+Math.round(y/0.4)}
  W.forEach(function(s){[key(s.p[0],s.p[1]),key(s.p[2],s.p[3])].forEach(function(kk){(nd[kk]||(nd[kk]=[])).push(s)})});
  W.forEach(function(s){s._n=0});
  marks.forEach(function(m){
    if(m.w._n>=m.n)return;m.w._n=m.n;var q=[m.w];
    while(q.length){var s=q.pop();[key(s.p[0],s.p[1]),key(s.p[2],s.p[3])].forEach(function(kk){var l=nd[kk];if(!l||l.length!==2)return;l.forEach(function(o){if(o!==s&&o._n<m.n&&!marks.some(function(mm){return mm.w===o})){o._n=m.n;q.push(o)}})})}
  });
  /* 축척: 'A3 : 1/400' 같은 글자(용지가 A3이면 A3 축척) */
  var tx=S.texts.map(function(t){return t.s}).join(' '),sc=null,mm;
  var a3=Math.abs(Math.max(S.pw,S.ph)-1190.55)<6;
  if(a3&&(mm=tx.match(/A3\s*[:：]\s*1\s*\/\s*(\d{2,4})/)))sc=+mm[1];
  else if((mm=tx.match(/A3\s*[:：]\s*(\d{2,4})\s*\)/))&&a3)sc=+mm[1];
  else if((mm=tx.match(/1\s*\/\s*(\d{2,4})/)))sc=+mm[1];
  var spec={};S.texts.forEach(function(t){var m=t.s.replace(/\s+/g,' ').match(/(HFIX|HF-?CO|F-?CV|CV)\s*([\d.]+)\s*(?:㎟|mm2|sq)?\s*[Xx×]\s*(\d+)\s*\(?\s*(CD|HI|PE|ST|E)?\s*(\d+)\s*C?/i);if(m&&!spec[m[3]])spec[m[3]]=m[1].toUpperCase()+' '+m[2]+'㎟×'+m[3]+(m[5]?' ('+(m[4]||'')+m[5]+'C)':'')});
  var by={};
  W.forEach(function(s){if(ex.some(function(b){return s.cx>b[0]&&s.cx<b[2]&&s.cy>b[1]&&s.cy<b[3]}))return;var n=s._n||2,len=Math.hypot(s.p[2]-s.p[0],s.p[3]-s.p[1]);var o=by[n]||(by[n]={n:n,marks:0,len:0});o.len+=len});
  marks.forEach(function(m){var o=by[m.n]||(by[m.n]={n:m.n,marks:0,len:0});o.marks++});
  return {W:W,marks:marks,by:by,scale:sc,spec:spec,mpp:sc?0.3528*sc/1000:null};
}
function wireHtml(){
  var A=S.wire;if(!A)return '';
  var ns=Object.keys(A.by).map(Number).sort(function(a,b){return a-b});
  var h='<div style="margin-top:14px;border-top:1px solid var(--line,#ddd);padding-top:10px"><h2 style="margin:0 0 6px">전선 가닥수(배선 위 빗금)</h2>';
  h+='<div class="mini">빗금 개수 = 가닥수, 빗금 없는 배선 = 2가닥. 빗금이 있는 구간은 꺾인 곳까지 같은 가닥수로 이어 봄. '+(A.scale?'축척 1/'+A.scale+' 기준 길이(대략).':'축척을 못 읽어 길이는 도면 단위.')+'</div>';
  h+='<table class="sum"><tr><th>가닥</th><th class="n">빗금</th><th class="n">배관 m</th><th class="n">전선 m</th><th>규격(주기사항)</th><th></th></tr>';
  var tp=0,tw=0;
  ns.forEach(function(n){var o=A.by[n],len=A.mpp?o.len*A.mpp:o.len;tp+=len;tw+=len*n;
    h+='<tr><td><span class="sw" style="display:inline-block;background:'+(WIRE_COL[n]||'#000')+'"></span> <b>'+n+'</b></td><td class="n">'+(n===2?'-':o.marks)+'</td><td class="n">'+len.toFixed(0)+'</td><td class="n">'+(len*n).toFixed(0)+'</td><td class="mini">'+esc(A.spec[n]||'')+'</td><td><button type="button" data-wn="'+n+'"'+(S.wireOnly===n?' class="on"':'')+'>'+(S.wireOnly===n?'모두':'보기')+'</button></td></tr>'});
  h+='<tr><td><b>합계</b></td><td class="n">'+A.marks.length+'</td><td class="n"><b>'+tp.toFixed(0)+'</b></td><td class="n"><b>'+tw.toFixed(0)+'</b></td><td></td><td></td></tr></table>';
  h+='<div class="g3" style="margin-top:8px"><button type="button" id="wShow">'+(S.wireShow?'가닥수 색 끄기':'가닥수 색으로 보기')+'</button><button type="button" id="wCopy">가닥수 표 복사</button></div>';
  h+=flowChips([['build','wire','배선·케이블 시공'],['build','pipe','배관 시공']]);
  h+='<div class="mini" style="margin-top:4px">등기구 안 배선·여유장(보통 산출서에서 따로 더함)은 빠진 순 배관 길이예요. 산출서의 전선관·HFIX 수량과 비교할 때 참고만 하세요.</div></div>';
  return h;
}
function bindWire(box){
  box.querySelectorAll('[data-wn]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();var n=+b.dataset.wn;S.wireOnly=S.wireOnly===n?null:n;S.wireShow=true;renderAutoPanel();draw()})});
  var ws=box.querySelector('#wShow');if(ws)ws.addEventListener('click',function(){S.wireShow=!S.wireShow;if(!S.wireShow)S.wireOnly=null;renderAutoPanel();draw()});
  var wc=box.querySelector('#wCopy');if(wc)wc.addEventListener('click',function(){var A=S.wire,rows=[['도면','가닥','빗금 표시','배관 m','전선 m','규격']];
    Object.keys(A.by).map(Number).sort(function(a,b){return a-b}).forEach(function(n){var o=A.by[n],len=A.mpp?o.len*A.mpp:o.len;rows.push([S.pageName||S.pageNum,n,n===2?'':o.marks,len.toFixed(1),(len*n).toFixed(1),A.spec[n]||''])});
    copyText(rows.map(function(r){return r.join('\t')}).join('\n'))});
}
function paintWire(k){
  var A=S.wire;if(!A||!S.wireShow)return;
  var byN={};A.W.forEach(function(s){var n=s._n||2;if(S.wireOnly&&S.wireOnly!==n)return;(byN[n]||(byN[n]=[])).push(s)});
  ctx.globalAlpha=0.75;
  Object.keys(byN).forEach(function(n){ctx.beginPath();byN[n].forEach(function(s){ctx.moveTo(s.p[0],s.p[1]);ctx.lineTo(s.p[2],s.p[3])});ctx.strokeStyle=WIRE_COL[n]||'#000';ctx.lineWidth=Math.max(0.9,2.5/k);ctx.stroke()});
  ctx.globalAlpha=1;
  if(k>1.2)A.marks.forEach(function(m){if(S.wireOnly&&S.wireOnly!==m.n)return;ctx.fillStyle=WIRE_COL[m.n]||'#000';ctx.font='bold '+(13/k)+'px sans-serif';ctx.fillText(String(m.n),m.x+1.2,m.y-1.2)});
}
