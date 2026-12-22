// R1434 시작 전 사양 간이 측정 → 성능 단계를 맞춘 채 시작(사용자 2026-12-07 12:37Z "게임에들어가기전에 사양등을 간이측정해서 최적화된 상태로 게임을 시작할수 있는지").
//  첫 화면이 뜬 직후(게임 들어가기 전) 약 1~2초 동안 기기를 재고, R1043 성능 7단계 가운데 맞는 단계로 시작한다. 새 그래픽 설정은 만들지 않는다 —
//  단계가 하는 일(화면 배율·그림 절반 사본·빛·날씨·효과 밀도·R1023 휴대폰 자동)은 모두 R1043·R1023 그대로다. R1429 텍스처 예산·R1415 GPU 복구·R1396 3D 몹 키는 건드리지 않는다.
//  · 재는 것: 그래픽 카드 이름·소프트웨어 그리기 여부·WebGL2·최대 텍스처(임시 WebGL 문맥 하나, 읽고 바로 놓음), 기기 메모리, 코어 수, 화면 화소(창이 아닌 화면×배율), 터치,
//    스크립트 그리기 흉내 계산(그리기 명령 6만 개 만들기·정렬, 여러 번 중 가장 빠른 값), 화면 주기(최대 24장 중앙값).
//    2026-12-07 PC(RTX 4060 Ti) 실측에서 장면 16~54ms 의 원인이 그래픽 카드가 아니라 스크립트 그리기였으므로 CPU 계산을 중심에 둔다.
//  · 판정(PC): CPU 계산 ≤ cpuSteps[0] 5단계(=지금 PC 기본, 아무것도 안 바꿈) / ≤[1] 4 / ≤[2] 3 / ≤[3] 2 / 그보다 느리면 1. 측정으로는 5단계를 넘기지 않는다(6·7은 사람이 고른다).
//    상한: 소프트웨어 그리기·WebGL2 없음 1, 메모리 ≤2GB 2·≤4GB 3, 코어 ≤2개 3, 화면 주기 >34ms 3, 내장 그래픽 + 화면 ≥2560×1440 화소 4. 모르는 값은 깎지 않는다.
//  · 판정(휴대폰): '자동'(R1023 자동: 낮음에서 시작해 넉넉하면 올림) 그대로. 아주 약할 때(가장 느린 문턱 초과·메모리 ≤2GB·소프트웨어 그리기)만 1단계.
//  · 사람이 고른 값은 덮지 않는다: R1043 에 고른 단계가 있고 그것이 지난 측정이 넣은 값이 아니면 그대로 둔다. 측정 뒤 설정에서 성능 단계를 누르면(같은 단계여도) 그 뒤로 손대지 않는다.
//  · 끄기: 설정 › 간이설정 '성능 단계' 줄 안 '시작할 때 사양을 재서 성능 단계 맞추기' 체크 해제(측정이 정했던 단계는 기본으로 되돌림). '다시 측정' 단추는 지금 고른 단계 위에도 새 측정값을 적용한다.
//  · 같은 기기(코어·메모리·화면·터치가 같음)는 cacheDays 동안 다시 재지 않고 저장된 결과로 바로 시작한다. 저장 storyworld.r1434.specProbe {on,applied,rec,user,sig,at,signals}.
//  · 자동 검사(navigator.webdriver)는 주소 ?specprobe1434=1 없이는 아무것도 안 한다(그래픽 카드 없는 측정은 실제와 무관, 기존 CI 장면 불변).
//  · 문턱 값은 추정이다: 클라우드 서버(제온 2.3GHz 4코어, 소프트웨어 그리기) 크롬 실측 24~28ms 를 '낮음' 근처로 두고, 요즘 데스크톱은 그 1/3(8~13ms)쯤으로 보았다.
//    실제 PC·저사양 노트북·휴대폰 보정은 미검증 — 설정 줄에 '계산 Nms' 가 보이므로 실기기 값이 모이면 cpuSteps 만 고치면 된다.
//  · R1532(2026-12-22 실측): 사용자 PC(RTX 4060 Ti, 앱 내장 브라우저)에서 같은 계산이 23~78ms 로 흔들려 3·1단계가 나오고 7일 저장됐다. 판정표는 그대로 두고 재는 법만 고친다.
//    ① 숨은 탭·그림을 불러오는 중(loading)에는 기다린다 ② 충분히 빠른 값이 나올 때까지 시간을 두고 여러 번 재서 가장 빠른 값을 쓴다
//    ③ 전용 그래픽·8스레드·8GB 이상 PC 는 가장 느린 문턱을 넘을 때만 계산값으로 낮춘다 ④ 화면 신호가 한 번도 안 온 창(가려짐)의 느린 값은 믿지 않고 저장도 안 한다 ⑤ 옛 방식으로 저장된 결과는 한 번 다시 잰다.
//  표시(성능 단계 선택)만 바꾼다. 판정·피해·저장·그림 원본·세 모드 공통 코드는 그대로다.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SPEC_PROBE_R1434__)return;
const REV='R1434-spec-probe-1',KEY='storyworld.r1434.specProbe',P7='__STORYWORLD_PERF7_R1043__';
const CFG=Object.freeze({maxMs:2500,startDelayMs:400,rafFrames:24,rafBudgetMs:700,benchRuns:4,spreadMs:1900,spreadGapMs:60,loadWaitMs:30000,recheckMs:5000,recheckMax:3,cacheDays:7,cpuSteps:Object.freeze([18,26,36,54]),slowRafMs:34,bigPixels:2560*1440});
const NAMES=['','초저','낮음','보통','높음','PC급'];
const stats={runs:0,measures:0,applies:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>0?v:null;
const SOFT=/swiftshader|llvmpipe|softpipe|software|basic render/i,INTEGRATED=/intel|\buhd\b|hd graphics|iris|radeon\(tm\) graphics|vega \d|mali|adreno|powervr|videocore/i,DISCRETE=/\barc\b|geforce|rtx|gtx|radeon (rx|pro)|quadro/i;
function mobile(){try{const m=window.__STORYWORLD_MOBILE_R63__;if(typeof m?.isMobile==='function')return !!m.isMobile();}catch(_){}
 try{return typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;}catch(_){return false;}}
// ---- 판정 ----
function classify(sig){const s=sig&&typeof sig==='object'?sig:{},why=[],T=CFG.cpuSteps;
 const cpu=num(s.cpuMs),mem=num(s.deviceMemory),cores=num(s.cores),raf=num(s.rafMs),px=num(s.pixels),name=typeof s.renderer==='string'?s.renderer:'';
 const soft=s.software===true||SOFT.test(name),noGl2=s.webgl2===false;
 if(s.mobile===true){const weak=soft||noGl2||(cpu!=null&&cpu>T[3])||(mem!=null&&mem<=2);
  if(weak){why.push(soft?'소프트웨어 그리기':noGl2?'WebGL2 없음':mem!=null&&mem<=2?'메모리 '+mem+'GB':'계산 '+Math.round(cpu)+'ms');return{step:1,why};}
  why.push('휴대폰: 자동(낮음에서 시작해 넉넉하면 올림)');return{step:'auto',why};}
 let step=5;
 if(cpu!=null){step=cpu<=T[0]?5:cpu<=T[1]?4:cpu<=T[2]?3:cpu<=T[3]?2:1;why.push('계산 '+(Math.round(cpu*10)/10)+'ms');}else why.push('계산 속도 모름');
 const cap=(v,t)=>{if(v<step){step=v;why.push(t);}};
 if(soft)cap(1,'소프트웨어 그리기');if(noGl2)cap(1,'WebGL2 없음');
 if(mem!=null){if(mem<=2)cap(2,'메모리 '+mem+'GB');else if(mem<=4)cap(3,'메모리 '+mem+'GB');}
 if(cores!=null&&cores<=2)cap(3,'코어 '+cores+'개');
 if(raf!=null&&raf>CFG.slowRafMs)cap(3,'화면 주기 '+Math.round(raf)+'ms');
 if(px!=null&&px>=CFG.bigPixels&&INTEGRATED.test(name)&&!DISCRETE.test(name))cap(4,'내장 그래픽 + 큰 화면');
 return{step,why};}
// ---- 측정 ----
// 스크립트 그리기 흉내: 그리기 명령 객체 6만 개를 만들고 깊이순으로 정렬해 훑는다(게임 장면 기록·정렬과 같은 종류의 일).
function work(){const n=60000,a=new Array(n);let s=0;
 for(let i=0;i<n;i++){const x=Math.sin(i*.37)*500,y=Math.cos(i*.11)*300,c=Math.cos(i*.01),sn=Math.sin(i*.01);a[i]={k:i%7,z:y+x*.001,m:[c,sn,-sn,c,x,y],p:'s'+(i%97)};}
 a.sort((p,q)=>p.z-q.z);for(let i=0;i<n;i++){const m=a[i].m;s+=m[0]*m[4]+m[2]*m[5]+a[i].p.length;}return s;}
function bench(o={}){const now=typeof o.now==='function'?o.now:()=>performance.now(),runs=Math.max(1,Math.min(12,o.runs|0||CFG.benchRuns));let best=null;
 for(let i=0;i<runs;i++){let d=null;try{const t0=now();if(!o.now)work();d=now()-t0;}catch(e){fail(e);}
  if(typeof d==='number'&&Number.isFinite(d)&&d>0&&(best===null||d<best))best=d;}
 return best;}
function gpuInfo(){const out={webgl2:false,renderer:null,maxTexture:null};let gl=null;
 try{const c=document.createElement('canvas');c.width=c.height=1;
  try{gl=c.getContext('webgl2',{failIfMajorPerformanceCaveat:false,powerPreference:'high-performance'});}catch(_){gl=null;}
  if(gl)out.webgl2=true;else{try{gl=c.getContext('webgl');}catch(_){gl=null;}}
  if(gl){try{const e=gl.getExtension('WEBGL_debug_renderer_info');const r=e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):null;if(typeof r==='string'&&r)out.renderer=r.slice(0,160);}catch(_){}
   try{const m=gl.getParameter(gl.MAX_TEXTURE_SIZE);if(num(m))out.maxTexture=m;}catch(_){}
   try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch(_){}}}catch(e){fail(e);}
 return out;}
