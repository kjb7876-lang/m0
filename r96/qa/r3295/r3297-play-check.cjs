'use strict';
// R3297 — 빌드된 진짜 게임을 Node 안에서 돌려 잰다(그림·GPU·손맛 검증은 아니다).
//  초천사 배신 영상이 끝난 뒤에 발록이 쓰러지는 폭발이 처음부터 다시 터지지 않는다. 영상 전부터 있던 이펙트는 남고, 영상이 실패해 못 틀면 폭발도 그대로 둔다.
const {open}=require('../r2440/census.cjs');let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log(`${c?'PASS':'FAIL'} ${m}`);};
(async()=>{const G=await open(7);const {run,go,step}=G;run(`(()=>{window.__vids=[];const c=document.createElement;document.createElement=function(t){const e=c.apply(this,arguments);if(t==='video')__vids.push(e);return e;};})()`);/* 하네스의 가짜 화면에는 insertBefore 가 없다(영상 칸을 붙일 때 쓴다) */run('Object.getPrototypeOf(document.createElement("div")).insertBefore??=function(e){return this.appendChild(e);};Object.getPrototypeOf(document.createElement("video")).readyState??=4;');run('room.engaged=false');await go('ep1a09b');await step(.4);
  const r=run(`(()=>{const B=room.enemies.find(e=>e.boss);if(!B)return'보스 없음';player.x=B.x+2;player.y=B.y+2;room.engaged=true;const keep={type:'r3296-keep',x:player.x,y:player.y,age:0,life:99,draw(){}};effects.push(keep);window.__keep=keep;B.hp=0;const V=__STORYWORLD_BETRAYAL_VIDEO_R368__;killEnemy(B);return[V.inspect().open,effects.some(f=>f.type==='enemyBurnDeath')];})()`);
  ok(Array.isArray(r)&&r[0]===true&&r[1]===true,'발록이 쓰러지면 폭발이 생기고 영상이 열린다 '+JSON.stringify(r));
  if(process.argv[2]==='error'){run('__vids.at(-1).dispatchEvent({type:"error"})');await step(.3);ok(run('__STORYWORLD_BETRAYAL_VIDEO_R368__.inspect().stats.errors')>0&&run('__STORYWORLD_BETRAYAL_VIDEO_R368__.inspect().open')===false,'영상을 못 틀면 바로 닫힌다');ok(run(`effects.some(f=>f.type==='enemyBurnDeath')`)===true,'그때는 쓰러지는 폭발이 그대로 보인다');console.log(`R3297 PLAY 오류 길: ${n-bad}/${n} 통과`);process.exit(bad?1:0);}
  run('__STORYWORLD_BETRAYAL_VIDEO_R368__.skip()');await step(.8);
  ok(run('__STORYWORLD_BETRAYAL_VIDEO_R368__.inspect().open')===false,'영상이 닫힌다');ok(run(`effects.some(f=>f.type==='enemyBurnDeath'||f.type==='r163-pixelfx')`)===false,'영상이 끝난 뒤 쓰러지는 폭발이 다시 터지지 않는다');ok(run('effects.includes(__keep)')===true,'영상 전부터 있던 다른 이펙트는 남는다');
 console.log(`R3297 PLAY: ${n-bad}/${n} 통과`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
