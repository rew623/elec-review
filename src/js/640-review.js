/* ===================== v11.9 한 번에 검토 (rv2*) — 간선·분전반·수량·시방·내역 검사를 한꺼번에 돌려 한 목록으로. 줄마다 의견에/정상, 의견서 한 곳에서 =====================
   모으는 곳 rv2List(간선·분전반 S.rev, 범위 점검 S.rngRes, 시방 S.spec, 수량 pxTot, 내역 qxRank, 규격 S.spx, 차수 비교 S.cmp). 판정은 검토 표시와 같은 자료 S.mk.q[id]='ok'|'rep'(동기화), 내역은 ed-qxv.
   '의견에'를 누르면 도면 위 검토 표시가 생김(m.q=id). 새 검사를 더하면 rv2List에 add 한 줄 */
var RV2={k:'',busy:0,step:'',f:'all',ok:0,all:0};
var RV2_C=['간선','분전반','전등','전열','시방','도면','내역','지난 의견'],RV2_CAT={'간선':'간선','분전반':'분전반','전등':'전등','전열':'전열','시방':'표기 오류','도면':'표기 오류','내역':'수량·내역','지난 의견':'기타'};
function rv2Txt(pg){var A=S._at&&S._at.k===scanKey()?S._at.p:null;return A&&(A.filter(function(x){return x.page===pg})[0]||{}).items||null}
function rv2Find(pg,ws){var I=rv2Txt(pg);if(!I)return null;ws=(ws||[]).filter(function(w){return w&&String(w).length>1}).map(function(w){return String(w).replace(/\s/g,'')});
  for(var k=0;k<ws.length;k++){var e=I.filter(function(t){return t.s.replace(/\s/g,'')===ws[k]})[0]||I.filter(function(t){return t.s.replace(/\s/g,'').indexOf(ws[k])>=0})[0];if(e)return {x:e.x,y:e.y}}
  var L=lines(I);for(k=0;k<ws.length;k++){var l=L.filter(function(q){return q.s.replace(/\s/g,'').indexOf(ws[k])>=0})[0];if(l)return {x:l.x,y:l.y}}return null}
function rv2Sh(pg){var d=mkDocNo(pg);return d.no?shNo(d.no):pg?pg+'쪽':''}
function rv2Tt(t){return String(t||'').replace(/([가-힣]) (?=[가-힣\d](?: |$|[)\]]))/g,'$1').replace(/\s+([,)])/g,'$1').replace(/([(])\s+/g,'$1').replace(/\s{2,}/g,' ').trim()}
function rv2Law(r){var d=document.createElement('div');d.innerHTML=refChip(r);return d.textContent.trim()}
function rv2Q(){var M=mkLoad();return M.q||(M.q={})}
function rv2List(){var L=[],Q=rv2Q(),n0={};
  function add(o){o.id=o.id||strHash([o.c,o.pg||'',o.w||'',o.t].join('|')).split('.')[0];if(n0[o.id])return;n0[o.id]=1;o.v=o.qx?(o.qx._v||''):(Q[o.id]||'');L.push(o)}
  var R=S.rev,sp=S.rngUsed&&S.rngUsed.sched||(S.an&&S.an.schedPage)||0;
  if(R){R.cables.forEach(function(o){if(o.skip&&!o.skipConduitOnly)return;o.findings.forEach(function(f){if(f.sev==='bad'||f.sev==='warn')add({c:'간선',s:f.sev,t:f.t,w:o.to.slice(0,60)+' ← '+o.from,pg:o.page||sp,f:[o.row&&o.row.toT||o.to]})})});
    (R.wires||[]).forEach(function(o){o.findings.forEach(function(f){if(f.sev==='bad'||f.sev==='warn')add({c:'간선',s:f.sev,t:f.t,w:'배선표 '+o.cable,pg:o.page,f:[o.cable]})})});
    (R.trays||[]).forEach(function(o){o.findings.forEach(function(f){if(f.sev==='bad'||f.sev==='warn')add({c:'간선',s:f.sev,t:f.t,w:'트레이 '+(o.name||''),pg:0})})});
    R.cross.forEach(function(o){if(o.sev==='bad'||o.sev==='warn')add({c:o.c||'간선',s:o.sev,t:o.t,w:o.pg?'':'도면끼리 대조',pg:o.pg||0,ps:o.ps&&o.ps.length>1?o.ps:null,f:o.f||[]})});
    R.panels.forEach(function(o){o.findings.forEach(function(f){if(f.sev==='bad'||f.sev==='warn')add({c:'분전반',s:f.sev,t:f.t,w:o.name,pg:o.page,f:[o.name]})})})}
  var nm={trunk:'간선',panel:'분전반',light:'전등',outlet:'전열'};Object.keys(nm).forEach(function(k){((S.rngRes||{})[k]||{list:[]}).list.forEach(function(x){if(x.go||x.sev==='ok')return;var un=/읽지 못했|못 읽은/.test(x.t),raw=String(x.raw||x.t),ns=(raw.match(/\d+(?=쪽)/g)||[]).map(Number),pg=x.page||ns[0]||rngPages(k)[0]||0;
    add({c:nm[k],s:un||x.sev!=='warn'&&x.sev!=='bad'?'info':x.sev,t:raw.replace(/^•\s*/,'').replace(/^\(?\s*\d{1,3}\s*쪽\s*\)?\s*/,'').replace(/(\d+)쪽/g,function(a,n){return rv2Sh(+n)}),w:x.cl?x.src:un?'앱이 못 읽음 — 눈으로 확인':'',pg:+pg,ps:ns.length>1?ns.filter(function(v,i,a){return a.indexOf(v)===i}):null,ref:x.ref||'',fr:{k:k,f:x},f:raw.match(/[A-Z]{1,3}-?\d+[\w,~]*|세탁|화장실|샤워|조리실|급식실|세척|욕실|옥외|발코니/g)||[]})})});
  if(S.spec&&S.spec.res){var by={};S.spec.res.forEach(function(o){(by[o.R.id]||(by[o.R.id]=[])).push(o)});SPEC_RULES.forEach(function(r){var l=by[r.id];if(!l)return;var ps=[];l.forEach(function(o){if(ps.indexOf(o.page)<0)ps.push(o.page)});
    add({id:'spec-'+r.id,c:'시방',s:r.lv==='chk'?'info':r.lv==='warn'?'warn':'bad',t:r.t,q:l[0].s,d:r.d,w:l.length>1?l.length+'곳':'',pg:l[0].page,ps:ps,x:l[0].x,y:l[0].y,ref:r.r.map(rv2Law).join(', ')})})}
  var X=!S.cad&&pxAGet();if(X)pxTot(X).forEach(function(r){r.pg.forEach(function(q){if(q.st[0]!=='bad')return;var k=X.pg[q.p].k;add({c:k==='outlet'?'전열':'전등',s:'bad',t:pxLab(r.c)+(r.c.tag?' '+r.c.tag:'')+' — 수량표 '+q.e.q+' · 도면 '+q.e.n,w:'',pg:q.p,px:r.i,f:[r.c.ty,r.c.nm]})})});
  if(S.idx){S.idx.forEach(function(r){if(r.diff)add({c:'도면',s:'warn',t:'도면명이 목록표와 다름 — “'+rv2Tt(r.title)+'” / 목록표 “'+rv2Tt(r.listTitle)+'”',w:'',pg:r.page})});var no=S.idx.filter(function(r){return !r.no||!r.title});if(no.length&&no.length<S.idx.length)add({c:'도면',s:'info',t:'도면번호·도면명을 못 읽은 쪽 '+no.length+'장',w:'',pg:no[0].page,ps:no.map(function(r){return r.page})})}
  if(S.spx){var a=S.spx.filter(function(x){return x.inD&&!x.inB});if(a.length)add({c:'내역',s:'warn',t:'도면에는 있는데 내역서에 없는 규격 '+a.length+'개 — '+a.slice(0,6).map(function(x){return x.k}).join(', ')+(a.length>6?' 외':''),w:'',pg:a[0].pages[0],ps:a[0].pages.slice(0,6)})}
  if(S.qaRes)qxRank(S.qaRes).forEach(function(o){var x=o.x,lv=x.lv||o.c.lv.trim();add({id:'qx-'+x._k,c:'내역',s:lv==='bad'?'bad':lv==='warn'?'warn':'info',t:x.m||o.c.t,q2:x.a+(x.b?' → '+x.b:''),w:o.c.t+(x.w?' · '+x.w:''),won:qxWonS(x),wv:Math.abs(x.won||0),pg:0,qx:x})});
  var C=S.cmp,cr=curRev();if(C&&!C.busy&&cr&&C.b===cr)C.marks.forEach(function(x){if(x.m.st==='done'||!/변화 없음/.test(x.st))return;var same=x.m.q&&L.filter(function(z){return z.id===x.m.q})[0];if(same){same.s='bad';same.w='지난 의견 '+x.m.id+'번이 그대로예요';return}add({c:'지난 의견',s:'bad',t:x.m.txt,w:rvName(curProj(),C.a)+' 의견 '+x.m.id+'번 — 그 자리가 그대로예요',pg:x.s?x.s.b.page:0,x:x.m.x,y:x.m.y})});
  var rk={bad:0,warn:1,info:2};L.sort(function(a,b){return rk[a.s]-rk[b.s]||RV2_C.indexOf(a.c)-RV2_C.indexOf(b.c)||(b.wv||0)-(a.wv||0)||(a.pg||0)-(b.pg||0)});return L}
