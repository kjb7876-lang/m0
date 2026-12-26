// R2578 무기는 닿은 자리에서 멈칫한다: 피해가 들어간 장면에 칼·지팡이·손이 아직 과녁 앞에 있던 흠.
//  게임은 1/60초마다 셈하고, 화면은 그보다 드물게 그려진다(몹이 많으면 초당 20~30장). 게임이 누른 때부터 세는 시간과 몸이 세는 시간이 한 장면까지 어긋났고,
//  맞힌 순간의 멈칫(.05초)이 닿기 '전'의 시간까지 먹어서, 느린 화면에서는 무기가 .03~.08초 앞자리(칼끝으로 1m 안팎)에서 멈췄다가 뒤늦게 휘둘렸다.
// 게임과 똑같이 1/60초 셈으로 누름 표(R1552 의 swing)를 만들고 hero-motion 의 sense → hero-rig 로 몸을 움직여, 그려진 장면마다 보인 자세의 시각을 본다. SRC=폴더 로 고치기 전 코드를 견준다.
const fs=require('fs'),vm=require('vm'),path=require('path'),R=path.join(__dirname,'../..'),SRC=process.env.SRC||path.join(R,'client-source'),{abs,min,max,hypot}=Math;let n=0,bad=0;
const ok=(c,t,v)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+t+(v===undefined?'':' '+JSON.stringify(v)));},r3=v=>+v.toFixed(3);
const w={console,TextDecoder,TextEncoder,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem(){}},location:{search:'',href:'http://x/',hostname:'x'},document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({style:{},getContext:()=>null})},addEventListener(){},matchMedia:()=>({matches:false}),requestAnimationFrame:()=>0,setTimeout,clearTimeout,setInterval:()=>0,fetch:async()=>{throw Error('no net');},URL,URLSearchParams,Promise};w.window=w.globalThis=w.self=w;vm.createContext(w);
vm.runInContext('let player=null,route=[],command=null,time=0,settings={},room={enemies:[]};',w);for(const f of ['hero-rig-r1600.js','hero-look-r1600.js','hero-motion-r1600.js'])vm.runInContext(fs.readFileSync(SRC+'/'+f,'utf8'),w,{filename:f});
const X=w.__STORYWORLD_HERO_R1600__.pure,RIG=w.__STORYWORLD_HERO_RIG_R1600__,H=w.__STORYWORLD_HERO_LOOK_R1600__.HEROES,TICK=1/60;
const LEAD={slayer:.25,ego:.25,neon:.16,lauren:.16,seoha:.16,michaela:.16,persona:.16},NAME={slayer:'슬레이어',ego:'EGO',neon:'네온',lauren:'라우렌',seoha:'윤서하',michaela:'미카엘라',persona:'페르소나'};
const file={};const motion=id=>file[id]??=(()=>{const b=fs.readFileSync(path.join(R,'runtime-text/assets/r1600/'+id+'-motion.bin'));return RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));})();
const CD={slayer:.69,ego:.48,neon:.42,lauren:.54,seoha:.51,michaela:.49,persona:.54};
// skip = 화면 한 장에 셈 몇 번(1 = 60장, 2 = 30장, 3 = 20장, 4 = 15장). phase = 그리는 때가 셈과 어긋난 정도. o.target=false 면 헛침, o.early 면 게임이 그 초에 앞질러 때림
function play(id,skip,{phase=0,beats=5,cd=CD[id],target=true,early=0,tick=TICK}={}){const m=motion(id),rig=RIG.create(m.def,m,H[id].body||{}),M=X.memory(),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]},lead=min(LEAD[id],cd*.6);let t=10,shown=NaN,sw=null,cdLeft=0,anim=0,no=0,k=phase;const rows=[],tip=m.def.names.includes('Weapon')?[0,H[id].reach?.[1]??1,0]:null,b=[0,0,0];
 for(let i=0;i<Math.round((beats*cd+.9)/tick);i++){t+=tick;cdLeft=max(0,cdLeft-tick);anim=max(0,anim-tick);
  if(sw&&sw.hitAt===undefined&&t>=sw.at+(early||lead)-1e-6){sw.hitAt=t;cdLeft=max(.02,cd-(t-sw.at));anim=.12;}
  else if(i*tick>.35&&no<beats&&cdLeft<=0&&(!sw||sw.hitAt!==undefined)){sw={hero:id,at:t,lead,target:target?{id:1}:null};no++;cdLeft=lead+.05;anim=.24;}
  if(++k%skip)continue;const dt=shown===shown?t-shown:0;shown=t;
  const s={hero:id,now:t,x:0,y:0,hp:100,moving:false,attackCD:cdLeft,attackAnim:anim,skillAnim:0,specialCD:0,blinkCD:0,dashAnim:0,hurtAnim:0,guard:false,dancing:false,ready:{},combo:no,swing:sw&&{...sw},interval:cd,threat:true,onRoute:false,chasing:false},J=X.sense(M,s);I.attack=J.attack;I.calm=false;rig.step(dt,I);
  const q=rig.state;if(tip)rig.blade(b,tip[1]);rows.push({t,no,kind:q.kind,pose:q.kind==='attack'?rig.shotTime(q.t)-m.hit:NaN,hit:sw&&sw.hitAt!==undefined?t-sw.hitAt:NaN,due:sw?t-sw.at-lead:NaN,b:[...b]});}
 return{rows,lead,m,cd};}
