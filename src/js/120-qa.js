/* ===================== 내역 검토 엔진: 산출서·집계표·내역서·일위대가·단가대비표(xlsx)를 서로 맞춰 본다 ===================== */
/* 도면 인식과 달리 숫자끼리의 대조라 틀릴 일이 거의 없는 검토 — 산식 재계산, 산출→집계→내역 수량 흐름, 금액 산술, 할증률, 부속 짝, 단가 선택 */
function qNum(x){if(typeof x==='number')return x;if(x==null||x==='')return null;var v=parseFloat(String(x).replace(/,/g,''));return isNaN(v)?null:v}
function qEval(e){e=String(e==null?'':e).trim().replace(/[×xX]/g,'*').replace(/,/g,'');if(!e||e==='.')return null;if(!/^[0-9.+\-*/() ]+$/.test(e))return null;try{var v=Function('"use strict";return ('+e+')')();return isFinite(v)?v:null}catch(err){return null}}
function qK(nm,sp){return String(nm||'').replace(/\s+/g,'')+'|'+String(sp||'').replace(/\s+/g,'')}
function qS(r,i){var v=r&&r[i];return v==null?'':String(v)}
function qT(r,i){return qS(r,i).replace(/\s+/g,'')}
function qSec(r){/* 첫 칸만 있는 줄 = 구역 제목 */if(!r)return null;var a=qS(r,0).trim();if(!a)return null;for(var i=1;i<r.length;i++)if(r[i]!=null&&r[i]!=='')return null;return a}
/* ---------- 파일·시트 종류 알아보기 ---------- */
function qaClassify(sheets,fname){
  var out=[];
  sheets.forEach(function(sh){
    var R=sh.rows,nm=sh.name.trim(),role=null,h=-1;
    for(var i=0;i<Math.min(R.length,12);i++){var r=R[i]||[],a=qS(r,0).replace(/\s+/g,'');
      if(a==='회로명'&&/산출식/.test(qS(r,2).replace(/\s+/g,''))){role='san';h=i;break}
      if(a==='재료코드'&&/할증전/.test(qS(r,4))){role='jip';h=i;break}
      if(a==='품명'&&qT(r,1)==='규격'&&qT(r,2)==='단위'&&qT(r,3)==='산출식'&&/할증후/.test(qT(r,6))){role='fjip';h=i;break}
      if(a==='품명'&&qT(r,3)==='부위'&&/할증/.test(qT(r,8))){role='fsan';h=i;break}
      if(a==='품명'&&qT(r,1)==='규격'&&qT(r,2)==='단위'&&qT(r,3)==='수량'&&qT(r,4)==='재료비'&&/내역서/.test(nm)){role='nae';h=i;break}
    }
    if(!role&&nm==='합산자재')role='mat';
    if(!role&&/^일위대가(표)?$/.test(nm))role='ilwi';
    if(!role&&/단가대비표/.test(nm))role='dan';
    if(role)out.push({file:fname,sheet:sh.src||nm,role:role,h:h,rows:R,sem:sh.sem});
  });
  return out;
}
var QA_DISC=function(f){return /소방/.test(f)?'소방':/통신/.test(f)?'통신':/전기/.test(f)?'전기':'기타'};
/* 재료 할증률: 전기 1-6·소방 1-1-9(같음), 통신 1-1-6(케이블 옥내 7.5%·옥외 3%). 옥내 기준, 이름에 옥외·지중·가공이 있으면 낮은 값 */
function qaStdRate(nm,sp,tr){var s=String(nm)+' '+String(sp),out=/옥외|지중|가공/.test(s);
  if(tr==='통신'){if(/파상형|파형|ELP|폴리에틸렌\s*전선관|주름관/i.test(s))return 3;if(/트레이|TRAY|케이블랙|덕트|레이스웨이/i.test(s))return 5;if(/전선관/.test(s))return out?3:10;if(/조가선|지지선/.test(s))return 4;if(/점퍼/.test(s))return 5;if(/케이블|CABLE|전선|F-?CV|CVV|UTP|STP|FR-?[38]|HFIX|HFBT|동축|광섬유|GV/i.test(s))return out?3:7.5;return null}
  if(/파상형|ELP/.test(s))return 3;
  if(/트레이|랙|덕트|레이스웨이/.test(s))return 5;
  if(/CN\/?CV|22\.9|지중/.test(s))return 3;
  if(/케이블|F-?CV|CVV|제어용|UTP|광섬유|동축|HFCO|TFR|FR-?8|F-FR/i.test(s)&&!/HFIX/i.test(s))return out?3:5;
  if(/HFIX|절연전선|전선(?!관)|나동선|GV/i.test(s))return out?5:10;
  if(/전선관/.test(s))return out?5:10;
  return null}
