/* R113 전투 감각·조형물 접지·기본 물리 (사용자 요청 2026-10-28 03:47~03:51)
 * ① 원거리 영웅(서하·미카엘라·헌터·기억사수)이 적에게 순간이동하던 문제 — 재현해서 원인 두 가지를 찾았다.
 *    - S 회피(blink): 방향키를 누르지 않으면 가장 가까운 적 쪽으로 3.8칸 날아갔다 → 원거리 영웅은 적 반대쪽으로 물러난다.
 *    - 실검무(자동 전투가 쓰는 R63/R74 춤): 타격마다 영웅을 적 옆 빈칸으로 옮겼다가 끝에 제자리로 돌려놓는다.
 *      원거리 영웅은 판정·피해는 그대로 두고, 화면에서는 선 자리에 그대로 서서 실을 날리는 모습으로 그린다
 *      (그리는 동안만 영웅 좌표를 선 자리로 바꾸고, 카메라도 그 자리에 둔다. 춤이 끝나면 영웅을 선 자리로 되돌린다:
 *      원래 춤은 마지막 적 옆에 영웅을 남겨 두었다).
 * ② 전투 중 좌우로 번갈아 보던 문제 — 적이 영웅 둘레를 돌며 걷는 방향(e.direction)으로 그림 방향이 정해졌다.
 *    전투 거리 안의 적은 그릴 때 늘 영웅 쪽을 본다(가운데 무감대 0.45칸·0.22초 머뭇거림으로 떨림 없음).
 *    영웅도 전투 중에는 겨눈 적 쪽을 본다(같은 머뭇거림).
 * ③ 조형물이 떠 보이던 문제 — 조형물 체계(R74·R80·R102·R105 등)마다 그림 아래 투명 여백이 남아 그림자 위에 떠 있었다.
 *    three 기록기에서 조형물 묶음(kind 'prop')이 끝날 때, 몸통 그림의 실제 밑동(불투명 픽셀 맨 아랫줄)을
 *    조형물의 땅점(탁자 위 물건은 그 높이)에 맞춰 내리고, 그림자 타원은 그림의 실제 밑동 가운데·너비로 옮긴다
 *    (대포처럼 그림이 한쪽으로 치우친 조형물은 그림자가 옆에 떨어져 떠 보였다). 벽에 걸쳐 선 조형물은 그릴 때만
 *    가까운 빈 바닥으로 비켜 세운다(벽에 거는 깃발·부조·횃불과 문·벽·상자는 제외). 원본 위치·충돌·저장은 그대로다.
 * ④ 적이 던진 물체(R61 던지기·염동 투사체): 벽·조형물에 닿거나 땅에 떨어지거나 영웅에게 맞으면 작게 터지고 사라진다.
 * ⑤ 기본 물리: 몸이 겹친 생물은 서로 밀어내고, 맞은 적은 무게(보스·중간보스·몸 크기)에 따라 밀려났다가 멈추며,
 *    폭발·타격 가까이의 조형물은 흔들리고 부스러기가 튀어 바닥에서 튕긴다.
 * ⑥ 움직이는 모든 것(영웅·몹·보스·밀려난 몸·튕긴 부스러기)의 발밑에 옅은 먼지가 인다.
 * 피해량·체력·쿨타임·저장 형식은 바꾸지 않는다. 설정 키 r113.play로 항목별로 끌 수 있다. */
