/* ===================== v2 구조: 도면 세트(표준 목차) → 쪽별 시공요소 → 요소 카드(내역·시공·KS·근거) ===================== */
/* 전기 도면은 보통 이 순서·이름으로 나온다. 도면명(표제란)으로 유형을 정하고, 유형마다 나오는 시공요소를 미리 알고 있다 */
var SHEETS=[
 {k:'cover',ic:'',nm:'표지·도면목록',re:/표지|도면\s*목록|목\s*차|INDEX/i,what:'도면 세트의 목록. 목록표와 각 쪽 도면명이 같은지 봅니다.',look:['목록표와 쪽별 도면명·번호 일치','공종(전기·통신·소방) 구분'],el:[]},
 {k:'legend',ic:'',nm:'범례·주기·특기시방',re:/범례|기호|주기|특기|시방|일반\s*사항|LEGEND|SYMBOL/i,what:'도면 기호의 뜻과 공통 시공 조건(배관·배선 기본 규격, 가닥수 표기 등)을 정한 도면.',look:['기호 범례와 평면도 기호 일치','"표기 없는 배관·배선은 ○○" 같은 기본 규격','시방 내용이 KEC·KCS와 맞는지'],el:['hfix','cd','box']},
 {k:'demo',ic:'',nm:'철거',re:/철거/,what:'기존 설비 철거 범위. 고재 처리·재사용 자재 구분을 봅니다.',look:['철거 범위와 신설 범위 겹침','재사용 자재 표시','고재처리비 반영'],el:['fcv','elp']},
 {k:'sld',ic:'',nm:'수변전 단선결선도',re:/단선\s*결선|수\s*변\s*전|수전\s*설비|변전\s*설비|SKELETON|SINGLE\s*LINE/i,what:'한전 인입부터 변압기·배전반까지 전력 흐름과 보호기기를 한 장에 그린 도면.',look:['수전 용량·변압기 용량과 부하 산정','보호계전·차단기 정격 협조','계량(MOF)·접지 방식'],el:['swgr','tr','mccb','fcv','spd','earth']},
 {k:'riser',ic:'',nm:'전력간선 계통도',re:/간선\s*계통|전력\s*계통|계통도/,what:'배전반에서 각 분전반으로 가는 간선을 층·EPS 기준으로 그린 계통도.',look:['간선 규격(F-CV)과 차단기 정격 협조','전압강하(거리×전류)','보호도체(GV) 굵기'],el:['fcv','gv','mccb','panel','tray']},
 {k:'feeder',ic:'',nm:'전력간선 평면도(배치도)',re:/간선\s*(평면|배치)|전력\s*간선|간선도|트레이\s*(평면|배치)/,what:'간선 경로를 평면에 그린 도면. 트레이·배관 경로와 길이를 봅니다.',look:['간선 경로·길이(전압강하 계산 근거)','트레이 폭·점유율','방화구획 관통부 처리'],el:['tray','fcv','steel','box']},
 {k:'panel',ic:'',nm:'분전반 결선도·상세',re:/분전반|결선도|배전반|PANEL|판넬|MCC/i,what:'분전반마다 차단기 구성·회로·부하를 적은 도면(분전반 일람).',look:['분기 차단기 정격 vs 전선 굵기','누전차단기 대상 회로','예비 회로·부하 불평형'],el:['panel','mccb','elb','hfix','spd']},
 {k:'power',ic:'',nm:'동력설비',re:/동력|모터|MOTOR|제어반|펌프/i,what:'펌프·공조기 등 동력 부하의 전원·제어 배선.',look:['전동기 용량별 케이블·차단기','기동 방식','제어 배선'],el:['fcv','mccb','steel']},
 {k:'light',ic:'',nm:'전등설비 평면도',re:/전등|조명/,what:'등기구 배치와 점멸 회로, 배관·배선(가닥수 빗금)을 그린 평면도.',look:['전등표 수량 = 도면 기호 수 = 산출서','교실 조도 300 lx 이상','점멸 회로(창측 구분)'],el:['lum','led','dl','ceil','pend','wall','exit','sw','sensor','hfix','cd','flex','box']},
 {k:'outlet',ic:'',nm:'전열설비 평면도',re:/전열(?!교환)|콘센트/,what:'콘센트 배치와 분기 회로를 그린 평면도.',look:['콘센트 회로 수·누전차단기','습기 장소 방수형','교실 콘센트 수량'],el:['outlet','elb','hfix','cd','box']},
 {k:'hvac',ic:'',nm:'냉난방·환기 전원',re:/냉난방|난방|냉방|전열교환|공조|EHP|GHP|환기/i,what:'냉난방기·전열교환기 등 설비 전원 공급도.',look:['설비 용량별 전원 케이블·차단기','실외기 전원·접지'],el:['fcv','mccb','hfix','cd']},
 {k:'earth',ic:'⏚',nm:'접지·피뢰',re:/접지|피뢰|등전위|돌침/,what:'접지극·접지선·피뢰설비(수뢰부·인하도선)를 그린 도면.',look:['접지 방식(공통·통합)','피뢰설비 대상(높이 20 m 이상)','SPD 설치'],el:['earth','lpz','spd','gv']},
 {k:'pv',ic:'',nm:'태양광·신재생',re:/태양광|신재생|PV|연료전지|지열/i,what:'태양광 모듈 배치·인버터·계통연계 도면.',look:['설치 용량(공공 의무 비율)','모듈·인버터 인증','계통연계·접지'],el:['pvm','fcv','earth']},
 {k:'gen',ic:'',nm:'비상발전·UPS',re:/발전기|UPS|축전지|예비\s*전원|비상\s*전원/i,what:'비상발전기·UPS 용량과 비상부하 회로.',look:['비상부하 범위','전환 개폐기','배기·연료'],el:['gen','ups','fcv']},
 {k:'site',ic:'',nm:'옥외·인입·보안등',re:/옥외|보안등|가로등|인입|맨홀|지중|외등/,what:'한전 인입·옥외 배관(지중)·보안등 도면.',look:['지중 매설 깊이·표시','맨홀·핸드홀','보안등 회로'],el:['elp','mh','flood','fcv']},
 {k:'detail',ic:'',nm:'설치 상세도',re:/상세|DETAIL|설치도|단면/i,what:'기기 설치·지지·관통부 처리 같은 시공 상세.',look:['지지 간격·고정 방법','내진 버팀대','관통부 내화충전'],el:['tray','box','steel']},
 {k:'arch',ic:'',nm:'건축 참고(개요·마감표)',re:/개요|마감표|건축|구조/,what:'전기 도면 세트에 같이 들어 있는 건축 참고 자료(설계개요·실내재료마감표 등).',look:['천장 마감(매입등 가능 여부)','실 용도별 조도·콘센트 기준'],el:[]},
 {k:'weak',ic:'',nm:'약전·소방전기',re:/통신|방송|CCTV|소방|화재|유도등|비상조명|자동화재/,what:'통신·방송·소방 전기 설비(다른 공종) 도면.',look:['소방 배선 내화·내열','유도등·비상조명 위치'],el:['exit']},
 {k:'etc',ic:'',nm:'기타',re:/./,what:'유형을 정하지 못한 도면.',look:[],el:[]}
];
function sheetType(title){title=String(title||'');var c=title.replace(/\s+/g,'');for(var i=0;i<SHEETS.length;i++){var s=SHEETS[i];if(s.k!=='etc'&&(s.re.test(title)||s.re.test(c)))return s}return SHEETS[SHEETS.length-1]}
function sheetOf(k){return SHEETS.filter(function(s){return s.k===k})[0]}
/* 시공요소 사전: 설명 · 내역 품목(1개소에 보통 들어가는 것 — 이 프로젝트 산출서 구성 참고) · 품셈 · 시공 절차(사진) · KS · 근거 · 검토 · 감독 */
var KSU='https://www.google.com/search?q=';
var ELEM=[
 {id:'lum',ic:'',nm:'등기구(전등표 타입)',al:/조명기구|등기구/,what:'전등표(조명기구 일람)에 타입(A·B·C…)별로 정한 등기구. 타입마다 모양·W가 다르고 내역 품목도 타입별로 들어가요.',boq:['조명기구 본체(타입별, 관급자재인지 확인)','설치 방식에 따라: 매입등·다운라이트·직부등·펜던트 카드의 부속 참고','HFIX·박스·가요전선관'],pum:['L:pum:5-25-3'],pr:['5-25-3'],ks:[['KS C IEC 60598-1','등기구 — 일반 요구사항 및 시험']],ref:['K:234.1','L:sch:별표 2','L:en:제10조'],chk:['전등표 수량 = 도면 기호 수 = 산출서(검토 > 내역 대조)','전등표 W·광속 = 내역 규격','교실 평균 조도 300 lx 이상'],site:['납품 등기구가 승인 제품(W·광속·인증)과 같은지','점등 시험'],ph:'LED 조명기구 설치'},
 {id:'led',ic:'',nm:'LED 매입등(평판)',al:/매입|평판|M-?BAR/i,what:'천장재에 묻어 다는 평판형 LED 등기구. 교실·복도 주 조명.',boq:['조명기구 본체(관급인지 확인)','아우트렛박스 8각 또는 중형4각 54㎜ + 커버(평)','1종 금속제 가요전선관 16㎜ 비방수 1.5 m/개','박스커넥터 2개/개','HFIX 2.5㎟ (1.5+0.2) m × 가닥수'],pum:['L:pum:5-25-3','L:pumhs:5-25-3'],pr:['5-25-3'],ks:[['KS C IEC 60598-1','등기구 — 일반 요구사항 및 시험']],ref:['K:234.1','L:kds323010:4.3','L:sch:별표 2','L:en:제10조'],chk:['전등표 W·광속이 내역 규격과 같은지','교실 평균 조도 300 lx 이상(학교보건법)','고효율·KS 인증 제품'],site:['천장재에만 얹지 말고 별도 지지','가요전선관 길이·박스 고정','점등 시험(회로별)'],ph:'LED 매입등 설치 시공'},
 {id:'dl',ic:'',nm:'다운라이트',al:/D\/L|다운\s*라이트|DOWN\s*LIGHT/i,what:'천장에 구멍을 뚫어 묻는 원형 소형 등기구. 화장실·로비 등.',boq:['조명기구 본체','등기구 보강대(다운라이트용 1.0 m)','박스용 구멍따기','아우트렛박스 8각 + 커버','가요전선관 16㎜ 1.5 m·박스커넥터 2개','HFIX 2.5㎟ (1.5+0.2) m × 가닥수'],pum:['L:pum:5-25-3'],pr:['5-25-3'],ks:[['KS C IEC 60598-1','등기구 — 일반 요구사항 및 시험']],ref:['K:234.1'],chk:['기호가 생략된 도면이 있음(배선 끝 꺾임·작은 점으로만 표시)','습기 장소는 방습형'],site:['보강대 설치(천장재 처짐 방지)','타공 크기·위치'],ph:'다운라이트 보강대 시공'},
 {id:'ceil',ic:'',nm:'직부등',al:/직부/,what:'천장·벽 면에 바로 붙이는 등기구. 창고·EPS·계단 등.',boq:['조명기구 본체','아웃렛박스 8각(또는 4각) + 커버','HFIX 2.5㎟ 0.2 m × 가닥수'],pum:['L:pum:5-25-3'],pr:['5-25-3'],ks:[['KS C IEC 60598-1','등기구']],ref:['K:234.1'],chk:['박스 크기(8각·4각) 산출 일치'],site:['박스 고정·등기구 고정 나사'],ph:'직부등 설치'},
 {id:'pend',ic:'',nm:'펜던트등',al:/펜던트|PENDANT/i,what:'천장에서 줄·파이프로 매다는 등기구. 강당·다목적실 등.',boq:['조명기구 본체','달대·와이어(제품 포함 여부)','박스 + 커버','HFIX'],pum:['L:pum:5-25-3'],pr:['5-25-3'],ks:[['KS C IEC 60598-1','등기구']],ref:['K:234.1'],chk:['매다는 높이·하중','내진 고정(흔들림)'],site:['달대 고정 상태','낙하 방지'],ph:'펜던트 조명 시공'},
 {id:'wall',ic:'',nm:'벽부등',al:/벽부|BRACKET|브라켓/i,what:'벽에 붙이는 등기구. 계단·외벽 등.',boq:['조명기구 본체','박스 + 커버','HFIX'],pum:['L:pum:5-25-3'],pr:['5-25-3'],ks:[['KS C IEC 60598-1','등기구']],ref:['K:234.1'],chk:['외부는 방수형(IP 등급)'],site:['설치 높이 통일'],ph:'벽부등 설치'},
 {id:'flood',ic:'',nm:'투광등·보안등',al:/투광|보안등|가로등|FLOOD/i,what:'운동장·외부를 비추는 투광등, 옥외 보안등.',boq:['등기구','폴·기초(보안등)','방수 접속함','F-CV 옥외 케이블·지중관'],pum:['L:pum:5-26-4','L:pum:5-26-3'],pr:['5-26-4','5-26-3','5-28'],ks:[['KS C IEC 60598-1','등기구']],ref:['K:234.1'],chk:['조준(에이밍) 방향·눈부심','누전차단기 내장 접속함'],site:['기초 크기·앵커볼트','접지'],ph:'LED 투광등 설치'},
 {id:'exit',ic:'',nm:'유도등·비상조명등',al:/유도등|비상\s*조명|EXIT/i,what:'피난 방향을 알리는 유도등과 정전 시 켜지는 비상조명등(소방 설비).',boq:['유도등·비상조명등 본체(형식승인 제품)','박스 + 커버','내열 배선'],pum:[],pr:[],ks:[['KFI 형식승인','소방용품은 KS가 아니라 소방청 형식승인 대상']],ref:['L:f303:2.2','L:f304:2.1'],chk:['설치 위치·높이(NFTC 303·304)','상시 점등 회로'],site:['예비 전원 점검 스위치 작동','형식승인 표시'],ph:'피난구 유도등 설치'},
 {id:'sw',ic:'',nm:'스위치(점멸기)',al:/스위치|점멸|단로|3로|SW/i,what:'조명을 켜고 끄는 스위치. 도면 소문자(a·b·c)가 점멸 회로.',boq:['스위치(1구·2구·3로)','스위치박스 + 커버','HFIX'],pum:['L:pum:5-23'],pr:['5-23-나'],ks:[['KS C 8309','옥내용 소형 스위치류']],ref:['L:en:제10조'],chk:['창측 등 부분 점멸(에너지절약설계기준)','점멸 회로 a·b·c 대로 결선'],site:['설치 높이 통일','점등 구역 시험'],ph:'스위치 결선 시공'},
 {id:'sensor',ic:'',nm:'센서스위치',al:/센서|감지\s*스위치/,what:'사람을 감지해 자동으로 켜는 스위치. 화장실·계단 등.',boq:['센서스위치','박스','HFIX'],pum:['L:pum:5-26-7'],pr:['5-26-7'],ks:[],ref:[],chk:['감지 범위와 설치 위치'],site:['감지 시간 설정'],ph:'조명 센서스위치 설치'},
 {id:'outlet',ic:'',nm:'콘센트',al:/콘센트|RECEPT|C\.O|접지형/i,what:'전기 기기 전원을 꽂는 콘센트(일반·방수·바닥형).',boq:['콘센트(2구 접지형 등)','스위치박스(1개용) 또는 4각박스 + 커버','HFIX 2.5㎟(또는 4㎟)','CD관'],pum:['L:pum:5-23'],pr:['5-23-가'],ks:[['KS C 8305','배선용 꽂음 접속기']],ref:['K:234.5','K:211.2.4'],chk:['누전차단기 보호','습기 장소 방수형','한 회로 콘센트 수'],site:['극성·접지 시험','설치 높이'],ph:'콘센트 설치 시공'},
 {id:'panel',ic:'',nm:'분전반',al:/분전반|PANEL|L-?\d|LP-?\d/i,what:'간선을 받아 각 회로로 나누는 함(차단기 모음).',boq:['분전반 함(완제품 여부)','주차단기·분기차단기','부스바·단자','명판'],pum:['L:pum:5-18','L:pumhs:5-18'],pr:['5-18','5-19'],ks:[['KS C IEC 61439-1','저전압 개폐장치 및 제어장치 부속품']],ref:['K:212.4.1','L:kds321710:1.1','L:man:3.2.7 가'],chk:['결선도와 실제 회로·정격 일치','예비 회로·확장 공간','내진 고정'],site:['명판·회로 표시','접지 연결','전면 작업 공간'],ph:'분전반 결선 시공'},
 {id:'mccb',ic:'',nm:'배선용 차단기(MCCB·MCB)',al:/MCCB|MCB|배선용\s*차단/i,what:'과전류·단락 시 회로를 끊는 차단기.',boq:['차단기(극수·AF·AT·차단용량)'],pum:['L:pum:5-19'],pr:['5-19'],ks:[['KS C 8321','배선용 차단기']],ref:['K:212.4.1','K:232.5'],chk:['정격(AT) ≤ 전선 허용전류','차단용량 ≥ 단락전류'],site:['명판 정격 확인','체결 토크'],ph:'배선용 차단기 설치'},
 {id:'elb',ic:'',nm:'누전차단기(ELB·RCBO)',al:/ELB|ELCB|RCBO|CBR|누전/i,what:'누설전류를 감지해 끊는 차단기(감전 보호).',boq:['누전차단기(정격감도전류 30 mA 등)'],pum:['L:pum:5-19'],pr:['5-19'],ks:[['KS C 4613','누전차단기']],ref:['K:211.2.4'],chk:['콘센트·습기 회로 설치 여부','정격감도전류'],site:['시험 버튼 작동'],ph:'누전차단기 분전반'},
 {id:'fcv',ic:'',nm:'전력케이블(F-CV)',al:/F-?CV|CV\s*\d|케이블/i,what:'간선·동력에 쓰는 0.6/1 kV 가교폴리에틸렌 절연 케이블.',boq:['케이블(심수×굵기, 옥내·옥외 구분)','단말 처리(압착단자·러그)','케이블 표찰'],pum:['L:pum:5-11','L:pumhs:5-11'],pr:['5-11'],ks:[['KS C IEC 60502-1','정격전압 1~30 kV 압출 절연 전력케이블']],ref:['K:232.5','K:232.3.9','K:212.4.1'],chk:['허용전류 ≥ 차단기 정격','전압강하 기준','할증 옥내 5%·옥외 3%(품셈 1-6)'],site:['굴곡반경·피복 손상','케이블 표찰','단말 처리'],ph:'전력케이블 트레이 포설'},
 {id:'hfix',ic:'〰️',nm:'절연전선(HFIX)',al:/HFIX|HIV|절연\s*전선/i,what:'배관 안에 넣는 450/750 V 저독성 난연 절연전선. 도면 빗금 개수가 가닥수.',boq:['HFIX(굵기×가닥수×길이)','할증 옥내 10%(품셈 1-6)'],pum:['L:pum:5-10'],pr:['5-10'],ks:[['KS C 3341','450/750 V 저독성 난연 폴리올레핀 절연전선(HFIX) — 번호 확인 권장']],ref:['K:232.5','K:121.2','K:123'],chk:['가닥수(빗금)와 산출 가닥수','전선 색 구분(L1·L2·L3·N·PE)'],site:['입선 후 절연저항','접속부 처리'],ph:'HFIX 입선 시공'},
 {id:'gv',ic:'',nm:'접지선(F-GV)',al:/F-?GV|GV\s*\d|접지선/i,what:'기기·간선의 보호도체(녹색 접지선).',boq:['F-GV(굵기×길이)'],pum:['L:pum:5-10'],pr:['5-10'],ks:[],ref:['K:142.3.2','K:142'],chk:['보호도체 굵기(KEC 142.3.2)'],site:['접속·표시'],ph:'접지선 시공'},
 {id:'cd',ic:'',nm:'합성수지제 가요전선관(CD관)',al:/CD\s*\d|CD관|합성수지제\s*가요|하이렉스/i,what:'콘크리트 매입·천장 배관에 쓰는 주름진 합성수지관.',boq:['CD관(굵기×길이)','커플링·박스커넥터','할증 옥내 10%'],pum:['L:pum:5-1','L:pum:5-2'],pr:['5-1','5-2'],ks:[['KS C 8454','합성수지제 가요전선관']],ref:['K:232.11'],chk:['굵기와 가닥수(점유율)','노출 배관 사용 제한'],site:['타설 전 배관 검측','관 끝 처리'],ph:'CD관 슬래브 매입 배관'},
 {id:'flex',ic:'',nm:'금속제 가요전선관',al:/가요\s*전선관|PLICA|플렉시블/i,what:'박스와 등기구·기기 사이를 잇는 금속 가요관.',boq:['가요전선관(굵기×길이)','박스커넥터(양 끝 2개)'],pum:['L:pum:5-1'],pr:['5-1'],ks:[['KS C 8422','금속제 가요전선관']],ref:['K:232.13'],chk:['길이(보통 1.5 m 이내)','방수형 구분'],site:['커넥터 체결'],ph:'금속제 가요전선관 시공'},
 {id:'steel',ic:'',nm:'강제 전선관(후강·나사없는)',al:/후강|박강|나사\s*없는|EMT|금속관/i,what:'노출·기계실에 쓰는 강제 전선관.',boq:['전선관(굵기×길이)','커플링·새들·지지대','부속품률(품셈 5-2)'],pum:['L:pum:5-1','L:pum:5-2'],pr:['5-1','5-2'],ks:[['KS C 8401','강제 전선관']],ref:['K:232.12'],chk:['접지 연속성','지지 간격'],site:['관 끝 부싱·나사 처리'],ph:'노출 강제전선관 시공'},
 {id:'elp',ic:'',nm:'파상형 경질 PE관(ELP·지중)',al:/ELP|파상형|지중\s*관/i,what:'땅에 묻는 지중 전선관.',boq:['ELP관(굵기×길이)','터파기·되메우기','경고테이프','지중 표시'],pum:['L:pum:5-1'],pr:[],ks:[],ref:['L:man:2.2.4 다'],chk:['매설 깊이(600~1,200 mm)','할증 3%(품셈 1-6)'],site:['매설 깊이 사진','경고테이프'],ph:'지중 전선관 매설'},
 {id:'box',ic:'⬛',nm:'아웃렛·풀박스',al:/아웃렛|아우트렛|풀박스|PULL\s*BOX|P\.?B/i,what:'배관이 모이거나 기구를 다는 박스(8각·4각·스위치박스·풀박스).',boq:['박스(8각·중형4각·스위치·풀박스 크기)','커버(박스와 같은 수)'],pum:['L:pum:5-3','L:pum:5-4'],pr:['5-3','5-4','5-3-1'],ks:[],ref:[],chk:['박스 수 = 커버 수(내역 검토에서 자동 확인)','풀박스 간격'],site:['박스 고정·높이','경량벽 보강대'],ph:'아웃렛박스 설치'},
 {id:'tray',ic:'',nm:'케이블트레이',al:/트레이|TRAY|랙/i,what:'케이블을 올려 놓는 사다리·펀칭형 받침.',boq:['트레이(폭×측판 높이)','커버·연결재','지지대·내진버팀대','본딩 점퍼','할증 5%'],pum:['L:pum:5-8','L:pum:5-8-1'],pr:['5-8','5-8-1','5-8-2'],ks:[],ref:['K:232.41','L:kds321710:1.1'],chk:['케이블 점유율·단수','내진버팀대','다른 설비와 간섭'],site:['지지 간격·접지 연결','방화구획 관통부'],ph:'케이블트레이 내진버팀대 시공'},
 {id:'earth',ic:'⏚',nm:'접지극·접지시스템',al:/접지|EARTH|봉\s*접지|메쉬/i,what:'대지와 연결하는 접지극과 접지 계통.',boq:['접지봉·접지판·나동선','접지 단자함','접지저항 측정'],pum:['L:pumhs:3-38'],pr:[],ks:[['KS C IEC 62561-2','피뢰시스템 구성품 — 도체 및 접지극']],ref:['K:142','K:142.6','L:kds324020:1.1'],chk:['공통·통합 접지 방식','접지저항 목표값'],site:['매설 깊이 사진(매설 후 확인 불가)','측정값 기록'],ph:'접지봉 매설 시공'},
 {id:'lpz',ic:'',nm:'피뢰설비(수뢰부·인하도선)',al:/피뢰|돌침|수평\s*도체|인하\s*도선/,what:'낙뢰를 받아 땅으로 흘리는 설비.',boq:['돌침·수평도체','인하도선','접지극'],pum:[],pr:['5-42-1','5-42-2'],ks:[['KS C IEC 62305','피뢰시스템']],ref:['L:pv:제20조','K:151','K:153'],chk:['높이 20 m 이상 대상','보호 범위'],site:['접속부 처리·고정'],ph:'피뢰 수평도체 시공'},
 {id:'spd',ic:'',nm:'서지보호기(SPD)',al:/SPD|서지/i,what:'낙뢰·개폐 서지를 흡수하는 기기.',boq:['SPD(등급·정격)','접속선(짧게)'],pum:[],pr:['5-45-2'],ks:[['KS C IEC 61643-11','저압 서지보호장치']],ref:['K:153'],chk:['설치 위치(인입·분전반)','접속선 길이'],site:['표시창 상태'],ph:'SPD 분전반 설치'},
 {id:'tr',ic:'',nm:'변압기',al:/변압기|MOLD|몰드|TR-?\d/i,what:'고압을 저압으로 바꾸는 기기(학교는 주로 몰드형).',boq:['변압기 본체','기초·방진','결선·접지'],pum:[],pr:[],ks:[['KS C IEC 60076-11','건식 변압기']],ref:['L:kds322010:1.1','K:142.5'],chk:['용량·임피던스','이격거리'],site:['진동 차단(가요 도체)','온도계'],ph:'몰드 변압기 설치'},
 {id:'swgr',ic:'',nm:'수배전반',al:/수\s*배전반|VCB|ACB|LBS|COS|MOF|배전반/i,what:'수전·배전 차단기와 계기를 모은 큐비클.',boq:['고압반·저압반','베이스 형강','케이블 단말'],pum:[],pr:[],ks:[['KS C IEC 61439-1','저전압 개폐장치 및 제어장치 부속품']],ref:['L:kds321011:4.1.5','L:man:2.2.4 가','L:man:3.2.7 가'],chk:['앞 1,500·뒤 600 mm 등 이격(도면 모델링으로 확인)','천장 높이·반입 경로'],site:['수평 설치·볼트 고정','바닥 트렌치 정리'],ph:'수배전반 설치'},
 {id:'gen',ic:'',nm:'비상발전기',al:/발전기|GEN/i,what:'정전 시 비상부하에 전원을 주는 발전기.',boq:['발전기','배기·연료 계통','전환 개폐기'],pum:[],pr:['5-43'],ks:[],ref:['L:kds322020:1.1'],chk:['비상부하 용량','소방 부하 포함'],site:['시운전·부하 시험'],ph:'비상발전기 설치'},
 {id:'ups',ic:'',nm:'UPS·축전지',al:/UPS|축전지/i,what:'무정전 전원 장치.',boq:['UPS 본체·축전지'],pum:[],pr:['5-45','5-45-1'],ks:[],ref:['L:kds322020:1.1'],chk:['백업 시간·부하'],site:['환기·온도'],ph:'UPS 설치'},
 {id:'pvm',ic:'',nm:'태양광 모듈·인버터',al:/태양광|모듈|인버터|PV/i,what:'태양광 발전 설비.',boq:['모듈·구조물','인버터','DC·AC 케이블','접속반'],pum:[],pr:[],ks:[['KS C IEC 61215','지상 설치용 태양광 모듈'],['KS C IEC 61730','태양광 모듈 안전']],ref:['K:522','L:re:제15조','L:re2:제1조'],chk:['설치 의무 비율','구조 안전'],site:['모듈 접지','케이블 정리'],ph:'학교 옥상 태양광 시공'},
 {id:'mh',ic:'',nm:'맨홀·핸드홀',al:/맨홀|핸드홀|M\.?H|H\.?H/i,what:'지중 케이블을 당기고 접속하는 구덩이.',boq:['맨홀(크기)','뚜껑','배수'],pum:[],pr:[],ks:[],ref:['L:man:2.2.4 다'],chk:['위치·크기','배수'],site:['방수·뚜껑 표시'],ph:'전기 맨홀 시공'}
];
function elemOf(id){return ELEM.filter(function(e){return e.id===id})[0]}
/* 한 쪽(현재 도면)의 시공요소: 유형 기본 요소 + 도면 글자·자동 집계에서 찾은 것 */
function pageTitle(){var r=S.idx&&S.idx.filter(function(x){return x.page===S.pageNum})[0];return (r&&r.title)||S.pageName||''}
function pageElems(){
  var st=sheetType(pageTitle()),got={},add=function(id,n,how){var g=got[id]||(got[id]={id:id,n:0,how:[]});if(n)g.n+=n;if(how&&g.how.indexOf(how)<0)g.how.push(how)};
  st.el.forEach(function(id){add(id,0,null);got[id].typ=1});
  var A=S.auto||{};
  var tf=/^[tf]_/.test(st.k);if(A.mode==='legend'||A.mode==='px'){var lt=[];(A.items||[]).forEach(function(g){var s=(g.desc||'')+' '+(g.name||''),hit=false,n=count(g);ELEM.forEach(function(e){if((tf?/^(jack|ap|tbox|spk|cctv|tvo|sbell|det|rcv|pbl|strobe|fext|hyd|exit)$/:/^(led|dl|ceil|pend|wall|flood|exit)$/).test(e.id)&&e.al.test(s)&&!(tf&&hit)){add(e.id,n,tf?s.trim()+' '+n:'전등표 '+g.type+'형');hit=true}});if(!hit&&(n||g.qty))lt.push((g.bare?'기호없음 ':'')+g.type+(g.desc?'('+g.desc+')':'')+' '+n+(g.qty!=null?'/표 '+g.qty:''))});
    if(!tf){(A.items||[]).forEach(function(g){add('lum',count(g),null)});if(lt.length)add('lum',0,'전등표: '+lt.join(' · '))}}
  if(A.mode==='panel'&&A.brk)A.brk.forEach(function(b){add(b.cat==='LEAK'?'elb':'mccb',1,'차단기 글자')});
  if(A.mode==='cable')add('fcv',(A.tags||[]).length,'간선 번호 표기');
  if(S.wire&&S.wire.by){var L=0;Object.keys(S.wire.by).forEach(function(n){L+=S.wire.by[n].len*(S.wire.mpp||0)*n});if(L)add('hfix',0,'배선 빗금 집계 '+Math.round(L)+' m');add('cd',0,'배관(주기사항 CD관)')}
  var tx=(S.texts||[]).map(function(t){return t.s}).join(' \n ');
  ELEM.forEach(function(e){if(e.id==='lum')return;var m=tx.match(new RegExp(e.al.source,'g'+(e.al.flags.indexOf('i')>=0?'i':'')));if(m&&m.length)add(e.id,0,'도면 글자 '+m.length+'곳')});
  Object.keys(got).forEach(function(k){var g=got[k];g.found=g.n>0||g.how.length>0;if(!g.how.length&&g.typ)g.how.push('이 유형 도면에 보통 있음(도면에서는 아직 못 찾음)')});
  return {st:st,list:Object.keys(got).map(function(k){return got[k]}).sort(function(a,b){return (b.found?1:0)-(a.found?1:0)||(b.n?1:0)-(a.n?1:0)||ELEM.indexOf(elemOf(a.id))-ELEM.indexOf(elemOf(b.id))})};
}
/* 불러온 내역(내역 검토 탭)에서 그 요소 품목 찾기 */
function elemBoq(e){
  var out=[];(S.qaFiles||[]).forEach(function(F){F.parts.forEach(function(p){if(!/^(jip|nae|fjip)$/.test(p.role))return;var R=p.rows;
    for(var i=Math.max(0,p.h+1);i<R.length;i++){var r=R[i]||[],nm=p.role==='jip'?qS(r,1):qS(r,0),sp=p.role==='jip'?qS(r,2):qS(r,1);if(!nm||!e.al.test(nm+' '+sp))continue;
      var q=p.role==='jip'?qNum(r[6]):p.role==='fjip'?qNum(r[6]):qNum(r[3]);if(q==null)continue;out.push({d:F.disc,f:F.name,role:p.role,nm:nm,sp:sp,q:q})}})});
  var m={};out.forEach(function(o){var k=o.d+'|'+o.role+'|'+o.nm+'|'+o.sp;(m[k]||(m[k]=Object.assign({},o,{q:0}))).q+=o.q});
  return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.q-a.q}).slice(0,12);
}
function ksLink(k){return '<a class="chip" target="_blank" rel="noopener" href="'+KSU+encodeURIComponent(k[0]+' '+k[1])+'">'+esc(k[0])+' <span class="mini">'+esc(k[1])+'</span></a>'}
function openElem(id,ctx){
  var e=elemOf(id);if(!e)return;closeSheet();
  var rn={jip:'집계표',nae:'내역서',fjip:'산출집계'},bq=elemBoq(e),h='';
  h+='<div class="es-head"><span class="es-ic">'+ecodeH(e.id)+'</span><div><b>'+esc(e.nm)+'</b><div class="mini">'+esc(e.what)+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
  if(ctx&&ctx.how&&ctx.how.length)h+='<div class="es-sec"><h4>이 도면에서</h4><div class="mini">'+esc(ctx.how.join(' · '))+(ctx.n?' · <b>'+ctx.n+'개</b>':'')+'</div></div>';
  h+='<div class="es-sec"><h4>내역 품목 <span class="mini">(1개소에 보통 들어가는 것)</span></h4><ul>'+e.boq.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>';
  h+=bq.length?'<div class="mini" style="margin-top:6px"><b>불러온 내역에서</b></div><table class="sum">'+bq.map(function(o){return '<tr><td><span class="mini">'+esc(o.d)+' '+rn[o.role]+'</span><br>'+esc(o.nm)+' <span class="mini">'+esc(o.sp)+'</span></td><td class="n">'+(+o.q.toFixed(2)).toLocaleString()+'</td></tr>'}).join('')+'</table>':'<div class="mini" style="margin-top:6px">검토 > 내역 대조에서 내역 엑셀을 넣으면 이 품목 수량을 여기서 바로 찾아 보여 줘요.</div>';
  h+=e.pum.length?'<div class="chips">'+e.pum.map(refChip).join('')+'</div>':'';h+='</div>';
  if(e.pr.length||e.ph)h+='<div class="es-sec"><h4>시공 방법·사진</h4><div class="chips">'+e.pr.map(function(n){return '<button type="button" class="chip" data-kec="L:proc:'+esc(n)+'">절차서 '+esc(n)+' '+esc(procName(n))+'</button>'}).join('')+(e.ph?'<a class="chip" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q='+encodeURIComponent(e.ph)+'">시공 사진 찾기</a>':'')+'</div></div>';
  if(e.ks.length)h+='<div class="es-sec"><h4>KS·인증</h4><div class="chips">'+e.ks.map(ksLink).join('')+'</div><div class="mini">최신판·원문은 e-나라표준인증(standard.go.kr)에서 확인하세요.</div></div>';
  h+='<div class="es-sec"><h4>검토 포인트</h4><ul>'+e.chk.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'+(e.ref.length?'<div class="chips">'+e.ref.map(refChip).join('')+'</div>':'')+'</div>';
  if(e.site.length)h+='<div class="es-sec"><h4>공사감독 체크</h4><ul>'+e.site.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>';
  var ov=document.createElement('div');ov.className='esheet';ov.innerHTML='<div class="es-box" role="dialog" aria-label="'+esc(e.nm)+'">'+h+'</div>';
  document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});
  $('esX').addEventListener('click',closeSheet);
  ov.querySelectorAll('[data-kec]').forEach(function(a){a.addEventListener('click',function(ev){ev.preventDefault();openKEC(a.dataset.kec)})});
  if(!KEC&&!S.elKL){S.elKL=1;loadKEC().then(function(){}).catch(function(){})}
  S.m3dClose=closeSheet;
}
/* 창 바깥을 눌러 닫기: 바깥에서 눌러 바깥에서 뗀 것만. 창 안에서 글자를 끌거나 스크롤 막대를 잡고 바깥에서 놓으면 브라우저가 '바깥을 눌렀다'고 알려 줘서 창이 꺼지던 것을 막는다. 창 가장자리 24px 안을 빗맞힌 것도 닫지 않는다(모든 창에 똑같이) */
(function(){var dn=null,x=0,y=0,hit=function(t){return t&&t.matches&&t.matches(BK_OV)};document.addEventListener('pointerdown',function(e){dn=e.target;x=e.clientX;y=e.clientY},true);
  document.addEventListener('click',function(e){var t=e.target;if(!hit(t)||!e.isTrusted||!e.detail)return;var b=t.firstElementChild,r=b&&b.getBoundingClientRect(),far=!r||e.clientX<r.left-24||e.clientX>r.right+24||e.clientY<r.top-24||e.clientY>r.bottom+24;if(dn!==t||Math.hypot(e.clientX-x,e.clientY-y)>12||!far){e.stopPropagation();e.preventDefault()}},true)})();
