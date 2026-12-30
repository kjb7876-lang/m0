// R2400 영웅별 타격 그림 한 장 (사용자 2026-12-25 12:52Z "모든 스킬및 공격이펙트도 전수조사해서 고품질로")
//  전수 촬영(qa/r2400/fx-film.mjs)에서 본 문제: 한 번 맞을 때 서로 다른 옛 층(R98·R100·R101·R108·R160·R163·R411·R912·R1561…)이
//  서른~여든 장 겹쳐 몹 위에 희뿌연 덩어리가 되고, 어느 영웅이 때렸는지도 몹이 어떻게 생겼는지도 안 보였다.
//  · 맞은 자리에 그 영웅의 시트 한 장만 낸다: 환도 먹 초승달·은빛 날 / 서하 얼음 결정 / 네온 민트 번개·독 방울 / 미카엘라 장미 꽃잎 /
//    라우렌 빨려 들어가 갈라지는 중력 핵 / 헌터 불화살 터짐 / 슬레이어 피 초승달 / 기억사수 깨진 기억 유리. EGO 는 언주+먹.
//    그림은 qa/r2400/art/hits.py 가 잡음·거리장으로 그린 프레임 시트(12칸, 외부 그림 없음). 먹 테가 있어 밝은 바닥·어두운 바닥에서 모두 읽힌다.
//  · 그 몹 위에 겹치던 옛 타격 층은 새 그림이 나온 동안(마지막 타격 뒤 1초) 그리지 않는다. 영웅이 맞는 그림·적 표식·큰 시전 그림·다른 자리의 그림은 그대로다.
//  · 한 몹에 한 장. 연타는 .2초가 지나야 새로 시작한다. 투명도는 R1369·R1475: 몸 자리는 첫 .1초 .666 → .16초 .28, 몸 밖으로 날아간 조각은 .666 까지.
//  판정·피해·재사용 대기·소리는 그대로. 페르소나는 날 하나짜리 핏빛 초승달(R3270, 예전의 붉은 현과 가면 조각은 번잡해서 뺌). 시트를 못 받으면 예전 먹 튐(R1561b)이 나온다.
//  끄기: localStorage['storyworld.r2400.heroHit']='{"on":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_HIT_R2400__)return;
const REV='R2400-hero-hit-1',KEY='storyworld.r2400.heroHit',CELL=192,COLS=6,FRAMES=12,STEP=1/30,POOL=16,AGAIN=.2,QUIET=1;
const HAS=new Set(['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner','ego','persona']),SIZE={hwando:1.3,ego:1.3,slayer:1.3,lauren:1.05,hunter:.84,persona:1};// 칸 한 변(영웅 키의 배수)
const path=h=>'assets/r2400/hit-'+h+'.webp';
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={spawned:0,drawn:0,cleaned:0,fallback:0,errors:0};let lastError=null,last=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const pool=Array.from({length:POOL},()=>({on:false,e:null,at:0,wait:0,x:0,y:0,ox:0,oy:0,rot:0,flip:1,size:0,base:0,quick:1,hero:'',ally:null})),quiet=new Map();
const fx={type:'r2400Hit',r720Shared:true,x:0,y:0,age:0,life:1,alpha:1};
const owners=new Map(),ownerOf=p=>{const k=p.hero+':'+(p.ally||'');let o=owners.get(k);if(!o)owners.set(k,o=Object.freeze({id:'r2400:mark:'+p.hero,kind:'projectile'/* 몸을 떠나 날아가는 조각(R1812 검기와 같은 길). 몸 위 투명도는 시트와 alphaAt 이 스스로 지킨다 */,sourcePath:path(p.hero),groundAligned:false,...(p.ally?{r720Hero:p.ally}:{})}));return o;};
let home=null,installed=false,warmed='';
const image=h=>{const s=path(h),r=typeof readyImage==='function'?readyImage(s):null;if(r?.image)return r.image;if(typeof addImage==='function')addImage(s,'fx');return G(()=>readyImage(s)?.image,null)||null;};
// 지금 때린 이: 배치 영웅(R720) → 형상(페르소나, EGO) → 조종 영웅
function actor(){const ally=window.__STORYWORLD_ACTING_ALLY_R720__||null,h=ally||G(()=>player.hero,'');if(!ally&&G(()=>window.__STORYWORLD_PERSONA_HERO_R1113__.formActive(),false)===true)return{ally,hero:'persona'};if(!ally&&G(()=>window.__STORYWORLD_EGO_SOVEREIGN_R1046__.active(),false)===true)return{ally,hero:'ego'};return{ally,hero:h};}
const alphaAt=age=>age<=.1?.666:.62;/* 몸 자리(시트 가운데)가 .16초부터 .28 아래로 옅어지는 것은 시트에 구워 두었다(art/hits.py clear). 몸 밖으로 나간 조각은 시전 상한(.666)까지 보인다 */
/* R3273 페르소나는 손끝에서 초승달이 미끄러져 나가므로(R3270) 적중 그림만 그 날이 닿을 때 맞춰 거리에 따라 .03~.06초 뒤에 낸다. 피해·소리 시각은 그대로, 소환수가 때린 몫과 R3270 을 껐을 때는 바로 */
const late=(hero,h,e)=>hero!=='persona'||h.own===false||!G(()=>window.__STORYWORLD_PERSONA_BASIC_R3270__.inspect().on,false)?0:.03+.03*clamp(Math.hypot(e.x-player.x,e.y-player.y)/3.15,0,1);
function hit(e,h){try{if(!on||!installed||!e||!h||!fin(e.x+e.y+h.dx+h.dy)||!(h.dx||h.dy))return false;const who=actor();if(!HAS.has(who.hero))return false;if(!image(who.hero)){stats.fallback++;return false;}
 const t=time;if(home!==room){for(const p of pool)p.on=false;quiet.clear();home=room;}
 let p=pool.find(q=>q.on&&q.e===e);quiet.set(e,t);if(p&&t>=p.at&&t-p.at<AGAIN)return true;
 // 떼를 한꺼번에 때리면 그림끼리 이어져 몸을 덮는다 → 넷을 넘으면 같은 순간에 나온 것을 모두 작게(먼저 맞은 것도 같은 틱이면 함께). 불꽃은 서로 붙어 보이므로 다섯부터 바로 작게
 let near=0;for(const q of pool)if(q.on&&q!==p&&t-q.at>=0&&t-q.at<.12)near++;const crowd=near<4?1:who.hero==='hunter'?.7:clamp(1-(near-3)*.056,.72,1);
 p=p||pool.find(q=>!q.on);if(!p)return true;/* 열여섯을 넘으면 새 그림은 쉬되 옛 층도 되살리지 않는다 */
 const X=h.dx-h.dy,Y=(h.dx+h.dy)*.5,n=Math.hypot(X,Y)||1,vx=X/n,vy=Y/n,k=G(()=>window.__STORYWORLD_HIT_IMPACT_R1553__.inspect().zoom,1)||1,unit=TILE*Math.max(.05,zoom)*k,q=project(e.x,e.y),foot=H*.52+(q.y-H*.52)*k,c=G(()=>window.__STORYWORLD_HIT_CENTER_R259__.centreOf(e),null);
 const lift=c&&fin(c.cy)?clamp((foot-c.cy)/unit,.3,2.4):.9,wide=c&&fin(c.w)?clamp(c.w/unit*.5,.3,1.1):.45,ah=G(()=>actorHeight(),66)*k/unit;
 Object.assign(p,{on:true,quick:1,e,at:t,wait:late(who.hero,h,e),x:e.x,y:e.y,ox:vx*wide*.4,oy:-lift+vy*wide*.3,flip:vx<0?-1:1,rot:Math.atan2(vy,vx),size:(SIZE[who.hero]||1.18)*ah*clamp(wide/.6,.9,1.35)*(h.heavy?1.4:h.own===false?.8:1),hero:who.hero,ally:who.ally});p.base=p.size;p.size*=crowd;if(crowd<1)for(const q of pool)if(q.on&&t-q.at>=0&&t-q.at<.034)q.size=Math.min(q.size,q.base*crowd);
 window.__STORYWORLD_STRIKE_FOCUS_R3790__?.focus(pool,t);/* R3790: 다섯 넘게 한꺼번에 맞으면 셋만 크게, 나머지는 작고 짧게(quick) */
 last={rot:p.rot,flip:p.flip,size:p.size,hero:p.hero};stats.spawned++;fx.x=e.x;fx.y=e.y;fx.age=0;if(!effects.includes(fx))effects.push(fx);return true;}catch(err){fail(err);return false;}}
