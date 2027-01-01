// R3580 입체 몹 몸빛 — 맞은 순간의 흰빛과, 때리기 직전 몸이 밝아지는 빛.
//  (사용자 2026-12-28 "응너가 추천한방향대로 수요일오전에 작업해줘": 난전에서 적과 공격 예고가 잘 보이게, 타격감 고르게)
//  까닭: 맞은 흰빛(R1553)과 우두머리 예고빛(R1564b)은 2D 몸 명령의 색 필터에 걸린다. 기본 화면이 입체(R2920)로 바뀐 뒤로 일반 몹 몸은 그 길을 지나지 않아
//        마흔여덟 대를 때려도 한 번도 밝아지지 않았다(헤드리스에서 셈). 보스 새 몸(R1590)은 제 빛이 따로 있어 건드리지 않는다.
//  · 맞은 빛: 2D 와 같은 셈(whiteAt·flashMix), 같은 길이(.08초, 큰 몸 .05초). 마지막 한 대에도 쓰러지기 시작하는 몸이 한 번 번쩍인다. 큰 몸은 우두머리와 화면을 덮을 만큼 큰 몹(1.9배)만으로 좁혔다: 2D 의 1.35배로 재면 사몽·무한생존 떼가 거의 다 들어가 빛이 안 보였다.
//  · 직전 빛: 닿기 .45초 앞부터 몸 그림 자체가 차츰 밝아지고 닿으면 꺼진다. 바닥 표시·테두리·붉은색 없음. 영웅에게 가까운 넷만.
//    R3584: 흰 깃털·흰 천은 밝히기만 하면 하얗게 넘쳐 맞은 흰빛과 헷갈렸다 → 원래 몸빛의 초록·푸른 몫을 함께 눌러(TINT) 밝은 몸도 호박색으로 간다. 푸른빛을 빼는 셈은 어두운 돌 몸이 레몬색이 되어 버렸다. 몸이 클수록(1.5배부터) 조금 옅게, 아무리 커도 .6.
//  · 우두머리·중간 우두머리: 원래 약속(R1564b)의 불씨빛 그대로.
//    R4058: 온몸에 같은 양을 더하면 털·천·뼈의 결이 금색 한 덩어리로 뭉개졌다 → 더하는 빛의 양은 그대로 두고 놓이는 자리만 바꾼다: 둘레보다 어두운 골에는 거의 안 얹고 마루에는 더, 왼쪽 위에서 내려오는 빛처럼 윗면은 더, 아랫면은 덜. 아주 밝은 곳은 넘치기 전에 둥글게 눕힌다.
//      맞은 흰빛·우두머리 불씨빛은 그대로. 끄기: localStorage storyworld.r4058.form='off'
//  재질은 그리는 동안만 '밝은 짝'으로 바꾸고 바로 되돌린다. 짝은 몹이 아니라 재질·밝기 단마다 하나라 떼로 나와도 수가 묶이고, 셰이더는 같은 것을 쓴다.
//  판정·피해·박자는 그대로. 끄기: localStorage storyworld.r3580.light='off'. 미검증: 실제 그래픽카드·휴대폰·자연 플레이.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_LIGHT_R3580__)return;
const REV='R4060-mob-light-4',FORM='storyworld.r4058.form',KEY='storyworld.r3580.light',PACE='__STORYWORLD_WALK_PACE_R2380__',LIFE='__STORYWORLD_BOSS_LIFE_R1484__';
const C=Object.freeze({LEAD:.45,MANY:4,FAR:9,BIG:1.9,STEP:.06,WARN:5,MUL:.3,ADD:.26,WIDE:1.5,THIN:.6});
const WHITE=[1,1,.96],WARM=[1,.76,.32],TINT=[1,.74,.5],EMBER=[.95,.24,.1];
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>v<a?a:v>b?b:v,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';const form={value:G(()=>localStorage.getItem(FORM),null)==='off'?0:1};
const stats={planted:0,whites:0,warns:0,embers:0,arrivals:0,errors:0};let lastError=null,variants=0;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const three=()=>G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null),now=()=>G(()=>fin(time)?time:0,0);
const IMPACT=()=>window.__STORYWORLD_HIT_IMPACT_R1553__,level=()=>{const v=G(()=>window.__STORYWORLD_FEEL_R1421__.flash(),1);return fin(v)?clamp(v,0,1):1;};
const size=e=>(+e.combatProfile?.spriteRect?.height||1)*(+e.defScale||1),chief=e=>!!(e.boss||e.midboss||e.miniBoss),large=e=>chief(e)||size(e)>C.BIG;

