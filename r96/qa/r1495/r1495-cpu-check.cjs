'use strict';
// R1495 무한생존: 코어로 걷는 몹이 코어에 닿으면 떨지 않고 멈춰 서서, 1초 박자에 맞춰 공격 자세로 코어를 친다(그림 전용).
//  예전: 코어 반경 1.35 와 영웅 4칸 경계에 여유가 없어 영웅이 멀면 매 프레임 안팎을 오가며 떨고(초당 15~45번 방향 뒤집힘)
//  제자리걸음하며 공격 모션 없이 코어를 깎았다. 이 검사는 survival-r600.js 의 실제 함수 토막을 떼어 가짜 엔진 위에서 돌린다.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(__dirname,'../..');let n=0;const ok=m=>{n++;console.log('PASS',m);};
const CS=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
const src=CS('survival-r600.js');assert.equal(src,RT('survival-r600.js'));ok('client-source and runtime copies agree');
const seg=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,a);return src.slice(i,j);};
const body=[seg('function coreTick(dt){',' // 정화 공격'),'}',seg('const CORE_ENTER=','return A;}')+'return A;}'].join('\n');
// coreTick 은 '정화 공격' 앞에서 자른다(함수 닫기 '}' 를 붙임). 코어 사격·종료는 이 검사 밖.
const fix=body;
function world(){const g={Math,Number,console,time:0,player:{x:30,y:30},stats:{coreHits:0},coreSndAt:-9,CORE_SND_GAP:.5,sounds:0};
 vm.createContext(g);
 vm.runInContext(`
  const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
  let room={survivalR600:{centre:{x:0,y:0}},enemies:[]};const S={core:{hp:1000}};
  const CS=()=>({max:1000,regen:0});const here=()=>true;const living=e=>e.hp>0;const heroDist=e=>Math.hypot(e.x-player.x,e.y-player.y);
  function facing(dx,dy){return dx>=0?'E':'W';}function snd(){sounds++;}
  ${fix}
  this.api={room,S,coreTick,snapCoreWalkers,coreSwing,K:{CORE_ENTER,CORE_STOP,CHASE_ON,CHASE_OFF,SLOT_GAP}};`,g);
 return g;}
