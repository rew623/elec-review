/* ===== v12.4 드라이브 큰 폴더: 이름 바꾸기 · 나뉜 폴더 합치기 =====
   큰 폴더는 이름이 아니라 표(appProperties gg=root)로 찾는다 → 앱에서든 드라이브에서 직접이든 이름을 바꿔도 다른 기기가 그대로 찾는다.
   옛 이름은 '전기검토', 새로 만들 때는 '공감'. 안쪽 'VOLT 동기화'·'VOLT 백업'은 옛 자료와 이어지게 그대로 둔다 */
var GD_U='https://www.googleapis.com/drive/v3/files',GD_T='application/vnd.google-apps.folder',GD_OLD='전기검토',GD_NEW='공감';
function gdPatch(id,b,q){return gApi(GD_U+'/'+id+'?fields=id,name,parents'+(q||''),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{})})}
async function gdList(q){var L=[],t='';do{var r=await gApi(GD_U+'?orderBy=createdTime&pageSize=1000&fields=nextPageToken,files(id,name,mimeType,createdTime)&q='+encodeURIComponent('trashed=false and '+q)+(t?'&pageToken='+encodeURIComponent(t):''));L=L.concat(r.files||[]);t=r.nextPageToken}while(t);return L}
function gdTag(){return gdList("mimeType='"+GD_T+"' and appProperties has { key='gg' and value='root' }")}
function gdOld(){return gdList("mimeType='"+GD_T+"' and name='"+GD_OLD+"' and 'root' in parents")}
function gdIn(id){return gdList("'"+id+"' in parents")}
function gdDirs(id){return gdList("'"+id+"' in parents and mimeType='"+GD_T+"'")}
/* 폴더 이름들(사업부터)을 따라 들어가 그 폴더 번호를. 없으면 만든다 */
async function gDir(P){var f=await gRoot();for(var n of P)f=await gFolder(pcName(n),f);return f}
async function gRoot(){var k='gg:root';if(GFOLD[k])return GFOLD[k];if(GFP[k])return GFP[k];return GFP[k]=(async function(){try{var m=(await gdTag())[0];
  if(!m){m=(await gdOld())[0];if(m)await gdPatch(m.id,{appProperties:{gg:'root'}})}
  if(!m)m=await gApi(GD_U+'?fields=id,name',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:GD_NEW,mimeType:GD_T,parents:['root'],appProperties:{gg:'root'}})});
  return GFOLD[k]=m.id}finally{delete GFP[k]}})()}
/* 큰 폴더와 같은 일을 하던 다른 폴더들 */
async function gdDup(id){var s={};s[id]=1;return (await gdTag()).concat(await gdOld()).filter(function(f){if(s[f.id])return false;return s[f.id]=1})}
function gdNo(e){return /드라이브 403/.test(e.message)&&!/rate ?limit|quota/i.test(e.message)}
/* 옮긴 뒤 빈 폴더만 휴지통으로. 앱이 만들지 않은 파일(드라이브에서 직접 넣은 것)이 든 폴더는 구글이 막으므로(403) 그대로 두고 적어 둔다 */
async function gdRm(id,name,P){if((await gdIn(id)).length)return false;try{await gdPatch(id,{trashed:true});P.rm++;for(var k in GFOLD)if(GFOLD[k]===id)delete GFOLD[k];return true}catch(e){if(!gdNo(e))throw e;P.left.push({id:id,name:name});return false}}
/* from 안의 것을 to로 옮긴다: 같은 이름 폴더끼리는 속을 합치고, 파일은 그대로 옮긴다(지우지 않음) */
async function gdMerge(from,to,P,name){var A=await gdIn(from),B=await gdDirs(to),go='&addParents='+to+'&removeParents='+from;
  for(var a of A){if(!syncOn())throw new Error('구글 연결이 끊겼어요. 다시 누르면 이어서 해요.');var d=a.mimeType===GD_T,b=d?B.filter(function(x){return x.name===a.name})[0]:null;
    if(!b)try{await gdPatch(a.id,{},go);if(d)B.push(a);P.mv++;P.say();continue}catch(e){if(!gdNo(e))throw e;if(!d){P.left.push(a);continue}b={id:await gFolder(a.name,to)};B.push({id:b.id,name:a.name})}
    await gdMerge(a.id,b.id,P,a.name)}
  await gdRm(from,name||'',P)}
