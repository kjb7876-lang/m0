// R1980 약을 갈망하는 자(ep1a10) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 앞으로 굽은 등과 목, 맨손 주먹, 금단으로 잘게 떠는 손, 허리에 당겼다가 어깨 높이로 곧게 지르는 주먹, 뒤로 쓰러짐.
//  예전 이름이 '갈망의 도시짐승'이라(R381) 이름이 비슷한 갈망의 약병핵(R1798)과 섞이면 안 된다.
require('../mob3d/lib.cjs')({round:'R1980',kind:'drugCraver',name:'약을 갈망하는 자',zone:'ep1a10',glb:'assets/mob3d/r1980-ep1a10-drug-craver.glb',art:'assets/r380/mobs/',artFile:'drug-craver-v1.webp',others:['갈망의 약병핵','암시장의 수상한 자','부정의 잔영'],eye:[8,18],turn:28,H:[1.60,1.85],low:.04,deathLow:.06},
 require('../mob3d/hum.cjs')({reach:.30,quick:.35,foot:.38,lie:1.4},({M,dur,rest,range,mm,span,ok})=>{
  const top=Math.max(...rest.map(p=>p[1])),mid=a=>a.reduce((s,p)=>s+p[2],0)/a.length,head=mid(rest.filter(p=>p[1]>top-.26)),hip=mid(rest.filter(p=>p[1]>.70&&p[1]<.90&&Math.abs(p[0])<.15));ok(head>hip+.10,'목이 앞으로 굽음 '+(head-hip).toFixed(2));
  const hands=P=>P.filter(p=>Math.abs(p[0])>.12&&p[2]>.10&&p[1]>.6&&p[1]<1.15),h=range('Idle',P=>{const q=hands(P);return q.reduce((s,p)=>s+p[1],0)/q.length;},24);let turn=0;for(let i=2;i<h.length;i++)if((h[i]-h[i-1])*(h[i-1]-h[i-2])<0)turn++;ok(turn>=5,'금단으로 손을 떪(방향 바뀜 '+turn+'번)');
  const P=M.pose('Attack',.5),z=mm(P,2)[1],f=P.filter(p=>p[2]>z-.08),y=f.reduce((s,p)=>s+p[1],0)/f.length;ok(y>1.0&&y<1.45,'주먹은 어깨 높이로 '+y.toFixed(2));
  const E=M.pose('Death',dur.Death*.99),face=E.filter(p=>p[1]>.0);ok(mm(face,2)[0]<-.9,'뒤로 넘어져 누움 '+mm(face,2)[0].toFixed(2));
 }));
