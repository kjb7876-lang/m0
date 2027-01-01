// R1818 공격·기술을 쓰다가 바로 걸으면 다리도 바로 달리는가 — 사용자 2026-12-24 "공격하다가 이동하면 이동모션안나가는거 같은데 해결해줘 동시에 작동하게".
//  실제 모델·동작·걷기 코드를 게임 순서로 돌려(sim.cjs, 그래픽 없음) 몸은 가는데 두 발이 몸에 붙어 끌려간 시간(굳음)과 두 발이 함께 미끄러진 시간(활주)을 잰다.
//  그냥 달릴 때: 굳음 0~33ms, 활주 83~150ms(두 발이 다 뜨는 정상 구간). 고치기 전: 때린 직후 걸으면 굳음 최대 367ms, 활주 최대 600ms(fail-first.txt).
//  먼저 python3 scripts/build-r96.py 로 site 를 만든 뒤: node r96/qa/r1818/r1818-cpu-check.cjs   (R1818_SRC=<예전 파일 폴더> 로 실패를 다시 볼 수 있다)
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{run,measure,snap,turned,interval,lead,ALL,NEW,OLD,V,pick,ROOT}=require('./sim.cjs');
// 영웅 하나씩 따로 띄워 코어 수만큼 한꺼번에 돈다(한 줄로 이으면 5분 넘게 걸린다). 하나만: R1818_PART=slayer node …  (영웅 이름들 또는 game, 쉼표로)
const PARTS=['slayer','hunter','seoha','neon','michaela','lauren','hwando','old:hwando','ego','gunner','persona','old:lauren','old:michaela','old:hunter','old:persona','old:ego','old:gunner','game'],PART=(process.env.R1818_PART||'').split(',').filter(Boolean),has=id=>PART.includes(id);
if(!PART.length){const {spawn}=require('node:child_process'),os=require('node:os'),out=[];let next=0,shown=0,n=0,bad=0;
 for(const id of ALL)if(!PARTS.includes(id))throw Error('빠진 영웅 '+id);
 const show=()=>{while(shown<PARTS.length&&out[shown]!==undefined){const t=out[shown],L=t.trim().split('\n');let r=null;try{r=JSON.parse(L[L.length-1]);}catch(_){}
  if(r&&r.n>0){console.log(L.slice(0,-1).join('\n'));n+=r.n;bad+=r.fail;}else{console.log(t+'\nFAIL '+PARTS[shown]+' 끝까지 돌지 못함');n++;bad++;}shown++;}
  if(shown===PARTS.length){console.log(JSON.stringify({n,fail:bad}));process.exitCode=bad?1:0;}};
 const go=()=>{if(next>=PARTS.length)return;const i=next++,c=spawn(process.execPath,[__filename],{env:{...process.env,R1818_PART:PARTS[i]}});let t='';c.stdout.on('data',d=>{t+=d;});c.stderr.on('data',d=>{t+=d;});c.on('close',()=>{out[i]=t;show();go();});};
 for(let k=0;k<Math.max(1,Math.min(4,os.availableParallelism()));k++)go();
 return;}
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const T=.5,GO=[V,0],fr=(t,fps)=>Math.round(t*fps),GLIDE=200,SNAP=45;
// 굳음 허용: 60fps 에서 3장면, 느린 화면에서는 2장면까지(잰 값이 장면 단위라서)
const STUCK=fps=>Math.max(50,Math.ceil(2e3/fps));
const judge=(rows,fps,SN=SNAP)=>{const m=measure(rows,fps),s=snap(rows,fps);return {bad:m.stuck>STUCK(fps)||m.glide>GLIDE||s.max>SN,굳음:m.stuck,활주:m.glide,꺾임:s.max};};
(async()=>{
 for(const id of ALL.filter(has)){
  for(const fps of [60,30,20]){
   const walk=judge(await run(id,fps,t=>t>=T?{move:GO}:{},1.5),fps);ok(!walk.bad,`${id} ${fps}fps 그냥 달리기(기준)`,walk);
   for(const d of [0,.05,.15,.26,.4]){const r=judge(await run(id,fps,(t,i)=>({attack:i===fr(T,fps),move:i>=fr(T+d,fps)?GO:null}),1.8),fps);ok(!r.bad,`${id} ${fps}fps 때리고 ${d*1e3}ms 뒤 이동: 다리가 바로 달림`,r);}
   for(const [nm,foe] of [['등 뒤',[-1.2,0]],['옆',[0,1.2]]])for(const d of [0,.15]){const r=judge(await run(id,fps,(t,i)=>({attack:i===fr(T,fps),foe,move:i>=fr(T+d,fps)?GO:null}),1.8),fps);ok(!r.bad,`${id} ${fps}fps ${nm} 적을 때리고 ${d*1e3}ms 뒤 떠남`,r);}
   const h=judge(await run(id,fps,(t,i)=>({attack:i>=fr(.3,fps)&&(i-fr(.3,fps))%fr(.69,fps)===0,move:t>=.9?GO:null}),3.2),fps);ok(!h.bad,`${id} ${fps}fps 공격을 누른 채 이동`,h);
   const w=judge(await run(id,fps,(t,i)=>({attack:i===fr(1,fps),move:t>=T?GO:null}),2),fps);ok(!w.bad,`${id} ${fps}fps 달리다가 때림`,w);
  }
  for(const fps of [60,30]){// 달리며 때리다가 멈춤: 다리가 한 장면에 튀지 않는다. 공격이 거의 끝날 때(0.27~0.32초) 멈추면 서는 동작이 끝나기 전에 공격이 먼저 끝난다
   for(const d of [.07,.12,.16,.2,.24,.27,.29,.32,.35,.4]){const s=snap(await run(id,fps,(t,i)=>({attack:i===fr(1,fps),move:t>=T&&i<fr(1+d,fps)?GO:null}),2),fps);ok(s.max<=SNAP,`${id} ${fps}fps 달리며 때리고 ${d*1e3}ms 뒤 멈춤: 다리가 안 튐`,s);}}
  // 달리며 때리다가 잠깐 멈췄다 다시 달림(이동 키를 끊어 누를 때). 예전 라우렌은 원래 공격 동작이 이때 골반을 60도 넘게 돌려 놓아 달리던 쪽으로 되돌아오는 각이 더 크다
  for(const [d,w] of [[.1,.1],[.2,.067],[.25,.034],[.3,.15],[.35,.1]]){const r=judge(await run(id,60,(t,i)=>({attack:i===fr(1,60),move:t>=T&&(i<fr(1+d,60)||i>=fr(1+d+w,60))?GO:null}),2),60,id==='old:lauren'?60:SNAP);ok(!r.bad,`${id} 달리며 때리고 ${d*1e3}ms 뒤 ${w*1e3}ms 만 멈췄다 다시 달림: 다리가 바로 달림`,r);}
  {// 제자리 공격은 그대로: 발이 달리지 않는다
   const r=await run(id,60,(t,i)=>({attack:i===fr(T,60)}),1.4);let far=0;for(const k of 'LR'){const X=r.slice(fr(T,60)-1).map(q=>q.feet[k]);far=Math.max(far,...X.map(p=>Math.hypot(p[0]-X[0][0],p[2]-X[0][2])));}ok(far<.75,`${id} 제자리 공격에서는 다리가 달리지 않음(발이 움직인 거리 m)`,+far.toFixed(2));}
  {// 때리고 걷다가 멈추면 다리도 멈춘다: 0.45초 뒤부터는 두 발이 함께 움직이지 않고, 끝에는 두 발 다 땅에 선다. 환도 새 몸은 선 지 1.1초 뒤 겨눔 자세로 한 발씩 고쳐 디디므로(R1581) 그 뒤까지 본다
   const r=await run(id,60,(t,i)=>({attack:i===fr(T,60),move:t>=T+.1&&t<T+.7?GO:null}),id==='hwando'?3.6:2.4),sp=(i,k)=>Math.hypot(r[i].feet[k][0]-r[i-1].feet[k][0],r[i].feet[k][2]-r[i-1].feet[k][2])*60;let v=0,both=0;for(let i=1;i<r.length;i++){const a=sp(i,'L'),b=sp(i,'R');if(i>r.length-20)v=Math.max(v,a,b);if(r[i].t>T+1.15&&Math.min(a,b)>.35)both++;}ok(v<.35&&!both,`${id} 멈추면 발도 멈춤(끝의 발 빠르기 m/초, 두 발이 함께 움직인 장면)`,[+v.toFixed(2),both]);}
 }
  // 슬레이어 Q(한 바퀴)·R(세 바퀴, R1608)과 EGO W(한 바퀴, R2061)는 몸째 도는 기술이다: 걸어도 풀리지 않고, 다리는 돌면서 딛는다
 const spins=(id,s)=>id==='slayer'&&(s==='Q'||s==='R')||id==='ego'&&s==='W';
 for(const id of NEW.filter(has)){
  for(const fps of [60,30,20])for(const s of ['Q','W','E','R'])for(const d of id==='slayer'&&s==='R'&&fps===60?[0,.1,.25,.5,.8]:[0,.1,.25]){const r=judge(await run(id,fps,(t,i)=>({skill:i===fr(T,fps)?s:null,move:i>=fr(T+d,fps)?GO:null}),d>.3?2.4:1.8),fps,spins(id,s)?60/* 제자리에서 돌기만 해도 43~46도: 다리가 몸과 함께 초당 900도 넘게 돈다 */:SNAP);ok(!r.bad,`${id} ${fps}fps ${s} 쓰고 ${d*1e3}ms 뒤 이동: 다리가 바로 달림`,r);}
  for(const s of ['Q','W','E','R']){const r=await run(id,60,(t,i)=>({skill:i===fr(T,60)?s:null,move:t>=T?GO:null}),1.2),k=r.filter(q=>q.t>=T+.03&&q.t<T+.3).map(q=>q.kind);const body=spins(id,s);ok(k.length>10&&k.every(q=>q===`skill:${s}`+(body?'':'+run')),`${id} 걸으며 ${s}: ${body?'온몸이 끝까지 돈다':'상체는 기술을 그대로 끝까지, 다리는 달리기'}`,[...new Set(k)]);
   const z=await run(id,60,(t,i)=>({skill:i===fr(T,60)?s:null}),1.0);ok(z.filter(q=>q.t>T+.03&&q.t<T+.3).every(q=>q.kind===`skill:${s}`),`${id} 제자리 ${s} 는 예전처럼 온몸으로`);}
  // 달리다가 기술: 도는 기술에서 상체가 하체와 반 바퀴 어긋나도 허리가 한 장면에 뒤집히지 않고, 발이 공중에서 땅으로 뚝 떨어지지 않는다
  for(const s of ['Q','W','E','R']){let w=0,y=0,at=null;for(const u of [0,.05,.1,.15,.2,.25,.3,.35,.4]){const r=await run(id,60,(t,i)=>({skill:i===fr(.6+u,60)?s:null,move:GO}),1.9);for(let i=2;i<r.length;i++){const a=r[i].waist,b=r[i-1].waist,g=2*Math.acos(Math.min(1,Math.abs(a.reduce((x,v,k)=>x+v*b[k],0))))*180/Math.PI;if(g>w){w=g;at=[u,+(r[i].t-.6-u).toFixed(2)];}for(const k of 'LR')y=Math.max(y,Math.abs(r[i].feet[k][1]-r[i-1].feet[k][1]));}}
   ok(w<45&&y<.2,`${id} 달리다가 ${s}: 허리가 뒤집히지 않고(한 장면 45도 안) 발이 뚝 떨어지지 않음(20cm 안)`,{허리:+w.toFixed(0),때:at,발:+y.toFixed(2)});}
  {// 몸째 도는 동작(제자리에서 가슴이 한 바퀴 가까이 도는 기술과 획)은 허리로 흉내 낼 수 없다. 기술은 걸으며 써도 몸이 끝까지 돌고, 도는 획 도중에 걸으면 몸이 되돌아 돌지 않는다. 그동안에도 발은 번갈아 딛는다
   const LIM=id==='slayer'?60:SNAP,at=.3,found=[];
   for(const s of ['Q','W','E','R']){if(turned(await run(id,60,(t,i)=>({skill:i===fr(T,60)?s:null}),1.8),T).up<300)continue;found.push(s);
    for(const fps of [60,30,20])for(const d of [-.35,-.3,-.25,-.2,-.1,0,.05,.1,.15,.2,.25,.3]){const r=await run(id,fps,(t,i)=>({skill:i===fr(T,fps)?s:null,move:i>=fr(T+d,fps)?GO:null}),2.4),q=turned(r,T),j=judge(r,fps,LIM);ok(q.up>=330&&q.dn<=100&&!j.bad,`${id} ${fps}fps ${d<0?'달리다가 '+s:s+' 쓰고 '+d*1e3+'ms 뒤 이동'}: 몸이 한 바퀴를 끝까지 돌고 발은 딛는다`,{'돈 각':q.up,'되돌아온 각':q.dn,...j});}}
   for(const [CD,LEAD] of [[interval(id),lead(id)]/* 게임의 공격 간격 */,...(id==='slayer'?[]:[[.69,.25]])/* 느려졌을 때 */]){const combo=(k,fps,d)=>run(id,fps,(t,i)=>({attack:[...Array(k+1)].some((_,n)=>i===fr(at+n*CD,fps)),cd:CD,lead:LEAD,move:d!==null&&i>=fr(at+k*CD+d,fps)?GO:null}),at+k*CD+1.5);
    for(let k=0;k<8;k++){const st=turned(await combo(k,60,null),at+k*CD,at+(k+1)*CD+.2),s=st.up>=270?'dn':st.dn>=270?'up':null;if(!s)continue;if(!found.includes('획'+(k+1)))found.push('획'+(k+1));
     for(const fps of [60,30,20]){const own=Math.max(LIM,snap(await combo(k,fps,null),fps).max+1);/* 제자리에서 그 획을 그을 때 다리가 도는 만큼은 원래 동작이다 */
      for(const d of [0,.05,.1,.15,.2,.25,.3,.35,.4,.45,.5,.55,.6]){const r=await combo(k,fps,d),b=turned(r,at+k*CD+d)[s],j=judge(r,fps,own);ok(b<=125&&!j.bad,`${id} ${fps}fps 간격 ${CD}초 도는 ${k+1}번째 획을 긋고 ${Math.round(d*1e3)}ms 뒤 이동: 몸이 되돌아 돌지 않고 발은 딛는다`,{'되돌아온 각':b,...j,...(own>LIM?{'원래 동작의 꺾임':own}:{})});}}
     // 도는 도중에 잠깐 걷다 멈춰도 도는 몸이 한 장면에 건너뛰지 않는다
     for(const fps of [60,30]){const jerk=(r,t0)=>{let m=0;for(let i=1;i<r.length;i++)if(r[i].t>=t0-1e-6){const g=r[i].chest-r[i-1].chest;m=Math.max(m,Math.abs(g-360*Math.round(g/360))/(60/fps));}return Math.round(m);},t0=at+k*CD,own=jerk(await combo(k,fps,null),t0);
      for(const w of [.05,.1])for(const d of [.05,.1,.15,.2,.25,.3,.35]){const r=await run(id,fps,(t,i)=>({attack:[...Array(k+1)].some((_,n)=>i===fr(at+n*CD,fps)),cd:CD,lead:LEAD,move:i>=fr(t0+d,fps)&&i<fr(t0+d+w,fps)?GO:null}),t0+1.2),j=jerk(r,t0+d);ok(j<=own+12,`${id} ${fps}fps 간격 ${CD}초 도는 ${k+1}번째 획 ${Math.round(d*1e3)}ms 에 ${w*1e3}ms 만 걷고 멈춤: 도는 몸이 건너뛰지 않는다`,{'한 장면에 돈 각':j,'제자리에서':own});}}
     break;}}
   ok(id==='slayer'?found.includes('Q')&&found.includes('R')&&found.length===3:id==='ego'?found.includes('W')&&found.length===2:found.length===(id==='gunner'||id==='lauren'?0/* 소총은 도는 동작이 없다. 라우렌은 셋째 획이 적을 본 채 내리찍게 바뀌어 도는 획이 없어졌다(12-31 R4152) */:1),`${id} 도는 동작 찾음`,found);}
  for(const fps of [60,30,20]){// 막기(D): 막은 채 걸을 수 있다 → 상체는 막고 다리는 달린다
   for(const [nm,f] of [['막은 채 걷기 시작',(t,i)=>({guard:t>=T,move:i>=fr(T+.2,fps)?GO:null})],['달리다가 막기',(t,i)=>({guard:t>=1,move:t>=T?GO:null})],['막기를 풀고 계속 달리기',(t,i)=>({guard:t>=T&&t<1,move:t>=.7?GO:null})]]){const r=judge(await run(id,fps,f,1.8),fps);ok(!r.bad,`${id} ${fps}fps ${nm}: 다리가 바로 달림`,r);}}
  {const r=await run(id,60,(t,i)=>({guard:t>=T,move:t>=.8&&t<1.3?GO:null}),2),at=t=>r[fr(t,60)].kind;ok(at(.7)==='guard:Guard'&&at(1.1)==='guard:Guard+run'&&at(1.8)==='guard:Guard',`${id} 막는 자세는 걷는 동안에도, 멈춘 뒤에도 그대로`,[at(.7),at(1.1),at(1.8)]);}
  const dance=judge(await run(id,60,(t,i)=>({dance:t>=T&&t<1.7,attack:t>=T&&t<1.7&&(i-fr(T,60))%14===0,cd:.24,move:t>=T?GO:null}),2.2),60);ok(!dance.bad,`${id} 군무 중에 걸어도 다리가 달림`,dance);
 }
 if(has('game')){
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
 // 길을 따라 걷는 중(공격키를 누른 채이거나 길을 새로 짠 때) 길 점에 닿은 한 틱: 엔진은 그 틱에 '멈춤'을 알린다. 엔진의 실제 걷는 줄 + R1268 로 본다
 {const html=fs.readFileSync(path.join(ROOT,'r96/runtime-text/index.html'),'utf8'),a=html.indexOf('if(Math.hypot(v.x,v.y)<.01&&route.length){'),e='player.moving=Math.hypot(v.x,v.y)>0;',line=html.slice(a,html.indexOf(e,a)+e.length);if(a<0)throw Error('엔진 걷는 줄 없음');
  const game=()=>{const g={console,Math,JSON,Object,Number,String,Map,Set,Array,localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'complete'},addEventListener(){},setInterval:()=>0,clearInterval(){},time:0,log:[],room:{enemies:[]},player:{hero:'ego',x:0,y:0,moving:false,attackCD:0,hp:100}};g.window=g;vm.createContext(g);
   vm.runInContext(`var route=[],SPEED=${V},HOLD=false,v;const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),norm=(x,y)=>{const l=Math.hypot(x,y)||1;return{x:x/l,y:y/l};},moveActor=(p,x,y)=>{p.x+=x;p.y+=y;};function basicAttack(){if(player.attackCD>0)return;player.attackCD=.3;log.push({t:time,left:route.length});}
    function tick(dt){time+=dt;player.attackCD=Math.max(0,player.attackCD-dt);v={x:0,y:0};${line}if(player.moving)moveActor(player,v.x*SPEED*dt,v.y*SPEED*dt);if(HOLD)basicAttack();}`,g);vm.runInContext(fs.readFileSync(pick('still-attack-r1268.js'),'utf8'),g);return g;};
  const pts='[1,0,2,0,3,1,4,1,4,2,5,3,6,3,7,2,8,2,9,2,10,3,11,3]',walk=(dt,hold)=>{const g=game(),rows=[];vm.runInContext(`HOLD=${!!hold};{const q=${pts};for(let i=0;i<q.length;i+=2)route.push({x:q[i],y:q[i+1]});}`,g);for(let i=0;i<Math.round(4/dt);i++){const x=g.player.x,y=g.player.y;vm.runInContext(`tick(${dt})`,g);rows.push({d:[(g.player.x-x)/dt,(g.player.y-y)/dt],on:g.player.moving,left:g.route.length});}return{g,rows};};
  const w=walk(1/60),on=w.rows.filter(q=>q.left>0);ok(on.length>80&&on.every(q=>q.on),'길이 남은 동안은 이동 중 표시가 한 틱도 안 끊김',{틱:on.length,끊김:on.filter(q=>!q.on).length});
  ok(!w.rows[w.rows.length-1].on&&!w.rows.find(q=>q.left===0).on,'마지막 점에 닿은 틱에 바로 멈춤');
  const h=walk(1/60,true);ok(h.g.log.length>0&&h.g.log.every(q=>q.left===0),'공격키를 누른 채 길을 가도 길 중간에서 공격이 끼어들지 않고, 다 가면 바로 나감',h.g.log.slice(0,4));
  // 그 신호로 예전 몸을 움직이면 서기 자세가 걷기에 섞여 들지 않는다
  for(const id of OLD.filter(q=>!q.startsWith('old:')))for(const fps of [60,30]){const q=walk(1/fps).rows,r=await run(id,fps,(t,i)=>{const s=q[i-fr(.4,fps)];return s?{move:s.on||s.left||Math.hypot(...s.d)>1?s.d:null,signal:s.on}:{};},1.9),m=Math.max(...r.filter(x=>x.t>.75&&x.v>1).map(x=>x.idle));ok(m<.02,`${id} ${fps}fps 길을 따라 걷는 동안 서기 자세가 섞이지 않음`,+m.toFixed(2));}}
 // 연결
 for(const f of ['hero-walk-3d-r1310.js','hero-rig-r1600.js','hero-motion-r1600.js','still-attack-r1268.js']){const a=fs.readFileSync(path.join(ROOT,'r96/client-source',f));ok(a.equals(fs.readFileSync(path.join(ROOT,'r96/runtime-text',f))),'배포 사본 같음 '+f);}
 ok(/qa\/r1818\/r1818-cpu-check\.cjs/.test(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8')),'배포 검사 목록에 있음');
 }
 console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;
})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
