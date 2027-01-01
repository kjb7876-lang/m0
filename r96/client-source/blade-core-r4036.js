// R4036 환도 칼 심지 — 기본 베기의 칼끝이 지나간 길 한가운데에, 화면에서 가장 밝은 좁은 줄 하나를 긋는다.
//  · 까닭(12-31 첫 1~2시간 점수표, 기술 이펙트 48/100): 칼 궤적이 옅은 회색 반달뿐이라 바닥과 섞였다. 같은 자로 잰 화면의 가장 밝은 곳이 우리 148, 하데스 248.
//  · 자리와 때는 R2576 먹 띠가 이미 적어 둔 점(칼 안쪽 a, 칼끝 b, 때 t, 획 j, 찌르기 k)을 그대로 읽는다 → 칼과 어긋날 수 없고, 걷기·막기·EGO 에서는 점이 없어 저절로 쉰다. R4147 부터 먹 띠는 기술이 베는 동안에도 점을 적는다 → 그동안 적힌 점은 읽지 않는다(기술에는 기술의 빛이 따로 있다).
//  · 가운데는 흰빛, 둘레는 환도의 달빛 푸른색. 더하기로만 섞어 뒤의 몸과 바닥을 지우지 않고, 투명도 규칙(R1369)대로 가장 셀 때 .6, 영웅 몸 앞에서는 그 3할이다.
//  · 칼이 닿은 뒤 .1초 안에 꼬리부터 사라진다. 닿은 뒤 몸과 바닥을 비추는 빛은 R4052 몫이라 여기서는 아무것도 비추지 않는다.
//  판정·피해·시간·입력은 읽기만 한다. 그리기 한 번, 난수 없음. 끄기: localStorage['storyworld.r4036.core']='off'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BLADE_CORE_R4036__)return;const Q=window.__STORYWORLD_HERO_SHADE_R1617__?.kit;if(!Q)return;
const REV='R4036-blade-core-1',KEY='storyworld.r4036.core',{hypot,min,max,sin,PI}=Math,{clamp,G,host,clock,actor}=Q;
// at: 손에서 칼끝까지를 1로 볼 때 어디에 긋나(먹 띠의 폭이 바뀌어도 늘 칼날 위). half: 빛무리까지의 반폭(모델 m). core: 그 가운데 흰 심지의 몫. life: 한 자리가 남는 시간(초). body: 영웅 몸 앞에서의 세기
const CFG=Object.freeze({at:.995,half:.104,core:.36,life:.11,hot:Object.freeze([1,1,1]),rim:Object.freeze([.06,.46,1]),a:.60,halo:2.1,body:.30,point:.16,soft:9,reach:.10,bend:.62/* cos 52도 */,sub:4,most:48});
let on=G(()=>localStorage.getItem(KEY),null)!=='off',L=null,skill=-1/* 기술이 마지막으로 베던 때 */;const stats={frames:0,built:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
// 점 → 줄. 돌려줌: 획마다 [{p:자리, v:세기(0~1), w:폭 비율(0~1)}…] (옛 자리 → 지금 칼끝)
function strokes(pts,now,C=CFG,ink=window.__STORYWORLD_HWANDO_INK_BAND_R2576__?.CFG?.ink){const out=[],on=ink?(C.at-ink.r0)/(ink.r1-ink.r0):.93;let i=0;while(i<pts.length){let j=i;while(j+1<pts.length&&pts[j+1].j===pts[i].j&&!pts[j+1].k===!pts[i].k)j++;
  const S=pts.slice(i,j+1).filter(q=>now-q.t<C.life*1.02);i=j+1;if(S.length<2)continue;const stab=!!S[0].k,u=stab?.5:on,P=S.map(q=>[0,1,2].map(c=>q.a[c]+(q.b[c]-q.a[c])*u)),R=[];
  for(let n=0;n<S.length-1;n++){const A=P[n],B=P[n+1],Y=P[max(0,n-1)],Z=P[min(P.length-1,n+2)];for(let m=0;m<C.sub;m++){const f=m/C.sub;R.push({p:[0,1,2].map(c=>{const b=(B[c]-Y[c])*.5,d=(Z[c]-A[c])*.5,e=B[c]-A[c];return A[c]+f*(b+f*((3*e-2*b-d)+f*(b+d-2*e)));}),t:S[n].t+(S[n+1].t-S[n].t)*f,g:S[n].w+(S[n+1].w-S[n].w)*f});}}
  const z=S[S.length-1];R.push({p:P[P.length-1],t:z.t,g:z.w});cut(R,C);if(R.length<2)continue;if(!stab)round(R,C.soft);let len=0;R[0].l=0;for(let n=1;n<R.length;n++)R[n].l=len+=hypot(...R[n].p.map((v,c)=>v-R[n-1].p[c]));if(len<.05)continue;
  // 세기는 때로만 옅어진다: 새 자리는 환하고 꼬리는 어둡다. 폭은 초승달: 두 끝이 뾰족하다
  const line=R.map(r=>{const y=clamp(1-(now-r.t)/C.life,0,1),end=clamp((len-r.l)/C.point,0,1);return{p:r.p,v:y*(2-y)*clamp(r.g*1.6,0,1),w:(.18+.82*sin(PI*min(1,.16+.84*r.l/len)*.5))*(.22+.78*y)*end};});line.len=len;out.push(line);}
 return out;}
// 이어 벨 때 굵어지는 몫(R4038). 칼길이 짧으면 굵은 심지는 짧은 쐐기로 보인다 → 짧을 때는 굵히지 않는다
const swell=(g,len)=>g>1?1+(g-1)*step(.5,1.2,len):1;
// 칼은 닿고 나서 되튄다. 그 길까지 이으면 끝이 갈고리처럼 꺾인다 → 꺾인 자리에서 끊고 긴 쪽만 남긴다
function cut(R,C){const gap=(a,b)=>hypot(...a.p.map((v,c)=>v-b.p[c])),at=[0];let last=0;for(let n=1;n<R.length-1;n++){let i=n,j=n,x=0;while(i>last&&x<C.reach)x+=gap(R[i],R[--i]);x=0;while(j<R.length-1&&x<C.reach)x+=gap(R[j],R[++j]);const a=gap(R[n],R[i]),b=gap(R[j],R[n]);if(a<.004||b<.004)continue;let d=0;for(let c=0;c<3;c++)d+=(R[n].p[c]-R[i].p[c])*(R[j].p[c]-R[n].p[c]);if(d/(a*b)<C.bend){at.push(n);last=n;}}
 at.push(R.length-1);if(at.length<3)return;let best=[0,0,-1];for(let q=1;q<at.length;q++){let l=0;for(let n=at[q-1]+1;n<=at[q];n++)l+=gap(R[n],R[n-1]);if(l>best[2])best=[at[q-1],at[q],l];}R.splice(best[1]+1);R.splice(0,best[0]);}
// 한 장면에 크게 돈 칼은 장면 사이에서 모가 난다 → 앞뒤 자리의 가운데를 두 번 고른다(두 끝은 그대로)
function round(R,H){for(let k=0;k<2;k++){const P=R.map(r=>r.p);for(let n=1;n<R.length-1;n++){const h=min(H,n,R.length-1-n),q=[0,0,0];for(let i=n-h;i<=n+h;i++)for(let c=0;c<3;c++)q[c]+=P[i][c];R[n].p=q.map(v=>v/(2*h+1));}}}
// 심지가 화면 색에 더하는 값(0~255): 검사와 셰이더가 같은 식을 쓴다. d = 줄 가운데서 떨어진 정도(0~1)
const step=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);};
const add=(d,v=1,C=CFG)=>{const c=1-step(C.core*.62,C.core,d),a=(c+(1-c)*min(1,C.halo*Math.pow(max(0,1-d),2)))*v*C.a;return C.rim.map((r,i)=>255*(r+(C.hot[i]-r)*c)*a);};
function build(r,g){const T=r.T,bone=n=>{let o=null;g.traverse(x=>{if(!o&&x.isBone&&n(x.name))o=x;});return o;},head=bone(n=>/^Head/.test(n)),hips=bone(n=>n==='Pelvis');let skin=null;g.traverse(x=>{if(!skin&&x.isSkinnedMesh&&Q.usable(x))skin=x;});if(!head||!hips||!skin)return null;
 const N=CFG.most*CFG.sub*2,attr=(n)=>new T.BufferAttribute(new Float32Array(N*n),n).setUsage(35048),geo=new T.BufferGeometry(),pos=attr(3),dir=attr(3),val=attr(3),V=c=>({value:new T.Vector3(...c)});geo.setAttribute('position',pos);geo.setAttribute('aDir',dir);geo.setAttribute('aVal',val);geo.setIndex(new T.BufferAttribute(new Uint16Array(N*3),1).setUsage(35048));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uH:V(CFG.hot),uR:V(CFG.rim),uW:{value:CFG.half},uC:{value:CFG.core},uA:{value:CFG.a},uG:{value:CFG.halo},uB:{value:CFG.body},uP0:V([0,0,0]),uP1:V([0,0,0]),uF0:V([0,0,0]),uF1:V([0,0,0]),uFk:{value:new T.Vector2(1,.5)}},
  // aDir = 줄이 가는 쪽, aVal = [옆(-1·1), 세기, 폭]. 폭은 늘 화면을 마주 보게 편다(칼이 카메라 쪽을 가리켜도 줄이 사라지지 않는다)
  vertexShader:`attribute vec3 aDir,aVal;uniform float uW;uniform vec3 uP0,uP1,uF0,uF1;uniform vec2 uFk;varying vec4 vF;varying float vG;varying vec2 vS;varying vec3 vP;varying vec4 vB;varying float vR;
void main(){mat4 m=projectionMatrix*modelViewMatrix;vec2 k=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.);vec4 p=m*vec4(position,1.),q=m*vec4(position+aDir*.02,1.);vec2 t=(q.xy/q.w-p.xy/p.w)*k;float l=length(t);vec2 n=l>1e-6?vec2(-t.y,t.x)/l:vec2(0.,1.);float s=length(modelViewMatrix[1].xyz)*projectionMatrix[1][1];
p.xy+=n/k*aVal.x*aVal.z*uW*s;gl_Position=p;vS=aVal.xy;vec4 a=m*vec4(uP0,1.),b=m*vec4(uP1,1.);vB=vec4(a.xy/a.w*k,b.xy/b.w*k);vR=.25*s/a.w;vec4 f=m*vec4(uF0,1.),g=m*vec4(uF1,1.);vF=vec4(f.xy/f.w*k,g.xy/g.w*k);vG=uFk.y*s/f.w;vP=vec3(p.xy*k,p.w);}`,
  fragmentShader:`uniform vec3 uH,uR;uniform float uC,uA,uG,uB;uniform vec2 uFk;varying vec2 vS;varying vec3 vP;varying vec4 vB,vF;varying float vR,vG;
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
void main(){float d=abs(vS.x),c=1.-smoothstep(uC*.62,uC,d),a=(c+(1.-c)*min(1.,uG*pow(max(0.,1.-d),2.)))*vS.y*uA;
vec2 e=vB.zw-vB.xy,q=vP.xy/vP.z-vB.xy;float g=length(q-e*clamp(dot(q,e)/max(dot(e,e),1e-8),0.,1.))/vR;a*=mix(uB,1.,smoothstep(.85,1.25,g));if(uFk.x<1.){e=vF.zw-vF.xy;q=vP.xy/vP.z-vF.xy;a*=mix(uFk.x,1.,smoothstep(.8,1.15,length(q-e*clamp(dot(q,e)/max(dot(e,e),1e-8),0.,1.))/vG));}if(a<.004)discard;gl_FragColor=vec4(dec(mix(uR,uH,c)),a);
#include <colorspace_fragment>
}`});
 const mesh=new T.Mesh(geo,mat),box=new T.Object3D();mesh.name='r4036-blade-core';mesh.frustumCulled=false;mesh.renderOrder=89420;mesh.visible=false;mesh.layers.set(3);/* 몹의 몸은 영웅보다 나중에 그려진다 → 이펙트 층에 둬야 몹 앞에서 벤 자국이 끊기지 않는다 */mesh.userData.r1055Skip=mesh.userData.r451=box.userData.r1055Skip=box.userData.r451=true;box.name='r4036-blade-core-box';box.add(mesh);stats.built++;
 return{g,head,hips,skin,mesh,box,geo,pos,dir,val,v:new T.Vector3()};}
