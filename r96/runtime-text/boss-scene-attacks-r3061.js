/* R3061 사몽 뒤 네 대면의 연출을 이용한 공격. 틀은 R3050, 때리는 방법은 R3051~R3054 것을 쓴다.
 *  교주의 인장: 허공에 찍혀 있던 인장이 머리 위로 와서 도장처럼 내리찍고, 떠 있던 호외가 날을 세워 날아온다
 *  상대 초인: 천장 크레인이 강철 다발을 매단 채 크게 휘두르고, 후광이던 부유 포구가 하나씩 내리꽂힌다
 *  검은 명령선: 기계를 물고 있던 선이 끝을 들어 꽂히고, 같은 선들이 머리 위에서 엇갈려 조인다
 *  페르소나: 감고 있던 가면들이 한꺼번에 눈을 뜨고 둘러싸 좁혀 오고, 상대의 발밑에서 그림자가 줄지어 일어선다
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit,X=window.__STORYWORLD_SCENE_ATTACKS_R3052__?.kit,Y=window.__STORYWORLD_SCENE_ATTACKS_R3053__?.kit,Z=window.__STORYWORLD_SCENE_ATTACKS_R3054__?.kit;if(!F?.kit||!N?.kit||!W||!X||!Y||!Z||window.__STORYWORLD_SCENE_ATTACKS_R3061__)return;
const{chime,clank,noise,rumble,thump}=F.kit,{plunge,volley,snare,march}=W,{stab}=X,{stare}=Y,{swing}=Z;

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3061)
const TABLE={
 'sz115-S05-6':[{name:'찍어 누르는 인장',k:.85,brand:2,run:()=>plunge({lend:'seal',n:2,s:2.5,high:4.8,sink:.4,tail:['fire','smoke'],ember:true,pull:()=>chime(1,.8),hit:{fire:9,ring:'fire',ringAdd:.35,bits:[['ash',9,4.8,.24]],sound:()=>{thump(1.4);clank(1.2);}}})},
  {name:'찢긴 호외',k:.85,run:()=>volley({lend:'paper',n:3,s:1.5,spread:1.7,beside:.5,high:2.8,pull:()=>noise(.09,.6,3800,1500,'highpass'),hit:{fire:3,bits:[['paper',4,3.8,.36,1],['ash',4,3.6,.2]],sound:()=>noise(.14,.18,5200,1700,'highpass')}})}],
 'sz115-S06-5':[{name:'휘두르는 크레인',k:.68,brand:2,run:()=>swing({lend:'crane',n:2,s:2.5,lit:[1.2,1.2,1.22],pull:()=>clank(.7),hit:{fire:9,bits:[['steel',8,4.9,.26]],sound:()=>{clank(1.9);thump(1.1);}}})},
  {name:'내리꽂는 부유 포구',k:.68,brand:2,run:()=>volley({lend:'gun',n:3,gap:.3,s:1.6,axis:Math.PI,spread:1.9,beside:.45,high:3.6,lit:[1.4,1.2,1.2],pull:()=>noise(.1,.7,500,2200,'bandpass'),hit:{fire:8,bits:[['steel',5,4.4,.22]],sound:()=>clank(1.5)}})}],
 'sz115-S06-23':[{name:'모든 권한을 넘기라',k:.34,brand:false,run:()=>stab({lend:'cord',tip:3,n:2,gap:.42,w:.95,w1:.7,tall:4.3,bow:1.3,edge:['beam','beam'],edgeW:.2,pull:()=>noise(.1,.6,900,200),hit:{fire:6,bits:[['ink',8,4.6,.24]],sound:()=>clank(1.4)}})},
  {name:'목덜미를 죄는 선',k:.34,brand:2,run:()=>snare({row:'cord',n:5,w:.5,w1:.5,rep:.14,fan:.5,high:5.6,bend:1.2,flow:1.1,pull:()=>clank(.6),hit:{fire:7,bits:[['ink',8,4.2,.24]],sound:()=>noise(.14,.22,3600,700)}})}],
 'sz115-S07-3':[{name:'더 깨끗한 얼굴들',k:.7,brand:2,run:()=>stare({lend:'mask',n:6,s:1.65,h:1.35,bit:'spark',pull:()=>chime(9,.6),hit:{fire:9,bits:[],sound:()=>{chime(2,1);noise(.18,.5,420,80);}}})},
  {name:'발밑에서 일어선 그림자',k:.7,brand:false,run:()=>march({row:'shadow',halo:'smoke',rim:1.1,sprout:true,under:true,stand:.85,n:7,tall:4.2,fat:2.4,rep:.045,bit:'spark',pull:()=>rumble(.7,.8),hit:{fire:3,bits:[],sound:()=>noise(.14,.35,700,120)}})}]};
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3061__=Object.freeze({revision:'R3061',pure:Object.freeze({TABLE})});
})();
