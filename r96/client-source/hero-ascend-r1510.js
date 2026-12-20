// R1510 – 성유물 조합 단계에 따라 3D 영웅 외관이 조금씩 강해진다(무한생존 본진·무한의 탑 쿼터뷰·완전 3D 탑).
// 사용자 12-20: "아이템들 조합해서 어느정도 단계올라가면 영웅의 외관이 조금변하게 코드나 프레임애니메이션 등으로 간지나는 오라나 여러 효과들이 조금씩 나타나게".
// 기준 단계 = R1482 성유물(1단계 조각 → 2단계 조합 → 신화 조합, 히든 각성) 점수: 2단계 1점 · 신화 3점 · 각성 2점, 1단계 조각은 0점(조합해야 바뀐다).
//   외관 단계 = 점수 1·2·3·5·7 이상 → 1~5단계. 효과는 앞 단계 위에 쌓인다.
//   1 고유색 몸 빛(재질 emissive 값만, 셰이더 다시 만들지 않음) · 2 + 발밑 프레임 오라(r100 sig-aura 12칸) · 3 + 솟는 빛가루(코드 셰이더 점)
//   4 + 등 뒤 소용돌이 문양(r100 sig-gather 12칸) · 5 + 머리 위 후광(코드 셰이더 고리, 날개 없음 R1051).
// 규칙: 몸 위에 겹치는 것은 알파 ≤ .3(R1369·R1475), 새 메시는 수묵 R1055·국지광 R451 에서 뺀다, 새 WebGL 없음(같은 three 장면에 붙임),
//   그림 시트는 처음 단계 2가 될 때만 읽는다(렉 없음), 빛가루는 저사양이면 절반 이하. 영웅 고유색은 R1302 SPIRIT_COLOUR 와 같다.
// 성유물이 없으면(함께 하기·스토리·끔) 아무것도 하지 않는다. 끄기: localStorage 'storyworld.r1510.ascend' = {"on":false}
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_ASCEND_R1510__)return;
const REV='R1510-ascend-1',KEY='storyworld.r1510.ascend';
const G=(f,d)=>{try{const v=f();return v===undefined||v===null?d:v;}catch(_){return d;}};
const stats={frames:0,stage:0,hostDecor:0,towerDecor:0,tinted:0,restored:0,sheets:0,errors:0,moWrap:0};let lastError='';
const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,200);};

// ── 순수 값 ──
const WEIGHT=Object.freeze({1:0,2:1,3:3}),AWAKE=2,STAGE_AT=Object.freeze([1,2,3,5,7]);
function score(ids,awake,BY){let s=0;for(const id of ids||[]){const r=BY&&id!=null?BY[id]:null;if(r)s+=WEIGHT[r.tier]||0;}return s+(awake?AWAKE:0);}
function stageOf(sc){if(!(sc>0))return 0;let k=0;for(const t of STAGE_AT)if(sc>=t)k++;return k;}
const TINT=Object.freeze([0,.1,.14,.18,.22,.26]);
const MOTES=Object.freeze([0,0,0,18,28,40]),MOTES_LOW=Object.freeze([0,0,0,8,12,16]);
const AURA_SCALE=Object.freeze([0,0,1,1.3,1.6,1.9]),MOTE_SIZE=Object.freeze([0,0,0,26,32,40]),HALO_D=.42;/* R1510b 심사: 알파는 그대로, 크기·범위로 단계를 벌린다 */
// 단계가 오르는 순간 .6초 번쩍(r100 sig-hit 12칸): 첫 .1초 ≤ .6, 그 뒤 ≤ .25 에서 0 으로(R1369 적중 규칙과 같음)
const FLASH=Object.freeze({dur:.6,head:.1,a0:.6,a1:.25});
function flashAlpha(t){if(!(t>=0)||t>=FLASH.dur)return 0;return t<FLASH.head?FLASH.a0:FLASH.a1*(1-(t-FLASH.head)/(FLASH.dur-FLASH.head));}
const flashOn=(from,to)=>(+to||0)>(+from||0);
const ALPHA=Object.freeze({aura:.28,motes:.28,sigil:.26,halo:.3});/* 모두 몸 위 겹침 상한 .3 안(문양은 몸 뒤 배경이라 .35 상한보다도 낮음) */
function layers(s,low){s=Math.max(0,Math.min(5,(+s|0)||0));
 return {stage:s,tint:TINT[s],aura:s>=2,motes:(low?MOTES_LOW:MOTES)[s],sigil:s>=4,halo:s>=5,auraScale:AURA_SCALE[s],moteSize:MOTE_SIZE[s],
  alpha:{aura:s>=2?ALPHA.aura:0,motes:s>=3?ALPHA.motes:0,sigil:s>=4?ALPHA.sigil:0,halo:s>=5?ALPHA.halo:0}};}
