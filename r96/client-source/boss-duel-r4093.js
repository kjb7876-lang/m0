/* R4093 첫 보스 '뿌리의 문지기'와 둘만의 싸움 — 사용자 2026-12-31 "다크소울이나 하데스쪽느낌으로 가자", "1대 1 등 소규모 전투".
 * 재 보니(qa/r4093, 진짜 엔진) 받는 피해의 2%만 문지기의 칼이고 나머지는 분신·독·가시·운석·무늬가 저절로 쏟아졌다. 무엇에 맞았는지, 언제 칠 수 있는지 읽을 수 없었다.
 *  ① 문지기가 직접 친다: 짧은 내려치기(chop)·크게 쓸기(sweep)·두 번 치기(twin)·온몸 내려찍기(crush). 동작마다 예고와 빈틈이 늘 같다. 닿기 직전에 겨냥을 멈추고 한 발 내딛는다.
 *  ② 친 뒤에는 그 자리에서 숨을 고른다(빈틈). 받아치기를 당하면 1.2초 자세가 무너진다.
 *  ③ 덤으로 쏟아지던 것(분신 R61·장판 R62·재해 R330·공용 운석 R241·이야기 무늬)은 이 싸움에서 쉰다. 검은 뿌리(R1346)는 네댓 번 친 뒤 한 번, 번지는 뿌리·굵은 뿌리(R2460·R1640)는 그대로.
 *  ④ 빈틈에 베어야 깊다: 빈틈(친 뒤·무너짐·무릎)이 아닐 때 받는 피해는 .32배. 보통 난이도부터는 더 버틴다(tough). 사람처럼 싸워도 19초 만에 끝나 문지기의 공격을 두 번밖에 못 보던 것을 1분쯤의 싸움으로(체력 값은 그대로).
 *  피해: 가만히 서서 다 맞아도 초당 합이 전보다 크지 않다. 체력·속도·보상은 그대로.
 *  다른 파일이 읽는 것: e.attack.r4093={move,windup,active,recovery,again} · e.r4093={stagger(끝나는 때)}. 새 키 없음.
 *  R4097(사용자 2026-12-31 '이 방향으로 넓히기'): 보스마다 BOSSES 한 줄(공격 넷의 때·모양, 부르는 때, 소리, 버티는 힘). 보라검천사(거미동굴)부터. 이 보스들의 등장·국면은 R2951 장면이 쥔다. 검은 뿌리의 자리에는 그 보스의 장면 공격(조여드는 거미줄)이 든다.
 * R2460 무대가 서는 곳(이야기의 첫 보스 방·이야기의 문)에서만. 끄기: localStorage 'storyworld.r4093.duel'='off' */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_DUEL_R4093__)return;
const REV='R4097-boss-duel-2',KEY='storyworld.r4093.duel';
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
/* windup 예고 · active 닿는 동안 · recovery 빈틈 · again 둘째 타 · k 피해 배수 · from/to 고를 수 있는 거리 · lock 닿기 몇 초 전에 겨냥을 멈추나 · step 내딛는 거리 · near 여기까지만 다가섬(없으면 1.5칸, 맨주먹처럼 짧은 보스는 더 가까이) */
const MOVES=Object.freeze({
 chop:Object.freeze({windup:.58,active:.14,recovery:.75,k:1.33,from:0,to:2.5,lock:.2,step:.45,w:3.6,shape:Object.freeze({shape:'arc',range:2.15,radius:.22,angle:.62})}),
 sweep:Object.freeze({windup:.91,active:.18,recovery:1.1,k:1.95,from:0,to:2.9,lock:.25,step:.35,w:2.4,shape:Object.freeze({shape:'arc',range:2.6,radius:.22,angle:1.3})}),
 twin:Object.freeze({windup:.73,active:.14,recovery:1.2,again:.55,k:1.14,from:0,to:2.7,lock:.18,step:.5,w:2.2,shape:Object.freeze({shape:'arc',range:2.25,radius:.22,angle:.75})}),
 crush:Object.freeze({windup:1.42,active:.16,recovery:1.9,k:3.1,from:0,to:4.4,lock:.42,step:1.1,w:1.6,shape:Object.freeze({shape:'capsule',range:2.7,radius:.72,angle:.5})})});
const RULE=Object.freeze({/* 이만큼(초)은 싸운다: 끝 보스·앞 보스. burst 처음에 마음껏 깎을 몫(R4452) */pace:Object.freeze({easy:Object.freeze([17,11]),normal:Object.freeze([23,14]),hard:Object.freeze([26,17]),hell:Object.freeze([26,17])}),burst:.04,form:4.2,/* 변신을 기다려 주는 가장 긴 때(초). 표에 든 보스들의 변신은 2.7~3.7초 */rest:Object.freeze([.28,.58]),after:Object.freeze([.9,1.2,.75]),stagger:1.2,near:2.1,close:1.85,back:.95,/* 물러서다 다가서기(또는 그 반대)로 바꾸기 전에 자리를 지키는 때(초). 이만큼(칸)보다 멀면 바로 쫓는다(R4112): 영웅이 조금만 움직여도 앞뒤로 갈팡질팡했다 */hold:.4,chase:3,/* 카메라: 둘 사이로 기우는 몫, 위로 올리는 몫(칸), 가장 큰 기울기, 따라가는 때(초) */look:Object.freeze({pair:.4,up:.38,max:1.9,tau:.4,/* 보스가 위쪽에 있을 때 더 올려다보기(R4101): 발이 화면 가운데보다 이만큼(칸) 위여도 머리가 체력 줄 밑에 보임(확대 1.3배인 문지기는 0), 더 올리는 가장 큰 몫, 그때의 가장 큰 기울기 */room:Object.freeze({first:0,scenes:.9}),lift:.75,top:2.29,/* 기믹 안내 상자가 체력 줄 밑에 떠 있는 동안(R4104) 상자 높이만큼 더: 치켜든 칼과 머리가 상자에 덮였다 */note:Object.freeze({first:Object.freeze({room:-.5,lift:1.3,top:3}),scenes:Object.freeze({room:.5,lift:1.3,top:3.4})})}),turn:5.5,roots:Object.freeze([4,5]),rootRoom:1.9,/* 국면이 오르면(R4480, 사용자 2027-01-01 "최소 2페이즈화"): 몇 번 치고 장식 공격을 부르나, 그동안 물러나 있는 때, 몇 번에 한 번 쉬지 않고 이어 치나(몇 대)·이어 칠 때의 짧은 거둠·다 친 뒤 더 비는 때 */late:Object.freeze([null,Object.freeze({roots:Object.freeze([2,3]),/* 늦어도 이만큼(초)마다 */soon:9,room:1.55,every:3,combo:2}),Object.freeze({roots:Object.freeze([2,2]),soon:7,room:1.4,every:3,combo:3})]),link:.3,spent:.7,idle:2.6,bare:1.5,/* 장식 공격 한 대의 세기: 자주 나오는 만큼 가볍게 */soft:.55,/* 악성 사념체의 고유 기술: 국면마다 다음까지의 몫(R4619) */grudge:Object.freeze([1,.8,.65]),/* 묶은 영웅을 칠 때까지 묶어 둔다 */bond:1.5,quiet:1.2,again:.45,shut:.32,/* 난이도마다 버티는 힘(받는 피해에 곱함). 쉬움은 그대로 */tough:Object.freeze({easy:1,normal:.48,hard:.4,hell:.4})});
/* 보라검천사: 오른손의 보라검. 찌르기(chop)·크게 가로 베기(sweep)·내려베고 찌르기(twin)·떠올랐다 내려꽂기(crush). 때와 모양은 보스 동작 스레드(R4170)가 모델에서 잰 칼끝 거리에 맞춘 값(내려꽂기는 칼이 바로 앞 땅에 박히므로 짧다) */
const VIOLET=Object.freeze({
 chop:Object.freeze({windup:.6,active:.12,recovery:.75,k:1.4,from:0,to:2.8,lock:.2,step:.55,w:3.6,shape:Object.freeze({shape:'capsule',range:2.4,radius:.42,angle:.3})}),
 sweep:Object.freeze({windup:.95,active:.18,recovery:1.1,k:2.05,from:0,to:2.9,lock:.25,step:.35,w:2.4,shape:Object.freeze({shape:'arc',range:2.6,radius:.22,angle:1.3})}),
 twin:Object.freeze({windup:.75,active:.14,recovery:1.2,again:.55,k:1.2,from:0,to:2.7,lock:.18,step:.5,w:2.2,shape:Object.freeze({shape:'arc',range:2.25,radius:.22,angle:.7})}),
 crush:Object.freeze({windup:1.45,active:.16,recovery:1.9,k:3.3,from:0,to:4.4,lock:.42,step:1.1,w:1.6,shape:Object.freeze({shape:'capsule',range:1.7,radius:.7,angle:.5})})});
/* 늪의 뿔악마 군주(R4098): 오른손의 뿔칼. 치켜들어 찍기(chop)·등 뒤로 뻗어 훑기(sweep)·끌다 올려 베고 찍기(twin)·늪에 무릎 꿇었다 솟구쳐 찍기(crush). 크고 무거워 예고와 빈틈이 길다. 진흙이 튀는 자리까지 맞는다 */
const SWAMP=Object.freeze({
 chop:Object.freeze({windup:.7,active:.14,recovery:.85,k:1.45,from:0,to:2.8,lock:.22,step:.45,w:3.6,shape:Object.freeze({shape:'capsule',range:2.35,radius:.42,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.2,k:2.1,from:0,to:2.9,lock:.27,step:.35,w:2.4,shape:Object.freeze({shape:'arc',range:2.2,radius:.22,angle:1.3})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.25,again:.55,k:1.25,from:0,to:2.7,lock:.2,step:.4,w:2.2,shape:Object.freeze({shape:'arc',range:2.1,radius:.22,angle:.6}),shape2:Object.freeze({shape:'arc',range:2.4,radius:.22,angle:.6})}),
 crush:Object.freeze({windup:1.5,active:.16,recovery:2,k:3.4,from:0,to:4.4,lock:.44,step:1,w:1.6,shape:Object.freeze({shape:'capsule',range:2.3,radius:.9,angle:.5})})});
/* 핏빛 수호로 추격자(R4100): 오른손의 긴 대검. 치켜들어 내려베기(chop)·뒤로 뻗어 크게 베기(sweep)·웅크려 찌르고 내려베기(twin)·무릎 꿇었다 꿰뚫기(crush). 찌르기는 길지만 좁아 옆걸음으로 비킨다 */
const BLOOD=Object.freeze({
 chop:Object.freeze({windup:.6,active:.12,recovery:.8,k:1.3,from:0,to:2.8,lock:.2,step:.45,w:3.4,shape:Object.freeze({shape:'arc',range:2.4,radius:.22,angle:.6})}),
 sweep:Object.freeze({windup:.95,active:.18,recovery:1.1,k:1.85,from:0,to:2.9,lock:.25,step:.35,w:2.4,shape:Object.freeze({shape:'arc',range:3,radius:.22,angle:1.3})}),
 twin:Object.freeze({windup:.75,active:.14,recovery:1.2,again:.55,k:1.1,from:0,to:3.2,lock:.18,step:.4,w:2.4,shape:Object.freeze({shape:'capsule',range:3.15,radius:.38,angle:.3}),shape2:Object.freeze({shape:'arc',range:2.45,radius:.22,angle:.7})}),
 crush:Object.freeze({windup:1.45,active:.16,recovery:2,k:3,from:0,to:4.6,lock:.42,step:1,w:1.7,shape:Object.freeze({shape:'capsule',range:2.6,radius:.5,angle:.5})})});
/* 첫 동료의 악마잔영(R4105): 두 손으로 칼을 쓰는 검객. 높이 들어 내려베기(chop)·어깨 뒤로 눕혔다 가로 베기(sweep)·올려베고 내려베기(twin)·앉아 멈췄다 발도(crush). 발도는 고요함이 예고고 앞을 넓게 훑어, 옆걸음이 아니라 뒤로 물러서거나 막는다. 벤 뒤에는 칼을 짚고 꿇는다 */
const FALLEN=Object.freeze({
 chop:Object.freeze({windup:.55,active:.12,recovery:.75,k:1.3,from:0,to:2.8,lock:.2,step:.45,w:3.4,shape:Object.freeze({shape:'arc',range:2.75,radius:.22,angle:.5})}),
 sweep:Object.freeze({windup:.9,active:.18,recovery:1.05,k:1.75,from:0,to:2.9,lock:.25,step:.35,w:2.4,shape:Object.freeze({shape:'arc',range:2.7,radius:.22,angle:1.3})}),
 twin:Object.freeze({windup:.7,active:.14,recovery:1.1,again:.55,k:1,from:0,to:2.8,lock:.18,step:.4,w:2.4,shape:Object.freeze({shape:'arc',range:2.6,radius:.22,angle:.6}),shape2:Object.freeze({shape:'arc',range:2.85,radius:.22,angle:.5})}),
 crush:Object.freeze({windup:1.5,active:.12,recovery:2,k:3,from:0,to:4,lock:.42,step:1,w:1.7,shape:Object.freeze({shape:'arc',range:2.85,radius:.22,angle:1.4})})});
/* 전령의 그림자(R4107): 말랐고 팔이 짧은 전령. 내려치기(chop)·크게 훑기(sweep)·두 번 할퀴기(twin)·등의 뼈팔을 앞으로 곧게 뻗기(crush). 몸이 가벼워 닿는 거리가 짧고, 뼈팔만 멀리 닿지만 좁은 줄이라 옆걸음으로 비킨다 */
const MESSENGER=Object.freeze({
 chop:Object.freeze({windup:.6,active:.14,recovery:.8,k:1.3,from:0,to:2.5,lock:.2,step:.4,w:3.4,shape:Object.freeze({shape:'arc',range:2,radius:.22,angle:.6})}),
 sweep:Object.freeze({windup:.95,active:.2,recovery:1.1,k:1.75,from:0,to:2.4,lock:.25,step:.3,w:2.4,shape:Object.freeze({shape:'arc',range:2,radius:.22,angle:1.3})}),
 twin:Object.freeze({windup:.75,active:.14,recovery:1.15,again:.55,k:1,from:0,to:2.5,lock:.18,step:.4,w:2.4,shape:Object.freeze({shape:'arc',range:2,radius:.22,angle:.6})}),
 crush:Object.freeze({windup:1.45,active:.14,recovery:2,k:3,from:0,to:3.6,lock:.42,step:.2,w:1.7,shape:Object.freeze({shape:'capsule',range:2.5,radius:.42,angle:.3})})});
/* 발록(R4108): 불칼. 머리 뒤로 치켜들어 내려베기(chop)·바닥에 끌다 넓게 쓸기(sweep)·쓸고 내려베기(twin)·날개를 펴고 뛰어올라 온몸으로 내리찍기(crush). 가장 크고 무거워 예고도 빈틈도 가장 길다 */
const BALROG=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:.95,k:1.45,from:0,to:2.6,lock:.22,step:.4,w:3.4,shape:Object.freeze({shape:'arc',range:2.1,radius:.25,angle:.5})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:2,from:0,to:2.4,lock:.27,step:.35,w:2.4,shape:Object.freeze({shape:'arc',range:1.95,radius:.25,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:1.2,from:0,to:2.5,lock:.2,step:.4,w:2.3,shape:Object.freeze({shape:'arc',range:1.95,radius:.25,angle:1}),shape2:Object.freeze({shape:'arc',range:1.9,radius:.25,angle:.5})}),
 crush:Object.freeze({windup:1.6,active:.16,recovery:2.2,k:3.3,from:0,to:3.6,lock:.42,step:.6,w:1.7,shape:Object.freeze({shape:'capsule',range:2.15,radius:.9,angle:.5})})});
