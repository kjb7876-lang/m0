// R1976 안정화 집행체(ep1a08) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 머리 없는 돌 종 몸통, 통 대포 팔 둘, 마름모 무릎 덮개, 두 포구를 나란히 앞으로 내밀어 쏘고 반동으로 물러나는 공격.
require('../mob3d/lib.cjs')({round:'R1976',kind:'stabilizer',name:'안정화 집행체',zone:'ep1a08',glb:'assets/mob3d/r2784-ep1a08-stabilization-enforcer.glb',art:'assets/r1395/210-stabilization-enforcer/',others:['백의 구속자','복도 비명잔영','소독등 타락천사'],eye:[8,18],turn:45,H:[1.6,1.8],low:.05,deathLow:.1,flat:.68},
 require('../mob3d/hum.cjs')({reach:.35,quick:.3,foot:.75},({M,dur,rest,range,mm,span,ok})=>{
  const idx=f=>rest.map((p,i)=>i).filter(i=>f(rest[i])),L=idx(p=>p[0]>.52&&p[1]>.5&&p[1]<.8),R=idx(p=>p[0]<-.52&&p[1]>.5&&p[1]<.8);ok(L.length>120&&R.length>120,'통 대포 '+L.length+'·'+R.length);
  const av=(P,q,a)=>q.reduce((s,k)=>s+P[k][a],0)/q.length;
  for(const [n,q] of [['왼',L],['오른',R]]){ok(span(q.map(i=>rest[i]),2)>.36,n+' 통 굵기');const z=range('Attack',P=>av(P,q,2)),y=range('Attack',P=>av(P,q,1));ok(z[10]>z[0]+.45,n+' 포구가 앞으로 나감 '+(z[10]-z[0]).toFixed(2));ok(y[10]>.85,n+' 포구가 가슴 높이 '+y[10].toFixed(2));ok(z[12]<z[10]-.08,n+' 쏜 뒤 반동으로 물러남 '+(z[12]-z[10]).toFixed(2));}
  const d=range('Attack',P=>av(P,L,2)-av(P,R,2));ok(Math.abs(d[10])<.12,'두 포구가 나란함 '+d[10].toFixed(2));
  const top=rest.filter(p=>p[1]>1.62);ok(top.length>40&&Math.max(...top.map(p=>Math.abs(p[0])))<.3,'머리 없이 좁은 테');
 }));