async function rv2Run(){var k=scanKey();if(RV2.busy||!S.pdf||!S.rev)return;RV2.k=k;RV2.busy=1;var live=function(){return scanKey()===k&&S.pdf},st=function(t){RV2.step=t;var e=$('rv2St');if(e)e.textContent=t;else if(S.tab==='sum')renderSum()};
  try{st('도면 글자 읽는 중');await allText();if(!live())return;st('시방·주기 보는 중');await specRun();if(!live())return;
    S.rngRes=S.rngRes||{};for(var i=0;i<RNG.length;i++){var g=RNG[i];if(!rngPages(g.k).length)continue;st(g.nm+' 도면 보는 중');var l=await rngChk(g.k);if(!live())return;var old=(S.rngRes[g.k]||{}).list||[];S.rngRes[g.k]={list:l.concat(old.filter(function(x){return x.ai&&!l.some(function(y){return y.t===x.t})}))}}
    if(S.qaFiles&&S.qaFiles.length){st('도면 규격 ↔ 내역 보는 중');await specCross();if(!live())return}
    if(!S.cad&&innerWidth>=900&&pxPages().length&&!pxAGet()&&!S.pxBusy){st('전등·콘센트 세는 중');await pxAll()}
  }catch(e){console.warn(e);toast('검토하다 멈췄어요: '+(e&&e.message||e),5000)}finally{RV2.busy=0;RV2.step='';if(S.tab==='sum')renderSum();if(S.tab==='cls')renderCls()}}
/* 의견 글: 앱 말투를 문서 말투로 */
function rv2Op(x){var t=String(x.t).replace(/\s*\((?:KEC|기술기준)[^)]*\)/g,'').replace(/습니다\.?$/,'음').replace(/\.$/,''),h=x.w&&/^(간선|분전반)$/.test(x.c)?'['+x.w+'] ':'';
  if(x.c==='시방')t=x.t+': “'+String(x.q||'').slice(0,60)+'”'+(x.ps&&x.ps.length>1?' 등 '+x.ps.slice(0,6).map(rv2Sh).join(', '):'');
  if(x.c==='지난 의견')return t+' — 지난 검토의견이 반영되지 않음. 반영 바랍니다.';
  return h+t+' — '+(x.s==='bad'?'수정 바랍니다.':'확인 바랍니다.')}
function rv2Ref(x){if(x.ref)return x.ref;var m=String(x.t).match(/KEC\s*\d+(?:\.\d+)+/g);return m?m.filter(function(v,i,a){return a.indexOf(v)===i}).join(', '):''}
async function rv2Vote(x,v){var M=mkLoad(),Q=rv2Q(),cur=x.v,nv=cur===v?'':v;
  if(x.qx){qxVset(x.qx._k,nv);x.qx._v=nv;rv2Cnt();return renderSum()}
  if(x.fr){var o=rclGet(),fid=rclFbId(x.fr.f);if(!nv)delete o.fb[fid];else o.fb[fid]={k:x.fr.k,t:String(x.fr.f.raw||x.fr.f.t),src:x.fr.f.cl?x.fr.f.src:'앱',v:nv==='rep'?'ok':'no',vn:'',ts:Date.now()};rclSave(o)}
  if(cur==='rep')M.list=M.list.filter(function(m){return m.q!==x.id});
  if(nv)Q[x.id]=nv;else delete Q[x.id];
  if(nv==='rep'){var at=x.x!=null?{x:x.x,y:x.y}:rv2Find(x.pg,x.f),pg=x.pg||1;var none=!at;if(!at){var vp={width:800,height:560};try{vp=(await S.pdf.getPage(pg)).getViewport({scale:1})}catch(e){}var k=M.list.filter(function(m){return m.pg===pg&&m.q}).length;at={x:vp.width*(.05+.03*Math.floor(k/12)),y:vp.height*(.08+.05*(k%12))}}
    var m={id:++M.n,pg:pg,x:at.x,y:at.y,cat:x.c==='시방'&&/접지/.test(x.t)?'접지·피뢰':RV2_CAT[x.c]||'기타',lv:x.s==='bad'?'fix':'chk',txt:rv2Op(x),ref:rv2Ref(x),st:'open',ts:Date.now(),q:x.id};if(none)m.np=1;M.list.push(m);rv2Snap(m).then(function(ok){if(ok)mkSave()})}
  mkSave();renderSum();if(S.segs.length)draw()}
/* 그 자리 그림(쪽을 열지 않고) */
async function rv2Snap(m){try{if(m.img||m.np||!S.pdf||S.cad)return false;var pg=await S.pdf.getPage(m.pg),v1=pg.getViewport({scale:1}),sc=4600/Math.max(v1.width,v1.height),W=330,H=210,ox=Math.max(0,Math.min(v1.width*sc-W,m.x*sc-W/2)),oy=Math.max(0,Math.min(v1.height*sc-H,m.y*sc-H/2)),c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);
  await pg.render({canvasContext:g,viewport:pg.getViewport({scale:sc,offsetX:-ox,offsetY:-oy})}).promise;var x=m.x*sc-ox,y=m.y*sc-oy;g.strokeStyle=mkLv(m.lv)[2];g.lineWidth=3;g.beginPath();g.arc(x+14,y-4,26,0,7);g.stroke();m.img=c.toDataURL('image/jpeg',.72);return true}catch(e){return false}}
