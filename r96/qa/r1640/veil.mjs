// veil.mjs PORT ZONE OUT : 무리 구역에서 물건을 부르고 몹을 물건 앞에 겹쳐 세운 같은 순간을 두 번(옅게 함/안 함) 찍는다
const [,,PORT,Z,OUT]=process.argv,B='http://127.0.0.1:'+PORT;
const get=async(u,b)=>{const r=await fetch(B+u,b!==undefined?{method:'POST',body:b}:{});const v=await r.json();if(v&&v.error)throw new Error(v.error);return v;},ev=s=>get('/eval',s),st=s=>get(`/step?s=${s}&tail=2`),shot=n=>get('/shot?f='+OUT+'-'+n+'.jpg');
await ev(`(async()=>{window.__V.set(false);await window.__STORYWORLD_SAMONG_R103__.goZone("sz115-${Z}");for(let i=0;i<200&&loading;i++)await new Promise(r=>setTimeout(r,200));for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);window.__V.set(true);return room.id})()`);
const keep=`player.maxHp=player.maxHp||777;player.hp=player.maxHp;player.invincible=1e9;`;
await ev(`(()=>{${keep}return 1})()`);await st(5);
await ev(`(()=>{const s=window.__STORYWORLD_SAMONG_R103__.state();s.kills=Math.max(s.kills||0,24);const D=window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__,b=D.bossOf(room);if(b){b.hp=b.maxHp*.64;player.x=b.x-3;player.y=b.y+1;}${keep}return b&&b.name})()`);await st(1.8);
for(let k=0;k<8&&!(await ev(`!!window.__STORYWORLD_BOSS_GIMMICK_R1640__.active()`));k++){await ev(`(()=>{${keep}const b=window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__.bossOf(room);if(b)b.hp=b.maxHp*.64;return 1})()`);await st(.6);}
const info=await ev(`(()=>{const a=window.__STORYWORLD_BOSS_GIMMICK_R1640__.active();if(!a)return null;const s=a.spots[0];window.__m=room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss&&!e.stationary).sort((p,q)=>Math.hypot(p.x-s.x,p.y-s.y)-Math.hypot(q.x-s.x,q.y-s.y)).slice(0,4);window.__s=s;return {l:a.label,n:__m.length}})()`);console.log(Z,JSON.stringify(info));if(!info)process.exit(0);
const pin=(mid)=>ev(`(()=>{${keep}player.x=__s.x+2.2;player.y=__s.y-.6;cam={x:player.x-1,y:player.y+.3};const P=[[.45,.35],[-.35,.85],[1.3,.3],[1.6,1.6]];__m.forEach((e,i)=>{e.x=__s.x+P[i][0];e.y=__s.y+P[i][1];e.attackCD=9;e.attack=null;e.hp=e.maxHp;e.midboss=${mid};});return 1})()`);
for(const [mid,n] of [[false,process.env.TAG||'on']]){for(let i=0;i<7;i++){await pin(mid);await st(.1);}await pin(mid);await st(.02);await shot(n);}
await ev(`(()=>{__m.forEach(e=>{e.midboss=false});return 1})()`);console.log(JSON.stringify(await get('/errs')).slice(0,300),JSON.stringify(await ev(`window.__STORYWORLD_BOSS_GIMMICK_R1640__.inspect().lastError`)));
