// R1550 환도 3D 얼굴 디테일 — 사용자 2026-12-22 "검토 특히영웅들 얼굴과 모션등 디테일업" → "응환도해보고 전후비교그림제시"(얼굴부터, 환도 한 명).
//  · 원인(실측): 환도 GLB(R1302)의 두건 앞자락이 코끝까지 내려와 눈·눈썹이 어느 각도에서도 안 보였다. 그 안의 얼굴(눈두덩·코·입 굴곡)은 있지만
//    512px 텍스처라 눈이 검은 얼룩이다. 그래서 눈 그림만 붙이면 보이지 않는다 → ① 두건을 걷고 ② 얼굴을 칠한다.
//  · ① 두건: 앞자락 꼭짓점만 눈썹 위까지 걷은 자리로 바꾼다(assets/r1550/hwando-hood.bin, qa/r1550/bake-hood.mjs 가 구움). 꼭대기·뒤·어깨 자락·원본 GLB 는 그대로.
//    대표 그림(r108 heroes/hwando.webp)과 컷인 눈(r1244)처럼 두건 그늘 아래로 눈이 보이는 모습에 맞춘 것이다.
//  · ② 얼굴: 게임에 이미 쓰는 환도 컷인 원화의 눈·눈썹·앞머리를 얼굴 삼각형에 딱 맞는 판(머리 뼈 자식)에 입힌다. 고요·매서움·반쯤·감음 네 칸.
//  · ③ 표정: 쉬면 2.2~5.5초마다 깜빡, 공격·기술 때 매서운 눈(끝나고 .7초 이어짐), 맞으면 찡그림, 쓰러지면 감음. 그림 칸만 바꾸므로 셰이더 재컴파일·새 메시 없음.
//  · 본편·무한생존(장면의 r1305-hwando-3d-shared)과 탑 완전 3D(R1503 모션 고리 prep·place·ev 를 감쌈) 모두. EGO·다른 영웅은 손대지 않는다.
//  · 탑 거리(사용자 2026-12-22 "3인칭탑은 전처럼 얼굴가린게 낫고 쿼터뷰는 후가 낫고 초근접샷하면 지금처럼 얼굴보이게"): 탑에서는 카메라가 머리 2.6m 안에 들 때만 두건을 걷고, 2.9m 를 넘으면 원래 두건.
//  · 끄기: localStorage storyworld.r1550.heroFace=off 또는 주소 ?face50=0 (바로 원래 두건으로 돌아감). 판정·피해·저장·동작은 바꾸지 않는다.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_FACE_R1550__)return;
const REV='R1550-hero-face-4',KEY='storyworld.r1550.heroFace',HOOD='assets/r1550/hwando-hood.bin',ATLAS='assets/r1550/hwando-face.webp',FAR='assets/r1550/hwando-face-far.webp';
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite;
const stats={dressed:0,masked:0,restored:0,frames:0,loads:0,mismatch:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';{const m=/[?&]face50=([01])\b/.exec(G(()=>location.search,'')||'');if(m)on=m[1]==='1';}
// 머리 뼈(Head_Hood) 기준 좌표(m): 얼굴 겉면의 두 눈·입 가운데. 그림 틀 = x ±.066, y .028~.212 (bake-face.py 와 같은 값).
const LAND=Object.freeze({eyeL:[-.030,.1595,.1035],eyeR:[.030,.1595,.1035],mouth:[0,.0815,.1165]}),BOX=Object.freeze({x0:-.066,x1:.066,y0:.028,y1:.212});
const FRAME=Object.freeze({calm:0,angry:1,half:2,closed:3});
const heroOf=n=>{const m=/^r1305-([a-z]+)-3d-shared$/.exec(n||'');return m&&m[1]==='hwando'?'hwando':null;};
// ── 두건 파일 ──
function parseHood(b){try{if(!(b&&b.byteLength>=24))return null;const v=new DataView(b);if(v.getUint32(0,false)!==0x48463530)return null;const [N,c,f,pv,pt]=[4,8,12,16,20].map(o=>v.getUint32(o,true));
 const pb=Math.ceil(c*6/4)*4;if(b.byteLength!==24+c*4+f*4+pb+pv*16+pt*12+c*3)return null;let o=24;const take=(C,n,bytes)=>{const a=new C(b,o,n);o+=bytes;return a;};
 const index=take(Uint32Array,c,c*4),face=take(Uint32Array,f,f*4),pos=take(Uint16Array,c*3,pb),plate=take(Float32Array,pv*4,pv*16),tri=take(Uint32Array,pt*3,pt*12),nor=take(Int8Array,c*3,c*3);
 return {vertices:N,count:c,index,face,pos,plate,tri,nor};}catch(_){return null;}}
// 배열에 바로 쓴다(ps·ns = 꼭짓점 간격, po·no = 시작 칸). back 을 주면 원래 값을 담아 둔다. 꼭짓점 수가 다르면 아무것도 안 한다.
function applyHood(H,pos,nor,N,ps=3,ns=3,po=0,no=0,back=null){if(!H||!pos||!nor||N!==H.vertices)return false;
 for(let i=0;i<H.count;i++){const p=H.index[i]*ps+po,q=H.index[i]*ns+no,k=i*3;for(let c=0;c<3;c++){if(back){back.pos[k+c]=pos[p+c];back.nor[k+c]=nor[q+c];}pos[p+c]=H.pos[k+c];nor[q+c]=H.nor[k+c];}}return true;}
// ── 표정 ── st 는 영웅마다 하나. 우선순위: 쓰러짐 > 맞음 > 공격 > 깜빡임 > 고요
const ANGRY_HOLD=.7,HURT_HOLD=.24,BLINK=Object.freeze([.05,.12,.17]),GAP=Object.freeze([2.2,5.5]);
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
function expression(st,o){let t=fin(o&&o.t)?o.t:(fin(st.t)?st.t:0);
 if(!fin(st.t)||t<st.t-.001||t>st.t+30){st.n=st.n||1;st.angry=st.hurt=-1e9;st.blink=t+GAP[0]*.6+rnd(st.n++)*(GAP[1]-GAP[0]);}st.t=t;
 if(o&&o.dead)return FRAME.closed;if(o&&o.hurt)st.hurt=t;if(o&&o.attacking)st.angry=t;
 const busy=t-st.angry<ANGRY_HOLD;if(t-st.hurt<HURT_HOLD)return FRAME.half;
 if(busy){if(st.blink<t+.6)st.blink=t+.6+rnd(st.n++)*1.5;return FRAME.angry;}
 const b=t-st.blink;if(b<0)return FRAME.calm;if(b<BLINK[0])return FRAME.half;if(b<BLINK[1])return FRAME.closed;if(b<BLINK[2])return FRAME.half;
 st.blink=t+GAP[0]+rnd(st.n++)*(GAP[1]-GAP[0]);return FRAME.calm;}
// 탑에서 얼굴을 보일 거리(m): 들어올 때 2.6, 나갈 때 2.9(경계에서 깜빡거리지 않게). 거리를 모르면 가린다.
const CLOSE=Object.freeze([2.6,2.9]);
const TINT=Object.freeze({host:Object.freeze([1,1,1]),tower:Object.freeze([1.32,1.06,.94])});// 탑은 붉은 횃불빛이라 옷에 맞춰 따뜻하게
const closeView=(was,d)=>fin(d)&&d>=0&&d<CLOSE[was?1:0];
// ── 먼 거리 축소 그림 ── 탑 카메라에서 얼굴은 약 12px 라 보통 평균으로 줄이면 눈이 살색에 녹는다 → 눈·입 띠에서는 2×2 가운데 어두운 쪽으로 당겨 줄인다.
const BANDS=Object.freeze([[.17,.34,.14,.86],[.68,.745,.3,.7]]);
function farLevel(src,W,k){const n=Math.max(1,W>>1),h=n/2,a=new Uint8ClampedArray(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=[0,1,W,W+1].map(d=>((y*2)*W+x*2+d)*4),o=(y*n+x)*4,fy=h>=1?((y%h)+.5)/h:0,fx=h>=1?((x%h)+.5)/h:0;
  const w=BANDS.some(b=>fy>=b[0]&&fy<=b[1]&&fx>=b[2]&&fx<=b[3])?.6*k:0,lum=i=>src[i]*.3+src[i+1]*.59+src[i+2]*.11;let d=p[0];for(const i of p)if(lum(i)<lum(d))d=i;
  for(let c=0;c<4;c++){const m=(src[p[0]+c]+src[p[1]+c]+src[p[2]+c]+src[p[3]+c])/4;a[o+c]=Math.round(c<3?m+(src[d+c]-m)*w:m);}}return a;}
// 구워 둔 띠(1023×512: 512·256·…·1px 단계를 가로로 이음, qa/r1550/bake-far.mjs 가 farLevel 로 구움)를 단계별로 자른다. 못 하면 null → 보통 축소.
async function farMips(img,far){if(typeof createImageBitmap!=='function'||img.width!==1024||far.width!==1023||far.height!==512)return null;const o={imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'},q=[createImageBitmap(img,o)];
 for(let n=512,x=0;n>=1;x+=n,n>>=1)q.push(createImageBitmap(far,x,0,n,n,o));return Promise.all(q);}
// ── 자산: 환도 3D 를 처음 볼 때 한 번 ──
let hood=null,tex=null,loading=null;
function load(T){if(loading)return loading;stats.loads++;loading=Promise.all([fetch(HOOD,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status+' '+HOOD);return r.arrayBuffer();}),
  new Promise((ok,no)=>{new T.TextureLoader().load(ATLAS,ok,undefined,()=>no(Error('그림 읽기 실패 '+ATLAS)));}),
  new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=FAR;})]).then(async([b,t,far])=>{const h=parseHood(b);if(!h)throw Error('두건 파일 모양이 다름');t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const mips=far?await farMips(t.image,far).catch(()=>null):null;if(mips){t.image=mips[0];t.mipmaps=mips;t.flipY=false;t.generateMipmaps=false;stats.far=mips.length;t.needsUpdate=true;}hood=h;tex=t;return true;}).catch(e=>{fail(e);return false;/* 못 읽으면 원래 모습 그대로 */});return loading;}
