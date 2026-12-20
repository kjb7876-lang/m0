// R1502 브라우저 검사(헤드리스 소프트웨어 렌더링 — 실기기·GPU 아님). 정적 서버에 빌드를 올리고 SW_URL(기본 http://127.0.0.1:4410/m0/).
//  A 첫 화면에서 기다리면 탑 명단 지역 재기가 쉬는 틈에 끝난다.
//  B 무한생존 시작 뒤 25초(실제) 동안 가장 긴 태스크 < LT_MAX(기본 2500ms; main a6160959 은 7358ms) · 억지로 잰 지역 0 · 페이지 오류 0.
//  C 무한생존 본진에서 탑 1층 입장 → 들어감, 명단 비지 않음, 입장 중 가장 긴 태스크 기록.
//  D 스토리로 바로 시작하면 스토리 방에서는 지역 재기가 늘지 않는다.
import {createRequire} from 'node:module';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',LT_MAX=+(E.LT_MAX||2500);
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('ok  ',m);}else{fail++;console.log('FAIL',m);}};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
async function page(){const ctx=await b.newContext({viewport:{width:960,height:540}});
 await ctx.addInitScript(()=>{window.__lt=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push([e.startTime,e.duration]);}).observe({type:'longtask',buffered:true});}catch(_){}});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});return {p,ctx,errs};}
const R=p=>p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.inspect().roster||null);
const maxLT=(p,from)=>p.evaluate(f=>window.__lt.filter(x=>x[0]>=f).reduce((a,x)=>Math.max(a,x[1]),0),from);
{// A·B·C
 const {p,errs}=await page();const t0=Date.now();
 await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.inspect().roster?.ready===true,null,{timeout:180000}).catch(()=>{});
 const r=await R(p);ok(r&&r.ready&&r.rows===r.total&&r.total>=40,'A 첫 화면에서 명단 지역 재기 끝 '+JSON.stringify(r)+' '+(Date.now()-t0)+'ms');
 const f=await p.evaluate(()=>performance.now());
 await p.evaluate(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});
 const g=await p.evaluate(()=>performance.now());await p.waitForTimeout(25000);
 const lt=await maxLT(p,g);ok(lt<LT_MAX,'B 무한생존 시작 뒤 25초 가장 긴 태스크 '+Math.round(lt)+'ms < '+LT_MAX);
 const r2=await R(p);ok(r2&&r2.syncRows===0,'B 억지로 잰 지역 0 ('+(r2&&r2.syncRows)+')');
 ok(await p.evaluate(()=>!!(room&&room.survivalR600)),'B 무한생존 방');
 const h=await p.evaluate(()=>performance.now());const s=Date.now();
 const inn=await p.evaluate(async()=>{try{return await window.__STORYWORLD_TOWER_R1431__.enter({floor:1});}catch(e){return String(e);}});
 await p.waitForFunction(()=>!loading,null,{timeout:150000}).catch(()=>{});
 const st=await p.evaluate(()=>({tower:!!(room&&room.towerR1431),list:window.__STORYWORLD_TOWER_R1431__.inspect().roster?.list??-1}));
 ok(inn===true&&st.tower&&st.list>0,'C 탑 1층 입장 '+JSON.stringify({inn,...st})+' '+(Date.now()-s)+'ms, 가장 긴 태스크 '+Math.round(await maxLT(p,h))+'ms');
 ok(errs.length===0,'A~C 페이지 오류 0 '+JSON.stringify(errs.slice(0,2)));}
{// D
 const {p,errs}=await page();
 await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 await p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
 const a=await R(p);await p.waitForTimeout(10000);const c=await R(p);
 ok(!(await p.evaluate(()=>room&&room.survivalR600))&&c.rows===a.rows,'D 스토리 방에서는 지역 재기 안 늘어남 '+a.rows+'→'+c.rows);
 ok(errs.length===0,'D 페이지 오류 0');}
await b.close();console.log(fail?'RESULT FAIL':'RESULT PASS',pass,'passed',fail,'failed');process.exitCode=fail?1:0;
