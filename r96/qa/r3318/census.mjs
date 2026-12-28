// R3318: 타이머·화면 감시·함수 겹침이 전투 중에 실제로 쓰는 시간을 파일별로 잰다(실제 시계, 헤드리스). SW_URL=…/m0/ SCN=dist06 SEC=20 OUT=파일.json node census.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const E=process.env,b=await chromium.launch({args:['--enable-precise-memory-info']}),p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await p.addInitScript(()=>{Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});
 const C=window.__cen={on:false,iv:{},mo:{},live:new Map(),raf:0},src=()=>{const l=(new Error().stack||'').split('\n').slice(3).find(s=>/https?:/.test(s))||'';const m=l.match(/\/([^/:?]*)(?:\?[^:]*)?:(\d+):(\d+)/);return m?(m[1]||'index.html')+':'+m[2]:'?';};
 const add=(T,k,ms,extra)=>{const r=T[k]||(T[k]={n:0,ms:0,max:0,...extra});r.n++;r.ms+=ms;if(ms>r.max)r.max=ms;};
 const si=window.setInterval,ci=window.clearInterval;
 window.setInterval=function(f,ms,...a){if(typeof f!=='function')return si(f,ms,...a);const k=src(),id=si(function(...x){if(!C.on)return f.apply(this,x);const t=performance.now();try{return f.apply(this,x);}finally{add(C.iv,k,performance.now()-t,{every:ms});}},ms,...a);C.live.set(id,[k,ms]);return id;};
 window.clearInterval=id=>{C.live.delete(id);return ci(id);};
 const MO=window.MutationObserver;window.MutationObserver=class extends MO{constructor(f){const k=src();super(function(...x){if(!C.on)return f.apply(this,x);const t=performance.now();try{return f.apply(this,x);}finally{add(C.mo,k,performance.now()-t);}});}};});
const t0=Date.now();await p.goto(E.SW_URL);await p.locator('#campaignNew54').waitFor({timeout:120000});const load=Date.now()-t0;
await p.locator('#campaignNew54').click();await p.waitForTimeout(1200);await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:120000});
await p.evaluate(z=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);enterRegion(z,null,{layer:'STORY',restore:true});},E.SCN||'dist06');await p.waitForFunction(z=>!loading&&room?.id===z,E.SCN||'dist06',{timeout:120000});
await p.evaluate(()=>{setInterval(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!loading)closePanel(true);player.hp=maxHP();player.invincible=1e9;},400);guide=true;auto=true;});await p.waitForTimeout(6000);
const S=+(E.SEC||20);const r=await p.evaluate(async S=>{const C=__cen;C.on=true;let f=0,go=true;const loop=()=>{f++;if(go)requestAnimationFrame(loop);};loop();const t=performance.now(),g=time;await new Promise(r=>setTimeout(r,S*1000));go=false;C.on=false;const sec=(performance.now()-t)/1000;
 // 빈 껍데기 N 겹을 부르는 값
 const deep=n=>{let f=x=>x;for(let i=0;i<n;i++){const g=f;f=function(...a){return g.apply(this,a);};}return f;},bench=n=>{const f=deep(n);for(let i=0;i<2e4;i++)f(i);const t=performance.now();for(let i=0;i<2e4;i++)f(i);return (performance.now()-t)/2e4;};
 return {sec,frames:f,game:time-g,iv:C.iv,mo:C.mo,live:[...C.live.values()],shell:{tick163:bench(163),drawEnemy56:bench(56)},enemies:room.enemies.filter(e=>e.hp>0).length};},S);
await b.close();const sum=T=>Object.values(T).reduce((a,e)=>a+e.ms,0),top=(T,n)=>Object.entries(T).sort((a,b)=>b[1].ms-a[1].ms).slice(0,n).map(([k,v])=>`${(v.ms/r.sec).toFixed(2).padStart(8)}ms/초 ${(v.n/r.sec).toFixed(1).padStart(6)}회/초 최대${v.max.toFixed(1)} ${v.every??''} ${k}`).join('\n');
console.log('첫 화면까지',load,'ms | 초당 장면',(r.frames/r.sec).toFixed(1),'| 게임 시간',r.game.toFixed(1),'| 산 몹',r.enemies,'| 살아 있는 타이머',r.live.length,'초당 부름',(Object.values(r.iv).reduce((a,e)=>a+e.n,0)/r.sec).toFixed(0));
console.log('타이머 합',(sum(r.iv)/r.sec).toFixed(1),'ms/초\n'+top(r.iv,25));console.log('화면 감시 합',(sum(r.mo)/r.sec).toFixed(1),'ms/초\n'+top(r.mo,12));console.log('빈 껍데기(ms/번)',JSON.stringify(r.shell),'오류',errs.slice(0,3));if(E.OUT)fs.writeFileSync(E.OUT,JSON.stringify({load,...r}));
