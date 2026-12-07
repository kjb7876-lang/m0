// R1434 브라우저 검사(헤드리스 소프트웨어 렌더링 — 그래픽·실제 GPU·실기기 검증 아님).
//  ① 느린 PC 신호(주입) → 게임 들어가기 전(첫 화면)에 성능 3단계로 맞춰지고 첫 화면에 한 줄이 뜬다 ② 설정에서 끄면 기본으로, 켜면 다시 3단계
//  ③ 설정에서 성능 단계를 직접 누르면 새로 열어도 그 단계 그대로 ④ 주입 없이 실제 측정이 3초 안에 끝난다(헤드리스는 소프트웨어 그리기라 1단계가 정상)
//  ⑤ 자동 검사 기본(주소 표시 없음)은 아무것도 안 바꾼다 ⑥ 휴대폰 화면: 자동 그대로 ⑦ 오류 0.
//  SW_URL(기본 http://127.0.0.1:4410/m0/), BEFORE=1(새 오버레이를 빈 파일로 바꿔 수정 전 동작 확인), SHOT=폴더(첫 화면·설정 화면 저장).
import {createRequire} from 'node:module';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',BEFORE=!!process.env.BEFORE,SHOT=process.env.SHOT||'';
const API='__STORYWORLD_SPEC_PROBE_R1434__',P7='__STORYWORLD_PERF7_R1043__';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,500):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const errors=[];
async function open(o={}){const ctx=o.ctx||await b.newContext(o.phone?{viewport:{width:844,height:390},deviceScaleFactor:3,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720},deviceScaleFactor:1});
 if(!o.ctx){if(BEFORE)await ctx.route('**/spec-probe-r1434.js*',r=>r.fulfill({contentType:'text/javascript',body:'/* BEFORE: R1434 없음 */'}));
  if(o.signals)await ctx.addInitScript(s=>{window.__STORYWORLD_SPEC_PROBE_R1434_QA__={signals:s};},o.signals);}
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e).slice(0,200)));
 const t0=Date.now();await p.goto(URL+(o.forced===false?'':'?specprobe1434=1'),{waitUntil:'load',timeout:180000});const loadMs=Date.now()-t0;
 await p.waitForFunction(()=>!!document.querySelector('#panel .hospitalStartButtons50'),null,{timeout:120000}).catch(()=>{});
 const t1=Date.now();
 if(o.forced!==false)await p.waitForFunction(a=>{const s=window[a]?.inspect().status;return s&&s!=='idle'&&s!=='measuring';},API,{timeout:15000}).catch(()=>{});
 else await p.waitForTimeout(3500);
 return{ctx,p,loadMs,afterTitleMs:Date.now()-t1};}
const state=p=>p.evaluate(([a,q])=>({probe:window[a]?.inspect()||null,step:window[q]?.step(),chosen:window[q]?.inspect().chosen,started:typeof started!=='undefined'&&!!started,
 line:document.getElementById('specProbeLineR1434')?.textContent||null,lineShown:(()=>{const e=document.getElementById('specProbeLineR1434');if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0;})()}),[API,P7]);
const slow={cpuMs:30,software:false,renderer:'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)',webgl2:true,rafMs:16.7,deviceMemory:8,cores:4};
// ① 느린 PC
{const {ctx,p,afterTitleMs}=await open({signals:slow});let s=await state(p);
 ok('① 게임 들어가기 전(첫 화면)에 측정이 끝나 3단계로 맞춰짐',s.probe?.status==='applied'&&s.probe.rec===3&&s.step===3&&s.started===false,{status:s.probe?.status,rec:s.probe?.rec,step:s.step,started:s.started});
 ok('① 측정에 걸린 시간 ≤ 3초',s.probe?.tookMs>0&&s.probe.tookMs<=3000,{tookMs:s.probe?.tookMs,afterTitleMs});
 ok('① 첫 화면에 결과 한 줄이 보임',s.lineShown&&/3단계/.test(s.line||''),s.line);
 const dpr1=await p.evaluate(()=>({dpr:typeof dpr!=='undefined'?dpr:null,tier:window.__STORYWORLD_MOBILE_TIER_R1023__?.tier()}));
 ok('① 3단계 내용이 실제로 걸림(R1023 보통 단계)',dpr1.tier===1,dpr1);
 if(SHOT)await p.screenshot({path:SHOT+'/title-step3.png'});
 // ② 설정 줄
 await p.evaluate(()=>showSettings());await p.waitForSelector('#specProbeRowR1434',{timeout:5000}).catch(()=>{});
 const row=await p.evaluate(()=>{const r=document.getElementById('specProbeRowR1434');if(!r)return null;const q=r.getBoundingClientRect(),pn=document.getElementById('panel').getBoundingClientRect();let folded=false;for(let e=r.parentElement;e;e=e.parentElement)if(e.tagName==='DETAILS'&&!e.open)folded=true;
  return{checked:r.querySelector('input').checked,text:r.querySelector('.r1434-now').textContent,shown:q.width>0&&q.height>0&&q.left>=pn.left&&q.right<=pn.right+1,folded,inPerfRow:r.parentElement?.id||null,n:document.querySelectorAll('#specProbeRowR1434').length};});
 ok('② 설정 › 간이설정 성능 단계 줄 안에 켜고 끄는 칸이 하나, 접힌 곳에 숨지 않고 바로 보임',row&&row.checked&&row.shown&&!row.folded&&row.inPerfRow==='perf7RowR1043'&&row.n===1&&/3단계/.test(row.text),row);
 await p.evaluate(()=>document.getElementById('specProbeRowR1434')?.scrollIntoView({block:'center'}));
 if(SHOT)await p.screenshot({path:SHOT+'/settings-row.png'});
 await p.click('#specProbeOnR1434');s=await state(p);
 ok('② 끄면 PC 기본(5단계)으로 되돌림',s.step===5&&s.probe?.enabled===false&&s.probe.status==='off',{step:s.step,st:s.probe?.status});
 await p.click('#specProbeOnR1434');await p.waitForFunction(a=>window[a].inspect().status==='applied',API,{timeout:8000}).catch(()=>{});s=await state(p);
 ok('② 다시 켜면 다시 재서 3단계',s.step===3&&s.probe?.status==='applied',{step:s.step,st:s.probe?.status});
 // ③ 사람이 고름
 await p.click('[data-r1043-step="6"]');s=await state(p);
 ok('③ 설정에서 6단계를 누르면 사람 선택으로 기록',s.step===6&&s.probe?.user===true,{step:s.step,user:s.probe?.user});
 await p.close();const again=await open({ctx});s=await state(again.p);
 ok('③ 새로 열어도 사람이 고른 6단계 그대로(측정이 덮지 않음)',s.step===6&&s.probe?.status==='user'&&!s.line,{step:s.step,st:s.probe?.status,line:s.line});
 await again.p.evaluate(()=>showSettings());await again.p.waitForSelector('#specProbeRunR1434',{timeout:5000}).catch(()=>{});await again.p.waitForTimeout(700);/* R1015 가 설정 창을 0·90·420ms 에 다시 정리하므로 자리가 멈춘 뒤 누른다 */
 await again.p.click('#specProbeRunR1434',{timeout:8000}).catch(e=>console.log('INFO 다시 측정 단추 누르기 실패',String(e).slice(0,700)));await again.p.waitForFunction(a=>window[a].inspect().status==='applied',API,{timeout:8000}).catch(()=>{});s=await state(again.p);
 ok("③ '다시 측정'을 누르면 측정값(3단계)을 다시 적용",s.step===3&&s.probe?.status==='applied'&&s.probe.user===false,{step:s.step,st:s.probe?.status});
 await ctx.close();}
