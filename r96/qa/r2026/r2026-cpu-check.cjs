// R2026 강철 턱의 사이보그 개(ep1b09) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 네 발의 긴 몸과 뒤로 뻗은 꼬리, 옆으로 늘어진 귀, 늘 벌어진 강철 아래턱이 닿는 순간 다물리는 것.
require('../mob3d/lib.cjs')({round:'R2026',kind:'steelJawHound',name:'강철 턱의 사이보그 개',zone:'ep1b09',glb:'assets/r2026/ep1b09-steel-jaw-cyborg-dog.glb',art:'assets/r1395/085-ep1b09-steel-jaw-cyborg-dog/',oldGlb:'assets/r1450/ep1b09-steel-jaw-cyborg-dog.glb',others:['걸어다니는 소형 로봇','설원 잠복 보행기'],eye:[8,18],turn:25,H:[.90,1.12],reach:[1.15,1.75],hitY:[.35,.95]},
 ({M,dur,rest,range,mm,span,ok})=>{
  const top=Math.max(...rest.map(p=>p[1])),z=mm(rest,2);ok(z[1]-z[0]>1.45,'긴 몸과 꼬리 '+(z[1]-z[0]).toFixed(2));ok(z[0]<-.65,'뒤로 뻗은 꼬리 '+z[0].toFixed(2));
  const ear=rest.filter(p=>p[1]>top-.14&&p[2]>.1);ok(span(ear,0)>.40,'옆으로 늘어진 두 귀 '+span(ear,0).toFixed(2));
  // 코끝 근처의 위턱과 아래턱: 쉴 때 벌어져 있고, 물기 직전 더 벌어졌다가 닿는 순간 줄어든다
  const id=rest.map((p,i)=>[p,i]).filter(([p])=>p[2]>z[1]-.10&&Math.abs(p[0])<.06),jaw=id.filter(([p])=>p[1]<.60).map(q=>q[1]),nose=id.filter(([p])=>p[1]>.70).map(q=>q[1]);ok(jaw.length>8&&nose.length>8,'위턱과 강철 아래턱 '+nose.length+'/'+jaw.length);
  const open=P=>Math.hypot(...[0,1,2].map(k=>nose.reduce((s,i)=>s+P[i][k],0)/nose.length-jaw.reduce((s,i)=>s+P[i][k],0)/jaw.length));const a=open(rest),b=open(M.pose('Attack',.45)),c=open(M.pose('Attack',.5));ok(a>.16,'늘 벌어진 턱 '+a.toFixed(2));ok(b>a+.03,'물기 직전 더 벌림 '+b.toFixed(2));ok(c<a-.03&&c<b-.09,'닿는 순간 다문다 '+c.toFixed(2));
 });
