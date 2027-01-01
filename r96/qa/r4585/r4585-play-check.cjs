'use strict';
// R4585 실제 빌드 엔진으로: 보스가 정말로 때려 영웅을 쓰러뜨렸을 때 이유 한 줄과 부활 한 번. 그림·손맛 검증은 아니다.
const {openGame}=require('../r1672/real-engine.cjs');let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(d===undefined?'':' '+JSON.stringify(d).slice(0,400)));};
(async()=>{const G=await openGame({seed:1,journey:false,cheat:false}),{run,pump,rest,skip}=G;
 await run("newGame('hwando')");skip();await run("__STORYWORLD_CHEAT777__.activate('777')");skip();await G.settle();
 ok(!!run('window.__STORYWORLD_FALL_REASON_R4585__'),'겹이 있다');if(bad){console.log(JSON.stringify({check:'r4585-play',n,bad}));process.exit(1);}
 run("globalThis.T=[];{const t=toast;toast=function(m,...a){T.push(String(m));return t.call(this,m,...a);};}0");
 const S=()=>run('JSON.parse(JSON.stringify(__STORYWORLD_FALL_REASON_R4585__.inspect()))');
 const begin=async(Z,diff)=>{run(`if(room){room.enemies=[];room.engaged=false;room.finalizing=false;room.encounterStage='fieldReady';room.activeEncounter='';}projectiles=[];hazards=[];delayed=[];player.hp=maxHP();delete world['STORY:${Z}'];T.length=0;0`);
  await run(`enterRegion('${Z}',null,{layer:'STORY',travel777R72:true,noStory:true,difficultyR63:'${diff}'})`);await rest();skip();for(let i=0;i<4;i++)pump(.25);
  run(`(()=>{const rows=room.enemies.filter(e=>(e.boss||e.midboss)&&e.hp>0),want=rows.find(e=>e.boss)||rows[0];room.enemies=[want];room.engaged=false;room.encounterStage='bossReady';room.activeEncounter='finalBoss';let at=null;for(let k=0;k<24&&!at;k++){const a=k*Math.PI/6,d=2.2+(k/12|0),x=want.x+Math.cos(a)*d,y=want.y+Math.sin(a)*d;if(!blocked(x,y,.4,room))at={x,y};}if(at){player.x=at.x;player.y=at.y;}summon3([want],'boss');guide=false;auto=false;globalThis.B=want;globalThis.t0=time;})()`);};
 /* 체력 1 로 가만히 서서 보스의 진짜 공격에 쓰러질 때까지 */
 const fall=async()=>{const f0=S().stats.falls;run('T.length=0');for(let i=0;i<30*60;i++){run("window.__STORYWORLD_BOSS_CINEMATIC_R568__?.skip?.();if(time-t0>3&&B.spawnState!=='active'){B.spawnState='active';B.hidden=false;}if(player.hp>1&&!modal){player.hp=1;player.shield=0;}player.guard=false;auto=false;guide=false;tick(1/30);0");pump(1/30);if(run('player.hp')<=0||S().stats.falls>f0)break;skip();if(i%5===4)await rest();}
  const fell=run('player.hp')<=0||S().stats.falls>f0;for(let i=0;i<14;i++){pump(.25);await rest();if(S().stats.falls>f0)break;}return{fell,hp:run('player.hp'),max:run('maxHP()'),boss:run('B.hp/B.maxHp'),inv:run('player.invincible'),toast:run('T.slice()'),s:S(),engaged:run('room.engaged'),diff:run('room.difficultyR63')};};
 for(const [Z,diff,share] of [['dist01','easy',.5],['dist03','normal',.35],['dist05','normal',.35]]){await begin(Z,diff);run('B.hp=B.maxHp*.6');const a=await fall();
  ok(a.fell&&a.engaged,'['+Z+' '+diff+'] 보스에게 실제로 쓰러졌다',{지역:run('zone'),보스:run('B.name'),난이도:a.diff});ok(Math.abs(a.hp-Math.round(a.max*share))<=1,'  일어선 체력 '+share*100+'%',[a.hp,a.max]);ok(a.inv>2&&a.inv<=3,'  잠깐 보호',a.inv);ok(a.boss<.7,'  보스 체력은 차지 않는다',a.boss);ok(a.toast.some(t=>/한 번뿐/.test(t)&&!/undefined/.test(t)),'  알림',a.toast);ok(!run('modal'),'  창 없이 이어 싸운다');
  const x0=run('time');run('tick(1/30)');ok(run('time')>x0,'  게임이 이어서 흐른다');const b=await fall();ok(b.fell&&b.hp<=0&&b.s.stats.rises===a.s.stats.rises,'  같은 싸움의 두 번째는 진다');ok(/쓰러졌습니다\.$/.test(b.s.last?.line||'')&&b.s.last.d>0,'  실제로 맞은 공격을 이유로 말한다',b.s.last);
  const r=S().stats.rises;run('modal=false;0');}
 await begin('dist02','hard');const h=await fall();ok(h.fell&&h.hp<=0&&h.diff==='hard'&&/쓰러졌습니다/.test(h.s.last?.line||'')&&h.s.last.d>0,'하드는 부활 없이 이유만',h.s.last);
 run('player.hp=maxHP();modal=false;0');await begin('dist01','normal');const again=await fall();ok(again.hp>0,'새 싸움에서는 부활이 다시 있다',again.hp);
 ok(S().stats.errors===0,'겹 오류 없음',S().lastError);console.log(JSON.stringify({check:'r4585-play',n,bad}));process.exit(bad?1:0);})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
