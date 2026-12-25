/* R1670 지역 악보 — 본편 1~8부의 부·맵·구간마다 전투가 어떻게 달라지는지 적은 표(자료만, 동작 없음).
 * 사용자 2026-12-23 "서사(1~8부·쉼터·에필로그·히든 결전)에 맞춘 전투 연출과 전투 메커니즘의 완성 … 서사별·맵별·구간별로 플레이어가 체감하는 확실한 차별점",
 *               "기믹등은길찾기 화살표로방향성은알수있고 단순하게".
 *  · parts: 부마다 빛(가장자리·횃불·공기), 빛의 박자, 타격 결, 카메라 숨, 음량 곡선. 화풍(수묵)·그림·수치는 그대로다(R1058 결정).
 *  · zones: 지역마다 적이 어디서(from)·언제(beat)·어떤 차례로(order) 다가오는가 + 부술 장치(node) 하나. 세 값의 짝이 지역마다 다르다.
 *    why 는 정본(story-canon-r106-data) 그 지역 문장 그대로다 — 검사(qa/r1670)가 글자까지 대조한다. 지어낸 문장을 넣지 않는다.
 *  · 읽는 쪽: story-tone-r1671(빛·음량·카메라), press-pattern-r1672(다가오는 법), map-node-r1674(장치). 체력·피해·쿨다운·평균 걸음 속도는 여기 없다.
 *  · 맘몬의 금고(ep1b06)는 사용자 2026-12-24 "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘" 로 R1683 에서 들어왔다. 표에 없는 지역은 모든 값이 예전 그대로다. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_REGION_SCORE_R1670__)return;
const REV='R1670-region-score-1';
/* 부 → 빛과 결. edge 가장자리, key 영웅 둘레 불빛, air 공기(soft-light). 색은 [r,g,b]. pulse 빛의 박자, hit 타격 결(기본 1 = 예전 값, .85~1.15 안). */
const P=(id,name,mood,tone,pulse,hit,cam,music)=>Object.freeze({id,name,mood,tone:Object.freeze(tone),pulse:Object.freeze(pulse),hit:Object.freeze(hit),cam:Object.freeze(cam),music:Object.freeze(music)});
const parts=Object.freeze({
 guard:P('guard','제1부 마지막 수호자 EGO','쫓기는 수호자의 분노',{edge:[60,8,6],key:[255,150,70],air:[130,40,20],filter:null},{kind:'fire',period:.7},{stop:1.12,push:.95,shake:1.1,fade:1},{rally:.96,door:1.03},{rally:1.12,calm:.62}),
 ward:P('ward','제1부 의목사 A','굳은 몸과 떨리는 손',{edge:[10,40,34],key:[214,240,214],air:[70,96,78],filter:' sepia(.03) hue-rotate(6deg) saturate(.82) contrast(1.08)'},{kind:'tube',period:3.6},{stop:1.15,push:.86,shake:.92,fade:.9},{rally:.97,door:1.05},{rally:1.08,calm:.55}),
 sins:P('sins','제2부 일곱 개의 귀','죄의 집이 거는 유혹',{edge:[52,6,34],key:[255,188,150],air:[128,44,66],filter:' sepia(.04) hue-rotate(-16deg) saturate(1.04) contrast(1.08)'},{kind:'candle',period:2.6},{stop:1.05,push:.9,shake:.95,fade:.86},{rally:.965,door:1.04},{rally:1.1,calm:.6}),
 control:P('control','제3부 통제자의 열일곱 단계','되감기는 강철',{edge:[14,16,30],key:[214,226,255],air:[86,92,112],filter:' hue-rotate(8deg) saturate(.78) contrast(1.12)'},{kind:'step',period:1.6},{stop:.88,push:.88,shake:.9,fade:1.15},{rally:.955,door:1.03},{rally:1.1,calm:.55}),
 moon:P('moon','제4부 환도 자아와 융합몽세','공명을 따라 걷는 밤',{edge:[18,16,46],key:[206,218,250],air:[58,60,104],filter:' saturate(.9) contrast(1.08)'},{kind:'wave',period:4.2},{stop:.95,push:1.14,shake:.88,fade:.9},{rally:.96,door:1.03},{rally:1.08,calm:.6}),
 sand:P('sand','제5부 카이로노미콘','시간을 거두는 모래',{edge:[62,36,6],key:[255,214,130],air:[172,112,38],filter:' sepia(.2) hue-rotate(-4deg) saturate(1.02) contrast(1.08)'},{kind:'clock',period:1},{stop:1.08,push:.94,shake:.92,fade:1.1},{rally:.96,door:1.03},{rally:1.08,calm:.58}),
 castle:P('castle','제6부 두 사람의 성','서로 다른 두 하늘',{edge:[14,26,58],edge2:[66,30,10],key:[240,230,214],air:[92,88,92],filter:' saturate(.94) contrast(1.1)'},{kind:'twosky',period:6},{stop:1.12,push:.88,shake:1.14,fade:1},{rally:.95,door:1.03},{rally:1.12,calm:.6}),
 blue:P('blue','제7부 파란불 아래의 사람들','젖은 도로의 파란불',{edge:[2,34,40],key:[140,230,222],air:[30,96,98],filter:' hue-rotate(4deg) saturate(.88) contrast(1.1)'},{kind:'signal',period:8},{stop:.94,push:1.15,shake:.9,fade:.88},{rally:.965,door:1.04},{rally:1.06,calm:.5}),
 cult:P('cult','제8부 사이비 합일몽세','하나로 뛰는 심장',{edge:[28,6,52],key:[226,192,250],air:[82,42,112],filter:' hue-rotate(-18deg) saturate(.92) contrast(1.1)'},{kind:'heart',period:1.25},{stop:1.04,push:.92,shake:1.08,fade:.94},{rally:.955,door:1.04},{rally:1.12,calm:.55}),
 rest:P('rest','쉼터','숨을 고르는 등불',{edge:[36,24,18],key:[255,206,140],air:[116,88,70],filter:null,vig:.6},{kind:'candle',period:4},{stop:1,push:1,shake:1,fade:1},{rally:1,door:1},{rally:1,calm:1})});
