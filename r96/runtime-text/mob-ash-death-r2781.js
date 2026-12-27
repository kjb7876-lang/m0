// R2781 3D 몹의 죽음: 간판처럼 통째로 넘어가지 않고, 무너지며 재와 먹 연기로 흩어진다
//  (사용자 2026-12-26 "죽을때 몹들이 그냥 간판처럼 쓰러지던데 이것도 15세이용가 맞게 연출 잘해주고")
//  원인: 부조 인형은 쓰러짐 동작이 판 전체를 눕히는 것이라 그대로 간판이었고, R462 의 재와 연기는 옅고 짧아 3D 몸 뒤에서 거의 보이지 않았다.
//  몹마다 고치지 않고 3D 몹 덧씌우기 열둘(R1312~R1410)이 함께 부르는 flinch(R2380)·apply(R1484)를 R2550 바깥에서 감싼다.
//  ① 무너짐(fold, 부조 인형만): 선 자세에서 무릎이 꺾이고 윗몸이 맞은 반대쪽으로 휘어 내려앉는다. 등줄기의 길이는 그대로다(R109 늘이기·찌그러뜨리기 없음).
//     뼈대 몹은 제 쓰러짐 동작을 그대로 쓴다.
//  ② 흩어짐: 몸이 재 빛으로 식으며 위에서부터 잘게 삭아 없어진다. 조각으로 잘리거나 피가 나지 않는다(15세, R1054).
//     셰이더는 살아 있을 때부터 같은 것을 쓰므로(값만 0) 죽는 순간 새로 굽지 않는다. 죽는 몹만 재질을 복사해 제 값을 갖고, 몹이 사라지면 놓아 준다.
//  ③ 재 조각: 삭는 몸의 겉에서 날아오른다. 몹이 몇이든 점 묶음 하나를 한 번에 그린다(R976 재 조각 시트).
//  ④ 먹 연기: R108 연기 시트. 이 파일이 맡은 몹은 R462 가 제 연기를 그리지 않는다(owns).
//  갈래(FAMILY): 재(사람·짐승·악마) · 먹(글·기억·종이·점액) · 안개(망령·잔영) · 불똥(기계). 이름으로 고르고 모르면 재.
//  하지 않는 것: 보스·페르소나·탑·2D 몹. 판정·보상·AI 는 읽지도 않는다. 끄기: localStorage storyworld.r2781.ashDeath='off'. 검사 qa/r2781.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_ASH_DEATH_R2781__)return;
const PACE='__STORYWORLD_WALK_PACE_R2380__',LIFE='__STORYWORLD_BOSS_LIFE_R1484__',KEY='storyworld.r2781.ashDeath';
const C=Object.freeze({CARD:.36,BONE:.36,SPAN:1.08,LAST:1.6, // 삭기 시작(부조 인형 초, 뼈대 몹은 쓰러짐 동작의 비율), 걸리는 시간, 늦어도 끝나는 때
 POOL:1024,FLAKES:48,LOW:15,CROWD:14, // 재 조각: 묶음 크기, 몹 하나, 낮은 사양, 함께 죽는 몹이 많을 때
 SMOKE:.54,SMOKE_T:1.15,FX_LIFE:1.75}); // 연기: 가장 짙을 때, 한 덩이의 길이, 죽음 효과가 이어지는 시간
const FAMILY=Object.freeze({
 ash:Object.freeze({edge:[1,.64,.27],glow:.8,char:[.07,.078,.086],ember:.25,smoke:'brightness(0.13) saturate(0)'}),
 ink:Object.freeze({edge:[.02,.02,.03],glow:.9,char:[.03,.03,.04],ember:0,smoke:'brightness(0.05) saturate(0)'}),
 mist:Object.freeze({edge:[.66,.78,.84],glow:.8,char:[.27,.32,.35],ember:0,smoke:'brightness(0.55) saturate(0.4)'}),
 spark:Object.freeze({edge:[.5,.82,1],glow:.62,char:[.06,.065,.075],ember:.25,smoke:'brightness(0.1) saturate(0)'})});
