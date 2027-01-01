// node rec-exact.mjs <zone> <hero> <sec> <outbase> [boss] [seed]
// rec.mjs 는 실제 시간에 맞춰 받아 적어서, 컴퓨터가 밀리면 녹음에 없는 틈과 튐이 섞인다(R4126 에서 확인).
// 여기서는 소리 장치를 OfflineAudioContext 로 바꾸고 시계·타이머까지 1/60초씩 함께 밀어, 몇 번을 돌려도 게임이 내라고 한 소리만 그대로 남긴다.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');const ROOT=process.env.ROOT||new URL('../../',import.meta.url).pathname.replace(/\/$/,'');
const [,,ZONE,HERO,SEC,OUT,BOSS,SEED]=process.argv,CROWD=+(process.env.CROWD||0),FEW=+(process.env.FEW||0),t0=Date.now(),lg=(...m)=>console.log(ZONE,HERO,((Date.now()-t0)/1000).toFixed(0),...m);
const b=await chromium.launch();const cx=await b.newContext({viewport:{width:480,height:270}});
await cx.addInitScript(({ls,len})=>{for(const [k,v] of Object.entries(ls))localStorage.setItem(k,v);
 // ── 시계 ── virt 가 켜지면 시간은 우리가 밀 때만 흐른다
 const R={st:setTimeout.bind(window),ct:clearTimeout.bind(window),si:setInterval.bind(window),ci:clearInterval.bind(window),pn:performance.now.bind(performance),dn:Date.now};const q=new Map();let id=1e6,V=null;
 const X=window.__EX={R,on(){const p=R.pn();V={p,d:R.dn(),t:0};for(const j of q.values())j.at=j.every?p+j.every:Math.max(p,j.at);},now:()=>V?V.p+V.t:R.pn(),to(t){const end=V.p+t;for(let i=0;i<5000;i++){let n=null;for(const j of q.values())if(j.at<=end&&(!n||j.at<n.at))n=j;if(!n)break;V.t=Math.max(V.t,n.at-V.p);if(n.every)n.at+=n.every;else q.delete(n.id);try{n.f(...n.a);}catch(_){}}V.t=t;},busy:0};
 performance.now=X.now;Date.now=()=>V?Math.floor(V.d+V.t):R.dn();
 const add=(f,ms,a,every)=>{if(typeof f!=='function')return R.st(f,ms);ms=Math.max(every?4:0,+ms||0);const j={id:++id,f,a,every:every?ms:0,at:X.now()+ms};q.set(j.id,j);const arm=()=>{j.r=R.st(()=>{if(V||!q.has(j.id))return;if(every)arm();else q.delete(j.id);f(...a);},ms);};if(!V)arm();return j.id;};
 window.setTimeout=(f,ms,...a)=>add(f,ms,a,false);window.setInterval=(f,ms,...a)=>add(f,ms,a,true);window.clearTimeout=window.clearInterval=i=>{const j=q.get(i);if(j){R.ct(j.r);q.delete(i);}else R.ct(i);};
 // ── 소리 장치 ──
 const O=OfflineAudioContext,SR=48000;window.AudioContext=window.webkitAudioContext=function(){const c=new O(2,Math.ceil(len*SR),SR);c.__resume=O.prototype.resume.bind(c);c.__suspend=O.prototype.suspend.bind(c);Object.defineProperty(c,'state',{get:()=>'running'});c.resume=c.suspend=c.close=()=>Promise.resolve();X.ctx=c;return c;};
 const wait=(o,k)=>{const f=o[k];o[k]=function(...a){X.busy++;const p=f.apply(this,a);const d=()=>{X.busy--;};p.then(d,d);return p;};};wait(window,'fetch');wait(O.prototype,'decodeAudioData');wait(Response.prototype,'arrayBuffer');
},{ls:{'storyworld.r183.scene3d':'{"on":false}','storyworld.r663.skillgrowth':'{"on":false}','storyworld.r1275.unlock':'0',...JSON.parse(process.env.INIT||'{}')},len:+SEC+3});
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e?.stack||e).slice(0,300)));
await p.route(u=>/\.js$|\/m0\/$|index\.html$|\/assets\/r41/.test(u.pathname),r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname.replace(/^\/m0\//,'')),c=[path.join(ROOT,'client-source',path.basename(u)),path.join(ROOT,'runtime-text',u||'index.html'),path.join(ROOT,u)].find((f,i)=>(i!==0||!u.includes('/'))&&fs.existsSync(f)&&fs.statSync(f).isFile());if(!c)return r.continue();
 return r.fulfill({contentType:/html$/.test(c)?'text/html; charset=utf-8':/\.js$/.test(c)?'text/javascript; charset=utf-8':'application/octet-stream',body:fs.readFileSync(c)});});
