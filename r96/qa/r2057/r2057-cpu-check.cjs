// R2057 잠식된 소복 처녀(last302) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 허리 아래까지 늘어진 검은 머리, 넓은 소매의 흰 저고리와 긴 치마, 바닥에 닿지 않는 맨발. 떠서 미끄러지고, 닿는 순간 두 소매를 앞으로 뻗는다. 쓰러질 때는 치마부터 주저앉아 옆으로 눕는다.
require('../mob3d/lib.cjs')({round:'R2057',kind:'sobokNew',name:'잠식된 소복 처녀',zone:'last302',locked:true,glb:'assets/r2057/last302-white-maiden.glb',art:'assets/r770/villagers/',artFile:'sobok-idle.webp',src:['assets/r770/villagers/sobok-float.webp','assets/r770/villagers/sobok-atk.webp'],others:['잠식된 약방 아낙','잠식된 어부','불면귀의 안개 잔영'],eye:[8,18],rim:true,mirror:true,turn:40,H:[1.4,1.62],float:.02,low:.3,flat:.45},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(rest.some(p=>p[2]<-.16&&p[1]<.75&&p[1]>.5),'등 뒤로 늘어진 긴 머리');ok(span(rest,0,p=>p[1]>.12&&p[1]<.25)>.42&&span(rest,0,p=>p[1]>1.0&&p[1]<1.1)<.62,'아래로 퍼지는 치마');
  for(const s of [-1,1])ok(rest.some(p=>p[0]*s>.18&&p[1]>.6&&p[1]<.85),'양옆으로 늘어진 넓은 소매');
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.7)[1]);ok(z[10]>.78&&z[10]>=Math.max(...z)-.06&&z[10]>z[7]+.3,'닿는 순간 두 팔을 앞으로 뻗음 '+z.map(v=>v.toFixed(2)).join());
  const b=range('Walk',P=>mm(P,2,p=>p[1]<.5)[0]),a=mm(rest,2,p=>p[1]<.5)[0];ok(Math.min(...b)<a-.05,'떠갈 때 치마가 뒤로 날림');const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.025,'둥실거림');
 });
