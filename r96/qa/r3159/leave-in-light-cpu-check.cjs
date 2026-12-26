// R3159 미카엘라는 처치하지 않는다: 매듭이 풀린 뒤 재로 무너지지 않고, 무릎 꿇은 채 머물다가 빛 속에서 옅어져 떠난다(Node, GPU 없음).
//  장면(보스전 연출)에서 성벽 너머 빛이 처치 뒤 2.2초부터 5초까지 쏟아지므로 그때에 맞춘다. 다른 보스는 전처럼 재로 허물어진다.
'use strict';
const {stage}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const dt=1/60,ON={'storyworld.r1396.mob3d':'on'};
async function fall(kid,name,room,art,secs,step=dt){const S=await stage({kid,room:{id:room,layer:'STORY',enemies:[],samongR103:{}},storage:ON}),e=S.boss({name}),o={path:art};
 ok(await S.ready(e),kid+': 새 3D 로 섬');for(let i=0;i<20;i++)S.draw(dt,e,o);e.hp=0;e.deadAt=S.W.time;const t0=S.W.time,R=[];
 while(S.W.time-t0<secs){S.draw(step,e,o);const L=S.live(),u=L.mat.userData.u9;R.push({t:S.W.time-t0,vis:!!S.card()?.visible,a:L.quad.material.uniforms.uA.value,ash:u.uDis9.value,lit:u.uFlash9.value,pose:L.pose});}return {R,at:s=>R.reduce((p,q)=>Math.abs(q.t-s)<Math.abs(p.t-s)?q:p),S,e};}
(async()=>{
 const A=['michaela','미카엘라','kair05','assets/r380/mobs/persona-michaela-w.webp'],{R,at}=await fall(...A,5.6),on=R.filter(r=>r.vis);
 ok(on.every(r=>r.ash===0),'재로 허물어지지 않음',Math.max(...on.map(r=>r.ash)));
 ok(on.every(r=>r.pose==='death'),'떠날 때까지 무릎 꿇은 모습 하나로');
 ok(at(2.1).a>.98&&at(2.1).lit<.01,'빛이 들기 전(2.1초)에는 또렷함',[at(2.1).a,at(2.1).lit]);
 ok(at(3.0).a>.6&&at(3.0).lit>.1,'빛이 들면(3.0초) 몸이 밝아지고 아직 보임',[at(3.0).a,at(3.0).lit]);
 ok(at(4.0).a>.1&&at(4.0).a<.75,'4초에는 옅음',at(4.0).a);
 ok(at(4.95).a<.05&&!at(5.3).vis,'5초 무렵 다 떠남',[at(4.95).a,at(5.3).vis]);
 ok(R.every((r,i)=>!i||r.a<=R[i-1].a+1e-6||!r.vis),'한 번 옅어진 몸이 다시 짙어지지 않음');
 ok(on.every((r,i)=>!i||Math.abs(r.a-on[i-1].a)<.03),'한순간에 툭 사라지지 않음',Math.max(...on.slice(1).map((r,i)=>Math.abs(r.a-on[i].a))));
 const slow=await fall(...A,5.6,.1);ok(slow.R.every(r=>r.a>=0&&r.a<=1&&r.lit>=0&&r.lit<=1)&&!slow.R.at(-1).vis,'느린 기기(초당 10장)에서도 값이 넘치지 않고 끝남');
 const other=await fall('paperking','종이 왕','ep1b03','assets/r1394/09-paper-king/walk_side6.webp',3.6);ok(other.at(3.5).ash>.99&&other.at(1).ash===0&&other.R.every(r=>r.lit<.01),'다른 보스(종이 왕)는 전처럼 재로 허물어짐',other.at(3.5).ash);
 console.log(`\nR3159 빛 속으로 떠나는 미카엘라: ${n-fail}/${n} ${fail?'실패':'모두 통과'}`);process.exit(fail?1:0);
})();
