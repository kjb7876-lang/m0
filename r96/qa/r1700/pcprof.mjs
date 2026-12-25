// 실제 PC 에서 싸움 한 장면의 계산이 어디에 쓰이는지 CPU 표본을 뜬다. 딸린 꾸러미 없이 Node 22 이상과 설치된 크롬만 있으면 된다.
//  쓰기: node pcprof.mjs <나올 폴더> [지역,지역]     환경: CHROME=크롬 경로, CFG=pc.js 설정 json 파일(없으면 지금 공개판), PCJS=pc.js 경로, BASE=재는 주소, GPU=0(그래픽 카드 깃발 빼기), VIEW=1920x950
//  TRACE=1 이면 표본 뒤에 되읽기 갈래(readwho.js)와 크롬 추적 기록 3초, 그림 읽는 길 비교를 더 뜬다.
//  새 임시 프로필로 띄우므로 사용자의 게임 저장과 열린 창을 건드리지 않는다. 끝나면 스스로 띄운 크롬만 닫고 프로필을 지운다.
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import zlib from 'node:zlib';import {fileURLToPath} from 'node:url';
const E=process.env,OUT=process.argv[2]||'.',ZONES=(process.argv[3]||'u204,dist00,dist06').split(','),wait=ms=>new Promise(k=>setTimeout(k,ms)),[W,H]=(E.VIEW||'1920x950').split('x').map(Number);fs.mkdirSync(OUT,{recursive:true});
const bin=[E.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',path.join(E.LOCALAPPDATA||'','Google/Chrome/Application/chrome.exe')].find(f=>f&&fs.existsSync(f));if(!bin)throw Error('크롬을 못 찾음: CHROME 에 경로를 적어 주세요');
const here=path.dirname(fileURLToPath(import.meta.url)),code=fs.readFileSync(E.PCJS||path.join(here,'pc.js'),'utf8'),cfg=E.CFG?JSON.parse(fs.readFileSync(E.CFG,'utf8')):{};if(E.BASE)cfg.base=E.BASE;const base=cfg.base||'https://kjb7876-lang.github.io/m0/';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'swprof-')),ch=spawn(bin,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--no-default-browser-check','--mute-audio','--window-size=1920,1040',...(E.GPU==='0'?['--no-sandbox','--enable-unsafe-swiftshader']:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']),'--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','pipe']});
const end=()=>{try{ch.kill();}catch(_){}};process.once('exit',end);process.once('SIGINT',()=>process.exit(1));
const url=await new Promise((ok,no)=>{let b='';const t=setTimeout(()=>no(Error('크롬이 안 켜짐 '+b.slice(-300))),60000);ch.stderr.on('data',d=>{b+=d;const m=b.match(/DevTools listening on (ws:\S+)/);if(m){clearTimeout(t);ok(m[1]);}});});
const ws=new WebSocket(url);await new Promise((ok,no)=>{ws.addEventListener('open',ok);ws.addEventListener('error',no);});let n=0;const pend=new Map();
let onTrace=null;
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method?.startsWith('Tracing.'))onTrace?.(m);const w=m.id&&pend.get(m.id);if(!w)return;pend.delete(m.id);m.error?w[1](Error(JSON.stringify(m.error))):w[0](m.result);});
const send=(method,params={},sessionId)=>new Promise((ok,no)=>{const id=++n;pend.set(id,[ok,no]);ws.send(JSON.stringify({id,method,params,sessionId}));});
const {targetId}=await send('Target.createTarget',{url:base+'hit-center-r259.js'}),{sessionId}=await send('Target.attachToTarget',{targetId,flatten:true}),S=(m,p)=>send(m,p,sessionId);
const run=async x=>{const r=await S('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
let bad=0;
try{await S('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});await wait(2500);await run('('+code.trim().replace(/;$/,'')+')('+JSON.stringify(cfg)+')');
 for(let i=0;i<600&&!(await run('window.__pc?.ready===1'));i++){if(i%15===14)console.log('준비 중',await run('JSON.stringify([document.readyState,document.scripts.length,__pc.log,__pc.errs.slice(0,2)])'));await wait(1000);}if(!(await run('window.__pc?.ready===1')))throw Error('게임이 준비되지 않음 '+await run('JSON.stringify(window.__pc?.errs)'));
 const more=E.TRACE==='1';if(more)await run(fs.readFileSync(path.join(here,'readwho.js'),'utf8'));
 /* 크롬 안쪽(그리기·그래픽 카드 과정)까지 보이는 기록. 받은 조각을 모아 압축해 쓴다 */
 const trace=async(f,go)=>{const ev=[];const over=new Promise(k=>{onTrace=m=>{if(m.method==='Tracing.dataCollected')for(const x of m.params.value)ev.push(x);else if(m.method==='Tracing.tracingComplete')k();};});
  await send('Tracing.start',{transferMode:'ReportEvents',traceConfig:{recordMode:'recordUntilFull',includedCategories:['toplevel','devtools.timeline','disabled-by-default-devtools.timeline','blink','cc','gpu','viz','v8.gc','disabled-by-default-gpu.service','__metadata']}});await go();await send('Tracing.end');await over;onTrace=null;const z=zlib.createGzip(),w=z.pipe(fs.createWriteStream(f));for(const x of ev)z.write(JSON.stringify(x)+'\n');z.end();await new Promise(k=>w.on('finish',k));return ev.length;};
 const gpu=await run("(()=>{const g=__STORYWORLD_PHASE1__.controller.state.three.renderer.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER);})()");console.log('그래픽 카드:',gpu);
 await S('Profiler.enable');await S('Profiler.setSamplingInterval',{interval:500});const all=[];
 for(const z of ZONES){await run(`__pc.zone('${z}',3000,'진입')`);await S('Profiler.start');const row=await run(`__pc.zone('${z}',10000,'표본')`);const {profile}=await S('Profiler.stop');fs.writeFileSync(path.join(OUT,z+'.cpuprofile.gz'),zlib.gzipSync(JSON.stringify(profile)));if(more){await run('__readwho.on=true');await run(`__pc.zone('${z}',6000,'되읽기')`);row.readBy=await run('(__readwho.on=false,__readwho.take())');console.log(z,'되읽기',JSON.stringify(row.readBy.slice(0,4)));if(z===ZONES[0])console.log('추적',await trace(path.join(OUT,z+'.trace.ndjson.gz'),()=>run(`__pc.zone('${z}',3000,'추적')`)));}
  all.push(row);console.log(z,JSON.stringify({fps:row.fps,cpuAvg:row.cpuAvg,cpuMax:row.cpuMax,read:row.read,up:row.up,gpu50:row.gpu50}));}
 // 표를 먼저 남기고 견주기는 그 뒤에 한다(견주기가 실패해도 표는 남게)
 const errs=await run('__pc.errs'),save=bench=>fs.writeFileSync(path.join(OUT,'rows.json'),JSON.stringify({gpu,cfg,bench,rows:all,errs}));save();
 if(more)try{const bench=await run('__readwho.bench()');console.log('그림 읽는 길',JSON.stringify(bench,null,1));save(bench);}catch(e){console.log('그림 읽는 길은 못 쟀음',String(e).slice(0,300));save({error:String(e).slice(0,300)});}
 console.log('끝',OUT);
}catch(e){bad=1;console.error('실패',e.message);}finally{try{await Promise.race([send('Browser.close'),wait(3000)]);}catch(_){}end();await wait(1500);try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:5});}catch(_){}process.exit(bad);}
