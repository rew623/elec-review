/* CAD 판독 작업자(Web Worker): 큰 DWG·DXF를 화면이 멈추지 않게 따로 읽는다. src/js/130-cad-ies.js의 cadRead가 부른다.
   DWG는 cad-dwg.js(dwgOpen)로 바로 읽는다 — 내려받을 것이 없고, 메모리를 파일 크기만큼만 쓴다(v12.10).
   그 길로 못 읽는 것(R14보다 옛 형식, 깨진 파일)만 판독기로: @mlightcad/libredwg-web 0.9.4 (WebAssembly, GPL-3.0), 그래도 안 되면 0.10.0.

   차례  1. 판독기 준비   2. DWG — 판독기가 풀어 둔 메모리에서 필요한 값만 바로(dwgSrc)   3. DXF — 글자를 직접(dxfSrc)
         4. 펼치기(cadParse): 블록·글자·해치·지시선·배치를 선 숫자 배열로   5. 앱과 주고받기

   v12.4에서 새로 씀. 전에는 판독기가 모든 물체를 자바스크립트 객체로 바꾼 뒤 그렸다(27MB에 23초, 메모리 1.5GB) → 메모리에서 바로 읽어 1~2초.
   빠져 있던 것: 닫힌 폴리선의 마지막 변(DWG는 닫힘 표시가 512) · 스플라인 곡선 · 무늬 해치 · 테두리가 호·선으로 된 칠 · 지시선 · 다중 지시선 ·
   여러 줄 선(MLINE) · 표(TABLE) · 굵은 호 · 선 종류 · 선 굵기 · 잘라낸 블록(XCLIP) · 가림(WIPEOUT)과 그리는 순서 · 배치(레이아웃) · 못 그리는 것 알림(외부참조·그림·OLE·확장 객체).

   보내는 것 C: pts·lens·lay·col(선. 앞의 nseg개가 진짜 선이고 뒤에 붙은 것은 해치 무늬 — 세기·길이 재기는 nseg까지만, 그리기는 lens.length까지)
         lt·LT(선 종류 번호·무늬, 0=실선) · lw(선 굵기 1/100mm, 0=정하지 않음) · tri·triL·triC(칠) · texts · ins(블록) · L(레이어) · lo(배치) ·
         im·oi(그림 자리·붙여 넣은 그림 바이트) · miss(못 그린 것) */
'use strict';
import {dwgOpen} from './cad-dwg.js';
const BASES=['https://cdn.jsdelivr.net/npm/@mlightcad/libredwg-web@0.9.4','https://cdn.jsdelivr.net/npm/@mlightcad/libredwg-web@0.10.0'];
const DEG=Math.PI/180;

/* ===================== 1. 판독기 준비 ===================== */
let M=null,LIB=null,MEM=null,LV=-1;
/* 판독기가 쓰는 메모리를 잡아 둔다(값을 하나씩 물어보지 않고 바로 읽으려고) */
(function(){
  const grab=r=>{try{const e=(r.instance||r).exports;for(const k in e)if(e[k] instanceof WebAssembly.Memory){MEM=e[k];break}}catch(x){}return r};
  const a=WebAssembly.instantiate,b=WebAssembly.instantiateStreaming;
  WebAssembly.instantiate=function(s,i){return a.call(WebAssembly,s,i).then(grab)};
  if(b)WebAssembly.instantiateStreaming=function(s,i){return b.call(WebAssembly,s,i).then(grab)};
})();
async function ready(i){i=i||0;if(LIB&&LV===i)return;MEM=null;LIB=null;M=await import(BASES[i]+'/dist/libredwg-web.js');LIB=await M.LibreDwg.create(BASES[i]+'/wasm');LV=i}
function say(step,pct){postMessage({type:'step',step:step,pct:pct})}

/* ===================== 글자 ===================== */
const CP1252={0x20ac:0x80,0x201a:0x82,0x192:0x83,0x201e:0x84,0x2026:0x85,0x2020:0x86,0x2021:0x87,0x2c6:0x88,0x2030:0x89,0x160:0x8a,0x2039:0x8b,0x152:0x8c,0x17d:0x8e,0x2018:0x91,0x2019:0x92,0x201c:0x93,0x201d:0x94,0x2022:0x95,0x2013:0x96,0x2014:0x97,0x2dc:0x98,0x2122:0x99,0x161:0x9a,0x203a:0x9b,0x153:0x9c,0x17e:0x9e,0x178:0x9f};
const _tdU=new TextDecoder('utf-8',{fatal:true});let _tdK=null;try{_tdK=new TextDecoder('euc-kr',{fatal:true})}catch(e){}
/* 코드페이지가 잘못 적힌 파일의 깨진 한글 되살리기 */
function fixStr(s){
  if(typeof s!=='string'||!/[\u0080-ÿŒ-™]/.test(s)||/[가-힣]/.test(s))return s;
  const b=[];for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);if(c<256)b.push(c);else if(CP1252[c]!=null)b.push(CP1252[c]);else return s}
  const u=new Uint8Array(b);
  try{return _tdU.decode(u)}catch(e){}
  if(_tdK)try{return _tdK.decode(u)}catch(e){}
  return s;
}
function pct(s){return s.replace(/%%[cC]/g,'Ø').replace(/%%[dD]/g,'°').replace(/%%[pP]/g,'±').replace(/%%%/g,'%').replace(/%%[uUoOkK]/g,'').replace(/%%(\d{3})/g,(_,n)=>String.fromCharCode(+n))}
/* MTEXT 꾸밈 코드 풀기 → 줄마다 {s 글자, h 글자 높이}. \P 줄바꿈 · \H 높이 · \S 분수 · {} 묶음 · 나머지 꾸밈은 버림 */
function mtLines(raw,H,F0){
  const t=fixStr(String(raw||'')),out=[],st=[];let s='',h=H,mh=0,i=0,fn=F0,lf=null;const n=t.length,
    put=c=>{s+=c;if(c.trim()){if(h>mh)mh=h;if(!lf)lf=fn}},end=()=>{out.push({s:pct(s),h:mh||h,F:lf||fn});s='';mh=0;lf=null},arg=()=>{const e=t.indexOf(';',i);if(e<0||e-i>120)return '';const a=t.slice(i,e);i=e+1;return a};
  while(i<n){const c=t[i++];
    if(c==='\\'){const k=t[i++];if(k===undefined)break;
      if(k==='P'||k==='N'||k==='X')end();
      else if(k==='~')put(' ');
      else if(k==='\\'||k==='{'||k==='}')put(k);
      else if('LlOoKk'.indexOf(k)>=0);
      else if(k==='S'){const a=arg();put(a.replace(/[\^#]\s*/g,'/').replace(/^\/|\/$/g,''))}
      else if(k==='H'){const a=arg(),v=parseFloat(a);if(v>0)h=/x$/i.test(a)?h*v:v}
      else if(k==='U'&&t[i]==='+'){put(String.fromCharCode(parseInt(t.substr(i+1,4),16)||32));i+=5}
      else if(k==='M'&&t[i]==='+'){const b=parseInt(t.substr(i+2,4),16)||0;let d='?';try{d=(t[i+1]==='3'&&_tdK?_tdK:new TextDecoder({1:'shift_jis',2:'big5',5:'gbk'}[t[i+1]]||'euc-kr')).decode(new Uint8Array([b>>8,b&255]))}catch(x){}put(d);i+=6}
      else if(k==='f'||k==='F'){const a=arg().split('|')[0],b=a.split(',');if(a)fn=k==='f'?fontOf('','',a):fontOf(b[0]||'txt',b[1]||'','')}
      else if(/[A-Za-z]/.test(k))arg();
      else put(k)}
    else if(c==='{')st.push([h,fn]);
    else if(c==='}'){if(st.length)[h,fn]=st.pop()}
    else if(c==='^'&&/[IJM ]/.test(t[i]||'')){const k=t[i++];if(k==='J')end();else if(k==='I')put(' ');else if(k===' ')put('^')}
    else if(c==='\n')end();
    else if(c!=='\r')put(c)}
  end();return out}
/* 한 바이트 글자가 두 바이트씩 묶여 한자처럼 보이는 것('硸停…' → 'xx\\P…') 되살리기 */
function wfix(s){if(!/[\u2e80-\u9fff]/.test(s)||/[가-힣\x20-\x7e]{2}/.test(s))return s;const b=[];for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);b.push(c&255);if(c>>8)b.push(c>>8)}const u=new Uint8Array(b);if(b.every(c=>c>=9&&c<127))return String.fromCharCode.apply(null,b);try{const t=_tdK.decode(u);return /[가-힣]/.test(t)&&!/[\u0000-\u0008]/.test(t)?t:s}catch(e){return s}}
/* 글꼴마다 [글꼴 크기 ÷ 글자 높이, 한글 폭 ÷ 글자 높이, 그 밖 글자 폭 ÷ 글자 높이]. 캐드의 '글자 높이'는 대문자 높이라 실제 글꼴은 1.36배쯤 크다 */
const FT={che:[1.36,1.36,.68],gul:[1.37,1.36,.8],mal:[1.39,1.37,.74],ari:[1.4,1.36,.78],head:[1.25,1.2,.62],shx:[1.34,1.2,.9],etc:[1.36,1.32,.72]},FC=new Map();
/* 글자마다의 폭(글꼴 크기의 1000분의 1, 빈칸부터 ~까지). 영문·숫자·괄호·빈칸을 한 값으로 어림하면 'LP-1T'·'(통신)'이 실제보다 길어져 표 칸을 넘는다 */
const FW={ari:'278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584',mal:'352 278 355 556 556 889 667 191 305 305 425 701 219 410 219 396 551 551 551 551 551 551 551 551 551 551 219 278 584 584 584 556 1015 660 586 633 717 517 499 701 726 272 365 593 482 918 765 771 573 771 611 543 536 702 635 955 603 565 583 278 278 278 469 556 333 520 601 472 602 535 320 602 579 247 247 508 247 880 579 599 601 602 356 434 347 579 490 739 469 495 462 334 260 334 701',gul:'333 278 355 556 556 875 667 191 375 375 500 584 334 625 334 417 574 574 574 574 574 574 574 574 574 574 334 278 625 584 584 556 1015 646 677 718 722 625 596 770 730 270 500 635 543 813 699 770 637 778 666 633 582 711 600 895 625 625 625 278 278 278 469 556 333 563 556 572 556 556 278 556 556 241 222 500 231 861 580 556 605 556 333 525 278 556 500 722 500 500 500 334 260 334 792',dot:'334 278 417 556 556 889 709 291 375 375 583 582 375 590 375 417 583 583 583 583 583 583 583 583 583 583 340 278 584 584 584 556 1015 667 680 721 725 629 600 750 723 258 484 656 541 809 697 750 643 750 668 639 583 725 602 893 604 602 604 278 278 278 469 500 333 583 600 559 604 559 278 598 561 229 222 510 230 917 568 600 602 604 320 516 313 555 500 725 479 480 482 334 260 334 791',shx:'569 355 569 746 711 853 924 284 498 498 569 924 355 924 355 782 711 711 711 711 711 711 711 711 711 711 355 355 853 924 853 640 959 640 746 746 746 675 640 746 782 284 569 746 604 853 782 782 746 782 746 711 569 782 640 853 711 640 711 498 498 498 569 569 284 675 675 640 675 640 426 675 675 284 355 604 284 1066 675 675 675 675 462 604 426 675 569 782 604 569 604 498 284 498 853'};for(const k in FW)FW[k]=FW[k].split(' ').map(v=>v/1000);
function fontOf(ff,bf,nm){const k=(ff||'')+'|'+(bf||'')+'|'+(nm||'');let o=FC.get(k);if(o)return o;const f=String(ff||'').toLowerCase().replace(/^.*[\\\/]/,''),n=String(nm||'').toLowerCase(),q=f||n;let c='etc';if(bf&&!/\.(tt[fc]|otf)$/.test(f)||/\.shx$/.test(f)||f&&!/\.(tt[fc]|otf)$/.test(f))c='shx';else if(/(dotum|gulim|batang|gungsuh)che|(굴림|돋움|바탕|궁서)체/.test(q))c='che';else if(/gulim|dotum|batang|굴림|돋움|바탕/.test(q))c='gul';else if(/malgun|맑은/.test(q))c='mal';else if(/arial|helvet|isocp|tahoma|verdana/.test(q))c='ari';else if(/^(h2|hy|hm|ngulim|yet)|헤드|견고딕/.test(q))c='head';const t=FT[c];o={k:k,c:c,m:t[0],h:t[1],l:t[2],r:[],t:FW[c==='gul'&&/dotum|돋움/.test(q)?'dot':c==='etc'?'ari':c]||null};FC.set(k,o);return o}
/* 글자 폭 ÷ 글자 높이 */
function twid(s,F){const a=F?F.h:1.27,b=F?F.l:.72;const t=F&&F.t,m=F?F.m:1;let w=0;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);w+=c>0x2e7f?a:t&&c>31&&c<127?t[c-32]*m:b}return w}
/* 폭에 맞춰 줄 나누기(AutoCAD가 상자 폭에서 접은 줄) */
function wrapTo(L,lim){const out=[];L.forEach(l=>{if(twid(l.s,l.F)*l.h<=lim){out.push(l);return}let cur='';l.s.split(/(\s+)/).forEach(w=>{if(cur&&twid(cur+w,l.F)*l.h>lim&&w.trim()){out.push({s:cur.trimEnd(),h:l.h,F:l.F});cur=''}
    if(!cur&&!w.trim())return;cur+=w;while(twid(cur,l.F)*l.h>lim*1.02&&/[가-힣]/.test(cur)&&cur.length>2){let k=cur.length-1;while(k>1&&twid(cur.slice(0,k),l.F)*l.h>lim)k--;out.push({s:cur.slice(0,k),h:l.h,F:l.F});cur=cur.slice(k)}});if(cur.trim())out.push({s:cur,h:l.h,F:l.F})});return out}

/* ===================== 2D 아핀 변환 [a,b,c,d,e,f]: x'=a x + c y + e, y'=b x + d y + f ===================== */
function amul(m,n){return [m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]]}
function ap(m,x,y){return [m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]}
function inPg(x,y,p){let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r}

/* 선 종류 무늬로 쓸 만한지: 틈이 있어야 하고, 거의 다 틈인 것(단열재·지그재그처럼 글꼴 기호로 그리는 선)은 실선으로 둔다(점만 찍혀 사라져 보이지 않게) */
function ltOk(d){let a=0,b=0;d.forEach(v=>{if(v>0)a+=v;else b-=v});return b>0&&(a>b*.04||d.filter(v=>v===0).length>=d.length/2)}

/* ===================== 색 — 24비트 색은 가장 가까운 CAD 색 번호로 ===================== */
const ACI=(function(){const o=[[0,0,0],[255,0,0],[255,255,0],[0,255,0],[0,255,255],[0,0,255],[255,0,255],[255,255,255],[128,128,128],[192,192,192]],v=[255,189,129,104,79];
  for(let i=10;i<250;i++){const hh=(Math.floor((i-10)/10)*15)/60,d=i%10,val=v[d>>1]/255,s=d&1?.5:1,c=val*s,x=c*(1-Math.abs(hh%2-1)),m=val-c,r=hh<1?[c,x,0]:hh<2?[x,c,0]:hh<3?[0,c,x]:hh<4?[0,x,c]:hh<5?[x,0,c]:[c,0,x];o[i]=r.map(z=>Math.round((z+m)*255))}
  [51,80,105,130,190,255].forEach((g,i)=>{o[250+i]=[g,g,g]});return o})();
const _aci=new Map();
function aciOf(rgb){rgb&=0xffffff;let i=_aci.get(rgb);if(i)return i;const r=rgb>>16,g=rgb>>8&255,b=rgb&255;let bd=1e9;if(r+g+b<30||r+g+b>735)i=7;else for(let j=1;j<256;j++){const c=ACI[j],d=(c[0]-r)*(c[0]-r)*3+(c[1]-g)*(c[1]-g)*4+(c[2]-b)*(c[2]-b)*2;if(d<bd){bd=d;i=j}}_aci.set(rgb,i);return i}

/* ===================== 2. DWG ===================== */
const LWV=[0,5,9,13,15,18,20,25,30,35,40,50,53,60,70,80,90,100,106,120,140,158,200,211];
function lwOf(c){return c===29?-1:c===30?-2:c<24?LWV[c]:-3}/* 1/100mm. -1 레이어대로 -2 블록대로 -3 기본 */
const TN={LINE:'LINE',ARC:'ARC',CIRCLE:'CIRCLE',ELLIPSE:'ELLIPSE',LWPOLYLINE:'LWPOLYLINE',SPLINE:'SPLINE',TEXT:'TEXT',MTEXT:'MTEXT',ATTDEF:'ATTDEF',INSERT:'INSERT',MINSERT:'INSERT',POINT:'POINT',SOLID:'SOLID',TRACE:'TRACE','3DFACE':'3DFACE','3DSOLID':'3DSOLID',HATCH:'HATCH',LEADER:'LEADER',MULTILEADER:'MULTILEADER',MLINE:'MLINE',
  DIMENSION_ALIGNED:'DIMENSION',DIMENSION_LINEAR:'DIMENSION',DIMENSION_ANG3PT:'DIMENSION',DIMENSION_ANG2LN:'DIMENSION',DIMENSION_DIAMETER:'DIMENSION',DIMENSION_ORDINATE:'DIMENSION',DIMENSION_RADIUS:'DIMENSION',POLYLINE_2D:'POLYLINE2D',POLYLINE_3D:'POLYLINE3D',
  IMAGE:'IMAGE',WIPEOUT:'WIPEOUT',OLE2FRAME:'OLE2FRAME',OLEFRAME:'OLEFRAME',PROXY_ENTITY:'ACAD_PROXY_ENTITY',UNKNOWN_ENT:'UNKNOWN',RAY:'RAY',XLINE:'XLINE',SHAPE:'SHAPE',TABLE:'ACAD_TABLE',TOLERANCE:'TOLERANCE',VIEWPORT:'VIEWPORT',SECTIONOBJECT:'SECTION',ARCALIGNEDTEXT:'ARCALIGNEDTEXT',REGION:'REGION',BODY:'BODY',POLYLINE_PFACE:'POLYFACE',POLYLINE_MESH:'POLYMESH'};
/* 판독기 메모리에서 물체를 하나씩 꺼내 주는 창구. at(목록,i)가 돌려주는 객체는 다음 at 때 다시 쓰이므로(블록 삽입만 새 객체) 값을 바로 써야 한다.
   자리(offset)는 이름으로 물어 정하고, 공통 자리 값은 처음 몇백 개를 판독기 답과 맞춰 본 뒤에만 쓴다(다르면 던져서 느린 길로) */
