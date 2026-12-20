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
const REV='R1509-tower-hero-model-1',KEY='storyworld.r1509.towerHero';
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
const INK=Object.freeze({color:0x3a1612,width:.024});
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
   stats.armed++;last.weapon=s.glb;return mount;}
  const ax=axisOf(T,model);if(!ax)return null;const F=s.fit||{size:1.18,roll:-18*Math.PI/180,slide:.14,off:[-.03,.03,0]};const w=tpl.clone(true);let tipLen=1;w.traverse(o=>{if(/^BladeTip/.test(o.name||''))tipLen=o.position.length()||1;});weaponMats(T,w);
  const mount=new T.Group(),roll=new T.Group();mount.name='r1509-'+id+'-weapon';mount.add(roll);roll.add(w);
  const X=ax.wv.clone().sub(ax.dir.clone().multiplyScalar(ax.wv.dot(ax.dir))).normalize(),Y=ax.dir.clone(),Z=new T.Vector3().crossVectors(X,Y).normalize();
  mount.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));const o=F.off||[0,0,0];
  mount.position.copy(ax.grip).addScaledVector(Y,F.slide*ax.bladeLen).addScaledVector(X,o[0]*ax.bladeLen).addScaledVector(Z,o[1]*ax.bladeLen).addScaledVector(Y,o[2]*ax.bladeLen);
  mount.scale.setScalar(ax.bladeLen/tipLen*F.size);roll.rotation.y=F.roll;ax.par.add(mount);stats.armed++;last.weapon=s.glb;return mount;})
 .catch(e=>{fail(e);return null;});}
function inspect(){return {...stats,lastError,off:off(),last:{...last},cachedBytes:BYTES.size,cachedWeapons:WEAPON.size};}
window.__STORYWORLD_TOWER_HERO_R1509__=Object.freeze({revision:REV,off,heroGltf,dress,arm,weaponSpec,prefetchWeapon,inspect,pure:Object.freeze({HELD,ATTACK,heldVisual})});
})();
