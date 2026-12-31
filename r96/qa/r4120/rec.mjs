// node rec.mjs <zone> <hero> <sec> <outbase> [boss] [seed]   실제 시간에 맞춰 싸움을 돌리며 마지막 소리(압축기 뒤, 양쪽 귀)를 받아 적는다
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');const ROOT=process.env.ROOT||new URL('../../',import.meta.url).pathname.replace(/\/$/,'');
const [,,ZONE,HERO,SEC,OUT,BOSS,SEED]=process.argv;const t0=Date.now(),lg=(...m)=>console.log(ZONE,HERO,((Date.now()-t0)/1000).toFixed(0),...m);
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const cx=await b.newContext({viewport:{width:480,height:270}});
await cx.addInitScript(o=>{for(const [k,v] of Object.entries({'storyworld.r183.scene3d':'{"on":false}','storyworld.r663.skillgrowth':'{"on":false}','storyworld.r1275.unlock':'0',...o}))localStorage.setItem(k,v);},JSON.parse(process.env.INIT||'{}'));
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e?.stack||e).slice(0,300)));
await p.route(u=>/\.js$|\/m0\/$|index\.html$|\/assets\/r41/.test(u.pathname),r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname.replace(/^\/m0\//,'')),c=[path.join(ROOT,'client-source',path.basename(u)),path.join(ROOT,'runtime-text',u||'index.html'),path.join(ROOT,u)].find((f,i)=>(i!==0||!u.includes('/'))&&fs.existsSync(f)&&fs.statSync(f).isFile());if(!c)return r.continue();
 let body=fs.readFileSync(c);const html=/html$/.test(c);if(html){body=body.toString();const A=/sound=async function\(kind,allowModal=false\)\{const (spotR4121|coopGainR62)/;if(!A.test(body))console.log('주입 실패');body=body.replace(A,(m,k)=>"sound=async function(kind,allowModal=false){try{window.__SL?.(kind,allowModal);}catch(_){}const "+k);}
 return r.fulfill({contentType:html?'text/html; charset=utf-8':/\.js$/.test(c)?'text/javascript; charset=utf-8':'application/octet-stream',body});});
await p.goto('http://127.0.0.1:4410/m0/',{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});await p.locator('#campaignNew54').click({force:true});await p.locator('#slotConfirmR73').click({force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
await skip();await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
await p.evaluate(z=>{if(room?.id!==z)enterRegion(z,null,{layer:'STORY',restore:true});},ZONE);await p.waitForFunction(z=>!loading&&room?.id===z,ZONE,{timeout:150000});await skip();
await p.evaluate(async h=>{player.hero=h;refreshIcons?.();window.__STORYWORLD_CHEAT777__?.deactivate?.();try{await unlockAudio();}catch(_){}},HERO);await p.waitForTimeout(2500);
const r=await p.evaluate(async({SEC,BOSS,SEED})=>{
 window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,300));let sd=(+SEED||7)>>>0;Math.random=()=>{sd=(sd+0x6D2B79F5)>>>0;let t=sd;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
 const bossE=BOSS?room.enemies.find(e=>e.boss||e.midboss):null;const E=room.enemies.filter(e=>e.hp>0),all=E.map(e=>e.name+(e.boss?'*':''));
 if(bossE){player.x=bossE.x-3;player.y=bossE.y+.5;}
 const ap=attackPower();for(const e of E){e.maxHp=e.hp=ap*(e===bossE?600:e.midboss?25:3.2);}
 const T0=time,R0=performance.now(),log=[],inner=[];const now=()=>+((performance.now()-R0)/1000).toFixed(3);
 window.__SL=(k)=>inner.push([now(),k]);const sb=sound;sound=function(k,...a){log.push([now(),k]);return sb.call(this,k,...a);};
 let kills=0,hits=0,hurts=0;const h=hitEnemy;hitEnemy=function(e,...a){const v=e?.hp,r=h.call(this,e,...a);if(e&&e.hp<v){hits++;if(!(e.hp>0))kills++;}return r;};
 const ac=audioContext,sp=ac.createScriptProcessor(4096,2,1),L=[],R=[];let cap0=null;sp.onaudioprocess=ev=>{if(cap0===null)cap0=now()-4096/ac.sampleRate;const c=(i)=>{const a=ev.inputBuffer.getChannelData(i),o=new Int16Array(a.length);for(let j=0;j<a.length;j++)o[j]=Math.max(-32768,Math.min(32767,a[j]*32767));return o;};L.push(c(0));R.push(c(1));};
 const sum=ac.createGain();const cb=AudioNode.prototype.connect;compressor.connect(sum);sum.connect(sp);const mute=ac.createGain();mute.gain.value=0;sp.connect(mute);mute.connect(ac.destination);
 const got=[];const jb=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){const r=jb.apply(this,a);const v=sfxLive[sfxLive.length-1];got.push([now(),v&&v.source===this?v.kind:'?']);return r;};const music=[],near=[];let next={q:3,w:5,e:7,r:12},dist=0,done=0,peakV=0,vh={};
 while(done<SEC*60){const want=Math.min(SEC*60,Math.floor((performance.now()-R0)/1000*60));let n=Math.min(12,want-done);
  for(;n>0;n--){done++;if(modal)closePanel(true);if(storyScene)for(let j=0;j<160&&storyScene;j++)advanceScene();
   const T=done/60;const hp0=player.hp;if(player.hp<player.maxHp*.5)player.hp=player.maxHp;player.mp=player.maxMp;
   let g=null,gd=1e9;for(const e of room.enemies){if(!(e.hp>0))continue;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d<9&&e.spawnState==='hidden'){e.spawnState='active';e.visible=true;}if(bossE&&e!==bossE&&bossE.hp>0)continue;if(d<gd){gd=d;g=e;}}
   if(g){const reach=/hunter|gunner/.test(player.hero)?4.5:1.6;if(gd>reach){if(!route?.length||done%45===0)try{route=findPath(player,g)||[];}catch(_){}}else route=[];
    if(gd<reach+.6){target=g.id;if(player.attackCD<=0)basicAttack(true);}
    if(gd<6){if(T>next.q){next.q=T+4;try{special();}catch(_){}}for(const k of ['w','e','r'])if(T>next[k]){next[k]=T+(k==='r'?14:6);try{window.__STORYWORLD_WER__.cast(k);}catch(_){}}}}
   const px=player.x,py=player.y,ph=player.hp;tick(1/60);if(player.hp<ph)hurts++;dist+=Math.hypot(player.x-px,player.y-py);
   if(done%30===0)near.push(room.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<8).length);}
  try{musicTick(.016);}catch(_){}const lv=sfxLive.filter(v=>!v.stopping).length;vh[lv]=(vh[lv]||0)+1;
  const M=window.__STORYWORLD_BGM_MAP_R308__.inspect();music.push([now(),M.decks.map(d=>[d.id,+d.volume.toFixed(4)]),M.active?.time||0]);
  await new Promise(r=>setTimeout(r,12));}
 await new Promise(r=>setTimeout(r,900));sp.disconnect();const late=now()-SEC-.9;
 const pack=A=>{const n=A.reduce((a,c)=>a+c.length,0),o=new Int16Array(n);let k=0;for(const c of A){o.set(c,k);k+=c.length;}const u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);};
 const spc=window.__STORYWORLD_SOUND_SPACE_R4120__?.inspect?.();const amb=window.__STORYWORLD_AMBIENCE_R664__?.inspect?.();
 return {got,all,boss:bossE?.name,log,inner,hits,kills,hurts,dist,near,sr:ac.sampleRate,cap0,late,vh,music:music.filter((_,i)=>i%6===0),set:{...settings},stats:audioStats,comfort:window.__STORYWORLD_SFX_COMFORT__.inspect().stats,spc,mix:window.__STORYWORLD_SFX_MIX_R993__.inspect().stats,amb,L:pack(L),R:pack(R)};},{SEC:+SEC,BOSS,SEED});
fs.writeFileSync(OUT+'.L.s16',Buffer.from(r.L,'base64'));fs.writeFileSync(OUT+'.R.s16',Buffer.from(r.R,'base64'));delete r.L;delete r.R;fs.writeFileSync(OUT+'.json',JSON.stringify({...r,zone:ZONE,hero:HERO,errs}));
const c=a=>{const o={};for(const l of a)o[l[1]]=(o[l[1]]||0)+1;return JSON.stringify(o);};
lg('맞음',r.hits,'처치',r.kills,'맞은',r.hurts,'걸음',r.dist.toFixed(0),'부름',r.log.length,'안쪽',r.inner.length,'남',r.comfort.played,'\n 부름',c(r.log),'\n 안쪽',c(r.inner),'\n 난 것',c(r.got),'\n',r.boss,'near',r.near.join(''),'늦음',r.late.toFixed(2),'동시',JSON.stringify(r.vh),'\n',JSON.stringify(r.comfort),JSON.stringify(r.spc),JSON.stringify(r.mix),errs.slice(0,2));await b.close();
