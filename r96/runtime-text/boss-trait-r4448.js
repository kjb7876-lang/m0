/* R4448 보스마다 하나뿐인 고유 특성 — 사용자 2027-01-01 "뒤쪽까지 각각 보스 고유 특성 서사에 맞게 새방식도 개선 적용해".
 * 둘만의 싸움(R4093)은 몸과 무기가 달라도 박자의 틀이 같았다. 여기 한 줄이 그 보스의 박자를 바꾼다. 정본에서 읽히는 것만 쓴다.
 *  pile  쌓임 · 나태에 잠식된 남자: 치기를 미루고 드러눕듯 쉰다. 미룬 것이 둘 쌓이면 쉬지 않고 셋을 이어 치고, 지쳐 오래 빈다. 미루는 동안 베면 쌓인 것이 떨어진다.
 *        정본 "오랫동안 미뤄 둔 시간이 한꺼번에 쏟아지는 것 같았다". 미룬 만큼 냉장고·소파·침대가 쓰레기 더미에서 떠오른다.
 *  gaze  시선 · 레비아탄: 보던 곳만 본다. 옆으로 돌면 늦게 따라오고, 보지 않는 쪽은 깊이 베인다. 정본 "내가 움직여도 그녀의 시선은 옮겨 오지 않았다".
 *  metro 메트로놈 · 폐기주방 감독(R4449): 정해진 조리 순서(내려치기·휘두르기·두 번 치기)를 같은 박으로 셋 치고, 넷째 박은 늘 비어 있다. 박마다 쇠 두드리는 소리. 정본에 이름이 없는 중간보스라 그 지역의 글(모양이 조금만 흐트러져도 버려짐)에서.
 *  feast 탐식 · 베엘제붑(R4449): 칠 때마다 둘레의 음식을 하나 삼켜 부풀고 그만큼 굼떠진다. 셋을 삼키면 위장이 한꺼번에 토해 내고, 홀쭉해져 오래 빈다. 정본 "주방은 거대한 위장으로 변했다".
 *  spot  조명 · 심장빛 무대감독(R4450): 무대 등 둘이 비추는 자리만 본다. 불빛은 영웅보다 느리게 따라오고, 예고가 시작되면 거의 멈춘다. 불빛 밖의 영웅은 치지 못하고 깊이 베인다. 정본에 이름이 없는 중간보스라 그 지역의 글(붉은 조명 아래 끝없는 무대)에서.
 *  tug   밀당 · 붉은 하이힐의 서윤(R4451): 두어 번 치면 등에 이어진 실이 뒤로 멀리 끌어간다. 거기서 팽팽해진 실이 확 당겨 영웅에게 날려 보내고(덮치기), 그 뒤 느슨해져 오래 빈다. 정본 "그녀를 멀리 밀어냈다가 사랑을 내세워 다시 불렀고".
 *  toll  거둠 · 금고 장부감시자(R4453): 맞힐 때마다(그리고 세 번 칠 때마다) 금화를 거두어 머리 위에 줄지어 띄운다. 셋까지, 그만큼 얕게 베인다. 빈틈에 세게 베면 하나씩, 받아치면 모두 쏟아진다. 정본 "모든 사람에게 가격이 있다고 믿었다".
 *  bait  속임 동전 · 맘몬(R4453): 몇 번 치면 양쪽에 동전 길을 띄워 고르게 하지만 둘 다 쏟아진다(장면 공격 '양쪽 모두 그의 것', R3052). 안전한 곳은 그의 바로 앞이고, 거기서 버티면 그가 오래 빈다. 정본 "어느 쪽이든 고를 수 있는 듯했지만, 결과는 언제나 그에게 유리하도록".
 *  crust 껍데기 · 겨울숲 파수(R4454): 얼음 셋을 두른 동안 빈틈 밖에서는 거의 안 베인다. 빈틈에 베면 하나씩, 받아치면 한꺼번에 깨진다. 맨몸인 동안에는 빈틈 밖에서도 깊고, 얼마 뒤 몸을 웅크려 다시 언다. 정본에 이름이 없는 중간보스라 그 지역의 글(눈보라 치는 숲)에서.
 *  repay 되받음 · 소년 맘몬(R4454): 쉬지 않고 몰아치면 웅크렸다가 눈보라로 밀어낸다(아프지 않다). 손을 멈추고 기다리면 붙든 손이 풀려 오래 빈다. 정본 "어머니를 붙든 작은 손은 좀처럼 떨어지지 않았다".
 * boss-duel-r4093.js 가 묻는다: of(key) → 싸움 하나의 특성 { tick 쉬는 동안(참이면 이번 장면은 특성이 쥔다) · shape 이번 동작의 때 · after 다음까지 쉬는 때 · taken 받는 피해 · aim 겨눌 각 · turn 몸 돌리는 빠르기 · lazy 지금 빈틈인가 · hollow 아무것도 못 치는 때 · busy 이어 치는 중인가 · pick 다음 동작 · parried · leave }.
 * 피해·체력은 안 건드린다. 끄기: localStorage 'storyworld.r4448.trait'='off' */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_TRAIT_R4448__)return;
