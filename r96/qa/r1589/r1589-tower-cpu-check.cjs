// R1589 무한의 탑 환도 — 심사(#1678)에서 적어 준 세 가지. 계산 회귀(Node, 그래픽 없음). node r1589-tower-cpu-check.cjs [맞기|쓰러짐|물러나기]
//  맞기: 탑은 등 뒤에서 보므로 뒤로만 젖혀지는 몸은 거의 안 보였다 → 맞은 어깨가 돌아가며 그쪽으로 기울고 칼 든 팔이 휘둘린다
//  쓰러짐: 꽂은 칼이 엎드린 몸과 한 줄로 겹쳤고 몸이 무너지며 칼이 땅속으로 13cm 더 들어갔다 → 오른쪽으로 벌려 꽂고, 팔이 닿는 만큼만 무너진다
//  물러나기: 칼을 보스에게 곧게 겨누어 카메라에서 점처럼 보였다 → 26도쯤 벌린다
//  옛 코드로 돌리기: SRC86=<hwando-tower-r1586.js 와 hwando-motion-r1581.js 가 든 폴더>
'use strict';
const fs=require('fs'),path=require('path'),{film,sub,len,dot,wrap,min,max,D}=require('../r1586/eye.cjs'),only=process.argv[2]||'',dir=process.env.SRC86;
const src=dir?Object.fromEntries(['hwando-tower-r1586.js','hwando-motion-r1581.js'].map(n=>[n,fs.readFileSync(path.join(dir,n),'utf8')])):undefined;
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},r2=v=>+v.toFixed(2),r1=v=>+v.toFixed(1),want=k=>!only||only===k;
// 카메라에서 본 자리(보는 쪽 앞·오른쪽·위로 나눈 각, 도)
const from=(f,p)=>{const o=f.cam,to=sub([f.root[0],.9,f.root[1]],o),l=Math.hypot(to[0],to[2]),fw=[to[0]/l,0,to[2]/l],rt=[-fw[2],0,fw[0]],d=sub(p,o),z=dot(d,fw);return [Math.atan2(dot(d,rt),z)*D,Math.atan2(d[1],z)*D];};
const turn=f=>Math.atan2(f.J.Arm_L[0]-f.J.Arm_R[0],f.J.Arm_L[2]-f.J.Arm_R[2])*D;
(async()=>{
 if(want('맞기'))for(const hz of [60,30]){const one=async(d,second)=>{const F=await film(1.1,(t,i)=>i===0?{hurt:d}:second&&i===-Math.round(.7*hz)?{hurt:.1}:{},{boss:[0,1],pre:1.2,hz,src}),P=F.filter(f=>f.i<0).pop(),A=F.after,W=A.filter(f=>f.u<=.3),tilt=f=>{const a=from(f,f.J.Pelvis),b=from(f,f.J.Head_Hood);return Math.atan2(b[0]-a[0],b[1]-a[1])*D;},end=A.find(f=>f.u>=.8);
   return {side:max(W.map(f=>Math.abs(tilt(f)-tilt(P)))),turn:W.map(f=>wrap(turn(f)-turn(P))).reduce((a,b)=>Math.abs(b)>Math.abs(a)?b:a,0),back:Math.abs(wrap(turn(end)-turn(P))),jump:max(A.slice(1).map((f,i)=>len(sub(f.J.Head_Hood,A[i].J.Head_Hood))))*hz};};
  const big=await one(.6),two=await one(.6,true),small=await one(.10);
  ok(Math.abs(big.turn)>=24&&Math.abs(two.turn)>=24,`맞기 ${hz}장면: 크게 맞으면 어깨가 24도 넘게 돌아간다(도) [첫째, 둘째]`,[r1(big.turn),r1(two.turn)]);
  ok(big.turn*two.turn<0,`맞기 ${hz}장면: 잇달아 맞으면 번갈아 다른 쪽으로 돌아간다`);
  ok(big.side>=12&&two.side>=12,`맞기 ${hz}장면: 등 뒤 카메라에서 보이는 등(골반에서 머리까지)이 옆으로 12도 넘게 기운다 [첫째, 둘째]`,[r2(big.side),r2(two.side)]);
  ok(Math.abs(small.turn)>=9&&Math.abs(small.turn)<=.75*Math.abs(big.turn),`맞기 ${hz}장면: 작게 맞으면 작게(9도 넘게, 큰 쪽의 4분의 3 안)`,r1(small.turn));
  ok(max([big.back,two.back,small.back])<=4,`맞기 ${hz}장면: .8초 뒤에는 처음 자세로(4도 안)`,r1(max([big.back,two.back,small.back])));
  ok(max([big.jump,two.jump])<=7.3,`맞기 ${hz}장면: 고개가 튀지 않는다(초당 7.3m 안)`,r2(max([big.jump,two.jump])));}
 if(want('쓰러짐'))for(const hz of [60,30]){const F=(await film(1.58,(t,i,S)=>{if(i===0)S.R.H.hp=.01;return i===0?{hurt:.5}:{};},{hz,pre:.6,boss:[0,1],src})).after,W=F.filter(f=>f.u>=.45),q=F[F.length-1],g0=W[0].J.grip;
  ok(max(W.map(f=>len(sub(f.J.grip,g0))))<=.04,`쓰러짐 ${hz}장면: 꽂힌 칼이 제자리에 서 있다(4cm 안)`,r2(max(W.map(f=>len(sub(f.J.grip,g0))))));
  ok(min(W.map(f=>f.J.tip[1]))>=-.12&&max(W.map(f=>f.J.tip[1]))<=0,`쓰러짐 ${hz}장면: 칼끝이 땅속 0~12cm`,[r2(min(W.map(f=>f.J.tip[1]))),r2(max(W.map(f=>f.J.tip[1])))]);
  // 카메라에서 칼날(손잡이 밑 15cm 부터 땅까지)이 몸통·골반·허벅지에서 옆으로 떨어진 각
  const blade=[.2,.35,.5,.65].map(k=>from(q,q.J.grip.map((v,i)=>v+q.dir[i]*k))),body=['Pelvis','Spine_Chest','Head_Hood','Arm_R','Thigh_R','Shin_R','Sole_R'].map(j=>from(q,q.J[j])[0]);
  ok(min(blade.map(b=>b[0]))-max(body)>=1.2,`쓰러짐 ${hz}장면: 카메라에서 칼날이 몸보다 오른쪽에 따로 선다(보는 각 1.2도 넘게)`,r2(min(blade.map(b=>b[0]))-max(body)));
  ok(q.J.Pelvis[1]<=.5&&q.J.Head_Hood[1]<=.55,`쓰러짐 ${hz}장면: 몸은 그대로 무너져 엎드린다 [골반, 머리 높이]`,[r2(q.J.Pelvis[1]),r2(q.J.Head_Hood[1])]);}
 if(want('물러나기'))for(const hz of [60,30]){const F=(await film(.8,(t,i)=>i===0?{dodge:true}:{},{at:[0,2],boss:[0,-1.6],hz,src})).after,W=F.filter(f=>f.u>=.12&&f.u<=.42),L=W.map(f=>{const a=from(f,f.J.grip),b=from(f,f.J.tip);return Math.abs(b[0]-a[0]);}),off=W.map(f=>wrap(Math.atan2(f.dir[0],f.dir[2])*D-f.boss));
  ok(min(L)>=4,`물러나기 ${hz}장면: 카메라에서 칼날이 옆으로 4도 넘게 펼쳐진다(보는 각)`,r2(min(L)));ok(max(off.map(Math.abs))<=45&&min(off.map(Math.abs))>=15,`물러나기 ${hz}장면: 그래도 보스 쪽을 겨눈다(15~45도)`,[r1(min(off.map(Math.abs))),r1(max(off.map(Math.abs)))]);
  ok(max(W.map(f=>f.bend))<=62&&max(W.map(f=>f.twist))<=52,`물러나기 ${hz}장면: 손목이 사람 한도 안 [굽힘, 비틂]`,[r1(max(W.map(f=>f.bend))),r1(max(W.map(f=>f.twist)))]);}
 console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);})();
