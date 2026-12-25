// R1613 슬레이어 대검의 무게 — 달릴 때 칼이 몸에 붙은 막대처럼 따라오던 흠 고치기(#1668·#1746 심사 권고). 두 손·발·박자·판정은 그대로.
//  A 곧게 달리기: 칼끝이 뒤 어깨 쪽으로 기울고, 발이 닿은 바로 뒤마다 한 번씩 끄덕임   B 꺾기: 칼끝이 가던 쪽으로 늦게 밀렸다가 한 번 지나쳐 돌아옴
//  C 떠나기·서기   D 베기·기술·막기·쓰러짐에는 섞이지 않음   E 장면 수(20·30·60·144)와 순간이동·길이 0 인 장면   F 다른 영웅은 그대로
//  node r96/qa/r1613/r1613-weight-cpu-check.cjs   (옛 것으로 견주려면 SRC=<client-source 폴더> BIN=<slayer-motion.bin>)
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),PI=Math.PI,DEG=PI/180,{hypot,abs,max,min}=Math;
let n=0,bad=0;const ok=(c,m,v)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(v===undefined?'':' '+JSON.stringify(v)));},r1=x=>+x.toFixed(1),r2=x=>+x.toFixed(2);
const SRC=process.env.SRC||path.join(R,'client-source'),w={Math,Float64Array,Float32Array,Int16Array,Uint8Array,Object,Set,Map,JSON,TextDecoder,Error,Array,Number,console,performance};w.globalThis=w.window=w;w.THREE=new Proxy({},{get:()=>class{}});
for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(path.join(SRC,f),'utf8'),w);const RIG=w.__STORYWORLD_HERO_RIG_R1600__,HEROES=w.__STORYWORLD_HERO_LOOK_R1600__.HEROES;
const load=(id,f)=>{const b=fs.readFileSync(f||path.join(R,`runtime-text/assets/r1600/${id}-motion.bin`));return RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));},m=load('slayer',process.env.BIN),V=m.speed,B=HEROES.slayer.body||{};
const make=on=>RIG.create(m.def,m,on?B:{...B,heavy:null});
// 칼날 방향(손잡이 → 칼끝), 세계 기준
const blade=r=>{const a=[0,0,0],z=[0,0,0];r.blade(a,.10);r.blade(z,1.40);const d=z.map((v,i)=>v-a[i]),l=hypot(...d);return d.map(v=>v/l);};
const body=(d,y)=>{const c=Math.cos(y),s=Math.sin(y);return{f:s*d[0]+c*d[2],x:c*d[0]-s*d[2],u:d[1]};};
const between=(p,q)=>Math.acos(max(-1,min(1,p[0]*q[0]+p[1]*q[1]+p[2]*q[2])))/DEG;
// 게임처럼 몸은 임계 감쇠로 따라 돈다. 같은 줄거리를 무게가 있는 몸과 없는 몸(heavy:null)으로 나란히 돌려, 칼날 방향의 차이만 잰다
function play(sc,T,each,{dt=1/60,pair=true}={}){const a=make(true),b=pair?make(false):null,I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]};let yt=0,k=0,t=0;
 while(t<T-1e-9){while(k<sc.length&&sc[k][0]<=t+1e-9){const c=sc[k++][1];if(c.yaw!==undefined){yt=c.yaw;if(c.snap)I.yaw=yt;}for(const q of ['moving','vel','attack','skill','guard','dead','calm','x'])if(q in c)I[q]=c[q];}
  let d=yt-I.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));I.yaw+=d*min(1,dt*12);if(I.moving){I.x+=I.vel[0]*dt;I.z+=I.vel[1]*dt;}a.step(dt,I);b?.step(dt,I);t+=dt;const p=blade(a),q=b&&blade(b);each({t,a,b,I,p,q,d:b?between(p,q):0,v:q?p.map((v,i)=>v-q[i]):null});}return a;}
const go=(a,v=V)=>({moving:true,yaw:a,vel:[Math.sin(a)*v,Math.cos(a)*v]});

