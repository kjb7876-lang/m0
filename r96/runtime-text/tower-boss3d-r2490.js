/* R2490 무한의 탑 완전 3D 에 개선된 3D 보스(R1590) 세우기 (사용자 2026-12-25 "무한의탑은 개선된 3d보스로 왜적용안했는지 적용하셈 버그없이")
   완전 3D(tower-full3d-r1487.js)는 옛 모델 파일을 따로 읽어, 새 보스가 나온 뒤에도 50층 모두 옛 모델이었다.
   · 동작·물감·이펙트는 새로 짜지 않는다. 쿼터뷰와 똑같은 frame()(boss3d-atelier-r1590.js 의 rig)을 부르고, 싸움 상태(자리·예고·피격·쓰러짐)만 그 모양으로 옮겨 넘긴다.
   · 새 보스는 정해진 방위(CAM_YAW)에서 보게 그려져 있다. 그래서 '카메라가 늘 그 방위에 있는 자리'(G 안쪽)에서 그리고, 카메라가 돈 만큼 G 를 통째로 돌려 탑 방에 세운다.
   · 앞뒤 가림은 판 한 장이 보스가 선 깊이를 적어 정한다: 앞에 선 영웅·기둥은 보스를 가리고, 뒤의 벽은 가려진다.
   · 난이도·피해·판정 크기는 건드리지 않는다. 모델을 못 받으면 옛 모델 그대로.
   끄기: localStorage 'storyworld.r2490.boss' = 'off' */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TOWER_BOSS3D_R2490__)return;
const REV='R2490-tower-boss3d-1',KEY='storyworld.r2490.boss',CAM_YAW=Math.PI/4,TAU=Math.PI*2,D3=.8,SHOW=1.14;// D3: 판의 깊이를 카메라 쪽으로 당기는 거리(m) — 보스 몸의 두께만큼 기둥·벽보다 앞에. 영웅이 앞에 서면 그 몸(ROOM)은 남기고 당긴다
// SHOW: 새 보스는 날개·뿔까지 넣은 키를 재므로 옛 모델과 같은 덩치로 보이게 키운다(판정 크기는 그대로).
// TONE: 어두운 결투장의 등불빛. 이야기 방의 색 거르개를 거치지 않아 흰 옷이 떠 보이던 것
const TONE=[.90,.855,.835];
const fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>a-TAU*Math.round(a/TAU);
/** 세계의 (x,z) 를 G(세운 축으로 f 만큼 돌아 있음) 안쪽 방향으로 */
const unspin=(x,z,f)=>{const c=Math.cos(f),s=Math.sin(f);return {x:x*c-z*s,z:x*s+z*c};};
/** 카메라 앞 d 미터의 깊이 값(0~1). a·b = 원근 행렬의 [10]·[14], by = 카메라 쪽으로 당기는 거리 */
const depthOf=(a,b,d,by)=>{const q=Math.max(.05,(fin(d)?d:.05)-(by||0));return clamp(((-a*q+b)/q)*.5+.5,0,1);};
/** 한 점의 크기(m)를 층계로 끊는다: 카메라가 조금 움직일 때마다 그림판을 새로 만들지 않게. 화면보다 거칠어지지 않는 쪽으로만 */
const STEP=1.25,step=(was,u)=>{if(!(fin(u)&&u>0))return was;if(was>0&&u>=was&&u<was*STEP*1.12)return was;const q=Math.pow(STEP,Math.floor(Math.log(u)/Math.log(STEP)+1e-9));return q;};
/** 쓰러진 뒤 다음 층으로 넘어가는 때(초): 재가 다 흩어질 때까지. 재 없는 보스는 예전 그대로 3.2초 */
const endAt=K=>clamp(K&&K.ash?K.ash[0]+K.ash[1]+.05:0,3.2,5.4);
/* R4620(사용자 2027-01-01 "모든모드에 적용하는거알지?"): 탑의 보스도 본편의 네 공격으로 친다.
   plan = 탑의 예고(s초)와 공격 표(m)를 본편의 박자로: 무기가 닿는 때가 탑이 피해를 주는 때와 같고, 다시 걷기 시작할 때(마무리의 82%) 몸도 마침 돌아와 있다 */
