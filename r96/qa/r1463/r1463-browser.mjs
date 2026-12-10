// R1463 헤드리스: 사몽 S-04 '13층 후원자'(sz115-S04-11) 버티기가 66초인지 실제 게임 판정으로 본다.
//  ① 구역 데이터·HUD 가 66초  ② 버틴 시간 65초에서 0.5초(게임 시간) 더 지나도 아직 안 끝남(경계 아래)
//  ③ 66초를 넘기면 끝나고(held) 대면이 풀림  ④ 버티는 동안 강재헌 체력은 60% 아래로 안 떨어짐(쓰러뜨릴 수 없음 유지)
//  헤드리스 소프트웨어 렌더링 — 그래픽·실기기·자연 플레이 검증이 아니다. node r1463-browser.mjs <outDir>
import {chromium,boot,skip} from '../r444/lib.mjs';import fs from 'node:fs';
const out=process.argv[2]||'.';fs.mkdirSync(out,{recursive:true});const Z='sz115-S04-11';
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('ok  ',m);}else{fail++;console.log('FAIL',m);}};
const b=await chromium.launch();const {p}=await boot(b,{vp:{width:640,height:360}});
const waitGame=s=>p.evaluate(()=>time).then(t0=>p.waitForFunction(([t0,s])=>{for(let i=0;i<40&&storyScene;i++)advanceScene();return time>=t0+s;},[t0,s],{timeout:240000,polling:200}));
try{
 await p.evaluate(()=>{guide=false;});
 await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.goSamong(4,'survival',{force:true}));await p.waitForFunction(()=>!loading&&layer==='DREAM',null,{timeout:150000});await skip(p);
 await p.evaluate(z=>window.__STORYWORLD_SAMONG_R103__.go(4,'explore',{zone:z}),Z);await p.waitForFunction(z=>!loading&&room.samongR103?.zone===z,Z,{timeout:150000});await skip(p);
 await p.evaluate(()=>{player.hp=player.maxHp=1e9;});
 const z=await p.evaluate(z=>window.__STORYWORLD_SAMONG_ZONES_R115__.zone(z)?.solve,Z);ok(z&&z.hold===66&&!(z.statements||[]).length,'zone solve.hold = 66, no statements: '+JSON.stringify(z&&{hold:z.hold,floor:z.floor}));
 // 보스가 서도록 기다린다(들머리 서사 넘기기)
 await p.waitForFunction(()=>{for(let i=0;i<40&&storyScene;i++)advanceScene();if(modal)closePanel(true);player.hp=player.maxHp=1e9;const L=room.exploration?.samongR103;if(L?.dais&&!room.samongR103?.bossUp){player.x=L.dais.x+2.5;player.y=L.dais.y+2.5;}return !!room.samongR103?.bossUp;},null,{timeout:240000,polling:250});
 const hud=await p.evaluate(z=>{const Z=window.__STORYWORLD_SAMONG_ZONES_R115__;const t=Z.hudText?.(room,Z.zone(z));return typeof t==='string'?t:JSON.stringify(t);},Z);
 ok(/\/\s*66초/.test(hud),'HUD shows the 66 s target: '+hud);
 // ② 경계 아래: 65초로 두고 게임 0.5초
 await p.evaluate(z=>{const s=window.__STORYWORLD_SAMONG_ZONES_R115__.solveOf(window.__STORYWORLD_SAMONG_ZONES_R115__.zone(z));s.holdT=65;s.held=0;},Z);
 await waitGame(.5);
 const mid=await p.evaluate(z=>{const Z=window.__STORYWORLD_SAMONG_ZONES_R115__,s=Z.solveOf(Z.zone(z));const b=room.enemies.find(e=>e.samongBoss||e.boss);return {holdT:s.holdT,held:s.held|0,zone:room.samongR103?.zone,boss:b?b.hp/b.maxHp:null};},Z);
 ok(mid.held===0&&mid.holdT>65&&mid.holdT<66&&mid.zone===Z,'still holding at 65.x s (not finished early): '+JSON.stringify(mid));
 // ④ 보스 체력 바닥(0.6) — 강하게 깎아도 60% 위
 await p.evaluate(()=>{const b=room.enemies.find(e=>e.samongBoss||e.boss);if(b)b.hp=b.maxHp*.1;});await waitGame(.3);
 const fl=await p.evaluate(()=>{const b=room.enemies.find(e=>e.samongBoss||e.boss);return b?b.hp/b.maxHp:null;});ok(fl!=null&&fl>=.6-1e-6,'boss cannot drop under 60% while holding: '+fl);
 await p.screenshot({path:out+'/r1463-holding.png'});
 // ③ 66초를 넘기면 끝남
 await waitGame(1.2);
 const end=await p.evaluate(z=>{const Z=window.__STORYWORLD_SAMONG_ZONES_R115__,s=Z.solveOf(Z.zone(z));return {holdT:s.holdT,held:s.held|0,cut:!!s.cut};},Z);
 ok(end.held===1&&end.holdT>=66,'hold finishes once 66 s is reached: '+JSON.stringify(end));
}catch(e){fail++;console.log('FAIL error',String(e).slice(0,300));try{await p.screenshot({path:out+'/r1463-error.png'});}catch(_){}}
console.log(`R1463 browser ${pass}/${pass+fail}`);await b.close();process.exit(fail?1:0);
