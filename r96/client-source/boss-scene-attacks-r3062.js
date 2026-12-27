/* R3062 사몽역행 네 대면의 연출을 이용한 공격. 틀은 R3050, 때리는 방법은 R3051~R3054 것을 쓴다.
 *  백색 손님: 천장에서 돌던 중식도가 내려와 둘러싸 좁혀 오고, 박수에 튀던 계급장이 날아와 박힌다
 *  재판관: 매달린 의사봉이 크게 휘둘러 내리치고, 접혀 있던 바닥 두 장이 책장처럼 맞물린다
 *  종이 왕: 사람들을 물고 있던 유리관의 끝이 뱀처럼 들려 파고들고, 왕의 금박 왕관이 머리 위로 건너와 씌워져 조인다
 *  백색 사수: 군악대가 악기를 든 채 줄지어 짓밟고 지나가고, 천장의 조명 지지대가 끊겨 떨어진다
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit,X=window.__STORYWORLD_SCENE_ATTACKS_R3052__?.kit,Y=window.__STORYWORLD_SCENE_ATTACKS_R3053__?.kit,Z=window.__STORYWORLD_SCENE_ATTACKS_R3054__?.kit;if(!F?.kit||!N?.kit||!W||!X||!Y||!Z||window.__STORYWORLD_SCENE_ATTACKS_R3062__)return;
const{chime,clank,noise,rumble,thump}=F.kit,{plunge,volley,wheel,shut}=W,{stab,pinch}=X,{rush}=Y,{swing}=Z,hands=()=>noise(.14,.3,2600,1400,'bandpass');

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3062)
const TABLE={
 'sz115-RB-6':[{name:'돌며 좁혀 오는 중식도',k:.8,brand:2,run:()=>wheel({lend:'blade',n:6,s:1.75,h:1.15,bit:'glass',pull:hands,hit:{fire:8,bits:[['glass',8,4.4,.22]],sound:()=>clank(1.7)}})},
  {name:'튀어 오른 계급장',k:.8,run:()=>volley({lend:'medal',n:3,s:1.15,spread:1.7,beside:.45,high:2.9,lit:[1.2,1.15,1.05],pull:hands,hit:{fire:7,bits:[['glass',4,4,.2]],sound:()=>{clank(1.1);chime(7,.5);}}})}],
 'sz115-RC-3':[{name:'내리치는 의사봉',k:.9,brand:2,run:()=>swing({lend:'gavel',n:1,s:3.7,r:.9,lit:[1.1,1.1,1.12],pull:()=>clank(.8),hit:{fire:9,bits:[['page',9,4.4,.28,1]],sound:()=>{thump(1.7);clank(1.3);}}})},
  {name:'책장처럼 접히는 바닥',k:.9,brand:2,run:()=>shut({lend:'slab',s:3.5,solid:true,pull:()=>rumble(.8,.8),hit:{fire:3,bits:[['page',9,4,.3,1]],sound:()=>{thump(1.5);noise(.2,.3,900,160);}}})}],
 'sz115-RC-6':[{name:'파고드는 유리관',k:.7,brand:2,run:()=>stab({lend:'tube',tip:3,n:2,gap:.42,w:.62,w1:.42,tall:4,bow:1.2,edge:['beam','beam'],edgeW:.2,pull:()=>noise(.1,.6,600,1800,'bandpass'),hit:{fire:7,bits:[['leaf',7,4.2,.22]],sound:()=>{clank(1.1);noise(.12,.2,5200,1700,'highpass');}}})},
  {name:'씌워지는 금박 왕관',k:.7,brand:2,run:()=>pinch({lend:'crown',line:'tube',s:3,pull:()=>chime(3,.7),hit:{fire:9,bits:[['leaf',10,4.4,.26]],sound:()=>{clank(1.7);thump(1);}}})}],
 'sz115-RE-3':[{name:'박자를 맞춘 군홧발',k:.7,brand:2,run:()=>rush({lend:'band',cells:'own',n:4,gap:.36,R:3.1,s:2.55,spread:.62,bite:.1,lit:[1.25,1.25,1.3],pull:()=>{chime(5,.8);chime(7,.6);},hit:{fire:4,bits:[['steel',6,4,.2]],sound:()=>{thump(1.2);clank(.8);}}})},
  {name:'떨어지는 조명 지지대',k:.7,brand:2,run:()=>plunge({lend:'rig',n:2,behind:.32,s:3,high:4.8,sink:.36,lit:[2.3,2.2,2],tail:['beam','smoke'],pull:()=>clank(.9),hit:{fire:10,ring:'beam',ringAdd:.4,bits:[['steel',9,4.9,.24]],sound:()=>{clank(1.9);noise(.18,.3,5200,1600,'highpass');}}})}]};
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3062__=Object.freeze({revision:'R3062',pure:Object.freeze({TABLE})});
})();
