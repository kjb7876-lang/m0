// R3375 무한의 탑 완전 3D: 한 장면보다 짧게 톡 누른 입력이 사라지지 않는가 (실제 게임, 헤드리스)
//  쓰는 법: SW_URL=http://localhost:4410/m1/ node r96/qa/r3375/r3375-browser.mjs
//  장면 시계를 직접 몬다: 장면 길이 FR ms 사이 고르게 나눈 때에 D ms 동안 눌렀다 뗀다. 공격·기술은 재사용 대기가 돌기 시작했는지, 공명은 자세가 시작됐는지로 센다.
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
let bad=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)bad++;};
const b=await chromium.launch(),p=await (await b.newContext({viewport:{width:640,height:360}})).newPage(),errs=[];p.setDefaultTimeout(240000);p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
const url=new URL(process.env.SW_URL||'http://localhost:4410/m1/');url.searchParams.set('tower3d87','1');
await p.goto(url.href,{timeout:120000});await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading);
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading);await skip();
for(let i=0;i<30;i++){try{await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.enter({floor:9}));break;}catch(e){await p.waitForTimeout(1000);}}
await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';});await p.waitForTimeout(2000);
const r=await p.evaluate(async()=>{const T=window.__STORYWORLD_TOWER_FULL3D_R1487__,Q=T.qa;Q.heroInvuln(true);Q.freezeBoss(true);
 let clk=performance.now(),q=[],id=1;window.requestAnimationFrame=f=>{q.push([id,f]);return id++;};performance.now=()=>clk;const RR=window.__STORYWORLD_PHASE1__.controller.state.three.renderer,cv=RR.domElement;RR.render=()=>{};cv.requestPointerLock=()=>undefined;await new Promise(f=>setTimeout(f,300));
 const fr=dt=>{clk+=dt;const w=q;q=[];for(const v of w)v[1](clk);},st=()=>T.state(),rest=s=>{for(let t=0;t<s;t+=.043)fr(43);};
 const key=(k,c)=>on=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k,code:c,bubbles:true,cancelable:true}));
 const mouse=btn=>on=>cv.dispatchEvent(new MouseEvent(on?'mousedown':'mouseup',{button:btn,bubbles:true,cancelable:true,clientX:320,clientY:180}));
 const W={A:{kb:'kb',f:key('a','KeyA'),got:()=>st().cd.atk>.01,rest:.9},click:{kb:'mouse',f:mouse(0),got:()=>st().cd.atk>.01,rest:.9},D:{kb:'kb',f:key('d','KeyD'),got:()=>st().guardT>=0,rest:2.6},rclick:{kb:'mouse',f:mouse(2),got:()=>st().guardT>=0,rest:2.6},Q:{kb:'kb',f:key('q','KeyQ'),got:()=>st().cd.skill>.01,rest:7}};
 const out={tap:{},held:{}};
 for(const [k,w] of Object.entries(W)){Q.preset(w.kb);const N=k==='A'||k==='click'?20:6;
  for(const [FR,D] of [[43,5],[43,20],[43,30],[80,50],[16,8]]){let hit=0,stuck=0;for(let j=0;j<N;j++){rest(w.rest);const ph=(j+.5)/N*FR;let down=false,up=false,got=false;
    for(let f=1;f<=8;f++){const te=f*FR;if(!down&&ph<te){w.f(true);down=true;}if(down&&!up&&ph+D<te){w.f(false);up=true;}fr(FR);if(w.got())got=true;}
    if(got)hit++;const s=st();if(s.atk||s.held.guard||s.held.katk||s.held.mguard)stuck++;}
   out.tap[`${k} ${FR}/${D}`]={hit,N,stuck};}}
 // 회귀: 누르고 있으면 이어서 치고, 떼면 그 뒤로 더 치지 않는다
 for(const k of ['A','click']){const w=W[k];Q.preset(w.kb);rest(1);const swing=(s)=>{let n=0,last=st().cd.atk;for(let t=0;t<s;t+=.043){fr(43);const c=st().cd.atk;if(c>last+.01)n++;last=c;}return n;};w.f(true);const during=swing(2.2);w.f(false);const after=swing(1.5);out.held[k]={during,after};}
 // 경계: 한 장면 안에 눌렀다 떼고 일시정지 → 풀어도 공격하지 않는다. 한쪽을 누른 채 다른 쪽을 톡 눌러도 이어진다
 {Q.preset('kb');rest(1);W.A.f(true);W.A.f(false);T.setPause(true);fr(43);T.setPause(false);let hit=false;for(let i=0;i<6;i++){fr(43);if(st().cd.atk>.01)hit=true;}out.pause={hit,atk:st().atk};}
 {rest(1);W.A.f(true);fr(43);W.click.f(true);W.click.f(false);fr(43);fr(43);const on=st().atk;W.A.f(false);fr(43);fr(43);out.both={on,off:st().atk};}
 {rest(1);window.dispatchEvent(new Event('blur'));W.A.f(true);W.A.f(false);window.dispatchEvent(new Event('blur'));let hit=false;for(let i=0;i<6;i++){fr(43);if(st().cd.atk>.01)hit=true;}out.blur={hit};}
 out.err=T.inspect().lastError;return out;});
for(const [k,v] of Object.entries(r.tap))ok(v.hit===v.N&&!v.stuck,`톡 누름 ${k}ms(장면/누름): 모두 나가고 눌린 채 남지 않는다`,v);
for(const [k,v] of Object.entries(r.held))ok(v.during>=3&&v.after===0,`${k} 누르고 있으면 이어 치고, 떼면 멈춘다`,v);
ok(!r.pause.hit&&!r.pause.atk,'누르자마자 일시정지하면 풀어도 치지 않는다',r.pause);ok(r.both.on&&!r.both.off,'A 를 누른 채 클릭을 톡 해도 이어지고, A 를 떼면 멈춘다',r.both);ok(!r.blur.hit,'창을 벗어나면 남은 톡도 비운다',r.blur);
ok(!errs.length&&!r.err,'오류 없음',[errs,r.err]);console.log(JSON.stringify({checks:n,failed:bad}));await b.close();process.exit(bad?1:0);