/* 차수에 의견 건수 */
var _rv2ct=0;
function rv2Reps(){return S.qaRes?qxRank(S.qaRes).filter(function(o){return o.x._v==='rep'}):[]}
function rv2N(){return mkLoad().list.length+rv2Reps().length}
function rv2RevOf(){var r=curRev(),f=S.file;return r&&r.pdf&&f&&r.pdf.name===f.name&&r.pdf.size===f.size?r:null}
function rv2Cnt(){var r=rv2RevOf();if(!r)return;var n=rv2N();if((r.mkn||0)===n)return;r.mkn=n;clearTimeout(_rv2ct);_rv2ct=setTimeout(function(){PDB.save(S.projs)},1200)}
var _mkSave119=mkSave;mkSave=function(){_mkSave119.apply(this,arguments);try{rv2Cnt()}catch(e){}};
async function rv2Go(x,pg){if(x.qx||!x.pg&&!pg){setTab(x.c==='내역'?'qa':'cab');return}if(x.px!=null&&!pg)return pxGo(x.pg,(pxAGet()||{C:[]}).C[x.px]);
  var p=pg||x.pg,at=pg&&pg!==x.pg?null:x.x!=null?{x:x.x,y:x.y}:rv2Find(p,x.f);S.inspU='';$('pageNo').value=p;setTab('qty');S.rvAt=at?{pg:p,x:at.x,y:at.y}:null;await loadPage(p);if(at){S.view.z=Math.max(S.view.z,S.fitZ*4);centerOn(at.x,at.y)}}
var _paintMarks119=paintMarks;paintMarks=function(k){_paintMarks119.apply(this,arguments);var a=S.rvAt;if(!a||a.pg!==S.pageNum||!S.segs.length)return;var u=dpr/k;ctx.save();ctx.strokeStyle='#ef4444';ctx.lineWidth=3*u;ctx.beginPath();ctx.arc(a.x+12*u,a.y-4*u,34*u,0,7);ctx.stroke();ctx.globalAlpha=.25;ctx.lineWidth=9*u;ctx.stroke();ctx.restore()};
/* ---- 검토 화면 ---- */
function rv2Row(x,i){var sh=x.ps&&x.ps.length>1?x.ps.slice(0,5).map(function(p){return '<button type="button" class="rv2-pg" data-rg="'+i+'|'+p+'">'+esc(rv2Sh(p))+'</button>'}).join('')+(x.ps.length>5?'<i>외 '+(x.ps.length-5)+'장</i>':''):x.pg?'<button type="button" class="rv2-pg" data-rg="'+i+'">'+esc(rv2Sh(x.pg))+'</button>':'';
  var m=x.v==='rep'&&!x.qx?mkLoad().list.filter(function(q){return q.q===x.id})[0]:null;
  return '<div class="rv2-r '+x.s+(x.v?' '+x.v:'')+'"><i class="rv2-d"></i><div class="rv2-b"><div class="rv2-t"><span class="rv2-c">'+esc(x.c)+'</span><b>'+lk(x.t)+'</b>'+(x.won?'<em>'+esc(x.won)+'</em>':'')+'</div>'+(x.q?'<div class="rv2-q">“'+esc(x.q)+'”</div>':'')+(x.q2?'<div class="rv2-q">'+esc(x.q2)+'</div>':'')+(x.d?'<div class="mini">'+esc(x.d)+'</div>':'')+
    '<div class="rv2-w">'+sh+(x.w?'<span>'+esc(x.w)+'</span>':'')+(x.qx&&x.qx.bk?'<button type="button" class="linkbtn" data-qb2="'+esc(x.qx.bk[0])+'|'+x.qx.bk[1]+'">일위대가</button>':'')+(m?'<button type="button" class="linkbtn" data-rme="'+m.id+'">'+m.id+'번 의견 문구</button>':'')+'</div></div>'+
    '<div class="rv2-a"><button type="button" data-rq="'+i+'|rep" aria-pressed="'+(x.v==='rep')+'">의견에</button><button type="button" data-rq="'+i+'|ok" aria-pressed="'+(x.v==='ok')+'">정상</button></div></div>'}
function rv2Html(L){var n={bad:0,warn:0},ok=0,by={},h='',A=L.filter(function(x){if(x.v==='ok'){ok++;return false}return true});A.forEach(function(x){if(x.v!=='rep'&&n[x.s]!=null)n[x.s]++;by[x.c]=(by[x.c]||0)+(x.s==='info'?0:1)});
  var N=rv2N(),p=curProj(),r=curRev(),R=p?revsOf(p):[],pv=r&&R[R.indexOf(r)-1],w=innerWidth>=700;
  h+='<div class="card rv2-h"><div class="rv2-ht"><div class="mini">'+esc(p?((p.trade||p.name)+(r?' · '+rvName(p,r):'')):(S.file&&S.file.name)||'')+'</div><h2>'+(RV2.busy||RV2.k!==scanKey()?'검토하는 중…':n.bad?'고칠 것 <b class="bad">'+n.bad+'</b>'+(n.warn?' · 확인할 것 <b>'+n.warn+'</b>':''):n.warn?'확인할 것 <b>'+n.warn+'</b>':(N?'다 봤어요':'걸린 것이 없어요'))+'</h2>'+(RV2.busy?'<div class="rv2-p"><i></i><span id="rv2St">'+esc(RV2.step)+'</span></div>':'')+'</div><div class="rv2-hb">'+(RV2.busy?'':'<button type="button" id="rv2Re">다시 검토</button>')+'<button type="button" class="primary" id="rv2Rep"'+(N?'':' disabled')+'>검토의견서'+(N?' '+N+'건':'')+'</button></div></div>';
  if(pv){var C=S.cmp,cd=C&&!C.busy&&C.b===r;h+='<button type="button" class="card rv2-pv" data-rm="cmp">'+ico('layers')+'<span><b>'+esc(rvName(p,pv))+' → '+esc(rvName(p,r))+' 바뀐 곳</b><small>'+(cd?'바뀐 도면 '+C.sheets.filter(function(s){return s.zones&&s.zones.length}).length+'장 · 지난 의견 '+C.marks.length+'건 중 그대로인 것 '+C.marks.filter(function(m){return m.m.st!=='done'&&/변화 없음/.test(m.st)}).length+'건':'지난 의견이 반영됐는지 함께 봐요')+'</small></span>'+ico('chev')+'</button>'}
  if(L.length){var cs=RV2_C.filter(function(c){return by[c]});h+='<div class="rv2-f"><button type="button" data-rf="all" aria-pressed="'+(RV2.f==='all')+'">전체 '+A.filter(function(x){return x.s!=='info'}).length+'</button>'+cs.map(function(c){return '<button type="button" data-rf="'+c+'" aria-pressed="'+(RV2.f===c)+'">'+c+' '+by[c]+'</button>'}).join('')+(ok?'<button type="button" data-rf="ok" aria-pressed="'+(RV2.f==='ok')+'">정상으로 넘김 '+ok+'</button>':'')+'</div>'}
  if(RV2.f!=='all'&&RV2.f!=='ok'&&!by[RV2.f])RV2.f='all';
  var V=RV2.f==='ok'?L.filter(function(x){return x.v==='ok'}):A.filter(function(x){return RV2.f==='all'||x.c===RV2.f}),mx=RV2.all?400:40,a=V.filter(function(x){return RV2.f==='ok'||x.s!=='info'}),b=RV2.f==='ok'?[]:V.filter(function(x){return x.s==='info'});
  if(a.length)h+='<div class="card rv2-l">'+a.slice(0,mx).map(function(x){return rv2Row(x,L.indexOf(x))}).join('')+(a.length>mx?'<button type="button" class="qx-more" id="rv2More">나머지 '+(a.length-mx)+'건 더 보기</button>':'')+'</div>';
  if(b.length)h+='<details class="card rv2-l rv2-i"'+(RV2.io?' open':'')+'><summary>참고로 볼 것 '+b.length+'</summary>'+b.map(function(x){return rv2Row(x,L.indexOf(x))}).join('')+'</details>';
  return h}