/* 한 공종에 내역서가 둘 이상이면(전기소방·기계소방) 따로 본다 — 일위대가 번호(호표 1, 2 …)가 서로 겹치기 때문. 산출서만 든 파일은 이름이나 품목이 더 많이 맞는 쪽에 붙인다 */
function qaGrp(files){var G={},key=function(f){var o={};f.parts.forEach(function(p){if(p.role==='nae')p.rows.forEach(function(r,i){if(i>p.h&&r&&qNum(r[3])!=null){var k=sfKey(qS(r,0),qS(r,1))||qK(r[0],r[1]);o[k]=1}});else if(/^(san|jip|fsan|fjip)$/.test(p.role))p.rows.forEach(function(r,i){if(i<=p.h||!r)return;var q=p.role==='san'?[6,7]:p.role==='jip'?[1,2]:[0,1],k=sfKey(qS(r,q[0]),qS(r,q[1]))||qK(r[q[0]],r[q[1]]);o[k]=1})});return o};
  files.forEach(function(f){f.disc=f.d0=f.d0||f.disc;(G[f.d0]=G[f.d0]||[]).push(f)});Object.keys(G).forEach(function(g){var N=G[g].filter(function(f){return f.parts.some(function(p){return p.role==='nae'})&&f.parts.some(function(p){return p.role==='ilwi'})});if(N.length<2)return;var used={},sub=function(f,i){var t=f.name.replace(/\.[^.]+$/,''),s=/기계/.test(t)?'기계':/전기/.test(t)&&g!=='전기'?'전기':'';if(!s&&g==='소방'){var h=f.parts.filter(function(p){return p.role==='nae'})[0].rows.map(function(r){return qS(r,0)}).join(' ');s=/감지기|발신기|유도등|수신반/.test(h)?'전기':/소화|스프링클러|강관|펌프/.test(h)?'기계':''}if(!s||used[s])s=String(i+1);used[s]=1;return s};
    N.forEach(function(f,i){f.disc=g+' '+sub(f,i);f._k=key(f)});G[g].forEach(function(f){if(N.indexOf(f)>=0)return;var b=null,bs=-1,m=key(f);N.forEach(function(q){var s=0;Object.keys(m).forEach(function(k){if(q._k[k])s++});if(/기계/.test(f.name)&&/기계/.test(q.disc)||/전기/.test(f.name.replace(g,''))&&/전기/.test(q.disc))s+=1e4;if(s>bs){bs=s;b=q}});f.disc=b.disc});N.forEach(function(f){delete f._k})})}
