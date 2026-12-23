/* R1677 꿈의 악보 — 사몽·사몽역행·미카엘라 장의 전투 구역마다 적의 무리가 어떤 모양으로, 어디서, 어떤 박자로 오는지 적은 표(자료만, 동작 없음).
 * 사용자 2026-12-23 "모든서사에피소드에맞게 맵과 전투연출및 기믹도 알아서적용", "어느 지역을 가도 똑같은 몹 웨이브와 동일한 연출이 반복되지 않도록".
 *  · 예전에는 전투 구역 100여 곳이 모두 '영웅 둘레 아무 데서나 네 마리씩'이었다.
 *  · 값: [모양 form, 오는 쪽 from, 걸음 beat, 근거 why, 옵션]. why 는 정본(samong-text-r103) 그 에피소드 문장 그대로다 — 검사(qa/r1677)가 글자까지 대조한다.
 *      form  row 가로줄 · file 한 줄 · ring 둘레 · face 마주 선 두 줄 · stitch 지그재그 한 땀 · desks 책상 줄 · rank 행렬 · steps 층층이 · wedge 쐐기 · twin 나란한 두 줄 · cars 칸칸이 · rays 여섯 갈래 · spiral 휘감는 팔 · mix 번갈아
 *      from  front 갈 길 쪽 · back 등 뒤 · sides 좌우 번갈아 · gust 한쪽에서 몰아치다 바뀜 · turn 도는 쪽 · ahead 가려는 쪽 · all 사방
 *      beat  even 고르게 · march 발맞춤 · burst 몰아침 · freeze 멎었다 감 · turns 번갈아 · rise 차례로 일어섬 · gaze 보면 느려짐 · hush 가만히 있으면 느려짐 · rewind 되감김
 *  · episodes: 에피소드마다 처치 울림·타격 결·음량·카메라(story-tone-r1671 이 읽는다). 빛과 색은 이미 samong-mood-r123 이 에피소드마다 다르게 하므로 건드리지 않는다.
 *  · 마릿수·체력·피해·평균 나오는 빠르기는 여기 없다. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_DREAM_SCORE_R1677__)return;
const REV='R1677-dream-score-1',Z=(form,from,beat,why,opt)=>Object.freeze({form,from,beat,why,opt:Object.freeze(opt||{})});
/* 에피소드 → [바탕(광장 666·정화의 코어·호위에 쓴다), 결]. 결: space 처치 울림(story-tone SPACE 이름), hit 타격 결(1 안팎), music·cam 고조와 문 앞 */
const E=(name,base,space,hit,music,cam)=>Object.freeze({name,base,feel:Object.freeze({space,hit:Object.freeze({stop:hit[0],push:hit[1],shake:hit[2],fade:hit[3]}),music:Object.freeze({rally:music[0],calm:music[1]}),cam:Object.freeze({rally:cam,door:1.03})})});
const episodes=Object.freeze({
 P:E('뿌리와 여섯 물건',Z('spiral','turn','even','내벽에 기생하던 검은 잔영들이 떼를 지어 쏟아져 나왔다.'),'moon',[1.06,.95,.96,.92],[1.08,.6],.97),
 'S-01':E('꿰맨 장미의 집',Z('stitch','sides','burst','곧장 그 앞으로 걸어가 바늘과 실로 꽃잎을 꿰매 버리곤 하였다.'),'sins',[1.1,.86,.88,.88],[1.06,.5],.97),
 'S-02':E('밤의 출석부',Z('desks','front','march','교실 안에 놓인 나무 책상은 모두 서른 개였고'),'ward',[1.02,.94,.9,1],[1.06,.5],.97),
 'S-03':E('흑과 백',Z('face','front','turns','대련장 바닥에는 부서진 인간들이 겹겹이 쌓여 가고 있었다.'),'castle',[1.15,1.12,1.12,1.06],[1.12,.58],.955),
 'S-04':E('감정의 탑',Z('steps','front','rise','엘리베이터가 쇳소리를 내며 위층을 향해 기어오르기 시작하였다.'),'control',[1.02,.92,.95,1.02],[1.1,.55],.965),
 'S-05':E('경성의 밤',Z('rank','front','march','홀 중앙에 자리 잡은 일본군 장교들이 군화를 구르며'),'moon',[1.06,1,.94,.9],[1.06,.5],.965),
 'S-06':E('디스토피아',Z('wedge','front','freeze','상공의 드론 열두 기는 내 신경 신호에 즉각 반응하여 일사불란하게 편대를 갖추고'),'control',[.9,1.06,1.1,1.14],[1.14,.55],.955),
 'S-07':E('내 얼굴을 쓴 자',Z('wedge','ahead','gaze','마치 탈출할 정답의 길을 전부 꿰뚫고 있는 구원자처럼 한발 앞서 등 돌리며 걸어가던 나의 얼굴.'),'sins',[1.08,.9,.92,.88],[1.08,.5],.965),
 RA:E('여섯 사람과 해바라기',Z('spiral','sides','burst','기괴하게 일그러진 노란 별들이 소용돌이치며 스스로 회전하고 있었다.'),'blue',[1,.92,.88,.88],[1.06,.52],.97),
 RB:E('두 개의 의자',Z('rank','front','freeze','행군해 들어온 군단들은 대합실 한가운데의 두 빈 의자 앞에서 우뚝 걸음을 멈춰섰다.'),'castle',[1.12,.96,1.06,1.02],[1.12,.55],.96),
 RC:E('청색재판과 금박',Z('steps','front','freeze','갈라진 시공간의 틈새로 시꺼먼 판결문 다발이 폭포수처럼 쏟아져 나왔다.'),'castle',[1.14,.92,1.04,.96],[1.1,.55],.96),
 RD:E('불면병동과 수업',Z('row','gust','burst','그 벌로 바로 옆집의 천장 서까래가 굉음을 내며 무너져 내렸다.'),'blue',[1.04,1.04,1.02,.92],[1.1,.52],.96),
 RE:E('백색 사수의 승강장',Z('cars','sides','even','뒤따르던 객차들을 양옆으로 흉측하게 탈선시켜 밀어내 버렸다.'),'control',[.92,1.1,1.12,1.1],[1.12,.52],.955),
 RF:E('선생님의 빈 얼굴',Z('row','front','burst','파도처럼 밀려드는 다음번의 종이 형상들을 칼날로 받아 냈다.'),'ward',[.94,.88,.86,.86],[1.08,.5],.965),
 RG:E('여백의 전쟁',Z('spiral','turn','march','일식처럼 시꺼먼 태양 아래에서는 장미의 집 건물들이 톱니바퀴처럼 맞물려 기괴하게 회전하였다.'),'cult',[1.06,1.02,1.08,.96],[1.14,.55],.955),
 M:E('돌아갈 사람을 위하여',Z('rays','all','hush','저 사방의 모든 문들이 오직 미카엘라 한 사람의 손끝에 생명줄처럼 매달려 있었다.'),'rest',[1.08,.86,.86,.86],[1.04,.5],.975)});