const NAMES=[['spark',/기계|로봇|드론|사이보그|보행기|CCTV|전극|칩|파수탑|연산|수문장|태엽|시냅스|신호|집행체|교정관|봉인구|생체/],['mist',/망령|잔영|안개|소복|유리|눈보라|그림자|공허|유령/],['ink',/종이|글씨|문장|기록|이름들|표기|사진|잔향|점액|소화액|문신|기억|형상|교정 표시|발자국|시선/]];
const familyOf=name=>{const s=String(name||'');for(const [k,re] of NAMES)if(re.test(s))return k;return 'ash';};
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>v<a?a:v>b?b:v,ramp=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=u=>u*u*(3-2*u),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const low=()=>G(()=>!!settings.lowFx,false),tower=()=>G(()=>room.towerR1431===true,false),host=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r?.scene&&r?.T?r:null;};
const stats={deaths:0,flakes:0,clones:0,freed:0,smoke:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};

/** 무너짐: 선 부조 인형의 한 점(x,y)이 죽은 지 t초에 가는 자리. h 키, lift 떠 있던 높이, side 무너지는 쪽(+1 오른쪽).
 *  등줄기를 따라 마디마다 앞뒤(th)·옆(ph)으로 꺾은 각을 더해 가므로 길이가 변하지 않는다. */
function fold(style,x,y,h,lift,t,side){if(!fin(x))x=0;if(!fin(y))y=0;if(!fin(t)||t<=0)return [x,y,0];
 const D=Math.PI/180,k=Math.pow(ramp(t,.05,.34),1.7)-.05*Math.sin(Math.PI*ramp(t,.34,.5)),p=smooth(ramp(t,.1,.62)),q=smooth(ramp(t,.6,1.5)),knee=style==='human'?.25:style==='beast'?.2:0;
 const bend=u=>{ // 마디 u(0 발, 1 머리)의 [앞뒤, 옆] 각
  if(style==='wisp')return [-(8+16*u)*p*D,(6+30*u*u)*p*D];
  if(style==='thing')return [-6*p*D,(15*p+7*q)*D];
  const v=ramp(u,knee*2,1);if(u<knee)return [66*k*D,3*k*D];if(u<knee*2)return [-74*k*D,3*k*D];
  return style==='beast'?[-12*p*D,(12+34*v)*p*D]:[-(16+14*v)*p*D,((16+76*v)*p+20*q*v)*D];};
 let X=0,Y=0,Z=0;const s=clamp(y,0,h*1.2),d=h/24;for(let a=0;a<s;a+=d){const w=Math.min(d,s-a),[th,ph]=bend((a+d/2)/h);X+=w*Math.sin(ph);Y+=w*Math.cos(ph)*Math.cos(th);Z+=w*Math.cos(ph)*Math.sin(th);}
 const ph=bend(s/h)[1],drop=style==='wisp'?-.13*smooth(ramp(t,.15,1.3)):style==='thing'?lift*Math.pow(ramp(t,.03,.24),2):0;
 return [side*X+x*Math.cos(ph),Math.max(Math.min(y,-.05),Y+Math.min(0,y)-drop-side*x*Math.sin(ph)),Z];}
function styleOf(name,h,lift){const f=familyOf(name);if(f==='mist')return 'wisp';if(lift>=.12)return 'thing';return /늑대|여우|사냥개|추적견|거미|보행기|짐승/.test(String(name||''))||h<1.2?'beast':'human';}

