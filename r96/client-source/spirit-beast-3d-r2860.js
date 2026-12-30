// R2860 — 영웅이 부르는 영물 열 마리를 3D 몸으로 세운다.
//  · 사용자 2026-12-26 02:09Z "소환몹도 3d화해주고 모든 소환하는것들도 3d로 나오게해줘".
//  · 판정·시간·자리는 spirit-beast-passive.js, 언제 어디에 얼마나 크게는 spirit-beast-render.js 가 그대로 정한다. 그쪽이 몸 한 장을 그리려 할 때
//    여기에 자리·크기·진하기를 넘기면, 같은 자리에 3D 몸을 세우고 2D 몸은 그리지 않는다. 적중 그림(아랫줄)은 예전 그대로다.
//  · 모델은 assets/r2860/<영물>.glb(짓는 법 tools/r2860). 원화를 그대로 입힌 몸이라 색과 무늬가 카드 그림과 같다. 크기 1 = 원화 한 칸.
//  · 덤벼드는 잔상과 순간이동 자취도 같은 몸을 반투명으로 세운다. 모델이 아직 안 왔거나 받지 못하면 예전 2D 로 보인다.
//  · 끄기: localStorage storyworld.r2860.beast3d='off' 또는 주소 ?beast3d=0. 점검: window.__STORYWORLD_BEAST3D_R2860__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BEAST3D_R2860__)return;
const REV='R2860-beast3d-1',KEY='storyworld.r2860.beast3d',LAYER=2,D=Math.PI/180,IDS=new Set(['phoenix','goshawk','drone','dart-frog','lamb','mammoth','clock-rabbit','tiger','chameleon','thunderbird']);
const fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v,wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a)),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const stats={loads:0,failed:0,built:0,frames:0,shown:0,errors:0,ms:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';{const m=/[?&]beast3d=([01])\b/.exec(G(()=>location.search,'')||'');if(m)on=m[1]==='1';}
// 영웅 3D 를 꺼 둔 화면에서는 영물도 예전 그림으로 두고 모델 파일을 받지 않는다
const use=()=>on&&G(()=>window.__STORYWORLD_HWANDO3D_R1302__.on(),true)!==false;
const host=()=>{const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);return r&&r.scene&&r.T&&r.projection&&r.renderer?r:null;};

// ── 순수한 셈 ──
// 볼 쪽: 가는 쪽을 보되 화면 정면·정뒤로는 돌지 않는다(머리와 네 발이 겹쳐 덩어리로 보이지 않게 옆모습을 조금 남긴다). cam = 카메라를 마주 보는 각, was = 보던 쪽(+1 오른쪽)
/* R3900: 적·가는 방향을 실제로 보게 앞 62도·뒤 55도까지 돈다(전에는 24·4도라 위·아래 적을 보지 못했다). free = 탑 완전 3D: 카메라가 등 뒤라 온전히 돈다 */const FRONT=62*D,BACK=55*D;
function face(dx,dy,cam,was,free){const a=fin(dx)&&fin(dy)&&(dx||dy)?wrapA(Math.atan2(dx,dy)-cam):NaN;if(!fin(a))return cam+(was<0?-1:1)*Math.PI/2;if(free)return cam+a;const s=Math.abs(Math.sin(a))<.07?(was<0?-1:1):Math.sign(a),off=clamp(Math.abs(a)-Math.PI/2,-FRONT,BACK);return cam+s*(Math.PI/2+off);}
// 고유 스킬의 차례(웅크림 → 덮침 → 내려찍음 → 사라짐)를 leap 동작의 0~1 로
const leap=f=>f.stage==='wind'?.4*clamp(f.u,0,1):f.stage==='dash'?.4+.2*clamp(f.u,0,1):f.stage==='strike'?.6+.2*clamp(f.u>0?f.u:(f.t||0)/.18,0,1):f.stage==='leave'?.8+.2*clamp(f.u,0,1):0;
// 2D 한 칸(size 화소)과 같은 크기로, 발은 바닥에서 lift 만큼 위
// 네 발 짐승은 비스듬히 서면 2D 옆모습보다 짧아 보인다 → 그만큼 키운다
const BULK={tiger:1.22,lamb:1.2,'clock-rabbit':1.15,mammoth:1.12,chameleon:1.18};
// R2865: 날개나 머리가 큰 영물은 영웅 곁에 설 때 몸이 겹쳐 한 덩어리로 보였다 → 그림만 화면 옆으로 그만큼 비켜 세운다(판정·탄의 자리는 그대로). 화면 가로 = x-y
const WIDE={phoenix:.4,thunderbird:.4,goshawk:.3,drone:.2,mammoth:.35,lamb:.3};
function aside(id,c){const o=c.owner,a=WIDE[id];if(!a||!o||!fin(o.x)||!fin(o.y))return {x:c.x,y:c.y};const w=(c.x-o.x-c.y+o.y)*Math.SQRT1_2,f=clamp((2.4-Math.hypot(c.x-o.x,c.y-o.y))/1.2,0,1),k=a*f*f*(3-2*f)*clamp(w/.4,-1,1)*Math.SQRT1_2;return {x:c.x+k,y:c.y-k};}
const foot=q=>q&&q.size>0&&q.unit>0?{k:q.size/q.unit,h:Math.max(0,+q.lift||0)}:null;

