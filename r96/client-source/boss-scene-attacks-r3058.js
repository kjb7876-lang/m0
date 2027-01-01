/* R3058 8부 앞 다섯 보스의 연출을 이용한 공격. 틀은 R3050, 때리는 방법은 R3051·R3052 것을 쓴다.
 *  하나로 묶인 악몽: 처음으로 되돌아오는 고리가 몸에 옮겨 감겨 조이고, 칩에서 뻗은 신경이 하나씩 끝을 세워 내리꽂힌다
 *  교주가 기다리는 전쟁: 매달려 있던 거대한 팔이 뛰어올라 내리덮고, 이름표를 빨던 관이 영웅에게 꽂힌다
 *  돌아오는 현실의 기억: 하늘이 다른 두 창문이 양옆에서 맞붙고, 차례를 잃은 기억 조각이 돌며 좁혀 온다
 *  처음 세웠던 목표: 두 탑 꼭대기에서 합일 회로가 내리꽂히고, 우리 작전선을 거꾸로 그은 붉은 줄이 바닥을 긁는다
 *  사몽의 문턱: 허공에 늘어선 황금 판이 하나씩 날아와 박히고, 질서의 방벽 두 장이 양옆에서 닫힌다
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit,X=window.__STORYWORLD_SCENE_ATTACKS_R3052__?.kit;if(!F?.kit||!N?.kit||!W||!X||window.__STORYWORLD_SCENE_ATTACKS_R3058__)return;
const{V,things,chime,clank,noise,rumble,thump}=F.kit,{row}=window.__STORYWORLD_BOSS_SCENES_R2956__.kit,{arc,shut,volley,wheel}=W,{rake,stab,noose,pounce}=X;
/* 줄이 나오는 자리: 이름표 아래, 두 탑의 꼭대기 */const tags=n=>row(things,'plate').slice(0,n).map(q=>V(q.x,q.h,q.y)),tops=n=>{const L=row(things,'tower');return L.length<2?null:Array.from({length:n},(_,i)=>{const q=L[i%2];return V(q.x,3-.3*(i>>1),q.y);});};

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3058)
const TABLE={
 cult01:[{name:'처음으로 되돌아오는 고리',run:()=>noose({row:'circuit',w:.4,rep:.24,pull:()=>chime(1,.8),hit:{fire:7,bits:[['bit',7,4.2,.24]],sound:()=>noise(.18,.4,1600,240)}})},
  {name:'칩에서 뻗은 신경',brand:2,run:()=>stab({lend:'nerve',under:true,tip:0,n:2,gap:.42,w:.7,w1:.6,tall:4.2,bow:1.6,edge:['circuit','circuit'],edgeW:.8,pull:()=>noise(.1,.6,700,2200,'bandpass'),hit:{fire:6,bits:[['grit',6,4.2,.22]],sound:()=>noise(.18,.3,2400,300)}})}],
 cult02:[{name:'배양된 거대한 팔',run:()=>pounce({lend:'arm',row:'vein',pull:()=>rumble(.8,.9),hit:{fire:3,bits:[['drop',12,4.8,.26],['grit',5,4,.24]],sound:()=>{thump(1.3);noise(.2,.5,700,110);}}})},
  {name:'이름을 빨아들이는 관',brand:2,run:()=>arc({row:'cable',under:true,from:tags,n:3,gap:.3,w:.4,w1:.6,rep:.26,flow:-1.6,tall:3.8,edge:['vein','vein'],pull:()=>noise(.1,.6,2400,500),hit:{fire:4,bits:[['drop',6,4.2,.24]],sound:()=>noise(.16,.3,1400,220)}})}],
 cult05:[{name:'맞붙는 두 하늘',brand:2,run:()=>shut({lend:'window',s:3.4,solid:true,pull:()=>rumble(.7,.8),hit:{fire:7,bits:[['brick',8,4.6,.28],['glass',6,4.8,.22]],sound:()=>clank(1.6)}})},
  {name:'차례를 잃은 기억',k:.8,brand:2,run:()=>wheel({lend:'shard',n:5,s:1.3,h:.85,bit:'glass',pull:()=>chime(4,.8),hit:{fire:4,bits:[['glass',8,4.6,.22]],sound:()=>chime(9,1)}})}],
 cult06:[{name:'탑에서 내리꽂는 회로',k:.54,brand:2,run:()=>arc({row:'circuit',under:true,from:tops,n:3,gap:.3,w:.8,w1:.62,rep:.1,flow:2.2,tall:4.4,pull:()=>noise(.1,.6,900,2600,'bandpass'),hit:{fire:7,bits:[['bit',6,4.4,.24]],sound:()=>noise(.18,.3,2600,300)}})},
  {name:'거꾸로 그은 작전선',k:.54,run:()=>rake({row:'circuit',n:5,gap:.6,w:.36,bit:'bit',glow:.5,pull:()=>chime(5,.7),crack:()=>noise(.16,.28,3000,500)})}],
 cult03:[{name:'쏟아지는 황금 판',k:.5,brand:2,run:()=>volley({lend:'board',arm:'nerve',rim:'beam',aw:.8,aw1:.3,under:true,beside:.3,n:5,gap:.21,s:1.5,axis:.5,stick:.4,lit:[1.35,1.26,1.05],pull:()=>chime(8,.7),hit:{fire:4,bits:[['gold',5,4.4,.22]],sound:()=>clank(1.2)}})},
  {name:'닫히는 질서의 방벽',/* R4518 백이온의 것 */main:true,run:()=>shut({lend:'barrier',s:3.3,solid:true,pull:()=>clank(1),hit:{fire:9,bits:[['gold',10,4.8,.26]],sound:()=>{clank(1.9);thump(1);}}})}]};
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3058__=Object.freeze({revision:'R3058',pure:Object.freeze({TABLE})});
})();
