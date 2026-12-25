// R2380 이동 모션 전수(헤드리스 — 실기기·자연 플레이 검증 아님). 사용자 2026-12-25 "맨처음 뿌리보스등 모든몹과 보스들이 이동시에 이동모션이 제대로 나가지 않는문제".
//  지역마다 종류별 한 마리를 혼자 두고 영웅이 도망다니게 해서 진짜 AI 로 쫓게 하고, 화면에 실제로 남은 몸(2D 그림 칸·3D 동작)을 장면마다 적는다.
//  실행: OUT=x.jsonl DIM=on|off MODE=STORY|DREAM|SAMONG [ZONES=a,b FROM= STEP= SEC=7 FPS=30] SW_URL=… node move-census.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const E=process.env,OUT=E.OUT||'/tmp/w/move.jsonl',DIM=E.DIM||'on',MODE=E.MODE||'STORY',FROM=+E.FROM||0,STEP=+E.STEP||1,SEC=+E.SEC||7,FPS=+E.FPS||30,URL=E.SW_URL||'http://127.0.0.1:4410/m0/';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let p,ctx;
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:480,height:300}});
 await ctx.addInitScript(d=>{for(const [k,v] of Object.entries({'storyworld.r183.scene3d':'{"on":false}','storyworld.r790.npc':'{"on":false}','storyworld.r330.disaster':'0','storyworld.r369.poison':'{"on":false,"seen":true}','storyworld.r1396.mob3d':d}))localStorage.setItem(k,v);
  const r=window.requestAnimationFrame.bind(window),G=window.GATE9={hold:false,q:[]};window.requestAnimationFrame=f=>{if(G.hold){G.q.push(f);return 0;}return r(f);};window.hold9=v=>{G.hold=v;if(!v){const q=G.q;G.q=[];for(const f of q)r(f);}};},DIM);
 p=await ctx.newPage();p.__errs=[];p.on('pageerror',e=>p.__errs.push(String(e).slice(0,160)));
 await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:240000,noWaitAfter:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await p.evaluate(()=>{hurt=function(){return false;};window.__STORYWORLD_AUTO_A_R597__?.set?.(false);
  const nm=e=>String(e.name).replace(/\s*(후속 증원|증원|추격대)$/,'').replace(/\s+\d+$/,'');
  const OV=Object.keys(window).filter(k=>/^__STORYWORLD_MOB3D_R1\d+C?__$/i.test(k)&&window[k]?.inspect);
  const cmds=()=>window.__STORYWORLD_PHASE1__.controller.state.three;
  window.M9={key:e=>nm(e)+'|'+(e.nativeId||'')+'|'+(e.boss?'B':e.midboss?'M':''),
   // 한 장면을 그리는 길(덧씌우기 전부)만 태우고 화소는 그리지 않는다
   draw(e){const three=cmds(),S=three.commands,R=three.renderer,o=S.render,had=Object.prototype.hasOwnProperty.call(R,'render'),old=R.render;let got=[];M9.at=null;const ids=new Set(['enemy:'+e.id,'r248:mob:'+e.id]);
    S.render=function(cs){/* 화면에 몸을 세운 자리(그림 명령의 주인 자리): 덧씌우기가 2D 명령을 빼기 전에 읽는다 */for(const c of cs||[])if(c?.kind==='image'&&c.owner?.kind==='enemy'&&!c.owner.r350&&ids.has(String(c.owner.id))&&Number.isFinite(c.owner.x)){M9.at=[c.owner.x,c.owner.y];break;}const r=o.apply(this,arguments);for(const c of cs||[])if(c?.kind==='image'&&c.owner?.kind==='enemy'&&!c.owner.r350&&ids.has(String(c.owner.id)))got.push(c);return r;};R.render=()=>{};
    try{draw();}finally{S.render=o;if(had)R.render=old;else delete R.render;}return got;},
   d3(e){const A=window.__STORYWORLD_BOSS3D_R1590__,id=String(e.id);for(const k in A?.kinds||{})for(const x of ['','~1','~2']){const L=A.live(k+x);if(L?.quad?.visible&&L.eid===id)return ['b:'+k,L.pose,+(L.A?.t??0).toFixed(3),+(L.A?.speed??0).toFixed(2),+Math.hypot(L.x-e.x,L.y-e.y).toFixed(3),+(L.v||0).toFixed(2),+(L.mt||0).toFixed(3),+(L.yerr||0).toFixed(2)];}
    for(const k of OV){let I=[];try{I=window[k].inspect().instances||[];}catch(_){}for(const i of I)if(String(i.id)===id&&i.visible!==false)return [k.slice(20,-2)+':'+i.kind,i.pose,+(i.t??i.time??-1),+(i.speed??0)];}return null;},
   body(got){let best=null,ba=0;for(const k of got){const P=k.points;if(!P||P.length<4)continue;const s=String(k.sourcePath||k.image?.src||'');if(/pixelfx|\/fx[\/-]|effect|vfx|sigil|shadow|aura|smoke/i.test(s))continue;const a=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1])-(P[1][1]-P[0][1])*(P[3][0]-P[0][0]));if(a>ba){ba=a;best=k;}}if(!best)return null;const P=best.points,h=Math.abs(P[3][1]-P[0][1])||1;
    return [String(best.sourcePath||best.image?.src||'?').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').replace(/^.*assets\//,'')+'#'+(best.sourceRect||[]).map(Math.round).join(),+(Math.abs(P[1][0]-P[0][0])/h).toFixed(3),+((P[0][0]-P[3][0])/h).toFixed(3),+h.toFixed(1)];},
   free:(x,y,r=.45)=>!blocked(x,y,r,room),
   place(e){/* 가장 긴 곧은 길을 찾아 영웅과 몹을 둔다 */let best=null;const seeds=[{x:e.x,y:e.y},{x:e.homeX??e.x,y:e.homeY??e.y},{x:player.x,y:player.y},...M9.seeds];for(const s of seeds){if(!M9.free(s.x,s.y))continue;for(let a=0;a<16;a++){const c=Math.cos(a*Math.PI/8),q=Math.sin(a*Math.PI/8);let d=0;while(d<14&&M9.free(s.x+c*(d+.25),s.y+q*(d+.25)))d+=.25;if(!best||d>best.d)best={s,c,q,d};}if(best?.d>=13)break;}return best;},
   calm(){for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);player.hp=maxHP();for(const k of ['r58Bind','stun','stunned'])if(typeof player[k]==='number')player[k]=0;route.length=0;auto=guide=false;}};});}
