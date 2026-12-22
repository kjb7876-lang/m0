// R1529 브라우저 검사(헤드리스 배치 측정): 무한생존 윗줄이 넓은 화면에서 숫자만 따로 줄바꿈되지 않고, 무한의 탑 고르기 창 위에 알림 글이 겹치지 않는다.
import {createRequire} from 'node:module';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,JSON.stringify(x??null).slice(0,300));if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),p=await (await b.newContext({viewport:{width:960,height:540}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto(process.env.SW_URL||'http://127.0.0.1:4410/m0/',{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
await p.evaluate(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>started&&!loading&&document.querySelector('#r600Hud.on .s')?.textContent,null,{timeout:200000});
const hud=()=>p.evaluate(()=>{const s=document.querySelector('#r600Hud .s'),r=s.getBoundingClientRect(),h=parseFloat(getComputedStyle(s).lineHeight)||parseFloat(getComputedStyle(s).fontSize)*1.4;return {t:s.textContent,lines:Math.round(r.height/h),l:Math.round(r.left),r:Math.round(r.right),w:innerWidth};});
for(const [w,h] of [[960,540],[1280,720],[844,390]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(500);const x=await hud();ok(`${w}×${h} 윗줄 한 줄·화면 안`,x.lines===1&&x.l>=0&&x.r<=x.w,x);}
await p.setViewportSize({width:960,height:540});/* 실제 길: 본진 북쪽 포탈 위에 서서 들어간다(API 로 바로 들어가면 돌아올 본진이 없다) */
await p.evaluate(()=>{const A=room.survivalR600.arena,r=Math.max(3.2,Math.min(30,Math.min(A.w,A.h)/2-1.2));window.__stand=setInterval(()=>{if(window.__STORYWORLD_TOWER_R1431__.state().active)return clearInterval(window.__stand);player.hp=maxHP();player.x=A.cx;player.y=A.cy-r;},50);});
await p.waitForSelector('#r1487Card',{timeout:200000});const seen=()=>p.evaluate(()=>{toast('무한의 탑 · 1층 · 돌아갈 땐 왼쪽 「본진으로 귀환」(B)',9);const e=document.getElementById('toast');return getComputedStyle(e).visibility;});
ok('고르기 창이 떠 있으면 알림 글을 가린다',await seen()==='hidden');await p.waitForTimeout(1200);const tw=await hud();ok('탑에서는 윗줄이 층·보스를 알린다(본진 물결·둥지 줄 아님)',/무한의 탑 · 1층/.test(tw.t)&&!/본진 방어|둥지/.test(tw.t)&&tw.lines===1,tw);
await p.keyboard.press('1');await p.waitForFunction(()=>!document.getElementById('r1487Card'),null,{timeout:30000});ok('창을 닫으면 알림 글이 다시 보인다',await seen()==='visible');
ok('본진으로 돌아오면 본진 줄이 다시 나온다',await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.exit()!==false)&&await p.waitForFunction(()=>/본진 방어/.test(document.querySelector('#r600Hud.on .s')?.textContent||''),null,{timeout:200000}).then(()=>true,()=>false),await hud());
ok('페이지 오류 0',!errs.length,errs);console.log(fail?'RESULT FAIL '+fail:'RESULT PASS');await b.close();process.exitCode=fail?1:0;
