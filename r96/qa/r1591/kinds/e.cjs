// 새 3D 보스 검사 표 — 사몽에서 엔딩까지(84~98번). 칸의 뜻은 ../r1591-cpu-check.cjs 의 B 설명과 같다.
'use strict';
module.exports={
};
// R1950~R1955 사몽역행 보스 여섯(줄을 더하는 자리를 갈라 두어 다른 갈래와 부딪히지 않게). 어느 방에서 나오는지는 ../../r1950/r1950-cpu-check.cjs 가 본다.
//  firsttrumpet·seventhtrumpet 은 무한생존에서 3D 를 켠 사람에게만 나오므로 def:false. storyteller 가 두 번째로 나오는 RG-3(cult06)은 r1950 검사가 본다
Object.assign(module.exports,{
 judge:{name:'재판관',zones:['ep1b03'],dream:true,glb:'assets/r1590/samong-rc-boss-judge.glb',sha:'9afc7351c2aff3e67fc2e373f65ff6e43e2f35bcf2a91ce5649d95b0f6b891e0',max:1.0e6,art:'assets/r380/mobs/reverse-m089-v4-right.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,3',F:'0,5,10'},fall:{'옆':'0,3','앞':'0,3','뒤':'0,3'}},
 paperking:{name:'종이 왕',zones:['ep1b03'],dream:true,glb:'assets/r1590/samong-rc-boss-paper-king.glb',sha:'1e6fdd946bb91f604bfb186743acad0ba8834789c9676479c7a3e3ecb3e50a38',max:1.4e6,art:'assets/r1394/09-paper-king/walk_side6.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,1,2,4,7',F:'0,1,5,8,9'},fall:{'옆':'0,1,2,3,4','앞':'0,1,2,3,4','뒤':'0,12,13'}},
 firsttrumpet:{name:'첫 번째 나팔',zones:['cult02'],dream:true,glb:'assets/r1590/samong-rd-boss-first-trumpet.glb',sha:'4ad95f2244dfd9b21d25f7e22a732bfbdb01edc8c2768dfa35ffa9d0e192fc34',max:1.6e6,art:'assets/r1452/23-first-trumpet/walk_side6.webp',def:false,feet:false,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,2',F:'0,8'},fall:{'옆':'0,6','앞':'0,6','뒤':'0,6'}},
 whiteshooter:{name:'백색 사수',zones:['u202'],dream:true,glb:'assets/r1590/samong-re-boss-white-shooter.glb',sha:'861ba94ea3d437fde958bad8634b2691e727cbc18a473a043659f20a17769193',max:0.8e6,art:'assets/r380/mobs/reverse-m093-v1-right.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,2,5',F:'0,6,10'},fall:{'옆':'0,1,9','앞':'0,1,9','뒤':'0,1,9'}},
 storyteller:{name:'스토리텔러',zones:['cult05'],dream:true,glb:'assets/r1590/samong-rf-boss-storyteller.glb',sha:'670f6871cd8f81fd4dd927eca635aaaae27e87330c79557c44615e78cd735976',max:1.6e6,art:'assets/r380/mobs/samong-rf-storyteller-v1.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,1,4,5,8,11',F:'0,2,8,9,11'},fall:{'옆':'0,1,4,5,8','앞':'0,2,7,8','뒤':'0,3,13'}},
 seventhtrumpet:{name:'일곱 번째 나팔',zones:['cult06'],dream:true,glb:'assets/r1590/samong-rg-boss-seventh-trumpet.glb',sha:'dfd2b108a1d80f997c07fa2460fecf47229fbe6ef5929b8d460506901788420b',max:1.6e6,art:'assets/r1464/b3-seventh-trumpet/walk_side6.webp',def:false,feet:false,melee:['atk1','atk2'],hold:3.8,strike:{S:'0,1,3',F:'0,5,7'},fall:{'옆':'0,1,2','앞':'0,5,6','뒤':'0,9,10'}}
});
