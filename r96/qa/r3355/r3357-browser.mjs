// R3357 브라우저 검사(헤드리스 Chromium). 마지막 맵을 다시 하다가 저장하고, 페이지를 정말 새로 연 뒤 이어 하고 그만둔다 → 엔딩·사몽이 그대로인가.
//  SW_URL=http://127.0.0.1:4410/m0/ node r3357-browser.mjs
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const SITE=process.env.SW_URL||'http://127.0.0.1:4410/m0/',checks=[],errors=[],ok=(n,p,d='')=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+' '+(typeof d==='string'?d:JSON.stringify(d)));};
const b=await chromium.launch({env:{...process.env,LANG:'C.UTF-8',LC_ALL:'C.UTF-8'}}),c=await b.newContext({viewport:{width:960,height:540},locale:'ko-KR'});c.setDefaultTimeout(180000);const p=await c.newPage();p.on('pageerror',e=>errors.push(String(e).slice(0,200)));
const idle=()=>p.waitForFunction(()=>started&&!loading&&!window.__STORYWORLD_SAVE_SLOTS_R73__.inspect().busy,null,{timeout:240000}),clear=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
const look=()=>p.evaluate(()=>({zone,ending:ending.STORY,done:progress.STORY.cult04===true,dream:__STORYWORLD_STORY_PROFILE_R54__.dreamUnlocked(),live:__STORYWORLD_MEMORY_REPLAY_R3355__.inspect().live}));
await p.goto(SITE,{waitUntil:'domcontentloaded',timeout:180000});await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await idle();await clear();
await p.evaluate(()=>{for(const id of __STORYWORLD_STORY_PROFILE_R54__.campaignOrder.map(x=>x.id||x)){progress.STORY[id]=true;visited.add('STORY:'+id);player.progressionR62.clears['STORY:'+id]=true;for(const k of ['pre','post','body','firstPost','awakenPre'])for(let i=0;i<6;i++)readScenes.add('STORY:'+id+':'+k+':'+i);}ending.STORY=true;player.level=60;});
const go=async z=>{for(let i=0;i<10&&await p.evaluate(z=>zone!==z,z);i++){await idle();await clear();await p.evaluate(z=>enterRegion(z,null,{fastTravelR63:true,layer:'STORY',difficultyR63:'normal'}),z);await p.waitForTimeout(800);}await idle();await clear();};
await go('village');ok('엔딩 뒤 마을, 사몽 열림',(await look()).dream,await look());
await p.evaluate(()=>__STORYWORLD_MEMORY_REPLAY_R3355__.begin('cult04','normal'));await idle();await p.waitForTimeout(1500);await clear();ok('마지막 맵을 다시 한다',(await look()).live==='cult04',await look());ok('저장한다',await p.evaluate(()=>saveGame(false)));
await p.reload({waitUntil:'domcontentloaded',timeout:180000});await p.locator('#campaignContinue54').click();if(await p.locator('#slotConfirmR73').isVisible().catch(()=>false))await p.locator('#slotConfirmR73').click();await idle();await p.waitForTimeout(1500);await clear();
let s=await look();ok('새로 켜고 이어 하면 하던 다시 하기, 엔딩 기록도 그대로',s.zone==='cult04'&&s.live==='cult04'&&s.ending,s);
for(let i=0;i<8&&await p.evaluate(()=>zone==='cult04');i++){await clear();await p.evaluate(()=>{showMenu();});await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('memoryLeaveR3355')?.click());await p.waitForTimeout(2500);await idle();}
await clear();s=await look();ok('그만둬도 사몽이 열려 있다',s.zone==='village'&&s.ending&&s.done&&s.dream&&!s.live,s);
await p.evaluate(()=>showMenu());await p.waitForTimeout(800);ok('메뉴에 사몽 에피소드가 있다',await p.locator('#r103Menu').count()===1);
ok('화면 오류 없음',!errors.length,errors);await b.close();const bad=checks.filter(x=>!x).length;console.log(`R3357 browser ${checks.length-bad}/${checks.length} 통과`);process.exit(bad?1:0);
