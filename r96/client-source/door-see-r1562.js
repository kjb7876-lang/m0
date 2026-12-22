// R1562 열린 문 윗대·문기둥 비침 (사용자 2026-12-22 14:26Z 앞뒤 겹침 요청, 녹화 영상 1:20~1:30 불면귀 방)
//  앞뒤 순서는 맞다(문이 몸보다 앞). 그런데 열린 문의 윗대가 뒤에서 싸우는 몸을 굵은 막대로 가로질러 몸과 이펙트가 잘려 보였다
//  → 영웅·보스·지금 겨눈 적이 문 뒤에서 윗대나 문기둥에 걸리는 동안만 그 문을 .28 로 비치게 한다. 닫힌 문은 문짝까지 몸을 가리므로 .45 로 비치되 닫힌 문으로 읽히게 둔다. 충돌·열림·순서는 그대로.
//  문 위 3D 상인방(R452)은 재질을 옆 벽과 함께 쓰므로 비치는 동안 층(layers)만 비운다.
//  끄기: localStorage['storyworld.r1562.door']='{"on":false}'. 점검: window.__STORYWORLD_DOOR_SEE_R1562__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_DOOR_SEE_R1562__)return;
const REV='R1562-door-see-1',KEY='storyworld.r1562.door',SEE=.28,SHUT=.45,JAMB=.24,LINTEL=.6;
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={faded:0,errors:0};let lastError=null,installed=false;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const fin=v=>typeof v==='number'&&Number.isFinite(v),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
// 몸 {x,foot,h}(화면 px) 이 문 {ax,ay,bx,by=윗대 양 끝, foot=윗대~바닥 높이, up=윗대 위 상인방 높이, half=몸 반폭} 뒤에서 윗대나 문기둥에 걸리는가
function crosses(b,d){if(!b||!d||!fin(b.x+b.foot+b.h)||!fin(d.ax+d.ay+d.bx+d.by+d.foot))return false;const half=d.half||12,x0=Math.min(d.ax,d.bx),x1=Math.max(d.ax,d.bx);if(b.x<x0-half||b.x>x1+half)return false;
 const u=x1-x0>1e-6?Math.max(0,Math.min(1,(b.x-d.ax)/(d.bx-d.ax))):0,y=d.ay+(d.by-d.ay)*u,ground=y+d.foot;if(b.foot>=ground)return false;/* 문 앞에 섬 */
 const top=b.foot-b.h;if(d.shut&&b.foot>y||y>=top-4&&y-(d.up||0)<=b.foot-2)return true;return (Math.abs(b.x-d.ax)<half||Math.abs(b.x-d.bx)<half)&&b.foot>y;}
const fade=new WeakMap();
function beam(p){const D=window.__STORYWORLD_WORLD_DOORS_R83__,d=p?.r74Door;if(!D||!d||!D.enabled(room,p))return null;const shut=!G(()=>window.__STORYWORLD_WORLD_R74__.isOpen(room,d),true);
 const h=+D.doorHeight?.()||2.7,g=D.geometry(d,true),w=g.width/2+JAMB/2,f=g.faceOffset||0,at=u=>d.axis==='x'?{x:d.x+f,y:d.y+u}:{x:d.x+u,y:d.y+f},z=h-JAMB,a=D.point(at(-w),z),b=D.point(at(w),z),k=D.point(at(-w),0).y-a.y;
 return {ax:a.x,ay:a.y,bx:b.x,by:b.y,foot:k,up:k*(JAMB+LINTEL)/z,half:13*zoom,shut};}
function bodies(){const out=[],h=G(()=>actorHeight(),60*zoom),push=(e,k)=>{const q=project(e.x,e.y);out.push({x:q.x,foot:q.y,h:h*k});};if(player)push(player,1);
 for(const e of room.enemies||[])if(e.hp>0&&(e.boss||e.midboss||e===target||e.id===target)&&Math.hypot(e.x-player.x,e.y-player.y)<12)push(e,e.boss?1.6:1.2);return out;}
function alphaOf(p){const t=G(()=>time,0),s=fade.get(p)||{a:1,t};const d=beam(p),want=d&&bodies().some(b=>crosses(b,d))?(d.shut?SHUT:SEE):1,dt=Math.max(0,Math.min(.1,t-s.t));s.a+=(want-s.a)*(1-Math.exp(-9*dt));if(Math.abs(s.a-want)<.01)s.a=want;s.t=t;fade.set(p,s);return s.a;}
function lintel(p,hide){const root=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three.spatialRoot,null);if(!root)return;const d=p.r74Door,name='r452-lintel:'+(d.id||[d.x,d.y].join(':'));
 for(const m of root.children)if(m.name===name){if(hide){if(m.layers.mask){m.userData.r1562Mask=m.layers.mask;m.layers.mask=0;}}else if(m.userData.r1562Mask){m.layers.mask=m.userData.r1562Mask;delete m.userData.r1562Mask;}}}
function install(){if(installed||typeof drawProp!=='function')return installed;installed=true;const base=drawProp;
 const w=function(p,...a){let v=1;if(on&&p?.r74Door)try{v=alphaOf(p);if(v<1||p.r1562Hid){lintel(p,v<.65);p.r1562Hid=v<.65;}}catch(e){fail(e);v=1;}
  if(!(v<1))return base.call(this,p,...a);stats.faded++;ctx.save();ctx.globalAlpha*=v;try{return base.call(this,p,...a);}finally{ctx.restore();}};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}drawProp=w;return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_DOOR_SEE_R1562__=Object.freeze({revision:REV,install,set:v=>{on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},pure:Object.freeze({crosses}),beam,inspect:()=>({revision:REV,on,installed,stats:{...stats},lastError})});
})();
