// R1788 검사 셋(잔상·자세)이 함께 쓰는 가짜 무한생존. 배치(R720)·겹친 시간(R949)·사냥 분대(R952)·EGO 소환(R1157)은 진짜 파일을 싣고,
//  영웅 그림을 고르는 엔진의 줄(잔상·자세)은 index.html 에서 그대로 오려 와 쓴다 — 엔진이 바뀌면 이 검사도 따라 바뀐다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),src=k=>rd('client-source/'+k),html=rd('runtime-text/index.html');
const cut=(a,b,max=3000)=>{const i=html.indexOf(a),j=html.indexOf(b,i+a.length);if(i<0||j<0||j-i>max)throw Error('엔진 줄을 못 찾음: '+a);return html.slice(i,j);};
const GHOST=cut('const fxHeroPoseBase5=fx;','function commitHeroPoseDirection5('),POSE=cut("const nativeState = p.hurtAnim > 0 ? 'hit'",';');
const poseOf=new Function('p',POSE+';return nativeState;');
const TAG='__STORYWORLD_ACTING_ALLY_R720__',DIRS=['front','back','left','right'];
const FILES={r720:'hero-defense-r720.js',r949:'seoha-epoch-r949.js',r952:'hunter-squad-r952.js',r1157:'ego-summon-r1157.js'},MORE={r411:'skill-sheets-r411.js'};
const T8={hwando:['환도','blade',3.15],slayer:['슬레이어','heavy',3.3],seoha:['윤서하','precision',8.1],neon:['네온','chain',3.15],michaela:['미카엘라','light',7],lauren:['라우렌','spell',3.15],hunter:['헌터','burst',8.3],gunner:['기억사수','memory',8.2]};

