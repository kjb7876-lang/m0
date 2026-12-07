// R1434 — 게임 들어가기 전 사양 간이 측정 → 성능 단계(R1043 7단계)를 맞춘 채 시작 CPU 검사
//  (사용자 2026-12-07 12:37Z "게임에들어가기전에 사양등을 간이측정해서 최적화된 상태로 게임을 시작할수 있는지").
//  완료 조건:
//   ① 판정(classify): 넉넉한 PC 는 5단계(=지금 PC 기본, 아무것도 안 바꿈), 측정으로는 5단계보다 올리지 않는다. 느릴수록 4→1. 경계값은 '이하'가 높은 단계.
//   ② 소프트웨어 그리기·WebGL2 없음 → 1단계. 메모리·코어·내장 그래픽+큰 화면·느린 화면 주기는 상한만 건다. 모르는 값(null·NaN)은 깎지 않는다.
//   ③ 휴대폰은 '자동'(R1023 자동 그대로), 아주 약할 때만 1단계.
//   ④ 사람이 고른 단계는 절대 덮지 않는다(처음부터 고른 값·측정 뒤 설정에서 누른 값 모두).
//   ⑤ 설정에서 끌 수 있다: 끄면 측정도 적용도 안 하고, 측정이 정했던 단계는 기본으로 되돌린다. 다시 켜면 다시 잰다.
//   ⑥ 수 초 안: 화면 주기 신호가 안 와도(숨은 탭) maxMs(≤3000) 안에 끝난다. 같은 기기는 cacheDays 동안 다시 재지 않는다.
//   ⑦ 자동 검사(navigator.webdriver)는 주소 ?specprobe1434=1 없이는 아무것도 안 한다(기존 CI 장면 불변).
//   ⑧ R1043 이 없거나 꺼져 있거나 던져도 멈추지 않는다. ⑨ 빌드 연결 5곳.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
let fail=0,n=0;const ok=(name,pass,detail)=>{n++;console.log(pass?'PASS':'FAIL',name,pass||detail===undefined?'':JSON.stringify(detail).slice(0,400));if(!pass)fail++;};
const FILE='spec-probe-r1434.js',srcPath=path.join(R,'client-source',FILE);
const src=fs.existsSync(srcPath)?fs.readFileSync(srcPath,'utf8'):null;
ok('오버레이 파일이 있음',!!src);
ok('실행본이 원본과 같음',!!src&&fs.existsSync(path.join(R,'runtime-text',FILE))&&fs.readFileSync(path.join(R,'runtime-text',FILE),'utf8')===src);
const html=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8');
ok('⑨ index.html 스크립트 태그 1개',html.split('<script src="./'+FILE+'"></script>').length===2);
ok('⑨ 성능 7단계(R1043) 뒤에 실림',html.indexOf('./'+FILE)>html.indexOf('./perf7-r1043.js')&&html.indexOf('./perf7-r1043.js')>0);
ok('⑨ 공개 확인 목록에 있음',fs.readFileSync(path.join(R,'..','scripts','verify-r96-public.py'),'utf8').includes("'"+FILE+"'"));
ok('⑨ runtime-inputs 에 있음',fs.readFileSync(path.join(R,'runtime-inputs.json'),'utf8').includes(FILE));
ok('⑨ pages.yml 에 이 검사가 있음',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('node r96/qa/r1434/r1434-cpu-check.cjs'));

