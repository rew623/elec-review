/* ===================== v12.3 일위대가 자동: 품명·규격만 넣으면 구성(유형)·품(표준품셈)·단가(기준 내역 → 기준자료)까지 채운다 =====================
   유형 ILP: 실제 학교 전기·통신·소방 내역서와 교육청 일위대가집의 일위대가 580여 개에서 되풀이되는 짜임만 옮김(이름·단가는 넣지 않음).
   기준자료: 단가대비표·일위대가·노임이 든 엑셀을 불러와 이 기기(ed-udb, 내 드라이브 동기화)에만 둔다 — 저장소에는 넣지 않는다 */
/* [꼴, 이름, 있으면 안 되는 말, 단위, 부속품비 [이름, 바탕 글, %], 잡재료 %] — 할증은 표준품셈(qaStdRate) */
var ILP=[
 ['pipe',/합성수지제(가요|휨)|CD(관|전선관|\s)|PF관/i,/지지|행거|커넥터|커플링|박스/,'m',['전선관부속품비','CD 관의',40],2],
 ['pipe',/경질비닐|HI-?PVC|HI(전선관|\s)|PVC전선관/i,/지지|행거|노[멀말]|커넥터|커플링|박스|덕트|몰/,'m',['전선관부속품비','전선관의',{전기:15,통신:20,소방:15}],2],
 ['pipe',/강[제재]전선관|후강|아연도.*전선관/,/지지|행거|노[멀말]|커넥터|커플링|박스|나사없는|부품/,'m',['전선관부속품비','전선관의',{전기:15,통신:20,소방:15}],2],
 ['pipe',/나사\s*없는.*전선관|박강/,/지지|행거|노[멀말]|커넥터|커플링|새들|클램프/,'m',null,2],
 ['pipe',/1종\s*금속|금속제\s*가요/,/지지|커넥[터타]|콘넥[터타]/,'m',null,2],
 ['pipe',/파상형|파형|ELP|폴리에틸렌\s*전선관/i,/지지|커넥터|접속|방수/,'m',null,2],
 ['wire',/HFIX|HIV|IV전선|절연\s*전선|코드선|VCT/i,/단자|지지/,'m',null,2],
 ['wire',/케이블|F-?CV|CVV|FR-?[38]|내화전선|UTP|HFBT|광섬유/i,/트레이|덕트|행거|지지|단말|직선|접속|단자|성단|시험|랙|타이|보호|표지|헤드|커넥터|콘센트|방수|박스|배관/,'m',null,2],
 ['tray',/트레이|레이스웨이|덕트|케이블랙/,/지지|행거|부속|ELBOW|엘보|TEE|조인트|접지|방화|관통|구멍|버팀/i,'m',null,0],
 ['hang1',/전선관.*(지지)?행거/,null,'개소'],['hang2',/전선관.*지지대/,null,'개소'],['trayh',/(트레이|덕트).*(지지행거|천장|천정|지지대)/,/벽|바닥/,'개소'],['trayw',/(트레이|덕트).*지지대/,null,'개소'],
 ['gadae',/동력배관\s*지지가대/,null,'개소'],['bang',/관통구|방화폼/,/전선관/,'개소'],['port',/LAN|전화|모듈러|RJ-?45|통신\s*콘센트/i,/케이블|시스템박스|플러그/,'개']];