// 가짜 엔진: 근접형은 영웅 쪽으로 speed*dt 만큼 걷는다(무한생존 swarm 이 ai 를 근접으로 둔다).
function engine(g,dt){for(const e of g.api.room.enemies){const dx=g.player.x-e.x,dy=g.player.y-e.y,d=Math.hypot(dx,dy);if(d>.8){const s=Math.min(d-.8,(e.speed||1)*dt)/d;e.x+=dx*s;e.y+=dy*s;e.moving=true;}else e.moving=false;}}
function frame(g,dt){g.api.snapCoreWalkers();engine(g,dt);g.api.coreTick(dt);g.time+=dt;}
{// 1. 영웅이 멀리 있을 때: 코어까지 걸어가 멈추고, 떨지 않는다
 const g=world(),e={x:9,y:0,hp:100,r600Core:true,speed:1.6,damage:10,combatProfile:{attackShape:{windup:.32,active:.2}}};g.api.room.enemies.push(e);
 const dt=1/60;let arrived=-1;const xs=[];for(let i=0;i<60*14;i++){frame(g,dt);xs.push([e.x,e.y,e.moving]);if(arrived<0&&e.r600AtCore)arrived=i;}
 assert(arrived>0&&arrived<60*8,'reaches the core in time: '+arrived);ok('walks to the core while the hero is far ('+(arrived/60).toFixed(1)+' s)');
 const after=xs.slice(arrived+1);let maxStep=0,moving=0,rev=0,lastV=null;
 for(let i=1;i<after.length;i++){const vx=after[i][0]-after[i-1][0],vy=after[i][1]-after[i-1][1];maxStep=Math.max(maxStep,Math.hypot(vx,vy));if(after[i][2])moving++;}
 assert(maxStep<1e-9,'no per-frame jitter at the core, max step '+maxStep);assert.equal(moving,0,'stands still (idle/attack frames), not walking in place');
 ok('stands still at the core: no jitter and no walk-in-place');
 // 걷는 동안 방향 뒤집힘이 없다
 const walk=xs.slice(0,arrived);for(let i=2;i<walk.length;i++){const a=walk[i-1][0]-walk[i-2][0],b=walk[i][0]-walk[i-1][0];if(a*b<-1e-12)rev++;}
 assert.equal(rev,0,'velocity reversals on the way: '+rev);ok('no back-and-forth on the way to the core');
 const d=Math.hypot(e.x,e.y);assert(d>=g.api.K.CORE_STOP-1e-6&&d<g.api.K.CORE_ENTER,'stops on the ring, d='+d);ok('stops at the core ring (not inside the core)');
 const hits=g.stats.coreHits,secs=(xs.length-arrived)/60;assert(Math.abs(hits-secs)<=1.5,'about 1 hit/s: '+hits+' in '+secs.toFixed(1)+' s');ok('still damages the core about once per second ('+hits+' hits)');
 assert(g.api.S.core.hp<1000);
 // 2. 공격 자세: 친 직후엔 휘두르기, 다음 박자 직전엔 준비, 그 사이엔 없음(대기)
 const t0=e.r600CoreAt;const at=p=>g.api.coreSwing(e,t0+p);
 const cp=A=>A&&{...A},a1=cp(at(.05)),a2=cp(at(.6)),a3=cp(at(.85));/* 같은 객체를 다시 쓰므로 바로 떠 둔다 */assert(a1&&a1.elapsed>=a1.castWindup150,'swing just after a hit');assert.equal(a2,null,'idle between beats');assert(a3&&a3.elapsed<a3.castWindup150,'windup before the next hit');
 assert(a1.r600Fake&&a1.committed&&a1.id<=-601);{const d=Math.hypot(e.x,e.y);assert(Math.abs(Math.cos(a1.angle)+e.x/d)<1e-9&&Math.abs(Math.sin(a1.angle)+e.y/d)<1e-9,'faces the core');}ok('draw-only swing pose follows the 1 s hit beat (windup → strike → idle), aimed at the core');
 // R1495b(제미나이 91번 G1): 휘두른 뒤 마무리 칸까지 — 시트 시간(windup+active+recovery) 끝 가까이 간다
 {const sh=e.combatProfile.attackShape,tot=sh.windup+sh.active+.35,r1=cp(at(.25)),r2=cp(at(.54));assert(r1&&r1.elapsed>r1.castWindup150+sh.active-1e-9,'recovery after the strike');assert(r2&&r2.elapsed/tot>.9&&r2.elapsed<tot,'reaches the end of the sheet: '+(r2&&r2.elapsed/tot));
  const s1=at(.05),id1=s1.id;s1.r1064=true;assert.equal(at(.1).id,id1,'same beat keeps its number');assert.equal(at(.85).id,id1-1,'next windup is a new attack number');assert.equal(at(.86).r1064,undefined,'old beat marks do not leak');/* 시간은 앞으로만 간다(실제 게임) */
  ok('swing plays through recovery (sheet '+(r2.elapsed/tot*100).toFixed(0)+'%) and each beat is a new attack (R1064/R286 see separate swings)');}
 e.attack={elapsed:.1};assert.equal(g.api.coreSwing(e,t0+.05),null);e.attack=null;e.boss=true;assert.equal(g.api.coreSwing(e,t0+.05),null);e.boss=false;ok('never overrides a real attack or a boss');}
{// 3. 영웅이 경계(4칸 근처)를 오가도 쫓기↔코어 걷기가 매 프레임 바뀌지 않는다
 const g=world(),e={x:6,y:0,hp:100,r600Core:true,speed:1.2};g.api.room.enemies.push(e);let flips=0,last=null;
 for(let i=0;i<600;i++){g.player.x=e.x+4.6+.9*Math.sin(i/7);g.player.y=e.y;g.api.snapCoreWalkers();const c=!!e.r600Chase;if(last!==null&&c!==last)flips++;last=c;e.r600Snap=null;}
 assert(flips<=1,'chase toggles: '+flips);ok('hysteresis: hero hovering 3.7..5.5 cells away does not toggle chase every frame (toggles '+flips+')');
 g.player.x=e.x+3.5;g.api.snapCoreWalkers();assert.equal(e.r600Chase,true);assert.equal(e.r600Snap,null);g.player.x=e.x+5.4;g.api.snapCoreWalkers();assert.equal(e.r600Chase,true);g.player.x=e.x+5.6;g.api.snapCoreWalkers();assert.equal(e.r600Chase,false);assert(e.r600Snap);
 ok('chase starts within 4 cells and ends past 5.5 cells');}
{// 4. 코어 곁에서 영웅이 다가오면 엔진(영웅과 싸움)에 맡기고, 다시 멀어지면 코어로 돌아간다
 const g=world(),e={x:1.3,y:0,hp:100,r600Core:true,speed:1.5,r600AtCore:true};g.api.room.enemies.push(e);g.player.x=3;g.player.y=0;
 for(let i=0;i<30;i++)frame(g,1/60);assert.equal(e.r600AtCore,false);assert(e.r600Chase);ok('a hero near the core takes the mob off the core (engine fights the hero)');
 g.player.x=40;for(let i=0;i<60*12;i++)frame(g,1/60);assert(e.r600AtCore,'back at the core');ok('when the hero leaves, the mob walks back to the core');}
{// 5. 같은 쪽에서 몰려온 12마리는 코어 둘레 빈 자리에 나눠 서서 겹치지 않는다(예전엔 한 자리에 겹쳐 쌓임)
 const g=world();for(let i=0;i<12;i++)g.api.room.enemies.push({x:8+i*.3,y:.2*(i%3),hp:100,r600Core:true,speed:1.4+.05*i});
 for(let i=0;i<60*20;i++)frame(g,1/60);const E=g.api.room.enemies;assert(E.every(e=>e.r600AtCore),'all arrived');
 let minD=9;for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++)minD=Math.min(minD,Math.hypot(E[i].x-E[j].x,E[i].y-E[j].y));
 assert(minD>=g.api.K.SLOT_GAP*.95,'min spacing '+minD);const far=Math.max(...E.map(e=>Math.hypot(e.x,e.y)));assert(far<=g.api.K.CORE_STOP+g.api.K.SLOT_GAP+.07,'second ring at most: '+far);
 ok('12 walkers from one side spread around the core (min gap '+minD.toFixed(2)+' cells), inner ring first');
 const xs=E.map(e=>[e.x,e.y]);for(let i=0;i<60*3;i++)frame(g,1/60);assert(E.every((e,i)=>e.x===xs[i][0]&&e.y===xs[i][1]&&!e.moving),'still');ok('once placed they stay put');
 E[0].hp=0;g.player.x=E[1].x+2;g.player.y=E[1].y;frame(g,1/60);assert.equal(E[1].r600Slot,null);ok('dead or hero-chasing walkers give their spot back');}
{// 5b(제미나이 91번 G2). 안쪽 고리 몹이 죽으면 가까운 바깥 고리 몹이 안쪽 빈 자리로 걸어 들어가 코어 곁에 선다
 const g=world();for(let i=0;i<14;i++)g.api.room.enemies.push({x:8+i*.3,y:.2*(i%3),hp:100,r600Core:true,speed:1.4+.05*i});
 for(let i=0;i<60*20;i++)frame(g,1/60);const E=g.api.room.enemies,K=g.api.K,ring=e=>Math.round((Math.hypot(e.x,e.y)-K.CORE_STOP)/K.SLOT_GAP)+0;
 const outer=E.filter(e=>ring(e)>0);assert(outer.length>0,'some in ring 1');const o=outer[0];
 const inner=E.filter(e=>ring(e)===0).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];inner.hp=0;
 for(let i=0;i<60*4;i++)frame(g,1/60);assert.equal(ring(o),0,'moved inward');assert(o.r600AtCore);
 let minD=9;const L=E.filter(e=>e.hp>0);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)minD=Math.min(minD,Math.hypot(L[i].x-L[j].x,L[i].y-L[j].y));assert(minD>=K.SLOT_GAP*.95,'gap '+minD);
 ok('when an inner mob dies, a nearby outer-ring mob walks into the free inner spot (no standing off in mid-air)');
 const xs=L.map(e=>[e.x,e.y]);for(let i=0;i<60*3;i++)frame(g,1/60);assert(L.every((e,i)=>e.x===xs[i][0]&&e.y===xs[i][1]),'settled');ok('and then everyone stays put again');}
{// 5c(제미나이 91번 G2). 60마리가 몰려도 바깥 한 점에 겹쳐 서지 않는다
 const g=world();for(let i=0;i<60;i++)g.api.room.enemies.push({x:7+i*.2,y:.3*(i%5)-.6,hp:100,r600Core:true,speed:1.2+.02*i});
 for(let i=0;i<60*30;i++)frame(g,1/60);const E=g.api.room.enemies;assert(E.every(e=>e.r600AtCore),'all arrived');
 let minD=9;for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++)minD=Math.min(minD,Math.hypot(E[i].x-E[j].x,E[i].y-E[j].y));if(minD<g.api.K.SLOT_GAP*.95){for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const d=Math.hypot(E[i].x-E[j].x,E[i].y-E[j].y);if(d<.665)console.log(i,j,d.toFixed(3),Math.hypot(E[i].x,E[i].y).toFixed(3),Math.hypot(E[j].x,E[j].y).toFixed(3),JSON.stringify(E[i].r600Slot),JSON.stringify(E[j].r600Slot));}}assert(minD>=g.api.K.SLOT_GAP*.95,'60 mobs min gap '+minD);
 ok('60 walkers fill rings without stacking on one point (min gap '+minD.toFixed(2)+')');}
// 6. 그리기 감싸기: 가짜 공격은 그린 동안만 꽂고 되돌린다
assert(/drawEnemy=function\(e,\.\.\.a\)\{let A=null;if\(e&&e\.r600AtCore&&here\(\)\)/.test(src));assert(/finally\{if\(e\.attack===A\)e\.attack=null;e\.moving=mv;\}/.test(src));ok('drawEnemy wrapper puts the swing pose only while drawing and restores attack/moving');
assert(/castWindup150=w/.test(seg('function coreSwing','return A;}')),'skip melee warning');ok('swing pose sets castWindup150 so no melee warning footprint is drawn');
console.log('R1495 survival core walkers: '+n+' checks passed');