/** R4058: 때리기 직전 빛의 몫(몸빛을 누르는 r3584T 의 푸른 몫에서 읽는다. 다른 빛은 0)만큼만 듣는다.
 *  C = 표면 그림의 이 점 밝기 ÷ 둘레 밝기(같은 그림의 흐린 단계). 골은 1 보다 작고 마루는 크다. 검은 갑옷도 제 둘레와 견주므로 알림이 약해지지 않는다. 그림·법선이 없는 재질은 1 과 가운데 값 */
const SHAPE=nrm=>`float r4058F=clamp((1.-r3584T.z)*2.,0.,1.)*r4058K;
if(r4058F>0.){
float r4058C=1.;
#ifdef USE_MAP
r4058C=dot(texture2D(map,vMapUv).rgb,vec3(.3,.59,.11))/max(.01,dot(texture2D(map,vMapUv,3.).rgb,vec3(.3,.59,.11)));
#endif
float r4058H=${nrm?'clamp(.5+.5*dot(normal,vec3(-.331,.743,.582)),0.,1.)':'.727'};
float r4058R=${nrm?'1.-abs(normal.z)':'.34'};
gl_FragColor.rgb+=r3580L.rgb*((.12+1.6*r4058H*r4058H)*mix(.05,2.,smoothstep(.1,1.8,r4058C))+.55*r4058R*r4058R-1.)*r4058F;
gl_FragColor.rgb=mix(gl_FragColor.rgb,min(gl_FragColor.rgb,.7+.3*(1.-exp((.7-max(gl_FragColor.rgb,vec3(.7)))/.3))),r4058F);
}
`;
// ---- 재질: 처음 볼 때 자리만 심고(값은 '그대로'), 밝은 짝은 값만 다르다 ----
/* R4060: 맞은 흰빛이 밝은 몸에서 넘치지 않게 하는 셈은 타격 빛(R4052)이 준다. 없으면 옛 그림 */
const flashRoom=()=>G(()=>window.__STORYWORLD_STRIKE_LIGHT_R4052__.room,null),ZERO={value:0},NEAR='float r4060Q=1.;\n#ifdef USE_MAP\nif(r4060W>0.)r4060Q=pow(clamp(dot(texture2D(map,vMapUv).rgb,vec3(.3,.59,.11))/max(.01,dot(texture2D(map,vMapUv,3.).rgb,vec3(.3,.59,.11))),.2,3.),-.5);\n#endif\n';
let plain=null,even=null;const planted=new WeakSet(),pairs=new WeakMap();
const isInk=o=>!!o.userData&&Object.keys(o.userData).some(k=>/Ink$/.test(k)&&o.userData[k]===true),list=m=>Array.isArray(m)?m:[m];
function plant(T,m){if(!m||planted.has(m)||m.userData?.r3580||typeof m.clone!=='function')return;planted.add(m);plain||={value:new T.Vector4(0,0,0,1)};even||={value:new T.Vector3(1,1,1)};
 const hook=m.onBeforeCompile,own=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey:null,base=own?null:String(hook),Q=flashRoom();
 m.userData.r3580=true;m.onBeforeCompile=function(s,...a){hook?.call(this,s,...a);s.uniforms.r3580L=plain;s.uniforms.r3584T=even;s.uniforms.r4058K=form;if(Q)s.uniforms.r4060W=ZERO;const f=s.fragmentShader,k=f.lastIndexOf('}');s.fragmentShader='uniform vec4 r3580L;uniform vec3 r3584T;uniform float r4058K;\n'+(Q?'uniform float r4060W;\n'+Q.glsl+'\n':'')+f.slice(0,k)+(Q?'vec3 r4060B=gl_FragColor.rgb;\n':'')+'gl_FragColor.rgb=gl_FragColor.rgb*r3584T*r3580L.w+r3580L.rgb;\n'+SHAPE(f.includes('#include <normal_fragment_begin>'))+(Q?NEAR+'gl_FragColor.rgb=r4060Room(r4060B,gl_FragColor.rgb,r4060W,r4060Q,r3580L.w);\n':'')+f.slice(k);};
 m.customProgramCacheKey=function(){return (own?own.call(m):base)+(Q?'|r3580r':'|r3580');};m.needsUpdate=true;stats.planted++;}
