// R1818 공격·기술을 쓰다가 바로 걸으면 다리도 바로 달리는가 — 사용자 2026-12-24 "공격하다가 이동하면 이동모션안나가는거 같은데 해결해줘 동시에 작동하게".
//  실제 모델·동작·걷기 코드를 게임 순서로 돌려(sim.cjs, 그래픽 없음) 몸은 가는데 두 발이 몸에 붙어 끌려간 시간(굳음)과 두 발이 함께 미끄러진 시간(활주)을 잰다.
//  그냥 달릴 때: 굳음 0~33ms, 활주 83~150ms(두 발이 다 뜨는 정상 구간). 고치기 전: 때린 직후 걸으면 굳음 최대 367ms, 활주 최대 600ms(fail-first.txt).
//  먼저 python3 scripts/build-r96.py 로 site 를 만든 뒤: node r96/qa/r1818/r1818-cpu-check.cjs   (R1818_SRC=<예전 파일 폴더> 로 실패를 다시 볼 수 있다)
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{run,measure,snap,ALL,NEW,V,pick,ROOT}=require('./sim.cjs');
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const T=.5,GO=[V,0],fr=(t,fps)=>Math.round(t*fps),GLIDE=200,SNAP=45;
// 굳음 허용: 60fps 에서 3장면, 느린 화면에서는 2장면까지(잰 값이 장면 단위라서)
const STUCK=fps=>Math.max(50,Math.ceil(2e3/fps));
const judge=(rows,fps)=>{const m=measure(rows,fps),s=snap(rows,fps);return {bad:m.stuck>STUCK(fps)||m.glide>GLIDE||s.max>SNAP,굳음:m.stuck,활주:m.glide,꺾임:s.max};};
(async()=>{
 for(const id of ALL){
  for(const fps of [60,30,20]){
   const walk=judge(await run(id,fps,t=>t>=T?{move:GO}:{},1.5),fps);ok(!walk.bad,`${id} ${fps}fps 그냥 달리기(기준)`,walk);
   for(const d of [0,.05,.15,.26,.4]){const r=judge(await run(id,fps,(t,i)=>({attack:i===fr(T,fps),move:i>=fr(T+d,fps)?GO:null}),1.8),fps);ok(!r.bad,`${id} ${fps}fps 때리고 ${d*1e3}ms 뒤 이동: 다리가 바로 달림`,r);}
   for(const [nm,foe] of [['등 뒤',[-1.2,0]],['옆',[0,1.2]]])for(const d of [0,.15]){const r=judge(await run(id,fps,(t,i)=>({attack:i===fr(T,fps),foe,move:i>=fr(T+d,fps)?GO:null}),1.8),fps);ok(!r.bad,`${id} ${fps}fps ${nm} 적을 때리고 ${d*1e3}ms 뒤 떠남`,r);}
   const h=judge(await run(id,fps,(t,i)=>({attack:i>=fr(.3,fps)&&(i-fr(.3,fps))%fr(.69,fps)===0,move:t>=.9?GO:null}),3.2),fps);ok(!h.bad,`${id} ${fps}fps 공격을 누른 채 이동`,h);
   const w=judge(await run(id,fps,(t,i)=>({attack:i===fr(1,fps),move:t>=T?GO:null}),2),fps);ok(!w.bad,`${id} ${fps}fps 달리다가 때림`,w);
  }
  for(const fps of [60,30]){// 달리며 때리다가 멈춤: 다리가 한 장면에 튀지 않는다
   for(const d of [.07,.2,.35]){const s=snap(await run(id,fps,(t,i)=>({attack:i===fr(1,fps),move:t>=T&&i<fr(1+d,fps)?GO:null}),2),fps);ok(s.max<=SNAP,`${id} ${fps}fps 달리며 때리고 ${d*1e3}ms 뒤 멈춤: 다리가 안 튐`,s);}}
  {// 제자리 공격은 그대로: 발이 달리지 않는다
   const r=await run(id,60,(t,i)=>({attack:i===fr(T,60)}),1.4);let far=0;for(const k of 'LR'){const X=r.slice(fr(T,60)-1).map(q=>q.feet[k]);far=Math.max(far,...X.map(p=>Math.hypot(p[0]-X[0][0],p[2]-X[0][2])));}ok(far<.75,`${id} 제자리 공격에서는 다리가 달리지 않음(발이 움직인 거리 m)`,+far.toFixed(2));}
  {// 때리고 걷다가 멈추면 다리도 멈춘다
   const r=await run(id,60,(t,i)=>({attack:i===fr(T,60),move:t>=T+.1&&t<T+.7?GO:null}),2.4),a=r.slice(-20);let v=0;for(let i=1;i<a.length;i++)for(const k of 'LR')v=Math.max(v,Math.hypot(a[i].feet[k][0]-a[i-1].feet[k][0],a[i].feet[k][2]-a[i-1].feet[k][2])*60);ok(v<.35,`${id} 멈추면 발도 멈춤(발 빠르기 m/초)`,+v.toFixed(2));}
 }
 for(const id of NEW){
  for(const fps of [60,30,20])for(const s of ['Q','W','E','R'])for(const d of [0,.1,.25]){const r=judge(await run(id,fps,(t,i)=>({skill:i===fr(T,fps)?s:null,move:i>=fr(T+d,fps)?GO:null}),1.8),fps);ok(!r.bad,`${id} ${fps}fps ${s} 쓰고 ${d*1e3}ms 뒤 이동: 다리가 바로 달림`,r);}
  for(const s of ['Q','W','E','R']){const r=await run(id,60,(t,i)=>({skill:i===fr(T,60)?s:null,move:t>=T?GO:null}),1.2),k=r.filter(q=>q.t>=T+.03&&q.t<T+.3).map(q=>q.kind);ok(k.length>10&&k.every(q=>q===`skill:${s}+run`),`${id} 걸으며 ${s}: 상체는 기술을 그대로 끝까지, 다리는 달리기`,[...new Set(k)]);
   const z=await run(id,60,(t,i)=>({skill:i===fr(T,60)?s:null}),1.0);ok(z.filter(q=>q.t>T+.03&&q.t<T+.3).every(q=>q.kind===`skill:${s}`),`${id} 제자리 ${s} 는 예전처럼 온몸으로`);}
  const dance=judge(await run(id,60,(t,i)=>({dance:t>=T&&t<1.7,attack:t>=T&&t<1.7&&(i-fr(T,60))%14===0,cd:.24,move:t>=T?GO:null}),2.2),60);ok(!dance.bad,`${id} 군무 중에 걸어도 다리가 달림`,dance);
 }
 // 게임 값 읽기(R1600 연결): 군무 걸음, 길 꺾임
 {const g={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Promise,Error,Array,Symbol,RegExp,Float32Array,Float64Array,requestAnimationFrame:()=>0,setInterval:()=>0,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem(){}},location:{search:''},fetch:async()=>({ok:false})};g.window=g;
  for(const f of ['hero-rig-r1600.js','hero-look-r1600.js','hero-motion-r1600.js'])vm.runInNewContext(fs.readFileSync(pick(f),'utf8'),g);const P=g.__STORYWORLD_HERO_R1600__.pure;
  const base={hero:'slayer',moving:false,hp:100,guard:false,attackAnim:0,attackCD:0,skillAnim:0,specialCD:0,blinkCD:0,dashAnim:0,hurtAnim:0,ready:{w:0,e:0,r:0},swing:null,dancing:false,foe:null,interval:.69,now:0,casts:null,threat:false};
  const seq=(...s)=>{const M=P.memory();return s.map((x,i)=>P.sense(M,{...base,now:1+i/60,...x}));};
  const d=seq({},{dancing:true,moving:true,attackAnim:.17},{dancing:true,moving:false,attackAnim:.16});ok(!d[1].moving&&d[1].stride===true&&!d[2].stride,'군무 중 걷는 동안만 다리 달림 신호(달리기 자세로 끌려가지는 않음)');
  const r=seq({moving:true,onRoute:true},{moving:false,onRoute:true},{moving:true,onRoute:true});ok(r.every(q=>q.moving),'길이 꺾이는 점에 닿은 한 장면에도 계속 달림');
  const s=seq({moving:true,onRoute:true},{moving:false,onRoute:false});ok(!s[1].moving,'마지막 점에 닿으면 바로 멈춤');
  const h=seq({moving:true,onRoute:true},...Array(12).fill({moving:false,onRoute:true}));ok(!h[h.length-1].moving,'길이 남았어도 실제로 멈춰 있으면(0.2초) 달리지 않음');
  const st=seq({moving:false,onRoute:true});ok(!st[0].moving,'걷기 전에는 길만 있다고 달리지 않음');}
 // 연결
 for(const f of ['hero-walk-3d-r1310.js','hero-rig-r1600.js','hero-motion-r1600.js']){const a=fs.readFileSync(path.join(ROOT,'r96/client-source',f));ok(a.equals(fs.readFileSync(path.join(ROOT,'r96/runtime-text',f))),'배포 사본 같음 '+f);}
 ok(/qa\/r1818\/r1818-cpu-check\.cjs/.test(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8')),'배포 검사 목록에 있음');
 console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;
})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
