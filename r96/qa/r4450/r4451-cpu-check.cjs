'use strict';
/* R4451 붉은 하이힐의 서윤(ep1b05)을 둘만의 싸움으로. 약속은 r4097/duel-check.cjs, 닿는 거리는 보스 동작 스레드가 게임 키로 잰 값.
 *  밀당: 두 번 치면 등의 실이 서윤을 뒤로 멀리 끌어갔다가(치지 못함) 확 당겨 영웅에게 날려 보낸다(덮치기). 그 뒤 실이 느슨해져 오래 빈다. 정본 "그녀를 멀리 밀어냈다가 사랑을 내세워 다시 불렀고". */
const D='window.__STORYWORLD_BOSS_DUEL_R4093__',R='window.__STORYWORLD_BOSS_TRAIT_R4448__',SC='window.__STORYWORLD_BOSS_SCENES_R2951__',TIP={chop:1.73,sweep:1.96,twin:[1.99,1.84],crush:1.89};
require('../r4097/duel-check.cjs')({zone:'ep1b05',id:'b05-boss',keep:'무대 장면 공격',tips:TIP,extra:async({run,play,T})=>{
 T(/서윤/.test(run('window.__e.name')),'서윤으로 잰 것 '+run('window.__e.name'));const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold=()=>run('window.__e.hp=window.__e.maxHp*.97');T(st().trait==='tug','고유 특성 밀당 '+st().trait);
 const L=[];let stay=null,cur=null,far=0,away=0,hitAway=0,lift=0,sag=0,jump=0,pos=null,was='';const c0=st().tugs;
 await play(55,()=>{hold();const s=st();/* 검사 틀은 영웅을 보스 쪽으로 걷게 한다. 끌려가고 날아오는 동안에는 제자리에 세워 거리를 잰다 */if(s.away||s.pull){if(stay)run(`player.x=${stay[0]};player.y=${stay[1]}`);else stay=JSON.parse(run('JSON.stringify([player.x,player.y])'));}else stay=null;const q=JSON.parse(run(`(()=>{const e=window.__e,a=e.attack,H=${SC}.kit.things.find(q=>q.kind==='hand');return JSON.stringify({t:time,x:e.x,y:e.y,d:Math.hypot(e.x-player.x,e.y-player.y),id:a?.r4093?a.id:null,m:a?.r4093?.move,rec:a?.r4093?.recovery,W:a?.castWindup150,tug:${SC}.kit.S.tug||0,bond:!!window.__STORYWORLD_BOSS_FURY_R4480__.bond()})})()`));
  if(q.id&&q.id!==cur)L.push({...q,pull:s.pull,d0:q.d});if(q.id&&L.length)L.at(-1).d1=q.d;cur=q.id;if(s.away){away++;far=Math.max(far,q.d);if(q.id)hitAway++;}lift=Math.max(lift,q.tug);sag=Math.min(sag,q.tug);if(pos&&!q.id)jump=Math.max(jump,Math.hypot(q.x-pos[0],q.y-pos[1]));pos=[q.x,q.y];return true;});
 const pulls=L.filter(q=>q.pull),W0=JSON.parse(run(`JSON.stringify(Object.fromEntries(Object.entries(${D}.pure.BOSSES['b05-boss'].moves).map(([k,m])=>[k,[m.windup+m.active/2,m.recovery]])))`));
 console.log('  차례',L.map(q=>(q.pull?'당겨져 ':'')+q.m).join(' '));T(st().tugs-c0>=3,'55초에 세 번 넘게 당겨짐 '+(st().tugs-c0));T(far>=3.2&&far<=5,'실이 뒤로 멀리 끌어감 '+far.toFixed(2)+'칸');T(hitAway===0&&away>20,'끌려가는 동안에는 치지 않음 '+hitAway+' / '+away);
 T(pulls.length>=3&&pulls.every(q=>q.m==='crush'),'확 당겨져 덮침 '+pulls.map(q=>q.m));T(pulls.filter(q=>q.d0>=2.8&&q.d1<=q.d0-1).length>=pulls.length-1,'먼 데서 영웅 앞까지 날아옴 '+pulls.map(q=>q.d0.toFixed(1)+'→'+q.d1.toFixed(1)));
 T(pulls.every(q=>q.rec>=W0.crush[1]+.7),'당겨진 뒤에는 실이 느슨해 더 오래 빔 '+pulls.map(q=>(q.rec-W0.crush[1]).toFixed(2)));T(L.every(q=>Math.abs(q.W-W0[q.m][0])<.02),'예고는 늘 같음');T(jump<.45,'순간이동처럼 튀지 않음 한 장면 '+jump.toFixed(2)+'칸');
 T(lift>.5&&sag<-.5,'등의 실과 손이 뒤로 당겼다 느슨해지는 것이 보임 '+lift.toFixed(2)+' '+sag.toFixed(2));
 // 받아치면 밀당이 처음부터
 let par=null;await play(40,()=>{hold();if(par)return false;const s=st();if(s.pull)run(`(()=>{const a=window.__e.attack;if(a?.r4093&&!a.committed){const l=a.castWindup150-a.elapsed;if(l<.1&&l>0){player.guard=true;player.parry=.25;}}})()`);if(run(D+'.inspect().stagger')>.8&&s.n!==undefined){par=s;return false;}return true;});run('player.guard=false');T(par&&!par.pull&&par.n===0,'당겨진 덮치기를 받아치면 무너지고 처음부터 '+JSON.stringify(par&&[par.n,par.pull]));
 T(st().errors===0,'오류 없음 '+st().lastError);
}});
