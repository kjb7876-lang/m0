// R2051 중립초원 늑대(last304) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 네발 늑대, 앞으로 뻗은 주둥이와 선 두 귀, 등 위로 말려 올라간 밀 이삭 꼬리, 어깨의 이삭. 몸을 낮추고 웅크렸다가 닿는 순간 뛰어들어 문다.
require('../mob3d/lib.cjs')({round:'R2051',kind:'meadowWolf',name:'중립초원 늑대',zone:'last304',glb:'assets/mob3d/r2788-last304-meadow-wolf.glb',art:'assets/r1395/100-last304-meadow-wolf/',others:['중립초원 슬라임','장미이슬 슬라임','숲 고블린','전쟁기계사냥개'],eye:[8,18],rim:true,line:0x5a5040,turn:36,H:[.82,1.02],flat:.6},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>span(rest,0)*2.2,'길쭉한 네발 몸 '+span(rest,2).toFixed(2)+'/'+span(rest,0).toFixed(2));
  const foot=(z0,z1,s)=>rest.some(p=>p[1]<.03&&p[2]>z0&&p[2]<z1&&Math.sign(p[0])===s);for(const s of [-1,1]){ok(foot(.15,.5,s),'앞발이 바닥에');ok(foot(-.62,-.2,s),'뒷발이 바닥에');}
  ok(rest.some(p=>p[2]>.74&&p[1]>.5&&p[1]<.66),'앞으로 뻗은 주둥이');for(const s of [-1,1])ok(rest.some(p=>p[1]>.76&&p[2]>.4&&p[0]*s>.04),'선 두 귀');
  ok(rest.some(p=>p[1]>.84&&p[2]>-.4&&p[2]<.0),'등 위로 말려 올라간 꼬리 끝');ok(mm(rest,2)[0]<-.66,'뒤로 부푼 꼬리');
  const z=range('Attack',P=>mm(P,2)[1]),y=range('Attack',P=>mm(P,1,p=>p[2]>0)[1]);ok(z[10]>=1.0,'문 자리가 영웅에게 닿음 '+z[10].toFixed(2));ok(z[10]>z[8]+.35,'웅크렸다가 닿는 순간 뛰어듦 '+z[8].toFixed(2)+'→'+z[10].toFixed(2));ok(z[10]>=Math.max(...z)-.08,'닿는 순간이 가장 앞 '+z.map(v=>v.toFixed(2)).join());ok(y[8]<y[0]-.1,'뛰어들기 전 앞몸을 낮춤');
  const w=range('Walk',P=>mm(P,2,p=>p[1]<.06&&p[2]>-.05&&p[0]>0)[1]);ok(Math.max(...w)-Math.min(...w)>.2,'걸음 폭 '+(Math.max(...w)-Math.min(...w)).toFixed(2));
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<.62,'쓰러져 눕는다 '+mm(E,1)[1].toFixed(2));
 });
