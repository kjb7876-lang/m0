// R4015 실제 엔진 검사: 좁은 구역(S02-3, RD-7)에서 줄(row)로 오는 무리가 시작값(난수)과 상관없이 늘 한 줄로 읽히는가.
// 석상을 빼며 난수 차례가 바뀌자 r1677-play-check 의 '한 줄로 읽힌다'가 떨어져 찾은 옛 버그(앞 무리에 막힌 몹이 한 마리씩 흩어짐). 재는 법과 기준은 r1677 과 같고, 셋 가운데 셋을 요구한다. 그림·손맛 검증은 아니다.
'use strict';const {openGame}=require('../r1672/real-engine.cjs');const seed=+(process.argv[2]||51);let bad=0;
(async()=>{const g=await openGame({seed}),{run,skip}=g;await g.settle();const J=s=>JSON.parse(run(`JSON.stringify(${s}??null)`));run('hitEnemy=function(){}');
 for(const [z,m] of [['sz115-S02-3',6],['sz115-RD-7',7]]){let ok=false;for(let k=0;k<4&&!ok;k++){g.h.context.__z=z;run('window.__p=__STORYWORLD_SAMONG_R103__.goZone(__z)');for(let i=0;i<40;i++){await g.rest();g.pump(.05);skip();}ok=run('room.samongR103?.zone')===z;}
  run('window.__seen=new WeakSet(room.enemies);window.__lines=[];window.__cur=[]');
  for(let i=0;i<270;i++){run('player.hp=maxHP();tick(1/30)');g.pump(1/30);skip();if(i%5===4)await g.rest();run(`(()=>{for(const e of room.enemies)if(e.samongSurvival&&!e.boss&&!e.midboss&&!__seen.has(e)){__seen.add(e);__cur.push([e.x,e.y]);}while(__cur.length>=${m})__lines.push(__cur.splice(0,${m}));})()`);}
  const w=J('__lines.slice(0,3)').map(l=>{const N=l.length,mx=l.reduce((a,q)=>a+q[0],0)/N,my=l.reduce((a,q)=>a+q[1],0)/N;let a=0,b=0,c=0;for(const q of l){const x=q[0]-mx,y=q[1]-my;a+=x*x;b+=x*y;c+=y*y;}const t=(a+c)/2/N,d=Math.sqrt(((a-c)/2/N)**2+(b/N)**2);return[+Math.sqrt(t+d).toFixed(2),+Math.sqrt(Math.max(0,t-d)).toFixed(2)];});
  const good=w.filter(([l,t])=>t<=.95&&l>=1.6&&l>=t*2).length,pass=ok&&w.length===3&&good===3&&!run('__STORYWORLD_DREAM_PRESS_R1677__.inspect().stats.errors');if(!pass)bad++;console.log((pass?'PASS ':'FAIL ')+z+' 시작값 '+seed+' [길이,두께] '+JSON.stringify(w));}
 process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