// ── 모델 ──
const models=Object.create(null);let mods=null;
function lib(){return mods||=Promise.all([import('./vendor/three/examples/jsm/loaders/GLTFLoader.js'),import('./vendor/three/examples/jsm/utils/SkeletonUtils.js')]);}
function load(id,force){let m=models[id];if(!use()&&!force||!IDS.has(id)||m&&(m.phase!=='old'||m.tries>=3||performance.now()<m.again))return m||null;const r=host();if(!r)return null;m=models[id]={phase:'wait',tries:(m?.tries||0)+1,again:0,id,pool:[],ghosts:[]};stats.loads++;
 m.wait=(async()=>{const [{GLTFLoader},{clone}]=await lib(),path='assets/r2860/'+id+'.glb',g=await new GLTFLoader().loadAsync(G(()=>urlFor(path),path)||path);if(!g.animations.length)throw Error('R2860 clips '+id);
  m.scene=g.scene;m.clips=g.animations;m.clone=clone;const q=host()||r;for(const A of [build(q.T,m,false),build(q.T,m,true),build(q.T,m,true)])(A.ghost?m.ghosts:m.pool).push(A);
  /* 부르기 전에 셰이더까지 준비해 나오는 순간 멈칫하지 않게 */await prewarm(q,[...m.pool,...m.ghosts].map(A=>A.g));
  m.phase='ready';return true;})().catch(e=>{m.phase='old';m.again=performance.now()+8000;stats.failed++;fail(e);return false;});return m;}

// ── 배우 ──
const SHADE_V='varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',SHADE_F='uniform float uA;varying vec2 vU;void main(){float d=length(vU);gl_FragColor=vec4(.02,.015,.02,uA*(1.-smoothstep(.1,1.,d)));}';
const PALE={lamb:.8,'clock-rabbit':.8,mammoth:.92};/* 흰 털은 밝은 바닥에서 하얗게 날아가지 않게 누른다 */
function paintMat(T,src,ghost,id){const m=new T.MeshStandardMaterial({map:src.map,roughness:1,metalness:0,emissive:0xffffff,emissiveMap:src.map,emissiveIntensity:.55,transparent:true,depthWrite:true,side:ghost?T.FrontSide:T.DoubleSide,forceSinglePass:true});
 // 몹 3D(R1410)와 같은 한지 색조로 맞춘다
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\nfloat r2860L=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));vec3 r2860C=mix(vec3(r2860L),gl_FragColor.rgb,.94)*'+(PALE[id]||1).toFixed(2)+';r2860C=r2860C*1.24/(1.+.3*r2860C);gl_FragColor.rgb=clamp((r2860C-.5)*1.12+.5,0.,1.);');};m.customProgramCacheKey=()=>'r2860-paint-2|'+(PALE[id]||1);return m;}
function inkMat(T,U){const m=new T.MeshBasicMaterial({color:0x0d090b,side:T.BackSide,vertexColors:true,transparent:true,depthWrite:true});m.onBeforeCompile=s=>{s.uniforms.uInk=U.uInk;s.vertexShader='uniform float uInk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*uInk*color.a;');
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','');};m.customProgramCacheKey=()=>'r2860-ink-1';return m;}
function build(T,m,ghost){const g=new T.Group(),model=m.clone(m.scene);g.name='r2860-beast'+(ghost?'-ghost':'');g.add(model);g.visible=false;const A={g,ghost,T,used:false,U:{uInk:{value:.006}},mats:[],yaw:NaN,t:NaN,run:0};const skins=[];model.traverse(o=>{if(o.isSkinnedMesh)skins.push(o);});
 for(const o of skins){const p=paintMat(T,o.material,ghost,m.id);o.material=p;o.renderOrder=ghost?1.5:2;A.mats.push(p);if(!ghost){const ink=new T.SkinnedMesh(o.geometry,inkMat(T,A.U));ink.name='r2860-ink';ink.bind(o.skeleton,o.bindMatrix);ink.renderOrder=1.9;o.parent.add(ink);A.mats.push(ink.material);}}
 if(!ghost){const s=A.shade=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uA:{value:.4}},vertexShader:SHADE_V,fragmentShader:SHADE_F}));s.renderOrder=-10;g.add(s);}
 g.traverse(o=>{o.layers.set(LAYER);o.userData.r1055Skip=o.userData.r451=true;o.frustumCulled=false;if(o.isMesh)o.castShadow=o.receiveShadow=false;});
 A.mix=new T.AnimationMixer(model);A.act={};for(const c of m.clips){const a=A.act[c.name]=A.mix.clipAction(c);a.play();a.setEffectiveWeight(0);a.len=c.duration;}stats.built++;return A;}
