// break.mjs PORT ZONE OUT : 서서 푸는 물건이 삭는 순간을 칸마다 찍는다(진짜 서는 자리 .35, .35)
const [,,PORT,Z,OUT]=process.argv,B='http://127.0.0.1:'+PORT;
const get=async(u,b)=>{const r=await fetch(B+u,b!==undefined?{method:'POST',body:b}:{});const v=await r.json();if(v&&v.error)throw new Error(v.error);return v;},ev=s=>get('/eval',s),st=(s,t=2)=>get(`/step?s=${s}&tail=${t}`),shot=n=>get('/shot?f='+OUT+'-'+n+'.jpg');
await ev(`(async()=>{window.__V.set(false);await window.__STORYWORLD_SAMONG_R103__.goZone("sz115-${Z}");for(let i=0;i<200&&loading;i++)await new Promise(r=>setTimeout(r,200));for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);window.__V.set(true);return 1})()`);await st(.3);
const at=(x,y)=>ev(`(()=>{player.x=${x};player.y=${y};player.maxHp=player.maxHp||777;player.hp=player.maxHp;player.invincible=1e9;const b=room.enemies.find(e=>e.id===room.samongR103.boss);if(b){b.x=${x}+3.4;b.y=${y}+1.2;b.hp=b.maxHp;}room.enemies=room.enemies.filter(m=>m===b);cam={x:player.x,y:player.y};return 1})()`);
const d=await ev(`room.exploration.samongR103.dais`);await at(d.x+3,d.y+3.2);await st(3.2);
const c=await ev(`(()=>{const a=window.__STORYWORLD_BOSS_GIMMICK_R1640__.active();window.__p=room.props.find(p=>p.r1640&&Math.hypot(p.x-a.spots[0].x,p.y-a.spots[0].y)<.1);return {x:a.spots[0].x,y:a.spots[0].y}})()`);
await at(c.x+.35,c.y+.35);await st(.45);await shot('0');
for(let i=0;i<60;i++){await st(.05,1);if(await ev(`!window.__p.r1640||window.__p.r1640.broke!=null`))break;}
for(let k=1;k<=5;k++){await st(.12,1);await shot(k);}console.log(Z,JSON.stringify(await get('/errs')).slice(0,200));
