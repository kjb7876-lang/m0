// R1510c 브라우저 검사(헤드리스 소프트웨어 렌더링 — 실기기·GPU 아님): 무한생존 → 탑 1층 → 완전 3D 들어가기 → 영웅 몸 빛·장식이 남는지, 나오면 치워지는지.
import {createRequire} from 'node:module';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('ok  ',m);}else{fail++;console.log('FAIL',m);}};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:960,height:540}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto(URL+'?tower3d87=1',{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
await p.evaluate(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});
await p.evaluate(()=>{player.invincible=9999;window.__STORYWORLD_HERO_ASCEND_R1510__.qaStage(3);});
const inn=await p.evaluate(async()=>{try{return await window.__STORYWORLD_TOWER_R1431__.enter({floor:1});}catch(e){return String(e);}});
await p.waitForFunction(()=>!loading,null,{timeout:150000}).catch(()=>{});
const e3=await p.evaluate(async()=>{try{return await window.__STORYWORLD_TOWER_FULL3D_R1487__.enter3d();}catch(e){return String(e);}});
await p.waitForFunction(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active===true,null,{timeout:180000}).catch(()=>{});
const act=await p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active);ok(act===true,'완전 3D 들어감 '+JSON.stringify({inn,e3}));
await p.waitForTimeout(4000);
const a1=await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.inspect());
await p.waitForTimeout(3000);const a2=await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.inspect());
ok(a2.tower&&a2.tower.visible&&a2.tower.kids.includes('r1510-aura')&&a2.tower.kids.includes('r1510-motes'),'탑 영웅 장식 보임 '+JSON.stringify(a2.tower));
ok(a2.tinted>0&&a2.stats.restored-a1.stats.restored===0,'탑 안에서 몸 빛 유지(3초 동안 되돌리기 '+(a2.stats.restored-a1.stats.restored)+'번, 빛 재질 '+a2.tinted+')');
await p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.leave3d('quarter'));await p.waitForTimeout(3000);
const a3=await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.inspect());
ok(!a3.tower,'완전 3D 나오면 탑 장식 치움 '+JSON.stringify(a3.tower));
ok(a3.stats.errors===0,'오류 0 '+a3.lastError);ok(errs.length===0,'페이지 오류 0 '+errs.join(' | '));
console.log(JSON.stringify({pass,fail}));await b.close();process.exit(fail?1:0);
