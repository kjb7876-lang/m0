// R2256 죄책감 압축결정(cult06) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 뿔처럼 뾰족한 꼭대기, 구멍이 깊게 팬 껍질, 공격할 때 껍질이 갈라져 벌어지고 뿔로 내리찍기.
require('../mob3d/lib.cjs')({round:'R2256',kind:'guiltCrystal',name:'죄책감 압축결정',zone:'cult06',glb:'assets/mob3d/r2789-cult06-guilt-compression-crystal.glb',art:'assets/r1392/21-guilt-compression-crystal/',others:['SUPER EGO 판결인장','기계재판 연결자'],eye:[8,18],turn:25,H:[1.5,1.7],float:.08},
 require('../mob3d/flo.cjs')({up:.1,reach:.6,quick:.4,tail:0,lie:1.0},({rest,range,mm,span,ok})=>{
  const w=rest.filter(p=>p[1]>.6&&p[1]<1.0);ok(span(w,0)>.6&&span(w,2)>.6,'둥근 몸통 '+span(w,0).toFixed(2)+'·'+span(w,2).toFixed(2));const t=rest.filter(p=>p[1]>1.55);ok(t.length>8&&span(t,0)<.2,'뾰족한 뿔 '+span(t,0).toFixed(2));
  // 껍질 벌어짐: 쉴 때 붙어 있던 이웃 점 가운데 공격할 때 멀어지는 쌍
  const I=[];for(let i=0;i<rest.length;i+=3)for(let j=i+1;j<rest.length&&I.length<40000;j+=3)if(Math.hypot(rest[i][0]-rest[j][0],rest[i][1]-rest[j][1],rest[i][2]-rest[j][2])<.015)I.push([i,j]);
  const g=range('Attack',P=>I.filter(([i,j])=>Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1],P[i][2]-P[j][2])>.07).length);ok(g[10]>20,'껍질이 갈라져 벌어짐 '+g[10]);ok(g[0]===0&&g[20]===0,'쉴 때는 닫힘 '+g[0]+'·'+g[20]);
 }));