const raw=a=>a.isInterleavedBufferAttribute?{a:a.data.array,s:a.data.stride,o:a.offset,up(){a.data.needsUpdate=true;}}:{a:a.array,s:a.itemSize,o:0,up(){a.needsUpdate=true;}};
function plate(T){const n=hood.plate.length/4,P=new Float32Array(n*3),U=new Float32Array(n*2),A=new Float32Array(n),cl=v=>Math.max(.006,Math.min(.994,v));
 for(let i=0;i<n;i++){const x=hood.plate[i*4],y=hood.plate[i*4+1];P[i*3]=x;P[i*3+1]=y;P[i*3+2]=hood.plate[i*4+2];U[i*2]=cl((x-BOX.x0)/(BOX.x1-BOX.x0));U[i*2+1]=cl((y-BOX.y0)/(BOX.y1-BOX.y0));A[i]=hood.plate[i*4+3];}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('aR1550',new T.BufferAttribute(A,1));g.setIndex(new T.BufferAttribute(new Uint32Array(hood.tri),1));
 const u={value:new T.Vector2(0,.5)},m=new T.MeshBasicMaterial({map:tex,transparent:true,depthTest:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false});
 m.onBeforeCompile=s=>{s.uniforms.r1550Cell=u;s.vertexShader='attribute float aR1550;\nvarying float vR1550;\nuniform vec2 r1550Cell;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=uv*.5+r1550Cell;\nvR1550=aR1550;');
  s.fragmentShader='varying float vR1550;\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=vR1550;\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>'r1550-face-v1';
 // 이름의 'spirit': R1320 은 이 낱말이 든 메시를 무기로 보지 않는다(테두리 껍질·덧빛을 얼굴 판에 씌우지 않게)
 const d=new T.Mesh(g,m);d.name='r1550-face-spirit';d.frustumCulled=false;d.castShadow=d.receiveShadow=false;d.userData.r1055Skip=true;d.userData.r451=true;d.userData.r1550=true;return {mesh:d,mat:m,cell:u};}
