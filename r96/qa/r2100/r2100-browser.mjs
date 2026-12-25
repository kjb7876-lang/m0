// R2100 자아 회복도 — 실제 브라우저에서 화면을 본다: node r2100-browser.mjs <http://…/m0/> [스크린샷 폴더] [touch]
//  숫자판·난이도 카드·날아오는 조각·777 칸·무한생존 카드·끄기. 헤드리스라 실제 GPU·휴대폰 확인은 아니다.
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const [,,URL_='http://127.0.0.1:4410/m0/',OUT='',MODE='']=process.argv,touch=MODE==='touch';let pass=0,fail=0;const ok=(n,c,d)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+JSON.stringify(d)));};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:touch?{width:844,height:390}:{width:1280,height:720},hasTouch:touch,isMobile:touch}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.addInitScript(()=>{if(!localStorage.getItem('storyworld.r2100.self'))localStorage.setItem('storyworld.r2100.self',JSON.stringify({v:1,story:12,survival:4.5,claims:{},miss:{story:0,survival:0}}));});
const shot=n=>OUT?p.screenshot({path:OUT+'/'+n+(touch?'-m':'')+'.jpg',type:'jpeg',quality:85}):0,ev=(f,a)=>p.evaluate(f,a),skip=()=>ev(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
const inView=q=>ev(q=>{const e=document.querySelector(q);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,text:e.textContent,inside:r.width>0&&r.height>0&&r.x>=0&&r.y>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1};},q);
const recs=q=>ev(q=>[...document.querySelectorAll(q)].map(e=>{const s=getComputedStyle(e),c=s.color.match(/[\d.]+/g).map(Number),r=e.getBoundingClientRect();return {t:e.textContent,low:e.classList.contains('low'),c,px:parseFloat(s.fontSize),h:r.height,w:r.width,red:c[0]>c[1]*1.7&&c[0]>c[2]*1.7};}),q),lows=l=>l.some(x=>x.low)&&l.every(x=>x.px>=13&&x.w>0&&x.h>0&&x.red===x.low);
await p.goto(URL_);await p.locator('#campaignNew54').waitFor({timeout:180000});
// 무한생존 카드
await ev(()=>document.getElementById('survivalStartR600')?.click());await p.waitForTimeout(800);await shot('1-survival');
{const t=await ev(()=>[...document.querySelectorAll('[data-r600diff]')].map(e=>e.querySelector('.r2100-rec')?.textContent));ok('무한생존 카드에 권장치',t.length===4&&/ 0%/.test(t[0])&&/10%/.test(t[1])===true&&/40%.*지금 16\.5%/.test(t[2])&&/70%/.test(t[3]),t);const l=await recs('[data-r600diff] .r2100-rec');ok('무한생존 카드: 모자란 권장치만 붉은 글씨, 13px 이상',lows(l),l);}
await ev(()=>{closePanel(true);showTitle();});await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
await ev(()=>{enterRegion('dist00',null,{layer:'STORY',noStory:true});});await p.waitForFunction(()=>document.querySelector('#r71DifficultyOptions .r2100-rec'),null,{timeout:30000}).catch(()=>{});await shot('2-difficulty');
{const t=await ev(()=>[...document.querySelectorAll('[data-r71-tier]')].map(e=>e.querySelector('.r2100-rec')?.textContent));ok('이야기 카드에 권장치',t.length===3&&/ 0%/.test(t[0])&&/40%/.test(t[2]),t);const l=await recs('[data-r71-tier] .r2100-rec');ok('이야기 카드: 모자란 권장치만 붉은 글씨, 13px 이상',lows(l),l);}
// 새 난이도 창(R2066, #1634)은 카드 안을 .x-card 로 덮는다 → 권장 줄이 그 안 맨 끝으로 옮겨 가고 어두운 바탕에서 읽혀야 한다
if(await ev(()=>!document.querySelector('.x-card')))await ev(()=>{for(const c of document.querySelectorAll('[data-r71-tier]')){const x=document.createElement('div');x.className='x-card';x.innerHTML='<b>난이도</b><s>첫 클리어</s>';c.appendChild(x);}const n=document.createElement('p');n.className='x-note';n.textContent='안내.';document.getElementById('panel').appendChild(n);});await p.waitForTimeout(200);
{const r=await ev(()=>[...document.querySelectorAll('[data-r71-tier]')].map(c=>{const a=[...c.querySelectorAll('.r2100-rec')],e=a[0];return {n:a.length,last:e?.parentNode.classList.contains('x-card')&&e===e.parentNode.lastElementChild,t:e?.textContent,c:e&&getComputedStyle(e).color.match(/[\d.]+/g).map(Number)};})),n=await ev(()=>document.querySelector('.x-note')?.textContent);
 ok('새 난이도 창에서는 카드 안 맨 끝에 짧게, 밝은 글씨로',r.every(x=>x.n===1&&x.last&&x.c[0]>180)&&r[2].t==='권장 회복도 40% · 지금 16.5%',r);ok('설명은 새 창의 맨 아래 줄에 이어짐',/자아 회복도/.test(n||''),n);}
