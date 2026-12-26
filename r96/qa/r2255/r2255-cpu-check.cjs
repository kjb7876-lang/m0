// R2255 기계재판 연결자(cult06) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 옆으로 긴 피고석 난간(높이보다 넓음), 양 끝에 밧줄로 묶인 두 사람, 아래로 늘어진 구리선, 휘둘러 한쪽 끝으로 들이받기.
require('../mob3d/lib.cjs')({round:'R2255',kind:'trialConnector',name:'기계재판 연결자',zone:'cult06',glb:'assets/mob3d/r2789-cult06-machine-trial-connector.glb',art:'assets/r1392/20-machine-trial-connector/',others:['죄책감 압축결정','EGO 구속 연결자','기계화 기억이주 연결자'],eye:[8,18],rim:true,line:0x3a2a20,turn:50,H:[.92,1.2],float:.08},
 require('../mob3d/flo.cjs')({up:.1,reach:.7,quick:.5,tail:.012,lie:1.2},({rest,range,mm,span,ok})=>{
  ok(span(rest,0)>1.5,'옆으로 긴 난간 '+span(rest,0).toFixed(2));ok(span(rest,0)>span(rest,1)*1.4,'높이보다 넓음');
  for(const s of [-1,1]){const h=rest.filter(p=>p[0]*s>.55&&p[1]>.78&&p[1]<1.0);ok(h.length>60&&span(h,0)>.12,'묶인 사람의 머리 '+s+' '+h.length);}
  const w=rest.filter(p=>p[1]<.36);ok(w.length>60&&span(w,0)>.6,'늘어진 구리선 '+span(w,0).toFixed(2));
  const x=range('Attack',P=>span(P,0));ok(x[10]<x[0]*.8,'한쪽 끝을 앞으로 돌려 들이받음 '+x[10].toFixed(2)+'/'+x[0].toFixed(2));
 }));