// ---- 흩어짐 셰이더 ----
const META=new WeakMap();let zero=null;
const VARY='varying vec3 r2781P;varying float r2781Y;\n',HEAD=VARY+`uniform vec4 r2781A;uniform vec3 r2781C;uniform vec3 r2781E;uniform float r2781K;
float r2781H(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float r2781N(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(r2781H(i),r2781H(i+vec3(1,0,0)),f.x),mix(r2781H(i+vec3(0,1,0)),r2781H(i+vec3(1,1,0)),f.x),f.y),mix(mix(r2781H(i+vec3(0,0,1)),r2781H(i+vec3(1,0,1)),f.x),mix(r2781H(i+vec3(0,1,1)),r2781H(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// r2781A = 삭은 정도, 식은 정도, 바닥 높이, 몸 높이. 몸 위쪽이 먼저 삭고, 삭는 가장자리만 얇게 빛난다.
const BODY=ink=>`if(r2781A.y>0.){float r2781O=clamp((r2781Y-r2781A.z)/r2781A.w,0.,1.);vec3 r2781Q=r2781P*r2781K;float r2781D=.44*(.68*r2781N(r2781Q*13.)+.32*r2781N(r2781Q*41.))+.56*(1.-r2781O)+.02-r2781A.x;
if(r2781D<0.)discard;${ink?'':`float r2781L=dot(gl_FragColor.rgb,vec3(.3,.59,.11));
gl_FragColor.rgb=mix(gl_FragColor.rgb,r2781C*(.5+3.*r2781L),r2781A.y);
gl_FragColor.rgb=mix(gl_FragColor.rgb,r2781E,step(.001,r2781A.x)*(1.-smoothstep(.0,.03,r2781D)));`}}
`;
const atEnd=(s,add)=>{const k=s.lastIndexOf('}');return s.slice(0,k)+add+s.slice(k);};
function values(T){return {a:{value:new T.Vector4(0,0,0,1)},c:{value:new T.Vector3()},e:{value:new T.Vector3()},k:{value:1}};}
function hookFor(meta,u){return function(shader,...a){meta.hook?.call(this,shader,...a);Object.assign(shader.uniforms,{r2781A:u.a,r2781C:u.c,r2781E:u.e,r2781K:u.k});
 shader.vertexShader=VARY+atEnd(shader.vertexShader,'r2781P=position;r2781Y=(modelMatrix*vec4(transformed,1.)).y;\n');shader.fragmentShader=HEAD+atEnd(shader.fragmentShader,BODY(meta.ink));};}
/** 몹 재질에 흩어짐을 심는다(처음 보일 때 한 번, 값은 0). 색 바꾼 몹처럼 심은 재질을 복사한 것은 이미 들어 있다 */
function plant(T,m,ink){if(!m||m.userData?.r2781||typeof m.clone!=='function')return;zero||=values(T);const hook=m.onBeforeCompile,own=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey:null,base=own?null:String(hook),meta={hook,ink,key(){return (own?own.call(m):base)+'|r2781'+(ink?'i':'');}};
 META.set(m,meta);m.userData.r2781=true;m.onBeforeCompile=hookFor(meta,zero);m.customProgramCacheKey=meta.key;m.needsUpdate=true;}
const list=m=>Array.isArray(m)?m:[m],isInk=o=>!!o.userData&&Object.keys(o.userData).some(k=>/Ink$/.test(k)&&o.userData[k]===true);
function meshesOf(i){if(Array.isArray(i.meshes)&&i.meshes.length)return i.meshes;const L=[];i.model?.traverse?.(o=>{if(o.isMesh)L.push(o);});return L;}

// ---- 몹 하나의 상태 ----
const S=new WeakMap();
function state(i){let s=S.get(i);if(!s){s={at:-1,skip:false,name:'',e:null,planted:false,L:meshesOf(i),side:1,burst:0};S.set(i,s);}return s;}
const off=(i,s)=>!on||s.skip||tower();
/** R2806: 부조 인형의 키(h)와 떠 있던 높이(bot)는 i.card 가 아니라 모델 마디의 userData.card 에 있다 */
function sizeOf(i){const c=i.card,q=c?.node?.userData?.card,v=k=>fin(+c?.[k])?+c[k]:fin(+q?.[k])?+q[k]:0;return {h:v('h')||1.7,bot:v('bot')};}
function begin(i,s,t){const T=host()?.T;if(!T)return false;s.at=t;s.fam=FAMILY[familyOf(s.name)];s.u=values(T);s.u.c.value.set(...s.fam.char);s.u.e.value.set(...s.fam.edge.map(v=>v*s.fam.glow));s.copies=new Map();s.base=new Map();s.burst=0;s.lay=0;stats.deaths++;
 const o=s.L.find(q=>q.skeleton?.boneInverses?.[0]),m=o?.skeleton.boneInverses[0].elements;s.u.k.value=m?Math.hypot(m[0],m[1],m[2])||1:1;/* 양자화된 꼭짓점을 미터로 */
 s.h=Math.max(.3,i.card?sizeOf(i).h*(i.g.scale?.y||1):top(i,s)-i.g.position.y);
 const d=i.actions?.death?.clip?.duration||1.5;s.from=i.card?C.CARD:Math.min(.8,d*C.BONE);s.to=Math.min(C.LAST,s.from+C.SPAN);
 if(i.card){const z=sizeOf(i);s.style=styleOf(s.name,z.h,z.bot);const p=G(()=>player,null),e=s.e;s.side=(p&&e?(e.x-e.y)-(p.x-p.y):1)<0?-1:1;hang(i,s);}
 s.gone=()=>finish(i,s);i.g.addEventListener?.('removed',s.gone);return true;}
let probe=null;
function top(i,s){const T=host().T;probe||=new T.Vector3();let y=-1/0;for(const o of s.L){if(isInk(o)||o.visible===false||typeof o.getVertexPosition!=='function')continue;const n=o.geometry.attributes.position.count,k=Math.max(1,Math.floor(n/60));for(let q=0;q<n;q+=k){o.getVertexPosition(q,probe);y=Math.max(y,probe.applyMatrix4(o.matrixWorld).y);}}return Number.isFinite(y)?y:i.g.position.y+1.7;}
/** 보이는 그물의 재질을 제 복사본으로 바꾼다. 부조 인형은 보기가 바뀌면 그때 더한다 */
function dress(i,s){for(const o of s.L){if(o.visible===false||s.base.has(o))continue;const one=m=>{const meta=META.get(m);if(!meta)return m;let c=s.copies.get(m);if(!c){c=m.clone();c.onBeforeCompile=hookFor(meta,s.u);c.customProgramCacheKey=meta.key;s.copies.set(m,c);stats.clones++;}return c;};
  s.base.set(o,o.material);o.material=Array.isArray(o.material)?o.material.map(one):one(o.material);}}
function finish(i,s){if(s.at<0)return;s.at=-1;for(const [o,m] of s.base||[])o.material=m;for(const c of s.copies?.values()||[]){c.dispose();stats.freed++;}s.base=s.copies=null;i.g.removeEventListener?.('removed',s.gone);
 if(s.update){i.mixer.update=s.update;s.update=null;put(s);}}
// 무너짐은 믹서가 뼈 값을 쓴 바로 뒤에 더하고, 다음 장면 믹서 앞에서 되돌린다(믹서는 바뀐 값만 쓴다)
function put(s){for(const q of s.grid||[])if(q.set){q.b.position.set(q.x,q.y,q.z);q.set=false;}}
function hang(i,s){s.grid=[];i.model?.traverse?.(o=>{if(/^g\d\d$/.test(o.name))s.grid.push({b:o,x:0,y:0,z:0,set:false});});if(!s.grid.length||typeof i.mixer?.update!=='function')return;s.update=i.mixer.update;
 i.mixer.update=function(...a){put(s);const r=s.update.apply(this,a);try{const {h,bot}=sizeOf(i),m=i.card.view?.m<0?-1:1;for(const q of s.grid){const p=q.b.position;q.x=p.x;q.y=p.y;q.z=p.z;q.set=true;const v=fold(s.style,p.x,p.y,h,bot,s.now,s.side*m);p.set(v[0],v[1],p.z+v[2]);}}catch(e){fail(e);}return r;};}
function step(i,s,t){s.now=t-s.at;const a=i.actions;
 if(i.card&&s.update){for(const k in a){const w=k==='idle';a[k].a.enabled=w;a[k].a.setEffectiveWeight(w?1:0);}}
 dress(i,s);const u=ramp(s.now,s.from,s.to),A=s.u.a.value;A.x=1.2*u*(.3+.7*u);A.y=.92*smooth(ramp(s.now,.18,s.from+.36));if(u>0)A.y=Math.max(A.y,.004);/* 0.3초쯤은 몸의 밝고 어두운 면이 남는다 */A.z=i.g.position.y;if(u>0&&!s.lay)s.lay=i.card?s.h*.6:Math.max(.12,top(i,s)-i.g.position.y);A.w=s.lay||s.h;/* 삭기 시작할 때의 실제 몸 높이: 누운 몸도 위에서부터 삭는다 */
 if(u>0&&s.burst<3&&s.now>=s.from+s.burst*(s.to-s.from)*.27){shed(i,s,t);s.burst++;}}

// ---- 재 조각: 모든 몹이 함께 쓰는 점 묶음 하나 ----
let P=null,next=0;const recent=[];
function pool(r){if(P&&P.scene===r.scene)return P;const T=r.T,n=C.POOL,g=new T.BufferGeometry(),at=(k,s)=>{const a=new T.BufferAttribute(new Float32Array(n*s),s);a.setUsage?.(T.DynamicDrawUsage);g.setAttribute(k,a);return a;},A={position:at('position',3),vel:at('vel',3),born:at('born',4)};A.born.array.fill(-99);
 const tex=new T.Texture(),url='assets/r976/ash-flakes.webp',im=G(()=>readyImage(url)?.image,null);const use=q=>{tex.image=q;tex.needsUpdate=true;};tex.flipY=false;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;
 if(im?.naturalWidth>0)use(im);else if(typeof Image==='function'){const q=new Image();q.onload=()=>use(q);q.src=url;}
 const m=new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,uniforms:{map:{value:tex},now:{value:0},H:{value:720}},
  vertexShader:`attribute vec3 vel;attribute vec4 born;uniform float now,H;varying vec4 v;
