/* R4441 한 무대를 두 보스가 차례로 쓰는 지역(1408호: 감독 → 집도의, 천사의 가면: 웃는 가면 → 루시퍼)에서, 앞 보스가 쓰러질 때 그 이야기의 마지막 장면(병원이 제 모습을 되찾음, 창문에 불이 켜짐)이 벌써 나오고 뒤 보스가 쓰러질 때 또 나왔다.
 * 앞 보스는 짧게 무너지고, 마지막 장면은 뒤 보스가 쓰러질 때 한 번만. 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그림 검증은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const SC='window.__STORYWORLD_BOSS_SCENES_R2951__',ONLY=process.env.ONLY;
(async()=>{try{for(const[zone,ends,what,full]of[['ep1a08','plain','의료진의 얼굴',2],['ep1a11','window','창문의 불',5]]/* 끝은 공개판 장면이 내는 수 그대로 */.filter(r=>!ONLY||r[0]===ONLY)){
 const G=await openGame({seed:7,cheat:true}),run=G.run;run(SC+'.set(true)');await G.go(zone);G.skip();
 const mode=()=>run(SC+'.inspect().mode'),god=()=>run('player.hp=maxHP()'),count=k=>run(`(()=>{const K=${SC}.kit;return K.things.filter(q=>q.kind==='${k}').length})()`),
  alive=()=>run(`(()=>{const K=${SC}.kit;return K.things.filter(q=>q.life===Infinity&&!['bit','leaf'].includes(q.kind)).length+K.strands.filter(s=>s.life===Infinity).length})()`),felt=()=>run(`String(localStorage.getItem('storyworld.r2951.fell')||'').includes('${zone}')`);
 /* 둘 다 이 방에, 뒤 보스는 숨어서 기다린다 */
 run(`(()=>{auto=false;guide=false;const b=room.enemies.filter(e=>(e.boss||e.midboss)&&!e.mazeEliteR2).sort((a,b)=>(a.id==='ep1a08:maze-chief-r1'||a.id==='a11-boss'||a.nativeId==='a11-boss'?1:0)-(b.id==='ep1a08:maze-chief-r1'||b.nativeId==='a11-boss'?1:0));window.__b=b;room.enemies=[...b];b[0].spawnState='active';b[1].spawnState='hidden';for(const e of b)e.hp=e.maxHp;player.x=b[0].x+1.8;player.y=b[0].y+1.2;player.nav=[];route=[];})()`);
 const watch=async(i,sec,stop)=>{const r={end:0,done:null,mode:''};let t=0;await G.step(sec,()=>{god();t+=1/30;r.end=Math.max(r.end,count(ends));r.mode=mode();if(r.done===null&&run(SC+'.inspect().done'))r.done=t,r.left=alive();return stop&&r.done!==null?false:undefined;});return r;};
 const fight=async()=>{for(let i=0;i<14&&mode()!=='fight';i++)await G.step(1,()=>{god();run('window.__b.forEach(e=>{if(e.hp>0)e.hp=e.maxHp})');});};
 await fight();T(mode()==='fight'&&run(SC+'.owns(window.__b[0])')===true,`${zone}: 앞 보스와 싸움 `+run('window.__b[0].name'));
 run('(()=>{const e=window.__b[0];e.hp=0;killEnemy(e);})()');const a=await watch(0,8,true);
 T(a.end===0,`${zone}: 앞 보스가 쓰러질 때는 마지막 장면(${what})이 나오지 않음 `+a.end);
 T(a.done!==null&&a.done<=3.4&&a.done>=1.8,`${zone}: 앞 보스의 무너짐은 짧게(1.8~3.4초) `+(a.done??-1).toFixed(1));
 T(a.left===0,`${zone}: 무너지면 그 보스의 무대 장치가 모두 걷힘 `+a.left);T(!felt(),`${zone}: 아직 '이 장면을 봤음'으로 적지 않음`);
 run(`(()=>{const e=window.__b[1];e.spawnState='active';player.x=e.x+1.8;player.y=e.y+1.2;player.nav=[];route=[];})()`);await G.step(.5,god);T(['intro'].includes(mode()),`${zone}: 뒤 보스의 등장 장면이 처음부터 `+mode());
 await fight();T(run(SC+'.owns(window.__b[1])')===true,`${zone}: 뒤 보스와 싸움 `+run('window.__b[1].name'));
 run('(()=>{const e=window.__b[1];e.hp=0;killEnemy(e);})()');const b=await watch(1,8,true);
 T(b.end===full,`${zone}: 뒤 보스가 쓰러질 때 마지막 장면(${what})이 나옴 `+b.end);T(b.done===null||b.done>=4,`${zone}: 그 장면은 제 길이 그대로 `+(b.done??8).toFixed(1));T(felt(),`${zone}: 이제 봤다고 적음`);
 T(run('JSON.stringify(window.__errs||[])')==='[]'&&run(SC+'.inspect().lastError')===null,`${zone}: 오류 없음 `+run(SC+'.inspect().lastError'));
}}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,600));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
