'use strict';
// R4151 환도: 맞아서 게임 시간이 멈춘 .09초 동안에도 몸은 꺾이는가, 가시 피해(r87ThornDot)에는 움찔하지 않는가. 계산 회귀(Node, 그래픽 없음)
//  고치기 전(fail-first.txt): 맞은 다음 장면부터 게임 시간이 멈추면 몸도 같이 멈춰, 멀쩡히 선 자세로 .09초를 보냈다. 가시 피해가 .5초마다 몸을 흔들었다.
//  쓰기: node r96/qa/r4151/r4151-hwando-hit-freeze-cpu-check.cjs
process.env.HWANDO_BODY='r1583';const {film}=require('../r1585/eye.cjs');let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},r=x=>+x.toFixed(3);
const HEAD=['Head_Hood','Spine_Chest','Pelvis'],rel=(f,k)=>[f.J[k][0]-f.root[0],f.J[k][1],f.J[k][2]-f.root[1]],gap=(a,b)=>HEAD.reduce((s,k)=>s+Math.hypot(...rel(a,k).map((v,i)=>v-rel(b,k)[i]))/3,0);
// 맞음(0초) 뒤 stop 초 동안 게임 시간은 그대로, 실제 시간만 간다. 장면마다 {실제 시간, 그림}
async function hit({stop=0,hz=60,damage=6,move,source={},result,guard=false}={}){const F=[],out=await film(1.8,(t,i,S)=>({foe:[1.6-S.player.x,-S.player.y],guard,hurt:i===0?{x:1.6,y:0,damage,result,...source}:null,...(move?{r4093:move}:{}),...(i>0&&i<=Math.round(stop*hz)?{freeze:1/hz}:{})}),{hz,pre:.5});out.forEach(f=>{if(f.i>=-1)F.push(f);});F.err=out.S.W.__STORYWORLD_HWANDO_ACTS_R1585__.inspect().lastError||out.S.W.__STORYWORLD_HWANDO_MOTION_R1581__.inspect().lastError;return F;}
(async()=>{
 for(const hz of [30,60,120])for(const [nm,damage] of [['짧게 맞음',6],['크게 맞음',14]]){const A=await hit({hz,damage}),B=await hit({hz,damage,stop:.09}),o=A[0],top=Math.max(...A.map(f=>gap(f,o))),k=B.filter(f=>f.i>=0&&f.i<=Math.round(.09*hz)),half=B.find(f=>f.i===Math.max(1,Math.round(.05*hz))),end=k[k.length-1];
  ok(gap(end,o)>=.6*top,nm+' 초당 '+hz+'장면: 멈춤이 끝날 때 전체 반동의 60% 를 넘게 꺾여 있다(m)',[r(gap(end,o)),r(top)]);if(hz>30)ok(gap(half,o)>=.4*top,nm+' 초당 '+hz+'장면: 멈춘 지 .05초에 벌써 40% 를 넘는다',[r(gap(half,o)),r(top)]);
  let j=0;for(let i=1;i<B.length;i++)j=Math.max(j,Math.hypot(...rel(B[i],'Head_Hood').map((v,c)=>v-rel(B[i-1],'Head_Hood')[c]))*hz/60);ok(j<=.17,nm+' 초당 '+hz+'장면: 머리가 한 장면에 튀지 않는다(m)',r(j));ok(gap(B[B.length-1],B[0])<=.09&&!B.err,nm+' 초당 '+hz+'장면: 1.75초 뒤에는 제자리(r4145 와 같은 한도)',[r(gap(B[B.length-1],B[0])),B.err]);}
 {const A=await hit({stop:3}),L=A.filter(f=>f.i>=12);let s=0;for(let i=1;i<L.length;i++)s=Math.max(s,gap(L[i],L[i-1]));ok(s<1e-6,'오래 멈춘 화면(정지 창)에서는 .2초 뒤 몸도 선다',s);}
 {const A=await hit({stop:.12,damage:4,result:'parried',guard:true}),k=A.filter(f=>f.i>=2&&f.i<=7);let s=0;for(let i=1;i<k.length;i++)s=Math.max(s,gap(k[i],k[i-1]));ok(s<1e-6,'받아친 순간의 멈춤에서는 몸도 멈춰 있다(그 자세를 보여 주는 멈춤)',s);}
 {const A=await hit({damage:3,source:{r87ThornDot:true}}),B=await hit({damage:0,source:{}});const d=Math.max(...A.map((f,i)=>gap(f,B[i])));ok(d<=.004,'가시 피해에는 움찔하지 않는다(m)',r(d));const C=await hit({damage:3});ok(Math.max(...C.map((f,i)=>gap(f,B[i])))>=.02,'같은 크기의 보통 피해에는 움찔한다(m)',r(Math.max(...C.map((f,i)=>gap(f,B[i])))));}
 console.log((n-bad)+'/'+n);process.exit(bad?1:0);})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1);});