function qaRun(files){qaGrp(files);
  var C=[];function chk(id,t,d,ref,lv){var c={id:id,t:t,d:d,ref:ref||[],lv:lv||'bad',items:[]};C.push(c);return c}
  var c1=chk('calc','산식 재계산','산출서에 적힌 산식(×가닥수·개소·할증)을 다시 계산해 적힌 수량과 다른 줄','',' bad');
  var c1p=chk('sanp','산출서 적요 ↔ 품목','한 줄 안에서 적요에 쓴 관 굵기(CD22C)와 실제로 넣은 품목(CD 16㎜)이 다른 줄 — 어느 쪽이 맞는지 도면으로 확인',[],'bad');
  var c2=chk('s2j','산출서 → 집계표','같은 품목의 산출서 합계와 집계표 수량(할증 전)이 다른 것',[],'bad');
  var c3=chk('j2n','집계표 → 내역서','집계표 최종 수량(할증 후)과 내역서 수량이 다른 것(관급자재 구역 제외)',[],'bad');
  var c4=chk('gov','설치 수량 ↔ 관급자재 수량','같은 품목을 설치하는 수량과 관급자재로 받는 수량이 다른 것',[],'warn');
  var c5=chk('amt','금액 산술','단가×수량 ≠ 금액, 재료비+노무비+경비 ≠ 합계인 줄',[],'bad');
  var c6=chk('rate','할증률','적용한 할증률이 표준품셈 1-6 기준과 다른 것(옥내·옥외 구분은 품명으로 추정 — 확인 필요)',['L:pum:1-6'],'warn');
  var c6b=chk('rate2','할증률(정보통신)','정보통신 표준품셈 1-1-6(옥내 통신선·케이블 7.5%, 전선관 10%, 트레이·덕트 5%, 옥외 3%)과 다른 것을 절·비율별로 묶은 것',['L:pumt:1-1-6'],'warn');c6b.seen={};
  var c7=chk('pair','부속 짝 맞춤','아웃렛박스와 커버처럼 같은 수여야 할 부속이 다른 구역',[],'warn');
  var c8=chk('price','단가 선택','단가대비표에서 적용단가가 조사된 가격 중 최저가보다 높은 자재(조달청 우선 등 이유가 있으면 정상)',[],'info');
  var D={};/* 분야별로 모은다 */
  files.forEach(function(F){F.parts.forEach(function(p){if(p.role==='mat')return;var d=D[F.disc]||(D[F.disc]={san:[],jip:[],nae:[],ilwi:[],dan:[],fsan:[],fjip:[]});/* 회로 목록(산식이 든 곳)은 시트에 붙어 있다 */var sh=p.role==='san'&&(F.all||[]).filter(function(q){return q.san&&q.rows===p.rows})[0];d[p.role].push({f:F.name,p:p,sn:sh&&sh.san})})});
  Object.keys(D).forEach(function(disc){
    var d=D[disc],S={},J={},N={},G={},where=function(x){return disc+' · '+x};
    /* --- 전기·통신 산출서 --- */
    /* '34.015.5' = '34.0+15.5'에서 +가 빠진 것. 숫자로 못 읽거나 뒤를 버려 그만큼 길이가 준다. 식은 회로 목록(sh.san)에 있고, 목록이 없는 서식은 줄의 산출식 칸에 */
    d.san.forEach(function(o){var R=o.p.rows||[],h=o.p.h+1,L=o.sn?o.sn.map(function(x){return [x.z||x.sec||'',x.nm||x.sp,x.ex,x.q,x.r+1]}):R.slice(h).map(function(r,i){r=r||[];return ['',qS(r,0)||qS(r,1),qS(r,2),qNum(r[3]),qR(r,h+i)]});L.forEach(function(x){var e=String(x[2]||''),dd=e.match(/\d+\.\d+\.\d+/);if(!dd||!/[+*()×]/.test(e))return;var d2=dd[0].match(/^(\d+\.\d)(\d+\.\d+)$/),dv=d2?qEval(sfEx(e.split(dd[0]).join(d2[1]+'+'+d2[2]))):null;c1.items.push({w:where(o.f+' '+x[4]+'행'),s:x[0],m:String(x[1]||'').trim(),a:'산식에 점이 두 번: '+dd[0]+(d2?' → '+d2[1]+'+'+d2[2]+'에서 +가 빠진 듯':''),b:'적힌 값 '+(x[3]!=null?+(+x[3]).toFixed(3):'없음')+(dv!=null&&x[3]!=null&&Math.abs(dv-x[3])>.05?' · 고치면 '+(+dv.toFixed(2)):'')})})});
    d.san.forEach(function(o){var R=o.p.rows,sec='';for(var i=o.p.h+1;i<R.length;i++){var r=R[i]||[],s=qSec(r);if(s){sec=s;continue}
      var nm=qS(r,6);if(!nm||/품\s*명/.test(nm))continue;var g=qNum(r[9])||1,tot=qNum(r[11]),v=qEval(r[10]),ml=v!=null&&tot!=null&&qS(r,10).match(/^(.+)\*\(?(\d+(?:\.\d+)?)\)?$/);/* '3+6+(2)*(2)'처럼 끝의 배수를 앞 전체에 곱한 표기 */if(ml&&Math.abs((qEval(ml[1])||0)*ml[2]*g-tot)<.06)v=tot/g;
      if(v!=null&&tot!=null&&Math.abs(v*g-tot)>Math.max(0.051,Math.abs(tot)*1e-6))c1.items.push({w:where(o.f+' '+qR(r,i)+'행'),s:sec,m:nm+' '+qS(r,7),a:'산식 '+qS(r,10)+(g!==1?' × '+g+'가닥':'')+' = '+(+(v*g).toFixed(3)),b:'적힌 합계 '+tot});
      var rm=/전선관/.test(nm)&&(qS(r,0)+' '+qS(r,1)).match(/(?:^|\s)(CD|HI|FL|FX|ELP|PE|ST|G)\s*-?\s*(\d{2,3})\s*C\b/i),ip=rm&&qS(r,7).match(/(\d{2,3})\s*(?:㎜|mm|C\b)/i);if(ip&&rm[2]!==ip[1])c1p.items.push({w:where(o.f+' '+qR(r,i)+'행'),s:sec,m:(qS(r,0)||qS(r,1)).trim(),a:'적요 '+rm[1].toUpperCase()+rm[2]+'C',b:'품목 '+qS(r,7)+(tot!=null?' · '+tot+' m':'')});
      var k=qK(nm,r[7]);S[k]=S[k]||{nm:nm,sp:r[7],q:0,rows:[]};S[k].q+=tot||0;if(S[k].rows.length<3)S[k].rows.push(qR(r,i))}});
    d.jip.forEach(function(o){var R=o.p.rows,sec='';for(var i=o.p.h+1;i<R.length;i++){var r=R[i]||[],s=qSec(r);if(s){sec=s;continue}if(qS(r,0)==='재료코드'||!qS(r,1))continue;
      var k=qK(r[1],r[2]),pre=qNum(r[4])||0,post=qNum(r[6])||0;J[k]=J[k]||{nm:r[1],sp:r[2],pre:0,post:0};J[k].pre+=pre;J[k].post+=post}});
    /* --- 소방 산출서·산출집계 --- */
    d.fsan.forEach(function(o){var R=o.p.rows,sec=o.p.sheet;for(var i=o.p.h+1;i<R.length;i++){var r=R[i]||[];if(qSec(r))continue;var nm=qS(r,0);if(!nm||/^\[/.test(nm))continue;
      var q=qNum(r[5]),n=qNum(r[6])||1,raw=qNum(r[7]),rate=qNum(r[8]),post=qNum(r[9]),v=qEval(r[4]);
      if(v!=null&&q!=null&&Math.abs(v-q)>0.051)c1.items.push({w:where(o.f+' '+sec+' '+qR(r,i)+'행'),s:sec,m:nm+' '+qS(r,1),a:'산출내용 '+qS(r,4)+' = '+(+v.toFixed(3)),b:'수량 '+q});
      if(q!=null&&raw!=null&&Math.abs(q*n-raw)>0.051)c1.items.push({w:where(o.f+' '+sec+' '+qR(r,i)+'행'),s:sec,m:nm+' '+qS(r,1),a:'수량 '+q+' × 개소 '+n+' = '+(+(q*n).toFixed(3)),b:'원수량 '+raw});
      if(raw!=null&&rate&&post!=null&&Math.abs(raw*rate/100-post)>0.051)c1.items.push({w:where(o.f+' '+sec+' '+qR(r,i)+'행'),s:sec,m:nm+' '+qS(r,1),a:'원수량 '+raw+' × '+rate+'% = '+(+(raw*rate/100).toFixed(3)),b:'할증후 '+post});
      if(rate&&rate>100){var sr=qaStdRate(nm,r[1]);if(sr!=null&&Math.abs(rate-100-sr)>0.5)c6.items.push({w:where(o.f+' '+sec+' '+qR(r,i)+'행'),s:sec,m:nm+' '+qS(r,1),a:'적용 '+(rate-100)+'%',b:'품셈 '+sr+'%'})}
      var k=qK(nm,r[1]);S[k]=S[k]||{nm:nm,sp:r[1],q:0,rows:[]};S[k].q+=post!=null?post:(raw||0)}});
    d.fjip.forEach(function(o){var R=o.p.rows,sec=o.p.sheet;for(var i=o.p.h+1;i<R.length;i++){var r=R[i]||[];var nm=qS(r,0);if(!nm||qSec(r))continue;
      var v=qEval(r[3]),q=qNum(r[4]),rate=qNum(r[5]),post=qNum(r[6]);
      if(v!=null&&q!=null&&Math.abs(v-q)>0.051)c1.items.push({w:where(o.f+' '+sec+' '+qR(r,i)+'행'),s:sec,m:nm+' '+qS(r,1),a:'산출식 = '+(+v.toFixed(3)),b:'수량 '+q});
      if(q!=null&&rate&&post!=null&&Math.abs(q*rate/100-post)>0.051)c1.items.push({w:where(o.f+' '+sec+' '+qR(r,i)+'행'),s:sec,m:nm+' '+qS(r,1),a:'수량 '+q+' × '+rate+'% = '+(+(q*rate/100).toFixed(3)),b:'할증후 '+post});
      var k=qK(nm,r[1]);J[k]=J[k]||{nm:nm,sp:r[1],pre:0,post:0};J[k].pre+=q||0;J[k].post+=post!=null?post:(q||0);
      /* 박스·커버 짝(구역별) */
      G[sec]=G[sec]||{};if(/아웃렛박스|아우트렛박스/.test(nm)){var t=/커버/.test(nm+r[1])?'cover':'box',sz=(String(r[1]).match(/(8각|4각|스위치)/)||[''])[0];G[sec][t+sz]=(G[sec][t+sz]||0)+(q||0)}}});
    /* 전기·통신 산출서의 박스·커버 짝 */
    d.san.forEach(function(o){var R=o.p.rows,sec='';for(var i=o.p.h+1;i<R.length;i++){var r=R[i]||[],s=qSec(r);if(s){sec=s;continue}var nm=qS(r,6);if(!/아웃렛박스|아우트렛박스/.test(nm))continue;
      var t=/커버/.test(nm)?'cover':'box',sz=(String(r[7]).match(/(8각|4각|스위치)/)||[''])[0];G[sec]=G[sec]||{};G[sec][t+sz]=(G[sec][t+sz]||0)+(qNum(r[11])||0)}});
    Object.keys(G).forEach(function(sec){var g=G[sec];['8각','4각','스위치',''].forEach(function(sz){var b=g['box'+sz]||0,c=g['cover'+sz]||0;if((b||c)&&Math.abs(b-c)>0.01)c7.items.push({w:where(sec),s:sec,m:'아웃렛박스 '+(sz||''),a:'박스 '+b,b:'커버 '+c})})});
    /* 산출서 → 집계표 */
    var ks={};Object.keys(S).forEach(function(k){ks[k]=1});Object.keys(J).forEach(function(k){ks[k]=1});
    if(Object.keys(S).length&&Object.keys(J).length)Object.keys(ks).forEach(function(k){var s=S[k],j=J[k],a=s?s.q:0,b=j?(d.fjip.length?j.post:j.pre):0;
      if(Math.abs(a-b)>Math.max(0.05,Math.abs(b)*0.001))c2.items.push({w:where(s&&s.rows.length?'산출서 '+s.rows.join(',')+'행':'집계표'),m:(s||j).nm+' '+((s||j).sp||''),a:'산출서 '+(+a.toFixed(2)),b:'집계표 '+(+b.toFixed(2))})});
    /* --- 내역서 --- */
    d.nae.forEach(function(o){var R=o.p.rows,hd=R[o.p.h]||[],ci=-1,sec='',gov=false;
      for(var j=0;j<hd.length;j++)if(/공종코드/.test(qS(hd,j)))ci=j;
      for(var i=o.p.h+2;i<R.length;i++){var r=R[i]||[],q=qNum(r[3]),nm=qS(r,0).trim();
        if(nm&&q==null&&(r[3]==null||r[3]==='')){var code=ci>=0?qS(r,ci):'';if(!/합\s*계|소\s*계/.test(nm)){sec=nm;gov=/관급/.test(nm+' '+qS(r,1))||(/^0102/.test(code)&&!/^소방/.test(disc))}continue}
        if(!nm||q==null)continue;
        var u=[qNum(r[4])||0,qNum(r[6])||0,qNum(r[8])||0,qNum(r[10])||0],a=[qNum(r[5])||0,qNum(r[7])||0,qNum(r[9])||0,qNum(r[11])||0],lab=['재료비','노무비','경비','합계'];
        for(var t=0;t<4;t++){if(Math.abs(u[t]*q-a[t])>Math.max(t===3?3.01:1.01,Math.abs(a[t])*1e-6)&&Math.abs(Math.floor(u[t]*q)-a[t])>1&&Math.abs(u[t]*q/100-a[t])>1)c5.items.push({w:where(o.f+' '+qR(r,i)+'행'),s:sec,m:nm+' '+qS(r,1),a:lab[t]+' 단가 '+u[t].toLocaleString()+' × '+q,b:'금액 '+a[t].toLocaleString()})}
        if(!(r[5]==null&&r[7]==null&&r[9]==null)&&Math.abs(a[0]+a[1]+a[2]-a[3])>2)c5.items.push({w:where(o.f+' '+qR(r,i)+'행'),s:sec,m:nm+' '+qS(r,1),a:'재료+노무+경비 '+(a[0]+a[1]+a[2]).toLocaleString(),b:'합계 '+a[3].toLocaleString()});
        var k=qK(nm,r[1]);N[k]=N[k]||{nm:nm,sp:r[1],q:0,g:0};if(gov||/관급/.test(sec))N[k].g+=q;else N[k].q+=q}});
    if(Object.keys(J).length&&Object.keys(N).length)Object.keys(J).forEach(function(k){var j=J[k],n=N[k]||{q:0},a=j.post,p0=j.pre,b=n.q,tol=function(x){return Math.max(1,x*0.005)};
      if(Math.abs(a-b)>tol(a)&&Math.abs(p0-b)>tol(p0)&&!(n.g&&!b))c3.items.push({w:where('집계표↔내역서'),m:j.nm+' '+(j.sp||''),a:'집계표 '+(+a.toFixed(2))+(Math.abs(a-p0)>0.01?' (할증 전 '+(+p0.toFixed(2))+')':''),b:'내역서 '+(+b.toFixed(2))})});
    Object.keys(N).forEach(function(k){var n=N[k];if(n.g&&n.q&&Math.abs(n.g-n.q)>0.01)c4.items.push({w:where('내역서'),m:n.nm+' '+(n.sp||''),a:'설치 '+n.q,b:'관급 '+n.g})});
    /* --- 일위대가 할증(전기·통신 형식: 같은 자재가 1과 0.x로 두 줄) --- */
    d.ilwi.forEach(function(o){var R=o.p.rows,hd=null;for(var i=0;i<R.length;i++){var r=R[i]||[],a=qS(r,0);
      if(/호표\s*\d+|일위\s*\d+호/.test(a)){hd={t:a,i:qR(r,i)-1,m:{}};continue}
      if(!hd||!a)continue;var q=qNum(r[3]);if(q==null)continue;var k=qK(a,r[1]);
      if(hd.m[k]==null){hd.m[k]=q}else if(hd.m[k]===1&&q>0&&q<1){var used=Math.round(q*1000)/10,tel=/통신\s*\d+-\d+/.test(hd.t),sr=tel?null:qaStdRate(hd.t+' '+a,r[1]),st2=tel?qaStdRate(a,r[1]+(/옥외|지중|가공/.test(hd.t)?' 옥외':''),'통신'):null;if(tel&&st2!=null&&Math.abs(used-st2)>.05){var ref=(hd.t.match(/통신\s*(\d+-\d+(?:-\d+)?)/)||['',''])[1],gk=ref+'|'+used;if(!c6b.seen[gk]){c6b.seen[gk]={w:where('정보통신 표준품셈 '+ref),m:'',a:'적용 '+used+'%',b:'',n:0,ex:[]};c6b.items.push(c6b.seen[gk])}var G2=c6b.seen[gk];G2.n++;if(G2.ex.length<3)G2.ex.push(a+' '+qS(r,1));G2.m=G2.ex.join(', ')+(G2.n>3?' 외 '+(G2.n-3):'');G2.b='품셈 '+st2+'% · '+G2.n+'개 항목'}if(sr!=null&&Math.abs(used-sr)>0.5)c6.items.push({w:where(o.f+' 일위대가 '+(hd.i+1)+'행'),m:hd.t.replace(/\s+/g,' ').slice(0,60),a:'적용 '+used+'%',b:'품셈 '+sr+'%'})}}});
    /* --- 단가대비표: 적용단가 vs 최저가 --- */
    d.dan.forEach(function(o){var R=o.p.rows,hi=-1,sc=[],ac=-1,ni=1;for(var i=0;i<Math.min(8,R.length);i++){var r0=R[i]||[];for(var j=0;j<r0.length;j++){var t=qT(r0,j);if(t==='적용단가'&&ac<0){ac=j;hi=i}}if(hi>=0)break}
      if(ac<0)return;for(var j2=0;j2<ac;j2++){if(/조달|물가|유통|거래|조사|견적|가격정보|시중/.test(qT(R[hi],j2)))sc.push(j2)}if(sc.length<2)return;
      for(var i0=0;i0<hi;i0++){var rr=R[i0]||[];for(var j3=0;j3<rr.length;j3++)if(qT(rr,j3)==='품명')ni=j3}
      for(var i=hi+1;i<R.length;i++){var r=R[i]||[],nm=qS(r,ni);if(!nm)continue;
      var src=sc.map(function(j){return qNum(r[j])}).filter(function(v){return v>0}),ap=qNum(r[ac]);
      if(src.length>=2&&ap>0){var mn=Math.min.apply(0,src);if(ap>mn*1.0001)c8.items.push({w:where(o.f+' '+qR(r,i)+'행'),m:nm+' '+qS(r,ni+1),a:'적용 '+ap.toLocaleString(),b:'최저 '+mn.toLocaleString()+' ('+src.length+'곳 조사)'})}}});
  });
  return C;
}
/* ---------- 내역 검토 화면 ---------- */
var QA_LV={bad:['#c92a2a','불일치'],warn:['#e67700','확인 필요'],info:['#1c7ed6','참고']};
async function qaAddFiles(list){
  S.qaFiles=S.qaFiles||[];
  for(var i=0;i<list.length;i++){var f=list[i];
    if(!isXl(f.name)){toast(f.name+': 엑셀이나 PDF만 읽어요.',5000);continue}
    setStatus('읽는 중… '+f.name);await sleep0();
    try{var sh=await boqSheets(await f.arrayBuffer()),parts=qaClassify(sh,f.name);
      S.qaFiles=S.qaFiles.filter(function(x){return x.name!==f.name});
      var disc=QA_DISC(f.name);if(disc==='기타'){var txt=sh.slice(0,4).map(function(x){return (x.top||x.rows).slice(0,8).map(function(r){return (r||[]).join(' ')}).join(' ')+' '+x.name}).join(' ');disc=/소방/.test(txt)?'소방':/통신/.test(txt)?'통신':/전기/.test(txt)?'전기':'기타'}
      S.qaFiles.push({name:f.name,disc:disc,parts:parts,size:f.size,all:sh});
    }catch(e){toast(f.name+'을(를) 읽지 못했어요: '+e.message,5000)}}
  setStatus('');S.qaRes=S.qaFiles.length?qaRun(S.qaFiles):null;renderQA();
}
function renderQA(){
  var box=$('v-qa');if(!box)return;var F=S.qaFiles||[],R=S.qaRes,h='';
  var roleNm={san:'산출서',jip:'집계표',nae:'내역서',ilwi:'일위대가',dan:'단가대비표',fsan:'수량산출서',fjip:'수량산출집계',mat:'자재 합계표'};
  h+='<div class="card"><h2>내역 검토</h2><div class="mini">수량산출서·집계표·내역서(일위대가·단가대비표 포함)를 전기·통신·소방 구분 없이 한꺼번에 넣으세요. 스캔한 PDF 내역서도 글자를 읽어 엑셀 모양으로 바꿔 넣어요. 숫자끼리 맞춰 보는 검토라 <b>도면 인식보다 훨씬 정확</b>해요. 파일은 이 기기 안에서만 읽어요.</div>'+
    '<label class="btn primary" style="margin-top:10px;width:100%;box-sizing:border-box;cursor:pointer">내역 파일 고르기(엑셀·PDF, 여러 개)<input type="file" id="qaIn" accept=".xlsx,.xlsm,.xls,.pdf" multiple hidden></label>';
  if(F.length)h+='<div class="qa-files">'+F.map(function(f){var rs={};f.parts.forEach(function(p){rs[roleNm[p.role]]=(rs[roleNm[p.role]]||0)+1});
    return '<div class="qa-file"><span class="qa-disc">'+esc(f.disc)+'</span><div><b>'+esc(f.name)+'</b><div class="mini">'+(Object.keys(rs).length?Object.keys(rs).map(function(k){return k+(rs[k]>1?' '+rs[k]:'')}).join(' · '):'<span style="color:#c92a2a">알아본 시트 없음</span>')+'</div></div><button type="button" data-qx="'+esc(f.name)+'" aria-label="빼기">✕</button></div>'}).join('')+'</div>';
  /* 산출서를 같이 받는 것이 보통이다: 없으면 무엇을 못 보는지 한 줄로 */if(F.length&&F.some(function(f){return f.parts.some(function(p){return p.role==='nae'})})&&!F.some(function(f){return f.parts.some(function(p){return /^(san|jip|fsan|fjip)$/.test(p.role)})}))h+='<div class="mini" style="margin-top:8px">산출서는 아직 없어요. 같이 넣으면 산출서 → 내역서 수량과 도면 회로별 길이까지 맞춰 봐요(내역서만으로도 금액·단가·도면 수량은 봐요).</div>';
  h+='</div>'+bfCard(F);
  if(R){
    h+='<div class="qa-tiles">'+R.map(function(c){var n=c.items.length,col=n?QA_LV[c.lv.trim()][0]:'#2b8a3e';return '<a href="#qa-'+c.id+'" class="qa-tile" style="--c:'+col+'"><b>'+n+'</b><span>'+esc(c.t)+'</span></a>'}).join('')+'</div>';
    h+='<div class="g3" style="margin:8px 0"><button type="button" id="qaCopy">전체 결과 복사(엑셀용)</button><button type="button" id="qaClr">파일 모두 빼기</button></div>';
    R.forEach(function(c){var n=c.items.length,lv=QA_LV[c.lv.trim()];
      h+='<details class="card qa-chk" id="qa-'+c.id+'"'+(n&&n<=30?' open':'')+'><summary><span class="qa-dot" style="background:'+(n?lv[0]:'#2b8a3e')+'"></span><b>'+esc(c.t)+'</b> <span class="mini">'+(n?n+'건 · '+lv[1]:'문제 없음')+'</span></summary><div class="mini" style="margin:4px 0 8px">'+esc(c.d)+'</div>'+(c.ref.length?'<div class="chips">'+c.ref.map(refChip).join('')+'</div>':'')+
        (n?'<div class="qa-list">'+c.items.slice(0,300).map(function(x){return '<div class="qa-it"><div><b>'+esc(x.m)+'</b></div><div class="qa-ab"><span>'+esc(x.a)+'</span><span>'+esc(x.b)+'</span></div><div class="mini">'+esc(x.w)+(x.s?' · '+esc(x.s):'')+'</div></div>'}).join('')+(n>300?'<div class="mini">… 외 '+(n-300)+'건(복사로 전부 받기)</div>':'')+'</div>':'')+'</details>'});
    h+='<div class="card mini">이 검토가 할 수 있는 것과 없는 것: 숫자 산술·수량 흐름·할증·짝 맞춤은 기계적으로 정확합니다. 다만 같은 품목이 다른 이름으로 적히면 "불일치"로 보일 수 있고(예: 철거품 표기), 할증의 옥내·옥외 구분은 품명으로 추정합니다. 도면 수량과의 대조는 도면 보기의 전등 자동 집계·CAD 블록 수량에서 합니다.</div>';
  }else if(!F.length){
    h+='<div class="card"><h2>이렇게 검토해요</h2><ol class="mini" style="padding-left:18px;line-height:1.7"><li><b>산식 재계산</b> — 산출서의 산식×가닥수·개소·할증을 다시 계산</li><li><b>산출서 → 집계표 → 내역서</b> — 같은 품목 수량이 단계마다 그대로 넘어갔는지</li><li><b>설치 ↔ 관급자재</b> — 설치 수량과 관급자재 수량이 같은지</li><li><b>금액 산술</b> — 단가×수량, 재료비+노무비+경비</li><li><b>할증률</b> — 표준품셈 1-6(전선 옥내 10%, 케이블 옥내 5% 등)</li><li><b>부속 짝</b> — 아웃렛박스와 커버 수</li><li><b>단가 선택</b> — 단가대비표에서 최저가보다 높게 적용한 자재</li></ol></div>';
  }
  box.innerHTML=h;
  $('qaIn').addEventListener('change',function(e){qaAddFiles([].slice.call(e.target.files||[]));e.target.value=''});
  box.querySelectorAll('[data-qx]').forEach(function(b){b.addEventListener('click',function(){S.qaFiles=S.qaFiles.filter(function(x){return x.name!==b.dataset.qx});S.qaRes=S.qaFiles.length?qaRun(S.qaFiles):null;renderQA()})});
  var cp=$('qaCopy');if(cp)cp.addEventListener('click',function(){var L=[['검토','구분','품목','값1','값2','위치','구역']];R.forEach(function(c){c.items.forEach(function(x){L.push([c.t,QA_LV[c.lv.trim()][1],x.m,x.a,x.b,x.w,x.s||''])})});copyText(L.map(function(r){return r.join('\t')}).join('\n'))});
  var cl=$('qaClr');if(cl)cl.addEventListener('click',function(){var d0=docRev();S.qaOff=d0&&d0.r?d0.r.id:null;S.qaFiles=[];S.qaRes=null;renderQA()});
  box.querySelectorAll('.qa-tile').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var el=document.querySelector(a.getAttribute('href'));if(el){el.open=true;el.scrollIntoView({behavior:'smooth',block:'start'})}})});
  bindStudy(box);
}

