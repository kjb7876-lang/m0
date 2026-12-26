// R2055 잠식된 약방 아낙(last302) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs. 잠긴 지역 둘을 함께 여는 검사와 죽는 몸 검사는 ../r2780.
//  이 몹만의 모습: 두 발로 걷는 치마 차림, 실타래 사발을 들어 앞으로 내민다. 무릎이 꺾여 앞으로 쓰러진다.
require('../mob3d/lib.cjs')({round:'R2055',kind:'herbWifeNew',name:'잠식된 약방 아낙',zone:'last302',locked:true,glb:'assets/mob3d/r2055-last302-herb-wife.glb',art:'assets/r763/villagers/',artFile:'herbwife-idle.webp',src:['assets/r770/villagers/herbwife-hit.webp','assets/r770/villagers/herbwife-death.webp'],old:['r1317:herbwife'],others:['잠식된 어부','잠식된 소복 처녀','불면귀의 안개 잔영'],eye:[8,18],rim:true,mirror:true,turn:40,H:[1.5,1.95],low:.06,flat:.62,reach:[.55,1.15],hitY:[.5,1.7]},
 require('../mob3d/hum.cjs')({robe:true,reach:.2,quick:.12,lie:1.1}));
