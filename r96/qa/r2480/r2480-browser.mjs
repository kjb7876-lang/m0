// R2480 브라우저 검사 — 무한생존에서 영웅을 배치하고 자동 전투를 돌리며, 화면에 올라간 이펙트 가운데 그림이 비워진 것(검은 네모)을 센다.
// 쓰는 법: SW_URL=http://127.0.0.1:4396/ SECS=40 OUT=/tmp/x node r96/qa/r2480/r2480-browser.mjs hunter slayer   (배치 영웅은 쉼표로 여럿)
// 렌더러를 감싸지 않고 다 그린 뒤 들여다보기만 한다. 헤드리스 소프트웨어 렌더링이라 실제 GPU·자연 플레이 검증이 아니다.
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const BASE=process.env.SW_URL||'http://127.0.0.1:4396/',OUT=process.env.OUT||'',SECS=+(process.env.SECS||40),H=process.argv[2]||'hunter',ALLIES=(process.argv[3]??'slayer').split(',').filter(Boolean);
if(OUT)fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),cx=await b.newContext({viewport:{width:800,height:450}});
// 화면 시계를 손으로 넘긴다: 한 번에 66ms
await cx.addInitScript(()=>{const real=requestAnimationFrame.bind(window),Q=window.__Q={cb:new Map(),id:1,man:false,at:0};window.requestAnimationFrame=f=>{const i=Q.id++;Q.cb.set(i,f);return i;};window.cancelAnimationFrame=i=>{Q.cb.delete(i);};
 Q.run=s=>{Q.at=s;const L=[...Q.cb.values()];Q.cb.clear();for(const f of L)try{f(s);}catch(e){console.error(e);}};const pump=()=>{if(!Q.man)Q.run(Math.max(Q.at+1,performance.now()));real(pump);};real(pump);Q.step=ms=>Q.run(Q.at+ms);});
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,240)));
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m);};
await p.goto(BASE,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
await p.evaluate(h=>window.__STORYWORLD_SURVIVAL_R600__.start(h,'normal'),H);await p.waitForFunction(()=>!loading&&player&&room,null,{timeout:150000});
const calm=()=>p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}for(let i=0;i<4&&modal;i++){document.getElementById('r600Pick0')?.click();try{if(modal)closePanel(true);}catch(_){}}player.hp=maxHP();try{Z.qaCoreHp?.(1e9);}catch(_){}});
await calm();
const placed=await p.evaluate(async F=>{auto=false;const D=window.__STORYWORLD_HERO_DEFENSE_R720__,Z=window.__STORYWORLD_SURVIVAL_R600__;for(let i=0;i<14;i++)window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__.eastClear(Z.wings.S(),i);D.qaGive(1e8);window.__STORYWORLD_PASSIVE_UNLOCK_R1025__.set(false);
 const c=room.survivalR600.centre,S=[[2.2,.4],[-2.1,.3],[.2,-2.2],[.1,2.3]];let h=[c.x-3,c.y+.6];for(const [x,y] of [[-3,.6],[3,.6],[.6,3],[.6,-3]])if(!blocked(c.x+x,c.y+y,.5)){h=[c.x+x,c.y+y];break;}
 for(let i=0;i<F.length;i++){await ensureImages(heroPaths(F[i]));player.x=h[0]+S[i][0];player.y=h[1]+S[i][1];const k=D.allies().length;D.buy(F[i]);if(D.allies().length===k)D.placeHere(F[i],{x:player.x,y:player.y});for(let k=1;k<6;k++)for(const u of ['level','range','radius'])D.upgrade(i,u);}
 player.x=h[0];player.y=h[1];const base=tick;tick=function(){const r=base.apply(this,arguments);player.hp=maxHP();player.x=h[0];player.y=h[1];return r;};
 window.__Q.man=true;for(let i=0;i<4;i++)window.__Q.step(66);D.qaSkills(true);auto=true;window.__R={frames:0,rows:0,badFrames:0,shot:null,m0:{...window.__STORYWORLD_FINAL42_R88__.inspect().metrics}};return D.allies().length;},ALLIES);
ok(placed===ALLIES.length,'배치한 영웅 '+placed+'명');
const t0=Date.now();while(Date.now()-t0<SECS*1000){await calm();await p.evaluate(()=>{const z=performance.now(),R=window.__R,three=window.__STORYWORLD_PHASE1__.controller.state.three;while(performance.now()-z<1500){if(modal){document.getElementById('r600Pick0')?.click();try{if(modal)closePanel(true);}catch(_){}}window.__Q.step(66);R.frames++;
  let k=0;for(const r of three.commands.rows.values())if(r.image instanceof HTMLImageElement&&!(r.image.naturalWidth>0))k++;R.rows+=k;if(k){R.badFrames++;if(!R.shot||k>R.shot.k)R.shot={k,t:+time.toFixed(2),img:three.renderer.domElement.toDataURL('image/png')};}}});}
const r=await p.evaluate(()=>{const R=window.__R,m=window.__STORYWORLD_FINAL42_R88__.inspect().metrics,d=k=>m[k]-R.m0[k];return {gameTime:+time.toFixed(1),frames:R.frames,badRows:R.rows,badFrames:R.badFrames,clears:d('sceneClears'),releases:d('releases'),loads:d('loads'),draws:d('draws'),played:d('played'),shot:R.shot};});
if(OUT){if(r.shot)fs.writeFileSync(OUT+'/bad.png',Buffer.from(r.shot.img.split(',')[1],'base64'));await p.screenshot({path:OUT+'/end.png'});}if(r.shot)r.shot={k:r.shot.k,t:r.shot.t};console.log(H,ALLIES.join('+')||'배치 없음',JSON.stringify(r));
ok(r.badRows===0,'그림이 비워진 채 화면에 올라간 이펙트 0개 ('+r.badRows+')');ok(r.clears===0,'싸우는 동안 이펙트 그림 통째로 비우기 0번 ('+r.clears+')');ok(r.draws>0,'이펙트가 실제로 그려짐 ('+r.draws+')');ok(errs.length===0,'페이지 오류 0 '+errs.slice(0,2));
console.log(JSON.stringify({total:n,failed:bad}));await b.close();process.exit(bad?1:0);
