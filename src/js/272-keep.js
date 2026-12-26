/* ===== v12.15 구글 연결 끊기지 않게(gr*) — 기기마다 한 번 로그인하면 1시간 열쇠를 앱이 알아서 새로 받는다 =====
   서버가 없어서 '클라이언트 보안 비밀번호'를 사용자가 자기 기기에 넣고(ed-gtoksec), 로그인 때 받은 오래가는 열쇠(ed-gtokrf {r 열쇠, s 권한들, c 클라이언트 ID, at, x 끝나는 때})로 브라우저가 구글에 바로 새 열쇠를 받는다.
   둘 다 이 기기에만 둔다: 이름이 ed-gtok…이라 BK_SECRET에 걸려 백업·동기화에 안 들어간다. 비밀번호를 안 넣은 기기는 예전 방식(1시간)으로 그대로.
   드라이브·캘린더·메일 열쇠를 한꺼번에 새로 받는다(grTake). 묻지 않고 창을 띄우지 않는다 */
var GR_URL='https://oauth2.googleapis.com/token',GR_DRV='https://www.googleapis.com/auth/drive.file',GRK={p:null,no:0,why:''};
function grSec(){return ls('ed-gtoksec')||''}
function grRf(){try{var o=JSON.parse(ls('ed-gtokrf')||'null');return o&&o.r&&o.c===gcid()?o:null}catch(e){return null}}
function grOn(){return !!(grSec()&&grRf())}
function grHas(sc){var o=grRf();return !!(grSec()&&o&&(' '+o.s+' ').indexOf(' '+sc+' ')>=0)}
/* 지금 쓰는 기능에 필요한 권한 */
function grScopes(more){var L=[GR_DRV],o=grRf();if(gcLS().on)L.push(GC_SCOPE);if(ls('ed-gmok'))L.push(GM_SCOPE);if(more)L.push(more);if(o)[GC_SCOPE,GM_SCOPE].forEach(function(s){if((' '+o.s+' ').indexOf(' '+s+' ')>=0)L.push(s)});return L.filter(function(s,i){return L.indexOf(s)===i})}
async function grPost(q){var r,j;try{r=await fetch(GR_URL,{method:'POST',body:new URLSearchParams(q)})}catch(e){throw Object.assign(new Error('구글에 연결하지 못했어요. 인터넷을 확인해 주세요.'),{g:'net'})}
  j=await r.json().catch(function(){return {}});if(r.ok&&j.access_token)return j;throw Object.assign(new Error(j.error_description||j.error||'구글 '+r.status),{g:r.status>=500||r.status===429?'net':j.error||'bad'})}
/* 받은 열쇠를 드라이브·캘린더·메일에 나눠 둔다 */
function grTake(r){var o=grRf(),s=String(r.scope||(o&&o.s)||''),has=function(x){return (' '+s+' ').indexOf(' '+x+' ')>=0},k={t:r.access_token,exp:Date.now()+((r.expires_in||3600)-60)*1000};if(r.refresh_token)ls('ed-gtokrf',JSON.stringify({r:r.refresh_token,s:s,c:gcid(),at:Date.now(),x:r.refresh_token_expires_in?Date.now()+r.refresh_token_expires_in*1000:0}));
  if(has(GR_DRV)){S.gtok=k;gtokSave();ls('ed-gtokwait',null)}if(has(GC_SCOPE)&&gcLS().on){var was=gcOn();S.gctok=k;gcTokSave();if(!was)setTimeout(function(){gcPush(false)},3000)}if(has(GM_SCOPE)){S.gmtok=k;ls('ed-gtokgm',JSON.stringify(k))}GRK.why='';syDot();return s}
/* 조용히 새 열쇠 받기 → 됐는지. 인터넷이 없으면 열쇠는 두고 30초 뒤 다시 */
function grTok(){if(GRK.p)return GRK.p;var o=grRf();if(!grOn()||Date.now()<GRK.no)return Promise.resolve(false);GRK.no=Date.now()+30000;
  return GRK.p=grPost({client_id:o.c,client_secret:grSec(),refresh_token:o.r,grant_type:'refresh_token'}).then(function(r){var off=!syncOn();grTake(r);if(off&&syncOn()&&!CLOUD.busy)cloudSync();return true}).catch(function(e){if(e.g!=='net'){/* 열쇠가 끝났거나(테스트 상태 7일·연결 끊음) 비밀번호가 바뀜 */var now=grRf();if(now&&now.r===o.r){ls('ed-gtokrf',null);if(/client/.test(e.g))ls('ed-gtoksec',null)}GRK.why=/client/.test(e.g)?'보안 비밀번호가 바뀌었어요. 다시 넣어 주세요.':o.x||Date.now()-o.at<8*864e5?'구글 앱 상태가 ‘테스트’면 7일마다 끊겨요. ‘프로덕션’으로 바꿔 주세요.':'구글에서 연결이 끊겼어요. 한 번 다시 로그인해 주세요.'}syDot();return false}).finally(function(){GRK.p=null})}
