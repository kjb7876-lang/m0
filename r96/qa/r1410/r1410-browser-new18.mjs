// R1450l 보스 5종 새 GLB(동작 라이브러리판) — R1410 브라우저 검사(헤드리스 Chromium + SwiftShader, 그래픽 검증 아님, GPU·실기기 미검증).
//  ① 기본(3D 설정 끔) = 2종 모두 2D 그대로(인스턴스 안 보임).
//  ② ?mob3d96=1(R1396 키 하나 켬) = 2종 3D 로 보임, 오류 0. SHOT=폴더 를 주면 장면을 찍는다.
// 실행: 정적 서버 뒤 `SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1410/r1410-browser.mjs`
import {chromium,URL as BASE} from '../r444/lib.mjs';
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};
const API='__STORYWORLD_MOB3D_R1410__';
const CASES0=[['kair08','대수문장 05','greatGatekeeper05'],['sz115-S06-18','적 지휘 기체','enemyCommandCraft'],['dist01','보라검천사','violetAngel'],['ep1b07','호텔 화염기사','flameKnight'],['murder02','공실장부 당직감사','ledgerAuditor'],['kair09','망각 묘지기 · 삭제된 선택','oblivionGravekeeper'],['dist06','소환진 검은기둥','blackPillar'],['ep1b01','교만의 잔향 · 제72문','gate72'],['dist04','첫 동료의 악마잔영','firstComradeShade']];
const CASES=process.env.ONLY?CASES0.filter(c=>c[2]===process.env.ONLY):CASES0;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const mode of (process.env.MODES||'on,off').split(',')){
 const errs=[];const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(String(e)));
 await p.goto(BASE+'?mob3d96='+(mode==='on'?1:0));
 await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 for(const [zone,name,kind] of CASES){
  // R1443: 사몽 구역(sz115-*)은 사몽 장 이동으로 들어간다(room.id 는 바탕 지역 id 라 이름으로 찾음).
  await p.evaluate(async z=>{if(room?.id===z)return;if(z.startsWith('sz115')){const SM=__STORYWORLD_SAMONG_R103__,i=SM.episodes.findIndex(e=>e.key==='S-06');await SM.go(i,null,{zone:z});}else enterRegion(z,null,{layer:'STORY',restore:true});},zone);
  if(zone.startsWith('sz115'))await p.waitForFunction(()=>!loading&&!!room?.samongR103,null,{timeout:150000}).then(()=>p.waitForTimeout(4000));else await p.waitForFunction(z=>!loading&&room?.id===z,zone,{timeout:150000});await skip();
  const id=await p.evaluate(([name,dx,dy])=>{player.hp=player.maxHp=1e6;for(const e of room.enemies)e.damage=0;
   const s=room.enemies.find(e=>e.hp>0&&String(e.name).replace(/^중간보스 · /,'')===name);if(!s)return null;
   s.hp=s.maxHp=1e7;s.speed=0;if('spawnState'in s)s.spawnState='active';s.visible=true;s.x=player.x+dx;s.y=player.y+dy;s.homeX=s.x;s.homeY=s.y;s.nav=[];
   for(const o of room.enemies)if(o!==s&&Math.hypot(o.x-player.x,o.y-player.y)<5){o.x+=25;o.homeX=o.x;}return String(s.id);},[name,+(process.env.DX??-1.4),+(process.env.DY??-1.0)]);
  if(!id){ok(false,mode+' '+zone+' '+name+' 찾기');continue;}
  if(mode==='on')await p.waitForFunction(([api,id])=>window[api]?.inspect().instances.some(x=>x.id===id&&x.visible),[API,id],{timeout:240000}).catch(()=>{});
  else await p.waitForTimeout(8000);
  await p.waitForTimeout(1500);
  const it=await p.evaluate(([api,id])=>window[api]?.inspect().instances.find(x=>x.id===id)||null,[API,id]);
  if(mode==='on')ok(!!it?.visible&&it.kind===kind,mode+' '+name+' 3D 보임 '+JSON.stringify(it));
  else ok(!it?.visible,mode+' '+name+' 2D 그대로 '+JSON.stringify(it));
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/r1410-'+mode+'-'+kind+'.png'});
 }
 const st=await p.evaluate(api=>window[api]?.inspect(),API);
 if(mode==='on'){const ks=await p.evaluate(api=>window[api].kinds,API);for(const k of ['violetAngel','greatGatekeeper05','enemyCommandCraft'])ok(/-r1450m\.glb$/.test(ks[k]),'새 GLB 가리킴 '+k+' '+ks[k]);for(const [,,k] of CASES.filter(c=>!/firstComradeShade|violetAngel|greatGatekeeper05|enemyCommandCraft/.test(c[2])))ok(/^assets\/r1450\/.+-r1450l\.glb$/.test(ks[k]),'새 GLB 가리킴 '+k+' '+ks[k]);}ok(st&&!st.lastError,mode+' 오버레이 오류 없음 '+(st?.lastError||''));
 ok(errs.length===0,mode+' 페이지 오류 0 '+errs.slice(0,2).join(' | '));
 await ctx.close();
}
await b.close();console.log(fail?'R1410 browser FAIL '+fail:'R1410 browser PASS');process.exit(fail?1:0);
