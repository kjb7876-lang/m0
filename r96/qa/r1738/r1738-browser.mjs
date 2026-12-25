// R1738 브라우저 검사(헤드리스 소프트웨어 렌더링 — 실제 휴대폰 아님): 무한의 탑 완전 3D 터치 단추를 진짜 터치 입력으로 누른다.
//  SW_URL(기본 http://127.0.0.1:4410/m0/), OUT(그림 폴더). 
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'/tmp/r1738/';fs.mkdirSync(OUT,{recursive:true});
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,300):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),ctx=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto(URL);await p.locator('#campaignNew54').tap({timeout:240000});await p.locator('#slotConfirmR73').tap({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();await p.evaluate(()=>__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(()=>__STORYWORLD_TOWER_R1431__.enter({floor:1}));await p.waitForFunction(()=>document.getElementById('r1487Card'),null,{timeout:90000});await p.waitForTimeout(400);
ok('고르기 창: 좁은 화면에서 귀환 단추가 창을 덮지 않는다',await p.evaluate(()=>{const e=document.getElementById('r1477Return');return!e||getComputedStyle(e).visibility==='hidden';}));await p.screenshot({path:OUT+'card.jpg',type:'jpeg',quality:85});
await p.locator('#r1487Card button[data-c="full3d"]').tap();
const st=()=>p.evaluate(()=>{const Q=__STORYWORLD_TOWER_FULL3D_R1487__,s=Q.state();return s;});
await p.waitForFunction(()=>{const s=__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.hero&&s.boss&&s.t>.5;},null,{timeout:120000});
const qa=(f,...a)=>p.evaluate(([f,a])=>__STORYWORLD_TOWER_FULL3D_R1487__.qa[f](...a),[f,a]);await qa('freezeBoss',true);await qa('heroHp',1);
const waitT=async s=>{const t0=(await st()).t,w=Date.now();while((await st()).t-t0<s&&Date.now()-w<40000)await p.waitForTimeout(60);};
const cdp=await ctx.newCDPSession(p),touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(q=>({x:q[0],y:q[1],id:q[2]}))});
const at=k=>p.evaluate(k=>{const r=document.querySelector('#r1487Hud .r87-touch [data-r87="'+k+'"]').getBoundingClientRect();return[Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)];},k);
// 화면 요소끼리 겹치지 않는다
const over=()=>p.evaluate(()=>{const H=document.getElementById('r1487Hud'),B=[...H.querySelectorAll('.r87-touch button')].map(e=>[e.dataset.r87,e.getBoundingClientRect(),1]),O=['.r87-boss','.r87-hero','.stick'].map(s=>[s,H.querySelector(s).getBoundingClientRect(),0]);const hi=H.querySelector('.r87-hint').getBoundingClientRect();if(hi.width)O.push(['안내',hi,0]);const L=[];const all=[...B,...O];const S=document.getElementById('stage').getBoundingClientRect();
 for(let i=0;i<all.length;i++){const[a,r]=all[i];if(i<B.length&&(r.left<S.left||r.right>S.right||r.top<S.top||r.bottom>S.bottom))L.push(a+' 밖');for(let j=i+1;j<all.length;j++){const[c,q]=all[j];const round=all[i][2]&&all[j][2]&&!/pause|lock/.test(a+c);const hit=round?Math.hypot(r.x+r.width/2-q.x-q.width/2,r.y+r.height/2-q.y-q.height/2)<(r.width+q.width)/2:r.left<q.right&&q.left<r.right&&r.top<q.bottom&&q.top<r.bottom;if(hit)L.push(a+'×'+c);}}return L;});
for(const[w,h]of[[844,390],[667,375],[640,360],[568,320],[390,844]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(500);const L=await over();ok('겹침 없음 '+w+'x'+h,!L.length,L);await p.screenshot({path:OUT+'pad-'+w+'.jpg',type:'jpeg',quality:85});}
await p.setViewportSize({width:844,height:390});await p.waitForTimeout(500);
await qa('heroAt',0,0);await qa('bossAt',0,-2);await waitT(.2);
// 누르기: 기술·EGO·공명·고정
for(const k of['w','e','r','ego','skill']){const c0=(await st()).cd[k];await p.touchscreen.tap(...await at(k));await waitT(.35);const c1=(await st()).cd[k];ok('톡 누르면 쓴다: '+k,c0<=0&&c1>0,{c0,c1});await waitT(1.2);}
{const g=await at('guard');await touch('touchStart',[[...g,7]]);await waitT(.3);const a=(await st()).guardT;await touch('touchEnd',[]);await waitT(.25);const z=(await st()).guardT;ok('공명: 누르는 동안만',a>=0&&z<0,{a,z});}
{const A=await at('atk');await touch('touchStart',[[100,200,1]]);await touch('touchStart',[[100,200,1],[...A,2]]);await waitT(.1);await touch('touchMove',[[...A,2]]);/* 빠진 손가락 = 뗀 것 */await waitT(.4);const a=await st();ok('스틱 손가락을 떼도 공격이 이어진다',a.atk===true,a.atk);await touch('touchEnd',[]);await waitT(.2);ok('공격 손가락을 떼면 멎는다',(await st()).atk===false);}
{await touch('touchStart',[[430,120,3]]);await touch('touchMove',[[460,120,3]]);await touch('touchMove',[[490,120,3]]);await touch('touchEnd',[]);await waitT(.1);const a=(await st()).lockOn;await p.touchscreen.tap(...await at('lock'));await waitT(.1);const z=(await st()).lockOn;ok('화면을 끌어 풀린 보스 고정을 단추로 다시 켠다',a===false&&z===true,{a,z});}
await waitT(.4);await p.screenshot({path:OUT+'after.jpg',type:'jpeg',quality:85});
await p.touchscreen.tap(...await at('pause'));await waitT(0);ok('메뉴 단추',await p.evaluate(()=>getComputedStyle(document.querySelector('#r1487Hud .r87-pause')).display==='block'));
ok('오류 0',!errs.length,errs.slice(0,3));await b.close();console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0);
