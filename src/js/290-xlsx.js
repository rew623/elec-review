/* ===================== v5.2 진짜 xlsx 만들기 — 폰 엑셀에서도 열림(zip+서식+수식). 옛 .xls(HTML)는 폰 엑셀이 못 열어서 바꿈 ===================== */
var CRCT=(function(){var t=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){var c=0xFFFFFFFF;for(var i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
async function deflateRaw(u){if(typeof CompressionStream==='undefined')return null;try{var cs=new CompressionStream('deflate-raw'),w=cs.writable.getWriter();w.write(u);w.close();return new Uint8Array(await new Response(cs.readable).arrayBuffer())}catch(e){return null}}
async function zipMake(files,type){var enc=new TextEncoder(),parts=[],cent=[],off=0;
  for(var i=0;i<files.length;i++){var f=files[i],nm=enc.encode(f.name),raw=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(raw),cmp=await deflateRaw(raw),meth=cmp&&cmp.length<raw.length?8:0,body=meth?cmp:raw;
    var lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,meth,true);lh.setUint16(12,0x21,true);lh.setUint32(14,crc,true);lh.setUint32(18,body.length,true);lh.setUint32(22,raw.length,true);lh.setUint16(26,nm.length,true);
    parts.push(new Uint8Array(lh.buffer),nm,body);
    var ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,meth,true);ch.setUint16(14,0x21,true);ch.setUint32(16,crc,true);ch.setUint32(20,body.length,true);ch.setUint32(24,raw.length,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);
    cent.push(new Uint8Array(ch.buffer),nm);off+=30+nm.length+body.length}
  var cl=0;cent.forEach(function(c){cl+=c.length});var e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cl,true);e.setUint32(16,off,true);
  return new Blob(parts.concat(cent,[new Uint8Array(e.buffer)]),{type:type||'application/zip'})}
function xcol(i){var s='';i++;while(i){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s}
function xesc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'')}
/* 서식: {b:굵게, sz:크기, color:'FF0000', fill:'EEF0F3', bd:테두리, nf:'#,##0', al:'center'|'right'|'left', wrap:true} */
function XStyles(){this.fonts=['<font><sz val="10"/><name val="맑은 고딕"/><family val="3"/></font>'];this.fills=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>'];this.borders=['<border><left/><right/><top/><bottom/><diagonal/></border>'];this.nfs=[];this.xfs=['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];this.map={}}
XStyles.prototype.id=function(s){if(!s)return 0;var k=JSON.stringify(s);if(this.map[k]!=null)return this.map[k];var ix=function(a,x){var i=a.indexOf(x);if(i<0){a.push(x);i=a.length-1}return i};
  var fo=ix(this.fonts,'<font>'+(s.b?'<b/>':'')+'<sz val="'+(s.sz||10)+'"/>'+(s.color?'<color rgb="FF'+s.color+'"/>':'')+'<name val="맑은 고딕"/><family val="3"/></font>'),
    fi=s.fill?ix(this.fills,'<fill><patternFill patternType="solid"><fgColor rgb="FF'+s.fill+'"/><bgColor indexed="64"/></patternFill></fill>'):0,
    t='<left style="thin"><color rgb="FF8C8C8C"/></left><right style="thin"><color rgb="FF8C8C8C"/></right><top style="thin"><color rgb="FF8C8C8C"/></top><bottom style="thin"><color rgb="FF8C8C8C"/></bottom><diagonal/>',bo=s.bd?ix(this.borders,'<border>'+t+'</border>'):0,nf=0;
  if(s.nf){var j=this.nfs.indexOf(s.nf);if(j<0){this.nfs.push(s.nf);j=this.nfs.length-1}nf=164+j}
  this.xfs.push('<xf numFmtId="'+nf+'" fontId="'+fo+'" fillId="'+fi+'" borderId="'+bo+'" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"'+(s.al?' horizontal="'+s.al+'"':'')+(s.wrap?' wrapText="1"':'')+'/></xf>');
  return this.map[k]=this.xfs.length-1};
XStyles.prototype.xml=function(){var self=this;return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+(this.nfs.length?'<numFmts count="'+this.nfs.length+'">'+this.nfs.map(function(f,i){return '<numFmt numFmtId="'+(164+i)+'" formatCode="'+xesc(f)+'"/>'}).join('')+'</numFmts>':'')+
  '<fonts count="'+this.fonts.length+'">'+this.fonts.join('')+'</fonts><fills count="'+this.fills.length+'">'+this.fills.join('')+'</fills><borders count="'+this.borders.length+'">'+this.borders.join('')+'</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="'+this.xfs.length+'">'+this.xfs.join('')+'</cellXfs><cellStyles count="1"><cellStyle name="표준" xfId="0" builtinId="0"/></cellStyles></styleSheet>'};