console.log('=== A 곧게 달리기 ===');
{const S=[];play([[0,{...go(0),snap:1}]],4,o=>{if(o.t<1.5)return;const q=body(o.p,o.I.yaw);S.push({t:o.t,ph:o.a.state.runT/m.clips.run.T,back:-Math.atan2(q.f,q.u)/DEG,c:o.a.feet.map(f=>f.mode==='down')});},{pair:false});
 const mean=S.reduce((s,o)=>s+o.back,0)/S.length,hi=max(...S.map(o=>o.back)),lo=min(...S.map(o=>o.back));
 ok(mean>=6&&mean<=14,'칼끝이 뒤 어깨 쪽으로 기울어 있음(평균 6~14도)',r1(mean));ok(hi>=10&&hi<=16,'가장 많이 기울 때 10~16도',r1(hi));ok(hi-lo>=6&&hi-lo<=12,'걸음마다 끄덕이는 폭(위아래 끝에서 끝까지) 6~12도',r1(hi-lo));
 const peak=[];for(let i=2;i<S.length-2;i++)if(S[i].back>S[i-1].back&&S[i].back>=S[i+1].back&&S[i].back>mean+1.2)peak.push(S[i].t);const gap=peak.slice(1).map((t,i)=>t-peak[i]);ok(peak.length>=6&&gap.every(g=>abs(g-m.clips.run.T/2)<.04),'한 걸음에 한 번씩(반 바퀴 .295초마다)',gap.map(r2).slice(0,6));
 const land=[];for(let i=1;i<S.length;i++)for(const k of [0,1])if(S[i].c[k]&&!S[i-1].c[k])land.push(S[i].t);const lag=peak.map(p=>min(...land.filter(l=>l<=p+1e-9).map(l=>p-l))).filter(x=>x<1);ok(lag.length>=6&&lag.every(x=>x>=.03&&x<=.15),'발이 닿고 .03~.15초 뒤에 칼끝이 가장 뒤로 처짐(닿는 순간이 아니라 뒤따라)',lag.map(r2).slice(0,6));}

console.log('=== B 꺾기 ===');
const turn=(deg,dt=1/60)=>{const a0=PI*.75,a1=a0+deg*DEG,T0=1.2,O=[];play([[0,{...go(a0),snap:1}],[T0,go(a1)]],3.4,o=>O.push({t:o.t-T0,d:o.d,v:o.v,sp:o.p}),{dt});const old=[Math.sin(a0)-Math.sin(a1),Math.cos(a0)-Math.cos(a1)],l=hypot(...old);for(const o of O)o.s=(o.v[0]*old[0]+o.v[2]*old[1])/l/DEG;return O;};
for(const deg of [90,-90,180]){const O=turn(deg),A=O.filter(o=>o.t>0),pk=A.reduce((x,o)=>o.d>x.d?o:x),late=A.filter(o=>o.t>pk.t),back=min(...late.map(o=>o.s)),rest=max(...A.filter(o=>o.t>1.1).map(o=>o.d)),str=max(...O.filter(o=>o.t<0&&o.t>-.4).map(o=>o.d));
 ok(pk.d>=7&&pk.d<=16,deg+'도: 칼끝이 7~16도 밀림',r1(pk.d));ok(pk.t>=.06&&pk.t<=.25,deg+'도: 꺾은 뒤 .06~.25초에 가장 많이(반 박 늦게)',r2(pk.t));ok(pk.s>=.8*pk.d,deg+'도: 밀리는 쪽은 가던 쪽',r1(pk.s));
 ok(back<=-.8&&back>=-6,deg+'도: 한 번 지나쳤다 돌아옴(반대쪽 .8~6도)',r1(back));ok(rest<=.8,deg+'도: 1.1초 뒤에는 잦아듦',r2(rest));ok(str<=.5,deg+'도: 곧게 달리는 동안에는 더 흔들지 않음',r2(str));
 const w1=max(...A.map((o,i)=>i?between(A[i-1].sp,o.sp):0)),jerk=max(...A.map((o,i)=>i?abs(o.d-A[i-1].d):0));ok(jerk<=3.5,deg+'도: 한 장면에 3.5도 넘게 튀지 않음',r2(jerk));}
{const s=[];for(let i=0;i<8;i++){const O=turn(i<4?90:-90);s.push(max(...O.filter(o=>o.t>0).map(o=>o.d)));}ok(max(...s)-min(...s)<1.5,'왼쪽·오른쪽 어느 쪽으로 꺾어도 같은 만큼',[r1(min(...s)),r1(max(...s))]);}

console.log('=== C 떠나기·서기 ===');
{const O=[];play([[0,{yaw:.9,snap:1}],[1,go(.9)]],2.6,o=>O.push({t:o.t-1,f:body(o.p,o.I.yaw).f-body(o.q,o.I.yaw).f,d:o.d}));const a=O.filter(o=>o.t>0),k=a.reduce((x,o)=>o.f<x.f?o:x);ok(-k.f/DEG>=4&&-k.f/DEG<=14&&k.t<.35,'달려 나가면 칼끝이 4~14도 뒤에 남음',[r1(-k.f/DEG),r2(k.t)]);ok(max(...O.filter(o=>o.t<=0).map(o=>o.d))<.2,'서 있을 때는 그대로',0);}
{const O=[];play([[0,{...go(.9),snap:1}],[1.4,{moving:false}]],3.4,o=>O.push({t:o.t-1.4,f:body(o.p,o.I.yaw).f-body(o.q,o.I.yaw).f,d:o.d,kind:o.a.state.kind}));const a=O.filter(o=>o.t>0),k=a.reduce((x,o)=>o.f>x.f?o:x);ok(k.f/DEG>=3&&k.f/DEG<=14&&k.t<.35,'서면 칼끝이 3~14도 앞으로 쏠림',[r1(k.f/DEG),r2(k.t)]);ok(max(...a.filter(o=>o.t>1).map(o=>o.d))<.3,'1초 뒤에는 제자리',r2(max(...a.filter(o=>o.t>1).map(o=>o.d))));ok(max(...a.map((o,i)=>i?abs(o.d-a[i-1].d):0))<=3.5,'서는 동안에도 튀지 않음',r2(max(...a.map((o,i)=>i?abs(o.d-a[i-1].d):0))));}

