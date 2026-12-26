/* ===================== 도면 머리 읽기 (hd*) — 어느 사무소 도면이든 표제란의 도면번호(E-·T-·F-·통신-·소방-…)와 도면명 =====================
   PDF 한 쪽의 글자(T=[{s,x,y,z,w}] — 위에서 아래로, 쪽 폭 w·높이 h)만 보고 자리·크기·옆 이름표(도면번호·DWG NO…)로 점수를 매긴다.
   옛 방식(findSheetNo·blockTitle — E-000 모양)이 읽은 쪽은 그대로 두고, 못 읽은 쪽에 쓴다. 앞글자가 여럿이면 번호 = 앞글자 차례×10000 + 번호(shNo가 되돌림) */
var HD_NO=/^((?:[A-Z]{1,3}|전기|통신|소방|기계|건축|전|통|소))\s*([-–—.·_]?)\s*(\d{1,4})(?:\s*[-–]\s*(\d{1,2}))?$/,
    HD_NX=/^(LP|PL|TB|IDF|MDF|CT|KS|RM|DN|SUS|CD|HI|ELP|PE|ST|PVC|FL|EL|GL|SL|CH|THK|UTP|CAT|X|Y|D|H|W|R|L|REV|V|EA|KW|KV|MCC|ACB|VCB|UPS|SPD|TR|SH|CAM|AP|SP|IP|NO|SC|SM|MM)$/,
    HD_LB=/도\s*면\s*번\s*호|DWG\.?\s*N|DRAWING\s*N|SHEET\s*N|DRG\.?\s*N/i,HD_LT=/도\s*면\s*(명|제\s*목)|(DRAWING|SUBJECT|SHEET|DWG\.?)\s*(TITLE|NAME)/i,
    HD_BAD=/참조|참고|연결|바랍|한다|할\s*것|하며|하고|위하여|"|“|공사명|감리|기술사/;
