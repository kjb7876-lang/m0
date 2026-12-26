/* R3055 5부 뒤 네 보스의 연출을 이용한 공격. 틀은 R3050, 때리는 방법은 R3051~R3053 것을 쓴다.
 *  망각 묘지기: 줄에 묶인 기억의 파편이 하나씩 날아와 꽂히고, 비석이 땅을 뚫고 줄지어 솟는다
 *  대수문장 06: 문에 걸린 명령이 둥근 띠로 내려와 조이고, 모래기둥들이 보스를 돌며 안으로 좁혀 든다
 *  아르벨리아: 멎어 있던 사람 그림자들이 움직여 스쳐 지나가고, 지워지던 기록이 머리 위에서 떨어진다
 *  세이렌: 커다란 시곗바늘이 방을 쓸고, 바닥의 케이블이 몸을 일으켜 하나씩 내리꽂힌다
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit,X=window.__STORYWORLD_SCENE_ATTACKS_R3052__?.kit,Y=window.__STORYWORLD_SCENE_ATTACKS_R3053__?.kit;if(!F?.kit||!N?.kit||!W||!X||!Y||window.__STORYWORLD_SCENE_ATTACKS_R3055__)return;
const{chime,clank,noise,rumble}=F.kit,{volley,plunge,sweep,march,wheel,arc,roots}=W,{noose}=X,{rush}=Y,V=(x,h,y)=>[x,h,y];

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3055)
const TABLE={
 kair09:[{name:'날아드는 기억의 파편',k:.85,run:()=>volley({lend:'shard',n:4,gap:.24,s:1.5,axis:.5,stick:.42,lit:[1.1,1.1,1.16],pull:()=>chime(6,.7),hit:{bits:[['slab',5,4.4,.22],['ash',4,3.2,.26,1]],sound:()=>chime(9)}})},
  {name:'솟구치는 비석',brand:false,run:()=>march({row:'mist',cell:'stone',group:true,rift:'beam',stand:1.2,n:7,tall:3.6,tint:[1.35,1.3,1.6],bit:'ash',pull:()=>rumble(.6,.8),hit:{fire:1,bits:[['slab',4,4.4,.28]],sound:()=>clank(.8)}})}],
 kair10:[{name:'조여드는 여섯 고리',run:()=>noose({row:'glyph',rings:2,w:.46,rep:.22,pull:()=>chime(2,.8),hit:{fire:8,bits:[['ash',6,3.6,.24,1]],sound:()=>clank(1.4)}})},
  {name:'좁혀 오는 모래기둥',brand:2,run:()=>wheel({row:'sand',n:6,w:2.5,w1:1.5,rep:.04,veil:true,under:true,tall:3.6,halo:'beam',bit:'grain',pull:()=>noise(.14,1,900,240),hit:{fire:3,bits:[['grain',9,4.2,.22]],sound:()=>noise(.2,.4,1300,220)}})}],
 kair02:[{name:'다시 걷는 그림자',k:.5,run:()=>rush({lend:'shade',cells:['shade','lunge','lunge'],n:3,gap:.4,R:2.9,s:2.6,pass:1.8,tint:[1.15,1.05,1.2],pull:()=>noise(.1,.6,420,130),hit:{fire:2,bits:[['chip',7,3.8,.26,1]],sound:()=>noise(.16,.24,700,180)}})},
  {name:'떨어지는 기록',k:.6,brand:false,run:()=>volley({lend:'record',n:5,gap:.21,s:1.25,axis:.5,pull:()=>noise(.07,.5,3200,1400),hit:{bits:[['chip',7,4,.24,1]],sound:()=>noise(.14,.3,2600,500)}})}],
 kair03:[{name:'시간을 거두는 바늘',k:.75,run:()=>sweep({row:'needle',trail:'sand',dust:true,tip:'spade',w:.42,w1:.2,rep:.3,flow:0,bit:'grain',pull:()=>clank(.7),crack:()=>clank(1.5)})},
  {name:'일어서는 케이블',k:.75,brand:false,run:()=>arc({row:'cable',from:roots('cable',v=>V(v[0],.2,v[2])),n:3,gap:.3,w:.74,w1:.32,flow:1.4,tall:3.4,pull:()=>noise(.1,.5,1800,420),hit:{fire:8,bits:[['ash',4,3.2,.26,1]],sound:()=>noise(.14,.26,4200,700)}})}]};
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3055__=Object.freeze({revision:'R3055',pure:Object.freeze({TABLE})});
})();
