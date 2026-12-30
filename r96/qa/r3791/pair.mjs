// R3791(pair.mjs 바탕) 파편 전후 견주기: 몹 여덟을 제자리에 세우고 같은 박자로 치며, 한 화면 안에서 끔·켬을 ROUNDS 번 번갈아 돌려 그리기 시간·명령 수를 견주고, 마지막 한 번씩은 그림으로 남긴다.
//  node pair.mjs <영웅> <출력 폴더>  → m-000.jpg … 와 time.json(그리기 시간·명령 수). 환경값은 cover.mjs 와 같음. 헤드리스 소프트웨어 렌더링이다.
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

await p.evaluate(()=>{const F=window.__F,C=window.__STORYWORLD_PHASE1__.controller.state.three.commands,rb=C.render;F.n=0;C.render=Object.assign(function(l,...a){const r=rb.call(this,l,...a);F.n=l.length;F.sh=0;F.area=0;for(const c of l)if(/^r1561:impact|^r3791/.test(String(c.owner?.id||''))){F.sh++;const P=c.points;if(P?.length===4)F.area+=Math.abs((P[1][0]-P[0][0])*(P[2][1]-P[0][1])-(P[1][1]-P[0][1])*(P[2][0]-P[0][0]))*(c.style?.globalAlpha??1);}return r;},rb);
 F.begin=on=>{window.__STORYWORLD_SHARD_ART_R3791__?.set(on);effects.length=0;projectiles.length=0;player.x=F.at[0];player.y=F.at[1];player.direction='right';F.hold=false;F.L=F.pool.slice(0,F.mobs||8);F.free=false;F.L.forEach(e=>{if(!room.enemies.includes(e))room.enemies.push(e);e.deadRecorded=false;e.deadAt=undefined;e.hp=e.maxHp=1e8;});F.step(80);target=F.L[0].id;player.attackCD=0;};
 /* 한 장: 8·46·84 장에 여덟을 한꺼번에 치고, 30·68 장에 하나를 쓰러뜨리고, 56 장에 순간이동 */
 F.frame=i=>{F.free=true;if(i===8||i===46||i===84){player.skillAnim=.3;for(const e of F.L)if(e.hp>0)hitEnemy(e,attackPower()*(i===46?3:1),{friendly:true});}if(i===30||i===68){const e=F.L[i===30?0:1];e.hp=1;hitEnemy(e,attackPower(),{friendly:true});}if(i===56){player.blinkCD=0;blink();}const s0=window.__now();F.step(2);const t=window.__now();F.tk=t-s0;draw();const g=document.getElementById('game').style,q=(g.translate||'').split(/\s+/).map(parseFloat);return [+(window.__now()-t).toFixed(2),F.n,q[0]||0,q[1]||0,+g.scale||1,+F.tk.toFixed(2),F.sh,Math.round(F.area)];};});
/* MAT=glass 처럼 주면 그 재질의 몹을 앞에 세운다 */if(E.MAT)await p.evaluate(m=>{const A=window.__STORYWORLD_SHARD_ART_R3791__,r=e=>A.matter(e)===m?0:1;__F.pool=room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss).sort((a,b)=>r(a)-r(b)).slice(0,8);console.log(__F.pool.slice(0,2).map(e=>e.name));},E.MAT);
if(E.MOBS)await p.evaluate(n=>{__F.mobs=n;},+E.MOBS);
const N=+(E.FRAMES||100),STEP_=+(E.PICEVERY||1),R=+(E.ROUNDS||3),all_=[[],[]];
for(let r=0;r<=R;r++)for(const on of E.SIDE?[+E.SIDE]:r%2?[1,0]:[0,1]){await p.evaluate(on=>__F.begin(!!on),on);const last=r===R&&!E.NOPIC,dir=path.join(OUTDIR,HERO+'-'+on);if(last)fs.mkdirSync(dir,{recursive:true});const T=[];
 if(!last)T.push(...await p.evaluate(n=>{const L=[];for(let i=0;i<n;i++)L.push(__F.frame(i));return L;},N));
 else for(let i=0;i<N;i++){const v=await p.evaluate(i=>{const v=__F.frame(i);draw();v.push(window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement.toDataURL('image/jpeg',.9));return v;},i);fs.writeFileSync(path.join(dir,'m-'+String(i).padStart(3,'0')+'.jpg'),Buffer.from(v.pop().split(',')[1],'base64'));T.push(v);}
 if(last)fs.writeFileSync(path.join(dir,'time.json'),JSON.stringify(T));else if(r){const med=k=>+T.map(v=>v[k]).sort((a,b)=>a-b)[N>>1].toFixed(2),avg=k=>+(T.reduce((a,v)=>a+v[k],0)/N).toFixed(2);all_[on].push([med(0),avg(0),med(5),avg(5),avg(1),avg(6),avg(7)]);}/* 첫 바퀴는 그림 받는 연습 */lg('바퀴',r,on);await p.waitForTimeout(100);}
lg('끔 [그리기 중앙,평균, 계산 중앙,평균, 명령, 남은 파편, 파편 넓이]',JSON.stringify(all_[0]),'켬',JSON.stringify(all_[1]));lg('끝',JSON.stringify(errs.slice(0,3)));await b.close();