const KEY='storyworld.r1434.specProbe';
// 가짜 세계: 가상 시계·타이머·화면 주기, 가짜 R1043.
function world(o={}){
 let now=0;const timers=[];let rafOn=o.raf!==false;const store=new Map(Object.entries(o.store||{}));
 const perf7={calls:[],chosen:o.chosen===undefined?null:o.chosen,off:!!o.perf7Off};
 const P7=o.noPerf7?undefined:{inspect:()=>({chosen:perf7.chosen,off:perf7.off}),step:()=>perf7.chosen==null?(o.mobile?'auto':5):perf7.chosen,
  setStep(v){if(o.perf7Throws)throw Error('boom');perf7.calls.push(v);perf7.chosen=v;return v;}};
 const listeners={};const gl=o.gl===null?null:Object.assign({getExtension:n=>n==='WEBGL_debug_renderer_info'?{UNMASKED_RENDERER_WEBGL:1}:n==='WEBGL_lose_context'?{loseContext(){gl.lost=(gl.lost||0)+1;}}:null,
  getParameter:p=>p===1?(o.renderer||'ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)'):p===0x0D33?16384:null,MAX_TEXTURE_SIZE:0x0D33},{});
 const ctx={console,Math,JSON,Object,Array,Number,String,Set,Map,WeakMap,RegExp,Error,Promise,Date:{now:()=>1e12+now},isFinite,
  performance:{now:()=>now},setTimeout:(f,ms)=>{timers.push({at:now+(+ms||0),f});return timers.length;},clearTimeout(){},
  requestAnimationFrame:f=>{if(rafOn)timers.push({at:now+(o.rafMs||16.7),f:()=>f(now)});return 1;},
  navigator:{webdriver:!!o.webdriver,deviceMemory:o.deviceMemory===undefined?8:o.deviceMemory,hardwareConcurrency:o.cores===undefined?12:o.cores,maxTouchPoints:o.mobile?5:0},
  screen:{width:o.sw||1920,height:o.sh||1080},devicePixelRatio:o.dpr||1,location:{search:o.search||''},
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>{if(o.storeThrows)throw Error('quota');store.set(k,String(v));},removeItem:k=>store.delete(k)},
  matchMedia:()=>({matches:!!o.mobile}),
  document:{readyState:'complete',hidden:false,getElementById:()=>null,querySelector:()=>null,head:{appendChild(){}},
   addEventListener:(t,f)=>{(listeners[t]=listeners[t]||[]).push(f);},createElement:()=>({getContext:t=>t==='webgl2'?(o.gl2===false?null:gl):t==='webgl'?gl:null,style:{},setAttribute(){},appendChild(){}})},
  addEventListener(){}};
 ctx.window=ctx;if(P7)ctx.__STORYWORLD_PERF7_R1043__=P7;if(o.mobile)ctx.__STORYWORLD_MOBILE_R63__={isMobile:()=>true};
 if(o.qa)ctx.__STORYWORLD_SPEC_PROBE_R1434_QA__=o.qa;
 vm.createContext(ctx);if(src)vm.runInContext(src,ctx);
 const api=ctx.__STORYWORLD_SPEC_PROBE_R1434__;
 // 가상 시계를 돌려 약속이 끝날 때까지 민다. limit(ms) 를 넘기면 끝나지 않은 것으로 본다.
 async function pump(p,limit=10000){let done=false,val;Promise.resolve(p).then(v=>{done=true;val=v;},e=>{done=true;val={error:String(e)};});
  for(let i=0;i<20000&&!done;i++){for(let k=0;k<6;k++)await Promise.resolve();if(done)break;
   timers.sort((a,b)=>a.at-b.at);const t=timers.shift();if(!t){for(let k=0;k<20;k++)await Promise.resolve();if(!timers.length&&!done)break;continue;}
   if(t.at>limit){timers.unshift(t);break;}now=Math.max(now,t.at);try{t.f();}catch(e){}}
  for(let k=0;k<20;k++)await Promise.resolve();return{done,val,now};}
 const click=target=>{for(const f of listeners.click||[])f({target});};
 return{ctx,api,perf7,store,pump,click,gl,saved:()=>{try{return JSON.parse(store.get(KEY)||'null');}catch(_){return null;}},clock:()=>now,pending:()=>timers.length};}
const good={cpuMs:null,rafMs:16.7,webgl2:true,software:false,renderer:'ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)',deviceMemory:8,cores:12,pixels:1920*1080,mobile:false};

