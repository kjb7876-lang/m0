// R2032 전쟁기계사냥개(u201) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 네발, 귀가 가장 높음, 몸이 폭보다 훨씬 김, 웅크렸다가 닿는 순간 앞으로 길게 뻗음, 쓰러지면 배를 깔고 엎드림.
require('../mob3d/lib.cjs')({round:'R2032',kind:'warHoundNew',name:'전쟁기계사냥개',zone:'u201',glb:'assets/r2032/u201-war-machine-hound.glb',art:'assets/r1395/088-u201-war-machine-hound/',old:['r1317:warhound'],oldGlb:'assets/r1317/sw-glb-warhound.glb',others:['전쟁기억 정찰드론','참호 공명기사','관리자 추적견'],eye:[8,18],rim:true,turn:28,H:[1.1,1.3],flat:.9},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>span(rest,0)*2.6,'길쭉한 네발 몸 '+span(rest,2).toFixed(2)+'/'+span(rest,0).toFixed(2));
  const foot=(z0,z1,s)=>rest.some(p=>p[1]<.03&&p[2]>z0&&p[2]<z1&&Math.sign(p[0])===s);for(const s of [-1,1]){ok(foot(.3,.7,s),'앞발이 바닥에');ok(foot(-.5,-.05,s),'뒷발이 바닥에');}
  const z=range('Attack',P=>mm(P,2)[1]),y=range('Attack',P=>mm(P,1)[1]);ok(z[10]>z[8]+.35,'웅크렸다가 닿는 순간 앞으로 뻗음 '+z[8].toFixed(2)+'→'+z[10].toFixed(2));ok(z[10]>=Math.max(...z)-.08,'닿는 순간이 가장 앞 '+z.map(v=>v.toFixed(2)).join());ok(y[8]<y[0]-.1,'덮치기 전 몸을 낮춤');
  const w=range('Walk',P=>mm(P,1,p=>p[2]>.25&&p[0]>0&&p[1]<.3)[0]);ok(Math.max(...w)-Math.min(...w)>.05,'걸을 때 앞발을 듦 '+(Math.max(...w)-Math.min(...w)).toFixed(2));
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1,p=>Math.abs(p[2])<.3)[1]<.62,'배를 깔고 주저앉음 '+mm(E,1,p=>Math.abs(p[2])<.3)[1].toFixed(2));
 });
