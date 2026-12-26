// R1698 실제 엔진 검사: 난수를 정해 놓고 꿈 무리를 여러 번 세워, 새로 서는 몹이 이미 선 몹과 겹치지 않는지 본다. 그림·GPU·손맛 검증은 아니다.
'use strict';
const {openGame}=require('../r1672/real-engine.cjs');
let bad=0,n=0;const ok=(name,c,d='')=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+name+(c||d===''?'':' :: '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,500)));};
(async()=>{const g=await openGame(),{run,skip}=g;await g.settle();const J=s=>JSON.parse(run(`JSON.stringify(${s}??null)`));
const go=async z=>{g.h.context.__z=z;run('window.__p=__STORYWORLD_SAMONG_R103__.goZone(__z)');for(let i=0;i<40;i++){await g.rest();g.pump(.05);skip();}return run('room.samongR103?.zone')===z;};
const step=async(sec,each)=>{const N=Math.round(sec*30);for(let i=0;i<N;i++){run('player.hp=maxHP();tick(1/30)');g.pump(1/30);skip();if(i%5===4)await g.rest();if(each&&each(i)===false)return i;}return N;};
run('window.__hk=hitEnemy;hitEnemy=function(){}');
ok('들어감',await go('sz115-S01-2'));await step(5);
const SEEDS=(process.env.SEEDS||'2,5,8').split(',').map(Number),sum={};
for(const seed of SEEDS){let a=seed*2654435761>>>0;g.h.context.__rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};run('Math.random=__rnd');
 for(const z of ['sz115-S04-3','sz162-S-05-B']){let in_=false;for(let i=0;i<4&&!in_;i++)in_=await go(z);if(!in_){ok(z+' 들어감',false);continue;}
  run('window.__seen=new WeakSet(room.enemies)');let all=0,on=0,wall=0,far=0;
  await step(5,()=>{const r=J(`(()=>{const l=room.enemies.filter(e=>e.samongSurvival&&e.hp>0),f=l.filter(e=>!__seen.has(e)),o=l.filter(e=>__seen.has(e));for(const e of f)__seen.add(e);return[f.length,f.filter(e=>o.some(q=>Math.hypot(q.x-e.x,q.y-e.y)<1.1)).length,f.filter(e=>blocked(e.x,e.y,.3,room)).length,f.filter(e=>Math.hypot(player.x-e.x,player.y-e.y)>15).length];})()`);all+=r[0];on+=r[1];wall+=r[2];far+=r[3];});
  const s=sum[z]=sum[z]||{all:0,on:0};s.all+=all;s.on+=on;ok(`${z} 씨앗 ${seed}: 열에 하나보다 적게 겹친다`,all>=16&&on<=all*.1,[all,on]);ok(`${z} 씨앗 ${seed}: 벽 속이나 화면 밖에 서지 않는다`,!wall&&!far,[wall,far]);}
 await go('sz115-S01-2');await step(2);}
const st=J('__STORYWORLD_DREAM_PRESS_R1677__.inspect()');ok('무리 코드에 오류가 없다',st.stats.errors===0,st.lastError);
console.log('겹침',JSON.stringify(sum));console.log(`R1698 play ${n-bad}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