(()=>{'use strict';
if(window.__STORYWORLD_PLAY_R113__||typeof tick!=='function'||typeof draw!=='function')return;
const REV='R113-play-1';
const KEY=(window.__STORYWORLD_TEST_STORAGE_B1__?.prefix||'storyworld.hospital-three-pc.maze.v11:')+'r113.play';
const prefs={ranged:true,facing:true,ground:true,thrown:true,physics:true,dust:true};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');for(const k of Object.keys(prefs))if(typeof s?.[k]==='boolean')prefs[k]=s[k];}catch(_){}
function set(patch={}){for(const k of Object.keys(prefs))if(typeof patch[k]==='boolean')prefs[k]=patch[k];try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
const stats={blinkAway:0,danceFrames:0,danceAnchors:0,enemyFaced:0,heroFaced:0,grounded:0,groundScans:0,wallMoves:0,shadowsMoved:0,groundPx:0,thrownPops:0,wallStops:0,separations:0,knocks:0,wobbles:0,debris:0,dust:0,particles:0};
let lastError=null,failures=0;const fail=e=>{failures++;lastError=String(e?.stack||e).slice(0,300);};
const finite=(v,d=0)=>Number.isFinite(v)?v:d,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const now=()=>typeof time==='number'?time:0;
const lowFx=()=>!!(typeof settings!=='undefined'&&settings?.lowFx);
const live=()=>typeof started!=='undefined'&&started&&typeof player!=='undefined'&&!!player&&typeof room!=='undefined'&&!!room;
const solo=()=>!window.__STORYWORLD_COOP_SIM_R62__?.mode||window.__STORYWORLD_COOP_SIM_R62__.mode()==='off';
const SPR=()=>{const s=window.__STORYWORLD_FX_SPRITES_R106__;return s&&s.on()?s:null;};
const scope=(o,fn)=>{if(typeof ctx!=='undefined'&&typeof ctx?.scope==='function')return ctx.scope(o,fn);return fn();};
const Z=()=>typeof zoom==='number'?zoom:1;
const liveFoe=e=>!!e&&e.hp>0&&e.spawnState==='active'&&!e.deadRecorded&&e.visible!==false;
const major=e=>!!(e&&(e.boss||e.midboss||e.persona));
const blockedAt=(x,y,r)=>{try{return typeof blocked==='function'?!!blocked(x,y,r):false;}catch(_){return false;}};
const busyMenu=()=>(typeof modal!=='undefined'&&modal)||(typeof loading!=='undefined'&&loading);

// ---- ① 원거리 영웅 ------------------------------------------------------------------------------
const RANGED=new Set(['seoha','michaela','hunter','gunner']);
const isRanged=p=>!!p&&RANGED.has(p.hero);
function nearestFoe(max=15){let best=null,bd=max;for(const e of room?.enemies||[]){if(!liveFoe(e))continue;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d<bd){bd=d;best=e;}}return best;}
function steering(){const k=typeof keys!=='undefined'?keys:null,j=typeof joystickVector!=='undefined'?joystickVector:null;
 const sx=(k?.has('ArrowRight')?1:0)-(k?.has('ArrowLeft')?1:0)+finite(j?.x),sy=(k?.has('ArrowDown')?1:0)-(k?.has('ArrowUp')?1:0)+finite(j?.y);return Math.hypot(sx,sy)>.01;}
// native blink: v=norm(sx+2sy, 2sy-sx) — 원하는 세계 방향 (dx,dy)가 되도록 sx=(dx-dy)/2, sy=(dx+dy)/4 를 잠시 넣는다.
function blinkAway(base,args){const j=typeof joystickVector!=='undefined'?joystickVector:null;const foe=nearestFoe(15);
 if(!j||!foe)return base.apply(this,args);let dx=player.x-foe.x,dy=player.y-foe.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
 const ox=j.x,oy=j.y;j.x=(dx-dy)/2;j.y=(dx+dy)/4;stats.blinkAway++;try{return base.apply(this,args);}finally{j.x=ox;j.y=oy;}}
const dance={anchor:null,cam:null,cloneAt:-9};
// R767(사용자 2026-11-11 "영웅을 적에게 옮기는 스킬은 순간적으로 분신이 적에게 간 다음 스킬 적중시키고 분신은 사라지게"): 실검무 고정점을 근접 영웅에도 —
//  영웅은 제자리에 그려지고 끝나면 제자리, 실제로 베는 자리에는 0.25초짜리 분신(엔진 ghost 잔상, 공격 자세)만 0.08초마다 남긴다. 피해·표적·시간은 그대로.
const clones=[];let cloneBusy=false;
// R1785(사용자 2026-12-23 "슬레이어영웅이 무한생존에서 공격및 스킬사용시 2디영웅이미지 이상하게나오는버그"): 분신은 아래 drawHero 감싸기 안에서 영웅 그리기를 한 번 더 부르는데,
//  그 바깥 덧씌우기 20여 개(slayer-r351·hwando-r271·feet …)가 '이번 그리기에 쌓인 가장 큰 영웅 그림'을 몸으로 고르면서 분신 몸을 골라 영웅 자리로 끌어오거나 겹친 그림으로 지웠다.
//  → 다 그린 분신 그림은 기록이 끝날 때(finish)까지 자리표로 가려 두고, 끝날 때 제자리·제 순서로 되돌린다.
const cloneFrame={t:NaN,c:null};
function shield(rec,st){const list=rec?.commands;if(!Array.isArray(list)||!(st>=0)||typeof rec.finish!=='function')return 0;
 if(!rec.r1785){const finish=rec.finish;rec.r1785=true;rec.finish=function(...a){const now=this.commands;if(Array.isArray(now))for(let i=now.length-1;i>=0;i--){const c=now[i];if(c?.kind!=='r1785')continue;if(c.r1785){c.r1785.order=c.order;/* 가려 둔 사이 자리 순서대로 다시 매긴 번호(R1048 renumber)를 따른다 */now[i]=c.r1785;}else now.splice(i,1);}return finish.apply(this,a);};}
 let n=0;for(let i=st;i<list.length;i++){const c=list[i];if(c?.kind!=='image'||c.owner?.kind!=='hero')continue;list[i]={kind:'r1785',key:c.key,order:c.order,owner:{id:c.owner.id,kind:'r1785'},style:c.style,clips:[],r1785:c};n++;}
 return n;}
// 분신 그림 마무리: 형상(EGO·페르소나) 몸 바꾸기는 렌더 단계에서 조종 영웅 한 장에만 돌므로 분신 것은 여기서 따로 돌리고(R720 formFx 와 같은 길),
//  발밑 결계 원은 3D 영웅과 같게 뺀다(R1336). owner.r350 = 몸 가림(R350)·겹침(R448)·흰 테두리(R409)가 분신을 영웅 몸으로 보지 않게.
const CLONE_FORMS=Object.freeze({egoSovereignR1046:['__STORYWORLD_EGO_DOTS_R1139B__','__STORYWORLD_EGO_POLISH_R1139__','__STORYWORLD_EGO_INK_R1099__'],personaHeroR1113:['__STORYWORLD_PERSONA_HERO_R1113__']});
const CLONE_SIGIL=/(?:barrier-sigil|\/r1027\/barrier)\.(?:webp|png)/i;
function settleClone(rec,st){const list=rec?.commands;if(!Array.isArray(list)||!(st>=0)||list.length<=st)return;let part=list.slice(st);
 for(const flag of Object.keys(CLONE_FORMS))if(player?.[flag]===true)for(const k of CLONE_FORMS[flag])try{window[k]?.process?.(part);}catch(e){fail(e);}
 part=part.map(c=>c?.kind==='image'&&c.owner?.kind==='hero'&&CLONE_SIGIL.test(String(c.sourcePath||''))?{kind:'r1785',key:c.key,order:c.order,owner:{id:c.owner.id,kind:'r1785'},style:c.style,clips:[],r1785:null}:c);/* 빈 자리표로 두어 뒤 명령의 순서 번호가 겹치지 않게 */
 for(const c of part)if(c?.owner?.kind==='hero')c.owner={...c.owner,r350:true,r767Clone:true};
 list.splice(st,list.length-st,...part);shield(rec,st);}
// R1788: 영웅의 것이 아닌 그림(몹 죽음 R91·보스 소멸 R92)도 '영웅 그리기는 한 프레임에 한 번'이라 믿고 drawHero 뒤에 붙어 있다. 배치·소환 영웅과 분신마다 drawHero 가 또 불려 그 수만큼 겹쳤다 →
//  조종 영웅 차례에 한 번만 그린다. 이번 프레임 명령 목록에 앞서 그린 첫 명령이 남아 있으면 그린 것이다(시간이 아니라 목록으로 — 멈춘 화면에서도 그리고, 버려진 그림은 다시 그린다. R1433 등불과 같은 규칙).
const painted=new Map();
function once(key,draw){if(cloneBusy||typeof player==='object'&&player?.r720Ally===true)return false;const l=typeof ctx==='object'&&ctx&&Array.isArray(ctx.commands)?ctx.commands:null;if(!l){draw();return true;}
 const m=painted.get(key);if(m&&m.l===l&&(l[m.at]===m.c||l.includes(m.c)))return false;painted.delete(key);const at=l.length;draw();if(l.length>at)painted.set(key,{l,at,c:l[at]});return true;}
function spawnClone(x,y,opt={}){if(!Number.isFinite(x)||!Number.isFinite(y))return false;if(clones.length>=6)clones.shift();clones.push({x,y,t0:now(),life:opt.life||.3,alpha:opt.alpha??.62,dir:opt.dir||null});return true;}
/* R706(dance-free) 이 켜져 있으면 실검무 고정점을 쓰지 않는다 — 그쪽 모듈이 본체 자리를 따로 관리 */
const anchorHero=p=>!!p&&!window.__STORYWORLD_DANCE_FREE_R706__?.on?.()&&(isRanged(p)||prefs.cloneDance!==false);
function danceClone(){const t=now();if(t-dance.cloneAt<.08||lowFx()&&t-dance.cloneAt<.16)return;let dir='front';try{if(typeof facing==='function'&&dance.anchor)dir=facing(player.x-dance.anchor.x,player.y-dance.anchor.y);}catch(_){}
 dance.cloneAt=t;try{spawnClone(player.x,player.y,{life:.25,alpha:.6,dir});stats.danceClones=(stats.danceClones||0)+1;}catch(e){fail(e);}}
const DANCES=()=>window.__STORYWORLD_DANCES_R74__;
const dancing=()=>{try{return !!DANCES()?.nativeActive?.(player);}catch(_){return false;}};

// ---- ② 전투 방향 ---------------------------------------------------------------------------------
const enemySide=new WeakMap();
function enemyFace(e){const du=(player.x-player.y)-(e.x-e.y);let s=enemySide.get(e);const want=du<0?'left':'right',t=now();
 if(!s){s={dir:want,pend:null,since:t};enemySide.set(e,s);return s.dir;}
 if(Math.abs(du)<.45)return s.dir;
 if(want!==s.dir){if(s.pend!==want){s.pend=want;s.since=t;}if(t-s.since>=.22||e.attack&&!s.attackSeen){s.dir=want;s.pend=null;}}else s.pend=null;
 s.attackSeen=!!e.attack;return s.dir;}
const inFight=e=>liveFoe(e)&&Math.hypot(e.x-player.x,e.y-player.y)<(major(e)?22:10);// R115: 넓어진 보스방에서도 보스는 영웅을 본다
const perHeroR720=o=>{if(typeof Proxy!=='function'||typeof WeakMap!=='function')return o;const m=new WeakMap(),init=JSON.stringify(o),pick=()=>{let p=null;try{p=player;}catch(_){}if(p&&p.r720Ally===true){let s=m.get(p);if(!s){s=JSON.parse(init);m.set(p,s);}return s;}return o;};return new Proxy(o,{get:(_,k)=>pick()[k],set:(_,k,v)=>{pick()[k]=v;return true;},has:(_,k)=>k in pick(),deleteProperty:(_,k)=>delete pick()[k],ownKeys:()=>Reflect.ownKeys(pick()),getOwnPropertyDescriptor:(_,k)=>{const d=Object.getOwnPropertyDescriptor(pick(),k);if(d)d.configurable=true;return d;}});};/* R720: 생존 배치 영웅(player.r720Ally 몸)은 영웅마다 따로 상태를 갖는다 — 조종 영웅 상태와 섞이지 않게 */
const hero=perHeroR720({dir:null,pend:null,since:0,fightAt:-99});
function heroFace(){const t=now();const swinging=finite(player.attackAnim)>0||finite(player.skillAnim)>0||(typeof keys!=='undefined'&&keys.has?.('attack'));
 // R114: 공격 중이면 가장 가까운 적이 아니라 지금 노리는 적(target)을 본다(옆의 다른 몹을 보면서 반대쪽을 쏘던 문제).
 const aimed=typeof target!=='undefined'&&target!=null?(room?.enemies||[]).find(e=>e&&e.id===target&&liveFoe(e)&&Math.hypot(e.x-player.x,e.y-player.y)<11):null;
 const foe=aimed||nearestFoe(9)||(room?.enemies||[]).find(e=>major(e)&&liveFoe(e)&&room.engaged!==false&&Math.hypot(e.x-player.x,e.y-player.y)<18)||null;if(!foe)return null;if(swinging||(typeof auto!=='undefined'&&auto)||dancing())hero.fightAt=t;
 // R114: 적이 6칸 안에 있으면 이동 중에도 머리·눈(몸 방향)이 적을 향한다(사용자 요청 2026-10-28 05:34).
 if(t-hero.fightAt>1.4&&Math.hypot(foe.x-player.x,foe.y-player.y)>6)return null;
 if(typeof facing!=='function')return null;const want=facing(foe.x-player.x,foe.y-player.y);
 if(!hero.dir||t-hero.since>3){hero.dir=want;hero.pend=null;hero.since=t;return want;}
 if(want!==hero.dir){if(hero.pend!==want){hero.pend=want;hero.since=t;}if(t-hero.since>=.22){hero.dir=want;hero.pend=null;hero.since=t;}}else{hero.pend=null;hero.since=t;}
 return hero.dir;}

// ---- ⑤⑥ 입자(먼지·부스러기·폭발) --------------------------------------------------------------------
const parts=[];const MAXP=()=>lowFx()?70:180;
function add(p){if(parts.length>=MAXP())parts.shift();parts.push(p);stats.particles++;}
const DUST=[[118,100,82],[176,158,128]],STONE=[[96,90,84],[170,160,148]];
/* R1682: 흙·눈·모래·물바닥에서는 그 재질이 대신 인다(true 면 거기서 그린다) */const groundR1682=(x,y,k)=>{try{const A=window.__STORYWORLD_GROUND_ANSWER_R1682__;return !!(A&&A.step(x,y,k));}catch(_){return false;}};
function dustAt(x,y,k=1){if(groundR1682(x,y,k)){stats.dust++;return;}add({kind:'dust',x:x+(Math.random()-.5)*.18,y:y+(Math.random()-.5)*.18,z:0,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,vz:.25,age:0,life:.55+Math.random()*.25,size:.32*k,col:DUST});stats.dust++;}
function debrisAt(x,y,n,col=STONE){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=.8+Math.random()*1.4;add({kind:'chip',x,y,z:.25+Math.random()*.3,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:2+Math.random()*2.2,age:0,life:1.1+Math.random()*.5,size:.07+Math.random()*.06,col,spin:Math.random()*TAU,bounces:0});stats.debris++;}}
function popAt(x,y,big=false,col=[255,184,96]){add({kind:'pop',x,y,z:.35,vx:0,vy:0,vz:0,age:0,life:big?.5:.36,size:big?1.05:.7,col:[col,[255,240,200]]});
 for(let i=0;i<(big?5:3);i++)add({kind:'smoke',x:x+(Math.random()-.5)*.3,y:y+(Math.random()-.5)*.3,z:.2,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4,vz:.5,age:0,life:.7+Math.random()*.3,size:big?.7:.5,col:DUST});
 debrisAt(x,y,big?7:4);wobbleNear(x,y,big?1.6:1.1,big?1:.6);}
function stepParts(dt){const land=[];for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.age+=dt;if(p.age>=p.life){parts.splice(i,1);continue;}
 p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.kind==='chip'){p.vz-=9.8*dt;p.z+=p.vz*dt;if(blockedAt(p.x,p.y,.02)){p.x-=p.vx*dt;p.y-=p.vy*dt;p.vx*=-.35;p.vy*=-.35;}
  if(p.z<=0){p.z=0;if(p.vz<-.6&&p.bounces<3){if(!p.bounces&&land.length<4)land.push(p);p.vz=-p.vz*.38;p.vx*=.55;p.vy*=.55;p.bounces++;}else{p.vz=0;p.vx*=.8;p.vy*=.8;}}p.spin+=dt*6*Math.hypot(p.vx,p.vy);}
 else{p.z+=p.vz*dt;p.vx*=.9;p.vy*=.9;}}
 // 떨어진 부스러기도 처음 바닥에 닿을 때 작은 먼지를 일으킨다.
 for(const p of land)dustAt(p.x,p.y,.45);}