const C=(main,edge,sheet)=>Object.freeze({main,edge,sheet});
const COLOUR=Object.freeze({hwando:C(0xffc648,0xd6deea,'gold'),seoha:C(0x78ceff,0xe2e8f2,'cyan'),neon:C(0x3ee6c1,0xe2e8f2,'teal'),
 lauren:C(0xa462ff,0xe2e8f2,'violet'),michaela:C(0xb21a3e,0xe2e8f2,'magenta'),slayer:C(0xde1634,0xe2e8f2,'red'),hunter:C(0xff6028,0xe2e8f2,'orange'),
 gunner:C(0x467cff,0xe2e8f2,'blue'),persona:C(0xcc3428,0xffb08c,'red'),ego:C(0xc8323f,0xf2c3c8,'red')});
const colourOf=id=>COLOUR[id]||COLOUR.hwando;
const sheetOf=id=>'assets/r100/sig-aura-'+colourOf(id).sheet+'.webp';
const sigilOf=id=>'assets/r100/sig-gather-'+colourOf(id).sheet+'.webp';
const SIGIL=sigilOf('hwando');
const flashSheetOf=id=>'assets/r100/sig-hit-'+colourOf(id).sheet+'.webp';
const SHEET=Object.freeze({aura:{n:12,fps:12},sigil:{n:12,fps:10},flash:{n:12,fps:20}});

// ── 켜기·단계 ──
function enabled(){return G(()=>JSON.parse(localStorage.getItem(KEY)||'{}')?.on!==false,true);}
let qaStage=null,stageNow=0,stageAt=-1;
function readStage(){if(qaStage!=null)return qaStage;if(!enabled())return 0;const A=window.__STORYWORLD_SURVIVAL_RELIC_R1482__;if(!A)return 0;
 const st=G(()=>A.state(),null);if(!st)return 0;return stageOf(score(st.ids,st.awake,G(()=>A.pure.BY,null)));}
function stage(now){if(qaStage!=null)return qaStage;if(!(now-stageAt<.5)){stageAt=now;stageNow=readStage();}return stageNow;}/* 성유물 상태는 0.5초마다만 읽는다 */
const lowFx=()=>G(()=>!!settings.lowFx,false);
const clock=()=>(typeof performance!=='undefined'&&performance.now?performance.now():Date.now())/1000;
function heroKey(){try{const p=player,h=p&&p.hero;if(!h)return null;if(h==='lauren'&&p.personaHeroR1113===true)return 'persona';
 if(h==='hwando'&&p.egoSovereignR1046===true&&window.__STORYWORLD_EGO_SOVEREIGN_R1046__?.formActive?.()!==false)return 'ego';return h;}catch(_){return null;}}

// ── 3D 장식 묶음(장면마다 하나) ──
const mark=o=>{if(!o.userData)o.userData={};o.userData.r1055Skip=true;o.userData.r451=true;o.userData.r1510=true;o.frustumCulled=false;};
const texCache=new Map();
function sheetTex(T,path,n){const k=path;let t=texCache.get(k);if(t)return t;t=new T.TextureLoader().load(path,()=>{stats.sheets++;},undefined,fail);
 if('colorSpace' in t&&T.SRGBColorSpace)t.colorSpace=T.SRGBColorSpace;t.repeat.set(1/n,1);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;texCache.set(k,t);return t;}