function closeSheet(){var o=document.querySelector('.esheet');if(o)o.remove();if(S.m3dClose===closeSheet)S.m3dClose=null}
/* ---------- 도면 옆 '이 도면' 패널 ---------- */
function renderPagePanel(){
  renderMarkPanel();try{renderGuidePanel();renderInsp();renderVLeg()}catch(e){}
  if(S.ov&&S.ov.auto&&S.ov.titles&&S.ov.forPg!==S.pageNum&&S.segs.length){S.ov.forPg=S.pageNum;var ob=ovBest();if(ob)ovPage(ob,true);else{ovFrame();ovClash()}}
  var box=$('pagePanel');if(!box)return;if(!S.segs.length){box.hidden=true;return}box.hidden=false;
  var P=pageElems(),st=P.st,h='<div class="pp-head"><span class="pp-ic">'+ico('sheet')+'</span><div><div class="mini">이 도면은</div><b>'+esc(st.nm)+'</b>'+(pageTitle()?'<div class="mini">'+esc(pageTitle())+'</div>':'')+'</div></div>';
  h+='<div class="mini" style="margin:6px 0">'+esc(st.what)+'</div>';
  if(st.look.length){var MC=mkLoad().chk,dn=st.look.filter(function(x,i){return MC[S.pageNum+'|'+i]}).length;h+='<div class="pp-chk"><div class="mini">이 도면 체크리스트 <b>'+dn+'/'+st.look.length+'</b></div>'+st.look.map(function(x,i){var on=MC[S.pageNum+'|'+i];return '<button type="button" class="ck'+(on?' on':'')+'" data-ck="'+i+'"><i>'+(on?'✓':'')+'</i><span>'+esc(x)+'</span></button>'}).join('')+'</div>'}
  h+='<h3 class="pp-h3">시공요소 <span class="mini">눌러서 내역·시공·KS·근거 보기</span></h3><div class="el-grid">'+P.list.map(function(x){var e=elemOf(x.id);return '<button type="button" class="el-chip'+(x.found?'':' dim')+'" data-el="'+x.id+'">'+ecodeH(e.id)+'<b>'+esc(e.nm)+'</b>'+(x.n?'<em>'+x.n+'</em>':'')+'</button>'}).join('')+'</div><div class="mini" style="margin-top:4px">진하게: 이 도면에서 찾음 · 흐리게: 이 유형 도면에 보통 있는 요소</div>';
  box.innerHTML=h;
  box.querySelectorAll('[data-ck]').forEach(function(b){b.addEventListener('click',function(){var M=mkLoad(),k=S.pageNum+'|'+b.dataset.ck;if(M.chk[k])delete M.chk[k];else M.chk[k]=1;mkSave();renderPagePanel()})});
  box.querySelectorAll('[data-el]').forEach(function(b){b.addEventListener('click',function(){var x=P.list.filter(function(y){return y.id===b.dataset.el})[0];openElem(b.dataset.el,x)})});
}
/* ---------- 홈: 프로젝트(도면 세트 목차) ---------- */
/* ---------- 자료 > 시공요소 사전 ---------- */
function renderElemDict(){
  var box=$('v-elem');if(!box)return;var q=(S.elQ||'').trim(),h='';
  h+='<div class="card"><h2>시공요소 사전</h2><div class="mini">전기·통신·소방 도면에 나오는 시공요소마다 내역 품목·시공·인증·근거·검토·감독 포인트를 모았어요.</div><input type="search" id="elQ" class="fl-q" placeholder="요소 찾기 (예: 차단기, UTP, 감지기)" value="'+esc(q)+'" style="margin-top:8px"></div>';
  var shown={};
  SHEETS.forEach(function(s){var ids=s.el.filter(function(id){var e=elemOf(id);return !q||(e.nm+' '+e.what+' '+e.boq.join(' ')).indexOf(q)>=0});if(!ids.length)return;
    h+='<div class="card"><h3 style="margin:0 0 6px">'+s.ic+' '+esc(s.nm)+'</h3><div class="el-grid">'+ids.map(function(id){var e=elemOf(id);shown[id]=1;return '<button type="button" class="el-chip" data-el="'+id+'">'+ecodeH(e.id)+'<b>'+esc(e.nm)+'</b></button>'}).join('')+'</div></div>'});
  var rest=ELEM.filter(function(e){return !shown[e.id]&&(!q||(e.nm+' '+e.what).indexOf(q)>=0)});
  if(rest.length)h+='<div class="card"><h3 style="margin:0 0 6px">기타</h3><div class="el-grid">'+rest.map(function(e){return '<button type="button" class="el-chip" data-el="'+e.id+'">'+ecodeH(e.id)+'<b>'+esc(e.nm)+'</b></button>'}).join('')+'</div></div>';
  box.innerHTML=h;
  var qi=$('elQ');qi.addEventListener('input',function(){S.elQ=qi.value;var p=qi.selectionStart;renderElemDict();var n=$('elQ');n.focus();try{n.setSelectionRange(p,p)}catch(e){}});
  box.querySelectorAll('[data-el]').forEach(function(b){b.addEventListener('click',function(){openElem(b.dataset.el)})});
  if(!KEC&&!S.elKL){S.elKL=1;loadKEC().catch(function(){})}
}
/* ---------- 4개 큰 탭 + 작은 탭 ---------- */
var TAB_G=[],TAB_SUB={};   /* 메뉴·화면 등록은 305-tabs.js 한 곳에서 */
var TAB_LAST={};
function tabGroup(t){for(var i=0;i<TAB_G.length;i++)if(TAB_G[i][2].indexOf(t)>=0)return TAB_G[i];return TAB_G[0]}