/* 구역(samong-zones-r115 의 id 에서 앞의 sz115- 를 뺀 것) → 그 구역만의 모양 */
const zones=Object.freeze({
 'P-2':Z('spiral','turn','rise','나는 코어 바닥 아래로 깊숙이 뻗어 내려간 뿌리들 중 가장 굵은 줄기를 짚었다.'),
 'P-4':Z('row','front','rise','긴 미로가 끝나는 마지막 계단 위에 여섯 가지 물건이 나란히 놓여 있었다.',{n:6}),
 'S01-2':Z('stitch','sides','turns','얼굴 없는 정원사는 가위를 덜그럭거리며 다음 꽃 앞으로 옮겨 가고 있었다.'),
 'S01-3':Z('face','front','freeze','거실의 긴 식탁 양쪽에는 마을 주민들이 마주 앉아 있었다.'),
 'S02-3':Z('desks','front','gaze','사진 속의 다른 서른 명이 한꺼번에 내 쪽으로 고개를 휙 돌렸다.'),
 'S02-4':Z('row','sides','turns','복도 건너편 교실들에서 일제히 분필 긁는 소리가 소름 끼치게 울려 퍼졌다.'),
 'S02-5':Z('row','back','march','끝없이 반복되는 하얀 분필 글씨가 칠판 테두리를 벗어나 벽면으로 불어나더니'),
 'S02-6':Z('row','front','turns','나는 건반 덮개 아래에서 꼬깃꼬깃 접힌 쪽지들을 찾아내 펼쳤다.'),
 'S02-7':Z('file','sides','hush','반쯤 열려 있는 보건실 문틈이 눈에 들어왔다.'),
 'S03-2':Z('ring','all','turns','입문 시험장에는 스무 해의 나이를 넘긴 도전자들이 짐승처럼 모여들었다.'),
 'S03-3':Z('wedge','ahead','burst','심판의 손이 허공을 가르는 순간, 재인이 서 있던 공간이 통째로 비어 버렸다.'),
 'S03-4':Z('ring','all','freeze','나는 완벽하게 정지한 세계의 사물들 사이를 홀로 걸어 들어갔다.'),
 'S03-5':Z('file','turn','rise','어둠 속 사방에서 터져 나오던 단말마의 비명들이 하나둘 차례로 멎어 갔다.'),
 'S04-2':Z('steps','sides','rise','강철 문이 열리자 나도 모르게 먼저 한 발을 들여놓았다가, 이내 멈춰 서서 뒤를 돌아보았다.'),
 'S04-3':Z('desks','sides','freeze','이제는 산 자들을 영원히 식탁에 묶어 두는 족쇄로 변질되어 있었다.'),
 'S04-4':Z('ring','all','hush','살려 달라고 절규하는 사람들의 목소리가 겹겹이 들려오는 듯하였다.'),
 'S04-6':Z('face','front','gaze','5층의 회랑 벽면에는 이곳을 지나는 우리들의 초상화가 기괴한 필치로 그려져 있었다.'),
 'S04-7':Z('row','back','hush','그의 등 뒤를 따르는 복도 바닥이 더욱 맹렬한 속도로 붕괴하며 심연으로 무너져 내렸다.'),
 'S04-9':Z('wedge','ahead','march','우리가 앞으로 겪게 될 모든 파멸과 실패의 미래를 오차 없이 연산해 두고 있었다.'),
 'S04-10':Z('ring','all','burst','어두운 객석 사방에서 기괴할 정도로 우렁찬 박수갈채가 쏟아져 나왔다.'),
 'S04-13':Z('row','turn','burst','오직 그 떨리는 신호가 울려오는 방향을 따라 어둠 속을 더듬어 움직이고 있었다.'),
 'S05-2':Z('rank','sides','march','나는 말없이 몸을 틀어 군복의 계급장이 불빛에 번뜩이도록 내보였다.'),
 'S05-3':Z('twin','front','march','종이 위에 그어진 시꺼먼 먹줄들은 여전히 한 치의 오차도 없이 똑같은 어둠을 가리키고 있었다.'),
 'S05-5':Z('row','turn','even','이제 동서남북 중 어느 방향부터 수색해야 할지조차 결정할 수 없었다.'),
 'S06-1':Z('row','front','freeze','자욱한 회색 분진의 장막을 가르며 여섯 기의 침공군이 모습을 드러냈다.',{n:6}),
 'S06-3':Z('wedge','front','even','지상의 마지막 방어벽을 정면으로 돌파하고 있었다.'),
 'S06-6':Z('face','front','even','이질적인 두 개의 고성능 AI가 내 생체 신경계를 매개체로 삼아 하나로 결합하는 순간'),
 'S06-7':Z('row','ahead','freeze','내 의지를 정면으로 가로막았다.'),
 'S06-8':Z('desks','front','freeze','수만 기의 생체병기들에게 일제히 복종 명령을 내렸다.'),
 'S06-9':Z('steps','front','march','노획한 무인 장갑차 네 대를 방패처럼 앞세워 바리케이드의 숨통을 조여 들어갔다.'),
 'S06-10':Z('wedge','turn','gaze','정찰 드론 한 대가 기괴한 각도로 방향을 틀어 내 쪽을 비추는 것을 보고'),
 'S06-11':Z('ring','all','rise','지난번의 격렬한 전투 중에도 끝내 열리지 않았던 육중한 원형 격벽 문이 존재하였다.'),
 'S06-12':Z('file','back','march','저 집요한 기계의 추격을 영원히 따돌릴 수 있다는 보장은 없었다.'),
 'S06-13':Z('twin','sides','rewind','똑같은 시대의 하늘 아래에 ‘두 개의 육신’으로 동시에 존재하게 된다.'),
 'S06-14':Z('file','front','freeze','반사적으로 두 팔을 뻗어 끌어안으려다가, 허공에서 화석처럼 손을 멈췄다.'),
 'S06-16':Z('ring','all','rewind','두 번째로 똑같은 사흘 전의 과거에 도착했을 때'),
 'S06-17':Z('steps','front','hush','그 누구도 함부로 지상 해치를 열지 않았다.'),
 'S06-18':Z('wedge','gust','march','저 멀리 능선 너머의 눈보라 속에서 기계들의 시뻘건 열원 신호가 일제히 움직였다.'),
 'S06-19':Z('ring','all','march','실상은 ‘감금’한 것이나 다름없었다.'),
 'S06-21':Z('face','sides','freeze','이동 프로토콜의 서명과 토씨 하나 틀리지 않고 완벽하게 일치하였다.'),
 'S06-22':Z('file','sides','even','좁은 다세대 주택 복도의 낡고 해진 노란 장판이었다.'),
 'RA-3':Z('file','turn','hush','누군가 문을 쾅 닫고 나간 뒤 구두 발소리가 복도 끝으로 아득히 멀어지는 공간이었다.'),
 'RA-4':Z('desks','front','hush','병원에서나 볼 법한 철제 환자용 침대들이 무덤의 비석처럼 끝도 없이 길게 늘어서 있었다.'),
 'RA-5':Z('spiral','turn','turns','창 안쪽의 거대한 별 하나가 톱니바퀴처럼 한 바퀴 돌아가자'),
 'RB-2':Z('rank','front','gaze','기괴한 모터 소리를 내며 일제히 고개를 꺾어 내 쪽을 바라보았다.'),
 'RB-3':Z('twin','front','hush','주인을 잃은 두 개의 의자는 여전히 지하철 대합실 한복판에 그대로 남아 있었다.'),
 'RB-4':Z('face','front','rewind','붉은 리본 끈이 그의 상체를 의자와 한 몸으로 묶어 뒤로 강하게 당겨 버렸다.'),
 'RB-5':Z('row','sides','even','방화문 너머의 시공간이 멋대로 뒤바뀌어 구조할 표적을 시야에서 놓치고 말았다.'),
 'RC-1':Z('row','turn','march','육면체 공간이 종이상자처럼 여섯 방향으로 기괴하게 접혔다.',{step:60}),
 'RC-4':Z('spiral','turn','hush','어둠을 밝히는 화려한 크리스털 샹들리에가 비정상적으로 늘어나고 있었다.'),
 'RC-5':Z('rank','sides','freeze','종잇장처럼 납작해진 사람들의 형상이 마네킹처럼 줄지어 서 있었다.'),
 'RD-3':Z('row','gust','even','가옥의 외벽 전체가 시꺼먼 늪물 쪽으로 위태롭게 기울기 시작하였다.'),
 'RD-4':Z('file','front','march','복도 바깥에서 이쪽으로 다가오는 선생님의 무거운 구두 발소리가 또렷하게 들려왔다.'),
 'RD-5':Z('row','ahead','burst','문틀 위에 매달려 있던 가학적인 장치들이 약속이나 한 듯 일제히 발작하며 쇳소리를 냈다.'),
 'RD-6':Z('ring','all','even','식탁에 앉은 주민들의 입꼬리가 실에 매달린 듯 일제히 기괴하게 찢어지며 올라갔다.'),
 'RD-7':Z('rays','turn','rise','대악마 발록의 일곱 기둥이 시꺼멓게 솟구쳐 올랐다.',{n:7}),
 'RE-1':Z('cars','front','even','기괴하게도 찌그러진 객차 한 칸 한 칸마다 전혀 다른 시대의 장소들이 통째로 구겨 넣어진 채 실려 있었다.'),
 'RE-2':Z('wedge','ahead','freeze','주변의 엄폐물 좌표들에 붉은 조준선이 한발 앞서 깔려 있었다.'),
 'RF-2':Z('face','front','burst','분노한 스토리텔러의 거대한 책등 갑옷이 양옆으로 쩍 벌어지며'),
 'RG-1':Z('mix','turn','even','무너진 벽 너머의 바깥 공간조차 또 다른 시대의 칠흑 같은 밤으로 겹겹이 가로막혀 있었다.'),
 'RG-5':Z('file','turn','burst','불안감에 못 이겨 끊어진 검은 전선 줄기를 제 손으로 다시 움켜쥐고 있었다.'),
 'RG-6':Z('twin','front','burst','나는 칼자루로 육중한 나무문을 짧게 두 번 두드렸다.'),
 'RG-8':Z('twin','front','even','눈보라 속을 걸어간 뚜렷한 발자국 두 줄기가 나란히 찍혀 있었다.'),
 'RG-10':Z('rays','all','even','좁은 오솔길 여섯 갈래가, 정원의 잘린 나무 밑동 앞으로 조용히 모여들고 있었다.'),
 'RG-11':Z('ring','all','gaze','사방에 걸린 그 어느 액자의 틀 안에도 사람의 온전한 ‘얼굴’은 들어 있지 않았다.'),
 'M-4':Z('row','gust','hush','오른쪽 창가로는 나른하고 따뜻한 오후의 햇살이 비스듬히 스며들고 있었다.')});
