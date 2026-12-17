// R1492 측정(헤드리스·SwiftShader — 그래픽·실기기 검증 아님): 반자동(Space, auto 켜짐·길잡이 꺼짐)으로 방향키로 걸을 때
//  3D 영웅 몸·머리가 걷는 쪽을 보는지, 아니면 적(공격 대상) 한곳을 본 채 움직이는지.
//  사용자 2026-12-17 "그냥 모든영웅이 이동할때 반자동공격틀어서그런가 시선이 한곳에 고정되어서 이동하는느낌임".
//  프레임마다: 걷기 의도(누른 방향키·길 찾기 다음 지점) ↔ 3D 몸 앞 차이(ei, 판정 기준), 이번 프레임 실제 변위 ↔ 3D 몸 앞(+Z, 페르소나는 -Z) 화면 방향 차이(e),
//   가장 가까운 적 쪽 ↔ 몸 앞 차이(et), 머리 뼈 앞 ↔ 몸 앞 차이(eh, 고개만 돌아가는지).
//  걷기: 방향키 8방향을 WALK 초마다 바꿔 누른다(적 쪽·반대·옆 모두 지나가게). FIXES=off,on: R1491·R1492 고침 끄고/켜고.
//  TAP=1: 방향키 대신 화면 누르기 이동(엔진 commandMove: 5칸 앞 지점까지 길 찾기)으로 걷는다.
//  SWARM=1: 2.5초마다 살아 있는 적 6마리를 영웅 둘레 1.1칸에 모아 실제 겹침 풀기·공격·넉백이 걷기와 겹치게 한다(적이 몰린 싸움 흉내).
import {chromium,boot,go} from '../r444/lib.mjs';
import fs from 'node:fs';
const HEROES=(process.env.HEROES||'hwando:ego,hwando,slayer,seoha,neon,lauren,lauren:persona,michaela,hunter,gunner').split(',');
const ZONES=(process.env.ZONES||'dist00').split(',');const SECS=+(process.env.SECS||24),WALK=+(process.env.WALK||1.1);
const LIM=+(process.env.LIM||45),FIXES=(process.env.FIXES||'on').split(','),AUTO=process.env.AUTO!=='0',SWARM=process.env.SWARM==='1',TAP=process.env.TAP==='1';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const {p}=await boot(b,{vp:{width:+(process.env.VW||480),height:+(process.env.VH||270)},init:{'storyworld.r1302.hwando3d':'on',...(process.env.INIT?JSON.parse(process.env.INIT):{})}});
const A=(f,a)=>p.evaluate(f,a);
await A(()=>{window.__r1492={
 fw(o,flip){const r3=window.__STORYWORLD_PHASE1__.controller.state.three,T=r3.T;o.updateMatrixWorld(true);
  const pos=new T.Vector3().setFromMatrixPosition(o.matrixWorld),fw=new T.Vector3(0,0,flip?-1:1).transformDirection(o.matrixWorld),k=r3.projection.height/r3.projection.width;
  const a=pos.clone().project(r3.camera),b=pos.clone().addScaledVector(fw,1).project(r3.camera);return Math.atan2(-(b.y-a.y)*k,b.x-a.x);},
 parts(){const r3=window.__STORYWORLD_PHASE1__.controller.state.three;let m=null;r3.scene.traverse(o=>{if(/^r1305-[a-z]+-3d-model$/.test(o.name)&&o.parent?.visible)m=o;});
  if(!m)return null;let h=null;m.traverse(o=>{if(!h&&o.isBone&&/head/i.test(o.name))h=o;});return {m,g:m.parent,h};},
 scr(dx,dy){const a=project(0,0),b=project(dx,dy);return Math.atan2(b.y-a.y,b.x-a.x);},
 diff(a,b){let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return Math.abs(d)*180/Math.PI;},
 sdiff(a,b){let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d*180/Math.PI;}};});
