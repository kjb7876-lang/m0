// R2266 꿰맨 아기 인형(사몽 S-01) 새 3D CPU 검사(R2790). 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs. 사몽 방에서만 새 모델, 이야기 방에서는 2D.
//  이 몹만의 모습: 큰 베 머리와 단추 눈, 짧은 다리. 뒤로 젖혔다가 두 팔을 함께 뻗어 덮친다.
const near=(P,y0,y1)=>P.filter(p=>p[1]>y0&&p[1]<y1);
require('../mob3d/lib.cjs')({round:'R2266',kind:'samStitchDoll',name:'꿰맨 아기 인형',zone:'ep1a09',samong:'sz115-S01-3',glb:'assets/mob3d/r2790-samong-stitched-button-doll.glb',art:'assets/r105/drive/',artFile:'prop-doll.webp',others:['짜깁기 정원사'],eye:[8,18],turn:40,line:0x2c211c,rim:true,H:[1.12,1.28],low:.04,deathLow:.09},
 require('../mob3d/hum.cjs')({reach:.30,quick:.4,foot:.24,lie:.8},({rest,range,mm,span,ok})=>{const h=near(rest,.70,1.10);ok(span(h,0)>.54&&span(h,2)>.50,'큰 머리 '+span(h,0).toFixed(2)+'·'+span(h,2).toFixed(2));const w=near(rest,.61,.66);ok(span(h,0)>span(w,0)*1.3,'머리가 목보다 넓음 '+span(w,0).toFixed(2));const z=range('Attack',P=>mm(P,2)[0]);ok(Math.min(...z.slice(6,9))<z[0]-.08,'뒤로 발라당 젖힘 '+Math.min(...z.slice(6,9)).toFixed(2));}));