/* 길 위의 장치(map-node-r1674 가 놓는다): 그 장면 속 물건 하나. [쓰기 전 그림, 쓴 뒤 그림, 이름, 할 일, 일어나는 일, 화면 키, 근거]
 *  hold 곁의 무리가 3.5초 멎음 · lure 가까운 무리가 8초 동안 그쪽으로 몰림. 보스가 서는 구역(보스 기믹 R1640)에는 두지 않는다. */
const N=(before,after,name,act,effect,h,why)=>Object.freeze({art:before,before:'assets/'+before+'.webp',after:'assets/'+(after.includes('/')?after:'r1677/'+after)+'.webp',name,act,effect,h,why});
const nodes=Object.freeze({
 'S01-2':N('r1020/x1020-wheel-n','wheel-cut','물레','실 끊기','hold',104,'곧장 그 앞으로 걸어가 바늘과 실로 꽃잎을 꿰매 버리곤 하였다.'),
 'S03-2':N('r1677/memorial-notice','memorial-torn','시험 공고','공고문 찢기','lure',120,'그러나 이 거대한 살육의 장이 내건 조건은 단 하나였다.'),
 'S03-3':N('r129/props/clock-k1','r129/props/clock-k4','시계','시간 늘이기','hold',84,'찰나의 가속으로 이동과 이동 사이의 시간을 우격다짐으로 압축해 지워 버린 것이다.'),
 'S03-5':N('r1677/lamp','lamp-out','가로등','가로등 두드리기','lure',150,'어둠 속 사방에서 터져 나오던 단말마의 비명들이 하나둘 차례로 멎어 갔다.'),
 'S04-3':N('r106/drive/mannequin-eating-1','diner-down','식탁의 마네킹','의자 넘어뜨리기','hold',82,'이제는 산 자들을 영원히 식탁에 묶어 두는 족쇄로 변질되어 있었다.'),
 'S04-7':N('r1677/monitor-alarm','monitor-flat','심박 모니터','경보 끄기','hold',92,'성호는 단 일 초라도 걸음을 멈추면 즉사할 것이라는 강박에 사로잡혀'),
 'S04-10':N('r129/props/vase','vase-empty','장례의 꽃','꽃 거두기','hold',74,'아직 도래하지도 않은 동료들의 장례식 곡소리를 환청으로 들으며 귀를 막고 있었다.'),
 'S04-13':N('r1677/shrine','shrine-out','감정을 태우는 불','불 끄기','hold',132,'인간이 품은 가장 소중한 감정과 기억을 땔감 삼아 타오르고 있었다.'),
 'S05-2':N('r1206/props/lantern','lantern-out','거리의 등','등불 끄기','hold',112,'나는 말없이 몸을 틀어 군복의 계급장이 불빛에 번뜩이도록 내보였다.'),
 'S05-5':N('r1020/x1020-clock-n','clock-stopped','벽시계','시계 멈추기','hold',122,'벽시계의 바늘이 얼마나 돌아갔는지는 굳이 확인하지 않았다.'),
 'S06-1':N('r1677/market','market-down','상가','기둥 무너뜨리기','lure',138,'나는 반쯤 무너져 내린 상가 기둥의 그늘 뒤로 바짝 등줄기를 밀착시키고'),
 'S06-8':N('r129/props/pylon','pylon-cut','통신 중계기','중계기 끊기','hold',150,'인간 지휘소와 독립 통신 중계기를 물리적으로 철저히 박살 내어 버렸다.'),
 'S06-9':N('r1677/barricade','barricade-out','바리케이드','경고등 끄기','hold',118,'폐차들로 엉성한 바리케이드를 쌓아 올리고 필사적으로 버티고 있었다.'),
 'S06-12':N('r1677/wall','wall-down','통로 벽','통로 무너뜨리기','hold',128,'최심부 시설 바깥의 위쪽 통로에서 육중한 폭발음이 울리며 천장의 먼지가 쏟아져 내렸다.'),
 'S06-19':N('r1677/beacon-lock','beacon-open','벙커 잠금장치','잠금 풀기','hold',92,'안에서 밖으로 문을 열 수 있는 해제 권한을 주지 않았으니'),
 'RB-2':N('r1677/gate','gate-barred','성문','빗장 지르기','hold',140,'중세 성채의 거대한 성문이 끼익 소리를 내며 열리고 있었다.'),
 'RB-4':N('r1206/props/spool','spool-cut','붉은 끈','붉은 끈 끊기','hold',70,'어둠 속에서 뻗어 나온 ‘봉합부인’의 붉은 리본 끈이'),
 'RC-1':N('r1677/chain-bound','link-cut','사슬 기둥','사슬 베기','hold',118,'백태강의 ‘사몽’이 빚어낸 검은 사슬에 묶여 정지해 있던'),
 'RC-5':N('r1206/props/goldpillar','gold-cut','금기둥','금기둥 베기','hold',122,'탐욕의 마신 ‘맘몬’의 거대한 황금 금고 문이'),
 'RD-3':N('r106/drive/lotus','lotus-cut','수련','수련 베기','hold',88,'거대한 수련 꽃봉오리들이 일제히 폭탄처럼 벌어지며'),
 'RD-5':N('r126/props/locker','locker-dent','사물함','사물함 두드리기','lure',112,'문틀 위에 매달려 있던 가학적인 장치들이 약속이나 한 듯 일제히 발작하며 쇳소리를 냈다.'),
 'RE-1':N('r1677/rail','rail-red','선로 신호기','신호 바꾸기','hold',140,'녹슨 철로를 쇳덩이로 사정없이 긁어 대는 듯한 굉음이'),
 'RE-2':N('world-r80/r80-035','r1674/turret-asleep','기관포탑','포탑 재우기','hold',108,'탈선한 객차 지붕 위에 달려 있던 무인 기관포탑들이 일제히 축을 돌려 나를 겨누었다.'),
 'RF-2':N('r106/drive/care-record','record-named','이름 적는 책','이름 적기','hold',50,'이름의 맨 마지막 글자 칸만은 모두 하얗게 비어 있었다.'),
 'RG-1':N('r1206/props/gear','gear-wedged','톱니바퀴','톱니 멈추기','hold',88,'거대한 톱니와 톱니 사이에 쐐기처럼 걸렸고')});
