/* R4448 보스마다 하나뿐인 고유 특성 — 사용자 2027-01-01 "뒤쪽까지 각각 보스 고유 특성 서사에 맞게 새방식도 개선 적용해".
 * 둘만의 싸움(R4093)은 몸과 무기가 달라도 박자의 틀이 같았다. 여기 한 줄이 그 보스의 박자를 바꾼다. 정본에서 읽히는 것만 쓴다.
 *  pile  쌓임 · 나태에 잠식된 남자: 치기를 미루고 드러눕듯 쉰다. 미룬 것이 둘 쌓이면 쉬지 않고 셋을 이어 치고, 지쳐 오래 빈다. 미루는 동안 베면 쌓인 것이 떨어진다.
 *        정본 "오랫동안 미뤄 둔 시간이 한꺼번에 쏟아지는 것 같았다". 미룬 만큼 냉장고·소파·침대가 쓰레기 더미에서 떠오른다.
 *  gaze  시선 · 레비아탄: 보던 곳만 본다. 옆으로 돌면 늦게 따라오고, 보지 않는 쪽은 깊이 베인다. 정본 "내가 움직여도 그녀의 시선은 옮겨 오지 않았다".
 * boss-duel-r4093.js 가 묻는다: of(key) → 싸움 하나의 특성 { tick 쉬는 동안(참이면 이번 장면은 특성이 쥔다) · shape 이번 동작의 때 · after 다음까지 쉬는 때 · taken 받는 피해 · aim 겨눌 각 · turn 몸 돌리는 빠르기 · lazy 지금 빈틈인가 · busy 이어 치는 중인가 · parried · leave }.
 * 피해·체력은 안 건드린다. 끄기: localStorage 'storyworld.r4448.trait'='off' */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_TRAIT_R4448__)return;
const KEY='storyworld.r4448.trait',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},T=()=>G(()=>time,0);
let on=G(()=>localStorage.getItem(KEY),null)!=='off',lastError=null,now=null;const stats={postponed:0,bursts:0,knocked:0,errors:0},fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const arc=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),kit=()=>{const Q=window.__STORYWORLD_BOSS_SCENES_R2951__?.kit;return Q?.S&&Q.S.e===now?.e?Q:null;};
const RULE=Object.freeze({
 /* max 몇까지 쌓나 · lazy 미루는 때(초) · odds 친 뒤에 미룰 몫 · quick 이어 칠 때 사이 · cut 이어 칠 때 남기는 빈틈 · tired 마지막 뒤에 더 비는 때 · knock 하나를 떨어뜨리는 피해(최대 체력의 몫) */
 pile:Object.freeze({max:2,lazy:1.7,odds:.62,quick:.12,cut:.3,tired:.9,knock:.018}),
 /* idle 쉴 때, wind 예고 동안 몸이 도는 빠르기(초당 라디안) · see 이 안에 들어와야 친다 · blind 이보다 비켜난 쪽은 깊이 베인다 */
 gaze:Object.freeze({idle:2.1,wind:.7,see:.85,blind:1.25,deep:2.6})});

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
   taken(){return Math.abs(arc(cur(),to()))>P.blind?P.deep:null;},parried(){},leave(){v.g=to();},inspect:()=>({gaze:cur()})};}};
/* 보스 이름표 → 특성 */
const WHO=Object.freeze({'b02-boss':'pile','b03-boss':'gaze'});
function of(S,key){now=null;if(!on)return null;const k=WHO[key];if(!k)return null;try{const t=TRAITS[k](S);now={e:S.e,t};return t;}catch(e){fail(e);return null;}}
const set=v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)now=null;return on;};
window.__STORYWORLD_BOSS_TRAIT_R4448__=Object.freeze({revision:'R4448',RULE,WHO,of,set,fail,inspect:()=>({on,trait:now?.t.kind||null,...stats,...(now?.t.inspect()||{}),lastError})});
})();