function drawParts(ground){const S=SPR();if(!S||!parts.length||typeof project!=='function')return;const z=Z(),T=typeof TILE==='number'?TILE:34;
 for(const p of parts){const isGround=p.kind==='dust';if(isGround!==ground)continue;const q=project(p.x,p.y),k=p.age/p.life,lift=p.z*T*z;
  if(p.kind==='dust'){const s=p.size*T*z*(1+k*1.4);S.draw('smoke',S.pal(p.col[0],p.col[1]),q.x,q.y-lift,s*1.6,s,{alpha:.22*(1-k),blend:'source-over',angle:p.x});}
  else if(p.kind==='smoke'){const s=p.size*T*z*(1+k*1.2);S.draw('smoke',S.pal(p.col[0],p.col[1]),q.x,q.y-lift,s*1.4,s,{alpha:.4*(1-k),blend:'source-over',angle:p.y});}
  else if(p.kind==='pop'){const s=p.size*T*z*(.6+k*.9);S.draw('glow',S.pal(p.col[0],p.col[1]),q.x,q.y-lift,s*2,s*1.4,{alpha:.75*(1-k)});S.draw('flare',S.pal(p.col[0],p.col[1]),q.x,q.y-lift,s*1.1,s*1.1,{alpha:.9*(1-k),angle:k*2});S.draw('ring',S.pal(p.col[0],p.col[1]),q.x,q.y,s*1.8,s*.8,{alpha:.5*(1-k)});}
  else if(p.kind==='chip'){const s=p.size*T*z;S.draw('shard',S.pal(p.col[0],p.col[1]),q.x,q.y-lift,s,s*1.6,{alpha:k>.75?(1-k)*4:1,blend:'source-over',angle:p.spin});}}}
