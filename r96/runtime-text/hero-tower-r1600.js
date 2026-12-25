// R1600 새 영웅을 무한의 탑 완전 3D 에 잇는 부분 — 본편과 같은 새 몸·같은 몸놀림이 탑에서도 나오게 한다.
//  · 탑(tower-full3d-r1487.js)은 영웅 모델을 tower-hero-model-r1509.js 의 heroGltf·dress·arm·frame 으로, 몸놀림을 tower-motion-r1503.js 의 prep·ev·post·place 로 다룬다.
//    그 두 묶음을 바깥에서 감싸, 새 모델(이름이 -r1600 으로 끝나는 메시)일 때만 내 재질·먹선·계산기로 돌린다. 예전 모델 영웅과 보스는 원래 함수로 그대로 간다.
//  · 기본 공격의 초승달 이펙트는 탑이 그리되, 눕는 각도와 휘는 쪽은 cut() 이 실제 칼끝 길에서 셈해 준다.
//  · 탑의 판정·피해·이동·입력·카메라는 건드리지 않는다. 탑이 알려 주는 사건(연타·회피·기술·피격)과 자리만 읽는다.
//  · 시간은 탑 영웅 믹서의 시간을 쓴다(타격 멈춤 때 함께 느려진다).
//  · 끄기는 본편과 같다(storyworld.r1600.heroes=off). 점검: window.__STORYWORLD_HERO_TOWER_R1600__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_TOWER_R1600__)return;
const REV='R1600-tower-4',HM='__STORYWORLD_TOWER_HERO_R1509__',MO='__STORYWORLD_TOWER_MOTION_R1503__';
const {hypot,max,min,PI}=Math,fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const HERO=()=>window.__STORYWORLD_HERO_R1600__,LOOK=()=>window.__STORYWORLD_HERO_LOOK_R1600__,active=G(()=>HERO().on(),false);
// 키: 모델 1 = 맨발 키 1.80 m 짜리 몸. 탑의 영웅 키(1.75)에 본편과 같은 비율로 맞춘다
// 어두운 방에서는 본편(2D 그림 바닥) 값이 허옇게 뜬다 → 밝은 쪽을 낮추고, 뒤쪽 불빛 같은 붉은 가장자리로 몸을 떼어 낸다. 밝은 겉 테두리는 쓰지 않는다
const BODY=1.80,LIGHT=Object.freeze([.30,.22]),TUNE=Object.freeze({lift:.05,lit:[.74,.66,.61],shade:[.32,.28,.34],rim:[1,.50,.32],rimK:.62,foot:[.62,.56,.56]}),LEAD=.16,GAP=.69;
const stats={dressed:0,frames:0,events:{},errors:0};let lastError=null,now3=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);};
let cam=null;const isMine=m=>{let y=false;m?.traverse?.(o=>{if(o.isMesh&&/-r1600$/.test(o.name||''))y=true;});return y;};
// 탑의 사건 이름 → 새 몸의 동작. 순수 계산(Node 검사)
//  연타는 이어 베기로, 구르기는 점멸 동작으로, 돌진은 E, 회전 베기와 고유기는 Q, 지면 파동은 땅을 찌르는 W, EGO 해방은 뛰어 내려찍는 R
//  총을 든 영웅: 탑은 연타의 탄을 누르고 .1초 뒤에 한 발, 기술의 탄을 누른 장면에 낸다 → 반동을 그때에 맞추고, 연타 1·2·3 은 한 발씩 쏘는 획(선 채로, 파고들며, 세게 밀리며)만 고르고, 기술은 쏘는 대목부터 시작한다
const GUN=Object.freeze({lead:.10,stroke:Object.freeze({combo1:0,combo2:1,combo3:3}),blend:.02,clip:Object.freeze({fan:['E',0],pierce:['W',.31],rain:['R',0],ego:['Q',.14]})});
const KIT=Object.freeze({ego:'hwando'}),/* EGO 는 환도 틀(간격)을 쓴다 */EVENT=Object.freeze({combo1:'attack',combo2:'attack',combo3:'attack',dodge:'Dash',q:'Q',spin:'Q',fan:'Q',dash:'E',wave:'W',rain:'W',pierce:'E',ego:'R',whirl:'R',hurt:'hurt'});/* R1813: whirl = 슬레이어 R(제자리 세 바퀴) */
function signal(M,name,o={}){const g=o.gun&&GUN.clip[name],e=g?g[0]:name==='ego'&&o.arts?.includes('F')?'F':EVENT[name];if(!e)return null;/* 각성 동작을 구워 둔 영웅은 EGO 해방에 그것을 쓴다 */const id=++M.n;if(e==='attack')return M.attack={id,lead:o.gun?GUN.lead:fin(o.lead)?o.lead:LEAD,cd:fin(o.cd)?o.cd:GAP,...(o.gun?{stroke:GUN.stroke[name]}:{})};if(e==='hurt')return M.hurt={id,dx:0,dz:-1,k:1};return M.skill={id,name:e,...(g?{from:g[1],blend:GUN.blend}:{})};}
const memory=()=>({n:0,attack:null,skill:null,hurt:null});

