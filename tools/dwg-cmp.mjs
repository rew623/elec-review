/* DWG 판독 확인: 직접 읽기(cad-dwg.js)와 판독기(libredwg-web)의 결과를 한 줄씩 맞춰 본다. cad-dwg.js·cad-worker.js를 고쳤을 때.
   node tools/dwg-cmp.mjs <libredwg-web 폴더> 파일.dwg …      (폴더: npm pack @mlightcad/libredwg-web@0.9.4 를 푼 것)
   시험 파일은 LibreDWG 저장소의 test/test-data(2000~2018)가 좋다. 실제 도면은 저장소에 넣지 않는다.
   '=' 완전히 같음 · '≠' 다른 것(무엇이 얼마나) · 새것이 더 그린 것(나선·곡면·호 치수)과 5만 줄 넘는 순서표는 다른 게 맞다. */
import fs from 'fs';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),[pkg,...files]=process.argv.slice(2);if(!pkg||!files.length){console.log('쓰는 법: node tools/dwg-cmp.mjs <libredwg-web 폴더> 파일.dwg …');process.exit(2)}
const P=pathToFileURL(path.resolve(pkg)).href,tmp=path.join(R,'.dwg-cmp-'+process.pid+'.mjs');
fs.writeFileSync(tmp,fs.readFileSync(path.join(R,'cad-worker.js'),'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@mlightcad\/libredwg-web@[\d.]+/g,P)+'\n;globalThis.CW={cadParse,dwgSrc,objSrc,ready,FC,KIT,dwgOpen,lib:()=>LIB,mod:()=>M};');
globalThis.self=globalThis;globalThis.postMessage=()=>{};console.warn=()=>{};try{await import(pathToFileURL(tmp).href)}finally{fs.unlinkSync(tmp)}
const X=globalThis.CW,log=console.log,hush=f=>{console.log=()=>{};try{return f()}finally{console.log=log}};console.log=()=>{};await X.ready(0);console.log=log;
const diff=(a,b,e)=>{if(!a&&!b)return 0;if(!a||!b||a.length!==b.length)return -1;let n=0;for(let i=0;i<a.length;i++)if(e?!(Math.abs(a[i]-b[i])<=e):a[i]!==b[i])n++;return n};
let same=0;for(const f of files){const b=fs.readFileSync(f),buf=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),nm=path.basename(f)+' '+b.slice(0,6);let A=null,B=null,ea='',eb='',t=Date.now();
  hush(()=>{let d=0;try{X.FC.clear();d=X.lib().dwg_read_data(new Uint8Array(buf),X.mod().Dwg_File_Type.DWG);let S;try{S=X.dwgSrc(d)}catch(x){S=X.objSrc(X.lib().convert(d))}A=X.cadParse(S,'x',14e6)}catch(x){ea=x.message}try{if(d)X.lib().dwg_free(d)}catch(x){}});const ta=Date.now()-t;t=Date.now();
  hush(()=>{try{X.FC.clear();B=X.cadParse(X.dwgOpen(buf,X.KIT),'x',14e6)}catch(x){eb=x.message}});const tb=Date.now()-t;if(!A||!B){log(A?'✗ 직접 읽기 실패':B?'· 판독기 실패':'✗ 둘 다 실패',nm,eb||ea);continue}
  const D=[];if(A.nseg!==B.nseg)D.push('선 '+A.nseg+'→'+B.nseg);[['lens'],['pts',.01],['lay'],['col'],['lt'],['lw'],['tri',.01],['triL'],['triC']].forEach(k=>{const n=diff(A[k[0]],B[k[0]],k[1]);if(n)D.push(k[0]+(n<0?' 길이':' '+n))});
  const T=C=>C.texts.map(t=>[t.s,t.x.toFixed(2),t.y.toFixed(2),t.w.toFixed(1),t.l,t.c].join('|')),I=C=>C.ins.map(o=>[o.n,o.li,o.x.toFixed(1),o.y.toFixed(1),o.h,JSON.stringify(o.at)].join('|'));[['글자',T],['블록',I]].forEach(([k,g])=>{const a=g(A),c=g(B),i=a.findIndex((s,j)=>s!==c[j]);if(a.length!==c.length||i>=0)D.push(k+' '+a.length+'→'+c.length+(i>=0?' ['+a[i]+'] ['+c[i]+']':''))});
  if(JSON.stringify(A.L)!==JSON.stringify(B.L))D.push('레이어');if(!D.length)same++;log((D.length?'≠ ':'= ')+nm,'선 '+A.nseg,ta+'ms → '+tb+'ms',D.join(' · ').slice(0,600))}
log('같은 것',same+'/'+files.length);process.exit(0);
