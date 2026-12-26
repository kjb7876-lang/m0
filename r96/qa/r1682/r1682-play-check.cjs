// R1682 바닥이 답한다 — 진짜 엔진(빌드된 게임 전체)으로 도는 검사. 화면(GPU) 검증은 아니다.
const {openGame}=require('../r1672/real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push({n,p:!!p});console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,900)));};
(async()=>{const g=await openGame(),{h,run,go,step,warp,free}=g,A=()=>h.context.window.__STORYWORLD_GROUND_ANSWER_R1682__;ok('빌드된 게임에 실려 있다',!!A());if(!A()){process.exit(1);}
 ok('R1340 의 고르기를 감쌌다',run('window.__STORYWORLD_MELEE_HITFX_R1340__.r1682===true'));
 await g.settle();h.context.__log=[];run('(()=>{const X=window.__STORYWORLD_PIXELFX_R163__;window.__STORYWORLD_PIXELFX_R163__={...X,play(n,x,y,o){__log.push([n,x,y,o&&o.k,o&&o.alpha,!!(o&&o.tint)]);return X.play(n,x,y,o);}};})()');
 /* 777 영웅은 다가온 적을 끝없이 밀어내 적이 칠 틈이 없다 → 보는 동안 영웅의 타격만 멈춘다 */h.context.__mute=true;run('(()=>{const b=hitEnemy;hitEnemy=function(e,a,...r){return __mute?false:b.call(this,e,a,...r);};})()');
 /* 땅을 치지 않는 적(사냥개 등)이 그 12초 안에 달려와 물면 R1684 의 제 조각이 따로 남아 섞인다 → 보는 동안 땅을 치지 않는 적의 타격도 멈춘다 */run('(()=>{const b=hurt;hurt=function(n,e,...r){return __mute&&e&&window.__STORYWORLD_MELEE_HITFX_R1340__.classify(e)!=="ground"?false:b.call(this,n,e,...r);};})()');
 // ① 땅을 치는 적이 진짜로 칠 때 그 바닥이 튄다
 for(const [z,m] of [['dist02','mud'],['dist05','ash'],['ep1b09','snow'],['ep1b02','wood'],['ep1b04','clay'],['u201','metal'],['kair04','sand'],['ep1b08','stone']]){await go(z);await step(1.2);const mat=A().matOf();h.context.__log.length=0;const got=new Map(),burst=[];
  const L=run("room.enemies.filter(e=>e.hp>0&&!e.boss&&window.__STORYWORLD_MELEE_HITFX_R1340__.classify(e)==='ground'&&(!e.r1231||e.r1231.phase==='melee'))");/* 같은 종류라도 R1214b 가 '쏘는 역할'로 정한 적은 물러나 쏘므로 뺀다 */let e=null;const en=run('room.exploration.entry');
  /* R2680 뒤로 먼 적은 달려오지 않으므로, 아직 숨어 있는 중간보스보다 나와 있는 적 곁에 먼저 선다 */const out=e=>e.spawnState==='active'?0:1;for(const q of [...L].sort((a,b)=>out(a)-out(b)||Math.hypot(a.x-en.x,a.y-en.y)-Math.hypot(b.x-en.x,b.y-en.y))){let p=null;for(let a=0;a<16&&!p;a++){const c={x:q.x+Math.cos(a*.3927)*1.2,y:q.y+Math.sin(a*.3927)*1.2};if(free(c.x,c.y))p=c;}if(p){e=q;await warp(p.x,p.y);break;}}
  const want=m==='stone'?'mob-r1340-stone':'mob-r1682-'+m;let n=0;if(e)await step(12,()=>{for(const q of run('room.enemies'))if(q.hp>0)q.hp=q.maxHp;for(const l of A().inspect().hits)got.set(l.at+'|'+l.x,l.name);{const V=run('window.__STORYWORLD_VFX_R98__.active()').filter(b=>b.kind==='impact');for(const q of run('room.enemies')){const a=q.attack,f=a?.footprint154;if(!f||!A().took(a))continue;const b=V.find(b=>b.x===f.x&&b.y===f.y);if(b)burst.push(!!b.held);}}n=[...got.values()].filter(l=>l===want).length;return n<2;});
  const G=[...got.values()],over=h.context.__log.filter(l=>/^mob-(r1682|r1340-stone|coast)/.test(l[0]));ok(`① ${z}: 땅을 치면 ${m} 이 튄다(몸 위에 얹던 그림과 어디서나 같던 꽃 불꽃은 쉰다)`,mat===m&&n>=1&&G.every(l=>l===want)&&!over.length&&burst.length>0&&burst.every(Boolean),{mat,near:L.length,G,over,burst:burst.slice(0,5),I:A().inspect()});}
 // ② 달리는 발밑
 for(const [z,soft] of [['dist00',true],['ep1b09',true],['kair01',true],['murder01',true],['ep1b02',false],['u201',false]]){await go(z);await step(1.2);const en=run('room.exploration.entry');await warp(en.x,en.y);run('guide=true');let most=0,seen=0;const at0=A().inspect().stats.steps;await step(5,()=>{const c=A().inspect().steps;most=Math.max(most,c);if(c)seen++;});run('guide=false');const made=A().inspect().stats.steps-at0;
  ok(`② ${z}: 달리면 ${soft?'그 바닥이 발밑에서 인다(스물넷 아래)':'예전 먼지 그대로다'}`,soft?made>=6&&most<=24&&seen>10:made===0&&most===0,{made,most,seen,I:A().inspect()});}
 // ③ 끄면 예전 그대로
 {await go('dist00');await step(1);A().set(false);run('guide=true');const a=A().inspect().stats.steps;await step(3);ok('③ 끄면 발밑이 예전 먼지로 돌아간다',A().inspect().stats.steps===a&&A().inspect().steps===0);A().set(true);run('guide=false');}
 ok('오류가 없다',A().inspect().stats.errors===0,A().inspect());
 const bad=checks.filter(c=>!c.p).length;console.log(`R1682 play ${checks.length-bad}/${checks.length} 통과`);process.exit(bad?1:0);
})().catch(e=>{console.error('FAIL',e);process.exit(1);});