const KEY='storyworld.r4448.trait',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},T=()=>G(()=>time,0);
let on=G(()=>localStorage.getItem(KEY),null)!=='off',lastError=null,now=null;const stats={shells:0,repaid:0,loosed:0,tolls:0,baits:0,seen:0,tugs:0,beats:0,eaten:0,spews:0,postponed:0,bursts:0,knocked:0,errors:0},fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),arc=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),kit=()=>{const Q=window.__STORYWORLD_BOSS_SCENES_R2951__?.kit;return Q?.S&&Q.S.e===now?.e?Q:null;};
/* 3D 몸에 부르기(call)와 들킨 순간(gap)이 있으면 그 동작을 보인다. 엔진의 공격이 아니므로 피해와 발은 그대로다 */
function pose(e,move,windup,active,recovery){return G(()=>{const B=window.__STORYWORLD_BOSS3D_R1590__,t=T();for(const k of[null,...Object.keys(B.kinds)]){const L=k===null?B.body?.(e):B.live(k);if(!L||L.state!=='ready'||L.eid!==String(e.id)||Math.abs(t-L.lastT)>.25||L.big)continue;
   const m=window.BOSS_MOVES_R4165.make(L.id.split(/[#~]/)[0],{move,windup,active,recovery});if(!m)return false;L.act={src:{r4453:move},clip:B.kinds[k]?.cast,W:windup,el:0,kind:'skill',done:false,free:true,mv:m};stats.poses=(stats.poses||0)+1;return true;}return false;},false);}
/* 미는 방향: 보스는 보스방 가운데에서 5칸 밖으로 못 나간다(R431). 그 너머로 밀면 둘이 못 만나므로, 밀려날 자리가 너무 멀거나 가는 길이 막혔으면 조금씩 옆으로 휜다 */
function within(e,x,y,far){const c=G(()=>window.__STORYWORLD_BOSS_ARENA_R431__.arena(e),null);if(!c)return[x,y];const a=Math.atan2(y,x);let best=[x,y],low=1e9;
 for(let i=0;i<=8;i++)for(const s of i?[1,-1]:[1]){const q=a+s*i*Math.PI/12,X=Math.cos(q),Y=Math.sin(q),px=player.x+X*far,py=player.y+Y*far,d=Math.hypot(px-c.x,py-c.y),over=Math.max(0,d-5.6)+[.3,.65,1].reduce((s,k)=>s+(G(()=>blocked(player.x+X*far*k,player.y+Y*far*k,.27),false)?.6:0),0);if(over<=0)return[X,Y];if(over<low-.01){low=over;best=[X,Y];}}return best;}
const RULE=Object.freeze({
 /* max 몇까지 쌓나 · lazy 미루는 때(초) · odds 친 뒤에 미룰 몫 · quick 이어 칠 때 사이 · cut 이어 칠 때 남기는 빈틈 · tired 마지막 뒤에 더 비는 때 · knock 하나를 떨어뜨리는 피해(최대 체력의 몫) */
 pile:Object.freeze({max:2,lazy:1.7,odds:.62,quick:.12,cut:.3,tired:.9,knock:.018}),
 /* idle 쉴 때, wind 예고 동안 몸이 도는 빠르기(초당 라디안) · see 이 안에 들어와야 친다 · blind 이보다 비켜난 쪽은 깊이 베인다 */
 gaze:Object.freeze({idle:2.1,wind:.7,see:.85,blind:1.25,deep:2.6}),
 /* order 늘 같은 차례 · cut 첫째·둘째 뒤에 남기는 빈틈과 quick 사이(국면이 오르면 pace 배) · empty 넷째 박에 더 비는 때 */
 metro:Object.freeze({order:['chop','sweep','twin'],cut:.5,quick:.3,pace:[1,.75,.6],empty:.9}),
 /* max 몇까지 삼키나 · grow 하나에 커지는 몫 · drag 하나에 길어지는 빈틈(초) · spew 토하는 때 · thin 토한 뒤 비는 때 · small 홀쭉한 몸 */
 feast:Object.freeze({max:3,hunger:.6,grow:.07,drag:.16,spew:1.9,thin:1.7,small:.93}),
 /* pace 불빛이 따라오는 빠르기(초당 칸, 국면마다) · wind 예고하는 동안 · find 묶인 영웅을 찾을 때 · r 불빛의 반지름 · deep 불빛 밖에서 벤 몫 */
 spot:Object.freeze({pace:[1.5,2,2.5],wind:.35,find:16,r:1.35,deep:2.7}),
 /* every 몇 번 치면 끌려가나 · far 끌려가 서는 거리(칸) · out 끌려가는 때, hold 팽팽히 버티는 때 · quick 첫 치기 뒤 쉬는 몫 · step 당겨져 나아가는 거리 · slack 느슨해 더 비는 때 */
 tug:Object.freeze({every:[3,2,1],far:4,out:.45,hold:.2,quick:.4,step:3.2,slack:.75}),
 /* max 몇까지 두르나 · every 안 맞혀도 몇 번 치면 하나 · thin 하나마다 얕아지는 몫 · knock 하나를 떨어뜨리는 피해(최대 체력의 몫) */
 toll:Object.freeze({max:3,every:3,thin:.77,knock:.018}),
 /* every 몇 번 치면 동전을 띄우나(국면마다) · safe 이 안은 안 맞는다 · open 속지 않으면 비는 때 */
 bait:Object.freeze({name:'양쪽 모두 그의 것',every:[3,3,2],safe:2.1,open:1.6}),
 /* n 두르는 수 · thin 둘렀을 때, deep 맨몸일 때 빈틈 밖의 몫 · knock 하나를 깨는 피해(최대 체력의 몫) · bare 맨몸인 때 · grow 다시 어는 때 */
 crust:Object.freeze({n:3,thin:.5,deep:1.35,knock:.012,bare:7,grow:.9}),
 /* heat 몇 번 잇달아 베이면 웅크리나(국면마다) · cool 초마다 식는 몫 · tell 웅크린 때, push 밀어내는 때 · far 밀려나는 거리 · rest 다음까지 · wait 손을 멈추고 기다리는 때, open 풀리는 때 */
 repay:Object.freeze({heat:[7,6,6],cool:1.1,tell:.8,push:.45,far:2.6,/* gap 밀고 나면 처음보다 이만큼은 벌어진다 · slip 모자라면 그가 물러나는 가장 큰 몫 */gap:1.6,slip:1.5,rest:6,wait:2.4,open:2.1}),
 /* max 몇 번 치면 칼이 다 다나 · hard 하나마다 세지는 몫, slow 하나마다 길어지는 빈틈(초) · plant 칼을 꽂고 식히는 때 · cool 그동안 이만큼 베이면(최대 체력의 몫) 터지지 않는다 · tell 터지기 전 달아오르는 때, r 터지는 반지름, burst 세기 */
 temper:Object.freeze({max:4,hard:.1,slow:.07,plant:2,cool:.03,tell:.75,r:1.95,burst:1}),
 /* every 몇 번 치면 짐승을 내보내나(국면마다) · name 국면마다의 짐승 · open 짐승이 빠져나간 뒤 비는 때 */
 shift:Object.freeze({every:[3,3,2],name:['덮치는 곰','달려드는 늑대','용의 숨'],open:1.8}),
 /* fall 이만큼 베이면(최대 체력의 몫) 쓰러진다 · down 쓰러져 있는 때, jerk 줄이 당겨 일으키는 때 · odd 받아치면 더하는 몫 */
 puppet:Object.freeze({fall:.12,down:2,jerk:.6,odd:.06}),
 /* lock 기술을 쥐고 있는 때(초) · max 한꺼번에 쥐는 수 */
 seize:Object.freeze({lock:6,max:2}),
 /* full 막대가 다 차는 때(초, 국면마다) · back 이만큼 베이면(최대 체력의 몫) 한 칸 밀린다 · open 다 쓴 뒤 비는 때 · n 칸 수 */
 boot:Object.freeze({name:'솟구치는 전선',full:[9,8,7],back:.012,open:1.7,n:8}),
 /* need 같은 기술로 이만큼 베이면(최대 체력의 몫) 읽는다 · thin 읽힌 기술의 몫 · other 다른 기술로 이만큼 베면 잊는다 · 마지막 국면에서 calm 이만큼 손을 멈추고 near 안에 있으면 이어진다 · drain 초마다 무너지는 몫 */
 learn:Object.freeze({need:.05,thin:.55,other:.012,calm:2.2,near:2.6,drain:.08})});
/* 영웅이 방금 쓴 기술의 자리(q·w·e·r, 아니면 기본 공격 a). 기술을 쓰면 다시 쓸 수 있는 때가 뛰어오르는 것으로 안다 */
function slots(){const o={q:G(()=>+player.specialCD||0,0)+T()};for(const k of['w','e','r'])o[k]=G(()=>+player.storyWER.ready[player.hero+':'+k]||0,0);return o;}
/* 기술마다 남은 대기(초) */
function rest(){const o=slots(),t=T();for(const k in o)o[k]=Math.max(0,o[k]-t);return o;}

const RULES={...RULE};
const TRAITS={
 pile(S,C){const v={n:0,chain:0,slackTo:0,dealt:0},P=RULE.pile,slack=()=>v.slackTo-T();
  /* 미룬 만큼 더미에서 떠오르는 물건. 그림은 그 장면의 것(냉장고·소파·침대) */const show=()=>{const Q=kit();if(!Q)return;const L=Q.things.filter(q=>q.kind==='r4448-pile'),C=Q.S.D.C,want=v.n+v.chain;
   while(L.length>want){const q=L.pop();q.kind='r4448-fallen';q.move=null;q.g=13;q.vh=1.2;q.vx=-1.1;q.vy=-1.1;q.spin=2.4;q.life=q.age+.9;q.out=.3;G(()=>Q.noise(.1,.3,1400,300));}
   for(let i=L.length;i<want;i++){const at=()=>{const e=S.e,a=-Math.PI*.75+(i-(P.max-1)/2)*.62;return[e.x+Math.cos(a)*1.15,e.y+Math.sin(a)*1.15,2.7+(i%2)*.5+Math.sin(T()*1.7+i*2)*.1];},p=at();
    Q.thing({x:p[0],y:p[1],h:1.2,cell:[C.fridge,C.sofa,C.bed][i%3],s:1.25,rot:(i%2?1:-1)*.16,in:.3,tint:[.92,.88,.84],kind:'r4448-pile',i,front:0,move:(q,dt)=>{if(!kit())return;const w=at(),k=1-Math.exp(-dt*3.5);q.x+=(w[0]-q.x)*k;q.y+=(w[1]-q.y)*k;q.h+=(w[2]-q.h)*k;q.rot=(i%2?1:-1)*.16+Math.sin(T()*2.1+i)*.05;}});}};
  return{kind:'pile',chains:true,v,show,
   tick(){if(slack()<=0)return false;S.e.state='idle';S.e.moving=false;return true;},
   shape(k,m){return v.chain>0?{...m,recovery:P.cut}:v.last?{...m,recovery:m.recovery+P.tired}:m;},
   after(rest){/* 하나를 친 뒤 */if(v.chain>0){v.chain--;v.last=v.chain===0;show();return T()+P.quick;}if(v.last){v.last=false;return rest;}
    if(v.n>=P.max){v.chain=v.n;v.n=0;stats.bursts++;/* 다음 치기부터 이어진다: 첫째·둘째 뒤는 바로, 셋째 뒤에 지친다 */return rest;}
    if(S.rnd()<P.odds){v.n++;v.dealt=0;v.slackTo=T()+P.lazy;stats.postponed++;show();return v.slackTo+.15;}return rest;},
   taken(d){if(slack()>0&&v.n>0){v.dealt+=d;if(v.dealt>=S.e.maxHp*P.knock){v.dealt=0;v.n--;stats.knocked++;show();}return null;}return null;},
   lazy:()=>slack()>0,busy:()=>v.chain>0||v.last,parried(){v.n=v.chain=0;v.last=false;v.slackTo=0;show();},leave(){v.n=v.chain=0;v.last=false;v.slackTo=0;show();},inspect:()=>({pile:v.n,chain:v.chain,slack:Math.max(0,slack())})};},

 gaze(S){const P=RULE.gaze,to=()=>G(()=>Math.atan2(player.y-.15-S.e.y,player.x-S.e.x),0),v={g:to()},/* 치는 동안에는 치는 쪽이 곧 보는 쪽 */cur=()=>{const q=S.atk?.a;return q&&S.e.attack===q?q.angle:v.g;};
  return{kind:'gaze',v,
   tick(dt){const d=arc(v.g,to()),s=P.idle*dt;v.g+=Math.max(-s,Math.min(s,d));v.g=Math.atan2(Math.sin(v.g),Math.cos(v.g));const off=Math.abs(arc(v.g,to()));if(off<=P.see)return false;
    /* 안 보이는 곳은 치지도 쫓지도 않는다: 보던 데를 본 채 천천히 돌아선다 */S.e.state='idle';S.e.moving=false;S.e.direction=facing(Math.cos(v.g),Math.sin(v.g));return true;},
   aim:()=>v.g,turn:P.wind,struck(a){v.g=a;},shape:(k,m)=>m,after:r=>r,
   taken(){return Math.abs(arc(cur(),to()))>P.blind?P.deep:null;},parried(){},leave(){v.g=to();},inspect:()=>({gaze:cur()})};},

 metro(S){const P=RULE.metro,v={i:0,round:0},tock=k=>{const Q=kit();if(Q)G(()=>Q.clank(k));};
  return{kind:'metro',chains:true,v,tick:()=>false,
   /* 제 차례의 동작이 닿는 거리면 그것만 친다. 멀면 붙으러 오거나 온몸으로 덮친다 *//* 두 바퀴마다 마지막 종처럼 온몸으로 덮친다 */pick(d){if(v.i===0&&v.round>=2)return 'crush';const k=P.order[v.i],m=S.D.moves[k];return d<=m.to?k:null;},
   bound:()=>P.order[v.i],
   shape(k,m){const q=P.pace[S.stage]??1;if(k!==P.order[v.i])return m;tock(.35+.25*v.i);return v.i<2?{...m,recovery:P.cut*q}:{...m,recovery:m.recovery+P.empty};},
   after(rest){const q=P.pace[S.stage]??1;if(S.last[0]==='crush')v.round=0;if(S.last[0]!==P.order[v.i])return rest;v.i=(v.i+1)%3;if(!v.i)v.round++;if(v.i){stats.beats++;return T()+P.quick*q;}return rest;},
   taken:()=>null,busy:()=>v.i>0,parried(){v.i=0;},leave(){v.i=0;},inspect:()=>({beat:v.i})};},

 spot(S){const P=RULE.spot,v={x:G(()=>player.x,S.e.x),y:G(()=>player.y,S.e.y),t:T()},off=()=>G(()=>Math.hypot(player.x-v.x,player.y-v.y),0),lit=()=>off()<=P.r,speed=()=>P.pace[S.stage]??P.pace[0],busy=()=>!!S.atk&&S.e.attack===S.atk.a;
  /* 불빛은 게임 시간으로 움직인다. 누가 언제 물어도 같은 자리 */const go=()=>{const t=T(),dt=Math.max(0,Math.min(.1,t-v.t));v.t=t;if(!dt||!(S.e.hp>0))return;const d=off(),/* 둘레의 줄에 묶인 영웅은 불빛이 곧장 찾아간다 */s=(G(()=>window.__STORYWORLD_BOSS_FURY_R4480__.bond()?.by===S.e,false)?P.find:busy()?P.wind:speed())*dt;if(d>.02){const k=Math.min(1,s/d);v.x+=(player.x-v.x)*k;v.y+=(player.y-v.y)*k;}};
  /* 보이는 것: 객석 쪽 무대 등 둘, 그 자리로 뻗는 불빛, 바닥의 붉은 불빛(R2956 stage 의 uSpot) */const show=()=>{const Q=kit();if(!Q)return;const C=Q.S.D.C,c=Q.seat();Q.S.spot=[v.x-c.x,v.y-c.y];if(Q.things.some(q=>q.kind==='r4450-lamp'))return;
   for(const i of[0,1]){const[x,y]=Q.free(i?2.35:-2.35,4.7),L=Q.thing({x,y,cell:C.lamp,s:2.3,base:true,rise:1,in:.4,tint:[1,.9,.88],kind:'r4450-lamp',i});if(!L)continue;
    const pts=()=>[0,1,2,3].map(k=>Q.V(x+(v.x-x)*k/3,2-1.96*k/3,y+(v.y-y)*k/3)),b=Q.strand({p:pts(),row:Q.S.D.K.beam,w:.14,w1:1.25,grow:1,rep:.1,a:0,add:.75,sway:0,flow:.04,veil:1,kind:'r4450-beam',i});
    L.move=()=>{go();if(!b)return;const w=pts();for(let k=0;k<4;k++)for(let j=0;j<3;j++)b.p[k][j]=w[k][j];b.a+=((kit()?(lit()?.42:.26):0)-b.a)*.14;const M=kit();if(M){const z=M.seat();M.S.spot=[v.x-z.x,v.y-z.y];}};}};
  return{kind:'spot',v,
   tick(){go();show();if(lit())return false;/* 불빛 밖은 보이지 않는다: 비추는 자리를 본 채 기다린다 */S.e.state='idle';S.e.moving=false;S.e.direction=facing(v.x-S.e.x,v.y-S.e.y);return true;},
   aim:()=>(go(),Math.atan2(v.y-.15-S.e.y,v.x-S.e.x)),seek(){return this.aim();},turn:1.4,shape:(k,m)=>m,after:r=>r,taken:()=>(go(),lit()?null:P.deep),parried(){},
   leave(){const Q=kit();if(Q){Q.S.spot=null;for(const q of Q.things)if(q.kind==='r4450-lamp'&&q.life===Infinity){q.life=q.age+.4;q.out=.4;}for(const q of Q.strands)if(q.kind==='r4450-beam'&&q.life===Infinity)q.life=q.age+.3;}v.x=G(()=>player.x,v.x);v.y=G(()=>player.y,v.y);v.t=T();},inspect:()=>(go(),{light:[v.x,v.y],lit:lit(),speed:speed()})};},

 tug(S){const P=RULE.tug,v={n:0,away:0,pull:false,a:null,b:null,slack:0,z:0,t:T()},ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};
  /* 어디로 끌려가나: 영웅의 반대쪽으로 far 칸. 벽이 막으면 옆으로 비켜 찾는다 */const goal=()=>{const p=player,e=S.e,a0=Math.atan2(e.y-p.y,e.x-p.x);for(const f of[P.far,P.far-.6])for(const o of[0,.45,-.45,.9,-.9,1.4,-1.4]){const x=p.x+Math.cos(a0+o)*f,y=p.y+Math.sin(a0+o)*f;let ok=true;for(let k=1;k<=6&&ok;k++)ok=!G(()=>blocked(e.x+(x-e.x)*k/6,e.y+(y-e.y)*k/6,.5),true);if(ok)return[x,y];}return null;};
  /* 실과 그 실을 쥔 손(R2956 ep1b05)이 읽는 값: 1 뒤로 당김, -1 느슨함 */const show=()=>{const Q=kit(),t=T(),dt=Math.max(0,Math.min(.1,t-v.t));v.t=t;if(v.pull&&S.atk?.n>0)v.slack=t+.5;const w=v.away?1:v.slack>t?-1:v.pull?.5:0;v.z+=(w-v.z)*(1-Math.exp(-dt*9));if(Q)Q.S.tug=v.z;},pluck=(a,n)=>{const Q=kit();if(Q)G(()=>{for(const s of Q.strands)if(s.kind==='thread')Q.pluck(s,a);Q.chime(n,.5);Q.noise(.12,.3,3200,700);});};
  return{kind:'tug',chains:true,v,
   tick(){show();if(!v.away)return false;const t=T(),e=S.e,k=(t-v.away)/P.out,w=ease(k),x=v.a[0]+(v.b[0]-v.a[0])*w,y=v.a[1]+(v.b[1]-v.a[1])*w;/* 한 번에 건너뛰지 않게 조금씩만 옮긴다 */const dx=x-e.x,dy=y-e.y,l=Math.hypot(dx,dy),r=l>.34?.34/l:1;if(l>1e-4&&!G(()=>blocked(e.x+dx*r,e.y+dy*r,.5),true)){e.x+=dx*r;e.y+=dy*r;}e.state='idle';e.moving=false;e.direction=facing(player.x-e.x,player.y-e.y);
    if(t-v.away<P.out+P.hold)return true;v.away=0;v.pull=true;S.rest=t;pluck(.09,6);return false;},
   pick:()=>v.pull?'crush':null,shape(k,m){show();return v.pull&&k==='crush'?{...m,step:P.step,recovery:m.recovery+P.slack}:m;},
   after(rest){if(v.pull){v.pull=false;v.n=0;stats.tugs++;return rest;}if(++v.n<(P.every[S.stage]??2))return T()+(rest-T())*P.quick;const b=goal();if(!b){v.n=0;return rest;}v.a=[S.e.x,S.e.y];v.b=b;v.away=T();pluck(.07,2);return T()+P.out+P.hold+.1;},
   /* 둘레의 줄이 영웅을 묶으면 끌려가던 것을 멈추고 친다 */bound(){v.away=0;v.pull=false;v.n=0;return null;},taken:()=>null,busy:()=>!!v.away||v.pull,parried(){v.n=0;v.away=0;v.pull=false;v.slack=T()+1.2;},leave(){v.n=0;v.away=0;v.pull=false;v.slack=0;const Q=kit();if(Q)Q.S.tug=0;},
   inspect:()=>(show(),{n:v.n,away:!!v.away,pull:v.pull})};},

 toll(S){const P=RULE.toll,v={n:0,since:0,dealt:0};
  /* 금화는 그 장면의 것. 둘 사이에 세우면 몸에 가려 몇 개인지 안 보여서, 머리 위에 저울추처럼 줄지어 뜬다 */const at=i=>{const e=S.e,o=(i-(v.n-1)/2)*.8,m=v.n>2&&i===1?.22:0;return[e.x+o*.71,e.y-o*.71,3.45+m+Math.sin(T()*2.3+i*2)*.06];};
  const show=from=>{const Q=kit();if(!Q)return;const C=Q.S.D.C,L=Q.things.filter(q=>q.kind==='r4453-toll');while(L.length>v.n){const q=L.pop(),a=Math.atan2(q.y-S.e.y,q.x-S.e.x);q.kind='r4453-spilt';q.move=null;q.front=null;q.g=11;q.vh=3.2;q.vx=Math.cos(a)*1.6;q.vy=Math.sin(a)*1.6;q.spin=7;q.life=q.age+.8;q.out=.3;}
   if(L.length<v.n){G(()=>Q.chime(5+v.n,.6));}for(let i=L.length;i<v.n;i++){const p=from||[S.e.x,S.e.y,2.6];Q.thing({x:p[0],y:p[1],h:p[2],cell:C.coin,s:.78,in:.1,front:1,tint:[1.45,1.3,1.02],kind:'r4453-toll',i,move:(q,dt)=>{if(!kit())return;const w=at(i),k=1-Math.exp(-dt*6);q.x+=(w[0]-q.x)*k;q.y+=(w[1]-q.y)*k;q.h+=(w[2]-q.h)*k;q.flat=.72+.28*Math.cos(T()*3+i);}});}};
  const take=from=>{v.since=0;v.dealt=0;if(v.n>=P.max)return;v.n++;stats.tolls++;show(from);},drop=()=>{v.n=0;v.since=0;v.dealt=0;show();};
  return{kind:'toll',v,tick:()=>false,shape:(k,m)=>m,after(r){if(++v.since>P.every)take(null);return r;},landed(){take([player.x,player.y,1.1]);},
   taken(d,open){if(!v.n)return null;if(!open)return P.thin**v.n;v.dealt+=d;if(v.dealt>=S.e.maxHp*P.knock){v.dealt=0;v.n--;stats.knocked++;show();}return null;},
   busy:()=>false,parried:drop,leave:drop,inspect:()=>({toll:v.n})};},

 bait(S){const P=RULE.bait,N=()=>window.__STORYWORLD_SCENE_ATTACKS_R3050__?.kit?.now?.(),v={n:0,want:false,until:0,openTo:0,dealt:0},mine=()=>{const A=N();return A&&A.e===S.e&&A.name===P.name?A:null;};
  return{kind:'bait',v,
   tick(){const t=T();if(!(v.until>0)&&!(v.openTo>t))return false;/* 동전이 떠 있는 동안 그는 제자리에서 지켜본다 */S.ended=t;S.e.state='idle';S.e.moving=false;S.e.direction=facing(player.x-S.e.x,player.y-S.e.y);if(v.until>0){const A=mine();if(A)v.dealt=A.dealt;if(t>=v.until||!A){v.until=0;/* 고르지 않고 파고든 사람 앞에서 그가 빈다 */if(A&&!v.dealt&&Math.hypot(player.x-S.e.x,player.y-S.e.y)<=P.safe+.3){v.openTo=t+P.open;stats.seen++;pose(S.e,'gap',.2,.06,P.open-.26+.3);}S.rest=Math.max(t,v.openTo)+.35;}}return true;},
   shape:(k,m)=>m,after(r){if(++v.n<(P.every[S.stage]??2))return r;const Q=kit();if(!Q){v.n=0;return r;}v.n=0;Q.S.call4453=P.name;S.rootAt=0;v.want=true;return T()+.5;},
   spewed(){const A=v.want?mine():null;if(!A)return;v.want=false;v.dealt=0;v.until=T()+Math.max(...A.hits.map(h=>h.t))+.12;S.rest=v.until+.2;stats.baits++;pose(S.e,'call',1.6,.14,1);},
   taken:()=>null,lazy:()=>v.openTo>T(),hollow:()=>v.until>0||v.openTo>T(),busy:()=>v.until>0||v.openTo>T(),parried(){},leave(){v.n=0;v.want=false;v.until=v.openTo=0;const Q=kit();if(Q)Q.S.call4453=null;},inspect:()=>({bait:v.until>0,fooled:v.openTo>T()})};},

 crust(S){const P=RULE.crust,v={n:P.n,bareTo:0,growTo:0,dealt:0};
  /* 몸에 돋은 얼음. 등과 양 어깨에서 비스듬히 선다 */const at=i=>{const e=S.e,o=(i-1)*.62;return[e.x+o*.71-.1,e.y-o*.71-.1,1.5+(i===1?.75:.1)];};
  const show=()=>{const Q=kit();if(!Q)return;const C=Q.S.D.C,L=Q.things.filter(q=>q.kind==='r4454-crust');let broke=0;while(L.length>v.n){const q=L.pop();q.kind='r4454-shard';q.move=null;q.g=11;q.vh=2.6;q.vx=(q.x-S.e.x)*3+.4;q.vy=(q.y-S.e.y)*3+.4;q.spin=6;q.life=q.age+.7;q.out=.25;broke++;Q.spray(q.x,q.h,q.y,C.ice,5,4.2,{s:.22});}
   if(broke)G(()=>{Q.chime(9,.8);Q.noise(.14,.3,5200,1600,'highpass');});for(let i=L.length;i<v.n;i++){const p=at(i);Q.thing({x:p[0],y:p[1],h:p[2],cell:C.ice,s:1.05,rot:(i-1)*.5,in:.35,front:1,tint:[1.1,1.2,1.3],kind:'r4454-crust',i,move:q=>{if(!kit())return;const w=at(i);q.x=w[0];q.y=w[1];q.h=w[2];}});}};
  const bare=()=>{v.n=0;v.dealt=0;v.bareTo=T()+P.bare;stats.shells++;show();};
  return{kind:'crust',v,tick(){const t=T();if(v.growTo>0){if(t<v.growTo){S.e.state='idle';S.e.moving=false;return true;}v.growTo=0;v.n=P.n;v.dealt=0;show();}else if(!v.n&&t>=v.bareTo){v.growTo=t+P.grow;pose(S.e,'call',P.grow,.14,.5);S.rest=Math.max(S.rest,v.growTo+.2);G(()=>kit()?.noise(.1,.9,2400,700));return true;}else if(v.n)show();return false;},
   shape:(k,m)=>m,after:r=>r,taken(d,open){if(!v.n)return open?null:P.deep;if(!open)return P.thin;v.dealt+=d;if(v.dealt>=S.e.maxHp*P.knock&&!(v.cool>T())){v.dealt=0;v.cool=T()+.5;if(v.n>1){v.n--;show();}else bare();}return null;},
   busy:()=>v.growTo>0,hollow:()=>v.growTo>0,parried(){if(v.n)bare();},leave(){v.growTo=0;const Q=kit();if(Q&&S.e.hp<=0){v.n=0;show();}},inspect:()=>({crust:v.n,bare:v.n?0:Math.max(0,v.bareTo-T())})};},

 repay(S){const P=RULE.repay,v={heat:0,t:T(),last:T(),curl:0,pushed:0,loose:0,next:0,calm:0,dir:[1,0],z:0},
  /* 둘레의 눈보라와 그림자(R2957 ep1b06b)가 읽는 값: 1 조여듦, -1 가라앉음 */show=dt=>{const w=v.curl?1:v.loose>T()?-1:0;v.z+=(w-v.z)*(1-Math.exp(-dt*7));const Q=kit();if(Q)Q.S.repay=v.z;};
  return{kind:'repay',v,tick(){const t=T(),dt=Math.max(0,Math.min(.1,t-v.t)),e=S.e;v.t=t;v.heat=Math.max(0,v.heat-P.cool*dt);show(dt);const still=()=>{S.ended=t;e.state='idle';e.moving=false;return true;};
    if(v.loose>t)return still();
    if(v.curl){const a=t-v.curl;if(a>=P.tell){if(!v.pushed){v.pushed=t;const d=hyp(e,player)||1;v.dir=within(e,(player.x-e.x)/d,(player.y-e.y)/d,P.far);/* 가장자리라 옆으로 휘어 밀면 둘 사이가 덜 벌어진다 → 모자란 만큼 소년도 무대 안쪽으로 튕겨 난다 */v.slip=G(()=>{const c=window.__STORYWORLD_BOSS_ARENA_R431__.arena(e),x=e.x-player.x-v.dir[0]*P.far,y=e.y-player.y-v.dir[1]*P.far,l=Math.hypot(x,y)||1,need=d+P.gap-l;if(!c||need<=.05)return null;const q=Math.hypot(c.x-e.x,c.y-e.y)||1;let u=x/l+(c.x-e.x)/q,w=y/l+(c.y-e.y)/q;const m=Math.hypot(u,w)||1;u/=m;w/=m;const n=Math.min(P.slip,need/Math.max(.4,u*x/l+w*y/l));return[u*n,w*n];},null);G(()=>{const Q=kit(),C=Q.S.D.C;Q.spray(e.x,.5,e.y,C.flake,16,7,{s:.26,leaf:true});Q.spray(e.x,.4,e.y,C.ice,7,6,{s:.22});const b=Math.atan2(v.dir[1],v.dir[0]);for(let i=0;i<(Q.low()?4:7);i++){const g=b+(i-3)*.2,c=Math.cos(g),z=Math.sin(g),h=.35+(i%3)*.5;Q.strand({p:[Q.V(e.x+c*.5,h+.3,e.y+z*.5),Q.V(e.x+c*1.9,h+.55,e.y+z*1.9),Q.V(e.x+c*3.3,h+.35,e.y+z*3.3),Q.V(e.x+c*4.7,h,e.y+z*4.7)],row:Q.S.D.K.gale,w:.55,w1:.95,speed:8,flow:3.2,life:.62,rep:.3,a:.95,sway:.05,kind:'r4454-gust',i});}Q.whoosh(1.5);Q.rumble(.6,.6);});}
      /* 아프지 않게 밀어낸다: 처음에 세고 점점 약해진다 */const k=(a-P.tell)/P.push;if(k<1&&player.hp>0)moveActor(player,v.dir[0]*P.far*2*(1-k)*dt/P.push,v.dir[1]*P.far*2*(1-k)*dt/P.push,.27);if(k<1&&v.slip)moveActor(e,v.slip[0]*2*(1-k)*dt/P.push,v.slip[1]*2*(1-k)*dt/P.push,e.combatProfile?.bodyBlock?.r||.52);if(k>=1.15){v.curl=0;v.pushed=0;v.heat=0;v.next=t+P.rest;S.rest=t+.5;stats.repaid++;}}return still();}
    if(!S.atk){if(v.heat>=(P.heat[S.stage]??6)&&t>=v.next){v.curl=t;pose(S.e,'call',P.tell,P.push,.6);G(()=>kit()?.noise(.16,P.tell,300,1500));return still();}
     if(v.struck&&t-v.last>=P.wait&&hyp(e,player)<4.5&&t>=v.calm){/* 베다가 손을 멈춘 사람에게만 */v.struck=false;v.loose=t+P.open;pose(S.e,'gap',.2,.06,P.open);v.calm=t+P.open+P.rest;S.rest=v.loose+.3;stats.loosed++;G(()=>kit()?.chime(2,.7));return still();}}return false;},
   shape:(k,m)=>m,after:r=>r,taken(){const t=T();if(!(t-v.last<.11)&&!v.curl&&!(v.loose>t))v.heat++;v.last=t;v.struck=true;return null;},
   lazy:()=>v.loose>T(),hollow:()=>!!v.curl||v.loose>T(),busy:()=>!!v.curl||v.loose>T(),parried(){v.heat=0;},leave(){v.heat=v.curl=v.pushed=v.loose=0;v.last=T();const Q=kit();if(Q)Q.S.repay=0;},inspect:()=>({curl:!!v.curl,loose:v.loose>T(),heat:v.heat})};},

 temper(S){const P=RULE.temper,v={n:0,at:0,dealt:0,blown:false};
  /* 달아오른 만큼 등 뒤로 오르는 불꽃. 꽂아 둔 동안에는 잦아들었다가, 터지기 전에 크게 부푼다 */const lay=(s,i)=>{const Q=kit();if(!Q)return;const e=S.e,t=T(),el=v.at?t-v.at:-1,k=el<0?1:el<P.plant?1-.75*Math.min(1,el/P.plant):.25+1.5*Math.min(1,(el-P.plant)/P.tell),o=(i-(v.n-1)/2)*.42,x=e.x-.34+o*.71,y=e.y-.34-o*.71,h=(1.9+.22*v.n)*(.55+.45*k);s.p.forEach((p,j)=>{const u=j/3;p[0]=x+o*.3*u;p[1]=.5+h*u;p[2]=y-o*.3*u;});s.w=.34+.1*k;s.a=Math.min(1,.35+.6*k);};
  const show=()=>{const Q=kit();if(!Q)return;const L=Q.strands.filter(q=>q.kind==='r4455-heat');while(L.length>v.n)L.pop().life=0;for(let i=L.length;i<v.n;i++){const s=Q.strand({p:[0,1,2,3].map(()=>Q.V(S.e.x,1,S.e.y)),row:Q.S.D.K.flame,w:.42,w1:.1,grow:1,speed:6,flow:1.9,rep:.3,add:.4,a:.9,sway:.06,kind:'r4455-heat',i,front:0});if(s)L.push(s);}L.forEach(lay);};
  const cold=()=>{v.n=0;v.at=0;v.dealt=0;v.blown=false;show();};
  return{kind:'temper',v,tick(){const t=T();show();if(!v.at)return false;const el=t-v.at,e=S.e;S.ended=t;e.state='idle';e.moving=false;if(el<P.plant)return true;
    if(v.dealt>=e.maxHp*P.cool){/* 식을 만큼 베였다: 김만 오른다 */stats.cooled=(stats.cooled||0)+1;G(()=>{const Q=kit();Q.spray(e.x,.4,e.y,Q.S.D.C.ash,10,3,{s:.3,leaf:true});Q.noise(.14,.7,5200,1400,'highpass');});cold();S.rest=t+.9;return true;}
    if(!v.blown){v.blown=true;G(()=>kit().noise(.2,P.tell,300,1800));}if(el<P.plant+P.tell){const Q=kit();if(Q&&Math.floor(el*14)!==Math.floor((el-.034)*14)){const a=el*41;Q.spray(e.x+Math.cos(a)*P.r,.15,e.y+Math.sin(a)*P.r,Q.S.D.C.spark,2,2.4,{s:.2,add:.6,flat:.6});}return true;}
    stats.blasts=(stats.blasts||0)+1;G(()=>{const Q=kit();for(let i=0;i<(Q.low()?6:10);i++){const a=i/10*6.283,c=Math.cos(a),z=Math.sin(a);Q.strand({p:[Q.V(e.x+c*.5,0,e.y+z*.5),Q.V(e.x+c*1,1.1,e.y+z*1),Q.V(e.x+c*1.5,1.5,e.y+z*1.5),Q.V(e.x+c*P.r,.5,e.y+z*P.r)],row:Q.S.D.K.flame,w:.8,w1:.2,speed:9,life:.55,flow:2.2,rep:.3,add:.4,a:.95,sway:.05,kind:'r4455-blast',i});}Q.spray(e.x,.4,e.y,Q.S.D.C.char,10,5,{s:.28});Q.thump(1.4);Q.rumble(1,.9);});
    if(player.hp>0&&!(player.invincible>0)&&hyp(e,player)<=P.r)G(()=>hurt(e.damage*P.burst,{kind:'r4455-blast',source:e,enemy:e}));cold();S.rest=t+1;return true;},
   shape:(k,m)=>v.n?{...m,k:m.k*(1+P.hard*v.n),recovery:m.recovery+P.slow*v.n}:m,
   after(r){if(v.at)return r;v.n++;show();if(v.n<P.max)return r;v.at=T();v.dealt=0;stats.plants=(stats.plants||0)+1;pose(S.e,'gap',.3,.1,P.plant+.3);G(()=>{const Q=kit();Q.clank(1.3);Q.spray(S.e.x,.2,S.e.y,Q.S.D.C.spark,8,4,{s:.22,add:.6,flat:.6});});return T()+P.plant+P.tell+.5;},
   taken(d){if(v.at&&T()-v.at<P.plant)v.dealt+=d;return null;},lazy:()=>!!v.at&&T()-v.at<P.plant,hollow:()=>!!v.at,busy:()=>!!v.at,parried:cold,leave:cold,inspect:()=>({hot:v.n,planted:!!v.at&&T()-v.at<P.plant,flaring:!!v.at&&T()-v.at>=P.plant})};},

 shift(S){const P=RULE.shift,N=()=>window.__STORYWORLD_SCENE_ATTACKS_R3050__?.kit?.now?.(),v={n:0,want:null,until:0,openTo:0},mine=()=>{const A=N();return A&&A.e===S.e&&P.name.includes(A.name)?A:null;};
  return{kind:'shift',v,tick(){const t=T();if(!(v.until>0)&&!(v.openTo>t))return false;S.ended=t;S.e.state='idle';S.e.moving=false;if(v.until>0){S.e.direction=facing(player.x-S.e.x,player.y-S.e.y);if(t>=v.until||!mine()){v.until=0;/* 짐승이 몸에서 빠져나간 동안 그는 사람일 뿐이다 */v.openTo=t+P.open;stats.shifts=(stats.shifts||0)+1;pose(S.e,'gap',.2,.06,P.open);S.rest=v.openTo+.35;}}return true;},
   shape:(k,m)=>m,after(r){if(++v.n<(P.every[S.stage]??2))return r;const Q=kit();v.n=0;if(!Q)return r;v.want=P.name[Math.min(2,S.stage)];Q.S.call4453=v.want;S.rootAt=0;return T()+.5;},
   spewed(){const A=v.want?mine():null;if(!A)return;v.want=null;v.until=T()+Math.max(...A.hits.map(h=>h.t))+.1;S.rest=v.until+.2;pose(S.e,'call',Math.min(...A.hits.map(h=>h.t)),.14,.6);},
   taken:()=>null,lazy:()=>v.openTo>T(),hollow:()=>v.until>0||v.openTo>T(),busy:()=>v.until>0||v.openTo>T(),parried(){},leave(){v.n=0;v.want=null;v.until=v.openTo=0;const Q=kit();if(Q)Q.S.call4453=null;},inspect:()=>({beast:v.until>0,human:v.openTo>T()})};},

 puppet(S){const P=RULE.puppet,v={dealt:0,at:0,up:false,tense:false},slack=k=>{const Q=kit();if(Q)Q.S.slack=k;};
  return{kind:'puppet',v,tick(){const t=T(),e=S.e;if(!v.at){if(v.dealt<e.maxHp*P.fall)return false;v.at=t;v.dealt=0;v.tense=false;stats.falls=(stats.falls||0)+1;slack(1);G(()=>window.__STORYWORLD_BOSS3D_R1590__.act(e,'stagger',{hold:P.down+P.jerk*.5}));G(()=>{const Q=kit();Q.clank(.9);Q.thump(.9);});}
    const el=t-v.at;S.ended=t;e.state='idle';e.moving=false;if(el<P.down)return true;if(!v.tense){v.tense=true;slack(-1);G(()=>{const Q=kit();for(const s of Q.of(Q.strands,'cable'))Q.pluck(s,.1);Q.spray(e.x-.4,1.5,e.y-.4,Q.S.D.C.spark,10,4.4,{s:.22,add:.6,flat:.6});Q.noise(.2,P.jerk,240,1400);Q.rumble(.5,.5);});}
    if(el<P.down+P.jerk)return true;v.at=0;v.up=true;slack(0);S.rest=t;stats.raised=(stats.raised||0)+1;return false;},
   /* 일으켜지자마자 친다 */pick(){if(!v.up)return null;v.up=false;return 'twin';},shape:(k,m)=>m,after:r=>r,taken(d){if(!v.at)v.dealt+=d;return null;},lazy:()=>!!v.at&&T()-v.at<P.down,hollow:()=>!!v.at,busy:()=>!!v.at||v.up,
   parried(){v.dealt+=S.e.maxHp*P.odd;},leave(){v.at=0;v.dealt=0;v.up=false;slack(0);},inspect:()=>({fallen:!!v.at&&T()-v.at<P.down,pulled:!!v.at&&T()-v.at>=P.down})};},

 seize(S){const P=RULE.seize,v={held:[]};
  const show=()=>{const Q=kit();if(!Q)return;const L=Q.things.filter(q=>q.kind==='r4457-held');while(L.length>v.held.length){const q=L.pop();q.kind='r4457-freed';q.move=null;q.g=9;q.vh=2;q.spin=5;q.life=q.age+.6;q.out=.25;G(()=>Q.spray(q.x,q.h,q.y,Q.S.D.C.glass,4,3.4,{s:.18}));}
   for(let i=L.length;i<v.held.length;i++){/* 그의 얼굴이 뜬 화면이 기술을 쥐고 영웅 머리 위를 맴돈다 */Q.thing({x:S.e.x,y:S.e.y,h:2.2,cell:Q.S.D.C.calm,s:.95,in:.08,front:1,tint:[1.35,1.45,1.5],kind:'r4457-held',i,move:(q,dt)=>{if(!kit())return;const k=1-Math.exp(-dt*7),/* 머리 위는 보스의 몸에 가려 어깨 옆에 */o=(i%2?-1:1)*1.05;q.x+=(player.x+o*.71-q.x)*k;q.y+=(player.y-o*.71-q.y)*k;q.h+=(1.45+Math.sin(T()*3+i)*.06-q.h)*k;q.flat=1;}});}};
  const free=all=>{const t=T();let n=0;v.held=v.held.filter(h=>{const same=G(()=>h.room===room&&h.hero===player.hero,false);if(!all&&h.until>t&&same)return true;if(h.hero===player.hero){/* 걸어 둔 만큼만 되돌린다 */if(h.k==='q')player.specialCD=Math.max(0,h.was-t);else{const R9=player.storyWER?.ready;if(R9)R9[h.hero+':'+h.k]=h.was;}n++;}return false;});
   /* 재사용 시간을 늘리는 다른 규칙(R663)이 잠긴 때를 다시 늘리지 않게 틱마다 제 때로 */for(const h of v.held){if(h.k==='q')player.specialCD=h.until-t;else player.storyWER.ready[h.hero+':'+h.k]=h.until;}if(n)stats.freed=(stats.freed||0)+n;show();};
  return{kind:'seize',v,tick:()=>false,every(){free(false);},shape:(k,m)=>m,after:r=>r,
   /* 맞히면 하나를 거둔다: 지금 쓸 수 있는 것 가운데 가장 아끼는(큰) 것부터 */landed(){if(v.held.length>=P.max)return;const t=T(),now9=slots(),k=['r','e','w','q'].find(k=>!v.held.some(h=>h.k===k)&&now9[k]<=t+.05&&G(()=>k==='q'||window.__STORYWORLD_WER__.defs[player.hero][k],true));if(!k)return;const until=t+P.lock;G(()=>{if(k==='q')player.specialCD=P.lock;else{(player.storyWER??={ready:{},buffs:{}}).ready[player.hero+':'+k]=until;}});v.held.push({k,until,was:now9[k],hero:player.hero,room});stats.seized=(stats.seized||0)+1;G(()=>{const Q=kit();Q.chime(1,.8);Q.noise(.08,.3,900,300);});show();},
   taken:()=>null,parried(){free(true);},leave(){free(true);},inspect:()=>({held:v.held.map(h=>h.k).join('')})};},

 boot(S){const P=RULE.boot,N=()=>window.__STORYWORLD_SCENE_ATTACKS_R3050__?.kit?.now?.(),v={n:0,t:T(),dealt:0,want:false,until:0,openTo:0},mine=()=>{const A=N();return A&&A.e===S.e&&A.name===P.name?A:null;};
  /* 머리 위의 불러오기 막대 */const show=()=>{const Q=kit();if(!Q)return;const C=Q.S.D.C;let L=Q.things.filter(q=>q.kind==='r4459-bar');for(let i=L.length;i<P.n;i++){const at=()=>{const o=(i-(P.n-1)/2)*.36;return[S.e.x+o*.71,S.e.y-o*.71,2.95];},p=at(),q=Q.thing({x:p[0],y:p[1],h:p[2],cell:C.ice,s:.48,rot:0,in:.2,front:1,tint:[.3,.36,.42],kind:'r4459-bar',i,move:q=>{if(!kit())return;const w=at(),on=i<Math.floor(v.n+1e-6),hot=v.n>=P.n||v.until>0;q.x=w[0];q.y=w[1];q.h=w[2];q.rot=0;const g=hot?1.7+.5*Math.sin(T()*22):1.25;q.tint=on?[.75*g,1.25*g,1.35*g]:[.26,.31,.36];q.s=on?.54:.42;}});if(q)L.push(q);}};
  return{kind:'boot',v,tick(dt){const t=T();show();if(v.openTo>t){S.ended=t;S.e.state='idle';S.e.moving=false;v.t=t;return true;}if(v.until>0){S.ended=t;S.e.state='idle';S.e.moving=false;S.e.direction=facing(player.x-S.e.x,player.y-S.e.y);v.t=t;if(t>=v.until||!mine()){v.until=0;v.n=0;v.openTo=t+P.open;S.rest=v.openTo+.3;pose(S.e,'gap',.2,.06,P.open);}return true;}
    if(v.want){v.t=t;return false;}const was=Math.floor(v.n);v.n=Math.min(P.n,v.n+Math.max(0,Math.min(6,t-v.t))*P.n/(P.full[S.stage]??P.full[0]));v.t=t;if(Math.floor(v.n)>was)G(()=>kit().chime(Math.floor(v.n)-1,.35));if(v.n>=P.n){const Q=kit();if(Q){v.want=true;Q.S.call4453=P.name;S.rootAt=0;S.rest=Math.max(S.rest,t+.5);stats.boots=(stats.boots||0)+1;G(()=>Q.rumble(.7,.5));}else v.n=0;}return false;},
   shape:(k,m)=>m,after:r=>r,spewed(){const A=v.want?mine():null;if(!A)return;v.want=false;v.until=T()+Math.max(...A.hits.map(h=>h.t))+.1;S.rest=v.until+.2;pose(S.e,'call',Math.min(...A.hits.map(h=>h.t)),.14,.6);},
   /* 베이면 막대가 밀린다 */taken(d){if(v.until>0||v.want||v.openTo>T())return null;v.dealt+=d;while(v.dealt>=S.e.maxHp*P.back){v.dealt-=S.e.maxHp*P.back;if(v.n>0){v.n=Math.max(0,v.n-1);stats.pushed=(stats.pushed||0)+1;}}return null;},
   lazy:()=>v.openTo>T(),hollow:()=>v.until>0||v.openTo>T(),busy:()=>v.until>0||v.openTo>T(),parried(){v.n=Math.max(0,v.n-3);},leave(){v.n=0;v.dealt=0;v.want=false;v.until=v.openTo=0;const Q=kit();if(Q)Q.S.call4453=null;},inspect:()=>({load:v.n,booting:v.until>0,empty:v.openTo>T()})};},

 learn(S){const P=RULE.learn,v={sum:{},known:null,other:0,key:'a',keyAt:-9,was:rest(),last:T(),link:false,cut:false,memAt:-9,self:false};
  const key=()=>T()-v.keyAt<1.4?v.key:'a',mem=(life,n=2)=>G(()=>{const Q=kit(),e=S.e,p=player;for(let i=0;i<n;i++)Q.strand({p:[Q.V(p.x-.1,1.1,p.y-.1),Q.V(p.x+(e.x-p.x)*.3+(i-1)*.6,1.8+i*.25,p.y+(e.y-p.y)*.3-(i-1)*.6),Q.V(p.x+(e.x-p.x)*.7+(i-1)*.5,1.9+i*.2,p.y+(e.y-p.y)*.7-(i-1)*.5),Q.V(e.x,1.35,e.y)],row:Q.S.D.K.memory,w:.34,rep:.24,flow:1.6,sway:.03,speed:5,add:.35,life,kind:'r4459-memory',i});});
  /* 읽힌 기술: 그의 둘레에 내 움직임의 환영이 떠 있다 */const show=()=>{const Q=kit();if(!Q)return;const L=Q.things.filter(q=>q.kind==='r4459-copy');if(!v.known){for(const q of L){q.life=q.age+.2;q.kind='gone';}return;}if(L.length)return;const C=Q.S.D.C;/* 몸 뒤는 가려서 안 보인다 → 그의 오른쪽 곁 */Q.thing({x:S.e.x+.95,y:S.e.y-.95,cell:v.known==='a'?C.slash:C.raise,s:1.75,base:true,rise:1,in:.3,a:.72,front:0,tint:[.8,1.15,1.3],kind:'r4459-copy',i:0,move:(q,dt)=>{const k=1-Math.exp(-dt*6);q.x+=(S.e.x+.95-q.x)*k;q.y+=(S.e.y-.95-q.y)*k;}});};
  const forget=()=>{v.known=null;v.sum={};v.other=0;show();};
  const sense=()=>{const now9=rest();for(const k of['q','w','e','r'])if(now9[k]>v.was[k]+.4&&now9[k]<300){v.key=k;v.keyAt=T();}v.was=now9;};
  return{kind:'learn',always:true,v,every:sense,tick(dt){const t=T(),e=S.e,d=hyp(e,player);
    if(v.link){if(d>P.near+.5||v.cut||!(player.hp>0)){v.link=false;v.cut=false;v.last=t;S.rest=t+.6;return false;}S.ended=t;e.state='idle';e.moving=false;if(!(t-v.memAt<.5)){v.memAt=t;mem(.8,3);G(()=>kit().chime(2+Math.floor(t*2)%5,.4));}v.self=true;try{hitEnemy(e,e.maxHp*P.drain*Math.max(0,Math.min(.1,dt)),{kind:'r4459-link'});}finally{v.self=false;}return true;}
    /* 마지막에는 검을 내려놓고 곁에 머무는 것만으로 이어진다 */if(S.stage>=2&&d<=P.near&&player.hp>0&&t-v.last>=P.calm){v.link=true;v.cut=false;v.memAt=-9;stats.links=(stats.links||0)+1;forget();G(()=>kit().whoosh(.9));pose(e,'gap',.2,.06,3);return true;}return false;},
   shape:(k,m)=>m,after:r=>r,
   taken(d){if(v.self)return null;sense();const k=key();v.last=T();if(v.link)v.cut=true;if(v.known===k){stats.read=(stats.read||0)+1;return P.thin;}if(v.known){v.other+=d;if(v.other>=S.e.maxHp*P.other)forget();}v.sum[k]=(v.sum[k]||0)+d;if(!v.known&&v.sum[k]>=S.e.maxHp*P.need){v.known=k;v.other=0;v.sum={};stats.learned=(stats.learned||0)+1;mem(.7);show();G(()=>{const Q=kit();Q.noise(.08,.35,3200,900,'bandpass');Q.chime(5,.5);});}return null;},
   lazy:()=>v.link,hollow:()=>v.link,busy:()=>v.link,parried:forget,leave(){forget();v.link=false;v.last=T();},inspect:()=>({known:v.known,linked:v.link})};},

 feast(S){const P=RULE.feast,v={n:0,spewTo:0,thinTo:0,size:1,t:T()},thin=()=>v.spewTo>T()?0:Math.max(0,v.thinTo-T());
  /* 삼키는 음식은 그 장면의 것(고기·접시). 입으로 빨려 들어간다 */const eat=()=>{const Q=kit();if(!Q)return;const C=Q.S.D.C;for(let i=0;i<3;i++){const a=T()*41+i*2.1,r=2.2+.9*(Math.sin(T()*97+i*3)*.5+.5);Q.thing({x:S.e.x+Math.cos(a)*r,y:S.e.y+Math.sin(a)*r,h:.5,cell:[C.food,C.plate,C.meat][i],s:i===2?.5:.62,rot:0,spin:(i-1)*5,in:.08,life:.62,out:.1,kind:'r4449-eat',i,move:(q,dt)=>{const k=1-Math.exp(-dt*(3+q.age*16));q.x+=(S.e.x-q.x)*k;q.y+=(S.e.y-q.y)*k;q.h+=(1.5-q.h)*k;}});}G(()=>Q.noise(.14,.5,520,120));};
  return{kind:'feast',chains:true,v,
   /* 몸의 크기: 삼킬 때마다 커지고 토하면 홀쭉해진다. 그리는 쪽(R4480 paint)이 장면마다 묻는다 */size(){const t=T(),dt=Math.max(0,Math.min(.1,t-v.t));v.t=t;const w=thin()>0?P.small:1+P.grow*(v.spewTo>t?P.max*(v.spewTo-t)/P.spew:v.n);v.size+=(w-v.size)*(1-Math.exp(-dt*6));return v.size;},
   tick(){if(!(thin()>0))return false;S.e.state='idle';S.e.moving=false;return true;},
   shape(k,m){return v.n?{...m,recovery:m.recovery+P.drag*v.n}:m;},
   after(rest){if(v.thinTo>T())return rest;v.n++;stats.eaten++;eat();if(v.n<P.max)return T()+(rest-T())*P.hunger;/* 가득 참: 둘레의 위장이 토해 내고(이 싸움이 장식 공격을 부른다) 그 뒤 홀쭉해진다 */S.rootAt=0;v.full=true;return T()+.35;},
   /* 장식 공격이 시작되면 */spewed(){if(!v.full)return;v.full=false;v.n=0;stats.spews++;v.spewTo=T()+P.spew;v.thinTo=v.spewTo+P.thin;S.rest=Math.max(S.rest,v.thinTo+.2);},
   taken:()=>null,lazy:()=>thin()>0,hollow:()=>v.thinTo>T(),busy:()=>false,parried(){},leave(){v.n=0;v.full=false;v.spewTo=v.thinTo=0;},inspect:()=>({fed:v.n,thin:thin()})};}};
/* 보스 이름표 → 특성 */
const WHO={'b02-boss':'pile','b03-boss':'gaze','mb-ep1b04':'metro','b04-boss':'feast','mb-ep1b05':'spot','b05-boss':'tug','mb-ep1b06':'toll','b06-boss':'bait','mb-ep1b06b':'crust','b06b-boss':'repay','mb-ep1b07':'temper','b07-boss':'shift','mb-ep1b08':'puppet','b08-boss':'seize','mb-ep1b09':'boot','b09-boss':'learn'};
function of(S,key){now=null;if(!on)return null;const k=WHO[key];if(!k)return null;try{const t=TRAITS[k](S);now={e:S.e,t};return t;}catch(e){fail(e);return null;}}
/* 다른 파일이 특성을 더할 때 쓰는 손(R4484) */
const N=()=>window.__STORYWORLD_SCENE_ATTACKS_R3050__?.kit?.now?.(),still=S=>{S.ended=T();S.e.state='idle';S.e.moving=false;S.e.direction=facing(player.x-S.e.x,player.y-S.e.y);};
const call=(S,name)=>{const Q=kit();if(!Q)return false;Q.S.call4453=name;S.rootAt=0;return true;},mine=(S,name)=>{const A=N();return A&&A.e===S.e&&A.name===name?A:null;};
/* 방금 벤 것이 어느 기술이었나 */const sensor=()=>{const v={key:'a',at:-9,was:rest()},sense=()=>{const n=rest();for(const k of['q','w','e','r'])if(n[k]>v.was[k]+.4&&n[k]<300){v.key=k;v.at=T();}v.was=n;};return{sense,key:()=>(sense(),T()-v.at<1.4?v.key:'a')};};
const add=(kind,rule,make)=>{if(TRAITS[kind])return;RULES[kind]=rule;TRAITS[kind]=S=>{const t=make(S);t.kind=kind;return t;};},who=o=>{for(const k of Object.keys(o))WHO[k]??=o[k];};
const set=v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)now=null;return on;};
window.__STORYWORLD_BOSS_TRAIT_R4448__=Object.freeze({revision:'R4448',RULE:RULES,WHO,add,who,kit:{kit,T,G,hyp,pose,stats,still,call,mine,sensor,within},of,set,fail,live:()=>now?.t||null,/* R4509 지워지는 몸: 몸(또는 그 id)이 보이는 몫 */veil:e=>{const n=now;return on&&n?.t?.veil&&e!=null&&(n.e===e||String(n.e.id)===String(e))&&n.e.hp>0?G(()=>Math.max(0,Math.min(1,n.t.veil())),1):1;},/* 지금 몸의 크기(없으면 1) */swell:e=>on&&now?.e===e&&now.t.size&&e.hp>0?G(()=>now.t.size(),1):1,inspect:()=>({on,trait:now?.t.kind||null,...stats,...(now?.t.inspect()||{}),lastError})});
})();