function dwgSrc(dwg){
  if(!MEM)throw new Error('MEMVIEW');
  const w=LIB.wasmInstance,T=M.Dwg_Object_Type,g=(p,f)=>LIB.dwg_dynapi_entity_data(p,f);
  try{LIB.decoder=new TextDecoder(M.dwgCodePageToEncoding(LIB.dwg_get_codepage(dwg))||'utf-8')}catch(e){LIB.decoder=new TextDecoder('utf-8')}
  const N=w.dwg_get_num_objects(dwg);if(!N)throw new Error('READ');
  const O0=w.dwg_get_object(dwg,0),SZ=N>1?w.dwg_get_object(dwg,1)-O0:128;
  let B=null,U8,I16,U16,U32,F64,DV;const mem=()=>{if(B!==MEM.buffer){B=MEM.buffer;U8=new Uint8Array(B);I16=new Int16Array(B);U16=new Uint16Array(B);U32=new Uint32Array(B);F64=new Float64Array(B);DV=new DataView(B)}};mem();
  const u=p=>U32[p>>>2],f=p=>p&7?DV.getFloat64(p,true):F64[p>>>3],s16=p=>I16[p>>>1],typ=o=>u(o+16),ent=o=>u(o+32),tio=o=>{const e=u(o+32);return e?u(e+4):0},ref=p=>{const r=u(p);return r?u(r):0};
  const NM={};Object.keys(T).forEach(k=>{if(/^DWG_TYPE_/.test(k)){const n=TN[k.slice(9).replace(/^_/,'')];if(n)NM[T[k]]=n}});
  const SUB={};['VERTEX_2D','VERTEX_3D','VERTEX_MESH','VERTEX_PFACE','VERTEX_PFACE_FACE','SEQEND','BLOCK','ENDBLK','ATTRIB'].forEach(k=>{if(T['DWG_TYPE_'+k]!=null)SUB[T['DWG_TYPE_'+k]]=1});
  /* 공통 자리 맞춰 보기 */
  let chk=0;for(let i=0;i<N&&chk<300;i+=Math.max(1,N/900|0)){const o=O0+i*SZ;if(w.dwg_get_object(dwg,i)!==o||w.dwg_object_get_fixedtype(o)!==typ(o))throw new Error('LAYOUT');if(!NM[typ(o)])continue;const e=w.dwg_object_to_entity(o);if(!e)continue;chk++;
    if(ent(o)!==e||tio(o)!==w.dwg_object_to_entity_tio(o)||f(e+88)!==w.dwg_object_entity_get_ltype_scale(e)||(U16[(e+104)>>>1]&1)!==(w.dwg_object_entity_get_invisible(e)&1)||lwOf(U8[e+106])!==lwOf2(w.dwg_object_entity_get_line_weight(e)))throw new Error('LAYOUT');
    const c=w.dwg_dynapi_common_value(tio(o),'layer');if(c&&c.success&&Number(c.data)!==u(e+164))throw new Error('LAYOUT')}
  function lwOf2(v){return v>=0&&v<32?lwOf(v):v}
  /* 레이어·선 종류·블록 머리 */
  const LTD=[{n:'Continuous',p:null}],ltAt=new Map(),lays=[],BH=[],SF=[],SO=[],LO=[],styAt=new Map();
  for(let i=0;i<N;i++){const o=O0+i*SZ,t=typ(o);
    if(t===T.DWG_TYPE_LTYPE){const p=w.dwg_object_to_object_tio(o),nm=fixStr(g(p,'name')||''),nd=g(p,'numdashes')||0;let L=null;if(nd>0){try{L=LIB.dwg_ptr_to_ltype_dash_array(g(p,'dashes'),nd).map(d=>d.length||0)}catch(e){}}if(L&&!ltOk(L)||/^(by(layer|block)|continuous)$/i.test(nm))L=null;ltAt.set(o,L?LTD.push({n:nm,p:L})-1:0)}
    else if(t===T.DWG_TYPE_LAYER)lays.push(o);else if(t===T.DWG_TYPE_STYLE){const p=w.dwg_object_to_object_tio(o);try{styAt.set(o,fontOf(fixStr(String(g(p,'font_file')||'')),fixStr(String(g(p,'bigfont_file')||'')),fixStr(String(g(p,'name')||''))))}catch(e){}}else if(t===T.DWG_TYPE_BLOCK_HEADER)BH.push(o);
    else if(t===T.DWG_TYPE_SPATIAL_FILTER)SF.push(o);else if(t===T.DWG_TYPE_SORTENTSTABLE)SO.push(o);else if(t===T.DWG_TYPE_LAYOUT)LO.push(o)}
  const pfOk=(()=>{try{return LIB.dwg_get_version_type(dwg).version>=22}catch(e){return false}})();
  const L=[],LN={},layAt=new Map(),lix=n=>{let i=LN[n];if(i==null){i=LN[n]=L.length;L.push({n:fixStr(n),c:7,hid:false,lt:0,lw:-3})}return i};
  lays.forEach(o=>{const p=w.dwg_object_to_object_tio(o),i=lix(String(g(p,'name')||'0')),x=L[i],c=g(p,'color')||{},m=c.method,hi=(c.rgb>>>24)&255;layAt.set(o,i);
    x.c=m===195||hi===195?c.rgb&255:m===194||hi===194?aciOf(c.rgb):c.index>=1&&c.index<=255?c.index:7;if(!x.c)x.c=7;
    x.frz=g(p,'frozen')?true:false;x.hid=!!(g(p,'off')||x.frz||c.index<0);x.np=pfOk&&g(p,'plotflag')===0;const r=g(p,'ltype');x.lt=r?ltAt.get(w.dwg_ref_get_object(r))||0:0;x.lw=lwOf2(g(p,'linewt'))});
  const L0=lix('0');mem();
  /* 블록마다 안에 든 물체 목록(사슬). 사슬이 끊긴 것은 주인을 찾아 붙임 */
  const claimed=new Uint8Array(N),blk=new Map(),ix=o=>(o-O0)/SZ;
  BH.forEach((o,id)=>{const p=w.dwg_object_to_object_tio(o);let n='',bp=null;try{n=LIB.dwg_entity_block_header_get_block(p).name}catch(e){}const hn=String(g(p,'name')||'');if(!n)n=hn;bp=g(p,'base_pt')||{x:0,y:0};
    const E=[];let e=w.get_first_owned_entity(o),k=0;while(e&&k++<=N){if(claimed[ix(e)])break;claimed[ix(e)]=1;E.push(e);e=w.get_next_owned_entity(o,e)}
    if(!E.length){const c=g(p,'num_owned')||0,a=c>0&&g(p,'entities');if(a)try{LIB.dwg_ptr_to_object_ref_ptr_array(a,c).forEach(r=>{const q=w.dwg_ref_get_object(r);if(q&&!claimed[ix(q)]){claimed[ix(q)]=1;E.push(q)}})}catch(x){}}
    blk.set(o,{o:o,id:id,n:String(n),hn:hn,base:{x:bp.x||0,y:bp.y||0},ents:E,xr:!!g(p,'blkisxref'),path:fixStr(g(p,'xref_pname')||''),tio:p})});
  mem();
  const isM=b=>/^\*model_space/i.test(b.hn),isP=b=>/^\*paper_space/i.test(b.hn),BL=[...blk.values()],MS=BL.filter(isM)[0]||{ents:[],id:-1},byTio=new Map(BL.map(b=>[b.tio,b]));
  for(let i=0;i<N;i++){if(claimed[i])continue;const o=O0+i*SZ,t=typ(o);if(!NM[t]||SUB[t]||w.dwg_object_get_supertype(o)!==0)continue;const p=tio(o);if(!p)continue;let b=null;try{b=byTio.get(w.dwg_entity_owner(p))}catch(e){}
    if(!b){const e=ent(o),r=u(e+144);if(U8[e+36]===0&&r&&!u(r))continue;/* 지운 블록의 찌꺼기(주인이 없어진 것)는 CAD도 안 그림 */b=MS}
    b.ents.push(o)}
  /* 그리는 순서표(DRAWORDER)와 가림이 같이 있는 블록만 순서대로 다시 세움 — 가림은 '먼저 그린 것'만 가린다 */
  const hasW=new Set();if(SO.length){BL.forEach(b=>{for(const o of b.ents)if(typ(o)===T.DWG_TYPE_WIPEOUT){hasW.add(b);break}});
    const hv=o=>Number(w.dwg_obj_get_handle_value(o));
    if(hasW.size)SO.forEach(o=>{try{const p=w.dwg_object_to_object_tio(o),c=g(p,'num_ents')||0;if(!c)return;const b=blk.get(w.dwg_ref_get_object(g(p,'block_owner')));if(!b||!hasW.has(b))return;const a=LIB.dwg_ptr_to_object_ref_ptr_array(g(p,'ents'),c),h=LIB.dwg_ptr_to_object_ref_ptr_array(g(p,'sort_ents'),c),K=new Map();a.forEach((r,i)=>{const q=w.dwg_ref_get_object(r);if(q)K.set(q,Number(w.dwg_ref_get_absref(h[i])))});
      const key=b.ents.map(e=>{const k=K.get(e);return k==null?hv(e):k}),od=b.ents.map((_,i)=>i).sort((i,j)=>key[i]-key[j]||i-j);b.ents=od.map(i=>b.ents[i])}catch(e){}})}
  mem();
  /* 잘라낸 블록(XCLIP): 필터 → 사전 → 사전 → 블록 삽입 */
  const clip=new Map();SF.forEach(o=>{try{let q=o,k=0;while(q&&k++<5){q=w.dwg_ref_get_object(w.dwg_object_object_get_ownerhandle(w.dwg_object_to_object(q)));if(!q)break;const t=typ(q);if(t===T.DWG_TYPE_INSERT||t===T.DWG_TYPE_MINSERT)break;if(t!==T.DWG_TYPE_DICTIONARY){q=0;break}}if(!q)return;
      const p=w.dwg_object_to_object_tio(o),V=LIB.dwg_ptr_to_point2d_array(g(p,'clip_verts'),g(p,'num_clip_verts')).map(v=>[v.x,v.y]),m=g(p,'inverse_transform');let I=null;if(m){I=typeof m==='number'?LIB.dwg_ptr_to_double_array(m,12):m}
      if(g(p,'display_boundary_on')===0||V.length<2||!I||I.length<12)return;/* 3×4, 줄 차례 */const P=V.length===2?[[V[0][0],V[0][1]],[V[1][0],V[0][1]],[V[1][0],V[1][1]],[V[0][0],V[1][1]]]:V;clip.set(q,P.map(v=>[I[0]*v[0]+I[1]*v[1]+I[3],I[4]*v[0]+I[5]*v[1]+I[7]]))}catch(e){}});
  mem();
  /* 종류마다 값이 놓인 자리 */
  const OF={},off=(k,p,F)=>{let q=OF[k];if(!q){q=OF[k]=F.map(n=>w.dwg_dynapi_entity_field_offset(p,n));mem()}return q};
  const P2=()=>({x:0,y:0}),xy=(o,p)=>{o.x=f(p);o.y=f(p+8);return o};
  function com(e,en){const c=s16(en+48),k=U8[en+96],lo=ref(en+164);e.ci=c;e.rgb=U16[(en+50)>>>1]&0x80?rgbOf(en):-1;e.vis=!(U16[(en+104)>>>1]&1);e.lw=lwOf(U8[en+106]);e.lt=k===0?-2:k===1?-1:k===2?0:(ltAt.get(ref(en+168))||0);e.ls=f(en+88)||1;const i=layAt.get(lo);e.li=i===undefined?L0:i;return e}
  function rgbOf(en){try{const c=w.dwg_object_entity_get_color_object(en);if(c.method===194||((c.rgb>>>24)&255)===194)return c.rgb&0xffffff}catch(e){}return -1}
  const str=(p,n)=>{const v=g(p,n);mem();return v==null?'':String(v)};
  const tx=(e,p,q)=>{xy(e.sp,p+q[0]);xy(e.ap,p+q[1]);e.rot=f(p+q[2]);e.h=f(p+q[3]);e.xs=f(p+q[4]);e.ha=U16[(p+q[5])>>>1];e.va=U16[(p+q[6])>>>1];e.ez=f(p+q[7]+16);e.gf=U16[(p+q[8])>>>1];e.sf=styAt.get(ref(p+q[9]));return e},TF=['ins_pt','alignment_pt','rotation','height','width_factor','horiz_alignment','vert_alignment','extrusion','generation','style'];
  const pts=(ptr,n,sz)=>{const o=new Array(n);for(let i=0;i<n;i++)o[i]={x:f(ptr+i*sz),y:f(ptr+i*sz+8)};return o},dbl=(ptr,n)=>{const o=new Array(n);for(let i=0;i<n;i++)o[i]=f(ptr+i*8);return o};
  const fLine={type:'LINE',a:P2(),b:P2()},fArc={type:'ARC',c:P2(),r:0,a0:0,a1:0,ez:1},fCir={type:'CIRCLE',c:P2(),r:0,ez:1},fEl={type:'ELLIPSE',c:P2(),mx:P2(),k:1,a0:0,a1:0,ez:1},fPl={type:'LWPOLYLINE',v:[],closed:false,cw:0,ez:1},fTx={type:'TEXT',s:'',sp:P2(),ap:P2(),rot:0,h:1,xs:1,ha:0,va:0,ez:1},fSo={type:'SOLID',v:[],ez:1},fSp={type:'SPLINE'},fPt={type:'POINT'};
  let CS=null;const R={};const on=(k,fn)=>{if(T['DWG_TYPE_'+k]!=null)R[T['DWG_TYPE_'+k]]=fn};
  on('LINE',p=>{const q=off('LINE',p,['start','end']);xy(fLine.a,p+q[0]);xy(fLine.b,p+q[1]);return fLine});
  on('ARC',p=>{const q=off('ARC',p,['center','radius','start_angle','end_angle','extrusion']);xy(fArc.c,p+q[0]);fArc.r=f(p+q[1]);fArc.a0=f(p+q[2]);fArc.a1=f(p+q[3]);fArc.ez=f(p+q[4]+16);return fArc});
  on('CIRCLE',p=>{const q=off('CIRCLE',p,['center','radius','extrusion']);xy(fCir.c,p+q[0]);fCir.r=f(p+q[1]);fCir.ez=f(p+q[2]+16);return fCir});
  on('ELLIPSE',p=>{const q=off('ELLIPSE',p,['center','sm_axis','axis_ratio','start_angle','end_angle','extrusion']);xy(fEl.c,p+q[0]);xy(fEl.mx,p+q[1]);fEl.k=f(p+q[2]);fEl.a0=f(p+q[3]);fEl.a1=f(p+q[4]);fEl.ez=f(p+q[5]+16);return fEl});
  on('LWPOLYLINE',p=>{const q=off('LWPOLYLINE',p,['flag','const_width','num_points','points','num_bulges','bulges','num_widths','widths','extrusion']),n=u(p+q[2]),V=pts(u(p+q[3]),n,16),nb=u(p+q[4]),bp=u(p+q[5]),nw=u(p+q[6]),wp=u(p+q[7]);
    for(let i=0;i<nb&&i<n;i++)V[i].b=f(bp+i*8);if(wp)for(let i=0;i<nw&&i<n;i++){V[i].w0=f(wp+i*16);V[i].w1=f(wp+i*16+8)}fPl.v=V;fPl.closed=!!(U16[(p+q[0])>>>1]&512);fPl.cw=f(p+q[1]);fPl.ez=f(p+q[8]+16);return fPl});
  on('SPLINE',p=>{const q=off('SPLINE',p,['degree','num_knots','knots','num_ctrl_pts','ctrl_pts','num_fit_pts','fit_pts','weighted','beg_tan_vec','end_tan_vec']);const nc=u(p+q[3]),cp=u(p+q[4]),nf=U16[(p+q[5])>>>1],e=fSp;e.d=u(p+q[0]);e.u=dbl(u(p+q[2]),nc?u(p+q[1]):0);if(nc&&!CS)CS=[[40,8],[32,0],[36,4],[48,8]].filter(c=>LIB.dwg_ptr_to_point4d_array(cp,Math.min(nc,4)).every((a,i)=>{mem();return f(cp+i*c[0]+c[1])===a.x&&f(cp+i*c[0]+c[1]+8)===a.y}))[0]||[0,0];/* 조절점 하나의 크기·시작(판독기 답과 맞는 것) */
    if(nc&&!CS[0]){const A=LIB.dwg_ptr_to_point4d_array(cp,nc);mem();e.cp=A.map(a=>({x:a.x,y:a.y}));e.w=U8[p+q[7]]?A.map(a=>a.w):null}else{e.cp=nc?pts(cp+CS[1],nc,CS[0]):[];e.w=nc&&U8[p+q[7]]?e.cp.map((_,i)=>f(cp+CS[1]+i*CS[0]+24)):null}e.fp=nf?pts(u(p+q[6]),nf,24):[];e.t0=nf?xy(P2(),p+q[8]):null;e.t1=nf?xy(P2(),p+q[9]):null;return e});
  on('TEXT',p=>{const q=off('TEXT',p,TF);tx(fTx,p,q);fTx.type='TEXT';fTx.s=str(p,'text_value');return fTx});
  on('ATTDEF',p=>{const q=off('ATTDEF',p,TF.concat('flags'));tx(fTx,p,q);fTx.type='ATTDEF';fTx.fl=U8[p+q[10]];fTx.s=str(p,'tag');return fTx});
  on('SOLID',p=>{const q=off('SOLID',p,['corner1','corner2','corner3','corner4','extrusion']);fSo.type='SOLID';fSo.v=[0,1,3,2].map(i=>[f(p+q[i]),f(p+q[i]+8)]);fSo.ez=f(p+q[4]+16);return fSo});R[T.DWG_TYPE_TRACE]=R[T.DWG_TYPE_SOLID];
  on('3DFACE',p=>{const q=off('F3',p,['corner1','corner2','corner3','corner4']);fSo.type='3DFACE';fSo.v=[0,1,2,3].map(i=>[f(p+q[i]),f(p+q[i]+8)]);fSo.ez=1;return fSo});
  on('POINT',p=>{const q=off('POINT',p,['x','y']);fPt.x=f(p+q[0]);fPt.y=f(p+q[1]);return fPt});
  ['XLINE','RAY'].forEach(k=>on(k,p=>{const q=off(k,p,['point','vector']);return {type:'XLINE',ray:k==='RAY',x:f(p+q[0]),y:f(p+q[0]+8),dx:f(p+q[1]),dy:f(p+q[1]+8)}}));
  const attr=p=>{const A=[];try{(LIB.dwg_entity_insert_get_attribs(p)||[]).forEach(a=>{const r=tio(a);if(!r||typ(a)!==T.DWG_TYPE_ATTRIB)return;const q=off('ATTRIB',r,TF.concat('flags')),e={sp:P2(),ap:P2()};tx(e,r,q);com(e,ent(a));e.fl=U8[r+q[10]];e.s=str(r,'text_value');e.tag=str(r,'tag');A.push(e)})}catch(e){}mem();return A};
  const inst=(k,extra)=>(p,o)=>{const q=off(k,p,['ins_pt','scale','rotation','extrusion','block_header','has_attribs']),b=blk.get(ref(p+q[4])),e={type:'INSERT',o:o,x:f(p+q[0]),y:f(p+q[0]+8),sx:f(p+q[1])||1,sy:f(p+q[1]+8)||1,rot:f(p+q[2]),ez:f(p+q[3]+16),b:b||null,nc:1,nr:1,ds:0,dr:0};if(extra){e.nc=g(p,'num_cols')||1;e.nr=g(p,'num_rows')||1;e.ds=g(p,'col_spacing')||0;e.dr=g(p,'row_spacing')||0;mem()}if(U8[p+q[5]])e.at=attr(p);const c=clip.get(o);if(c)e.clip=c;return e};
  on('INSERT',inst('INSERT'));on('MINSERT',inst('MINSERT',true));
  on('TABLE',(p,o)=>{const i=g(p,'ins_pt')||{x:0,y:0},h=g(p,'horiz_direction')||{x:1,y:0},bh=g(p,'block_header'),b=bh?blk.get(w.dwg_ref_get_object(bh)):null;mem();return {type:'TABLE',o:o,x:i.x,y:i.y,sx:1,sy:1,rot:h.x||h.y?Math.atan2(h.y,h.x):0,ez:1,b:b||null,nc:1,nr:1,ds:0,dr:0}});
  const dim=p=>{const r=g(p,'block');mem();return {type:'DIMENSION',b:r?blk.get(w.dwg_ref_get_object(r))||null:null}};
  ['ALIGNED','LINEAR','ANG3PT','ANG2LN','DIAMETER','ORDINATE','RADIUS'].forEach(k=>on('DIMENSION_'+k,dim));
  on('MTEXT',p=>{const i=g(p,'ins_pt'),x=g(p,'x_axis_dir'),z=g(p,'extrusion'),e={type:'MTEXT',x:i.x,y:i.y,h:g(p,'text_height')||1,rw:g(p,'rect_width')||0,eh:g(p,'extents_height')||0,ew:g(p,'extents_width')||0,sf:(r=>r?styAt.get(w.dwg_ref_get_object(r)):null)(g(p,'style')),at:g(p,'attachment')||1,rot:x&&(x.x||x.y)?Math.atan2(x.y,x.x):0,ls:g(p,'linespace_factor')||1,s:g(p,'text')||'',ez:z?z.z:1};mem();return e});
  const poly=(p,o,k)=>{const fl=g(p,'flag')||0,V=[],W0=k===2?g(p,'start_width')||0:0,W1=k===2?g(p,'end_width')||0:0,z=g(p,'extrusion');(k===2?LIB.dwg_entity_polyline_2d_get_vertices(o):LIB.dwg_entity_polyline_3d_get_vertices(o)||[]).forEach(v=>{if((v.flag||0)&16)return;/* 곡선 맞춤의 조절점(보이지 않음) */V.push({x:v.point.x,y:v.point.y,b:v.bulge||0,w0:v.start_width||W0,w1:v.end_width||W1})});mem();return {type:'POLYLINE2D',v:V,closed:!!(fl&1),cw:0,ez:k===2&&z?z.z:1}};
  on('POLYLINE_2D',(p,o)=>poly(p,o,2));on('POLYLINE_3D',(p,o)=>poly(p,o,3));
  on('HATCH',p=>{const z=g(p,'extrusion'),n=g(p,'num_paths')||0,e={type:'HATCH',ez:z?z.z:1,solid:!!g(p,'is_solid_fill')||!!g(p,'is_gradient_fill'),loops:[],def:[]};
    if(n)LIB.dwg_ptr_to_hatch_path_array(g(p,'paths'),n).forEach(h=>{if(!(h.num_segs_or_paths>0))return;if(h.flag&2){e.loops.push(plPts((h.polyline_paths||[]).map(v=>({x:v.point.x,y:v.point.y,b:h.bulges_present?v.bulge:0})),true))}
      else{const E=(h.segs||[]).map(s=>s.curve_type===1?[[s.first_endpoint.x,s.first_endpoint.y],[s.second_endpoint.x,s.second_endpoint.y]]:s.curve_type===2?arcPts(s.center.x,s.center.y,s.radius,0,1,s.start_angle,s.end_angle,s.is_ccw):s.curve_type===3?elPts(s.center,s.endpoint,s.minor_major_ratio,s.start_angle,s.end_angle,s.is_ccw):s.curve_type===4?spPts({d:s.degree,u:s.knots||[],cp:s.control_points||[],w:s.is_rational?(s.control_points||[]).map(c=>c.z||c.w||1):null,fp:s.fitpts||[]}):null).filter(Boolean);e.loops.push(joinE(E))}});
    if(!e.solid){const m=g(p,'num_deflines')||0;if(m)e.def=LIB.dwg_ptr_to_hatch_defline_array(g(p,'deflines'),m).map(d=>({a:d.angle,x:d.pt0.x,y:d.pt0.y,ox:d.offset.x,oy:d.offset.y,d:Array.prototype.slice.call(d.dashes||[])}))}mem();return e});
  /* 지시선: 화살표 크기·모양은 치수 스타일 + 물체에 덮어쓴 값(xdata DSTYLE) */
  const DS=new Map(),dsOf=r=>{const o=r?w.dwg_ref_get_object(r):0;if(!o)return {a:2.5,s:1,b:''};let d=DS.get(o);if(!d){const p=w.dwg_object_to_object_tio(o);d={a:g(p,'DIMASZ')||0,s:g(p,'DIMSCALE')||1,b:arN(g(p,'DIMLDRBLK'))};DS.set(o,d)}return d},arN=r=>{const o=r?w.dwg_ref_get_object(r):0,b=o?blk.get(o):null;return b?b.n:''};
  on('LEADER',(p,o)=>{const n=g(p,'num_points')||0,z=g(p,'extrusion'),d=Object.assign({},dsOf(g(p,'dimstyle'))),e={type:'LEADER',v:n?LIB.dwg_ptr_to_point3d_array(g(p,'points'),n).map(v=>({x:v.x,y:v.y})):[],ar:!!g(p,'arrowhead_on'),sp:g(p,'path_type')>0,ez:z?z.z:1};
    try{(w.dwg_object_entity_get_xdata(ent(o))||[]).forEach(x=>{const V=x.value||[];for(let i=0;i<V.length-1;i++)if(V[i].code===1070&&V[i+1].code!==1070){const k=V[i].value,v=V[i+1].value;if(k===41&&v>0)d.a=v;else if(k===40&&v>0)d.s=v;else if(k===341&&V[i+1].code===1005){const q=w.dwg_resolve_handle_silent(dwg,BigInt(typeof v==='string'?parseInt(v,16)||0:v)),b=q?blk.get(q):null;d.b=b?b.n:''}}})}catch(x){}
    e.as=d.a*(d.s||1);e.an=d.b;mem();return e});
  on('MULTILEADER',p=>{const S=(q,c,n)=>LIB.dwg_dynapi_subclass_data(q,c,n),SO2=c=>w.dwg_dynapi_subclass_size(c),cx=p+w.dwg_dynapi_entity_field_offset(p,'ctx'),A='MLEADER_AnnotContext',ct=cx+w.dwg_dynapi_subclass_field_offset(A,'content');
    const e={type:'MULTILEADER',L:[],kind:g(p,'type'),as:S(cx,A,'arrow_size')||g(p,'arrow_size')||0,an:arN(g(p,'arrow_handle')),dl:g(p,'landing_dist')||0},nl=S(cx,A,'num_leaders')||0,lp=S(cx,A,'leaders'),z1=SO2('LEADER_Node'),z2=SO2('LEADER_Line');
    for(let i=0;i<nl&&i<200;i++){const q=lp+i*z1,last=S(q,'LEADER_Node','has_lastleaderlinepoint')?S(q,'LEADER_Node','lastleaderlinepoint'):null,dv=S(q,'LEADER_Node','has_dogleg')&&g(p,'has_dogleg')?S(q,'LEADER_Node','dogleg_vector'):null,dn=S(q,'LEADER_Node','dogleg_length')||e.dl,m=S(q,'LEADER_Node','num_lines')||0,a=S(q,'LEADER_Node','lines');
      for(let j=0;j<m&&j<200;j++){const l=a+j*z2,c=S(l,'LEADER_Line','num_points')||0,V=c?LIB.dwg_ptr_to_point3d_array(S(l,'LEADER_Line','points'),c).map(v=>({x:v.x,y:v.y})):[];if(last){V.push({x:last.x,y:last.y});if(dv&&dn>0)V.push({x:last.x+dv.x*dn,y:last.y+dv.y*dn})}if(V.length>1)e.L.push(V)}}
    if(S(cx,A,'has_content_txt')){const C='MLEADER_Content_MText',i=S(ct,C,'location'),al=S(ct,C,'alignment')||1,di=S(ct,C,'direction');if(i)e.t={x:i.x,y:i.y,h:S(cx,A,'text_height')||1,s:wfix(S(ct,C,'default_text')||''),at:al>=1&&al<=3?al:1,rot:di&&(di.x||di.y)?Math.atan2(di.y,di.x):S(ct,C,'rotation')||0,rw:S(ct,C,'width')||0,ls:S(ct,C,'line_spacing_factor')||1};if(g(p,'has_text_frame'))e.fr=1}
    else if(S(cx,A,'has_content_blk')){const C='MLEADER_Content_Block',b=S(ct,C,'block_table'),i=S(ct,C,'location'),sc=S(ct,C,'scale'),q=b?blk.get(w.dwg_ref_get_object(b)):null;if(q&&i)e.i={b:q,x:i.x,y:i.y,sx:sc&&sc.x||1,sy:sc&&sc.y||1,rot:S(ct,C,'rotation')||0};try{const nb=g(p,'num_blocklabels')||0,bp=g(p,'blocklabels'),z3=SO2('LEADER_BlockLabel');if(nb&&e.i)e.i.lab=Array.from({length:Math.min(nb,20)},(_,k)=>String(S(bp+k*z3,'LEADER_BlockLabel','label_text')||''))}catch(x){}}
    mem();return e});
  on('MLINE',p=>{const n=g(p,'num_verts')||0,fl=g(p,'flags')||0,z=g(p,'extrusion'),V=n?LIB.dwg_ptr_to_mline_vertex_array(g(p,'verts'),n):[];const e={type:'MLINE',closed:!!(fl&2),ez:z?z.z:1,v:V.map(v=>({x:v.vertex.x,y:v.vertex.y,mx:v.miter_direction.x,my:v.miter_direction.y,o:(v.lines||[]).map(l=>l.segparms&&l.segparms.length?l.segparms[0]:0)}))};mem();return e});
  const img=k=>p=>{const a=g(p,'pt0'),x=g(p,'uvec'),y=g(p,'vvec'),z=g(p,'image_size'),n=g(p,'num_clip_verts')||0,V=n&&g(p,'clipping')?LIB.dwg_ptr_to_point2d_array(g(p,'clip_verts'),n):[];let nm='';if(k==='IMAGE')try{const d=w.dwg_ref_get_object(g(p,'imagedef'));if(d)nm=fixStr(g(w.dwg_object_to_object_tio(d),'file_path')||'')}catch(e){}mem();return imgE(k,a,x,y,z,V.map(v=>[v.x,v.y]),nm)};
  on('IMAGE',img('IMAGE'));on('WIPEOUT',img('WIPEOUT'));
  const OI=new Map();
  on('OLE2FRAME',p=>{let a=g(p,'pt1'),b=g(p,'pt2'),D=null;try{D=LIB.dwg_entity_ole2frame_get_data(p);if(D&&D.length>98){const v=new DataView(D.buffer,D.byteOffset,D.byteLength),q=[2,10,50,58].map(i=>v.getFloat64(i,true));if(q.every(Number.isFinite)){a={x:q[0],y:q[1]};b={x:q[2],y:q[3]}}}}catch(e){}if(!OI.has(p))OI.set(p,oleImg(D));mem();return {type:'OLE',im:OI.get(p),x0:a.x,y0:a.y,x1:b.x,y1:b.y}});
  /* 전용 프로그램이 만든 객체(건축 벽·문, 설비 배관 …): 다른 CAD에서도 보이라고 같이 저장해 둔 그림(프록시 그래픽)을 쓴다 */
  ['PROXY_ENTITY','UNKNOWN_ENT'].forEach(k=>on(k,(p,o)=>{let D=null;try{D=w.dwg_entity_get_preview(o);D=D&&D.data||D}catch(e){}mem();return {type:'PROXY',d:D&&D.length>16?D:null}}));
  ['3DSOLID','REGION','BODY'].forEach(k=>on(k,()=>({type:'ACIS'})));
  on('POLYLINE_PFACE',()=>({type:'ACIS'}));on('POLYLINE_MESH',()=>({type:'ACIS'}));
  on('VIEWPORT',p=>{const c=g(p,'center'),v=g(p,'VIEWCTR'),t=g(p,'view_target')||{x:0,y:0},d=g(p,'VIEWDIR')||{x:0,y:0,z:1},n=g(p,'num_frozen_layers')||0,F={};if(n)try{LIB.dwg_ptr_to_object_ref_ptr_array(g(p,'frozen_layers'),n).forEach(r=>{const i=layAt.get(w.dwg_ref_get_object(r));if(i!=null)F[i]=1})}catch(e){}const e={type:'VIEWPORT',id:g(p,'id'),on:g(p,'on_off')!==0&&!((g(p,'status_flag')||0)&0x20000),x:c.x,y:c.y,w:g(p,'width')||0,h:g(p,'height')||0,vx:v.x,vy:v.y,tx:t.x,ty:t.y,vh:g(p,'VIEWSIZE')||0,tw:g(p,'VIEWTWIST')||0,flat:Math.abs(d.x)<1e-6&&Math.abs(d.y)<1e-6&&d.z>0,fz:F};mem();return e});
  const read=o=>{const t=typ(o),r=R[t];if(!r)return null;const en=ent(o);if(!en)return null;const p=u(en+4);if(!p)return null;const e=r(p,o,en);if(e)com(e,en);return e};
  const HD=n=>{try{return LIB.dwg_dynapi_header_data(dwg,n)}catch(e){return null}};
  const lay=[];BL.filter(isP).forEach(b=>{let n='',k=99;LO.forEach(o=>{const p=w.dwg_object_to_object_tio(o),r=g(p,'block_header');if(r&&w.dwg_ref_get_object(r)===b.o){n=fixStr(g(p,'layout_name')||'');k=g(p,'tab_order')}});lay.push({n:n||'배치',k:k,ents:b.ents})});mem();
  return {iu:HD('INSUNITS')||0,lts:HD('LTSCALE')||1,pd:HD('PDMODE')||0,ps:HD('PDSIZE')||0,L:L,L0:L0,LT:LTD,top:MS.ents,lay:lay.sort((a,b)=>a.k-b.k),blocks:BL,
    at:(E,i)=>read(E[i]),peek:o=>{const n=NM[typ(o)];return n},
    /* 블록 모양 지문(이름 없는 *U 동적 블록을 모양으로 묶는다) — 이름은 사용자가 정해 둔 것과 이어지게 v11부터 그대로 */
    sig:b=>{const c={};let r=0;b.ents.forEach(o=>{const n=NM[typ(o)];if(!n||/^(REGION|BODY|POLYFACE|POLYMESH|UNKNOWN)$/.test(n))return;const en=ent(o);if(!en||U16[(en+104)>>>1]&1)return;c[n]=(c[n]||0)+1;if(n==='ARC'||n==='CIRCLE'){const e=R[typ(o)](u(en+4));r+=e.r}});return sigOf(c,r)},
    hid:o=>{const v=w.dwg_obj_get_handle_value(o);return v.toString(16).toUpperCase()},
    name:b=>b.n}}
