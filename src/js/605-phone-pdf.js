/* ===== v12.4 폰용 PDF: PC에서 DWG를 도면마다 한 쪽인 PDF로 바꿔 차수에 같이 보관(r.vw) → 폰은 무거운 DWG 대신 이 PDF를 연다 =====
   r.vw = {fid,name,size,type,mod, of: 어느 도면 파일(r.pdf.fid)에서 만들었나, mk: 그 도면의 저장 이름, tt: [[도면번호,이름]…], ps: 번호 머리들, w: 번호 자릿수}
   쪽 번호 = 도면 차례, 쪽 좌표 = CAD 도면 좌표(폭 1190.55) 그대로 → 폰에서 남긴 메모·검토 표시가 PC의 DWG에도 같은 자리에 보인다(File.mkAs로 같은 저장 이름을 쓴다) */
function vwPhone(){return MOB}
function vwCad(r){return !!(r&&r.pdf&&/\.(dwg|dxf)$/i.test(r.pdf.name||''))}
function vwOk(r){return vwCad(r)&&r.vw&&r.vw.of===r.pdf.fid&&(r.vw.nf||1)===rvDraws(r).length?r.vw:null}
function vwW(F){var c={},b=0;F.forEach(function(f){if(f.num!=null)c[f.w]=(c[f.w]||0)+1});Object.keys(c).forEach(function(w){if(!b||c[w]>c[b])b=+w});return b||2}
function vwKey(f){return f.name+'|'+f.size+'|'+(f.mod||0)}
function vwTag(f,v){if(f&&v&&v.mk){f.mkAs=v.mk;f.vw=v}return f}
var _fileOf124=fileOf;fileOf=async function(f){return vwTag(await _fileOf124.apply(this,arguments),f)};
var _mkId124=mkId;mkId=function(){return S.file&&S.file.mkAs||_mkId124.apply(this,arguments)};
var _rngKey124=rngKey;rngKey=function(){return S.file&&S.file.mkAs?'ed-rng-'+S.file.mkAs:_rngKey124.apply(this,arguments)};
var _rv2RevOf124=rv2RevOf;rv2RevOf=function(){var r=curRev();return r&&vwOk(r)&&S.file&&S.file.mkAs===r.vw.mk?r:_rv2RevOf124.apply(this,arguments)};
/* 폰에서 차수를 열 때: 폰용 PDF가 있으면 그것을(DWG가 꼭 필요하면 '⋯ › DWG로 열기') */
var _revOpen124=revOpen;revOpen=function(p,r,dwg){var v=!dwg&&vwPhone()&&!fxUse(r)&&vwOk(r);if(!v)return _revOpen124.apply(this,arguments);return PDB.get(v.fid).then(function(b){return _revOpen124(p,b?Object.assign({},r,{pdf:v,more:null}):r)})};
/* 만들기: 지금 열어 둔 도면이면 그 결과로, 아니면 읽어서 */
async function vwMake(p,r,say){var f=await revDoc(r);if(!f)throw new Error('이 기기에 없는 도면이에요. 동기화된 뒤에 다시 해 주세요.');
  var C=S.cad&&S.file&&S.file.name===r.pdf.name&&S.file.size===r.pdf.size&&(S.cad.src?S.cad.src.length:1)===(f._set?f._set.length:1)?S.cad:null,own=!!C;
  if(!C){PR.now=function(t){say(String(t).replace(/…$/,''))};try{C=await cadRead(f)}finally{PR.now=null}}
  var s=prCad(C,f,C.fp||S.cadFp||'');if(own)s.hid=Object.assign({},S.cadHid);await oiAll(C);
  var bl=await plPdf(s.pg.map(function(_,i){return {s:s,p:i+1}}),{view:1,dr:false,paper:'A3',col:'color',ad:45,mg:0,w:{e:.22,s:.3,a:.12},aci:{},lay:{},by:'grp',sc:0},function(i,n){say((i+1)+' / '+n+'장')});
  if(!bl)throw new Error('멈췄어요');var id=pid();await PDB.put(id,bl);var old=r.vw,v={fid:id,name:r.pdf.name.replace(/\.[^.]+$/,'')+'_폰용.pdf',size:bl.size,type:'application/pdf',mod:Date.now(),of:r.pdf.fid,nf:rvDraws(r).length,mk:vwKey(r.pdf),tt:C.fr.map(function(f){return [f.num||0,f.t||'']}),ps:(C.frPs||[]).slice(),w:vwW(C.fr)};
  await edDo('폰용 PDF '+s.pg.length+'장을 만들었어요 ('+(bl.size/1048576).toFixed(1)+'MB). 폰에서는 이걸로 열려요',[p],function(){r.vw=v});if(old&&old.fid!==id&&!old.gid)PDB.del(old.fid).catch(function(){});return v}
function vwBtn(b,p,r,then){var t=b.innerHTML;if(b._bz)return;b._bz=1;b.disabled=true;vwMake(p,r,function(s){b.textContent=s}).then(function(){if(then)then()}).catch(function(e){toast(e.message||'만들지 못했어요.',4500)}).finally(function(){b._bz=0;b.disabled=false;b.innerHTML=t})}
/* 차수 창에 단추: PC = 폰용 PDF 만들기, 폰 = DWG로 열기 */
var _revSheet124=revSheet;revSheet=function(p,r){_revSheet124.apply(this,arguments);var ov=[].slice.call(document.querySelectorAll('.esheet')).pop(),a=ov&&ov.querySelector('.pv-a');if(!a||!vwCad(r))return;var b=document.createElement('button');b.type='button';
  if(vwPhone()){if(!vwOk(r))return;b.innerHTML=ico('layers')+'DWG로 열기';b.addEventListener('click',function(){closeSheet();S.cur={p:p.id,r:r.id};v7save();revOpen(p,r,true).then(function(){setTab('qty')})})}
  else{b.innerHTML=ico('phone')+(vwOk(r)?'폰용 PDF 다시':'폰용 PDF');b.title='폰에서 DWG 대신 가볍게 열리는 PDF를 만들어 같이 보관해요';b.addEventListener('click',function(){vwBtn(b,p,r,function(){if(ov.isConnected)revSheet(p,r)})})}
  a.insertBefore(b,a.lastElementChild)};
