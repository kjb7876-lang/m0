// R1564b 저스트 회피·패링 느린 화면, 영화 모드 보스전 카메라, 보스 몸 예고빛 — 사용자 2026-12-22 14:26Z "이거 바탕으로 극한개선" 3단계
//  ① 패링 성공, 또는 블링크 시작 .25초 안에 공격을 흘리면 실제 .15초 동안 게임 시간이 1/4 로 흐르고 화면이 6% 안에서 짧게 당겨진다. 소리·글자·문양은 엔진 defenceCue 그대로.
//     1초에 한 번만. 협동은 시간이 어긋나므로 안 함. 판정·피해·무적 시간 값은 바꾸지 않는다(같은 게임 시간 위에서 흐름만 느려짐).
//  ② 영화 모드에서 보스와 싸우는 동안 카메라가 영웅에서 보스 쪽으로 35% 옮겨 간다(영웅은 가로 18%·세로 16% 안). 보통 플레이의 카메라는 그대로.
//     보스가 화면 위쪽이라 체력바 카드에 머리가 가리면 카메라를 더 올린다(영웅은 화면 높이 78% 안).
//     당겨 보기도 1.12배, 보스전 1.16배(R1553 의 1.1배에 곱함, 몸이 화면 밖으로 나가면 R1553 이 덜 당긴다).
//  ③ 보스·중간보스가 공격을 준비하는 동안 몸이 붉게 달아오르고 발동하면 꺼진다(바닥 예고 R1398 과 따로 읽히게). 일반·정예 몹에는 없다. 색은 R1553 의 몸 재질 필터로 칠한다.
//  ④ 영화 모드에서 강한 타격·보스 처치 순간 1.15~1.2배까지 바로 당겼다 .25초 안에 푼다(1초에 한 번, 시간은 그대로). 같은 순간 화면 가장자리 어둠이 좁아진다.
//  끄기: localStorage['storyworld.r1564b.clutch']='{"on":false}' (부분: slow·punch·camera·glow)
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_CLUTCH_R1564B__)return;
const REV='R1564b-clutch-1',KEY='storyworld.r1564b.clutch';
const RULE=Object.freeze({slow:.15,scale:.25,gap:1,blink:.38,just:.25,punch:.06,rise:.05,fall:.3,hit:.05,hitTop:1.195,hitRise:1/60,hitFall:.2,vig:.5,vigFall:.25,weight:.35,sideU:.18,sideV:.16,heroLow:.78,cardGap:10,near:12,tau:.45,cine:1.12/1.1,cineBoss:1.16/1.1,glow:.25});
let prefs={on:true,slow:true,punch:true,camera:true,glow:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={parries:0,dodges:0,slowTicks:0,camTicks:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},on=k=>prefs.on&&prefs[k];
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';},cinema=()=>G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
// ── ① 느린 화면 ── left = 남은 실제 시간, age = 걸린 뒤 실제 시간(당김용), wait = 다시 걸릴 때까지
const s={left:0,age:9,wait:0,room:null,hitAge:9,hitWait:0,hitRoom:null};
function hit(heavy,bossKill){if(!on('punch')||!heavy&&!bossKill||s.hitWait>0||!cinema()||!solo())return;s.hitAge=0;s.hitWait=1;s.hitRoom=room;}
const calm=()=>G(()=>settings.reducedMotion,false)===true;/* 움직임 줄이기면 느린 화면도 쉰다(사용자 2026-12-23) */
function clutch(kind,src){if(!prefs.on||s.wait>0||!solo()||!(player?.hp>0)||modal||loading)return;s.wait=RULE.gap;s.age=0;s.room=room;s.left=on('slow')&&!calm()?RULE.slow:0;stats[kind==='parry'?'parries':'dodges']++;
 if(kind!=='parry')return;const e=src&&src.hp!==undefined&&src!==player?src:(room.enemies||[]).find(q=>q.id!==undefined&&(q.id===src?.owner||q.id===src?.enemyId));
 if(e&&fin(e.x+e.y))window.__STORYWORLD_HIT_JUICE_R1560__?.onHit?.(e,{heavy:true,killed:false,own:true,dx:e.x-player.x,dy:e.y-player.y});}
function real(dt){if(!(dt>0))return dt;if((s.left>0||s.age<1||s.hitAge<1)&&(!prefs.on||!solo())){s.left=0;s.age=s.hitAge=9;}/* R1720: 도중에 끄거나 협동으로 바뀌면 그 틱부터 보통 속도·보통 화면 */s.age+=dt;s.hitAge+=dt;s.hitWait=Math.max(0,s.hitWait-dt);s.wait=Math.max(0,s.wait-dt);if(!(s.left>0))return dt;if(!on('slow')||calm()||s.room!==room||modal||loading||!(player?.hp>0)){s.left=0;return dt;}
 const use=Math.min(dt,s.left);s.left-=use;if(s.left<1e-6)s.left=0;stats.slowTicks++;return dt-use*(1-RULE.scale);}
function pulse(a,amp,fall,rise=RULE.rise){if(!(a<rise+fall))return 0;const u=a<rise?a/rise:1-(a-rise)/fall;return u<=1e-6?0:amp*u*u*(3-2*u);}
// 강타 정점에 화면 가장자리 어둠이 좁아졌다 풀린다. 당김·멈칫과 같은 순간
let vig=null,vigOn=false;
function edge(){const v=on('punch')&&s.hitRoom===room&&cinema()&&!G(()=>settings.reducedMotion,false)?pulse(s.hitAge,RULE.vig,RULE.vigFall,RULE.hitRise):0;if(!(v>0)&&!vigOn||typeof document==='undefined')return;
 if(!vig){vig=document.createElement('div');vig.id='r1564bEdge';Object.assign(vig.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:'3',background:'radial-gradient(ellipse 62% 66% at 50% 50%,transparent 52%,rgba(6,3,4,.9) 100%)'});document.getElementById('stage')?.appendChild(vig);}
 vig.style.opacity=v>0?v.toFixed(3):'0';vigOn=v>0;}