/* 글자 하나씩 떨어진 것 잇기('평 면 도' → 평면도, '1 층' → 1층) */
function hdTidy(s){s=String(s||'').replace(/\s+/g,' ').trim();s=s.replace(/(^|\s)((?:[가-힣]\s){2,}[가-힣])(?=\s|$|[(\-–,.·])/g,function(m,a,b){return a+b.replace(/\s/g,'')});return s.replace(/(\d) (?=층|차|동|호)/g,'$1').replace(/\s+([)\]])/g,'$1').replace(/([(\[])\s+/g,'$1').trim()}
/* PDF 글자 조각 → 한 덩어리 글(가까운 조각만 잇는다. 멀리 떨어진 칸은 따로) */
function hdRuns(items,w,h){var G=[];items.forEach(function(it){var s=it.str||'';if(!s.trim())return;var t=it.transform,z=Math.hypot(t[2],t[3])||Math.hypot(t[0],t[1])||5;if(Math.abs(t[1])>Math.abs(t[0])*.2)return;G.push({s:s,x:t[4],y:h-t[5],z:z,w:it.width||s.length*z*.6})});
  G.sort(function(a,b){return a.y-b.y||a.x-b.x});var L=[];G.forEach(function(g){for(var i=L.length-1;i>=0&&i>=L.length-8;i--)if(Math.abs(L[i].y-g.y)<Math.max(.8,.4*Math.min(L[i].z,g.z))){L[i].g.push(g);return}L.push({y:g.y,z:g.z,g:[g]})});
  var o=[];L.forEach(function(l){l.g.sort(function(a,b){return a.x-b.x});var c=null;l.g.forEach(function(g){var one=c&&/^[가-힣]$/.test(g.s.trim())&&/(^|\s)[가-힣]$/.test(c.s),gap=c?g.x-(c.x+c.w):0;if(c&&gap<(one?3.2:1.3)*g.z&&gap>-g.z){c.s+=(gap>.28*g.z?' ':'')+g.s;c.w=g.x+g.w-c.x;c.z=Math.max(c.z,g.z)}else{c={s:g.s,x:g.x,y:l.y,z:g.z,w:g.w};o.push(c)}})});return o}
function hdNo(T,w,h){var LB=T.filter(function(t){return HD_LB.test(t.s)}),O=[];T.forEach(function(t){if(t.s.length>26)return;var c=t.s.replace(/\s+/g,'').toUpperCase().replace(/^(도면번호|DWG\.?NO\.?|DRAWINGNO\.?|SHEETNO\.?|DRG\.?NO\.?)[:.]?/,''),m=HD_NO.exec(c);if(!m||m[3].length<2&&!m[2])return;var ex=(t.x+t.w)/w,ey=t.y/h;if(!(ex>.76||ey>.84))return;
    var q=(ex>.86?1:ex>.78?.4:0)+(ey>.86?1:ey>.7?.4:0)+Math.min(1.2,t.z/h*45)+(m[2]?.5:0)+(m[3].length>=3?.3:0)+(/^(E|T|F|C|I|M|A|전|통|소)/.test(m[1])?.2:0);
    LB.forEach(function(b){if(b===t){q+=1.5;return}var dx=t.x-b.x,dy=t.y-b.y;if(Math.abs(dy)<h*.014&&dx>0&&dx<w*.14||dy>0&&dy<h*.07&&Math.abs(dx)<w*.07)b._h=b._h||0,q+=1.5*(b._h++?0:1)});LB.forEach(function(b){delete b._h});
    if(HD_NX.test(m[1])&&q<3)return;O.push({pre:m[1]+'-',num:+m[3],w:m[3].length,sub:m[4]?+m[4]:0,q:q})});
  return O.sort(function(a,b){return b.q-a.q}).filter(function(o){return o.q>=1.4}).slice(0,4)}
function hdTitle(T,w,h){var LB=T.filter(function(t){return HD_LT.test(t.s)&&t.s.length<30}),b=null;T.forEach(function(t){if(t.s.length>60)return;var c=t.s.replace(/\s+/g,'');if(c.length<3||!CX_T.test(c)||HD_BAD.test(t.s))return;var x=t.x/w,y=t.y/h,sc=t.z/h*100+(y>.8?1.1:0)+(x>.82?.5:0)+(/평면도|계통도|결선도|배치도|일람표|상세도/.test(c)?.6:0)-(c.length>26?.8:0)-(/^[-.\d(]/.test(c)?.25:0)+(/^(지[하상]|옥탑|옥상|PIT|\d)/.test(c)?.3:0);
    if(LB.some(function(l){var dx=t.x-l.x,dy=t.y-l.y;return l!==t&&(Math.abs(dy)<h*.014&&dx>0&&dx<w*.2||dy>0&&dy<h*.09&&Math.abs(dx)<w*.08)}))sc+=1.2;if(!b||sc>b.sc)b={sc:sc,t:t}});if(!b)return '';
  /* 두 줄로 나뉜 도면명: '1층 통합배선설비' 아래 '평면도' */
  var t=b.t,s=t.s.trim();if(s.replace(/[\s\d\-(),.]/g,'').length<=6){var up=T.filter(function(u){return u!==t&&u.y<t.y&&t.y-u.y<t.z*2.6&&Math.abs(u.z-t.z)<t.z*.25&&u.x<t.x+t.w+t.z*2&&u.x+u.w>t.x-t.z*2&&/[가-힣]{2}/.test(u.s.replace(/\s/g,''))&&!HD_LT.test(u.s)&&!HD_LB.test(u.s)&&!HD_BAD.test(u.s)}).sort(function(a,c){return c.y-a.y})[0];if(up)s=up.s.trim()+' '+s}
  return hdTidy(s.replace(/^(도\s*면\s*명|DRAWING\s*TITLE)\s*[:.]?\s*/i,'').replace(/^[\s.·\-]+/,''))}
function hdPage(items,w,h){var T=hdRuns(items,w,h);return {nos:hdNo(T,w,h),title:hdTitle(T,w,h)}}
/* 모든 쪽을 읽은 뒤: 가장 많은 앞글자를 기준으로 고르고, rows에 번호·제목을 넣는다. 되돌림 {pres:[앞글자…], w:자릿수} */
function hdFix(rows){var cnt={},wc={};rows.forEach(function(r){if(r.no){cnt['E-']=(cnt['E-']||0)+1;return}if(r.hd&&r.hd.nos[0])cnt[r.hd.nos[0].pre]=(cnt[r.hd.nos[0].pre]||0)+1});var P=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]});if(!P.length){rows.forEach(function(r){if(r.hd&&!r.title)r.title=r.hd.title;delete r.hd});return null}
  var top=cnt[P[0]],ok=P.filter(function(p){return cnt[p]>=2||cnt[p]===top||rows.length<4});if(ok.indexOf('E-')<0&&cnt['E-'])ok.push('E-');rows.forEach(function(r){if(!r.hd)return;var o=!r.no&&(r.hd.nos.filter(function(n){return ok.indexOf(n.pre)>=0})[0]);if(o){r.no=ok.indexOf(o.pre)*10000+o.num;wc[o.w]=(wc[o.w]||0)+1}if(!r.title||r.title.replace(/[^가-힣]/g,'').length<3)r.title=r.hd.title;delete r.hd});
  var w=0;Object.keys(wc).forEach(function(k){if(!w||wc[k]>wc[w])w=+k});return {pres:ok,w:w}}
