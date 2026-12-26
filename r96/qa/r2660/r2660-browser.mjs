// R2660 브라우저 검사(헤드리스 Chromium, 소프트웨어 렌더링 — GPU·실기기·자연 플레이 아님).
//  PC 1 에서 새로 시작해 실제 메뉴 단추로 파일을 내려받고, 저장소가 빈 PC 2(다른 브라우저 묶음)의 첫 화면에서 그 파일을 골라 이어 한다.
import {createRequire} from 'node:module';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const SITE=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'r2660-'));fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({env:{...process.env,LANG:'C.UTF-8',LC_ALL:'C.UTF-8'}}),errors=[],checks=[];
const ok=(n,p,d='')=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+' '+(typeof d==='string'?d:JSON.stringify(d)));};
async function pc(o){const c=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:2,acceptDownloads:true,locale:'ko-KR',timezoneId:'Asia/Seoul',...o});c.setDefaultTimeout(180000);
 await c.addInitScript(()=>localStorage.getItem('storyworld.r183.scene3d')||localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false})));
 const p=await c.newPage();p.on('pageerror',e=>errors.push(String(e).slice(0,200)));await p.goto(SITE,{timeout:180000,waitUntil:'domcontentloaded'});await p.locator('#campaignNew54').waitFor();return p;}
async function settle(p){await p.waitForFunction(()=>started&&!loading&&!window.__STORYWORLD_SAVE_SLOTS_R73__.inspect().busy&&!window.__STORYWORLD_SAVE_FILE_R2660__.inspect().working,null,{timeout:240000});
 await p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});}
const shot=async(p,n)=>{await p.waitForFunction(()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight/2);return !!e?.closest('#panel')&&!document.querySelector('.r2066fade');});await p.waitForTimeout(900);await p.screenshot({path:path.join(OUT,n+'.png')});};
const snap=p=>p.evaluate(()=>({zone,level:player.level,active:window.__STORYWORLD_SAVE_SLOTS_R73__.inspect().active,gear:window.__STORYWORLD_GEAR_R1032__.levels().seal,frags:window.__STORYWORLD_GEAR_R1032__.frags(),ego:window.__STORYWORLD_EGO_SOVEREIGN_R1046__.unlocked(),form:window.__STORYWORLD_EGO_SOVEREIGN_R1046__.formActive()}));
const choose=async(p,sel,f)=>{const w=p.waitForEvent('filechooser');await p.locator(sel).click();await (await w).setFiles(f);};
async function choose2(p,f){const w=p.waitForEvent('filechooser');await p.evaluate(()=>document.getElementById('menuLoad').click());await (await w).setFiles(f);}
const fits=p=>p.evaluate(()=>{const q=document.getElementById('panel').getBoundingClientRect();return [...document.querySelectorAll('#panel button')].filter(x=>x.offsetParent).every(x=>{const r=x.getBoundingClientRect();return r.left>=q.left-1&&r.right<=q.right+1&&x.scrollWidth<=x.clientWidth+1;})&&[...document.querySelectorAll('#panel [data-file-slot]')].every((x,_,a)=>Math.abs(x.offsetHeight-a[a.length-1].offsetHeight)<16);});

