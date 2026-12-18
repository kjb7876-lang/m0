// R1491 측정(헤드리스·SwiftShader — 그래픽·실기기 검증 아님): 길잡이(자동 진행)로 놓아 둘 때 3D 영웅 몸이 이동 방향을 보는지.
//  사용자 2026-12-17 "히든에고영웅등 영웅들이 길잡이등으로 플레이할때 뒤나이상한곳을보고 움직이는버그".
//  프레임마다(그린 뒤) 이번 프레임 실제 변위의 화면 방향과 3D 몸(모델 앞 +Z)의 화면 방향 차이를 잰다.
//  R1491 고침 뒤: 몸(그려진 앞) ↔ 엔진 걷기 의도(그 tick 의 걷기 moveActor 합) 차이도 잰다. 페르소나 GLB 는 -Z 로 서 있고 R1310 이 뿌리를 180° 돌리므로 앞 = -Z.
//  CROWD=1: 겹침 풀기(separate3)가 걷는 쪽 반대로 적 둘이 미는 만큼(0.16칸/tick)을 1초 켜고 2초 끄기로 더한다(적이 몰린 상황 흉내).
//  FIXES=off,on: R1491 를 끄고/켜고 같은 조건에서 비교.
//  HEROES=hwando,hwando:ego,... (형상: ego = 환도+R1046, persona = 로렌+R1113). SECS=게임 초. ZONES=dist00,...
import {chromium,boot,go} from '../r444/lib.mjs';
import fs from 'node:fs';
const HEROES=(process.env.HEROES||'hwando:ego,hwando,slayer,seoha,neon,lauren,lauren:persona,michaela,hunter,gunner').split(',');
const ZONES=(process.env.ZONES||'dist00').split(',');const SECS=+(process.env.SECS||25);
const MINS=+(process.env.MINS||20),MAXX=+(process.env.MAXX||5);// R1494: 조건마다 각도 표본이 MINS 개는 모여야 판정한다(게임 시간 SECS 가 지나도 모자라면 SECS×MAXX 까지 더 돈다)
const LIM=+(process.env.LIM||45),CROWD=process.env.CROWD==='1',FIXES=(process.env.FIXES||'on').split(',');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const {p}=await boot(b,{vp:{width:+(process.env.VW||480),height:+(process.env.VH||270)},init:{'storyworld.r1302.hwando3d':'on',...(process.env.INIT?JSON.parse(process.env.INIT):{})}});
const A=(f,a)=>p.evaluate(f,a);
await A(()=>{window.__r1491={
 fw(o,flip){const r3=window.__STORYWORLD_PHASE1__.controller.state.three,T=r3.T;o.updateMatrixWorld(true);
  const pos=new T.Vector3().setFromMatrixPosition(o.matrixWorld),fw=new T.Vector3(0,0,flip?-1:1).transformDirection(o.matrixWorld),k=r3.projection.height/r3.projection.width;
  const a=pos.clone().project(r3.camera),b=pos.clone().addScaledVector(fw,1).project(r3.camera);return Math.atan2(-(b.y-a.y)*k,b.x-a.x);},
 parts(){const r3=window.__STORYWORLD_PHASE1__.controller.state.three;let m=null;r3.scene.traverse(o=>{if(/^r1305-[a-z]+-3d-model$/.test(o.name)&&o.parent?.visible)m=o;});return m?{m,g:m.parent}:null;},
 scr(dx,dy){const a=project(0,0),b=project(dx,dy);return Math.atan2(b.y-a.y,b.x-a.x);},
 intent:null,calls:[],crowd:false,push:0,lg:{n:0,off:0,leak:0},
 diff(a,b){let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return Math.abs(d)*180/Math.PI;}};});
