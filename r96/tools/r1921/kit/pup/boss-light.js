/* R1590 보스의 빛 — 원화의 후광(타오르는 해)을 그대로 뜬 그림이 손끝과 머리 뒤에서 번져 나간다. 코드로 그린 원이나 선은 쓰지 않는다 */
(function(root){
'use strict';
const VS='attribute float aA;attribute float aB;varying vec2 vU;varying float vA;varying float vB;void main(){vU=uv;vA=aA;vB=aB;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS=`varying vec2 vU;varying float vA;varying float vB;uniform sampler2D map;uniform vec4 uR;uniform vec3 uDye;
void main(){vec4 t=texture2D(map,mix(uR.xy,uR.zw,vU));vec2 d=vU-.5;float r=length(d)*2.;float a=smoothstep(.10,.60,t.a)*vA*smoothstep(1.02,.86,r);
if(a<.004)discard;float l9=dot(t.rgb,vec3(.36,.46,.18));vec3 c=mix(t.rgb*vec3(1.30,1.10,.82)*(1.+vB),vec3(1.,.82,.46)*(.55+1.1*l9)*(1.+vB),.6)*uDye;/* 게임의 한지빛 거르개를 지나도 금빛으로 남게 */gl_FragColor=vec4(min(c,vec3(1.)),a);
#ifdef ENC9
gl_FragColor.rgb=mix(gl_FragColor.rgb*12.92,1.055*pow(max(gl_FragColor.rgb,vec3(0.)),vec3(.41666))-.055,step(.0031308,gl_FragColor.rgb));
#endif
#include <colorspace_fragment>
gl_FragColor.rgb*=gl_FragColor.a;}`;
function light(T,A,X,map,o={}){const D=X.suns;if(!D)return null;const N=8,idx=[];for(let i=0;i<N;i++){const a=i*4;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
 const g=new T.BufferGeometry(),P=new T.BufferAttribute(new Float32Array(N*12),3),K=new T.BufferAttribute(new Float32Array(N*4),1),B=new T.BufferAttribute(new Float32Array(N*4),1),U=new Float32Array(N*8);for(const a of [P,K,B])a.setUsage(T.DynamicDrawUsage);for(let i=0;i<N;i++)U.set([0,0,1,0,0,1,1,1],i*8);g.setAttribute('position',P);g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('aA',K);g.setAttribute('aB',B);g.setIndex(idx);
 const mt=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{map:{value:map},uR:{value:new T.Vector4(...D.uv)},uDye:{value:new T.Vector3(1,1,1)}},transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,toneMapped:false});if(o.enc)mt.defines={ENC9:1};
 const m=new T.Mesh(g,mt);m.frustumCulled=false;m.renderOrder=5;m.visible=false;const live=[],v=new T.Vector3(),rt=new T.Vector3(),up=new T.Vector3(),vw=new T.Vector3();let clip=null,pt=-1,done=0,hot=0;
 const ez=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
 return {mesh:m,live,reset(){live.length=0;clip=null;hot=0;},get hot(){return hot;},
 update(dt,yaw,sc,dead){const c=A.cur,el=.314;vw.set(Math.sin(yaw)*Math.cos(el),Math.sin(el),Math.cos(yaw)*Math.cos(el));rt.set(Math.cos(yaw),0,-Math.sin(yaw));up.crossVectors(vw,rt);
  if(c!==clip||A.t<pt-.05){clip=c;done=0;}pt=A.t;const q=c&&(D.clips[c.name]||D.clips[c.base])||[];q.forEach((e,i)=>{if(done>>i&1||A.t<e.t||A.t>e.t+.3||live.length>=N)return;done|=1<<i;live.push({e,t:0,b:A.bones[e.b],r:e.r||0,p:new T.Vector3()});});
  const mm=c&&c.m,w=dead>=0?Math.max(0,1.2-dead*1.5):mm&&mm.hit?(A.t<mm.hit?.10+.75*Math.max(0,Math.min(1,A.t/mm.snap))**2:.10+1.25*Math.exp(-(A.t-mm.hit)*5.5)):.10;hot+=(w-hot)*(1-Math.exp(-dt*(w>hot?16:9)));
  K.array.fill(0);for(let i=live.length-1;i>=0;i--){const s=live[i];s.t+=dt;if(s.t>s.e.life)live.splice(i,1);}
  live.forEach((s,i)=>{const e=s.e,u=s.t/e.life,k=ez(u*1.15),S=(e.s0+(e.s1-e.s0)*k)*sc*.5,ro=s.r+(e.w||.5)*k;if(s.b&&(!e.stay||s.t<=dt)){v.fromArray(e.p||[0,0,0]).applyMatrix4(s.b.matrixWorld);s.p.copy(v);}v.copy(s.p).addScaledVector(vw,(e.z??.3)*sc);if(e.mv){const q=ez(u*1.05)*sc;v.addScaledVector(rt,e.mv[0]*q).addScaledVector(up,e.mv[1]*q);}/* 손끝에서 맞는 이 쪽으로 밀려 나간다 */const al=(e.a??.5)*Math.min(1,s.t/.03)*Math.pow(1-u,e.fd??1.35),cs=Math.cos(ro)*S,sn=Math.sin(ro)*S,sq=e.sq||1,dc=Math.cos(e.dir||0),ds=Math.sin(e.dir||0);
   for(let j=0;j<4;j++){const x=j&1?1:-1,y=j&2?1:-1,a0=(x*cs-y*sn)*sq,b0=x*sn+y*cs,a=a0*dc-b0*ds,b=a0*ds+b0*dc,z=(i*4+j)*3;P.array[z]=v.x+rt.x*a+up.x*b;P.array[z+1]=v.y+rt.y*a+up.y*b;P.array[z+2]=v.z+rt.z*a+up.z*b;K.array[i*4+j]=al;B.array[i*4+j]=.35*(1-u);}});
  m.visible=live.length>0;P.needsUpdate=K.needsUpdate=B.needsUpdate=true;const uu=A.mesh.material.userData.u9;if(uu)uu.uHot9.value=hot;}};}
Object.assign(root.BOSS_FX_R1590||(root.BOSS_FX_R1590={}),{light});
})(typeof window!=='undefined'?window:globalThis);