let layerOn=false;
function ensureLayer(){if(typeof effects==='undefined'||!Array.isArray(effects))return;if(!layerOn||!effects.some(e=>e?.type==='r113Layer')){effects.push({type:'r113Layer',x:player.x,y:player.y,age:0,life:1e9,size:1});layerOn=true;}const L=effects.find(e=>e?.type==='r113Layer');if(L){L.x=player.x;L.y=player.y;L.age=0;}}

// ---- ⑤ 물리: 겹침·넉백·흔들림 -----------------------------------------------------------------------
const radiusOf=e=>Math.max(.14,finite(e?.combatProfile?.bodyBlock?.r,finite(e?.radius,.3)));
const massOf=e=>e.boss?7:e.midboss?3.5:e.persona?5:clamp((radiusOf(e)/.3)**2,.6,2.4);
const vel=new WeakMap();
// R1527: 몹 그림은 몸 반지름보다 훨씬 넓어, 몸만 안 겹치게 하면 다가오는 무리가 같은 그림 한 덩어리로 보인다.
// 영웅에게서 PACK_FAR 칸 넘게 떨어져 걷는 일반 몹끼리는 PACK_GAP 칸까지 천천히 벌린다. 근접전·공격 중·보스는 예전 그대로.
const PACK_GAP=1.05,PACK_FAR=3.2;
const packFoe=e=>!e.attack&&!e.boss&&!e.midboss&&Math.hypot(e.x-player.x,e.y-player.y)>PACK_FAR;
// R3300: 벽을 돌아 오는 몹은 앞 몹 때문에 뒤로 밀리지 않는다(좁은 모퉁이에서 걸음과 맞비겨 멎었다). 옆과 앞으로 벌리는 몫은 그대로.
function shove(e,x,y,r){const w=window.__STORYWORLD_NAV_R3300__?.way?.(e);if(w){const dx=w.x-e.x,dy=w.y-e.y,l=Math.hypot(dx,dy);if(l>1e-4){const back=(x*dx+y*dy)/l;if(back<0){x-=dx/l*back;y-=dy/l*back;}}}moveActor(e,x,y,r);}
function loosen(a,b,ux,uy,d,ra){const k=Math.min(.012,(PACK_GAP-d)*.12);if(k<.0004)return;shove(a,-ux*k,-uy*k,ra);shove(b,ux*k,uy*k,radiusOf(b));stats.loosened=(stats.loosened||0)+1;}
function separate(dt){const list=[];for(const e of room.enemies){if(liveFoe(e)&&Math.abs(e.x-player.x)<16&&Math.abs(e.y-player.y)<16)list.push(e);if(list.length>=60)break;}
 const n=list.length;for(let i=0;i<n;i++){const a=list[i],ra=radiusOf(a),far=packFoe(a);
  {const dx=a.x-player.x,dy=a.y-player.y,d=Math.hypot(dx,dy),m=ra+.24;if(d>1e-4&&d<m&&!a.attack){const push=Math.min(.06,(m-d)*.5);moveActor(a,dx/d*push,dy/d*push,ra);stats.separations++;}}
  for(let j=i+1;j<n;j++){const b=list[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=(ra+radiusOf(b))*.92;if(d>=m){if(far&&d<PACK_GAP&&packFoe(b))loosen(a,b,dx/d,dy/d,d,ra);continue;}
   const ux=d>1e-4?dx/d:Math.cos(i+j),uy=d>1e-4?dy/d:Math.sin(i+j),over=Math.min(.05,(m-d)*.5),ma=massOf(a),mb=massOf(b),wa=mb/(ma+mb),wb=ma/(ma+mb);
   if(!a.attack)moveActor(a,-ux*over*wa*2,-uy*over*wa*2,ra);if(!b.attack)moveActor(b,ux*over*wb*2,uy*over*wb*2,radiusOf(b));stats.separations++;}}}
function knock(e,src){if(!liveFoe(e)||e.persona)return;const fromX=finite(src?.x,player.x),fromY=finite(src?.y,player.y);let dx=e.x-fromX,dy=e.y-fromY;const d=Math.hypot(dx,dy);if(d<1e-3){dx=e.x-player.x;dy=e.y-player.y;}
 const L=Math.hypot(dx,dy)||1,imp=1.15/massOf(e)*(window.__STORYWORLD_POISE_R4231__?.push(e)??1),v=vel.get(e)||{x:0,y:0};v.x=clamp(v.x+dx/L*imp,-2.2,2.2);v.y=clamp(v.y+dy/L*imp,-2.2,2.2);vel.set(e,v);knocked.add(e);stats.knocks++;}
const knocked=new Set();
function stepKnock(dt){for(const e of [...knocked]){const v=vel.get(e);if(!v||!liveFoe(e)||e.room===null){knocked.delete(e);continue;}
 if(!e.attack){const ox=e.x,oy=e.y;moveActor(e,v.x*dt,v.y*dt,radiusOf(e));if(Math.hypot(e.x-ox,e.y-oy)<Math.hypot(v.x,v.y)*dt*.3){if(Math.hypot(v.x,v.y)>1.1)dustAt(e.x,e.y,1.2);v.x*=.3;v.y*=.3;}}
 const k=Math.exp(-9*dt);v.x*=k;v.y*=k;if(Math.hypot(v.x,v.y)<.03){vel.delete(e);knocked.delete(e);}}}
const wob=new Map();
function wobbleNear(x,y,r,amp){for(const p of room?.props||[]){if(!p||!Number.isFinite(p.x+p.y))continue;const d=Math.hypot(p.x-x,p.y-y);if(d>r)continue;const k=amp*(1-d/r);wob.set('prop:'+p.id,{t:now(),amp:Math.max(k,wob.get('prop:'+p.id)?.amp||0),seed:hash(p.id)%7});stats.wobbles++;if(k>.35)debrisAt(p.x,p.y,2);}}

// ---- ④ 던진 물체 ---------------------------------------------------------------------------------
const objectShot=b=>!!b&&!b.friendly&&!!(b.r61Shot||b.telekinetic||b.r61Tag&&b.r61Shot!==undefined);
const lastShot=new Map();let shotRoom=null;
function watchShots(){if(typeof projectiles==='undefined')return;const seen=new Set();
 /* 방이 바뀌면 옛 방에서 날던 물체의 기억을 터뜨리지 않고 버린다(새 방에서 옛 좌표로 터지지 않게). 아직 날고 있는 것은 아래에서 다시 기억한다. */
 if(shotRoom!==room){shotRoom=room;lastShot.clear();}
 for(const b of projectiles){if(!objectShot(b))continue;seen.add(b);
  if(!b.dead&&prefs.thrown&&b.age>.08&&blockedAt(b.x,b.y,.06)){b.dead=true;stats.wallStops++;}
  if(b.dead&&!b.r113Popped){b.r113Popped=true;const big=b.r61Shot?.kind==='prop';popAt(b.x,b.y,big,b.r114Col||undefined);onPop(b,b.x,b.y);stats.thrownPops++;}
  else if(!b.dead)lastShot.set(b,{x:b.x,y:b.y,big:b.r61Shot?.kind==='prop'});}
 for(const [b,s] of lastShot)if(!seen.has(b)){lastShot.delete(b);if(!b.r113Popped&&prefs.thrown){b.r113Popped=true;popAt(s.x,s.y,s.big,b.r114Col||undefined);onPop(b,s.x,s.y);stats.thrownPops++;}}}
// R114: 던진 물체마다 주인 고유색(b.r114Col)으로 터지고, 큰 물체·무기는 b.r114OnPop으로 폭발을 더한다.
function onPop(b,x,y){if(typeof b.r114OnPop==='function')try{b.r114OnPop(x,y);}catch(e){fail(e);}}

// ---- ③ 조형물 접지(three 기록기) -------------------------------------------------------------------
const bottoms=new Map();let scanBudget=0,scanCanvas=null;
const AHEAD=()=>window.__STORYWORLD_DECODE_AHEAD_R1714__,canRead=im=>{const A=AHEAD();return !A?.ready||A.ready(im);},readTo=(g,...a)=>{const A=AHEAD();if(A?.read)A.read(g,...a);else g.drawImage(...a);};/* R1718: 아직 안 풀린 그림은 뒤에서 풀릴 때까지 '아직 모름'으로 지나간다 */
// 그림 발자국: 아래에서부터 불투명 픽셀이 충분한 첫 줄(f, 0~1)과 그 근처 줄들의 가로 범위(가운데 cx·너비 w, 0~1).
/* R2086: 색만 다른 사본(엔진 색 보정 상자)은 모양이 원본과 같다 → 원본으로 잰다. 사본은 그래픽 카드에 있어 도로 읽어 오는 데 한 번에 4ms(최대 0.2초)였다 */
const originOf=im=>{try{return window.__STORYWORLD_ALPHA_BOX_R1172__?.origin?.(im)||im;}catch(_){return im;}};
function footprintOf(image,sr,fixed){image=originOf(image);const key=fixed||(image.src||image.__r113id||(image.__r113id='c'+Math.random()))+'#'+sr.join(',');if(bottoms.has(key))return bottoms.get(key);if(scanBudget<=0||!canRead(image))return null;scanBudget--;let out=null;
 try{const[sx,sy,sw,sh]=sr;if(sw>3&&sh>3){const W=64,H=Math.max(8,Math.min(192,Math.round(64*sh/sw)));scanCanvas??=document.createElement('canvas');scanCanvas.width=W;scanCanvas.height=H;
  const c=scanCanvas.getContext('2d',{willReadFrequently:true});c.clearRect(0,0,W,H);readTo(c,image,sx,sy,sw,sh,0,0,W,H);const d=c.getImageData(0,0,W,H).data,need=Math.max(2,Math.round(W*.05)),rows=[];let fy=-1;
  for(let y=H-1;y>=Math.floor(H*.35);y--){let n=0;for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>90)n++;if(n>=need){fy=y;break;}}
  for(let y=0;y<H;y++){let n=0;for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>90)n++;rows.push(n/W);}
  if(fy>=0){let lo=W,hi=-1;const y0=Math.max(0,fy-Math.max(3,Math.round(H*.2)));for(let y=y0;y<=fy;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>90){if(x<lo)lo=x;if(x>hi)hi=x;}
   out={f:(fy+1)/H,cx:hi>=lo?(lo+hi+1)/2/W:.5,w:hi>=lo?(hi-lo+1)/W:.5,rows};}else out={f:1,cx:.5,w:.5};stats.groundScans++;}}catch(e){fail(e);out={f:1,cx:.5,w:.5};}
 bottoms.set(key,out);if(bottoms.size>800)bottoms.delete(bottoms.keys().next().value);return out;}