const DIRS=[['ArrowRight'],['ArrowRight','ArrowDown'],['ArrowDown'],['ArrowDown','ArrowLeft'],['ArrowLeft'],['ArrowLeft','ArrowUp'],['ArrowUp'],['ArrowUp','ArrowRight']];
const report=[];let fail=0;
for(const Z of ZONES)for(const HH of HEROES)for(const FX of FIXES){const [H,form]=HH.split(':');
 try{await go(p,Z);}catch(e){console.log('ZONE FAIL',Z,String(e).slice(0,160));continue;}
 await A(async ([h,form])=>{await ensureImages(heroPaths(h));player.hero=h;player.egoSovereignR1046=form==='ego';player.personaHeroR1113=form==='persona';player.hp=player.maxHp=1e9;player.invincible=9999;},[H,form]);
 await A(fx=>{window.__STORYWORLD_SEMI_FACE_R1492__?.set?.(fx!=='off');window.__STORYWORLD_WALK_FACE_R1491__?.set?.(fx!=='off');},FX);
 const ok3d=await p.waitForFunction(()=>{const s=window.__STORYWORLD_HWANDO3D_R1302__?.inspect?.();return s?.ready&&s.shown;},null,{timeout:180000}).then(()=>true,()=>false);
 const r=await A(([secs,lim,flip,dirs,walk,autoOn,swarm,tap])=>new Promise(res=>{guide=false;auto=autoOn;route=[];command=null;const P=window.__r1492,t0=time,rows=[];let px=player.x,py=player.y,pt=time,f0=0,di=-1,sw=time;P.swarmed=0;
  const w0=performance.now();const press=i=>{for(const k of ['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'])keys.delete(k);if(tap){for(let j=0;j<8;j++){const a=((i+j)%8)*Math.PI/4;const pt={x:player.x+Math.cos(a)*5,y:player.y+Math.sin(a)*5};if(findPath(player,pt).length){commandMove(pt);return;}}return;}for(const k of dirs[i%dirs.length])keys.add(k);};
  const f=()=>requestAnimationFrame(()=>{if(modal&&typeof closePanel==='function'){try{closePanel(true);}catch(_){}}if(typeof storyScene!=='undefined'&&storyScene&&typeof advanceScene==='function'){try{advanceScene();}catch(_){}}
   guide=false;auto=autoOn;const ni=Math.floor((time-t0)/walk);if(ni!==di){di=ni;press(ni*3);}
   if(swarm&&time>=sw){sw=time+2.5;let k=0;for(const e of (room.enemies||[])){if(!e||!(e.hp>0)||e.boss)continue;const a=k/6*Math.PI*2+time;e.x=player.x+Math.cos(a)*1.1;e.y=player.y+Math.sin(a)*1.1;if(++k>=6)break;}P.swarmed=(P.swarmed||0)+k;}
   try{const mx=player.x-px,my=player.y-py,dt=time-pt;px=player.x;py=player.y;pt=time;const q=P.parts();
   if(q&&dt>0&&Math.hypot(mx,my)<1.5&&Math.hypot(mx,my)/dt>.8&&player.moving){const mv=P.scr(mx,my),fm=P.fw(q.m,flip);
    let ne=null,nd=1e9;for(const e of (room.enemies||[]))if(e&&e.hp>0){const d=Math.hypot(e.x-player.x,e.y-player.y);if(d<nd){nd=d;ne=e;}}
    const et=ne&&nd<9?+P.diff(fm,P.scr(ne.x-player.x,ne.y-player.y)).toFixed(0):null,em=ne&&nd<9?+P.diff(mv,P.scr(ne.x-player.x,ne.y-player.y)).toFixed(0):null;
    const sx=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0),sy=(keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0);let iv=null;if(Math.hypot(sx,sy)>.08)iv=P.scr(sx+2*sy,2*sy-sx);else if(route.length){const w=route[0];if(Math.hypot(w.x-player.x,w.y-player.y)>.05)iv=P.scr(w.x-player.x,w.y-player.y);}
    const ei=iv==null?null:+P.diff(fm,iv).toFixed(0),eh=q.h?+P.sdiff(P.fw(q.h),fm).toFixed(0):null,L=window.__STORYWORLD_FACE3D_R1314__?.inspect?.().last;
    rows.push({t:+(time-t0).toFixed(2),e:+P.diff(fm,mv).toFixed(0),ei,et,em,nd:+nd.toFixed(1),eh,mode:L?.mode,atk:+(+player.attackAnim||0).toFixed(2),sk:+(+player.skillAnim||0).toFixed(2),dash:+(+player.dashAnim||0).toFixed(2),dir:player.direction,
     vxy:[+(+player.moveVX150||0).toFixed(1),+(+player.moveVY150||0).toFixed(1)],act:window.__STORYWORLD_HWANDO3D_R1302__?.inspect?.().action,hero:window.__STORYWORLD_HWANDO3D_R1302__?.inspect?.().hero});}}catch(e){f0++;}
   if(time>t0+secs||performance.now()-w0>lim*1000){for(const k of ['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'])keys.delete(k);res({rows,f0,auto,guide,swarmed:P.swarmed,st:window.__STORYWORLD_FACE3D_R1314__?.inspect?.(),hb:!!P.parts()?.h,hname:P.parts()?.h?.name});}else f();});f();}),[SECS,+(process.env.WALL||420),H==='lauren'&&form==='persona',DIRS,WALK,AUTO,SWARM,TAP]);
 const o=r.rows.filter(x=>x.ei!=null),bad=o.filter(x=>x.ei>LIM),moveBad=r.rows.filter(x=>x.e>LIM).length,by={},byAll={};
 for(const x of bad){const k=`${x.mode}|atk${x.atk>0}|sk${x.sk>0}|dash${x.dash>0}|tgt${x.et==null?'-':x.et<30}`;by[k]=(by[k]||0)+1;}
 for(const x of o){const k=`${x.mode}|atk${x.atk>0}|sk${x.sk>0}`;byAll[k]=(byAll[k]||0)+1;}
 const away=o.filter(x=>x.em!=null&&x.em>90),awayBad=away.filter(x=>x.ei>LIM),locked=o.filter(x=>x.et!=null&&x.et<30&&x.ei>LIM);
 const hs=o.map(x=>x.eh).filter(v=>v!=null),hm=hs.length?hs.reduce((a,b)=>a+b,0)/hs.length:0,hsd=hs.length?Math.sqrt(hs.reduce((a,b)=>a+(b-hm)**2,0)/hs.length):0;
 const rate=o.length?bad.length/o.length:0;let run=0,best=0,st=null,prev=null;
 for(const x of o){if(x.ei>LIM){if(st===null||prev===null||x.t-prev>.25)st=x.t;best=Math.max(best,x.t-st);prev=x.t;}else{st=null;prev=null;}}
 const line={zone:Z,hero:HH,fix:FX,tap:TAP,auto:r.auto,swarmed:r.swarmed,ok3d,shown:o[0]?.hero||null,frames:o.length,bad:bad.length,rate:+rate.toFixed(3),lockedOnFoe:locked.length,awayFrames:away.length,awayBad:awayBad.length,
  back:o.filter(x=>x.ei>120).length,moveBad,longest:+best.toFixed(2),head:{bone:r.hname||null,mean:+hm.toFixed(0),sd:+hsd.toFixed(0)},by,byAll,errs:r.st?.errors,lastError:r.st?.lastError,sample:bad.slice(0,12)};
 report.push(line);console.log(JSON.stringify(line).slice(0,2600));
 if(FX!=='off'&&o.length>=10&&(rate>.15||best>.6))fail++;
}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(report,null,1));
await b.close();console.log(fail?`RESULT FAIL ${fail}`:'RESULT PASS');process.exit(0);
