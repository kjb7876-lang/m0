'use strict';
// R663(스킬 성장)을 꺼 둔 기기에서도 네 기술이 똑같이 +30%. 전에는 Q 만 늘고 W·E·R 은 그대로라 평타 배율과 어긋났다(제미나이·닷츠 확인 요청 2026-12-25).
//  R663 은 읽힐 때 저장값만 보므로 게임 스크립트가 돌기 전에 적어 둔다. 실제 빌드(site)를 Node 에서 돌린다.
//  qa/harness.cjs 는 CI 가 고정본(prepare-r96-ci.py)으로 덮으므로 고치지 않고, 게임 칸(vm context)이 만들어지는 순간에 넣는다.
const vm=require('vm'),create=vm.createContext;vm.createContext=(s,...a)=>{if(s&&s.localStorage)s.localStorage.setItem('storyworld.r663.skillgrowth','{"on":false}');return create.call(vm,s,...a);};
const {openGame}=require('../r1672/real-engine.cjs');let passed=0,failed=0;const check=(m,ok,d)=>{console.log((ok?'PASS ':'FAIL ')+m+(ok?'':' '+JSON.stringify(d)));ok?passed++:failed++;},near=(a,b,t=.02)=>Math.abs(a-b)<=t;
(async()=>{const {run,skip,settle}=await openGame({seed:7});await settle();
 await run("enterRegion('last305',null,{layer:'STORY',travel777R72:true,noStory:true,difficultyR63:'normal'})");await new Promise(r=>setImmediate(r));skip();
 run("globalThis.PACE=window.__STORYWORLD_COMBAT_PACE_R2360__;globalThis.CALM=()=>{player.hp=maxHP();player.ego=0;player.samong=0;};0");
 const cool=run('PACE.TUNE.cool');check('R663 이 꺼져 있고 R2360 은 도는 중',run('window.__STORYWORLD_SKILL_GROWTH_R663__.inspect().on')===false&&run('PACE.active()')===true);
 const q=run(`(()=>{const go=on=>{PACE.set({on});player.hero='hwando';player.specialCD=99;for(let i=0;i<75;i++){CALM();tick(1/30);}for(let i=0;i<200;i++){CALM();player.specialCD=0;special();if(player.specialCD>0)return player.specialCD;tick(1/30);}return NaN;};const a=go(false);return go(true)/a;})()`);check('Q +30%',near(q,cool),q);
 for(const s of ['w','e','r']){const r=run(`(()=>{const go=on=>{PACE.set({on});const k='hwando:${s}';player.storyWER={ready:{},buffs:{}};tick(1/60);const t=time;player.storyWER.ready[k]=t+10;tick(1/60);let b=player.storyWER.ready[k]-t;const a=b;for(let i=0;i<20;i++){CALM();tick(1/60);b=Math.max(b,player.storyWER.ready[k]-t);}return [a,b];};return [go(false),go(true)];})()`);
  check(s.toUpperCase()+' +30%, 한 번만. 박자를 끄면 원래 값',near(r[0][0],10,.05)&&near(r[0][1],10,.05)&&near(r[1][0],10*cool,.05)&&near(r[1][1],10*cool,.05),r);}
 const c=run(`(()=>{const v=()=>['q','w','e','r'].map(s=>window.__STORYWORLD_SKILL_GROWTH_R663__.scale(s).cool);PACE.set({on:false});const a=v();PACE.set({on:true});return [a,v()];})()`);check('미카엘라·기억사수가 묻는 배율: 박자 몫만',c[0].every(x=>x===1)&&c[1][0]===1&&c[1].slice(1).every(x=>near(x,cool)),c);
 const o=run("window.__STORYWORLD_SKILL_GROWTH_R663__.scale('e')");check('꺼 둔 피해·범위·잠금은 그대로 꺼져 있음',o.power===1&&o.range===1&&o.locked===false,o);
 console.log(JSON.stringify({passed,failed}));process.exit(failed?1:0);})().catch(e=>{console.error(e.stack);process.exit(1);});
