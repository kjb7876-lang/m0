'use strict';
// R2510 난이도마다 기믹을 풀 때·안 풀 때 이기는지와 걸린 시간(재는 도구, CI 에서 돌리지 않는다). 실제 빌드(site)의 엔진을 그대로 돌리고 영웅은 길잡이가 자동으로 싸운다.
// node win.cjs 영웅 지역(,) 난이도:회복도(,) 방식(solve|ignore|old)(,) 씨앗(,) [제한 초=240] · 체력은 채우지 않는다(HEAL=1 이면 채움). old = R2510 을 끈 예전 규칙(제때 풂)
const [,,HERO,ZONES,TIERS,MODES,SEEDS,LIM='240']=process.argv;const {openGame}=require('../r1672/real-engine.cjs');
(async()=>{const G=await openGame({seed:1,journey:false,cheat:false}),{run,pump,rest,skip}=G;
 await run(`newGame('${HERO}')`);skip();await run("__STORYWORLD_CHEAT777__.activate('777')");skip();await G.settle();
 run(`globalThis.NAV0=window.__STORYWORLD_GIMMICK_NAV_R1670__;globalThis.MUST=()=>window.__STORYWORLD_GIMMICK_MUST_R2510__;0`);
 for(const Z of ZONES.split(','))for(const cfg of TIERS.split(','))for(const seed of SEEDS.split(','))for(const mode of MODES.split(',')){const [TIER,REC]=cfg.split(':'),w0=Date.now();
 run(`(()=>{let s=${+seed*7919>>>0};Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};})();if(room){room.enemies=[];room.engaged=false;room.finalizing=false;room.encounterStage='fieldReady';room.activeEncounter='';}projectiles=[];hazards=[];delayed=[];player.hp=maxHP();delete world['STORY:${Z}'];MUST()?.set(${mode!=='old'});window.__STORYWORLD_SELF_RECOVERY_R2100__.setTest(${+REC||0});0`);
 await run(`enterRegion('${Z}',null,{layer:'STORY',travel777R72:true,noStory:true,difficultyR63:'${TIER}'})`);await rest();skip();
 const s0=run(`(()=>{const P=window.__STORYWORLD_PROGRESSION_R62__,L=P.mapLevel(room.id,'STORY');window.__STORYWORLD_CHEAT_LEVEL_R970__.setLevel(L);player.level=L;player.upgrades={};player.progressionR62=null;let pts=0;for(let i=1;i<L;i++)pts+=1+16*(1+Math.floor(i/7));player.points=pts;for(let k=0;k<400&&player.points>0;k++){const q=player.points;window.__STORYWORLD_AUTOLEVEL_R237__.step(true);if(player.points===q)break;}
  player.hp=maxHP();player.ego=0;player.egoCD=0;player.samong=0;player.specialCD=0;player.storyWER={ready:{},buffs:{}};const rows=room.enemies.filter(e=>(e.boss||e.midboss)&&e.hp>0),want=rows.find(e=>e.boss)||rows[0];room.enemies=[want];room.engaged=false;room.encounterStage='bossReady';room.activeEncounter='finalBoss';summon3([want],'boss');
  const q=n=>{const v=Math.sin(${+seed}*12.9898+n*78.233)*43758.5453;return v-Math.floor(v);},A=q(1)*6.283,D=2.5+q(2)*4.5;want.x=player.x+Math.cos(A)*D;want.y=player.y+Math.sin(A)*D;if(blocked(want.x,want.y,.6,room)){want.x=player.x+4;want.y=player.y-2;}player.specialCD=q(3)*4;player.attackCD=q(4)*.6;guide=true;auto=true;
  globalThis.QQ={room,e:want,on:null,td:null,lost:null,tk:0,hp:player.hp,live:0,p:0,top:0,low:1,g0:{...window.__STORYWORLD_BOSS_GIMMICK_R1640__.inspect().stats}};return {boss:want.name,L,hp:Math.round(maxHP()),tier:room.difficultyR63};})()`);
 const each=`(()=>{const e=QQ.e,g=window.__STORYWORLD_BOSS_GIMMICK_R1640__;if(e.hp>0&&e.spawnState==='active'&&Math.hypot(e.x-player.x,e.y-player.y)>9){player.x=e.x-2.2;player.y=e.y+1.2;player.path=null;}${process.env.HEAL?'player.hp=maxHP();':''}
  if(${mode==='ignore'}){const a=g.peek?.();if(a?.phase==='live'){a.lookAt=Infinity;for(const s of a.spots){s.x=NaN;s.need=Infinity;}a.held=0;}}
  const h=player.hp;tick(1/30);if(player.hp<h)QQ.tk+=(h-player.hp)/maxHP();const a=g.active();if(a){QQ.live+=1/30;QQ.p=Math.max(QQ.p,a.n||0);}
  if(e.spawnState==='active')QQ.on??=time;if(QQ.on!=null&&(e.hp<=0||e.deadRecorded))QQ.td??=time;if(player.hp<=0)QQ.lost??=time;})()`;
 for(let i=0;i<+LIM*30;i++){run(each);pump(1/30);skip();if(i%5===4)await rest();if(run('QQ.td!=null||QQ.lost!=null||room!==QQ.room'))break;}
 console.log(JSON.stringify({h:HERO,z:Z,cfg,mode,seed:+seed,...s0,...run(`(()=>{const s=window.__STORYWORLD_BOSS_GIMMICK_R1640__.inspect(),e=QQ.e;return {win:QQ.td!=null,lost:QQ.lost!=null,gone:room!==QQ.room,T:+((QQ.td??QQ.lost??time)-QQ.on).toFixed(1),left:QQ.td!=null?0:+(e.hp/e.maxHp*100).toFixed(1),taken:+QQ.tk.toFixed(1),solved:s.stats.solved-QQ.g0.solved,forced:s.stats.forced-QQ.g0.forced,missed:s.stats.missed-QQ.g0.missed,live:+QQ.live.toFixed(1),n:QQ.p,err:s.lastError||MUST()?.inspect().lastError};})()`),wall:Math.round((Date.now()-w0)/1000)}));
 if(run('player.hp<=0'))run("player.hp=maxHP();player.dead=false;modal=null;loading=false;0");}
 process.exit(0);
})().catch(e=>{console.error(HERO,ZONES,e.stack.slice(0,900));process.exit(1);});
