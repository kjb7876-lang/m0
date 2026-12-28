// R3421 헬 보스 스킬의 발동 — 장착한 스킬(R3420)이 영웅이 손으로 때릴 때마다 낮은 확률로 저절로 나간다. 이야기·사몽·무한생존·무한의 탑·완전 3D 탑이 같은 표를 쓴다.
//  · 세는 법: 영물(spirit-beast-passive)과 같은 '손으로 친 한 번'(actionKey). 한 번 휘둘러 여럿을 맞혀도 한 번만 굴리고, 한 번에 하나만 나간다.
//    패시브·소환수·지속 피해·보스 스킬 자신이 준 피해로는 굴리지 않는다 → 서로 불러내 끝없이 도는 일이 없다.
//  · 스킬마다 확률 7%, 재사용 7초, 서로 .5초 간격. 한 시전은 적 하나를 한 번만 때리고 많아야 여덟을 맞힌다. 피해 = 공격력 × 모양 계수 × 등급.
//    피해는 엔진 hitEnemy 를 지나므로 자아 회복도(1%마다 +1%)·난이도·보스 초당 상한이 그대로 걸린다.
//  · 모양 열 가지는 보스가 쓰던 것(R1346)을 영웅 쪽에서 적에게 쓰게 줄여 옮겼다(자리 최대 7). 성질 넷: 강타(피해 +12%)·둔화(1.2초)·흡수(체력 .8%)·광역(넓게, 피해 -8%).
//  · 그림은 그 보스의 시트 그대로 쓰되 빛깔을 옅고 희게(정화된 것) 해서 적이 쓰는 것과 헷갈리지 않게 한다. 새로 그린 도형은 없다. 장착한 스킬의 시트만 부른다.
//  · 완전 3D 탑은 엔진 전투를 쓰지 않으므로 탑의 영물 자리(R3280 mount)를 감싸 같은 탑 안에서 굴린다. 탑 파일은 고치지 않는다.
//  · 함께하기에서는 방장 화면의 자기 영웅만(영물과 같다). 영화 모드에서는 쉰다.
//  점검 window.__STORYWORLD_BOSS_SKILL_FIGHT_R3421__.
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
const BS=window.__STORYWORLD_BOSS_SKILLS_R3420__;if(!BS||window.__STORYWORLD_BOSS_SKILL_FIGHT_R3421__)return;
const REV='R3421-boss-skill-fight-1',TAU=Math.PI*2,F=Object.freeze,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},clamp=(v,a,b)=>v<a?a:v>b?b:v;
const RULE=F({CHANCE:.07,CD:7,GAP:.5,POWER:1.3,LEAD:.42,TARGETS:8,CASTS:5,RADIUS:1.15,WIDE:1.5,SLOW:1.2,HEAL:.008,SIZE:1.55,ALPHA:.62,BODY:.3,AIM:1.32});
const TRAITS=F({p:F({name:'강타',text:'피해 +12%',mul:1.12}),s:F({name:'둔화',text:'맞은 적 1.2초 둔화',mul:1}),h:F({name:'흡수',text:'맞히면 체력 0.8% 회복',mul:1}),w:F({name:'광역',text:'넓은 범위 · 피해 -8%',mul:.92})});
/* 모양: [이름, 성질, 계수] — 자리가 흩어져 적 하나를 덜 덮는 모양일수록 여럿을 맞히므로 계수를 조금 낮춘다 */
const SHAPES=F({line:F(['직선','p',1]),zigzag:F(['지그재그','p',1]),cross:F(['십자','p',1]),chase:F(['추적','p',1.02]),ring:F(['고리','s',1]),wall:F(['벽','s',1]),spiral:F(['나선','h',.96]),orbit:F(['공전','h',.94]),expand:F(['퍼짐','w',1]),rain:F(['비','w',1])});
const stats={rolls:0,casts:0,strikes:0,hits:0,damage:0,healed:0,waits:0,draws:0,towerCasts:0,errors:0,ms:0,frames:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const specOf=it=>{const row=it&&BS.row(it.id),sh=row&&SHAPES[row.shape];if(!sh)return null;const tr=TRAITS[sh[1]];return {row,shape:row.shape,trait:sh[1],chance:RULE.CHANCE,cd:RULE.CD,power:RULE.POWER*sh[2]*tr.mul*BS.GRADES[it.g].power,radius:sh[1]==='w'?RULE.WIDE:RULE.RADIUS};};
/* 장착이 바뀔 때만 다시 만든다 */
let loadV=-1,loadout=[];function load(){const v=BS.version();if(v!==loadV){loadV=v;loadout=BS.on()?BS.equipped().filter(Boolean).map(it=>{const s=specOf(it);return s&&{...s,g:it.g,uid:BS.uid(it),key:it.id};}).filter(Boolean):[];}return loadout;}
/* 다시 쓸 수 있는 때는 스킬마다 따로 */
const chooser=()=>{const ready=new Map();let gate=-Infinity;return {reset(){ready.clear();gate=-Infinity;},pick(list,t,rnd,ok){if(!list.length||t<gate)return null;const from=Math.floor(rnd()*list.length)%list.length;for(let i=0;i<list.length;i++){const s=list[(from+i)%list.length];if(t<(ready.get(s.key)??-Infinity)||ok&&!ok(s))continue;stats.rolls++;if(rnd()<s.chance){ready.set(s.key,t+s.cd);gate=t+RULE.GAP;return s;}}return null;}};};

// ── 자리(순수 함수) ── h 영웅, e 겨눈 적, others 가까운 다른 적. 결과 [{x,y,d}] 첫 자리는 늘 겨눈 적 위
function spots(shape,h,e,others=[],rnd=Math.random){const out=[{x:e.x,y:e.y,d:0}],dx=e.x-h.x,dy=e.y-h.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,add=(x,y,d)=>out.push({x,y,d});
 if(shape==='line'||shape==='zigzag')for(const i of [-1,1,2,3]){const o=shape==='zigzag'?(i%2?.8:-.6):0;add(e.x+ux*i*1.25-uy*o,e.y+uy*i*1.25+ux*o,(i+1)*.09);}
 else if(shape==='wall')for(const i of [-1,1,-2,2])add(e.x-uy*i*1.2,e.y+ux*i*1.2,Math.abs(i)*.1);
 else if(shape==='cross')for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])add(e.x+a*1.45,e.y+b*1.45,.16);
 else if(shape==='ring')for(let i=0;i<5;i++)add(e.x+Math.cos(i*TAU/5)*1.8,e.y+Math.sin(i*TAU/5)*1.8,.1+i*.05);
 else if(shape==='expand')for(let i=0;i<4;i++)add(e.x+Math.cos(i*TAU/4+.6)*2.2,e.y+Math.sin(i*TAU/4+.6)*2.2,.3);
 else if(shape==='spiral')for(let i=1;i<6;i++)add(e.x+Math.cos(i*1.25)*.55*i,e.y+Math.sin(i*1.25)*.55*i,i*.1);
 else if(shape==='orbit')for(let i=0;i<5;i++)add(h.x+Math.cos(Math.atan2(dy,dx)+.63+i*TAU/6)*1.9,h.y+Math.sin(Math.atan2(dy,dx)+.63+i*TAU/6)*1.9,.08+i*.09);
 else if(shape==='rain')for(let i=0;i<4;i++){const a=rnd()*TAU,r=1.3+rnd()*1.6;add(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,.12+i*.12);}
 else if(shape==='chase')others.slice(0,3).forEach((o,i)=>add(o.x,o.y,.16*(i+1)));
 return out;}

