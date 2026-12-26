// R2580 기억사수: 총구는 누른 장면에 표적을 보되, 허리 아래는 사람처럼 뒤따라 돈다 — 계산 회귀(Node, 그래픽 없음)
//  고치기 전: 옆이나 뒤의 적을 쏘는 순간 골반과 두 다리가 발을 땅에 붙인 채 한 장면에 60~180도 돌아 장난감 병정처럼 보였다.
//  ① 골반이 한 장면에 뛰지 않는다 ② 그동안에도 총구·두 손·가슴은 예전과 똑같은 자리에서 표적을 본다 ③ 허리가 사람만큼만 비틀리고 곧 풀린다
//  ④ 두 발이 한꺼번에 미끄러지지 않고 한 발씩 옮겨 딛는다 ⑤ 표적이 그대로면 예전과 한 치도 다르지 않다 ⑥ 점멸·쓰러짐·달리기에 비틀림이 남지 않는다 ⑦ 다른 영웅은 쓰지 않는다
const S=require('../r1610/sim.cjs'),{RIG,HE,PURE,ROOT}=S,fs=require('fs'),{hypot,abs,min,max,acos,sin,cos,exp,PI,atan2,round}=Math,D=180/PI,wrap=S.wrap;let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const ID='gunner',M=S.load(ID),MZ=HE[ID].gun.muzzle,BK=HE[ID].gun.back;
const wq=(q,yaw)=>{const h=yaw/2,s=sin(h),c=cos(h);return[c*q[0]+s*q[2],c*q[1]+s*q[3],c*q[2]-s*q[0],c*q[3]-s*q[1]];},ang=(a,b)=>2*acos(min(1,abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3])))*D;
const fwd=(q,v)=>{const [x,y,z,w]=q,[a,b,c]=v,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return[a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];};
// ev = [[때, 입력]]. 본편과 같이: 쏘는 순간 몸 방향은 표적으로 곧바로(초당 200), 쏘지 않는 동안은 초당 12, 걸을 때는 정해진 빠르기로 돈다. body 로 설정을 바꿔 견준다
function play(ev,T,fps,body=HE[ID].body){const rig=RIG.create(M.def,M,body),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],view:[.612,.5,.612]},A={},rows=[];let goal=0,shot=-9,k=0;const Q=j=>rig.GQ.slice(rig.ix[j]*4,rig.ix[j]*4+4);
 for(let i=0;i<round(T*fps);i++){const t=i/fps;while(k<ev.length&&ev[k][0]<=t+1e-9){const c=ev[k++][1];if(c.yaw!==undefined)goal=c.yaw;if(c.jump){I.x+=c.jump[0];I.z+=c.jump[1];}if(c.attack)shot=t;for(const q of ['moving','vel','attack','skill','guard','dead','hurt'])if(q in c)I[q]=c[q];}
  if(I.moving){A.body=I.yaw;I.yaw=PURE.turnTo(A,I.yaw+wrap(goal-I.yaw),t-shot<.112?PURE.SETTLE/.05:PURE.TURN.walk,1/fps);I.turn=30;I.x+=I.vel[0]*M.speed/fps;I.z+=I.vel[1]*M.speed/fps;}else{A.yv=0;I.turn=0;I.yaw+=wrap(goal-I.yaw)*(1-exp(-(t-shot<.2?200:12)/fps));}
  rig.step(1/fps,I);const at=(b,v)=>{const o=[0,0,0];rig.at(rig.ix[b],v,o);return o;},mz=at('Weapon',MZ),bk=at('Weapon',BK),hip=at('Pelvis',[0,0,0]);
  const pel=wq(Q('Pelvis'),I.yaw),ch=wq(Q('Spine_Chest'),I.yaw),low=wq(Q('Spine_Low'),I.yaw);
  const dy=rig.state.drop||0;/* 다리가 모자라 몸이 가라앉은 만큼은 따로 잰다 */rows.push({t,sink:dy,yaw:I.yaw,goal,shot,pel,ch,low,mz,bk,hip,hand:[at('Weapon_Socket_L',[0,0,0]),at('Weapon_Socket_R',[0,0,0])],q:['Thigh_L','Shin_L','Thigh_R','Shin_R'].map(j=>wq(Q(j),I.yaw)),foot:rig.feet.map(f=>{const o=[0,0,0];rig.at(f.i,f.ball,o);return o;}),mode:rig.feet.map(f=>f.mode),kind:rig.state.kind,lay:rig.state.layered,twist:rig.state.twist});}
 return rows;}
