// R1463 헤드리스: 감정의 탑 악성 사념체 TS-01 류찬(S04-2)·TS-02 지연(S04-3)이 실제 사몽 구역에서
//  ① 처음엔 없고 ② 처치 목표 절반에 깨어 있는 중간보스로 나와 문을 막고 ③ 자기 시트(대기·시전)로 그려지고 고유 스킬 이펙트를 그리며
//  ④ 쓰러뜨리면 문 잠금이 풀리고 기억된다. 소프트웨어 렌더링 — 그래픽·실기기·자연 플레이 검증이 아니다. node r1463-tower-browser.mjs <outDir>
import {chromium,boot,skip} from '../r444/lib.mjs';import fs from 'node:fs';
const out=process.argv[2]||'.';fs.mkdirSync(out,{recursive:true});
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('ok  ',m);}else{fail++;console.log('FAIL',m);}};
const b=await chromium.launch();const {p}=await boot(b,{vp:{width:960,height:540}});
const waitGame=s=>p.evaluate(()=>time).then(t0=>p.waitForFunction(([t0,s])=>{for(let i=0;i<40&&storyScene;i++)advanceScene();if(modal)closePanel(true);return time>=t0+s;},[t0,s],{timeout:240000,polling:150}));
const ticks=n=>p.evaluate(n=>{for(let i=0;i<n;i++){tick(.05);for(let j=0;j<40&&storyScene;j++)advanceScene();if(modal)closePanel(true);}},n);
const kill=f=>p.evaluate(src=>{const pick=new Function('e','return ('+src+')(e)');for(let k=0;k<20;k++){const rows=room.enemies.filter(e=>e.hp>0&&!e.deadRecorded&&pick(e));if(!rows.length)break;for(const e of rows){e.hp=0;e.spawnState='active';killEnemy(e);}for(let i=0;i<30;i++)tick(.05);}},String(f));
const goZ=async id=>{await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},id);await p.waitForFunction(id=>!loading&&room.samongR103?.zone===id,id,{timeout:150000});await skip(p);await p.evaluate(()=>{guide=false;player.hp=player.maxHp=1e9;player.invincible=99999;});};
const TS=[['TS-01','r1463-ts01','류찬 악성 사념체','sz115-S04-2','ts01'],['TS-02','r1463-ts02','지연 악성 사념체','sz115-S04-3','ts02'],['TS-03','r1463-ts03','경비원 악성 사념체','sz115-S04-4','ts03']];
try{
 await p.evaluate(()=>{guide=false;});
 await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.goSamong(4,'survival',{force:true}));await p.waitForFunction(()=>!loading&&layer==='DREAM',null,{timeout:150000});await skip(p);
 const T=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_TOWER_R1463__&&{ready:window.__STORYWORLD_THOUGHTFORM_TOWER_R1463__.ready,added:window.__STORYWORLD_THOUGHTFORM_TOWER_R1463__.added});
 ok(T&&T.ready&&T.added.length===TS.length,'① 오버레이 준비 '+JSON.stringify(T));
 for(const [sn,nid,name,Z,dir] of TS){
  await goZ(Z);await ticks(20);
  const a=await p.evaluate(([nid,Z])=>({zone:room.samongR103?.zone,kind:window.__STORYWORLD_SAMONG_ZONES_R115__.zone(Z)?.kind,goal:window.__STORYWORLD_SAMONG_ZONES_R115__.zone(Z)?.goal,sn:room.enemies.some(e=>e.nativeId===nid)}),[nid,Z]);
  ok(a.zone===Z&&a.kind==='combat'&&!a.sn,'① '+sn+' 처음엔 없음 '+JSON.stringify(a));
  await p.evaluate(Z=>{const g=window.__STORYWORLD_SAMONG_ZONES_R115__.zone(Z).goal.kills||66;window.__STORYWORLD_SAMONG_R103__.test.setKills(Math.ceil(g/2)-1);},Z);await ticks(20);
  ok(!(await p.evaluate(nid=>room.enemies.some(e=>e.nativeId===nid),nid)),'② '+sn+' 절반-1 에는 아직 없음');
  await p.evaluate(Z=>{const g=window.__STORYWORLD_SAMONG_ZONES_R115__.zone(Z).goal.kills||66;window.__STORYWORLD_SAMONG_R103__.test.setKills(Math.ceil(g/2));},Z);await ticks(20);
  const g=await p.evaluate(nid=>{const e=room.enemies.find(e=>e.nativeId===nid);return e?{name:e.name,st:e.spawnState,gate:!!e.samongBossR170,hp:e.maxHp,onFloor:!blocked(e.x,e.y,.45,room)}:null;},nid);
  ok(g&&g.name===name&&g.st==='active'&&g.gate&&g.hp>0&&g.onFloor,'② '+sn+' 처치 절반에 깨어 등장 '+JSON.stringify(g));
  {await ticks(4);const h=await p.evaluate(()=>{updateHUD();return document.getElementById('questUnlock')?.textContent||'';});ok(h.includes(name),'② '+sn+' HUD 에 쓰러뜨려야 문 '+JSON.stringify(h));}
  await p.evaluate(nid=>{const e=room.enemies.find(e=>e.nativeId===nid);player.x=e.x+3.5;player.y=e.y+.2;},nid);await waitGame(.4);
  const idle=await p.evaluate(nid=>{const e=room.enemies.find(e=>e.nativeId===nid);return JSON.stringify(window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.(e.id)||null);},nid);
  ok(new RegExp('r1463/'+dir+'/').test(idle),'③ '+sn+' 자기 시트로 그림 '+idle.slice(0,110));
  await p.screenshot({path:out+'/r1463-'+dir+'-body.png'});
  const f0=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().fxDrawn);
  await p.evaluate(nid=>{const e=room.enemies.find(e=>e.nativeId===nid);player.x=e.x+2.5;player.y=e.y+.3;window.__STORYWORLD_THOUGHTFORM_R1462__.cast(e);},nid);
  await waitGame(.35);const look=await p.evaluate(nid=>{const e=room.enemies.find(e=>e.nativeId===nid);return JSON.stringify(window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.(e.id)||null);},nid);
  await waitGame(.25);await p.screenshot({path:out+'/r1463-'+dir+'-skill.png'});await waitGame(1.0);
  const I=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect());
  ok(new RegExp('r1463/'+dir+'/skill_cast_side8').test(look)&&I.fxDrawn>f0&&I.errors===0,'③ '+sn+' 시전 시트·이펙트 '+JSON.stringify({look:look.slice(0,90),fx:I.fxDrawn-f0,last:I.lastDraw&&I.lastDraw.src,err:I.lastError}));
  await kill(new Function('return e=>e.nativeId==='+JSON.stringify(nid))());await ticks(120);
  const d=await p.evaluate(Z=>({gate:room.enemies.some(e=>e.samongBossR170&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead'),unlock:document.getElementById('questUnlock')?.textContent||'',def:window.__STORYWORLD_THOUGHTFORM_R1462__.defeated()['SAMONG:'+Z]}),Z);
  ok(!d.gate&&!/악성 사념체/.test(d.unlock)&&d.def===1,'④ '+sn+' 쓰러진 뒤 잠금 풀림·기억 '+JSON.stringify(d));
 }
}catch(e){fail++;console.log('FAIL error',String(e).slice(0,300));try{await p.screenshot({path:out+'/r1463-tower-error.png'});}catch(_){}}
console.log(`R1463 tower browser ${pass}/${pass+fail}`);await b.close();process.exit(fail?1:0);
