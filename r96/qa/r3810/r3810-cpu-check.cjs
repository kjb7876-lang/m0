// R3810·R3812~R3820 품질이 낮던 사람 꼴 몹 열(규칙을 어기지 않는 마네킹·결말 접합체·백의 구속자·피로 꿰맨 전령·약을 갈망하는 자·성벽 침식 봉인병·불면병동 무안 환자·박수치는 객석의 잔영·최초명령 훈련파동·흑장미 귀막은 신도)을 거리장으로 새로 빚은 모델과 새 동작.
//  ① ../mob3d/hull.cjs(판정·표·파일·다섯 동작의 모습) ② 무게: 파일 760KB·면 1만 5천 아래 ③ 디딘 발이 미끄러지지 않고, 어느 동작에서도 바닥을 뚫지 않으며, 쉬기·걷기는 끝과 처음이 이어진다
//     다리 없이 떠다니는 몹(sit 없음)은 발 대신, 떠 가는 내내 땅에서 떨어져 있는지를 본다
//  ④ 공격에서 가장 앞에 닿는 덩이는 .44~.54초에 가장 빠르다 ⑤ 앞 판 모델은 지우지 않는다 ⑥ 옆자락·뻗기 공용 검사(뻗기는 팔이나 무기로 때리는 몹만, 머리로 들이받는 butt 는 뺌) ⑦ 그 몹만의 모습(R1963·R1980 검사에서 옮김). 한 종만: node r3810-cpu-check.cjs <종류>
'use strict';const fs=require('fs'),path=require('path'),RT=path.join(__dirname,'../../runtime-text/');
const L=[
 {kind:'relief205',name:'규칙을 어기지 않는 마네킹',zone:'ep1b08',samong:'sz115-R-04',edge:{color:0x15131a,width:.026,opacity:.92,pale:false},glb:'assets/mob3d/r3810-rule-keeping-mannequin.glb',oldGlb:'assets/mob3d/r2238-rule-keeping-mannequin.glb',art:'assets/r1394/20-rule-keeping-mannequin/',sit:true,turn:50,walk:1,H:[1.6,1.95]},
 {kind:'relief239',name:'결말 접합체',zone:'u201',samong:'sz115-S06-1',glb:'assets/mob3d/r3812-ending-splice.glb',oldGlb:'assets/mob3d/r2815-ending-splice.glb',art:'assets/r1394/11-ending-splice/',sit:true,turn:50,walk:1.06,H:[1.45,1.85]},
 {kind:'coatRestrainer',name:'백의 구속자',zone:'ep1a08',others:['격리실 감염 의료인','구속자','안정화 집행체'],glb:'assets/mob3d/r3813-white-coat-restrainer.glb',oldGlb:'assets/r1963/ep1a08-white-coat-restrainer.glb',art:'assets/r1395/209-white-coat-restrainer/',sit:true,turn:50,walk:1.08,H:[1.55,1.9],
  own({S,rest,ok}){const c=rest.filter(p=>p[1]>.3&&p[1]<.6&&p[2]<-.12);ok(c.length>40,'뒤로 늘어진 외투 자락 '+c.length);}},
 {kind:'stitchedHerald',name:'피로 꿰맨 전령',zone:'dist04',old:['r1317:twinned'],glb:'assets/mob3d/r3814-stitched-herald.glb',oldGlb:'assets/mob3d/r2805-stitched-herald.glb',art:'assets/r1395/053-dist04-stitched-herald/',sit:true,turn:50,walk:1.12,H:[1.5,1.85],
  own({rest,ok}){for(const [n,x] of [['가운데',0],['왼',.2],['오른',-.2]]){const q=rest.filter(p=>Math.abs(p[0]-x)<.07),y=Math.max(...q.map(p=>p[1]));ok(y>(x?1.45:1.6),n+' 머리 '+y.toFixed(2));}}},
 {kind:'drugCraver',name:'약을 갈망하는 자',zone:'ep1a10',others:['갈망의 약병핵','암시장의 수상한 자','부정의 잔영'],glb:'assets/mob3d/r3815-drug-craver.glb',oldGlb:'assets/mob3d/r1980-ep1a10-drug-craver.glb',art:'assets/r380/mobs/',artFile:'drug-craver-v1.webp',sit:true,turn:50,walk:1.02,H:[1.5,1.85],
  own({S,rest,ok}){const top=Math.max(...rest.map(p=>p[1])),mid=a=>a.reduce((s,p)=>s+p[2],0)/a.length,head=mid(rest.filter(p=>p[1]>top-.26)),hip=mid(rest.filter(p=>p[1]>.70&&p[1]<.90&&Math.abs(p[0])<.15));ok(head>hip+.10,'목이 앞으로 굽음 '+(head-hip).toFixed(2));
   const ix=rest.map((p,i)=>i).filter(i=>Math.abs(rest[i][0])>.08&&rest[i][2]>.14&&rest[i][1]>.6&&rest[i][1]<1.05),h=[];for(let i=0;i<=96;i++)h.push(ix.reduce((s,j)=>s+S.pose('Idle',3.2*i/96)[j][1],0)/ix.length);let turn=0;for(let i=2;i<h.length;i++)if((h[i]-h[i-1])*(h[i-1]-h[i-2])<0)turn++;ok(ix.length>20&&turn>=5,'금단으로 손을 떪(방향 바뀜 '+turn+'번)');
   const P=S.pose('Attack',.5),z=Math.max(...P.map(p=>p[2])),f=P.filter(p=>p[2]>z-.08),y=f.reduce((s,p)=>s+p[1],0)/f.length;ok(y>1.0&&y<1.45,'주먹은 어깨 높이로 '+y.toFixed(2));
   const E=S.pose('Death',1.6*.99),z9=Math.max(...E.map(p=>p[2])),y9=Math.max(...E.map(p=>p[1]));ok(z9>.9,'앞으로 무너져 누움 '+z9.toFixed(2));ok(y9<.62,'엎드린 높이 '+y9.toFixed(2));}},
 {kind:'relief152',name:'성벽 침식 봉인병',zone:'hando01',glb:'assets/mob3d/r3816-wall-erosion-seal-soldier.glb',oldGlb:'assets/mob3d/r2802-hando01-wall-erosion-seal-soldier.glb',art:'assets/r1395/108-hando01-wall-erosion-seal-soldier/',sit:true,arm:true,turn:50,walk:1.2,H:[1.5,1.9]},
 {kind:'relief208',name:'불면병동 무안 환자',zone:'u201',samong:'sz115-S06-1',edge:{color:0x15131a,width:.042,opacity:.92,pale:false},glb:'assets/mob3d/r3817-insomnia-faceless-patient.glb',oldGlb:'assets/mob3d/r2805-insomnia-faceless-patient.glb',art:'assets/r1394/24-insomnia-faceless-patient/',sit:true,turn:50,walk:1.16,H:[1.4,1.9]},
 {kind:'relief207',name:'박수치는 객석의 잔영',zone:'u201',samong:'sz115-S06-1',glb:'assets/mob3d/r3818-applause-stand-afterimage.glb',oldGlb:'assets/mob3d/r2815-applause-stand-afterimage.glb',art:'assets/r1394/25-applause-stand-afterimage/',turn:50,walk:1.1,H:[1.2,1.8],
  own({S,ok}){const wide=t=>{const P=S.pose('Attack',t),x=P.map(p=>p[0]);return Math.max(...x)-Math.min(...x);},h=S.pose('Attack',.5),z=Math.max(...h.map(p=>p[2])),f=h.filter(p=>p[2]>z-.10),w=Math.max(...f.map(p=>Math.abs(p[0])));ok(wide(.40)>1.5,'손뼉 치기 전 두 팔을 크게 벌림 '+wide(.40).toFixed(2));ok(f.some(p=>p[0]>.01)&&f.some(p=>p[0]<-.01)&&w<.13,'닿는 순간 두 손이 한가운데서 만남 '+w.toFixed(2));}},
 {kind:'drillKnight',name:'최초명령 훈련파동',zone:'kair01',edge:{color:0x15131a,width:.034,opacity:.92,pale:false},others:['기계태엽 기사'],glb:'assets/mob3d/r3819-first-order-drill-knight.glb',oldGlb:'assets/mob3d/r2819-first-order-drill-knight.glb',art:'assets/r1395/104-kair01-first-order-drill-wave/',turn:50,walk:1.1,H:[1.6,2.1],
  own({S,rest,ok}){const ix=rest.map((p,i)=>i).filter(i=>rest[i][1]<.40&&Math.abs(rest[i][0])<.16),x=[];for(let i=0;i<=32;i++){const P=S.pose('Idle',3.2*i/32);x.push(ix.reduce((s,j)=>s+P[j][0],0)/ix.length);}let turn=0;for(let i=2;i<x.length;i++)if((x[i]-x[i-1])*(x[i-1]-x[i-2])<0)turn++;ok(ix.length>60&&Math.max(...x)-Math.min(...x)>.08&&turn>=3,'추가 좌우로 박자를 잼 '+(Math.max(...x)-Math.min(...x)).toFixed(2)+'m, 돌아선 때 '+turn);}},
 {kind:'deafCultist',name:'흑장미 귀막은 신도',zone:'cult01',glb:'assets/mob3d/r3820-earcovered-cultist.glb',oldGlb:'assets/mob3d/r2803-earcovered-cultist.glb',art:'assets/r1392/02-earcovered-cultist/',sit:true,butt:true,turn:50,walk:1.06,H:[1.45,1.85],
  own({S,ok}){for(const [c,d] of [['Idle',3.2],['Walk',1.06]]){let m=9;for(let i=0;i<8;i++){const P=S.pose(c,d*i/8),y=f=>Math.max(...P.filter(f).map(p=>p[1]));m=Math.min(m,y(p=>p[0]>.22)-y(p=>Math.abs(p[0])<.07),y(p=>p[0]<-.22)-y(p=>Math.abs(p[0])<.07));}ok(m>-.03,c+' 내내 두 팔꿈치를 머리 위로 든 채 귀를 막음 '+m.toFixed(2));}}},
].map(m=>({eye:[8,18],tri:[8000,15000],low:.04,deathLow:.09,...m}));
module.exports=L;const only=process.argv[2];if(require.main===module&&only)require('../mob3d/hull.cjs')('R3810',__filename,L);else if(require.main===module)(async()=>{let n=0,bad=0;const ok=(c,m)=>{if(c)n++;else{bad++;process.exitCode=1;console.log('FAIL '+m);}};
 for(const m of L){const F=RT+m.glb,T=s=>m.name+' '+s;ok(fs.existsSync(RT+m.oldGlb),T('⑤ 앞 판 보존'));ok(fs.existsSync(F),T('새 모델 파일'));if(!fs.existsSync(F))continue;
  const {MeshoptDecoder:M}=await import(require('url').pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await M.ready;const b=fs.readFileSync(F),S=await require('../r1792/skin.cjs').open(b,M);ok(b.length<760e3,T('② 파일 '+b.length));
  const g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));ok(g.meshes.length===1&&g.meshes[0].primitives.length===1,T('한 덩이로 한 번에 그림'));ok(g.images.length===1,T('그림 한 장'));
  const lo=P=>P.reduce((a,p)=>Math.min(a,p[1]),9),W=m.walk;
  for(const [c,d] of [['Idle',3.2],['Walk',W],['Attack',1],['Hit',.44],['Death',1.6]])for(let i=0;i<=24;i++){const y=lo(S.pose(c,d*i/24));ok(y>-(c==='Death'?.09:.05),T('③ '+c+' '+(d*i/24).toFixed(2)+'초 바닥 아래 '+y.toFixed(3)));}
  for(const [c,d] of [['Idle',3.2],['Walk',W]]){const a=S.pose(c,0),z=S.pose(c,d-1e-4);let q=0;for(let i=0;i<a.length;i+=7)q=Math.max(q,Math.hypot(a[i][0]-z[i][0],a[i][1]-z[i][1],a[i][2]-z[i][2]));ok(q<.02,T('③ '+c+' 이음매 '+q.toFixed(3)));}
  // 디딘 발: 바닥에 붙은 동안 두 발 모두 고르게 뒤로 간다
  if(!m.sit){let y=9;for(let i=0;i<=24;i++)y=Math.min(y,lo(S.pose('Walk',W*i/24)));ok(y>.02,T('③ 떠 가는 내내 땅에서 떨어짐 '+y.toFixed(3)));}
  else for(const [s,t0] of [[1,.12],[-1,.62]]){const w=S.pose('Walk',t0*W),ft=w.map((q,i)=>i).filter(i=>w[i][0]*s>.05&&w[i][1]<.04),z=[];for(let t=(t0-.05)*W;t<=(t0+.26)*W;t+=1/60){const P=S.pose('Walk',t);z.push(ft.reduce((a,i)=>a+P[i][2],0)/ft.length);}
   ok(ft.length>15,T('③ 발바닥 점 '+ft.length));const v=z.slice(1).map((x,i)=>x-z[i]),mean=v.reduce((a,x)=>a+x,0)/v.length;let e=0,q=0;for(const x of v){e+=x-mean;q=Math.max(q,Math.abs(e));}ok(mean<-.004,T('③ 디딘 발이 뒤로 감 '+mean.toFixed(4)));ok(q<.03,T('③ 디딘 발 미끄러짐 '+q.toFixed(3)+'m'));}
  if(m.own)m.own({S,rest:S.pose('Idle',0),ok:(c,q)=>ok(c,T('⑦ '+q))});
  // 때리는 끝
  const h=S.pose('Attack',.5),mz=Math.max(...h.map(p=>p[2])),I=h.map((p,i)=>i).filter(i=>h[i][2]>mz-.14),mid=P=>[0,1,2].map(k=>I.reduce((s,i)=>s+P[i][k],0)/I.length);let best=[0,0],q0;for(let t=.30;t<=.62;t+=1/60){const q=mid(S.pose('Attack',t));if(q0){const d=Math.hypot(q[0]-q0[0],q[1]-q0[1],q[2]-q0[2]);if(d>best[1])best=[t,d];}q0=q;}
  const c=mid(h);ok(c[1]>.7&&c[1]<1.6,T('④ 닿는 높이 '+c[1].toFixed(2)));ok(best[0]>=.44&&best[0]<=.54,T('④ 가장 빠른 때 '+best[0].toFixed(2)+'초'));}
 console.log(bad?'R3810 모양·동작 FAIL '+bad:'R3810 모양·동작 PASS '+n);
 if(L.some(m=>!fs.existsSync(RT+m.glb))){process.exitCode=1;return;}
 require('../mob3d/hull.cjs')('R3810',__filename,L);
 require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL':'옆자락 PASS');return require('../r2805/reach.cjs')(L.filter(m=>!m.butt).map(m=>m.glb));}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL':'뻗기 PASS');});
})();
