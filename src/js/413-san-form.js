/* ===================== v12.27 산출서 서식이 달라도(sf*) =====================
   설계사무소마다 산출서 모양이 다르다. 셋을 더 읽어 앱이 쓰는 모양(산출서 san·집계표 jip, 120 qaClassify)으로 옮긴다.
   ① 가로표: 회로명 | 산출근거(규격 · 산식) | 산출계 | 전선관 HI 16 | HI 28 | 전선 HFIX 2.5㎟ … 재료마다 칸이 하나씩(품명 줄 · 규격 줄 · 상세 줄 세 줄 머리)
   ② 목록별산출서: 산출목록 | 산출수식 | 수식계 | 코드 | 명칭 | 규격 | 단위 | 단위수식 | 단위계 | 계
   ③ 산출집계: 코드 | 명칭 | 규격 | 단위 | 지급(계 · 할증 · 소계) | 구역마다 한 칸
   옮긴 시트에는 san = [{pn 분전반, ck 회로, sec 구역, nm 이름, sp 규격 글, ex 산식, q 길이, r 줄, it:[{n,s,u,q,g}]}]을 붙인다 — 도면에서 잰 회로와 견줄 때 쓴다(507).
   ①의 재료 이름은 머리줄의 약호(HI 16·F-CV 4C)뿐이라 내역의 품명과 글자가 다르다 → sh.sem=1, 규격 이름(sfKey)으로 맞춘다 */
