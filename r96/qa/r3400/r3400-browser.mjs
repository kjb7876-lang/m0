// R3400 헬 난이도 화면 검사(헤드리스 Chromium, 소프트웨어 렌더링 — GPU·실기기·자연 플레이 아님).
//  난이도 창(처음 들어갈 때·다시 하기)에 카드 넷이 다 보이는지, 헬을 고르면 단추와 적·숫자판이 바뀌는지 보고 사진을 남긴다.
//  SW_URL=http://127.0.0.1:4410/m0/ OUT=폴더 node r3400-browser.mjs [pc|phone|tall]
import {createRequire} from 'node:module';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const SITE=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'r3400-'));fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({env:{...process.env,LANG:'C.UTF-8',LC_ALL:'C.UTF-8'}}),errors=[],checks=[];
const ok=(n,p,d='')=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+' '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,900));};
async function run(name,o){const c=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:2,locale:'ko-KR',timezoneId:'Asia/Seoul',...o});c.setDefaultTimeout(180000);
 const p=await c.newPage();p.on('pageerror',e=>errors.push(name+' '+String(e).slice(0,200)));await p.goto(SITE,{timeout:180000,waitUntil:'domcontentloaded'});await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();
 const idle=()=>p.waitForFunction(()=>started&&!loading&&!window.__STORYWORLD_SAVE_SLOTS_R73__.inspect().busy,null,{timeout:240000}),clear=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
 const shot=async n=>{await p.screenshot({path:path.join(OUT,`${name}-${n}.jpg`),type:'jpeg',quality:88});if(process.env.LOG_SHOTS){/* 검토용 작은 사진을 기록에도 남긴다 */const s=(await p.screenshot({type:'jpeg',quality:62,scale:'css'})).toString('base64');for(let i=0;i<s.length;i+=4000)console.log(`SHOT ${name}-${n} ${s.slice(i,i+4000)}`);}};
 await idle();await clear();
 await p.evaluate(()=>{for(const z of ['hub','dist00','dist01','dist02']){progress.STORY[z]=true;visited.add('STORY:'+z);for(const k of ['pre','post','body'])for(let i=0;i<4;i++)readScenes.add('STORY:'+z+':'+k+':'+i);}visited.add('STORY:dist03');player.level=62;player.points=0;player.progressionR62.clears['STORY:dist02']=true;});
 for(let i=0;i<10&&await p.evaluate(()=>zone!=='dist03');i++){await idle();await clear();await p.evaluate(()=>{/* 저장을 한 번 만들어야 열린 지역 장부가 새로 짜인다 */for(const z of ['dist00','dist01','dist02']){progress.STORY[z]=true;player.progressionR62.clears['STORY:'+z]=true;}serializeSave();return enterRegion('dist03',null,{fastTravelR63:true,layer:'STORY',difficultyR63:'normal'});});await p.waitForTimeout(1000);}
 await idle();await p.waitForTimeout(1500);await clear();
 if(!await p.evaluate(()=>zone==='dist03')){ok(name+' 다음 맵에 선다',false,await p.evaluate(()=>zone));await c.close();return;}
 const look=()=>p.evaluate(()=>{const V=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top>=-.5&&r.bottom<=innerHeight+.5&&r.left>=-.5&&r.right<=innerWidth+.5;},cards=[...document.querySelectorAll('.r71-difficulty-card')],bad=[];
  for(const c of cards){const q=c.getBoundingClientRect();if(!V(c))bad.push([c.dataset.r71Tier,'card']);for(const e of c.querySelectorAll('.x-card b,.x-card em,.x-card span,.x-card s,.x-card .r2100-rec')){const r=e.getBoundingClientRect();if(r.bottom>q.bottom+.5||r.right>q.right+.5||r.top<q.top-.5||e.scrollWidth>e.clientWidth+1)bad.push([c.dataset.r71Tier,e.tagName,e.textContent.slice(0,24),Math.round(r.bottom-q.bottom),e.scrollWidth-e.clientWidth]);}
   const kids=[...c.querySelectorAll('.x-card>*')].map(e=>[e,e.getBoundingClientRect()]).filter(x=>x[1].height>0);for(let i=0;i<kids.length;i++)for(let j=i+1;j<kids.length;j++){const a=kids[i][1],d=kids[j][1];if(a.left<d.right-1&&d.left<a.right-1&&a.top<d.bottom-1.5&&d.top<a.bottom-1.5)bad.push([c.dataset.r71Tier,'겹침',kids[i][0].textContent.slice(0,12),kids[j][0].textContent.slice(0,12)]);}}
  for(const e of document.querySelectorAll('.r71-difficulty-actions button'))if(!V(e)||e.scrollWidth>e.clientWidth+1)bad.push(['단추',e.textContent]);
  return {n:cards.length,bad,text:cards.map(c=>c.querySelector('.x-card')?.innerText.replace(/\s+/g,' ')),sel:cards.find(c=>c.getAttribute('aria-checked')==='true')?.dataset.r71Tier,go:document.getElementById('r71DifficultyConfirm')?.textContent,font:document.fonts.check('40px SWInk','헬')};});
 // ① 처음 들어갈 때의 창
 await p.evaluate(()=>{__STORYWORLD_PROGRESSION_R71__.openDifficulty('dist04',null,{layer:'STORY'});});await p.waitForSelector('.r71-difficulty-card[data-r71-tier="hell"] .x-card .r2100-rec');await p.waitForTimeout(1200);
 await p.locator('.r71-difficulty-card[data-r71-tier="hell"]').click();await p.waitForTimeout(500);const a=await look();ok(name+' 난이도 넷이 다 보이고 넘치거나 겹치지 않는다',a.n===4&&!a.bad.length,a);
 ok(name+' 헬 카드의 숫자',/헬/.test(a.text[3])&&/\+21점/.test(a.text[3])&&/받는 피해 3.6배부터/.test(a.text[3])&&/권장 회복도 90%/.test(a.text[3])&&a.sel==='hell'&&/헬/.test(a.go)&&/21점/.test(a.go),[a.text[3],a.go]);await shot('1-first');
 await p.evaluate(()=>__STORYWORLD_PROGRESSION_R71__.cancelDifficulty());await p.waitForTimeout(300);await clear();
 // ② 이전 맵 다시 하기
 {let q=false;for(let i=0;i<20&&!q;i++){q=await p.evaluate(()=>{const d=__STORYWORLD_ROUTES_R72__.points().previous;player.x=d.x+.6;player.y=d.y;player.nav=[];transitionCD=0;return __STORYWORLD_MEMORY_REPLAY_R3355__.ask();});if(!q)await p.waitForTimeout(700);}ok(name+' 이전 맵을 묻는 창',q);}await p.waitForTimeout(900);ok(name+' 물음에도 헬 보상',/헬 9레벨·21포인트/.test(await p.locator('#panel').innerText()));await shot('2-ask');
 ok(name+' 단추가 화면 안에 있다',await p.evaluate(()=>['memoryYesR3355','memoryNoR3355'].every(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;})));
 await p.locator('#memoryYesR3355').click();await p.waitForSelector('.r71-difficulty-card[data-r71-tier="hell"] .x-card');await p.waitForTimeout(1200);await p.keyboard.press('4');await p.waitForTimeout(500);const r=await look();ok(name+' 숫자 4 로 헬을 고르고 보상이 보인다',r.n===4&&!r.bad.length&&r.sel==='hell'&&/레벨 \+9 · 포인트 \+21/.test(r.text[3])&&/\+21/.test(r.go),r);await shot('3-replay');
 await p.locator('#r71DifficultyConfirm').click();await p.waitForFunction(()=>zone==='dist02'&&!loading,null,{timeout:240000});await p.waitForTimeout(3000);await clear();await p.waitForTimeout(3500);await shot('4-hell');
 const s=await p.evaluate(()=>({tier:room.difficultyR63,hell:__STORYWORLD_STORY_HELL_R3400__.inspect(),chip:document.getElementById('r2100Chip')?.innerText,mark:getComputedStyle(document.getElementById('regionName'),'::after').content,f:room.enemies.filter(e=>e.hp>0).map(e=>e.difficultyFactorR63).slice(0,3)}));ok(name+' 헬로 들어간다',s.tier==='hell'&&s.hell.hell&&!s.hell.stats.errors&&/권장 90%/.test(s.chip||'')&&/다시 하는 중 · 헬/.test(s.mark),s);
 await c.close();}
const only=process.argv[2],M={pc:{},phone:{viewport:{width:844,height:390},isMobile:true,hasTouch:true},tall:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}};for(const k in M)if(!only||only===k)await run(k,M[k]);
ok('화면 오류 없음',!errors.length,errors);await b.close();const bad=checks.filter(x=>!x).length;console.log(`R3400 browser ${checks.length-bad}/${checks.length} 통과`);process.exit(bad?1:0);