await p.goto('http://127.0.0.1:4410/m0/',{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});await p.locator('#campaignNew54').click({force:true});await p.locator('#slotConfirmR73').click({force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
await skip();await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
await p.evaluate(z=>{if(room?.id!==z)enterRegion(z,null,{layer:'STORY',restore:true});},ZONE);await p.waitForFunction(z=>!loading&&room?.id===z,ZONE,{timeout:150000});await skip();
await p.evaluate(async h=>{player.hero=h;refreshIcons?.();window.__STORYWORLD_CHEAT777__?.deactivate?.();try{await unlockAudio();}catch(_){}},HERO);await p.waitForTimeout(2500);
const r=await p.evaluate(async({SEC,BOSS,SEED,CROWD,FEW,HPX,STEM,CAST,DIS})=>{
 const X=window.__EX,rest=ms=>new Promise(r=>X.R.st(r,ms));window.requestAnimationFrame=()=>0;await rest(200);let sd=(+SEED||7)>>>0;Math.random=()=>{sd=(sd+0x6D2B79F5)>>>0;let t=sd;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
 try{stopEffects();}catch(_){}X.on();const ac=X.ctx,DT=1/60;if(ac!==audioContext)throw Error('장치가 다름');
 const bossE=BOSS?room.enemies.find(e=>e.boss||e.midboss):null;const E=room.enemies.filter(e=>e.hp>0),all=E.map(e=>e.name+(e.boss?'*':''));
 if(bossE){player.x=bossE.x-3;player.y=bossE.y+.5;}else if(CROWD){let best=null;for(const e of E){const n=E.filter(o=>Math.hypot(o.x-e.x,o.y-e.y)<6).length;if(!best||n>best.n)best={e,n};}player.x=best.e.x-2;player.y=best.e.y;}
 /* FEW: 가까운 몹 몇 마리만 남긴 작은 싸움(다크소울식 겨루기) */
 if(FEW&&!bossE){const d=e=>Math.hypot(e.x-player.x,e.y-player.y),keep=E.filter(e=>!e.boss&&!e.midboss).sort((a,b)=>d(a)-d(b)).slice(0,FEW);for(const e of E)if(!keep.includes(e)){e.hp=0;e.deadRecorded=true;e.spawnState='dead';}E.splice(0,E.length,...keep);}
 const ap=attackPower();for(const e of E)e.maxHp=e.hp=ap*(e===bossE?600:e.midboss?25:CROWD||(FEW?+(HPX||9):3.2));
 const winds=[],blows=[],wasA=new Map();
 const watch=()=>{for(const e of room.enemies){if(!(e.hp>0))continue;const a=e.attack,o=wasA.get(e)||{};if(a&&a.id!==o.id){o.id=a.id;o.hit=false;const s=a.shape154||e.combatProfile?.attackShape||{};winds.push({t:T(),name:e.name,boss:!!e.boss,w:+(a.castWindup150??s.windup??0).toFixed(3),kind:'근접'});}
  if(a&&!o.hit&&a.committed){o.hit=true;blows.push([T(),e.name]);}if(e.rangedWindup>0&&!(o.r>0))winds.push({t:T(),name:e.name,boss:!!e.boss,w:+e.rangedWindup.toFixed(3),kind:'먼'});o.r=e.rangedWindup;wasA.set(e,o);}};
 let at=0;const T=()=>+at.toFixed(3),calls=[],got=[],cuts=[];
 {const sb=sound;sound=function(k,...a){calls.push([T(),k]);return sb.call(this,k,...a);};}
 {const P=AudioBufferSourceNode.prototype,s0=P.start,s1=P.stop;P.start=function(...a){const r=s0.apply(this,a),v=sfxLive[sfxLive.length-1];this.__k=v&&v.source===this?v.kind:'?';this.__t=at;got.push([T(),this.__k,+(this.buffer?.duration||0).toFixed(3),v?.priority??null]);if(stem&&v)try{cb.call(v.gain,new RegExp(STEM).test(this.__k)?stem:rest0);}catch(_){}return r;};P.stop=function(w){const left=(this.buffer?.duration||0)-(at-this.__t);if(this.__t!==undefined&&left>.04)cuts.push([T(),this.__k,+Math.max(0,(w??at)-ac.currentTime).toFixed(3),+left.toFixed(2)]);return s1.apply(this,arguments);};}
 const cb=AudioNode.prototype.connect;try{compressor.disconnect();}catch(_){}let stem=null,rest0=null;/* STEM: 압축기 앞에서 왼쪽 = 나머지 효과음, 오른쪽 = 고른 갈래만 */
 if(STEM){const mg=ac.createChannelMerger(2),one=()=>{const g=ac.createGain();g.channelCount=1;g.channelCountMode='explicit';return g;},mute=ac.createGain();mute.gain.value=0;cb.call(compressor,mute);cb.call(mute,ac.destination);rest0=one();stem=one();cb.call(rest0,mg,0,0);cb.call(stem,mg,0,1);cb.call(mg,ac.destination);}else cb.call(compressor,ac.destination);
 let kills=0,hits=0;const landed=[];{const h=hitEnemy;hitEnemy=function(e,...a){const v=e?.hp,r=h.call(this,e,...a);if(e&&e.hp<v){hits++;if(!(e.hp>0))kills++;const s=a[1];landed.push([T(),e.name,!(e.hp>0),s?.attackKind9==='skill'||/skill|special|ultimate|ego/i.test(String(s?.kind||''))]);}return r;};}
 /* 영웅에게 닿은 공격마다: 때, 세기, 갈래, 누가 */const disAt=String(DIS||'').split(',').filter(Boolean).map(v=>v.split(':')),casts=[],castAt=String(CAST||'').split(',').filter(Boolean).map(Number),hurts=[];if(typeof hurt==='function'){const h=hurt;hurt=function(v,s,...a){hurts.push([T(),+(+v||0).toFixed(1),String(s?.kind||s?.type||(s?.r1346?'r1346':'')||'?'),String((s?.source||s?.enemy||s)?.name||'').slice(0,20)]);return h.call(this,v,s,...a);};}
 const music=[],near=[];let next={q:3,w:5,e:7,r:12},done=0,vh={};
 const frame=()=>{X.to(at*1000);done++;if(modal)closePanel(true);if(storyScene)for(let j=0;j<160&&storyScene;j++)advanceScene();const T=done*DT;
  if(player.hp<player.maxHp*.5)player.hp=player.maxHp;player.mp=player.maxMp;let g=null,gd=1e9;
  for(const e of room.enemies){if(!(e.hp>0))continue;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d<9&&e.spawnState==='hidden'){e.spawnState='active';e.visible=true;}if(bossE&&e!==bossE&&bossE.hp>0)continue;if(d<gd){gd=d;g=e;}}
  if(g){const reach=/hunter|gunner/.test(player.hero)?4.5:1.6;if(gd>reach){if(!route?.length||done%45===0)try{route=findPath(player,g)||[];}catch(_){}}else route=[];
   if(gd<reach+.6){target=g.id;if(player.attackCD<=0)basicAttack(true);}
   if(gd<6){if(T>next.q){next.q=T+4;try{special();}catch(_){}}for(const k of ['w','e','r'])if(T>next[k]){next[k]=T+(k==='r'?14:6);try{window.__STORYWORLD_WER__.cast(k);}catch(_){}}}}
  /* CAST=초,초: 그때 보스가 고유 기술을 쓰게 한다 */if(bossE)while(castAt.length&&T>=castAt[0]){castAt.shift();casts.push([T,window.__STORYWORLD_BOSS_IDENTITY_R1346__.cast(bossE)]);}
  /* DIS=초:재해,…: 그때 보스가 그 재해를 부르게 한다 */if(bossE)while(disAt.length&&T>=+disAt[0][0]){const k=disAt.shift()[1];bossE.r330Next=1e9;casts.push([T,k]);window.__STORYWORLD_DISASTER_R330__.cast(bossE,k);}
  tick(DT);watch();if(done%30===0)near.push(room.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<8).length);
  try{musicTick(DT);}catch(_){}const lv=sfxLive.filter(v=>!v.stopping).length;vh[lv]=(vh[lv]||0)+1;
  if(done%6===0){const M=window.__STORYWORLD_BGM_MAP_R308__.inspect();music.push([T,M.decks.map(d=>[d.id,+d.volume.toFixed(4)]),0]);}};
 const N=Math.round(SEC*60);let fail=null;
 const step=async i=>{at=ac.currentTime;try{if(i<N)frame();else X.to(at*1000);}catch(e){fail=String(e.stack).slice(0,300);}
  let z=0;for(let k=0;k<400;k++){await rest(0);if(X.busy>0){z=0;continue;}if(++z>=2)break;}
  if(i<N+50){ac.__suspend((i+1)*DT).then(()=>step(i+1));}ac.__resume();};
 ac.__suspend(DT).then(()=>step(0));const buf=await ac.startRendering();
 const pack=c=>{const u=new Uint8Array(buf.getChannelData(c).buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);};
 return {dis:window.__STORYWORLD_DISASTER_SOUND_R4133__?.inspect?.(),got,cuts,calls,hurts,casts,weight:window.__STORYWORLD_STRIKE_WEIGHT_R4128__?.inspect?.(),winds,blows,landed,all,boss:bossE?.name,hits,kills,near,sr:ac.sampleRate,cap0:0,late:0,vh,music,fail,comfort:window.__STORYWORLD_SFX_COMFORT__.inspect().stats,spc:window.__STORYWORLD_SOUND_SPACE_R4120__?.inspect?.(),mix:window.__STORYWORLD_SFX_MIX_R993__.inspect().stats,punch:window.__STORYWORLD_SFX_PUNCH_R1026__?.inspect?.().stats,r955:window.__STORYWORLD_SFX_R955__?.inspect?.()?.stats,cry:window.__STORYWORLD_MOB_CRY_R4127__?.inspect?.(),L:pack(0),R:pack(1)};},{SEC:+SEC,BOSS,SEED,CROWD,FEW,HPX:process.env.HPX,CAST:process.env.CAST,DIS:process.env.DIS,STEM:process.env.STEM});
fs.writeFileSync(OUT+'.L.f32',Buffer.from(r.L,'base64'));fs.writeFileSync(OUT+'.R.f32',Buffer.from(r.R,'base64'));delete r.L;delete r.R;fs.writeFileSync(OUT+'.json',JSON.stringify({...r,zone:ZONE,hero:HERO,errs}));
const c=a=>{const o={};for(const l of a)o[l[1]]=(o[l[1]]||0)+1;return JSON.stringify(o);};
lg('맞음',r.hits,'처치',r.kills,'\n 부름',c(r.calls),'\n 난 것',c(r.got),'\n 끊음',r.cuts.length,c(r.cuts),'\n',r.boss,'near',r.near.join(','),'동시',JSON.stringify(r.vh),'\n',JSON.stringify(r.comfort),'\n',JSON.stringify(r.spc),JSON.stringify(r.punch),JSON.stringify(r.r955),r.fail,errs.slice(0,2));await b.close();
