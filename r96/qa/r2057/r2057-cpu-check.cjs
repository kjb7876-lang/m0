// R2057 잠식된 소복 처녀(last302) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 발끝이 땅에서 떠서 떠다니고, 긴 머리가 앞으로 흐른다. 닿는 순간 두 손을 뻗는다. 허리가 꺾이며 바닥까지 무너진다.
//  키는 원화의 보이는 키(193칸, 아낙 211칸)에 맞춰 아낙보다 작다.
require('../mob3d/lib.cjs')({round:'R2057',kind:'sobokNew',name:'잠식된 소복 처녀',zone:'last302',locked:true,glb:'assets/mob3d/r2057-last302-white-maiden.glb',art:'assets/r770/villagers/',artFile:'sobok-idle.webp',src:['assets/r770/villagers/sobok-float.webp','assets/r770/villagers/sobok-atk.webp'],others:['잠식된 약방 아낙','잠식된 어부','불면귀의 안개 잔영'],eye:[8,18],rim:true,line:0x5f606c,mirror:true,turn:40,H:[1.4,1.9],float:.01,low:.06,flat:.62,reach:[.5,1.15],hitY:[.6,1.7]},
 require('../mob3d/flo.cjs')({up:.02,bob:.02,tail:.008,reach:.3,quick:.2,drop:.62,lie:.8}));