function ilType(k,s){for(var i=0;i<ILP.length;i++){var T=ILP[i];if((T[1].test(k)||T[1].test(s))&&!(T[2]&&T[2].test(k)))return T}return null}
/* ---------- 기준자료 ---------- */
function udAll(){if(S.udb)return S.udb;try{S.udb=JSON.parse(localStorage.getItem('ed-udb')||'{"L":[]}')}catch(e){S.udb={L:[]}}if(!S.udb.L)S.udb={L:[]};return S.udb}
function udSave(){try{localStorage.setItem('ed-udb',JSON.stringify(S.udb))}catch(e){toast('저장 공간이 모자라 기준자료를 담지 못했어요. 안 쓰는 기준자료를 지워 주세요.',5000);S.udb=null;return false}syncKick();/* 보고 있는 내역 검산도 새 단가로 다시 */if(S.qaFiles&&S.qaFiles.length)setTimeout(function(){S.qaRes=qaRun(S.qaFiles);if(S.tab==='qa')renderQA()},30);return true}
function udDate(s){var m=String(s||'').match(/(20\d\d)\s*[.\-년]\s*(\d{1,2})?/);return m?m[1]+(m[2]?'.'+(+m[2]):''):''}
/* 엑셀 → {m:[[품명,규격,단위,단가,출처]], w:{직종:노임}, wd, il:[일위대가]} */
function udParse(sheets,name){var o={m:[],w:{},wd:'',il:[]},seen={},cs=function(r,i){return r&&i>=0&&r[i]!=null?String(r[i]).replace(/\s+/g,' ').trim():''},nn=function(r,i){var v=boqNum(r&&r[i]);return v>0?v:0};
  sheets.forEach(function(sh){var R=sh.rows,H=null,i,j;for(i=0;i<Math.min(12,R.length);i++){var c=Array.from(R[i]||[],function(x){return x==null?'':String(x).replace(/\s+/g,'')}),a=c.indexOf('품명'),n2=Array.from(R[i+1]||[],function(x){return x==null?'':String(x).replace(/\s+/g,'')});
      /* 단가대비표: '적용단가' 칸이 있는 표 */if(a>=0){var ap=c.indexOf('적용단가'),two=0;if(ap<0){ap=n2.indexOf('적용단가');two=1}if(ap>=0){var hd=two?n2:c,sc=[];for(j=0;j<ap;j++)if(j>a+2&&/가격|물가|정보|자료|조달|거래|견적/.test(hd[j]))sc.push([j,hd[j].replace(/가격$/,'')]);H={k:'m',n:a,s:c.indexOf('규격'),u:c.indexOf('단위'),p:ap,sc:sc,i:i+1+two};break}}
      /* 노임 */var w=c.findIndex(function(x){return /^(직종명|직종)$/.test(x)}),wp=c.findIndex(function(x){return /노임단가|시중노임|단가\(원\)|노임/.test(x)&&!/비교/.test(x)});if(w>=0&&wp>=0){var nm=c.findIndex(function(x){return x==='직종명'});H={k:'w',n:nm>=0?nm:w,p:wp,i:i+1,d:udDate(n2[wp]||c[wp])};break}}
    if(!H)return;for(i=H.i;i<R.length;i++){var r=R[i];if(!r)continue;var nm2=cs(r,H.n);if(!nm2)continue;
      if(H.k==='w'){var p=nn(r,H.p);if(p>50000&&p<2e6&&/공|인부|기사|사$|원$|반장/.test(nm2)&&!o.w[nm2]){o.w[nm2]=Math.round(p);if(H.d)o.wd=H.d}else{var d=cs(r,H.p);if(!o.wd&&/^20\d\d/.test(d))o.wd=d}continue}
      var pr=nn(r,H.p),u=cs(r,H.u),s=cs(r,H.s);if(!pr||!u||/^품/.test(nm2)||/합\s*계/.test(nm2))continue;var k=nm2+'|'+s+'|'+u;if(seen[k])continue;seen[k]=1;var src='';H.sc.some(function(x){if(Math.abs(nn(r,x[0])-pr)<.5){src=x[1];return true}});o.m.push([nm2,s,u,Math.round(pr*100)/100,src])}});
  boqIlwi(sheets).forEach(function(b){if(b.comps.length<2||/^20\d\d년/.test(b.t))return;o.il.push({t:b.t,no:b.no,ref:b.ref||'',c:b.comps.map(function(c){return [c.n,c.s,c.u,c.q,c.mp,c.lp,c.ep]})});b.comps.forEach(function(c){if(c.u==='인'&&c.lp>50000&&!o.w[c.n])o.w[c.n]=Math.round(c.lp)})});
  /* 단가대비표가 없는 내역서면 일위대가 재료에서 */if(o.m.length<20)boqIlwi(sheets).forEach(function(b){b.comps.forEach(function(c){if(c.mp>0&&c.u!=='식'&&c.u!=='인'&&!c.lp){var k=c.n+'|'+c.s+'|'+c.u;if(!seen[k]){seen[k]=1;o.m.push([c.n,c.s,c.u,c.mp,''])}}})});
  o.name=String(name||'').replace(/\.(xlsx?|xlsm)$/i,'').replace(/[_]+/g,' ').slice(0,60);return o}