// ── 엔진 전투 ──
const P=()=>G(()=>player,null),R=()=>G(()=>room,null),T=()=>G(()=>time,0),BP=()=>window.SpiritBeastPassive;
const alive=e=>!!e&&e.hp>0&&!e.deadRecorded&&!e.dead&&!e.ally&&!e.friendly&&!e.disabled&&e.visible!==false&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&G(()=>damageable3(e),true)!==false;
const paused=()=>G(()=>!started||modal||loading||!!storyScene,true);
const mix=chooser(),seen=new Set();let casts=[],serial=0,dealing=false,arena=null,actor=null,lastT=0;
function clear(){casts=[];seen.clear();mix.reset();}
const phone=()=>G(()=>window.__STORYWORLD_MOBILE_R63__.isMobile(),false)===true;
/* 그림은 엔진의 그림 보관함으로만 부른다: 휴대폰은 R980 이 큰 그림을 절반 사본으로 올리고, 방을 옮기면 엔진이 비운다. 따로 줄인 캔버스를 쥐어 보았더니 휴대폰 화면에서 한 장면이 0.5~0.9초 멈췄다(2026-12-28 측정) */
const asked=new Map();function image(path){const im=G(()=>readyImage(path)?.image,null);if(im)return im;const t=G(()=>performance.now(),0);if(t-(asked.get(path)??-1e9)>1500){asked.set(path,t);G(()=>Promise.resolve(ensureImages([path])).catch(()=>{}));}return null;}
const clearTo=(a,b)=>G(()=>clearLine(a,b),true)!==false,wall=(x,y)=>G(()=>blocked(x,y,.2,room),false)===true;
function onHit(e,src){const list=load();if(!list.length||dealing)return;const p=P(),r=R(),B=BP();if(!p||!r?.enemies||!(p.hp>0)||paused()||!B?.actionKey||!B.isLocal(p))return;const key=B.actionKey(src,p);if(key==null)return;
 if(arena!==r||actor!==p||T()<lastT){clear();arena=r;actor=p;}if(seen.has(key))return;if(seen.size>=192)seen.delete(seen.values().next().value);seen.add(key);if(casts.length>=RULE.CASTS)return;
 const s=mix.pick(list,T(),Math.random,q=>{if(image(q.row.sheet.path))return true;stats.waits++;return false;});if(!s)return;
 let at=alive(e)&&r.enemies.includes(e)?e:null;const near=[];for(const o of r.enemies)if(o!==at&&alive(o)){const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<6)near.push([d,o]);}near.sort((a,b)=>a[0]-b[0]);if(!at){at=near.find(([,o])=>clearTo(p,o))?.[1];if(!at)return;}
 cast(s,p,at,near.map(q=>q[1]).filter(o=>o!==at));}
