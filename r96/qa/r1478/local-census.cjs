'use strict';
// 갈팡질팡 전수(로컬 Node VM, 실제 엔진 frame() 을 초당 60장으로 — 브라우저·GPU 아님)
const fs=require('fs');const {createHarness}=require('./local-harness.cjs');
const E=process.env,ZONES=(E.ZONES||'dist01').split(','),SECS=+E.SECS||12,OUT=E.OUT||'census.json',SCEN=(E.SCEN||'stand,dash,auto').split(','),SEED=+E.SEED||7;
const STORAGE={'storyworld.r183.scene3d':'{"on":false}','storyworld.r790.npc':'{"on":false}','storyworld.r309.opening':'{"on":false}','storyworld.r1036.entryvideo':'{"on":false}',...(E.INIT?JSON.parse(E.INIT):{})},WHO=(E.WHO||'mobs,boss').split(','),NCL=+E.NCL||1;
const skip='for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);';
const HOOK=`(()=>{if(window.__hooked)return;window.__hooked=1;
 try{if(typeof hurt==='function'){const h0=hurt;hurt=function(d,src){try{(window.__hits=window.__hits||[]).push(+time.toFixed(3),+d||0);}catch(_){}return h0.apply(this,arguments);};}}catch(_){}/* 영웅이 맞은 횟수(무적이어도 판정은 들어온다) */
 const FX=/r251\\/atlas|pixelfx|\\/fx[\\/-]|effect|vfx|\\bring\\b|circle|sigil|shadow|aura|blood|flame|r572|r571|dissol|burn|smoke|ink-bleed|r106fx/i;
 const de=drawEnemy;drawEnemy=function(e,...a){const c=ctx,st0=Array.isArray(c?.commands)?c.commands.length:-1;const r=de.call(this,e,...a);
  if(st0>=0&&e.__trk){let best=null,ba=0,n=0;for(let i=st0;i<c.commands.length;i++){const k=c.commands[i];if(!k||k.kind!=='image'||!Array.isArray(k.points)||k.points.length<4)continue;const s=String(k.sourcePath||k.image?.src||'');if(FX.test(s))continue;n++;const P=k.points,ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1]));if(ar>ba){ba=ar;best=k;}}
   if(best){const P=best.points;e.__b={k:best,f:P[1][0]<P[0][0]?1:0,src:String(best.sourcePath||best.image?.src||'').replace(/^.*\\/site\\//,'').replace(/^https?:\\/\\/[^/]+\\//,''),sr:(best.sourceRect||[]).map(Math.round).join(','),t:time,cx:(P[0][0]+P[1][0])/2,fy:Math.max(P[2][1],P[3][1]),h:Math.abs(P[3][1]-P[0][1]),w:Math.abs(P[1][0]-P[0][0]),n,al:best.alpha};if(!window.__dbg)window.__dbg=JSON.stringify(Object.keys(best))+' pts '+JSON.stringify(P).slice(0,200);}}
  if(st0>=0&&e.__trk&&window.__dumpCfg&&e.__trk===window.__dumpCfg[0]&&time>=window.__dumpCfg[1]&&time<=window.__dumpCfg[2]){const L=[];for(let i=st0;i<c.commands.length;i++){const k=c.commands[i];if(!k||k.kind!=='image'||!Array.isArray(k.points)||k.points.length<4)continue;const P=k.points;L.push([String(k.sourcePath||k.image?.src||'').split('/').slice(-2).join('/').slice(-40),(k.sourceRect||[]).map(Math.round).join(','),k.alpha==null?1:+(+k.alpha).toFixed(2),Math.round(Math.abs(P[1][0]-P[0][0])),Math.round(Math.abs(P[3][1]-P[0][1])),P[1][0]<P[0][0]?1:0,Math.round((P[0][0]+P[1][0])/2),Math.round(Math.max(P[2][1],P[3][1]))]);}
   const a=e.attack;(window.__dump=window.__dump||[]).push({t:+time.toFixed(3),rw:+(+e.rangedWindup||0).toFixed(2),hit:+(+e.hitTimer||0).toFixed(2),atk:a?{el:+(+a.elapsed||0).toFixed(2),fake:!!a.storyWorldPose5,kind:a.kind||a.type||''}:null,mv:!!e.moving,st:e.state,r61:e.r61Action?+(e.r61Action.releaseAt-time).toFixed(2):null,dir:e.direction,x:+e.x.toFixed(2),y:+e.y.toFixed(2),L});}
  return r;};
 window.__sample=function(){const C=window.__C,F=window.__STORYWORLD_ENEMY_FACE_R444__,A=window.__STORYWORLD_AGGRO_CHASE_R390__;C.hero.push(+time.toFixed(4),+player.x.toFixed(3),+player.y.toFixed(3));
  for(const e of C.tracked){const b=e.__b&&e.__b.t===time?e.__b:null;if(b&&b.k&&Array.isArray(b.k.points)){const Q=b.k.points;b.f=Q[1][0]<Q[0][0]?1:0;}/* 바깥 오버레이(R1226 좌우 맞추기)가 그린 뒤 고친 좌우까지 읽는다 */let ki=-1,oi=-1,ox=0,oy=0;if(b){const k=b.src+'#'+b.sr;ki=C.keyIdx.get(k);if(ki===undefined){ki=C.keys.length;C.keys.push(k);C.keyIdx.set(k,ki);}
    let ow='';try{ow=F?.state?.(e)?.owner||'';}catch(_){}oi=C.own.indexOf(ow);if(oi<0){oi=C.own.length;C.own.push(ow);}
    try{const q=project(e.x,e.y);ox=b.cx-q.x;oy=b.fy-q.y;}catch(_){}}
   const a=e.attack,fake=!!(a&&a.storyWorldPose5);let eng=false;try{eng=!!A?.engaged?.(e);}catch(_){}
   const fl=(a&&!fake?1:0)|(e.rangedWindup>0?2:0)|(e.hitTimer>0?4:0)|(e.rest>0?8:0)|(e.moving?16:0)|(e.hp>0&&e.spawnState==='active'?32:0)|(e.r61Action&&time<(+e.r61Action.endAt||-1)?64:0)|(eng?128:0)|(e.cd>0?256:0)|(e.stuck>.4?512:0)|(e.nav&&e.nav.length?1024:0);
   C.rows.push(e.__trk,+time.toFixed(4),+e.x.toFixed(4),+e.y.toFixed(4),b?b.f:-1,ki,fl,oi,b?+b.h.toFixed(1):0,+ox.toFixed(1),+oy.toFixed(1),b?b.n:0);}};
})();`;
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
(async()=>{const T0=Date.now();const h=createHarness({timeoutMs:120000,storage:STORAGE,seed:SEED,patch:E.FBTRACE!=='0'?((f,c)=>/dist\/phase1\.js$/.test(f)?c.replace('function fallback(error){','function fallback(error){(globalThis.__fb=globalThis.__fb||[]).push([typeof time==="number"?+time.toFixed(2):-1,String(error&&error.stack).split("\\n").slice(0,14).map(s=>s.trim().slice(0,100)).join(" | ")]);'):c):null});await h.boot();if(E.PRE)h.run(fs.readFileSync(E.PRE,'utf8'));
await h.run("newGame('hwando')");h.run(skip);h.run('try{window.__STORYWORLD_INTRO_VIDEO_R309__?.skip?.();}catch(_){}');await h.run("__STORYWORLD_CHEAT777__.activate('777')");h.run(skip);h.clock.live=true;
const tick=async n=>{for(let i=0;i<n;i++){h.stepFrame();if(i%30===0)await new Promise(r=>setImmediate(r));}};
const results=[];
async function enter(zone){await h.run(`enterRegion(${JSON.stringify(zone)},null,{layer:'STORY',restore:true})`);for(let i=0;i<24;i++){h.stepFrame();await new Promise(r=>setImmediate(r));h.run(skip);}h.run(HOOK);h.run('try{window.__STORYWORLD_INTRO_VIDEO_R309__?.skip?.();}catch(_){}');
 h.run(`guide=false;auto=false;command=null;route=[];joystickVector.x=0;joystickVector.y=0;try{settings.autoSkill=false;}catch(_){}player.invincible=1e9;player.maxHp=9e8;player.hp=9e8;`);}
for(const zone of ZONES){
 await enter(zone);
 // 표적 목록: 집 자리로 묶은 무리(활성·비보스) 큰 것부터, 보스·중간보스
 const plan=JSON.parse(h.run(`(()=>{const E=room.enemies.filter(e=>e.hp>0);const act=E.filter(e=>e.spawnState==='active'&&!e.boss&&!e.midboss&&Number.isFinite(e.homeX));const used=new Set(),cl=[];
  for(const s of act){if(used.has(s))continue;const g=act.filter(e=>!used.has(e)&&Math.hypot(e.homeX-s.homeX,e.homeY-s.homeY)<5);if(g.length<3)continue;g.forEach(e=>used.add(e));cl.push({ids:g.map(e=>e.id),kinds:[...new Set(g.map(e=>e.ai))].length,n:g.length});}
  cl.sort((a,b)=>b.kinds-a.kinds||b.n-a.n);
  return JSON.stringify({clusters:cl.slice(0,6),bosses:E.filter(e=>e.boss||e.midboss).map(e=>({id:e.id,name:e.name,boss:!!e.boss,speed:e.speed}))});})()`));
 const targets=[];if(WHO.includes('mobs'))for(const c of plan.clusters.slice(0,NCL))targets.push({kind:'mobs',ids:c.ids});
 if(WHO.includes('boss'))for(const b of plan.bosses)if(b.speed>0)targets.push({kind:'boss',ids:[b.id],name:b.name});
 for(let ti=0;ti<targets.length;ti++){const tg=targets[ti];for(const scen of SCEN){const t1=Date.now();
  try{await enter(zone);
  h.context.__tg=JSON.stringify(tg);h.context.__r=rng(SEED*1000+ti*17+SCEN.indexOf(scen));
  const info=JSON.parse(h.run(`(()=>{const tg=JSON.parse(__tg),R=__r;const T=room.enemies.filter(e=>tg.ids.includes(e.id));if(!T.length)return JSON.stringify({err:'no target'});
   room.engaged=true;for(const e of T){if(e.spawnState!=='active'){e.spawnState='active';e.hidden=false;}}
   let cx=0,cy=0;for(const e of T){cx+=e.x;cy+=e.y;}cx/=T.length;cy/=T.length;
   let best=null;for(let t=0;t<4000&&!best;t++){const a=R()*6.283,rr=4.5+R()*2,x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;if(blocked(x,y,.32,room))continue;let p=[];try{p=findPath({x,y},{x:cx,y:cy},room)||[];}catch(_){}if(!p.length&&!clearLine({x,y},{x:cx,y:cy},room))continue;best={x,y};}
   if(!best)return JSON.stringify({err:'no spot'});player.x=best.x;player.y=best.y;try{cam.x=player.x;cam.y=player.y;}catch(_){}
   const near=room.enemies.filter(e=>e.hp>0&&e.spawnState==='active'&&!T.includes(e)&&Math.hypot(e.x-player.x,e.y-player.y)<13);
   const all=[...T,...near];let k=1;for(const e of room.enemies){delete e.__trk;if(e.hp>0){e.hp=1e7;e.maxHp=1e7;}}for(const e of all){e.__trk=k++;}
   for(const e of T){try{hitEnemy(e,1);}catch(_){}}
   window.__C={keys:[],keyIdx:new Map(),own:[],rows:[],hero:[],tracked:all};window.__hits=[];
   return JSON.stringify({hero:best,enemies:all.map(e=>({k:e.__trk,id:e.id,name:e.name,ai:e.ai,boss:!!e.boss,mid:!!e.midboss,speed:e.speed,range:e.combatProfile?.attackShape?.range,aggro:e.combatProfile?.aggro,target:T.includes(e),nativeId:e.nativeId,weapon:e.weapon}))});})()`));
  if(E.DUMP&&!info.err){h.run('window.__dumpCfg='+JSON.stringify(E.DUMP.split(':').map(Number))+';window.__dump=[];');}
  if(E.DIAG&&!info.err){h.context.__dk=+E.DIAG;h.run(`(()=>{const e=__C.tracked.find(q=>q.__trk===__dk);if(!e)return;const log=window.__mv=[];window.__mvE=e;window.__mvS=[];Error.stackTraceLimit=60;
   const who=()=>{const L=String(new Error().stack).split('\\n').slice(3,${+(E.DEPTH||10)}).map(l=>{const m=l.match(/([\\w.-]+\\.(?:js|html)|inline-\\d+|evalmachine[^:]*)[^:]*:(\\d+)/);const fn=(l.match(/at ([^ (]+) \\(/)||[])[1]||'';return (m?m[1].replace('.js','')+':'+m[2]:l.trim().slice(0,30))+(fn?'('+fn+')':'');});return L.join(' < ');};
   for(const k of ['x','y','direction','attack','cd','rest','rangedWindup','r61Action','hitTimer','spawnState']){let v=e[k];Object.defineProperty(e,k,{get(){return v;},set(n){
     if(k==='x'||k==='y'){if(n!==v&&Number.isFinite(n))log.push([+time.toFixed(4),k,+(n-v).toFixed(4),who()]);}
     else if(k==='direction'){if(n!==v)log.push([+time.toFixed(4),k,String(v)+'>'+String(n),who()]);}
     else if(k==='cd'||k==='rest'||k==='rangedWindup'||k==='hitTimer'){if(n>v+1e-6)log.push([+time.toFixed(4),k,+(+n).toFixed(3),who()]);}
     else {if(!!n!==!!v||k==='spawnState')log.push([+time.toFixed(4),k,n?(typeof n==='object'?'set':String(n)):'null',who()]);}
     v=n;},enumerable:true,configurable:true});}
  })()`);}
  if(info.err){results.push({zone,scen,tg:tg.kind,name:tg.name,err:info.err});console.error(zone,tg.kind,scen,'ERR',info.err);continue;}
  const N=Math.round(SECS*60);let ang=.7,modalFrames=0;
  for(let i=0;i<N;i++){
   if(scen==='dash'){const ph=i%150;if(ph===0){ang+=1.745;h.run(`joystickVector.x=${Math.cos(ang).toFixed(4)};joystickVector.y=${Math.sin(ang).toFixed(4)};`);}else if(ph===24)h.run('joystickVector.x=0;joystickVector.y=0;');}
   else if(scen==='auto'&&i===0)h.run('auto=true;');
   h.stepFrame();if(i%30===0){await new Promise(r=>setImmediate(r));h.run(skip+'player.hp=player.maxHp;player.invincible=1e9;for(const e of room.enemies)if(e.hp>0&&e.hp<5e6)e.hp=1e7;');if(h.run('!!modal')){modalFrames++;}}
   h.run('__sample()');
   if(E.DIAG)h.run(`(()=>{const e=window.__mvE;if(!e)return;(window.__mvS=window.__mvS||[]).push([+time.toFixed(4),+distance(e,player).toFixed(3),+(+e.cd).toFixed(3),clearLine(e,player)?1:0,1,visible3(e)?1:0,time<e.graceUntil?1:0,+(+e.rest||0).toFixed(2),(window.__STORYWORLD_WORLD_R74__?.pursuing?.(e)??false)?1:0,e.explorationGroup?1:0,+distance(player,{x:e.homeX,y:e.homeY}).toFixed(2),e.explorationLeash,e.combatProfile.aggro,e.combatProfile.attackShape.range,String(e.state),e.ai,e.spawnState,+(e.stuck||0).toFixed(2),e.r373Slot??null,e.roleSix??null,String(e.direction)]);})()`);}
  h.run('joystickVector.x=0;joystickVector.y=0;auto=false;');
  const data=JSON.parse(h.run(`JSON.stringify({keys:__C.keys,own:__C.own,rows:__C.rows,hero:__C.hero,hits:window.__hits||[],dbg:window.__dbg||null,errors:errors.slice(-2),booted,insp:(()=>{const g=n=>{try{const i=window[n]?.inspect?.();return i?{rev:i.revision,stats:i.stats,err:i.lastError||null}:null;}catch(e){return {err:String(e)};}};return {r425:g('__STORYWORLD_COMBAT_FLOW_R425__'),r620:g('__STORYWORLD_BOSS_MOTION_R620__'),r98:g('__STORYWORLD_COMBAT_R98__'),r1424:g('__STORYWORLD_MOB_UNSTICK_R1424__')};})()})`));
  if(E.DUMP){try{fs.writeFileSync(OUT+'.dump.json',h.run('JSON.stringify(window.__dump||[])'));}catch(err){console.error('dump',err);}}
  if(E.DIAG){try{fs.writeFileSync((E.DIAGOUT||OUT+'.diag.json'),h.run('JSON.stringify(window.__mv||[])'));fs.writeFileSync(OUT+'.state.json',h.run('JSON.stringify(window.__mvS||[])'));}catch(err){console.error('diag',err);}}
  results.push({zone,scen,tg:tg.kind,name:tg.name||null,info,modalFrames,...data});if(modalFrames)console.error('  MODAL seen',modalFrames);{const fbn=h.run('(globalThis.__fb||[]).length');if(fbn>1){console.error('  RENDER-FALLBACK',h.run('JSON.stringify((globalThis.__fb||[]).slice(1))').slice(0,700));h.run('globalThis.__fb.length=1');}}
  console.error(zone,tg.kind,tg.name||'',scen,'rows',data.rows.length/12,'keys',data.keys.length,((Date.now()-t1)/1000).toFixed(0)+'s',data.booted?'':'NOT BOOTED '+JSON.stringify(data.errors));
  if(E.DBG)console.error('  fb',h.run('JSON.stringify((globalThis.__fb||[]).slice(-2))'),h.run('JSON.stringify({f:window.__STORYWORLD_PHASE1__?.controller?.state?.failed,r:window.__STORYWORLD_PHASE1__?.controller?.state?.reason,t:!!window.__STORYWORLD_PHASE1__?.controller?.state?.three})'));if(E.DBG)console.error('  panels',h.run('JSON.stringify((window.__pl||[]).slice(-4))'));if(E.DBG)console.error('  state',h.run(`JSON.stringify({modal:typeof modal==='undefined'?null:(modal===true?true:(modal&&(modal.id||modal.kind||modal.type||Object.keys(modal).slice(0,5)))||modal),loading:typeof loading==='undefined'?null:!!loading,started,scene:!!storyScene,zone,hp:Math.round(player.hp),time:+time.toFixed(2),paused:typeof paused==='undefined'?null:paused,alive:room.enemies.filter(e=>e.hp>0).length,clear:room.cleared??room.clear??null,tHero:__C.hero.slice(-3),lastDraw:Math.max(...__C.tracked.map(e=>e.__b?e.__b.t:0)).toFixed(2)})`));
  if(!data.booted)throw Error('engine stopped: '+JSON.stringify(data.errors));
  }catch(err){results.push({zone,scen,tg:tg.kind,name:tg.name,err:String(err).slice(0,300)});console.error(zone,tg.kind,scen,'ERR',String(err).slice(0,300));if(/engine stopped/.test(String(err)))break;}
 }}
 fs.writeFileSync(OUT,JSON.stringify(results));
}
console.error('done',((Date.now()-T0)/1000).toFixed(0)+'s','timerErrors',h.clock.timerErrors.length,h.clock.timerErrors.slice(0,3),'img',JSON.stringify({real:h.imgStats.real,missing:h.imgStats.missing,unknown:h.imgStats.unknown}),h.imgStats.missingList.slice(0,8));
})().catch(e=>{console.error('ERR',e);process.exit(1);});
