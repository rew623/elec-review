#!/usr/bin/env node
/* 도면 뷰어(남에게 주는 것) 묶기: src/viewer/ + 앱에서 뽑은 그리기·도면 나누기 코드 + CAD 작업자 → viewer/index.html 한 파일
   node tools/viewer-build.js [--check]      (tools/build.js가 끝에 같이 부른다)
   · 앱 코드를 베껴 두지 않는다: 아래 ROOTS와 그것이 부르는 것을 src/js에서 골라 담는다. 앱을 고치면 뷰어도 같이 좋아진다
   · STUB = 뷰어가 직접 갖고 있거나(src/viewer/app.js) 필요 없는 이름. 뽑은 코드가 새 이름을 부르게 되면 저절로 따라 들어온다
   · 작업자 셋(cad-worker·cad-dwg·cad-fast)도 파일 안에 넣어, 인터넷 없이 더블클릭해도(file://) 열린다 */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const ROOTS='paintCore cxFrames shlFix cxSub cxFitTx cxEdgeAll cxsCut cxsJoin cxsThin cxsX rvCadN cxrK cxrFind cidLib pageTexts vdraw vPaint vDone vZoomTo vTo vGlide viewClamp pgDrag pgDrop pgTurn pgGo vFin vTrack zoomAt fitView fitNow cadCap cadTooBig fileFp CADPV CADVER cxShAt cxIn SegL GLX oiBmp fdSc pgAt'.split(' ');
const STUB='S paint loadPage paintOv paintZones PV PGC pfOn pfScan pfPage pfSharp cv ctx dpr stage MOB css ls toast esc $ draw cxErApply vMakeImg WJ pdfColOn fitTop fitBot fitLt fitRt pgTip pgNm rvColors ptrs pinch drag raf cxPage'.split(' ');
function mods(){const root=require('child_process').execSync('npm root -g').toString().trim(),es=fs.realpathSync(path.join(root,'eslint')),q=m=>require(require.resolve(m,{paths:[__dirname,es,root]}));return {espree:q('espree'),scope:q('eslint-scope')}}
function pick(js){const {espree,scope}=mods(),ast=espree.parse(js,{ecmaVersion:'latest',range:true}),sm=scope.analyze(ast,{ecmaVersion:2022}),f=sm.globalScope.childScopes[0],B=f.block.body.body,at=p=>B.findIndex(s=>p>=s.range[0]&&p<s.range[1]),V={},D=B.map(()=>[]),has=new Set(STUB);
  f.variables.forEach(v=>{if(v.defs.length)V[v.name]=v.defs.map(d=>at(d.name.range[0]));v.references.forEach(r=>{const i=at(r.identifier.range[0]);if(i>=0)D[i].push(v.name)})});
  const take=new Set(),seen=new Set(),q=ROOTS.slice();while(q.length){const n=q.pop();if(seen.has(n)||has.has(n))continue;seen.add(n);if(!V[n]){if(ROOTS.includes(n))throw new Error('뷰어: 앱에 '+n+'이(가) 없어요 — ROOTS를 고치세요');continue}const i=V[n][V[n].length-1];take.add(i);D[i].forEach(x=>q.push(x))}
  return [...take].sort((a,b)=>a-b).map(i=>js.slice(B[i].range[0],B[i].range[1])).join('\n')}
const safe=s=>s.replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--');
/* 큰 라이브러리는 줄여서 글자로(PDF를 열 때만 푼다) */const zip=f=>require('zlib').deflateRawSync(fs.readFileSync(path.join(R,f)),{level:9}).toString('base64');
function make(js){
  const core=pick(js||require('./build.js').parts().js);
  const dwg=rd('cad-dwg.js').replace(/^export function dwgOpen/m,'function dwgOpen');if(/^(export|import)\s/m.test(dwg))throw new Error('뷰어: cad-dwg.js에 모르는 export/import');
  const wk="'use strict';\nconst dwgOpen=(function(){\n"+dwg+"\nreturn dwgOpen})();\n"+rd('cad-worker.js').replace(/^import \{dwgOpen\} from '\.\/cad-dwg\.js';$/m,'');if(/^(export|import)\s/m.test(wk))throw new Error('뷰어: cad-worker.js에 모르는 import');
  const app="(function(){\n'use strict';\n"+rd('src/viewer/app.js').replace('/*CORE*/',()=>core).replace('/*TOOLS*/',()=>rd('src/viewer/tools.js'))+'})();\n';new Function(app);new Function(wk);new Function(rd('cad-fast.js'));
  const html=rd('src/viewer/index.html').replace('/*CSS*/',()=>rd('src/viewer/app.css')).replace('/*CAD*/',()=>safe(wk)).replace('/*FAST*/',()=>safe(rd('cad-fast.js'))).replace('/*PDFL*/',()=>zip('pdf.min.js')).replace('/*PDFW*/',()=>zip('pdf.worker.min.js')).replace('/*APP*/',()=>safe(app));
  const v=crypto.createHash('sha256').update(html).digest('hex').slice(0,12);
  return {'viewer/index.html':html,'viewer/sw.js':rd('src/viewer/sw.js').replace('__VER__',v)}}
function write(check){const o=make(),d=Object.keys(o).filter(f=>{try{return rd(f)!==o[f]}catch(e){return true}});if(!check)d.forEach(f=>fs.writeFileSync(path.join(R,f),o[f]));return d}
module.exports={make,write,pick};
if(require.main===module){const c=process.argv.includes('--check'),d=write(c);console.log('뷰어 '+(d.length?(c?'src와 다름: ':'만듦: ')+d.join(', '):'바뀐 것 없음')+' · '+Math.round(fs.statSync(path.join(R,'viewer/index.html')).size/1024)+'KB');process.exit(c&&d.length?1:0)}