function cast(s,p,e,others){const sh=s.row.sheet,t=T(),n=sh.n/sh.fps,lead=n*RULE.LEAD,ap=G(()=>attackPower(),0);if(!(ap>0))return null;
 const rows=spots(s.shape,p,e,others).filter((q,i)=>!i||!wall(q.x,q.y)&&clearTo(e,q)).map((q,k)=>({x:q.x,y:q.y,t:t+q.d,k,hit:false}));/* k=0 은 겨눈 적 위 */
 const C={s,id:++serial,room:R(),p,core:e,t0:t,end:Math.max(...rows.map(q=>q.t))+n,lead,dmg:ap*s.power,rows,done:new Set(),healed:false,src:{kind:'boss-skill-r3421',bossSkillR3421:s.key,owner:'ally',ally:true,friendly:true,r118Splash:true,attackId:'r3421:'+serial}};
 rows.sort((a,b)=>a.x+a.y-b.x-b.y);casts.push(C);stats.casts++;if(!G(()=>window.__STORYWORLD_BOSS_SKILL_WINDOW_R3422__.named(s.row.name),false))G(()=>floatText(s.row.name,p.x,p.y-.35,'#f3e3b4'));arm();return C;}
function strike(C,q){stats.strikes++;const r=C.room;dealing=true;try{for(const e of r.enemies.slice()){if(C.done.size>=RULE.TARGETS||R()!==r)break;if(C.done.has(e)||!alive(e))continue;const hx=e.x+(+e.combatProfile?.hurtbox?.x||0),hy=e.y+(+e.combatProfile?.hurtbox?.y||0),er=clamp(+e.radius||.3,.12,2.5);if((hx-q.x)**2+(hy-q.y)**2>(C.s.radius+er)**2)continue;
   const was=e.hp;C.done.add(e);if(hitEnemy(e,C.dmg,C.src)===false||!(e.hp<was)){C.done.delete(e);continue;}stats.hits++;stats.damage+=was-e.hp;if(C.s.trait==='s'&&e.hp>0){e.r75ArveliaSlowUntil=Math.max(e.r75ArveliaSlowUntil||0,T()+RULE.SLOW);G(()=>window.__STORYWORLD_DOTS_STATUS_R1153__.mark(e,'warp',RULE.SLOW));}
   if(C.s.trait==='h'&&!C.healed&&P()===C.p&&C.p.hp>0){C.healed=true;const m=G(()=>maxHP(),0),b=C.p.hp;if(m>b){C.p.hp=Math.min(m,b+m*RULE.HEAL);stats.healed+=C.p.hp-b;}}}}finally{dealing=false;}}