// 먹·밝은 껍질은 얼굴 앞면에서 뺀다(콧등·눈두덩마다 고리가 생겨 얼굴을 덮던 R1331 과 같은 원인). 껍질 재질에 한 번만 끼운다.
const maskedMats=new WeakMap();
function maskShell(o,want){const m=o.material;if(!m)return;const have=maskedMats.get(m);if(have){have.value=want?1:0;return;}const uOn={value:want?1:0};maskedMats.set(m,uOn);const old=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=function(s,...r){if(typeof old==='function')old.call(this,s,...r);if(s.vertexShader.includes('r1550Face'))return;s.vertexShader='attribute float r1550Face;\nvarying float vR1550F;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR1550F=r1550Face;');s.uniforms.r1550On=uOn;s.fragmentShader='varying float vR1550F;\nuniform float r1550On;\n'+s.fragmentShader.replace('void main() {','void main() {\nif(vR1550F*r1550On>.5)discard;');};
 m.customProgramCacheKey=function(){return (typeof key==='function'?key.call(this):'')+'|r1550-face-mask';};m.needsUpdate=true;stats.masked++;}
// 모델(몸 메시)마다 상태 하나
const states=new WeakMap(),backs=new WeakMap();// backs: 형상마다 원래 두건 값(걷기 전에 한 번 담음)
function find(root){let body=null,head=null;root.traverse(o=>{if(!head&&o.isBone&&o.name==='Head_Hood')head=o;if(!body&&o.isSkinnedMesh&&!o.material?.userData?.r1305Ink)body=o;});return body&&head?{body,head}:null;}
function dress(T,root){const f=find(root);if(!f)return null;let s=states.get(f.body);if(s)return s;const g=f.body.geometry,P=g.attributes.position,Q=g.attributes.normal;s={...f,root,bad:false,on:false,exp:{},plate:null,frame:-1,camD:NaN,shellMats:[],seenHp:null,hurtAt:-1e9};states.set(f.body,s);
 if(!P||!Q||P.count!==hood.vertices||!(raw(P).a instanceof Uint16Array)||!(raw(Q).a instanceof Int8Array)){s.bad=true;stats.mismatch++;return s;}
 const mask=new Float32Array(P.count);for(const i of hood.face)mask[i]=1;g.setAttribute('r1550Face',new T.BufferAttribute(mask,1));
 s.back=backs.get(g);if(!s.back){const p=raw(P),q=raw(Q);s.back={pos:new Uint16Array(hood.count*3),nor:new Int8Array(hood.count*3)};for(let i=0;i<hood.count;i++)for(let c=0;c<3;c++){s.back.pos[i*3+c]=p.a[hood.index[i]*p.s+p.o+c];s.back.nor[i*3+c]=q.a[hood.index[i]*q.s+q.o+c];}backs.set(g,s.back);}s.plate=plate(T);s.plate.mesh.layers.mask=f.body.layers.mask;g.addEventListener('dispose',()=>{s.plate.mesh.geometry.dispose();s.plate.mat.dispose();});stats.dressed++;return s;}
