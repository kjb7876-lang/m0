// R1421 화면 반동·번쩍임 세기 설정 + R1422 스킬 선입력 0.15초 — 정적·CPU 검사(가짜 엔진에 오버레이를 올려 잰다). GPU·실기기·실플레이 아님.
//  사용자 2026-12-02 "안전하게 다 개선적용"(game-feel 6단계·input-systems 3절 이식).
//  완료 조건:
//  ① 연결: 원본 = runtime-text 사본, three-restore-r1413 바로 뒤 태그, runtime-inputs·공개 verify·CI 줄. R750 이 shake() 를 읽음.
//  ② 기본값(설정 없음): 그리는 동안 flash 그대로, R750 반동 그대로 — 지금과 같음.
//  ③ 번쩍임 0%·50%: 그리는 동안만 0·절반, 그린 뒤 원래 값(줄어드는 속도 그대로). 그리는 중 새로 정한 flash 는 남김. 안쪽 그리기가 예외를 던져도 되돌림.
//  ④ 반동 0%·50%: R750 translate 가 0('')·절반. 값 이상(150·-5·'x')은 0~100 으로 묶고 숫자 아니면 100.
//  ⑤ 선입력: 사람이 누른 Q·S·F 가 대기 0~0.15초 남았을 때 → 대기가 끝나는 프레임에 정확히 한 번. 0.15초 넘게 남았으면(0.16·0.3) 안 냄.
//     사람이 누르지 않은 호출(반자동)·끄기·협동·창 열림·쓰러짐·영웅 바뀜이면 안 냄. 두 번 눌러도 한 번. 실제로 나간 누름 뒤에는 기억 없음.
//     게임 시간이 멈춘 동안(히트스톱·느린 프레임) 실제 프레임이 많이 지나도 기억이 사라지지 않음. 게임 시간이 끝 한도를 넘으면 버림.
//  ⑥ W·E·R(z·x·c 논리 키): 남은 대기 0~0.15초면 준비되는 순간 __STORYWORLD_WER__.cast(slot) 한 번. 0.3초면 안 냄. 입력칸에서는 안 냄.
//  ⑦ 설정 창: '설정' 창을 열면 R420 '화면 밝기' 아래에 두 슬라이더·체크 1개, 바꾸면 저장됨.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..');
const checks=[];const ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});
const rd=p=>{try{return fs.readFileSync(path.join(R,p),'utf8');}catch(_){return '';}};
const FILE='feel-input-r1421.js',src=rd('client-source/'+FILE),r750=rd('client-source/hit-feel-r750.js');
ok('① overlay file exists',src.length>0);
ok('① runtime-text copy matches',src.length>0&&rd('runtime-text/'+FILE)===src);
const html=rd('runtime-text/index.html');
ok('① script tag right after three-restore-r1413 (engine draw/special/blink/ego/openPanel already defined, before R750)',html.includes('<script src="./three-restore-r1413.js"></script><script src="./feel-input-r1421.js"></script>'));
ok('① runtime-inputs lists it',rd('runtime-inputs.json').includes(FILE));
ok('① public verify expects it',(()=>{try{return fs.readFileSync(path.join(ROOT,'scripts','verify-r96-public.py'),'utf8').includes("'three-restore-r1413.js','"+FILE+"'");}catch(_){return false;}})());
ok('① CI runs this check',(()=>{try{return fs.readFileSync(path.join(ROOT,'.github','workflows','pages.yml'),'utf8').includes('node r96/qa/r1421/r1421-cpu-check.cjs');}catch(_){return false;}})());
ok('① R750 kick multiplies by __STORYWORLD_FEEL_R1421__.shake()',/current\(nowMs\(\)\)\*shakeScale\(\)/.test(r750)&&/__STORYWORLD_FEEL_R1421__\?\.shake/.test(r750));
// ---- 가짜 엔진 ----
function engine(o={}){
 const store=new Map(Object.entries(o.store||{}));const listeners={};const timers=[];const rafs=[];let now=1000;
 const el=id=>({id,style:{},children:[],classList:{contains:()=>false},parentNode:null,querySelector:()=>null});
 const sb={console,Math,JSON,Number,String,Object,Array,Map,WeakMap,Set,Date,Error,isFinite,RegExp,
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))},
  performance:{now:()=>now},
  setTimeout:(f)=>{timers.push(f);return timers.length;},
  requestAnimationFrame:(f)=>{rafs.push(f);return rafs.length;},
  addEventListener:(t,f,opt)=>{(listeners[t]||(listeners[t]=[])).push({f,capture:!!(opt===true||opt?.capture)});},
  started:true,modal:null,loading:false,time:10,flash:0,
  player:{hero:'hwando',hp:100,specialCD:0,blinkCD:0,egoCD:0,storyWER:{ready:{}}},
  calls:{special:0,blink:0,ego:0,wer:[]},seen:{flash:[]},
 };
 sb.window=sb;sb.globalThis=sb;
 // 엔진 동작 흉내: 대기 중이면 그냥 돌아감, 아니면 대기 설정
 sb.special=function(){if(!sb.started||sb.modal||sb.loading||sb.player.hp<=0||sb.player.specialCD>0)return;sb.player.specialCD=10;sb.calls.special++;};
 sb.blink=function(){if(!sb.started||sb.modal||sb.loading||sb.player.hp<=0||sb.player.blinkCD>0)return;sb.player.blinkCD=1.2;sb.calls.blink++;};
 sb.ego=function(){if(!sb.started||sb.modal||sb.loading||sb.player.hp<=0||sb.player.egoCD>0)return;sb.player.egoCD=6;sb.calls.ego++;};
 sb.draw=function(){sb.seen.flash.push(sb.flash);if(o.drawSets!==undefined)sb.flash=o.drawSets;if(o.drawThrows)throw new Error('inner');};
 // 실제 엔진처럼 W·E·R 은 키 처리기(버블 단계, R291 이 z·x·c 로 바꾼 뒤)가 시전한다 — R1422 는 기억한 키를 다시 보낸다(실제 엔진에서 API cast 는 준비돼도 false).
 sb.KeyboardEvent=function(type,init){Object.assign(this,init||{});this.type=type;};
 sb.dispatchEvent=ev=>{const e=Object.assign(ev,{target:ev.target||{tagName:'CANVAS'},repeat:false});for(const l of (listeners[ev.type]||[]))if(l.capture)l.f(e);for(const l of (listeners[ev.type]||[]))if(!l.capture)l.f(e);return true;};
 sb.addEventListener('keydown',ev=>{const slot={z:'w',x:'e',c:'r',w:'w',e:'e',r:'r'}[String(ev.key||'').toLowerCase()];if(slot&&!/INPUT|TEXTAREA/.test(ev.target?.tagName||''))sb.__STORYWORLD_WER__.cast(slot);});
 sb.__STORYWORLD_WER__={cast:slot=>{const p=sb.player,k=p.hero+':'+slot;if((p.storyWER.ready[k]||0)>sb.time)return false;p.storyWER.ready[k]=sb.time+8;sb.calls.wer.push(slot);return true;}};
 if(o.coop)sb.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};
 // 설정 창 DOM 흉내
 const panel={inner:'',nodes:{},querySelector(sel){return this.nodes[sel]||null;}};
 const bodyGot=[];const doc={activeElement:null,body:{tagName:'BODY',dispatchEvent:ev=>{bodyGot.push(ev.type);ev.target=doc.body;return sb.dispatchEvent(ev);}},getElementById:id=>id==='panel'?panel:null,createElement:()=>{const box={set innerHTML(h){box._h=h;},get firstElementChild(){return makeSection(box._h);}};return box;}};
 function makeSection(h){const inputs={};for(const m of h.matchAll(/<input type="(range|checkbox)" id="(\w+)"([^>]*)>/g)){const v=(m[3].match(/value="(\d+)"/)||[])[1];inputs[m[2]]={type:m[1],value:v,checked:/checked/.test(m[3]),ls:{},addEventListener(t,f){this.ls[t]=f;}};}
  const vals={};for(const m of h.matchAll(/<span class="r420-val" id="(\w+)">/g))vals[m[1]]={textContent:''};
  const sec={id:'feelR1421',html:h,inputs,querySelector:s=>inputs[s.slice(1)]||vals[s.slice(1)]||null};return sec;}
 const access={id:'accessR420',insertAdjacentElement:(pos,sec)=>{panel.nodes['#feelR1421']=sec;panel.inserted={pos,sec};}};
 sb.document=doc;
 sb.openPanel=function(h){sb.modal=true;panel.inner=h;if(/설정/.test(h)&&!o.noAccess)panel.nodes['#accessR420']=access;};
 vm.createContext(sb);vm.runInContext(src,sb,{filename:FILE});
 const fire=(type,ev={})=>{const e={type,target:{tagName:'CANVAS'},repeat:false,...ev};for(const l of (listeners[type]||[]))if(l.capture)l.f(e);for(const l of (listeners[type]||[]))if(!l.capture)l.f(e);};
 const flushTimers=()=>{while(timers.length)timers.shift()();};
 const press=(fn)=>{fire('pointerdown');fn();flushTimers();};// 터치 단추: capture 에서 사람 입력 표시 → 단추가 엔진 함수 부름 → 이벤트 끝
 const key=(k,ev={})=>{fire('keydown',{key:k,...ev});flushTimers();};
 const frame=(dt=1/60)=>{sb.time+=dt;const p=sb.player;for(const k of ['specialCD','blinkCD','egoCD'])p[k]=Math.max(0,p[k]-dt);sb.cdAfter={...p};const r=rafs.splice(0);for(const f of r)f();};
 return {sb,store,fire,press,key,frame,panel,flushTimers,rafs,bodyGot};}