// R1523: 밑동을 묻을 때 그림을 가로로 잘라 내므로, 잘리는 줄이 넓으면(나무뿌리·받침·술통) 자로 자른 듯 평평해진다.
// 잘리는 줄 둘레의 불투명 폭이 그림 폭의 CUT_WIDE 이하인 가는 기둥만 묻고, 나머지는 끝까지 그린다.
// 단, 잘리는 줄부터 밑동까지 그림 폭을 꽉 채운 상자 그림은 원래 바닥이 평평해 묻어도 새로 잘린 자국이 생기지 않으므로 그대로 묻는다.
const CUT_WIDE=.12;
function sinkFor(fp,k){if(!(k>0)||!fp?.rows)return 0;const n=fp.rows.length,y=Math.round(fp.f*(1-k)*n);let w=0;for(let i=Math.max(0,y-2);i<=Math.min(n-1,y+1);i++)w=Math.max(w,fp.rows[i]);if(w<=CUT_WIDE)return k;const foot=fp.rows.slice(Math.max(0,y-2),Math.round(fp.f*n));return foot.length&&Math.min(...foot)>=.98?k:0;}
function sinkPlan(image,sr,k){scanBudget++;return sinkFor(footprintOf(image,sr),k);}
let propIndex=null,propRoom=null;
function propById(id){if(propRoom!==room){propRoom=room;propIndex=new Map();spots.clear();for(const p of room?.props||[])if(p?.id!=null)propIndex.set('prop:'+p.id,p);}return propIndex.get(id);}
// 벽 간격: 벽에 걸린 장식(깃발·부조·액자·횃불 등)과 문·벽·상자·조명은 그대로, 그 밖에 벽에 걸쳐 선 조형물은 그릴 때만
// 가까운 빈 바닥 쪽으로 옮긴다(충돌·저장 자료는 그대로). R111이 이미 옮긴 방 조형물(r111To)과 막는 조형물은 건드리지 않는다.
const WALL_DECOR=/banner|flag|relief|plaque|sign|tapestr|torch|sconce|window|frame|poster|mural|curtain|mirror|clock|shelf|wall|깃발|부조|액자|횃불|창문|벽/i;
const FIXED_ID=/^(ward-|r83|door|gate|portal|exit|r92:light|r103|chest|r71:point-drop|r1740:|r1620:)/;/* r1740: = 서사에 맞춰 놓은 조형물: 자리·발밑을 자료가 정한다 *//* r71:point-drop = 떠 있는 +N 표지판(R1545): 조형물이 아니라 접지시키면 바탕이 테두리 밖으로 끌려간다 */
const spots=new Map();
function wallClose(x,y,c,tall){if(blockedAt(x,y,c))return true;if(tall)for(const[dx,dy]of[[.8,.8],[.8,0],[0,.8]])if(blockedAt(x+dx,y+dy,.18))return true;return false;}
function wallSpot(owner,bh,dpr){const id=String(owner.id||'');{const p0=propById(id);if(p0&&p0.r111To)return null;}/* R412 심사: R111·R412 가 나중에 r111To(그리는 자리)를 정하면 그 자리를 따른다 — 먼저 잡아 둔 자리로 몸만 옮겨 그림자와 떨어지던 것 */if(spots.has(id))return spots.get(id);let out=null;
 try{const raw=id.replace(/^prop:/,''),p=propById(id),path=String(owner.bodyPath||owner.sourcePath||p?.path||p?.art||'');
  if(!FIXED_ID.test(raw)&&!WALL_DECOR.test(path)&&!(p&&(p.r111To||p.solid!==false&&!p.r80PresentationOnly&&!p.r81PresentationOnly))&&Number.isFinite(owner.x+owner.y)){
   const tall=bh/dpr>90,c=tall?.72:.55;
   if(wallClose(owner.x,owner.y,c,tall)){for(let d=.3;d<=1.8&&!out;d+=.3)for(let k=0;k<12;k++){const a=k*Math.PI/6+(hash(id)%12)*.05,x=owner.x+Math.cos(a)*d,y=owner.y+Math.sin(a)*d;if(!wallClose(x,y,c,tall)){out={x,y};break;}}if(out)stats.wallMoves++;}}}catch(e){fail(e);}
 spots.set(id,out);return out;}
