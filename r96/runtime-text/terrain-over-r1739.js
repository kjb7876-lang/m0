// R1739 3D 몹·보스가 언덕과 벽 뒤로 사라지지 않게 — 2D 와 같은 읽힘
//  2D 몹 그림은 깊이 검사 없이 지형 위에 그려져 벽 바로 뒤에 서도 온몸이 보인다. 3D 몸은 지형과 깊이를 견줘 언덕(R204 대지)·벽(R219 등) 뒤에서
//  갓과 팔만 남거나 통째로 사라졌다(사용자는 2D/3D 를 단추 하나로 오간다). 영웅은 대지가 둘레를 성글게 비워 주지만(R204 cutaway) 몹에는 그런 길이 없었다.
//  → 그리는 순간에만 몸을 카메라 쪽 시선을 따라 당긴다. 카메라가 직교라 화면 자리·크기는 그대로이고 깊이만 지형보다 앞선다. 그린 뒤 되돌린다.
//  · 카메라 쪽 FIRST 칸 안에서 막힌 칸이 시작되는 몸만, 그 지형(REACH 칸까지)을 막 벗어날 만큼만 당긴다. 다른 몸(영웅·다른 3D 몹)이 그 앞에 서 있으면 그 몸보다 앞서지 않게 줄인다.
//  · 판정·자리·길 찾기·그림자·2D 몹은 건드리지 않는다. 끄기 storyworld.r1739.over {on:false}.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TERRAIN_OVER_R1739__)return;
const REV='r1739-1',KEY='storyworld.r1739.over',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
// 잰 값(열 지역, 자리 약 7,700곳에서 몸 다섯 높이): 벽은 3.5칸·지붕 덮개는 4.5칸·숲(R481)은 7.5칸 앞에서도 몸을 가린다.
const FIRST=5.5,REACH=8,STEP=.25,THICK=.2,CLEAR=.35,SIDE=1.1,GAP=.3,STILL=.12;
const NAME=/^r\d+[a-z]?-(?:mob|boss)3d:/;
let on=G(()=>JSON.parse(localStorage.getItem(KEY)||'{}').on,true)!==false,lastError=null;const stats={frames:0,lifted:0,capped:0,max:0};
const fail=e=>{lastError=String(e?.stack||e).slice(0,300);};
// 카메라 쪽으로 훑어 막힌 칸이 끝나는 거리(칸). FIRST 칸 안에 막힌 칸이 없으면 0. solid(x,y) 는 그 자리가 지형 안인가.
function reach(x,y,ux,uy,solid){let far=0;for(let s=STEP;s<=(far?REACH:FIRST)+1e-9;s+=STEP)if(solid(x+ux*s,y+uy*s))far=s;return far;}
// 한 장면에 같은 화면을 세 번(층 1·2·3) 그린다 → 제자리에 있으면 잰 값을 다시 쓴다
const memo=new WeakMap();function farOf(g,x,y,ux,uy,L,solid){const m=memo.get(g);if(m&&m.L===L&&Math.abs(m.x-x)<STILL&&Math.abs(m.y-y)<STILL)return m.far;const far=reach(x,y,ux,uy,solid);memo.set(g,{L,x,y,far});return far;}
// 당길 거리(칸, 바닥 거리). far: 지형이 끝나는 거리, bodies: 다른 몸 [x,y]. 앞(카메라 쪽)에 서 있고 화면에서 겹칠 만큼 가까운 몸보다 GAP 만큼 뒤에 남긴다.
function lift(x,y,ux,uy,far,bodies){if(!far)return 0;let d=far+CLEAR;
 for(const b of bodies||[]){const dx=b[0]-x,dy=b[1]-y,f=dx*ux+dy*uy,side=Math.abs(dx*uy-dy*ux);if(f>.05&&side<SIDE&&f-GAP<d)d=f-GAP;}
 return Math.max(0,d);}
function apply(r,camera,undo){const list=[];for(const g of r.scene.children)if(g.visible&&NAME.test(g.name||''))list.push(g);if(!list.length)return;
 const L=G(()=>room.towerR1431===true?null:room.exploration,null),B=G(()=>window.StoryPhase1.explorationBlocked,null);if(!L||typeof B!=='function')return;/* 탑(R1431)은 앞벽을 그리지 않는 방이라 뺀다 */
 const m=camera.matrixWorld.elements,cx=m[8],cy=m[9],cz=m[10],flat=Math.hypot(cx,cz);if(!(flat>.2))return;const ux=cx/flat,uy=cz/flat,up=cy/flat;
 const solid=(x,y)=>B(L,x,y,THICK),at=list.map(g=>[g.position.x,g.position.z]),hero=G(()=>[player.x,player.y],null);
 list.forEach((g,i)=>{const [x,y]=at[i];if(!Number.isFinite(x+y))return;const far=farOf(g,x,y,ux,uy,L,solid);if(!far)return;
  const others=at.filter((_,k)=>k!==i);if(hero)others.push(hero);const d=lift(x,y,ux,uy,far,others);if(d<far+CLEAR-1e-9)stats.capped++;if(!(d>0))return;
  const p=g.position,X=p.x,Y=p.y,Z=p.z;p.set(X+ux*d,Y+up*d,Z+uy*d);undo.push(()=>p.set(X,Y,Z));stats.lifted++;stats.max=Math.max(stats.max,d);});}
function wrap(r){const gl=r.renderer;if(gl.r1739Wrapped)return;gl.r1739Wrapped=true;const base=gl.render;
 gl.render=function(scene,camera,...a){if(!on||scene!==r.scene||camera!==r.camera||camera.isOrthographicCamera!==true)return base.call(this,scene,camera,...a);
  const undo=[];try{stats.frames++;apply(r,camera,undo);}catch(e){fail(e);}
  try{return base.call(this,scene,camera,...a);}finally{for(const f of undo)f();}};}
const hook=()=>{const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);if(r?.renderer&&r.scene&&r.camera)wrap(r);};
if(typeof setInterval==='function')setInterval(()=>{try{hook();}catch(e){fail(e);}},400);
window.__STORYWORLD_TERRAIN_OVER_R1739__=Object.freeze({revision:REV,KEY,RULE:Object.freeze({FIRST,REACH,THICK,STILL,STEP,CLEAR,SIDE,GAP}),reach,lift,hook,set:v=>{on=!!v;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on,...stats,lastError})});
})();
