// R1497c 헌터 E(회피 도약 '피의 대시', escape) 손그림 프레임 이펙트 — 사용자 2026-12-19 "원거리영웅은 [분신] 없애 그냥 이펙트만 나가는걸로,
//  이펙트가 없으면 닷츠나 제미나이랑 협업해서 프레임애니메이션 적용". R1497b 가 분신을 없앤 뒤 헌터 E 는 73a 원천 정지 그림(storySourceSkill
//  warning·flight)만 남아 있었다 → Dots SW-R1497 r2(2026-12-29 납품, r1 은 게임에서 너무 옅어 진한 먹·굵은 획으로 다시 받음) 시트 2장으로 바꾼다.
//   burst = 발밑에서 튀는 깃털·먹 바람결(8칸, 칸 가운데 아래를 발밑에) / trail = 물러서는 쪽으로 끌리는 주홍·실버 획(8칸, 오른쪽 진행 → 회피 방향으로 돌림).
//  자산: assets/r1497c/hunter-e-burst.webp·hunter-e-trail.webp (3072×384, Dots 무손실 원본 바이트 그대로, sha 는 아래 SHEETS).
//  거는 곳: 엔진 fx('storySourceSkill',…) 의 헌터 E warning 단계(시전 순간, 영웅 자리) 한 번. 회피 방향 = 가장 가까운 적의 반대쪽(없으면 겨눈 쪽의 반대).
//  그림이 실제로 디코드된 뒤에만 같은 시전의 원천 정지 그림(warning·flight)을 그리기에서 뺀다(R292 서하 E 와 같은 규칙). 판정·피해·쿨타임·확률 회피(R1022)는 그대로.
//  자리(R350 가림 옅게·R1369 몸 겹침 규칙 때문에 몸 위에 그리면 15~30% 로 사라짐): 그리기 상자를 시트의 실제 그림 범위(crop)로 줄이고,
//   발밑 깃털은 바닥에 붙은 그림(groundAligned — 캐릭터 뒤·바닥 패스, R1369 배경 상한)으로 회피 반대쪽(박차고 나간 자리) .5칸에,
//   궤적은 회피 쪽으로 1.5칸 떨어진 곳, 발목 높이(.1)에서 시작해 영웅 몸 상자와 거의 안 겹치게 한다(헤드리스 실측 R350 겹침 .47 → .2 아래).
//  분신·사람 실루엣 없음(R1497b 유지). 수묵 먹빛+주홍이라 source-over(screen 이면 먹이 사라짐). Three.js 기록기: ctx.filter 안 씀.
//  끄기: localStorage['storyworld.r1497c.hunterE']='0' 또는 __STORYWORLD_HUNTER_E_R1497C__.set(false). R292 끄기(storyworld.r292.fx off)도 따른다.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HUNTER_E_R1497C__)return;
const REV='R1497c-hunter-e-fx-2',KEY='storyworld.r1497c.hunterE',CELL=384,FRAMES=8,DUR=.5;
const SHEETS={
 burst:{path:'assets/r1497c/hunter-e-burst.webp',sha256:'c02e2692cafa58e5eca4a1ec068f2b96395152918861d2d29f4ae0190c891c18',origin:[192,300],scale:5.2,lift:0,crop:[30,72,350,340],push:-.5,ground:true},
 trail:{path:'assets/r1497c/hunter-e-trail.webp',sha256:'a674082770e34968e69106037840d569fe021c5d8c86811c2142f9b67d3c7c56',origin:[40,196],scale:6.0,lift:.1,crop:[21,130,363,256],push:1.5}};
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
function escapeAngle(x,y,aim){const e=g(()=>typeof nearestEnemy==='function'?nearestEnemy(14):null);
 if(e&&fin(e.x)&&fin(e.y)&&Math.hypot(x-e.x,y-e.y)>.01)return Math.atan2(y-e.y,x-e.x);return fin(aim)?aim+Math.PI:0;}
function play(x,y,angle){if(!fin(x)||!fin(y))return null;if(list.length>=4)list.shift();const e={x,y,angle:fin(angle)?angle:0,t0:T()};list.push(e);stats.plays++;arm();return e;}
function screenAngle(x,y,a){const p=project(x,y),q=project(x+Math.cos(a),y+Math.sin(a));return Math.atan2(q.y-p.y,q.x-p.x);}
function drawSheet(e,s,kind,fr,ang){const im=image(s);if(!im){stats.skipped++;return;}
 const unit=(typeof TILE==='number'?TILE:32)*(typeof zoom==='number'?zoom:1),px=e.x+Math.cos(e.angle)*(s.push||0),py=e.y+Math.sin(e.angle)*(s.push||0),q=project(px,py),sc=s.scale*unit/CELL,flip=kind==='trail'&&Math.cos(ang)<0;
 const c=s.crop||[0,0,CELL,CELL],cw=c[2]-c[0],ch=c[3]-c[1];
 ctx.save();try{const run=()=>{ctx.globalCompositeOperation='source-over';ctx.translate(q.x,q.y-H()*s.lift);if(kind==='trail'&&ang)ctx.rotate(ang);ctx.scale(sc,flip?-sc:sc);
   ctx.drawImage(im,fr*CELL+c[0],c[1],cw,ch,c[0]-s.origin[0],c[1]-s.origin[1],cw,ch);};
  if(typeof ctx.scope==='function')ctx.scope({id:'r1497c:'+kind+':'+e.t0,kind:'effect',x:px,y:py,r1497c:true,groundAligned:!!s.ground},run);else run();stats.drawn[kind]++;}catch(err){fail(err);}finally{ctx.restore();}}
function drawAll(){if(!active()||typeof ctx==='undefined'||!ctx||typeof project!=='function')return;
 for(const e of list){const age=T()-e.t0;if(age<0||age>=DUR)continue;const fr=Math.min(FRAMES-1,Math.floor(age/DUR*FRAMES)),ang=screenAngle(e.x,e.y,e.angle);
  drawSheet(e,SHEETS.trail,'trail',fr,ang);drawSheet(e,SHEETS.burst,'burst',fr,0);e.lastFrame=fr;e.lastAngle=ang;}}
const hiddenCasts=new Map();
function hideCast(id){hiddenCasts.set(id,T());if(hiddenCasts.size>32)hiddenCasts.delete(hiddenCasts.keys().next().value);}
function install(){
 if(typeof fx==='function'&&!fx.r1497c){const base=fx;const w=function(type,x,y,opt){const n0=typeof effects!=='undefined'&&Array.isArray(effects)?effects.length:0,res=base.apply(this,arguments);
   try{const o=opt||{};const h=typeof player==='object'&&player?player.hero:null;
    if(type==='storySourceSkill'&&o.storyWER&&o.sourceSlot==='e'&&o.sourceHero==='hunter'&&h==='hunter'&&active()&&ready()){
     if(o.stage==='warning'&&!hiddenCasts.has(o.castId)){hideCast(o.castId);const aim=fin(o.visualWorldAngle35)?o.visualWorldAngle35:fin(o.tx)?Math.atan2(o.ty-y,o.tx-x):null;play(x,y,escapeAngle(x,y,aim));}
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
