// R2003 살아 움직이는 쓰레기(ep1b02) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 두 발로 선 땅딸막한 봉투 덩이, 한쪽 주먹만 큼(오른쪽이 더 바깥으로 나옴), 주먹을 뒤로 뺐다가 닿는 순간 앞으로 내지름, 걸을 때 두 발이 번갈아 뜸.
require('../mob3d/lib.cjs')({round:'R2003',kind:'movingTrash',name:'살아 움직이는 쓰레기들',zone:'ep1b02',glb:'assets/mob3d/r2003-ep1b02-moving-trash.glb',art:'assets/r1395/061-ep1b02-moving-trash/',old:['r1316:trash','r1317:seal'],oldGlb:'assets/r1316/sw-glb-trash.glb',others:['곰팡이와 오물 봉투','이름 없던 공포'],eye:[8,18],turn:42,H:[1.35,1.6],reach:[.95,1.2],hitY:[.6,1.3]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>1.05&&span(rest,0)<1.4,'너비 '+span(rest,0).toFixed(2));const w=mm(rest,0);ok(-w[0]>w[1]+.02,'오른쪽 주먹이 더 큼 '+w.map(v=>v.toFixed(2)));
  const nose=P=>mm(P,2,p=>p[1]>.55)[1],z=range('Attack',nose),m=Math.max(...z),k=z.findIndex(v=>v>m-.08);ok(k>=9&&k<=11,'주먹이 가장 앞에 있는 닿는 순간 '+k/20);ok(m>z[0]+.45,'앞으로 내지름 '+(m-z[0]).toFixed(2));
  const back=range('Attack',P=>mm(P,2,p=>p[1]>.55)[0]);ok(back[0]-Math.min(...back.slice(0,9))>.15,'먼저 뒤로 뺌 '+(back[0]-Math.min(...back.slice(0,9))).toFixed(2));
  const f=s=>range('Walk',P=>mm(P,1,p=>p[0]*s>.05&&p[1]<.5)[0]),a=f(1),b=f(-1);ok(Math.max(...a)>.04&&Math.max(...b)>.04,'두 발이 뜸');ok(a.every((v,i)=>Math.min(v,b[i])<.05),'한 발은 늘 땅에');
 });
