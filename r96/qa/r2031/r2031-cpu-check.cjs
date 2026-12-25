// R2031 전쟁기억 정찰드론(u201) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 귀에 달린 총열 팔이 옆으로 길게 벌어짐, 발 없이 떠 있음, 닿는 순간 두 총열이 앞으로 나옴, 쓰러지면 바닥에 엎어짐.
require('../mob3d/lib.cjs')({round:'R2031',kind:'scoutDrone',name:'전쟁기억 정찰드론',zone:'u201',glb:'assets/r2031/u201-war-memory-scout-drone.glb',art:'assets/r1395/087-u201-war-memory-scout-drone/',others:['전쟁기계사냥개','참호 공명기사','기계화 문턱 관측거미'],eye:[8,18],turn:40,H:[1.2,1.5],float:.04,flat:.62},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>1.45&&span(rest,0)<1.9,'총열까지의 너비 '+span(rest,0).toFixed(2));
  const z=range('Attack',P=>mm(P,2)[1]),m=Math.max(...z),k=z.findIndex(v=>v>m-.08);ok(k>=9&&k<=12,'총열이 가장 앞에 있는 닿는 순간 '+k/20);ok(m>z[0]+.45,'앞으로 후려침 '+(m-z[0]).toFixed(2));
  const w=range('Attack',P=>span(P,0));ok(w[10]<w[8]-.35,'벌렸던 팔을 오므려 침 '+w[8].toFixed(2)+'→'+w[10].toFixed(2));
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.03,'둥실거림');
 });
