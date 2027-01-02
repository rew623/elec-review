/* ===================== 산출서·집계표(xlsx) 비교 ===================== */
/* xlsx = zip 안의 XML. 브라우저 기본 기능(DecompressionStream·DOMParser)으로 기기 안에서만 읽는다 */
async function unzipEntries(buf){
  var dv=new DataView(buf),u8=new Uint8Array(buf),e=-1;
  for(var i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-70000);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}
  if(e<0)throw new Error('zip 아님');
  var n=dv.getUint16(e+10,true),p=dv.getUint32(e+16,true),out={},td=new TextDecoder(),tf=new TextDecoder('utf-8',{fatal:true}),te=new TextDecoder('euc-kr');
  for(var k=0;k<n;k++){
    var meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
    var nb=u8.subarray(p+46,p+46+nl),name;/* 알집·윈도우가 만든 압축은 이름이 cp949 */if(dv.getUint16(p+8,true)&0x800)name=td.decode(nb);else try{name=tf.decode(nb)}catch(er){name=te.decode(nb)}p+=46+nl+xl+cl;
    out[name]={meth:meth,csz:csz,off:off};
  }
  return {get:async function(name){var f=out[name];if(!f)return null;
    var lo=f.off,ds=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true),raw=u8.subarray(ds,ds+f.csz);
    if(f.meth===0)return td.decode(raw);
    var st=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return await new Response(st).text()},bin:async function(name){var f=out[name];if(!f)return null;
    var lo=f.off,ds=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true),raw=u8.subarray(ds,ds+f.csz);
    if(f.meth===0)return raw.slice();
    var st=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(st).arrayBuffer())},names:Object.keys(out)};
}
/* 엑셀(xlsx) 읽기 — 큰 내역서(수 MB)도 빠르게: XML을 DOM으로 만들지 않고 글자 그대로 훑는다(예전 DOM 방식보다 수십 배 빠름, 결과는 같음). 이상하면 readXlsxDom으로 */
function xmlUnesc(s){return s.indexOf('&')<0?s:s.replace(/&(lt|gt|amp|quot|apos|#\d+|#x[0-9a-fA-F]+);/g,function(m,e){return e==='lt'?'<':e==='gt'?'>':e==='amp'?'&':e==='quot'?'"':e==='apos'?"'":e[1]==='x'?String.fromCodePoint(parseInt(e.slice(2),16)):String.fromCodePoint(+e.slice(1))})}
function xmlAttr(a,n){var m=a.match(new RegExp('(?:^|\\s)'+n+'="([^"]*)"'));return m?m[1]:null}
async function readXlsx(buf){
  var z=await unzipEntries(buf);
  var ss=[],sx=await z.get('xl/sharedStrings.xml');
  if(sx){var re=/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>|<(?:\w+:)?si\/>/g,m;while((m=re.exec(sx))){var t='',body=m[1]||'',r2=/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g,mm;while((mm=r2.exec(body)))t+=xmlUnesc(mm[1]);ss.push(t)}}
  var wb=await z.get('xl/workbook.xml'),rel=await z.get('xl/_rels/workbook.xml.rels'),rm={};
  if(rel){var rr=/<(?:\w+:)?Relationship\b([^>]*)>/g,q;while((q=rr.exec(rel)))rm[xmlAttr(q[1],'Id')]=xmlAttr(q[1],'Target')}
  var list=[],sr=/<(?:\w+:)?sheet\b([^>]*)\/?>/g,q2;if(wb)while((q2=sr.exec(wb)))list.push({name:xmlUnesc(xmlAttr(q2[1],'name')||''),rid:xmlAttr(q2[1],'r:id')});
  var sheets=[];
  for(var i=0;i<list.length;i++){
    var tg=(rm[list[i].rid]||('worksheets/sheet'+(i+1)+'.xml')).replace(/^\/?xl\//,'').replace(/^\//,'');
    var xml=await z.get('xl/'+tg);if(!xml)continue;
    var rows=[],rowRe=/<(?:\w+:)?row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g,rm2;
    while((rm2=rowRe.exec(xml))){/* 빈 줄은 파일에 안 적히기도 한다 → 줄 번호가 엑셀과 같게 채운다 */var rn=rm2[1].match(/\sr="(\d+)"/);if(rn&&rn[1]-1>rows.length&&rn[1]-rows.length<3000)while(rows.length<rn[1]-1)rows.push([]);var row=[],cellRe=/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g,cm,body2=rm2[2]||'';
      while((cm=cellRe.exec(body2))){var at=cm[1],inner=cm[2]||'',ref=xmlAttr(at,'r')||'',mr=ref.match(/^([A-Z]+)/),col=0;if(mr)for(var j=0;j<mr[1].length;j++)col=col*26+mr[1].charCodeAt(j)-64;col--;
        var t2=xmlAttr(at,'t'),vm=inner.match(/<(?:\w+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?v>/),v=vm?xmlUnesc(vm[1]):null,val=null;
        if(t2==='s'&&v!=null)val=ss[+v];
        else if(t2==='inlineStr'){var im=inner.match(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/);val=im?xmlUnesc(im[1]):''}
        else if(v!=null){val=t2==='str'||t2==='e'?v:parseFloat(v);if(typeof val==='number'&&isNaN(val))val=v}
        if(col>=0)row[col]=val}
      rows.push(row)}
    sheets.push({name:list[i].name,rows:rows});
  }
  return sheets;
}
function floorKey(s){
  s=String(s||'').replace(/\s+/g,'');
  var m;
  if(/PIT|피트/i.test(s))return 'PIT';
  if(/RF|옥탑|옥상층|지붕|PH/i.test(s))return 'RF';
  if((m=s.match(/(?:B|지하)(\d+)/i)))return 'B'+m[1];
  if((m=s.match(/(\d+)(?:F|층)/i)))return m[1]+'F';
  return null;
}
function floorName(k){return k==='PIT'?'PIT층':k==='RF'?'옥탑층':/^B/.test(k)?'지하'+k.slice(1)+'층':k?k.replace('F','층'):'?'}
var FIX_RE=/조명기구\s*["“”']?\s*([A-Z]\d?)\s*["“”']?/;
function parseBoq(sheets,fname){
  var res={name:fname,floors:{},spec:{},kind:''};
  function add(f,t,q){if(!f||!t||!(q>0))return;var F=res.floors[f]||(res.floors[f]={});F[t]=(F[t]||0)+q}
  /* ① 집계표: 머리줄에 층 칸(1F·2F·PIT·RF… 또는 '1F 조명기구')이 있는 표 */
  sheets.forEach(function(sh){
    var hdr=null;
    sh.rows.forEach(function(r){
      if(!r)return;
      var cells=r.map(function(x){return x==null?'':String(x)});
      if(cells.some(function(x){return /품\s*명/.test(x)})){
        var fc={};cells.forEach(function(x,i){var f=floorKey(x);if(f&&x.length<14){var light=/조명/.test(x);if(!fc[f]||light&&!fc[f].light)fc[f]={i:i,light:light}}});
        hdr=Object.keys(fc).length?fc:null;return;
      }
      if(!hdr)return;
      var nm=cells.filter(function(x){return FIX_RE.test(x)})[0];if(!nm)return;
      var t=nm.match(FIX_RE)[1],ni=cells.indexOf(nm),sp=cells.slice(ni+1).filter(function(x){return /\d\s*W|LED/i.test(x)})[0];
      if(sp&&!res.spec[t])res.spec[t]=sp.trim();
      Object.keys(hdr).forEach(function(f){var v=r[hdr[f].i];if(typeof v==='number')add(f,t,v)});
      res.kind='집계표';
    });
  });
  if(Object.keys(res.floors).length)return res;
  /* ② 산출서: 줄 끝에 '1F 조명기구' 같은 구분이 붙은 산출 줄 */
  sheets.forEach(function(sh){
    sh.rows.forEach(function(r){
      if(!r)return;
      var cells=r.map(function(x){return x==null?'':String(x)}),nm=cells.filter(function(x){return FIX_RE.test(x)})[0];if(!nm)return;
      var lab=null,li=-1;for(var i=cells.length-1;i>=0;i--){if(/조명/.test(cells[i])&&floorKey(cells[i])){lab=cells[i];li=i;break}}
      if(!lab)return;
      var q=null;for(var j=li-1;j>=0;j--){if(typeof r[j]==='number'){q=r[j];break}}
      var t=nm.match(FIX_RE)[1],sp=cells.filter(function(x){return /^LED\s*\d+\s*W$/i.test(x.trim())})[0];
      if(sp&&!res.spec[t])res.spec[t]=sp.trim();
      add(floorKey(lab),t,q);res.kind='산출서';
    });
  });
  return res;
}
var BOQ=null;try{BOQ=JSON.parse(localStorage.getItem('ed-boq')||'null')}catch(e){}
function boqSave(){try{localStorage.setItem('ed-boq',JSON.stringify(BOQ))}catch(e){}}
async function loadBoqFile(f){
  try{
    var sheets=await readXlsx(await f.arrayBuffer()),b=parseBoq(sheets,f.name);
    if(!Object.keys(b.floors).length){toast('이 파일에서 조명기구 "A"… 같은 줄을 층별로 찾지 못했어요. 공종별 집계표나 산출서(xlsx)를 넣어 주세요.',6000);return}
    BOQ=b;boqSave();renderAutoPanel();
    toast(b.kind+'에서 '+Object.keys(b.floors).map(floorName).join('·')+' 조명기구 수량을 읽었어요.',4000);
  }catch(e){toast('xlsx를 읽지 못했어요: '+e.message,6000)}
}
/* 도면 쪽: 전등표가 있는 쪽마다 층·타입별 (표 수량, 자동 집계) 저장 */
var LEGRES={};
function legKey(){return 'ed-leg-'+scanKey()}
function legLoad(){try{LEGRES=JSON.parse(localStorage.getItem(legKey())||'{}')||{}}catch(e){LEGRES={}}}
function pageFloor(){
  var t=(S.texts||[]).map(function(x){return x.s}).join(' ').replace(/\s+/g,' ');
  var m=t.match(/(지하\s*\d+\s*층|\d+\s*층|옥탑층|PIT층|지붕층)[^"]{0,6}전등설비\s*평면도/);
  return m?floorKey(m[1]):null;
}
function legStore(){
  var A=S.auto;if(!A||A.mode!=='legend'||A.busy||!scanKey())return;
  if(!LEGRES.__k||LEGRES.__k!==scanKey()){legLoad();LEGRES.__k=scanKey()}
  var f=pageFloor();
  LEGRES[S.pageNum]={floor:f,pn:S.pageName||'',items:A.items.map(function(g){return {type:g.type,desc:g.desc||'',qty:g.qty,n:count(g),bare:!!g.bare}})};
  try{localStorage.setItem(legKey(),JSON.stringify(LEGRES))}catch(e){}
}
function boqQ(F,types){if(!F)return null;var s=0,any=false;types.forEach(function(t){if(F[t]!=null){s+=F[t];any=true}});return any?s:0}
function wNum(s){var m=String(s||'').match(/(\d+(?:\.\d+)?)\s*W/i);return m?parseFloat(m[1]):null}
function judge(r){
  var b=r.boq,q=r.qty,n=r.n,out=[];
  if(b==null)out.push(['산출서에 없음','bad']);
  else if(q!=null&&q===b&&n===b)out.push(['일치','ok']);
  else if(n===b&&q!==b&&q!=null)out.push(['도면 표 확인 — 자동 집계는 산출서와 같음','warn']);
  else if(q===b&&n!==b)out.push(['자동 집계 확인(‘보기’로 보정)','warn']);
  else if(q==null&&n===b)out.push(['일치(도면 표 없음)','ok']);
  else out.push(['셋 다 다름 — 직접 확인','bad']);
  if(r.wd!=null&&r.wb!=null&&r.wd!==r.wb&&(r.boq||r.qty))out.push(['규격 다름: 도면 '+r.wd+'W / 산출 '+r.wb+'W','bad']);
  return out;
}
function boqRows(pr){
  var F=BOQ&&pr.floor?BOQ.floors[pr.floor]:null,rows=[],seen={},cov={};
  pr.items.forEach(function(it){if(it.bare)it.type.split('·').forEach(function(t){cov[t]=1})});
  pr.items.forEach(function(it){
    var types=it.type.split('·');types.forEach(function(t){seen[t]=1});
    if(!it.bare&&it.qty===0&&it.n===0&&!boqQ(F,types))return;
    var r={type:(it.bare?'기호 없음(':'')+it.type+(it.bare?')':''),qty:it.bare?null:it.qty,n:it.n,boq:boqQ(F,types),wd:it.bare?null:wNum(it.desc),wb:types.length===1&&BOQ?wNum(BOQ.spec[types[0]]):null};
    if(it.bare){var tq=pr.items.filter(function(o){return !o.bare&&types.indexOf(o.type)>=0}).reduce(function(a,o){return a+(o.qty||0)},0);r.qty=tq||null}
    if(!it.bare&&types.every(function(t){return cov[t]})){r.n=null;r.j=r.boq==null?[['산출서에 없음','bad']]:r.qty===r.boq?[['도면 표 = 산출 (자동 집계는 아래 ‘기호 없음’ 줄에 합산)','ok']]:[['도면 표 확인 — 산출서와 다름','warn']];
      if(r.wd!=null&&r.wb!=null&&r.wd!==r.wb&&(r.boq||r.qty))r.j.push(['규격 다름: 도면 '+r.wd+'W / 산출 '+r.wb+'W','bad'])}
    else r.j=judge(r);
    rows.push(r);
  });
  if(F)Object.keys(F).forEach(function(t){if(!seen[t]&&F[t]){var r={type:t,qty:null,n:null,boq:F[t]};r.j=[['도면 전등표에 없는 타입','bad']];rows.push(r)}});
  return rows;
}
function boqTable(rows){
  var c={ok:'#2b8a3e',warn:'#e67700',bad:'#c92a2a'};
  return '<table class="sum"><tr><th>타입</th><th class="n">도면 표</th><th class="n">자동</th><th class="n">산출</th><th>판정</th></tr>'+rows.map(function(r){
    return '<tr><td><b>'+esc(r.type)+'</b></td><td class="n">'+(r.qty==null?'-':r.qty)+'</td><td class="n">'+(r.n==null?'-':r.n)+'</td><td class="n">'+(r.boq==null?'-':r.boq)+'</td><td>'+r.j.map(function(j){return '<span class="mini" style="color:'+c[j[1]]+'">'+esc(j[0])+'</span>'}).join('<br>')+'</td></tr>'}).join('')+'</table>';
}
function boqHtml(){
  var h='<div style="margin-top:14px;border-top:1px solid var(--line,#ddd);padding-top:10px"><h2 style="margin:0 0 6px">산출서·내역 비교</h2>';
  var f=pageFloor();
  if(!BOQ){
    h+='<div class="mini">공종별 집계표나 수량산출서(xlsx)를 불러오면 이 층의 <b>도면 표 · 자동 집계 · 산출 수량</b>을 타입별로 나란히 비교합니다. 파일은 이 기기 안에서만 읽고 어디로도 보내지 않아요.</div>';
  }else{
    h+='<div class="mini">'+esc(BOQ.name)+' ('+esc(BOQ.kind)+') · 층: '+Object.keys(BOQ.floors).map(floorName).join(', ')+'</div>';
    if(!f)h+='<div class="mini" style="color:#e67700">이 쪽 도면 제목에서 층(1층·2층·옥탑층…)을 못 읽었어요.</div>';
    else{
      var pr={floor:f,items:S.auto.items.map(function(g){return {type:g.type,desc:g.desc||'',qty:g.qty,n:count(g),bare:!!g.bare}})};
      h+='<div class="mini" style="margin:4px 0"><b>'+floorName(f)+'</b> 비교</div>'+boqTable(boqRows(pr));
    }
  }
  h+='<div class="g3" style="margin-top:8px"><label class="btn" style="text-align:center;cursor:pointer">'+(BOQ?'다른 파일':'산출서 불러오기')+'<input type="file" id="boqFile" accept=".xlsx,.xlsm,.xls" hidden></label>'+(BOQ?'<button type="button" id="boqAll">전체 층 비교</button><button type="button" id="boqCopy">비교표 복사</button>':'')+'</div>';
  h+='<details class="mini" style="margin-top:8px"><summary>도면·내역 비교 순서(권장)</summary><ol style="padding-left:18px;margin:6px 0">'+
    '<li>도면 PDF를 올리고 전등 평면도 쪽마다 자동 집계를 봅니다.</li>'+
    '<li>타입별 ‘보기’로 잘못 잡은 것을 ‘보정’으로 빼고 더해 <b>도면 수량을 먼저 확정</b>합니다(전등표와 다르면 전등표 오타일 수도 있음).</li>'+
    '<li>산출서·집계표를 불러와 층·타입별로 비교합니다. 판정: <b>도면 표 확인</b>=자동 집계와 산출서는 같고 도면 표만 다름(표 오타 가능성), <b>자동 집계 확인</b>=표와 산출서는 같고 인식이 틀림, <b>셋 다 다름</b>=직접 세어 확인.</li>'+
    '<li>규격(W)도 도면 전등표와 내역 규격이 같은지 봅니다(관급자재 발주 전 확인).</li>'+
    '<li>모든 층을 본 뒤 ‘전체 층 비교’ → ‘비교표 복사’로 엑셀에 붙여 검토 의견서를 만듭니다.</li></ol></details>';
  h+=flowChips([['design','boq','수량산출·내역 검토'],['design','drw','도면 검토'],['build','light','조명 시공·감독']]);
  return h+'<div id="boqAllBox"></div></div>';
}
function boqAllRows(){
  legLoad();var out=[],floors={};
  Object.keys(LEGRES).forEach(function(p){if(p==='__k')return;var pr=LEGRES[p];if(pr.floor)floors[pr.floor]=floors[pr.floor]||{p:p,pr:pr}});
  if(BOQ)Object.keys(BOQ.floors).forEach(function(f){floors[f]=floors[f]||null});
  Object.keys(floors).sort().forEach(function(f){
    var x=floors[f];
    if(!x){Object.keys(BOQ.floors[f]).forEach(function(t){out.push({floor:f,pn:'',type:t,qty:null,n:null,boq:BOQ.floors[f][t],j:[['이 층 전등 도면을 아직 안 봤거나 전등표가 없음','warn']]})});return}
    boqRows(x.pr).forEach(function(r){r.floor=f;r.pn=x.pr.pn;out.push(r)});
  });
  return out;
}
function bindBoq(box){
  var fi=box.querySelector('#boqFile');if(fi)fi.addEventListener('change',function(){if(fi.files[0])loadBoqFile(fi.files[0])});
  var ab=box.querySelector('#boqAll');if(ab)ab.addEventListener('click',function(){
    var rows=boqAllRows(),bx=$('boqAllBox'),by={};
    rows.forEach(function(r){(by[r.floor]||(by[r.floor]=[])).push(r)});
    bx.innerHTML=Object.keys(by).map(function(f){return '<div class="mini" style="margin:10px 0 4px"><b>'+floorName(f)+'</b> '+esc(by[f][0].pn||'')+'</div>'+boqTable(by[f])}).join('')||'<div class="mini">아직 집계한 전등 평면도가 없어요. 각 층 전등 평면도 쪽을 한 번씩 열어 주세요.</div>';
  });
  var cb=box.querySelector('#boqCopy');if(cb)cb.addEventListener('click',function(){
    var rows=[['층','도면','타입','도면 표','자동 집계','산출 수량','판정']];
    boqAllRows().forEach(function(r){rows.push([floorName(r.floor),r.pn||'',r.type,r.qty==null?'':r.qty,r.n==null?'':r.n,r.boq==null?'':r.boq,r.j.map(function(j){return j[0]}).join(' / ')])});
    copyText(rows.map(function(r){return r.join('\t')}).join('\n'));
  });
}
function renderAutoPanel(){
  var box=$('autoPanel');if(!box)return;var A=S.auto,h='';
  var manualP=$('manualPanels');if(manualP)manualP.hidden=!!(A&&A.mode==='legend');
  if(!S.segs.length){box.innerHTML='<h2>자동 분석</h2><div class="empty">위에서 도면을 고르면, 그 도면 종류에 맞게 자동으로 분석합니다.<br>· 전등·전열 평면도 → 전등표를 읽어 타입별 개수<br>· 분전반 결선도 → 차단기 종류·용량별 수량<br>· 간선 평면도 → 케이블 번호를 규격별 색으로</div>';return}
  if(S.cad&&(!A||!A.mode||A.mode==='panel'||A.mode==='cable')){box.innerHTML='';return}
  if(!A||!A.mode){box.innerHTML='<h2>자동 분석</h2><div class="empty">이 도면에서는 전등표·차단기·간선 번호를 찾지 못했습니다. 세고 싶은 심벌을 도면에서 눌러 보세요.</div>';return}
  if(A.mode==='legend'){
    h='<h2>전등표 자동 집계 '+(A.busy?'<span class="mini">(계산 중…)</span>':'')+'</h2>';
    h+='<div class="atbl">';
    A.items.forEach(function(g){
      var n=count(g),act=S.active===g.id;
      h+='<div class="arow'+(act?' act':'')+'" data-g="'+g.id+'"><span class="sw" style="background:'+g.color+'"></span><div class="an"><b>'+(g.bare?'기호 없는 등기구 ('+esc(g.type)+')':esc(g.type)+'형')+'</b> <span class="mini">'+esc(g.desc||'')+'</span>'+(g.note?'<div class="mini" style="color:#e67700">'+esc(g.note)+'</div>':'')+(g.simple&&g.status!=='none'?'<div class="mini">'+(g.lfilter?'선 하나 모양 — 옆에 스위치 소문자가 있고 등기구 선 굵기인 것만 셈(배선 제외)':'선 하나 모양이라 다른 선이 섞일 수 있음')+'</div>':'')+'</div>'+
        '<div class="aq"><b>'+n+'</b><span class="mini">/ 표 '+(g.qty==null?'-':g.qty)+'</span></div>'+stLabel(g)+
        '<div class="ab"><button type="button" data-go="'+g.id+'"'+(S.focusOnly===g.id?' class="on"':'')+'>'+(S.focusOnly===g.id?'모두 보기':'보기')+'</button><button type="button" data-as="'+g.id+'">'+(g.status==='none'?'도면에서 지정':'다시 지정')+'</button></div></div>';
    });
    h+='</div><div class="mini" style="margin-top:8px">‘보기’를 누르면 그 타입으로 인식한 것만 도면에 남습니다(다시 누르면 모두). 틀린 동그라미는 도면에서 눌러 ‘이건 빼기’, 빠진 것은 도구 › ‘빠진 것 넣기·빼기’로 고쳐요. ‘지정’은 도면에서 그 심벌 하나를 네모로 감싸면 그 모양으로 다시 셉니다.</div>'+
      '<div class="g3" style="margin-top:8px"><button type="button" id="aCopy">집계표 복사</button><button type="button" id="aAll">모두 보기</button></div>'+(A.busy?'':boqHtml());
    box.innerHTML=h;
    box.querySelectorAll('[data-go]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();var id=+b.dataset.go;
      if(S.focusOnly===id){S.focusOnly=null;S.active=null;S.groups.forEach(function(g){g.show=true});fitView();renderAutoPanel();draw();return}
      S.focusOnly=id;S.active=id;S.groups.forEach(function(g){g.show=g.id===id});var g=S.groups.filter(function(x){return x.id===id})[0];var pts=g.hits.filter(function(x){return !x.off});if(pts.length)zoomToPts(pts);else fitView();renderAutoPanel();draw();toast(g.type+'형으로 인식한 것만 표시합니다('+count(g)+'개). 다시 누르면 모두 보기.',3500)})});
    box.querySelectorAll('[data-as]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();S.assign=+b.dataset.as;var g=S.groups.filter(function(x){return x.id===S.assign})[0];setMode('sel');toast('도면을 확대한 뒤, '+g.type+'형 심벌 하나를 네모로 감싸 주세요.',5000)})});
    $('aAll').addEventListener('click',function(){S.groups.forEach(function(g){g.show=true});S.active=null;S.focusOnly=null;fitView();renderAutoPanel();draw()});
    if(!A.busy){bindBoq(box);legStore()}
    $('aCopy').addEventListener('click',function(){var rows=[['도면','타입','설명','찾은 수','표 수량','차이','상태']];A.items.forEach(function(g){var n=count(g);rows.push([S.pageName||S.pageNum,g.type,g.desc,n,g.qty==null?'':g.qty,g.qty==null?'':n-g.qty,{auto:'자동',manual:'지정',guess:'추정',none:'못 찾음'}[g.status]])});copyText(rows.map(function(r){return r.join('\t')}).join('\n'))});
    return;
  }
  if(A.mode==='panel'){
    var T=brkTable(A.brk),cats={};A.brk.forEach(function(b){cats[b.cat]=(cats[b.cat]||0)+1});
    var pnls=(S.an&&S.an.panels||[]).filter(function(p){return p.page===S.pageNum});
    h='<h2>이 쪽의 분전반·차단기</h2>';
    if(pnls.length)h+='<div class="mini">'+pnls.map(function(p){return '<b>'+esc(p.name)+'</b> '+esc(p.loc||'')+(p.main?' · 인입 '+(p.main.type||'')+' '+p.main.af+'/'+p.main.at+'A':'')+' · 분기 '+p.br.length+' (예비 '+p.sp+')'}).join('<br>')+'</div>';
    h+='<div class="chips" style="margin:8px 0">'+Object.keys(cats).map(function(c){return '<span class="chip" style="border-color:'+BRK_CAT[c][1]+';color:'+BRK_CAT[c][1]+'">■ '+BRK_CAT[c][0]+' '+cats[c]+'</span>'}).join('')+'</div>';
    h+='<table class="sum"><tr><th>차단기</th><th class="n">수량</th></tr>'+T.map(function(r){return '<tr class="pk'+(A.sel===r.key?' act':'')+'" data-k="'+esc(r.key)+'"><td><span class="sw" style="display:inline-block;background:'+BRK_CAT[r.cat][1]+'"></span> '+esc(r.key)+'</td><td class="n">'+r.n+'</td></tr>'}).join('')+'<tr><td><b>합계</b></td><td class="n"><b>'+A.brk.length+'</b></td></tr></table>';
    h+='<div class="g3" style="margin-top:8px"><button type="button" id="pAll">모두 보기</button><button type="button" id="pCopy">이 쪽 집계 복사</button><button type="button" id="pTotal">전체 분전반 집계 복사</button></div><div class="mini" style="margin-top:6px">표의 줄을 누르면 그 차단기만 도면에 표시됩니다.</div>';
    box.innerHTML=h;
    box.querySelectorAll('tr[data-k]').forEach(function(tr){tr.addEventListener('click',function(){A.sel=A.sel===tr.dataset.k?null:tr.dataset.k;zoomToPts(A.brk.filter(function(b){return !A.sel||b.key===A.sel}));renderAutoPanel();draw()})});
    $('pAll').addEventListener('click',function(){A.sel=null;fitView();renderAutoPanel();draw()});
    $('pCopy').addEventListener('click',function(){copyText([['도면','차단기','수량']].concat(T.map(function(r){return [S.pageName||S.pageNum,r.key,r.n]})).map(function(r){return r.join('\t')}).join('\n'))});
    $('pTotal').addEventListener('click',copyAllPanels);
    return;
  }
  if(A.mode==='cable'){
    var g={};A.tags.forEach(function(t){(g[t.no]||(g[t.no]={row:t.row,n:0,color:t.color})).n++});
    var nos=Object.keys(g).map(Number).sort(function(a,b){return a-b});
    var sizes={};nos.forEach(function(n){var c=g[n].row.cable;if(c&&c.size)sizes[c.size]=1});
    h='<h2>이 쪽의 간선 케이블</h2><div class="chips" style="margin-bottom:8px">'+Object.keys(sizes).map(Number).sort(function(a,b){return b-a}).map(function(s){return '<span class="chip" style="border-color:'+sizeColor(s)+';color:'+sizeColor(s)+'">● '+s+'㎟</span>'}).join('')+'<span class="chip" style="border-color:#7048e8;color:#7048e8">▭ 트레이 표기 '+A.trays.length+'</span></div>';
    h+='<div class="atbl">'+nos.map(function(n){var r=g[n].row,rv=S.rev&&S.rev.cables.filter(function(c){return c.no===n})[0];
      return '<div class="arow'+(A.sel===n?' act':'')+'" data-c="'+n+'"><span class="sw" style="background:'+g[n].color+'"></span><div class="an"><b>#'+n+'</b> '+esc((r.to||'')+' ← '+(r.from||''))+'<div class="mini">'+esc(r.cableTxt||'')+'</div></div><div class="aq"><b>'+g[n].n+'</b><span class="mini">곳</span></div>'+(rv?badge(rv.sev):'')+'</div>'}).join('')+'</div>';
    h+='<div class="g3" style="margin-top:8px"><button type="button" id="cAll">모두 보기</button></div><div class="mini" style="margin-top:6px">줄을 누르면 그 케이블 번호와 FROM·TO 분전반이 도면에 표시됩니다. 판정 내용은 ‘간선·분전반 표’ 탭에 있어요.</div>';
    box.innerHTML=h;
    box.querySelectorAll('[data-c]').forEach(function(d){d.addEventListener('click',function(){var n=+d.dataset.c;A.sel=A.sel===n?null:n;var row=S.an.sched.filter(function(r){return r.no===n})[0],pts=A.tags.filter(function(t){return !A.sel||t.no===n});if(A.sel&&row){var ks=[panelKey(row.from)].concat(toList(row.to));A.labels.forEach(function(l){if(ks.indexOf(l.k)>=0)pts.push(l)})}zoomToPts(pts);renderAutoPanel();draw()})});
    $('cAll').addEventListener('click',function(){A.sel=null;fitView();renderAutoPanel();draw()});
  }
}
function copyText(txt){
  function fb(){var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('복사했습니다. 엑셀에 붙여넣으세요.')}catch(e){toast('복사하지 못했습니다.')}document.body.removeChild(ta)}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){toast('복사했습니다. 엑셀에 붙여넣으세요.')},fb);else fb();
}
function copyAllPanels(){
  var P=(S.an&&S.an.panels)||[],rows=[['분전반','도면','위치','구분','차단기','수량']],tot={};
  P.forEach(function(p){
    var all=(p.main?[p.main]:[]).concat(p.br),m={};
    all.forEach(function(b){var k=(b.type||'?')+' '+(b.poles?b.poles+'P ':'')+b.af+'AF/'+b.at+'AT',isMain=b===p.main;var kk=(isMain?'인입':'분기')+'|'+k;m[kk]=(m[kk]||0)+1;tot[k]=(tot[k]||0)+1});
    Object.keys(m).forEach(function(kk){var a=kk.split('|');rows.push([p.name,p.no?shNo(p.no):'',p.loc||'',a[0],a[1],m[kk]])});
  });
  rows.push([]);rows.push(['전체 합계','','','','차단기','수량']);
  Object.keys(tot).sort().forEach(function(k){rows.push(['','','','',k,tot[k]])});
  copyText(rows.map(function(r){return r.join('\t')}).join('\n'));
}
/* 쪽 선택 목록 */
function fillPageSelect(){
  var sel=$('pageSel');if(!sel||!S.idx)return;var h='';
  cellsOf().forEach(function(c){var rows=S.idx.filter(function(r){return cellKey(r.no,r.page,r.title)===c.k});if(!rows.length)return;
    h+='<optgroup label="'+esc(String(c.name).replace(/\s*\(\dxx\)$/,''))/* 번호대는 도면마다 다르다 */+'">'+rows.map(function(r){return '<option value="'+r.page+'">'+(r.no?shNo(r.no)+' ':'')+esc(r.title||(r.page+'쪽'+(r.bk?' (바탕만 있는 장)':'')))+'</option>'}).join('')+'</optgroup>'});
  if(S.pageNum&&!S.idx.some(function(r){return r.page===S.pageNum}))h+='<option value="'+S.pageNum+'">'+esc(S.pageName||'')+' '+S.pageNum+'쪽 (목록 읽는 중)</option>';
  sel.innerHTML=h;if(S.pageNum)sel.value=S.pageNum;
}

setTimeout(function(){if(window.__app){window.__app.assignFromBox=assignFromBox;window.__app.autoPage=autoPage;window.__app.circleHits=circleHits;window.__app.circleScale=circleScale;window.__app.renderAutoPanel=function(){renderAutoPanel()};window.__app.STUDY=STUDY;window.__app.loadKEC=loadKEC}},0);

