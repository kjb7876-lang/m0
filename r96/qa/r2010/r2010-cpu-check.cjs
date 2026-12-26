// R2010 얼굴 없는 남자의 박수(ep1b05) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 지역의 2D 원화는 r1395/070(다리 없이 떠 있는 망령)이다. 사몽의 같은 이름 몹은 다른 그림(r1394/01, 양복 사내)을 쓰므로 섞지 않는다.
//  이 몹만의 모습: 다리 없이 뜬 상반신, 아래로 가늘어지는 자락, 넓은 어깨판, 앞으로 내민 큰 두 손, 두 팔을 활짝 벌렸다가 앞에서 한 번 크게 손뼉, 쓰러지면 엎어짐.
const fs=require('fs'),path=require('path'),assert=require('assert'),CS=path.resolve(__dirname,'../../client-source')+'/';
{const T=fs.readFileSync(CS+'mob-2d-r1395-data.js','utf8'),m=T.match(/"([^"]*)":\{"name":"얼굴 없는 남자의 박수"[\s\S]{0,400}?"path":"(assets\/r1395\/[^/]+)\//);assert.ok(m,'2D 표에 있음');assert.strictEqual(m[2],'assets/r1395/070-ep1b05-faceless-mans-applause','이 지역 2D 그림');}
require('../mob3d/lib.cjs')({round:'R2010',kind:'facelessClapper',name:'얼굴 없는 남자의 박수',zone:'ep1b05',glb:'assets/mob3d/r2785-ep1b05-faceless-applause.glb',art:'assets/r1395/070-ep1b05-faceless-mans-applause/',old:['r1316:mannequin'],others:['붉은 하이힐 칼날','공중을 가르는 립스틱 탄환'],eye:[8,18],turn:25,H:[1.35,1.60],float:.08,reach:[1.0,1.35],hitY:[.9,1.3]},
 ({M,dur,rest,range,mm,span,ok})=>{
  const lo=mm(rest,1)[0],at=(P,a,b)=>P.filter(p=>p[1]>a&&p[1]<b);ok(span(at(rest,lo,lo+.12),0)<.30,'아래로 가늘어지는 자락 '+span(at(rest,lo,lo+.12),0).toFixed(2));ok(span(at(rest,.85,1.25),0)>.85,'넓은 어깨판 '+span(at(rest,.85,1.25),0).toFixed(2));ok(mm(rest,2)[1]>.65,'앞으로 내민 두 손 '+mm(rest,2)[1].toFixed(2));
  const gap=P=>{const z=mm(P,2)[1],h=P.filter(p=>p[2]>z-.16),l=h.filter(p=>p[0]>0).map(p=>p[0]),r=h.filter(p=>p[0]<0).map(p=>p[0]);return l.length&&r.length?Math.min(...l)-Math.max(...r):9;};ok(gap(rest)>.20,'서 있을 때는 손을 벌림 '+gap(rest).toFixed(2));
  const w=range('Attack',P=>span(P,0)),z=range('Attack',P=>mm(P,2)[1]);ok(Math.max(...w.slice(4,9))>w[0]+.45,'먼저 두 팔을 활짝 벌림 '+Math.max(...w.slice(4,9)).toFixed(2));const k=z.indexOf(Math.max(...z));ok(k>=10&&k<=12,'가장 멀리 뻗는 닿는 순간 '+k/20);ok(gap(M.pose('Attack',.5))<.06,'두 손이 맞닿음 '+gap(M.pose('Attack',.5)).toFixed(3));
  const y=range('Idle',P=>mm(P,1)[0]);ok(Math.max(...y)-Math.min(...y)>.03,'둥실 떠 흔들림 '+(Math.max(...y)-Math.min(...y)).toFixed(3));const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<.95,'엎어짐 '+mm(E,1)[1].toFixed(2));
 });
