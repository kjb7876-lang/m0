/* R3296 보스 분신이 본체에 붙어 한 덩어리로 겹치던 것(제미나이 679번 플레이 영상 분석 '발록 3체 중첩', 사용자 전달 2026-12-27).
 *  엔진(R61)은 분신을 본체에서 2.5칸 떨어뜨려 부르지만, 그 뒤로는 본체도 분신도 같은 영웅에게 곧장 걸어와 한 점에 모였다. 보통 몹의 벌려 서기(R1685)는 분신을 빼놓는다.
 *  재 보니 보스 여섯 모두에서 분신이 있는 시간의 61~94%를 2칸 안에 겹쳐 있었다(보스 몸은 화면에서 대략 3칸 너비).
 *  · 본체와 분신이 서로 GAP 칸 벌어지도록, 영웅 둘레의 빈자리로 걸어간다. 분신만 비켜서게 했을 때는 본체가 분신 쪽으로 다가와 서서 다시 겹쳤다
 *    → 본체도 공격을 마친 뒤 함께 비켜선다(사용자 2026-12-27 카드 '보스 본체도 함께 비켜서기').
 *  · 공격하는 중(준비·사격·소환 동작)에는 옮기지 않고, 벽·낭떠러지로는 가지 않는다. 체력·피해·공격 간격은 그대로.
 *  끄기: localStorage storyworld.r3296.space = '0'. Canonical source; copied by scripts/sync-r99.py. */
