// 새 3D 보스 검사 표 — 사몽에서 엔딩까지(84~98번). 칸의 뜻은 ../r1591-cpu-check.cjs 의 B 설명과 같다. dream: 사몽 방에서만 나오는 보스
'use strict';
module.exports={
 coreroot:{name:'코어 아래의 검은 뿌리',zones:['dist05'],dream:true,glb:'assets/r1590/samong-p-boss-core-root.glb',sha:'1064d9216111a4de882b2f678c9f5c27e2ff0aa234c325b54c87675e34341553',max:1.0e6,art:'assets/r380/mobs/samong-p2-core-root-v1.webp',def:true,feet:false,melee:['atk1','atk2'],hold:3.8},
 hostess:{name:'봉합부인',zones:['ep1b05'],dream:true,glb:'assets/r1590/samong-s01-boss-suture-lady.glb',sha:'f25954d80812aec14add6c346875fa256647cf52cdab8278a7679e132fae4317',max:1.3e6,art:'assets/r380/mobs/samong-hostess-boss-v1.webp',def:true,feet:false,melee:['atk1','atk2'],hold:3.8},
 patroller:{name:'순찰자',zones:['ep1a09','ep1a10'],dream:true,glb:'assets/r1590/samong-s02-boss-patroller.glb',sha:'0d250bc109a435b4a37b278355ba34c142bd0a82c5d1611ce462c871cd074ca9',max:1.3e6,art:'assets/r380/mobs/samong-patroller-boss-v1.webp',def:true,feet:true,foot:'ft',melee:['atk1','atk2'],hold:3.8},
 blackloop:{name:'검은 고리',zones:['dist04'],dream:true,glb:'assets/r1590/samong-s03-boss-black-loop.glb',sha:'d4c896271c910ef5d06dad325434ffb1b74d3d818ba2eeb1ac1839ad55def168',max:1.3e6,art:'assets/r1464/b4-black-loop-boss/idle_side4.webp',def:true,feet:false,melee:['atk1','atk2'],hold:3.8},
 michaela:{name:'미카엘라',zones:['kair05'],dream:true,glb:'assets/r1590/samong-m-boss-michaela.glb',sha:'e313d47e14761f299bf3dfa212cc196920b55fafde58721c903029cc2096b041',max:1.62e6,art:'assets/r380/mobs/persona-michaela-w.webp',def:true,feet:true,foot:'ft',melee:['atk1','atk2'],hold:3.8},
 persona:{name:'페르소나',zones:['cult03'],dream:true,hero:'hwando',glb:'assets/r1590/samong-s07-boss-persona-hwando.glb',sha:'c5efd476babe175ac15bdc2c090751cba3ae99ae6477cbefe82391036b88162e',max:1.62e6,art:'assets/r380/mobs/persona-hwando-w.webp',def:true,feet:true,foot:'ft',melee:['atk1','atk2'],hold:4.0},
};
