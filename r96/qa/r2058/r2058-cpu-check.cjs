// R2058 불면귀의 안개 잔영(last303) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 두 발 없이 끝이 가늘어지는 안개 꼬리로 떠 있고, 닿는 순간 앞으로 덮친다. 떠 있던 몸이 바닥으로 흩어지며 내려앉는다.
require('../mob3d/lib.cjs')({round:'R2058',kind:'insomniaFog',name:'불면귀의 안개 잔영',zone:'last303',locked:true,glb:'assets/mob3d/r2058-last303-insomnia-fog-remnant.glb',art:'assets/r1452/10-insomnia-fog-remnant/',artFile:'walk_side6.webp',others:['잠식된 약방 아낙','잠식된 어부','잠식된 소복 처녀'],eye:[8,18],rim:true,mirror:true,turn:40,H:[1.4,2.1],float:.01,low:.06,flat:.62},
 require('../mob3d/flo.cjs')({up:.02,bob:.03,reach:.3,quick:.2,drop:.62,lie:.8}));
