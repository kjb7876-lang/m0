// R2018 낡은 장난감 요요(ep1b06b) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 허공에 뜬 두 짝 나무 바퀴, 옆으로 늘어진 줄 고리, 뒤로 감겼다가 눈구멍에서 줄을 곧게 쏨, 쓰러지면 두 짝이 앞뒤로 갈라져 납작하게 누움.
require('../mob3d/lib.cjs')({round:'R2018',kind:'oldYoyo',name:'낡은 장난감 요요',zone:'ep1b06b',glb:'assets/mob3d/r2785-ep1b06b-old-toy-yoyo.glb',art:'assets/r1395/077-ep1b06b-old-toy-yoyo/',others:['고슴도치 가시 사탕','눈보라 속 여우 악마'],eye:[8,18],turn:45,H:[1.05,1.35],float:.12,reach:[1.05,1.3],hitY:[.8,1.15]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>.4&&span(rest,2)<.65,'두 짝을 합친 두께 '+span(rest,2).toFixed(2));const x=mm(rest,0);ok(x[0]<-.72&&x[1]<.64,'오른쪽으로만 늘어진 줄 고리 '+x.map(v=>v.toFixed(2)));
  const flat=M.pose('Attack',0),gap=flat.filter(p=>Math.abs(p[2])<.03&&Math.hypot(p[0],p[1]-.835)>.40&&p[0]>-.3).length;ok(gap===0,'두 짝 사이가 비어 있음 '+gap);
  const f=range('Attack',P=>mm(P,2)[1],40),lo=Math.min(...f.slice(8,19));ok(lo<f[0]-.1,'뒤로 감김 '+lo.toFixed(2));ok(Math.max(...f.slice(0,18))<.75,'미리 쏘지 않음');ok(f[20]>lo+.8,'닿는 순간 줄이 곧게 뻗음 '+f[20].toFixed(2));ok(f[37]<f[0]+.1,'줄을 되감음 '+f[37].toFixed(2));
  const thin=M.pose('Attack',.5).filter(p=>p[2]>.45);ok(span(thin,0)<.25&&span(thin,1)<.35,'앞으로 나간 것은 가는 줄과 고리뿐 '+span(thin,0).toFixed(2)+' × '+span(thin,1).toFixed(2));
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<.35,'납작하게 누움 '+mm(E,1)[1].toFixed(2));ok(mm(E,2)[1]>.55&&mm(E,2)[0]<-.55,'두 짝이 앞뒤로 갈라짐 '+mm(E,2).map(v=>v.toFixed(2)));
 });
