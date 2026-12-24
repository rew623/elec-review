/* ===== v11.3 설계변경 자유 편집: 품셈에서 인공 바로 넣기(pm*) · 품목 바꾸기(호표 찾기 ilwiOf) · 변경 목록 붙여넣기(chgPaste) · 도면 수량을 설계변경에(cxToChg) ===== */
var PM_BK=[['pum','전기'],['pumm','설비·소방'],['pumg','공통'],['puma','건축'],['pumu','유지']];
function pmNz(s){return String(s==null?'':s).normalize('NFKC').replace(/[\s\u3000]+/g,'').toLowerCase()}
/* 절 찾기: 이름에 든 낱말 > 본문 */
function pmFind(q,trade){if(!KEC)return [];var W=String(q||'').split(/[\s,()·\/×*]+/).map(pmNz).filter(function(w){return w.length>1&&!/^[\d.]+(mm|㎜|㎟|w|a|v|c|회로)?$/.test(w)}),nq=pmNz(q),num=(String(q).trim().match(/^(\d{1,2}-\d{1,2}(?:-\d{1,2})?)$/)||[])[1],o=[];if(!W.length&&!num)return [];
  var SY={등기구:['등기구','led'],led:['led등기구'],배관:['전선관'],전선관:['합성수지전선관','전선관'],케이블:['케이블'],hfix:['옥내배선'],감지기:['감지기'],콘센트:['배선기구'],스위치:['배선기구'],'f-gv':['접지선'],접지용전선:['접지선매설','접지공사'],cctv:['cctv','감시']};W=W.concat([].concat.apply([],W.map(function(w){for(var k in SY)if(w.indexOf(k)>=0)return SY[k];return []})));
  W=W.filter(function(w,i){return W.indexOf(w)===i});var P=KEC._pm||(KEC._pm=KEC.c.map(function(e){var m=e.pum&&e.n.match(/^L:(pum[mgau]?):(.+)$/);return m?{e:e,m:m}:null}).filter(Boolean)),wt={};W.forEach(function(w){var c=P.filter(function(x){return x.e.L.indexOf(w)>=0}).length;wt[w]=Math.max(.5,Math.log((P.length+1)/(c+1))/2.4)});
  P.forEach(function(x){var e=x.e,m=x.m,v=0;if(num){if(m[2]===num)v=100;else return}else{W.forEach(function(w){var n=e.L.split(w).length-1;if(e.T.indexOf(w)>=0)v+=(4+Math.min(4,w.length/2))*wt[w];if(n)v+=(1+Math.min(3,n/2))*wt[w]});if(e.L.indexOf(nq)>=0)v+=3}
    if(!v)return;if(!/\d\.\d/.test(e.b)&&!/일당\)/.test(e.b))v*=.3;if(m[1]==='pum')v*=trade==='소방'?1:1.35;if(m[1]==='pumm'&&trade==='소방')v*=1.4;if(/^1-/.test(m[2]))v*=.4;o.push({k:m[1],n:m[2],t:e.t.replace(/\s*\(.*$/,''),e:e,v:v})});
  o.sort(function(a,b){return b.v-a.v});return o.slice(0,12)}
