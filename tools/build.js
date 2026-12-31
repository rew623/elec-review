#!/usr/bin/env node
/* 빌드: src/ 조각 → index.html · app.css · app.js · sw.js
   node tools/build.js            만들기 (src를 고친 뒤 꼭)
   node tools/build.js --check    만든 파일이 src와 같은지만 확인(다르면 1로 끝남)
   node tools/build.js --bump 12.1.0   버전 올리고 만들기
   node tools/build.js --single 나갈.html   한 파일로(시험용) — require('./tools/build.js').single(원하는 폴더)
   · src/VERSION 한 곳이 버전. APP_VERSION·sw.js VERSION은 여기서 채운다(손으로 고치지 말 것)
   · src/js/*.js 는 파일 이름 차례로 이어 붙여 하나의 (function(){'use strict'; … })() 로 — 모두 한 스코프라 이름이 겹치면 뒤의 것이 이긴다(tools/lint.js로 확인)
   · sw.js의 FILES = 파일마다 내용 지문. 업데이트 때 지문이 같은 파일(법령·품셈 등)은 다시 받지 않는다. 새 파일을 기기에 두려면 SHELL에 더한다 */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),R=path.join(__dirname,'..');
const SHELL=['index.html','go.html','app.css','app.js','kec-data.js','law-data.js','kds-data.js','pum-data.js','pum2-data.js','pum3-data.js','edu-data.js','cards-data.js','cad-worker.js','cad-dwg.js','cad-fast.js','pdf.min.js','pdf.worker.min.js','manifest.json','docs/review-std.md','data/news.json','data/wonju-schools.json','data/wonju-bld.json','icons/icon.svg','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-192.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png'];
const rd=(root,f)=>fs.readFileSync(path.join(root,f),'utf8'),ls=(root,d,e)=>fs.readdirSync(path.join(root,'src',d)).filter(f=>f.endsWith(e)).sort((a,b)=>parseInt(a)-parseInt(b)||(a<b?-1:1));
function parts(root){root=root||R;const v=rd(root,'src/VERSION').trim();
  const css=ls(root,'css','.css').map(f=>rd(root,'src/css/'+f)).join(''),js="(function(){\n'use strict';\n"+ls(root,'js','.js').map(f=>'/* ▶ src/js/'+f+' */\n'+rd(root,'src/js/'+f)).join('')+'})();\n';
  const rv=crypto.createHash('sha256').update(ls(root,'js','.js').filter(f=>/^(49\d|50\d|51[0-3])/.test(f)).map(f=>rd(root,'src/js/'+f)).join('')).digest('hex').slice(0,10);/* 도면 읽는 규칙의 지문(507 LN_RV) */
  return {v,css,js:js.replace("var APP_VERSION='__VERSION__';","var APP_VERSION='"+v+"';").replace("var LN_RV='__LNRV__';","var LN_RV='"+rv+"';"),html:rd(root,'src/index.html').split('__VERSION__').join(v)}}
function make(root){root=root||R;const p=parts(root),o={'app.css':p.css,'app.js':p.js};
  o['index.html']=p.html.replace('<!--CSS-->',()=>'<link rel="stylesheet" href="app.css?v='+p.v+'">').replace('<!--JS-->',()=>'<script src="app.js?v='+p.v+'"></script>');
  const h={};SHELL.forEach(f=>{const b=o[f]!=null?Buffer.from(o[f]):fs.readFileSync(path.join(root,f));h[f]=crypto.createHash('sha256').update(b).digest('hex').slice(0,16)});
  o['sw.js']=rd(root,'src/sw.js').replace("'__VERSION__'","'"+p.v+"'").replace('/*FILES*/{}',JSON.stringify(h,null,1));return o}
/* 한 파일 — 시험 도구가 앱 안을 들여다보기 쉽게(옛 index.html과 같은 모양) */
function single(root){const p=parts(root);return p.html.replace('<!--CSS-->',()=>'<style>\n'+p.css+'</style>').replace('<!--JS-->',()=>'<script>\n'+p.js+'</script>')}
module.exports={parts,make,single,SHELL,ROOT:R};
if(require.main===module){const a=process.argv.slice(2),i=a.indexOf('--bump');
  if(a[0]==='--single'){fs.writeFileSync(a[1],single());process.exit()}
  if(i>=0){if(!/^\d+\.\d+\.\d+$/.test(a[i+1]||'')){console.error('버전은 12.1.0 꼴로');process.exit(2)}fs.writeFileSync(path.join(R,'src/VERSION'),a[i+1]+'\n')}
  const o=make();try{new Function(o['app.js'])}catch(e){console.error('문법 오류:',e.message,'— node --check app.js 로 자리를 확인');fs.writeFileSync(path.join(require('os').tmpdir(),'app-err.js'),o['app.js']);process.exit(1)}
  const diff=Object.keys(o).filter(f=>{try{return fs.readFileSync(path.join(R,f),'utf8')!==o[f]}catch(e){return true}});
  /* 남에게 주는 도면 뷰어도 같은 코드로 같이(tools/viewer-build.js) */const vw=c=>{try{return require('./viewer-build.js').write(c)}catch(e){console.error('뷰어를 못 만듦:',e.message);process.exitCode=1;return []}};if(a.includes('--check'))diff.push(...vw(true));
  if(a.includes('--check')){console.log(diff.length?'src와 다름: '+diff.join(', '):'src와 같음 · v'+parts().v);process.exit(diff.length?1:0)}
  diff.forEach(f=>fs.writeFileSync(path.join(R,f),o[f]));console.log('v'+parts().v,'·',diff.length?diff.map(f=>f+' '+Math.round(Buffer.byteLength(o[f])/1024)+'KB').join(' · '):'바뀐 것 없음');const v=vw();if(v.length)console.log('뷰어:',v.join(', '))}
