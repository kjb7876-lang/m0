// R1509 무한의 탑 완전 3D 영웅 = 본편 3D 영웅과 같은 최신 모델(사용자 12-20 "무한의탑 영웅들 모델이 예전모델로 되어있는거 같아서
//  최신모델들로 적용개선해줘 버그없게 그리고 렉도 없게").
//  · 탑 완전 3D(tower-full3d-r1487.js)는 영웅 GLB(R1305)를 날것으로 읽어, 본편이 덧입히는 것이 모두 빠져 있었다:
//    ① R1306 새 공격 클립(SW-0025 그래프트) ② 손에 든 옛 무기 숨김(R1305 HELD) ③ 한지 톤 재질(R1304)·무기 금속감
//    ④ 먹 테두리(R1305 ink shell) ⑤ 드라이브 무기(R1313 표 — 환도·EGO 는 R1320 조선 환도 07, 슬레이어는 R1309 대검).
//  · 본편 파일(hwando-3d-r1302.js·hero-weapons-3d-r1313.js·slayer-blade-3d-r1309.js·hwando-sword-07-3d-r1320.js)은 건드리지 않는다.
//    그 파일들이 내보내는 값(R1306 graft·R1313 fit·R1309 fit·R1320 glb/size)을 읽고, 내보내지 않는 표(HELD·톤·먹 테두리)는 같은 값으로 옮겨 둔다.
//  · 렉: 그래프트한 GLB 바이트·무기 GLB 는 한 번만 받아 기억(다시 들어가면 바로). 무기는 영웅 GLB 와 동시에 받기 시작한다.
//  · 끄기: localStorage storyworld.r1509.towerHero=off (탑이 예전처럼 날것 GLB 를 씀).
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TOWER_HERO_R1509__)return;
const REV='R1509b-tower-hero-model-2',KEY='storyworld.r1509.towerHero';
const off=()=>{try{return localStorage.getItem(KEY)==='off';}catch(_){return false;}};
const fin=Number.isFinite;
// hwando-3d-r1302.js 의 HEROES[id].attack(R1306 그래프트 클립 이름)·HELD(손에 든 옛 무기 노드) 와 같은 값
const ATTACK=Object.freeze({michaela:'Attack_HealPulse',slayer:'Attack_DownCleave',hunter:'Attack_BowShot',gunner:'Attack_AimFire',persona:'Attack_EgoCast',ego:'Attack_AwakenedBurst',
 seoha:'Attack_EgoCast',neon:'Attack_EgoCast',lauren:'Attack_LanceThrust'});
const HELD=Object.freeze({
 hwando:['Hwando_Weapon'],seoha:['Seoha_Attack_DecorativeShard'],neon:[],
 lauren:['lauren_Weapon','contact-lauren-winged-faceted-spearhead','contact-lauren-violet-ridge','contact-lauren-haft-ferrule'],
 michaela:['michaela_Weapon'],slayer:['slayer_Weapon','contact-slayer-faceted-blade','contact-slayer-central-engraving','contact-slayer-quillon'],
 hunter:['hunter_Weapon','contact-bowstring-top','contact-bowstring-bottom'],gunner:['gunner_Weapon','contact-blue-outer-accent'],persona:[],ego:[]});
const SEOHA_HELD=new Set(['Blue steel sleeve shard','Muted steel hilt']);
// 먹 테두리만은 본편 값(붉은 갈색 .024)을 쓰지 않는다: 3인칭은 영웅이 화면 절반을 차지해, 그 굵기면 얇은 옷 겹을 뚫고 나와 붉은 얼룩으로 번진다(R1544)
const INK=Object.freeze({color:0x160f12,width:.006});
const stats={revision:REV,grafts:0,graftFallback:0,bytesHit:0,weaponLoads:0,weaponHit:0,dressed:0,armed:0,hidden:0,inks:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,240);};
const BYTES=new Map(),WEAPON=new Map();// url|id → Promise<ArrayBuffer>, glb url → Promise<scene>
const last={};
function heldVisual(o,id){if(!o.isMesh||o.isSkinnedMesh||!(HELD[id]&&HELD[id].length))return null;let node=null,socket=false;
 for(let n=o;n;n=n.parent){if(!node&&HELD[id].includes(n.name))node=n.name;if(/^Weapon_Socket(?:_[LR])?$/.test(n.name))socket=true;}
 if(!node||!socket)return null;if(id!=='seoha')return node;const m=o.material;
 return Array.isArray(m)?(m.length&&m.every(x=>SEOHA_HELD.has(x&&x.name))?node:null):SEOHA_HELD.has(m&&m.name)?node+':'+m.name:null;}
