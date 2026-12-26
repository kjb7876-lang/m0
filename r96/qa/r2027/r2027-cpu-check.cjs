// R2027 걸어다니는 소형 로봇(ep1b09) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 가는 두 다리로 선 종 껍데기, 등 뒤로 나온 태엽 열쇠, 걸을 때 두 발이 번갈아 뜸, 몸을 젖혀 감았다가 닿는 순간 껍데기를 숙이고 용수철을 앞으로 쏨, 쏜 용수철은 도로 감김.
require('../mob3d/lib.cjs')({round:'R2027',kind:'springWalker',name:'걸어다니는 소형 로봇',zone:'ep1b09',glb:'assets/mob3d/r2787-ep1b09-walking-small-robot.glb',art:'assets/r1395/086-ep1b09-walking-small-robot/',old:['r1316:robot'],oldGlb:'assets/r1316/md26-small-walking-robot.glb',others:['강철 턱의 사이보그 개','설원 잠복 보행기','태엽 수집자'],eye:[8,18],turn:25,H:[1.25,1.45],reach:[.95,1.25],hitY:[.3,1.0]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>.30&&span(rest,0)<.75,'홀쭉한 종 '+span(rest,0).toFixed(2));
  const leg=rest.filter(p=>p[1]>.12&&p[1]<.28);ok(leg.length>20&&!leg.some(p=>Math.abs(p[0])<.05),'다리가 둘로 갈라져 있음');
  const bk=mm(rest,2,p=>p[1]>.6&&p[1]<.9)[0];ok(bk<-.35,'등 뒤로 나온 태엽 열쇠 '+bk.toFixed(2));
  const f=s=>range('Walk',P=>mm(P,1,p=>p[0]*s>.05&&p[1]<.35)[0]),a=f(1),b=f(-1);ok(Math.max(...a)>.03&&Math.max(...b)>.03,'두 발이 번갈아 뜸 '+Math.max(...a).toFixed(2)+'/'+Math.max(...b).toFixed(2));ok(a.every((v,i)=>Math.min(v,b[i])<.04),'한 발은 늘 땅에');
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.25)[1]),m=Math.max(...z),k=z.findIndex(v=>v>m-.06);ok(k>=9&&k<=11,'용수철이 가장 앞에 있는 닿는 순간 '+k/20);ok(m>z[0]+.6,'용수철을 앞으로 쏨 '+(m-z[0]).toFixed(2));ok(z[20]<z[0]+.05,'다 쏘면 도로 감김 '+(z[20]-z[0]).toFixed(2));
  const top=range('Attack',P=>mm(P,1)[1]);ok(top[10]<top[0]-.15,'닿는 순간 껍데기를 숙임 '+(top[0]-top[10]).toFixed(2));
 });