const METHOD=3;// R1532·R1535: 재는 법이 바뀌면 올린다(옛 저장 결과를 버림)
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function rafMedian(){return new Promise(res=>{const gaps=[];let last=null,done=false;
 const end=()=>{if(done)return;done=true;if(gaps.length<5)return res({ms:null,seen:gaps.length>0});gaps.sort((a,b)=>a-b);res({ms:gaps[Math.floor(gaps.length/2)],seen:true});};
 const tick=t=>{if(done)return;if(last!==null&&t>last)gaps.push(t-last);last=t;if(gaps.length>=CFG.rafFrames)end();else requestAnimationFrame(tick);};
 try{if(typeof requestAnimationFrame!=='function'||document.hidden)return res({ms:null,seen:false});requestAnimationFrame(tick);}catch(_){return res({ms:null,seen:false});}
 setTimeout(end,CFG.rafBudgetMs);});}
function device(){let mem=null,cores=null,px=null,dpr=1;
 try{mem=num(navigator.deviceMemory);}catch(_){}try{cores=num(navigator.hardwareConcurrency);}catch(_){}
 try{dpr=num(devicePixelRatio)||1;const w=num(screen.width),h=num(screen.height);if(w&&h)px=Math.round(w*dpr)*Math.round(h*dpr);}catch(_){}
 return{deviceMemory:mem,cores,pixels:px,dpr,mobile:mobile()};}