function sigOf(c,r){return '동적블록 '+Object.keys(c).sort().map(t=>t.slice(0,2)+c[t]).join('')+'r'+Math.round(r)}
/* 그림·가림: 왼쪽 아래 점 + 가로·세로 벡터(1화소) → 네 귀퉁이나 잘라낸 다각형 */
function imgE(k,a,x,y,z,V,nm){const P=(i,j)=>[a.x+x.x*(i+.5)+y.x*(z.y-(j+.5)),a.y+x.y*(i+.5)+y.y*(z.y-(j+.5))];if(V.length===2)V=[[V[0][0],V[0][1]],[V[1][0],V[0][1]],[V[1][0],V[1][1]],[V[0][0],V[1][1]]];const Q=V.length>2?V:[[-.5,-.5],[z.x-.5,-.5],[z.x-.5,z.y-.5],[-.5,z.y-.5]];return {type:k,v:Q.map(q=>P(q[0],q[1])),nm:nm}}

/* ===================== 붙여 넣은 개체(OLE) — 복합 문서에서 그림(BMP·DIB)을 꺼낸다 ===================== */
function cfb(u){const v=new DataView(u.buffer,u.byteOffset,u.byteLength);if(u.length<512||v.getUint32(0,true)!==0xe011cfd0)return null;const ss=1<<v.getUint16(30,true),ms=1<<v.getUint16(32,true),cut=v.getUint32(56,true),END=0xfffffff0,fat=[],at=i=>(i+1)*ss,FS=[];
  for(let i=0;i<109;i++){const s=v.getUint32(76+i*4,true);if(s<END)FS.push(s)}let d=v.getUint32(68,true),k=0;while(d<END&&k++<999){for(let i=0;i<ss/4-1;i++){const s=v.getUint32(at(d)+i*4,true);if(s<END)FS.push(s)}d=v.getUint32(at(d)+ss-4,true)}
  FS.forEach(s=>{for(let i=0;i<ss/4;i++)fat.push(at(s)+i*4+4<=u.length?v.getUint32(at(s)+i*4,true):END)});
  const rd=(s,n)=>{const L=[];let g=0;while(s<END&&g++<200000){L.push(s);s=fat[s]}const b=new Uint8Array(L.length*ss);L.forEach((q,i)=>b.set(u.subarray(at(q),Math.min(u.length,at(q)+ss)),i*ss));return n==null?b:b.subarray(0,n)},D=rd(v.getUint32(48,true)),w=new DataView(D.buffer,D.byteOffset,D.byteLength),E=[];
  for(let o=0;o+128<=D.length;o+=128){const n=w.getUint16(o+64,true);if(!n||n>64)continue;let nm='';for(let i=0;i<n/2-1;i++)nm+=String.fromCharCode(w.getUint16(o+i*2,true));E.push({n:nm,t:D[o+66],s:w.getUint32(o+116,true),z:w.getUint32(o+120,true)})}
  const root=E.filter(e=>e.t===5)[0];let mini=null,mf=null;return {names:E.map(e=>e.n),get:nm=>{const e=E.filter(x=>x.n===nm&&x.t===2)[0];if(!e)return null;if(e.z>=cut||!root)return rd(e.s,e.z);if(!mini){mini=rd(root.s,root.z);const m=rd(v.getUint32(60,true));mf=new Uint32Array(m.buffer.slice(m.byteOffset,m.byteOffset+m.length))}const L=[];let q=e.s,g=0;while(q<END&&g++<99999){L.push(q);q=mf[q]}const b=new Uint8Array(L.length*ms);L.forEach((x,i)=>b.set(mini.subarray(x*ms,x*ms+ms),i*ms));return b.subarray(0,e.z)}}}
function dibBmp(d){const v=new DataView(d.buffer,d.byteOffset,d.byteLength),hs=v.getUint32(0,true);if(hs<40||hs>124)return null;const bc=v.getUint16(14,true),cp=v.getUint32(16,true),cu=v.getUint32(32,true),off=14+hs+(cp===3&&hs===40?12:0)+(bc<=8?(cu||1<<bc)*4:0),o=new Uint8Array(14+d.length),w=new DataView(o.buffer);o[0]=66;o[1]=77;w.setUint32(2,o.length,true);w.setUint32(10,off,true);o.set(d,14);return o}
function oleImg(D){if(!D)return null;try{let a=-1;for(let i=0;i<Math.min(D.length-8,4096);i++)if(D[i]===0xd0&&D[i+1]===0xcf&&D[i+2]===0x11&&D[i+3]===0xe0){a=i;break}if(a<0)return null;const F=cfb(D.slice(a));if(!F)return null;
    const nat=F.get('\x01Ole10Native');if(nat&&nat.length>60&&nat[4]===66&&nat[5]===77)return {t:'image/bmp',b:nat.slice(4)};
    for(let i=0;i<4;i++){const p=F.get('\x02OlePres00'+i);if(!p||p.length<60)continue;const v=new DataView(p.buffer,p.byteOffset,p.byteLength);let o=0;const tag=v.getUint32(0,true);if(tag===0xffffffff||tag===0xfffffffe)o=4;else continue;const cf=v.getUint32(o,true);o+=4;const td=v.getUint32(o,true);o+=td>4?td:4;o+=16;const wd=v.getUint32(o,true),ht=v.getUint32(o+4,true),n=v.getUint32(o+8,true),b=p.slice(o+12,o+12+n);if(cf===8){const m=dibBmp(b);if(m)return {t:'image/bmp',b:m}}else if(cf===3||cf===14)return {t:cf===3?'wmf':'emf',b:b,w:wd,h:ht}}
  }catch(e){}return null}

/* ===================== 곡선 → 점 (칠·무늬의 테두리에 쓴다) ===================== */
/* 깨진 파일의 엄청난 각도(1e300 …)는 2π를 더해도 그대로라 끝나지 않는다 → 먼저 줄인다 */
function ang(a){return Math.abs(a)<1e4?a:isFinite(a)?a%(2*Math.PI):0}
function arcPts(cx,cy,r,ax,ay,a0,a1,ccw){a0=ang(a0);a1=ang(a1);while(a1<=a0+1e-12)a1+=2*Math.PI;const n=Math.max(2,Math.min(48,Math.ceil((a1-a0)/(Math.PI/12)))),o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+r*Math.cos(a),cy+(ccw?1:-1)*r*Math.sin(a)])}return o}
function elPts(c,m,k,a0,a1,ccw){a0=ang(a0);a1=ang(a1);while(a1<=a0+1e-12)a1+=2*Math.PI;const n=Math.max(4,Math.min(48,Math.ceil((a1-a0)/(Math.PI/12)))),o=[];for(let i=0;i<=n;i++){const a=(ccw?1:-1)*(a0+(a1-a0)*i/n),x=Math.cos(a),y=Math.sin(a)*k;o.push([c.x+m.x*x-m.y*y,c.y+m.y*x+m.x*y])}return o}
function plPts(V,closed){const o=[],n=V.length;for(let i=0;i<n;i++){const p=V[i],q=V[(i+1)%n];o.push([p.x,p.y]);if(p.b&&(closed||i<n-1)&&Math.abs(p.b)>1e-9){const c=bulgeC(p,q);if(c){const m=Math.max(1,Math.min(32,Math.ceil(Math.abs(c.a1-c.a0)/(Math.PI/12))));for(let j=1;j<m;j++){const a=c.a0+(c.a1-c.a0)*j/m;o.push([c.x+c.r*Math.cos(a),c.y+c.r*Math.sin(a)])}}}}return o}
/* 볼록값(bulge) → 가운데·반지름·시작각·끝각(볼록이 음수면 시계 방향) */
function bulgeC(p,q){const b=p.b,th=4*Math.atan(b),dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy);if(L<1e-12)return null;const r=L/(2*Math.sin(Math.abs(th)/2)),h=Math.sqrt(Math.max(0,r*r-L*L/4))*(Math.abs(th)>Math.PI?-1:1),s=b>0?1:-1,x=(p.x+q.x)/2-s*h*dy/L,y=(p.y+q.y)/2+s*h*dx/L,a0=Math.atan2(p.y-y,p.x-x);return {x:x,y:y,r:r,a0:a0,a1:a0+th}}
/* 끊어진 테두리 조각을 이어 한 바퀴로 */
function joinE(E){if(!E.length)return [];const D=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);let o=E[0].slice();if(E.length>1){const n=E[1],e=o[o.length-1],s=o[0];if(Math.min(D(e,n[0]),D(e,n[n.length-1]))>Math.min(D(s,n[0]),D(s,n[n.length-1])))o.reverse()}
  for(let i=1;i<E.length;i++){const n=E[i],e=o[o.length-1];if(D(e,n[n.length-1])<D(e,n[0]))n.reverse();for(let j=D(e,n[0])<1e-9?1:0;j<n.length;j++)o.push(n[j])}return o}
/* B-스플라인 → 3차 베지어 조각 [x0,y0,…x3,y3] */
function spBez(e){
  let d=e.d||3,C=(e.cp||[]).map(p=>[p.x,p.y]),U=e.u||[];const F=(e.fp||[]).map(p=>[p.x,p.y]);
  if(C.length<=d||U.length<C.length+d+1){if(F.length>1)return fitBez(F,e.t0,e.t1);if(C.length>1)return C.slice(1).map((q,i)=>lin(C[i],q));return []}
  const n=C.length,out=[],W=e.w&&e.w.some(x=>Math.abs(x-e.w[0])>1e-9)?e.w:null;
  /* 드 부르 — 마디마다 다른 값을 넣으면(블로섬) 그대로 베지어 조절점이 된다 */
  const blo=(i,T)=>{const D=[];for(let j=0;j<=d;j++)D.push(C[i-d+j]);for(let r=1;r<=d;r++)for(let j=d;j>=r;j--){const k=i-d+j,den=U[k+d-r+1]-U[k],a=den>1e-300?(T[r-1]-U[k])/den:0;D[j]=[D[j-1][0]*(1-a)+D[j][0]*a,D[j-1][1]*(1-a)+D[j][1]*a]}return D[d]};
  if(W||d>3){/* 유리·높은 차수: 점을 찍어 잇는다 */const ev=t=>{let i=d;while(i<n-1&&t>=U[i+1])i++;const D=[];for(let j=0;j<=d;j++){const q=C[i-d+j],w=W?W[i-d+j]:1;D.push([q[0]*w,q[1]*w,w])}for(let r=1;r<=d;r++)for(let j=d;j>=r;j--){const k=i-d+j,den=U[k+d-r+1]-U[k],a=den>1e-300?(t-U[k])/den:0;for(let z=0;z<3;z++)D[j][z]=D[j-1][z]*(1-a)+D[j][z]*a}return [D[d][0]/D[d][2],D[d][1]/D[d][2]]};
    const P=[];for(let i=d;i<n;i++)if(U[i+1]>U[i]+1e-12)for(let k=P.length?1:0;k<=4;k++)P.push(ev(U[i]+(U[i+1]-U[i])*Math.min(k/4,1-1e-9)));return fitBez(P,null,null)}
  for(let i=d;i<n;i++){const a=U[i],b=U[i+1];if(!(b>a+1e-12))continue;
    if(d===3){const p=blo(i,[a,a,a]),q=blo(i,[a,a,b]),r=blo(i,[a,b,b]),s=blo(i,[b,b,b]);out.push([p[0],p[1],q[0],q[1],r[0],r[1],s[0],s[1]])}
    else if(d===2){const p=blo(i,[a,a]),q=blo(i,[a,b]),s=blo(i,[b,b]);out.push([p[0],p[1],(p[0]+2*q[0])/3,(p[1]+2*q[1])/3,(2*q[0]+s[0])/3,(2*q[1]+s[1])/3,s[0],s[1]])}
    else{const p=blo(i,[a]),s=blo(i,[b]);out.push(lin(p,s))}}
  return out}