void main(){float a=now-born.x,u=a/born.y;if(a<0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;v=vec4(0.);return;}
float s=born.z*6.2832,d=(1.-exp(-2.2*a))/2.2;vec3 p=position+vel*d+vec3(sin(a*3.1+s),0.,cos(a*2.7+s))*.07*u+vec3(0.,.22*a*a,0.);
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=max(1.5,(.13+.17*fract(born.z*7.3))*(1.-.45*u)*projectionMatrix[1][1]*H*.5/gl_Position.w);v=vec4(min(1.,a*14.)*(1.-smoothstep(.55,1.,u)),born.w,s+a*(2.+3.*fract(born.z*3.7)),floor(fract(born.z*13.1)*8.));}`,
  fragmentShader:`uniform sampler2D map;varying vec4 v;void main(){vec2 q=gl_PointCoord-.5;float c=cos(v.z),s=sin(v.z);q=mat2(c,s,-s,c)*q;if(max(abs(q.x),abs(q.y))>.47)discard;vec4 k=texture2D(map,vec2((v.w+q.x+.5)/8.,((v.y>.5?0.:1.)+q.y+.5)/2.));if(k.a*v.x<.03)discard;gl_FragColor=vec4(k.rgb*(v.y>.5?1.15:.8),k.a*v.x);}`});
 P?.o.removeFromParent();const o=new T.Points(g,m);o.name='r2781-ash';o.frustumCulled=false;o.renderOrder=1e4;o.onBeforeRender=()=>{const t=G(()=>time,NaN);if(fin(t))m.uniforms.now.value=t;};/* 죽는 몹이 없어도 시계는 흐른다. 멈추면 조각이 허공에 남는다 */r.scene.add(o);return P={scene:r.scene,o,m,A};}
function shed(i,s,t){const r=host();if(!r)return;const p=pool(r);p.o.layers.mask=i.g.layers.mask;while(recent.length&&t-recent[0]>1||recent[0]>t)recent.shift();recent.push(t);
 const want=Math.round((low()?C.LOW:C.FLAKES)*Math.min(1,C.CROWD*3/Math.max(1,recent.length))/3),L=s.L.filter(o=>o.visible!==false&&!isInk(o)&&typeof o.getVertexPosition==='function');if(!L.length||want<1)return;probe||=new r.T.Vector3();
 const e=s.e,q=G(()=>player,null),dx=e&&q?e.x-q.x:0,dy=e&&q?e.y-q.y:0,m=Math.hypot(dx,dy)||1,first=next;
 for(let k=0;k<want;k++){const o=L[k%L.length],n=o.geometry.attributes.position.count,z=Math.random();o.getVertexPosition(Math.floor(Math.random()*n),probe);probe.applyMatrix4(o.matrixWorld);const j=next;next=(next+1)%C.POOL;
  p.A.position.array.set([probe.x,Math.max(probe.y,i.g.position.y+.03),probe.z],j*3);const f=.25+Math.random()*.55;p.A.vel.array.set([dx/m*f+(Math.random()-.5)*.5,.35+Math.random()*.8,dy/m*f+(Math.random()-.5)*.5],j*3);p.A.born.array.set([t+Math.random()*.3,.7+Math.random()*.6,z,Math.random()<s.fam.ember?1:0],j*4);stats.flakes++;}
 if(stats.flakes>C.POOL)stats.flakes=C.POOL;for(const k in p.A){const a=p.A[k],w=a.itemSize;if(next>first&&a.addUpdateRange){a.addUpdateRange(first*w,(next-first)*w);}else a.clearUpdateRanges?.();a.needsUpdate=true;}}
function clock(t){if(!P)return;const h=host();P.m.uniforms.now.value=t;const c=h?.renderer?.domElement?.height;if(c>0)P.m.uniforms.H.value=c;}

// ---- 이어 붙이기 ----
function drive(i,pose,t){if(!i?.g||!i.actions||!fin(t))return;const s=state(i);
 if(on&&!s.planted){const T=host()?.T;if(T){s.planted=true;ready();for(const o of s.L)for(const m of list(o.material))plant(T,m,isInk(o));}}
 if(pose!=='death'){if(s.at>=0)finish(i,s);return;}
 if(off(i,s)){if(s.at>=0)finish(i,s);return;}
 if(s.at<0&&!begin(i,s,t))return;step(i,s,t);clock(t);}
const A0=window[PACE],B0=window[LIFE];
if(typeof A0?.flinch==='function'&&typeof B0?.apply==='function'){
 window[PACE]=Object.freeze({...A0,flinch(i,pose,t){const r=A0.flinch(i,pose,t);try{drive(i,pose,t);}catch(e){fail(e);}return r;}});
 window[LIFE]=Object.freeze({...B0,apply(i,e,dead,t){const r=B0.apply(i,e,dead,t);if(e&&i?.g&&i.actions)try{const s=state(i);s.e=e;s.name=e.name;s.skip=e.boss===true||!!e.persona;}catch(q){fail(q);}return r;}});}

const owns=fx=>on&&!!fx&&fx.r1336===true&&!fx.boss&&!tower();
const SMOKE='assets/r108/eden/smoke.webp',CELL=256;
/** 첫 몹이 보일 때 연기 그림을 받아 둔다 */
function ready(){const im=G(()=>readyImage(SMOKE)?.image,null);if(im?.naturalWidth>0)return im;G(()=>ensureImages([SMOKE])?.catch?.(()=>{}));return null;}
function smoke(fx){const a=+fx.age;if(!fin(a)||a<.12)return;const im=ready();if(!im)return;
 const q=project(fx.x,fx.y),L=fx.r462?.look,z=typeof zoom==='number'&&zoom>0?zoom:1,h=Math.max(18,(fin(L?.h)?L.h:fin(fx.bodyHeight)?fx.bodyHeight:60)*z);if(!q||!fin(q.x)||!fin(q.y))return;
 const F=FAMILY[familyOf(L?.name||fx.r1336Name)],p=G(()=>player,null),side=p&&(fx.x-fx.y)-(p.x-p.y)<0?-1:1;
 for(const [t0,tall,dx,flip] of low()?[[.2,1.3,0,1]]:[[.2,1.3,-.04,1],[.44,1.05,.16,-1]]){const u=(a-t0)/C.SMOKE_T;if(u<=0||u>=1)continue;const H=h*tall*(.8+.45*u),k=Math.min(14,3+Math.floor(u*12))/* 앞 세 칸은 실처럼 가늘어 건너뛴다 */,al=C.SMOKE*Math.min(1,u*6)*(u>.62?(1-u)/.38:1);if(al<=.01)continue;
  const s=H/220,w=CELL*s,x=q.x+side*h*(dx+.16*u),y=q.y+h*.06-228*s;ctx.save();const g0=ctx.globalAlpha,f0=ctx.filter,m0=ctx.r462DeathSmoke;try{ctx.globalAlpha=g0*al;ctx.filter=F.smoke;ctx.r462DeathSmoke=im;/* R302: 영웅 기술과 같은 시트라, 죽음 연기라고 알려야 영웅 색으로 물들지 않는다 */if(flip*side<0){ctx.translate(x,0);ctx.scale(-1,1);ctx.drawImage(im,k%4*CELL,Math.floor(k/4)*CELL,CELL,CELL,-w/2,y,w,w);}else ctx.drawImage(im,k%4*CELL,Math.floor(k/4)*CELL,CELL,CELL,x-w/2,y,w,w);stats.smoke++;}finally{ctx.r462DeathSmoke=m0;ctx.globalAlpha=g0;ctx.filter=f0;ctx.restore();}}}
function wrap(){if(typeof drawBurnDeath3!=='function'||!drawBurnDeath3.__r1336)return false;if(drawBurnDeath3.__r2781)return true;const base=drawBurnDeath3,w=function(fx,...a){const r=base.call(this,fx,...a);if(owns(fx))try{if(!fx.r2781){fx.r2781=true;fx.life=Math.max(+fx.life||0,C.FX_LIFE);}smoke(fx);}catch(e){fail(e);}return r;};
 Object.assign(w,base);w.__r2781=true;try{drawBurnDeath3=w;}catch(e){fail(e);return false;}return true;}
let tries=0;(function arm(){if(wrap())return;if(++tries<200)setTimeout(arm,250);})();
window.__STORYWORLD_ASH_DEATH_R2781__=Object.freeze({revision:'R2781-ash-death-1',C,FAMILY,familyOf,styleOf,fold,owns,on:()=>on,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;},inspect:()=>({on,wrapped:G(()=>!!drawBurnDeath3.__r2781,false),stats:{...stats},lastError})});
})();