/* 도면목록표: '번호  도면명' 줄 (앞글자 무엇이든) → {번호:도면명} */
function hdList(items,w,h,ok){var T=hdRuns(items,w,h),o={};T.forEach(function(t){var m=HD_NO.exec(t.s.replace(/\s+/g,'').toUpperCase()),i=m?ok.indexOf(m[1]+'-'):-1;if(i<0)return;var r=T.filter(function(u){return u!==t&&Math.abs(u.y-t.y)<t.z*.6&&u.x>t.x+t.w*.5&&u.x<t.x+w*.36&&/[가-힣]{2}/.test(u.s.replace(/\s/g,''))}).sort(function(a,b){return a.x-b.x})[0];if(r&&!o[i*10000+ +m[3]])o[i*10000+ +m[3]]=hdTidy(r.s)});return o}
/* 도면 하나의 공종: 앞글자와 이름으로 ('E' 전기 · 'T' 통신 · 'F' 소방) */
var TR_T=/통합\s*배선|통신|방송|CCTV|영상\s*(감시|정보)|구내|전화|\bLAN\b|정보\s*(통신|설비)|\bTV\b|공청|인터폰|비상벨|출입\s*통제|\bAV\b|음향|네트워크|\bAP\b|광\s*케이블|홈\s*네트워크|주차\s*관제/i,TR_F=/소방|자동\s*화재|화재\s*(탐지|감지)|감지기|유도등|시각\s*경보|비상\s*경보|비상\s*콘센트|소화|스프링클러|제연|연결\s*(송수|살수)|피난|무선\s*통신\s*보조|방화|비상조명등설비/;
function trOf(title,no){var P=S.noPs&&no>=10000?S.noPs[Math.floor(no/10000)]:(S.noPs&&S.noPs[0])||S.noP||'',p=String(P||'').replace(/[-–]$/,'');title=String(title||'');
  if(/^(T|TC|TE|TEL|IT|ICT|C|CT|EC|ET|통|통신)$/.test(p))return 'T';if(/^(F|FA|FE|FP|FS|FF|EF|MF|소|소방)$/.test(p))return 'F';
  var c=title.replace(/\s+/g,' ');if(/전등|전열|간선|동력|수변전|변전|태양광|피뢰|분전반/.test(c)&&!/통신\s*간선|방송\s*간선/.test(c))return 'E';if(TR_F.test(c)&&!/비상\s*방송/.test(c))return 'F';if(TR_T.test(c))return 'T';return p&&!/^(E|EE|EL|전|전기)$/.test(p)&&p?'':'E'}
/* 지금 연 도면 묶음의 공종: 쪽 이름들의 다수 → 사업의 공종 */
/* 맨 앞 장에만 번호도 이름도 없으면 표지다(못 읽은 것이 아님) */
function cvNm(L,k){var a=L&&L[0];if(!a||L.length<5||a.no||a[k])return;if(L.filter(function(r){return r.no&&r[k]}).length>=(L.length-1)*.7)a[k]='표지'}
function docTr(){if(!S.idx||!S.idx.length)return ((curProj()||{}).trade||'').charAt(0)==='통'?'T':((curProj()||{}).trade||'').charAt(0)==='소'?'F':'E';var k=(S.file?S.file.name+S.file.size:'')+S.idx.length+(S.noP||'')+(S.idx[0]&&S.idx[0].title||'');if(S._tr&&S._tr.k===k)return S._tr.v;var c={E:0,T:0,F:0};S.idx.forEach(function(r){var t=trOf(r.title,r.no);if(c[t]!=null&&r.title&&!/목록|표지|범례|시방|주기/.test(r.title))c[t]++});var v=c.E+c.T+c.F?(c.T>c.E&&c.T>=c.F?'T':c.F>c.E?'F':'E'):({'통신':'T','소방':'F'})[(curProj()||{}).trade]||trOf('',S.idx[0]&&S.idx[0].no)||'E';S._tr={k:k,v:v};return v}
/* 다른 파일(지금 연 도면이 아닌)의 번호: 그 파일의 앞글자로 */
function shNoA(no,an){if(!an)return shNo(no);var o=[S.noP,S.noPs,S.noW];S.noP=an.noP||'';S.noPs=an.noPs||null;S.noW=an.noW||0;try{return shNo(no)}finally{S.noP=o[0];S.noPs=o[1];S.noW=o[2]}}

