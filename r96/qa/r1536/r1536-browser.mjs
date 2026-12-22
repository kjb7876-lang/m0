// R1536 headless check (Playwright): 사몽역행·미카엘라 엔딩 구역에 들어가면 영화 모드가 새 녹음(assets/r381/voice/<id>.mp3)을 글 순서대로 트는지.
//   STORYWORLD_URL=http://127.0.0.1:4396/ OUT=out/r1536 node r96/qa/r1536/r1536-browser.mjs
// 헤드리스: 받기·디코딩·재생 진행·끝 알림만 본다. 실제 소리 품질·실기기 모바일·자연 플레이는 미검증.
import {createRequire} from 'node:module';import fs from 'node:fs';
const req=createRequire(import.meta.url);let chromium;for(const p of ['playwright','/opt/node22/lib/node_modules/playwright',process.env.PLAYWRIGHT||'playwright']){try{({chromium}=req(p));break;}catch(_){}}
const URL=process.env.STORYWORLD_URL||'http://127.0.0.1:4396/m0/',OUT=process.env.OUT||'out/r1536',ZONES=(process.env.Z||'sz115-RA-1,sz115-RG-11,sz115-M-4').split(',');fs.mkdirSync(OUT,{recursive:true});
let fails=0;const results=[];const check=(name,ok,info)=>{results.push({name,ok:!!ok,info});if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+name+(info===undefined?'':' '+JSON.stringify(info).slice(0,400)));};
const b=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
await ctx.addInitScript(()=>{try{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));}catch(_){}});
// 새 파일은 병합 뒤에야 외부 에셋 주소(R615)에 올라가므로, 이 빌드에 든 파일만으로 재생되는지 본다: 외부 주소는 막는다.
const HOST=new globalThis.URL(URL).host;await ctx.route(u=>u.host==='storyworld-m0-assets.pages.dev',r=>r.abort());
const p=await ctx.newPage();const errors=[],mp3=[];p.on('pageerror',e=>errors.push(String(e).slice(0,200)));
p.on('response',r=>{const m=r.url().match(/assets\/r381\/voice\/([0-9a-f]{16})\.mp3$/);if(m)mp3.push({id:m[1],s:r.status(),h:new globalThis.URL(r.url()).host});});
const skip=()=>p.evaluate(()=>{for(let i=0;i<120&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
// R461: 영화 모드는 처음 화면의 '영화 모드로 시작' 입구로만 켜진다(일반 기록에서는 set({on:true}) 를 거절).
await p.goto(URL);await p.locator('#cinemaStartR461').click({timeout:120000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:180000});await p.waitForTimeout(800);await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:60000});await skip();

const meta=await p.evaluate(()=>{const T=window.__STORYWORLD_SAMONG_TEXT_R103__,C=window.__STORYWORLD_CINEMA_MODE_R370__,V=window.__STORYWORLD_VOICE_R381__,ks=Object.keys(T.sections),ids=[];
 for(const k of ks.slice(ks.indexOf('R-00')))for(const b of T.sections[k].blocks)for(const x of b.paras.flatMap(t=>C.pure.sentences(t)))if(/[0-9A-Za-z가-힣]/.test(x.text))ids.push(V.idOf(x.text));
 window.__IDS=new Set(ids);window.__SEEN=new Set();C.set({on:true,voice:''});const have=new Set(window.__STORYWORLD_VOICE_R381_DATA__.ids);return{n:window.__IDS.size,miss:[...window.__IDS].filter(i=>!have.has(i)).length,on:C.prefs().on};});
check('브라우저가 읽은 문장 1,726개가 모두 녹음 목록에 있음',meta.n===1726&&meta.miss===0&&meta.on===true,meta);
for(const Z of ZONES){await p.evaluate(z=>window.__STORYWORLD_SAMONG_R103__.goZone(z),Z);
 await p.waitForFunction(z=>!loading&&room?.exploration?.samongR115?.zone===z,Z,{timeout:240000});
 const r=await p.evaluate(async()=>{const V=window.__STORYWORLD_VOICE_R381__,C=window.__STORYWORLD_CINEMA_MODE_R370__,s0=V.inspect().stats,f0=C.inspect().stats.recordFail,t0=performance.now(),seen=new Set();
  while(performance.now()-t0<180000){const v=V.inspect();if(v.playing&&window.__IDS.has(v.playing)&&!window.__SEEN.has(v.playing))seen.add(v.playing);// 앞 구역에서 넘어온 문장은 세지 않는다
if(seen.size>=3&&v.stats.ended-s0.ended>=2)break;await new Promise(r=>setTimeout(r,100));}
  for(const i of seen)window.__SEEN.add(i);const v=V.inspect();return{ids:[...seen],ended:v.stats.ended-s0.ended,errors:v.stats.errors-s0.errors,recordFail:C.inspect().stats.recordFail-f0,sub:document.querySelector('#r370Subs .t')?.textContent?.slice(0,40)||''};});
 check(Z+' 서사를 새 녹음으로 연달아 재생',r.ids.length>=3&&r.ended>=2&&r.recordFail===0,r);
 const got=mp3.filter(x=>r.ids.includes(x.id));check(Z+' 녹음 파일을 이 빌드에서 200 으로 받음',new Set(got.map(x=>x.id)).size===r.ids.length&&got.every(x=>(x.s===200||x.s===206)&&x.h===HOST),got.slice(0,4));
 await p.screenshot({path:OUT+'/'+Z+'.jpg',quality:70});await skip();}
// 게임이 받을 수 있는지가 아니라 실제로 풀리는지: 범위 녹음에서 고르게 뽑아 브라우저로 디코딩
const dec=await p.evaluate(async()=>{const ids=[...window.__IDS],A=new OfflineAudioContext(1,24000,24000),bad=[];let n=0;for(let i=0;i<ids.length;i+=29){try{const b=await(await fetch('assets/r381/voice/'+ids[i]+'.mp3')).arrayBuffer(),a=await A.decodeAudioData(b),d=a.getChannelData(0);let m=0;for(let j=0;j<d.length;j+=7)m=Math.max(m,Math.abs(d[j]));n++;if(a.duration<.3||m<.05)bad.push([ids[i],a.duration,m]);}catch(e){bad.push([ids[i],String(e).slice(0,60)]);}}return{n,bad};});
check('고르게 뽑은 녹음이 브라우저에서 소리로 풀림',dec.n>=59&&!dec.bad.length,dec);
check('페이지 오류 없음',errors.length===0,errors.slice(0,3));
fs.writeFileSync(OUT+'/browser-results.json',JSON.stringify({results},null,1));
await b.close();console.log(JSON.stringify({total:results.length,failed:fails}));process.exit(fails?1:0);
