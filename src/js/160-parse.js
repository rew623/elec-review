/* ===== 도면 분석기: 글자(좌표 포함)만 사용, 브라우저 안에서 동작 ===== */
var STD_AT=[10,15,16,20,25,30,32,40,50,60,63,75,80,100,125,150,160,175,200,225,250,300,315,350,400,500,600,630,700,800,1000,1200,1250,1600,2000,2500,3200,4000];
/* 구리·XLPE(90℃)·공기 중 30℃ 허용전류(A) — KS C IEC 60364-5-52 표 B.52.12(LS전선·대한전선·KBI코스모링크 카탈로그 세 곳이 같은 값). E 다심·F 단심(3상 삼각), E2·F2 = 단상(부하 2선). 기본값이며 설정에서 고칠 수 있다.
   v12.13까지는 단상 값을 3상에 썼다(4C 95㎟ 352 → 298 A) → amNew가 저장된 옛 기본값을 바꾼다 */
var AMP_E={1.5:23,2.5:32,4:42,6:54,10:75,16:100,25:127,35:158,50:192,70:246,95:298,120:346,150:399,185:456,240:538,300:621};
var AMP_F={25:135,35:169,50:207,70:268,95:328,120:383,150:444,185:510,240:607,300:703};
var AMP_E2={1.5:26,2.5:36,4:49,6:63,10:86,16:115,25:149,35:185,50:225,70:289,95:352,120:410,150:473,185:542,240:641,300:741};
var AMP_F2={25:161,35:200,50:242,70:310,95:377,120:437,150:504,185:575,240:679,300:783};
/* 완성품 바깥지름(mm) — 0.6/1kV CV·F-CV, GV(F-GV), HFIX. 제조사 카탈로그 값(547 자재 치수와 같게). 설정에서 고친다. */
var OD_DEF={
 CV1:{2.5:6.7,4:7.2,6:7.8,10:9.4,16:10,25:12,35:13,50:14.5,70:16,95:18.5,120:20,150:22,185:24,240:27,300:30},
 CV2:{2.5:12,4:13,6:14,10:17,16:18.5,25:22,35:24,50:27,70:31,95:35,120:38},
 CV3:{2.5:12.5,4:13.5,6:14.5,10:18,16:19.5,25:23,35:25,50:29,70:33,95:37,120:41,150:46,185:50,240:57},
 CV4:{2.5:13.5,4:14.5,6:16,10:20,16:22,25:26,35:28,50:32,70:36,95:42,120:46,150:51,185:56,240:63},
 GV:{2.5:7,4:8,6:8.5,10:9.5,16:10,25:12,35:13,50:14.5,70:16,95:18.5,120:20,150:22,185:25,240:28},
 HFIX:{1.5:3.3,2.5:4,4:4.6,6:5.2,10:6.6,16:8,25:10.1,35:11.3}
};
function odDefault(){return JSON.parse(JSON.stringify(OD_DEF))}
/* v12.13 전의 기본값이 저장돼 있으면 새 값으로(고친 칸은 그대로) */
var OD_OLD=[{CV1:{16:10.5,25:12.5,35:13.5,50:15.5,70:17.5,95:20,120:21.5,150:24,185:26.5,240:30,300:33},CV4:{4:14,6:15,25:24,35:26.5,70:35,120:44,150:49}},
{CV1:{2.5:7,4:7.5,6:8,10:9,16:10,25:12,35:13,50:14.5,70:16,95:18,120:20,150:22,185:24,240:27,300:30},CV2:{2.5:11,4:12,6:13,10:15,16:17,25:20,35:22,50:25.5,70:29},CV3:{2.5:11.5,4:12.5,6:14,10:16,16:18.5,25:22,35:25,50:28,70:32,95:36,120:40},CV4:{2.5:12.5,4:14.5,6:15.5,10:17.5,16:20,25:24.5,35:27,50:31,70:35.5,95:40,120:45,150:49.5},GV:{2.5:4,4:4.6,6:5.2,10:6.7,16:7.8,25:9.7,35:11,50:13,70:15,95:17,120:19,150:21,185:23.5,240:26.5},HFIX:{1.5:3.3,2.5:3.9,4:4.5,6:5.1,10:6.5,16:7.6,25:9.5,35:10.9}}];
function odNew(o){Object.keys(OD_DEF).forEach(function(k){var t=o[k]||(o[k]={});Object.keys(OD_DEF[k]).forEach(function(z){if(t[z]==null||OD_OLD.some(function(O){return O[k]&&+t[z]===O[k][z]}))t[z]=OD_DEF[k][z]})});return o}
/* 한 줄(배관 1개)에 들어가는 전선 목록: [{kind,size,n}] */
function cableSet(c){
  if(!c||!c.size)return [];
  var out=[];
  if(c.wire)out.push({kind:/GV/.test(c.type)?'GV':'HFIX',size:c.size,n:c.lines||1});
  else out.push({kind:c.core===1?'CV1':'CV'+Math.min(4,Math.max(2,c.core)),size:c.size,n:c.lines||1});
  if(c.pe)out.push({kind:c.peType||'GV',size:c.pe,n:1});
  return out;
}
function odOf(tbl,kind,size){var t=tbl&&tbl[kind];return t&&t[size]!=null?parseFloat(t[size]):null}
function amDefault(){return JSON.parse(JSON.stringify({E:AMP_E,F:AMP_F,E2:AMP_E2,F2:AMP_F2}))}
function amNew(a){var d=amDefault();if(!a||!a.E)return d;if(a.E2)return a;/* 옛 표: 고치지 않은 칸은 새 값으로 */[['E','E2'],['F','F2']].forEach(function(q){Object.keys(a[q[0]]||{}).forEach(function(z){var v=+a[q[0]][z];if(v>0&&v!==d[q[1]][z])d[q[0]][z]=v})});return d}
/* 부하가 흐르는 선 수: 2심이거나 단심 2가닥이면 단상, 나머지는 3상으로 */
function ampPh(core,lines){return core===2||core===1&&lines===2?2:3}
function iz(size,core,tbl,lines){
  var q=ampPh(core,lines)===2?'2':'',t=(core===1?tbl['F'+q]:tbl['E'+q])||{},v=t[size];
  if(v==null&&core===1)v=(tbl['E'+q]||{})[size];
  return v==null?null:v;
}
/* KEC 142.3.2 보호도체 최소 단면적(구리): S≤16 → S, 16<S≤35 → 16, S>35 → S/2 */
function peMin(S){return S<=16?S:(S<=35?16:S/2)}
function panelKey(s){
  return String(s||'').toUpperCase().replace(/\(.*?\)/g,'').replace(/PNL/g,'').replace(/\s+/g,'').replace(/[,.;:]+$/,'');
}
function isNum(t){return /^\d{1,3}$/.test(t)}
/* ---- 표제란 번호 (오른쪽 아래) ---- */

