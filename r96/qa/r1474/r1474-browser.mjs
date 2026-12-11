// R1474 브라우저 검사(헤드리스 크로미움, 소프트웨어 GPU — 그래픽 품질 검증 아님):
//  480×270 화면(게임이 초당 6~10장으로 돌아 실제로 돌아다님)에서 ep1a08·ep1b03·dist00 을 각 12초 자동 전투로 돌며
//  ① 오버레이가 감싸졌고 오류 0, ② WebGL 오류(콘솔 'WebGL:' 경고) 0, ③ 작은 사본을 쓴 그림마다
//  '원본을 화면 크기로 줄인 것'과 '사본을 같은 화면 크기로 줄인 것'의 평균 화소 차(0~255)를 잰다 — 화면에서 거의 같은지 보는 근사.
//  통과 기준: 오류 0, WebGL 오류 0, 사본이 1장 이상, 평균 화소 차 최대 ≤ 6.
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);let chromium;for(const p of ['playwright','/opt/node22/lib/node_modules/playwright']){try{({chromium}=req(p));break;}catch(_){}}
const URL=process.env.SW_URL||'http://127.0.0.1:4396/site/';const ZONES=(process.env.ZONES||'ep1a08,ep1b03,dist00').split(',');
const b=await chromium.launch({headless:true});const ctx=await b.newContext({viewport:{width:480,height:270},deviceScaleFactor:1});
await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));});
const p=await ctx.newPage();const glWarn=[];p.on('console',m=>{const t=m.text();if(/WebGL:|GL_INVALID|INVALID_OPERATION|INVALID_VALUE/.test(t))glWarn.push(t.slice(0,200));});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
for(const z of ZONES){
 await p.evaluate(async z=>{await window.__STORYWORLD_CHEAT777__.go(z,'STORY');},z).catch(()=>{});
 await p.evaluate(async()=>{const P=window.__STORYWORLD_PROGRESSION_R71__;if(P?.difficultyState?.().open){P.selectDifficulty('normal');await P.confirmDifficulty();}}).catch(()=>{});
 await p.waitForFunction(()=>!loading,null,{timeout:240000});await skip();
 await p.evaluate(()=>{try{player.invincible=1e9;auto=true;guide=true;}catch(_){}});await p.waitForTimeout(12000);await skip();
}
const res=await p.evaluate(async()=>{const api=window.__STORYWORLD_TEXTURE_DENSITY_R1474__;const ins=api?.inspect?.();if(!ins)return {missing:true};
 const imgs=[];try{for(const r of imageCache.values())if(r.ready&&r.image)imgs.push(r.image);}catch(_){}
 const diffs=[];
 for(const d of ins.recent){const im=imgs.find(x=>String(x.src||'').endsWith(d.src));if(!im)continue;
  const W=Math.max(1,Math.round(d.w/d.ratio)),H=Math.max(1,Math.round(d.h/d.ratio));
  const small=document.createElement('canvas');small.width=d.w/d.f;small.height=d.h/d.f;const sg=small.getContext('2d');sg.imageSmoothingQuality='high';sg.drawImage(im,0,0,small.width,small.height);
  const shot=src=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(src,0,0,W,H);return g.getImageData(0,0,W,H).data;};
  const a=shot(im),c=shot(small);let s=0;for(let i=0;i<a.length;i++)s+=Math.abs(a[i]-c[i]);diffs.push({src:d.src,f:d.f,ratio:d.ratio,screen:W+'x'+H,meanAbs:+(s/a.length).toFixed(2)});}
 return {ins,diffs};});
{const g={};for(const x of res.ins?.seen||[])g[x.why]=(g[x.why]||0)+1;console.log('R1474 seen',JSON.stringify(g));for(const x of (res.ins?.seen||[]).filter(x=>x.why!=='small'))console.log('  seen',x.why,x.cls,x.w+'x'+x.h,'ratio',x.ratio,'f',x.f,x.src);}
console.log(JSON.stringify({r1474:res,glWarn:glWarn.slice(0,10),pageErrors:errs.slice(0,5)}));
const s=res.ins?.stats||{};const worst=Math.max(0,...(res.diffs||[]).map(d=>d.meanAbs));
const fails=[];if(res.missing)fails.push('overlay missing');if(!res.ins?.wrapped)fails.push('not wrapped');if(s.errors)fails.push('overlay errors '+s.errors+' '+res.ins.lastError);
if(glWarn.length)fails.push('WebGL warnings '+glWarn.length);if(!(s.copies>0))fails.push('no copies made');if(worst>6)fails.push('mean pixel diff '+worst);
console.log('R1474 browser',fails.length?'FAIL '+fails.join('; '):'ok',JSON.stringify({copies:s.copies,savedMpx:s.savedMpx,copyMs:s.copyMs,upgrades:s.upgrades,keptUploaded:s.keptUploaded,worstMeanAbs:worst,checked:(res.diffs||[]).length}));
await b.close();if(fails.length)process.exit(1);
