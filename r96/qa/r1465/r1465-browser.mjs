// R1465 헤드리스 브라우저 검사(GPU·실기기·손맛은 미검증): 실제 엔진에서 보스 고유 스킬이 변주되며 공용 운석보다 자주 쓰이는지, 오류 없는지 + 장면 스크린샷.
//  SW_URL(기본 http://127.0.0.1:4410/m0/) 에 빌드 결과를 올려 두고 node r96/qa/r1465/r1465-browser.mjs. 게임 시간 기준으로 기다린다(헤드리스는 실제 시간보다 느림).
import {chromium,boot,go} from '../r444/lib.mjs';import fs from 'node:fs';
const OUT=process.env.R1465_OUT||'/tmp/r1465-shots';fs.mkdirSync(OUT,{recursive:true});const SECS=+(process.env.R1465_SECS||60);
const CASES=[['dist00','dist00-boss'],['dist06','dist06-boss'],['ep1b08','b08-boss'],['ep1b03','mb-ep1b03'],['ep1b04','mb-ep1b04'],['ep1b05','b05-boss']].filter(c=>!process.env.R1465_ONLY||c[0]===process.env.R1465_ONLY);
let fail=0;const ok=(n,c,d)=>{console.log((c?'PASS ':'FAIL ')+n+(d!==undefined?' '+JSON.stringify(d).slice(0,400):''));if(!c)fail++;};
const b=await chromium.launch();
for(const [zone,id] of CASES){const {p,ctx}=await boot(b,{vp:{width:640,height:360}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await go(p,zone);
 const setup=await p.evaluate(id=>{const A=window.__STORYWORLD_BOSS_IDENTITY_R1346__,M=window.__STORYWORLD_BOSS_SKILL_MIX_R1465__;const e=room.enemies.find(x=>(A.spec(x)?.id||x.nativeId)===id);
  if(!A||!M||!e)return {A:!!A,M:!!M,boss:null,ids:room.enemies.filter(x=>x.boss||x.midboss).map(x=>x.nativeId+'|'+x.name)};
  room.engaged=true;e.spawnState='active';e.hidden=false;e.hp=e.maxHp=1e7;window.__h=[];hurt=function(d,s){window.__h.push([+d.toFixed?.(1)||d,s&&(s.r1346||s.kind)]);return 'hit';};
  e.x=player.x+3.2;e.y=player.y-1.2;e.speed=0;for(const m of room.enemies)if(m!==e)m.hp=0;window.__shapes=[];window.__last=0;
  return {boss:[e.name,e.nativeId],unique:M.uniqueOf(e).map(k=>k.kind+':'+k.name),t:time};},id);
 ok(id+': 보스·고유 스킬 목록',!!setup.boss&&setup.unique.length>=1,setup);if(!setup.boss){await ctx.close();continue;}
 const t0=setup.t;let shot=0;
 while(true){const st=await p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);player.hp=player.maxHp||player.hp;const ins=window.__STORYWORLD_BOSS_IDENTITY_R1346__.inspect();if(ins.casts>window.__last){window.__last=ins.casts;window.__shapes.push(ins.lastShape);}return {t:time,casts:ins.casts};});
  if(st.casts>=2&&shot<2&&st.t>t0+6+shot*8){await p.screenshot({path:`${OUT}/r1465-${id}-${shot}.png`});shot++;}
  if(st.t>=t0+SECS)break;await p.waitForTimeout(150);}
 const r=await p.evaluate(id=>{const M=window.__STORYWORLD_BOSS_SKILL_MIX_R1465__.inspect(),A=window.__STORYWORLD_BOSS_IDENTITY_R1346__.inspect(),me=window.__STORYWORLD_BOSS_METEOR_R241__?.inspect?.()?.stats;return {by:M.byId[id]||null,casts:A.casts,shapes:window.__shapes,hits:window.__h.slice(0,8),meteor:me&&{casts:me.casts},mixErr:M.lastError,idErr:A.lastError};},id);
 const by=r.by||{unique:0,common:0};
 const sig=setup.unique.some(k=>k.startsWith('r1346-signature'));
 if(sig){ok(id+': '+SECS+'초에 고유 스킬 여러 번(6~8초)',r.casts>=Math.floor(SECS/9),r);ok(id+': 고유 ≥ 공용×2(실제 R241·R330 타이머)',by.unique>=2*by.common,by);}
 else ok(id+': 자기 파일 고유 스킬 보스 — 공용은 48초에 한 번 이하',by.common<=Math.ceil(SECS/48),by);
 if(r.meteor)ok(id+': R241 운석 실제 시전 수 = R1465 가 센 공용 운석 수(순환 공성 자리 포함, 빠짐 없음)',r.meteor.casts===((by.kinds||{}).meteor||0),{meteor:r.meteor,by});
 if(r.shapes.length>=4)ok(id+': 시전 모양이 섞임',new Set(r.shapes).size>=2,r.shapes);
 ok(id+': 오류 없음',!errs.length&&!r.mixErr&&!r.idErr,{errs,mix:r.mixErr,id:r.idErr});
 await ctx.close();}
await b.close();console.log(fail?'R1465 browser: '+fail+' FAIL':'R1465 browser: all passed');process.exit(fail?1:0);
