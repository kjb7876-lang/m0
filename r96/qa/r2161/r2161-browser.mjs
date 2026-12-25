// R2161·R2162 브라우저 검사(헤드리스): 저장소가 막힌 브라우저에서 게임이 켜지고 싸울 수 있는지, 꽉 찬 저장소에서 자동 저장 실패를 알리는지.
//  SW_URL(기본 http://127.0.0.1:4410/m0/), OUT(그림 폴더)
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'/tmp/r2161/';fs.mkdirSync(OUT,{recursive:true});
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,300):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
for(const mode of ['막힘','꽉 참']){const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 if(mode==='막힘')await p.addInitScript(()=>{for(const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{configurable:true,get(){throw new DOMException('Access is denied for this document.','SecurityError');}});});
 await p.goto(URL);const up=await p.locator('#campaignNew54').click({timeout:90000}).then(()=>true,()=>false);ok(mode+': 첫 화면이 뜨고 새 게임을 누를 수 있다',up,up?undefined:await p.evaluate(()=>document.querySelector('#panel')?.innerText.slice(0,80)));if(!up){await p.screenshot({path:OUT+'blocked.png'});continue;}
 await p.locator('#slotConfirmR73').click({timeout:20000}).catch(()=>{});await p.waitForFunction(()=>started&&!loading,null,{timeout:120000});
 await p.evaluate(()=>{window.__T=[];const el=document.querySelector('#toast');new MutationObserver(()=>el.textContent&&__T.push(el.textContent)).observe(el,{childList:true,characterData:true,subtree:true});for(let i=0;i<300&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await p.waitForTimeout(8000);
 if(mode==='꽉 참')await p.evaluate(()=>{let n=0;for(let s=1<<20;s>=1;s>>=1)try{for(;;)localStorage.setItem('fill'+n++,'x'.repeat(s));}catch(_){}});
 const r=await p.evaluate(async()=>{const t=time,w=performance.now();player.kills=(player.kills||0)+99999;const a=saveGame(false);while(time-t<2&&performance.now()-w<30000){if(modal)closePanel(true);await new Promise(q=>setTimeout(q,50));}return{saved:a,moved:time-t>=2,T:__T};});
 ok(mode+': 게임이 흐른다',r.moved);if(mode==='막힘'){ok('막힘: 이 창 안에서는 저장된다',r.saved===true);ok('막힘: 닫으면 사라진다고 알린다',r.T.some(s=>/사라집니다/.test(s)),r.T);}
 else{ok('꽉 참: 저장 실패로 답한다',r.saved===false);ok('꽉 참: 자동 저장이 안 된다고 알린다',r.T.some(s=>/자동 저장이 되지 않습니다/.test(s)),r.T);}
 await p.screenshot({path:OUT+(mode==='막힘'?'denied':'full')+'.png'});ok(mode+': 오류 0',!errs.length,errs.slice(0,3));await p.close();}
await b.close();console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0);
