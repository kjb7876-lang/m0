// R1813 촬영: 무한의 탑 완전 3D 를 한 걸음씩(1/60초) 돌리며 영웅 기술을 찍는다(헤드리스 소프트웨어 렌더링 — 실제 GPU·자연 플레이 아님).
//  PORT=9480 node tower-film.mjs      게임을 한 번만 켜 두고 POST {out,scene,every,reload:[덧씌우기.js]} 를 받을 때마다 찍는다
//  node tower-film.mjs <출력> <장면.json> [몇 걸음마다]   한 번만 찍기
//  장면: {T:초, ev:[[초,'r'],[초,'+a'](누르고 있기),[초,'-a'](떼기)], hero:[x,z], boss:[x,z], look:[yaw,pitch,dist], shots:[초…], track:true}
//  정적 서버 4410 의 /m0/ 필요(SW_URL). LIVE=1 이면 덧씌우기 .js·index.html·assets/r1812·r1600 을 저장소 원본에서 바로 읽고, OVER=<폴더> 를 먼저 본다. SIZE=1280,720 HERO=slayer FLOOR=9
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.join(HERE,'..','..'),E=process.env;
const BASE=E.SW_URL||'http://127.0.0.1:4410/m0/',[W,H]=(E.SIZE||'1280,720').split(',').map(Number),HERO=E.HERO||'slayer',FLOOR=+(E.FLOOR||9),A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
let [,,OUT,SC,EV='2']=process.argv;const t0=Date.now(),lg=(...m)=>console.log(((Date.now()-t0)/1000).toFixed(1),...m);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
const cx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:+(E.DPR||1),...(E.TOUCH?{hasTouch:true,isMobile:true}:{})});
await cx.addInitScript(o=>{for(const [k,v] of Object.entries({'storyworld.r183.scene3d':'{"on":false}','storyworld.r1275.unlock':'0','storyworld.r790.npc':'{"on":false}',...o}))localStorage.setItem(k,v);},JSON.parse(E.INIT||'{}'));
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e?.stack||e).slice(0,300)));
const find=u=>[path.join(E.OVER||'/nonexistent',path.basename(u)),path.join(ROOT,'client-source',path.basename(u)),path.join(ROOT,'runtime-text',u||'index.html')].find((f,i)=>(i!==1||!u.includes('/'))&&fs.existsSync(f)&&fs.statSync(f).isFile());
if(E.LIVE)await p.route(u=>/\.js$|\/m0\/$|index\.html$|\/assets\/r1812\/|\/assets\/r1813\/|\/assets\/r1600\//.test(u.pathname),r=>{const u=new URL(r.request().url()).pathname.replace(/^\/m0\//,''),c=find(u);if(!c)return r.continue();const t=/\.js$/.test(c)?'text/javascript; charset=utf-8':/html$/.test(c)?'text/html; charset=utf-8':/webp$/.test(c)?'image/webp':'application/octet-stream';return r.fulfill({contentType:t,body:fs.readFileSync(c)});});
await p.goto(BASE+'?tower3d87=1',{timeout:240000});await p.locator('#campaignNew54').click({timeout:240000,force:true});await p.locator('#slotConfirmR73').click({timeout:30000,force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();lg('booted');
await p.evaluate(h=>{player.hero=h;},HERO);
for(let i=0;i<30;i++){try{await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),FLOOR);break;}catch(e){await p.waitForTimeout(1000);}}
await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:240000});lg('tower',JSON.stringify(await p.evaluate(A+'.state()')).slice(0,300));
// 시계를 손에 쥔다: 이때부터 게임 시간은 step 이 준 만큼만 흐른다
await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_FULL3D_R1487__;window.requestAnimationFrame=()=>0;let clk=performance.now();const d0=Date.now(),c0=clk;performance.now=()=>clk;Date.now=()=>d0+clk-c0;
 const gl=window.__STORYWORLD_PHASE1__.controller.state.three.renderer,rr=gl.render.bind(gl);let mute=false;gl.render=function(...a){if(mute)return;return rr(...a);};
 window.__TF={step(n,quiet){for(let i=0;i<n;i++){clk+=1000/60;mute=!!quiet&&i<n;draw();}mute=false;},shot(){draw();return gl.domElement.toDataURL('image/jpeg',.9);},gl,T};});
