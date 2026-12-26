// R2014 박제된 여우의 악마(ep1b06) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 네 발로 선 마른 여우, 뼈빛 탈, 뒤로 뻗은 두 꼬리(위 붉은 꼬리·아래 잿빛 꼬리). 웅크렸다가 튀어 올라 앞발과 탈로 덮치고, 옆으로 쓰러짐.
require('../mob3d/lib.cjs')({round:'R2014',kind:'stitchedFox',name:'박제된 여우의 악마',zone:'ep1b06',glb:'assets/mob3d/r2785-ep1b06-stuffed-fox-demon.glb',art:'assets/r1395/072-ep1b06-stuffed-fox-demon/',old:['r1330:foxDemon'],oldGlb:'assets/r1330/sw-sin7-11-taxidermiedfoxdemon.glb',others:['칼날이 된 지폐','모든 면이 뒷면인 동전'],eye:[8,18],turn:25,H:[1.05,1.35],reach:[1.0,1.30],hitY:[.75,1.25]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>1.9&&span(rest,2)<2.5,'꼬리까지 긴 네발 몸 '+span(rest,2).toFixed(2));const bd=rest.filter(p=>p[2]>-.35);ok(span(bd,0)<.50,'마른 몸 '+span(bd,0).toFixed(2));
  const back=rest.filter(p=>p[2]<-.9);ok(back.some(p=>p[1]>.85)&&back.some(p=>p[1]<.62),'위아래 두 꼬리');ok(back.filter(p=>p[1]>.72&&p[1]<.76).length<back.length*.12,'두 꼬리 사이가 비어 있음');
  const feet=rest.filter(p=>p[1]<.05);ok(new Set(feet.map(p=>(p[0]>0?'L':'R')+(p[2]>0?'F':'B'))).size===4,'네 발이 모두 땅에 닿음');
  const top=range('Attack',P=>mm(P.filter(p=>p[2]>.2),1)[1]),nose=range('Attack',P=>mm(P,2)[1]),m=Math.max(...nose),k=nose.findIndex(v=>v>m-.05);ok(Math.min(...top.slice(4,9))<top[0]-.05,'먼저 웅크림 '+(Math.min(...top.slice(4,9))-top[0]).toFixed(2));ok(Math.max(...top.slice(9,12))>top[0]+.08,'튀어 오름 '+(Math.max(...top.slice(9,12))-top[0]).toFixed(2));ok(k>=9&&k<=12,'가장 멀리 뻗는 닿는 순간 '+k/20);ok(m>nose[0]+.18,'앞으로 덮침 '+(m-nose[0]).toFixed(2));
  const a=range('Walk',P=>mm(P.filter(p=>p[1]<.10&&p[2]>0),2)[1]);ok(Math.max(...a)-Math.min(...a)>.12,'앞발을 번갈아 내디딤 '+(Math.max(...a)-Math.min(...a)).toFixed(2));
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<.60&&span(E,0)>.55,'옆으로 쓰러짐 키 '+mm(E,1)[1].toFixed(2)+' 폭 '+span(E,0).toFixed(2));
 });