await ev(()=>{const P=window.__STORYWORLD_PROGRESSION_R71__;P.selectDifficulty('hard');P.confirmDifficulty();});await p.waitForFunction(()=>!loading&&room?.id==='dist00',null,{timeout:120000});await skip();await p.waitForTimeout(1500);
{const c=await inView('#r2100Chip');ok('숫자판이 화면 안에 보임',c?.inside&&/16\.5%/.test(c.text)&&/권장 40%/.test(c.text),c);
 const hit=await ev(()=>{const a=document.getElementById('r2100Chip').getBoundingClientRect(),over=[];for(const e of document.querySelectorAll('#heroStats .r93-orb,#heroName,#skills>*,.skill,#quest')){const r=e.getBoundingClientRect();if(r.width&&r.height&&r.x<a.right-1&&a.x<r.right-1&&r.y<a.bottom-1&&a.y<r.bottom-1)over.push(e.id||e.className);}return over;});ok('숫자판이 다른 칸과 겹치지 않음',hit.length===0,hit);}
// 보스를 이기면 조각이 날아오고 숫자가 오름
await ev(()=>{addImage('./assets/r2100/self-shard8.webp');});await p.waitForFunction(()=>readyImage('./assets/r2100/self-shard8.webp'),null,{timeout:20000});
await ev(()=>{const e=room.enemies.find(e=>e.boss);room.engaged=false;room.encounterStage='bossReady';room.activeEncounter='finalBoss';summon3([e],'boss');e.spawnState='active';e.x=player.x+3;e.y=player.y-2.4;window.__draws=0;const d=drawEffect;drawEffect=function(f,...a){if(f?.type==='r2100-shard'&&f.age>.1&&readyImage('./assets/r2100/self-shard8.webp'))window.__draws++;return d.call(this,f,...a);};
 e.hp=1;for(let i=0;i<4&&!e.deadRecorded;i++)hitEnemy(e,1e6);});
{const g=await ev(()=>{const t=document.getElementById('toast'),b=[...t.querySelectorAll('b')].map(e=>({t:e.textContent,c:getComputedStyle(e).color.match(/[\d.]+/g).map(Number)}));return {t:t.textContent,b};});ok('알림의 조각 이름과 오른 숫자는 금빛',/자아의 조각 · 자아 회복도 16\.5% → 17\.5%/.test(g.t)&&g.b.length>=2&&g.b.every(x=>x.c[0]>200&&x.c[2]<x.c[0]*.7&&x.c[1]>x.c[2]),g);
 const w=await ev(()=>parseFloat(getComputedStyle(document.querySelector('#r2100Chip b'),':before').width));ok('회복도 아이콘 18px',w>=18,w);}
await p.waitForTimeout(600);await shot('3-shard');
await p.waitForFunction(()=>!effects.some(f=>f.type==='r2100-shard'),null,{timeout:60000});
{const r=await ev(()=>({v:window.__STORYWORLD_SELF_RECOVERY_R2100__.value(),draws:window.__draws,t:document.getElementById('r2100Chip')?.textContent,s:JSON.parse(localStorage.getItem('storyworld.r2100.self')).story}));ok('첫 보스 처치로 1% 오르고 저장됨',r.v===17.5&&r.s===13&&/17\.5%/.test(r.t),r);ok('조각 그림이 그려지고 사라짐',r.draws>0,r);}
// 777 칸
await skip();await ev(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:60000});await skip();await ev(()=>window.__STORYWORLD_CHEAT777__.panel());await p.waitForTimeout(600);
{const has=await ev(()=>!!document.getElementById('r2100Test'));ok('777 창에 회복도 칸',has);if(has){await ev(()=>{const i=document.getElementById('r2100Test');i.value='90';document.getElementById('r2100Apply').click();});await shot('4-cheat');const r=await ev(()=>({v:window.__STORYWORLD_SELF_RECOVERY_R2100__.value(),s:JSON.parse(localStorage.getItem('storyworld.r2100.self')).story,m:document.getElementById('codeMessage')?.textContent}));ok('777 값만 바뀌고 진짜 값은 그대로',r.v===90&&r.s===13&&/90%/.test(r.m||''),r);}}
// 끄기
await skip();await ev(()=>window.__STORYWORLD_SELF_RECOVERY_R2100__.set({on:false}));await p.waitForTimeout(900);ok('끄면 숫자판이 사라짐',await ev(()=>!document.getElementById('r2100Chip')));await ev(()=>window.__STORYWORLD_SELF_RECOVERY_R2100__.set({on:true}));
{const i=await ev(()=>window.__STORYWORLD_SELF_RECOVERY_R2100__.inspect());ok('오류 없음',i.stats.errors===0&&errs.length===0,[i.lastError,errs]);}
console.log(JSON.stringify({pass,fail}));await b.close();process.exitCode=fail?1:0;
