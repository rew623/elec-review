/* ===================== v11 내역 자동 검산(QX) — 일위대가·품셈 인공·노임·집계·원가 요율·1식·단가 겹침까지, 금액이 큰 것부터 ===================== */
/* 품셈 표(PQT): 2026 전기부문 표준품셈 + 2026 건설공사 표준품셈 기계설비(소방설비)에서 옮긴 숫자. 표에 없는 절은 원문 글자에서 숫자를 찾아 맞춘다(qxPumText) */
var PQT={
 '5-1':{hap:[[14,.04],[16,.05],[22,.06],[28,.08],[36,.10],[42,.13],[54,.19],[70,.28],[82,.37],[92,.45],[104,.46],[125,.51]],
  hu:[[16,.08],[22,.11],[28,.14],[36,.20],[42,.25],[54,.34],[70,.44],[82,.54],[92,.60],[104,.71]],
  ga:[[16,.044],[22,.059],[28,.072],[36,.087],[42,.104],[54,.136],[70,.156],[82,.176],[92,.196],[104,.216]],
  e:[[19,.05],[25,.06],[31,.08],[39,.10],[51,.13],[63,.19],[75,.28]]},
 '5-4':[[100,.04,.17],[250,.22,.55],[400,.35,.66],[700,.66,.95],[1000,.95,1.23],[1200,1.30,1.56],[1500,2.5,3],[2000,4.7,5.64]],
 '5-8':[[10000,.18,.13],[30000,.23,.16],[50000,.30,.20],[60000,.36,.25],[80000,.48,.34],[90000,.54,.38],[120000,.72,.50],[150000,.90,.63]],
 '5-10':[[6,.010],[16,.023],[38,.031],[50,.043],[60,.052],[70,.061],[100,.064],[120,.077],[150,.088],[200,.107],[250,.130],[300,.148],[325,.160],[400,.197]],
 '5-11':[[16,.023],[25,.030],[38,.036],[50,.043],[60,.049],[70,.057],[80,.060],[100,.071],[125,.084],[150,.097],[185,.108],[200,.117],[240,.136],[250,.142],[300,.159],[325,.172],[400,.205],[500,.240],[630,.285],[1000,.415]],
 '5-13':{sz:[2.5,4,6,8,10],c:{1:[.010,.011,.013,.014,.018],2:[.014,.016,.018,.020,.025],3:[.019,.022,.026,.029,.036],4:[.026,.029,.034,.039,.049],5:[.032,.034,.039,.044,.055],6:[.035,.038,.044,.050,.063],7:[.039,.042,.048,.054,.068],8:[.042,.046,.052,.058,.073],10:[.048,.052,.059,.067,.084],12:[.054,.058,.066],14:[.059,.064,.073],15:[.062,.067,.076],19:[.072,.078,.089],20:[.074,.08,.092],24:[.084,.09,.103],30:[.098],50:[.112]}},
 '4-31':[[16,.005,.012],[30,.006,.014],[50,.007,.018],[80,.009,.022],[100,.012,.036],[125,.016,.048],[150,.019,.062],[175,.023,.074],[200,.025,.082]],
 '4-34':[[6,4.62],[10,4.84],[16,5.28],[25,6.09],[35,6.58],[50,7.32],[70,8.46],[120,11.58],[185,15.33],[240,18.5],[300,21.55],[400,23],[500,24.83],[630,29.47],[800,34.94],[1000,41.38]],
 '4-36':[[16,.17,.22,.27],[25,.20,.27,.34],[35,.23,.29,.36],[50,.24,.32,.40],[70,.28,.37,.46],[95,.30,.41,.50],[120,.34,.46,.57],[185,.41,.55,.68],[240,.47,.62,.77],[300,.51,.68,.84]],
 '4-37':[[16,.27,.36,.45],[25,.33,.46,.56],[35,.36,.48,.60],[50,.40,.53,.67],[70,.47,.61,.76],[95,.50,.67,.84],[120,.57,.76,.95],[185,.68,.91,1.13],[240,.77,1.03,1.28],[300,.84,1.12,1.40]],
 '3-38':[[10,.006],[35,.007],[95,.008],[150,.011],[240,.014],[9999,.017]],
 '5-25-3':[[15,.117,.158,.155,null],[25,.138,.163,.182,null],[35,.163,.213,.208,.242],[45,.221,.249,null,.263],[55,.254,null,null,.306]],
 '5-18-1':{3:.59,4:.65,5:.71,6:.77,7:.83,8:.89,9:.95,10:1.01}};
/* 절마다 해설에 있는 비율(품에 곱해도 되는 것) — [배수, 뜻] */
var PQF={
 '5-1':[[.9,'교실 등 반복공정 90%'],[1.2,'노출·방폭 120%'],[1.1,'목조 110%'],[1.25,'철강조 노출 125%'],[1.3,'천장 속·조적 후 130%'],[.8,'CD관 80%'],[.7,'지중 매설 70%'],[.3,'철거 30%'],[.4,'재사용 철거 40%']],
 '5-3':[[.9,'반복공정 90%'],[1.2,'노출 120%'],[1.1,'목조 110%'],[1.25,'철강조 노출 125%'],[1.3,'천장 속·조적 후 130%'],[3,'방수·방폭 300%'],[.3,'철거 30%']],
 '5-8':[[1.2,'통풍·밀폐형/4 m 이상/협소 120%'],[.2,'커버·세퍼레이터 20%'],[1.4,'커버+세퍼레이터'],[.8,'OA 플로어 80%'],[.5,'철거 50%'],[.8,'재사용 철거 80%'],[1.3,'커버 해체·재설치 30% 가산']],
 '5-10':[[.8,'바닥 80%'],[1.5,'은폐 애자·바닥덕트 150%'],[2,'노출·천장 덕트 200%'],[1.3,'몰딩 130%'],[.3,'철거 30%'],[.9,'2열 동시 180%÷2'],[2.6/3,'3열 동시 260%÷3'],[.85,'4열 동시 340%÷4']],
 '5-11':[[.8,'직매 80%'],[.9,'2열 동시 180%÷2'],[2.6/3,'3열 동시 260%÷3'],[.85,'4열 동시 340%÷4'],[1.8,'2열 180%'],[2.6,'3열 260%'],[3.4,'4열 340%'],[1.2,'벨트지 120%'],[1.5,'가요성 금속피 150%'],[1.15,'8자설치·전압 115%'],[1.3,'22.9 kV 130%'],[.5,'철거 50%'],[.9,'재사용 철거 90%'],[1.9,'철거 후 재설치 190%(재사용 철거 90%+설치 100%)']],
 '5-13':[[.8,'직매 80%'],[1.2,'쉴드 120%'],[1.5,'가요성 금속피 150%'],[1.3,'가공 130%'],[.9,'2열 동시 180%÷2'],[2.6/3,'3열 동시 260%÷3'],[.85,'4열 동시 340%÷4'],[1.8,'2열 180%'],[2.6,'3열 260%'],[3.4,'4열 340%'],[.5,'철거 50%'],[.9,'재사용 철거 90%'],[1.15,'8자설치 115%'],[1.9,'철거 후 재설치 190%']],
 '4-31':[[1.5,'구내·가로등 50% 가산'],[.9,'2열 동시 180%÷2'],[2.6/3,'3열÷3'],[.85,'4열÷4'],[.7,'6열÷6'],[.625,'8열÷8'],[.5,'철거 50%'],[.8,'재사용 철거 80%']],
 '4-34':[[1.5,'구내·가로등 150%'],[1.1,'동심중성선·트러프 110%'],[1.3,'22.9 kV 30% 가산·가공 130%'],[.8,'직매 80%'],[1.8,'2선 동시 180%'],[2.6,'3선 260%'],[3.4,'4선 340%'],[.9,'2선 동시 180%÷2'],[2.6/3,'3선 동시 260%÷3'],[.85,'4선 동시 340%÷4'],[1.5,'가로등·보안등 50% 가산'],[.5,'철거 50%'],[1.25,'공동구 125%'],[1.15,'8자설치 115%']],
 '4-36':[[1.2,'구내 20% 가산·4C',1],[1.5,'Y·T 접속 150%'],[1.15,'공동구 115%'],[.7,'재사용 철거 70%']],
 '4-37':[[.3,'압착·동관단자만 30%'],[1.2,'구내 20% 가산·4C',1],[.7,'재사용 철거 70%']],
 '3-38':[[1.5,'랙·트레이·전선관으로 옥내 설치 150%',1],[.5,'철거 50%'],[1.3,'저감제·2매 30% 가산']],
 '5-23':[[1.2,'노출 120%'],[2,'방폭 200%'],[.3,'철거 30%'],[.5,'재사용 철거 50%'],[2,'2개'],[3,'3개'],[4,'4개'],[5,'5개'],[6,'6개']],
 '5-25-3':[[.9,'반복공정 90%'],[1.1,'루버·커버 110%'],[1.2,'보강대 20% 가산'],[1.5,'폴형 150%'],[2,'방폭 200%'],[.1,'램프만 10%'],[.3,'철거 30%'],[.5,'재사용 철거 50%']],
 '5-18-1':[[1.25,'메인 3P 125%'],[.5,'철거 50%'],[.8,'재사용 철거 80%']],
 '5-29':[[1.5,'천장·고하중 앵커 150%'],[2,'방폭 200%'],[1.2,'2장 겹침 20% 가산'],[.5,'원형 따기 50%']]};
