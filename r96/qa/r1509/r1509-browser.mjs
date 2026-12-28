// R1509 무한의 탑 완전 3D 영웅 = 본편 3D 영웅과 같은 최신 모델인지(헤드리스 소프트웨어 렌더링, 실기기 GPU 아님).
//  영웅마다: ① 본편 R1306 새 공격 클립을 씀(근접·원거리 모두, 환도는 원래 클립)  ② 손에 든 옛 무기 숨김
//  ③ 드라이브 무기(R1313·R1320 환도 07·R1309 대검)를 손 뼈에 쥠  ④ 한지 톤 재질·먹 테두리  ⑤ R1503 모션 겹침이 새 모델 뼈·공격 클립에서 잡힘
//  ⑧ 슬레이어 대검 두 손(왼손 IK)  ⑨ 헌터 활 시위 당김·밝기
//  ⑥ 다시 들어갈 때 영웅·무기 GLB 를 다시 받지 않음(렉)  ⑦ 오류 0
import {createRequire} from 'node:module';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',FLOOR=+(process.env.FLOOR||9);
const HEROES=(process.env.HEROES||'hwando,gunner,slayer,michaela,hunter').split(',');
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,600):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
const ctx=await b.newContext({viewport:{width:640,height:360}});const p=await ctx.newPage();
if(process.env.R1509_OFF)await p.addInitScript(()=>{try{localStorage.setItem('storyworld.r1509.towerHero','off');}catch(_){}});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));const glbReq=[];p.on('request',r=>{if(/\.glb(\?|$)|r1306\/.*\.json/.test(r.url()))glbReq.push(r.url().replace(/^.*\/m0\//,''));});
await p.goto(URL+'?tower3d87=1');await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const st=()=>p.evaluate(A+'.state()');
const waitT=async(sec,wall=120000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(60);}return st();};
/* A 는 누르고 있는 동안 도는 장면에서만 나간다. 느린 러너에서 눌렀다 바로 떼면 그 사이에 장면이 안 돌아 공격이 통째로 빠진다(R3350) → 게임 시간이 한 칸 갈 때까지 누른다 */
const tapA=async()=>{await p.keyboard.down('a');await waitT(1e-4);await p.keyboard.up('a');};
const fight=()=>p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:240000});
const setHero=id=>p.evaluate(id=>{player.hero=id==='persona'?'lauren':id==='ego'?'hwando':id;player.personaHeroR1113=id==='persona';player.egoSovereignR1046=id==='ego';},id);
await setHero(HEROES[0]);
for(let i=0;i<30;i++){try{await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),FLOOR);break;}catch(e){await p.waitForTimeout(1000);}}
await fight();
// 렌더 장면에서 영웅 묶음(뼈가 있고 영웅 자리) 살피기
const probe=()=>p.evaluate(()=>new Promise(res=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three.renderer;const o=r.render;let done=false;
 const f=function(S,c){if(!done&&S&&S.isScene){const W=window.__STORYWORLD_TOWER_FULL3D_R1487__,H=W.state().hero;let hero=null;
  for(const ch of S.children){let bones=0;ch.traverse(x=>{if(x.isBone||/^(Pelvis|Spine_Chest)$/.test(x.name))bones++;});if(bones&&Math.hypot(ch.position.x-H.x,ch.position.z-H.z)<.6){hero=ch;break;}}
  if(hero){done=true;r.render=o;const out={held:[],heldShown:[],weapon:null,weaponVisible:false,tone:0,look:0,mats:0,ink:0,hidden:[]};
   hero.traverse(x=>{if(/^r1509-.*-weapon$/.test(x.name||'')){let v=true;for(let n=x;n;n=n.parent)if(n.visible===false)v=false;let m=0;x.traverse(y=>{if(y.isMesh)m++;});out.weapon={name:x.name,parent:x.parent&&x.parent.name,meshes:m};out.weaponVisible=v&&m>0;}
    if(x.isMesh){const ms=Array.isArray(x.material)?x.material:[x.material];for(const m of ms){out.mats++;if(m.customProgramCacheKey&&String(m.customProgramCacheKey.call(m)).includes('r1304-hanji-tone'))out.tone++;if(m.customProgramCacheKey&&/r1600-look|r1583-look/.test(String(m.customProgramCacheKey.call(m))))out.look++;if(m.userData&&m.userData.r1305Ink)out.ink++;}
     if(!x.isSkinnedMesh&&!/^r1509-/.test((x.parent&&x.parent.parent&&x.parent.parent.name)||'')){let inW=false;for(let n=x;n;n=n.parent)if(/^r1509-/.test(n.name||''))inW=true;if(!inW){let vis=true;for(let n=x;n&&n!==hero;n=n.parent)if(n.visible===false)vis=false;(vis?out.heldShown:out.hidden).push(vis?x.name+'|'+(Array.isArray(x.material)?x.material:[x.material]).map(q=>q&&q.name).join('+'):x.name);}}}});
   res(out);}}return o.apply(this,arguments);};r.render=f;setTimeout(()=>{if(!done){r.render=o;res(null);}},60000);}));