const landed=r=>{const o=[];for(let k=1;k<=5;k++){const f=r.rows.find(x=>x.no===k&&x.hit>=0);if(f)o.push(f);}return o;};
const IDS=Object.keys(LEAD);
// ① 피해가 들어간 첫 장면의 자세 = 닿은 자세
for(const id of IDS){const v=[];for(const skip of [1,2,3,4])for(let p=0;p<skip;p++)for(const f of landed(play(id,skip,{phase:p})))v.push([60/skip,f.pose]);const lo=min(...v.map(x=>x[1])),hi=max(...v.map(x=>x[1])),per=[60,30,20,15].map(f=>r3(min(...v.filter(x=>x[0]===f).map(x=>x[1]))));ok(v.length>=40&&lo>=-.002&&hi<=.05,NAME[id]+': 맞힌 장면에 무기가 닿아 있다(초당 60·30·20·15장에서 가장 이른 자세, 초. 0 = 닿음)',per);}
// ② 멈칫하는 동안에는 닿은 자세에 머문다
for(const id of IDS){let far=0,cnt=0;for(const skip of [1,2,3])for(let p=0;p<skip;p++){const r=play(id,skip,{phase:p});for(const x of r.rows)if(x.hit>=0&&x.hit<=.034){cnt++;far=max(far,abs(x.pose));}}ok(cnt>20&&far<=.02+1e-9,NAME[id]+': 맞힌 뒤 .03초 동안 닿은 자세에서 .02초 넘게 벗어나지 않는다',r3(far));}
// ③ 멈칫의 길이는 그대로, 획은 다음 누름 전에 끝난다
for(const id of IDS){const v=[];for(const skip of [1,2,3]){const a=play(id,skip),b=play(id,skip,{target:false}),at=(r,k)=>{const f=r.rows.filter(x=>x.no===2&&x.hit>=.1&&x.hit<.14)[0];return f?.pose;};const x=at(a),y=at(b);if(x!==undefined&&y!==undefined)v.push(r3(y-x));}ok(v.length>=2&&v.every(d=>d>=.02&&d<=.075),NAME[id]+': 맞히면 헛쳤을 때보다 .02~.075초 늦다(멈칫은 그대로 있다)',v);}
// ④ 헛치면 멈칫 없이 닿은 뒤를 이어 간다
for(const id of IDS){const v=[1,2,3].flatMap(k=>landed(play(id,k,{target:false})).map(f=>f.pose));ok(v.every(x=>x>=-.002&&x<=.05),NAME[id]+': 헛쳐도 맞는 순간에 무기가 다 뻗어 있다',[r3(min(...v)),r3(max(...v))]);}
// ⑤ 앞질러 때린 때(적이 물러남·다른 피해로 죽음): 드는 자세에서 얼어붙거나 순간이동하지 않고, 휘둘러서 닿은 자리에서 멈칫한다
for(const id of IDS){let still=0,jump=0,stop=0;for(const skip of [1,2]){const e=LEAD[id]*.4,r=play(id,skip,{early:e});for(let i=1;i<r.rows.length;i++){const a=r.rows[i-1],b=r.rows[i];if(a.no!==b.no||a.kind!=='attack'||b.kind!=='attack')continue;const d=b.pose-a.pose,dt=b.t-a.t;if(b.pose<-.01){if(d<dt*.5)still++;jump=max(jump,d-dt*1.4);}else if(b.pose<.03&&d<dt*.5)stop++;}}ok(!still&&jump<.02&&stop>=2,NAME[id]+': 앞질러 때려도 드는 자세에서 안 멈추고, 닿은 자리에서 멈칫한다 [얼어붙은 장면, 건너뛴 초, 멈칫한 장면]',[still,r3(jump),stop]);}
// ⑥ 누른 장면부터 몸이 움직이고, 자세가 한 장면에 건너뛰지 않는다
for(const id of IDS){let late=0,jump=0;for(const skip of [1,2,3])for(let p=0;p<skip;p++){const r=play(id,skip,{phase:p});for(let i=1;i<r.rows.length;i++){const a=r.rows[i-1],b=r.rows[i];if(b.no>a.no)late=max(late,abs(b.due-(b.pose<0&&r.m.hit>=r.lead?b.pose*r.lead/r.m.hit:b.pose)));else if(a.kind==='attack'&&b.kind==='attack')jump=max(jump,(b.pose-a.pose)-(b.t-a.t)*max(1.35,2.05*r.m.hit/r.lead));}}ok(late<=.002&&jump<=.012,NAME[id]+': 몸의 시계가 게임의 시계와 맞고, 뒤늦게 따라잡느라 건너뛰지 않는다 [첫 장면의 어긋남, 건너뛴 초]',[r3(late),r3(jump)]);}
// ⑦ 빠른 공격(기민함을 다 올림)과 144장 화면, 옛 기록(나이를 안 적은 공격)
for(const id of IDS){const v=[1,2,3].flatMap(k=>landed(play(id,k,{cd:CD[id]*.65})).map(f=>f.pose));ok(v.length>=12&&min(...v)>=-.002&&max(...v)<=.05,NAME[id]+': 공격 간격이 35% 줄어도 맞힌 장면에 닿아 있다',[r3(min(...v)),r3(max(...v))]);}
{const v=IDS.flatMap(id=>landed(play(id,1,{tick:1/144})).map(f=>f.pose));ok(min(...v)>=-.002&&max(...v)<=.02,'셈이 1/144초여도 같다',[r3(min(...v)),r3(max(...v))]);}
{const m=motion('slayer'),rig=RIG.create(m.def,m,H.slayer.body||{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]};rig.step(1/60,I);I.attack={id:1,lead:.25,cd:.69};rig.step(1/60,I);const a=rig.state.t;ok(a<1e-9,'누른 때를 안 적은 공격(탑·군무·옛 검사)은 예전처럼 0초부터',a);}
console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);
