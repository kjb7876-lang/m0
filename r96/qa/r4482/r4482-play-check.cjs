'use strict';
/* R4482 무대가 없는 모드(무한생존·함께하기)에서도 보스가 새 방식으로 싸우는지. 진짜 엔진을 Node 에서 돌린다. 그림·손맛·실제 여러 사람 접속 검증은 아니다.
 * 쓰는 법: node r4482-play-check.cjs surv|coop|off|other (없으면 모두 차례로) */
const path=require('path'),{spawnSync}=require('child_process'),{openGame}=require('../r1672/real-engine.cjs');
const ONLY=process.argv[2];let n=0,bad=0;const T=(c,m)=>{n++;if(!c)bad++;console.log((c?'✓ ':'✗ ')+m);},D='__STORYWORLD_BOSS_DUEL_R4093__',V='__STORYWORLD_SURVIVAL_R600__';
if(!ONLY){let r=0;for(const k of ['surv','coop','off','other']){const q=spawnSync(process.execPath,[__filename,k],{stdio:'inherit'});r|=q.status?1:0;}process.exit(r);}
(async()=>{const g=await openGame({seed:7,cheat:false,journey:false}),{run}=g;
 const wait=async p=>{let d=0,er=null;Promise.resolve(p).then(()=>d=1,e=>{d=1;er=e;});for(let i=0;i<6000&&!d;i++){g.pump(.05);await g.rest();}if(er)throw er;};
 if(ONLY==='off')run(`${D}.set(false)`);
 await wait(run(`${V}.start('hwando','normal')`));await wait(run(`${V}.qaGo(${V}.wings.S().ids.${ONLY==='other'?"findIndex(z=>/^ep1b|^u2/.test(z)&&!Object.keys(window.__STORYWORLD_BOSS_DUEL_R4093__.pure.BOSSES).some(k=>k==='mb-'+z||k===z.replace('ep1','')+'-boss'))"/* 아직 표에 없는 첫 지역: 넓힐수록 뒤로 옮겨 간다 */:"indexOf('ep1b02')"})`));
 run(`${V}.skipNarration();${V}.qaBossIn()`);run(`window.__e=room.enemies.find(e=>e.r600Boss&&e.nativeId==='b02-boss')||room.enemies.find(e=>e.r600Boss);window.__row=(${D}.pure.BOSSES['b02-boss']||{}).moves`);
 T(run('!!window.__e&&window.__e.hp>0'),'무한생존에 보스가 나옴 '+run('window.__e?.name'));
 if(ONLY==='coop')run(`(()=>{const C=__STORYWORLD_COOP_SIM_R62__,p2={...player,id:'coop-b',coopIdR62:'b',x:player.x,y:player.y};window.__p2=p2;window.__who=[];const me=player;
  window.__STORYWORLD_COOP_SIM_R62__=Object.freeze({...C,mode:()=>'host',isHost:()=>true,livingPlayers:()=>[me,p2].filter(p=>p.hp>0),targetFor:e=>p2,withPlayer(p,f){const o=player;window.__who.push(p.id||'me');player=p;try{return f();}finally{player=o;}}});return 1})()`);
 /* 초당 피해 상한(R600)이 시험용으로 낮춘 체력을 되돌리므로 이 검사에서만 체력을 보통 값으로 둔다 */run(`{const e=window.__e,h=e.hp;Object.defineProperty(e,'hp',{configurable:true,enumerable:true,writable:true,value:h});}window.__hp0=window.__e.hp;window.__n={};window.__c=null;window.__own=0;window.__k=0;window.__hx={};window.__take=null;{const o=hurt;hurt=function(d,s){const h=player.hp,r=o.apply(this,arguments);if(h>player.hp){const k=s===window.__e?'boss':(s?.kind||s?.type||s?.name||'?');window.__hx[k]=(window.__hx[k]||0)+h-player.hp;}return r;};}`);
 const turn=async(sec,hp)=>{for(let i=0;i<30*sec;i++){run(`(()=>{const p=window.__p2||player;if(p!==player){player.hp=maxHP();}p.hp=maxHP();const e=window.__e;room.enemies=room.enemies.filter(q=>q===e);if(window.__p2){player.x=e.x+9;player.y=e.y;/* 진짜 함께하기에서는 방장이 손님의 무적 시간을 줄인다(remoteStep) */p.invincible=Math.max(0,p.invincible-1/30);}
   e.hp=e.maxHp*${hp};const d=Math.hypot(e.x-p.x,e.y-p.y);if(d>2){const k=Math.min(.12,d-1.8)/d,x=p.x+(e.x-p.x)*k,y=p.y+(e.y-p.y)*k;if(!blocked(x,y,.3)){p.x=x;p.y=y;}else{for(let i=0;i<16;i++){const a=i*.393,X=e.x+Math.cos(a)*1.9,Y=e.y+Math.sin(a)*1.9;if(!blocked(X,Y,.3)){p.x=X;p.y=Y;break;}}}}
   tick(1/30);const a=e.attack;if(a&&a!==window.__c){const k=a.r4093?.move||'old';window.__n[k]=(window.__n[k]||0)+1;(window.__s||=[]).push(time);}window.__c=a;window.__k++;if(${D}.owns(e))window.__own++;})()`);g.pump(1/30);if(i%5===4)await g.rest();}};
 await turn(28,.97);const window0=run('(()=>{const s=window.__s||[];window.__s=[];return (s.at(-1)-s[0])/Math.max(1,s.length-1)})()');const N=run('({...window.__n})'),own=run('window.__own/window.__k'),H=run('({...window.__hx})');console.log('  공격',JSON.stringify(N),'쥔 몫',own.toFixed(2),'맞은 피해',JSON.stringify(H),'영웅 체력',run('maxHP()'));
 if(ONLY==='off'||ONLY==='other'){T(own===0,ONLY==='off'?'끄면 예전 싸움 그대로':'표가 없는 보스는 예전 싸움 그대로');T(!N.chop&&!N.sweep&&!N.twin&&!N.crush,'새 동작이 섞이지 않음');T(run(`${D}.inspect().stats.errors`)===0,'오류 없음');}
 else{T(own>.9,'싸움 내내 새 방식이 보스를 쥠');T(!N.old,'예전 공격이 섞이지 않음');T(['chop','sweep','twin','crush'].filter(k=>N[k]).length>=3,'여러 동작으로 직접 침');
  const all=Object.values(H).reduce((a,b)=>a+b,0);T(H.boss/all>.7,'받는 피해의 70% 이상이 눈에 보이는 직접 공격 '+(H.boss/all).toFixed(2));
  T(H.boss/28<run('maxHP()')*.12,'가만히 맞아도 한순간에 죽지 않음(초당 체력의 '+(H.boss/28/run('maxHP()')*100).toFixed(1)+'%)');
  /* 이 모드의 체력과 피해 상한은 따로 맞춰져 있으므로 보스가 받는 피해는 바꾸지 않는다 */const k=run(`(()=>{const e=window.__e;const f=on=>{${D}.set(on);e.hp=e.maxHp;const o=Math.random;Math.random=()=>.5;let h=e.hp;try{hitEnemy(e,40);}finally{Math.random=o;}const d=h-e.hp;e.hp=e.maxHp;return d;};const a=f(false),b=(f(true),tick(1/30),f(true));return [a,b]})()`);T(k[0]>0&&Math.abs(k[1]/k[0]-1)<.05,'보스가 받는 피해는 예전과 같음 '+k.map(v=>v.toFixed(1)).join('/'));
  await turn(1,.5);T(run('__STORYWORLD_BOSS_FURY_R4480__.stage(window.__e)')===1,'체력이 깎이면 둘째 국면');const gap=()=>run('(()=>{const s=window.__s||[];window.__s=[];return (s.at(-1)-s[0])/Math.max(1,s.length-1)})()');const g0=window0;await turn(20,.5);const g1=gap();T(g1<g0*.85,'둘째 국면에서는 더 몰아침: 치는 사이 평균 '+g0.toFixed(2)+'초에서 '+g1.toFixed(2)+'초로');
  if(ONLY==='coop'){T(run('window.__who.length')>100,'가장 가까운 사람을 노림');T(run('Math.hypot(window.__e.x-window.__p2.x,window.__e.y-window.__p2.y)')<4,'그 사람 곁에서 싸움');}
  T(run(`${D}.inspect().stats.errors`)===0,'오류 없음 '+(run(`${D}.inspect().lastError`)||''));}
 console.log(`${n-bad}/${n} ${ONLY}`);process.exit(bad?1:0);})().catch(e=>{console.error(e.stack.slice(0,900));process.exit(1);});