// ── 칼끝이 지나는 길 ── 획마다 닿는 순간 앞뒤(-.07 ~ +.05초)의 칼끝 자리. 몸을 기준으로 한 방향
const CUT=Object.freeze([-.07,-.06,-.05,-.04,-.03,-.02,-.01,0,.01,.02,.03,.04,.05]),paths=new Map();
function cutPaths(rig,id){if(paths.has(id))return paths.get(id);if(rig.ix.Weapon===undefined){/* 맨손 영웅은 칼 길이 없다: 탑이 제 시전 이펙트를 그대로 그린다 */paths.set(id,[]);return paths.get(id);}const m=rig.motion,R=G(()=>window.__STORYWORLD_HERO_RIG_R1600__.create(m.def,m,{}),null),out=[];if(R){const I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]},o=[0,0,0],lead=LEAD,cd=GAP,dt=.01;for(let i=0;i<10;i++)R.step(dt,I);
  /* 첫 획은 마지막 획에서 이어지는 모습으로 잰다 */for(let k=0;k<=m.strokes;k++){I.attack={id:k+1,lead,cd};const p=[];let j=0;for(let i=0;i<Math.round(cd/dt);i++){R.step(dt,I);if(j<CUT.length&&R.state.t-lead>=CUT[j]-dt*.5){R.blade(o,1.2);p.push([...o]);j++;}}out[k%m.strokes]=p;}}
 paths.set(id,out);return out;}
// 화면에서 칼끝 길의 각도와 배가 나온 쪽 → 탑 초승달(왼→오른쪽, 배가 아래)의 기울기와 뒤집기. 탑은 '영웅 오른쪽'이 화면에서 기운 각에 tilt 를 더한다
function crescent(path,yaw,at,cam){if(!path||path.length<3||!cam)return null;const e=cam.matrixWorldInverse.elements,f=1/Math.tan(cam.fov*PI/360),c=Math.cos(yaw),s=Math.sin(yaw);
 const scr=(x,y,z)=>{const d=-(e[2]*x+e[6]*y+e[10]*z+e[14]);return d>.05?[(e[0]*x+e[4]*y+e[8]*z+e[12])*f/d,(e[1]*x+e[5]*y+e[9]*z+e[13])*f/d]:null;},q=path.map(p=>scr(at.x+(c*p[0]+s*p[2])*at.k,at.y+p[1]*at.k,at.z+(c*p[2]-s*p[0])*at.k)),o=scr(at.x,at.y+1.35,at.z),r=scr(at.x-c*.5,at.y+1.35,at.z+s*.5);if(!o||!r||q.some(p=>!p))return null;
 let ang=Math.atan2(r[1]-o[1],r[0]-o[0]);if(Math.cos(ang)<0)ang+=PI;const a=q[0],b=q[q.length-1],dx=b[0]-a[0],dy=b[1]-a[1],L=hypot(dx,dy);if(L<1e-4)return null;let bow=0;for(const p of q){const k=((p[0]-a[0])*dy-(p[1]-a[1])*dx)/L;if(Math.abs(k)>Math.abs(bow))bow=k;}return{tilt:Math.atan2(dy,dx)-ang,mirror:bow<0};}
