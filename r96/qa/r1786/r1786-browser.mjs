// R1786 브라우저 검사: 무한생존에서 배치 영웅(R720)과 EGO R 소환 영웅(R1157)이 서 있어도 '내 위치' 흰 타원은 조종 영웅 발밑에 하나뿐인가
//  SW_URL=http://127.0.0.1:4396/ node r1786-browser.mjs   (빌드 결과를 정적 서버로 띄운 뒤. OUT=폴더 를 주면 장면 그림을 남긴다)
//  그 순간 Three.js 로 넘어간 최종 그리기 명령을 읽는다(헤드리스 소프트웨어 렌더링, 실제 GPU 아님).
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const URL0=process.env.SW_URL||'http://127.0.0.1:4396/',OUT=process.env.OUT||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,400)));};
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),cx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:+process.env.DPR||1});
await cx.addInitScript(()=>{for(const [k,v] of [['storyworld.r790.npc','{"on":false}'],['storyworld.r183.scene3d','{"on":false}'],['storyworld.r663.skillgrowth','{"on":false}']])localStorage.setItem(k,v);
 const real=requestAnimationFrame.bind(window),Q=window.__Q={cb:new Map(),id:1,man:false,at:0};window.requestAnimationFrame=f=>{const i=Q.id++;Q.cb.set(i,f);return i;};window.cancelAnimationFrame=i=>{Q.cb.delete(i);};
 Q.run=s=>{Q.at=s;const L=[...Q.cb.values()];Q.cb.clear();for(const f of L)try{f(s);}catch(e){console.error(e);}};const pump=()=>{if(!Q.man)Q.run(Math.max(Q.at+1,performance.now()));real(pump);};real(pump);Q.step=ms=>Q.run(Q.at+ms);});
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,240)));
await p.goto(URL0,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
// 시작 영웅은 배치할 수 없다(교대 규칙) → 환도 배치만 슬레이어로 시작한 판에서 본다: ONLY=hwando
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),START=ONLY.includes('hwando')?'slayer':'hwando';
await p.evaluate(h=>window.__STORYWORLD_SURVIVAL_R600__.start(h,'normal'),START);await p.waitForFunction(()=>!loading&&player&&room,null,{timeout:150000});
const calm=()=>p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{const c=document.getElementById('r600Pick0');if(c&&modal)c.click();}catch(_){}try{if(modal)closePanel(true);}catch(_){}player.hp=maxHP();player.invincible=0;try{Z.qaCoreHp?.(1e9);}catch(_){}});
await calm();await p.evaluate(()=>window.__STORYWORLD_CHEAT777__?.activate?.('777'));await p.waitForFunction(()=>!loading,null,{timeout:100000});await calm();
await p.evaluate(()=>{auto=false;const sc=window.__STORYWORLD_PHASE1__.controller.state.three.commands,cur=sc.render,K=window.__K={rings:[]};
 const w=function(cmds){const r=cur.apply(this,arguments);K.rings=cmds.filter(c=>c?.kind==='stroke'&&c.style?.strokeStyle==='#c4e3db').map(c=>{const P=c.paths?.[0]?.points||[];return [P.reduce((a,q)=>a+q[0],0)/P.length,P.reduce((a,q)=>a+q[1],0)/P.length];});return r;};
 for(const k of Object.keys(cur))w[k]=cur[k];w.__r1304=true;sc.render=w;
 const base=tick;tick=function(){const r=base.apply(this,arguments);for(const e of room.enemies)if(e.hp>0){e.x=player.x+300;e.y=player.y+300;e.visible=false;e.speed=0;}return r;};
 for(let i=0;i<14;i++)window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__.eastClear(window.__STORYWORLD_SURVIVAL_R600__.wings.S(),i);window.__STORYWORLD_HERO_DEFENSE_R720__.qaGive(1e7);window.__HOME=[player.x,player.y];window.__Q.man=true;});
