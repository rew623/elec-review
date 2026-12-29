# 공감(옛 이름 VOLT) 개발 안내 (인수인계)

새 세션은 `CLAUDE.md`(작업 규칙)와 이 문서를 먼저 읽고 시작한다. 마지막 정리: 2026-12-24, v12.0.

## 1. 무엇을 하는 앱인가
- 사용자: 교육청 발주처 전기·통신·소방 담당. 폰(갤럭시, 크롬)과 PC를 같이 쓴다.
- 흐름: 연간 사업 목록 → 설계용역 발주 → 도면검토(차수별) → Claude 2차 검토 → 공사발주 → 공사감독 → 준공·정산 → 유지관리.
- 원칙: 도면 PDF는 기기 밖으로 보내지 않는다(예외는 CLAUDE.md의 Claude 2차 검토 규칙). 서버 없음, GitHub Pages 정적 웹앱(PWA).

## 2. 배포·버전 (v12.0부터)
- 주소: https://rew623.github.io/elec-review/ (main 브랜치 루트, GitHub Pages).
- 고치는 곳은 `src/`. `node tools/build.js --bump x.y.z`가 `index.html`(껍데기)·`app.css`·`app.js`·`sw.js`를 만든다. 버전은 `src/VERSION` 한 곳.
- `sw.js`: 파일마다 내용 지문(FILES)을 적어 두고, 업데이트 때 지난 버전 캐시와 지문이 같은 파일은 다시 받지 않는다(13MB → 바뀐 것만, 보통 2~3MB·압축 0.7MB). 받은 파일의 지문이 다르면(올리는 중) 설치를 멈추고 다음에 이어서.
- 업데이트 흐름: 뒤에서 받아 둠 → 쓰는 중이면 위에 막대 / 앱을 새로 켰고 창이 하나뿐이면 저절로 바뀜(설정 › 앱에서 끌 수 있음, `ed-upd`) → 바뀐 뒤 '새로워진 점'(`data/news.json`) 한 번 알림.
- 새 버전이 안 열리면(오류로 화면을 못 그리면) 7초 뒤 '다시 열기 / 이전 버전으로' 안내(`src/index.html` 머리 스크립트 ↔ `src/sw.js`의 PREV·ROLLBACK — 바로 앞 버전 캐시를 하나 남겨 둠). 다음 새 버전이 오면 저절로 풀린다.
- 앱 코드를 파일로 떼어 서비스워커에 두었더니 크롬이 번역해 둔 코드를 다시 써서 켜는 시간이 1/4로 줄었다(CPU 4배 느리게 0.9초 → 0.25초). index.html 안에 큰 스크립트를 넣지 말 것.
- 아이콘: `icons/`(일반 192·512, 마스커블 192·512, apple-touch-icon, svg).

## 3. 화면
메뉴·화면 등록은 `src/js/305-tabs.js` 한 곳(TAB_G 묶음 · TAB_SUB 이름 · VIEW 그리기).
| 어디서 | 메뉴 |
|---|---|
| 폰·태블릿(모든 기능) | 홈 · 현황(추진 사업·예산·공고/업체) · 지도 · 사진 · 서류 · 더보기 |
| 폰 간단 모드(기본, `540`) | 오늘 · 현장 · 지도 · 사진 · 도면 · 일정, 오른쪽 위 ⋯ |
| PC(1100px↑) 왼쪽 메뉴(`V9NAV`, `620`) | 업무 · 추진 사업(단계마다) · 나라장터 · 도구(자료실·더보기·설정) · 진행 중 사업 |
| 사업 하나 `pj`(`610`) | 공종 탭 · 지금 할 일 · 챙길 것 · 네 단계 |
| 검토 묶음 | 목록 `cls` · 도면 `qty` · 검토 `sum` · 내역 `qa` (자세히: 시방 `spec`·간선 `cab`·차수 비교 `cmp`·Claude `claude`) |
- 더보기 = 일하는 도구(MORE), 설정 = 한 곳(SET_G) — 둘 다 `690-more-set.js`에 목록으로 적혀 있어 한 줄 더하면 끝. 처음 설정(`650`)은 새 기기에서 할 일.
- 테마: `ed-ui.tm`(바탕) × `ed-ui.ac`(포인트 색). html의 `data-theme`(light/dark)·`data-tone`(paper/sun/black)·`data-ac`·`data-dk`(지금 어두운가). 색은 `src/css/130-theme.css`.

## 4. 코드
파일마다 하는 일과 기능별 함수 이름은 `docs/CODEMAP.md`. 모두 한 스코프라 이름이 겹치면 뒤의 것이 이긴다. 시험용 창구는 `window.__app`(990).

