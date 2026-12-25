/* R2440 몹과 보스가 헤매지 않고 머리를 쓴다 — 사용자 2026-12-25 "몹들 갈팡질팡하는거 개선해줘 몹과 보스들 ai강화".
 * 진짜 엔진으로 재니(qa/r2440) 영웅이 달리는 동안 적은 분당 15번 되돌아섰고, 걸은 시간의 7~10%는 제자리를 맴돌았다. 까닭은 넷이었다.
 *   · 둘러선 적(R1685)이 영웅이 1.1칸 움직일 때마다 설 자리를 새로 골랐다. 영웅은 적보다 네 배쯤 빨라 자리가 늘 뒤집혔다.
 *   · 대형의 어긋남(R1672)이 달리는 영웅을 따라 통째로 옮겨 다녀 영웅 너머를 향해 걷다 돌아섰다.
 *   · 보스가 손 닿는 데서도 그림 방향에 맞춘 지그재그(R425)를 걸어, 칠 수 있는데 옆으로 비켜났다.
 *   · 거미류(R425)는 기다리는 동안에도 영웅의 대각선 자리로 기었다. 영웅이 움직이면 그 자리가 반대편으로 뛰어 좌우로 오갔다.
 * 이 파일은 판단에 쓰는 재료를 한곳에서 낸다. 걸음은 각 파일이 그대로 정하고 여기에 묻는다.
 *   ① flow: 영웅이 어느 쪽으로 얼마나 오래 달리는가. bend: 달리는 동안 목표가 영웅에서 벗어나는 만큼을 거리의 45% 안으로 묶는다.
 *   ② 차례 고르기(turn): 영웅이 달리면 앞길에 선 적이, 영웅이 다른 적을 치는 동안에는 등 뒤의 적이 먼저 나선다. 나서는 수는 그대로다.
 *   ③ 보스 걸음: 멀리서는 영웅이 가는 쪽 앞으로 질러가고, 손 닿는 데서는 곧장 다가선다. 빠르기는 그대로다(돌진 없음).
 *   ④ 보스 기술: 정본 기술을 번호 순서대로만 쓰던 것을, 지금 거리와 영웅의 움직임에 맞는 것부터 고른다. 직전 기술은 거푸 쓰지 않고, 오래 안 쓴 것일수록 앞선다.
 *   바뀌지 않는 것: 체력·피해·쿨다운·예고 시간·기술의 모양, 공격 비율(원거리 3:1, 근접 3:1), 일반 몹의 바닥 예고 없음. 협동에서는 쉰다.
 *   끄기: localStorage 'storyworld.r2440.ai' {"on":false}. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_AI_R2440__)return;
const REV='R2440-mob-ai-1',KEY='storyworld.r2440.ai',prefs={on:true};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={cuts:0,casts:0,chosen:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,300);};
const fin=Number.isFinite,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const T=()=>typeof time==='number'&&fin(time)?time:0,hero=()=>G(()=>player&&player.hp>0&&fin(player.x+player.y)?player:null,null);
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';},major=e=>!!e&&!!(e.boss||e.midboss)&&!e.persona;

// ── 판단(순수) ──
/* 달리는 영웅에게 갈 때, 목표가 영웅 자리에서 벗어나는 만큼(ox,oy)을 거리의 45% 안으로 묶는다: 가는 방향이 27도 넘게 틀어지지 않는다 */
const BEND=.45;
function bend(ox,oy,d,k=BEND){const l=Math.hypot(ox,oy),m=Math.max(0,d)*k;return l>m?{x:ox*m/l,y:oy*m/l}:{x:ox,y:oy};}
/* 질러가기: 영웅이 .3초 넘게 한쪽으로 달릴 때만, 멀수록 더 앞을 본다(.6초까지) */
function ahead(f,d){if(!f||!(f.run>=.3)||!(d>2.2))return{x:0,y:0};const s=Math.min(.6,d*.09);return bend(f.vx*s,f.vy*s,d);}
/* 차례 점수: rx,ry 영웅에서 본 적의 자리. 앞길을 막을 수 있으면 +1.5, 다른 적을 치느라 비운 등 뒤면 +1 */
function turn(f,face,busy,rx,ry){const d=Math.hypot(rx,ry)||1;let v=0;if(f&&f.run>=.25&&f.sp>.6){const c=(rx*f.vx+ry*f.vy)/(d*f.sp);v+=c>.5?1.5:c<-.5?-.5:0;}if(busy&&face&&(rx*face[0]+ry*face[1])/d<-.2)v+=1;return v;}
/* 기술 점수. p 기술, s={d 거리, run 달리는가, away 멀어지는 중인가, since 몇 번 전에 썼나(안 썼으면 큰 수), n 가진 기술 수} */
function fit(p,s){const r=fin(+p?.radius)?+p.radius:2,in_=/donut|safe/.test(p?.shape)?+p.innerRadius||0:0;let v=0;
 if(p?.anchor==='boss'){if(s.d>r+.2)return -100;v+=1.2-.8*Math.abs(s.d/r-.55);if(in_&&s.d<in_)v-=1.2;if(s.away&&s.d>r*.7)v-=1;}/* 제 몸에서 뻗는 기술: 닿을 때만, 빠져나가는 영웅에게는 아낀다 */
 else if(p?.anchor==='arena')v+=s.d>2.5?.4:0;
 else v+=.5+(s.d>4?.5:0)+(s.run&&(p?.telekinetic||(+p?.repeats||1)>1)?.6:0);/* 영웅 자리에 떨어지는 기술: 멀거나 달릴 때, 여러 번 떨어지는 것이 길을 끊는다 */
 return v+Math.min(s.since,2*s.n)*(2.4/Math.max(1,s.n));}
