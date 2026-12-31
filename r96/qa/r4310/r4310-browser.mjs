// R4310 손맛 조절판 — 빌드한 진짜 게임을 브라우저에서 켜고, 진짜 마우스로 창을 만져 값이 게임에 닿는지 본다(헤드리스, GPU·사람 손맛 검증 아님).
//  SW_URL=http://127.0.0.1:4396/m0/ node r4310-browser.mjs <그림 폴더>
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright'),URL_=process.env.SW_URL||'http://127.0.0.1:4396/m0/',OUT=process.argv[2]||'/tmp/r4310';fs.mkdirSync(OUT,{recursive:true});
const T0=Date.now(),res=[],ok=(n,p,d)=>{res.push(!!p);console.log(((Date.now()-T0)/1000).toFixed(0)+'s '+(p?'PASS ':'FAIL ')+n+(d===undefined?'':' '+JSON.stringify(d).slice(0,400)));};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
async function open(q,size=[1280,720],touch=false){const cx=await b.newContext({viewport:{width:size[0],height:size[1]},hasTouch:touch,permissions:['clipboard-read','clipboard-write']}),p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto(URL_+q,{timeout:120000});await p.locator('#campaignNew54').waitFor({timeout:120000});await p.waitForFunction(()=>document.readyState==='complete',null,{timeout:120000});return {cx,p,errs};}
async function play(p){await p.locator('#campaignNew54').click({force:true});await p.locator('#slotConfirmR73').click({force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:120000});
 await p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await p.waitForTimeout(1500);}
/* 시간을 직접 몰아 잰다: 화면 5초 동안 친 횟수, 흐른 게임 시간, 몹이 가장 멀리 밀린 거리, 화면이 밀린 가장 큰 px */
/* 누른 평타만 센다(확률로 나오는 군무가 섞이지 않게): 게임 화면 20초 */
const rate=p=>p.evaluate(()=>{const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;try{const e=window.__foe,S=()=>window.__STORYWORLD_HIT_SYNC_R1552__.inspect().stats.released,at=[player.x,player.y],n=S();auto=false;for(let i=0;i<1200;i++){e.hp=e.maxHp=1e9;e.speed=0;e.attack=null;e.cd=9;e.x=at[0]+1.1;e.y=at[1];player.hp=Math.max(player.hp,700);player.x=at[0];player.y=at[1];if(modal)closePanel(true);if(player.attackCD<=0)basicAttack(true);tick(1/60);}return S()-n;}finally{window.requestAnimationFrame=raf;}});
const measure=(p,look=false)=>p.evaluate(look=>{const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;try{
 const e=window.__foe||=room.enemies.find(v=>v.hp>0&&!v.boss&&!v.midboss&&!v.object);room.enemies.splice(0,room.enemies.length,e);if(modal)closePanel(true);keys.delete('attack');for(let i=0;i<60;i++)tick(1/60);
 const at=[player.x,player.y];let n=0,c=player.combo,push=0,cam=0,x0;const t0=time;const pin=()=>{e.hp=e.maxHp=1e9;e.speed=0;e.attack=null;e.cd=9;e.rangedWindup=0;e.spawnState='active';player.hp=Math.max(player.hp,700);player.x=at[0];player.y=at[1];};
 auto=false;for(let i=0;i<300;i++){pin();if(i%60===0){e.x=x0=at[0]+1.1;e.y=at[1];}if(modal)closePanel(true);if(player.attackCD<=0)basicAttack(true);tick(1/60);if(player.combo!==c){c=player.combo;n++;}push=Math.max(push,Math.hypot(e.x-x0,e.y-at[1]));if(look&&i%60<24&&i%3===0&&i<180){draw();const q=(document.getElementById('game').style.translate||'').split(/\s+/).map(parseFloat);cam=Math.max(cam,Math.hypot(q[0]||0,q[1]||0));}}
 return {swings:n,game:+(time-t0).toFixed(3),push:+push.toFixed(3),cam:+cam.toFixed(2),interval:HEROES[player.hero].interval};}finally{window.requestAnimationFrame=raf;}},look);