const sigOf=d=>[d.cores,d.deviceMemory,d.pixels,d.dpr,d.mobile?'m':'p'].join('|');
async function measure(){stats.measures++;const t0=Date.now(),d=device(),g=gpuInfo();let cpu=bench();
 const frames=await rafMedian(),raf=frames.ms;
 // R1532: 불러오기·다른 일과 겹친 순간의 값이 섞이므로, 5단계 문턱 안으로 들어올 때까지 쉬어 가며 더 잰다.
 do{const again=bench({runs:1});if(again!=null&&(cpu==null||again<cpu))cpu=again;if(cpu==null||cpu<=CFG.cpuSteps[0])break;await wait(CFG.spreadGapMs);}while(Date.now()-t0<CFG.spreadMs);
 const shaky=!frames.seen&&cpu!=null&&cpu>CFG.cpuSteps[0];// 화면이 한 번도 안 그려진 창: 브라우저가 계산도 늦춘다
 if(shaky)cpu=null;
 // 사용자 PC(RTX 4060 Ti·12스레드·16GB)는 차분히 재도 23~34ms 라 추정 문턱(18ms)을 못 넘었다. 전용 그래픽·8스레드·8GB 이상이면 가장 느린 문턱을 넘을 때만 계산값으로 낮춘다.
 //  (단계를 낮춰도 줄어드는 것은 주로 화면 배율·그림 크기이고, 실제로 느리면 R150 이 꾸밈 층을 끈다)
 const raw=cpu,strong=!d.mobile&&g.webgl2&&!!g.renderer&&DISCRETE.test(g.renderer)&&!SOFT.test(g.renderer)&&d.cores>=8&&d.deviceMemory>=8;
 if(strong&&cpu!=null&&cpu<=CFG.cpuSteps[3])cpu=Math.min(cpu,CFG.cpuSteps[0]);
 const s={cpuMs:cpu==null?null:Math.round(cpu*100)/100,rafMs:raf==null?null:Math.round(raf*100)/100,webgl2:g.webgl2,renderer:g.renderer,software:!!(g.renderer&&SOFT.test(g.renderer)),maxTexture:g.maxTexture,
  deviceMemory:d.deviceMemory,cores:d.cores,pixels:d.pixels,mobile:d.mobile};if(shaky)s.shaky=true;if(strong&&cpu!=null&&cpu>CFG.cpuSteps[3])s.busy=true;/* R1535 */if(raw!=null)s.cpuRawMs=Math.round(raw*100)/100;
 try{const q=window.__STORYWORLD_SPEC_PROBE_R1434_QA__;if(q&&q.signals&&typeof q.signals==='object')Object.assign(s,q.signals);}catch(_){}
 return s;}