await A(()=>{const P=window.__r1491,mv=moveActor,tk=tick,sep=separate3;let depth=0;
 moveActor=function(a,dx,dy){if(depth&&a===player)P.calls.push(+dx||0,+dy||0);return mv.apply(this,arguments);};
 tick=function(dt){if(depth)return tk.apply(this,arguments);depth=1;P.calls=[];const bx=player.x,by=player.y;try{return tk.apply(this,arguments);}finally{depth=0;if(player.moving&&dt>0){P.lg.n++;if(Math.hypot((+player.moveVX150||0)-(player.x-bx)/dt,(+player.moveVY150||0)-(player.y-by)/dt)>1e-3)P.lg.off++;if(window.__STORYWORLD_WALK_FACE_R1491__?.inspect?.().showing)P.lg.leak++;}const lim=SPEED*dt*1.06+.05;let sx=0,sy=0;for(let i=0;i<P.calls.length;i+=2){const d=Math.hypot(P.calls[i],P.calls[i+1]);if(d>1e-6&&d<=lim){sx+=P.calls[i];sy+=P.calls[i+1];}}P.intent=player.moving&&Math.hypot(sx,sy)>1e-6?{x:sx,y:sy,t:time}:null;}};
 separate3=function(){const r=sep.apply(this,arguments);if(P.crowd&&depth&&player.moving&&P.calls.length){const x=P.calls[P.calls.length-2],y=P.calls[P.calls.length-1],d=Math.hypot(x,y);if(d>1e-6&&d<1){player.x-=x/d*.16;player.y-=y/d*.16;P.push++;}}return r;};});
