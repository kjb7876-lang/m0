// R1677 실제 엔진 검사: 빌드한 게임을 Node 안에서 켜서 꿈 구역의 무리·장치·결을 직접 돌려 본다. 그림·GPU·손맛·난이도 검증은 아니다.
'use strict';
const {openGame}=require('../r1672/real-engine.cjs');
let bad=0,n=0;const ok=(name,c,d='')=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+name+(c||d===''?'':' :: '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,500)));};
(async()=>{const g=await openGame(),{run,skip}=g;await g.settle();const J=s=>JSON.parse(run(`JSON.stringify(${s}??null)`));
const go=async z=>{g.h.context.__z=z;run('window.__p=__STORYWORLD_SAMONG_R103__.goZone(__z)');for(let i=0;i<40;i++){await g.rest();g.pump(.05);skip();}return run('room.samongR103?.zone')===z;};
const step=async(sec,each)=>{const N=Math.round(sec*30);for(let i=0;i<N;i++){run('player.hp=maxHP();tick(1/30)');g.pump(1/30);skip();if(i%5===4)await g.rest();if(each&&each(i)===false)return i;}return N;};
const D='__STORYWORLD_DREAM_PRESS_R1677__',TONE='__STORYWORLD_STORY_TONE_R1671__',NODE='__STORYWORLD_MAP_NODE_R1674__';
run('window.__hk=hitEnemy');const mute=v=>run(v?'hitEnemy=function(){}':'hitEnemy=window.__hk');
// ── 무리 ──
ok('봉합 정원에 들어간다',await go('sz115-S01-2'));mute(true);
run(`window.__first=new Map();window.__still=0;window.__moved=0`);
const seen=[];await step(5,()=>{const r=J(`(()=>{const out=[];for(const e of room.enemies)if(e.samongSurvival&&!__first.has(e.id)){__first.set(e.id,{x:e.x,y:e.y,t:time});out.push([e.id,Math.hypot(e.x-player.x,e.y-player.y),blocked(e.x,e.y,.3,room)?1:0,time]);}return out;})()`);seen.push(...r);});
const I=J(`${D}.inspect()`);ok('무리가 선다: 모양·방향·박자가 표 그대로',I.zone==='sz115-S01-2'&&I.form==='stitch'&&I.from==='sides'&&I.beat==='turns'&&I.waves>=2&&!I.stats.errors,I);
ok('자리는 영웅에게서 7.5~15칸, 벽 속이 아니다',seen.length>=12&&seen.every(q=>q[1]>=7.4&&q[1]<=15&&!q[2]),seen.filter(q=>!(q[1]>=7.4&&q[1]<=15)||q[2]).slice(0,6));
{const t=seen.map(q=>q[3]),span=Math.max(...t)-Math.min(...t);ok('예전보다 빨리 불어나지 않는다(초당 넷씩 두 번 남짓)',seen.length/Math.max(1,span)<=4/.45*1.35,[seen.length,span]);}
ok('무리는 나온 자리에서 잠깐 서 있다가 다가온다',await (async()=>{const before=J(`(()=>{const l=room.enemies.filter(e=>e.samongSurvival&&e.hp>0);return l.reduce((s,e)=>s+Math.hypot(e.x-player.x,e.y-player.y),0)/l.length;})()`);await step(3);return J(`(()=>{const l=room.enemies.filter(e=>e.samongSurvival&&e.hp>0);return l.reduce((s,e)=>s+Math.hypot(e.x-player.x,e.y-player.y),0)/l.length;})()`)<before;})());
// ── 무리와 무리 사이 ── 앞 무리가 선 자리에 겹쳐 세우면 모양이 한 덩어리가 된다. 새 무리는 서 있는 몹에게서 한 칸 넘게 떨어진 자리를 먼저 고른다
{const rows=[];for(const z of ['sz115-RB-2','sz115-S04-3','sz162-S-05-B']){let in_=false;for(let i=0;i<4&&!in_;i++)in_=await go(z);if(!in_){rows.push([z+' 들어가지 못함',0,9]);continue;}run('window.__seen=new WeakSet(room.enemies)');let all=0,on=0;await step(5,()=>{const r=J(`(()=>{const l=room.enemies.filter(e=>e.samongSurvival&&e.hp>0),f=l.filter(e=>!__seen.has(e)),o=l.filter(e=>__seen.has(e));for(const e of f)__seen.add(e);return[f.length,f.filter(e=>o.some(q=>Math.hypot(q.x-e.x,q.y-e.y)<1.1)).length];})()`);all+=r[0];on+=r[1];});rows.push([z,all,on]);}
 ok('새로 서는 몹 넷 가운데 셋은 이미 선 몹과 1.1칸 넘게 떨어진다',rows.every(([,a,b])=>a>=16&&b<=a*.25),rows);await go('sz115-S01-2');await step(2);}
// ── 좁은 구역 ── 방과 방 사이가 좁은 곳에서도 무리의 모양이 읽혀야 한다(7분야 심사 권고). 새 무리가 한 줄로 서는지: 짧은 쪽 퍼짐이 작고 긴 쪽이 넓다
{const rows=[];for(const [z,m] of [['sz115-RD-7',7],['sz115-S02-3',6]]){let in_=false;for(let i=0;i<4&&!in_;i++)in_=await go(z);if(!in_){rows.push([z,0,0,'들어가지 못함']);continue;}
 run('window.__seen=new WeakSet(room.enemies);window.__lines=[];window.__cur=[]');await step(9,()=>run(`(()=>{for(const e of room.enemies)if(e.samongSurvival&&!e.boss&&!e.midboss&&!__seen.has(e)){__seen.add(e);__cur.push([e.x,e.y]);}while(__cur.length>=${m})__lines.push(__cur.splice(0,${m}));})()`));
 const L=J('__lines.slice(0,3)');let good=0;const why=[];for(const l of L){const N=l.length,mx=l.reduce((a,q)=>a+q[0],0)/N,my=l.reduce((a,q)=>a+q[1],0)/N;let a=0,b=0,c=0;for(const q of l){const x=q[0]-mx,y=q[1]-my;a+=x*x;b+=x*y;c+=y*y;}const t=(a+c)/2/N,d=Math.sqrt(((a-c)/2/N)**2+(b/N)**2),long=Math.sqrt(t+d),thin=Math.sqrt(Math.max(0,t-d));why.push([+long.toFixed(2),+thin.toFixed(2)]);if(thin<=.95&&long>=1.6&&long>=thin*2)good++;}rows.push([z,L.length,good,why]);}
 ok('좁은 구역(RD-7, S02-3)의 무리는 한 줄로 읽힌다',rows.every(q=>q[1]>=1&&q[2]>=Math.ceil(q[1]*.66)),rows);}
{const in_=await go('sz115-RC-5');await step(4);const n=J(`${NODE}.inspect()`),d=J(`${D}.inspect()`),t=J(`${TONE}.inspect()`);
 ok('맘몬의 금고(RC-5)에 금기둥이 서고 무리·결이 붙는다(사용자 승인 12-24)',in_&&n.zone==='sz115-RC-5'&&n.state==='up'&&n.act==='금기둥 베기'&&d.zone==='sz115-RC-5'&&d.form==='rank'&&d.beat==='freeze'&&t.part==='dream:RC'&&!n.stats.errors&&!d.stats.errors,[n.zone,n.state,n.act,d.zone,d.form,d.beat,t.part]);}await go('sz115-S01-2');await step(2);
// ── 결 ──
{const E=J(`__STORYWORLD_DREAM_SCORE_R1677__.episodes['S-01'].feel`),T=J(`${TONE}.inspect()`),h=J(`${TONE}.hit()`);
 ok('에피소드마다 타격 결이 바뀐다',JSON.stringify(h)===JSON.stringify(E.hit),[h,E.hit]);ok('구간이 꿈의 진행을 따른다',T.part==='dream:S-01'&&['intro','road','rally'].includes(T.segment),[T.part,T.segment]);ok('빛은 건드리지 않는다(꿈의 빛은 R123)',run(`${TONE}.light()`)===null);}
ok('도입의 음량은 조금 낮다',await (async()=>{await step(2);const v=J(`${TONE}.inspect().now.music`);return v<.97&&v>.7;})(),J(`${TONE}.inspect().now`));
// ── 장치 ──
let N1=J(`${NODE}.inspect()`);ok('길 위에 물레가 선다',N1.zone==='sz115-S01-2'&&N1.state==='up'&&N1.act==='실 끊기'&&N1.art==='assets/r1020/x1020-wheel-n.webp'&&!N1.stats.errors,N1);
ok('입구에서 8~22칸, 갈 길 곁이다',N1.s>=8&&N1.s<=22&&!run(`blocked(${N1.x},${N1.y},.3,room)`),[N1.s,N1.length]);
ok('화살표 창구가 장치를 가리킨다',await (async()=>{await step(.6);const v=J('__STORYWORLD_GIMMICK_NAV_R1670__.goal()');return !!v&&Math.hypot(v.x-N1.x,v.y-N1.y)<.6;})(),J('__STORYWORLD_GIMMICK_NAV_R1670__.goal()'));
const beside=(x,y)=>run(`(()=>{if(Math.hypot(player.x-${x},player.y-${y})<=1.7)return;for(let a=0;a<16;a++){const q=[${x}+Math.cos(a*.393)*1.1,${y}+Math.sin(a*.393)*1.1];if(!blocked(q[0],q[1],.3,room)){player.x=q[0];player.y=q[1];break;}}player.nav=[];player.target=null;route=[];guide=false;})()`);
for(let k=0;k<8&&J(`${NODE}.inspect().state`)==='up';k++){for(let i=0;i<60&&run('player.attackCD')>0;i++)await step(1/30);beside(N1.x,N1.y);/* 군무(R706)가 끝나며 영웅을 되돌려 놓았으면 다시 선다 */run('basicAttack(true)');await step(.7);}
{const v=J(`${NODE}.inspect()`),p=J(`${D}.inspect()`);ok('세 번 치면 풀리고 가까운 무리가 멎는다',v.state==='spent'&&v.hits===3&&p.stats.casts>=1&&(p.spell?.kind==='hold'||p.waiting),[v.state,v.hits,p.spell,p.waiting,p.stats]);}
ok('멎은 무리는 그 자리에 있다(맞아 밀리는 것만 빼고)',await (async()=>{const s=J(`${D}.inspect().spell`);if(!s)return !!J(`${D}.inspect().waiting`);run(`window.__pin=room.enemies.filter(e=>e.samongSurvival&&e.hp>0&&Math.hypot(e.x-${N1.x},e.y-${N1.y})<11).map(e=>[e.id,e.x,e.y])`);await step(.8);return J(`__pin.filter(([id,x,y])=>{const e=room.enemies.find(q=>q.id===id);return e&&Math.hypot(e.x-x,e.y-y)>.6;}).length`)<=J('__pin.length')*.2;})(),J(`[window.__pin?.length,${D}.inspect().spell]`));
// ── 문이 열리면 ──
run('__STORYWORLD_SAMONG_R103__.test?.clear?.();window.__o=!!room.samongR103.portal');if(!run('__o'))run('room.samongR103.portal={x:room.exploration.samongR103.exit.x,y:room.exploration.samongR103.exit.y,label:"",at:time}');await step(2.5);
{const v=J(`${NODE}.inspect()`),t=J(`${TONE}.inspect()`);ok('문이 열리면 장치가 끝나고 음악이 가라앉는다',v.state!=='up'&&!v.arrow&&t.segment==='door'&&t.now.music<.9,[v.state,v.arrow,t.segment,t.now.music]);}
// ── 다른 구역으로 ──
ok('다음 구역에서는 새로 선다',await go('sz115-RE-2')&&(await step(2),J(`${NODE}.inspect()`)).act==='포탑 재우기'&&J(`${TONE}.inspect()`).part==='dream:RE',[J(`${NODE}.inspect()`),J(`${TONE}.inspect()`).part]);
ok('장치 없는 구역·보스 구역에는 놓지 않는다',await go('sz115-S02-3')&&(await step(1.5),J(`${NODE}.inspect()`)).zone===null&&!J('room.props.some(p=>p.r1674Node)'),J(`${NODE}.inspect()`));
// ── 끄기 ──
run(`${D}.set(false)`);await step(.5);ok('끄면 예전 그대로: 무리·결·장치 모두 물러난다',J(`${D}.inspect()`).zone===null&&J(`${TONE}.inspect()`).part===null&&JSON.stringify(J(`${TONE}.hit()`))==='{"stop":1,"push":1,"shake":1,"fade":1}');run(`${D}.set(true)`);
// ── 모든 장치 자리 ──
mute(true);const {BURIED,APART,BEHIND}=require('../r1674/wall-model.cjs');const ids=J(`Object.keys(__STORYWORLD_DREAM_SCORE_R1677__.nodes)`),lost=[],hug=[],sunk=[],apart=[],behind=[];let stood=0,set=0;for(const k of ids){if(!await go('sz115-'+k)){lost.push(k+' 못 들어감');continue;}await step(2.5);const v=J(`${NODE}.inspect()`),c=v.x===null?null:J(`(()=>{const x=${v.x},y=${v.y},q=room.props.filter(p=>!p.r1674Node&&p.visible!==false).map(p=>Math.hypot(p.x-x,p.y-y));return{near:Math.min(99,...q),hit:blocked(x,y,.3,room),hid:[.8,1.6].some(k=>blocked(x+k,y+k,.3,room))};})()`);if(v.state!=='up'||v.stats.errors||c.hit||c.hid||c.near<1.3)lost.push([k,v.state,c,v.lastError]);
 {const v=J(BEHIND);if(!v||v.length)behind.push([k,v]);}
 {const v=J(BURIED);if(!(v<=.03))sunk.push([k,v]);const d=J(APART);if(!d||d.gap>.01||d.hide||!d.pinned)apart.push([k,d]);}
 const w=J(`(()=>{const n=room.props.find(p=>p.r1674Node),l=room.enemies.filter(e=>e.r170Tower);return n&&l.length?Math.min(...l.map(e=>Math.hypot(e.x-n.x,e.y-n.y))):null;})()`);if(w!==null){stood++;if(w<4.5)hug.push([k,+w.toFixed(1)]);}
 const m=J(`(()=>{const n=room.props.find(p=>p.r1674Node),l=(__STORYWORLD_SAMONG_SET_R1620__.rowsOf(room)?.rows||[]).filter(p=>p.height>=60&&p.visible!==false);return n?[l.length,Math.min(99,...l.map(p=>Math.hypot(p.x-n.x,p.y-n.y))),l.filter(p=>{const dx=(p.x-n.x-p.y+n.y)*32,dy=(p.x-n.x+p.y-n.y)*16;return Math.abs(dx)<26&&dy>-75&&dy<p.height*.8;}).length]:[0,99,0];})()`);set+=m[0]>0;if(m[1]<1.9||m[2])hug.push([k,'세트 조형물',+m[1].toFixed(1),m[2]]);}
ok('장치 25곳이 모두 서고 벽·조형물과 겹치지 않으며 앞벽에 가리지 않는다',ids.length===25&&!lost.length,lost);
ok('장치 그림이 뒷벽에 묻히지 않는다(벽 속에 든 넓이 3% 안, 25곳)',ids.length===25&&!sunk.length,sunk);
ok('장치 그림과 이름표가 뒤에 선 물건을 덮지 않는다(장치 키 + 20px 안, 25곳)',!behind.length,behind);
ok('벽 정리(R412)가 손대도 그림은 이름표·맞는 자리에서 떨어지지 않는다(25곳)',!apart.length,apart);
ok('석상 적은 한 곳에도 서지 않고(R4015), 서사 맵(R1620)의 키 큰 조형물에게서 1.9칸 넘게 떨어져 선다: 가리지 않는다',stood===0/* R4015(사용자 2026-12-31 "기억석상은 이제 안나오게해 서사상필요없잖아"): F 구역에 남아 있던 조각까지 없앴다. 예전 조건은 stood>=4(R2680) */&&set>=4&&!hug.length,[stood,set,hug]);
// ── 마지막 꿈(제8부의 시련 여섯 → 지배 연결 → 거울의 페르소나) ──
mute(true);{await g.go('cult04');/* 꿈의 방(R103)에서 본편으로 먼저 나온다 */await run("__STORYWORLD_CHEAT777__.go('cult04','DREAM')");if(run('__STORYWORLD_PROGRESSION_R71__.difficultyState().open')){run("__STORYWORLD_PROGRESSION_R71__.selectDifficulty('normal')");await run('__STORYWORLD_PROGRESSION_R71__.confirmDifficulty()');}for(let i=0;i<60;i++){await g.rest();g.pump(.05);skip();}await step(.6);const T=()=>J(`${TONE}.inspect()`);
 ok('마지막 꿈에 들어서면 시련의 결이다',run('layer')==='DREAM'&&run('room.id')==='cult04'&&T().part==='finale:trial',[run('layer'),run('room.id'),T().part]);
 run("room.encounterStage='cosmicReady';room.engaged=false");await step(.6);ok('지배 연결 앞에서는 숨을 죽인다',T().part==='finale:bond'&&T().segment==='gate',[T().part,T().segment]);
 run('playScenes=(l,f)=>f&&f();preparePersona3()');await step(2.5);{const t=T(),l=run(`${TONE}.light()?.id`);ok('거울의 제단: 음악이 가라앉고 두 하늘이 갈라진다',t.part==='finale:mirror'&&t.segment==='gate'&&t.now.music<.75&&l==='finale:mirror'&&/linear-gradient/.test(run(`${TONE}.light().css({rust:.1,vig:.5},.2,false).vig`)),[t.part,t.segment,t.now.music,l]);}
 run("room.persona.phase='fight';room.encounterStage='active';room.activeEncounter='persona';room.engaged=true");await step(.5);ok('히든 결전: 보스 구간과 거울의 타격 결',T().segment==='boss'&&JSON.stringify(J(`${TONE}.hit()`))===J('JSON.stringify(__STORYWORLD_DREAM_SCORE_R1677__.finale.mirror.hit)'),[T().segment,J(`${TONE}.hit()`)]);
 ok('마지막 꿈에는 무리·장치를 놓지 않는다',J(`${D}.inspect()`).zone===null&&!J('room.props.some(p=>p.r1674Node)')&&T().errors===0,T().lastError);}
// ── 본편은 그대로 ──
mute(false);run("room.engaged=false;room.activeEncounter=null;room.persona.phase='ready';room.encounterStage='personaReady'");/* 싸우는 동안에는 게임이 이동을 막는다 */await g.go('dist02');await step(1);ok('본편으로 돌아오면 본편의 결과 장치다',J(`${TONE}.inspect()`).part!==null&&!String(J(`${TONE}.inspect()`).part).startsWith('dream')&&J(`${D}.inspect()`).zone===null&&J(`${NODE}.inspect()`).zone==='dist02',[J(`${TONE}.inspect()`).part,J(`${NODE}.inspect()`).zone]);
console.log(`\n${n-bad}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
