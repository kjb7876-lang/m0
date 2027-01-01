// R1685 이야기의 싸움은 일기토다 — 진짜 엔진(빌드된 게임 전체)으로 도는 검사. 화면(GPU)·손맛 검증은 아니다.
//  인자 a/b: 지역을 b 묶음으로 나눠 a 번째만(나란히 돌리기). 없으면 모두.
const {openGame}=require('../r1672/real-engine.cjs');const [part,of]=(process.argv[2]||'1/1').split('/').map(Number);
const checks=[],ok=(n,p,d)=>{checks.push({n,p:!!p});console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,900)));};
const ZONES=['dist03','dist01','ep1b01','murder04','u204','kair06','cult05','last302','murder01'];
(async()=>{const g=await openGame({seed:+process.env.SEED||11}),{h,run,go,step,warp,free}=g,D=()=>h.context.window.__STORYWORLD_DUEL_R1685__;ok('빌드된 게임에 실려 있다',!!D());if(!D())process.exit(1);
 await g.settle();ok('근접 공격의 문에 서 있다',D().inspect().gated===true,D().inspect());
 run(`window.__mute=true;window.__hits=0;{const b=hitEnemy;hitEnemy=function(...a){return window.__mute?false:b.apply(this,a);};const u=hurt;hurt=function(...a){const p=player.hp,r=u.apply(this,a);if(player.hp<p)window.__hits++;return r;};}`);/* 777 영웅이 적을 밀어내지 않게 */
 const FOE="room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss&&!e.wardChampionR81&&!e.persona&&e.spawnState==='active'&&(e.r1231?e.r1231.phase==='melee':e.ai!=='ranged'))";
 /* 근접 몹이 가장 많은 무리 한가운데에 선다 */
 const enter=async z=>{await go(z);await step(1.5);const Q=run(`(()=>{const m=new Map();for(const e of ${FOE})if(e.squadR373)(m.get(e.squadR373)||m.set(e.squadR373,[]).get(e.squadR373)).push(e);return [...m.values()].filter(l=>l.length>2).sort((a,b)=>b.length-a.length).map(l=>[l.length,l.reduce((s,e)=>s+e.x,0)/l.length,l.reduce((s,e)=>s+e.y,0)/l.length]);})()`);
  for(const s of Q){let at=null;for(let r=0;r<5&&!at;r+=.4)for(let k=0;k<12&&!at;k++){const x=s[1]+Math.cos(k*.5236)*r,y=s[2]+Math.sin(k*.5236)*r;if(free(x,y,.4))at=[x,y];}if(!at)continue;await warp(...at);await step(2);if(run(`${FOE}.filter(e=>Math.hypot(e.x-player.x,e.y-player.y)<5).length`)>=3)return s[0];}return 0;};
 /* sec 초 동안 가만히 서서 본다 */
 const watch=async sec=>{const o={peak:0,starts:0,who:new Set(),gap:0,frames:0,crowd:0,near:0,wait:0,walk:0,flip:0};let was=new Set(),last=run('time'),pos=new Map(),out=new Map();
  await step(sec,()=>{const S=run(`(()=>{const D=window.__STORYWORLD_DUEL_R1685__;return ${FOE}.filter(e=>Math.hypot(e.x-player.x,e.y-player.y)<5).map(e=>[String(e.id),!!e.attack||e.rangedWindup>0,Math.hypot(e.x-player.x,e.y-player.y),D.state(e),e.x,e.y,e.moving]);})()`),t=run('time'),now=new Set();o.frames++;if(run("room.enemies.some(e=>e.hp>0&&(e.attack||e.rangedWindup>0||e.r1231?.phase==='ranged')&&Math.hypot(e.x-player.x,e.y-player.y)<8)")){o.gap=Math.max(o.gap,t-last);last=t;}/* 쏘는 적의 차례도 싸움이다 */
   for(const [id,at,d,st,x,y] of S){if(st!=='wait'){pos.delete(id);out.set(id,t);}if(at){now.add(id);if(!was.has(id)){o.starts++;o.who.add(id);}}if(st==='wait'&&t-(out.get(id)??-9)>1.2){/* 차례를 마치고 물러나는 1.2초는 뺀다 */o.wait++;if(d<2)o.near++;const p=pos.get(id);if(p){const dx=x-p[0],dy=y-p[1],l=Math.hypot(dx,dy);if(l>.004){o.walk++;if(p[2]!==undefined&&dx*p[2]+dy*p[3]<-l*Math.hypot(p[2],p[3])*.7)o.flip++;pos.set(id,[x,y,dx,dy]);}else pos.set(id,[x,y,p[2],p[3]]);}else pos.set(id,[x,y]);}}
   o.crowd+=S.length;was=now;o.peak=Math.max(o.peak,now.size);});o.gap=Math.max(o.gap,run('time')-last);return{...o,who:o.who.size,crowd:+(o.crowd/o.frames).toFixed(1),near:+(o.near/Math.max(1,o.wait)).toFixed(3),flip:+(o.flip/Math.max(1,o.walk)).toFixed(3),hits:run('(()=>{const h=window.__hits;window.__hits=0;return h;})()')};};
 for(const [i,z] of ZONES.entries()){if(i%of!==part-1)continue;const n=await enter(z);if(n<3){ok(`${z}: 근접 무리가 있다`,false,n);continue;}
  await step(1);const r=await watch(20),max=run("!!(__STORYWORLD_PRESS_R1672__.inspect().rally)")?3:2;console.log('  ',z,'분대',n,JSON.stringify(r));
  ok(`① ${z}: 한꺼번에 치는 근접 몹은 ${max} 까지다`,r.peak>=1&&r.peak<=max,r);
  ok(`② ${z}: 차례가 돌아 셋 이상이 나서고, 싸움이 3초 넘게 비지 않는다`,(r.who>=3||r.crowd<3)&&r.gap<=2.5&&r.starts>=9,r);
  ok(`③ ${z}: 둘러선 적은 영웅에게 붙지 않는다(2칸 안에 있던 때 12% 이하, 물러나는 1.2초 빼고)`,r.wait>0&&r.near<=.12,r);
  ok(`④ ${z}: 둘러선 적이 앞뒤로 떨지 않는다(걸음 스물에 하나 이하)`,r.flip<=.05,r);}
 /* 화면에서 본 겹침(검사가 스스로 재는 몸 상자: 한 칸 = 화면 가로 한 칸, 영웅 1×1.9칸). 자리를 잡고 선 적만 본다(③ 처럼 차례를 마치고 물러나는 1.2초는 뺀다) */
 const COVER=`(()=>{const D=window.__STORYWORLD_DUEL_R1685__,B=(o,w,h)=>{const x=o.x-o.y,y=(o.x+o.y)/2;return[x-w*.42,y-h*.92,x+w*.42,y];},C=(a,b)=>{const w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);return w>0&&h>0?w*h:0;};
  const G=window.__led||(window.__led=new Map());for(const e of ${FOE})if(D.state(e)!=='wait')G.set(e,time);const L=${FOE}.filter(e=>D.state(e)==='wait'&&!e.moving&&time-(G.get(e)??-9)>1.2&&Math.hypot(e.x-player.x,e.y-player.y)<6).map(e=>{const k=1.9*(+e.combatProfile?.spriteRect?.height||1)*(+e.defScale||1),h=Math.min(4,k);return{e,b:B(e,h*.8,h),a:h*.8*.84*h*.92};}),hb=B(player,1,1.9),ha=.84*1.9*.92;let hero=0,pair=0,n=0;
  for(const l of L){if(l.e.x+l.e.y>player.x+player.y)hero=Math.max(hero,C(l.b,hb)/ha);for(const m of L)if(m!==l){pair+=C(l.b,m.b)/Math.min(l.a,m.a);n++;}}let c=0;for(const e of ${FOE}){if(D.state(e)!=='lead'||!e.attack||e.x+e.y<=player.x+player.y)continue;const h=Math.min(4,1.9*(+e.combatProfile?.spriteRect?.height||1)*(+e.defScale||1));c=Math.max(c,C(B(e,h*.8,h),hb)/ha);}const l=window.__lc||(window.__lc=[0,0]);l[0]+=c;l[1]++;return L.length>1?[hero,pair/n]:null;})()`;
 /* R3740(사용자 2026-12-30 '몹수를 반으로 줄이고 두번리젠'·'다른 스토리 지역으로 넓혀')이 분대를 셋씩 나눠 보낸다. 여섯이 함께 서는 모양은 그것을 끈 채로 재고, 켠 판의 모양은 qa/r3740 이 본다 */run('window.__STORYWORLD_MOB_DENSITY_R3740__?.set({on:false});world={}');
 const LC=[];for(const [i,z] of [[0,'dist03'],[0,'dist01'],[1,'cult05']]){if(i%of!==part-1)continue;await enter(z);await step(4);run('window.__lc=[0,0]');const R=[];await step(12,()=>{const r=run(COVER);if(r)R.push(r);});const m=k=>R.reduce((s,r)=>s+r[k],0)/Math.max(1,R.length);console.log('  ',z,'겹침',R.length,'영웅 앞',m(0).toFixed(3),'서로',m(1).toFixed(3));
  ok(`⑨ ${z}: 둘러선 적이 화면에서 영웅을 앞에서 가리지 않고(평균 8% 이하) 서로도 덜 겹친다(평균 10% 이하)`,R.length>20&&m(0)<=.08&&m(1)<=.1,[R.length,m(0),m(1)]);
  LC.push([z,...run('__lc')]);}
 if(part===1){/* 싸움은 조금만 달라져도 갈래가 바뀐다 → 큰 몸이 많은 두 지역을 합쳐 잰다 */const L=LC.filter(l=>l[0]!=='cult05'),lc=L.reduce((s,l)=>s+l[1],0)/L.reduce((s,l)=>s+l[2],0);console.log('   치는 적이 영웅을 가림',L.map(l=>l[0]+' '+(l[1]/l[2]).toFixed(3)).join(' '),'합',lc.toFixed(3));
  ok('⑩ 큰 몸이 카메라 쪽에서 덮치지 않고 옆·뒤로 돌아 든다(dist03·dist01 에서 치는 적이 영웅을 가리는 넓이 평균 20% 이하, 돌아 들지 않으면 26%)',lc<=.2,lc);}
 run('window.__STORYWORLD_MOB_DENSITY_R3740__?.set({on:true});world={}');
 if(part===1){await enter('dist03');await step(3);
  /* 영웅이 고른 상대 */
  const w=run(`(()=>{const D=window.__STORYWORLD_DUEL_R1685__,e=${FOE}.filter(e=>D.state(e)==='wait'&&Math.hypot(e.x-player.x,e.y-player.y)<4.5)[0];window.__e=e;if(e){window.__mute=false;e.hp=e.maxHp=1e6;/* 재기 전 1.2초 사이에 영웅의 기본 공격에 먼저 죽으면 나설 수 없다 → 준비로 살려 둔다 */}return !!e;})()`);await step(1.2);let got=false;run('__e.hp=Math.max(1,__e.hp-1)');await step(.3,()=>{const s=run('window.__STORYWORLD_DUEL_R1685__.state(__e)');run('__e.hp=Math.max(1,__e.hp-.5)');if(s==='lead'){got=true;return false;}});run('window.__mute=true');ok('⑤ 둘러선 적을 때리면 그 적이 0.3초 안에 상대로 나선다',w&&got,{w,got});
  /* 빗나간 공격 */
  run('player.hp=1e9');let open=0,struck=0;const before=run('window.__STORYWORLD_DUEL_R1685__.inspect().stats.opens');run("window.__inv=setInterval?0:0;{const t=tickEnemies;tickEnemies=function(...a){player.invincible=.5;player.invReason='블링크 회피';return t.apply(this,a);};window.__undo=()=>{tickEnemies=t;};}");
  await step(8,()=>{const L=run(`${FOE}.map(e=>[window.__STORYWORLD_DUEL_R1685__.state(e),!!e.attack&&!e.attack.committed])`);for(const [s,a] of L)if(s==='open'){open++;if(a)struck++;}});run('window.__undo()');
  ok('⑥ 흘려진 공격 뒤에는 몸이 무너지고, 그동안 새로 치지 못한다',open>5&&struck===0&&run('window.__STORYWORLD_DUEL_R1685__.inspect().stats.opens')>before,{open,struck});
  /* 끄면 예전처럼 몰려온다(이 검사가 정말 재는지) */
  /* R4241: 몹이 셋까지만 서면 넷이 함께 칠 수 없다 → 이 대조만 몹을 줄이는 둘(R3740·R4240)을 끄고 새 방에서 잰다(⑨ 와 같은 방식) */run('window.__STORYWORLD_SMALL_FIGHTS_R4240__?.set({on:false});window.__STORYWORLD_MOB_DENSITY_R3740__?.set({on:false});world={}');run('window.__STORYWORLD_DUEL_R1685__.set({on:false})');await enter('dist03');await step(1);const off=await watch(12);ok('⑦ 끄면 예전처럼 셋 넘게 한꺼번에 친다',off.peak>3,off);run('window.__STORYWORLD_SMALL_FIGHTS_R4240__?.set({on:true});window.__STORYWORLD_MOB_DENSITY_R3740__?.set({on:true});world={}');run('window.__STORYWORLD_DUEL_R1685__.set({on:true})');
  /* 몰려오는 싸움은 그대로 */
  const S=run("Object.keys(window.__STORYWORLD_DREAM_SCORE_R1677__?.zones||window.__STORYWORLD_DREAM_SCORE_R1677__?.ZONES||{})");await run("Promise.resolve(__STORYWORLD_CHEAT777__.go('dist03','DREAM'))");g.skip();await step(4);const dream=run('({d:!!room.samongR103,a:window.__STORYWORLD_DUEL_R1685__.inspect().active})');ok('⑧ 사몽에서는 쉰다(몰려오는 싸움 그대로)',dream.a===false,{dream,n:S.length});
  const I=D().inspect();ok('오류 없음',I.stats.errors===0&&!I.lastError,I);}
 const bad=checks.filter(c=>!c.p).length;console.log(`R1685 진짜 엔진 ${checks.length-bad}/${checks.length}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