const step=async(name='')=>{const [v,img]=await p.evaluate(pic=>{player.hp=maxHP();window.__Q.step(66);const q=project(player.x,player.y);return [{rings:window.__K.rings,me:[q.x,q.y]},pic?window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement.toDataURL('image/jpeg',.92):null];},!!(OUT&&name));if(img)fs.writeFileSync(path.join(OUT,name+'.jpg'),Buffer.from(img.split(',')[1],'base64'));return v;};
const one=v=>v.rings.length===1&&Math.hypot(v.rings[0][0]-v.me[0],v.rings[0][1]-v.me[1])<3;
{let v=null;for(let i=0;i<6;i++)v=await step();ok('혼자 서 있을 때: 조종 영웅 발밑에 하나',one(v),v);}
// ① 배치 영웅 한 명씩(EGO·페르소나 포함)
for(const h of ONLY.length?ONLY:['slayer','seoha','neon','michaela','lauren','hunter','gunner','ego','persona']){await calm();
 const put=await p.evaluate(async([h,main])=>{const D=window.__STORYWORLD_HERO_DEFENSE_R720__,base={ego:'hwando',persona:'lauren'}[h]||h;while(D.state().slots.length)if(!D.remove(0)?.ok)break;player.personaHeroR1113=player.egoSovereignR1046=false;player.hero=main;await ensureImages(heroPaths(main));await ensureImages(heroPaths(base));
  player.x=__HOME[0]+3;player.y=__HOME[1]-1;D.buy(h);if(!D.allies().length)D.placeHere(h,{x:player.x,y:player.y});player.x=__HOME[0]-1;player.y=__HOME[1]+1;player.moving=false;for(let i=0;i<10;i++){__Q.step(66);await new Promise(r=>setTimeout(r,80));}return {n:D.allies().length,draws:D.inspect?.().stats?.heroDraws};},[h,START]);
 const V=[];for(let i=0;i<5;i++)V.push(await step(i===2?'deploy-'+h:''));const d2=await p.evaluate(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.inspect?.().stats?.heroDraws);
 ok(`배치 ${h}: 몸이 그려지고 '내 위치' 타원은 조종 영웅에게만`,put.n>=1&&d2>put.draws&&V.every(one),{put,d2,v:V.find(v=>!one(v))});}
// ② EGO R 소환 영웅
if(!ONLY.length){await calm();await p.evaluate(async()=>{const D=window.__STORYWORLD_HERO_DEFENSE_R720__;while(D.state().slots.length)if(!D.remove(0)?.ok)break;player.hero='hwando';player.egoSovereignR1046=true;for(const h of ['slayer','seoha','neon','michaela','lauren','hunter','gunner'])await ensureImages(heroPaths(h));for(let i=0;i<8;i++){__Q.step(66);await new Promise(r=>setTimeout(r,60));}});
for(const k of [.02,.35,.65,.95]){await calm();const h=await p.evaluate(k=>{const E=window.__STORYWORLD_EGO_SUMMON_R1157__;E.set(false);E.set(true);E.qaRandom(()=>k);const okk=E.qaSummon();return okk?E.inspect().summons[0].hero:null;},k);
 const d1=await p.evaluate(()=>window.__STORYWORLD_EGO_SUMMON_R1157__.inspect().stats.draws);const V=[];for(let i=0;i<8;i++)V.push(await step(i===6?'summon-'+h:''));const d2=await p.evaluate(()=>window.__STORYWORLD_EGO_SUMMON_R1157__.inspect().stats.draws);
 ok(`EGO 소환 ${h}: 몸이 그려지고 '내 위치' 타원은 조종 영웅에게만`,!!h&&d2>d1&&V.every(one),{h,d1,d2,v:V.find(v=>!one(v))});}
await p.evaluate(()=>{window.__STORYWORLD_EGO_SUMMON_R1157__.set(false);window.__STORYWORLD_EGO_SUMMON_R1157__.set(true);});{let v=null;for(let i=0;i<4;i++)v=await step();ok('소환이 끝난 뒤: 다시 하나',one(v),v);}}
ok('페이지 오류 0',errs.length===0,errs.slice(0,3));await b.close();console.log(`R1786 browser: ${n-bad}/${n}`);process.exit(bad?1:0);