function lin(p,q){return [p[0],p[1],p[0]+(q[0]-p[0])/3,p[1]+(q[1]-p[1])/3,p[0]+(q[0]-p[0])*2/3,p[1]+(q[1]-p[1])*2/3,q[0],q[1]]}
/* 지나는 점만 있는 스플라인: 점 사이 거리로 매개변수를 잡은 3차 스플라인(끝은 접선이 있으면 그대로, 없으면 자연스럽게) */
function fitBez(F,t0,t1){F=F.filter((p,i)=>!i||Math.hypot(p[0]-F[i-1][0],p[1]-F[i-1][1])>1e-12);const n=F.length;if(n<2)return [];const h=[],out=[];for(let i=1;i<n;i++)h.push(Math.hypot(F[i][0]-F[i-1][0],F[i][1]-F[i-1][1]));
  const nz=t=>t&&(Math.abs(t.x)+Math.abs(t.y)>1e-9)?(k=>[t.x/k,t.y/k])(Math.hypot(t.x,t.y)):null,A=nz(t0),B=nz(t1);if(n===2&&!A&&!B)return [lin(F[0],F[1])];
  const D=[];for(let z=0;z<2;z++){const a=[],b=[],c=[],r=[];for(let i=0;i<n;i++){if(i===0){if(A){a[0]=0;b[0]=1;c[0]=0;r[0]=A[z]}else{a[0]=0;b[0]=2;c[0]=1;r[0]=3*(F[1][z]-F[0][z])/h[0]}}else if(i===n-1){if(B){a[i]=0;b[i]=1;c[i]=0;r[i]=B[z]}else{a[i]=1;b[i]=2;c[i]=0;r[i]=3*(F[i][z]-F[i-1][z])/h[i-1]}}else{a[i]=h[i];b[i]=2*(h[i-1]+h[i]);c[i]=h[i-1];r[i]=3*(h[i]*(F[i][z]-F[i-1][z])/h[i-1]+h[i-1]*(F[i+1][z]-F[i][z])/h[i])}}
    for(let i=1;i<n;i++){const m=a[i]/b[i-1];b[i]-=m*c[i-1];r[i]-=m*r[i-1]}const x=[];x[n-1]=r[n-1]/b[n-1];for(let i=n-2;i>=0;i--)x[i]=(r[i]-c[i]*x[i+1])/b[i];D.push(x)}
  for(let i=1;i<n;i++){const k=h[i-1]/3,p=F[i-1],q=F[i];out.push([p[0],p[1],p[0]+D[0][i-1]*k,p[1]+D[1][i-1]*k,q[0]-D[0][i]*k,q[1]-D[1][i]*k,q[0],q[1]])}return out}
function spPts(e){const o=[];spBez(e).forEach((b,i)=>{for(let j=i?1:0;j<=6;j++){const u=j/6,v=1-u,a=v*v*v,c=3*v*v*u,d=3*v*u*u,k=u*u*u;o.push([a*b[0]+c*b[2]+d*b[4]+k*b[6],a*b[1]+c*b[3]+d*b[5]+k*b[7]])}});return o.length>1?o:null}