// 동행 짐승·잔상처럼 R1553 을 거치지 않고 때리는 길이 있다(옛 층만 남던 자리) → 이번 틱에 체력이 줄었는데 새 그림이 없는 몹을 찾는다
const seen=[],hpOf=[];
function snapshot(){const L=G(()=>room.enemies,null);if(!Array.isArray(L)||!HAS.has(actor().hero))return 0;let n=0;for(const e of L)if(e&&e.hp>0&&Math.abs(e.x-player.x)<14&&Math.abs(e.y-player.y)<14){seen[n]=e;hpOf[n++]=e.hp;if(n>=80)break;}return n;}
function missed(n){for(let i=0;i<n;i++){const e=seen[i];seen[i]=null;if(!(e.hp<hpOf[i])||quiet.has(e)&&time-quiet.get(e)<.05||G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode()!=='off',false))continue;const dx=e.x-player.x,dy=e.y-player.y;hit(e,{own:false,heavy:false,dx:dx||1e-3,dy});}}
function step(){const h=actor().hero;if(HAS.has(h)&&warmed!==h+':'+G(()=>room.id,'')){warmed=h+':'+G(()=>room.id,'');image(h);}/* 지역이 바뀌면 그림이 비워지므로 첫 타격 전에 부른다 */
 const t=time;let live=0;for(const p of pool){if(!p.on)continue;if(home!==room||t<p.at||t-p.at>=FRAMES*STEP/p.quick+p.wait){p.on=false;p.e=null;}else live++;}
 for(const [e,s] of quiet)if(home!==room||t<s||t-s>QUIET)quiet.delete(e);fx.age=live?0:9;if(live&&!effects.includes(fx))effects.push(fx);}
