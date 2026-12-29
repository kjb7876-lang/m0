const {openGame}=require('/home/claude/m0/r96/qa/r1672/real-engine.cjs');
(async()=>{const t=Date.now();const g=await openGame({});console.log('boot',Date.now()-t);
const out=g.run(`(()=>{const ID=__STORYWORLD_BOSS_IDENTITY_R1346__,M=__STORYWORLD_BOSS_SKILL_MIX_R1465__;
const T=ID.table().map(s=>({id:s.id,burst:s.burst,dis:M.disasterKind({nativeId:s.id}),own:s.own,sig:s.sig,sheet:s.sig&&(ID.sheetOf?ID.sheetOf(s.sig.sheet):null)}));
const R=[];const all=(typeof regions!=='undefined'?regions:[]);for(const r of all){R.push({id:r.id,title:r.title,mid:r.midboss,bosses:r.bosses,safe:r.safe});}
return JSON.stringify({keys:Object.keys(ID),T,OWN:M.own,R,layers:typeof progress!=='undefined'?Object.keys(progress):null});})()`);
require('fs').writeFileSync('/home/claude/work/table.json',out);console.log(out.length);process.exit(0);})().catch(e=>{console.error(e);process.exit(1)});
