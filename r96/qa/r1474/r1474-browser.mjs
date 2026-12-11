// R1474 브라우저 검사(헤드리스 크로미움, 소프트웨어 GPU — 그래픽 품질 검증 아님):
//  480×270 화면(게임이 초당 6~10장으로 돌아 실제로 돌아다님)에서 ep1a08·ep1b03·dist00 을 각 12초 자동 전투로 돌며
//  ① 오버레이가 감싸졌고 오류 0, ② WebGL 오류(콘솔 'WebGL:' 경고) 0, ③ 작은 사본을 쓴 그림마다
//  '원본을 화면 크기로 줄인 것'과 '사본을 같은 화면 크기로 줄인 것'의 평균 화소 차(0~255)를 잰다 — 화면에서 거의 같은지 보는 근사.
//  통과 기준: 오류 0, WebGL 오류 0, 사본이 1장 이상, 평균 화소 차 최대 ≤ 6.
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);let chromium;for(const p of ['playwright','/opt/node22/lib/node_modules/playwright']){try{({chromium}=req(p));break;}catch(_){}}
const URL=process.env.SW_URL||'http://127.0.0.1:4396/site/';const ZONES=(process.env.ZONES||'ep1a08,ep1b03,dist00').split(',');
const MOBILE=process.env.MOBILE==='1';const TAGN=MOBILE?'mobile':'pc';
const b=await chromium.launch({headless:true});const ctx=await b.newContext(MOBILE?{viewport:{width:480,height:270},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:480,height:270},deviceScaleFactor:1});
await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));localStorage.setItem('storyworld.r1474.qa','1');});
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
 const diffs=[];
 for(const d of api.qaPairs()){const im=d.orig,small=d.copy;const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
  const W=Math.max(1,Math.round(w/d.ratio)),H=Math.max(1,Math.round(h/d.ratio));
  const shot=src=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(src,0,0,W,H);return g.getImageData(0,0,W,H).data;};
  const a=shot(im),c=shot(small);let s=0;for(let i=0;i<a.length;i++)s+=Math.abs(a[i]-c[i]);diffs.push({src:String(im.src||im.constructor?.name).slice(-60),size:w+'x'+h,copy:small.width+'x'+small.height,ratio:+d.ratio.toFixed(2),screen:W+'x'+H,meanAbs:+(s/a.length).toFixed(2)});}
 const order=diffs.map((d,i)=>[d.meanAbs,i]).sort((x,y)=>y[0]-x[0]).slice(0,3).map(x=>x[1]);const pngs=[];const pairs=api.qaPairs();
 for(const i of order){const d=diffs[i],pr=pairs[i];const [W,H]=d.screen.split('x').map(Number);const S=Math.max(1,Math.min(3,Math.floor(300/Math.max(W,H))));
  const c=document.createElement('canvas');c.width=W*3*S+8;c.height=H*S;const g=c.getContext('2d');g.fillStyle='#202020';g.fillRect(0,0,c.width,c.height);
  const at=(src,x)=>{const t=document.createElement('canvas');t.width=W;t.height=H;const tg=t.getContext('2d',{willReadFrequently:true});tg.imageSmoothingQuality='high';tg.drawImage(src,0,0,W,H);g.imageSmoothingEnabled=false;g.drawImage(t,x,0,W*S,H*S);return tg.getImageData(0,0,W,H);};
  const A=at(pr.orig,0),B=at(pr.copy,W*S+4);const D=new ImageData(W,H);for(let k=0;k<A.data.length;k+=4){const v=Math.min(255,8*Math.max(Math.abs(A.data[k]-B.data[k]),Math.abs(A.data[k+1]-B.data[k+1]),Math.abs(A.data[k+2]-B.data[k+2]),Math.abs(A.data[k+3]-B.data[k+3])));D.data[k]=v;D.data[k+1]=v;D.data[k+2]=v;D.data[k+3]=255;}
  const t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').putImageData(D,0,0);g.drawImage(t,2*(W*S+4),0,W*S,H*S);
  pngs.push({name:'pair'+i+'-'+d.size+'-r'+d.ratio,b64:c.toDataURL('image/png').split(',')[1]});}
 return {ins,diffs,pngs};});
{const g={};for(const x of res.ins?.seen||[])g[x.why]=(g[x.why]||0)+1;console.log('R1474 seen',JSON.stringify(g),'why',JSON.stringify(res.ins?.why));for(const d of res.diffs||[])console.log('  diff',JSON.stringify(d));for(const x of (res.ins?.seen||[]).filter(x=>x.why!=='small'))console.log('  seen',x.why,x.cls,x.w+'x'+x.h,'ratio',x.ratio,'f',x.f,x.src);}
for(const g of res.pngs||[])console.log('R1474 PNG '+TAGN+'-'+g.name+' '+g.b64);delete res.pngs;
try{const shot=await p.screenshot({type:'png'});console.log('R1474 PNG '+TAGN+'-screen '+shot.toString('base64'));}catch(e){console.log('shot err',String(e).slice(0,120));}
console.log(JSON.stringify({r1474:res,glWarn:glWarn.slice(0,10),pageErrors:errs.slice(0,5)}));
const s=res.ins?.stats||{};const worst=Math.max(0,...(res.diffs||[]).map(d=>d.meanAbs));
const fails=[];if(res.missing)fails.push('overlay missing');if(!res.ins?.wrapped)fails.push('not wrapped');if(s.errors)fails.push('overlay errors '+s.errors+' '+res.ins.lastError);
if(glWarn.length)fails.push('WebGL warnings '+glWarn.length);if(!(s.copies>0))fails.push('no copies made');if(worst>6)fails.push('mean pixel diff '+worst);
console.log('R1474 browser '+TAGN,fails.length?'FAIL '+fails.join('; '):'ok',JSON.stringify({copies:s.copies,savedMpx:s.savedMpx,copyMs:s.copyMs,upgrades:s.upgrades,keptUploaded:s.keptUploaded,worstMeanAbs:worst,checked:(res.diffs||[]).length}));
await b.close();if(fails.length)process.exit(1);
