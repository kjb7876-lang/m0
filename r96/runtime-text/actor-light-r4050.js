// R4050 — 입체 영웅·몹이 선 자리의 빛을 몸으로 받는다(사용자 2026-12-31 "모델링이나 연출부분이 고퀄 aaa급게임이랑 조금 차이가 나는거 같아서 그거 품질이 올랐으면").
//  바닥·벽·보스는 R451 국지 조명과 R3770 무대 빛을 받는데, 입체 영웅(R1583·R1600)과 입체 몹(R1410)은 늘 같은 왼쪽 위 빛으로만 칠해져 푸른 달빛 방에서도 크림색으로 떠 보였다.
//  게임 엔진의 '빛 살핌점'과 같은 생각을 우리 방식으로 짠다: 살핌점을 따로 두지 않고, 몸의 면마다 그 면이 보는 쪽 바닥의 빛(이미 구워 둔 두 장의 빛 그림)을 읽는다.
//   1) 물듦: 자리의 빛깔이 몸에 스민다. 밝기는 좁은 폭 안에서만 바뀌어 어두운 방에서도 영웅이 묻히지 않는다.
//   2) 큰 명암: 빛이 센 쪽을 보는 면은 밝고 반대쪽은 가라앉는다.
//   3) 가장자리 빛: 몸 뒤에서 오는 빛이 윤곽을 그 빛깔로 그린다. 기술·타격의 번쩍임도 같은 그림에 들어 있어 함께 비친다.
//  장면마다 도는 계산은 없다(값은 R451 이 이미 넘기는 것을 함께 쓴다). R451 이 빛을 맡지 않는 방·무한의 탑·무한생존에서는 예전 그대로.
//  판정·피해·AI·저장·원본 자산은 바꾸지 않는다. 끄기: localStorage['storyworld.r4050.actorLight']='off'.
(()=>{'use strict';
if(window.__STORYWORLD_ACTOR_LIGHT_R4050__)return;
const REV='R4050-actor-light-10',KEY='storyworld.r4050.actorLight';
// reach: 면이 보는 쪽으로 몇 칸 떨어진 바닥의 빛을 읽나. hue: 물드는 정도. dark·bright: 밝기 폭. side: 큰 명암. rim: 가장자리 빛. foot·head: 발치와 머리의 밝기. sky: 어깨와 머리 윗선에 걸리는 옅은 하늘빛(까만 몸도 윤곽이 읽히게). lamp: 영웅이 들고 다니는 빛의 몫(곁에 선 몹의 영웅 쪽 면이 따뜻해진다). low·high: 명암을 모두 곱한 값의 바닥과 천장. lit: 몹의 볕 쪽 면의 바닥(어두운 몹은 등의 밝은 결로만 바닥과 갈라진다. 거기까지 가라앉히면 영웅 곁의 거미가 묻혔다. 그늘은 반대쪽 면에만). hero: 영웅의 바닥(영웅은 어느 방에서도 먼저 읽혀야 한다). dim·ink: 몸이 본디 까만 곳의 바닥(까만 거미는 그늘에서 더 까매지면 바닥에 묻혀 윤곽을 잃는다. 큰 명암은 밝은 면에만 깊게). top: 불빛 방에서 몹의 볕 받는 윗면에 남기는 불빛의 몫(R4057, 다 서늘하면 바닥의 불과 따로 논다). form: 몹만, 왼쪽 위 볕의 그늘 쪽과 볕 쪽(몹은 원화를 스스로 비춰 온몸의 결이 같은 밝기라 덩어리가 안 읽혔다. 영웅은 제 그늘이 이미 있다)
const RULE=Object.freeze({reach:1.15,hue:.7,dark:.86,bright:1.12,side:.85,rim:1,foot:.74,head:1.16,sky:.20,skyHero:.34,skyMob:.34,fillHero:.55,fillMob:.70,top:.5,cool:Object.freeze([.86,1.01,1.30]),lamp:.6,low:.72,lit:.96,high:1.38,dim:.94,hero:.90,ink:Object.freeze([.06,.45]),form:Object.freeze([.66,1.16])});
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={patched:0,scans:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const three=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r?.renderer&&r.scene&&r.T?r:null;};

// ---- R451 이 바닥에 넘기는 값(그림 두 장과 놓인 자리)을 그대로 함께 쓴다 ----
const NEED=['r451On','r451Map','r451Box','r451Amb','r451Stage','r451StageBox','r451StageK','r451StageDim','r451Hero','r451HeroC'];let shared=null,broken=false;
function values(T){if(shared||broken)return shared;const P=window.__STORYWORLD_LOCAL_LIGHT_R451__?.pure;if(!P?.patchMaterial)return null;
 try{const probe={userData:{},isMeshBasicMaterial:true},s={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <dithering_fragment>'};P.patchMaterial(probe,T);probe.onBeforeCompile(s);
  if(NEED.some(k=>!s.uniforms[k]))throw Error('R451 uniforms');shared={r4050K:{value:new T.Vector4()},r4052P:{value:new T.Vector4(0,0,0,0)},r4052C:{value:new T.Vector3(0,0,0)},r4053K:{value:new T.Vector4(0,0,0,0)},r4053M:{value:new T.Vector3(4,4,0)}};for(const k of NEED)shared[k]=s.uniforms[k];strength();}catch(e){broken=true;shared=null;fail(e);}
 return shared;}
const strength=()=>shared?.r4050K.value.set(on?RULE.hue:0,on?RULE.side:0,on?RULE.rim:0,on?1:0);

// 몸의 본디 밝기마다 그늘이 얼마나 깊어질 수 있나(셰이더의 식과 같다)
const low=(l,hero=false)=>{const [a,b]=RULE.ink,t=Math.min(1,Math.max(0,((Number(l)||0)-a)/(b-a)));return Math.max(hero?RULE.hero:0,RULE.dim+(RULE.low-RULE.dim)*t*t*(3-2*t));};

// ---- 셰이더 ----
const f=v=>Number(v).toFixed(3),v3=a=>'vec3('+a.map(f).join(',')+')',lmax=()=>Number(window.__STORYWORLD_LOCAL_LIGHT_R451__?.pure?.LMAX)||2;
// 빛 그림은 부드러워서 꼭짓점에서만 읽어 넘긴다(점마다 읽으면 몹이 많은 방이 2% 느려졌다). 등진 쪽은 둘로 어림한다.
//  몸의 방향을 꼭짓점이 모르는 셰이더(NORM 이 없음)만 '보는 쪽'을 점마다 읽는다
const AT=()=>`uniform float r451On,r451StageK;uniform sampler2D r451Map,r451Stage;uniform vec4 r451Box,r451StageBox,r451StageDim,r451Hero,r4050K;uniform vec3 r451Amb,r451HeroC;uniform vec4 r4052P,r4053K;uniform vec3 r4052C;uniform vec3 r4053M;varying vec3 r4050P,r4050C;
vec3 r4050At(vec2 q){vec3 l=vec3(0.);vec2 u=(q-r451Box.xy)*r451Box.zw;if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){vec4 s=texture2D(r451Map,u);if(s.a>.004)l=s.rgb/s.a*${f(lmax())};}
 if(r451StageK>0.){vec2 v=(q-r451StageBox.xy)*r451StageBox.zw,a=abs(v-.5);vec3 s=texture2D(r451Stage,v).rgb;l=l*mix(1.,.72,r451StageK)+s*s*(r451StageDim.w*r451StageK*(1.-smoothstep(.44,.5,max(a.x,a.y))));}
 return l+r451HeroC*(r451Hero.w*${f(RULE.lamp)}*(1.-smoothstep(0.,1.,length(q-r451Hero.xy)/max(r451Hero.z,.1))));}
`;
const HEAD=per=>AT()+(per?'':'varying vec3 r4050A;\n')+`// 타격 빛(R4052): 닿은 자리에서 퍼지는 점 하나. 그쪽을 보는 면이 밝아지고 가장자리가 먼저 탄다. w=0 이면 아무 일도 안 한다
vec3 r4052Hit(vec3 c,vec3 n){if(r4052P.w<=0.)return c;vec3 s=r4052P.xyz-r4050P;float d=length(s),f=max(1.-d/r4052P.w,0.);if(f<=0.)return c;
 float k=max(dot((vec4(n,0.)*viewMatrix).xyz,s/max(d,.001))*.72+.28,0.),q=1.-clamp(abs(n.z),0.,1.);
 vec3 v=r4052C*(f*f*(3.-2.*f)*k)*(c*2.6+.12+.42*q*q);float h=max(.77-max(c.r,max(c.g,c.b)),0.);return c+v*(h/(h+max(v.r,max(v.g,v.b))+.001));/* 어두운 곳은 확 밝히고 이미 밝은 곳은 더 태우지 않는다 */}
// 몸 빛깔 지키기(R4053): 화면 전체에 색만 덮는 겹이 몸에서 할 일을 미리 거꾸로 해 둔다. 밝기는 그대로. 몹은 절반 남짓만(영웅이 먼저 읽히게)
vec3 r4053Un(vec3 c,float self){float a=r4053K.w*mix(1.,.62,self),y=dot(c,vec3(.3,.59,.11));return clamp(y+((c-y)-a*r4053K.rgb*min(1.,min(y*r4053M.x,(1.-y)*r4053M.y)))/(1.-a),0.,1.);}
// 서늘한 윗선은 어두운 몸에만: 이미 밝은 곳에 얹으면 하얗게 뜬다
float r4053Sky(float m,float h){return mix(1.,clamp((.78-m)*2.2,0.,1.),h);}
float r4053Calm(float y,float h,float self){return 1.-.22*h*self*smoothstep(.42,.70,y);}
float r4057Top(float h,float self,float up,float key){return h*self*smoothstep(.10,.60,up)*smoothstep(.05,.55,key);}
// 센 등불 바로 밑의 영웅(R4059): 푸른 형광등이 갈색 옷을 상쇄해 희게 뜬다. 자리의 빛이 셀수록 제 빛깔을 더 지키고 밝은 천만 눌러 둔다. 몹과 보통 빛에서는 아무 일도 안 한다
vec3 r4059Own(vec3 o,vec3 c,float l,float self){float s=(1.-self)*smoothstep(.82,1.22,l),y=dot(c,vec3(.2126,.7152,.0722)),q=max(dot(o,vec3(.2126,.7152,.0722)),.001),t=y>.54?.54+(y-.54)*.42:y;return mix(c,mix(c,o*(y/q),.6)*(t/max(y,.001)),s);}
vec3 r4050Lit(vec3 c,vec3 n,float self){if(r451On<.5||r4050K.w<=0.)return r4052Hit(c,n);const vec3 Y=vec3(.2126,.7152,.0722);vec3 o=c;
 vec3 w=(vec4(n,0.)*viewMatrix).xyz;${per?`vec2 h=w.xz*${f(RULE.reach)};`:''}vec3 a=${per?'r4050At(r4050P.xz+h)':'gl_FrontFacing?r4050A:max(r4050C*2.-r4050A,0.)'},b=max(r4050C*2.-a,0.),e=r451Amb*mix(vec3(1.),r451StageDim.rgb,r451StageK)+(a+b)*.5;
 float l=dot(e,Y),la=dot(a,Y),lb=dot(b,Y),key=dot(n,vec3(-.48,.66,.58));
 c*=mix(vec3(1.),clamp(e/max(l,.001),.45,1.6),r4050K.x*(1.15-.40*smoothstep(-.15,.65,key)));/* 그림의 볕(왼쪽 위)을 보는 면은 제 빛깔을 더 지키고, 그늘 쪽 면에 방의 빛깔이 깊이 스민다 */
 float g=clamp(mix(1.,l,.35),${f(RULE.dark)},${f(RULE.bright)}),d=min(r4050K.y,1.);
 g*=mix(1.,mix(${f(RULE.foot)},${f(RULE.head)},smoothstep(.05,1.35,r4050P.y))*mix(1.,mix(${f(RULE.form[0])},${f(RULE.form[1])},smoothstep(-.45,.75,key)),self),d);/* 머리와 어깨가 먼저 읽히고 발치로 갈수록 가라앉는다 */
 g*=1.+r4050K.y*clamp((la-lb)/(l+.12)*1.6,-.7,.8);c*=max(clamp(g,${f(RULE.low)},${f(RULE.high)}),max(${f(RULE.hero)}*(1.-self),max(self*mix(${f(RULE.low)},${f(RULE.lit)},smoothstep(-.10,.45,key)),mix(${f(RULE.dim)},${f(RULE.low)},smoothstep(${f(RULE.ink[0])},${f(RULE.ink[1])},dot(c,Y))))));
 float q=1.-clamp(abs(n.z),0.,1.);q*=q;c+=a/max(max(a.r,max(a.g,a.b)),.001)*(r4050K.z*q*smoothstep(.10,.90,la)*smoothstep(-.02,.30,la-lb*.8))*(1.-.6*max(c.r,max(c.g,c.b)));
 float h=r4053K.w>0.?clamp((r4053K.x-r4053K.z)*2.4,0.,1.)*smoothstep(-.02,.30,(e.r-e.b)/max(l,.001)):0.;/* 따뜻한 공기가 덮인 방에서 따뜻한 빛이 닿는 몸일수록 1(보랏빛·푸른빛이 닿으면 0): 그늘 쪽 면은 서늘하게 식고 윗선에는 서늘한 하늘빛이 걸려, 몸이 불빛 바닥과 갈라진다(R4053) */
 c=mix(c,dot(c,Y)*${v3(RULE.cool)},h*mix(${f(RULE.fillHero)},${f(RULE.fillMob)},self)*(1.-.75*smoothstep(-.05,.85,key)));
 c+=mix(e/max(l,.001),${v3(RULE.cool)},.9*h)*(mix(${f(RULE.sky)},mix(${f(RULE.skyHero)},${f(RULE.skyMob)},self),h)*r4050K.z*mix(q,sqrt(q),.5*h)*smoothstep(mix(.05,-.05,h),.65,w.y)*r4053Sky(max(c.r,max(c.g,c.b)),h));
 c=mix(c,dot(c,Y)*clamp(e/max(l,.001),.45,1.6),r4053M.z*r4057Top(h,self,w.y,key));
 c=r4059Own(o,c,l,self);
 c=r4052Hit(c,n);c*=r4053Calm(dot(c,Y),h,self);
 return c;}
`;
// 끼울 자리: 영웅은 밝은 끝을 누르기 바로 앞(제 눈·보석 빛 뒤), 몹은 색 다듬기까지 끝난 뒤
const SOFT=/\n c=min\(c,\.8\d\)\+/,TAIL='#include <premultiplied_alpha_fragment>',VERT='#include <project_vertex>',NORM='#include <defaultnormal_vertex>';
function plant(s,glow){const v=s.vertexShader,g=s.fragmentShader;if(g.includes('r4050Lit(')||!v.includes(VERT))return false;let out=null;const n=v.indexOf(NORM),per=n<0||n>v.indexOf(VERT);
 if(SOFT.test(g))out=g.replace(SOFT,m=>'\n c=r4053Un(r4050Lit(c,n,0.),0.);'+m);
 else if(g.includes('#include <normal_fragment_begin>')&&g.includes(TAIL))out=g.replace(TAIL,()=>(glow?'{vec3 r4050B=gl_FragColor.rgb,r4050E=totalEmissiveRadiance;gl_FragColor.rgb=clamp(mix(r4053Un(r4050Lit(r4050B,normal,1.),1.),r4050B,smoothstep(.03,.30,max(r4050E.r,max(r4050E.g,r4050E.b)))),0.,1.);}\n':'gl_FragColor.rgb=r4053Un(clamp(r4050Lit(gl_FragColor.rgb,normal,1.),0.,1.),1.);\n')+TAIL);
 if(!out)return false;s.vertexShader=v.replace('void main(',()=>AT()+(per?'':'varying vec3 r4050A;\n')+'void main(').replace(VERT,()=>VERT+'\nr4050P=(modelMatrix*vec4(transformed,1.)).xyz;r4050C=r451On>.5&&r4050K.w>0.?r4050At(r4050P.xz):vec3(0.);'+(per?'':`r4050A=r451On>.5&&r4050K.w>0.?r4050At(r4050P.xz+normalize((vec4(transformedNormal,0.)*viewMatrix).xyz).xz*${f(RULE.reach)}):vec3(0.);`));s.fragmentShader=HEAD(per)+out;return true;}

// ---- 재질 찾기 ----
const TAG='|r4050',glows=m=>!!m.emissiveMap&&m.emissiveMap!==m.map,/* 눈·균열·유리처럼 스스로 빛나는 그림이 따로 있는 몹 */done=new WeakSet();
const keyOf=m=>{try{return String(m.customProgramCacheKey?.call(m)||'');}catch(_){return '';}};
function kindOf(m){const u=m?.userData;if(!m||!u||m.colorWrite===false||m.isShaderMaterial||u.r1305Ink||u.r1410Ink)return null;return u.r1583===true||u.r1600===true?'hero':keyOf(m).includes('|r1410-hanji-tone')?'mob':null;}
function patch(m,U){if(done.has(m))return;done.add(m);if(keyOf(m).includes(TAG))return;/* 이미 붙은 재질의 복사본 */
 const hook=m.onBeforeCompile,own=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey:null,base=own?null:String(hook);
 m.onBeforeCompile=function(s,...a){hook?.call(this,s,...a);try{if(plant(s,glows(this)))Object.assign(s.uniforms,U);}catch(e){fail(e);}};
 m.customProgramCacheKey=function(){return (own?own.call(this):base)+TAG+(glows(this)?'g':'');};m.needsUpdate=true;stats.patched++;}
const GROUP=/^r1305-|^r2740-|^r1410-mob3d:|-3d-shared$/;
function scan(r,U){stats.scans++;for(const g of r.scene.children)if(GROUP.test(g.name||''))g.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material])if(m&&!done.has(m)&&kindOf(m))patch(m,U);});}
// 새로 선 몸은 처음 그려지기 전에 붙인다(그린 뒤에 붙이면 셰이더를 두 번 굽는다). 묶음 이름표가 바뀔 때만 훑는다
let sig=-1,late=0;function look(r){const U=values(r.T);if(!U)return;let q=0;for(const g of r.scene.children)if(GROUP.test(g.name||''))q=Math.imul(q^(g.id|0)+g.children.length,16777619);if(q===sig&&++late<30)return;sig=q;late=0;scan(r,U);}
const MARK={};
function wrap(){try{const r=three(),gl=r?.renderer;if(!gl||gl.r4050===MARK||typeof gl.render!=='function')return;const base=gl.render;
 gl.render=function(scene,...a){if(on&&scene===three()?.scene)try{look(three());}catch(e){fail(e);}return base.call(this,scene,...a);};gl.r4050=MARK;}catch(e){fail(e);}}