const api=E=>E.sb.__STORYWORLD_FEEL_R1421__;
if(src){
 // ② 기본값
 {const E=engine();E.sb.flash=.12;E.sb.draw();ok('② default: draw sees the real flash (.12) and it is untouched after',E.sb.seen.flash[0]===.12&&E.sb.flash===.12,{seen:E.sb.seen.flash,after:E.sb.flash});
  ok('② default prefs 100/100/buffer on',JSON.stringify(api(E).inspect().prefs)==='{"shake":100,"flash":100,"buffer":true}');
  ok('② default shake() = 1 (R750 unchanged)',api(E).shake()===1);}
 // ③ 번쩍임
 for(const [v,want] of [[0,0],[50,.06]]){const E=engine({store:{'storyworld.r1421.feel':JSON.stringify({flash:v})}});E.sb.flash=.12;E.sb.draw();
  ok(`③ flash ${v}%: drawn at ${want}, restored to .12 afterwards`,Math.abs(E.sb.seen.flash[0]-want)<1e-12&&E.sb.flash===.12,{seen:E.sb.seen.flash,after:E.sb.flash});}
 {const E=engine({store:{'storyworld.r1421.feel':'{"flash":0}'},drawSets:.2});E.sb.flash=.12;E.sb.draw();ok('③ a new flash set during draw is kept',E.sb.flash===.2,{after:E.sb.flash});}
 {const E=engine({store:{'storyworld.r1421.feel':'{"flash":0}'},drawThrows:true});E.sb.flash=.12;let threw=false;try{E.sb.draw();}catch(_){threw=true;}ok('③ inner draw throws → flash restored, error propagates',threw&&E.sb.flash===.12);}
 {const E=engine({store:{'storyworld.r1421.feel':'{"flash":0}'}});E.sb.flash=0;E.sb.draw();ok('③ no flash active: nothing touched',E.sb.flash===0&&E.sb.seen.flash[0]===0);}
 // ④ 반동·값 묶기
 for(const [v,want] of [[0,0],[50,.5],[150,1],[-5,0],['x',1]]){const E=engine({store:{'storyworld.r1421.feel':JSON.stringify({shake:v})}});ok(`④ shake pref ${JSON.stringify(v)} → ${want}`,api(E).shake()===want,{got:api(E).shake()});}
 {// R750 실제 파일과 함께: 반동 크기가 세기에 비례
  function kickPeak(shake){const store=new Map([['storyworld.r1421.feel',JSON.stringify({shake})]]);let now=1000;const canv={game:{style:{}},'phase1-webgl':{style:{}},'combat-hud-r51':{style:{}}};
   const sb={console,Math,JSON,Number,String,Object,Array,Map,WeakMap,Set,Date,Error,isFinite,RegExp,localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))},performance:{now:()=>now},setTimeout:()=>0,
    document:{getElementById:id=>canv[id]||null},started:true,modal:null,loading:false,time:5,zoom:1,settings:{reducedMotion:false},flash:0,
    player:{hero:'lauren',x:10,y:10,hp:100,attackAnim:0,skillAnim:0,ultimateAnim:0,dashAnim:0,hurtAnim:0,guard:false},room:{enemies:[]},ctx:{save(){},restore(){},translate(){},getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),drawImage(){}},actorHeight:()=>54,project:(x,y)=>({x:(x-y)*20+300,y:(x+y)*10}),
    addEventListener(){},requestAnimationFrame(){}};
   sb.window=sb;sb.drawHero=function(){};sb.drawEffect=function(){};sb.hitEnemy=function(e,v){e.hp-=v;return true;};sb.draw=function(){};sb.special=sb.blink=sb.ego=function(){};
   vm.createContext(sb);vm.runInContext(src,sb);vm.runInContext(r750,sb);const e={x:13,y:10,hp:100};sb.hitEnemy(e,1);let peak=0;
   for(let t=1000;t<=1200;t+=5){now=t;sb.draw();const m=(canv.game.style.translate||'').match(/(-?[\d.]+)px (-?[\d.]+)px/);if(m)peak=Math.max(peak,Math.hypot(+m[1],+m[2]));}
   return {peak,style:canv.game.style.translate||''};}
  const a=kickPeak(100),b=kickPeak(50),c=kickPeak(0);
  ok('④ R750 kick at 100% unchanged scale (>0.8px)',a.peak>.8,{a});
  ok('④ R750 kick at 50% ≈ half',Math.abs(b.peak-a.peak/2)<.02,{a:a.peak,b:b.peak});
  ok('④ R750 kick at 0% = none, style cleared',c.peak===0&&c.style==='',{c});}
 // ⑤ 선입력 Q·S·F
 const run=(o,fnName,cdKey,cd0,opts={})=>{const E=engine(o);E.sb.player[cdKey]=cd0;const fn=()=>E.sb[fnName]();
  if(opts.nonUser)fn();else E.press(fn);if(opts.twice)E.press(fn);
  const at=[];let zero=-1;for(let i=0;i<60;i++){if(opts.beforeFrame)opts.beforeFrame(E,i);const c=E.sb.calls[fnName];E.frame(opts.dt??1/60);if(zero<0&&E.sb.cdAfter[cdKey]===0)zero=i;if(E.sb.calls[fnName]>c)at.push(i);}
  return {E,calls:E.sb.calls[fnName],at,zero};};
 for(const [fnName,cdKey] of [['special','specialCD'],['blink','blinkCD'],['ego','egoCD']]){
  for(const cd0 of [.15,.1,.02]){const r=run({},fnName,cdKey,cd0);
   ok(`⑤ ${fnName}: pressed with ${cd0}s left → fires exactly once, on the frame the cooldown ends`,r.calls===1&&r.at.length===1&&r.at[0]===r.zero,{at:r.at,zero:r.zero,calls:r.calls});}
  for(const cd0 of [.16,.3,2]){const r=run({},fnName,cdKey,cd0);ok(`⑤ ${fnName}: pressed with ${cd0}s left (> 0.15) → never fires by itself`,r.calls===0,{calls:r.calls});}
  {const r=run({},fnName,cdKey,0);ok(`⑤ ${fnName}: ready press fires immediately, nothing remembered`,r.calls===1&&r.at.length===0&&api(r.E).inspect().pending===null);}
  {const r=run({},fnName,cdKey,.1,{nonUser:true});ok(`⑤ ${fnName}: non-user call (auto/proc) is not buffered`,r.calls===0);}
  {const r=run({},fnName,cdKey,.1,{twice:true});ok(`⑤ ${fnName}: pressed twice → still once`,r.calls===1,{calls:r.calls});}
  {const r=run({store:{'storyworld.r1421.feel':'{"buffer":false}'}},fnName,cdKey,.1);ok(`⑤ ${fnName}: buffer off → not buffered`,r.calls===0);}
  {const r=run({coop:true},fnName,cdKey,.1);ok(`⑤ ${fnName}: co-op → not buffered`,r.calls===0);}
  {const r=run({},fnName,cdKey,.1,{beforeFrame:(E,i)=>{if(i===2)E.sb.modal={};}});ok(`⑤ ${fnName}: a window opens before ready → dropped (no cast behind the window, none after)`,r.calls===0&&api(r.E).inspect().pending===null);}
  {const r=run({},fnName,cdKey,.1,{beforeFrame:(E,i)=>{if(i===2)E.sb.player.hp=0;}});ok(`⑤ ${fnName}: hero down before ready → dropped`,r.calls===0);}
  {const r=run({},fnName,cdKey,.1,{beforeFrame:(E,i)=>{if(i===2)E.sb.player.hero='lauren';}});ok(`⑤ ${fnName}: hero switched → dropped`,r.calls===0);}
 }
 {// 게임 시간이 거의 멈춘 동안(히트스톱) 실제 프레임이 많이 지나도 사라지지 않음 → 게임 시간이 흐르면 나감
  const E=engine();E.sb.player.specialCD=.1;E.press(()=>E.sb.special());for(let i=0;i<200;i++)E.frame(1e-5);const mid=api(E).inspect().pending;for(let i=0;i<20;i++)E.frame(1/60);
  ok('⑤ hit-stop/slow frames: 200 real frames with frozen game time keep the press, then it fires once',!!mid&&E.sb.calls.special===1,{mid,calls:E.sb.calls.special});}
 {// 대기가 줄지 않는 이상한 경우: 게임 시간이 한도를 넘으면 버림
  const E=engine();E.sb.player.specialCD=.1;E.press(()=>E.sb.special());for(let i=0;i<30;i++){E.sb.time+=1/60;const r=E.rafs.splice(0);for(const f of r)f();}
  ok('⑤ cooldown never ends (frozen by something else) → dropped once game time passes cd+0.2s',E.sb.calls.special===0&&api(E).inspect().pending===null&&api(E).inspect().stats.expired===1,{st:api(E).inspect().stats});}
 {// 다른 기술을 누르면 마지막 것만
  const E=engine();E.sb.player.specialCD=.1;E.sb.player.blinkCD=.12;E.press(()=>E.sb.special());E.press(()=>E.sb.blink());for(let i=0;i<30;i++)E.frame();
  ok('⑤ newest press replaces the older one (Q then S → only S)',E.sb.calls.special===0&&E.sb.calls.blink===1,{calls:E.sb.calls});}
 {// 실제로 나간 누름 뒤에는 기억 없음
  const E=engine();E.sb.player.specialCD=.1;E.press(()=>E.sb.special());E.frame();E.frame();E.sb.player.specialCD=0;E.press(()=>E.sb.special());for(let i=0;i<30;i++)E.frame();
  ok('⑤ a real cast clears the memory (no extra cast later)',E.sb.calls.special===1,{calls:E.sb.calls.special});}
 {// 앞선 capture 처리기가 전파를 멈춰 이 파일의 capture 표시가 없어도, 처리 중인 이벤트(window.event)가 키·터치면 사람 입력 — 실제 엔진에서 확인된 경우
  const E=engine();E.sb.player.specialCD=.1;E.sb.event={type:'keydown'};E.sb.special();E.sb.event=undefined;for(let i=0;i<20;i++)E.frame();
  ok('⑤ user press seen through window.event (earlier capture handler stopped propagation)',E.sb.calls.special===1,{calls:E.sb.calls.special});
  const F=engine();F.sb.player.specialCD=.1;F.sb.event={type:'message'};F.sb.special();F.sb.event=undefined;for(let i=0;i<20;i++)F.frame();
  ok('⑤ non-input event (message/timer) is not a user press',F.sb.calls.special===0);}
 {// 나중 스크립트(영웅 오버레이)가 대기 중이면 안쪽을 안 부르고 돌아감 → load 뒤 가장 바깥을 한 번 더 감싸 잡는다(실제 엔진 환도 Q 에서 확인)
  const E=engine();const inner=E.sb.special;E.sb.special=function(){if(E.sb.player.specialCD>0)return;return inner.apply(this,arguments);};
  E.fire('load');E.flushTimers();E.sb.player.specialCD=.1;E.press(()=>E.sb.special());for(let i=0;i<20;i++)E.frame();
  ok('⑤ outer overlay that returns early during cooldown: still buffered once (outer wrap after load)',E.sb.calls.special===1,{calls:E.sb.calls.special});}
 // ⑥ W·E·R
 const wer=(rem,ev={},o={})=>{const E=engine(o);E.sb.player.storyWER.ready['hwando:w']=E.sb.time+rem;E.key('z',ev);for(let i=0;i<40;i++)E.frame();return E;};
 for(const rem of [.15,.05]){const E=wer(rem);ok(`⑥ W pressed with ${rem}s left → cast('w') once when ready`,JSON.stringify(E.sb.calls.wer)==='["w"]',{wer:E.sb.calls.wer});}
 // 느린 프레임(헤드리스·순간 끊김): 한 프레임이 창을 건너뛰어도 바로 앞 확인이 창 안이었으면 쓴다(.25초 늦음까지), 그보다 늦으면 버린다.
 {const E=engine();E.sb.player.storyWER.ready['hwando:w']=E.sb.time+.1;E.key('z');E.frame(.05);E.frame(.4);for(let i=0;i<5;i++)E.frame();ok('⑥ slow frame (one .4 s frame jumps past the window): W still cast once',JSON.stringify(E.sb.calls.wer)==='["w"]',{wer:E.sb.calls.wer});}
 {const E=engine();E.sb.player.storyWER.ready['hwando:w']=E.sb.time+.1;E.key('z');E.frame(.05);E.frame(1.2);for(let i=0;i<5;i++)E.frame();ok('⑥ very late (1.2 s frame) → not cast by the buffer',E.sb.calls.wer.length===0,{wer:E.sb.calls.wer});}
 {const E=engine();E.sb.player.blinkCD=.1;E.press(()=>E.sb.blink());E.frame(.05);E.frame(.4);for(let i=0;i<5;i++)E.frame();ok('⑤ slow frame: blink still fired once',E.sb.calls.blink===1,{calls:E.sb.calls.blink});}
 {const E=wer(.1);ok('⑥ re-sent key goes through the page (document.body), not window — real engine: R291 W→z runs in document capture',E.bodyGot.join()==='keydown,keyup'&&JSON.stringify(E.sb.calls.wer)==='["w"]',{got:E.bodyGot,wer:E.sb.calls.wer});}
 {// R291(나중에 실림)보다 먼저 키를 바꾸면 그 사이 처리기가 깨짐(CI gameplay: 포탈 C) → 이벤트 키는 그대로 두고 logical 로만 계산
  const E=engine();const MAP={w:'z',e:'x',r:'c',c:'e'};E.sb.__STORYWORLD_KEYS_R291__={translate:ev=>{const m=MAP[String(ev.key).toLowerCase()];if(m)ev.key=m;return ev;},logical:k=>MAP[String(k).toLowerCase()]||k};
  const keysSeen=[];E.sb.addEventListener('keydown',ev=>keysSeen.push(ev.key),true);// 나중 capture 처리기(R291 앞 포탈 등)가 받는 키
  E.sb.player.storyWER.ready['hwando:w']=E.sb.time+.1;E.fire('keydown',{key:'c',code:'KeyC'});E.fire('keydown',{key:'w',code:'KeyW'});for(let i=0;i<40;i++)E.frame();const seen=keysSeen[0];
  ok('⑥ physical C (portal) is not rewritten by this overlay; W still buffered via R291 logical',keysSeen.slice(0,2).join()==='c,w'&&api(E).inspect().stats.buffered===1,{keysSeen,st:api(E).inspect().stats});}
 // 회귀 검수(12-02): R137 두 손가락 회피는 그 누름 동안만 드래그 방향을 줌 → 터치 회피는 기억하지 않음(방향 뒤집힘 방지). 마우스·키 회피는 그대로.
 {const E=engine();E.sb.player.blinkCD=.1;E.fire('touchstart');E.sb.blink();E.flushTimers();for(let i=0;i<30;i++)E.frame();ok('⑤ touch blink (two-finger dodge) with .1 s left: not buffered (no later re-fire without the drag direction)',E.sb.calls.blink===0&&api(E).inspect().pending===null,{calls:E.sb.calls.blink});}
 {const E=engine();E.sb.player.blinkCD=.1;E.fire('pointerdown',{pointerType:'touch'});E.sb.blink();E.flushTimers();for(let i=0;i<30;i++)E.frame();ok('⑤ touch pointer blink: not buffered',E.sb.calls.blink===0);}
 {const E=engine();E.sb.player.specialCD=.1;E.fire('touchstart');E.sb.special();E.flushTimers();for(let i=0;i<30;i++)E.frame();ok('⑤ touch Q (no direction gesture) still buffered',E.sb.calls.special===1);}
 {const E=engine();E.sb.player.blinkCD=.1;E.fire('pointerdown',{pointerType:'mouse'});E.sb.blink();E.flushTimers();for(let i=0;i<30;i++)E.frame();ok('⑤ mouse-button blink still buffered once',E.sb.calls.blink===1);}
 {const E=wer(.3);ok('⑥ W with 0.3s left → no cast',E.sb.calls.wer.length===0);}
 {const E=wer(.1,{target:{tagName:'INPUT'}});ok('⑥ typing in an input box → no cast',E.sb.calls.wer.length===0);}
 {const E=wer(.1,{repeat:true});ok('⑥ key auto-repeat → not buffered',E.sb.calls.wer.length===0);}
 {const E=wer(.1,{},{store:{'storyworld.r1421.feel':'{"buffer":false}'}});ok('⑥ buffer off → no cast',E.sb.calls.wer.length===0);}
 {const E=engine();E.key('x');for(let i=0;i<10;i++)E.frame();ok('⑥ ready slot (no cooldown): nothing remembered, engine handler casts it itself exactly once',JSON.stringify(E.sb.calls.wer)==='["e"]'&&api(E).inspect().pending===null,{wer:E.sb.calls.wer});}
 // ⑦ 설정 창
 {const E=engine();E.sb.openPanel('<h2>설정</h2>');E.flushTimers();const r=E.rafs.splice(0);for(const f of r)f();const ins=E.panel.inserted;
  ok('⑦ settings window: section inserted after R420 brightness',!!ins&&ins.pos==='afterend'&&ins.sec.id==='feelR1421');
  if(ins){const I=ins.sec.inputs;ok('⑦ two sliders 0..100 + buffer checkbox',I.r1421Shake?.type==='range'&&I.r1421Flash?.type==='range'&&I.r1421Buffer?.type==='checkbox'&&/min="0" max="100"/.test(ins.sec.html));
   I.r1421Flash.value='30';I.r1421Flash.ls.input();I.r1421Buffer.checked=false;I.r1421Buffer.ls.change();
   const st=JSON.parse(E.store.get('storyworld.r1421.feel')||'{}');ok('⑦ changing them saves to storyworld.r1421.feel',st.flash===30&&st.buffer===false&&st.shake===100,{st});}}
 {const E=engine();E.sb.openPanel('<h2>지도</h2>');E.flushTimers();ok('⑦ other windows untouched',!E.panel.inserted);}
}
// ⑧ QA 손질(12-02 묶음61 QA): 폰에서 막대 손잡이 터치 영역 28~44px, 선입력 줄을 막대 줄과 같은 간격·정렬로.
{const sec=(src.match(/function sectionHTML\(\)\{return ([\s\S]*?);\}\n/)||[])[1]||'';
 const hs=[...sec.matchAll(/type="range"[^>]*style="[^"]*height:(\d+)px/g)].map(m=>+m[1]);ok('⑧ both sliders have a 28~44 px touch height',hs.length===2&&hs.every(h=>h>=28&&h<=44),{hs});
 const row=/<label class="r420-row" style="([^"]*)"><input type="checkbox" id="r1421Buffer"/.exec(sec);ok('⑧ buffer row uses the same gap (10px) and margin as the slider rows',!!row&&/gap:10px/.test(row[1])&&/margin:4px 0/.test(row[1]),{row:row&&row[1]});}
const fail=checks.filter(x=>!x.pass);for(const x of checks)console.log((x.pass?'PASS ':'FAIL ')+x.name+(x.pass?'':' '+JSON.stringify(x.detail||'')));
console.log(`R1421 ${checks.length-fail.length}/${checks.length}`);if(fail.length)process.exit(1);
