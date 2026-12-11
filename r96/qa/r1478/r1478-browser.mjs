// R1478 브라우저 측정·증거(헤드리스 크로미움, 소프트웨어 GPU — 그래픽 품질·실기기 검증 아님):
//  같은 빌드를 '끔'(R1478 걸음·보스 몸짓 끔: twoLeg=false, nat=false)과 '켬'(기본)으로 한 번씩 띄워, 같은 난수 씨앗으로
//  ① 몹 무리: 주인공이 무리에서 4.5~6.5칸 떨어져 가만히 선 8초 동안 적마다 1/60초 표본을 적어 갈팡질팡 지표를 세고,
//     마지막 화면 위에 적이 걸은 길을 덧그린 그림을 남긴다.
//  ② 보스·중간보스(첫 지역만, 지역마다 하나): 같은 식으로 10초, 원거리 준비·시전 동작·근접 공격·걷기 시작 순간부터 연속 장면(게임 시간을 붙잡고 찍은 화면)을 남긴다.
//  ③ 보스·중간보스를 주인공이 자동으로 때리는 8초: 준비·시전 중 자세 깜빡임(poseFlick)을 센다.
//  ④ 몹 무리 장면에서 영웅이 맞은 횟수(heroHits)도 적는다 — 줄 서기가 공격 압박을 얼마나 바꾸는지 보는 참고 숫자.
//  ⑤ 'phone': 켬 그대로 휴대폰 가로 크기(844x390, 터치)에서 첫 지역 몹 무리 한 장면 — 참고 그림(통과 기준에 넣지 않음).
//  길 그림의 흰 점선은 한 틱에 0.2칸 넘게 뛴 순간 이동(공격 직전 X자 자리 잡기 등 예전부터 있던 연출)이다.
//  속도: CI 의 소프트웨어 GPU 에서는 화면 한 장에 1.5초쯤 걸려 게임이 실제의 1/15 속도로 흐른다(첫 실행 실측: 초당 약 4틱, 10초 장면에 150초 안팎).
//   그래서 장면마다 벽시계 한도를 두고, 한도에 닿으면 표본이 40% 이상일 때 거기서 끝낸다(short). 전체 한도(DEADLINE_MIN)를 넘기면 남은 장면은 건너뛴다.
//   그림 키는 화면을 그릴 때만 적히므로(6틱에 한 번) 이 환경의 자세 깜빡임 수치는 거칠다 — 60틱/초로 돌린 로컬 실엔진 측정이 기준이다.
//  통과 기준: 페이지 오류 0, 엔진 멈춤 없음, R425·R620 오버레이 오류 0, 표본이 있음,
//            켬의 (지그재그+멈칫거림) 합이 끔의 70% 미만(몹). 나머지 숫자와 그림은 사람이 보고 판단할 자료다.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const req=createRequire(import.meta.url);let chromium;for(const p of ['playwright','/opt/node22/lib/node_modules/playwright']){try{({chromium}=req(p));break;}catch(_){}}
const HERE=path.dirname(fileURLToPath(import.meta.url));const M=req('./steady-walk-metrics.cjs');const PAGE=fs.readFileSync(path.join(HERE,'steady-walk-page.js'),'utf8');
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4396/site/',ZONES=(E.ZONES||'dist01,ep1b03').split(','),SEED=+E.SEED||7,VW=+E.VW||800,VH=+E.VH||450,MOB_S=+E.MOB_S||8,BOSS_S=+E.BOSS_S||10,AUTO_S=+E.AUTO_S||8,BOSSES=+E.BOSSES||1,STRIP_ZONES=(E.STRIP_ZONES||(E.ZONES||'dist01,ep1b03').split(',')[0]).split(','),CAP={mobs:(+E.CAP_MOB||210)*1000,boss:(+E.CAP_BOSS||430)*1000,bossAuto:(+E.CAP_AUTO||240)*1000},DEADLINE=(+E.DEADLINE_MIN||52)*60000,T0=Date.now(),OUT=E.OUT||path.join(HERE,'evidence');
const MODES=(E.MODES||'off,on,phone').split(',');const OFF={'storyworld.r425.flow':'{"twoLeg":false}','storyworld.r620.bossmotion':'{"nat":false}','storyworld.r760.bulmyeongwi':'{"steady":false}'};
// 'phone' = 켬 그대로, 휴대폰 가로 화면 크기(844x390, 터치)로 첫 지역 몹 무리 한 장면만 — 그 화면에서도 같은 길이 나오는지 보는 참고 자료(실패해도 통과 기준에는 넣지 않는다)
const PHONE={viewport:{width:+E.PW||844,height:+E.PH||390},deviceScaleFactor:1,hasTouch:true,isMobile:true},hitsBy={};
const BASE={'storyworld.r183.scene3d':'{"on":false}','storyworld.r790.npc':'{"on":false}','storyworld.r309.opening':'{"on":false}','storyworld.r1036.entryvideo':'{"on":false}'};
fs.mkdirSync(OUT,{recursive:true});const fails=[],table={},skipped=[];
const emit=(name,b64,ext='jpg')=>{try{fs.writeFileSync(path.join(OUT,name+'.'+ext),Buffer.from(b64,'base64'));}catch(_){}console.log('R1478 IMG '+name+'.'+ext+' '+b64);};
const b=await chromium.launch({headless:true});
const runMode=async mode=>{const phone=mode==='phone';if(phone&&Date.now()-T0>DEADLINE-6*60000){skipped.push('phone');console.log('R1478 SKIP phone 전체 시간 한도');return;}
 const ctx=await b.newContext(phone?PHONE:{viewport:{width:VW,height:VH},deviceScaleFactor:1});const store={...BASE,...(mode==='off'?OFF:{})};const nofail=phone?{push(x){console.log('R1478 PHONE note',x);}}:fails;
 await ctx.addInitScript(([store,seed])=>{for(const k in store)localStorage.setItem(k,store[k]);let a=seed>>>0;Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};},[store,SEED*7919+1]);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);}).catch(()=>{});
 const settle=async()=>{for(let i=0;i<8;i++){await p.waitForTimeout(250);await skip();}};
 await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
 const enter=async z=>{await p.evaluate(async z=>{await enterRegion(z,null,{layer:'STORY',restore:true});},z);
  await p.evaluate(async()=>{const P=window.__STORYWORLD_PROGRESSION_R71__;if(P?.difficultyState?.().open){P.selectDifficulty('normal');await P.confirmDifficulty();}}).catch(()=>{});
  await p.waitForFunction(()=>!loading,null,{timeout:240000});await settle();await p.evaluate(PAGE);};
 // 한 장면을 돌린다: 붙잡힌 순간마다 화면을 찍고 놓아 준다.
 const run=async(kind,secs)=>{const shots=[],n=Math.round(secs*60),cap=CAP[kind]||240000;await p.evaluate(([k,n,cap])=>window.__R1478QA.start(k,n,cap,Math.ceil(n*.4)),[kind,n,cap]);
  for(;;){await p.waitForFunction(()=>{const Q=window.__R1478QA;return Q.hold||Q.done||Q.err;},null,{timeout:cap+90000,polling:100});const st=await p.evaluate(()=>window.__R1478QA.state());
   if(st.err)throw Error(st.err);if(st.done)break;
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   let png=null;try{png=(await p.screenshot({type:'png',...(st.clip?{clip:st.clip}:{})})).toString('base64');}catch(e){console.log('shot err',String(e).slice(0,120));}
   if(png)shots.push({reason:st.reason,label:st.label,b64:png});const done=await p.evaluate(()=>window.__R1478QA.release());if(done)break;}
  return shots;};
 let sm=null,sb=null,sa=null;
 for(const zone of (phone?ZONES.slice(0,1):ZONES)){try{await enter(zone);const plan=await p.evaluate(()=>window.__R1478QA.plan());
   const targets=[];if(plan.clusters[0])targets.push({kind:'mobs',ids:plan.clusters[0].ids,name:'무리'});for(const bo of (phone?[]:plan.bosses.slice(0,BOSSES))){if(STRIP_ZONES.includes(zone))targets.push({kind:'boss',ids:[bo.id],name:bo.name});targets.push({kind:'bossAuto',ids:[bo.id],name:bo.name});}
   for(let ti=0;ti<targets.length;ti++){const tg=targets[ti];if(Date.now()-T0>DEADLINE){skipped.push(`${mode} ${zone} ${tg.kind} ${tg.name}`);console.log('R1478 SKIP',mode,zone,tg.kind,tg.name,'전체 시간 한도');continue;}try{await enter(zone);
     const info=await p.evaluate(([tg,seed])=>window.__R1478QA.setup(tg,seed),[tg,SEED*1000+ti*17]);if(info.err){console.log('R1478',mode,zone,tg.kind,tg.name,'건너뜀:',info.err);continue;}
     const t1=Date.now(),shots=await run(tg.kind,tg.kind==='boss'?BOSS_S:tg.kind==='bossAuto'?AUTO_S:MOB_S),data=await p.evaluate(()=>window.__R1478QA.collect());const R={zone,tg:tg.kind,name:tg.name,info,...data};
     const tag=`${zone}-${tg.kind}${tg.kind==='mobs'?'':ti}-${mode}`;
     if(tg.kind==='mobs'){const s=M.summarize(R,en=>!en.boss&&!en.mid);sm=sm?M.add(sm,s):s;hitsBy[mode]=(hitsBy[mode]||0)+(data.hits||0);const end=shots.find(s=>s.reason==='end');
      if(end){const jpg=await p.evaluate(([b,t])=>window.__R1478QA.trails(b,t),[end.b64,`${mode==='off'?'끔(고치기 전 동작)':phone?'켬(R1478) 휴대폰 가로':'켬(R1478)'} · ${zone} 몹 무리 · ${(data.ticks/60).toFixed(1)}초 동안 걸은 길 · 흰 점선=순간 이동`]).catch(e=>{console.log('trails err',String(e).slice(0,160));return null;});if(jpg)emit('trails-'+tag,jpg);}
      console.log('R1478 ROW',JSON.stringify({mode,zone,kind:'mobs',heroHits:data.hits,...M.per10(s)}));}
     else if(tg.kind==='bossAuto'){const s=M.summarize(R,en=>en.target);sa=sa?M.add(sa,s):s;console.log('R1478 ROW',JSON.stringify({mode,zone,kind:'bossAuto',name:tg.name,...M.per10(s)}));
      /* 진단(브라우저에서만 보스 자동전투 칸이 켬에서 나빠 보이는 까닭): 표적 보스의 좌우·몸 그림이 바뀐 순간만 줄여 적는다. 게임 동작과 무관한 기록. */
      try{const tk=(info.enemies||[]).find(q=>q.target)?.k,H=new Map();for(let i=0;i+2<data.hero.length;i+=3)H.set(data.hero[i],data.hero[i+1]);const ev=[];let pf=null,pk=null;
       for(let i=0;i+11<data.rows.length;i+=12){const r=data.rows.slice(i,i+12);if(r[0]!==tk)continue;if(r[4]!==pf||r[5]!==pk){const key=r[5]>=0?String(data.keys[r[5]]).split('/').pop().slice(-34):'-';ev.push([r[1],r[4],key,r[6],data.own[r[7]]||'',H.has(r[1])?+(H.get(r[1])-r[2]).toFixed(2):null]);pf=r[4];pk=r[5];}}
       console.log('R1478 DIAG',JSON.stringify({mode,zone,name:tg.name,changes:ev.length,r620:data.insp?.r620?.stats||null,ev:ev.slice(0,70)}));}catch(err){console.log('R1478 DIAG err',String(err).slice(0,160));}}
     else{const s=M.summarize(R,en=>en.target);sb=sb?M.add(sb,s):s;
      for(const kind of ['ranged','cast','melee','walk']){const fr=shots.filter(s=>s.reason==='strip:'+kind);if(!fr.length)continue;const jpg=await p.evaluate(([f,t])=>window.__R1478QA.strip(f,t),[fr,`${mode==='off'?'끔':'켬'} · ${zone} ${tg.name} · ${kind==='ranged'?'원거리 준비→발사':kind==='cast'?'시전 동작':kind==='melee'?'근접 공격':'걷기'}`]).catch(e=>{console.log('strip err',String(e).slice(0,160));return null;});if(jpg)emit('strip-'+kind+'-'+tag,jpg);}
      console.log('R1478 ROW',JSON.stringify({mode,zone,kind:'boss',name:tg.name,strips:data.strips,...M.per10(s)}));}
     const i5=data.insp?.r425,i6=data.insp?.r620;console.log('R1478 RUN',JSON.stringify({mode,zone,tg:tg.kind,name:tg.name,secs:((Date.now()-t1)/1000).toFixed(0),ticks:data.ticks,short:data.short||undefined,elapsedMin:+((Date.now()-T0)/60000).toFixed(1),rows:data.rows.length/12,fps:data.fps,drawList:data.cmd,booted:data.booted,r425:i5&&{rev:i5.rev,errors:i5.stats?.errors,err:i5.err},r620:i6&&{rev:i6.rev,errors:i6.stats?.errors,err:i6.err},errors:data.errors}));
     if(!data.booted)nofail.push(`${tag}: engine stopped ${JSON.stringify(data.errors)}`);if(!(data.rows.length>0))nofail.push(`${tag}: no samples`);
     if(i5?.stats?.errors)nofail.push(`${tag}: R425 errors ${i5.stats.errors} ${i5.err}`);if(i6?.stats?.errors)nofail.push(`${tag}: R620 errors ${i6.stats.errors} ${i6.err}`);if(!i5||!i6)nofail.push(`${tag}: overlay missing`);
    }catch(e){nofail.push(`${mode} ${zone} ${tg.kind}: ${String(e).slice(0,240)}`);console.log('R1478 ERR',mode,zone,tg.kind,String(e&&e.stack||e).slice(0,400));}}
  }catch(e){nofail.push(`${mode} ${zone}: ${String(e).slice(0,240)}`);console.log('R1478 ERR',mode,zone,String(e&&e.stack||e).slice(0,400));}}
 table[mode]={mobs:sm?M.per10(sm):null,boss:sb?M.per10(sb):null,bossAuto:sa?M.per10(sa):null,heroHits:hitsBy[mode]??null};if(errs.length)nofail.push(`${mode}: page errors ${errs.length} ${errs[0]}`);
 console.log('R1478 SUM',JSON.stringify({mode,...table[mode],pageErrors:errs.slice(0,3)}));await ctx.close();};
for(const mode of MODES){if(mode==='phone'){try{await runMode(mode);}catch(e){console.log('R1478 PHONE note',String(e&&e.stack||e).slice(0,400));}}else await runMode(mode);}
await b.close();
if(table.off?.mobs&&table.on?.mobs){const a=table.off.mobs,c=table.on.mobs,x=a.zig+a.stutter,y=c.zig+c.stutter;console.log('R1478 COMPARE mobs zig+stutter per 10s: off',x.toFixed(2),'on',y.toFixed(2),'| score off',a.score,'on',c.score,'| atk off',a.atk,'on',c.atk,'| hero hits off',table.off.heroHits,'on',table.on.heroHits);
 if(!(y<x*.7))fails.push(`mobs zig+stutter on ${y.toFixed(2)} is not below 70% of off ${x.toFixed(2)}`);}
else if(MODES.length>1)fails.push('no mob comparison');
if(skipped.length)console.log('R1478 SKIPPED',JSON.stringify(skipped));
fs.writeFileSync(path.join(OUT,'summary.json'),JSON.stringify({table,fails,skipped},null,1));
console.log('R1478 browser',fails.length?'FAIL '+fails.join(' ; '):'ok',JSON.stringify(table));if(fails.length)process.exit(1);