// main 을 조종하고 friends 를 배치한다. camp=false 면 배치 규칙이 없는 이야기 모드. files 는 싣는 진짜 파일
function field(main,friends=[],{camp=true,files=['r720','r949']}={}){const timers=[],load=[],hooks=[],late=[],el=()=>({style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},insertBefore(){},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){}}),noop=()=>{};
 const C={console,Math,Number,Object,Array,Set,Map,WeakMap,WeakSet,JSON,String,Date,Error,Promise,Symbol,RegExp,URL,parseFloat,parseInt,isFinite,Boolean,Uint8ClampedArray,structuredClone:v=>JSON.parse(JSON.stringify(v)),performance:{now:()=>0},setInterval:()=>0,clearTimeout:noop,clearInterval:noop,setTimeout:(f,ms)=>timers.push([f,+ms||0]),
  localStorage:{s:{},getItem(k){return this.s[k]??null;},setItem(k,v){this.s[k]=String(v);},removeItem(k){delete this.s[k];}},addEventListener:(t,f)=>{if(t==='load')load.push(f);},document:{getElementById:()=>null,head:el(),body:el(),createElement:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener:noop}};C.window=C;C.globalThis=C;
 const made=[],painted=[],hits=[],shown=[];const rec={commands:[],globalAlpha:1,createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop})};for(const k of ['save','restore','beginPath','closePath','ellipse','arc','stroke','fill','fillRect','setLineDash','moveTo','lineTo','quadraticCurveTo','translate','rotate','scale','drawImage','clip','rect','fillText','strokeText'])rec[k]=noop;
 const form=main==='ego'?'egoSovereignR1046':main==='persona'?'personaHeroR1113':null,base={ego:'hwando',persona:'lauren'}[main]||main;
 Object.assign(C,{ctx:rec,TILE:64,zoom:1,W:960,H:540,started:true,modal:false,loading:false,storyScene:null,time:10,layer:'STORY',zone:'dist00',settings:{},target:null,command:null,route:[],shake:0,VFX:{},imageCache:new Map(),
  HEROES:Object.fromEntries(Object.entries(T8).map(([k,[name,type,range]])=>[k,{name,type,range,power:5,interval:.5,color:'#fff',melee:type==='blade'||type==='heavy'}])),
  heroArt:Object.fromEntries(Object.keys(T8).map(k=>[k,Object.fromEntries(['idle','attack','skill','guard','dash'].map(s=>[s,Object.fromEntries(DIRS.map(d=>[d,`assets/heroes/${k}/${s}-${d}.webp`]))]))])),
  player:{hero:base,x:50,y:54,hp:100,maxHp:100,level:1,upgrades:{},combo:0,direction:'back',attackCD:0,attackAnim:0,skillAnim:0,hurtAnim:0,dashAnim:0,ultimateAnim:0,guard:false,progressionR62:{ranks:{}},...(form?{[form]:true}:{})},effects:[],projectiles:[],
  room:{id:'dist00',engaged:true,props:[{id:'r600:core',r600CoreProp:true,x:50,y:50}],enemies:[],survivalR600:{centre:{x:50,y:50},arena:{x0:1,y0:1,x1:99,y1:99}}},
  project:(x,y)=>({x:(x-y)*34+480,y:(x+y)*17}),clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),finite:(v,d=0)=>Number.isFinite(v)?v:d,distance:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),actorHeight:()=>66,shadow:noop,sprite:noop,texture:noop,urlFor:p=>p,heroPaths:()=>[],ensureImages:async()=>0,readyImage:p=>({image:{src:p,naturalWidth:1536,naturalHeight:1024},path:p}),toast:noop,floatText:noop,refreshIcons:noop,clearControls:noop,openPanel:noop,closePanel:noop,sound:noop,
  facing:(x,y)=>x-y>0?'right':'left',killEnemy:noop,gainXP:noop,makeShot:noop,releaseImageMemory:noop,attackPower:()=>10,storyAim22:()=>0,blocked:()=>false,wallAt:()=>false,clearLine:()=>true,damageable3:()=>true,majorActor3:e=>!!e?.boss,liveEnemies:()=>C.room.enemies.filter(e=>e.hp>0),moveActor:(a,dx,dy)=>{a.x+=dx;a.y+=dy;},delay:(sec,fn)=>late.push([C.time+sec,fn]),
  /* 엔진이 고르는 영웅 그림: 누구·무슨 자세·어느 쪽 */nativeHeroFrame5:(h,s,d)=>{if(C.boom)throw Error('일부러 낸 오류');return {path:`native/${h}/${s}/${d}`,hero:h,state:s,dir:d};},drawNativeHeroFrame5:(f,x,y,h,o)=>painted.push({hero:f.hero,x,y,alpha:o.alpha}),
  /* 그 순간 player 자리에 있는 몸을 엔진이 어떤 자세로 그리나 */drawHero:()=>{const p=C.player;shown.push({p,hero:p.hero,me:p===me,by:p.r1157Summon?'r1157':p.r949Summon?'r949':p.r952Summon?'r952':p.r720Ally?'r720':'-',pose:poseOf(p),t:C.time});},drawProp:noop,drawProjectile:noop,drawEffect:noop,
  basicAttack:()=>{const p=C.player,e=C.room.enemies.find(e=>e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<=C.HEROES[p.hero].range);if(!e||p.attackCD>0)return;p.attackCD=.5;p.attackAnim=.24;C.swing?.(p);C.hitEnemy(e,10,{kind:'basic',sourceHero:p.hero});},
  hitEnemy:(e,v,s)=>{hits.push({s,by:C.player.hero});return true;},enterRegion:async()=>true,
  fx:(type,x,y,opt={})=>{const e={type,x,y,age:0,life:.4,...opt};if(C.effects.length>=160)C.effects.shift();C.effects.push(e);if(type==='ghost')made.push({e,t:C.time,frame:opt.heroNativeFrame5||null});},
  /* 엔진 tick: 조종 영웅의 시계만 줄인다 */tick:dt=>{C.time=+(C.time+dt).toFixed(4);const p=C.player;for(const k of ['attackCD','attackAnim','skillAnim','hurtAnim','dashAnim','ultimateAnim'])p[k]=Math.max(0,(p[k]||0)-dt);for(const e of C.effects)e.age+=dt;C.effects=C.effects.filter(e=>e.age<e.life);for(const q of late.splice(0))if(q[0]<=C.time)q[1]();else late.push(q);},
  StoryPhase1:{DrawCommands:class{scope(o,f){return f();}},CURRENT_PUBLIC_HERO_DATA:{heroActions:{}}},__STORYWORLD_POLISH_R101__:Object.freeze({inspect:()=>({stats:{hits:0}})}),__STORYWORLD_POST_HOOKS__:{register:(k,h)=>hooks.push(h)},
  __STORYWORLD_SURVIVAL_R600__:Object.freeze({here:()=>camp,active:()=>camp,state:()=>({ready:true,phase:'fight',i:0,loop:0,over:false,core:{hp:900,stats:{range:9,max:900}}}),inspect:()=>({stats:{starts:1}})}),
  __STORYWORLD_PERSONA_HERO_R1113__:{unlocked:()=>true,setForm:noop,formActive:()=>main==='persona',data:{profile:{name:'페르소나'}}},__STORYWORLD_EGO_SOVEREIGN_R1046__:{unlocked:()=>true,setForm:noop,formActive:()=>main==='ego'},
  __STORYWORLD_EGO_KIT_R1094__:{active:()=>C.player===me&&me.egoSovereignR1046===true}});const me=C.player;
 vm.createContext(C);vm.runInContext('(()=>{'+GHOST+'})()',C);for(const k of files)if(k!=='r720'||camp)vm.runInContext(src(FILES[k]||MORE[k]),C);for(const f of load)f();for(const [f,ms] of timers.splice(0))if(ms<=50)f();
 const D=C.__STORYWORLD_HERO_DEFENSE_R720__,E=C.__STORYWORLD_SEOHA_EPOCH_R949__,S=C.__STORYWORLD_HUNTER_SQUAD_R952__,Q=C.__STORYWORLD_EGO_SUMMON_R1157__,placed=[],SPOT=[[50,46],[54,50],[46,50],[50,48]];
 const F={C,D,E,S,Q,me,made,painted,hits,shown,placed,back:true};
 F.place=(...hs)=>{const x=me.x,y=me.y;for(const h of hs){const [a,b]=SPOT[D.state().slots.length%4];me.x=a;me.y=b;const r=D.buy(h);placed.push(!!(r&&r.ok&&r.placed));}me.x=x;me.y=y;return F;};
 F.errs=()=>[E,D,S,Q].filter(Boolean).reduce((s,a)=>{const i=a.inspect();return s+(i.stats?.errors||0)+(i.lastError?1:0);},0);
 F.foe=(x=50,y=51)=>{C.room.enemies.push({id:'foe'+C.room.enemies.length,x,y,hp:1e9,maxHp:1e9,radius:.3,cd:0,spawnState:'active'});return F;};
 // sec 초를 .05초씩: 엔진 한 걸음 → 소환·조형물·이펙트 그리기. 걸음마다 조종 영웅·주인 표시가 되돌아왔는지 본다
 F.run=(sec,each)=>{for(let i=0,m=Math.round(sec/.05);i<m;i++){each?.(i);C.tick(.05);for(const h of hooks)h.tick?.(.05);for(const p of C.room.props.slice())C.drawProp(p);for(const e of C.effects.slice())C.drawEffect(e);if(C.player!==me||(C[TAG]??null)!==null)F.back=false;}return F;};
 // 배치한 윤서하의 몸(R720 안쪽 것)은 그 영웅으로 때리는 순간에만 보인다 → 그 순간에 붙잡는다
 {const b0=C.hitEnemy;C.hitEnemy=function(...a){if(C.player!==me&&C.player.hero==='seoha')F.her=C.player;return b0.apply(this,a);};}
 if(camp&&D){D.qaGive(99999);if(friends.length)F.place(...friends);}
 return F;}

module.exports={field,poseOf,GHOST,POSE,TAG,T8,FILES,src,rd};
