// R1497c 헌터 E(회피 도약 '피의 대시', escape) 손그림 프레임 이펙트 — 사용자 2026-12-19 "원거리영웅은 [분신] 없애 그냥 이펙트만 나가는걸로,
//  이펙트가 없으면 닷츠나 제미나이랑 협업해서 프레임애니메이션 적용". R1497b 가 분신을 없앤 뒤 헌터 E 는 73a 원천 정지 그림(storySourceSkill
//  warning·flight)만 남아 있었다 → Dots SW-R1497 r2(2026-12-29 납품, r1 은 게임에서 너무 옅어 진한 먹·굵은 획으로 다시 받음) 시트 2장으로 바꾼다.
//   burst = 발밑에서 튀는 깃털·먹 바람결(8칸, 칸 가운데 아래를 발밑에) / trail = 물러서는 쪽으로 끌리는 주홍·실버 획(8칸, 오른쪽 진행 → 회피 방향으로 돌림).
//  자산: assets/r1497c/hunter-e-plume.webp(Dots 납품 이름 hunter-e-burst.webp — 바이트·sha 그대로, 이름만 바꿈: R1369 은 그림 이름의 'burst' 낱말로
//   적중 이펙트(.16초 뒤 ≤.25)로 보아 회피 시전 깃털이 사라졌다)·hunter-e-trail.webp (3072×384, Dots 무손실 원본, sha 는 아래 SHEETS).
//  거는 곳: 엔진 fx('storySourceSkill',…) 의 헌터 E warning 단계(시전 순간, 영웅 자리) 한 번. 회피 방향 = 가장 가까운 적의 반대쪽(없으면 겨눈 쪽의 반대).
//  그림이 실제로 디코드된 뒤에만 같은 시전의 원천 정지 그림(warning·flight)을 그리기에서 뺀다(R292 서하 E 와 같은 규칙). 판정·피해·쿨타임·확률 회피(R1022)는 그대로.
//  자리(R1497c 3판, 7분야 심사 12-29 8.04 지적 반영 — R350·R1369 규칙은 그대로 두고 그림 쪽만 맞춤):
//   둘 다 바닥에 붙은 그림(groundAligned — 몸 뒤, R350 가림 대상 아님). 궤적은 발밑 .3칸에서 시작해 영웅과 이어지고 크기는 예전의 70%.
//   깃털은 바닥에 눕힌 모양(세로 .45)으로 출발 자리에.
//   궤적은 길이 방향 6조각으로 나눠 그린다(같은 변환·맞닿은 원본 칸이라 화면은 한 장) — R1369 몸 가림은 명령마다 축 정렬 상자로 재므로,
//   비스듬히 돌린 한 장은 상자가 영웅 몸 상자를 통째로 덮어 실제로 안 덮어도 ×.5 로 옅어졌다(헤드리스 실측). 조각마다 상자가 작아 실제 겹친 만큼만 잰다.
//   깃털은 원점을 그림 위쪽 끝에 둬 출발 자리 발밑에서 앞쪽 바닥으로 퍼지게 — R1369 는 몸 상자를 10% 넘게 덮는 이펙트만 옅게 하는데
//   영웅 오라·EGO 후광이 몸을 늘 100% 덮으므로(실측) 10% 아래로 두어야 시전 상한 .666 을 받는다.
//   자동 순간이동(R1194)을 켜면 시전 순간 자리(출발)에 깃털, 출발 → 도착 쪽으로 궤적이 남는다.
//  분신·사람 실루엣 없음(R1497b 유지). 수묵 먹빛+주홍이라 source-over(screen 이면 먹이 사라짐). Three.js 기록기: ctx.filter 안 씀.
//  끄기: localStorage['storyworld.r1497c.hunterE']='0' 또는 __STORYWORLD_HUNTER_E_R1497C__.set(false). R292 끄기(storyworld.r292.fx off)도 따른다.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HUNTER_E_R1497C__)return;
const REV='R1497c-hunter-e-fx-4',KEY='storyworld.r1497c.hunterE',CELL=384,FRAMES=8,DUR=.5;
const SHEETS={
 burst:{path:'assets/r1497c/hunter-e-plume.webp',sha256:'c02e2692cafa58e5eca4a1ec068f2b96395152918861d2d29f4ae0190c891c18',origin:[190,85],scale:4.6,squash:.45,lift:0,crop:[30,72,350,340],push:0,ground:true},
 trail:{path:'assets/r1497c/hunter-e-trail.webp',sha256:'a674082770e34968e69106037840d569fe021c5d8c86811c2142f9b67d3c7c56',origin:[40,196],scale:4.2,lift:0,crop:[21,130,363,256],push:.3,ground:true,slices:6}};
