/* ===== v12.4 드라이브 큰 폴더: 이름 바꾸기 · 나뉜 폴더 합치기 =====
   큰 폴더는 이름이 아니라 표(appProperties gg=root)로 찾는다 → 앱에서든 드라이브에서 직접이든 이름을 바꿔도 다른 기기가 그대로 찾는다.
   옛 이름은 '전기검토', 새로 만들 때는 '공감'. 안쪽 'VOLT 동기화'·'VOLT 백업'은 옛 자료와 이어지게 그대로 둔다 */
var GD_U='https://www.googleapis.com/drive/v3/files',GD_T='application/vnd.google-apps.folder',GD_OLD='전기검토',GD_NEW='공감';
function gdPatch(id,b,q){return gApi(GD_U+'/'+id+'?fields=id,name,parents'+(q||''),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{})})}
async function gdList(q){var L=[],t='';do{var r=await gApi(GD_U+'?orderBy=createdTime&pageSize=1000&fields=nextPageToken,files(id,name,mimeType,createdTime)&q='+encodeURIComponent('trashed=false and '+q)+(t?'&pageToken='+encodeURIComponent(t):''));L=L.concat(r.files||[]);t=r.nextPageToken}while(t);return L}
function gdTag(){return gdList("mimeType='"+GD_T+"' and appProperties has { key='gg' and value='root' }")}
function gdOld(){return gdList("mimeType='"+GD_T+"' and name='"+GD_OLD+"' and 'root' in parents")}
async function gRoot(){var k='gg:root';if(GFOLD[k])return GFOLD[k];if(GFP[k])return GFP[k];return GFP[k]=(async function(){try{var m=(await gdTag())[0];
  if(!m){m=(await gdOld())[0];if(m)await gdPatch(m.id,{appProperties:{gg:'root'}})}
  if(!m)m=await gApi(GD_U+'?fields=id,name',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:GD_NEW,mimeType:GD_T,parents:['root'],appProperties:{gg:'root'}})});
  return GFOLD[k]=m.id}finally{delete GFP[k]}})()}
/* 큰 폴더와 같은 일을 하던 다른 폴더들 */
async function gdDup(id){var s={};s[id]=1;return (await gdTag()).concat(await gdOld()).filter(function(f){if(s[f.id])return false;return s[f.id]=1})}
/* from 안의 것을 to로 옮긴다: 같은 이름 폴더끼리는 속을 합치고, 파일은 그대로 옮긴다(지우지 않음). 다 비면 빈 폴더만 휴지통으로 */
async function gdMerge(from,to,P){var A=await gdList("'"+from+"' in parents"),B=await gdList("'"+to+"' in parents and mimeType='"+GD_T+"'"),go='&addParents='+to+'&removeParents='+from;
  for(var a of A){if(!syncOn())throw new Error('구글 연결이 끊겼어요. 다시 누르면 이어서 해요.');var b=a.mimeType===GD_T?B.filter(function(x){return x.name===a.name})[0]:null;
    if(b&&a.name==='VOLT 동기화')await gdPatch(a.id,{name:'VOLT 동기화 (옛것)'},go);/* 동기화 파일은 섞지 않는다 */else if(b){await gdMerge(a.id,b.id,P);continue}else{await gdPatch(a.id,{},go);if(a.mimeType===GD_T)B.push(a)}P.mv++;P.say()}
  if(!(await gdList("'"+from+"' in parents")).length){await gdPatch(from,{trashed:true});P.rm++}}