function kick(){if(!on('punch')||G(()=>settings.reducedMotion,false)||!solo())return 0;return Math.max(s.room===room?pulse(s.age,RULE.punch,RULE.fall):0,s.hitRoom===room&&cinema()?pulse(s.hitAge,Math.min(RULE.hit,RULE.hitTop/(1.1*cineMul())-1),RULE.hitFall,RULE.hitRise):0);}
// ── ② 보스전 카메라 ──
const off={x:0,y:0,up:0};
function foe(){if(!cinema()||!solo()||!room?.engaged||!(player?.hp>0))return null;let best=null,d=RULE.near;for(const e of room.enemies||[]){if(!(e.hp>0)||!e.boss&&!e.midboss||e.spawnState&&e.spawnState!=='active')continue;const q=Math.hypot(e.x-player.x,e.y-player.y)-(e.boss?100:0);if(q<d&&q+(e.boss?100:0)<RULE.near){d=q;best=e;}}return best;}
function want(e){let x=(e.x-player.x)*RULE.weight,y=(e.y-player.y)*RULE.weight;const u=Math.abs(x-y)*TILE*zoom,v=Math.abs(x+y)*TILE*.5*zoom,k=Math.min(1,W*RULE.sideU/Math.max(1,u),H*RULE.sideV/Math.max(1,v));return [x*k,y*k];}
// 영화 모드 보스 체력바 카드가 보스 머리를 덮으면 그만큼 카메라를 더 올린다(영웅은 화면 높이 78% 안). 카드 자리는 .2초마다만 잰다. lift = 화면 픽셀
let lift=0,card=null,cardWait=0;
function cardRect(dt){cardWait-=dt;if(cardWait>0)return card;cardWait=.2;card=null;const b=typeof document==='undefined'?null:document.getElementById('bossbar'),st=b&&document.getElementById('stage'),r=b?.getBoundingClientRect(),q=st?.getBoundingClientRect();if(!r||!q||!(r.width>0&&r.height>0&&q.height>0&&q.width>0))return null;
 const kx=W/q.width,ky=H/q.height;if((r.top-q.top)*ky>H*.35)return null;return card={bottom:(r.bottom-q.top)*ky,left:(r.left-q.left)*kx,right:(r.right-q.left)*kx};}
