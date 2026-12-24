// R1689 — 영웅 뒤에 선 적이 영웅 위에 그려지던 버그.
//  원인(12-24 공개판 헤드리스 재현, dist00·cult05·dist03): 렌더러는 그림 경로가 owner.bodyPath 와 같은 것만 '몸'(spatialRole 'body')으로 세어 깊이가 있는 2번 층에 그린다.
//   R1377 뒤 새 몹 그림은 경로가 달라 몸으로 세지 않고, 깊이를 안 보는 3번 층(이펙트 자리)에 그려졌다. 3D 영웅은 2번 층이라 앞에 서 있어도 늘 몹 그림에 덮였다.
//   (R448·R449 는 '몹은 이미 몸 층'이라 여기고, R1787 은 소환 영웅에서 같은 문제를 같은 길로 고쳤다.)
//  고침(그림만. 판정·AI·이동·저장·이펙트 진하기 그대로): 그리기 직전에, 영웅보다 뒤이면서 영웅과 화면에서 겹치는 몹 몸만 2번 층으로 보낸다.
//   · 그 몹과 겹치는 더 뒤의 몹도 차례로 함께 보낸다 — 안 그러면 위 층에 남은 뒤 몹이 앞 몹을 덮는다.
//   · 화면을 보는 판은 위로 갈수록 뒤로 누워 뒷벽에 머리가 묻힌다 → 7대죄 방 가구·R1441 과 같은 곧은 판(r83DoorPlane)에 싣는다.
//     영웅과 거의 나란한 몹(깊이 차 UPRIGHT 안)은 제 발 자리의 원래 판이 이미 영웅 몸 뒤로 기울어 그대로 둔다.
//   · 몹 밑에 먼저 그려지던 제 이펙트(발밑 고리·뒤 빛)는 바닥으로 함께 내린다(R1787 과 같은 규칙). 몹 위 이펙트·글자는 그대로 위에 둔다.
//  영웅과 겹치지 않는 몹은 건드리지 않는다(조형물·벽과의 앞뒤는 예전 그대로).
//  끄기: localStorage storyworld.r1689.mobDepth='off'.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_DEPTH_R1689__)return;
const REV='R1689-mob-depth-1',KEY='storyworld.r1689.mobDepth',GAP=.05,UPRIGHT=.45,SAME=.015;
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={frames:0,sunk:0,effects:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const fin=Number.isFinite,G=f=>{try{return f();}catch(_){return null;}};
// 화면 상자 [왼, 위, 오른, 아래]
function boxOf(c){const p=c.points;if(!Array.isArray(p)||p.length!==4)return null;let a=Infinity,b=Infinity,x=-Infinity,y=-Infinity;for(const q of p){if(!q)return null;a=Math.min(a,q[0]);x=Math.max(x,q[0]);b=Math.min(b,q[1]);y=Math.max(y,q[1]);}return x>a&&y>b?[a,b,x,y]:null;}
const hits=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
// R409 가 몹 몸이라고 본 그림 또는 R1377 새 그림. 이미 몸인 것·덧그린 유령·바닥 그림은 뺀다.
const isBody=c=>c?.kind==='image'&&c.owner?.kind==='enemy'&&c.spatialRole!=='body'&&(c.r1377||c.r409Outlined==='enemy')&&!c.owner.r350&&!c.owner.r409&&c.owner.groundAligned!==true&&!c.owner.r83DoorPlane&&fin(c.owner.x)&&fin(c.owner.y);
// 순수: 영웅(깊이 line, 화면 상자 box) 뒤에서 겹치는 몹 몸들. 뒤쪽으로 차례로 번진다.
function behind(commands,line,box){const rest=[];
 for(const c of commands){if(!isBody(c))continue;const d=c.owner.x+c.owner.y;if(d>=line-GAP)continue;const b=boxOf(c);if(b)rest.push({c,d,b});}
 rest.sort((a,b)=>b.d-a.d);const picked=[];
 for(const m of rest)if(hits(m.b,box)||picked.some(p=>hits(p.b,m.b)))picked.push(m);// 앞에서 뒤로 훑으므로 한 번이면 번짐이 끝난다
 return picked;}
function sink(commands,line,box){const L=behind(commands,line,box);
 for(const {c,d} of L){c.spatialRole='body';const o=c.owner;if(line-d>UPRIGHT)c.owner={...o,r83DoorPlane:{ax:o.x-1,ay:o.y+1,bx:o.x+1,by:o.y-1}};}
 if(L.length)for(const c of commands){const o=c?.owner;if(o?.kind!=='effect'||o.r350||o.groundAligned||c.kind!=='image'&&c.kind!=='fill'&&c.kind!=='stroke')continue;
  if(L.some(m=>c.order<m.c.order&&Math.abs(o.x-m.c.owner.x)<SAME&&Math.abs(o.y-m.c.owner.y)<SAME)){c.owner={...o,groundAligned:true};stats.effects++;}}
 stats.sunk+=L.length;return L.length;}
function frame(commands){if(!on||!Array.isArray(commands)||typeof player!=='object'||!player||player.visible===false||typeof room!=='object'||!room||!fin(player.x+player.y))return 0;
 if(G(()=>window.__STORYWORLD_HWANDO3D_R1302__.on())!==true)return 0;// 2D 영웅은 몹과 같은 층이라 원래 순서가 맞다
 stats.frames++;const q=project(player.x,player.y),h=actorHeight();return sink(commands,player.x+player.y,[q.x-h*.34,q.y-h*1.05,q.x+h*.34,q.y+h*.06]);}
const done=new WeakSet();
function hook(){try{const scene=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.commands;if(!scene||typeof scene.render!=='function'||done.has(scene))return;
 const cur=scene.render;if(!cur.__r1304)return;// R1302 가 먼저 감싼 뒤 그 바깥에 선다(표지를 이어받아 서로 다시 감싸지 않는다)
 const w=function(commands){try{frame(commands);}catch(e){fail(e);}return cur.apply(this,arguments);};
 for(const k of Object.keys(cur))w[k]=cur[k];w.__r1304=w.__r1689=true;scene.render=w;done.add(scene);}catch(e){fail(e);}}
setInterval(hook,400);hook();
window.__STORYWORLD_MOB_DEPTH_R1689__=Object.freeze({revision:REV,behind,sink,hook,on:()=>on,set:v=>{on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;},
 inspect:()=>({revision:REV,on,stats:{...stats},lastError,presentationOnly:true})});
})();
