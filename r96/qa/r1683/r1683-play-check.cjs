// R1683 맘몬의 금고(ep1b06) — 진짜 게임(빌드된 site)을 Node 안에서 켜서, 무리의 모양·박자와 길 위의 저울이 실제 지도에서 도는지 본다. 그림·GPU·손맛 검증은 아니다.
//  사용자 2026-12-24 "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘 사몽역행처럼 서사와분위기맞게".
//  정본: "발견 후 잠시 몸을 돌리는 그 순간 지폐 다발이 나에게 날아오고 있었다." → 올가미로 둘러서고, 영웅이 보는 쪽은 머뭇거리고 등 뒤에서 다가온다.
const {openGame,hyp}=require('../r1672/real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push({n,p:!!p});console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,900)));},r1=v=>+(+v).toFixed(1),r2=v=>+(+v).toFixed(2);
(async()=>{const G=await openGame(),{h,run,go,step,hero,warp,free,reach}=G,J=s=>JSON.parse(run(`JSON.stringify(${s}??null)`));/* R3740(사용자 2026-12-30 '몹수를 반으로 줄이고 두번리젠'·'다른 스토리 지역으로 넓혀')이 분대를 셋씩 나눠 보낸다. 여섯이 함께 서는 모양은 그것을 끈 채로 재고, 켠 판의 모양은 qa/r3740 이 본다 */run('window.__STORYWORLD_MOB_DENSITY_R3740__?.set({on:false})');await G.settle();
 const P=()=>run('window.__STORYWORLD_PRESS_R1672__'),N=()=>run('window.__STORYWORLD_MAP_NODE_R1674__'),W=()=>run('window.__STORYWORLD_DEVICE_WAY_R1681__');
 h.context.__mute=false;h.context.__toasts=[];run('(()=>{const b=hitEnemy;hitEnemy=function(...a){if(__mute)return;return b.apply(this,a);};const t=toast;toast=function(s){__toasts.push(String(s));return t.apply(this,arguments);};})()');
 ok('들어간다',(await go('ep1b06'))==='ep1b06');await step(.9);const I=P().inspect(),squads=I.squads.filter(q=>!String(q.id).startsWith('rally')),of=id=>run('room.enemies').filter(e=>e.squadR373===id&&e.hp>0);
 // ① 모양
 const round=squads.filter(q=>of(q.id).length>=4);ok('분대마다 올가미로 넓게 둘러선다(3칸 밖에 다섯 넘게)',I.zone==='ep1b06'&&round.length>=4&&round.every(q=>q.form==='noose'&&q.placed)&&round.filter(q=>of(q.id).filter(e=>hyp(e,q)>2.8).length>=5).length>=round.length/2,round.map(q=>[q.form,q.placed,+q.half.toFixed(1),of(q.id).map(e=>r1(hyp(e,q)))]));
 {const bad=round.flatMap(q=>of(q.id)).filter(e=>!free(e.x,e.y,.27)||!reach(e));ok('모두 빈 바닥이고 입구에서 걸어갈 수 있다',!bad.length,bad.map(e=>[e.name,r1(e.x),r1(e.y)]));}
 // ② 저울
 const d=()=>run('room.props.find(p=>p.r1674Node)'),n=N().inspect(),en=J('room.exploration.entry');ok('길 위에 기운 저울이 하나 서고 화살표 글은 "동전 쏟기"',n.state==='up'&&n.act==='동전 쏟기'&&run('room.props.filter(p=>p.r1674Node).length')===1&&n.art==='assets/r1683/scale-tilted.webp',n);
 ok('자리: 막히지 않은 바닥, 입구에서 8칸 넘게, 걸어서 닿는다',d()&&free(d().x,d().y,.3)&&hyp(d(),en)>=8&&reach(d()),d()&&[r1(d().x),r1(d().y),r1(hyp(d(),en))]);
 // ③ 박자: 보는 쪽은 머뭇거리고 등 뒤에서 다가온다. 넓은 바닥에 분대를 앞뒤로 둘러 세우고 영웅의 눈길만 돌린다
 h.context.__mute=true;{const q=round.slice().sort((a,b)=>b.half-a.half)[0],l=of(q.id).filter(e=>e.speed>0);await warp(q.x,q.y);await step(.4);
  /* 절반은 앞, 절반은 뒤에 부채꼴로 세운다. 올가미가 조여 오는 처음 5초가 지난 뒤에 잰다 */
  const S=Math.SQRT1_2*(q.tx-q.ty>=0?1:-1),ring=()=>l.forEach((e,i)=>{const a=Math.atan2(-S,S)+(i%2?Math.PI:0)+((i>>1)%3-1)*.5;for(let r=5.6;r>2;r-=.3){const x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r;if(free(x,y,.35)){e.x=x;e.y=y;break;}}e.spawnState='active';e.graceUntil=0;e.attack=null;});
  await step(6,()=>run(`player.x=${q.x};player.y=${q.y}`));
  /* 눈길을 한쪽으로 못박고 1.2초 동안 앞(눈길 60도 안)·뒤(반대쪽)의 적이 다가온 거리와 새로 시작한 공격을 센다 */
  const look=async sign=>{const ux=S*sign,uy=-S*sign;/* 화면의 오른쪽·왼쪽 */run(`window.__dir=facing(${ux},${uy});if(!window.__held){window.__held=1;Object.defineProperty(player,'direction',{configurable:true,enumerable:true,get:()=>__dir,set(){}});}`);/* 영웅은 스스로 가까운 적을 보므로 눈길을 붙잡아 둔다 */ring();await step(.1);const at=l.map(e=>({x:e.x,y:e.y})),side=l.map(e=>((e.x-q.x)*ux+(e.y-q.y)*uy)/hyp(e,q)),hit=l.map(()=>false);
   await step(1.2,()=>{run(`player.x=${q.x};player.y=${q.y};player.attackAnim=0`);l.forEach((e,i)=>{if(e.attack)hit[i]=true;});});const gain=l.map((e,i)=>hyp(at[i],q)-hyp(e,q));
   return{front:gain.filter((v,i)=>side[i]>.55),back:gain.filter((v,i)=>side[i]<-.55),hitFront:hit.filter((v,i)=>v&&side[i]>.55).length};};
  const mean=v=>v.reduce((n,x)=>n+x,0)/Math.max(1,v.length),A=await look(1),B=await look(-1);
  for(const [nm,v] of [['앞을 볼 때',A],['돌아섰을 때',B]])ok(`눈길(${nm}): 등 뒤의 적은 다가오고 보이는 적은 머뭇거린다(두 배 넘게 차이)`,v.front.length>=1&&v.back.length>=1&&mean(v.back)>.5&&mean(v.back)>mean(v.front)*2,{front:v.front.map(r2),back:v.back.map(r2)});
  ok('눈길: 보이는 적은 새로 치지 않는다',!A.hitFront&&!B.hitFront,[A.hitFront,B.hitFront]);run("delete player.direction;player.direction='front'");}
 // ④ 저울을 세 번 치면 동전이 쏟아지고 적이 몰린다
 {const p=d(),stand=async()=>{for(let a=0;a<16;a++){const x=p.x+Math.cos(a*.393)*1.1,y=p.y+Math.sin(a*.393)*1.1;if(free(x,y))return warp(x,y);}};await stand();run('settings.lowFx=false');const n0=W().inspect().stats.pieces;h.context.__toasts.length=0;
  for(let k=0;k<3;k++){const was=N().inspect().hits;for(let j=0;j<5&&N().inspect().hits===was;j++){for(let i=0;i<60&&run('player.attackCD')>0;i++)await step(1/30);if(hyp(hero(),p)>1.7)await stand();run('basicAttack(true)');for(let i=0;i<24&&N().inspect().hits===was;i++)await step(1/30);}}
  await step(.2);const i=N().inspect(),n=W().inspect().stats.pieces-n0;ok('세 번 치면 풀리고 동전이 서른 닢 넘게 튄다',i.state==='spent'&&n>=30,[i.state,i.hits,n]);ok('안내 글: 소리에 몰려온다',h.context.__toasts.filter(t=>t===W().say('noise',false)).length===1,h.context.__toasts);
  run('window.__asked=[];{const b=readyImage;readyImage=function(p){__asked.push(p);return b.apply(this,arguments);}}');run('draw()');const asked=J('[...new Set(__asked)].filter(p=>/r1683/.test(p))');ok('쏟아진 저울 그림으로 바뀐다',asked.includes('assets/r1683/scale-spilled.webp'),asked);}
 // ⑤ 진행: 집결실에 닿으면 집결이 시작되고, 다 쓰러뜨리면 다음 단계로 간다(보스 문이 막히지 않는다)
 h.context.__mute=false;{const g=J('room.exploration.worldWardR81.gatherAnchor'),phase=()=>run('window.__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase');/* 군무가 끝나면 영웅을 제자리로 되돌리므로 닿을 때까지 다시 옮긴다 */for(let i=0;i<12&&(i<1||hyp(hero(),g)>3);i++){await warp(g.x,g.y);await step(.8);}await step(3,()=>phase()!=='route'?'stop':undefined);const p0=phase();await step(1);
  const form=P().inspect().squads.filter(q=>String(q.id).startsWith('rally')).map(q=>q.form);ok('집결이 시작되고 그 모양도 올가미다',p0==='rally'&&(!form.length||form.every(f=>f==='noose')),[p0,form]);
  for(let i=0;i<40&&phase()==='rally';i++){if(hyp(hero(),g)>6)await warp(g.x,g.y);run('for(const e of room.enemies)if(e.hp>0&&!e.boss&&e.spawnState==="active"&&Math.hypot(e.x-player.x,e.y-player.y)<14)hitEnemy(e,e.maxHp*4)');await step(.5);}ok('집결을 다 쓰러뜨리면 보스 문이 열린다',phase()!=='rally'&&phase()!=='route',[phase(),J('window.__STORYWORLD_WORLD_COMBAT_R78__.state(room)'),hero().hp,run('room.enemies').filter(e=>e.hp>0&&!e.boss).map(e=>[e.name,e.spawnState,e.squadR373||'',r1(hyp(e,hero()))]).sort((a,b)=>a[3]-b[3]).slice(0,6)]);}
 {const e=[P(),N(),W(),run('window.__STORYWORLD_STORY_TONE_R1671__')].map(m=>m?.inspect?.()).map(v=>[v?.stats?.errors||0,v?.lastError||null]);ok('도는 동안 오류 0',e.every(v=>!v[0]),e);}
 ok('빛과 결은 7대 죄의 부',J('window.__STORYWORLD_REGION_SCORE_R1670__.partOf("ep1b06")')?.id==='sins');
 const f=checks.filter(c=>!c.p).length;console.log(`R1683 play ${checks.length-f}/${checks.length} 통과`);process.exit(f?1:0);
})().catch(e=>{console.log('FAIL 실행 중 멈춤 '+(e?.stack||e));process.exit(1);});