// ---- 저장 ----
let saved={};try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');if(v&&typeof v==='object')saved=v;}catch(_){saved={};}
let on=saved.on!==false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(saved));}catch(_){}}
let automated=false;try{automated=!!navigator.webdriver;}catch(_){}
let forced=false;try{forced=/[?&]specprobe1434=1\b/.test(location.search||'');}catch(_){}
let status='idle',rec=null,why=[],signals=null,cached=false,tookMs=null,running=null;
const perf7=()=>{try{const p=window[P7];if(!p||typeof p.setStep!=='function'||typeof p.inspect!=='function')return null;return p.inspect().off?null:p;}catch(_){return null;}};
const dflt=()=>mobile()?'auto':5;
const mine=chosen=>saved.applied!=null&&chosen===saved.applied&&saved.user!==true;
// 판정 결과를 R1043 에 넣는다. force = 사람이 '다시 측정'을 눌렀다.
function decide(force){const p=perf7();if(!p){status='no-perf7';return;}
 let chosen=null;try{chosen=p.inspect().chosen;}catch(e){fail(e);}
 if(force)saved.user=false;
 else if(saved.user===true||(chosen!=null&&!mine(chosen))){status='user';return;}
 const d=dflt();
 try{if(rec===d&&chosen==null){saved.applied=null;status='default';}
  else{if(chosen!==rec){p.setStep(rec);stats.applies++;}saved.applied=rec;status=rec===d?'default':'applied';}}
 catch(e){fail(e);status='error';}}
// R1535: 부품이 좋은데 계산이 아주 느리게 나온 값(signals.busy)은 PC 가 그 순간 바빴을 가능성이 크다.
//  실측(사용자 PC RTX 4060 Ti): 바쁜 순간 65.2ms → 초저 단계가 7일 저장됐고, 조금 뒤 같은 창에서는 20.6ms(22초 동안 18~35ms)였다.
//  → 저장하지 않고(다음에 켤 때 다시 잼), 게임을 시작하기 전 첫 화면에 있는 동안 몇 번 더 잰다. 계속 느리면 낮은 단계 그대로.
let rechecks=0;
const canRecheck=()=>on&&saved.user!==true&&!document.hidden&&!(typeof started!=='undefined'&&started);
function again(){if(rechecks>=CFG.recheckMax)return;rechecks++;setTimeout(()=>{try{if(signals?.busy&&canRecheck()&&!(typeof loading!=='undefined'&&loading))run();}catch(e){fail(e);}},CFG.recheckMs);}
function run(o={}){if(running)return running;stats.runs++;
 if(!on){status='off';return Promise.resolve(inspect());}
 if(automated&&!forced&&!o.force){status='automated';return Promise.resolve(inspect());}
 let live=true;const job=(async()=>{const t0=Date.now();status='measuring';line();
  try{const sig=sigOf(device()),fresh=Number.isFinite(saved.at)&&Math.abs(Date.now()-saved.at)<CFG.cacheDays*86400000;
   if(!o.force&&fresh&&saved.method===METHOD&&saved.sig===sig&&saved.rec!=null&&saved.signals){cached=true;signals=saved.signals;rec=saved.rec;why=Array.isArray(saved.why)?saved.why:[];}
   else{cached=false;const s=await Promise.race([measure(),wait(CFG.maxMs-50).then(()=>null)]);
    signals=s||Object.assign({cpuMs:null,rafMs:null,webgl2:null,renderer:null},device());const c=classify(signals);rec=c.step;why=c.why;
    saved.sig=sig;saved.rec=rec;saved.why=why;saved.signals=signals;saved.method=METHOD;saved.at=signals.shaky||signals.busy?0:Date.now();}
   decide(!!o.force);saved.on=true;save();if(signals.busy)again();}
  catch(e){fail(e);status='error';}
  tookMs=Date.now()-t0;live=false;running=null;line();rowRefresh();return inspect();})();
 /* 저장 결과로 바로 끝나면(기다림 없음) 위 본문이 이 줄보다 먼저 끝난다 → 끝난 실행을 걸어 두지 않는다 */
 if(live)running=job;
 return job;}