## 5. 데이터는 어디에 저장되나 (모두 이 기기 브라우저 안)
| 저장소 | 내용 |
|---|---|
| IndexedDB `elec-review-proj` | `meta.list` = 사업 목록(아래 모델), `blob` = 도면 PDF·내역 xlsx·문서함 파일(키 = fid), `meta.pcdir` = 내 컴퓨터 폴더 핸들 |
| IndexedDB `elec-review-photo` | 현장 사진 메타(`meta`, keyPath id)·사진(`blob`, 원본은 `id+'_o'`) |
| IndexedDB `elec-review-pdf` | 마지막으로 연 도면 PDF |
| localStorage `ed-*` | 설정·작은 상태. 주요 키: `ed-aho`(건축 정보 표시·기준값)·`ed-ahx`(마감표를 저절로 읽어 본 도면), `ed-lned-지문`(배선·간선 길이 고친 것 — 507 머리말의 모양, 동기화), `ed-lno`(길이 기준값), `ed-mfs-지문`(Claude에게 보낸 것 — 536, 동기화), `ed-tp3`(트레이·전선관 3D 저장, 동기화)·`ed-mtod`(고친 바깥지름, 동기화)·`ed-t3a-지문`(도면 자동 판정 결과, 이 기기만), `ed-pxed-지문`(PDF에서 고친 수량 — {mt,p:{쪽:{심벌:{a:더한 자리,x:뺀 자리,q:직접 쓴 수}}}}, 동기화), `ed-pvl-도면`(등 타입마다 고친 W·lm·색온도·빔각·높이·배광 {타입:{w,lm,k,b,mh,lx,d}}, 동기화), `ed-lxl`(배광 보관함 {번호:{nm,w,k,sz,dg,nc,ng,mx,d}} 80개까지, 동기화), `ed-lned-지문`(배선·간선 길이 고친 것 — {v,mt,w:{쪽:{구간 자리:0(뺌)|'규격'}},a:{쪽:[[x0,y0,x1,y1,'규격']]},f:{'번호|출발>도착':{off,q:길이,via,a,b}},sp:{},o:{}}, 동기화), `ed-lno`(층고·콘센트·스위치·분전반 높이·여유 기준값), `ed-lnall-지문`(모든 도면 잰 합계 — 기기에만, 다시 재면 됨), `ed-dr-도면`(덧그린 것 — {v,list:[{id,g:쪽,k:l|r|c|cl|t|e|d|a,p:[쪽 좌표],s:글,c:색}]}, 동기화), `ed-fco`·`ed-szmb`(파일 바꾸기·용량에서 고른 값), `ed-mru`(더보기 도구 쓴 횟수), `ed-pvl-도면`(등기구마다 고친 W·lm·색온도 {id:{w,lm,k}}), `ed-pvo`(미리 보기 고른 값 — 햇빛 day 0 밤·1 흐린 낮·2 맑은 낮, dm 달, dh 시, lo 등 끔), `ed-b3n-도면`(도면에서 북쪽 방향 °, 동기화), `ed-pgm-지문`(쪽 옮기기를 마쳤다는 표시, 이 기기만), `ed-udb`(단가 자료 — {L:[{id,name,t,m:[[품명,규격,단위,단가,출처]],w:{직종:노임},wd,il}]}, 4개까지, 동기화), `ed-cur`(지금 사업), `ed-mk-*`(검토 표시), `ed-grp-*`(심벌 지정), `ed-cam`(카메라), `ed-board2`·`ed-myboards`(보드판), `ed-gcid`(구글 OAuth ID), `ed-ak`·`ed-am`·`ed-amcp`·`ed-aoc`(Claude 키·모델·법령 MCP), `ed-g2b-*`(나라장터 기관·키), `ed-boq`, `ed-cadmap`, `ed-vs`, `ed-rv`, `ed-fl-*`, `ed-in-*`, `dm-groups-v1`(옛 심벌 그룹) |