const FOUR=Object.freeze({c:['chop',.14],s:['sweep',.18],t:['twin',.14],x:['crush',.14]});
function plan(k,s,m){const f=Object.prototype.hasOwnProperty.call(FOUR,k)?FOUR[k]:null;if(!f||!fin(s)||!(s>.3)||!m)return null;const A=f[1],o={move:f[0],windup:s-A*.5,active:A,recovery:Math.max(.2,(m.rec-A*.5)/.82)};if(k==='t')o.gap=m.again;return o;}
/** 네 공격의 시계: 탑의 예고 시계를 그대로 따라가고, 연타의 두 대는 한 동작으로 잇는다. act(e,이름,길이) = 큰 동작(무너짐·포효)을 부르는 손 */
function clock(L,S,e,moves,act){const kid=String(L.id).split('#')[0];return {
 four(k,s,m){if(k==='t2'){const q=S.atk;if(!q||!q.four||!(q.gap>0)||e.attack!==q.src)return false;q.n=1;return true;}
  const p=plan(k,s,m);if(!p||!moves||!moves.make(kid,p))return false;S.cast=null;e.r61Action=null;const a=e.attack={elapsed:0,castWindup150:s,angle:0,r4093:p};S.atk={W:s,end:s+(p.gap||0),gap:p.gap||0,n:0,four:true,src:a};return true;},
 tick(dt,B){const q=S.atk,a=e.attack;if(!q||!q.four||!a)return false;if(B.st==='wind'){a.elapsed=Math.max(a.elapsed,(q.n?q.end:q.W)-B.t);return true;}
  const A=L.act,past=a.elapsed>=q.end-.05;S.atk=null;e.attack=null;if(A&&A.src===a){if(past)A.el=Math.max(A.el,q.end);else L.act=null;}return true;},
 big(name,sec){if(!act||!fin(sec)||!(sec>0))return false;S.atk=S.cast=null;e.attack=e.r61Action=null;const r=act(e,name,name==='stagger'?{hold:sec,rise:.58,long:true}:{hold:sec});if(!r)return false;if(L.big)L.big.soft=true;return true;}};}
/** 판의 앞뒤(R4616): 셰이더 D9 에 줄 값 넷 [깊이, 기준 높이, 그 아래 기울기, 그 위 기울기].
 *  몸은 보스가 선 자리에 곧게 선 면으로 재고(내려다볼 때 뒤에 선 영웅의 머리가 보스 위로 나오지 않게), 발밑보다 아래로 그려진 발끝·무기는 바닥을 따라 바닥 바로 앞에 둔다(그래야 앞에 선 영웅의 다리를 덮지 않는다).
 *  see = 세계 좌표 → {d 거리, y 화면 높이, z 깊이}, f = 카메라가 보는 쪽 */
const ROOM=.9,RISE=.02;
function seat(a,b,see,f,boss,hero){const [x,y,z]=boss,g=hero&&hero.every(fin)?(x-hero[0])*f[0]+(z-hero[2])*f[2]:D3+ROOM,p=clamp(g-ROOM,.05,D3),d=see([x,y,z]).d,l=Math.hypot(f[0],f[2]),out=[depthOf(a,b,d,p),0,0,0];
 if(l<.05)return out;const at=(k,h)=>see([x-f[0]/l*k,y+RISE+(h||0),z-f[2]/l*k]),q=at(p/l),n=at(p/l+.5),t=at(p/l,1),s=(q.z-n.z)/(q.y-n.y);
 if(q.d>.3&&n.d>.1&&fin(s)&&s>0&&fin(q.y)){out[0]=clamp(q.z,0,1);out[1]=q.y;out[2]=s;const u=(q.z-t.z)/(t.y-q.y);if(t.d>.1&&t.y>q.y&&fin(u))out[3]=u;}return out;}