// 본편 3D 영웅 GLB 바이트(+R1306 새 공격 클립). 실패하면 원래 바이트.
function heroBytes(id,url){const k=id+'|'+url;if(BYTES.has(k)){stats.bytesHit++;return BYTES.get(k);}
 const base=fetch(url,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('GLB HTTP '+r.status+' '+url);return r.arrayBuffer();});
 const G=window.__STORYWORLD_HERO_ATTACK_R1306__,pp=G&&G.path&&ATTACK[id]?G.path(id):null;
 const delta=pp?fetch(pp,{credentials:'same-origin'}).then(async r=>{if(!r.ok)throw Error('HTTP '+r.status);const t=await r.text();if(t.length>650000)throw Error('payload size');return JSON.parse(t);}).catch(()=>null):Promise.resolve(null);
 const p=Promise.all([base,delta]).then(async([b,d])=>{if(!d)return {data:b,variant:pp?'stock-fallback':'stock'};
  try{const g=await G.graft(b,d,id,ATTACK[id]);stats.grafts++;return {data:g,variant:'r1306'};}catch(e){stats.graftFallback++;return {data:b,variant:'stock-fallback'};}});
 p.catch(()=>BYTES.delete(k));BYTES.set(k,p);return p;}
async function heroGltf(loader,id,url){const l=await loader();prefetchWeapon(id,l);const r=await heroBytes(id,url);last.variant=r.variant;last.id=id;
 // 바이트는 기억해 두고 다시 읽기(파서가 버퍼를 바꾸지 않음) — 모델은 판마다 새로 만든다(탑이 판 끝에 버림)
 return l.parseAsync(r.data,new URL('.',new URL(url,document.baseURI)).href);}
function weaponSpec(id){
 if(id==='slayer'){const S=window.__STORYWORLD_SLAYER_BLADE_R1309__;return S&&S.glb?{kind:'slayer',glb:S.glb,fit:S.fit}:null;}
 const W=window.__STORYWORLD_HERO_WEAPONS_R1313__,f=W&&W.fit?W.fit(id):null;if(!f)return null;
 let glb=f.glb,size=1;const S7=window.__STORYWORLD_HWANDO_SWORD07_R1320__;
 if((id==='hwando'||id==='ego')&&S7&&S7.on&&S7.on()&&/joseon-hwando\.glb$/.test(glb)){glb=S7.glb;size=S7.size||1;}
 return {kind:'hand',glb,socket:f.socket,q:f.q,scale:f.scale*(f.size||1)*size,roll:f.roll||0,flip:!!f.flip};}
function prefetchWeapon(id,l){if(off())return null;const s=weaponSpec(id);if(!s)return null;if(WEAPON.has(s.glb)){stats.weaponHit++;return WEAPON.get(s.glb);}
 const p=Promise.resolve(l).then(async L=>{const r=await fetch(s.glb,{credentials:'same-origin'});if(!r.ok)throw Error('GLB HTTP '+r.status+' '+s.glb);const d=await r.arrayBuffer();stats.weaponLoads++;
  return (await L.parseAsync(d,new URL('.',new URL(s.glb,document.baseURI)).href)).scene;});
 p.catch(e=>{fail(e);WEAPON.delete(s.glb);});WEAPON.set(s.glb,p);return p;}
function tone(T,src,weapon){const m=src.clone();m.transparent=false;m.depthTest=true;m.depthWrite=true;m.side=T.DoubleSide;m.forceSinglePass=true;m.userData.r1305Weapon=!!weapon;
 const glow=!!m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)*(m.emissiveIntensity==null?1:m.emissiveIntensity)>.05;
 if(weapon){if('metalness'in m)m.metalness=.65;if('roughness'in m)m.roughness=.25;if(!glow&&m.emissive){m.emissive.setRGB(0,0,0);m.emissiveIntensity=0;}}
 else{if('metalness'in m)m.metalness=0;if('roughness'in m)m.roughness=Math.max(.78,m.roughness||0);if(m.emissive){m.emissive.setRGB(0,0,0);m.emissiveIntensity=0;}}
 m.alphaTest=Math.max(.005,m.alphaTest||0);
 const old=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=function(shader,...a){if(old)old.call(this,shader,...a);shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\nfloat r1304Luma=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));\ngl_FragColor.rgb=clamp((mix(vec3(r1304Luma),gl_FragColor.rgb,.62)*1.12-.5)*1.04+.5,0.0,1.0);');};
 m.customProgramCacheKey=function(){return (key?key.call(this):'')+'|r1304-hanji-tone-v1';};m.userData.r1509Tone=true;m.needsUpdate=true;return m;}
