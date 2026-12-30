// R3740 지역마다 일반 몹 수·체력·분대 수를 센다(재는 도구, 검사 아님). node roster.cjs [지역,지역]
'use strict';const {openGame}=require('../r1672/real-engine.cjs'),{ordinary}=require('../r2680/census.cjs');
(async()=>{const G=await openGame({}),{run}=G;await G.settle();
 for(const z of (process.argv[2]||'dist00,dist01,dist02,dist03,dist04,dist05,dist06,ep1a09,ep1b01').split(',')){run('room.engaged=false');await G.go(z);await G.step(1);
  const all=run('room.enemies').filter(e=>e.hp>0),L=all.filter(ordinary),by={};for(const e of L)by[e.name.replace(/\s+\d+$/,'')]=(by[e.name.replace(/\s+\d+$/,'')]||0)+1;
  console.log(JSON.stringify({z,all:all.length,champ:all.filter(e=>e.wardChampionR81).length,boss:all.filter(e=>e.boss||e.midboss).length,ord:L.length,squads:new Set(L.map(e=>e.squadR373).filter(Boolean)).size,hp:[...new Set(L.map(e=>Math.round(e.maxHp)))].slice(0,8),atk:Math.round(run('attackPower()')),lv:run('player.level'),by}));}
 process.exit(0);})().catch(e=>{console.error(e);process.exit(1);});
