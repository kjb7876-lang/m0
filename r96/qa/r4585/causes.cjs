// R4585 재는 도구(검사 아님): 보스마다 무엇이 영웅을 때리는지 세어 본다. 실제 빌드의 엔진.  node causes.cjs K I   ZONES=a,b  SEC=40
'use strict';const [,,K='1',I='0']=process.argv,{openGame}=require('../r1672/real-engine.cjs');
(async()=>{const G=await openGame({seed:1,journey:false,cheat:false}),{run,pump,rest,skip}=G;
 await run("newGame('hwando')");skip();await run("__STORYWORLD_CHEAT777__.activate('777')");skip();await G.settle();
 const all=JSON.parse(run("JSON.stringify(Object.keys(window.__STORYWORLD_GIMMICK_MUST_R2510__.KIND).filter(z=>!z.startsWith('sz')))")).filter((z,i)=>process.env.ZONES?process.env.ZONES.split(',').includes(z):i%+K===+I);
 run(`globalThis.SEEN={};{const u=hurt;hurt=function(v,s,...a){const p=player.hp,r=u.call(this,v,s,...a),f=(p-player.hp)/maxHP();if(f>0){const own=s&&(s.source||s.enemy||s.owner||s.ownerId),me=!!(s&&room.enemies.includes(s));
  const d=me?['BODY',s.boss||s.midboss?'boss':'mob',s.attack?.r4093?.move||s.attack?.name||s.lastAttackKind].join('|'):s&&typeof s==='object'?[s.kind||'',s.type||'',s.vx!==undefined?'SHOT':'',s.radius!==undefined&&s.vx===undefined?'AREA':'',s.r1346||'',s.r3050||'',s.r330?'r330':'',s.samongPattern||'',s.cast150?.name||'',s.row150?.stage||'',typeof own].join('|'):String(s);
  const q=SEEN[d]??={n:0,f:0,keys:s&&typeof s==='object'&&!me?Object.keys(s).slice(0,14).join(','):''};q.n++;q.f+=f;}return r;};
  const t=tick;tick=function(...a){return t.apply(this,a);};}0`);
 for(const Z of all){try{
 run(`if(room){room.enemies=[];room.engaged=false;room.finalizing=false;room.encounterStage='fieldReady';room.activeEncounter='';}projectiles=[];hazards=[];delayed=[];player.hp=maxHP();delete world['STORY:${Z}'];SEEN={};0`);
 await run(`enterRegion('${Z}',null,{layer:'STORY',travel777R72:true,noStory:true,difficultyR63:'normal'})`);await rest();skip();
 run(`(()=>{const rows=room.enemies.filter(e=>(e.boss||e.midboss)&&e.hp>0),D=window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__,row=D.rowOf(room),want=rows.find(e=>row?.ids?.includes(e.nativeId))||rows.find(e=>e.boss)||rows[0];room.enemies=[want];room.engaged=false;room.encounterStage='bossReady';room.activeEncounter='finalBoss';
  let at=null;for(let k=0;k<24&&!at;k++){const a=k*Math.PI/6,d=2.6+(k/12|0),x=want.x+Math.cos(a)*d,y=want.y+Math.sin(a)*d;if(!blocked(x,y,.4,room))at={x,y};}if(at){player.x=at.x;player.y=at.y;}summon3([want],'boss');guide=true;auto=true;globalThis.CC={room,e:want};})()`);
 const each=`(()=>{window.__STORYWORLD_BOSS_CINEMATIC_R568__?.skip?.();const e=CC.e;CC.t0??=time;if(time-CC.t0>3&&e.spawnState!=='active'){e.spawnState='active';e.hidden=false;}if(time-CC.t0<8)e.hp=e.maxHp;else e.hp=Math.max(e.hp,e.maxHp*.45);const h0=player.hp=maxHP();tick(1/30);})()`;
 for(let i=0;i<(+process.env.SEC||40)*30;i++){run(each);pump(1/30);skip();if(i%5===4)await rest();if(run('room!==CC.room'))break;}
 const r=JSON.parse(run("JSON.stringify({b:CC.e.name,id:CC.e.nativeId,diff:room.difficultyR63,eng:room.engaged,mode:room.activeEncounter,seen:SEEN})"));
 console.log(Z,r.b,r.id,r.diff,r.eng,r.mode);for(const[k,v]of Object.entries(r.seen).sort((a,b)=>b[1].f-a[1].f))console.log('   ',v.n,v.f.toFixed(2),k,v.keys);}catch(e){console.log(Z,'ERR',String(e.stack).slice(0,300));}}
 process.exit(0);})().catch(e=>{console.error(e.stack.slice(0,900));process.exit(1);});