function inkShell(T,mesh){const w=(INK.width/Math.max(1e-9,Math.abs(mesh.scale.x)||1)).toFixed(6),m=new T.MeshBasicMaterial({color:INK.color,side:T.BackSide,transparent:false,depthTest:true,depthWrite:true});m.userData.r1305Ink=true;
 m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#if defined( USE_SKINNING )\ntransformed += normalize( objectNormal ) * '+w+';\n#endif');};m.customProgramCacheKey=()=>'r1305-ink-shell-v2|'+w;
 const s=new T.SkinnedMesh(mesh.geometry,m);s.name='r1305-ink-shell';s.bind(mesh.skeleton,mesh.bindMatrix);s.bindMode=mesh.bindMode;s.frustumCulled=false;s.castShadow=s.receiveShadow=false;
 s.position.copy(mesh.position);s.quaternion.copy(mesh.quaternion);s.scale.copy(mesh.scale);s.renderOrder=mesh.renderOrder-1;s.userData.r1509Ink=true;mesh.parent.add(s);stats.inks++;return s;}
// 키 맞추기(fitHeight) 전에: 옛 무기 숨김·한지 톤·먹 테두리. (숨긴 무기는 키 계산에 들어가도 본편과 같은 몸 크기)
function dress(T,model,id){if(off()||!T||!model)return false;try{let n=0;
 model.traverse(o=>{if(!o.isMesh||o.userData.r1509Ink)return;const weapon=!o.isSkinnedMesh;const h=heldVisual(o,id);if(h){o.visible=false;o.userData.heldSpiritReplacement=h;n++;}
  o.material=Array.isArray(o.material)?o.material.map(x=>tone(T,x,weapon)):tone(T,o.material,weapon);});
 const sk=[];model.traverse(o=>{if(o.isSkinnedMesh&&!(o.material&&o.material.userData&&o.material.userData.r1305Ink))sk.push(o);});for(const o of sk)inkShell(T,o);
 stats.hidden+=n;stats.dressed++;last.hidden=n;return true;}catch(e){fail(e);return false;}}
// 원래 무기 축(슬레이어 R1309 axisOf 와 같은 계산): 숨긴 손 무기 메시 꼭짓점에서 손잡이→칼끝
function axisOf(T,model){const held=[];model.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.userData.heldSpiritReplacement)held.push(o);});if(!held.length)return null;
 const par=held[0].parent;model.updateMatrixWorld(true);const inv=new T.Matrix4().copy(par.matrixWorld).invert(),pts=[];
 for(const o of held){const rel=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)pts.push(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(rel));}
 if(pts.length<4)return null;const cen=pts.reduce((a,b)=>a.add(b),new T.Vector3()).multiplyScalar(1/pts.length);
 let pA=pts[0];for(const p of pts)if(p.distanceTo(cen)>pA.distanceTo(cen))pA=p;let pB=pts[0];for(const p of pts)if(p.distanceTo(pA)>pB.distanceTo(pA))pB=p;
 let sock=null;for(let n=par;n;n=n.parent)if(/^Weapon_Socket/.test(n.name||'')){sock=n;break;}const hand=new T.Vector3();if(sock){sock.getWorldPosition(hand);hand.applyMatrix4(inv);}
 const butt=pA.distanceTo(hand)<pB.distanceTo(hand)?pA:pB,tip=butt===pA?pB:pA,dir=tip.clone().sub(butt).normalize();
 const along=T.MathUtils.clamp(hand.clone().sub(butt).dot(dir),0,butt.distanceTo(tip)*.5),grip=butt.clone().addScaledVector(dir,along);
 const wv=new T.Vector3();let wd=0;for(const p of pts){const r=p.clone().sub(grip);const perp=r.sub(dir.clone().multiplyScalar(r.dot(dir)));const l=perp.length();if(l>wd&&p.distanceTo(grip)>butt.distanceTo(tip)*.4){wd=l;wv.copy(perp).normalize();}}
 if(wd===0)wv.set(1,0,0).sub(dir.clone().multiplyScalar(dir.x)).normalize();return {par,grip,dir,wv,bladeLen:tip.distanceTo(grip)};}