await boot();
let jobs=await p.evaluate(M=>{const J=[];if(M==='SAMONG'){for(const [k,l] of Object.entries(window.__STORYWORLD_SAMONG_ZONES_R115__.chapters))for(const z of l)J.push({mode:M,ep:k,id:z.id});}else for(const id of Object.keys(regionById))if(!regionById[id].safe)J.push({mode:M,id});return J;},MODE);
if(E.ZONES){const Z=E.ZONES.split(',');jobs=jobs.filter(j=>Z.includes(j.id)||Z.includes(j.ep));}
const SEEN=new Set();const done=new Set(fs.existsSync(OUT)?fs.readFileSync(OUT,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)).filter(o=>!o.fail).map(o=>o.id):[]);
for(let i=FROM;i<jobs.length;i+=STEP){const j=jobs[i],t0=Date.now();if(done.has(j.id))continue;try{
 await p.evaluate(()=>hold9(false));
 if(MODE==='SAMONG')await p.evaluate(id=>window.__STORYWORLD_SAMONG_R103__.goZone(id),j.id);else await p.evaluate(([id,l])=>enterRegion(id,null,{layer:l,restore:true}),[j.id,MODE]);
 await p.waitForFunction(()=>!loading,null,{timeout:150000});for(let k=0;k<3;k++){await skip();await p.waitForTimeout(250);}
 const keys=(await p.evaluate(only=>{M9.L=new Map();M9.seeds=[];for(const e of room.enemies||[]){M9.seeds.push({x:e.x,y:e.y});if(!e.deadRecorded&&!e.r170Tower&&!e.r446Pillar&&!e.stationary&&!M9.L.has(M9.key(e)))M9.L.set(M9.key(e),e);}M9.home={x:player.x,y:player.y};return [...M9.L.keys()].filter(k=>!only||k.includes(only));},E.NAME||'')).filter(k=>{if(E.ALL)return true;const [n,,g]=k.split('|'),q=n.replace(/\s*우두머리$/,'').replace(/^중간보스 · /,'M ')+g;if(SEEN.has(q))return false;SEEN.add(q);return true;});/* 같은 이름·급은 한 번만(ALL=1 이면 모두) */
 const rows=[];for(const k of keys){
  const ready=await p.evaluate(k=>{const e=window.E9=M9.L.get(k);room.enemies=[e];e.spawnState='active';e.visible=true;e.graceUntil=0;e.deadRecorded=false;e.maxHp=1e9;e.hp=1e9;e.nav=[];if(e.boss||e.midboss){room.engaged=true;room.encounterStage='active';}
   const q=window.P9=M9.place(e);if(!q)return null;e.x=q.s.x;e.y=q.s.y;const d=Math.min(q.d,4);player.x=q.s.x+q.c*d;player.y=q.s.y+q.q*d;return {d:q.d,speed:e.speed,ai:e.ai};},k);
  if(!ready){rows.push({k,no:'자리'});continue;}
  /* 그림·모델을 받을 시간: 멈춘 채 몇 장면 그린다 */
  await p.evaluate(()=>{hold9(true);});let is3=null;for(let w=0;w<14;w++){is3=await p.evaluate(()=>{M9.calm();E9.cd=9;const x=E9.x,y=E9.y;for(let z=0;z<2;z++){tick(1/60);cameraTick(1/60);}E9.x=x;E9.y=y;M9.draw(E9);return !!M9.d3(E9);});if(is3||w>=(DIM==='on'?13:4))break;await p.waitForTimeout(180);}
  const r=await p.evaluate(([SEC,FPS,HIT])=>{const e=E9,q=P9,n=Math.round(SEC*FPS),out=[],L=Math.min(q.d,12);let u=Math.min(q.d,4),dir=1;const sub=Math.max(1,Math.round(60/FPS));room.enemies=[e];
   /* 영웅은 곧은 길을 따라 오가며 몹보다 조금 느리게 달아난다: 붙으면 때리고, 떨어지면 쫓는다 */const v=Math.max(1.2,Math.min(4,(e.speed||1.5)*.95));
   for(let i=0;i<n;i++){let ox=e.x,oy=e.y;const T0=time;for(let z=0;z<sub;z++){M9.calm();const g=(i+z/sub)/FPS,go=g<SEC*.5||(g*1.25)%2<1;/* 앞 절반은 내내 달아나고, 뒤 절반은 .8초씩 가다 서다 */if(go)u+=dir*v/FPS/sub;if(u>L-.3){dir=-1;}else if(u<.3)dir=1;player.x=q.s.x+q.c*u;player.y=q.s.y+q.q*u;player.invincible=0;const px=player.x,py=player.y;if(!room.enemies.includes(e))room.enemies.push(e);e.hp=Math.max(e.hp,e.maxHp*.9);if(HIT&&z===0&&i%Math.round(FPS*HIT)===0)try{hitEnemy(e,e.maxHp*.0005,{type:'t'});}catch(_){}tick(1/FPS/sub);cameraTick(1/FPS/sub);player.x=px;player.y=py;room.enemies=room.enemies.filter(x=>x===e);projectiles.length=0;hazards.length=0;}
    const got=M9.draw(e),d3=M9.d3(e),d2=M9.body(got),mv=Math.hypot(e.x-ox,e.y-oy)/Math.max(1e-4,time-T0);const own=window.__STORYWORLD_COMBAT_FLOW_R425__?.ownStep?.(e),ow=own&&time-own.t<.1?own.sp:null;const st=e.attack&&typeof e.attack==='object'?(e.attack.storyWorldPose5?'p5':'atk'):e.rangedWindup>0?'rw':e.r61Action?'r61':e.r1210?.mode?'r12':e.storyAttackState5&&time<e.storyAttackUntil5?'cast':e.hitTimer>0?'hit':e.r87?.mode||'';out.push([+time.toFixed(3),+mv.toFixed(2),st,d3,d2,e.state,e.moving?1:0,e.r1439Moving?1:0,e.r1439Sway||0,ow==null?null:+ow.toFixed(2),M9.at?+Math.hypot(M9.at[0]-e.x,M9.at[1]-e.y).toFixed(3):null,M9.at?[+M9.at[0].toFixed(3),+M9.at[1].toFixed(3)]:null]);}
   return out;},[SEC,FPS,+E.HIT||0]);
  /* 판정 */let lagN=0,lagMax=0,jumps=0,froze=0,pa=null;for(const s of r){const a=s[11],mv=s[1];if(a&&mv>.35&&mv<9){if(s[10]>.12)lagN++;if(s[10]>lagMax)lagMax=s[10];if(pa){const st=Math.hypot(a[0]-pa[0],a[1]-pa[1]),want=mv/FPS;if(st>want+.2)jumps++;if(st<want*.25)froze++;}}pa=a;}
  let prev2=null,run=0,maxRun=0,mvT=0,bad=0,none=0,pose={},src={},prev=null,st={},best=null,atkMove=0,rateHi=0,rateLo=0,walkN=0,hold=0,holds=[],dist=0,dT=0,cells=0,slow=0,acc=[9,-9,9,-9];const D=1/FPS;
  for(const s of r){const [t,mv,stt,d3,d2,,,,]=s;const id=d3?d3[0]+' '+d3[1]:d2?d2[0].split('#')[0]:'없음';const moving=mv>.35&&mv<9;
   if(moving&&!d3&&!d2)none++;
   let still;if(d3)still=!/walk|float|move/.test(d3[1]||'');else if(d2){const same=prev&&prev[4]&&!prev[3]&&prev[4][0]===d2[0];if(!same)acc=[9,-9,9,-9];acc[0]=Math.min(acc[0],d2[1]);acc[1]=Math.max(acc[1],d2[1]);acc[2]=Math.min(acc[2],d2[2]);acc[3]=Math.max(acc[3],d2[2]);still=!!same&&!(acc[1]-acc[0]>.02||acc[3]-acc[2]>.03);}else still=false;
   if(moving){if(stt&&stt!=='p5'){atkMove++;}else{mvT+=D;src[id]=(src[id]||0)+1;if(still){run+=D;bad+=D;if(run>maxRun){maxRun=run;best=[t,id,s[5],s[6],s[7],mv];}}else run=0;if(d3&&/walk/.test(d3[1])){walkN++;if(d3[3]>=1.89)rateHi++;if(d3[3]>0&&d3[3]<=.46)rateLo++;}}}else run=0;if(moving&&(!stt||stt==='p5')&&!d3&&d2){dist+=mv*D;dT+=D;if(prev2&&prev2!==d2[0]){cells++;if(hold>0)holds.push(hold);hold=0;}hold+=D;}else hold=0;prev2=d2?.[0];prev=s;}holds.sort((a,b)=>a-b);
  rows.push({k,...ready,is3:r.filter(s=>s[3]).length,n:r.length,mvT:+mvT.toFixed(2),bad:+bad.toFixed(2),maxRun:+maxRun.toFixed(2),best,none,atkMove,cells,dist:+dist.toFixed(2),dT:+dT.toFixed(2),holdMed:holds.length?+holds[holds.length>>1].toFixed(2):null,holdMax:holds.length?+holds.at(-1).toFixed(2):null,lagN,lagMax,jumps,froze,walkN,rateHi,rateLo,src,...(E.RAW?{raw:r}:{})});
 }
 fs.appendFileSync(OUT,JSON.stringify({...j,rows,ms:Date.now()-t0,errs:p.__errs.splice(0,4)})+'\n');console.error(i,j.id,rows.length,Date.now()-t0,rows.filter(r=>r.maxRun>.3||r.jumps||r.froze>2||r.mvT<.5||r.no).map(r=>r.k.split('|')[0]+(r.k.endsWith('B')?'(B)':r.k.endsWith('M')?'(M)':'')+' '+(r.no||`${r.bad}/${r.mvT} ${r.maxRun} ${r.best?.[1]} 뒤처짐${r.lagN}/${r.lagMax} 건너뜀${r.jumps} 멈춤${r.froze}`)).join(' ; '));
 }catch(e){console.error(i,j.id,'FAIL',String(e).split('\n')[0].slice(0,200));fs.appendFileSync(OUT,JSON.stringify({...j,fail:String(e).slice(0,200)})+'\n');await boot().catch(x=>console.error('reboot',String(x).split('\n')[0]));}}
await b.close();
