'use strict';
/* R4617 무한생존의 사몽 보스는 몸을 빌려준 본편 보스가 아니라 제 이름의 표(거리·빛깔·특성)로 싸운다.
 * 전에는 기증 배우의 nativeId 로 표를 찾아 총지배인이 이야기의 맘몬(b06-boss), 강재헌이 호텔 회장의 거리와 특성으로 싸웠다.
 * 정상: 열다섯 장 모두 제 줄로 서고, 직접 치는 공격이 영웅에게 닿고, 거리는 제 몸의 것. 경계: 세기는 무한생존에서 맞춰 둔 값(기증 배우 줄) 그대로, 보이지 않는 장식에 기대는 특성은 안 켠다.
 * 회귀: 본편 보스의 무한생존 싸움, 사몽 구역의 이름표, 끄기.
 *   node r4617-cpu-check.cjs [장…]   진짜 엔진을 Node 에서 돌린다. 그림·손맛 검증은 아니다 */
const{openGame}=require('../r1672/real-engine.cjs');const D='window.__STORYWORLD_BOSS_DUEL_R4093__',F='window.__STORYWORLD_BOSS_FURY_R4480__',B='window.__STORYWORLD_BOSS_TRAIT_R4448__',V='window.__STORYWORLD_SURVIVAL_R600__';
/* 장: [보스 이름, 제 줄, 몸을 빌려준 배우, 무한생존에서도 몸만으로 읽히는 특성] */
const WHO={P:['코어 아래의 검은 뿌리','sz115-P-2','dist00-boss',null],'S-01':['봉합부인','sz115-S01-5','mb-ep1a11',null],'S-02':['순찰자','sz115-S02-8','mb-ep1a08',null],'S-03':['검은 고리','sz115-S03-7','c106-mid','restand'],'S-04':['강재헌','sz115-S04-11','b08-boss',null],'S-05':['교주의 인장','sz115-S05-6','mb-ep1b01','palin'],'S-06':['상대 초인','sz115-S06-5','u203-mid',null],'S-07':['페르소나','sz115-S07-3','h103-boss',null],
 RA:['순찰자','sz115-S02-8','mb-murder02',null],RB:['총지배인','sm1006:RB','b06-boss',null],RC:['재판관','sz115-RC-3','mb-ep1b03',null],RD:['첫 번째 나팔','sm1006:RD','c102-boss',null],RE:['백색 사수','sz115-RE-3','u201-mid','march'],RF:['스토리텔러','sz115-RF-1','c103-boss',null],RG:['일곱 번째 나팔','sm1006:RG','c104-mid',null]};
