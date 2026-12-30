// R3810~R3812 품질이 낮던 두 발 몹 셋(규칙을 어기지 않는 마네킹·기계화 감옥 공명기사·결말 접합체)을 거리장으로 새로 빚은 모델과 새 동작.
//  ① ../mob3d/hull.cjs(판정·표·파일·다섯 동작의 모습) ② 무게: 파일 760KB·면 1만 5천 아래 ③ 디딘 발이 미끄러지지 않고, 어느 동작에서도 바닥을 뚫지 않으며, 쉬기·걷기는 끝과 처음이 이어진다
//  ④ 공격에서 가장 앞에 닿는 덩이는 .44~.54초에 가장 빠르다 ⑤ 앞 판 모델은 지우지 않는다 ⑥ 옆자락·뻗기 공용 검사
'use strict';const fs=require('fs'),path=require('path'),RT=path.join(__dirname,'../../runtime-text/');
const L=[
 {kind:'relief205',name:'규칙을 어기지 않는 마네킹',zone:'ep1b08',samong:'sz115-R-04',glb:'assets/mob3d/r3810-rule-keeping-mannequin.glb',oldGlb:'assets/mob3d/r2238-rule-keeping-mannequin.glb',art:'assets/r1394/20-rule-keeping-mannequin/',sit:true,turn:50,walk:1,H:[1.6,1.95]},
 {kind:'relief119',name:'기계화 감옥 공명기사',zone:'kair07',glb:'assets/mob3d/r3811-mechanized-prison-knight.glb',oldGlb:'assets/mob3d/r1988-mechanized-prison-knight.glb',art:'assets/r1452/15-mechanized-prison-knight/',sit:true,arm:true,turn:50,walk:1.2,H:[1.5,2.2]},
 {kind:'relief239',name:'결말 접합체',zone:'u201',samong:'sz115-S06-1',glb:'assets/mob3d/r3812-ending-splice.glb',oldGlb:'assets/mob3d/r2815-ending-splice.glb',art:'assets/r1394/11-ending-splice/',sit:true,turn:50,walk:1.06,H:[1.45,1.85]},
].map(m=>({eye:[8,18],tri:[8000,15000],low:.04,deathLow:.09,...m}));
module.exports=L;const only=process.argv[2];if(require.main===module&&only)require('../mob3d/hull.cjs')('R3810',__filename,L);else if(require.main===module)(async()=>{let n=0,bad=0;const ok=(c,m)=>{if(c)n++;else{bad++;process.exitCode=1;console.log('FAIL '+m);}};
 for(const m of L){const F=RT+m.glb,T=s=>m.name+' '+s;ok(fs.existsSync(RT+m.oldGlb),T('⑤ 앞 판 보존'));ok(fs.existsSync(F),T('새 모델 파일'));if(!fs.existsSync(F))continue;
  const {MeshoptDecoder:M}=await import(require('url').pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await M.ready;const b=fs.readFileSync(F),S=await require('../r1792/skin.cjs').open(b,M);ok(b.length<760e3,T('② 파일 '+b.length));
  const g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));ok(g.meshes.length===1&&g.meshes[0].primitives.length===1,T('한 덩이로 한 번에 그림'));ok(g.images.length===1,T('그림 한 장'));
  const lo=P=>P.reduce((a,p)=>Math.min(a,p[1]),9),W=m.walk;
  for(const [c,d] of [['Idle',3.2],['Walk',W],['Attack',1],['Hit',.44],['Death',1.6]])for(let i=0;i<=24;i++){const y=lo(S.pose(c,d*i/24));ok(y>-(c==='Death'?.09:.05),T('③ '+c+' '+(d*i/24).toFixed(2)+'초 바닥 아래 '+y.toFixed(3)));}
  for(const [c,d] of [['Idle',3.2],['Walk',W]]){const a=S.pose(c,0),z=S.pose(c,d-1e-4);let q=0;for(let i=0;i<a.length;i+=7)q=Math.max(q,Math.hypot(a[i][0]-z[i][0],a[i][1]-z[i][1],a[i][2]-z[i][2]));ok(q<.02,T('③ '+c+' 이음매 '+q.toFixed(3)));}
  // 디딘 발: 바닥에 붙은 동안 두 발 모두 고르게 뒤로 간다
  for(const [s,t0] of [[1,.12],[-1,.62]]){const w=S.pose('Walk',t0*W),ft=w.map((q,i)=>i).filter(i=>w[i][0]*s>.05&&w[i][1]<.04),z=[];for(let t=(t0-.05)*W;t<=(t0+.26)*W;t+=1/60){const P=S.pose('Walk',t);z.push(ft.reduce((a,i)=>a+P[i][2],0)/ft.length);}
   ok(ft.length>15,T('③ 발바닥 점 '+ft.length));const v=z.slice(1).map((x,i)=>x-z[i]),mean=v.reduce((a,x)=>a+x,0)/v.length;let e=0,q=0;for(const x of v){e+=x-mean;q=Math.max(q,Math.abs(e));}ok(mean<-.004,T('③ 디딘 발이 뒤로 감 '+mean.toFixed(4)));ok(q<.03,T('③ 디딘 발 미끄러짐 '+q.toFixed(3)+'m'));}
  // 때리는 끝
  const h=S.pose('Attack',.5),mz=Math.max(...h.map(p=>p[2])),I=h.map((p,i)=>i).filter(i=>h[i][2]>mz-.14),mid=P=>[0,1,2].map(k=>I.reduce((s,i)=>s+P[i][k],0)/I.length);let best=[0,0],q0;for(let t=.30;t<=.62;t+=1/60){const q=mid(S.pose('Attack',t));if(q0){const d=Math.hypot(q[0]-q0[0],q[1]-q0[1],q[2]-q0[2]);if(d>best[1])best=[t,d];}q0=q;}
  const c=mid(h);ok(c[1]>.7&&c[1]<1.6,T('④ 닿는 높이 '+c[1].toFixed(2)));ok(best[0]>=.44&&best[0]<=.54,T('④ 가장 빠른 때 '+best[0].toFixed(2)+'초'));}
 console.log(bad?'R3810 모양·동작 FAIL '+bad:'R3810 모양·동작 PASS '+n);
 if(L.some(m=>!fs.existsSync(RT+m.glb))){process.exitCode=1;return;}
 require('../mob3d/hull.cjs')('R3810',__filename,L);
 require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL':'옆자락 PASS');return require('../r2805/reach.cjs')(L.map(m=>m.glb));}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL':'뻗기 PASS');});
})();