function pair(m,L){let P=pairs.get(m);if(!P){P=new Map();pairs.set(m,P);m.addEventListener?.('dispose',()=>{for(const q of P.values()){q.c.dispose();variants--;}P.clear();pairs.delete(m);});}
 let q=P.get(L.key);if(!q){const c=m.clone(),T=three().T,u={value:new T.Vector4(L.add[0],L.add[1],L.add[2],L.mul)},tint=L.tint?{value:new T.Vector3(...L.tint)}:even;c.onBeforeCompile=function(s,...a){m.onBeforeCompile.call(this,s,...a);s.uniforms.r3580L=u;s.uniforms.r3584T=tint;if(s.uniforms.r4060W&&L.n==='whites')s.uniforms.r4060W=flashRoom().uniform;};c.customProgramCacheKey=()=>m.customProgramCacheKey();q={c,v:m.version};P.set(L.key,q);variants++;}
 const c=q.c;if(q.v!==m.version){q.v=m.version;c.needsUpdate=true;}
 c.opacity=m.opacity;c.transparent=m.transparent;c.depthWrite=m.depthWrite;c.visible=m.visible;if(m.emissiveIntensity!==undefined)c.emissiveIntensity=m.emissiveIntensity;return c;}

// ---- 얼마나 밝힐까 ----
/** 닿기까지 남은 초. 준비 중이 아니면 null */
function left(e){const a=e.attack;if(a){if(!fin(a.elapsed))return null;const w=a.castWindup150??(a.shape154||e.combatProfile?.attackShape)?.windup;return w>0&&a.elapsed<w?w-a.elapsed:null;}
 return e.rangedWindup>0?e.rangedWindup:null;}
/** 예고 세기 0~1. 닿기 LEAD 초 앞부터 부드럽게 */
function warnAt(l){if(!fin(l)||l<=0||l>=C.LEAD)return 0;const u=1-l/C.LEAD;return u*u*(3-2*u);}
/** 마지막 한 대는 한 단으로만(쓰러지는 몸은 제 복사본을 쓰므로 짝을 여러 벌 만들지 않게) */const LAST=.42;
function flash(v,big){const k=Math.max(1,Math.round(v/C.STEP)),[mul,ad]=IMPACT().pure.flashMix(k*C.STEP,big);return {key:(big?'W':'w')+k,mul,add:WHITE.map(c=>c*ad),n:'whites'};}
function white(e,g){const I=IMPACT(),s=I?.state?.(e);if(!s?.white||!(e.flash>0))return null;const big=large(e),v=I.pure.whiteAt(now()-s.at,big)*g;if(!(v>.01))return null;return flash(v,big);}
function ember(e,g){const v=(G(()=>window.__STORYWORLD_CLUTCH_R1564B__.glow(e),0)||0)*g;if(!(v>.01))return null;const k=Math.max(1,Math.round(v/.05));return {key:'e'+k,mul:1-k*.05,add:EMBER.map(c=>c*k*.05),n:'embers'};}
function warm(v,g){const k=Math.round(v*C.WARN);if(!k)return null;const q=k/C.WARN*g,j=Math.round(q*20);return j?{key:'a'+j,mul:1+C.MUL*j/20,add:WARM.map(c=>c*C.ADD*j/20),tint:TINT.map(c=>1-(1-c)*j/20),n:'warns'}:null;}
/* R4241: 소규모 전투에서 새로 걸어 들어오는 적은 어두운 바닥에 묻히지 않게 곁에 닿을 때까지 차게 밝다. 다섯 단뿐 */
const COOL=[.036,.040,.044],RISE=.55;
function arrival(e,g){const v=G(()=>window.__STORYWORLD_SMALL_FIGHTS_R4240__.entering(e),0)*g,k=Math.round(v*5);return k>0?{key:'n'+k,mul:1+RISE*k/5,add:COOL.map(c=>c*k/5),n:'arrivals'}:null;}
const gone=new Map();/* 쓰러진 몸 → 쓰러진 때와 큰 몸인지 */const live=new Map();// 이번 장면에 선 입체 몹 → 적
let plan=[],planAt=NaN;
function lights(){const t=now();if(t===planAt)return plan;planAt=t;plan=[];const g=level();if(!(g>0)||IMPACT()?.inspect?.().prefs?.white===false||G(()=>room.towerR1431===true,false)){live.clear();gone.clear();return plan;}
 for(const [i,q] of gone){const v=t>=q.t&&i.g?.parent?IMPACT()?.pure?.whiteAt?.(t-q.t,q.big):0;if(v>0)plan.push([i,flash(LAST*g,q.big)]);else gone.delete(i);}
 const p=G(()=>player,null),near=[];for(const [i,q] of live){if(t-q.t>.3||q.t>t||!i.g?.parent||!(q.e.hp>0)){live.delete(i);continue;}const e=q.e,w=white(e,g);if(w){plan.push([i,w]);continue;}
  if(chief(e)){const b=ember(e,g)||arrival(e,g);if(b)plan.push([i,b]);continue;}
  const v=warnAt(left(e));if(!(v>0)){const n=arrival(e,g);if(n)plan.push([i,n]);}else{const d=p?Math.hypot(e.x-p.x,e.y-p.y):0;if(d<C.FAR)near.push([d,i,v,g*clamp(C.WIDE/size(e),C.THIN,1)]);}}
 near.sort((a,b)=>a[0]-b[0]);for(const [,i,v,k] of near.slice(0,C.MANY)){const w=warm(v,k);if(w)plan.push([i,w]);}
 return plan;}