async function shoot(){const S=JSON.parse(fs.readFileSync(SC,'utf8'));fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
 await p.evaluate(S=>{const q=__TF.T.qa;q.heroInvuln(true);q.freezeBoss(S.freeze!==false);q.bossHp(1);__TF.step(Math.round((S.rest||2.2)*60),true);const h=S.hero||[0,2.5],b=S.boss||[0,-2.2],l=S.look||[0,-.28,4.2];q.heroAt(h[0],h[1]);q.bossAt(b[0],b[1]);const L=q.look(l[0],l[1]);__TF.step(S.settle||40,true);},S);
 const dt=+EV,N=Math.round(S.T*60),ev=(S.ev||[]).slice().sort((x,y)=>x[0]-y[0]),want=S.shots?new Set(S.shots.map(t=>Math.round(t*60/dt)*dt)):null,log=[];let i=0,n=0;const z=await p.evaluate('__TF.T.state().t');
 for(let f=0;f<=N;f+=dt){while(i<ev.length&&ev[i][0]*60<=f+1e-6){const k=ev[i][1];if(Array.isArray(k))await p.evaluate(s=>(0,eval)(s),k[1]);else if(/^[+-]./.test(k))await p.keyboard[k[0]==='+'?'down':'up'](k.slice(1));else await p.keyboard.press(k);i++;}
  const take=!want||want.has(f);const d=await p.evaluate(([dt,take])=>{__TF.step(dt,true);const s=__TF.T.state();return [take?__TF.shot():null,s.t,s.boss.hp,s.fx,s.hero.x,s.hero.z];},[dt,take]);
  log.push([+(d[1]-z).toFixed(3),d[2],d[3],d[4],d[5]]);if(d[0]){fs.writeFileSync(path.join(OUT,String(Math.round(f/60*1000)).padStart(5,'0')+'.jpg'),Buffer.from(d[0].split(',')[1],'base64'));n++;}}
 const info=await p.evaluate(()=>({i:__TF.T.inspect(),hero:window.__STORYWORLD_HERO_TOWER_R1600__?.inspect?.(),r1813:window.__STORYWORLD_TOWER_SLAYER_R1813__?.inspect?.()}));fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify({log,errs,...info}));
 const hits=[];for(let k=1;k<log.length;k++)if(log[k][1]<log[k-1][1]-1e-9)hits.push([log[k][0],+(log[k-1][1]-log[k][1]).toFixed(4)]);lg('done',n,'hits',JSON.stringify(hits),'tower errors',info.i.stats.errors,info.i.lastError||'','page errors',JSON.stringify(errs.slice(0,3)),'r1813',JSON.stringify(info.r1813||null).slice(0,600));}
if(E.PORT){const {createServer}=await import('node:http');lg('ready');createServer((q,r)=>{let d='';q.on('data',c=>d+=c).on('end',async()=>{const say=console.log,out=[];console.log=(...m)=>out.push(m.join(' '));try{const j=JSON.parse(d||'{}');for(const f of j.reload||[])await p.evaluate(s=>(0,eval)(s),fs.readFileSync(path.join(ROOT,'client-source',f),'utf8'));if(j.eval)out.push(JSON.stringify(await p.evaluate(s=>(0,eval)(s),j.eval)));OUT=j.out;SC=j.scene;EV=String(j.every||2);if(SC)await shoot();}catch(e){out.push(String(e?.stack||e).slice(0,900));}console.log=say;r.end(out.join('\n')+'\n');});}).listen(+E.PORT);}
else{await shoot();await b.close();}
