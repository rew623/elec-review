/* 안 쓰는 코드 찾기 — 맨 바깥(한 스코프) 이름마다 '앱이 실제로 닿는가'를 따진다.
   node tools/dead.js [옛 index.html] [--json]   (안 주면 src/js를 이어 붙여 봄 — 줄 번호는 app.js)
   · 닿지 않는 함수·변수(부르는 곳이 모두 죽은 곳이거나 자기 자신)
   · 뒤에서 통째로 덮어쓴 옛 판(_x74=x 처럼 잡아 둔 곳이 없거나, 잡아 둔 이름을 아무도 안 부름) */
const fs=require('fs'),path=require('path'),root=require('child_process').execSync('npm root -g').toString().trim();
const R=m=>{try{return require(m)}catch(e){try{return require(path.join(root,m))}catch(e2){return require(path.join(fs.realpathSync(path.join(root,'eslint')),'..',m))}}};
const espree=R('espree'),scope=R('eslint-scope');
const f=(process.argv[2]||'').startsWith('--')?'':process.argv[2],raw=f?fs.readFileSync(f,'utf8'):require('./build.js').parts().js;let src=raw,off=0;
if(/\.html$/.test(f||'')){const a=raw.lastIndexOf('\n<script>\n')+10,b=raw.lastIndexOf('</script>');src=raw.slice(a,b);off=raw.slice(0,a).split('\n').length-1}
const ast=espree.parse(src,{ecmaVersion:'latest',range:true,loc:true}),sm=scope.analyze(ast,{ecmaVersion:2022});
// 맨 바깥 IIFE 스코프
const iife=sm.globalScope.childScopes.slice().sort((a,b)=>(b.block.range[1]-b.block.range[0])-(a.block.range[1]-a.block.range[0]))[0];
const body=iife.block.body.body,N=body.length,V=new Map(iife.variables.map(v=>[v.name,v]));
const stOf=pos=>{let lo=0,hi=N-1;while(lo<=hi){const m=(lo+hi)>>1,s=body[m];if(pos<s.range[0])hi=m-1;else if(pos>=s.range[1])lo=m+1;else return m}return -1};
const inFn=(id,st)=>{// 참조가 문장 안의 함수 몸통 속이면 true(나중에 불림)
  let n=false;(function w(x){if(!x||typeof x!=='object'||n)return;if(Array.isArray(x)){x.forEach(w);return}if(!x.type||!x.range||x.range[0]>id.range[0]||x.range[1]<id.range[1])return;if(/Function/.test(x.type)&&x.body.range[0]<=id.range[0]&&x.body.range[1]>=id.range[1]){n=true;return}for(const k in x)if(k!=='loc'&&k!=='range')w(x[k])})(st);return n};
// 함수 값인가: function…이거나 X=감싸기(X,…)·감싸기(function…)
const isFnX=(w,nm)=>!!w&&(/Function/.test(w.type)||w.type==='CallExpression'&&w.callee.type==='Identifier'&&!!w.arguments[0]&&(/Function/.test(w.arguments[0].type)||w.arguments[0].type==='Identifier'&&w.arguments[0].name===nm));
// 판(정의) = [이름, 문장 번호]. 문장마다 무엇을 정의하고 무엇을 읽는지
const defs=new Map(),reads=[];for(const [nm,v] of V){const D=[];v.defs.forEach(d=>{const s=stOf(d.name.range[0]);const nd=d.node;const isFn=d.type==='FunctionName';if(isFn)D.push({st:s,fn:1,hoist:1,node:nd});else if(nd.init)D.push({st:s,fn:/Function/.test(nd.init.type),node:nd.init})});
  v.references.forEach(r=>{const s=stOf(r.identifier.range[0]),deep=inFn(r.identifier,body[s]);if(r.isWrite()&&!r.init){const w=r.writeExpr;D.push({st:s,deep,fn:isFnX(w,nm),node:w})}if(r.isRead())reads.push({nm,st:s,deep,pos:r.identifier.range[0]})});D.sort((a,b)=>(a.hoist?-1:a.st)-(b.hoist?-1:b.st));defs.set(nm,D)}
const rdBy=new Map();reads.forEach(r=>{(rdBy.get(r.st)||rdBy.set(r.st,[]).get(r.st)).push(r)});
// 문장 종류: 함수 하나만 정의하는 문장이면 '판', 아니면 뿌리
const kind=body.map((s,i)=>{if(s.type==='FunctionDeclaration')return {t:'def',nm:s.id.name};if(s.type==='VariableDeclaration')return {t:'vars',nms:s.declarations.map(d=>d.id.name).filter(Boolean),pure:s.declarations.every(d=>!d.init||/Function|Literal|Identifier|ObjectExpression|ArrayExpression|TemplateLiteral|UnaryExpression|BinaryExpression|MemberExpression|LogicalExpression|NewExpression/.test(d.init.type))};
  if(s.type==='ExpressionStatement'&&s.expression.type==='AssignmentExpression'&&s.expression.left.type==='Identifier')return {t:'set',nm:s.expression.left.name,fn:isFnX(s.expression.right,s.expression.left.name)};return {t:'root'}});
const live=new Set(),q=[],why=new Map();const mark=(i,w)=>{if(i<0||live.has(i))return;live.add(i);why.set(i,w);q.push(i)};
const isTest=s=>s.type==='ExpressionStatement'&&/^window\.__app\b/.test(src.slice(s.range[0],s.range[0]+14));
body.forEach((s,i)=>{const k=kind[i];if(isTest(s))return;if(k.t==='root'||(k.t==='vars'&&!k.pure)||(k.t==='set'&&!k.fn))mark(i,'root')});
const finalTop=nm=>{const D=(defs.get(nm)||[]).filter(d=>!d.deep);return D};
function need(nm,st,deep,from){const D=finalTop(nm);if(!D.length)return;if(deep){// 나중에 불림 → 마지막 판(+ 값이 안에서 바뀌는 변수면 모두)
    const L=D[D.length-1];mark(L.st,from);if(!L.fn)D.forEach(d=>mark(d.st,from));if(!D.every(d=>d.fn))D.forEach(d=>mark(d.st,from))}
  else{// 그 자리에서 읽음 → 그 앞의 마지막 판
    let c=null;for(const d of D)if(d.hoist||d.st<st)c=d;mark((c||D[0]).st,from);D.forEach(d=>{if(d.st===st)mark(st,from)})}}
while(q.length){const i=q.pop();(rdBy.get(i)||[]).forEach(r=>need(r.nm,r.st,r.deep,i))}
const ln=p=>src.slice(0,p).split('\n').length+off;const out=[];
body.forEach((s,i)=>{if(live.has(i)||s.type==='EmptyStatement'||isTest(s))return;const k=kind[i];if(s.type==='VariableDeclaration'&&s.declarations.every(d=>!d.init)&&(k.nms||[]).some(n=>(rdBy.size&&reads.some(r=>r.nm===n&&live.has(r.st)))))return;out.push({line:ln(s.range[0]),len:s.range[1]-s.range[0],nm:k.nm||(k.nms||[]).join(','),t:k.t,range:s.range,over:finalTop(k.nm||'').length>1})});
const tot=out.reduce((a,o)=>a+o.len,0);
if(process.argv.includes('--json'))console.log(JSON.stringify(out));else{out.forEach(o=>console.log(String(o.line).padStart(6),String(o.len).padStart(6),o.over?'덮임':'안씀',o.nm));console.log('문장',N,'· 안 쓰는 것',out.length,'·',Math.round(tot/1024)+'KB / '+Math.round(src.length/1024)+'KB')}
