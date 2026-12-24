// R1640 스토리 보스전 표: 보스마다 단순한 기믹 하나 + 정본 문장 자리 — 사용자 2026-12-23
//  "모든 스토리모드 서사에맞게 보스가 공격하고 … 간단한 보스별기믹들도 서사에맞게 넣어줘" · "기믹등은길찾기 화살표로방향성은알수있고 단순하게".
//  · 기믹 동작은 셋뿐이다: cut(다가가 벤다) · step(그 자리를 밟는다) · stand(그 자리에 잠깐 선다). 지역마다 보스 하나, 기믹 하나.
//  · 글은 짓지 않는다. lines 는 정본(story-canon-r106-data) 그 지역 문단에서 문장 하나를 찾는 '낱말 조각'이고, 화면에는 그 문장 전체가 그대로 나온다.
//    [등장, 체력 65%, 체력 30%, 기믹을 푼 순간]. null 은 알맞은 문장이 없어 비워 둔 자리다. 한 싸움에서 같은 문장은 한 번만 나온다(R450 say).
//  · late: 넷째 문장이 그 보스가 무너지는 장면이라, 푼 순간이 아니라 쓰러지는 순간에 띄운다.
//  · label 은 나침반(길찾기 화살표)에 '이름 + 베기/밟기/서기' 로 나온다(두 줄 9자 안쪽).
//  · ids 는 그 지역 싸움의 주인공 nativeId(여럿이면 살아 있는 앞의 것). art 가 있는 줄만 기믹이 켜진다(그림이 준비된 묶음부터 차례로).
//  · at 은 기믹과 전환이 나오는 체력(없으면 65%·30%), after 는 체력과 상관없이 싸움이 시작되고 나올 때까지의 초.
//    타락천사 기사만 쓴다: 체력 66% 아래나 12초 뒤에 이야기대로 쓰러짐 장면으로 넘어가(R75) 그 전에 한 번 나와야 한다.
//  · tone 은 그 보스의 색(예고 이름·컷인 띠·기믹 물건이 부서질 때의 가장자리 빛).
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__)return;
const REV='R1655-data-1';
const VERBS=Object.freeze({cut:'베기',step:'밟기',stand:'서기'});
const AT=Object.freeze([.65,.3]),since=new WeakMap();
const row=(ids,verb,label,tone,lines,more)=>Object.freeze({ids:Object.freeze([].concat(ids)),verb,label,tone,lines:Object.freeze(lines),n:1,...more});
const ROWS=Object.freeze({
 // ── 1부 ──
 dist00:row('dist00-boss','cut','굵은 뿌리','#D12835',['뿌리에 묶인 천사들의 날개만이','다가오는 뿌리들을 향해 검을','나무의 중심은 여전히 손이 닿지 않는','가장 굵은 뿌리를 베자'],{late:true,art:'root'}),
 dist01:row('mb-dist01','cut','거미 다리','#9A6BC8',['여덟 개의 거미 다리','무기가 부딪칠 때마다 기억 속 장면들이','몸은 익숙하게 움직이며 보라검 천사를','보라검 천사를 쓰러뜨리자 포털이'],{late:true,art:'spiderleg',n:2}),
 dist02:row('mb-dist02','cut','뿔 끝 얼굴','#929B30',['뿔 끝마다 둥근 것이','동료들의 얼굴이 물밑에서 다시','먼저 악마를 없애야 한다는','베어진 얼굴이 잠깐 사람으로'],{art:'hornface',n:2}),
 dist03:row('mb-dist03','step','비켜난 자리','#C23A3A',['핏빛 추격자들이 소환진 앞에 모여','양옆에서 둘러싸일 것 같았다',null,'그놈이 비켜난 자리로 몸을'],{art:'clawgap'}),
 dist04:row('mb-dist04','cut','갑옷 문양','#8E9AA6',['죽었던 몸들이 하나씩 다시 일어나고','부서진 갑옷에 그려져 있던 문양이','되살아난 동료들을 다시 잠재워야만','한때 나의 동료였던 자들'],{art:'armor',n:2}),
 dist05:row('mb-dist05','stand','기둥 그늘','#7FB7C4',['빛 너머에서는 커다란 그림자가','기둥에서 나오는 빛이 짙어졌다','팔이 전보다 무거워져','기둥 옆에서 잠시 쉬려고'],{art:'lightpillar'}),
 dist06:row('dist06-boss','stand','기둥 뒤','#E0662A',['발록이 검을 휘두르자','무너진 기둥 뒤에서 숨을 고르며',null,'발록의 가슴에 공격을 적중'],{late:true,art:'brokenpillar'}),
 ep1a08:row(['mb-ep1a08','mb-ep1a08s'],'stand','형광등 아래','#A9C9BE',['차가운 형광등과 소독약 냄새가','같은 복도가 번갈아 다른 장소로','의료진을 믿지 마라','악마의 얼굴 위로 의료진의 얼굴이'],{art:'fluor'}),
 ep1a09:row(['mb-ep1a09','mb-ep1a10'],'cut','약병','#A69A42',['서랍 깊은 곳에서 펜타닐이라고','그 약액을 성수라고 믿게',null,'작은 약병에서 눈을 떼지'],{art:'vial',n:2}),
 ep1a10:row('mb-ep1a10','stand','쓰러진 나 곁','#9DB4C8',['거리에는 처음 약을 사용하던 나와','외부의 악마 탓으로','다시 시작할 수 있다','치료가 필요한 환자였을 뿐'],{art:'firstself'}),
 ep1a11:row('a11-boss','step','검날','#D9D3E6',['흰 날개가 검게 물들고','수천 개의 얼굴은 표정이 제각각','루시퍼의 가면이 갈라지자','맨손으로 검날을 움켜쥐었다'],{art:'blade'}),
 // ── 2부 일곱 대죄 ──
 ep1b01:row('mb-ep1b01','step','검은 수면','#568B84',['갈라진 수면 아래에서 악마의 형상이','다가오는 형상을 하나씩 마주하였다','고개를 돌려 외면해 보아도','회피하지 않고 당당히 맞서'],{art:'darkwater'}),
 ep1b02:row('b02-boss','step','굴러온 약병','#B07A3C',['등줄기에 달라붙은 쓰레기 산이','발치로 작은 약병이 굴러왔다','소파와 썩은 침대가 연달아','병을 발로 눌러 부숴'],{art:'ampoule'}),
 ep1b03:row('b03-boss','cut','유리 뱀','#3FA08A',['유리 조각과 서늘한 칼날이','레비아탄의 독기가 나에게 닿자','코앞까지 파고든 칼날을','목을 감은 뱀을 소멸'],{late:true,art:'glasssnake'}),
 ep1b04:row('b04-boss','cut','버려진 접시','#A8A03A',['식칼과 프라이팬을 마구 던졌다','접시 밑에는 버려진 음식의 형체가','거대한 위장처럼 꿈틀','베엘제붑이 가루가 되며'],{late:true,art:'plates',n:2}),
 ep1b05:row('b05-boss','cut','등의 실','#D8506A',['날카로운 칼날을 빠르게','가늘게 빛나는 선이','칼끝이 오히려 내 목을','서윤의 등에서 이어진 실을'],{art:'threads'}),
 ep1b06:row('b06-boss','cut','속임수 동전','#D9A441',['지폐 다발이 나에게 날아오고','수백 개의 동전이 금고 바닥에서','어느 길을 골라도 마지막에는','결과가 언제나 같다는 속임수를 알아채자'],{late:true,art:'coin'}),
 ep1b06b:row('b06b-boss','stand','온기','#E08A3C',['거센 눈보라가 밀려왔다','돈만 있었다면 어머니를 살릴',null,'따뜻했던 아이의 기억이'],{art:'brazier'}),
 ep1b07:row('b07-boss','stand','불 꺼진 자리','#E0562A',['거대한 곰의 모습으로 달려들었다가','불길이 비켜난 자리에서','차가운 말이 반복되는 대목마다','두 쪽을 모두 마주하고서야'],{late:true,art:'coolslab'}),
 ep1b08:row('b08-boss','cut','검은 신호','#8C2A34',['일곱 갈래의 검은 신호 앞에','손끝조차 움직이지 않았다','눈까지 봉인되자','당장 끊어 내야 할 연결을 찾아냈다'],{art:'cable'}),
 ep1b09:row('b09-boss','step','빈자리','#C9B46A',['수십 개의 기계 다리가 거미처럼','디딜 수 있는 자리가 하나씩 줄어들고','붉은 경고문이 시야에','빈손으로 그에게 다가갔다'],{art:'safetile'}),
 // ── 3부 ──
 u201:row('u201-mid','stand','폭격 틈','#C08A4A',['끝없이 반복되는 폭격의 뒤편에','방금 피했던 탄피가 한 치의','머리 위에서 드론의 프로펠러','나는 뒤로 물러서서 틈을 기다렸다가'],{art:'shellgap'}),
 u202:row('u202-mid','stand','벌어진 틈','#8FB0B8',['통제자는 고통스러운 기억을 남겨 두는','조금 전에 열렸던 틈마저 굳게','통제자는 내가 화를 낼 때마다','대열에 작은 틈이 벌어졌으나'],{art:'ranksgap'}),
 u204:row('u204-mid','stand','문턱 밖','#6FA0B8',['문턱에 발을 올리는 순간','똑같은 비명이 그치지 않고','군단의 얼굴에서 모든 표정이','발을 빼자 기계들의 움직임이'],{art:'threshold'}),
 u205:row('u205-mid','cut','새는 회로','#C96A3A',['축귀 시스템의 출력을 높이자','기도와 묵상으로 모은 힘까지','내 마음이 흔들릴수록 통제자의','출력을 더 높이지 않고 파장의'],{art:'leakcircuit'}),
 u206:row('u206-mid','cut','되감는 선','#7C8FC0',['이주실 중앙에는 아무도','기계 육체로 이어지는 통로만','무한한 반복을 시작시키는 명령 체계가','기억 자체는 그대로 둔 채'],{art:'rewindreel'}),
 u203:row('u203-boss','cut','연결 고리','#B0483C',['거대한 문이 몸을 일으켜','구하려는 마음으로 무기에 힘을','쏟아지는 공격을 받아 내며 뒤로','같은 고통을 처음부터 되풀이하게 만드는 연결 고리만'],{art:'doorlink'}),
 // ── 4부 ──
 last305:row('l305-boss','step','피리 소리','#8FA04A',['안쪽 숲길을 가로막고 선','피리 소리가 달라지자','늑대들의 이빨 사이를','소리가 흘러나오고 있는 곳을 찾았다'],{art:'flute'}),
 last301:row('l301-boss','step','빈 길목','#B0A4C8',['성벽 위에서 내려온 기사가','기사의 형상이 여섯으로','한쪽 검격을 흘려내기 위해',null],{at:[.9,0],after:2.5,art:'emptypath'}),
 last303:row('l303-boss','cut','어두운 핵','#6C6A94',['바람에 흩어질 줄 알았던 안개는','불면귀의 흐릿한 잔상이','눈이 감길 때마다 남은 기억부터','검은 안개가 갈라지는 찰나'],{art:'darkcore'}),
 // ── 5부 카이로노미콘 ──
 kair04:row(['mb-kair04-v31231','kair-elite-49','kair-elite-50'],'step','모래 길','#B99A5A',['학교 밖 금역의 관문에는','시간은 검은 모래가 되어 관문 쪽으로',null,'나는 먼저 수확된 모래가 흘러가는 통로를'],{art:'sandpath'}),
 kair05:row('kair-great-01','cut','동력 연결','#C07A3A',['아래층을 지키는 일반 수문장은','‘과로’의 명령이 닿는 구역에서는','‘최적화’의 명령은','나는 수문장들 사이를 잇는 동력 연결부터'],{art:'powercoupling'}),
 kair06:row('kair-great-02','stand','명령 공백','#A08CC0',['다음 통로에서는 상급 수문장','하나의 명령이 완전히 풀리기도 전에','마음이 급해 서두를수록','나는 그 교차점 사이에 남는'],{art:'blankdial'}),
 kair07:row('kair-great-04','cut','배관 이음','#C8602E',['주변의 명령선들이 올가미처럼','처음에는 배관까지 통째로','저 관 안에 든 것은','그리고 용광로의 동력로에 맞닿은'],{art:'pipejoint'}),
 kair08:row('kair-great-05','stand','사각지대','#7E8CA0',['문턱을 넘는 순간, 어디로 갈지','싫다고 느끼는 동안에도','억지로 멈추려 했으나','다음 명령이 신경을 타고 들어오기 전에'],{art:'blindnook'}),
 kair09:row(['mb-kair09-v31231','kair-elite-56','kair-elite-57'],'cut','명령선','#9A7AC0',['가까운 봉인석에 다가가','봉인에서 풀려난 기억들이','반사적으로 시간검을 들었다가','나는 쏟아지는 파편 사이를 스치듯'],{art:'boundshard'}),
 kair10:row('kair-great-06','cut','명령 고리','#B8863A',['마지막 ‘붕괴 의식장’에 들어서자','봉인 회랑으로 통하는 문 앞에는','닫힌 문 위에는','우선 눈앞의 여섯 고리를'],{art:'commandring'}),
 kair02:row('kair-great-03','cut','지시의 실','#C88AA0',['회랑 안에 아르벨리아가 서 있었다','세이렌의 다음 지시가 회랑 안으로','이번에는 아르벨리아 자신까지','나는 그녀를 향하던 칼끝을 옆으로'],{art:'orderthread'}),
 kair03:row('k103-boss','step','명령의 틈','#4FA0A8',['오염된 코어가 열리면서 세이렌이','안전하다고 지정된 자리들이','모래와 시곗바늘, 케이블과','나는 명령이 바뀌는 짧은 틈을'],{art:'ordergap'}),
 // ── 6부 ──
 hando01:row('mb-hando01','cut','의존 신호','#B06A8A',['성 밖에서는 악마 무리가','적의 봉인술에 걸린 것은','어느 쪽도 무엇부터 해야 할지','그동안 내가 두 사람에게 가르친 것은 오직'],{art:'leashpost'}),
 hando02:row('mb-hando02','stand','성문 앞','#A08A5A',['적들이 다시 몰려오자 나는 성문','두 주인이 제 세계를 스스로','조금 전에도 이 자리에서','나는 그들이 봉인을 마저 다 풀 때까지'],{art:'citygate'}),
 hando03:row('h103-boss','cut','속박 사슬','#7A5AA8',['두 주인의 권한이 환도의 공명에','나는 우두머리 쪽으로 파고들다가','두 사람은 제각기 싸워야 할','우리는 함께 사슬 같은 속박을'],{late:true,art:'bindchain'}),
 // ── 7부 ──
 murder01:row('mb-murder01','stand','보도','#5AA0C8',['마침내 파란불이 켜지고','은회색 승용차가 빗물을 가르며','멈춰 설지, 앞으로 내달릴지','나는 보행자 신호가 바뀌기를 기다리는 동안'],{art:'sidewalk'}),
 murder02:row('mb-murder02','step','기록 사본','#8A94A0',['그런데 경찰이 보여 준 CCTV','내가 분명히 보았던 추락자의 자리는','내가 칠 년 내내 잊으려','내가 7층 방화문 이야기를 꺼내자마자'],{art:'recordcopy'}),
 murder04:row('murder04-mid','step','진술서','#A89A84',['칠 년 동안 차마 경찰에 제출하지 못한','그러나 최종 올라간 보고서에는','마지막 순간까지도 나는 그중','‘그 사람이 건물 안에 남아 있는 줄'],{art:'statement'}),
 murder03:row(['blue-executor','mb-murder03'],'cut','순환 고리','#5A86C8',['그 순환의 고리 앞을 ‘파란불 집행체’가','집행체는 세 단계에 걸쳐','나는 쏟아지는 공격을 받아 내며, 고리의','마침내 마지막 연결 고리를'],{late:true,art:'loopring'}),
 // ── 8부·최종장 ──
 cult01:row('c101-mid','cut','외곽 회로','#5AA88A',['신도들은 제 발로 찾아와','한 사람의 악몽이 끝나는 자리에서','달려드는 괴물의 형상을 베려다가도','나는 가장 바깥쪽의 외곽 회로부터'],{art:'circuitslab'}),
 cult02:row('c102-boss','step','신도의 이름','#8A7AB8',['수천 명의 자아가 그 검은 선을','내가 조금 전까지 분명히 읽을 수','종말의 전쟁을 대비한다는',null],{art:'nameplates'}),
 cult05:row('c105-mid','step','기억 조각','#A8B0A0',['이곳에 발을 들인 직후 특이점의','나는 뒤죽박죽 새로운 순서로',null,'그동안 앞뒤가 맞지 않던 기록의 조각들이'],{art:'memoryshards'}),
 cult06:row('c106-mid','cut','합일 회로','#B05A4A',['우리가 침투 전에 세웠던 목표는','적그리스도의 소환이 끝나기 전에','내가 무엇을 하러 들어왔는지조차','지금 당장 분명한 일은 교주를'],{art:'unioncircuit'}),
 cult03:row('c103-boss','cut','지키는 회로','#D0B060',['두 사람은 내가 가까이 다가가도','황금빛 형태의 탄막이','나 역시 이곳에서 허무하게','나는 겹겹이 쳐진 방벽을 정면으로'],{art:'goldcircuit'}),
 cult04:row('c104-boss','cut','공간의 매듭','#B02A3A',['최종 제단에 선 교주가','이전 구역에서 따로따로 맞섰던','교주가 당황한 기색으로','조금 전까지만 해도 그 근처에 닿지조차'],{art:'spaceknot'})});
