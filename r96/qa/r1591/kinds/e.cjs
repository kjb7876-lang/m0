// 새 3D 보스 검사 표 — 사몽에서 엔딩까지(84~98번). 칸의 뜻은 ../r1591-cpu-check.cjs 의 B 설명과 같다.
'use strict';
module.exports={
 // R1945 강재헌(순서표 88, 사몽 S-04 창 없는 탑)
 kangjaeheon:{name:'강재헌',dream:true,zones:['ep1b08'],glb:'assets/r1590/ep1b08-boss-kang-jaeheon.glb',sha:'f5b6fe91163f9ec904370bb441afd08f89e530f386377195cbc14092848e724a',max:9e5,art:'assets/r380/mobs/samong-s04-kang-jaeheon-v1.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,3',F:'0,7,11,12'},fall:{'옆':'0,10','앞':'0,10','뒤':'0,10'}},
 // R1946 교주의 인장(순서표 89, 사몽 S-05 경성의 밤)
 cultseal:{name:'교주의 인장',dream:true,zones:['last302'],glb:'assets/r1590/last302-boss-cult-seal.glb',sha:'6ce564a08338a2e98a237e5f59c4ae1d47183b7742fa7a637436b45b53abc740',max:9e5,art:'assets/r1394/04-cult-seal/walk_side6.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,1,2,4,6,15',F:'0,1,2,4,7,15'},fall:{'옆':'0,1,2,3,4,14,15','앞':'0,1,2,3,4,14,15','뒤':'0,1,10,11,12,14'}},
};
