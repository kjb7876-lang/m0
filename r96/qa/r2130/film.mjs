// R2130 싸움 장면을 한 칸씩 돌려 찍는다(헤드리스, CI 밖). 소프트웨어 그래픽이라 실제 GPU·손맛 확인이 아니다.
//  SW_URL=http://127.0.0.1:4410/m0/ node film.mjs <나올 폴더> <crowd|dream|duel|parry> [초=3] [가로x세로=1280x720] [localStorage JSON]
//  게임 시계를 직접 넘긴다: 한 장 = 1/30초. 앞의 준비 시간은 그리지 않는다.
import {chromium,go,skip,URL as BASE} from '../r444/lib.mjs';import fs from 'node:fs';
const [,,out,kind='crowd',sec='3',size='1280x720',init='{}']=process.argv,[W,H]=size.split('x').map(Number),t0=Date.now(),lg=m=>console.log(((Date.now()-t0)/1000).toFixed(1),m);fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1});
await ctx.addInitScript(q=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));for(const [k,v] of Object.entries(q))localStorage.setItem(k,v);},JSON.parse(init));
const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));await p.goto(BASE,{timeout:180000});
await p.locator('#campaignNew54').waitFor({timeout:180000});
const dream=kind==='dream',crowd=kind==='crowd'||dream,HERO=process.env.HERO||'hwando';
if(crowd&&!dream){await p.evaluate(()=>{window.__STORYWORLD_SURVIVAL_R600__.start('hwando','easy');});await p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;return Z.here()&&!loading&&Z.state().ready;},null,{timeout:240000,polling:200});}
else{await p.locator('#campaignNew54').click({timeout:100000,force:true});await p.locator('#slotConfirmR73').click({force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:180000});await skip(p);
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip(p);
 if(HERO!=='hwando'){await p.evaluate(async h=>{await ensureImages(heroPaths(h));player.hero=h;player.direction='front';refreshIcons();},HERO);await p.waitForTimeout(800);}
 if(dream){await p.evaluate(z=>{window.__p=window.__STORYWORLD_SAMONG_R103__.goZone(z);},process.env.ZONE||'sz115-S01-2');await p.waitForFunction(z=>!loading&&room?.samongR103?.zone===z,process.env.ZONE||'sz115-S01-2',{timeout:150000,polling:300});await skip(p);}else await go(p,process.env.ZONE||'dist01');}
lg('들어옴');
if(HERO==='hwando')await p.waitForFunction(()=>{if(modal)closePanel(true);const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.shown;},null,{timeout:120000}).catch(()=>lg('3D 환도가 안 보임'));
/* 지역 그림(R1138·R2066)이 걷힌 다음에 시계를 멈춘다 */await p.waitForTimeout(1500);await p.waitForFunction(()=>[document.getElementById('r1138Curtain'),...document.querySelectorAll('.r2066fade')].every(c=>!c||getComputedStyle(c).display==='none'||+getComputedStyle(c).opacity<.02),null,{timeout:60000,polling:300}).catch(()=>lg('지역 그림이 안 걷힘'));
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;let clk=performance.now();const c0=clk,d0=Date.now();performance.now=()=>clk;Date.now=()=>d0+clk-c0;
 const Z=()=>window.__STORYWORLD_SURVIVAL_R600__;window.__kills=0;{const k=killEnemy;killEnemy=function(e,...a){const f=e&&!e.deadRecorded,r=k.call(this,e,...a);if(f&&e.deadRecorded)window.__kills++;return r;};}
 window.__step=(n,f)=>{for(let i=0;i<n;i++){clk+=1000/60;if(modal){const c=document.getElementById('r600Pick0');if(c)c.click();else{const nx=document.getElementById('storyNext');if(nx&&storyScene)nx.click();else closePanel(true);}}if(Z()?.narr?.().playing)Z().skipNarration();player.hp=maxHP();f&&f(i);tick(1/60);}cameraTick(n/60);};});
