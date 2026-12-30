// R251 발록의 소환진 — 사용자 2026-11-03 "스토리모드에서 발록처치후 소환진파괴가능하도록 이것도 자산생성해서 만들어줘
//  원거리타워형유닛으로 공격은 육망성을 영웅쪽에생성후 기괴한빨간손들나오는이펙트".
//  정본(개선본) 서사 "발록이 소멸하자 소환진이 깨지면서 발밑이 갈라…"에 맞춰, 본편 dist06(지옥의 문)에서 발록이 쓰러진 자리에
//  '발록의 소환진'이 남는다. 움직이지 않는 원거리 탑형 적이며, 부수면 서사대로 깨진다(깨짐 연출 + 저장).
//  · 공격: 영웅이 11칸 안에 있으면 5.5초마다 영웅 발밑에 핏빛 육망성(1.2초 예고) → 그 자리에서 기괴한 빨간 손들이 솟아 움켜쥔다(반지름 1.6칸).
//    피해는 엔진 위험지대 판정(예고가 끝난 뒤 반지름 안), 양은 발록 기본 피해의 60%.
//  · 체력: 발록 최대 체력의 12%(발록보다 훨씬 약한 마무리 상대). 진행 조건은 바꾸지 않는다(부수지 않아도 문은 원래대로 열린다).
//  · 그림: scripts/r251-summoning-art.py 가 우리 코드로 그린 임시 픽셀 자산(assets/r251/circle.webp 4프레임, hands.webp 8프레임) — 좋은 자산이 오면 ART 만 바꾼다.
//  · 혼자 플레이일 때만. 끄기: localStorage['storyworld.r251.summoning']='{"on":false}'
(()=>{'use strict';
if(window.__STORYWORLD_SUMMONING_R251__)return;
const REV='R251-summoning-1',KEY='storyworld.r251.summoning',ZONE='dist06';
const ART={circle:'assets/r251/circle.webp',hands:'assets/r251/hands.webp',hex:'assets/r1299/hexagram-sheet.webp'},HX={cell:256,cols:4};
const CC={w:384,h:256,px:192,py:176,n:4},HC={w:256,h:320,px:128,py:288,n:8,cols:4};
let on=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.on===false)on=false;}catch(_){}
const stats={spawned:0,casts:0,hits:0,broken:0,draws:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const T=()=>typeof time==='number'?time:0,SPR=()=>{const s=window.__STORYWORLD_FX_SPRITES_R106__;return s&&s.on&&s.on()?s:null;};
const solo=()=>{let m=null;try{m=window.__STORYWORLD_COOP_SIM_R62__?.mode?.();}catch(_){}return !m||m==='off';};
const isBalrog=e=>!!(e&&e.boss&&/발록/.test(String(e.name||'')));
function here(){try{return on&&solo()&&typeof room==='object'&&room&&room.id===ZONE&&(typeof layer==='undefined'||layer==='STORY');}catch(_){return false;}}
function img(p){try{const r=typeof readyImage==='function'?readyImage(p):null;if(r?.image)return r.image;if(typeof ensureImages==='function')Promise.resolve(ensureImages([p])).catch(()=>{});}catch(e){fail(e);}return null;}
const circles=()=>(typeof room==='object'&&room?.enemies||[]).filter(e=>e&&e.r251Circle);
function freeNear(x,y){try{if(typeof blocked!=='function'||!blocked(x,y,.6,room))return{x,y};for(let r=.6;r<4;r+=.4)for(let k=0;k<12;k++){const a=k/12*Math.PI*2,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(!blocked(px,py,.6,room))return{x:px,y:py};}}catch(e){fail(e);}return{x,y};}
// 발록이 쓰러지면 그 자리에 소환진
function spawn(b){room.r251Spawned=true;let e;/* R2955: 기술을 쓰던 순간에 쓰러지면 기술 기록(r61Action.hazard.…)이 제자리를 가리켜 베끼기가 실패했고, 소환진이 아예 나오지 않았다 → 하던 기술은 베끼지 않고, 이미 지나온 물건은 다시 따라가지 않는다 */const up=[];try{e=JSON.parse(JSON.stringify(b,function(k,v){if(k==='nav'||k==='attack'||k==='aim'||k==='r61Action')return undefined;if(!v||typeof v!=='object')return v;while(up.length&&up[up.length-1]!==this)up.pop();if(up.includes(v))return undefined;up.push(v);return v;}));}catch(err){fail(err);return;}
 /* R2952: 발록의 이름표를 물려받으면 기믹(R1640)과 국면 전환(R1641)이 소환진을 '체력 가득한 발록'으로 읽어, 매 틱 전환을 다시 걸며 시간이 30%로 느려진 채 풀리지 않았다 */
 e.nativeId='r251-circle';for(const k of Object.keys(e))if(/^r(1346|1640|1641|1642|2510)/.test(k))delete e[k];
 const at=freeNear(b.x,b.y);
 Object.assign(e,{id:'r251:circle:'+room.id,name:'발록의 소환진',x:at.x,y:at.y,homeX:at.x,homeY:at.y,nav:[],navAt:0,attack:null,rangedWindup:0,aim:null,tell:0,deadRecorded:false,deadAt:undefined,spawnState:'active',
  boss:false,midboss:false,persona:false,phase:undefined,speed:0,ai:'melee',cd:99,r61PreserveHealth:true,r75Tower:true,defScale:1,flash:0,
  r251Circle:{next:T()+2.5,casts:0,seed:Math.random()*6}});
 e.maxHp=e.hp=Math.max(200,Math.round((Number(b.maxHp)||2000)*.12));e.damage=Math.max(6,(Number(b.damage)||30)*.6);
 room.enemies.push(e);stats.spawned++;img(ART.circle);img(ART.hands);img(ART.hex);
 try{window.__STORYWORLD_PIXELFX_R163__?.play?.('dark-explosion-blood',at.x,at.y,{k:1.1,rate:1.4});}catch(_){}
 try{if(typeof toast==='function')toast('발록이 쓰러진 자리에 소환진이 남았다 · 부술 수 있다',3);}catch(_){}}
// 공격: 영웅 발밑 육망성 → 빨간 손
const fx=[];const SENT={type:'r251-fx',x:0,y:0,age:0,life:Infinity};
function arm(){try{if(typeof effects!=='undefined'&&Array.isArray(effects)&&!effects.includes(SENT)){SENT.age=0;effects.push(SENT);}}catch(_){}}
function cast(e){const t=e.r251Circle;t.casts++;stats.casts++;const x=player.x,y=player.y,warn=1.2,R=1.6;
 try{if(typeof hazards!=='undefined')hazards.push({id:typeof uid!=='undefined'?++uid:Date.now(),type:'r251-hands',owner:e.id,x,y,radius:R,age:0,warning:warn,life:warn+.8,asset:null,damage:e.damage,lastHit:-99,r251:true});}catch(err){fail(err);}
 fx.push({x,y,t0:T(),warn,R,seed:Math.random()*6,owner:e.id});if(fx.length>8)fx.shift();arm();}
// R1254(외부 리뷰 11-20): 엔진 사망 처리(killEnemy)는 죽은 보스를 room.enemies 에서 바로 뺀다 → 목록에서 '죽은 발록'을 찾던 예전 조건으로는
//  소환진이 한 번도 생기지 않았다. 살아 있을 때 본 발록을 기억해 두고, 같은 방에서 그 발록이 목록에서 사라졌고 죽었으면(체력 0·사망 기록) 그 자리에 세운다.
let seenB=null,seenRoom=null;
const ending=()=>{try{return window.__STORYWORLD_BOSS_SCENES_R2951__?.ending?.()===true;}catch(_){return false;}};
function tickCircles(){if(!here())return;
 if(!ending()&&!room.r251Spawned&&!player.r251Broken){const b=(room.enemies||[]).find(isBalrog);
  if(b){if(b.hp>0){seenB=b;seenRoom=room;}else spawn(b);}
  else if(seenB&&seenRoom===room&&(seenB.deadRecorded||!(seenB.hp>0))){const d=seenB;seenB=null;spawn(d);}}
 for(const e of circles()){const t=e.r251Circle;if(!(e.hp>0)){if(!t.broken){t.broken=true;player.r251Broken=true;stats.broken++;
    try{const X=window.__STORYWORLD_PIXELFX_R163__;X?.play?.('dark-explosion-blood',e.x,e.y,{k:1.4,rate:1.2});}catch(_){}
    fx.push({x:e.x,y:e.y,t0:T(),warn:0,R:2.4,seed:t.seed,crack:true});arm();
    try{if(typeof toast==='function')toast('소환진이 깨지며 발밑이 갈라진다',3);}catch(_){}try{if(typeof saveGame==='function')saveGame(false);}catch(_){}}continue;}
  e.cd=Math.max(e.cd||0,9);e.attack=null;e.rangedWindup=0;
  if(Math.hypot(player.x-e.x,player.y-e.y)>11){t.next=Math.max(t.next,T()+1.5);continue;}
  if(window.__STORYWORLD_MOB_RULES_R2680__?.noThings?.()){t.next=T()+9;continue;}/* R2680(사용자 2026-12-26 "조형물이 … 공격하는거 없애주셈"): 부술 수 있는 물건으로 남고 공격하지 않는다 */
  if(T()>=t.next){t.next=T()+5.5;cast(e);}}
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];if(T()-f.t0>f.warn+1.4)fx.splice(i,1);}}
// 그림
const BLOOD={a:[120,8,16],b:[255,90,90]},DARK={a:[40,4,10],b:[120,20,30]};
const H=()=>typeof actorHeight==='function'?actorHeight():60;
function drawFx(){const S=SPR(),hands=img(ART.hands),h=H();
 for(const f of fx){const el=T()-f.t0,q=project(f.x,f.y),w=f.R*Math.SQRT2*Math.abs(project(f.x+1,f.y).x-q.x);stats.draws++;
  if(f.crack){const u=Math.min(1,el/1.4);if(S){S.draw('crack',DARK,q.x,q.y,w*2.2,w*1.1,{alpha:.9*(1-u*.6),squash:.5,overHero:true});S.draw('glow',BLOOD,q.x,q.y-h*.3,w*2,w*1.2,{alpha:.7*(1-u),overHero:true});}continue;}
  const warn=el<f.warn,u=warn?el/Math.max(.01,f.warn):1,out=warn?1:Math.max(0,1-(el-f.warn-.9)/.5);
  // R1299c(사용자 상시 규칙 '도형 금지, 적 스킬은 프레임 애니메이션'): 발밑 원·육망성을 코드 선(arc·lineTo) 대신 Dots R299 핏빛 육망성 데칼로 만든
  //  8칸 시트로 — 예고 동안 0~5칸이 시계 방향으로 그어지고, 손이 솟는 동안 6·7칸이 맥박친다. 시트가 아직 없으면 그 프레임은 건너뛴다(도형으로 돌아가지 않음).
  ctx.save();try{ctx.translate(q.x,q.y);const sh=img(ART.hex);
   if(sh){const fr=warn?Math.min(5,Math.floor(u*6)):6+(Math.floor(el*8)%2),s=w*2.2;ctx.save();ctx.scale(1,.5);/* 회전은 하지 않는다 — 기록기(3D 렌더) 가 돌린 사각형 그림을 화면에 못 그림(헤드리스 실측) */ctx.globalAlpha*=(warn?.7+.3*u:1)*out;
    const sx=(fr%HX.cols)*HX.cell,sy=Math.floor(fr/HX.cols)*HX.cell;ctx.drawImage(sh,sx,sy,HX.cell,HX.cell,-s/2,-s/2,s,s);
    ctx.globalAlpha*=.8;ctx.drawImage(sh,sx,sy,HX.cell,HX.cell,-s/2,-s/2,s,s);/* 한 번 더 겹쳐 옛 선만큼 또렷하게(밝은 섞기는 R1192 가 흐려 보여 막음) */ctx.restore();}
   if(warn&&S)S.draw('glow',BLOOD,0,-h*.05,w*1.3*u,w*.65*u,{alpha:.5*u,overHero:true});}finally{ctx.restore();}
  if(!warn&&hands){const v=el-f.warn,fr=Math.min(HC.n-1,Math.floor(v/1.1*HC.n)),sx=(fr%HC.cols)*HC.w,sy=Math.floor(fr/HC.cols)*HC.h,k=h*1.55/HC.h*(1+.12*f.R);
   ctx.save();try{ctx.globalAlpha*=out;ctx.filter='saturate(.95) contrast(1.05)';ctx.translate(q.x,q.y);ctx.scale(k,k);ctx.drawImage(hands,sx,sy,HC.w,HC.h,-HC.px,-HC.py,HC.w,HC.h);}finally{ctx.restore();}
   if(S&&v<.35)S.draw('glow',BLOOD,q.x,q.y-h*.35,w*1.6,w,{alpha:.8*(1-v/.35),overHero:true});}}}
