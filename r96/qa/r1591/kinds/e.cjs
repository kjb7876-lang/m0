// 새 3D 보스 검사 표 — 사몽에서 엔딩까지(84~98번). 칸의 뜻은 ../r1591-cpu-check.cjs 의 B 설명과 같다. dream: 사몽 방에서만 나오는 보스
'use strict';
module.exports={
 coreroot:{name:'코어 아래의 검은 뿌리',zones:['dist05'],dream:true,glb:'assets/r1590/samong-p-boss-core-root.glb',sha:'a858126690fb00ecf1a0075f6056d801ac356d9e33236836faa96d40d153e15c',max:1.0e6,art:'assets/r380/mobs/samong-p2-core-root-v1.webp',def:true,feet:false,melee:['atk1','atk2'],hold:3.8},
 hostess:{name:'봉합부인',zones:['ep1b05'],dream:true,glb:'assets/r1590/samong-s01-boss-suture-lady.glb',sha:'4a383dc7fd00258e720bf7cac7c7db8c808d49bce738204dc7b54530ecb094da',max:1.3e6,art:'assets/r380/mobs/samong-hostess-boss-v1.webp',def:true,feet:false,melee:['atk1','atk2'],hold:3.8},
 patroller:{name:'순찰자',zones:['ep1a09','ep1a10'],dream:true,glb:'assets/r1590/samong-s02-boss-patroller.glb',sha:'062ad5bb7ae2c3699812fd1f3e7374213bf1b930bfffb5bd95560cbb8216897a',max:1.3e6,art:'assets/r380/mobs/samong-patroller-boss-v1.webp',def:true,feet:true,foot:'ft',melee:['atk1','atk2'],hold:3.8},
 blackloop:{name:'검은 고리',zones:['dist04'],dream:true,glb:'assets/r1590/samong-s03-boss-black-loop.glb',sha:'23c1eeb206b5a567966d9a6403ba64f2ef98658af8911c9e07b450a6b5318eda',max:1.3e6,art:'assets/r1464/b4-black-loop-boss/idle_side4.webp',def:true,feet:false,melee:['atk1','atk2'],hold:3.8},
 michaela:{name:'미카엘라',zones:['kair05'],dream:true,glb:'assets/r1590/samong-m-boss-michaela.glb',sha:'4fa143990cab25dd94a4083156abfd25d3e8ec6e82cd28663132e2f108e1c282',max:1.62e6,art:'assets/r380/mobs/persona-michaela-w.webp',def:true,feet:true,foot:'ft',melee:['atk1','atk2'],hold:3.8},
 persona:{name:'페르소나',zones:['cult03'],dream:true,hero:'hwando',glb:'assets/r1590/samong-s07-boss-persona-hwando.glb',sha:'55af9373e918c10fd18776b58210c19faa12dae36f9c71754fdd8ddd27dce006',max:1.62e6,art:'assets/r380/mobs/persona-hwando-w.webp',def:true,feet:true,foot:'ft',melee:['atk1','atk2'],hold:4.0},
};
