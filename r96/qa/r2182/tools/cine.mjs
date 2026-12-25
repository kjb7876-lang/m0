// node cine.mjs PORT OUT zone t,t,t — 보스 등장 장면(R568)을 게임이 스스로 도는 상태에서 원하는 시각마다 찍는다(첫 컷의 맵 정지 화면까지 나온다). qa/r1640/dev.mjs 를 먼저 띄울 것
import fs from 'node:fs';const [,,PORT,OUT,zone,ts]=process.argv,B='http://127.0.0.1:'+PORT;fs.mkdirSync(OUT,{recursive:true});
const get=async(u,b)=>{const r=await fetch(B+u,b!==undefined?{method:'POST',body:b}:{});const v=await r.json();if(v&&v.error)throw new Error(v.error);return v;},ev=s=>get('/eval',s),wait=ms=>new Promise(r=>setTimeout(r,ms));
await get('/go?z='+zone);await wait(800);await ev('try{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true)}catch(_){};window.__V.set(false);player.x=18;player.y=17;1');await wait(4500);
await ev('window.__STORYWORLD_BOSS_CINEMATIC_R568__.play({force:true,at:.4});1');await wait(3000);
for(const t of ts.split(',')){await ev(`window.__STORYWORLD_BOSS_CINEMATIC_R568__.seek(${t})`);await wait(1100);await get(`/shot?f=${OUT}/${zone}-${t}.jpg`);}
console.log(JSON.stringify(await ev('(()=>{const i=window.__STORYWORLD_BOSS_CINEMATIC_R568__.inspect();return [i.t,i.stats,i.lastError]})()')));await ev('window.__STORYWORLD_BOSS_CINEMATIC_R568__.skip();window.__V.set(true);1');
