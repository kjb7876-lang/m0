// R2194 과열 시냅스 점액체(cult02) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 기어다니는 더미의 모습은 ../mob3d/slug.cjs.
//  이 몹만의 모습: 앞 위쪽 한편에 선 볏의 뿔, 뒤로 가늘고 낮게 끌리는 꼬리, 공격 때 온몸이 길게 늘어난다.
require('../mob3d/lib.cjs')({round:'R2194',kind:'synapseSlime',name:'과열 시냅스 점액체',zone:'cult02',glb:'assets/r2194/c102-e3-overheated-synapse-slime.glb',art:'assets/r1392/07-overheated-synapse-slime/',others:['세뇌 신호 점액체','ID 배양 점액체','합일 주파수 결정','신경 케이블 포식체'],old:['r1322:slimeSynapse'],rim:true,eye:[8,18],turn:28,H:[1.0,1.4],tri:[8000,30000]},
 require('../mob3d/slug.cjs')({reach:.4,back:.12},({M,dur,rest,range,mm,span,ok})=>{
  const top=rest.filter(p=>p[1]>mm(rest,1)[1]-.12);ok(top.length>10&&span(top,0)<.35,'꼭대기는 뿔 하나 '+span(top,0).toFixed(2));
  const z0=mm(rest,2)[0],tail=rest.filter(p=>p[2]<z0+.18);ok(mm(tail,1)[1]<.22&&span(tail,0)<.4,'가늘고 낮은 꼬리 '+mm(tail,1)[1].toFixed(2)+' '+span(tail,0).toFixed(2));
  const C=M.pose('Attack',.5*dur.Attack);ok(span(C,2)>span(rest,2)*1.12&&mm(C,1)[1]<mm(rest,1)[1]+.02,'낮고 길게 쏟아짐 '+span(C,2).toFixed(2));
 }));