function drawCircle(e){const im=img(ART.circle),q=project(e.x,e.y),dead=e.hp<=0,age=dead?T()-(e.deadAt||T()):0;if(dead&&age>1)return;const h=H(),k=h*2.3/CC.w;
 ctx.save();try{ctx.globalAlpha*=dead?Math.max(0,1-age):1;const S=SPR();if(S)S.draw('glow',BLOOD,q.x,q.y-h*.15,h*2.2,h*.9,{alpha:.35+.2*Math.sin(T()*3)});
  if(im){const fr=Math.floor(T()*6+e.r251Circle.seed)%CC.n;ctx.filter=e.flash>0?'brightness(1.7)':'saturate(.95) contrast(1.05)';ctx.save();ctx.translate(q.x,q.y);ctx.scale(k,k);ctx.drawImage(im,fr*CC.w,0,CC.w,CC.h,-CC.px,-CC.py,CC.w,CC.h);ctx.restore();ctx.filter='none';}
  const W=h*1.1,y=q.y+Math.max(8,h*.12),r=Math.max(0,Math.min(1,e.hp/Math.max(1,e.maxHp)));ctx.fillStyle='rgba(4,4,6,.85)';ctx.fillRect(q.x-W/2-1,y-1,W+2,6);ctx.fillStyle='#b8323a';ctx.fillRect(q.x-W/2,y,W*r,4);
  ctx.font='700 12px "Nanum Myeongjo","SWFace","Noto Serif KR",Batang,serif';ctx.textAlign='center';ctx.fillStyle='rgba(240,200,190,.95)';ctx.fillText(e.name,q.x,y+17);}finally{ctx.restore();}}
