// R4052 — 타격 빛. 칼이 닿은 그 자리에서 짧은 빛이 퍼져 몹의 맞은 쪽·영웅의 앞섶·발밑 바닥을 함께 비춘다
//  (사용자 2026-12-31 "모델링이나 연출부분이 고퀄 aaa급게임이랑 조금 차이가 나는거 같아서 그거 품질이 올랐으면").
//  까닭: 지금은 맞은 몹이 통째로 하얘질 뿐(R3580) 빛에 방향이 없어, 때린 자리와 몸의 부피가 안 읽혔다. 게임 엔진의 '타격 순간 점광원'과 같은 생각을 우리 방식으로 짠다.
//   · 몸: 광원을 새로 두지 않는다. R4050 의 몸 셰이더가 자리·빛깔 값 하나를 함께 읽어 닿은 쪽 면만 밝힌다.
//   · 바닥: 아래 그림에 '곱해지는' 빛 한 장. 결이 그대로 살아나고 테두리나 도형이 보이지 않는다. 보스 무대에서는 무대 빛(R3770)이 바닥을 맡으므로 깔지 않는다.
//     다만 기준 싸움 방식(R4093)의 보스가 친 순간·받아친 순간은 무대 바닥 위에도 깐다(R4061): 몸에만 빛이 닿고 발밑은 그대로라 큰 한 방이 땅에 안 내려앉았다.
//   · 한 번에 하나: 여럿을 베면 가장 센 한 방의 자리에만. 잇단 약한 타격은 옅게 해 깜빡이지 않는다. '번쩍임' 설정(R1421)을 그대로 따른다.
//   · 층(R4054, 기준 싸움 박자표): 가벼운 칼 < 센 칼 < 마지막 한 방 < 받아치기. 상대의 공격은 보스가 직접 친 것만, 몸에 닿는 순간에 켠다. 예고 때는 켜지 않는다(예고는 몸이 말한다).
//     다른 보스·중간보스는 이름표가 없어 예고의 길이로 셋 가운데 고른다(R4056): 읽을 시간이 길었던 공격일수록 센 빛.
//     큰 한 방(sweep·crush)은 바닥을 더 밝힌다. 빗나가 땅을 친 순간은 부르는 쪽이 slam(x,y,이름) 으로 알린다.
//   · 맞은 흰빛의 자리(R4060): 털이나 뼈가 밝은 몹은 온몸의 흰빛(R3580)이 넘쳐 결 없는 하얀 덩어리가 되고 앞에 선 영웅까지 묻혔다 → 밝은 점은 넘치기 전에 둥글게 눕힌다. 어두운 몸의 흰빛은 그대로.
//     셰이더 글은 R3580 이 여기서 읽어 간다. 끄기: localStorage['storyworld.r4060.flash']='off'.
//  꺼져 있을 때는 장면마다 비교 한 번뿐이다. 판정·피해·박자·저장·원본 자산은 그대로. 끄기: localStorage['storyworld.r4052.strike']='off'. 미검증: 실제 그래픽카드·휴대폰·자연 플레이.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_STRIKE_LIGHT_R4052__)return;
const REV='R4062-strike-light-8',KEY='storyworld.r4052.strike';
// wide: 무대 바닥에서는 높은 곳의 빛처럼 넓고 고르게(h 높이, r 넓이의 곱). 한가운데만 밝으면 영웅 둘레가 희게 뜬다. card: 그만큼 보스 몸은 조금 덜 밝힌다(흰 날개가 넘침, R4061).
// AT(R4062): 보스 무대마다 바닥 빛의 세기. 68곳을 국면마다 찍어 재서(qa/r4050/r4062-measured.json) 밝은 바닥은 영웅 둘레가 희게 뜨지 않게 낮추고 어두운 바닥은 보이게 올렸다. 새 무대는 여기 없으면 1.
// len·long: 보통 한 방과 센 한 방의 길이(초). plain·heavy·killed: 세기. rest·soft: 이 안에 다시 치면 이만큼만. out: 몹 가운데에서 영웅 쪽으로. up: 닿은 높이. r: 닿는 거리(칸). floor: 바닥 몫. color: 달궈진 쇠의 옅은 빛
const RULE=Object.freeze({len:.15,long:.25,plain:.70,heavy:.92,killed:1,rest:.45,soft:.6,read:Object.freeze([.9,1.3]),lit:Object.freeze({k:.68,color:Object.freeze([1,.78,.5])}),out:.45,up:.85,r:3.3,floor:.95,dark:Object.freeze({stage:1.4,cave:1.15,duel:.43}),wide:Object.freeze({h:.9,r:1.5,card:1.1}),y:.012,color:Object.freeze([1,.86,.64]),
 parry:Object.freeze({k:1.2,len:.24,floor:.95,r:3.8,color:Object.freeze([1,.95,.84])}),
 move:Object.freeze({__proto__:null,chop:Object.freeze({k:.70,len:.16,floor:.95}),twin:Object.freeze({k:.70,len:.16,floor:.95}),sweep:Object.freeze({k:.92,len:.22,floor:1.25,r:3.8}),crush:Object.freeze({k:1,len:.25,floor:1.22,r:4.3})})});