const MOTE_VS='attribute float seed;uniform float uTime;uniform float uH;uniform float uSize;varying float vA;varying float vK;'+
 'void main(){float s=seed;float ph=fract(uTime*(.18+.12*fract(s*7.3))+s);float a=s*43.7+uTime*(.6+fract(s*3.1));float r=.18+.32*fract(s*13.1);'+
 'vec3 p=vec3(cos(a)*r,ph*uH,sin(a)*r);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;'+
 'vA=smoothstep(0.,.15,ph)*(1.-smoothstep(.7,1.,ph));vK=fract(s*5.7);gl_PointSize=uSize*(.6+.8*fract(s*9.1))/max(.1,-mv.z);}';
const MOTE_FS='uniform vec3 uMain;uniform vec3 uEdge;uniform float uAlpha;varying float vA;varying float vK;'+
 'void main(){vec2 d=gl_PointCoord-.5;float q=1.-smoothstep(.1,.5,length(d));if(q<=.01)discard;gl_FragColor=vec4(mix(uMain,uEdge,vK*.6),q*vA*uAlpha);}';
const HALO_VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const HALO_FS='uniform vec3 uMain;uniform vec3 uEdge;uniform float uAlpha;uniform float uTime;varying vec2 vUv;'+
 'void main(){vec2 d=vUv-.5;float r=length(d)*2.;float ring=exp(-pow((r-.78)/.09,2.));float glow=exp(-pow((r-.78)/.2,2.))*.35;'+
 'float a=atan(d.y,d.x);float shimmer=.75+.25*sin(a*6.+uTime*2.4);float v=(ring+glow)*shimmer;if(v<.01)discard;gl_FragColor=vec4(mix(uMain,uEdge,ring*.7),v*uAlpha);}';
function makeDecor(T,heroId,maskFrom){const g=new T.Group();g.name='r1510-ascend';mark(g);const col=colourOf(heroId),cm=new T.Color(col.main),ce=new T.Color(col.edge);
 const D={T,g,heroId,aura:null,sigil:null,motes:null,moteN:-1,halo:null,flash:null,flashAt:-1,lastStage:-1,cm,ce,mask:maskFrom};
 if(maskFrom!=null)g.layers.mask=maskFrom;return D;}
function ensureAura(D){if(D.aura)return D.aura;const T=D.T,t=sheetTex(T,sheetOf(D.heroId),SHEET.aura.n).clone();t.needsUpdate=true;t.repeat.set(1/SHEET.aura.n,1);
 /* 발밑 고리는 시트 아래쪽에 그려져 있어 세운 판의 아래 절반이 바닥 밑으로 들어간다 → 깊이 검사 없이(알파 ≤.3 이라 몸 위에 겹쳐도 규칙 안) */
 const m=new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:false,opacity:0,toneMapped:false,fog:false});const s=new T.Sprite(m);s.center.set(.5,.32);s.name='r1510-aura';s.renderOrder=2;mark(s);syncLayers(D,s);D.g.add(s);D.aura=s;return s;}
function ensureSigil(D){if(D.sigil)return D.sigil;const T=D.T,t=sheetTex(T,sigilOf(D.heroId),SHEET.sigil.n).clone();t.needsUpdate=true;t.repeat.set(1/SHEET.sigil.n,1);
 const m=new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:0,toneMapped:false,fog:false});const s=new T.Sprite(m);s.name='r1510-sigil';s.renderOrder=1;mark(s);syncLayers(D,s);D.g.add(s);D.sigil=s;return s;}
function ensureMotes(D,n){if(D.motes&&D.moteN===n)return D.motes;const T=D.T;if(D.motes){D.g.remove(D.motes);D.motes.geometry.dispose();D.motes.material.dispose();D.motes=null;}if(!(n>0))return null;
 const geo=new T.BufferGeometry(),pos=new Float32Array(n*3),seed=new Float32Array(n);for(let i=0;i<n;i++)seed[i]=(i+.5)/n+((i*7919)%97)/970;
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('seed',new T.BufferAttribute(seed,1));
 const mat=new T.ShaderMaterial({vertexShader:MOTE_VS,fragmentShader:MOTE_FS,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{uTime:{value:0},uH:{value:2},uSize:{value:40},uMain:{value:D.cm},uEdge:{value:D.ce},uAlpha:{value:0}}});
 const p=new T.Points(geo,mat);p.name='r1510-motes';p.renderOrder=3;mark(p);syncLayers(D,p);D.g.add(p);D.motes=p;D.moteN=n;return p;}