/* 지역 → [부, from, beat, order, why, 장치, 옵션]. 옵션: on·off(초) turn(초) gap(초) near(칸).
 *  장치 = [그림(assets/ 아래, 확장자 없이 — 그 지역에 이미 놓인 조형물), 이름, 할 일(나침반 글), 효과]. 효과 hold 멎음 · lure 꾐 · calm 압박 풀림.
 *  곁일(R840)이 이미 있는 지역·R78 이 맡지 않는 지역(hando01~03·kair02·kair03·last301·cult04)은 null. */
const Z=(part,from,beat,order,why,node,opt)=>Object.freeze({part,from,beat,order,why,node:node?Object.freeze({art:node[0],name:node[1],act:node[2],effect:node[3]}):null,opt:Object.freeze(opt||{})});
const zones=Object.freeze({
 dist00:Z('guard','ring','gaze','all','그래서 나는 다가오는 뿌리들을 향해 검을 들었다.',['r138/props/root','굵은 뿌리','굵은 뿌리 베기','calm'],{}),
 dist01:Z('guard','ring','burst','all','천장에 매달린 뼈들이 부딪치는 소리 사이로 누군가 내 이름을 부른 것 같았다.',['r138/props/bones','매달린 뼈','뼈 울리기','lure'],{on:1.5,off:.9}),
 dist02:Z('guard','rear','turns','all','이내 물밑에서 올라온 손들이 내 발목을 붙잡았다.',['r1674/water-hands','물밑 손','손 떼어 내기','calm'],{on:2.6}),
 dist03:Z('guard','pincer','flow','all','생각없이 달려들면 양옆에서 둘러싸일 것 같았다.',['r105/props/dist03-chain','재에 묻힌 사슬','사슬 걷어 내기','hold'],{}),
 dist04:Z('guard','near','rise','all','그렇게 다시 죽었던 몸들이 하나씩 다시 일어나고 있었다.',['world-r80/r80-017','들썩이는 관','관 닫기','hold'],{gap:.55}),
 dist05:Z('guard','front','march','all','소환진 쪽으로 들어갈수록 기둥에서 나오는 빛이 짙어졌다.',['world-r80/r80-018','불씨 남은 기둥','불씨 끄기','hold'],{on:2.4,off:.8}),
 dist06:Z('guard','swirl','flow','all','하늘 한가운데 검은 소용돌이가 생기더니 돌벽과 시체, 무기와 기둥을 한꺼번에 집어삼키기 시작했다.',['world-r80/r80-020','갈라진 소환진','소환진 부수기','calm'],{turn:9}),
 ep1a08:Z('ward','near','turns','all','그러고는 같은 복도가 번갈아 다른 장소로 보이곤 하였다.',null,{on:2}),
 ep1a09:Z('ward','rear','gaze','all','손끝이 떨리고 혀가 말랐다.',null,{}),
 ep1a09b:Z('ward','late','flow','all','전투가 펼쳐졌고 동료들이 적을 막는 동안 나는 봉인이 있는 곳으로 홀로 달려갔다.',['world-r80/r80-072','봉인함','봉인 열기','hold'],{}),
 ep1a10:Z('ward','near','burst','all','바닥에 흩어진 주사기들이 달빛을 반사했고, 벽에는 내가 약을 끊지 못하면서 되풀이하던 말들이 적혀 있었다.',null,{on:1.8,off:1}),
 ep1a11:Z('ward','ring','rise','all','그러자 병원 창문에 하나씩 불이 켜졌고, 손바닥에는 선을 향한 J의 문양이 떠올랐다.',['world-r80/r80-074','금 간 가면','가면 깨기','hold'],{gap:.4}),
 ep1b01:Z('sins','front','rise','all','갈라진 수면 아래에서 악마의 형상이 차례로 솟아올랐다.',['world-r80/r80-023','봉인 인장','인장 깨기','hold'],{gap:.45}),
 ep1b02:Z('sins','near','burst','gate','그리고 이내 등줄기에 달라붙은 쓰레기 산이 몸을 따라 기괴하게 솟구치며 일어섰다.',['world-r80/r80-025','쓰레기 더미','더미 무너뜨리기','calm'],{on:2,off:1.4,near:7}),
 ep1b03:Z('sins','late','turns','all','나도 저렇게 살 수 있었다는 생각에 매몰돼 공격을 피하는 발이 반 박자 늦게 나가고 있었다.',['world-r80/r80-026','금 간 거울','거울 깨기','lure'],{on:2.2}),
 ep1b04:Z('sins','ring','march','all','주방 바닥이 살점처럼 부풀어 오르며 발밑이 흔들리고는 하였다.',['r138/props/counter','꿈틀거리는 조리대','조리대 두드리기','hold'],{on:1.8,off:.8}),
 ep1b05:Z('sins','file','march','all','가까이서 살펴보니 장식이 아니라 수백 가닥의 실인 듯 하였다.',['world-r80/r80-028','실 걸이','실 끊기','hold'],{on:2.4,off:.9}),
 ep1b06:Z('sins','noose','gaze','all','발견 후 잠시 몸을 돌리는 그 순간 지폐 다발이 나에게 날아오고 있었다.',['r1683/scale-tilted','기운 저울','동전 쏟기','lure'],{}),
 ep1b06b:Z('sins','wind','flow','all','차가운 금고가 시야에서 사라지고 거센 눈보라가 밀려왔다.',['world-r80/r80-030','눈 덮인 나무','눈 털기','calm'],{turn:12}),
 ep1b07:Z('sins','pincer','burst','all','분노의 귀가 거대한 곰의 모습으로 달려들었다가 늑대 무리로 흩어졌고, 다시 엉겨 붙어 용의 형상을 취하곤 하였다.',['world-r80/r80-022','꺼지지 않는 화로','화로 끄기','calm'],{on:2,off:.8}),
 ep1b08:Z('sins','rear','flow','all','눈까지 봉인되자 앞을 볼 수 없었고 사방에서 비명만 쏟아지고 있었다.',['world-r80/r80-033','봉인의 관','봉인 끊기','calm'],{}),
 ep1b09:Z('sins','ahead','burst','all','사냥개의 모습을 한 사이보그들이 떼를 지어 달려오고 있었다.',['r1674/snow-cable','검은 전선','전선 끊기','hold'],{on:2,off:.7}),
 u201:Z('control','front','rewind','all','대열은 분명 앞으로 나아가는데, 그들이 밟고 지나간 자리는 매번 처음으로 되감기고 있었던 듯하였다.',['world-r80/r80-000','되감는 첨탑','첨탑 끊기','hold'],{on:2.4,off:.8}),
 u202:Z('control','guard','flow','all','공격을 멈추고 기계들이 무엇을 필사적으로 가리고 있는지 보았다.',['r1674/wall-console','성벽 제어반','제어반 끄기','calm'],{}),
 u204:Z('control','near','flow','gate','문턱에 발을 올리는 순간 방어 장치들이 일제히 내 쪽으로 총구를 돌리고 있었다.',['world-r80/r80-001','방어 장치','방어 장치 끊기','hold'],{near:6.5}),
 u205:Z('control','near','hush','all','누가 들어오는지 보이기도 전에 아이의 작은 몸이 돌처럼 굳어 가곤 하였다.',['r1674/watch-on','감시 장치','감시 끄기','hold'],{}),
 u206:Z('control','file','flow','all','기계 육체로 이어지는 통로만 열려 있었고, 그 밖의 방향은 모두 강철 벽으로 막혀 있었다.',['world-r80/r80-002','빈 이주대','이주대 부수기','calm'],{}),
 u203:Z('control','ring','turns','all','구하려는 마음으로 무기에 힘을 줄 때마다 갑옷이 한 겹씩 더 덧대어지곤 하였다.',['props/v31238/memory-time-anchor','기억의 닻','닻 풀기','calm'],{on:2.8}),
 last304:Z('moon','pincer','turns','all','갈림길에서 한쪽을 택했을 때 칼의 울림이 잦아들면, 멈춰 서서 방향을 다시 확인하곤 하였다.',null,{on:2.6}),
 last305:Z('moon','swirl','turns','all','어딘가에서 들려오던 피리 소리가 달라지자 내 앞의 늑대가 갑자기 방향을 틀었다.',null,{on:3,turn:4}),
 last301:Z('moon','wind','burst','all','거센 폭풍이 몸을 밀어내어 발 디딜 곳부터 찾아야 했다.',null,{on:3,off:1,turn:10}),
 last302:Z('moon','near','march','all','주민 한 사람이 고개를 돌리자 주위의 다른 사람들도 일제히 몸을 돌렸다.',null,{on:2.8,off:1.2}),
 last303:Z('moon','rear','rise','all','불면귀의 흐릿한 잔상이 시야 안에서 여러 겹으로 포개지곤 하였다.',null,{gap:.7}),
 kair01:Z('sand','wind','turns','all','침공은 무려 여섯 차례나 이어지고 있었다.',['r1674/turret-asleep','방어 포탑','포탑 깨우기','hold'],{on:2.4,turn:5}),
 kair04:Z('sand','guard','march','all','학교 밖 금역의 관문에는 층마다 거대한 수문장이 서 있었다.',['r1674/sand-obelisk','모래 첨탑','첨탑 끄기','calm'],{on:2.4,off:.8}),
 kair05:Z('sand','mix','flow','all','한 관문에서 공격을 피한 방식으로 다음 관문에 들어서면, 곧바로 전혀 다른 명령에 발목이 붙잡히곤 하였다.',['world-r80/r80-037','시간을 매단 나무','시간 되찾기','hold'],{}),
 kair06:Z('sand','front','burst','all','나는 멈춰 선 자리에서 각 명령이 켜지고 꺼지는 주기를 다시 살폈다.',['world-r80/r80-043','명령 고리','고리 멈추기','hold'],{on:2.2,off:1.2}),
 kair07:Z('sand','noose','flow','all','주변의 명령선들이 올가미처럼 내 쪽으로 조여 오고 있었다.',['world-r80/r80-039','모래 화로','화로 끄기','calm'],{turn:5}),
 kair08:Z('sand','ahead','march','all','싫다고 느끼는 동안에도 시스템의 지시는 한 발 앞서 내 사지를 움직이곤 하였다.',['world-r80/r80-042','뉴런 게이트','지시 끊기','calm'],{on:2,off:.7}),
 kair09:Z('sand','late','rise','all','봉인에서 풀려난 기억들이 수천 개의 날카로운 시계 파편으로 변해 내 쪽으로 날아들고 있었다.',['r1674/seal-pillar','봉인석','명령선 베기','hold'],{gap:.5}),
 kair10:Z('sand','swirl','march','all','우선 눈앞의 여섯 고리를 하나씩 차례로 끊어 냈다.',['props/v31238/seal-command-pillar','명령 기둥','고리 끊기','calm'],{on:2.6,off:.8,turn:8}),
 kair02:Z('sand','near','freeze','all','한 발을 내딛던 그림자마저 움직임 중간에 그대로 멈춰 있었다.',null,{on:2,off:.8}),
 kair03:Z('sand','ahead','turns','all','반대쪽으로 몸을 돌리자 거대한 시곗바늘이 먼저 그 길에 들어와 있었다.',null,{on:2.4}),
 hando01:Z('castle','pincer','flow','gate','어느 쪽 성문을 먼저 막아야 할지 물으려다 돌아보니, 성의 두 주인 모두 내 입만 바라보며 결정을 기다리고 있었다.',null,{near:9}),
 hando02:Z('castle','front','flow','all','적들이 다시 몰려오자 나는 성문 앞에 자리를 잡고 섰다.',null,{}),
 hando03:Z('castle','mix','turns','all','두 사람은 제각기 싸워야 할 길목을 스스로 골라 뛰어들곤 하였다.',null,{on:3}),
 murder01:Z('blue','wind','march','all','그때 누군가 머리 위쪽을 가리키며 비명을 질렀다.',['world-r80/r80-052','보행자 신호등','신호 누르기','hold'],{on:5.6,off:1.8,turn:0}),
 murder02:Z('blue','rear','gaze','gate','모니터 위를 손가락으로 짚어 보아도 화면에 나타나는 그림자는 없었다.',['world-r80/r80-054','보안실 모니터','화면 켜기','calm'],{near:8}),
 murder04:Z('blue','near','rise','gate','문을 열고 나온 이경에게, 그날 7층에 공사 인력이 남아 있었는데 왜 장부에는 빈방인 ‘공실’로 적었느냐고 따져 물었다.',['world-r80/r80-056','꺼진 경보기','경보 울리기','lure'],{gap:.35,near:5}),
 murder03:Z('blue','swirl','flow','gate','낡은 빌라와 도로가 빗줄기와 차량 전조등 사이로 둥근 고리처럼 이어져 있었다.',['world-r80/r80-058','돌아가는 환기구','환기구 부수기','calm'],{turn:0,near:9}),
 cult01:Z('cult','near','flow','chain','한 사람의 악몽이 끝나는 자리에서 옆 사람의 악몽이 시작되었고, 그 길을 따라가 보면 어김없이 맨 첫 장면으로 되돌아오곤 하였다.',['world-r80/r80-062','악몽의 침상','이음매 뽑기','hold'],{}),
 cult02:Z('cult','file','march','chain','수천 명의 자아가 그 검은 선을 타고 단 하나의 몸뚱이 안으로 모여들었다.',['world-r80/r80-063','모여드는 결절','결절 부수기','calm'],{on:1.25,off:.4}),
 cult05:Z('cult','mix','march','all','카이로스 특이점의 폭발이 둘째와 셋째 아이의 몽세를 뒤섞어 다시 배열한 전장이었다.',['world-r80/r80-069','뒤섞인 석판','석판 깨기','hold'],{on:2.5,off:.6}),
 cult06:Z('cult','guard','turns','all','우리가 침투 전에 세웠던 목표는 분명 두 가지였다.',['world-r80/r80-071','합일 회로','회로 끊기','calm'],{on:2.5}),
 cult03:Z('cult','pincer','march','all','안에 한리안과 백이온이 나란히 서 있었다.',['props/v31238/seal-command-pillar','명령 기둥','기둥 부수기','hold'],{on:2.5,off:.7}),
 cult04:Z('cult','swirl','burst','all','최종 제단에 선 교주가 가볍게 손끝을 움직이자, 내가 디디고 서 있는 바닥의 방향부터 통째로 뒤집혔다.',null,{on:2.4,off:.8,turn:6})});
const rests=Object.freeze(['hub','dreamRest','restEp1b','restU2','restLast3','restKairo','restHando','village']);
const has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const zoneOf=id=>has(zones,id)?zones[id]:null;
/* 지역 → 부. 쉼터는 rest. 표에 없으면 null(예전 그대로). */
const partOf=id=>{const z=zoneOf(id);if(z)return parts[z.part];return rests.includes(id)?parts.rest:null;};
window.__STORYWORLD_REGION_SCORE_R1670__=Object.freeze({revision:REV,parts,zones,rests,zoneOf,partOf,
 FROM:Object.freeze(['near','ring','noose','pincer','front','rear','file','ahead','late','wind','swirl','guard','mix']),
 BEAT:Object.freeze(['flow','march','turns','gaze','hush','rise','burst','rewind','freeze']),ORDER:Object.freeze(['all','chain','gate']),EFFECT:Object.freeze(['hold','lure','calm'])});
})();