const remeasure=()=>run({force:true});
function setEnabled(v){v=!!v;if(v===on&&v)return run();on=v;saved.on=v;
 if(!v){try{const p=perf7();if(p){const chosen=p.inspect().chosen,d=dflt();if(mine(chosen)){if(chosen!==d)p.setStep(d);saved.applied=d;}}}catch(e){fail(e);}
  status='off';save();line();rowRefresh();return Promise.resolve(inspect());}
 save();return run({force:false,fresh:true});}
// 설정에서 성능 단계를 사람이 누르면 그 뒤로는 덮지 않는다.
try{document.addEventListener('click',e=>{try{const b=e?.target?.closest?.('[data-r1043-step]');if(!b)return;saved.user=true;save();if(status!=='off')status='user';line();rowRefresh();}catch(x){fail(x);}},true);}catch(_){}
// ---- 표시: 첫 화면 한 줄 + 설정 한 줄 ----
function text(){const p=perf7();let cur=null;try{cur=p?p.step():null;}catch(_){}
 const nm=s=>s==='auto'?'자동':s+'단계'+(NAMES[s]?'('+NAMES[s]+')':'');
 if(status==='measuring')return '기기 사양을 재는 중…';
 if(status==='applied')return '사양 측정: 성능 '+nm(rec)+'로 시작합니다. 설정에서 바꿀 수 있어요.';
 if(status==='default')return '사양 측정: 기본 화질('+(rec==='auto'?'자동':rec+'단계 '+(NAMES[rec]||''))+') 그대로 시작합니다.';
 if(status==='user')return '직접 고른 성능 '+(cur!=null?nm(cur)+'를':'단계를')+' 유지합니다.'+(rec!=null?' 측정 추천은 '+nm(rec)+'.':'');
 if(status==='off')return '시작 전 사양 측정을 꺼 두었습니다.';
 return '';}
function css(){try{if(document.getElementById('specProbeR1434Css'))return;const s=document.createElement('style');s.id='specProbeR1434Css';
 s.textContent='#specProbeLineR1434{margin:10px 0 0;font-size:12px;line-height:1.5;opacity:.72;letter-spacing:.01em}#specProbeLineR1434:empty{display:none}'
 +'#specProbeRowR1434{display:flex;flex-wrap:wrap;gap:.4em .6em;align-items:center;flex-basis:100%;margin:.25em 0 0}#specProbeRowR1434 label{display:inline-flex;align-items:center;gap:.35em;margin:0}'
 +'#specProbeRowR1434 button{min-width:0}#specProbeRowR1434 .r1434-now{flex-basis:100%;font-size:.88em;opacity:.8}';document.head.appendChild(s);}catch(_){}}
function line(){try{/* 첫 화면: 지금은 R54·R1015 단추 상자(.hospitalStartButtons50), 엔진 원래 첫 화면은 #newBtn 줄 */
 const host=document.querySelector('#panel .hospitalStartButtons50')||document.getElementById('newBtn')?.closest?.('.actions');if(!host)return;css();
 let el=document.getElementById('specProbeLineR1434');if(!el){el=document.createElement('div');el.id='specProbeLineR1434';el.setAttribute('role','status');el.setAttribute('aria-live','polite');host.after(el);}
 const t=status==='user'||status==='off'||status==='automated'||status==='no-perf7'||status==='idle'||status==='error'?'':text();if(el.textContent!==t)el.textContent=t;}catch(e){fail(e);}}