/* 백의 안정화 감독(R4116): 큰 주사기. 머리 뒤로 넘겼다 내려꽂기(chop)·등 뒤로 끌었다 넓게 휘두르기(sweep)·선 채 찌르고 내려꽂기(twin)·무릎 꿇고 겨눴다 온몸으로 꿰뚫기(crush). 바늘이라 휘두르기 말고는 모두 좁은 줄이다: 옆걸음으로 비킨다. 찌르기는 몸 가까이에서 두 손으로 밀어 짧은 대신 깊이 내딛는다 */
const WARD=Object.freeze({
 chop:Object.freeze({windup:.65,active:.14,recovery:.85,k:1.25,from:0,to:2.7,lock:.2,step:.45,w:3.4,shape:Object.freeze({shape:'capsule',range:2.3,radius:.42,angle:.3})}),
 sweep:Object.freeze({windup:1,active:.18,recovery:1.15,k:1.7,from:0,to:2.5,lock:.25,step:.35,w:2.4,shape:Object.freeze({shape:'arc',range:2.1,radius:.22,angle:1.3})}),
 twin:Object.freeze({windup:.8,active:.14,recovery:1.2,again:.55,k:1.05,from:0,to:2.4,lock:.2,step:.6,w:2.4,shape:Object.freeze({shape:'capsule',range:1.5,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.3,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.8,from:0,to:3.6,lock:.42,step:1.1,w:1.7,shape:Object.freeze({shape:'capsule',range:1.5,radius:.5,angle:.5})})});
/* 병원 심부의 집도의(R4118): 짧은 수술칼. 내려찍기(chop)·뒤에서 앞으로 넓게 긋기(sweep)·찌르고 내려찍기(twin)·웅크렸다 뛰어올라 덮치기(crush). 칼이 짧은 만큼 몸이 깊이 들어온다: 물러나기보다 옆으로 비키거나 받아친다. 덮친 뒤 무릎 꿇고 칼을 뽑는 동안이 가장 크게 빈다 */
const SURGEON=Object.freeze({
 chop:Object.freeze({windup:.65,active:.14,recovery:.85,k:1.25,from:0,to:2,lock:.2,step:.85,w:3.2,shape:Object.freeze({shape:'capsule',range:1.1,radius:.42,angle:.3})}),
 sweep:Object.freeze({windup:1,active:.18,recovery:1.15,k:1.7,from:0,to:2.2,lock:.25,step:.8,w:2.4,shape:Object.freeze({shape:'arc',range:1.35,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.8,active:.14,recovery:1.2,again:.55,k:1.05,from:0,to:2.4,lock:.2,step:.85,w:2.6,shape:Object.freeze({shape:'capsule',range:1.7,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:1.05,radius:.45,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.8,from:0,to:3.8,lock:.42,step:1.9,w:1.8,shape:Object.freeze({shape:'capsule',range:1,radius:.6,angle:.5})})});
/* 중독을 부르는 주사기 환영체(R4119): 바늘을 바닥에 꽂기(chop)·넓게 후리기(sweep)·찌르고 꽂기(twin)·솟구쳤다 떨어져 꽂기(crush). 꽂는 자리는 둥글고 좁다 */
const NEEDLE=Object.freeze({
 chop:Object.freeze({windup:.65,active:.14,recovery:.85,k:1.25,from:0,to:2,lock:.2,step:.8,w:3.2,shape:Object.freeze({shape:'capsule',range:1.05,radius:.5,angle:.3})}),
 sweep:Object.freeze({windup:1,active:.18,recovery:1.15,k:1.7,from:0,to:2.3,lock:.25,step:.7,w:2.6,shape:Object.freeze({shape:'arc',range:1.55,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.8,active:.14,recovery:1.2,again:.55,k:1.05,from:0,to:2.4,lock:.2,step:.8,w:2.6,shape:Object.freeze({shape:'capsule',range:1.7,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:.95,radius:.5,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.8,from:0,to:3,lock:.42,step:1.2,w:1.8,shape:Object.freeze({shape:'capsule',range:1.2,radius:.6,angle:.5})})});
/* 오만의 폐허핵(R4430): 두 주먹 내려찍기(chop)·바닥을 스쳐 후리기(sweep)·지르고 내려찍기(twin)·핵을 끌어안고 솟구쳐 떨어지기(crush). 맨주먹이라 짧은 대신 품까지 파고든다 */
const CORE=Object.freeze({
 chop:Object.freeze({windup:.7,active:.14,recovery:.95,k:1.35,from:0,to:2.2,lock:.2,step:1.1,near:1.05,w:3.2,shape:Object.freeze({shape:'capsule',range:.55,radius:.65,angle:.3})}),
 sweep:Object.freeze({windup:1,active:.18,recovery:1.2,k:1.75,from:0,to:2.3,lock:.25,step:.9,near:1.2,w:2.6,shape:Object.freeze({shape:'arc',range:1.35,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.3,again:.55,k:1.1,from:0,to:2.3,lock:.2,step:.8,near:1.05,w:2.6,shape:Object.freeze({shape:'capsule',range:1.05,radius:.4,angle:.3}),shape2:Object.freeze({shape:'capsule',range:.55,radius:.65,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.9,from:0,to:3.6,lock:.42,step:2.3,near:1,w:1.8,shape:Object.freeze({shape:'capsule',range:.55,radius:.95,angle:.5})})});
/* 초천사의 웃는 가면(R4432): 여섯 팔의 칼로 내려찍기(chop)·넓게 후리기(sweep)·찌르고 내려찍기(twin)·날개로 몸을 감쌌다 솟구쳐 떨어지기(crush) */
const MASK=Object.freeze({
 chop:Object.freeze({windup:.7,active:.14,recovery:.9,k:1.25,from:0,to:2.4,lock:.2,step:.8,near:1.3,w:3.2,shape:Object.freeze({shape:'capsule',range:1.45,radius:.42,angle:.3})}),
 sweep:Object.freeze({windup:1,active:.18,recovery:1.15,k:1.6,from:0,to:2.4,lock:.25,step:.8,near:1.3,w:2.6,shape:Object.freeze({shape:'arc',range:1.45,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.8,active:.14,recovery:1.2,again:.55,k:1,from:0,to:2.5,lock:.2,step:.7,near:1.3,w:2.6,shape:Object.freeze({shape:'capsule',range:1.7,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:1.45,radius:.45,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.6,from:0,to:3.8,lock:.42,step:1.9,near:1.2,w:1.8,shape:Object.freeze({shape:'capsule',range:1.6,radius:.65,angle:.5})})});
/* 가면 벗은 루시퍼(R4435): 맨손 내려찍기(chop)·날개로 밀어 후리기(sweep)·밀치고 내려찍기(twin)·솟구쳐 떨어지기(crush). 손이 짧아 품까지 파고든다 */
const LUCIFER=Object.freeze({
 chop:Object.freeze({windup:.7,active:.14,recovery:.95,k:1.35,from:0,to:2.3,lock:.2,step:1.1,near:1.1,w:3.2,shape:Object.freeze({shape:'capsule',range:.72,radius:.6,angle:.3})}),
 sweep:Object.freeze({windup:1,active:.18,recovery:1.2,k:1.75,from:0,to:2.3,lock:.25,step:1,near:1,w:2.6,shape:Object.freeze({shape:'arc',range:.9,radius:.3,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.3,again:.55,k:1.1,from:0,to:2.4,lock:.2,step:.8,near:1.1,w:2.6,shape:Object.freeze({shape:'capsule',range:.95,radius:.45,angle:.3}),shape2:Object.freeze({shape:'capsule',range:.72,radius:.6,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.9,from:0,to:3.8,lock:.42,step:2.4,near:1,w:1.8,shape:Object.freeze({shape:'capsule',range:.75,radius:.9,angle:.5})})});
/* 보스마다 한 줄. stage 'first' = R2460 무대, 'scenes' = R2951 장면 · sound 닿는 소리(없으면 칼 소리) · slam 빗나가면 땅을 치는 동작 · rage 광폭화(R205)한 뒤 받는 피해에 더 곱함 · look 이 보스만 다르게 올려다보기(보통, 안내가 떠 있을 때) · tough 난이도마다 받는 피해에 곱함(없으면 RULE.tough) */
/* 교만의 잔향 제72문(R4437): 다리 없이 떠다니는 겉옷. 소매로 내려찍기(chop)·넓게 후리기(sweep)·찌르고 내려찍기(twin)·검은 물을 끌어올려 덮치기(crush) */
const GATE72=Object.freeze({
 chop:Object.freeze({windup:.7,active:.14,recovery:.9,k:1.12,from:0,to:2.4,lock:.2,step:1.2,near:1.05,w:3.2,shape:Object.freeze({shape:'capsule',range:.9,radius:.55,angle:.3})}),
 sweep:Object.freeze({windup:1,active:.18,recovery:1.15,k:1.45,from:0,to:2.4,lock:.25,step:.85,near:1.2,w:2.6,shape:Object.freeze({shape:'arc',range:1.65,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.8,active:.14,recovery:1.2,again:.55,k:.95,from:0,to:2.5,lock:.2,step:.75,near:1.2,w:2.6,shape:Object.freeze({shape:'capsule',range:1.95,radius:.4,angle:.3}),shape2:Object.freeze({shape:'capsule',range:.85,radius:.48,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.4,from:0,to:3.8,lock:.42,step:2.2,near:1,w:1.8,shape:Object.freeze({shape:'capsule',range:.8,radius:.85,angle:.5})})});
/* 나태의 껍데기 파수(R4440): 껍데기를 진 채 기는 파수. 머리판으로 내리찍기(chop)·넓게 휩쓸기(sweep)·들이받고 내리찍기(twin)·껍데기째 떠올라 덮치기(crush). 무거워 걸음은 짧고 준비가 조금 길다 */
const SHELL=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.3,from:0,to:2.8,lock:.2,step:0.6,near:1.5,w:3.2,shape:Object.freeze({shape:'capsule',range:2.15,radius:0.42,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.65,from:0,to:2.9,lock:.25,step:0.55,near:1.5,w:2.6,shape:Object.freeze({shape:'arc',range:2.25,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:1.05,from:0,to:2.9,lock:.2,step:0.5,near:1.55,w:2.6,shape:Object.freeze({shape:'capsule',range:2.38,radius:0.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.3,radius:0.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.7,from:0,to:4.1,lock:.42,step:1.5,near:1.5,w:1.8,shape:Object.freeze({shape:'capsule',range:2.35,radius:0.7,angle:.5})})});
/* 나태에 잠식된 남자(R4442): 쓰레기 산을 등에 진 청년. 자루로 내리치기(chop)·등짐째 돌기(sweep)·등짐으로 밀고 자루로 내리치기(twin)·등짐의 무게로 덮치기(crush). 두 번 치기 첫 번이 2.58칸까지 나가 그 공격만 조금 더 떨어져 선다(고친 몸에서 게임 키로 잰 값) */
const SLOTH=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.35,from:0,to:2.8,lock:.2,step:0.7,near:1.5,w:3.2,shape:Object.freeze({shape:'capsule',range:2.17,radius:0.42,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.7,from:0,to:2.8,lock:.25,step:0.6,near:1.5,w:2.6,shape:Object.freeze({shape:'arc',range:2.1,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:1.05,from:0,to:3,lock:.2,step:0.5,near:1.8,w:2.6,shape:Object.freeze({shape:'capsule',range:2.5,radius:0.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.32,radius:0.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.8,from:0,to:4.2,lock:.42,step:1.6,near:1.5,w:1.8,shape:Object.freeze({shape:'capsule',range:2.2,radius:0.75,angle:.5})})});
/* 금이 간 비교잔영(R4443): 무기 없이 떠 있는 잔영, 숨어 있던 가면 조각이 예고를 알린다. 두 손으로 내리치기(chop)·옆으로 쓸기(sweep)·꿰뚫고 내리찍기(twin)·높이 떠올라 덮치기(crush) */
const ECHO=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.15,from:0,to:2.3,lock:.2,step:.9,near:1.2,w:3.2,shape:Object.freeze({shape:'capsule',range:1.35,radius:.46,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.45,from:0,to:2.3,lock:.25,step:.95,near:1.15,w:2.6,shape:Object.freeze({shape:'arc',range:1.32,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:.92,from:0,to:2.5,lock:.2,step:.85,near:1.2,w:2.6,shape:Object.freeze({shape:'capsule',range:1.48,radius:.4,angle:.3}),shape2:Object.freeze({shape:'capsule',range:1.35,radius:.46,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.4,from:0,to:3.7,lock:.42,step:2,near:1.1,w:1.8,shape:Object.freeze({shape:'capsule',range:1.35,radius:.75,angle:.5})})});
/* 레비아탄(R4445): 어깨에 감긴 긴 뱀이 대신 문다. 내리꽂기(chop)·뱀을 휘둘러 휩쓸기(sweep)·물고 내리꽂기(twin)·뱀째 덮치기(crush). 바짝 붙으면 뱀 머리가 영웅을 넘어가므로 한 걸음 떨어진 데서 멈춘다 */
const ENVY=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.15,from:0,to:3,lock:.2,step:0.6,near:1.67,w:3.2,shape:Object.freeze({shape:'capsule',range:2.31,radius:.42,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.45,from:0,to:3.2,lock:.25,step:0.5,near:1.8,w:2.6,shape:Object.freeze({shape:'arc',range:2.79,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:.92,from:0,to:3,lock:.2,step:0.5,near:1.67,w:2.6,shape:Object.freeze({shape:'capsule',range:2.27,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.29,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.4,from:0,to:4.2,lock:.42,step:1.5,near:1.62,w:1.8,shape:Object.freeze({shape:'capsule',range:2.38,radius:.7,angle:.5})})});
/* 폐기주방 감독(R4449, 몸 #2225): 중식도와 국자를 든 주방장의 껍데기. 내려치기·휘두르기·두 번 치기·덮치기. 무기가 짧아 바짝 다가선다 */
const COOK=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.1,from:0,to:2.5,lock:.2,step:.8,near:1.2,w:3.2,shape:Object.freeze({shape:'capsule',range:1.78,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.35,from:0,to:2.6,lock:.25,step:.75,near:1.25,w:2.6,shape:Object.freeze({shape:'arc',range:1.87,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:.9,from:0,to:2.7,lock:.2,step:.65,near:1.4,w:2.6,shape:Object.freeze({shape:'capsule',range:2.06,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:1.96,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.3,from:0,to:3.9,lock:.42,step:1.7,near:1.3,w:1.8,shape:Object.freeze({shape:'capsule',range:2.02,radius:.72,angle:.5})})});
/* 베엘제붑(R4449, 몸 #2226): 팬으로 내리찍기(chop)·통 팔로 휘두르기(sweep)·통 팔 다음 팬(twin)·배로 구르듯 덮치기(crush) */
const GLUT=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.35,from:0,to:2.5,lock:.2,step:.75,near:1.2,w:3.2,shape:Object.freeze({shape:'capsule',range:1.79,radius:.5,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.7,from:0,to:2.5,lock:.25,step:.7,near:1.2,w:2.6,shape:Object.freeze({shape:'arc',range:1.77,radius:.26,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:1.05,from:0,to:2.6,lock:.2,step:.6,near:1.25,w:3.4,shape:Object.freeze({shape:'capsule',range:1.83,radius:.46,angle:.3}),shape2:Object.freeze({shape:'capsule',range:1.97,radius:.48,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.8,from:0,to:4.2,lock:.42,step:1.6,near:1.5,w:1.8,shape:Object.freeze({shape:'capsule',range:2.34,radius:.8,angle:.5})})});
/* 심장빛 무대감독(R4450, 몸 #2227): 사슬에 매단 두 심장등. 머리 위로 던져 올렸다 내리치기(chop)·휘돌려 쓸기(sweep)·가리키고 던진 뒤 내리치기(twin)·막처럼 떨어지기(crush) */
const HEART=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.1,from:0,to:2.5,lock:.2,step:.8,near:1.2,w:3.2,shape:Object.freeze({shape:'capsule',range:1.88,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.35,from:0,to:2.6,lock:.25,step:.75,near:1.25,w:2.6,shape:Object.freeze({shape:'arc',range:1.86,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:.9,from:0,to:2.7,lock:.2,step:.65,near:1.4,w:2.6,shape:Object.freeze({shape:'capsule',range:1.99,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.04,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.3,from:0,to:3.9,lock:.42,step:1.7,near:1.3,w:1.8,shape:Object.freeze({shape:'capsule',range:2.21,radius:.72,angle:.5})})});
/* 붉은 하이힐의 서윤(R4451, 몸 #2228): 구두 굽의 칼날로 내리찍기(chop)·돌려 차기(sweep)·실에 당겨졌다 풀리는 두 번 차기(twin)·온몸으로 날아 덮치기(crush). 닿는 거리는 몸 #2228 을 게임 키로 잰 값 */
const HEEL=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.1,from:0,to:2.5,lock:.2,step:.8,near:1.1,w:3.2,shape:Object.freeze({shape:'capsule',range:1.71,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.35,from:0,to:2.6,lock:.25,step:.75,near:1.25,w:2.6,shape:Object.freeze({shape:'arc',range:1.99,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:.9,from:0,to:2.7,lock:.2,step:.65,near:1.4,w:2.6,shape:Object.freeze({shape:'capsule',range:1.91,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.01,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.3,from:0,to:3.9,lock:.42,step:1.7,near:1.15,w:1.8,shape:Object.freeze({shape:'capsule',range:1.9,radius:.72,angle:.5})})});
/* 금고 장부감시자(R4453): 장부 내려찍기(chop)·추를 끌었다 쓸어 올리기(sweep)·금고문 밀치기 다음 장부(twin)·몸을 잠갔다 뛰어올라 추 내리꽂기(crush). 닿는 거리는 몸 #2230 을 게임 키로 잰 값 */
const VAULT=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.2,from:0,to:2.5,lock:.2,step:.8,near:1.2,w:3.2,shape:Object.freeze({shape:'capsule',range:1.93,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.45,from:0,to:2.6,lock:.25,step:.75,near:1.25,w:2.6,shape:Object.freeze({shape:'arc',range:2.21,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:0.95,from:0,to:2.7,lock:.2,step:.65,near:1.4,w:2.6,shape:Object.freeze({shape:'capsule',range:2.38,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.01,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.4,from:0,to:3.9,lock:.42,step:1.7,near:1.3,w:1.8,shape:Object.freeze({shape:'capsule',range:2.4,radius:.72,angle:.5})})});
/* 맘몬(R4453): 손끝으로 지폐 날 내려긋기(chop)·지폐 부채로 쓸기(sweep)·동전 튕기고 긋기(twin)·여우처럼 뛰어 덮치기(crush). 닿는 거리는 몸 #2231 을 게임 키로 잰 값 */
const TRICK=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.1,from:0,to:2.5,lock:.2,step:.8,near:1.1,w:3.2,shape:Object.freeze({shape:'capsule',range:2.17,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.35,from:0,to:2.6,lock:.25,step:.75,near:1.2,w:2.6,shape:Object.freeze({shape:'arc',range:2.38,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:0.9,from:0,to:2.7,lock:.2,step:.65,near:1.3,w:2.6,shape:Object.freeze({shape:'capsule',range:2.21,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.4,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.3,from:0,to:3.9,lock:.42,step:1.7,near:1.25,w:1.8,shape:Object.freeze({shape:'capsule',range:2.14,radius:.72,angle:.5})})});
/* 겨울숲 파수(R4454). 닿는 거리 = 새 몸(R4466)으로 잰 값 */
const THORN=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.2,from:0,to:2.5,lock:.2,step:.8,near:1.2,w:3.2,shape:Object.freeze({shape:'capsule',range:2.01,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.45,from:0,to:2.6,lock:.25,step:.75,near:1.25,w:2.6,shape:Object.freeze({shape:'arc',range:1.96,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:0.95,from:0,to:2.7,lock:.2,step:.65,near:1.4,w:2.6,shape:Object.freeze({shape:'capsule',range:1.96,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.13,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.4,from:0,to:3.9,lock:.42,step:1.7,near:1.3,w:1.8,shape:Object.freeze({shape:'capsule',range:2.13,radius:.72,angle:.5})})});
/* 소년 맘몬(R4454). 닿는 거리 = 새 몸(R4467)으로 잰 값 */
const BOY=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.05,from:0,to:2.5,lock:.2,step:.8,near:1.5,w:3.2,shape:Object.freeze({shape:'capsule',range:2.38,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.3,from:0,to:2.6,lock:.25,step:.75,near:1.7,w:2.6,shape:Object.freeze({shape:'arc',range:2.64,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:0.85,from:0,to:2.7,lock:.2,step:.65,near:1.5,w:2.6,shape:Object.freeze({shape:'capsule',range:2.37,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.39,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.2,from:0,to:3.9,lock:.42,step:1.7,near:1.5,w:1.8,shape:Object.freeze({shape:'capsule',range:2.38,radius:.72,angle:.5})})});
/* 호텔 화염기사(R4455): 불붙은 큰 칼. 닿는 거리는 새 몸(R4468)에서 잰 값 */
const FORGE=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.05,from:0,to:2.5,lock:.2,step:.8,near:1.25,w:3.2,shape:Object.freeze({shape:'capsule',range:2.23,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.3,from:0,to:2.6,lock:.25,step:.75,near:1.25,w:2.6,shape:Object.freeze({shape:'arc',range:1.83,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:.82,from:0,to:2.7,lock:.2,step:.65,near:1.4,w:2.6,shape:Object.freeze({shape:'capsule',range:2.05,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.18,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.15,from:0,to:3.9,lock:.42,step:1.7,near:1.3,w:1.8,shape:Object.freeze({shape:'capsule',range:1.77,radius:.72,angle:.5})})});
/* 분노의 귀(R4455): 불을 지른 청소부의 몸. 닿는 거리는 새 몸(R4469)에서 잰 값 */
const JANITOR=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.1,from:0,to:2.5,lock:.2,step:.8,near:1.2,w:3.2,shape:Object.freeze({shape:'capsule',range:2.37,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.35,from:0,to:2.6,lock:.25,step:.75,near:1.25,w:2.6,shape:Object.freeze({shape:'arc',range:1.83,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:0.9,from:0,to:2.7,lock:.2,step:.65,near:1.4,w:2.6,shape:Object.freeze({shape:'capsule',range:2.33,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.34,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.3,from:0,to:3.9,lock:.42,step:1.7,near:1.3,w:1.8,shape:Object.freeze({shape:'capsule',range:2.26,radius:.72,angle:.5})})});
/* 흑마법사의 시체경호체(R4457): 전극에 매달린 몸. 닿는 거리는 새 몸을 받기 전 어림값 */
const PUPPET=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.15,from:0,to:2.5,lock:.2,step:.8,near:1.2,w:3.2,shape:Object.freeze({shape:'capsule',range:1.84,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.4,from:0,to:2.6,lock:.25,step:.75,near:1.25,w:2.6,shape:Object.freeze({shape:'arc',range:1.78,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:0.9,from:0,to:2.7,lock:.2,step:.65,near:1.4,w:2.6,shape:Object.freeze({shape:'capsule',range:2.11,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:1.78,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.3,from:0,to:3.9,lock:.42,step:1.7,near:1.3,w:1.8,shape:Object.freeze({shape:'capsule',range:1.66,radius:.72,angle:.5})})});
/* 그룹 회장(R4457): 손가락만 까딱이는 사람. 닿는 거리는 새 몸을 받기 전 어림값 */
const CHAIR=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.1,from:0,to:2.5,lock:.2,step:.8,near:1.15,w:3.2,shape:Object.freeze({shape:'capsule',range:2.37,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.35,from:0,to:2.6,lock:.25,step:.75,near:1.25,w:2.6,shape:Object.freeze({shape:'arc',range:1.8,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:0.9,from:0,to:2.7,lock:.2,step:.65,near:1.3,w:2.6,shape:Object.freeze({shape:'capsule',range:1.99,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.27,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.3,from:0,to:3.9,lock:.42,step:1.7,near:1.25,w:1.8,shape:Object.freeze({shape:'capsule',range:2,radius:.72,angle:.5})})});
/* 생체부트로더 연산핵(R4459): 케이블 팔. 닿는 거리는 새 몸(R4472)에서 잰 값 */
const BOOT=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.1,from:0,to:2.5,lock:.2,step:.8,near:1.2,w:3.2,shape:Object.freeze({shape:'capsule',range:2.4,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.35,from:0,to:2.6,lock:.25,step:.75,near:1.25,w:2.6,shape:Object.freeze({shape:'arc',range:2.47,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:0.9,from:0,to:2.7,lock:.2,step:.65,near:1.3,w:2.6,shape:Object.freeze({shape:'capsule',range:2.37,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:2.14,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.3,from:0,to:3.9,lock:.42,step:1.7,near:1.25,w:1.8,shape:Object.freeze({shape:'capsule',range:2.35,radius:.72,angle:.5})})});
/* 사이보그 회장(R4459). 닿는 거리는 새 몸(R4473)에서 잰 값 */
const CYBORG=Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:1.1,from:0,to:2.5,lock:.2,step:.8,near:1.2,w:3.2,shape:Object.freeze({shape:'capsule',range:1.92,radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:1.35,from:0,to:2.6,lock:.25,step:.75,near:1.25,w:2.6,shape:Object.freeze({shape:'arc',range:1.77,radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:0.9,from:0,to:2.7,lock:.2,step:.65,near:1.4,w:2.6,shape:Object.freeze({shape:'capsule',range:1.73,radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:1.8,radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:2.3,from:0,to:3.9,lock:.42,step:1.7,near:1.3,w:1.8,shape:Object.freeze({shape:'capsule',range:1.74,radius:.72,angle:.5})})});
/* 네 동작의 표를 짧게(R4484): r 닿는 거리 [내려치기, 쓸기, 두 번 첫째·둘째, 덮치기], n 어디까지 다가서나, k 세기. 때는 모두 같다 */
const four=(r,n=[1.2,1.25,1.4,1.3],k=[.92,1.12,.75,1.95])=>Object.freeze({
 chop:Object.freeze({windup:.75,active:.14,recovery:1,k:k[0],from:0,to:2.5,lock:.2,step:.8,near:n[0],w:3.2,shape:Object.freeze({shape:'capsule',range:r[0],radius:.44,angle:.3})}),
 sweep:Object.freeze({windup:1.05,active:.18,recovery:1.25,k:k[1],from:0,to:2.6,lock:.25,step:.75,near:n[1],w:2.6,shape:Object.freeze({shape:'arc',range:r[1],radius:.22,angle:1.35})}),
 twin:Object.freeze({windup:.85,active:.14,recovery:1.35,again:.55,k:k[2],from:0,to:2.7,lock:.2,step:.65,near:n[2],w:2.6,shape:Object.freeze({shape:'capsule',range:r[2],radius:.38,angle:.3}),shape2:Object.freeze({shape:'capsule',range:r[3],radius:.42,angle:.3})}),
 crush:Object.freeze({windup:1.5,active:.14,recovery:2,k:k[3],from:0,to:3.9,lock:.42,step:1.7,near:n[3],w:1.8,shape:Object.freeze({shape:'capsule',range:r[4],radius:.72,angle:.5})})});
/* 이야기 끝 보스는 광폭화(R205)한다. 뒤이어 다른 보스와 싸우는 앞 보스는 짧게 */
const last=(moves,slam='crush',o={})=>Object.freeze({stage:'scenes',moves,sound:'',slam,rage:2,tough:Object.freeze({easy:1,normal:1,hard:.95,hell:.95}),...o}),fore=(moves,slam='chop,crush',o={})=>Object.freeze({stage:'scenes',moves,sound:'',slam,tough:Object.freeze({easy:1.4,normal:1.2,hard:1.1,hell:1.1}),...o});
/* 잔상이 뒤따르는 동작: 한 대마다 같은 모양으로 한 번 더(R4494) */const echoed=M=>Object.freeze(Object.fromEntries(Object.entries(M).map(([k,m])=>[k,m.again?m:Object.freeze({...m,again:.55,shape2:m.shape})])));
/* 사몽의 보스 하나: f 가 네 동작 모두의 세기, r 이 새 몸의 무기 끝(R4610) */const dream=(f,r)=>last(four(r,undefined,[.92,1.12,.75,1.95].map(k=>+(k*f).toFixed(3))));
/* 영웅마다 다른 몸으로 나오는 보스(페르소나). 첫 줄이 기본: 얼굴이 없는 영웅일 때 */const faces=(f,R)=>{const L=Object.fromEntries(Object.entries(R).map(([h,r])=>[h,dream(f,r).moves]));return Object.freeze({...dream(f,Object.values(R)[0]),faces:Object.freeze(L)});};
const BOSSES=Object.freeze({
 /* 4부(R4491). 불면귀는 잔상이 같은 자리를 한 번 더 치므로 한 대의 세기를 둘로 나눈다 */'l305-boss':last(four([2.27,2.26,2.25,2.21,2.31],undefined,[.84,1.02,.7,1.8])),'l301-boss':last(four([2.41,2.57,2.27,2.34,1.83],undefined,[.76,.92,.62,1.6])),'mb-last302-v31231':last(four([1.94,1.86,2.16,1.87,1.87],undefined,[.72,.88,.6,1.55])),'l303-boss':last(echoed(four([2.16,2.12,2.28,2.09,2.06],undefined,[.44,.53,.57,.9]))),
 /* 5부(R4495) */'mb-kair04-v31231':last(four([2.38,2.42,2.37,2.32,2.4],undefined,[.62,.75,.5,1.3])),'kair-great-01':last(four([2.33,1.98,2.4,2.34,2.42],undefined,[.62,.75,.5,1.3])),'kair-great-02':last(four([2.38,2.22,2.39,2.31,2.19],undefined,[.57,.69,.46,1.2])),'kair-great-04':last(four([2.33,2.7,2.38,2.35,2.4],undefined,[.62,.75,.5,1.3])),'kair-great-05':last(four([1.97,1.84,1.88,1.93,1.81],undefined,[.57,.69,.46,1.2])),'mb-kair09-v31231':last(four([2.15,1.84,2.13,2.08,1.8],undefined,[.57,.69,.46,1.2])),'kair-great-06':last(four([2.32,1.9,2.37,2.25,1.9],undefined,[.62,.75,.5,1.3])),'kair-great-03':last(four([2.38,2.37,2.27,2.3,2.39],undefined,[.62,.75,.5,1.3])),'k103-boss':last(four([1.85,1.9,1.89,1.79,1.75],undefined,[.62,.75,.5,1.3])),
 /* 6부(R4504) */'mb-hando01':last(four([2.37,2.62,2.36,2.37,2.4],undefined,[.43,.52,.35,.9])),'mb-hando02':last(four([1.87,1.85,1.8,1.8,1.8],undefined,[.43,.52,.35,.9])),'mb-hando03':fore(four([2.43,2.5,2.27,2.41,2.3],undefined,[.4,.48,.33,.84])),'h103-boss':last(four([2.39,2.29,2.39,2.3,2.24],undefined,[.43,.52,.35,.9])),
 /* 8부(R4513) */'c101-mid':last(four([2.11,2.27,1.74,2.07,2.27],undefined,[.31,.37,.25,.65])),'c102-boss':last(four([2.22,2.48,2.28,2.13,2.36],undefined,[.31,.37,.25,.65])),'c105-mid':last(four([1.79,1.83,1.74,1.71,1.73],undefined,[.34,.41,.28,.72])),'c106-mid':last(four([2.23,1.83,2.33,2.15,1.92],undefined,[.31,.37,.25,.65])),'c103-boss':last(four([2.27,2.06,1.97,2.18,2.08],undefined,[.29,.35,.24,.61])),'c104-boss':last(four([2.41,2.45,2.28,2.36,2.34],undefined,[.32,.385,.26,.68])),'c103-mid':fore(four([2.05,2.09,2.27,1.83,1.95],undefined,[.29,.35,.24,.61])),'c104-mid':fore(four([2.0,2.18,1.78,1.92,1.77],undefined,[.32,.385,.26,.68])),
 /* 7부(R4508) */'mb-murder01':last(four([2.38,2.59,1.85,2.33,2.45],undefined,[.38,.46,.31,.8])),'mb-murder02':last(four([1.79,1.82,1.77,1.71,1.75],undefined,[.4,.48,.33,.84])),'murder04-mid':last(four([2.24,2.32,2.37,2.16,2.0],undefined,[.36,.44,.3,.76])),'mb-murder03':fore(four([2.17,2.0,2.03,2.07,1.75],undefined,[.35,.43,.3,.74])),'blue-executor':last(four([2.3,2.6,2.31,2.23,2.36],undefined,[.32,.39,.27,.68])),
 /* 사몽(R4591~R4606). 체력이 아니라 진술로 끝나므로 받는 피해는 1 그대로. 세기는 예전 싸움에서 잰 45초 피해에 맞춘다 *//* 대면방이 아닌 구역의 첫 상대(R4613): 몹이 함께 쏟아지고 무대 장식이 없어 무한생존처럼 장식 없이 선다. 검은 뿌리의 가지는 방 끝까지 뻗으므로 영웅이 서는 거리까지만 *//* 무한생존에만 나오는 보스 셋(R4617). 세기는 아래 stand() 가 그 모드에서 맞춰 둔 값으로 바꾼다 */'sm1006:RB':dream(1,[1.87,1.83,1.84,1.75,1.84]),'sm1006:RD':dream(1,[2.42,2.41,2.32,2.37,2.38]),'sm1006:RG':dream(1,[2.01,1.97,2.14,1.95,1.81]),'sz115-P-2':dream(.3,[1.86,1.96,1.86,1.96,2.16]),'sz115-S06-3':dream(.35,[2.4,2.22,1.69,2.42,2.07]),'sz115-S06-18':dream(.35,[2.31,1.9,1.77,2.2,2.42]),'sz115-S01-5':dream(1,[2.35,2.51,2.32,2.3,2.23]),'sz115-S02-8':dream(1.1,[1.8,2.65,2.23,1.99,1.79]),'sz115-S03-7':dream(1.1,[1.94,2.52,2.04,1.95,1.87]),'sz115-S04-11':dream(0.95,[2.11,2.14,1.98,1.96,1.87]),'sz115-S04-14':dream(0.95,[2.11,2.14,1.98,1.96,1.87]),'sz115-S05-6':dream(.66,[2.42,2.18,2.43,2.32,2.39]),'sz115-S06-5':dream(0.88,[1.86,1.84,1.9,1.75,1.83]),'sz115-S06-23':dream(.6,[2.08,2.39,1.73,2.08,2.36]),/* 지금 영웅의 얼굴을 쓴다. 얼굴마다 몸이 달라 무기 끝도 다르다(R4611) */'sz115-S07-3':faces(.31,{hwando:[2.4,2.71,2.2,2.32,2.32],slayer:[2.39,2.75,2.24,2.4,2.36],hunter:[2.08,1.97,2.26,2.3,2.26],gunner:[1.93,2.24,2.21,1.93,1.98],lauren:[2.37,2.72,2.24,2.38,2.34],michaela:[1.74,2.03,2.13,2.08,1.92],neon:[2.42,2.73,2.25,2.41,2.36],seoha:[1.83,2.38,2.07,2.3,2.03]}),'sz115-RB-6':dream(1,[1.89,1.86,1.76,1.75,1.71]),'sz115-RC-3':dream(1,[2.37,2.61,2.34,2.37,2.41]),'sz115-RC-6':dream(1,[2.34,2.33,2.3,2.31,2.19]),'sz115-RE-3':dream(.6,[2.29,1.95,2.16,2.23,2.14]),'sz115-RF-1':dream(.34,[2.01,2.46,2.2,1.93,1.97]),'sz115-RG-3':dream(.33,[2.01,2.46,2.2,1.93,1.97]),'sz115-M-1':dream(.5,[2.42,2.02,2.08,2.4,2.31]),
 /* 악성 사념체 서른여덟(R4619). 앞 보스가 쓰러진 자리나 사몽의 구역에서 나오는 중간보스라 무대 장식 없이(bare) 서고, 저마다의 고유 기술(R1462)을 펼친 뒤 이어 친다. 거리는 새 몸(R4642)의 무기 끝, 세기는 옛 싸움에서 잰 45초 피해에 맞춘다 */'r1462-sn01':dream(1.6,[2.06,1.86,1.81,1.74,1.79]),'r1462-sn02':dream(1.43,[1.79,1.86,1.82,1.76,1.81]),'r1462-sn03':dream(.79,[1.84,1.86,1.82,1.75,1.81]),'r1462-sn04':dream(.69,[1.82,1.87,1.82,1.75,1.79]),'r1462-sn05':dream(.69,[1.91,1.9,1.85,1.77,1.8]),'r1462-sn06':dream(.67,[1.79,1.87,1.8,1.76,1.84]),'r1462-sn07':dream(.67,[1.83,1.88,1.83,1.74,1.78]),'r1462-sn08':dream(.65,[1.84,1.88,1.84,1.78,1.81]),'r1462-sn09':dream(.69,[1.85,1.88,1.83,1.77,1.81]),'r1462-sn10':dream(.41,[1.88,1.86,1.82,1.77,1.79]),'r1462-sn11':dream(.56,[1.87,1.86,1.82,1.75,1.78]),'r1462-sn12':dream(2.15,[1.89,1.92,1.86,1.77,1.79]),'r1462-sn13':dream(.66,[1.91,1.86,1.96,1.82,1.81]),'r1462-sn14':dream(1.45,[1.79,1.9,1.82,1.75,1.8]),'r1462-sn15':dream(1.6,[1.86,1.91,1.84,1.76,1.8]),'r1462-sn16':dream(.9,[1.9,1.9,1.83,1.79,1.79]),'r1462-sn17':dream(.42,[1.84,1.92,1.86,1.75,1.78]),'r1462-sn18':dream(.65,[1.82,1.85,1.83,1.75,1.78]),'r1462-sn19':dream(.73,[1.91,1.92,1.85,1.74,1.78]),'r1462-sn20':dream(.85,[1.85,1.86,1.81,1.75,1.79]),'r1462-sn21':dream(.75,[1.82,1.86,1.82,1.74,1.78]),'r1462-sn22':dream(.56,[1.87,1.86,1.82,1.75,1.82]),'r1462-sn23':dream(.5,[1.85,1.9,1.82,1.75,1.79]),'r1462-sn24':dream(.65,[1.86,1.86,1.82,1.74,1.8]),'r1463-ts01':dream(.6,[1.87,1.87,1.84,1.76,1.78]),'r1463-ts02':dream(.62,[1.98,1.86,1.8,1.74,1.81]),'r1463-ts03':dream(.67,[1.8,1.86,1.82,1.84,1.93]),'r1463-ts04':dream(.64,[1.85,1.86,1.81,1.74,1.78]),'r1463-ts05':dream(.73,[1.81,1.86,1.82,1.77,1.79]),'r1463-ts06':dream(.64,[1.89,1.85,1.8,1.75,1.78]),'r1463-ts07':dream(.65,[1.94,1.86,1.81,1.75,1.83]),'r1463-ts08':dream(.67,[1.94,1.87,1.84,1.74,1.79]),'r1463-ts09':dream(.6,[1.82,1.86,1.8,1.77,1.81]),'r1463-ts10':dream(.7,[1.85,1.85,1.82,1.75,1.79]),'r1463-ts11':dream(.61,[1.83,1.9,1.82,1.73,1.8]),'r1463-ts12':dream(.67,[1.84,1.87,1.82,1.74,1.78]),'r1463-ts13':dream(.67,[1.91,1.91,1.86,1.8,1.8]),'r1463-ts14':dream(.46,[1.86,1.86,1.83,1.77,1.78]),
 /* 3부(R4484). 닿는 거리는 새 몸(R4474~R4530)의 무기 끝을 게임 키로 잰 값(R4608) */'u201-mid':last(four([2.31,2.41,2.37,2.3,2.42])),'u202-mid':last(four([2.23,1.96,2.3,2.15,1.8])),'u204-mid':last(four([2.06,1.83,2.22,1.98,1.94],undefined,[.88,1.06,.72,1.85])),'u205-mid':last(four([1.79,1.9,2.33,1.71,1.81])),'u206-mid':last(four([2.1,2.58,2.26,2.02,2.26])),'u203-mid':fore(four([2.17,2.02,2.25,2.1,1.73],undefined,[.88,1.06,.72,1.85])),'u203-boss':last(four([2.21,2.05,2.07,2.08,2.3])),
 'dist00-boss':Object.freeze({stage:'first',moves:MOVES,sound:'r4131Blow_wood',slam:'crush,sweep',/* 광폭화 재생을 천천히 베는 사람도 이기게(R4109) */rage:1.5}),
 'mb-dist01':Object.freeze({stage:'scenes',moves:VIOLET,sound:'',slam:'crush',/* 이 지역의 체력 배율(R179·R118)이 문지기보다 두 배 넘게 단단해 더 버티게 하지 않는다. 하드는 자동 전투로 예전의 1.9배가 되어 줄임(R4439) */tough:Object.freeze({easy:1,normal:1,hard:1.2,hell:1.2})}),
 'mb-dist02':Object.freeze({stage:'scenes',moves:SWAMP,sound:'',slam:'chop,crush',/* 느린 큰 공격이 많아 칠 틈이 적다: 같은 봇으로 57초(안 그리고 잰 값) 걸리던 것을 줄임 */tough:Object.freeze({easy:1.35,normal:1.15,hard:.95,hell:.95})}),
 'mb-dist03':Object.freeze({stage:'scenes',moves:BLOOD,sound:'',slam:'crush',/* 같은 봇으로 예전 33초쯤, 1배면 55초쯤 → 1.4배쯤으로. 하드는 둘레의 장식을 직접 부르기 시작한 뒤(R4480) 예전의 .88배로 짧아져 다시 맞춤(R4452) */tough:Object.freeze({easy:1.35,normal:1.2,hard:.98,hell:.98})}),
 'mb-dist04':Object.freeze({stage:'scenes',moves:FALLEN,sound:'',slam:'',/* 같은 봇으로 예전 33초, 1배면 60초쯤 → 1.4배쯤으로 */tough:Object.freeze({easy:1.35,normal:1.25,hard:1,hell:1})}),
 'mb-dist05':Object.freeze({stage:'scenes',moves:MESSENGER,sound:'',slam:'',/* 같은 봇으로 예전 51초, 1배면 98초 → 1.35배쯤으로 */tough:Object.freeze({easy:1.6,normal:1.45,hard:1.45,hell:1.45})}),
 'dist06-boss':Object.freeze({stage:'scenes',moves:BALROG,sound:'',slam:'chop,crush',/* 이야기 끝 보스라 체력 30%부터 받는 피해가 1.66배 줄고 초당 .6% 아문다(광폭화 R205). 빈틈 밖 .32배까지 겹치면 재생이 피해를 다 메워 330초에도 안 끝났다(예전 72초) → 광폭화한 뒤에는 그만큼 더 깊이 베인다 */rage:1.5,/* 키가 훨씬 커서 위쪽에 서면 뿔과 머리가 체력 줄 뒤로 들어갔다 → 더 올려다본다(R4110): 보통, 기믹 안내가 떠 있을 때. grow = 보스가 .8칸보다 위면 멀어지는 만큼 여유를 더(.5칸까지), swift = 더 올려다볼 때만 따라가는 때(초): 물러서자마자 칼을 치켜들면 .8초쯤 머리가 안 보였다 */look:Object.freeze([Object.freeze({room:-.75,grow:.9,lift:3,top:3.9,swift:.11}),Object.freeze({room:-1.3,lift:3.2,top:4.5,swift:.11})]),tough:Object.freeze({easy:1.6,normal:1.4,hard:1.2,hell:1.2})}),
 /* 둘을 이어 싸우므로(R4117) 하나하나는 짧게 */'mb-ep1a08':Object.freeze({stage:'scenes',moves:WARD,sound:'',slam:'chop,crush',tough:Object.freeze({easy:2,normal:1.85,hard:1.5,hell:1.5})}),
 'ep1a08:maze-chief-r1':Object.freeze({stage:'scenes',moves:SURGEON,sound:'',slam:'crush',/* 이야기 끝 보스라 광폭화(R205)한다. 발록과 같은 까닭 */rage:2,tough:Object.freeze({easy:2.2,normal:2.1,hard:1.7,hell:1.7})})/* 감독과 이름표(nativeId)가 같아 제 id 로 */,
 'ep1a09|mb-ep1a10':Object.freeze({stage:'scenes',moves:NEEDLE,sound:'',slam:'chop,crush',tough:Object.freeze({easy:1.6,normal:1.45,hard:1.2,hell:1.2})})/* 다음 지역의 폐허핵과 이름표가 같아 지역까지 */,
 'ep1a10|mb-ep1a10':Object.freeze({stage:'scenes',moves:CORE,sound:'',slam:'chop,crush',/* 같은 봇으로 예전 27초, 1.45배면 26초(품까지 파고들어 칠 틈이 많음) → 1.2배쯤으로 */tough:Object.freeze({easy:1.4,normal:1.25,hard:1.05,hell:1.05})}),
 /* 뒤이어 루시퍼와 싸우므로(R4433) 짧게 */'mb-ep1a11':Object.freeze({stage:'scenes',moves:MASK,sound:'',slam:'crush',tough:Object.freeze({easy:2.4,normal:2.25,hard:1.8,hell:1.8})}),
 /* 뒤이어 나태에 잠식된 남자와 싸우므로 짧게 */'mb-ep1b02':Object.freeze({stage:'scenes',moves:SHELL,sound:'',slam:'chop,crush',tough:Object.freeze({easy:1.75,normal:1.55,hard:1.45,hell:1.45})}),
 'b02-boss':Object.freeze({stage:'scenes',moves:SLOTH,sound:'',slam:'crush',/* 이야기 끝 보스라 광폭화(R205)한다 */rage:2,tough:Object.freeze({easy:1.3,normal:1.05,hard:1,hell:1})}),
 /* 뒤이어 레비아탄과 싸우므로 짧게 */'mb-ep1b03':Object.freeze({stage:'scenes',moves:ECHO,sound:'',slam:'crush',tough:Object.freeze({easy:1.75,normal:1.55,hard:1.45,hell:1.45})}),
 'b03-boss':Object.freeze({stage:'scenes',moves:ENVY,sound:'',slam:'crush',/* 이야기 끝 보스라 광폭화(R205)한다 */rage:2,tough:Object.freeze({easy:1.3,normal:1.05,hard:1,hell:1})}),
 /* 뒤이어 베엘제붑과 싸우므로 짧게 */'mb-ep1b04':Object.freeze({stage:'scenes',moves:COOK,sound:'',slam:'chop,crush',tough:Object.freeze({easy:1.75,normal:1.55,hard:1.45,hell:1.45})}),
 /* 뒤이어 서윤과 싸우므로 짧게 */'mb-ep1b05':Object.freeze({stage:'scenes',moves:HEART,sound:'',slam:'chop,crush',tough:Object.freeze({easy:1.4,normal:1.2,hard:1.1,hell:1.1})}),
 'b05-boss':Object.freeze({stage:'scenes',moves:HEEL,sound:'',slam:'crush',/* 이야기 끝 보스라 광폭화(R205)한다 */rage:2,tough:Object.freeze({easy:1,normal:1,hard:.95,hell:.95})}),
 /* 뒤이어 맘몬과 싸우므로 짧게 */'mb-ep1b06':Object.freeze({stage:'scenes',moves:VAULT,sound:'',slam:'chop,crush',tough:Object.freeze({easy:1.4,normal:1.2,hard:1.1,hell:1.1})}),
 'b06-boss':Object.freeze({stage:'scenes',moves:TRICK,sound:'',slam:'crush',/* 이야기 끝 보스라 광폭화(R205)한다 */rage:2,tough:Object.freeze({easy:1,normal:1,hard:.95,hell:.95})}),
 /* 뒤이어 소년 맘몬과 싸우므로 짧게 */'mb-ep1b06b':Object.freeze({stage:'scenes',moves:THORN,sound:'',slam:'chop,crush',tough:Object.freeze({easy:1.4,normal:1.2,hard:1.1,hell:1.1})}),
 'b06b-boss':Object.freeze({stage:'scenes',moves:BOY,sound:'',slam:'crush',/* 이야기 끝 보스라 광폭화(R205)한다 */rage:2,tough:Object.freeze({easy:1,normal:1,hard:.95,hell:.95})}),
 /* 뒤이어 분노의 귀와 싸우므로 짧게 */'mb-ep1b07':Object.freeze({stage:'scenes',moves:FORGE,sound:'',slam:'chop,crush',tough:Object.freeze({easy:1.4,normal:1.2,hard:1.1,hell:1.1})}),
 'b07-boss':Object.freeze({stage:'scenes',moves:JANITOR,sound:'',slam:'crush',/* 이야기 끝 보스라 광폭화(R205)한다 */rage:2,tough:Object.freeze({easy:1,normal:1,hard:.95,hell:.95})}),
 /* 뒤이어 회장과 싸우므로 짧게 */'mb-ep1b08':Object.freeze({stage:'scenes',moves:PUPPET,sound:'',slam:'chop,crush',tough:Object.freeze({easy:1.4,normal:1.2,hard:1.1,hell:1.1})}),
 'b08-boss':Object.freeze({stage:'scenes',moves:CHAIR,sound:'',slam:'crush',/* 이야기 끝 보스라 광폭화(R205)한다 */rage:2,tough:Object.freeze({easy:1,normal:1,hard:.95,hell:.95})}),
 /* 뒤이어 사이보그 회장과 싸우므로 짧게 */'mb-ep1b09':Object.freeze({stage:'scenes',moves:BOOT,sound:'',slam:'chop,crush',tough:Object.freeze({easy:1.4,normal:1.2,hard:1.1,hell:1.1})}),
 'b09-boss':Object.freeze({stage:'scenes',moves:CYBORG,sound:'',slam:'crush',/* 이야기 끝 보스라 광폭화(R205)한다 */rage:2,tough:Object.freeze({easy:1,normal:1,hard:1.25,hell:1.25})}),
 'b04-boss':Object.freeze({stage:'scenes',moves:GLUT,sound:'',slam:'chop,crush',/* 이야기 끝 보스라 광폭화(R205)한다 */rage:2,tough:Object.freeze({easy:.9,normal:.88,hard:.85,hell:.85})}),
 'mb-ep1b01':Object.freeze({stage:'scenes',moves:GATE72,sound:'',slam:'crush',tough:Object.freeze({easy:1.6,normal:1.45,hard:1.45,hell:1.45})}),
 'a11-boss':Object.freeze({stage:'scenes',moves:LUCIFER,sound:'',slam:'crush',/* 이야기 끝 보스라 광폭화(R205)한다. 발록과 같은 까닭 */rage:2,tough:Object.freeze({easy:1.45,normal:1.25,hard:1.05,hell:1.05})})});
/* 다음 동작: 거리에 맞는 것 가운데 방금 쓴 것은 덜, 두 번 이어 쓴 것은 고르지 않는다. 멀면 내려찍기가 잦다 */
function choose(d,last,r,M=MOVES){const rows=Object.entries(M).filter(([k,m])=>d>=m.from&&d<=m.to&&!(last[0]===k&&last[1]===k)).map(([k,m])=>[k,m.w*(last[0]===k?RULE.again:1)*(last[0]!==k&&last[1]!==k?1.5:1)*(k==='crush'&&d>2.6?3:1)]);
 let sum=rows.reduce((s,q)=>s+q[1],0),u=r*sum;for(const[k,w]of rows)if((u-=w)<=0)return k;return rows.at(-1)?.[0]||null;}
/* 공격 하나의 때: 닿는 순간들과 끝 */
const beats=(k,M=MOVES)=>{const m=M[k];return{hits:m.again?[m.windup+m.active/2,m.windup+m.active/2+m.again]:[m.windup+m.active/2]/* 몸이 닿는 순간(R4165)과 같은 때 */,end:m.windup+(m.again||0)+m.active+m.recovery};};
/* 위에 큰 체력 줄이 있으니 몸 위에 겹치는 똑같은 것들(표적 고리, 보스 발밑 고리, 발밑 체력 줄 두 겹, 머리 위 이름)은 이 싸움에서 뺀다. 문지기가 위쪽에 서면 이것들이 환도의 몸을 가로질렀다 */
const own=c=>/^enemy:/.test(String(c?.key||'')),mark=c=>/target-mark/.test(String(c?.sourcePath||''));
function tidy(C,n){let b=-1,cut=0,f=0,t=0;for(let i=C.length-1;i>=n;i--)if(/^r434:rank:/.test(String(C[i].key||''))){C.splice(i,1);cut++;}for(let i=C.length-1;i>=n;i--)if(C[i].kind==='image'&&own(C[i])&&!mark(C[i])){b=i;break;}if(b<0)return 0;
 for(let i=b+1;i<C.length;){const c=C[i];if(own(c)&&(mark(c)||(c.kind==='fill'&&f++<2)||(c.kind==='text'&&t++<1))){C.splice(i,1);cut++;}else i++;}return cut;}
const pure=Object.freeze({MOVES,BOSSES,RULE,choose,beats,tidy,callOff});

let on=G(()=>localStorage.getItem(KEY),null)!=='off',installed=false,lastError=null,S=null,due=null;const stats={moves:{chop:0,sweep:0,twin:0,crush:0},hits:0,misses:0,parried:0,staggers:0,roots:0,props:0,combos:0,bonds:0,paced:0,deep:0,shallow:0,errors:0};
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);},T=()=>G(()=>time,0),FB=()=>window.__STORYWORLD_FIRST_BOSS_R2460__,SC=()=>window.__STORYWORLD_BOSS_SCENES_R2951__;
const seed=()=>{let s=0x4093;return()=>{s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0;return((s^s>>>14)>>>0)/4294967296;};};/* 게임의 난수를 건드리지 않는다 */
/* 페르소나의 몸이 지금 영웅의 얼굴로 바뀌면 거리도 그 몸의 것으로. 이미 내지른 한 대는 그대로 */const reface=()=>{const h=player.hero;if(!S?.D.faces||S.face===h)return;S.face=h;S.D=Object.freeze({...S.D,moves:S.D.faces[h]||Object.values(S.D.faces)[0]});};
const fresh=(e,D,key)=>{const s={e,D,key,room,rnd:seed(),rest:T()+.6,last:[],count:0,rootAt:4,propAt:T(),ended:T(),since:0,combo:0,bond:null,atk:null,stagger:0,stage:0};/* 보스마다 하나뿐인 고유 특성(R4448). 없는 보스는 null */s.trait=G(()=>window.__STORYWORLD_BOSS_TRAIT_R4448__.of(s,standIn(e)&&!PLAIN.has(key)?'':key),null);/* 그 보스의 시험(R4523)을 특성 위에 얹는다 */s.trait=G(()=>window.__STORYWORLD_BOSS_TRIAL_R4523__.wrap(s,key,s.trait),s.trait);return s;};
const ask=(f,d)=>{const t=S?.trait;if(!t)return d;try{const v=f(t);return v??d;}catch(e){G(()=>window.__STORYWORLD_BOSS_TRAIT_R4448__.fail(e));return d;}};
/* 지금 문지기와 싸우는 중인가. 등장·변신·번지는 뿌리·무릎 꿇은 동안에는 그 무대가 문지기를 쥔다 */
/* R4482 보스 무대(R2951)가 서지 않는 모드: 무한생존과 함께하기. 둘레의 장식은 없고 몸으로 치는 네 동작, 고유 특성, 2페이즈만 쓴다. 이 모드들은 체력과 피해 상한을 따로 맞춰 두었으므로 보스가 받는 피해는 건드리지 않는다.
   함께하기에서는 방장의 컴퓨터가 보스를 움직인다: 가장 가까운 사람을 노리고, 판정도 그 사람으로 묻는다 */
const COOP=()=>window.__STORYWORLD_COOP_SIM_R62__,hosted=()=>G(()=>COOP().mode()==='host',false),/* 악성 사념체가 깨어 있는 동안(R4619). 본래 보스가 함께 깨어 있으면 그쪽이 먼저 */spirit=()=>G(()=>{if(!room.r1462Spawned&&!room.r1462Sm)return false;let s=false;for(const q of room.enemies){if(!q||!(q.boss||q.midboss)||q.r61Clone||q.r61Summoned||q.deadRecorded||!(q.hp>0)||q.spawnState!=='active')continue;if(!q.r1462){if(!(q.r4619Wait>T())&&keyOf(q))return false;}else if(BOSSES[q.nativeId])s=true;}return s;},false),/* 사몽 구역의 첫 상대가 서 있는 동안 */leadKey=()=>G(()=>{const x=room.layer==='DREAM'&&room.samongR103;return x&&x.leadAlive&&BOSSES[x.zone]?x.zone:null;},null),bareOn=()=>G(()=>COOP().mode(),'off')!=='guest'&&(hosted()||!!leadKey()||spirit()||G(()=>!!room.survivalR600&&!window.__STORYWORLD_BOSS_ROOMS_R3080__?.kind?.(),false));
/* R4591 사몽의 보스는 본편 보스의 몸과 이름표(nativeId)를 빌려 온다. 이름표로 찾으면 남의 표와 남의 특성이 따라왔다(검은 고리가 기계재판의 저울을 씀) → 사몽에서는 대면 구역의 이름으로만 */
/* 무한생존의 사몽 보스(R4617): 몸을 빌려준 본편 배우(nativeId)가 아니라 제 이름의 줄로 선다. 거리는 제 몸의 것, 세기는 이 모드에서 맞춰 둔 배우 줄의 것 그대로 */const DREAMS=Object.freeze({P:'sz115-P-2','S-01':'sz115-S01-5','S-02':'sz115-S02-8','S-03':'sz115-S03-7','S-04':'sz115-S04-11','S-05':'sz115-S05-6','S-06':'sz115-S06-5','S-07':'sz115-S07-3',RA:'sz115-S02-8',RB:'sm1006:RB',RC:'sz115-RC-3',RD:'sm1006:RD',RE:'sz115-RE-3',RF:'sz115-RF-1',RG:'sm1006:RG'}),standIn=q=>{const k=DREAMS[q?.r1439Dream];return k&&BOSSES[k]?{k}:null;},
 /* 이 모드에는 무대 장식이 없다 → 몸짓만으로 읽히는 특성만: 다시 섬, 되감김, 줄 맞춰 걷기 */PLAIN=new Set(['sz115-S03-7','sz115-S05-6','sz115-RE-3']),
 stand=(k,from)=>{const a=BOSSES[k],b=BOSSES[from]?.moves;if(!b)return bareRow(k);const id=k+'<'+from;let d=bares.get(id);if(!d){const lend=m=>Object.freeze(Object.fromEntries(Object.entries(m).map(([n,v])=>[n,b[n]?Object.freeze({...v,k:b[n].k}):v])));bares.set(id,d=Object.freeze({...a,moves:lend(a.moves),...(a.faces?{faces:Object.freeze(Object.fromEntries(Object.entries(a.faces).map(([h,m])=>[h,lend(m)])))}:{}),stage:'bare',force:RULE.bare}));}return d;},
 dreamOf=q=>G(()=>{if(room.layer!=='DREAM')return null;const W=window.__STORYWORLD_DREAM_BOSS_R2966__;return{k:W.boss(room)===q?W.key():room.samongR103?.leadId===q.id?leadKey():null};},null),keyOf=q=>{if(q.r1462)return BOSSES[q.nativeId]?q.nativeId:undefined;const d=dreamOf(q)||standIn(q);return(d?[d.k]:[q.id,room.id+'|'+q.nativeId,q.nativeId]).find(k=>BOSSES[k]);},bares=new Map(),bareRow=k=>{let d=bares.get(k);if(!d)bares.set(k,d=Object.freeze({...BOSSES[k],stage:'bare',force:RULE.bare}));return d;};
function bareScene(){const ok=q=>q&&(q.boss||q.midboss)&&!q.r61Clone&&!q.r61Summoned&&!q.coopReplicaR62&&q.hp>0&&!q.deadRecorded&&q.spawnState==='active'&&keyOf(q);
 const e=S&&S.room===room&&room.enemies.includes(S.e)&&ok(S.e)?S.e:(room.enemies||[]).find(ok);if(!e)return null;const K=keyOf(e);if(!S||S.e!==e||S.room!==room)S=fresh(e,standIn(e)?stand(K,e.nativeId):bareRow(K),K);reface();S.stage=G(()=>window.__STORYWORLD_BOSS_FURY_R4480__.stage(e),0)|0;return{e,free:true,mode:'fight'};}
/* 보스 하나의 생각을 그 보스가 노리는 사람의 눈으로 */
const asTarget=(e,f)=>{if(S?.D.stage!=='bare'||!hosted())return f();const p=G(()=>COOP().targetFor(e),null);return p?COOP().withPlayer(p,f):f();};
function scene(){if(!on||!G(()=>started&&!modal&&!loading&&(player.hp>0||hosted()&&COOP().livingPlayers().length>0),false))return null;if(bareOn())return bareScene();let e=null,D=null,K='';for(const q of room.enemies||[]){if(!q||!(q.boss||q.midboss)||q.r61Clone||q.r61Summoned)continue;const k=keyOf(q),d=BOSSES[k];/* 이름표가 같은 두 보스가 한 지역에 있다(병원의 감독과 집도의, R4116) → 지금 그 무대가 쥔 쪽만 */if(d&&(d.stage==='first'||G(()=>SC().owns(q),false))){e=q;D=d;K=k;break;}}if(!e||!(e.hp>0)||e.deadRecorded||e.spawnState!=='active')return null;const f=D.stage==='first'?FB():G(()=>SC().owns(e),false)?SC():null,i=G(()=>f.inspect(),null);if(!i?.mode||i.mode==='sleep')return null;
 if(!S||S.e!==e||S.room!==room)S=fresh(e,D,K);reface();{const n=i.stage|0;/* 국면이 오르면 곧 둘레의 장식부터 덮친다 */if(n>S.stage&&D.stage!=='first')S.rootAt=Math.min(S.rootAt,1);S.stage=n;}return{e,free:i.mode==='fight'&&!(i.hold>T()),mode:i.mode};}
const mine=(h,e)=>!!h&&(h.owner===e.id||h.owner===e);
/* 덤으로 쏟아지던 것을 재운다. 이미 나온 것(장판·운석)은 거둔다 */
/* 엔진이 틈틈이 시작하는 던지기·분신 동작(r61Action): 쏘기 전에 거둔다. 직접 치는 싸움에 덤 피해와 머리 위 육망성이 끼어들었다 */
function callOff(e){const a=e?.r61Action;if(!a||a.released||!a.r61FieldsOwned)return false;a.cancelled=true;if(a.hazard)a.hazard.life=0;delete e.r61Action;return true;}
function hush(e){const t=T();callOff(e);e.r61BusyUntil=Math.max(+e.r61BusyUntil||0,t+.5);e.r330Next=Math.max(+e.r330Next||0,t+6);/* 발밑에 번지는 불·독기(R431, 최대 체력의 8%)도 쉰다: 발록 싸움에서 받는 피해의 절반이 이것이었다(R4108) */e.r431Next=Math.max(+e.r431Next||0,t+6);e.rangedWindup=0;e.r1210&&(e.r1210.mode=null);
 if(!(S.rootTo>t))e.r1640Quiet=Math.max(+e.r1640Quiet||0,t+RULE.quiet);
 const st=G(()=>room.r61Summons.owners[e.id],null);if(st)st.nextAt=Math.max(+st.nextAt||0,t+6);
 if(Array.isArray(G(()=>hazards,null)))for(const h of hazards)if(h&&(h.r241Meteor||mine(h,e)&&(h.type==='story-pattern'||h.r62Field))&&h.age<h.warning&&!h.r4093){h.r4093=1;h.damage=0;h.life=0;}}
const N0=()=>window.__STORYWORLD_SCENE_ATTACKS_R3050__;
function props(e,t){const N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,name=G(()=>N.title(e),null);if(!name||!G(()=>N.take(e,String(e.nativeId||''),RULE.soft),false))return false;G(()=>window.__STORYWORLD_BOSS_STAGE_R1641__.announce(e,name,t+1));/* R4522: 함께 오는 것까지 모두 닿은 때. 몸으로 치는 것이 그 위에 겹치지 않는다 */const last=G(()=>N.kit.last(),0)||1.1;S.rest=t+(S.stage>0?Math.max(.6,last+.3-Math.min(...Object.values(S.D.moves).map(m=>m.windup)))/* 장식이 마지막으로 닿기 전에 벌써 몸을 일으키고, 그 한 대는 .3초 뒤에 닿는다 */:last+.35);stats.props++;ask(q=>q.spewed?.());return true;}
/* 둘째 국면부터: 몇 번에 한 번 쉬지 않고 이어 친다. 마지막 한 대 뒤에는 그만큼 더 빈다. 스스로 이어 치는 특성(R4448 쌓임)이 있으면 그쪽에 맡긴다 */
const lateOf=()=>S.D.stage!=='first'&&!S.trait?.chains?RULE.late[S.stage]||null:null;
function link(m){const L=lateOf();if(!L){S.combo=0;return m;}if(S.combo>0)S.combo--;else if(++S.since>=L.every){S.since=0;S.combo=L.combo-1;stats.combos++;}else return m;return S.combo>0?{...m,recovery:Math.min(m.recovery,RULE.link)}:{...m,recovery:m.recovery+RULE.spent};}
function begin(e,k){const m=link(ask(t=>t.shape(k,S.D.moves[k]),S.D.moves[k])),b=beats(k,{[k]:m}),shape=Object.freeze({...m.shape,windup:b.hits[0],active:(m.again||0)+m.active/2,recovery:m.recovery});
 const a={id:'r4093:'+(++S.count),elapsed:0,angle:ask(t=>t.aim?.(),Math.atan2(player.y-.15-e.y,player.x-e.x)),committed:false,struckQuality:true,origin154:Object.freeze({x:e.x,y:e.y}),shape154:shape,castWindup150:b.hits[0]/* 막기 안내의 '지금'도 몸이 닿는 순간에 맞는다 */,r4093:Object.freeze({move:k,windup:m.windup,active:m.active,recovery:m.recovery,again:m.again||0})};
 e.attack=a;e.state='attack';e.stateAge=0;e.lastAttackKind='windup';e.meleeStageQuality='windup';S.atk={a,k,m,b,n:0,stepped:0};S.last=[k,...S.last].slice(0,2);stats.moves[k]++;}
/* 한 번 닿기 */
function strike(e,q){const a=e.attack,o={x:e.x,y:e.y},p={x:player.x,y:player.y-.15};a.origin154=Object.freeze(o);G(()=>{a.footprint154=meleeFootprint154(a);});e.lastAttackKind='melee';G(()=>window.__STORYWORLD_SOUND_SPACE_R4120__?.at?.(e));G(()=>sound(S.D.sound&&soundProfiles[S.D.sound]?.length?S.D.sound:'swMetal'));/* 뿌리 팔은 둔한 나무 소리(R4131). 없는 판에서는 예전 소리 */
 if(!(clearLine(o,player)&&attackContains3(a.shape154,o,a.angle,p,.25))){stats.misses++;/* 빗나간 큰 것은 땅을 친다: 그 자리에 닿는 빛(R4052) */if(S.D.slam.split(',').includes(q.k))G(()=>window.__STORYWORLD_STRIKE_LIGHT_R4052__.slam(e.x+Math.cos(a.angle)*1.7,e.y+Math.sin(a.angle)*1.7,q.k));return;}
 /* 엔진은 공격 번호 하나에 한 번만 맞힌다. 두 번 치기의 둘째도 제 번호로 묻는다 */const id=a.id;let r;a.id=id+':'+(q.n||0);try{r=hurt(e.damage*q.m.k*(S.D.force||1),e);}finally{a.id=id;}if(r==='parried'){stats.parried++;stagger(e);}else if(r!=='ignored'&&r!=='invulnerable'&&r!==false){stats.hits++;ask(t=>t.landed?.());}else stats.misses++;}
function stagger(e){const t=T();stats.staggers++;S.combo=0;ask(q=>q.parried());S.stagger=t+RULE.stagger;e.r4093={stagger:S.stagger,at:t};e.attack=null;S.atk=null;e.state='idle';e.meleeStageQuality='cooldown';S.rest=S.stagger+.25;const d=hyp(e,player)||1;
 G(()=>window.__STORYWORLD_BOSS3D_R1590__.shove(e,(e.x-player.x)/d,(e.y-player.y)/d,2,.12));G(()=>window.__STORYWORLD_BOSS3D_R1590__.act(e,'stagger',{hold:RULE.stagger}));}
function face(e,want,dt){const a=e.attack,d=turn(a.angle,want),s=ask(t=>t.turn,RULE.turn)*dt;a.angle+=Math.max(-s,Math.min(s,d));e.direction=facing(Math.cos(a.angle),Math.sin(a.angle));}
function advance(e,dt){const q=S.atk,a=e.attack,m=q.m;a.elapsed+=dt;e.state='attack';e.stateAge+=dt;const next=q.b.hits[q.n],left=next===undefined?9:next-a.elapsed;
 if(left>m.lock&&left<9&&(q.n===0||left<9))face(e,ask(t=>t.seek?.(),Math.atan2(player.y-.15-e.y,player.x-e.x)),dt);else e.direction=facing(Math.cos(a.angle),Math.sin(a.angle));
 /* 붙어 있으면 물러서며 힘을 모은다 */if(q.n===0&&a.elapsed<m.windup*.55&&hyp(e,player)<RULE.close&&T()-(S.fwd??-9)>=RULE.hold)backstep(e,hyp(e,player),dt);
 /* 닿기 직전 .16초에 한 발 내딛는다. 영웅에게 파고들지 않는다 */
 if(left<=.16&&left>-dt&&q.stepped<m.step*(q.n+1)){const room4=Math.max(0,hyp(e,player)-(m.near||1.5)),s=Math.min(m.step*dt/.16,m.step*(q.n+1)-q.stepped,room4);if(s>0){const x=e.x,y=e.y;moveActor(e,Math.cos(a.angle)*s,Math.sin(a.angle)*s,e.combatProfile?.bodyBlock?.r||.52);q.stepped+=s;/* R4431: '공격 중 제자리'(R1268)가 이 걸음만은 되돌리지 않게 */a.step4093={t:T(),x:e.x-x,y:e.y-y};}}
 if(left<=1e-6){q.n++;a.committed=true;a.landed4093=q.n;/* R2460 이 땅 울림·흙을 타격마다 낸다 */q.stepped=Math.max(q.stepped,m.step*q.n);if(q.k==='crush')G(()=>window.__STORYWORLD_BOSS_SCENES_R2951__.kit.jolt(e.x,e.y,1.1));/* R4522: 온몸으로 내려찍으면 방 안의 것이 모두 들썩인다 */strike(e,q);if(!e.attack)return;/* 두 번 치기의 둘째가 제 모양을 갖는 보스(R4100): 첫째가 닿은 뒤 바닥 표시도 그 모양으로 */if(q.n===1&&m.shape2){a.shape154=Object.freeze({...a.shape154,...m.shape2});G(()=>{a.footprint154=meleeFootprint154(a);});}}
 e.meleeStageQuality=a.elapsed<q.b.hits[0]?'windup':a.elapsed<q.b.end-m.recovery?'strike':'recovery';
 if(a.elapsed>=q.b.end){e.attack=null;S.ended=T();S.atk=null;e.state='idle';e.meleeStageQuality='cooldown';const R=RULE.rest,k=(RULE.after[S.stage]??1)*(S.stage>0&&S.D.stage==='bare'?.65:1)/* 장식이 메워 줄 틈이 없는 모드에서는 둘째 국면의 쉼이 더 짧다(R4482) */;ask(t=>t.struck?.(a.angle));S.rest=T()+(R[0]+(R[1]-R[0])*S.rnd())*k;if(S.combo>0)S.rest=T();S.rest=ask(t=>t.after(S.rest),S.rest);S.rootAt--;}}
function backstep(e,d,dt){S.back=T();const v=d>.05?{x:(e.x-player.x)/d,y:(e.y-player.y)/d}:{x:-.7,y:-.7},s=e.speed*RULE.back*dt,x=e.x,y=e.y;moveActor(e,v.x*s,v.y*s,e.combatProfile?.bodyBlock?.r||.52);e.moveDX=e.x-x;e.moveDY=e.y-y;e.moving=Math.hypot(e.moveDX,e.moveDY)>.001;}
/* 3D 몸은 큰 동작(변신·포효·꿇기)을 공격보다 먼저 끝까지 보여 준다. 그동안 시작한 공격은 예고도 치는 동작도 안 보인 채 맞았다(R4103) → 변신은 끝까지 기다리고, 나머지는 공격이 시작되면 자리를 비킨다. 그리지 않는 몸은 보지 않는다 */
const form=/^(form\d|intro)$/,bodyOf=e=>G(()=>{const B=window.__STORYWORLD_BOSS3D_R1590__,t=T();for(const k of[null,...Object.keys(B.kinds)]){const L=k===null?B.body?.(e):B.live(k);if(L?.big&&L.state==='ready'&&L.eid===String(e.id)&&Math.abs(t-L.lastT)<.25)return L;}return null;},null);
function yieldTo(e,t){const L=bodyOf(e),g=L?.big;if(!g){S.big=null;return false;}if(S.big!==g){S.big=g;S.bigTo=t+RULE.form;}if(form.test(g.clip)&&!g.soft&&t<S.bigTo&&!S.atk)return true;if(S.atk){g.soft=true;if(g.src===e.attack)g.src=null;}return false;}
function summon(e,t){if(S.D.stage==='bare')return false;/* 검은 뿌리의 차례: 물러서서 부르고, 끝나면 다시 붙는다 */
 {const L=S.D.stage!=='first'&&RULE.late[S.stage]||null;if((S.rootAt<=0||L&&t-S.propAt>L.soon)&&(!(S.combo>0)&&!ask(q=>q.busy?.(),false)/* 이어 치는 도중에는 끼어들지 않는다 */||L&&t-S.ended>RULE.idle/* 닿지 못하는 자리로 피한 영웅은 둘레의 장식이 찾아간다 */)){const R=L?.roots||RULE.roots,w=L?.room||RULE.rootRoom;S.rootAt=R[S.rnd()<.5?0:1];S.propAt=t;stats.roots++;
  /* 둘레의 장식을 이 싸움이 직접 부른다(R4480). 예전에는 자리만 비켜 주고 고유 스킬의 시계(R1346)가 맞아떨어지기를 기다려 거의 안 나왔다. 둘째 국면부터는 장식이 닿자마자 몸이 이어 친다 */
  if(S.D.stage!=='first'&&props(e,t)){/* R4522: 여럿이 함께 왔으면 그 몫만큼 몸으로 더 치고 나서 다시 부른다. 늦어도 부르는 시계는 마지막 것이 닿은 뒤부터 */if(G(()=>N0().kit.crew().length,1)>1){S.rootAt++;S.propAt=S.rest;}return true;}
  S.rootTo=t+w;e.r1640Quiet=Math.min(+e.r1640Quiet||0,t);S.rest=t+w;return true;}}return false;}
function think(e,dt){S.clock=(S.clock||0)+dt;const t=T(),d=hyp(e,player);e.moving=false;
 if(t<S.stagger){e.state='idle';return;}if(yieldTo(e,t)){e.state='idle';return;}if(e.r1640Open>t){e.attack=null;S.atk=null;S.rest=Math.max(S.rest,t+.3);return;}
 if(S.atk&&e.attack===S.atk.a){advance(e,dt);return;}S.atk=null;if(e.attack)e.attack=null;
 /* 둘레의 줄이 영웅을 묶었다(R4481): 끌려오는 영웅을 가장 빠른 동작으로 친다. 닿는 순간까지 묶여 있어 막거나 받아쳐야 한다 */{const b=G(()=>window.__STORYWORLD_BOSS_FURY_R4480__.bond(),null);if(b&&b.by===e&&b!==S.bond){S.bond=b;/* 토하고 홀쭉해진 동안(R4449)에는 묶인 영웅도 못 친다 */if(!ask(q=>q.hollow?.(),false)){const k=/* 차례가 정해진 보스(R4449)는 묶인 영웅도 제 차례의 동작으로 */ask(q=>q.bound?.(),null)||Object.keys(S.D.moves).sort((a,c)=>S.D.moves[a].windup-S.D.moves[c].windup)[0];S.combo=0;S.since=0;begin(e,k);b.to=Math.max(b.to,Math.min(t+RULE.bond,t+S.atk.b.hits[0]+.04));stats.bonds++;return;}}}
 if(S.stage>0&&summon(e,t))return; if(ask(q=>q.tick(dt),false))return;
 if(summon(e,t))return;
 const see=clearLine(e,player);if(t>=S.rest&&see&&!ask(q=>q.hollow?.(),false)){const k=ask(q=>q.pick?.(d),null)||choose(d,S.last,S.rnd(),S.D.moves);if(k){begin(e,k);return;}}
 if(!see||d>RULE.chase||d>RULE.near&&t-(S.back??-9)>=RULE.hold){S.fwd=t;moveAI3(e,{x:player.x,y:player.y},dt);}else if(d<RULE.close&&t-(S.fwd??-9)>=RULE.hold){/* 바짝 붙으면 한 발 물러서 거리를 되찾는다: 겹쳐 서면 누가 치는지 안 보인다 */backstep(e,d,dt);e.state=e.moving?'move':'idle';e.direction=facing(player.x-e.x,player.y-e.y);}
 else{e.state='idle';e.direction=facing(player.x-e.x,player.y-e.y);}}
/* 둘이 함께 보이게: 문지기 쪽으로 조금, 머리가 체력 줄에 닿지 않게 위로 조금. 확대는 건드리지 않는다. R2460 의 카메라가 싸우는 동안 묻는다 */
const cam=[0,0];function look(dt){const L=RULE.look;let x=0,y=0,tau=L.tau;if(S&&on&&S.e.hp>0&&G(()=>player.hp>0,false)){x=(S.e.x-player.x)*L.pair-L.up;y=(S.e.y-player.y)*L.pair-L.up;const n=Math.hypot(x,y);if(n>L.max){x*=L.max/n;y*=L.max/n;}const n1=G(()=>window.__STORYWORLD_GIMMICK_MUST_R2510__.notice(),null),V=S.D.look?.[n1?1:0]||(n1?L.note[S.D.stage]:null)||{room:L.room[S.D.stage],lift:L.lift,top:L.top},d=-(S.e.x-player.x+S.e.y-player.y)/2,o=Math.min(V.lift,d+(x+y)/2-V.room+(V.grow||0)*Math.min(.5,Math.max(0,d-.8)));if(o>0){x-=o;y-=o;const k=Math.hypot(x,y);if(k>V.top){x*=V.top/k;y*=V.top/k;}if(V.swift&&x+y<cam[0]+cam[1])tau=V.swift;}}const g=1-Math.exp(-Math.max(0,dt)/tau);cam[0]+=(x-cam[0])*g;cam[1]+=(y-cam[1])*g;return cam;}
/* R4452 국면을 건너뛰지 않게: 이야기 끝 보스가 몇 초 만에 쓰러져 둘째 국면의 새 공격을 못 봤다. 체력은 그대로 두고, 싸운 시간보다 훨씬 앞서 깎았을 때만 그만큼 얕게 베인다. 원래 이보다 오래 걸리는 싸움(하드 등)은 안 바뀐다 */
function pace(e){const q=RULE.pace[G(()=>room.difficultyR63,'normal')]??RULE.pace.normal,over=1-e.hp/Math.max(1,e.maxHp)-(RULE.burst+(1-RULE.burst)*(S.clock||0)/q[e.boss?0:1]);if(!(over>0))return 1;stats.paced++;return Math.max(.06,1-over*12);}
/* 지금이 빈틈인가 */
function opened(e){const t=T(),q=S?.atk;return !!(S&&(t<S.stagger||ask(z=>z.lazy?.(),false)||e.r1640Open>t||e.rest>0&&e.r2360Open>t||q&&e.attack===q.a&&q.n>=q.b.hits.length));}
/* 문지기를 누를 때마다 발밑에 뜨던 붉은 과녁(엔진 누르기 표시). 적이 하나뿐이라 필요 없고 환도의 몸을 덮는다. 땅을 누른 표시(크기 .62)는 남긴다 */
const owns=e=>!!(on&&S&&e&&e===S.e&&e.hp>0),clicked=f=>owns(S?.e)&&f.asset===G(()=>VFX.mark,0)&&+f.size===1&&hyp(f,S.e)<2.5;
const like=(w,b)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};
function install(){if(installed||typeof tickEnemies!=='function')return installed;installed=true;
 {const b=tickEnemies;tickEnemies=like(function(dt,...a){let s=null;try{s=scene();if(s)hush(s.e);else if(S&&(S.room!==G(()=>room,null)||!(S.e.hp>0)))S=null;}catch(e){fail(e);}
  if(!s||!s.free){if(S&&s&&s.mode!=='fight')ask(t=>t.leave());if(S&&S.atk&&s){S.atk=null;if(s.e.attack?.r4093)s.e.attack=null;}return b.call(this,dt,...a);}
  /* 문지기 한 명만 원래 머리를 재우고 이 파일이 움직인다 */const e=s.e,g=e.graceUntil,at=e.attack,x=e.x,y=e.y;e.graceUntil=T()+1;let r;try{r=b.call(this,dt,...a);}finally{e.graceUntil=g;if(e.attack!==at)e.attack=at;}
  try{e.phaseAge=0;asTarget(e,()=>think(e,dt));/* 치는 동안에도 틱마다(R4457) */ask(q=>q.every?.());}catch(q){fail(q);}return r;},b);}
 if(typeof hitEnemy==='function'){const b=hitEnemy;hitEnemy=like(function(e,v,...a){let k=1;try{if(S&&e===S.e&&S.D.stage!=='bare'&&v>0&&e.hp>0&&scene()){const o=opened(e);const Q=S.D.tough||RULE.tough;k=(o?1:RULE.shut)*(Q[G(()=>room.difficultyR63,'normal')]??Q.normal)*(e.r205Enraged&&S.D.rage||1);/* 보지 않는 쪽(R4448 시선): 빈틈이 아니어도 깊다 */const z=ask(t=>t.taken(v*k,o),null);if(z&&(!o||ask(t=>t.always,false)))k*=z;k*=pace(e);o?stats.deep++:stats.shallow++;}}catch(x){fail(x);}return b.call(this,e,v*k,...a);},b);}
 /* 가시 박힘은 .5초마다 체력 .1%쯤인데 큰 한 대와 똑같이 맞는 소리·흔들림·움찔이 나서, 정작 맞은 순간이 묻혔다. 체력은 그대로 깎는다 */
 if(typeof hurt==='function'){const b=hurt;hurt=like(function(v,src,...a){if(!(on&&S&&src?.r87ThornDot))return b.call(this,v,src,...a);const sh=G(()=>shake,0),snd=sound,p=G(()=>player,null),an=p?.hurtAnim,gd=p?.guard,pr=p?.parry;/* 가시는 받아치기로 세지 않는다: 누른 순간 겹치면 받아치기를 먹고 문지기가 공짜로 휘청였다. 막기는 그대로 둔다(끄면 막은 사람이 네 배 더 아프다) */if(p)p.parry=0;sound=function(k,...q){return k==='hurt'?undefined:snd.call(this,k,...q);};
  try{return b.call(this,v,src,...a);}finally{sound=snd;if(p&&p.hp>0){p.guard=gd;p.parry=pr;}G(()=>{shake=sh;});if(p&&p.hp>0)p.hurtAnim=an;}},b);}
 if(typeof drawEnemy==='function'){const b=drawEnemy;drawEnemy=like(function(e,...a){const C=S&&e===S.e&&on&&e.hp>0?G(()=>ctx.commands,null):null,n=C?.length||0,r=b.call(this,e,...a);if(C)try{tidy(C,n);}catch(x){fail(x);}return r;},b);}
 if(typeof drawEffect==='function'){const b=drawEffect;drawEffect=like(function(f,...a){if(S&&f?.type==='sigil'&&clicked(f))return;return b.call(this,f,...a);},b);}
 return true;}
const set=v=>{on=typeof v==='object'?v?.on!==false:!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on&&S){if(S.e.attack?.r4093)S.e.attack=null;S=null;}return on;};
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_BOSS_DUEL_R4093__=Object.freeze({revision:REV,pure,install,set,look,owns,clicked,/* 지금 싸움: 줄·동작·특성(R4617) */now:e=>S&&S.e===e?{key:S.key,moves:S.D.moves,trait:S.trait?.kind||null}:null,/* 악성 사념체의 고유 기술(R1462)이 묻는다(R4619): 지금 몸이 바쁜가(치는 중·이어 치는 중·휘청이는 중), 국면만큼 기술이 잦아지는 몫 */holds:e=>!!(on&&S&&S.e===e&&(S.atk||S.combo>0||T()<S.stagger)),haste:e=>on&&S&&S.e===e?RULE.grudge[S.stage]??1:1,/* 무한생존의 사몽 보스가 서는 줄 */standIn:e=>standIn(e)?.k||null,inspect:()=>({revision:REV,on,installed,key:S?.key||null,move:S?.atk?.k||null,open:S?opened(S.e):false,stagger:S?Math.max(0,S.stagger-T()):0,count:S?.count||0,last:S?[...S.last]:[],stats:{...stats,moves:{...stats.moves}},lastError})});
})();
