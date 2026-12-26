// R2056 잠식된 어부(last302) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 두 발로 걷는 남자, 갈고리를 들었다가 닿는 순간 앞으로 내리찍는다. 무릎 꿇고 엎드린다.
require('../mob3d/lib.cjs')({round:'R2056',kind:'fisherNew',name:'잠식된 어부',zone:'last302',locked:true,glb:'assets/mob3d/r2056-last302-fisher.glb',art:'assets/r763/villagers/',artFile:'fisher-idle.webp',src:['assets/r763/villagers/fisher-walk.webp','assets/r763/villagers/fisher-death.webp'],others:['잠식된 약방 아낙','잠식된 소복 처녀','불면귀의 안개 잔영'],eye:[8,18],rim:true,mirror:true,turn:40,H:[1.5,2.0],low:.06,flat:.62,reach:[.6,1.2],hitY:[.3,1.7]},
 require('../mob3d/hum.cjs')({reach:.35,quick:.25,lie:1.1}));