if(crowd){// 몹이 떼로 붙을 때까지 그리지 않고 돌린다
 for(let i=0;i<Number(process.env.WARM||24);i++){await p.evaluate(()=>__step(30,()=>{keys.add('attack');}));await p.waitForTimeout(5);}
 lg(await p.evaluate(()=>JSON.stringify({t:time,lv:window.__STORYWORLD_SURVIVAL_R600__.state()?.lv,near:room.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<6).length,kills:__kills})));
 await p.evaluate(()=>{for(let i=0;i<4;i++){draw();}});await p.waitForTimeout(3000);
 await p.evaluate(()=>{const near=()=>room.enemies.filter(e=>e.hp>0&&!e.boss&&e.spawnState==='active').sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y));
  const L=near().slice(0,34);L.forEach((e,i)=>{const a=i*2.399,r=1.7+.42*Math.sqrt(i)*1.5;const x=player.x+Math.cos(a)*r,y=player.y+Math.sin(a)*r;if(!blocked(x,y,.3,room)){e.x=x;e.y=y;}});});}
else await p.evaluate(([kind,FOES])=>{keys.clear();auto=false;guide=false;const L=room.enemies.filter(e=>e.hp>0&&!e.boss).slice(0,FOES);for(const e of room.enemies)if(!L.includes(e)){e.hp=0;e.deadRecorded=true;e.x+=999;}window.__L=L;
  L.forEach((e,i)=>{const a=[-.3,1.6,-2.2][i],r=[1.6,3.6,4][i];e.x=player.x+Math.cos(a)*r;e.y=player.y+Math.sin(a)*r;e.visible=true;e.spawnState='active';e.hp=e.maxHp=attackPower()*(kind==='parry'?3:6);e.__sp=e.speed;if(i)e.speed=0;});player.direction='right';target=L[0].id;},[kind,Number(process.env.FOES||3)]);
await p.evaluate(()=>{__step(2);draw();});await p.waitForTimeout(2500);
const N=Math.round(Number(sec)*30),k0=await p.evaluate(()=>__kills),log=[];
for(let i=0;i<N;i++){const s=await p.evaluate(([i,kind])=>{let e=window.__L?.[0];if(kind!=='crowd'&&kind!=='dream'&&e&&!(e.hp>0)){const o=window.__L.find(q=>q.hp>0);if(o){window.__L.splice(window.__L.indexOf(o),1);window.__L.unshift(o);o.speed=o.__sp||2;e=o;target=o.id;}}
  __step(2,()=>{if(kind==='crowd'||kind==='dream'){keys.add('attack');return;}
   if(kind==='duel'||kind==='plain'){if(player.attackCD<=0&&e.hp>0)basicAttack(true);return;}
   // parry: 적이 때리는 순간에 튕기고 되받아 벤다
   const a=e.attack,W=+(a?.castWindup150??a?.shape154?.windup??.5);if(!a&&e.hp>0)e.cd=Math.min(e.cd||0,.12);if(a&&!player.guard&&a.elapsed>=W-.12&&a.elapsed<W){guardStart();window.__g=time;}if(player.guard&&time-window.__g>.35){guardEnd();}
   window.__opened=time<(window.__until||0);if(player.counter>0||window.__STORYWORLD_ACTION_R2130__?.opening?.(e)>0){if(player.attackCD<=0){guardEnd();basicAttack(true);}}});draw();updateHUD();
  const q=window.__STORYWORLD_ACTION_R2130__?.inspect();return {q:q&&{z:+q.zoom.toFixed(3),s:+q.slow.toFixed(3),a:q.crescents,c:q.strokes,f:q.flying,o:q.openings,T:q.lastTier,st:q.stats,e:q.lastError,im:[...imageCache.keys()].filter(k=>/r2130|hwando-ink-sweep/.test(k)).map(k=>imageCache.get(k).ready),g:effects.findIndex(e=>e.r2130Sentinel),ego:window.__STORYWORLD_EGO_SOVEREIGN_R1046__?.formActive?.(),W:zoom},t:+time.toFixed(2),k:__kills,fx:effects.length,n:room.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<6).length,hp:Math.round(e?.hp||0),c:+(player.counter||0).toFixed(2),a:e?.attack?JSON.stringify(e.attack).slice(0,160):0};},[i,kind]);log.push(s);
 await p.screenshot({path:`${out}/${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:88,timeout:120000});if(i%30===29)lg(i+1+'장');}
fs.writeFileSync(out+'/log.json',JSON.stringify(log));lg(JSON.stringify({kills:log.at(-1).k-k0,fxMax:Math.max(...log.map(l=>l.fx)),near:log[0].n,errs}));await b.close();