function weaponMats(T,root){root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=o.receiveShadow=false;o.userData.r1487=true;o.material=Array.isArray(o.material)?o.material.map(x=>tone(T,x,true)):tone(T,o.material,true);}});}
// 키 맞춘 뒤: 드라이브 무기를 손 뼈에 쥐여 준다(무기 GLB 가 늦으면 오는 대로). 돌려주는 Promise 는 붙인 뒤 끝난다.
function arm(T,model,id){if(off()||!T||!model)return Promise.resolve(null);const s=weaponSpec(id);if(!s)return Promise.resolve(null);const p=WEAPON.get(s.glb)||prefetchWeapon(id,null);if(!p)return Promise.resolve(null);
 return p.then(tpl=>{if(!tpl)return null;
  if(s.kind==='hand'){const sock=model.getObjectByName(s.socket);if(!sock)return null;const w=tpl.clone(true);weaponMats(T,w);
   const mount=new T.Group(),roll=new T.Group();mount.name='r1509-'+id+'-weapon';mount.add(roll);roll.add(w);mount.quaternion.set(...s.q).normalize();mount.scale.setScalar(s.scale);roll.rotation.set(s.flip?Math.PI:0,s.roll,0);sock.add(mount);
   stats.armed++;last.weapon=s.glb;if(id==='hunter')bowSetup(T,model,w,mount);return mount;}
  const ax=axisOf(T,model);if(!ax)return null;const F=s.fit||{size:1.18,roll:-18*Math.PI/180,slide:.14,off:[-.03,.03,0]};const w=tpl.clone(true);let tipLen=1;w.traverse(o=>{if(/^BladeTip/.test(o.name||''))tipLen=o.position.length()||1;});weaponMats(T,w);
  const mount=new T.Group(),roll=new T.Group();mount.name='r1509-'+id+'-weapon';mount.add(roll);roll.add(w);
  const X=ax.wv.clone().sub(ax.dir.clone().multiplyScalar(ax.wv.dot(ax.dir))).normalize(),Y=ax.dir.clone(),Z=new T.Vector3().crossVectors(X,Y).normalize();
  mount.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));const o=F.off||[0,0,0];
  mount.position.copy(ax.grip).addScaledVector(Y,F.slide*ax.bladeLen).addScaledVector(X,o[0]*ax.bladeLen).addScaledVector(Z,o[1]*ax.bladeLen).addScaledVector(Y,o[2]*ax.bladeLen);
  mount.scale.setScalar(ax.bladeLen/tipLen*F.size);roll.rotation.y=F.roll;ax.par.add(mount);stats.armed++;last.weapon=s.glb;
  const box=new T.Box3().setFromObject(w),bone=n=>model.getObjectByName(n),ik={a:bone('Arm_L'),b:bone('Forearm_L'),c:bone('Weapon_Socket_L'),ra:bone('Arm_R'),rb:bone('Forearm_R'),rc:bone('Weapon_Socket_R')};
  model.userData.r1509={T,id,kind:'slayer',mount,wroot:w,tipLen,ik:ik.a&&ik.b&&ik.c?ik:null,rightHand:ik.rc,gripLo:box.min.y*.82,gripHi:Math.min(.06*tipLen,box.max.y),fist:.075*tipLen,mountQ0:mount.quaternion.clone(),saved:[0,1,2,3,4].map(()=>new T.Quaternion())};return mount;})
 .catch(e=>{fail(e);return null;});}

// ── 슬레이어 두 손 쥐기(R1309 twoHands 와 같은 풀이·값; 사용자 R1360 "슬레이어 대검 두 손") ──
const IK_FULL=.16,IK_NONE=.42,ASSIST_MAX=.45,ASSIST_TOL=.006;
function aimB(T,bone,from,to){const f=from.clone().normalize(),t=to.clone().normalize();if(!(f.lengthSq()>1e-12&&t.lengthSq()>1e-12))return;const q=new T.Quaternion().setFromUnitVectors(f,t),pq=bone.parent.getWorldQuaternion(new T.Quaternion()),bq=bone.getWorldQuaternion(new T.Quaternion());bone.quaternion.copy(pq.invert().multiply(q).multiply(bq));bone.updateMatrixWorld(true);}
function solve(T,A,B,C,t){const a=A.getWorldPosition(new T.Vector3()),b=B.getWorldPosition(new T.Vector3()),c=C.getWorldPosition(new T.Vector3());const l1=a.distanceTo(b),l2=b.distanceTo(c),d=t.clone().sub(a);const D=Math.max(1e-4,Math.min(d.length(),(l1+l2)*.999));d.normalize();
 const p=b.clone().sub(a);p.addScaledVector(d,-p.dot(d));if(p.lengthSq()<1e-10)p.set(0,-1,0);p.normalize();const al=Math.acos(Math.max(-1,Math.min(1,(l1*l1+D*D-l2*l2)/(2*l1*D))));
 const e=a.clone().addScaledVector(d,l1*Math.cos(al)).addScaledVector(p,l1*Math.sin(al));aimB(T,A,b.clone().sub(a),e.clone().sub(a));B.getWorldPosition(b);C.getWorldPosition(c);aimB(T,B,c.clone().sub(b),t.clone().sub(b));C.getWorldPosition(c);return c.distanceTo(t);}