var SF_PIPE={HI:'경질비닐 전선관',CD:'합성수지제 가요전선관',ST:'강제전선관',G:'강제전선관',ELP:'파상형 폴리에틸렌 전선관',PE:'폴리에틸렌 전선관',FLEX:'1종 금속제 가요전선관',FX:'1종 금속제 가요전선관',E:'나사없는 전선관'};
function sfT(v){return v==null?'':String(v).replace(/\s*[\r\n]+\s*/g,' ').replace(/\s+/g,' ').trim()}
/* 머리줄 약호 → 품명·규격·단위. nk = 케이블 종류를 칸에 안 적음(그 줄의 규격 글에서 읽는다) */
var SF_KD=/(HFIX|HIV|F-?GV|F-?CVV-?S?|F-?CV|FR-?CV|F-?FR-?\d|FR-?\d|ACF|UTP|STP|H?FBT|HF-?CO|CVV|GV|IV)/i;
function sfKd(s){var m=String(s).match(SF_KD);return m?m[1].toUpperCase().replace(/^FBT$/,'HFBT'):''}
function sfMat(g,s,d){var t=(s+' '+d).trim(),m;if(!s&&!d)return null;if(m=s.toUpperCase().match(/^(HI|CD|ST|G|ELP|PE|FLEX|FX|E)\s*-?\s*(\d{2,3})\s*(?:C|MM|㎜)?$/))return {n:SF_PIPE[m[1]],s:(/^(FLEX|FX)$/.test(m[1])?'FX':m[1]==='G'?'ST':m[1])+' '+m[2]+' mm'+(d?' ('+d+')':''),u:'M',old:/철거/.test(g+d)?1:0};
  if(/트레이|TRAY/i.test(g)&&(m=s.match(/W?\s*(\d{3,4})\s*[X×*\s]\s*H?\s*(\d{2,3})/i)))return {n:g,s:'W'+m[1]+'×H'+m[2],u:/커버|COVER|엘보|ELBOW|TEE|티/i.test(g)?'EA':'M'};
  var kd=sfKd(t),z=t.match(/(\d+(?:\.\d+)?)\s*㎟/)||(kd||/케이블/.test(g))&&t.match(/(\d+(?:\.\d+)?)\s*-\s*\d{1,2}\s*C/),c=t.match(/(\d{1,2})\s*C(?![A-Z])/);
  if(kd&&(z||c||kd==='UTP')||z&&/케이블|전선(?!관)/.test(g)&&!/단자|러그|접속|헤드/.test(g))return {k:kd,nk:!kd,x:(/옥외/.test(g+d)?' 옥외':'')+(/재사용/.test(g+t)?' 재사용':/철거/.test(g+t)?' 철거':''),n:'',s:(c?c[1]+'C ':'')+(z?z[1]+'㎟':sfT(s)),u:'M'};
  return {n:sfT((g&&!/^["〃″]+$/.test(g)?g+' ':'')+s),s:d,u:/덕트|DUCT|레이스웨이/i.test(g+s)?'M':'EA'}}
function sfNm(m,sp){if(m.n)return m.n+(m.old?' 철거':'');var k=m.k||sfKd(sp)||'F-CV';return (/ACF/.test(k)?'ACF 케이블':/^(HFIX|HIV|F?-?GV|IV)$/.test(k)?k+' 전선':k+' 케이블')+m.x}
/* 견줄 때 쓰는 규격 이름: 전선관·전선·트레이는 507 lnKy, 박스·풀박스는 여기. 모르는 것은 '' */
function sfKey(n,s){var k=lnKy(n,s),t=fdNz(n+' '+s).toUpperCase(),m;if(k)return k.t+' '+lnNk(k.k);if(/철거|재사용/.test(t))return '';if(/풀\s*박스|PULL\s*BOX/.test(t)&&(m=t.match(/(\d{3})\s*[X×*]\s*(\d{3})\s*[X×*]\s*(\d{2,3})/)))return 'pull '+m[1]+'×'+m[2]+'×'+m[3];
  if(/UTP/.test(t)&&(m=t.match(/(?:CAT\.?|UTP)\s*\.?\s*(5E|6A|6E|6|7)/)))return 'cab UTP '+m[1].replace('6E','6');if(/FBT/.test(t)&&(m=t.match(/(\d{1,2})\s*C/)))return 'cab HFBT '+m[1]+'C';return ''}
/* 산식 → 계산할 수 있는 글자로 */
function sfEx(s){return sfT(s).replace(/[ⓐ-ⓩⒶ-Ⓩ①-⑳]/g,'').replace(/[xX×]/g,'*').replace(/\s/g,'')}
var SF_HN=['회로명','규격','산출식','산출계','','재료코드','품명','규격','단위','배수','산식','합계'];
function sfMk(a,r){a._r=r+1;return a}
/* ① 가로표 */
function sfWide(sh){var R=sh.rows,h=-1,i,c,qc=-1;for(i=0;i<Math.min(8,R.length)&&h<0;i++)if(R[i]&&qT(R[i],0)==='회로명'&&/^산출(근거|내역|식)/.test(qT(R[i],1))){for(c=2;c<5&&qc<0;c++)if(/^산출?계|^계$|^길이$/.test(qT(R[i],c)))qc=c;/* '산출계'를 안 적은 표: 재료 칸 바로 앞 */if(qc<0)for(c=2;c<6&&qc<0;c++)if(qT(R[i],c)&&!/^산출|규격/.test(qT(R[i],c)))qc=c-1;if(qc>=2)h=i}if(h<0)return null;
  /* 머리 아래 줄: 첫 칸이 비고 재료 칸에 글자만 있는 줄 */var hd=1;while(hd<4&&R[h+hd]&&!qT(R[h+hd],0)&&!qT(R[h+hd],1)&&(R[h+hd]||[]).some(function(v,j){return j>qc&&v!=null&&typeof v!=='number'&&String(v).trim()}))hd++;if(hd<2)return null;
  var W=0;for(i=h;i<h+hd;i++)W=Math.max(W,R[i].length);var M=[],g='';for(c=qc+1;c<W;c++){var a=sfT(R[h][c]),s=sfT((R[h+1]||[])[c]),d=hd>2?sfT((R[h+2]||[])[c]):'';if(a&&!/^["〃″'“”]+$/.test(a))g=a;M[c]=sfMat(g,s,d)}
  /* 칸 수: 회로명 | 규격 | 산식 | 산출계  또는  회로명(규격) | 산식 | 산출계 */var two=qc===2,num=function(v){return typeof v==='string'&&/[+*()]/.test(v)?null:qNum(v)},ru=[],rn=0,ti='';for(i=0;i<h;i++)if(sfT(R[i]&&R[i][0])){ti=sfT(R[i][0]).replace(/^공사명\s*:\s*/,'');break}var N={src:sh.name,name:sh.name,rows:[[ti||sh.name],SF_HN],sem:1,san:[]},sec='',pn='',ck='',last='',CKR=/^\(?([A-Z]{1,3}\d{1,3}(?:[-,~]\d+)*)\)?(?=\s|$|[가-힣(])/;
  for(i=h+hd;i<R.length;i++){var r=R[i];if(!r)continue;var n=sfT(r[0]).replace(/^[*※○●▶]+\s*/,''),b=sfT(r[1]),ex=two?b:sfT(r[2]),q=num(r[qc]),any=M.some(function(m,k){return m&&num(r[k])});if(!any&&q==null){if(n&&!b&&!sfT(r[2])){if(qT(r,0)==='회로명')continue;var pk=fdKey(n.replace(/\s*\(.*$/,'')),cm=n.match(CKR);if(/^[A-Z]{1,4}-[A-Z]*\d*([-.][A-Z\d]+)?$/.test(pk)){pn=pk;ck=''}else if(cm)ck=cm[1];else{sec=n;ck='';if(/층|동$|간선/.test(n))pn=''}last=n}continue}
    /* 합계 줄: '계'라고 적었거나, 칸마다 위에서 더해 온 수와 같은 줄 */if(/^[*\[(]*(소|합|총|누)?계[\])]*$/.test(n.replace(/\s/g,''))||rn&&!b&&!sfT(r[2])&&M.every(function(m,k){var v=m&&num(r[k])||0;return !m||Math.abs(v-(ru[k]||0))<=Math.max(.06,v*.002)}))continue;M.forEach(function(m,k){var v=m&&num(r[k]);if(v)ru[k]=(ru[k]||0)+v});rn++;
    var sp=two?n:b,cn=n.match(CKR);if(cn&&!two){ck=cn[1];last=n}else if(n&&!two){last=n;if(/[▶→↔]/.test(n))ck=''}var o={pn:pn,ck:ck,sec:sec,nm:last,sp:sp,ex:ex,q:q||0,r:i,it:[]},f=0;
    M.forEach(function(m,k){var v=m&&num(r[k]);if(!v)return;var w=q?v/q:0,gn=w>=1&&Math.abs(w-Math.round(w))<.004?Math.round(w):0,nm=sfNm(m,sp);o.it.push({n:nm,s:m.s,u:m.u,q:v,g:gn||1});N.rows.push(sfMk([f?'':last||n||' ',f?'':sp,f?'':ex,f?null:q,'','',nm,m.s,m.u,gn||1,!f&&gn?sfEx(ex):'',v],i));f=1});
    /* 재료 칸이 비어도 산식은 본다 */if(!f&&q)N.rows.push(sfMk([last||n||' ',sp,ex,q,'','','','','',1,'',q],i));N.san.push(o)}
  return N.san.length?N:null}
/* ② 목록별산출서 ③ 산출집계 */
function sfZ(s){return String(s||'').replace(/[▣■\[\]#\s]/g,'')}
/* '공사명::1-1.전기공사::1-1-5.전열설비공사::1층 전열' → [공종, 구역] */
function sfPath(s){var P=s.split('::'),k=P.length-1;while(k>0&&!/공사|설비$|구매|관급/.test(P[k]))k--;return [P[k].trim(),P.slice(k+1).join(' ').trim()]}
function sfList(sh){var R=sh.rows,h=-1,C={},i,c,lab=function(r){return Array.from(r||[],function(v){return v==null?'':String(v).replace(/\s+/g,'')})},isH=function(T){return T.indexOf('명칭')>=0&&T.indexOf('규격')>0&&T.indexOf('단위')>0&&(T.indexOf('산출수식')>=0||T.indexOf('지급')>=0)};for(i=0;i<Math.min(10,R.length)&&h<0;i++){var T=lab(R[i]);if(isH(T)){h=i;T.forEach(function(t,k){if(t&&C[t]==null)C[t]=k})}}if(h<0)return null;
  var li=C['산출수식']!=null,N={src:sh.name,name:sh.name,rows:[],san:[]},sec='',zn='',pn='',r,nm,q;
  if(li){if(C['계']==null)return null;N.rows=[[sh.name],SF_HN];for(i=0;i<R.length;i++){r=R[i];if(!r)continue;nm=sfT(r[C['명칭']]);var mk=sfT(r[C['산출목록']]);q=qNum(r[C['계']]);if(/::/.test(mk)){var pa=sfPath(mk);if(pa[0]!==sec){sec=pa[0];N.rows.push(sfMk([sec],i))}if(pa[1])zn=pa[1];continue}if(i<=h||/^명칭$/.test(nm.replace(/\s/g,'')))continue;
      /* 산식이 길면 다음 줄(목록 칸이 빈 줄)의 산출수식 칸에 이어 적는다 → 앞줄에 더한다 */var ex2=sfT(r[C['산출수식']]),q2=qNum(r[C['수식계']]),L0=N.san[N.san.length-1];if(!mk&&ex2&&q2&&L0&&L0.pn===pn&&L0.r<i){L0.ex+=(/[+*\/-]$/.test(L0.ex)||/^[+*\/-]/.test(ex2)?'':'+')+ex2;L0.q=Math.round((L0.q+q2)*1e4)/1e4}
      if(!nm){if(mk&&q==null&&!sfT(r[C['산출수식']])){if(/▣/.test(mk))zn=mk.replace(/▣/g,'').trim();else if(/\[/.test(mk))pn=mk.replace(/[#\[\]]/g,'').trim()}continue}if(q==null)continue;
      var L=N.san[N.san.length-1];if(mk||!L||L.pn!==pn)N.san.push(L={pn:pn,ck:'',sec:sec,z:sfZ(zn),nm:mk,sp:mk,ex:sfT(r[C['산출수식']]),q:qNum(r[C['수식계']])||0,r:i,it:[]});var u=sfT(r[C['단위']]),s1=sfT(r[C['규격']]);L.it.push({n:nm,s:s1,u:u,q:q,g:qNum(r[C['단위계']])||1});var y=sfMk([mk,'','',null,'',sfT(r[C['코드']]),nm,s1,u,1,'',q],i);y._z=sec+'|'+sfZ(zn);N.rows.push(y)}return N.san.length?N:null}
  /* 지급 아래 줄: 계 · 할증 · 소계, 그 오른쪽은 구역마다 한 칸(이름이 세 줄에 걸침) */var g0=C['지급'],S={};for(i=h+1;i<h+3;i++)(R[i]||[]).forEach(function(v,k){var t=v==null?'':String(v).replace(/\s+/g,'');if(k>=g0&&k<g0+5&&t&&S[t]==null)S[t]=k});var qc=S['계'],sc=S['소계'];if(qc==null)return null;N.rows=[[sh.name],['재료코드','품명','규격','단위','할증전수량','할증률','할증후수량']];N.zn={};var n=0,ZC=[];
  for(i=0;i<R.length;i++){r=R[i];if(!r)continue;nm=sfT(r[C['명칭']]);if(/::/.test(nm)){var s2=sfPath(nm)[0];if(s2!==sec){sec=s2;N.rows.push(sfMk([sec],i))}continue}if(isH(lab(r))){ZC=[];for(c=Math.max(qc,sc||0)+1;c<Math.max(r.length,(R[i+1]||[]).length,(R[i+2]||[]).length);c++)ZC[c]=sfZ([r].concat([1,2].map(function(k){var q=R[i+k]||[];return sfT(q[C['명칭']])?[]:q})).map(function(q){return q[c]==null||typeof q[c]==='number'?'':q[c]}).join(''));continue}
    if(i<=h||!nm||!sfT(r[C['단위']]))continue;q=qNum(r[qc]);if(q==null)continue;n++;s1=sfT(r[C['규격']]);var qs=sc!=null&&qNum(r[sc])!=null?qNum(r[sc]):q;N.rows.push(sfMk([sfT(r[C['코드']])||'-',nm,s1,sfT(r[C['단위']]),qs,null,q],i));ZC.forEach(function(z,k){var v=qNum(r[k]);if(!z||!v)return;var o=N.zn[sec+'|'+z]||(N.zn[sec+'|'+z]={});o[nm+'|'+s1]=(o[nm+'|'+s1]||0)+v})}return n?N:null}
/* 같은 모양의 방은 하나만 산출하고 집계에서 곱한다(단위교실 ×24): 구역마다 집계 ÷ 산출이 한 가지 정수면 그 배수를 산출서 줄에 곱한다. mul = {구역:배수} */
function sfMul(O){var J=O.filter(function(s){return s.zn})[0];if(!J)return;O.forEach(function(s){if(!s.san||s.sem)return;var A={};s.rows.forEach(function(r){if(!r._z)return;var o=A[r._z]||(A[r._z]={}),k=r[6]+'|'+r[7];o[k]=(o[k]||0)+r[11]});s.mul={};Object.keys(A).forEach(function(z){/* 집계의 구역 이름은 열 글자쯤에서 잘리고 끝에 (24)처럼 곱을 적기도 한다 */var zk=J.zn[z]?z:Object.keys(J.zn).filter(function(k){var a=k.replace(/\(\d+\)$/,'');return a===z||a.length-a.indexOf('|')>5&&z.indexOf(a)===0})[0],o=J.zn[zk],V={},ex=+((zk||'').match(/\((\d+)\)$/)||[0,0])[1];if(!o)return;if(ex>1){s.mul[z]=ex;return}var n=0;Object.keys(A[z]).forEach(function(k){if(!o[k])return;n++;var m=o[k]/A[z][k],w=Math.round(m);if(w>=2&&Math.abs(m-w)<.02*w)V[w]=(V[w]||0)+1});var b=Object.keys(V).sort(function(x,y){return V[y]-V[x]})[0];if(b&&V[b]>n*.6)s.mul[z]=+b});
    if(!Object.keys(s.mul).length)return;s.rows.forEach(function(r){var m=s.mul[r._z];if(m){r[9]=m;r[11]*=m}});s.san.forEach(function(o){var m=s.mul[o.sec+'|'+o.z];if(m)o.m=m})})}
/* ④ 산출 프로그램 양식: 회로명 | 산출명칭 | 산출식 | 물량 | 비고 | 재료코드 | 품명 | 규격 | 단위 | 가닥수 | 산출식 | 합계 | … | 도면명. 줄은 그대로 두고(검산은 480이 한다) 회로 줄(san)만 뽑아 붙인다.
   구역은 '전기공사 전열 설비공사 1F[1EA]' 줄에서: 1F + 전열 → '1층전열'. 'LN-본관 => LN-3'은 간선('A ∼ B'). [3EA]면 세 번 */
function sfProg(sh){var R=sh.rows,h=-1,C={},i,san=[],sec='',zn='',pn='',ck='',nm='',mu=1,L=null,tt=function(r,k){return C[k]==null||!r?'':sfT(r[C[k]])};if(sh.san||!R)return;for(i=0;i<Math.min(12,R.length)&&h<0;i++){var T=Array.from(R[i]||[],function(v){return v==null?'':String(v).replace(/\s+/g,'')});if(T[0]==='회로명'&&T[1]==='산출명칭'&&T.indexOf('품명')>3&&T.indexOf('가닥수')>6&&T.indexOf('합계')>7){h=i;C={ck:0,sp:1,ex:2,q:T.indexOf('물량'),n:T.indexOf('품명'),s:T.indexOf('규격'),u:T.indexOf('단위'),g:T.indexOf('가닥수'),x:T.lastIndexOf('산출식'),t:T.indexOf('합계')}}}if(h<0)return;
  for(i=0;i<R.length;i++){var r=R[i];if(!r||!r.length)continue;var a=sfT(r[0]),m;if(m=a.match(/공사\s+(.+?)\s*\[\s*(\d+)\s*EA\s*\]\s*$/)){var w=m[1].match(/^(.*?설비공사|.*?공사|\S+)\s+(.+)$/)||[0,m[1],m[1]],f=w[2].replace(/\s/g,''),sj=w[1].replace(/\s|설비공사|공사/g,''),k=f.match(/^(지하|B)?(\d{1,2})(?:F|층)$/i);sec=w[1].replace(/\s+/g,'');zn=(k?(k[1]?'지하':'')+k[2]+'층':/^(PIT|옥상|옥탑|지붕)/.test(f)?f.replace(/층$/,'')+'층':'')+(k||/^(PIT|옥상|옥탑|지붕)/.test(f)?sj:f.replace(/설비공사|설비/g,''));mu=+m[2]||1;pn=ck=nm='';L=null;continue}
    if(a.replace(/\s/g,'')==='회로명')continue;if(/^\/?\s*>>/.test(a)){L=null;continue}var sp=tt(r,'sp'),n=tt(r,'n'),q=qNum(r[C.q]);
    if(a){nm=a;L=null;var ar=a.split(/\s*=+>\s*/);if(ar.length===2&&ar[0]&&ar[1]&&!sp){pn=ar[0]+' ∼ '+ar[1];ck=''}else{ck=/^[A-Z]{1,4}-?\d{0,3}[A-Z]?$/.test(a)?a:'';if(!ck&&!sp)pn=/^[A-Z]{1,4}-/.test(a)?a:/∼/.test(pn)&&/[가-힣]{2}/.test(a)&&!/^(수직|수평|노출|매입|천장|천정)/.test(a)?''/* 간선 줄 뒤의 '화재수신반연동'은 새 제목이다 */:pn}}
    if(sp){L={pn:pn,ck:ck,sec:sec,z:zn,nm:nm,sp:sp,ex:tt(r,'ex'),q:0,r:i,it:[]};if(mu>1)L.m=mu;if(q)L.n0=q;/* '수직' 줄은 오르내림: 다른 양식의 ⓟ 표시로 */if(/수직/.test(sp)&&!/[ⓟ↑]/.test(L.ex))L.ex=L.ex.replace(/(^|\+)\s*(?=\d)/g,'$1ⓟ')}if(!n||!L)continue;var v=qNum(r[C.t]),g=qNum(r[C.g])||1,u=tt(r,'u');if(!v)continue;
    if(!L.it.length){san.push(L);if(/^m$/i.test(u)){L.q=Math.round(v/g*1e3)/1e3;var x=tt(r,'x');if(/[(*]/.test(x))L.ex=x}else L.q=q||v}L.it.push({n:n,s:tt(r,'s'),u:u,q:v*mu,g:g})}
  if(san.length)sh.san=san}
function sfSheet(sh){if(sh.san||!sh.rows||sh.rows.length<3)return null;return sfWide(sh)||sfList(sh)}
/* 산출서에 적힌 회로 줄 모두(파일을 넘어) */
function sfAll(){var o=[];(S.qaFiles||[]).forEach(function(f){(f.all||[]).forEach(function(sh){(sh.san||[]).forEach(function(x){o.push(x)})})});return o}