const pure=Object.freeze({unspin,depthOf,seat,step,endAt,wrap,plan,clock});
const rig=()=>{try{return window.__STORYWORLD_BOSS3D_R1590__?.rig||null;}catch(_){return null;}};
const auto=(()=>{try{return !!navigator.webdriver;}catch(_){return false;}})(),explicit=()=>{try{return !!window.__STORYWORLD_MOB3D_MASTER_R1396__?.explicit();}catch(_){return false;}};
/** 탑은 2D·3D 단추와 상관없이 늘 3D. 자동 검사 브라우저는 정하지 않으면 예전 장면 그대로(R1590 과 같은 약속) */
const on=()=>{try{if(localStorage.getItem(KEY)==='off')return false;}catch(_){}return !!rig()&&(!auto||explicit());};
const stats={loads:0,built:0,freed:0,errors:0,cpu:0};let lastError=null,now=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,400);};
const slow=()=>{try{const t=window.__STORYWORLD_MOBILE_TIER_R1023__;return !!(t&&t.active()&&t.tier()<=1);}catch(_){return false;}};
/** 모델을 받아 온다. 이 보스의 새 모델이 없으면 null */
async function load(T,r,spec){const Q=rig(),id=Q&&Q.ready()?Q.find(spec.name,spec.zone):null;if(!id)return null;const K=Q.kind(id);stats.loads++;
 const [M,b]=await Promise.all([Q.modules(),fetch(K.glb,{credentials:'same-origin'}).then(q=>{if(!q.ok)throw Error('GLB HTTP '+q.status);return q.arrayBuffer();})]);
 const g=await new M.GLTFLoader().setMeshoptDecoder(M.D).parseAsync(b,new URL('.',new URL(K.glb,document.baseURI)).href);
 let X=null,mesh=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o;if(o.userData&&o.userData.clips)X=o.userData;});if(!mesh||!X)throw Error('모델 정보 없음');
 const map=mesh.material.map;map.colorSpace=T.NoColorSpace;map.needsUpdate=true;map.anisotropy=8;
 const L={id,state:'ready',tries:0};Q.dress(L,g.scene,g.animations,X,map);let gone=false;
 const G=new T.Group();G.name='r2490-boss3d:'+id;
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,80),R={renderer:r.renderer,T,scene:G,camera:cam,projection:{height:1}};// frame() 이 물어보는 만큼만 갖춘 '쿼터뷰 화면'
 const look=el=>{cam.quaternion.setFromEuler(new T.Euler(-el,CAM_YAW,0,'YXZ'));cam.updateMatrixWorld(true);};look(.28);
 const free=()=>{if(gone)return;gone=true;try{Q.free(L);G.removeFromParent();}catch(e){fail(e);}stats.freed++;if(now&&now.L===L)now=null;};
 try{Q.stageOf(L);const m=L.quad.material;if(m.defines)delete m.defines.DEEP9;/* 점마다의 깊이는 쿼터뷰(평행한 화면) 셈이라 여기서는 판 한 장의 깊이를 쓴다 */if(slow())L.ss=1.3;await Q.warm(L,R);}catch(e){free();throw e;}
 return {r2490:true,scene:G,animations:[],dispose:free,actor:o=>actor(T,L,K,G,R,look,free,o)};}