var _renderSum119=renderSum;renderSum=function(){_renderSum119.apply(this,arguments);var box=$('v-sum');if(!box||!S.pdf||!S.rev)return;if(RV2.k!==scanKey()&&!RV2.busy){RV2.f='all';RV2.all=0;if(S.tab==='sum')setTimeout(rv2Run,30)}
  var y=window.scrollY,m=box.querySelector('.rv-m'),bn=box.querySelector('.banner.warn'),rest=[].slice.call(box.children).filter(function(e){return e!==m&&e!==bn&&!e.matches('.stats')}),L=RV2.L=rv2List(),d=document.createElement('div');d.innerHTML=rv2Html(L);
  box.textContent='';if(bn)box.appendChild(bn);while(d.firstChild)box.appendChild(d.firstChild);
  if(m){var c=m.querySelector('[data-rm=cmp]');if(c)c.remove();box.appendChild(m)}
  var de=document.createElement('details');de.className='rv2-o';de.innerHTML='<summary>수전 방식·전압강하 기준</summary>';rest.forEach(function(e){if(/먼저 확인할 것/.test((e.querySelector&&e.querySelector('h2')||{}).textContent||''))return;de.appendChild(e)});if(de.children.length>1)box.appendChild(de);
  var on=function(id,f){var e=$(id);if(e)e.addEventListener('click',f)};on('rv2Re',function(){S.spec=null;S.rngRes={};S.pxA=null;try{localStorage.removeItem(pxKey2())}catch(e){}RV2.k='';rv2Run()});on('rv2Rep',function(){rv2Rep()});on('rv2More',function(){RV2.all=1;renderSum()});
  var ii=box.querySelector('.rv2-i');if(ii)ii.addEventListener('toggle',function(){RV2.io=ii.open});
  box.querySelectorAll('[data-rf]').forEach(function(b){b.addEventListener('click',function(){RV2.f=b.dataset.rf;renderSum()})});
  box.querySelectorAll('.rv2-pv').forEach(function(b){b.addEventListener('click',function(){setTab('cmp')})});
  box.querySelectorAll('[data-rq]').forEach(function(b){b.addEventListener('click',function(){var a=b.dataset.rq.split('|');rv2Vote(L[+a[0]],a[1])})});
  box.querySelectorAll('[data-rg]').forEach(function(b){b.addEventListener('click',function(){var a=b.dataset.rg.split('|');rv2Go(L[+a[0]],a[1]?+a[1]:0)})});
  box.querySelectorAll('[data-qb2]').forEach(function(b){b.addEventListener('click',function(){var a=b.dataset.qb2.split('|');qxSheet(a[0],+a[1])})});
  box.querySelectorAll('[data-rme]').forEach(function(b){b.addEventListener('click',function(){var q=mkLoad().list.filter(function(z){return z.id===+b.dataset.rme})[0];if(q)mkForm(q,false)})});
  if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y)};
var _closeRv=mkForm;mkForm=function(){var r=_closeRv.apply(this,arguments);if(S.tab==='sum')['mkOk','mkDel','mkDone'].forEach(function(id){var b=$(id);if(b)b.addEventListener('click',function(){setTimeout(function(){if(S.tab==='sum')renderSum()},0)})});return r};
/* 차수가 둘 이상이면 비교는 열 때 저절로, 시방도 저절로 */
var _setTabRv2=setTab;setTab=function(t){var r=_setTabRv2.apply(this,arguments);try{if(S.tab==='cmp'){var p=curProj(),c=curRev(),R=p?revsOf(p):[],i=R.indexOf(c);if(i>0&&!(S.cmp&&(S.cmp.busy||S.cmp.b===c)))cmpRun(p,R[i-1],R[i])}else if(S.tab==='spec'&&S.pdf&&!S.spec)specRun()}catch(e){console.warn(e)}return r};
/* ---- 검토의견서: 도면 의견 + 내역 의견을 한 장으로 ---- */
var _mkRows119=mkRows;mkRows=function(){var R=_mkRows119.apply(this,arguments).map(function(r){r[1]=r[1]&&/^\d+$/.test(String(r[1]))?shNo(r[1]):r[1];return r});rv2Reps().forEach(function(o,i){var x=o.x;R.push(['내역 '+(i+1),'내역서',x.w||'',  '수량·내역',(x.lv||o.c.lv.trim())==='bad'?'수정 필요':'확인 요청',(x.m||o.c.t)+': '+x.a+(x.b?' → '+x.b:'')+' — 확인 바랍니다.',typeof x.ref==='string'?x.ref.replace(/^[KLP]:/,''):'','미해결'])});return R};
function rv2Hd(){var p=curProj(),r=curRev(),D=p?(bcOf(p,'d')||{}):{},pl=p?planOf(bizLead(p)):{},M=meInfo(),f=S.file&&S.file.name||'';return {t:(p&&p.trade?p.trade+'설비 ':'')+'설계도서 검토의견서',nm:p?cnName(p):f.replace(/\.[^.]+$/,''),dsg:pl.designer||D.corp||'',doc:(r?rvName(p,r)+' · ':'')+f+(r&&(r.xlsx||[]).length?' 외 내역서':''),who:[M.inst,meWho()].filter(Boolean).join(' '),d:new Date().toLocaleDateString('ko-KR')}}
var mkReportHtml=function(){var H=rv2Hd(),R=mkRows(),M=mkLoad(),im={};M.list.forEach(function(m){im[m.id]=m});
  var rows=R.map(function(r){var m=typeof r[0]==='number'?im[r[0]]:null;return '<tr><td class="c">'+esc(r[0])+'</td><td><b>'+esc(r[1])+'</b><br>'+esc(r[2])+'</td><td class="im">'+(m&&m.img?'<img src="'+m.img+'">':'')+'</td><td class="c">'+esc(r[3])+'</td><td contenteditable="true">'+esc(r[5])+'</td><td class="c">'+esc(r[6])+'</td><td contenteditable="true">'+(r[7]==='해결'?'반영':'')+'</td></tr>'}).join('');
  return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(H.t)+'</title><style>@page{size:A4 landscape;margin:12mm}body{font-family:Pretendard,"Malgun Gothic",sans-serif;color:#111;margin:0;padding:16px;font-size:12px}h1{font-size:21px;text-align:center;letter-spacing:.18em;margin:4px 0 14px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #555;padding:5px 6px;vertical-align:middle;word-break:keep-all;overflow-wrap:anywhere}th{background:#eef0f3}.meta{margin-bottom:10px}.meta th{width:92px}.c{text-align:center}.im{width:170px}.im img{width:165px;display:block}[contenteditable]{background:#fffde8}.bar{position:sticky;top:0;background:#fff;padding:8px 0;display:flex;gap:8px;justify-content:flex-end}.bar button{font:inherit;padding:8px 14px;border:0;border-radius:8px;background:#2563eb;color:#fff;cursor:pointer}tr{page-break-inside:avoid}thead{display:table-header-group}@media print{.bar{display:none}[contenteditable]{background:none}body{padding:0}}</style></head><body><div class="bar"><span style="margin-right:auto;color:#666">노란 칸은 눌러서 고칠 수 있어요</span><button onclick="print()">인쇄 · PDF로 저장</button></div><h1>'+esc(H.t)+'</h1>'+
   '<table class="meta"><tr><th>공사명</th><td contenteditable="true">'+esc(H.nm)+'</td><th>검토일</th><td contenteditable="true">'+esc(H.d)+'</td></tr><tr><th>검토 도서</th><td contenteditable="true">'+esc(H.doc)+'</td><th>설계자</th><td contenteditable="true">'+esc(H.dsg)+'</td></tr><tr><th>검토 의견</th><td>총 '+R.length+'건</td><th>검토자</th><td contenteditable="true">'+esc(H.who)+'</td></tr></table>'+
   '<table><thead><tr><th style="width:44px">번호</th><th style="width:130px">도면</th><th>위치</th><th style="width:66px">분류</th><th>검토 의견</th><th style="width:92px">근거</th><th style="width:150px">조치 결과(설계자)</th></tr></thead><tbody>'+rows+'</tbody></table></body></html>'};
