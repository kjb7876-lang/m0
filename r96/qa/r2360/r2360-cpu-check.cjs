'use strict';
// R2360: 기술은 덜 자주, 평타는 더 세게(사용자 2026-12-25 "보스와 영웅들 스킬쿨타임늘려서 … 일반공격 데미지자체를 늘려서 밸런스 맞추는건").
//  실제 빌드(site)를 Node VM 에서 돌려, 게임이 계산한 재사용 시간·피해를 켠 때와 끈 때로 견준다.
//  처치 시간 ±10% 는 오래 걸려 여기서 재지 않는다 → 같은 폴더 meter.cjs (결과는 PR 본문).
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../..'),FILE='combat-pace-r2360.js';
const {openGame}=require('../r1672/real-engine.cjs');const flush=()=>new Promise(r=>setImmediate(r));
let failed=0,passed=0;const check=(name,ok,d)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':' '+JSON.stringify(d)));ok?passed++:failed++;};
const near=(a,b,t=.02)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t,read=p=>{try{return fs.readFileSync(p,'utf8');}catch(_){return '';}};
const HEROES=['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner'];
(async()=>{
 const src=read(path.join(root,'client-source',FILE));
 check('원본·실행본·빌드가 같음',!!src&&['runtime-text','hospital-three-pc/site'].every(d=>src===read(path.join(root,d,FILE))));
 check('index.html 이 한 번만 부름',(read(path.join(root,'runtime-text/index.html')).match(/<script src="\.\/combat-pace-r2360\.js"><\/script>/g)||[]).length===1);
 check('공개판 확인 목록·CI 에 들어 있음',read(path.join(root,'../scripts/verify-r96-public.py')).includes(FILE)&&/r96\/qa\/r2360\/r2360-cpu-check\.cjs/.test(read(path.join(root,'../.github/workflows/pages.yml'))));
 const {run,skip,settle}=await openGame({seed:7});
 const A=run('window.__STORYWORLD_COMBAT_PACE_R2360__');check('창구가 있음',!!A);
 if(!A){console.log(JSON.stringify({passed,failed}));process.exit(1);}
 await settle();const T=JSON.parse(JSON.stringify(A.TUNE));
 // ── 값의 울타리: 사용자가 고른 방향(기술 뜸하게·평타 세게)에서 벗어나지 않게
 check('영웅 기술 재사용 +20~35%, 보스 기술 간격 +20~25%, 보스 평타 +10~15%, 빈틈 1~1.5초',T.cool>=1.2&&T.cool<=1.35&&T.boss>=1.2&&T.boss<=1.25&&T.bossHit>=1.1&&T.bossHit<=1.15&&T.open>=1&&T.open<=1.5,T);
 check('열 영웅 모두 평타 배율이 1.05~1.45 사이',[...HEROES,'ego','persona'].every(k=>T.basic[k]>=1.05&&T.basic[k]<=1.45),T.basic);
 run(`globalThis.PACE=window.__STORYWORLD_COMBAT_PACE_R2360__;
  globalThis.SET=(id,form)=>{player.hero=id;/* 네 기술을 배운 영웅 */for(const s of 'QWER')window.__STORYWORLD_PROGRESSION_R62__.state(player).ranks['skill'+s+'R663']=1;player.egoSovereignR1046=false;player.personaHeroR1113=false;if(form==='ego')window.__STORYWORLD_EGO_SOVEREIGN_R1046__.setForm(true);if(form==='persona')window.__STORYWORLD_PERSONA_HERO_R1113__.setForm(true);player.samong=0;player.ego=0;};
  /* 흘려보내는 동안 저절로 켜지는 각성(R571 이 대기 ×.77)이 비율에 섞이지 않게 */globalThis.CALM=()=>{player.hp=maxHP();player.ego=0;player.samong=0;};
  globalThis.FOE=()=>room.enemies.find(e=>e.boss&&e.hp>0);0`);
 async function enter(z){run(`if(room){room.enemies=[];room.engaged=false;room.finalizing=false;room.encounterStage='fieldReady';room.activeEncounter='';}projectiles=[];hazards=[];delayed=[];delete world['STORY:${z}'];0`);await run(`enterRegion('${z}',null,{layer:'STORY',travel777R72:true,noStory:true,difficultyR63:'normal'})`);await flush();skip();
  run(`{const b=FOE();room.enemies=room.enemies.filter(e=>e===b||!e.boss&&!e.midboss).slice(0,40);if(!room.enemies.includes(b))room.enemies.push(b);room.engaged=false;room.encounterStage='bossReady';room.activeEncounter='finalBoss';summon3([b],'boss');b.spawnState='active';b.x=player.x+2;b.y=player.y;b.graceUntil=0;player.hp=maxHP();}0`);}
 await enter('last305');
 // ── 영웅 기술 재사용 시간: Q
 //  길이 둘이다. 'key' = 누르거나 자동으로 special() 을 부름, 'chain' = 기억사수·사냥꾼 연계가 틱 안에서 스스로 씀. 길마다 원래 값이 달라 따로 견준다
 const q=(id,form)=>run(`(()=>{const go=on=>{PACE.set({on});SET('${id}','${form||''}');player.specialCD=99;for(let i=0;i<75;i++){CALM();tick(1/30);}
  for(let i=0;i<200;i++){CALM();player.specialCD=0;special();if(player.specialCD>0)return player.specialCD;tick(1/30);}return NaN;};const a=go(false),b=go(true);return b/a;})()`);
 for(const id of HEROES){const r=q(id);check('Q 재사용 '+id,near(r,T.cool),r);}
 {const r=run("(()=>{const go=on=>{PACE.set({on});SET('gunner');player.specialCD=0;special();for(let i=0;i<120;i++){CALM();if(!(player.specialCD<9))player.specialCD=0;const was=player.specialCD;tick(1/30);if(was<.05&&player.specialCD>.5)return player.specialCD;}return NaN;};return go(true)/go(false);})()");check('기억사수 연계가 틱 안에서 스스로 쓴 Q 도',near(r,T.cool),r);}
 check('Q 재사용 EGO',near(q('hwando','ego'),T.cool),q('hwando','ego'));check('Q 재사용 페르소나',near(q('lauren','persona'),T.cool),q('lauren','persona'));
 // ── W·E·R: 엔진 길(R663 게이트)과 미카엘라·기억사수 자기 길(scale)
 const wer=(id,s)=>run(`(()=>{const go=on=>{PACE.set({on});SET('${id}');const k='${id}:${s}';player.storyWER={ready:{},buffs:{}};tick(1/60);const t=time;player.storyWER.ready[k]=t+10;tick(1/60);const a=player.storyWER.ready[k]-t;let b=a;for(let i=0;i<20;i++){tick(1/60);b=Math.max(b,player.storyWER.ready[k]-t);}return [a,b];};const a=go(false),b=go(true);return [b[0]/a[0],b[1]/a[1]];})()`);
 for(const id of ['hwando','seoha','hunter','slayer'])for(const s of ['w','e','r']){const r=wer(id,s);check(`${s.toUpperCase()} 재사용 ${id}(한 번만 늘어남)`,near(r[0],T.cool)&&near(r[1],T.cool),r);}
 {const r=run(`(()=>{const g=window.__STORYWORLD_SKILL_GROWTH_R663__,v=()=>['q','w','e','r'].map(s=>g.scale(s).cool);PACE.set({on:false});const a=v();PACE.set({on:true});const b=v();return [a,b,b.map((x,i)=>x/a[i])];})()`);check('미카엘라·기억사수가 묻는 배율(R663 scale)도 W·E·R 만큼, Q 는 두 번 안 늘어남',near(r[2][0],1)&&r[2].slice(1).every(x=>near(x,T.cool)),r);}
 // ── 스킬 설명에 적힌 '재사용 ×' 가 실제로 걸리는 배율과 같은가(심사 지적 2026-12-25)
 {const r=run(`(()=>{const g=window.__STORYWORLD_SKILL_GROWTH_R663__,TEXT=s=>window.__STORYWORLD_PROGRESSION_R62__.defs.find(d=>d.id==='skill'+s.toUpperCase()+'R663').text,go=on=>{PACE.set({on});SET('hwando');return ['w','e','r'].map(s=>[+(TEXT(s).match(/재사용 ×([\\d.]+)/)||[])[1],g.scale(s).cool]);};const a=go(false),b=go(true);PACE.set({on:true});return [a,b];})()`);check('스킬 설명의 재사용 배율 = 실제 배율(켬·끔)',r.every(v=>v.every(([t,c])=>near(t,c,.006)))&&r[1][0][0]>r[0][0][0],r);}
 // ── 평타 피해 (위에서 시간이 많이 흘렀으니 보스를 새로 불러 잰다)
 await enter('last305');
 const hit=(s,who='FOE()',pre='')=>run(`(()=>{const go=on=>{PACE.set({on});const e=${who};if(!e)throw Error('적 없음 '+room.enemies.map(x=>[x.boss,x.hp,x.spawnState]).slice(0,5));e.r205Enraged=null;e.hp=e.maxHp;e.graceUntil=0;${pre};const h=e.hp;hitEnemy(e,100,${s});const d=h-e.hp;e.hp=e.maxHp;return d;};SET(player.hero,'');const a=go(false),b=go(true);return b/a;})()`);
 for(const id of HEROES){run(`SET('${id}')`);const r=hit("{r160Basic:true,friendly:true,owner:'hero'}");check('평타 피해 '+id,near(r,T.basic[id],.03),r);}
 run("SET('hwando')");
 for(const [n,s] of [['기술 투사체',"{e568HeroActionContext:{kind:'skill'},friendly:true}"],['W·E·R',"{kind:'story-wer',storyWER:true,sourceSlot:'w'}"],['기본 실검무',"{kind:'hero-thread-dance-r63'}"],['확률 패시브',"{kind:'story-hwando-ink-r945',attackKind9:'skill'}"]]){const r=hit(s);check(n+' 피해는 그대로',near(r,1,.03),r);}
 for(const f of ['r1157Summon','r949Summon','r720Ally']){const r=hit("{r160Basic:true,friendly:true,owner:'hero'}",'FOE()',`player.${f}=true;try{globalThis.__sh=1;`.replace('try{globalThis.__sh=1;',''));run(`delete player.${f}`);check(`소환·배치 영웅(${f})의 평타는 그대로`,near(r,1,.03),r);}
 {const r=run(`(()=>{const go=on=>{PACE.set({on});player.r949Summon=true;let s;const b=basicAttack;try{s=makeShot(player.x,player.y,0,5,10,{friendly:true,owner:'hero',r160Basic:true});}finally{delete player.r949Summon;}const p=(s&&typeof s==='object'?s:projectiles[projectiles.length-1]),e=FOE();e.hp=e.maxHp;hitEnemy(e,100,p);const d=e.maxHp-e.hp;e.hp=e.maxHp;return d;};const a=go(false),c=go(true);projectiles=[];return c/a;})()`);check('소환 영웅이 쏜 평타 투사체가 나중에 맞아도 그대로',near(r,1,.03),r);}
 {const r=run("(()=>{PACE.set({on:true});const e=FOE();return [NaN,-5,0,Infinity].map(v=>{e.hp=e.maxHp;try{hitEnemy(e,v,{r160Basic:true});}catch(x){return String(x);}return Number.isFinite(e.hp)&&e.hp<=e.maxHp;});})()");check('이상한 피해 값에도 체력이 깨지지 않음',r.slice(0,3).every(x=>x===true),r);run('FOE().hp=FOE().maxHp;FOE().deadRecorded=false;0');}
 await enter('last305');
 // ── 보스 기술 간격
 {const r=run(`(()=>{const e=FOE(),M=window.__STORYWORLD_BOSS_SKILL_MIX_R1465__;PACE.set({on:false});const a=M.cd(e,14);PACE.set({on:true});const b=M.cd(e,14);const m=room.enemies.find(x=>!x.boss&&!x.midboss);return [b/a,m?M.cd(m,14):14];})()`);check('보스 고유 스킬 간격(R1465)',near(r[0],T.boss),r);}
 {const r=run(`(()=>{const S=window.__STORYWORLD_BOSS_STAGE_R1641__,go=on=>{PACE.set({on});const e=FOE();e.r1640Quiet=0;const n='시험 '+on;S.cue(e,n,time+.5);tick(1/60);let next=time+10,at=next,t0=time;for(let i=0;i<30;i++){next=S.cue(e,n,next)??next;tick(1/60);}return next-t0;};return [go(false),go(true)];})()`);check('보스마다 따로 있는 스킬의 간격(한 번만 늘어남)',near(r[0],10,.05)&&near(r[1],10*T.boss,.05),r);}
 {const r=run(`(()=>{const go=on=>{PACE.set({on});const e=FOE();e.storyPatternCooldownUntil5=0;tick(1/60);const t=time;e.storyPatternCooldownUntil5=t+4;tick(1/60);const a=e.storyPatternCooldownUntil5-t;for(let i=0;i<10;i++)tick(1/60);return [a,e.storyPatternCooldownUntil5-t];};return [go(false),go(true)];})()`);check('보스 패턴 간격(한 번만 늘어남)',near(r[0][1],4,.05)&&near(r[1][0],4*T.boss,.05)&&near(r[1][1],4*T.boss,.05),r);}
 // ── 보스 평타 피해: 몸으로 친 것만
 const taken=(s)=>run(`(()=>{const go=on=>{PACE.set({on});SET('hwando');const e=FOE(),m=room.enemies.find(x=>!x.boss&&!x.midboss)||{id:'x',hp:1};player.hp=maxHP();player.invincible=0;player.guard=false;let got=null;const H=window.__STORYWORLD_HOSPITAL_WOUNDS_R53__;const src=${s};src.id=src.id||'s'+Math.random();got=PACE.incoming(100,src);return got;};return go(true)/go(false);})()`);
 {const a=taken('FOE()'),b=taken("({source:FOE(),kind:'r1346-signature'})"),c=taken("({id:'m',hp:10,maxHp:10})");check('보스 평타만 세지고 기술·일반 몹은 그대로',near(a,T.bossHit,.001)&&near(b,1,.001)&&near(c,1,.001),[a,b,c]);}
 {const r=run(`(()=>{const seen=[];const go=on=>{PACE.set({on});const e=FOE();time+=5;player.hp=maxHP();player.invincible=0;player.guard=false;player.parry=0;player.dashAnim=0;const h=player.hp;hurt(3,e);return h-player.hp;};const a=go(false),b=go(true);return [a,b,b/a];})()`);check('실제로 맞았을 때도 더 아픔',r[0]>0&&r[2]>1.05&&r[2]<1.2,r);}
 // ── 큰 기술 뒤 빈틈
 /* 1-1 "한 명씩, 검사도 고치기": 새 싸움(R4093)으로 싸우는 보스는 제 빈틈을 따로 가진다(qa/r4097/duel-check). 여기서는 옛 방식의 보스로 이 규칙만 본다 */run(`window.__STORYWORLD_BOSS_DUEL_R4093__?.set(false);/* 앞 검사 동안 쓴 기술의 빈틈이 아직 걸려 있으면 '겹치지 않게' 규칙이 새 빈틈을 막는다 → 규칙을 끈 채 6초를 흘려 비운다 */PACE.set({on:false});for(let i=0;i<360;i++){player.hp=maxHP();FOE().hp=FOE().maxHp;tick(1/60);}PACE.set({on:true});player.hp=maxHP();tick(1/60);0`);
 {const r=run(`(()=>{const e=FOE(),M=window.__STORYWORLD_BOSS_SKILL_MIX_R1465__;PACE.set({on:true});e.attack=null;e.rangedWindup=0;e.rest=0;e.r1640Quiet=0;/* 앞 검사에서 던지던 동작이 남아 있으면 그만큼 밀린다 */e.r61BusyUntil=0;delete e.r61Action;const t0=time;M.note('unique',e,'r1346-signature',time);let from=null,to=null,atk=0,pose=0;e.r2360Open=0;for(let i=0;i<60*5;i++){player.hp=maxHP();e.hp=e.maxHp;tick(1/60);if(e.rest>0){from??=time;to=time;if(e.r2360Open>time-.05)pose++;else pose-=99;if(e.attack||e.rangedWindup>0)atk++;}}return {from:from&&from-t0,len:from&&to-from,atk,pose,open:PACE.inspect().stats.opens};})()`);check('고유 스킬을 쓴 뒤 '+T.open+'초쯤 멈춰 섬',r.from>0&&r.from<4&&near(r.len,T.open,.15)&&r.atk===0&&r.pose>0,r);}
 {const r=run(`(()=>{const e=FOE(),M=window.__STORYWORLD_BOSS_SKILL_MIX_R1465__,n=()=>PACE.inspect().stats.opens;const a=n();for(let k=0;k<5;k++)M.note('unique',e,'x',time);for(let i=0;i<60*4;i++){player.hp=maxHP();e.hp=e.maxHp;tick(1/60);}return n()-a;})()`);check('연달아 써도 빈틈은 겹쳐 쌓이지 않음',r<=1,r);}
 {const r=run(`(()=>{const e=FOE(),M=window.__STORYWORLD_BOSS_SKILL_MIX_R1465__;PACE.set({on:false});e.rest=0;const a=PACE.inspect().stats.opens;M.note('unique',e,'x',time);for(let i=0;i<60*4;i++){player.hp=maxHP();e.hp=e.maxHp;tick(1/60);}PACE.set({on:true});return PACE.inspect().stats.opens-a;})()`);check('끄면 빈틈도 없음',r===0,r);}
 // ── 그대로여야 하는 곳
 const OUT=`({cool:PACE.cool(),basic:PACE.basic(),boss:PACE.boss(FOE())})`,one=r=>r.cool===1&&r.basic===1&&r.boss===1;
 const swap=(name,v)=>run(`(()=>{const K='${name}',o=window[K];window[K]={...(o||{}),...${v}};try{return ${OUT};}finally{window[K]=o;}})()`);
 {const r=swap('__STORYWORLD_SURVIVAL_R600__','{active:()=>true}');check('무한생존은 그대로',one(r),r);}
 {const r=swap('__STORYWORLD_TOWER_R1431__','{here:()=>true}');check('무한의 탑은 그대로',one(r),r);}
 {const r=swap('__STORYWORLD_CINEMA_MODE_R370__','{prefs:()=>({on:true})}');check('영화 모드는 그대로',one(r),r);}
 {const r=swap('__STORYWORLD_COOP_SIM_R62__',"{mode:()=>'host'}");check('함께하기는 그대로',one(r),r);}
 {const r=run(`(()=>{const o=room.samongR103;room.samongR103={key:'S-01'};const b=FOE(),s=b.spawnState;try{const boss=${OUT};b.spawnState='hidden';const pack=({cool:PACE.cool(),basic:PACE.basic(),boss:1});return {boss,pack};}finally{b.spawnState=s;if(o===undefined)delete room.samongR103;else room.samongR103=o;}})()`);check('사몽의 몹 떼는 그대로, 사몽 보스전은 바뀜',one(r.pack)&&r.boss.cool===T.cool&&r.boss.basic>1&&r.boss.boss===T.boss,r);}
 // ── 저장·끄기·시간 되감기
 {const r=run(`(()=>{PACE.set({on:false});const v=JSON.parse(localStorage.getItem('storyworld.r2360.pace'));const off=${OUT};PACE.set({on:true});return [v.on,off];})()`);check('끄기는 저장되고 모두 원래 값',r[0]===false&&one(r[1]),r);}
 {const r=run(`(()=>{const e=FOE();window.__STORYWORLD_BOSS_SKILL_MIX_R1465__.note('unique',e,'x',time);const t=time;time=Math.max(1,t-500);for(let i=0;i<30;i++)tick(1/60);const w=PACE.inspect();time=t;return [e.rest>5,w.stats.errors];})()`);check('시간이 되돌아가도 멈춘 채 남지 않음',r[0]===false&&r[1]===0,r);}
 const x=run('PACE.inspect()');check('오류 없음',x.stats.errors===0,[x.stats,x.lastError]);
 console.log(JSON.stringify({passed,failed}));process.exit(failed?1:0);
})().catch(e=>{console.error(e.stack);process.exit(1);});
