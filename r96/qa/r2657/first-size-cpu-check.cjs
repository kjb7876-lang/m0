// R2657 처음 만난 보스가 자라 보이지 않는다: 제 크기를 표(tall)나 지난 싸움의 기록에서 먼저 알고 첫 장면부터 그 키로 선다(Node, GPU 없음).
//  보스 배율(R1435)은 일반 몹과 보스의 2D 키를 여러 장 잰 뒤에야 정해져서, 전에는 새 3D 가 처음 1초 동안 25~33% 자랐다(대수문장 02 1.31→1.63, 사이보그 교주 1.26→1.67).
'use strict';
const {stage}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const KEY='storyworld.r2657.bossH',ON={'storyworld.r1396.mob3d':'on'},ROOM=()=>({id:'kair06',layer:'STORY',enemies:[]}),PATH='assets/r1395/029-fallen-angel-knight/walk_down.webp',r3=x=>+x.toFixed(3);
/** 게임이 잰 그대로: 처음 .22초는 배율을 모르고, 그 뒤 .7초쯤에 걸쳐 full 까지 자란다. t 초의 2D 기준 키(점) */
const grow=(from,full)=>t=>t<.22?from:full-(full-from)*Math.exp(-(t-.22)*6);
/** 보스를 처음 만나 secs 초 동안의 3D 크기 줄 */
async function meet(o={}){const S=await stage({kid:'gate02',room:ROOM(),storage:{...ON,...(o.store||{})},noStore:o.noStore,tall:true}),K=S.W.__STORYWORLD_BOSS3D_TALL_R2657__||{};const e=S.boss({name:'대수문장 02',...(o.boss||{})}),ref=o.ref||grow(140,190),dt=o.dt||1/30,art=t=>o.noRef?{h:ref(t),path:PATH.replace('029-fallen-angel-knight','033-great-gatekeeper-02')}:{ref:ref(t),h:ref(t),h0:ref(t),path:PATH};
 /* 모델이 이미 실려 있는 방(미리 받기 끝)에서 처음 보이는 순간부터 잰다 */const L0=await S.ready(e);if(!L0)return {S,bad:true};const L=S.live();L.eid=null;L.scale=0;L.target=0;const t0=S.W.time,R=[];if(o.sized)S.W.__STORYWORLD_MOB_DIR_ART_R1377__={sized35:()=>o.sized(S.W.time-t0)};
 while(S.W.time-t0<(o.secs||3)){const t=S.W.time-t0;S.draw(dt,e,art(t));o.each?.(t,e,S);R.push([t,S.live().scale,S.live().target]);}return {S,e,R,K};}