const MO=()=>p.evaluate(()=>{const M=window.__STORYWORLD_TOWER_MOTION_R1503__;return M?M.debug():null;});
const HM=()=>p.evaluate(()=>{const H=window.__STORYWORLD_TOWER_HERO_R1509__;return H?H.inspect():null;});
const ATTACK={hwando:'Attack_DiagonalSlash',michaela:'Attack_HealPulse',slayer:'Attack_DownCleave',hunter:'Attack_BowShot',gunner:'Attack_AimFire',persona:'Attack_EgoCast',ego:'Attack_AwakenedBurst',seoha:'Attack_EgoCast',neon:'Attack_EgoCast',lauren:'Attack_LanceThrust'};
// R1600(사용자 12-23 "영웅들도맥스로개선"): 몸과 동작을 새로 만든 영웅 = 새 모델(r1600). 공격은 R1306 조각이 아니라 새 동작 파일(r1600)로 한다. 옛 손 무기는 새 모델 안에 아예 없어야 하고(숨긴 것도 0), 몸·칼 재질은 모두 r1600-look 이어야 한다. 다른 영웅의 기대값은 예전 그대로다.
const REBUILT=new Set(['slayer','seoha','neon','michaela','lauren','hunter','persona','ego','gunner']);
// R1583(사용자 12-23 "복장을 고려조선방랑자느낌있고 검은 조선환도같게"): 환도 새 몸은 원래 클립과 숨긴 예비 칼을 그대로 두고 겉칠만 제 것(r1583-look)이다 → ④ 에서 보이는 재질은 새 겉칠, 숨긴 예비 칼은 예전 한지 톤으로 센다.
const LOOK=pr=>pr.look>0?pr.look+pr.tone:0;
const loadMs={};
for(let i=0;i<HEROES.length;i++){const id=HEROES[i];
 if(i>0){await p.evaluate(A+'.leave3d("quarter")');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:30000});await setHero(id);
  const t0=Date.now();await p.evaluate(A+'.enter3d()');await fight();loadMs[id]=Date.now()-t0;}
 await waitT(.5);await p.waitForTimeout(1500);/* 무기 GLB 붙기 기다림 */
 const s=await st();const ins=await p.evaluate(A+'.inspect()');const pr=await probe();const m=await MO();
 const clips=(ins.clips&&ins.clips.hero)||null;
 {const h=await HM();ok(`① ${id}: 공격 클립 = 본편(R1306 새 공격 클립${id==='hwando'?' 없음 → 원래':''}, ${ATTACK[id]})`,!!(h&&h.last&&h.last.id===id&&h.last.variant===(id==='hwando'?'stock':REBUILT.has(id)?'r1600':'r1306')&&m&&m.heroPrep&&m.heroPrep.atk&&m.heroPrep.atk.name===ATTACK[id]),{variant:h&&h.last,atk:m&&m.heroPrep&&m.heroPrep.atk,clips});}
 // 본편과 같게: 윤서하는 손목 감개(어두운 재질)는 남기고 칼날·자루 재질만 숨긴다. 드라이브 무기는 본편 R1313·R1309 표에 있는 영웅만(윤서하·페르소나 없음).
 const SEOHA=new Set(['Blue steel sleeve shard','Muted steel hilt']);const shownBad=pr?pr.heldShown.filter(x=>{const ms=(x.split('|')[1]||'').split('+');return id!=='seoha'||ms.every(m=>SEOHA.has(m));}):null;
 ok(`② ${id}: 손에 든 옛 무기 숨김(본편이 숨기는 손 무기 메시가 안 보임)`,!!(pr&&shownBad.length===0&&(REBUILT.has(id)?pr.hidden.length===0:(id==='persona'||id==='neon'||id==='ego'||pr.hidden.length>0))),pr&&{shown:pr.heldShown,hidden:pr.hidden});
 const ARMED=new Set(['hwando','ego','michaela','hunter','gunner','neon','lauren','slayer']);
 ok(`③ ${id}: 드라이브 무기${ARMED.has(id)?'를 손 뼈에 쥠':' 없음(본편과 같음)'}`,ARMED.has(id)?!!(pr&&pr.weaponVisible):!!(pr&&!pr.weapon),pr&&pr.weapon);
 ok(`④ ${id}: 한지 톤 재질·먹 테두리`,!!(pr&&(REBUILT.has(id)?pr.look:id==='hwando'?LOOK(pr):pr.tone)>=pr.mats-pr.ink&&pr.ink>0),pr&&{tone:pr.tone,look:pr.look,mats:pr.mats,ink:pr.ink});
 ok(`⑤ ${id}: R1503 모션 겹침이 새 모델에 잡힘(다리 뼈·걷기 발·공격 타격 순간)`,!!(m&&m.heroPrep&&m.heroPrep.legs>=4&&m.heroPrep.v0>0&&m.heroPrep.atk&&m.heroPrep.atk.peak>0&&!m.errors),m&&{prep:m.heroPrep,errors:m.errors,last:m.last});
 // ⑧ 슬레이어 대검 두 손(R1360): 공격하는 동안 왼손이 칼자루를 잡음(IK 가중치 1 까지, 왼손-칼자루 틈 ≤ 6 cm)
 if(id==='slayer'){let wMax=0,gapMin=9,fr0=((await HM()).slayer||{}).frames||0;for(let j=0;j<3;j++){await tapA();for(let q=0;q<8;q++){await waitT(.06);const h=(await HM()).slayer||{};if(h.weight>wMax)wMax=h.weight;if(h.weight>.95&&h.gap!=null)gapMin=Math.min(gapMin,h.gap);}await waitT(.5);}
  const h=(await HM()).slayer||{};ok('⑧ 슬레이어: 공격 때 왼손도 대검 자루를 쥠(두 손)',(h.frames||0)>fr0&&wMax>.95&&gapMin<=.06,{wMax,gapMin,frames:(h.frames||0)-fr0});}
 // ⑨ 헌터 활(R1364): 쏠 때 시위가 당기는 손 쪽으로 ≥ 8 cm 당겨지고, 시위·활이 어두운 몸 위에서도 보이게 밝게
 if(id==='hunter'){let pm=0;for(let j=0;j<3;j++){await tapA();for(let q=0;q<6;q++){await waitT(.03);const h=(await HM()).bow||{};pm=Math.max(pm,h.pull||0,h.pullMax||0);/* 당김은 게임 .1초뿐이라 짧게 물어서는 놓침 → 모듈이 그린 칸마다 잰 최대값도 봄 */}await waitT(.5);}
  const h=(await HM()).bow||{};ok('⑨ 헌터: 쏠 때 시위를 당김(≥ .08 m)',!!h.string&&pm>=.08,{pm,bow:h});
  const lum=await p.evaluate(()=>new Promise(res=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three.renderer;const o=r.render;r.render=function(S,c){r.render=o;let L=[];S.traverse(x=>{if(!x.isMesh)return;let w=false;for(let n=x;n;n=n.parent)if(/^r1509-hunter-weapon$/.test(n.name||''))w=true;if(!w)return;for(const m of [].concat(x.material)){const e=m.emissive?(m.emissive.r+m.emissive.g+m.emissive.b)/3*(m.emissiveIntensity==null?1:m.emissiveIntensity):0;L.push(+e.toFixed(3));}});res(L);return o.apply(this,arguments);};}));
  ok('⑨ 헌터: 활 부품마다 스스로 빛(어두운 방·몸 위에서 보이게, 평균 ≥ .08·시위 ≥ .5)',lum.length>0&&lum.reduce((x,y)=>x+y,0)/lum.length>=.08&&Math.max(...lum)>=.5,{lum});}
 ok(`⑦ ${id}: 탑 오류 0`,!ins.stats.errors,{errors:ins.stats.errors,last:ins.lastError,kind:s.kind});}
