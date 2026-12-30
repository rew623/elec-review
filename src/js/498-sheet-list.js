/* ===================== v12.54 도면목록표 ↔ 올린 도면(shl*) =====================
   DWG 하나를 빠뜨리고 올리면 그 도면에만 있는 물량(전력간선 …)이 통째로 비교되지 않는데, 앱은 '못 잰 규격'이라고만 했다.
   목록표의 번호·이름을 읽어(EE-001 · MF - 02 · 'EF -'+'002') 올린 도면의 번호(안 맞으면 이름)와 맞추고, 없는 것을 종류별로 묶어 검토 목록 맨 위에 말한다 */
function shlNo(s){var m=String(s||'').replace(/\s+/g,'').toUpperCase().match(/^([A-Z]{1,4}|전기|통신|소방|전|통|소)[-–.]?(\d{1,4})(?:[-–](\d{1,3}))?$/);return m?{p:m[1],k:m[1]+'-'+(+m[2])+(m[3]?'-'+(+m[3]):''),t:m[1]+'-'+m[2]+(m[3]?'-'+m[3]:''),n:+m[2],s:m[3]?+m[3]:0}:null}
function shlNz(t){return String(t||'').replace(/지상(?=\s*\d)/g,'').replace(/[\s\-–—()<>[\]·.,"'“”]/g,'').toUpperCase()}
/* ---------- 도면명 바로잡기 ----------
   앱은 글자 크기로 도면명을 골라(490 cxFrames) '주기 NOTE'나 그림 아래 짧은 이름을 집기도 했다. 표제란의 '도면명 SUBJECT TITLE' 칸 아래에 적힌 것을 읽어(한두 줄) 견준다:
   고른 이름이 비었거나 주기·NOTE면 표제란 것, 표제란이 더 자세하면(횡방향 버팀대 …) 표제란 것, 서로 다르면 u.tb에 두고 목록표(shlFix)로 가린다 */
var SHL_L=/^(도면명칭?|도면이름)?[:：.]?(SUBJECT(TITLE)?|DRAWING(TITLE|NAME)|DWG\.?(TITLE|NAME)|SHEETTITLE|TITLE)?[:：.]?$/i,SHL_N=/^(주기(사항|NOTE)?|NOTES?|축척|SCALE|일자|DATE|도면번호|SHEETNO|DWG\.?NO|DRAWINGNO|설계번호|PROJECT|DRAWN|CHECK|APPRO|DESIGN|승인|검토|심사|설계|제도|작성|공사명|설계명|사업명|REVISION|설계변경|DESCRIPTION|KEYPLAN|KEYMAP|키플랜|비고|일련번호|건축사|시공)/i,SHL_J=/^(주기(사항)?|주기NOTE|NOTES?|주기사항NOTE|범례|일반사항|비고|LEGEND|KEYPLAN|KEYMAP|전체도면)$/;
function shlJk(t){t=shlNz(t);return !t||SHL_J.test(t)}
/* a의 글자가 차례대로 b에 다 들어 있나(b가 더 자세한 이름) */
function shlSub(a,b){var i=0,j;a=shlNz(a);b=shlNz(b);for(j=0;j<b.length&&i<a.length;j++)if(a.charAt(i)===b.charAt(j))i++;return i===a.length}
function shlTb(u,T){var W=u.x1-u.x0,X=u.tx,L=null,i,r='';for(i=0;i<X.length;i++){var t=T[X[i]],c=t.s.replace(/\s+/g,'');if(c.length>2&&c.length<24&&SHL_L.test(c)&&(!L||t.y>L.y&&t.x>=L.x-1))L=t}if(!L)return;
  var A=X.map(function(k){return T[k]}).filter(function(q){return q!==L&&q.x>L.x-L.z*4&&q.x<L.x+Math.max(L.z*24,W*.13)&&q.y>L.y+L.z*.4&&q.y<L.y+L.z*14&&q.s.trim()}).sort(function(a,b){return a.y-b.y||a.x-b.x}),Q=[];
  A.some(function(q){var c=q.s.replace(/\s+/g,'');if(SHL_N.test(c)&&!CX_T.test(c)||SHL_L.test(c))return true;var p=Q[Q.length-1];if(p&&(q.y-p.y>Math.max(p.z,q.z)*3.2||q.z<Q[0].z*.6||q.z>Q[0].z*1.7))return true;if(Q.some(function(z){return shlNz(z.s)===shlNz(q.s)}))return false;/* 같은 글이 겹쳐 있는 것 */Q.push(q);return Q.length>=4});
  r=jamT(Q.map(function(q){return q.s.trim()}).join(' ').replace(/\s{2,}/g,' ').trim());var n=shlNz(r);if(n.length<3||n.length>60||!CX_T.test(n)&&!/(설비|도|표|서|상세|범례|주기사항|DIAGRAM|DETAIL|PLAN)(-?\d+)?$/i.test(n))return;
  if(shlJk(r)||shlNz(u.t)===n||!shlJk(u.t)&&shlSub(r,u.t))return;if(shlJk(u.t)||shlSub(u.t,r)){u.t0=u.t;u.t=r;return}u.tb=r}
/* 목록표의 이름으로 가리기: 번호가 같은 줄의 이름이 표제란과 같거나 그 장에 그대로 적혀 있으면 그것이 도면명 */
function shlFl(t){var f=String(t).match(/(지하|지상|옥탑|옥상|PIT)?\s*(\d{1,2})?\s*층/)||[];return /PIT/i.test(t)?'PIT':f[0]?(f[1]||'')+(f[2]?f[2]+'층':'층'):''}
/* '옥탑층'과 '옥탑 1층'은 같은 층(표제란과 그림 아래가 서로 달리 적는다). '1층'과 '지상1층'도 */
function shlFlq(a,b){var z=function(s){return String(s||'').replace(/\s/g,'').replace(/^지상/,'').replace(/^(옥탑|옥상)1?층$/,'옥탑층')};return z(a)===z(b)}
function shlFix(C,F){if(!F||F.length<2||!C.texts)return;var N={},n=0;F.forEach(function(f){if(!SHL_T.test(f.t||''))return;var R=shlTab(f.tx.map(function(i){return C.texts[i]}));if(R.length>=5)R.forEach(function(x){if(!N[x.o.k]){N[x.o.k]=x.t;n++}})});if(!n)return;
  F.forEach(function(f){var o=shlNo(f.no),t=o&&N[o.k];if(!t||SHL_T.test(f.t||'')||shlJk(t)||shlNz(t)===shlNz(f.t))return;var w=shlNz(t);if(f.tb&&shlSame(f.tb,t)&&!shlSame(f.t,t)){f.t0=f.t;f.t=f.tb;f.tb=''}else if(shlJk(f.t)||!shlSub(t,f.t)&&f.tx.some(function(i){return shlNz(C.texts[i].s)===w})){f.t0=f.t;f.t=t}else return;f.fl=shlFl(f.t)})}
var SHL_T=/(도\s*면\s*목\s*록|^\s*목\s*록\s*표|DRAWING\s*(LIST|INDEX))/i;
/* 목록표 한 장 → [{no,t 이름,x,y}] */
function shlTab(T){var A=[],O=[],U={},pre=/^\s*([A-Za-z]{1,4}|전기|통신|소방|전|통|소)\s*[-–]\s*$/;
  T.forEach(function(t,i){var o=shlNo(t.s);if(o){if(/\d/.test(t.s)&&/[A-Z가-힣]/i.test(t.s))A.push({o:o,x:t.x,y:t.y,e:t.x+t.w,z:t.z});return}if(!pre.test(t.s))return;var b=null;T.forEach(function(q){if(/^\s*\d{1,4}([-–]\d{1,3})?\s*$/.test(q.s)&&Math.abs(q.y-t.y)<t.z*.6&&q.x>t.x&&q.x-t.x-t.w<t.z*3&&(!b||q.x<b.x))b=q});if(b&&(o=shlNo(t.s+b.s)))A.push({o:o,x:t.x,y:t.y,e:b.x+b.w,z:t.z})});
  A.forEach(function(a){var nx=1e9;A.forEach(function(b){if(b!==a&&Math.abs(b.y-a.y)<a.z*.9&&b.x>a.e)nx=Math.min(nx,b.x)});
    var R=T.filter(function(t){return Math.abs(t.y-a.y)<a.z*.9&&t.x>a.e-1&&t.x<nx&&!/^\s*(NONE|N\/A|-+|1\s*[/:]\s*(\d|NONE).*|A[0-4])\s*$/i.test(t.s)}).sort(function(p,q){return p.x-q.x}),s='',e=0;
    R.some(function(t){if(!s){if(!/[가-힣]|[A-Za-z]{3}/.test(t.s))return false}else if(t.x-e>a.z*3)return true;s+=(s?' ':'')+t.s.trim();e=t.x+t.w;return false});
    s=s.replace(/\s{2,}/g,' ').trim();if(s&&!U[a.o.k]){U[a.o.k]=1;O.push({o:a.o,t:s,x:a.x,y:a.y})}});return O}
/* 지금 연 한 벌에서 {all 목록 장수, no 없는 것, pg 목록표 쪽, df 이름이 다른 것}. 목록표가 없으면 null */
function shlGet(){var C=S.cad;if(!C||!C.fr||C.fr.length<2)return null;var k=scanKey()+'|'+C.fr.length;if(S._shl&&S._shl.k===k)return S._shl.r;var r=null;try{r=shlRun(C)}catch(e){console.warn('목록표',e)}S._shl={k:k,r:r};return r}
function shlRun(C){var L=[],pg=[],own={},U={};C.fr.forEach(function(f,i){if(!SHL_T.test(f.t||''))return;var R=shlTab(cxSub(C,i+1).texts);if(R.length<5)return;var o=shlNo(f.no);if(o)own[o.p]=1;pg.push(i+1);R.forEach(function(x){if(U[x.o.k])return;U[x.o.k]=1;x.pg=i+1;L.push(x)})});if(!L.length)return null;
  var F={},N={},cnt={},has={};C.fr.forEach(function(f,i){var o=shlNo(f.no);if(o)(F[o.k]||(F[o.k]=[])).push(i);(N[shlNz(f.t)]||(N[shlNz(f.t)]=[])).push(i)});L.forEach(function(x){cnt[x.o.p]=(cnt[x.o.p]||0)+1;if(F[x.o.k])has[x.o.p]=(has[x.o.p]||0)+1});
  /* 한 목록에 전기·통신·소방이 다 있으면 올린 공종 것만 */var V=L.filter(function(x){return own[x.o.p]&&Object.keys(cnt).length===1||(has[x.o.p]||0)>=Math.max(1,cnt[x.o.p]*.05)}),used={};V.forEach(function(x){if(F[x.o.k])F[x.o.k].forEach(function(i){used[i]=1})});
  var no=[],df=[];V.forEach(function(x){if(/삭제|결번|해당\s*없음/.test(x.t))return;if(F[x.o.k]){var t=C.fr[F[x.o.k][0]].t;if(t&&!shlSame(t,x.t))df.push({o:x.o,t:x.t,f:t,pg:F[x.o.k][0]+1,x:x});return}/* 번호를 못 읽었거나 바뀐 도면은 이름으로 */var j=(N[shlNz(x.t)]||[]).filter(function(i){return !used[i]})[0];if(j!=null){used[j]=1;return}no.push(x)});
  return {all:V.length,no:no,df:df,pg:pg}}
function shlSame(a,b){a=shlNz(a);b=shlNz(b);if(a===b||a.indexOf(b)>=0||b.indexOf(a)>=0)return true;var g=function(s){var o={},i;for(i=0;i<s.length-1;i++)o[s.slice(i,i+2)]=1;return o},A=g(a),B=g(b),n=0,z=Object.keys(A).length+Object.keys(B).length;Object.keys(A).forEach(function(k){if(B[k])n++});return z?2*n/z>=.7:true}
/* 없는 도면을 종류별로: '전력간선설비 평면도 6장(EE-102~107)' */
function shlGrp(L){var G={},O=[];L.forEach(function(x){var k=x.t.replace(/(지하|지상|옥탑|옥상|지붕)?\s*(\d+\s*)?층|PIT\s*층?|옥탑|지붕/g,' ').replace(/[-–(]?\s*\d{1,2}\s*\)?\s*$/,'').replace(/\s{2,}/g,' ').trim()||x.t,z=shlNz(k),g=G[z];if(!g){g=G[z]={t:k,L:[]};O.push(g)}g.L.push(x)});O.forEach(function(g){var N=g.L.slice().sort(function(a,b){return a.o.n-b.o.n||a.o.s-b.o.s}),a=N[0].o,b=N[N.length-1].o;g.no=N.length===1?a.t:a.p===b.p&&b.n-a.n===N.length-1?a.t+'~'+b.t.replace(/^.*?-/,''):N.slice(0,3).map(function(x){return x.o.t}).join('·')+(N.length>3?' …':'');g.s=g.t+' '+N.length+'장('+g.no+')'});return O}
function shlRv(){var r=shlGet();if(!r)return [];var O=[];if(r.no.length){var G=shlGrp(r.no).sort(function(a,b){return shlW(b)-shlW(a)}),P={};r.no.forEach(function(x){(P[x.pg]||(P[x.pg]=[])).push([x.x,x.y])});var ps=r.pg.filter(function(p){return P[p]});
    O.push({id:'shl-no',top:1,up:1,c:'도면',s:'warn',t:'도면목록에는 있는데 올린 파일에 없는 도면 '+r.no.length+'장 — '+G.slice(0,3).map(function(g){return g.s}).join(', ')+(G.length>3?' 외 '+(G.length-3)+'종':''),d:G.length>3?G.slice(3,16).map(function(g){return g.s}).join(' · ')+(G.length>16?' …':''):'',w:'목록 '+r.all+'장 가운데 '+(r.all-r.no.length)+'장만 있어요. 빠뜨린 파일이면 더 올리세요 — 이 도면에만 있는 물량은 비교하지 못해요',pg:ps[0],ps:ps.length>1?ps:null,xy:P,op:'도면목록표에 있는 '+G.slice(0,6).map(function(g){return g.s}).join(', ')+(G.length>6?' 등':'')+' '+r.no.length+'장이 제출한 도면에 없음. 도면을 제출하거나 도면목록표를 고쳐 주시기 바랍니다.'})}
  if(r.df.length)O.push({id:'shl-df',c:'도면',s:'info',t:'도면목록표와 도면명이 다른 도면 '+r.df.length+'장 — '+r.df.slice(0,3).map(function(x){return x.o.t+' “'+rv2Tt(x.f)+'” ↔ 목록 “'+rv2Tt(x.t)+'”'}).join(', ')+(r.df.length>3?' 외':''),w:'',pg:r.df[0].pg,ps:rv2Ps(r.df.map(function(x){return x.pg}).concat(r.pg))});return O}
/* 물량이 걸린 도면부터: 간선·동력·평면도 */
function shlW(g){return (/간선|동력|인입/.test(g.t)?4:0)+(/평면도|배치도/.test(g.t)?2:0)+(/계통도|결선도/.test(g.t)?1:0)+Math.min(.9,g.L.length/50)}
/* 못 잰 규격에 붙일 까닭 */
function shlWhy(){var r=shlGet();if(!r||!r.no.length)return '';var G=shlGrp(r.no).filter(function(g){return shlW(g)>=2}).sort(function(a,b){return shlW(b)-shlW(a)});return G.length?'올린 파일에 없는 도면('+G.slice(0,3).map(function(g){return g.t+' '+g.L.length+'장'}).join(', ')+(G.length>3?' 외':'')+')에 그려져 있을 수 있어요. 그 도면을 올리면 다시 재요':''}