function ensureHalo(D){if(D.halo)return D.halo;const T=D.T;const mat=new T.ShaderMaterial({vertexShader:HALO_VS,fragmentShader:HALO_FS,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  uniforms:{uTime:{value:0},uMain:{value:D.cm},uEdge:{value:D.ce},uAlpha:{value:0}}});
 const m=new T.Mesh(new T.PlaneGeometry(1,1),mat);m.rotation.x=-Math.PI/2;m.name='r1510-halo';m.renderOrder=3;mark(m);syncLayers(D,m);D.g.add(m);D.halo=m;return m;}
function ensureFlash(D){if(D.flash)return D.flash;const T=D.T,t=sheetTex(T,flashSheetOf(D.heroId),SHEET.flash.n).clone();t.needsUpdate=true;t.repeat.set(1/SHEET.flash.n,1);
 const m=new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:false,opacity:0,toneMapped:false,fog:false});const s=new T.Sprite(m);s.name='r1510-flash';s.renderOrder=4;s.visible=false;mark(s);syncLayers(D,s);D.g.add(s);D.flash=s;return s;}
function syncLayers(D,o){if(D.mask!=null&&o.layers)o.layers.mask=D.mask;}
function frame(spr,n,fps,t,off){const k=Math.floor((t*fps+(off||0))%n);spr.material.map.offset.x=k/n;}
function disposeDecor(D){if(!D)return;try{D.g.removeFromParent();D.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}});}catch(e){fail(e);}}
// 장식 갱신: pos 발밑, h 키(m), toCam 카메라 쪽 수평 방향(문양을 등 뒤에)
function updateDecor(D,L,pos,h,toCam,t,visible){const g=D.g;
 if(D.lastStage>=0&&flashOn(D.lastStage,L.stage)){D.flashAt=t;stats.flashes=(stats.flashes||0)+1;ensureFlash(D);}D.lastStage=L.stage;
 g.visible=!!visible&&L.stage>0;if(!g.visible)return;g.position.set(pos.x,pos.y,pos.z);
 if(D.flash){const ft=t-D.flashAt,a=flashAlpha(ft);D.flash.visible=a>0;if(a>0){const w=h*1.7;D.flash.scale.set(w,w,1);D.flash.position.set(0,h*.55,0);D.flash.material.opacity=a;D.flash.material.map.offset.x=Math.min(SHEET.flash.n-1,Math.floor(ft*SHEET.flash.fps))/SHEET.flash.n;}}
 if(L.aura){const s=ensureAura(D);s.visible=true;const w=h*1.45*L.auraScale;s.scale.set(w,w,1);s.position.set(0,0,0);s.material.opacity=L.alpha.aura*(.85+.15*Math.sin(t*2.2));frame(s,SHEET.aura.n,SHEET.aura.fps,t);}else if(D.aura)D.aura.visible=false;
 if(L.sigil){const s=ensureSigil(D);s.visible=true;const w=h*1.15;s.scale.set(w,w,1);s.position.set(-toCam.x*h*.25,h*.55,-toCam.z*h*.25);s.material.rotation=t*.35;s.material.opacity=L.alpha.sigil;frame(s,SHEET.sigil.n,SHEET.sigil.fps,t,5);}else if(D.sigil)D.sigil.visible=false;
 const m=ensureMotes(D,L.motes);if(m){m.visible=true;const u=m.material.uniforms;u.uTime.value=t;u.uH.value=h*1.15;u.uSize.value=Math.max(8,h*(L.moteSize||26));u.uAlpha.value=L.alpha.motes;}
 if(L.halo){const q=ensureHalo(D);q.visible=true;q.scale.set(h*HALO_D/.78,h*HALO_D/.78,1);/* 고리 반지름 .78(판 기준) → 지름 = 키×HALO_D */q.position.set(0,h*1.06+.04*Math.sin(t*1.6)*h,0);const u=q.material.uniforms;u.uTime.value=t;u.uAlpha.value=L.alpha.halo;}else if(D.halo)D.halo.visible=false;}

