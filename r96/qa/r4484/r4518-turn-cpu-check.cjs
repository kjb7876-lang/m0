/* R4518 질서의 방벽(cult03): 한리안 → 백이온을 한꺼번에가 아니라 차례로. 약속은 r4447·r4450·r4454 와 같다. 진짜 엔진으로 보스 구역에 걸어 들어간 뒤를 본다. 그림 검증은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{try{
 const G=await openGame({seed:7,cheat:true}),run=G.run,SC='window.__STORYWORLD_BOSS_SCENES_R2951__',W='window.__STORYWORLD_WORLD_COMBAT_R78__',TT='window.__STORYWORLD_SCENE_ATTACKS_R3050__';run(SC+'.set(true)');
 await G.go('cult03');G.skip();/* 777 은 지역을 깬 것으로 두어 사념체가 안 나온다 → 처음 온 사람처럼 */run("delete progress.STORY.cult03");run(`(()=>{auto=false;guide=false;window.__b=room.enemies.filter(e=>e.boss||e.midboss).sort((a,b)=>(a.boss?1:0)-(b.boss?1:0));window.__act=()=>room.enemies.filter(e=>(e.boss||e.midboss)&&!e.r61Clone&&e.spawnState!=='hidden'&&e.spawnState!=='dead'&&e.hp>0&&!e.deadRecorded).map(e=>e.nativeId);window.__STORYWORLD_QUEST_GATE_R1093__?.set({on:false});})()`);
 const ph=()=>run(W+'.state(room)?.phase'),mode=()=>run(SC+'.inspect().mode'),act=()=>[...run('window.__act()')],god=()=>run('player.hp=maxHP()'),kill=s=>run(`(()=>{for(const e of [...room.enemies])if(e.hp>0&&(${s})){e.hp=0;killEnemy(e);}})()`);
 const MB='c103-mid',B='c103-boss';T([...run('window.__b.map(e=>e.nativeId)')].join()===MB+','+B,'보스 구역의 둘 '+[...run('window.__b.map(e=>e.name)')]);
 for(let i=0;i<30&&ph()!=='boss';i++){kill('!e.boss&&!e.midboss');run(`(()=>{const d=room.exploration.worldR74.doors.find(d=>d.id===room.exploration.bossDoorId||d.id==='door-0');player.x=d.x+.5;player.y=d.y+1.2;player.nav=[];route=[];interact();/* 이 지역은 문 곁의 서윤에게 허락을 구해야 열린다(R793) */const c=__STORYWORLD_NPC_R790__.talk('cult03')?.choices.find(c=>c.ok);if(modal&&c)document.getElementById(c.id)?.onclick?.();})()`);G.skip();await G.step(.4,god);}
 T(ph()==='boss','문 앞 이야기 뒤 보스 구역 '+ph());run('(()=>{const b=window.__b[0];player.x=b.x-1.8;player.y=b.y+1.2;player.nav=[];route=[];})()');let most=0;const order=[];
 const watch=async(sec,stop)=>G.step(sec,()=>{god();/* 맘몬의 장막 장면(R568)은 화면을 그려야 흐르므로 Node 에서는 건너뛰기를 누른다 */run('window.__STORYWORLD_BOSS_CINEMATIC_R568__?.skip()');const a=act();most=Math.max(most,a.length);for(const k of a)if(!order.includes(k))order.push(k);return stop?.(a)?false:true;});
 await watch(8);T(order.join()===MB&&most===1,'먼저 한리안 혼자 나옴 '+order);for(let i=0;i<10&&mode()!=='fight';i++)await watch(1);
 const cnt=(L,...k)=>run(SC+".look()."+L+".filter(s=>"+JSON.stringify(k)+".includes(s.kind)).length"),names=new Set();
 await G.step(45,()=>{god();run('window.__b[0].hp=window.__b[0].maxHp');const t=run(TT+'.title(window.__b[0])');if(t)names.add(t);return true;});T(names.size>=1&&!names.has('닫히는 질서의 방벽'),'닫히는 질서의 방벽은 백이온의 것이라 한리안은 안 씀 '+[...names]);
 T(cnt('things','barrier')===0&&cnt('things','board')>=3&&cnt('things','r4518-wall')===0,'한리안 때는 황금 판뿐, 방벽은 없음 '+cnt('things','barrier')+' '+cnt('things','board'));
 kill(`e.nativeId==='${MB}'`);T(ph()==='boss','한리안이 쓰러져도 아직 끝나지 않음 '+ph());for(let i=0;i<30&&!act().includes(B);i++){await watch(1);}T(order.join()===[MB,B].join()&&most===1,'그다음 백이온 혼자 나옴 '+order+' 함께 '+most);
 for(let i=0;i<12&&mode()!=='fight';i++)await watch(1);T(run(`${SC}.owns(room.enemies.find(e=>e.nativeId==='${B}'))`)===true,'무대가 백이온을 쥠 '+mode());
 T(cnt('things','barrier')>=2&&cnt('things','r4518-wall')===1,'백이온에게는 방벽과 앞을 막는 방패 '+cnt('things','barrier')+' '+cnt('things','r4518-wall'));
 kill(`e.nativeId==='${B}'`);for(let i=0;i<16&&ph()==='boss';i++)await G.step(1,god);T(['exit','exitStory','done'].includes(ph()),'모두 쓰러지면 다음 구역 문이 열림 '+ph());
 T(run('JSON.stringify(window.__errs||[])')==='[]','오류 없음');
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,600));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