// 총구의 자리(높이는 발바닥에서). 탑이 총구 불빛·탄도 띠·탄의 그림을 여기서 시작한다. 총이 없으면 비운다
function muzzle(a){const A=actors.get(a),g=A?.look.cfg?.gun,b=g&&A.look.bones[A.look.rig.ix.Weapon],o=a?.obj;if(!b)return null;const v=A.v.fromArray(g.muzzle).applyMatrix4(b.matrixWorld);return fin(v.x+v.y+v.z)?{x:v.x,y:v.y-(o.position.y-A.hop),z:v.z}:null;}
function cut(a){const A=actors.get(a);if(!A||!cam)return null;const S=A.look.rig.state,o=a.obj;return crescent(cutPaths(A.look.rig,A.look.id)[max(0,S.stroke)],o.rotation.y,{x:o.position.x,y:o.position.y-A.hop,z:o.position.z,k:A.k},cam);}

// ── 모델 ──
function dress(T,model,id){const buf=G(()=>HERO().motion(id),null);if(!buf||!isMine(model))return null;const half=G(()=>matchMedia('(pointer:coarse)').matches,false)||G(()=>!!settings.lowFx,false);
 const look=LOOK().mount(T,model,buf,id,{half,light:LIGHT,tune:{...TUNE,...(LOOK().HEROES[id]?.tower||{})},pale:false});model.userData.r1600Look=look;stats.dressed++;return look;}
// 무기는 이미 손에 든 채로 온다. 탑의 무기 이름표만 붙인다(칼 메시를 이름표 묶음 아래로)
function label(T,model,id){const w=[];model.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&/-r1600$/.test(o.name||''))w.push(o);});if(!w.length)return bend(T,model,id);const g=new T.Group();g.name='r1509-'+id+'-weapon';const par=w[0].parent;par.add(g);for(const o of [...par.children])if(o!==g&&o.isMesh)g.add(o);return g;}

// 휘는 활은 뼈에 매인 메시라 뼈가 자리를 정한다 → 활을 쥔 손 뼈 아래로 옮겨도 그려지는 자리는 같다. 시위는 따로 떼어, 어두운 방과 몸 위에서도 상아색 한 줄로 보이게 스스로 빛나게 한다(예전 활 R1364·R1509 와 같은 약속)
const STRING=Object.freeze([.70,.50,.33]),LACQUER=Object.freeze([.030,.004,.005]);
function bend(T,model,id){const L=model.userData.r1600Look,o=L?.meshes.find(m=>m.isSkinnedMesh&&!/-body-r1600$/.test(m.name)),hand=L?.bones[L.rig.ix.Weapon];if(!o||!hand)return null;const was=hand.children.find(c=>c.name==='r1509-'+id+'-weapon');if(was)return was;
 const g=new T.Group();g.name='r1509-'+id+'-weapon';hand.add(g);g.add(o);const thin=o.geometry.attributes.r16Out,ix=o.geometry.index,limb=[],cord=[];o.material.emissive.setRGB(...LACQUER);if(!thin||!ix)return g;
 for(let i=0;i<ix.count;i+=3){const a=ix.getX(i);(thin.getW(a)>.9?cord:limb).push(a,ix.getX(i+1),ix.getX(i+2));}if(!cord.length)return g;
 const part=list=>{const q=new T.BufferGeometry();for(const [k,v] of Object.entries(o.geometry.attributes))q.setAttribute(k,v);q.setIndex(list);return q;},m=o.material.clone(),src=o.material,s=new T.SkinnedMesh(part(cord),m);
 /* three 의 clone 은 셰이더 갈아 끼우기와 defines 를 옮기지 않는다 */m.defines={...src.defines};m.onBeforeCompile=src.onBeforeCompile;m.customProgramCacheKey=src.customProgramCacheKey;m.emissive.setRGB(...STRING);
 s.name='r1600-bowstring';s.bind(o.skeleton,o.bindMatrix);s.bindMode=o.bindMode;s.position.copy(o.position);s.quaternion.copy(o.quaternion);s.scale.copy(o.scale);s.renderOrder=o.renderOrder;s.layers.mask=o.layers.mask;s.frustumCulled=s.castShadow=s.receiveShadow=false;Object.assign(s.userData,o.userData);
 o.geometry=part(limb);g.add(s);L.string=s;return g;}