/* 구역 id(sz115-… 자기 표 → 없으면 에피소드 바탕) */
const chapterOf=id=>{const m=/^sz(?:115|162|173)-(S-?0\d|R[A-G]|P|M)/.exec(String(id||''));return m?m[1].replace(/^S-?0/,'S-0'):null;};
const zoneOf=id=>{const c=chapterOf(id);if(!c||!episodes[c])return null;return zones[String(id).replace(/^sz115-/,'')]||episodes[c].base;};
const nodeOf=id=>nodes[String(id||'').replace(/^sz115-/,'')]||null;
// ── 마지막 꿈 ── 제8부 몽령경(cult04)의 꿈 층: 시련 여섯 → 교주의 지배 연결 여섯 → 거울의 제단에서 깨어나는 페르소나(히든 결전).
//  에필로그는 진료기록과 글만 나오고 싸움이 없어 표가 없다. 보스의 기믹·그림은 보스전 쪽(R1640)이 맡고, 여기는 빛·소리·타격 결만 정한다.
const hold=o=>{for(const v of Object.values(o))if(v&&typeof v==='object')hold(v);return Object.freeze(o);};
const finale=hold({
 /* 시련 여섯: 지나온 부의 보스가 한꺼번에 선다. 새벽빛 없는 바랜 방 */
 trial:{id:'finale:trial',space:'sins',tone:{edge:[30,24,34],key:[232,222,206],air:[70,62,74],filter:' saturate(.84) contrast(1.08)'},pulse:{kind:'candle',period:3.4},hit:{stop:1.06,push:.96,shake:1.06,fade:.92},cam:{rally:.95,door:1.03},music:{rally:1.1,calm:.6}},
 /* 지배 연결: 신경선 여섯 갈래가 한 심장으로 뛴다 */
 bond:{id:'finale:bond',space:'cult',tone:{edge:[34,4,58],key:[230,186,250],air:[92,40,116],filter:' hue-rotate(-20deg) saturate(.96) contrast(1.1)'},pulse:{kind:'heart',period:1.15},hit:{stop:1.08,push:.9,shake:1.1,fade:.94},cam:{rally:.955,door:1.04},music:{rally:1.13,calm:.5}},
 /* 히든 결전: 거울의 이쪽과 저쪽. 왼쪽은 식은 은빛, 오른쪽은 욕망의 붉은빛 */
 mirror:{id:'finale:mirror',space:'mirror',tone:{vig:.92,edge:[26,42,84],edge2:[116,10,34],key:[222,226,240],air:[64,58,76],filter:' saturate(.78) contrast(1.12)'},pulse:{kind:'heart',period:2.3},hit:{stop:1.14,push:.86,shake:.92,fade:.86},cam:{rally:.96,door:1.05},music:{rally:1.06,calm:.45}}});
const finaleOf=r=>{if(!r||typeof r!=='object')return null;const s=r.encounterStage,a=s==='active'?r.activeEncounter:null,p=r.persona?.phase;
 if(p==='ready'||p==='fight'||p==='complete'||s==='personaReady'||a==='persona')return finale.mirror;return s==='cosmicReady'||s==='bossReady'||a==='cosmic'||a==='finalBoss'||a==='boss'?finale.bond:finale.trial;};
window.__STORYWORLD_DREAM_SCORE_R1677__=Object.freeze({revision:REV,episodes,zones,nodes,finale,chapterOf,zoneOf,nodeOf,finaleOf});
})();