/* v5.4 도면 읽기 넓히기: 돌려 저장한 PDF(/Rotate)·글자 하나씩 쪼개진 표제란·두 자리 도면번호(E-08)도 읽음 */
function normItems(items,vp){if(!vp||!vp.rotation)return items;var H=vp.height;return items.map(function(it){var q=vp.convertToViewportPoint(it.transform[4],it.transform[5]),t=it.transform.slice();t[4]=q[0];t[5]=H-q[1];return {str:it.str,transform:t,width:it.width,height:it.height}})}
function txtLines(items,w,h){var kx=1190.55/w,ky=841.89/h,G=[];items.forEach(function(it){var t=it.str||'';if(!t.trim())return;var z=Math.hypot(it.transform[2],it.transform[3])||Math.hypot(it.transform[0],it.transform[1])||5;G.push({t:t,x:it.transform[4]*kx,y:it.transform[5]*ky,z:z*ky,w:(it.width||t.length*z*0.6)*kx})});
  G.sort(function(a,b){return b.y-a.y||a.x-b.x});var L=[];G.forEach(function(g){var l=null;for(var i=L.length-1;i>=0&&i>=L.length-6;i--){if(Math.abs(L[i].y-g.y)<Math.max(1.2,0.45*Math.min(L[i].z,g.z))){l=L[i];break}}if(!l){l={y:g.y,z:g.z,g:[]};L.push(l)}l.g.push(g)});
  return L.map(function(l){l.g.sort(function(a,b){return a.x-b.x});var t='',px=null;l.g.forEach(function(g){if(px!=null){var gap=g.x-px;t+=gap>Math.max(1.5,1.1*g.z)?'  ':gap>0.35*g.z&&/[A-Za-z0-9]$/.test(t)&&/^[A-Za-z0-9]/.test(g.t)?'':''}t+=g.t;px=g.x+g.w});return {t:t.replace(/[ \t]{3,}/g,'  '),x:l.g[0].x,x2:px,y:l.y,z:l.z}})}