/* 고르기: 바로 앞에 쓴 것은 뺀다. 닿는 것이 없으면 -1(원래 순서대로) */
function choose(list,used,s){const n=list.length;let b=-1,v=-50;for(let i=0;i<n;i++){const k=used.lastIndexOf(i),since=k<0?2*n:used.length-k;if(n>1&&since===1)continue;const w=fit(list[i],{...s,n,since});if(w>v+1e-9){v=w;b=i;}}return b;}

// ── 영웅의 달리기 ── 지난 .35초의 자취. 순간이동(블링크)은 달리기로 보지 않는다
const F={vx:0,vy:0,sp:0,run:0,rest:0,on:false};const RUN=2.2;let track=[],inRoom=null;
function sample(dt){const h=hero(),r=G(()=>room,null),t=T();if(!h||r!==inRoom){track=[];inRoom=r;F.vx=F.vy=F.sp=F.run=F.rest=0;F.on=false;if(!h)return;}
 const z=track[track.length-1];if(z&&(t<z[2]||Math.hypot(h.x-z[0],h.y-z[1])>.8)){track=[];F.run=0;}track.push([h.x,h.y,t]);while(track.length>2&&t-track[0][2]>.35)track.shift();
 const a=track[0],w=t-a[2];if(w<.05){F.vx=F.vy=F.sp=0;return;}const ox=F.vx,oy=F.vy,os=F.sp;F.vx=(h.x-a[0])/w;F.vy=(h.y-a[1])/w;F.sp=Math.hypot(F.vx,F.vy);
 if(F.sp>1){F.run=os>1&&(ox*F.vx+oy*F.vy)<0?0:F.run+dt;F.rest=0;}else{F.rest+=dt;if(F.rest>.12)F.run=0;}
 F.on=F.sp>RUN||F.on&&(F.sp>1||F.rest<.25);}
/* 달리는 싸움인가(on): .35초 평균이 초당 2.2칸을 넘으면 시작이고, 막 멈춘 .25초까지 이어진다(멈칫할 때마다 자리를 다시 고르지 않게).
   치면서 내딛는 한 발이나 밀려난 반 칸은 달리기가 아니다: 그것까지 달리기로 읽으면 기다리는 적이 물러나지 않고 영웅 곁에 멎어 선다 */