function step(){const t=T();if(t<lastT-.01||R()!==arena||P()!==actor||!(P()?.hp>0)){if(casts.length||seen.size)clear();lastT=t;return;}lastT=t;if(!casts.length)return;for(const C of casts){for(const q of C.rows)if(!q.hit&&t>=q.t+C.lead){q.hit=true;strike(C,q);if(R()!==C.room||P()!==C.p){clear();return;}}}casts=casts.filter(C=>t<C.end);if(casts.length)arm();}
/* 때린 순간은 엔진 hitEnemy 안의 영물 패시브(SpiritBeastPassive.onHit) 바로 다음 줄에서 부른다: 근접 기본 공격은 바깥에서 보면 출처가 비어 있다 */
let warmAt=0;if(typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);try{if(!paused()){const t=performance.now();if(t>=warmAt){warmAt=t+1500;/* 장착한 것의 그림만 미리 부른다 */if(started&&BP()?.isLocal(P()))for(const s of load())image(s.row.sheet.path);}step();}}catch(err){fail(err);}return r;};}

/* 겨눈 자리(R3440)는 두 겹으로 나눠 그린다: 진한 겹은 영웅과 적의 몸 뒤, 옅은 겹은 몸 앞(영웅과 겹치면 BODY 까지, 적 위에서는 FRONT 까지). 그래서 바닥에서는 또렷하고 몸은 그대로 보인다.
   투명한 여백까지 세어 큰 그림을 통째로 옅게 하던 규칙(R350·R409)은 이미 지킨 셈이라 건너뛴다(r350 표시) */
function bodyOrder(cmds){let o=Infinity;for(const c of cmds)if((c?.owner?.kind==='hero'||c?.owner?.kind==='enemy')&&c.kind==='image'&&c.order<o)o=c.order;return o;}

