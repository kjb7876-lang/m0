// R2017 눈보라 속 여우 악마(ep1b06b) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 낮고 긴 몸, 등 위로 말려 앞으로 감기는 큰 꼬리, 앞뒤로 넓게 디딘 네 발, 바짝 낮췄다가 네 발을 떼고 길게 덮치기.
require('../mob3d/lib.cjs')({round:'R2017',kind:'blizzardFox',name:'눈보라 속 여우 악마',zone:'ep1b06b',glb:'assets/mob3d/r2785-ep1b06b-blizzard-fox-demon.glb',art:'assets/r1395/075-ep1b06b-blizzard-fox-demon/',others:['고슴도치 가시 사탕','박제된 여우의 악마'],eye:[8,18],turn:25,H:[1.12,1.45],reach:[.95,1.3],hitY:[.8,1.25]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>1.6&&span(rest,2)<2.1,'앞뒤로 긴 몸 '+span(rest,2).toFixed(2));const back=mm(rest,1,p=>p[2]>-.05&&p[2]<.25&&p[1]<.85)[1],tail=mm(rest,1,p=>p[2]<-.1)[1];ok(tail>back+.35,'등보다 높이 말린 꼬리 '+tail.toFixed(2)+' / 등 '+back.toFixed(2));
  const hi=rest.filter(p=>p[1]>back+.12&&p[2]<.3),z=[Math.min(...hi.map(p=>p[2])),Math.max(...hi.map(p=>p[2]))];ok(z[0]<-.75&&z[1]>.0,'꼬리가 뒤로 나갔다가 등 위로 감김 '+z.map(v=>v.toFixed(2)));
  const feet=rest.filter(p=>p[1]<.03).map(p=>p[2]);ok(Math.max(...feet)-Math.min(...feet)>.75,'앞뒤로 넓게 디딤 '+(Math.max(...feet)-Math.min(...feet)).toFixed(2));
  const top=range('Attack',P=>mm(P,1,p=>p[2]>.2)[1],40),lo=range('Attack',P=>mm(P,1)[0],40);ok(Math.min(...top.slice(8,17))<top[0]-.05,'덮치기 전에 몸을 낮춤');ok(lo[20]>.05,'닿는 순간 네 발이 땅에서 떨어짐 '+lo[20].toFixed(2));ok(top[20]>top[0]+.10,'솟구침');
  const w=range('Idle',P=>mm(P,2,p=>p[1]>back+.2&&p[2]<.3)[0]);ok(Math.max(...w)-Math.min(...w)>.01,'가만히 있어도 꼬리가 일렁임');
 });
