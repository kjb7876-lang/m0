'use strict';
// R1535 CPU 검사: 좋은 PC 는 시작할 때 바빠서 느리게 재져도 기본 화질로 시작한다.
//  2026-12-22 사용자 결정으로 바뀜: 전에는 일단 1단계로 낮추고 첫 화면에서 다시 쟀는데, 바로 시작하면 그 판은 낮은 화질로 남았다.
//  판정표(classify)와 문턱은 R1434 그대로다. 실제 화면·GPU 검증 아님.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,c||x===undefined?'':JSON.stringify(x).slice(0,400));};
const SRC=fs.readFileSync(path.join(R,'client-source','spec-probe-r1434.js'),'utf8'),KEY='storyworld.r1434.specProbe';
// cost(t): 가상 시각 t 에 계산 한 번이 걸리는 ms. raf: 화면 신호가 오는 간격(0 = 안 옴).
function world({cost=()=>10,raf=16,store={},hidden=false,chosen=null,loadingUntil=0,weak=false,cores=weak?4:12,mem=weak?8:16,gpu=weak?'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)':'ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Ti Direct3D11)'}={}){
 let now=0,odd=false,first=null;const timers=[],S=new Map(Object.entries(store)),L={},calls=[],p7={chosen};
 const add=(at,f)=>timers.push({at,f});
 const gl={getExtension:k=>k==='WEBGL_debug_renderer_info'?{UNMASKED_RENDERER_WEBGL:1}:{loseContext(){}},getParameter:p=>p===1?gpu:16384,MAX_TEXTURE_SIZE:2};
 const doc={readyState:'complete',hidden,getElementById:()=>null,querySelector:()=>null,head:{appendChild(){}},addEventListener:(t,f)=>(L[t]=L[t]||[]).push(f),createElement:()=>({getContext:()=>gl,style:{},setAttribute(){},appendChild(){}})};
 const c={console,Date:{now:()=>1e12+now},performance:{now(){odd=!odd;if(!odd){now+=cost(now);}else if(first===null)first=now;return now;}},setTimeout:(f,ms)=>{add(now+(+ms||0),f);return 1;},clearTimeout(){},
  requestAnimationFrame:f=>{if(raf&&!doc.hidden)add(now+raf,()=>f(now));return 1;},navigator:{webdriver:false,deviceMemory:mem,hardwareConcurrency:cores},screen:{width:1920,height:1080},devicePixelRatio:1,location:{search:''},
  localStorage:{getItem:k=>S.has(k)?S.get(k):null,setItem:(k,v)=>S.set(k,String(v))},matchMedia:()=>({matches:false}),document:doc,addEventListener(){},
  __STORYWORLD_PERF7_R1043__:{inspect:()=>({chosen:p7.chosen,off:false}),step:()=>p7.chosen??5,setStep(v){calls.push(v);p7.chosen=v;return v;}}};
 c.started=false;if(loadingUntil)Object.defineProperty(c,'loading',{get:()=>now<loadingUntil});
 c.window=c;vm.createContext(c);vm.runInContext(SRC,c);
 const flush=async()=>{for(let k=0;k<12;k++)await Promise.resolve();};
 return {c,api:c.__STORYWORLD_SPEC_PROBE_R1434__,calls,p7,doc,firstBench:()=>first,now:()=>now,saved:()=>JSON.parse(S.get(KEY)||'null'),show(){doc.hidden=false;for(const f of L.visibilitychange||[])f();},
  async until(t){for(let i=0;i<20000;i++){await flush();timers.sort((a,b)=>a.at-b.at);if(!timers.length||timers[0].at>t)break;const x=timers.shift();now=Math.max(now,x.at);x.f();}await flush();now=Math.max(now,t);}};}
(async()=>{
// 실제 PC(RTX 4060 Ti) 첫 실행 네 번: 65.2 · 20.6 · 80.3 · 66.7ms. 세 번이 1단계로 나왔다.
for(const v of[65.2,20.6,80.3,66.7]){const w=world({cost:()=>v});await w.until(4500);const i=w.api.inspect();ok(i.rec===5&&w.calls.length===0,'실측 '+v+'ms: 처음부터 5단계',{rec:i.rec,calls:w.calls});ok(w.saved().at>0,'실측 '+v+'ms: 결과를 저장해 다음엔 재지 않음',w.saved().at);
 w.c.started=true;await w.until(200000);ok(w.api.inspect().stats.measures===1&&w.calls.length===0,'실측 '+v+'ms: 그 뒤로 다시 재거나 바꾸지 않음',w.api.inspect().stats);}
{const w=world({cost:()=>65,chosen:2});await w.until(60000);ok(w.p7.chosen===2&&w.calls.length===0,'사람이 고른 단계는 덮지 않음',w.p7.chosen);}
{const old={on:true,applied:1,rec:1,sig:'12|16|2073600|1|p',signals:{cpuMs:80.3,busy:true},method:3,at:0};const w=world({cost:()=>80,chosen:1,store:{[KEY]:JSON.stringify(old)}});await w.until(6000);ok(w.p7.chosen===5,'지난 판이 넣어 둔 1단계는 또 느리게 재져도 5단계로 되돌림',{chosen:w.p7.chosen,calls:w.calls});}
{const w=world({weak:true,cost:()=>65});await w.until(60000);ok(w.api.inspect().stats.measures===1&&w.saved().at>0&&w.calls.join()==='1','약한 PC 는 전처럼 한 번 재고 저장',w.api.inspect().stats);}
{const w=world({cost:()=>20});await w.until(60000);ok(w.api.inspect().stats.measures===1&&w.calls.length===0&&w.saved().at>0,'처음부터 잘 나오면 한 번만',w.api.inspect().stats);}
{const old={on:true,applied:1,rec:1,why:['계산 65.2ms'],sig:'12|16|2073600|1|p',signals:{cpuMs:65.2},method:2,at:1e12};const w=world({cost:()=>20,chosen:1,store:{[KEY]:JSON.stringify(old)}});await w.until(6000);ok(w.p7.chosen===5&&w.api.inspect().cached===false,'R1532 가 이미 저장해 둔 느린 값도 버리고 다시 잼',{chosen:w.p7.chosen,cached:w.api.inspect().cached});}
console.log(`r1535: ${n-bad}/${n}`);process.exit(bad?1:0);
})();