// ── 그리기 ── 적의 것과 다르게 옅고 희게. filter 는 밝기·채도만(기록기 안전)
/* 겨눈 자리의 한 장(R3440)은 바닥에 묻히지 않게 제 색을 남기고, 같은 모양의 어두운 밑그림을 세 쪽으로 조금씩 밀어 깔아 고른 먹선을 두른다 */
/* 보라 테가 그림보다 먼저 보여 고른 표시처럼 읽히는 시트는 색을 눌러 그린다(R3441) */
const SOFT={'assets/r1647/core-root.webp':'saturate(.5) brightness(1.3)'};
const TINT='saturate(.5) brightness(1.4)',AIM='saturate(1.35) brightness(1.2)',UNDER='brightness(0)',DARK=.62,RIM=.0175,FRONT=.56,ROUND=[[0,-1],[.87,.5],[-.87,.5]],SENT={type:'r3421-fx',x:0,y:0,age:0,life:Infinity};
function arm(){const l=G(()=>effects,null);if(Array.isArray(l)&&!l.includes(SENT)){SENT.age=0;l.push(SENT);}}
/* 진하기: 피어오름 → 닿는 순간 가장 또렷 → 옅어짐. 몸을 덮는 자리는 .3 까지(R1369) */
function shade(u,cover,x=RULE.ALPHA){const k=u<.12?.35+u*5:u>.6?Math.max(0,1-(u-.6)/.4):1;return clamp(k,0,1)*(cover?Math.min(RULE.BODY,x*.5):Math.min(RULE.ALPHA,x));}
function draw(){const c=G(()=>ctx,null);if(!c||!casts.length)return;const t0=performance.now(),t=T(),calm=G(()=>settings.lowFx||settings.reducedMotion,false)===true,a=project(0,0),b=project(1,0),U=Math.hypot(b.x-a.x,b.y-a.y)*1.25,p=P(),hq=project(p.x,p.y),ah=G(()=>actorHeight(),0)||U*1.7,level=clamp(+G(()=>window.__STORYWORLD_HIT_TRANSLUCENT_R1271__.level(),RULE.ALPHA)||RULE.ALPHA,.05,1);/* 설정 '이펙트 불투명도' */
 for(const C of casts){const sh=C.s.row.sheet,im=image(sh.path);if(!im)continue;const life=sh.n/sh.fps,wide=U*RULE.SIZE*sh.scale*(C.s.trait==='w'?1.12:1)*sh.w/256*(sh.h>sh.w?256/sh.h*1.1:1);
  C.rows.forEach((q,i)=>{const W=wide*(q.k===0?RULE.AIM:1),H=W*sh.h/sh.w;const e=t-q.t;if(e<0||e>=life||calm&&q.k>2/* 효과 줄이기: 겨눈 자리와 둘만 */)return;const f=Math.min(sh.n-1,Math.floor(e*sh.fps)),s=project(q.x,q.y),x=s.x-W/2,y=s.y-H*sh.py/sh.h;if(x>innerWidth*1.2||x+W<-innerWidth*.2)return;
   const list=c.commands,aim=q.k===0,tone=SOFT[sh.path]||AIM,floor=aim&&Array.isArray(list)?bodyOrder(list):Infinity,split=Number.isFinite(floor);
   const cover=Math.min(x+W*.8,hq.x+ah*.2)-Math.max(x+W*.2,hq.x-ah*.2)>ah*.12&&Math.min(y+H,hq.y)-Math.max(y,hq.y-ah)>ah*.3&&q.x+q.y>p.x+p.y-.2,al=shade(e/life,cover&&!split,level);if(al<=.01)return;
   if(q.flip===undefined){const d=s.x-hq.x;q.flip=!!sh.face&&Math.abs(d)>U*.35&&Math.sign(d)!==sh.face;}
   const one=(alpha,filter,dx=0,dy=0)=>{c.globalAlpha=alpha;c.filter=filter;c.drawImage(im,f%sh.cols*sh.w,Math.floor(f/sh.cols)*sh.h,sh.w,sh.h,x+dx,y+dy,W,H);};
   const put=()=>{c.save();try{if(q.flip){c.translate(s.x,0);c.scale(-1,1);c.translate(-s.x,0);}if(split){const near=cover?Math.min(al,shade(e/life,true,level)):al/RULE.ALPHA*FRONT,far=1-(1-al)/(1-near);const d=Math.max(1,W*RIM);for(const [u,v] of ROUND)one(al/RULE.ALPHA*DARK,UNDER,u*d,v*d);one(far,tone);one(near,tone);}else one(al,aim?tone:TINT);}finally{c.restore();}};
   const from=split?list.length:0;
   if(typeof c.scope==='function')c.scope({id:'hero-r3421:'+C.id+':'+i,kind:'effect',ownerType:'player',x:q.x,y:q.y,groundAligned:false,r1369edge:true,...(split?{r350:true}:null),sourcePath:sh.path},put);else put();
   if(split)for(let n=from;n<Math.min(from+ROUND.length+1,list.length);n++)list[n].order=floor-.5+(n-from)*.01;stats.draws++;});}
 stats.ms+=performance.now()-t0;stats.frames++;}