// 셰이더를 미리 짓는다. 따로 둔 장면에 담아 지으므로 짓는 몇 초 동안 지도 원점에 몸이 비치지 않는다(빛은 진짜 장면의 것)
async function prewarm(q,gs){const s=new q.T.Scene();for(const g of gs){s.add(g);g.visible=true;}try{const c=q.renderer.compileAsync?.(s,q.camera,q.scene);if(c)await Promise.race([c.catch(()=>{}),new Promise(f=>setTimeout(f,4000))]);}catch(_){}finally{for(const g of gs)if(g.parent===s){g.visible=false;s.remove(g);}}}
const setPose=(A,L)=>{for(const k in A.act)A.act[k].setEffectiveWeight(0);for(const [k,u,w] of L){const a=A.act[k];if(a&&w>0){a.time=clamp(u,0,1)*a.len*.99999;a.setEffectiveWeight(w);}}A.mix.update(0);};

// ── 그리는 쪽이 넘겨 준 이번 장면의 몸들 ──
let list=[],last=[],drawn=false;const live=new Map();
const ready=id=>use()&&models[id]?.phase==='ready'&&!!host();
const begin=()=>{list=[];drawn=true;};
function body(c,q){if(!c||!ready(c.id)||!foot(q))return false;list.push({c,q,key:c,ghost:c.phase==='travel'});return true;}
function echo(c,i,q){if(!c||!ready(c.id)||!foot(q))return false;list.push({c,q,key:c.serial+':'+i,ghost:true,echo:true});return true;}
function actor(e){let A=live.get(e.key);if(A)return A;const m=models[e.c.id],P=e.ghost?m.ghosts:m.pool;const r=host();if(!r)return null;A=P.pop()||build(r.T,m,e.ghost);A.used=true;A.id=e.c.id;A.yaw=A.t=NaN;A.run=0;A.at=null;live.set(e.key,A);return A;}
function drop(k,A){live.delete(k);A.used=false;A.g.visible=false;const m=models[A.id],P=A.ghost?m.ghosts:m.pool;if(P.length<6)P.push(A);else A.g.parent?.remove(A.g);}
// R3281: 새는 나타나는 동안 날개를 편 자세로 머물다가 치기 시작한다(접힌 날개로 나타나면 네모난 덩어리로 보였다). 동작의 0~.1초가 날개를 다 편 때
const BIRD=new Set(['goshawk','phoenix','thunderbird']),SPREAD=.45,beat=(id,age)=>!BIRD.has(id)?age:age<SPREAD?age*.2:age-SPREAD*.8;
function pose(A,e){const c=e.c,q=e.q,age=+c.age||0;let dt=fin(A.t)?age-A.t:0;if(dt<0||dt>.5)dt=0;A.t=age;const fast=A.id==='phoenix'||A.id==='goshawk'||A.id==='thunderbird'||A.id==='drone';
 if(e.echo){setPose(A,[['run',.2+.3*e.q.k,1]]);return 0;}if(c.phase==='travel'){setPose(A,[['leap',.52+.1*clamp(+c.progress||0,0,1),1]]);return 0;}
 // 걷기: 지난 장면과의 거리로 안다. 순간이동은 걸음이 아니다
 const b=c.blink,jumped=!!b&&age-b.at<.06,v=A.at&&dt>0&&!jumped?Math.hypot(c.x-A.at[0],c.y-A.at[1])/dt:0;A.at=[c.x,c.y];if(dt>0)A.run+=(clamp((v-.5)/1.2,0,1)-A.run)*(1-Math.exp(-dt*12));
 const calm=q.reduced,I=A.act.idle.len*(calm?2:1),R=A.act.run.len,wing=beat(A.id,age),idle=['idle',wing/I%1,1],run=['run',wing/R%1,1];
 if(c.phase==='finish'&&c.finish){const u=leap(c.finish);if(calm){idle[2]=.65;setPose(A,[idle,['leap',u,.35]]);}else{const w=c.finish.stage==='wind'?clamp((c.finish.t||0)/.1,0,1):1;idle[2]=1-w;setPose(A,[idle,['leap',u,w]]);}return v;}
 const s=age-(+c.lastShot||-9),L=.42,w=s>=0&&s<L&&!calm?Math.min(1,(L-s)/.14):0,r=calm?0:fast?.35+.65*A.run:A.run;run[2]=r*(1-w);idle[2]=(1-r)*(1-w);setPose(A,[idle,run,['shot',.24+.76*s/L,w]]);return v;}
