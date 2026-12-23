const B='http://127.0.0.1:'+process.argv[2],HPX=+process.argv[3]||0;
const get=async(u,b)=>{const r=await fetch(B+u,b!==undefined?{method:'POST',body:b}:{});const v=await r.json();if(v&&v.error)throw new Error(v.error);return v;},ev=s=>get('/eval',s),st=(s,ms=33)=>get(`/step?s=${s}&ms=${ms}&tail=0`);
await get('/open','{}');await get('/go?z=last301');await new Promise(r=>setTimeout(r,900));
await ev('for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);1');
console.log(await ev(`(()=>{const D=window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__,e=D.bossOf(room);window.__e=e;player.maxHp=777;player.hp=777;guide=true;auto=true;${HPX?`e.maxHp=e.hp=${HPX};`:''}return [e.name,e.spawnState,e.hp,room.engaged,Math.hypot(e.x-player.x,e.y-player.y)].join();})()`));
await ev('window.__each=()=>{if(player.hp<200)player.hp=777;if(modal)closePanel(true);};1');
for(let i=0;i<60;i++){await st(1);const s=await ev(`(()=>{const g=window.__STORYWORLD_BOSS_GIMMICK_R1640__,a=g.active(),i=g.inspect(),S=window.__STORYWORLD_BOSS_STAGE_R1641__.inspect();return [time.toFixed(1),room.id,'hp',(__e.hp/__e.maxHp).toFixed(2),__e.spawnState,'eng',room.engaged,'fall',!!room.r75Falling,'d',Math.hypot(__e.x-player.x,__e.y-player.y).toFixed(1),a?a.label+' '+a.spots.filter(q=>!q.done).map(q=>Math.hypot(q.x-player.x,q.y-player.y).toFixed(1)):'-','st',i.stats.started,i.stats.solved,'cut',S.cut?1:0,S.stats.cutins,S.stats.phases,'open',g.open(__e),'php',player.hp|0].join(' ');})()`);console.log(s);if(/fall true/.test(s)||!s.includes('last301'))break;}
await ev('window.__each=null;1');
