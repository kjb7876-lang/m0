// R3791 재질 파편 — 맞은 몹의 것이 튄다 (사용자 2026-12-30 "타격 파편 R1561도 완성했어 … 클로드가 새 규격에 맞춰 적용할 수 있도록")
//  그림: Dots SW-2D-R1561(먹·백토 두 벌, 12종 x 5단계 = 120컷) → scripts/r3791-matter-shards.py → assets/r3791/matter-shards.webp. 그림은 고치지 않고 먹 벌에만 옅은 테를 둘렀다.
//  전에는: 다른 이펙트에서 오려 낸 조각이 모든 몹에게 똑같이 튀었고, 영웅 타격 그림(R2400)이 있는 동안 몸 둘레의 조각을 모두 치워 화면에는 거의 남지 않았다.
//  · 재질: 이름표(R1684, 보스는 R2950)를 물어 돌은 돌, 유리는 유리와 사기, 종이는 종이, 뿌리는 나무와 뿌리… 모르는 이름은 먹과 재.
//  · 밝은 재질은 백토가 둘에 먹이 하나, 어두운 재질은 먹이 둘에 백토가 하나 → 밝은 방에서도 어두운 방에서도 하나는 읽힌다.
//  · 움직임: 몸 바깥에서 튀어(튀기) 발밑 땅에 떨어져 구르고(구르기) 그 자리에서 삭아(삭음) 갈라지고(부서짐) 티끌이 된다. 종이·천·깃털은 느리게 나부낀다.
//  · 많이보다 정확하게(R3790): 한 대에 둘, 센 한 대에 넷. 몸 위에는 놓지 않는다. 그린 넓이는 예전 조각보다 늘지 않는다(검사가 견준다).
//  부르는 길은 R1560 의 burst 하나(실제 피해가 들어간 적만). 판정·피해·소리·게임 난수는 그대로. 시트가 오기 전에는 예전 조각.
//  끄기: localStorage['storyworld.r3791.shards']='{"on":false}'. 미검증: 실제 PC·휴대폰·자연 플레이.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SHARD_ART_R3791__)return;
const REV='R3791-shard-art-1',KEY='storyworld.r3791.shards',SHEET='assets/r3791/matter-shards.webp',CELL=64,KINDS=12,STEPS=5,POOL=48,TYPE='r3791Shards';
const fin=v=>typeof v==='number'&&Number.isFinite(v),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},clamp=(v,a,b)=>v<a?a:v>b?b:v;
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={bursts:0,spawned:0,drawn:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
// ── 재질 → 조각 종류(가로 칸) ──  0 돌 1 나무 2 사기 3 종이 4 쇠 5 유리 6 각진 돌 7 뿌리 8 천 9 재 10 먹 11 깃털
const OF=Object.freeze({stone:[0,6],plate:[4,6],metal:[4,6],wire:[4],glass:[5,2],bone:[2],paper:[3],cloth:[8],gauze:[8,3],thread:[4,8],feather:[11],fur:[11],ember:[9],bark:[1,7],slime:[10],jelly:[10],water:[10],flesh:[10],wisp:[10,9],shade:[10,9]}),PLAIN=Object.freeze([10,9]);
const PALE=new Set(['glass','bone','paper','cloth','gauze','feather']),FLOATY=new Set([3,8,11]);
/* 그림마다 비스듬히 그려진 긴 축(굽는 스크립트가 잰 값). 이만큼 되돌려야 땅에 눕는다 */
const LEAN=Object.freeze([[-.53,-.5,-.3,-.56,-.59,-.55,-.33,-.7,-.53,-.55,-.55,-.46],[-.42,-.43,-.46,-.44,-.46,-.48,-.32,-.53,-.39,-.27,-.5,-.5]]);
/* 넓적한 그림(돌·사기)은 작게, 가는 그림(뿌리·쇠)은 크게: 칠해지는 넓이가 비슷해진다 */
const FIT=Object.freeze([.88,1.15,.86,.96,1.2,1.03,.97,1.2,.92,.92,.95,1.12]);
function matter(e){const n=e?.name;if(typeof n!=='string'||!n)return null;if(e.boss||e.midboss||e.miniBoss){const P=G(()=>window.__STORYWORLD_BOSS_IMPACT_R2950__.pure,null);if(P&&G(()=>P.known(n),false))return P.matOf(n);}return G(()=>window.__STORYWORLD_STRIKE_LEFT_R1684__.byName(n),null);}
// ── 조각 ──  gx,gy = 땅 위 자리(칸), z = 높이
const pool=Array.from({length:POOL},()=>({on:false,x:0,y:0,gx:0,gy:0,z:0,vx:0,vy:0,vz:0,rot:0,spin:0,rest:0,age:0,life:1,size:1,cell:0,set:0,flip:1,g:26,ally:null}));
const fx={type:TYPE,r720Shared:true,x:0,y:0,age:0,life:1,alpha:1},OWNER=Object.freeze({id:'r3791:matter-shards'/* 이름에 impact·hit 를 넣지 않는다: 투명도 규칙(R1369)이 '몸 위 적중'으로 보고 .16초 만에 .15 로 지운다. 이 조각은 몸 밖 바닥에 떨어지는 것 */,kind:'effect',sourcePath:SHEET,groundAligned:false});
let next=0,live=0,tone=0,seed=7,home=null,asked=null;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
const image=()=>G(()=>readyImage(SHEET)?.image,null);
function want(){const r=G(()=>room,null);if(asked!==r&&!image()&&typeof addImage==='function'){asked=r;G(()=>addImage(SHEET,'fx'));}}
const ready=()=>on&&!!image();
function burst(e,h,v,o){if(!on)return false;if(!image()){return false;}
 const m=matter(e),kinds=OF[m]||PLAIN,pale=PALE.has(m),heavy=!!h.heavy;let n=heavy?4:2;if(o.lean)n=Math.ceil(n/2);const turn=Math.floor(rnd()*2),side=v[0]<0?-1:1,base=Math.atan2(v[1],v[0]);
 for(let i=0;i<n;i++){const p=pool[next];next=(next+1)%POOL;if(!p.on)live++;const c=kinds[(i+turn)%kinds.length],soft=FLOATY.has(c),a=base+(rnd()-.5)*1.5,s=(heavy?8.2:6.6)*(.6+.65*rnd());
  p.on=true;p.ally=o.ally;p.x=e.x;p.y=e.y;p.cell=c;p.set=(tone++%3===2)===pale?0:1;/* 0 먹 1 백토 */
  p.gx=side*Math.max(.62,Math.abs(v[0]))*o.wide*(1.1+.25*rnd());p.gy=v[1]*o.wide*.3;p.z=o.lift*(.5+.7*rnd());p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s*.25;p.vz=(heavy?2.6:1.8)*(.6+.8*rnd());p.g=soft?17:34;
  p.flip=rnd()<.5?-1:1;p.rot=rnd()*6.283;p.spin=side*(soft?4:9)*(.6+.8*rnd());p.rest=(rnd()-.5)*.35;p.age=0;p.life=(soft?.56:.48)*(.88+.24*rnd())*o.fade;p.size=(heavy?1.08:.98)*FIT[c]*(.78+.44*rnd());stats.spawned++;}
 stats.bursts++;fx.x=e.x;fx.y=e.y;fx.age=0;home=room;if(!effects.includes(fx))effects.push(fx);return true;}
function clear(){for(const p of pool)p.on=false;live=0;fx.age=9;}
function step(dt){want();if(!live)return;if(home!==room||!on){clear();return;}const air=Math.exp(-3.2*dt),floor=Math.exp(-14*dt);
 for(const p of pool){if(!p.on)continue;p.age+=dt;if(p.age>=p.life){p.on=false;live--;continue;}
  p.gx+=p.vx*dt;p.gy+=p.vy*dt;
  if(p.z>0||p.vz>0){p.vz-=p.g*dt;p.z+=p.vz*dt;p.vx*=air;p.vy*=air;p.rot+=p.spin*dt;
   if(p.z<=0){p.z=0;p.vx*=.45;p.vy*=.45;p.spin*=.5;p.vz=p.vz<-4?-p.vz*.24:0;/* 한 번 튀고 눕는다 */}}
  else{p.vx*=floor;p.vy*=floor;const to=p.rest+Math.round((p.rot-p.rest)/Math.PI)*Math.PI;p.rot+=(to-p.rot)*(1-Math.exp(-18*dt));}}
 fx.age=live?0:9;if(live&&!effects.includes(fx))effects.push(fx);}
// ── 그리기 ──
const AT=[.22,.36,.46,.84]/* 온전한 채로는 짧고 크게, 땅에 닿을 즈음 부서져 부스러기로 남는다 */,stepAt=u=>u<AT[0]?0:u<AT[1]?1:u<AT[2]?2:u<AT[3]?3:4;
const alphaAt=(age,life)=>age<0||age>=life?0:.62*clamp(1.25-age/life*.7,0,1)*clamp((life-age)/.14,0,1);
const allyOwner=new Map(),ownerFor=id=>{let o=allyOwner.get(id);if(!o)allyOwner.set(id,o=Object.freeze({...OWNER,r720Hero:id}));return o;};
function paint(im,only){const g=ctx,unit=TILE*zoom;for(const p of pool){if(!p.on||(p.ally||null)!==only)continue;const a=alphaAt(p.age,p.life);if(!(a>.01))continue;const q=project(p.x,p.y),f=stepAt(p.age/p.life),s=p.size*unit;
 g.save();g.globalCompositeOperation='source-over';g.globalAlpha=a;g.translate(q.x+p.gx*unit,q.y+(p.gy-p.z)*unit-s*.12);g.rotate(p.rot-LEAN[p.set][p.cell]*p.flip);if(p.flip<0)g.scale(-1,1);g.drawImage(im,p.cell*CELL,(p.set*STEPS+f)*CELL,CELL,CELL,-s/2,-s/2,s,s);g.restore();stats.drawn++;}}
function paintAll(){const im=image();if(!im||!ctx)return;if(typeof ctx.scope!=='function')return paint(im,null);const ids=new Set();for(const p of pool)if(p.on)ids.add(p.ally||null);for(const id of ids)ctx.scope(id?ownerFor(id):OWNER,()=>paint(im,id));}
let installed=false;
function install(){if(installed||typeof tick!=='function'||typeof drawEffect!=='function')return installed;installed=true;const copy=(a,b)=>{for(const k of Object.keys(b))try{a[k]=b[k];}catch(_){}return a;};
 const tb=tick;tick=copy(function(...a){const t0=G(()=>time,0),r=tb.apply(this,a);try{if(on||live)step(clamp(G(()=>time,0)-t0,0,.1));}catch(e){fail(e);}return r;},tb);
 const eb=drawEffect;drawEffect=copy(function(f,...a){if(f!==fx)return eb.call(this,f,...a);try{if(live&&on&&home===room)paintAll();}catch(e){fail(e);}},eb);return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_SHARD_ART_R3791__=Object.freeze({revision:REV,KEY,SHEET,on:()=>on,ready,burst:(...a)=>{try{return burst(...a);}catch(e){fail(e);return false;}},matter,
 set:v=>{on=v!==false;if(!on)clear();try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},
 inspect:()=>({revision:REV,on,installed,live,pool:pool.length,stats:{...stats},lastError,GPU:false})});
})();