function paint(){const g=ctx;if(!g||home!==room)return;const unit=TILE*zoom;for(const p of pool){if(!p.on)continue;const im=image(p.hero);if(!im)continue;const age=(time-p.at-p.wait)*p.quick;if(age<-1e-6)continue;const f=clamp(Math.floor(age/STEP+1e-6),0,FRAMES-1),q=project(p.x,p.y),s=p.size*unit;
  const run=()=>{g.save();try{g.globalCompositeOperation='source-over';g.globalAlpha=alphaAt(age);g.translate(q.x+p.ox*unit,q.y+p.oy*unit);g.rotate(p.rot);if(p.flip<0)g.scale(1,-1);g.drawImage(im,f%COLS*CELL,Math.floor(f/COLS)*CELL,CELL,CELL,-s/2,-s/2,s,s);}finally{g.restore();}};
  if(typeof g.scope==='function')g.scope(ownerOf(p),run);else run();stats.drawn++;}}
// ── 겹친 옛 타격 층 ── 새 그림이 붙은 몹의 몸 자리에 그려진 것만 뺀다
const OLD=new Set(['r101-air','r98-air','r102-air','r163-pixelfx','r108-eden','r160-combat','r411-sheet-fx','r1561Shards','r106-d2s','e568HeroImpact','r912hit','burst','slash','pxfSprite']);
const KEEP=/pxf-state|player-?hit|hero-?hit|enemy|boss|r2400/i;
function box(c){let P=c.points;if(!Array.isArray(P)&&Array.isArray(c.paths))P=c.paths.flatMap(p=>p?.points||[]);if(!Array.isArray(P)||!P.length)return null;let a=Infinity,b=Infinity,u=-Infinity,v=-Infinity;for(const p of P){if(!p||!fin(p[0])||!fin(p[1]))continue;a=Math.min(a,p[0]);u=Math.max(u,p[0]);b=Math.min(b,p[1]);v=Math.max(v,p[1]);}return u>=a?[(a+u)/2,(b+v)/2,Math.max(u-a,v-b)]:null;}
/* 큰 그림 한 장이 가로 띠로 나뉘어 올 때가 있다(R106): 이어진 띠는 한 장으로 재야 띠 몇 줄만 남지 않는다 */
function bands(cmds,from){const M=new Map();for(let i=from,run=null;i<cmds.length;i++){const c=cmds[i],P=c?.kind==='image'&&c.image&&Array.isArray(c.points)&&c.points.length===4?c.points:null;if(!P||P.some(q=>!q||!fin(q[0])||!fin(q[1]))){run=null;continue;}
  const x0=Math.min(P[0][0],P[2][0]),x1=Math.max(P[0][0],P[2][0]),y0=Math.min(P[0][1],P[2][1]),y1=Math.max(P[0][1],P[2][1]);if(run&&run.im===c.image&&run.id===c.owner?.id&&Math.abs(run.x0-x0)<.5&&Math.abs(run.x1-x1)<.5&&Math.abs(run.y1-y0)<.5){run.y1=y1;run.n++;M.set(c,run);}else{run={im:c.image,id:c.owner?.id,x0,x1,y0,y1,n:1};M.set(c,run);}}return M;}