const report=[];let fail=0,short=0;
for(const Z of ZONES)for(const HH of HEROES)for(const FX of FIXES){const [H,form]=HH.split(':');
 try{await go(p,Z);}catch(e){console.log('ZONE FAIL',Z,HH,FX,String(e).slice(0,160));fail++;continue;}// R1494: 구역에 못 들어가면 실패
 await A(async ([h,form])=>{await ensureImages(heroPaths(h));player.hero=h;player.egoSovereignR1046=form==='ego';player.personaHeroR1113=form==='persona';player.hp=player.maxHp=1e9;player.invincible=9999;},[H,form]);
 await A(fx=>{window.__STORYWORLD_WALK_FACE_R1491__?.set(fx!=='off');},FX);
 const ok3d=await p.waitForFunction(()=>{const s=window.__STORYWORLD_HWANDO3D_R1302__?.inspect?.();return s?.ready&&s.shown;},null,{timeout:180000}).then(()=>true,()=>false);
 const r=await A(([secs,lim,crowd,flip,mins,maxx])=>new Promise(res=>{guide=true;const P=window.__r1491,t0=time,rows=[];P.push=0;P.cnt=0;P.lg={n:0,off:0,leak:0};const sh0=window.__STORYWORLD_WALK_FACE_R1491__?.inspect?.().shown||0;P.sh0=sh0;let px=player.x,py=player.y,pt=time,f0=0;
  const w0=performance.now();
  const f=()=>requestAnimationFrame(()=>{if(modal&&typeof closePanel==='function'){try{closePanel(true);}catch(_){}}if(typeof storyScene!=='undefined'&&storyScene&&typeof advanceScene==='function'){try{advanceScene();}catch(_){}}P.crowd=crowd&&((time-t0)%3)<1;try{const mx=player.x-px,my=player.y-py,dt=time-pt;px=player.x;py=player.y;pt=time;const q=P.parts();
   if(q&&dt>0&&Math.hypot(mx,my)<1.5&&(Math.hypot(mx,my)/dt>.8||(player.moving&&P.intent))){const mv=P.scr(mx,my),fm=P.fw(q.m,flip),fg=P.fw(q.g),it=P.intent&&time-P.intent.t<.2?P.intent:null,iv=it?P.scr(it.x,it.y):null,L=window.__STORYWORLD_FACE3D_R1314__?.inspect?.().last;
    const vx=+player.moveVX150||0,vy=+player.moveVY150||0;
    if(iv!=null)P.cnt=(P.cnt||0)+1;rows.push({t:+(time-t0).toFixed(2),e:+P.diff(fm,mv).toFixed(0),ei:iv==null?null:+P.diff(fm,iv).toFixed(0),pushed:iv==null?null:P.diff(mv,iv)>50,crowd:P.crowd,eg:+P.diff(fg,mv).toFixed(0),ev:Math.hypot(vx,vy)>.01?+P.diff(P.scr(vx,vy),mv).toFixed(0):null,
     mode:L?.mode,mv:!!player.moving,atk:+(+player.attackAnim||0).toFixed(2),sk:+(+player.skillAnim||0).toFixed(2),dash:+(+player.dashAnim||0).toFixed(2),dir:player.direction,cmd:command!=null,route:route.length,guide,hero:window.__STORYWORLD_HWANDO3D_R1302__?.inspect?.().hero,act:window.__STORYWORLD_HWANDO3D_R1302__?.inspect?.().action});}}catch(e){f0++;}
   if((time>t0+secs&&P.cnt>=mins)||time>t0+secs*maxx||performance.now()-w0>lim*1000)res({rows,guide,f0,push:P.push,lg:{...P.lg},shown:(window.__STORYWORLD_WALK_FACE_R1491__?.inspect?.().shown||0)-P.sh0,st:window.__STORYWORLD_FACE3D_R1314__?.inspect?.(),w:window.__STORYWORLD_HERO_WALK3D_R1310__?.inspect?.()});else f();});f();}),[SECS,+(process.env.WALL||420),CROWD,H==='lauren'&&form==='persona',MINS,MAXX]);
 await A(()=>{window.__r1491.crowd=false;window.__STORYWORLD_WALK_FACE_R1491__?.set(true);});
 const o=r.rows.filter(x=>x.ei!=null),bad=o.filter(x=>x.ei>LIM),by={},byAll={};const pushed=o.filter(x=>x.pushed),pushedBad=pushed.filter(x=>x.ei>LIM);
 for(const x of bad){const k=`${x.mode}|mv${x.mv}|atk${x.atk>0}|sk${x.sk>0}|dash${x.dash>0}|grp${x.eg>LIM}|vel${x.ev==null?'-':x.ev>LIM}`;by[k]=(by[k]||0)+1;}
 for(const x of o){const k=`${x.mode}|mv${x.mv}|atk${x.atk>0}`;byAll[k]=(byAll[k]||0)+1;}
 const rate=o.length?bad.length/o.length:0;let run=0,best=0,st=null,prev=null;
 for(const x of o){if(x.ei>LIM){if(st===null||prev===null||x.t-prev>.25)st=x.t;best=Math.max(best,x.t-st);prev=x.t;}else{st=null;prev=null;}}
 const logic=r.lg&&r.lg.n?+(r.lg.off/r.lg.n).toFixed(3):0;const line={zone:Z,hero:HH,fix:FX,crowd:CROWD,logicTicks:r.lg?.n||0,logicOff:logic,faceLeakTicks:r.lg?.leak||0,faceShown:r.shown||0,crowdPushes:r.push,pushedFrames:pushed.length,pushedBad:pushedBad.length,ok3d,shown:o[0]?.hero||null,frames:o.length,bad:bad.length,rate:+rate.toFixed(3),back:o.filter(x=>x.e>120).length,longest:+best.toFixed(2),gameSecs:o.length?o.at(-1).t:0,by,byAll,stillGuide:r.guide,errs:r.st?.errors,frameErrors:r.f0||0,lastError:r.st?.lastError,sample:bad.slice(0,14)};
 report.push(line);console.log(JSON.stringify(line).slice(0,2400));
 if(FX!=='off'&&(rate>.15||best>.6))fail++;
 // R1494(제미나이 76·79·81, Dots 75·80): 표본이 모자라거나 3D 가 안 떴거나 프레임 안에서 예외가 잡혔으면 '건너뜀'이 아니라 실패.
 if(FX!=='off'&&o.length<MINS){fail++;short++;console.log('TOO FEW SAMPLES',Z,HH,FX,o.length,'<',MINS);}
 if(FX==='off'&&o.length<MINS)console.log('LOW SAMPLES (reference only)',Z,HH,FX,o.length);
 if(!ok3d){fail++;console.log('NO 3D HERO',Z,HH,FX);}
 if(FX!=='off'&&(r.f0||0)>0){fail++;console.log('FRAME ERRORS',Z,HH,FX,r.f0);}
 if(FX!=='off'&&(+r.st?.errors||0)>0){fail++;console.log('FACE3D ERRORS',Z,HH,FX,r.st.errors);}
 // R1493: 게임 판정(바깥 tick 끝)에는 몸 방향 값이 끼어 있으면 안 된다. logicOff 는 다른 덧입힘 때문에 끈 쪽에도 있는 참고값.
 if(FX!=='off'&&(r.lg?.leak||0)>0){fail++;console.log('FACE LEAK INTO GAMEPLAY',Z,HH,r.lg.leak);}
}
const want=ZONES.length*HEROES.length*FIXES.length;if(report.length!==want){fail++;console.log('CASE COUNT',report.length,'!=',want);}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(report,null,1));
await b.close();console.log(fail?`RESULT FAIL ${fail}${fail===short?' (samples only)':''}`:'RESULT PASS');process.exit(!fail?0:fail===short?3:1);// R1494: 3 = 표본만 모자람(헤드리스가 느려진 경우) → 워크플로가 새 브라우저로 다시 잰다// R1493: 실패면 0 이 아니게 끝난다(제미나이 69번)
