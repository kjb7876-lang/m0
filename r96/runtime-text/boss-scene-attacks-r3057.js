/* R3057 7부 네 보스의 연출을 이용한 공격. 틀은 R3050, 때리는 방법은 R3051~R3053 것을 쓴다.
 *  역주행 목격자: 멈춰 있던 차가 파란불에 내달려 스쳐 가고, 전조등 빛이 횡단보도를 반 바퀴 훑는다
 *  야간 감사관: 화면이 모두 빈자리를 비추며 둘러싸 좁혀 오고, 화면에서 풀려나온 필름이 차례로 내리꽂힌다
 *  진술 봉쇄 인과핵: 현관문 두 짝이 양옆에서 맞닫히고, 글을 덮던 먹줄이 내려와 조인다
 *  파란불 집행체: 도로의 고리가 발밑에서 되감겨 조이고, 고리를 돌던 차가 같은 길을 되풀이해 지나간다
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit,X=window.__STORYWORLD_SCENE_ATTACKS_R3052__?.kit,Y=window.__STORYWORLD_SCENE_ATTACKS_R3053__?.kit;if(!F?.kit||!N?.kit||!W||!X||!Y||window.__STORYWORLD_SCENE_ATTACKS_R3057__)return;
const{V,things,chime,clank,noise,rumble,thump}=F.kit,{row}=window.__STORYWORLD_BOSS_SCENES_R2956__.kit,{sweep,arc,shut,snare}=W,{noose}=X,{rush,stare}=Y;
/* 켜져 있는 화면에서 풀려나온다. 모자라면 꺼진 화면도 쓴다 */const reels=n=>{const L=row(things,'screen').sort((a,b)=>(b.on?1:0)-(a.on?1:0)||a.i-b.i);return L.slice(0,n).map(q=>V(q.x,q.h,q.y));};

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3057)
const TABLE={
 murder01:[{name:'파란불 역주행',k:1.25,run:()=>rush({lend:'car',cells:['car','car','car'],n:1,solo:true,R:4,s:3.9,pass:3,dash:.24,trail:'beam',glow:.5,wide:.9,puff:'drop',lit:[1.15,1.17,1.25],pull:()=>noise(.16,.5,240,900,'bandpass'),hit:{v:1.3,shake:.46,ring:'dusk',bits:[['drop',12,5.2,.28],['glass',5,4.4,.22]],sound:()=>noise(.2,.6,3000,700)}})},
  {name:'훑는 전조등',brand:2,run:()=>sweep({row:'beam',trail:'blue',edge:.22,w:.5,w1:1.7,rep:.0001,flow:0,add:.45,light:true,bit:'drop',pull:()=>chime(6,.7),crack:()=>noise(.16,.4,2600,500)})}],
 murder02:[{name:'빈자리를 비추는 화면',run:()=>stare({lend:'screen',open:'void',lit:true,n:6,R:5.2,h:1.4,s:1.5,bit:'grit',pull:()=>noise(.1,.6,1800,3200,'bandpass'),hit:{fire:6,bits:[['grit',7,4.4,.24]],sound:()=>clank(1.1)}})},
  {name:'되감기는 필름',brand:2,run:()=>arc({row:'tape',from:reels,n:3,gap:.3,w:.62,w1:.4,rep:.2,flow:-1.8,tall:3.8,pull:()=>noise(.09,.6,3400,900,'bandpass'),hit:{fire:4,bits:[['grit',5,4,.22]],sound:()=>noise(.12,.26,3200,900)}})}],
 murder04:[{name:'맞닫히는 현관',brand:2,run:()=>shut({lend:'leaf',s:3.2,solid:true,pull:()=>clank(.9),hit:{fire:4,bits:[['grit',8,4.6,.26]],sound:()=>{clank(1.7);thump(1);}}})},
  {name:'말을 묶는 먹줄',run:()=>snare({row:'bar',over:'pen',orep:.1,n:4,w:.5,w1:.1,aw1:.4,rep:.3,fan:.62,high:4.6,flow:.5,pull:()=>noise(.11,.4,500,180),hit:{fire:3,bits:[['blot',9,4,.24]],sound:()=>noise(.16,.34,900,200)}})}],
 murder03:[{name:'되감기는 고리',run:()=>noose({row:'road',w:.62,rep:.2,pull:()=>rumble(.7,.8),hit:{fire:6,bits:[['grit',7,4.4,.24]],sound:()=>clank(1.4)}})},
  {name:'되풀이되는 역주행',/* R4512 집행체의 것 */main:true,k:.8,brand:2,run:()=>rush({lend:'car',cells:['car','car','car'],n:3,solo:true,spread:.6,gap:.44,R:3.4,s:2.6,pass:2.6,trail:'link',wide:.34,glow:.3,tint:[1.05,1.08,1.2],puff:'drop',pull:()=>noise(.13,.5,300,1000,'bandpass'),hit:{bits:[['drop',6,4.6,.24]],sound:()=>noise(.16,.36,2800,700)}})}]};
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3057__=Object.freeze({revision:'R3057',pure:Object.freeze({TABLE})});
})();
