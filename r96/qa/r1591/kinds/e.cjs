// 새 3D 보스 검사 표 — 사몽에서 엔딩까지(84~98번). 칸의 뜻은 ../r1591-cpu-check.cjs 의 B 설명과 같다. dream: 사몽 방에서만 나오는 보스
'use strict';
module.exports={
 coreroot:{name:'코어 아래의 검은 뿌리',zones:['dist05'],dream:true,glb:'assets/r1590/samong-p-boss-core-root.glb',sha:'1064d9216111a4de882b2f678c9f5c27e2ff0aa234c325b54c87675e34341553',max:1.0e6,art:'assets/r380/mobs/samong-p2-core-root-v1.webp',def:true,feet:false,melee:['atk1','atk2'],hold:3.8},
 hostess:{name:'봉합부인',zones:['ep1b05'],dream:true,glb:'assets/r1590/samong-s01-boss-suture-lady.glb',sha:'f25954d80812aec14add6c346875fa256647cf52cdab8278a7679e132fae4317',max:1.3e6,art:'assets/r380/mobs/samong-hostess-boss-v1.webp',def:true,feet:false,melee:['atk1','atk2'],hold:3.8},
 patroller:{name:'순찰자',zones:['ep1a09','ep1a10'],dream:true,glb:'assets/r1590/samong-s02-boss-patroller.glb',sha:'934ca7a5b29021961f5c215588e5a3cbadfa8fcd5cf8c2c63f1732c0c521c4d0',max:1.3e6,art:'assets/r380/mobs/samong-patroller-boss-v1.webp',def:true,feet:true,foot:'ft',melee:['atk1','atk2'],hold:3.8},
 blackloop:{name:'검은 고리',zones:['dist04'],dream:true,glb:'assets/r1590/samong-s03-boss-black-loop.glb',sha:'d4c896271c910ef5d06dad325434ffb1b74d3d818ba2eeb1ac1839ad55def168',max:1.3e6,art:'assets/r1464/b4-black-loop-boss/idle_side4.webp',def:true,feet:false,melee:['atk1','atk2'],hold:3.8},
 michaela:{name:'미카엘라',zones:['kair05'],dream:true,glb:'assets/r1590/samong-m-boss-michaela.glb',sha:'19e1242d36b2864d298a29a3fbacaa4dfac2a8add5ef29d8a2a15961ffe34eb3',max:1.62e6,art:'assets/r380/mobs/persona-michaela-w.webp',def:true,feet:true,foot:'ft',melee:['atk1','atk2'],hold:3.8},
 persona:{name:'페르소나',zones:['cult03'],dream:true,hero:'hwando',glb:'assets/r1590/samong-s07-boss-persona-hwando.glb',sha:'41ff96ca8adbf86a03ebc2e452a4864833d957c7d6652f156e24bc350fe12d6a',max:1.62e6,art:'assets/r380/mobs/persona-hwando-w.webp',def:true,feet:true,foot:'ft',melee:['atk1','atk2'],hold:4.0},
};
