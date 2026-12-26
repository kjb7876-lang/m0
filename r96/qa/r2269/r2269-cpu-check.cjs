// R2269 검은 태양의 학교 순찰자(사몽 S-02) 새 3D CPU 검사(R2790, R2802 에서 꽃 얼굴이 옆에서도 보이게 더 돌리고 밝힘). 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs. 사몽 방에서만 새 모델, 이야기 방에서는 2D.
//  이 몹만의 모습: 해바라기 머리: 넓고 둥근 꽃판이 얼굴 자리에.
const near=(P,y0,y1)=>P.filter(p=>p[1]>y0&&p[1]<y1);
require('../mob3d/lib.cjs')({round:'R2269',kind:'samSunPatrol',name:'검은 태양의 학교 순찰자',zone:'ep1a09',samong:'sz115-S02-4',glb:'assets/mob3d/r2802-samong-black-sun-patrol.glb',art:'assets/r200/shades/',artFile:'sun-patrol.webp',others:['얼굴 없는 학생'],eye:[8,18],turn:50,line:0x1f1816,rim:true,H:[1.55,1.95],low:.04,deathLow:.09},
 require('../mob3d/hum.cjs')({reach:.35,quick:.4,foot:.38},({rest,mm,span,ok})=>{const h=near(rest,1.15,1.70).filter(p=>p[2]>.02);ok(span(h,0)>.46,'해바라기 너비 '+span(h,0).toFixed(2));}));