PQF['5-4']=PQF['5-3'];PQF['5-5']=PQF['5-3'];
function pqGE(T,v,col){for(var i=0;i<T.length;i++)if(T[i][0]>=v-1e-9)return T[i][col||1];return null}
/* 이름·규격에서 숫자 뽑기 */
function pqMM(s){s=String(s);var m=s.match(/\b[EGC]\s*(\d{2,3})\b/)||s.match(/(\d{2,3})\s*(?:㎜|mm|C\b|￠|Φ|φ)/i)||s.match(/D\s*(\d{2,3})/)||s.match(/(\d{2,3})/);return m?+m[1]:null}
function pqCab(s){s=String(s);var m=s.match(/(\d{1,2})\s*C\s*[×xX*\-]?\s*([\d.]+)\s*(?:㎟|mm2|mm²|SQ|sq)?/)||s.match(/(\d{1,2})\s*[×xX]\s*([\d.]+)\s*㎟/);if(m)return {c:+m[1],a:+m[2]};var n=s.match(/([\d.]+)\s*㎟/);if(n)return {c:1,a:+n[1]};var d=s.match(/(1\.38|1\.78|2\.25|2\.76)\s*mm/);if(d)return {c:1,a:{'1.38':1.5,'1.78':2.5,'2.25':4,'2.76':6}[d[1]]};return null}
/* 전선관 갈래(나사없는·박강 / 금속제 가요 / 합성수지 / 후강)와 'n열 동시' */
function pqPipe(k,s){return /나사없는|박강|\bE\s*\d/.test(s)?'e':/1종금속|금속제?가요|가요전선관/.test(k)&&!/합성|CD/.test(k)?'ga':/합성수지|경질비닐|CD|HI|PVC|폴리에틸렌/i.test(k)?'hap':/강제|후강|아연도/.test(k)?'hu':''}
function pqRow(s,w){var q=s.match(/\((\d)열\)/)||s.match(/(\d)열/);if(q)w.push([{2:.9,3:2.6/3,4:.85}[+q[1]]||1,q[1]+'열 동시'])}
/* 일위대가 이름 → 품셈 표값. 반환 {sec,base:{E 전공|C 케이블전공|B 보통인부:인}, lab, want:[이름에 적힌 조건의 비율]} */
function pumOf(nm,sp,ref,tr){
  var s=(nm+' '+(sp||'')).replace(/\s+/g,' '),k=s.replace(/\s/g,''),r=String(ref||'').replace(/\s/g,''),T,z,v,w=[],m;
  if(/통신|소[방빙]/.test(r)||!r&&/통신|소방/.test(tr||''))return pumTf(nm,sp,ref,/통신/.test(r)||!r&&tr==='통신'?'T':'F');if(/설비|건축|공통|유지|토목/.test(r))return null;
  var sm=r.match(/(\d{1,2}-\d{1,2}(?:-\d{1,2})?)/),sec=sm?sm[1]:'',mul=sm&&(r.match(/\((\d+)%\)/)||[])[1];
  var cu=function(o){o.want=w;o.mul=mul?+mul/100:null;return o};
  var row=function(){pqRow(s,w)};
  if((sec==='5-1'||!sec)&&/전선관|CD관|박강|후강/.test(k)&&!/지지|행거|파상형|커넥터|커플링|노멀|노말|부속|방수콘|관통|바리/.test(k)){z=pqMM(sp||s);if(!z)return null;
    var ty=pqPipe(k,s);if(!ty)return null;
    T=PQT['5-1'][ty];v=pqGE(T,z);if(v==null)return null;if(/CD|합성수지제가요|폴리에틸렌전선관/.test(k))w.push([.8,'CD관 80%']);if(/반복/.test(k))w.push([.9,'반복공정 90%']);if(/노출/.test(k))w.push([1.2,'노출 120%']);if(/철거/.test(k)&&!/재설치|재사용/.test(k))w.push([.3,'철거 30%']);
    return cu({sec:'5-1',base:{E:v},lab:PQ_PN[ty]+' '+z+' mm'})}
  if((sec==='5-3'||!sec&&/아우?트렛박스|아웃렛박스|스위치박스/.test(k))&&!/커버만|구멍/.test(k)){v=/스위치박스/.test(k)?(/([3-9])개용/.test(k)?.25:.20):/콘크리트박스/.test(k)?.12:/플로어/.test(k)?.20:/연결용/.test(k)?.04:/노출형/.test(k)?.29:.20;
    if(/반복/.test(k))w.push([.9,'반복공정 90%']);if(/노출/.test(k)&&!/노출형/.test(k))w.push([1.2,'노출 120%']);if(!sec&&!/스위치|콘크리트|노출형/.test(k)&&/54/.test(k))v=.12;return cu({sec:'5-3',base:{E:v},lab:/스위치박스/.test(k)?'스위치박스':v===.12?'콘크리트박스(54 mm)':'아웃렛박스',alt:[.12,.20,.25,.29,.04]})}
  if((sec==='5-4'||!sec)&&/풀박스/.test(k)){m=k.match(/(\d{2,4})[×xX*](\d{2,4})/);if(!m)return null;z=Math.max(+m[1],+m[2]);var c4=pqGE(PQT['5-4'],z,1),w4=pqGE(PQT['5-4'],z,2);if(c4==null)return null;if(/반복/.test(k))w.push([.9,'반복공정 90%']);
    return cu({sec:'5-4',base:{E:!sec&&!/벽/.test(k)?c4:w4},alt:[c4,w4],lab:'풀박스 '+z+' (천장 '+c4+' / 벽 '+w4+')'})}
  if((sec==='5-5'||!sec)&&/시스템박스/.test(k)&&!/포트|구멍/.test(k))return cu({sec:'5-5',base:{E:/악세스|액세스|OA/.test(k)?.25:/데크/.test(k)?.41:.63},alt:[.63,.41,.25],lab:'시스템박스(매입 .63·데크 .41·OA .25)'});
  if((sec==='5-8'||!sec)&&/트레이/.test(k)&&!/지지|행거|버팀|접지|방화|관통/.test(k)){m=k.match(/W?(\d{2,4})[×xX*](\d{2,3})H?/);if(!m)return null;var ar=+m[1]*+m[2],al=/AL|알루미/i.test(s)?2:1;v=pqGE(PQT['5-8'],ar,al);if(v==null)return null;if(/커버/.test(k))w.push([.2,'커버 20%']);if(/철거/.test(k))w.push([.5,'철거 50%']);if(/통풍|밀폐|펀칭/.test(k))w.push([1.2,'통풍·밀폐형 120%']);return cu({sec:'5-8',base:{E:v},hint:PQT['5-8'].map(function(r){return [r[al],r[0].toLocaleString()+'㎟ 이하 품']}),lab:'트레이 '+m[1]+'×'+m[2]+' ('+ar.toLocaleString()+'㎟)'})}
  if((sec==='5-10'||!sec)&&/HFIX|HIV|IV전선|절연전선|저독성난연케이블/.test(k)&&!/접지|GV/i.test(k)){var q0=pqCab(s);if(!q0)return null;v=pqGE(PQT['5-10'],q0.a);if(v==null)return null;row();if(/바닥/.test(k))w.push([.8,'바닥 80%']);if(/철거/.test(k)&&!/재설치/.test(k))w.push([.3,'철거 30%']);return cu({sec:'5-10',base:{E:v},lab:'옥내배선 '+q0.a+'㎟'})}
  var cab=pqCab(sp||s);
  if(!sec&&cab&&/옥외|지중|22\.9/.test(k)&&/케이블|CV/.test(k)&&!/단말|접속|제어|광|동축|UTP|GV/i.test(k))sec='4-34';if(!sec&&cab&&/접지용전선|접지선|GV/i.test(k)&&!/단자|클램프|슬리브/.test(k)){sec='3-38';w.push([1.5,'옥내 트레이·전선관 150%'])}
  if((sec==='5-11'||sec==='5-13'||!sec&&/케이블|CV|FR-?8/.test(k))&&cab&&!/접지|GV|단말|직선|접속|단자|HFIX|옥외|UTP|STP|동축|광|22\.9/i.test(k)){
    var ctl=cab.a<=10&&(sec==='5-13'||/CVV|제어|FR-?8|HFCCO|TFR/.test(k)||cab.a<=10);if(ctl){var C13=PQT['5-13'],ci=-1;for(var i=0;i<5;i++)if(C13.sz[i]>=cab.a){ci=i;break}var cr=C13.c[cab.c];if(!cr){var ks=Object.keys(C13.c).map(Number).filter(function(x){return x>=cab.c});cr=ks.length?C13.c[ks[0]]:null}v=cr&&cr[ci];if(v==null)return null;sec='5-13';if(/-S\b|-S\)|쉴드|차폐/.test(k))w.push([1.2,'쉴드 120%'])}
    else{v=pqGE(PQT['5-11'],cab.a);if(v==null)return null;v=v*({1:1,2:1.4,3:2,4:2.6}[cab.c]||1);sec='5-11'}
    row();if(/철거후재설치/.test(k))w.push([1.9,'철거 후 재설치 190%']);else if(/철거/.test(k))w.push([.5,'철거 50%']);return cu({sec:sec,base:{C:v},lab:'케이블 '+cab.c+'C '+cab.a+'㎟'})}
  if(sec==='4-34'&&cab){v=pqGE(PQT['4-34'],cab.a);if(v==null)return null;v=v/1000*({1:1,2:1.4,3:2,4:2.6}[cab.c]||1);if(/CN|동심/.test(k))w.push([1.1,'동심중성선 110%']);if(/22\.9/.test(k))w.push([1.3,'22.9 kV 30% 가산']);row();return cu({sec:'4-34',base:{C:v,B:v},jobs:{C:/22\.9/.test(k)?'특고압케이블전공':'저압케이블전공',B:'보통인부'},lab:'케이블(지중) '+cab.c+'C '+cab.a+'㎟'})}
  if(sec==='4-31'||!sec&&/파상형|ELP/i.test(k)&&/전선관|관/.test(k)){z=pqMM(sp||s);if(!z)return null;var a4=pqGE(PQT['4-31'],z,1),b4=pqGE(PQT['4-31'],z,2);if(a4==null)return null;if(/철거/.test(k))w.push([.5,'철거 50%']);return cu({sec:'4-31',base:{E:a4,B:b4},jobs:{E:'배전전공',B:'보통인부'},lab:'파형관 '+z+' mm'})}
  if(!sec&&cab&&/압착단자|러그|동관단자/.test(k)){if(/접지용/.test(k))return cu({sec:'3-38',base:{E:.081},lab:'접지 압축단자'});sec='4-37';w.push([1.2,'구내 20% 가산'])}if(!sec&&cab&&/직선접속/.test(k))sec='4-36';if(!sec&&cab&&/단말/.test(k)){sec='4-37';w.push([1.2,'구내 20% 가산'])}
  if((sec==='4-36'||sec==='4-37')&&cab&&!/22\.9|23kV|엘보/i.test(k)){var cc=cab.c>=3?3:cab.c;v=pqGE(PQT[sec],cab.a,cc);if(v==null)return null;if(cab.c===4)w.push([1.2,'4C 120%']);if(sec==='4-37'&&/압착단자|러그|동관단자/.test(k))w.push([.3,'단자만 30%']);return cu({sec:sec,base:{C:v},lab:(sec==='4-36'?'직선접속 ':'단말처리 ')+cab.c+'C '+cab.a+'㎟'})}
  if(sec==='3-38'&&/접지용전선|접지선|GV/i.test(k)&&cab){v=pqGE(PQT['3-38'],cab.a);if(/철거/.test(k))w.push([.5,'철거 50%']);return cu({sec:'3-38',base:{E:v},lab:'접지선 '+cab.a+'㎟'})}
  if((sec==='5-23'||!sec)&&/콘센트/.test(k)&&!/박스|구멍|TV|전화|LAN|통신|비상|릴|REEL|충전/i.test(k)){sec='5-23';v=/플로어|하이텐션|시스템/.test(k)?.096:/(30|32)A/.test(k)?.11:/20A|16A/.test(k)||!/15A/.test(k)&&/접지|대기전력/.test(k)?.085:/접지|15A/.test(k)?.08:.065;return cu({sec:'5-23',base:{E:v},alt:[.065,.08,.085,.096],lab:'콘센트'})}
  if((sec==='5-23'||!sec)&&/스위치/.test(k)&&!/센서|타임|박스|발신|압력|템퍼|탬퍼|허브|커버|플레이트|절체|개폐기/.test(k)){sec='5-23';v=/4로/.test(k)?.10:/푸시|푸쉬/.test(k)?.065:/리모콘/.test(k)?.07:.085;m=k.match(/(\d)구/);return cu({sec:'5-23',base:{E:v},alt:[.085,.10,.065,.07],n:m?+m[1]:1,lab:'스위치'})}
  if(sec==='5-25-3'||/LED/i.test(k)&&/매입등|직부등|펜던트|D\/L|다운라이트|벽부등/.test(k)||!sec&&/LED|조명|등기구/i.test(k)&&/평판|면조명|엣지|M바|M-?BAR|방습등|칠판등|직부|매입|사각등|원형등|센서등|방등/i.test(k)&&!/박스|보강|스위치|구멍/.test(k)){m=k.match(/(\d{1,3})W/);if(!m)return null;var tc=/펜던트|갓등/.test(k)?2:/D\/L|다운/.test(k)?3:/매입|평판|면조명|엣지|M바|M-?BAR/i.test(k)&&!/직부/.test(k)?4:1;v=pqGE(PQT['5-25-3'],+m[1],tc);if(v==null&&tc===4)v=.242;if(v==null)return null;if(/반복/.test(k))w.push([.9,'반복공정 90%']);return cu({sec:'5-25-3',base:{E:v},hint:[1,2,3,4].filter(function(c){return c!==tc}).map(function(c){return [pqGE(PQT['5-25-3'],+m[1],c),['','직부등','펜던트','다운라이트','매입등'][c]+' 품']}).filter(function(h){return h[0]}),lab:'LED '+m[1]+'W '+['','직부','펜던트','다운라이트','매입'][tc]})}
  if(sec==='5-18-1'){m=k.match(/BR\s*(\d+)EA/i)||k.match(/(\d+)회로/);if(!m)return null;v=PQT['5-18-1'][+m[1]];return v?cu({sec:'5-18-1',base:{E:v},lab:'세대분전반 '+m[1]+'회로'}):null}
  if((sec==='3-38'||!sec)&&/접지봉/.test(k)&&!/단자|캡|클램프/.test(k)){m=k.match(/[×xX*](\d)본|(\d)본/);var gn=m?+(m[1]||m[2]):1,gv={1:[.11,.08],2:[.16,.13],3:[.24,.20]}[gn]||[.11,.08];return cu({sec:'3-38',base:{E:gv[0],B:gv[1]},lab:'접지봉 '+gn+'본'})}
  if(!sec&&/관통구|방화폼|방화구획/.test(k)&&/TRAY|트레이|덕트/i.test(k)&&(m=k.match(/(\d{3,4})/))){v=Math.round((.05+.00025*+m[1])*1e4)/1e4;return cu({sec:'3-39-1',J:[['내장공',v],['특별인부',v],['보통인부',v]],base:{'내장공':v,'특별인부':v,B:v},lab:'방화구획재 트레이 '+m[1]+' mm(실제 내역의 짜임)'})}
  if(!sec&&/관로구\s*방수/.test(k))return cu({sec:'2-18',J:[['저압케이블전공',.132],['보통인부',.132]],base:{C:.132,B:.132},lab:'관로구 방수(실제 내역의 짜임)'});
  if(!sec&&/경고\s*테이프/.test(k))return cu({sec:'4-31',J:[['저압케이블전공',.0005],['보통인부',.001]],base:{C:.0005,B:.001},lab:'경고테이프(실제 내역의 짜임)'});
  if(!sec&&/동력배관지지가대/.test(k))return cu({sec:'3-30',base:{E:.92},lab:'동력배관 지지가대(교육청 일위대가의 짜임)'});
  if(!sec&&/구멍따기/.test(k))return cu({sec:'5-29',base:{E:.03},lab:'박스용 구멍따기'});
  return null}
/* 곱해도 되는 비율 — 전기는 PQF, 통신·소방은 원문 해설에서 읽은 것(+ n열 동시) */
function pqF(pq,TX){if(!pq.bk)return PQF[pq.sec]||[];if(pq.fk)return PQF[pq.fk]||[];var T=TX?TX(pq.bk,pq.sec):null,F=T?pmParse(T).F.slice():[];if(T&&/2열/.test(T.b))F.push([.9,'2열 동시 180%÷2'],[2.6/3,'3열 동시 260%÷3'],[.85,'4열 동시 340%÷4']);var ru=T&&T.b.match(/재사용(?:\s*철거)?\s*(\d{2})\s*%/);if(ru)F.unshift([1+ru[1]/100,'떼어서 다시 설치(재사용 철거 '+ru[1]+'% + 설치 100%)',1]);return F}
function pqRef(pq){return 'L:'+(pq.bk||'pum')+':'+pq.sec}
function pqNm(pq){return ({pumt:'통신 ',pumf:'소방 '}[pq.bk]||'')+pq.sec}
function pqJob(pq,r){return pq&&pq.jobs&&pq.jobs[r]||{B:'보통인부',C:'케이블전공',E:'전공',P:'배관공'}[r]||r}
/* 배수 r을 해설 비율의 곱으로 설명할 수 있는지(최대 3개) */
function pqFit(base,used,F,must){var tol=Math.max(1.02e-4,used*0.006),L=(F||[]).filter(function(f,i,a){return f[0]!==1&&a.findIndex(function(g){return Math.abs(g[0]-f[0])<1e-6})===i&&!(must||[]).some(function(g){return Math.abs(g[0]-f[0])<1e-6})}),best=null;
  var m0=(must||[]).reduce(function(p,f){return p*f[0]},1),ok=function(p){return Math.abs(base*p-used)<=tol};
  if(ok(m0))return {ok:true,by:(must||[]).slice(),miss:[],ext:[]};
  /* 이름에 적힌 조건 + 다른 할증 1~2개 */
  for(var i=0;i<L.length;i++)if(ok(m0*L[i][0]))return {ok:true,by:(must||[]).concat([L[i]]),miss:[],ext:[L[i]]};
  if(ok(1)&&must&&must.length)return {ok:true,by:[],miss:must.slice(),ext:[]};
  if(must&&must.length>1)for(i=0;i<must.length;i++){var mm=must.filter(function(x,j){return j!==i}),p1=mm.reduce(function(p,f){return p*f[0]},1);if(ok(p1))return {ok:true,by:mm,miss:[must[i]],ext:[]}}
  for(i=0;i<L.length;i++)for(var j=i+1;j<L.length;j++)if(ok(m0*L[i][0]*L[j][0])){best=[L[i],L[j]];return {ok:true,by:(must||[]).concat(best),miss:[],ext:best}}
  for(i=0;i<L.length;i++)if(ok(L[i][0]))return {ok:true,by:[L[i]],miss:(must||[]).slice(),ext:[L[i]]};
  return {ok:false}}