console.log('=== D 다른 동작에는 섞이지 않음 ===');
for(const [ko,c] of [['베기',{moving:false,attack:{id:1,lead:.1,cd:.69}}],['Q',{moving:false,skill:{id:1,name:'Q'}}],['W',{moving:false,skill:{id:1,name:'W'}}],['막기',{moving:false,guard:true}],['쓰러짐',{moving:false,dead:true}]]){const O=[];play([[0,{...go(2),snap:1}],[1,go(2+PI/2)],[1.12,c]],2.2,o=>O.push([o.t-1.12,o.d]));const before=max(...O.filter(o=>o[0]<=0&&o[0]>-.05).map(o=>o[1])),after=max(...O.filter(o=>o[0]>.20).map(o=>o[1])),jp=max(...O.filter(o=>o[0]>0).map((o,i,a)=>i?abs(o[1]-a[i-1][1]):0));ok(before>=4&&after<=.7&&jp<=3.5,'꺾는 도중 '+ko+': 밀리던 칼이 .2초 안에 제 동작으로(튀지 않고)',[r1(before),r2(after),r2(jp)]);}

console.log('=== E 장면 수·순간이동·길이 0 ===');
{const P=[144,60,30,20].map(f=>{const O=turn(90,1/f).filter(o=>o.t>0);return max(...O.map(o=>o.d));});ok(P[1]>=7&&P.every(p=>abs(p/P[1]-1)<=.25),'144·60·30·20장면에서 밀리는 크기가 25% 안에서 같음',P.map(r1));}
{let d=0,k=0;const a=make(true),b=make(false),I={x:0,y:0,z:0,yaw:0,moving:false};for(let i=0;i<90;i++){if(i===45){I.x+=9;I.z-=6;}a.step(1/60,I);b.step(1/60,I);if(i>45)d=max(d,between(blade(a),blade(b)));}ok(d<.5,'순간이동(점멸·방 옮기기)에는 칼이 출렁이지 않음',r2(d));}
{const a=make(true),I={x:0,y:0,z:0,yaw:0,moving:true};a.step(0,I);a.step(0,I);ok(blade(a).every(Number.isFinite),'길이 0 인 첫 장면에서도 값이 있음');}

console.log('=== F 다른 영웅은 그대로 ===');
{const ids=Object.keys(HEROES).filter(k=>k!=='slayer'),got=ids.filter(k=>HEROES[k].body?.heavy);ok(ids.length>=6&&!got.length,'무게 설정은 슬레이어만',[ids.length,got]);}
console.log('=== G 바뀐 것은 두 팔과 칼뿐 ===');
{const crypto=require('crypto'),c=m.clips.run,S=m.stride,nb=m.bones.length,arm=/^(Clavicle|Arm|Forearm|Weapon_Socket|Pauldron)_/,cols=[...m.bones.flatMap((b,i)=>arm.test(b)?[]:[0,1,2,3].map(k=>i*4+k)),...[8,9,10,11,12,13,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35].map(k=>nb*4+k)].filter(k=>k<S);
 const h=crypto.createHash('sha256');for(let i=0;i<=c.n;i++)for(const k of cols)h.update(Buffer.from(Int16Array.of(m.data[(c.at+i)*S+k]).buffer));const got=h.digest('hex').slice(0,16);
 // 고치기 전(#1765) 달리기에서 적은 값: 골반·등·목·머리·다리·발의 회전, 골반 자리, 발 자리와 닿는 때
 ok(got==='45513c51d8e7afa7','달리기에서 골반·등·머리·다리·발과 닿는 때는 값까지 그대로 ('+cols.length+'칸 x '+(c.n+1)+'장면)',got);}
{// 달리지 않는 동안: 무게를 끈 몸과 모든 뼈가 같다
 let d=0;for(const c of [{attack:{id:1,lead:.1,cd:.69}},{skill:{id:1,name:'Q'}},{skill:{id:1,name:'R'}},{guard:true},{dead:true},{calm:true}])play([[0,{yaw:.6,snap:1}],[.5,c]],2,o=>{const x=o.a.GQ,y=o.b.GQ;for(let i=0;i<x.length;i++)d=max(d,abs(x[i]-y[i]));});ok(d<1e-9,'서서 베고, 기술 쓰고, 막고, 쓰러지고, 쉬는 동안 모든 뼈가 무게를 끈 몸과 같음',d);}
console.log('\n통과 '+(n-bad)+' / 실패 '+bad);process.exit(bad?1:0);
