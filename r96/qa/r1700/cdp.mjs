// R1700 재기용 브라우저 켜기(헤드리스). Playwright 의 page 는 개발자 도구의 Runtime 영역을 켠 상태라서 오류 스택 잡기(new Error().stack)가
//  실제 사용자보다 약 6배 비싸게 나온다(스택 300칸·한도 4: 13µs → 74µs, 2026-12-23 실측). 속도를 재는 동안에는 Runtime 을 켜지 않는 맨 CDP 로만 말을 건다.
import {spawn} from 'node:child_process';import {createRequire} from 'node:module';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
function shell(){// 화면 없는 크롬(headless shell)이 있으면 그것을, 없으면 Playwright 기본 크롬을
 const full=chromium.executablePath();const root=path.dirname(path.dirname(path.dirname(full)));
 for(const d of fs.existsSync(root)?fs.readdirSync(root):[])if(/^chromium_headless_shell-\d+$/.test(d))for(const s of fs.readdirSync(path.join(root,d))){const f=path.join(root,d,s,'chrome-headless-shell');if(fs.existsSync(f))return f;}
 return process.env.CHROME_PATH||full;}
export async function launch(args=[]){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'r1700-')),bin=shell();
 const ch=spawn(bin,['--headless','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--mute-audio','--hide-scrollbars','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--force-color-profile=srgb',
  '--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--disable-background-networking','--disable-component-update','--autoplay-policy=no-user-gesture-required',...args,'about:blank'],{stdio:['ignore','ignore','pipe']});
 const end=()=>{try{ch.kill('SIGKILL');}catch(_){}};process.once('exit',end);for(const g of ['SIGINT','SIGTERM','SIGHUP'])process.once(g,()=>{end();process.exit(1);});/* 재는 도중에 끊겨도 브라우저가 남아 CPU 를 먹지 않게 */
 const url=await new Promise((ok,no)=>{let b='';const t=setTimeout(()=>no(Error('크롬이 안 켜짐 '+b.slice(-300))),60000);ch.stderr.on('data',d=>{b+=d;const m=b.match(/DevTools listening on (ws:\S+)/);if(m){clearTimeout(t);ok(m[1]);}});ch.on('exit',c=>no(Error('크롬이 꺼짐 '+c+' '+b.slice(-300))));});
 const ws=new WebSocket(url);await new Promise((ok,no)=>{ws.addEventListener('open',ok);ws.addEventListener('error',no);});
 let n=0,gone=null;const wait=new Map(),subs=[];
 const drop=e=>{gone=gone||e;for(const w of wait.values())w[1](gone);wait.clear();};ws.addEventListener('close',()=>drop(Error('브라우저 연결이 끊김')));
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const w=wait.get(m.id);if(!w)return;wait.delete(m.id);m.error?w[1](Error(w[2]+' '+JSON.stringify(m.error))):w[0](m.result);}else for(const f of subs)f(m);});
 const send=(method,params={},sessionId)=>gone?Promise.reject(gone):new Promise((ok,no)=>{const id=++n;wait.set(id,[ok,no,method]);ws.send(JSON.stringify({id,method,params,sessionId}));});
 const close=async()=>{await Promise.race([send('Browser.close').catch(()=>{}),new Promise(k=>setTimeout(k,3000))]);await new Promise(k=>{if(ch.exitCode!=null)return k();const t=setTimeout(()=>{ch.kill('SIGKILL');k();},2000);ch.on('exit',()=>{clearTimeout(t);k();});});try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});}catch(_){}};
 async function page({width=1280,height=720,touch=false}={}){
  const {targetId}=await send('Target.createTarget',{url:'about:blank'}),{sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
  const S=(m,p)=>send(m,p,sessionId),on=(name,f)=>subs.push(m=>{if(m.sessionId===sessionId&&m.method===name)f(m.params);});
  await send('Target.setDiscoverTargets',{discover:true});subs.push(m=>{if(m.method==='Target.targetCrashed'&&m.params.targetId===targetId)drop(Error('화면이 죽음(CRASH)'));});
  await S('Page.enable');await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:touch});if(touch)await S('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  const init=(f,a)=>S('Page.addScriptToEvaluateOnNewDocument',{source:typeof f==='string'?f:'('+f+')('+JSON.stringify(a===undefined?null:a)+');'});
  const A=async(f,a)=>{const r=await S('Runtime.evaluate',{expression:'('+f+')('+(a===undefined?'':JSON.stringify(a))+')',awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error((r.exceptionDetails.exception?.description||r.exceptionDetails.exception?.value||r.exceptionDetails.text)+'');return r.result.value;};
  const goto=async(u,ms=240000)=>{const done=new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('페이지가 안 열림 '+u)),ms);on('Page.loadEventFired',()=>{clearTimeout(t);ok();});});const r=await S('Page.navigate',{url:u});if(r.errorText)throw Error(r.errorText+' '+u);await done;};
  // 파일 바꿔 끼우기: {이름 조각: 내용}
  const swap=async map=>{const ks=Object.keys(map);if(!ks.length)return;on('Fetch.requestPaused',e=>{const k=ks.find(x=>e.request.url.split('?')[0].endsWith(x));(k?S('Fetch.fulfillRequest',{requestId:e.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:/\.html$/.test(k)?'text/html; charset=utf-8':'text/javascript; charset=utf-8'}],body:Buffer.from(map[k]).toString('base64')}):S('Fetch.continueRequest',{requestId:e.requestId})).catch(()=>{});});await S('Fetch.enable',{patterns:ks.map(k=>({urlPattern:'*'+k+'*'}))});};
  const shot=async(file,quality=80)=>{const png=/\.png$/.test(file),r=await S('Page.captureScreenshot',png?{format:'png'}:{format:'jpeg',quality});fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,Buffer.from(r.data,'base64'));};
  return {send:S,on,init,A,goto,swap,shot};}
 return {send,close,page,bin};}
