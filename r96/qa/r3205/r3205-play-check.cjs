// R3205 네온·라우렌·EGO 기본 공격은 근접, EGO 는 3D 만, EGO·페르소나는 해금했을 때만 — 진짜 게임(빌드된 site)을 Node 안에서 켜서 도는 검사. 그림·GPU·손맛 검증은 아니다.
//  사용자 2026-12-26 23:48Z "네온과라우렌도 기본공격은 근접으로 하게해줘, ego히든영웅도 그리고 ego히든영웅 3d만남겨 그리고 페르소나랑,ego히든영웅은 기준에맞게 해금되거나 777코드입력등 해금조건 충족될때만 나오게해줘".
//  실행: node r96/qa/r3205/r3205-play-check.cjs [melee|lock] (안 적으면 둘 다)
const {openGame,hyp}=require('../r1672/real-engine.cjs');
const REACH=1.9,NATIVE=3.15,checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'ok   ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
const EGO='window.__STORYWORLD_EGO_SOVEREIGN_R1046__',PER='window.__STORYWORLD_PERSONA_HERO_R1113__',DEF='window.__STORYWORLD_HERO_DEFENSE_R720__',LOOK='window.__STORYWORLD_EGO_FORM_R1176__';
async function melee(only){/* only = 영웅 이름 하나만(고치는 동안 빨리) */
 const G=await openGame(),{run,go,step,hero}=G,quiet=()=>run('player.specialCD=999;if(player.storyWER)player.storyWER.nextAuto=1e9;');
 await G.settle();await go('dist01');run('auto=false');quiet();await step(2,quiet);
 // 넓은 빈 바닥에 적 하나둘만 두고, 확률 패시브·자동 기술은 끈다. 출처 없는 피해 = 무기로 때린 피해, 아군 탄은 따로 센다
 run(`(()=>{settings.autoSkill=false;window.__STORYWORLD_PLAY_R115__?.set?.({assist:false});Math.random=()=>.999;const q=window.__q={hits:[],any:[],shots:0};const b=hitEnemy;hitEnemy=function(e,a,s,...r){const h=b.call(this,e,(+a||0)*1e-6,s,...r);if(h){const w=e===q.e?'e':'f',row=[w,+Math.hypot(e.x-player.x,e.y-player.y).toFixed(2),+a];q.any.push(row);if(s==null)q.hits.push(row);}return h;};
  const m=makeShot;makeShot=function(x,y,a,sp,d,o,...r){if(o?.friendly)q.shots++;return m.call(this,x,y,a,sp,d,o,...r);};
  const E=room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss&&!(e.radius>.45));q.e=E[0];q.f=E[1];q.rad=E[0].radius;
  const free=(x,y)=>{for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(blocked(x+i*.5,y+j*.5,.4,room))return false;return true;};
  const n=room.exploration.entry;q.at=null;for(let r=4;r<60&&!q.at;r++)for(let k=0;k<32&&!q.at;k++){const x=n.x+r*Math.cos(k*Math.PI/16),y=n.y+r*Math.sin(k*Math.PI/16);if(free(x,y))q.at={x,y};}q.line=clearLine;})()`);
 const at=run('window.__q.at'),RAD=run('window.__q.rad');ok('빈 바닥을 찾았다',!!at&&RAD>.2&&RAD<.4,{at,RAD});if(!at)return;
 const play=async o=>{const pos=(d,a)=>({x:at.x+Math.cos(a)*d,y:at.y+Math.sin(a)*d}),E=pos(o.d,o.a||0),F=o.f&&pos(o.f.d,(o.a||0)+(o.f.a||0));
  const pin=()=>run(`(()=>{const q=window.__q;q.e.x=${E.x};q.e.y=${E.y};${F?`q.f.x=${F.x};q.f.y=${F.y};`:''}for(const v of room.enemies){v.hp=v.maxHp=1e9;v.attack=null;v.cd=9;}})()`);
  run(`(()=>{const q=window.__q,{e,f,at}=q;clearLine=${o.wall?'()=>false':'q.line'};room.enemies=${F?'[e,f]':'[e]'};for(const v of room.enemies){v.speed=0;v.damage=0;v.attack=null;v.spawnState='active';v.graceUntil=0;v.hidden=false;v.radius=${RAD};}e.radius=${o.rad??RAD};
   player.hero='${o.hero}';player.egoSovereignR1046=${!!o.ego};player.personaHeroR1113=${!!o.persona};player.x=at.x;player.y=at.y;player.guard=false;player.moving=false;target=null;command=null;route=[];guide=false;auto=${!o.skill};keys.clear();projectiles.length=0;})()`);quiet();
  pin();for(let i=0;i<20;i++){run('player.attackCD=.3');await step(1/30);pin();}run('window.__q.cast=false;projectiles.length=0;window.__q.hits.length=window.__q.any.length=window.__q.shots=0;player.combo=0;player.attackCD='+(o.skill?9:0)+';');
  if(o.skill)run('window.__STORYWORLD_PROGRESSION_R62__.state(player).ranks.skillQR663=1');/* Q 를 배운 영웅 */
  let far=0;await step(o.sec||3,()=>{pin();far=Math.max(far,hyp(hero(),at));if(o.skill)run('player.attackCD=9;if(!window.__q.cast){player.specialCD=0;target=window.__q.e.id;special();window.__q.cast=player.specialCD>0;}');});
  const cnt=(k,w)=>run('window.__q.'+k).filter(h=>h[0]===w).length,r={swings:run('player.combo'),e:cnt('hits','e'),f:cnt('hits','f'),anyE:cnt('any','e'),anyF:cnt('any','f'),shots:run('window.__q.shots'),far:+far.toFixed(2),range:run('HEROES[player.hero].range')};run('clearLine=window.__q.line');return r;};
 for(const [ko,x] of [['네온',{hero:'neon'}],['라우렌',{hero:'lauren'}],['EGO',{hero:'hwando',ego:true}]]){if(only&&only!==ko)continue;let r;
  for(const [d,a] of [[1.2,0],[1.95,2.2],[REACH+RAD-.02,-1.9]]){r=await play({...x,d,a});ok(`${ko}: 무기가 몸에 닿는 ${d.toFixed(2)}칸 적은 제자리에서 친다`,r.swings>=4&&r.e>=r.swings-1&&r.far<.05,r);}
  for(const d of [REACH+RAD+.04,2.6,3.1,4.5]){r=await play({...x,d});ok(`${ko}: 무기가 안 닿는 ${d.toFixed(2)}칸 적은 치지 않는다`,r.swings===0&&r.anyE===0,r);}
  r=await play({...x,d:2.4,rad:.55});ok(ko+': 몸집 큰 적(반지름 .55)은 2.40칸에서도 닿는다',r.swings>=4&&r.e>=4,r);
  r=await play({...x,d:1.3,f:{d:2.7,a:.25},sec:8});ok(ko+': 가까운 적을 15번 넘게 치는 동안(연쇄 타 포함) 2.70칸 적은 한 번도 안 맞는다',r.swings>=12&&r.e>=r.swings&&r.anyF===0,r);
  ok(ko+': 기본 공격은 날아가는 탄을 하나도 내지 않는다',r.shots===0,r);
  r=await play({...x,d:1.3,f:{d:1.6,a:.35},sec:4});ok(ko+': 앞의 두 적은 함께 맞는다',r.e>=4&&r.f>=4,r);
  r=await play({...x,d:1.8,wall:true});ok(ko+': 벽 너머 적은 치지 않는다',r.swings===0&&r.anyE===0,r);
  r=await play({...x,d:3.4,skill:true,sec:2});ok(ko+': 기술 Q 는 예전처럼 3.4칸 적에게도 맞는다',r.anyE>0,r);
  r=await play({...x,d:6});ok(ko+': 닿는 적이 없을 때 사거리는 1.9칸',Math.abs(r.range-REACH)<1e-9,r.range);}
 let r=await play({hero:'lauren',persona:true,d:3.1});ok('회귀: 페르소나의 기본 공격 거리는 그대로(3.1칸 적을 친다)',r.swings>=3&&r.anyE>=3,r);
 r=await play({hero:'lauren',d:3.1});ok('페르소나 뒤에 라우렌으로 돌아오면 다시 근접',r.swings===0&&r.anyE===0,r);
 r=await play({hero:'hunter',d:3.1});ok('회귀: 헌터는 그대로 쏜다',r.swings>=3&&r.shots>=3,r);
 const T=run(`({n:__STORYWORLD_MELEE_REACH_R1815__.tower('neon'),l:__STORYWORLD_MELEE_REACH_R1815__.tower('lauren')})`);ok('회귀: 무한생존 배치 네온·라우렌은 예전 부채꼴 그대로(자리 고정)',Math.abs(T.n-NATIVE)<1e-9&&Math.abs(T.l-NATIVE)<1e-9,T);
}
async function lock(){
 let G=await openGame({cheat:false}),{run,step}=G;
 const place=id=>run(`(()=>{const p=${DEF}.pure,s=p.fresh('seoha');s.crystals=9999;s.owned['${id}']=true;const env={centre:{x:0,y:0},range:9},w={owned:{'${id}':true},main:'seoha'};const rep=p.fresh('seoha');rep.owned.neon=rep.owned['${id}']=true;rep.slots.push({hero:'neon',ox:3,oy:0,lv:1,rangeLv:0,radiusLv:0});
  return {buy:p.doBuy(p.fresh('seoha'),'${id}').why,place:${DEF}.placeHere('${id}').why!=='unknown'/* 게임 단추가 부르는 바로 그 길. 해금 뒤에는 '무한 생존이 아님(off)' 까지 간다 */,mp:p.mpPlace({slots:[]},w,'a','${id}',{x:3,y:0},env,1,[]).ok,rep:p.doReplace(rep,0,'${id}').ok,change:(()=>{const c=p.fresh('seoha');p.onHeroChange(c,'${id}');return c.main==='${id}';})(),order:p.order().includes('${id}')};})()`);
 const form=(id)=>run(`(()=>{player.hero='${id==='ego'?'hwando':'lauren'}';const A=${id==='ego'?EGO:PER},r=A.setForm(true);const on=A.formActive();A.setForm(false);return {r,on,unlocked:A.unlocked()};})()`);
 await step(3);
 for(const [id,ko] of [['ego','EGO'],['persona','페르소나']]){const f=form(id),p=place(id);
  ok(`새 게임(해금 전): ${ko} 로 바꿀 수 없다`,!f.r&&!f.on&&!f.unlocked,f);ok(`새 게임(해금 전): ${ko} 는 영웅 목록에 없고 영입·배치·교체·함께하기 배치·교대 모두 막힌다`,!p.order&&!p.place&&!p.mp&&!p.rep&&!p.change&&p.buy!==undefined,p);
  run(`player.hero='${id==='ego'?'hwando':'lauren'}';player.${id==='ego'?'egoSovereignR1046':'personaHeroR1113'}=true;0`);await step(1);ok(`해금 전: 표식을 억지로 켜도 ${ko} 는 곧 꺼진다`,!run(`(${id==='ego'?EGO:PER}).formActive()`));}
 // EGO 는 3D 만
 ok('EGO 모습은 처음부터 3D',run(LOOK+'.look()')==='3d',run(LOOK+'.look()'));run(LOOK+`.set('2d');0`);ok('2D 로 바꾸라고 해도 3D',run(LOOK+'.look()')==='3d');{const a=[];for(let i=0;i<2;i++){run(LOOK+'.toggle();0');a.push(run(LOOK+'.look()'));}ok('넘겨도 3D',a.every(v=>v==='3d'),a);}
 // 저마다 제 기준으로
 run(`${EGO}.unlock('qa');0`);{const e=place('ego'),p=place('persona'),f=form('ego');ok('EGO 를 해금하면 EGO 만 쓸 수 있다',e.order&&e.place&&e.mp&&e.rep&&e.change&&f.r&&f.on&&!p.order&&!p.place,{e,p,f});}
 run(`if(room)room.persona={completed:true,phase:'complete'};0`);await step(1);{const p=place('persona'),f=form('persona');ok('페르소나를 쓰러뜨리면 페르소나도 쓸 수 있다',p.order&&p.place&&p.mp&&p.rep&&p.change&&f.r&&f.on,{p,f});}
 ok('해금은 저장된다(이미 해금한 사람은 그대로)',run(`JSON.parse(localStorage.getItem('storyworld.r1046.ego')||'{}').on===true&&JSON.parse(localStorage.getItem('storyworld.r1113.personaHero')||'{}').on===true`));
 // 777
 G=await openGame({cheat:true});run=G.run;step=G.step;{const e=place('ego'),p=place('persona'),f=form('ego'),g=form('persona');ok('777 코드를 넣으면 둘 다 쓸 수 있다',[e,p].every(x=>x.order&&x.place&&x.mp&&x.rep&&x.change)&&f.on&&g.on,{e,p,f,g});}
}
(async()=>{const w=process.argv[2];if(w!=='lock')await melee(process.argv[3]);if(w!=='melee')await lock();console.log(`R3205 play: ${checks.filter(Boolean).length}/${checks.length} 통과`);process.exit(checks.length&&checks.every(Boolean)?0:1);})().catch(e=>{console.error(e);process.exit(1);});
