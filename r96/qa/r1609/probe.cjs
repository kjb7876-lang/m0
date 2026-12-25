// R1609 정해진 줄거리(서 있기·달리기·이어 치기·쉬었다 치기·기술 셋·막기·맞기)를 한 번 돌며 모든 뼈 값의 합 넷씩을 적는다.
//  기억사수를 넣으며 계산기에 더한 선택 값(빠른 겨눔·정해 준 획)이 다른 영웅의 움직임을 하나도 바꾸지 않는지 견주는 데 쓴다.
'use strict';
const OTHERS=['slayer','seoha','neon','michaela','lauren','hunter','persona'];
function probe(rig,M){const o=[],V=M.speed,I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],calm:false};let id=0,at=0;
 for(let f=1;f<=780;f++){const t=f/60;I.moving=t>1&&t<2.4||t>8.5&&t<9.5;I.vel=I.moving?[0,V]:[0,0];if(I.moving)I.z+=V/60;if(t>2.6&&I.yaw<2)I.yaw+=.06;
  if(t>=3.2&&t<5.6&&t>=at){I.attack={id:++id,lead:M.hit,cd:M.stroke};at=t+M.stroke;}if(f===400||f===470)I.attack={id:++id,lead:.1,cd:M.stroke};
  if(f===510)I.skill={id:++id,name:'Q'};if(f===560)I.skill={id:++id,name:'W'};if(f===620)I.skill={id:++id,name:'E'};I.guard=f>680&&f<710;if(f===720)I.hurt={id:++id,dx:.3,dz:-1};I.calm=f>740;
  rig.step(1/60,I);if(f%12===0)for(let k=1;k<=4;k++){let s=0;for(let i=0;i<rig.names.length;i++)for(let c=0;c<4;c++)s+=rig.LQ[i*4+c]*Math.cos(i*k*.7+c*1.3+k);o.push(+s.toFixed(4));}}
 return o;}
module.exports={probe,OTHERS};