/* ---------- 엑셀 → 일위대가·목록·내역·집계·원가 모델 ---------- */
function qxNo(s){var m=String(s||'').match(/(?:호표|일위)\s*(\d+)/);return m?+m[1]:null}
function qxRole(n){return /케이블전공/.test(n)?'C':/전공|통신.*공|케이블공|설비공|기능사/.test(n)&&!/보통|특별/.test(n)?'E':/보통인부/.test(n)?'B':/배관공/.test(n)?'P':n}
function qxBuild(files){var D={};
  (files||[]).forEach(function(F){var d=D[F.disc]||(D[F.disc]={disc:F.disc,blk:[],by:{},list:{},nae:[],grp:[],cost:null,gong:[],files:[]});d.files.push(F.name);
    (F.all||[]).forEach(function(sh){var R=sh.rows,nm=sh.name.replace(/\s+/g,''),i,r;
      if(/^일위대가(표)?$/.test(nm)){var cur=null;for(i=0;i<R.length;i++){r=R[i]||[];var a=qS(r,0).trim(),no=qxNo(a);
        if(a&&no!=null&&r[3]==null&&(/호표/.test(a)||/^\[?\s*일위/.test(a))){var ref=qS(r,12),t=a.replace(/\(\s*호표\s*\d+\s*\)/,'').replace(/^\[\s*일위\s*\d+호\s*\]\s*-\s*\[?/,'').replace(/\]\s*$/,'').trim();if(!ref){var rm=t.match(/(?:전기|통신|소[방빙]|설비|공통|건축|유지)\s*[\d][\d\-,().%\s가-힣]*$/);if(rm)ref=rm[0].trim()}
          cur={no:no,t:t.replace(/\s+/g,' '),ref:ref,comps:[],sum:null,row:qR(r,i),f:F.name,disc:F.disc};d.blk.push(cur);d.by[no]=cur;continue}
        if(!cur||!a)continue;if(/합\s*계\s*\]?$/.test(a)){cur.sum={m:qNum(r[5])||0,l:qNum(r[7])||0,e:qNum(r[9])||0,t:qNum(r[11])||0,row:qR(r,i)};continue}
        var q=qNum(r[3]);if(q==null)continue;cur.comps.push({n:a,s:qS(r,1).trim(),u:qS(r,2).trim(),q:q,mp:qNum(r[4])||0,ma:qNum(r[5])||0,lp:qNum(r[6])||0,la:qNum(r[7])||0,ep:qNum(r[8])||0,ea:qNum(r[9])||0,tp:qNum(r[10])||0,ta:qNum(r[11])||0,no:qxNo(qS(r,12)),x:/제외/.test(qS(r,12))?1:0,row:qR(r,i)})}}
      else if(/^일위대가목록$/.test(nm)){for(i=0;i<R.length;i++){r=R[i]||[];var f0=qS(r,0),f8=qS(r,8),fire=/일위\s*\d+호/.test(f0),no2=fire?qxNo(f0):qxNo(f8);if(no2==null)continue;
        d.list[no2]=fire?{no:no2,n:qS(r,1),s:qS(r,2),u:qS(r,3),m:qNum(r[5])||0,l:qNum(r[7])||0,e:qNum(r[9])||0,t:qNum(r[11])||0,ref:qS(r,13),row:qR(r,i),f:F.name}:{no:no2,n:qS(r,1),s:qS(r,2),u:qS(r,3),m:qNum(r[4])||0,l:qNum(r[5])||0,e:qNum(r[6])||0,t:qNum(r[7])||0,ref:qS(r,12),row:qR(r,i),f:F.name}}}
      else if(/내역서$/.test(nm)&&!/일위|대비/.test(nm)){var h=-1;for(i=0;i<Math.min(8,R.length);i++)if(qT(R[i],0)==='품명'&&qT(R[i],3)==='수량'){h=i;break}if(h<0)return;var sec='',gov=false,ci=-1;(R[h]||[]).forEach(function(x,j){if(/공종코드/.test(String(x||'')))ci=j});var G=null;
        for(i=h+2;i<R.length;i++){r=R[i]||[];var n=qS(r,0).trim();if(!n)continue;var q1=qNum(r[3]);
          if(q1==null){if(/합\s*계|소\s*계/.test(n)){if(G&&!G.sum)G.sum={m:qNum(r[5])||0,l:qNum(r[7])||0,e:qNum(r[9])||0,t:qNum(r[11])||0,row:qR(r,i)};continue}
            sec=n;var cd=ci>=0?qS(r,ci):'';gov=/관급|자재구매/.test(n)||/^0102/.test(cd)&&!/^소방/.test(F.disc);G={n:n,code:cd,gov:gov,f:F.name,row:qR(r,i),a:{m:0,l:0,e:0,t:0},cnt:0,sum:null};d.gong.push(G);continue}
          var it={n:n,s:qS(r,1).trim(),u:qS(r,2).trim(),q:q1,mp:qNum(r[4])||0,ma:qNum(r[5])||0,lp:qNum(r[6])||0,la:qNum(r[7])||0,ep:qNum(r[8])||0,ea:qNum(r[9])||0,tp:qNum(r[10])||0,ta:qNum(r[11])||0,no:qxNo(qS(r,12)),memo:qS(r,12).trim(),sec:sec,gov:gov,f:F.name,row:qR(r,i)};d.nae.push(it);if(G){G.a.m+=it.ma;G.a.l+=it.la;G.a.e+=it.ea;G.a.t+=it.ta;G.cnt++}}}
      else if(/집계표$/.test(nm)&&!/산출|일위/.test(nm)){var h2=-1,qc=3;for(i=0;i<Math.min(8,R.length);i++)if(qT(R[i],0)==='품명'){h2=i;for(var j=1;j<5;j++)if(qT(R[i],j)==='수량')qc=j;break}if(h2<0||qT(R[h2],qc)!=='수량')return;
        for(i=h2+2;i<R.length;i++){r=R[i]||[];var gn=qS(r,0).trim();if(!gn)continue;var tot=/^합\s*계/.test(gn);if(qNum(r[qc])==null&&!tot)continue;d.grp.push({n:gn,tot:tot,m:qNum(r[qc+2])||0,l:qNum(r[qc+4])||0,e:qNum(r[qc+6])||0,t:qNum(r[qc+8])||0,code:qc===3?qS(r,13).trim():'',row:qR(r,i),f:F.name})}}
      else if(/원가/.test(nm)&&!/일위|단가|공량/.test(nm)&&!d.cost){d.cost=qxCost(R);if(d.cost){d.cost.f=F.name;d.cost.sheet=sh.src||sh.name}}
      else if(/공량산출/.test(nm)){d.gw=d.gw||[];for(i=0;i<R.length;i++){r=R[i]||[];var nx=R[i+1]||[];if(/^\[?\s*일위\s*\d+호/.test(qS(r,0)))for(j=5;j<r.length;j++){var wn=qS(r,j).trim(),wv=qNum(nx[j]);if(wn&&/공|인부|반장/.test(wn)&&wv>50000)d.gw.push({n:wn,p:wv,row:i+2,f:F.name,sh:sh.name})}}}
    })});
  /* 일위대가 이름을 목록의 품명·규격으로 */
  Object.keys(D).forEach(function(k){var d=D[k],use={};d.blk.forEach(function(b){var L=d.list[b.no];if(L){b.n=L.n||b.t;b.s=L.s||'';b.u=L.u||'';if(!b.ref)b.ref=L.ref||'';if(/^[가-힣]/.test(L.ref||''))b.ref=L.ref}else{b.n=b.t;b.s=''}if(/^소방/.test(d.disc)&&b.t&&b.t.indexOf(b.n)<0)b.n=b.t.split(/\s{2,}/)[0]||b.n});
    /* 일위대가마다 내역에서 쓰인 수량(다른 일위대가 안에서 쓰인 것도) */
    d.nae.forEach(function(it){if(it.no!=null&&!it.gov)use[it.no]=(use[it.no]||0)+it.q});for(var pass=0;pass<3;pass++){var add={};d.blk.forEach(function(b){var u=pass===0?use[b.no]:(b._a||0);if(!u)return;b.comps.forEach(function(c){if(c.no!=null&&c.no!==b.no)add[c.no]=(add[c.no]||0)+c.q*u})});d.blk.forEach(function(b){b._a=add[b.no]||0;use[b.no]=(use[b.no]||0)+b._a})}
    d.use=use;d.blk.forEach(function(b){delete b._a})});
  return D}
/* 원가계산서: 줄마다 [비목, 금액, 산식 글자, 요율] — 요율은 글자(18.2%)든 숫자(0.182)든 */
function qxCost(R){var rows=[],i,j,sec='',wd=-1,wc=null;
  /* '명칭 | 규격(산정 기준) | 단위 | 수량(요율) | 재료비 | 노무비 | 경비 | 계'로 적은 원가계산서: 첫 줄이 직접재료비·직접노무비·산출경비, 둘째 칸은 산식이다 */
  for(i=0;i<Math.min(20,R.length)&&wd<0;i++){var T=Array.from(R[i]||[],function(v){return String(v==null?'':v).replace(/\s+/g,'')});if(/^(명칭|품명|비목|구분|공종)$/.test(T[0])&&T.indexOf('재료비')>1&&T.indexOf('노무비')>1&&T.indexOf('경비')>1){wd=i;wc=[T.indexOf('재료비'),T.indexOf('노무비'),T.indexOf('경비')];if(qT(R[i+1],wc[0])==='단가')wc=wc.map(function(c){return c+1})}}
  if(wd>=0){var pt=[],sm=[0,0,0],r1=0;/* '전기 소방공사'와 '기계 소방공사'처럼 도급공사가 여러 줄일 수 있다 */for(i=wd+1;i<Math.min(R.length,wd+12);i++){var r0=R[i]||[],nm0=qT(r0,0),d=wc.map(function(c){return qNum(r0[c])||0});if(/간접/.test(nm0))break;if(/^(합|소|총)?계$/.test(nm0)){r1=i;continue}if(d[1]>0&&d[0]+d[1]>1000){pt.push({n:sfT(r0[0]),m:d[0],l:d[1],e:d[2],row:qR(r0,i)});sm=sm.map(function(v,k){return v+d[k]});r1=i}}
    if(pt.length){['직접재료비','직접노무비','산출경비'].forEach(function(t,k){rows.push({t:t,sec:['재료비','노무비','경비'][k],a:sm[k],rt:null,tx:'',row:pt[0].row})});rows.pt=pt;wd=r1}}
  for(i=rows.length?wd+1:0;i<Math.min(60,R.length);i++){var r=R[i]||[],lab='',amt=null,ac=-1;
    for(j=0;j<Math.min(r.length,14);j++){var v=r[j];if(typeof v==='number'&&Math.abs(v)>=1000){amt=v;ac=j;break}if(typeof v==='number'&&v===0&&j>3){amt=0;ac=j;break}}
    for(j=0;j<(ac<0?Math.min(6,r.length):ac);j++){var s=String(r[j]==null?'':r[j]).replace(/\s+/g,'');if(!s||/^[A-Z]\d*$/.test(s)||/^\d/.test(s)||/순공사(비)?원가|^순공사$|구성비|%/.test(s))continue;if(/^(재료비|노무비|경비)$/.test(s))sec=s;lab=s;if(rows.length&&wd>=0)break}
    lab=lab.replace(/^\((소계|합계|총원가|계)\)$/,'$1');/* '경 비'를 세로로 나눠 적은 표 */if(sec==='노무비'&&/보험료|퇴직공제|안전관리비|^(기계|기타|산출|직접)경비/.test(lab)&&!/^(간접|직접)노무비/.test(lab))sec='경비';
    if(!lab||amt==null)continue;var tx=[],rt=null;if(wd>=0&&lab==='소계'){/* 이 서식의 소계는 위를 모두 더한 것: 첫 소계에서 재료·노무를 빼면 경비 계 */if(rows._s)continue;rows._s=1;sec='경비';amt-=rows.reduce(function(a,q){return a+(/^(직접재료비|직접노무비|간접노무비)$/.test(q.t)?q.a:0)},0)}
    for(j=0;j<Math.min(r.length,14);j++){if(j===ac)continue;var x=r[j];if(typeof x==='number'&&x>0&&x<1&&rt==null&&wd<0)rt=x;else if(wd>=0&&j===3&&typeof x==='number'&&qT(r,2)==='%')rt=x/100;else if(typeof x==='string'&&/%|의$|의\s*$|\*/.test(x)){tx.push(x.trim());if(rt==null){var pm=x.match(/([\d.]+)\s*%/);if(pm)rt=+pm[1]/100}}}
    rows.push({t:lab,sec:sec,a:amt,rt:rt,tx:tx.join(' '),row:qR(r,i)})}
  if(rows.length<8)return null;var g=function(re,sc){for(var i=0;i<rows.length;i++)if(re.test(rows[i].t)&&(!sc||rows[i].sec===sc))return rows[i];return null};
  return {rows:rows,g:g,pt:rows.pt}}
function qxHint(pq,u,F){if(!pq.hint)return '';for(var i=0;i<pq.hint.length;i++){var f=pqFit(pq.hint[i][0],u,F,[]);if(f.ok)return ' — '+pq.hint[i][1]+' '+pq.hint[i][0]+'인'+(f.by.length?' × '+f.by.map(function(e){return e[1]}).join(' × '):'')+'로 계산한 듯'}return ''}
function qxWant(pq){return pq.mul?pq.want.filter(function(f){return !/철거/.test(f[1])}).concat([[pq.mul,'적힌 비율 '+Math.round(pq.mul*100)+'%']]):pq.want.slice()}
/* ---------- 검산 ---------- */
function qxRun(files,pumTxt){var D=qxBuild(files),C=[];function chk(id,t,d,ref,lv){var c={id:id,t:t,d:d,ref:ref||[],lv:lv||'bad',items:[],qx:1};C.push(c);return c}
  var fx=function(v,n){return (+(+v).toFixed(n==null?4:n)).toLocaleString(undefined,{maximumFractionDigits:6})},W0=function(v){return Math.round(v).toLocaleString()};
  var cS=chk('ilsum','일위대가 계산','일위대가 안의 단가×수량, 비율 줄(잡재료 2%·공구손료 3%), 합계를 다시 계산해 다른 것'),
      cL=chk('illist','일위대가 → 목록 → 내역 단가','같은 호표인데 일위대가표·목록·내역서의 재료·노무·경비 단가가 다른 것(연결이 끊긴 단가)'),
      cP=chk('pum','품셈 인공','일위대가의 품(인)을 표준품셈 표값 × 해설 비율로 다시 맞춰 봐서 설명이 안 되거나, 이름에 적힌 조건(반복공정·n열·철거)과 다른 것',[],'warn'),
      cX=chk('pumx','할증을 더한 품','품셈 해설의 할증(천장 속 130% 등)이 곱해진 것 — 그 조건이 도면과 맞는지 한 번만 확인하면 돼요',[],'info'),
      cW=chk('wage','노임 단가','같은 직종인데 파일·일위대가마다 노임이 다른 것(시중노임 기준일이 섞임)'),
      cG=chk('grp','공종 합계 → 집계표 → 원가','내역서 공종별 합계, 집계표, 원가계산서 직접비가 서로 다른 것'),
      cC=chk('cost','원가계산 요율','간접노무비·보험료·일반관리비·이윤을 적힌 요율로 다시 계산해 다르거나, 전기·통신·소방 요율이 서로 다른 것',[],'warn'),
      cO=chk('one','근거를 물어볼 1식','일위대가·견적 표시 없이 금액이 들어간 \'식\' 품목 — 산출 근거(견적·계산서)를 받아 두세요',[],'warn'),
      cT=chk('ratio','구역별 상식 비율','전선÷전선관, 콘센트·스위치 ↔ 스위치박스, 등기구 ↔ 아웃렛박스가 보통과 크게 다른 구역',[],'info'),
      cD=chk('dupp','같은 품목 다른 단가','품명·규격이 같은데 단가가 다르게 들어간 것',[],'warn'),
      cU=chk('udb','기준 단가보다 비싼 재료','넣어 둔 단가 자료(교육청 일위대가 등)의 1.5배가 넘는 재료 단가 — 물가지·견적 근거를 확인하세요',[],'warn');udCheck(D,cU.items);
  var wages={},gwx={},discs=Object.keys(D);
  discs.forEach(function(dk){var d=D[dk],wh=function(f,sh,row){return dk+' · '+sh+(row?' '+row+'행':'')};
    d.blk.forEach(function(b){var S={m:0,l:0,e:0},Li=0,uq=d.use[b.no]||0,nm=(b.n+' '+b.s).trim();
      b.comps.forEach(function(c){var pc=c.u==='식'&&(c.s.match(/([\d.]+)\s*%/)||c.n.match(/([\d.]+)\s*%/));
        if(pc&&/손료|잡재료|소모|부속품|잡품/.test(c.n)){var p=+pc[1]/100,isL=/손료|인력|노무/.test(c.n+c.s),am=c.ma||c.ea||c.ta,bs=isL?Li:null;
          if(isL&&bs>0&&am>0&&Math.abs(bs*p-am)>Math.max(1.5,bs*p*0.02)&&Math.abs(S.l*p-am)>Math.max(1.5,S.l*p*0.02))cS.items.push({w:wh(b.f,'일위대가 호표 '+b.no,c.row),bk:[dk,b.no],m:nm,a:c.n+' '+c.s+' = '+W0(bs*p),b:'적힌 금액 '+W0(am),won:Math.abs(bs*p-am)*uq});
          if(isL&&p>0.0301)cS.items.push({w:wh(b.f,'일위대가 호표 '+b.no,c.row),bk:[dk,b.no],m:nm,a:'공구손료 '+pc[1]+'%',b:'품셈 1-21: 직접노무비의 3%까지',won:bs*(p-.03)*uq})}
        else{['m','l','e'].forEach(function(k){var pr=c[k+'p'],a=c[k+'a'];if(!pr||c.q===0)return;if(Math.abs(pr*c.q-a)>Math.max(1.05,Math.abs(a)*0.0005))cS.items.push({w:wh(b.f,'일위대가 호표 '+b.no,c.row),bk:[dk,b.no],m:nm,a:c.n+' '+W0(pr)+' × '+fx(c.q)+' = '+W0(pr*c.q),b:'적힌 금액 '+W0(a),won:Math.abs(pr*c.q-a)*uq})})}
        if(c.x)return;S.m+=c.ma;S.l+=c.la;S.e+=c.ea;if(c.u==='인'){Li+=c.la||c.ta;var wp=c.lp||(c.la&&c.q?c.la/c.q:0)||c.tp;if(wp>50000){var wk=c.n.replace(/\s/g,'');wages[wk]=wages[wk]||{};var v0=Math.round(wp);wages[wk][v0]=wages[wk][v0]||{n:0,at:[],won:0};var o=wages[wk][v0];o.n++;o.won+=c.q*uq;if(o.at.length<2)o.at.push(dk+' 일위대가 호표 '+b.no);o[dk]=1}if(!c.la&&c.ta&&!c.ma)S.l+=c.ta}});
      if(b.sum&&b.comps.length){['m','l','e'].forEach(function(k){if(Math.abs(S[k]-b.sum[k])>Math.max(3,Math.abs(b.sum[k])*0.001))cS.items.push({w:wh(b.f,'일위대가 호표 '+b.no,b.sum.row),bk:[dk,b.no],m:nm,a:{m:'재료비',l:'노무비',e:'경비'}[k]+' 줄 합 '+W0(S[k]),b:'합계 칸 '+W0(b.sum[k]),won:Math.abs(S[k]-b.sum[k])*uq})})}
      var L=d.list[b.no];if(L&&b.sum)['m','l','e'].forEach(function(k){if(Math.abs(L[k]-b.sum[k])>1.01)cL.items.push({w:wh(b.f,'일위대가목록',L.row),bk:[dk,b.no],m:nm,a:'일위대가 '+{m:'재료비',l:'노무비',e:'경비'}[k]+' '+W0(b.sum[k]),b:'목록 '+W0(L[k]),won:Math.abs(L[k]-b.sum[k])*uq})});
      /* 품셈 */
      var lab={};b.comps.forEach(function(c){if(c.u==='인'){var r=qxRole(c.n);lab[r]=(lab[r]||0)+c.q;lab['$'+r]=c.lp||c.tp||(c.q?(c.la||c.ta)/c.q:0);lab['@'+r]=c.n}});var pq=null;
      if(!b.comps.some(function(c){return c.u==='인'}))return;
      pq=pumOf(b.n,b.s,b.ref);var sf=!pq&&/^(통신|소방)$/.test(dk)&&!/\d-\d/.test(b.ref||'');if(sf)pq=pumOf(b.n,b.s,'',dk);b.pq=pq;
      if(!pq){if(pumTxt){var tx=qxPumText(b,lab,pumTxt);b.px=tx;if(tx&&tx.bad.length)cP.items.push({w:wh(b.f,'일위대가 호표 '+b.no,b.row),bk:[dk,b.no],m:nm,a:'품 '+tx.bad.map(function(x){return x.n+' '+fx(x.q)}).join(', '),b:tx.ref+' 표·해설에서 이 값을 못 찾음 — 어떻게 나온 품인지 확인',won:tx.bad.reduce(function(s,x){return s+x.q*x.p},0)*uq,ref:tx.key,soft:1})}return}
      var F=pqF(pq,pumTxt),res=[],alts=function(r,v){return r==='E'&&pq.alt?pq.alt.concat([v]).filter(function(x,i,a){return a.indexOf(x)===i}):[v]};
      Object.keys(pq.base).forEach(function(r){var v=pq.base[r],u=lab[r];if(u==null&&r==='E'&&lab.C!=null&&pq.sec==='3-38')u=lab.C;if(u==null&&r==='C'&&lab.E!=null)u=lab.E;
        if(u==null){res.push({r:r,v:v,none:1});return}
        var want=qxWant(pq),A=alts(r,v),fit=null,vv=v;
        var tryIt=function(ws){for(var i=0;i<A.length;i++){var f=pqFit(A[A.length-1-i],u,F,ws);if(f.ok&&(!fit||f.miss.length+f.ext.length<fit.miss.length+fit.ext.length)){fit=f;vv=A[A.length-1-i]}}};
        tryIt(want);if((!fit||fit.miss.length)&&pq.mul)tryIt(pq.want);if(!fit&&pq.n>1)tryIt(want.concat([[pq.n,pq.n+'구']]));
        res.push({r:r,v:vv,u:u,fit:fit,p:lab['$'+r]||0,nm:lab['@'+r]||r})});
      /* 품셈 절이 안 적힌 것은 이름으로 짐작한 표값과 맞을 때만 보여 준다 */if(sf&&res.some(function(x){return x.none||!x.fit||x.fit.miss.length})){b.pq=null;return}
      var bad=res.filter(function(x){return x.u!=null&&!x.fit}),ms=res.filter(function(x){return x.fit&&x.fit.miss.length}),ex=res.filter(function(x){return x.fit&&!x.fit.miss.length&&x.fit.ext.some(function(e){return e[0]>1&&!e[2]})}),nn=res.filter(function(x){return x.none});
      var bw=function(x){var m=qxWant(pq).reduce(function(p,f){return p*f[0]},1);return x.v*m};b.res=res;
      if(bad.length)cP.items.push({w:wh(b.f,'일위대가 호표 '+b.no,b.row),bk:[dk,b.no],m:nm,a:bad.map(function(x){return x.nm+' '+fx(x.u)+'인'}).join(', '),b:'품셈 '+pqNm(pq)+' '+pq.lab+' '+bad.map(function(x){return fx(x.v)+(Math.abs(bw(x)-x.v)>1e-9?' → '+fx(bw(x)):'')+'인 (적힌 품은 표의 '+Math.round(x.u/x.v*100)+'%)'}).join(', ')+qxHint(pq,bad[0].u,F),won:bad.reduce(function(s,x){return s+(x.u-bw(x))*x.p},0)*uq,ref:pqRef(pq),sg:1});
      else if(ms.length)cP.items.push({w:wh(b.f,'일위대가 호표 '+b.no,b.row),bk:[dk,b.no],m:nm,a:ms.map(function(x){return x.nm+' '+fx(x.u)+'인'}).join(', '),b:'품셈 '+pqNm(pq)+' '+fx(ms[0].v)+'인 — '+ms[0].fit.miss.map(function(e){return e[1]}).join('·')+'이 안 곱해짐'+(ms[0].fit.by.length?' (곱한 것: '+ms[0].fit.by.map(function(e){return e[1]}).join('·')+')':''),won:ms.reduce(function(s,x){return s+(x.u-bw(x))*x.p},0)*uq,ref:pqRef(pq),sg:1});
      else if(ex.length)cX.items.push({w:wh(b.f,'일위대가 호표 '+b.no,b.row),bk:[dk,b.no],m:nm,a:ex.map(function(x){return x.nm+' '+fx(x.u)+'인'}).join(', '),b:'품셈 '+pqNm(pq)+' '+fx(ex[0].v)+'인 × '+ex[0].fit.ext.map(function(e){return e[1]}).join(' × '),won:ex.reduce(function(s,x){return s+(x.u-bw(x))*x.p},0)*uq,ref:pqRef(pq)});
      if(nn.length&&!bad.length&&(res.length>nn.length))cP.items.push({w:wh(b.f,'일위대가 호표 '+b.no,b.row),bk:[dk,b.no],m:nm,a:pqJob(pq,nn[0].r)+' 품이 없음',b:'품셈 '+pqNm(pq)+'에는 '+fx(nn[0].v)+'인이 있음(적게 잡힌 것 — 확인만)',won:0,ref:pqRef(pq)})});
    /* 목록 ↔ 내역 단가 */
    d.nae.forEach(function(it){if(it.no==null)return;var L=d.list[it.no]||(d.by[it.no]&&d.by[it.no].sum);if(!L)return;['m','l','e'].forEach(function(k){if(Math.abs(L[k]-it[k+'p'])>1.01)cL.items.push({w:wh(it.f,'내역서',it.row),bk:[dk,it.no],s:it.sec,m:it.n+' '+it.s,a:'일위대가 호표 '+it.no+' '+{m:'재료비',l:'노무비',e:'경비'}[k]+' '+W0(L[k]),b:'내역 단가 '+W0(it[k+'p']),won:Math.abs(L[k]-it[k+'p'])*it.q})})});
    /* 공종 합계 */
    d.gong.forEach(function(g){if(!g.cnt)return;if(g.sum&&!g.gov&&!/한전|인입/.test(g.n))['m','l','e'].forEach(function(k){if(Math.abs(g.a[k]-g.sum[k])>Math.max(3,g.cnt))cG.items.push({w:wh(g.f,'내역서',g.sum.row),m:g.n,a:'줄 합 '+W0(g.a[k]),b:'합계 줄 '+W0(g.sum[k]),won:Math.abs(g.a[k]-g.sum[k])})});
      var key=function(s){return s.replace(/^[\d.\-\s]+/,'').replace(/\s+/g,'')},J=d.grp.filter(function(x){return !x.tot&&(g.code&&x.code?x.code===g.code:key(x.n)===key(g.n))})[0];if(J)['m','l','e'].forEach(function(k){if(Math.abs(g.a[k]-J[k])>(g.gov||/한전|인입/.test(g.n)?1001:Math.max(3,g.cnt)))cG.items.push({w:wh(J.f,'집계표',J.row),m:g.n+' '+{m:'재료비',l:'노무비',e:'경비'}[k],a:'내역서 '+W0(g.a[k]),b:'집계표 '+W0(J[k]),won:Math.abs(g.a[k]-J[k])})})});
    /* 원가 */
    var K=d.cost;if(K){var g=K.g,dm=g(/직접재료비/),dl=g(/직접노무비/),il=g(/간접노무비/),mk=g(/기계경비|산출경비/),net=d.grp.filter(function(x){return x.tot})[0];
      if(!net){var c0=d.grp.filter(function(x){return x.code==='0101'})[0];net=c0}/* 합계 줄에 관급이 섞인 집계표: 도급공사 줄이 원가와 맞으면 그 줄로 */if(dl){var nk=d.grp.filter(function(x){return (x.tot||/^01(01)?$/.test(x.code))&&Math.abs(x.l-dl.a)<=3&&(!dm||Math.abs(x.m-dm.a)<=3)})[0];if(nk)net=nk}
      /* 도급공사가 두 줄(전기소방·기계소방)인 원가: 줄마다 그 내역의 집계표와 */if(K.pt&&K.pt.length>1){var gs=Object.keys(D).filter(function(k){return k.split(' ')[0]===dk.split(' ')[0]}).map(function(k){return D[k].grp.filter(function(x){return x.tot||/^01(01)?$/.test(x.code)})}).filter(function(L){return L.length});net=null;K.pt.forEach(function(q){if(gs.length<K.pt.length||gs.some(function(L){return L.some(function(x){return Math.abs(x.l-q.l)<=3&&Math.abs(x.m-q.m)<=3})}))return;cG.items.push({w:wh(K.f,K.sheet,q.row),m:q.n+' 직접비',a:'집계표에 같은 금액이 없어요',b:'원가계산서 재료비 '+W0(q.m)+' · 노무비 '+W0(q.l),won:0})})}
      if(net&&dm&&Math.abs(net.m-dm.a)>3)cG.items.push({w:wh(K.f,K.sheet,dm.row),m:'직접재료비',a:'집계표 '+W0(net.m),b:'원가계산서 '+W0(dm.a),won:Math.abs(net.m-dm.a)});
      if(net&&dl&&Math.abs(net.l-dl.a)>3)cG.items.push({w:wh(K.f,K.sheet,dl.row),m:'직접노무비',a:'집계표 '+W0(net.l),b:'원가계산서 '+W0(dl.a),won:Math.abs(net.l-dl.a)});
      if(net&&mk&&Math.abs(net.e-mk.a)>3)cG.items.push({w:wh(K.f,K.sheet,mk.row),m:'기계경비(직접경비)',a:'집계표 '+W0(net.e),b:'원가계산서 '+W0(mk.a),won:Math.abs(net.e-mk.a)});
      var DL=dl?dl.a:0,DM=dm?dm.a:0,IL=il?il.a:0,NO=DL+IL,sb=K.rows.filter(function(r){return /^(소)?계$/.test(r.t)}),kyR=K.rows.filter(function(r){return r.sec==='경비'&&/^소계$/.test(r.t)})[0],MA=(K.rows.filter(function(r){return r.sec==='재료비'&&/^소계$/.test(r.t)})[0]||{a:DM}).a,KY=kyR?kyR.a:0,ga=g(/일반관리비/),pf=g(/^이윤/),hc=g(/건강보험료/);d.net=MA+NO+KY;
      var base=[[/간접노무비/,DL,'직접노무비'],[/고용보험/,NO,'노무비'],[/산재보험|산업재해/,NO,'노무비'],[/건강보험료/,DL,'직접노무비'],[/연금보험/,DL,'직접노무비'],[/장기요양/,hc?hc.a:0,'건강보험료'],[/기타경비/,MA+NO,'재료비+노무비'],[/퇴직공제/,DL,'직접노무비'],[/석면/,NO,'노무비'],[/임금채권/,NO,'노무비'],[/일반관리비/,MA+NO+KY,'재료비+노무비+경비'],[/^이윤/,NO+KY+(ga?ga.a:0),'노무비+경비+일반관리비']];
      K.rate={};base.forEach(function(x){var r=g(x[0]);if(!r||!x[1])return;var rt=r.rt;if(rt==null){var pm=(r.tx||'').match(/([\d.]+)\s*%/);if(pm)rt=+pm[1]/100}if(rt==null)return;K.rate[r.t.replace(/\(.*\)/,'')]=rt;r.k=x[0].source;var v=x[1]*rt;if(Math.abs(v-r.a)>Math.max(1200,Math.abs(v)*0.0005))cC.items.push({w:wh(K.f,K.sheet,r.row),m:r.t,a:x[2]+' '+W0(x[1])+' × '+fx(rt*100,4)+'% = '+W0(v),b:'적힌 금액 '+W0(r.a),won:Math.abs(v-r.a),sg:1})});
      if(pf&&pf.rt>0.1501)cC.items.push({w:wh(K.f,K.sheet,pf.row),m:'이윤',a:'적용 '+fx(pf.rt*100,2)+'%',b:'계약예규 상한 15%',won:(pf.rt-.15)*(NO+KY+(ga?ga.a:0))})}
    /* 1식 */
    d.nae.forEach(function(it){if(it.gov||!/^(식|LS|L\.S|1식)$/i.test(it.u)||it.no!=null||!it.ta)return;if(/수수료|부가세|부가가치세|사용전검사|보증|공제|(노무비|재료비|배관|배선).{0,6}\d+(\.\d+)?\s*%/.test(it.n+it.s))return;cO.items.push({w:wh(it.f,'내역서',it.row),s:it.sec,m:(it.n+' '+it.s).trim(),a:'1식 '+W0(it.ta)+'원',b:it.memo?'비고: '+it.memo:'비고 없음',won:Math.abs(it.ta)})});
    /* 같은 품목 다른 단가 */
    var U={};d.nae.forEach(function(it){if(it.gov||it.u==='식'||!(it.tp>0))return;var k=qK(it.n,it.s)+'|'+it.u;(U[k]=U[k]||[]).push(it)});
    Object.keys(U).forEach(function(k){var L=U[k].filter(function(it){return !qxGv(it)})/* 관급 자재값 줄과 설치비 줄은 단가가 다른 것이 맞다 */,ps={};L.forEach(function(it){var p=Math.round(it.tp);(ps[p]=ps[p]||[]).push(it)});var pk=Object.keys(ps).map(Number).sort(function(a,b){return a-b});if(pk.length<2)return;var lo=pk[0];cD.items.push({w:pk.map(function(p){return wh(ps[p][0].f,'내역서',ps[p][0].row)+' '+ps[p][0].sec}).join(' / '),m:L[0].n+' '+L[0].s,a:pk.map(function(p){return W0(p)+'원('+(ps[p][0].no!=null?'호표 '+ps[p][0].no:'자재')+')'}).join(' · '),b:'같은 품목 단가 '+pk.length+'가지',won:L.reduce(function(s,it){return s+(Math.round(it.tp)-lo)*it.q},0)})});
    (d.gw||[]).forEach(function(g){var wk=g.n.replace(/\s/g,'');wages[wk]=wages[wk]||{};var v=Math.round(g.p);if(!wages[wk][v]){var g0=gwx[dk+wk+v];if(!g0)gwx[dk+wk+v]={dk:dk,n:g.n,p:v,k:wk,sh:g.sh,row:g.row}}})});
  var gd={};Object.keys(gwx).forEach(function(k){var g=gwx[k],P=Object.keys(wages[g.k]||{});if(P.length)(gd[g.dk]=gd[g.dk]||[]).push(g)});Object.keys(gd).forEach(function(dk){var L=gd[dk];cW.items.push({w:dk+' · '+L[0].sh+' '+L[0].row+'행',m:dk+' 공량산출서의 노임이 일위대가와 다름 ('+L.length+'개 직종)',a:L.map(function(g){return g.n+' '+W0(g.p)}).join(', '),b:'일위대가 '+L.map(function(g){return Object.keys(wages[g.k]).map(function(v){return W0(+v)}).join('/')}).join(', ')+' — 금액은 일위대가 노임으로 계산됨, 표만 옛 노임인지 확인',won:0})});
  /* 구역별 상식 비율 */
  discs.forEach(function(dk){var d=D[dk],G={},O=[];d.nae.forEach(function(i){if(!i.gov&&!/철거/.test(i.sec))(G[i.sec]=G[i.sec]||[]).push(i)});d.ratio=[];
    Object.keys(G).forEach(function(s){if(O.indexOf(s)<0)O.push(s)});O.forEach(function(s){var L=G[s],sm=function(re,no){return L.reduce(function(a,i){var t=i.n+' '+i.s;return a+(re.test(t)&&!(no&&no.test(t))?i.q:0)},0)};
      var o={s:s,pipe:sm(/전선관|CD관/,/지지|행거|커넥|커플|노멀|노말|부속|철거|관통/),wire:sm(/HFIX|저독성난연|절연전선/,/철거|접지|GV/i),cable:sm(/F-CV|CV\)|FR-?8|UTP|STP|광섬유|동축|CABLE/i,/철거|단말|단자|접속|TRAY|트레이/i),box:sm(/아우?트렛\s*박스|아웃렛박스/,/커버/),swb:sm(/스위치박스/,/커버/),dev:sm(/콘센트|단로\s*스위치|[34]로\s*스위치/,/박스|커버|릴|일괄|시스템/),lum:sm(/조명기구|유도등|비상조명/,/철거|보안등|투광등/)};
      if(o.pipe+o.wire+o.cable+o.box+o.swb+o.dev+o.lum===0)return;o.r=o.pipe>0&&o.wire>0?o.wire/o.pipe:null;o.bad=[];
      if(o.r!=null&&o.pipe>100&&o.wire>100&&(o.r<1.3||o.r>8)){o.bad.push('r');cT.items.push({w:dk+' · '+s,s:'',m:'전선 '+fx(o.wire,0)+'m ÷ 전선관 '+fx(o.pipe,0)+'m',a:'관 1m에 전선 '+fx(o.r,1)+'m',b:'보통 2~6m(가닥 수만큼) — 가닥 수나 배관이 빠지지 않았는지',won:0})}
      var df=function(a,b){return a>20&&b>=0&&Math.abs(a-b)/Math.max(a,b)>.25};
      if(df(o.dev,o.swb)&&o.swb>0){o.bad.push('d');cT.items.push({w:dk+' · '+s,s:'',m:'콘센트·스위치 '+fx(o.dev,0)+'개',a:'스위치박스 '+fx(o.swb,0)+'개',b:'한 개에 박스 하나가 보통 — 차이 '+fx(Math.abs(o.dev-o.swb),0)+'개',won:0})}
      if(df(o.lum,o.box)&&o.box>0){o.bad.push('l');cT.items.push({w:dk+' · '+s,s:'',m:'등기구 '+fx(o.lum,0)+'개',a:'아웃렛박스 '+fx(o.box,0)+'개',b:'등기구마다 박스 하나가 보통 — 차이 '+fx(Math.abs(o.lum-o.box),0)+'개',won:0})}
      d.ratio.push(o)})});
  /* 노임 */
  Object.keys(wages).forEach(function(k){var P=Object.keys(wages[k]).map(Number).sort(function(a,b){return wages[k][b].n-wages[k][a].n});if(P.length<2)return;var m0=P[0],won=0;P.slice(1).forEach(function(p){won+=Math.abs(p-m0)*(wages[k][p].won||0)});cW.items.push({w:P.map(function(p){return wages[k][p].at[0]}).join(' / '),m:k,a:W0(m0)+'원 ('+wages[k][m0].n+'곳)',b:P.slice(1).map(function(p){return W0(p)+'원 ('+wages[k][p].n+'곳)'}).join(' · '),won:won,sg:1})});
  /* 공종 사이 요율 비교 */
  var rk={};discs.forEach(function(dk){var K=D[dk].cost;if(!K||!K.rate)return;K.rows.forEach(function(r){if(r.k&&r.rt!=null)(rk[r.k]=rk[r.k]||[]).push([dk,r.rt,r.t,D[dk].net])})});
  Object.keys(rk).forEach(function(k){var L=rk[k];if(L.length<2)return;var vs={};L.forEach(function(x){vs[x[1].toFixed(6)]=1});if(Object.keys(vs).length>1){var ga=/일반관리/.test(L[0][2]);cC.items.push({w:'전기·통신·소방 원가계산서 비교',m:L[0][2]+' 요율이 공종마다 다름',a:L.map(function(x){return x[0]+' '+fx(x[1]*100,3)+'%'}).join(' · '),b:ga?'일반관리비는 공사 규모별로 다를 수 있음(순공사비 5억 미만 8% · 5~30억 6.5%) — 규모와 맞는지':'같은 시기 공사면 같아야 정상',won:0})}});
  C.forEach(function(c){c.items.sort(function(a,b){return Math.abs(b.won||0)-Math.abs(a.won||0)})});
  return {C:C,D:D}}
