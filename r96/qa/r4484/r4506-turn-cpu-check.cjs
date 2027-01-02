/* R4506 되찾은 코어(hando03): 환수검 모조체 → EGO 강탈 악몽왕을 한꺼번에가 아니라 차례로. 약속은 r4447·r4450·r4454 와 같다. 진짜 엔진으로 보스 구역에 걸어 들어간 뒤를 본다. 그림 검증은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{try{
 const G=await openGame({seed:7,cheat:true}),run=G.run,SC='window.__STORYWORLD_BOSS_SCENES_R2951__',W='window.__STORYWORLD_WORLD_COMBAT_R78__',TT='window.__STORYWORLD_SCENE_ATTACKS_R3050__';run(SC+'.set(true)');
 /* 앞 지역을 깨고 온 사람처럼(두 주인의 성문이 이미 열려 있음) */run('(progress.STORY??={}).hando02=true');await G.go('hando03');G.skip();/* 777 은 지역을 깬 것으로 두어 사념체가 안 나온다 → 처음 온 사람처럼 */run("delete progress.STORY.hando03");run(`(()=>{auto=false;guide=false;window.__b=room.enemies.filter(e=>e.boss||e.midboss).sort((a,b)=>(a.boss?1:0)-(b.boss?1:0));window.__act=()=>room.enemies.filter(e=>(e.boss||e.midboss)&&!e.r61Clone&&e.spawnState!=='hidden'&&e.spawnState!=='dead'&&e.hp>0&&!e.deadRecorded).map(e=>e.nativeId);window.__STORYWORLD_QUEST_GATE_R1093__?.set({on:false});})()`);
 const mode=()=>run(SC+'.inspect().mode'),act=()=>[...run('window.__act()')],god=()=>run('player.hp=maxHP()'),kill=s=>run(`(()=>{for(const e of [...room.enemies])if(e.hp>0&&(${s})){e.hp=0;killEnemy(e);}})()`);
 const MB='mb-hando03',B='h103-boss';T([...run('window.__b.map(e=>e.nativeId)')].join()===MB+','+B,'보스 구역의 둘 '+[...run('window.__b.map(e=>e.name)')]);
 /* 이 지역은 엔진의 옛 차례(중간보스 → 이야기 보스)를 그대로 쓴다: 둘레의 적을 정리하고 제단을 만지면 중간보스, 다시 만지면 이야기 보스가 나온다 */const ph=()=>run('room.activeEncounter')||null,sweepAll=()=>{kill('!e.boss&&!e.midboss');run('player.nav=[];route=[];player.x=room.objective.x;player.y=room.objective.y+.8;room.engaged||interact()');G.skip();};for(let i=0;i<60&&!act().length;i++){sweepAll();await G.step(.5,god);}
 T(ph()==='midboss','중간보스의 차례 '+ph());run('(()=>{const b=window.__b[0];player.x=b.x-1.8;player.y=b.y+1.2;player.nav=[];route=[];})()');let most=0;const order=[];
 const watch=async(sec,stop)=>G.step(sec,()=>{god();/* 맘몬의 장막 장면(R568)은 화면을 그려야 흐르므로 Node 에서는 건너뛰기를 누른다 */run('window.__STORYWORLD_BOSS_CINEMATIC_R568__?.skip()');const a=act();most=Math.max(most,a.length);for(const k of a)if(!order.includes(k))order.push(k);return stop?.(a)?false:true;});
 await watch(8);T(order.join()===MB&&most===1,'먼저 모조체 혼자 나옴 '+order);for(let i=0;i<10&&mode()!=='fight';i++)await watch(1);
 const cnt=(L,...k)=>run(SC+".look()."+L+".filter(s=>"+JSON.stringify(k)+".includes(s.kind)).length"),names=new Set();
 await G.step(45,()=>{god();run('window.__b[0].hp=window.__b[0].maxHp');const t=run(TT+'.title(window.__b[0])');if(t)names.add(t);return true;});T(names.size>=1&&!names.has('코어를 움켜쥔 손'),'코어를 움켜쥔 손은 악몽왕의 것이라 모조체는 안 씀 '+[...names]);
 T(cnt('strands','mare')===0&&cnt('strands','bind')>=2&&cnt('things','r4507-power')===0,'모조체 때는 사슬에 묶인 코어뿐, 악몽의 똬리와 빼앗은 힘은 없음 '+cnt('strands','mare'));
 kill(`e.nativeId==='${MB}'`);T(run('room.cleared')!==true,'모조체가 쓰러져도 아직 끝나지 않음');for(let i=0;i<40&&!act().includes(B);i++){sweepAll();await watch(.5);}await watch(16,a=>a.includes(B));T(order.join()===[MB,B].join()&&most===1,'그다음 악몽왕 혼자 나옴 '+order+' 함께 '+most);
 for(let i=0;i<12&&mode()!=='fight';i++)await watch(1);T(run(`${SC}.owns(room.enemies.find(e=>e.nativeId==='${B}'))`)===true,'무대가 악몽왕을 쥠 '+mode());
 T(cnt('strands','mare')>=2&&cnt('things','r4507-power')===3,'악몽왕에게는 똬리와 빼앗은 힘 셋 '+cnt('strands','mare')+' '+cnt('things','r4507-power'));
 kill(`e.nativeId==='${B}'`);for(let i=0;i<20&&run('room.cleared')!==true;i++){G.skip();await G.step(1,god);}T(run('room.cleared')===true,'모두 쓰러지면 지역을 지킴');
 T(run('JSON.stringify(window.__errs||[])')==='[]','오류 없음');
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,600));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
