// R1690 떼 싸움 한 장면을 멈춰 두고 상한을 끈 그림·켠 그림을 번갈아 찍는다(헤드리스 소프트웨어 그래픽, CI 밖. 실제 GPU 확인이 아니다)
//  SW_URL=http://127.0.0.1:4410/m0/ [WARM=16] [SHOTS=20,45,70] node haze-film.mjs <나올 폴더> <crowd|dream> 1 [가로x세로]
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
await p.waitForFunction(()=>{const c=document.getElementById('r1138Curtain');if(modal)closePanel(true);return !c||getComputedStyle(c).display==='none'||+getComputedStyle(c).opacity<.02;},null,{timeout:90000,polling:300}).catch(()=>lg('가림막 남음'));await p.waitForTimeout(3000);lg('걷힘');
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;let clk=performance.now();const c0=clk,d0=Date.now();performance.now=()=>clk;Date.now=()=>d0+clk-c0;
 const Z=()=>window.__STORYWORLD_SURVIVAL_R600__;window.__kills=0;{const k=killEnemy;killEnemy=function(e,...a){const f=e&&!e.deadRecorded,r=k.call(this,e,...a);if(f&&e.deadRecorded)window.__kills++;return r;};}
 window.__clk=ms=>{clk+=ms;};window.__step=(n,f)=>{for(let i=0;i<n;i++){clk+=1000/60;if(modal){const c=document.getElementById('r600Pick0');if(c)c.click();else{const nx=document.getElementById('storyNext');if(nx&&storyScene)nx.click();else closePanel(true);}}if(Z()?.narr?.().playing)Z().skipNarration();player.hp=maxHP();f&&f(i);tick(1/60);}cameraTick(n/60);};});
if(crowd){// 몹이 떼로 붙을 때까지 그리지 않고 돌린다
 for(let i=0;i<Number(process.env.WARM||24);i++){await p.evaluate(()=>__step(30,()=>{keys.add('attack');}));await p.waitForTimeout(5);}
 lg(await p.evaluate(()=>JSON.stringify({t:time,lv:window.__STORYWORLD_SURVIVAL_R600__.state()?.lv,near:room.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<6).length,kills:__kills})));
 await p.evaluate(()=>{for(let i=0;i<4;i++){draw();}});await p.waitForTimeout(3000);
 await p.evaluate(()=>{const near=()=>room.enemies.filter(e=>e.hp>0&&!e.boss&&e.spawnState==='active').sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y));
  const L=near().slice(0,34);L.forEach((e,i)=>{const a=i*2.399,r=1.7+.42*Math.sqrt(i)*1.5;const x=player.x+Math.cos(a)*r,y=player.y+Math.sin(a)*r;if(!blocked(x,y,.3,room)){e.x=x;e.y=y;}});});}
else await p.evaluate(([kind,FOES])=>{keys.clear();auto=false;guide=false;const L=room.enemies.filter(e=>e.hp>0&&!e.boss).slice(0,FOES);for(const e of room.enemies)if(!L.includes(e)){e.hp=0;e.deadRecorded=true;e.x+=999;}window.__L=L;
  L.forEach((e,i)=>{const a=[-.3,1.6,-2.2][i],r=[1.6,3.6,4][i];e.x=player.x+Math.cos(a)*r;e.y=player.y+Math.sin(a)*r;e.visible=true;e.spawnState='active';e.hp=e.maxHp=attackPower()*(kind==='parry'?3:6);e.__sp=e.speed;if(i)e.speed=0;});player.direction='right';target=L[0].id;},[kind,Number(process.env.FOES||3)]);
await p.evaluate(()=>{__step(2);draw();});await p.waitForTimeout(2500);

const VAR=JSON.parse(process.env.VAR||'{"off":false,"on":true}'),SHOTS=(process.env.SHOTS||'20,45,70').split(',').map(Number);
let at=0;for(const S of SHOTS){while(at<S){await p.evaluate(()=>{__step(2,()=>{keys.add('attack');});});at++;}
 for(let w=0;w<8;w++){await p.evaluate(()=>{__clk(80);draw();});await p.waitForTimeout(120);}
 for(const [k,v] of Object.entries(VAR)){const r=await p.evaluate(v=>{const H=window.__STORYWORLD_FX_HAZE_R1690__,A=window.__STORYWORLD_FX_ALPHA_R1369__;H.set(v);draw();const L=[],s0=H.inspect().stats;for(let i=0;i<4;i++){const a=A.inspect().stats.ms;draw();L.push(+(A.inspect().stats.ms-a).toFixed(2));}const I=H.inspect();return [L,+I.force.toFixed(2),+I.stats.peak.toFixed(2),I.stats.softened-s0.softened,I.stats.errors,effects.length,room.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<8).length];},v);
  await p.screenshot({path:`${out}/${S}-${k}.jpg`,type:'jpeg',quality:90});lg(S+' '+k+' '+JSON.stringify(r).slice(0,700));}}
// MOVIE=장수: 같은 싸움을 한 장마다 끔·켬 두 번 그려 나란히 견준다(1/30초 간격)
for(let i=0;i<Number(process.env.MOVIE||0);i++){await p.evaluate(()=>__step(2,()=>{keys.add('attack');}));for(const [k,v] of [['off',false],['on',true]]){await p.evaluate(v=>{window.__STORYWORLD_FX_HAZE_R1690__.set(v);draw();},v);await p.screenshot({path:`${out}/m-${k}-${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:88});}}
lg(JSON.stringify(errs));await b.close();