/* 품셈 원문 글자에서 값 찾기(표를 옮기지 않은 절): 표의 숫자 × 해설 비율 1~2개로 설명되면 통과 */
function qxPumText(b,lab,TX){var r=String(b.ref||'').replace(/\s/g,''),m=r.match(/^(전기|통신|설비|건축|공통|유지|소방|소빙)?(\d{1,2}-\d{1,2}(?:-\d{1,3}){0,3})/);if(!m||!TX||/^(공통|건축)?8-[345]/.test(r))return null;var bk={'전기':'pum','통신':'pumt','소방':'pumf','소빙':'pumf','설비':'pumm','건축':'puma','공통':'pumg','유지':'pumu'}[m[1]||'전기'];if(!bk)return null;
  var T=TX(bk,m[2]);if(/^pum[ga]$/.test(bk)){var T2=TX(bk==='puma'?'pumg':'puma',m[2]);if(bk==='puma'&&T2&&/콘크리트|거푸집|철근/.test(T2.t+b.n)){T=T2;bk='pumg'}}if(!T)return null;if(!T.ns){var ix=T.b.search(PM_NT),tb=ix>0?T.b.slice(0,ix):T.b;T.ns=(tb.match(/\d*\.\d+|\d+/g)||[]).map(Number).filter(function(v){return v>0&&v<60});T.fs=[1];(T.b.match(/(\d{1,3}(?:\.\d+)?)\s*%/g)||[]).forEach(function(x){var v=parseFloat(x)/100;if(v>0){T.fs.push(v);T.fs.push(1+v);if(v<1)T.fs.push(1-v)}});[.9,1.2,1.3,2.6/3,.85,.7,.5,.3].forEach(function(v){T.fs.push(v)});T.fs=T.fs.filter(function(v,i,a){return a.indexOf(v)===i});if(/일당\)/.test(T.b)){var dy=[];(tb.match(/\d*\.?\d+/g)||[]).map(Number).forEach(function(q){if(q>=1.5&&q<=2000)[1,2,3,4,5].forEach(function(n){dy.push(n/q)})});T.dy=dy}}
  var bad=[];b.comps.forEach(function(c){if(c.u!=='인'||!c.q)return;var ok=false;for(var i=0;i<T.ns.length&&!ok;i++)for(var j=0;j<T.fs.length&&!ok;j++){var v=T.ns[i]*T.fs[j];[1,.1,.01,.001].forEach(function(dv){if(Math.abs(v*dv-c.q)<=Math.max(6e-5,c.q*.004)||dv<.1&&Math.abs(Math.floor(v*dv*1e4+1e-6)/1e4-c.q)<1e-9)ok=true});if(!ok)for(var k=j;k<T.fs.length&&!ok;k++)if(Math.abs(v*T.fs[k]-c.q)<=Math.max(6e-5,c.q*.002))ok=true}
    if(!ok&&T.dy)for(var a=0;a<T.dy.length&&!ok;a++)for(var g=0;g<T.fs.length&&!ok;g++)if(Math.abs(T.dy[a]*T.fs[g]-c.q)<=Math.max(5.1e-4,c.q*.006))ok=true;
    if(!ok)for(var y=2;y<=10&&!ok;y++)if(T.ns.some(function(v){return Math.abs(v*y-c.q)<1e-4}))ok=true;
    if(!ok)bad.push({n:c.n,q:c.q,p:c.lp||c.tp||0})});return {bad:bad,ref:(m[1]||'전기')+' '+m[2],key:'L:'+bk+':'+m[2]}}