/* 직종 이름(표 머리·적용직종) */
var PM_JOB=/(내선전공|외선전공|저압케이블전공|고압케이블전공|특고압케이블전공|특별고압케이블전공|송전전공|배전전공|플랜트전공|변전전공|계장공|철도신호공|통신관련기사|통신관련산업기사|통신내선공|통신설비공|통신외선공|통신케이블공|무선안테나공|광케이블설치사|H\/W시험사|S\/W시험사|전기공사기사|전기공사산업기사|보통인부|특별인부|작업반장|배관공|기계설비공|용접공|비계공|도장공|조적공|미장공|방수공|콘크리트공|철근공|형틀목공|철공|보온공|건축목공|석공|덕트공|위생공|전공)/g;
function pmParse(e){if(e._pm)return e._pm;var b=e.b,ix=b.search(/【해설】|\[주\]/),tb=ix>0?b.slice(0,ix):b,note=ix>0?b.slice(ix):'',day=/일당\)/.test(tb),J=[],crew=[],one=(tb.match(/적용\s*직종\s*[:：]\s*([가-힣]+)/)||[])[1]||'';
  tb=tb.replace(/([가-힣](?: [가-힣]){2,4})(?=\s|\(|$)/gm,function(x){var y=x.replace(/ /g,'');return y.match(PM_JOB)&&y.match(PM_JOB)[0]===y?y+' '.repeat(x.length-y.length):x});tb.split('\n').some(function(l){var m=l.match(PM_JOB);if(m&&!/적용\s*직종/.test(l)&&(m.length>1||!/\d/.test(l))){J=m;return true}});
  var jl=tb.split('\n').filter(function(l){return J.length>1&&J.every(function(j){return l.indexOf(j)>=0})})[0]||'',jx=J.map(function(j){return jl.indexOf(j)+j.length/2});
  /* '일당' 표: 표마다 작업조(직종·인원) */
  if(day){var cu=null;tb.split('\n').forEach(function(l,i){if(/일당\)/.test(l)){cu=null;return}var m=l.match(/((?:[가-힣]\s*){2,8})\s인\s+(\d+(?:\.\d+)?)/);if(!m)return;var n=m[1].replace(/\s+/g,'');if(!cu||cu.c.some(function(x){return x[0]===n})){if(cu)cu.nx=i;cu={a:i,c:[]};crew.push(cu)}cu.c.push([n,+m[2]]);cu.z=i});
    crew.forEach(function(k){k.e=k.nx==null?1e9:k.c.length>1?k.z+(k.z-k.a)/(k.c.length-1)/2:(k.z+k.nx)/2})}
  var F=[],sec=e.n.split(':')[2],seen={},add=function(v,t){v=Math.round(v*1e4)/1e4;t=t.replace(/^[①-⑳㉑-㉟\s.·,→\-]+/,'').replace(/\s+/g,' ').trim();if(v>0&&v!==1&&v<5&&!seen[v+t]){seen[v+t]=1;F.push([v,t])}};
  if(e.n.indexOf('L:pum:')===0&&PQF[sec])PQF[sec].forEach(function(f){if(!/^\d+개$/.test(f[1]))add(f[0],f[1])});
  else note.replace(/\n\s+/g,' ').split(/[①-⑳㉑-㉟\n]|[-–] /).forEach(function(l){var r2=/([^,;.]{0,34}?)([+\-−]?\s?\d{1,3}(?:\.\d+)?)\s*%(\s*(?:를|을)?\s*(?:가산|할증|증|까지 가산|감)?)/g,y;while((y=r2.exec(l))){var v=parseFloat(y[2].replace(/\s/g,'').replace('−','-')),up=/가산|할증|증/.test(y[3]),dn=/감/.test(y[3])||v<0;if(/공구손료|경장비|재료비|잡재료|기계경비|손료/.test(y[1]))continue;add(up?1+v/100:dn?1-Math.abs(v)/100:v/100,(y[1]+' '+y[2].trim()+'%'+(y[3]||'')).trim())}});
  return e._pm={tb:tb,note:note,day:day,jobs:J,one:one,crew:crew,jx:jx,F:F.slice(0,16)}}