/* 시트: {name, cols:[너비], rows:[[칸]], ht:{행번호(1부터):높이}, merges:['A1:D1'], freeze:행수, land:가로, titles:'3:4'}  칸: 값 | {v, f(수식), s(서식)} */
async function xlsxBlob(sheets){var ST=new XStyles(),files=[],IMGX={},DRW=[],names=sheets.map(function(s,i){return (String(s.name||('Sheet'+(i+1))).replace(/[\[\]:*?\/\\]/g,' ').slice(0,31))||('Sheet'+(i+1))});
  sheets.forEach(function(sh,si){var x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">';
    x+='<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"'+(si===0?' tabSelected="1"':'')+'>'+(sh.freeze?'<pane ySplit="'+sh.freeze+'" topLeftCell="A'+(sh.freeze+1)+'" activePane="bottomLeft" state="frozen"/>':'')+'</sheetView></sheetViews><sheetFormatPr defaultRowHeight="16.5"/>';
    if(sh.cols&&sh.cols.length)x+='<cols>'+sh.cols.map(function(w,i){return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>'}).join('')+'</cols>';
    x+='<sheetData>';(sh.rows||[]).forEach(function(r,ri){if(!r)return;var n=ri+1,ht=sh.ht&&sh.ht[n];x+='<row r="'+n+'"'+(ht?' ht="'+ht+'" customHeight="1"':'')+'>';
      r.forEach(function(c,ci){if(c==null)return;var o=(typeof c==='object')?c:{v:c},ref=xcol(ci)+n,s=ST.id(o.s),sa=s?' s="'+s+'"':'';
        if(o.f!=null){var num=typeof o.v==='number'&&isFinite(o.v);x+='<c r="'+ref+'"'+sa+(num||o.v==null?'':' t="str"')+'><f>'+xesc(String(o.f).replace(/^=/,''))+'</f>'+(o.v!=null?'<v>'+xesc(num?o.v:String(o.v))+'</v>':'')+'</c>'}
        else if(typeof o.v==='number'&&isFinite(o.v))x+='<c r="'+ref+'"'+sa+'><v>'+o.v+'</v></c>';
        else if(o.v!=null&&o.v!=='')x+='<c r="'+ref+'"'+sa+' t="inlineStr"><is><t xml:space="preserve">'+xesc(o.v)+'</t></is></c>';
        else if(s)x+='<c r="'+ref+'"'+sa+'/>'});x+='</row>'});
    x+='</sheetData>';if(sh.merges&&sh.merges.length)x+='<mergeCells count="'+sh.merges.length+'">'+sh.merges.map(function(m){return '<mergeCell ref="'+m+'"/>'}).join('')+'</mergeCells>';
    x+='<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="'+(sh.land?'landscape':'portrait')+'" fitToWidth="1" fitToHeight="0"/>'+(sh.images&&sh.images.length?'<drawing r:id="rId1"/>':'')+'</worksheet>';
    files.push({name:'xl/worksheets/sheet'+(si+1)+'.xml',data:x});
    if(sh.images&&sh.images.length){var dn='drawing'+(si+1),dx='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">',dr='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
      sh.images.forEach(function(im,k){var mn='img'+(si+1)+'_'+(k+1)+'.'+(im.ext==='png'?'png':'jpeg');IMGX[im.ext==='png'?'png':'jpeg']=1;files.push({name:'xl/media/'+mn,data:im.data});dr+='<Relationship Id="rId'+(k+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/'+mn+'"/>';
        dx+='<xdr:twoCellAnchor editAs="oneCell"><xdr:from><xdr:col>'+im.c0+'</xdr:col><xdr:colOff>'+(im.off||76200)+'</xdr:colOff><xdr:row>'+im.r0+'</xdr:row><xdr:rowOff>'+(im.off||76200)+'</xdr:rowOff></xdr:from><xdr:to><xdr:col>'+im.c1+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+im.r1+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="'+(k+2)+'" name="사진 '+(k+1)+'"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId'+(k+1)+'"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:twoCellAnchor>'});
      files.push({name:'xl/drawings/'+dn+'.xml',data:dx+'</xdr:wsDr>'},{name:'xl/drawings/_rels/'+dn+'.xml.rels',data:dr+'</Relationships>'},{name:'xl/worksheets/_rels/sheet'+(si+1)+'.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/'+dn+'.xml"/></Relationships>'});DRW.push(dn)}});
  var dn=sheets.map(function(s,i){return s.titles?'<definedName name="_xlnm.Print_Titles" localSheetId="'+i+'">\''+xesc(names[i])+'\'!$'+s.titles.replace(':',':$')+'</definedName>':''}).join('');
  files.unshift({name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+(IMGX.png?'<Default Extension="png" ContentType="image/png"/>':'')+(IMGX.jpeg?'<Default Extension="jpeg" ContentType="image/jpeg"/>':'')+DRW.map(function(d){return '<Override PartName="/xl/drawings/'+d+'.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>'}).join('')+'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+sheets.map(function(s,i){return '<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'}).join('')+'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>'},
    {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>'},
    {name:'docProps/app.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>VOLT</Application></Properties>'},
    {name:'xl/workbook.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>'+names.map(function(n,i){return '<sheet name="'+xesc(n)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>'}).join('')+'</sheets>'+(dn?'<definedNames>'+dn+'</definedNames>':'')+'<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>'},
    {name:'xl/_rels/workbook.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sheets.map(function(s,i){return '<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>'}).join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'});
  files.push({name:'xl/styles.xml',data:ST.xml()});
  return zipMake(files,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}
/* 간단 표 → xlsx(머리줄 굵게·테두리) */
async function xlsxTable(name,head,rows,opt){opt=opt||{};var H={b:true,fill:'EEF0F3',bd:true,al:'center',wrap:true},B={bd:true,wrap:true},N={bd:true,nf:'#,##0'};
  var R=[];if(opt.title)R.push([{v:opt.title,s:{b:true,sz:14}}]);R.push(head.map(function(h){return {v:h,s:H}}));rows.forEach(function(r){R.push(r.map(function(c){return {v:c==null?'':c,s:typeof c==='number'?N:B}}))});
  return xlsxBlob([{name:name,rows:R,cols:opt.cols||head.map(function(h){return Math.max(8,Math.min(40,String(h).length*2+4))}),freeze:opt.title?2:1,land:opt.land,titles:opt.title?'2:2':'1:1',merges:opt.title?['A1:'+xcol(head.length-1)+'1']:[]}])}

/* ===================== 설계변경 내역서(갑지·원가계산서·공종별 집계표·공종별 내역서, 당초/변경 두 줄) ===================== */
/* 기준 파일의 원가계산서 읽기: 비목·금액·요율·산출근거 */
function costParse(sheets){var sh=sheets.filter(function(s){return /원가/.test(s.name)&&!/일위|단가/.test(s.name)})[0];if(!sh)return null;var R=sh.rows,hi=-1,ac=-1,i,j;
  for(i=0;i<Math.min(R.length,25)&&hi<0;i++){var r0=R[i]||[];for(j=0;j<r0.length;j++)if(String(r0[j]==null?'':r0[j]).replace(/\s/g,'')==='금액'){hi=i;ac=j;break}}
  if(hi<0)return null;var out=[],sec='';
  for(i=hi+1;i<R.length;i++){var r=Array.from(R[i]||[],function(x){return x==null?'':x}),lab='',sx='';
    for(j=0;j<ac;j++){var s=String(r[j]).replace(/\s+/g,'');if(!s||/^[A-Z]$/.test(s)||/^\d{4}\.\d{1,2}$/.test(s)||/순공사(비)?원가|^비목$|^구분$/.test(s))continue;if(/^(재료비|노무비|경비)$/.test(s))sx=s;lab=s}
    if(!lab)continue;if(sx)sec=sx;if(lab==='계')sec='';var a=boqNum(r[ac])||0,rt=null,tx=[];
    for(j=ac+1;j<Math.min(r.length,ac+10);j++){var v=r[j];if(typeof v==='number'&&v>0&&v<1&&rt==null)rt=v;else if(typeof v==='string'&&/^\s*\d+(\.\d+)?\s*%\s*$/.test(v)){if(rt==null)rt=parseFloat(v)/100}else if(typeof v==='string'&&v.trim()&&tx.length<2)tx.push(v.trim())}
    out.push({t:lab,sec:/^(일반관리비|이윤)$/.test(lab)?'':sec,a:a,rt:rt,tx:tx.join(' ')});if(/총공사비/.test(lab))break}
  return out.length>3?out:null}
/* 공종 분류: net(순공사 — 직접 재료·노무·경비), gown(관급자설치 관급자재), gcon(도급자설치 관급자재), kepco(한전), scrap(고재) */
function grpClass(sheets,groups){var cls={},ctx='';var sh=sheets.filter(function(s){return /집계/.test(s.name)})[0];
  groups.forEach(function(g){cls[g]=/한전|인입비|사용전검사/.test(g)?'kepco':/고재/.test(g)?'scrap':'net'});
  if(sh)sh.rows.forEach(function(r){if(!r)return;var n=String(r[0]==null?'':r[0]).trim(),k=n.replace(/\s+/g,'');if(!k)return;if(/관급자설치/.test(k))ctx='gown';else if(/도급자설치/.test(k))ctx='gcon';else if(/자재구매|관급자재/.test(k))ctx=ctx||'gcon';else if(ctx&&cls[n]!=null&&cls[n]==='net')cls[n]=ctx});
  return cls}
async function chgEnsureMeta(C){var r=await chgMeta0(C);if(C&&C.base&&C.base.cost&&!C.cv){C.cv=2;if(chgFix(C))await PDB.save(S.projs)}return r}
async function chgMeta0(C){if(!C||!C.base)return C;if(C.iv!==2){C.iv=2;try{var b2=await PDB.get(C.base.fid);if(b2){var s2=await readXlsx(await b2.arrayBuffer()),I2=boqIlwi(s2);if(I2.length)C.ilwi=I2.slice(0,1500);if(!(C.lib||[]).length)C.lib=boqLib(s2).slice(0,3000)}}catch(e){}}if(C.base.cost!==undefined&&C.base.cls)return C;try{var bl=await PDB.get(C.base.fid);if(bl){var sh=await readXlsx(await bl.arrayBuffer());C.base.cost=costParse(sh);C.base.cls=grpClass(sh,C.base.groups);await PDB.save(S.projs)}}catch(e){}if(!C.base.cls){C.base.cls={};C.base.groups.forEach(function(g){C.base.cls[g]=/한전|인입/.test(g)?'kepco':/고재/.test(g)?'scrap':'net'})}return C}
function fl0(v){return Math.floor(v+1e-7)}
/* 공종별 합계(당초 a·변경 b, 재료 m·노무 l·경비 e) */
function chgGroupSums(C,rows){var G={};rows.forEach(function(r){var g=r.it.g||'(공종 없음)',o=G[g]||(G[g]={a:{m:0,l:0,e:0},b:{m:0,l:0,e:0}}),it=r.it;['m','l','e'].forEach(function(k){var p=+it[k+'p']||0;o.a[k]+=fl0(r.q0*p);o.b[k]+=fl0(r.q1*p)})});return G}
/* 원가계산서 당초→변경 계산. 반환 rows[{t,kind,a,b,f(변경 수식 만드는 함수)}] */
/* '당초'는 앞 회차까지 확정한 금액이다: 기준 원가에 앞 회차들을 차례로 반영해서 넘긴다(rows.k = 회차 차례, chgRows가 달아 줌) */
function chgCost(C,rows,X){var cost=C.base&&C.base.cost;if(!cost)return null;for(var i=0;i<(rows.k||0);i++)cost=chgCost1(C,chgRows(C,i),null,cost).rows.map(function(r){return {t:r.t,sec:r.sec,a:r.b,rt:r.rt,tx:r.tx}});return chgCost1(C,rows,X,cost)}
/* 예전 셈(2회차부터 처음 계약금액을 당초로 봄)으로 저장된 회차 금액을 바로잡는다 */
function chgFix(C){var n=0;(C.rounds||[]).forEach(function(R,i){if(!i||!R.cost)return;var c=chgCost(C,chgRows(C,i));if(c&&c.con&&(R.cost.a!==c.con.a||R.cost.b!==c.con.b)){R.cost={a:c.con.a,b:c.con.b,all0:c.all&&c.all.a,all1:c.all&&c.all.b};n++}});return n}
function chgCost1(C,rows,X,cost){var cls=C.base.cls||{},G=chgGroupSums(C,rows),CS={};
  Object.keys(G).forEach(function(g){var c=cls[g]||'net';CS[c]=CS[c]||{a:{m:0,l:0,e:0},b:{m:0,l:0,e:0}};['m','l','e'].forEach(function(k){CS[c].a[k]+=G[g].a[k];CS[c].b[k]+=G[g].b[k]})});
  var tot=function(o,s){return o?o[s].m+o[s].l+o[s].e:0},z={a:{m:0,l:0,e:0},b:{m:0,l:0,e:0}};
  /* 고재가 직접재료비 안에 들어 있는지: 원가의 직접재료비와 가까운 쪽 */
  var dm0=(cost.filter(function(r){return /^직접재료비/.test(r.t)})[0]||{}).a||0,net=CS.net||z,sc=CS.scrap||z,inSc=Math.abs(net.a.m+sc.a.m-dm0)<Math.abs(net.a.m-dm0);
  var D={dm:(net.b.m-net.a.m)+(inSc?sc.b.m-sc.a.m:0),dl:net.b.l-net.a.l,de:net.b.e-net.a.e,kepco:tot(CS.kepco,'b')-tot(CS.kepco,'a'),gown:tot(CS.gown,'b')-tot(CS.gown,'a'),gcon:tot(CS.gcon,'b')-tot(CS.gcon,'a'),scrap:tot(sc,'b')-tot(sc,'a')};
  var R=cost.map(function(r){var t=r.t,k=/^직접재료비/.test(t)?'dm':/^직접노무비/.test(t)?'dl':/^기계경비/.test(t)?'de':/^소계$/.test(t)?'sub':t==='계'?'tot':/공급가액/.test(t)?'sup':/도급(예정)?액|^도급금액/.test(t)?'con':/총공사비/.test(t)?'all':/고재/.test(t)?'scrap':/한전|사용전검사/.test(t)?'kepco':/관급자설치/.test(t)?'gown':/도급자설치/.test(t)?'gcon':(r.rt!=null||/의/.test(r.tx))?'rate':'fix';return {t:t,sec:r.sec,a:r.a,rt:r.rt,tx:r.tx,kind:k,b:r.a}});
  var idx=function(fn){for(var i=0;i<R.length;i++)if(fn(R[i],i))return i;return -1},subOf=function(sec){return idx(function(r){return r.kind==='sub'&&r.sec===sec})};
  var A=function(i){return X?X.a(i):''},B=function(i){return X?X.b(i):''};
  var DIR=/^(dm|dl|de|kepco|gown|gcon|scrap|fix)$/;
  R.forEach(function(r,i){if(!DIR.test(r.kind))return;if(r.kind==='fix'){r.b=r.a;r.f=X?A(i):'';return}r.b=r.a+D[r.kind];r.f=X?A(i)+'+('+X.cls(r.kind,'b')+'-'+X.cls(r.kind,'a')+')'+(r.kind==='dm'&&inSc?'+('+X.cls('scrap','b')+'-'+X.cls('scrap','a')+')':''):''});
  R.forEach(function(r,i){var tx=(r.tx||'').replace(/\s+/g,'');if(DIR.test(r.kind))return;
    if(r.kind==='rate'){var comps=[];if(/건강보험료/.test(tx))comps=[idx(function(x){return /건강보험료/.test(x.t)})];else if(/재\+직노|재료비\+직접노무비/.test(tx))comps=[idx(function(x){return x.kind==='dm'}),idx(function(x){return x.kind==='dl'}),idx(function(x){return x.kind==='gcon'})];
      else if(/\(재\+노\)|재료비\+노무비/.test(tx))comps=[subOf('재료비'),subOf('노무비')];else if(/노\+경|노무비\+경비/.test(tx))comps=[subOf('노무비'),subOf('경비'),idx(function(x){return /일반관리비/.test(x.t)})];
      else if(/^계의|^\(?계\)?의/.test(tx))comps=[idx(function(x){return x.kind==='tot'})];else if(/공급가액|순계약/.test(tx))comps=[idx(function(x){return x.kind==='sup'})];
      else if(/직접노무비/.test(tx))comps=[idx(function(x){return x.kind==='dl'})];else if(/노무비/.test(tx))comps=[subOf('노무비')];else if(/재료비/.test(tx))comps=[subOf('재료비')];else comps=[idx(function(x){return x.kind==='tot'})];
      if(/^계의|^\(?계\)?의/.test(tx)&&comps[0]>i){comps=[subOf('재료비'),subOf('노무비')];for(var j2=0;j2<i;j2++)if(R[j2].sec===r.sec&&R[j2].kind!=='sub')comps.push(j2)}/* 경비 안의 '계의 n%'(하도급보증 등) — 계는 아래에 있으니 재료비·노무비 소계+앞 경비 줄로 */
      comps=comps.filter(function(c){return c>=0&&c!==i&&(c<i||DIR.test(R[c].kind))});var K=0,mk=tx.match(/\+([\d,]+)천원/);if(mk)K=+mk[1].replace(/,/g,'')*1000;
      var b0=comps.reduce(function(s,c){return s+R[c].a},0),b1=comps.reduce(function(s,c){return s+R[c].b},0);
      if(!comps.length||!b0){r.b=r.a;r.f=X?A(i):'';return}r.b=fl0((r.a-K)*b1/b0+K);
      if(X){var s0=comps.map(A).join('+'),s1=comps.map(B).join('+');r.f='ROUNDDOWN(('+A(i)+(K?'-'+K:'')+')*('+s1+')/('+s0+')'+(K?'+'+K:'')+',0)'}return}
    /* 합계 줄: 당초 + 구성 줄들의 증감 */
    var from=-1;if(r.kind==='sub'){for(var j=i-1;j>=0&&R[j].sec===r.sec&&R[j].kind!=='sub';j--)from=j}
    else if(r.kind==='tot')from=-2;else{var prev={sup:'tot',con:'sup',all:'con'}[r.kind];from=idx(function(x){return x.kind===prev})}
    var comps2=[];if(from===-2)comps2=R.map(function(x,j){return x.kind==='sub'&&j<i?j:-1}).filter(function(j){return j>=0});else if(from>=0)for(var j2=from;j2<i;j2++){if(r.kind!=='sub'&&j2>from&&R[j2].kind==='sub')continue;comps2.push(j2)}
    var d=comps2.reduce(function(s,c){return s+(R[c].b-R[c].a)},0);r.b=r.a+d;if(r.kind==='con'&&r.a%1000===0)r.b=Math.floor(r.b/1000)*1000;
    if(X){var e=comps2.length?'+('+comps2.map(B).join('+')+')-('+comps2.map(A).join('+')+')':'';r.f=r.kind==='con'&&r.a%1000===0?'ROUNDDOWN('+A(i)+e+',-3)':A(i)+e}});
  var pick=function(k){var i=idx(function(x){return x.kind===k});return i>=0?R[i]:null};
  return {rows:R,G:G,CS:CS,con:pick('con'),all:pick('all'),kepco:pick('kepco'),gown:pick('gown'),gcon:pick('gcon')}}
async function chgBook(p,C,ri){await chgEnsureMeta(C);var Rd=C.rounds[ri],rows=chgRows(C,ri),groups=C.base.groups.slice();rows.forEach(function(r){var g=r.it.g||'(공종 없음)';if(groups.indexOf(g)<0)groups.push(g)});
  var RED='D40000',H={b:true,fill:'EEF0F3',bd:true,al:'center',wrap:true},T0={bd:true,color:RED},T1={bd:true},N0={bd:true,nf:'#,##0',color:RED},N1={bd:true,nf:'#,##0'},Q0={bd:true,color:RED,al:'right'},Q1={bd:true,al:'right'},C0={bd:true,color:RED,al:'center'},C1={bd:true,al:'center'},
    GR={b:true,bd:true,fill:'F5F6F8'},SB0={b:true,bd:true,fill:'FFF8E6',nf:'#,##0',color:RED},SB1={b:true,bd:true,fill:'FFF8E6',nf:'#,##0'},SL0={b:true,bd:true,fill:'FFF8E6',color:RED,al:'center'},SL1={b:true,bd:true,fill:'FFF8E6',al:'center'},DN={bd:true,nf:'#,##0;[Blue]-#,##0;""'},TT={b:true,sz:16,al:'center'},title=p.name+(Rd.title?' — '+Rd.title:''),NM='공종별내역서',JG='공종별집계표',WG='원가계산서';
  var q=function(n){return "'"+n+"'!"};
  /* ---- 신규 일위대가(먼저 자리를 정해 내역서 단가가 이 시트 셀을 가리키게) ---- */
  var IWN='신규 일위대가',IWR={},IWS=null,NW=(Rd.add||[]).filter(function(a){return a.ilwi&&a.ilwi.rows&&a.ilwi.rows.length});
  if(NW.length){var I=[],IM=[],KL={m:'재료비',l:'노무비',e:'경비'},RT={bd:true,nf:'0.000%',fill:'FFF4CC',b:true};I.push([{v:'신규 비목 일위대가',s:TT}]);IM.push('A1:G1');I.push([{v:'금액은 수량×단가, 비율 행은 그 구분 금액×%. 노란 낙찰률을 고치면 내역서 단가·집계표·원가계산서·갑지까지 다시 계산돼요.',s:{color:'666666'}}]);IM.push('A2:G2');
    NW.forEach(function(a,i){var rs=a.ilwi.rows,t=ilwiCalc(rs),rate=(+a.ilwi.rate||100)/100;I.push([]);I.push([{v:'신규 '+(i+1)+'. '+a.n+' '+(a.s||'')+' ('+(a.u||'')+'당)',s:GR}].concat([1,2,3,4,5,6].map(function(){return {v:'',s:GR}})));IM.push('A'+I.length+':G'+I.length);
      I.push(['구분','품명','규격','단위','수량','단가','금액','비고(품셈 근거)'].map(function(v){return {v:v,s:H}}));var s0=I.length+1,dir={m:[],l:[],e:[]};
      rs.forEach(function(r,j){if(r.pct==null&&!r.nest)dir[r.k].push('G'+(s0+j))});
      rs.forEach(function(r,j){var n=s0+j;I.push([{v:KL[r.k],s:C1},{v:r.n,s:T1},{v:r.s||'',s:T1},{v:r.u||'',s:C1},r.pct!=null?{v:r.pct/100,s:{bd:true,nf:'0.0%',al:'right'}}:{v:+r.q||0,s:Q1},{v:r.pct!=null?'':(+r.p||0),s:N1},{v:r.amt||0,f:r.pct!=null?'('+(dir[r.base].join('+')||'0')+')*E'+n:'E'+n+'*F'+n,s:N1},{v:r.ref||'',s:T1}])});
      var e=s0+rs.length-1,tr={};['m','l','e'].forEach(function(k){I.push([{v:'',s:SL1},{v:KL[k]+' 계',s:SL1},{v:'',s:SB1},{v:'',s:SB1},{v:'',s:SB1},{v:'',s:SB1},{v:t[k],f:'ROUNDDOWN(SUMIF(A'+s0+':A'+e+',"'+KL[k]+'",G'+s0+':G'+e+'),0)',s:SB1}]);tr[k]=I.length});
      I.push([{v:'',s:SL1},{v:'일위대가 합계',s:SL1},{v:'',s:SB1},{v:'',s:SB1},{v:'',s:SB1},{v:'',s:SB1},{v:t.m+t.l+t.e,f:'G'+tr.m+'+G'+tr.l+'+G'+tr.e,s:SB1}]);
      I.push([{v:'',s:T1},{v:a.ilwi.mid?'협의단가율 (100+낙찰률)÷2':'낙찰률',s:T1},{v:'',s:T1},{v:'',s:T1},{v:'',s:T1},{v:'',s:T1},{v:rate,s:RT}]);var rr=I.length,ap={};
      ['m','l','e'].forEach(function(k){I.push([{v:'',s:T1},{v:'적용 단가 · '+KL[k],s:T1},{v:'',s:T1},{v:'',s:T1},{v:'',s:T1},{v:'',s:T1},{v:Math.floor(t[k]*rate+1e-7),f:'ROUNDDOWN(G'+tr[k]+'*G'+rr+',0)',s:N1}]);ap[k]=I.length});
      I.push([{v:'',s:SL1},{v:'내역 단가 (→ 공종별 내역서)',s:SL1},{v:'',s:SB1},{v:'',s:SB1},{v:'',s:SB1},{v:'',s:SB1},{v:a.tp,f:'G'+ap.m+'+G'+ap.l+'+G'+ap.e,s:SB1}]);
      IWR[a.id]={m:q(IWN)+'G'+ap.m,l:q(IWN)+'G'+ap.l,e:q(IWN)+'G'+ap.e}});
    IWS={name:IWN,rows:I,merges:IM,cols:[9,28,22,7,9,12,14,34]}}
  /* ---- 공종별 내역서 ---- */
  var L=[],M=[],ht={};L.push([{v:'설 계 변 경 내 역 서 (제'+Rd.no+'회)',s:TT}]);M.push('A1:O1');ht[1]=30;L.push([{v:'공사명: '+cnName(p)+'   ·   당초(빨강) / 변경(검정)',s:{}}]);M.push('A2:O2');
  L.push(['구분','품명','규격','단위','수량','재료비','','노무비','','경비','','합계','','증감액','비고'].map(function(v){return {v:v,s:H}}));L.push(['','','','','','단가','금액','단가','금액','단가','금액','단가','금액','',''].map(function(v){return {v:v,s:H}}));
  ['A3:A4','B3:B4','C3:C4','D3:D4','E3:E4','F3:G3','H3:I3','J3:K3','L3:M3','N3:N4','O3:O4'].forEach(function(m){M.push(m)});
  var sub={},gsum=chgGroupSums(C,rows);
  groups.forEach(function(g,gi){var its=rows.filter(function(r){return (r.it.g||'(공종 없음)')===g});if(!its.length)return;L.push([{v:'',s:GR},{v:(/^\s*\d+[.)]/.test(g)?'':(gi+1)+'. ')+g,s:GR}].concat([2,3,4,5,6,7,8,9,10,11,12,13,14].map(function(){return {v:'',s:GR}})));M.push('B'+L.length+':O'+L.length);var s0=L.length+1;
    its.forEach(function(r){var it=r.it,n0=L.length+1,n1=n0+1,mp=+it.mp||0,lp=+it.lp||0,ep=+it.ep||0,ir=r.isNew&&IWR[r.id]||{};
      var line=function(n,qv,tq,tn,tc,lab){var G0=fl0(qv*mp),I0=fl0(qv*lp),K0=fl0(qv*ep);return [{v:lab,s:tc},{v:it.n,s:lab==='당초'?T0:T1},{v:it.s||'',s:lab==='당초'?T0:T1},{v:it.u||'',s:tc},{v:qv,s:tq},{v:mp,f:ir.m,s:tn},{v:G0,f:'ROUNDDOWN(E'+n+'*F'+n+',0)',s:tn},{v:lp,f:ir.l,s:tn},{v:I0,f:'ROUNDDOWN(E'+n+'*H'+n+',0)',s:tn},{v:ep,f:ir.e,s:tn},{v:K0,f:'ROUNDDOWN(E'+n+'*J'+n+',0)',s:tn},{v:mp+lp+ep,f:'F'+n+'+H'+n+'+J'+n,s:tn},{v:G0+I0+K0,f:'G'+n+'+I'+n+'+K'+n,s:tn}]};
      var a=line(n0,r.q0,Q0,N0,C0,'당초'),b=line(n1,r.q1,Q1,N1,C1,'변경'),d=b[12].v-a[12].v,tag=r.isNew?'신규':(r.q0!==r.q1?(r.q1===0?'삭제':r.q1>r.q0?'증':'감'):'');
      a.push({v:'',s:T0},{v:tag?'':(it.note||''),s:T0});b.push({v:d,f:'M'+n1+'-M'+n0,s:DN},{v:tag||(it.note||''),s:tag?{bd:true,b:true,al:'center',color:tag==='감'||tag==='삭제'?'1F4FD1':'0B7A2E'}:T1});if(tag)[a,b].forEach(function(row){row.forEach(function(c){c.s=Object.assign({},c.s,{fill:'FFF4CC'})})});L.push(a,b)});
    var e=L.length,sumF=function(c,lab){return 'SUMIFS('+c+s0+':'+c+e+',$A$'+s0+':$A$'+e+',"'+lab+'")'},sv=gsum[g];
    var srow=function(lab,o){var st=lab==='당초'?SB0:SB1;return [{v:lab,s:lab==='당초'?SL0:SL1},{v:'소계',s:lab==='당초'?SL0:SL1},{v:'',s:st},{v:'',s:st},{v:'',s:st},{v:'',s:st},{v:o.m,f:sumF('G',lab),s:st},{v:'',s:st},{v:o.l,f:sumF('I',lab),s:st},{v:'',s:st},{v:o.e,f:sumF('K',lab),s:st},{v:'',s:st},{v:o.m+o.l+o.e,f:sumF('M',lab),s:st}]};
    var ra=srow('당초',sv.a),rb=srow('변경',sv.b);ra.push({v:'',s:SB0},{v:'',s:SB0});rb.push({v:(sv.b.m+sv.b.l+sv.b.e)-(sv.a.m+sv.a.l+sv.a.e),f:'M'+(e+2)+'-M'+(e+1),s:SB1},{v:'',s:SB1});L.push(ra,rb);sub[g]={a:e+1,b:e+2}});
  var gl=Object.keys(sub),ta={m:0,l:0,e:0},tb={m:0,l:0,e:0};gl.forEach(function(g){['m','l','e'].forEach(function(k){ta[k]+=gsum[g].a[k];tb[k]+=gsum[g].b[k]})});
  var trow=function(lab,o,key){var st=lab==='당초'?SB0:SB1,f=function(c){return gl.map(function(g){return c+sub[g][key]}).join('+')};return [{v:lab,s:lab==='당초'?SL0:SL1},{v:'합계',s:lab==='당초'?SL0:SL1},{v:'',s:st},{v:'',s:st},{v:'',s:st},{v:'',s:st},{v:o.m,f:f('G'),s:st},{v:'',s:st},{v:o.l,f:f('I'),s:st},{v:'',s:st},{v:o.e,f:f('K'),s:st},{v:'',s:st},{v:o.m+o.l+o.e,f:f('M'),s:st}]};
  var t1=L.length+1;L.push(trow('당초',ta,'a').concat([{v:'',s:SB0},{v:'',s:SB0}]),trow('변경',tb,'b').concat([{v:(tb.m+tb.l+tb.e)-(ta.m+ta.l+ta.e),f:'M'+(t1+1)+'-M'+t1,s:SB1},{v:'',s:SB1}]));
  var shN={name:NM,rows:L,merges:M,ht:ht,cols:[6,30,22,6,9,11,13,11,13,10,12,11,14,13,10],freeze:4,land:true,titles:'3:4'};
  /* ---- 공종별 집계표 ---- */
  var J=[],JM=[],cls=C.base.cls||{},jr={},CLN={net:'순공사(직접공사비)',gown:'관급자설치 관급자재',gcon:'도급자설치 관급자재',kepco:'한전인입비',scrap:'고재처리비'};
  J.push([{v:'설 계 변 경 공 종 별 집 계 표',s:TT}]);JM.push('A1:H1');J.push([{v:'공사명: '+cnName(p),s:{}}]);JM.push('A2:H2');
  J.push(['공종','구분','재료비','노무비','경비','합계','증감액','비고'].map(function(v){return {v:v,s:H}}));
  var jline=function(name,lab,o,refs,st,isB,nPrev){var S0=lab==='당초',ns=st||(S0?N0:N1);return [{v:name,s:S0?T0:T1},{v:lab,s:S0?C0:C1},{v:o.m,f:refs&&refs.m,s:ns},{v:o.l,f:refs&&refs.l,s:ns},{v:o.e,f:refs&&refs.e,s:ns},{v:o.m+o.l+o.e,f:'C'+(J.length+1)+'+D'+(J.length+1)+'+E'+(J.length+1),s:ns},isB?{v:(o.m+o.l+o.e)-J[nPrev-1][5].v,f:'F'+(J.length+1)+'-F'+nPrev,s:DN}:{v:'',s:T0},{v:'',s:S0?T0:T1}]};
  gl.forEach(function(g){var n0=J.length+1;J.push(jline(g,'당초',gsum[g].a,{m:q(NM)+'G'+sub[g].a,l:q(NM)+'I'+sub[g].a,e:q(NM)+'K'+sub[g].a}));J.push(jline('','변경',gsum[g].b,{m:q(NM)+'G'+sub[g].b,l:q(NM)+'I'+sub[g].b,e:q(NM)+'K'+sub[g].b},null,true,n0));JM.push('A'+n0+':A'+(n0+1));jr[g]=n0});
  var clsRow={};J.push([{v:'분류별 합계 (원가계산서로 연결)',s:GR}].concat([1,2,3,4,5,6,7].map(function(){return {v:'',s:GR}})));JM.push('A'+J.length+':H'+J.length);
  ['net','gown','gcon','kepco','scrap'].forEach(function(c){var gs=gl.filter(function(g){return (cls[g]||'net')===c});if(!gs.length&&c!=='net')return;var oa={m:0,l:0,e:0},ob={m:0,l:0,e:0};gs.forEach(function(g){['m','l','e'].forEach(function(k){oa[k]+=gsum[g].a[k];ob[k]+=gsum[g].b[k]})});
    var rf=function(col,off){return gs.length?gs.map(function(g){return col+(jr[g]+off)}).join('+'):'0'},n0=J.length+1;
    J.push(jline(CLN[c],'당초',oa,{m:rf('C',0),l:rf('D',0),e:rf('E',0)},SB0));J.push(jline('','변경',ob,{m:rf('C',1),l:rf('D',1),e:rf('E',1)},SB1,true,n0));JM.push('A'+n0+':A'+(n0+1));clsRow[c]=n0});
  var n9=J.length+1;J.push(jline('총계','당초',ta,{m:gl.map(function(g){return 'C'+jr[g]}).join('+'),l:gl.map(function(g){return 'D'+jr[g]}).join('+'),e:gl.map(function(g){return 'E'+jr[g]}).join('+')},SB0));J.push(jline('','변경',tb,{m:gl.map(function(g){return 'C'+(jr[g]+1)}).join('+'),l:gl.map(function(g){return 'D'+(jr[g]+1)}).join('+'),e:gl.map(function(g){return 'E'+(jr[g]+1)}).join('+')},SB1,true,n9));JM.push('A'+n9+':A'+(n9+1));
  var shJ={name:JG,rows:J,merges:JM,cols:[30,7,15,15,13,16,15,10],freeze:3,land:true,titles:'3:3'};
  /* ---- 원가계산서 ---- */
  var W=[],WM=[],X={a:function(i){return 'C'+(5+2*i)},b:function(i){return 'C'+(6+2*i)},cls:function(k,ab){var c={dm:'net',dl:'net',de:'net'}[k]||k,col={dm:'C',dl:'D',de:'E'}[k]||'F',r=clsRow[c];if(r==null)return '0';return q(JG)+col+(ab==='a'?r:r+1)}};
  var CO=chgCost(C,rows,X),sheets=[];
  if(CO){W.push([{v:'설 계 변 경 원 가 계 산 서',s:TT}]);WM.push('A1:E1');W.push([{v:'공사명: '+cnName(p),s:{}}]);WM.push('A2:E2');W.push([]);W.push(['비목','구분','금액','증감액','산출근거'].map(function(v){return {v:v,s:H}}));
    CO.rows.forEach(function(r,i){var n0=5+2*i,isS=/^(sub|tot|sup|con|all)$/.test(r.kind),nm=(r.sec&&r.kind!=='sub'?r.sec+' · ':'')+r.t,rs=(r.rt!=null&&!/%/.test(r.tx||'')?(r.tx?r.tx+' ':'')+(Math.round(r.rt*1e6)/1e4)+'%':r.tx)||'';
      W.push([{v:nm,s:isS?SL0:T0},{v:'당초',s:isS?SL0:C0},{v:r.a,s:isS?SB0:N0},{v:'',s:isS?SB0:T0},{v:rs,s:T0}]);W.push([{v:'',s:isS?SL1:T1},{v:'변경',s:isS?SL1:C1},{v:r.b,f:r.f,s:isS?SB1:N1},{v:r.b-r.a,f:'C'+(n0+1)+'-C'+n0,s:DN},{v:'',s:T1}]);WM.push('A'+n0+':A'+(n0+1));WM.push('E'+n0+':E'+(n0+1))});
    sheets.push({name:WG,rows:W,merges:WM,cols:[30,7,18,16,40],freeze:4,titles:'4:4'})}
  /* ---- 갑지 ---- */
  var K=[],KM=[],ref=function(r){var i=CO?CO.rows.indexOf(r):-1;return i<0?null:{a:q(WG)+X.a(i),b:q(WG)+X.b(i)}};
  K.push([{v:'설 계 변 경 갑 지',s:{b:true,sz:20,al:'center'}}]);KM.push('A1:E1');var kht={1:40};K.push([]);
  var info=[['공 사 명',p.name],['변경 회차',/^\s*제?\d+\s*회/.test(Rd.title||'')?Rd.title:'제'+Rd.no+'회 '+(Rd.title||'')],['변경 일자',Rd.date||''],['변경 사유',Rd.reason||'']];info.forEach(function(x){K.push([{v:x[0],s:H},{v:x[1],s:{bd:true,wrap:true}},{v:'',s:T1},{v:'',s:T1},{v:'',s:T1}]);KM.push('B'+K.length+':E'+K.length)});kht[K.length]=40;K.push([]);
  K.push(['구분','당초','변경','증감','비고'].map(function(v){return {v:v,s:H}}));
  var kl=function(nm,a,b,rf,note,bold){var n=K.length+1,st=bold?{b:true,bd:true,nf:'#,##0',fill:'FFF8E6'}:N1;K.push([{v:nm,s:bold?SL1:{bd:true,al:'center'}},{v:a,f:rf&&rf.a,s:Object.assign({},st,{color:RED})},{v:b,f:rf&&rf.b,s:st},{v:b-a,f:'C'+n+'-B'+n,s:DN},{v:note||'',s:T1}])};
  if(CO){if(CO.all)kl('총 공 사 비',CO.all.a,CO.all.b,ref(CO.all),'부가세 포함',true);if(CO.con)kl('도급예정액',CO.con.a,CO.con.b,ref(CO.con),'부가세 포함, 천원 미만 절사',true);
    if(CO.kepco)kl('한전불입금·사용전검사비',CO.kepco.a,CO.kepco.b,ref(CO.kepco));if(CO.gown)kl('관급자관급자재',CO.gown.a,CO.gown.b,ref(CO.gown));if(CO.gcon)kl('도급자관급자재',CO.gcon.a,CO.gcon.b,ref(CO.gcon))}
  kl('내역 금액 합계',ta.m+ta.l+ta.e,tb.m+tb.l+tb.e,{a:q(JG)+'F'+n9,b:q(JG)+'F'+(n9+1)},'재료+노무+경비, 관급·한전 포함');
  var fin=CO&&CO.con?CO.con:null;K.push([]);if(fin){K.push([{v:'변경 도급예정액: 일금 '+korWon(fin.b)+'원정 (₩'+fin.b.toLocaleString()+') — 당초 대비 '+(fin.b-fin.a>=0?'증 ':'감 ')+Math.abs(fin.b-fin.a).toLocaleString()+'원',s:{b:true,sz:12}}]);KM.push('A'+K.length+':E'+K.length)}
  var e0=fin&&fin.a?chgFit(p,C,fin.a):0,est=fin&&fin.a?chgFit(p,C,fin.b):0;if(e0&&e0!==fin.a){K.push([{v:'(참고) 계약금액 '+e0.toLocaleString()+'원 × 변경 비율 → '+est.toLocaleString()+'원 (낙찰률 적용 확인 필요)',s:{color:'666666'}}]);KM.push('A'+K.length+':E'+K.length)}
  if(!CO){K.push([{v:'기준 내역서에 원가계산서 시트가 없어 직접공사비만 계산했어요. 원가계산서가 들어 있는 내역서(엑셀)를 기준으로 고르면 도급액·총공사비까지 당초/변경으로 나와요.',s:{wrap:true,color:'666666'}}]);KM.push('A'+K.length+':E'+K.length);kht[K.length]=45}
  K.push([{v:'※ 빨간 글자 = 당초, 검정 = 변경. 금액은 공종별 내역서 → 공종별 집계표 → 원가계산서 → 갑지로 수식으로 이어져 있어 내역 수량을 고치면 끝까지 다시 계산돼요.',s:{wrap:true,color:'666666'}}]);KM.push('A'+K.length+':E'+K.length);kht[K.length]=45;
  sheets.unshift({name:'갑지',rows:K,merges:KM,ht:kht,cols:[24,18,18,16,26]});sheets.push(shJ,shN);
  if(IWS)sheets.push(IWS);
  return {sheets:sheets,cost:CO,sum:{a:ta.m+ta.l+ta.e,b:tb.m+tb.l+tb.e}}}
async function chgXlsx(p,C,ri){var bk=await chgBook(p,C,ri);return {blob:await xlsxBlob(bk.sheets),book:bk,name:'설계변경_'+C.rounds[ri].no+'회_변경내역서.xlsx'}}

/* ===================== v5.2 출장복명서 만들기: 앞 단계(확정 설계변경·실정보고·처리 중 기록)를 끌고 오고, 사진은 고를 때만 ===================== */
/* 설계변경 금액을 계약금액에 맞춘다: 기준 내역서 도급액이 계약금액과 다르면(설계내역서를 넣은 경우) 같은 비율로 */
function chgFit(p,C,v){var K=((p.plan||{}).contracts||[]).filter(function(c){return c.kind!=='용역'&&c.amount}),ct=K.length?budNum(K[0].amount):+((p.sup&&p.sup.info)||{}).amount||0,r=((C.base&&C.base.cost)||[]).filter(function(x){return stlKind(x)==='con'})[0],c0=r?r.a:0,L=[c0];if(!ct||!c0||!v)return v;(C.rounds||[]).forEach(function(x){if(x.cost)L.push(x.cost.a,x.cost.b)});return L.some(function(x){return Math.abs(x-ct)<=1000})?v:Math.floor(ct*v/c0/1000)*1000}
/* 확정한 마지막 회차의 당초·변경 금액 */
function chgLast(p){var x=chgDone(p).slice(-1)[0],C=(p.sup||{}).chg;if(!x)return null;if(x.R.cost&&x.R.cost.b)return {R:x.R,a:chgFit(p,C,x.R.cost.a),b:chgFit(p,C,x.R.cost.b)};var K=((p.plan||{}).contracts||[]).filter(function(c){return c.kind!=='용역'&&c.amount})[0],s=chgSum(chgRows(C,x.i)),s0=C.base.items.reduce(function(t,it){return t+Math.floor(it.q*it.tp)},0);if(!K||!s0)return null;var f=function(v){return Math.floor(budNum(K.amount)*v/s0/1000+1e-6)*1000};return {R:x.R,a:Math.abs(s.a-s0)<1?budNum(K.amount):f(s.a),b:f(s.b)}}
function chgDone(p){var C=supOf(p).chg;if(!C||!C.base)return [];return (C.rounds||[]).map(function(R,i){return {R:R,i:i}}).filter(function(x){return x.R.st==='done'})}
function chgChanged(C,i){return chgRows(C,i).filter(function(r){return r.q0!==r.q1||r.isNew})}
async function tripForm(p,opt){opt=opt||{};p=p||curProj();if(!p){toast('먼저 사업을 고르세요.');return}await phLoad();closeSheet();var sp=supOf(p),C=sp.chg,who='';try{who=meWho()}catch(e){}
  var src=[];chgDone(p).forEach(function(x){var ch=chgChanged(C,x.i),R=x.R,co=R.cost;src.push({k:'chg:'+R.id,date:R.date,t:R.no+'회 설계변경'+(R.title?' — '+R.title:''),d:'변경 품목 '+ch.length+'개'+(co?' · 도급예정액 '+wonS(co.a)+' → '+wonS(co.b)+'원 ('+(co.b>=co.a?'+':'')+wonS(co.b-co.a)+')':''),txt:'○ '+draftChg(R,ch,co),items:ch})});
  (sp.logs||[]).filter(function(l){return /실정보고|검측|점검|자재승인/.test(l.kind)||l.st==='in'||l.st==='rev'}).sort(function(a,b){return String(b.date).localeCompare(String(a.date))}).slice(0,12).forEach(function(l){if(l.chg)return;src.push({k:'log:'+l.id,date:l.date,t:l.kind+' · '+(l.title||''),d:(l.date||'')+(l.memo?' · '+l.memo.slice(0,60):''),txt:'○ '+phrFill(phrGet('trip.log'),{종류:l.kind,제목:l.title,메모:l.memo})})});
  var M=mkLoad(),openM=(M.list||[]).filter(function(m){return m.st!=='done'});
  var first=opt.chg?src.filter(function(s){return s.k==='chg:'+opt.chg})[0]:null,V={date:opt.date||(first&&first.date)||ymd(),who:who,place:(p.plan&&p.plan.school)||p.bizName||p.name,purpose:first?p.name+' '+first.t+' 현장 확인':p.name+' 현장 점검(공정·품질·안전 확인)',pull:{},sel:{},content:'',edited:false,mk:false};
  if(first)V.pull[first.k]=1;src.forEach(function(s){if(s.k.indexOf('log:')===0&&s.date===V.date)V.pull[s.k]=1});
  var P=(S.photos||[]).filter(function(m){return m.pid===p.id&&!m.video}).sort(function(a,b){return b.ts-a.ts});P.filter(function(m){return m.date===V.date}).forEach(function(m){V.sel[m.id]=1});
  var auto=function(){var A=P.filter(function(m){return V.sel[m.id]}).sort(function(a,b){return a.ts-b.ts});return ['○ '+phrFill(phrGet('trip.head'),{공사명:p.name})].concat(src.filter(function(s){return V.pull[s.k]}).map(function(s){return s.txt}),draftPhotos(A).map(function(x){return '○ '+x}),['○ '+draftTail(A)]).join('\n')};V.content=auto();
  var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});
  function draw(){if(!V.edited)V.content=auto();var days={};P.forEach(function(m){(days[m.date]=days[m.date]||[]).push(m)});var nSel=Object.keys(V.sel).length;
    var h='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('sheet')+'</span><div><b>출장복명서 만들기</b><div class="mini">'+esc(p.name)+' — 앞에서 정리된 내용을 끌고 오고, 사진은 고를 때만 들어가요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
    h+='<div class="g3"><div class="es-sec"><h4>출장일</h4><input type="date" id="tD" value="'+esc(V.date)+'"></div><div class="es-sec"><h4>출장자</h4><input type="text" id="tW" value="'+esc(V.who)+'" placeholder="직·성명"></div><div class="es-sec"><h4>출장지</h4><input type="text" id="tP" value="'+esc(V.place)+'"></div></div>';
    h+='<div class="es-sec"><h4>목적</h4><input type="text" id="tO" value="'+esc(V.purpose)+'"></div>';
    h+='<div class="es-sec"><h4>앞 단계에서 끌고 오기 <span class="mini">'+(src.length?'누르면 아래 내용에 들어가요':'확정된 설계변경·실정보고·처리 중 기록이 있으면 여기 나와요')+'</span></h4>'+src.map(function(s){return '<label class="tr-src'+(V.pull[s.k]?' on':'')+'"><input type="checkbox" data-tp="'+esc(s.k)+'"'+(V.pull[s.k]?' checked':'')+'><span><b>'+esc(s.t)+'</b><em class="mini">'+esc(s.d)+'</em></span></label>'}).join('')+
      (openM.length?'<label class="tr-src'+(V.mk?' on':'')+'"><input type="checkbox" id="tMk"'+(V.mk?' checked':'')+'><span><b>미해결 검토 지적 '+openM.length+'건</b><em class="mini">지적사항 칸에 넣어요</em></span></label>':'')+'</div>';
    h+='<div class="es-sec"><h4>점검 내용 <span class="mini">위 선택·사진으로 앱이 자동으로 써요. 고쳐 써도 돼요</span></h4><textarea id="tC" rows="9" placeholder="예: ○ 전력간선 배관 시공 상태 확인 — 이상 없음">'+esc(V.content)+'</textarea><div class="tr-q" style="margin-top:6px"><button type="button" class="chip" id="tRe">초안 다시 쓰기</button><button type="button" class="chip" id="tPh">문장 틀</button></div><div class="tr-cl"><div class="mini"><b>Claude로 다듬기</b> — 글만 복사해서 Claude 앱·웹을 열어요(API 비용 없음, 사진·도면 그림은 안 가요). 답을 복사해 오면 아래 버튼으로 바로 넣어요.</div><div class="tr-q" style="margin-top:6px"><button type="button" class="chip" id="tCl">Claude에 보내기</button><button type="button" class="chip" id="tPs">답 붙여넣기</button></div></div></div>';
    h+='<div class="es-sec"><h4>현장 사진 <span class="mini">'+(P.length?nSel+'장 고름 · 안 골라도 돼요':'이 사업에 찍은 사진이 아직 없어요 — 사진 없이 만들어요')+'</span></h4>'+(P.length?'<div class="tr-q"><button type="button" class="chip" id="tAllD">출장일 사진만</button><button type="button" class="chip" id="tNone">사진 빼기</button></div>':'')+
      Object.keys(days).sort().reverse().slice(0,20).map(function(d){var A=days[d];return '<div class="tr-day"><div class="mini"><b>'+esc(d)+'</b> · '+A.length+'장 <button type="button" class="linkbtn" data-tday="'+d+'">이 날 전부</button></div><div class="ph-grid">'+A.slice(0,40).map(function(m){return '<button type="button" class="ph-t'+(V.sel[m.id]?' on':'')+'" data-tph="'+m.id+'">'+(m.th?'<img src="'+m.th+'" alt="" loading="lazy">':'<i class="mini">사진</i>')+(m.tags&&m.tags.length?'<span>'+esc(m.tags[0])+'</span>':'')+'</button>'}).join('')+'</div></div>'}).join('')+'</div>';
    h+='<div class="g3 mk-act"><button type="button" class="primary" id="tGo">복명서 만들기 · 인쇄</button></div></div>';
    var y=ov.querySelector('.es-box')?ov.querySelector('.es-box').scrollTop:0;ov.innerHTML=h;ov.querySelector('.es-box').scrollTop=y;$('esX').addEventListener('click',closeSheet);
    var keep=function(){V.date=$('tD').value||V.date;V.who=$('tW').value;V.place=$('tP').value;V.purpose=$('tO').value;var c=$('tC').value;if(c!==V.content){V.content=c;V.edited=true}};
    ['tD','tW','tP','tO','tC'].forEach(function(id){$(id).addEventListener('change',keep)});
    ov.querySelectorAll('[data-tp]').forEach(function(c){c.addEventListener('change',function(){keep();if(c.checked)V.pull[c.dataset.tp]=1;else delete V.pull[c.dataset.tp];var a=auto();if(!V.edited)V.content=a;else{var s=src.filter(function(x){return x.k===c.dataset.tp})[0];if(c.checked&&s&&V.content.indexOf(s.txt)<0)V.content=(V.content?V.content+'\n\n':'')+s.txt}setTimeout(draw,0)})});
    var mk=$('tMk');if(mk)mk.addEventListener('change',function(){keep();V.mk=mk.checked;setTimeout(draw,0)});
    $('tRe').addEventListener('click',function(){keep();V.edited=false;V.content=auto();draw()});$('tPh').addEventListener('click',function(){keep();phrEdit(function(){V.edited=false;draw()},true)});
    $('tCl').addEventListener('click',function(){keep();busyBtn($('tCl'),toClaude(trPrompt(p,V,V.content)).then(function(r){if(r==='open')toast('복사했어요. Claude에서 붙여 넣고 보내면 돼요.',4500);else if(r==='share')toast('보냈어요. Claude 답을 복사한 뒤 돌아와 ‘답 붙여넣기’를 누르세요.',4500)}))});
    $('tPs').addEventListener('click',function(){keep();pasteFrom($('tC')).then(function(ok){if(ok){V.content=$('tC').value;V.edited=true;toast('답을 점검 내용에 넣었어요.')}})});
    ov.querySelectorAll('[data-tph]').forEach(function(b){b.addEventListener('click',function(){keep();var id=b.dataset.tph;if(V.sel[id])delete V.sel[id];else V.sel[id]=1;draw()})});
    ov.querySelectorAll('[data-tday]').forEach(function(b){b.addEventListener('click',function(){keep();(days[b.dataset.tday]||[]).forEach(function(m){V.sel[m.id]=1});draw()})});
    var ad=$('tAllD');if(ad)ad.addEventListener('click',function(){keep();V.sel={};P.filter(function(m){return m.date===V.date}).forEach(function(m){V.sel[m.id]=1});if(!Object.keys(V.sel).length)toast(V.date+'에 찍은 사진이 없어요.');draw()});
    var nn=$('tNone');if(nn)nn.addEventListener('click',function(){keep();V.sel={};draw()});
    $('tGo').addEventListener('click',function(){keep();try{localStorage.setItem('ed-trip-who',V.who)}catch(e){}var A=P.filter(function(m){return V.sel[m.id]}).sort(function(a,b){return a.ts-b.ts}),items=[];src.forEach(function(s){if(V.pull[s.k]&&s.items)items=items.concat(s.items)});
      busyBtn($('tGo'),(async function(){var html=await tripReport(A,{date:V.date,who:V.who,place:V.place,purpose:V.purpose,content:esc(V.content).replace(/\n/g,'<br>'),items:items,noMk:!V.mk,noPh:true});
        var nm='출장복명서_'+V.date+'.html',f=new File([html],nm,{type:'text/html'}),rec=await fileRec(f),D=docsOf(p),old=D.filter(function(d){return d.step==='s_trip'&&d.name===nm})[0];
        if(old){old.fid=rec.fid;old.size=f.size;old.ts=Date.now();old.synced=false}else D.push({id:pid(),cat:'trip',step:'s_trip',name:nm,size:f.size,type:'text/html',fid:rec.fid,ts:Date.now(),synced:false});
        var lg=sp.logs.filter(function(l){return l.kind==='출장보고'&&l.date===V.date})[0];if(!lg){lg={id:Date.now().toString(36),stage:'build',kind:'출장보고',date:V.date,title:'',memo:'',st:'ok',ts:Date.now()};sp.logs.push(lg)}lg.title=V.purpose+(A.length?' (사진 '+A.length+'장)':'');
        Object.keys(V.pull).forEach(function(k){if(k.indexOf('chg:')===0){var R=(C.rounds||[]).filter(function(x){return 'chg:'+x.id===k})[0];if(R)R.trip=V.date}});
        await PDB.save(S.projs);syncKick();toast('복명서를 만들고 ‘출장보고’ 절차에 보관했어요.',3500);closeSheet();if(/^(cord|site|cdone)$/.test(S.tab))renderCon(S.tab)})())})}
  draw()}
/* 엑셀(내역서 등)을 앱 안에서 보기 — 폰 엑셀이 없어도 */
async function xlsxView(name,blob){closeSheet();var ov=document.createElement('div');ov.className='esheet';ov.innerHTML='<div class="es-box xv-box"><div class="es-head"><span class="es-ic">'+ico('table')+'</span><div><b>'+esc(name)+'</b><div class="mini">읽는 중…</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div></div>';document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});$('esX').addEventListener('click',closeSheet);
  var sh;try{sh=await readXlsx(await blob.arrayBuffer())}catch(e){toast('엑셀을 읽지 못했어요: '+e.message,5000);closeSheet();return}if(!ov.isConnected)return;sh=sh.filter(function(s){return s.rows&&s.rows.some(function(r){return r&&r.length})});
  var V={i:Math.max(0,sh.findIndex(function(s){return /내역|갑지/.test(s.name)})),q:''};
  function draw(){var s=sh[V.i];if(!s){return}var rows=s.rows.filter(Boolean),nc=0;rows.forEach(function(r){var k=0;Array.from(r).forEach(function(v,j){if(v!==''&&v!=null)k=j+1});nc=Math.max(nc,k)});nc=Math.min(nc,24);
    var vis=rows.filter(function(r){return Array.from(r).some(function(v){return v!==''&&v!=null})&&(!V.q||Array.from(r).join(' ').indexOf(V.q)>=0)});
    var cell=function(v){if(v==null||v==='')return '<td></td>';if(typeof v==='number')return '<td class="n">'+(Math.abs(v)>=1000||Number.isInteger(v)?Math.round(v).toLocaleString():(Math.round(v*1000)/1000))+'</td>';var t=String(v);return '<td'+(t==='당초'?' class="red"':'')+'>'+esc(t.length>60?t.slice(0,60)+'…':t)+'</td>'};
    var h='<div class="es-head"><span class="es-ic">'+ico('table')+'</span><div><b>'+esc(name)+'</b><div class="mini">시트 '+sh.length+'개 · 이 시트 '+vis.length+'줄'+(vis.length>500?' (처음 500줄)':'')+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
      '<div class="xv-tabs">'+sh.map(function(x,i){return '<button type="button" class="chip'+(i===V.i?' on':'')+'" data-xv="'+i+'">'+esc(x.name)+'</button>'}).join('')+'</div><input type="search" id="xvQ" placeholder="이 시트에서 찾기 (품명·규격)" value="'+esc(V.q)+'">'+
      '<div class="xv-wrap"><table class="xv-t">'+vis.slice(0,500).map(function(r){var a=Array.from(r).slice(0,nc),dang=a.some(function(v){return v==='당초'})&&!a.some(function(v){return v==='변경'});return '<tr'+(dang?' class="red"':'')+'>'+a.map(cell).join('')+'</tr>'}).join('')+'</table></div>';
    ov.querySelector('.es-box').innerHTML=h;$('esX').addEventListener('click',closeSheet);ov.querySelectorAll('[data-xv]').forEach(function(b){b.addEventListener('click',function(){V.i=+b.dataset.xv;V.q='';draw()})});$('xvQ').addEventListener('change',function(){V.q=$('xvQ').value.trim();draw()})}
  draw()}
async function docView(d){var bl=await PDB.get(d.fid);if(!bl){toast('파일을 찾지 못했어요.');return}if(/\.xlsx$/i.test(d.name))return xlsxView(d.name,bl);if(/\.html?$/i.test(d.name)){var t=await bl.text();return openPrint(t)}return docOpenFile(d)}
/* 절차 카드에 '앞 단계에서 넘어온 것' 요약 — 설계변경 회차·확정 결과, 출장보고에 끌고 올 것 */
function conSummary(p,id){var C=supOf(p).chg,h='';
  if(id==='s_change'&&C&&C.base&&(C.rounds||[]).length){h+='<div class="con-sum"><b>설계변경 진행</b>'+C.rounds.map(function(R,i){var co=R.cost;return '<div class="con-sr"><span>'+R.no+'회 '+esc(R.title||'')+' <i class="tag '+(R.st==='done'?'ok':'')+'">'+(R.st==='done'?'확정':'작성 중')+'</i>'+(co?'<em class="mini">도급예정액 '+wonS(co.a)+' → '+wonS(co.b)+'</em>':'')+(R.trip?'<em class="mini">복명서 '+esc(R.trip)+'</em>':'')+'</span><button type="button" class="linkbtn" data-chgx="'+i+'">변경내역서 엑셀</button></div>'}).join('')+'</div>'}
  if(id==='s_trip'){var dn=chgDone(p).filter(function(x){return !x.R.trip});if(dn.length)h+='<div class="con-sum"><b>앞에서 넘어온 것</b>'+dn.map(function(x){return '<div class="con-sr"><span>'+x.R.no+'회 설계변경 확정 — 복명서 아직 없음</span><button type="button" class="linkbtn" data-tripc="'+esc(x.R.id)+'">이걸로 복명서</button></div>'}).join('')+'</div>'}
  if(id==='s_gisung'){var GL=gisList(p),ga=+gisOf(p).adv||0;if(GL.length||ga)h+='<div class="con-sum"><b>기성금</b>'+(ga?'<div class="con-sr"><span>선금 '+wonS(ga)+'원</span></div>':'')+GL.map(function(x){return '<div class="con-sr"><span>제'+x.no+'회 · 누계 '+(+x.pc||0).toFixed(1)+' %<em class="mini">'+esc(shortD(x.date))+' · 지급 '+wonS(x.pay)+'원'+(x.dd?' (선금 정산 '+wonS(x.dd)+')':'')+'</em></span><button type="button" class="linkbtn" data-gisn="'+x.no+'">열기</button></div>'}).join('')+'</div>'}
  return h}
var _renderCon2=renderCon;renderCon=function(gid){var r=_renderCon2.apply(this,arguments);var box=$('v-'+gid),p=curProj();if(!box||!p)return r;
  box.querySelectorAll('details[data-cs]').forEach(function(d){var id=d.dataset.cs,h=conSummary(p,id);if(!h)return;var act=d.querySelector('.con-act'),w=document.createElement('div');w.innerHTML=h;if(act)act.parentNode.insertBefore(w.firstChild,act);else d.appendChild(w.firstChild)});
  box.querySelectorAll('[data-chgx]').forEach(function(b){b.addEventListener('click',function(){var C=supOf(p).chg;busyBtn(b,chgXls(p,C,+b.dataset.chgx).catch(function(e){toast(e.message,5000)}))})});
  box.querySelectorAll('[data-gisn]').forEach(function(b){b.addEventListener('click',function(){gisForm(p,+b.dataset.gisn)})});
  box.querySelectorAll('[data-tripc]').forEach(function(b){b.addEventListener('click',function(){tripForm(p,{chg:b.dataset.tripc})})});
  return r};

/* ===================== v5.2 서식함: 기성·준공검사 조서 등 — 입력된 자료로 채우고 결재란 넣어 인쇄·PDF, 틀은 앱에서 고침(localStorage ed-forms, 동기화) =====================
   틀 = {t 제목, to 수신, sign 결재란 켬, rows [[항목, 값틀]], body 본문, foot 끝부분, step 넣을 절차}. 값틀의 {키}는 사업 자료로 채움(FORM_KEYS) */
var FORM_DEF=[
 {id:'gisung_insp',t:'기성부분 검사조서',step:'s_gisung',sign:1,to:'{발주기관}장 귀하',rows:[['공 사 명','{공사명}'],['계약상대자','{계약상대자}'],['계약금액','금 {계약금액한글}원정 (₩{계약금액})'],['계약일자','{계약일}'],['착공일자','{착공일}'],['준공예정일','{준공예정일}'],['기성 회차','제 {기성회차} 회'],['기성부분 금액','금 {기성금액한글}원정 (₩{기성금액})'],['누계 기성률','{기성률} %'],['검사일자','{검사일}']],body:'위 공사의 기성부분에 대하여 「지방자치단체를 당사자로 하는 계약에 관한 법률」 제17조에 따라 검사한 결과, 설계도서 및 계약 내용대로 시공되었음을 확인합니다.',foot:'{검사일}\n\n검 사 자 :  {검사자소속}  {검사자}  (인)\n입 회 자 :  {계약상대자}  현장대리인  {현장대리인}  (인)'},
 {id:'gisung_sup',nb:1,t:'기성부분 감독조서',step:'s_gisung',sign:1,to:'{발주기관}장 귀하',rows:[['공 사 명','{공사명}'],['계약상대자','{계약상대자}'],['계약금액','금 {계약금액한글}원정 (₩{계약금액})'],['계약일자','{계약일}'],['착공일자','{착공일}'],['준공예정일','{준공예정일}'],['기성 회차','제 {기성회차} 회'],['기성부분 금액','금 {기성금액한글}원정 (₩{기성금액})'],['누계 기성률','{기성률} %'],['확인일자','{검사일}']],body:'위 공사의 기성부분에 대하여 「지방자치단체를 당사자로 하는 계약에 관한 법률」 제16조에 따라 감독한 결과, 설계도서 및 계약 내용대로 시공되었음을 확인합니다.\n(같은 법 시행령 제64조제6항에 따라 이 조서로 기성검사를 갈음함)',foot:'{검사일}\n\n공사감독자 :  {검사자소속}  {감독자}  (인)\n입 회 자 :  {계약상대자}  현장대리인  {현장대리인}  (인)'},
 {id:'gisung_req',t:'기성검사원',step:'s_gisung',sign:0,to:'{발주기관}장 귀하',rows:[['공 사 명','{공사명}'],['계약금액','금 {계약금액한글}원정 (₩{계약금액})'],['계약일자','{계약일}'],['착공일자','{착공일}'],['준공예정일','{준공예정일}'],['기성 회차','제 {기성회차} 회'],['기성부분 금액','금 {기성금액한글}원정 (₩{기성금액})'],['누계 기성률','{기성률} %']],body:'위 공사의 기성부분이 완료되었으므로 기성검사를 요청합니다.\n\n붙임  1. 기성내역서 1부.\n      2. 기성부분 사진 1부.  끝.',foot:'{오늘}\n\n계약상대자 :  {계약상대자}\n대 표 자 :  {대표자}  (인)'},
 {id:'done_req',t:'준 공 계',step:'d_report',sign:0,to:'{발주기관}장 귀하',rows:[['공 사 명','{공사명}'],['계약금액','금 {계약금액한글}원정 (₩{계약금액})'],['계약일자','{계약일}'],['착공일자','{착공일}'],['준공예정일','{준공예정일}'],['준공일자','{준공일}']],body:'위 공사를 계약 내용대로 준공하였으므로 준공계를 제출합니다.\n\n붙임  1. 준공내역서 1부.\n      2. 준공사진첩 1부.\n      3. 준공도면 1부.  끝.',foot:'{오늘}\n\n계약상대자 :  {계약상대자}\n대 표 자 :  {대표자}  (인)'},
 {id:'done_insp',t:'준공검사 조서',step:'d_insp',sign:1,to:'{발주기관}장 귀하',rows:[['공 사 명','{공사명}'],['계약상대자','{계약상대자}'],['계약금액','금 {계약금액한글}원정 (₩{계약금액})'],['계약일자','{계약일}'],['착공일자','{착공일}'],['준공예정일','{준공예정일}'],['준공일자','{준공일}'],['검사일자','{검사일}'],['검사 결과','{검사결과}']],body:'위 공사의 준공에 대하여 「지방자치단체를 당사자로 하는 계약에 관한 법률」 제17조에 따라 검사한 결과, 설계도서 및 계약 내용대로 준공되었음을 확인합니다.',foot:'{검사일}\n\n검 사 자 :  {검사자소속}  {검사자}  (인)\n입 회 자 :  {계약상대자}  현장대리인  {현장대리인}  (인)'},
 {id:'daily',t:'공사감독 일지',step:'s_build',sign:1,to:'',rows:[['공 사 명','{공사명}'],['일    자','{감독일}  ({날씨})'],['공 정 률','{공정률} %'],['작업 내용','{작업내용}'],['감독 내용','{감독내용}'],['지시 사항','{지시사항}']],body:'',foot:'공사감독자 :  {감독자}  (인)'},
 {id:'silj',t:'실 정 보 고 서',step:'s_silj',sign:1,to:'',rows:[['공 사 명','{공사명}'],['계약상대자','{계약상대자}'],['보고 일자','{오늘}'],['현장 실정','{실정내용}'],['발생 원인','{원인}'],['조치 계획(안)','{조치안}'],['소요 예산','{소요금액}']],body:'위와 같이 현장 실정을 보고하오니 검토하여 주시기 바랍니다.',foot:'{오늘}\n\n공사감독자 :  {감독자}  (인)'},
 {id:'defect',t:'하자검사 조서',step:'d_hand',sign:1,to:'{발주기관}장 귀하',rows:[['공 사 명','{공사명}'],['계약상대자','{계약상대자}'],['준공일자','{준공일}'],['하자담보책임기간','{하자기간}'],['검사일자','{검사일}'],['검사 결과','{검사결과}'],['조치 사항','{조치사항}']],body:'위 공사의 하자 여부를 검사한 결과 위와 같음을 확인합니다.',foot:'{검사일}\n\n검 사 자 :  {검사자소속}  {검사자}  (인)\n입 회 자 :  {계약상대자}  (인)'},
 {id:'handover',t:'시설물 인수인계서',step:'d_hand',sign:1,to:'',rows:[['공 사 명','{공사명}'],['시 설 물','{학교} {공종}설비'],['준공일자','{준공일}'],['인계 목록','{인계목록}']],body:'위 시설물과 관련 서류를 아래와 같이 인수인계합니다.',foot:'{오늘}\n\n인 계 자 :  {계약상대자}  현장대리인  {현장대리인}  (인)\n인 수 자 :  {학교}  {인수자}  (인)\n입 회 자 :  공사감독자  {감독자}  (인)'}];
var FORM_DRAFT=['작업내용','감독내용','실정내용','조치안'];
var FORM_IN={기성회차:'1',기성률:'',검사결과:'합격',하자기간:'준공일로부터 2년',날씨:'맑음',인계목록:'준공도면 1부, 시설물 사용설명서 1부, 시험성적서 1부, 예비품 목록 1부, 하자보수보증서 1부',조치사항:'없음'};
function formsLS(){try{return JSON.parse(localStorage.getItem('ed-forms')||'{}')||{}}catch(e){return {}}}
function formsSave(o){o.mt=Date.now();try{localStorage.setItem('ed-forms',JSON.stringify(o))}catch(e){}if(typeof cloudSoon==='function')cloudSoon()}
function formSign(){var o=formsLS();return o.sign||['담 당','팀 장','과 장']}
function formList(){var o=formsLS(),c=o.forms||{},L=FORM_DEF.map(function(d){return Object.assign({},d,c[d.id]||{},{id:d.id,builtin:1})});Object.keys(c).forEach(function(k){if(!FORM_DEF.some(function(d){return d.id===k})&&c[k]&&!c[k].del)L.push(Object.assign({id:k},c[k]))});return L.filter(function(f){return !f.del})}
function formGet(id){return formList().filter(function(f){return f.id===id})[0]}
function fdd(x){x=x||'';return /^\d{4}-\d{2}-\d{2}$/.test(x)?dotDate(x):x}
function formDays(a,b){var x=new Date(a),y=new Date(b);return isNaN(x)||isNaN(y)?'':Math.round((y-x)/864e5)+1}
async function formData(p){var v=(await eduDefaults(p,{id:'order'})).v,pl=p.plan||{},cB=((pl.contracts||[]).filter(function(c){return c.kind!=='용역'}).slice(-1)[0])||{},sv=p.formv||{},me='';try{me=meWho()}catch(e){}
  var chg=chgLast(p),amt=+v.amount||0,inst=myInst();
  var D={공사명:v.name||p.name,사업명:p.bizName||p.name,학교:pl.school||'',공종:p.trade||'',계약상대자:v.vendor||'',대표자:cB.ceo||'',계약금액:amt?amt.toLocaleString():'',계약금액한글:amt?korWon(amt):'',계약일:fdd(cB.date),착공일:fdd(v.start),준공예정일:fdd(v.end),공사기간:formDays(v.start,v.end)?formDays(v.start,v.end)+'일':'',
    변경계약금액:chg?chg.b.toLocaleString():'',오늘:dotDate?dotDate(ymd()):ymd(),감독자:me,현장대리인:'',발주기관:inst||(pl.school||''),검사자:me,검사자소속:'',검사일:dotDate?dotDate(ymd()):ymd(),준공일:fdd(v.end),감독일:dotDate?dotDate(ymd()):ymd(),인수자:''};
  await phLoad();var day=ymd(),sp0=p.sup||{},TP=(S.photos||[]).filter(function(m){return m.pid===p.id&&m.date===day&&!m.video}).sort(function(a,b){return a.ts-b.ts}),TL=(sp0.logs||[]).filter(function(l){return l.date===day}),SL=(sp0.logs||[]).filter(function(l){return l.kind==='실정보고'}).sort(function(a,b){return String(b.date).localeCompare(String(a.date))})[0],CR=((sp0.chg||{}).rounds||[]).filter(function(R){return R.reason}).slice(-1)[0];
  D.작업내용=draftPhotos(TP).map(function(x){return '○ '+x}).join('\n');D.감독내용=TL.map(function(l){return '○ '+phrFill(phrGet('trip.log'),{종류:l.kind,제목:l.title,메모:l.memo})}).join('\n');
  D.실정내용=SL?phrFill('{제목}[ — {메모}]',{제목:SL.title,메모:SL.memo}):'';D.조치안=CR?phrFill('제{회}회 설계변경 시행[ — {사유}]',{회:CR.no,사유:CR.reason}):'';
  Object.keys(FORM_IN).forEach(function(k){if(D[k]==null||D[k]==='')D[k]=FORM_IN[k]});Object.keys(sv).forEach(function(k){if(FORM_DRAFT.indexOf(k)<0&&sv[k]!==''&&sv[k]!=null)D[k]=sv[k]});
  if(D.기성금액&&!/[가-힣]/.test(D.기성금액)){var g=+String(D.기성금액).replace(/[^\d]/g,'');if(g){D.기성금액=g.toLocaleString();D.기성금액한글=korWon(g);if(amt&&!sv.기성률)D.기성률=(g/amt*100).toFixed(1)}}
  return D}
function formKeys(f){var s=[f.to||'',f.body||'',f.foot||''].concat((f.rows||[]).map(function(r){return r[1]})).join(' '),o=[];s.replace(/\{([^{}]+)\}/g,function(_,k){if(o.indexOf(k)<0)o.push(k)});return o}
var FORM_OPT=['검사자소속','인수자','대표자'];
function formFill(t,D){return esc(t||'').replace(/\{([^{}]+)\}/g,function(_,k){var v=D[k];return v!=null&&v!==''?esc(v):FORM_OPT.indexOf(k)>=0?'':'<span class="blank">　　　　　</span>'}).replace(/\n/g,'<br>')}
function formHtml(f,D){var sg=formSign();
  return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(f.t.replace(/\s+/g,''))+'</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><style>@page{size:A4;margin:16mm 15mm}body{font-family:"Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif;color:#111;margin:0;padding:16px;font-size:13px}.bar{text-align:right;margin-bottom:8px}.bar button{font:inherit;padding:8px 14px;border-radius:8px;border:0;background:#2563eb;color:#fff}@media print{.bar{display:none}body{padding:0}}'+
   '.sg{float:right;border-collapse:collapse;margin:0 0 10px 10px}.sg td,.sg th{border:1px solid #333;text-align:center;font-size:12px}.sg th{width:16px;padding:4px 2px;line-height:1.3;background:#f3f4f6}.sg .l{min-width:58px;padding:4px 6px;height:18px}.sg .s{height:46px}'+
   'h1{clear:both;text-align:center;font-size:26px;letter-spacing:.35em;margin:26px 0 22px}table.f{width:100%;border-collapse:collapse}table.f th{width:120px;background:#f3f4f6;border:1px solid #333;padding:9px 8px;font-weight:600;text-align:center;letter-spacing:.05em}table.f td{border:1px solid #333;padding:9px 10px;line-height:1.6}'+
   '.body{margin:26px 4px;line-height:2;font-size:14px}.foot{margin-top:26px;text-align:center;line-height:2.1;font-size:14px}.to{margin-top:34px;font-size:17px;font-weight:700;text-align:left}.blank{display:inline-block;min-width:60px;border-bottom:1px solid #999}</style></head><body><div class="bar"><button onclick="print()">인쇄 · PDF로 저장</button></div>'+
   (f.sign?'<table class="sg"><tr><th rowspan="2">결<br>재</th>'+sg.map(function(x){return '<td class="l">'+esc(x)+'</td>'}).join('')+'</tr><tr>'+sg.map(function(){return '<td class="s"></td>'}).join('')+'</tr></table>':'')+
   '<h1>'+esc(f.t)+'</h1><table class="f">'+(f.rows||[]).map(function(r){return '<tr><th>'+esc(r[0])+'</th><td>'+formFill(r[1],D)+'</td></tr>'}).join('')+'</table>'+(f.body?'<div class="body">'+formFill(f.body,D)+'</div>':'')+(f.foot?'<div class="foot">'+formFill(f.foot,D)+'</div>':'')+(f.to?'<div class="to">'+formFill(f.to,D)+'</div>':'')+'</body></html>'}
var FORM_AUTO=['공사명','사업명','학교','공종','계약상대자','계약금액','계약금액한글','계약일','착공일','준공예정일','공사기간','변경계약금액','오늘','발주기관'];
async function formMake(p,id){p=p||curProj();if(!p){toast('먼저 사업을 고르세요.');return}var f=formGet(id);if(!f)return;closeSheet();var D=await formData(p),A0=Object.assign({},D),keys=formKeys(f).filter(function(k){return !/한글$/.test(k)});
  var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});
  var inK=keys.filter(function(k){return FORM_AUTO.indexOf(k)<0}),auK=keys.filter(function(k){return FORM_AUTO.indexOf(k)>=0});
  var row=function(k,auto){var big=/내용|사항|목록|실정|원인|조치안/.test(k);return '<div class="es-sec fm-in"><h4>'+esc(k)+(auto?' <span class="mini">사업 자료에서</span>':FORM_DRAFT.indexOf(k)>=0?' <span class="mini">오늘 사진·기록으로 자동 작성</span>':'')+'</h4>'+(big?'<textarea data-fk="'+esc(k)+'" rows="'+(FORM_DRAFT.indexOf(k)>=0?5:3)+'">'+esc(D[k]||'')+'</textarea>':'<input type="text" data-fk="'+esc(k)+'" value="'+esc(D[k]||'')+'"'+(/금액/.test(k)?' inputmode="numeric"':'')+'>')+'</div>'};
  ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('sheet')+'</span><div><b>'+esc(f.t)+'</b><div class="mini">'+esc(p.name)+' — 채워진 값은 사업·계약·공사 정보에서 가져왔어요. 고치면 이 사업에 기억돼요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
    (inK.length?'<div class="fm-g">'+inK.map(function(k){return row(k,false)}).join('')+'</div>':'')+'<details class="fm-auto"'+(auK.some(function(k){return !D[k]})?' open':'')+'><summary class="mini"><b>사업 자료에서 채운 값 '+auK.length+'개</b> — 눌러서 확인·고치기</summary><div class="fm-g">'+auK.map(function(k){return row(k,true)}).join('')+'</div></details>'+
    '<div class="g3 mk-act"><button type="button" id="fmEd">틀 고치기</button><button type="button" id="fmSave">이 절차에 보관</button><button type="button" class="primary" id="fmPr">인쇄 · PDF</button></div></div>';
  $('esX').addEventListener('click',closeSheet);
  var read=function(){var sv=p.formv=p.formv||{};ov.querySelectorAll('[data-fk]').forEach(function(e){var k=e.dataset.fk,v=e.value.trim();D[k]=v;if(FORM_DRAFT.indexOf(k)>=0)return;if(FORM_AUTO.indexOf(k)<0||v!==A0[k])sv[k]=v});
    if(/금액/.test(keys.join(' ')))keys.forEach(function(k){if(/금액$/.test(k)&&D[k]){var n=+String(D[k]).replace(/[^\d]/g,'');if(n){D[k]=n.toLocaleString();D[k+'한글']=korWon(n)}}});
    if(D.기성금액&&D.계약금액&&!(p.formv.기성률)){var g=+String(D.기성금액).replace(/[^\d]/g,''),c=+String(D.계약금액).replace(/[^\d]/g,'');if(g&&c)D.기성률=(g/c*100).toFixed(1)}
    if(D.기성금액)p.formv.기성금액=D.기성금액;return PDB.save(S.projs)};
  $('fmPr').addEventListener('click',function(){read().then(function(){openPrint(formHtml(f,D))})});
  $('fmEd').addEventListener('click',function(){read().then(function(){formEdit(id,function(){formMake(p,id)})})});
  $('fmSave').addEventListener('click',function(){var b=$('fmSave');busyBtn(b,read().then(async function(){var html=formHtml(f,D),nm=f.t.replace(/\s+/g,'')+'_'+ymd()+'.html',fl=new File([html],nm,{type:'text/html'}),rec=await fileRec(fl),Dd=docsOf(p),st=f.step&&conStep(f.step)?f.step:'s_build',c=conStep(st),old=Dd.filter(function(d){return d.step===st&&d.name===nm})[0];
    if(old){old.fid=rec.fid;old.size=fl.size;old.ts=Date.now();old.synced=false}else Dd.push({id:pid(),cat:c.s.cats[0],step:st,name:nm,size:fl.size,type:'text/html',fid:rec.fid,ts:Date.now(),synced:false});
    await PDB.save(S.projs);syncKick();toast('‘'+c.g.t+' › '+c.s.t+'’에 보관했어요.');closeSheet();if(/^(cord|site|cdone)$/.test(S.tab))renderCon(S.tab);if(S.tab==='slog')renderSlog()}))})}
function formEdit(id,back){var isNew=!id,f=isNew?{id:'my'+Date.now().toString(36),t:'새 서식',sign:1,to:'',rows:[['공 사 명','{공사명}']],body:'',foot:'{오늘}',step:'s_build'}:formGet(id);closeSheet();
  var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});
  var keys=FORM_AUTO.concat(['감독자','현장대리인','대표자','검사자','검사자소속','검사일','준공일','기성회차','기성금액','기성금액한글','기성률','검사결과','하자기간','인계목록','인수자','조치사항']);
  var steps=[];CON.forEach(function(g){g.steps.forEach(function(s){steps.push([s.id,g.t+' › '+s.t])})});
  ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('sheet')+'</span><div><b>서식 틀 고치기'+(f.builtin?'':' · 내 서식')+'</b><div class="mini">{키}는 사업 자료로 채워져요. 없는 키를 새로 쓰면 만들 때 입력칸이 생겨요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
   '<div class="g3"><div class="es-sec"><h4>제목</h4><input type="text" id="feT" value="'+esc(f.t)+'"></div><div class="es-sec"><h4>넣을 절차</h4><select id="feS" class="ovsel">'+steps.map(function(s){return '<option value="'+s[0]+'"'+(s[0]===f.step?' selected':'')+'>'+esc(s[1])+'</option>'}).join('')+'</select></div></div>'+
   '<div class="es-sec"><h4>결재란</h4><label class="exp"><input type="checkbox" id="feG"'+(f.sign?' checked':'')+'> 이 서식에 결재란 넣기</label><div class="mini" style="margin-top:6px">결재란 칸(모든 서식 공통, 쉼표로): </div><input type="text" id="feSg" value="'+esc(formSign().join(', '))+'" placeholder="담 당, 팀 장, 과 장"></div>'+
   '<div class="es-sec"><h4>표 항목 <span class="mini">한 줄에 하나 — 항목 = 값</span></h4><textarea id="feR" rows="8">'+esc((f.rows||[]).map(function(r){return r[0]+' = '+r[1]}).join('\n'))+'</textarea></div>'+
   '<div class="es-sec"><h4>본문</h4><textarea id="feB" rows="4">'+esc(f.body||'')+'</textarea></div><div class="es-sec"><h4>끝부분(날짜·서명)</h4><textarea id="feF" rows="4">'+esc(f.foot||'')+'</textarea></div><div class="es-sec"><h4>수신</h4><input type="text" id="feTo" value="'+esc(f.to||'')+'" placeholder="{발주기관}장 귀하"></div>'+
   '<div class="es-sec"><h4>쓸 수 있는 키 <span class="mini">누르면 복사</span></h4><div class="fe-keys">'+keys.map(function(k){return '<button type="button" class="chip" data-fek="'+esc(k)+'">{'+esc(k)+'}</button>'}).join('')+'</div></div>'+
   '<div class="g3 mk-act">'+(f.builtin?'<button type="button" id="feR0">기본으로 되돌리기</button>':isNew?'':'<button type="button" id="feDel">이 서식 지우기</button>')+'<button type="button" class="primary" id="feOk">저장</button></div></div>';
  $('esX').addEventListener('click',function(){closeSheet();if(back)back()});
  ov.querySelectorAll('[data-fek]').forEach(function(b){b.addEventListener('click',function(){copyText('{'+b.dataset.fek+'}');toast('{'+b.dataset.fek+'} 복사했어요 — 붙여 넣으세요.')})});
  var save=function(o){var L=formsLS();L.forms=L.forms||{};L.forms[f.id]=o;var sg=$('feSg').value.split(/[,，]/).map(function(x){return x.trim()}).filter(Boolean);if(sg.length)L.sign=sg;formsSave(L)};
  $('feOk').addEventListener('click',function(){var rows=$('feR').value.split('\n').map(function(l){var i=l.indexOf('=');return i<0?[l.trim(),'']:[l.slice(0,i).trim(),l.slice(i+1).trim()]}).filter(function(r){return r[0]});
    save({t:$('feT').value.trim()||f.t,step:$('feS').value,sign:$('feG').checked?1:0,rows:rows,body:$('feB').value,foot:$('feF').value,to:$('feTo').value});toast('서식 틀을 저장했어요.');closeSheet();if(back)back();else if(S.tab==='slog')renderSlog()});
  var r0=$('feR0');if(r0)r0.addEventListener('click',function(){if(!confirm('이 서식을 기본 틀로 되돌릴까요?'))return;var L=formsLS();if(L.forms)delete L.forms[f.id];formsSave(L);closeSheet();if(back)back();else if(S.tab==='slog')renderSlog()});
  var dl=$('feDel');if(dl)dl.addEventListener('click',function(){if(!confirm('이 서식을 지울까요?'))return;var L=formsLS();L.forms=L.forms||{};L.forms[f.id]={del:1};formsSave(L);closeSheet();if(S.tab==='slog')renderSlog()})}
function formsCardHtml(){var L=formList();return '<div class="card fm-card"><div class="home-top"><div><b>서식함</b><div class="mini">입력된 사업·계약 자료로 채워 결재란까지 넣어 인쇄·PDF. 틀은 고쳐 쓸 수 있어요(실제 서식을 주시면 그대로 맞춰 드려요).</div></div></div><div class="fm-list">'+
  L.map(function(f){var c=f.step&&conStep(f.step);return '<div class="fm-r"><button type="button" class="fm-n" data-fmk="'+esc(f.id)+'"><b>'+esc(f.t)+'</b><span class="mini">'+(c?esc(c.g.t+' › '+c.s.t):'')+(f.sign?' · 결재란':'')+'</span></button><button type="button" class="linkbtn" data-fme="'+esc(f.id)+'">틀</button></div>'}).join('')+'</div><div class="g3" style="margin-top:8px"><button type="button" id="fmNew">+ 내 서식 만들기</button><button type="button" id="fmPh">문장 틀(초안 말투)</button></div></div>'}
function formsBind(box,p){box.querySelectorAll('[data-fmk]').forEach(function(b){b.addEventListener('click',function(){formMake(p,b.dataset.fmk)})});box.querySelectorAll('[data-fme]').forEach(function(b){b.addEventListener('click',function(){formEdit(b.dataset.fme)})});var n=box.querySelector('#fmNew');if(n)n.addEventListener('click',function(){formEdit(null)});var ph=box.querySelector('#fmPh');if(ph)ph.addEventListener('click',function(){phrEdit()})}
var _renderSlog0=renderSlog;renderSlog=function(){var r=_renderSlog0.apply(this,arguments),box=$('v-slog'),p=curProj();if(box&&p){var d=document.createElement('div');d.innerHTML=formsCardHtml();box.insertBefore(d.firstChild,box.firstChild);formsBind(box,p)}return r};
/* 절차 카드의 버튼줄에 그 절차 서식 버튼 */
var _renderCon3=renderCon;renderCon=function(gid){var r=_renderCon3.apply(this,arguments),box=$('v-'+gid),p=curProj();if(!box||!p)return r;var L=formList();
  box.querySelectorAll('details[data-cs]').forEach(function(d){var fs=L.filter(function(f){return f.step===d.dataset.cs&&!f.nb}),act=d.querySelector('.con-act');if(!fs.length||!act)return;fs.forEach(function(f){var b=document.createElement('button');b.type='button';b.textContent=f.t.replace(/\s{2,}/g,' ').replace(/^(.) (.) (.)$/,'$1$2$3');b.addEventListener('click',function(){formMake(p,f.id)});act.insertBefore(b,act.querySelector('.ghost'))})});return r};

/* ===================== v5.3 초안 쓰기 — API 없이 문장 틀로 조립(무료) + 원하면 Claude 앱에 글만 보내 다듬기 =====================
   문장 틀 {키}는 자료로 채우고, [ ... ] 안은 안의 {키}가 하나라도 비면 통째로 뺀다. 틀은 앱에서 고침(localStorage ed-phrases, 동기화) */
var PHR_DEF={
 'trip.head':['첫 문장','{공사명} 현장을 방문하여 아래와 같이 시공 상태를 확인하였음.','{공사명}'],
 'trip.photo':['사진 위치별 한 줄','{위치}[: {작업}][ ({단계})] 시공 상태 확인[ — {메모}].','{위치} {작업} {단계} {메모}'],
 'trip.chg':['설계변경','{회}회 설계변경[({제목})] 관련 현장 확인[ — 변경 사유: {사유}]. 변경 품목 {품목수}개(증가 {증}·감소 {감}·신규 {신규})[, 도급예정액 {당초}원 → {변경}원({증감}원)].','{회} {제목} {사유} {품목수} {증} {감} {신규} {당초} {변경} {증감}'],
 'trip.log':['기록(실정보고 등)','{종류}: {제목}[ — {메모}]','{종류} {제목} {메모}'],
 'trip.tail':['맺음','확인 결과 {결과}.[ {조치}]','{결과} {조치}'],
 'res.ok':['결과 — 이상 없을 때','설계도서 및 관련 기준에 따라 시공되고 있음','(없음)'],
 'res.ng':['결과 — 지적사항 사진이 있을 때','일부 보완이 필요하여 시정 지시함','(없음)'],
 'act.ng':['조치 — 지적사항 사진이 있을 때','지적 사항은 업체에 시정 지시하고 조치 결과를 확인할 예정임.','(없음)']};
function phrLS(){try{return JSON.parse(localStorage.getItem('ed-phrases')||'{}')||{}}catch(e){return {}}}
function phrGet(k){var o=phrLS();return (o.t&&o.t[k]!=null&&o.t[k]!=='')?o.t[k]:PHR_DEF[k][1]}
function phrFill(t,v){t=String(t||'');var val=function(k){var x=v[k];return x==null?'':String(x).trim()};
  t=t.replace(/\[([^\[\]]*)\]/g,function(_,g){var ok=true;g.replace(/\{([^{}]+)\}/g,function(_2,k){if(!val(k))ok=false;return ''});return ok?g:''});
  t=t.replace(/\{([^{}]+)\}/g,function(_,k){return val(k)});return t.replace(/\s+([.,)])/g,'$1').replace(/\(\)/g,'').replace(/ {2,}/g,' ').trim()}
function draftPhotos(A){var G={},ord=[];(A||[]).forEach(function(m){var k=m.loc||'';if(!G[k]){G[k]={loc:k,w:[],t:[],m:[]};ord.push(k)}var g=G[k];if(m.work&&g.w.indexOf(m.work)<0)g.w.push(m.work);(m.tags||[]).forEach(function(t){if(g.t.indexOf(t)<0)g.t.push(t)});if(m.memo&&g.m.indexOf(m.memo)<0)g.m.push(m.memo)});
  return ord.map(function(k){var g=G[k];return phrFill(phrGet('trip.photo'),{위치:g.loc||'현장',작업:g.w.join(', '),단계:g.t.join(', '),메모:g.m.join(', ')})})}
function draftChg(R,ch,co){var up=ch.filter(function(r){return !r.isNew&&r.q1>r.q0}).length,dn=ch.filter(function(r){return !r.isNew&&r.q1<r.q0}).length,nw=ch.filter(function(r){return r.isNew}).length;
  return phrFill(phrGet('trip.chg'),{회:R.no,제목:R.title,사유:R.reason,품목수:ch.length,증:up,감:dn,신규:nw,당초:co?wonS(co.a):'',변경:co?wonS(co.b):'',증감:co?(co.b>=co.a?'+':'')+wonS(co.b-co.a):''})}
function draftTail(A){var ng=(A||[]).some(function(m){return (m.tags||[]).indexOf('지적사항')>=0});return phrFill(phrGet('trip.tail'),{결과:phrGet(ng?'res.ng':'res.ok'),조치:ng?phrGet('act.ng'):''})}
function phrEdit(back,stack){if(!stack)closeSheet();var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)done()});
  var keys=Object.keys(PHR_DEF);
  ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('sheet')+'</span><div><b>문장 틀 고치기</b><div class="mini">앱이 초안을 쓸 때 쓰는 문장이에요. {키}는 자료로 채워지고, [ ] 안은 {키}가 비면 통째로 빠져요. 실제 복명서 예시를 보고 말투를 맞춰 보세요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
   keys.map(function(k){var d=PHR_DEF[k];return '<div class="es-sec"><h4>'+esc(d[0])+' <span class="mini">'+esc(d[2])+'</span></h4><textarea data-pk="'+k+'" rows="'+(d[1].length>60?3:2)+'">'+esc(phrGet(k))+'</textarea></div>'}).join('')+
   '<div class="g3 mk-act"><button type="button" id="pkR">모두 기본으로</button><button type="button" class="primary" id="pkOk">저장</button></div></div>';
  var done=function(){if(stack)ov.remove();else closeSheet();if(back)back()};$('esX').addEventListener('click',done);
  $('pkOk').addEventListener('click',function(){var o=phrLS();o.t={};ov.querySelectorAll('[data-pk]').forEach(function(e){var v=e.value.trim();if(v&&v!==PHR_DEF[e.dataset.pk][1])o.t[e.dataset.pk]=v});o.mt=Date.now();try{localStorage.setItem('ed-phrases',JSON.stringify(o))}catch(e){}if(typeof cloudSoon==='function')cloudSoon();toast('문장 틀을 저장했어요.');done()});
  $('pkR').addEventListener('click',function(){if(!confirm('문장 틀을 모두 기본으로 되돌릴까요?'))return;try{localStorage.removeItem('ed-phrases')}catch(e){}toast('기본으로 되돌렸어요.');done()})}