(()=>{'use strict';
 if(window.__STORYWORLD_CLONE_SPACE_R3296__)return;
 let on=true;try{on=localStorage.getItem('storyworld.r3296.space')!=='0';}catch(_){}
 const GAP=2.5,START=2.2,TIGHT=2.1,RINGS=[1.2,1.45,1.9,2.3],SPOKES=20,PACE=1.7,KEEP=.6,WAIT=4,REST=1,STILL=.5,TURNS=[0,.5,-.5,1,-1,1.6,-1.6],TAU=Math.PI*2,stats={moved:0,held:0,errors:0},held=new WeakMap();let lastError=null;
 const alive=e=>!!e&&e.hp>0&&!e.deadRecorded&&e.spawnState==='active',busy=e=>!!e.attack||e.rangedWindup>0||!!e.storyPreparedCast150||e.r61Action&&time<e.r61Action.endAt;
 const fits=(e,x,y)=>!blocked(x,y,.27,room);
 const gapAt=(x,y,others)=>{let m=Infinity;for(const o of others)m=Math.min(m,Math.hypot(x-o.x,y-o.y));return m;};
 const open=(e,x,y)=>{const d=Math.hypot(x-e.x,y-e.y),n=Math.ceil(d/.2);for(let i=1;i<=n;i++)if(!fits(e,e.x+(x-e.x)*i/n,e.y+(y-e.y)*i/n))return false;return true;};
 /* 설 자리: 영웅 둘레에서 곧장 걸어갈 수 있는 빈자리 가운데, 남들과 GAP 칸이 벌어지면서 가장 가까운 곳. 다른 분신은 지금 자리와 가려는 자리를 둘 다 피한다.
  * 각도만 정해 두면 그 자리가 벽 너머일 때 벽에 막힌 채 계속 겹쳐 서 있었다 */
 function seek(e,others,spots){const avoid=[...others,...spots];let best=null,score=-Infinity;const here=Math.min(GAP,gapAt(e.x,e.y,avoid))*3+.25;/* 조금 나아지는 정도로는 옮기지 않는다(제자리에서 떨면 공격만 놓친다) */
  for(const r of RINGS)for(let i=0;i<SPOKES;i++){const a=i/SPOKES*TAU,x=player.x+Math.cos(a)*r,y=player.y+Math.sin(a)*r,s=Math.min(GAP,gapAt(x,y,avoid))*3-Math.hypot(x-e.x,y-e.y)*.5-Math.max(0,r-1.5)*.8;if(s>score&&s>here&&fits(e,x,y)&&open(e,x,y)){score=s;best={x,y};}}return best;}
 const goals=new WeakMap();
 function shift(e,others,spots,dt){if(gapAt(e.x,e.y,others)>=(goals.has(e)?GAP:START)){goals.delete(e);return false;}let g=goals.get(e);
  if(!g||time>=g.until||Math.hypot(g.x-e.x,g.y-e.y)<.08){const t=seek(e,others,spots);if(!t){goals.delete(e);return false;}g={...t,until:time+KEEP};goals.set(e,g);}
  const dx=g.x-e.x,dy=g.y-e.y,d=Math.hypot(dx,dy);if(d<.08)return false;const step=Math.min(d,Math.max(1.8,+e.speed||0)*PACE*dt),a0=Math.atan2(dy,dx);
  for(const t of TURNS){const x=e.x+Math.cos(a0+t)*step,y=e.y+Math.sin(a0+t)*step;if(!fits(e,x,y))continue;e.moving=true;e.moveDX=x-e.x;e.moveDY=y-e.y;if(e.state==='idle')e.state='move';/* 미끄러지지 않고 걷는 몸짓으로 */e.x=x;e.y=y;stats.moved++;return true;}goals.delete(e);return false;}
 /* 자리를 잡으러 도는 동안은 분신의 새 공격을 잠깐 미룬다(본체는 미루지 않는다. 한 번에 WAIT 초까지만). 붙은 채로 거푸 치면 영영 못 떨어진다 */
 function wait(e,dt){const h=held.get(e)||{used:0,rest:0};if(h.rest>0){h.rest-=dt;held.set(e,h);return;}h.used+=dt;if(h.used>WAIT){h.used=0;h.rest=REST;}else{e.cd=Math.max(+e.cd||0,.12);stats.held++;}held.set(e,h);}
 /* 본체는 영웅이 멈춰 있을 때만 비켜선다. 영웅이 움직이는 동안에는 엔진이 본체를 다가오게 하는데, 그때 비켜서면 앞뒤로 되돌아서기를 거듭했다(R2440 검사 분당 0번 → 23.8번) */
 let mark=null,since=0;function heroStill(){if(!mark||Math.hypot(player.x-mark.x,player.y-mark.y)>.12||time<since){mark={x:player.x,y:player.y};since=time;}return time-since>=STILL;}
 function space(dt){const all=room?.enemies;if(!all||!(dt>0)||!player)return 0;let n=0;const clones=all.filter(e=>e?.r61Clone&&alive(e));if(!clones.length)return 0;
  const still=heroStill();
  for(const id of new Set(clones.map(e=>e.r61Summoned?.owner))){const owner=all.find(o=>o.id===id&&alive(o));if(!owner)continue;const group=[...clones.filter(e=>e.r61Summoned?.owner===id),owner];
   for(const e of group){if(busy(e))continue;if(e===owner&&!still){goals.delete(e);continue;}const others=group.filter(o=>o!==e),spots=others.map(o=>goals.get(o)).filter(Boolean);
    if(!shift(e,others,spots,dt))continue;n++;if(e===owner)continue;const g=goals.get(e);if(g&&Math.hypot(g.x-e.x,g.y-e.y)>.2&&gapAt(e.x,e.y,others)<TIGHT)wait(e,dt);}}return n;}
 /* 한 틱이 모두 끝난 뒤에 옮긴다: 적 걸음 틱 안에서 옮기면 R425 의 자리 지키기(calmStep·standStill)가 그 걸음을 바로 되돌렸다 */
 let last=null;const after=()=>{if(!on)return;try{const t=time,dt=t-last;last=t;if(started&&!modal&&!loading&&dt>0&&dt<.2)space(Math.min(dt,.05));}catch(e){stats.errors++;lastError=String(e?.message||e).slice(0,160);}};
 const H=window.__STORYWORLD_POST_HOOKS__;if(typeof H?.register==='function')H.register('r3296-clone-space',{tick:after});
 else if(typeof tick==='function'){const base=tick;tick=function(){const r=base.apply(this,arguments);after();return r;};}
 window.__STORYWORLD_CLONE_SPACE_R3296__=Object.freeze({revision:'R3296-clone-space-2',GAP,set:v=>{on=!!v;return on;},inspect:()=>({on,stats:{...stats},lastError})});
})();