/* 관급 자재는 내역서에 두 줄로 적힌다: '조명기구-@관급자재'(다는 품만) + 관급 구역의 '조명기구'(비고 도급자관급·관급자관급, 자재값) → 꼬리를 떼면 같은 품목이고, 수량은 한 번만 센다 */
function qxNm(n){return String(n==null?'':n).replace(/\s*-\s*\*?\s*@.*$/,'').trim()}
function qxGv(i){return i.gov||/관급/.test(i.memo||'')}
/* 산출서 → 집계표 → 내역서를 품목 하나로 이어 본다(재료코드 우선, 공종별) — 옛 s2j·j2n 두 검사를 한 줄로 */
function qxChain(files,D){var big=function(a,b){var A={},n=0,m=0;for(var i=0;i<a.length-1;i++){A[a.substr(i,2)]=1;m++}for(i=0;i<b.length-1;i++){if(A[b.substr(i,2)])n++}return n*2/(m+b.length-1||1)};var out=[],nz=function(x){return String(x==null?'':x).normalize('NFKC').replace(/[\s\u3000]+/g,'').toLowerCase()},ns=function(x){return nz(x).replace(/^[\d.\-]+/,'').replace(/[-–](수량산출.*)$/,'')};
  var M={},SM={};files.forEach(function(F){(F.parts||[]).forEach(function(p){if(p.sem)SM[F.disc]=1})});files.forEach(function(F){(F.parts||[]).forEach(function(p){if(!/^(san|jip|fsan|fjip)$/.test(p.role))return;var d=M[F.disc]||(M[F.disc]={R:[],code:{},nm:{},san:0,jip:0,sem:SM[F.disc]}),secs=Object.keys((D[F.disc]||{nae:[]}).nae.reduce(function(a,i){a[i.sec]=1;return a},{})).map(function(s){return [ns(s),s]}).sort(function(a,b){return b[0].length-a[0].length}),
      find=function(t){if(p.sem){var no=String(t).match(/^\s*0*(\d+)\s*\./),tk=ns(t).replace(/\(.*$/,''),bs=0,b='';secs.forEach(function(s){var n2=s[1].match(/(?:^|\s)0*(\d+)\s*\./),v=big(s[0],tk)+(no&&n2&&no[1]===n2[1]?.35:0);if(v>bs){bs=v;b=s[1]}});if(bs>.6)return b}t=ns(t);for(var i=0;i<secs.length;i++)if(secs[i][0]&&t.indexOf(secs[i][0])>=0)return secs[i][1];return ''},R=p.rows,sec=/^f/.test(p.role)?find(p.sheet):'';for(var h=0;h<=p.h&&!/^f/.test(p.role);h++){var f0=find(qS(R[h]||[],0));if(f0)sec=f0}
    if(p.role==='san'||p.role==='fsan')d.san++;else d.jip++;
    for(var i=p.h+1;i<R.length;i++){var r=R[i]||[],s=qSec(r),o=null;
      if(p.role==='san'||p.role==='jip'){var h0=qS(r,0);if(s||(/공사/.test(h0)&&!qS(r,1)&&!qS(r,6))){var f=p.sem?'':find(s||h0);if(f)sec=f;continue}
        if(p.role==='san'){if(!qS(r,6)||/품\s*명/.test(qS(r,6)))continue;o={t:'a',c:qS(r,5),n:qS(r,6),s:qS(r,7),q:qNum(r[11])||0,q2:qNum(r[11])||0}}
        else{if(h0==='재료코드'||!qS(r,1))continue;o={t:'j',c:h0,n:qS(r,1),s:qS(r,2),q:qNum(r[4])||0,q2:qNum(r[6])||0};d.nm[nz(o.n+o.s)]=1;if(o.c&&!d.code[o.c])d.code[o.c]=nz(o.n+o.s)}}
      else{var nm=qS(r,0);if(!nm||s||/^\[/.test(nm))continue;if(p.role==='fsan'){var raw=qNum(r[7]),po=qNum(r[9]);if(raw==null&&po==null)continue;o={t:'a',n:nm,s:qS(r,1),q:raw||0,q2:po!=null?po:raw||0}}else{var q=qNum(r[4]),p2=qNum(r[6]);if(q==null&&p2==null)continue;o={t:'j',n:nm,s:qS(r,1),q:q||0,q2:p2!=null?p2:q||0}}}
      if(o){o.sec=sec;o.row=qR(r,i);d.R.push(o)}}})});
  Object.keys(M).forEach(function(dk){var d=M[dk],N=D[dk]?D[dk].nae:[],I={},hasN=N.length>0,g=function(k,o){return I[k]=I[k]||{n:o.n,s:o.s,S:{},a:0,a2:0,j:0,j2:0,d:0,g:0,na:0,nj:0,nd:0,up:0,rows:[]}},sc=function(o,s){return o.S[s]=o.S[s]||{a2:0,j2:0,d:0}};
    d.R.forEach(function(o){var k=d.sem?sfKey(o.n,o.s):nz(o.n+o.s);if(!k)return;if(!d.sem&&o.t==='a'&&!d.nm[k]&&o.c&&d.code[o.c])k=d.code[o.c];var x=g(k,d.sem?{n:k.replace(/^\w+ /,''),s:''}:o),z=sc(x,o.sec);if(o.t==='a'){x.a+=o.q;x.a2+=o.q2;x.na++;z.a2+=o.q2;if(x.rows.length<3)x.rows.push(o.row)}else{x.j+=o.q;x.j2+=o.q2;x.nj++;z.j2+=o.q2;x.n=o.n;x.s=o.s}});
    N.forEach(function(i){var n0=qxNm(i.n),k=d.sem?sfKey(n0,i.s):nz(n0+i.s),gv=qxGv(i);if(!k)return;var x=I[k];if(!x){if(gv||!d.jip&&!d.san)return;x=g(k,d.sem?{n:k.replace(/^\w+ /,''),s:''}:{n:n0,s:i.s})}if(gv){x.g+=i.q;return}x.d+=i.q;x.nd++;sc(x,i.sec).d+=i.q;if(i.tp>0)x.up=i.tp});
    Object.keys(I).forEach(function(k){var x=I[k],tol=function(v){return Math.max(1,Math.abs(v)*.006)},t2=function(v){return Math.max(1,Math.abs(v)*.001)/* 집계에서 1 미만을 버리거나 올린 것 */},f=function(v){return (+v.toFixed(2)).toLocaleString()};
      var hasA=d.san>0,hasJ=d.jip>0,e1=hasA&&hasJ&&(x.na||x.nj)?Math.abs(x.a-x.j)>t2(x.j)&&Math.abs(x.a2-x.j2)>t2(x.j2):false,ref=hasJ?x.j2:x.a2,ref0=hasJ?x.j:x.a,has=hasJ?x.nj:x.na;
      var e2=hasN&&(has||x.nd)&&!(x.g&&!x.d)&&Math.abs(ref-x.d)>tol(ref)&&Math.abs(ref0-x.d)>tol(ref0);
      if(!has&&!x.na&&x.nd){if(/식|구성/.test('')||!(hasA||hasJ))return}
      if(!e1&&!e2)return;
      var ok2=hasN&&hasA&&x.na&&Math.abs(x.d-x.a2)<=Math.abs(x.d-x.j2)&&(Math.abs(x.a-x.d)<=tol(x.a)||Math.abs(x.a2-x.d)<=tol(x.a2)),exp=x.na&&hasA?(x.j?x.a2*(x.j2/x.j||1):x.a2):ref,won=0,why,lv='bad';
      if(ok2&&e1){why='집계표만 달라요 — 산출서와 내역서는 같으니 금액 영향은 없고 집계표만 고치면 돼요';lv='info'}
      else{won=(x.d-exp)*x.up;var L=[];Object.keys(x.S).forEach(function(s){var z=x.S[s],w=hasJ?z.j2:z.a2;if(s&&Math.abs(w-z.d)>tol(w))L.push((s.replace(/^[\d.\-\s]+/,'')).slice(0,14)+' '+f(w)+'→'+f(z.d))});
        why=!x.nd&&hasN?'내역서에 없음 — 빠졌는지, 다른 이름으로 들어갔는지':!x.na&&hasA&&!x.nj&&hasJ?'산출서·집계표에 없음 — 근거 수량이 없어요':!x.na&&hasA?'산출서에 없음':e2&&!e1?'내역서만 달라요':e1&&!e2?'집계표·내역서는 같고 산출서만 달라요':'셋 다 달라요';
        if(e1&&!e2){L=[];Object.keys(x.S).forEach(function(s){var z=x.S[s];if(s&&Math.abs(z.a2-z.j2)>t2(z.j2))L.push(s.replace(/^[\d.\-\s]+/,'').slice(0,14)+' 산출서 '+f(z.a2)+' ↔ 집계표 '+f(z.j2))})}
        if(L.length&&L.length<=4)why+=' ('+L.join(', ')+')'}
      out.push({id:!x.nd&&hasN?'miss':!has&&!x.na?'nosrc':'dif',lv:lv,w:dk+(x.rows.length?' · 산출서 '+x.rows.join(',')+'행':''),m:x.n+' '+x.s,a:(hasA?'산출서 '+f(x.a)+(Math.abs(x.a2-x.a)>.01?'(할증 후 '+f(x.a2)+')':''):'')+(hasJ?(hasA?' → ':'')+'집계표 '+f(x.j)+(Math.abs(x.j2-x.j)>.01?'(할증 후 '+f(x.j2)+')':''):'')+(hasN?' → 내역서 '+f(x.d):''),b:why,won:won,sg:won?1:0,_dk:dk,_k:nz(x.n),_n0:x.n,_s0:x.s,_q:x.d||ref})})});
  /* 이름만 바뀐 것: 한쪽은 내역에 없음, 다른 쪽은 산출 근거 없음인데 수량이 같고 이름이 비슷 → 한 줄로 */
  var ms=out.filter(function(o){return o.id==='miss'}),nsr=out.filter(function(o){return o.id==='nosrc'});
  /* 견줄 때 보는 규격 수(이름 속 수·전압은 빼고) · 이음쇠 종류 */
  var szs=function(o){var t=String(/\d/.test(o._s0||'')?o._s0:o.m).normalize('NFKC');return (t.replace(/ks\s*d?\s*\d{4}|0\.6\s*\/\s*1\s*kv|450\s*\/\s*75[0o]\s*v?/gi,'').match(/\d+(?:\.\d+)?/g)||[]).map(Number).filter(function(v,i,a){return a.indexOf(v)===i}).sort(function(a,b){return a-b}).join()},
    fit=function(m){var t=String(m).replace(/\s/g,''),q=t.match(/엘보|리듀[서샤]|소켓|유니온|니플|플랜지|캡|백티|흑티|티이|커플링/),d=(t.match(/(?:[DΦφ]|\*)(\d{2,3})/g)||[]).map(function(x){return +x.replace(/\D/g,'')});return q&&d.length?q[0].replace(/[백흑]티|티이/,'티')+(/용접/.test(t)?'용접':/나사/.test(t)?'나사':'')+Math.max.apply(null,d):''};
  /* 이음쇠: 산출서는 D32*25처럼 양쪽 지름으로, 내역은 큰 지름 하나로 적는다 → 큰 지름으로 묶어 수량이 같으면 같은 것 */
  var FT={};ms.concat(nsr).forEach(function(o){var k=fit(o.m);if(!k)return;var g=FT[o._dk+k]||(FT[o._dk+k]={a:[],b:[]});(o.id==='miss'?g.a:g.b).push(o)});Object.keys(FT).forEach(function(k){var g=FT[k],sm=function(L){return L.reduce(function(a,o){return a+o._q},0)};if(g.a.length&&g.b.length&&Math.abs(sm(g.a)-sm(g.b))<.6)g.a.concat(g.b).forEach(function(o){o.z=1})});
  /* 무선 AP처럼 '네트워크설비 1식'(관급)에 들어 있을 만한 기구: 빠진 것이 아니라 명세서와 맞춰 볼 것. 전선·관·박스는 묶음에 숨기지 않는다 */ms.forEach(function(o){var k=cxKind(o._n0);if(!CX_CNT.test(k)||/케이블|전선|CABLE|WIRE|배관|박스|덕트|트레이/i.test(o._n0))return;var b=(D[o._dk]||{nae:[]}).nae.filter(function(i){return /설비/.test(i.n)&&/식/.test(i.u||'')&&i.q<=1&&cxInSet(i,k,o._n0)})[0];if(b){o.lv='info';o.won=0;o.sg=0;o.b='내역에는 ‘'+qxNm(b.n)+' 1식’으로 묶여 있어요. 관급·견적 명세서의 수량과 맞춰 보세요'}});
  /* '콘크리트박스 커버'가 '콘크리트박스(커버포함)'에 든 것 */ms.forEach(function(o){if(/커버/.test(o.m)&&!/포함/.test(o.m)&&nsr.some(function(p){return p._dk===o._dk&&/커버\s*포함/.test(p.m)&&(/4각/.test(p.m)===/4각/.test(o.m))}))o.z=1});
  ms.forEach(function(o){if(o.z)return;var best=null,bs=.45,so=szs(o),fo=fit(o.m);nsr.forEach(function(p){if(p.z||p._dk!==o._dk||Math.abs(p._q-o._q)>Math.max(1,o._q*.12))return;var eq=Math.abs(p._q-o._q)<=Math.max(.6,o._q*.006),same=so===szs(p);if(fo&&fit(p.m)&&fo!==fit(p.m))return;if(!same&&big(nz(o._n0),nz(p._n0))<.7&&!(eq&&/[㎟]/.test(o.m+p.m)))return;var s=big(nz(o.m),nz(p.m))+(eq&&so&&same?.3:0);if(s>bs){bs=s;best=p}});
    if(best){best.z=1;o.id='dif';o.lv='info';o.won=0;o.sg=0;var sm=so===szs(best);if(sm&&Math.abs(best._q-o._q)<=Math.max(.6,o._q*.006))o._nm=[String(o._n0).trim(),String(best._n0).trim()];else if(!sm)o.lv='bad';o.b='내역서에는 '+best.m.trim()+' '+best._q+(sm?' — 이름만 다른지 확인':' — 수량은 같은데 규격이 달라요. 어느 쪽이 맞는지 확인')}});
  ms.forEach(function(o){if(o.id!=='miss'||o.z)return;var best=null,bs=.72;nsr.forEach(function(p){if(p.z||p._dk!==o._dk)return;var s=big(nz(o.m),nz(p.m));if(s>bs){bs=s;best=p}});if(best){best.z=1;o.id='dif';o.won=best.won;o.sg=1;o.b='내역서에는 '+best.m+' '+best._q+'(으)로 들어가 있어요 — 규격·수량이 바뀌었는지 확인'}});
  /* 이름만 다르고 규격·수량이 같은 것이 여럿이면 한 줄로 묶는다 */
  Object.keys(M).forEach(function(dk){var L=out.filter(function(o){return o._nm&&o._dk===dk&&!o.z});if(L.length<4)return;var P={};L.forEach(function(o){var k=o._nm.join(' → ');P[k]=(P[k]||0)+1;o.z=1});var K=Object.keys(P).sort(function(a,b){return P[b]-P[a]});out.push({id:'dif',lv:'info',w:dk,m:'이름만 다르고 규격·수량은 같은 품목 '+L.length+'개',a:K.slice(0,4).map(function(k){return k+(P[k]>1?' ('+P[k]+'가지)':'')}).join(' / ')+(K.length>4?' 외 '+(K.length-4):''),b:'산출서 → 내역서 이름이에요. 같은 자재인지 확인',won:0,sg:0,_dk:dk})});
  return out.filter(function(o){return !o.z})}
/* 되풀이되는 방을 두 번 곱함: '화장실 ×3'으로 배수를 곱한 덩어리를 똑같이(배관 길이까지) 여러 번 적은 것 → 3곳인데 9곳분. 배수가 1인 되풀이(층마다 같은 교실)는 정상이라 보지 않는다.
   여덟 줄 이상이 줄줄이 같고, 소수점 있는 길이가 셋 이상일 때만 */
function qxTwice(files,D){var out=[];(files||[]).forEach(function(F){(F.parts||[]).forEach(function(p){if(p.role!=='san')return;var R=[],sec='';for(var i=p.h+1;i<p.rows.length;i++){var r=p.rows[i]||[],n=qS(r,6),q=qNum(r[11]),m=qNum(r[9]),h0=qS(r,0);if(!n){if(h0&&/공사|설비/.test(h0))sec=h0;continue}if(q==null)continue;R.push({n:n,s:qS(r,7),u:qS(r,8),m:m||1,q:q,row:qR(r,i),sec:sec,k:[n,qS(r,7),m||1,Math.round(q*1000)].join('|')})}
    var pos={},N=R.length;for(i=N-1;i>=0;i--){if(R[i].m<2)continue;(pos[R[i].k]||(pos[R[i].k]=[])).push(i)}
    for(i=0;i<N;){var a=R[i],b=null;if(a.m>1)(pos[a.k]||[]).forEach(function(j){var per=j-i;if(per<8||i+per*2>N||per>600)return;var k=1;for(;i+per*(k+1)<=N;k++){var same=true;for(var z=0;z<per;z++)if(R[i+z].k!==R[i+per*k+z].k||R[i+z].m<2||R[i+z].sec!==R[i+per*k+z].sec){same=false;break}if(!same)break}if(k<2)return;var L=R.slice(i,i+per),fr=0,sn={};L.forEach(function(x){var v=x.q/x.m;if(Math.abs(v-Math.round(v))>.004&&!sn[v]){sn[v]=1;fr++}});if(fr<3)return;if(!b||per*k>b.per*b.k||per*k===b.per*b.k&&per<b.per)b={per:per,k:k,L:L}});
      if(!b){i++;continue}var up={},won=0,sm={};((D[F.disc]||{}).nae||[]).forEach(function(it){var k=qxNm(it.n).replace(/\s/g,'')+'|'+String(it.s).replace(/\s/g,'');if(!(up[k]>0)&&it.tp>0)up[k]=it.tp});b.L.forEach(function(x){var e=x.q*(b.k-1),k=x.n.replace(/\s/g,'')+'|'+x.s.replace(/\s/g,''),w=e*(up[k]||0);won+=w;var o=sm[k]||(sm[k]={n:x.n,s:x.s,u:x.u,q:0,w:0});o.q+=e;o.w+=w});
      var T=Object.keys(sm).map(function(k){return sm[k]}).sort(function(x,y){return y.w-x.w||y.q-x.q}),dv=T.filter(function(o){return /콘센트|스위치$|기구|감지기|스피커|유니트|유도등/.test(o.n)}).slice(0,2),ls=T.filter(function(o){return dv.indexOf(o)<0}).slice(0,3-Math.min(1,dv.length));
      out.push({id:'rep',lv:'bad',w:F.disc+' · 산출서 '+b.L[0].row+'~'+R[i+b.per*b.k-1].row+'행',m:'×'+b.L[0].m+'으로 곱한 산출이 '+b.k+'번 겹쳐 적힘',a:'배관 길이까지 똑같은 '+b.per+'줄이 '+b.k+'번 · 줄마다 ×'+b.L[0].m+' → '+b.k*b.L[0].m+'곳분',b:'같은 방이 '+b.L[0].m+'곳이면 한 번만 적어야 해요. 더 잡힌 것: '+dv.concat(ls).map(function(o){return o.n+' '+o.s.replace(/매입-접지형,\s*15A\s*250V\s*/,'')+' '+(+o.q.toFixed(1)).toLocaleString()+(o.u||'')}).join(', '),won:won,sg:1,rq:b.L.map(function(x){return {n:x.n,s:x.s,q:x.q*(b.k-1)}}),_dk:F.disc,_k:'rep'+b.L[0].row});i+=b.per*b.k}})});return out}
/* 옛 검사(산출→집계→내역 등)에도 금액 영향을 붙인다 */
function qxWon(C,D){var UP={},MU={},nk=function(x){return String(x).replace(/\s+/g,'')};Object.keys(D).forEach(function(dk){var d=D[dk];d.nae.forEach(function(it){var k=dk+nk(it.n+it.s);if(!(UP[k]>0)&&it.tp>0)UP[k]=it.tp;MU[k]=(MU[k]||0)+(it.no==null?it.q:0)});d.blk.forEach(function(b){var u=d.use[b.no]||0;b.comps.forEach(function(c){if(c.u==='인'||c.u==='식'||c.x)return;var k=dk+nk(c.n+c.s);MU[k]=(MU[k]||0)+c.q*u})})});
  var num=function(s){var m=String(s).replace(/,/g,'').match(/-?\d+(?:\.\d+)?/);return m?+m[0]:null};
  C.forEach(function(c){if(c.qx)return;c.items.forEach(function(x){if(x.won!=null)return;var dk=String(x.w).split(' · ')[0],k=dk+nk(x.m);
    if(/^(gov)$/.test(c.id)){var a=num(String(x.a).replace(/^\D+/,'')),b=num(String(x.b).replace(/^\D+/,'')),p=UP[k];if(a!=null&&b!=null&&p)x.won=Math.abs(a-b)*p}
    else if(c.id==='price'){var a2=num(String(x.a).replace(/^\D+/,'')),b2=num(String(x.b).replace(/^\D+/,'')),q=MU[k];if(a2&&b2&&q)x.won=(a2-b2)*q}
    else if(c.id==='amt'){var m=String(x.a).replace(/,/g,'').match(/단가\s*(-?[\d.]+)\s*×\s*(-?[\d.]+)/),b3=num(String(x.b).replace(/^\D+/,''));if(m&&b3!=null)x.won=Math.abs(+m[1]*+m[2]-b3)}});
    c.items.sort(function(a,b){return Math.abs(b.won||0)-Math.abs(a.won||0)})});return C}
/* 판정(정상 / 의견서에) — 이 기기와 동기화 */
function qxV(){try{return JSON.parse(localStorage.getItem('ed-qxv')||'{}')||{}}catch(e){return {}}}
function qxVset(k,v){var o=qxV();if(v)o[k]={v:v,t:Date.now()};else delete o[k];var ks=Object.keys(o);if(ks.length>1200)ks.sort(function(a,b){return o[a].t-o[b].t}).slice(0,ks.length-1000).forEach(function(x){delete o[x]});try{localStorage.setItem('ed-qxv',JSON.stringify(o))}catch(e){}try{syncKick()}catch(e){}}
function qxKey(c,x){return strHash(c.id+'|'+x.m+'|'+x.a+'|'+x.b).split('.')[0]}
function qxRank(C){var out=[],V=qxV();C.forEach(function(c){var lv0=c.lv.trim();c.items.forEach(function(x){var lv=x.lv||lv0,w=Math.abs(x.won||0),sc=Math.max(w,lv==='bad'?60000:lv==='warn'?15000:0)*(lv==='info'?.25:lv==='warn'?.8:1)*(x.soft?.4:1);x._k=qxKey(c,x);x._v=(V[x._k]||{}).v||'';if(sc>0)out.push({c:c,x:x,sc:sc})})});
  out.sort(function(a,b){return b.sc-a.sc});var per={};return out.filter(function(o){if(o.x._v==='ok')return false;per[o.c.id]=(per[o.c.id]||0)+1;o.more=per[o.c.id];return per[o.c.id]<=(o.c.id==='chain'?20:6)})}
function qxWonS(x){var w=Math.round(x.won||0);if(!w)return '';return (x.sg?'':'약 ')+Math.abs(w).toLocaleString()+'원'+(x.sg?(w>0?' 많음':' 적음'):'')}
function qxRowHtml(o,i){var x=o.x,c=o.c;return '<div class="qx-r'+(x._v==='rep'?' rep':'')+'"><div class="qx-n">'+(i+1)+'</div><div class="qx-b"><div class="qx-t"><b>'+esc(x.m||c.t)+'</b>'+(qxWonS(x)?'<em>'+esc(qxWonS(x))+'</em>':'')+'</div><div class="qx-c">'+esc(x.a)+'<br>'+esc(x.b)+'</div><div class="mini">'+esc(c.t)+' · '+esc(x.w)+'</div><div class="qx-a">'+
  '<button type="button" data-qv="rep" data-qk="'+x._k+'" class="'+(x._v==='rep'?'on':'')+'">의견서에</button><button type="button" data-qv="ok" data-qk="'+x._k+'">정상</button>'+(x.bk?'<button type="button" data-qb="'+esc(x.bk[0])+'|'+x.bk[1]+'">일위대가</button>':'')+(x.ref&&typeof x.ref==='string'?'<button type="button" data-kec="'+esc(x.ref)+'">품셈 원문</button>':'')+'</div></div></div>'}
function qxPumSum(D){var o={ok:0,bad:0,no:0,by:{}};Object.keys(D).forEach(function(dk){D[dk].blk.forEach(function(b){if(!b.comps.some(function(c){return c.u==='인'}))return;if(/8-[345]/.test(b.ref||'')&&/공통|건축/.test(b.ref||''))return;if(b.pq&&b.res){if(b.res.some(function(r){return r.u!=null&&(!r.fit||r.fit.miss.length)}))o.bad++;else o.ok++}else if(b.px){if(b.px.bad.length)o.bad++;else o.ok++}else{o.no++;var k=(String(b.ref||'').match(/^(통신|소[방빙]|[가-힣A-Z]*)/)||['',''])[1]||'품셈 안 적힘';k=k==='소빙'?'소방':k;o.by[k]=(o.by[k]||0)+1}})});return o}
function qxCard(){var X=S.qx;if(!X||!S.qaRes)return '';var D=X.D,ds=Object.keys(D),nb=ds.reduce(function(a,k){return a+D[k].blk.length},0),nn=ds.reduce(function(a,k){return a+D[k].nae.length},0);if(!nn&&!nb)return '';
  var R=qxRank(S.qaRes),show=S.qxAll?60:12,V=qxV(),okN=0;S.qaRes.forEach(function(c){c.items.forEach(function(x){if(x._v==='ok')okN++})});var P=qxPumSum(D),h='<div class="card qx-card"><div class="qx-h"><div><h2>먼저 볼 것</h2><div class="mini">내역 '+nn.toLocaleString()+'줄 · 일위대가 '+nb.toLocaleString()+'개를 다시 계산해 금액이 큰 것부터 '+R.length+'건</div></div></div>';
  h+=R.length?'<div class="qx-l">'+R.slice(0,show).map(qxRowHtml).join('')+'</div>'+(R.length>12?'<button type="button" class="qx-more" id="qxMore">'+(S.qxAll?'접기':'나머지 '+(R.length-12)+'건 더 보기')+'</button>':''):'<div class="qx-ok">의심되는 줄이 없어요. 계산·연결·품셈이 모두 맞아요.</div>';
  h+='<div class="g3 mk-act"><button type="button" class="primary" id="qxXl">검토의견 엑셀</button><button type="button" id="qxTx">업체에 보낼 글 복사</button>'+((S.qaFiles||[]).some(function(F){return F.parts.some(function(p){return p.role==='san'})})?'<button type="button" data-svq="">산출 근거 보기</button>':'')+(okN?'<button type="button" id="qxUn">정상으로 넘긴 '+okN+'건 되돌리기</button>':'')+'</div>';
  if(nb)h+='<div class="qx-p"><b>품셈 대조</b> 일위대가 '+(P.ok+P.bad+P.no)+'개 중 맞음 <b>'+P.ok+'</b>'+(P.bad?' · 확인 <b class="w">'+P.bad+'</b>':'')+(P.no?' · 대조 못 함 '+P.no+' <span class="mini">('+Object.keys(P.by).map(function(k){return esc(k)+' '+P.by[k]}).join(', ')+' — 품셈 절이 안 적혔거나 견적 품이라 눈으로 확인)</span>':'')+'</div>';
  var ub=udAll().L;h+='<div class="qx-p"><b>재료 단가</b> '+(ub.length?'‘'+esc(ub[0].name)+'’'+(ub.length>1?' 등':'')+'와 견줘 1.5배가 넘는 것을 위에 넣었어요':'교육청 일위대가·단가 엑셀을 넣어 두면 비싼 재료도 찾아요')+' <button type="button" class="linkbtn" id="qxUd">'+(ub.length?'자료 보기':'엑셀 넣기')+'</button></div>';
  var rt=[];ds.forEach(function(dk){(D[dk].ratio||[]).forEach(function(o){rt.push([dk,o])})});
  if(rt.length)h+='<details class="qx-rt"><summary>공종별 한눈표 (전선÷관, 기구↔박스)</summary><div class="qx-tw"><table><tr><th>공종</th><th>전선관 m</th><th>전선 m</th><th>관 1m당</th><th>케이블 m</th><th>콘센트·스위치</th><th>스위치박스</th><th>등기구</th><th>아웃렛박스</th></tr>'+rt.map(function(r){var o=r[1],f=function(v){return v?Math.round(v).toLocaleString():''},c=function(k){return o.bad.indexOf(k)>=0?' class="w"':''};return '<tr><td>'+esc(r[0]+' '+o.s.replace(/^[\d.\-\s]+/,''))+'</td><td>'+f(o.pipe)+'</td><td>'+f(o.wire)+'</td><td'+c('r')+'>'+(o.r?o.r.toFixed(1):'')+'</td><td>'+f(o.cable)+'</td><td'+c('d')+'>'+f(o.dev)+'</td><td'+c('d')+'>'+f(o.swb)+'</td><td'+c('l')+'>'+f(o.lum)+'</td><td'+c('l')+'>'+f(o.box)+'</td></tr>'}).join('')+'</table></div></details>';
  return h+'</div>'}
function qxRep(){var R=qxRank(S.qaRes||[]),r=R.filter(function(o){return o.x._v==='rep'});return r.length?r:R.filter(function(o){return (o.x.lv||o.c.lv.trim())!=='info'}).slice(0,20)}
function qxText(){return '[내역서 검토의견]\n'+qxRep().map(function(o,i){return (i+1)+'. '+(o.x.m||o.c.t)+'\n   - '+o.x.a+' / '+o.x.b+'\n   - 위치: '+o.x.w}).join('\n')+'\n\n위 내용을 확인하시어 수정하시거나, 산출 근거를 보내 주시기 바랍니다.'}
async function qxXlsx(){var R=qxRep(),X=S.qx,D=X.D,s2=[],s3=[];S.qaRes.forEach(function(c){c.items.forEach(function(x){s2.push([c.t,QA_LV[c.lv.trim()][1],x.m,x.a,x.b,x.w,Math.round(x.won||0)||'',x._v==='ok'?'정상':x._v==='rep'?'의견서':''])})});
  Object.keys(D).forEach(function(dk){D[dk].blk.forEach(function(b){if(!b.comps.some(function(c){return c.u==='인'}))return;var u=b.comps.filter(function(c){return c.u==='인'}).map(function(c){return c.n+' '+(+c.q.toFixed(4))}).join(', '),st='',bs='',by='';if(b.pq&&b.res){bs=b.res.map(function(r){return (r.nm||pqJob(b.pq,r.r))+' '+(+r.v.toFixed(5))}).join(', ');by=b.res.filter(function(r){return r.fit}).map(function(r){return r.fit.by.map(function(e){return e[1]}).join(' × ')}).filter(function(v,i,a){return v&&a.indexOf(v)===i}).join(' / ');st=b.res.some(function(r){return r.u!=null&&!r.fit})?'확인':b.res.some(function(r){return r.fit&&r.fit.miss.length})?'조건 확인':'맞음'}else if(b.px){st=b.px.bad.length?'확인':'맞음(원문 값)'}else st='대조 못 함';s3.push([dk,'호표 '+b.no,b.n,b.s||'',b.ref||'',u,bs,by,st])})});
  return xlsxBlob([xSheet('검토의견',['번호','구분','품목','내역서 내용','확인할 내용','위치','금액 영향(원)','조치 결과'],R.map(function(o,i){return [i+1,o.c.t,o.x.m,o.x.a,o.x.b,o.x.w,Math.round(o.x.won||0)||'','']}),'내역서 검토의견 ('+ymd()+')',[6,18,32,34,44,30,14,18]),xSheet('전체 결과',['검사','등급','품목','값1','값2','위치','금액 영향(원)','판정'],s2,'자동 검산 전체 결과',[18,10,34,34,40,32,14,10]),xSheet('품셈 대조',['공종','호표','품명','규격','적힌 품셈','적힌 품(인)','품셈 표값(인)','곱한 비율','결과'],s3,'일위대가 품 ↔ 표준품셈',[8,10,28,26,14,30,26,30,12])])}
/* 일위대가 한 장 보기 */
function qxSheet(dk,no){var b=S.qx&&S.qx.D[dk]&&S.qx.D[dk].by[no];if(!b)return;closeSheet();var f=function(v){return v?(Math.round(v*10)/10).toLocaleString():''},u=S.qx.D[dk].use[no]||0,ov=document.createElement('div');ov.className='esheet';
  ov.innerHTML='<div class="es-box gv-box"><div class="es-head"><span class="es-ic">'+ico('layers')+'</span><div><b>'+esc(b.n+' '+(b.s||''))+'</b><div class="mini">'+esc(dk+' 일위대가 호표 '+no+(b.ref?' · '+b.ref:''))+(u?' · 내역에서 '+(+u.toFixed(2)).toLocaleString()+' '+esc(b.u||''):'')+'</div></div><button type="button" id="qxX">✕</button></div><div class="qx-tw"><table class="qx-iw"><tr><th>품명</th><th>규격</th><th>단위</th><th>수량</th><th>단가</th><th>재료비</th><th>노무비</th><th>경비</th></tr>'+b.comps.map(function(c){return '<tr'+(c.u==='인'?' class="l"':'')+'><td>'+esc(c.n)+'</td><td>'+esc(c.s)+'</td><td>'+esc(c.u)+'</td><td>'+(+c.q.toFixed(5))+'</td><td>'+f(c.tp||c.lp||c.mp)+'</td><td>'+f(c.ma)+'</td><td>'+f(c.la||(c.u==='인'?c.ta:0))+'</td><td>'+f(c.ea)+'</td></tr>'}).join('')+(b.sum?'<tr class="s"><td colspan="5">합계</td><td>'+f(b.sum.m)+'</td><td>'+f(b.sum.l)+'</td><td>'+f(b.sum.e)+'</td></tr>':'')+'</table></div>'+
   (b.pq?'<div class="qx-p"><b>품셈 '+esc(pqNm(b.pq)+' '+b.pq.lab)+'</b><br>'+(b.res||[]).map(function(r){return esc((r.nm||pqJob(b.pq,r.r)))+': 표값 '+(+r.v.toFixed(5))+(r.u==null?' — 일위대가에 없음':' → 적힌 품 '+(+r.u.toFixed(5))+(r.fit?(r.fit.by.length?' = '+r.fit.by.map(function(e){return esc(e[1])}).join(' × '):' (그대로)')+(r.fit.miss.length?' <b class="w">· '+r.fit.miss.map(function(e){return esc(e[1])}).join(', ')+' 안 곱해짐</b>':' ✓'):' <b class="w">· 해설 비율로 설명 안 됨</b>'))}).join('<br>')+'</div>':b.px?'<div class="qx-p"><b>'+esc(b.px.ref)+'</b> '+(b.px.bad.length?'<b class="w">표에서 못 찾은 품: '+esc(b.px.bad.map(function(x){return x.n+' '+x.q}).join(', '))+'</b>':'원문 표의 값으로 설명됨 ✓')+'</div>':'')+
   '<div class="g3 mk-act">'+(b.pq?'<button type="button" class="primary" data-kec="'+esc(pqRef(b.pq))+'">품셈 원문</button>':b.px?'<button type="button" class="primary" data-kec="'+esc(b.px.key)+'">품셈 원문</button>':'')+'</div></div>';document.body.appendChild(ov);S.m3dClose=closeSheet;$('qxX').addEventListener('click',closeSheet);ov.addEventListener('click',function(e){if(e.target===ov)closeSheet()});ov.querySelectorAll('[data-kec]').forEach(function(x){x.addEventListener('click',function(){closeSheet();openKEC(x.dataset.kec)})})}
function QXTXT(k,n){var i=KEC&&KEC.idx?KEC.idx['L:'+k+':'+n]:null;return i!=null?KEC.c[i]:null}
var _qaRun11=qaRun;qaRun=function(files){var C=_qaRun11(files);try{var X=qxRun(files,KEC?QXTXT:null);S.qx=X;var ch=qxChain(files,X.D),tw=qxTwice(files,X.D),od=cfOdd(files,X.D);X.tw=tw;C=C.filter(function(c){return c.id!=='s2j'&&c.id!=='j2n'});if(ch.length||(files||[]).some(function(f){return f.parts.some(function(p){return /^(san|jip|fsan|fjip)$/.test(p.role)})}))X.C.unshift({id:'chain',t:'산출서 → 집계표 → 내역서',d:'같은 품목(재료코드·이름)의 수량이 산출서 합계 → 집계표 → 내역서로 그대로 넘어왔는지, 다르면 어느 공종에서 어긋났는지. 관급자재 구역은 빼고 봐요.',ref:[],lv:'bad',qx:1,items:ch});if(od.length)X.C.unshift({id:'odd',t:'같은 회로인데 기구 수만 다름',d:'줄 차례·박스·커넥터 수까지 똑같은 회로가 여러 번 나오는데 한 곳만 기구 수가 다른 곳이에요.',ref:[],lv:'bad',qx:1,items:od});if(tw.length)X.C.unshift({id:'rep',t:'되풀이되는 방을 두 번 곱함',d:'화장실·교실처럼 같은 방을 ×3으로 곱해 놓고, 똑같은 산출을 층마다 또 적은 곳이에요.',ref:[],lv:'bad',qx:1,items:tw});C=X.C.concat(C);qxWon(C,X.D);qxRank(C)}catch(e){S.qx=null;try{console.error(e)}catch(x){}}
  if(!KEC&&(files||[]).some(function(f){return (f.parts||[]).some(function(p){return p.role==='ilwi'})}))loadKEC().then(function(){if(S.qaFiles===files||S.qaFiles&&S.qaFiles.length===files.length){S.qaRes=qaRun(S.qaFiles);if(S.tab==='qa')renderQA()}},function(){});return C};
var _renderQA11=renderQA;renderQA=function(){_renderQA11.apply(this,arguments);var box=$('v-qa');if(!box||!S.qaRes||!S.qaRes.length)return;var h=qxCard();if(!h)return;var t=box.querySelector('.qa-tiles'),w=document.createElement('div');w.innerHTML=h;var card=w.firstChild;if(t)t.parentNode.insertBefore(card,t);else box.appendChild(card);bindJumps(card);
  card.querySelectorAll('[data-qv]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.qk,v=b.dataset.qv,on=b.classList.contains('on');qxVset(k,on?'':v);var y=window.scrollY;renderQA();window.scrollTo(0,y);if(v==='ok')snack('정상으로 넘겼어요.','되돌리기',function(){qxVset(k,'');renderQA()})})});
  card.querySelectorAll('[data-qb]').forEach(function(b){b.addEventListener('click',function(){var a=b.dataset.qb.split('|');qxSheet(a[0],+a[1])})});
  if($('qxUd'))$('qxUd').addEventListener('click',function(){udSheet()});var m=$('qxMore');if(m)m.addEventListener('click',function(){S.qxAll=!S.qxAll;renderQA()});var u=$('qxUn');if(u)u.addEventListener('click',function(){var o=qxV();S.qaRes.forEach(function(c){c.items.forEach(function(x){if(x._v==='ok')delete o[x._k]})});localStorage.setItem('ed-qxv',JSON.stringify(o));renderQA()});
  $('qxXl').addEventListener('click',function(){busyBtn($('qxXl'),qxXlsx().then(function(bl){dlBlob(bl,'내역서_검토의견_'+ymd()+'.xlsx')}))});$('qxTx').addEventListener('click',async function(){toast(await clipCopy(qxText())?'복사했어요. 메일이나 카톡에 붙여 넣으세요.':'복사하지 못했어요.')})};