function stage(r,L){const t0=performance.now(),S=r.scene,seen=new Set(),m=r.camera.matrixWorld.elements,cam=Math.atan2(m[8],m[10]);/* 카메라가 놓인 쪽 */
 for(const e of L){const A=actor(e),f=foot(e.q);if(!A||!f)continue;seen.add(e.key);const c=e.c,q=e.q,a=clamp(+q.opacity||0,0,1);if(a<=.01){A.g.visible=false;continue;}
  try{const g=A.g;if(g.parent!==S)S.add(g);g.visible=true;const prev=A.t;pose(A,e);const dt=fin(prev)?clamp((+c.age||0)-prev,0,.1):0;
   const want=face(q.dx??c.dx,q.dy??c.dy,cam,A.side||(q.flip?-1:1)),jumped=c.blink&&c.blink!==A.blink;A.blink=c.blink;A.yaw=!fin(A.yaw)||jumped||A.ghost?want:A.yaw+wrapA(want-A.yaw)*(1-Math.exp(-dt*14));A.side=Math.sin(wrapA(A.yaw-cam))<0?-1:1;
   const at=A.ghost?c:aside(A.id,c);g.position.set(q.x??at.x,f.h,q.y??at.y);g.rotation.y=A.yaw;const k=f.k*(BULK[A.id]||1);g.scale.setScalar(k);if(A.ghost)g.scale.z=k*(q.stretch||1.08);
   for(const p of A.mats)p.opacity=A.ghost||a<.9?a:1;A.U.uInk.value=clamp(1.9/q.size,.004,.02);
   if(A.shade){A.shade.position.y=(.012-f.h)/f.k;const far=clamp(1-f.h/3.2,.3,1);A.shade.scale.set(.42*(1+.3*f.h),1,.72*(1+.2*f.h));A.shade.material.uniforms.uA.value=.46*far*a;}
   g.updateMatrixWorld(true);stats.shown++;}catch(x){fail(x);A.g.visible=false;if((A.bad=(A.bad||0)+1)>5){const q2=models[c.id];q2.phase='old';q2.tries=3;}}}
 for(const [k,A] of live)if(!seen.has(k))drop(k,A);stats.frames++;stats.ms+=performance.now()-t0;}

// ── 화면에 넘기기 직전에 세운다 ── 새로 그린 것이 없는 장면(멈춘 화면)이면 앞 장면의 것을 그대로 둔다
const done=new WeakSet();function wrap(){const s=host()?.commands;if(!s||typeof s.render!=='function'||done.has(s))return;const base=s.render,w=function(){try{if(drawn){last=list;list=[];drawn=false;}const r=host();if(r&&(last.length||live.size))stage(r,last);}catch(e){fail(e);}return base.apply(this,arguments);};for(const k of Object.keys(base))w[k]=base[k];s.render=w;done.add(s);}
setInterval(()=>G(wrap),400);
window.__STORYWORLD_BEAST3D_R2860__=Object.freeze({revision:REV,on:use,set(v){on=v!==false;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;},preload:id=>{G(wrap);load(id);},ready,begin,body,echo,
 /* R3280: 무한의 탑 완전 3D 가 제 장면에 같은 몸을 세울 때 쓴다(그 화면은 늘 3D 라 영웅 3D 끔 설정과 상관없이 받는다) */
 kit:Object.freeze({load:id=>load(id,true),ready:id=>on&&models[id]?.phase==='ready',build:(T,id,ghost)=>build(T,models[id],ghost),pose,face,beat,bulk:id=>BULK[id]||1}),
 pure:Object.freeze({face,leap,foot,aside}),inspect:()=>({revision:REV,on:use(),models:Object.fromEntries(Object.entries(models).map(([k,m])=>[k,m.phase])),actors:[...live].map(([k,A])=>({id:A.id,ghost:A.ghost,shown:A.g.visible,a:+(A.mats[0]?.opacity??0).toFixed(3),x:A.g.position.x,y:A.g.position.z,h:A.g.position.y,k:A.g.scale.x})),...stats,ms:+(stats.ms/Math.max(1,stats.frames)).toFixed(3),lastError})});
})();
