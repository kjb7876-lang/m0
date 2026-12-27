// R3205~R3207 브라우저(헤드리스 소프트웨어 렌더링 — GPU·실기기·손 플레이 확인 아님): 해금 전에는 EGO·페르소나가 어느 고르기 창에도 없고, 777 뒤에는 한 칸씩 나온다
// 쓰는 법: SW_URL=http://127.0.0.1:4410/m0/ [OUT=폴더] node r3205-browser.mjs
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright'),URL_=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT;
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m,c||d===undefined?'':JSON.stringify(d).slice(0,400));};
const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:2})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
const shot=k=>OUT?p.screenshot({path:`${OUT}/${k}.png`}):null;
// 창 안의 숨은 영웅 칸(글자·표식 둘 다)
const hid=sel=>p.evaluate(sel=>{const r=document.querySelector(sel);if(!r)return null;const c=[...r.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().width>0);return{all:c.length,ego:c.filter(x=>x.matches('[data-ego-r1046],[data-r600hero="ego"]')||/EGO/.test(x.textContent)).length,persona:c.filter(x=>x.matches('[data-persona-r1113],[data-r600hero="persona"]')||/페르소나/.test(x.textContent)).length,two:/[23]D EGO/.test(r.textContent)};},sel);
/* 시작 영상·이야기 장면이 끝나며 창을 닫으므로 먼저 넘기고 잠깐 기다린다(r2980-browser 와 같은 길) */
const skip=async()=>{await p.evaluate(()=>{try{__STORYWORLD_INTRO_VIDEO_R309__?.skip?.()}catch(_){}storyQueue=[];storyScene=null;storyDone=null;closePanel(true);});await p.waitForTimeout(1800);};
const survival=async()=>{await p.evaluate(()=>{closePanel(true);showTitle();});await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('survivalStartR600').click());await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('[data-r600diff]')?.click());await p.waitForTimeout(1200);return hid('.r600Heroes');};
const change=async()=>{await p.evaluate(()=>{if(modal)closePanel(true);showHeroes(false);});await p.waitForTimeout(1500);return hid('#panel .cards');};
const is=(r,e,q,all)=>!!r&&r.ego===e&&r.persona===q&&!r.two&&(!all||r.all>=all);
await p.goto(URL_,{timeout:120000});await p.locator('#campaignNew54').click({timeout:120000});await p.locator('#heroRowR101 button[data-hero="hwando"]').waitFor();await p.waitForTimeout(1500);
let r=await hid('#heroRowR101');ok(is(r,0,0,8),'해금 전 새 게임 영웅창: 여덟 영웅만',r);await shot('1-locked-new');
await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:120000});await skip();
r=await change();ok(is(r,0,0,8),'해금 전 영웅 변경창: 여덟 영웅만',r);await shot('2-locked-change');
r=await survival();ok(is(r,0,0,8),'해금 전 무한 생존 고르기: 여덟 영웅만',r);await shot('3-locked-survival');
ok(await p.evaluate(()=>{const E=__STORYWORLD_EGO_SOVEREIGN_R1046__,P=__STORYWORLD_PERSONA_HERO_R1113__;player.hero='hwando';E.setForm(true);const a=E.formActive();player.hero='lauren';P.setForm(true);const c=P.formActive();player.hero='hwando';return !a&&!c;}),'해금 전에는 형상을 억지로 켜도 안 켜짐');
await p.evaluate(()=>closePanel(true));await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>started&&!loading,null,{timeout:120000});await p.waitForTimeout(1500);await skip();
r=await change();ok(is(r,1,1,10),'777 뒤 영웅 변경창: EGO 한 칸·페르소나 한 칸',r);await shot('4-open-change');
await p.locator('#panel .cards [data-ego-r1046]').click();await p.waitForTimeout(900);await shot('5-open-ego');
r=await survival();ok(is(r,1,1,10),'777 뒤 무한 생존 고르기: EGO 한 칸·페르소나 한 칸',r);await shot('6-open-survival');
ok(!errs.length,'화면 오류 0',errs);await b.close();console.log(`\nR3205 browser: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
