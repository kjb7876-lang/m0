// R2260 소환좌 칩 수호체(cult04) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 여섯 거미 다리가 받친 갑주 의자, 휘어 오른 등받이, 고개 숙인 사람. 앞다리를 치켜들며 일어섰다가 앞으로 내리찌르기.
require('../mob3d/lib.cjs')({round:'R2260',kind:'chipKeeper',name:'소환좌 칩 수호체',zone:'cult04',glb:'assets/mob3d/r2789-cult04-summoning-seat-chip-keeper.glb',art:'assets/r1392/12-summoning-seat-chip-keeper/',others:['아마겟돈 계산결정','ID 잔류 점액체','SUPER EGO 절개결정'],eye:[8,18],rim:true,line:0x3a2c2a,turn:28,H:[1.55,1.8],low:.05},
 ({M,dur,rest,range,mm,span,ok})=>{
  const T=rest.filter(p=>p[1]<.06),g=[];for(const p of T){const q=g.find(c=>Math.hypot(c[0]-p[0],c[1]-p[2])<.16);if(!q)g.push([p[0],p[2]]);}ok(g.length===6,'땅을 딛는 다리 여섯 '+g.length);
  ok(span(rest,0)>1.1&&span(rest,2)>1.4,'다리를 넓게 벌림 '+span(rest,0).toFixed(2)+'×'+span(rest,2).toFixed(2));
  const top=rest.reduce((q,p)=>p[1]>q[1]?p:q);ok(top[2]<.12,'가장 높은 곳은 등받이 '+top.map(v=>v.toFixed(2)));
  const hd=rest.filter(p=>p[2]>.40&&p[1]>1.15&&Math.abs(p[0])<.25);ok(hd.length>100&&mm(hd,1)[1]<top[1]-.05,'앞으로 숙인 머리 '+hd.length);
  const f=rest.map((p,i)=>i).filter(i=>rest[i][2]>.72&&rest[i][1]<.5),y=range('Attack',P=>f.reduce((s,i)=>s+P[i][1],0)/f.length),z=range('Attack',P=>mm(P,2)[1]);
  ok(Math.max(...y.slice(0,9))>y[0]+.7,'앞다리를 높이 치켜듦 '+Math.max(...y.slice(0,9)).toFixed(2));ok(z[10]>Math.max(...z)-.06,'닿는 순간(.50)에 가장 앞');ok(z[10]-z[0]>.4,'앞으로 뻗음 '+(z[10]-z[0]).toFixed(2));ok(z[10]-z[8]>.3,'마지막 .1초에 빠르게 '+(z[10]-z[8]).toFixed(2));
  const w=Math.max(...range('Walk',P=>Math.max(...f.map(i=>P[i][1]-rest[i][1]))));ok(w>.08,'걸을 때 다리를 듦 '+w.toFixed(2));
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<mm(rest,1)[1]*.72,'주저앉음 '+mm(E,1)[1].toFixed(2));
 });