const MARK={};
function wrapGL(){const r=three(),gl=r?.renderer;if(!gl||gl.r3580===MARK||typeof gl.render!=='function')return;const base=gl.render;
 gl.render=function(scene,camera,...a){const undo=[];
  if(on&&(live.size||gone.size)&&scene===three()?.scene)try{for(const [i,L] of lights()){let k=0;for(const o of seen.get(i)||[]){if(o.visible===false)continue;const m=o.material,one=q=>q?.userData?.r3580?pair(q,L):q;undo.push(o,m);o.material=Array.isArray(m)?m.map(one):one(m);k++;}if(k)stats[L.n]++;}}catch(e){fail(e);}
  try{return base.call(this,scene,camera,...a);}finally{for(let k=0;k<undo.length;k+=2)undo[k].material=undo[k+1];}};
 gl.r3580=MARK;}

// ---- 이어 붙이기: 몹 덧씌우기 열둘이 함께 부르는 두 곳(R2781 과 같은 길). 재 흩어짐이 재질을 심기 전에 먼저 심어야 죽을 때도 같은 셰이더를 쓴다 ----
const seen=new WeakMap(),A0=window[PACE],B0=window[LIFE];
function first(i){const T=three()?.T;if(!T)return;let L=i.meshes;if(!Array.isArray(L)||!L.length){L=[];i.model?.traverse?.(o=>{if(o.isMesh)L.push(o);});}L=L.filter(o=>!isInk(o));seen.set(i,L);for(const o of L)for(const m of list(o.material))plant(T,m);}
if(typeof A0?.flinch==='function'&&typeof B0?.apply==='function'){
 window[PACE]=Object.freeze({...A0,flinch(i,...a){if(on&&i?.g&&i.actions&&!seen.has(i))try{first(i);}catch(e){fail(e);}return A0.flinch(i,...a);}});
 window[LIFE]=Object.freeze({...B0,apply(i,e,dead,t){const r=B0.apply(i,e,dead,t);if(on&&i?.g&&i.actions)try{if(e&&!dead&&e.hp>0){let q=live.get(i);if(!q)live.set(i,q={e,t:0});q.e=e;q.t=now();gone.delete(i);wrapGL();}else{const q=live.get(i);if(q){live.delete(i);gone.set(i,{t:now(),big:large(q.e)});}}}catch(q){fail(q);}return r;}});}
function set(v){on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}if(!on){live.clear();gone.clear();}return on;}
window.__STORYWORLD_MOB_LIGHT_R3580__=Object.freeze({revision:REV,C,set,on:()=>on,form(v){form.value=v?1:0;try{localStorage.setItem(FORM,v?'on':'off');}catch(_){}return !!v;},pure:Object.freeze({left,warnAt}),inspect:()=>({on,live:live.size,variants,plan:plan.map(([i,L])=>[i.id,L.key]),stats:{...stats},lastError})});
})();
