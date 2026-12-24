// 새 3D 보스 검사 표 — 사몽에서 엔딩까지(84~98번). 칸의 뜻은 ../r1591-cpu-check.cjs 의 B 설명과 같다. dream: 사몽 방에서만 나오는 보스
'use strict';
module.exports={
 coreroot:{name:'코어 아래의 검은 뿌리',zones:['dist05'],dream:true,glb:'assets/r1590/samong-p-boss-core-root.glb',sha:'25a2710821a87a742bd204a84f247cbebc774b9763551f955f92f63b7cfbbd43',max:1.0e6,art:'assets/r380/mobs/samong-p2-core-root-v1.webp',def:true,feet:false,melee:['atk1','atk2'],hold:3.8},
 hostess:{name:'봉합부인',zones:['ep1b05'],dream:true,glb:'assets/r1590/samong-s01-boss-suture-lady.glb',sha:'6b6c74e267b22ca41240eefef94f708a221074080f68764aa5d5dab072a54667',max:1.3e6,art:'assets/r380/mobs/samong-hostess-boss-v1.webp',def:true,feet:false,melee:['atk1','atk2'],hold:3.8},
 patroller:{name:'순찰자',zones:['ep1a09','ep1a10'],dream:true,glb:'assets/r1590/samong-s02-boss-patroller.glb',sha:'84d7d7a8fdbaad1b71d6ab676ec62bea08ab97e7256c4a4a7c2407beab1e6932',max:1.3e6,art:'assets/r380/mobs/samong-patroller-boss-v1.webp',def:true,feet:true,foot:'ft',melee:['atk1','atk2'],hold:3.8},
};
