// R2054 피리 고블린(last305) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 뾰족한 두건과 찢어진 어깨 망토, 뒤로 뻗은 뿔 같은 귀, 두 손에 비스듬히 든 피리, 큰 장화. 움츠렸다가 앞으로 길게 디디며 피리를 입에 물고 닿는 순간 앞으로 내뻗는다. 맞은 힘에 뒤로 밀려 엉덩방아를 찧고 등으로 눕는다(옆으로 웅크린 옛 자세는 공처럼 보였다).
require('../mob3d/lib.cjs')({round:'R2054',kind:'fluteGoblinNew',name:'피리 고블린',zone:'last305',glb:'assets/mob3d/r2788-last305-flute-goblin.glb',art:'assets/r1395/103-last305-flute-goblin/',artFile:'walk_side6.webp',others:['숲 고블린','중립초원 늑대'],eye:[8,18],rim:true,turn:34,H:[1.3,1.5]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(rest.some(p=>p[1]>1.34&&p[2]>0&&p[2]<.32&&Math.abs(p[0])<.12),'두건 꼭대기');ok(rest.some(p=>p[2]>.50&&p[1]>1.0&&p[1]<1.16&&Math.abs(p[0])<.06),'길게 굽은 코');for(const s of [-1,1])ok(rest.some(p=>p[0]*s>.27&&p[1]>1.08&&p[2]<.02),'뒤로 뻗은 귀');
  ok(rest.some(p=>p[0]>.08&&p[0]<.26&&p[1]>.82&&p[1]<.95&&p[2]>.36),'피리 위 끝');ok(rest.some(p=>p[0]<-.03&&p[1]>.44&&p[1]<.56&&p[2]>.10&&p[2]<.24),'피리 아래 끝');for(const s of [-1,1])ok(rest.some(p=>p[0]*s>.08&&p[1]<.08&&p[2]>.18),'큰 장화');
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.6&&p[1]<1.25)[1]),y=range('Attack',P=>mm(P,1,p=>p[2]>.95)[0]);ok(z[10]>=1.02&&z[10]<1.5,'피리 끝이 영웅에게 닿음 '+z[10].toFixed(2));ok(z[10]>z[6]+.3,'움츠렸다가 내뻗음 '+z[6].toFixed(2)+'→'+z[10].toFixed(2));ok(z[10]>=Math.max(...z)-.08,'닿는 순간이 가장 앞 '+z.map(v=>v.toFixed(2)).join());
  const top=range('Attack',P=>mm(P,1)[1]);ok(Math.min(...top.slice(4,9))<top[0]-.08,'먼저 몸을 움츠림');const w=range('Walk',P=>mm(P,2,p=>p[1]<.05&&p[0]>0)[1]);ok(Math.max(...w)-Math.min(...w)>.22,'걸음 폭 '+(Math.max(...w)-Math.min(...w)).toFixed(2));
 });
