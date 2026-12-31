'use strict';
// R4150 환도 이어 베기: 힘이 땅 → 골반 → 가슴 → 팔 → 칼끝 차례로 이어지는가. 계산 회귀(Node, 그래픽 없음)
//  기준 = 실제 사람의 칼 휘두르기 15번(CMU Graphics Lab Motion Capture Database 02_07·02_08·02_09, tools/r1600/force-order.py 로 잼):
//   손이 가장 빠른 때보다 골반 돌기는 가운데값 133ms, 가슴은 33ms 먼저 가장 빠르다. 그 베기는 시작부터 손의 꼭대기까지 0.42초인데 게임의 베기는 0.14초 → 골반 45ms, 가슴 11ms 가 같은 비율이다.
//   때와 차례만 본다. 자세·칼길은 우리 것이다. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
//  고치기 전(fail-first.txt): 골반·가슴·팔이 닿기 38ms 앞에서 한꺼번에 같은 빠르기로 돌고 한꺼번에 섰다.
//  쓰기: node r96/qa/r4150/r4150-hwando-force-order-cpu-check.cjs [A|B|C]
process.env.HWANDO_BODY='r1583';const {film,qturn}=require('../r1585/eye.cjs'),only=process.argv[2]||'ABC',IDS=['down','rise','thrust','sweep','chop','backsweep','lunge','wrap'],NAME=['내려베기','올려베기','찌르기','횡베기','정수리 내려치기','역횡베기','낮게 찌르기','감아베기'];
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},ms=x=>Math.round(x*1000);
const rel=(f,k)=>[f.J[k][0]-f.root[0],f.J[k][1],f.J[k][2]-f.root[1]];
async function chain(gap,hz,move){const T=IDS.map((_,i)=>.1+gap*i),F=await film(T[7]+.6,(t,i,W)=>({foe:move?[1.6,0]:[1.6-W.player.x,-W.player.y],attack:T.some(x=>Math.round(x*hz)===Math.round(t*hz)),...(move?{move}:{})}),{hz,pre:.5});return {T,L:F.filter(f=>f.u>=0),hz};}
// 닿는 때 c 앞뒤에서 가장 빠른 때(초, 닿는 때 = 0)
function peaks({L,hz},c){const top=(a,b,v)=>{let m=-1,u=0;for(let i=1;i<L.length;i++){const t=L[i].u-c;if(t<a||t>b)continue;const x=v(L[i],L[i-1])*hz;if(x>m){m=x;u=t;}}return {u,v:m};},dq=k=>(f,p)=>qturn(f.Q[k],p.Q[k]),mv=(k,b)=>(f,p)=>{const x=rel(f,k),y=rel(p,k),B=b?rel(f,b):[0,0,0],C=b?rel(p,b):[0,0,0];return Math.hypot(...[0,1,2].map(j=>x[j]-B[j]-y[j]+C[j]));};
 return {hip:top(-.125,.05,dq('Pelvis')),chest:top(-.125,.05,dq('Spine_Chest')),hand:top(-.125,.05,mv('Weapon_SocketHand_R','Pelvis')),tip:top(-.125,.05,mv('tip')),end:top(-.030,.012,mv('tip'))};}
(async()=>{
 if(only.includes('A'))for(const [nm,gap] of [['이어 베기 .40초 간격',.4],['느긋하게 .58초 간격',.58]]){const C=await chain(gap,240);IDS.forEach((id,i)=>{const p=peaks(C,C.T[i]+.25);
   ok(p.hip.u<=p.chest.u-.012&&p.chest.u<=p.hand.u-.008&&p.hand.u<=p.tip.u+.002&&p.hip.u<=p.hand.u-.035,'A '+nm+' '+NAME[i]+': 골반 → 가슴 → 손 → 칼끝 차례(닿는 때 = 0, ms)',[ms(p.hip.u),ms(p.chest.u),ms(p.hand.u),ms(p.tip.u)]);
   ok(p.end.v>=.9*p.tip.v,'A '+nm+' '+NAME[i]+': 칼끝은 닿기 직전 30ms 에 가장 빠르기의 90% 를 넘는다(m/초)',[Math.round(p.end.v),Math.round(p.tip.v)]);});}
 // B 닿는 순간은 그대로: 닿기 앞 장면과 닿은 장면의 칼끝 자리가 고치기 전과 같다(칼길·판정 때를 건드리지 않았다)
 if(only.includes('B')){const W=require('./contact-was.json'),C=await chain(.4,240);IDS.forEach((id,i)=>{const c=C.T[i]+.25,f=C.L.reduce((a,b)=>Math.abs(b.u-c-.012)<Math.abs(a.u-c-.012)?b:a),q=rel(f,'tip');if(process.env.WRITE)W[id]=q.map(x=>+x.toFixed(3));const d=Math.hypot(...q.map((x,j)=>x-W[id][j]));ok(d<=.06,'B '+NAME[i]+': 닿은 자세의 칼끝이 예전 자리(6cm 안)',+d.toFixed(3));});if(process.env.WRITE)require('fs').writeFileSync(__dirname+'/contact-was.json',JSON.stringify(W));}
 // C 경계: 달리며 베어도 차례가 뒤집히지 않고(달릴 때 골반은 다리를 따라가므로 가슴부터 본다), 초당 30·60장면에서도 튀지 않는다
 if(only.includes('C')){const C=await chain(.4,240,[3.2,0]);IDS.forEach((id,i)=>{const p=peaks(C,C.T[i]+.25);ok(p.chest.u<=p.hand.u-.006,'C 달리며 '+NAME[i]+': 가슴이 손보다 먼저(ms)',[ms(p.chest.u),ms(p.hand.u)]);});
  for(const hz of [30,60]){const K=await chain(.4,hz);let m=0,at='';for(let i=1;i<K.L.length;i++)for(const k of ['Pelvis','Spine_Chest']){const d=qturn(K.L[i].Q[k],K.L[i-1].Q[k]);if(d*hz>m){m=d*hz;at=k+'@'+K.L[i].u.toFixed(2);}}ok(m<=1500,'C 초당 '+hz+'장면: 골반·가슴이 초당 1500도 넘게 돌지 않는다',[Math.round(m),at]);}}
 console.log((n-bad)+'/'+n);process.exit(bad?1:0);})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1);});