function groundScope(rec,owner,start){const cmds=rec.commands;if(!cmds||cmds.length<=start)return;let body=null,bh=0;
 for(let i=start;i<cmds.length;i++){const c=cmds[i];if(c.kind!=='image'||c.owner?.id!==owner.id||!c.points)continue;const h=Math.abs(c.points[3][1]-c.points[0][1]);if(h>bh){bh=h;body=c;}}
 if(!body||bh<6||Math.abs(body.points[1][1]-body.points[0][1])>1||FIXED_ID.test(String(owner.id||'')))return;
 const p=propById(owner.id),dpr=rec.dpr||1;let shift=0,mx=0,my=0,sink=null,at=null;
 if(prefs.ground){const sp=wallSpot(owner,bh,dpr);if(sp){const a=project(owner.x,owner.y),b=project(sp.x,sp.y),pa=rec.point(a.x,a.y),pb=rec.point(b.x,b.y);mx=pb[0]-pa[0];my=pb[1]-pa[1];at=sp;}}
 const fp=prefs.ground?footprintOf(body.image,body.sourceRect,p?.r99Tree?'r99tree:'+p.r99Tree.kind:null):null;let foot=null;// R114: 흔들리는 나무 12장은 같은 밑동을 쓴다
 if(fp){const q=project(owner.x,owner.y),lift=p?clamp(finite(p.visualLiftPx),0,bh/dpr*.7):0,gy=rec.point(q.x,q.y-lift)[1],P=body.points,vis=P[0][1]+(P[3][1]-P[0][1])*fp.f,d=gy-vis;
  if(d>.5&&d<bh*.4){shift=d;stats.grounded++;stats.groundPx+=d/dpr;}
  // R1526: 발밑이 기준보다 조금(키의 20% 안) 아래 그려진 그림은 그만큼 바닥에 가려 잘린다 → 그림은 두고 깊이 기준만 카메라 쪽(+x+y)으로 발밑까지 당긴다.
  if(d<-.5&&d>-bh*.2&&!lift&&!at){const f=project(owner.x+1,owner.y+1),per=rec.point(f.x,f.y)[1]-gy;if(per>1)at={x:owner.x-d/per,y:owner.y-d/per};}
  foot={x:P[0][0]+(P[1][0]-P[0][0])*fp.cx+mx,y:vis+shift+my,w:Math.abs(P[1][0]-P[0][0])*fp.w};
  // R115: 밑동을 땅에 조금 묻는다 — 그림을 아래로 내리고 땅선 아래는 잘라 낸다(조형물·나무).
  let k115=0;try{k115=finite(window.__STORYWORLD_PLAY_R115__?.sinkOf?.(owner,p),0);}catch(_){}
  k115=sinkFor(fp,k115);
  if(k115>0){const s=(vis-P[0][1])*k115,H=P[3][1]-P[0][1];if(s>.5&&H>4){const keep=(vis-P[0][1]-s)/H;if(keep>.3&&keep<1)sink={s,keep,ground:vis+shift};stats.sunk=(stats.sunk||0)+1;}}}
 const w=wob.get(owner.id);let dx=0;if(w){const age=now()-w.t;if(age>.9)wob.delete(owner.id);else dx=Math.sin(age*34+w.seed)*w.amp*3.2*dpr*Math.exp(-age*4.5);}
 for(let i=start;i<cmds.length;i++){const c=cmds[i];if(c.owner?.id!==owner.id)continue;
  // R1526: 3D 깊이는 주인 자리(owner.x·y)로 잡는다. 그림만 옮기면 깊이가 벽 속에 남아 받침이 바닥에, 몸통이 바위에 가려 잘린다 → 기준도 같이 옮긴다(원래 조형물 자료는 그대로).
  //  죄의 방 전용 그림(sinArt)은 그 방 코드가 원래 자리로 되돌려 그리므로 깊이 기준도 원래 자리에 둔다.
  if(at&&!p?.sinArt)c.owner={...c.owner,x:at.x,y:at.y};
  if(c.kind==='image'&&c.points){const isBody=c.image===body.image;if(!isBody&&!mx&&!my)continue;for(let k=0;k<c.points.length;k++){const top=k<2,wx=isBody?(top?dx:dx*.15):0;c.points[k]=[c.points[k][0]+wx+mx,(isBody&&sink&&c===body&&!top?sink.ground:c.points[k][1]+(isBody?shift+(sink&&c===body?sink.s:0):0))+my];}
   if(sink&&c===body&&Array.isArray(c.sourceRect)){const r=c.sourceRect;c.sourceRect=[r[0],r[1],r[2],r[3]*sink.keep];}}
  else if(c.kind==='fill'&&Array.isArray(c.paths)&&foot)shadowTo(c,foot);}}
