// R3790 전후 영상·속도: 같은 싸움(난수 고정)을 켠 채로 / 끈 채로 찍는다. ON=0 이면 끈 판. FRAMES 장, 게임 시간 30분의 1초 간격.
//  node film.mjs <영웅> <출력 폴더>  → m-000.jpg … 와 time.json(그리기 시간·명령 수). 환경값은 cover.mjs 와 같음. 헤드리스 소프트웨어 렌더링이다.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.join(HERE,'..','..');
const [,,LIST,OUTDIR,ONLY]=process.argv;const BODY=h=>({ego:'hwando',persona:'lauren'})[h]||h;/* EGO·페르소나는 바탕 영웅의 형상 */let FORM=LIST.split(',')[0],HERO=BODY(FORM),OUT=LIST.includes(',')?path.join(OUTDIR,FORM):OUTDIR;const E=process.env,BASE=E.SW_URL||'http://127.0.0.1:4410/m0/',[W,H]=(E.SIZE||'960,600').split(',').map(Number),REGION=E.REGION||'dist00',EVERY=+(E.EVERY||4);
const t0=Date.now(),lg=(...m)=>console.log(HERO,((Date.now()-t0)/1000).toFixed(0),...m);fs.mkdirSync(OUT,{recursive:true});
const PASS_={hwando:['blade','clones','trio'],seoha:['collapse','heroes','arbelia'],neon:['storm','lance','fog'],michaela:['volley','tower','bloom'],lauren:['repulse','red','blue','violet','meteor'],hunter:['call','shade','squad'],slayer:['needle','swords','lattice'],gunner:['cloak','barrage','summon']};
const KEYS={a:'KeyA',q:'KeyQ',w:'KeyW',e:'KeyE',r:'KeyR',s:'KeyS',d:'KeyD',f:'KeyF'},TT={m:4,h:2.4,a:1.5,q:2,w:2.2,e:2,r:3,s:.7,d:.9,f:3.2,p:3.4};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const cx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1});
await cx.addInitScript(({o,E_FRESH})=>{const pn=performance.now.bind(performance);window.__now=pn;for(const [k,v] of Object.entries({'storyworld.r183.scene3d':'{"on":false}',...(E_FRESH?{}:{'storyworld.r663.skillgrowth':'{"on":false}','storyworld.r1275.unlock':'0'}),'storyworld.r790.npc':'{"on":false}',...o}))localStorage.setItem(k,v);},{o:JSON.parse(E.INIT||'{}'),E_FRESH:!!E.FRESH});
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e?.stack||e).slice(0,300)));
if(E.LIVE)await p.route(u=>/\.js$|\/m0\/$|index\.html$|\/assets\//.test(u.pathname),r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname.replace(/^\/m0\//,'')),c=[path.join(ROOT,'client-source',path.basename(u)),path.join(ROOT,'runtime-text',u||'index.html'),path.join(ROOT,u)].find((f,i)=>(i!==0||!u.includes('/'))&&fs.existsSync(f)&&fs.statSync(f).isFile());if(!c)return r.continue();const t=/\.js$/.test(c)?'text/javascript; charset=utf-8':/html$/.test(c)?'text/html; charset=utf-8':/webp$/.test(c)?'image/webp':/png$/.test(c)?'image/png':/json$/.test(c)?'application/json':'application/octet-stream';return r.fulfill({contentType:t,body:fs.readFileSync(c)});});
await p.goto(BASE,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});await p.locator('#campaignNew54').click({force:true});await p.locator('#slotConfirmR73').click({force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
await skip();/* FRESH=1: 치트 없이 1레벨 영웅, 첫 지역 그대로 */if(E.FRESH)await p.evaluate(()=>{window.__STORYWORLD_FRESH=1;});else await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
await p.evaluate(z=>{if(room?.id!==z)enterRegion(z,null,{layer:'STORY',restore:true});},REGION);await p.waitForFunction(z=>!loading&&room?.id===z,REGION,{timeout:150000});await skip();
await p.evaluate(async h=>{player.mp=player.maxMp=9999;try{window.__STORYWORLD_PERF_R97__.setAdaptive(false);}catch(_){}try{await ensureImages(heroPaths(h));}catch(_){}player.hero=h;player.direction='right';refreshIcons?.();},HERO);
await p.waitForFunction(h=>{if(modal)closePanel(true);const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.hero===h&&i.shown;},HERO,{timeout:90000}).catch(()=>lg('3D 몸이 안 보임'));await p.evaluate(()=>{try{window.__STORYWORLD_PERF7_R1043__.setStep(6);}catch(_){}});await p.waitForTimeout(1500);
await p.waitForFunction(()=>{const c=document.getElementById('r1138Curtain');return !c||getComputedStyle(c).display==='none'||+getComputedStyle(c).opacity<.02;},null,{timeout:60000,polling:300}).catch(()=>{});


await p.evaluate(()=>{window.requestAnimationFrame=()=>0;let clk=performance.now();const c0=clk,d0=Date.now();performance.now=()=>clk;Date.now=()=>d0+clk-c0;
 const F=window.__F={L:[],at:[player.x,player.y],hold:false,free:false,log:null,sounds:[],hits:[],step(n){for(let i=0;i<n;i++){clk+=1000/60;if(modal)closePanel(true);for(const o of room.enemies){const k=F.L.indexOf(o);o.speed=0;o.attack=null;o.damage=0;o.rangedWindup=0;o.cd=9;o.attackCD=9;if(k<0&&o.x<5000)o.x+=9999;else if(k>=0&&!F.free){o.x=F.at[0]+F.off[k][0];o.y=F.at[1]+F.off[k][1];o.visible=true;o.spawnState='active';}}
  player.hp=Math.max(player.hp,777);player.mp=9999;auto=false;try{guide=false;}catch(_){}if(F.hold){keys.add('attack');if(player.attackCD<=0)basicAttack(true);}else keys.delete('attack');tick(1/60);cam.x+=(player.x-cam.x)*.2;cam.y+=(player.y-cam.y)*.2;}}};
 F.off=[[1.5,-.6],[2.2,.5],[1.0,1.2],[2.6,-1.4],[-1.4,.6],[-.6,-1.6],[3.1,-.3],[.5,2.0]];
 const h=hitEnemy;hitEnemy=function(e,...a){const v=e?.hp,r=h.call(this,e,...a);if(e&&e.hp<v)F.hits.push({t:time,e:e.id,dead:!(e.hp>0),d:v-e.hp});return r;};
 const s=sound;sound=function(k,...a){F.sounds.push({t:time,k});return s.call(this,k,...a);};
 F.pool=room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss).slice(0,8).map(e=>e);});
const all={};
for(const [n,h] of LIST.split(',').entries()){if(n){FORM=h;HERO=BODY(h);await p.evaluate(async h=>{try{await ensureImages(heroPaths(h));}catch(_){}player.hero=h;refreshIcons?.();},HERO);
 for(let k=0;k<60;k++){const s=await p.evaluate(h=>{__F.step(2);draw();const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.hero===h&&i.shown;},HERO);if(s&&k>6)break;await p.waitForTimeout(250);}}
 await p.evaluate(f=>{const E=window.__STORYWORLD_EGO_SOVEREIGN_R1046__,P=window.__STORYWORLD_PERSONA_HERO_R1113__;if(f==='ego')E.unlock('silent');if(f==='persona')P.unlock('silent');E.setForm(f==='ego');P.setForm(f==='persona');},FORM);

}
await p.evaluate(on=>{window.__STORYWORLD_STRIKE_FOCUS_R3790__?.set(on);let s=12345;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647;};const F=window.__F;effects.length=0;player.x=F.at[0];player.y=F.at[1];player.direction='right';F.L=F.pool.slice();
 F.fresh=()=>{F.L.forEach((e,i)=>{if(!room.enemies.includes(e))room.enemies.push(e);if(!(e.hp>0)||e.deadRecorded||!e.__r3790){e.__r3790=1;e.deadRecorded=false;e.deadAt=undefined;e.maxHp=attackPower()*(4+i*3.5);e.hp=e.maxHp;}});};F.fresh();F.step(50);
 const C=window.__STORYWORLD_PHASE1__.controller.state.three.commands,rb=C.render;F.n=0;C.render=Object.assign(function(l,...a){F.n=l.length;return rb.call(this,l,...a);},rb);},E.ON!=='0');