const g=f=>{try{return f();}catch(_){return undefined;}};const fin=v=>typeof v==='number'&&Number.isFinite(v);
let on=g(()=>localStorage.getItem(KEY))!=='0';
const r292Off=()=>g(()=>JSON.parse(localStorage.getItem('storyworld.r292.fx')||'null')?.on===false)===true;
const stats={plays:0,drawn:{burst:0,trail:0},hidden:0,skipped:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const T=()=>typeof time==='number'?time:0;const H=()=>typeof actorHeight==='function'?actorHeight():60;
const asked=new Map();
function image(s){try{const got=typeof readyImage==='function'?readyImage(s.path):null;if(got?.image)return got.image;
 const t=Date.now();if(t-(asked.get(s.path)||0)>1500){asked.set(s.path,t);if(typeof ensureImages==='function')Promise.resolve(ensureImages([s.path])).catch(()=>{});}}catch(e){fail(e);}return null;}
const active=()=>on&&!r292Off();
const ready=()=>!!(image(SHEETS.burst)&&image(SHEETS.trail));
const list=[],SENT={type:'r1497c-hunter-e',x:0,y:0,age:0,life:Infinity,r1497cSentinel:true};
function arm(){try{if(typeof effects!=='undefined'&&Array.isArray(effects)&&!effects.includes(SENT)){SENT.age=0;effects.push(SENT);}}catch(_){}}
/* 엔진 dash(c,escape)(index.html) 와 같은 차례(2차 심사 12-29 8.33 — 방향키·적 없음에서 궤적이 실제 회피와 어긋남): 누른 방향(방향키·조이스틱,
   화면 → 세계 norm(sx+2sy, 2sy−sx)) → 7칸 안 가장 가까운 적의 반대쪽 → 겨눈 쪽. 시전 직후 flight 단계가 실제 끝점(tx,ty)을 주면 그쪽으로 바로잡는다. */
function escapeAngle(x,y,aim){
 const k=g(()=>typeof keys!=='undefined'&&keys&&typeof keys.has==='function'?keys:null),j=g(()=>typeof joystickVector!=='undefined'?joystickVector:null)||{x:0,y:0};
 const sx=(k&&k.has('ArrowRight')?1:0)-(k&&k.has('ArrowLeft')?1:0)+(+j.x||0),sy=(k&&k.has('ArrowDown')?1:0)-(k&&k.has('ArrowUp')?1:0)+(+j.y||0);
 const vx=sx+2*sy,vy=2*sy-sx;if(Math.hypot(vx,vy)>1e-6)return Math.atan2(vy,vx);
 const e=g(()=>typeof nearestEnemy==='function'?nearestEnemy(7):null);
 if(e&&fin(e.x)&&fin(e.y)&&Math.hypot(x-e.x,y-e.y)>.01)return Math.atan2(y-e.y,x-e.x);return fin(aim)?aim:0;}
function play(x,y,angle){if(!fin(x)||!fin(y))return null;if(list.length>=4)list.shift();const e={x,y,angle:fin(angle)?angle:0,t0:T()};list.push(e);stats.plays++;arm();return e;}
function screenAngle(x,y,a){const p=project(x,y),q=project(x+Math.cos(a),y+Math.sin(a));return Math.atan2(q.y-p.y,q.x-p.x);}
function drawSheet(e,s,kind,fr,ang){const im=image(s);if(!im){stats.skipped++;return;}
 const unit=(typeof TILE==='number'?TILE:32)*(typeof zoom==='number'?zoom:1),px=e.x+Math.cos(e.angle)*(s.push||0),py=e.y+Math.sin(e.angle)*(s.push||0),q=project(px,py),sc=s.scale*unit/CELL,flip=kind==='trail'&&Math.cos(ang)<0;
 const c=s.crop||[0,0,CELL,CELL],cw=c[2]-c[0],ch=c[3]-c[1];
 ctx.save();try{const run=()=>{ctx.globalCompositeOperation='source-over';ctx.translate(q.x,q.y-H()*s.lift);if(kind==='trail'&&ang)ctx.rotate(ang);ctx.scale(sc,(flip?-sc:sc)*(s.squash||1));
   const n=Math.max(1,s.slices|0);for(let i=0;i<n;i++){const a=c[0]+Math.round(cw*i/n),b=c[0]+Math.round(cw*(i+1)/n);ctx.drawImage(im,fr*CELL+a,c[1],b-a,ch,a-s.origin[0],c[1]-s.origin[1],b-a,ch);}};
  if(typeof ctx.scope==='function')ctx.scope({id:'r1497c:'+(kind==='burst'?'plume':kind)+':'+e.t0,/* 주인 id 에도 R1369 적중 낱말(burst)을 넣지 않는다 */kind:'effect',x:px,y:py,r1497c:true,groundAligned:!!s.ground},run);else run();stats.drawn[kind]++;}catch(err){fail(err);}finally{ctx.restore();}}
function drawAll(){if(!active()||typeof ctx==='undefined'||!ctx||typeof project!=='function')return;
 for(const e of list){const age=T()-e.t0;if(age<0||age>=DUR)continue;const fr=Math.min(FRAMES-1,Math.floor(age/DUR*FRAMES)),ang=screenAngle(e.x,e.y,e.angle);
  drawSheet(e,SHEETS.trail,'trail',fr,ang);drawSheet(e,SHEETS.burst,'burst',fr,0);e.lastFrame=fr;e.lastAngle=ang;}}
const hiddenCasts=new Map();
function hideCast(id){hiddenCasts.set(id,T());if(hiddenCasts.size>32)hiddenCasts.delete(hiddenCasts.keys().next().value);}
function install(){
 if(typeof fx==='function'&&!fx.r1497c){const base=fx;const w=function(type,x,y,opt){const n0=typeof effects!=='undefined'&&Array.isArray(effects)?effects.length:0,res=base.apply(this,arguments);
   try{const o=opt||{};const h=typeof player==='object'&&player?player.hero:null;
    if(type==='storySourceSkill'&&o.storyWER&&o.sourceSlot==='e'&&o.sourceHero==='hunter'&&h==='hunter'&&active()&&ready()){
     if(o.stage==='warning'&&!hiddenCasts.has(o.castId)){hideCast(o.castId);const aim=fin(o.visualWorldAngle35)?o.visualWorldAngle35:fin(o.tx)?Math.atan2(o.ty-y,o.tx-x):null;const pe=play(x,y,escapeAngle(x,y,aim));if(pe)pe.castId=o.castId;}
     if(o.stage==='flight'&&fin(o.tx)&&fin(o.ty)&&Math.hypot(o.tx-x,o.ty-y)>.05){for(const pe of list)if(pe.castId===o.castId){pe.angle=Math.atan2(o.ty-y,o.tx-x);pe.byEnd=true;}}
     if(o.stage==='warning'||o.stage==='flight'){for(let i=effects.length-1;i>=Math.max(0,n0-1);i--){const f=effects[i];if(f&&f.type===type&&f.x===x&&f.y===y&&!f.r1497cHidden){f.r1497cHidden=o.stage;stats.hidden++;break;}}}}
   }catch(err){fail(err);}return res;};w.r1497c=true;fx=w;}
 if(typeof drawEffect==='function'&&!drawEffect.r1497c){const base=drawEffect;const w=function(e,...a){if(e&&e.type==='r1497c-hunter-e'){try{drawAll();}catch(err){fail(err);}return;}
   if(e&&e.r1497cHidden&&active())return;return base.apply(this,[e,...a]);};w.r1497c=true;drawEffect=w;}
 if(typeof tick==='function'&&!tick.r1497c){const base=tick;const w=function(...a){const r=base.apply(this,a);try{const t=T();for(let i=list.length-1;i>=0;i--)if(t-list[i].t0>=DUR||t<list[i].t0-1)list.splice(i,1);
   if(list.length)arm();else if(typeof effects!=='undefined'&&Array.isArray(effects)){const i=effects.indexOf(SENT);if(i>=0)effects.splice(i,1);}
   if(typeof player==='object'&&player?.hero==='hunter')ready();}catch(e){fail(e);}return r;};w.r1497c=true;tick=w;}
}
try{install();}catch(e){fail(e);}
function set(v){on=v!==false;if(!on)list.length=0;try{localStorage.setItem(KEY,on?'1':'0');}catch(_){}return on;}
window.__STORYWORLD_HUNTER_E_R1497C__=Object.freeze({revision:REV,sheets:SHEETS,set,on:()=>on,active,play,
 inspect:()=>({revision:REV,on,active:active(),ready:ready(),stats:JSON.parse(JSON.stringify(stats)),list:list.map(e=>({age:+(T()-e.t0).toFixed(3),frame:e.lastFrame??null,angle:e.lastAngle??null,x:e.x,y:e.y,worldAngle:e.angle})),lastError})});
})();