/* R1655 잠들지 못하는 마을: 지역 보스가 없어 비어 있던 곳. 싸움의 주인공은 주민들을 실로 끄는 중간보스 '꼭두각시 실안개'(R981)다.
 *  thralls = 그 보스가 부리는 몹의 이름표. 실을 끊으면 보스 곁의 이들도 빈틈 동안 함께 멈춘다(더 아프게 맞지는 않는다: 정본의 "죄 없는 주민들") */
const MORE=Object.freeze({
 last302:row('mb-last302-v31231','cut','당겨진 실','#C8B696',['마치 보이지 않는 실에 끌리는 것처럼','그 몸들을 조종하는 힘이 어디서 오는지','정작 얼굴은 그 사나운 움직임을','죄 없는 주민들을 베어 넘기며'],{art:'strungpost',thralls:/^l302-e[13]$/})});
// ── 물건 그림 ── 블렌더로 만들어 손으로 칠한 듯 다듬은 시트(제작 기록 qa/r1640/art). 칸 384px, 6열 4행 = 솟기 0~5 · 가만히 6~13 · 부서지기 14~23.
//  scale = 칸 한 변이 덮는 게임 칸 수, (px,py) = 바닥에 닿는 점, top = 그 점에서 꼭대기까지(칸), off = 물건을 서는 자리 뒤로 물리는 거리.
//  pool = 밟기·서기 자리 밑에 까는 따뜻한 빛(칸 192px, 같은 24칸 순서). 표의 art 이름이 여기 없으면 그 보스의 기믹은 꺼져 있다.
/* px·py 는 만든 그림(384칸) 기준, 담은 시트는 288칸 */
const A=(name,scale,px,py,top,off)=>Object.freeze({path:'assets/r1640/'+name+'.webp',cell:288,cols:6,scale,px:px*.75,py:py*.75,top,off:Object.freeze(off||[0,0])});
const ART=Object.freeze({
 root:A('root',2.55,187.5,298.4,1.64),
 spiderleg:A('spiderleg',2.75,194.8,290.6,1.67),
 hornface:A('hornface',2.55,176.9,298.4,1.54),
 clawgap:A('clawgap',2.72,186.4,204.2,0.67),
 armor:A('armor',2.35,192.0,324.7,1.83),
 lightpillar:A('lightpillar',2.8,192.0,320.3,2.23,[-.8,-.8]),
 brokenpillar:A('brokenpillar',2.45,170.1,281.6,1.61,[-.75,-.75]),
 fluor:A('fluor',2.55,192.0,319.8,1.8,[-.65,-.65]),
 vial:A('vial',2.05,192.0,321.0,1.55),
 firstself:A('firstself',2.66,192.0,204.5,0.68,[-.6,-.6]),
 blade:A('blade',2.35,192.0,313.7,1.56),
 darkwater:A('darkwater',2.45,192.0,325.0,1.8),
 ampoule:A('ampoule',2.2,183.3,228.3,0.63),
 glasssnake:A('glasssnake',2.35,192.0,307.4,1.45),
 plates:A('plates',1.75,192.0,277.2,0.91),
 strungpost:A('strungpost',2.95,192.0,294.0,1.96),
 threads:A('threads',2.62,187.6,334.4,2.14),
 coin:A('coin',1.85,192.0,349.6,1.4),
 brazier:A('brazier',2.2,192.0,319.0,1.05,[-.55,-.55]),
 coolslab:A('coolslab',2.72,192.0,201.8,0.66),
 cable:A('cable',2.5,192.0,289.6,1.5),
 safetile:A('safetile',2.6,192.0,202.2,0.64),
 leakcircuit:A('leakcircuit',2.6,192.0,293.7,1.44),
 rewindreel:A('rewindreel',2.5,192.0,303.2,1.45),
 doorlink:A('doorlink',2.6,192.0,275.5,1.21),
 darkcore:A('darkcore',2.5,192.0,295.1,1.39),
 powercoupling:A('powercoupling',2.6,192.0,285.9,1.25),
 pipejoint:A('pipejoint',2.5,192.0,295.1,1.4),
 boundshard:A('boundshard',2.7,189.2,289.9,1.31),
 commandring:A('commandring',2.3,192.0,309.9,1.41),
 orderthread:A('orderthread',2.3,192.0,307.0,1.33),
 leashpost:A('leashpost',2.5,192.0,292.4,1.31),
 bindchain:A('bindchain',2.6,192.0,296.3,1.43),
 loopring:A('loopring',2.6,192.0,306.8,1.56),
 circuitslab:A('circuitslab',2.6,192.0,298.9,1.56),
 unioncircuit:A('unioncircuit',2.4,192.0,296.5,1.35),
 goldcircuit:A('goldcircuit',2.3,192.0,318.8,1.55),
 spaceknot:A('spaceknot',2.6,192.0,304.1,1.59),
 shellgap:A('shellgap',2.72,192.0,206.7,0.8),
 ranksgap:A('ranksgap',2.75,192.0,262.1,1.37,[-.35,-.35]),
 threshold:A('threshold',2.6,192.0,294.3,1.63,[-.7,-.7]),
 blankdial:A('blankdial',2.66,192.0,202.0,0.65),
 blindnook:A('blindnook',2.7,192.0,283.1,1.63,[-.6,-.6]),
 flute:A('flute',2.35,192.0,226.0,0.6),
 emptypath:A('emptypath',2.72,192.0,201.8,0.69),
 sandpath:A('sandpath',2.75,192.0,201.7,0.64),
 ordergap:A('ordergap',2.6,192.0,202.2,0.6),
 recordcopy:A('recordcopy',2.2,181.5,216.2,0.49),
 statement:A('statement',2.4,192.0,225.3,0.64),
 nameplates:A('nameplates',2.45,192.0,273.4,1.19,[-.6,-.6]),
 citygate:A('citygate',2.75,192.0,279.1,1.58,[-.75,-.75]),
 sidewalk:A('sidewalk',2.7,192.0,293.0,1.7,[-.6,-.6]),
 memoryshards:A('memoryshards',2.72,192.0,201.8,0.69),
 teapot:A('teapot',2.55,192.0,274.4,1.34),
 ringgap:A('ringgap',2.3,192.0,309.9,1.53),
 roundchair:A('roundchair',2.65,192.0,286.7,1.76,[-.5,-.5]),
 sealpaper:A('sealpaper',2.3,192.0,307.0,1.5),
 turret:A('turret',2.4,192.0,279.6,1.33,[-.6,-.6]),
 cmdpanel:A('cmdpanel',2.6,206.8,280.7,1.51),
 saintmask:A('saintmask',2.35,192.0,324.7,1.63,[-.55,-.55]),
 ledgercloth:A('ledgercloth',2.75,192.0,248.7,1.12),
 scalebeam:A('scalebeam',2.6,192.0,304.1,1.53),
 contract:A('contract',2.3,192.0,318.8,1.4),
 floorwire:A('floorwire',2.7,192.0,247.3,0.98),
 needlechair:A('needlechair',2.2,192.0,299.9,1.42),
 redstroke:A('redstroke',2.5,185.9,297.8,1.45),
 doorknot:A('doorknot',2.55,192.0,303.7,1.76),
 factdesk:A('factdesk',2.3,192.0,256.9,1.0),
 wetledger:A('wetledger',2.2,192.0,272.1,0.94,[-.5,-.5]),
 cutledger:A('cutledger',2.2,192.0,272.1,0.94,[-.5,-.5]),
 sickbed:A('sickbed',2.7,192.0,264.8,1.25),
 bookcity:A('bookcity',2.6,192.0,288.5,1.39),
 pool:Object.freeze({path:'assets/r1640/pool.webp',cell:192,cols:6,scale:3.2,px:96,py:96})});