for(let i=0;i<10;i++){await p.evaluate(()=>{__F.step(2);draw();});await p.waitForTimeout(80);}
const T=[];const N=+(E.FRAMES||110);for(let i=0;i<N;i++){const r=await p.evaluate(([i,pics])=>{const F=window.__F;F.hold=i>6;if(i===48||i===92)blink();F.free=true;F.step(2);const t=window.__now();draw();const c=document.getElementById('phase1-webgl');const g=document.getElementById('game').style,q=(g.translate||'').split(/\s+/).map(parseFloat),ms=+(window.__now()-t).toFixed(1);let pic=null;if(pics){draw();pic=window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement.toDataURL('image/jpeg',.9);}return [ms,F.n,q[0]||0,q[1]||0,+g.scale||1,pic];},[i,!E.NOPIC]);const pic=r.pop();T.push(r);if(pic)fs.writeFileSync(path.join(OUTDIR,'m-'+String(i).padStart(3,'0')+'.jpg'),Buffer.from(pic.split(',')[1],'base64'));}/* 화면 반동(translate)은 time.json 에 적고 clip.py 가 그림을 그만큼 옮긴다 */
const ms=T.map(v=>v[0]).sort((a,b)=>a-b);lg(JSON.stringify({on:E.ON!=='0',msMid:ms[N>>1],msMean:+(ms.reduce((a,b)=>a+b)/N).toFixed(1),cmds:+(T.reduce((a,v)=>a+v[1],0)/N).toFixed(1),stat:await p.evaluate(()=>window.__STORYWORLD_STRIKE_FOCUS_R3790__?.inspect().stats)}));
fs.writeFileSync(path.join(OUTDIR,'time.json'),JSON.stringify(T));lg('끝',JSON.stringify(errs.slice(0,3)));await b.close();
