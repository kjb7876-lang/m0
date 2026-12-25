// R1687 장치의 꾐·깨움 경계 — 진짜 게임(빌드된 site)을 Node 안에서 켜서 도는 검사. 그림·손맛 검증은 아니다.
//  꾐은 분대의 한가운데가 아니라 가장 가까운 적까지 재고(15칸), 분대는 체력이 조금이라도 깎이면 맞은 것으로 알고 깬다.
//  적과 장치를 한 번에 벤 순간에는 깨어남이 한 장면 늦어, 멎음이 방금 맞은 분대를 놓쳤다.
const {openGame,hyp}=require('../r1672/real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,600)));};
(async()=>{
 const G=await openGame(),{h,run,go,step,warp}=G,P=()=>run('window.__STORYWORLD_PRESS_R1672__');await G.settle();
 run('(()=>{const b=hitEnemy;hitEnemy=function(...a){if(window.__mute)return;return b.apply(this,a);};window.__mute=true;})()');/* 자동 연타가 끼어들지 않게 */
 const fresh=async()=>{await go('dist00');await go('dist01');await step(1);const q=P().inspect().squads.filter(q=>!q.awake&&q.placed&&!String(q.id).startsWith('rally')),me=run('room.exploration.entry');return q.map(v=>({...v,l:run('room.enemies').filter(e=>e.squadR373===v.id&&e.hp>0&&e.spawnState==='active')})).filter(v=>v.l.length>=3).sort((a,b)=>hyp(b,me)-hyp(a,me));};
 const awake=id=>P().inspect().squads.find(q=>q.id===id)?.awake;
 // 한 분대만 듣도록 다른 분대에서 먼 쪽으로, 가장 가까운 적까지 want 칸인 점
 const aim=(all,v,want)=>{let best=null;for(let a=0;a<72;a++){const c=Math.cos(a*Math.PI/36),s=Math.sin(a*Math.PI/36);let lo=want,hi=want+12;for(let k=0;k<40;k++){const m=(lo+hi)/2,p={x:v.x+c*m,y:v.y+s*m};Math.min(...v.l.map(e=>hyp(e,p)))<want?lo=m:hi=m;}const p={x:v.x+c*lo,y:v.y+s*lo},mid=hyp(v,p),other=Math.min(99,...all.filter(o=>o!==v).flatMap(o=>[hyp(o,p),...o.l.map(e=>hyp(e,p))]));if(other>17&&(!best||mid>best.mid))best={...p,mid};}return best;};
 const cast=p=>{h.context.__p=p;return run("window.__STORYWORLD_PRESS_R1672__.cast('lure',__p)");};
 {const all=await fresh();let v=null,p=null;for(const o of all){const t=aim(all,o,14.6);if(t&&t.mid>15.1){v=o;p=t;break;}}
  ok('준비: 가까운 적은 14.6칸, 한가운데는 15칸 밖인 자리가 있다',!!p,all.map(o=>[o.id,o.x,o.y]));if(p){const r=cast(p);ok('꾐: 가장 가까운 적이 15칸 안이면 분대 한가운데가 밖이어도 듣는다',r?.kind==='lure'&&r.touched===v.l.length&&awake(v.id)===true,{r,p,awake:awake(v.id)});
   const d0=v.l.map(e=>hyp(e,p));await step(3);ok('꾐: 들은 분대는 정말 그쪽으로 걷는다',v.l.filter((e,k)=>hyp(e,p)<d0[k]-1).length>=Math.ceil(v.l.length*.6),v.l.map((e,k)=>[+d0[k].toFixed(1),+hyp(e,p).toFixed(1)]));}}
 {const all=await fresh();let v=null,p=null;for(const o of all){const t=aim(all,o,15.4);if(t){v=o;p=t;break;}}const r=p&&cast(p);ok('경계: 가장 가까운 적도 15칸 밖이면 듣지 않는다',!!p&&r?.kind!=='lure'&&awake(v.id)===false,{r,p});}
 {const all=await fresh(),[a,b,c]=all;await warp(run('room.exploration.entry').x,run('room.exploration.entry').y);await step(.2);const near=[awake(a.id),awake(b.id)];
  a.l[0].hp-=7e-7;await step(.1);ok('깨움: 아주 조금이라도 깎이면 맞은 것이다',near[0]===false&&awake(a.id)===true,[near,awake(a.id)]);
  b.l[0].hp-=30;await step(.1);const hit=awake(b.id);ok('깨움: 보통으로 맞으면 깬다(회귀)',near[1]===false&&hit===true,hit);
  if(c){const w=awake(c.id);c.l[0].maxHp+=5;c.l[0].hp+=5;await step(.3);ok('경계: 그대로거나 체력이 늘면 깨지 않는다',w===false&&awake(c.id)===false,[w,awake(c.id)]);}else ok('경계: 그대로거나 체력이 늘면 깨지 않는다',false,'분대 셋이 안 됨');}
 {const all=await fresh(),v=all[0],o=all[1],at={x:v.l[0].x,y:v.l[0].y};h.context.__p=at;v.l[0].hp-=30;const r=run("window.__STORYWORLD_PRESS_R1672__.cast('hold',__p)"),want=v.l.filter(e=>hyp(e,at)<=12).length;
  ok('멎음: 적과 장치를 한 번에 벤 그 순간에도 방금 맞은 분대가 함께 멎는다',r?.kind==='hold'&&r.touched>=want&&awake(v.id)===true&&awake(o.id)===false,{r,want});
  const p0=v.l.map(e=>[e.x,e.y]);await step(2);ok('멎음: 그 분대는 정말 2초 동안 서 있다',v.l.every((e,k)=>Math.hypot(e.x-p0[k][0],e.y-p0[k][1])<.3&&!e.attack),v.l.map((e,k)=>Math.hypot(e.x-p0[k][0],e.y-p0[k][1])));}
 {const all=await fresh(),v=all[0],at={x:v.l[0].x,y:v.l[0].y};h.context.__p=at;const r=run("window.__STORYWORLD_PRESS_R1672__.cast('hold',__p)");ok('경계: 맞지 않은 잠든 분대는 멎음이 깨우지 않는다',r?.waiting===true&&awake(v.id)===false,r);}
 console.log(`R1687 play ${checks.filter(Boolean).length}/${checks.length} 통과`);process.exit(checks.every(Boolean)?0:1);
})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