const AT=Object.freeze({__proto__:null,cult01:1.7,cult02:1.6,cult03:1.7,cult04:1.5,cult05:1.1,cult06:1.6,dist01:.8,dist02:1.05,dist03:.9,dist04:.45,dist05:.15,ep1a08:.15,ep1a09:.2,ep1a10:.2,ep1a11:.15,ep1b01:1.7,ep1b02:.7,ep1b03:.85,ep1b04:1.15,ep1b05:1.2,ep1b06b:.75,ep1b07:1.45,ep1b08:1.45,ep1b09:.8,hando01:1.3,hando02:1.25,hando03:1.35,kair02:1.1,kair03:1.55,kair04:1.5,kair05:1.15,kair06:1.7,kair07:1.3,kair08:1.7,kair09:1.7,kair10:1.7,last301:1.7,last302:1.4,last303:1.7,last305:1.35,murder01:.8,murder02:1.7,murder03:1.05,murder04:1.7,'sz115-M-1':.95,'sz115-RB-6':.95,'sz115-RC-3':1.3,'sz115-RC-6':1.7,'sz115-RE-3':1.15,'sz115-RF-1':1.25,'sz115-RG-3':1.15,'sz115-S01-5':1.7,'sz115-S02-8':.9,'sz115-S04-11':1.5,'sz115-S04-14':.9,'sz115-S05-6':1.2,'sz115-S06-23':1.7,'sz115-S06-5':1.3,'sz115-S07-3':1.7,u201:1.05,u202:1.5,u203:1.7,u204:1.7,u205:1.3,u206:1.7});
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>v<a?a:v>b?b:v,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let on=G(()=>localStorage.getItem(KEY),null)!=='off',lit=null,lastAt=NaN,lastIn=null,shown=false,panel=null;
/** R4060: b 흰빛을 얹기 전의 몸, c 얹은 뒤, w 듣는 몫(흰빛에만 1), q 이 점 둘레의 밝기 ÷ 이 점의 밝기, m 흰빛의 곱.
 *  흰빛은 둘레의 고른 밝기에 얹고(t) 그 위에 이 점의 결을 되살린다(÷q). 그러면 더하는 빛에 골이 메워지지 않는다. 그다음 화면 밝기 200(.785) 아래로 둥글게 눕힌다. 빛깔의 비율은 지키고, 원래 더 밝던 점은 원래 밝기까지 */