async function udAdd(files){var ok=0;for(var i=0;i<files.length;i++){var f=files[i];try{toast('‘'+f.name+'’ 읽는 중…');var o=udParse(await readXlsx(await f.arrayBuffer()),f.name);if(!o.m.length&&!Object.keys(o.w).length&&!o.il.length){toast('‘'+f.name+'’에서 단가대비표·일위대가·노임을 찾지 못했어요.',5000);continue}
    o.id=pid();o.t=Date.now();var U=udAll();U.L=U.L.filter(function(x){return x.name!==o.name});U.L.unshift(o);U.L=U.L.slice(0,4);if(udSave())ok++}catch(e){toast('읽지 못했어요: '+e.message+(/\.xls$/i.test(f.name)?' — 옛 .xls는 엑셀에서 .xlsx로 저장해 주세요.':''),6000)}}return ok}
/* ---------- 같은 자재 찾기: 갈래(HFIX·F-CV·CD관…)와 굵기가 같아야 하고, 그다음 글자가 비슷한 순 ---------- */
var UD_FAM=[['vpw',/시각경보기?전원/],['vis',/시각경보/],['bell',/경종/],['lamp',/(?:위치|기동|가압)?표시등(?!전원)/],['auto',/속보/],['exit',/유도등/],['det',/감지기/],['rcv',/수신기|수신반/],['stn',/발신기/],['emg',/비상조명등|비상등|비상라이트/],['hfix',/hfix|저독성.*(절연전선|난연케이블)/],['fr8',/fr-?8|내화전선/],['fr3',/fr-?3|내열전선/],['cvv',/cvv|제어용?케이블|제어용/],['mv',/22\.9|동심중성/],['gv',/gv|접지용/],['cv',/f-?cv|가교폴리|^600v폴리에틸렌케이블/],['utp',/utp|stp|ftp/],['coax',/hfbt|동축/],['opt',/광섬유|광케이블/],['cd',/cd|합성수지제?(가요|휨)/],['hi',/경질비닐|\bhi\b|hi전선관|hi-?pvc/],['e',/나사없는|이음쇠/],['st',/강[제재]전선관|후강/],['elp',/elp|파상형|파형/],['pe',/폴리에틸렌전선관/],['flex',/1종금속|금속제가요/],['pull',/풀박스/],['swb',/스위치박스/],['otb',/아웃렛박스|콘센트박스/],['tray',/트레이/],['race',/레이스웨이/],['rec',/콘센트/],['sw',/스위치(?!박스)/],['ap',/무선ap|accesspoint/],['spk',/스피커(?!케이블|단자|짹)/],['spw',/스피커케이블|speakercable/],['mic',/마이크케이블|miccable/],['cam',/카메라/],['hub',/허브(?!랙)/],['rack',/랙/],['pp',/패치판넬|patchpanel/]];
/* 부속은 꼴(엘보·티·레듀서…)까지 같아야 */
function udKind(k){return [/elbow|엘보/,/tee|티형|\bt형/,/reducer|레듀/,/cross|크로스/,/cover|커버|카바|cap/,/joint|조인트|조이너|joiner/].map(function(r,i){return r.test(k)?i:''}).join('')}
var UD_ACC=/부속|커넥[터타]|콘넥[터타]|노[말멀]밴드|커버|카바|커플링|새들|클램프|행[거어]|지지|이음쇠|단자|플러그|보호망|보강대|기초|브라켓|캡|엘보|elbow|tee|조인트|전원반|외함|슬리브|표지/;
function udNz(s){return String(s||'').normalize('NFKC').toLowerCase().replace(/아우트렛/g,'아웃렛').replace(/mm2|㎟|㎣|mm²|sq/g,'sq').replace(/[φø∅￠Φ]/g,'').replace(/[×*]/g,'x').replace(/악세스|액세스/g,'액세스').replace(/천정/g,'천장').replace(/펜단트/g,'펜던트').replace(/(led)?(평판등?|엣지등?|면조명)(조명기구|등기구|조명|등)?/g,'led면조명').replace(/[\s()\[\],·'"]+/g,'')}
function udSig(n,s){var a=udNz(n),b=udNz(s),k=a+' '+b,F='',i;for(i=0;i<UD_FAM.length;i++)if(UD_FAM[i][1].test(a)){F=UD_FAM[i][0];break}if(!F)for(i=0;i<UD_FAM.length;i++)if(UD_FAM[i][1].test(k)){F=UD_FAM[i][0];break}
  var z='',t=String(n+' '+s).normalize('NFKC'),m;if(/^(hfix|fr8|fr3|cvv|gv|cv|mv)$/.test(F)){m=t.match(/([\d.]+)\s*(?:mm2|㎟|㎣|mm²|SQ|sq)/i);var c=t.match(/(\d{1,2})\s*C\b/);if(!m){var q=pqCab(t);m=q?[0,q.a]:null}z=m?(+m[1])+'x'+(c&&F!=='hfix'&&F!=='gv'?+c[1]:1):''}
  else if(/^(cd|hi|e|st|elp|pe|flex)$/.test(F)){m=String(s).normalize('NFKC').match(/\bE\s*(\d{2,3})/)||String(s).match(/(\d{2,3})\s*(?:㎜|mm|C\b|￠|Φ|φ|Ø)/)||String(s).match(/(\d{2,3})/)||String(n).match(/(\d{2,3})/);z=m?''+(+m[1]):''}
  else if(F==='coax'){m=t.match(/(\d{1,2})\s*C/);z=m?m[1]+'c':''}else if(F==='opt'){m=t.match(/(\d{1,3})\s*(?:C\b|core|코어)/i);z=m?m[1]+(/s\/?m|싱글|sm/i.test(t)?'s':/m\/?m|멀티|mm/i.test(t)?'m':''):''}
  else if(F==='utp'){m=t.match(/(\d{1,3})\s*P\b/i);var ct=(t.match(/CAT[.\s-]*([56]A?E?)/i)||[])[1];z=(m?m[1]:'4')+'p'+(ct?String(ct).toLowerCase().replace(/^5$/,'5e'):'')}
  else if(F==='det'){m=k.match(/차동|정온|광전|아날로그|불꽃|이온/);z=m?m[0]:''}else if(F==='exit'){m=k.match(/피난구|복도통로|계단통로|거실통로|객석|통로/);z=m?m[0]+((k.match(/대형|중형|소형/)||[''])[0])+(/양면/.test(k)?'양면':''):''}
  else if(/^(pull|tray)$/.test(F)){var d=pqWH(t.replace(/\s/g,''))||[];z=d.length?d.filter(Boolean).slice(0,F==='tray'?2:3).join('x'):((t.match(/W?\s*(\d{3,4})/)||[])[1]||'')}
  return {f:F,z:z,x:UD_ACC.test(a)?1:0,w:udKind(k),t:F==='tray'||F==='pull'?(/덕트형|duct/.test(k)?'d':/hi-?tec|하이테|분체|펀칭/.test(k)?'h':/스텐|sts|sus/.test(k)?'s':''):F==='utp'?(/stp|ftp/.test(k)?'s':''):F==='flex'?(/비닐|방수/.test(k)&&!/비방수/.test(k)?'w':''):'',k:a+b,n:(k.match(/\d+(?:\.\d+)?/g)||[])}}
function udGram(s){var o={},c=0,t=s.replace(/[^0-9a-z가-힣]/g,'');for(var i=0;i<t.length-1;i++){var g=t.slice(i,i+2);o[g]=(o[g]||0)+1;c++}return {o:o,c:c}}
function udIdx(x){if(x._x)return x._x;var X=x.m.map(function(r){var q=udSig(r[0],r[1]);q.g=udGram(q.k);return q});Object.defineProperty(x,'_x',{value:X,enumerable:false,configurable:true});return X}
/* 반환 [{n,s,u,p,src,sc 0~1,same 갈래·굵기 같음}] */
function udFind(n,s,u,max){var Q=udSig(n,s),G=udGram(Q.k),out=[],unit=function(x){return String(x||'').toLowerCase().replace(/\s/g,'').replace(/^(ea|개소|set|조|대|면)$/,'개').replace(/ｍ|㎡/,'m')};if(Q.k.length<2)return [];
  udAll().L.forEach(function(x,xi){var X=udIdx(x);x.m.forEach(function(r,i){var c=X[i];if(Q.x!==c.x||Q.w!==c.w&&(Q.x||Q.f==='tray'))return;if(Q.f&&c.f&&Q.f!==c.f)return;if(Q.f&&!c.f&&Q.z)return;var fz=Q.f&&Q.f===c.f,same=fz&&Q.t===c.t&&Q.z&&c.z&&(Q.z===c.z||/^(pull|tray)$/.test(Q.f)&&(c.z.indexOf(Q.z)===0||Q.z.indexOf(c.z)===0));if(fz&&Q.z&&c.z&&Q.z!==c.z&&!same&&!/^(pull|tray|utp|opt|exit)$/.test(Q.f))return;
      var hit=0;for(var g in G.o)if(c.g.o[g])hit+=Math.min(G.o[g],c.g.o[g]);var dc=G.c+c.g.c?2*hit/(G.c+c.g.c):0,nm=Q.n.length?Q.n.filter(function(v){return c.n.indexOf(v)>=0}).length/Q.n.length:0,v=dc*.6+nm*.2+(same?.35:fz?.1:0)-(Q.t!==c.t?.25:0);if(u&&r[2]&&unit(u)!==unit(r[2]))v-=.12;if(v<.34)return;out.push({n:r[0],s:r[1],u:r[2],p:r[3],src:r[4],sc:Math.min(1,v),same:!!same,bk:x.name,xi:xi})})});
  return out.sort(function(a,b){return b.sc-a.sc||a.xi-b.xi}).slice(0,max||8)}
function udWage(j){var L=udAll().L;for(var i=0;i<L.length;i++)if(L[i].w[j])return {p:L[i].w[j],d:L[i].wd,bk:L[i].name};return null}
/* ---------- 자동 ---------- */
/* 기준 내역이 '교실 등 반복공정 90%'를 쓰는지 갈래(관·박스·등기구)마다 — 품셈 표값과 견줘 90%가 셋 넘고 더 많으면 새 품목도 90% */
var IL_REP=new WeakMap();
function ilRepK(k){return /전선관/.test(k)&&!/지지|행거/.test(k)?'pipe':/박스/.test(k)?'box':/조명|매입등|직부등|펜던트|다운라이트|유도등|등기구/.test(k)?'lum':''}
function ilRep(C,tr){if(!C||!C.ilwi)return {};var r=IL_REP.get(C.ilwi);if(r)return r;var N={};(C.ilwi||[]).slice(0,500).forEach(function(b){var L=b.comps.filter(function(c){return c.u==='인'});if(L.length!==1||/철거/.test(b.t))return;var c=ilRepK(b.t);if(!c)return;var A=pmAuto(b.t,'',tr);if(!A||A.L.length!==1)return;var v=A.L[0].v*A.want.reduce(function(m,f){return f[0]===.9?m:m*f[0]},1),x=L[0].q/v,o=N[c]=N[c]||{a:0,b:0};if(Math.abs(x-.9)<.012)o.a++;else if(Math.abs(x-1)<.012)o.b++});r={};Object.keys(N).forEach(function(c){r[c]=N[c].a>=3&&N[c].a>N[c].b});IL_REP.set(C.ilwi,r);return r}
/* C: 설계변경 자료(기준 내역의 재료·노임 단가를 먼저 쓴다). 반환 {rows, ty, A, miss, u, alt} */
function ilAuto(n,s,u,tr,C){n=String(n||'').trim();s=String(s||'').trim();if(n.length<2)return null;var ns=n+' '+s,k=ns.replace(/\s/g,''),T=ilType(k,ns),RT=C?ilwiRates(C):{lab:{},mat:{}},o={rows:[],miss:[],u:u||(T&&T[3])||'개'},nz=pmNz,W=o.rows;tr=tr||'전기';
  var price=function(a,b,un){var K=nz(a+b),m=Object.keys(RT.mat).map(function(x){return RT.mat[x]}).filter(function(x){return nz(x.n+x.s)===K})[0];if(m)return {p:m.p,ref:'기준 내역 단가',u:m.u};var L=udFind(a,b,un,6),h=L[0];if(h&&(h.same||h.sc>=.62))return {p:h.p,ref:udRef(h),u:h.u,alt:L};return {p:0,ref:'단가를 넣어 주세요',alt:L}},
    wage=function(j){var r=RT.lab[j]||Object.keys(RT.lab).map(function(x){return RT.lab[x]}).filter(function(y){return nz(y.n)===nz(j)})[0];if(r)return {p:r.p,ref:''};var w=udWage(j);return w?{p:w.p,ref:'노임 '+(w.d||'')+' '+w.bk}:{p:0,ref:''}},
    mat=function(a,b,un,q,x){var p=price(a,b,un);W.push(Object.assign({k:'m',n:a,s:b,u:un,q:q,p:p.p,ref:p.ref},x||{}));if(!p.p)o.miss.push(a);return p},
    lab=function(j,q,ref){var w=wage(j);W.push({k:'l',n:j,s:'일반공사 직종',u:'인',q:Math.round(q*1e5)/1e5,p:w.p,ref:(ref+(w.ref?' · '+w.ref:'')).trim()});if(!w.p)o.miss.push(j+' 노임')},tool=function(){W.push({k:'m',n:'공구손료',s:'인력품의 3%',u:'식',q:1,pct:3,base:'l'})};
  var pf=tr==='통신'?['통신내선공',.04,'통신 3-7-1 앵커볼트',.01]:['내선전공',.036,(tr==='소방'?'소방 4-1-14':'전기 5-29')+' 앵커볼트',0];
  if(T&&T[0]==='gadae'){mat('ㄱ형강','등변, 100×100×9mm','kg',1.73);mat('케이블트레이부속품','U Channel','m',3.111);mat('열연강판','6mm','kg',5);mat('세트앵커','M25×250mm','개',4);mat('육각볼트','M10×20','개',2);mat('육각너트','M10','개',2);mat('파이프클램프',s,'개',1);lab('내선전공',.92,'실제 내역·교육청 일위대가의 짜임');tool();o.ty='지지';return o}
  if(T&&T[0]==='bang'&&/TRAY|트레이|덕트/i.test(k)){var w1=+((k.match(/(\d{3,4})/)||[])[1]||300);mat('미네랄울 보온판','','㎡',Math.round((.03+.0003*w1)*100)/100);mat('실리콘 RTV 폼','','ℓ',Math.round((.8+.008*w1)*10)/10);mat('방화실리콘 실란트','','㎖',Math.round(240+.8*w1));var v1=Math.round((.05+.00025*w1)*1e4)/1e4;['내장공','특별인부','보통인부'].forEach(function(j){lab(j,v1,'방화구획재(실제 내역의 짜임)')});tool();o.ty='방화';return o}
  if(T&&/^hang|^tray[hw]/.test(T[0])){var sz=(s.match(/\d{2,4}/)||n.match(/\d{2,4}/)||[''])[0];o.ty='지지';
    if(T[0]==='hang1'){mat('전산볼트','M10×1,000mm','개',1);mat('스트롱앵커(천장)','3/8"','개',1);mat('육각너트','M10','개',2);mat('스프링와셔','M10','개',2);mat('파이프행거',s||sz,'개',1);lab(pf[0],(pf[1]+pf[3])*1.5,pf[2]+' 1개 × 천장 150%')}
    else if(T[0]==='hang2'){mat('케이블트레이부속품','U Channel','m',.1);mat('세트앵커','M10×75mm','개',2);mat('육각너트','M10','개',2);mat('스프링와셔','M10','개',2);mat('파이프클램프',s||sz,'개',1);lab(pf[0],pf[1]*2,pf[2]+' 2개')}
    else{var w0=(+sz||300);mat('케이블트레이부속품','U Channel','m',Math.round((w0+100)/10)/100);if(T[0]==='trayh'){mat('전산볼트','M10×1,000mm','개',2);mat('스트롱앵커(천장)','3/8"','개',2);mat('육각너트','M10','개',4);mat('스프링와셔','M10','개',4);lab(pf[0],(pf[1]+pf[3])*2*1.5,pf[2]+' 2개 × 천장 150%')}else{mat('세트앵커','M10×75mm','개',2);mat('육각너트','M10','개',2);mat('스프링와셔','M10','개',2);lab(pf[0],pf[1]*2,pf[2]+' 2개')}}
    tool();return o}
  var A=pmAuto(n,s,tr),bt=A&&A.bn==='통신'?'통신':tr;o.A=A;
  var gone=/철거/.test(k)&&!/재설치/.test(k),un=o.u;
  if(!gone){var P=mat(n,s,un,1);o.alt=P.alt||null;if(T&&/pipe|wire|tray/.test(T[0])&&/^(m|M|ｍ)$/.test(un)){var hr=qaStdRate(n,s,bt);if(hr)W.push({k:'m',n:n,s:'할증 '+hr+'%',u:un,q:hr/100,p:P.p,nest:1,ref:(bt==='통신'?'통신 1-1-6':tr==='소방'?'소방 1-1-9':'전기 1-6')+' 재료의 할증률'});if(T[4]){var pc=typeof T[4][2]==='object'?T[4][2][bt]||15:T[4][2];W.push({k:'m',n:T[4][0],s:T[4][1]+' '+pc+'%',u:'식',q:1,pct:pc,base:'m'})}if(T[5])W.push({k:'m',n:'잡재료비',s:'배관배선의 '+T[5]+'%',u:'식',q:1,pct:T[5],base:'m'})}
    if(T&&T[0]==='port'&&/^(개|EA|개소)$/i.test(un)&&!/플레이트|붙임쇠/.test(k)&&tr==='통신'){mat('1개용 일체형 붙임쇠','','개',1);mat('대각 1개용 플레이트','','개',1)}}
  if(A&&!A.want.some(function(f){return f[0]===.9})&&ilRep(C,tr)[ilRepK(k)])A.want.push([.9,'반복공정 90%(기준 내역과 같게)']);if(A){var mu=A.want.reduce(function(m,f){return m*f[0]},1),tg=A.want.map(function(f){return f[1]}).join(' × ');A.L.forEach(function(x){lab(x.n,x.v*mu,'품셈 '+x.ref+' '+x.lab+(tg?' × '+tg:''))});tool()}else o.miss.push('품');
  o.ty=T?T[0]:'기구';return o}
function udRef(h){return h.bk+(h.src?' · '+h.src:'')+(h.same||h.sc>.85?'':' · 비슷한 품목('+(h.n+' '+h.s).slice(0,40)+')')}
/* 단가 후보 목록(누르면 그 단가) */
function udList(L,at){return L.map(function(x,i){return '<button type="button" class="cs-r" data-'+at+'="'+i+'"><span>'+esc(x.n+' '+(x.s||''))+'<small class="ud-b">'+esc(x.bk+(x.src?' · '+x.src:''))+'</small></span><em class="mini">'+wonS(x.p)+'원 / '+esc(x.u)+'</em></button>'}).join('')}
/* 내역 검산: 재료 단가가 넣어 둔 기준자료(교육청 단가 등)의 1.5배가 넘는 것 — 갈래·굵기가 같은 품목끼리만, 많이 차이 나는 것부터 */
function udCheck(D,out){if(!udAll().L.length)return;Object.keys(D).forEach(function(dk){var d=D[dk],M={},put=function(n,s,u,p,q){if(!(p>0)||!u||/인|식|%/.test(u))return;var k=udNz(n+'|'+s)+u,o=M[k]||(M[k]={n:n,s:s||'',u:u,p:p,q:0});o.q+=q||0;if(p>o.p)o.p=p};
  d.blk.forEach(function(b){var u=d.use[b.no]||0;b.comps.forEach(function(c){if(!c.x)put(c.n,c.s,c.u,c.mp,c.q*u)})});d.nae.forEach(function(i){if(!i.gov&&i.no==null&&i.mp>0&&!(i.lp>0))put(i.n,i.s,i.u,i.mp,i.q)});
  Object.keys(M).forEach(function(k){var o=M[k],h=udFind(o.n,o.s,o.u,1)[0];if(!h||!h.same||h.sc<.85||!(h.p>0))return;var r=o.p/h.p,w=(o.p-h.p)*o.q;if(r<1.5||w<30000)return;out.push({w:dk+' · '+h.bk+(h.src?' ('+h.src+')':''),m:o.n+' '+o.s,a:'내역 '+wonS(o.p)+'원/'+o.u+' (기준의 '+r.toFixed(1)+'배)',b:'기준 '+wonS(h.p)+'원 — '+(h.n+' '+h.s).trim(),won:w,sg:1,lv:r>=2||w>=1e6?'warn':'info'})})});out.sort(function(a,b){return b.won-a.won})}
/* 찾기 칸: 낱말이 모두 든 것 먼저('HFIX'만 쳐도 나옴), 적으면 비슷한 것도 */
var UD_TX=new WeakMap();
function udLook(q){var W=q.trim().split(/\s+/).map(udNz).filter(Boolean),L=[],see={};if(!W.length)return L;udAll().L.forEach(function(x,xi){var T=UD_TX.get(x.m);if(!T)UD_TX.set(x.m,T=x.m.map(function(r){return udNz(r[0]+' '+(r[1]||''))}));x.m.forEach(function(r,i){if(W.every(function(w){return T[i].indexOf(w)>=0}))L.push({n:r[0],s:r[1],u:r[2],p:r[3],src:r[4],bk:x.name,xi:xi,z:T[i].length})})});
  L=L.sort(function(a,b){return a.xi-b.xi||a.z-b.z}).slice(0,40);L.forEach(function(x){see[x.bk+x.n+x.s]=1});if(L.length<6)udFind(q,'','',12).forEach(function(x){if(!see[x.bk+x.n+x.s])L.push(x)});return L}
/* ---------- 단가·일위대가 자료 화면(더보기 › 자료) ---------- */
function udSheet(q0){closeSheet();var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);S.m3dClose=closeSheet;var q=q0||'';
  var draw=function(){var U=udAll(),L=U.L;ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('table')+'</span><div><b>단가·일위대가 자료</b><div class="mini">교육청 일위대가집·단가대비표 엑셀을 넣어 두면 단가를 찾고, 설계변경에서 새 품목 일위대가가 저절로 만들어져요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
    (L.length?'<div class="es-sec"><input type="search" id="udQ" placeholder="자재 찾기 — 예: HFIX 2.5, CD관 16, 감지기" value="'+esc(q)+'"><div id="udR" class="chg-sug"></div></div>':'')+
    '<div class="es-sec"><h4>넣어 둔 자료</h4>'+(L.length?L.map(function(x){return '<div class="ud-r"><div><b>'+esc(x.name)+'</b><div class="mini">자재 '+x.m.length.toLocaleString()+' · 노임 '+Object.keys(x.w).length+(x.wd?' ('+esc(x.wd)+')':'')+' · 일위대가 '+x.il.length+' · '+ymd(new Date(x.t))+'</div></div><button type="button" class="linkbtn" data-udx="'+esc(x.id)+'">지우기</button></div>'}).join(''):'<div class="mini">아직 없어요. 예: 도교육청이 해마다 내는 ‘건설공사 일위대가(전기·통신·소방)’ 엑셀, 최근 계약한 공사의 내역서 엑셀.</div>')+
    '<div class="g3 mk-act"><button type="button" class="primary" id="udAdd">엑셀 넣기</button></div><div class="mini">단가 자료는 이 기기와 내 구글 드라이브(동기화)에만 있어요. 새 자료를 넣으면 그것을 먼저 써요(4개까지).</div></div></div>';
    $('esX').addEventListener('click',closeSheet);$('udAdd').addEventListener('click',function(){pickFile('.xlsx,.xlsm',async function(F){if(await udAdd(F)){draw();toast('넣었어요. 이제 설계변경에서 새 품목을 넣을 때 단가를 여기서 찾아요.',4500)}},{many:true})});
    ov.querySelectorAll('[data-udx]').forEach(function(b){b.addEventListener('click',function(){var U=udAll(),i=U.L.findIndex(function(x){return x.id===b.dataset.udx});if(i<0)return;var x=U.L.splice(i,1)[0];udSave();draw();snack('‘'+x.name+'’을(를) 지웠어요.','되돌리기',function(){U.L.splice(i,0,x);udSave();draw()})})});
    var iq=$('udQ');if(iq){var f=function(){q=iq.value;var M=q.trim().length>1?udLook(q):[];$('udR').innerHTML=M.length?udList(M,'uc'):q.trim().length>1?'<div class="mini">찾지 못했어요. 품명이나 굵기를 다르게 써 보세요.</div>':'';$('udR').querySelectorAll('[data-uc]').forEach(function(b){b.addEventListener('click',async function(){var x=M[+b.dataset.uc];toast(await clipCopy([x.n,x.s,x.u,x.p].join('\t'))?'복사했어요 — 엑셀에 붙여 넣으면 품명·규격·단위·단가로 나뉘어요.':x.n+' '+wonS(x.p)+'원')})})};iq.addEventListener('input',f);if(q)f()}};
  ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});draw()}
