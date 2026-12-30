// R1843 이야기에서 중요한 보스의 제 큰 동작(Node, GPU 없음): 첫 마주침(greet), 체력 65%·30% 의 분노(form1·form2), 무릎 꿇기(kneel), 셋째 공격.
//  사용자 2026-12-25 "특히 모션들 영웅 보스 몹들 최대한 aaa급에 가깝게 … 렉이랑 버그만 없게". 공통 몸짓(R1841)이 부르는 자리는 그대로 두고, 모델에 제 동작이 있으면 그것을 쓴다.
'use strict';
const {stage}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,near=(a,b,e=.03)=>Math.abs(a-b)<=e;
/** 제 동작을 가진 보스: hop 은 두 발이 떠야 하는 공격 */
const SET={balrog:{name:'발록 · 지옥의 문지기',zone:'dist06',melee:['atk1','atk2','atk3'],hop:'atk3',hot:true},
 violetangel:{name:'보라검천사',zone:'dist01',melee:['atk1','atk2']},
 swamplord:{name:'늪의 뿔악마 군주',zone:'dist02',melee:['atk1','atk2']},
 bloodhunter:{name:'핏빛 수호로 추격자',zone:'dist03',melee:['atk1','atk2']},
 lucifer:{name:'루시퍼 · 가면 벗은 초천사',zone:'ep1a11',melee:['atk1','atk2']},
 fallenKnight:{name:'타락천사 기사',zone:'last301',melee:['atk1','atk2']},
 fallencomrade:{name:'첫 동료의 악마잔영',zone:'dist04',melee:['atk1','atk2']},
 messenger:{name:'숨이 끊긴 전령의 그림자',zone:'dist05',melee:['atk1','atk2']},
 blackpillar:{name:'소환진 검은기둥',zone:'dist06',melee:['atk1','atk2'],hot:true},
 stabilizer:{name:'백의 안정화 감독',zone:'ep1a08',melee:['atk1','atk2']},
 deepsurgeon:{name:'병원 심부의 집도의',zone:'ep1a08',melee:['atk1','atk2']},
 syringewraith:{name:'중독을 부르는 주사기 환영체',zone:'ep1a09',melee:['atk1','atk2']},
 ruincore:{name:'오만의 폐허핵',zone:'ep1a10',melee:['atk1','atk2']},
 smilingmask:{name:'초천사의 웃는 가면',zone:'ep1a11',melee:['atk1','atk2']},
 gate72:{name:'교만의 잔향 · 제72문',zone:'ep1b01',melee:['atk1','atk2']},
 slothShell:{name:'나태의 껍데기 파수',zone:'ep1b02',melee:['atk1','atk2']},
 slothMan:{name:'나태에 잠식된 남자',zone:'ep1b02',melee:['atk1','atk2']},
 crackedEcho:{name:'금이 간 비교잔영',zone:'ep1b03',melee:['atk1','atk2']},
 leviathan:{name:'호텔 부매니저 · 레비아탄',zone:'ep1b03',melee:['atk1','atk2']},
 kitchenOverseer:{name:'폐기주방 감독',zone:'ep1b04',melee:['atk1','atk2']},
 beelzebub:{name:'최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑',zone:'ep1b04',melee:['atk1','atk2']},
 stageDirector:{name:'심장빛 무대감독',zone:'ep1b05',melee:['atk1','atk2']},
 seoyun:{name:'붉은 하이힐의 서윤',zone:'ep1b05',melee:['atk1','atk2']},
 ledgerWatcher:{name:'금고 장부감시자',zone:'ep1b06',melee:['atk1','atk2']},
 mammonAdult:{name:'회장에게 고용된 총지배인 · 맘몬',zone:'ep1b06',melee:['atk1','atk2']},
 thornWarden:{name:'겨울숲 가시파수',zone:'ep1b06b',melee:['atk1','atk2']},
 mammonBoy:{name:'소년이 된 총지배인 · 맘몬',zone:'ep1b06b',melee:['atk1','atk2']},
 wrongwaywitness:{name:'파란불 역주행 목격자',zone:'murder01',melee:['atk1','atk2']},
 blueexecutor:{name:'파란불',zone:'murder03',melee:['atk1','atk2']},
 flameKnight:{name:'호텔 화염기사',zone:'ep1b07',melee:['atk1','atk2']},
 wrathEar:{name:'불을 지른 청소부 · 분노의 귀',zone:'ep1b07',melee:['atk1','atk2']},
 corpseBodyguard:{name:'흑마법사의 시체경호체',zone:'ep1b08',melee:['atk1','atk2']},
 hotelChairman:{name:'백색 정장의 호텔 그룹 회장',zone:'ep1b08',melee:['atk1','atk2']},
 computeCore:{name:'생체부트로더 연산핵',zone:'ep1b09',melee:['atk1','atk2']},
 cyborgChairman:{name:'사이보그 회장 · 생체 부트로더',zone:'ep1b09',melee:['atk1','atk2'],still:['g1','g2','g3','g4']},
 warmanager:{name:'제4단계 전쟁관리자',zone:'u201',melee:['atk1','atk2']},
 mercy:{name:'제8단계 자비 교정관',zone:'u202',melee:['atk1','atk2']},
 gateframe:{name:'기억의 문 수호 프레임',zone:'u203',melee:['atk1','atk2']},
 controller:{name:'컨트롤러 · 기억의 문',zone:'u203',melee:['atk1','atk2']},
 memcensor:{name:'기계화 제12단계 기억 검열기',zone:'u204',melee:['atk1','atk2']},
 reversal:{name:'제14단계 역전 관리자',zone:'u205',melee:['atk1','atk2']},
 core:{name:'제17단계 중앙이주 코어',zone:'u206',melee:['atk1','atk2']},
 puppetmist:{name:'꼭두각시 실안개',zone:'last302',melee:['atk1','atk2']},
 bulmyeongwi:{name:'불면귀',zone:'last303',melee:['atk1','atk2']},
 goblinchief:{name:'고블린 추장',zone:'last305',melee:['atk1','atk2']},
 firstcmd:{name:'최초명령 코어 오염체',zone:'kair01',melee:['atk1','atk2']},
 arbelia:{name:'아르벨리아를 묶은 변조 명령',zone:'kair02',melee:['atk1','atk2']},
 sirenmor:{name:'세이렌 모르',zone:'kair03',melee:['atk1','atk2']},
 restharvest:{name:'휴식 수확관 · 과로의 수문장',zone:'kair04',melee:['atk1','atk2']},
 gate49:{name:'상위수문장 49',zone:'kair04',melee:['atk1','atk2']},
 gate50:{name:'상위수문장 50',zone:'kair04',melee:['atk1','atk2']},
 gate51:{name:'상위수문장 51',zone:'kair05',melee:['atk1','atk2']},
 gate52:{name:'상위수문장 52',zone:'kair06',melee:['atk1','atk2']},
 gate53:{name:'상위수문장 53',zone:'kair07',melee:['atk1','atk2']},
 gate54:{name:'상위수문장 54',zone:'kair07',melee:['atk1','atk2']},
 upper55:{name:'상위수문장 55',zone:'kair08',melee:['atk1','atk2']},
 upper56:{name:'상위수문장 56',zone:'kair09',melee:['atk1','atk2']},
 upper57:{name:'상위수문장 57',zone:'kair09',melee:['atk1','atk2']},
 upper58:{name:'상위수문장 58',zone:'kair10',melee:['atk1','atk2']},
 upper59:{name:'상위수문장 59',zone:'kair02',melee:['atk1','atk2']},
 upper60:{name:'상위수문장 60',zone:'kair02',melee:['atk1','atk2']},
 gate01:{name:'대수문장 01',zone:'kair05',melee:['atk1','atk2']},
 gate02:{name:'대수문장 02',zone:'kair06',melee:['atk1','atk2']},
 gate04:{name:'대수문장 04',zone:'kair07',melee:['atk1','atk2']},
 gate05:{name:'대수문장 05',zone:'kair08',melee:['atk1','atk2']},
 gate06:{name:'대수문장 06',zone:'kair10',melee:['atk1','atk2']},
 gravekeeper:{name:'망각 묘지기 · 삭제된 선택',zone:'kair09',melee:['atk1','atk2']},
 rivalsuper:{name:'상대 초인',zone:'u201',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 cultseal:{name:'교주의 인장',zone:'last302',dream:true,melee:['atk1','atk2']},
 nightAuditor:{name:'공실장부 당직감사',zone:'murder02',melee:['atk1','atk2']},
 rooftopcustodian:{name:'옥상 인과보관인',zone:'murder03',melee:['atk1','atk2']},
 sealedCore:{name:'진술 봉쇄 인과핵',zone:'murder04',melee:['atk1','atk2']},
 signaldevourer:{name:'의존 신호 포식자',zone:'hando01',melee:['atk1','atk2']},
 corecarrier:{name:'코어 운반 집행자',zone:'hando02',melee:['atk1','atk2']},
 phantomreplica:{name:'환수검 모조체',zone:'hando03',melee:['atk1','atk2']},
 nightmareking:{name:'EGO 강탈 악몽왕',zone:'hando03',melee:['atk1','atk2']},
 chipfirewall:{name:'칩 제단 방화벽',zone:'cult01',melee:['atk1','atk2']},
 netchoir:{name:'네트워크 합창체',zone:'cult02',melee:['atk1','atk2']},
 rian:{name:'이단의목사 한리안',zone:'cult03',melee:['atk1','atk2']},
 baekion:{name:'이단의목사 백이온',zone:'cult03',melee:['atk1','atk2']},
 incubseat:{name:'적그리스도 배양좌',zone:'cult04',melee:['atk1','atk2']},
 hierarch:{name:'교만의 사이보그 교주',zone:'cult04',melee:['atk1','atk2']},
 bioman:{name:'ID 생체조 관리자',zone:'cult05',melee:['atk1','atk2']},
 execcore:{name:'기계재판 집행핵',zone:'cult06',melee:['atk1','atk2']},
 hostess:{name:'봉합부인',zone:'ep1b05',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 cmdentity:{name:'적 지휘 개체',zone:'u201',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 cmdcraft:{name:'적 지휘 기체',zone:'u201',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 cmdwire:{name:'검은 명령선',zone:'u201',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 blackloop:{name:'검은 고리',zone:'dist04',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 coreroot:{name:'코어 아래의 검은 뿌리',zone:'dist05',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 kangjaeheon:{name:'강재헌',zone:'ep1b08',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 grandmanager:{name:'총지배인',zone:'ep1b06',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 whiteguest:{name:'백색 손님',zone:'ep1b06',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 judge:{name:'재판관',zone:'ep1b03',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 paperking:{name:'종이 왕',zone:'ep1b03',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 firsttrumpet:{name:'첫 번째 나팔',zone:'cult02',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 whiteshooter:{name:'백색 사수',zone:'u202',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 seventhtrumpet:{name:'일곱 번째 나팔',zone:'cult06',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 michaela:{name:'미카엘라',zone:'kair05',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 persona:{name:'페르소나',zone:'cult03',hero:'hwando',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 personaMichaela:{name:'페르소나',zone:'cult03',hero:'michaela',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 personaLauren:{name:'페르소나',zone:'cult03',hero:'lauren',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 personaSeoha:{name:'페르소나',zone:'cult03',hero:'seoha',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 personaNeon:{name:'페르소나',zone:'cult03',hero:'neon',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 personaSlayer:{name:'페르소나',zone:'cult03',hero:'slayer',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 personaHunter:{name:'페르소나',zone:'cult03',hero:'hunter',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 personaGunner:{name:'페르소나',zone:'cult03',hero:'gunner',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 storyteller:{name:'스토리텔러',zone:'cult05',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 patroller:{name:'순찰자',zone:'ep1a09',dream:true/* 사몽 방 */,melee:['atk1','atk2']},
 spiritLastGuardian:{name:'마지막 수호자 악성 사념체'/* R3601 */,zone:'ep1a10',melee:['atk1','atk2']},
 spiritSeoyun:{name:'서윤 악성 사념체'/* R3601 */,zone:'ep1b05',melee:['atk1','atk2']},
 spiritArbelia:{name:'아르벨리아 악성 사념체'/* R3601 */,zone:'kair02',melee:['atk1','atk2']},
 spiritDoctorPastorB:{name:'의목사 B 악성 사념체'/* R3601 */,zone:'u202',melee:['atk1','atk2']},
 spiritRaurenTwin:{name:'라우렌 두 주인 악성 사념체'/* R3601 */,zone:'hando01',melee:['atk1','atk2']},
 spiritYunHaram:{name:'윤하람 악성 사념체'/* R3601 */,zone:'murder01',melee:['atk1','atk2']},
 spiritJangMinjae:{name:'장민재 악성 사념체'/* R3601 */,zone:'murder02',melee:['atk1','atk2']},
 spiritLeeUsol:{name:'이우솔 악성 사념체'/* R3601 */,zone:'murder02',melee:['atk1','atk2']},
 spiritHanIkyung:{name:'한이경 악성 사념체'/* R3601 */,zone:'murder03',melee:['atk1','atk2']},
 spiritGoSeojin:{name:'고서진 악성 사념체'/* R3601 */,zone:'murder04',melee:['atk1','atk2']},
 spiritGardener:{name:'얼굴 없는 정원사 악성 사념체'/* R3601 */,zone:'ep1b05',dream:'sz115-S01-2',melee:['atk1','atk2']},
 spiritSeoYeonhwa:{name:'서연화 악성 사념체'/* R3601 */,zone:'dist04',dream:'sz115-S03-4',melee:['atk1','atk2']},
 spiritSeoMuncheol:{name:'서문철 악성 사념체'/* R3601 */,zone:'dist04',dream:'sz115-S03-5',melee:['atk1','atk2']},
 spiritRyuChan:{name:'류찬 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-2',melee:['atk1','atk2']},
 spiritJiyeon:{name:'지연 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-3',melee:['atk1','atk2']},
 spiritGuard:{name:'경비원 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-4',melee:['atk1','atk2']},
 spiritSua:{name:'수아 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-5',melee:['atk1','atk2']},
 spiritSeongho:{name:'성호 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-7',melee:['atk1','atk2']},
 spiritJisu:{name:'지수 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-8',melee:['atk1','atk2']},
 spiritJisuMother:{name:'지수의 어머니 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-8',melee:['atk1','atk2']},
 spiritMinjae:{name:'민재 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-9',melee:['atk1','atk2']},
 spiritSera:{name:'세라 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-10',melee:['atk1','atk2']},
 spiritEunseo:{name:'은서 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-10',melee:['atk1','atk2']},
 spiritDoyun:{name:'도윤 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-10',melee:['atk1','atk2']},
 spiritHaneul:{name:'하늘 악성 사념체'/* R3601 */,zone:'ep1b08',dream:'sz115-S04-13',melee:['atk1','atk2']},
 spiritOfficer:{name:'경성 장교 악성 사념체'/* R3601 */,zone:'last302',dream:'sz115-S05-2',melee:['atk1','atk2']},
 spiritJihyeon:{name:'지현 악성 사념체'/* R3601 */,zone:'last302',dream:'sz115-S05-5',melee:['atk1','atk2']},
 spiritHaeon:{name:'해온 악성 사념체'/* R3601 */,zone:'u201',dream:'sz115-S06-9',melee:['atk1','atk2']},
 spiritNaru:{name:'나루 악성 사념체'/* R3601 */,zone:'u201',dream:'sz115-S06-16',melee:['atk1','atk2']},
 spiritMemoryShooter:{name:'기억사수 악성 사념체'/* R3601 */,zone:'u202',dream:'sz115-RE-3',melee:['atk1','atk2']},
 spiritMichaela:{name:'미카엘라 악성 사념체'/* R3601 */,zone:'kair05',dream:'sz115-M-2',melee:['atk1','atk2']},
 spiritDoctorPastor:{name:'의목사 A 악성 사념체',zone:'ep1b01',melee:['atk1','atk2']},
 spiritBaekTaegang:{name:'백태강 악성 사념체',zone:'dist04',dream:'sz115-S03-2',melee:['atk1','atk2']},
 spiritBaekJaein:{name:'백재인 악성 사념체',zone:'dist04',dream:'sz115-S03-3',melee:['atk1','atk2']},
 spiritHanSiwoo:{name:'한시우 악성 사념체',zone:'dist04',dream:'sz115-S03-6',melee:['atk1','atk2']},
 spiritDogyeom:{name:'도겸 악성 사념체',zone:'ep1a10',dream:'sz115-RA-3',melee:['atk1','atk2']},
 spiritArin:{name:'아린 악성 사념체',zone:'ep1b08',dream:'sz115-S04-6',melee:['atk1','atk2']},
 spiritTaegyeong:{name:'태경 악성 사념체',zone:'ep1b08',dream:'sz115-S04-9',melee:['atk1','atk2']}};
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean);
const start=async(kid,q=SET[kid],o={})=>{const S=await stage({kid,room:{id:q.zone,layer:'STORY',enemies:[],...(q.dream?{samongR103:typeof q.dream==='string'?{zone:q.dream}:{}}:{})},storage:ON,...o}),e=S.boss({name:q.name});if(q.hero)S.W.player.hero=q.hero;/* 페르소나는 지금 영웅의 얼굴일 때만 나온다 */S.W.player.x=e.x+2;S.W.player.y=e.y;await S.ready(e);S.run=(m,f)=>{for(let i=0;i<m;i++){S.draw(dt,e);if(f&&f(i)===false)return i;}return m;};S.run(40);return [S,e,S.live()];};
const pose=L=>Object.fromEntries(Object.entries(L.A.bones).filter(([k])=>k!=='gnd'&&!(L.sim??=new Set([...(L.X.chains||[]).flatMap(c=>c.b),...(L.card?[]:L.X.flat||[]).map(f=>f.b)])).has(k)/* 튀는 진흙과, 게임이 그때그때 흔드는 천·장식, 게임이 보는 쪽으로 눕히는 납작한 날(봉합부인의 가위: 앞뒷면이 같아 반 바퀴 뒤집혀도 같은 그림)은 몸의 자세가 아니다 */).map(([k,b])=>[k,b.quaternion.toArray()]));
/** 그림 묶음이 바뀌는 때(카드 인형)를 막 지났나 */
const swap=(A,m)=>(m.vis||[]).some(([t])=>t>0&&A.t>=t-1e-6&&A.t<t+dt*1.6);
const gap=(a,b)=>{let m=0;for(const k in a){const d=Math.abs(a[k].reduce((s,v,i)=>s+v*b[k][i],0));m=Math.max(m,2*Math.acos(Math.min(1,d))*180/Math.PI);}return m;};
(async()=>{
 for(const kid in SET){if(ONLY.length&&!ONLY.includes(kid))continue;const Q=SET[kid],[S,e,L]=await start(kid),B=S.api,A=L.A,C=A.clips,P=S.W.player;
  // 사슬·천·장식까지 한 뼈라도 숫자가 아닌 값이 되면 그 뒤로 몸 전체가 화면에서 사라진다(최초명령 코어가 첫 포효 뒤 사라지던 일). 이 보스의 모든 동작이 끝날 때까지 장면마다 본다
  let broke=null;{const run9=S.run;S.run=(k,f)=>run9(k,()=>{const r=f?.();if(!broke){const b=Object.entries(A.bones).filter(([,q])=>![...q.position.toArray(),...q.quaternion.toArray(),...q.scale.toArray()].every(Number.isFinite)).map(([k])=>k);if(b.length)broke=[A.cur?.name,+A.t.toFixed(2),b.length,...b.slice(0,3)];}return r;});}
  {const bad=[];for(const k in C)for(const [i,K] of Object.entries(C[k].m.bend||{})){const w=L.X.chains[i].b.length+1;for(const r of K)if(r.length<w||!r.every(Number.isFinite))bad.push([k,+i,r[0],r.length,w]);}ok(!bad.length,kid+': 사슬 굽힘 줄마다 마디 수만큼 값이 있음',bad.slice(0,3));}
  /* 카드 인형은 거울이 저절로 되고 온몸 뼈대는 몸째 돌아서므로 왼쪽 짝이 없다. 조각 인형(발록)만 짝이 있다 */const card=!!L.card,pair=!card&&!!C.atk1m,want=['greet','form1','form2','kneel'].flatMap(k=>pair?[k,k+'m']:[k]);const miss=want.filter(k=>!C[k]?.m.solo);ok(!miss.length,kid+': 제 큰 동작과 왼쪽 짝이 모두 있음',miss);if(miss.length)continue;
  // 몸에 붙은 낫다리 밑동은 0.2초 안에 한 바퀴 가까이 헛돌지 않는다(R2618: 뒤 아래 낫이 -85도와 275도를 오가며 공격 첫머리와 쓰러질 때 한 바퀴 돌던 버그)
  for(const b of Q.still||[]){let best=0,at='';for(const k in C)for(const t of C[k].tr){if(t.n!==b||!t.q)continue;const a=[],T=i=>t.t?t.t[i]:i*C[k].dur/(t.k-1);for(let i=0;i<t.k;i++){let g=2*Math.atan2(t.v[i*4+2],t.v[i*4+3])*180/Math.PI;if(i)g=a[i-1]+((g-a[i-1]+540)%360+360)%360-180;a.push(g);for(let j=i-1;j>=0&&T(i)-T(j)<=.2001;j--)if(Math.abs(g-a[j])>best){best=Math.abs(g-a[j]);at=k+' '+T(j).toFixed(2);}}}ok(best>0&&best<180,kid+': '+b+' 낫다리가 한 바퀴 헛돌지 않음(0.2초에 도는 도)',[+best.toFixed(0),at]);}
  // ① 선 자세에서 시작해 선 자세로 끝난다(이음매 없음)
  const seam=k=>{const c=C[k],i=k.endsWith('m')&&C.idlem||C.idle;/* 검은 고리는 좌우가 같아 선 자세에 왼쪽 짝이 없다 */let a=0,b=0;for(const t of c.tr){if(!t.q)continue;const q=i.tr.find(z=>z.n===t.n&&z.q);if(!q)continue;const d=(u,o,w,p)=>2*Math.acos(Math.min(1,Math.abs([0,1,2,3].reduce((s,j)=>s+u[o+j]*w[p+j],0))))*180/Math.PI;a=Math.max(a,d(t.v,0,q.v,0));b=Math.max(b,d(t.v,(t.k-1)*4,q.v,0));}return [+a.toFixed(1),+b.toFixed(1)];};const lim=card?Math.max(6,...seam('atk1'))+.5:6;/* 카드 인형의 거미 다리·날개는 서 있을 때도 흔들려 첫 칸이 조금 다르다: 늘 쓰던 공격보다 벌어지지 않으면 된다 */for(const k of want){const [a,b]=seam(k);ok(a<lim&&b<lim,kid+'.'+k+': 선 자세로 이어짐(도)',[a,b,lim]);}
  // ② 부르는 자리: 인사·65%·30% 에 제 동작이 나오고, 그동안 서 있고, 끝까지 간다. 보는 쪽에 맞는 짝을 쓴다
  const shakes={};
  for(const [num,name,side] of [[0,'greet',1],[1,'form1',-1],[2,'form2',1],[0,'greet',-1],[1,'form1',1],[2,'form2',-1]]){e.rest=0;P.x=e.x+2*side*Math.cos(Math.PI/4);P.y=e.y-2*side*Math.sin(Math.PI/4);S.run(100);ok(B.rage(e,num,{rest:true})===true,kid+'.'+name+': 받아 줌');S.run(3);const got=A.cur.name;ok(L.big?.clip===name&&!L.big.syn&&A.cur.base===name,kid+'.'+name+': 제 동작',[L.big?.clip,got]);if(side<0&&pair)ok(got===name+'m'||got===name,kid+'.'+name+': 왼쪽 짝',got);{const m9=C[name].m,end=Math.max(m9.hit||0,...(m9.quake||[]).map(q=>q[0]));ok(e.rest>=Math.max(Math.min(end+.62,C[name].dur*.87),C[name].dur*.8-.06)&&e.rest<=C[name].dur*.885,kid+'.'+name+': 마지막 한 방의 여운까지 섬(2.4초에 끊기지 않음)',[+e.rest.toFixed(2),end,C[name].dur]);}
   const y0=L.yaw,t0=S.W.time,m9=A.mirror,m=C[name].m;let jump=0,turn=0,flip=0,shake=0,late=0,hot=0,p=null,low9=9;P.x=e.x-2*side*Math.cos(Math.PI/4);P.y=e.y+2*side*Math.sin(Math.PI/4);/* 도중에 영웅이 반대쪽으로 */
   S.run(400,i=>{if(!L.big)return false;/* 엔진의 단계 시계가 도중에 쉼을 .65초로 줄여도(R110 의 12초마다) 큰 동작은 이어진다 */if(i===50)e.rest=.65;else e.rest=Math.max(0,e.rest-dt);if(i>50&&L.big.el<C[name].dur*.78)low9=Math.min(low9,e.rest);const q=pose(L);if(p&&!swap(A,m))jump=Math.max(jump,gap(p,q));p=q;turn=Math.max(turn,Math.abs(L.yaw-y0));if(A.cur.name!==got||A.mirror!==m9)flip++;const j=Math.hypot(L.jx,L.jy)/L.scale,on=m.quake.some(([a])=>A.t>=a&&A.t<a+.5);if(on)shake=Math.max(shake,j);else late=Math.max(late,j);hot=Math.max(hot,L.hot||0);});
   ok(near(S.W.time-t0,C[name].dur-.05,.12),kid+'.'+name+': 끝까지 감',[S.W.time-t0,C[name].dur]);ok(low9>0,kid+'.'+name+': 단계 시계가 쉼을 줄여도 끊기지 않음',+low9.toFixed(2));ok((card||turn<.2)&&!flip,kid+'.'+name+': 도중에 돌아서거나 짝이 바뀌지 않음',[turn,flip]);ok(jump<75,kid+'.'+name+': 한 장면에 튀지 않음(도)',+jump.toFixed(1));ok(shake>.008&&shake<.05&&late<1e-9,kid+'.'+name+': 울림은 구르고 박는 순간에만',[shake,late]);{const w=shakes[name];if(w)ok(Math.abs(shake/w-1)<.04,kid+'.'+name+': 언제 시작해도 울림의 세기가 같음',[+w.toFixed(5),+shake.toFixed(5)]);shakes[name]=shake;}if(Q.hot)ok(hot>1.7,kid+'.'+name+': 불이 달아오름',hot);S.run(30);ok(!L.big&&/idle|turn/.test(L.pose),kid+'.'+name+': 다시 섬',L.pose);}
  if(Q.hot){S.run(240);ok(L.hot>1.05&&L.hot<1.4,kid+': 화난 뒤에는 늘 조금 더 뜨거움',L.hot);}
  // ③ 기믹을 풀면 제 무릎 꿇기: 빈틈만큼 버티고, 되풀이 이음매가 없고, 불이 사그라든다
  {const t=S.W.time;e.r1640Open=t+4;S.run(3);ok(L.big?.clip==='kneel'&&!L.big.syn,kid+': 제 무릎 꿇기',L.pose);let jump=0,p=null,low=9,cold=9;S.run(230,()=>{const q=pose(L);if(p&&!swap(A,A.cur.m))jump=Math.max(jump,gap(p,q));p=q;if(S.W.time-t>1.2&&S.W.time-t<3.6){low=Math.min(low,(A.bones.hips||A.bones.sp3||Object.values(A.bones)[0]).position.y);cold=Math.min(cold,L.hot||0);}});ok(jump<40,kid+': 버티는 동안 튀지 않음(도)',+jump.toFixed(1));if(Q.hot)ok(cold<.85,kid+': 무릎 꿇은 동안 불이 사그라듦',cold);S.run(120);ok(!L.big,kid+': 빈틈이 끝나면 일어섬',L.pose);e.r1640Open=0;S.run(30);}
  // ④ 공격: 차례로 돌려 쓰고, 셋째 공격은 두 발이 떴다가 닿는 순간 땅을 딛는다
  {const seen=new Set();let bad=[];const foot=()=>{if(!Q.hop)return 0;L.g.updateMatrixWorld(true);return Math.min(...['footL','footR'].map(b=>(A.bones[b].matrixWorld.elements[13]-L.h)/L.scale));},rest0=foot();P.x=e.x+1.3;P.y=e.y-1.3;S.run(90);for(let i=0;i<6;i++){const W=.8;e.attack={angle:Math.atan2(P.y-e.y,P.x-e.x),elapsed:0,windup:W,duration:W+.9,castWindup150:W};let hit=null,up=0,gnd=9;S.run(170,()=>{if(e.attack)e.attack.elapsed+=dt;const el=e.attack?.elapsed??9,c=L.act?.clip;if(c){seen.add(c);const y=foot();if(c===Q.hop){if(A.t>.55&&A.t<.75)up=Math.max(up,y);if(A.t>=.86&&A.t<.95)gnd=Math.min(gnd,y);}if(near(el,W,.009))hit=A.t-C[c].m.hit;}if(el>1.7){e.attack=null;}});if(hit===null||Math.abs(hit)>.02)bad.push(hit);if(up)ok(up-rest0>.4&&Math.abs(gnd-rest0)<.02,kid+': 날아올랐다가 닿는 순간 디딤(발목 높이 m: 선 자세, 뜬 때, 닿은 때)',[rest0,up,gnd]);}ok(Q.melee.every(k=>seen.has(k))&&seen.size===Q.melee.length,kid+': 공격을 모두 돌려 씀',[...seen]);ok(!bad.length,kid+': 닿는 때가 판정과 같음',bad);}
  // ⑤ 끊김: 큰 동작 중에 새 공격이 오면 접고 때린다. 죽으면 곧바로 쓰러진다
  {S.run(60);B.rage(e,1,{rest:false});S.run(30);ok(L.big?.clip==='form1',kid+': 분노 시작',L.pose);e.attack={angle:0,elapsed:0,windup:.8,duration:1.7,castWindup150:.8};S.run(3,()=>{e.attack.elapsed+=dt;});ok(!L.big&&!!L.act,kid+': 새 공격이 먼저',L.pose);e.attack=null;S.run(160);{/* 여운이 끝난 뒤 엔진이 고유 기술을 시작하면 남은 되돌아오기를 접고 처음부터 시전한다. 여운 전에는 끊기지 않는다 */e.rest=0;B.rage(e,1,{rest:true});S.run(3);const k9=L.big?.keep;S.run(400,()=>L.big&&L.big.el<k9-.3);e.r61Action={start:S.W.time,releaseAt:S.W.time+.2,endAt:S.W.time+.3,angle:0};S.run(5);const kept=L.big?.clip;e.r61Action=null;S.run(400,()=>L.big&&L.big.el<k9+.02);e.r61Action={start:S.W.time,releaseAt:S.W.time+.9,endAt:S.W.time+1.4,angle:0};S.run(3);ok(kept==='form1'&&!L.big&&L.act?.kind==='skill',kid+': 여운 뒤의 고유 기술은 처음부터 보임',[kept,L.pose,L.act?.kind]);e.r61Action=null;S.run(160);}B.act(e,'greet');S.run(40);e.hp=0;S.run(4);ok(L.pose==='death'&&!L.big&&!(L.jx||L.jy),kid+': 큰 동작 중 처치',L.pose);}
  // ⑤-2 무릎을 꿇거나 인사하는 동안 체력이 단계를 넘으면(빈틈에 몰아칠 때 흔하다) 잊지 않고 끝난 뒤에 분노한다. 이미 분노·변신 중이면 겹치지 않는다
  {const [S3,e3,L3]=await start(kid,Q),A3=S3.api,after=()=>{S3.run(700,()=>L3.big?.clip==='kneel'||L3.big?.clip==='greet'?undefined:false);S3.run(30,()=>L3.big?false:undefined);return L3.big?.clip;};
   e3.r1640Open=S3.W.time+2.6;S3.run(50);ok(L3.big?.clip==='kneel'&&A3.rage(e3,1,{rest:true})===true&&L3.big?.clip==='kneel',kid+': 무릎 꿇은 동안의 65%를 받아 두고 무릎은 그대로',L3.big?.clip);const g=after();ok(g==='form1'&&e3.rest>0,kid+': 무릎을 편 뒤 65% 분노',[g,e3.rest]);ok(A3.rage(e3,2)===false,kid+': 분노 중에는 겹치지 않음');S3.run(300);
   A3.rage(e3,0);S3.run(30);ok(L3.big?.clip==='greet'&&A3.rage(e3,1)===true&&A3.rage(e3,2)!==null,kid+': 인사 중의 단계',L3.big?.clip);const h=after();ok(h==='form2',kid+': 인사 중에 두 단계를 넘으면 뒤의 것',h);S3.run(300);
   e3.attack={angle:0,elapsed:0,windup:.8,duration:1.7,castWindup150:.8};S3.run(6,()=>{e3.attack.elapsed+=dt;});A3.rage(e3,1,{rest:true});e3.attack=null;e3.r1640Open=S3.W.time+2;S3.run(10);ok(L3.big?.clip==='kneel',kid+': 기다리던 중에 빈틈이 나면 무릎 먼저',L3.big?.clip);const q=after();ok(q==='form1',kid+': 그 뒤에 분노',q);
   S3.run(300);e3.r1640Open=S3.W.time+2;S3.run(50);A3.rage(e3,2,{rest:true});e3.hp=0;S3.run(300);ok(L3.pose==='death'&&!L3.big&&!L3.rage,kid+': 받아 둔 채 죽으면 그대로 쓰러짐',L3.pose);}
  ok(S.finite()&&!B.inspect().lastError,kid+': 오류 없음',B.inspect().lastError);
  // ⑥ 모션 줄이기: 울림 없음
  ok(!broke,kid+': 큰 동작과 공격 내내 깨진 뼈가 없음',broke);
  {const [S2,e2,L2]=await start(kid,Q);S2.W.settings=Object.assign(S2.W.settings||{},{reducedMotion:true});S2.api.act(e2,'form1');let j=0;S2.run(120,()=>{j=Math.max(j,Math.hypot(L2.jx,L2.jy));});ok(j===0,kid+': 모션 줄이기면 떨지 않음',j);}}
 // ⑦ 제 인사가 없는 보스는 예전처럼 공통 포효, 울림·불기운 값이 없거나 망가져도 0
 {const [S,e,L]=await start('netchoir',{name:'네트워크 합창체',zone:'cult02'});for(const n of ['greet','form1','form2','kneel'])delete L.A.clips[n];/* 이제 모든 보스가 제 큰 동작을 가져서, 제 동작을 뺀 모델로 공통 몸짓을 본다(R3128) */ok(!L.A.clips.greet,'네트워크 합창체: 제 인사를 뺀 모델');S.api.rage(e,0);S.run(3);ok(L.big?.clip==='roar'&&!!L.big.syn,'네트워크 합창체: 공통 포효',L.big?.clip);{S.run(200);e.rest=0;S.api.rage(e,1,{rest:true});S.run(3);ok(L.big?.clip==='roar'&&e.rest>1&&e.rest<=2.4,'네트워크 합창체: 공통 포효는 예전처럼 2.4초까지만 섬',e.rest);S.run(200);e.rest=0;}const {quakeAt,heatAt}=S.api;ok(typeof quakeAt==='function'&&quakeAt({},1)===0&&quakeAt({quake:[]},1)===0&&quakeAt({quake:[[1,.03]]},.99)===0&&near(quakeAt({quake:[[1,.03]]},1),.03,1e-9)&&quakeAt({quake:[[1,.03]]},1.5)===0,'울림 값의 끝');ok(typeof heatAt==='function'&&heatAt({},1)===0&&heatAt({heat:[]},1)===0&&heatAt({heat:[[0,0],[1,1],[2,0]]},1)===1&&heatAt({heat:[[0,0],[1,1],[2,0]]},9)===0&&heatAt({heat:[[.5,.2]]},0)===.2,'불기운 값의 끝');}
 console.log(`\nR1843 제 큰 동작: ${n-fail}/${n}${fail?' 실패 '+fail:' 모두 통과'}`);process.exit(fail?1:0);
})().catch(e=>{console.log(String(e?.stack||e));process.exit(1);});