/* ===================== 4. 펼치기 ===================== */
/* 건축 바탕 레이어 이름(가림판으로 지워도 되는 것) */
const BLD=/^[as]-|arch|건축|plan|wall|벽|창호|door|window|가구|furn|위생|sanit|col\b|기둥|계단|stair|dim|치수|hatch|xref|center|cen$|grid/i,BLX=/^e[-_ ]|[-_]e[-_]|ewire|elec|전등|전열|조명|콘센트|스위치|동력|통신|방송|감지|유도|소방|소화|cable|wire|cctv|fire|접지|피뢰|배관|배선/i;
/* 선이 한도를 넘는 아주 큰 도면(합친 파일 등): 뒤쪽 도면이 통째로 빠지지 않게, 눈에 안 보일 만큼 짧은 건축 선(글자 높이의 1/8부터)을 덜고 다시 편다 */
function cadParse(S,name,cap){let C=cadParse1(S,name,cap,0);const th=C.th;for(const q of [.13,.3,.6]){if(!C.over||!th)break;C=null;say('큰 도면이라 잔선을 덜고 다시 펴는 중…',50);C=cadParse1(S,name,cap,th*q);C.slim=q}return C}
function cadParse1(S,name,CAP,SL){CAP=CAP||3000000;
  const unit={1:25.4,2:304.8,4:1,5:10,6:1000}[S.iu]||1,LY=S.L,L0=S.L0,TAU=2*Math.PI,AR=LY.map(l=>BLD.test(l.n)&&!BLX.test(l.n)),sa1=l=>(BLD.test(l.n)||/^(251|252|253|8|9)$/.test(l.c))&&!BLX.test(l.n),SA=SL>0?LY.map(sa1):null;/* 건축 바탕 레이어인지(SA: 회색 레이어까지) */
  /* 선은 Float32 + 기준점(OX,OY) — 큰 좌표에서도 0.1mm 안쪽, 메모리는 절반(1천만 선 넘는 도면까지) */
  let OX=null,OY=0,n=0,k=0,P=new Float32Array(1<<20),LE=new Uint8Array(1<<18),LA=new Uint16Array(1<<18),CO=new Uint8Array(1<<18),LS=new Uint8Array(1<<18),LW=new Uint8Array(1<<18),over=false,cl=0,cc=7,ct=0,cw=0,anyT=false,anyW=false;
  /* 해치 무늬: 진짜 선과 섞이지 않게 따로 모아 맨 뒤에 붙인다 */
  let hn=0,H=new Float32Array(1<<12),HL=[],HC=[];const HCAP=Math.min(CAP*.25,600000);
  const texts=[],ins=[],T=[],TL=[],TC=[],WO=[],IM=[],XL=[],XB=[],miss={},ms=(k2,v)=>{const m=miss[k2]||(miss[k2]={n:0,v:[]});m.n++;if(v&&m.v.indexOf(v)<0&&m.v.length<40)m.v.push(v)};
  function need(m){if(k+m>P.length){const q=new Float32Array(Math.ceil(P.length*1.6));q.set(P);P=q}if(n+1>LE.length){const z=Math.ceil(LE.length*1.7),up=(A,C)=>{const a=new C(z);a.set(A);return a};LE=up(LE,Uint8Array);LA=up(LA,Uint16Array);CO=up(CO,Uint8Array);LS=up(LS,Uint8Array);LW=up(LW,Uint8Array)}}
  function done(l){LE[n]=l;LA[n]=cl;CO[n]=cc;LS[n]=ct;LW[n]=cw;n++}
  function seg(m,x0,y0,x1,y1){if(n>=CAP){over=true;return}if(SL>0&&SA[cl]&&Math.abs(m[0]*(x1-x0)+m[2]*(y1-y0))+Math.abs(m[1]*(x1-x0)+m[3]*(y1-y0))<SL)return;need(4);const ax=m[0]*x0+m[2]*y0+m[4],ay=m[1]*x0+m[3]*y0+m[5];if(OX===null){if(!isFinite(ax+ay))return;OX=ax;OY=ay}P[k++]=ax-OX;P[k++]=ay-OY;P[k++]=m[0]*x1+m[2]*y1+m[4]-OX;P[k++]=m[1]*x1+m[3]*y1+m[5]-OY;done(4)}
  function bez(m,p){if(n>=CAP){over=true;return}if(SL>0&&SA[cl]&&Math.abs(m[0]*(p[6]-p[0])+m[2]*(p[7]-p[1]))+Math.abs(m[1]*(p[6]-p[0])+m[3]*(p[7]-p[1]))<SL)return;need(8);if(OX===null){const x=m[0]*p[0]+m[2]*p[1]+m[4],y=m[1]*p[0]+m[3]*p[1]+m[5];if(!isFinite(x+y))return;OX=x;OY=y}for(let i=0;i<8;i+=2){P[k++]=m[0]*p[i]+m[2]*p[i+1]+m[4]-OX;P[k++]=m[1]*p[i]+m[3]*p[i+1]+m[5]-OY}done(8)}
  function hx(m,x0,y0,x1,y1){if(hn>=HCAP||OX===null)return;const o=hn*4;if(o+4>H.length){const q=new Float32Array(H.length*2);q.set(H);H=q}H[o]=m[0]*x0+m[2]*y0+m[4]-OX;H[o+1]=m[1]*x0+m[3]*y0+m[5]-OY;H[o+2]=m[0]*x1+m[2]*y1+m[4]-OX;H[o+3]=m[1]*x1+m[3]*y1+m[5]-OY;HL.push(cl);HC.push(cc);hn++}
  function tri(m,a,b,c){if(T.length>3e6)return;T.push(m[0]*a[0]+m[2]*a[1]+m[4],m[1]*a[0]+m[3]*a[1]+m[5],m[0]*b[0]+m[2]*b[1]+m[4],m[1]*b[0]+m[3]*b[1]+m[5],m[0]*c[0]+m[2]*c[1]+m[4],m[1]*c[0]+m[3]*c[1]+m[5]);TL.push(cl);TC.push(cc)}
  /* 칠: 구멍 있는 여러 테두리도 되게, 꼭짓점 높이마다 가로로 잘라 사다리꼴로(짝홀 규칙) */
  function fillL(m,Ls){if(Ls.length===1){/* 볼록한 한 바퀴는 부채꼴로 — 세모 수가 절반 */const L=Ls[0],c=L.length;let g=0,ok=c>=3;for(let i=0;i<c&&ok;i++){const a=L[i],b=L[(i+1)%c],d=L[(i+2)%c],x=(b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0]);if(Math.abs(x)<1e-12)continue;if(!g)g=x;else if(x>0!==g>0)ok=false}if(ok&&c<=64){let w=0;for(let i=0;i<c;i++){const a=L[i],b=L[(i+1)%c],z=L[0];w+=Math.atan2((a[0]-z[0])*(b[1]-z[1])-(a[1]-z[1])*(b[0]-z[0]),(a[0]-z[0])*(b[0]-z[0])+(a[1]-z[1])*(b[1]-z[1]))}if(Math.abs(w)<Math.PI+1e-6){for(let i=1;i<c-1;i++)tri(m,L[0],L[i],L[i+1]);return}}}
    const E=[],Y=[];Ls.forEach(L=>{const c=L.length;if(c<3)return;for(let i=0;i<c;i++){const a=L[i],b=L[(i+1)%c];Y.push(a[1]);if(Math.abs(a[1]-b[1])<1e-12)continue;const s=(b[0]-a[0])/(b[1]-a[1]);E.push(a[1]<b[1]?[a[1],b[1],a[0],s]:[b[1],a[1],b[0],s])}});if(!E.length||E.length>6000)return;
    Y.sort((a,b)=>a-b);const eps=(Y[Y.length-1]-Y[0])*1e-9,V=[Y[0]];for(let i=1;i<Y.length;i++)if(Y[i]-V[V.length-1]>eps)V.push(Y[i]);E.sort((a,b)=>a[0]-b[0]);
    let act=[],j=0;for(let i=0;i<V.length-1;i++){const y0=V[i],y1=V[i+1],ym=(y0+y1)/2;while(j<E.length&&E[j][0]<ym)act.push(E[j++]);act=act.filter(e=>e[1]>ym);const X=act.map(e=>[e[2]+(ym-e[0])*e[3],e]).sort((a,b)=>a[0]-b[0]);
      for(let q=0;q+1<X.length;q+=2){const a=X[q][1],b=X[q+1][1],ax0=a[2]+(y0-a[0])*a[3],ax1=a[2]+(y1-a[0])*a[3],bx0=b[2]+(y0-b[0])*b[3],bx1=b[2]+(y1-b[0])*b[3];if(bx0-ax0>1e-12)tri(m,[ax0,y0],[bx0,y0],[bx1,y1]);if(bx1-ax1>1e-12)tri(m,[ax0,y0],[bx1,y1],[ax1,y1])}}}
  /* 무늬 해치: 무늬 줄을 테두리로 잘라 그린다. 너무 촘촘하면 걸러서 */
  function hatch(m,e){const Ls=e.loops.filter(l=>l.length>2);if(!Ls.length)return;if(e.solid){fillL(m,Ls);return}let x0=1e300,y0=1e300,x1=-1e300,y1=-1e300;const E=[];Ls.forEach(L=>{for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length];if(a[0]<x0)x0=a[0];if(a[0]>x1)x1=a[0];if(a[1]<y0)y0=a[1];if(a[1]>y1)y1=a[1];E.push([a[0],a[1],b[0],b[1]])}});if(!isFinite(x0+x1+y0+y1)||E.length>4000)return;
    e.def.forEach(d=>{const c=Math.cos(d.a),s=Math.sin(d.a),sp=-d.ox*s+d.oy*c;if(!(Math.abs(sp)>1e-9))return;/* 줄과 수직으로 잰 거리 = -x·s + y·c */const N=(x,y)=>(-(x-d.x)*s+(y-d.y)*c)/sp,q=[N(x0,y0),N(x1,y0),N(x0,y1),N(x1,y1)];let a=Math.ceil(Math.min(...q)-1e-9),b=Math.floor(Math.max(...q)+1e-9),st=1;if(!(b>=a)||!(Math.abs(a)<1e12&&Math.abs(b)<1e12))return;while((b-a)/st>700)st*=2;a=Math.ceil(a/st)*st;const D=(d.d||[]).filter(v=>isFinite(v)),tot=D.reduce((z,v)=>z+Math.abs(v),0);
      for(let i=a;i<=b;i+=st){if(hn>=HCAP)return;const px=d.x+d.ox*i,py=d.y+d.oy*i,X=[];for(let z=0;z<E.length;z++){const g=E[z],u0=-(g[0]-px)*s+(g[1]-py)*c,u1=-(g[2]-px)*s+(g[3]-py)*c;if((u0>0)===(u1>0))continue;const r=u0/(u0-u1),x=g[0]+(g[2]-g[0])*r,y=g[1]+(g[3]-g[1])*r;X.push((x-px)*c+(y-py)*s)}X.sort((u,v)=>u-v);
        for(let z=0;z+1<X.length;z+=2){const t0=X[z],t1=X[z+1];if(!(t1-t0>1e-9))continue;if(!(tot>0)||(t1-t0)/tot>400){hx(m,px+c*t0,py+s*t0,px+c*t1,py+s*t1);continue}
          let t=Math.floor(t0/tot)*tot;for(let g=0;t<t1&&g<4000;g++){const v=D[g%D.length],l=Math.abs(v),f0=Math.max(t0,t),f1=Math.min(t1,t+l);if(v>0&&f1>f0)hx(m,px+c*f0,py+s*f0,px+c*f1,py+s*f1);else if(v===0&&t>=t0&&t<=t1)hx(m,px+c*t,py+s*t,px+c*(t+tot*.01),py+s*(t+tot*.01));t+=l}}}})}
  function arc(m,cx,cy,r,a0,a1){/* 반시계 a0→a1, 90°마다 베지어 */if(!isFinite(a0+a1))return;a0=ang(a0);a1=ang(a1);while(a1<=a0+1e-9)a1+=TAU;while(a1-a0>TAU+1e-9)a1-=TAU;const q=Math.max(1,Math.ceil((a1-a0)/(Math.PI/2)-1e-9)),da=(a1-a0)/q,kk=4/3*Math.tan(da/4);
    for(let i=0;i<q;i++){const s=a0+i*da,e=s+da,c0=Math.cos(s),s0=Math.sin(s),c1=Math.cos(e),s1=Math.sin(e);bez(m,[cx+r*c0,cy+r*s0,cx+r*(c0-kk*s0),cy+r*(s0+kk*c0),cx+r*(c1+kk*s1),cy+r*(s1-kk*c1),cx+r*c1,cy+r*s1])}}
  function wide(m,p,q,w0,w1){const dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy);if(L<1e-9)return;const nx=-dy/L/2,ny=dx/L/2,a=[p.x+nx*w0,p.y+ny*w0],b=[p.x-nx*w0,p.y-ny*w0],c=[q.x-nx*w1,q.y-ny*w1],d=[q.x+nx*w1,q.y+ny*w1];if(w0>0)tri(m,a,b,c);if(w1>0||w0<=0)tri(m,a,c,d)}
  /* 폴리선: 닫힌 것은 마지막 변까지, 볼록(호)·굵기 */
  function pline(m,e){const v=e.v,nv=v.length,last=e.closed&&nv>1?nv:nv-1;for(let j=1;j<=last;j++){const a=v[j-1],b=v[j%nv];if(j===nv&&!a.b&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<1e-9)break;const w0=a.w0||e.cw||0,w1=a.w1||(a.w0?0:e.cw)||0,c=a.b&&Math.abs(a.b)>1e-9?bulgeC(a,b):null;
      if(c){if(w0>0||w1>0){const z=Math.max(2,Math.min(32,Math.ceil(Math.abs(c.a1-c.a0)/(Math.PI/10)))),at=i=>{const t=c.a0+(c.a1-c.a0)*i/z,h=(w0+(w1-w0)*i/z)/2,x=Math.cos(t),y=Math.sin(t),r0=Math.max(0,c.r-h);return [[c.x+r0*x,c.y+r0*y],[c.x+(c.r+h)*x,c.y+(c.r+h)*y]]};let u=at(0);for(let i=1;i<=z;i++){const q=at(i);tri(m,u[0],u[1],q[1]);tri(m,u[0],q[1],q[0]);u=q}}if(c.a1>c.a0)arc(m,c.x,c.y,c.r,c.a0,c.a1);else arc(m,c.x,c.y,c.r,c.a1,c.a0)}
      else{if(w0>0||w1>0)wide(m,a,b,w0,w1);seg(m,a.x,a.y,b.x,b.y)}}}
  function ocs(m,e){return e.ez<0?amul(m,[-1,0,0,1,0,0]):m}
  /* 글자 한 줄. hx: 0 왼쪽 .5 가운데 1 오른쪽, vy: 글자 높이의 몇 배를 내릴지, gf: 글자 자체의 뒤집힘(2 좌우 4 위아래).
     그래도 거울에 비친 꼴이면 같은 자리에 바로 읽히게 세운다(왼쪽으로 가는 글이면 좌우를, 아니면 위아래를 되돌림) */
  function txt(m,s,x,y,h,rot,hx2,vy,xs,gf,F,tw){F=F||F0;if(!s.trim())return;const sc=Math.hypot(m[0],m[1]),H1=h*sc,cr=Math.cos(rot),sr=Math.sin(rot);let dx=m[0]*cr+m[2]*sr,dy=m[1]*cr+m[3]*sr,ux=-m[0]*sr+m[2]*cr,uy=-m[1]*sr+m[3]*cr;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;if(gf&2){dx=-dx;dy=-dy}if(gf&4){ux=-ux;uy=-uy}
    let hh=hx2||0,vv=vy||0;const p=ap(m,x,y);if(dx*uy-dy*ux<0){if(dx<-1e-6||Math.abs(dx)<=1e-6&&dy<0){dx=-dx;dy=-dy;hh=1-hh}else vv=1-vv}xs=xs&&xs>.2&&xs<4?xs:1;
    const w0=twid(s,F)*H1*xs,w=tw>0?tw*l:w0,ox=-hh*w,oy=-vv*H1;if(tw>0&&F.r.length<400)F.r.push(w/w0);texts.push({s:s,X:p[0]+dx*ox-dy*oy,Y:p[1]+dy*ox+dx*oy,h:H1,a:Math.atan2(dy,dx),W:w,l:cl,c:cc,xs:xs,F:F,tw:tw>0||hh>0?1:0})}
  const F0=fontOf('','','');
  /* 맞춤이 있는 글자는 캐드가 계산해 둔 '왼쪽 아래 시작점'(sp)을 그대로 쓴다 — 맞춤점(ap)까지의 거리가 곧 진짜 글자 폭이다 */
  function text(m,e){const M2=ocs(m,e),s=pct(fixStr(e.s)),F=e.sf||F0,h=e.h||1,rot=e.rot||0,just=(e.ha||e.va)&&(e.ap.x||e.ap.y);if(!just){txt(M2,s,e.sp.x,e.sp.y,h,rot,0,0,e.xs,e.gf,F,0);return}
    const c=Math.cos(rot),n=Math.sin(rot),dx=e.ap.x-e.sp.x,dy=e.ap.y-e.sp.y,u=dx*c+dy*n,v=dy*c-dx*n,est=twid(s,F)*h*(e.xs>.2&&e.xs<4?e.xs:1),fit=e.ha===3||e.ha===5,k=e.ha===1||e.ha===4?2:1,tw=e.ha?u*k:0,ok=(e.sp.x||e.sp.y)&&Math.abs(v)<h*2.2&&(e.ha?tw>est*.45&&tw<est*2.2:Math.abs(u)<h*.3);
    if(ok&&!(e.gf&6)){txt(M2,s,e.sp.x,e.sp.y,h,rot,0,0,e.xs,e.gf,F,tw);return}
    if(fit){txt(M2,s,e.sp.x,e.sp.y,h,rot,0,0,e.xs,e.gf,F,Math.hypot(dx,dy));return}
    txt(M2,s,e.ap.x,e.ap.y,h,rot,e.ha===1||e.ha===4?.5:e.ha===2?1:0,e.va===3?1:e.va===2||e.ha===4?.5:0,e.xs,e.gf,F,0)}
  function mtext(m,e){const F=e.sf||F0;let L=mtLines(e.s,e.h,F);const ls=5/3*(e.ls||1);
    /* 접힌 줄: 저장된 글 상자 높이로 진짜 줄 수를 알아내고, 그 줄 수가 되게 나눈다 */
    if(e.rw>0){const nl=e.eh>0?Math.max(1,Math.round((e.eh-e.h)/(e.h*ls))+1):0,mx=Math.max(...L.map(l=>twid(l.s,l.F)*l.h));if(nl>L.length&&mx>e.rw*.75||!nl&&mx>e.rw*1.3){let best=null;for(const q of nl?[1,1.1,.92,1.22,.84,1.36,.76]:[1.15]){const W=wrapTo(L,e.rw*q);if(!best||Math.abs(W.length-nl)<Math.abs(best.length-nl))best=W;if(!nl||W.length===nl)break}if(best)L=best}}
    const at=e.at>=1&&e.at<=9?e.at:1,cx=(at-1)%3,rw=at<=3?0:at<=6?1:2,H0=e.h,tot=L.slice(1).reduce((s,l)=>s+l.h/H0*ls,0);let y=rw===0?L[0].h/H0:rw===1?1-(tot+1)/2:-tot;const M2=ocs(m,e),mx=Math.max(...L.map(l=>twid(l.s,l.F)*l.h)),fw=e.ew>0&&mx>0&&e.ew>mx*.55&&e.ew<mx*1.7?e.ew/mx:0;/* 저장된 글 상자 폭 = 가장 긴 줄의 진짜 폭 */
    L.forEach((l,i)=>{if(i)y+=l.h/H0*ls;/* 줄마다 글 높이가 다를 수 있어 아래로 내릴 거리를 그 줄 높이로 나눠 준다 */if(l.s.trim())txt(M2,l.s,e.x,e.y,l.h,e.rot||0,cx/2,y*H0/l.h,1,0,l.F,fw?twid(l.s,l.F)*l.h*fw:0)});return L}
  /* 화살표: 이름 없으면 채운 세모 */
  function arrow(m,p,q,sz,nm){const dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy);if(!(sz>0)||L<sz*1.05)return;const c=dx/L,s=dy/L,at=(u,v)=>[p.x+c*u-s*v,p.y+s*u+c*v],b=String(nm||'').toUpperCase().replace(/^_/,'');
    if(b==='NONE')return;const cir=(x,r,f)=>{const o=at(x,0);if(f){const g=[];for(let i=0;i<14;i++)g.push([o[0]+r*Math.cos(i*TAU/14),o[1]+r*Math.sin(i*TAU/14)]);for(let i=1;i<13;i++)tri(m,g[0],g[i],g[i+1])}else arc(m,o[0],o[1],r,0,TAU)},ln=(a,d)=>{const x=at(a[0],a[1]),y=at(d[0],d[1]);seg(m,x[0],x[1],y[0],y[1])};
    if(b==='DOT')cir(0,sz/2,1);else if(b==='DOTSMALL'||b==='SMALL')cir(0,sz/4,1);else if(b==='DOTBLANK'||b==='ORIGIN'||b==='ORIGIN2')cir(0,sz/2,0);else if(b==='OBLIQUE'||b==='ARCHTICK')ln([-sz/2,-sz/2],[sz/2,sz/2]);
    else if(/^OPEN/.test(b)){const w=b==='OPEN90'?sz:b==='OPEN30'?sz*.27:sz/6;ln([0,0],[sz,w]);ln([0,0],[sz,-w])}else if(/BLANK/.test(b)){ln([0,0],[sz,sz/6]);ln([sz,sz/6],[sz,-sz/6]);ln([sz,-sz/6],[0,0])}else if(/^BOX/.test(b)){tri(m,at(-sz/2,-sz/2),at(sz/2,-sz/2),at(sz/2,sz/2));tri(m,at(-sz/2,-sz/2),at(sz/2,sz/2),at(-sz/2,sz/2))}
    else tri(m,at(0,0),at(sz,sz/6),at(sz,-sz/6))}
  function lead(m,V,sp,ar,sz,nm){if(V.length<2)return;if(sp&&V.length>2)fitBez(V.map(p=>[p.x,p.y]),null,null).forEach(b=>bez(m,b));else for(let j=1;j<V.length;j++)seg(m,V[j-1].x,V[j-1].y,V[j].x,V[j].y);if(ar)arrow(m,V[0],V[1],sz,nm)}
  const SG=new Map(),sig=b=>{let s=SG.get(b);if(!s)SG.set(b,s=S.sig(b));return s};
  let PI=-1;/* 지금 펼치는 블록의 바깥 블록 번호 */
  /* 선 종류 번호: 무늬 × 배율마다 하나. 0 = 실선 */
  const LT=[{n:'실선',p:null}],LK=new Map(),ltx=(id,sc)=>{if(!(id>0))return 0;const d=S.LT[id];if(!d||!d.p)return 0;sc=(sc||1)*(S.lts||1)*unit;const key=id+'|'+sc.toPrecision(3);let i=LK.get(key);if(i===undefined){i=LT.length<120?LT.push({n:d.n,p:d.p.map(v=>v*sc)})-1:0;LK.set(key,i)}return i};
  /* 외부참조(XREF): 같이 온 파일(S.refs, 이름 → 읽은 것)이 있으면 그 파일의 모형을 블록 속처럼 끼워 그린다. 레이어는 CAD의 약속대로 '블록이름|레이어'
     (주 도면에 그 이름이 있으면 거기 적힌 색·켜짐을 쓰고, 0번 레이어는 끼운 자리의 레이어), 선 종류는 주 도면 표 뒤에 붙인다. 그 파일이 또 불러오는 것도 같은 식으로 */
  const XM=S.refs||null,XC=new Map(),LNI=new Map();LY.forEach((l,i)=>{const n=l.n.toUpperCase();if(!LNI.has(n))LNI.set(n,i)});const HLT=S.LT,HLS=S.lts;
  let XN=0;/* 외부참조 안에 들어온 깊이 */
  function xsrc(b){if(!XM)return null;const q=XM.get(xrn(b.path||b.n))||XM.get(xrn(b.n));if(!q)return null;const key=b.n.toUpperCase();let r=XC.get(key);if(r)return r.on?null:r;
    const off=HLT.length-1;(q.LT||[]).slice(1).forEach(t=>HLT.push(t));const lo=q.L.map((l,i)=>{if(i===q.L0)return L0;const n=b.n+'|'+l.n,u=n.toUpperCase();let j=LNI.get(u);if(j===undefined){j=LY.length;LY.push(Object.assign({},l,{n:n,lt:l.lt>0?l.lt+off:0}));AR.push(BLD.test(l.n)&&!BLX.test(l.n));if(SA)SA.push(sa1(l));LNI.set(u,j)}return j}),mv=i=>lo[i]===undefined?L0:lo[i];
    XB.push((b.path||b.n).split(/[\\/]/).pop());r={on:0,s:{top:q.top,LT:HLT,lts:HLS,pd:q.pd,ps:q.ps,sig:x=>q.sig(x),hid:x=>q.hid(x),at:(E,i)=>{const e=q.at(E,i);if(!e)return e;const c=Object.assign({},e);c.li=mv(e.li);if(c.lt>0)c.lt+=off;if(e.at&&e.at.map)c.at=e.at.map(a=>Object.assign({},a,{li:mv(a.li)}));return c}}};XC.set(key,r);return r}
  /* 블록 하나 펼치기 → 이 블록이 차지한 선 번호 범위로 크기를 잰다 */
  function insert(e,m,depth,li,ci,lt,lw,top){const b=e.b,bp=b?b.base:{x:0,y:0},cr=Math.cos(e.rot||0),sr=Math.sin(e.rot||0),nc=Math.min(200,e.nc||1),nr=Math.min(200,e.nr||1),nm=b?b.n:'',at={};let hasA=false;
    (e.at||[]).forEach(a=>{const v=fixStr(a.s||'');at[fixStr(a.tag||'')]=v;hasA=true;if(!(a.fl&1)&&a.vis!==false){const cl0=cl,cc0=cc;cl=a.li===L0&&depth?li:a.li;if(FZ>=0)cl=FZ;cc=colOf(a,cl,ci);text(m,a);cl=cl0;cc=cc0}});
    const XS=b&&b.xr&&!b.ents.length&&depth<12&&!(XN&&b.xo)?xsrc(b):null;if(b&&b.xr&&!b.ents.length&&!XS&&!(XN&&b.xo)&&!(LY[li]&&LY[li].hid)/* 꺼 둔 레이어의 것은 어차피 안 보인다 */)ms('xref',(b.path||b.n).split(/[\\/]/).pop());
    for(let ic=0;ic<nc;ic++)for(let ir=0;ir<nr;ir++){const tx=ic*e.ds,ty=ir*e.dr,L=amul(amul(amul(ocs(m,e),[1,0,0,1,e.x,e.y]),[cr,sr,-sr,cr,cr*tx-sr*ty,sr*tx+cr*ty]),amul([e.sx,0,0,e.sy,0,0],[1,0,0,1,-bp.x,-bp.y])),w=ap(L,bp.x,bp.y);let o=null;const n0=n,k0=k,t0=T.length,x0=texts.length,h0=hn,i0=ins.length;
      if(nm&&(nm[0]!=='*'||/^\*U/i.test(nm))){o={n:nm[0]==='*'?sig(b):fixStr(nm),l:li,x:w[0],y:w[1],top:!!top,r:Math.atan2(L[1],L[0]),h:e.o?S.hid(e.o):e.h,p:PI};if(hasA)o.at=at;ins.push(o)}
      if(b&&b.ents.length&&depth<12){const pi=PI;if(o)PI=ins.length-1;walk(b.ents,L,depth+1,li,ci,lt,lw);PI=pi}
      else if(XS){const pi=PI,S0=S;if(o)PI=ins.length-1;S=XS.s;XS.on=1;XN++;walk(S.top,L,depth+1,li,ci,lt,lw);XS.on=0;XN--;S=S0;PI=pi}
      if(e.clip&&e.clip.length>2)cut(e.clip.map(q=>ap(L,q[0],q[1])),n0,k0,t0,x0,h0,i0+(o?1:0));
      if(o&&n>n0){let a=1e300,c=1e300,d=-1e300,f=-1e300;for(let z=k0;z<k;z+=2){const x=P[z],y=P[z+1];if(x<a)a=x;if(x>d)d=x;if(y<c)c=y;if(y>f)f=y}if(d>=a){o.bb=[a+OX,c+OY,d+OX,f+OY];o.sn=n-n0;o.s0=n0}}if(o&&T.length>t0){/* 칠(세모) 차례 — DXF로 낼 때 블록 안에 넣는다 */o.t0=t0/6;o.tn=(T.length-t0)/6}}}
  /* 잘라낸 블록: 틀 밖의 것을 뺀다(틀에 걸친 선은 잘라서). 이 블록이 넣은 n0부터 끝까지만 */
  function cut(Q,n0,k0,t0,x0,h0,i0){const q=Q.map(p=>[p[0]-OX,p[1]-OY]);let a=1e300,b=1e300,c=-1e300,d=-1e300;q.forEach(p=>{a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])});if(OX===null)return;
    const old=P.slice(k0,k),oL=LE.slice(n0,n),oA=LA.slice(n0,n),oC=CO.slice(n0,n),oS=LS.slice(n0,n),oW=LW.slice(n0,n),N=oL.length,sv=[cl,cc,ct,cw],I=[1,0,0,1,OX,OY],mp=new Uint32Array(N+1),kp=new Uint32Array(N+1);n=n0;k=k0;let z=0;
    for(let i=0;i<N;i++){mp[i]=n;kp[i]=k;const l=oL[i],o=z;z+=l;let x0s=1e300,x1s=-1e300,y0s=1e300,y1s=-1e300;for(let j=o;j<o+l;j+=2){if(old[j]<x0s)x0s=old[j];if(old[j]>x1s)x1s=old[j];if(old[j+1]<y0s)y0s=old[j+1];if(old[j+1]>y1s)y1s=old[j+1]}if(x1s<a||x0s>c||y1s<b||y0s>d)continue;cl=oA[i];cc=oC[i];ct=oS[i];cw=oW[i];
      const keep=x0s>=a&&x1s<=c&&y0s>=b&&y1s<=d&&q.length===4&&boxy(q);if(l===4){if(keep){seg(I,old[o],old[o+1],old[o+2],old[o+3]);continue}clipSeg(q,old[o],old[o+1],old[o+2],old[o+3],true,(u,v,s,t)=>seg(I,u,v,s,t))}
      else{let all=true,any=false;for(let j=0;j<=4;j++){const p=bzAt(old,o,j/4),r=inPg(p[0],p[1],q);all=all&&r;any=any||r}if(keep||all)bez(I,old.slice(o,o+8));else if(any){let p0=bzAt(old,o,0);for(let j=1;j<=8;j++){const p=bzAt(old,o,j/8);clipSeg(q,p0[0],p0[1],p[0],p[1],true,(u,v,s,t)=>seg(I,u,v,s,t));p0=p}}}}
    mp[N]=n;kp[N]=k;/* 안에 든 블록의 선 번호도 줄어든 만큼 옮긴다. 선이 하나도 안 남은(틀 밖의) 심벌은 자리를 지워 세지 않게 */for(let i=i0;i<ins.length;i++){const o=ins[i];if(o.bb===undefined||o.s0==null)continue;const s=o.s0-n0,e=s+o.sn;if(s<0||e>N)continue;const a1=mp[s],b1=mp[e];if(b1<=a1){delete o.bb;delete o.sn;delete o.s0;continue}if(b1-a1!==o.sn){let a=1e300,c=1e300,d=-1e300,f=-1e300;for(let z=kp[s];z<kp[e];z+=2){const x=P[z],y=P[z+1];if(x<a)a=x;if(x>d)d=x;if(y<c)c=y;if(y>f)f=y}o.bb=[a+OX,c+OY,d+OX,f+OY]}o.s0=a1;o.sn=b1-a1}
    [cl,cc,ct,cw]=sv;const cen=(x,y)=>inPg(x-OX,y-OY,q);let w=t0,wi=t0/6;const tb=t0/6,tq=[];for(let i=t0;i<T.length;i+=6){tq.push(wi);if(!cen((T[i]+T[i+2]+T[i+4])/3,(T[i+1]+T[i+3]+T[i+5])/3))continue;for(let j=0;j<6;j++)T[w+j]=T[i+j];TL[wi]=TL[i/6];TC[wi]=TC[i/6];w+=6;wi++}tq.push(wi);for(let i=i0;i<ins.length;i++){const o=ins[i];if(o.tn>0&&o.t0>=tb){const a=tq[o.t0-tb],b=tq[o.t0+o.tn-tb];o.t0=a;o.tn=b-a}}T.length=w;TL.length=TC.length=wi;
    let y=x0;for(let i=x0;i<texts.length;i++){const t=texts[i],m2=t.W/2;if(cen(t.X+Math.cos(t.a)*m2,t.Y+Math.sin(t.a)*m2)||cen(t.X,t.Y))texts[y++]=t}texts.length=y;
    let h=h0;for(let i=h0;i<hn;i++){const o=i*4;if(!inPg((H[o]+H[o+2])/2,(H[o+1]+H[o+3])/2,q))continue;if(h!==i){for(let j=0;j<4;j++)H[h*4+j]=H[o+j];HL[h]=HL[i];HC[h]=HC[i]}h++}hn=h;HL.length=HC.length=h}
  function boxy(q){for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];if(Math.abs(a[0]-b[0])>1e-3&&Math.abs(a[1]-b[1])>1e-3)return false}return true}
  function bzAt(A,o,t){const v=1-t,a=v*v*v,b=3*v*v*t,c=3*v*t*t,d=t*t*t;return [a*A[o]+b*A[o+2]+c*A[o+4]+d*A[o+6],a*A[o+1]+b*A[o+3]+c*A[o+5]+d*A[o+7]]}
  /* 선분을 다각형으로 잘라 안쪽(in=true)이나 바깥쪽 토막만 돌려준다 */
  function clipSeg(q,x0,y0,x1,y1,inn,cb){const X=[0,1],dx=x1-x0,dy=y1-y0;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],ex=b[0]-a[0],ey=b[1]-a[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-12)continue;const t=((a[0]-x0)*ey-(a[1]-y0)*ex)/den,u=((a[0]-x0)*dy-(a[1]-y0)*dx)/den;if(t>0&&t<1&&u>=0&&u<=1)X.push(t)}X.sort((a,b)=>a-b);let s=-1;for(let i=1;i<X.length;i++){const m2=(X[i-1]+X[i])/2,r=X[i]-X[i-1]>1e-9&&inPg(x0+dx*m2,y0+dy*m2,q)===inn;if(r&&s<0)s=X[i-1];if(s>=0&&(!r||i===X.length-1)){const e=r?X[i]:X[i-1];if(e-s>1e-9)cb(x0+dx*s,y0+dy*s,x0+dx*e,y0+dy*e);s=-1}}}
  function colOf(e,li,bc){const c=e.ci;return e.rgb>=0?aciOf(e.rgb):c===0?bc:(c==null||c>=256||c<0)?LY[li].c:c}
  let FZ=-1;/* 얼린 레이어에 놓인 블록 안: 속까지 그 레이어로 친다(CAD에서는 통째로 안 보임) */
  function walk(E,m,depth,bl,bc,bt,bw){
    for(let i=0,ne=E.length;i<ne;i++){if(!depth&&(i&65535)===65535)say('선·블록 펼치는 중…',45+Math.round(50*i/ne));let e;try{e=S.at(E,i)}catch(x){continue}if(!e||e.vis===false)continue;const t=e.type;let li=e.li;if(depth&&li===L0)li=bl;const ly=LY[li],ci=colOf(e,li,bc);let lt=e.lt===-2?ltx(ly.lt,e.ls):e.lt===-1?bt:ltx(e.lt,e.ls),lw=e.lw===-1?ly.lw:e.lw===-2?bw:e.lw;if(FZ>=0)li=FZ;
      cl=li;cc=ci;ct=lt;cw=lw>0?lw:0;if(ct)anyT=true;if(cw)anyW=true;
      try{switch(t){
        case 'LINE':seg(m,e.a.x,e.a.y,e.b.x,e.b.y);break;
        case 'LWPOLYLINE':case 'POLYLINE2D':pline(ocs(m,e),e);break;
        case 'ARC':arc(ocs(m,e),e.c.x,e.c.y,e.r,e.a0,e.a1);break;
        case 'CIRCLE':arc(ocs(m,e),e.c.x,e.c.y,e.r,0,TAU);break;
        case 'ELLIPSE':{/* 원을 눌러 만든 모양 그대로 곡선 1~4개 */const a=e.mx,r=e.k*(e.ez<0?-1:1);arc(amul(m,[a.x,a.y,-a.y*r,a.x*r,e.c.x,e.c.y]),0,0,1,e.a0,e.a1);break}
        case 'SPLINE':spBez(e).forEach(b=>bez(m,b));break;
        case 'TEXT':text(m,e);break;
        case 'ATTDEF':if(!depth&&!(e.fl&1))text(m,e);break;/* 블록으로 묶지 않은 속성 자리는 이름표로 보인다 */
        case 'MTEXT':mtext(m,e);break;
        case 'INSERT':case 'TABLE':{const z=FZ;if(FZ<0&&ly.frz)FZ=li;insert(e,m,depth,li,ci,lt,lw,!depth);FZ=z;break}
        case 'DIMENSION':if(e.b&&depth<12)walk(e.b.ents,m,depth+1,li,ci,lt,lw);break;
        case 'SOLID':case 'TRACE':case '3DFACE':{const M2=ocs(m,e);let v=e.v;if(Math.abs(v[2][0]-v[3][0])+Math.abs(v[2][1]-v[3][1])<1e-9||Math.abs(v[3][0]-v[0][0])+Math.abs(v[3][1]-v[0][1])<1e-9)v=v.slice(0,3);if(t!=='3DFACE')fillL(M2,[v]);if(S.own&&t==='SOLID')break;/* 앱이 낸 DXF의 칠은 해치에서 온 것이라 테두리가 없다 */for(let j=0;j<v.length;j++){const a=v[j],b=v[(j+1)%v.length];seg(M2,a[0],a[1],b[0],b[1])}break}
        case 'HATCH':hatch(ocs(m,e),e);break;
        case 'LEADER':lead(ocs(m,e),e.v,e.sp,e.ar,e.as,e.an);break;
        case 'MULTILEADER':{if(e.kind!==0)e.L.forEach(V=>lead(m,V,e.kind===2,true,e.as,e.an));if(e.t){e.t.ez=1;const L=mtext(m,e.t);if(e.fr&&L.length){const h=e.t.h,W=Math.max(...L.map(l=>twid(l.s,l.F)*l.h))+h*.8,Y=h*(1+(L.length-1)*5/3*(e.t.ls||1))+h*.8,x=e.t.x-(e.t.at===2?W/2:e.t.at===3?W-h*.4:h*.4),y=e.t.y+h*.4;[[x,y,x+W,y],[x+W,y,x+W,y-Y],[x+W,y-Y,x,y-Y],[x,y-Y,x,y]].forEach(q=>seg(m,q[0],q[1],q[2],q[3]))}}
          if(e.i)insert(Object.assign({ez:1,nc:1,nr:1,ds:0,dr:0},e.i,{at:null}),m,depth,li,ci,lt,lw,!depth);if(e.i&&e.i.lab)e.i.lab.forEach((s,j)=>{if(s.trim())txt(m,fixStr(s),e.i.x,e.i.y-j*(e.as||1)*1.7,(e.as||1),0,.5,.5,1)});break}
        case 'MLINE':{const M2=ocs(m,e),v=e.v,nv=v.length,nl=nv?v[0].o.length:0;for(let q=0;q<nl;q++)for(let j=1;j<(e.closed?nv+1:nv);j++){const a=v[j-1],b=v[j%nv];seg(M2,a.x+a.mx*(a.o[q]||0),a.y+a.my*(a.o[q]||0),b.x+b.mx*(b.o[q]||0),b.y+b.my*(b.o[q]||0))}break}
        case 'WIPEOUT':if(OX!==null&&WO.length<30000)WO.push({q:e.v.map(p=>{const z=ap(m,p[0],p[1]);return [z[0]-OX,z[1]-OY]}),n:n,t:T.length,x:texts.length,h:hn,l:li});break;
        case 'IMAGE':{const nm=(e.nm||'그림').split(/[\\/]/).pop();/* 그림 파일은 도면과 따로라 자리와 이름만 */if(IM.length<4000)IM.push({q:e.v.slice(0,40).map(p=>ap(m,p[0],p[1])),nm:nm,l:li});ms('image',nm);break}
        case 'OLE':{const y0=Math.min(e.y0,e.y1),y1=Math.max(e.y0,e.y1),x0=Math.min(e.x0,e.x1),x1=Math.max(e.x0,e.x1),bmp=e.im&&/^image/.test(e.im.t)?e.im:null;if(IM.length<4000)IM.push({q:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>ap(m,p[0],p[1])),b:bmp,nm:'붙여 넣은 개체',l:li});if(!bmp)ms('ole');break}
        case 'XLINE':if(XL.length<2000){const a=ap(m,e.x,e.y);XL.push([a[0],a[1],m[0]*e.dx+m[2]*e.dy,m[1]*e.dx+m[3]*e.dy,e.ray,cl,cc,ct,cw])}break;
        case 'POINT':{/* 점 모양(PDMODE)을 정해 둔 도면만 */const k2=S.pd|0,h=(S.ps||0)/2;if(k2<2||!(h>0))break;const b=k2&15,L=(a,c,d,g)=>seg(m,e.x+a*h,e.y+c*h,e.x+d*h,e.y+g*h);if(b===2){L(-1,0,1,0);L(0,-1,0,1)}else if(b===3){L(-1,-1,1,1);L(-1,1,1,-1)}else if(b===4)L(0,0,0,1);if(k2&32)arc(m,e.x,e.y,h,0,TAU);if(k2&64){L(-1,-1,1,-1);L(1,-1,1,1);L(1,1,-1,1);L(-1,1,-1,-1)}break}
        case 'PROXY':if(!e.d||!proxy(m,e.d))ms('proxy');break;
        case 'ACIS':ms('solid');break}
      }catch(err){ms('err',t)}}}
  /* 확장 객체(건축·설비 전용 도구로 그린 것): 같이 저장된 그림 자료를 읽어 그린다 */
  function proxy(m0,D){const v=new DataView(D.buffer,D.byteOffset,D.byteLength),len=D.length,MX=[],TA=[cl,cc];let i=8,m=m0,fill=false,got=0;const V=(o,c)=>{const r=[];for(let j=0;j<c;j++)r.push([v.getFloat64(o+j*24,true),v.getFloat64(o+j*24+8,true)]);return r},pl=(p,cz)=>{for(let j=1;j<p.length;j++)seg(m,p[j-1][0],p[j-1][1],p[j][0],p[j][1]);if(cz&&p.length>2)seg(m,p[p.length-1][0],p[p.length-1][1],p[0][0],p[0][1])};
    while(i+8<=len){const sz=v.getUint32(i,true),t=v.getUint32(i+4,true),o=i+8;if(sz<8||i+sz>len)break;try{
        if(t===2){const c=V(o,1)[0];arc(m,c[0],c[1],v.getFloat64(o+24,true),0,TAU);got++}
        else if(t===4){const c=V(o,1)[0],r=v.getFloat64(o+24,true),z=v.getFloat64(o+48,true),s=V(o+56,1)[0],w=v.getFloat64(o+80,true),a=Math.atan2(s[1],s[0]);if(z<0)arc(m,c[0],c[1],r,a-w,a);else arc(m,c[0],c[1],r,a,a+w);got++}
        else if(t===6||t===7||t===32){const c=v.getUint32(o,true);if(c>0&&c*24+4<=sz){const p=V(o+4,c);if(t===7&&fill)fillL(m,[p]);else pl(p,t===7);got++}}
        else if(t===9){const c=v.getUint32(o,true),p=V(o+4,c);let q=o+4+c*24;const fe=v.getUint32(q,true);q+=4;for(let r=0;r<fe;){const ec=Math.abs(v.getInt32(q,true));q+=4;const F=[];for(let j=0;j<ec;j++,q+=4)F.push(p[v.getUint32(q,true)]);r+=1+ec;if(F.every(Boolean))pl(F,true)}got++}
        else if(t===10||t===36){const p=V(o,1)[0],d=V(o+48,1)[0],h=v.getFloat64(o+72,true),xs=v.getFloat64(o+80,true),s=pstr(D,o+96,i+sz,t===36);if(s)txt(m,pct(fixStr(s)),p[0],p[1],h,Math.atan2(d[1],d[0]),0,0,xs);got++}
        else if(t===11||t===38){const p=V(o,1)[0],d=V(o+48,1)[0],s=pstr(D,o+72,i+sz,t===38);let q=o+72+(t===38?(s.length+1)*2:s.length+1);q=o+(q-o+3>>2<<2)+8;const h=v.getFloat64(q,true),xs=v.getFloat64(q+8,true);if(s&&h>0&&h<1e7)txt(m,pct(fixStr(s)),p[0],p[1],h,Math.atan2(d[1],d[0]),0,0,xs);got++}
        else if(t===14){const c=v.getUint32(o,true);cc=c>0&&c<256?c:TA[1]}
        else if(t===22){const c=v.getUint32(o,true),k2=c>>>24;cc=k2===194?aciOf(c):k2===195&&(c&255)?c&255:TA[1]}
        else if(t===20)fill=!!v.getUint32(o,true);
        else if(t===29||t===30){const a=[];for(let j=0;j<16;j++)a.push(v.getFloat64(o+j*8,true));MX.push(m);m=amul(m,[a[0],a[4],a[1],a[5],a[3],a[7]])}
        else if(t===31){if(MX.length)m=MX.pop()}
      }catch(x){}i+=sz}
    cl=TA[0];cc=TA[1];return got}
  function pstr(D,a,b,u){let e=a;if(u){while(e+1<b&&(D[e]||D[e+1]))e+=2;return new TextDecoder('utf-16le').decode(D.slice(a,e))}while(e<b&&D[e])e++;try{return (_tdK||_tdU).decode(D.slice(a,e))}catch(x){return ''}}
  walk(S.top,[unit,0,0,unit,0,0],0,L0,7,0,-3);
  hide(0);
  /* 끝없는 직선(XLINE·RAY): 그림이 있는 자리까지만 */
  if(XL.length&&OX!==null){const xs=[],ys=[],st=Math.max(1,n/20000|0);for(let i=0,z=0;i<n;i++){if(i%st===0&&isFinite(P[z]+P[z+1])){xs.push(P[z]+OX);ys.push(P[z+1]+OY)}z+=LE[i]}xs.sort((a,b)=>a-b);ys.sort((a,b)=>a-b);const q=(a,p)=>a[Math.min(a.length-1,Math.round(p*(a.length-1)))],w=q(xs,.997)-q(xs,.003),h=q(ys,.997)-q(ys,.003),R=[q(xs,.003)-w*.03,q(ys,.003)-h*.03,q(xs,.997)+w*.03,q(ys,.997)+h*.03];
    XL.forEach(l=>{let a=l[4]?0:-1e300,b=1e300,ok=true;[[l[2],R[0]-l[0],R[2]-l[0]],[l[3],R[1]-l[1],R[3]-l[1]]].forEach(v=>{if(Math.abs(v[0])<1e-12){if(v[1]>0||v[2]<0)ok=false;return}const t0=v[1]/v[0],t1=v[2]/v[0];a=Math.max(a,Math.min(t0,t1));b=Math.min(b,Math.max(t0,t1))});if(!ok||!(b>a))return;[cl,cc,ct,cw]=l.slice(5);seg([1,0,0,1,0,0],l[0]+l[2]*a,l[1]+l[3]*a,l[0]+l[2]*b,l[1]+l[3]*b)})}
  const lo=layouts();
  /* 가림(WIPEOUT): 가림판 안쪽의 선·글·칠을 뺀다 — 표나 심벌 뒤의 건축 바탕을 지우려고 쓰는 것이라 건축 레이어(AR)만. 파일의 순서표가 비어 있거나 틀린 일이 있어, 진짜 내용이 가려지느니 덜 가린다.
     가림판이 많을 수 있어 칸으로 나눠 가까운 것만 견준다 */
  function hide(w0){if(WO.length<=w0||OX===null)return;const Ws=[],bx=[1e300,1e300,-1e300,-1e300];let mn=0,mt=0,mx=0,mh=0;
    for(let g=w0;g<WO.length;g++){const w=WO[g],q=w.q;if(LY[w.l].hid||q.length<3)continue;let a=1e300,b=1e300,c=-1e300,d=-1e300;q.forEach(p=>{a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])});if(!isFinite(a+b+c+d))continue;w.b=[a,b,c,d];Ws.push(w);bx[0]=Math.min(bx[0],a);bx[1]=Math.min(bx[1],b);bx[2]=Math.max(bx[2],c);bx[3]=Math.max(bx[3],d);mn=Math.max(mn,w.n);mt=Math.max(mt,w.t);mx=Math.max(mx,w.x);mh=Math.max(mh,w.h)}
    if(!Ws.length)return;const G=Ws.length<8?1:96,cw2=(bx[2]-bx[0])/G||1,ch=(bx[3]-bx[1])/G||1,C=Array.from({length:G*G},()=>null),ci=(v,o,s)=>Math.max(0,Math.min(G-1,Math.floor((v-o)/s)));
    Ws.forEach(w=>{for(let y=ci(w.b[1],bx[1],ch);y<=ci(w.b[3],bx[1],ch);y++)for(let x=ci(w.b[0],bx[0],cw2);x<=ci(w.b[2],bx[0],cw2);x++)(C[y*G+x]||(C[y*G+x]=[])).push(w)});
    const near=(x0,y0,x1,y1)=>{if(x1<bx[0]||x0>bx[2]||y1<bx[1]||y0>bx[3])return null;const a=ci(x0,bx[0],cw2),b=ci(x1,bx[0],cw2),c=ci(y0,bx[1],ch),d=ci(y1,bx[1],ch);if(a===b&&c===d)return C[c*G+a];const o=(b-a+1)*(d-c+1)>400?Ws:[...new Set([].concat(...Array.from({length:d-c+1},(_,y)=>Array.from({length:b-a+1},(_,x)=>C[(c+y)*G+a+x]||[]).flat())))];return o.length?o:null},hit=(w,x0,y0,x1,y1)=>x1>=w.b[0]&&x0<=w.b[2]&&y1>=w.b[1]&&y0<=w.b[3];
    for(let i=0,o=0;i<mn;i++){const l=LE[i],z=o;o+=l;if(!AR[LA[i]])continue;const X0=P[z],Y0=P[z+1],X1=P[z+l-2],Y1=P[z+l-1],ax=Math.min(X0,X1),ay=Math.min(Y0,Y1),bx2=Math.max(X0,X1),by=Math.max(Y0,Y1),K=near(ax,ay,bx2,by);if(!K)continue;
      if(l===4){let R=[[X0,Y0,X1,Y1]],ch2=false;for(const w of K){if(i>=w.n||!hit(w,ax,ay,bx2,by))continue;const N=[];R.forEach(r=>clipSeg(w.q,r[0],r[1],r[2],r[3],false,(a,b,c,d)=>N.push([a,b,c,d])));if(N.length!==R.length||N.some((r,j)=>Math.abs(r[0]-R[j][0])+Math.abs(r[1]-R[j][1])+Math.abs(r[2]-R[j][2])+Math.abs(r[3]-R[j][3])>1e-6))ch2=true;R=N;if(!R.length)break}
        if(!ch2)continue;const r=R[0]||[X0,Y0,X0,Y0];P[z]=r[0];P[z+1]=r[1];P[z+2]=r[2];P[z+3]=r[3];/* 가운데만 가려 두 토막이 되면 나머지는 뒤에 붙임 */for(let j=1;j<R.length;j++){cl=LA[i];cc=CO[i];ct=LS[i];cw=LW[i];seg([1,0,0,1,OX,OY],R[j][0],R[j][1],R[j][2],R[j][3])}}
      else for(const w of K){if(i>=w.n||!hit(w,ax,ay,bx2,by))continue;let inn=0;for(let j=0;j<=4;j++){const p=bzAt(P,z,j/4);if(inPg(p[0],p[1],w.q))inn++}if(inn>=4){for(let j=2;j<8;j+=2){P[z+j]=X0;P[z+j+1]=Y0}break}}}
    const cen=(i,k2,x,y)=>{x-=OX;y-=OY;const K=near(x,y,x,y);if(K)for(const w of K)if(i<w[k2]&&inPg(x,y,w.q))return true;return false};
    let y=0;for(let i=0;i<texts.length;i++){const t=texts[i];if(i<mx&&AR[t.l]&&cen(i,'x',t.X+Math.cos(t.a)*t.W/2-Math.sin(t.a)*t.h*.4,t.Y+Math.sin(t.a)*t.W/2+Math.cos(t.a)*t.h*.4))continue;texts[y++]=t}texts.length=y;
    for(let i=0;i<mt;i+=6)if(AR[TL[i/6]]&&cen(i,'t',(T[i]+T[i+2]+T[i+4])/3,(T[i+1]+T[i+3]+T[i+5])/3))for(let j=2;j<6;j+=2){T[i+j]=T[i];T[i+j+1]=T[i+1]}
    for(let i=0;i<mh;i++){const o=i*4;if(AR[HL[i]]&&cen(i,'h',(H[o]+H[o+2])/2+OX,(H[o+1]+H[o+3])/2+OY)){H[o+2]=H[o];H[o+3]=H[o+1]}}}
  /* 배치(레이아웃) 탭: 표제란은 종이에, 그림은 모형에 있는 파일 — 종이 한 장씩을 모형 오른쪽에 늘어놓고 창(뷰포트)에 보이는 부분을 옮겨 그린다. 창만 있고 표제란이 없는 기본 배치는 건너뜀 */
  function layouts(){const out=[];if(!S.lay||!S.lay.length)return out;const n1=n,h1=hn,x1=texts.length,i1=ins.length,t1=T.length;let bx=null;
    S.lay.forEach(Y=>{const vp=[];let rest=0;for(let i=0;i<Y.ents.length;i++){const k2=S.peek?S.peek(Y.ents[i]):Y.ents[i].type;if(k2==='VIEWPORT'){const e=S.at(Y.ents,i);if(e)vp.push(e)}else if(k2)rest++}
      if(rest<4&&!(rest&&vp.length>1))return;const V=vp.filter((e,i)=>i>0&&e.id!==1&&e.on&&e.flat&&e.w>0&&e.h>0&&e.vh>0).slice(0,60);
      if(!bx&&!n1)bx={x:0,y0:0,w:0};/* 모형이 비었고 배치에만 그린 파일 */
      if(!bx){let a=[],b=[];const st=Math.max(1,n1/20000|0);for(let i=0,z=0;i<n1;i++){if(i%st===0&&isFinite(P[z]+P[z+1])){a.push(P[z]);b.push(P[z+1])}z+=LE[i]}a.sort((x,y)=>x-y);b.sort((x,y)=>x-y);const q=(L,p)=>L.length?L[Math.min(L.length-1,Math.round(p*(L.length-1)))]:0;bx={x1:q(a,.997)+OX,y1:q(b,.997)+OY,w:Math.max(1,q(a,.997)-q(a,.003)),y0:q(b,.003)+OY};bx.x=bx.x1+bx.w*.05}
      const big=V.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0],sc=big?big.vh/big.h*unit:Math.max(unit,bx.w/6000);
      /* 종이 위의 것 */
      const n2=n,k0=k,x2=texts.length;const wo0=WO.length;walk(Y.ents,[sc,0,0,sc,0,0],0,L0,7,0,-3);if(OX===null)return;hide(wo0);let a=1e300,b=1e300,c=-1e300,d=-1e300;for(let z=k0;z<k;z+=2){a=Math.min(a,P[z]);c=Math.max(c,P[z]);b=Math.min(b,P[z+1]);d=Math.max(d,P[z+1])}
      V.forEach(e=>{const X=e.x*sc-OX,Yy=e.y*sc-OY;a=Math.min(a,X-e.w*sc/2);c=Math.max(c,X+e.w*sc/2);b=Math.min(b,Yy-e.h*sc/2);d=Math.max(d,Yy+e.h*sc/2)});if(!(c>a)||!(d>b)||bx.w&&c-a>bx.w*400)return;
      /* 자리 옮기기(모형 오른쪽으로) */
      const dx=bx.x-OX-a,dy=bx.y0-OY-b;for(let z=k0;z<k;z+=2){P[z]+=dx;P[z+1]+=dy}
      shift(x2,ins.length,t1,dx,dy,n2);bx.x+=(c-a)*1.06;
      V.forEach(e=>port(e,sc,dx,dy,n1,h1,x1,i1,t1));
      out.push({n:Y.n,x0:a+dx+OX,y0:b+dy+OY,x1:c+dx+OX,y1:d+dy+OY});bx.li=ins.length;bx.t=T.length;bx.h=hn});
    return out;
    function shift(x2,_,__,dx,dy,n2){for(let i=x2;i<texts.length;i++){texts[i].X+=dx;texts[i].Y+=dy}for(let i=bx.li==null?i1:bx.li;i<ins.length;i++){const o=ins[i];o.x+=dx;o.y+=dy;if(o.bb)o.bb=[o.bb[0]+dx,o.bb[1]+dy,o.bb[2]+dx,o.bb[3]+dy]}for(let i=bx.t==null?t1:bx.t;i<T.length;i+=2){T[i]+=dx;T[i+1]+=dy}for(let i=bx.h==null?h1:bx.h;i<hn;i++){const o=i*4;H[o]+=dx;H[o+2]+=dx;H[o+1]+=dy;H[o+3]+=dy}}}
  /* 창 하나: 모형의 선을 종이 자리로 옮기며 창 네모로 자른다 */
  function port(e,sc,dx,dy,n1,h1,x1,i1,t1){const s=e.h/e.vh*sc/unit,c=Math.cos(e.tw||0),q=Math.sin(e.tw||0),X0=(e.x-e.w/2)*sc+dx,X1=(e.x+e.w/2)*sc+dx,Y0=(e.y-e.h/2)*sc+dy,Y1=(e.y+e.h/2)*sc+dy,cx=e.x*sc+dx,cy=e.y*sc+dy;
    /* 모형점 p(기준점 뺀 값) → 종이. m: [a,b,c,d,e,f] */const tx=e.tx*unit,ty=e.ty*unit,m=[s*c,s*q,-s*q,s*c,cx-s*e.vx*unit-s*(c*tx-q*ty),cy-s*e.vy*unit-s*(q*tx+c*ty)],mo=[m[0],m[1],m[2],m[3],m[0]*OX+m[2]*OY+m[4],m[1]*OX+m[3]*OY+m[5]],Q=[[X0-OX,Y0-OY],[X1-OX,Y0-OY],[X1-OX,Y1-OY],[X0-OX,Y1-OY]],map=new Map(),fz=e.fz||{};
    const need2=new Map();for(let i=0;i<i1;i++){const o=ins[i];if(o.bb){need2.set(o.s0,1);need2.set(o.s0+o.sn,1)}}
    let z=0;const sv=[cl,cc,ct,cw],a=X0,b=Y0,I=[1,0,0,1,OX,OY];
    for(let i=0;i<n1;i++){if(need2.has(i))map.set(i,n);const o=z,l=LE[i];z+=l;if(fz[LA[i]]||n>=CAP)continue;let x0=1e300,y0=1e300,x1s=-1e300,y1s=-1e300;const A=[];for(let j=0;j<l;j+=2){const x=mo[0]*P[o+j]+mo[2]*P[o+j+1]+mo[4],y=mo[1]*P[o+j]+mo[3]*P[o+j+1]+mo[5];A.push(x-OX,y-OY);if(x<x0)x0=x;if(x>x1s)x1s=x;if(y<y0)y0=y;if(y>y1s)y1s=y}
      if(x1s<a||x0>X1||y1s<b||y0>Y1)continue;cl=LA[i];cc=CO[i];ct=LS[i];cw=LW[i];if(x0>=a&&x1s<=X1&&y0>=b&&y1s<=Y1){if(l===4)seg(I,A[0],A[1],A[2],A[3]);else bez(I,A)}
      else if(l===4)clipSeg(Q,A[0],A[1],A[2],A[3],true,(u,v,r,t)=>seg(I,u,v,r,t));else{let p0=bzAt(A,0,0);for(let j=1;j<=8;j++){const p=bzAt(A,0,j/8);clipSeg(Q,p0[0],p0[1],p[0],p[1],true,(u,v,r,t)=>seg(I,u,v,r,t));p0=p}}}
    map.set(n1,n);for(let i=0;i<h1;i++){const o=i*4,p=ap(mo,H[o],H[o+1]),r=ap(mo,H[o+2],H[o+3]);if(fz[HL[i]]||Math.min(p[0],r[0])<a||Math.max(p[0],r[0])>X1||Math.min(p[1],r[1])<b||Math.max(p[1],r[1])>Y1)continue;cl=HL[i];cc=HC[i];hx(I,p[0]-OX,p[1]-OY,r[0]-OX,r[1]-OY)}
    [cl,cc,ct,cw]=sv;for(let i=0;i<t1;i+=6){if(fz[TL[i/6]]||T.length>3e6)continue;const p=ap(m,T[i],T[i+1]),r=ap(m,T[i+2],T[i+3]),t=ap(m,T[i+4],T[i+5]),gx=(p[0]+r[0]+t[0])/3,gy=(p[1]+r[1]+t[1])/3;if(gx<a||gx>X1||gy<b||gy>Y1)continue;T.push(p[0],p[1],r[0],r[1],t[0],t[1]);TL.push(TL[i/6]);TC.push(TC[i/6])}
    for(let i=0;i<x1;i++){const t=texts[i];if(fz[t.l])continue;const p=ap(m,t.X,t.Y),g=ap(m,t.X+Math.cos(t.a)*t.W/2,t.Y+Math.sin(t.a)*t.W/2);if(g[0]<a||g[0]>X1||g[1]<b||g[1]>Y1)continue;texts.push(Object.assign({},t,{X:p[0],Y:p[1],h:t.h*s,W:t.W*s,a:t.a+(e.tw||0)}))}
    const im=new Map();for(let i=0;i<i1;i++){const o=ins[i],p=ap(m,o.x,o.y);if(fz[o.l]&&LY[o.l].frz||p[0]<a||p[0]>X1||p[1]<b||p[1]>Y1)continue;const r=Object.assign({},o,{x:p[0],y:p[1],r:o.r+(e.tw||0),p:im.has(o.p)?im.get(o.p):-1});delete r.tn;delete r.t0;if(o.bb){const B=[[o.bb[0],o.bb[1]],[o.bb[2],o.bb[1]],[o.bb[2],o.bb[3]],[o.bb[0],o.bb[3]]].map(v=>ap(m,v[0],v[1])),xs=B.map(v=>v[0]),ys=B.map(v=>v[1]);r.bb=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];const s0=map.get(o.s0),s1=map.get(o.s0+o.sn);if(s0==null||s1==null||s1<=s0){delete r.bb;delete r.sn;delete r.s0}else{r.s0=s0;r.sn=s1-s0}}im.set(i,ins.length);ins.push(r)}}
  /* 해치 무늬를 맨 뒤에 붙임 */
  const nr=n;if(hn){const sv=over;for(let i=0;i<hn;i++){need(4);const o=i*4;P[k++]=H[o];P[k++]=H[o+1];P[k++]=H[o+2];P[k++]=H[o+3];LE[n]=4;LA[n]=HL[i];CO[n]=HC[i];LS[n]=0;LW[n]=0;n++}over=sv}H=null;
  /* 화면 좌표: 그림이 A1 정도(약 2400pt)에 들어가게 줄이고 위아래를 뒤집는다(CAD는 y가 위로). 멀리 떨어진 부스러기는 빼고 재되, 그림 자체는 모두 남긴다 */
  if(OX===null)OX=0;const xs=[],ys=[],st=Math.max(1,nr/40000|0);for(let i=0,o=0;i<nr;i++){if(i%st===0&&isFinite(P[o]+P[o+1])){xs.push(P[o]+OX);ys.push(P[o+1]+OY)}o+=LE[i]}
  xs.sort((a,b)=>a-b);ys.sort((a,b)=>a-b);
  const q=(a,p)=>a.length?a[Math.min(a.length-1,Math.max(0,Math.round(p*(a.length-1))))]:0;
  let x0=q(xs,.003),x1=q(xs,.997),y0=q(ys,.003),y1=q(ys,.997),W=Math.max(1,x1-x0),Hh=Math.max(1,y1-y0);const pad=.03*Math.max(W,Hh);
  x0-=pad;y1+=pad;W+=2*pad;Hh+=2*pad;const f=2400/Math.max(W,Hh),tx=x=>(x-x0)*f,ty=y=>(y1-y)*f,dx0=OX-x0,dy0=y1-OY;
  for(let i=0;i<k;i+=2){P[i]=(P[i]+dx0)*f;P[i+1]=(dy0-P[i+1])*f}const pts=P.slice(0,k);P=null;
  const tp=new Float32Array(T.length);for(let i=0;i<T.length;i+=2){tp[i]=(T[i]-x0)*f;tp[i+1]=(y1-T[i+1])*f}
  FC.forEach(F=>{const r=F.r.sort((a,b)=>a-b);F.q=r.length>4?Math.max(.6,Math.min(1.6,r[r.length>>1])):1});
  const T2=texts.map(t=>{const o={s:t.s,x:tx(t.X),y:ty(t.Y),r:-t.a,z:t.h*f,w:t.W*(t.tw?1:t.F.q)*f,l:t.l,c:t.c,xs:t.xs,m:t.F.m};if(self.DBG)o.fn=t.F.c+'|'+t.F.k;return o});
  const I2=ins.map(o=>{const r={n:o.n,l:LY[o.l].n,li:o.l,x:tx(o.x),y:ty(o.y),top:o.top,at:o.at||{},r:-o.r,h:o.h,p:o.p};if(o.bb){r.bb=[tx(o.bb[0]),ty(o.bb[3]),tx(o.bb[2]),ty(o.bb[1])];r.sn=o.sn;r.s0=o.s0}if(o.tn>0){r.t0=o.t0;r.tn=o.tn}return r});
  LT.forEach(t=>{if(t.p)t.p=t.p.map(v=>v*f)});
  const C={v:2,cf:1,cap:CAP,name:name,nseg:nr,pts:pts,lens:LE.slice(0,n),lay:LA.slice(0,n),col:CO.slice(0,n),tri:tp,triL:Uint16Array.from(TL),triC:Uint8Array.from(TC),texts:T2,ins:I2,f:f,ox:x0,oy:y1,pw:W*f,ph:Hh*f,over:over,units:{1:'inch',2:'feet',4:'mm',5:'cm',6:'m'}[S.iu]||'mm(가정)',L:LY,layers:LY.map(l=>l.n),tb:1};if(over){const hs=texts.map(t=>t.h).sort((a,b)=>a-b);C.th=hs.length?hs[hs.length>>1]:0}if(XB.length)C.xb=XB;
  if(anyT){C.lt=LS.slice(0,n);C.LT=LT}if(anyW)C.lw=LW.slice(0,n);
  if(lo.length)C.lo=lo.map(o=>({n:o.n,x0:tx(o.x0),y0:ty(o.y1),x1:tx(o.x1),y1:ty(o.y0)}));
  /* 그림: 바이트는 하나씩만(같은 그림이 여러 장에 놓임) */
  if(IM.length){const K=new Map(),B=[];C.im=IM.map(o=>{let i=-1;if(o.b){i=K.get(o.b);if(i===undefined){i=B.push({t:o.b.t,b:o.b.b})-1;K.set(o.b,i)}}return {i:i,nm:i<0?o.nm:'',l:o.l,q:o.q.map(p=>[tx(p[0]),ty(p[1])])}});if(B.length)C.oi=B}
  if(Object.keys(miss).length)C.miss=miss;
  return C}