var mkXls=async function(){var R=mkRows();if(!R.length){toast('검토의견이 아직 없어요.');return}dlBlob(await rv2Xlsx(),rv2Fn()+'.xlsx')};
function rv2Fn(){var p=curProj(),r=curRev();return ('검토의견서'+(p?'_'+cnName(p):'')+(r?'_'+rvName(p,r):'')).replace(/[\\/:*?"<>|]/g,' ')}
function rv2Xlsx(){var H=rv2Hd(),R=mkRows();return xlsxTable('검토의견',['번호','도면번호','도면명·위치','분류','등급','검토 의견','근거','조치 결과(설계자)'],R.map(function(r){return [r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]==='해결'?'반영':'']}),{title:H.nm+' '+H.t+' ('+H.d+')',land:true})}
function rv2Letter(R){var H=rv2Hd(),I=meInfo();return (H.dsg?H.dsg+' ':'설계')+'담당자님께\n\n안녕하십니까.'+(I.inst||meWho()?' '+[I.inst,meWho()].filter(Boolean).join(' ')+'입니다.':'')+'\n「'+H.nm+'」 설계도서('+(curRev()?rvName(curProj(),curRev()):'제출본')+') 검토의견을 붙임과 같이 보내드리니, 반영하여 수정 도서와 조치 결과를 회신하여 주시기 바랍니다.\n\n1. 검토의견: 총 '+R.length+'건\n'+R.slice(0,15).map(function(r,i){return '  '+(i+1)+') '+[r[1],r[5]].filter(Boolean).join(' — ')}).join('\n')+(R.length>15?'\n  … 외 '+(R.length-15)+'건(붙임 참고)':'')+'\n2. 회신 자료: 수정 도면(PDF·CAD), 수정 내역서, 의견별 조치 결과\n\n붙임  1. 검토의견서 1부.\n      2. 의견을 표시한 도면 1부.  끝.'+(I.tel?'\n\n문의: '+I.tel:'')}
function rv2Done(sent){var p=curProj(),r=curRev();if(!p||!r)return;r.rep=r.rep||{};r.rep.at=ymd();r.rep.n=rv2N();if(sent)r.rep.sent=ymd();r.mkn=r.rep.n;PDB.save(S.projs)}
function rv2Rep(){var R=mkRows();if(!R.length){toast('검토의견이 아직 없어요. 목록에서 ‘의견에’를 누르거나 도면에 표시하세요.');return}closeSheet();var p=curProj(),r=curRev(),pl=p?planOf(bizLead(p)):{},D=p?(bcOf(p,'d')||{}):{},to=D.email||((D.ppl||[]).filter(function(x){return x.email})[0]||{}).email||'',mob=/Android|iPhone|iPad/i.test(navigator.userAgent),ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);S.m3dClose=closeSheet;ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});
  ov.innerHTML='<div class="es-box rv2-s"><div class="es-head"><div><b>검토의견서 '+R.length+'건</b><div class="mini">'+esc(p?cnName(p)+(r?' · '+rvName(p,r):''):rv2Hd().nm)+(r&&r.rep&&r.rep.sent?' · '+esc(r.rep.sent)+' 보냄':'')+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div class="rv2-rl">'+R.map(function(q){return '<div><b>'+esc(q[0])+'</b><span><em>'+esc([q[1],q[3]].filter(Boolean).join(' · '))+'</em>'+esc(q[5])+'</span>'+(typeof q[0]==='number'?'<button type="button" class="linkbtn" data-rme2="'+q[0]+'">고치기</button>':'')+'</div>'}).join('')+'</div>'+
    '<div class="es-sec"><h4>보내는 글 <span class="mini">'+(to?esc(to):'설계업체 명함을 넣으면 메일 주소가 나와요')+'</span></h4><textarea id="rv2Tx" rows="7">'+esc(rv2Letter(R))+'</textarea></div>'+
    '<div class="rv2-fx"><button type="button" id="rv2Pr">인쇄 · PDF</button><button type="button" id="rv2Xl">엑셀</button><button type="button" id="rv2Pd">표시한 도면 PDF</button></div><div class="g3 mk-act"><button type="button" class="primary" id="rv2Sd">'+(mob?'설계업체에 보내기':'업무메일로 보내기 (글 복사 + 파일 받기)')+'</button><button type="button" id="rv2Gm">구글 메일로 바로 보내기</button></div></div>';
  $('esX').addEventListener('click',closeSheet);ov.querySelectorAll('[data-rme2]').forEach(function(b){b.addEventListener('click',function(){var m=mkLoad().list.filter(function(z){return z.id===+b.dataset.rme2})[0];if(!m)return;mkForm(m,false);$('mkOk').addEventListener('click',function(){setTimeout(function(){if(!document.querySelector('.esheet'))rv2Rep()},0)})})});
  $('rv2Pr').addEventListener('click',function(){busyBtn($('rv2Pr'),(async function(){await rv2Snaps();rv2Done();openPrint(mkReportHtml())})())});
  $('rv2Xl').addEventListener('click',function(){busyBtn($('rv2Xl'),(async function(){dlBlob(await rv2Xlsx(),rv2Fn()+'.xlsx');rv2Done()})())});
  $('rv2Pd').addEventListener('click',function(){busyBtn($('rv2Pd'),exportMarkedPdf())});
  $('rv2Gm').addEventListener('click',function(){busyBtn($('rv2Gm'),(async function(){var tx=$('rv2Tx').value,F=[{name:rv2Fn()+'.xlsx',blob:await rv2Xlsx()}];if(S.file&&S.pdf&&!S.cad&&mkLoad().list.length)try{var q=await exportMarkedPdf(true);if(q)F.push({name:q.name,blob:new Blob([q.bytes],{type:'application/pdf'})})}catch(e){}gmConfirm({to:to,subj:'['+(meInfo().inst||'설계도서 검토')+'] '+rv2Hd().nm+' 설계도서 검토의견',body:tx,files:F},function(){rv2Done(true);closeSheet();toast('보냈어요. 이제 수정본을 기다리는 단계예요.',4500);if(S.tab==='sum')renderSum()})})())});
  $('rv2Sd').addEventListener('click',function(){busyBtn($('rv2Sd'),(async function(){var nq=0,tx=$('rv2Tx').value,F=[new File([await rv2Xlsx()],rv2Fn()+'.xlsx',{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})],q=null;if(S.file&&S.pdf&&!S.cad&&mkLoad().list.length)try{q=await exportMarkedPdf(true)}catch(e){nq=1}if(q)F.push(new File([q.bytes],q.name,{type:'application/pdf'}));
    if(mob&&navigator.share){try{var o={text:tx};if(navigator.canShare&&navigator.canShare({files:F}))o.files=F;await navigator.share(o)}catch(e){if(e&&e.name==='AbortError')return}}
    else{await clipCopy(tx);dlBlob(await zipMake(await Promise.all(F.map(async function(f){return {name:f.name,data:new Uint8Array(await f.arrayBuffer())}}))),rv2Fn()+'.zip');var u=mailLS().url;if(u)window.open(u,'_blank','noopener');else if(to)location.href='mailto:'+encodeURIComponent(to)+'?subject='+encodeURIComponent('['+(meInfo().inst||'')+'] '+rv2Hd().nm+' 설계도서 검토의견')}
    rv2Done(true);closeSheet();toast((mob?'보냈어요':'글을 복사하고 파일을 받았어요 — 메일에 붙여 보내세요')+'. '+(nq?'표시한 도면 PDF는 못 만들어 의견서 엑셀만 담았어요(인터넷 확인).':'이제 수정본을 기다리는 단계예요.'),5000);if(S.tab==='sum')renderSum()})())})}