사업(프로젝트) 모델:
```
{ id, name, ts, biz, bizName, trade('전기'|'통신'|'소방'), mt, v,   // 사업 묶음 아래 공종 하나 = 프로젝트 하나(v4.9)
  ax: [{…revs와 같은 모양, arch:1}],   // 대표 건축 도면(사업 묶음에 하나, 대표 공종에). 차수 파일을 모두 훑을 때는 revAll(p)
  // sup.stepOff: {c1:때,…} 손으로 취소한 단계(610 pjModel의 k) — 서류·계약이 남아 있어도 안 끝난 것으로
  revs: [{ id, label, date, memo, pdf:{fid,name,size,type}, more:[{나머지 도면 — 여러 DWG면 495가 한 벌로 이어 엶}], fx:{빠른 도면 .gdz — fid,…,of:[원본 fid],n 선 수,pv 판독 버전}, vw:{폰용 PDF — fid,…,of:원본 fid,mk:도면 저장 이름,tt:[[번호,이름]]}, xlsx:[{fid,…}], steps }],   // 도면검토 차수
  plan: { school, year, cat, budget, fee, designStart, designEnd, buildStart, buildEnd, stage('auto'|LIFE id),
          orderDate, designer, builder, contracts:[{kind,name,contractor,amount,start,end,date,g2b?,chg? 변경계약}], g2b:[], g2bNo:[], g2bSnap:{} },
  sup:  { info:{title,vendor,start,end}, chk:{'SUP단계:번호':ts}, logs:[{id,stage,kind,date,no,title,memo,st,ts}],
          docs:[{id,cat,step,name,size,type,fid,ts,synced,from,gid}], stepDone:{CON절차id:ts},
          chg:{ base:{fid,name,sheet,items,groups,cost(원가계산서 줄),cls(공종 분류)}, ilwi, lib, rounds:[{no,title,date,reason,items:{id:변경수량},add:[신규 품목],rate,st,cost{a,b 도급예정액},trip(복명서 날짜)}] } },   // 설계변경(v4.8·v5.2)
  formv: { 키: 값 },   // 서식함에서 고친 값(검사자·현장대리인·기성금액 등, v5.2)
  edu:  [{ id, form, ts, v:{…}, title }] }                                              // 에듀파인 품의서
```
- 데이터 버전: `DATA_VER`(지금 1). 사업 모양을 바꾸면 DATA_VER를 올리고 `migrate()`에 옛 모양 → 새 모양 바꾸기를 더한다(앱을 열 때 `projLoad`에서 실행, 백업 되살리기·동기화 받기에도 적용).
- `p.mt` = 사업이 마지막으로 바뀐 시각(PDB.save가 내용이 달라진 사업만 찍는다), `p.v` = 데이터 버전. 지운 사업은 localStorage `ed-tomb`({id:지운 시각})에 남겨 다른 기기에서도 지운다.
사업 단계(`stageOf`)는 공사 절차의 완료 표시·서류·기록으로 자동 판단한다(수동 지정도 가능).

## 6. 밖과 연결되는 것
- Claude 2차 검토: 사용자 API 키로 api.anthropic.com 직접(공식 SDK `@anthropic-ai/sdk@1.8.0`). 기본은 글만 보내고, 도면 그림은 사용자가 고를 때만.
- 구글 드라이브: Google Identity Services 토큰(drive.file). 폴더 = `큰 폴더(gRoot — 옛 이름 '전기검토', 새 이름은 설정에서)/사업명/파트/(공종이 둘 이상이면 공종)/절차`. 파트 = `1. 설계·2. 도면검토·3. 발주·4. 계약서·5. 공사·6. 현장사진·7. 준공·8. 하자·9. 기타`(`FP` — 260-con.js 한 곳에서만 정함: `docPath`·`revPath`·`phPath`). 올린 것마다 지금 놓인 자리를 `gp`에 적어 두고, 있어야 할 자리와 다르면 다음 동기화 때 옮긴다(`gpSettle`·`gMove`). 12.8까지의 옛 모양(`사업명/전기공사/단계/번호. 절차`)은 `gdSplit`이 폴더째 옮긴다.
- 내 컴퓨터 폴더: File System Access(PC 크롬·엣지). 드라이브와 같은 폴더 구조(`docPath`).
- 나라장터: 브라우저는 조달청 API를 CORS로 못 부른다 → GitHub Actions(`.github/workflows/g2b.yml`) + `tools/g2b-fetch.mjs` → `data/g2b.json`. **지금은 매일 수집을 꺼 둠**(발령지가 정해지면 `g2b.yml`의 schedule 주석을 풀고 `data/g2b-watch.json`을 그 지역으로 좁힌다). 조달청은 조회 기간을 하루치씩만 받고, 개발 키는 하루 호출 수가 정해져 있다(수집기는 900회에서 멈추고 다음 날 이어 받는다).
- 백업·동기화(v4.6): 백업 파일 `.volt` = `VOLTBK1\n` + 머리 길이 12자리\n + 머리 JSON(사업·사진 메타·설정·파일 목록{k:'p:fid'|'h:사진id',n,t,o}) + 파일 본문. 비밀키·토큰(`BK_SECRET`)은 넣지 않는다. 폰↔PC 동기화는 드라이브 `전기검토/VOLT 동기화/volt-sync.json` 한 파일(사업·`ed-tomb`·사진 메타·검토 표시) — 같은 사업은 `mt`가 최신인 쪽이 이긴다. 도면·서류·사진 본문은 각자 드라이브에 올라간 파일을 열 때 gid로 받아온다. 시험은 가짜 드라이브(Playwright route)로 했고, 실제 구글 계정으로는 사용자가 OAuth 클라이언트 ID를 넣은 뒤 확인 필요.
- 법령 원문 갱신: `tools/fetch-laws.py`(국가법령정보센터 API) → `law-data.js`.

