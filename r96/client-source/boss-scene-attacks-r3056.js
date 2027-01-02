/* R3056 6부 세 보스의 연출을 이용한 공격. 틀은 R3050, 때리는 방법은 R3051~R3053 것을 쓴다.
 *  의존 신호 포식자: 두 주인에게서 빨아들이던 신호가 내 목에 감겨 조이고, 뒤에 꽂혀 있던 창들이 뽑혀 차례로 날아든다
 *  코어 운반 집행자: 성문에 걸려 있던 사슬이 땅으로 내리꽂히고, 성문으로 몰려들던 적들이 줄지어 스쳐 벤다
 *  EGO 강탈 악몽왕: 코어를 움켜쥐던 손이 발밑에서 솟아 쥐고, 코어를 묶은 사슬이 끝을 들어 내리꽂힌다
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit,X=window.__STORYWORLD_SCENE_ATTACKS_R3052__?.kit,Y=window.__STORYWORLD_SCENE_ATTACKS_R3053__?.kit;if(!F?.kit||!N?.kit||!W||!X||!Y||window.__STORYWORLD_SCENE_ATTACKS_R3056__)return;
const{V,around,chime,clank,noise,rumble,thump}=F.kit,{snare,volley,arc,grab}=W,{stab}=X,{rush}=Y;
/* 성문 위에서 두 주인이 붙든 쪽으로 번갈아 뻗는다. 가운데는 보스에 가리므로 비운다 */const lintel=n=>{const[x,y]=around(0,4.7);return Array.from({length:n},(_,i)=>{const k=(i%2?1:-1)*(1.75-.35*(i>>1));return V(x+k,3,y-k);});};

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3056)
const TABLE={
 hando01:[{name:'목을 조르는 의존',share:true,run:()=>snare({row:'signal',n:3,w:.3,w1:.34,rep:.3,fan:.8,high:4.4,flow:1.2,pull:()=>chime(3,.7),hit:{fire:5,bits:[['brick',4,3.8,.22],['slab',4,3.8,.22]],sound:()=>noise(.14,.3,1500,260)}})},
  {name:'주인 없는 창',brand:2,run:()=>volley({lend:'spear',spread:3.3,beside:1.15,high:4,n:4,gap:.25,s:2.9,axis:Math.PI/2,pull:()=>clank(.7),hit:{bits:[['slab',5,4.4,.24]],sound:()=>clank(1.2)}})}],
 hando02:[{name:'내리꽂는 성문 사슬',k:.65,run:()=>arc({row:'chain',under:true,from:lintel,n:3,gap:.3,w:1,w1:.85,rep:.17,flow:.1,tall:4.4,pull:()=>clank(.8),hit:{fire:4,bits:[['slab',5,4.4,.26]],sound:()=>clank(1.6)}})},
  {name:'성문으로 몰려드는 적',k:.65,brand:false,run:()=>rush({lend:'raider',cells:['raider','raider','raider'],n:2,gap:.5,R:3,s:2.4,pass:1.9,lit:[1.1,1.05,1.05],pull:()=>thump(.7),hit:{fire:2,bits:[['slab',5,3.8,.24]],sound:()=>clank(1)}})}],
 hando03:[{name:'코어를 움켜쥔 손',main:true/* 악몽왕의 것(R4506) */,run:()=>grab({cells:['claw'],n:4,s:1.9,foam:'slab',tint:[1.6,1.4,1.7],pull:()=>rumble(.6,.6),hit:{fire:3,bits:[['slab',9,4.4,.26]],sound:()=>thump(1.2)}})},
  {name:'내리꽂는 속박',brand:2,run:()=>stab({lend:'bind',under:true,n:2,gap:.42,w:.5,w1:.44,tall:4.3,edge:['gold','mare'],bow:2.6,pull:()=>clank(.8),hit:{fire:6,bits:[['slab',6,4.4,.26]],sound:()=>clank(1.5)}})}]};
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3056__=Object.freeze({revision:'R3056',pure:Object.freeze({TABLE})});
})();