const ROOM_KEY='storyworld.r4060.flash',ROOM=`vec3 r4060Room(vec3 b,vec3 c,float w,float q,float m){float l=dot(c,vec3(.3,.59,.11));float o=dot(b,vec3(.3,.59,.11));float t=l+o*(q-1.)*m;t=min(t,.6+.18*(1.-exp((.6-max(t,.6))/.18)))/q;t=max(o,min(t,.72+.064*(1.-exp((.72-max(t,.72))/.064))));return c*mix(1.,t/max(l,.0001),w);}`;
const roomK={value:G(()=>localStorage.getItem(ROOM_KEY),null)==='off'?0:1},room4060=Object.freeze({glsl:ROOM,uniform:roomK,set(v){roomK.value=v?1:0;G(()=>localStorage.setItem(ROOM_KEY,v?'on':'off'));return !!v;}});
const stats={hits:0,lights:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const three=()=>{const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);return r?.renderer&&r.scene&&r.T?r:null;};
/** 닿은 뒤 t 초의 밝기 */
function at(t,k,len){if(!fin(t)||t<0||t>=len)return 0;const u=1-t/len;return k*u*u*(3-2*u);}
const level=()=>{const v=G(()=>window.__STORYWORLD_FEEL_R1421__.flash(),1);return fin(v)?clamp(v,0,1):1;};
function onHit(e,h){if(!on||h?.own!==true||!e||!fin(e.x)||!fin(e.y))return;stats.hits++;const t=G(()=>time,NaN),g=level();if(!fin(t)||!(g>0))return;
 const where=G(()=>room,null),big=h.killed===true||h.heavy===true,again=lastIn===where&&t-lastAt>0&&t-lastAt<RULE.rest;
 const k=(h.killed===true?RULE.killed:h.heavy===true?RULE.heavy:RULE.plain*(again?RULE.soft:1))*g;
 if(lit&&lit.where===where&&t>=lit.t&&at(t-lit.t,lit.k,lit.len)>=k)return;/* 더 센 빛이 켜져 있다 */
 const s=clamp(+e.combatProfile?.spriteRect?.height||1,.6,2.2),n=Math.hypot(h.dx,h.dy),dx=n>0?h.dx/n:0,dy=n>0?h.dy/n:0;
 lit={t,k,len:big?RULE.long:RULE.len,where,x:e.x-dx*RULE.out,y:e.y-dy*RULE.out,up:clamp(RULE.up*Math.sqrt(s),.5,1.8),r:clamp(RULE.r*Math.sqrt(s),2,4)};lastAt=t;lastIn=where;stats.lights++;}
/** 정해진 자리에 하나 켠다. 더 센 빛이 켜져 있으면 그대로 둔다 */
function light(x,y,m,up){const t=G(()=>time,NaN),k=m.k*level(),where=G(()=>room,null);if(!on||!fin(x)||!fin(y)||!fin(t)||!(k>0))return false;if(lit&&lit.where===where&&t>=lit.t&&at(t-lit.t,lit.k,lit.len)>=k)return false;
 lit={t,k,len:m.len,where,x,y,up,r:m.r||RULE.r,floor:m.floor,color:m.color,duel:m.duel===true};stats.lights++;return true;}
