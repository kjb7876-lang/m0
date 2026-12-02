// R1424 추격 몹 끼임 전수(헤드리스, 그래픽 검증 아님) — game-ai 스킬 "다음 지점으로 2초쯤 못 나아가면 길을 다시 찾고, 두 번 실패하면 다른 수".
//  엔진 moveAI3 는 움직이려 했는데 못 움직이면 e.stuck 을 게임 시간으로 쌓고 .4초 넘으면 .55초마다 findPath 로 다시 찾는다.
//  지역마다: 영웅 무적, 몹 체력 크게(죽지 않게), 숨은 몹도 꺼내 영웅이 1 피해로 한 번 쳐 '발견'(R390) 상태로, 영웅은 공격하지 않고 4초(게임)마다 막히지 않은 다른 자리로 옮긴다(몹이 벽을 돌아 쫓아야 하게).
//  0.2초마다 살아 있는 '쫓는'(R390 engaged) 몹 중 e.stuck ≥ 2초 + 영웅까지 길 있음(findPath 비어 있지 않음, 몸 반지름) + 공격·준비·쉼 아님 → 끼임으로 적는다.
//  실행: OUT=x.jsonl [FROM= TO= ZONES=a,b HOPS=6] SW_URL=http://127.0.0.1:4396/m0/ node r96/qa/r1424/stuck-census.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';
const req=createRequire(import.meta.url);let chromium;for(const p of ['playwright','/opt/node22/lib/node_modules/playwright']){try{({chromium}=req(p));break;}catch(_){}}
const OUT=process.env.OUT||'stuck.jsonl',FROM=+process.env.FROM||0,TO=+process.env.TO||1e9,URL=process.env.SW_URL||'http://127.0.0.1:4396/m0/',HOPS=+process.env.HOPS||6,HOP=+process.env.HOP||4;
const b=await chromium.launch();let p,ctx;
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>60000)?r():setTimeout(f,40);f();}),s);
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');},);
 if(process.env.INIT)await ctx.addInitScript(new Function(process.env.INIT));// 비교 실험용(예: R272 길 실패 기억 끄기)
 p=await ctx.newPage();p.on('pageerror',e=>{p.__errs=(p.__errs||[]);p.__errs.push(String(e).slice(0,200));});
 await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();}
await boot();
let jobs=await p.evaluate(()=>Object.keys(regionById).filter(id=>id!=='hub'));
if(process.env.ZONES){const Zs=process.env.ZONES.split(',');jobs=jobs.filter(j=>Zs.includes(j));}
console.error('jobs',jobs.length);
for(let i=FROM;i<Math.min(TO,jobs.length);i++){const id=jobs[i];const t0=Date.now();
 try{
  await p.evaluate(async id=>{await enterRegion(id,null,{layer:'STORY',restore:true});},id);
  await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await waitGame(.3);await skip();
  await p.evaluate(()=>{guide=false;auto=false;try{settings.autoSkill=false;}catch(_){}player.invincible=1e9;
   for(const e of room.enemies||[])if(e.hp>0){e.hp=1e7;e.maxHp=1e7;}
   window.__engage=()=>{for(const e of room.enemies||[]){if(!(e.hp>0))continue;if(e.spawnState==='hidden')e.spawnState='active';try{if(!window.__STORYWORLD_AGGRO_CHASE_R390__?.engaged?.(e))hitEnemy(e,1);}catch(_){}}};window.__engage();// 영웅이 한 번 때린 것으로 '발견'(R390) — 모두 쫓게
   const A=window.__STORYWORLD_AGGRO_CHASE_R390__;
   window.__S={samples:0,chasing:0,stuck:{},maxStuck:0,err:null};
   if(window.__Siv)clearInterval(window.__Siv);let last=-1;
   window.__Siv=setInterval(()=>{try{if(loading||modal||time-last<.2)return;last=time;const S=window.__S;S.samples++;
    for(const e of room.enemies||[]){if(!(e.hp>0)||e.spawnState==='hidden')continue;let eng=false;try{eng=!!A?.engaged?.(e);}catch(_){}if(!eng)continue;S.chasing++;
     const st=+e.stuck||0;if(st<2||e.attack||e.rangedWindup>0||e.rest>0)continue;
     const r=+(e.combatProfile?.bodyBlock?.r)||.28;let path=[];try{path=findPath(e,{x:player.x,y:player.y},room,r)||[];}catch(_){}
     if(!path.length)continue;// 영웅까지 길이 없으면(닫힌 문 너머 등) 끼임이 아님
     const k=String(e.id);const o=S.stuck[k]||(S.stuck[k]={name:e.name,ai:e.ai,boss:!!e.boss,mid:!!e.midboss,r,maxStuck:0,first:null,samples:0,at:null,hero:null,path:0});
     o.samples++;if(st>o.maxStuck){o.maxStuck=+st.toFixed(2);o.at=[+e.x.toFixed(2),+e.y.toFixed(2)];o.hero=[+player.x.toFixed(2),+player.y.toFixed(2)];o.path=path.length;}if(o.first===null)o.first=+time.toFixed(1);S.maxStuck=Math.max(S.maxStuck,st);}
   }catch(err){window.__S.err=String(err).slice(0,200);}},50);});
  for(let h=0;h<HOPS;h++){
   await p.evaluate(()=>{player.invincible=1e9;player.hp=maxHP();for(const e of room.enemies||[])if(e.hp>0&&e.hp<1e6){e.hp=1e7;e.maxHp=1e7;}try{window.__engage();}catch(_){}
    // 4~10칸 떨어진, 막히지 않은 자리로(영웅 몸 .27)
    for(let t=0;t<400;t++){const x=1.5+Math.random()*27,y=1.5+Math.random()*27,d=Math.hypot(x-player.x,y-player.y);if(d<4||d>10)continue;if(blocked(x,y,.32,room))continue;
     if(!findPath(player,{x,y},room).length)continue;player.x=x;player.y=y;break;}});
   await waitGame(HOP);await skip();}
  const S=await p.evaluate(()=>{clearInterval(window.__Siv);const s=window.__S;s.unstick=window.__STORYWORLD_MOB_UNSTICK_R1424__?.inspect?.()?.stats||null;return s;});
  const rec={i,id,ms:Date.now()-t0,samples:S.samples,chasing:S.chasing,stuckMobs:Object.keys(S.stuck).length,maxStuck:+S.maxStuck.toFixed(2),stuck:S.stuck,err:S.err,unstick:S.unstick,pageErrors:(p.__errs||[]).splice(0)};
  fs.appendFileSync(OUT,JSON.stringify(rec)+'\n');console.error(i,id,'chasing',S.chasing,'stuck',rec.stuckMobs,'max',rec.maxStuck,(rec.ms/1000).toFixed(0)+'s');
 }catch(err){fs.appendFileSync(OUT,JSON.stringify({i,id,error:String(err).slice(0,300)})+'\n');console.error(i,id,'ERR',String(err).slice(0,120));try{await boot();}catch(_){}}
}
await b.close();