function findSheetNo2(items,w,h){var best=null;txtLines(items,w,h).forEach(function(l){if(l.x2<820||l.y>230)return;var c=l.t.replace(/\s+/g,''),m=c.match(/(?:^|[^A-Z])E-(\d{1,4})(?!\d)(?![-–]\d{2})/)/* '서울E-2-503호'는 설계사 등록번호 */;if(m&&(!best||l.y<best.y))best={no:parseInt(m[1],10),y:l.y}});return best?best.no:0}
var TB_SKIP=/기\s*사\s*[:(（]|기술사|기사\s*\(|:\s*[가-힣]{2,4}\s*$|성\s*명|주식회사|\(주\)|DESIGN|ENGINEER|CHECKED|APPROVED|DRAWN|PROJECT|DRAWING|SCALE|DATE|NUMBER|축\s*척|날\s*짜|설\s*계|감\s*리|검\s*토|승\s*인|도면번호|작성|교육(지원)?청|^E\s*-/i;
/* '전 기 공 사 시 방 서'처럼 한 글자씩 띄어 쓴 제목은 붙인다 */
function jamT(t){return String(t||'').replace(/(^|\s)((?:[가-힣]\s){2,}[가-힣])(?=$|[\s\-–(·])/g,function(m,a,b){return a+b.replace(/\s/g,'')})}
function cleanTitle(t){return jamT(String(t||'').replace(/DRAWING\s*NO\.?|DRAWING\s*TITLE|SCALE\s*.*$|A[1-4]\s*:\s*1\s*\/.*$|도로경계선/gi,' ').replace(/^[\s\d.\-]+(?=[가-힣A-Za-z])/,'').replace(/\s{2,}/g,' ').trim())}
function blockTitle2(items,w,h){var best=null;txtLines(items,w,h).forEach(function(l){if(l.x<820||l.y>420)return;var c=l.t.replace(/\s+/g,'');if(c.replace(/[^가-힣]/g,'').length<3||TB_SKIP.test(l.t)||TB_SKIP.test(c))return;if(!best||l.z>best.z+0.3||(Math.abs(l.z-best.z)<=0.3&&l.y<best.y))best=l});return best?best.t.replace(/\s{2,}/g,' ').trim():''}
function parseListLines(items,w,h){var out={};txtLines(items,w,h).forEach(function(l){var s=l.t.replace(/\s{2,}/g,'  ').replace(/E\s*-\s*((?:\d\s*){1,4})(?=\D)/g,function(m,d){return 'E-'+d.replace(/\s/g,'')+' '}),re=/E\s*-\s*(\d{1,4})\s+(.+?)(?=\s+1\s*\/\s*(?:NO|NONE|\d)|\s+E\s*-\s*\d|$)/g,m;while((m=re.exec(s))){var nm=m[2].replace(/\s{2,}/g,' ').trim();if(nm.replace(/[^가-힣A-Za-z]/g,'').length>=2){var k=parseInt(m[1],10);if(!out[k])out[k]=nm}}});return out}
function findSheetNo(items,w,h){
  var kx=1190.55/w,ky=841.89/h,best=null;
  items.forEach(function(it){
    var t=(it.str||'').trim();if(!/^E\s*-\s*\d{3,4}$/.test(t))return;
    var x=it.transform[4]*kx,y=it.transform[5]*ky;
    if(x>860&&y<170&&(!best||y<best.y))best={no:parseInt(t.replace(/\D/g,''),10),y:y};
  });
  return best?best.no:0;
}
/* ---- 케이블 스케줄 ---- */
var CABLE_RE=/([A-Z][A-Z0-9\-]*)?\s*(\d+)\s*C\s*[\/ ]?\s*(\d+(?:\.\d+)?)\s*(?:㎟|sq|SQ|mm2|mm²)\s*(?:[-x×]\s*(\d+))?/;
function parseCable(txt){
  var t=String(txt).replace(/\s+/g,' '),m=t.match(CABLE_RE),o=null;
  if(m)o={type:(m[1]||'').trim(),core:parseInt(m[2],10),size:parseFloat(m[3]),lines:m[4]?parseInt(m[4],10):1,pe:null,peType:'GV',raw:t};
  else{ /* 단심 절연전선: HFIX 4sq-2, IV 2.5㎟×3 */
    var w=t.match(/\b(HFIX|HF-IX|HIV|IV|FR-?8|F-?GV|GV)\s*(\d+(?:\.\d+)?)\s*(?:㎟|sq|SQ|mm2)\s*[-x×]\s*(\d+)/);
    if(w)o={type:w[1].replace('-',''),core:1,size:parseFloat(w[2]),lines:parseInt(w[3],10),pe:null,peType:'GV',wire:true,raw:t};
  }
  if(!o)return null;
  var e=t.match(/E\s*\/\s*(F-?GV|GV|HFIX|IV)\s*(\d+(?:\.\d+)?)\s*(?:㎟|sq|SQ|mm2)/)||t.match(/,\s*(F-?GV|GV)\s*(\d+(?:\.\d+)?)\s*(?:㎟|sq|SQ|mm2)/);
  if(e){o.pe=parseFloat(e[2]);o.peType=/HFIX/.test(e[1])?'HFIX':(/IV/.test(e[1])?'HFIX':'GV')}
  return o;
}
/* 배관 표기: "CABLE TRAY/E 51C", "ELP 125C", "금속재 방수 FX 42C", "ELP 50D" */
function parseConduit(t){
  var s=String(t||''),re=/(ELP|CD|HI-?PVC|HI|PF|FX|ST|STS|GI|PE|E|C)?\s*[\/ ]?\s*(\d{2,3})\s*[CD]\b/g,m,last=null;
  while((m=re.exec(s))){last=m;break}
  if(!last)return null;
  return {type:(last[1]||'').replace('-',''),size:parseInt(last[2],10),tray:/TRAY/i.test(s),raw:s.trim()};
}
/* 트레이 규격: "CABLE TRAY 500*100" */
function findTrays(items){
  var out=[];
  items.forEach(function(it){var m=String(it.str||'').match(/TRAY\s*\(?\s*(\d{2,4})\s*[*xX×]\s*(\d{2,3})/i);if(m)out.push(parseInt(m[1],10)+'×'+parseInt(m[2],10))});
  return out;
}
function parseSchedule(items,w,h){
  var kx=1190.55/w,ky=841.89/h,A=[];
  items.forEach(function(it){var t=(it.str||'').trim();if(t)A.push({t:t,x:it.transform[4]*kx,y:it.transform[5]*ky})});
  var hasHead=A.some(function(a){return /CABLE\s*SCHEDULE/i.test(a.t)});
  if(!hasHead)return null;
  var specRe=/㎟|sq\b|SQ\b|sq-|UTP|예비공배관|CNCV/;
  var nums=A.filter(function(a){
    if(!isNum(a.t))return false;
    return A.some(function(d){return d!==a&&Math.abs(d.y-a.y)<4&&d.x>a.x+8&&d.x<a.x+45&&specRe.test(d.t)});
  });
  if(!nums.length)return null;
  var cols=[];nums.forEach(function(n){var f=cols.some(function(c){return Math.abs(c-n.x)<8});if(!f)cols.push(n.x)});
  cols.sort(function(a,b){return a-b});
  var rows=nums.map(function(n){return {no:parseInt(n.t,10),x:n.x,y:n.y,items:[]}});
  A.forEach(function(a){
    if(nums.indexOf(a)>=0)return;
    var cx=null;cols.forEach(function(c){if(a.x>=c-2)cx=c});
    if(cx===null)return;
    var nxt=cols.filter(function(c){return c>cx})[0];if(nxt!=null&&a.x>=nxt-2)return;
    if(a.x-cx>330)return;
    var best=null,bd=1e9;
    rows.forEach(function(r){if(Math.abs(r.x-cx)>8)return;var d=Math.abs(r.y-a.y);if(d<bd){bd=d;best=r}});
    if(best&&bd<=6.2)best.items.push({t:a.t,rel:a.x-cx,y:a.y});
  });
  var out=[];
  rows.sort(function(a,b){return a.no-b.no});
  rows.forEach(function(r){
    r.items.sort(function(a,b){return b.y-a.y>2?1:(a.y-b.y>2?-1:a.rel-b.rel)});
    var cab=null,cabTxt='',tray='',from=[],to=[],rest=[];
    r.items.forEach(function(i){
      if(!cab&&specRe.test(i.t)){cabTxt=i.t;cab=parseCable(i.t);if(!cab&&/예비|UTP/.test(i.t))cab={type:'-',core:0,size:0,lines:0,pe:null,raw:i.t}}
      else if(/TRAY|^ELP|^CD|^ST|^FX|^E\s*\d/.test(i.t)||/\d+\s*[CD]\b/.test(i.t)&&/ELP|CD|FX|ST|TRAY/.test(i.t))tray+=(tray?' ':'')+i.t;
      else if(i.rel>=140&&i.rel<182)from.push(i.t);
      else if(i.rel>=182&&i.rel<232)to.push(i.t);
      else rest.push(i.t);
    });
    out.push({no:r.no,cable:cab,cableTxt:cabTxt,tray:tray,from:from.join(' ').trim(),to:to.join(' ').trim(),note:rest.join(' '),complete:!!(cab&&from.length&&to.length)});
  });
  return out;
}
/* ---- 분전반 결선도 ---- */
var BRK_RE=/(?:(MCCB|MCB|RCBO|CBR|ELCB|ELB|ACB|VCB)\s*)?(?:([1-4])\s*P\s*)?(\d{2,4})\s*(?:AF)?\s*\/\s*(\d{1,4})\s*AT/;
function parseBreaker(t){
  var m=String(t).replace(/\s+/g,' ').match(BRK_RE);
  if(!m)return null;
  return {type:m[1]||'',poles:m[2]?parseInt(m[2],10):0,af:parseInt(m[3],10),at:parseInt(m[4],10)};
}
function parsePanels(items,w,h){
  var kx=1190.55/w,ky=841.89/h,A=[];
  items.forEach(function(it){var t=(it.str||'').trim();if(t)A.push({t:t,x:it.transform[4]*kx,y:it.transform[5]*ky})});
  if(!A.some(function(a){return /설치위치/.test(a.t)}))return [];
  var heads=A.filter(function(a){return a.y>755&&!/설치위치|AC\s*\d{3}|^[123]\s*[ØΦ]|^L\d|^NOTE|^WHM|^MCCB|^MCB|^\d/.test(a.t)&&/^[A-Z][A-Z0-9\-\/~ ]*(\s*\(.+\))?$/.test(a.t)&&a.t.length<40&&!/^(N|E|G|R|S|T|PE|ET|NT|M ?G|SP|SPD|ON|OFF|TO|FROM TO)$/.test(a.t)});
  heads.sort(function(a,b){return a.x-b.x});
  if(!heads.length)return [];
  var bounds=heads.map(function(hd,i){return {lo:i===0?-1:hd.x-30,hi:i===heads.length-1?1e9:heads[i+1].x-30,name:hd.t}});
  var out=[];
  bounds.forEach(function(b){
    var R=A.filter(function(a){return a.x>=b.lo&&a.x<b.hi&&a.y<770});
    var head=A.filter(function(a){return a.x>=b.lo&&a.x<b.hi&&a.y>=750});
    var p={name:b.name.replace(/\s*\(.*\)\s*$/,'').replace(/\s+/g,''),label:b.name,loc:'',from:'',phase:'',main:null,br:[],sp:0,x0:b.lo};
    head.forEach(function(a){var m=a.t.match(/설치위치\s*:?\s*(.*)/);if(m)p.loc=m[1].trim()});
    R.forEach(function(a){
      var m=a.t.match(/FROM\s*TO\s*:?\s*(.*)/);if(m&&!p.from)p.from=panelKey(m[1]);
      if(/3\s*[ØΦ]\s*4\s*W/.test(a.t))p.phase='3Ø4W';else if(/1\s*[ØΦ]\s*2\s*W/.test(a.t)&&!p.phase)p.phase='1Φ2W';
    });
    /* 차단기 */
    var brs=[];
    R.forEach(function(a){
      var bk=parseBreaker(a.t);
      if(bk){
        if(!bk.type){ /* 바로 위 글자에서 종류 찾기 */
          var up=null,ud=1e9;
          R.forEach(function(u){if(u===a)return;var dy=u.y-a.y,dx=Math.abs(u.x-a.x);
            if(dy>0&&dy<16&&dx<14&&/^(MCCB|MCB|RCBO|CBR|ELCB|ELB|ACB)\b/.test(u.t)){var d=dy+dx;if(d<ud){ud=d;up=u}}});
          if(up){var m2=up.t.match(/^(MCCB|MCB|RCBO|CBR|ELCB|ELB|ACB)\s*([1-4])?\s*P?/);bk.type=m2[1];if(m2[2])bk.poles=parseInt(m2[2],10)}
        }
        bk.x=a.x;bk.y=a.y;bk.raw=a.t;brs.push(bk);
      }
    });
    /* 이름 후보 */
    var names=R.filter(function(a){
      if(parseBreaker(a.t)||/^(MCCB|MCB|RCBO|CBR|ELCB|ELB|ACB)\b/.test(a.t)||/^\d|원격검침|외형도|조작전원|트립|^TO:|^FROM/.test(a.t))return false;
      return /\((전등|전열|예비|동력|난방|냉방|냉난방|조명|비상|공조|급수|배수|승강|설비|기타|[^)]*)\)\s*$/.test(a.t)||/^(SP|ET|NT)\b/.test(a.t)||/^[A-Z]{1,4}\d{0,2}(-\d)?\s*\(/.test(a.t);
    }).map(function(a){return {t:a.t,x:a.x,y:a.y,used:false}});
    /* 한 줄에 차단기와 이름이 같은 수로 나란히 있으면 순서대로 짝짓는다(이름이 옆으로 밀려 있어도) */var bRow={};brs.forEach(function(bk){var k=Object.keys(bRow).filter(function(y){return Math.abs(y-bk.y)<3})[0];if(k==null)bRow[k=bk.y]=[];bRow[k].push(bk)});Object.keys(bRow).forEach(function(y){var B=bRow[y].sort(function(a,b){return a.x-b.x});if(B.length<3)return;var N=names.filter(function(n){return !n.used&&Math.abs(n.y-y)<=48&&n.x>B[0].x-70&&n.x<B[B.length-1].x+60}).sort(function(a,b){return a.x-b.x});if(N.length!==B.length||N.some(function(n){return Math.abs(n.y-N[0].y)>4})||N.some(function(n,i){return Math.abs((n.x-B[i].x)-(N[0].x-B[0].x))>16}))return;B.forEach(function(b,i){b.name=N[i].t;N[i].used=true})});
    var pairs=[];
    brs.forEach(function(bk,bi){names.forEach(function(n,ni){var dx=Math.abs(n.x-bk.x),dy=Math.abs(n.y-bk.y);if(dx<=60&&dy<=48)pairs.push({bi:bi,ni:ni,d:dx+dy*2.2})})});
    pairs.sort(function(a,b){return a.d-b.d});
    pairs.forEach(function(pr){var bk=brs[pr.bi],n=names[pr.ni];if(bk.name||n.used)return;bk.name=n.t;n.used=true});
    /* 인입(주) 차단기: FROM 아래에서 가장 가까운 것 */
    var fromItem=R.filter(function(a){return /FROM\s*TO/.test(a.t)})[0];
    var mainIdx=-1;
    if(brs.length){
      var cand=brs.map(function(bk,i){return {i:i,bk:bk}}).filter(function(o){return !o.bk.name||/MCB|MCCB|ACB/.test(o.bk.type)});
      var ref=fromItem?fromItem.y:780,bd=1e9;
      brs.forEach(function(bk,i){
        var dy=ref-bk.y;if(dy<-5)return;
        var dx=fromItem?Math.abs(bk.x-fromItem.x):0;
        var d=dy+dx*0.6;if(d<bd&&!bk.name){bd=d;mainIdx=i}
      });
    }
    if(!fromItem&&brs.length){var mx=-1;brs.forEach(function(bk,i){if(bk.at>mx&&!/^(RCBO|CBR|ELCB|ELB)$/.test(bk.type)){mx=bk.at;mainIdx=i}})}
    brs.forEach(function(bk,i){if(i===mainIdx)p.main=bk;else p.br.push(bk)});
    p.br.sort(function(a,b){return b.y-a.y>10?1:(a.y-b.y>10?-1:a.x-b.x)});
    p.sp=p.br.filter(function(b){return /예비|^SP/.test(b.name||'')}).length;
    if(p.br.length+(p.main?1:0)>=3)out.push(p);
  });
  return out;
}
/* ---- 수전 방식(수변전 도면) ---- */
function parseSupply(items){
  var o={kv:0,kva:0,tr:[],kvs:{}};
  items.forEach(function(it){
    var t=String(it.str||'');
    var m=t.match(/(\d{1,3}(?:\.\d+)?)\s*kV\b/i);if(m&&parseFloat(m[1])>=3&&parseFloat(m[1])<100){var kk=parseFloat(m[1]);o.kvs[kk]=(o.kvs[kk]||0)+1}
    var k=t.match(/\b(\d{2,5})\s*kVA/i);if(k&&/(3\s*[ØΦ]|TR|변압)/.test(t))o.tr.push(parseInt(k[1],10));
  });
  items.forEach(function(it){var k=String(it.str||'').match(/^(\d{3,5})\s*kVA$/i);if(k)o.tr.push(parseInt(k[1],10))});
  o.kva=o.tr.length?Math.max.apply(null,o.tr):0;
  var bk=0;for(var k2 in o.kvs){if(o.kvs[k2]>bk){bk=o.kvs[k2];o.kv=parseFloat(k2)}}
  if(o.kvs[22.9])o.kv=22.9;
  return o;
}
function toList(str){
  var s=String(str||'').replace(/\(.*?\)/g,' ').replace(/[가-힣]+/g,' ').replace(/PNL/g,' ').replace(/\d+\s*함께.*/,' ');
  return s.split(/[,\s]+/).filter(function(t){return /^[A-Z]/.test(t)&&!/^(ELP|CD|ST|FX|TRAY|PC|CABLE)$/.test(t)}).map(panelKey);
}
function keyFromName(n){return panelKey(String(n||'').replace(/\(.*?\)/g,''))}
/*AN-END*/

/*RV-START*/
/* ===== 검토 판정: 분석 결과 + 사용자가 정한 기준 → 항목별 결과 ===== */
function defaultSettings(){
  return {recv:'high',kind:'기타',limits:{high:{'조명':6,'기타':8},low:{'조명':3,'기타':5}},
    distAllow:true,loadRate:100,tempF:1,groupF:1,amp:amDefault(),od:odDefault(),condFill:32,condFill1:53,condFillSame:48,len:{},cur:{},kindRow:{},trays:[]};
}
function shNo(n){var w=S.noW||3,p=S.noP||'E-';if(+n>=10000&&S.noPs){p=S.noPs[Math.floor(n/10000)]||p;n=n%10000}return p+String(n).replace(/^\d+$/,function(m){return m.length>=w?m:('000'+m).slice(-w)})}
function sevRank(s){return s==='bad'?3:(s==='warn'?2:(s==='info'?1:0))}
function worst(a,b){return sevRank(b)>sevRank(a)?b:a}
function fmt(n,d){return (Math.round(n*Math.pow(10,d||0))/Math.pow(10,d||0)).toString()}
function conduitCheck(c,routeTxt,S){
  var cd=parseConduit(routeTxt);if(!cd||!c||!c.size)return null;
  var set=cableSet(c),area=0,miss=[],maxd=0;
  set.forEach(function(x){var d=odOf(S.od,x.kind,x.size);if(d==null){miss.push(x.kind+' '+x.size+'㎟');return}area+=x.n*Math.PI*d*d/4;if(d>maxd)maxd=d});
  var D=mtPi(cd.type,cd.size),inner=Math.PI*D*D/4,o={type:cd.type,size:cd.size,di:D,raw:cd.raw,count:set.reduce(function(a,x){return a+x.n},0),miss:miss,maxd:maxd};
  if(!miss.length){o.fill=area/inner*100}
  var sizes={};set.forEach(function(x){sizes[x.kind+x.size]=1});
  o.lim=o.count<=1?S.condFill1:(Object.keys(sizes).length===1?S.condFillSame:S.condFill);
  return o;
}
function conduitFindings(cd,S){
  var f=[];if(!cd)return f;
  var nm=(cd.type?cd.type+' ':'')+cd.size+(cd.tray?'':'')+'호';
  if(cd.miss.length)f.push({sev:'info',t:'배관 '+nm+' 충전율: 바깥지름 표에 없는 규격('+cd.miss.join(', ')+')이 있어 계산하지 못했습니다(설정에서 입력).'});
  else if(cd.maxd>(cd.di||cd.size)*0.9)f.push({sev:'bad',t:'배관 '+nm+'(안지름 '+(cd.di||cd.size)+'mm)에 바깥지름 '+cd.maxd+'mm 전선이 들어가 안지름 대비 너무 굵습니다.'});
  else if(cd.fill>cd.lim*1.5)f.push({sev:'bad',t:'배관 '+nm+' 충전율 '+fmt(cd.fill,1)+'% — 기준 '+cd.lim+'%를 크게 넘습니다.'});
  else if(cd.fill>cd.lim+1)f.push({sev:'warn',t:'배관 '+nm+' 충전율 '+fmt(cd.fill,1)+'% > 기준 '+cd.lim+'% (직접 정한 기준 · KEC에는 수치 기준 없음)'});
  return f;
}
/* 'LC-1~5'처럼 묶어 적은 분전반 → LC-1 … LC-5 */
function pnRng(k){var m=String(k).match(/^(.*?)(\d{1,2})[~∼](?:\D*)(\d{1,2})$/),K=[];if(!m||+m[3]<=+m[2]||m[3]-m[2]>30)return [k];for(var i=+m[2];i<=+m[3];i++)K.push(m[1]+i);return K}
/* 결선도의 회로 이름 'TR(전열)6' → TR6. 상 표시(L1·L2·L3)·예비는 아니다 */
function ckNm(t){t=String(t||'').toUpperCase();var c=t.replace(/\(.*?\)|[\s.]/g,'');return /^[A-Z]{1,4}\d{1,2}$/.test(c)&&(!/^(SP|ET|NT)\d/.test(c)||/^ET\d/.test(c)&&/\((?![^)]*접지)[^)]*[가-힣]/.test(t)/* 'ET1 (전기온수기)'는 접지단자가 아니라 회로 */)&&!(/^L[123]$/.test(c)&&!/\(/.test(t))?c:''}
/* 한 결선도에 같은 회로 이름이 두 번 */
function ckDup(P){var L=[];P.forEach(function(p){var C={};p.br.forEach(function(b){var c=ckNm(b.name);if(c)(C[c]||(C[c]=[])).push((String(b.name).match(/\(([^)]*)\)/)||[,''])[1])});Object.keys(C).forEach(function(c){if(C[c].length>1)L.push({p:p,c:c,d:C[c].filter(function(v,i,a){return v&&a.indexOf(v)===i})})})});if(!L.length)return [];var f=function(o){return o.p.name+' '+o.c+(o.d.length>1?'('+o.d.join('·')+')':'')};
  return [{c:'분전반',sev:'warn',t:'결선도에 같은 회로 이름이 두 번 적혀 있어요 — '+L.slice(0,6).map(f).join(', ')+(L.length>6?' 외 '+(L.length-6):''),pg:L[0].p.page||0,ps:rv2Ps(L.map(function(o){return o.p.page})),f:[L[0].c,L[0].p.name],op:'분전반 결선도에 같은 회로 이름이 두 번 적힘: '+L.map(f).join(', ')+'. 회로 이름을 바로잡고 평면도와 맞추어 주시기 바랍니다.'}]}
function buildReview(ctx){
  var S=ctx.settings,P=ctx.panels||[],SC=ctx.schedule||[],res={panels:[],cables:[],cross:[],notes:[]};
  var byKey={};P.forEach(function(p){if(!byKey[keyFromName(p.name)])byKey[keyFromName(p.name)]=p});
  /* 같은 이름의 분전반이 둘 이상(동마다 LP-3 등)이면 보내는 쪽·받는 쪽이 맞는 것으로 */
  var pkOf=function(k,fr,to){var L=P.filter(function(p){return keyFromName(p.name)===k});if(L.length<2)return byKey[k];return fr&&L.filter(function(p){return panelKey(p.from)===fr})[0]||to&&L.filter(function(p){return p.br.some(function(b){return b.name&&keyFromName(b.name)===to})})[0]||L[0]};
  /* --- 분전반별 --- */
  P.forEach(function(p){
    var f=[],all=p.br.concat(p.main?[p.main]:[]);
    if(!p.main)f.push({sev:'info',t:'인입 차단기를 읽지 못했습니다. 도면에서 직접 확인하세요.'});
    all.forEach(function(b){
      if(b.af&&b.at&&b.af<b.at)f.push({sev:'bad',t:(b.name||'차단기')+' '+b.af+'AF/'+b.at+'AT — 프레임(AF)이 트립(AT)보다 작습니다.'});
      if(b.at&&STD_AT.indexOf(b.at)<0)f.push({sev:'warn',t:(b.name||'차단기')+' AT '+b.at+'A는 표준 정격이 아닙니다.'});
    });
    var shock=ctx.cross?[]:p.br.filter(function(b){return /전열|콘센트|^AR\d|^AP\d/.test(b.name||'')&&/^(MCB|MCCB|)$/.test(b.type||'')&&b.at<=30});
    if(shock.length)f.push({sev:'warn',t:'전열·콘센트 회로 '+shock.length+'개가 누전차단기(RCBO/ELB)가 아닌 것으로 읽혔습니다: '+shock.slice(0,3).map(function(b){return b.name}).join(', ')+(shock.length>3?' 외':'')+' (KEC 211.2.4 확인)'});
    var n=p.br.length;
    if(n>=6&&p.sp===0)f.push({sev:'info',t:'예비 회로가 없습니다.'});
    var sum=p.br.reduce(function(a,b){return a+(b.at||0)},0);
    var st='ok';f.forEach(function(x){st=worst(st,x.sev)});
    res.panels.push({name:p.name,label:p.label,loc:p.loc,from:p.from,phase:p.phase,page:p.page,no:p.no,main:p.main,count:n,sp:p.sp,sumAT:sum,findings:f,sev:st});
  });
  /* --- 간선 케이블 --- */
  var rowByTo={};
  SC.forEach(function(r){toList(r.to).forEach(function(k){if(!rowByTo[k])rowByTo[k]=r})});
  var limitTbl=S.limits[S.recv]||S.limits.high;
  var memo={};
  function vd(r,seen){ // 한 구간의 전압강하(%)와 길이
    var c=r.cable;if(!c||!c.size||!c.core&&!c.lines)return null;
    var L=parseFloat(S.len[r.no]),I=S.cur[r.no]!=null&&S.cur[r.no]!==''?parseFloat(S.cur[r.no]):r.designI;
    if(!(L>0)||!(I>0))return {miss:true,L:L>0?L:0,I:I||0};
    var three=c.core===4||c.lines===4,K=three?17.8:35.6;
    var e=K*L*I/(1000*c.size);
    return {e:e,pct:e/220*100,L:L,I:I,K:K};
  }
  SC.forEach(function(r){
    var c=r.cable,o={no:r.no,cable:r.cableTxt||'',tray:r.tray,from:r.from,to:r.to,page:r.page||ctx.schedPage,findings:[],sev:'ok',fromKey:panelKey(r.from),toKeys:toList(r.to)};
    if(c&&/^CNCV|^CN-?CV|^CV-?W/.test(c.type)){o.findings.push({sev:'info',t:'고압 케이블입니다. 저압 허용전류 표 검토 대상이 아닙니다.'});o.skip=true;res.cables.push(o);return}
    if(c&&c.wire&&/GV/.test(c.type)){o.conduit=conduitCheck(c,(r.tray||'')+' '+(r.cableTxt||''),S);o.findings.push({sev:'info',t:'접지선이라 허용전류·전압강하 검토는 하지 않고 배관만 봅니다.'});conduitFindings(o.conduit,S).forEach(function(x){o.findings.push(x)});o.skip=true;o.skipConduitOnly=true;res.cables.push(o);return}
    if(!c||!c.size){o.findings.push({sev:'info',t:'케이블 규격이 아니어서(통신·예비 등) 허용전류 검토를 건너뜁니다.'});o.skip=true;res.cables.push(o);return}
    o.size=c.size;o.core=c.core;o.lines=c.lines;
    var base=iz(c.size,c.core,S.amp,c.lines);
    if(base==null){o.findings.push({sev:'info',t:c.size+'㎟의 허용전류 표 값이 없습니다(설정에서 입력).'})}
    else{o.iz=base*(S.tempF||1)*(S.groupF||1);o.izBase=base}
    /* 차단기 AT: 발신측 우선, 없으면 수전측 인입 */
    var tk=o.toKeys[0],fp=pkOf(o.fromKey,'',tk),tp=pkOf(tk,o.fromKey,''),src=null,srcBy='';
    if(fp&&tk){fp.br.concat(fp.main?[fp.main]:[]).forEach(function(b){if(!src&&b.name&&keyFromName(b.name)===tk){src=b;srcBy='발신측('+fp.name+') 차단기'}})}
    var fromIsPanel=!!fp||/^LV\/\d|^SS|^MDB/.test(o.fromKey);
    if(!src&&tp&&tp.main&&fromIsPanel){src=tp.main;srcBy='수전측('+tp.name+') 인입 차단기'}
    /* 관련 도면: 보내는 쪽·받는 쪽 결선도 */o.fpg=fp&&fp.page||0;o.tpg=tp&&tp.page||0;o.apg=src?/^발신/.test(srcBy)?o.fpg:o.tpg:0;o.fnm=fp&&fp.name||'';o.tnm=tp&&tp.name||'';if(src){o.at=src.at;o.af=src.af;o.atBy=srcBy;r.designI=src.at*(S.loadRate||100)/100}
    if(o.iz!=null&&o.at){
      var m=o.iz/o.at;o.margin=m;
      if(m<1)o.findings.push({sev:'bad',t:'허용전류 '+fmt(o.iz,0)+'A < 차단기 AT '+o.at+'A ('+srcBy+') — 케이블이 차단기보다 먼저 과열될 수 있습니다 (KEC 212.4.1).',pp:[o.apg]});
      else if(m<1.1)o.findings.push({sev:'warn',t:'허용전류 '+fmt(o.iz,0)+'A로 차단기 AT '+o.at+'A와 여유가 '+fmt((m-1)*100,0)+'%뿐입니다.',pp:[o.apg]});
    }else if(!o.at)o.findings.push({sev:'info',t:fromIsPanel?'비교할 차단기 AT를 도면에서 찾지 못했습니다.':'발신측('+(r.from||'-')+')이 분전반 결선도가 아니어서 차단기 비교를 생략했습니다.'});
    /* 보호도체 */
    if(c.pe){var need=peMin(c.size);o.pe=c.pe;o.peNeed=need;
      if(c.pe+1e-9<need)o.findings.push({sev:'bad',t:'보호도체 '+c.pe+'㎟ < 최소 '+fmt(need,1)+'㎟ (KEC 142.3.2)'})}
    else if(c.core===1||/FCV|CV/.test(c.type))o.findings.push({sev:'info',t:'보호도체(E/FGV) 표기가 없습니다.'});
    /* 배관 충전율 */
    o.conduit=conduitCheck(c,(r.tray||'')+' '+(r.cableTxt||''),S);
    conduitFindings(o.conduit,S).forEach(function(x){o.findings.push(x)});
    /* 상 구성 */
    if(fromIsPanel&&tp&&tp.phase){var is3=c.core===4||c.lines===4,is1=c.core===2;
      if(is3&&tp.phase!=='3Ø4W'||is1&&tp.phase!=='1Φ2W')o.findings.push({sev:'warn',t:'케이블은 '+(is3?'3상4선':'단상2선')+'인데 '+tp.name+' 분전반은 '+tp.phase+'로 표기되어 있습니다.',pp:[o.tpg]})}
    /* 도면 일치 */
    if(fromIsPanel&&tp&&tp.from&&o.fromKey&&tp.from!==o.fromKey)o.findings.push({sev:'warn',t:'간선 목록 FROM은 '+r.from+', '+tp.name+' 결선도의 FROM은 '+tp.from+'로 다릅니다.',pp:[o.tpg]});
    if(!r.complete)o.findings.push({sev:'info',t:'목록표 줄을 완전히 읽지 못했습니다. 도면 원문과 대조하세요.'});
    o.row=r;res.cables.push(o);
  });
  /* 전압강하(누적) */
  function cum(o,seen){
    var key=o.no;if(memo[key]!==undefined)return memo[key];
    if(seen[key])return {pct:0,len:0,miss:true};
    seen[key]=1;
    var v=o.skip?null:vd(o.row,seen),parent=null;
    var pr=rowByTo[o.fromKey];
    if(pr){parent=res.cables.filter(function(x){return x.no===pr.no})[0]}
    var up=parent&&parent!==o?cum(parent,seen):{pct:0,len:0,miss:false};
    var out;
    if(!v)out={pct:up.pct,len:up.len,miss:true};
    else if(v.miss)out={pct:up.pct,len:up.len+v.L,miss:true};
    else out={pct:up.pct+v.pct,len:up.len+v.L,miss:up.miss,self:v.pct};
    if(v&&!v.miss)o.selfPct=v.pct;
    o.I=v?v.I:0;o.L=v?v.L:0;
    memo[key]=out;return out;
  }
  res.cables.forEach(function(o){
    if(o.skip)return;
    var cu=cum(o,{});
    o.cumPct=cu.miss?null:cu.pct;o.cumLen=cu.len;o.partial=cu.miss;
    var kind=S.kindRow[o.no]||S.kind,lim=limitTbl[kind];
    var extra=S.distAllow?Math.min(0.5,Math.max(0,cu.len-100)*0.005):0;
    o.limit=lim+extra;o.kind=kind;
    if(o.cumPct!=null){
      if(o.cumPct>o.limit)o.findings.push({sev:'bad',t:'누적 전압강하 '+fmt(o.cumPct,2)+'% > 허용 '+fmt(o.limit,2)+'% (KEC 232.3.9)'});
      else if(o.cumPct>o.limit*0.8)o.findings.push({sev:'warn',t:'누적 전압강하 '+fmt(o.cumPct,2)+'%로 허용('+fmt(o.limit,2)+'%)의 80%를 넘습니다.'});
    }
  });
  res.cables.forEach(function(o){var st='ok';o.findings.forEach(function(x){st=worst(st,x.sev)});o.sev=st});
  /* --- 평면도 배선표의 배관 --- */
  res.wires=[];
  var mk=function(rw){return String(rw.cableTxt||'').replace(/\s+/g,'')+'|'+String(rw.tray||'').replace(/\s+/g,'')},mainK={},seenW={};
  SC.forEach(function(rw){mainK[mk(rw)]=1});
  (ctx.extra||[]).forEach(function(sc){sc.rows.forEach(function(rw){
    var c=rw.cable;if(!c||!c.size)return;
    var k=mk(rw);if(mainK[k])return;
    if(seenW[k]){if(seenW[k].pages.indexOf(sc.page)<0)seenW[k].pages.push(sc.page);return}
    var cd=conduitCheck(c,(rw.tray||'')+' '+(rw.cableTxt||''),S);if(!cd)return;
    var f=conduitFindings(cd,S),st='ok';f.forEach(function(x){st=worst(st,x.sev)});
    var o={page:sc.page,pages:[sc.page],no:sc.no,row:rw.no,cable:rw.cableTxt,route:rw.tray,conduit:cd,findings:f,sev:st};
    seenW[k]=o;res.wires.push(o);
  })});
  /* --- 트레이 (KEC 232.41.1) --- */
  res.trays=(S.trays||[]).map(function(t,ti){
    var W=parseFloat(t.w)||0,sum=0,miss=[],hv=false,lv=false,items=[];
    SC.forEach(function(r){if(!t.rows||!t.rows[r.no])return;var c=r.cable;if(!c)return;
      if(/^CNCV|^CV-?W/.test(c.type||''))hv=true;else lv=true;
      cableSet(c).forEach(function(x){var d=odOf(S.od,x.kind,x.size);if(d==null){miss.push('#'+r.no+' '+x.kind+' '+x.size+'㎟');return}
        var w;if(x.kind==='CV1'&&t.lay==='tri'&&x.n>=3){var tri=Math.floor(x.n/3);w=tri*(2*d)+(tri>0?(tri)*2*d:0)+(x.n-tri*3)*d}else w=d*x.n;
        sum+=w;items.push({no:r.no,kind:x.kind,size:x.size,n:x.n,d:d,w:w})})});
    var f=[];
    if(miss.length)f.push({sev:'info',t:'바깥지름 표에 없는 규격: '+miss.join(', ')});
    if(W&&sum>W)f.push({sev:'bad',t:'케이블 바깥지름 합계 '+fmt(sum,0)+'mm > 트레이 내측폭 '+W+'mm — 단층 포설 불가 (KEC 232.41.1)'});
    else if(W&&sum>W*0.9)f.push({sev:'warn',t:'바깥지름 합계 '+fmt(sum,0)+'mm로 내측폭 '+W+'mm의 90%를 넘습니다(여유 부족).'});
    if(hv&&lv)f.push({sev:'bad',t:'저압 케이블과 고압 케이블이 같은 트레이에 있습니다. 불연성 격벽이나 금속외장 케이블이 아니면 안 됩니다 (KEC 232.41.1).'});
    var st='ok';f.forEach(function(x){st=worst(st,x.sev)});
    return {i:ti,name:t.name,w:W,lay:t.lay,sum:sum,items:items,findings:f,sev:st,n:Object.keys(t.rows||{}).filter(function(k){return t.rows[k]}).length};
  });
  /* --- 도면 간 대조 --- */
  var schedTo={},fed={},mis=[];SC.forEach(function(r){toList(r.to).forEach(function(k){schedTo[k]=r.no})});P.forEach(function(p){p.br.forEach(function(b){if(/-/.test(b.name||''))pnRng(keyFromName(b.name)).forEach(function(k){fed[k]=1})})});
  P.forEach(function(p){
    var k=keyFromName(p.name);
    if(p.from&&!pnRng(k).every(function(k){return schedTo[k]||schedTo[k.replace(/(\D)(\d)$/,'$1-$2')]||fed[k]}))mis.push(p);
  });
  /* 간선 목록이 없는 파일이면 묻지 않는다. 있으면 한 줄로 */if(SC.length>2&&mis.length)res.cross.push({sev:'warn',t:'결선도는 있는데 어디서 전기를 받는지 안 적힌 분전반 — '+mis.slice(0,8).map(function(p){return p.name}).join(', ')+(mis.length>8?' 외 '+(mis.length-8)+'면':'')+' (간선 목록과 다른 분전반 결선도에 없음)',pg:mis[0].page||0,ps:rv2Ps(mis.map(function(p){return p.page}).slice(0,6).concat(ctx.schedPage||0)),f:[mis[0].name]});
  var pk={};P.forEach(function(p){pk[keyFromName(p.name)]=1});
  Object.keys(schedTo).forEach(function(k){
    if(!pk[k]&&/^[A-Z]{1,3}(-[A-Z0-9~]+)+$/.test(k)&&!/^(SS|LV|PV|BIPV)/.test(k)){
      res.cross.push({sev:'info',t:'간선 목록 '+schedTo[k]+'번의 도착지 '+k+'에 해당하는 분전반 결선도를 찾지 못했습니다(결선도가 따로 없는 분전반일 수 있음).'});
    }
  });
  if(ctx.cross)res.cross=ctx.cross.slice();
  ckDup(P).forEach(function(o){res.cross.push(o)});
  return res;
}
/*RV-END*/

/* ---------- 분류 칸 / 표제란 읽기 ---------- */
/*PURE-START*/
var CELLS=[
  {k:'cover',name:'표지',rt:'참고',rv:'ref'},
  {k:'0',name:'일반·시방·마감 (0xx)',rt:'참고',rv:'ref'},
  {k:'1',name:'수변전 (1xx)',rt:'수전·변압기 읽기',rv:'on'},
  {k:'2',name:'분전반 결선도 (2xx)',rt:'자동 검토',rv:'on'},
  {k:'3',name:'간선·접지 (3xx)',rt:'자동 검토',rv:'on'},
  {k:'4',name:'전열 (4xx)',rt:'수량 검토',rv:'on'},
  {k:'5',name:'전등 (5xx)',rt:'수량 검토',rv:'on'},
  {k:'6',name:'냉난방 전원 (6xx)',rt:'수량 검토',rv:'on'},
  {k:'7',name:'난방 전원 (7xx)',rt:'수량 검토',rv:'on'},
  {k:'8',name:'전열교환 전원 (8xx)',rt:'수량 검토',rv:'on'},
  {k:'9',name:'태양광·기타 (9xx)',rt:'준비 중',rv:'off'},
  {k:'10',name:'철거 (10xx)',rt:'참고',rv:'ref'},
  {k:'11',name:'제로에너지 (11xx)',rt:'준비 중',rv:'off'},
  {k:'12',name:'전기 일반 상세 (12xx)',rt:'참고',rv:'ref'},
  {k:'x',name:'번호를 읽지 못한 쪽',rt:'확인 필요',rv:'ref'}
];
/* 통신·소방 도면은 번호가 아니라 도면 종류로 묶는다 */
function cellsOf(){return CELLS.concat(SHEETS.filter(function(s){return /^[tf]_/.test(s.k)}).map(function(s){return {k:'s:'+s.k,name:s.nm,rt:/_sys$/.test(s.k)?'층별 대조':'수량 검토',rv:'on'}}))}
function cellKey(no,page,title){
  var y=title&&typeof sheetType==='function'?sheetType(title).k:'';if(/^[tf]_/.test(y))return 's:'+y;
  if(!no)return page===1?'cover':'x';
  if((S.noW===2||no>=10000||S.noP&&S.noP!=='E-')&&title!=null){var t=String(title).replace(/\s+/g,'');return /철거/.test(t)?'10':/제로에너지/.test(t)?'11':/수변전|변압기|수전/.test(t)?'1':/결선도|분전반/.test(t)?'2':/간선|계통도|접지/.test(t)?'3':/전열교환|환기/.test(t)?'8':/전열/.test(t)?'4':/전등|조명/.test(t)?'5':/냉난방/.test(t)?'6':/난방/.test(t)?'7':/태양광|동력|보안등|옥외/.test(t)?'9':'0'}
  if(no<=29)return '0';
  return String(Math.floor(no/100));
}
function blockTitle(items,w,h){
  var kx=1190.55/w,ky=841.89/h,parts=[];
  items.forEach(function(it){
    var t=(it.str||'').trim();if(!t)return;
    var x=it.transform[4]*kx,y=it.transform[5]*ky;
    if(x>=625&&x<1060&&y>=44&&y<=73&&!/^E\s*-\s*\d{3,4}$/.test(t))parts.push({t:t,x:x,y:y});
  });
  parts.sort(function(a,b){return Math.abs(a.y-b.y)>2?b.y-a.y:a.x-b.x});
  var seen={},tt=[];parts.forEach(function(p){if(!seen[p.t]){seen[p.t]=1;tt.push(p.t)}});
  return tt.join(' ').replace(/\s+/g,' ').trim();
}
function parseListPos(items,w,h){
  var kx=1190.55/w,ky=841.89/h,N=[],all=[],out={};
  items.forEach(function(it){
    var t=(it.str||'').trim();if(!t)return;
    var x=it.transform[4]*kx,y=it.transform[5]*ky;
    if(x>860&&y<170)return;
    var o={t:t,x:x,y:y};all.push(o);
    if(/^E\s*-\s*\d{3,4}$/.test(t))N.push(o);
  });
  N.forEach(function(n){
    var parts=all.filter(function(o){return o!==n&&Math.abs(o.y-n.y)<3&&o.x>n.x+15&&o.x<n.x+290&&!/^A3\s*\(/.test(o.t)&&!/^(NONE|1\s*\/\s*\d+)$/.test(o.t)&&!/^E\s*-\s*\d{3,4}$/.test(o.t)});
    parts.sort(function(a,b){return a.x-b.x});
    var t=parts.map(function(p){return p.t}).join(' ').replace(/\s+/g,' ').trim(),no=parseInt(n.t.replace(/\D/g,''),10);
    if(t&&!out[no])out[no]=t;
  });
  return out;
}
function normTitle(t){return String(t||'').replace(/[\s"“”'`]/g,'').replace(/[()（）\[\]]/g,'')}
/*PURE-END*/