/* 하나씩 옮기고(gMove) 비게 된 폴더를 위로 올라가며 치운다 */
async function gdEmpty(){var L=Object.keys(GDE);if(!L.length)return;GDE={};var P=gdP(),root=await gRoot();for(var id of L)for(var i=0;i<6&&id&&id!==root;i++){var m=await gApi(GD_U+'/'+id+'?fields=id,name,parents,trashed');if(m.trashed||/^VOLT /.test(m.name)||!(await gdRm(id,m.name,P)))break;id=(m.parents||[])[0]}}
/* 폴더 a(지금 from 안)를 새 자리 T(이름들)로 — 그 자리에 아직 없으면 폴더째, 있으면 속만 합친다 */
async function gdInto(a,from,T,P){var nm=pcName(T[T.length-1]),up=await gDir(T.slice(0,-1)),t=(await gdList("mimeType='"+GD_T+"' and name='"+nm.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"' and '"+up+"' in parents"))[0];P.at=T.join(' › ');P.say();
  if(t){if(t.id!==a.id)await gdMerge(a.id,t.id,P,a.name);return}
  try{await gdPatch(a.id,{name:nm},up===from?'':'&addParents='+up+'&removeParents='+from);GFOLD[up+'/'+nm]=a.id;P.mv++}catch(e){if(!gdNo(e))throw e;await gdMerge(a.id,await gFolder(nm,up),P,a.name)}}
/* 한 폴더 안에 같은 이름 폴더가 여럿이면 가장 먼저 만든 것으로 */
async function gdTidy(id,d,P){var L=await gdDirs(id),by={};for(var f of L){if(by[f.name])await gdMerge(f.id,by[f.name],P,f.name);else by[f.name]=f.id}if(d>0)for(var n in by)if(!/^VOLT /.test(n)){P.at=n;P.say();await gdTidy(by[n],d-1,P)}}

/* ---- 옛 모양(12.8까지: 사업/전기공사/공사감독/3. 시공·검측) → 새 모양(FP — 260) ---- */
function fpOld(p){return [fpBiz(p),(p.trade||'전기')+'공사']}
function fpOldDoc(p,d){var c=conStep(stepOfDoc(d));return fpOld(p).concat(c?[c.g.t,(c.i+1)+'. '+c.s.t]:['기타'])}
/* 옛 폴더 자리 → 새 폴더 자리. 옛 모양이 아니거나 앱에 없는 사업이면 null */
function fpNew(P){var m=/^(.+)공사$/.exec(P[1]||''),t=m?m[1]:'',i=m?2:1,s=P[i],x=P[i+1],J=S.projs||[],z=P.slice(i+2);if(!s)return null;
  var p=J.filter(function(q){return fpBiz(q)===P[0]&&(!t||(q.trade||'전기')===t)})[0]||J.filter(function(q){return q.name===P[0]})[0];
  if(s==='공사감독'&&x==='현장사진')return (p?fpath(p,'ph'):[P[0],FP.ph]).concat(z);if(!p)return null;
  if(s==='도면검토'||s==='기타')return fpath(p,s==='기타'?'etc':'rev').concat(P.slice(i+1));
  var g=CON.filter(function(q){return q.t===s})[0];if(!g||!x)return null;var n=x.replace(/^\d+\.\s*/,''),st=g.steps.filter(function(q){return q.t===n})[0];return (st?fpStep(p,st.id):fpath(p,g.id,n)).concat(z)}
/* 드라이브에 올린 것 전부와 있어야 할 자리 — gp는 지금 놓인 자리 */
function gpItems(){var L=[];(S.projs||[]).forEach(function(p){docsOf(p).forEach(function(d){if(d.gid)L.push({o:d,w:fpKey(docPath(p,d)),was:function(){return fpNew(fpOldDoc(p,d))}})});(p.revs||[]).forEach(function(r){var w=fpKey(revPath(p,r));revFiles(r).forEach(function(f){if(f.gid)L.push({o:f,w:w})})})});
  (S.photos||[]).forEach(function(m){if(m.gid)L.push({o:m,w:fpKey(phPath(m)),ph:1})});return L}
