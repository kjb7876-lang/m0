// R1684 맞은 자리에 그 적의 것이 남는다 — 진짜 엔진(빌드된 게임 전체)으로 도는 검사. 화면(GPU) 검증은 아니다.
//  인자 a/b: 지역을 b 묶음으로 나눠 a 번째만(나란히 돌리기). 없으면 모두.
const {openGame}=require('../r1672/real-engine.cjs');const [part,of]=(process.argv[2]||'1/1').split('/').map(Number);
const checks=[],ok=(n,p,d)=>{checks.push({n,p:!!p});console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,900)));};
const PLAN=[['dist00','bark'],['dist03','feather'],['dist04','plate'],['ep1a08','gauze'],['ep1b06','paper'],['ep1b07','ember'],['u205','metal'],['last304','fur'],['cult05','slime'],['cult03','glass'],['kair06','bark'],['cult02','wire'],['dist02','wisp'],['dist05','stone']];
(async()=>{const g=await openGame(),{h,run,go,step,warp,free}=g,A=()=>h.context.window.__STORYWORLD_STRIKE_LEFT_R1684__,GA=()=>h.context.window.__STORYWORLD_GROUND_ANSWER_R1682__;ok('빌드된 게임에 실려 있다',!!A());if(!A())process.exit(1);
 await g.settle();h.context.__mute=true;run('(()=>{const b=hitEnemy;hitEnemy=function(e,a,...r){return __mute?false:b.call(this,e,a,...r);};})()');/* 777 영웅이 적을 밀어내지 않게 */
 h.context.__got=[];run(`(()=>{const G=window.__STORYWORLD_GROUND_ANSWER_R1682__;window.__STORYWORLD_GROUND_ANSWER_R1682__=Object.freeze({...G,raise(o){const r=G.raise(o);__got.push([o.path,r,time]);return r;}});const X=window.__STORYWORLD_PIXELFX_R163__;window.__STORYWORLD_PIXELFX_R163__={...X,play(n,x,y,o){if(/^mob-r1340-(slash|impact)/.test(n))__got.push([n,true,time]);return X.play(n,x,y,o);}};})()`);
 /* 원하는 재료의 적 곁에 서서 맞을 때까지 기다린다 */
 const meet=async(m,sec=14)=>{const en=run('room.exploration.entry');h.context.__m=m;const L=run("room.enemies.filter(e=>e.hp>0&&!e.boss&&(!e.r1231||e.r1231.phase==='melee')&&__STORYWORLD_STRIKE_LEFT_R1684__.matterOf(e)===__m)");let at=null,e=null;
  for(const q of [...L].sort((a,b)=>Math.hypot(a.x-en.x,a.y-en.y)-Math.hypot(b.x-en.x,b.y-en.y))){for(let a=0;a<16&&!at;a++){const c={x:q.x+Math.cos(a*.3927)*1.2,y:q.y+Math.sin(a*.3927)*1.2};if(free(c.x,c.y))at=c;}if(at){e=q;break;}}
  if(!e)return{near:L.length};h.context.__e=e;run('for(const o of room.enemies)if(o!==__e&&Math.hypot(o.x-__e.x,o.y-__e.y)<9)o.hp=0');await warp(at.x,at.y);h.context.__got.length=0;let held=0,open=0,mine=0;
  for(let i=0;i<sec*2&&mine<2;i++)await step(.5,()=>{e.hp=e.maxHp;for(const b of run('window.__STORYWORLD_VFX_R98__.active()'))if(b.kind==='impact')b.held?held++:open++;mine=h.context.__got.filter(l=>l[0].includes(m==='wisp'?'ink-dispersal12':'left-'+m)).length;});
  return{near:L.length,name:e.name,got:h.context.__got.map(l=>[l[0].split('/').pop(),l[1]]),mine,held,open};};
 for(const [i,[z,m]] of PLAN.entries()){if(i%of!==part-1)continue;await go(z);await step(1.4);const r=await meet(m);const sheet=m==='wisp'?'ink-dispersal12.webp':`left-${m}.webp`,left=(r.got||[]).filter(l=>/webp/.test(l[0])),skin=(r.got||[]).filter(l=>/r1340/.test(l[0]));
  ok(`① ${z}: ${r.name||m} 에게 맞으면 ${m} 이 남는다(할퀸 자국·작은 타격은 그대로, 꽃 불꽃은 쉰다)`,r.mine>=1&&left.every(l=>l[1]===true&&l[0]===sheet)&&skin.length>=left.length&&r.held>0&&r.open===0,r);}
 /* 지역의 모든 베는·부딪치는 적에게 남길 것이 있다(이름표가 바뀌면 여기서 걸린다) */
 {const seen=[];for(const z of [['ep1a09b','ep1b01','murder04','hando02'],['ep1b03','ep1a10','u204','cult06'],['ep1b05','kair02','last303','dist01']][(part-1)%3]){await go(z);await step(.8);seen.push(...JSON.parse(run("JSON.stringify(room.enemies.filter(e=>!e.boss&&!e.persona&&__STORYWORLD_MELEE_HITFX_R1340__.classify(e)!=='ground'&&!__STORYWORLD_STRIKE_LEFT_R1684__.matterOf(e)).map(e=>room.id+' '+e.name))")));}ok('② 표에 없는 적이 없다',!seen.length,seen);}
 if(part===of){await go('dist00');await step(1.2);A().set(false);const r=await meet('bark',10);ok('③ 끄면 예전 그대로: 조각은 없고 꽃 불꽃이 돌아온다',r.mine===0&&r.held===0&&r.open>0,r);A().set(true);
  run('settings.reducedMotion=true');const q=await meet('bark',10);ok('③ 움직임 줄이기에서도 예전 그대로',q.mine===0&&q.held===0&&q.open>0,q);run('settings.reducedMotion=false');}
 ok('오류가 없다',A().inspect().stats.errors===0&&GA().inspect().stats.errors===0,[A().inspect(),GA().inspect().lastError]);
 const bad=checks.filter(c=>!c.p).length;console.log(`R1684 play ${part}/${of}: ${checks.length-bad}/${checks.length} 통과`);process.exit(bad?1:0);
})().catch(e=>{console.error('FAIL',e);process.exit(1);});
