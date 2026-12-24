// R1600 새 3D 영웅 브라우저 검사(헤드리스 소프트웨어 렌더링 — 실제 GPU·휴대폰·자연 플레이는 미검증)
//  SW_URL=http://127.0.0.1:4410/m0/ HERO=slayer node r96/qa/r1600/r1600-browser.mjs   (HERO 를 빼면 slayer)
//  ① 새 몸이 실제 게임에 서고 예전 모델·예전 공격 파일을 받지 않는다  ② 첫 피해 .25초 = 칼끝이 가장 빠른 때  ③ 이어 베는 동안 왼손이 자루에 있다
//  ④ 달릴 때 디딘 발이 미끄러지지 않는다  ⑤ Q·W·E·R·점멸·막기·피격이 저마다 제 동작, 못 쓴 기술은 읽지 않는다  ⑥ 발밑 검은 원반은 걷고 고리는 남긴다
//  창 영웅(네온)은 첫 피해가 .16초이고 나머지는 대검과 같은 눈금으로 본다
//  맨손으로 시전하는 영웅(윤서하)은 ②를 '쏘는 순간 = 손이 가장 빠른 때'로, ③을 '긴 머리와 후광이 게임에서 따로 움직이고 시전마다 후광이 한 눈금 돈다'로 본다
//  ⑦ 동작 파일을 못 받으면 모델까지 통째로 예전 것  ⑧ 끄면 예전 그대로  ⑨ 오류 0
import {chromium,go,skip,URL as BASE} from '../r444/lib.mjs';
const HERO=process.env.HERO||'slayer',KIND={slayer:{ko:'대검',lead:.25,armed:true,arm:'greatsword'},neon:{ko:'창',lead:.16,armed:true,arm:'spear',win:.30/* 창은 .35초마다 다음 획이 시작된다 → 첫 획만 잰다 */},seoha:{ko:'맨손',lead:.16,armed:false,halo:true}}[HERO],checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log(p?'ok  ':'FAIL',n,d===undefined?'':JSON.stringify(d).slice(0,500));};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
async function open({off=false,block=null}={}){
 const errs=[],asked=[],ctx=await b.newContext({viewport:{width:480,height:300}});await ctx.addInitScript(off=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));localStorage.setItem('storyworld.r663.skillgrowth','{"on":false}');localStorage.setItem('storyworld.r1275.unlock','0');if(off)localStorage.setItem('storyworld.r1600.heroes','off');},off);
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(String(e).slice(0,200)));p.on('request',r=>{const u=new URL(r.url()).pathname;if(/assets\/r(1305|1306|1600|1309)\//.test(u))asked.push(u.replace(/^.*assets\//,''));});if(block)await p.route(block,r=>r.fulfill({status:404,body:''}));
 await p.goto(BASE);await p.locator('#campaignNew54').click({timeout:100000,force:true});await p.locator('#slotConfirmR73').click({force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:100000});await skip(p);
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip(p);await go(p,'dist00');
 await p.evaluate(async h=>{player.hp=player.maxHp=99999;player.mp=player.maxMp=9999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);try{await ensureImages(heroPaths(h));}catch(_){}player.hero=h;player.direction='right';},HERO);
 await p.waitForFunction(h=>{if(modal)closePanel(true);const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.hero===h&&i.shown&&i.attackVariant;},HERO,{timeout:90000});
 return{p,errs,asked,ctx};}
const inspect=p=>p.evaluate(h=>{const S=window.__STORYWORLD_PHASE1__.controller.state.three.scene,m=S.getObjectByName('r1305-'+h+'-3d-model'),names=[];m?.traverse(o=>{if(o.isMesh&&!/ink-shell|pale-shell/.test(o.name)){let v=true;for(let n=o;n;n=n.parent)if(n.visible===false)v=false;names.push((v?'':'(숨김)')+o.name);}});const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect(),q=window.__STORYWORLD_HERO_R1600__.inspect();return{variant:i.attackVariant,glb:i.glbPath,names,on:q.on,files:q.files,errors:q.errors,lastError:q.lastError,frames:q.frames};},HERO);

{const {p,errs,asked,ctx}=await open();const a=await inspect(p);
 ok('① 새 몸이 서 있다('+KIND.ko+')',a.on&&a.files[HERO]==='new'&&a.variant==='r1600'&&a.names.includes(HERO+'-body-r1600')&&a.names.includes(HERO+'-'+KIND.arm+'-r1600')===KIND.armed&&a.names.length===(KIND.armed?2:1),a);
 ok('① 예전 모델·예전 공격 파일·예전 무기를 받지 않고, 새 파일은 한 번씩만',!asked.some(u=>u.startsWith('r1305/'+HERO+'-3d')||u.startsWith('r1306/'+HERO)||(KIND.armed&&u.startsWith('r1309/')))&&['r1600/'+HERO+'-3d.glb','r1600/'+HERO+'-motion.bin'].every(f=>asked.filter(u=>u===f).length===1),asked);
 // 게임 시계를 한 장면씩 넘긴다. 다른 몹은 멀리, 과녁 한 마리만
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const clk={t:performance.now()};performance.now=()=>clk.t;const d0=Date.now(),t0=clk.t;Date.now=()=>d0+clk.t-t0;const R=window.__STORYWORLD_PHASE1__.controller.state.three,T=R.T,e=room.enemies.find(x=>x.hp>0&&!x.boss&&!x.midboss);
  player.x=57;player.y=68.5;const L=window.__L={T,e,rows:[],cost:[],far:true,place(dx,dy){L.far=false;if(!room.enemies.includes(e))room.enemies.push(e);e.homeX=e.x=player.x+dx;e.homeY=e.y=player.y+dy;e.hp=e.maxHp=1e8;target=e.id;},away(){L.far=true;},
   frame(each){clk.t+=1000/60;if(modal)closePanel(true);/* 순찰 몹은 멀리 옮겨도 게임이 제자리(영웅 곁)로 다시 세운다 → 과녁 말고는 명단에서 뺀다 */for(let i=room.enemies.length;i--;)if(room.enemies[i]!==e||L.far)room.enemies.splice(i,1);e.speed=0;e.damage=0;e.attack=null;if(e.hp<1e7)e.hp=e.maxHp=1e8;player.hp=player.maxHp;player.mp=player.maxMp;auto=false;guide=false;tick(1/60);cam.x=player.x;cam.y=player.y;draw();each?.();},
   run(n,each){for(let i=0;i<n;i++)L.frame(each);},A:()=>window.__STORYWORLD_HERO_R1600__.actor(),state:()=>window.__STORYWORLD_HERO_R1600__.inspect(),bone:n=>new T.Vector3().setFromMatrixPosition(L.A().look.bones[L.A().look.rig.ix[n]].matrixWorld)};
  L.run(130);/* 싸울 일이 1.6초 없으면 쉰다 */});
 const calm=await p.evaluate(()=>[__L.state().actor.clip,__L.state().cleared]);ok('쉬는 자세(적이 없으면 힘을 뺌)',calm[0]==='calm',calm);ok('⑥ 발밑 검은 원반을 걷는다',calm[1]>0,calm[1]);
 // 게임의 달리기는 6.47칸/초 하나다. 적의 둔화·속박에 걸리면 그 .48~.76배로 느려진다. 두 빠르기 모두 디딘 발이 땅에 붙어야 한다
 const runs=slow=>p.evaluate(slow=>{const L=__L;L.away();L.run(80);if(slow)player.heroSlowUntil150=time+9;/* 엔진의 둔화(.62배) */const names=['Foot_L','Foot_R'].filter(n=>L.A().look.rig.ix[n]!==undefined),last={},slip=[],sp=[];let low=9,px=player.x;const x0=player.x;route=[{x:x0+9,y:player.y}];for(let i=0;i<78;i++){L.run(1);const v=(player.x-px)*60;px=player.x;if(i<38)continue;sp.push(v);for(const n of names){const q=L.bone(n);low=Math.min(low,q.y);(last[n]??=[]).push(q);}}
  for(const n of names){const a=last[n];for(let i=1;i<a.length;i++)if(a[i].y<low+.025&&a[i-1].y<low+.025)slip.push(Math.hypot(a[i].x-a[i-1].x,a[i].z-a[i-1].z)*60);}slip.sort((a,b)=>a-b);sp.sort((a,b)=>a-b);const clip=L.state().actor.clip;route=[];player.moving=false;player.heroSlowUntil150=0;player.x=57;player.y=68.5;return{clip,n:slip.length,mid:slip[slip.length>>1],mean:slip.reduce((a,b)=>a+b,0)/slip.length,speed:sp[sp.length>>1]};},slow);
 const slides=(n,r,lo,hi)=>ok('④ '+n+' 디딘 발 미끄러짐이 달리는 빠르기의 1/8 안',r.clip==='run'&&r.n>=6&&r.speed>lo&&r.speed<hi&&r.mean<r.speed/8,r);
 slides('평소 달리기:',await runs(false),5,8);
 if(KIND.armed){const hit=await p.evaluate(win=>{const L=__L,rows=[];L.place(2,0);L.run(40);player.attackCD=0;const h0=hitEnemy,t0=time;let first=null;hitEnemy=function(x,...a){const q=x.hp,o=h0.call(this,x,...a);if(x===L.e&&x.hp<q&&first===null)first=time-t0;return o;};let prev=null,miss=0;basicAttack(true);
  for(let i=0;i<170;i++){L.run(1);const w=L.A().look.meshes.find(m=>!m.isSkinnedMesh),v=new L.T.Vector3(0,0,0),g=w.geometry;g.boundingBox||g.computeBoundingBox();v.set(0,g.boundingBox.max.y,0).applyMatrix4(w.matrixWorld);rows.push([time-t0,prev?v.distanceTo(prev)*60:0]);prev=v.clone();if(L.A().look.rig.state.kind==='attack'&&L.A().look.rig.hold()>.98)miss=Math.max(miss,L.A().look.rig.arms[0].miss||0);if(player.attackCD<=0)basicAttack(true);}
  hitEnemy=h0;const w=rows.filter(r=>r[0]<win),top=w.reduce((a,b)=>b[1]>a[1]?b:a);return{first,top:top[0],speed:top[1],miss,events:L.state().events};},KIND.win||.5);
 ok('② 첫 피해가 누른 지 '+KIND.lead+'초',Math.abs(hit.first-KIND.lead)<.02,hit);ok('② 피해 순간과 칼끝이 가장 빠른 때가 .07초 안',Math.abs(hit.first-hit.top)<=.07&&hit.speed>8,[hit.first,hit.top,hit.speed]);ok('③ 이어 베기 4번 넘게, 왼손과 자루 틈 3cm 안',hit.events.attack>=4&&hit.miss<=.03,[hit.events,hit.miss]);}
 else{const cast=await p.evaluate(()=>{const L=__L,rows=[],roll=[];L.place(4,0);L.run(40);player.attackCD=0;const h0=hitEnemy,t0=time,n0=projectiles.length;let fired=null;hitEnemy=function(x,...a){if(fired===null)fired=time-t0;return h0.call(this,x,...a);};const S=()=>L.A().look.rig.state,r0=S().halo?.roll,arms=['Weapon_Socket_R','Weapon_Socket_L'];let prev=null,lag=0,ring=0;basicAttack(true);
   for(let i=0;i<150;i++){L.run(1);if(fired===null&&projectiles.length>n0)fired=time-t0;const c=L.bone('Spine_Chest'),q=arms.map(n=>L.bone(n).sub(c));rows.push([time-t0,prev?Math.max(...q.map((v,k)=>v.distanceTo(prev[k])*60)):0]);prev=q;const rig=L.A().look.rig;if(rig.ix.Tail_9!==undefined){const a=L.bone('Tail_9').sub(L.bone('Head'));if(L.t0)lag=Math.max(lag,a.distanceTo(L.t0));else L.t0=a.clone();const h=L.bone('Halo').sub(c);if(L.h0)ring=Math.max(ring,Math.abs(h.length()-L.h0));else L.h0=h.length();}if(player.attackCD<=0)basicAttack(true);}
   hitEnemy=h0;const w=rows.filter(r=>r[0]<.4),top=w.reduce((a,b)=>b[1]>a[1]?b:a);return{fired,top:top[0],speed:top[1],lag,ring,turned:(S().halo?.roll-r0)*180/Math.PI,casts:L.state().events.attack};});
  ok('② 누른 지 '+KIND.lead+'초에 쏨',Math.abs(cast.fired-KIND.lead)<.025,cast);ok('② 쏘는 순간과 손이 가장 빠른 때가 .07초 안',Math.abs(cast.fired-cast.top)<=.07&&cast.speed>4,[cast.fired,cast.top,cast.speed]);
  ok('③ 긴 머리와 후광이 따로 움직이고 시전마다 후광이 약 30도씩 돎',cast.casts>=4&&cast.lag>.08&&cast.ring>.004&&Math.abs(cast.turned/cast.casts-30)<9,[cast.casts,cast.lag,cast.ring,cast.turned]);}
 slides('둔화에 걸려 느린 달리기:',await runs(true),2,5);if(process.env.ONLY==='run'){await b.close();process.exit(0);}
 const skills=await p.evaluate(()=>{const L=__L,out={};L.run(90);const ev=()=>({...L.state().events}),diff=(a,b)=>Object.keys(b).filter(k=>/skill|hurt/.test(k)&&b[k]!==a[k]).join('+');
  const go=(k,f,n=80)=>{L.place(2.4,0);L.run(30);const a=ev();const r=f();let clip='';L.run(14,()=>{const s=L.state().actor;if(s&&s.kind==='skill')clip=s.clip;});L.run(n);out[k]=[r===undefined?null:r,clip,diff(a,ev())];};
  go('Q',()=>{player.specialCD=0;special();});for(const k of ['w','e','r'])go(k.toUpperCase(),()=>{(player.storyWER??={ready:{},buffs:{}}).ready[player.hero+':'+k]=0;return window.__STORYWORLD_WER__.cast(k,true);},100);go('Dash',()=>{player.blinkCD=0;blink();});
  {const a=ev();L.run(4);(player.storyWER??={ready:{},buffs:{}}).ready[player.hero+':w']=time+1e6;L.run(6);out.locked=['',L.state().actor.kind,diff(a,ev())];}
  {const a=ev();player.hurtAnim=.34;L.run(6);out.hurt=['','',diff(a,ev())];L.run(40);}{player.guard=true;let k='';for(let i=0;i<20;i++){player.guard=true;L.run(1);k=L.state().actor.clip;}player.guard=false;out.guard=[k];}return out;});
 ok('⑤ Q·W·E·R·점멸이 저마다 제 동작을 한 번씩',['Q','W','E','R','Dash'].every(k=>skills[k][1]===k&&skills[k][2]==='skill:'+k),skills);ok('⑤ 아직 못 쓰는 기술은 읽지 않는다',skills.locked[2]==='',skills.locked);ok('⑤ 피격과 막기',skills.hurt[2]==='hurt'&&/guard/i.test(skills.guard[0]),[skills.hurt,skills.guard]);
 const end=await inspect(p);ok('⑨ 모듈 오류·페이지 오류 0',end.errors===0&&errs.length===0,[end.lastError,errs]);await ctx.close();}

{const {p,errs,asked,ctx}=await open({block:new RegExp('r1600/'+HERO+'-motion\\.bin')});const a=await inspect(p);
 ok('⑦ 동작 파일을 못 받으면 모델까지 예전 것(반쪽 조합 없음)',a.files[HERO]==='old'&&a.variant==='r1306'&&!a.names.some(n=>/-r1600$/.test(n))&&asked.some(u=>u.startsWith('r1305/'+HERO+'-3d'))&&a.errors===0&&errs.length===0,[a.variant,a.names,errs]);await ctx.close();}
{const {p,errs,asked,ctx}=await open({off:true});const a=await inspect(p);
 ok('⑧ 끄면 새 파일을 받지 않고 예전 그대로',a.on===false&&a.variant==='r1306'&&!asked.some(u=>/^r1600\//.test(u))&&errs.length===0,[a.variant,asked]);await ctx.close();}
await b.close();const bad=checks.filter(x=>!x).length;console.log(`R1600 browser ${HERO} ${checks.length-bad}/${checks.length}`);process.exit(bad?1:0);
