// R2010 얼굴 없는 남자의 박수(ep1b05) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 마르고 곧게 선 사람 몸, 가슴 앞에 모은 두 손, 서 있거나 걸을 때 치는 박수, 두 팔을 활짝 벌렸다가 앞으로 길게 뻗어 한 번 크게 손뼉, 쓰러지면 엎어짐.
require('../mob3d/lib.cjs')({round:'R2010',kind:'facelessClapper',name:'얼굴 없는 남자의 박수',zone:'ep1b05',glb:'assets/r2010/ep1b05-faceless-applause.glb',art:'assets/r1394/01-faceless-applause/',old:['r1316:mannequin'],others:['붉은 하이힐 칼날','공중을 가르는 립스틱 탄환'],eye:[8,18],turn:25,H:[1.6,1.8]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>.42&&span(rest,0)<.68,'마른 어깨 '+span(rest,0).toFixed(2));const hand=mm(rest,2,p=>p[1]>1.2&&p[1]<1.42);ok(hand[1]>.18,'가슴 앞에 모은 손 '+hand[1].toFixed(2));
  const gap=range('Idle',P=>{const h=P.filter(p=>p[2]>.17&&p[1]>1.24&&p[1]<1.4);return Math.min(...h.filter(p=>p[0]>0).map(p=>p[0]))-Math.max(...h.filter(p=>p[0]<0).map(p=>p[0]));});ok(Math.min(...gap)<.03&&Math.max(...gap)>Math.min(...gap)+.05,'서서 박수를 침 '+Math.min(...gap).toFixed(3)+'~'+Math.max(...gap).toFixed(3));
  const w=range('Attack',P=>span(P,0)),nose=range('Attack',P=>mm(P,2)[1]),m=Math.max(...nose),k=nose.findIndex(v=>v>m-.06);ok(Math.max(...w.slice(4,9))>w[0]+.35,'먼저 두 팔을 활짝 벌림 '+Math.max(...w.slice(4,9)).toFixed(2));ok(k>=9&&k<=11,'가장 멀리 뻗는 닿는 순간 '+k/20);ok(m>nose[0]+.45,'앞으로 길게 뻗음 '+(m-nose[0]).toFixed(2));
  const S=M.pose('Attack',.5),h=S.filter(p=>p[2]>m-.12),hy=h.reduce((a,p)=>a+p[1],0)/h.length,hx=h.reduce((a,p)=>Math.max(a,Math.abs(p[0])),0);ok(hy>.95&&hy<1.45,'손뼉이 영웅 가슴에서 머리 높이 '+hy.toFixed(2));ok(hx<.14,'두 손이 가운데서 맞닿음 '+hx.toFixed(2));
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<.62,'엎어짐 '+mm(E,1)[1].toFixed(2));
 });