function lift(s,want){if(s.bad||s.on===want)return;const g=s.body.geometry,p=raw(g.attributes.position),q=raw(g.attributes.normal),N=g.attributes.position.count;
 if(want)applyHood(hood,p.a,q.a,N,p.s,q.s,p.o,q.o);else{applyHood({...hood,pos:s.back.pos,nor:s.back.nor},p.a,q.a,N,p.s,q.s,p.o,q.o);stats.restored++;}p.up();q.up();s.on=want;if(want)s.head.add(s.plate.mesh);else s.head.remove(s.plate.mesh);/* 가릴 때는 판을 떼어 모델을 원래와 똑같이 둔다 */for(const o of s.shellMats)maskShell(o,want);}
function face(s,o,tint,show=true){if(s.bad)return;const want=on&&show;lift(s,want);if(!want)return;const f=expression(s.exp,o);if(f!==s.frame){s.frame=f;s.plate.cell.value.set(f%2*.5,f<2?.5:0);}
 const m=s.plate.mat,b=Array.isArray(s.body.material)?s.body.material[0]:s.body.material;m.opacity=b?Math.max(0,Math.min(1,b.opacity)):1;m.color.setRGB(tint[0],tint[1],tint[2]);if(!m.transparent){m.transparent=true;m.needsUpdate=true;}m.depthWrite=false;
 if(s.shells!==s.root.children.length||stats.frames%30===0){s.shells=s.root.children.length;s.shellMats.length=0;s.body.parent.traverse(x=>{if(x.isSkinnedMesh&&x!==s.body&&x.geometry===s.body.geometry&&x.material?.userData?.r1305Ink){s.shellMats.push(x);maskShell(x,want);}});}}