function clearCard(e,dt,g){const c=e&&cardRect(dt);let need=0;if(c){const k=G(()=>window.__STORYWORLD_HIT_IMPACT_R1553__.inspect().zoom,1)||1,mid=H*.52,m=G(()=>window.__STORYWORLD_HIT_CENTER_R259__.centreOf(e),null),h=m?.h>0?m.h:TILE*zoom*3,half=(m?.w>0?m.w:h*.6)/2,b=project(e.x,e.y),p=project(player.x,player.y),x=W/2+(b.x-W/2)*k;
  if(x+half>c.left&&x-half<c.right)need=lift+Math.min(c.bottom+RULE.cardGap-(mid+(b.y-mid)*k-h),H*RULE.heroLow-(mid+(p.y-mid)*k));}
 lift+=(clamp(need,0,H*RULE.sideV*2)-lift)*g;if(!fin(lift)||lift<.05)lift=0;return lift/(TILE*zoom);}
function shift(dt){const e=on('camera')?foe():null,w=e?want(e):[0,0];if(!fin(w[0]+w[1]))return false;const step=clamp(+dt||0,0,.1),g=1-Math.exp(-step/RULE.tau),up=clearCard(e,step,g);off.x+=(w[0]-off.x)*g;off.y+=(w[1]-off.y)*g;if(!e&&Math.hypot(off.x,off.y)<.01)off.x=off.y=0;off.up=up;return off.x!==0||off.y!==0||up>0;}
const cineMul=()=>on('camera')&&cinema()?(foe()?RULE.cineBoss:RULE.cine):1;
// ── ③ 보스 몸 예고빛 0~.25 ──
const top=new WeakMap();
function glow(e){if(!on('glow')||!e||!(e.hp>0)||!e.boss&&!e.midboss)return 0;let u=0;const a=e.attack;
 if(a&&fin(a.elapsed)){const w=a.castWindup150??(a.shape154||e.combatProfile?.attackShape)?.windup;if(!(w>0)||a.elapsed>=w)return 0;u=a.elapsed/w;}
 else if(e.rangedWindup>0){let m=top.get(e);if(!m||e.rangedWindup>m.last+1e-6)top.set(e,m={max:e.rangedWindup});m.last=e.rangedWindup;u=1-e.rangedWindup/m.max;}else{top.delete(e);return 0;}
 u=clamp(u,0,1);return RULE.glow*u*u*(3-2*u);}
let installed=false;
function install(){if(installed||typeof tick!=='function'||typeof hurt!=='function'||typeof cameraTick!=='function')return installed;installed=true;
 const bt=tick,tw=function(dt,...a){let d=dt;try{d=real(dt);edge();}catch(e){fail(e);s.left=0;}return bt.call(this,d,...a);};
 const bh=hurt,hw=function(damage,source,...a){const inv=+player?.invincible||0,why=String(player?.invReason||''),r=bh.call(this,damage,source,...a);try{if(r==='parried')clutch('parry',source);else if(r==='invulnerable'&&why==='블링크 회피'&&inv>=RULE.blink-RULE.just)clutch('dodge',source);}catch(e){fail(e);}return r;};
 const bc=cameraTick,cw=function(dt,...a){let go=false;try{go=shift(dt);}catch(e){fail(e);off.x=off.y=off.up=lift=0;}if(!go)return bc.call(this,dt,...a);const p=player,x=p.x,y=p.y;p.x=x+off.x-off.up;p.y=y+off.y-off.up;stats.camTicks++;try{return bc.call(this,dt,...a);}finally{p.x=x;p.y=y;}};
 for(const [w,b] of [[tw,bt],[hw,bh],[cw,bc]])for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}
 tick=tw;hurt=hw;cameraTick=cw;return true;}
if(typeof document==='undefined'||document.readyState==='complete')install();else addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_CLUTCH_R1564B__=Object.freeze({revision:REV,RULE,kick,hit,cineMul,glow,set:o=>{prefs={...prefs,...o};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};},inspect:()=>({revision:REV,prefs:{...prefs},installed,slow:s.left,offset:{...off},stats:{...stats},lastError})});
})();