/** 보스 무대 빛(R3770)이 켜져 있나 */
const staged=()=>{const q=G(()=>window.__STORYWORLD_BOSS_LIGHT_R3770__.inspect(),null);return q?.active===true&&q.mode!=='sleep'&&(q.zone||true);};/* 무대의 이름, 없으면 false */
const sourceOf=s=>!s||typeof s!=='object'?null:s.hp!==undefined?s:(G(()=>room.enemies,null)||[]).find(q=>q.id!==undefined&&(q.id===s.owner||q.id===s.enemyId||q.id===s.sourceId))||null;
/** 보스가 직접 친 것의 크기(R4056). 이름표가 없으면 영웅이 읽은 예고의 길이로 고른다. 일반 몹과 예고를 모르는 공격은 켜지 않는다 */
function moveOf(e){const a=e.attack,t=a?.r4093?.move;if(t!==undefined)return t;if(!a||!(e.hp>0)||!(e.boss||e.midboss||e.miniBoss))return null;const w=a.castWindup150??a.shape154?.windup??e.combatProfile?.attackShape?.windup;return !fin(w)||w<=0?null:w<RULE.read[0]?'chop':w<RULE.read[1]?'sweep':'crush';}
/** 영웅이 맞거나 받아친 순간. 맞은 빛은 문지기 몸이 직접 친 것만(가시 박힘·장판도 주인은 문지기라 예고 중에 켜졌다). 빛은 칼이 부딪힌 쪽(영웅에서 상대 쪽으로 반 칸 남짓) */
function onHurt(r,s){const parry=r==='parried';if(!on||!parry&&r!=='hit'&&r!=='blocked')return;const p=G(()=>player,null),e=sourceOf(s),m=parry?RULE.parry:RULE.move[e&&(e===s||s.attack&&s.attack===e.attack)?moveOf(e):null];if(s?.r87ThornDot||!m||!p||!parry&&!(fin(e.x)&&fin(e.y)))return;
 const duel=!!e?.attack?.r4093,dx=e?e.x-p.x:0,dy=e?e.y-p.y:0,d=Math.hypot(dx,dy),q=d>0?Math.min(.6,d*.5)/d:0;light(p.x+dx*q,p.y+dy*q,duel?{...m,duel}:!parry&&staged()?{...m,k:m.k*RULE.lit.k,color:RULE.lit.color}:m,RULE.up);}
const slam=(x,y,move)=>{const m=RULE.move[move];return !!m&&light(x,y,{...m,duel:true},.5);};
let guarded=false;function watch(){if(guarded||typeof hurt!=='function')return;guarded=true;const base=hurt,w=function(d,s,...a){const r=base.call(this,d,s,...a);try{onHurt(r,s);}catch(e){fail(e);}return r;};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}hurt=w;}
// ---- 보스 몸(R1590 그림판): 그 판이 이미 가진 '등불 쪽 가장자리' 값을 닿은 쪽으로 잠깐 돌린다. 판이 장면마다 새로 적는 값이라 되돌릴 것이 없다 ----
const CARD=Object.freeze({name:'r1590-boss3d-card',z:1.35,gain:1.75,near:1.4});
function cards(r,v){for(const q of r.scene.children){if(q.name!==CARD.name||!q.visible)continue;const l=q.material?.uniforms?.uLamp?.value,c=q.material?.uniforms?.uLampC?.value;if(!l||!c)continue;
 const d=Math.hypot(q.position.x-lit.x,q.position.z-lit.y);if(!(d<lit.r*CARD.near))continue;
 const A=G(()=>project(lit.x,lit.y),null),B=G(()=>project(q.position.x,q.position.z),null);let x=A&&B?A.x-B.x:0,y=A&&B?(B.y-A.y)*.5+8:1;/* 살짝 위로: 턱 밑만 타면 얼굴이 뒤집혀 보인다 */const n=Math.hypot(x,y)||1,w=Math.min(1,v),C=lit.color||RULE.color,gain=lit.duel&&staged()?RULE.wide.card:CARD.gain;
 l.set(x/n,y/n,l.z+(CARD.z-l.z)*w,l.w);c.set(...C.map((k,i)=>{const o=[c.x,c.y,c.z][i];return o+(k*gain*Math.max(1,v)-o)*w;}),c.w);}}
// ---- 바닥: 아래 그림 × (1 + 빛) ----
function build(T){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  uniforms:{uC:{value:new T.Vector3(0,0,0)},uH:{value:.4}},vertexShader:'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  /* 닿은 높이에서 내려오는 빛: 바로 밑이 가장 밝고 비스듬할수록 옅다. 끝은 스르르 0 */
  fragmentShader:'uniform vec3 uC;uniform float uH;varying vec2 vP;void main(){float d=length(vP),e=max(1.-d,0.),h=uH/sqrt(d*d+uH*uH);gl_FragColor=vec4(uC*(h*h*e*e*(3.-2.*e)),1.);}'});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3));g.setIndex([0,2,1,0,3,2]);
 const s=new T.Mesh(g,m);s.name='r4052-floor-light';s.frustumCulled=false;s.renderOrder=-12;s.userData.r1055Skip=s.userData.r451=true;s.layers.mask=1<<2;s.visible=false;return s;}
