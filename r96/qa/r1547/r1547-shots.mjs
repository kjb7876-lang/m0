// R1547 심사용 전후 장면: 같은 자리·같은 순간(공격 준비/치는 때)에 시간을 멈추고 찍는다. 헤드리스 소프트웨어 렌더링(실기기 아님).
//  실행: TAG=before|after SW_URL=… OUT=폴더 [ONLY=1,2,…] [PHONE=1] node r1547-shots.mjs
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',TAG=E.TAG||'after',OUT=(E.OUT||'/tmp/')+'/',PH=E.PHONE==='1',ONLY=(E.ONLY||'1,2,3,4,5,6,7').split(',');
const SC=[
 {k:'1',n:'root-tracker',surv:true},
 {k:'2',n:'storyteller',sam:'sz115-RF-1',boss:true,d:2.2,when:'melee'},
 {k:'3',n:'faceless-student',sam:'sz115-S02-1',name:'얼굴 없는 학생',d:3.2,when:'ranged'},
 {k:'4',n:'false-mercy',reg:'u202',layer:'STORY',name:'가짜 자비 수집가',d:3.2,when:'ranged'},
 {k:'5',n:'resonance-knight',reg:'u206',layer:'DREAM',name:'중앙이주 공명기사 우두머리',d:2.8,when:'ranged'},
 {k:'6',n:'stealth-patrol',sam:'sz115-S02-2',patrol:true,d:.9,when:'swing'},
 {k:'7',n:'sleeping-patrol',sam:'sz115-RG-7',patrol:true,d:.9,when:'swing'}];
const b=await chromium.launch();
for(const s of SC){if(!ONLY.includes(s.k))continue;const ctx=await b.newContext(PH?{viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:960,height:540},deviceScaleFactor:2});
 await ctx.addInitScript(()=>localStorage.setItem('storyworld.r790.npc','{"on":false}'));const p=await ctx.newPage();
 const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{}),loaded=()=>p.waitForFunction(()=>!loading,null,{timeout:200000});
 try{await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
  if(s.surv){await p.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal'));await p.waitForFunction(()=>window.__STORYWORLD_SURVIVAL_R600__.here()&&!loading&&window.__STORYWORLD_SURVIVAL_R600__.state().ready,null,{timeout:240000,polling:200});}
  else{await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.activate('777'));await loaded();await skip();
   if(s.sam)await p.evaluate(z=>window.__STORYWORLD_SAMONG_R103__.goZone(z),s.sam);else await p.evaluate(([r,l])=>enterRegion(r,null,{layer:l,restore:true}),[s.reg,s.layer]);await loaded();await skip();
   if(s.name)await p.waitForFunction(n=>room.enemies.some(e=>e.name===n&&e.hp>0),s.name,{timeout:90000,polling:300});}
  const r=await p.evaluate(async s=>{const Z=window.__STORYWORLD_SURVIVAL_R600__,calm=()=>{if(s.surv){if(modal)document.getElementById('r600Pick0')?.click();if(Z.narr().playing)Z.skipNarration();Z.qaCoreHp?.(1e9);}else if(modal)closePanel(true);for(let i=0;i<50&&storyScene;i++)advanceScene();player.hp=maxHP();};
   let e=null,L=[];if(s.surv){const c=room.survivalR600.centre;player.x=c.x+9;player.y=c.y;const N=room.survivalR600.roster.normal.filter(q=>/뿌리 추적자/.test(q.name)),R=N.length?N:room.survivalR600.roster.normal;room.enemies.length=0;for(let i=0;i<14;i++){const a=i/14*6.283,q=Z.wings.spawn(R[i%R.length],{x:player.x+Math.cos(a)*(2+i%2),y:player.y+Math.sin(a)*(2+i%2)});if(q){Z.wings.swarm(q,false);q.r600Core=false;L.push(q);}}}
   else{e=s.patrol?room.enemies.find(q=>q.samongPatrolR115):s.boss?room.enemies.find(q=>q.boss&&q.hp>0):room.enemies.find(q=>q.name===s.name&&q.hp>0);
    if(!e&&s.boss){const A=window.__STORYWORLD_SAMONG_R103__,C=window.__STORYWORLD_SAMONG_ZONES_R115__.chapters,ep=Object.keys(C).find(k=>C[k].some(z=>z.id===s.sam)),bs=C[ep].find(z=>z.id===s.sam).boss||A.episodes.find(q=>q.key===ep).boss;e=A.spawnMob(bs.donor,{x:player.x+3,y:player.y},{boss:true,name:bs.name,tag:'s1547'});e.samongBoss=true;}
    if(!e)return null;L=[e];if(s.patrol){const x=room.samongR115Patrol,u=x.units.find(u=>u.id===e.id);x.units.length=1;x.units[0]=u;u.chase=0;u.swing=0;u.swingAgain=0;x.hit=-9;}}
   const at={x:player.x,y:player.y};room.enemies=L.slice();if(e){e.spawnState='active';e.graceUntil=0;if(e.boss){room.engaged=true;e.phaseStage='active';}e.x=e.homeX=at.x+s.d*.94;e.y=e.homeY=at.y+s.d*.34;}
   /* 그림이 올 시간 */const W0=Date.now();while(Date.now()-W0<5000){calm();for(const q of L){q.maxHp=1e9;q.hp=1e9;}player.x=at.x;player.y=at.y;await new Promise(r=>setTimeout(r,100));}
   const t0=time,W=Date.now(),lim=s.surv?6:s.when==='melee'?9:8;let hit=false;
   const ok=()=>s.surv?time-t0>lim:s.when==='melee'?!!(e.attack&&e.attack.elapsed>.1)||(e.storyAttackState5&&time<e.storyAttackUntil5&&e.attack):s.when==='swing'?!!(e.storyAttackState5&&time<e.storyAttackUntil5&&time>=e.storyAttackStart5-.05)||player.hp<maxHP()-1:(e.r1210?.mode==='fire'||(e.rangedWindup>0&&e.rangedWindup<.2));
   while(!hit&&time-t0<lim+1&&Date.now()-W<100000){calm();player.x=at.x;player.y=at.y;room.enemies=room.enemies.filter(q=>L.includes(q));for(const q of L){q.maxHp=1e9;q.hp=1e9;}if(s.patrol){const u=room.samongR115Patrol.units[0];if(!u.swing&&!hit){e.x=at.x-.25;e.y=at.y+.9;u.chase=3;}}tick(1/60);hit=ok();if(!hit)await new Promise(r=>requestAnimationFrame(r));}
   const T0=tick;tick=function(dt){return T0(dt*1e-4);};calm();const c=project(at.x,at.y);return {hit,secs:+(time-t0).toFixed(1),n:L.length,attacking:L.filter(q=>q.attack||q.r1210?.mode||q.rangedWindup>0).length,x:c.x,y:c.y,W,H};},s);
  await p.waitForTimeout(1500);await p.screenshot({path:OUT+s.k+'-'+s.n+'-'+TAG+(PH?'-phone':'')+'.jpg',type:'jpeg',quality:88});console.log(s.k,s.n,TAG,JSON.stringify(r));
 }catch(x){console.log(s.k,s.n,TAG,'FAIL',String(x).split('\n')[0]);}await ctx.close();}
await b.close();