async function rv2Snaps(){var L=mkLoad().list.filter(function(m){return !m.img&&!m.np}),n=0;for(var i=0;i<L.length;i++)if(await rv2Snap(L[i]))n++;if(n)mkSave()}
var mkReport=function(){rv2Rep()};

/* ---- 목록 탭: 도면 나누기는 쪽 번호만, 결과는 '검토'에 ---- */
var rngPaint=function(){var box=$('rngBox');if(!box)return;if(!S.idx||!S.idx.length){box.innerHTML='';return}rclMerge();var R=rngOf(),n=S.idx.length,nf=rclFixN(),op=box.querySelector('.rng-l'),op1=op&&op.open;
  box.innerHTML='<div class="card rg2x"><div class="rg2x-h"><div><h2>도면 나누기</h2><div class="mini">도면명으로 나눴어요. 다르면 쪽 번호만 고치세요 — 검토가 이 범위대로 돌아요.</div></div>'+(R.set?'<button type="button" class="linkbtn" id="rgAuto">자동으로 되돌리기</button>':'')+'</div><div class="rg2x-g">'+RNG.map(function(g){var pg=rngPages(g.k);return '<label style="--rc:'+g.c+'"><span><i></i><b>'+g.nm+'</b><em>'+pg.length+'장</em></span><input type="text" inputmode="numeric" data-rgi="'+g.k+'" value="'+esc(rngText(pg))+'" placeholder="예: 5-8, 12" aria-label="'+g.nm+' 쪽 번호"></label>'}).join('')+'</div>'+
    '<details class="rng-l"'+(op1?' open':'')+'><summary>쪽마다 고르기</summary><div class="rng-rows">'+S.idx.map(function(r){var k=R.pages[r.page]||'';return '<div class="rng-row"><span class="pp">'+r.page+'</span><span class="pt">'+(r.no?esc(shNo(r.no))+' ':'')+esc(r.title||'')+'</span><span class="rng-ch">'+RNG.map(function(g){return '<button type="button" data-rgp="'+r.page+'" data-rgk="'+g.k+'" aria-pressed="'+(k===g.k)+'" style="--rc:'+g.c+'">'+g.nm+'</button>'}).join('')+'</span></div>'}).join('')+'</div></details>'+
    '<details class="rng-l"><summary>Claude로 한 번 더 보기</summary><div class="mini" style="margin:4px 0 8px">분야를 고르면 그 쪽만 공사명을 가리고 보내요. 답은 ‘검토’ 목록에 들어와요.</div><div class="rg2x-c">'+RNG.map(function(g){return '<button type="button" data-rgc="'+g.k+'"'+(rngPages(g.k).length?'':' disabled')+'>'+g.nm+'</button>'}).join('')+(pcCan()?'<button type="button" id="rgCC">PC Claude Code로 모두</button>':'')+(nf?'<button type="button" id="rgFix">앱 개선 요청 복사 ('+nf+')</button>':'')+'</div></details></div>';
  var set=function(P,k){rngSave(P,true);runReview();S.rngRes={};RV2.k='';rngPaint()};
  var au=$('rgAuto');if(au)au.addEventListener('click',function(){var old=Object.assign({},R.pages);set(rngGuess());try{localStorage.setItem(rngKey(),JSON.stringify({pages:rngGuess(),set:false,mt:Date.now()}))}catch(e){}rngPaint();snack('도면명대로 다시 나눴어요','되돌리기',function(){set(old)})});
  box.querySelectorAll('[data-rgi]').forEach(function(inp){inp.addEventListener('change',function(){var k=inp.dataset.rgi,P=Object.assign({},R.pages),a=rngParse(inp.value,n);Object.keys(P).forEach(function(p){if(P[p]===k)delete P[p]});a.forEach(function(p){P[p]=k});setTimeout(function(){set(P)},0)})});
  box.querySelectorAll('[data-rgp]').forEach(function(b){b.addEventListener('click',function(){var P=Object.assign({},R.pages),p=b.dataset.rgp,y=box.querySelector('.rng-rows').scrollTop;if(P[p]===b.dataset.rgk)delete P[p];else P[p]=b.dataset.rgk;set(P);box.querySelector('.rng-rows').scrollTop=y})});
  box.querySelectorAll('[data-rgc]').forEach(function(b){b.addEventListener('click',function(){rngClaude(b.dataset.rgc);var ok=$('rcOk');if(ok)ok.addEventListener('click',function(){RV2.f='all';setTab('sum')})})});
  var cc=$('rgCC');if(cc)cc.addEventListener('click',function(){var t=cc.textContent;busyBtn(cc,rngToCC(cc).finally(function(){cc.textContent=t}))});
  var fx=$('rgFix');if(fx)fx.addEventListener('click',function(){clipCopy(rclFixText()).then(function(){toast('복사했어요. Claude Code 개발 대화에 붙여 넣으면 앱의 자동 검토 규칙을 고쳐요.',5500)})})};
/* ---- 내역 탭: 파일 → 먼저 볼 것 → 나머지는 접어 둠 ---- */
var _renderQA119=renderQA;renderQA=function(){_renderQA119.apply(this,arguments);var box=$('v-qa');if(!box)return;var c0=box.querySelector('.card'),n=(S.qaFiles||[]).length;if(c0){var mi=c0.querySelector('.mini');if(mi&&n)mi.remove();var lb=c0.querySelector('.fbtn,label[for],label');if(lb&&n)c0.classList.add('qa-has')}
  if(!S.qaRes||!n)return;var qx=box.querySelector('.qx-card');if(qx&&c0)c0.after(qx);
  var more=document.createElement('details'),all=document.createElement('details'),A=[],B=[];more.className='qa-more';all.className='qa-more';
  [].slice.call(box.children).forEach(function(e){if(e===c0||e===qx)return;if(e.matches('.ai-card,.dbt')||e.querySelector('#spxGo,#aiCopy,#dbSave,[data-dbt]')||/^(도면 ↔ 내역 대조|규격 대조|Claude)/.test(((e.querySelector('h2')||{}).textContent||'').trim()))A.push(e);else B.push(e)});
  var num=S.qaRes.reduce(function(a,c){return a+c.items.length},0);all.innerHTML='<summary>검사별로 모두 보기 · '+num.toLocaleString()+'건</summary>';more.innerHTML='<summary>규격 대조 · Claude에게 맡기기</summary>';B.forEach(function(e){all.appendChild(e)});A.forEach(function(e){more.appendChild(e)});if(B.length)box.appendChild(all);if(A.length)box.appendChild(more)};