function rowRefresh(){try{const row=document.getElementById('specProbeRowR1434');if(!row)return;const box=row.querySelector('input');if(box)box.checked=on;
 const n=row.querySelector('.r1434-now');if(n){let t=text();if(signals&&status!=='measuring'){const g=signals.renderer?String(signals.renderer).replace(/^ANGLE \((?:[^,]+, )?([^,]+?)(?: Direct3D.*| \(0x.*)?(?:,.*)?\)$/,'$1'):'';
   t+=' ('+[g,signals.cpuMs!=null?'계산 '+(signals.cpuRawMs??signals.cpuMs)+'ms':'',signals.deviceMemory?'메모리 '+signals.deviceMemory+'GB':'',signals.cores?'코어 '+signals.cores:''].filter(Boolean).join(' · ')+')';}n.textContent=t;}
 const b=row.querySelector('button');if(b)b.disabled=!on||status==='measuring';}catch(e){fail(e);}}
// 설정 줄은 R1043 '성능 단계' 줄 안에 둔다 — R1015(PC)·R142(휴대폰)가 간이설정의 첫 줄 말고는 '더 보기'로 접어 넣기 때문(끄는 칸이 접힌 곳에 숨으면 안 된다).
function build(){try{const quick=document.getElementById('quickSettingsR114');if(!quick)return;const host=document.getElementById('perf7RowR1043');
 let row=document.getElementById('specProbeRowR1434');if(row){if(host&&row.parentNode!==host)host.appendChild(row);return rowRefresh();}css();
 row=document.createElement('div');row.id='specProbeRowR1434';
 row.innerHTML='<label><input type="checkbox" id="specProbeOnR1434"> 시작할 때 사양을 재서 성능 단계 맞추기</label> <button type="button" id="specProbeRunR1434">다시 측정</button><span class="r1434-now" role="status"></span>';
 if(host)host.appendChild(row);else{row.className='r114-row';const h=quick.querySelector(':scope>h3');if(h)h.after(row);else quick.prepend(row);}
 row.querySelector('input').onchange=e=>{setEnabled(!!e.target.checked);};row.querySelector('button').onclick=()=>{remeasure();rowRefresh();};rowRefresh();}catch(e){fail(e);}}
function later(){build();try{queueMicrotask(build);}catch(_){}try{requestAnimationFrame(()=>{build();requestAnimationFrame(build);});}catch(_){}}
try{if(typeof showSettings==='function'){const b=showSettings;showSettings=function(...a){const r=b.apply(this,a);try{later();}catch(e){fail(e);}return r;};}}catch(e){fail(e);}
try{if(typeof showTitle==='function'){const b=showTitle;showTitle=function(...a){const r=b.apply(this,a);try{line();}catch(e){fail(e);}return r;};}}catch(e){fail(e);}
function inspect(){return{revision:REV,enabled:on,status,rec,why:why.slice(),signals:signals?{...signals}:null,cached,tookMs,automated,forced,applied:saved.applied??null,user:saved.user===true,
 stats:{...stats},lastError,presentationOnly:true,gameplayChanged:false};}
// ---- 시작: 첫 화면이 뜬 직후(게임 들어가기 전) 한 번 ----
function boot(){try{if(!on){status='off';return;}if(automated&&!forced){status='automated';return;}setTimeout(ready,CFG.startDelayMs);}catch(e){fail(e);}}
// R1532: 탭이 보이고 첫 화면 그림을 다 불러온 뒤에 잰다. 불러오기가 끝나지 않으면 loadWaitMs 뒤에는 그냥 잰다.
let waited=0;function ready(){try{
 if(document.hidden){const go=()=>{if(document.hidden)return;document.removeEventListener?.('visibilitychange',go);setTimeout(ready,CFG.startDelayMs);};document.addEventListener('visibilitychange',go);return;}
 if(typeof loading!=='undefined'&&loading&&waited<CFG.loadWaitMs){waited+=200;setTimeout(ready,200);return;}
 run();}catch(e){fail(e);}}
try{if(document.readyState==='complete')boot();else window.addEventListener('load',boot,{once:true});}catch(e){fail(e);}
window.__STORYWORLD_SPEC_PROBE_R1434__=Object.freeze({revision:REV,storageKey:KEY,config:CFG,classify,bench,run,remeasure,setEnabled,enabled:()=>on,build,inspect});
})();
