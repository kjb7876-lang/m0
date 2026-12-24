// 새 3D 보스 검사 표 — 사몽에서 엔딩까지(84~98번). 칸의 뜻은 ../r1591-cpu-check.cjs 의 B 설명과 같다.
'use strict';
module.exports={
 // R1945 강재헌(순서표 88, 사몽 S-04 창 없는 탑)
 kangjaeheon:{name:'강재헌',dream:true,zones:['ep1b08'],glb:'assets/r1590/ep1b08-boss-kang-jaeheon.glb',sha:'95c7af22201094cd2b8580a94d037185632656b5941ba120e8b8971e41fb15a5',max:9e5,art:'assets/r380/mobs/samong-s04-kang-jaeheon-v1.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,3',F:'0,7,11,12'},fall:{'옆':'0,10','앞':'0,10','뒤':'0,10'}},
 // R1946 교주의 인장(순서표 89, 사몽 S-05 경성의 밤)
 cultseal:{name:'교주의 인장',dream:true,zones:['last302'],glb:'assets/r1590/last302-boss-cult-seal.glb',sha:'6cb0a80f21304f74b770431622259c9c7003db29d88a4f9b3654ab61b4cf3620',max:9e5,art:'assets/r1394/04-cult-seal/walk_side6.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,1,2,4,6,15',F:'0,1,2,4,7,15'},fall:{'옆':'0,1,2,3,4,14,15','앞':'0,1,2,3,4,14,15','뒤':'0,1,10,11,12,14'}},
 // R1947 상대 초인(순서표 90, 사몽 S-06 디스토피아)
 rivalsuper:{name:'상대 초인',dream:true,zones:['u201'],glb:'assets/r1590/u201-boss-rival-superhuman.glb',sha:'106cc8a812b01905d923f6c01705fbfdf45dd89d4832625402e5d024d4a41905',max:1.6e6,art:'assets/r1464/b1-rival-superhuman/walk_side6.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,3,13',F:'0,6,14'},fall:{'옆':'0,12,15','앞':'0,12,15','뒤':'0,12,15'}},
 // R1948 총지배인(순서표 92, 사몽역행 RB 맘몬의 만찬)
 grandmanager:{name:'총지배인',dream:true,zones:['ep1b06'],glb:'assets/r1590/ep1b06-boss-general-manager.glb',sha:'01d089a27e408bac042f25cb8468c41a95f980aaa451df062ec10738f90caba8',max:1.1e6,art:'assets/r1395/013-mammon-adult-general-manager/walk_side6.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,5,6,11,14',F:'0,7,10,14'},fall:{'옆':'0,1,14,15','앞':'0,1,14,15','뒤':'0,1,14,15'}},
 whiteguest:{name:'백색 손님',dream:true,zones:['ep1b06'],glb:'assets/r1590/ep1b06-boss-white-guest.glb',sha:'6159871db30b48200e7a52de3f32f9a0ce531d124718f079b429c562357924a8',max:1.1e6,art:'assets/r380/mobs/reverse-m086-v4-right.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,1,2,4',F:'0,5,6,8'},fall:{'옆':'0,1,2,3,14','앞':'0,1,2,3,14','뒤':'0,1,2,3,14'}},
};
