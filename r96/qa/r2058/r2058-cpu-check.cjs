// R2058 불면귀의 안개 잔영(last303) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 엎어 쓴 큰 약사발, 등 오른쪽의 가지와 약주머니 둘, 발 대신 두 갈래 안개 꼬리, 넓은 소매에서 나온 왼손. 손을 거두고 뒤로 떴다가 닿는 순간 앞으로 할퀴고, 옷이 주저앉으며 사발이 바닥에 떨어진다.
require('../mob3d/lib.cjs')({round:'R2058',kind:'insomniaFog',name:'불면귀의 안개 잔영',zone:'last303',locked:true,glb:'assets/r2058/last303-insomnia-fog-remnant.glb',art:'assets/r1452/10-insomnia-fog-remnant/',others:['잠식된 약방 아낙','잠식된 어부','잠식된 소복 처녀'],eye:[8,18],rim:true,mirror:true,rim:true,mirror:true,turn:40,H:[1.55,1.85],float:.02,low:.3,flat:.45},
 ({M,dur,rest,range,mm,span,ok})=>{
  const B=rest.filter(p=>p[1]>1.36&&p[1]<1.46);ok(span(B,0)>.66&&span(B,2)>.60,'넓은 사발 '+span(B,0).toFixed(2)+'×'+span(B,2).toFixed(2));
  ok(rest.some(p=>p[0]<-.24&&p[2]<-.05&&p[1]>1.55),'오른쪽 등 위로 솟은 가지');ok(rest.filter(p=>p[0]<-.38&&p[1]>.9&&p[1]<1.2).length>20,'오른쪽 약주머니');
  ok(rest.some(p=>p[0]>.34&&p[2]>.36&&p[1]>.85),'앞으로 내민 왼손');ok(!rest.some(p=>p[0]<-.30&&p[2]>.34),'오른쪽에는 손이 없음');
  const low=rest.filter(p=>p[1]<.24);ok(low.some(p=>p[0]<-.06)&&low.some(p=>p[0]>.06)&&!low.some(p=>Math.abs(p[0]+.02)<.02),'두 갈래로 나뉜 안개 꼬리');
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.6)[1]);ok(z[8]<z[10]-.6&&z[10]>1.0&&z[10]>=Math.max(...z)-.12,'닿는 순간 손이 앞으로 뻗음 '+z.map(v=>v.toFixed(2)).join());
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.03,'둥실거림');
 });
