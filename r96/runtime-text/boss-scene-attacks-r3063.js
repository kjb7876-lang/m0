/* R3063 마지막 세 대면의 연출을 이용한 공격. 틀은 R3050, 때리는 방법은 R3051~R3054 것을 쓴다.
 *  스토리텔러(빈 얼굴): 천장에서 내려온 낚싯바늘 둘이 크게 휘둘러 낚아채고, 서명을 묶던 핏빛 선이 영웅을 감아 조인다
 *  스토리텔러(마지막 선): 붉은 획이 방을 반 바퀴 가르고, 원고지와 위인전이 낙엽 더미처럼 덮쳐 온다
 *  미카엘라: 카이로의 시계 분침이 단두대처럼 훑고 지나가고, 무너진 성벽이 해일처럼 밀려온다. 문은 때리는 데 쓰지 않는다(문 너머에 사람이 있다)
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit,Z=window.__STORYWORLD_SCENE_ATTACKS_R3054__?.kit;if(!F?.kit||!N?.kit||!W||!Z||window.__STORYWORLD_SCENE_ATTACKS_R3063__)return;
const{chime,clank,noise,rumble,thump}=F.kit,{snare,sweep,wave}=W,{swing}=Z;

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3063)
const TABLE={
 'sz115-RF-1':[{name:'낚아채는 바늘',k:.56,brand:2,run:()=>swing({lend:'hook',n:2,s:2.6,r:.8,lit:[1.35,1.35,1.42],pull:()=>clank(.7),hit:{fire:8,bits:[['ink',7,4.4,.24]],sound:()=>{clank(1.5);noise(.12,.2,5200,1700,'highpass');}}})},
  {name:'되감기는 핏빛 서명',k:.56,brand:2,run:()=>snare({row:'line',n:4,w:.36,w1:.42,rep:.34,fan:.7,high:4.8,flow:-.8,pull:()=>chime(2,.6),hit:{fire:6,bits:[['torn',5,3.6,.32,1]],sound:()=>{noise(.14,.3,3000,700);thump(.8);}}})}],
 'sz115-RG-3':[{name:'허공을 가르는 붉은 획',k:.8,brand:2,run:()=>sweep({row:'stroke',w:.72,w1:.34,rep:.09,flow:0,edge:.12,add:.1,bit:'torn',leaf:true,pull:()=>noise(.12,.7,700,2400,'bandpass'),crack:()=>noise(.2,.26,4200,900)})},
  {name:'낙엽처럼 덮치는 책장',k:.8,brand:2,run:()=>wave({row:'word',material:'page',riders:['torn','tome','torn','torn','torn','tome','torn'],lightRiders:['torn','tome','torn','torn','tome'],s:1.1,h:2.4,thick:.52,rows:1,w:1.8,foam:'torn',tint:[1.06,.98,.88],pull:()=>noise(.16,.9,2600,900,'bandpass')})}],
 'sz115-M-1':[{name:'훑고 가는 시계 분침',k:.8,brand:2,run:()=>swing({lend:'hand',n:1,s:3.5,r:.85,lit:[1.35,1.32,1.4],pull:()=>{clank(.6);chime(1,.6);},hit:{fire:9,bits:[['stone',7,4.4,.26]],sound:()=>{clank(1.9);thump(1);}}})},
  {name:'해일처럼 밀려오는 성벽',k:.9,run:()=>wave({row:'smoke',crest:'link',material:'stone',riders:['wallA','wallB','wallB','wallA'],s:1.98,h:.48,thick:.68,rows:2,w:1.9,foam:'stone',tint:[.91,.93,1.05],pull:()=>rumble(1,1)})}]};
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3063__=Object.freeze({revision:'R3063',pure:Object.freeze({TABLE})});
})();