const lamp=(...a)=>window.__STORYWORLD_ACTOR_LIGHT_R4050__?.strike?.(...a);
function hide(){if(!shown)return;shown=false;lamp(0,0,0,1,[0,0,0]);if(panel)panel.visible=false;}
function dark(){lit=null;hide();}
function step(r){if(!lit||!on){hide();return;}const v=lit.where===G(()=>room,null)?at(G(()=>time,NaN)-lit.t,lit.k,lit.len):0;if(!(v>0)){dark();return;}
 const C=(lit.color||RULE.color).map(c=>c*v);lamp(lit.x,lit.y,lit.up,lit.r,C);shown=true;cards(r,v);
 const up=staged();if(up&&!lit.duel){if(panel)panel.visible=false;return;}
 const own=r.scene.children.some(o=>o.name==='r2460-ground'&&o.visible);/* 문지기 무대는 제 바닥을 나중에 덮는다: 그 위, 뿌리 아래 */panel||=build(r.T);if(panel.parent!==r.scene)r.scene.add(panel);const U=panel.material.uniforms;U.uC.value.set(...C.map(c=>c*(lit.floor||RULE.floor)*(own?RULE.dark.stage:up?RULE.dark.duel*(AT[up]??1):cave()?RULE.dark.cave:1)));const wide=up&&!own;U.uH.value=wide?RULE.wide.h:lit.up/lit.r;const over=own||up;panel.layers.mask=over?1<<3:1<<2;panel.renderOrder=over?-88990:-12;panel.position.set(lit.x,over?.045+(up?G(()=>window.__STORYWORLD_BOSS_ROOMS_R3080__.lift(),0):0):RULE.y,lit.y);panel.scale.setScalar(wide?lit.r*RULE.wide.r:lit.r);panel.visible=true;panel.updateMatrixWorld(true);}
/** 어두운 동굴인가. 빛 하나에 한 번만 묻는다 */
function cave(){return lit.cave??=G(()=>window.__STORYWORLD_LOCAL_LIGHT_R451__.inspect().place,null)==='cave';}
const MARK={};
function wrap(){try{const r=three(),gl=r?.renderer;if(!gl||gl.r4052===MARK||typeof gl.render!=='function')return;const base=gl.render;
 gl.render=function(scene,...a){if((lit||shown)&&scene===three()?.scene)try{step(three());}catch(e){fail(e);dark();}return base.call(this,scene,...a);};gl.r4052=MARK;}catch(e){fail(e);}}
let joined=false;function join(){if(joined)return;const J=window.__STORYWORLD_HIT_JUICE_R1560__;if(typeof J?.onHit!=='function')return;joined=true;const base=J.onHit;
 window.__STORYWORLD_HIT_JUICE_R1560__=Object.freeze({...J,onHit:(e,h)=>{try{onHit(e,h);}catch(err){fail(err);}return base(e,h);}});}
/* R3790 이 load 때 같은 길을 감싼다 → 그 뒤에 이어 감싼다 */
if(typeof document!=='undefined'&&document.readyState==='complete'){join();watch();}else if(typeof addEventListener==='function')addEventListener('load',()=>{try{join();watch();}catch(e){fail(e);}},{once:true});
wrap();setInterval(wrap,500);
window.__STORYWORLD_STRIKE_LIGHT_R4052__=Object.freeze({revision:REV,on:()=>on,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;},slam,room:room4060,pure:Object.freeze({RULE,at}),inspect:()=>({revision:REV,on,joined,lit:lit?{x:lit.x,y:lit.y,k:lit.k,t:lit.t}:null,stats:{...stats},lastError,GPUVerified:false})});
})();