const drag=async(p,i,u)=>{const r=await p.locator('#r4310 input').nth(i).boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(r.x+8+(r.width-16)*u,r.y+r.height/2,{steps:4});await p.mouse.up();};
const which=process.env.ONLY||'plain,tuner,phone';
await Promise.all([
 which.includes('plain')&&(async()=>{const {p,cx}=await open('');const r=await p.evaluate(()=>({api:'__STORYWORLD_FEEL_TUNER_R4310__' in window,box:!!document.getElementById('r4310')}));ok('평소 주소에서는 창도 이름도 없다',!r.api&&!r.box,r);await cx.close();})(),
 which.includes('phone')&&(async()=>{const {p,cx}=await open('?feel=1',[844,390],true);ok('첫 화면에서는 단추를 덮지 않게 숨어 있다',!(await p.locator('#r4310').isVisible()));await play(p);await p.locator('#r4310').waitFor({timeout:30000});const r=await p.locator('#r4310').boundingBox();ok('휴대폰 가로 화면에 창이 다 들어온다',r.y>=0&&r.y+r.height<=390,r);await p.screenshot({path:OUT+'/phone.png'});await cx.close();})()]);
if(which.includes('tuner')){const {p,cx,errs}=await open('?feel=1',[900,560]);await play(p);await p.evaluate(()=>{try{window.__STORYWORLD_PERF7_R1043__.setStep(1);}catch(_){}});await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);if(room?.id!=='dist00')enterRegion('dist00',null,{layer:'STORY',restore:true});});await p.waitForFunction(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);return !loading&&room?.id==='dist00'&&room.enemies.some(v=>v.hp>0&&!v.boss);},null,{timeout:60000,polling:300});await p.waitForTimeout(3000);await p.locator('#r4310').waitFor({timeout:20000});await p.screenshot({path:OUT+'/play.png'});
 const base=await measure(p,true);const r0=await rate(p);
 await drag(p,2,1);const v=await p.evaluate(()=>__STORYWORLD_FEEL_TUNER_R4310__.values());ok('공격 속도 막대를 오른쪽 끝까지 끌면 150%',v.speed===150,v);
 const r1=await rate(p);ok('실제로 더 자주 친다(1.35~1.65배)',r1/r0>1.35&&r1/r0<1.65,{r0,r1});
 const foc=await p.evaluate(()=>document.activeElement?.tagName);ok('막대를 놓으면 키보드가 게임으로 돌아간다',foc==='BODY'||foc==='CANVAS',foc);
 await p.locator('#r4310 button',{hasText:'처음 값으로'}).click();const back=await p.evaluate(()=>({v:__STORYWORLD_FEEL_TUNER_R4310__.values(),i:HEROES[player.hero].interval}));ok('처음 값으로: 모두 100%, 간격도 원래 값',Object.values(back.v).every(q=>q===100)&&back.i===base.interval,back);
 await drag(p,0,1);const slow=await measure(p);ok('멈칫 300%: 같은 5초에 게임 시간이 덜 흐른다',base.game-slow.game>.5,{base,slow});
 await p.locator('#r4310 button',{hasText:'비교하기'}).click();const cmp=await measure(p);ok('원래와 비교하는 동안에는 원래 게임 시간',Math.abs(cmp.game-base.game)<.02,cmp);await p.screenshot({path:OUT+'/compare.png',clip:{x:0,y:0,width:420,height:560}});await p.locator('#r4310 button',{hasText:'내 값으로'}).click();
 await p.locator('#r4310 button',{hasText:'처음 값으로'}).click();await drag(p,1,1);await drag(p,3,1);const big=await measure(p,true);ok('흔들림·밀려남 300%가 화면과 몹 자리에 나온다',big.cam>base.cam*1.8&&big.push>base.push*1.3,{base,big});
 await p.locator('#r4310 button',{hasText:'값 복사'}).click();await p.waitForTimeout(200);const clip=await p.evaluate(()=>navigator.clipboard.readText());ok('값 복사: 붙여 넣을 글이 담긴다',/^손맛 값: 멈칫 100%, 화면 흔들림 300%, 공격 속도 100%, 밀려남 300%/.test(clip),clip);
 await p.screenshot({path:OUT+'/copied.png'});
 await p.locator('#r4310 button',{hasText:'접기'}).click();const s=await p.locator('#r4310').boundingBox();ok('접으면 작은 단추만 남는다',s.width<90&&s.height<50,s);
 const i=await p.evaluate(()=>__STORYWORLD_FEEL_TUNER_R4310__.inspect());ok('오류 없음',i.stats.errors===0&&!errs.some(e=>/4310/.test(e)),{i,errs:errs.slice(0,2)});await cx.close();}
await b.close();const bad=res.filter(v=>!v).length;console.log('R4310 browser '+(res.length-bad)+'/'+res.length);process.exit(bad?1:0);