/* ===================== 3. DXF는 바로 읽는다(판독기의 DXF 읽기는 물체 수의 제곱으로 느려져 5MB만 돼도 멈춘다) ===================== */
function dxfSrc(u8){
  let hd='';for(let i=0;i<Math.min(u8.length,6000);i++)hd+=String.fromCharCode(u8[i]);if(/^AutoCAD Binary DXF/.test(hd))return null;
  const cpg=(hd.match(/\$DWGCODEPAGE\s+3\s+(\S+)/)||[])[1]||'',ver=(hd.match(/\$ACADVER\s+1\s+(AC\d+)/)||[])[1]||'AC1009',s0=new TextDecoder(ver>='AC1021'?'utf-8':'euc-kr').decode(u8),s=ver<'AC1021'&&cpg&&!/949/.test(cpg)&&s0.indexOf('\ufffd')>=0?new TextDecoder('windows-1252').decode(u8):s0;let p=0,c=0,v='';
  function nx(){let e=s.indexOf('\n',p);if(e<0)return false;c=parseInt(s.slice(p,e),10);p=e+1;e=s.indexOf('\n',p);if(e<0)e=s.length;v=s.slice(p,s.charCodeAt(e-1)===13?e-1:e);p=e+1;return true}
  const U=t=>String(t).replace(/\\U\+([0-9A-Fa-f]{4})/g,(_,h)=>String.fromCharCode(parseInt(h,16)));
  function rec(){const r={t:v.trim(),g:[]};while(nx()&&c!==0)r.g.push(c,v);if(c!==0)c=-1;return r}
  function one(r){const o={};for(let j=0;j<r.g.length;j+=2)if(o[r.g[j]]===undefined)o[r.g[j]]=r.g[j+1];return o}
  const pt=(o,a)=>({x:+o[a]||0,y:+o[a+10]||0});
  const L=[],LN={},lix=n=>{n=String(n==null?'0':n);let i=LN[n];if(i==null){i=LN[n]=L.length;L.push({n:fixStr(n),c:7,hid:false,lt:0,lw:-3})}return i},LTD=[{n:'Continuous',p:null}],LTN={},BN={},BL=[],DS={},HB={},top=[],pap={},lnm={},LY=[],late=[],XD={},DO={},SF=[],STY={};let iu=0,lts=1,pd=0,ps=0;
  const lid=n=>{n=String(n||'').trim().toUpperCase();return !n||n==='BYLAYER'?-2:n==='BYBLOCK'?-1:LTN[n]||0},bk=n=>{let b=BN[n.toUpperCase()];if(!b){b=BN[n.toUpperCase()]={id:BL.length,n:n,base:{x:0,y:0},ents:[],xr:false,path:''};BL.push(b)}return b};
  /* 되풀이되는 점 목록 */
  function vtx(g,a,b){const V=[];let q=null;for(let j=0;j<g.length;j+=2){const k=g[j],n=+g[j+1];if(k===a){q={x:n,y:0};V.push(q)}else if(!q)continue;else if(k===a+10)q.y=n;else if(b&&k===40)q.w0=n;else if(b&&k===41)q.w1=n;else if(b&&k===42)q.b=n}return V}
  const all=(g,a)=>{const o=[];for(let j=0;j<g.length;j+=2)if(g[j]===a)o.push(+g[j+1]);return o};
  const txf=(e,o)=>{e.sp=pt(o,10);e.ap=o[11]!=null?pt(o,11):{x:0,y:0};e.h=+o[40]||1;e.rot=(+o[50]||0)*DEG;e.xs=+o[41]||1;e.ha=+o[72]||0;e.gf=+o[71]||0;e.sf=STY[U(o[7]||'STANDARD').trim().toUpperCase()];return e};
  function hatchG(g){const e={loops:[],def:[]};let j=0,ps=0;const K=()=>g[j],N=()=>+g[j+1],nxt=()=>{j+=2};while(j<g.length&&K()!==91){if(K()===70)e.solid=!!N();nxt()}ps=N();nxt();
    const rd=(code)=>{while(j<g.length&&K()!==code)nxt();const r=N();nxt();return r};
    for(let i=0;i<ps&&j<g.length;i++){const fl=rd(92);if(fl&2){const hb=rd(72);rd(73);const n=rd(93),V=[];for(let q=0;q<n;q++){const x=rd(10),y=rd(20);let b=0;if(hb&&K()===42){b=N();nxt()}V.push({x:x,y:y,b:b})}e.loops.push(plPts(V,true))}
      else{const n=rd(93),E=[];for(let q=0;q<n;q++){const t=rd(72);if(t===1){const a=rd(10),b=rd(20),d=rd(11),f=rd(21);E.push([[a,b],[d,f]])}else if(t===2){const x=rd(10),y=rd(20),r=rd(40),a=rd(50),b=rd(51),w=rd(73);E.push(arcPts(x,y,r,0,1,a*DEG,b*DEG,w))}
          else if(t===3){const x=rd(10),y=rd(20),mx=rd(11),my=rd(21),k=rd(40),a=rd(50),b=rd(51),w=rd(73);E.push(elPts({x:x,y:y},{x:mx,y:my},k,a*DEG,b*DEG,w))}
          else if(t===4){const d=rd(94),ra=rd(73);rd(74);const nk=rd(95),nc=rd(96),Uu=[],C=[],W=[];for(let z=0;z<nk;z++)Uu.push(rd(40));for(let z=0;z<nc;z++){C.push({x:rd(10),y:rd(20)});if(ra&&K()===42){W.push(N());nxt()}}const q2=spPts({d:d,u:Uu,cp:C,w:W.length?W:null});if(q2)E.push(q2)}else break}
        if(E.length)e.loops.push(joinE(E))}}
    while(j<g.length&&K()!==78){if(K()===450&&N())e.solid=true;nxt()}if(j<g.length){const n=N();nxt();for(let i=0;i<n&&j<g.length;i++){const a=rd(53),x=rd(43),y=rd(44),ox=rd(45),oy=rd(46),m=rd(79),d=[];for(let q=0;q<m;q++)d.push(rd(49));e.def.push({a:a*DEG,x:x,y:y,ox:ox,oy:oy,d:d})}}return e}
  function mlead(g){/* 다중 지시선: 문맥 자료 안의 지시선 마디 */const e={type:'MULTILEADER',L:[],kind:1,as:0,an:''};let j=0,dep=[],V=[],node=null,ln=null,t={x:0,y:0,h:0,s:'',at:1,rot:0,rw:0,ls:1},hasT=false,dl=0;const cur=()=>dep[dep.length-1];
    for(;j<g.length;j+=2){const k=g[j],r=String(g[j+1]).trim(),n=+r;
      if(k===300&&r==='CONTEXT_DATA{'){dep.push('C');continue}if(k===302&&r==='LEADER{'){dep.push('N');node={last:null,dv:null,dl:0,L:[]};continue}if(k===304&&r==='LEADER_LINE{'){dep.push('L');ln=[];continue}
      if((k===305||k===303||k===301)&&r==='}'){const d=dep.pop();if(d==='L'&&node)node.L.push(ln);else if(d==='N'&&node){node.L.forEach(q=>{const w=q.slice();if(node.last){w.push(node.last);if(node.dv&&node.dl>0)w.push({x:node.last.x+node.dv.x*node.dl,y:node.last.y+node.dv.y*node.dl})}if(w.length>1)e.L.push(w)});node=null}continue}
      const d=cur();if(d==='L'){if(k===10)ln.push({x:n,y:0});else if(k===20&&ln.length)ln[ln.length-1].y=n}
      else if(d==='N'){if(k===10)node.last={x:n,y:0};else if(k===20&&node.last)node.last.y=n;else if(k===11)node.dv={x:n,y:0};else if(k===21&&node.dv)node.dv.y=n;else if(k===40)node.dl=n}
      else if(d==='C'){if(k===41)t.h=n;else if(k===140)e.as=n;else if(k===290)hasT=n===1;else if(k===304)t.s=U(g[j+1]);else if(k===12)t.x=n;else if(k===22)t.y=n;else if(k===42)t.rot=n;else if(k===43)t.rw=n;else if(k===45)t.ls=n||1;else if(k===171)t.at=n>=1&&n<=3?n:1}
      else if(k===170)e.kind=n}
    if(hasT&&t.s)e.t=t;return e}
  function ent(r){const t=r.t,o=one(r),e={type:t,h:o[5],li:lix(U(o[8]||'0').trim()),ci:o[62]!=null?+o[62]:256,rgb:o[420]!=null?+o[420]&0xffffff:-1,vis:+o[60]!==1,ln:o[6],lt:-2,ls:+o[48]||1,lw:o[370]!=null?+o[370]:-1,ez:o[230]!=null?+o[230]:1};if(+o[67]===1){e.ps=1;e.lon=U(o[410]||'').trim()}
    if(t==='LINE'){e.a=pt(o,10);e.b=pt(o,11)}
    else if(t==='LWPOLYLINE'){e.closed=!!(+o[70]&1);e.cw=+o[43]||0;e.v=vtx(r.g,10,true)}
    else if(t==='POLYLINE'){const f=+o[70]||0,w0=+o[40]||0,w1=+o[41]||0;e.type='POLYLINE2D';e.closed=!!(f&1);e.cw=0;e.v=[];if(f&80)e.vis=false;while(v.trim()==='VERTEX'&&c===0){const q=one(rec());if((+q[70]||0)&16)continue;e.v.push({x:+q[10]||0,y:+q[20]||0,w0:q[40]!=null?+q[40]:w0,w1:q[41]!=null?+q[41]:w1,b:+q[42]||0})}if(c===0&&v.trim()==='SEQEND')rec()}
    else if(t==='CIRCLE'||t==='ARC'){e.c=pt(o,10);e.r=+o[40]||0;e.a0=(+o[50]||0)*DEG;e.a1=(+o[51]||0)*DEG}
    else if(t==='ELLIPSE'){e.c=pt(o,10);e.mx=pt(o,11);e.k=+o[40]||1;e.a0=+o[41]||0;e.a1=o[42]!=null?+o[42]:2*Math.PI}
    else if(t==='SPLINE'){e.d=+o[71]||3;e.u=all(r.g,40);const w=all(r.g,41);e.cp=vtx(r.g,10);e.w=w.length===e.cp.length&&w.length?w:null;e.fp=vtx(r.g,11);e.t0=o[12]!=null?pt(o,12):null;e.t1=o[13]!=null?pt(o,13):null}
    else if(t==='SOLID'||t==='3DFACE'||t==='TRACE'){const q=[10,11,12,13].map(k=>o[k]!=null?[+o[k]||0,+o[k+10]||0]:null);if(!q[3])q[3]=q[2];if(!q[2])q[2]=q[3]=q[1]||[0,0];e.v=t==='3DFACE'?q:[q[0],q[1],q[3],q[2]]}
    else if(t==='HATCH'){try{Object.assign(e,hatchG(r.g))}catch(x){e.loops=[];e.def=[]}}
    else if(t==='TEXT'||t==='ATTDEF'){txf(e,o);e.va=+(t==='TEXT'?o[73]:o[74])||0;e.s=U((t==='TEXT'?o[1]:o[2])||'');e.fl=+o[70]||0}
    else if(t==='MTEXT'){let x='';for(let j=0;j<r.g.length;j+=2)if(r.g[j]===3||r.g[j]===1)x+=r.g[j+1];const q=pt(o,10);e.x=q.x;e.y=q.y;e.s=U(x);e.h=+o[40]||1;e.at=+o[71]||1;e.rw=+o[41]||0;e.eh=+o[43]||0;e.ew=+o[42]||0;e.sf=STY[U(o[7]||'STANDARD').trim().toUpperCase()];e.ls=+o[44]||1;const d=o[11]!=null?pt(o,11):null;e.rot=d&&(d.x||d.y)?Math.atan2(d.y,d.x):(+o[50]||0)*DEG}
    else if(t==='INSERT'||t==='ACAD_TABLE'){const q=pt(o,10),h=t!=='INSERT'&&o[11]!=null?pt(o,11):null;if(t!=='INSERT')e.type='TABLE';e.bn=U(o[2]||'').trim();e.x=q.x;e.y=q.y;e.sx=t==='INSERT'?+o[41]||1:1;e.sy=t==='INSERT'?+o[42]||1:1;e.rot=t==='INSERT'?(+o[50]||0)*DEG:h&&(h.x||h.y)?Math.atan2(h.y,h.x):0;e.nc=t==='INSERT'?+o[70]||1:1;e.nr=t==='INSERT'?+o[71]||1:1;e.ds=+o[44]||0;e.dr=+o[45]||0;if(t!=='INSERT')e.ds=e.dr=0;if(o[360]!=null)XD[String(o[360]).trim()]=e;
      if(+o[66]===1&&t==='INSERT'){e.at=[];while(c===0&&v.trim()==='ATTRIB'){const a=one(rec()),z=txf({li:lix(U(a[8]||'0').trim()),ci:a[62]!=null?+a[62]:256,rgb:-1,ez:a[230]!=null?+a[230]:1},a);z.va=+a[74]||0;z.tag=U(a[2]||'');z.fl=+a[70]||0;z.s=U(a[1]||'');e.at.push(z)}if(c===0&&v.trim()==='SEQEND')rec()}late.push(e)}
    else if(t==='DIMENSION'){e.bn=U(o[2]||'').trim();late.push(e)}
    else if(t==='LEADER'){e.v=vtx(r.g,10);e.ar=o[71]==null||+o[71]>0;e.sp=+o[72]>0;e.dsn=U(o[3]||'').trim().toUpperCase();const g=r.g,X={};for(let j=0;j+3<g.length;j+=2)if(g[j]===1070&&g[j+2]!==1070)X[+g[j+1]]=g[j+3];e.xd=X;late.push(e)}
    else if(t==='MULTILEADER'||t==='MLEADER')Object.assign(e,mlead(r.g));
    else if(t==='MLINE'){e.closed=!!(+o[71]&2);e.v=[];let q=null,w=0;for(let j=0;j<r.g.length;j+=2){const k=r.g[j],n=+r.g[j+1];if(k===11){q={x:n,y:0,mx:0,my:0,o:[]};e.v.push(q)}else if(!q)continue;else if(k===21)q.y=n;else if(k===13)q.mx=n;else if(k===23)q.my=n;else if(k===74){w=n;q.f=1}else if(k===41&&w>0){if(q.f){q.o.push(n);q.f=0}w--}}}
    else if(t==='IMAGE'||t==='WIPEOUT'){const V=vtx(r.g,14).map(q=>[q.x,q.y]);Object.assign(e,imgE(t,pt(o,10),pt(o,11),pt(o,12),pt(o,13),+o[280]===0?[]:V,''))}
    else if(t==='OLE2FRAME'){const a=pt(o,10),b=pt(o,11);e.type='OLE';e.x0=a.x;e.y0=a.y;e.x1=b.x;e.y1=b.y}
    else if(t==='3DSOLID'||t==='REGION'||t==='BODY')e.type='ACIS';
    else if(t==='ACAD_PROXY_ENTITY'){e.type='PROXY';let x='';for(let j=0;j<r.g.length;j+=2)if(r.g[j]===310)x+=String(r.g[j+1]).trim();e.d=x.length>32?Uint8Array.from(x.match(/../g)||[],h=>parseInt(h,16)):null}
    else if(t==='XLINE'||t==='RAY'){const q=pt(o,10),w=pt(o,11);e.type='XLINE';e.ray=t==='RAY';e.x=q.x;e.y=q.y;e.dx=w.x;e.dy=w.y}
    else if(t==='POINT'){const q=pt(o,10);e.x=q.x;e.y=q.y}
    else if(t==='VIEWPORT'){const q=pt(o,10),w=pt(o,12),g=pt(o,17);e.x=q.x;e.y=q.y;e.w=+o[40]||0;e.vpid=+o[69];e.id=e.vpid;e.on=o[68]==null||+o[68]!==0;const h=r.g.lastIndexOf?+o[41]||0:0;e.vx=w.x;e.vy=w.y;e.tx=g.x;e.ty=g.y;e.vh=+o[45]||0;e.tw=(+o[51]||0)*DEG;e.flat=o[16]==null||Math.abs(+o[16])<1e-6&&Math.abs(+o[26]||0)<1e-6;e.w0=e.w;e.fzh=[];for(let j=0;j<r.g.length;j+=2)if(r.g[j]===331)e.fzh.push(String(r.g[j+1]).trim());e.hh=h}
    return e}
  const LH={};let sec='',B=null;if(!nx())return null;while(c!==0&&nx());
  while(c===0){const t=v.trim();if(t==='EOF')break;
    if(sec==='ENTITIES'&&t!=='ENDSEC'){const e=ent(rec());if(e.ps){(pap[e.lon]||(pap[e.lon]=[])).push(e)}else top.push(e);continue}
    if(sec==='BLOCKS'&&B&&t!=='ENDBLK'&&t!=='ENDSEC'){B.ents.push(ent(rec()));continue}
    const r=rec();
    if(t==='SECTION'){sec=(r.g[1]||'').trim();if(sec==='HEADER')for(let i=0;i<r.g.length;i+=2)if(r.g[i]===9){const k=r.g[i+1].trim();if(k==='$INSUNITS')iu=+r.g[i+3];else if(k==='$LTSCALE')lts=+r.g[i+3]||1;else if(k==='$PDMODE')pd=+r.g[i+3]||0;else if(k==='$PDSIZE')ps=+r.g[i+3]||0}}
    else if(t==='ENDSEC')sec='';
    else if(sec==='TABLES'&&t==='LTYPE'){const o=one(r),n=U(o[2]||'').trim(),d=all(r.g,49);if(ltOk(d)&&!/^(by(layer|block)|continuous)$/i.test(n))LTN[n.toUpperCase()]=LTD.push({n:n,p:d})-1}
    else if(sec==='TABLES'&&t==='LAYER'){const o=one(r),x=L[lix(U(o[2]||'0').trim())],k=+o[62]||7;x.c=o[420]!=null?aciOf(+o[420]):Math.abs(k)>255?7:Math.abs(k);x.frz=!!((+o[70]||0)&1);x.hid=x.frz||k<0;x.np=o[290]!=null&&+o[290]===0;x.ln=o[6];x.lw=o[370]!=null?+o[370]:-3;if(o[5])LH[String(o[5]).trim()]=LN[U(o[2]||'0').trim()]}
    else if(sec==='TABLES'&&t==='STYLE'){const o=one(r),n=U(o[2]||'').trim();STY[n.toUpperCase()]=fontOf(U(o[3]||'').trim(),U(o[4]||'').trim(),n)}
    else if(sec==='TABLES'&&t==='DIMSTYLE'){const o=one(r);DS[U(o[2]||'').trim().toUpperCase()]={a:o[41]!=null?+o[41]:2.5,s:+o[40]||1,b:String(o[341]||'').trim()}}
    else if(sec==='TABLES'&&t==='BLOCK_RECORD'){const o=one(r);HB[String(o[5]||'').trim()]=U(o[2]||'').trim()}
    else if(sec==='BLOCKS'&&t==='BLOCK'){const o=one(r),fl=+o[70]||0;B=bk(U(o[2]||'').trim());B.base=pt(o,10);B.xr=!!(fl&12);B.xo=!!(fl&8);/* 4 붙임 · 8 오버레이 */B.path=U(o[1]||'')}
    else if(t==='ENDBLK')B=null;
    else if(sec==='OBJECTS'&&t==='DICTIONARY'){const o=one(r);DO[String(o[5]||'').trim()]=String(o[330]||'').trim()}
    else if(sec==='OBJECTS'&&t==='SPATIAL_FILTER'){const o=one(r);if(+o[71]!==0)SF.push({w:String(o[330]||'').trim(),p:vtx(r.g,10),m:all(r.g,40)})}
    else if(sec==='OBJECTS'&&t==='LAYOUT'){let n='',on=false,k=99,h='';for(let i=0;i<r.g.length;i+=2){const q=r.g[i];if(q===100)on=/AcDbLayout/.test(r.g[i+1]);else if(on&&q===1&&!n)n=U(r.g[i+1]).trim();else if(on&&q===71)k=+r.g[i+1];else if(on&&q===330)h=String(r.g[i+1]).trim()}LY.push({n:n,k:k,h:h})}}
  if(!top.length&&!Object.keys(pap).length)return null;
  L.forEach(x=>{const i=lid(x.ln);x.lt=i>0?i:0});const L0=lix('0');
  late.forEach(e=>{if(e.type==='LEADER'){const d=DS[e.dsn]||{a:2.5,s:1,b:''},x=e.xd,a=+x[41]>0?+x[41]:d.a,q=+x[40]>0?+x[40]:d.s;e.as=a*q;e.an=HB[x[341]!=null?String(x[341]).trim():d.b]||''}else e.b=e.bn?BN[e.bn.toUpperCase()]||null:null});
  /* 잘라낸 블록(XCLIP): 필터 → 사전 → 사전 → 블록 */SF.forEach(f=>{const e=XD[DO[f.w]]||XD[f.w],I=f.m.slice(-24,-12);if(!e||I.length<12||f.p.length<2)return;const V=f.p.map(q=>[q.x,q.y]),P=V.length===2?[[V[0][0],V[0][1]],[V[1][0],V[0][1]],[V[1][0],V[1][1]],[V[0][0],V[1][1]]]:V;e.clip=P.map(v=>[I[0]*v[0]+I[1]*v[1]+I[3],I[4]*v[0]+I[5]*v[1]+I[7]])});
  const lay=[];LY.filter(y=>!/^model$/i.test(y.n)).forEach(y=>{let E=pap[y.n];const b=BN[(HB[y.h]||'').toUpperCase()];if((!E||!E.length)&&b)E=b.ents;if((!E||!E.length)&&/^\*paper_space$/i.test(HB[y.h]||''))E=pap[''];if(E&&E.length)lay.push({n:y.n,k:y.k,ents:E})});if(!LY.length&&pap[''])lay.push({n:'배치',k:1,ents:pap['']});
  lay.forEach(y=>y.ents.forEach(e=>{if(e.type==='VIEWPORT'){e.h=e.hh;e.fz={};e.fzh.forEach(h=>{if(LH[h]!=null)e.fz[LH[h]]=1})}}));
  return {own:/^999\s+GONGGAM/.test(hd),iu:iu,lts:lts,pd:pd,ps:ps,L:L,L0:L0,LT:LTD,top:top,lay:lay.sort((a,b)=>a.k-b.k),blocks:BL,
    at:(E,i)=>{const e=E[i];if(e.ln!==undefined){e.lt=lid(e.ln);e.ln=undefined}return e},peek:e=>e.type,
    sig:b=>{const k={};let r=0;b.ents.forEach(e=>{if(e.vis===false)return;k[e.type]=(k[e.type]||0)+1;if(e.r)r+=e.r});return sigOf(k,r)},hid:o=>o,name:b=>b.n}}