/* Claude 앱·웹으로 글만 보내기 — API 비용 없음(구독 앱 사용). 도면·사진 그림은 보내지 않는다. 답을 받으면 '붙여넣기'로 가져온다 */
async function pasteFrom(ta){try{var t=await navigator.clipboard.readText();if(!t){toast('복사된 글이 없어요. Claude 답을 길게 눌러 복사한 뒤 다시 눌러 주세요.',4000);return false}ta.value=t;ta.dispatchEvent(new Event('change'));return true}catch(e){toast('붙여넣기 권한이 없어요. 칸을 길게 눌러 직접 붙여 넣어 주세요.',4500);ta.focus();return false}}
function trPrompt(p,V,text){return '아래는 교육청 시설 담당자가 쓴 현장 출장복명서의 \'점검 내용\' 초안이에요. 공문서 말투(~하였음, ~함)로 간결하고 자연스럽게 다듬어 주세요. 숫자·금액·위치·날짜는 절대 바꾸지 말고, 없는 내용을 지어내지 마세요. 줄 앞의 ○ 표시는 유지하고, 다듬은 본문만 답해 주세요.\n\n[공사] '+p.name+'\n[출장일] '+V.date+'\n[목적] '+V.purpose+'\n\n[초안]\n'+text}


/* 창이 떠 있으면 html에 ov-open — 뒤 화면 스크롤 잠금(현재 스크롤 위치 유지) */
(function(){var sel='.esheet,.ihelp,.m3d,.cadprog,.cam',h=document.documentElement;function chk(){var on=!!document.querySelector(sel);if(on===h.classList.contains('ov-open'))return;if(on){h.dataset.sy=window.scrollY;h.classList.add('ov-open')}else{h.classList.remove('ov-open');var y=+h.dataset.sy||0;if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y)}}
new MutationObserver(chk).observe(document.body,{childList:true,subtree:true});chk()})();