const spread=R=>{const s=R.map(r=>r[1]);return Math.max(...s)/Math.min(...s)-1;},jump=R=>Math.max(...R.slice(1).map((r,i)=>Math.abs(r[1]/R[i][1]-1)));
(async()=>{
 const plain=await meet({store:{[KEY]:JSON.stringify({v:1,h:{}})}});if(plain.bad){ok(false,'대수문장 02 가 새 3D 로 섬');process.exit(1);}
 const full=plain.R.at(-1)[2];ok(full>2,'다 자란 키(칸)',r3(full));
 const memo=h=>({[KEY]:JSON.stringify({v:1,h:{gate02:h}})});
 const known=await meet({store:memo(full)});ok(spread(known.R)<.03,'제 키를 알면 첫 장면부터 끝까지 같은 크기(3% 안)',r3(spread(known.R)));
 ok(Math.abs(known.R[0][1]/known.R.at(-1)[1]-1)<.03,'첫 장면의 크기가 다 잰 크기와 같음',[r3(known.R[0][1]),r3(known.R.at(-1)[1])]);
 const near=await meet({store:memo(full*1.06)});ok(jump(near.R)<.02,'기록이 조금 달라도(6%) 한 장면에 툭 바뀌지 않음',r3(jump(near.R)));ok(Math.abs(near.R.at(-1)[1]/known.R.at(-1)[1]-1)<.02,'기록이 달라도 끝에는 잰 크기로 섬',r3(near.R.at(-1)[1]/known.R.at(-1)[1]));
 const slow=await meet({store:memo(full),dt:.1});ok(spread(slow.R)<.03,'느린 기기(초당 10장)에서도 자라지 않음',r3(spread(slow.R)));
 for(const [m,v] of [['글자가 깨진 기록','{"v":1,'],['엉뚱한 값',JSON.stringify({v:1,h:{gate02:-3}})],['터무니없이 큰 값',JSON.stringify({v:1,h:{gate02:900}})]]){const q=await meet({store:{[KEY]:v},secs:6});ok(!q.bad&&Math.abs(q.R.at(-1)[1]/known.R.at(-1)[1]-1)<.02&&q.R.every(r=>r[1]>0&&r[1]<4),m+'이어도 잰 크기로 섬',r3(q.R.at(-1)[1]));}
 const no=await meet({noStore:true,secs:6});ok(!no.bad&&Math.abs(no.R.at(-1)[1]/known.R.at(-1)[1]-1)<.02,'저장소가 막혀도 싸움이 됨');
 const first=await meet({store:{[KEY]:JSON.stringify({v:1,h:{}})},secs:4}),kept=JSON.parse(first.S.store[KEY]||'{}').h?.gate02;ok(Math.abs(kept/first.R.at(-1)[2]-1)<.02,'한 번 싸우면 제 키를 적어 둠',kept);
 const hurt=await meet({store:{[KEY]:JSON.stringify({v:1,h:{}})},secs:4,boss:{hp:200}}),k2=JSON.parse(hurt.S.store[KEY]||'{}').h?.gate02;ok(k2===undefined,'뒤 단계(체력이 적을 때)의 커진 키는 적지 않음',k2??null);
 /* 그림을 받는 동안(페르소나는 영웅마다 그림이 다르다) 2D 키를 못 재면 2~3초 동안 배율이 안 붙는다: 재는 쪽(R1377 sized35)이 다 쟀다고 할 때까지 제 키로 버틴다 */
 const late=t=>t<2.6?140:190-50*Math.exp(-(t-2.6)*6),wait=await meet({store:memo(full),ref:late,secs:5,sized:t=>t>=2.6});ok(spread(wait.R)<.03,'2.6초 뒤에야 크기를 알게 돼도 자라거나 줄지 않음',r3(spread(wait.R)));
 const never=await meet({store:memo(full),ref:()=>140,secs:5,sized:()=>false});ok(spread(never.R)<.03,'끝내 재지 못하면 제 키 그대로',r3(spread(never.R)));
 const off=await meet({store:memo(full),ref:()=>140,secs:7,sized:()=>true});ok(Math.abs(off.R.at(-1)[2]*known.R.at(-1)[1]/known.R.at(-1)[2]/off.R.at(-1)[1]-1)<.02&&jump(off.R)<.06,'다 잰 크기가 정말 다르면 그 크기로 부드럽게 옮김',r3(jump(off.R)));
 /* 표의 키와 이번에 잰 키가 12% 다르면(먼저 만난 일반 몹이 달라서) 눈에 안 띄게 천천히 옮긴다 */
 const far=await meet({store:memo(full*.88),ref:()=>190,secs:9}),in1=Math.max(...far.R.map((r,i)=>{const q=far.R.find(x=>x[0]>=r[0]+.5);return q?Math.abs(q[1]/r[1]-1):0;}));ok(in1<.03,'12% 다른 키로 옮길 때 0.5초에 3% 넘게 변하지 않음',r3(in1));ok(Math.abs(far.R.at(-1)[1]/known.R.at(-1)[1]-1)<.02,'그래도 끝에는 잰 크기로 섬',r3(far.R.at(-1)[1]/known.R.at(-1)[1]));
 const mid=await meet({store:memo(full*.88),secs:6,ref:t=>t<3?190:190*1.25});ok(mid.R.find(r=>r[0]>=4.2)[1]/known.R.at(-1)[1]>1.2,'옮기는 중에 몸이 커지는 단계가 오면 바로 따라감',r3(mid.R.find(r=>r[0]>=4.2)[1]/known.R.at(-1)[1]));
 /* 기준 키가 없는 그림(페르소나 등)은 그림에서 재는데, 배율이 늦게 붙으면 재는 2.4초가 먼저 끝나 싸움 내내 30% 작게 남았다 */
 const none={[KEY]:JSON.stringify({v:1,h:{}})},base=await meet({store:none,noRef:true,ref:()=>190,secs:7}),lag=t=>t<3.2?140:190-50*Math.exp(-(t-3.2)*6);
 ok(base.R.at(-1)[2]>2,'그림에서 잰 키(칸)',r3(base.R.at(-1)[2]));const small=await meet({store:none,noRef:true,ref:lag,secs:9,sized:t=>t>=3.2});ok(Math.abs(small.R.at(-1)[1]/base.R.at(-1)[1]-1)<.02,'기록이 없고 크기를 3.2초에야 알게 돼도 끝에는 제 크기로 섬',r3(small.R.at(-1)[1]/base.R.at(-1)[1]));
 const held=await meet({store:memo(base.R.at(-1)[2]),noRef:true,ref:lag,secs:9,sized:t=>t>=3.2});ok(spread(held.R)<.03,'그 경우에도 제 키를 알면 자라거나 줄지 않음',r3(spread(held.R)));
 const pose=await meet({store:none,noRef:true,ref:t=>t<3.5?190:230,secs:8,sized:t=>t>=.6});ok(Math.abs(pose.R.at(-1)[1]/base.R.at(-1)[1]-1)<.02,'다 잰 뒤에는 자세 그림이 커져도 몸 크기는 그대로',r3(pose.R.at(-1)[1]/base.R.at(-1)[1]));
 /* 뒤 단계에서 몸이 커지는 것은 그대로 보인다 */const rage=await meet({store:memo(full),secs:5,ref:t=>t<3?190:190*1.25});ok(rage.R.at(-1)[1]/rage.R.find(r=>r[0]>2.5)[1]>1.2,'싸우는 도중에 커지는 것은 그대로 따라감',r3(rage.R.at(-1)[1]/rage.R.find(r=>r[0]>2.5)[1]));
 const tall=Object.entries(known.K.table||{});ok(tall.length>=70,'표에 제 키가 적힌 보스',tall.length);ok(tall.every(([,h])=>h>1&&h<16),'적힌 키가 모두 알맞은 값(1~16칸)',tall.filter(([,h])=>!(h>1&&h<16)));
 const table=await meet({});const h0=known.K.table?.gate02;ok(h0>0&&Math.abs(table.R[0][1]/(h0/(known.R.at(-1)[2]/known.R.at(-1)[1]))-1)<.02,'기록이 없으면 표의 키로 첫 장면부터 섬',[r3(table.R[0][1]),h0??null]);
 console.log(`\nR2657 처음부터 제 크기: ${n-fail}/${n} ${fail?'실패':'모두 통과'}`);process.exit(fail?1:0);
})();
