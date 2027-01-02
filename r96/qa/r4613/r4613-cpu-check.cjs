'use strict';
/* R4613 사몽의 길목 보스 셋(대면방이 아니라 몹이 쏟아지는 구역의 첫 상대): 코어 아래의 검은 뿌리(P-2), 적 지휘 개체(S06-3), 적 지휘 기체(S06-18).
 * 새 몸(#2257)에는 네 공격이 있는데 싸움의 표에 없어 예전 평타 둘만 썼다. 무대 장식이 없는 구역이라 무한생존처럼 장식 없이(bare) 직접 치는 네 공격과 분노의 빛깔만 입는다.
 * 정상: 제 구역 이름의 표로 서고, 네 공격을 모두 쓰고, 영웅을 실제로 맞힌다. 경계: 몹이 함께 있어도 그대로, 쓰러지면 물러나고 구역의 목표가 이어진다. 회귀: 끄면 예전 싸움, 이름표를 빌려 준 본편 보스와 대면방 보스의 표는 그대로.
 *   node r4613-cpu-check.cjs [구역…]   진짜 엔진을 Node 에서 돌린다. 그림·손맛 검증은 아니다 */
const{openGame}=require('../r1672/real-engine.cjs');const D='window.__STORYWORLD_BOSS_DUEL_R4093__',F='window.__STORYWORLD_BOSS_FURY_R4480__';
const WHO={'sz115-P-2':'코어 아래의 검은 뿌리','sz115-S06-3':'적 지휘 개체','sz115-S06-18':'적 지휘 기체'},want=process.argv.slice(2).length?process.argv.slice(2):Object.keys(WHO);
let ok=0,bad=0,tag='';const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+tag+' '+m);};
(async()=>{const G=await openGame({seed:7,cheat:true}),run=G.run,J=s=>JSON.parse(run(`JSON.stringify(${s})`));await G.settle();
 run('(()=>{window.__hit=0;window.__hitAll=0;const u=hurt;hurt=function(v,src,...a){const p=player.hp,r=u.call(this,v,src,...a);if(player.hp<p&&src===window.__e)window.__hit++;if(player.hp<p)player.hp=maxHP();return r;};})()');
 const near=()=>run('(()=>{const e=window.__e;player.hp=maxHP();player.invincible=0;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d>2||d<.9){for(let i=0;i<16;i++){const a=i*.39,x=e.x+Math.cos(a)*1.7,y=e.y+Math.sin(a)*1.7;if(!blocked(x,y,.28)){player.x=x;player.y=y;player.nav=[];return;}}}})()');
 for(const z of want){tag=z;G.h.context.__z=z;await run('__STORYWORLD_SAMONG_R103__.goZone(__z)');G.skip();await G.step(8,()=>!run('!!room.samongR103.leadId'));G.skip();
  run('window.__e=room.enemies.find(q=>q.id===room.samongR103.leadId);auto=false;guide=false;window.__hit=0');T(run('window.__e.name')===WHO[z],'길목 보스가 나옴 '+run('window.__e.name'));
  T(run(`!!${D}.pure.BOSSES['${z}']`),'싸움의 표에 있음');T(run(`${F}.TONE['${z}']!==undefined`),'제 빛깔의 오라');
  const mv={};let was=null,mobs=0,offKey=0;await G.step(40,()=>{near();run('window.__e.hp=window.__e.maxHp*.97');const a=J('(()=>{const a=window.__e.attack;return a?[String(a.id),a.r4093?.move||null]:null})()');if(a&&a[0]!==was){mv[a[1]]=(mv[a[1]]||0)+1;was=a[0];}mobs=Math.max(mobs,run('room.enemies.length')-1);if(run(D+'.inspect().key')!==z)offKey++;return true;});
  T(run(D+'.inspect().key')===z&&offKey<30,'제 구역 이름의 표로 싸움 '+run(D+'.inspect().key')+' '+offKey);T(['chop','sweep','twin','crush'].every(k=>mv[k]>0)&&!mv.null,'네 공격을 모두 쓰고 옛 평타는 안 씀 '+JSON.stringify(mv));T(run('window.__hit')>=6,'곁에 선 영웅을 실제로 맞힘 '+run('window.__hit'));T(mobs>0,'몹이 함께 있어도 싸움 '+mobs);
  T(run(`${F}.stage(window.__e)`)===0,'처음은 첫 국면');run('window.__e.hp=window.__e.maxHp*.4');await G.step(1.2,()=>{near();return true;});T(run(`${F}.stage(window.__e)`)>=1&&run(D+'.inspect().key')===z,'체력이 깎이면 분노한 국면 '+run(`${F}.stage(window.__e)`));
  /* 끄면 예전 싸움 */run(`${D}.set(false)`);await G.step(3,()=>{near();return true;});T(!run('!!window.__e.attack?.r4093'),'끄면 새 공격을 안 씀');run(`${D}.set(true)`);await G.step(1,()=>{near();return true;});
  /* 쓰러지면 물러나고 길이 이어진다 */await G.step(6,()=>{near();run('hitEnemy(window.__e,window.__e.maxHp*3,{})');return run('window.__e.hp>0');});await G.step(2);T(run('window.__e.hp<=0'),'쓰러뜨릴 수 있음');T(run(D+'.inspect().key')!==z||!run('room.enemies.includes(window.__e)&&window.__e.hp>0'),'싸움이 끝남');T(!run('room.samongR103.leadAlive'),'구역이 쓰러진 것을 앎');T(!run(D+'.inspect().lastError'),'오류 없음 '+run(D+'.inspect().lastError'));}
 tag='그대로';const B=J(`Object.fromEntries(Object.entries(${D}.pure.BOSSES).map(([k,v])=>[k,[v.stage,v.moves.chop.shape.range]]))`);T(Object.keys(B).filter(k=>k.startsWith('sz115-')&&!WHO[k]).length===16,'대면방 보스의 표는 열여섯');T(B['dist00-boss']&&B['dist00-boss'][0]==='first'&&B['c104-mid']&&B['u206-mid'],'이름표를 빌려 준 본편 보스의 표는 그대로');
 console.log(`R4613 사몽 길목 보스 ${ok}/${ok+bad}`);process.exit(bad?1:0);})().catch(e=>{console.log('✗ '+tag+' '+(e?.stack||e));process.exit(1);});