/* ===================== 느린 길: 메모리에서 바로 못 읽을 때(판독기 구조가 달라졌을 때) 판독기가 바꿔 준 객체로 ===================== */
function objSrc(db){
  const L=[],LN={},lix=n=>{n=String(n==null?'0':n);let i=LN[n];if(i==null){i=LN[n]=L.length;L.push({n:fixStr(n),c:7,hid:false,lt:0,lw:-3})}return i},LTD=[{n:'Continuous',p:null}],LTN={},BN={},BL=[],STY={};(db.tables.STYLE&&db.tables.STYLE.entries||[]).forEach(t=>{STY[t.name]=fontOf(t.font||'',t.bigFont||'',t.name)});
  (db.tables.LTYPE&&db.tables.LTYPE.entries||[]).forEach(t=>{const d=(t.pattern||[]).map(x=>x.elementLength||0);if(ltOk(d))LTN[t.name]=LTD.push({n:t.name,p:d})-1});
  (db.tables.LAYER&&db.tables.LAYER.entries||[]).forEach(l=>{const o=L[lix(l.name)];o.c=Math.abs(l.colorIndex)||7;if(o.c>255)o.c=7;o.hid=!!(l.off||l.frozen||l.colorIndex<0);o.frz=!!l.frozen;o.np=l.plotFlag===0;o.lt=LTN[l.lineType]||0});const L0=lix('0');
  (db.tables.BLOCK_RECORD&&db.tables.BLOCK_RECORD.entries||[]).forEach(b=>{BN[b.name]={id:BL.length,n:b.name,base:b.basePoint||{x:0,y:0},ents:b.entities||[],xr:false,path:''};BL.push(BN[b.name])});
  const vt=e=>(e.vertices||[]).filter(v=>!((v.flag||0)&16)).map(v=>({x:v.x,y:v.y,b:v.bulge||0,w0:v.startWidth||0,w1:v.endWidth||0})),tx=(e,o)=>Object.assign(e,{s:o.text||'',sp:o.startPoint||{x:0,y:0},ap:o.endPoint||{x:0,y:0},h:o.textHeight||1,rot:o.rotation||0,xs:o.xScale||1,ha:o.halign||0,va:o.valign||0,gf:o.generationFlag||0,sf:STY[o.styleName]});
  const cv=o=>{const t=o.type,e={type:t,h:o.handle,li:lix(o.layer),ci:o.colorIndex==null?256:o.colorIndex,rgb:-1,vis:o.isVisible!==false,lt:o.lineType?LTN[o.lineType]||0:-2,ls:o.lineTypeScale||1,lw:-1,ez:o.extrusionDirection?o.extrusionDirection.z:1};
    if(t==='LINE'){e.a=o.startPoint;e.b=o.endPoint}else if(t==='LWPOLYLINE'){e.closed=!!(o.flag&512);e.cw=o.constantWidth||0;e.v=vt(o)}else if(t==='POLYLINE2D'||t==='POLYLINE3D'){e.type='POLYLINE2D';e.closed=!!(o.flag&1);e.cw=0;e.v=vt(o)}
    else if(t==='CIRCLE'||t==='ARC'){e.c=o.center;e.r=o.radius;e.a0=o.startAngle;e.a1=o.endAngle}else if(t==='ELLIPSE'){e.c=o.center;e.mx=o.majorAxisEndPoint;e.k=o.axisRatio;e.a0=o.startAngle;e.a1=o.endAngle}
    else if(t==='SPLINE'){e.d=o.degree||3;e.u=o.knots||[];e.cp=o.controlPoints||[];e.w=o.weights||null;e.fp=o.fitPoints||[]}else if(t==='SOLID'||t==='TRACE'||t==='3DFACE'){const q=[o.corner1,o.corner2,o.corner3,o.corner4||o.corner3].map(p=>[p.x,p.y]);e.v=t==='3DFACE'?q:[q[0],q[1],q[3],q[2]]}
    else if(t==='TEXT')tx(e,o);else if(t==='MTEXT'){e.x=o.insertionPoint.x;e.y=o.insertionPoint.y;e.s=o.text||'';e.h=o.textHeight||1;e.at=o.attachmentPoint||1;e.rw=o.rectWidth||0;e.eh=o.extentsHeight||0;e.ew=o.extentsWidth||0;e.sf=STY[o.styleName];e.ls=o.lineSpacing||1;e.rot=o.direction?Math.atan2(o.direction.y,o.direction.x):0}
    else if(t==='HATCH'){e.solid=!!o.solidFill;e.loops=(o.boundaryPaths||[]).filter(b=>b.vertices).map(b=>plPts(b.vertices.map(v=>({x:v.x,y:v.y,b:v.bulge||0})),true));e.def=(o.definitionLines||[]).map(d=>({a:d.angle,x:d.base.x,y:d.base.y,ox:d.offset.x,oy:d.offset.y,d:d.dashLengths||[]}))}
    else if(t==='INSERT'){e.b=BN[o.name]||null;e.x=o.insertionPoint.x;e.y=o.insertionPoint.y;e.sx=o.xScale||1;e.sy=o.yScale||1;e.rot=o.rotation||0;e.nc=o.columnCount||1;e.nr=o.rowCount||1;e.ds=o.columnSpacing||0;e.dr=o.rowSpacing||0;if(o.attribs&&o.attribs.length)e.at=o.attribs.map(a=>Object.assign(tx({li:lix(a.layer),ci:a.colorIndex==null?256:a.colorIndex,rgb:-1,ez:1},a.text||{}),{tag:a.tag||'',fl:a.flags||0}))}
    else if(t==='DIMENSION')e.b=BN[o.name]||null;return e};
  return {iu:db.header&&db.header.INSUNITS||0,lts:db.header&&db.header.LTSCALE||1,L:L,L0:L0,LT:LTD,top:(db.entities||[]).filter(e=>e.type!=='ATTRIB'),lay:[],blocks:BL,at:(E,i)=>cv(E[i]),peek:e=>e.type,sig:b=>{const k={};let r=0;b.ents.forEach(e=>{if(e.isVisible===false)return;k[e.type]=(k[e.type]||0)+1;if(e.radius)r+=e.radius});return sigOf(k,r)},hid:o=>o,name:b=>b.n}}

