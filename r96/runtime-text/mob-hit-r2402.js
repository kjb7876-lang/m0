// R2402 적의 근접 평타가 영웅에게 맞은 그림 (사용자 2026-12-25 12:52Z "모든 스킬및 공격이펙트도 전수조사해서 고품질로")
//  전수 촬영에서 몹의 할퀸 자국은 옅은 황록 얼룩(투명도 .25), 둔한 타격은 모든 몹이 같은 작은 보라 소용돌이 한 장이라 거의 안 보이고 누가 때렸는지도 읽히지 않았다.
//  · 때린 몸에 맞춘 시트 넷(qa/r2400/art/mobs.py 가 그린 프레임 그림, 외부 그림 없음): 발톱 = 찢긴 네 줄, 쇠붙이 = 길게 벤 한 칼, 둔한 몸 = 돌조각과 먼지, 형체 없는 것 = 검보라 연기.
//  · 언제 나올지는 R1340 이 정한 그대로다(실제로 맞은 근접 평타만, 같은 몹 .25초에 한 번). 땅을 치는 몹의 돌, 원거리 탄, 보스 기술은 제 그림을 그대로 쓴다.
//  · 영웅 몸이 보이게: 맞은 순간 뒤로는 시트 가운데가 .25 로 옅다(시트에 구움), 한꺼번에 네 장까지.
//  판정·피해·소리는 그대로. 시트를 못 받으면 예전 그림(R1340)이 나온다.
//  끄기: localStorage['storyworld.r2402.mobHit']='{"on":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_HIT_R2402__)return;
const REV='R2402-mob-hit-1',KEY='storyworld.r2402.mobHit',CELL=192,COLS=6,FRAMES=12,STEP=1/30,POOL=4,SIZE=1.12,BIG=1.34,KINDS=['claw','blade','blunt','shade'];
const path=k=>'assets/r2402/mob-'+k+'.webp';
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={spawned:0,drawn:0,fallback:0,errors:0};let lastError=null,home=null,installed=false,warmed='';const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const BEAST=/늑대|사냥개|추적견|보그 개|여우|거미|추적자|뿌리|근위 ?\d|침식|발톱|송곳니|이빨|손톱|악몽|짐승/,STEEL=/칼|검(?!은)|창(?!백|문)|낫|메스|가위|바늘|주사기|집도의|기사|수호병|파수병|병사|전우|방패|천사|웃는 가면|무대감독|전령|지폐|하이힐|기계 다리/;
const SOFT=/혼령|유령|망령|잔영|그림자|점액|슬라임|안개|연기|나방|파동|주파수|환영|메아리|잔향|소화액|신호|합창/,WEAPON={blade:'blade',cleave:'blade',spear:'blade',pierce:'blade',claw:'claw',claws:'claw'};
// 무엇으로 맞았는가. kind 는 R1340 의 분류(bleed = 찌르기·베기, impact = 그 밖)
function form(e,kind){const n=String(e?.name||'');if(kind==='bleed')return BEAST.test(n)?'claw':STEEL.test(n)?'blade':WEAPON[String(e?.weapon||'')]||'claw';return SOFT.test(n)?'shade':'blunt';}
const pool=Array.from({length:POOL},()=>({on:false,k:'',at:0,rot:0,flip:1,size:1}));
const OWN=Object.fromEntries(KINDS.map(k=>[k,Object.freeze({id:'mob:r2402:'+k,kind:'projectile'/* 몸 위 투명도는 시트와 아래 .62 가 스스로 지킨다(R2400 과 같은 길) */,sourcePath:path(k),groundAligned:false})]));
const fx={type:'r2402Hit',x:0,y:0,age:0,life:1,alpha:1};
const image=k=>{const s=path(k),r=typeof readyImage==='function'?readyImage(s):null;if(r?.image)return r.image;if(typeof addImage==='function')addImage(s,'fx');return G(()=>readyImage(s)?.image,null)||null;};
const over=p=>home!==room||time<p.at||time-p.at>=FRAMES*STEP;
// R1340 이 '맞았다'고 정한 순간 부른다. 참이면 이 그림이 맡았다
function hit(src,kind){try{if(!on||!installed||!src||kind==='ground'||!fin(src.x+src.y+player.x+player.y))return false;const k=form(src,kind);if(!image(k)){stats.fallback++;return false;}
 if(home!==room){for(const p of pool)p.on=false;home=room;}
 const p=pool.find(q=>!q.on||over(q));if(!p)return true;/* 떼에 둘러싸여도 영웅이 묻히지 않게 네 장까지 */
 const dx=player.x-src.x,dy=player.y-src.y,X=dx-dy,Y=(dx+dy)*.5,far=Math.hypot(X,Y)>1e-3,big=!!(src.boss||src.midboss);
 Object.assign(p,{on:true,k,at:time,flip:far&&X<0?-1:1,rot:far?Math.atan2(Y,X):0,size:big?BIG:SIZE});stats.spawned++;fx.x=player.x;fx.y=player.y;fx.age=0;if(!effects.includes(fx))effects.push(fx);return true;}catch(e){fail(e);return false;}}
function step(){const id=G(()=>room.id,'');if(on&&id&&warmed!==id){warmed=id;for(const k of KINDS)image(k);}/* 지역이 바뀌면 그림이 비워지므로 첫 타격 전에 부른다 */
 let live=0;for(const p of pool){if(!p.on)continue;if(over(p))p.on=false;else live++;}fx.age=live?0:9;if(live){fx.x=player.x;fx.y=player.y;if(!effects.includes(fx))effects.push(fx);}}
function paint(){const g=ctx;if(!g||home!==room)return;const q=project(player.x,player.y),H=G(()=>actorHeight(),66*zoom);for(const p of pool){if(!p.on||over(p))continue;const im=image(p.k);if(!im)continue;const f=clamp(Math.floor((time-p.at)/STEP+1e-6),0,FRAMES-1),s=H*p.size;
  const run=()=>{g.save();try{g.globalCompositeOperation='source-over';g.globalAlpha=time-p.at<=.1?.666:.62;g.translate(q.x,q.y-H*.5);g.rotate(p.rot);if(p.flip<0)g.scale(1,-1);g.drawImage(im,f%COLS*CELL,Math.floor(f/COLS)*CELL,CELL,CELL,-s/2,-s/2,s,s);}finally{g.restore();}};
  if(typeof g.scope==='function')g.scope(OWN[p.k],run);else run();stats.drawn++;}}
function install(){if(installed||typeof tick!=='function'||typeof drawEffect!=='function')return installed;installed=true;const wrap=(b,w)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};
 const tb=tick;tick=wrap(tb,function(...a){const r=tb.apply(this,a);try{step();}catch(e){fail(e);}return r;});
 const eb=drawEffect;drawEffect=wrap(eb,function(f,...a){if(f===fx){try{if(on)paint();}catch(e){fail(e);}return;}return eb.call(this,f,...a);});return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_MOB_HIT_R2402__=Object.freeze({revision:REV,hit,form,set:v=>{on=v!==false;if(!on)for(const p of pool)p.on=false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on,installed,live:pool.filter(p=>p.on).length,kinds:pool.filter(p=>p.on).map(p=>p.k),stats:{...stats},lastError,GPU:false})});
})();