## 7. 점검 방법 (앱을 크게 바꾼 뒤 꼭)
```
cd 저장소 && python3 -m http.server 8767 &
export NODE_PATH=$(npm root -g)
node tools/build.js --check                 # 만든 파일이 src와 같은가
node tools/lint.js                          # 선언 안 된 이름·바깥에서 겹친 이름
node tools/dead.js                          # 안 쓰는 코드(덮어쓴 옛 판 포함) — 0이어야 함
node tools/smoke.js [도면.pdf] [내역.xlsx]    # 폰·태블릿·PC·와이드(ONLY=phone 등) × 모든 탭: 오류·가로 넘침·작은 글자·빈 화면
VW=390 PART=1/13 node tools/clickall.js     # 버튼 눌러 오류 찾기(같은 모양 단추는 KMAX개만), 나눠서 여러 개 동시에
VW=390 PART=1/14 node tools/backall.js      # 뒤로 버튼 — 맨 위 창 하나만 닫히는지 (SIMPLE=1 = 간단 모드)
node tools/update-test.js                   # 업데이트·이전 버전으로(약 1분)
CPU=4 node tools/perf.js 도면.pdf [CAD.dxf]  # 여는 속도
```
- 앱 안을 들여다보는 시험은 `require('./tools/build.js').single()`(한 파일)로 띄우고 `window.__app={` 앞에 `window.__ev=function(s){return eval(s)};`를 넣으면 편하다.
- 시험용 도면·내역은 저장소에 넣지 않는다. CAD를 읽어 둔 시험 자료는 판독기(cad-*.js)를 고칠 때마다 새로 만든다 — 옛 자료로 찍은 화면에는 이미 고친 문제가 또 보인다.

## 7-1. 속도 기준 (2026-12-01, 폰처럼 CPU 4배 느리게)
- 180쪽 PDF: 첫 쪽 5초, 전체 분석 25초 → 다시 열기 약 1초(분석 결과 기억). 전에 본 쪽으로 돌아가기 0.1초.
- 2MB 내역서 엑셀: 1.4초. DWG는 직접 읽어 내려받는 것이 없다: 24MB(34만 물체) 0.9초, 27MB(77만 물체) 2.1초, 108MB(176만 물체) 4.2초·메모리 0.4GB, 다시 열기 2.3초. 판독기(8MB)는 R14 이하·깨진 파일에서만.
- 느려졌다 싶으면 `tools/perf.js`로 재고 이 숫자와 비교한다.

## 8. 알려진 한계·다음 할 일
- 설계용역 산출(용역비 산출서·과업내용서): 사용자 기초자료를 받으면 만든다.
- 설계변경 내역서(v5.2): 기준 내역서 엑셀에 '원가' 시트가 있으면 원가계산서의 요율(간접노무비·보험료·일반관리비·이윤·부가세 등)을 그대로 써서 변경 도급예정액을 다시 계산한다(`chgCost` — 요율 줄은 당초×(변경 기준/당초 기준), 합계 줄은 당초+구성 증감, 도급예정액 천원 미만 절사). 원가 시트 모양이 다른 파일은 `costParse`를 맞출 것. 시험: `tools/`가 아닌 임시 스크립트로 LibreOffice 재계산 비교(수식 5,639개 일치).
- 기성 계산(기성내역서·누계): 아직. 서식함의 기성검사 조서는 금액을 손으로 넣는다.
- 초안 쓰기(v5.3): 복명서 등 문장은 `PHR_DEF` 틀로 조립(무료). 사용자가 복명서 예시를 주면 틀 말투를 맞춘다. Claude API로 초안 쓰기는 만들지 않기로 함(비용) — 대신 `toClaude`로 글만 복사해 Claude 앱에 보내고 `pasteFrom`으로 답을 받는다.
- 서식함(v5.2) 기본 틀 8종은 일반 양식 — 사용자의 실제 서식을 받으면 `FORM_DEF`를 그대로 맞춘다(결재란 칸은 앱에서 바꿈).
- 실제 서식 맞추기(품의서·실정보고·출장복명서·준공정산): 사용자 서식을 받는 대로.
- 에듀파인 자동 입력: 기안 화면 구조·업무 PC 설치 허용 확인 후(확장 프로그램 또는 사용자 스크립트).
- 도면 인식: 원형 심벌(B·F형) 자동 인식 정확도, 표제란이 다른 양식, 스캔본(글자 없음)은 자동 분석 불가.

## 9. 도면 인식 시험 기록 (시험초 증개축 전기, 177쪽)
- 도면번호 176/176, 분전반 결선도 36개, 간선 목록 49줄 인식. E-504 전등표 11종 자동 인식(G·H·I 일치, A 147/136, B·F 원형은 별도 처리).
- 열고 첫 결과까지 약 4초, 전체 훑기 약 150초(백그라운드).