/* R1643 사몽·역행·엔딩: 열쇠는 R115 구역 id. 보스는 그 방이 세운 보스(samongR103.boss, 앞잡이 보스는 leadId) 하나다.
 *  steps = 대면 구역. 둘레의 단계 표식(진술·매듭…)이 그대로 기믹 물건이 된다: 자리·차례·원문은 R115 그대로, 체력과 시간 제한은 보지 않는다.
 *  book = 마지막에 놓이는 젖은 출석부(펼치기 → 검은 선 베기). hold = 버티기만 하는 구역(전환 연출만). 나머지는 이야기 보스처럼 65%·30%.
 *  crowd = 보스가 없는 두 에피소드의 고비. 처치 목표를 보스 체력처럼 읽어 목표의 35%·70%에 물건 하나가 나오고, 풀면 가까운 적들이 3초 멈춘다(처치 수는 그대로).
 *  정본 글은 단계마다 이미 창으로 나오므로 여기에는 넣지 않는다. */
const dream=(verb,label,tone,art,more)=>row([],verb,label,tone,[null,null,null,null],{dream:true,art,...more}),STEPS={steps:true};
const DREAM=Object.freeze({
 'sz115-P-2':dream('cut','검은 뿌리','#B0202C','root'),
 'sz115-S01-5':dream('cut','검은 매듭','#C24A5A','teapot',STEPS),
 'sz115-S02-8':dream('stand','책상 앞','#7FA39A','factdesk',{...STEPS,book:Object.freeze([dream('stand','출석부 앞','#7FA39A','wetledger',{keep:true}),dream('cut','검은 선','#7FA39A','cutledger')])}),
 'sz115-S03-7':dream('cut','고리 틈','#7C8FB8','ringgap',STEPS),
 'sz115-S04-11':dream('stand','버티기','#9A6A4A',null,{hold:Object.freeze([22,44])}),
 'sz115-S04-14':dream('stand','빈 의자 곁','#D89A5A','roundchair',STEPS),
 'sz115-S05-6':dream('cut','밀랍 인장','#B8232E','sealpaper',STEPS),
 'sz115-S06-3':dream('cut','굵은 케이블','#6E8C94','cable'),
 'sz115-S06-5':dream('stand','포탑 곁','#4FB8B0','turret',STEPS),
 'sz115-S06-18':dream('cut','동력 연결부','#7AA8C8','powercoupling'),
 'sz115-S06-23':dream('cut','검은 명령선','#C8303A','cmdpanel',STEPS),
 'sz115-S07-3':dream('stand','가면 앞','#CDBFA6','saintmask',STEPS),
 'sz115-RA-4':dream('cut','바퀴의 교정선','#C8303A','sickbed',{crowd:true}),
 'sz115-RB-6':dream('cut','장부 식탁보','#C9A25A','ledgercloth',STEPS),
 'sz115-RC-3':dream('cut','기운 저울','#B8923A','scalebeam',STEPS),
 'sz115-RC-6':dream('cut','재주문 도장','#A83A2C','contract',STEPS),
 'sz115-RD-6':dream('cut','이음매 명령문','#D12835','bookcity',{crowd:true}),
 'sz115-RE-3':dream('cut','조준 명령선','#C4483A','floorwire',STEPS),
 'sz115-RF-1':dream('cut','바늘 의자','#B83A4C','needlechair',STEPS),
 'sz115-RG-3':dream('cut','붉은 획','#D12835','redstroke',STEPS),
 'sz115-M-1':dream('cut','문 매듭','#C8405A','doorknot',STEPS)});