if(typeof drawEnemy==='function'){const base=drawEnemy;drawEnemy=function(e,...a){if(e&&e.r251Circle){try{const f=()=>drawCircle(e);if(typeof ctx.scope==='function')ctx.scope({id:'r251:circle:'+e.id,kind:'enemy',x:e.x,y:e.y},f);else f();}catch(err){fail(err);}return;}return base.apply(this,[e,...a]);};}
if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(e,...a){if(e&&e.type==='r251-fx'){try{drawFx();}catch(err){fail(err);}return;}return base.apply(this,[e,...a]);};}
// 엔진 위험지대 그림은 이 손 공격을 그리지 않는다(위에서 직접 그림)
if(typeof drawHazard==='function'){const base=drawHazard;drawHazard=function(h,...a){if(h&&h.r251)return;return base.apply(this,[h,...a]);};}
if(typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);try{tickCircles();}catch(e){fail(e);}return r;};}
// 저장: 깨뜨린 소환진은 다시 서지 않는다
if(typeof serializeSave==='function'){const base=serializeSave;serializeSave=function(...a){const d=base.apply(this,a);try{if(d&&typeof player==='object'&&player?.r251Broken)d.r251Broken=true;}catch(e){fail(e);}return d;};}
if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(raw,...a){const r=await base.apply(this,[raw,...a]);try{/* R1249: 실패한 복원(false)은 부순 소환진 표시를 되살리지 않는다 */if(r!==false&&typeof player==='object'&&player)player.r251Broken=!!raw?.r251Broken;}catch(e){fail(e);}return r;};}
function set(v){on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;}
window.__STORYWORLD_SUMMONING_R251__=Object.freeze({revision:REV,ART,set,spawn:b=>spawn(b),cast:e=>cast(e),circles:()=>circles().map(e=>({id:e.id,name:e.name,x:e.x,y:e.y,hp:e.hp,maxHp:e.maxHp})),inspect:()=>({revision:REV,on,stats:{...stats},fx:fx.length,lastError})});
})();
