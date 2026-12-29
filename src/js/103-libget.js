/* 바깥 도구 받기(libGet): jsdelivr에서 받아 지문(sha256)이 같을 때만 쓴다. 서비스워커가 기기에 둔다(libs-v1) → 다음부터는 인터넷 없이. f=[주소, 지문], say(받은 비율 0~1, 받은 바이트) */
var LIBCDN='https://cdn.jsdelivr.net/npm/';
async function libGet(f,say){var r=await fetch(LIBCDN+f[0]);if(!r.ok)throw new Error('도구를 받지 못했어요('+r.status+')');var b,n=+r.headers.get('content-length')||0;if(say&&r.body&&r.body.getReader){var rd=r.body.getReader(),A=[],g=0,s;while(!(s=await rd.read()).done){A.push(s.value);g+=s.value.length;say(n>g?g/n:0,g)}b=await new Blob(A).arrayBuffer()}else b=await r.arrayBuffer();
  var h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),function(x){return x.toString(16).padStart(2,'0')}).join('');if(h!==f[1]){try{var c=await caches.open('libs-v1');await c.delete(LIBCDN+f[0])}catch(e){}throw new Error('받은 도구 파일이 이상해서 쓰지 않았어요')}return b}
function libUrl(b){return URL.createObjectURL(new Blob([b],{type:'text/javascript'}))}
