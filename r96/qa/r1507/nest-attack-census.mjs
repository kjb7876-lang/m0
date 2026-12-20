// R1507c 둥지지기 공격 모션 전수(헤드리스 — 그래픽·실기기 검증 아님). 사용자 12-20 "둥지몹 공격모션다있어야해".
//  무한생존 단계마다 그 단계 둥지지기 4종(nestGuard 와 같은 길: 명단 normal[0..3], 중간보스 mid)을 내어 영웅 곁에서 실제로 공격하게 두고,
//  렌더러가 받은 그림 명령(그림 파일+잘라 낸 칸)을 '공격 중'과 '그 밖'으로 나눠 적는다. 공격 중에만 나온 칸이 있으면 공격 모션 있음.
//  실행: OUT=x.jsonl [FROM= TO=] SW_URL=… node nest-attack-census.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const E=process.env,OUT=E.OUT||'nest.jsonl',FROM=+E.FROM||0,TO=+E.TO||1e9,ONLYI=E.ONLYI?E.ONLYI.split(',').map(Number):null,URL=E.SW_URL||'http://127.0.0.1:4410/m0/';
const b=await chromium.launch();let p,ctx;const A=(f,a)=>p.evaluate(f,a);
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');localStorage.setItem('storyworld.r1430.wings','{"on":false}');});
 p=await ctx.newPage();p.on('pageerror',e=>{p.__errs=(p.__errs||[]);p.__errs.push(String(e).slice(0,200));});
 await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
 await A(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});
 await A(()=>{window.__N={on:false,en:{}};const T=window.__STORYWORLD_PHASE1__.controller.state.three,base=T.render;
  T.render=function(frame){try{if(__N.on){const byId=new Map((room.enemies||[]).map(e=>[e.id,e]));
   for(const q of frame.commands||[]){if(!q||q.kind!=='image')continue;const ow=q.owner||{};if(ow.kind!=='enemy')continue;const e=byId.get(String(ow.id).replace(/^(enemy:|r248:mob:)/,''));/* R248 몹 층은 owner id 앞에 r248:mob: 을 붙인다 */if(!e||!e.__n1507)continue;
    const s=String(q.sourcePath||q.image?.src||'?').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').split('?')[0];if(/^assets\/(vfx|r190|r411|r438|rc144|r1054|r777|r1059|pixelfx|r1369|r1475)\//.test(s))continue;
    const R=q.sourceRect,rk=R?(Array.isArray(R)?R:[R.x,R.y,R.width??R.w,R.height??R.h]).map(v=>Math.round(+v||0)).join(','):'all';const key=s+'#'+rk;
    const o=__N.en[e.__n1507]||(__N.en[e.__n1507]={name:e.name,native:e.nativeId||'',mid:!!e.midboss,atk:{},other:{},atkFrames:0,frames:0});o.frames++;
    if(e.hp>0&&(e.attack||e.rangedWindup>0||e.tell>0)){o.atkFrames++;o.atk[key]=(o.atk[key]||0)+1;}else o.other[key]=(o.other[key]||0)+1;}}}catch(err){__N.err=String(err).slice(0,200);}return base.apply(this,arguments);};});}
const waitGame=s=>A(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>15000)?r():setTimeout(f,40);f();}),s);
const calm=()=>A(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{const b=document.getElementById('r600Pick0');if(b&&modal)b.click();}catch(_){}try{player.hp=maxHP();player.invincible=1e9;Z.qaCoreHp&&Z.qaCoreHp(1e9);}catch(_){}});/* 코어가 부서져 판이 끝나면(over) 게임 시간이 멈춰 공격이 안 잡힌다 */
await boot();const stages=await A(()=>window.__STORYWORLD_SURVIVAL_R600__.stageIds());console.error('stages',stages.length);
for(let i=FROM;i<Math.min(TO,stages.length);i++){if(ONLYI&&!ONLYI.includes(i))continue;const t0=Date.now();
 try{if(await A(()=>!!window.__STORYWORLD_SURVIVAL_R600__.state()?.over))await boot();await A(async i=>{__N.on=false;await window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},i);await p.waitForFunction(()=>!loading,null,{timeout:150000});await calm();
  const made=await A(()=>{for(const e of room.enemies)e.hp=0;room.enemies.length=0;const x=room.survivalR600,R=x?.roster;if(!R||!R.normal.length)return 0;const def=regionById[room.id];let n=0;__N.en={};
   for(let k=0;k<4;k++){const src=R.normal[k%R.normal.length];const key=room.id+'|'+(src.nativeId||src.name);if(__N.en[key])continue;
    const a=k/4*6.283,e=actor3(src.profile,'n1507:'+room.id+':'+k,player.x+Math.cos(a)*1.6,player.y+Math.sin(a)*1.2,false,'STORY',def,true);if(!e)continue;if(!e.nativeId)e.nativeId=src.nativeId;
    e.name=String(src.name||e.name||'').replace(/\s*(후속 증원|증원|추격대)$/,'').replace(/\s+\d+$/,'');e.r61PreserveHealth=true;e.spawnState='active';e.survivalR600=true;e.maxHp=e.hp=1e8;e.midboss=true;e.boss=false;e.__n1507=key;e.homeX=e.x;e.homeY=e.y;room.enemies.push(e);n++;}
   __N.on=true;return n;});
  for(let k=0;k<6;k++){await calm();await A(()=>{room.enemies.filter(e=>e.hp>0).forEach((e,n)=>{if(Math.hypot(e.x-player.x,e.y-player.y)>2.5){const a=n/4*6.283;e.x=player.x+Math.cos(a)*1.4;e.y=player.y+Math.sin(a)*1.1;}e.hp=Math.max(e.hp,1e7);});});await waitGame(1.5);}
  const r=await A(()=>{__N.on=false;return {room:room?.id,en:__N.en,err:__N.err||null};});
  fs.appendFileSync(OUT,JSON.stringify({i,stage:stages[i],made,...r,ms:Date.now()-t0,errs:(p.__errs||[]).splice(0)})+'\n');
  console.error(i,stages[i],'made',made,Object.values(r.en).map(o=>o.name+':'+o.atkFrames+'/'+o.frames+':'+Object.keys(o.atk).filter(k=>!o.other[k]).length).join(' '),Date.now()-t0);
 }catch(e){console.error(i,'FAIL',String(e).slice(0,200));await boot().catch(x=>console.error('reboot',x));}}
await b.close();
