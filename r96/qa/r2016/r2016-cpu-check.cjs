// R2016 고슴도치 가시 사탕(ep1b06b) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 허공에 뜬 둥근 엿 덩어리에 별 모양 혹 다섯, 앞으로 뻗친 가시. 때리기 전에 가시를 움츠리며 몸을 모았다가 닿는 순간 길게 뻗고, 쓰러지면 물러지듯 낮게 퍼진다.
require('../mob3d/lib.cjs')({round:'R2016',kind:'spikeCandy',name:'고슴도치 가시 사탕',zone:'ep1b06b',glb:'assets/mob3d/r2791-ep1b06b-hedgehog-spike-candy.glb',art:'assets/r1395/076-ep1b06b-hedgehog-spike-candy/',others:['눈보라 속 여우 악마','낡은 장난감 요요'],eye:[8,18],turn:50,H:[1.35,1.65],float:.08,reach:[1.05,1.3],hitY:[.75,1.2]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>1.2&&span(rest,0)<1.55,'좌우 혹 끝 너비 '+span(rest,0).toFixed(2));const y=mm(rest,1)[0],h=mm(rest,1)[1]-y,top=rest.filter(p=>p[1]>y+h*.92),mid=rest.filter(p=>Math.abs(p[1]-y-h*.45)<.05);ok(span(top,0)<.35&&span(mid,0)>.85,'위로 솟은 둥근 혹 '+span(top,0).toFixed(2)+' / 몸통 '+span(mid,0).toFixed(2));
  const front=range('Attack',P=>mm(P,2)[1],40),lo=Math.min(...front.slice(8,19));ok(front[0]>.8,'평소에도 가시가 앞으로 나와 있음 '+front[0].toFixed(2));ok(lo<front[0]-.3,'때리기 전에 가시를 움츠림 '+lo.toFixed(2));ok(front[20]>lo+.6,'닿는 순간 확 뻗음 '+front[20].toFixed(2));ok(Math.max(...front.slice(0,19))<front[20]-.1,'닿기 전에 먼저 뻗지 않음');ok(front[39]<front[20]-.15,'다 찌르면 거둠');
  const w=range('Attack',P=>span(P,1),40);ok(Math.min(...w.slice(10,19))<w[0]*.93,'힘을 모을 때 몸이 오므라듦');
  const E=M.pose('Death',dur.Death*.99);ok(span(E,1)<h*.7&&span(E,0)>span(rest,0)*.95,'낮고 넓게 퍼짐 '+span(E,1).toFixed(2)+' × '+span(E,0).toFixed(2));
 });
