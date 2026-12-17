// R1489 측정(헤드리스·SwiftShader — 그래픽·실기기 검증 아님): 길잡이(자동 진행)로 놓아 둘 때 3D 영웅 몸이 이동 방향을 보는지.
//  사용자 2026-12-17 "히든에고영웅등 영웅들이 길잡이등으로 플레이할때 뒤나이상한곳을보고 움직이는버그".
//  프레임마다(그린 뒤) 이번 프레임 실제 변위의 화면 방향과 3D 몸(모델 앞 +Z)의 화면 방향 차이를 잰다.
//  HEROES=hwando,hwando:ego,... (형상: ego = 환도+R1046, persona = 로렌+R1113). SECS=게임 초. ZONES=dist00,...
import {chromium,boot,go} from '../r444/lib.mjs';
import fs from 'node:fs';
const HEROES=(process.env.HEROES||'hwando:ego,hwando,slayer,seoha,neon,lauren,lauren:persona,michaela,hunter,gunner').split(',');
const ZONES=(process.env.ZONES||'dist00').split(',');const SECS=+(process.env.SECS||25);
const LIM=+(process.env.LIM||45);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const {p}=await boot(b,{vp:{width:+(process.env.VW||480),height:+(process.env.VH||270)},init:{'storyworld.r1302.hwando3d':'on',...(process.env.INIT?JSON.parse(process.env.INIT):{})}});
const A=(f,a)=>p.evaluate(f,a);
await A(()=>{window.__r1489={
 fw(o){const r3=window.__STORYWORLD_PHASE1__.controller.state.three,T=r3.T;o.updateMatrixWorld(true);
  const pos=new T.Vector3().setFromMatrixPosition(o.matrixWorld),fw=new T.Vector3(0,0,1).transformDirection(o.matrixWorld),k=r3.projection.height/r3.projection.width;
  const a=pos.clone().project(r3.camera),b=pos.clone().addScaledVector(fw,1).project(r3.camera);return Math.atan2(-(b.y-a.y)*k,b.x-a.x);},
 parts(){const r3=window.__STORYWORLD_PHASE1__.controller.state.three;let m=null;r3.scene.traverse(o=>{if(/^r1305-[a-z]+-3d-model$/.test(o.name)&&o.parent?.visible)m=o;});return m?{m,g:m.parent}:null;},
 scr(dx,dy){const a=project(0,0),b=project(dx,dy);return Math.atan2(b.y-a.y,b.x-a.x);},
 diff(a,b){let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return Math.abs(d)*180/Math.PI;}};});
const report=[];let fail=0;
for(const Z of ZONES)for(const HH of HEROES){const [H,form]=HH.split(':');
 try{await go(p,Z);}catch(e){console.log('ZONE FAIL',Z,String(e).slice(0,160));continue;}
 await A(async ([h,form])=>{await ensureImages(heroPaths(h));player.hero=h;player.egoSovereignR1046=form==='ego';player.personaHeroR1113=form==='persona';player.hp=player.maxHp=1e9;player.invincible=9999;},[H,form]);
 const ok3d=await p.waitForFunction(()=>{const s=window.__STORYWORLD_HWANDO3D_R1302__?.inspect?.();return s?.ready&&s.shown;},null,{timeout:180000}).then(()=>true,()=>false);
 const r=await A(([secs,lim])=>new Promise(res=>{guide=true;const P=window.__r1489,t0=time,rows=[];let px=player.x,py=player.y,pt=time,f0=0;
  const w0=performance.now();
  const f=()=>requestAnimationFrame(()=>{if(modal&&typeof closePanel==='function'){try{closePanel(true);}catch(_){}}if(typeof storyScene!=='undefined'&&storyScene&&typeof advanceScene==='function'){try{advanceScene();}catch(_){}}try{const mx=player.x-px,my=player.y-py,dt=time-pt;px=player.x;py=player.y;pt=time;const q=P.parts();
   if(q&&dt>0&&Math.hypot(mx,my)/dt>.8&&Math.hypot(mx,my)<1.5){const mv=P.scr(mx,my),fm=P.fw(q.m),fg=P.fw(q.g),L=window.__STORYWORLD_FACE3D_R1314__?.inspect?.().last;
    const vx=+player.moveVX150||0,vy=+player.moveVY150||0;
    rows.push({t:+(time-t0).toFixed(2),e:+P.diff(fm,mv).toFixed(0),eg:+P.diff(fg,mv).toFixed(0),ev:Math.hypot(vx,vy)>.01?+P.diff(P.scr(vx,vy),mv).toFixed(0):null,
     mode:L?.mode,mv:!!player.moving,atk:+(+player.attackAnim||0).toFixed(2),sk:+(+player.skillAnim||0).toFixed(2),dash:+(+player.dashAnim||0).toFixed(2),dir:player.direction,cmd:command!=null,route:route.length,guide,hero:window.__STORYWORLD_HWANDO3D_R1302__?.inspect?.().hero,act:window.__STORYWORLD_HWANDO3D_R1302__?.inspect?.().action});}}catch(e){f0++;}
   if(time>t0+secs||performance.now()-w0>lim*1000)res({rows,guide,f0,st:window.__STORYWORLD_FACE3D_R1314__?.inspect?.(),w:window.__STORYWORLD_HERO_WALK3D_R1310__?.inspect?.()});else f();});f();}),[SECS,+(process.env.WALL||420)]);
 const o=r.rows,bad=o.filter(x=>x.e>LIM),by={},byAll={};
 for(const x of bad){const k=`${x.mode}|mv${x.mv}|atk${x.atk>0}|sk${x.sk>0}|dash${x.dash>0}|grp${x.eg>LIM}|vel${x.ev==null?'-':x.ev>LIM}`;by[k]=(by[k]||0)+1;}
 for(const x of o){const k=`${x.mode}|mv${x.mv}|atk${x.atk>0}`;byAll[k]=(byAll[k]||0)+1;}
 const rate=o.length?bad.length/o.length:0;let run=0,best=0,st=null,prev=null;
 for(const x of o){if(x.e>LIM){if(st===null||prev===null||x.t-prev>.25)st=x.t;best=Math.max(best,x.t-st);prev=x.t;}else{st=null;prev=null;}}
 const line={zone:Z,hero:HH,ok3d,shown:o[0]?.hero||null,frames:o.length,bad:bad.length,rate:+rate.toFixed(3),back:o.filter(x=>x.e>120).length,longest:+best.toFixed(2),gameSecs:o.length?o.at(-1).t:0,by,byAll,stillGuide:r.guide,errs:r.st?.errors,lastError:r.st?.lastError,sample:bad.slice(0,14)};
 report.push(line);console.log(JSON.stringify(line).slice(0,2400));
 if(o.length>=10&&(rate>.15||best>.6))fail++;
}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(report,null,1));
await b.close();console.log(fail?`RESULT FAIL ${fail}`:'RESULT PASS');process.exit(0);
