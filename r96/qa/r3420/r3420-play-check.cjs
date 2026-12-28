// R3420·R3421 헬 보스 스킬 — 진짜 게임(빌드된 site)을 Node 안에서 켜고 보는 검사. 그림·손맛·실기기 검증은 아니다.
//  node r3420-play-check.cjs                핵심: 드랍·저장·장착·발동·연쇄 없음·모드별
//  node r3420-play-check.cjs skills [n/m]   스킬 101종을 하나씩 따로 장착해 스스로 나갈 때까지 싸워 본다(n/m = 나눠 돌리기)
//  node r3420-play-check.cjs balance 영웅,영웅 [초]   제자리 과녁에 A키 오토공격: 장착 0개 / 7개(등급별)의 초당 피해(표를 찍을 뿐 통과·실패는 없음)
const {openGame}=require('../r1672/real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,700)));};
const mode=process.argv[2]||'core',BS='__STORYWORLD_BOSS_SKILLS_R3420__',FT='__STORYWORLD_BOSS_SKILL_FIGHT_R3421__';
(async()=>{
 const g=await openGame({}),{run,go,step}=g,J=s=>JSON.parse(run('JSON.stringify('+s+')'));
 /* 하네스의 performance.now 는 늘 0 → 게임 시간만큼 가게 한다(그림 다시 부르기의 1.5초 간격이 여기에 걸린다) */run('window.__pn=0;performance.now=()=>__pn;{const b=tick;tick=function(dt,...a){__pn+=dt*1000;return b.call(this,dt,...a);};}');
 const naked=()=>run(`${BS}.store().eq.slice().forEach(u=>u&&${BS}.unequip(u))`),wear=(ids,gr)=>{naked();run(`(()=>{const B=${BS};for(const id of ${JSON.stringify(ids)}){B.gain(id,${gr});B.equip(B.uid(B.store().items.at(-1)));}})()`);};
 // 보스 하나를 움직이지 않는 과녁으로 세운다. n 은 곁의 다른 적 수
 const stage=async(z,n=0)=>{await go(z);await step(.8);run(`(()=>{const l=room.enemies.filter(e=>e.hp>0),b=l.find(e=>e.boss||e.midboss)||l[0];window.__o=l.filter(e=>e!==b&&!e.boss&&!e.midboss).slice(0,${n});room.enemies=[b,...__o];b.spawnState='active';for(const e of room.enemies)e.spawnState='active';const p=room.exploration.entry;player.x=p.x;player.y=p.y;window.__b=b;})()`);};
 const hold=(hp=1e12)=>run(`(()=>{[__b,...__o].forEach((e,i)=>{e.hp=e.maxHp=${hp};e.deadRecorded=false;e.x=player.x+1.1+(i?.5:0);e.y=player.y+(i?(i%2?1:-1)*Math.ceil(i/2)*.8:0);});keys.add('attack');})()`);
 const fight=async(sec,each)=>{for(let i=0;i<sec*2;i++){hold();await step(.5);if(each&&each())return i/2+.5;}return sec;};
 const meter=()=>run(`window.__D={self:0,all:0};if(!window.__mw){window.__mw=1;const b=hitEnemy;hitEnemy=function(e,v,s,...a){const w=e.hp,r=b.call(this,e,v,s,...a),d=Math.max(0,w-e.hp);s?.kind==='boss-skill-r3421'?__D.self+=d:__D.all+=d;return r;};}`);
 if(mode==='balance'){
  const SEC=+(process.argv[4]||40),rows=J(BS+'.data.rows.map(r=>[r.id,r.shape])');/* 모양이 고루 섞인 일곱 */const set=k=>{const out=[],seen=new Set();for(let i=k*7;out.length<7;i++){const [id,sh]=rows[(i*13+3)%rows.length];if(!seen.has(sh)||i>k*7+60){seen.add(sh);out.push(id);}}return out;};
  for(const hero of (process.argv[3]||'hwando').split(',')){run(`player.hero='${hero}'`);await stage('dist03',0);meter();const out=[];
   for(const gr of [null,0,1,2,4]){gr===null?naked():wear(set(gr),gr);await step(.2);run(`__D.self=__D.all=0;${FT}.reset()`);await fight(SEC);const d=J('__D'),f=J(FT+'.inspect()');out.push((gr===null?'없음':'등급'+gr)+' '+Math.round((d.all+d.self)/SEC)+(gr===null?'':' (스킬 +'+(d.self/d.all*100).toFixed(1)+'%, '+(f.casts/SEC).toFixed(2)+'번/초)'));}
   console.log(hero+': '+out.join(' · '));}
  process.exit(0);}
 if(mode==='skills'){
  const [n,m]=(process.argv[3]||'1/1').split('/').map(Number),rows=J(BS+'.data.rows.map(r=>({id:r.id,name:r.name,shape:r.shape}))').filter((_,i)=>i%m===n-1);await stage('dist03',3);meter();const slow=[];
  for(const r of rows){wear([r.id],1);await step(.1);run(`${FT}.clear();__D.self=0;${FT}.reset()`);const t=await fight(90,()=>run(`${FT}.inspect().hits>0&&!${FT}.casts().length`));const f=J(FT+'.inspect()'),d=run('__D.self');
   let drawn=0;hold();const cast0=run(`${FT}.cast(0)`);for(let i=0;i<4;i++){run("for(const f of effects.slice())if(f.type==='r3421-fx')drawEffect(f)");await step(.08);}drawn=run(FT+'.inspect().draws');
   ok(`${r.id} ${r.name}(${r.shape}): 스스로 나가 때리고 그려진다`,f.casts>=1&&f.hits>=1&&d>0&&drawn>0&&!run(FT+'.inspect().lastError'),[t,f,d,drawn,cast0,J('({hp:__b.hp,ap:attackPower(),n:room.enemies.length,t:time,p:player.hp})'),J(FT+'.inspect()')]);if(t>60)slow.push(r.id);}
 }else{
  // ── 드랍: 진짜 보스를 헬로 바꿔 이긴다(헬 난이도 자체는 R3400) ──
  await go('dist02');await step(.8);const boss="room.enemies.find(e=>e.hp>0&&(e.boss||e.midboss))";run(BS+'.store()');
  run(`room.difficultyR63='normal';{const e=${boss};e.hp=0;killEnemy(e);}`);ok('보통에서는 나오지 않는다',run(BS+'.store().items.length')===0);
  await go('dist03');await step(.8);run(`room.difficultyR63='hell';window.__e=${boss};`);const id=run('__e.nativeId||__e.id');run('__e.hp=0;killEnemy(__e)');ok('헬에서 이기면 하나 나온다',run(BS+'.store().items.length')===1,[id,J(BS+'.inspect()')]);
  const got=run(BS+'.store().items[0].id'),pool=J(`[...(${BS}.data.bosses[__STORYWORLD_BOSS_IDENTITY_R1346__.spec(__e)?.id||'${id}']?.own||[]),'d:']`);ok('그 보스의 스킬(또는 재해)이다',pool.some(p=>got.startsWith(p)),[got,pool]);await step(2);ok('첫 칭호가 붙는다',run(BS+'.title()?.name').length>0);ok('이긴 뒤에도 게임이 이어진다',!J(BS+'.inspect()').lastError&&!run('window.__STORYWORLD_BOSS_SKILL_WINDOW_R3422__.inspect().lastError'));
  // ── 발동과 연쇄 ──
  const ids=J(BS+'.data.rows.map(r=>r.id)');await stage('dist03',5);meter();wear(ids.filter((_,i)=>i%14===3).slice(0,7),4);await step(.3);ok('일곱 개가 장착된다',run(BS+'.equipped().filter(Boolean).length')===7);
  run(FT+'.reset()');let most=0;await fight(30,()=>{most=Math.max(most,run(FT+'.casts().length'));return false;});const f=J(FT+'.inspect()');ok('싸우면 저절로 나간다',f.casts>=5&&f.hits>=f.casts&&run('__D.self')>0,f);ok('겹쳐도 다섯을 넘지 않고, 0.5초 간격보다 잦지 않다',most<=5&&f.casts<=62,[most,f.casts]);
  /* 주사위가 늘 이기게(random=0) 해 두고 스킬만 맞힌다: 스킬의 피해가 주사위를 하나라도 굴리면 연쇄다 */
  run(`window.__chain=0;{const b=hitEnemy;hitEnemy=function(e,v,s,...a){const m=s?.kind==='boss-skill-r3421',n=m?${FT}.inspect().rolls:0,r=b.call(this,e,v,s,...a);if(m){__chain+=${FT}.inspect().rolls-n;__own=(window.__own||0)+1;}return r;};}window.__rnd=Math.random;Math.random=()=>0;`);
  await fight(12);run('Math.random=__rnd');ok('스킬의 피해는 다른 스킬도 영물도 부르지 않는다(연쇄 없음)',run('__chain')===0&&run('__own')>5,[run('__chain'),run('__own')]);
  // ── 장착한 채 지우기 ──
  const u=run(BS+'.store().eq[0]');await fight(4);run(`${BS}.remove('${u}')`);await fight(6);ok('싸우는 도중 장착한 스킬을 지워도 멀쩡하다',run(BS+'.equipped().filter(Boolean).length')===6&&!J(FT+'.inspect()').lastError);
  // ── 시전이 떠 있는 채 방을 옮기기·죽기 ──
  run(FT+'.cast(0)');await go('dist04');await step(1);ok('시전 중에 방을 옮기면 스킬이 따라오지 않는다',run(FT+'.casts().length')===0&&!J(FT+'.inspect()').lastError);
  // ── 777개 ──
  run(BS+'.fill(777)');ok('777개를 채운다',run(BS+'.store().items.length')===777);const t0=Date.now();for(let i=0;i<20;i++)run('serializeSave()');const ms=(Date.now()-t0)/20;console.log('  777개 보유 때 저장 한 번 '+ms.toFixed(1)+'ms(이 PC, 게임 전체 저장)');
  await stage('dist05',5);run(FT+'.reset()');await fight(10);ok('777개를 든 채 싸워도 오류가 없다',!J(FT+'.inspect()').lastError&&run(BS+'.inspect().stats.errors')===0);
  // ── 무한생존 ──
  const S='__STORYWORLD_SURVIVAL_R600__';ok('무한생존 도구가 있다',run(`typeof ${S}`)==='object');
 }
 const bad=checks.filter(x=>!x).length;console.log(bad?bad+' failed':'all '+checks.length+' passed');process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL 멈춤 '+String(e?.stack||e).slice(0,900));process.exit(1);});