const still=(()=>{const o={...HE[ID].body};o.hips=null;return o;})();// 허리 뒤따르기를 끈 몸(예전 그대로)
const aim=r=>{const x=r.mz[0]-r.bk[0],z=r.mz[2]-r.bk[2];return abs(wrap(atan2(x,z)-r.goal))*D;};
const DEG=[60,-60,90,-90,120,-120,150,-150,180],FROM={idle:[],chain:[[.45,{attack:{id:1,lead:.012,cd:.5}}]],fast:[[.42,{attack:{id:1,lead:.012,cd:.318}}],[.742,{attack:{id:2,lead:.012,cd:.318}}]],run:[[.4,{moving:true,vel:[0,1]}],[.99,{moving:false}]],W:[[.4,{skill:{id:5,name:'W'}}]]};
// 부분만 돌리기: node … 60 | 30 | 20 | rest (없으면 전부)
const PART=process.argv[2]||'';
// ①~④
for(const fps of [60,30,20])if(!PART||PART==fps)for(const [name,pre] of Object.entries(FROM)){let hip={v:0},leg={v:0},off={v:0},same={v:0},tw={v:0},late={v:0},both={v:0},low={v:0};const up=(o,v,d)=>{if(v>o.v){o.v=+v.toFixed(1);o.at=d;}};
 for(const d of DEG){const ev=[...pre,[1,{yaw:d/D,moving:false,attack:{id:9,lead:.012,cd:.5}}]].sort((a,b)=>a[0]-b[0]),r=play(ev,1.6,fps),o=play(ev,1.6,fps,still),i0=r.findIndex(x=>x.t>=1-1e-9);let s2=0;
  for(let i=i0;i<r.length;i++){const a=r[i],b=r[i-1],u=a.t-1;if(u<.3){up(hip,ang(a.pel,b.pel),d);if(u<.05)up(leg,max(...[0,2].map(k=>ang(a.q[k],b.q[k]))),d);}
   if(u<.2&&i>i0)up(off,abs(aim(a)-aim(o[i])),d);if(i===i0)up(off,aim(a)-aim(o[i]),d);
   const e=(p,q)=>hypot(p[0]-q[0],p[1]+a.sink-q[1]-o[i].sink,p[2]-q[2]);up(same,100*max(e(a.mz,o[i].mz),e(a.hand[0],o[i].hand[0]),e(a.hand[1],o[i].hand[1])),d);if(u<.3)up(low,a.sink*100,d);
   up(tw,ang(a.pel,o[i].pel),d);if(u>=.26)up(late,ang(a.pel,o[i].pel),d);
   if(u<.3){const mv=[0,1].map(f=>hypot(a.foot[f][0]-b.foot[f][0],a.foot[f][2]-b.foot[f][2])*fps),s=min(...mv)>.7;s2=s?s2+1/fps:0;up(both,s2*1000,d);}}}
 ok(hip.v<=(fps===60?100:fps===30?122:136),'① '+fps+'장·'+name+': 뒤(180도)를 쏴도 골반이 한 장면에 다 돌지 않음(도)',hip);
 ok(off.v<=.3&&same.v<=.5,'② '+fps+'장·'+name+': 총구·두 손은 예전과 같은 자리·같은 쪽(도, cm)',[off,same]);
 ok(tw.v<=85&&late.v<=8,'③ '+fps+'장·'+name+': 허리 비틀림은 85도 안, .26초 뒤엔 풀림(도)',[tw,late]);
 ok(low.v<=(name==='W'?9:5),'④ '+fps+'장·'+name+': 꼬인 다리가 모자라 몸이 푹 꺼지지 않음(cm)',low);if(fps===60)ok(both.v<=(/idle|chain/.test(name)?110:200/* 달리거나 앞 동작의 발이 벌써 떠 있던 때 */),'④ '+name+': 두 발이 한꺼번에 옮겨 가는 때가 짧음(ms)',both);}