function gripTarget(T,s,k){s.wroot.updateMatrixWorld(true);const c=k.c.getWorldPosition(new T.Vector3()),tl=s.wroot.worldToLocal(c.clone());let pr=null;if(s.rightHand){pr=s.wroot.worldToLocal(s.rightHand.getWorldPosition(new T.Vector3()));}
 let y=Math.max(s.gripLo,Math.min(s.gripHi,tl.y));if(pr&&Math.abs(y-pr.y)<s.fist){y=tl.y>=pr.y?pr.y+s.fist:pr.y-s.fist;if(y<s.gripLo||y>s.gripHi)y=tl.y>=pr.y?pr.y-s.fist:pr.y+s.fist;}
 return {t:s.wroot.localToWorld(new T.Vector3(0,y,0)),c};}
function twoHands(s){const k=s.ik,T=s.T;if(!k)return null;s.mount.quaternion.copy(s.mountQ0);s.mount.updateMatrixWorld(true);let g=gripTarget(T,s,k),t=g.t;
 const e0=s.wroot.localToWorld(new T.Vector3(0,0,0)),e1=s.wroot.localToWorld(new T.Vector3(0,s.tipLen,0)),L=Math.max(1e-6,e1.distanceTo(e0));
 const d=g.c.distanceTo(t)/L,w=Math.max(0,Math.min(1,(IK_NONE-d)/(IK_NONE-IK_FULL))),ws=w*w*(3-2*w);slay.weight=+ws.toFixed(3);if(ws<=0)return 0;
 const bones=[k.a,k.b,k.ra,k.rb,k.rc];bones.forEach((b,i)=>b&&s.saved[i].copy(b.quaternion));let err=solve(T,k.a,k.b,k.c,t.clone()),moved=0;
 if(k.ra&&k.rb&&k.rc){const hq=new T.Quaternion(),pq=new T.Quaternion();for(let it=0;it<3&&err/L>ASSIST_TOL&&moved<ASSIST_MAX*L;it++){const c=k.c.getWorldPosition(new T.Vector3()),sh=c.sub(t);const len=Math.min(sh.length(),ASSIST_MAX*L-moved);if(len<=1e-9)break;sh.setLength(len);moved+=len;
  s.mount.getWorldQuaternion(hq);const r=k.rc.getWorldPosition(new T.Vector3()).add(sh);solve(T,k.ra,k.rb,k.rc,r);s.mount.parent.getWorldQuaternion(pq);s.mount.quaternion.copy(pq.invert().multiply(hq));s.mount.updateMatrixWorld(true);t=gripTarget(T,s,k).t;err=solve(T,k.a,k.b,k.c,t.clone());}}
 if(ws<1){bones.forEach((b,i)=>{if(b)b.quaternion.slerpQuaternions(s.saved[i],b.quaternion.clone(),ws);});if(k.ra)k.ra.updateMatrixWorld(true);k.a.updateMatrixWorld(true);}
 slay.frames++;slay.err=+(err/L).toFixed(4);slay.gap=+(k.c.getWorldPosition(new T.Vector3()).distanceTo(t)).toFixed(4);return ws;}