// ── 배우 ──
const actors=new WeakMap();
function prepare(T,a,opt){const look=a&&a.inner&&a.inner.userData.r1600Look;if(!look)return null;const h=fin(opt&&opt.h)?opt.h:1.75,k=h/BODY;
 // 탑은 칼까지 넣은 상자로 키를 맞춘다 → 몸 키로 다시 맞추고 두 발 가운데를 제자리로
 a.inner.scale.setScalar(k);a.inner.position.set(0,0,0);a.inner.quaternion.identity();a.obj.updateMatrixWorld(true);
 const A={T,a,look,k,M:memory(),t:NaN,s:null,I:{x:0,y:0,z:0,yaw:0,moving:false,calm:false,guard:false,dead:false},v:new T.Vector3(),grip:0,gap:null,back:-1,hop:0,bow:look.rig.bow?{frames:0,pull:0,pullMax:0}:null/* 시위를 당긴 길이(m, 탑 크기) */};actors.set(a,A);now3=A;return A;}
// 멈춘 채 회피(백스텝)는 새 동작이 없다: 싸울 자세 그대로 탑의 몸짓(뒤로 젖히며 작게 뜀)을 얹는다
function place(A,s,now,hop){const o=A.a.obj,yaw=o.rotation.y,h=A.back>=0&&hop?hop(now-A.back):null;o.rotation.order='YXZ';o.rotation.set(h?h.pitch:0,yaw,0);A.hop=h?h.y:0;o.position.y+=A.hop;A.s=s||{};}
function draw(A){const {a,look,k,I,M}=A,o=a.obj,s=A.s||{},t=+a.mixer?.time||0,first=!fin(A.t);let dt=first?0:t-A.t;if(dt<0||dt>.5){look.rig.reset();look.trail.clear();dt=0;}A.t=t;dt=min(dt,.1);
 if(cam){const V=look.view,x=cam.position.x-o.position.x,y=cam.position.y-o.position.y-1,z=cam.position.z-o.position.z,d=hypot(x,y,z)||1;V[0]=x/d;V[1]=y/d;V[2]=z/d;}
 I.x=o.position.x/k;I.y=(o.position.y-A.hop)/k;I.z=o.position.z/k;I.yaw=o.rotation.y;I.moving=!!s.moving;I.guard=!!s.guard;I.dead=!!s.dead;I.attack=M.attack;I.skill=M.skill;I.hurt=M.hurt;
 if(first||dt>0||s.dead){look.update(dt,I);stats.frames++;}else look.apply();/* 멈춘 장면: 탑의 예전 믹서가 덮었을 수 있으니 뼈만 다시 옮긴다 */
 o.updateMatrixWorld(true);const scene=o.parent;if(!scene)return;
 const tm=look.trail.mesh,fm=look.shade.mesh;for(const m of [tm,fm])if(m.parent!==scene){scene.add(m);m.userData.r1487=true;}
 tm.scale.setScalar(k);tm.position.set(0,0,0);tm.updateMatrixWorld(true);fm.visible=true;fm.scale.setScalar(k);fm.position.set(o.position.x,o.position.y-A.hop+.016,o.position.z);fm.renderOrder=1;fm.updateMatrixWorld(true);
 // 먹선: 화면에 선 키(픽셀)에 맞춘 두께
 const st=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null),w=st?.renderer?.domElement,r=st?.renderer?.getPixelRatio?.()||1,W=w?w.width/r:window.innerWidth||1280,H=w?w.height/r:window.innerHeight||720;
 let px=300;if(cam){const d=max(.5,hypot(cam.position.x-o.position.x,cam.position.y-o.position.y-1,cam.position.z-o.position.z));px=BODY*k/(2*d*Math.tan(cam.fov*PI/360))*H;}look.screen(W,H,clamp(px/300,.80,1.5));/* 한 픽셀보다 가늘면 점선처럼 끊긴다 */
 look.fade(look.mats[0].opacity??1);look.uniforms.uTone.value.w=o.position.y-A.hop;A.grip=look.rig.hold?.()??0;A.gap=(look.rig.arms[0]?.miss||0)*k;
 if(A.bow){A.bow.pull=max(0,look.rig.bow.draw)*k;if(A.bow.pull>.001)A.bow.frames++;A.bow.pullMax=max(A.bow.pullMax,A.bow.pull);}}
