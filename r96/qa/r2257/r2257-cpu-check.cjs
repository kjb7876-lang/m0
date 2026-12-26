// R2257 EGO 구속 연결자(cult03) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 두 손의 끈에 매인 무릎 꿇은 인형 둘, 공격할 때 인형을 앞으로 내던짐.
require('../mob3d/lib.cjs')({round:'R2257',kind:'egoBinder',name:'EGO 구속 연결자',zone:'cult03',glb:'assets/mob3d/r2791-cult03-ego-binding-connector.glb',art:'assets/r1392/09-ego-binding-connector/',others:['기계재판 연결자','SUPER EGO 절개결정','ID 잔류 점액체'],eye:[8,18],turn:28,H:[1.55,1.75],low:.06},
 require('../mob3d/hum.cjs')({reach:.2,quick:.3,robe:true},({M,dur,rest,range,mm,span,ok})=>{
  const pup=[-1,1].map(s=>rest.map((p,i)=>i).filter(i=>rest[i][0]*s>.44&&rest[i][1]<.52));
  pup.forEach((q,k)=>{const P=q.map(i=>rest[i]);ok(q.length>150&&mm(P,1)[1]>.38&&span(P,1)>.35,'무릎 꿇은 인형 '+(k?'왼쪽':'오른쪽')+' '+q.length);});
  const A=M.pose('Attack',dur.Attack*.5),z=(P,q)=>q.reduce((a,i)=>a+P[i][2],0)/q.length;
  pup.forEach((q,k)=>ok(z(A,q)-z(rest,q)>.55,'닿는 순간 인형을 앞으로 던짐 '+(z(A,q)-z(rest,q)).toFixed(2)));
 }));
