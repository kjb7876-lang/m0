'use strict';
// R1532 CPU 검사: 시작 사양 측정(R1434)이 '재는 순간의 사정' 때문에 좋은 PC 를 낮은 화질로 정하지 않는지 본다.
//  실측(2026-12-22, 사용자 PC RTX 4060 Ti·12스레드, Claude 앱 내장 브라우저): 같은 계산이 23~78ms 로 흔들려 3단계·1단계(초저)가 나왔고 7일 저장됐다.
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
 if(loadingUntil)Object.defineProperty(c,'loading',{get:()=>now<loadingUntil});
 c.window=c;vm.createContext(c);vm.runInContext(SRC,c);
 const flush=async()=>{for(let k=0;k<12;k++)await Promise.resolve();};
 return {api:c.__STORYWORLD_SPEC_PROBE_R1434__,calls,p7,doc,firstBench:()=>first,now:()=>now,saved:()=>JSON.parse(S.get(KEY)||'null'),show(){doc.hidden=false;for(const f of L.visibilitychange||[])f();},
  async until(t){for(let i=0;i<20000;i++){await flush();timers.sort((a,b)=>a.at-b.at);if(!timers.length||timers[0].at>t)break;const x=timers.shift();now=Math.max(now,x.at);x.f();}await flush();now=Math.max(now,t);}};}
(async()=>{
{const w=world({weak:true,cost:t=>t<1800?78:14});await w.until(6000);const i=w.api.inspect();ok(i.rec===5&&w.calls.length===0,'처음 1.4초쯤 바빠서 78ms 가 나와도 뒤에 14ms 가 나오면 화질을 낮추지 않음',{rec:i.rec,cpu:i.signals?.cpuMs,calls:w.calls});
 ok(i.tookMs<=w.api.config.maxMs,'그래도 정한 시간 안에 끝남',i.tookMs);}
{const w=world({cost:()=>14});await w.until(6000);ok(w.api.inspect().rec===5&&w.api.inspect().tookMs<900,'처음부터 빠르면 오래 재지 않음',w.api.inspect().tookMs);}
{const w=world({weak:true,cost:()=>40});await w.until(6000);const i=w.api.inspect();ok(i.rec===2&&w.calls.join()==='2'&&w.saved().applied===2,'한결같이 느린 PC 는 전처럼 낮춤(40ms → 2단계)',{rec:i.rec,calls:w.calls});ok(i.tookMs<=w.api.config.maxMs,'느린 PC 도 정한 시간 안에 끝남',i.tookMs);}
{const w=world({weak:true,cost:()=>78});await w.until(6000);const i=w.api.inspect();ok(i.rec===1&&i.tookMs<=w.api.config.maxMs,'아주 느린 PC 는 1단계, 시간 안',{rec:i.rec,t:i.tookMs});}
{const w=world({weak:true,cost:()=>40,raf:0});await w.until(6000);const i=w.api.inspect();ok(w.calls.length===0,'화면이 안 그려지는 창(가려짐)의 느린 값으로는 화질을 낮추지 않음',{calls:w.calls,rec:i.rec});ok(!(w.saved()&&w.saved().at>0),'그 값을 7일 저장하지도 않음',w.saved());}
{const w=world({weak:true,cost:()=>40,raf:200});await w.until(6000);ok(w.calls.length===1&&w.calls[0]<=3,'화면 신호가 드물게라도 오는 진짜 느린 PC 는 낮춤',w.calls);}
{const w=world({cost:()=>14,hidden:true});await w.until(6000);ok(w.firstBench()===null&&w.calls.length===0,'숨은 탭에서는 재지 않음',{f:w.firstBench()});w.show();await w.until(12000);ok(w.api.inspect().rec===5&&w.saved().at>0,'탭이 보이면 그때 잼',w.api.inspect().status);}
{const w=world({cost:()=>14,loadingUntil:4000});await w.until(9000);ok(w.firstBench()>=4000&&w.api.inspect().rec===5,'그림을 불러오는 동안에는 기다렸다가 잼',w.firstBench());}
{const w=world({cost:()=>14,loadingUntil:1e9});await w.until(40000);ok(w.firstBench()!==null&&w.firstBench()<=31000,'불러오기가 끝나지 않아도 언젠가는 잼',w.firstBench());}
{const old={on:true,applied:1,rec:1,why:['계산 78ms'],sig:'12|16|2073600|1|p',signals:{cpuMs:78},at:1e12};const w=world({cost:()=>14,chosen:1,store:{[KEY]:JSON.stringify(old)}});await w.until(6000);
 ok(w.p7.chosen===5,'옛 방식으로 잘못 저장된 1단계는 다시 재서 5단계로 되돌림',{chosen:w.p7.chosen,calls:w.calls});}
{const old={on:true,applied:1,rec:1,sig:'12|16|2073600|1|p',signals:{cpuMs:78},at:1e12,user:true};const w=world({cost:()=>14,chosen:1,store:{[KEY]:JSON.stringify(old)}});await w.until(6000);ok(w.p7.chosen===1&&w.calls.length===0,'사람이 고른 1단계는 그대로',w.calls);}
{const w=world({weak:true,cost:()=>40});await w.until(6000);const s=w.saved();const w2=world({weak:true,cost:()=>14,chosen:2,store:{[KEY]:JSON.stringify(s)}});await w2.until(3000);ok(w2.api.inspect().cached===true&&w2.p7.chosen===2,'새 방식으로 잰 값은 전처럼 저장해 두고 씀',w2.api.inspect().cached);}
// 사용자 PC 실측 값(새 방법으로도 23.2~34.4ms): 전용 그래픽·8스레드·8GB 이상이면 이 정도 계산값만으로 낮추지 않는다.
for(const v of[23.2,29.6,34.4,54,54.5,80.3,300]){const w=world({cost:()=>v});await w.until(6000);const i=w.api.inspect();ok(i.rec===5&&w.calls.length===0&&i.signals.cpuRawMs===v,'좋은 PC(RTX·12스레드·16GB)는 계산 '+v+'ms 여도 5단계, 잰 값은 그대로 남김',{rec:i.rec,s:i.signals});}
// 2026-12-22 사용자 결정: 좋은 부품이면 시작할 때 자동으로 낮추지 않는다(전에는 54ms 를 넘으면 1단계).
{const w=world({cost:()=>80,raf:60});await w.until(60000);const i=w.api.inspect();ok(i.rec===3&&w.calls.join()==='3'&&!(w.saved().at>0),'좋은 PC 의 느린 화면 주기는 전처럼 최고 3단계, 다만 저장하지 않고 다음에 다시 잼',{rec:i.rec,at:w.saved().at});}
{const w=world({weak:true,cost:()=>14,raf:60});await w.until(6000);ok(w.calls.join()==='3','부품이 모자라면 느린 화면 주기로 전처럼 낮춤',w.calls);}
for(const [m,o] of [['스레드 7개',{cores:7}],['메모리 4GB',{mem:4}],['내장 그래픽',{gpu:'ANGLE (Intel, Intel(R) UHD Graphics 770 Direct3D11)'}],['소프트웨어 그리기',{gpu:'Google SwiftShader'}]]){const w=world({cost:()=>40,...o});await w.until(6000);ok(w.calls.length===1&&w.calls[0]<=2,'부품 하나라도 모자라면 전처럼 낮춤: '+m,w.calls);}
console.log(`r1532: ${n-bad}/${n}`);process.exit(bad?1:0);})();
