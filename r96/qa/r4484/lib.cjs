'use strict';
/* 고유 특성 검사(R4484~)가 함께 쓰는 짧은 말들 */
const D='window.__STORYWORLD_BOSS_DUEL_R4093__',R='window.__STORYWORLD_BOSS_TRAIT_R4448__',SC='window.__STORYWORLD_BOSS_SCENES_R2951__',N='window.__STORYWORLD_SCENE_ATTACKS_R3050__';
const PARRY=`(()=>{const a=window.__e.attack;player.guard=false;if(a?.r4093&&!a.committed){const l=a.castWindup150-a.elapsed;if(l<.1&&l>0){player.guard=true;player.parry=.25;}}})()`;
const lib=({run,play,T,G})=>{const L={st:()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold:()=>run('window.__e.hp=window.__e.maxHp*.97'),cut:v=>run(`hitEnemy(window.__e,window.__e.maxHp*${v},{})`),
 /* 97%에서 한 칼을 베고 들어간 피해(최대 체력의 몫) */hit:v=>run(`(()=>{const e=window.__e,h=e.hp=e.maxHp*.97;hitEnemy(e,e.maxHp*${v},{});return (h-e.hp)/e.maxHp})()`),
 n:(where,kind)=>run(`${SC}.kit.${where}.filter(q=>q.kind==='${kind}'&&q.life===Infinity).length`),open:()=>run(D+'.inspect().open'),busy:()=>run('!!window.__e.attack'),now:()=>run(N+'.kit.now()?.name'),
 shut:()=>run('(()=>{const a=window.__e.attack;return !!a?.r4093&&a.elapsed>.15&&a.elapsed<.6})()'),
 atShut:async(f,each)=>{let r=null;await play(16,()=>{L.hold();each?.();if(!L.shut())return true;r=f();return false;});return r;},
 parry:async(sec=60,each=()=>true)=>{let ok=false;await play(sec,()=>{L.hold();if(!each())return true;run(PARRY);ok=run(D+'.inspect().stagger')>.8;return !ok;});run('player.guard=false');return ok;},
 skills:()=>run("player.level=30;for(const k of 'QWER')window.__STORYWORLD_PROGRESSION_R62__.state(player).ranks['skill'+k+'R663']=1;player.specialCD=0;player.storyWER=player.storyWER||{ready:{},buffs:{}};for(const k of ['w','e','r'])player.storyWER.ready[player.hero+':'+k]=0"),
 use:k=>run("player.storyWER.ready[player.hero+':"+k+"']=time+8"),unuse:()=>run("for(const k of ['w','e','r'])player.storyWER.ready[player.hero+':'+k]=0"),
 end:k=>T(L.st().errors===0,'오류 없음 '+L.st().lastError),is:k=>T(L.st().trait===k,'고유 특성 '+L.st().trait)};return L;};
const TIP={chop:1.9,sweep:2,twin:[1.9,2],crush:2.2};/* 새 몸을 받기 전 어림값 */
const go=pick=>{/* 국면이 바뀌는 장면이 끝난 뒤부터 잰다 */const own=pick.extra;pick.extra=async q=>{await q.play(8,()=>q.run(SC+".inspect().mode!=='fight'"));await q.play(.6);await own(q);};require('../r4097/duel-check.cjs')(pick);};
module.exports={D,R,SC,N,PARRY,lib,TIP,go};