// ── 몸 빛: 재질 emissive 값만(원래 값 기억, 끌 때 되돌림) ──
// R1510c(Gemini 161번 보고): 본진·탑 재질을 한 묶음으로 기억해 본진 쪽 되돌리기가 탑 영웅 빛까지 매 프레임 지웠다 → 둘로 나눔
const orig=new WeakMap(),hostMats=new Set(),towerMats=new Set();
function tint(root,col,k,t,bag){if(!root)return;
 root.traverse(o=>{if(!o.isMesh||o.userData?.r1510||o.userData?.heldSpiritReplacement)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||!m.emissive||typeof m.emissive.setHex!=='function')continue;
  if(!orig.has(m)){orig.set(m,{hex:m.emissive.getHex(),i:m.emissiveIntensity});stats.tinted++;}bag.add(m);
  const o0=orig.get(m);if(k>0){m.emissive.setHex(col);m.emissiveIntensity=Math.max(o0.hex?o0.i:0,0)+k*(.85+.15*Math.sin(t*2.4));}else{m.emissive.setHex(o0.hex);m.emissiveIntensity=o0.i;}}});}
function restore(bag){if(!bag){restore(hostMats);restore(towerMats);return;}for(const m of bag){const o=orig.get(m);if(o){try{m.emissive.setHex(o.hex);m.emissiveIntensity=o.i;}catch(_){}}orig.delete(m);stats.restored++;}bag.clear();}
function towerOff(){if(towerMats.size)restore(towerMats);if(tower.D){disposeDecor(tower.D);tower.D=null;}tower.a=null;}

// ── 본진·쿼터뷰: R1302 공유 영웅 묶음 따라가기 ──
const host=()=>{const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);return r&&r.scene&&r.T?r:null;};
let hostPrev=0,towerPrev=0;/* 장면·영웅이 바뀌어 장식을 새로 만들어도 '단계가 올랐는지'는 이어서 본다 */
let hostD=null,heroGroup=null,heroSeekAt=-1,lastHero=null,lastTintK=-1;
function findHeroGroup(r,now){if(heroGroup&&heroGroup.parent===r.scene&&heroGroup.visible)return heroGroup;if(now-heroSeekAt<1&&heroGroup===null)return null;heroSeekAt=now;heroGroup=null;
 for(const o of r.scene.children){if(o&&typeof o.name==='string'&&/^r1305-[a-z]+-3d-shared$/.test(o.name)&&o.visible){heroGroup=o;break;}}return heroGroup;}
function hostStep(){const r=host();if(!r)return;const now=clock(),t=G(()=>time,now),s=stage(now);stats.stage=s;
 const inTwr=towerActive();
 /* 탑을 나오면 탑 장식·빛을 치우고 본진 영웅을 바로 다시 찾는다(1초 기다림 없음) */
 if(!inTwr&&(tower.D||towerMats.size)){towerOff();heroSeekAt=-1;heroGroup=null;}
 const hg=inTwr?null:findHeroGroup(r,now),id=heroKey()||'hwando';
 const prev=hostPrev;if(!inTwr)hostPrev=s;
 if(!hg||inTwr||s<=0){if(hostD){hostD.g.visible=false;if(!inTwr)hostD.lastStage=s;}if(hostMats.size)restore(hostMats);lastTintK=0;return;}
 if(lastHero!==id){restore(hostMats);if(hostD){disposeDecor(hostD);hostD=null;}lastHero=id;}
 if(!hostD||hostD.g.parent!==r.scene){if(hostD)disposeDecor(hostD);hostD=makeDecor(r.T,id,hg.layers.mask);hostD.lastStage=prev;r.scene.add(hostD.g);stats.hostDecor++;}
 const L=layers(s,lowFx()),h=1.75*1.06*(hg.scale.y||1),cam=r.camera,p=hg.position;
 let dx=0,dz=1;if(cam&&cam.position){dx=cam.position.x-p.x;dz=cam.position.z-p.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;}
 updateDecor(hostD,L,p,h,{x:dx,z:dz},t,true);tint(hg,colourOf(id).main,L.tint,t,hostMats);lastTintK=L.tint;}

