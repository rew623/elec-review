/* ===================== CAD 원본(DWG·DXF) 열기: libredwg-web(WebAssembly, GPL-3.0)으로 기기 안에서 읽는다 ===================== */
/* 블록(등기구·콘센트 심벌)은 '세는' 게 아니라 '읽는다' — 블록 이름별 삽입 개수가 정확한 수량 */
var CADW=null;
function cadProg(step,pct){var o=$('cadProg');if(!o){o=document.createElement('div');o.id='cadProg';o.className='cadprog';o.innerHTML='<div class="cadprog-box"><b>CAD 파일 여는 중</b><div class="mini" id="cadProgT"></div><div class="fl-pbar"><span id="cadProgB"></span></div><div class="mini">처음 한 번만 읽고, 다음부터는 이 기기에 기억한 것으로 바로 열려요.</div><button type="button" id="cadProgX">취소</button></div>';document.body.appendChild(o);$('cadProgX').addEventListener('click',function(){if(CADW){CADW.terminate();CADW=null}cadProgEnd();setStatus('CAD 열기를 취소했어요.')})}
  $('cadProgT').textContent=step;$('cadProgB').style.width=(pct||0)+'%'}
function cadProgEnd(){var o=$('cadProg');if(o)o.remove()}
/* CAD 판독기 다시 쓰기: 한 번 띄운 작업자를 남겨 두면 다음 파일부터 판독기 준비(약 2초)를 건너뛴다. 큰 파일(40MB↑) 뒤에는 메모리를 돌려주려고 끈다 */
var CADIDLE=null;
function cadTake(){if(CADIDLE){var w=CADIDLE;CADIDLE=null;return w}return new Worker('cad-worker.js',{type:'module'})}
function cadWarm(){if(CADIDLE||CADW)return;try{var w=new Worker('cad-worker.js',{type:'module'});w.onerror=function(){if(CADIDLE===w)CADIDLE=null;w.terminate()};w.postMessage({warm:true});CADIDLE=w}catch(e){}}
var CADVER=2,CADPV=5;/* CADPV: 판독 방식이 바뀌면 올림 → 기억해 둔 것을 다시 읽음. 5 = v12.6 글자 크기·폭(글꼴마다), 4 = v12.4 닫힌 선의 마지막 변·해치·지시선·점선까지 */
function cadCap(mobile){var g=navigator.deviceMemory||8;return mobile?3e6:g>=8?14e6:6e6}
/* DWG·DXF 읽기: 전에 읽은 파일이면 기억해 둔 결과를, 아니면 작업자(cad-worker)로 판독. 돌려주는 값 = 도면 자료 C(C.fp = 파일 지문) */
async function cadRead(file){
  var mb=file.size/1048576,mobile=/Android|iPhone|iPad/i.test(navigator.userAgent);
  var old=null,fp=await fileFp(file).catch(function(){return null});if(fp){var sv=await CADSAVE.get(fp).catch(function(){return null});if(sv&&sv.v===CADVER){if(sv.pv===CADPV){sv.name=file.name;sv.fp=fp;return sv}old=sv/* 전 방식으로 읽어 둔 것: 저장한 자리를 옮기는 데 쓰고 버림 */}}
  if(mb>(mobile?90:400)&&!confirm('파일이 '+Math.round(mb)+'MB예요. '+(mobile?'폰에서는 메모리가 모자라 실패할 가능성이 커요.':'열기에 몇 분 걸리고 메모리를 많이 써요.')+'\n\nCAD에서 필요한 시트만 따로 저장(WBLOCK)해 열면 빠르고 확실해요.\n그래도 열어 볼까요?'))throw new Error('');
  if(CADW){CADW.terminate();CADW=null}
  cadProg('파일 불러오는 중…',2);
  var buf;try{buf=await file.arrayBuffer()}catch(e){cadProgEnd();throw new Error('파일을 읽지 못했어요(메모리 부족일 수 있어요).')}
  try{ls('ed-cad-used',1);CADW=cadTake()}catch(e){cadProgEnd();throw new Error('이 브라우저는 CAD 열기를 지원하지 않아요. 크롬·엣지·삼성인터넷 최신 버전을 써 주세요.')}
  var w=CADW;
  return new Promise(function(ok,no){
    w.onerror=function(){if(CADW!==w)return;CADW=null;w.terminate();cadProgEnd();no(new Error('CAD 판독기를 불러오지 못했어요(인터넷 연결 필요).'))};
    w.onmessage=function(ev){var m=ev.data;if(CADW!==w)return;
      if(m.type==='step'){cadProg(m.step,m.pct);return}if(m.type==='warm')return;
      CADW=null;cadProgEnd();if(m.type!=='err'&&mb<40&&!CADIDLE){w.onmessage=null;w.onerror=null;CADIDLE=w}else w.terminate();
      if(m.type==='err'){no(new Error(m.msg==='EMPTY'?'이 파일에는 그려 보여 줄 것이 없어요(빈 도면이거나 3차원 입체만 들어 있어요).':m.msg==='XREF'?'이 파일은 다른 DWG(외부참조)를 불러오는 껍데기라 보여 줄 것이 없어요. CAD에서 결합(BIND)해 저장한 파일을 열어 주세요.':m.msg==='READ'?'이 CAD 파일을 읽지 못했어요. AutoCAD에서 2018 이하 형식 DWG나 DXF로 다시 저장해 보세요.':m.msg==='MEM'?'파일이 너무 커서 메모리가 모자라요. CAD에서 필요한 시트만 따로 저장(WBLOCK)해 열어 주세요.':'CAD 파일을 여는 중 문제가 생겼어요: '+m.msg));return}
      m.C.fp=fp;m.C.pv=CADPV;if(old){m.C.ofr=old.ofr||cxFr(old);m.C.opg=cxPgMap(old,m.C);try{cxErMig(old,m.C,fp)}catch(e){try{console.warn('cxErMig',e)}catch(x){}}old=null}ok(m.C);if(fp)setTimeout(function(){CADSAVE.put(fp,m.C,file).then(function(){if(S.cad===m.C)setStatus('CAD 열기 완료 · '+file.name+' · 이 기기에 기억해 뒀어요. 다음부터는 바로 열려요')}).catch(function(e){try{console.warn('CADSAVE',e)}catch(x){}toast(e&&e.message==='SIZE'?'도면이 아주 커서 이 기기에 기억하지 못했어요. 다음에도 처음처럼 읽어요.':'저장 공간이 모자라 이 도면을 기억하지 못했어요. 다음에도 처음처럼 읽어요(디스크 여유를 확인해 주세요).',7000)})},300)};
    w.postMessage({cap:cadCap(mobile),buf:buf,name:file.name,isDxf:/\.dxf$/i.test(file.name)},[buf])})}