const A=await pc();ok('첫 화면에 세이브 파일로 이어하기',(await A.locator('#campaignImport54').textContent()).includes('세이브 파일로 이어하기'));await shot(A,'1-title');
await A.locator('#campaignNew54').click();await A.locator('#slotConfirmR73').click();await settle(A);
await A.evaluate(()=>{const E=window.__STORYWORLD_EGO_SOVEREIGN_R1046__;E.unlock('rc151');player.level=9;E.setForm(true);const g=window.__STORYWORLD_GEAR_R1032__;g.qaGive(321);showMenu();});await shot(A,'2-menu');
let w=A.waitForEvent('download');await A.evaluate(()=>document.getElementById('menuExport').click());let d=await w;const file=path.join(OUT,d.suggestedFilename());await d.saveAs(file);
ok('메뉴에서 파일이 내려온다',/^합일몽세_세이브_.+_Lv9_\d{8}-\d{4}\.json$/.test(d.suggestedFilename()),d.suggestedFilename()+' '+fs.statSync(file).size+'바이트');const from=await snap(A);
await A.evaluate(()=>window.__STORYWORLD_SAVE_SLOTS_R73__.panel());await shot(A,'3-slots');ok('슬롯 창 단추가 칸 안에 있다',await fits(A));
w=A.waitForEvent('download');await A.locator('[data-slot-file="1"]').click();ok('슬롯 창에서도 내려온다',!!(await w));

const broken=path.join(OUT,'broken.json');fs.writeFileSync(broken,fs.readFileSync(file,'utf8').slice(0,3000));
await Promise.all([(async()=>{
const B=await pc();await choose(B,'#campaignImport54',file);await B.locator('[data-file-slot="1"]').waitFor();await shot(B,'4-choose-empty');
ok('고르기 전에는 저장이 없다',await B.evaluate(()=>[1,2,3].every(n=>!window.__STORYWORLD_SAVE_SLOTS_R73__.read(n))));
await B.locator('[data-file-slot="1"]').click();await settle(B);const to=await snap(B);ok('다른 PC 에서 그대로 이어진다(지역·레벨·장비·EGO)',JSON.stringify(to)===JSON.stringify(from),{from,to});
await B.reload();await B.locator('#campaignContinue54').click();await settle(B);ok('다시 열어도 이어하기로 이어진다',(await snap(B)).level===9);
await B.evaluate(()=>{player.level=12;showMenu();});await choose2(B,file);await B.locator('[data-file-slot="1"]').waitFor();await shot(B,'5-choose-used');ok('빈 슬롯을 먼저 권한다',await B.locator('[data-file-slot="2"].primary').count()===1);
await B.locator('[data-file-slot="1"]').click();await settle(B);
ok('덮은 진행은 이전 진행으로 남는다',await B.evaluate(()=>{const S=window.__STORYWORLD_SAVE_SLOTS_R73__;return JSON.parse(window.__STORYWORLD_TEST_STORAGE_B1__.store.getItem(S.key('backup'))).player.level===12&&player.level===9;}));
await B.evaluate(()=>showMenu());await choose2(B,broken);await B.locator('#fileAgainR2660').waitFor();await shot(B,'6-bad');await B.locator('#fileBackR2660').click();ok('망가진 파일 뒤에도 하던 게임이 그대로',(await snap(B)).level===9&&await B.locator('#menuLoad').count()===1);

})(),(async()=>{
const C=await pc({viewport:{width:844,height:390},isMobile:true,hasTouch:true});await choose(C,'#campaignImport54',broken);await C.locator('#fileBackR2660').click();ok('첫 화면으로 돌아간다',await C.locator('#campaignNew54').count()===1);
await choose(C,'#campaignImport54',file);await C.locator('[data-file-slot="3"]').waitFor();await shot(C,'7-phone-choose');ok('휴대폰 가로에서 단추가 칸 안에 있다',await fits(C));
await C.locator('[data-file-slot="3"]').click();await settle(C);ok('휴대폰에서 슬롯 3 으로 이어진다',(await snap(C)).active===3);
await C.evaluate(()=>window.__STORYWORLD_SAVE_SLOTS_R73__.panel());await shot(C,'8-phone-slots');ok('휴대폰 슬롯 창 단추가 칸 안에 있다',await fits(C));
})()]);
ok('페이지 오류 없음',!errors.length,errors.slice(0,3).join(' | '));
console.log(`\nR2660 browser ${checks.filter(Boolean).length}/${checks.length} (헤드리스) ${OUT}`);await b.close();process.exit(checks.every(Boolean)?0:1);