(async()=>{
if(!src){for(let i=0;i<40;i++)ok('오버레이 동작 검사 '+(i+1),false);console.log(`R1434 cpu FAIL ${fail}/${n}`);process.exit(1);}
const W=world(),A=W.api,C=A.config,T=C.cpuSteps;
ok('설정 값: 전체 시간 ≤ 3초, 판정 문턱 4개 오름차순',C.maxMs>0&&C.maxMs<=3000&&Array.isArray(T)&&T.length===4&&T[0]<T[1]&&T[1]<T[2]&&T[2]<T[3]&&C.cacheDays>=1&&C.cacheDays<=30,C);
const cls=(o)=>A.classify(Object.assign({},good,o));
// ① 판정
ok('① 넉넉한 PC(빠른 CPU·전용 그래픽·8GB) → 5단계',cls({cpuMs:T[0]*.5}).step===5,cls({cpuMs:T[0]*.5}));
ok('① 아무리 빨라도 5단계를 넘지 않는다',[0.001,T[0]*.01,1].every(v=>cls({cpuMs:v,deviceMemory:64,cores:64}).step===5));
ok('① 문턱 정확히 = 높은 단계(이하)',cls({cpuMs:T[0]}).step===5&&cls({cpuMs:T[1]}).step===4&&cls({cpuMs:T[2]}).step===3&&cls({cpuMs:T[3]}).step===2,[cls({cpuMs:T[0]}).step,cls({cpuMs:T[1]}).step,cls({cpuMs:T[2]}).step,cls({cpuMs:T[3]}).step]);
ok('① 문턱 바로 위 = 한 단계 아래',cls({cpuMs:T[0]*1.001}).step===4&&cls({cpuMs:T[1]*1.001}).step===3&&cls({cpuMs:T[2]*1.001}).step===2&&cls({cpuMs:T[3]*1.001}).step===1);
ok('① 느릴수록 단계가 오르지 않는다(단조)',(()=>{let prev=9;for(let v=T[0]*.2;v<T[3]*3;v*=1.07){const s=cls({cpuMs:v}).step;if(s>prev)return false;prev=s;}return prev===1;})());
ok('① 이유를 글로 준다',Array.isArray(cls({cpuMs:T[3]*2}).why)&&cls({cpuMs:T[3]*2}).why.length>0&&typeof cls({cpuMs:T[3]*2}).why[0]==='string');
// ② 상한·모르는 값
ok('② 소프트웨어 그리기(SwiftShader·llvmpipe·Basic Render) → 1단계',['Google SwiftShader','llvmpipe (LLVM 15.0.7, 256 bits)','Microsoft Basic Render Driver','ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)'].every(r=>A.classify(Object.assign({},good,{cpuMs:T[0]*.5,renderer:r,software:undefined})).step===1));
ok('② WebGL2 없음 → 1단계',cls({cpuMs:T[0]*.5,webgl2:false}).step===1);
ok('② 메모리 4GB 이하 → 최고 3단계, 2GB 이하 → 최고 2단계',cls({cpuMs:T[0]*.5,deviceMemory:4}).step===3&&cls({cpuMs:T[0]*.5,deviceMemory:2}).step===2&&cls({cpuMs:T[0]*.5,deviceMemory:1}).step===2,[cls({cpuMs:T[0]*.5,deviceMemory:4}).step,cls({cpuMs:T[0]*.5,deviceMemory:2}).step]);
ok('② 메모리 8GB 는 깎지 않는다(경계)',cls({cpuMs:T[0]*.5,deviceMemory:8}).step===5&&cls({cpuMs:T[0]*.5,deviceMemory:6}).step>=4);
ok('② 코어 2개 이하 → 최고 3단계, 4개는 깎지 않음',cls({cpuMs:T[0]*.5,cores:2}).step===3&&cls({cpuMs:T[0]*.5,cores:4}).step===5);
const intel='ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)';
ok('② 내장 그래픽 + 큰 화면(4K) → 최고 4단계, 작은 화면은 그대로',cls({cpuMs:T[0]*.5,renderer:intel,pixels:3840*2160}).step===4&&cls({cpuMs:T[0]*.5,renderer:intel,pixels:1366*768}).step===5,[cls({cpuMs:T[0]*.5,renderer:intel,pixels:3840*2160}),cls({cpuMs:T[0]*.5,renderer:intel,pixels:1366*768})]);
ok('② 전용 그래픽은 4K 여도 깎지 않는다',cls({cpuMs:T[0]*.5,pixels:3840*2160}).step===5);
ok('② 화면 주기가 느리면(>34ms) 최고 3단계, 빠르면 그대로',cls({cpuMs:T[0]*.5,rafMs:40}).step===3&&cls({cpuMs:T[0]*.5,rafMs:34}).step===5&&cls({cpuMs:T[0]*.5,rafMs:6.9}).step===5);
ok('② 상한은 낮추기만 한다(느린 CPU 2단계 + 메모리 4GB → 2단계)',cls({cpuMs:T[3],deviceMemory:4}).step===2);
ok('② 모르는 값(null·undefined·NaN·음수·글자)은 깎지 않는다',[null,undefined,NaN,-1,'x',Infinity].every(v=>cls({cpuMs:T[0]*.5,deviceMemory:v,cores:v,rafMs:v,pixels:v}).step===5),[null,undefined,NaN,-1,'x',Infinity].map(v=>cls({cpuMs:T[0]*.5,deviceMemory:v,cores:v,rafMs:v,pixels:v}).step));
ok('② CPU 측정값을 모르면 5단계로 두고 다른 신호만 본다',cls({cpuMs:null}).step===5&&cls({cpuMs:NaN,deviceMemory:4}).step===3);
ok('② 빈 입력·이상한 입력에도 유효한 단계',[undefined,null,{},42,'x'].every(v=>{const r=A.classify(v);return r&&(r.step==='auto'||(Number.isInteger(r.step)&&r.step>=1&&r.step<=5));}));
// ③ 휴대폰
ok('③ 휴대폰은 자동(R1023 자동 그대로)',cls({mobile:true,cpuMs:T[0]*.5}).step==='auto'&&cls({mobile:true,cpuMs:T[2],deviceMemory:4}).step==='auto');
ok('③ 아주 약한 휴대폰(가장 느린 문턱 초과·메모리 2GB 이하·소프트웨어 그리기)만 1단계',cls({mobile:true,cpuMs:T[3]*1.01}).step===1&&cls({mobile:true,cpuMs:T[0],deviceMemory:2}).step===1&&cls({mobile:true,cpuMs:T[0],renderer:'Google SwiftShader'}).step===1);
// 측정 도구
{let i=0;const seq=[0,30,30,40,40,60];const v=A.bench({runs:3,now:()=>seq[i++]});ok('CPU 측정은 여러 번 중 가장 빠른 값(잡음에 강함)',v===10,v);
 ok('CPU 측정: 시계가 이상해도(0·역행) 숫자 또는 null',(()=>{const a=A.bench({runs:2,now:()=>5});const b=A.bench({runs:2,now:(()=>{let t=100;return()=>t-=10;})()});return (a===null||a>=0)&&(b===null||b>=0);})());}

// ④~⑧ 흐름
const slow={signals:{cpuMs:T[2]}};// → 3단계
{const w=world({qa:slow});const r=await w.pump(w.api.run());
 ok('④ 처음(아무것도 안 고름)·느린 PC → 측정 단계 적용',r.done&&w.perf7.calls.length===1&&w.perf7.calls[0]===3,{calls:w.perf7.calls,r:r.val});
 ok('⑥ 수 초 안에 끝남(≤ maxMs)',r.done&&r.now<=C.maxMs,r.now);
 ok('결과 저장(적용 단계·측정값·시각)',w.saved()&&w.saved().applied===3&&w.saved().rec===3&&w.saved().at>0,w.saved());
 const i=w.api.inspect();ok('inspect: 상태 applied·신호·이유',i.status==='applied'&&i.rec===3&&i.signals&&Array.isArray(i.why)&&i.lastError===null,i);
 ok('임시 WebGL 문맥은 쓰고 바로 놓는다',w.gl.lost===1,w.gl.lost);}
{const w=world({qa:{signals:{cpuMs:T[0]*.5}}});await w.pump(w.api.run());
 ok('① 넉넉한 PC 는 아무것도 바꾸지 않는다(setStep 호출 0, 지금 PC 기본 그대로)',w.perf7.calls.length===0&&w.api.inspect().status==='default'&&w.api.inspect().rec===5,{calls:w.perf7.calls,i:w.api.inspect().status});}
{const w=world({qa:slow,chosen:6});await w.pump(w.api.run());
 ok('④ 사람이 이미 고른 단계(6)는 덮지 않는다',w.perf7.calls.length===0&&w.perf7.chosen===6&&w.api.inspect().status==='user',{calls:w.perf7.calls,s:w.api.inspect().status});}
{const w=world({qa:slow,chosen:3,store:{[KEY]:JSON.stringify({on:true,applied:3,rec:3,at:1,sig:'x'})}});
 w.click({closest:s=>s==='[data-r1043-step]'?{dataset:{r1043Step:'3'}}:null});await w.pump(w.api.run());
 ok('④ 측정 뒤 설정에서 단계를 누르면(같은 단계여도) 그 뒤로 덮지 않는다',w.saved().user===true&&w.perf7.calls.length===0&&w.api.inspect().status==='user',{saved:w.saved(),calls:w.perf7.calls});}
{const w=world({qa:{signals:{cpuMs:T[1]}},chosen:3,store:{[KEY]:JSON.stringify({on:true,applied:3,rec:3,at:1,sig:'x'})}});await w.pump(w.api.run());
 ok('④ 지난번 측정이 정한 단계(사람이 안 건드림)는 새 측정으로 다시 맞춘다(3→4)',w.perf7.calls.length===1&&w.perf7.calls[0]===4&&w.saved().applied===4,{calls:w.perf7.calls,saved:w.saved()});}
{const w=world({qa:slow,chosen:2,store:{[KEY]:JSON.stringify({on:true,applied:3,rec:3,at:1,sig:'x'})}});await w.pump(w.api.run());
 ok('④ 저장된 단계가 측정이 넣은 값과 다르면 사람이 바꾼 것으로 본다',w.perf7.calls.length===0&&w.perf7.chosen===2,{calls:w.perf7.calls});}
{const w=world({qa:slow,store:{[KEY]:JSON.stringify({on:false})}});const r=await w.pump(w.api.run());
 ok('⑤ 꺼 두면 측정도 적용도 안 한다',r.done&&w.perf7.calls.length===0&&w.api.inspect().status==='off'&&w.api.enabled()===false&&!w.gl.lost,{calls:w.perf7.calls,s:w.api.inspect().status});}
{const w=world({qa:slow});await w.pump(w.api.run());w.api.setEnabled(false);
 ok('⑤ 끄면 측정이 정했던 단계를 PC 기본(5)으로 되돌리고 저장',w.perf7.calls.join()==='3,5'&&w.saved().on===false&&w.api.inspect().status==='off',{calls:w.perf7.calls,saved:w.saved()});
 await w.pump(w.api.setEnabled(true));
 ok('⑤ 다시 켜면 다시 재서 적용',w.perf7.calls.join()==='3,5,3'&&w.saved().on===true&&w.saved().applied===3,{calls:w.perf7.calls,saved:w.saved()});}
{const w=world({qa:slow,chosen:7});await w.pump(w.api.run());w.api.setEnabled(false);
 ok('⑤ 사람이 고른 단계는 꺼도 건드리지 않는다',w.perf7.calls.length===0&&w.perf7.chosen===7);}
{const w=world({qa:slow,mobile:true});await w.pump(w.api.run());
 ok('③ 휴대폰 보통 사양: 자동 그대로(setStep 호출 0)',w.perf7.calls.length===0&&w.api.inspect().rec==='auto',{calls:w.perf7.calls,rec:w.api.inspect().rec});}
{const w=world({qa:{signals:{cpuMs:T[3]*2}},mobile:true});await w.pump(w.api.run());w.api.setEnabled(false);
 ok('③ 아주 약한 휴대폰: 1단계 적용, 끄면 자동으로 되돌림',w.perf7.calls.join()==='1,auto',w.perf7.calls);}
{const w=world({raf:false});const r=await w.pump(w.api.run(),C.maxMs);
 ok('⑥ 화면 주기 신호가 전혀 안 와도 maxMs 안에 끝나고 주기는 모름(null)',r.done&&r.now<=C.maxMs&&w.api.inspect().signals.rafMs===null,{done:r.done,now:r.now,raf:w.api.inspect().signals?.rafMs});}
{const w=world({rafMs:41});await w.pump(w.api.run());
 ok('화면 주기 실측(가상 41ms) → 신호에 반영되고 최고 3단계',Math.abs(w.api.inspect().signals.rafMs-41)<1&&w.api.inspect().rec<=3,w.api.inspect().signals);}
{const w=world({renderer:intel,deviceMemory:4,cores:4,sw:1366,sh:768});await w.pump(w.api.run());const s=w.api.inspect().signals;
 ok('기기 신호 읽기(그래픽 이름·WebGL2·메모리·코어·화면·터치)',/UHD Graphics 620/.test(s.renderer)&&s.webgl2===true&&s.deviceMemory===4&&s.cores===4&&s.pixels===1366*768&&s.mobile===false&&s.maxTexture===16384,s);}
{const w=world({gl:null});const r=await w.pump(w.api.run());
 ok('WebGL 문맥을 못 만들어도 끝나고 WebGL2 없음으로 판정',r.done&&w.api.inspect().signals.webgl2===false&&w.api.inspect().rec===1,w.api.inspect().signals);}
{const w=world({qa:slow});await w.pump(w.api.run());const first=w.saved();
 const w2=world({qa:{signals:{cpuMs:T[0]*.5}},chosen:3,store:{[KEY]:JSON.stringify(first)}});const r=await w2.pump(w2.api.run());
 ok('⑥ 같은 기기는 cacheDays 동안 다시 재지 않고 저장된 결과로 바로 시작',r.done&&!r.val?.error&&w2.api.inspect().cached===true&&w2.perf7.calls.length===0&&w2.perf7.chosen===3&&r.now<50,{i:w2.api.inspect().cached,calls:w2.perf7.calls,now:r.now});
 const old=Object.assign({},first,{at:first.at-(C.cacheDays+1)*86400000});
 const w3=world({qa:{signals:{cpuMs:T[1]}},chosen:3,store:{[KEY]:JSON.stringify(old)}});await w3.pump(w3.api.run());
 ok('⑥ 기한이 지나면 다시 잰다',w3.api.inspect().cached===false&&w3.perf7.calls.join()==='4',{c:w3.api.inspect().cached,calls:w3.perf7.calls});
 const w4=world({qa:{signals:{cpuMs:T[1]}},chosen:3,cores:4,store:{[KEY]:JSON.stringify(first)}});await w4.pump(w4.api.run());
 ok('⑥ 기기가 달라지면(코어 수) 다시 잰다',w4.api.inspect().cached===false&&w4.perf7.calls.join()==='4',w4.perf7.calls);
 {const w6=world({qa:{signals:{cpuMs:T[1]}},chosen:6,store:{[KEY]:JSON.stringify(Object.assign({},first,{user:true}))}});await w6.pump(w6.api.run());const mid=w6.api.inspect();const r6=await w6.pump(w6.api.remeasure());
  ok("회귀: 저장 결과로 바로 끝난 뒤에도(재지 않음) '다시 측정'·끄기가 먹는다(끝난 실행이 걸려 있지 않음)",mid.status==='user'&&mid.cached===true&&r6.done&&!r6.val?.error&&mid.lastError===null&&w6.api.inspect().cached===false&&w6.perf7.calls.join()==='4'&&w6.api.inspect().stats.runs===2,{mid:mid.status,calls:w6.perf7.calls,i:w6.api.inspect().stats});}
 const w5=world({qa:{signals:{cpuMs:T[1]}},chosen:3,store:{[KEY]:JSON.stringify(first)}});await w5.pump(w5.api.remeasure());
 ok("'다시 측정'은 저장 결과를 무시하고 새로 잰다",w5.api.inspect().cached===false&&w5.perf7.calls.join()==='4',w5.perf7.calls);}
{const w=world({qa:slow,chosen:6});await w.pump(w.api.remeasure());
 ok("'다시 측정'은 사람이 직접 누른 것이라 고른 단계 위에도 적용",w.perf7.calls.join()==='3'&&w.saved().user!==true,w.perf7.calls);}
{const w=world({qa:slow,webdriver:true});const r=await w.pump(w.api.run());
 ok('⑦ 자동 검사 브라우저는 아무것도 안 한다',r.done&&w.perf7.calls.length===0&&w.api.inspect().status==='automated'&&w.pending()===0&&!w.gl.lost,{s:w.api.inspect().status,p:w.pending()});
 const w2=world({qa:slow,webdriver:true,search:'?specprobe1434=1'});await w2.pump(w2.api.run());
 ok('⑦ 주소 ?specprobe1434=1 이면 자동 검사에서도 돈다',w2.perf7.calls.join()==='3',w2.perf7.calls);}
{const w=world({qa:slow,noPerf7:true});const r=await w.pump(w.api.run());
 ok('⑧ R1043 이 없어도 멈추지 않는다',r.done&&!r.val?.error&&w.api.inspect().status==='no-perf7',w.api.inspect());
 const w2=world({qa:slow,perf7Off:true});await w2.pump(w2.api.run());
 ok('⑧ R1043 이 꺼져 있으면 적용하지 않는다',w2.perf7.calls.length===0&&w2.api.inspect().status==='no-perf7',w2.api.inspect().status);
 const w3=world({qa:slow,perf7Throws:true});const r3=await w3.pump(w3.api.run());
 ok('⑧ R1043 setStep 이 던져도 끝나고 오류를 기록',r3.done&&!r3.val?.error&&typeof w3.api.inspect().lastError==='string',w3.api.inspect());
 const w4=world({qa:slow,storeThrows:true});const r4=await w4.pump(w4.api.run());
 ok('⑧ 저장이 막혀도(용량·사생활 모드) 적용은 된다',r4.done&&w4.perf7.calls.join()==='3',w4.perf7.calls);
 const w5=world({qa:slow,store:{[KEY]:'{not json'}});const r5=await w5.pump(w5.api.run());
 ok('⑧ 저장값이 깨져 있어도 기본(켜짐)으로 돈다',r5.done&&w5.perf7.calls.join()==='3',w5.perf7.calls);}
{const w=world({qa:slow});const a=w.api.run(),b=w.api.run();await w.pump(Promise.all([a,b]));
 ok('동시에 두 번 불러도 한 번만 재고 한 번만 적용',w.perf7.calls.join()==='3'&&w.gl.lost===1,{calls:w.perf7.calls,lost:w.gl.lost});}
{const w=world({qa:slow});const before=w.pending();
 ok('읽자마자 스스로 한 번 시작을 건다(게임 시작 전)',before>=1,before);
 const r=await w.pump(new Promise(res=>{const t=()=>w.api.inspect().status!=='idle'&&w.api.inspect().status!=='measuring'?res():w.ctx.setTimeout(t,50);t();}),C.maxMs+C.startDelayMs+100);
 ok('스스로 시작한 측정이 시작 지연 + maxMs 안에 적용까지 끝남',r.done&&w.perf7.calls.join()==='3'&&r.now<=C.maxMs+C.startDelayMs+100,{done:r.done,now:r.now,calls:w.perf7.calls});}
ok('표시만 바꿈(판정·피해·저장 불변) 표시',W.api.inspect().presentationOnly===true&&W.api.inspect().gameplayChanged===false);
console.log(fail?`R1434 cpu FAIL ${fail}/${n}`:`R1434 cpu PASS ${n}/${n}`);process.exit(fail?1:0);
})();
