// R2040 기계화 문턱 관측거미(u204) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 상자 몸에 앞으로 나온 경통 외눈, 등에 진 압력통, 땅을 짚는 다리 여섯. 앞다리를 쳐들며 경통을 당겼다가 닿는 순간 경통이 튀어나오고, 배로 내려앉아 죽는다.
require('../mob3d/lib.cjs')({round:'R2040',kind:'mechWatchSpider',name:'기계화 문턱 관측거미',zone:'u204',locked:true,glb:'assets/r2040/u204-mech-threshold-watch-spider.glb',art:'assets/r1395/218-threshold-observer-spider/',others:['문턱 관측거미','기계화 망각거미','기계화 기억 공백 망령','제3감시안 관측거미'],eye:[8,18],rim:true,turn:28,H:[.8,1.1],low:.02,flat:.66},
 ({M,dur,rest,range,mm,span,ok})=>{
  for(const s of [-1,1])for(const [a,b] of [[.3,.6],[-.15,.15],[-.6,-.3]])ok(rest.some(p=>p[0]*s>.3&&p[1]<.04&&p[2]>a&&p[2]<b),'땅 짚은 다리 여섯');ok(rest.some(p=>Math.abs(p[0])<.1&&p[2]>.48&&p[1]>.55),'앞으로 나온 경통');ok(rest.some(p=>p[2]<-.42&&p[1]>.7),'등에 진 압력통');
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.42&&Math.abs(p[0])<.15)[1]);ok(z[10]>z[8]+.35&&z[10]>=Math.max(...z)-.06,'닿는 순간 경통이 튀어나옴 '+z.map(v=>v.toFixed(2)).join());
  const y=range('Attack',P=>mm(P,1,p=>p[2]>.35&&Math.abs(p[0])>.25)[1]);ok(Math.max(...y)>.75,'앞다리를 쳐듦 '+Math.max(...y).toFixed(2));
 });