const flow=()=>prefs.on?F:null;
const running=()=>prefs.on&&F.on;
const FACE={right:[.7071,-.7071],left:[-.7071,.7071],front:[.7071,.7071],back:[-.7071,-.7071]};
function edge(e){const h=prefs.on&&e?hero():null;return h?turn(F,FACE[h.direction],h.attackAnim>0||h.skillAnim>0,e.x-h.x,e.y-h.y):0;}

// ── 보스 기술 ──
const book=new WeakMap();
function gate(){const M=window.__STORYWORLD_CAST5__;if(!M||typeof M.prepare!=='function'||M.__r2440)return;
 window.__STORYWORLD_CAST5__=Object.freeze({...M,__r2440:true,prepare(e,...a){if(!prefs.on||!major(e)||!solo())return M.prepare.call(this,e,...a);
  const had=e.storyPreparedCast150,key=e.boss&&fin(e.beat)?'beat':'storyPatternBeat5';let b=null,was,turned=false;
  try{b=book.get(e);const h=hero();if(!had&&b&&h&&b.phase===Math.max(0,Math.floor(+e.phase||0))&&b.list.length>1){const dx=e.x-h.x,dy=e.y-h.y,d=Math.hypot(dx,dy),run=F.sp>1,i=choose(b.list,b.used,{d,run,away:run&&(dx*F.vx+dy*F.vy)<-.3*d*F.sp});
    if(i>=0){was=e[key];e[key]=i;turned=true;}}}catch(err){fail(err);}
  let c;try{c=M.prepare.call(this,e,...a);}finally{if(turned)e[key]=key==='beat'?was:(+was||0)+(c&&c!==had?1:0);}
  try{const k=c&&c!==had&&c.picked;if(k&&Array.isArray(k.eligible)){if(!b||b.phase!==k.phase||b.list.length!==k.eligible.length)book.set(e,b={phase:k.phase,list:k.eligible.map(v=>v.pattern),used:[]});b.used.push(k.eligibleIndex);if(b.used.length>24)b.used.shift();stats.casts++;if(turned)stats.chosen++;}}catch(err){fail(err);}
  return c;}});}

let installed=false;
function install(){if(installed||typeof tick!=='function')return;installed=true;gate();
 {const base=tick;tick=function(dt,...a){const out=base.call(this,dt,...a);try{if(dt>0)sample(dt);}catch(err){fail(err);}return out;};}
 /* 보스 걸음: 영웅에게 곧장 갈 때만 앞을 질러간다. 물러섬·기믹·제자리로 돌아가는 걸음은 그대로 */
 if(typeof moveAI3==='function'){const base=moveAI3;moveAI3=function(e,goal,...a){let g=goal;try{const h=prefs.on&&goal&&major(e)&&solo()&&!G(()=>window.__STORYWORLD_BOSS_GIMMICK_R1640__.active(),null)/* 기믹 물건을 풀러 가는 영웅의 앞은 막지 않는다 */?hero():null;if(h&&Math.hypot(goal.x-h.x,goal.y-h.y)<.3){const o=ahead(F,Math.hypot(e.x-h.x,e.y-h.y));if(o.x||o.y){const p={x:h.x+o.x,y:h.y+o.y};if(!G(()=>blocked(p.x,p.y,.3,room),true)&&G(()=>clearLine(e,p,room),false)){g=p;stats.cuts++;}}}}catch(err){fail(err);g=goal;}return base.call(this,e,g,...a);};}}
/* 다른 덧씌우기(R1672·R1685·R425)가 모두 실린 뒤 가장 바깥에 선다 */
if(typeof document==='undefined'||document.readyState==='complete')install();else addEventListener('load',()=>{try{install();}catch(err){fail(err);}},{once:true});
function set(o={}){if(typeof o.on==='boolean')prefs.on=o.on;G(()=>localStorage.setItem(KEY,JSON.stringify(prefs)),0);return{...prefs};}
window.__STORYWORLD_MOB_AI_R2440__=Object.freeze({revision:REV,KEY,set,flow,running,edge,bend,pure:Object.freeze({bend,ahead,turn,fit,choose}),inspect:()=>({revision:REV,on:prefs.on,installed,flow:{...F},stats:{...stats},lastError})});
})();
