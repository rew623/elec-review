/* ===================== CAD 원본(DWG·DXF) 열기 — 기기 안에서 작업자(cad-worker.js → cad-dwg.js)가 읽는다 ===================== */
/* 블록(등기구·콘센트 심벌)은 '세는' 게 아니라 '읽는다' — 블록 이름별 삽입 개수가 정확한 수량 */
var CADW=null;
function cadProg(step,pct){var o=$('cadProg');if(!o){o=document.createElement('div');o.id='cadProg';o.className='cadprog';o.innerHTML='<div class="cadprog-box"><b>CAD 파일 여는 중</b><div class="mini" id="cadProgT"></div><div class="fl-pbar"><span id="cadProgB"></span></div><div class="mini">처음 한 번만 읽고, 다음부터는 이 기기에 기억한 것으로 바로 열려요.</div><button type="button" id="cadProgX">취소</button></div>';document.body.appendChild(o);$('cadProgX').addEventListener('click',function(){if(CADW){CADW.terminate();CADW=null}cadProgEnd();setStatus('CAD 열기를 취소했어요.')})}
  $('cadProgT').textContent=step;$('cadProgB').style.width=(pct||0)+'%'}
function cadProgEnd(){var o=$('cadProg');if(o)o.remove()}
/* 한 번 띄운 작업자를 남겨 두고 다음 파일에 다시 쓴다. 큰 파일(40MB↑) 뒤에는 메모리를 돌려주려고 끈다 */
var CADIDLE=null;
function cadTake(){if(CADIDLE){var w=CADIDLE;CADIDLE=null;return w}return new Worker('cad-worker.js',{type:'module'})}
function cadWarm(){if(CADIDLE||CADW)return;try{var w=new Worker('cad-worker.js',{type:'module'});w.onerror=function(){if(CADIDLE===w)CADIDLE=null;w.terminate()};w.postMessage({warm:true});CADIDLE=w}catch(e){}}
/* v12.29: 잘라 넣은 외부참조(XCLIP) 안의 심벌이 자기 선 번호를 잃은 채 기억된 파일인가 → 그 파일만 한 번 다시 읽는다(선·블록 차례는 그대로라 지운 기록은 이어짐) */
function cxStl(C){if(C.cf||!C.ins||!C.ins.length)return false;var N=0,b=0,f=0,L=C.lens,P=C.pts,M=C.ins.filter(function(o){return o.bb&&o.sn>0&&!o.top}).sort(function(p,q){return p.s0-q.s0}),i=0;if(M.length<20)return false;for(var j=0;j<L.length&&i<M.length;j++){while(i<M.length&&M[i].s0===j){var o=M[i++],q=o.bb,e=.02*Math.max(q[2]-q[0],q[3]-q[1])+.05;N++;if(P[f]<q[0]-e||P[f]>q[2]+e||P[f+1]<q[1]-e||P[f+1]>q[3]+e)b++}f+=L[j]}return b>N*.03&&b>12}
var CADVER=2,CADPV=5;/* CADPV: 판독 방식이 바뀌면 올림 → 기억해 둔 것을 다시 읽음. 5.5 = 5와 같지만 그리는 순서표가 아주 커서(5만 줄↑) 전에는 순서를 못 지킨 파일, 5 = v12.6 글자 크기·폭(글꼴마다), 4 = v12.4 닫힌 선의 마지막 변·해치·지시선·점선까지 */
function cadCap(mobile){var g=navigator.deviceMemory||8;return mobile?(g>=8?9e6:g>=6?5e6:3e6):g>=8?14e6:6e6}
/* 이 기기에서 못 열 만큼 큰가. 2000~2018 DWG는 파일 크기의 두세 배 메모리면 되고, 더 옛 형식은 판독기를 거쳐 서른 배를 쓴다 */
async function cadTooBig(file,mb,mobile){if(mb<=(mobile?90:400))return false;var v='';if(!/\.dxf$/i.test(file.name))try{v=await file.slice(0,6).text()}catch(e){}return !/^AC10(15|18|21|24|27|32)$/.test(v)||mb>(mobile?450:1600)}
/* DWG·DXF 읽기: 전에 읽은 파일이면 기억해 둔 결과를, 아니면 작업자(cad-worker)로 판독. 돌려주는 값 = 도면 자료 C(C.fp = 파일 지문) */
async function cadRead(file){
  var mb=file.size/1048576,mobile=MOB;
  var old=null,kp=null,xf=0,xr={},fp=await fileFp(file).catch(function(){return null});if(fp){var sv=await CADSAVE.get(fp).catch(function(){return null});if(sv&&sv.v===CADVER){if(sv.pv>=CADPV){sv.name=file.name;sv.fp=fp;/* 전에 없던 외부참조 파일이 생겼거나 바뀌었으면 끼워서 다시 읽는다 */if(await cxrNew(sv,file)){old=sv;xf=1}else if(!cxStl(sv)&&!(S.cxTb&&!sv.tb&&sv.tri&&sv.tri.length>6e4)/* 전에 읽어 둔 것에 칠 차례가 없으면 DXF로 낼 때만 다시 읽는다 */)return sv;else kp=sv}else old=sv/* 전 방식으로 읽어 둔 것: 저장한 자리를 옮기는 데 쓰고 버림 */}}
  if(await cadTooBig(file,mb,mobile)&&!confirm('파일이 '+Math.round(mb)+'MB예요. '+(mobile?'폰에서는 메모리가 모자라 실패할 가능성이 커요.':'열기에 몇 분 걸리고 메모리를 많이 써요.')+'\n\nCAD에서 필요한 시트만 따로 저장(WBLOCK)해 열면 빠르고 확실해요.\n그래도 열어 볼까요?'))throw new Error('');
  if(CADW){CADW.terminate();CADW=null}
  cadProg('파일 불러오는 중…',2);
  var buf;try{buf=await file.arrayBuffer()}catch(e){cadProgEnd();throw new Error('파일을 읽지 못했어요(메모리 부족일 수 있어요).')}
  try{ls('ed-cad-used',1);CADW=cadTake()}catch(e){cadProgEnd();throw new Error('이 브라우저는 CAD 열기를 지원하지 않아요. 크롬·엣지·삼성인터넷 최신 버전을 써 주세요.')}
  var w=CADW;
  return new Promise(function(ok,no){
    w.onerror=function(){if(CADW!==w)return;CADW=null;w.terminate();cadProgEnd();no(new Error('CAD 판독기를 불러오지 못했어요(인터넷 연결 필요).'))};
    w.onmessage=function(ev){var m=ev.data;if(CADW!==w)return;
      if(m.type==='step'){cadProg(m.step,m.pct);return}if(m.type==='need'){cxrGive(file,m.names,xr).then(function(A){if(CADW===w)w.postMessage({refs:A},A.map(function(a){return a.buf}))});return}if(m.type==='warm')return;
      CADW=null;cadProgEnd();if(m.type!=='err'&&mb<40&&!CADIDLE){w.onmessage=null;w.onerror=null;CADIDLE=w}else w.terminate();
      if(m.type==='err'){no(new Error(m.msg==='EMPTY'?'이 파일에는 그려 보여 줄 것이 없어요(빈 도면이거나 3차원 입체만 들어 있어요).':m.msg==='XREF'?'이 파일은 다른 DWG(외부참조)를 불러오는 껍데기라 보여 줄 것이 없어요. 불러오는 DWG도 같이 골라 열어 주세요.':m.msg==='READ'?'이 CAD 파일을 읽지 못했어요. AutoCAD에서 2018 이하 형식 DWG나 DXF로 다시 저장해 보세요.':m.msg==='MEM'?'파일이 너무 커서 메모리가 모자라요. CAD에서 필요한 시트만 따로 저장(WBLOCK)해 열어 주세요.':'CAD 파일을 여는 중 문제가 생겼어요: '+m.msg));return}
      if(m.C.xb)m.C.xr=xr;m.C.fp=fp;m.C.pv=CADPV+(m.C.so?.5:0);if(kp){m.C.ofr=kp.ofr;m.C.opg=kp.opg;kp=null}if(old){m.C.ofr=old.ofr||cxFr(old);m.C.opg=cxPgMap(old,m.C);try{cxErMig(old,m.C,fp,xf)}catch(e){try{console.warn('cxErMig',e)}catch(x){}}old=null}ok(m.C);if(fp)setTimeout(function(){CADSAVE.put(fp,m.C,file).then(function(){fxKick();if(S.cad===m.C)setStatus('CAD 열기 완료 · '+file.name+' · 이 기기에 기억해 뒀어요. 다음부터는 바로 열려요')}).catch(function(e){try{console.warn('CADSAVE',e)}catch(x){}toast(e&&(e.message==='SIZE'||/transaction|clone|too large|DataError/i.test(e.name+e.message))?'도면이 아주 커서 이 기기에 기억하지 못했어요. 다음에도 처음처럼 읽어요.':'저장 공간이 모자라 이 도면을 기억하지 못했어요. 다음에도 처음처럼 읽어요(디스크 여유를 확인해 주세요).',7000)})},300)};
    w.postMessage({ask:1,cap:cadCap(mobile),buf:buf,name:file.name,isDxf:/\.dxf$/i.test(file.name)},[buf])})}
async function openCad(file){var C;try{C=await cadRead(file)}catch(e){S.opn=null;if(e.message)toast(e.message,8000);return}cadShow(C,file,C.fp)}