if(!PART||PART==='rest'){
// ① 옆(90도 안)을 쏠 때: 한 장면 최대
for(const [name,pre] of Object.entries(FROM)){const o={};for(const d of [30,-30,45,-45,60,-60,80,-80]){const r=play([...pre,[1,{yaw:d/D,moving:false,attack:{id:9,lead:.012,cd:.5}}]].sort((a,b)=>a[0]-b[0]),1.4,60);let v=0;for(let i=61;i<80;i++)v=max(v,ang(r[i].pel,r[i-1].pel));v=max(v,ang(r[60].pel,r[59].pel));o[d]=+v.toFixed(1);}ok(max(...Object.values(o))<=23,'① '+name+': 80도 안의 적을 쏠 때 골반은 한 장면에 23도 안으로 돎',o);}
// ⑤ 같은 표적을 이어 쏠 때
{const ev=[[.4,{yaw:0,attack:{id:1,lead:.012,cd:.5}}]];for(let k=1;k<9;k++)ev.push([.4+k*.5,{attack:{id:1+k,lead:.012,cd:.5}}]);const a=play(ev,5.4,60),b=play(ev,5.4,60,still);let w=0,t=0;a.forEach((x,i)=>{const v=max(ang(x.pel,b[i].pel),...x.q.map((q,k)=>ang(q,b[i].q[k])));if(v>w){w=v;t=x.t;}});ok(w<=9,'⑤ 같은 적을 이어 쏘는 동안 허리 아래는 예전과 거의 같음(도)',{v:+w.toFixed(2),t:+t.toFixed(2)});}
// ⑥
{const shot=[1,{yaw:150/D,attack:{id:9,lead:.012,cd:.5}}],end=(m,x)=>{const r=play([shot,...x],1.9,60),o=play([shot,...x],1.9,60,still),k=r.length-1;return[+ang(r[k].pel,o[k].pel).toFixed(2),+(r[k].twist||0).toFixed(3)];};
 for(const [m,x] of [['점멸',[[1.05,{jump:[3,2],skill:{id:20,name:'Dash'}}]]],['쓰러짐',[[1.05,{dead:true}]]],['달리기',[[1.05,{moving:true,vel:[0,1],yaw:0}]]],['막기',[[1.05,{guard:true}]]],['W',[[1.05,{skill:{id:21,name:'W'}}]]]]){const e=end(m,x);ok(e[0]<=3&&abs(e[1])<.02,'⑥ 쏘고 바로 '+m+': 비틀림이 남지 않음',e);}
 const r=play([shot,[1.05,{jump:[3,2],yaw:0,skill:{id:20,name:'Dash'}}]],1.3,60);ok(abs(r[64].twist||0)<1e-6&&r[60].twist!==undefined&&abs(r[60].twist)>.5,'⑥ 점멸하는 장면에 바로 풀림',[r[60].twist,r[64].twist]);}
// 무작위로 눌러도
{let v=0,at='',cnt=0,bad=0;for(let seed=1;seed<=6;seed++){const ev=S.script(ID,M,seed,40),r=play(ev,40,60);for(let i=1;i<r.length;i++){if(hypot(r[i].hip[0]-r[i-1].hip[0],r[i].hip[2]-r[i-1].hip[2])>.4)continue;const w=ang(r[i].pel,r[i-1].pel);cnt++;if(w>60)bad++;if(w>v){v=w;at=seed+'@'+r[i].t.toFixed(2)+' '+r[i].kind;}if(!r[i].pel.every(Number.isFinite))bad+=1e6;}}ok(v<=112&&bad<=30,'무작위 여섯 판(네 분): 골반이 한 장면에 60도 넘게 도는 일이 드묾',{worst:+v.toFixed(0),at,over60:bad,frames:cnt});}
// ⑦
for(const id of Object.keys(HE))ok(id===ID?!!HE[id].body?.hips:!HE[id].body?.hips,'⑦ '+id+(id===ID?': 허리 뒤따르기를 씀':': 쓰지 않음'));
}
console.log((n-fail)+'/'+n+(fail?' FAILED':' passed'));process.exit(fail?1:0);
