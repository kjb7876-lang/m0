// R2861 불려 온 보스(기억사수의 귀환 전우 일곱, 윤서하의 아르벨리아)를 이미 있는 새 3D 보스 몸으로 — CPU 검사(Node, GPU·브라우저 없음)
//  node r96/qa/r2860/r2860-guest-check.cjs   (먼저 python3 scripts/build-r96.py)
//  손님은 방의 적 목록에 없고, 그 보스의 지역이 아닌 곳(무한생존 포함)에 서며, 제 몸을 따로 가진다. 진짜 보스의 몸·자리는 건드리지 않는다.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{stage,ROOT}=require('../r1590/stage.cjs');
const R=path.join(ROOT,'r96'),rd=(...p)=>fs.readFileSync(path.join(R,...p),'utf8');
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,K='warmanager',G=K+'~g',NAME='제4단계 전쟁관리자',PATH='assets/r1395/023-stage4-war-manager/walk_down.webp',tick=()=>new Promise(r=>setImmediate(r));
const place=o=>({id:'ep1a04',layer:'STORY',enemies:[],...o}),ally=o=>({id:'r953:1:u201-mid',name:NAME,x:3,y:2,hp:500,maxHp:500,boss:false,midboss:true,r953Ally:true,state:'idle',moving:false,flash:0,...o});
const start=o=>stage({kid:K,storage:ON,...o,room:place(o?.room)}),api=S=>S.api,left=S=>S.r.commands.drawn.map(q=>String(q.key)).filter(k=>k.startsWith('body:')&&k!=='body:other').map(k=>k.slice(5));
/** 한 장면: list 의 몸 그림을 넣고 손님은 게임처럼 그리기 직전에 부른다 */
const shot=async(S,list,{foe=null,tall=0,zone='u201',name=NAME,quiet=false,m=1,each}={})=>{let q=[],r=[];for(let i=0;i<m;i++){S.W.time+=dt;S.pump();r=quiet?[]:list.filter(e=>e.r953Ally||e.guest).map(e=>api(S).invite?.(e,{zone,name,foe,tall}));const c=list.flatMap(e=>S.cmds(e,{path:PATH}).filter(k=>String(k.key).startsWith('body:')&&String(k.key)!=='body:other'||String(k.key).startsWith('r448')));S.r.render({time:S.W.time,commands:c});S.frame++;q=left(S);each?.(q,i,r);await tick();}return {left:q,ret:r};};
const until=async(S,list,o,f,max=200)=>{for(let i=0;i<max;i++){const q=await shot(S,list,o);if(f(q))return i;}return -1;};
const cards=S=>S.r.scene.children.filter(o=>o.name==='r1590-boss3d-card'&&o.visible).length,L=(S,k)=>api(S).live(k);
(async()=>{
 // ① 다른 지역에서 불러도 3D 로 선다. 받는 동안은 2D 그대로
 {const S=await start(),a=ally();ok(typeof api(S).invite==='function'&&typeof api(S).prepare==='function','손님 손잡이 invite·prepare');
  let first=null;const i=await until(S,[a],{},q=>{first??=q;return !q.left.length;});ok(first.left.join()===a.id&&first.ret[0]===false,'받는 동안은 2D 그대로(false)',first);ok(i>0,'받은 뒤에는 2D 몸이 사라지고 3D 로',i);
  await shot(S,[a],{m:10});const g=L(S,G);ok(g?.state==='ready'&&g.quad?.visible&&g.eid===a.id&&cards(S)===1,'손님 몸 한 장이 보임',cards(S));ok(g?.x===3&&g?.y===2,'부른 자리에 섬',[g?.x,g?.y]);ok(!L(S,K)?.quad?.visible,'본체 자리는 비어 있음');
  ok(api(S).shows(a)===true&&api(S).takes(a)===true,'다른 덧씌우기에게 3D 가 그린다고 알림');
  // ② 소환한 쪽의 적을 본다: 영웅(4,4)이 아니라 foe
  const f={x:3,y:-5,hp:9};await shot(S,[a],{foe:f,m:90});ok(Math.abs(Math.abs(g?.yaw??0)-Math.PI)<.25,'영웅이 아니라 싸우는 적을 바라봄',g?.yaw);
  // ③ 공격 알림: 멀면 시전, 가까우면 휘두르기. 끝난 알림은 남지 않는다
  const t=S.W.time;a.r2860Act={start:t,releaseAt:t+.55,endAt:t+1.3,angle:-Math.PI/2,melee:false};await shot(S,[a],{foe:f,m:6});ok(g?.act?.clip==='cast'&&Math.abs(g.act.W-.55)<1e-6,'시전 동작을 예고 시간에 맞춤',g?.act&&[g.act.clip,g.act.W]);
  await shot(S,[a],{foe:f,m:400});ok(g&&!g.act&&/idle|turn/.test(g.pose),'끝나면 서 있는 동작으로',g?.pose);
  {const u=S.W.time;a.r2860Act={start:u,releaseAt:u+.55,endAt:u+1.3,angle:-Math.PI/2,melee:true};await shot(S,[a],{foe:f,m:6});ok(/^atk/.test(g?.act?.clip||''),'가까우면 휘두른다',g?.act?.clip);a.r2860Act=null;await shot(S,[a],{foe:f,m:300});}
  // ④ 걷는다
  for(let i=0;i<30;i++){a.moving=true;a.state='move';a.x+=.03;await shot(S,[a],{foe:f});}ok(g?.pose==='walk','움직이면 걷는다',g?.pose);a.moving=false;a.state='idle';await shot(S,[a],{foe:f,m:40});
  // ⑤ 안 부르면 그 장면에 바로 사라지고, 다시 부르면 새로 섬
  const gone=await shot(S,[],{quiet:true,m:4});ok(cards(S)===0,'돌아가면 바로 사라짐',cards(S));const b=ally({id:'r953:2:u201-mid',x:-2,y:1});const j=await until(S,[b],{},q=>!q.left.length,20);ok(j>=0&&j<4&&L(S,G)?.eid===b.id,'두 번째는 기다리지 않고 바로 3D',j);ok(S.log.fetch===1,'모델은 한 번만 받음',S.log.fetch);ok(!api(S).inspect().lastError,'오류 없음',api(S).inspect().lastError);}
 // 옛 3D(R1322)가 있는 보스: 손님이 서 있는 동안만 쉬게 한다
 {const S=await stage({kid:'gateframe',storage:ON,room:place(),old3d:true,master:false}),a=ally({id:'r953:3:u203-mid',name:'기억의 문 수호 프레임'}),o={zone:'u203',name:'기억의 문 수호 프레임'},use=()=>S.W.__STORYWORLD_MOB_DIM_R1385__.use('r1322','gateFrame',0);await shot(S,[],{quiet:true,m:2});ok(use()===true,'손님이 없으면 옛 3D 규칙 그대로');await shot(S,[a],{...o,m:2});ok(use()===false,'손님이 오면 옛 3D 는 쉰다');await shot(S,[],{quiet:true,m:5});ok(use()===true,'돌아가면 다시 옛 규칙');}
 // ⑥ 무한생존(이야기 지역이 아님)에서도
 {const S=await start({room:{id:'survival-1',survivalR600:{}}}),a=ally();let blank=0;const i=await until(S,[a],{},q=>{if(!q.left.length&&!cards(S))blank++;return cards(S)===1;});ok(i>0,'무한생존에서도 3D',i);ok(blank===0,'2D 에서 3D 로 넘어갈 때 사라지는 장면이 없음',blank);
  // 방의 진짜 적은 손님이 있어도 옛 규칙 그대로
  const e=S.boss({id:'x1',name:NAME,boss:false});const q=await shot(S,[a,e],{m:20});ok(q.left.join()==='x1','무한생존의 다른 적은 손님 때문에 바뀌지 않음',q.left);}
 // ⑦ 그 보스의 지역에서 진짜와 손님이 함께: 저마다 제 몸, 손님이 먼저 그려져도 진짜는 한 장면도 2D 가 아니다
 {const S=await stage({kid:K,storage:ON,room:{id:'u201',layer:'STORY',enemies:[]}}),e=S.boss({id:'b1',name:NAME}),a=ally();await until(S,[e],{},q=>!q.left.length);let lost=0;const q=await shot(S,[a,e],{m:60,each:l=>{if(l.includes('b1'))lost++;}});
  ok(lost===0&&!q.left.length&&cards(S)===2,'진짜와 손님이 저마다 3D',[lost,q.left,cards(S)]);ok(L(S,K).eid==='b1'&&L(S,G)?.eid===a.id&&L(S,K).mesh.geometry===L(S,G)?.mesh.geometry,'몸은 둘, 모양은 나눠 씀');
  ok(!L(S,K).foe,'진짜 보스의 눈길은 그대로 영웅');S.kill(e);await shot(S,[a],{m:30});ok(L(S,K).pose==='death'&&L(S,G)?.pose!=='death'&&L(S,G)?.quad?.visible,'진짜가 쓰러져도 손님은 서 있음');
  // 지역을 떠나 본체 모델을 내려놓을 때 손님 몸이 먼저 치워지고 그림은 한 번만 돌려준다
  let map=0;L(S,K).mat.map.addEventListener('dispose',()=>map++);S.W.room={id:'dist05',layer:'STORY',enemies:[]};await shot(S,[],{quiet:true,m:3});S.W.time+=1e4;await shot(S,[],{quiet:true,m:3});ok(!L(S,K)&&!L(S,G)&&map===1,'떠난 뒤 오래 안 부르면 한 번만 치움',map);}
 // ⑧ 미리 받기: 부르기 전에 받아 두면 첫 장면부터 3D(2D 로 번쩍이지 않음), 오래 안 쓰면 내려놓는다
 {const S=await start(),a=ally();for(let i=0;i<120&&L(S,K)?.state!=='ready';i++){api(S).prepare?.(NAME,'u201');await shot(S,[],{quiet:true});}ok(L(S,K)?.state==='ready','prepare 만으로 받음');let seen=0;await shot(S,[a],{m:20,each:l=>{if(l.length)seen++;}});ok(seen===0&&cards(S)===1,'첫 장면부터 2D 가 비치지 않음',seen);
  await shot(S,[],{quiet:true,m:3});S.W.time+=1e4;await shot(S,[],{quiet:true,m:3});ok(!L(S,K),'오래 안 쓰면 내려놓음');}
 // ⑨ 기준 키를 직접 주면(아르벨리아: 엔진 적이 아니라 그림 한 장) 그 키로 선다
 {const S=await stage({kid:'arbelia',storage:ON,room:place()}),a={id:'r949:arbelia',guest:true,name:'아르벨리아',x:1,y:1,hp:1,maxHp:1,state:'idle',flash:0};const o={zone:'kair02',name:'아르벨리아를 묶은 변조 명령',tall:180};const i=await until(S,[a],o,q=>!q.left.length);await shot(S,[a],{...o,m:60});const g=L(S,'arbelia~g');ok(i>0&&g?.quad?.visible,'아르벨리아도 3D',i);ok(Math.abs((g?.target??0)-180/(S.r.projection.tile*Math.sqrt(1.5)))<1e-6,'준 키를 따름',g?.target);}
 // ⑩ 2D 를 고른 사람, 느린 기기, 표에 없는 이름은 2D 그대로이고 받지도 않는다
 for(const [m,o,q] of [['2D 를 고름',{storage:{'storyworld.r1396.mob3d':'off'}},{}],['느린 기기',{storage:{},tier:1},{}],['표에 없는 이름',{},{name:'없는 보스'}],['지역이 다름',{},{zone:'u206'}]]){const S=await start(o),a=ally(),r=await shot(S,[a],{...q,m:40});ok(api(S).invite&&r.ret[0]===false&&r.left.join()===a.id&&S.log.fetch===0,m+'이면 2D 그대로',[r.ret[0],r.left,S.log.fetch]);}
 // ⑪ 이상한 값에도 멈추지 않는다
 {const S=await start();let e9=null;try{for(const [a,b] of [[null,null],[{},{}],[{id:'q'},null],[ally({x:NaN}),{zone:'u201',name:NAME,foe:{x:NaN,y:0},tall:NaN}]])api(S).invite(a,b);api(S).prepare(null,null);await shot(S,[],{quiet:true,m:5});}catch(e){e9=e.message;}ok(e9===null,'빈 값·깨진 값에도 멈추지 않음',e9);ok(api(S).inspect().loaded.every(k=>!k.includes('~')),"단추의 '불러오는 중' 셈에 손님을 넣지 않음");}

 // ---- 기억사수: 부를 셋을 미리 골라 받게 하고, 그릴 때 손님으로 부른다(진짜 모듈 + r953 검사의 가짜 엔진) ----
 {const txt=rd('qa/r953/r953-cpu-check.cjs'),a0=txt.indexOf('const BOSS=['),a1=txt.indexOf('\nlet E;');const F='gunner-veil-r953.js',src=rd('client-source',F),gsrc=rd('client-source','gunner-arms-r561.js');
  const {engine,foe}=new Function('vm','src','gsrc','F','G',txt.slice(a0,a1)+'\nreturn {engine,foe};')(vm,src,gsrc,F,'gunner-arms-r561.js');
  const wire=(o,ready=true)=>{const E=engine({rand:()=>.93,...o}),log={prep:[],inv:[]};E.g.window.__STORYWORLD_BOSS3D_R1590__={prepare:(name,zone)=>{log.prep.push(zone+'|'+name);return true;},invite:(e,q)=>{log.inv.push({id:e.id,name:q.name,zone:q.zone,foe:q.foe,act:e.r2860Act&&{...e.r2860Act},t:E.g.time});return ready;}};return [E,log];};
  const [E,log]=wire({enemies:[foe('a',13,10),foe('b',14,11)]});E.swing();E.run(10.3);const want=new Set(log.prep);ok(want.size===E.api.config.summon.count,'첫 공격 때 다음에 부를 보스를 미리 받게 함',[...want]);
  E.api.force('summon');E.swing();E.run(10.5);const got=new Set(E.api.inspect().allies.map(v=>v.name));ok(got.size===want.size&&[...want].every(w=>got.has(w.split('|')[1].replace(/^기계화 /,''))),'미리 받은 그 보스들이 나옴',[...got]);
  ok(log.inv.length>0&&log.inv.every(v=>v.foe&&/^(a|b)$/.test(v.foe.id)&&got.has(v.name.replace(/^기계화 /,''))&&/^u20[1-6]$/.test(v.zone)),'그릴 때마다 이름·지역·싸우는 적을 알려 줌');
  E.run(13);const acts=log.inv.filter(v=>v.act);ok(acts.length>0&&acts.every(v=>v.act.releaseAt>v.act.start&&v.act.endAt>v.act.releaseAt&&Number.isFinite(v.act.angle)&&typeof v.act.melee==='boolean'),'공격을 시작하면 때와 겨눈 쪽을 알려 줌',acts[0]?.act);
  ok(E.hits.some(h=>h.s?.r953==='ally'),'피해는 예전처럼 들어감');
  {const [Q,l2]=wire({enemies:[foe('a',13,10)],hero:'hwando'});Q.swing();Q.run(10.5);ok(l2.prep.length===0,'다른 영웅일 때는 받지 않음');}
  {const Q=engine({enemies:[foe('a',13,10)]});Q.api.force('summon');Q.swing();Q.run(11);ok(Q.api.inspect().allies.length===Q.api.config.summon.count&&Q.drawnEnemies.length>0,'3D 모듈이 없어도 예전 그대로 나옴');}
  {const Q=engine({enemies:[foe('a',13,10)]});Q.g.window.__STORYWORLD_BOSS3D_R1590__={prepare(){throw Error('x');},invite(){throw Error('x');}};Q.api.force('summon');Q.swing();Q.run(11);ok(Q.api.inspect().allies.length>0&&Q.drawnEnemies.length>0,'3D 쪽이 탈이 나도 2D 로 나옴');}
  const asked=new Set();for(let i=0;i<40&&asked.size<7;i++){let s9=7919*(i+3)+17;const [Q,l3]=wire({enemies:[foe('a',13,10)],rand:()=>(s9=s9*16807%2147483647)/2147483647});Q.api.force('summon');Q.swing();Q.run(10.5);for(const v of l3.inv)asked.add(v.zone+'|'+v.name);}
  // 2D 몸 그림이 통짜 동작판(rc140)인 전우: 그 판을 안 받으면 몸이 아예 안 그려지고(고리와 이름만 남음) 3D 로도 못 바뀐다
  {const got=[],Q=engine({enemies:[foe('a',13,10)],rand:()=>.93});Q.g.ensureImages=l=>{got.push(...l);return Promise.resolve();};const zs=Q.g.portable.assetMap.zones;for(const z of zs)z.midbossMotionProfiles=z.actors.filter(a=>/-mid$/.test(a.id)).map(a=>({id:a.id,atlas:{path:'./assets/rc140/'+a.id+'.png'}}));Q.api.force('summon');Q.swing();
   const mids=Q.api.inspect().allies.map(v=>v.nativeId).filter(b=>/-mid$/.test(b));ok(mids.length>0&&mids.every(b=>got.includes('assets/rc140/'+b+'.png')),'부른 전우의 통짜 동작판도 받는다',mids);}
  const names=[...src.matchAll(/\['(u20\d)','(u20\d-(?:mid|boss))'\]/g)].map(m=>m[1]);const S=await start();const B=[...asked].map(v=>v.split('|'));
  ok(names.length===7&&B.length===7&&B.every(([z,m])=>api(S).rig.find(m,z)),'전우 일곱 모두 새 3D 모델이 있음',B.filter(([z,m])=>!api(S).rig.find(m,z)));}
 // ---- 윤서하: 아르벨리아 ----
 {const txt=rd('qa/r949/r949-cpu-check.cjs'),a0=txt.indexOf(' const HIDS=['),a1=txt.indexOf(' let g=env();ok('),src=rd('client-source/seoha-epoch-r949.js');const {env,step,A,heroHit,mob}=new Function('vm','src',txt.slice(a0,a1)+'\nreturn {env,step,A,heroHit,mob};')(vm,src);
  const go=ready=>{const g=env(),log={inv:[],prep:0,scope:[]};vm.runInContext("ctx.scope=(o,f)=>{const p=ctx.own9;ctx.own9=o;try{return f();}finally{ctx.own9=p;}};{const b=sprite;sprite=function(p,...a){__log.scope.push([p,ctx.own9&&{...ctx.own9}]);return b(p,...a);}};",Object.assign(g,{__log:log}));
   g.window.__STORYWORLD_BOSS3D_R1590__={prepare:()=>{log.prep++;return true;},invite:(e,q)=>{log.inv.push({id:e.id,hp:e.hp,...q,act:e.r2860Act&&{...e.r2860Act},moving:!!e.moving});return ready;}};A(g).qaForce('arbelia');g.room.enemies.push(mob('a',12,10));heroHit(g,'a');step(g,60,.05);return [g,log];};
  const [g,l]=go(true);ok(l.prep>0,'윤서하가 싸울 때 아르벨리아를 미리 받게 함',l.prep);ok(l.inv.length>30&&l.inv.every(v=>v.id==='r949:arbelia'&&v.zone==='kair02'&&v.hp>0&&v.tall>40),'그릴 때마다 손님으로 부름',l.inv[0]);
  ok(l.scope.length>30&&l.scope.filter(([p])=>/arvelia/.test(p)).every(([,o])=>o?.kind==='enemy'&&o.id==='enemy:r949:arbelia'&&Number.isFinite(o.x+o.y)),'3D 가 되면 몸 그림에 제 이름표를 붙임');ok(l.inv.some(v=>v.act&&v.act.releaseAt>v.act.start&&v.act.endAt>v.act.releaseAt),'공격 때를 알려 줌');
  const [g2,l2]=go(false);ok(l2.scope.filter(([p])=>/arvelia/.test(p)).length>30&&l2.scope.filter(([p])=>/arvelia/.test(p)).every(([,o])=>o?.kind!=='enemy'),'준비 전에는 예전 2D 그대로');ok(JSON.stringify(g.hits.map(h=>[h.id,h.v]))===JSON.stringify(g2.hits.map(h=>[h.id,h.v]))&&g.hits.length>1,'피해는 3D 여부와 상관없이 같음',[g.hits.length,g2.hits.length]);}
 // ---- 실림 ----
 ok(/node r96\/qa\/r2860\/r2860-guest-check\.cjs/.test(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8')),'CI 가 이 검사를 돌림');for(const f of ['boss3d-atelier-r1590.js','gunner-veil-r953.js','seoha-epoch-r949.js'])ok(rd('client-source',f)===rd('runtime-text',f),f+' 사본 일치');
 console.log(JSON.stringify({total:n,failed:bad}));process.exitCode=bad?1:0;
})().catch(e=>{console.error(e);process.exitCode=1;});