// ⑥ 같은 영웅으로 다시 들어가기: 영웅·무기 GLB·R1306 공격 패치를 다시 받지 않음
{const id=HEROES[HEROES.length-1];await p.evaluate(A+'.leave3d("quarter")');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:30000});
 await setHero(id==='hwando'?'gunner':'hwando');await p.evaluate(A+'.enter3d()');await fight();await waitT(.3);
 await p.evaluate(A+'.leave3d("quarter")');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:30000});
 const n0=glbReq.length;await setHero(id);const t0=Date.now();await p.evaluate(A+'.enter3d()');await fight();const ms=Date.now()-t0;await waitT(.3);
 const again=glbReq.slice(n0).filter(u=>/r1305|r1302|r1306|r1313|r1309|r1378/.test(u));const h=await HM();
 ok('⑥ 다시 들어갈 때 영웅·무기·공격 패치를 다시 받지 않음(기억)',again.length===0&&!!h&&h.bytesHit>0,{again,first:loadMs[id],ms,hm:h&&{bytesHit:h.bytesHit,weaponHit:h.weaponHit,weaponLoads:h.weaponLoads,grafts:h.grafts}});}
ok('⑦ 페이지 오류 0',errs.length===0,errs);
console.log(fail?'R1509 BROWSER FAIL '+fail:'R1509 BROWSER PASS');await b.close();process.exit(fail?1:0);