/* 한 폴더 안에 같은 이름 폴더가 여럿이면 가장 먼저 만든 것으로 */
async function gdTidy(id,d,P){var L=await gdList("'"+id+"' in parents and mimeType='"+GD_T+"'"),by={};for(var f of L){if(by[f.name]&&!/^VOLT /.test(f.name))await gdMerge(f.id,by[f.name],P);else if(!by[f.name])by[f.name]=f.id}if(d>0)for(var n in by)if(!/^VOLT /.test(n)){P.at=n;P.say();await gdTidy(by[n],d-1,P)}}
async function gdJoin(say){var P={mv:0,rm:0,at:'',say:function(){if(say)say(P)}},id=await gRoot();for(var i=0;i<60&&(CLOUD.busy||syncing);i++)await new Promise(function(r){setTimeout(r,500)});for(var f of await gdDup(id))await gdMerge(f.id,id,P);await gdTidy(id,6,P);GFOLD={};return P}
function gdSheet(){if(!syncOn()){toast('구글 드라이브를 먼저 연결해 주세요.');stSheet('gd');return}var ov=budSheet('<div class="es-head"><div><b>드라이브 폴더</b><div class="mini">사진·서류·도면이 이 폴더 안에 사업별로 들어가요</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div id="gdB"><div class="mini"><i class="spin"></i> 보는 중…</div></div>');
  (async function(){var id=await gRoot(),m=await gApi(GD_U+'/'+id+'?fields=id,name'),D=await gdDup(id),b=ov.querySelector('#gdB');if(!b)return;
    b.innerHTML=(D.length?'<div class="v7-note bw-n"><b>앱 폴더가 '+(D.length+1)+'개로 나뉘어 있어요</b><br>하나로 옮겨 모으고, 다 빈 폴더만 드라이브 휴지통에 넣어요(30일 안에 되살릴 수 있어요).</div>':'')+'<div class="g3 mk-act"><button type="button" class="'+(D.length?'primary':'')+'" id="gdJ">'+(D.length?'하나로 합치기':'겹친 폴더 정리')+'</button><a class="btn" href="https://drive.google.com/drive/folders/'+esc(id)+'" target="_blank" rel="noopener">드라이브에서 보기</a></div><div class="mini" id="gdS"></div><div class="es-sec"><h4>폴더 이름</h4><div class="gd-n"><input type="text" id="gdN" value="'+esc(m.name)+'" maxlength="60"><button type="button" class="v7-btn" id="gdR">바꾸기</button></div>'+(m.name!==GD_NEW?'<button type="button" class="chip" id="gdC">'+GD_NEW+'</button>':'')+'<p class="mini">이름을 바꿔도 폰·PC가 그대로 이어져요. 안에 있는 ‘VOLT 동기화’는 기기끼리 맞추는 폴더라 그대로 두세요.</p></div>';
    var s=ov.querySelector('#gdS'),j=ov.querySelector('#gdJ');j.addEventListener('click',function(){busyBtn(j,gdJoin(function(P){s.textContent='옮기는 중… '+P.mv+'개'+(P.at?' · '+P.at:'')}).then(function(P){toast(P.mv||P.rm?'정리했어요 — '+P.mv+'개를 옮기고 빈 폴더 '+P.rm+'개를 치웠어요.':'겹친 폴더가 없어요.',4500);ls('ed-gdck',Date.now());if(ov.isConnected)gdSheet()}).catch(function(e){s.textContent='멈췄어요: '+e.message+' 다시 누르면 이어서 해요.'}))});
    var rn=function(v){v=v.trim().replace(/[\\\/]/g,' ');if(!v||v===m.name)return;busyBtn(ov.querySelector('#gdR'),gdPatch(id,{name:v}).then(function(){toast('폴더 이름을 ‘'+v+'’'+edJ(v,'으로','로')+' 바꿨어요.');if(ov.isConnected)gdSheet()}).catch(function(e){toast('이름을 바꾸지 못했어요: '+e.message,5000)}))};ov.querySelector('#gdR').addEventListener('click',function(){rn(ov.querySelector('#gdN').value)});var c=ov.querySelector('#gdC');if(c)c.addEventListener('click',function(){rn(GD_NEW)})})().catch(function(e){var b=ov.querySelector('#gdB');if(b)b.innerHTML='<div class="mini">드라이브를 읽지 못했어요: '+esc(e.message)+'</div>'})}
/* 나뉜 폴더가 있으면 한 주에 한 번만 알려 준다 */
async function gdCheck(){if(!syncOn()||Date.now()-(+ls('ed-gdck')||0)<6048e5)return;ls('ed-gdck',Date.now());try{if((await gdDup(await gRoot())).length)snack('드라이브에 앱 폴더가 나뉘어 있어요','합치기',gdSheet)}catch(e){}}