async function openCad(file){var C;try{C=await cadRead(file)}catch(e){if(e.message)toast(e.message,8000);return}cadShow(C,file,C.fp)}
/* ===================== 등기구 배광(IES LM-63) 읽기 ===================== */
function parseIES(txt){
  var lines=String(txt).split(/\r?\n/),i=0;while(i<lines.length&&!/^TILT\s*=/.test(lines[i].trim()))i++;
  if(i>=lines.length)throw new Error('IES 형식이 아니에요(TILT 줄 없음)');
  var tilt=lines[i].trim().split('=')[1].trim();i++;if(tilt==='INCLUDE')i+=4;
  var nums=lines.slice(i).join(' ').trim().split(/[\s,]+/).map(Number).filter(function(x){return !isNaN(x)});
  var p=0,nl=nums[p++],lm=nums[p++],mult=nums[p++],nv=nums[p++],nh=nums[p++];p+=2;p+=3;p+=3;
  var va=nums.slice(p,p+nv);p+=nv;var ha=nums.slice(p,p+nh);p+=nh;
  var cd=[];for(var h=0;h<nh;h++){cd.push(nums.slice(p,p+nv).map(function(c){return c*mult}));p+=nv}
  /* 수평각 평균(대칭 근사) */
  var avg=va.map(function(_,j){var s=0;cd.forEach(function(r){s+=r[j]||0});return s/cd.length});
  /* 전광속: 아래 반구 적분(평균 배광으로) */
  var F=0;for(var j=1;j<va.length;j++){var a0=va[j-1]*Math.PI/180,a1=va[j]*Math.PI/180;F+=2*Math.PI*(avg[j-1]+avg[j])/2*(Math.cos(a0)-Math.cos(a1))}
  var lmTot=lm>0?lm*nl:F;
  return {va:va,cd:avg,lm:Math.round(lmTot),F:Math.round(F)};
}
function iesI(ies,th){/* th: 연직각(도) */var v=ies.va,c=ies.cd;if(th<=v[0])return c[0];for(var i=1;i<v.length;i++)if(th<=v[i])return c[i-1]+(c[i]-c[i-1])*(th-v[i-1])/(v[i]-v[i-1]);return 0}

