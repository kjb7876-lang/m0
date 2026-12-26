// R1981 거미줄에 묶인 수호병(dist01) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 앞으로 굽은 해골, 속이 어두운 갈비뼈, 등에 박힌 부러진 창대, 늘어진 거미줄, 발목의 검은 기운, 절뚝이는 걸음, 두 갈퀴를 함께 뻗고 앞으로 엎어짐.
//  같은 거미동굴의 기억 운반거미(R1794)와 섞이면 안 된다.
require('../mob3d/lib.cjs')({round:'R1981',kind:'webBoundGuard',name:'거미줄에 묶인 수호병',zone:'dist01',glb:'assets/mob3d/r1981-dist01-web-bound-guardian.glb',art:'assets/r380/mobs/',artFile:'web-bound-guardian-v4.webp',others:['기억 운반거미','쓰러진 수호병','뿌리에 묶인 근위의 기억'],eye:[8,18],turn:28,H:[1.45,1.75],low:.04,deathLow:.06},
 require('../mob3d/hum.cjs')({reach:.30,quick:.35,foot:.38,lie:1.3},({M,dur,rest,range,mm,span,ok})=>{
  const top=Math.max(...rest.map(p=>p[1])),mid=a=>a.reduce((s,p)=>s+p[2],0)/a.length,head=mid(rest.filter(p=>p[1]>top-.20&&Math.abs(p[0])<.10)),hip=mid(rest.filter(p=>p[1]>.62&&p[1]<.76&&Math.abs(p[0])<.13));ok(head>hip+.10,'앞으로 구부정함 '+(head-hip).toFixed(2));
  ok(mm(rest,2)[0]<-.26&&rest.filter(p=>p[2]<-.24&&p[1]>1.0).length>20,'등 뒤로 솟은 창대 '+mm(rest,2)[0].toFixed(2));
  const waist=rest.filter(p=>p[1]>.78&&p[1]<.88&&Math.abs(p[0])<.16);ok(waist.length>40&&mm(waist,0)[1]-mm(waist,0)[0]<.33,'갈비 밑이 잘록함');
  const P=M.pose('Attack',.5),z=mm(P,2)[1],f=P.filter(p=>p[2]>z-.16);ok(f.some(p=>p[0]>.03)&&f.some(p=>p[0]<-.03),'두 손을 함께 뻗음');const y=f.reduce((s,p)=>s+p[1],0)/f.length,hy=mm(P,1)[1];ok(y>.75&&y<hy-.10,'갈퀴는 얼굴보다 아래 '+y.toFixed(2)+' / 머리 '+hy.toFixed(2));
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,2)[1]>.7,'앞으로 엎어짐 '+mm(E,2)[1].toFixed(2));
 }));
