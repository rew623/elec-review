/* ===== v12.15.2 한글 입력 지키기(im*) — 찾기 칸에 한글을 치면 'ㅂ바ㄹㅅ'처럼 흩어지던 것 =====
   까닭: 글자를 칠 때마다 화면을 innerHTML로 새로 그려서, 자판이 글자를 조합하고 있는 칸이 없어지고 새 칸으로 바뀐다. 삼성 자판은 한 낱말을 치는 내내 '조합 중'이고, 아이폰은 조합 중이라고 알려 주지도 않는다.
   사업노트(app.js 1.146·1.171)는 조합 중인 입력을 화면 코드에 넘기지 않고 다시 그리기를 미뤘다. 여기서는 뿌리에서: 지금 치고 있는 글 칸이 든 화면을 새로 그리면 그 칸(과 그 칸을 감싼 칸들)은 그대로 두고 둘레만 바꾼다(imKeep).
   모든 innerHTML에 걸리므로 앞으로 만드는 찾기 칸도 저절로 된다. 지킬 것은 하나 — 글 칸에 id(또는 그 칸만의 data-*)를 붙인다. 확인은 tools/ime-test.js(모든 화면의 글 칸에 한글을 조합하며 쳐 본다) */
var IM={c:null/* 조합 중인 칸 */,k:null,kt:0/* 방금 지킨 칸과 때 */,nb:0/* 못 지킨 횟수(시험용) */},IM_L=new WeakMap(),
  IM_TX='input:not([type]),input[type=text],input[type=search],input[type=tel],input[type=url],input[type=email],input[type=password],input[type=number],textarea,[contenteditable=""],[contenteditable=true]';
function imTx(e){return !!(e&&e.nodeType===1&&e.matches(IM_TX))}
/* 새로 그릴 글에서 같은 칸 찾기: id가 같은 것, 없으면 value·모양 빼고 속성이 같은 것끼리 같은 차례 */
function imTwin(box,a,F){var q,o;if(a.id){q=F.querySelectorAll('[id="'+a.id+'"]');o=box.querySelectorAll('[id="'+a.id+'"]')}else{var sg=function(e){return Array.prototype.filter.call(e.attributes,function(x){return !/^(value|class|style|placeholder|title|aria-.*|min|max|step)$/.test(x.name)}).map(function(x){return x.name+'='+x.value}).sort().join('&')},s=sg(a),L=function(r){return Array.prototype.filter.call(r.querySelectorAll(a.tagName),function(e){return sg(e)===s})};q=L(F);o=L(box);if(q.length!==o.length)return null}
  var t=q[Array.prototype.indexOf.call(o,a)];return t&&t.tagName===a.tagName&&t.type===a.type?t:null}
/* 다시 그리면 사라졌을 칸이므로 앞에 붙인 일(이벤트)은 지운다 — 그린 뒤 화면 코드가 새로 붙인다 */
function imClr(e){(IM_L.get(e)||[]).forEach(function(x){e.removeEventListener(x[0],x[1],x[2])});IM_L.delete(e);['onclick','oninput','onchange','onkeydown','onkeyup','onfocus','onblur'].forEach(function(k){if(e[k])e[k]=null})}
function imKeep(box,h,a){var T=document.createElement('template'),F,b,A=[],B=[],x,i;T.innerHTML=h==null?'':h;F=T.content;b=imTwin(box,a,F);if(!b)return false;for(x=a;x!==box;x=x.parentNode)A.push(x);for(x=b;x!==F;x=x.parentNode)B.push(x);if(A.length!==B.length||A.some(function(e,j){return e.tagName!==B[j].tagName}))return false;
  var po=box,pn=F;for(i=A.length-1;i>=0;i--){var eo=A[i],en=B[i];while(po.firstChild!==eo)po.removeChild(po.firstChild);while(eo.nextSibling)po.removeChild(eo.nextSibling);while(pn.firstChild!==en)po.insertBefore(pn.firstChild,eo);while(en.nextSibling)po.appendChild(en.nextSibling);imClr(eo);
    Array.prototype.slice.call(eo.attributes).forEach(function(q){if(!en.hasAttribute(q.name)&&!(i===0&&q.name==='value'))eo.removeAttribute(q.name)});Array.prototype.slice.call(en.attributes).forEach(function(q){if(!(i===0&&q.name==='value')&&eo.getAttribute(q.name)!==q.value)eo.setAttribute(q.name,q.value)});po=eo;pn=en}
  /* 화면 코드가 칸을 비우거나 바꾼 것(빠른 넣기 뒤 등)은 따른다. 조합 중에는 치고 있는 글이 먼저 */
  if(IM.c!==a&&!a.isContentEditable){var v=b.tagName==='TEXTAREA'?b.defaultValue:b.getAttribute('value')||'';if(v!==a.value&&!(a.validity&&a.validity.badInput))a.value=v}
  IM.k=a;IM.kt=performance.now();return true}
/* 막 지킨 칸에 다시 초점·커서를 주면 그것만으로도 조합이 끊긴다 */
function imHold(e){return IM.c===e||IM.k===e&&performance.now()-IM.kt<250}
(function(){var E=Element.prototype,D=Object.getOwnPropertyDescriptor(E,'innerHTML'),add=EventTarget.prototype.addEventListener,fo=HTMLElement.prototype.focus;if(!D||!D.set)return;
  Object.defineProperty(E,'innerHTML',{configurable:true,enumerable:D.enumerable,get:D.get,set:function(h){var a=document.activeElement;if(a&&a!==this&&this.nodeType===1&&imTx(a)&&this.contains(a)){try{if(imKeep(this,h,a))return}catch(e){console.warn(e)}if(IM.c===a)IM.nb++}D.set.call(this,h)}});
  E.addEventListener=function(t,f,o){if(f&&this.tagName!=='BUTTON'){var L=IM_L.get(this);if(!L)IM_L.set(this,L=[]);L.push([t,f,o])}return add.call(this,t,f,o)};
  /* 아이폰·아이패드는 같은 값을 다시 넣기만 해도 커서를 새로 잡는다 */[HTMLInputElement,HTMLTextAreaElement].forEach(function(C){var f=C.prototype.setSelectionRange,V=Object.getOwnPropertyDescriptor(C.prototype,'value');if(V&&V.set)Object.defineProperty(C.prototype,'value',{configurable:true,enumerable:V.enumerable,get:V.get,set:function(v){if(document.activeElement===this&&imHold(this)&&String(v)===V.get.call(this))return;V.set.call(this,v)}});C.prototype.setSelectionRange=function(a,b,d){if(document.activeElement===this&&imHold(this))return;return f.call(this,a,b,d)}});
  HTMLElement.prototype.focus=function(o){if(document.activeElement===this&&imHold(this))return;return fo.call(this,o)};
  document.addEventListener('compositionstart',function(e){if(imTx(e.target))IM.c=e.target},true);
  document.addEventListener('compositionend',function(e){if(IM.c===e.target)IM.c=null},true);
  document.addEventListener('blur',function(e){if(IM.c===e.target)IM.c=null},true);
  /* 조합을 끝내는 엔터는 '확인'으로 치지 않는다(맥·아이패드에서 두 번 들어가던 것) */
  document.addEventListener('keydown',function(e){if(e.key==='Enter'&&(e.isComposing||e.keyCode===229)&&imTx(e.target))e.stopImmediatePropagation()},true)})();