/* 새 몸(#2262)에서 잰 무기 끝: 내려치기, 쓸기, 연타 둘, 덮치기 */const TIPS={'sm1006:RB':[1.87,1.83,1.84,1.75,1.84],'sm1006:RD':[2.42,2.41,2.32,2.37,2.38],'sm1006:RG':[2.01,1.97,2.14,1.95,1.81]};
/* 인자 없이 돌리면 네 갈래로 나눠 한꺼번에(가지마다 새 판을 열어 다 이으면 2분 반). 셈은 모두 더한다 */
if(!process.argv[2]){const K=[...Object.keys(WHO),'회귀'],cp=require('node:child_process');Promise.all([0,1,2,3].map(i=>new Promise(r=>{const c=cp.spawn(process.execPath,[__filename,...K.filter((_,j)=>j%4===i)]);let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',code=>{process.stdout.write(o);const m=/보스 (\d+)\/(\d+)\s*$/.exec(o);r(m?[+m[1],+m[2],code]:[0,1,1]);});}))).then(R=>{const a=R.reduce((s,q)=>s+q[0],0),b=R.reduce((s,q)=>s+q[1],0);console.log(`R4617 모두 ${a}/${b}`);process.exit(a===b&&b===157&&R.every(q=>q[2]===0)?0:1);});return;}
const want=process.argv.slice(2).filter(z=>WHO[z]),ALL=process.argv.includes('회귀'),M=['chop','sweep','twin','crush'];
let ok=0,bad=0,tag='';const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+tag+' '+m);};
(async()=>{/* 물결이 쌓이면 다음 장으로 넘어가므로 싸움마다 새 판을 연다 */let G=null;const run=s=>G.run(s),J=s=>JSON.parse(run(`JSON.stringify(${s})`)??'null');
 const wait=async p=>{let d=0,er=null;Promise.resolve(p).then(()=>d=1,e=>{d=1;er=e;});for(let i=0;i<6000&&!d;i++){G.pump(.05);await G.rest();}if(er)throw er;};
 const enter=async id=>{G=await openGame({seed:7,cheat:false,journey:false});await wait(run(`${V}.start('hwando','normal')`));const ids=J(`${V}.stageIds()`);run(`window.__hit=0;{const u=hurt;hurt=function(v,src,...a){const p=player.hp,r=u.call(this,v,src,...a);if(player.hp<p&&src===window.__e)window.__hit++;return r;};}`);await wait(run(`${V}.qaGo(${ids.indexOf(id)})`));run(`${V}.skipNarration();${V}.qaCoreHp(1e9);${V}.qaBossIn();window.__e=room.enemies.find(e=>e.r600Boss)`);
  run(`{const e=window.__e,h=e.hp;Object.defineProperty(e,'hp',{configurable:true,enumerable:true,writable:true,value:h});}`);};
 const fight=async(sec,hp)=>{const n={};let was=null;for(let i=0;i<30*sec;i++){const a=JSON.parse(run(`(()=>{__STORYWORLD_BOSS_CINEMATIC_R568__.skip();if(modal&&!storyScene)closePanel(true);const e=window.__e,p=player;p.hp=maxHP();p.invincible=0;room.enemies=room.enemies.filter(q=>q===e||q.r600Boss);/* 여럿 가운데 하나가 쓰러지면 다음 장으로 넘어간다 → 나머지도 채워 둔다 */for(const q of room.enemies)if(q!==e)q.hp=q.maxHp;e.hp=e.maxHp*${hp};const d=Math.hypot(e.x-p.x,e.y-p.y);if(d>2||d<.9){for(let i=0;i<16;i++){const a=i*.393,X=e.x+Math.cos(a)*1.7,Y=e.y+Math.sin(a)*1.7;if(!blocked(X,Y,.3)){p.x=X;p.y=Y;p.nav=[];break;}}}tick(1/30);const a=e.attack;return JSON.stringify(a?[String(a.id),a.r4093?.move||'old']:null)})()`));if(a&&a[0]!==was){n[a[1]]=(n[a[1]]||0)+1;was=a[0];}G.pump(1/30);if(i%5===4)await G.rest();}return n;};
 let S=null;const reach=m=>m&&[m.chop.shape.range,m.sweep.shape.range,m.twin.shape.range,(m.twin.shape2||m.twin.shape).range,m.crush.shape.range];
 for(const z of want){tag=z;const[name,key,donor,trait]=WHO[z];await enter('sm1006:'+z);S=J(`Object.fromEntries(Object.entries(${D}.pure.BOSSES).map(([k,v])=>[k,v.moves]))`);T(run('window.__e.name')===name&&run('window.__e.nativeId')===donor&&run('window.__e.r1439Dream')===z,'무한생존에 그 장의 보스가 나옴 '+run('window.__e.name'));
  run('window.__hit=0');const n=await fight(24,.97),now=J(`${D}.inspect()`);T(now.key===key,`제 이름의 줄로 싸움 ${now.key}`);T(M.filter(k=>n[k]).length>=3&&!n.old,'여러 동작으로 직접 치고 옛 평타는 안 씀 '+JSON.stringify(n));T(run('window.__hit')>=3,'곁에 선 영웅을 실제로 맞힘 '+run('window.__hit'));
  const mv=J(`${D}.now?.(window.__e)?.moves`);T(mv&&S[key]&&JSON.stringify(reach(mv))===JSON.stringify(reach(S[key])),'맞는 거리는 제 몸의 것 '+JSON.stringify(mv&&reach(mv)));
  /* 무한생존의 피해는 따로 맞춰져 있다(R4482) */T(mv&&M.every(k=>mv[k].k===S[donor][k].k),'세기는 무한생존에서 맞춰 둔 그대로 '+JSON.stringify(mv&&M.map(k=>mv[k].k)));
  T(J(`${D}.now?.(window.__e)?.trait`)===trait&&J(`${D}.now?.(window.__e)`)!==null,'보이지 않는 장식에 기대는 특성은 안 켜고, 몸으로 읽히는 것만 켬 '+J(`${D}.now?.(window.__e)?.trait`));
  T(run(`${F}.keyOf?.(window.__e)`)===key&&run(`${F}.TONE['${key}']!==undefined`),'제 이야기의 빛깔 '+run(`${F}.keyOf?.(window.__e)`));
  if(TIPS[key])T(JSON.stringify(reach(S[key]))===JSON.stringify(TIPS[key]),'새 몸의 무기 끝과 같은 거리');
  await fight(1,.5);T(run(`${F}.stage(window.__e)`)===1&&run(`${D}.inspect().key`)===key,'체력이 깎이면 둘째 국면, 줄은 그대로');T(run(`${D}.inspect().stats.errors`)===0&&run(`${B}.inspect().errors`)===0,'오류 없음 '+(run(`${D}.inspect().lastError`)||run(`${B}.inspect().lastError`)||''));}
 if(ALL){tag='회귀';for(const[id,k,t]of[['ep1b06','b06-boss','bait'],['ep1b08','b08-boss','seize']]){await enter(id);const n=await fight(8,.97);T(run(`${D}.inspect().key`)===k&&run(`${B}.inspect().trait`)===t&&!n.old,`${id}: 본편 보스는 본편의 줄과 특성 그대로 ${run(`${D}.inspect().key`)}`);}
  await enter('sm1006:RB');run(`${D}.set(false)`);const n=await fight(8,.97);T(!M.some(k=>n[k]),'끄면 새 공격을 안 씀 '+JSON.stringify(n));run(`${D}.set(true)`);
  T(Object.keys(S).filter(k=>k.startsWith('sz115-')).length===19&&Object.keys(S).filter(k=>k.startsWith('sm1006:')).length===3,'사몽 구역의 표는 열아홉 그대로, 무한생존에서만 나오는 보스는 셋');}
 console.log(`R4617 무한생존 사몽 보스 ${ok}/${ok+bad}`);process.exit(bad?1:0);})().catch(e=>{console.log('✗ '+tag+' '+(e?.stack||e));process.exit(1);});
