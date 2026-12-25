// In-game transitions meter: SW_URL=… node trplay.mjs <hero> <out.json> [scenario-regex]
//  real game (headless), clock stepped 1/60 s per frame; every frame the rig's own feet, joints and body yaw are written down
import {chromium,go,skip,URL as BASE} from '/home/user/m0/r96/qa/r444/lib.mjs';import fs from 'node:fs';
const HERO=process.argv[2]||'hunter',OUT=process.argv[3]||'/tmp/w/tr3/play/'+HERO+'.json',RE=process.argv[4]||'.',FPS=+(process.env.FPS||60);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errs=[],ctx=await b.newContext({viewport:{width:320,height:200}});await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));localStorage.setItem('storyworld.r663.skillgrowth','{"on":false}');localStorage.setItem('storyworld.r1275.unlock','0');localStorage.setItem('storyworld.r953.gunnerVeil','{"on":false}');});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto(BASE,{timeout:120000});await p.locator('#campaignNew54').click({timeout:100000,force:true});await p.locator('#slotConfirmR73').click({force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:100000});await skip(p);
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip(p);await go(p,'dist00');
await p.evaluate(async h=>{player.hp=player.maxHp=99999;player.mp=player.maxMp=9999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);const base=h==='persona'?'lauren':h==='ego'?'hwando':h;try{await ensureImages(heroPaths(base));}catch(_){}player.hero=base;player.personaHeroR1113=h==='persona';player.egoSovereignR1046=h==='ego';player.combo=0;},HERO);
await p.waitForFunction(h=>{if(modal)closePanel(true);const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.hero===h&&i.shown&&i.attackVariant;},HERO,{timeout:120000});
const res=await p.evaluate(async([RE,FPS,LOOKAT])=>{const re=new RegExp(RE),D=180/Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));window.requestAnimationFrame=()=>0;const clk={t:performance.now()};performance.now=()=>clk.t;const d0=Date.now(),t0=clk.t;Date.now=()=>d0+clk.t-t0;
 const H=window.__STORYWORLD_HERO_R1600__,e=room.enemies.find(x=>x.hp>0&&!x.boss&&!x.midboss),A=()=>H.actor(),JN=['Pelvis','Spine_Chest','Head','Forearm_L','Forearm_R','Weapon_Socket_L','Weapon_Socket_R','Shin_L','Shin_R','Foot_L','Foot_R'],QN=['Pelvis','Spine_Low','Spine_Chest','Head','Arm_L','Forearm_L','Arm_R','Forearm_R','Thigh_L','Shin_L','Foot_L','Thigh_R','Shin_R','Foot_R'],out={};let far=true,rows=null;
 const r5=v=>Math.round(v*1e4)/1e4;
 const R3=window.__STORYWORLD_PHASE1__.controller.state.three,rd=R3.renderer;/* no pixels: only the matrix update and the scene hook that moves the hero */if(!LOOKAT)rd.render=function(sc,cam){sc.updateMatrixWorld?.();if(cam&&!cam.parent)cam.updateMatrixWorld?.();sc.onBeforeRender?.(rd,sc,cam,null);};const tw0=d0;
 const frame=()=>{clk.t+=1000/FPS;if(modal)closePanel(true);for(let i=room.enemies.length;i--;)if(room.enemies[i]!==e||far)room.enemies.splice(i,1);e.speed=0;e.damage=0;e.attack=null;if(e.hp<1e7)e.hp=e.maxHp=1e8;player.hp=player.maxHp;player.mp=player.maxMp;auto=false;guide=false;tick(1/FPS);window.draw?draw():0;
  if(rows){const a=A(),R=a.look.rig,S=R.state,I=a.I;rows.push({t:time,x:r5(a.X),z:r5(a.Z),yaw:r5(I.yaw),kind:S.kind,clip:S.clip,st:S.stroke,ly:!!S.layered,mv:!!I.moving,at:I.attack?.id??0,sk:I.skill?.id??0,led:!!a.led,f:R.feet.map(f=>{const w=[0,0,0];R.at(f.i,f.ball,w);return[r5(w[0]),r5(w[1]-(R.root.y||0)),r5(w[2]),f.mode];}),p:JN.flatMap(n=>{const i=R.ix[n]*3;return[r5(R.GP[i]),r5(R.GP[i+1]),r5(R.GP[i+2])];}),q:QN.map(n=>{const i=R.ix[n]*4;return[r5(R.GQ[i]),r5(R.GQ[i+1]),r5(R.GQ[i+2]),r5(R.GQ[i+3])];})});}};
 const run=n=>{for(let i=0;i<n;i++)frame();},home=()=>{route=[];player.moving=false;player.x=57;player.y=68.5;},sec=s=>Math.round(s*FPS),away=()=>{far=true;target=null;},place=(yaw,d)=>{far=false;if(!room.enemies.includes(e))room.enemies.push(e);e.homeX=e.x=player.x+Math.sin(yaw)*d;e.homeY=e.y=player.y+Math.cos(yaw)*d;e.hp=e.maxHp=1e8;target=e.id;};
 const go=(yaw,d=9)=>{route=[{x:player.x+Math.sin(yaw)*d,y:player.y+Math.cos(yaw)*d}];};const stop=()=>{route=[];player.moving=false;};
 const take=async(name,f)=>{if(!re.test(name))return;away();home();run(sec(1.9));rows=[];const info=f()||{};out[name]={...info,rows};rows=null;await new Promise(r=>setTimeout(r,0));};
 const hit=(want)=>{player.attackCD=0;const t=time;basicAttack(true);return{t0:t,want};},range=Math.min(4,(HEROES[player.hero]?.range||2)*.6);
 for(const ang of [0,45,90,135,180,-90]){await take('turn'+ang,()=>{const y=A().I.yaw+ang/D;run(2);place(y,range);const h=hit(y);run(sec(1.1));return h;});}
 for(const ang of [0,90,180])await take('start'+ang,()=>{const y=A().I.yaw+ang/D;run(2);const t=time;go(y);run(sec(.8));return{t0:t,want:y};});
 for(const ang of [60,90,135,180])await take('veer'+ang,()=>{const y=A().I.yaw;go(y);run(sec(.7));const t=time;go(y+ang/D);run(sec(.8));return{t0:t,want:y+ang/D};});
 for(const u of [.42,.55,.68,.8])await take('stop'+u,()=>{const y=A().I.yaw;go(y);run(sec(u));const t=time;stop();run(sec(.8));return{t0:t,want:y};});
 for(const ang of [0,90,180])await take('chase'+ang,()=>{const y=A().I.yaw;go(y);run(sec(.6));stop();place(y+ang/D,range);const h=hit(y+ang/D);run(sec(1.1));return h;});
 for(const ang of [90,180])await take('next'+ang,()=>{const y=A().I.yaw;place(y,range);hit(y);let t=time,g=0;while(player.attackCD>1/FPS+1e-6&&g++<200)frame();place(y+ang/D,range);const h=hit(y+ang/D);run(sec(1.1));return h;});
 for(const ang of [0,120,180])await take('leave'+ang,()=>{const y=A().I.yaw;place(y,range);hit(y);run(sec(.34));away();const t=time;go(y+ang/D);run(sec(.8));return{t0:t,want:y+ang/D};});
 const cast=k=>{const y=A().I.yaw;if(k==='q'){player.specialCD=0;special();}else{(player.storyWER??={ready:{},buffs:{}}).ready[player.hero+':'+k]=0;window.__STORYWORLD_WER__.cast(k,false);}return y;},dash=()=>{player.blinkCD=0;blink();};
 for(const k of ['q','w','e','r']){await take('dashin_'+k,()=>{const y=A().I.yaw;place(y,range);run(2);cast(k);run(sec(.14));const t=time;dash();run(sec(.8));return{t0:t,want:y};});
  await take('leave_'+k,()=>{const y=A().I.yaw;place(y,range);run(2);cast(k);run(sec(.5));away();const t=time;go(y+2);run(sec(.8));return{t0:t,want:y+2};});
  await take('run_'+k,()=>{const y=A().I.yaw;go(y,12);run(sec(.5));place(y,range+4);const t=time;cast(k);run(sec(1));return{t0:t,want:y};});
  await take('back_'+k,()=>{const y=A().I.yaw;place(y+Math.PI,range);run(2);const t=time;cast(k);run(sec(.9));return{t0:t,want:y+Math.PI};});}
 await take('dash',()=>{const y=A().I.yaw;run(2);const t=time;dash();run(sec(.8));return{t0:t,want:y};});
 await take('dashrun',()=>{const y=A().I.yaw;run(2);dash();run(sec(.2));const t=time;go(y+1.2);run(sec(.8));return{t0:t,want:y+1.2};});
 await take('dashhit',()=>{const y=A().I.yaw;run(2);dash();run(sec(.12));place(y+2,range);const h=hit(y+2);run(sec(.9));return h;});
 out.meta={lead:H.inspect().actor?.lead??null,range,fps:FPS,cd:HEROES[player.hero]?.interval};return out;},[RE,FPS,!!process.env.PIX]);
await b.close();fs.writeFileSync(OUT,JSON.stringify({hero:HERO,errs,...res}));console.log(HERO,'scenes',Object.keys(res).length-1,'errors',errs.length,errs[0]||'');
