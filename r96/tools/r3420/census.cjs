const {openGame}=require('/home/claude/m0/r96/qa/r1672/real-engine.cjs');
const part=+process.argv[2],of=+process.argv[3];
(async()=>{const g=await openGame({});const ids=JSON.parse(g.run('JSON.stringify(regions.filter(r=>!r.safe).map(r=>r.id))')).filter((_,i)=>i%of===part);const out={};
for(const z of ids){try{const at=await g.go(z);await g.step(.3);out[z]=JSON.parse(g.run(`JSON.stringify({zone,layer:room.layer,d:room.difficultyR63,n:room.enemies.length,b:room.enemies.filter(e=>e.boss||e.midboss).map(e=>[e.nativeId,e.id,e.name,!!e.boss,!!e.midboss,__STORYWORLD_BOSS_IDENTITY_R1346__.spec(e)?.id||null,e.spawnState||'',Math.round(e.maxHp)])})`));}catch(e){out[z]=String(e).slice(0,200);}}
require('fs').writeFileSync('/home/claude/work/census'+part+'.json',JSON.stringify(out));process.exit(0);})().catch(e=>{console.error(e);process.exit(1)});
