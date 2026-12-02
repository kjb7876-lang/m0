// Separate, host-authored integration fixture. The original controls/regression.cjs is preserved.
// Real production code for native blink, R63 touch handlers, R113, and R137.
// DOM, event delivery, timers, collision-free movement, audio and drawing are stubs.
// No physical phone, full wrapper chain, actual co-op transport or browser claim.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),rt=path.join(root,'runtime-text');
const id='r63-two-finger-blink-drops-drag-direction';
const read=p=>fs.readFileSync(p,'utf8');
const single=(text,re,label)=>{const a=[...text.matchAll(re)];assert.equal(a.length,1,label);return a[0][1];};
const almost=(a,b)=>Math.abs(a-b)<1e-7;
const D=3.8/Math.sqrt(2);
const eq=(a,b)=>almost(a.x,b.x)&&almost(a.y,b.y);
function main(){
 const variant=process.env.SW_R137_QA_VARIANT||'runtime';
 assert.ok(['baseline','source','runtime'].includes(variant));
 const overlayPath=variant==='baseline'?path.join(__dirname,'baseline-r137.js'):path.join(root,variant==='source'?'client-source':'runtime-text','combat-r137.js');
 const bytes=fs.readFileSync(overlayPath),overlay=bytes.toString('utf8');
 console.log('R137_SHA256: '+crypto.createHash('sha256').update(bytes).digest('hex'));
 const html=read(path.join(rt,'index.html'));
 const nativeBlink=single(html,/(?:^|\n)(function blink\(\)\{[^\r\n]*\})\r?\nfunction guardStart\(/g,'one native blink');
 const mobile=single(html,/<script id="mobile-r63r1">([\s\S]*?)<\/script>/g,'one R63 script');
 const ranged=read(path.join(rt,'play-r113.js'));
 const tags=['play-r113.js','combat-r137.js'].map(n=>html.indexOf('src="./'+n+'"'));
 assert.ok(html.indexOf('<script id="mobile-r63r1">')>=0&&tags[0]>html.indexOf('<script id="mobile-r63r1">')&&tags[1]>tags[0],'production order R63 -> R113 -> R137');
 function world(hero='hwando',mode='off',enemy={x:3,y:-3}){
  const timers=[],win=new Map(),can=new Map(),els=new Map();
  function on(map,k,f,c){const a=map.get(k)||[];a.push({f,c:c===true||!!c?.capture});map.set(k,a);}
  const node=()=>({style:{},firstElementChild:{style:{}},classList:{add(){},remove(){},contains(){return false;},toggle(){}},appendChild(o){o.parentNode=this;},insertBefore(o){o.parentNode=this;},addEventListener(){},setAttribute(){},prepend(){}});
  const get=id=>{if(!els.has(id))els.set(id,node());return els.get(id);};
  get('heroCard').parentNode=get('stage');
  const canvas={addEventListener:(k,f,c)=>on(can,k,f,c),getBoundingClientRect:()=>({left:0,top:0}),setPointerCapture(){}};
  const noop=()=>{};
  const sb={console,canvas,$:get,document:{createElement:node,body:node(),querySelector:()=>null,getElementById:get,addEventListener(){},hidden:false},navigator:{},matchMedia:()=>({matches:true}),
   addEventListener:(k,f,c)=>on(win,k,f,c),setTimeout:f=>{timers.push(f);return timers.length;},requestAnimationFrame:()=>1,
   localStorage:{getItem:()=>null,setItem(){}},__STORYWORLD_TEST_STORAGE_B1__:{store:{getItem:()=>null,setItem(){}}},
   __STORYWORLD_COOP_SIM_R62__:{mode:()=>mode,start:async()=>{},inspect:()=>({mode})},
   started:true,modal:null,loading:false,player:{hero,x:0,y:0,hp:100,invincible:0,blinkCD:0,direction:'front'},room:{engaged:true,enemies:[{...enemy,hp:100,spawnState:'active',visible:true}]},
   keys:new Set(),joystickVector:{x:0,y:0},route:[],command:null,guide:false,auto:false,settings:{autoSkill:false},time:0,zone:'dist00',regionById:{dist00:{safe:false}},lastFrame:0,accumulator:0,
   audioCatalog:null,soundProfiles:{},audioContext:null,audioUnlocked:false,musicElement:null,musicFail:false,
   clearControls:()=>sb.keys.clear(),resize:noop,openPanel:noop,closePanel:noop,showSettings:noop,newGame:async()=>{},restoreSave:async()=>{},updateHUD:noop,tick:noop,draw:noop,unlockAudio:()=>false,
   norm:(x,y)=>{const n=Math.hypot(x,y);return n?{x:x/n,y:y/n}:{x:0,y:0};},nearestEnemy:()=>sb.room.enemies[0],rank:()=>0,
   moveActor:(p,x,y)=>{p.x+=x;p.y+=y;return true;},blocked:()=>false,findPath:()=>[],heroArt:{[hero]:{dash:{front:'fixture'}}},VFX:{blink:'fixture'},fx:noop,sound:noop,
   warn:noop,logError:e=>{throw e;},stopEffects:noop,stopVoice:noop,safeRegion:()=>false};
  sb.window=sb;vm.createContext(sb);
  vm.runInContext(nativeBlink,sb,{filename:'native-blink.js',timeout:3000});
  vm.runInContext(mobile,sb,{filename:'mobile-r63r1.js',timeout:3000});
  vm.runInContext(ranged,sb,{filename:'play-r113.js',timeout:3000});
  vm.runInContext(overlay,sb,{filename:'combat-r137.js',timeout:3000});
  assert.ok(sb.__STORYWORLD_MOBILE_R63__&&sb.__STORYWORLD_PLAY_R113__&&sb.__STORYWORLD_COMBAT_R137__,'real overlays installed');
  function flush(){let n=0;while(timers.length){assert.ok(++n<=50,'unexpected timer loop');timers.shift()();}}
  flush();
  function event(type,pointerId,clientX=100,clientY=100,pointerType='touch'){
   let stopped=false;const e={pointerId,clientX,clientY,pointerType,target:canvas,preventDefault(){},stopImmediatePropagation(){stopped=true;},stopPropagation(){stopped=true;}};
   // Window capture precedes canvas capture and canvas bubble, as in the actual DOM.
   for(const a of (win.get(type)||[]).filter(a=>a.c)){a.f(e);if(stopped)break;}
   if(!stopped)for(const a of (can.get(type)||[]).filter(a=>a.c)){a.f(e);if(stopped)break;}
   if(!stopped)for(const a of (can.get(type)||[]).filter(a=>!a.c)){a.f(e);if(stopped)break;}
   if(!stopped)for(const a of (win.get(type)||[]).filter(a=>!a.c)){a.f(e);if(stopped)break;}
   flush();
  }
  function drag(){event('pointerdown',1);event('pointermove',1,40,100);assert.ok(eq(sb.joystickVector,{x:-1,y:0}),'real R63 drag active');}
  function dodge(){event('pointerdown',2,110,100);}
  function pos(){return{x:sb.player.x,y:sb.player.y};}
  function healthy(){assert.equal(sb.__STORYWORLD_COMBAT_R137__.inspect().stats.errors,0);assert.equal(sb.__STORYWORLD_PLAY_R113__.stats().failures,0);}
  function clean(){assert.ok(eq(sb.joystickVector,{x:0,y:0}),'gesture cleared');assert.equal(sb.__STORYWORLD_MOBILE_R63__.inspect().dragging,false);healthy();}
  function successful(){assert.ok(almost(sb.player.blinkCD,4)&&almost(sb.player.invincible,.38),'native cooldown and invincibility preserved');healthy();}
  return{sb,event,drag,dodge,pos,clean,healthy,successful};
 }
 const expected={x:-D,y:D},toward={x:D,y:-D};
 // Positive controls must pass before any defect classification.
 {const w=world();w.drag();w.sb.blink();assert.ok(eq(w.pos(),expected),'direct held-input blink');w.successful();}
 {const w=world();w.sb.blink();assert.ok(eq(w.pos(),toward),'no-input melee fallback');w.successful();}
 {const w=world('hunter','off',{x:5,y:0});w.sb.blink();assert.ok(eq(w.pos(),{x:-3.8,y:0}),'R113 no-input ranged retreat');w.successful();}
 {const w=world();w.event('pointerdown',1);w.dodge();assert.ok(eq(w.pos(),toward),'two-finger no-drag fallback');w.clean();w.successful();}
 {const w=world();w.drag();w.event('pointercancel',1);w.clean();w.sb.blink();assert.ok(eq(w.pos(),toward),'cancel does not leak held direction');w.successful();}
 {const w=world();w.drag();w.sb.player.blinkCD=2;w.dodge();assert.ok(eq(w.pos(),{x:0,y:0})&&w.sb.player.blinkCD===2,'cooldown rejects blink');w.clean();w.sb.player.blinkCD=0;w.sb.blink();assert.ok(eq(w.pos(),toward),'rejected blink does not leak stale drag');w.successful();}
 {const w=world('hwando','guest');w.drag();w.dodge();assert.ok(eq(w.pos(),toward),'R137 solo gate leaves non-solo path alone in stub');w.clean();}
 console.log('CONTROL OK: held input, no input, ranged fallback, no-drag two-finger, cancel, cooldown, stale direction and non-solo gate');
 // Exact same assertions for baseline and candidate; only loaded R137 bytes differ.
 const cases=[];
 for(const [hero,enemy] of [['hwando',{x:3,y:-3}],['hunter',{x:5,y:0}]]){
  const w=world(hero,'off',enemy);w.drag();w.dodge();const p=w.pos();w.clean();w.successful();
  const direction=eq(p,expected),count=w.sb.__STORYWORLD_COMBAT_R137__.inspect().stats.dragBlinks;
  if(direction){assert.equal(count,1,'one real R137 restoration');}
  console.log('DRAG_DODGE: '+JSON.stringify({hero,expected,actual:p,restorations:count??0,pass:direction}));cases.push(direction);
 }
 if(cases.every(Boolean)){console.log('VERIFIED: '+id);return 0;}
 console.log('REPRODUCED: '+id);return 1;
}
try{process.exitCode=main();}catch(e){console.error('HARNESS ERROR: '+String(e.stack||e));process.exitCode=2;}
