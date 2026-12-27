// R2680 일반 몹 행동 규칙 — 빌드된 진짜 게임(site)을 Node 안에서 직접 돌려 본다. 그림·GPU·손맛·사람 플레이 검증은 아니다.
//  사용자 2026-12-26: "일반몹 블링크등 순간이동 없애버려 … 근접몹은 근접공격하도록 … 일정범위내에서 영웅발견하면 알아서 먼저 공격 … 일정범위 벗어나면 그만 쫓아오고", "조형물이 적으로나타나 공격하는거 없애주셈".
//  쓰기: node r2680-play-check.cjs   ONLY=이름조각 으로 일부만, SEED 환경값, PART=1/2 처럼 지역을 나눠 나란히 돌리기
'use strict';
const {openGame,hyp}=require('../r1672/real-engine.cjs'),{ordinary,watch,who,norm,tame,acts,JUMP}=require('./census.cjs');
const ONLY=process.env.ONLY||'',rows=[];let bad=0;
const [PI,PN]=(process.env.PART||'1/1').split('/').map(Number),part=l=>l.filter((_,i)=>i%PN===PI-1),KINDS=PN>1?1:3;/* 나눠 돌리면 지역이 줄어 종류 수 기준도 준다 */
const ok=(n,p,d)=>{rows.push([n,!!p]);if(!p)bad++;console.log((p?'PASS ':'FAIL ')+n+(d===undefined?'':' '+JSON.stringify(d)));};
/* 그림을 보고 정한 역할 가운데 자주 나오는 것들(전체 표는 cpu 검사가 본다). 게임의 표를 묻지 않고 따로 적어 서로 견준다 */
const MELEE=new Set(['악마화 나무의 침식 근위','뿌리 추적자','보라검 추격천사','거미줄에 묶인 수호병','되살아난 방패동료','되살아난 수호기사','지옥문 파수악마','소환진 타락천사','소환진 순례악마','검은기둥 가고일 수호자','박제된 여우의 악마','숲 고블린','늪의 염소머리 악마','늪 뿌리 추적자','붉은 하이힐 칼날','분노의 사냥개','불길 속의 늑대','개와 늑대의 시간','강철 턱의 사이보그 개','전쟁기계사냥개','관리자 추적견','외계 침공군','규칙을 어기지 않는 마네킹','폭격기억 사이보그 사냥개']);
const RANGED=new Set(['검은기둥 주문사','검은기둥 화염술사','피리 고블린','수렁 주문사','얼굴 없는 학생','이름 없던 공포','검은 실의 외부 신호','공중을 가르는 립스틱 탄환','추녀의 한탄','불길 속의 용','육망성의 흑마술 실험체','흑마법사의 저주창','전쟁기억 정찰드론']);
(async()=>{const G=await openGame({seed:+process.env.SEED||11}),{run,step,hero,warp,free}=G;await G.settle();await tame(G);
 const want=n=>!ONLY||n.includes(ONLY),foes=()=>run('room.enemies').filter(ordinary),room=()=>run('room');
 const sees=(a,b)=>run(`clearLine({x:${a.x},y:${a.y}},{x:${b.x},y:${b.y}},room)`);
 /* 몹 무리에서 d칸 떨어지고 그 몹이 보이는(또는 안 보이는) 자리. 다른 몹이 더 가까우면 안 된다 */
 const spot=(e,d,see=true,L=foes())=>{for(let k=0;k<48;k++){const a=k*Math.PI/24,p={x:e.x+Math.cos(a)*d,y:e.y+Math.sin(a)*d};if(!free(p.x,p.y,.35)||sees(p,e)!==see)continue;const n=Math.min(...L.map(o=>hyp(o,p)));if(n<d-.35)continue;return p;}return null;};
 const far=()=>{const c=run('room.exploration.floorCells'),L=foes();let b=null,m=0;for(const q of c){const p={x:q[0]+.5,y:q[1]+.5},n=Math.min(...L.map(e=>hyp(e,p)));if(n>m&&free(p.x,p.y,.4)){m=n;b=p;}}return[b,m];};
 const enter=async(z,m='STORY')=>{run('room.engaged=false');G.h.context.__z=z;if(m==='SAMONG'){await run('__STORYWORLD_SAMONG_R103__.goZone(__z)');await step(4);}else{await G.go(z);await step(2.2);}};
 const busy=(e,now,sh)=>acts(e,now,sh).length>0;

 // ① 순간이동 없음 · ② 근접 몹은 근접만, 원거리 몹은 쏜다
 if(want('blink')){const tele={},shots={},hits={},rangedShots={};
  for(const [z,m] of part([['dist00'],['dist02'],['dist06'],['ep1b03'],['ep1b08'],['u201'],['sz115-S01-4','SAMONG'],['sz115-S06-3','SAMONG']])){await enter(z,m);const kinds=new Map();for(const e of foes()){const k=norm(e.name);if(!kinds.has(k))kinds.set(k,e);}
   for(const [,c] of [...kinds].slice(0,5)){if(!(c.hp>0))continue;await warp(c.x+2.4,c.y+.3);const seen=new Map();
    await step(7,i=>{const now=run('time'),sh=new Set(run('projectiles').filter(s=>!s.__c&&(s.__c=1)).map(s=>s.owner)),t=Math.floor(i/30)%4;G.h.context.__k=t===1?'ArrowRight':'ArrowLeft';if(i%30===0){run("keys.delete('ArrowRight');keys.delete('ArrowLeft')");if(t%2)run('keys.add(__k)');}
     for(const e of foes()){watch(e);if(e.hp<e.maxHp)e.hp=e.maxHp;const W=e.__w,d=Math.hypot(e.x-W.fx,e.y-W.fy);if(d>JUMP&&W.by&&i>2){const k=z+' '+who(W.by);tele[k]=(tele[k]||0)+1;}W.fx=e.x;W.fy=e.y;W.by=null;
      const a=acts(e,now,sh),was=seen.get(e)||[],n=norm(e.name);for(const q of a)if(!was.includes(q)){if(MELEE.has(n)){if(q==='melee')hits[n]=(hits[n]||0)+1;else if(q==='ranged'||q==='shot'||/throw|cast|shot/.test(q)){const k=n+' '+q;shots[k]=(shots[k]||0)+1;}}else if(RANGED.has(n)&&q!=='melee'&&!q.startsWith('r61'))rangedShots[n]=(rangedShots[n]||0)+1;}seen.set(e,a);}});
    run("keys.delete('ArrowRight');keys.delete('ArrowLeft')");}}
  ok('일반 몹이 한 장면에 껑충 옮겨지지 않는다',!Object.keys(tele).length,tele);
  ok('근접 몹은 쏘지 않는다',!Object.keys(shots).length,shots);ok('근접 몹은 근접 공격을 한다',Object.keys(hits).length>=KINDS,hits);ok('원거리 몹은 그대로 쏜다',Object.keys(rangedShots).length>=KINDS,rangedShots);}

 // ③ 발견하면 먼저 공격 · ④ 멀거나 벽 너머면 가만히 · ⑤ 벗어나면 그만 쫓고 제자리로
 if(want('sight')){G.h.context.__hk=0;/* 영웅이 저절로 쏘는 기술(10칸 넘게 닿는다)이 몹을 깨우지 않게 피해를 0으로 */for(const z of part(['dist00','dist03','ep1b01','ep1b09','kair01','u203','cult01','last302'])){await enter(z);const L=foes().filter(e=>e.speed>0&&!/kair-academy-wave/.test(e.id)/* 카이르 입구를 막아서는 물결은 예외 */),en=run('room.exploration.entry');
  const pick=(d,see)=>{for(const e of L.slice().sort((a,b)=>hyp(a,en)-hyp(b,en))){const p=spot(e,d,see,L);if(p)return[e,p];}return[];};
  const post=new Map(L.map(e=>[e,{x:e.x,y:e.y}]));
  {const [e,p]=pick(10);if(e){const was=new Map(L.map(o=>[o,[o.hp,hyp(o,p)<=13&&acts(o,run('time'),new Set()).length]]));/* 영웅의 자동 기술에 맞은 적은 나서는 것이 맞으므로 빼고 본다 */await warp(p.x,p.y);let act=0;await step(4,()=>{const now=run('time');for(const o of L)if(o.hp>0&&o.hp>=was.get(o)[0]&&hyp(o,hero())<=13&&(acts(o,now,new Set()).length||hyp(o,hero())<6))act++;});ok(z+' 10칸 밖에서는 덤비지 않는다',act===0,act);}}
  {const [e,p]=pick(5.6);if(!e){ok(z+' 5.6칸 자리를 찾음',false);continue;}await warp(p.x,p.y);const d0=Math.min(...L.map(o=>hyp(o,hero())));let first=null,near=null,t0=run('time');const did=new Set();const at={...hero()};await step(9,()=>{run(`player.x=${at.x};player.y=${at.y};player.nav=[]`);const now=run('time'),sh=new Set(run('projectiles').map(s=>s.owner));for(const o of L){if(!(o.hp>0))continue;if(near===null&&hyp(o,at)<d0-.6)near=+(now-t0).toFixed(1);if(busy(o,now,sh))did.add(o);if(first===null&&did.has(o))first=+(now-t0).toFixed(1);}});
   ok(z+' 5.6칸에서 보이면 2.1초 안에 다가오거나 쏘고 9초 안에 먼저 친다',Math.min(near??99,first??99)<=2.1&&first!==null,{near,first,d0:+d0.toFixed(1)});
   const mad=L.filter(o=>o.hp>0&&(did.has(o)||hyp(o,at)<8&&Math.min(hyp(o,post.get(o)),hyp(o,{x:o.homeX,y:o.homeY}))>1));const [q,m]=far();if(q&&m>=15){await warp(q.x,q.y);let after=0;await step(3);await step(14,()=>{const now=run('time');for(const o of mad)if(acts(o,now,new Set()).length)after++;});const h=hero(),chase=mad.filter(o=>o.hp>0&&hyp(o,h)<9).length,home=mad.filter(o=>o.hp>0&&Math.min(hyp(o,post.get(o)),hyp(o,{x:o.homeX,y:o.homeY}))<2.2).length;
    ok(z+' '+m.toFixed(0)+'칸 벗어나면 그만 쫓고 제자리로 돌아간다',mad.length&&!chase&&after===0&&home>=mad.length*.75,{붙었던:mad.length,쫓음:chase,공격:after,제자리:home});}}
  {const M=foes();let e=null,p=null;for(const o of M){if(o.moving)continue;p=spot(o,5,false,M);if(p){e=o;break;}}if(e){run('room.enemies').forEach(o=>{o.__h=o.hp;});await warp(p.x,p.y);let act=0;await step(1.2,()=>{const now=run('time');if(acts(e,now,new Set()).length)act++;});ok(z+' 벽 너머에서는 바로 덤비지 않는다',act===0,act);}}}G.h.context.__hk=1e-6;}

 // ⑥ 멀리서 맞으면 곧장 쫓는다(경계: 8칸)
 if(want('hit')){await enter('dist00');const L=foes().filter(e=>e.speed>0);let e=null,p=null;for(const o of L){p=spot(o,8.6,true,L);if(p){e=o;break;}}if(e){await warp(p.x,p.y);await step(.4);const d0=hyp(e,hero());e.hp-=e.maxHp*.05;await step(3);ok('멀리서 맞은 적은 3초 안에 다가온다',hyp(e,hero())<d0-1.2,{전:+d0.toFixed(1),뒤:+hyp(e,hero()).toFixed(1)});}else ok('8.6칸 자리를 찾음',false);}

 // ⑦ 조형물은 적으로 나오거나 공격하지 않는다
 if(want('thing')){const zones=part([...run('Object.values(regionById).filter(r=>!r.safe).map(r=>r.id)')]),tower=[],seven={};let mid=null,turret=[];
  for(const z of zones){try{run('room.engaged=false');await G.go(z);}catch(_){continue;}if(run('room.id')!==z)continue;await step(1.6);for(const e of run('room.enemies')){if(e.boss)continue;if(e.r170Tower||e.r446Pillar!=null)tower.push(z+':'+e.name);else if(e.r75Tower&&!e.midboss)turret.push(z);}
   if(z==='dist05')Object.assign(seven,{기둥그림:run('room.props').filter(p=>/dist03-pillar/.test(p.path||'')&&!p.r303Hide).length+(run('window.__STORYWORLD_STORY_SET_R1740__')?.rowsOf?.(run('room'))?.rows||[]).filter(q=>/vg_pil/.test(q.r1740)&&q.visible).length/* 실제로 그려지는 것만: 새 맵 꾸밈(R1740)이 제 기둥 일곱을 세우면 옛 그림은 숨는다 */,몹:foes().length});if(z==='dist06')mid=run('room.enemies').filter(e=>e.midboss).map(e=>[e.name,e.speed>0,!!e.stationary]);if(z==='u204')ok('u204 문 앞 물건이 쏘지 않는다',!run('room.props').some(p=>p.r170Sentry));}
  ok('이야기 지역에 조형물 적이 없다',!tower.length,[...new Set(tower)]);ok('제자리에 박힌 일반 몹이 없다',!turret.length,turret.length);
  if(zones.includes('dist05'))ok('일곱 기둥은 배경으로 남는다',seven.기둥그림===7,seven);if(zones.includes('dist06'))ok('추락 맵 중간보스는 걸어 다니는 악마다',mid&&mid.length===1&&!/기둥/.test(mid[0][0])&&mid[0][1]&&!mid[0][2],mid);
  for(const z of part(['sz115-S01-4','sz115-S02-4','sz115-S06-3'])){await enter(z,'SAMONG');let cast=0;const T=run('room.enemies').filter(e=>e.r170Tower);for(const e of T){await warp(e.x+2,e.y);await step(9);cast+=e.r170Tower.casts+(e.r170Tower.summoned||0);}ok(z+' 조각은 공격·소환하지 않는다',cast===0,{조각:T.length,cast});}
  if(PI===1){await G.go('dist06');await step(1);const b=run("room.enemies.find(e=>e.boss&&/발록/.test(e.name))");if(b){b.spawnState='active';await warp(b.x+3,b.y);await step(.5);b.hp=0;const circle=()=>run('room.enemies').find(e=>e.r251Circle),scene=()=>run('window.__STORYWORLD_BOSS_SCENES_R2951__?.ending?.()===true');await step(1);let late=false;for(let i=0;i<48&&scene();i++){if(circle())late=true;await step(.25);}/* 처치 장면(R2951)이 도는 동안에는 소환진이 서지 않고, 끝나면 선다(R2952) */ok('처치 장면이 12초 안에 끝나고 그 전에는 소환진이 끼어들지 않는다',!late&&!scene());await step(1);const c=circle();if(c){await warp(c.x+2,c.y);await step(9);ok('발록의 소환진은 남지만 공격하지 않는다',c.r251Circle.casts===0&&c.hp>0,c.r251Circle.casts);}else ok('발록의 소환진이 남는다',false);}}}

 // ⑦-2 조형물 적 대신 선 몹도 이어하기를 견딘다: 체력·자리 그대로, 쓰러뜨렸으면 그대로 없음, 이 규칙 전의 저장에는 새로 생기지 않음
 if(want('save')){const {createHarness}=require('../harness.cjs'),h=createHarness({timeoutMs:60000}),J=v=>JSON.stringify(v),copy=v=>JSON.parse(J(v)),near=(a,b)=>Math.abs(a-b)<=Math.max(1e-6,Math.abs(b)*1e-9);
  const SKIP='for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);auto=false;settings.autoSkill=false;player.invincible=999;',tick=n=>h.run(`for(let i=0;i<${n};i++)tick(1/30)`);
  const enter2=async z=>{h.run('room.engaged=false');await h.run(`__STORYWORLD_CHEAT777__.go('${z}','STORY')`);if(h.run('__STORYWORLD_PROGRESSION_R71__.difficultyState().open')){h.run("__STORYWORLD_PROGRESSION_R71__.selectDifficulty('normal')");await h.run('__STORYWORLD_PROGRESSION_R71__.confirmDifficulty()');}h.run(SKIP);if(h.run('zone')!==z)throw Error('못 들어감 '+z);};
  const FILL='/^r(1206|2680):fill:/.test(e.id)',fills=()=>copy(h.run("room.enemies.filter(e=>"+FILL+"&&e.hp>0).map(e=>({id:e.id,nativeId:e.nativeId,name:e.name,x:e.x,y:e.y,hp:e.hp,maxHp:e.maxHp})).sort((a,b)=>a.id<b.id?-1:1)")),live=()=>h.run('room.enemies.filter(e=>e.hp>0).length'),save=()=>copy(h.run('serializeSave()'));
  const same=(a,b,k)=>a.length===b.length&&a.every((v,i)=>k.every(q=>typeof v[q]==='number'?near(v[q],b[i][q]):v[q]===b[i][q])),back=async raw=>{h.context.raw2680=copy(raw);if(await h.run('restoreSave(raw2680)')===false)throw Error('이어하기 실패');h.run(SKIP);};
  await h.boot();await h.run("newGame('hwando')");h.run(SKIP);await h.run("__STORYWORLD_CHEAT777__.activate('777')");
  for(const [z,N] of [['dist01',2],['dist02',2],['dist05',6]]){/* 추락 맵은 배경이 된 기둥 자리에 넷이 더 선다(R2681) */await enter2(z);await tick(20);const a=fills();ok(z+' 대신 선 몹이 '+N+'명 있다',a.length===N,a.map(e=>e.name));
   const mate=copy(h.run("(()=>{const M={};for(const f of room.enemies.filter(e=>"+FILL+"))M[f.nativeId]=Math.max(...room.enemies.filter(e=>!("+FILL+")&&e.nativeId===f.nativeId&&!e.wardChampionR81&&!e.squadLeaderR373&&!e.boss&&!e.midboss).map(e=>e.maxHp));return M;})()"));ok(z+' 대신 선 몹의 최대 체력은 같은 종류와 같다',a.every(e=>near(e.maxHp,mate[e.nativeId])),{몹:a.map(e=>Math.round(e.maxHp)),같은종류:mate});
   h.run("room.enemies.filter(e=>"+FILL+").forEach((e,i)=>{e.hp=e.maxHp*(i?.41:.73);});room.enemies.find(e=>e.hp>0&&!e.boss&&!e.midboss&&!("+FILL+")&&!e.wardChampionR81).hp*=.6;");const was=fills(),n=live(),raw=save(),K=['id','name','hp','maxHp'];
   await back(raw);ok(z+' 이어하면 이름·체력·자리가 그대로다',same(fills(),was,[...K,'x','y'])&&live()===n,{was,now:fills(),n,live:live()});
   await enter2('dist00');await enter2(z);await tick(4);ok(z+' 이어한 뒤 다른 지역에 다녀와도 체력이 그대로다',same(fills(),was,K),{was:was.map(e=>[e.name,e.hp]),now:fills().map(e=>[e.name,e.hp])});
   await back(raw);await enter2('dist00');const other=save();await back(other);await enter2(z);await tick(4);ok(z+' 다른 지역에서 이어한 뒤 돌아와도 체력이 그대로다',same(fills(),was,K),{was:was.map(e=>[e.name,e.hp]),now:fills().map(e=>[e.name,e.hp])});
   await back(raw);h.run("(()=>{const e=room.enemies.filter(e=>"+FILL+").pop();e.hp=0;killEnemy(e);})()");await tick(40);const one=fills(),raw2=save();await back(raw2);await tick(30);ok(z+' 쓰러뜨린 몹은 이어해도 다시 서지 않는다',one.length===N-1&&same(fills(),one,['id','name']),{one:one.map(e=>e.id),now:fills().map(e=>e.id)});
   /* 이 규칙 전의 저장: 채운 몹의 줄이 하나도 없다 */const old=JSON.parse(J(raw),(k,v)=>Array.isArray(v)?v.filter(e=>!/^r(1206|2680):fill:/.test(String(e?.id||e||''))):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([q])=>!/^r(1206|2680):fill:/.test(q))):v);
   await back(old);await tick(45);ok(z+' 옛 저장에는 몹이 새로 생기지 않는다',fills().length===0&&live()===n-N,{fills:fills().length,live:live(),n});}
  /* 결전의 날 발록: 저장한 뒤 게임을 새로 켜고 이어해도 그대로 있어야 한다 */await enter2('ep1a09b');await tick(20);const bal="room.enemies.filter(e=>e.boss).map(e=>[e.id,Math.round(e.hp),Math.round(e.maxHp)])";h.run("room.enemies.find(e=>e.boss).hp*=.6");const b9=copy(h.run(bal)),raw9=save(),f=createHarness({timeoutMs:60000});await f.boot();f.context.raw2680=copy(raw9);await f.run('restoreSave(raw2680)');f.run(SKIP);await f.run('for(let i=0;i<30;i++)tick(1/30)');const n9=copy(f.run(bal));ok('ep1a09b 새로 켠 게임에서 이어해도 발록이 그 체력으로 있다',b9.length===1&&J(n9)===J(b9),{저장:b9,이어함:n9});
  /* 결전의 날 발록은 추락 맵 발록과 그림 정보를 함께 쓴다: 새 몸 그림을 다 읽은 뒤에도 '방금 그린 몸' 기록이 실제로 그린 그림이어야 한다(예전에는 비어 옛 몸이 남음) */
  const body=await h.run("(async()=>{const P=__STORYWORLD_BOSS_KEYPOSES_R104__.framesFor('dist06-boss');await ensureImages(P.map(f=>f.path));for(const f of P){const im=imageCache.get(f.path).image;im.width=im.naturalWidth=f.assetFrame.sourceRect[2];im.height=im.naturalHeight=f.assetFrame.sourceRect[3];}const e=room.enemies.find(e=>e.boss);W=1280;H=800;zoom=1;e.spawnState='active';e.visible=true;e.disabled=false;e.hp=e.maxHp;player.x=e.x+1.2;player.y=e.y;cam.x=e.x;cam.y=e.y;const out=[];for(const attack of [false,true]){const s={...e.combatProfile.attackShape};e.attack=attack?{id:'r2681',angle:.5,elapsed:s.windup+s.active*.3,shape154:s,origin154:{x:e.x,y:e.y},committed:true}:null;delete e.rc146BodyFrame;delete e.rc146BodyOptions;e.rc146BodySprite='옛 그림';drawEnemy(e);const f=e.rc146BodyFrame;out.push([e.rc146BodySprite,f?.path,f?.assetFrame?.sourceRect?.slice(2).join('x'),typeof e.rc146BodyOptions?.flip]);}e.attack=null;return out;})()");
  ok('ep1a09b 발록을 그리면 새 몸 그림이 기록된다(서 있을 때·칠 때)',body.length===2&&body[0][0]!==body[1][0]&&body.every(b=>/^assets\/r104\/bosses\/dist06-boss-p\d\.webp$/.test(b[0])&&b[0]===b[1]&&b[2]==='508x501'&&b[3]==='boolean'),copy(body));
  const errs=h.run('errors');ok('이어하기에서 엔진 오류가 없다',!errs.length,errs.slice(0,3));}

 // ⑧ 예외: 무한생존은 멀리서도 몰려온다 · 보스는 그대로 쫓는다
 if(want('surv')){const s=await openGame({seed:7,cheat:false,journey:false}),S=s.run;let done=false,err=null;Promise.resolve(S("__STORYWORLD_SURVIVAL_R600__.start('hwando','normal')")).then(()=>{done=true;},e=>{done=true;err=e;});for(let i=0;i<6000&&!done;i++){s.pump(.05);await s.rest();}if(err)throw err;
  /* 레벨 고르기 창이 시간을 멈추지 않게, 영웅과 본진 수정이 먼저 죽이지 않게(준비물만) */S('{const t=tick;tick=function(){if(modal)modal=false;return t.apply(this,arguments);};hitEnemy=()=>false;}');
  const live=async(sec,dt=1/30)=>{for(let i=0;i<sec/dt;i++){S(`tick(${dt})`);s.pump(dt);s.skip();if(i%5===4)await s.rest();}},L=()=>S('room.enemies').filter(e=>ordinary(e)&&e.hp>0&&e.spawnState==='active');
  for(let i=0;i<60&&L().filter(e=>hyp(e,S('player'))>14).length<8;i++)await live(1);const f=L().filter(e=>hyp(e,S('player'))>14).slice(0,20),was=f.map(e=>({x:e.x,y:e.y}));await live(3);const moved=f.filter((e,i)=>hyp(e,was[i])>.8).length;ok('무한생존 적은 14칸 밖에서도 몰려온다',f.length>=8&&moved>=f.length*.7,{멀리:f.length,움직임:moved});}
 console.log(`R2680 play ${rows.length-bad}/${rows.length}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
