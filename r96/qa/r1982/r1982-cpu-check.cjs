// R1982 늪에서 되살아난 혼령체(dist02) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 앞으로 숙인 젖은 머리의 혼령, 어깨의 이끼 덤불, 뒤로 휘어 감기는 안개 꼬리(다리 없음), 두 손을 함께 어깨 높이로 뻗음.
//  같은 늪의 염소머리 악마(R1795)·늪 뿌리 추적자(R1977)와 섞이면 안 된다.
require('../mob3d/lib.cjs')({round:'R1982',kind:'swampSpirit',name:'늪에서 되살아난 혼령체',zone:'dist02',glb:'assets/mob3d/r1982-dist02-swamp-spirit.glb',art:'assets/r380/mobs/',artFile:'swamp-spirit-v1.webp',others:['늪의 염소머리 악마','늪 뿌리 추적자','부정의 잔영'],eye:[8,18],turn:28,H:[1.75,2.05],float:.05,flat:.72},
 require('../mob3d/flo.cjs')({up:.05,reach:.45,quick:.45},({M,dur,rest,range,mm,span,ok})=>{
  const top=Math.max(...rest.map(p=>p[1])),mid=a=>a.reduce((s,p)=>s+p[2],0)/a.length,head=mid(rest.filter(p=>p[1]>top-.25)),hip=mid(rest.filter(p=>p[1]>.80&&p[1]<.95&&Math.abs(p[0])<.14));ok(head>hip+.12,'앞으로 숙인 머리 '+(head-hip).toFixed(2));
  const tail=rest.filter(p=>p[1]<.40);ok(mid(tail)<hip-.12&&mm(tail,2)[0]<-.42,'꼬리는 뒤로 휨 '+mm(tail,2)[0].toFixed(2));
  ok(tail.filter(p=>p[2]>.05).length===0,'앞쪽 아래에 다리가 없음');
  const P=M.pose('Attack',.5),z=mm(P,2)[1],f=P.filter(p=>p[2]>z-.22);ok(f.some(p=>p[0]>.03)&&f.some(p=>p[0]<-.03),'두 손을 함께 뻗음');const y=f.reduce((s,p)=>s+p[1],0)/f.length,hy=mm(P,1)[1];ok(y>1.0&&y<hy-.25,'빛나는 손은 가슴 높이 '+y.toFixed(2)+' / 머리 '+hy.toFixed(2));
 }));