/* 대면 보스의 체력이 멈출 때 뜨는 조작 안내. 앞 문장은 R115 의 안내 그대로, 푸는 방법만 물건 이름표와 같은 말로(심사 8.41 권고 1). 기믹이 꺼져 있으면 R115 안내를 쓴다 */
const HOW=Object.freeze({
 'sz115-S01-5':'봉합부인은 HP만으로 끝나지 않습니다 · 검은 매듭을 베어 얼굴을 돌려주세요.',
 'sz115-S02-8':'순찰자는 쓰러지지 않습니다 · 책상 앞에 서서 확인서 대신 사실을 적으세요.',
 'sz115-S03-7':'검은 고리는 되돌아갈 때만 약해집니다 · 고리 틈을 베세요.',
 'sz115-S04-14':'강재헌은 쓰러뜨려 끝내지 않습니다 · 빈 의자 곁에 서서 원을 만드세요.',
 'sz115-S05-6':'인장만 지웁니다 · 밀랍 인장을 베세요.',
 'sz115-S06-5':'상대 초인은 통제실 기계의 절반을 쥐고 있습니다 · 포탑 곁에 서서 장악하세요.',
 'sz115-S06-23':'사내의 기록은 건드리지 않고 뒤끝에 들러붙은 검은 명령선만 끊습니다 · 검은 명령선을 베세요.',
 'sz115-S07-3':'페르소나는 벨수록 더 깨끗해집니다 · 가면 앞에 서서 가면을 탁자에 놓으세요.',
 'sz115-RB-6':'식탁보만 찢습니다 · 식탁 다리는 자르지 않습니다 · 장부 식탁보를 베세요.',
 'sz115-RC-3':'단상에 오르지 않고 저울을 부숩니다 · 기운 저울을 베세요.',
 'sz115-RC-6':'재배치 도장을 막고 서명칸은 비워 둡니다 · 재주문 도장을 베세요.',
 'sz115-RE-3':'천장의 빛을 먼저 끊고 바닥의 자동 조준 명령선을 자릅니다 · 조준 명령선을 베세요.',
 'sz115-RF-1':'바늘과 의자의 함정을 먼저 풉니다 · 바늘 의자를 베세요.',
 'sz115-RG-3':'붉은 획만 자르고 일곱 번째 서명은 거부합니다 · 붉은 획을 베세요.',
 'sz115-M-1':'미카엘라는 처치하지 않습니다 · 문 매듭을 베어 문을 돌려주세요.'});
