/* R3059 8부 마지막, 교주의 연출을 이용한 공격. 틀은 R3050, 때리는 방법은 R3051 것을 쓴다.
 *  뒤집히는 바닥: 발밑의 돌판이 그의 앞에서부터 한 줄씩 곤두서며 달려온다. 옆으로 비키면 지나간다
 *  한뜻으로 조여드는 힘: 첫 모습에서는 여섯 힘이 한 박자로 맞물려 돌며 좁혀 온다. 꿰매진 뒤에는 그를 붙든 검은 신경 기둥 여섯이 대신 온다. 사이로 빠져나가면 된다
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit;if(!F?.kit||!N?.kit||!W||window.__STORYWORLD_SCENE_ATTACKS_R3059__)return;
const{chime,clank,noise,rumble,thump}=F.kit,{march,wheel}=W,sewn=()=>F.kit.S?.e?.id==='cult04:final-boss';

// k = 한 대의 세기, brand = 낙인(R1358). 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3059)
const TABLE={
 cult04:[{name:'뒤집히는 바닥',run:()=>march({row:'smoke',cell:'slab',group:true,rift:'will',stand:1.1,n:7,tall:3.1,tint:[1.15,1.08,1.15],bit:'bit',pull:()=>rumble(1,1),hit:{fire:2,bits:[['bit',5,4.6,.28]],sound:()=>{clank(.9);thump(.7);}}})},
  {name:'한뜻으로 조여드는 힘',/* R4520 교주의 것 */main:true,run:()=>wheel(sewn()?{row:'nerve',n:6,w:1.3,w1:.7,rep:.05,veil:true,under:true,tall:3.1,halo:'beam',bit:'bit',pull:()=>noise(.16,.9,300,1400,'bandpass'),hit:{fire:5,bits:[['bit',9,4.6,.26]],sound:()=>thump(1.4)}}:{lend:'power',n:6,s:1.5,h:1.45,bit:'spark',pull:()=>chime(2,.9),hit:{fire:8,bits:[['bit',9,4.6,.26]],sound:()=>{chime(1,1);thump(1.3);}}})}]};
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3059__=Object.freeze({revision:'R3059',pure:Object.freeze({TABLE})});
})();
