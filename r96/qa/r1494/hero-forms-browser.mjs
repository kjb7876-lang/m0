// R1494 완전 3D 영웅 전수 검사(사용자 2026-12-18 08:12Z "완전 3d에서 페르소나영웅으로 플레이했는데 라우렌이 나오는문제,모든영웅버그 조사개선") — 헤드리스 소프트웨어 렌더링(실기기 GPU·자연 플레이 아님).
//  영웅 8명 + 형상 2개(페르소나 = 라우렌+R1113, EGO = 환도+R1046)를 하나씩 골라 무한의 탑 시험 층에서 완전 3D 로 들어가 본다.
//  ① 장면 영웅 id = 고른 영웅(형상 포함) ② 읽은 모델 = 그 영웅 GLB, 재질 이름도 그 모델 것 ③ 이름표 = 그 영웅 이름(페르소나·EGO) ④ Idle·Walk·Attack 동작 있음
//  ⑤ 공격 그림 = 제 그림(페르소나는 언주빛) ⑥ 기본 공격(A)으로 보스 체력이 줄어듦 ⑦ 오류·대신 모델 없음. 영웅마다 화면 한 장.
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'/mnt/project-files/r1494/';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,500):'');if(!c)fail++;};
try{fs.mkdirSync(OUT,{recursive:true});}catch(_){}
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:640,height:360}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL+'?tower3d87=1');await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const st=()=>p.evaluate(A+'.state()'),ins=()=>p.evaluate(A+'.inspect()');const qa=(fn,...a)=>p.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
const waitT=async(sec,wall=90000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(120);}return st();};
const N=await p.evaluate(A+'.pure.trialFloor(window.__STORYWORLD_TOWER_R1431__.roster())');
const MATS={persona:m=>m.length>0&&!m.some(x=>/^lauren_/.test(x)),lauren:m=>m.includes('lauren_MatDark')};
const ALL=[['hwando',{}],['seoha',{}],['neon',{}],['michaela',{}],['lauren',{}],['hunter',{}],['slayer',{}],['gunner',{}],['persona',{base:'lauren',personaHeroR1113:true}],['ego',{base:'hwando',egoSovereignR1046:true}]];
const PICK=(process.env.HEROES||'').split(',').map(x=>x.trim()).filter(Boolean),CASES=PICK.length?ALL.filter(([id])=>PICK.includes(id)):ALL;
const NAMES={hwando:'환도',seoha:'윤서하',neon:'네온',michaela:'미카엘라',lauren:'라우렌',hunter:'헌터',slayer:'슬레이어',gunner:'기억사수',persona:'페르소나',ego:'EGO'};
const RANGED=new Set(['seoha','michaela','hunter','gunner']);
let first=true;const summary=[];
for(const [id,o] of CASES){
 if(!first){await p.evaluate(A+'.leave3d("quarter")');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:30000});}
 await p.evaluate(([id,o])=>{player.hero=o.base||id;player.personaHeroR1113=false;player.egoSovereignR1046=false;
  if(o.personaHeroR1113){const P=window.__STORYWORLD_PERSONA_HERO_R1113__;if(P&&P.setForm)P.setForm(true);else player.personaHeroR1113=true;}
  if(o.egoSovereignR1046){const E=window.__STORYWORLD_EGO_SOVEREIGN_R1046__;if(E&&E.setForm)E.setForm(true);else player.egoSovereignR1046=true;}},[id,o]);
 ok(`0 ${id}: 형상 켜짐(쿼터뷰 규칙)`,await p.evaluate(A+'.pure.heroForm(player,window)')===id);
 if(first){await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),N);first=false;}else await p.evaluate(A+'.enter3d()');
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:180000}).catch(()=>{});
 const I=await ins(),h=I.hero||{};const nm=await p.evaluate(()=>document.querySelector('.r87-hero .nm')?.textContent||'');
 ok(`① ${id}: 장면 영웅 = 고른 영웅`,I.state.active&&h.id===id,{active:I.state.active,id:h.id});
 const glb=id==='hwando'?'assets/r1302/hwando-3d.glb':'assets/r1305/'+id+'-3d.glb';
 ok(`② ${id}: 모델 = ${glb}`,h.glb===glb,h);
 if(MATS[id])ok(`② ${id}: 읽은 몸 재질이 그 모델 것`,Array.isArray(h.mats)&&MATS[id](h.mats),h.mats);
 ok(`③ ${id}: 이름표 = ${NAMES[id]}`,h.name===NAMES[id]&&nm.startsWith(NAMES[id]+' · '),{name:h.name,nm});
 ok(`④ ${id}: Idle·Walk·Attack`,['idle','walk','attack'].every(k=>I.clips.hero.includes(k)),I.clips.hero);
 const fxb=id==='persona'?'lauren':id==='ego'?'hwando':id;ok(`⑤ ${id}: 공격 그림 = ${fxb}${id==='persona'?' + 언주빛':''}`,h.fx==='assets/vfx/heroes/'+fxb+'-a.webp'&&h.tint===(id==='persona')&&I.tex.includes('ha')&&I.tex.includes('hq'),{fx:h.fx,tint:h.tint,tex:I.tex});
 ok(`⑤ ${id}: 근접/원거리`,I.state.hero.kind===(RANGED.has(id)?'ranged':'melee'),I.state.hero.kind);
 await qa('heroInvuln',true);await qa('freezeBoss',true);await qa('bossHp',1);await qa('bossAt',0,-1);await qa('heroAt',0,RANGED.has(id)?4:1.2);await qa('look',0,-.2);await waitT(.6);
 const h0=(await st()).boss.hp;await p.keyboard.down('a');await waitT(1.2);await p.keyboard.up('a');await waitT(.3);const h1=(await st()).boss.hp;
 ok(`⑥ ${id}: A 기본 공격으로 보스 체력 감소`,h1<h0-.004,{h0,h1});
 await p.keyboard.down('q');await waitT(.15);await p.keyboard.up('q');await waitT(.25);
 try{await p.screenshot({path:OUT+`hero-${id}.png`});}catch(_){}
 const I2=await ins();ok(`⑦ ${id}: 오류 없음`,I2.stats.errors===0,{e:I2.stats.errors,last:I2.lastError});
 summary.push({id,glb:h.glb,name:h.name,mats:h.mats,kind:I.state.hero.kind,dmg:+(h0-h1).toFixed(4)});
}
ok('페이지 오류 없음',errs.length===0,errs);
fs.writeFileSync(OUT+'summary.json',JSON.stringify(summary,null,1));console.log(JSON.stringify(summary));
await b.close();console.log(fail?`FAIL ${fail}`:'ALL PASS');process.exit(fail?1:0);