// ①-b 넉넉한 PC
{const {ctx,p}=await open({signals:{cpuMs:5,software:false,renderer:'ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)',webgl2:true,rafMs:6.9,deviceMemory:8,cores:12}});const s=await state(p);
 ok('넉넉한 PC: 아무것도 안 바꿈(선택 없음·5단계) + 첫 화면 한 줄',s.probe?.status==='default'&&s.chosen==null&&s.step===5&&/기본 화질/.test(s.line||''),{st:s.probe?.status,chosen:s.chosen,step:s.step,line:s.line});
 if(SHOT)await p.screenshot({path:SHOT+'/title-default.png'});await ctx.close();}
// ④ 실제 측정
{const {ctx,p}=await open({});const s=await state(p);const g=s.probe?.signals||{};
 ok('④ 주입 없이 실제 측정이 3초 안에 끝나고 신호를 읽음',s.probe&&['applied','default'].includes(s.probe.status)&&s.probe.tookMs<=3000&&g.cpuMs>0&&typeof g.renderer==='string'&&g.cores>0,{st:s.probe?.status,tookMs:s.probe?.tookMs,g});
 ok('④ 헤드리스(소프트웨어 그리기)는 1단계로 판정',g.software===true&&s.probe?.rec===1&&s.step===1,{rec:s.probe?.rec,step:s.step,why:s.probe?.why});
 const ctxs=await p.evaluate(()=>({canvases:document.querySelectorAll('canvas').length}));console.log('INFO 실측',JSON.stringify({cpuMs:g.cpuMs,rafMs:g.rafMs,renderer:g.renderer,tookMs:s.probe?.tookMs,...ctxs}));
 await ctx.close();}
// ⑤ 자동 검사 기본
{const {ctx,p}=await open({forced:false,signals:slow});const s=await state(p);
 ok('⑤ 자동 검사 기본(주소 표시 없음)은 아무것도 안 바꿈',(BEFORE||s.probe?.status==='automated')&&s.chosen==null&&s.step===5&&!s.line,{st:s.probe?.status,chosen:s.chosen,step:s.step});await ctx.close();}
// ⑥ 휴대폰
{const {ctx,p}=await open({phone:true,signals:{cpuMs:30,software:false,renderer:'Adreno (TM) 650',webgl2:true,rafMs:16.7,deviceMemory:6,cores:8}});const s=await state(p);
 ok('⑥ 휴대폰 보통 사양: 자동 그대로',s.probe?.rec==='auto'&&s.step==='auto'&&s.chosen==null&&s.probe.status==='default',{rec:s.probe?.rec,step:s.step,st:s.probe?.status,line:s.line});
 const fit=await p.evaluate(()=>{const e=document.getElementById('specProbeLineR1434');if(!e)return null;const r=e.getBoundingClientRect(),pn=document.getElementById('panel').getBoundingClientRect();return{in:r.left>=pn.left-1&&r.right<=pn.right+1,w:Math.round(r.width),h:Math.round(r.height)};});
 ok('⑥ 휴대폰 첫 화면 한 줄이 창 안에 들어옴',!!fit&&fit.in,fit);
 if(SHOT)await p.screenshot({path:SHOT+'/title-phone.png'});await ctx.close();}
ok('⑦ 페이지 오류 0',errors.length===0,errors.slice(0,3));
await b.close();console.log(fail?`R1434 browser FAIL ${fail}`:'R1434 browser PASS');process.exit(fail?1:0);