// ── 본편·무한생존 ──
const host=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r&&r.scene&&r.T?r:null;};
let lastS=null;
function hostStep(){const r=host();if(!r)return;let g=null;for(const o of r.scene.children)if(o.visible&&heroOf(o.name)){g=o;break;}if(!g)return;if(!hood||!tex){if(on)load(r.T);return;}
 const s=dress(r.T,g);if(!s)return;lastS=s;stats.frames++;const P=G(()=>player,null)||{},t=G(()=>time,performance.now()/1000),hp=+P.hp;const hurt=fin(hp)&&fin(s.seenHp)&&hp<s.seenHp-1e-6;s.seenHp=hp;
 face(s,{t,attacking:P.attackAnim>0||P.skillAnim>0||P.ultimateAnim>0,hurt,dead:P.dead===true||hp<=0},TINT.host);}
// ── 탑 완전 3D ──
const HURT=/^hurt$/,CALM=/^(dodge|backstep|roll)$/;let tower=null,moSeen=null;
function towerStep(a,st,now){if(!tower||tower.a!==a)return;if(!hood||!tex){if(on)load(tower.T);return;}const s=tower.s||(tower.s=dress(tower.T,a.inner||a.obj));if(!s)return;if(!s.eye)watch(tower.T,s);lastS=s;stats.frames++;
 const e=tower.ev;tower.ev=null;face(s,{t:now,attacking:tower.atk||e==='atk',hurt:e==='hurt',dead:!!(st&&st.dead)},TINT.tower,closeView(s.on,s.camD));}
// 그릴 때 받는 카메라로 머리까지 거리를 잰다(탑 파일을 고치지 않음, 한 프레임 늦음)
function watch(T,s){s.eye=new T.Vector3();const h=new T.Vector3(),old=s.body.onBeforeRender;s.body.onBeforeRender=function(r,sc,cam,...x){if(cam&&cam.isPerspectiveCamera)s.camD=s.eye.setFromMatrixPosition(cam.matrixWorld).distanceTo(h.setFromMatrixPosition(s.head.matrixWorld));return old.call(this,r,sc,cam,...x);};}
function wrapMO(){const M=window.__STORYWORLD_TOWER_MOTION_R1503__;if(!M||M===moSeen||M.__r1550)return;
 const W=Object.freeze({...M,__r1550:true,
  prep(T,a,role,opt){const r=M.prep(T,a,role,opt);try{if(role==='hero'&&a){tower={a,T,s:null,atk:false,ev:null};if(on)load(T);}}catch(e){fail(e);}return r;},
  ev(a,name,o){if(tower&&a===tower.a){if(HURT.test(name))tower.ev='hurt';else if(!CALM.test(name))tower.ev='atk';}return M.ev(a,name,o);},
  post(a,dt,o){if(tower&&a===tower.a)tower.atk=!!(o&&o.attacking);return M.post(a,dt,o);},
  place(a,s,now){const r=M.place(a,s,now);try{towerStep(a,s,now);}catch(e){fail(e);}return r;}});
 window.__STORYWORLD_TOWER_MOTION_R1503__=W;moSeen=W;}
(function loop(){try{wrapMO();hostStep();}catch(e){fail(e);}requestAnimationFrame(loop);})();
// 실제 꼭짓점을 읽어 두건 상태를 답한다(검사용)
function hoodState(s){if(s.bad||!hood)return null;const p=raw(s.body.geometry.attributes.position);let a=0,b=0;for(let i=0;i<hood.count;i+=37){const k=hood.index[i]*p.s+p.o;for(let c=0;c<3;c++){if(p.a[k+c]===hood.pos[i*3+c])a++;if(p.a[k+c]===s.back.pos[i*3+c])b++;}}const n=Math.ceil(hood.count/37)*3;return a===n?'lifted':b===n?'original':'mixed';}
function set(v){on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;}
window.__STORYWORLD_HERO_FACE_R1550__=Object.freeze({revision:REV,on:()=>on,set,landmarks:LAND,assets:Object.freeze([HOOD,ATLAS,FAR]),pure:Object.freeze({parseHood,applyHood,expression,FRAME,heroOf,farLevel,closeView}),
 inspect:()=>({revision:REV,on,ready:!!(hood&&tex),active:lastS?{on:lastS.on,hood:hoodState(lastS),camD:fin(lastS.camD)?+lastS.camD.toFixed(2):null,bad:lastS.bad,plate:!!(lastS.plate&&lastS.plate.mesh.parent),frame:lastS.frame,where:tower&&tower.s===lastS?'tower':'host'}:null,...stats,lastError})});
})();
