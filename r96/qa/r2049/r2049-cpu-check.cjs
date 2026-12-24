// R2049 최종문 공명기사(u203) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 눈구멍 없는 통 투구, 넓은 어깨 판, 짧고 넓은 칼을 든 오른손. 칼을 뒤로 당겼다가 왼발을 내딛으며 곧게 찌른다.
require('../mob3d/lib.cjs')({round:'R2049',kind:'gateKnightNew',name:'최종문 공명기사',zone:'u203',glb:'assets/r2049/u203-final-gate-echo-knight.glb',art:'assets/r1395/098-u203-final-gate-echo-knight/',others:['이동문 공허잔영','감옥 공명기사','참호 공명기사'],eye:[8,18],rim:true,turn:40,H:[1.50,1.75],low:.045,flat:.62},
 ({M,dur,rest,range,mm,span,ok})=>{
  const y1=mm(rest,1)[1],h=a=>span(rest,0,p=>Math.abs(p[1]-(y1-a))<.03);ok(Math.abs(h(.05)-h(.28))<.06&&h(.05)>.30&&h(.05)<.42,'위아래 굵기가 같은 통 투구 '+h(.05).toFixed(2)+' '+h(.28).toFixed(2));
  ok(span(rest,0,p=>p[1]>.95&&p[1]<1.15)>.72,'넓은 어깨 판');const sw=rest.filter(p=>p[2]>.36&&p[1]>.6);ok(sw.length>20&&sw.every(p=>p[0]<0),'칼은 오른손에서 앞으로');
  const z=range('Attack',P=>mm(P,2)[1]);ok(z[10]>z[8]+.7&&z[10]>1.35&&z[10]>=Math.max(...z)-.06,'닿는 순간 칼끝이 가장 멀리 '+z.map(v=>v.toFixed(2)).join());
  const f=range('Walk',P=>{const L=mm(P,2,p=>p[1]<.08&&p[0]>0),R=mm(P,2,p=>p[1]<.08&&p[0]<0);return L[1]-R[1];});ok(Math.max(...f)>.18&&Math.min(...f)<-.18,'두 발을 번갈아 내딛음');
 });
