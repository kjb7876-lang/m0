/* R3054 5부 앞 다섯 보스의 연출을 이용한 공격. 틀은 R3050, 때리는 방법은 R3051·R3052 것을 쓰고, 여기서 하나를 더한다(진자).
 *  과로의 수문장: 관문으로 흐르던 모래가 휘감겨 낫처럼 방을 쓸고, 등 뒤의 관문 두 짝이 양옆에서 닫힌다
 *  대수문장 01: 석상을 잇던 동력 줄이 끝을 들어 하나씩 내리꽂힌다. 떠 있던 명령판이 머리 위로 와서 짓누른다
 *  대수문장 02: 어긋나게 흔들리던 큰 추가 높이 들렸다가 서 있던 자리를 훑고 지나간다. 겹친 명령의 띠가 옮겨 와 조인다
 *  대수문장 04: 온기 없는 불이 바닥을 갈라 달려온다. 벽에서 당기던 명령선이 머리 위로 엇갈려 조인다
 *  대수문장 05: 신경 하나가 어깨 너머로 솟아 두 번 문다. 앞질러 온 신호가 부챗살로 내려친다
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit,X=window.__STORYWORLD_SCENE_ATTACKS_R3052__?.kit;if(!F?.kit||!N?.kit||!W||!X||window.__STORYWORLD_SCENE_ATTACKS_R3054__)return;
const Q=F.kit,{mix,ease,of,things,chime,clank,noise,rumble,whoosh}=Q,{now,hits,span,side,P}=N.kit,{limb,snare,plunge,sweep,march,shut,aimer,borrow,crash}=W,{fang,rake,noose,stab}=X;
const HIT=1.1,BLOW=.35,SX=Math.SQRT1_2,deep=(x,y)=>(x+y)*SX;

/* 진자: 흔들리던 추가 매달린 자리째 영웅 머리 위로 옮겨 와 한쪽으로 높이 들렸다가, 서 있던 자리를 훑고 반대쪽으로 솟는다.
 * 좌우로만 지나가므로 앞이나 뒤로 비키면 된다. 둘째 추는 반대쪽에서 엇박자로 온다 */
