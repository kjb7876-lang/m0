// R4168: 느린 장면(센 한 대, 쓰러뜨리는 순간)에서 보스 몸이 둘로 겹쳐 보이지 않는지 잰다(Node, GPU 없음).
//  그림이 바뀔 때 앞 그림을 옅게 남기는 잔상은 60장 화면에서 두 장이면 사라지게 만든 것인데, 게임 시간으로 세어서 다섯 배 느려지면 열네 장쯤 남았다.
//  화면 시각(performance.now)은 장면마다 1/60초씩 흐르게 두고 게임 시간만 느리게, 또는 멈춰서 돌린다.
//  node ghost-slow-cpu-check.cjs
'use strict';
const {stage}=require('../r1590/stage.cjs');let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
/** 공격 한 번을 게임 시간 dt 로 돌리며 잔상이 이어서 보인 가장 긴 장면 수와 그림이 바뀐 횟수 */
async function run(kid,name,zone,dt,wall=1/60){const S=await stage({kid,room:{id:zone,layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name});S.W.player.x=e.x+1;S.W.player.y=e.y-1;let now=1e5;S.W.performance={now:()=>now};await S.ready(e);
 for(let i=0;i<60;i++){now+=1000/60;S.draw(1/60,e);}
 e.attack={angle:Math.PI*.75,elapsed:0,windup:.8,duration:1.9,castWindup150:.8};let on=0,max=0,shown=0,sw=0,last=S.live().A.set;
 while(e.attack.elapsed<1.85){now+=wall*1000;S.draw(dt,e);e.attack.elapsed+=dt;const g=S.r.scene.getObjectByName('r1590-boss3d-ghost'),L=S.live();if(L.A.set!==last){sw++;last=L.A.set;}if(g?.visible){on++;shown++;max=Math.max(max,on);}else on=0;}
 const L=S.live();return {max,shown,sw,S,e,L,tick:(d,w)=>{now+=w*1000;S.draw(d,e);return !!S.r.scene.getObjectByName('r1590-boss3d-ghost')?.visible;}};}
(async()=>{const WHO=[['rootkeeper','뿌리의 문지기','dist00'],['swamplord','늪의 뿔악마 군주','dist02'],['bloodhunter','핏빛 수호로 추격자','dist03']];
 for(const [k,name,z] of WHO){const a=await run(k,name,z,1/60),b=await run(k,name,z,1/300),c=await run(k,name,z,1/30,1/30);
  ok(a.sw>0&&a.shown>0,`${name} 보통 빠르기: 그림이 바뀌고 잔상도 보임(바뀐 횟수, 보인 장면)`,[a.sw,a.shown]);ok(a.max<=3,`${name} 보통 빠르기 잔상 장면 수`,a.max);
  ok(b.max<=3,`${name} 다섯 배 느린 장면의 잔상 장면 수`,b.max);ok(c.max<=2,`${name} 초당 30장 화면의 잔상 장면 수`,c.max);}
 {const r=await run('rootkeeper','뿌리의 문지기','dist00',1/300);r.L.ga=.78;let m=0;for(let i=0;i<20;i++)if(r.tick(1e-5,1/60))m++;ok(m<=3,'게임 시간이 거의 멈춘 장면에서도 잔상이 사라짐(장면)',m);}
 console.log(`R4168 느린 장면 잔상: ${n-fail}/${n} ${fail?'실패 '+fail:'모두 통과'}`);process.exit(fail?1:0);})();
