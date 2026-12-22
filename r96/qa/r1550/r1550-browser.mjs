// R1550 브라우저 검사(헤드리스 소프트웨어 렌더링 — 실기기·GPU·자연 플레이 아님). SW_URL 기본 http://127.0.0.1:4410/m0/ , SHOTS=폴더 면 전후 사진 저장, MODE=host|tower 로 나눠 돌림.
//  A 본편 쿼터뷰·B 탑 완전 3D: 얼굴이 붙고, 공격=매서움, 끄면 두건 원래 자리·다시 켜면 돌아옴, 페이지 오류 0.
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',SHOTS=E.SHOTS||'',MODE=E.MODE||'host,tower',VW=+(E.VW||(SHOTS?1280:640)),VH=Math.round(VW*9/16);
let fail=0;const ok=(c,m,x)=>{console.log(c?'ok  ':'FAIL',m,x===undefined?'':JSON.stringify(x).slice(0,400));if(!c)fail++;};if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const p=await (await b.newContext({viewport:{width:VW,height:VH}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
const F='window.__STORYWORLD_HERO_FACE_R1550__',ins=()=>p.evaluate(F+'.inspect()'),setF=v=>p.evaluate(v=>window.__STORYWORLD_HERO_FACE_R1550__.set(v),v);
const frames=n=>p.evaluate(n=>new Promise(r=>{let k=0;(function f(){if(++k>n)r();else requestAnimationFrame(f);})();}),n);
const until=async(f,ms=90000)=>{const t=Date.now();for(;;){const i=await ins();if(f(i)||Date.now()-t>ms)return i;await p.waitForTimeout(120);}};
const snap=async n=>{if(SHOTS)await p.screenshot({path:SHOTS+'/'+n+'.png'});};
await p.goto(URL+'?tower3d87=1',{timeout:240000});await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(()=>{player.hero='hwando';player.personaHeroR1113=false;player.egoSovereignR1046=false;player.invincible=9999;});
async function toggle(tag){let i=await until(i=>i.active&&i.active.on);ok(i.ready&&i.active&&i.active.on&&!i.active.bad&&i.dressed>0,tag+' 얼굴 붙음',{active:i.active,dressed:i.dressed,masked:i.masked,err:i.lastError});ok(i.masked>0,tag+' 껍질이 얼굴 앞면에서 빠짐',i.masked);
 await frames(3);await snap(tag+'-after');await setF(false);i=await until(i=>i.active&&!i.active.on,20000);ok(i.active&&!i.active.on&&i.restored>0,tag+' 끄면 원래 두건',i.active);await frames(3);await snap(tag+'-before');await setF(true);i=await until(i=>i.active&&i.active.on,20000);ok(i.active.on,tag+' 다시 켜짐');}
if(MODE.includes('host')){await p.waitForFunction(()=>window.__STORYWORLD_HWANDO3D_R1302__?.inspect().shown===true,null,{timeout:120000}).catch(()=>{});await p.evaluate(()=>{player.direction='front';});await frames(20);
 if(SHOTS)console.log('box',JSON.stringify(await p.evaluate(()=>window.__STORYWORLD_HWANDO3D_R1302__.measure())));await toggle('host');
 await p.evaluate(()=>{window.__qa=setInterval(()=>{player.attackAnim=.3;},16);});let i=await until(i=>i.active&&i.active.frame===1,30000);ok(i.active.frame===1,'host 공격 = 매서운 눈',i.active);await snap('host-attack');await p.evaluate(()=>{clearInterval(window.__qa);player.attackAnim=0;});i=await until(i=>i.active&&i.active.frame!==1,60000);ok(i.active.frame!==1,'host 공격 뒤 풀림',i.active);
 await p.evaluate(()=>{player.egoSovereignR1046=true;});}
if(MODE.includes('tower')){const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';await p.evaluate(()=>{player.egoSovereignR1046=false;});await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();await p.evaluate(()=>{player.hero='hwando';player.personaHeroR1113=false;player.egoSovereignR1046=false;});
 for(let i=0;i<30;i++){try{await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),+(E.FLOOR||9));break;}catch(_){await p.waitForTimeout(1000);}}
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:240000});await p.evaluate(()=>{const Q=window.__STORYWORLD_TOWER_FULL3D_R1487__.qa;window.__q2=setInterval(()=>{Q.heroHp(1);},50);});
 const st=()=>p.evaluate(A+'.state()');await snap('tower-play');const s=await st();const yaw=(s.hero&&Number.isFinite(s.hero.yaw)?s.hero.yaw:0);console.log('hero',JSON.stringify(s.hero),JSON.stringify(s.look||null));
 // 사용자 2026-12-22: 탑은 평소 거리에서 두건이 얼굴을 가리고, 바퀴로 끝까지 당긴 초근접에서만 얼굴
 const wheel=(dy,n)=>p.evaluate(([dy,n])=>{const c=document.querySelector('#stage canvas')||document.querySelector('canvas');for(let i=0;i<n;i++)c.dispatchEvent(new WheelEvent('wheel',{deltaY:dy,bubbles:true,cancelable:true}));},[dy,n]);
 const face=async(k)=>{await p.evaluate(y=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.look(y,-.02),yaw+Math.PI);await frames(8);await snap('tower-'+k);};
 await face('far');{let i=await until(i=>i.active&&i.active.where==='tower'&&!i.active.on&&i.active.hood==='original',30000);ok(i.active&&!i.active.on&&i.active.hood==='original','탑 평소 거리 = 원래 두건',i.active);ok(i.active&&i.active.plate===false,'탑 평소 거리 = 얼굴 판이 모델에 안 달림',i.active&&i.active.plate);}
 await wheel(-100,12);{const i=await until(i=>i.active&&i.active.on,30000);ok(i.active&&i.active.on&&i.active.hood==='lifted','탑 초근접 = 얼굴 보임',i.active);ok(i.active&&i.active.plate===true,'탑 초근접 = 얼굴 판 달림');}await face('close');{const i=await ins(),t=await p.evaluate(A+'.state()');ok(i.active.camD<=1.8&&i.active.camD>.7,'초근접 = 얼굴 앞 1~1.8m',i.active.camD);}
 {const c=()=>p.evaluate(()=>+getComputedStyle(document.querySelector('#r1487Hud .r87-cross')).opacity);ok(await c()===0,'초근접에서는 조준점이 얼굴을 안 가림',await c());}
 // 벽·구석에 붙은 채 초근접: 영웅 머리가 화면 안(예전 2.4m 시점은 -.3~-.19)
 {const h0=(await st()).hero;for(const [x,z,dy] of [[-60,3,0],[60,60,Math.PI/2],[60,60,Math.PI*1.5]]){await p.evaluate(([x,z])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.heroAt(x,z),[x,z]);await p.evaluate(y=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.look(y,-.02),Math.atan2(x,z)+dy);await frames(12);const h=await p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.heroScreen());ok(h.head.front&&Math.abs(h.head.x)<.9&&Math.abs(h.head.y)<.75,'벽에 붙은 초근접 = 머리가 화면 안',[x,z,dy.toFixed(1),h.head]);}
  await p.evaluate(([x,z])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.heroAt(x,z),[h0.x,h0.z]);await p.evaluate(y=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.look(y,-.02),yaw+Math.PI);await frames(12);}
 await wheel(100,6);{const i=await until(i=>i.active&&!i.active.on,30000);ok(i.active&&!i.active.on&&i.active.hood==='original','다시 멀어지면 가림',i.active);}
 await wheel(-100,12);
 for(const [k,dy,pi] of [['front',Math.PI,-.02],['side',Math.PI*.82,-.18]]){await p.evaluate(([y,q])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.look(y,q),[yaw+dy,pi]);await frames(6);await toggle('tower-'+k);}
 await p.keyboard.press('a');let i=await until(i=>i.active&&i.active.frame===1,30000);ok(i.active.frame===1,'탑 공격 = 매서운 눈',i.active);await snap('tower-attack');const t=await p.evaluate(A+'.inspect()');ok(!t.stats.errors,'탑 오류 0',t.lastError);}
const z=await ins();ok(z.far===11,'먼 거리 축소 그림 11단계',z.far);ok(z.errors===0&&z.mismatch===0,'얼굴 오류 0',z.lastError);ok(errs.length===0,'페이지 오류 0',errs);console.log(fail?'R1550 BROWSER FAIL '+fail:'R1550 BROWSER PASS');await b.close();process.exitCode=fail?1:0;