if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(f,...a){if(f&&f.type==='r3421-fx'){try{draw();}catch(err){fail(err);}return;}return base.apply(this,[f,...a]);};}

// ── 완전 3D 탑 ── 보스 하나뿐이라 자리는 보스 발밑(과 양옆 둘). 피해는 탑의 기본 공격 한 대를 '공격력'으로 본다. 탑의 hurtBoss 가 난이도·회복도·초당 상한을 그대로 건다
function tower(env,base){const list=load().slice(),T3=env.T,tex=new Map(),mixT=chooser(),keys=new Set(),live=[],planes=[];let gone=false,clock=0;const half=phone();
 async function get(s){const path=s.row.sheet.path;let t=await env.texture(path);if(gone){t?.dispose();return;}if(half&&t?.image?.width>900){/* 휴대폰은 가로세로 절반 */const c=document.createElement('canvas');c.width=t.image.width>>1;c.height=t.image.height>>1;c.getContext('2d').drawImage(t.image,0,0,c.width,c.height);const h=new T3.CanvasTexture(c);h.colorSpace=t.colorSpace;t.dispose();t=h;}t.generateMipmaps=false;t.minFilter=T3.LinearFilter;tex.set(s.key,t);G(()=>env.init?.(t));}
 const wait=(async()=>{for(const s of list)try{await get(s);}catch(e){fail(e);}while(planes.length<3&&!gone)planes.push(plane());return true;})();
 function plane(){const g=new T3.PlaneGeometry(1,1);g.translate(0,.5,0);const m=new T3.Mesh(g,new T3.MeshBasicMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,fog:false,color:0xf6f2ff}));m.renderOrder=4;m.frustumCulled=false;m.visible=false;m.userData.r1487=m.userData.r1055Skip=true;m.name='r3421-skill';env.scene.add(m);return {m,f:-1,key:null};}
 function hit(key){if(gone||key==null||!list.length||keys.has(key))return;const h=env.hero(),b=env.boss();if(!h||h.dead||!b||b.dead)return;if(keys.size>=96)keys.delete(keys.values().next().value);keys.add(key);const s=mixT.pick(list,clock,env.rnd,q=>tex.has(q.key));if(!s)return;const sh=s.row.sheet,n=sh.n/sh.fps;live.push({s,t:clock,n,lead:n*RULE.LEAD,done:false,dmg:env.base()*s.power,x:b.x,z:b.z});if(live.length>3)live.shift();stats.towerCasts++;G(()=>floatTower(s.row.name));}
 function stepT(dt){if(!(dt>0))return;clock+=dt;const b=env.boss(),h=env.hero();if(!h||h.dead){live.length=0;return;}for(const C of live){if(b&&!b.dead&&!C.done){C.x=b.x;C.z=b.z;}if(!C.done&&clock>=C.t+C.lead){C.done=true;if(b&&!b.dead){env.hurt(C.dmg,false);stats.hits++;if(C.s.trait==='s')env.slow(RULE.SLOW);if(C.s.trait==='h')env.heal(.3);}}}for(let i=live.length-1;i>=0;i--)if(clock>=live[i].t+live[i].n)live.splice(i,1);}
 function drawT(cam){let k=0;for(const C of live){const t=tex.get(C.s.key),q=planes[k];if(!t||!q)continue;k++;const sh=C.s.row.sheet,u=(clock-C.t)/C.n,f=clamp(Math.floor((clock-C.t)*sh.fps),0,sh.n-1),m=q.m,b=env.boss();if(q.key!==C.s.key){q.key=C.s.key;m.material.map=t;m.material.needsUpdate=true;q.f=-1;}
   if(q.f!==f){q.f=f;const rows=Math.ceil(sh.n/sh.cols),x=f%sh.cols/sh.cols,y=1-(Math.floor(f/sh.cols)+1)/rows,w=1/sh.cols,h=1/rows,U=m.geometry.attributes.uv,e=.002;U.setXY(0,x+e,y+h-e);U.setXY(1,x+w-e,y+h-e);U.setXY(2,x+e,y+e);U.setXY(3,x+w-e,y+e);U.needsUpdate=true;}
   const r=b?b.r:.8,dx=cam.x-C.x,dz=cam.z-C.z,d=Math.hypot(dx,dz)||1,size=clamp(2.1*Math.min(1.5,sh.scale),2.1,3.2),H=size*sh.h/sh.w;m.scale.set(size,H,1);m.position.set(C.x+dx/d*Math.min(d*.4,r+.15),env.ground(C.x,C.z)-H*(1-sh.py/sh.h),C.z+dz/d*Math.min(d*.4,r+.15));m.rotation.y=Math.atan2(dx,dz);m.material.opacity=shade(u,false)*.92*clamp((d-1.5)/1.5,0,1);m.visible=m.material.opacity>.01;}
  for(;k<planes.length;k++)planes[k].m.visible=false;}
 function dispose(){gone=true;live.length=0;for(const q of planes){q.m.parent?.remove(q.m);q.m.geometry.dispose();q.m.material.dispose();}planes.length=0;for(const t of tex.values())t.dispose();tex.clear();}
 now3=F({live:()=>live.map(C=>({id:C.s.key,done:C.done,u:(clock-C.t)/C.n})),planes:()=>planes.filter(q=>q.m.visible).length,ready:()=>tex.size});
 const both=(a,b)=>(...x)=>{const r=base?base[a](...x):undefined;try{b(...x);}catch(e){fail(e);}return r;};
 return F({...(base||{}),hit:both('hit',hit),step:both('step',stepT),draw:both('draw',drawT),clear:both('clear',()=>{live.length=0;}),dispose:both('dispose',()=>{dispose();now3=null;}),wait:Promise.all([base?base.wait:null,wait]),inspect:()=>base?base.inspect():null});}
let now3=null;const floatTower=name=>window.__STORYWORLD_BOSS_SKILL_WINDOW_R3422__?.called?.(name);
{const B=window.__STORYWORLD_TOWER_BEAST_R3280__;if(B?.mount)window.__STORYWORLD_TOWER_BEAST_R3280__=F({...B,mount(env){const base=B.mount(env);try{return load().length?tower(env,base):base;}catch(e){fail(e);return base;}}});}

window.__STORYWORLD_BOSS_SKILL_FIGHT_R3421__=F({revision:REV,RULE,TRAITS,SHAPES,specOf,load,cast:(i=0)=>{const s=load()[i],p=P(),r=R();if(!s||!p||!r)return false;const e=r.enemies.filter(alive).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(!e||!image(s.row.sheet.path))return false;if(arena!==r||actor!==p){clear();arena=r;actor=p;}return !!cast(s,p,e,r.enemies.filter(o=>o!==e&&alive(o)&&Math.hypot(o.x-e.x,o.y-e.y)<6));},
 casts:()=>casts,tower:()=>now3,onHit,clear,pure:F({spots,chooser,shade}),reset(){for(const k of Object.keys(stats))stats[k]=0;},inspect:()=>({revision:REV,...stats,live:casts.length,lastError})});
})();
