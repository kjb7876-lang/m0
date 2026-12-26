// R1974 검은기둥 가고일 수호자(dist05) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 등에 진 부러진 기둥 두 개, 굽은 뒷다리, 두 손톱으로 앞을 덮치는 공격.
require('../mob3d/lib.cjs')({round:'R1974',kind:'pillarGargoyle',name:'검은기둥 가고일 수호자',zone:'dist05',glb:'assets/mob3d/r2786-dist05-black-pillar-gargoyle.glb',art:'assets/r1395/203-black-pillar-gargoyle-b/',others:['검은기둥 주문사','검은기둥의 순례악마','검은 소환 기둥'],eye:[8,18],turn:28,H:[1.5,1.8],deathLow:.1},
 require('../mob3d/hum.cjs')({reach:.35,quick:.35},({M,dur,rest,range,mm,span,ok})=>{
  // 원화의 등에 진 것은 날개가 아니라 부러진 기둥 두 개다: 양쪽 모두 머리 높이까지 서고, 가운데는 비어 머리가 보인다.
  const b=rest.filter(p=>p[2]<0&&p[1]>1.2),L=b.filter(p=>p[0]>.08),R=b.filter(p=>p[0]<-.08);ok(L.length>30&&R.length>30,'등 뒤 두 기둥 '+L.length+'·'+R.length);
  ok(mm(L,1)[1]>1.35&&mm(R,1)[1]>1.35,'두 기둥이 머리 높이까지 '+mm(L,1)[1].toFixed(2)+'·'+mm(R,1)[1].toFixed(2));ok(Math.abs(mm(L,1)[1]-mm(R,1)[1])>.05,'부러진 높이가 서로 다름');
  const f=rest.map((p,i)=>i).filter(i=>rest[i][2]>.3&&rest[i][1]>.5),z=range('Attack',P=>Math.max(...f.map(k=>P[k][2])));if(f.length)ok(Math.max(...z)>z[0]+.3,'손톱을 앞으로 뻗음 '+(Math.max(...z)-z[0]).toFixed(2));
 }));
