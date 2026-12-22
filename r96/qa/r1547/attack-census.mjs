// R1547 모든 모드 몹·보스 공격 전수(헤드리스 — 실기기·자연 플레이 검증 아님). 사용자 2026-12-22 "공격하지 않는 공격모션없는거 찾아서 모두 개선해 몹과 보스 모두다 모든 모드에서 전수조사".
//  지역마다 종류(이름·원본 id·급)별 한 마리를 영웅 3칸 옆에 두고 스스로 싸우게 해서 ① 공격 시작 ② 투사체·장판·실제 적중 ③ 공격 때만 나오는 그림 칸을 적는다.
//  실행: OUT=x.jsonl MODE=STORY|DREAM|SAMONG|SURV|TOWER [FROM= STEP= ZONES=a,b] SW_URL=… node attack-census.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const E=process.env,OUT=E.OUT||'attack.jsonl',FROM=+E.FROM||0,STEP=+E.STEP||1,MODE=E.MODE||'STORY',URL=E.SW_URL||'http://127.0.0.1:4410/m0/',MOB=+E.MOB||6,BOSS=+E.BOSS||11;
const b=await chromium.launch();let p,ctx;
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:400,height:225}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
 p=await ctx.newPage();p.__errs=[];p.on('pageerror',e=>p.__errs.push(String(e).slice(0,200)));
 await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
 if(MODE==='SURV'){await p.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal'));await p.waitForFunction(()=>window.__STORYWORLD_SURVIVAL_R600__.here()&&!loading&&window.__STORYWORLD_SURVIVAL_R600__.state().ready,null,{timeout:200000,polling:200});}
 else{await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
  await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();}
 await p.evaluate(()=>{const R=window.__R={m:new Map(),on:false,byId:new Map()};
  const own=o=>o&&typeof o==='object'?(o.id||null):o;const rec=o=>R.byId.get(own(o));
  const h0=hurt;hurt=function(v,s){try{const r=s&&(rec(s.owner)||rec(s.id)||rec(s));if(r){r.hits++;r.ht.push(+time.toFixed(2));}}catch(_){}return h0.apply(this,arguments);};
  const bd=drawEnemy,PEND=new WeakMap();drawEnemy=function(e,...a){const C=ctx&&ctx.commands,n0=C?C.length:0,r=R.on&&R.m.get(e),pv=r&&PEND.get(e);let st=null;
   if(r){const t=time;st=((e.attack&&typeof e.attack==='object')||(e.storyAttackState5&&t<e.storyAttackUntil5)||e.rangedWindup>0||(e.r61Action&&t<e.r61Action.endAt)||e.r1210?.mode)?'atk':e.hitTimer>0?'hit':'free';}
   const out=bd.call(this,e,...a);
   try{if(r){if(C)PEND.set(e,{c:C.slice(n0),arr:C,st,t:time});if(pv&&e.hp>0){let best=null,ba=0;for(const q of pv.c)if(q&&q.kind==='image'&&q.points&&/enemy/.test(q.owner?.kind||'')&&pv.arr.includes(q)){const P=q.points,ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1])-(P[1][1]-P[0][1])*(P[3][0]-P[0][0]));if(ar>ba){ba=ar;best=q;}}
     if(best){const s=String(best.sourcePath||best.image?.src||'?').replace(/^r\d+:outline:enemy:u:/,'').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').split('?')[0],cut=(String(best.sourcePath||'').match(/:(\d+,\d+,\d+,\d+):/)||[])[1]||'',Q=best.sourceRect;R.raw=R.raw||{};if(Object.keys(R.raw).length<60)R.raw[String(best.sourcePath||best.image?.src||'?').slice(0,160)]=[Array.isArray(Q)?Q.map(Math.round):typeof Q,best.image?.naturalWidth||best.image?.width,best.imageSize];r.d.push([+pv.t.toFixed(2),pv.st,s.replace(/:\d+,\d+,\d+,\d+:.*$/,'')+'#'+cut+'|'+(Array.isArray(Q)?Q.map(v=>Math.round(v)).join(','):'')]);}else r.none++;}}}catch(x){R.err=String(x).slice(0,200);}return out;};
  R.calm=()=>{for(let i=0;i<50&&storyScene;i++)advanceScene();const Z=window.__STORYWORLD_SURVIVAL_R600__;if(Z?.here?.()){if(modal)document.getElementById('r600Pick0')?.click();if(modal)closePanel(true);if(Z.narr().playing)Z.skipNarration();Z.qaCoreHp?.(1e9);}else if(modal)closePanel(true);player.hp=maxHP();for(const k of ['r58Bind','stun','stunned'])if(k in player&&typeof player[k]==='number')player[k]=0;};
  // 몹 무리 L 을 secs 게임 초 동안 관찰
  R.watch=async(L,secs,alone)=>{const keep=room.enemies,free=(x,y)=>!blocked(x,y,.4,room);
   // 영웅 둘레 2.4칸에 서로 보이는 빈자리가 셋도 안 되면(닫힌 문·칸막이 입구) 그 몹이 원래 서는 자리로 영웅을 옮겨 잰다
   const open=q=>{let n=0;for(let k=0;k<12;k++){const c={x:q.x+Math.cos(k*.5236)*2.4,y:q.y+Math.sin(k*.5236)*2.4};if(free(c.x,c.y)&&clearLine(c,q))n++;}return n;};
   if(open(player)<3){const c=[...L,...keep].map(e=>({x:e.homeX??e.x,y:e.homeY??e.y})).filter(q=>free(q.x,q.y)).sort((a,b)=>open(b)-open(a))[0];if(c&&open(c)>=3){player.x=c.x;player.y=c.y;}}
   const at={x:player.x,y:player.y};R.m=new Map();R.byId=new Map();const eng=room.engaged;
   L.forEach((e,n)=>{const a=n*2.1+.4;e.x=at.x+Math.cos(a)*3;e.y=at.y+Math.sin(a)*3;for(let k=0;k<12&&(!free(e.x,e.y)||!clearLine(e,at));k++){const q=a+k*.52,d=k<6?2.4:1.6;e.x=at.x+Math.cos(q)*d;e.y=at.y+Math.sin(q)*d;}e.homeX=e.x;e.homeY=e.y;e.spawnState='active';e.graceUntil=0;e.nav=[];if(!(e.maxHp>0))e.maxHp=1;e.maxHp=1e9;/* 배치 영웅·코어가 한 프레임에 쓰러뜨리지 않게 */e.deadRecorded=false;e.deadAt=undefined;e.hp=e.maxHp;if(e.boss){room.engaged=true;e.phaseStage='active';}
    const r={key:e.__k,name:e.name,nid:e.nativeId||'',boss:!!e.boss,mid:!!e.midboss,persona:!!e.persona,ai:e.ai,spd:e.speed,rng:e.combatProfile?.attackShape?.range,melee:0,ranged:0,cast:0,r61:0,shots:0,haz:0,hits:0,none:0,near:0,min:99,ev:[],ht:[],d:[],_:{}};R.m.set(e,r);R.byId.set(e.id,r);});
   room.enemies=L.slice();R.on=true;const t0=time,W0=performance.now(),seen=new WeakSet();
   try{while(time-t0<secs&&performance.now()-W0<secs*4000){R.calm();if(loading)break;player.x=at.x;player.y=at.y;player.invincible=0;
     for(const e of L){if(!room.enemies.includes(e))room.enemies.push(e);e.hp=Math.max(e.hp,e.maxHp*.8);}room.enemies=room.enemies.filter(e=>L.includes(e)||R.byId.has(e.r61Clone?.owner));
     for(let k=0;k<3;k++){tick(1/30);const t=+(time).toFixed(2);for(const [e,r] of R.m){const _=r._,d=Math.hypot(e.x-player.x,e.y-player.y);r.min=Math.min(r.min,+d.toFixed(2));if(d<2)r.near+=1/30;
       if(e.attack&&typeof e.attack==='object'&&e.attack!==_.a){_.a=e.attack;r.melee++;r.ev.push([t,'m']);}if(e.rangedWindup>0&&!_.w){r.ranged++;r.ev.push([t,'r']);}_.w=e.rangedWindup>0;
       if(e.storyAttackState5&&e.storyAttackStart5!==_.s&&e.storyAttackUntil5>time){_.s=e.storyAttackStart5;r.cast++;r.ev.push([t,'c']);}if(e.r1210?.mode==='windup'&&!_.q)r.ev.push([t,'d']);_.q=e.r1210?.mode;if(e.r61Action&&e.r61Action!==_.r){_.r=e.r61Action;r.r61++;r.ev.push([t,'6']);}}
      for(const [arr,k2] of [[projectiles,'shots'],[hazards,'haz']])for(const q of arr){if(!q||q.friendly||seen.has(q))continue;seen.add(q);const o=q.owner,r=R.byId.get(o&&typeof o==='object'?o.id:o);if(r){r[k2]++;if(!r.ev.length||t-r.ev.at(-1)[0]>.4)r.ev.push([t,k2[0]]);}}}
     /* 3D 몸(탑)은 자세 이름도 모은다 */try{for(const i of window.__STORYWORLD_MOB3D_R1410__?.inspect?.().instances||[])(R.pose3||(R.pose3={}))[i.kind+':'+i.pose]=1;}catch(_){}
     await new Promise(r=>requestAnimationFrame(r));}}finally{R.on=false;}
   const out=[...R.m.values()].map(({_,...r})=>{const A={},O={};for(const [,st,k] of r.d){const M=st==='atk'?A:O;M[k]=(M[k]||0)+1;}const U=new Set(Object.keys(A).filter(k=>!O[k]||A[k]>=3*O[k]||/atk|attack|strike|cast|skill/i.test(k.split('#')[0])));
     const posed=r.ev.filter(([t])=>r.d.some(([q,,k])=>q>=t-.9&&q<=t+1&&(U.has(k)||/atk|attack|strike|cast|skill/i.test(k.split('#')[0])))).length;
     const isA=(st,k)=>st==='atk'&&U.has(k)||/atk|attack|strike|cast|skill/i.test(k.split('#')[0]);const bare=r.ht.filter(h=>!r.d.some(([q,st,k])=>q>=h-1.6&&q<=h+.2&&isA(st,k))).length;const src={};for(const [,st,k] of r.d){const s=st+' '+k.split('#')[0];src[s]=(src[s]||0)+1;}const {d,ev,ht,...x}=r;return {...x,bare,near:+x.near.toFixed(1),secs:+(time-t0).toFixed(1),ev:ev.length,posed,atkDraw:Object.keys(A).length,uniq:U.size,draws:d.length,evs:ev.slice(0,12),src};});
   for(const o of out){const e=[...R.m.keys()].find(q=>R.m.get(q).name===o.name&&R.m.get(q).nid===o.nid&&R.m.get(q).melee===o.melee&&R.m.get(q).min===o.min),M=window.__STORYWORLD_HOSPITAL_MOTION_R53__;if(e){o.phys=M.canPhysical(e);o.end=[e.spawnState,+Math.hypot(e.x-player.x,e.y-player.y).toFixed(2),+(e.cd||0).toFixed(1),clearLine(e,player),e.speed].join(' ');}}
   // 무리 속에서 한 번도 공격하지 않은 몹은 혼자 다시(차례 기다림·막힘과 진짜 공격 없음을 가른다)
   if(!alone)for(const e of L){const o=out.find(o=>!o.ev&&!o.solo&&o.name===e.name&&o.nid===(e.nativeId||''));if(!o)continue;projectiles.length=0;hazards.length=0;player.x=at.x;player.y=at.y;const [q]=await R.watch([e],10,true);if(q){q.solo=true;q.inGroup={near:o.near,min:o.min,end:o.end};out[out.indexOf(o)]=q;}}
   room.enemies=keep;if(!alone)for(const e of L)e.hp=0;room.engaged=eng;projectiles.length=0;hazards.length=0;player.x=at.x;player.y=at.y;return out;};});}
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>9000)?r():setTimeout(f,40);f();}),s);
await boot();
let jobs=await p.evaluate(M=>{const J=[];if(M==='SAMONG'){const CH=window.__STORYWORLD_SAMONG_ZONES_R115__.chapters;for(const [k,l] of Object.entries(CH))for(const z of l)J.push({mode:M,ep:k,id:z.id,kind:z.kind});}else if(M==='TOWER'){const T=window.__STORYWORLD_TOWER_R1431__,n=T.roster().length;for(let f=1;f<=n;f++)J.push({mode:M,id:'층'+f,f});}else if(M==='SURV')window.__STORYWORLD_SURVIVAL_R600__.stageIds().forEach((id,i)=>J.push({mode:M,id,i}));else for(const id of Object.keys(regionById))if(!regionById[id].safe)J.push({mode:M,id});return J;},MODE);
if(E.ZONES){const Z=E.ZONES.split(',');jobs=jobs.filter(j=>Z.includes(j.id)||Z.includes(j.ep));}
console.error('jobs',jobs.length);
const done=new Set(fs.existsSync(OUT)?fs.readFileSync(OUT,'utf8').trim().split('\n').filter(Boolean).map(l=>{const o=JSON.parse(l);return o.fail?null:o.id;}):[]);
for(let i=FROM;i<jobs.length;i+=STEP){const j=jobs[i],t0=Date.now();if(done.has(j.id))continue;
 try{if(MODE==='SAMONG')await p.evaluate(id=>window.__STORYWORLD_SAMONG_R103__.goZone(id),j.id);else if(MODE==='TOWER'){if(!await p.evaluate(f=>window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),j.f))throw Error('탑 입장 실패');}else if(MODE==='SURV')await p.evaluate(i=>window.__STORYWORLD_SURVIVAL_R600__.qaGo(i),j.i);else await p.evaluate(([id,l])=>enterRegion(id,null,{layer:l,restore:true}),[j.id,MODE]);
  await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await waitGame(.5);await skip();
  if(MODE==='SAMONG')for(let w=0;w<6;w++){if(await p.evaluate(()=>(room.enemies||[]).some(e=>e.hp>0)))break;await waitGame(2);await skip();}
  /* SEEN: 이미 공격·모션이 확인된 종류(같은 이름·원본·급)는 다시 재지 않고 수만 적는다 */
  const seen=[...new Set((E.SEEN||'').split(',').filter(f=>f&&fs.existsSync(f)).flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n').filter(Boolean).flatMap(l=>JSON.parse(l).rows||[])).filter(x=>x.ev&&(x.uniq||x.posed)&&!x.bare).map(x=>x.key))];
  const groups=await p.evaluate(([j,seen])=>{const L=[];const kinds=new Map();const key=e=>String(e.name).replace(/\s*(후속 증원|증원|추격대)$/,'').replace(/\s+\d+$/,'')+'|'+(e.nativeId||'')+'|'+(e.boss?'B':e.midboss?'M':'');
   if(j.mode==='SURV'){const W=window.__STORYWORLD_SURVIVAL_R600__.wings,R=room.survivalR600.roster;room.enemies.length=0;const at={x:player.x+3,y:player.y};
     for(const s of R.normal){const e=W.spawn(s,at);if(!e)continue;W.swarm(e,false);e.r600Core=false;if(!kinds.has(key(e)))kinds.set(key(e),e);}
     for(const [s,B] of [[R.mid,false],[R.boss,true]])if(s){const e=W.boss(s,at,B);if(e&&!kinds.has(key(e)+(B?'':'m')))kinds.set(key(e)+(B?'':'m'),e);}}
   else{for(const e of room.enemies||[])if(!e.deadRecorded&&!e.r170Tower&&!e.r446Pillar&&!kinds.has(key(e)))kinds.set(key(e),e);
    if(j.mode==='SAMONG'){const A=window.__STORYWORLD_SAMONG_R103__,ep=A.episodes.find(q=>q.key===j.ep),z=(window.__STORYWORLD_SAMONG_ZONES_R115__.chapters[j.ep]||[]).find(q=>q.id===j.id),bs=z?.boss||(j.kind==='confront'||(window.__STORYWORLD_SAMONG_ZONES_R115__.chapters[j.ep]||[])[0]?.id===j.id?ep?.boss:null);
     if(bs&&![...kinds.values()].some(e=>e.boss&&e.name===bs.name)){const e=A.spawnMob(bs.donor,{x:player.x+3,y:player.y},{boss:true,name:bs.name,tag:'c1547'});if(e){e.samongBoss=true;kinds.set(key(e),e);}}}}
   const sk=new Set(seen);for(const [k,e] of [...kinds]){e.__k=key(e);if(sk.has(e.__k))kinds.delete(k);}const all=[...kinds.values()],minor=all.filter(e=>!e.boss&&!e.midboss&&!e.persona),major=all.filter(e=>!minor.includes(e));__R.G=[];for(let k=0;k<minor.length;k+=4)__R.G.push([minor.slice(k,k+4),false]);for(const e of major)__R.G.push([[e],true]);return __R.G.map(g=>g[1]);},[j,seen]);
  const rows=[];for(let g=0;g<groups.length;g++)rows.push(...await p.evaluate(([g,s])=>__R.watch(__R.G[g][0],s),[g,groups[g]?BOSS:MOB]));
  const meta=await p.evaluate(()=>({room:room?.id,err:__R.err||null,pose3:(q=>{__R.pose3={};return Object.keys(q||{});})(__R.pose3),raw:(r=>{__R.raw={};return r;})(__R.raw)}));
  fs.appendFileSync(OUT,JSON.stringify({...j,...meta,rows,ms:Date.now()-t0,errs:p.__errs.splice(0)})+'\n');console.error(i,j.id,rows.length,Date.now()-t0,rows.filter(r=>!r.ev||!r.uniq).map(r=>r.name+(r.ev?':모션없음':':공격없음')).join(' / '));
 }catch(e){console.error(i,j.id,'FAIL',String(e).split('\n')[0].slice(0,160));fs.appendFileSync(OUT,JSON.stringify({...j,fail:String(e).slice(0,200)})+'\n');await boot().catch(x=>console.error('reboot fail',String(x).split('\n')[0]));}}
await b.close();