function swing(o){const A=now(),n=o.n??2,gap=o.gap??.46,LEN=o.len??5.2,TOP=LEN+.95,p=P(),list=of(things,o.lend).filter(q=>q.life===Infinity).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,n);if(list.length<n)return null;const T=[],first=side(list[0].x-p.x,list[0].y-p.y)<0?-1:1;
 list.forEach((q,i)=>{const at=HIT+i*gap,m=aimer(at-.32,i?.24:0),s=i%2?-first:first,home={...q},rod=q.rod,far=rod?.front;T.push(m);let done=false;/* R4590 매단 자리는 천장에 박힌 채로 있다. 가는 줄이 팔뚝처럼 굵어져 길게 뻗으며 추를 휘두른다(추만 공중에서 따라다니지 않게) */const ends=limb?.on()&&rod?[rod.p[0],rod.p[3]].sort((a,b)=>b[1]-a[1]):null,root=ends&&[...ends[0]],L=root?limb.arm({aw:.7,aw1:.4,...o},i):null,thin=rod?.a;
  hits(at,BLOW,h=>Math.abs(side(h.x-m.x,h.y-m.y))<1.25&&Math.abs(deep(h.x-m.x,h.y-m.y))<(o.r??.68));
  A.back.push(()=>{if(rod){rod.front=far;if(L?.[0])rod.a=thin;}if(q.move===home.move)Object.assign(q,{...home,tint:q.tint});});
  borrow(q,(v,dt,was)=>{const t=A.t;home.move?.(home,dt);const go=ease(span(t,i*.1,.6+i*.1)),pull=ease(span(t,at-.62,at-.3)),k=span(t,at-.27,at+.27),off=ease(span(t,at+.34,at+1)),g=go*(1-off),hold=1.02+.2*pull+Math.sin(t*46)*.012*pull,th=s*hold*Math.cos(k*Math.PI);
   /* 매달린 자리와 기울기를 섞고 추의 자리는 거기서 셈한다: 줄이 늘어나거나 끊겨 보이지 않는다 */
   const h0=home.top||[was.x,TOP,was.y],top=[mix(h0[0],m.x,g),mix(h0[1],TOP,g),mix(h0[2],m.y,g)],a=mix(home.th??0,th,g),d=Math.sin(a)*LEN*SX;v.top=top;v.th=a;v.rot=a;v.x=top[0]+d;v.y=top[2]-d;v.h=top[1]-Math.cos(a)*LEN;if(L&&t>at+.3){const w=limb.aside([v.x,v.h,v.y],1.9*ease(span(t,at+.3,at+.4))*(1-span(t,at+.9,at+1)),-s);v.x=w[0];v.y=w[2];}v.s=mix(was.s,o.s??was.s,g);v.base=false;v.front=g>.5?null:was.front;if(rod)rod.front=v.front;
   if(L?.[0]){rod.a=thin*(1-span(t,0,.15)*(1-span(t,at+.95,at+1.02)));limb.reach(L,root,[v.x-Math.sin(a)*v.s*.4*SX,v.h+Math.cos(a)*v.s*.4,v.y+Math.sin(a)*v.s*.4*SX],.1*g,.3*g*(1-span(t,at-.27,at)*(1-span(t,at,at+.27))),span(t,0,.15)*(1-span(t,at+.9,at+1.02)),s,1-span(t,at-.3,at-.16)*(1-span(t,at+.2,at+.5)));}
   if(!v.hiss&&t>=at-.27){v.hiss=true;whoosh(1.4);}},o.lit);q.hiss=false;
  m.done=()=>{if(done||A.t<at)return;done=true;crash(m.x,m.y,{v:.9,shake:.36,...o.hit});};});
 return{len:HIT+(n-1)*gap+1.05,sound:[[0,()=>o.pull?.()],[.5,()=>o.pull?.()]],tick(dt){for(const m of T){m.tick(dt);m.done();}}};}

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3054)
const hush=()=>noise(.1,.8,2400,500);
const TABLE={
 kair04:[{name:'모래 낫',k:.9,run:()=>sweep({row:'sand',trail:'hour',edge:.24,back:'beam',backW:.62,veil:2,sickle:true,w:2.1,w1:.7,rep:.05,flow:2.2,bit:'grain',pull:hush,crack:()=>noise(.2,.4,1700,240)})},
  {name:'닫히는 관문',brand:false,run:()=>shut({lend:'leaf',s:3,pull:()=>rumble(.8,.8),hit:{fire:8,bits:[['grain',10,4.4,.22]],sound:()=>clank(1.7)}})}],
 kair05:[{name:'끊기지 않는 동력',k:.6,run:()=>stab({lend:'link',n:3,gap:.3,w:.34,w1:.24,tall:4.2,pull:()=>chime(3,.8),hit:{fire:7,bits:[['grain',4,3.8,.22]],sound:()=>clank(.9)}})},
  {name:'짓누르는 명령',k:.6,brand:false,run:()=>plunge({lend:'edict',n:2,s:1.75,high:4.6,sink:.42,pull:()=>chime(1,.8),hit:{fire:5,bits:[['ash',5,3.8,.26],['grain',5,4.4,.2]],sound:()=>clank(1.4)}})}],
 kair06:[{name:'흔들리는 진자',run:()=>swing({lend:'bob',n:2,s:2.15,lit:[1.25,1.22,1.2],pull:()=>clank(.5),hit:{fire:5,bits:[['leaf',8,4.4,.26,1]],sound:()=>noise(.18,.3,900,160)}})},
  {name:'조여드는 명령',brand:false,run:()=>noose({row:'rule',rings:2,w:.5,rep:.2,pull:()=>chime(5,.7),hit:{fire:6,bits:[['leaf',6,3.6,.24,1]],sound:()=>{chime(8,.8);clank(.8);}}})}],
 kair07:[{name:'차가운 불길',run:()=>march({row:'cold',add:.3,under:true,stand:.8,n:7,tall:4.4,fat:2.5,rep:.045,bit:'ash',pull:()=>noise(.16,.8,420,1300,'bandpass'),hit:{fire:4,bits:[['ash',3,3.6,.24,1]],sound:()=>noise(.12,.3,1500,260)}})},
  {name:'조여드는 명령선',brand:2,run:()=>snare({row:'wire',n:5,w:.27,w1:.27,rep:.5,fan:.5,high:5.6,bend:1.5,flow:.8,pull:()=>clank(.5),hit:{fire:8,bits:[['ash',5,3.6,.24,1]],sound:()=>noise(.12,.2,5200,1800,'highpass')}})}],
 kair08:[{name:'명령하는 신경줄',run:()=>fang({row:'nerve',cell:'bulb',s:1.7,n:2,pull:()=>noise(.07,.4,700,2400,'bandpass'),hit:{fire:6,bits:[['chip',6,4.2,.24]],sound:()=>noise(.16,.24,2600,300)}})},
  {name:'앞질러 온 신호',brand:false,run:()=>rake({row:'pulse',n:5,gap:.66,w:.34,bit:'spark',glow:.6,pull:()=>chime(7,.7),crack:()=>noise(.14,.26,4200,700)})}]};
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3054__=Object.freeze({revision:'R3054',pure:Object.freeze({TABLE}),kit:Object.freeze({swing})});
})();
