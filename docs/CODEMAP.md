# 코드 지도

`src/js/*.js`는 파일 이름 차례로 이어 붙어 한 스코프의 `app.js`가 된다(`tools/build.js`). 뒤 파일이 앞 파일의 함수를 감싸 고칠 수 있다(`var _x=x;x=function(){…_x…}`).
번호는 차례일 뿐 — 새 기능은 비슷한 파일에 넣거나, 큰 것은 새 번호(980 앞)로 만든다.

## 파일
| 파일 | 하는 일 |
|---|---|
| `js/099-ime.js` | 한글 입력 지키기 im*: innerHTML로 다시 그려도 치고 있는 글 칸은 그대로(`imKeep`). 시험 `tools/ime-test.js` |
| `js/100-core.js` | 뼈대: $·S·toast, PDF 열기, 쪽 선·글자 추출, 심벌 찾기, 직접 지정 |
| `js/103-libget.js` | 바깥 도구 받기 `libGet`(jsdelivr, 지문 확인) |
| `js/102-cid-text.js` | 글자 정보(ToUnicode)가 없는 PDF의 한글 되살리기 `cidLib`(lib()이 감쌈)·`cidOpen`(글자표 끼운 사본) |
| `js/105-txpool.js` | PDF 읽는 일꾼 여럿(txDocs·txPool)·쪽 글자 모양 txPos |
| `js/110-draw.js` | 도면 그리기: GLX(WebGL2)·옛 캔버스 |
| `js/111-view.js` | 도면 보기(VW): 보는 자리만 바뀔 때 `vdraw`(cv를 옮기고 키움 → 멈추면 `vPaint`), 밑그림 `vGrab`·`vMake`·`pgPre`, 부드럽게 `vTo`·`vGlide`, 넘기기 `pgDrag`·`pgGo`·`pgTurn`, 전체↔한 장 `pgAll` |
| `js/112-pdfium.js` | 스캔 PDF 쪽을 PDFium 워커로(PDFM): 열기 `pfOpen`·쪽 그림 `pfPage`·미리 `pfAhead`·확대 조각 `pfSharp`(S.hd)·바탕 깔기 `pdfBg`(안 되면 pdf.js) |
| `js/113-land.js` | 크게 = 가로로 눕히기 ld*(상태 LD): `ldOn(가로로 긴가)`·`ldOff`, 실제로 눕히고 세움 `ldSet`, @media `ldQ`·`ldMq`. 창 크기·손가락 자리·getBoundingClientRect·elementFromPoint를 눕힌 것으로 돌려준다 — 검토 530 `stFs`·감독 619 `suFull`·한 장에 556 `cgBig`. 오른쪽 기능 띠 접는 손잡이 `rlB`(body.rl-h). 시험 `tools/view-test.js` |
| `js/120-qa.js` | 내역 검토 엔진 1: 산출서·집계표·내역서 읽기·맞추기 |
| `js/130-cad-ies.js` | CAD 열기 1 · 옛 기억 파일 다시 읽기 `cxStl` |
| `js/140-model.js` | 검토 모델링: 축척·장비 이격·조도·트레이·3D 보기 |
| `js/150-input.js` | 도면 조작(손가락·마우스) |
| `js/160-parse.js` | 도면 분석기(글자)·검토 판정·표제란·도면 분류 |
| `js/165-head.js` | 표제란 읽기: 어느 앞글자(E-·T-·F-·소방-)든 도면번호·도면명, 이 묶음의 공종 `docTr` |
| `js/170-study.js` | 검토 노트(STUDY) |
| `js/180-elem.js` | 도면 세트·시공요소 사전(ELEM)·쪽마다 이 도면 |
| `js/190-mark.js` | 검토 표시(m.also = 관련 도면에도 같은 번호, mkOn)·검토 화면·건축 겹쳐보기 |
| `js/200-insp.js` | 검사창·자주 나오는 지적·컬러 보기·의견서 |
| `js/210-ai.js` | 대조 자료·사업/차수 보관(PDB)·차수 비교·콘센트 세기 · `docRev`·`docPR`: 지금 연 도면이 든 사업·차수(고른 사업 `curProj`와 다를 수 있다 — 도면에서 나온 것은 이쪽에) |
| `js/220-spec.js` | 시방·법규 점검·규격 대조·Claude 2차 검토·표시 PDF |
| `js/230-photo.js` | 공사감독 절차·사진 저장소(PHDB)·카메라·보드판·드라이브 연결·사진첩 |
| `js/235-tf.js` | **통신·소방**: 도면 종류(SHEETS)·시공요소·노트·자주 나오는 지적·시방 규칙 |
| `js/236-fs-need.js` | 소방시설 설치 대상(별표 4) `fsNeed`·`fsSheet` |
| `js/240-docs.js` | 문서함·공통 창(snack·busyBtn)·사업 단계(LIFE)·목록 가져오기 |
| `js/250-g2b-ct.js` | 나라장터 자료·계약서 읽기·PC 폴더(둘 것 목록 `pcRows`) |
| `js/260-con.js` | 공사 절차(CON)·품의서(openEdu)·폴더 자리(FP·`docPath`·`revPath`·`phPath` — 드라이브와 PC 폴더가 같이 씀) |
| `js/270-sync.js` | 데이터 버전·백업·드라이브·동기화(cloudSync)·가벼운 사본 |
| `js/272-keep.js` | 구글 연결 끊기지 않게 gr*: 새 열쇠 `grTok`, 로그인 `grAsk`, 권한 더 받기 `grNeed`, 안내 창 `grSheet`. 시험 `tools/keep-test.js` |
| `js/280-chg.js` | 설계변경·일위대가·사업↔공종·새 창 비교 |
| `js/285-ilwi-auto.js` | 일위대가 자동(ilAuto)·단가 자료(ed-udb: udFind·udLook·udCheck·udSheet) |
| `js/290-xlsx.js` | xlsx 만들기·변경내역서·출장복명서 1·서식함·문장 틀 |
| `js/300-stage.js` | 단계 구조(v5~v7): 사업 화면·홈·더보기 뼈대·관급자재 1 |
| `js/305-tabs.js` | **메뉴·화면 등록 한 곳**(TAB_G·TAB_SUB·VIEW·renderTabs) |
| `js/310-inbox-mail.js` | 서류 받는 곳·업체 안내 메일 |
| `js/320-trip-issue.js` | 출장 모드·지적사항·사진 가져오기·오늘 할 일·도면검토 Claude 왕복 |
| `js/330-map-base.js` | 현장 지도 바탕(학교·상태·엔진)·PC Claude Code 연결·출장 막대 |
| `js/340-budget.js` | 예산·에듀파인 엑셀·납품요구서 |
| `js/350-cal.js` | 달력 메모·달력·음력·날씨·구글 캘린더 |
| `js/360-ui.js` | 화면 조절·뒤로/닫기·바로 가기·공사 동·일 줄이기(감독일지·사진 받기·도면 위치)·사용 기록 |
| `js/370-map-school.js` | 현장 지도 학교 정보·학생 수 |
| `js/380-shell.js` | 공감 껍데기: 로고·PC 왼쪽 메뉴·홈 배치 |
| `js/390-flow-kec.js` | 업무 흐름지도·검토 가이드·설정 저장·전체 분석·탭(renderTabs·setTab)·KEC 검색 |
| `js/400-tray-legend.js` | 배관·트레이·범례 자동 인식·도면 자동 분석 |
| `js/410-xlsx-read.js` | 엑셀 읽기·산출서/집계표 비교 |
| `js/411-xls.js` | 옛 엑셀 `readXls`(BIFF)·웹 표·엑셀 XML·CSV를 `readXlsx`가 앞 바이트로 가려 읽음, 엑셀 이름 `isXl` |
| `js/412-boq-form.js` | 내역서 서식 맞추기: 낱말 뜻 `bfLab`·머리줄 `bfHead`·줄 읽기 `bfRows`(당초/변경 두 줄 포함)·위에 적은 합계 `bfTop`·시트 `bfSheet`→`bfNorm`, 내역으로 읽을 때는 `boqSheets`. 당초·변경은 `sh.chg`, 기성은 `sh.gis`, 셈 확인 `bfChk`, 요약 `bfCard`, 설계변경 1회 만들기 `bfRound`. 시험 `tools/boq-test.js` |
| `js/413-san-form.js` | 산출 프로그램 양식 `sfProg` · 산출서 서식 sf*: 가로표 `sfWide`, 목록별산출서·산출집계 `sfList`, 단위교실 곱 `sfMul`, 회로 줄 모두 `sfAll`(관 굵기 지적 507 `lnSpRv`가 씀). 시험 `tools/boq-test.js` |
| `js/414-ocr.js` | 글자 읽기 엔진(KO, PaddleOCR 한국어): 준비 `koOk`·줄 `koLines`·칸 `koCells`·한 장 `koPage`. 못 받으면 415·470의 예전 엔진 |
| `js/415-scan.js` | PDF 내역서 읽기(스캔·글자 PDF): 칸 나누기 `scGrid`·칸마다 글자 읽기 `scCells`·검산 `scRow`·쪽 잇기 `scJoin` → 엑셀 모양 `scSheets`, 표 그대로 옮기기 `scRaw`(글자 PDF·표준 아닌 스캔), `boqFiles`(파일 목록에서 PDF만 xlsx로) |
| `js/416-scan-draw.js` | 그림 도면(스캔): 방향·글자 `dsStart`·`dsPage`, 수량표 `dsTabs`·`dsQty`, 도면 목록표로 이름 채우기 `dsList`·`dsNames`, 읽은 글자를 PDF 글자처럼 `dsApply` |
| `js/417-scan-count.js` | 스캔 도면에서 기호 세기(rs*): 한 쪽 `rsPage`(워커 `rsWork`)·본 `rsCell`·찾기 `rsFindH`·덧붙은 글자 `rsTag`·표시할 자리 `rsHits`, 쪽을 보면 저절로 `rsKick`. 누르거나 두른 기호와 같은 것 찾기 `rsTapFind`(`rsTapAt`·`rsBox`), 이름 배우기 `rsLearn`(파일마다 `pdf.scan.lt`), 애매한 곳 `rsMore`, 이름 권하기는 모양이 비슷할 때만 `rsLook` |
| `js/420-boot.js` | 종료·버전·서비스워커·설치 |
| `js/430-map-full.js` | 현장 지도 전체 화면·학교 자료(SN)·동기화 아끼기·통합정보망 SHP |
| `js/440-neis.js` | 나이스 복무·인증서 바로 로그인 |
| `js/450-settle-trip.js` | 준공 정산(보험료 정산 규칙 `STL_INS`·`gp`)·출장복명서 |
| `js/455-gisung.js` | 기성금 `gis*`: 공종별 진도 → 이번 기성액·선금 정산·지급액, 이미 준 돈 `gisPaid` |
| `js/460-range-claude.js` | 도면 범위·Claude 주고받기·PC Claude Code·Duet |
| `js/470-card-gov.js` | 업체 명함·관급자재·공사대장·예산 보강 |
| `js/474-shop.js` | 조달 물품 찾기 shop*: `shopFind`(등록 내역 조회 — 세부품명+규격 글자, 100개 먼저), `shopNo`(번호 → 단가·사진), `shopPut`·`shopSheet`(창·거르기 `SHOP_F`), 관급 품목 읽기 `govRead`·`govNos`(업체 내역서의 식별번호)·`govTabs`(엑셀·PDF·한글)·`govFromBoq` |
| `js/480-qx.js` | 내역 자동 검산(QX) |
| `js/485-qtf.js` | 통신·소방 품셈 인공 규칙(PQ3·pumTf) |
| `js/490-cadx.js` | 공감 세기(CADX)·내역과 맞추기 · 범례 `cxLegend`(빗금 블록 `cxTkB`·입상 `cxUdN`) |
| `js/491-cx-shape.js` | 등기구 알아보기 cs*: 모양 `csGeo`·`csDiff`, 견본 `csSamp`, 이름 붙이기 `csName`, 글로 타입 `csTyT`, 주기 속 심벌 `csNote`·NOTE 칸 그림 `csNoteB` · 되풀이되는 방 `cxRep` · 스위치 구수 `cxGangT`·`cxSwMg` · 콘센트 종류 `csCo`·`cxCoG` · 표의 ‘심벌’ 칸 그림 빼기 `csHead`(점검 `tools/note-check.js`) · 선으로만 그린 심벌 `csLoose`(492 cxLoose가 부름) · 범례의 같은 이름 두 줄 `csDupRv` · 범례 한 칸 두 그림 `csTwo` · 작은 범례 ↔ 전체 범례 `csFix`(검토 `csFixRv`) · 중계기 (입/출) `cxRly` · 1식·1 EA 묶음 `cxInSet`·`cxOne1`. 시험 `tools/lamp-test.js`·`tools/ts-test.js` |
| `js/493-cx-floor.js` | 층·회로별 대조 cf*: 산출서 줄 → 회로 덩어리 `cfBlk`, 층별 도면 수 `cfSec`, 층 차례로 가르기 `cfDp`·`cfFit`(새 쪽에서 시작하는 자리가 근거), 도면에서 이어진 회로 `cfCir`, 짝 `cfPair`, 방 이름 `cfRoom`, 한 번에 `cfRun`(결과 S.cf, 검토 640·내역 맞추기 창 490이 부름), 품목 설명 `cfTx`, 층 이름을 적는 산출서 `cfNm`·`cfNmT`(짝이 되는 줄 `cfRows`), 산출서 오타 `cfOdd`(480 검산 목록 'odd'). 시험 `tools/ts-test.js` |
| `js/495-cad-set.js` | 나뉜 도면 한 벌: 차수의 DWG 여러 개를 이어 하나처럼 `revDoc`·`cxsJoin`(파일마다 축척은 `fr.sf`), 여러 개 골라 열기 `cxsOpen`, 도면 합치기 `cxsPick`(저장은 608 `FC_DO.join`), 외부참조 끼우기 `cxr*`(판독기가 묻는 이름의 파일을 찾아 줌) |
| `js/494-cad-open.js` | CAD 열기 뒷일: 붙인 그림 `cxIms`, 못 그린 것 알림 `cxMissHtml`, 다시 읽어 쪽·자리가 바뀐 도면의 메모 옮기기 `cxPgMig` |
| `js/492-cx-zoom.js` | CAD: 풀린 심벌(cxLoose)·확대평면도 겹침(cxZoom)·소화배관 길이(cxPipe) |
| `js/498-sheet-list.js` | 도면목록표·도면명 shl*: 목록표 읽기 `shlTab`, 올린 도면과 맞추기 `shlGet`(없는 것 no·이름 다른 것 df), 검토 목록 `shlRv`, 못 잰 까닭 `shlWhy`, 표제란 ‘도면명’ 칸 `shlTb`(490 cxFrames가 부름), 목록표로 가리기 `shlFix`(495 cxFrames 감싼 곳), 같은 층인지 `shlFlq`. 도면 번호·이름 어긋남 sht*: 모으기 `shtGet`, 지적 `shtRv`, 겹쳐 찍힌 번호 `shtOv`, 표제란 ↔ 그림 제목 `shtTtl`, PIT층 ↔ 지하1층 `shtPit`, 같은 이름인지 `shtNm`. 시험 `tools/tick-test.js` |
| `js/500-el.js` | 전기 계통 읽기(EL) |
| `js/501-note-ck.js` | 선 옆 간선 글 견주기 nt*: 글 읽기 `ntRead`·`ntSpec`, 한 장 `ntPage`, 규격 글 없는 옥외 구간 `ntBare`, 견주기 `ntCross`(500 elCross가 부름 → 검토 목록), 산출서 간선 줄의 굵기 ↔ 케이블 표 `ntSan`, 산출서 안에서 관 ↔ 트레이 굵기 `ntSanIn`(640 rv2List가 부름). 시험 `tools/note-ck-test.js` |
| `js/505-feeder.js` | 전력간선 길이 fd*: 번호 글자 규칙 `fdNo`(한 곳), 번호표 `fdTab`·`fdSch`·표 이름 `fdTtl`·남의 몫 `fdXt`, 선 그래프 `fdNet`·`fdPath`, 분전반 그림 `fdDgB`, 트레이 `fdTray`·`fdBand` + 이름표 `fdTips`·나란한 선 `fdPair`·고르기 `fdTrk`, 번호 동그라미 `fdMark`, 방 이름 → 그 방 분전반 `fdOwn`(`fdAsg`), 분전반 쪽 내려오기 `fdEndT`, 못 믿는 까닭 `fdDt`(c.dt), 층 맞추기 `fdFit`·`fdLink`, 이름 맞추기 `fdAl`·`fdIds`·`fdRoom`, 끊긴 곳 건너뛰기 `fdJump`, 합계 `fdRun`·`fdSum`, 쪽 선·글자 읽기 `fdIn`(PDF·CAD 같은 모양) · 레이스웨이 네모 → 가운데 선 `fdRw` |
| `js/506-wire.js` | 배선 구간 wr*: 빗금 `wrTick`, 배선 아닌 것(사선 구역 테두리 `wrHat`·막대 상세도 `wrDetT`·이름 풍선 `wrBub`), 도면의 견본에서 약속 배우기 `wrSpec`, 구간 `wrRuns`, 번호 규격 `wrNos`·`wrCm`(㎟ 없는 통신선), 표 없는 번호 `fdNoT`, 회색으로 그린 배선 `wrGray`(레이어째면 490 `cxAkW`), 번호가 가리키는 선 `wrHint`, 상세도·도면틀 빼기 `wrDet`·`wrFrm`, 귀로 화살표 `wrHome`(결선도 회로 이름·벽 수 `wrWal`), 쪽 하나 `wrPage` · 범례 소제목 갈래 `wrSec`·`wrSecF`, 지시선 줄 수 `wrAnn`, 거치는 단자 `wrChn`, 블록 이름 스위치 `wrSwB`, 상세도 상자 `wrDetB` |
| `js/507-len.js` | 배선·간선 길이 화면 ln*: 카드 `lnRender`(#lnPanel), 저절로 재기 `lnKick`, 도면에 표시 `lnPaint`, 고치기 `lnTap`·`lnBox`(537의 막대), 모든 도면 `lnAll(cb,조용히)`(검토 640 `rv2Run`이 저절로 부름), 내역에 없는 설비 빼기 `lnOut`, 계통도 ↔ 평면도 `lnSys`·`lnSysRv`, 내역 품목 → 도면 쪽 이름 `lnKy`, 한 줄로 이어 반올림 `lnChn`, 결선도 회로 `lnCkt`·이름이 다른 곳 `lnCkRv`, 내역 비교 `lnCmp`·왜 다를까 `lnWhy`, 안 그린 물량 `lnUnd`·`lnUndHtml`, 등기구만 바꾸는 도면의 후렉시블 `lnRpRd`(근거 `lnRpTx`·표 `lnRpTb`)·`lnRpOn`·`lnRpRv`, 읽은 약속 `lnPm`, 단자 높이 `lnHt`·`lnOc`, 기준값 `lnOpt`(산출서에서 배우기 `lnSan`, 내역에 맞춰 `lnLrn`), 도면의 번호 눌러 켜기 `lnNoTap`, 트레이 켜기 `lnTrayAt`·있는 도면으로 `lnOnPg`, 숫자 고치기 `lnLab`·`lnUEd`, 선 긋기 `lnPen`, 엑셀 `lnXl`. 시험 `tools/wire-test.js` · 레이스웨이 `lnRw`, 비상방송선 `lnFs`, 랙 구간 표시 `lnZnRv`, 랙 오르내림 `pk` |
| `js/508-circuit.js` | 번호 표시·케이블 표 줄을 누르면 그 케이블: 표·번호 읽기 `cirGet`, 누름 `cirTap`, 창 `cirPop`, 이 쪽 길 `cirRoute`·전체 `cirFull`, 표 없는 번호 `cirLone` |
| `js/509-fdsan.js` | 간선 회로 ↔ 산출서 fdSan*: 산출서 묶음 `fdSanC`, 짝짓기 `fdSanX`, 회로 줄 글 `fdSanTx`, 카드 `fdSanHtml`, 검토 목록 `fdSanRv`·`fdSanGo`. 시험 `tools/wire-test.js` |
| `js/511-tray-home.js` | 통신 귀로 tk*: 화살표 → 트레이(배관+전선) → 랙·층 단자함(전선만). 도착지 `tkDst`, 층마다 트레이 잇기 `tkNet`, 붙이기 `lnTrHm`(H.L에 ty 트레이 길이·tk·E 그릴 줄), 입상·입하는 층 높이만큼. 시험 `tools/tel-test.js` · 트레이 토막 잇기 `tkJoin` |
| `js/512-tap-info.js` | 누르면 정보 tp*: 배선 `tpRun`·분전반 `tpPan`(이름 `tpNm` = 심벌 오른쪽 글자, 함 크기 = 결선도·내역), 창 #tpPop. 전등 도면 조명 먼저 켜기 `tpLt`(S.cxAu), 기구·배선 전부 `tpAll`·`tpWr`, 배선 표시를 선 방향 띠로 `tpBand` |
| `js/513-trunk.js` | 간선 한 줄씩 tq*(도면에 잘못 적힌 이름 `tqFixN`, 다른 동 도면 잇기 `tqRef`·`tqRfE`, 상세도 칸 빼기 `tqDet`, 시험 `tools/trunk-test.js`): 산출서의 ‘A ∼ B’ 줄 `tqRows`(산식 나누기 `tqEx` 수평·층·오르내림) → 번호표 대신 간선 엔진(505)에 넣기 `tqSets`(lnFdGet이 부름, 묶음 s.gk·확인만 s.cp), 범례·구역 표시 빼기 `tqLgd`, 이름 잇기 `tqAlias`, 이름표 없는 끝점 `tqPlc`, 옥외 배치도 잇기 `tqOut`, 도어릴리즈 줄줄이 `tqDoor`, 바뀐 이름 `tqSw`, 이름 살피기 `tqNmCk`, 트레이 토막 잇기 `tqJoin`·수직 자리 `tqUd`·층 끝 `tqEnd`, 견주기 `tqList`, 검토 목록 `tqRv`·`tqNmRv`, 목록 창 `tqOpen`, 도면 막대 `tqShow`·`tqBar`. 확인·의견은 검토(640)의 rv2Q에 id tq-…로. 시험 `tools/rack-test.js` |
| `js/514-boq-walk.js` | 내역 맞추기 bw*(도면 화면 오른쪽 '내역' 칸 `#bwPanel`, 폰·크게 보기는 `#bwBar`): `bwRows`(내역 줄마다 산출서 `svAll`·개수 `cxMatch`·길이 `lnCmpRows`를 붙여 상태 bad·nos·see·near·ok·eye·set), `bwOwn`(산출서 구역 → 내역 공종), `bwPn`(분전반 이름 ↔ 결선도), `bwShow`(도면에 켜기), `bwVote`·`bwSet`(맞음·틀림·물어볼 것, `ed-bw-사업id`), `bwRvs`(검토 목록·의견서로) |
| `js/515-boq-sheet.js` | 대조용 내역서 ms*: `msOpen(x)`(도면·내역을 열고 표 창을 띄움. x 없으면 지금 도면), `msWin`(다른 창 `gonggam-boq`, 모니터가 둘이면 옮김)·`msOv`(폰: 앱 안 창 fx-box), `msDraw`(달라진 줄만 다시 그림), `msPick`(거르기: 볼 것·안 칠한 것·지금 도면 것만), `msGo`(줄 → `bwShow`), `msSet`(형광펜 = `bwSet`), 메모 `bwV()['m:'+id]`, `msXlsx`(대조표·볼 것·도면별 물량), `msPrint` |
| `js/516-check-xl.js` | 검토 엑셀 xk*: `xkBook`이 시트(개수·길이·부속·의견)를 만든다. 짝 없는 심벌 `xkUnPut`, 박스 묶음 `xkBx`, 주기의 '…공사분' `xkFo`, 표에 못 넣은 심벌은 맨 아래 한 줄로 반드시 알린다. 시험 `tools/xl-test.js` |
| `js/517-check-app.js` | 검토 엑셀 받기 `xkRun`(단추 `#msX`와 사업 화면), 엑셀의 ▶ → `go.html` → BroadcastChannel `gonggam-go` → `xkGo`, 다 본 엑셀 되돌려 넣기 `xkTake` |
| `js/513-qty-tab.js` | 도면에 적힌 심벌 총계표·장비 표 읽기 dq* |
| `js/513-equip.js` | 장비 배치도 표 eq2*: SYMBOL·SPEC·Q'TY 읽기 `eq2Tab`, 도면 기호 수·내역과 비교 `eq2Chk`, 검토 목록 `eq2Rv` |
| `js/510-erase-plot.js` | 지우기·한 번에 출력 엔진, DXF 쓰기 `plDxf`(블록은 한 번만)·여러 파일을 하나로 `dxJob`→`plDxf(쪽,J)`→`dxEnd` |
| `js/520-pum.js` | 설계변경 자유 편집·품셈에서 인공 |
| `js/481-san-view.js` | 산출 근거 보기 sv*: 산출서 줄 모으기 `svAll`, 창 `svSheet(찾을 말)`(`data-svq` 단추로 부름). 시험 `tools/fix-test.js` |
| `js/471-bc-crop.js` | 명함만 자르기 bq*: 찾기 `bqFind`, 펴기 `bqWarp`, 손으로 `bqSheet`, 전화번호 줄표 `telFmt` |
| `js/695-practice.js` | 연습용 사업 ts*(`p.test`): 고르기 줄 `tsBar`, 한 사업만 `tsPut`, 모으는 함수를 `tsWrap`으로 감쌈 — 사업을 훑어 모으는 화면을 새로 만들면 여기에 한 줄 |
| `js/700-fixbox.js` | 고칠 점 모음 fx*: 화면 찍기 `fxShot`, 적기 `fxForm`, 모음 `fxSheet`, 보내기 `fxSend` |
| `js/720-keys.js` | 단축키 ky*: 글쇠 표 `KY_K`, 찾아가기(Ctrl+K) `kyGo`·목록 `kyItems`·찾기 `kyFind`, 한/영 바꿔 친 글 `kyHan`, 메뉴 번호 `kyAlt`, 목록 ↑↓ `kyRow`, 도움말 `kyHelp`(F1), 오른쪽 단추 차림표 `kyMenu`(사업 `kyProj`·도면 `kyDraw`), 붙여넣기 — 모양은 css/145-keys |
| `js/722-jump-back.js` | 보던 자리로 왔다 갔다 jb*: 기억 `JB.L`(떠날 때 `jbSave`, 닿은 뒤 `jbAt`), 오가기 `jbGo`, 단추 `jbUp`(#tabs3·#pgNav·감독용 .su-n). loadPage·setTab·pgTurn을 감싼다. 시험 `tools/jump-test.js` |
| `js/530-pdfsym.js` | PDF 심벌 세기(PX)·도면 화면 정리 |
| `js/535-tf-chk.js` | 통신·소방 점검: 계통도↔평면도 `tfSys`(둘러싸인 숫자 `tfRing`), 배관 충전율·수신기 회로·감지기 종류 `tfChk` |
| `js/536-myfix.js` | 내가 고친 것 mf*: 모으기 `mfGet`(배선 `mfWire`·간선 `mfFeed`·심벌 `mfSym`·규격/기준 `mfOpt`), 앱 값 `mfBare`, 목록 `mfSheet`, 되돌리기 `mfUndo`, Claude에게 보내기 `mfSend`(그림 `mfPic`, 자료 `mfJson`·`mfFrag`, 글 `mfText`). 받은 자료 시험 `tools/fb-test.js` |
| `js/537-edit-qty.js` | 수량 고치기(모든 도면 같은 막대 `eqBar`): 빼기·더하기 `eqTap`·네모 `eqBox`·처음으로 `eqReset`, PDF 고친 것 `pxEd`(ed-pxed-지문) |
| `js/538-draft.js` | 재기·덧그리기·글자 찾기(DR): 명령표 `DR_A`, 모양 `drGeo`, 붙기 `drSnap`, 막대 `drBar`, 인쇄에 섞기 `plSub`(DWG)·`drLib`(PDF), 저장 ed-dr- |
| `js/538-pen.js` | 필기 획 pn*: 압축 저장 `pnMk`·`pnPts`, 부드러운 선 `pnBez`, 힘에 따른 굵기 `pnPath`, 그리기 `pnDraw`, 출력 모양 `pnGeo`, 닿았나 `pnDist`, 잘게 나누기 `pnDense`, 떨림 보정 `pnSm`, 멈추면 도형 `pnShape` |
| `js/539-preview.js` | 설치 전 미리 보기(PV): 방 나누기 `pvGrid`, 조명 `pvLight`, 감지기 `pvDet`, 헤드 `pvHead`, 거리 `pvDist`, 와이파이 `pvAp`, CCTV `pvCam`, 방 이름 지시선 `pvLbl`·`pvLead`, 코트 선 합치기 `pvCourt`, 막대 `pvBar` — 종류를 더할 때 `PV_K`·`pvKs`·`pvRun` 가림에 잘린 벽·문 잇기 `pvHeal`·`pvArcs`, 폰 한 줄 막대 `pvMini`, 건물에 맞추기 `pvFit`. |
| `js/542-lux.js` | 조도 계산 lx*: 배광 파일 읽기 `lxIes`·`lxLdt`·`lxRead`, 빔각만 아는 등 `lxBm`, 광도 `lxI`, 바로 온 빛 `lxD1`, 방 되튐 `lxRoom`(방사도법), 도면 한 장 `lxCalc`(539 `pvLight`가 그림으로), 네모 방 시험 `lxTry` — 고치면 `node tools/lux-test.js` |
| `js/543-lux-sheet.js` | 배광 보관함 `lxPut`·`lxTb`(ed-lxl), 넣기 `lxTake`·`lxGive`, 조도 계산표 `lxSheet`·`lxAll`(계산해 둔 것 `lxC`), 햇빛 요약 `lxDyS`, 엑셀 `lxXl`·인쇄 `lxPrt` |
| `js/548-lux-doc.js` | 설계사 조도계산서 읽기 lxd*: Relux·DIALux PDF `lxdPages`·`lxdVal`, 광속법 표 `lxdTab`, 방 짝짓기 `lxdMatch`·점검 `lxdFlag` |
| `js/544-gym-light.js` | 체육관 조명 점검 gl*: 바꿔 보기 `glTry`·`glGrid`, 내역의 승하강장치·보호망 `glBoq`, 창 `glSheet` |
| `js/545-arch.js` | 건축 도면 정보 ah*: 마감표 `ahTab`·층 높이 `ahLv`·보 `ahBm`·CH `ahCH` → `ahScan`·`ahPack`(plan.arch), 방 짝짓기 `ahFind`·`ahRooms`, 점검 `ahChkPg`·`ahChk`·`ahAll`, 꼬리표 `ahMk`·`ahPaint`, 창 `ahSheet`·`ahRoom`, 저절로 읽기 `ahAuto` · 사업마다(`ahWho` 고르기, `ahMove` 옮기기) |
| `js/546-sound.js` | 방송·음향 미리 보기 sd*(PV_X.snd): 울림·소리 크기·STI `sdRun`, 스피커 갈래 `SD_T`, 흡음률 `sdAl`, 앰프·장비 점검 `sdSheet`(`SD_EQ`) |
| `js/540-back-simple.js` | 뒤로 버튼·사진 크게·폰 간단 모드·출장 끝·학교 연결 |
| `js/541-split.js` | 화면 나누기 막대(`.sp` data-sp: q 도면·m 지도, `spGet`·`spPut`·`spOpen`, 기기별 ed-split)·크게 볼 때 ◀ 이름 ▶ `pgNav`·기구 칩 줄 `ckBar` — 모양은 css/139-split |
| `js/547-mat.js` | 자재 치수 mt*: 케이블 바깥지름 `MT_W`(`mtOd`), 전선관 `MT_P`(`mtPi` 안지름), 트레이 `MT_T`·재질 `MT_M`, 도면 글 → 케이블 `mtRead` |
| `js/548-amp.js` | 허용전류표 am*: 표 `AM_T`, 보정 `AM_C`(온도)·`AM_G`(묶음), 한 칸 `amOf`, 창 `amOpen`. 검토는 `S.set.amp`(160 `iz`·`ampPh`·`amNew`). 시험 `tools/tray-test.js` |
| `js/549-tray3d.js` | 트레이·전선관 3D t3*: 배치 `t3Tray`·`t3Pipe`·`t3Duct`, 판정 `t3Judge`, 단면 `t3Draw`, 입체 `t3Build`, 창 `t3Open`·`t3Form`, 도면에서 `t3Fd`·`t3Wr`·`t3Docs`, 검토 목록 `t3Rv`. 시험 `tools/tray-test.js` |
| `js/552-tap-check.js` | 누르면 맞는지 tc*: 판정 카드 `tcHtml`·`tcPut`(549의 `t3Judge`·`t3Draw`), 번호 `tcCir`(508 cirPop), 배관(512 tpPop), 트레이 누르기 `tcTap`·`tcSec`·`tcPop`. 확실히 못 읽은 것(`tcSoft`)은 ‘확인’까지만 |
| `js/553-plan3d.js` | 평면도 → 방·벽·문·창·계단 b3*: `b3Plan`, 벽 `b3Pairs`, 창 `b3Win`, 나뉜 방 잇기 `b3Uni`. 시험 `tools/b3-test.js` |
| `js/554-view3d.js` | 3D 도면 화면 `b3Open`·`b3Draw`: 심벌 높이 `b3Kind`, 다른 도면 겹치기 `b3Fit`, 트레이·간선 `b3Tray`, 방 안으로 `b3In`, 살펴볼 것 `B3.ck`, 나침반 `b3North`(ed-b3n-지문) |
| `js/555-daylight.js` | 햇빛 dl*: 하늘 `dlSky`, 바깥 창 `dlWins`, 점·방 `dlPt`·`dlRoom`, 도면 한 장 `dlAdd`(q.dy), 창 쪽 등 `dlRow`·`dlLet`, 글 `dlSay`·`dlKec`, 나침반 `dlCp` |
| `js/556-ceiling.js` | 천장 한 장에 cg*(상태 CG): 어느 도면 `cgSrc`·`cgPl`, 한 장 `cgPage`, 천장 것인지 `cgKind`, 자리 맞추기 `cgFine`, 선 떼기 `cgArt`, 한 층 `cgFloor`, 살필 곳 `cgChk`, 그리기 `cgDraw`, 막대와 공종별 기구 표시 `cgBar`(619와 같은 모양, 크게 보면 오른쪽 띠)·켜고 끄기 `cgKs`·한 공종 `cgKys`, 알림 `cgInf`, 화면 맞춤 `cgFull`·`cgSize`, 크게 `cgBig`, 손짓 `cgTouch`, 층 바꾸기 `cgTo`·◀▶ `cgStep`, 바탕 선 `cgArch`·표제란 `cgEdge`, 벽으로 못 맞춘 장 `cgVote`, PIT층=지하1층 `cgPit`, 나머지 층 미리 `cgPre`, PDF `cgPdf`, 단추 `cgBtn`. 시험 `tools/ceil-test.js` |
| `js/557-site.js` | 옥외 한 장에 og*(556 화면의 층 ‘OUT’): 도면 고르기 `ogTi`·이름 `ogKn`, 읽기 `ogPage`·`ogRead`(경로 Q.R·맨홀 Q.M·뺀 칸 Q.ex·주기 Q.nt), 맨홀 네모 `ogBox`, 선 묶기 `ogComp`, 바탕 맞추기 `ogFit`, 모으기 `ogFloor`·`ogPut`·`ogBase`, 살필 곳 `ogChk`, 도면의 기호와 나머지 나누기 `ogRaw`(P·Tx 늘 / P2·T2 누른 도면만), 색 `ogCl`, 그리기 `ogLines`·`ogMhs`·이름 `ogNms`·글 `ogTx`, 카드 `ogCard`, 칩 `ogChips`·`ogRun`. 시험 `tools/site-test.js` |
| `js/558-over-pen.js` | 겹친 도면 필기 cn*(상태 CN): 저장 자리 `cnKey`(538 표시와 같은 모양), 그리기 `cnDraw`·`cnInk`, 긋기 `cnDown`·`cnMove`·`cnUp`, 지우개 `cnRub`, 막대 `cnBar`. 시험 `tools/ceil-test.js` |
| `js/551-onepage.js` | 한 장 표 o1*: 자료 `o1Data`(전선관 p·허용전류 a) 하나로 화면 `o1Html`·그림 `o1Img`·인쇄 `o1Prt` |
| `js/550-defect-week.js` | 하자 관리·법정 기한·업무 정리 |
| `js/560-cards-nav.js` | 그림 카드·화면 전환 |
| `js/570-map-app.js` | 현장 지도(지금 화면) |
| `js/572-map-marks.js` | 지도 표시·이름: `wjMarks`(바뀐 것만), 겹침 정리 `mpTidy`·`mpSpread`·`mpClu`, 확대·밀기 동안 그대로 `mh*` |
| `js/574-map-gw.js` | 강원 전체 학교시설(통합정보망 지도 zip): 넣기 `snTake`, 나누기 `gwFrom`, 학교 줄 `gwRows`·`gwFind`, 화면에 든 것만 `gwView`, 멀리서 시군 덩어리 `gwBub` |
| `js/576-map-lite.js` | 인터넷 없을 때의 간이 지도 ml*: 지도판 `wjAdO`(캔버스, WJ.A와 같은 모양), 저절로 바꾸기 `mlFix`·`mlSwap`, 정말 되는지 `mlNet`. 자료 미리 받기는 250의 `datNet`·`datPre`(캐시 data-v1) |
| `js/580-photo-find.js` | 사진 찾기 |
| `js/590-edit-trash.js` | 고치기·지우기·휴지통·자료 정리 |
| `js/595-drive.js` | 드라이브 큰 폴더 `gRoot`(표 gg=root), 자리로 폴더 찾기 `gDir`, 저절로 정리 `gdAuto`(옛 모양 나누기 `gdSplit`·겹친 폴더 `gdMerge`·자리 바뀐 것 `gpSettle`), 창 `gdSheet` |
| `js/600-print.js` | 한 번에 인쇄 |
| `js/604-fast.js` | 빠른 도면(차수 r.fx, .gdz): 쓸 수 있나 `fxOk`·열기 `fxDoc`·만들기 `fxMake`·한가할 때 `fxIdle`, 원본과 같은지 `fxSame`(fx.ok), 놓은 .gdz 열기 `fxTake`. 묶고 푸는 일은 워커 `cad-fast.js` |
| `js/605-phone-pdf.js` | 폰용 PDF(차수 r.vw): 만들기 `vwMake`, 폰에서 열기, DWG와 같은 저장 이름 `vwTag` |
| `js/606-shrink.js` | 사진·PDF 용량 줄이기 `szFile`·`szPdf`·`szSheet`, 문서에 넣을 사진 `photoUrls` |
| `js/607-read-doc.js` | 문서 읽기 rd*: hwp·hwpx·docx·xlsx·csv·html → 덩이 [{t}\|{h}\|{tab}\|{im}] → 글자 `rdText`·화면 `rdHtmlOf`·엑셀 `rdSheets`. HTML → PDF 파일 `htPdf`(펼치는 틀 `htFrame`), 그림 쪽 PDF `imPdf` |
| `js/608-convert.js` | 파일 바꾸기 fc*: 할 일 표 `FC_OP`, 하는 함수 `FC_DO`, 창 `fcSheet(files,할 일,{p,d})`, 표 칸 나누기 `fcTabs`, PDF → DXF `fcPdf2Dxf`, 압축 풀기 `fcUnzip`, 한글·워드 보기 `rdView`, 끌어 놓는 칸 `fcDrag` |
| `js/609-hwp.js` | 한글 문서 hw*(rhwp 0.8.7): 받기 `hwLoad`, 쪽 모양 보기 `hwInto`, PDF `hwPdf`, 내 서식 채우기 `hwFill`(찾기 `hwScan`·이름표 `HW_K`·빈칸 `hwBlank`·넣기 `hwPut`·저장 확인 `hwOut`) |
| `js/609-page-edit.js` | PDF 쪽 고치기·합치기 `pgSheet`(`pgBuild`), 가리기·자르기 `hdSheet`(번호 찾기 HD_RE) |
| `js/610-flow-pj.js` | 서류 읽기·사업 흐름(ST)·사업 화면(PJ2) |
| `js/613-upload.js` | (열어 본 도면을 사업에 넣기 `rvPutOpen`) 도면·내역 올리기 `rv*`(공종·차수 고르기 `rvMulti`, 더하기 `rvAdd`), 잘못 들어간 차수 `rvMis*`, 단계 취소 `pjUndo`, 건축 도면 자리 `ax*`, 내려받기 `fl*` |
| `js/617-quick.js` | 도면·내역 바로 열기 qk*: 사업 화면(610)·간단 화면(540)의 공종 단추 밑 두 칸 `qkHtml`, `qkRevs`(최종 먼저)·`qkDocs`·`qkNae`(변경→계약→발주→설계→차수), 내역서 보기 창 `qkBoq`(찾기·공종·도면에서 보기 `qkAt`), 미리 받기 `qkWarm` |
| `js/618-offline.js` | 현장 도면 미리 받기 of*: 갈 현장 `ofSites`(출장·공사 중), 받을 파일 `ofFiles`(이 기기가 여는 것만), 받기 `ofRun`·저절로 `ofAuto`(맞추기 뒤), 단추 밑 한 줄 `ofLine`, 모아 보기 `ofSheet`. 켜고 끄기는 syncPol().pre(이 기기만) |
| `js/619-supervise.js` | 감독용 도면 su*(상태 SU, body.su): 어느 도면 `suTop`(맨 나중에 올린 것)·`suWant`(감독용으로 열까), 열기 `suGo`→`suStart`, 막대 `suBar`, 도구 `suTool`·`suPal`, 긋기 `suDown`·`suMove`·`suUp`(펜슬·손바닥 `suPalm`), 표시 판 `suInk`, 고르기 `suSelL`·`suSelUp`(SU.S), 문지른 만큼 지우기 `suRub2`, 막대 자리 `suPos`·`suGrip`, 이 장에 고정 `suLk`(111 pgDrag·150 vBound가 SU.lk를 봄), 거리 `suDim`(538의 d 모양), 돌리기 `suRot`(stage를 CSS로 돌리고 `pos`에서 되돌림), 더보기 `suMore`, 막대의 [검토] `suCk`(SU.ck — 켜야 기구가 눌림, 카드는 `ppHm`으로 막대에 붙음), 겹쳐보기 조작판 빌리기 `suOvl`, 사진 `suShot`·`suPhs`, 지적 `suIssue`, 보내기 `suPic`·`suSend`, 앞 도면 표시 옮기기 `suOldGo` — 모양은 css/126-supervise |
| `js/612-doc-out.js` | 앱이 만든 문서 창(`openPrint`: 인쇄·PDF·한글·보내기), 한글 파일 만들기 `hxMake`·`hxHtml` |
| `js/620-board.js` | 추진 사업 현황(BD)·메뉴 |
| `js/630-fix119.js` | 모의 운영 고침: 사업 추가·고르기·서류 화면·출장 |
| `js/640-review.js` | 한 번에 검토(rv2)·검토의견서. 새 지적은 rv2List에 add — 두 곳을 견줬으면 ps·pn·at/xy로 견준 도면을 모두 단다(rv2At 자리, rv2Go 가기) |
| `js/650-setup.js` | 처음 설정(ST 설정) |
| `js/660-memo.js` | 떠다니는 메모·메모 모음 |
| `js/670-bid-corp.js` | 나라장터 조회·업체 명부. 공종 칸 `GB.tr`(비트: 1 전기·2 통신·4 소방·7 셋 다·0 전체), 지원청이 낸 것 `gbOff` |
| `js/672-g2b-ct.js` | 나라장터 계약 → 사업의 계약 칸 g2c*: 처음 계약 + 변경계약 `g2cChain`, 저절로 `g2cAuto`, 다른 칸 `g2cDiff`, 묻기 `g2cPick`, 그 자리에서 받기 `g2cLive`. 받는 쪽 `tools/g2b-fetch.mjs`. 시험 `tools/ct-test.js`·`tools/g2b-test.mjs` |
| `js/680-gmail.js` | 구글 메일 |
| `js/690-more-set.js` | **더보기(MORE)·설정(SET_G)·테마(TM·AC)** — 도구·설정을 더할 때 한 줄 |
| `js/980-start.js` | 앱 켜기 — 모든 조각 뒤에 한 번만 그림 |
| `js/990-test.js` | 시험용 창구 __app |
| `css/10-base.css` | 처음 스타일·도구줄·캔버스 |
| `css/20-card.css` | 카드형(옛 바탕) |
| `css/30-v21.css` | v2.1~v3.1 공통·검사창·움직임 |
| `css/40-docs-v5.css` | 문서함·v5~v6 |
| `css/50-v7.css` | v7 새 구조·v7.1 |
| `css/60-v8.css` | v8.5 예산·달력 메모·v8.6~8.7 지도 |
| `css/70-v9.css` | v9 디자인·PC 왼쪽 메뉴·홈 |
| `css/80-cal.css` | 달력 |
| `css/90-cad.css` | 공감 세기·나라장터·메모·지우기·출력·PDF 세기 |
| `css/100-simple.css` | 간단 모드·사진 크게·그림 카드·전환 |
| `css/110-map.css` | 현장 지도·사진 찾기 |
| `css/120-v118.css` | 고치기·인쇄·사업 화면·현황판·서류·출장·설정 |
| `css/128-len.css` | 배선·간선 길이, 체육관 조명, 조도 계산표 |
| `css/130-theme.css` | 테마 색·더보기·설정 모양 |
| `css/111-map-marks.css` | 지도 표시·이름 |
| `css/140-look.css` | 메뉴 색 그림·공종 딱지·화면 안 간격·폰 머리(색 약속은 파일 머리글) |

## 기능 → 함수 이름
아래는 기능마다 함수·저장 키 이름이다. 파일은 이름으로 검색(`grep -n "function 이름\|이름=function" src/js/*.js`).

```
VOLT 코드 지도 — 이 파일 하나에 앱 전체가 들어 있다. 찾을 때는 아래 '구역 표시'(/* ===== …)를 검색.
   자세한 설명·데이터 저장 위치·점검 방법은 docs/HANDOFF.md.
   [도면 엔진]   PDF 열기·쪽 추출(loadPage) → 심벌 찾기(findHits) → 그리기(paint) → 도면 분석기(글자) → 검토 판정
                 → 범례 자동 인식(runLegend)·원형 심벌·도면 중심 자동 분석(autoPage)·배선·간선 길이(505~507)·산출서 비교
   [내역]        내역 검토 엔진(readXlsx·parseBoq) · 도면·내역 대조(v2.3·v2.5·v2.6)
   [CAD·3D]      DWG·DXF(cad-worker.js — 펼치기 cadParse·DXF 읽기 / cad-dwg.js — DWG 직접 읽기 dwgOpen, 확인은 tools/dwg-cmp.mjs) · 배광(IES·LDT) · 검토 모델링 · 3D 보기 · 3D 도면(b3Open 554, 벽 553) · 햇빛(555)
   [검토 작업대] v2.1 검토 표시(mk*)·겹쳐보기(ov*) · v2.2 검사창·보기 방식 · 검토의견서 · v2.7~2.9 Claude 2차 검토·표시 PDF
   [사업]        v2.4 프로젝트·차수(PDB)·차수 비교 · v4.0 대시보드(renderDash)·사업 허브(hubHead)·사업 목록 엑셀
                 · v4.1 나라장터(g2b*)·계약서(ct*) · v4.4 에듀파인 품의서(openEdu)
   [공사]        v4.3 공사 절차(CON·renderCon) · v3.0 감리 절차(SUP)·사진(PHDB)·보드판·카메라(openCamera)·드라이브(g*)
                 · 기록·보고(renderSlog) · 사업 폴더(renderDocs·docPath) · 내 컴퓨터 폴더(pcSync)
   [데이터]      v4.6 데이터 지키기: DATA_VER·migrate(옛 모양 → 새 모양), 사업 바뀐 시각 p.mt·지운 사업 ed-tomb(PDB.save 감쌈),
                 백업 파일 .volt(backupMake·backupRead·backupRestore), 드라이브 동기화(cloudPush·cloudPull·cloudMerge, 없는 파일은 gid로 받아옴)
   [속도]        v4.7: 분석 결과 기억(SCANSAVE·fileFp)·최근 쪽 기억(PGC·pgSnapSave)·빠른 엑셀 읽기(readXlsx)·CAD 판독기 다시 쓰기(CADIDLE)·쪽 골라 사본(liteSheet)
   [설계변경]    v4.8: 기준 내역서(boqItems)·일위대가(boqIlwi·ilwiCalc) → 회차별 당초·변경(chgRows·openChg) → 확정 → 출장복명서(tripReport opt)·품의서(openEdu over)
   [엑셀 만들기]  v5.2: xlsxBlob(진짜 xlsx — zipMake·XStyles·수식·병합·인쇄 설정) · xlsxTable(간단 표) · xlsxView(앱 안에서 엑셀 보기)
   [변경내역서]  v5.2: chgBook → 갑지·원가계산서(costParse·chgCost: 요율 그대로 당초/변경)·공종별 집계표(grpClass: 순공사·관급·한전·고재)·공종별 내역서(품목마다 당초 빨강/변경 두 줄) — 수식으로 이어짐
   [문서]        v5.2: tripForm(출장복명서 — 앞 단계 끌고 오기·사진 선택) · 서식함 FORM_DEF/formMake/formEdit(결재란·틀 ed-forms) · conSummary(절차 카드 요약)
   [초안 쓰기]   v5.3: PHR_DEF·phrFill·draftPhotos/draftChg/draftTail·phrEdit(문장 틀) · toClaude·pasteFrom(글만 Claude 앱으로)
   [새 구조]     v7.0: 아래 메뉴 홈·달력·사진·서류·더보기(renderTabs 새로), 사업 화면 renderPj(pjModel — 단계 카드 좌우, 할 일·버튼), 홈 renderHome7, 더보기 renderMore, 검토 위 막대 v7revBar
   [단계 구조]   v6.0: 아래 탭 사업(현황·사업대장 renderReg·달력 renderCal)·설계(CON 'dsg' g_* — 묶음 1건, bizLead·bizDesignSync)·검토·공사·준공, 자료실 refMenu, 카메라 fabMenu·projPick
   [사용 순서]   v5.1: USE_STG 진행 막대(flowBarHtml·flowBarRender) · 사용 순서 안내(USE_GD·flowGuide)
   [사업·공종]   v4.9: 사업 ↔ 공종(전기·통신·소방, p.biz·p.bizName·p.trade), projForm·tradeBarHtml·nextStep(지금 할 일)·projPath(폴더)
   [창·디자인]   v5.0: 새 창 비교(winSheet·winBoot·BroadcastChannel 'volt-win'), 탭 색 --sec(body[data-grp])
   [현장 업무]   v8.0: 출장 모드(ed-trip·tripMode·tripMulti — 위치로 사업 자동 PHDB.meta 감쌈·geoLearn/geoNear plan.geo) · 지적사항(p.sup.issues·issueForm·issueList·issueSend·issuePrint)
                 · v8.1 업체 제출 서류 검토(v8.3에 사업 화면 버튼·스낵바 뺌 — 함수만 남음; subReview·subRun·subPages — 빠진 서류 SUB_SYN·도장 붉은 점·날짜·업체명·금액, sendOut 보완 요청)
                 · v8.4 지도 엔진 WJ.A(wjAdK 카카오맵 KAKAO_KEY0·wjAdL Leaflet, wjMapMake) · 출장 중 막대 tmBar · 뒤로 가기가 창·카메라부터 닫음(popstate)
                 · v8.5 예산(plan.bud·budRows·budSum·budChecks·renderBud·budForm, 형제 공종 budSync) · 에듀파인 엑셀 eduRead(예산현액 표·원인행위·지출부·낙찰차액)·eduImport·eduMap · 납품요구서 dlvParse·dlvForm·dlvScan(sup.dlv) · 엑셀 budXlsx · 현황 탭 stat(bud·ord·map) · 달력 메모 cm*(ed-cal, renderCal 새로) · 구글 캘린더 gc*(ed-gcal) · 화면 ui*(ed-ui) · 바로 가기 ?go=
                 · v8.6 현장 지도 공사 동·내용(plan.site 공종마다 — wjSiteForm·wjPick·wjCons 공종 색 테두리) · 학교 건물 내장 자료 data/wonju-bld.json(wjSbOf·wjSbShow — 사업노트 gwsbld, 키 없이) · 지도 사진(wjPhMarks·wjThumbs, 건물 안 사진 wjBldPop) · 1분마다 동기화 확인·사진 올리면 곧 동기화
                 · v9.0 이름 공감(APP_NAME·V9LOGO) · 디자인 층(v9 CSS — 첫 </style> 앞 맨 뒤) · PC 왼쪽 메뉴(V9NAV·v9Side·v9SideFill, 접기 ed-v9col) · 홈 두 칸(v9HomeCols·v9CalH — 1000px↑ 가운데 달력·아래 할 일, 오른쪽 사업 목록)·한 줄 요약(.v9-hero) · 더보기 아이콘(v9MoreDeco·V9_ML)
                 · v9.1 달력 새로(ck* — renderCal·ckMonthHtml·ckWeekHtml·ckHome·cmDay 날짜 창·빠른 넣기 cmQuick) · 음력·공휴일 계산(LU·cmHol·cmLun, 반복 cmExpand) · 날씨(wx* — 기상청 ed-g2b-key → 도우미 → Open-Meteo, ed-wx·ed-wxreg·특보 ed-wxwarn)
                 · v9.2 현장 지도 새로(전체 화면 body.wjfs — wjfHtml 위 막대·찾기·칩·층 메뉴, 아래 시트 wjs(peek/half/full, PC는 오른쪽 판) 탭 WJT 한눈에·공사·건물·사진기록, 건물 카드 wjBldCard, wjDrawSchool) · 학교 자료 SN(사업노트 백업 .saeop에서 원주만 — snFromFile·IndexedDB meta 'sndata'·드라이브 school-data.json, 저장소엔 안 넣음) · 동기화 아끼기(syncPol ed-syncpol·bigWait·gzBlob/blobText·strHash 같으면 안 올림·syncPolSheet) · 홈 달력 월/주(ed-hcalv)
                 · v9.3 나이스 복무 가져오기(nxSheet·nxParse·nxApply — 근무상황 엑셀·복사 → 달력 메모 src:'neis', 달력 ⋯ 메뉴·서류 받는 곳)
                 · v9.4 나이스 복무 자동(nxa* — 공감 도우미 1.2 op 'neis' mem·caps·fetch로 로그인한 나이스 창의 조회를 배워(ed-nxauto) 날짜만 바꿔 다시 부름, 사람 고르기 ed-nxppl, nxaKick 30분마다)
                 · v9.5 인증서 바로 로그인(gk* — 더보기 카드 gkCardHtml·gkPaint, 공감 도우미 1.3 op 'login' status·go만, 비밀번호·PIN은 확장 작은 창에만)
                 · v9.6 준공 정산서(stl* — stlForm·stlCalc 사후정산 항목 실제 금액 → 정산 도급액·준공금, p.sup.stl, budRows 감쌈) · 출장복명서 새 서식(tripForm 바꿈, 보관본 이어서 고치기 d.tp2·docView 감쌈 — tp2Doc·tp2Html 결재란 ed-trip-sign, 1. 출장 내용 2. 조치 계획 3. 증감표, 미리 보기, Claude 무료)
                 · v9.7 설계변경 편집(대비표 삭제 data-cdel·되살리기·일위대가 다시 고치기 V.iw.edit·계약 단가로 추가 libDraw·새 공종 gNew, chgBook '신규 일위대가' 시트 IWR 수식 연결)
                 · v10.0 도면 범위 → 분야별 분석(rng* — RNG 간선·분전반·전등·전열, ed-rng-+scanKey 동기화, renderCls 위 #rngBox, rngChk·rngCables·rngPanelSum 글자 판독, lightPages·symPages·runReview가 범위를 따름) · 분야별 'Claude와 보기'(rngClaude·rngPrompt — 글 기본, 그림은 체크할 때만, rngMask·rngPageImg로 공사명·학교·업체·표제란 가림)
                 · v10.1 Claude 주고받기(clGo — 키 있으면 clAsk 앱 안에서 바로·답 그 자리에 / 없으면 clHand PDF 한 개(clPdf)로 Claude 앱·공유창 + clWait 돌아오면 클립보드 저절로 붙임) · freeClaudeBox·freeClaudeBind 새로 · 복명서 사진·증감표 같이 · clImages 가림
                 · v10.2 도면 범위 ↔ PC Claude Code(rngToCC → _VOLT/도면검토/<도면>/범위.json·분야/요청.md·n쪽.png, 스킬 volt-rng, ccImport volt:'rng' → ed-ccrng → rclTake) · Claude 결과 저장 ed-rng-cl-+scanKey(rclGet·rclPut·rclMerge) · 맞음/틀림 rclVerdict(틀림 → ed-rvnote) · 도면에 표시 rclMark · 앱 개선 요청 복사 rclFixText
                 · v10.3 Claude Duet 맞춤(gcEvents 감쌈 — 사업 설명 gcProjLine·[공감 지적] 기한·[공감 할 일] 착공계·준공·[공감] 오늘 할 일 목록 'td', duetText 알려 줄 말, gConnect에 캘린더 권한 같이 ed-gtokcal, gcAuto 30분마다)
                 · v10.4 업체 명함 → 업체 정보: bcForm·bcOcr(Tesseract)·bcParse·bcMerge·bcKeep(원본은 계약 절차 서류)·bcLine·사업대장 연락처
                 · v10.5 관급자재 표·번호 자동 채움(govForm 새로·govSum 천원 올림·govEduOver·govFin 납품요구 수수료) · 공사대장 renderReg 새로(rg*) · 발주 현황 관급 줄 · 시뮬레이션 고침(boqMoney·stlBase·budSum·eduDefaults 기성/준공금)
                 · v10.5.2 예산 원인행위 대기 중·원인행위잔액(budSum wait·avail) · 지출 넣기 budPayForm(plan.bud.pay) · 품의 후 원인행위 전 경고·오늘 할 일
                 · v10.5.3 사업관리카드 줄 → 집행 건(budEduFor·BUD_TRW) 지출·원인행위 기준, 지출 넣기 버튼 뺌
                 · v11.0 내역 자동 검산 QX: 품셈 표 PQT·해설 비율 PQF·pumOf(품명→품셈)·pqFit(적힌 품을 비율 곱으로 설명) · qxBuild(파일→일위대가·목록·내역·집계·원가) · qxRun(검사) · qxWon(금액 영향) · qxCard(먼저 볼 것)·qxSheet(일위대가 한 장)·qxXlsx(검토의견 엑셀) · 정상/의견서 판정 ed-qxv(동기화) · 건설공사 표준품셈 pum2-data.js
                 · v11.1 도면 엔진·CAD 작업대: GLX(WebGL2 선 그리기 — 칸·단계 3개로 나눠 보이는 것만, 안 되면 옛 캔버스)·SegL(선 배열)·CADSAVE(IndexedDB elec-review-cad 'd:'+지문 — 다시 열기)·PGC/pgAhead(다음 쪽 미리) · cad-worker.js v2(선·글자·블록·레이어) · cx*: cxFrames(도곽→도면 한 장씩, C.fr)·cxSub(한 장만 떼기)·cxLegend(범례에서 이름)·cxCount(심벌 세기 — 범례·표·겹친 것·철거 뺌)·cxTabs(도면의 등기구 표 읽어 비교)·cxClus(스위치 구수)·cxShape(블록 아닌 심벌 모양 찾기)·cxTap/cxBox/cxPop · cxMatch·cxBoqSheet(내역과 맞추기, ed-cxmap 동기화)·cxLen(레이어 길이)·cxXlsx·cxCmp(차수 심벌 수 변화)·cxPdf/docOf(DWG를 PDF처럼 — 비교·겹치기·지적 위치·글자)
                 · v11.2 한 번에 출력·지우기: 지우기 cxEr*·er*(erTap 누르기·erBox 네모·erGo·cxClip 선 자르기, 이 기기 ed-cxer-<지문>) — 원본은 그대로, 한 장 떼기 cxSub에 반영 · 출력 plSheet(굵기 종류별·색깔별·레이어별 ed-cxplot) plPdf(직접 쓰는 PDF: 선 벡터+글자 마스크+찾기용 글자)·plDxf(R12 DXF) · cad-worker dxfDb(DXF 바로 읽기)
                 · v11.3 설계변경 자유 편집: 품목 바꾸기(data-crep — 원래 품목 0 + 신규 a.from, chgRows가 바로 아래로)·ilwiOf(내역→호표)·ilwiFromBlock 새로(비율 줄은 바탕을 확인해 이어 줌, 겹친 호표 nest) · 품셈에서 인공 pm*(pmAuto 이름으로·pmFind 찾기·pmTable 표 숫자 누르기·할증 칩) · 여러 줄 붙여넣기 chgPaste·pasteDraw · 도면 수량→설계변경 cxToChg · 묶어 삭제·%
                 · v11.4 PDF 도면 자동 세기(px*: pxTabs 수량표 읽기 → pxTm 심벌 모양 → pxFind 같은 모양 찾기 → pxRun 표와 맞추기 / 앱 연결 pxShow·pxTap·pxAll·pxTot) · 도면 화면 정리(#tb2 단추 4개·tlSheet 도구·mdBar·INSP 3탭·v7revBar 4칸)
                 · v11.5 뒤로 버튼 하나로(BK·bkTop·bkClose·bkBack — 맨 위 창부터, 새 창 종류는 BK_OV·창 안 '이전'은 BK_STEP에 더한다) · 폰 간단 모드(SM·sm*, 화면 v-smh/sms/smi/smd/smf, ed-simple) · 학교 연결 바꾸기·빼기 wjLink · 출장 끝내기 tripEnd·tripStop·tripLast · 사진 넘겨 보기·확대 phZoom
                 · v11.6 하자 관리(df* — dfRows 담보기간 남은 공사, dfNeed 반기 정기검사, dfRec 기록, dfJoseo 조서, dfXlsx 관리부) · 계약법 기한 lawItems·지연배상금 lateMoney · 주간·월간 업무 정리(wk*) · 출장복명서 본문 tmBody(사업마다 한 덩어리)
                 · v11.7 전기 그림 카드(crd* — 자료 › 그림 카드, 숨김 탭 card, 내용은 cards-data.js 44장, 화면 crdSvg·사진 crdPng 같은 도형 목록, 별표·메모 ed-cards), 설계변경 신규 비목 협의단가(W.mid)
                 · v11.8 폰↔PC 동기화 새로(cloudSync·jm3 세 갈래·sySheet) · 화면 전환·자리 기억·계산 한 번만(MM) · 지도 앱처럼(MP·mp*, 간단 모드에도) · 사진 찾기·고르기(PF·pf*) · 고치기·지우기·옮기기·되돌리기(edDo·TR·mgSheet·pjPick·projDel) · 한 번에 인쇄(PR·pr*·plSheet — DWG·DXF·PDF 섞어서 미리보기)
                 · v11.9 모의 운영으로 다듬기: 단계 모델 stOf·pjModel(공종마다)·사업 화면 renderPj(지금 할 일 한 칸+챙길 것+네 단계) / 추진 사업 현황 bd*·renderProg(전체·설계·발주·공사·준공·끝 표, BD_C 열) / 계약서 바로 반영 ctRead·ct* / 한 번에 검토·검토의견서·차수 비교 rv* / 설계변경 기준 자동 chgPickBase / 정산 계약금액 맞춤 stlBase / 창 닫으면 뒤 화면 새로 aftKick / 처음 설정 stSheet·더보기 묶음 stMore
                 · v11.10 도면 읽기·메모: 여러 개 겹쳐 고르기 S.cxP·cxPs·cxTog·cxKind1(종류 칩)·나머지 흐리게 dimPaint(ed-cxdim) — 심벌 열쇠는 o._k(블록이름⟨옆 글자⟩, cxLegend가 붙임) / 처음 보는 심벌 cxUnk·cxNew, 빠진 곳 찍기·빼기 cxFix·cxAd(ed-cxadd-지문, 동기화) / 전기 계통 읽기 el*(순수 함수: elFeed 간선표·elPanels 결선도·elLabels·elSite·elLight·elCross 도면끼리, elAll이 한 파일 전체를 한 번 — CAD는 C._el, PDF는 elPdfLoad→S.elP) · 화면 elHtml·elGo(줄 누르면 S.elF 자리만 밝게)·elSheets 엑셀·elDrawRows 내역 대조·elDump 개선용 자료 / 떠다니는 메모 nm*(S.mk.memo)·메모 모음 nmSheet
                 · v11.11 나라장터 조회·업체 명부·바로 보내기: 탭 'bid' renderBid(공고·개찰 gbList·gbSheet·gbFind / 업체 crpHtml·crpSheet) — 자료 모으기 gbAll(data/g2b.json + data/corps-wonju.json 낙찰 W + 낙찰 프로그램 bids.json + 지금 찾기 gbLive), 사업 맞추기 gbScore·gbAuto(저절로)·gbLink/gbUn(직접, plan.g2b·g2bHow·g2bNo·g2bSnap), 업체 crpOf(직접 plan.co → 계약 → 명함 → 낙찰), bcOf가 명부로 빈칸 채움 / 구글 메일 gmConfirm·gmSend(gmail.send, 토큰 ed-gtokgm) — 업체 안내 메일·지적사항·검토의견서 / 명부 만들기 tools/corps-build.mjs(corps.yml 월·목)
                 · v8.7 출장 끝 감독일지 tripDailyOffer · 받는 곳 사진 phInbox(EXIF·카톡 파일 이름 날짜 kakaoDate, 위치 없으면 phAssign 한 번) · 에듀파인 품목 엑셀 euSheet·euBook(양식 열 ed-eduup) · 지적 도면 위치 dwPick·dwBlock(it.dw) · 지적 저장 뒤 보내기 issAfterSave · 사용 기록 use*(ed-use 이 기기) · 지도 학교 배지·학교 정보 창 wjPanel
                 · v8.3 현장 지도(공사감독 — renderMap·wjSup 공종별 감독 상태·wjSiteSt·wjTripAdd 출장 담기·wjMatch·wjBld 학교 땅·건물 — data/wonju-schools.json 91교, Leaflet, 브이월드 키 ed-vwkey) · PC Claude Code 연결(ccExport CLAUDE.md·skills·_VOLT/현황.json, ccImport '_VOLT 가져오기')
                 · v8.2 도면검토 무료 Claude 왕복(clFreePrompt·clParse — docs/review-std.md 기준 문서 + 지난 교정 ed-rvnote) · 맞음/틀림 교정·교정 사례 복사(clCase)
                 · 받은 사진 가져오기(phImport·exifRead) · 사진 공유(phShareSet·phDayLink) · 홈 오늘 할 일(todayItems) · 말로 적기(micTo) · 무료 Claude 상자(freeClaudeBox·freeClaudeBind)
   [자료]        시공요소 사전(ELEM) · 업무 흐름지도(FLOW) · 검토 가이드 · KEC·법령 검색
   [뼈대]        탭(TAB_G·renderTabs·setTab) · 뒤로가기(NAV) · 공통 UI(snack·busyBtn·emptyState) · 맨 끝: APP_VERSION·서비스워커·window.__app(시험용)
   덮어쓰기 주의: renderHome·renderQA·renderAutoPanel·qaAddFiles·addGroupFromBox·syncKick 은 뒤쪽 구역에서 감싸 고쳐 쓴다
   (var _x0=x; x=function(){…_x0…}). 같은 이름 function 을 두 번 선언하면 뒤의 것이 이기므로 새 함수 이름은 꼭 검색해 볼 것.
```