function gpOldAt(g){return !g||/^[^\/]+\/(?!\d\. )[^\/]+공사\//.test(g)}
/* 옛 모양 폴더를 폴더째 옮긴다(앱이 모르는 파일도 같이 간다) */
async function gdSplit(P){var root=await gRoot(),J=S.projs||[];
  for(var b of await gdDirs(root)){if(/^VOLT /.test(b.name))continue;var p=J.filter(function(q){return fpBiz(q)===b.name})[0]||J.filter(function(q){return q.name===b.name})[0],hit=0;
    var stage=async function(s,from,H){var one=/^(도면검토|기타)$/.test(s.name)?fpNew(H):null;if(one){await gdInto(s,from,one,P);hit++;return}if(!CON.some(function(g){return g.t===s.name}))return;
      for(var x of await gdDirs(s.id)){var T=fpNew(H.concat([x.name]));if(T){await gdInto(x,s.id,T,P);hit++}}await gdRm(s.id,s.name,P)};
    for(var k of await gdDirs(b.id)){if(/^\d\. /.test(k.name))continue;if(/^.+공사$/.test(k.name)){for(var s of await gdDirs(k.id))await stage(s,k.id,[b.name,k.name,s.name]);await gdRm(k.id,k.name,P)}else await stage(k,b.id,[b.name].concat(p?[fpOld(p)[1]]:[],[k.name]))}
    if(hit&&p&&fpBiz(p)!==b.name)await gdRm(b.id,b.name,P)}
  var ch=false;gpItems().forEach(function(x){if(!gpOldAt(x.o.gp))return;var w=x.was&&x.was();x.o.gp=w?fpKey(w):x.w;ch=true;if(x.ph)PHDB.meta0(x.o)});if(ch){await PDB.save(S.projs);syDirty()}}
/* 같은 자리에 있던 것이 모두 한 곳으로 가면 폴더째(사진 날짜 폴더 등). 흩어지는 것은 올릴 때 하나씩(gMove) */
async function gpSettle(P){var by={},ch=false;gpItems().forEach(function(x){(by[x.o.gp]=by[x.o.gp]||[]).push(x)});
  for(var g in by){var A=by[g],w=A[0].w;if(w===g||A.length<3||w.indexOf(g+'/')===0||A.some(function(x){return x.w!==w}))continue;
    var N=g.split('/'),f=await gRoot(),up='';for(var n of N){up=f;f=f&&await gFind(n,f)}if(!f)continue;await gdInto({id:f,name:N[N.length-1]},up,w.split('/'),P);A.forEach(function(x){x.o.gp=w;if(x.ph)PHDB.meta0(x.o)});ch=true}
  if(ch){await PDB.save(S.projs);syDirty()}}
function gdP(say){var P={mv:0,rm:0,at:'',left:[],say:function(){if(say)say(P)}};return P}
/* 합치기 전부: 나뉜 큰 폴더 → 옛 동기화 폴더 → 같은 이름 폴더 → 옛 모양 나누기 */
async function gdAll(P,deep){var id=await gRoot();for(var f of await gdDup(id)){var n0=P.left.length;await gdMerge(f.id,id,P,f.name);if(P.left.length>n0&&P.left[P.left.length-1].id===f.id)await gdPatch(f.id,{name:f.name+' (옮기고 남음)',appProperties:{gg:'left'}}).catch(function(){})}
  for(var v of await gdDirs(id))if(v.name==='VOLT 동기화 (옛것)')await gdMerge(v.id,await gFolder('VOLT 동기화',id),P,v.name);
  await gdTidy(id,deep?6:0,P);await gdSplit(P);GFOLD={};GDUP={};return P}
async function gdJoin(say){var P=gdP(say);for(var i=0;i<60&&(CLOUD.busy||syncing);i++)await new Promise(function(r){setTimeout(r,500)});await gdAll(P,true);await gpSettle(P);ls('ed-gdck',Date.now());return P}
/* 저절로: 옛 모양에 놓인 것이 있거나, 겹친 폴더를 만났거나, 하루가 지났으면(맨 바깥만 봄) */
async function gdAuto(){if(!syncOn()||gdAuto.b)return;gdAuto.b=1;try{await gdAuto0()}finally{gdAuto.b=0}}
async function gdAuto0(){var P=gdP(function(x){CLOUD.step='드라이브 폴더 나누기'+(x.at?' — '+x.at:'')}),old=gpItems().some(function(x){return gpOldAt(x.o.gp)}),dup=Object.keys(GDUP);
  if(old||Date.now()-(+ls('ed-gdck')||0)>864e5){await gdAll(P);ls('ed-gdck',Date.now())}else for(var d of dup){var to=GDUP[d];delete GDUP[d];if(to!==d)await gdMerge(d,to,P,'')}
  await gpSettle(P);if(old&&P.mv)snack('드라이브를 학교마다 설계·계약서·공사·준공으로 나눴어요','보기',gdSheet)}
var GD_HOW=[['1. 설계','용역비·과업지시서·품의·납품'],['2. 도면검토','초안·1차… 차수마다'],['3. 발주','발주내역서·관급자재·품의·입찰'],['4. 계약서','설계·공사·변경 계약서, 산출내역서, 보증서'],['5. 공사','착공·자재·검측·실정보고·설계변경·출장보고·기성'],['6. 현장사진','날짜마다'],['7. 준공','준공계·검사·정산·지출'],['8. 하자','하자보증서·인수인계']];
function gdSheet(){if(!syncOn()){toast('구글 드라이브를 먼저 연결해 주세요.');stSheet('gd');return}var ov=budSheet('<div class="es-head"><div><b>드라이브 폴더</b><div class="mini">학교(사업)마다 아래처럼 저절로 나눠 담아요</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div id="gdB"><div class="mini"><i class="spin"></i> 보는 중…</div></div>'),left=gdSheet.left||[];gdSheet.left=[];
  (async function(){var id=await gRoot(),m=await gApi(GD_U+'/'+id+'?fields=id,name'),D=await gdDup(id),b=ov.querySelector('#gdB');if(!b)return;var lk=function(x){return 'https://drive.google.com/drive/folders/'+esc(x)};
    b.innerHTML=(D.length?'<div class="v7-note bw-n"><b>앱 폴더가 '+(D.length+1)+'개로 나뉘어 있어요</b><br>하나로 옮겨 모으고, 다 빈 폴더만 드라이브 휴지통에 넣어요(30일 안에 되살릴 수 있어요).</div>':'')+
      (left.length?'<div class="v7-note bw-n"><b>그대로 둔 폴더 '+left.length+'개</b><br>앱이 만들지 않은 파일이 들어 있거나 구글이 지우지 못하게 한 폴더예요. 열어 보고 필요 없으면 드라이브에서 지우세요.<br>'+left.map(function(f){return '<a href="'+lk(f.id)+'" target="_blank" rel="noopener">'+esc(f.name||'폴더 열기')+'</a>'}).join(' · ')+'</div>':'')+
      '<div class="g3 mk-act"><button type="button" class="'+(D.length?'primary':'')+'" id="gdJ">'+(D.length?'하나로 합치기':'지금 정리')+'</button><a class="btn" href="'+lk(id)+'" target="_blank" rel="noopener">드라이브에서 보기</a></div><div class="mini" id="gdS"></div>'+
      '<div class="gd-t">'+GD_HOW.map(function(x){return '<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join('')+'</div>'+
      '<div class="es-sec"><h4>폴더 이름</h4><div class="gd-n"><input type="text" id="gdN" value="'+esc(m.name)+'" maxlength="60"><button type="button" class="v7-btn" id="gdR">바꾸기</button></div>'+(m.name!==GD_NEW?'<button type="button" class="chip" id="gdC">'+GD_NEW+'</button>':'')+'<p class="mini">이름을 바꿔도 폰·PC가 그대로 이어져요. 안에 있는 ‘VOLT 동기화’는 기기끼리 맞추는 폴더라 그대로 두세요.</p></div>';
    var s=ov.querySelector('#gdS'),j=ov.querySelector('#gdJ');j.addEventListener('click',function(){busyBtn(j,gdJoin(function(P){s.textContent='옮기는 중… '+P.mv+'개'+(P.at?' · '+P.at:'')}).then(function(P){toast(P.mv||P.rm?'정리했어요 — '+P.mv+'개를 옮기고 빈 폴더 '+P.rm+'개를 치웠어요.':'이미 정리돼 있어요.',4500);gdSheet.left=P.left;cloudSoon();if(ov.isConnected)gdSheet()}).catch(function(e){s.textContent='멈췄어요: '+gdErr(e)+' 다시 누르면 이어서 해요.'}))});
    var rn=function(v){v=v.trim().replace(/[\\\/]/g,' ');if(!v||v===m.name)return;busyBtn(ov.querySelector('#gdR'),gdPatch(id,{name:v}).then(function(){toast('폴더 이름을 ‘'+v+'’'+edJ(v,'으로','로')+' 바꿨어요.');if(ov.isConnected)gdSheet()}).catch(function(e){toast('이름을 바꾸지 못했어요: '+gdErr(e),5000)}))};ov.querySelector('#gdR').addEventListener('click',function(){rn(ov.querySelector('#gdN').value)});var c=ov.querySelector('#gdC');if(c)c.addEventListener('click',function(){rn(GD_NEW)})})().catch(function(e){var b=ov.querySelector('#gdB');if(b)b.innerHTML='<div class="mini">드라이브를 읽지 못했어요: '+esc(gdErr(e))+'</div>'})}
/* 구글 오류를 사람 말로 */
function gdErr(e){var t=String(e&&e.message||e),c=(t.match(/드라이브 (\d+)/)||[])[1];return c==='401'?'구글 연결이 끊겼어요.':c==='403'?(/rate|quota/i.test(t)?'구글이 잠깐 쉬라고 해요(너무 빨라서).':'구글이 막은 폴더가 있어요(앱이 만들지 않은 파일이 들어 있음).'):c==='404'?'그 폴더가 드라이브에 없어요.':/^5/.test(c||'')?'구글 서버가 잠깐 안 돼요.':/Failed to fetch|NetworkError/.test(t)?'인터넷이 끊겼어요.':t.slice(0,80)}