const whole=(c,M)=>{const w=M.get(c);return w&&w.n>1?[(w.x0+w.x1)/2,(w.y0+w.y1)/2,Math.max(w.x1-w.x0,w.y1-w.y0)]:box(c);};
function clean(cmds,from,type){if(!on||!quiet.size||!Array.isArray(cmds)||!OLD.has(type))return 0;try{
 const sc=G(()=>{const w=window.__STORYWORLD_PHASE1__.controller.state.three.commands.projection.width/W;return fin(w)&&w>0?w:1;},1),AH=G(()=>actorHeight(),66)*sc,B=[],wide=type==='r1561Shards'?1.9:.95,far=actor().hero==='persona'?4.2:3.4;/* 부스러기는 몸에서 멀리 튄 것까지 */
 for(const [e,t] of quiet){if(!(time>=t&&time-t<=QUIET))continue;const q=project(e.x,e.y),k=clamp((+e.radius||.3)/.36,1,2.4);B.push([q.x*sc,q.y*sc,AH*k]);}if(!B.length)return 0;
 const M=bands(cmds,from);let n=from;for(let i=from;i<cmds.length;i++){const c=cmds[i];let drop=false;if(c&&c.kind!=='text'&&!KEEP.test(String(c.owner?.id||''))){const b=whole(c,M);if(b&&b[2]<AH*far)for(const m of B)if(Math.abs(b[0]-m[0])<m[2]*wide&&b[1]>m[1]-m[2]*(.75+wide)&&b[1]<m[1]+m[2]*(wide-.55)){drop=true;break;}}if(!drop)cmds[n++]=c;}
 const cut=cmds.length-n;if(cut){cmds.length=n;stats.cleaned+=cut;}return cut;}catch(e){fail(e);return 0;}}
function install(){if(installed||typeof tick!=='function'||typeof drawEffect!=='function')return installed;installed=true;
 const tb=tick,tw=function(...a){const before=on?snapshot():0,r=tb.apply(this,a);try{if(before)missed(before);step();}catch(e){fail(e);}return r;};for(const k of Object.keys(tb))try{tw[k]=tb[k];}catch(_){}tick=tw;
 const eb=drawEffect,ew=function(f,...a){if(f===fx){try{if(on)paint();}catch(e){fail(e);}return;}const L=quiet.size&&f&&OLD.has(f.type)?G(()=>ctx.commands,null):null,n=L?L.length:0;try{return eb.call(this,f,...a);}finally{if(L&&L.length>n)clean(L,n,f.type);}};
 for(const k of Object.keys(eb))try{ew[k]=eb[k];}catch(_){}drawEffect=ew;
 const S=window.__STORYWORLD_HIT_SPLASH_R1561B__;if(S)window.__STORYWORLD_HIT_SPLASH_R1561B__=Object.freeze({...S,hit:(e,h)=>{if(!hit(e,h))S.hit(e,h);}});
 /* 소환수·동행이 때린 몫(own 이 아님)은 R1553 이 먹 튐을 부르지 않아 옛 층만 남았다 → 작은 한 장으로 */
 const J=window.__STORYWORLD_HIT_JUICE_R1560__;if(J)window.__STORYWORLD_HIT_JUICE_R1560__=Object.freeze({...J,onHit:(e,h)=>{J.onHit(e,h);if(h&&h.own===false)hit(e,h);}});return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_HERO_HIT_R2400__=Object.freeze({revision:REV,hit,clean,since:e=>quiet.has(e)?time-quiet.get(e):Infinity,set:v=>{on=v!==false;if(!on){quiet.clear();for(const p of pool)p.on=false;}try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on,installed,live:pool.filter(p=>p.on).length,sizes:pool.filter(p=>p.on).map(p=>p.size),quiet:quiet.size,last,stats:{...stats},lastError,GPU:false})});
})();