/* ===================== 5. 앱과 주고받기 ===================== */
function bufs(C){return ['pts','lens','lay','col','lt','lw','tri','triL','triC'].map(k=>C[k]&&C[k].buffer).concat((C.oi||[]).map(o=>o.b.buffer)).filter(Boolean)}
const KIT={fixStr,fontOf,ltOk,lwOf,aciOf,arcPts,elPts,plPts,spPts,joinE,imgE,oleImg,wfix,sigOf};
const noDraw=(C,S)=>{if(!C.nseg&&!C.texts.length&&!C.triL.length&&!C.im)throw new Error(S.blocks.some(b=>b.xr)?'XREF':'EMPTY')};
/* DWG 바로 읽기. 못 읽는 물체가 많으면(형식을 잘못 안 것) 판독기로 넘긴다 */
/* 외부참조 파일: 읽어 보니 필요한 이름이 있으면 앱에 묻고(need) 받은 것을 S.refs에. 받은 파일이 또 부르는 것까지 네 번 */
const xrn=s=>{s=String(s||'').split(/[\\/]/).pop().replace(/\.(dwg|dxf|dws|dwt)$/i,'').trim();try{s=s.normalize('NFC')}catch(e){}return s.toUpperCase()};
let ASK=null;
async function refsOf(S,d){if(!d.ask)return;const M2=new Map(),seen={};let L=[S];for(let r=0;r<4&&L.length;r++){const N={};L.forEach(s=>(s.blocks||[]).forEach(b=>{if(b.xr&&!b.ents.length&&!(r&&b.xo)){const n=(b.path||b.n).split(/[\\/]/).pop(),k=xrn(n);if(k&&!seen[k]){seen[k]=1;N[k]=n}}}));const nm=Object.values(N);if(!nm.length)break;
    const got=await new Promise(ok=>{ASK=ok;postMessage({type:'need',names:nm})});L=[];for(const g of got){try{say('외부참조 '+g.name+' 읽는 중…',30);const q=/\.dxf$/i.test(g.name)?dxfSrc(new Uint8Array(g.buf)):dwgOpen(g.buf,KIT);if(q&&q.top&&q.top.length){M2.set(xrn(g.name),q);L.push(q)}}catch(x){if(self.DBG)console.log('XREF',g.name,x)}}}if(M2.size)S.refs=M2}
async function rawDwg(d){say('파일 읽는 중…',10);const S=dwgOpen(d.buf,Object.assign({say:p=>say('파일 읽는 중…',p)},KIT));await refsOf(S,d);say('선·블록 펼치는 중…',45);const C=cadParse(S,d.name,d.cap);if(S.st.e>20&&S.st.e>S.st.n*.003)throw new Error('RAWREAD '+S.st.e+'/'+S.st.n);noDraw(C,S);if(S.so)C.so=1;return C}
self.onmessage=async function(e){
  const d=e.data;
  if(d&&d.refs){const f=ASK;ASK=null;if(f)f(d.refs);return}
  if(d&&d.warm){postMessage({type:'warm'});return}/* 미리 띄우기: 파일 고르는 동안 이 작업자만 준비 */
  try{
    if(d.isDxf){say('DXF 읽는 중…',20);let dx=null;try{dx=dxfSrc(new Uint8Array(d.buf))}catch(x){}if(dx){await refsOf(dx,d);say('선·블록 펼치는 중…',70);const C=cadParse(dx,d.name,d.cap);noDraw(C,dx);dx=null;postMessage({type:'done',C:C},bufs(C));return}}
    else{let C=null;try{C=await rawDwg(d)}catch(x){const m=String(x&&x.message||x);if(/^(EMPTY|XREF)$/.test(m))throw x;if(self.DBG)self.RAWERR=x}if(C){postMessage({type:'done',C:C},bufs(C));return}}
    let C=null,last=null;
    for(let i=0;i<BASES.length&&!C;i++){let dwg=0;
      try{
        say(i?'다른 판독기로 다시 읽는 중…':'판독기 준비 중… (처음 한 번은 약 8MB를 내려받아요)',5);await ready(i);
        say('파일 해석 중…',20);
        dwg=LIB.dwg_read_data(new Uint8Array(d.buf),d.isDxf?M.Dwg_File_Type.DXF:M.Dwg_File_Type.DWG);
        if(!dwg)throw new Error('READ');
        say('선·블록 펼치는 중…',65);
        let S;try{S=dwgSrc(dwg)}catch(x){if(!/MEMVIEW|LAYOUT/.test(x&&x.message))throw x;S=objSrc(LIB.convert(dwg))}
        C=cadParse(S,d.name,d.cap);noDraw(C,S)}
      catch(x){last=x;C=null;if(/memory|Memory|allocation|OOM|Aborted|^EMPTY$|^XREF$/i.test(String(x&&x.message||x)))break}
      /* 결과를 먼저 보내고 정리는 나중에 */
      if(C)postMessage({type:'done',C:C},bufs(C));
      if(dwg)try{LIB.dwg_free(dwg)}catch(x){}
      if(!C)LIB=null}
    if(!C)throw last||new Error('READ');
  }catch(err){
    const m=String(err&&err.message||err);
    postMessage({type:'err',msg:/READ/.test(m)?'READ':/memory|Memory|allocation|OOM|Aborted/i.test(m)?'MEM':m});
  }
};
