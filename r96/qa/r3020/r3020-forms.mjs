// R3020 브라우저 검사 2(헤드리스): 숨은 영웅(EGO·페르소나)과 777 시험 모드에서도 탑과 무한생존의 레벨·해금이 같다. HERO=ego|persona, CHEAT=1 이면 777.
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',HERO=process.env.HERO||'ego',CHEAT=process.env.CHEAT==='1';let fail=0;
const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,420):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:640,height:360}});
await ctx.addInitScript(()=>{try{localStorage.setItem('storyworld.r1487.towerView','quarter');for(const k of ['ego','personaHero'])localStorage.setItem(k==='ego'?'storyworld.r1046.ego':'storyworld.r1113.personaHero','{"on":true}');localStorage.setItem('storyworld.r237.autolevel','{"on":false}');}catch(_){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));const A=(f,a)=>p.evaluate(f,a);
await p.goto(URL);await p.locator('#survivalStartR600').waitFor({timeout:180000});
if(CHEAT){await p.locator('#survivalStartR600').click();await p.locator('[data-r600diff="normal"]').click();await p.locator('[data-r600hero="hwando"]').click();await p.locator('#r600Go').click();}
else await A(h=>{window.__STORYWORLD_SURVIVAL_R600__.start(h,'normal');},HERO);
await p.waitForFunction(()=>window.__STORYWORLD_SURVIVAL_R600__.here()&&!loading&&window.__STORYWORLD_SURVIVAL_R600__.state().ready,null,{timeout:240000});
await A(()=>{window.__STORYWORLD_SURVIVAL_R600__.skipNarration();setInterval(()=>{try{player.hp=maxHP();player.invincible=99;}catch(_){}},100);});
const G=()=>A(()=>{const s=window.__STORYWORLD_SURVIVAL_R600__,g=window.__STORYWORLD_SKILL_GROWTH_R663__,u=window.__STORYWORLD_SKILL_UNLOCK_R1275__;return {here:s.here(),tower:!!room.towerR1431,lv:s.state().lv,plv:player.level,pts:player.points,ul:u.level(),mode:u.mode(),lock:['q','w','e','r'].filter(k=>g.locked(k)).join(''),p3:u.locked('p3'),ego:!!window.__STORYWORLD_EGO_SOVEREIGN_R1046__?.active?.(),persona:!!window.__STORYWORLD_PERSONA_HERO_R1113__?.formActive?.()};});
await A(()=>window.__STORYWORLD_SURVIVAL_R600__.qaCredit(52+74+96+118));
if(CHEAT)await A(()=>{const C=window.__STORYWORLD_CHEAT777__;window.__STORYWORLD_CHEAT777__=Object.freeze({...C,active:()=>true});player.level=300;player.points=500;});// 777 켜기는 판을 벗어나므로 '켜진 상태'만 흉내 낸다
const g=await G();const form=x=>CHEAT||(HERO==='ego'?x.ego:x.persona);
ok('본진: 형상·레벨 5·해금',form(g)&&g.lv===5&&g.lock===''&&g.mode==='survival',g);if(CHEAT)ok('777: 적은 레벨 300 으로 확률 패시브까지 열림',g.ul===300&&g.p3===false,g);
let e=false;for(let i=0;i<30&&!e;i++){await A(()=>{const A=room.survivalR600?.arena;if(!A)return;const r=Math.max(3.2,Math.min(30,Math.min(A.w,A.h)/2-1.2));player.x=A.cx;player.y=A.cy-r;});e=await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.state().phase==='fight'&&!loading,null,{timeout:6000,polling:250}).then(()=>true,()=>false);}
const t=await G();ok('탑에 들어가도 형상·레벨·포인트·해금 그대로',e&&t.tower&&form(t)&&t.lv===5&&t.pts===g.pts&&t.lock===''&&t.ul===g.ul&&t.p3===g.p3,t);
await A(()=>window.__STORYWORLD_TOWER_R1431__.qaClear());await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.state().phase==='cleared',null,{timeout:60000,polling:100});await A(()=>{if(modal)closePanel(true);});
await A(()=>window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>window.__STORYWORLD_SURVIVAL_R600__.here()&&!loading,null,{timeout:120000,polling:300});const z=await G();
ok('돌아와도 형상·레벨 이상 유지',form(z)&&z.lv>=5&&z.pts>=g.pts&&z.lock==='',z);ok('페이지 오류 없음',!errs.length,errs);
await b.close();console.log(fail?`R3020 forms(${CHEAT?'777':HERO}): ${fail} FAIL`:`R3020 forms(${CHEAT?'777':HERO}): ALL PASS`);process.exit(fail?1:0);
