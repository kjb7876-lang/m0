// R2271 검은 고리의 대련생(사몽 S-03) 새 3D CPU 검사(R2790). 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs. 사몽 방에서만 새 모델, 이야기 방에서는 2D.
//  이 몹만의 모습: 어깨를 두른 링 로프와 네 기둥, 왼주먹을 곧게 내지른다.
const near=(P,y0,y1)=>P.filter(p=>p[1]>y0&&p[1]<y1);
require('../mob3d/lib.cjs')({round:'R2271',kind:'samRopeSparrer',name:'검은 고리의 대련생',zone:'ep1a09',samong:'sz115-S03-3',glb:'assets/mob3d/r2790-samong-black-loop-sparrer.glb',art:'assets/r1394/19-black-loop-sparrer/',others:['흑백 잔상의 투사'],eye:[8,18],turn:28,line:0x24211f,rim:true,H:[1.45,1.75],low:.04,deathLow:.09},
 require('../mob3d/hum.cjs')({reach:.35,quick:.4,foot:.42,lie:1.2},({rest,span,ok})=>{const g=near(rest,1.20,1.45);ok(span(g,0)>.70&&span(g,2)>.55,'둘러진 링 로프 '+span(g,0).toFixed(2)+' '+span(g,2).toFixed(2));}));