/* 로그인 창 → 오래가는 열쇠. 손가락으로 누른 자리에서 불러야 창이 막히지 않는다 */
function grAsk(more,sec){sec=sec||grSec();return new Promise(function(ok,no){var st=Math.random().toString(36).slice(2),h=ls('ed-gtokmail'),c={client_id:gcid(),scope:grScopes(more).join(' '),ux_mode:'popup',state:st,callback:async function(r){if(r.error||!r.code){no(new Error('구글 연결을 마치지 못했어요: '+(r.error||'')));return}if(r.state&&r.state!==st){no(new Error('로그인 응답이 이 창의 것이 아니에요. 다시 눌러 주세요.'));return}
      var q={client_id:gcid(),client_secret:sec,code:r.code,grant_type:'authorization_code',redirect_uri:location.origin},j;try{try{j=await grPost(q)}catch(e){if(e.g!=='redirect_uri_mismatch')throw e;q.redirect_uri='postmessage';j=await grPost(q)}
        if(j.refresh_token)ls('ed-gtoksec',sec);var s=grTake(j);if((' '+s+' ').indexOf(' '+GR_DRV+' ')<0)throw new Error('권한 창에서 ‘Google Drive’에 체크해 주세요.');if(!grOn())throw Object.assign(new Error('이번 연결은 됐지만 오래가는 열쇠를 못 받았어요. 구글 계정의 ‘연결된 앱’에서 공감을 지운 뒤 다시 눌러 주세요.'),{g:'norf'});ok(s)}
      catch(e){no(/invalid_client|unauthorized_client/.test(e.g||'')?Object.assign(new Error('보안 비밀번호가 맞지 않아요. 같은 클라이언트의 것인지 보고 다시 붙여 넣어 주세요.'),{g:'sec'}):e)}},
    error_callback:function(e){no(new Error(e&&e.type==='popup_failed_to_open'?'구글 창이 막혔어요 — 주소창의 팝업 차단을 풀어 주세요.':'구글 연결 창을 닫았어요.'))}};if(h)c.login_hint=h;google.accounts.oauth2.initCodeClient(c).requestCode()})}
/* 권한 하나(캘린더·메일)를 쓰기 전에: 있으면 조용히, 없으면 창 */
async function grNeed(sc){if(grHas(sc)){GRK.no=0;if(await grTok())return true}await loadGis();var s=await grAsk(sc);return (' '+s+' ').indexOf(' '+sc+' ')>=0}
/* ---- 안내 창 ---- */
function grSheet(done){if(!gcid()){stSheet('gd');return}loadGis().catch(function(){});var on=grOn(),o=grRf(),L=function(u,t){return '<a class="v7-btn s" href="https://console.cloud.google.com/auth/'+u+'" target="_blank" rel="noopener">'+t+'</a>'};
  var ov=gmLayer('<div class="es-head"><div><b>구글 연결 끊기지 않게</b><div class="mini">기기마다 한 번만 해 두면 계속 이어져요</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+(on?'<div class="v7-note">이 기기는 계속 이어져요.'+(o.x?' 다만 구글 앱 상태가 ‘테스트’라 '+ymdOf(o.x)+'쯤 끊겨요. 아래 1번을 하고 다시 로그인해 주세요.':'')+'</div>':GRK.why?'<div class="v7-note bw-n">'+esc(GRK.why)+'</div>':'')+
    '<ol class="st-f st-ol"><li>'+L('audience','대상 열기')+'<br><small>게시 상태가 ‘테스트’면 <b>앱 게시</b>를 눌러 ‘프로덕션’으로. 처음 한 번만 하면 돼요.</small></li><li>'+L('clients','클라이언트 열기')+'<br><small>공감에 쓰는 웹 클라이언트를 누르고 <b>보안 비밀번호 추가</b>(Add secret) → 나온 것을 복사. 구글은 만들 때 한 번만 보여 줘요. 다른 기기에 이미 넣었다면 그 기기의 이 창에서 ‘비밀번호 복사’를 써도 돼요.</small></li><li><label>보안 비밀번호<input type="password" id="grS" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="GOCSPX-…" value="'+esc(grSec())+'"></label></li></ol>'+
    '<div class="g3 mk-act"><button type="button" class="primary" id="grGo">'+(on?'다시 로그인':'저장하고 로그인')+'</button>'+(grSec()?'<button type="button" id="grCp">비밀번호 복사</button><button type="button" id="grX">이 기기에서 지우기</button>':'')+'</div><div class="mini" style="margin-top:10px">‘확인되지 않은 앱’이 나오면 <b>고급 › 이동</b>을 누르세요. 비밀번호와 열쇠는 이 기기에만 두고 백업·동기화에 넣지 않아요. 기기를 잃어버리면 <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener">구글 계정 › 연결된 앱</a>에서 공감을 끊으세요.</div>');
  var q=function(i){return ov.querySelector('#'+i)};q('grGo').addEventListener('click',function(){var v=q('grS').value.trim(),b=q('grGo');if(!/^[\w-]{20,80}$/.test(v)){toast(/googleusercontent/.test(v)?'그건 클라이언트 ID예요. 그 옆의 보안 비밀번호를 넣어 주세요.':'보안 비밀번호를 붙여 넣어 주세요. 보통 GOCSPX-로 시작해요.',4500);return}
    var go=function(){return grAsk('',v).then(function(){ov.gmX();toast('됐어요. 이제 이 기기는 1시간이 지나도 안 끊겨요.',4500);if(!ls('ed-gtokmail'))syMail();if(!CLOUD.busy)cloudSync({loud:true});if(done)done()}).catch(function(e){toast(e.message,7000)})};busyBtn(b,window.google&&google.accounts?go():loadGis().then(go).catch(function(e){toast(e.message,5000)}))});
  if(q('grCp'))q('grCp').addEventListener('click',function(){clipCopy(grSec());toast('복사했어요. 다른 기기에 넣은 뒤에는 메모에서 지워 주세요.',4000)});
  if(q('grX'))q('grX').addEventListener('click',function(){ls('ed-gtoksec',null);ls('ed-gtokrf',null);ov.gmX();syDot();toast('이 기기에서 지웠어요. 다시 1시간마다 이어야 해요.',4000);if(done)done()})}
function ymdOf(t){var d=new Date(t);return (d.getMonth()+1)+'월 '+d.getDate()+'일'}
