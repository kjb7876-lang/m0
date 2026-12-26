// R2028 설원 잠복 보행기(ep1b09) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 납작하고 넓은 등딱지, 땅을 짚은 여섯 발톱, 세 발씩 번갈아 뜨는 걸음(늘 세 발 이상은 땅에), 앞 발톱을 쳐들었다가 닿는 순간 낮게 뻗어 찌름, 쓰러지면 다리가 벌어지며 배가 바닥에 닿음.
require('../mob3d/lib.cjs')({round:'R2028',kind:'snowLurker',name:'설원 잠복 보행기',zone:'ep1b09',glb:'assets/mob3d/r2787-ep1b09-snowfield-lurking-walker.glb',art:'assets/r1395/084-ep1b09-snowfield-lurking-walker/',old:['r1316:snow'],oldGlb:'assets/r1316/mob-snow-lurker-MD28.glb',others:['강철 턱의 사이보그 개','걸어다니는 소형 로봇','태엽 수집자'],eye:[8,18],turn:25,H:[1.0,1.3],reach:[1.0,1.3],hitY:[.2,.9]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>span(rest,1)*1.3&&span(rest,2)>span(rest,1)*1.5,'납작하고 넓음 '+[0,1,2].map(i=>span(rest,i).toFixed(2)).join('×'));
  const foot=P=>[[-1,.5,2],[1,.5,2],[-1,-.35,.5],[1,-.35,.5],[-1,-2,-.35],[1,-2,-.35]].map(([s,a,b])=>mm(P,1,p=>p[0]*s>.3&&p[2]>=a&&p[2]<b)[0]);
  const f=foot(rest);ok(f.every(v=>v<.03),'여섯 발톱이 땅을 짚음 '+f.map(v=>v.toFixed(2)).join('/'));
  const legs=rest.filter(p=>p[1]>.10&&p[1]<.22);ok(!legs.some(p=>Math.abs(p[0])<.3&&Math.abs(p[2])<.5),'배가 땅에서 떨어져 있음');
  const w=range('Walk',foot),up=w.map(a=>a.filter(v=>v>.05).length);ok(Math.max(...up)>=2,'여러 발이 함께 뜸 '+Math.max(...up));ok(w.every(a=>a.filter(v=>v<.04).length>=3),'늘 세 발 이상 땅에');
  for(let i=0;i<6;i++)ok(Math.max(...w.map(a=>a[i]))>.05,'다리 '+i+' 도 걸음에 쓰임');
  const z=range('Attack',P=>mm(P,2)[1]),m=Math.max(...z),k=z.findIndex(v=>v>m-.05);ok(k>=9&&k<=11,'발톱이 가장 앞에 있는 닿는 순간 '+k/20);ok(m>Math.min(...z.slice(0,9))+.25,'뒤로 뺐다가 앞으로 찌름 '+(m-Math.min(...z.slice(0,9))).toFixed(2));
  const y=range('Attack',P=>mm(P,1,p=>p[2]>.55&&Math.abs(p[0])>.3)[0]);ok(y[8]>.3,'찌르기 전 앞 발톱을 쳐듦 '+y[8].toFixed(2));
  const d=M.pose('Death',dur.Death);ok(mm(d,1,p=>Math.abs(p[0])<.3&&Math.abs(p[2])<.4)[0]<.10,'쓰러지면 배가 바닥에 닿음');ok(span(d,0)>span(rest,0)+.15,'다리가 벌어짐 '+span(d,0).toFixed(2));
 });