// 그림자 타원을 그림의 실제 밑동 가운데로 옮기고, 너비를 밑동 너비에 맞춘다(원래 너비의 0.55~1.25배).
function shadowTo(c,foot){if(Array.isArray(c.r114Anchor)){shadowAnchored(c,foot);return;}let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const path of c.paths)for(const q of path.points||[]){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}
 if(!(x1>x0)||y1-y0>(x1-x0)*.9)return;const cx=(x0+x1)/2,cy=(y0+y1)/2,sx=clamp(foot.w*1.1/(x1-x0),.55,1.25),ty=foot.y-(y1-y0)*.12;
 for(const path of c.paths)if(path.points)path.points=path.points.map(q=>[foot.x+(q[0]-cx)*sx,ty+(q[1]-cy)*Math.min(1,.4+sx*.6)]);stats.shadowsMoved++;}
// R114: 빛 방향 그림자(cinema-r114.js)는 발밑 기준점(r114Anchor)을 달고 온다. 가운데로 다시 모으지 않고 기준점을 밑동으로 옮긴다.
function shadowAnchored(c,foot){const[ax,ay]=c.r114Anchor,sx=clamp(foot.w*1.1/Math.max(1,c.r114W||foot.w*1.1),.55,1.25),dx=foot.x-ax,dy=foot.y-ay;
 for(const path of c.paths)if(path.points)path.points=path.points.map(q=>[foot.x+(q[0]-ax)*sx,ay+dy+(q[1]-ay)*Math.min(1,.4+sx*.6)]);c.r114Anchor=[foot.x,foot.y];stats.shadowsMoved++;}
function installGround(){const DC=window.StoryPhase1?.DrawCommands;if(!DC?.prototype||DC.prototype.__r113)return false;const base=DC.prototype.scope;
 DC.prototype.scope=function(owner,fn){if(owner?.kind!=='prop'||!live()||!(prefs.ground||wob.size))return base.call(this,owner,fn);const start=this.commands?.length||0;try{return base.call(this,owner,fn);}finally{try{groundScope(this,owner,start);}catch(e){fail(e);}}};
 Object.defineProperty(DC.prototype,'__r113',{value:true});return true;}