const drop=()=>{if(!L)return;L.box.removeFromParent();L.geo.dispose();L.mesh.material.dispose();L=null;},hide=()=>{if(L)L.mesh.visible=false;};
function tick(scene){if(!on||stats.errors>=3)return hide();const now=clock();if(now<skill)skill=-1;if(G(()=>window.__STORYWORLD_HWANDO_MOTION_R1581__.skillCut(),null))skill=now;const pts=window.__STORYWORLD_HWANDO_INK_BAND_R2576__?.pts?.()?.filter(q=>q.t>skill);if(!pts||pts.length<2)return hide();const r=host(),A=actor();if(!r||!Number.isFinite(now)||!A||A.id!=='hwando')return hide();
 const lines=strokes(pts,now);if(!lines.length)return hide();if(!L||L.g!==A.g){drop();L=build(r,A.g);if(!L)return;}if(L.box.parent!==scene)scene.add(L.box);
  const F=G(()=>window.__STORYWORLD_GATEKEEPER_FX_R4038__.core(),null);const k=Math.abs(A.g.scale.y)||1,P=L.pos.array,D=L.dir.array,V=L.val.array,I=L.geo.index.array,cap=P.length/6;let n=0,q=0;
 for(const S of lines){const s0=n,fat=swell(F?.grow,S.len);for(let i=0;i<S.length&&n<cap;i++,n++){const a=S[max(0,i-1)].p,b=S[min(S.length-1,i+1)].p,l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1;for(let e=0;e<2;e++){const o=(n*2+e)*3;for(let c=0;c<3;c++){P[o+c]=S[i].p[c];D[o+c]=(b[c]-a[c])/l;}V[o]=e?1:-1;V[o+1]=S[i].v;V[o+2]=S[i].w*fat;}}
  for(let i=s0;i<n-1;i++){const a=i*2;I[q++]=a;I[q++]=a+1;I[q++]=a+2;I[q++]=a+1;I[q++]=a+3;I[q++]=a+2;}}
 L.geo.setDrawRange(0,q);L.pos.needsUpdate=L.dir.needsUpdate=L.val.needsUpdate=L.geo.index.needsUpdate=true;const U=L.mesh.material.uniforms,lv=+G(()=>window.__STORYWORLD_HIT_TRANSLUCENT_R1271__.level(),NaN);/* 설정 '타격 이펙트 투명도'를 따른다 */U.uA.value=CFG.a*(lv>=.05&&lv<=1?min(1,lv/.666):1);
 /* 첫 보스의 기준 싸움(R4038): 이어 벨수록 굵어지고, 문지기가 예고하는 동안에는 그 몸 위에서 옅다. 그 싸움이 아니면 null */U.uFk.value.set(F?F.foe.k:1,F?F.foe.wide/k:.5);if(F){U.uF0.value.set(F.foe.x/k,.35/k,F.foe.y/k);U.uF1.value.set(F.foe.x/k,F.foe.tall*.85/k,F.foe.y/k);}
 L.hips.getWorldPosition(L.v).multiplyScalar(1/k);U.uP0.value.set(L.v.x,A.g.position.y/k+.25,L.v.z);L.head.getWorldPosition(L.v).multiplyScalar(1/k);U.uP1.value.set(L.v.x,L.v.y+.10,L.v.z);L.box.scale.setScalar(k);L.box.updateMatrixWorld(true);L.mesh.visible=q>0;if(q)stats.frames++;}
Q.each(s=>{try{tick(s);}catch(e){fail(e);hide();}});
window.__STORYWORLD_BLADE_CORE_R4036__={revision:REV,CFG,pure:{strokes,add,swell},set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)hide();return on;},live:()=>!!L?.mesh.visible,inspect:()=>({revision:REV,on,live:!!L?.mesh.visible,...stats,lastError})};
})();
