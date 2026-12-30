// R3760 검은 태양의 학교 순찰자(사몽 S-02): 원화를 투영한 앞 판(R2802) 대신 거리장으로 몸을 빚고 그림을 겉면마다 새로 칠한 모델과 새 동작 다섯.
//  ① ../mob3d/hull.cjs(판정·표·파일·다섯 동작의 모습) ② 무게: 면 1만 5천·파일 1MB 아래(앞 판보다 무겁지 않게) ③ 걷는 발이 미끄러지지 않고, 두 손 내려치기의 몽둥이 머리가 .50초에 앞·가슴 높이에 있고, 그때가 가장 빠르다
//  ④ 어느 동작에서도 바닥을 뚫지 않는다 ⑤ 쉬기·걷기는 끝과 처음이 이어진다 ⑥ 앞 판 모델은 지우지 않는다
'use strict';const fs=require('fs'),path=require('path'),RT=path.join(__dirname,'../../runtime-text/');
const L=[{kind:'samSunPatrol',name:'검은 태양의 학교 순찰자',zone:'ep1a09',samong:'sz115-S02-4',glb:'assets/mob3d/r3760-samong-black-sun-patrol.glb',oldGlb:'assets/mob3d/r2802-samong-black-sun-patrol.glb',art:'assets/r200/shades/',artFile:'sun-patrol.webp',others:['얼굴 없는 학생'],sit:true,arm:true,eye:[8,18],turn:50,line:0x1f1816,rim:true,H:[1.6,2.1],tri:[8000,15000],low:.04,deathLow:.09}];
module.exports=L;if(require.main===module&&process.argv[2])require('../mob3d/hull.cjs')('R3760',__filename,L);else if(require.main===module)(async()=>{let n=0,bad=0;const ok=(c,m)=>{if(c)n++;else{bad++;process.exitCode=1;console.log('FAIL '+m);}};
 const F=RT+L[0].glb;ok(fs.existsSync(RT+L[0].oldGlb),'⑥ 앞 판 보존');ok(fs.existsSync(F),'새 모델 파일');
 if(fs.existsSync(F)){const {MeshoptDecoder:M}=await import(require('url').pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await M.ready;const b=fs.readFileSync(F),S=await require('../r1792/skin.cjs').open(b,M);ok(b.length<1e6,'② 파일 '+b.length);
  const k=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+k)),nm=i=>g.nodes[g.skins[0].joints[i]].name,p=g.meshes[0].primitives[0];ok(!!p&&g.meshes.length===1&&g.meshes[0].primitives.length===1,'한 덩이로 한 번에 그림');
  const r=S.pose('Idle',0),lo=P=>Math.min(...P.map(p=>p[1]));
  for(const [c,d] of [['Idle',3.2],['Walk',1.1],['Attack',1],['Hit',.44],['Death',1.6]])for(let i=0;i<=16;i++){const y=lo(S.pose(c,d*i/16));ok(y>-.07,'④ '+c+' '+(d*i/16).toFixed(2)+'초 바닥 아래 '+y.toFixed(3));}
  for(const [c,d] of [['Idle',3.2],['Walk',1.1]]){const a=S.pose(c,0),z=S.pose(c,d-1e-4);let m=0;for(let i=0;i<a.length;i+=7)m=Math.max(m,Math.hypot(a[i][0]-z[i][0],a[i][1]-z[i][1],a[i][2]-z[i][2]));ok(m<.02,'⑤ '+c+' 이음매 '+m.toFixed(3));}
  // 왼발 바닥: 바닥에 붙은 동안 뒤로 가는 빠르기가 고르다
  const w0=S.pose('Walk',.12),ft=w0.map((q,i)=>i).filter(i=>w0[i][0]>.05&&w0[i][1]<.05),z=[];for(let t=.06;t<=.42;t+=1/60){const P=S.pose('Walk',t);z.push(ft.reduce((s,i)=>s+P[i][2],0)/ft.length);}
  ok(ft.length>20,'③ 발바닥 점 '+ft.length);const v=z.slice(1).map((x,i)=>x-z[i]),mean=v.reduce((a,b)=>a+b,0)/v.length;let e=0,s=0;for(const q of v){e+=q-mean;s=Math.max(s,Math.abs(e));}ok(mean<-.005,'③ 디딘 발이 뒤로 감 '+mean.toFixed(4));ok(s<.03,'③ 디딘 발 미끄러짐 '+s.toFixed(3)+'m');
  // 몽둥이 머리 = 걸을 때 오른손 아래 뒤쪽에 있는 덩이. 내려치는 순간 가장 앞에 있는 점들로 잡는다
  const h=S.pose('Attack',.5),mz=Math.max(...h.map(p=>p[2])),I=h.map((p,i)=>i).filter(i=>h[i][2]>mz-.24),mid=P=>[0,1,2].map(k=>I.reduce((s,i)=>s+P[i][k],0)/I.length),c=mid(h);ok(c[2]>1&&c[1]>.5&&c[1]<1.4,'③ 닿는 순간 머리 앞 '+c[2].toFixed(2)+' 높이 '+c[1].toFixed(2));
  let best=[0,0],q0;for(let t=.30;t<=.62;t+=1/60){const q=mid(S.pose('Attack',t));if(q0){const d=Math.hypot(q[0]-q0[0],q[1]-q0[1],q[2]-q0[2]);if(d>best[1])best=[t,d];}q0=q;}ok(best[0]>=.44&&best[0]<=.54,'③ 가장 빠른 때 '+best[0].toFixed(2)+'초');
  const top=mid(S.pose('Attack',.34));ok(top[1]>1.7,'③ 머리 위로 쳐듦 '+top[1].toFixed(2));}
 console.log(bad?'R3760 모양·동작 FAIL '+bad:'R3760 모양·동작 PASS '+n);
 require('../mob3d/hull.cjs')('R3760',__filename,L);
 require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL':'옆자락 PASS');return require('../r2805/reach.cjs')(L.map(m=>m.glb));}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL':'뻗기 PASS');});
})();
