// R1978 치료거부의 가면(ep1a11) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 볼록한 가면(오뚝한 콧날), 뒤로 흩날리는 머리채, 두 쌍의 붕대 끈, 쏠 때만 입에서 나오는 붉은 기운(평소에는 가면 안에 숨음).
require('../mob3d/lib.cjs')({round:'R1978',kind:'refusalMask',name:'치료거부의 가면',zone:'ep1a11',glb:'assets/r1978/ep1a11-treatment-refusal-mask.glb',art:'assets/r380/mobs/',artFile:'treatment-refusal-mask-v1.webp',old:['r1316:mask'],oldGlb:'assets/r1316/mob-refusal-mask-3d.glb',others:['오만의 흰 가면','초천사의 웃는 가면','거짓천국 근위천사'],eye:[8,18],turn:45,H:[1.35,1.6],float:.03,low:.06,deathLow:.12,flat:.76},
 require('../mob3d/flo.cjs')({up:.03,reach:.3,quick:.35,drop:.76,lie:1.2},({M,dur,rest,range,mm,span,ok})=>{
  const nz=rest.filter(p=>p[1]>.46&&p[1]<.60&&p[2]>.1),mid=mm(nz,2,p=>Math.abs(p[0])<.05)[1],side=mm(nz,2,p=>Math.abs(p[0])>.12&&Math.abs(p[0])<.2)[1];ok(mid-side>.04,'오뚝한 콧날 '+(mid-side).toFixed(2));
  ok(mm(rest,2)[0]<-.75,'뒤로 흐르는 머리채와 끈 '+mm(rest,2)[0].toFixed(2));ok(mm(rest,0)[0]<-.55&&mm(rest,0)[1]>.55,'양옆 붕대 끈');
  // 붉은 기운: 쉴 때 가면 앞면보다 안쪽, 쏘는 순간 앞면 밖으로
  const L=rest.map((p,i)=>i).filter(i=>rest[i][1]>.34&&rest[i][1]<.46&&Math.abs(rest[i][0])<.13),far=P=>{const s=L.map(i=>P[i][2]).sort((a,b)=>b-a);return s[0];};
  const z=range('Attack',P=>far(P)-mm(P.filter((p,i)=>rest[i][2]>.24&&Math.abs(rest[i][0])<.08),2)[0]);ok(z[10]-z[0]>.12,'쏠 때 입에서 나오는 붉은 기운 '+(z[10]-z[0]).toFixed(2));
  const top=range('Attack',P=>mm(P,2)[1]);ok(top[0]-Math.min(...top.slice(0,9))>.1,'쏘기 전에 뒤로 젖힘 '+(top[0]-Math.min(...top.slice(0,9))).toFixed(2));
 }));
