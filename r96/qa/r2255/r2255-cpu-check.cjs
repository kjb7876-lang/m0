// R2255 기계재판 연결자(cult06) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 옆으로 긴 피고석 난간(높이보다 넓음), 양 끝에 밧줄로 묶인 두 사람, 아래로 늘어진 구리선, 휘둘러 한쪽 끝으로 들이받기.
require('../mob3d/lib.cjs')({round:'R2255',kind:'trialConnector',name:'기계재판 연결자',zone:'cult06',glb:'assets/mob3d/r2791-cult06-machine-trial-connector.glb',art:'assets/r1392/20-machine-trial-connector/',others:['죄책감 압축결정','EGO 구속 연결자','기계화 기억이주 연결자'],eye:[8,18],rim:true,line:0x3a2a20,turn:54,turnMax:54,H:[.92,1.2],float:.08},
 require('../mob3d/flo.cjs')({up:.1,reach:.7,quick:.5,tail:.012,lie:1.2},({rest,range,mm,span,ok})=>{
  ok(span(rest,0)>1.5,'옆으로 긴 난간 '+span(rest,0).toFixed(2));ok(span(rest,0)>span(rest,1)*1.4,'높이보다 넓음');
  for(const s of [-1,1]){const h=rest.filter(p=>p[0]*s>.55&&p[1]>.78&&p[1]<1.0);ok(h.length>60&&span(h,0)>.12,'묶인 사람의 머리 '+s+' '+h.length);}
  const w=rest.filter(p=>p[1]<.36);ok(w.length>60&&span(w,0)>.6,'늘어진 구리선 '+span(w,0).toFixed(2));
const x=range('Attack',P=>span(P,0));ok(Math.min(...x)>x[0]*.9,'공격 내내 난간 앞면을 보임(R2791: 옆으로 돌면 난간이 가늘어져 안 읽힘) '+Math.min(...x).toFixed(2)+'/'+x[0].toFixed(2));
  const zt=range('Attack',P=>{const T=P.filter(p=>p[1]>.9),B=P.filter(p=>p[1]<.5);const a=q=>q.reduce((t,p)=>t+p[2],0)/q.length;return a(T)-a(B);});ok(Math.min(...zt.slice(0,9))<zt[0]-.12&&Math.max(...zt.slice(9,14))>zt[0]+.12,'뒤로 젖혔다가 앞으로 들이받음 '+Math.min(...zt.slice(0,9)).toFixed(2)+'→'+Math.max(...zt.slice(9,14)).toFixed(2));
 }));
