// R2034 기계화 망각거미(u202) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 양쪽 네 개씩 여덟 발이 바닥을 짚음, 나팔 주둥이가 가장 앞, 앞다리를 쳐들었다가 닿는 순간 내리꽂음, 쓰러지면 배가 바닥에 닿고 다리가 벌어짐.
require('../mob3d/lib.cjs')({round:'R2034',kind:'mechSpiderNew',name:'기계화 망각거미',zone:'u202',glb:'assets/r2034/u202-mechanized-oblivion-spider.glb',art:'assets/r1395/090-u202-mechanized-oblivion-spider-1/',others:['복종 봉인구','기계화 문턱 관측거미','감옥 공명기사'],eye:[8,18],turn:28,H:[1.2,1.45],flat:.75},
 ({M,dur,rest,range,mm,span,ok})=>{
  const Z=[[.75,1.1],[.15,.55],[-.5,-.1],[-1.05,-.7]];for(const s of [-1,1])for(const [a,b] of Z)ok(rest.some(p=>p[1]<.03&&p[2]>a&&p[2]<b&&Math.sign(p[0])===s),'발 '+s+' '+a);
  const f=rest.reduce((a,p)=>p[2]>a[2]?p:a);ok(Math.abs(f[0])<.2&&f[1]>.4,'나팔이 가장 앞 '+f.map(v=>v.toFixed(2)).join());
  const claw=range('Attack',P=>mm(P,1,p=>p[2]>.55&&Math.abs(p[0])>.35)[0]);ok(claw[8]>.35,'앞다리를 쳐듦 '+claw[8].toFixed(2));ok(claw[10]<.2,'닿는 순간 내리꽂음 '+claw[10].toFixed(2));
  const z=range('Attack',P=>mm(P,2)[1]);ok(z[10]>=Math.max(...z)-.08&&z[10]>z[8]+.3,'닿는 순간이 가장 앞 '+z.map(v=>v.toFixed(2)).join());
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1,p=>Math.abs(p[0])<.2&&p[2]>-.4&&p[2]<.2)[0]<.08,'배가 바닥에 닿음');ok(span(E,0)>span(rest,0)+.15,'다리가 벌어짐 '+span(E,0).toFixed(2));
 });