/* 대면이 어디까지 왔는지(R115 저장): {stmt 푼 단계 수, holdT 버틴 초, book, cut} */
const progress=()=>{try{const s=window.__STORYWORLD_SAMONG_R103__.state();return s.zoneSolve?.[s.zone]||{};}catch(_){return {};}};
/* crowd: 몰려오는 적 전체를 체력(남은 처치 수) 하나짜리 상대로 본다. 방의 적 목록에는 넣지 않는다 */
const packs=new WeakMap();
function pack(r){try{const n=+window.__STORYWORLD_SAMONG_ZONES_R115__.zone(r.samongR103.zone).goal.kills||0,left=n-(+window.__STORYWORLD_SAMONG_R103__.state().kills||0);if(!(n>0&&left>0)||r.samongR103.portal)return null;let e=packs.get(r);if(!e)packs.set(r,e={id:'r1643:crowd',crowd:true});e.x=player.x;e.y=player.y;e.maxHp=n;e.hp=left;return e;}catch(_){return null;}}
window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__=Object.freeze({revision:REV,VERBS,ROWS,MORE,DREAM,HOW,ART,progress,
 /* 방(room)을 주면 이야기 층은 지역 id, 사몽 층은 구역 id 로 찾는다. 글자를 주면 이야기 지역 */
 rowOf:q=>{const d=q&&typeof q==='object',T=d&&q.layer==='DREAM'?DREAM:ROWS,k=!d?q:T===DREAM?q.samongR103?.zone:q.id,has=t=>Object.prototype.hasOwnProperty.call(t,k);return has(T)?T[k]:T===ROWS&&has(MORE)?MORE[k]:null;},
 /* 지금 보여 줄 단계(0 없음 · 1 첫 번째 · 2 두 번째). 기믹과 전환 연출이 같은 순간에 나오도록 둘 다 여기에 묻는다. since 는 after 를 쓰는 보스의 싸움이 시작된 시각 */
 stageOf(row,e,f,on,t){if(row.steps)return +progress().stmt||0;if(row.hold){const h=+progress().holdT||0;return row.hold.filter(v=>h>=v).length;}const at=row.at||AT;if(row.after){const s=since.get(e);if(!on)since.delete(e);else if(s===undefined||t<s-.5)since.set(e,t);}
  if((e.r205Enraged&&at[1]>0)||f<=at[1])return 2;return f<=at[0]||(row.after&&since.has(e)&&t-since.get(e)>=row.after)?1:0;},
 /* 체력이 다시 가득 차면 처음부터. 시간으로 나오는 보스는 싸움에서 물러나야 처음부터 */
 isFresh:(row,e,f)=>f>.95&&!row.steps&&!row.hold&&!(row.after&&since.has(e)),
 /* 그 지역 싸움의 주인공. 분신·불러낸 몹은 빼고, 표의 앞 순서대로 살아 있는 것 */
 /* 이름표(nativeId)가 겹치는 지역이 있어(병원 심부: 백의 안정화 감독과 집도의) 지역 보스를 먼저 고른다 */
 bossOf(room){const r=room&&this.rowOf(room);let mid=null;if(r?.crowd)return pack(room);if(r?.dream){const x=room.samongR103,id=x.boss??x.leadId;return id!=null&&(room.enemies||[]).find(q=>q&&q.id===id&&q.hp>0&&!q.deadRecorded&&q.spawnState!=='dead')||null;}if(r)for(const id of r.ids)for(const q of room.enemies||[]){if(!q||q.nativeId!==id||q.r61Clone||q.r61Summoned||!(q.hp>0)||q.deadRecorded||q.spawnState==='dead')continue;if(q.boss)return q;mid=mid||q;}return mid;}});
})();
