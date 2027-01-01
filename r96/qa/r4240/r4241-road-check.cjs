// R4241 길 위의 소규모 전투 — 맞붙어 선 두 분대가 한꺼번에 덤비지 않고, 하나가 싸우는 동안 다른 하나는 지켜보다가 이어서 오는지.
//  빌드된 진짜 게임을 Node 안에서 돌린다. 그림·GPU·손맛 검증은 아니다.
'use strict';const {openGame}=require('../r1672/real-engine.cjs');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'ok   ':'FAIL ')+name+(d===undefined?'':' '+JSON.stringify(d).slice(0,500)));};
(async()=>{
 /* 777 은 레벨이 끝까지 올라 경험치를 잴 수 없다 → 새 여정에서 시험 지역까지 깬 것으로 두고 시작 */
 const G=await openGame({cheat:false}),{run,step,warp}=G;for(const [id,t] of [...G.h.timerTasks])if(t.f?.name==='gate')G.h.timerTasks.delete(id);for(let i=0;i<120;i++)G.pump(.25);
 const open=z=>run(`(()=>{const o=__STORYWORLD_STORY_PROFILE_R54__.campaignOrder.map(x=>x.id||x),n=o.indexOf('${z}');world={};o.forEach((id,i)=>{progress.STORY[id]=i<n;if(i<=n)visited.add('STORY:'+id);if(!(i<n)){delete progress.STORY[id];return;}player.progressionR62.clears['STORY:'+id]=true;for(const p of ['pre','post','body','firstPost','awakenPre'])for(let k=0;k<6;k++)readScenes.add('STORY:'+id+':'+p+':'+k);});serializeSave();room=null;})()`);
 const S=()=>run('window.__STORYWORLD_SMALL_FIGHTS_R4240__');ok('소규모 전투 겹이 있다',!!S());
 run(`window.__q={field:e=>e.hp>0&&!e.deadRecorded&&!e.boss&&!(e.midboss&&!e.wardChampionR81)&&!e.r61Summoned&&!e.r61Clone,phase:()=>__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase};
  window.__up=()=>room.enemies.filter(e=>__q.field(e)&&e.spawnState==='active');window.__all=()=>room.enemies.filter(__q.field);
  window.__kill=e=>{for(let i=0;i<9&&e.hp>0;i++)hitEnemy(e,1e9,{kind:'test'});if(e.hp>0){e.hp=0;killEnemy(e);}};`);
 /* 손으로만 싸우게: 자동 전투·소환수를 멈춘다 */
 const still=()=>run("auto=false;guide=false;player.attackCD=99;player.specialCD=99");
 const fresh=async z=>{open(z);await run(`enterRegion('${z}',null,{fastTravelR63:true,layer:'STORY',difficultyR63:'normal'})`);for(let i=0;i<40&&run('loading');i++)await step(.1);G.skip();};
 const on=v=>{const s=S();if(s)s.set({on:v});};

 // 길 위(R4241): 두 분대가 맞붙어 있어도 한 분대가 다 싸울 때까지 옆 분대는 지켜보기만 한다. 다만 맞으면 곧장 나선다
 for(const z of (process.env.ROADS||'dist03 ep1b07 ep1b06b').split(' ')){
  const pair=`(()=>{const L=__STORYWORLD_PRESS_R1672__.inspect().squads.filter(q=>q.placed&&q.alive>=3);let b=null,v=1e9;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const d=Math.hypot(L[i].x-L[j].x,L[i].y-L[j].y);if(d<v){v=d;b=[L[i],L[j]];}}return b&&{d:v,a:b[0].id,b:b[1].id,x:(b[0].x+b[1].x)/2,y:(b[0].y+b[1].y)/2,ax:b[0].x,ay:b[0].y};})()`;
  const live=id=>`room.enemies.filter(e=>e.squadR373==='${id}'&&e.hp>0&&e.spawnState==='active')`,awake=()=>run('__STORYWORLD_PRESS_R1672__.inspect().squads.filter(q=>q.awake&&q.alive).map(q=>q.id)');
  const play=async v=>{run('world={};room=null');on(v);await fresh(z);still();/* 재기 전에 영웅의 자동 공격이 옆 분대를 건드리면 그 분대는 나서는 것이 맞다 */await step(.8);still();const q=run(pair);let at=null;for(let r=0;r<4&&!at;r+=.4)for(let k=0;k<12&&!at;k++){const x=q.x+Math.cos(k*.5236)*r,y=q.y+Math.sin(k*.5236)*r;if(G.free(x,y,.4))at=[x,y];}if(!at)return{q};await warp(...at);
   const near=()=>run("room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss&&e.squadR373&&e.spawnState==='active'&&__STORYWORLD_PRESS_R1672__.inspect().squads.some(q=>q.awake&&q.id===e.squadR373)&&Math.hypot(e.x-player.x,e.y-player.y)<14).length");
   let peak=0;for(let i=0;i<40;i++){still();run('player.hp=maxHP()');await step(.2);peak=Math.max(peak,near());}
   const first=awake(),slept=[q.a,q.b].find(id=>!first.includes(id));let next=null,hit=null;
   if(v&&slept&&first.length){/* 맞으면 곧장 */const e=run(`(()=>{const e=${live(slept)}[0];if(!e)return null;e.hp-=e.maxHp*.02;return e.id;})()`);await step(.3);hit=!!e&&awake().includes(slept);}
   return{q:+q.d.toFixed(1),peak,first,slept,hit};};
  const a=await play(true),b=await play(false);on(true);
  ok(z+': 길 위에서도 깨어 덤비는 적은 셋까지(끄면 넷 넘게), 맞은 분대는 곧장 나선다',a.peak>=2&&a.peak<=3&&a.slept&&a.hit===true&&b.peak>3,{켬:a,끔:b});}
 {/* 싸우던 분대가 쓰러지면 지켜보던 분대가 이어서 온다 */run('world={};room=null');on(true);await fresh('dist03');await step(.8);const q=run(`(()=>{const L=__STORYWORLD_PRESS_R1672__.inspect().squads.filter(q=>q.placed&&q.alive>=3);let b=null,v=1e9;for(const i of L)for(const j of L)if(i!==j){const d=Math.hypot(i.x-j.x,i.y-j.y);if(d<v){v=d;b={x:(i.x+j.x)/2,y:(i.y+j.y)/2};}}return b;})()`);let at=null;for(let r=0;r<4&&!at;r+=.4)for(let k=0;k<12&&!at;k++){const x=q.x+Math.cos(k*.5236)*r,y=q.y+Math.sin(k*.5236)*r;if(G.free(x,y,.4))at=[x,y];}await warp(...at);
  const woke=()=>run('__STORYWORLD_PRESS_R1672__.inspect().squads.filter(q=>q.awake&&q.alive).map(q=>q.id)');for(let i=0;i<20;i++){run('player.hp=maxHP()');await step(.2);}const one=woke();
  let two=[];for(let i=0;i<80&&!two.length;i++){run(`for(const e of room.enemies)if(${JSON.stringify(one)}.includes(e.squadR373)&&e.hp>0&&e.spawnState==='active')__kill(e);player.hp=maxHP()`);await step(.2);two=woke().filter(id=>!one.includes(id));}
  ok('싸우던 분대가 쓰러지면 지켜보던 분대가 이어서 온다',one.length===1&&two.length>=1,{one,two});}
 ok('도는 동안 오류 0',S()&&S().inspect().stats.errors===0&&run('__STORYWORLD_RALLY_WAVES_R905__.inspect().stats.errors')===0,S()&&S().inspect());
 console.log(`R4241 road: ${n-bad}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