/** 탑이 쓰는 보스 몸(obj·mixer·acts·cur)의 모양. o = {h 키(m), boss() 보스 상태, hero() 영웅 상태} */
function actor(T,L,K,G,R,look,free,o){const a={r2490:true,T,cur:null,acts:{},rim:1,fx:1,endAt:endAt(K),kind:L.id,glb:K.glb,L};stats.built++;
 // 화면에서 차지하는 자리를 재는 상자(그리지 않음): 몸통 너비
 const box=new T.Mesh(new T.BoxGeometry(o.h*.62,o.h,o.h*.3),new T.MeshBasicMaterial());box.position.y=o.h/2;box.visible=false;a.obj=new T.Group();a.inner=new T.Group();a.inner.add(box);a.obj.add(a.inner);
 const C=L.A.clips,S={t:0,atk:null,cast:null,hp:null,flash:0,fy:NaN,x:0,z:0,wx:NaN,wz:NaN,u:0,dt:0},e={hp:1,maxHp:1,moving:false,flash:0,phase:0,attack:null,r61Action:null,rangedWindup:0,deadAt:undefined};
 const V=new T.Vector3(),F=new T.Vector3(),st=()=>o.boss();
 function start(key){const B=st(),W=B&&B.st==='wind'?Math.max(.05,B.t):.75;
  if(key==='attack'||key==='attack2'){L.alt=key==='attack'?0:1;S.cast=null;S.atk={W,angle:0,combat:null};e.attack={elapsed:0,castWindup150:W,angle:0};e.r61Action=null;}
  else if(key==='cast'){S.atk=null;e.attack=null;S.cast={W};e.r61Action={start:S.t,releaseAt:S.t+W,endAt:S.t+W+.1,angle:0};}
  else if(key==='hit'){drop();L.act=null;L.pose=null;L.stag=.6;}
  else if(key==='death')drop();}
 const K4=clock(L,S,e,window.BOSS_MOVES_R4165,rig()?.act);rig()?.adopt?.(e,L);
 /** R4620 본편의 네 공격(k = c·s·t·x, 연타 둘째 t2). 그 공격이 없는 몸이면 false */a.four=(k,s,m)=>{if(!K4.four(k,s,m))return false;a.cur=a.acts.attack;return true;};
 /** 무너짐·포효. 못 하면 false */a.big=(n,s)=>{if(!K4.big(n,s))return false;a.cur=a.acts.hit;return true;};
 const drop=()=>{S.atk=S.cast=null;e.attack=e.r61Action=null;};
 const dur=n=>(C[n]||C.idle).dur;
 for(const [key,n] of [['idle','idle'],['walk','walk'],['attack',K.melee[0]],['attack2',K.melee[1]||K.melee[0]],['cast',K.cast],['hit','hit'],['death','death']]){const clip={name:n,duration:dur(n)},q={timeScale:1,enabled:true,clampWhenFinished:false,getClip:()=>clip,play(){start(key);return q;}};for(const f of ['reset','setLoop','setEffectiveWeight','crossFadeFrom','stop'])q[f]=()=>q;a.acts[key]=q;}
 a.mixer={update(dt){if(!(dt>0))return;S.t+=dt;const B=st();if(!B)return;
   if(K4.tick(dt,B)){}
   else if(S.atk){if(B.st==='wind')e.attack.elapsed=Math.max(0,S.atk.W-B.t);else{/* 닿는 순간이 지났다: 나머지 동작은 끝까지 흘려 보낸다 */if(L.act&&L.act.src===e.attack)L.act.el=Math.max(L.act.el,S.atk.W);drop();}}
   else if(S.cast&&S.t>=e.r61Action.endAt)drop();},stopAllAction(){},uncacheRoot(){free();}};
 /** 카메라가 자리를 잡은 뒤, 탑 장면을 그리기 바로 앞에 부른다. h = 화면 높이(css px) */
 a.draw=(cam,h)=>{const t0=performance.now(),B=st(),H=o.hero();if(!B||!cam)return;const gy=B.gy||0,s=B.scale||1,mid=o.h*.5*s;
  cam.updateMatrixWorld();const cx=cam.position.x-B.x,cz=cam.position.z-B.z,flat=Math.max(.3,Math.hypot(cx,cz)),fy=wrap((Math.hypot(cx,cz)>.05?Math.atan2(cx,cz):CAM_YAW)-CAM_YAW),el=clamp(Math.atan2(cam.position.y-gy-mid,flat),-.12,1.2);
  // 카메라가 돈 만큼은 보스가 돈 것이 아니다: 안쪽 방향과 속도를 그만큼 되돌려 놓는다
  if(fin(S.fy)){const d=wrap(fy-S.fy);if(d){if(fin(L.yaw))L.yaw=wrap(L.yaw-d);const v=unspin(L.vx||0,L.vy||0,d);L.vx=v.x;L.vy=v.z;}}S.fy=fy;
  if(fin(S.wx)){const q=unspin(B.x-S.wx,B.z-S.wz,fy);S.x+=q.x;S.z+=q.z;}S.wx=B.x;S.wz=B.z;
  const u=unspin(-Math.sin(B.yaw),-Math.cos(B.yaw),fy),ang=Math.atan2(u.z,u.x),f=H?unspin(H.x-B.x,H.z-B.z,fy):u;L.foe={x:S.x+f.x,y:S.z+f.z};if(!fin(L.yaw)){L.yaw=Math.atan2(u.x,u.z);L.yv=0;}
  if(e.attack)e.attack.angle=ang;if(e.r61Action)e.r61Action.angle=ang;
  if(S.hp!=null&&B.hp<S.hp-1e-6)e.flash=(L.flash||0)+1;else e.flash=Math.max(0,(L.flash||0)-.001);S.hp=B.hp;
  Object.assign(e,{x:S.x,y:S.z,hp:B.dead?0:Math.max(1e-4,B.hp),moving:a.cur===a.acts.walk,state:a.cur===a.acts.walk?'chase':'idle',phase:B.enr?1:0,deadAt:B.dead?S.t-(B.deadT||0):undefined});
  G.rotation.set(0,fy,0);const c=Math.cos(fy),n=Math.sin(fy);G.position.set(B.x-(S.x*c+S.z*n),0,B.z-(-S.x*n+S.z*c));G.updateMatrixWorld(true);
  V.set(B.x,gy,B.z);F.set(0,0,-1).applyQuaternion(cam.quaternion);const d=Math.max(.3,V.clone().sub(cam.position).dot(F)),un=2*d*Math.tan(cam.fov*Math.PI/360)/Math.max(1,h);S.u=step(S.u,un);
  look(el);R.projection.height=1024;cam9(S.u*1024);L.target=o.h*1.03*SHOW*s;
  const eye=R.renderer.getRenderTarget();rig().frame(L,e,!!B.dead,S.t,R,S.x,S.z,gy,1,1,'');R.renderer.setRenderTarget(eye);
  // 다 그린 판을 탑 장면의 규칙으로: 깊이를 재고, 먹선 굵기는 실제 화면 점으로, 빛은 이 방의 해(왼쪽 위)로
  const M=cam.projectionMatrix.elements,z=seat(M[10],M[14],p=>{V.set(...p).sub(cam.position);const d=V.dot(F);V.set(...p).project(cam);return {d,y:V.y,z:V.z*.5+.5};},[F.x,F.y,F.z],[B.x,gy,B.z],H?[H.x,gy,H.z]:null);
  for(const q of [L.quad,L.gh])if(q){const m=q.material,w=m.uniforms;m.depthTest=true;q.layers.set(0);w.uHb.value.set(-9,-9,9,9);w.uHz.value.set(...z);if(q===L.quad)w.uPx.value.multiplyScalar(un/S.u);w.uTone.value.set(...TONE);w.uRim.value.set(1,.93,.82,.10);w.uPap.value.w=.1;}
  /* R4607 2국면의 오라 */{const q=window.__STORYWORLD_TOWER_DUEL_R4607__?.live?.(),F=window.__STORYWORLD_BOSS_FURY_R4480__;if(q&&F?.wear)F.wear(T,L,G,q.glow(S.dg?S.t-S.dg:0));S.dg=S.t;}
  L.quad.renderOrder=.5;if(L.gh)L.gh.renderOrder=.49;if(L.ov)L.ov.visible=false;if(L.sh){L.sh.layers.set(0);L.sh.renderOrder=-1;}
  now=a;stats.cpu=stats.cpu*.95+(performance.now()-t0)*.05;};
 const cam9=v=>{const q=R.camera;q.top=v/2;q.bottom=-v/2;q.left=-v/2;q.right=v/2;q.updateProjectionMatrix();};
 return a;}
/** 검사용: 지금 서 있는 보스의 동작·판 */
function inspect(){const L=now&&now.L,c=L&&L.A&&L.A.cur;return {revision:REV,on:on(),stats:{...stats},lastError,boss:L&&L.quad?{id:now.kind,glb:now.glb,style:L.card?'card':L.X.puppet?'puppet':'deep',pose:L.pose,clip:c&&c.name,t:c?+L.A.t.toFixed(4):null,hit:c&&c.m.hit||null,act:L.act?{el:+L.act.el.toFixed(4),W:+L.act.W.toFixed(4)}:null,yaw:L.yaw,v:+(L.v||0).toFixed(3),scale:+(L.scale||0).toFixed(3),rt:L.rt.width,visible:L.quad.visible,flash:L.fl||0,mirror:L.card?L.A.mirror:1,seat:L.quad.material.uniforms.uHz.value.toArray()}:null};}
window.__STORYWORLD_TOWER_BOSS3D_R2490__=Object.freeze({revision:REV,pure,on,load,inspect});
})();
