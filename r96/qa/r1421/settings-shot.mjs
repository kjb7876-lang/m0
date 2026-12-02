// R1421 설정 창 화면(헤드리스 소프트웨어 렌더 — 그래픽·실기기 검증 아님) + 실제 엔진에서 선입력·번쩍임 세기 확인.
//  SW_URL=http://127.0.0.1:4396/m0/ OUT=dir node r96/qa/r1421/settings-shot.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';
const req=createRequire(import.meta.url);let chromium;for(const p of ['playwright','/opt/node22/lib/node_modules/playwright']){try{({chromium}=req(p));break;}catch(_){}}
const URL=process.env.SW_URL||'http://127.0.0.1:4396/m0/',OUT=process.env.OUT||'out/r1421';fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch();const out={};
for(const [tag,vp] of [['pc',{width:1280,height:720}],['phone',{width:844,height:390}]]){
 const ctx=await b.newContext({viewport:vp,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await p.evaluate(()=>showSettings());await p.waitForSelector('#feelR1421',{timeout:20000,state:'attached'});out[tag+'Vis']=await p.evaluate(()=>{const v=id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();let a=e,chain=[];while(a&&a!==document.body){const cs=getComputedStyle(a);if(cs.display==='none'||cs.visibility==='hidden')chain.push(a.id||a.className||a.tagName);a=a.parentElement;}return {w:r.width,h:r.height,hiddenBy:chain};};return {feel:v('feelR1421'),access:v('accessR420')};});
 await p.waitForTimeout(400);// 세부설정 접힘 안에 있으면 펼치고 그 자리로 굴림
 out[tag+'Fold']=await p.evaluate(()=>{const e=document.getElementById('feelR1421');const d=e.closest('details');const was=d?d.open:null;if(d)d.open=true;e.scrollIntoView({block:'center'});return {inDetails:!!d,wasOpen:was,text:e.innerText.slice(0,80)};});await p.waitForTimeout(300);
 await p.screenshot({path:`${OUT}/settings-${tag}.png`});
 if(tag==='pc'){
  out.section=await p.evaluate(()=>{const s=document.getElementById('feelR1421'),a=document.getElementById('accessR420');return {afterBrightness:!!a&&a.nextElementSibling===s,order:[...s.parentElement.children].map(x=>x.id||x.className).slice(0,12),rows:s.querySelectorAll('input').length,text:s.innerText.slice(0,200)};});
  await p.evaluate(()=>closePanel(true));
  // 실제 엔진: 번쩍임 0% 면 그리는 동안 flash 0, 끝나면 원래 값
  out.flash=await p.evaluate(()=>{const F=window.__STORYWORLD_FEEL_R1421__,P=window.StoryPhase1.DrawCommands.prototype,bp=P.push;let rec=null;const o={};
   P.push=function(kind,data,...a){try{if(rec&&/d1dfe6/i.test(String(this.fillStyle||'')))rec.push(+this.globalAlpha.toFixed(4));}catch(_){}return bp.call(this,kind,data,...a);};
   try{for(const v of [100,50,0]){F.set({flash:v});flash=.12;rec=[];draw();o['flash'+v]={fullScreenFillAlpha:rec,flashAfterDraw:flash};rec=null;}}finally{P.push=bp;F.set({flash:100});}return o;});
  // 실제 엔진: Q 를 대기 .1초 남기고 키로 누름 → 대기 끝나는 때 한 번
  out.buffer=await p.evaluate(async()=>{const F=window.__STORYWORLD_FEEL_R1421__;const waitG=s=>new Promise(r=>{const t0=time;const f=()=>(time>t0+s)?r():setTimeout(f,30);f();});const o={};
   const key=k=>{window.dispatchEvent(new KeyboardEvent('keydown',{key:k,code:'Key'+k.toUpperCase(),bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{key:k,code:'Key'+k.toUpperCase(),bubbles:true}));};
   {const e=(room.enemies||[]).filter(v=>v.hp>0).slice(0,3);e.forEach((v,i)=>{v.x=player.x+1.2+i*.3;v.y=player.y+.2;v.hp=1e6;v.maxHp=1e6;});player.invincible=1e9;o.enemiesNear=e.length;}
   {await waitG(.2);player.specialCD=0;const s0=player.specialCD;key('q');o.qReadyBaseline={cdAfter:+player.specialCD.toFixed(2)};}
   {await waitG(.2);const W=window.__STORYWORLD_WER__,c0=W.inspect().casts.length,k=player.hero+':w';player.storyWER.ready[k]=0;key('w');await waitG(.1);o.wReadyBaseline={castsDelta:W.inspect().casts.length-c0};}
   {await waitG(.3);const W=window.__STORYWORLD_WER__,k=player.hero+':w';player.storyWER.ready[k]=time-.01;const c0=W.inspect().casts.length;let r;try{r=W.cast('w');}catch(e){r='err '+e;}o.apiCastReady={ret:r,castsDelta:W.inspect().casts.length-c0,readyAfter:+(player.storyWER.ready[k]-time).toFixed(2),hero:player.hero,modal:!!modal};}
   for(const [k,cdKey] of [['q','specialCD'],['s','blinkCD']]){await waitG(.2);player[cdKey]=.1;const f0=F.inspect().stats.fired;key(k);const pend=F.inspect().pending;await waitG(.5);
    o[k]={pendingAfterPress:pend&&pend.kind,firedDelta:F.inspect().stats.fired-f0,cdNow:+player[cdKey].toFixed(2)};}
   {await waitG(.2);const W=window.__STORYWORLD_WER__,c0=W.inspect().casts.length,k=player.hero+':w';player.storyWER=player.storyWER||{ready:{},buffs:{}};player.storyWER.ready[k]=time+.1;key('w');const pend=F.inspect().pending;await waitG(.5);
    o.w={pendingAfterPress:pend&&pend.kind+':'+pend.slot,castsDelta:W.inspect().casts.length-c0};}
   {await waitG(.2);player.specialCD=.4;const f0=F.inspect().stats.fired,b0=F.inspect().stats.buffered;key('q');await waitG(.7);o.qTooEarly={bufferedDelta:F.inspect().stats.buffered-b0,firedDelta:F.inspect().stats.fired-f0};}
   o.stats=F.inspect().stats;return o;});
 }
 out[tag+'Errors']=errs;await ctx.close();}
fs.writeFileSync(`${OUT}/settings-shot.json`,JSON.stringify(out,null,1));console.log(JSON.stringify(out));await b.close();