/* 표를 누를 수 있는 숫자로: 값마다 직종(머리줄 차례·자리)과 줄 이름을 붙인다 */
function pmTable(e){var P=pmParse(e),last='',prev='',b0=0;return P.tb.split('\n').map(function(l,li){if(!li)return null;if(/일당\)/.test(l))b0=li;var bi=P.day?P.crew.findIndex(function(k){return k.a>b0&&li<=k.e}):0;if(!l.trim())return '';var lab=(l.match(/^\s*([^\d\n]*?[^\s\d\-])(?=\s{2,}|\s+[\d\-]|$)/)||[])[1]||'';if(lab&&!/^[〃″"]/.test(lab.trim())&&/[가-힣A-Z]{2}/.test(lab))last=lab.trim();
    var toks=[],re=/\d+(?:,\d{3})*(?:\.\d+)?|\.\d+|(?:^|\s)-(?=\s|$)/g,m;while((m=re.exec(l)))toks.push({s:m[0],i:m.index,d:/^\s*-$/.test(m[0])});
    var val=toks.filter(function(t){var bf=l.slice(0,t.i),af=l.slice(t.i+t.s.length);if(t.d)return true;if((bf.match(/\(/g)||[]).length>(bf.match(/\)/g)||[]).length||P.day&&/[가-힣]\s*인\s+$/.test(bf)&&/((?:[가-힣]\s*){2,8})\s인\s+$/.test(bf))return false;return (P.day||/\./.test(t.s))&&!/^\s*(㎜|mm|㎟|m㎡|㎡|kV|kW|kVA|V\b|A\b|W\b|ｍ|m\b|C\b|톤|ton|%|-\s*\d*C|[×x～~]|이하|이상|초과|미만)/.test(af)&&!/[×x～~]\s*$/.test(bf)}),n=val.length,h='',p=0,p0=-1,nj=P.jobs.length;
    val.forEach(function(t,j){if(t.d)return;var v=parseFloat(t.s.replace(/,/g,''));if(!P.day&&(v>=60||v<=0)||P.day&&(j<n-1||v<1))return;var ji=0;if(nj>1){if(n===nj)ji=j;else if(n>nj)ji=99;else{var c=t.i+t.s.length/2,bd=1e9;P.jx.forEach(function(x,q){if(Math.abs(x-c)<bd){bd=Math.abs(x-c);ji=q}})}}
      if(p0<0){p0=t.i;var own=l.slice(0,p0).replace(/\s-(?=\s|$)/g,' ').replace(/\s+/g,' ').trim();if(/^[〃″]/.test(own))own=last+own.slice(1);own=own.replace(/[〃″]/g,'').replace(/\s+/g,' ').trim();if(!/[가-힣]{2}|[\dA-Z]/.test(own.replace(/이하|이상|초과/g,'')))own=(prev+' '+own).trim();t.lab=own.slice(-48);val._l=t.lab}
      h+=esc(l.slice(p,t.i))+'<button type="button" class="pm-n" data-pn="'+v+'" data-pj="'+(P.day?bi:ji)+'" data-pl="'+esc(val._l)+'">'+esc(t.s)+'</button>';p=t.i+t.s.length});
    if(p0<0&&/[가-힣]{2}|\d/.test(l))prev=l.replace(/[〃″]/g,last).replace(/\s+/g,' ').trim();return h+esc(l.slice(p))}).filter(function(x){return x!=null}).join('\n')}
/* 표에서 누른 값 → 인공 줄(일당 표는 작업조 인원 ÷ 하루 시공량) */
function pmPick(e,v,j,label){var P=pmParse(e),bk=PM_BK.filter(function(b){return e.n.indexOf('L:'+b[0]+':')===0})[0],ref=(bk?bk[1]:'')+' '+e.n.split(':')[2];
  if(P.day){var c=(P.crew[Math.max(0,j)]||{c:[]}).c;if(c.length)return c.map(function(c){return {n:c[0],v:Math.round(c[1]/v*1e4)/1e4,ref:ref,lab:label+' (일당 '+v+', '+c[1]+'인)'}})}
  return [{n:P.one||P.jobs[j]||P.jobs[0]||'내선전공',v:v,ref:ref,lab:label,chk:!P.one&&!P.jobs[j]}]}
/* 이름·규격만으로 품셈 표값 찾기(pumOf) → 인공 줄 */
function pmAuto(n,s){var o=null;try{o=pumOf(n||'',s||'','')}catch(x){}if(!o)return null;var R={E:'내선전공',C:'저압케이블전공',B:'보통인부'};return {sec:o.sec,lab:o.lab,want:o.want||[],n:o.n||1,L:Object.keys(o.base).map(function(k){return {n:R[k]||k,v:o.base[k],ref:'전기 '+o.sec,lab:o.lab}})}}
/* 품목의 호표: 비고의 호표 번호 → 이름+규격 */
function ilwiOf(C,it){var L=C.ilwi||[],no=qxNo(it.note),b=null;if(no!=null)b=L.filter(function(x){return +x.no===no})[0];if(b)return b;var k=pmNz(it.n+it.s),l=(C.lib||[]).filter(function(x){return pmNz(x.n+x.s)===k})[0],n2=l&&(qxNo(l.no)||parseInt(l.no,10));if(n2)b=L.filter(function(x){return +x.no===n2})[0];return b||L.filter(function(x){return pmNz(x.t)===k})[0]||L.filter(function(x){return pmNz(x.t).indexOf(k)===0})[0]||null}
/* 엑셀에서 복사한 변경 목록: 품명·규격·단위·수량(·재료비·노무비·경비 또는 단가) */
function chgPaste(C,ri,txt,g){var rows=chgRows(C,ri).filter(function(r){return !g||r.it.g===g}),U=/^(개|개소|EA|ea|m|M|ｍ|㎡|m2|㎥|m3|식|본|조|대|면|매|장|회|kg|KG|㎏|ton|톤|set|SET|SETS|구|등|인|L|ℓ|롤|통|병|회로|극|세트|가닥|경간|기|주|갑)$/;
  return String(txt||'').split(/\r?\n/).map(function(l){if(!l.trim())return null;var c=(/\t/.test(l)?l.split('\t'):l.trim().split(/\s{2,}|\s*\|\s*/)).map(function(x){return x.trim()});if(/^품\s*명$/.test(c[0])||/^(합|소)\s*계$/.test(c[0]))return null;
    var isN=function(x){return /^[\-+]?[\d,]+(\.\d+)?$/.test(x||'')},ui=c.length>=4&&isN(c[3])&&c[2]&&!isN(c[2])&&c[2].length<9?2:c.findIndex(function(x,i){return i>0&&U.test(x)}),nums=function(a){return a.map(function(x){return /^[\-+]?[\d,]+(\.\d+)?$/.test(x)?parseFloat(x.replace(/,/g,'')):null})},N,n=c[0],s='',u='';
    if(ui>0){s=c.slice(1,ui).filter(Boolean).join(' ');u=c[ui];N=nums(c.slice(ui+1)).filter(function(v){return v!=null})}else{var qi=c.findIndex(function(x,i){return i>0&&/^[\-+]?[\d,]+(\.\d+)?$/.test(x)});if(qi<0)return {n:n,s:c.slice(1).join(' '),u:'',err:'수량이 없어요'};s=c.slice(1,qi).join(' ');N=nums(c.slice(qi)).filter(function(v){return v!=null})}
    if(!N.length)return {n:n,s:s,u:u,err:'수량이 없어요'};var o={n:n,s:s,u:u,q:N[0]},k=pmNz(n+s),H=rows.filter(function(r){return pmNz(r.it.n+r.it.s)===k});
    if(H.length>1&&H.filter(function(r){return r.q1>0}).length===1)H=H.filter(function(r){return r.q1>0});if(H.length===1){o.r=H[0];o.k='qty';return o}if(H.length>1){o.err='같은 품목이 '+H.length+'곳 — 공종을 고르고 넣어 주세요';return o}
    var P=N.slice(1);if(P.length>=3){o.mp=P[0];o.lp=P[1];o.ep=P[2]}else if(P.length){o.mp=P[0];o.lp=P[1]||0;o.ep=0}
    if(o.mp==null){var x=(C.lib||[]).concat(C.base.items).filter(function(y){return pmNz(y.n+y.s)===k})[0];if(x){o.mp=+x.mp||0;o.lp=+x.lp||0;o.ep=+x.ep||0;o.u=o.u||x.u;o.k='con'}else{o.k='new';o.need=1;o.mp=o.lp=o.ep=0}}else o.k='new';return o}).filter(Boolean)}
/* 도면에서 센 수량이 내역과 다른 것 → 설계변경 변경 수량 */
async function cxToChg(M){var p=curProj();if(!p){toast('먼저 홈에서 이 도면의 사업을 열어 주세요.');return}var C=chgOf(p);if(!C.base){toast('설계변경의 기준 내역서를 먼저 골라 주세요 — 고른 뒤 여기서 다시 눌러 주세요.',5000);openChg(p);return}
  var i=C.rounds.length-1,R=C.rounds[i];if(!R||R.st==='done'){var n=C.rounds.length+1;R={id:pid(),no:n,title:n+'회 설계변경',date:ymd(),reason:'',items:{},add:[],st:'draft',rate:(C.rounds[n-2]||{}).rate||100};C.rounds.push(R);i=n-1}
  var rows=chgRows(C,i),old=JSON.stringify(R.items),ok=0,no=[],seen={};M.R.forEach(function(x){if(!x.b||!x.d||seen[x.b.k])return;seen[x.b.k]=1;var k=pmNz(x.b.n+(x.b.s||'')),H=rows.filter(function(r){return !r.isNew&&pmNz(r.it.n+r.it.s)===k});if(!H.length){no.push(x.b.n);return}
    /* 여러 공종에 나뉜 품목은 차이만큼 가장 많은 곳에서 더하거나 뺀다 */H.sort(function(a,b){return b.q1-a.q1});var v=Math.round((H[0].q1+x.d)*1000)/1000;if(v<0){no.push(x.b.n);return}R.items[H[0].id]=v;ok++});
  if(!ok){toast('기준 내역서에서 같은 품목을 찾지 못했어요. 이 도면의 내역서를 설계변경 기준으로 골랐는지 확인해 주세요.',5000);return}
  await PDB.save(S.projs);openChg(p,i,{only:true});setTimeout(function(){snack(ok+'개 품목의 변경 수량을 도면에서 센 수량으로 맞췄어요.'+(no.length?' (못 찾은 것 '+no.length+'개)':''),'되돌리기',function(){R.items=JSON.parse(old);PDB.save(S.projs);openChg(p,i)})},300)}