// ---- 설치 -------------------------------------------------------------------------------------
function install(){
 if(typeof blink==='function'){const base=blink;blink=function(...a){if(prefs.ranged&&live()&&solo()&&isRanged(player)&&!steering()&&!busyMenu())return blinkAway.call(this,base,a);return base.apply(this,a);};}
 const tickBase=tick;tick=function(dt,...a){const ok=live()&&solo(),pre=ok?{x:player.x,y:player.y,cx:typeof cam!=='undefined'?cam.x:0,cy:typeof cam!=='undefined'?cam.y:0}:null;
  const before=new Map();if(ok&&prefs.dust)for(const e of room.enemies)if(liveFoe(e))before.set(e,e.x+e.y*1e-3);
  const r=tickBase.call(this,dt,...a);if(!ok||!Number.isFinite(dt)||dt<=0)return r;
  try{ // ① 실검무 고정점
   /* R706: 실검무 중에도 본체를 직접 조종하면(dance-free-r706) 고정점·끝 되돌리기를 하지 않는다 */const freeR706=window.__STORYWORLD_DANCE_FREE_R706__?.on?.()===true;
   if(!freeR706&&prefs.ranged&&anchorHero(player)&&dancing()){if(!dance.anchor){dance.anchor={x:pre.x,y:pre.y};dance.cam={x:pre.cx,y:pre.cy};stats.danceAnchors++;}if(typeof cam!=='undefined'){cam.x=dance.cam.x;cam.y=dance.cam.y;}stats.danceFrames++;danceClone();}
   else if(dance.anchor){const A=dance.anchor;dance.anchor=null;dance.cloneAt=-9;if(!freeR706&&anchorHero(player)&&!blockedAt(A.x,A.y,.23)&&Math.hypot(player.x-A.x,player.y-A.y)<14){player.x=A.x;player.y=A.y;player.moving=false;stats.danceReturns=(stats.danceReturns||0)+1;}}
   if(prefs.physics&&!busyMenu()){separate(dt);stepKnock(dt);}
   watchShots();
   if(prefs.dust&&!busyMenu()){const t=now(),moved=Math.hypot(player.x-pre.x,player.y-pre.y);if(moved>.02&&!dance.anchor&&moved<.6&&t-(hero.dustAt||0)>.16){hero.dustAt=t;dustAt(player.x,player.y);}
    let budget=lowFx()?3:8;for(const e of room.enemies){if(budget<=0)break;if(!before.has(e)||!liveFoe(e))continue;const was=before.get(e),nowv=e.x+e.y*1e-3;if(Math.abs(nowv-was)<.012)continue;const s=enemyDust.get(e)||0;if(t-s<(major(e)?.12:.2))continue;enemyDust.set(e,t);dustAt(e.x,e.y,major(e)?1.8:clamp(radiusOf(e)/.3,.7,1.4));budget--;}}
   stepParts(dt);if(parts.length)ensureLayer();
  }catch(e){fail(e);}return r;};
 const enemyDust=new WeakMap();
 const drawBase=draw;draw=function(...a){scanBudget=lowFx()?2:6;const anc=prefs.ranged&&dance.anchor&&live()?dance.anchor:null;if(!anc)return drawBase.apply(this,a);
  const ox=player.x,oy=player.y;player.x=anc.x;player.y=anc.y;try{return drawBase.apply(this,a);}finally{player.x=ox;player.y=oy;}};
 if(typeof drawEnemy==='function'){const base=drawEnemy;drawEnemy=function(e,...a){if(!prefs.facing||!live()||!inFight(e)||window.__STORYWORLD_ENEMY_FACE_R444__?.owns?.(e))return base.call(this,e,...a);/* R444 이 맡은 몹은 그쪽이 정한다 */
  const keep=e.direction;try{e.direction=enemyFace(e);stats.enemyFaced++;}catch(err){fail(err);return base.call(this,e,...a);}try{return base.call(this,e,...a);}finally{e.direction=keep;}};}
 const G113ally=()=>{try{return !!(player&&player.r720Ally);}catch(_){return false;}};
 // R767 분신: 진짜 영웅 그리기(가장 바깥 drawHero)를 분신 자리에서 한 번 더 — 반투명·짧게. 엔진 ghost(알파 .32·옛 그림)는 거의 안 보여 이걸 쓴다.
 if(typeof drawHero==='function'){const base=drawHero;drawHero=function(...a){const r=base.apply(this,a);if(cloneBusy||!clones.length||!live()||G113ally())return r;const rec=typeof ctx==='object'?ctx:null;if(rec?.commands&&cloneFrame.t===now()&&cloneFrame.c===rec.commands)return r;/* R1785: 한 프레임에 한 번(R945 수묵 분신이 영웅을 또 그릴 때 겹쳐 그리지 않음) */cloneFrame.t=now();cloneFrame.c=rec?.commands||null;/* R1305: 분신은 조종 영웅 것 — 무한 생존 배치 영웅 몸(r720Ally)을 그릴 때 조종 영웅 분신 자리에 배치 영웅을 또 그리던 것 */cloneBusy=true;const t=now(),P=player,keep={x:P.x,y:P.y,direction:P.direction,attackAnim:P.attackAnim,invincible:P.invincible,moving:P.moving};
  try{for(const c of clones){const k=(t-c.t0)/c.life;if(k<0||k>=1)continue;P.x=c.x;P.y=c.y;if(c.dir)P.direction=c.dir;P.attackAnim=Math.max(.05,.24*(1-k));P.invincible=0;P.moving=false;
   let sv=false;const st=Array.isArray(rec?.commands)?rec.commands.length:-1;try{if(typeof ctx!=='undefined'&&ctx){ctx.save();sv=true;ctx.globalAlpha=(ctx.globalAlpha??1)*c.alpha*(1-k*k);}drawHero();settleClone(rec,st);stats.cloneDraws=(stats.cloneDraws||0)+1;}catch(e){fail(e);}finally{if(sv)ctx.restore();}}}
  finally{Object.assign(P,keep);cloneBusy=false;for(let i=clones.length-1;i>=0;i--)if(t-clones[i].t0>=clones[i].life)clones.splice(i,1);}return r;};}
 if(typeof drawHero==='function'){const base=drawHero;drawHero=function(...a){if(!prefs.facing||!live()||player.hp<=0||G113ally())return base.apply(this,a);/* R1305: 배치 영웅 몸은 자기 방향(좌·우)을 쓴다 */let want=null;try{want=heroFace();}catch(err){fail(err);}
  if(!want)return base.apply(this,a);const keep=player.direction;player.direction=want;stats.heroFaced++;try{return base.apply(this,a);}finally{player.direction=keep;}};}
 if(typeof fx==='function'){const base=fx;fx=function(type,x,y,o,...a){if(type==='threadSlashR63'&&dance.anchor&&o?.threadR63&&prefs.ranged)try{o={...o,threadR63:{...o.threadR63,from:{x:dance.anchor.x,y:dance.anchor.y}}};}catch(e){fail(e);}return base.call(this,type,x,y,o,...a);};}
 if(typeof hitEnemy==='function'){const base=hitEnemy;hitEnemy=function(e,value,source,...a){const r=base.call(this,e,value,source,...a);try{if(r&&prefs.physics&&live()&&solo()&&e&&e.hp>0&&!e.boss){knock(e,source&&Number.isFinite(source.x)?source:null);if(Math.random()<.35)wobbleNear(e.x,e.y,1,.4);}}catch(err){fail(err);}return r;};}
 if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(e,...a){if(e?.type!=='r113Layer')return base.call(this,e,...a);try{scope({id:'r113:layer',kind:'effect',x:e.x,y:e.y},()=>{ctx.save();try{drawParts(false);}finally{ctx.restore();}});}catch(err){fail(err);}};}
 if(typeof drawExits==='function'){const base=drawExits;drawExits=function(...a){const r=base.apply(this,a);try{if(prefs.dust&&parts.length&&live())scope({id:'r113:dust',kind:'effect',x:player.x,y:player.y},()=>{ctx.save();try{drawParts(true);}finally{ctx.restore();}});}catch(err){fail(err);}return r;};}
 if(!installGround())setTimeout(()=>{try{installGround();}catch(e){fail(e);}},0);
}
try{install();}catch(e){fail(e);}
window.__STORYWORLD_CLONE_R767__=Object.freeze({spawn:spawnClone,shield,once,busy:()=>cloneBusy,live:()=>clones.length,list:()=>clones.map(c=>({...c}))});
window.__STORYWORLD_PLAY_R113__=Object.freeze({revision:REV,set,prefs:()=>({...prefs}),stats:()=>({...stats,parts:parts.length,failures,lastError}),dance:()=>({...dance}),particles:()=>parts.length,popAt,knock,sinkPlan});
})();