wrap();setInterval(wrap,500);
/** 타격 빛 넣기: 바닥 자리(x,y)·높이·닿는 거리·빛깔. 빛깔이 0 이면 끔 */
function strike(x,y,h,r,c){if(!shared)return false;const k=on&&[x,y,h,r,...c].every(Number.isFinite)&&Math.max(...c)>0;shared.r4052P.value.set(k?x:0,k?h:0,k?y:0,k?r:0);shared.r4052C.value.set(...(k?c:[0,0,0]));return k;}
/** 화면에 덮이는 색(0~1 세 값)과 세기: 몸에서만 되돌린다. 세기 0 이면 아무 일도 안 한다 */
function undo(c,a){if(!shared)return false;const k=on&&Array.isArray(c)&&c.length===3&&c.every(Number.isFinite)&&Number.isFinite(a)&&a>0,l=k?.3*c[0]+.59*c[1]+.11*c[2]:0,d=k?c.map(v=>v-l):[0,0,0];shared.r4053K.value.set(...d,k?Math.min(.6,a):0);shared.r4053M.value.set(1/Math.max(.001,-Math.min(...d)),1/Math.max(.001,...d),k?RULE.top:0);/* 아주 어둡거나 밝은 곳은 색이 덜 덮인다(브라우저의 색 섞기 식) */return k;}
function set(v){on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}strength();return on;}
window.__STORYWORLD_ACTOR_LIGHT_R4050__=Object.freeze({revision:REV,on:()=>on,set,strike,undo,pure:Object.freeze({RULE,low,plant,kindOf,/* 재 볼 때만 */values:()=>shared}),inspect:()=>({revision:REV,on,ready:!!shared,broken,stats:{...stats},lastError,GPUVerified:false})});
})();