/* 조사(을/를·이/가·으로/로) 바로 붙이기 — 알림·확인 글 */
function joFix(s){return String(s).replace(/([가-힣A-Za-z0-9])([’”"'」』)\]\s]*)(을\(를\)|를\(을\)|이\(가\)|은\(는\)|과\(와\)|와\(과\)|\(으\)로)/g,function(a,c,q,j){var k=c.charCodeAt(0),f=null;if(k>=0xac00&&k<=0xd7a3)f=(k-0xac00)%28;else if(/\d/.test(c))f=[21,8,0,16,0,0,1,8,8,0][+c];else return a;var b=f>0;return c+q+({'을':b?'을':'를','를':b?'을':'를','이':b?'이':'가','은':b?'은':'는','과':b?'과':'와','와':b?'과':'와','(':b&&f!==8?'으로':'로'}[j.charAt(0)])})}
var _toastJo=toast;toast=function(m){var a=[].slice.call(arguments);if(typeof m==='string')a[0]=joFix(m);return _toastJo.apply(this,a)};
var _snackJo=snack;snack=function(m){var a=[].slice.call(arguments);if(typeof m==='string')a[0]=joFix(m);return _snackJo.apply(this,a)};
var confirm=function(m){return window.confirm(joFix(m))};
Object.keys(V9I).forEach(function(k){if(!ICON[k])ICON[k]=V9I[k]});if(!ICON.pen)ICON.pen=V9I.edit||"<path d=\"M4 20l1-4L16.500 4.500l3 3L8 19z\"/>";
ICON.more=ICON.more||'<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>';ICON.file=ICON.file||ICON.doc;ICON.pdf=ICON.pdf||ICON.doc;
/* 표제란 도면명이 정해진 자리에 없으면 '도면명' 글자 옆(없으면 아래)에서 읽는다 */
var _blockTitleN=blockTitle;blockTitle=function(items,w,h){var r=_blockTitleN(items,w,h);if(r.replace(/[^가-힣]/g,'').length>=2)return r;
  var kx=1190.55/w,ky=841.89/h,L=items.map(function(i){return {t:(i.str||'').trim(),x:i.transform[4]*kx,y:i.transform[5]*ky}}).filter(function(i){return i.t&&i.x>560&&i.y<230}),lb=L.filter(function(i){return /^도\s*면\s*명\s*:?$|^(DWG\.?|DRAWING)\s*(TITLE|NAME)$/i.test(i.t)})[0];if(!lb)return r;
  var no=function(i){return i===lb||/^E\s*-\s*\d|^도\s*면\s*번\s*호|^축\s*척|^(SCALE|DATE|DWG|DRAWING)|^1\/\d+$|^NONE$/i.test(i.t)},rt=L.filter(function(i){return !no(i)&&i.x>lb.x&&i.x<lb.x+230&&Math.abs(i.y-lb.y)<9});if(!rt.length)rt=L.filter(function(i){return !no(i)&&i.x>lb.x-60&&i.x<lb.x+200&&i.y<lb.y&&i.y>lb.y-34});
  rt.sort(function(a,b){return Math.abs(a.y-b.y)>4?b.y-a.y:a.x-b.x});var t=rt.map(function(i){return i.t}).join(' ').replace(/\s+/g,' ').replace(/(\d) (?=층|차|동|호)/g,'$1').trim();return t||r};
function pgNoOf(n){var r=(S.idx||[]).filter(function(x){return x.page===n})[0];return r&&r.no?shNo(r.no):''}
/* 품의서: 금액이 비면 '금0원(금영원)' 대신 빈칸, 계약 이름이 '공사 계약'처럼 뭉뚱그린 것이면 사업 이름으로 */
var _wonFullN=wonFull;wonFull=function(n){return +n?_wonFullN(n):'금          원'};
var _eduDefN=eduDefaults;eduDefaults=async function(p,form){var D=await _eduDefN.apply(this,arguments),v=D.v,G=/^(공사|용역|도급|설계|물품)?\s*(도급|용역)?\s*(표준)?\s*(계약서?|계약의뢰)$/;if(!v.name||G.test(String(v.name).trim())){var o=v.name;v.name=form.id==='design'?dsName(p):cnName(p);if(o&&v.ref)v.ref=String(v.ref).split(o).join(v.name)}return D};
/* 계약서: 업체·금액·기간을 다 읽었으면 묻지 않고 바로 넣고 '고치기'만 남긴다. 하나라도 못 읽었으면 전처럼 칸을 보여 준다 */
var ctRead=async function(p,d,auto){var bl=await PDB.get(d.fid),f=new File([bl],d.name,{type:d.type||bl.type}),t=await docPeek(f),c=ctParse(t);if(d.step==='g_ct')c.kind='용역';else if(d.step==='o_ct')c.kind='공사';
  if(!auto||!c.contractor||!+c.amount||!c.start||!c.end){ctForm(p,d,c,t);return}
  ctApply(p,d,c);await PDB.save(S.projs);if(S.tab==='docs')renderDocs();else renderHome();
  snack(c.contractor+' · '+wonS(+c.amount)+'원 · '+bdDot(c.start)+'~'+bdDot(c.end)+' 로 넣었어요','고치기',function(){var x=(planOf(p).contracts||[]).filter(function(q){return q.doc===d.id})[0];if(x)ctEdit(p,x)})};
/* 입찰 단계: 계약되면 바로 계약서를 넣게(공고가 안 붙어도 막히지 않게), 기관·키 칸은 접어 둠. 관급 품의는 했는데 납품요구서가 아직이면 공사 단계 어디서나 넣게 */
var _pjBodyRv=pjBody;pjBody=function(m,t){var x=m.x,h=_pjBodyRv.apply(this,arguments),g=null;
  if(t.body==='g2b'){var L=G2B?g2bOf(x):[];h=(L.length?L.map(function(b){return g2bRow(b,x)}).join(''):'<p>나라장터에 공고가 뜨면 여기에 저절로 붙어요. 계약이 끝났으면 계약서만 넣으면 다음으로 넘어가요.</p>')+'<div class="v7-btns"><button type="button" class="v7-btn p" data-a="up:x:o_ct">계약서 넣기</button></div><details class="pj-g2"><summary>공고 찾는 기관 · 지금 새로 받기</summary>'+g2bInstBox()+'</details>'}
  if(/^(g2b|cct|start|mid)$/.test(t.body)){try{g=stGov(x)}catch(e){}if(g&&g.ed&&!g.dl)h+='<div class="v7-row pj-gv"><b>관급</b><span>품의함 · 납품요구서 기다리는 중</span><button type="button" class="v7-btn s" data-a="dlv">납품요구서 넣기</button></div>'}
  return h};
/* 지적에 사진 붙이기: 출장 중 방금 찍은 사진을 그 창에서 눌러 고름(사진첩을 다시 찾아가지 않게) */
var _issueFormRv=issueForm;issueForm=function(p,it,ph){_issueFormRv.apply(this,arguments);var ov=[].slice.call(document.querySelectorAll('.esheet')).pop();if(!ov||!$('isDwS'))return;
  if((it&&it.ph)||ph)return;if(!S.photos){phLoad().then(function(){if(ov.isConnected)isPk(p,it,ov)});return}isPk(p,it,ov)};
function isPk(p,it,ov){var ids=bizSibsOf(p).map(function(x){return x.id}),A=(S.photos||[]).filter(function(m){return m.pid&&ids.indexOf(m.pid)>=0&&m.th&&!m.video}).sort(function(a,b){return (b.ts||0)-(a.ts||0)}),d0=A.length?A[0].date:'';A=A.filter(function(m){return it?m.date===it.date||m.date===d0:m.date===d0}).slice(0,12);if(!A.length)return;
  var s=document.createElement('div');s.className='es-sec is-pk';s.innerHTML='<h4>사진 <span class="mini">'+esc(String(d0).slice(5).replace('-','.'))+' 찍은 것에서 고르기</span></h4><div class="is-pkr">'+A.map(function(m){return '<button type="button" data-ipk="'+esc(m.id)+'" aria-label="이 사진 붙이기"><img src="'+m.th+'" alt=""></button>'}).join('')+'</div>';
  $('isDwS').before(s);s.querySelectorAll('[data-ipk]').forEach(function(b){b.addEventListener('click',function(){var m=(S.photos||[]).filter(function(x){return x.id===b.dataset.ipk})[0];if(!m)return;
    var v=[$('isL').value,$('isT').value,$('isD').value],stv=(ov.querySelector('#isS [aria-pressed=true]')||{dataset:{}}).dataset.v,dw=ISS_DW.v;
    if(it){it.ph=m.id;PDB.save(S.projs);issueForm(p,it)}else issueForm(p,null,m);
    if(v[0])$('isL').value=v[0];if(v[1])$('isT').value=v[1];$('isD').value=v[2];var q=document.querySelector('#isS [data-v="'+stv+'"]');if(q)q.click();if(dw&&!ISS_DW.v){ISS_DW.v=dw;try{dwBlock(projById(m.pid)||p,null)}catch(e){}}})})}
var _issueSendRv=issueSend;issueSend=async function(p){if(!S.photos)await phLoad();var r=await _issueSendRv.apply(this,arguments),c=$('isPh');if(c&&!issOpen(p).some(function(i){return i.ph}))c.closest('label').hidden=true;return r};
/* 설계변경 기준 내역서: 납품요구서·관급·정산 엑셀은 빼고 같은 파일은 한 번만, 계약 때 낸 것부터. 하나뿐이면 바로 그것으로 */
var _chgPickRv=chgPickBase;chgPickBase=async function(p){var D=docsOf(p),by={},seen={},pr={o_ct:0,s_start:1,o_boq:2,o_design:3};D.forEach(function(d){by[d.fid]=stepOfDoc(d)});
  var A=(await _chgPickRv.apply(this,arguments)).filter(function(c){return !/^(o_gov|d_|g_|s_change|s_gisung|o_edu)/.test(by[c.fid]||'')&&!/납품요구|관급자재|정산|사업관리카드|원인행위|변경내역|검토의견/.test(c.name)});
  A.forEach(function(c,i){c.o=by[c.fid] in pr?pr[by[c.fid]]:9-i/1000});A.sort(function(a,b){return a.o-b.o});
  return A.filter(function(c){var k=c.name;if(seen[k]||seen[c.fid])return false;seen[k]=seen[c.fid]=1;return true})};
function chgBaseNote(p,C){try{var R=C.base.items.map(function(it){return {id:it.id,it:it,q0:it.q,q1:it.q,tp:it.tp}}),co=chgCost(C,R);return co&&co.con?baseWarn(co.con.a,chgContract(p)):''}catch(e){return ''}}
/* 홈 사업 카드: 공종이 여럿이면 공종마다 지금 단계를 한 줄로(전에는 가장 늦은 공종 것만 이름 없이 보였음) */
function pcNext(mo,sib){var L=(sib||[]).filter(function(s){return s.trade});if(L.length<2)return '<span class="v7-nx">다음 · <em>'+esc(mo.next)+'</em></span>';
  return '<span class="pc-tr">'+L.map(function(s){var o=stOf(s),c=(TRADES.filter(function(t){return t[0]===s.trade})[0]||TRADES[0])[1];return '<span style="--c:'+c+'"'+(o.late?' class="r"':'')+'><i></i><b>'+esc(s.trade)+'</b>'+esc(o.t+(o.dl?' · '+o.dl:''))+'</span>'}).join('')+'</span>'}
/* 창에서 저장하고 닫으면 뒤 화면(홈·사업·현황·예산)을 바로 새로 그림 — 창마다 따로 부르던 것을 빠뜨리면 옛 모습이 남아 있었음(검사조서 보관 뒤 등) */
var AFT={sv:0,dr:0,t:0};
(function(){var s=PDB.save;PDB.save=function(){AFT.sv=Date.now();var r=s.apply(PDB,arguments);aftKick();return r}})();
var _closeSheetAf=closeSheet;closeSheet=function(){var r=_closeSheetAf.apply(this,arguments);aftKick();return r};
function aftKick(){clearTimeout(AFT.t);AFT.t=setTimeout(aftDraw,120)}
function aftDraw(){if(AFT.sv<=AFT.dr||bkTop())return;var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.closest('.view'))return;var y=window.scrollY,t=S.tab;
  try{if(SM.on){if(/^sm/.test(t))smDraw();else t=''}else if(t==='pj')renderPjKeep();else if(t==='home')renderHome7();else if(t==='prog')renderProg();else if(t==='bud')renderBud();else t=''}catch(e){}if(t&&t!=='pj')window.scrollTo(0,y);AFT.dr=Date.now()}
/* 준공정산: 기준 내역서 도급액이 계약금액(변경 포함)과 다르면(설계내역서를 넣은 경우 등) 차이를 한 줄로 맞춰, 정산 도급액 = 계약금액 + 증감이 되게 — 전에는 내역서 도급액이 그대로 계약·예산 금액으로 들어갔음 */
var _stlBase119=stlBase;stlBase=async function(p){var B=await _stlBase119.apply(this,arguments);if(!B)return B;var ct=stCtAmt(Object.assign({},p,{sup:Object.assign({},p.sup||{},{stl:null})})).a,R=B.rows,i=-1;R.forEach(function(r,n){if(i<0&&r.kind==='con')i=n});if(!ct||i<0||!R[i].b)return B;var d=ct-R[i].b;if(Math.abs(d)<=1000)return B;
  B.adj=d;B.adj0=R[i].b;var N=R.map(function(r,n){return n>=i&&/^(con|all)$/.test(r.kind)?Object.assign({},r,{b:r.b+d}):r});N.splice(i,0,{t:'계약금액 맞춤',sec:R[i].sec,rt:null,tx:'계약금액과 내역서 도급액의 차이',kind:'fix',b:d});B.rows=N;return B};
function gisPaid(p){return (p.edu||[]).filter(function(e){return e.form==='gisung'}).reduce(function(s,e){return s+(budNum((e.v||{}).pay)||0)},0)}
/* 준공금 품의를 쓴 뒤 정산을 고쳤으면 금액이 다르다고 알림 */
function stPayTx(x){var e=eduLast(x,'done'),s=(x.sup||{}).stl,q=e?budNum(e.pay):0,w=s&&s.done&&+s.con?+s.con-(+s.paid||0):0;return q&&w&&Math.abs(q-w)>1?'품의 '+q.toLocaleString()+'원 — 정산 준공금 '+w.toLocaleString()+'원과 달라요':'품의서 작성함'}
/* 도면을 연 채 '검토'로 옮겨 오면(화면은 미리 그려져 있음) 그때 검토를 시작 — 안 하면 검토도 안 했는데 '걸린 것이 없어요'로 보였음(폰) */
var _setTabScan=setTab;setTab=function(){var r=_setTabScan.apply(this,arguments);if(S.tab==='sum'&&S.pdf&&S.rev&&RV2.k!==scanKey()&&!RV2.busy)renderSum();return r};