// ── 완전 3D 탑: R1503 모션 고리(prep·place)를 감싸 영웅 actor 를 따라감(탑 파일은 그대로) ──
let tower={a:null,T:null,h:1.75,D:null};
function towerActive(){return G(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,false)===true;}
function towerPlace(a){try{if(!a||a!==tower.a||!a.obj)return;const now=clock(),s=stage(now),T=tower.T,sc=a.obj.parent;if(!sc)return;
  const id=heroKey()||'hwando';if(!tower.D||tower.D.g.parent!==sc||tower.D.heroId!==id){if(tower.D)disposeDecor(tower.D);tower.D=makeDecor(T,id,null);tower.D.lastStage=towerPrev;sc.add(tower.D.g);stats.towerDecor++;}towerPrev=s;
  /* 탑 카메라는 영웅 뒤를 따르므로 문양은 영웅 몸의 등 쪽(앞 = 모델 +Z 를 rotation.y 로 돌린 쪽)에 둔다 */
  const L=layers(s,lowFx()),ry=a.obj.rotation&&a.obj.rotation.y||0,fx=Math.sin(ry),fz=Math.cos(ry);
  const p=a.obj.position;updateDecor(tower.D,L,p,tower.h,{x:fx,z:fz},now,s>0&&a.obj.visible!==false);tint(a.obj,colourOf(id).main,L.tint,now,towerMats);}catch(e){fail(e);}}
let moSeen=null;
function wrapMO(){const M=window.__STORYWORLD_TOWER_MOTION_R1503__;if(!M||M===moSeen||M.__r1510)return;
 const W=Object.freeze({...M,__r1510:true,
  prep(T,a,role,opt){const r=M.prep(T,a,role,opt);try{if(role==='hero'&&a){tower={a,T,h:+(opt&&opt.h)||1.75,D:tower.a===a?tower.D:(tower.D&&disposeDecor(tower.D),null)};}}catch(e){fail(e);}return r;},
  place(a,s,now){const r=M.place(a,s,now);if(a&&a===tower.a)towerPlace(a);return r;}});
 try{window.__STORYWORLD_TOWER_MOTION_R1503__=W;if(window.__STORYWORLD_TOWER_MOTION_R1503__===W){moSeen=W;stats.moWrap++;}}catch(e){fail(e);}}

// ── 매 프레임 ──
(function loop(){try{stats.frames++;wrapMO();hostStep();}catch(e){fail(e);}G(()=>requestAnimationFrame(loop),0);})();

window.__STORYWORLD_HERO_ASCEND_R1510__=Object.freeze({revision:REV,enabled,stage:()=>stage(clock()),
 set:v=>{try{localStorage.setItem(KEY,JSON.stringify({on:!!v}));}catch(_){}stageAt=-1;if(!v){restore();if(hostD)hostD.g.visible=false;if(tower.D)tower.D.g.visible=false;}return !!v;},
 qaStage:v=>{qaStage=v==null?null:Math.max(0,Math.min(5,+v|0));stageAt=-1;return qaStage;},
 inspect:()=>({revision:REV,stats:{...stats},lastError,stage:stageNow,qa:qaStage,host:hostD?{visible:hostD.g.visible,hero:hostD.heroId,kids:hostD.g.children.filter(o=>o.visible).map(o=>o.name)}:null,
  tower:tower.D?{visible:tower.D.g.visible,kids:tower.D.g.children.filter(o=>o.visible).map(o=>o.name)}:null,tinted:hostMats.size+towerMats.size,newWebGL:false}),
 pure:Object.freeze({AURA_SCALE,MOTE_SIZE,HALO_D,FLASH,flashAlpha,flashOn,flashSheetOf,WEIGHT,AWAKE,STAGE_AT,TINT,MOTES,MOTES_LOW,ALPHA,COLOUR,SHEET,SIGIL,score,stageOf,layers,colourOf,sheetOf,sigilOf})});
})();