// 탑 카메라: 그리는 순간에 넘어오는 것을 기억한다(탑이 밖으로 내보내지 않는다)
function watch(A){const tm=A.look.trail.mesh,fm=A.look.shade.mesh;fm.onBeforeRender=(r,s,c)=>{if(c&&c.isPerspectiveCamera)cam=c;};tm.onBeforeRender=fm.onBeforeRender;}

// ── 감싸기 ──
function wrapHero(){const B=window[HM];if(!B||B.__r1600)return !!B;
 window[HM]=Object.freeze({...B,__r1600:true,
  dress(T,model,id){try{if(active&&dress(T,model,id))return true;}catch(e){fail(e);}return B.dress(T,model,id);},
  arm(T,model,id){const l=model?.userData?.r1600Look;if(!l)return B.arm(T,model,id);try{return Promise.resolve(label(T,model,id));}catch(e){fail(e);return Promise.resolve(null);}},
  frame(a,st){const A=actors.get(a);if(!A)return B.frame(a,st);try{draw(A);}catch(e){fail(e);}},
  cut(a){return G(()=>cut(a),null);},muzzle(a){return G(()=>muzzle(a),null);},
  inspect(){const i=B.inspect(),A=now3;if(!A)return i;const mine=i.last&&i.last.id===A.look.id;return mine?{...i,last:{...i.last,variant:'r1600',weapon:'r1600'},slayer:A.look.id==='slayer'?{frames:stats.frames,weight:+A.grip.toFixed(3),err:0,gap:+(A.gap??0).toFixed(4)}:i.slayer,bow:A.bow?{frames:A.bow.frames,pull:+A.bow.pull.toFixed(3),pullMax:+A.bow.pullMax.toFixed(3),string:!!A.look.string}:i.bow}:i;}});return true;}
function wrapMotion(){const B=window[MO];if(!B||B.__r1600)return !!B;
 window[MO]=Object.freeze({...B,__r1600:true,
  prep(T,a,role,opt){const r=B.prep(T,a,role,opt);if(role==='hero'){try{const A=prepare(T,a,opt);if(A)watch(A);else now3=null;}catch(e){fail(e);}}return r;},
  ev(a,name,o){const A=actors.get(a);if(A){stats.events[name]=(stats.events[name]||0)+1;try{signal(A.M,name,{cd:G(()=>HEROES[KIT[A.look.id]||A.look.id].interval,GAP),arts:A.look.rig.motion.clips.F?['F']:null,gun:!!A.look.cfg?.gun});A.back=name==='backstep'?(fin(o&&o.t)?o.t:0):-1;}catch(e){fail(e);}}return B.ev(a,name,o);},
  post(a,dt,s){return actors.has(a)?undefined:B.post(a,dt,s);},
  place(a,s,now){const A=actors.get(a);if(!A)return B.place(a,s,now);try{place(A,s,now,t=>B.pure.overlay('hero','backstep',t));}catch(e){fail(e);}}});return true;}
if(active)try{wrapHero();wrapMotion();}catch(e){fail(e);}
window.__STORYWORLD_HERO_TOWER_R1600__=Object.freeze({revision:REV,on:()=>active,pure:Object.freeze({signal,memory,EVENT,crescent,cutPaths}),inspect:()=>({revision:REV,on:active,...stats,events:{...stats.events},actor:now3?{id:now3.look.id,k:now3.k,...now3.look.rig.state,grip:now3.grip,gap:now3.gap,miss:now3.look.rig.arms[0]?.miss||0}:null,lastError})});
})();