const slay={frames:0,weight:0,err:null,gap:null};
// ── 헌터 활: 어두운 몸 위에서도 보이게(시위 밝게·활 끝 붉은 빛) + 쏠 때 시위를 당기는 손 쪽으로 V 자로 당김(R1364 "활시위 확실히 당김") ──
const bow={frames:0,pull:0,pullMax:0,string:false};
function bowSetup(T,model,w,mount){let str=null;const others=[];w.traverse(o=>{if(!o.isMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];if(ms.some(m=>/bowstring/i.test(m&&m.name||'')))str=o;else others.push(o);});
 for(const o of others)for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m.emissive){const c=m.color||{r:.3,g:.05,b:.05};m.emissive.setRGB(Math.min(1,c.r*1.6+.1),Math.min(1,c.g*1.6+.015),Math.min(1,c.b*1.6+.02));m.emissiveIntensity=.9;}if('metalness'in m)m.metalness=.35;if('roughness'in m)m.roughness=.4;}
 let sd=null;if(str){const m0=Array.isArray(str.material)?str.material:[str.material];for(const m of m0){if(m.color)m.color.setRGB(.95,.86,.8);if(m.emissive){m.emissive.setRGB(1,.85,.75);m.emissiveIntensity=.85;}if('metalness'in m)m.metalness=0;}
  str.geometry=str.geometry.clone();const P=str.geometry.attributes.position;const rest=Float32Array.from(P.array);const bb=new T.Box3().setFromBufferAttribute(P),sz=bb.getSize(new T.Vector3());
  const ax=sz.x>=sz.y&&sz.x>=sz.z?0:sz.y>=sz.z?1:2,c=bb.getCenter(new T.Vector3()),half=Math.max(1e-6,[sz.x,sz.y,sz.z][ax]/2);sd={mesh:str,P,rest,ax,c,half};bow.string=true;}
 model.userData.r1509={T,id:'hunter',kind:'bow',str:sd};}
function bowFrame(s,st){const sd=s.str,T=s.T;if(!sd)return;const t=st&&fin(st.atkT)&&st.atkT>=0?st.atkT:-1;
 // 당김: 0~.1초(쏘는 시각) 당겨서 놓고 .1~.22초 떨림 뒤 제자리
 let k=0;if(t>=0&&t<.1)k=Math.sin(Math.min(1,t/.1)*Math.PI/2);else if(t>=.1&&t<.22){const u=(t-.1)/.12;k=-.18*Math.sin(u*Math.PI*3)*(1-u);}
 const A=sd.P.array,R=sd.rest;if(Math.abs(k)<1e-4){if(sd.bent){A.set(R);sd.P.needsUpdate=true;sd.bent=false;}bow.pull=0;return;}
 const hand=st.hand;if(!hand)return;sd.mesh.updateMatrixWorld(true);const hl=sd.mesh.worldToLocal(hand.clone()).sub(sd.c);hl.setComponent(sd.ax,0);const maxL=sd.half*.9;if(hl.length()>maxL)hl.setLength(maxL);
 for(let i=0;i<A.length;i+=3){const along=Math.abs(R[i+sd.ax]-sd.c.getComponent(sd.ax))/sd.half,wv=Math.max(0,1-along)*k;A[i]=R[i]+hl.x*wv;A[i+1]=R[i+1]+hl.y*wv;A[i+2]=R[i+2]+hl.z*wv;}
 sd.P.needsUpdate=true;sd.bent=true;sd.mesh.geometry.computeBoundingSphere();const wl=sd.mesh.localToWorld(sd.c.clone().add(hl.clone().multiplyScalar(k))).distanceTo(sd.mesh.localToWorld(sd.c.clone()));bow.pull=+wl.toFixed(3);bow.pullMax=Math.max(bow.pullMax,bow.pull);bow.frames++;}
// 탑이 자리 잡기(R1503 place) 뒤 그리기 전에 부른다: a = 탑 영웅 actor, st = {attacking, atkT}
function frame(a,st){if(off()||!a||!a.inner)return;const s=a.inner.userData.r1509;if(!s)return;try{a.obj.updateMatrixWorld(true);
 if(s.kind==='slayer')twoHands(s);else if(s.kind==='bow'){const h=a.inner.getObjectByName('Weapon_Socket_R');bowFrame(s,{...st,hand:h?h.getWorldPosition(new s.T.Vector3()):null});}}catch(e){fail(e);}}
function inspect(){return {...stats,lastError,off:off(),last:{...last},cachedBytes:BYTES.size,cachedWeapons:WEAPON.size,slayer:{...slay},bow:{...bow}};}
window.__STORYWORLD_TOWER_HERO_R1509__=Object.freeze({revision:REV,off,heroGltf,dress,arm,frame,weaponSpec,prefetchWeapon,inspect,pure:Object.freeze({HELD,ATTACK,heldVisual})});
})();
