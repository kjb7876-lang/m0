/* nightglass-afterstrike v1.1.0 (https://github.com/kevintngo/nightglass-afterstrike) — 11 procedural Three.js attack effects.
 * MIT License
 * 
 * Copyright (c) 2026 Kevin Ngo
 * 
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * 
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 * 
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 * R1496: 스토리월드 완전 3D 기술 이펙트로 씀. 원본 source/iii/fx·source/fx 를 rolldown 으로 묶음(three 는 window.__R1496_THREE__ = 게임의 three r186). 소리(synth) 는 쓰지 않음.
 */
(function(){var e=Object.create,t=Object.defineProperty,n=Object.getOwnPropertyDescriptor,r=Object.getOwnPropertyNames,i=Object.getPrototypeOf,a=Object.prototype.hasOwnProperty,o=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports),s=(e,i,o,s)=>{if(i&&typeof i==`object`||typeof i==`function`)for(let c of r(i))!a.call(e,c)&&c!==o&&(s=n(i,c),t(e,c,{get:s&&s.get&&!s.configurable?s.get:()=>i[c],enumerable:!s||s.enumerable}));return e},c=/* @__PURE__ */ ((n,r,a)=>(a=n==null?{}:e(i(n)),s(t(a,`default`,{value:n,enumerable:!0}),n)))((/* @__PURE__ */ o(((e,t)=>{let n=window.__R1496_THREE__;if(!n)throw Error(`three not ready`);t.exports=n})))(),1),l={"blade.frag":`#include "shade"
varying vec3 worldP,worldN;
varying vec2 tex;
uniform float phase,alpha,ignite;
void main(){
 if(worldP.y<=.0&&uReflecting>.0)discard;
 vec3 N=normalize(worldN);
 vec3 V=normalize(cameraPosition-worldP);
 if(dot(N,V)<0.)N=-N;
 vec3 R=reflect(-V,N);
 float x=phase>1.5&&phase<2.5?tex.x:1.-tex.x;
 float t=tex.y;
 float aa=clamp(fwidth(x)*.526,.0,.14);
 vec4 scratch=grain(vec2(x*1.21,t*.295));
 float f=t*11.54-uTime*2.46+phase*4.14+x*2.172;
 float spectrum=.5+.5*sin(f+.391*sin(2.7*f));
 vec3 lime=vec3(.887,1.661,.209),grape=vec3(.481,.139,1.166);
 vec3 color=mix(grape,lime,smoothstep(.13,.831,spectrum));
 color+=vec3(.079,.381,.471)*fall(spectrum-.53,.162);
 float g=pow(sat(.5+.5*R.y),4.);
 float stripe=smoothstep(.426,.83,scratch.y);
 vec3 body=mix(vec3(.003,.004,.008),vec3(.036,.041,.068),.597*scratch.y+.297*stripe);
 body+=vec3(.091,.124,.157)*g;
 body+=vec3(.234,.283,.348)*fall(R.y-.148,.089)*(.25+.75*scratch.g);
 body+=vec3(.531,.761,.916)*spot(R,uSun,.311)*2.86;
 body+=vec3(.267,.336,.373)*p5(1.-sat(dot(N,V)));
 float outer=fall(x-.093,.041+aa)*(.047/(.041+aa))+.126*fall(x-.102,.131);
 float steel=(fall(x-.18,.012+aa)+.53*fall(x-.91,.017+aa))*.017/(.014+aa);
 float hair=fall(x-.367,.012+aa)+.284*fall(x-.64,.013+aa);
 float streak=pow(sat(.53+.47*cos(51.*x-2.7*t+phase)),13.);
 float hot=.551+1.291*pow(.5+.5*cos(13.11*t-uTime*6.72+phase),4.);
 body*=.292+.217*streak+.391*scratch.x;
 body*=.219+.657*pow(sat(.5+.5*R.x),3.);
 body*=.611+.372*smoothstep(.5,.869,x);
 body+=.087*vec3(.27,.31,.33)*smoothstep(.562,.891,x);
 body+=.031*color*streak*stripe;
 body+=steel*vec3(.673,.752,.782)*(.26+g+stripe)+hair*.099;
 body+=color*uGain*outer*hot*(2.037+ignite*2.593);
 body+=color*ignite*fall(t-.03,.18)*.461;
 put(body,alpha);
}
`,"brine.frag":`#include "shade"
varying vec3 localP,worldP,worldN;
varying vec2 tex;
varying vec4 meta;
void main(){
 float age=uFrame-mix(meta.x,meta.y,tex.y);
 if(age<-.5)discard;
 vec2 uv=localP.xz;
 vec4 grain0=grain(uv*.281);
 vec4 grain1=grain(uv*1.623);
 float w=2.*tex.x-1.;
 float front=smoothstep(-.5,.02,age);
 float raise=smoothstep(-1.,3.5,uFrame-mix(meta.z,meta.w,tex.y));
 float d=abs(w+(grain0.r-.5)*.311+(grain1.g-.5)*.275);
 float wet=d/(.058+.327*grain0.b+.113*grain1.a+.283*raise+.114*fall(age,2.));
 float edge=1.-smoothstep(.439,1.241,wet);
 float dotty=smoothstep(.529,.762,.611*grain1.x+.223*grain1.a+.166*grain0.g)*(1.-smoothstep(.23,1.,d));
 float mask=sat(edge+.7*dotty+.29*(1.-smoothstep(.07,.9,d)));
 float streak=grain(vec2(w*1.132+grain1.g*.025,tex.y*.21)).g;
 vec3 c=mix(vec3(.002,.006,.068),vec3(.015,.071,.661),.7*grain0.g+.162*streak);
 c+=vec3(.031,.092,.392)*streak*streak;
 c+=vec3(.47,.613,.992)*spp(smoothstep(.56,.86,grain1.b*.6+.4*grain1.w));
 c+=vec3(.21,.48,.96)*fall(1.-wet,.111)*streak;
 c*=.68+.32*shadow(worldP,vec3(0.,1.,0.));
 put(c,mask*front);
}
`,"dust.frag":`#include "shade"
varying vec2 tex;
varying vec4 paint;
varying vec3 tags;
varying float alt;
void main(){
 float r2=dot(tex,tex);
 if(r2>1.||paint.a<.0001||alt<-.04)discard;
 float t=tags.z,id=tags.y;
 vec3 c=paint.rgb;
 float alpha=paint.a;
 if(tags.x==1.){
  vec2 q=rot(tex,id*17.+t*.51)+vec2(id);
  float a=grain(q*.224+vec2(t*.036,id)).x;
  float n=grain(q*.521+a*.17).b;
  alpha*=smoothstep(.18,.77,a*.61+n*.41)*pow(1.-r2,1.91);
  c*=.67+n*.53;
 }else if(tags.x==2.){
  float glint=fall(length(tex+vec2(.27,-.38)),.36);
  float rim=smoothstep(.23,.87,r2);
  c*=.19+.31*rim+glint*2.63+.46*smoothstep(.12,.52,tex.y);
  alpha*=(.48+rim*.42+glint*.39)*(1.-smoothstep(.62,1.,r2));
 }else{
  c+=vec3(.65,.41,.19)*max(0.,1.-4.*r2);
  alpha*=(1.-r2)*(1.-.39*t)*(.8+.2*sin(id*131.+t*9.));
  c*=uGain;
 }
 put(c,sat(alpha));
}
`,"dust.vert":`attribute vec4 origin,startV,style,hue;
attribute vec3 dynamics;
varying vec2 tex;
varying vec4 paint;
varying vec3 tags;
varying float alt;
void main(){
 float age=(uFrame-origin.w)/24.;
 float t=age/startV.w;
 if(t<0.||t>=1.){
  gl_Position=vec4(-2.,-2.,-2.,1.);
  return;
 }
 vec3 v=startV.xyz;
 float g=dynamics.x;
 float d=dynamics.y;
 float T=d<.002?age:(1.-exp(-d*age))/d;
 float y=origin.y+v.y*age-g*.5*age*age;
 float speedY=v.y-g*age;
 if(y<.0&&dynamics.z>.0){
  float speed=sqrt(max(.0,v.y*v.y+2.*g*max(origin.y,0.)));
  float dt=max(0.,age-(v.y+speed)/max(.00001,g));
  speed*=dynamics.z;
  y=speed*dt-.5*g*dt*dt;
  speedY=speed-g*dt;
 }
 vec3 p=vec3(origin.x+v.x*T,y,origin.z+v.z*T);
 vec4 world=modelMatrix*vec4(p,1.);
 alt=p.y;
 vec4 center=viewMatrix*world;
 vec3 vel=(modelViewMatrix*vec4(v.x*exp(-age*d),speedY,v.z*exp(-age*d),0.)).xyz;
 vec2 dir=normalize(vel.xy+vec2(.0001));
 float r=style.x;
 float stretch=min(r*11.,length(vel.xy)*style.y);
 float fade=1.-smoothstep(.49,1.,t);
 float mode=style.z;
 if(mode==1.){
  fade=smoothstep(.0,.121,t)*(1.-smoothstep(.11,1.,t));
  dir=vec2(1.,0.);
  r*=.43+t*.93;
 }else if(mode==2.){
  r*=1.-.38*t;
 }else{
  r*=.65+.35*fade;
 }
 if(mode!=1.&&y<0.)fade=0.;
 center.xy+=position.xy.x*dir*(r*uWorldScale+stretch)+position.y*vec2(-dir.y,dir.x)*r*uWorldScale;
 gl_Position=projectionMatrix*center;
 tex=position.xy;
 paint=vec4(hue.rgb,hue.w*fade);
 tags=vec3(mode,style.w,t);
}
`,"fin.frag":`#include "shade"
varying vec3 localP,worldP,worldN;
varying vec2 tex;
void main(){
 if(worldP.y<0.&&uReflecting>.5)discard;
 vec3 N=normalize(worldN),V=normalize(cameraPosition-worldP);
 if(dot(N,V)<0.)N=-N;
 float d=sat(tex.y);
 vec2 uv=localP.xz+localP.y*vec2(.731,.428);
 vec4 a=grain(vec2(uv.x*.173,uv.y*.814));
 vec4 g=grain(uv*1.049);
 float edge=p5(1.-sat(dot(N,V)));
 float ndl=dot(N,uSun);
 vec3 R=reflect(-V,N);
 float vein=fall(a.y+.192*g.z-.403,.017)*.228;
 float l=.089+.511*sat(d)+.49*sat(ndl)+.164*edge;
 l*=.64+.34*sat((N.y+N.z)*1.36);
 vec3 dark=vec3(.0003,.004,.061);
 vec3 c=mix(dark,vec3(.009,.118,1.539),l*l);
 c*=.416+.87*a.g;
 c+=vec3(.09,.341,1.07)*(.05+.89*d)*pow(sat(R.y),3.8);
 c+=vec3(.14,.207,.26)*fall(dot(N,normalize(vec3(.8,.5,-.5))),.161)*d;
 c+=vec3(.071,.167,.311)*(vein+.43*smoothstep(.671,.85,g.r)*g.a);
 c+=vec3(.318,.609,1.231)*(.085+.432*edge)*d;
 c+=vec3(.233,.427,.841)*sat(R.y)*.382*(1.-d*.42);
 c+=vec3(.44,.516,1.)*.081*smoothstep(.661,.818,g.b+g.a*.18);
 c+=vec3(1.64,2.59,3.41)*spot(R,uSun,.261);
 c+=vec3(.256,.649,1.)*fall(d-.931,.084)*smoothstep(.12,.79,dot(N,V));
 float line=1.-smoothstep(.006,.047,min(1.-tex.x,tex.x));
 c+=line*vec3(.18,.53,1.03)*(.13+.51*d);
 c*=.561+.439*shadow(worldP,N);
 put(c,1.);
}
`,"flare.frag":`#include "shade"
varying vec2 tex;
varying vec3 worldP;
uniform vec3 tint;
uniform float strength,rays,spin;
void main(){
 if(worldP.y<-.02&&uReflecting>.5)discard;
 vec2 p=rot(tex,spin);
 float d=length(p);
 float line=.12*fall(p.y,.012)*fall(p.x,.484)+.09*fall(p.x,.017)*fall(p.y,.245);
 float flare=(.02/(.019+254.*d*d)+.039*fall(d,.354)+.293*fall(d,.093))*strength;
 flare+=rays*line*strength;
 put(uGain*(tint*flare+max(0.,flare-1.)*vec3(.178,.185,.183))*(1.-smoothstep(.67,1.,d)),1.);
}
`,"flare.vert":`varying vec2 tex;
varying vec3 worldP;
void main(){
 vec4 pos=modelMatrix*vec4(0.,0.,0.,1.);
 worldP=pos.xyz;
 vec4 p=viewMatrix*pos;
 p.xy+=position.xy*length(modelMatrix[0].xyz);
 gl_Position=projectionMatrix*p;
 tex=position.xy;
}
`,"jet.frag":`#include "shade"
varying vec3 worldP;
varying vec2 tex;
varying float turbulence;
uniform float rise,phase,radius,peak,burst;
void main(){
 vec3 N=normalize(cross(dFdx(worldP),dFdy(worldP)));
 vec3 V=normalize(cameraPosition-worldP);
 if(dot(V,N)<0.)N=-N;
 vec3 rp=relativePoint(worldP);
 vec2 uv=rp.xz+vec2(.09,.337)*rp.y;
 vec4 a=grain(uv*.681+vec2(.206,-.55)*(uTime+phase));
 vec4 b=grain(uv*1.637+vec2(.058,.218)*uTime+.126*a.gb);
 float g=.34*a.b+.33*b.y+.33*a.r;
 float dissolve=turbulence*.69+g*.31-.383*burst;
 if(dissolve<.106||rp.y<.0)discard;
 N=normalize(N+vec3(a.xy-.5,b.y-.5)*.49);
 float edge=pow(1.-sat(dot(N,V)),2.);
 float caustic=fall(turbulence-.473,.02)*.43+.84*fall(g-.569,.039);
 vec3 R=reflect(-V,N);
 float gap=pow(sat(.47+.46*R.y),3.);
 vec3 sky=mix(vec3(.083,.019,.027),vec3(.471,.167,.207),turbulence);
 vec3 col=sky*(.41+.72*g)+vec3(.152,.091,.144)*gap;
 col+=vec3(.818,.472,.52)*(edge*(.463+1.171*g)+.221*caustic*caustic);
 col+=vec3(1.75,1.21,1.242)*smoothstep(.629,.791,.59*g+.41*b.w);
 col+=vec3(.914,.611,.541)*(1.14*fall(tex.y,.106)+.44*fall(tex.y-.907,.103))*a.b;
 col+=vec3(2.98,2.338,1.661)*spot(R,uSun,.3);
 col+=vec3(.614,.432,.581)*spot(R,normalize(vec3(-.34,.267,.77)),.35);
 col*=uGain*mix(1.,.263,uReflecting);
 float alpha=sat(.064+.668*edge+.482*caustic+.228*turbulence+.211*gap);
 put(col,alpha*smoothstep(.008,.229,rise));
}
`,"jet.vert":`uniform float rise,phase,radius,peak,burst;
varying vec3 worldP;
varying vec2 tex;
varying float turbulence;
void main(){
 tex=uv;
 float phi=uv.x*TAU;
 float t=uv.y,age=uTime+phase;
 vec2 side=vec2(cos(phi),sin(phi));
 float q=grain(side*.104+vec2(age*.201,t*.517-age*.391)).x;
 float j=grain(side*.233+vec2(age*.164,t*1.216-age*.873)).b;
 float k=grain(side*.071+vec2(age*.236,t*.363-age*.271)).g;
 turbulence=.39*q+.37*j+.24*k;
 float current=sin(17.*t-age*13.+phase);
 float cap=sqrt(max(.0,1.-spp(smoothstep(.894,1.,t))));
 float flux=.579+.53*q+.199*j+.092*current;
 flux+=.593*exp(-t*12.)+.371*fall(t-.877,.123);
 flux+=.178*sin(4.*phi+phase+age*3.51+t*12.31)+burst*.317*sin(6.*phi+phase+t*7.);
 flux+=.209*fall(q-.773,.162)*sin(13.*phi+t*17.+phase);
 float r=radius*flux*cap*(.612+.389*rise);
 vec2 p=side*r;
 p+=vec2(sin(13.*t-3.5*age),cos(11.26*t+age*3.14))*.048*t;
 p+=vec2(sin(phase*2.1-age),.744)*t*t*burst*.61;
 float y=peak*t*rise-.031;
 y+=(.23*(q-.42)+.264*(k-.51)+.081*(j-.5))*sat(t*4.)*rise;
 vec3 pos=vec3(p.x,y,p.y);
 worldP=(modelMatrix*vec4(pos,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
}
`,"lake.frag":`#include "shade"
#include "pond"
uniform highp sampler2D mirrorMap;
uniform mat4 mirrorPV;
varying vec3 worldP,localP,waves;
float ring(vec2 p,float n,float speed,float noise){
 float age=max(0.,n)/24.;
 float radius=speed*age;
 float d=length(p)-radius+noise*(.014+.039*age);
 float glint=fall(d,.014+.032*age)+fall(d,.036+.058*age)*.358+fall(d,.157)*.163;
 return glint*band(.0,.031,.337,1.233,age)*max(.04,1.-.467*age);
}
float foam(vec2 p,float age,float size,float n){
 float d=length(p);
 float dt=max(.0,age)/24.;
 float r=size*(.42+1.61*dt);
 float edge=fall(d-r+n*.179,.076+size*.093+.081*dt);
 return edge*band(.0,.041,.11,1.172,dt);
}
void main(){
 vec3 P=worldP,V=normalize(cameraPosition-P);
 vec2 p=localP.xz;
 float t=uTime;
 vec4 a=grain(p*vec2(.059,.227)+t*vec2(.009,.011));
 vec4 b=grain(p*vec2(.26,.631)+vec2(-.032,.041)*t+.031*a.rb);
 vec4 c=grain(p*vec2(.413,1.781)+vec2(.028,-.079)*t);
 float h=.544*a.r+.32*b.b+.136*c.y;
 vec2 w=vec2(a.b-.48,b.r-.5)+.63*(c.gb-.5)+.53*(b.gb-.5);
 vec3 ripple=disturb(p);
 vec3 N=normalize(vec3(.097*w.x-ripple.x*.543,1.,.193*w.y-ripple.y*.426));
 vec3 R=reflect(-V,N);
 float x=sat(dot(V,N));
 float fres=.094+.906*pow(1.-x,4.6);
 float dusk=1.-smoothstep(-15.27,4.36,localP.z+.731*(h-.5));
 float back=sat(.513+p.x*.030);
 vec3 high=mix(vec3(.146,.113,.211),vec3(.313,.211,.248),back);
 vec3 low=mix(vec3(.005,.004,.013),vec3(.012,.007,.018),back);
 vec3 col=mix(low,high,pow(dusk,1.41));
 col*=.634+.561*h+.526*w.y;
 col+=vec3(.039,.028,.058)*fres*(.511+.74*h);
 col+=vec3(.221,.138,.092)*spot(R,normalize(vec3(.661,.384,-.78)),.31)*(.433+.468*w.y);
 col+=vec3(.251,.147,.087)*spot(R,uSun,.22);
 vec4 proj=mirrorPV*vec4(P.x,0.,P.z,1.);
 vec2 uv=proj.xy/max(.001,proj.w)*.5+.5;
 uv+=N.xz*vec2(.159,.088)+.0081*(c.br-.5);
 vec4 refl=texture2D(mirrorMap,uv);
 float border=smoothstep(.0,.023,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
 float mirror=sat(refl.a)*border*uIntegrated;
 col=col*(1.-.954*mirror)+refl.rgb*border*(.293+.964*fres);
 float turbulence=2.*a.r+.75*b.z+.45*c.g-1.52;
 float sonar=ring(p-first,uFrame-13.,6.22,turbulence)+ring(p-second,uFrame-42.,4.73,turbulence);
 float residue=0.,punch=0.;
 for(int i=0;i<7;i++){
  vec2 d=p-pools[i].xy;
  float age=uFrame-pools[i].z;
  float end=uFrame-pools[i].w;
  float pulse=band(.0,2.284,-pools[i].z+pools[i].w,pools[i].w-pools[i].z+7.,age);
  float base=fall(length(d)-.267-.055*turbulence,.158);
  residue+=pulse*(base*.573+.159*fall(length(d)-.517,.081))*smoothstep(.211,.887,h);
  residue+=foam(d,age,.491,turbulence)+foam(d,end,.782,turbulence);
  punch+=pulse*fall(length(d),.641);
 }
 float shock=foam(p-crash,uFrame-96.,1.977,turbulence);
 shock+=.78*foam(p-crash,uFrame-101.,1.483,turbulence);
 shock+=.41*foam(p-crash,uFrame-115.,1.14,turbulence);
 float froth=(residue+.89*shock)*smoothstep(.441,.793,.311*b.x+.141*c.w+.309*a.g+.237*c.b);
 vec3 glint=vec3(1.84,.946,.414)*(2.651*sonar*(.883+.288*turbulence)+.128*fall(abs(ripple.z),.021)*sonar);
 glint+=vec3(1.737,.881,.932)*froth*.779;
 glint+=vec3(.551,.143,.097)*(.123*punch+.076*shock);
 glint+=vec3(1.092,.831,.893)*pow(sat(dot(N,normalize(vec3(.041,.961,.337)))),39.)*min(.24,.439*abs(ripple.y));
 glint+=irradiance(P,N,V,.261,1.66)*.123;
 if(uIntegrated<.5){
  float alpha=sat(length(glint)*2.414+fres*length(ripple)*3.814);
  if(alpha<.011)discard;
  put(glint/max(.018,alpha)*uGain,alpha);
 }else put(mix(col+glint*uGain,uHaze,smoothstep(31.,51.5,length(p))),1.);
}
`,"lake.vert":`#include "pond"
varying vec3 worldP,localP;
varying vec3 waves;
void main(){
 localP=position;
 waves=disturb(position.xz);
 localP.y=waves.z*uIntegrated+.007;
 worldP=(modelMatrix*vec4(localP,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
}
`,"mesh.vert":`varying vec3 localP,worldP,worldN;
varying vec2 tex;
varying vec4 meta;
#ifdef USE_ATTR
attribute vec4 data;
#endif
void main(){
 tex=uv;
 localP=position;
 vec4 p=vec4(position,1.);
 vec3 n=normal;
 meta=vec4(1.);
 #ifdef USE_ATTR
 meta=data;
 #endif
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 n=mat3(instanceMatrix)*n;
 #endif
 worldP=(modelMatrix*p).xyz;
 worldN=normalize(vec3(vec4(normalMatrix*n,0.)*viewMatrix));
 gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
}
`,"metal.frag":`#include "shade"
varying vec3 localP,worldP,worldN;
varying vec2 tex;
varying vec4 meta;
uniform vec3 albedo,hot;
uniform float rough,metalness,heat,wear,edgeGlow,cut,filigree;
float medal(vec2 st){
 vec2 uv=fract(st)-.5;
 float q=length(uv);
 float a=atan(uv.y,uv.x);
 float petal=.186+.057*cos(6.*a);
 return fall(q-.418,.034)+.64*fall(q-.34,.018)+.92*fall(q-petal,.033)+.75*fall(q,.066);
}
void main(){
 if(uReflecting>.5&&worldP.y<-.014)discard;
 vec3 V=normalize(cameraPosition-worldP);
 vec3 N=normalize(worldN);
 if(dot(N,V)<0.)N=-N;
 vec3 coordP=localP;
 vec2 p=coordP.xy+coordP.z*vec2(.576,-.821);
 vec4 a=grain(p*.319),b=grain(p*1.47+vec2(.031));
 float patina=smoothstep(.53,.82,a.x*.57+b.b*.43)*wear;
 float grainH=dot(a,vec4(.32,.18,.14,.093))+.16*b.w+.11*b.y;
 float dull=clamp(.51+a.g*.51+b.w*.3,0.,1.6);
 vec3 base=albedo*mix(1.,dull-.16*patina,wear);
 base=mix(base,vec3(.044,.123,.101),patina*.58);
 float r=rough;
 float edge=edgeGlow;
 float ember=0.;
 float occlusion=1.;
 if(filigree>.01){
  float phi=atan(localP.x,localP.z);
  float h=localP.y;
  vec4 bronze=grain(vec2(phi*.324,h*.372));
  float age=smoothstep(.523,.776,.63*bronze.x+.37*a.g);
  base=mix(base,vec3(.056,.121,.098),age*.846);
  base*=.673+.52*b.b+.176*bronze.a;
  r+=age*.081;
  float scroll=medal(vec2(phi*42./TAU,(h-1.407)/.169))*band(1.414,1.425,1.57,1.58,h);
  vec2 key=vec2(fract(phi*63./TAU),fract((h-.421)*7.18));
  vec2 cell=abs(key-.5);
  float lines=fall(max(cell.x,cell.y)-.359,.069)+fall(max(cell.x,cell.y)-.167,.071);
  lines*=band(.43,.455,.684,.708,h);
  float ridge=scroll+lines*.62;
  grainH+=ridge*.72;
  base*=.95+ridge*.47;
  occlusion*=1.-.42*max(band(.382,.425,.71,.766,h),band(1.37,1.405,1.58,1.61,h));
  occlusion*=.31+.69*smoothstep(.08,.27,h);
 }
 vec3 dx=dFdx(worldP),dy=dFdy(worldP);
 vec3 a1=cross(dy,N),a2=cross(N,dx);
 float det=dot(dx,a1);
 vec3 grad=sign(det)*(dFdx(grainH)*a1+dFdy(grainH)*a2);
 N=normalize(N-grad*(.00762*wear*uWorldScale/max(abs(det),1e-7)));
 r=clamp(r+wear*((a.g-.45)*.19+patina*.31),.105,.72);
 vec3 R=reflect(-V,N);
 float facing=sat(dot(V,N));
 float sun=shadow(worldP,N);
 vec3 F=mix(vec3(.047),base,metalness);
 float rim=p5(1.-facing);
 F+=rim*(1.-F);
 float ndl=sat(dot(uSun,N));
 vec3 sky=env(R,r);
 sky+=vec3(.214,.174,.144)*(.52+1.4*spot(R,normalize(vec3(.33,.24,1.)),.614));
 sky*=.66+.34*sun;
 vec3 baseLight=mix(uBounce,uSky,.44+.49*N.y)+uKey*ndl*sun;
 if(uStage==0.||uStage==4.){
  float reflectShade=smoothstep(-.355,.692,R.y-.26*R.z);
  sky*=.135+.92*reflectShade;
  sky+=vec3(.682,.695,.695)*spot(R,normalize(vec3(-.716,.516,.238)),.283)*2.65;
  sky+=vec3(.613,.416,.183)*spot(R,normalize(vec3(.891,.263,.758)),.216)*1.248;
  sky+=vec3(.128,.183,.196)*fall(R.y-.293,.085)*(.44+grainH);
 }
 vec3 c=baseLight*base*(1.-metalness*.944)+F*sky*(1.-.57*r);
 if(uStage==0.)c*=.583;
 c+=spec(N,V,uSun,r)*F*ndl*uKey*sun*.25;
 c+=irradiance(worldP,N,V,r,1.8)*(.091+base*.731);
 c*=occlusion;
 #ifdef SPIKE
 float d=sat(-localP.y/2.05);
 float h=smoothstep(.85-heat*.43,1.01-heat*.091,d+a.r*.091-.046);
 ember=heat*(.009+5.86*h*h+.096*rim);
 #endif
 #ifdef LINK
 ember=meta.x*(.832+rim*1.61+grainH);
 #endif
 #ifdef DISC
 float q=length(localP.xy);
 float sheen=spot(R,normalize(vec3(-.31,.84,.7)),.143);
 c=vec3(.001,.001,.005)+vec3(.003,.001,.002)*(grainH+rim)+vec3(.061,.066,.107)*sheen+
     vec3(.17,.135,.071)*fall(q-.746,.021);
 float ring=fall(q-.746,.012)+fall(q-.679,.0027)*.07;
 ember+=ring*(.82+.26*sin(atan(localP.x,localP.y)*72.));
 #endif
 #ifdef NEEDLE
 float shaft=R.y+.3*R.x;
 c*=.18+.82*smoothstep(-.18,.44,shaft);
 c+=vec3(.41,.47,.57)*(.04+1.7*rim)+vec3(.52,.73,.92)*spot(R,normalize(vec3(-.43,.15,.61)),.313);
 c+=vec3(2.28,2.395,2.64)*fall(shaft-.44,.118);
 c+=vec3(.68,.236,.271)*fall(R.x+.64,.127);
 #endif
 ember+=heat*cut+edge*(.68+.52*rim+.37*grainH);
 c+=hot*ember*vec3(1.,.713,.491)*uGain;
 c+=vec3(.86,.479,.13)*spp(max(0.,ember-2.))*.184*uGain;
 #ifdef BELL
  c+=vec3(1.61,.956,.41)*spot(R,normalize(vec3(.746,.151,.691)),.252)*(.691+.32*grainH);
  c+=vec3(.118,.139,.164)*spot(R,normalize(vec3(-.637,.26,.91)),.142);
  c*=vec3(.749,.843,.837)*(.461+.532*smoothstep(.041,1.57,localP.y));
  c*=mix(1.,.136,uReflecting);
  if(relativePoint(worldP).y<-.026)discard;
 #endif
 put(fogged(c,worldP),1.);
}
`,pond:`uniform vec4 pools[7];
const vec2 crash=vec2(2.111,-.689);
const vec2 first=vec2(-.381,.147);
const vec2 second=vec2(1.25,-.24);
vec3 wake(vec2 d,float f,float speed,float amplitude,float freq,float damp){
 float r=length(d);
 float t=max(.0,f/24.);
 float x=r-t*speed;
 float width=.47+t*.817;
 float k=smoothstep(.0,.051,t)*exp(-damp*t)*amplitude*fall(x+.36*width,width);
 float wave=cos(x*freq);
 float slope=-sin(x*freq)*freq;
 return k*vec3(d/max(.118,r)*slope,wave);
}
vec3 disturb(vec2 p){
 vec3 a=wake(p-first,uFrame-13.,6.22,.036,11.,1.97);
 a+=wake(p-second,uFrame-42.,4.73,.029,14.,1.814);
 a+=wake(p-crash,uFrame-96.1,3.81,.199,6.41,2.053);
 a+=wake(p-crash,uFrame-106.,2.799,.151,8.73,2.563);
 a+=wake(p-crash,uFrame-121.,1.894,.058,13.446,2.42);
 a+=wake(p-vec2(.42,.718),uFrame+3.,1.793,.016,23.,2.845);
 a+=wake(p-vec2(-.37,.996),uFrame+.72,1.593,.02,26.,3.16);
 for(int i=0;i<7;i++){
  vec2 d=p-pools[i].xy;
  float t=uFrame-pools[i].z;
  float r=uFrame-pools[i].w;
  a+=wake(d,t,1.873,.044,15.217,2.973);
  a+=wake(d,r,2.147,.086,9.13,2.667);
 }
 return a;
}
`,"ripple.frag":`#include "shade"
varying vec2 tex;
varying vec3 worldP;
uniform float opacity,phase;
void main(){
 float twinkle=.77+.43*sin(14.31*tex.y+uTime*21.414+phase);
 vec3 col=vec3(2.713,1.27,.451)*uGain*(twinkle+.291);
 put(col,opacity*band(0.,.09,.81,1.,tex.y));
}
`,"scar.frag":`#include "shade"
varying vec2 tex;
varying vec3 worldP;
varying vec4 meta;
uniform vec3 tint;
uniform float intensity;
void main(){
 float front=(uFrame-meta.x)/max(meta.y,.01);
 float t=tex.y,edge=abs(tex.x*2.-1.);
 float extra=meta.z;
 vec2 p=vec2(t*6.,tex.x);
 vec4 ash=grain(relativePoint(worldP).xz*.44+meta.w);
 float w=mix(.12,.98,pow(1.-t,.72))*(.62+ash.x*.83);
 float f=(1.-smoothstep(front-.059,front+.014,t));
 float core=1.-smoothstep(.097,.287,edge/max(.036,w*extra));
 float lip=1.-smoothstep(.256,.521,edge/max(.036,w*extra));
 float thin=fall(edge,.093*extra*w+.006);
 float fringe=(1.-smoothstep(.0,.93,edge))*(.32+.68*ash.y);
 float heat=max(0.,intensity*(.14+1.16*ash.r+.33*ash.a)*(.33+.67*smoothstep(.063,.38,ash.g)));
 float coal=(.09+.91*smoothstep(.256,.71,ash.z))*(.79+.52*ash.a);
 vec3 c=vec3(.006,.004,.005)+uGain*tint*(heat*(core*coal+thin*1.714+.161*fringe));
 c+=max(0.,heat*thin-1.32)*vec3(1.,1.,.714)*uGain;
 float alpha=sat(lip*1.51+fringe*min(1.,heat)*.31)*f;
 put(c,alpha);
}
`,"seam.frag":`#include "shade"
varying vec2 tex;
varying vec3 worldP;
uniform float power;
void main(){
 float u=tex.x,v=tex.y;
 float edge=1.-abs(2.*u-1.);
 vec2 uv=vec2(v*7.13,u*.42);
 vec4 wet=grain(uv*.481+vec2(.0,uTime*.071));
 vec4 grain0=grain(vec2(uv.x*.651+wet.b*.019,uv.y*.143+uTime*.032));
 float wave=.62*grain0.g+.25*wet.r+.14*wet.a;
 float line=smoothstep(.66,.92,wave);
 float center=smoothstep(.24,.94,edge);
 float lip=fall(edge-.363,.054);
 vec3 col;
 if(uStage==2.){
   col=mix(vec3(.009,.051,.034),vec3(.074,.733,.541),.25+.64*wave);
   col+=vec3(.475,1.547,1.151)*(line*.63+lip*.62+center);
   col*=(.62+.7*grain0.x)*(.45+.66*smoothstep(.0,.78,edge));
 }else{
   vec3 a=vec3(.618,.183,1.46),b=vec3(.751,1.191,.184);
   float l=smoothstep(.28,.73,.47*wet.z+.52*grain0.b+.183*sin(16.*v+uTime*.821));
   col=mix(a,b,l);
   col=mix(col,vec3(.898,.945,1.),.76*fall(l-.47,.173));
   col*=.084+line*.752+lip*.533+wave*.473+center*1.19;
   col+=vec3(.173,.173,.23)*grain0.x;
 }
 if(uIntegrated<.5){
  float split=abs(u-.5+.048*(grain0.r-.5));
  float wall=fall(split-.329,.068)+.315*fall(split-.236,.119);
  float depth=.159+.89*wall+.27*wave+.144*line;
  col*=depth*(uStage==2.?.97:.84);
 }
 float end=smoothstep(0.,.067,min(v,1.-v));
 put(col*power*uGain*end*mix(.211,1.,smoothstep(.0,.34,edge)),1.);
}
`,shade:`uniform mat4 uShadowPV;
uniform highp sampler2D uShadowMap;
uniform float uShadow,uShadowPixel;
uniform vec2 uFog;
float shadow(vec3 P,vec3 N){
 if(uShadow<.01)return 1.;
 vec4 clip=uShadowPV*vec4(P+N*.012,1.);
 vec3 s=clip.xyz/clip.w*.5+.5;
 vec2 off=abs(s.xy-.5);
 float edge=1.-smoothstep(.43,.5,max(off.x,off.y));
 if(edge<=0.||s.z<.0||s.z>1.)return 1.;
 float z=s.z-(.00019+.0005*(1.-sat(dot(N,uSun))));
 float acc=0.;
 float a=hash(gl_FragCoord.xy)*6.28;
 vec2 o=vec2(sin(a),cos(a))*uShadowPixel*.48;
 for(int i=0;i<12;i++){
  acc+=step(z,texture2D(uShadowMap,s.xy+o*sqrt(float(i)+.65)).r);
  o=mat2(-.7374,-.6755,.6755,-.7374)*o;
 }
 return 1.-(1.-acc/12.)*edge*uShadow;
}
vec3 fogged(vec3 c,vec3 P){
 if(uIntegrated<.5)return c;
 float v=length(cameraPosition-P);
 float fog=smoothstep(uFog.x,uFog.y,v);
 fog=mix(fog,1.,.87*smoothstep(1.,16.,-P.y));
 return mix(c,uHaze,fog);
}
float spot(vec3 R,vec3 L,float radius){
 vec3 v=R-L;
 return 1./spp(1.+dot(v,v)/spp(radius));
}
vec3 env(vec3 R, float r){
 vec3 sky=mix(uBounce,uSky,smoothstep(-.125,.51,R.y));
 vec3 l=normalize(vec3(uSun.x,.33,uSun.z));
 vec3 rim=normalize(vec3(-1.,.41,-.2));
 sky+=uKey*(.52*spot(R,l,.82+r*.3)+.8*spot(R,uSun,.4+r*.7));
 sky+=uKey*spot(R,uSun,.047+.29*r)*(3.7/(r+.16));
 sky+=uSky*(.16+1.8*spot(R,rim,.56)+.27*fall(R.y-.08,.095+r*.14));
 sky+=vec3(.159,.119,.083)*spot(R,normalize(vec3(.83,.5,.32)),.36+r*.45);
 return sky;
}
float spec(vec3 N,vec3 V,vec3 L,float rough){
 vec3 H=normalize(L+V);
 float NoH=sat(dot(N,H));
 float a2=spp(rough*rough);
 float d=NoH*NoH*(a2-1.)+1.;
 return a2/(d*d+.000006);
}
vec3 irradiance(vec3 P,vec3 N,vec3 V,float rough,float shine){
 vec3 sum=vec3(0);
 for(int i=0;i<12;i++){
  vec4 s=uLights[i];
  if(s.w<=0.)continue;
  vec3 l=s.xyz-P;
  float d2=dot(l,l);
  float size=s.w*s.w;
  vec3 L=l*inversesqrt(d2+.00001);
  float att=size/(size+7.*d2)*sat(1.-d2/(size*5.));
  float light=.22+.78*sat(dot(N,L));
  light+=shine*sat(dot(N,L)+.13)*spec(N,V,L,max(.248,rough))*.21;
  sum+=uEnergy[i]*(att*light);
 }
 return sum*uGain;
}
void put(vec3 col,float alpha){
 gl_FragColor=vec4(max(col,vec3(0.)),alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`,shared:`uniform highp sampler2D uGrain;
uniform float uFrame,uTime,uGain,uReflecting,uStage,uWorldScale;
uniform mat4 uInverseRoot;
uniform float uIntegrated;
vec3 relativePoint(vec3 p){return (uInverseRoot*vec4(p,1.)).xyz;}
uniform vec3 uSun,uKey,uSky,uBounce,uHaze;
uniform vec4 uLights[12];
uniform vec3 uEnergy[12];
const float TAU=6.28318530718;
const float PI=3.14159265359;
float sat(float x){return clamp(x,0.,1.);}
float spp(float x){return x*x;}
float p5(float x){float t=x*x;return t*t*x;}
float band(float a,float b,float c,float d,float t){return smoothstep(a,b,t)*(1.-smoothstep(c,d,t));}
float fall(float x,float w){return exp(-spp(x/w));}
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
vec2 rot(vec2 p,float a){
 float s=sin(a),c=cos(a);
 return vec2(c*p.x-s*p.y,s*p.x+c*p.y);
}
vec4 grain(vec2 p){return texture2D(uGrain,p);}
float fb(vec2 p){return grain(p*.097).r;}
float grit(vec2 p){return grain(p*.23).a;}
float noise2(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return texture2D(uGrain,(i+f+.5)/512.).a;
}
float warp(vec2 p){return noise2(p)*.56+noise2(p*2.3+7.)*.29+noise2(p*5.2-9.)*.15;}
`,"surge.frag":`#include "shade"
varying vec3 worldP;
varying vec2 tex;
varying vec4 tint;
varying vec3 tags;
void main(){
 vec3 N=normalize(cross(dFdx(worldP),dFdy(worldP)));
 vec3 V=normalize(cameraPosition-worldP);
 float t=tags.x;
 vec2 uv=vec2(tex.x,tex.y*.63-.2*t)+tags.y;
 vec3 rp=relativePoint(worldP);
 vec4 g=grain(uv*.29+rp.xz*.059);
 vec4 foam=grain(uv*.711+g.xz*.078);
 float x=abs(tex.x*2.-1.);
 float f=.47*g.r+.18*foam.a+.24*foam.z+.11*g.y;
 float d=f-.181*x*x-.22*tex.y*tex.y-.381*t;
 if(d<.019||rp.y<.003)discard;
 float edge=1.-smoothstep(.024,.129,d);
 float a=(.49+.51*edge)*smoothstep(.016,.081,d)*(1.-smoothstep(.55,.99,t));
 float gloss=p5(1.-abs(dot(V,N)));
 float light=(.23+.55*g.y+.31*foam.r+.19*edge);
 vec3 c=tint.rgb*light;
 c+=vec3(.94,.99,1.37)*(gloss*.09+edge*.22+pow(sat(foam.b),6.)*2.32)*tags.z;
 c+=vec3(2.77,3.11,3.64)*spot(reflect(-V,N),uSun,.29);
 put(c,tint.a*a);
}
`,"surge.vert":`attribute vec4 spring,jet,shape,liquid;
varying vec3 worldP;
varying vec2 tex;
varying vec4 tint;
varying vec3 tags;
void main(){
 float id=shape.w;
 float t=(uFrame-spring.w)/24.;
 float age=t*shape.x;
 if(age<0.||age>1.){
  gl_Position=vec4(-2.,-2.,-2.,1.);
  return;
 }
 float x=uv.x*2.-1.,y=uv.y;
 float phase=11.28*id+3.*age;
 float flow=noise2(vec2(x*5.4+17.*id,age*2.21+y*.87));
 float crest=y*(.76+.14*sin(phase+x*7.)+.274*flow-.17*x*x);
 float radius=t*(.843+.157*flow)*(.197+.803*crest);
 float elevation=jet.y*4.*age*(1.-age)*crest;
 vec2 dir=normalize(jet.xz+vec2(.0001));
 vec2 side=vec2(-dir.y,dir.x);
 vec2 lon=jet.xz*radius+side*(x*shape.y*(.43+.79*y+.27*age));
 lon+=dir*shape.z*(flow-.46)*(.221+y);
 vec3 p=spring.xyz+vec3(lon.x,elevation-.037,lon.y);
 if(uStage==4.){
  p.y-=spring.y*age*age*2.87;
  p.y+=.187*jet.y*(flow-.47)*y;
  p.xz+=.164*side*flow*sin(y*10.21+phase)*y;
 }
 worldP=(modelMatrix*vec4(p,1.)).xyz;
 tex=uv;
 tint=liquid;
 tags=vec3(age,id,jet.w);
 gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
}
`,"thread.frag":`#include "shade"
varying vec3 localP,worldP,worldN;
varying vec2 tex;
uniform float twist,fade,whisker;
void main(){
 if(worldP.y<0.&&uReflecting>.5)discard;
 vec3 V=normalize(cameraPosition-worldP);
 vec3 N=normalize(worldN);
 float x=tex.x,y=tex.y;
 float spin=(x*3.-y*twist-uTime*1.32);
 float thread=.5+.5*cos(TAU*spin);
 float line=pow(.5+.5*cos(TAU*(x*11.-y*twist*3.-uTime*.33)),6.);
 float grain0=grain(vec2(x,spin*.033)).g;
 float sheen=1.-sat(abs(dot(V,N)));
 vec3 c=mix(vec3(.381,.003,.026),vec3(2.69,.081,.237),.35+.65*thread);
 c+=vec3(1.97,.343,.459)*(sheen*.71+line*.262+thread*.19+grain0*.219);
 c+=vec3(1.32,.466,.499)*spp(thread)*grain0;
 c*=1.-.326*whisker;
 put(c*uGain,fade);
}
`};let u=(e=0,t=0,n=0)=>new c.Vector3(e,t,n),d=u(0,1,0),f=u(1),p=u(0,0,1),m=Math.PI*2,h=Math.PI/180,g=e=>Math.min(1,Math.max(0,e)),_=(e,t,n)=>e+(t-e)*n,v=(e,t,n)=>g((n-e)/(t-e));function y(e,t,n){let r=v(e,t,n);return r*r*(3-2*r)}let b=(e,t,n,r,i)=>y(e,t,i)*y(r,n,i),x=(e,t=1)=>Math.exp(-e*e/(t*t)),S=(e,t=4)=>e<0?0:Math.exp(-e/t),C=(e,t,n=0)=>u(e*Math.sin(t),n,e*Math.cos(t)),w=(e,t,n)=>e.clone().lerp(t,n);function T(e=1117){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+0x3c6ef35f>>>0,t/4294967296)}function E(e,t,n=1){for(let r=1;r<t.length;r++)if(e<=t[r][0]){let[i,a]=t[r-1],[o,s]=t[r],c=v(i,o,e);return _(a,s,_(c,c*c*(3-2*c),n))}return t[t.length-1][1]}function D(e,t,n,r,i){let a=i*i,o=a*i;return t+(n-e)*i*.5+(e-2.5*t+2*n-.5*r)*a+(.5*(r-e)+1.5*(t-n))*o}function O(e,t,n=u()){let r=g(t)*(e.length-1),i=Math.min(e.length-2,Math.floor(r)),a=r-i,o=e[i-1]||e[i],s=e[i],c=e[i+1],l=e[i+2]||c;return n.set(D(o.x,s.x,c.x,l.x,a),D(o.y,s.y,c.y,l.y,a),D(o.z,s.z,c.z,l.z,a))}function k({view:[e,t,n,r]}){let i=t*h,a=Math.sin(i),o=Math.cos(i),s=e*9/32/Math.tan(n*h*.5);function c(t,n,i=0){let c=(n-.5)*e*9/16/s,l=(c*(s-(i-r)*a)+(i-r)*o)/(a+c*o);return u((t-.5)*e*(1-((i-r)*a+l*o)/s),i,l)}return{width:e,angle:i,dist:s,fov:n,height:r,at:c}}function ee(e=512){let t=T(611),n=new Uint8Array(e*e*4),r=new Float32Array(e*e*3);for(let e=0;e<n.length;e++)n[e]=t()*256;for(let t=0;t<7;t++){let i=1<<6-t,a=e/i;for(let o=0;o<e;o++){let s=o/i|0,c=o/i-s,l=c*c*(3-2*c),u=s*a,d=(s+1)%a*a;for(let s=0;s<e;s++){let c=s/i|0,f=s/i-c,p=f*f*(3-2*f),m=(c+1)%a,h=(s+o*e)*3;for(let e=0;e<3;e++){let i=_(_(n[(u+c)*4+e],n[(u+m)*4+e],p),_(n[(d+c)*4+e],n[(d+m)*4+e],p),l)-127.5;r[h+e]+=(e===1?Math.abs(i)-46:i)*(.49-.036*t)}}}}for(let t=0;t<e*e;t++)for(let e=0;e<3;e++)n[4*t+e]=Math.max(0,Math.min(255,127.5+r[t*3+e]*(e===1?1.7:1)));let i=new c.DataTexture(n,e,e);return i.generateMipmaps=!0,i.magFilter=c.LinearFilter,i.minFilter=c.LinearMipmapLinearFilter,i.wrapS=i.wrapT=c.RepeatWrapping,i.anisotropy=4,i.needsUpdate=!0,i}let A=e=>({value:e});function te(e,t,n,r=3,i=!1){let a=i?c.InstancedBufferAttribute:c.BufferAttribute;return e.setAttribute(t,new a(n instanceof Float32Array?n:new Float32Array(n),r)),e}function ne(e,t,n,r,i){let a=new c.InstancedBufferGeometry;a.index=t.index;for(let[e,n]of Object.entries(t.attributes))a.setAttribute(e,n);let o=e.spec.sourceStart+e.spec.count,s=Array.from({length:o+1},()=>[]),l=n[0].length,u=new Float32Array(n.length*l);for(let t=0;t<n.length;t++){let r=n[t];u.set(r,t*l);let a=Math.max(0,Math.floor(r[3]-.001)),c=Math.min(o,Math.floor(r[3]+i(r)*e.spec.rate+.001));for(let e=a;e<=c;e++)s[e].push(t)}let d=s.map(e=>new Uint32Array(e)),f=Math.max(1,...d.map(e=>e.length)),p=new c.InstancedInterleavedBuffer(new Float32Array(l*f),l);p.setUsage(c.DynamicDrawUsage);let m=0,h=-1;for(let[e,t]of r)a.setAttribute(e,new c.InterleavedBufferAttribute(p,t,m)),m+=t;return e.on(e=>{let t=Math.floor(e);if(h===t)return;h=t;let n=d[t];a.instanceCount=n.length;let r=0;for(let e=0;e<n.length;e++){let t=n[e]*l;for(let e=0;e<l;e++)p.array[r++]=u[t+e]}r&&(p.clearUpdateRanges(),p.addUpdateRange(0,r),p.needsUpdate=!0)}),a}let j=(e,t=``)=>{let n=new c.Group;return n.name=t,e.add(n),n},re=[[[.54,.68,-.88],[.87,.97,1.19],[.164,.213,.276],[.052,.043,.037],[.119,.163,.209],[19,39]],[[-.69,.78,-.45],[1.97,1.812,1.62],[.522,.654,.902],[.72,.647,.52],[1.28,1.45,1.76],[30,58]],[[-.64,.72,-.93],[.335,.512,.528],[.069,.124,.133],[.021,.028,.027],[.039,.074,.081],[19,43]],[[.49,.63,-.73],[.776,.836,.85],[.33,.385,.437],[.136,.14,.154],[.409,.475,.512],[19,43]],[[.76,.44,-.65],[1.35,.923,.637],[.473,.332,.385],[.09,.063,.091],[.401,.287,.373],[24,62]]];function ie(e,t={}){let n=new c.Group,r=/* @__PURE__ */ new Set,i=[],a=[];n.name=e.title,n.scale.setScalar(t.scale??1);let o=Array.from({length:12},()=>new c.Vector4(0,0,0,0)),s=o.map(()=>u()),d=t.grain??ee();t.grain||r.add(d);let[f,p,m,h,g,_]=re[e.index],v={uIntegrated:A(0),uFrame:A(0),uTime:A(0),uStage:A(e.index),uGrain:A(d),uGain:A(t.intensity??1),uSun:A(u(...f).normalize()),uKey:A(u(...p)),uSky:A(u(...m)),uBounce:A(u(...h)),uHaze:A(u(...g)),uFog:A(new c.Vector2(..._)),uWorldScale:A(1),uInverseRoot:A(new c.Matrix4),uReflecting:A(0),uLights:A(o),uEnergy:A(s),uShadow:A(0),uShadowPV:A(new c.Matrix4),uShadowMap:A(null),uShadowPixel:A(1/2048)},y={...l,...t.shaders};function b(e){if(!y[e])throw Error(`Missing shader `+e);let t=e=>e.replace(/#include "([\w.-]+)"/g,(e,n)=>t(y[n]));return l.shared+`
`+t(y[e])}function x(e,t,n={},i=`solid`,a={}){let o={...v};for(let[e,t]of Object.entries(n))o[e]=A(t);let s=new c.ShaderMaterial({vertexShader:b(e),fragmentShader:b(t),defines:a,uniforms:o,side:c.DoubleSide,transparent:i!==`solid`,depthWrite:i===`solid`||i===`glass`,blending:i===`add`?c.CustomBlending:c.NormalBlending,blendSrc:c.SrcAlphaFactor,blendDst:c.OneFactor,blendSrcAlpha:c.ZeroFactor,blendDstAlpha:c.OneFactor,forceSinglePass:!0,toneMapped:!1});return s.name=t,r.add(s),s}function S(e,t=n,i=0,a=!e.material.transparent,o=!0){return e.frustumCulled=!1,e.renderOrder=i,e.u=e.material.uniforms,e.name=e.material.name,a&&e.layers.enable(1),o&&e.layers.enable(2),r.add(e.geometry),e.isInstancedMesh&&r.add(e),t.add(e),e}function C(e,t,...n){return S(new c.Mesh(e,t),...n)}function w(e,t,n,r={},i=`solid`,a={}){return C(e,x(t,n,r,i,a.defines),a.parent,a.order,a.cast,a.reflect)}function E(e,t,r,i,a=1){let c=t.clone().applyMatrix4(n.matrixWorld);o[e].set(c.x,c.y,c.z,r*v.uWorldScale.value),s[e].set(...i).multiplyScalar(a)}function D(e){return i.push(e),e}function O(t,n,r,i){let o={time:(t-e.sourceStart)/e.rate,kind:n,position:r.clone(),radius:i};return a.push(o),o}return{spec:e,root:n,bin:r,displaceWater:t.displaceWater??!1,mesh:C,draw:w,material:x,attach:S,on:D,lamp:E,hit:O,markers:a,u:v,view:k(e),rng:T(t.seed??3013+e.index*909),time:0,frame:e.sourceStart,seek(t){if(!Number.isFinite(t))throw RangeError(`Time must be finite`);let r=Math.max(0,Math.min(e.duration,t));this.frame=v.uFrame.value=e.sourceStart+r*e.rate,this.time=v.uTime.value=r,n.updateWorldMatrix(!0,!1),v.uInverseRoot.value.copy(n.matrixWorld).invert();let a=n.matrixWorld.elements;v.uWorldScale.value=Math.hypot(a[0],a[1],a[2]);for(let e of o)e.w=0;for(let e of i)e(this.frame,r);return this},update(e){return this.seek(this.time+e)},dispose(){n.removeFromParent();for(let e of r)e.dispose();r.clear(),n.clear(),i.length=0}}}let ae=[[`crownfall`,`Crownfall`,`Rain court`,120,0,65,1.048,[0,16,36,79,84],[16,29,36,39,45,50,54,79,84,97],[14.6,36,31,1.09],[1,.32,.061]],[`razor-noon`,`Razor Noon`,`White basin`,120,0,109,.945,[0,22,41,59,77],[10,22,30,35,41,49,52,59,77,112],[15,24,28,.29],[.11,.32,1]],[`slipstitch`,`Slipstitch`,`The nacre vault`,102,18,70,.965,[18,32,42,61,87],[19,31,33,42,45,47,49,51,54,56,58,61,87,94,97],[14.35,24,31,.59],[1,.035,.16]],[`split-second`,`Split Second`,`The crossing`,120,0,48,1.021,[0,22,48,60,84],[10,24,37,42,47,59,68,72,76,80,85,91,103],[14.9,25,32,.69],[.68,1,.232]],[`afterbell`,`Afterbell`,`Vesper lake`,162,0,70,1.012,[0,13,42,81,98],[13,25,42,47,56,81,98,103,112],[14.45,23,29,.83],[1,.573,.245]]].map(([e,t,n,r,i,a,o,s,c,l,u],d)=>{let f=e=>(e-i)/24;return{id:e,title:t,level:n,index:d,rate:24,count:r,sourceStart:i,duration:r/24,hero:f(a),volume:o,cadence:s.map(f),accents:c.map(f),view:l,color:u}});function oe(e){let t=typeof e==`number`?ae[e]:ae.find(t=>t.id===e);if(!t)throw RangeError(`Unknown attack `+e);return t}function M(e,t,n,r){return r&&e.scale(...r),n?.isQuaternion?e.applyQuaternion(n):n&&e.applyQuaternion(new c.Quaternion().setFromEuler(new c.Euler(...n))),t&&e.translate(t.x,t.y,t.z),e}function N(e){if(!e.length)throw Error(`Empty batch`);let t=new c.BufferGeometry,n=e.reduce((e,t)=>e+t.attributes.position.count,0),r=e.reduce((e,t)=>e+(t.index?.count??t.attributes.position.count),0),i=n>65535?new Uint32Array(r):new Uint16Array(r),a=Object.entries(e[0].attributes);for(let[e,r]of a){let i=new r.array.constructor(n*r.itemSize);t.setAttribute(e,new c.BufferAttribute(i,r.itemSize,r.normalized))}let o=0,s=0;for(let n of e){for(let[e,r]of a)t.attributes[e].array.set(n.attributes[e].array,o*r.itemSize);if(n.index)for(let e of n.index.array)i[s++]=o+e;else for(let e=0;e<n.attributes.position.count;e++)i[s++]=o+e;o+=n.attributes.position.count,n.dispose()}return t.setIndex(new c.BufferAttribute(i,1)),t}function P(e,t=72,n=0,r=m){return new c.LatheGeometry(e.map(([e,t])=>new c.Vector2(e,t)),t,n,r)}function se(e,t,n=0,r=0,i=m,a=64,o=8){let s=new c.TorusGeometry(e,t,o,a,i);return s.rotateX(Math.PI*.5),s.rotateY(Math.PI*.5+r-i),s.translate(0,n,0),s}function F(e,t,n=e.length*2,r=6,i=!1){return new c.TubeGeometry(new c.CatmullRomCurve3(e,i),n,t,r,i)}function ce(e,t,n=.024,r=28,i=8){return F(Array.from({length:r},(n,i)=>u(e*Math.cos(i*m/r),t*Math.sin(i*m/r),0)),n,r,i,!0)}function I(e,t,n,r=!1){let i=[],a=[],o=[],s=[];for(let r=0;r<=t;r++)for(let c=0;c<=e;c++){let l=c/e,u=r/t,d=n(l,u,c,r,s);i.push(d.x,d.y,d.z),a.push(l,u);let f=r*(e+1)+c;c&&r&&o.push(f-e-2,f-e-1,f-1,f-e-1,f,f-1)}let l=new c.BufferGeometry;return te(l,`position`,i),te(l,`uv`,a,2),s.length&&te(l,`data`,s,4),l.setIndex(o),r||l.computeVertexNormals(),l}function le(e,t,n=1){let r=I(n,t,()=>u(),!0),i=r.getAttribute(`position`);i.setUsage(c.DynamicDrawUsage);let a=u();function o(e){for(let r=0;r<=t;r++)for(let o=0;o<=n;o++){let s=e(r/t,o/n,a,r,o);i.setXYZ(r*(n+1)+o,s.x,s.y,s.z)}i.needsUpdate=!0}return e.bin.add(r),{g:r,set:o}}function ue(e,t,n=8){let{g:r,set:i}=le(e,t,n),a=Array.from({length:t+1},()=>u()),o=new Float32Array(t+1),s=u(),c=u(),l=u();function p(e,n){for(let r=0;r<=t;r++){let i=e(r/t,a[r],r);i&&i!==a[r]&&a[r].copy(i),o[r]=typeof n==`function`?n(r/t,r):n}i((e,n,r,i,u)=>(u===0&&(l.subVectors(a[Math.min(t,i+1)],a[Math.max(0,i-1)]).normalize(),i===0&&s.copy(Math.abs(l.y)>.95?f:d),c.crossVectors(l,s).normalize(),s.crossVectors(c,l).normalize()),r.copy(a[i]).addScaledVector(s,o[i]*Math.cos(n*m)).addScaledVector(c,o[i]*Math.sin(n*m)))),r.computeVertexNormals()}return{g:r,bend:p,path:a}}let de={bronze:[[.52,.261,.105],.302,.89],gold:[[.942,.587,.236],.216,.91],iron:[[.112,.078,.058],.34,.79],silver:[[.773,.812,.89],.162,.94],dark:[[.025,.019,.031],.207,.8],copper:[[.64,.232,.091],.299,.85],pearl:[[.38,.41,.45],.17,.76]};function L(e,t,n,r=`bronze`,i={}){let[a,o,s]=Array.isArray(r)?r:de[r];return e.draw(n,`mesh.vert`,`metal.frag`,{albedo:u(...a),rough:o,metalness:s,heat:0,hot:u(...i.hot??[1,.267,.031]),wear:i.wear??1,edgeGlow:i.glow??0,cut:i.cut??0,filigree:i.filigree??0},`solid`,{parent:t,defines:i.defines,cast:i.cast})}function fe(e,t,n,r,i,a,o=36){let s=Math.min(.025,(r-n)*.31,(a-i)*.32);return N([P([[n+s,i],[r-s,i],[r,i+s],[r,a-s],[r-s,a],[n+s,a],[n,a-s],[n,i+s],[n+s,i]],o,e,t-e),...[e,t].map(e=>M(new c.BoxGeometry(r-n-.011,a-i-.011,.008),C((n+r)*.5,e,(i+a)*.5),[0,e,0]))])}function pe(e,t=301){let n=T(t),r=[];function i(e,t,i,a,o,s,c=.946,l=1,u=18.72){let d=Math.sqrt(8*a/u);r.push([e.x,e.y,e.z,t,i.x,a,i.z,l,1/d,o,o*.94,n(),...s,c])}function a(){if(!r.length)return;let t=ne(e,I(11,10,()=>u(),!0),r,[[`spring`,4],[`jet`,4],[`shape`,4],[`liquid`,4]],e=>1/e[8]);e.draw(t,`surge.vert`,`surge.frag`,{},`blend`,{order:9})}return{arc:i,build:a}}let R=[1,.313,.046],z=[1,.607,.252],me=[1,.04,.148],he=[.081,1,.69];function B(e,t=z,n=.6,r=0,i=!0){let a=e.draw(new c.PlaneGeometry(2,2),`flare.vert`,`flare.frag`,{strength:0,rays:n,spin:r,tint:u(...t)},`add`,{order:24});return a.material.depthTest=i,function(e,t,n){a.visible=t>1e-4,a.visible&&(a.position.copy(e),a.scale.setScalar(n),a.u.strength.value=t)}}function ge(e,t=571){let n=T(t),r=[[],[],[]],i=[];function a(e,t,i,a,o,s,c,l,u=15,d=.46,f=0,p=.009){r[e].push([a.x,a.y,a.z,t,o.x,o.y,o.z,i,s,p,e,n(),...c,l,u,d,f])}function o(e,t,r,i={}){let{mode:o=0,tint:s=z,power:c=2.1,delay:l=1.53,spread:d=.1,life:f=.62,speed:p=4.26,rise:h=5,size:g=.019,g:_=14,drag:v=.39,bounce:y=o===0?.27:0,stretch:b=o===0?.011:.002,direction:x,along:S,wind:w=u()}=i;for(let i=0;i<r;i++){let r=n()*m,i=n(),u=C(d*n(),r,n()*.02).add(e);S&&u.addScaledVector(S,n()-.5);let T=C(p*(.22+.78*n()),r,h*(.14+.88*n())).add(w);x&&T.addScaledVector(x,n()*.9+.16);let E=s.map(e=>e*(.69+.37*n()));o===0&&(E[1]*=.625+.57*n());let D=o===0?c*(.31+1.63*n()):1;a(o,t+l*n(),f*(.56+n()*.73),u,T,g*(.38+i*i*.94),E.map(e=>e*D),o===0?1:c,_,v,y,b)}}function s(e,t,n=16,r={}){o(e,t,n,{mode:1,delay:6,life:1.17,tint:[.29,.26,.244],size:1.12,power:.33,speed:.96,rise:1.06,spread:.18,drag:.82,g:.36,stretch:0,...r})}function l(e,t,r,a={}){let{spread:o=.153,speed:s=4.15,rise:c=5.51,delay:l=1.71,size:d=.138,life:f=2.5,wind:p=u(),gravity:h=16.8,ground:g=0}=a;for(let a=0;a<r;a++){let r=n()*m,a=d*(.163+.96*n()**3),_=C(n()*o,r,a*.36).add(e),v=C(s*(.17+n()*.9),r,c*(.24+.78*n())).add(p),y=u((n()-.5)*13,n()*11,n()*12);i.push({pos:_,v,born:t+n()*l,life:f*(.82+n()*.4),scale:u(a,a*(.31+.62*n()),a*(.41+.89*n())),spin:y,gravity:h,ground:g})}}function d(t=[.099,.084,.079],n=.41){for(let[t,n]of r.entries()){if(!n.length)continue;let r=ne(e,new c.PlaneGeometry(2,2),n,[[`origin`,4],[`startV`,4],[`style`,4],[`hue`,4],[`dynamics`,3]],e=>e[7]);e.draw(r,`dust.vert`,`dust.frag`,{},t===0?`add`:`blend`,{order:t===0?21:t===1?10:17,reflect:t!==1})}if(!i.length)return;let a=e.material(`mesh.vert`,`metal.frag`,{albedo:u(...t),rough:.713,metalness:n,heat:0,edgeGlow:0,cut:0,filigree:0,hot:u(1,.25,.012),wear:1}),o=new c.IcosahedronGeometry(1,1),s=o.attributes.position;for(let e=0;e<s.count;e++){let t=s.getX(e),n=s.getY(e),r=s.getZ(e),i=.887+.188*Math.cos(t*13.32+n*23.12+r*8.27);s.setXYZ(e,t*i+.34*n,Math.min(.62,n*i),r*i*.715-.21*t)}o.computeVertexNormals();let l=e.attach(new c.InstancedMesh(o,a,i.length));l.instanceMatrix.setUsage(c.DynamicDrawUsage);let d=new c.Object3D;e.on(e=>{let t=0;for(let n of i){let r=(e-n.born)/24;if(r<0||r>n.life)continue;let i=n.ground+n.scale.y*.81,a=n.gravity,o=n.v,s=Math.max(0,n.pos.y-i),c=r,u=0,f=1,p=o.y;for(let e=0;e<4;e++){let e=(p+Math.sqrt(p*p+2*a*s))/a;if(c<e){u+=c*f,s=Math.max(0,s+c*(p-.5*a*c));break}c-=e,u+=e*f,p=(a*e-p)*.325,f*=.51,s=0}let m=(1-Math.exp(-.385*u))/.385;d.position.set(n.pos.x+o.x*m,i+s,n.pos.z+o.z*m),d.rotation.set(n.spin.x*m,n.spin.y*m,n.spin.z*m),d.scale.copy(n.scale).multiplyScalar(v(n.life,n.life-.185,r)),d.updateMatrix(),l.setMatrixAt(t++,d.matrix)}l.count=t,l.instanceMatrix.needsUpdate=!0})}return{point:a,burst:o,haze:s,chips:l,build:d}}let _e=[.018,.046,.581],ve=[2.35,2.66,3.113],ye=[1,.779,.31],be=[[.382,.148],[.619,.246],[.301,.391],[.728,.536],[.356,.811]];function xe(e,t,n,r){let{at:i}=e.view,a=T(1311+t*74),o=j(e.root,`Sun disc `+(t+1));o.scale.setScalar(.917);let s=P([[.001,-.064],[.236,-.063],[.629,-.034],[.739,-.021],[.751,-.012],[.754,0],[.751,.012],[.739,.021],[.629,.034],[.236,.063],[.001,.064]],112);s.rotateX(Math.PI*.5),L(e,o,s,`dark`,{defines:{DISC:1},wear:.238,hot:ye});let l=L(e,o,new c.TorusGeometry(.75,.022,8,112),`gold`,{glow:4.41,wear:.26,hot:ye}),d=L(e,o,new c.TorusGeometry(.728,.005,6,112),`gold`,{glow:1.061,wear:.3,hot:ye}),f=B(e,ye,.69,-.34),p=i(.344,.803,.03),[m,h,g,b,S]=n,C=[[[8,p],[22,b,1.236],[35,g,.942],[44,h,.649],[53,m,.358]],[[11,p],[25,b,.919],[37,g,.76],[46,b,.767],[51,S,.476],[59,S,.231]],[[14,p],[30,b,.792],[41,g,.637],[52,b,1.212],[62,b.clone().add(u(.04,0,.24)),.389]]][t],w=C[C.length-1][0],E=C[0][0];function D(e){let n=y(E-1,E+5,e),r=t===0?0:t===1?-1:1,i=r*.645,a=t===0?-.26:.516,o=p.clone().add(u(r*(.563+.141*y(0,6,e)),0,t===0?-.586:.177)),s=o.clone(),l=0,d=0;for(let t=1;t<C.length;t++){let[n,r]=C[t-1],[i,a,c]=C[t],u=v(n,i,e);e>=n&&(s.copy(t===1?o:r).lerp(a,u),l=4*c*u*(1-u),d=Math.atan2(a.z-r.z,a.x-r.x))}let f=v(w,w+4.779,e),m=e-E;i=_(i,.45*Math.sin(m*.268+t*1.822)+.12*Math.sin(d),n),a=_(a,.247*Math.cos(m*.218+t*4.63),n);let h=_(r*.441,.208*Math.sin(e*.116)+1.368*Math.sin(m*.253+t*2.113),n),g=new c.Quaternion().setFromEuler(new c.Euler(a,h,i,`ZXY`)),b=u(0,0,1).applyQuaternion(g);if(n<1){let i=y(1,E-2,e),a=t===0?u(.19,.353,1):u(-r*(.791-.41*i),.631+.297*i,-.093).normalize(),o=new c.Quaternion().setFromUnitVectors(u(0,0,1),a.normalize());g.slerpQuaternions(o,g.clone(),n),b.set(0,0,1).applyQuaternion(g)}return s.y=Math.sqrt(Math.max(.003,1-b.y*b.y))*.685+.016+l-1.796*f,{p:s,rotation:g,normal:b}}e.on(n=>{let{p:r,rotation:i,normal:a}=D(n);o.visible=n<w+4.66,o.position.copy(r),o.quaternion.copy(i),o.rotateZ(-n*.416);let s=.69+.24*Math.sin(n*.54+t*.23)**2;l.u.edgeGlow.value=7.83*s,d.u.edgeGlow.value=1.067*s;let c=u(.22,.823,0).projectOnPlane(a).normalize().multiplyScalar(.687).add(r);f(c,o.visible?.524+.957*Math.max(0,Math.cos(n*.716+t))**6:0,.549),e.lamp(t,r,.91,ye,o.visible?.46:0)});let O=B(e,ye,1.41,.11);e.on(e=>{O(p,1.51*x(e-E,1.87),1.548)});for(let t=1;t<C.length;t++){let[n,i]=C[t];r(i,n,t===C.length-1?1.23:.864),e.hit(n,`skip`,i,.73)}for(let e=0;e<123;e++){let t=E+a()*(w-E),{p:n,rotation:i}=D(t),o=u(Math.cos(e),Math.sin(e),0).applyQuaternion(i).multiplyScalar(.742);r.gold(n.add(o),t)}return D}function Se(e,t,n,r,i,a,o){let s=j(e.root,`Cobalt tooth`),c=n.clone().sub(t).normalize(),l=u(-c.z,0,c.x),d=.337+.083*a(),f=i*(.447+a()*.207),p=.061*(a()-.5),m=u(o*f,i,.091*(a()-.5)).addScaledVector(c,.148*i),h=[[-1,.064],[-.677,-.71],[-.074,-.947],[.829,-.62],[1.11,.146],[.379,.94],[-.591,.724]].map(([e,t])=>c.clone().multiplyScalar(e*d).addScaledVector(l,t*d*.673).setY(-.087)),g=h.map(e=>e.clone().lerp(m,a()*.17+.194).addScaledVector(l,p).addScaledVector(c,.041)),_=[];for(let e=0;e<h.length;e++){let t=(e+1)%h.length,n=I(1,2,(n,r,i,a)=>{let o=i?t:e;return a===2?m:a===1?g[o]:h[o]}).toNonIndexed();n.computeVertexNormals(),_.push(n)}s.position.copy(t);let y=e.draw(N(_),`mesh.vert`,`fin.frag`,{},`solid`,{parent:s});return e.on(e=>{let n=e-r;if(s.visible=n>-.268,!s.visible)return;let i=1-(1-v(-.268,4.63,n))**2,a=Math.max(.001,i+.066*S(n-3.24,3.8)*Math.sin((n-3.24)*.951));s.scale.set(.6+.4*a,a,.63+.37*a),s.position.copy(t).addScaledVector(m,-.14*(1-i))}),y}function Ce(e){let{at:t}=e.view,n=ge(e,345),r=T(7272),i=be.map(([e,n])=>t(e,n,.018)),a=pe(e,234);function o(e,t,i=1){for(let n=0;n<Math.round(12*i);n++){let i=C(.492+r()*2.74,r()*m),o=.062+(n%3==0?.826:.466)*r()**1.42;a.arc(e,t-1.26+r()*2,i,o,.087+.263*r(),n%3==0?_e:ve,.98,n%3==0?.21:1)}n.burst(e,t-.492,Math.round(i*184),{mode:2,tint:ve,power:.831,size:.024,spread:.193,speed:3.02,rise:5.6,life:.668,delay:1.69,g:19.14,stretch:.0062}),n.burst(e,t-.2,Math.round(i*59),{mode:2,tint:_e,power:1,size:.023,spread:.132,speed:2.536,rise:4.73,life:.714,delay:1.61,g:14.57,stretch:.0041}),n.haze(e,t,7,{power:.527,size:.691,tint:[1.58,1.46,1.35],speed:1.371,rise:1.028,life:.596,g:1.83,delay:2.36}),n.chips(e,t,Math.round(i*22),{size:.065,spread:.158,rise:3.727,speed:2.2,life:1.58})}o.gold=(e,t)=>n.burst(e,t,1,{power:2.66,tint:ye,size:.014,speed:.358,rise:.67,g:3.11,life:.21,delay:.1});for(let t=0;t<3;t++)xe(e,t,i,o);let s=[53,44,35,22,51],c=[77,86,93.5,103,112],l=[],d=t(.344,.803,.023);for(let e=0;e<14;e++){let e=C(r()*.741,r()*m).add(d);n.burst(e,-.91,8,{mode:2,tint:_e,power:.93,size:.036,spread:.137,speed:.691,rise:1.242,delay:8.44,life:.427,g:7.648})}n.chips(d,7,28,{speed:2.61,rise:2.13,size:.084,spread:.663}),o(i[4],63,.904);for(let t=0;t<4;t++){let a=i[t],d=i[t+1],f=u(a.z-d.z,0,d.x-a.x).normalize(),p=Math.round(a.distanceTo(d)/.657);l.push(I(1,56,(e,n,r,i,o)=>(o.push(t===3?46:s[t],s[t+1],c[t],c[t+1]),w(a,d,n).addScaledVector(f,(e-.5)*1.416).setY(.0065))));for(let i=0;i<p;i++){let l=(i+.023*r())/p,u=w(a,d,l),f=_(c[t],c[t+1],l);Se(e,u,d,f,.513+r()*.557+(i%4==0?.487:0)+(i===0?.347:0),r,t%2?1:-1),o(u,f,.619),i%3==0&&e.hit(f,`tooth`,u,1.17);let m=t===3?_(46,51,l):_(s[t],s[t+1],l);n.burst(u,m,33,{mode:2,tint:_e,power:.97,size:.02,spread:.209,speed:2.128,rise:3.329,delay:1.45,life:.42,g:13.88}),n.burst(u,m,24,{mode:2,tint:ve,power:.94,size:.022,spread:.156,speed:1.667,rise:2.983,delay:1.33,life:.391,g:14.8})}}e.draw(N(l),`mesh.vert`,`brine.frag`,{},`blend`,{order:4,reflect:!1,defines:{USE_ATTR:1}});let f=i[4];Se(e,f,i[3],112,2.16,r,1),o(f,112,1.96),n.chips(f,112,64,{size:.109,rise:4.31,speed:2.66}),e.hit(112,`break`,f,1.34),a.build(),n.build([.694,.657,.568],.08)}let we=u(.183,0,.113);function Te(e,t,n,r=-.769,i=we){let a=Math.cos(r),o=Math.sin(r);return u(e*a+n*o,t,-e*o+n*a).add(i)}function Ee(e,t=168){let n=I(6,t,()=>u(),!0),r=e.draw(n,`mesh.vert`,`seam.frag`,{power:1},`solid`,{cast:!1,reflect:!1,order:1}),i=n.getAttribute(`position`),a=[-1.41,-1,-.986,0,.986,1,1.41],o=[-.83,.015,-.116,-.297,-.116,.015,-.83];function s(n){for(let r=0;r<=t;r++){let{center:s,normal:c,width:l,y:u=0,depth:d=1}=n(r/t,r);for(let t=0;t<=6;t++){let n=l*a[t],f=e.u.uIntegrated.value>.5,p=s.y+o[t]*d+u,m=.008+Math.min(.091,Math.max(0,s.y+u))*(1+o[t]),h=f||l<.001?p:m;i.setXYZ(r*7+t,s.x+c.x*n,h,s.z+c.z*n)}}i.needsUpdate=!0}return{m:r,move:s}}function De(e,t,n=100){let r=[],i=T(n);function a(e,t,n,a,o,s=.15,c=1,l=1){let d=t.distanceTo(e),f=Math.max(4,Math.floor(d/.087*l)),p=u(e.z-t.z,0,t.x-e.x).normalize(),m=[e.clone()],h=i()*23.41;for(let n=1;n<f;n++){let r=n/f,a=.42*Math.sin(r*17+h)+.2*Math.cos(42*r+h)+.206*Math.sin(29*r)+.454*(i()-.5),o=w(e,t,r).addScaledVector(p,a*s*Math.min(1,Math.sin(Math.PI*r)*3));m.push(o)}m.push(t.clone()),r.push(I(1,f,(e,t,r,i,s)=>(s.push(n,a,c,h),m[i].clone().addScaledVector(p,(2*e-1)*o))))}function o(){return e.draw(N(r),`mesh.vert`,`scar.frag`,{tint:u(...t),intensity:1},`blend`,{order:3,reflect:!1,defines:{USE_ATTR:1}})}return{cut:a,create:o}}function Oe(e){let t=j(e.root,`Silver needle`);L(e,t,N([P([[.001,0],[.026,.468],[.041,1.128],[.049,1.967],[.057,2.41],[.048,2.57],[.013,2.611]],20),F([u(0,2.551),u(-.063,2.633),u(-.106,2.843),u(-.092,3.03),u(0,3.094),u(.092,3.03),u(.106,2.843),u(.063,2.633)],.027,64,9,!0)]),`silver`,{defines:{NEEDLE:1},wear:.162}),L(e,t,P([[.056,2.427],[.069,2.443],[.069,2.472],[.056,2.488],[.072,2.521],[.069,2.529]],20),`gold`,{wear:.32});let n=B(e,[.862,.94,1],1.7,-.586);function r(e,r,i,a){t.visible=a,t.position.copy(e);let o=r.clone().normalize(),s=u().crossVectors(o,u(.13,.393,1)).normalize();s.lengthSq()<.5&&s.set(1,0,0);let l=u().crossVectors(s,o).normalize();t.quaternion.setFromRotationMatrix(new c.Matrix4().makeBasis(s,o,l)),t.rotateY(.373*Math.sin(i*.39));let d=e.clone().addScaledVector(o,2.847),f=.182+1.49*(x(i-23,1.2)+x(i-32,1.4)+x(i-56,1.4)+x(i-73,1.66));return n(e.clone().addScaledVector(o,2.474),a?f:0,.757),d}return r}function ke(e,t,n,r=69,i=0){let a=ue(e,t,i?4:8),o=e.draw(a.g,`mesh.vert`,`thread.frag`,{twist:r,fade:1,whisker:i},`glass`,{cast:!i,order:i?14:12});return function(e,t=1,r=()=>1){o.visible=t>.003,o.visible&&(o.u.fade.value=t,a.bend(e,(e,t)=>Math.max(12e-5,n*r(e,t))))}}function Ae(e,t,n){let{at:r}=e.view,i=r(.393,.514,.018),a=t[0],o=r(.684,.733,.012),s=Oe(e),c=u(.409,.891,-.241);function l(e){let r=u(-.69,.727,-.041),l=0,d=i.clone(),f=0;for(let t=1;t<n.length;t++)e>=n[t]&&(l=t);if(e<28)f=y(18.46,27.95,e),d.lerp(a,f),d.y+=3.64*f*(1-f),r.x=-.612+.206*Math.sin(e*.242),r.y=.763;else if(e<42)e<33?(f=v(28,33,e),d.copy(w(a,o,f)),d.y+=5.384*f*(1-f),r.copy(u(-.621,.72,.176)).lerp(u(.354,.918,.133),y(28,32.87,e))):(f=v(33,42,e),d.copy(w(o,t[1],y(33,42,e))),d.y+=5.708*f*(1-f),r.copy(u(.354,.918,.133)).lerp(u(-.34,.947,-.01),y(33,42,e)));else if(l<t.length-1)f=v(n[l],n[l+1],e),d.copy(w(t[l],t[l+1],y(0,1,f))),d.y+=4*f*(1-f)*(.652+.13*Math.sin(l)),r.copy(u(.493+.212*Math.cos(e*.672),.843,-.256+.348*Math.sin(e*.57))),r.lerp(c,y(54,61,e));else{let n=v(76,86.7,e);d.copy(t[l]),r.copy(c),r.x+=.059*Math.sin(e*.478)*b(58,62,74,78,e),d.addScaledVector(r,n**1.86*8.54),d.y+=.61*x(e-80.7,1.74)}return{tip:d,n:l,span:f,eye:s(d,r,e,e<87)}}return{flight:l,decoy:o}}let je=[[.24,.712],[.404,.753],[.343,.643],[.511,.684],[.445,.572],[.589,.601],[.522,.499],[.662,.528],[.592,.438],[.714,.476],[.666,.386],[.747,.44]],V=[28,42,44,45.3,47.4,48.8,51.3,53.8,55.8,57.7,59.2,61];function H(e){return 94.63-12.74*e}function Me(e,t){let n=T(862),r=De(e,he,628),{m:i,move:a}=Ee(e),o=Te(1,0,0).sub(Te(0,0,0)),s=e=>Te(0,.017,5.98-e*13.76),c=Array.from({length:169},()=>n()-.5);for(let e=0;e<38;e++){let i=(e+.45)/38,a=s(i).setY(.074),c=H(i),l=a.clone().addScaledVector(o,(n()-.5)*1.97);e%2==1&&r.cut(a,l,c,2.13,.156+n()*.123,.113),t.chips(a,c,8,{speed:1.548,rise:3.38+n()*3.61,size:.129,life:1.742}),t.burst(a,c,19,{speed:1.533,rise:4.696,size:.011,life:.851,tint:he,power:1.38}),e%4==0&&t.haze(a,c,9,{tint:[.249,.483,.396],size:.758,power:.316,delay:2.14,speed:.76,rise:1.19})}let l=r.create();e.on(t=>{if(i.visible=t>28,i.u.power.value=.039+1.391*y(81,89,t)-.419*y(97,120,t),l.u.intensity.value=.841+1.21*x(t-94,8.366),a((e,n)=>{let r=61-33*(1-e),i=y(r-5,r+2,t),a=y(H(e)-.42,H(e)+2.83,t),l=(.043*i+.154*a)*b(.012,.19,.88,1,e),u=s(e).addScaledVector(o,(c[n]+.33*Math.sin(e*72))*(.014+a*.061)),d=Math.max(5e-4,l*(.982+.49*c[n]));return{center:u,normal:o,width:d,y:l<.001?-.19:-.011+a*.094,depth:.23+.57*a}}),t>80)for(let n=0;n<9;n++){let r=(n+.46)/9,i=y(H(r)-1,H(r)+3,t);e.lamp(n,s(r).add(u(0,.169,0)),1.91,he,i*(.691+.814*S(t-H(r),6.9)-.29*y(95,120,t)))}})}function Ne(e){let{at:t}=e.view,n=ge(e,531),r=T(887),i=je.map(([e,n])=>t(e,n,.052)),{flight:a,decoy:o}=Ae(e,i,V),s=t(.394,.516,.034),c=ke(e,396,.032,136),l=ke(e,286,.0069,102,1),d=ke(e,106,.03,44),f=Array.from({length:5},(t,n)=>ke(e,224,n===0?.053:.0104,96+n*17,n===0?0:1)),p=B(e,he,.748,0,!1),m=i.map((t,r)=>{let i=V[r];return e.hit(i,`stitch`,t,.364),n.burst(t,i-.241,65,{speed:1.74,rise:2.198,power:1.96,life:.649,size:.014,tint:z,delay:1.33}),n.burst(t,i,31,{speed:.85,rise:2.24,power:1.27,life:.49,size:.013,tint:me,delay:1.44}),n.chips(t,i,9,{size:.062,speed:1.264,life:1.761,rise:2.97}),n.burst(t,H(r/11),41,{speed:1.047,rise:3.694,power:1.453,life:.671,size:.013,tint:me}),B(e,[1,.21,.076],.815,-.311,!1)});for(let[e,t]of[[s,18.2],[o,33]])n.burst(e,t-.33,109,{speed:.851,rise:2.607,power:2.6,tint:he,size:.016,life:.66}),n.chips(e,t,12,{size:.083,rise:4.49,speed:1.26,life:1.31});e.hit(33,`feint`,o,.619);for(let t=0;t<6;t++)e.hit(83.23+t*2.13,`split`,Te(0,0,-5+t*1.933),1.14);let h=[[.183,.47,2.1],[.237,.369,2.31],[.389,.293,2.47],[.494,.314,2.38],[.59,.401,1.978],[.644,.363,2.03],[.597,.244,2.39],[.63,.169,2.276],[.719,.173,1.98],[.813,.211,1.672],[.887,.162,1.576]].map(e=>t(...e)),g=[t(.075,.817,.064),t(.12,.742,.287),t(.203,.692,.39),t(.157,.558,.776),t(.164,.467,1.411)];function _(e,t){let n=O(h,e),r=(t-95)/24;return n.y+=.116*Math.sin(13.46*e-t*.223)+r*.46,n.x+=.19*Math.sin(t*.187+17.24*e)+r*.17,n.z+=.336*Math.sin(t*.193+11.24*e),n}for(let e=0;e<506;e++){let e=r(),t=H(e)+1.86+r()*8.23,i=_(e,t);n.burst(i,t,1,{tint:me,power:2.031,size:.012,speed:.843,rise:.716,life:.601,g:3.44,delay:.72,spread:.149,stretch:.017})}e.on(t=>{let{n,eye:r}=a(t);p(t<30?s:o,2.73*(S(t-18,5.36)+S(t-33,4.27)),1.328);let h=Math.min(10,n),C=b(26.94,28.45,93,96,t),T=y(60,69,t);function E(e,n,r=u()){let a=i[e],o=i[e+1],s=4*n*(1-n),c=V[e+1],l=.217+.051*Math.sin(e*14.9)+.087*S(t-c,6.01)*Math.sin((t-c)*1.339),d=r.copy(a).lerp(o,n);return d.y+=l*s*(1-.286*T),d.x+=.094*Math.sin(5*n+e)*s*(1-T),d.z+=.076*Math.sin(4*n+e)*s,d}function D(e,a){let o=e*11,s=Math.min(10,Math.floor(o)),c=o-s,l=E(s,c,a);if(s>=n&&n<11){let e=n===0?y(35,42,t):y(V[s],V[s+1],t);if(s===n){let t=i[n].clone().lerp(r,c);t.y+=c*(1-c)*.34,l.lerp(t,1-e)}else{let e=n===0?y(35,42,t):y(V[n],V[n+1],t);l.copy(r).lerp(i[n+1],e)}}let u=y(H(e)-.49,H(e)+3.79,t);return u>0&&(l.lerp(_(e,t),u),l.y+=.42*Math.sin(Math.PI*u)),l}let k=e=>y(0,.012,e)*y(1,.991,e)*y(0,.025,h+1-e*11)*ee(e);function ee(e){return t>81?1:y(10.05,9.997,e*11)}c(D,C,k),l((e,n)=>(D(e,n),n.x+=.018*Math.sin(e*143+t*.147),n.y+=.022*Math.cos(e*92-t*.308),n.z+=.028*Math.sin(e*135),n),C*.768,k);let A=r.clone().add(u(.893,.204,-.228)),te=[...g,r],ne=[r,r.clone().add(u(.446,.177,.093)),A,A.clone().add(u(.443,-.315,.301))],j=n>=10?i[10]:n===0?w(r,i[1],y(35,42,t)):w(r,i[n+1],y(V[n],V[n+1],t)),re=b(18,18.01,80,83,t);d((e,n)=>{let i=y(25.75,29.29,t),a=O(te,e,n),o=O(ne,1-e);if(a.lerp(o,i),t>27.61){let n=t<61?.779:.751,i=v(0,n,e),o=j.clone().lerp(r,i);if(o.y+=4*i*(1-i)*(.267+.105*Math.cos(t*.69)),e>=n){let r=v(n,1,e);o.copy(O(ne,r)),o.y-=r*(1.073+.252*Math.sin(t*.551)),o.x-=r*(1.164+.268*Math.sin(t*.31))}a.lerp(o,y(27.62,28.82,t))}return t<28&&(a.x+=.38*Math.sin(12.41*e+t*.461)*Math.sin(e*Math.PI)),a},t<18.1?1:re,e=>y(t<28?0:1,t<28?.16:.886,e));for(let e=0;e<f.length;e++){let n=b(80.5,84,104-e*.521,117-e*.423,t)*(e===0?1:.773);f[e]((n,r)=>{let i=_(n,t),a=y(H(n)-1.32,H(n)+4.32,t),o=E(Math.min(10,Math.floor(n*11)),n===1?1:n*11%1,r);if(a<1&&(i.lerp(o,1-a),i.y+=.32*Math.sin(Math.PI*a)),e){let r=.045+.177*(.5+.5*Math.sin(n*12.24+e*33.62+t*.146))**2;i.x+=r*Math.cos(n*19.153+e*23.12+t*.241),i.y+=r*Math.sin(n*35.72+e*39.14+t*.19),i.z+=r*Math.sin(n*41.731+e*18.29)}return i},n,e=>b(0,.08,.82,1,e)*y(H(e)-1.44,H(e)+2.36,t)*y(118-18*(1-e),101-17*(1-e),t))}i.forEach((n,r)=>{let i=b(V[r]-.36,V[r]+.19,H(r/11),H(r/11)+1.74,t)*(.591+S(t-V[r],3.41)*1.757+.133*x(t-H(r/11),1.831));m[r](n,i,.781),e.lamp(r,n.clone().add(u(0,.151,0)),1.291,[1,.062,.073],i*.63)}),t<40&&e.lamp(11,t<30?s:o,1.36,he,1.9*(S(t-18,5.36)+S(t-33,4.27)))}),Me(e,n),n.build([.221,.557,.426],.241)}let Pe=[[[0,[[.154,.797,.181],[.287,.771,.327],[.431,.673,.582],[.526,.542,.763],[.558,.443,.964]]],[13,[[.146,.816,.116],[.298,.788,.341],[.43,.659,.463],[.54,.473,.837],[.582,.357,1.13]]],[25,[[.24,.738,.354],[.34,.678,.439],[.471,.562,.593],[.533,.469,.927],[.591,.393,1.464]]],[36,[[.294,.611,.418],[.447,.512,.749],[.559,.401,1.254],[.581,.339,1.664],[.617,.313,1.832]]]],[[16,[[.65,.417,.61],[.718,.352,1.17],[.774,.272,1.77],[.786,.205,2.274],[.77,.181,2.421]]],[23,[[.648,.418,.964],[.764,.283,1.677],[.776,.189,2.14],[.713,.164,2.583],[.58,.257,2.532]]],[29,[[.781,.244,1.85],[.713,.177,2.331],[.526,.286,2.252],[.369,.454,1.65],[.285,.618,1.148]]],[36,[[.656,.231,2.132],[.43,.332,1.96],[.289,.586,1.345],[.391,.616,1.183],[.615,.401,1.717]]],[43,[[.241,.527,1.758],[.355,.356,2.107],[.504,.267,2.17],[.65,.245,2.442],[.667,.329,2.425]]],[49,[[.216,.617,1.441],[.373,.589,1.973],[.562,.442,2.464],[.678,.238,2.871],[.461,.272,2.65]]],[57,[[.158,.591,1.484],[.277,.626,1.596],[.496,.473,2.188],[.663,.285,2.494],[.567,.169,2.638]]]],[[33,[[.58,.252,2.634],[.632,.273,2.431],[.699,.371,2.18],[.724,.466,1.873],[.718,.49,1.661]]],[39,[[.716,.521,1.163],[.647,.388,1.594],[.494,.276,2.04],[.352,.239,2.46],[.286,.273,2.611]]],[46,[[.663,.598,1.228],[.536,.522,1.549],[.364,.403,1.89],[.28,.236,2.31],[.429,.22,2.281]]],[53,[[.704,.618,.974],[.527,.535,1.215],[.376,.403,1.66],[.285,.258,2.11],[.331,.199,2.383]]],[58,[[.764,.553,1.043],[.537,.534,1.26],[.367,.422,1.719],[.29,.32,2.132],[.263,.236,2.6]]]],[[35,[[.791,1.21,.819],[.774,1.09,1.023],[.771,1.02,1.242],[.77,.985,1.462],[.761,.914,1.671]]],[39,[[.804,1.15,.987],[.783,.944,1.198],[.727,.677,1.766],[.654,.511,2.203],[.575,.398,2.753]]],[43,[[.529,.697,1.132],[.672,.568,1.478],[.767,.431,1.861],[.813,.327,2.221],[.839,.218,2.53]]],[49,[[.293,.725,1.392],[.416,.725,1.45],[.633,.547,1.884],[.759,.319,2.793],[.751,.196,3.017]]],[57,[[.276,.669,1.597],[.388,.694,1.81],[.562,.537,2.138],[.746,.311,2.706],[.72,.144,3.111]]]]],Fe=[68,72,76,80],Ie=[.669,1,.228],Le=[.611,.289,1];function Re(e,t,n,r){let i=Pe[t].map(([t,n])=>[t,n.map(t=>e.view.at(...t))]),{g:a,set:o}=le(e,136,16),s=e.draw(a,`mesh.vert`,`blade.frag`,{phase:t*.991,ignite:0,alpha:1},`solid`),c=B(e,Ie,.777,.693,!1),l=B(e,t%2==0?Le:Ie,.281,-.431,!1),d=i[0][0],f=Fe[t],p=t<2?-1:1,m=u(),h=u(),g=u(),C=u(),w=u(),T=u(.014,.382,.925).normalize();function E(e){let t=i[0],n=t;for(let r of i){if(n=r,r[0]>=e)break;t=r}let r=t===n?0:y(t[0],n[0],e);return t[1].map((e,t)=>e.clone().lerp(n[1][t],r))}for(let n=0;n<121;n++){let i=e.rng,a=_(d,t===0?32:56,i()),o=O(E(a),i());r.burst(o,a,1,{spread:.19,delay:0,power:1.613,size:.018,life:.541,rise:.713,speed:1.163,g:3.66,tint:n%3?Ie:Le,stretch:.011}),n%4==0&&r.chips(o,a,1,{size:.097,speed:1.613,rise:1.603,life:1.059,gravity:5.241})}e.on(e=>{let r=t===0?y(38,27,e):y(d,d+3.3,e)*y(61,57,e),i=b(58.5,62.6,f+2,f+8,e),D=Math.max(r,i);if(s.visible=D>.016,!s.visible){c(n,0,0),l(n,0,0);return}let k=E(e),ee=v(60,f,e),A=S(e-f,4.66),te=2.974*(1-ee*ee),ne=v(f,f+7.3,e),j=y(57,61,e),re=p*(t>1?1.47:.514),ie=[u(0,-.17,0),u(re*.334,.89,.048),u(re*.67,1.9,-.214),u(re,2.874,-.33),u(re*1.14,3.222,-.232)];for(let e=0;e<5;e++){let r=ie[e];r.multiplyScalar(.307+.693*ee),r.x+=p*.755*(1-ee),r.y+=te*(.864+.062*t)-ne*ne*3.8,r.z-=1.73*(1-ee),r.add(n),k[e].lerp(r,j)}let ae=[10,24,37,42][t],oe=[.275,.379,.282,.401][t]*(1+.262*y(58,63,e)),M=x(e-ae,5.53)+x(e-47,3.211)*.26,N=_(.349,.761,x(e-40,5.47));s.u.ignite.value=.426*M+.861*A,o((n,r,i,a,o)=>{if(!o){let r=O(k,n-.001,C),i=O(k,n+.001,w);m.subVectors(i,r).normalize(),h.crossVectors(m,T).normalize(),h.applyAxisAngle(m,.168+.433*Math.sin(t+4.627*n+e*.101)*N),g.crossVectors(m,h).normalize(),O(k,n,C)}let s=oe*D*Math.max(1e-6,Math.sin(Math.PI*n))**.693*(.93+.13*Math.sin(n*7.991+t)),c=(.071*Math.sin(r*Math.PI)+.046*Math.sin(r*2.27*Math.PI))*(.5+.5*Math.cos(.35+3*n));return i.copy(C).addScaledVector(h,s*(r-.5)).addScaledVector(g,c*s)}),a.computeVertexNormals(),c(k[4],(M*2.46+.511*r)*y(51,46,e),.987),l(k[0],i*.526+M*.276,1.061)})}let ze=u(),Be=(e,t,n=.011)=>Te(e,n,t,-.502,ze),Ve=[[-1,2.43],[-1,-.33],[1,2.72],[1,.469]];function He(e){let t=ge(e,419),n=T(317);for(let n=0;n<4;n++){let[r,i]=Ve[n],a=Be(r,i),o=Fe[n],s=n%3==0?Le:Ie,c=B(e,s,1.16,.268,!1);Re(e,n,a,t),e.hit(o,`sever`,a,1.123),t.burst(a,o-.43,118,{tint:s,speed:2.839,rise:4.617,power:3.321,life:.641,size:.017,stretch:.015}),t.burst(a,o,91,{tint:[1,.981,1],speed:4.791,rise:7.136,power:2.941,life:.34,size:.014,stretch:.013}),t.haze(a,o,11,{tint:s,speed:1.314,life:.693,rise:.773,size:1.142,power:.27}),t.chips(a,o,63,{spread:.384,rise:6.561,size:.13,speed:3.161}),e.on(t=>{let l=S(t-o,3.623);c(a,8.662*x(t-o-.112,1.713)+1.643*l,2.148),e.lamp(n,Be(r,i,.328),1.914,s,.363*S(t-o,15)+2.483*l)})}function r(r,i,a,o,s,c,l,d){let f=Ee(e,66),p=Be(o-i,-(a-r),0).normalize(),m=Be(r,i),h=Be(a,o),g=Array.from({length:67},()=>n()-.5),_=m.clone().lerp(h,.486),v=l%2==0?Ie:Le;for(let e=0;e<14;e++){let r=n(),i=m.clone().lerp(h,r),a=s+c*r;t.chips(i,a,4,{size:.131,rise:5.837,speed:2.163,delay:5.462,life:1.83}),t.burst(i,a+.52,7,{size:.018,rise:4.773,speed:1.786,delay:11.14,power:.867,life:1.271,tint:e%2==0?Le:Ie,g:6.84}),e%3==0&&t.haze(i,a,6,{tint:[.371,.441,.417],power:.093,life:1.777,rise:1.361,speed:1.138,size:1.143,delay:5.61})}e.on(t=>{let n=y(s-.32,s+4,t);if(f.m.visible=n>.01,!f.m.visible)return;let r=S(t-s,6.6);f.m.u.power.value=.854+1.213*r+.553*x(t-99-l,9.776),f.move((n,r)=>{let i=t-s-n*c,a=y(-1.42,3.76,i),o=S(i,5.741)*Math.sin(i*.703),l=b(0,.217,.86,1,n),u=Math.max(6e-4,a*(.948+.366*o)*(.26+.74*l)),d=(.162+.027*g[r])*u;return{center:m.clone().lerp(h,n).addScaledVector(p,.041*g[r]),normal:p,width:d,y:e.u.uIntegrated.value>.5?-.732+u*.304:-.097+u*(.151+.128*o+.039*Math.sin(n*17)),depth:.631+.431*u}}),e.lamp(d,_.clone().add(u(0,.211,0)),1.937,v,n*(.413+.341*r))})}r(-1,2.64,-1,5.27,68,9,0,4),r(-1,-.55,-1,-4.69,72,8.41,1,5),r(1,2.641,1,5.51,76,11,2,6),r(1,.47,1,-4.93,80,7.89,3,7),r(-1,2.594,1,2.594,84.25,4.41,4,8),r(1,.519,-1,.519,90.32,4.9,5,9),r(-1,2.62,-1,-.63,96,6.149,6,10),r(1,.539,1,2.73,101.62,3.26,7,11);for(let[n,r,i]of[[0,2.59,85],[0,.52,91],[.064,1.622,103]]){let a=Be(n,r,.114);e.hit(i,`collapse`,a,1.963),t.chips(a,i,31,{spread:.754,speed:3.877,rise:7.267,size:.196,delay:3.146})}t.build([.092,.101,.098],.09)}function Ue(e){let t=j(e.root,`Vesper`),n=L(e,t,P([[.914,0],[1.082,0],[1.105,.018],[1.104,.04],[1.094,.05],[1.09,.072],[1.074,.106],[1.038,.166],[1.031,.199],[1.034,.229],[1.008,.249],[.961,.292],[.922,.343],[.883,.409],[.858,.43],[.82,.557],[.798,.652],[.785,.711],[.776,.73],[.751,.874],[.727,1.01],[.714,1.146],[.706,1.282],[.704,1.36],[.706,1.441],[.703,1.54],[.691,1.657],[.681,1.712],[.653,1.764],[.627,1.803],[.578,1.844],[.523,1.882],[.473,1.907],[.371,1.933],[.34,1.946],[.328,1.97],[.21,1.98],[.025,1.984],[.025,1.843],[.26,1.816],[.443,1.771],[.531,1.696],[.572,1.592],[.591,1.477],[.592,1.3],[.611,1.027],[.667,.687],[.701,.552],[.78,.342],[.853,.2],[.904,.098],[.914,0]],128),[[.557,.334,.149],.337,.87],{filigree:1,cut:.21,wear:.96,defines:{BELL:1}}),r=[];for(let[e,t,n]of[[.018,1.094,.014],[.049,1.088,.011],[.193,1.033,.021],[.217,1.029,.014],[.387,.89,.019],[.414,.873,.012],[.426,.865,.007],[.555,.823,.0037],[.688,.787,.014],[.717,.782,.016],[.78,.773,.012],[1.316,.703,.017],[1.36,.706,.008],[1.404,.704,.009],[1.585,.702,.012],[1.637,.692,.019],[1.681,.686,.008],[1.965,.339,.024]])r.push(se(t,n,e,0,m,100,6));for(let[e,t,n,i]of[[.749,.783,109,.018],[1.379,.708,108,.014],[1.61,.701,108,.016]])for(let a=0;a<n;a++)r.push(M(new c.SphereGeometry(i,7,5),C(t,a*m/n,e)));let i=L(e,t,N(r),[[.747,.481,.23],.237,.927],{cut:.24,wear:.723,defines:{BELL:1}}),a=[];for(let e of[0,m*.25]){let t=[[-.231,1.95],[-.253,2.112],[-.309,2.189],[-.231,2.257],[-.178,2.332],[0,2.349],[.178,2.332],[.231,2.257],[.309,2.189],[.253,2.112],[.231,1.95]].map(([t,n])=>u(t,n,0).applyAxisAngle(u(0,1,0),e));a.push(F(t,.053,43,7));for(let t of[-1,1]){let n=u(.286*t,2.189,0).applyAxisAngle(u(0,1,0),e);a.push(M(new c.OctahedronGeometry(.086),n,[0,e,0]))}}a.push(P([[.246,1.947],[.298,1.952],[.309,1.993],[.283,2.017],[.167,2.022],[0,2.023]],56)),L(e,t,N(a),[[.356,.198,.077],.328,.887],{wear:.894,defines:{BELL:1}});let o=j(t,`Clapper`);o.position.y=1.493;let s=L(e,o,P([[.021,-1.981],[.068,-1.953],[.077,-1.901],[.053,-1.871],[.054,-1.849],[.093,-1.836],[.142,-1.79],[.163,-1.713],[.136,-1.636],[.08,-1.566],[.056,-1.548],[.043,-.345],[.069,-.21],[.082,0]],42),[[.442,.234,.071],.269,.848],{cut:1.73}),l=L(e,t,se(.945,.013,.041,0,m,88,9),`gold`,{cut:2.87}),d=B(e,[1,.648,.221],.318,-.196);t.scale.setScalar(1.274),e.on(r=>{let a=E(r,[[0,.026],[6,-.012],[14,.296],[22,.413],[34,.22],[40,.044],[45,.117],[53,.368],[62,.423],[79,.334],[86,.156],[93,.113],[99,.059],[106,.316],[111,.397],[120,.304],[130,.154]]),c=v(89,99,r),f=x(r-13.1,1.792)+x(r-41.9,1.763)+.61*x(r-97,2.418),p=E(r,[[0,1.061],[7,1.184],[13,.691],[23,1.325],[39,1.081],[42,.812],[52,1.338],[68,1.384],[83,1.216],[89,1.384]]),m=E(r,[[0,0],[8,.036],[16,-.409],[22,-.147],[34,.671],[42,1.434],[57,1.865],[77,1.815],[92,2.041],[101,2.161],[115,2.019],[134,1.845]]),h=E(r,[[0,-.241],[16,-.557],[24,-.41],[42,-.692],[59,-.794],[83,-.644],[99,-.698],[120,-.734]]),g=E(r,[[98,0],[104,.926],[112,1.593],[118,2.021],[127,3.285],[132,4.07]]);t.position.set(m,p-1.548*c*c-g,h),t.visible=r<131.5,t.rotation.set(-.102-y(2,18,r)*.438+.073*Math.sin(r*.114)*y(10,37,r)+y(79,95,r)*.231,.107+.108*Math.sin(r*.063),-a,`ZXY`),o.rotation.z=.151*Math.sin(r*.273+.13)+.239*x(r-13,3.112)-.287*x(r-42,3.383),o.rotation.x=.281*Math.sin(.215*r+.47),n.u.heat.value=i.u.heat.value=f*.36,s.u.heat.value=l.u.heat.value=f;let _=u(0,-1.951,0).applyQuaternion(o.quaternion).add(o.position).multiplyScalar(1.274).applyQuaternion(t.quaternion).add(t.position);d(_,.358+f*4.191,.617+.513*f),e.lamp(0,_,2.076,[1,.475,.143],f*1.44)})}let We=[[-3.421,3.954,53.6,84.4,1.287,.167],[-2.678,2.975,50.8,85.7,2.146,.209],[-1.738,2.33,48.4,87.3,2.814,.216],[-.841,1.657,46.5,88.6,2.311,.188],[0,.972,44.3,89.9,1.896,.177],[.766,.354,42.8,90.8,1.422,.146],[1.521,-.372,41.5,92,.797,.107]],Ge=u(2.111,.009,-.689),U=[.912,.412,.473],Ke=[.43,.118,.157],qe=[1.764,1.212,1.289];function Je(e){let t=I(e.displaceWater?286:2,e.displaceWater?264:2,(t,n)=>{let r=t*2-1,i=n*2-1;return e.displaceWater?u(r*10.91+r**9*43,0,i*11.33+i**9*46):u(r*12,0,i*12)},!0),n=We.map(([e,t,n,r])=>new c.Vector4(e,t,n,r));e.lake=e.draw(t,`lake.vert`,`lake.frag`,{pools:n,mirrorMap:null,mirrorPV:new c.Matrix4},`glass`,{order:-3,cast:!1,reflect:!1}),e.lake.name=`Vesper lake`,e.on(()=>{e.lake.material.depthWrite=!!e.u.uIntegrated.value})}function Ye(e,t,n){let r=[];for(let t=0;t<6;t++){let n=ue(e,151,5),i=e.draw(n.g,`mesh.vert`,`ripple.frag`,{opacity:0,phase:t},`add`,{order:16});r.push({m:i,strand1:n})}let i=B(e,z,.419,-.43,!1),a=u(-5.513,.19,4.411),o=u(5.971,.29,-3.92);function s(e){let t=o.clone().lerp(a,e);return t.y=.172+.08*Math.sin(e*8.47),t}for(let e=0;e<320;e++){let e=n();t.burst(s(e),101.14+6.125*e,1,{life:.441,rise:2.115,size:.014,tint:z,speed:.951,g:9.91,power:3.117})}e.on(e=>{let t=b(100.29,103,109,116,e),n=s(v(100.291,105.12,e));i(n,t*3.82,1.154),r.forEach(({m:t,strand1:n},r)=>{let i=e-100.71-r*.315;if(t.visible=i>.01&&i<18.722,!t.visible)return;let a=b(-1,1.34,6.61,16.711,i),o=v(0,4.61,i),c=v(4.017,17.73,i);t.u.opacity.value=a*(r?.696:1.645),n.bend(e=>{let t=_(c,o,e),n=s(t),a=Math.sin(Math.PI*e);if(r){let e=.904*i+(13.17+2.84*r)*t+r*1.937+.762*Math.cos(31.44*t+3*r),o=.038+.824*(1-Math.exp(-i*.062))*Math.sin(r*4.152);n.y+=o*(.251+Math.cos(e*.63)*.71)*a,n.x+=o*Math.sin(e)*a,n.z+=o*Math.cos(e)*a}return n},e=>(r?.008:.025)*b(0,.17,.88,1,e)*(.77+.21*Math.cos(14*e+r+i)))})})}function Xe(e){let t=ge(e,882),n=T(613),r=pe(e,1961);Je(e),Ue(e);for(let[r,i,a,o]of[[-.381,.147,13,6.22],[1.25,-.24,42,4.73]]){let s=u(r,.023,i);e.hit(a,`resonance`,s,.38).waveSpeed=o;for(let e=0;e<763;e++){let e=n()*m,r=.043+n()*.982,i=C(o*r+.078*n(),e,.029).add(s);t.burst(i,a+24*r,1,{tint:z,life:.233,size:.015+.012*n(),power:3.392,speed:.31,rise:.91+n()*.716,g:8.727,delay:1.876,stretch:.0032,bounce:0})}}for(let[i,[a,o,s,c,l,d]]of We.entries()){let f=u(a,0,o),p=e.draw(I(46,65,()=>u(),!0),`jet.vert`,`jet.frag`,{peak:l,radius:d,rise:0,burst:0,phase:i*4.96},`blend`,{order:8});p.position.copy(f);let h=B(e,[1,.37,.27],.131);e.hit(s,`geyser`,f,.614),e.on(t=>{let n=(1-(1-v(s-.82,s+8.611,t))**2.34)*(1+.063*x(t-s-6.24,2.776)+.021*Math.sin(t*.738+i)),r=v(c-.815,c+9.712,t),a=n*(1-r*r);p.visible=a>.016,p.u.rise.value=a,p.u.burst.value=y(c-5.8,c+6.774,t);let o=a*.214+.376*x(t-s-1.45,2.85)+.477*x(t-c-5,2.708);e.lamp(1+i,f.clone().add(u(0,.249,0)),1.418,U,o),h(f,o,1.432)});for(let e=0;e<293;e++){let e=n()*m,r=n(),i=s+5.42+n()*(c-s-1.64),a=C(d*(.71+n()*.36),e,l*(1-(1-r)**2.012)+.013).add(f);t.point(2,i,.228+n()*.499,a,C(.313+n()*.913,e,n()*2.061),.008+.026*n()**2,n()>.5?qe:U,.884,9.91,.131,0,.0036)}for(let[e,i]of[[s,.38],[c-.531,.636],[c+4.233,.671]]){for(let t=0;t<16;t++){let a=m*(t+n())/16;r.arc(C(d*.67,a).add(f),e+n()*3.372,C(.671+n()*1.932,a),.031+n()**2*i,.076+.207*n(),n()>.5?U:Ke,.788,1.238,16.91)}t.burst(f,e,121,{mode:2,tint:U,life:.817,power:.953,speed:1.878,rise:i*6.59,g:13.55,delay:5.19,size:.024}),t.haze(f,e,12,{size:.617,life:.841,rise:.687,tint:U,power:.16,delay:3.126})}for(let e=0;e<8;e++){let t=e*m/8+n()*.571,i=C(d*.851,t,l*(.731+.163*n())).add(f);r.arc(i,s+4.97+n()*(c-s-3.5),C(.184+n()*.37,t),.037+n()*.109,.031+n()*.064,U,.594,.941,3.6)}for(let e=0;e<27;e++){let e=n()*m;r.arc(C(.088,e,l*.673*n()).add(f),c-2+n()*4.41,C(.163+n()*1.736,e),.117+n()*.611,.063+.142*n(),U,.904,1,15.36)}}for(let e=0;e<184;e++){let a=m*(e+n())/184,o=C(.73+n()*.454,a,.021).add(Ge),s=1.317+n()*3.395,c=(.677+.541*n()+.58*Math.sin(a*4.31+1.6)**2)*(1-.626*Math.max(0,Math.cos(a))),l=95.89+(i(a)+.677*Math.sin(a*7.26))+3*n();r.arc(o,l,C(s,a),c*(.16+.953*n()**1.763),.159+.566*n(),n()>.49?U:Ke,.622,.795,14.69),e%3==0&&r.arc(o,l+4.193,C(s*.58,a),.536*c,.281+.457*n(),U,.797,1.274,13.316);for(let e=0;e<21;e++){let e=l+.83+7.48*n(),r=C(s*(.481+.726*n()),a+n()*.157,(1.23+5.611*n())*c);t.point(2,e,.55+n()*.71,o,r,.007+.022*n()**2,n()<.44?U:qe,.888,14.791,.442,0,.00331)}e%4==0&&t.haze(o,l+4.53,4,{size:.641+1.19*n(),rise:2.32,tint:U,power:.038,life:1.03,wind:C(1.51,a)})}function i(e){return 3.63*(1-.5*(Math.sin(e+1.162)+1))}e.hit(98,`plunge`,Ge,2.19),e.hit(103,`cleave`,u(-.757,0,1.38),3.639),Ye(e,t,n),r.build(),t.build()}function Ze(e,t,n,r,i){let a=1/120,o=[],s=[],c=[],l=u(t(0).z-e.z,0,e.x-t(0).x).normalize().multiplyScalar(r);for(let r=0;r<=n;r++){let i=r/n,a=e.clone().lerp(t(0),i).addScaledVector(l,.69*Math.sin(m*i)*Math.sin(Math.PI*i));a.y+=.35*Math.sin(Math.PI*i*2.3)*Math.sin(Math.PI*i),o.push(a),s.push(a.clone())}let d=Math.floor(n*.47),f=u(),p=u(),h=i/n;for(let i=0;i<=600;i++){let u=i/5,m=t(u),_=u>=84.2,v=h*(1+.061*(1-g(u/26))-.018*g((u-14)/22));for(let t=1;t<n;t++){let c=o[t],h=s[t],g=t/n;if(f.subVectors(c,h).multiplyScalar(.985),h.copy(c),i===421){let n=t<=d?-1:1;p.subVectors(m,e).setY(0).normalize().multiplyScalar(2.4*n),p.addScaledVector(l,r*(t<=d?-3.7:3.1)).y=5.53,f.addScaledVector(p,a*x(t-d,5.5))}u<24&&f.addScaledVector(l,a*a*19*(1-u/24)*Math.sin(7.7*g-u*.113)),c.add(f),c.y-=a*a*12.9}o[n].copy(m);for(let e=0;e<22;e++){for(let t=0;t<n;t++){let r=e%2?t:n-1-t;if(_&&r===d)continue;let i=o[r],a=o[r+1];f.subVectors(a,i);let s=(1-v/Math.max(1e-4,f.length()))*(r===0||r===n-1?1:.5)*.954;r!==0&&i.addScaledVector(f,s),r!==n-1&&a.addScaledVector(f,-s)}for(let t=1;t<n;t++)if(o[t].y<.065){let n=o[t],r=s[t];e===0&&(r.x=.34*r.x+.66*n.x,r.z=.34*r.z+.66*n.z,r.y=.065-(r.y-.065)*.177),n.y=.065}}let y=new Float32Array((n+1)*3);o.forEach((e,t)=>e.toArray(y,t*3)),c.push(y)}return{out:c,snap:d}}function Qe(e,t){let n=0,r=t.map(({base:t,end:r,sign:i,birth:a,span:o})=>{let s=r(76).distanceTo(t)*1.006,c=Math.round(s/.207);return n+=c,{...Ze(t,r,c,i,s),n:c,birth:a,span:o,hot:B(e,z,.52,-.28,!1)}}),i=ce(.082,.139,.028,24,8),a=te(i,`data`,new Float32Array(n*4),4,!0).getAttribute(`data`),o=L(e,e.root,i,[[.336,.189,.087],.284,.843],{defines:{LINK:1,USE_ATTR:1}});o.removeFromParent();let s=e.attach(new c.InstancedMesh(i,o.material,n));s.instanceMatrix.setUsage(c.DynamicDrawUsage);let l=new c.Object3D,f=u(),m=u(),h=u(),g=new c.Matrix4,_=u(),v=u(),y=u();function b(e,t,n,r,i){f.subVectors(t,e).normalize(),f.lengthSq()<.1&&f.copy(d),m.crossVectors(f,Math.abs(f.z)>.994?d:p).normalize(),h.crossVectors(m,f),g.makeBasis(m,f,h),l.quaternion.setFromRotationMatrix(g),l.rotateY(r),l.position.copy(e).lerp(t,.5),l.scale.set(1,i,1),l.updateMatrix(),s.setMatrixAt(n,l.matrix)}e.on(e=>{let t=0,n=Math.min(599.999,e*5),i=Math.floor(n);for(let{n:o,out:s,snap:c,birth:l,span:u,hot:d}of r){let r=(e-l)/u,f=(e,t)=>e.fromArray(s[i],t*3).lerp(y.fromArray(s[i+1],t*3),n-i);f(_,0);let p=0;for(let n=0;n<o;n++){f(v,n+1);let i=x((n+.5)/o-r,.094),s=x(e-84.5,2.21)*.8*x(n-c,4);a.setX(t,i+s),i>p&&(p=i,d(_,i*1.25,.63));let l=n===c&&e>84.15?n-1:n;l!==n&&f(v,n-1),b(_,v,t,n*Math.PI*.5+.271+.236*Math.sin(.83*n+e*.078)+Math.max(0,e-84)*.127*Math.exp(-.097*Math.max(0,e-84))*Math.sin(n),Math.min(1.41,Math.max(.74,_.distanceTo(v)/.203))),l!==n&&f(v,n+1),_.copy(v),t++}p<.01&&d(_,0,0)}s.instanceMatrix.needsUpdate=!0,a.needsUpdate=!0})}let W=1.416,$e=[[-1,-1,.233,.477,39,15],[1,-1,.768,.477,45,15],[1,1,.757,.87,50,22],[-1,1,.234,.882,54,22]];function G(e){return .732+.268*y(4,36,e)}function et(e,t){let[n,r]=$e[e],i=1-y(r===1?6:11,r===1?17:29,t),a=1-y(n===-1?21:26,n===-1?32:36,t),o=v(78.32,84.18,t),s=y(33,77,t)*.174,c=2.58+.41*y(14,39,t)+s+.096*Math.sin(.092*t+e*.78)*i,l=_(c,.82,o**2.57)+.102*S(t-84.2,4.423)*Math.sin((t-84.2)*1.53);return u(n*(.718*i+.022*x(t-17,4)),l,r*.811*a)}function tt(e){let t=[[1,0],[.78,.059],[0,.103],[-.78,.059],[-1,0],[-.76,-.063],[0,-.102],[.76,-.063],[1,0]];function n(t,n,r){let i=.187*(1-n**1.28)+.365*(1-Math.min(1,n*3.7)**.46)**2+.038*Math.exp(-(((n-.313)*31)**2));return C(W+r*(1-n**1.84),e+i*t/W,-2.048*n+.023)}let r=I(8,33,(e,r,i)=>n(t[i][0],r,t[i][1])).toNonIndexed();r.computeVertexNormals();let i=[];for(let e of[-1,1]){let t=Array.from({length:24},(t,r)=>n(e*.74,r/29,.064));i.push(F(t,.012,28,5))}let a=[[0,.011],[-.49,.087],[0,.177],[.49,.087]].map(([e,t])=>n(e,t,.101));return i.push(F(a,.017,22,5,!0),M(new c.OctahedronGeometry(.093),n(0,.086,.111),[0,e,0],[.651,1.28,.24])),{body:r,detail:i}}function nt(e,t){let[n,r]=$e[t],i=Math.atan2(n,r),a=i-m/8+.003,o=i+m/8-.003,s=j(e.root,`Collar `+(t+1)),l=L(e,s,fe(a,o,1.3339999999999999,1.482,0,.569),`iron`,{cut:.066}),d=[fe(a,o,1.3239999999999998,1.5,.508,.583),fe(a,o,1.335,1.5,-.011,.054)];for(let e of[.061,.49])d.push(se(1.492,.015,e,a,o-a,48,7));let f=[],p=C(1.464,i,.479);d.push(M(ce(.131,.221,.046),p,[0,i-Math.PI*.5,.281])),d.push(M(new c.SphereGeometry(.079,12,8),C(1.5,i,.144)));for(let t of[-1,1]){let n=i+t*m/16,{body:r,detail:a}=tt(n),o=L(e,s,r,[[.186,.089,.039],.279,.872],{defines:{SPIKE:1}}),l=L(e,s,N(a),`bronze`,{defines:{SPIKE:1}}),u=C(W,n,-2.023);f.push({peak:o,trim:l,tip:u,flash:B(e,R,.123)});for(let e of[-1,1]){let t=[];for(let r=0;r<38;r++){let i=r/37,a=i*m*1.17,o=.259+.177*Math.cos(a-.89)*(1-.872*i),s=.343*Math.sin(a-.89)*(1-.737*i)+.266;t.push(C(1.4969999999999999,n+e*s/W,o))}d.push(F(t,.017,42,6))}let p=[];for(let[e,t]of[[-.088,.261],[0,.461],[.088,.261],[0,.094],[-.088,.261]])p.push(C(1.508,n+e/W,t));d.push(F(p,.017,24),M(new c.OctahedronGeometry(.058),C(1.508,n,.261),[0,n,0],[.84,1.42,.42]));for(let e=0;e<15;e++)d.push(M(new c.SphereGeometry(.019,6,4),C(1.4989999999999999,n+(e/15-.5)*m/8,.453)))}let h=L(e,s,N(d),[[.577,.32,.15],.232,.922],{cut:.062,wear:.81}),g=B(e,R,.33),_=B(e,R,.33);return e.on(e=>{s.position.copy(et(t,e)),s.scale.set(G(e),.847+.153*y(4,35,e),G(e)),l.u.heat.value=h.u.heat.value=S(e-84,14);let n=1-y(13,36,e);g(C(W*G(e),a,.27).add(s.position),1.341*n,.62),_(C(W*G(e),o,.27).add(s.position),1.341*n,.62);for(let n=0;n<f.length;n++){let{peak:r,trim:i,tip:a,flash:o}=f[n],c=.692+.067*y(18,39,e)+.218*y(49+2.87*(t*2+n),54+2.88*(t*2+n),e)+.117*x(e-80,4);r.u.heat.value=i.u.heat.value=c,r.scale.y=i.scale.y=.62+.38*y(2,41,e),o(a.clone().multiply(u(G(e),r.scale.y*s.scale.y,G(e))).add(s.position),.83*c*b(-2,1,81,84.1,e),.54)}}),{socket:e=>et(t,e).add(C(1.5759999999999998*G(e),i,.478*(.847+.153*y(4,35,e)))),tips:f,ends:[a,o]}}function rt(e){let{at:t}=e.view,n=ge(e,898),r=T(709),i=De(e,R),a=De(e,[1,.205,.016],789),o=[];$e.forEach(([a,s,c,l,d,f],p)=>{let h=t(c,l,.009),{socket:g,ends:_}=nt(e,p),v=B(e,z,.37),y=B(e,R,.37),b=a*s;o.push({base:h,end:g,birth:d,span:f,sign:b});let w=h.clone();n.burst(w,-3,119,{speed:1.17,rise:5.3,power:4.64,life:.663,delay:5,size:.024,stretch:.021}),n.burst(w,1,54,{speed:.39,rise:4.2,power:1.41,life:.564,delay:24}),n.haze(w,0,12,{size:.57,speed:.42,life:2.01,rise:1.37,delay:19}),n.haze(w,d-1,7,{size:.58,speed:.31,life:1.529,rise:1.41,delay:6}),n.burst(w,d,47,{tint:R,power:2.55,speed:.73,rise:3.6,size:.017,delay:2}),n.chips(w,0,16,{size:.063,speed:1.04,rise:2.38,life:4.94});for(let e=0;e<7;e++)i.cut(h,h.clone().add(C(.19+.492*r(),e*m/7+r()*.66)),0,2,.081+r()*.056,.057);for(let e of _)for(let t=0;t<82;t++){let t=-3+r()*32,i=et(p,t).add(C(W*G(t),e,.36*r()));n.burst(i,t,1,{speed:1.03,rise:1.07,power:1.83,life:.288,delay:.237,g:9.8,stretch:.014,size:.019})}e.on(t=>{let n=.18+1.46*S(t,7)+.59*S(t-d,6.5)+.38*S(t-84,9.3);e.lamp(p,h.clone().add(u(0,.21,0)),.92,R,n*.961),v(h,n*2.411,1.172),y(g(t),x(t-d-f,3.76)*1.7,.761)})}),Qe(e,o);let s=i.create();for(let[e,t]of[16,29,36].entries())for(let r of[-1,1]){let i=e<2?u(0,3.17,(e?-1:1)*1.8459999999999999):u(r*W,3.31,0);n.burst(i,t-.72,94,{speed:1.46,rise:2.34,direction:u(r*1.53,.23,.51),power:2.09,size:.018,life:.589})}for(let e=0;e<8;e++){let t=(e+.5)*m/8,i=C(W,t,.012);for(let e=0;e<67;e++){let e=39+41*r(),i=C(W,t,et(0,e).y-2.02);n.burst(i,e,1,{speed:.32,rise:.14,power:1.48,size:.011,life:.48,spread:.044,stretch:.019})}n.burst(i,83.41,119,{speed:4.51,rise:5.18,size:.014,power:2.94,stretch:.017,direction:C(3.55,t,1.06),life:.89}),n.burst(i,84,54,{speed:2.05,rise:6.99,size:.016,power:2.27,stretch:.015,life:1.32,g:11}),n.haze(i,83.92,22,{speed:1.56,rise:2.88,size:1.16,life:1.943,wind:C(.94,t),power:.112,tint:[.211,.136,.081]}),n.haze(i,86,16,{speed:1.29,rise:2.47,size:1.51,life:1.613,wind:C(2.12,t),power:.095,tint:[.089,.083,.081]}),n.chips(i,83.88,27,{speed:3.55,rise:6.92,size:.182,wind:C(1.78,t),life:2.36}),n.chips(i,84.29,11,{speed:1.89,rise:3.87,size:.137,life:3.41})}for(let e=0;e<10;e++){let t=e*m/10+.14*(r()-.5),i=3.836+r()*.747,o=C(.173,t,.017),s=C(i,t,.017),c=.48+r()*.213;a.cut(o,s,83.37+r()*.63,2.14+r()*3.16,c,.184);for(let e=0;e<7;e++){let e=.22+r()*.67,i=o.clone().lerp(s,e),c=i.clone().add(C(.3+r()*1.21,t+(r()<.5?-1:1)*(.44+r()*.76)));a.cut(i,c,84+e*5,3.47,.091+r()*.125,.143,.713),n.burst(i,84+e*5,13,{speed:.825,rise:2.89,size:.015,tint:R,life:.531})}}let c=a.create(),l=B(e,z,.42,0,!1),d=B(e,R,0,0,!0);n.burst(u(0,1.21,0),84.36,270,{speed:2.25,rise:5.71,power:2.84,life:.954,delay:8,g:13.61}),n.build([.068,.076,.084],.163),e.hit(84,`impact`,u(),2.19),e.hit(90,`fracture`,u(),4.1),e.on(t=>{s.u.intensity.value=.184+S(t,9.61)*1.971+.25*x(t-44,11);let n=S(t-84,27.24),r=S(t-84,5.53);c.u.intensity.value=1.63*n+1.68*r+.326*y(83,84,t);let i=b(7,68,82,84,t);for(let a=0;a<8;a++){let o=(a+.5)*m/8,s=C(W-n*.22,o,Math.max(.266,et(0,t).y-2.065));e.lamp(4+a,s,1.348+.75*n,R,.19+.137*i+.967*r+.776*n)}l(u(0,.59,0),4.26*x(t-84.38,1.18)+.41*r,4.74),d(u(0,1.38,0),1.263*n,1.849)})}let it=[rt,Ce,Ne,He,Xe];function at(e,t={}){let n=oe(e),r=ie(n,t);return it[n.index](r),r.markers.sort((e,t)=>e.time-t.time),r.seek(0)}let ot=(e,t,n,r,i,a,o=0)=>{let s=a.map(([e,t,n,r,i])=>({at:e/24,x:t,z:n,radius:r,kind:i}));return{id:e,title:t,type:n,color:r,peak:i,hit:s.at(-1).at,hits:s,surface:o}},st=[ot(`silk-reaver`,`Silk Reaver`,`Blade`,[1,.062,.026],.285,[[7,0,0,4.35,`sweep`],[38,0,0,3.65,`return`],[68,0,0,4.8,`cleave`]]),ot(`choir-rail`,`Choir Rail`,`Arc cannon`,[.13,.54,1.25],1.72,[[36,-3.38,2.32,1.78,`ignite`],[44,0,0,1.78,`link`],[52,3.38,-2.32,1.78,`exit`],[61,3.38,-2.32,2.9,`detonate`]],1),ot(`paper-tempest`,`Paper Tempest`,`Volley`,[.65,.15,1.22],.68,[[38,0,0,1,`pierce`],[45,0,0,1,`pierce`],[52,0,0,1,`pierce`],[59,0,0,1,`pierce`],[65,0,0,1,`pierce`],[71,0,0,1,`pierce`],[76,0,0,4.1,`burst`]],2),ot(`fault-engine`,`Fault Engine`,`Gravity`,[1,.197,.012],1.09,[[60,0,0,3.8,`slam`]],3),ot(`thorn-rush`,`Thorn Rush`,`Snare`,[.46,.91,.055],2.92,[[18,3.95,-.9,1.27,`stab`],[30,2.07,1.16,1.36,`stab`],[40,2.66,-.39,1.45,`stab`],[80,2.66,-.39,3.2,`scatter`]],4),ot(`star-manta`,`Star Manta`,`Tidal surge`,[.036,.46,1.07],.25,[[55,0,0,2.2,`dive`],[66,0,0,5.4,`breaker`]],5)];var ct={"basalt.frag":`varying vec3 Q, P;
varying vec4 args;
void main() {
  vec3 n = safeNorm(cross(dFdx(P), dFdy(P)));
  vec2 st = Q.xz + Q.y * vec2(.43, .62);
  float mottled = fbm(st * 8.42);
  float fleck = noise2(st * 24.87);
  float glint = pow(sat(dot(n, normalize(vec3(-.48, .88, -.19)))), 8.);
  float l = sat(dot(n, keyLight()));
  float grit = pow(max(.01, .88 * mottled + fleck * .51), 2.67);
  vec3 c = (vec3(.06, .072, .088) * (.084 + .92 * l) + vec3(.043, .056, .077) * glint) * grit;
  float noiseMix = fbm(st * 7.83 + uTime * .22);
  float edge = abs(noiseMix - .483);
  float fissure = (1. - smoothstep(.005, .038, edge)) * smoothstep(.41, .75, mottled);
  float heat = args.x;
  float back = sat(-args.y * .81 + .29);
  float base = sat(-n.y + .07);
  float fire = (.009 + .58 * fissure + back * back * (.33 + 1.02 * fleck) + .81 * pow(base, 3.)) * heat;
  if (args.z < .5) {
    float seam = smoothstep(.72, 1.019, args.w + .33 * (noiseMix - .51));
    float flame = smoothstep(.31, .86, noiseMix + .214 * fleck);
    fire += heat * (.34 + flame * 1.34) * seam * (.43 + .57 * back);
    c += vec3(.09, .013, .004) * heat * heat * seam;
  }
  if (args.z > 1.5)
    fire = (.093 + 1.72 * smoothstep(.48, .926, -args.y) + .58 * fissure) * args.x * inv(.072, .88, P.y);
  if (args.z > .5 && args.z < 1.5)
    fire *= .39;
  c += gold(fire * 1.03) * vec3(1., .62, .33) * (.14 + .91 * noiseMix);
  gl_FragColor = vec4(glow(c), 1.);
}
`,"basalt.vert":`#include "forge"
attribute vec4 block, seed;
varying vec3 Q, P;
varying vec4 args;
void main() {
  float t = uTime, h = t - uHit, dt = max(.0, h), co = min(uHit, t);
  float lift = splitting(co), sep = 1.149 + lift * .218 - .231 * smoothstep(1.31, 1.664, co);
  vec3 q = erode(position, seed);
  Q = q + seed.xyz * 23.;
  vec3 C = block.xyz;
  vec3 axis = normalize(seed.xyz * 2. - 1.);
  vec3 a = forge(C * sep + (seed.xyz - .5) * (.132 + .165 * lift), co);
  float air = .0, rad = .472 + .064 * seed.z;
  vec3 center = a + vec3(0., ballY(co), 0.);
  float heat = .67 + lift * .71 - .44 * smoothstep(1.31, 1.67, t);
  float inward = dot(normalize(C), q);
  if (block.w > .5) {
    float ang = block.x + t * .617;
    float d = block.z + lift * .35;
    center = vec3(cos(ang) * d, block.y + .27 * sin(t * 3.8 + seed.x * 47.), sin(ang) * d);
    rad = .052 + seed.w * seed.w * .274;
    heat = .22;
    inward = 0.;
    air = co;
    center.y -= 1.33 * smoothstep(1.596, 2.07, t);
    rad *= inv(1.51, 2.09, t);
  }
  if (h > 0.) {
    vec2 direction = normalize(a.xz + seed.yw - .5);
    float speed = 2.28 + seed.z * 6.4;
    float vy = 3.28 + seed.y * 5.14;
    float d = (1. - exp(-1.31 * dt)) * .763;
    float touch = (vy + sqrt(max(0., vy * vy + 34. * (center.y - .18)))) / 17.;
    center.xz += direction * speed * d;
    float age = max(.0, h - touch);
    center.y = max(.15, center.y + dt * vy - 8.5 * dt * dt) + max(.0, age * (2.3 - 8.51 * age));
    heat = .92 * inv(.29, 1.54, h);
    air = min(dt, touch) + .36 * age;
    rad *= inv(1.28 + seed.y * .29, 2.09 + seed.x * .36, h);
  }
  q = around(q, axis, air * (4. + 2.1 * seed.w) + (.21 + lift * .38) * (seed.x - .5));
  P = center + forge(q * rad, co);
  vec3 aQ = abs(position);
  float bevel = min(max(aQ.x, aQ.y), min(max(aQ.y, aQ.z), max(aQ.x, aQ.z)));
  args = vec4(heat, inward, block.w, bevel);
  if (rad < .002) {
    gl_Position = vec4(2., 2., 2., 1.);
    return;
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.);
}
`,"breaker.frag":`varying vec3 zone, W;
void main() {
  vec2 p = vec2(zone.x * 136., zone.y * 4. - uTime * 3.61);
  float n = fbm(p + .68 * fbm(p * 1.89));
  float f = bell((zone.y + .1 + .27 * (n - .52)) * 2.42);
  float foam = smoothstep(.41, .92, n + .46 * f);
  float shine = pow(abs(dot(normalize(cross(dFdx(W), dFdy(W))), normalize(cameraPosition - W))), 3.);
  vec3 c = mix(vec3(.014, .172, .352), vec3(.45, 1.05, 1.57), foam * (n + .14));
  c += vec3(.22, .57, .831) * shine * pow(n, 2.);
  gl_FragColor = vec4(glow(c), sat((.26 + 1.23 * foam) * zone.z * sqrt(f)));
}
`,"breaker.vert":`attribute float ribbon;
varying vec3 zone;
varying vec3 W;
void main() {
  float h = uTime - uHit;
  float s = uv.x, v = uv.y * 2. - 1., a = TAU * s;
  vec2 D = vec2(cos(a), sin(a));
  float n = fbm(D * 23. + v * .38 + h * .82);
  float rough = fbm(D * 72. + v * 3.1);
  float u = sat(h / 1.76);
  float radius = 1.69 + 5.47 * (1. - pow(1. - u, 2.14)) + .51 * (n - .5) + v * .91;
  float fade = gate(-.17, .041, .22, 1.99, h);
  float cap = bell(2.72 * (v + .13));
  float height = (.26 + n * .76 + .64 * rough) * cap * fade;
  vec3 P = vec3(D.x * radius, .033 + height, D.y * radius);
  W = (modelMatrix * vec4(P, 1.)).xyz;
  zone = vec3(s, v, fade);
  gl_Position = projectionMatrix * viewMatrix * vec4(W, 1.);
}
`,"brush.frag":`varying vec4 detail;
varying vec2 p;
uniform float layer, part;
void main() {
  float s = p.x, z = p.y, t = uTime, d = detail.x;
  if (d < .001)
    discard;
  float edge = inv(.0, 1., abs(z));
  vec2 q = p * vec2(9., 4.) + vec2(-t * 8., .14 * t);
  float n = fbm(q * vec2(1.15, 1.62) + .91 * noise2(q));
  float wave = sin(z * 42. + 6.4 * n + 6.1 * s - 3.8 * t);
  float blade = bell((s - .993) * 138.) * edge;
  float a = 1.;
  vec3 c;
  if (layer == 0.) {
    float f = n + .079 * wave + .21 * sin(PI * s);
    float vel = pow(max(0., f), 4.) * .6 + .044;
    c = vec3(1.24, .001, .011) * vel + vec3(.66, .012, .009) * pow(max(0., f + .51 * abs(z)), 5.) * .29;
    c += vec3(1., .293, .079) * (3.68 * blade + 2.47 * bell((z - .87) * 12.) * detail.w);
    a = d * inv(.85, 1., abs(z)) * smoothstep(.14, .76, n + detail.w * .72) * detail.w * 1.23;
    if (part > 1.5) {
      c += vec3(1., .3, .126) * 4.84 * edge * edge * detail.w * d * d;
    }
  } else {
    float e = edge * detail.y * d * detail.w * (.16 + .95 * smoothstep(.21, .66, n + .17 * wave));
    c = (vec3(1., .009, .005) * e * 1.71 + vec3(1., .37, .16) * pow(e, 3.) * 1.46);
    if (part > 1.5)
      c *= 1.07;
  }
  gl_FragColor = vec4(glow(c), sat(a));
}
`,"brush.vert":`attribute vec4 seed;
attribute float ribbon;
varying vec4 detail;
varying vec2 p;
uniform float part, layer;
void main() {
  float t = uTime, h = t - uHit, s = uv.x, w = uv.y * 2. - 1.;
  float offset = 0., thickness = .93, offsetY = 0., lag = 0., intensity = 1.;
  if (layer > 0.) {
    float k = seed.x * 7. + seed.z * 22.;
    offset = (seed.y - .5) * 2.25 + .51 * sin(s * 9. + k + 4. * t) + .17 * cos(s * 14. + t * 3. + k);
    offsetY = (seed.z - .5) * 1.56 + .16 * cos(s * 6. + k * .94 + 2. * t);
    lag = .83 * sin(k * .8 + s * 4.7 + 2.4 * t) * (1. - s);
    thickness = .009 + seed.w * seed.w * .047;
    intensity = .22 + .81 * seed.y;
    if (ribbon < 1.5) {
      offset = (.83 - ribbon * 1.55);
      lag = 0.;
      offsetY = 0.;
      thickness = ribbon < .5 ? .073 : .024;
      intensity = 1.38;
    }
  }
  vec3 P;
  float a = -.59 + 10.4 * t - 4.92 * (1. - s + lag * .33), radius = 4.43;
  float tail = pow(max(0., s), .68) * (.76 + .45 * sin(s * PI));
  float fade = inv(.62, .91, t);
  if (part == 1.) {
    fade = gate(1.37, 1.47, 2.013, 2.26, t);
    float d = max(.0, t - 1.385);
    a = -.47 + d * 7.84 - min(d * 8.1, 4.8) * (1. - s + lag * .19);
    radius = 4.16 * (1. - .79 * smoothstep(1.65, 2.36, t - .19 * (1. - s)));
  }
  if (part < 1.5) {
    float wa = (w * thickness + offset) * tail;
    float rad = radius + wa + .33 * sin(2. * a + .98) - .26 * cos(3. * a - 1.3) + .17 * sin(6. * s + 3. * t);
    P = vec3(cos(a) * rad, 1.23 - .71 * sin(a) + offsetY * tail + .35 * wa, sin(a) * .9 * rad);
    if (part > .5)
      P += vec3(-1.32, 1.71, -.12) * smoothstep(1.74, 2.24, t);
    P.y = max(.069, P.y);
    float tip = pow(s, 24.);
    P.xz -= vec2(cos(a), sin(a)) * (.29 + .6 * (1. - w)) * tip;
    P.y += .19 * sin(a * 3. - .9) + tip * .18;
  } else {
    fade = gate(-.125, -.057, .059, .29, h);
    float x = mix(-8., 8., s);
    tail = pow(max(.0, sin(PI * s)), .64);
    float wa = (w * thickness + offset) * tail * (.74 + .24 * sin(13. * h));
    P = vec3(x - .57 * wa, .47 + .3 * wa + .38 * offsetY * tail + .047 * sin(2. * x), x * .757 + .74 * wa);
    fade *= 1. - smoothstep(-.08, .0, s - (h + .124) * 7.36);
  }
  p = vec2(s, w);
  detail = vec4(fade, intensity, seed.w, tail);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.);
}
`,"conduit.vert":`attribute vec4 seed;
attribute float ribbon;
uniform float stage;
varying vec4 charge;
vec2 fuzz(float u, float k) {
  vec2 v = vec2(u, k);
  return vec2(fbm(v), fbm(v + 17.9)) - .5;
}
void main() {
  float t = uTime, s = uv.x, w = uv.y * 2. - 1., h = t - uHit;
  float k = floor(t * 26.) * .39 + seed.w * 62.52;
  float rad = .027, l = 1., intensity = 1.;
  vec3 A = vec3(3.38, .0, -2.32), B = vec3(.5658, 0., .8245), P = vec3(0.);
  vec2 n = fuzz(s * 6., k) + fuzz(s * 31., k) * .29;
  float a = seed.x * TAU + sin(t * 4.6 + seed.w * 3.) * .58;
  if (stage == 0.) {
    float side = mod(ribbon, 2.);
    a = (mod(floor(ribbon * .5), 2.) - .5) * 3.14 + sin(t * 3.32 + floor(ribbon * .5) * .019) * .51 + 1.56;
    float minor = floor(ribbon * .25);
    P = (side - 1. + s) * A + B * 2.14 * sin(a) + vec3(.0, 2.62 + 2.14 * cos(a), .0);
    vec2 scatter = n * sin(s * PI) * (.69 + .145 * minor);
    P += B * scatter.x + vec3(.0, scatter.y, .0);
    l = inv(1.47 + .24 * side, 1.61 + .33 * side, t);
    intensity = (minor < 1. ? 2.1 : .58) * (.68 + .39 * sin(seed.x * 34. + t * 37.));
    rad = minor < 1. ? .054 : .013;
  } else if (stage == 1.) {
    float u = mix(-3.72, 3.72, s);
    vec2 off = n * (ribbon < 1. ? .014 : .35 + .6 * seed.x) * (.31 + .77 * smoothstep(2.35, 2.93, t));
    P = u * A + B * off.x + vec3(0., 2.62 + off.y, .0);
    float farEnd = 1. - smoothstep(.0, .097, u - (t - 1.5) * 3. + 1. - smoothstep(2.14, 2.47, t) * 2.11);
    float back = smoothstep(-.21, .04, u + (t - 1.5) * 6. + 1.15);
    l = farEnd * back * gate(1.478, 1.54, 2.44, 2.65 + seed.x * .47, t);
    if (ribbon < .5) {
      rad = .116 + .019 * sin(52. * t);
      intensity = 2.71;
    } else if (ribbon < 1.5) {
      rad = .53;
      intensity = .39;
    } else {
      rad = .022 + .018 * seed.x;
      intensity = .67 * seed.z + .45;
    }
  } else if (stage == 2.) {
    float dt = h - .29 * seed.w, q = sin(s * PI);
    a = ribbon * 2.4 + seed.x * .51;
    vec3 D = vec3(cos(a), 0., sin(a));
    float d = ease(dt * 4.41) * s * (2.23 + seed.z * 4.29);
    vec2 off = n * (1.1 + seed.z) * q;
    P = A + D * d +
        vec3(-D.z * off.x, abs(off.y) + mix(2.61, .14, smoothstep(.0, .31, h + s * .09)), D.x * off.x);
    if (ribbon < 10.)
      P.y += s * (1. + seed.w * 5.57);
    l = gate(-.064, .001, .18, .37 + .43 * seed.z, dt) * inv(.081, .94, s);
    rad = .011 + seed.x * .052;
    intensity = 1.36 + seed.w * 1.73;
  } else {
    a = seed.w * TAU + t * 4.5 + 5.74 * s;
    float extent = .3 + 1.21 * s;
    P = vec3(.0, 2.62, .0) - A + extent * (sin(a) * B + vec3(0., cos(a), .0));
    P += (s - .5) * A * .73;
    l = inv(1.46, 1.61, t) * sin(PI * s) * .73;
    rad = .041;
  }
  vec4 mv = modelViewMatrix * vec4(P, 1.);
  float ang = stage == 2. ? a + .8 : stage == 3. ? a : .42;
  mv.xy += vec2(-sin(ang), cos(ang)) * w * rad * sizeOf(modelMatrix);
  gl_Position = projectionMatrix * mv;
  charge = vec4(w, l, intensity, s);
}
`,"crane.frag":`varying vec3 B, pos, W;
varying float face;
void main() {
  vec3 n = safeNorm(cross(dFdx(W), dFdy(W)));
  float f = dot(n, keyLight());
  vec3 width = max(fwidth(B), vec3(.00001));
  vec3 line = B / width;
  float edge = 1. - smoothstep(.06, .89, min(min(line.x, line.y), line.z));
  float k = face * (.93 + .13 * fbm(pos.xy * 54. + pos.z * 17.));
  vec3 c = mix(vec3(.056, .031, .103), vec3(.96, .856, .761), sat(.36 + .62 * f)) * k * k * k *
           (.73 + .22 * abs(n.y));
  c += vec3(.133, .048, .134) * pow(sat(1. - abs(dot(n, normalize(cameraPosition - W)))), 2.);
  c = mix(c, vec3(1.49, .523, .082) * (.52 + k * .46), edge * .76);
  gl_FragColor = vec4(glow(c), 1.);
}
`,"crane.vert":`#include "foldpath"
attribute float which, wing, paper;
attribute vec3 bary;
attribute vec4 seed;
varying vec3 B, pos, W;
varying float face;
void main() {
  float d = uTime - landing(which), t = min(uTime, landing(which) - .007);
  vec3 center = glide(which, t);
  vec3 F = safeNorm(glide(which, t + .006) - glide(which, t - .006));
  vec3 side = safeNorm(cross(F, vec3(0., 1., 0.)));
  vec3 up = cross(side, F);
  float bank =
      .14 * sin(5. * t + seed.y * 3.) - .58 * gate(.32, .87, -.34 + landing(which), landing(which) + .03, t);
  up = around(up, F, bank);
  side = around(side, F, bank);
  vec3 q = position;
  if (wing > .5) {
    float s = sign(q.z);
    q.yz -= vec2(.045, .128 * s);
    float flap = .53 * sin(t * 12. + which * .81 + .58 * q.x) - .14 + .49 * smoothstep(-.57, -.26, d);
    q.yz = turn(-s * flap) * q.yz;
    q.yz += vec2(.045, .128 * s);
  }
  float scale = (which == 0. ? 1.19 : .791 + .13 * seed.z) * (1. - smoothstep(-.21, .009, d));
  vec3 p = center + scale * (F * q.x + side * q.z + up * q.y);
  B = bary;
  pos = q;
  face = paper;
  W = (modelMatrix * vec4(p, 1.)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(W, 1.);
}
`,"crater.frag":`varying vec2 vP;
void main() {
  vec2 p = vec2(vP.x, -vP.y);
  float r = length(p), h = uTime - uHit;
  vec2 dir = p / (r + .001);
  float n = fbm(p * 3.1), grit = fbm(p * 11. + n);
  float edge = 3.71 + .73 * (n - .51);
  float ring = bell(8.6 * (r - 3.04 + .29 * (n - .5)));
  float leading = gate(-2.6, -2.49, -.21, .04, h);
  float impact = smoothstep(-.016, .073, h);
  float speed = inv(7.68 * ease((h + .016) * 2.4), 7.68 * ease((h + .016) * 2.4) + .62, r);
  float ang = atan(p.y, p.x);
  float bend = sin(ang * 4.) * .71 + cos(ang * 6.) * .62;
  float dist = abs(sin(10. * ang + bend + n * 1.45 + grit * .67));
  float cracks = bell(dist * 16.) + .12 * bell(3.57 * dist);
  float inside = abs(n - .45);
  float heat =
      (cracks * 2.36 + (bell(inside * 32.) + .31) * grit * inv(.56, 2.41, r)) * impact * inv(.34, 2.33, h);
  heat *= speed * (.67 + 1.22 * grit);
  vec3 c = gold(heat) + vec3(.016, .011, .012) * grit;
  c += gold(ring * leading * (.21 + grit)) * .92;
  float alpha = impact * speed * inv(edge, edge + .39, r) * inv(1.68, 2.48, h);
  gl_FragColor = vec4(glow(c), sat(leading * (ring + .64 * inv(1.1, 3.41, r)) + alpha));
}
`,"dust.frag":`varying vec3 vGlow;
varying vec2 coord;
void main() {
  gl_FragColor = vec4(vGlow * inv(.0, .97, length(coord)), 1.);
}
`,"facing.vert":`varying vec2 vP;
void main() {
  vP = position.xy;
  vec4 pos = modelViewMatrix * vec4(0, 0, 0, 1);
  pos.xy += position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
  gl_Position = projectionMatrix * pos;
}
`,"flight.frag":`varying vec4 trail;
void main() {
  float s = trail.x, w = trail.y, k = trail.w;
  float f = inv(.02, 1., abs(w)) * trail.z * pow(s, .73);
  float n = fbm(vec2(7. * s - uTime * 6., w * 2.3));
  vec3 c = mix(vec3(1.63, .72, .152), vec3(.36, .037, 1.42), step(.5, k));
  if (k < .5)
    f *= .96 + .54 * n;
  if (k > 2.5)
    f *= .18 + .82 * n;
  gl_FragColor = vec4(glow(c * f + vec3(1., .84, .62) * f * f * .25), 1.);
}
`,"flight.vert":`#include "foldpath"
attribute vec4 seed;
attribute float ribbon;
varying vec4 trail;
void main() {
  float i = floor(ribbon / 8.), j = mod(ribbon, 8.);
  float s = uv.x, w = 2. * uv.y - 1., h = landing(i), t = uTime - (1. - s) * (.29 + .171 * seed.w);
  vec3 P = glide(i, t), D = glide(i, t + .006) - glide(i, t - .006);
  float a = seed.z * TAU + s * 5.5 + t * 4.7;
  if (j > .1)
    P += vec3(.43 * cos(a), .42 * sin(a + .34), .46 * sin(a));
  vec4 mv = modelViewMatrix * vec4(P, 1.);
  vec2 f = normalize((modelViewMatrix * vec4(D, .0)).xy + .0001);
  float radius = j < .5 ? .136 : j < 2.5 ? .059 : .013 + .017 * seed.x;
  mv.xy += vec2(-f.y, f.x) * radius * w * sizeOf(modelMatrix) * (.4 + .6 * s);
  trail = vec4(s, w, inv(h - .034, h + .014, t) * inv(h + .057, h + .36, uTime), j);
  gl_Position = projectionMatrix * mv;
}
`,"flower.frag":`varying vec3 P, pig;
varying vec2 face;
void main() {
  float s = face.x, w = face.y;
  float n = fbm(vec2(s * 3., w * 8.21 + pig.y));
  float stripe = .5 + .5 * cos(w * 26. + n * 6. + s);
  vec3 N = safeNorm(cross(dFdx(P), dFdy(P)));
  float light = .43 + .72 * sat(dot(N, keyLight()));
  vec3 c = mix(vec3(1.62, .212, .031), vec3(1.14, .039, .027), smoothstep(.0, .49, s));
  c += vec3(.38, .167, .151) * (smoothstep(.74, 1., s) + .44 * stripe * n + .56 * pow(abs(w), 6.));
  c *= light * (.54 + .44 * pig.y + .21 * stripe) * (.64 + .36 * s);
  if (pig.z > 20.5)
    c = vec3(2.89, .97, .062) * (.6 + .62 * n);
  gl_FragColor = vec4(glow(c), 1.);
}
`,"flower.vert":`#include "vine"
attribute vec4 seed, corolla;
attribute vec2 ids;
attribute float phase;
varying vec3 P, pig;
varying vec2 face;
void main() {
  float j = ids.y, s = uv.x, w = 2. * uv.y - 1.;
  float t = uTime, opening = smoothstep(2.27 + ids.x * .036, 2.67 + ids.x * .037, t);
  float life = opening * inv(3.26 + .013 * ids.x, 3.44 + .012 * ids.x, t);
  vec3 center = corolla.xyz;
  if (ids.x > 7.5) {
    float u = .16 + .048 * (ids.x - 8.);
    vec3 F, U, V;
    frameAt(u, center, F, U, V);
    float ang = twist(u) + seed.x * .1 + floor(phase) * 1.2566;
    center += diameter(u) * (.31 * U + .42 * V + .21 * vec3(.0, 1., .0));
    opening = .82 + .18 * sin(t * 4. + phase);
    life = inv(3.07, 3.46, t);
  }
  float radius = corolla.w * life;
  vec3 view = normalize(vec3(.62 * sin(phase), .746 + .41 * cos(phase * 1.37), .73 + .39 * cos(phase)));
  vec3 right = safeNorm(cross(view, vec3(0., 1., 0.)));
  vec3 up = cross(view, right);
  float a = j * .897598 + phase + floor(j / 7.) * .451 + .09 * sin(t * 3. + phase);
  vec3 N = cos(a) * right + sin(a) * up, S = cross(view, N);
  float tier = floor(j / 7.);
  float v = sqrt(max(0., sin(PI * s))) * (.184 + .28 * s) * w;
  float d = mix(.34, 1., opening) * s * (.84 + .31 * seed.y);
  float ripples = .044 * cos(13. * w + phase) * s * s;
  vec3 petal =
      N * (d - .046 * w * w * s) + S * v +
      view * (s * .49 - .57 * s * s + .36 * w * w * s + .29 * s * tier + ripples + .47 * s * (1. - opening));
  P = center + radius * petal * (1. - .239 * tier);
  if (j > 20.5)
    P = center +
        radius * (view * (.28 + .081 * sin(s * PI)) + s * .152 * (up * cos(w * PI) + right * sin(w * PI)));
  face = vec2(s, w);
  pig = vec3(tier, seed.w, j);
  if (life < .001) {
    gl_Position = vec4(2., 2., 2., 1.);
    return;
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.);
}
`,foldpath:`float landing(float i) {
  if (i < 3.5)
    return (38. + i * 7.) / 24.;
  return i < 4.5 ? 65. / 24. : i < 5.5 ? 71. / 24. : 76. / 24.;
}
vec3 opening(float i) {
  if (i < .5)
    return vec3(-3.14, 2., 2.25);
  if (i < 1.5)
    return vec3(-1.62, 1.61, -.74);
  if (i < 2.5)
    return vec3(.38, 1.83, -2.2);
  if (i < 3.5)
    return vec3(2.98, 1.71, -3.68);
  if (i < 4.5)
    return vec3(4.13, 1.73, -.21);
  if (i < 5.5)
    return vec3(3.82, 1.68, 2.83);
  return vec3(1.04, 1.78, 3.01);
}
vec3 glide(float i, float s) {
  float h = landing(i), dive = smoothstep(h - .58, h, s);
  float a = 1.47 + .899 * i - 3.84 * (s - .91) - dive * .89;
  float dist = (4.69 - .65 * max(.0, s - .93)) * (1. - dive);
  vec3 arc = vec3(cos(a) * dist, (1.54 + .31 * sin(2.32 * s + .91 * i) + .52 * dive) * (1. - dive) + .11,
                  sin(a) * dist);
  vec3 start = opening(i);
  vec3 end = vec3(cos(1.47 + .899 * i) * 4.69, 1.65, sin(1.47 + .899 * i) * 4.69);
  vec3 ctrl = start + vec3(-3.27, .81, 2.21);
  if (i > 3.5)
    ctrl = start + vec3(-1.43, .39, 1.47);
  vec3 back = end + vec3(-sin(1.47 + .899 * i) * 2.3, .17, cos(1.47 + .899 * i) * 2.3);
  float b = s / .91, c = 1. - b;
  vec3 first = start * c * c * c + 3. * ctrl * b * c * c + 3. * back * b * b * c + end * b * b * b;
  vec3 approach = start + vec3(-6.63, .33, 4.26) * s;
  first = mix(approach, first, smoothstep(-.07, .13, s));
  return mix(first, arc, smoothstep(.754, 1.03, s));
}
`,forge:`float splitting(float t) {
  return gate(.18, 1.03, 1.31, 1.665, t);
}
float ballY(float t) {
  return 3.06 + .105 * sin(t * 3.16) + .27 * splitting(t) - 1.69 * pow(smoothstep(2.193, 2.55, t), 2.);
}
vec3 forge(vec3 q, float t) {
  q.xy = turn(.046 + .074 * sin(t * 1.86)) * q.xy;
  q.zy = turn(.089 * sin(t * 2.71)) * q.zy;
  q.xz = turn(.548 + .132 * t + .056 * splitting(t)) * q.xz;
  return q;
}
vec3 erode(vec3 q, vec4 rnd) {
  vec3 b = clamp(q, -.632, .632);
  vec3 d = q - b;
  float rough = (hash(floor(q.xy * 3.94 + q.z * 2.22) + rnd.xy * 65.3) - .5);
  vec3 p = b + safeNorm(d) * (.415 + .182 * rough);
  return p * (.952 + .105 * noise2(q.zy * 3.11 + q.x * 2.9 + rnd.zw * 11.));
}
`,"furnace.frag":`#include "forge"
varying vec3 point;
void main() {
  float n = fbm(point.xy * 5. + point.z * 2.31 + uTime * 1.62);
  float f = 1.31 + 3.28 * n + 1.34 * splitting(uTime);
  gl_FragColor = vec4(glow(vec3(1., .058, .006) * f + vec3(.71, .11, .008) * f * f * .48), 1.);
}
`,"furnace.vert":`#include "forge"
varying vec3 point;
void main() {
  float t = uTime, h = t - uHit;
  float s = 1.752 + splitting(t) * .31 - .26 * smoothstep(1.31, 1.664, t);
  point = position;
  vec3 P = forge(point * s * inv(.0, .34, h), t) + vec3(.0, ballY(t), .0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.);
}
`,"gate.frag":`varying vec3 P, paint, worldPos;
varying float energy;
void main() {
  vec3 q = worldPos;
  vec3 n = safeNorm(cross(dFdx(q), dFdy(q)));
  vec3 e = normalize(cameraPosition - q), v = reflect(-e, n);
  vec3 sky = vec3(.16, .32, .58) * smoothstep(.1, .78, v.y);
  float k = pow(max(0., dot(v, normalize(vec3(-.43, .8, -.14)))), 14.);
  float occl = .51 + .55 * max(0., dot(n, keyLight()));
  float scratch = fbm(P.xy * 31. + P.z * 15.);
  vec3 metal = mix(vec3(.042, .061, .084), vec3(.43, .222, .058), smoothstep(.45, 1., paint.x));
  vec3 c = metal * (sky * .47 + .078 + 3.8 * k + .042 * abs(n.z)) * occl * (.27 + .99 * scratch);
  c += vec3(.006, .032, .051) * energy * (.25 + .71 * abs(n.y)) * .51;
  c += vec3(.148, .25, .451) * pow(1. - abs(dot(n, e)), 3.);
  if (paint.x > 1.5)
    c = vec3(.046, .43, 1.1) * energy * (.77 + .29 * cos(13. * paint.y + uTime * 14.));
  gl_FragColor = vec4(glow(c), 1.);
}
`,"gate.vert":`attribute vec4 seed;
attribute float part;
attribute vec3 finishID;
varying vec3 P, paint, worldPos;
varying float energy;
void main() {
  float t = uTime, i = floor(part / 8.), j = mod(part, 8.);
  float dt = t - 1.5 - i / 3., h = max(.0, dt);
  float angle =
      .785398 * j + (.14 + i * .475) + (i == 1. ? -1. : 1.) * (t * .74 + min(t, 1.65) * min(t, 1.65) * 1.65);
  float locked = .785398 * j + (.14 + i * .475) +
                 (i == 1. ? -1. : 1.) * ((t - h) * .74 + pow(min(t - h, 1.65), 2.) * 1.65);
  angle = mix(angle, locked, smoothstep(0., .16, h));
  vec3 base = vec3(3.38, 0., -2.32) * (i - 1.) + vec3(.0, 2.62, .0);
  vec3 N = vec3(0., cos(angle + .3927), sin(angle + .3927));
  vec3 C = N * 2.235;
  vec3 q = position;
  q.yz = turn(angle) * q.yz;
  vec3 axis = normalize((seed.xyz - .5) + vec3(.25, .0, .0));
  vec3 local = around(q - C, axis, h * (seed.x - .54) * 6.);
  float life = inv(1.03 + seed.w * .34, 1.81 + seed.y * .5, h);
  vec3 B = C + N * (2.1 + seed.x * 2.48) * h +
           vec3((seed.z - .31) * 6. * h, (1.1 + seed.w * 2.81) * h - 5.79 * h * h, 0.);
  B.y = -2.41 + abs(B.y + 2.41) * (B.y < -2.41 ? .174 : 1.);
  vec3 D = local * pow(life, .45) + B;
  D.xz = turn(-.60155) * D.xz;
  P = D + base;
  paint = finishID;
  worldPos = (modelMatrix * vec4(P, 1.)).xyz;
  energy = .73 + .21 * sin(t * 11. + i) + 3.22 * bell(dt * 6.) + 1.2 * smoothstep(.38, 1.55, t);
  energy *= inv(.31, 1.7, dt);
  if (life < .001) {
    gl_Position = vec4(2., 2., 2., 1.);
    return;
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.);
}
`,"geyser.frag":`varying vec3 accent;
void main() {
  float s = accent.x, w = accent.y;
  float v = fbm(vec2(w * 2., s * 8. - 5. * uTime) + fbm(accent.xy * 5.31 - uTime));
  float e = pow(max(.0, v + .087), 2.8) * accent.z * inv(.41, 1., abs(w)) * inv(.18, 1., s);
  gl_FragColor = vec4(glow(gold(e * 3.6)), 1.);
}
`,"geyser.vert":`attribute vec4 seed;
attribute float ribbon;
varying vec3 accent;
void main() {
  float dt = uTime - uHit - seed.z * .31, a = ribbon * 2.44 + seed.x, s = uv.x, w = 2. * uv.y - 1.;
  float life = gate(-.042, .041, .13, .47 + .61 * seed.w, dt);
  float k = ease(dt * 2.16);
  float r = .16 + seed.z + .74 * seed.w + s * k * (.12 + 3.79 * seed.x);
  float y = .07 + s * (2.57 + 3.73 * seed.y) * k - s * dt * dt * 6.4;
  vec3 q = vec3(cos(a) * r, y, sin(a) * r);
  vec4 mv = modelViewMatrix * vec4(q, 1.);
  mv.x += w * (.14 + .71 * seed.z) * sizeOf(modelMatrix) * (1. - .83 * s);
  accent = vec3(s, w, life);
  gl_Position = projectionMatrix * mv;
}
`,"lobes.frag":`varying vec3 P;
varying vec2 data;
void main() {
  if (P.y < .02)
    discard;
  float x = pow(abs(cos(data.y * TAU)), 8.);
  gl_FragColor = vec4(glow(vec3(.009, .21, .81) * (.29 + 1.3 * pow(abs(sin(data.y * TAU)), 2.)) +
                           vec3(.71, 1.64, 2.56) * (x + pow(data.x, 7.))),
                      .89);
}
`,"lobes.vert":`#include "swim"
attribute float ribbon;
varying vec3 P;
varying vec2 data;
void main() {
  float s = uv.x, a = uv.y * TAU, k = 2. * ribbon - 1.;
  float d = 1.46 + 1.43 * s - .33 * s * s;
  float w = .291 * (1. - .74 * s);
  float x = k * (.469 + .381 * sin(s * 3.34) + .529 * pow(s, 5.));
  P = along(d, x + w * cos(a), .19 + .235 * sin(3.31 * s) + w * sin(a) * .66);
  data = vec2(s, uv.y);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.);
}
`,"mantle.frag":`varying vec3 P, W;
varying vec2 coord;
vec2 atlas(vec2 p) {
  return vec2(hash(p), hash(p + 37.));
}
float constellations(vec2 c) {
  vec2 cell = floor(c), st = fract(c);
  float s = .0;
  for (int i = -1; i <= 1; i++)
    for (int j = -1; j <= 1; j++) {
      vec2 off = vec2(float(i), float(j)), uv = cell + off;
      vec2 A = off + .18 + .64 * atlas(uv), a = st - A;
      float w = hash(uv * 2.1);
      float twinkle = .61 + .39 * cos(w * TAU + uTime * 4.2);
      float r = length(a);
      float starlight = bell(r * 46.) + twinkle * bell(r * 11.) * .62;
      starlight += twinkle * .73 * exp(-abs(a.x) * 127. - abs(a.y) * 13.) +
                   twinkle * .59 * exp(-abs(a.y) * 136. - abs(a.x) * 14.);
      s += w * starlight * 4.1;
      if (w > .39) {
        vec2 neighbor = w > .72 ? vec2(1, 0) : vec2(0, 1);
        vec2 D = off + neighbor + .18 + .64 * atlas(uv + neighbor) - A;
        float b = length(a - sat(dot(a, D) / dot(D, D)) * D);
        s += .27 * bell(b * 72.) * (.43 + .48 * twinkle);
      }
    }
  return s;
}
void main() {
  if (P.y < .02)
    discard;
  vec3 N = safeNorm(cross(dFdx(W), dFdy(W)));
  float fres = pow(1. - abs(dot(N, normalize(cameraPosition - W))), 2.);
  float x = abs(coord.x), f = coord.y, t = uTime;
  vec2 u = vec2(coord.x * 5.34, f * (4.5 - 3.39 * x) + x * 2.65);
  vec2 warp = vec2(fbm(u * .84 + .21 * t), fbm(u * 1.63 - .37 * t));
  float n = fbm(u * 2.13 + warp * 1.91 - vec2(.19, t * .53));
  float caustic = pow(ridges(u * 3.36 + warp * 3.7 - vec2(t * .21, t * .72)), 7.);
  float st = constellations(u * 1.22);
  float dust = hash(floor(u * 26.78));
  vec2 d = fract(u * 26.78) - .5;
  st += step(.958, dust) * inv(.0, .48, length(d)) * 1.62;
  vec3 deep = vec3(.001, .009, .106), blue = vec3(.008, .172, .702), pearl = vec3(.59, 1.76, 2.4);
  float bands = min(f, 1. - f) * max(.13, 1. - .94 * x);
  float rim = 1.47 * exp(-124. * bands) + .47 * exp(-34. * bands);
  float muscle = sin(x * 24. + f * 2.1 + n) * .34 + .59;
  float seam = x - (.128 + .072 * sin(3.1 * f) + .053 * f);
  float vein = bell(seam * 133.) + .15 * bell(seam * 61.);
  float foil = bell((seam - .026) * 244.);
  float quill = fract(17. * pow(x, 1.14) + sin(x * 2.14 - f * 1.09) * .81);
  float rays = exp(-min(quill, 1. - quill) * 13.) * smoothstep(.28, .98, x) * smoothstep(.042, .85, f);
  float center = bell(x * 8.);
  vec3 c = mix(deep, blue, smoothstep(.3, .91, n) * (.49 + .39 * muscle));
  c += blue * (caustic * .33 + .27 * center * muscle);
  c += pearl * (.086 * fres + rim + st * .78 + .22 * rays);
  c += vec3(2.7, 1.26, .136) * (vein + .54 * foil) * (.33 + .79 * sin(PI * f));
  c += vec3(.88, 1.89, 2.24) * bell((P.y - .086) * 7.);
  gl_FragColor = vec4(glow(c), sat(.78 + .31 * rim + .11 * n + .21 * fres));
}
`,"mantle.vert":`#include "swim"
varying vec3 P, W;
varying vec2 coord;
void main() {
  float x = 2. * uv.x - 1., s = uv.y;
  P = wingPos(x, s);
  W = (modelMatrix * vec4(P, 1.)).xyz;
  coord = vec2(x, s);
  gl_Position = projectionMatrix * viewMatrix * vec4(W, 1.);
}
`,"motion.frag":`varying vec2 uvP;
varying vec3 vCol, vLocal;
varying vec4 vData;
uniform float mode;
void main() {
  vec2 p = uvP;
  float d = length(p), age = vData.z, alpha = 1.;
  vec3 c = vCol;
  if (mode == 2.) {
    float n = fbm(p * 1.5 + vData.xy * 71. + vec2(-age * .58, age * .94));
    float w = inv(.05, .89, d + .59 * (n - .5));
    alpha = pow(w, 1.4) * (.13 + .3 * n) * vData.w * inv(.06, .97, age) * min(1., uGain);
    c *= .43 + 1.1 * n;
  } else if (mode == 3.) {
    vec3 n = safeNorm(cross(dFdx(vLocal), dFdy(vLocal)));
    float tint = fbm(p * 3. + vData.xy * 6.);
    float a = max(.0, dot(n, keyLight()));
    c = (vec3(.017, .021, .031) + c * (.021 + .45 * inv(.02, .5, age))) * (.51 + a * 1.81) *
        (.3 + 1.28 * tint);
    c += vCol * pow(max(.0, dot(n, normalize(vec3(-.65, -.65, .05)))), 3.) * .76;
    c *= uGain * vData.w;
  } else if (mode == 4. || mode == 5.) {
    vec3 n = safeNorm(cross(dFdx(vLocal), dFdy(vLocal)));
    if (mode == 4.) {
      if (length(vec2(p.x, p.y * .91 + .06 * (1. - p.x * p.x))) > 1.)
        discard;
      c *= .48 + .79 * smoothstep(-.82, .97, p.y) + .16 * sin(p.x * 9.);
    }
    c *= (.46 + .58 * abs(dot(n, keyLight())) + .39 * abs(n.z)) * vData.w;
    c += vCol * .51 * inv(.21, .53, age);
  } else if (mode == 1.)
    c *= inv(.0, .97, abs(p.x)) * inv(.25, 1., abs(p.y)) * 2.63;
  else if (mode == 6.)
    c *= (.45 * inv(.58, .95, d) + 2.61 * inv(.03, .65, length(p + vec2(.16, -.25))));
  else if (mode == 7.) {
    c *= exp(-4. * d) + 1.49 * exp(-abs(p.x) * 39. - 4.7 * abs(p.y)) +
         1.1 * exp(-abs(p.y) * 44. - 4. * abs(p.x));
  } else
    c *= inv(.04, .92, d) * 1.9;
  gl_FragColor = vec4(c, alpha);
}
`,"motion.vert":`attribute vec4 seed, birth, drift, physics;
attribute vec3 pigment;
uniform float mode;
varying vec2 uvP;
varying vec3 vCol, vLocal;
varying vec4 vData;
void main() {
  float t = uTime - birth.w, age = t / physics.x;
  if (t < 0. || age >= 1.) {
    gl_Position = vec4(2., 2., 2., 1.);
    return;
  }
  float rad = drift.w, drag = physics.z, g = physics.y, fade = inv(.58, 1., age) * smoothstep(0., .009, t);
  vec3 vel = drift.xyz;
  float d = drag > .001 ? (1. - exp(-drag * t)) / drag : t;
  vec3 p = birth.xyz + vel * d;
  p.y = birth.y + vel.y * t - .5 * g * t * t;
  vel.xz *= exp(-drag * t);
  vel.y -= g * t;
  if (g > 0. && p.y < rad * .44) {
    float contact = (drift.y + sqrt(max(.0, drift.y * drift.y + 2. * g * max(.0, birth.y - rad * .44)))) / g;
    float dt = max(0., t - contact), rebound = (g * contact - drift.y) * (.16 + .23 * seed.w);
    float floorTravel = drag > .001 ? (1. - exp(-drag * contact)) / drag : contact;
    p.xz -= drift.xz * max(0., d - floorTravel) * .65;
    p.y = rad * .44 + max(0., dt * (rebound - .5 * dt * g));
    vel.y = max(0., rebound - g * dt);
    if (mode == 6.)
      fade *= inv(.0, .08, dt);
  }
  vec3 c = pigment;
  vec3 dir = normalize(seed.xyz * 2. - 1. + .0001);
  vec4 mv;
  uvP = position.xy;
  if (mode == 3.) {
    vec3 q = position * (.74 + .44 * hash(position.xy + position.z + seed.wx));
    q *= vec3(1.06, .41 + seed.w * .72, .83 + seed.x * .45);
    q = around(q, dir, seed.y * TAU + d * (3. + seed.x * 9.));
    p += q * rad * pow(fade, .4);
    uvP = vec2(position.x + position.y * .71, position.z + position.y * .36);
    mv = modelViewMatrix * vec4(p, 1.);
  } else if (mode == 4. || mode == 5.) {
    p.xz += vec2(sin(6. * t + seed.x * 23.), cos(7.6 * t + seed.z * 24.)) * .22 * smoothstep(.0, .28, t);
    vec3 q = position;
    if (mode == 4.) {
      q.x *= mix(.36, .79, sqrt(max(0., 1. - q.y * q.y)));
      q.z += q.x * q.x * .64 - .32 * q.y * q.y + .1 * sin(t * 9. + seed.y * 33.) * q.y;
    } else
      q.z = abs(q.x * .64 + q.y * .24) * .42;
    q *= vec3(.82 + seed.y * .33, 1., 1.);
    q = around(q, dir, seed.x * TAU + t * (3.2 + seed.w * 7.2));
    p += q * rad * sqrt(fade);
    mv = modelViewMatrix * vec4(p, 1.);
  } else {
    mv = modelViewMatrix * vec4(p, 1.);
    vec2 f = normalize((modelViewMatrix * vec4(vel, 0.)).xy + .0001);
    vec2 side = vec2(-f.y, f.x);
    float streak = 1.;
    if (mode == 1. || mode == 6.)
      streak += min(24., length(vel) * physics.w) * inv(.08, .8, age);
    if (mode == 2.) {
      rad *= .18 + 1.25 * sqrt(age);
      fade *= smoothstep(0., .14, age);
      f = vec2(0, 1);
      side = vec2(1, 0);
    }
    if (mode == 7.) {
      f = vec2(0, 1);
      side = vec2(1, 0);
    }
    mv.xy += (side * position.x + f * position.y * streak) * rad * sizeOf(modelMatrix);
    c *= mode == 2. ? 1. : fade * (.78 + .32 * sin(t * 33. + seed.y * 45.));
  }
  vCol = glow(c);
  vLocal = p;
  vData = vec4(seed.x, seed.z, age, fade);
  gl_Position = projectionMatrix * mv;
}
`,"needle.frag":`varying vec3 burst;
void main() {
  float k = burst.z * inv(.0, 1., abs(burst.y)) * inv(.05, .97, burst.x);
  gl_FragColor = vec4(glow(vec3(.64, 1.31, .11) * k), 1.);
}
`,"needle.vert":`attribute vec4 seed;
uniform vec3 from;
uniform float start;
varying vec3 burst;
void main() {
  float s = uv.x, w = 2. * uv.y - 1., h = uTime - start;
  float a = seed.z * TAU;
  float r = (.61 + seed.x * 1.41) * ease(h * 7.) * s;
  vec3 P = from + vec3(r * cos(a), s * (2.3 + seed.y * 5.76) * ease((h + .031) * 10.), r * sin(a));
  vec4 mv = modelViewMatrix * vec4(P, 1.);
  mv.x += w * (.08 + .41 * seed.y) * (1. - s * .93) * sizeOf(modelMatrix);
  burst = vec3(s, w, gate(-.03, .014, .061, .234 + seed.x * .06, h));
  gl_Position = projectionMatrix * mv;
}
`,noise:`float hash(vec2 p) {
  uvec2 k = uvec2(ivec2(floor(p * 4096.0)));
  uint h = k.x * 0xf2b31569u + k.y * 0x83d7b945u + 0x8fa37421u;
  h = (h ^ (h >> 13u)) * 0xd4c1a2c7u;
  h = (h ^ (h >> 17u)) * 0x97eb652du;
  return float((h ^ (h >> 16u)) & 0xffffffu) / 16777216.0;
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = smoothstep(0.0, 1.0, fract(p));
  float a = mix(hash(i), hash(i + vec2(1, 0)), f.x);
  float b = mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x);
  return mix(a, b, f.y);
}

float fbm(vec2 p) {
  const mat2 twist = mat2(1.62, 1.24, -1.24, 1.62);
  float v = 0.52 * noise2(p);
  p = twist * p + 15.4;
  v += 0.26 * noise2(p);
  p = twist * p + 19.3;
  v += 0.14 * noise2(p);
  return v + 0.08 * noise2(twist * p + 75.4);
}
`,"plane.vert":`varying vec2 vP;
void main() {
  vP = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}
`,"plasma.frag":`varying vec4 charge;
uniform float stage;
void main() {
  float f = inv(.03, 1., abs(charge.x)) * (.8 + 1.65 * bell(charge.x * 4.2));
  float v = charge.y * charge.z * f;
  vec3 c = stage < .5 ? vec3(.11, .34, 1.47) : vec3(.056, .46, 1.37);
  gl_FragColor = vec4(glow(v * (c + v * .117)), 1.);
}
`,"plume.frag":`varying vec2 p;
varying float weight;
void main() {
  float f = fbm(p * vec2(2.2, 1.94) - vec2(uTime * 4.6, .0));
  float e = inv(.1, 1., abs(p.y)) * weight * pow(f, 2.) * inv(.2, 1., p.x);
  gl_FragColor = vec4(glow(vec3(.92, .187, 1.69) * e * 2.63), 1.);
}
`,"plume.vert":`attribute vec4 seed;
attribute float ribbon;
varying vec2 p;
varying float weight;
void main() {
  float s = uv.x, w = 2. * uv.y - 1., dt = uTime - uHit - .073 * seed.z;
  float r = ease(dt * 2.8), a = seed.w * TAU + s * 1.91 + dt * 1.27;
  float width = (.241 + .67 * seed.x) * (1. - s) * (.43 + .64 * r);
  float extent = .21 + seed.y * (.52 + 2.8 * s) * r;
  vec3 pt =
      vec3(cos(a) * extent, s * max(.0, 5.1 - 3.8 * max(.0, dt)) * r * (.21 + seed.x * 1.1), sin(a) * extent);
  pt += vec3(-sin(a), .14, cos(a)) * width * w;
  weight = gate(-.09, .041, .14, .63 + .41 * seed.z, dt);
  p = vec2(s, w);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pt, 1.);
}
`,"pool.frag":`varying vec2 vP;
void main() {
  float t = uTime, h = t - uHit, r = length(vP);
  vec2 p = vec2(vP.x, -vP.y);
  float n = fbm(2.04 * p - t * .69);
  float ripples = fbm(p * 6.81 + 4. * n - t);
  float a = r + .54 * (n - .5);
  float pre = gate(-.41, .0, .63, 1.74, t);
  float entering = gate(-.42, -.19, .67, 1.99, h);
  float outer = 1.69 + 5.47 * (1. - pow(1. - sat(h / 1.76), 2.14));
  float ring = a - outer;
  float crest = bell(2.9 * (ring + .31));
  float froth = smoothstep(.39, .82, ripples + .18 * n);
  float pool = entering * inv(.0, .38, ring);
  float lobe = pow(.5 + .5 * cos(11. * a - 13. * t + 3. * n), 3.);
  vec3 c = vec3(.003, .044, .19) * pool * (.22 + .79 * pow(ripples, 2.));
  c += vec3(.037, .26, .86) * (pool * .41 + .06 * pre * inv(3.1, 6.7, r)) * froth * (.3 + .71 * lobe);
  c += vec3(.23, .82, 1.49) * froth * crest * entering;
  float back = length(p - vec2(-.67, .71)) + n * .31;
  float early = bell((back - 3.36 - 1.16 * t) * 2.39) + .37 * bell((back - 2.73 - 1.3 * t) * 4.);
  c += vec3(.37, .76, 1.21) * pre * early * pow(n + .6 * ripples, 4.) * .67;
  c += vec3(.004, .1, .76) * inv(.0, 3.03, r) * gate(-.49, -.276, .11, 1.24, h) * (.69 + n);
  gl_FragColor = vec4(glow(c), 1.);
}
`,"pressure.frag":`varying vec2 vP;
uniform float at, size, duration, style, amp;
uniform vec3 paint;
void main() {
  float t = (uTime - at) / duration;
  if (t < 0. || t >= 1.)
    discard;
  vec2 p = vP / size;
  float r = length(p), k = 1. - pow(1. - t, 2.27);
  vec2 dir = p / (r + .001);
  float n = fbm(5. * p + dir * 1.5 - .52 * uTime);
  float q = fbm(p * 18. + vec2(t, 3.4 * t) + 3.4 * n);
  float z = r - k + .145 * (n - .54) * (.3 + .7 * k) + .047 * (q - .5);
  float fade = smoothstep(0., .041, t) * inv(.09, 1., t);
  float lace = pow(max(.001, q * .71 + n * .88), 2.6);
  float edge = bell(z * 57.) + bell((z + .053) * 126.) * .46;
  float body = bell((z + .044) * 12.) * .54 + .19 * bell((z + .12) * 5.);
  float light = (edge * .72 + body) * lace * fade;
  if (style == 1.)
    light = fade * (edge * .57 + body + .51 * bell((z + .14) * 24.)) *
            smoothstep(.29, .76, n * .53 + .71 * q) * mix(.41, 2.06, lace);
  if (style == 2.)
    light = fade * (bell((z + .02) * 12.) * lace + edge * .32) * .54;
  gl_FragColor = vec4(glow((paint + .41 * light) * light * amp), 1.);
}
`,"rift.vert":`#include "forge"
attribute vec4 seed;
attribute float indexNo;
varying vec3 Q, P;
varying vec4 args;
void main() {
  float h = uTime - uHit, dt = max(0., h);
  float row = floor(indexNo / 20.);
  float show = ease((h - .095 * seed.x) / .29) * inv(1.67, 2.42, h);
  vec3 q = erode(position, seed);
  Q = q + seed.xyz * 16.4;
  float a = TAU * .05 * (indexNo + .27 * row + .104 * seed.x) + q.x * .154;
  float r = 2.73 + row * 1.29 + q.z * (.643 + .276 * seed.y) + .21 * seed.z;
  float y = (.42 + .33 * q.y + .42 * (q.z * .76 + .02) + .51 * seed.z - .38 * row);
  y += .7 * bell((h - .3 - .087 * seed.x) * 4.);
  P = vec3(cos(a) * r, y * show - .57, sin(a) * r);
  args = vec4((1. - row * .7) * inv(.5, 2.47, h), q.z, 2., seed.w);
  if (show < .001) {
    gl_Position = vec4(2., 2., 2., 1.);
    return;
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.);
}
`,"scar.frag":`varying vec2 vP;
void main() {
  float t = uTime - uHit;
  vec2 a = turn(-.648) * vec2(vP.x, -vP.y);
  float n = fbm(vec2(a.x, 1.3) * 5.22);
  float d = abs(a.y + .38 * (n - .5) + .046 * sin(a.x * 18.3));
  float f = gate(-.056, .023, .32, 1.72, t) * inv(3.61, 7.21, abs(a.x));
  float e = bell(d * 16.) * 1.73 + bell(d * 4.) * .35 + .0;
  float hot = inv(.27, 1.57, t);
  vec3 c = (vec3(1., .054, .016) * e + vec3(1., .4, .06) * e * e * n) * hot * hot;
  gl_FragColor = vec4(glow(c), f * inv(.08, .83, d));
}
`,shared:`uniform float uTime, uGain, uHit;
uniform vec3 uTint;
const float TAU = 6.28318530718;
const float PI = 3.14159265359;
float sat(float x) {
  return clamp(x, 0., 1.);
}
float inv(float a, float b, float x) {
  return 1. - smoothstep(a, b, x);
}
float gate(float a, float b, float c, float d, float t) {
  return smoothstep(a, b, t) * inv(c, d, t);
}
float bell(float x) {
  return exp(-x * x);
}
#include "noise"
mat2 turn(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s, -s, c);
}
vec3 glow(vec3 c) {
  return c * uGain * uTint;
}
vec3 gold(float e) {
  return vec3(1., .126, .009) * e + vec3(1., .73, .32) * e * e * .21;
}

float ridges(vec2 p) {
  return 1. - abs(fbm(p) * 2. - 1.);
}
float ease(float x) {
  return 1. - pow(1. - sat(x), 3.);
}
vec3 safeNorm(vec3 d) {
  return d * inversesqrt(max(dot(d, d), 1.e-8));
}
vec3 around(vec3 v, vec3 axis, float a) {
  float co = cos(a);
  return v * co + cross(axis, v) * sin(a) + axis * dot(axis, v) * (1. - co);
}
vec3 keyLight() {
  return normalize(vec3(-.55, .78, -.33));
}
float sizeOf(mat4 m) {
  return length(m[0].xyz);
}
`,"slip.vert":`#include "foldpath"
attribute vec4 seed;
attribute float ribbon;
varying vec2 coord;
varying vec3 vGlow;
void main() {
  float i = floor(ribbon / 117.), phase = fract(uTime * 1.47 + seed.x), t = uTime - phase * .68;
  vec3 P = glide(i, t);
  P += (seed.yzw - .5) * (.27 + phase * 1.01);
  P.y -= .72 * phase * phase;
  float w = sin(PI * phase) * inv(.0, .47, uTime - landing(i));
  vec4 mv = modelViewMatrix * vec4(P, 1.);
  mv.xy += position.xy * (.018 + .071 * pow(seed.z, 4.)) * sizeOf(modelMatrix);
  coord = position.xy * 2.;
  vGlow = glow(w * vec3(2.84, 1.63, .46));
  gl_Position = projectionMatrix * mv;
}
`,"sparkle.frag":`varying vec2 vP;
uniform float power, spike, angle;
uniform vec3 hue;
void main() {
  vec2 p = turn(angle) * vP;
  float d = length(p), f = .33 * exp(-5.5 * d) + 1.44 * exp(-18. * d) + 7. * exp(-83. * d);
  vec2 q = turn(1.16) * p, r = turn(-.49) * p;
  f += spike * (exp(-abs(p.y) * 246. - 5. * abs(p.x)) * 1.64 + .53 * exp(-abs(q.y) * 211. - 10. * abs(q.x)) +
                .39 * exp(-abs(r.y) * 190. - 9. * abs(r.x)));
  gl_FragColor = vec4(glow((hue + .11 * f) * f * power * inv(.64, 1., d)), 1.);
}
`,"splash.frag":`varying vec4 coord;
varying vec3 W;
void main() {
  float s = coord.x, t = coord.y, h = coord.z;
  if (coord.w <= 0.)
    discard;
  vec2 uv = vec2(s * 79., t * 5.6 - h * 7.);
  float n = fbm(uv + 2.7 * fbm(uv * .82));
  float z = fbm(uv * 3.82 + 1.76 * n);
  float air = 1. - smoothstep(.83, 1.26, t + .63 * (.61 - n));
  vec3 N = safeNorm(cross(dFdx(W), dFdy(W)));
  float fres = pow(1. - abs(dot(normalize(cameraPosition - W), N)), 2.);
  float opacity = smoothstep(.16, .673, n + .16 * z - .62 * t * t) * air;
  float cap = smoothstep(.37, .89, n * .63 + t * .33 + .39 * z - .093);
  float glint = smoothstep(.71, .91, n + .31 * z);
  vec3 c = vec3(.001, .039, .31) * (.41 + n) + vec3(.023, .44, 1.18) * (.47 * fres + .84 * cap);
  c += vec3(.49, 1.23, 1.85) * (glint + pow(t, 4.) * n + .22 * cap * z);
  gl_FragColor = vec4(glow(c), opacity * coord.w);
}
`,"splash.vert":`attribute float ribbon;
attribute vec4 seed;
varying vec4 coord;
varying vec3 W;
void main() {
  float j = ribbon, dt = uTime - 2.293 - j * .086;
  float s = uv.x, t = uv.y, a = s * TAU + .86 * j;
  vec2 D = vec2(cos(a), sin(a));
  float surge = gate(.0, .337, .378, .873, dt);
  float n = fbm(D * 5.71 + j * 7.3), detail = fbm(D * 23.2 + j * 4.3 + t * 1.03);
  float fins = pow(max(.0, sin(8. * a + 6.46 * n)), 4.);
  float top = (.34 + .86 * n + 1.39 * fins + 1.48 * detail * detail) * (.85 + .21 * j);
  float e = ease(dt * .987);
  float radius = (.36 + j * .15 + e * (3.83 - .98 * j)) * t + e * 1.36;
  radius += surge * (.22 * n + .69 * detail) + .21 * sin(9. * t - 4. * dt) * t;
  float H = max(0., (2.47 * t - .98 * t * t) * top * surge + .46 * surge * (detail - .33) - .3 * dt);
  vec3 p = vec3(D.x * radius, .025 + H, D.y * radius);
  W = (modelMatrix * vec4(p, 1.)).xyz;
  coord = vec4(s, t, dt, surge);
  gl_Position = projectionMatrix * viewMatrix * vec4(W, 1.);
}
`,"stem.frag":`varying vec3 P, skin;
varying float role;
void main() {
  vec3 n = safeNorm(cross(dFdx(P), dFdy(P)));
  float lighting = sat(dot(n, keyLight()));
  float spec = pow(sat(dot(n, normalize(vec3(-.297, .926, .248)))), 17.);
  vec2 uv = skin.xy;
  float line = sin(uv.y * TAU * 8. + 4.1 * fbm(uv * 19. + skin.z));
  float grain = fbm(uv * vec2(53., 21.) + skin.z);
  float dull = .59 + .42 * line + .86 * grain;
  vec3 c = mix(vec3(.009, .015, .004), vec3(.094, .241, .022), lighting) * dull;
  c += vec3(.341, .453, .199) * spec * (.48 + .59 * grain);
  c += vec3(.27, .824, .006) * smoothstep(.798, .966, grain + .18 * line) * .61;
  if (role > .5) {
    float l = pow(uv.x, 1.4);
    c = mix(c, vec3(.39, .713, .051) * (.49 + lighting * .67) + vec3(1.24, 1.93, .39) * l,
            smoothstep(.0, .62, uv.x));
  }
  gl_FragColor = vec4(glow(c), 1.);
}
`,"stem.vert":`#include "vine"
attribute vec4 seed;
uniform vec3 blooms[8];
attribute float ribbon;
varying vec3 P, skin;
varying float role;
void main() {
  float s = uv.x, angle = uv.y * TAU, j = ribbon;
  vec3 center, F, U, V;
  frameAt(s, center, F, U, V);
  float d = diameter(s) * retreat(s);
  float a = twist(s) + j * 1.256637;
  float k = .296 * d;
  float coil = .43 * d;
  vec3 dir = cos(angle) * U + sin(angle) * V;
  float activity = regrow(), a1 = (j - 5.) * .785398;
  if (j >= 5. && j < 13.) {
    float growth = smoothstep(.58, 1., s);
    k = .136 * d + .089 * growth * activity;
    coil = .72 * d * (1. - growth);
    a = -a + s * 12.21 + seed.y * TAU;
    vec3 target = blooms[int(j) - 5] - tip;
    center += activity * growth *
              (target + vec3(.4 * sin(s * 21. + a1), .12 * cos(s * 24. + a1), .14 * sin(s * 13. + a1)) *
                            (1. - growth));
  } else if (j >= 13.) {
    float q = s;
    s = .053 + .116 * (j - 13.) + .224 * q;
    frameAt(s, center, F, U, V);
    float w = seed.x * TAU;
    d = diameter(s) * retreat(s);
    k = .062 * d * (1. - q * q);
    coil = .43 * d;
    a = w + 2.4 * q;
    float theta = 2.19 * PI * q;
    center += d * ((U * cos(w) + V * sin(w)) * (1.24 * q + .72 * sin(theta)) - .63 * (1. - cos(theta)) * F);
    dir = cos(angle) * U + sin(angle) * V;
  }
  float corrugate = 1. + .071 * sin(angle * 5. + s * 21.) + .063 * cos(angle * 2. + s * 43.);
  P = center + coil * (cos(a) * U + sin(a) * V) + dir * k * corrugate;
  skin = vec3(s, angle / TAU, seed.y);
  role = 0.;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.);
}
`,"stream.frag":`varying vec3 data;
varying float depth;
void main() {
  if (depth < .02)
    discard;
  float w = abs(data.y), s = data.x;
  vec3 c = vec3(.029, .346, .967) + vec3(.59, 1.52, 1.76) * pow(w, 5.);
  float alpha = .91;
  if (data.z > .5) {
    if (data.z < 2.5)
      c = vec3(3.01, 1.63, .393);
    else
      c = vec3(.34, 1.64, 3.81);
    alpha = inv(.0, 1., w) * inv(.53, 1., s) * smoothstep(.0, .069, s);
  }
  gl_FragColor = vec4(glow(c), alpha);
}
`,"stream.vert":`#include "swim"
attribute float ribbon;
attribute vec4 seed;
varying vec3 data;
varying float depth;
void main() {
  float s = uv.x, w = 2. * uv.y - 1., j = ribbon;
  float d = -1.71 - 6.87 * s;
  float width = (.43 * exp(-6. * s) + .092) * (1. - .91 * s);
  float x = 0., y = .11 + sin(7. * s + uTime * 7.3) * .069;
  if (j > .5) {
    float side = mod(j, 2.) < 1. ? 1. : -1.;
    bool goldThread = j < 2.5;
    float reach = goldThread ? 5.78 : 4.21 + seed.y * 2.89;
    d = .88 - s * reach;
    width = (goldThread ? .043 : .021) * (1. - s * s);
    x = side * (.97 + .42 * s + .18 * sin(s * 5.41 + uTime * 3.6 + seed.y)) * (goldThread ? 1. : .19);
    y = goldThread ? .34 + .54 * sin(uTime * 4.31 - 3. * s) * s : .34 * sin(s * 4.21 + seed.x + uTime * 3.77);
  }
  vec3 pt = along(d, x + width * w, y + .059 * (1. - w * w) * (1. - s));
  depth = pt.y;
  data = vec3(s, w, j);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pt, 1.);
}
`,swim:`uniform vec3 centers[65], sides[65], ups[65];
vec3 along(float d, float x, float y) {
  float q = clamp(16. - d / .1875, 0., 63.999);
  int i = int(q);
  vec3 c = mix(centers[i], centers[i + 1], fract(q));
  vec3 right = mix(sides[i], sides[i + 1], fract(q));
  vec3 up = mix(ups[i], ups[i + 1], fract(q));
  return c + x * right + y * up;
}
float shoulder(float x) {
  return 2.04 - 3.48 * pow(x, 1.27) - .22 * smoothstep(.72, .98, x);
}
float edge(float x) {
  return shoulder(x) - max(.059, 4.49 - 1.96 * sqrt(x) - 2.53 * pow(x, .91));
}
float beat(float x, float d) {
  float phase = 5.17 * uTime - 2.34 * x + d * .66 + 1.99;
  float rise = 1.93 * pow(x, 1.67) * sin(phase) + .26 * x * cos(phase * 2.34 - d);
  return mix(rise, 2.43 * x * x, smoothstep(1.964, 2.44, uTime));
}
vec3 wingPos(float sx, float f) {
  float x = abs(sx), d = mix(shoulder(x), edge(x), f);
  float belly = .69 * exp(-x * 4.73) * pow(max(.0, sin(PI * f)), .73);
  float y = beat(x, d) + belly + .171 * (1. - x) * sin(PI * f);
  return along(d, 5.34 * sx, y);
}
`,"thorn.vert":`#include "vine"
attribute vec4 seed;
attribute float ribbon;
varying vec3 P, skin;
varying float role;
void main() {
  float s = .019 + .955 * (ribbon + seed.y) / 152., q = uv.x, w = uv.y * TAU;
  vec3 center, F, U, V;
  frameAt(s, center, F, U, V);
  float d = diameter(s) * retreat(s), a = floor(seed.z * 5.) * 1.256637 + twist(s);
  vec3 normalD = cos(a) * U + sin(a) * V, side = cross(normalD, F);
  float size = .29 + .76 * seed.x * seed.x;
  float len = size * d;
  float radius = .272 * len * (1. - q) * (1. - .26 * sin(PI * q));
  P = center + normalD * (.61 * d + len * (q - .175 * q * q)) + F * len * q * q * .55;
  P += radius * (F * cos(w) + side * sin(w));
  skin = vec3(q, w / TAU, seed.x);
  role = 1.;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.);
}
`,"thread.frag":`varying vec3 phase;
void main() {
  float n = fbm(phase.xy * vec2(9., 4.) - 2.34 * uTime);
  float f = abs(phase.y);
  vec3 c = vec3(1., .006, .021) * (.089 + .64 * n * n + .71 * pow(f, 4.));
  c += vec3(.67, .012, .005) * bell((f - .85) * 21.) +
       .19 * vec3(1., .07, .009) * bell((f - .34 + .13 * n) * 42.);
  gl_FragColor = vec4(glow(c), phase.z * inv(.7, 1., f) * smoothstep(.19, .44, n) * sin(phase.x * PI));
}
`,"thread.vert":`attribute vec4 seed;
attribute float ribbon;
varying vec3 phase;
void main() {
  float t = uTime - uHit - seed.x * .074, s = uv.x, w = uv.y * 2. - 1.,
        a = floor(ribbon / 3.) * .69813 + seed.z * .27;
  float l = ease((t + .015) / (.65 + seed.z * .44));
  float rad = l * (.36 + s * (5.2 + 4.1 * seed.w));
  float b = sin(4.84 * rad / 3. - t * 2. + seed.x * TAU);
  float theta = a + b * .062 + .1 * cos(seed.z * 5. + t);
  float width = (.036 + seed.y * .233) * sin(s * PI) * w;
  vec3 P = vec3(cos(theta) * rad, .19 + .43 * s + abs(sin(rad * 1.23 + seed.w * 4. - t)) * (.23 + 1.42 * s),
                sin(theta) * rad);
  P += width * vec3(-sin(theta), sin(t * 5.6 + rad * 2.1), cos(theta));
  phase = vec3(s, w, gate(-.035, .13, .48 + seed.x * .2, 1.14 + seed.z * .67, t));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.);
}
`,"veil.frag":`varying vec2 coord;
varying float height;
void main() {
  if (height < .01)
    discard;
  float n = fbm(coord * vec2(26., 4.) - vec2(.0, uTime * 6.73));
  float mask = smoothstep(.491, .84, n) * inv(.1, .97, coord.y) * sin(PI * coord.x);
  gl_FragColor = vec4(glow(vec3(.43, .88, 1.26) * mask), 1.);
}
`,"veil.vert":`#include "swim"
attribute float ribbon;
varying vec2 coord;
varying float height;
void main() {
  float s = uv.x, t = uv.y, dt = uTime;
  vec3 P = wingPos((.65 + .344 * s) * (ribbon * 2. - 1.), .83);
  P.x += (ribbon * 2. - 1.) * (.37 + .5 * sin(s * 9. + dt * 4.)) * t;
  P.y -= (.26 + .74 * s) * 2.49 * t;
  P.z += t * (.41 + .61 * s);
  height = P.y;
  coord = vec2(s, t);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.);
}
`,vine:`uniform vec3 base, tip, hump, bend, lift, elbow;
vec3 spine(float s) {
  if (s < .5) {
    float t = 2. * s, q = 1. - t;
    return base * q * q * q + lift * 3. * t * q * q + hump * 3. * t * t * q + bend * t * t * t;
  }
  float t = 2. * s - 1., q = 1. - t;
  vec3 bridge = bend + (bend - hump) * .53;
  vec3 control = elbow + smoothstep(1.71, 2.43, uTime) * vec3(2.41, .01, .0);
  return bend * q * q * q + bridge * 3. * t * q * q + control * 3. * t * t * q + tip * t * t * t;
}
void frameAt(float s, out vec3 P, out vec3 F, out vec3 U, out vec3 V) {
  P = spine(s);
  F = safeNorm(spine(s + .002) - spine(s - .002));
  U = safeNorm(cross(vec3(.0, .0, 1.), F));
  V = cross(F, U);
}
float twist(float s) {
  return s * 18.51 - uTime * 4.24 + sin(5.16 * s + uTime * 3.28) * .7;
}
float diameter(float s) {
  return (.91 - .49 * s) * (1. - .84 * smoothstep(.81, 1., s));
}
float regrow() {
  return gate(1.76, 2.39, 3.32, 4.21, uTime);
}
float retreat(float s) {
  return 1. - smoothstep(1.1, 1.37, s + 1.51 * smoothstep(3.35, 4.75, uTime));
}
`,"whorl.frag":`varying vec2 p;
varying float strength;
void main() {
  float f = sin(PI * p.x) * strength * inv(.0, 1., abs(p.y));
  float n = fbm(4.3 * p + uTime);
  gl_FragColor = vec4(glow(vec3(.78, .283, .087) * pow(n, 2.) * f), 1.);
}
`,"whorl.vert":`attribute vec4 seed;
attribute float ribbon;
varying vec2 p;
varying float strength;
void main() {
  float t = uTime, s = uv.x, w = 2. * uv.y - 1.,
        a = seed.x * TAU + t * (.6 + seed.z * .7) + s * (.61 + seed.w * 2.);
  float r = 2.77 + .7 * seed.w + .16 * sin(a * 5. + seed.z) + w * (.056 + .21 * seed.z);
  vec3 q = vec3(cos(a) * r, .072 + .34 * seed.y + pow(s, 2.) * seed.z, sin(a) * r);
  q.y += sin(PI * s) * w * .18;
  p = vec2(s, w);
  strength = (.41 + .56 * seed.x) * inv(1.625, 1.9 + seed.x * .54, t);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.);
}
`,"wind.frag":`varying vec3 values;
void main() {
  float s = values.x, w = values.y;
  float n = fbm(values.xy * vec2(11., 2.1) - uTime * 4.);
  gl_FragColor =
      vec4(glow(vec3(.49, .862, .036) * n * n * sin(PI * s) * values.z * inv(.08, 1., abs(w))), 1.);
}
`,"wind.vert":`#include "vine"
attribute vec4 seed;
attribute float ribbon;
varying vec3 values;
void main() {
  float s = uv.x, w = 2. * uv.y - 1., t = uTime;
  vec3 P, F, U, V;
  frameAt(s, P, F, U, V);
  float ang = 3. * s + seed.w * TAU + t * 3.41;
  float h = min(min(abs(t - .75), abs(t - 1.25)), abs(t - 1.667));
  float d = .34 + .43 * s + .61 * seed.z;
  P += d * (U * cos(ang) + V * sin(ang));
  P.y += bell((h - .121) * 4.) * s * 1.2;
  vec4 mv = modelViewMatrix * vec4(P, 1.);
  mv.xy += vec2(.14, 1.) * (.022 + seed.x * .093) * sizeOf(modelMatrix) * w;
  values = vec3(s, w, retreat(s) * (.103 + .52 * bell(h * 6.)));
  gl_Position = projectionMatrix * mv;
}
`};let K=Math.PI*2,lt=e=>Math.min(1,Math.max(0,e)),q=(e,t,n)=>{let r=lt((n-e)/(t-e));return r*r*(3-2*r)},J=(e,t,n,r,i)=>q(e,t,i)*(1-q(n,r,i)),Y=(e,t)=>Math.exp(-(e*e)/(t*t));function ut(e){let t=e|0;return()=>(t=Math.imul(1664525,t)+0x3c6ef35f>>>0,t/4294967296)}let X=(...e)=>new c.Vector3(...e);function Z(e,t,n,r=3,i=!1){e.setAttribute(t,new(i?c.InstancedBufferAttribute:c.BufferAttribute)(new Float32Array(n),r))}function dt(e,t,n){let r=new c.InstancedBufferGeometry;r.index=e.index;for(let[t,n]of Object.entries(e.attributes))r.setAttribute(t,n);return r.instanceCount=t,Z(r,`seed`,Array.from({length:t*4},n),4,!0),r}let ft=e=>e.replace(/#include "([\w.-]+)"/g,(e,t)=>ft(ct[t])),pt=ft(ct.shared)+`
`,mt=e=>pt+ft(ct[e]);function ht(e,t,n){let r=new c.Group,i=ut(t.seed??42),a=/* @__PURE__ */ new Set;r.name=e;let o=0,s=e=>({value:e}),l={uTime:s(0),uHit:s(n.hit),uGain:s(t.intensity??1),uTint:s(new c.Color(t.tint??0xffffff)),uHue:s(X(...n.color))};function u(t,n,i,o={},u=`add`,d=0,f=r){let p={...l};for(let e in o)p[e]=s(o[e]);let m=new c.ShaderMaterial({vertexShader:mt(n),fragmentShader:mt(i),uniforms:p,side:c.DoubleSide,transparent:u!==`solid`,depthWrite:u===`solid`||u===`glass`,blending:u===`add`?c.AdditiveBlending:c.NormalBlending,forceSinglePass:!0,toneMapped:!1});m.name=e+` `+i;let h=new c.Mesh(t,m);return h.frustumCulled=!1,h.renderOrder=d,h.name=m.name,h.u=p,f.add(h),a.add(m),a.add(t),h}let d=Array.from({length:6},()=>({p:new c.Vector4,c:X()})),f={root:r,uni:l,draw:u,flash:(e=[1,.78,.39],t=1,n=0,i=r)=>{let a=u(new c.PlaneGeometry(2,2),`facing.vert`,`sparkle.frag`,{power:0,spike:t,angle:n,hue:X(...e)},`add`,18,i);return a.material.depthTest=!1,(e,t,n,r,i)=>{a.visible=r>1e-4,a.visible&&(a.position.set(e,t,n),a.scale.setScalar(i),a.u.power.value=r)}},lights:d,lamp:(e,t,n,r,i,a,o=1)=>{let s=d[e];s.p.set(t,n,r,i),Array.isArray(a)?s.c.set(...a):s.c.copy(a??l.uHue.value);let c=l.uTint.value;s.c.multiplyScalar(o*l.uGain.value),s.c.x*=c.r,s.c.y*=c.g,s.c.z*=c.b},rng:i,spec:n,light:0,get time(){return o},seek(e){o=Math.min(5,Math.max(0,e)),l.uTime.value=o,r.visible=o>0&&o<5;for(let e of d)e.c.setScalar(0);return f.light=f.animate(o,o-n.hit)*l.uGain.value,f},update(e){return f.seek(o+e)},dispose(){r.removeFromParent(),a.forEach(e=>e.dispose()),r.clear(),a.clear()}};return r.scale.setScalar(t.scale??1),f}function gt(e){let t={},n=e.rng;function r(e,n,r,i,a,o,s,c=13,l=.68,u=1){let d=t[e]??={birth:[],drift:[],physics:[],pigment:[]};d.birth.push(...r,n),d.drift.push(...i,a),d.physics.push(o,c,l,u),d.pigment.push(...s)}function i(t,i,a,o,s={}){let{speed:c=6,height:l=6,life:u=1,delay:d=.16,r:f=.026,color:p=e.spec.color,gravity:m=13,drag:h=.85,aim:g=0,spread:_=K,stretch:v=1,lift:y=0,rim:b=0,alternate:x=null,bias:S=[0,0,0]}=s;for(let e=0;e<o;e++){let e=g+(n()-.5)*_,o=(.22+.83*n())*c,s=n(),C=n(),w=(x&&n()>.5?x:p).map(e=>e*(.52+.98*n())),T=b*(.82+.35*n());r(a,t+n()*d,[i[0]+Math.cos(e)*T,i[1]+y*n(),i[2]+Math.sin(e)*T],[Math.cos(e)*o+S[0],(.14+s*.95)*l+S[1],Math.sin(e)*o+S[2]],f*(.24+.91*C*C),u*(.44+.72*n()),w,m,h,v)}}function a(){for(let[r,i]of Object.entries(t)){let t=dt(r===`rock`?new c.DodecahedronGeometry(1,0):r===`petal`||r===`paper`?new c.PlaneGeometry(2,2,5,4):new c.PlaneGeometry(2,2),i.birth.length/4,n);for(let[e,n]of Object.entries(i))Z(t,e,n,e===`pigment`?3:4,!0);let a=[`star`,`spark`,`mist`,`rock`,`petal`,`paper`,`foam`,`glitter`].indexOf(r);if(a<0)throw Error(`Unknown particle type `+r);e.draw(t,`motion.vert`,`motion.frag`,{mode:a},a===2?`alpha`:a>=3&&a<=5?`glass`:`add`,a===2?3:a>=3&&a<=5?6:13)}}return{emit:r,fan:i,finish:a}}function Q(e,t,n,r,i,a,o={},s=`add`,l=10){let u=dt(new c.PlaneGeometry(1,1,n,r),t,e.rng);return Z(u,`ribbon`,Array.from({length:t},(e,t)=>t),1,!0),e.draw(u,i,a,o,s,l)}function _t(e,t,n,r,i,a={},o=`add`,s=-3,l=.035){let u=e.draw(new c.PlaneGeometry(t,t),`plane.vert`,i,a,o,s);return u.rotation.x=-Math.PI*.5,u.position.set(n,l,r),u}function $(e,t,n,r,i,a,o,s=0,c=1){return _t(e,i*2.8,t,n,`pressure.frag`,{at:r,size:i,duration:a,paint:X(...o),style:s,amp:c},`add`,1,.058)}function vt(e){let{rng:t,flash:n,lamp:r}=e,i=e.spec.hit,{fan:a,emit:o,finish:s}=gt(e),c=[1,.063,.014],l=[2.83,.39,.035],u=[4,2,.64];for(let t=0;t<3;t++)Q(e,1,186,14,`brush.vert`,`brush.frag`,{part:t,layer:0},`alpha`,4),Q(e,23,159,2,`brush.vert`,`brush.frag`,{part:t,layer:1},`add`,9);Q(e,27,96,4,`thread.vert`,`thread.frag`,{},`alpha`,9),_t(e,20,0,0,`scar.frag`,{},`alpha`,-2);let d=n([1,.2,.046],.46,-.46),f=n([1,.29,.068],.45,.32),p=n([1,.113,.022],1.12,.58);for(let e=0;e<2;e++){let n=e?1.385:-.29;for(let r=0;r<890;r++){let i=n+t()*(e?.72:1.04),a=e?-.47+(i-1.385)*7.84:-.59+10.4*i,s=e?4.16*(1-.79*q(1.65,2.36,i)):4.43,c=Math.cos(a),d=Math.sin(a),f=s*(.88+.16*t()),p=Math.max(.16,1.14-d*.76+1.19*(t()-.5)),m=.64+t()*2.23,h=1+2.6*t(),g=[c*f-(e?q(1.74,2.24,i)*1.32:0),p,f*d*.9];o(`spark`,i,g,[c*h-d*m,t()*2.9-.75,d*h+c*m],.007+.021*t()**2,.23+t()*.46,t()>.34?l:u,8,.97,1.29),r%22==0&&o(`mist`,i,g,[c*.9,.67,d*.9],.67+t()*.76,.58+t()*.57,[.193,.106,.084],-.14,.61)}a(e?1.61:.31,[e?-2.8:-2.9,1.22,e?1.7:1.43],`spark`,136,{color:l,speed:5,height:3,life:.62,r:.031,stretch:1.62,aim:3,spread:2.76})}for(let e=0;e<925;e++){let n=(t()-.5)*11.28,r=i+n*.015+t()*.115,a=[n,.09,.757*n],s=(t()>.5?-1:1)*(1.31+6*t());o(`spark`,r,a,[-.65*s+2*t(),.37+t()*6.1,s],.008+.027*t()**3,.28+t()*1.29,t()>.47?u:l,13,1.81,1.28),e%5==0&&o(`rock`,r,a,[-.53*s,2.31+5.54*t(),.74*s],.034+.187*t()**3,.78+t()*.9,[.253,.052,.015],17,1.53),e%15==0&&o(`mist`,r,a,[-.39*s,1.71,.43*s],1.09+t(),1.22+t()*.87,[.223,.096,.072],.31,.78)}for(let e=0;e<4;e++){let n=e<2?.683:2.038,r=e<2?.77:.701;for(let i=0;i<222;i++){let a=t(),s=n+a*r,c=q(0,1,a),l=(e<2?-2.58:-2.12)+e*Math.PI+1.74*c,u=(e<2?4.16:2.14)*(1-.81*c**1.71),d=Math.cos(l)*u,f=Math.sin(l)*u*.84,p=.12+.41*(1-a),m=.51+.51*Math.sin(Math.PI*a),h=[d+(t()-.5)*p,m+(t()-.5)*p,f+(t()-.5)*p];o(`spark`,s,h,[-1.77*f-d*1.19,t()*.64-.21,1.12*d-f*1.31],.008+t()**3*.021,.29+t()*.18,i%8==0?[2.4,.49,.073]:[1.39,.015,.014],6.7,3.06,1.71),i%9==0&&o(`mist`,s,h,[-f*.54,.77,d*.71],.73+t()*.36,.41+t()*.21,[.331,.009,.018],.77,1.65)}}s(),e.animate=(e,t)=>{let n=-.59+e*10.4,i=-.47+(e-1.385)*7.84,a=J(-.5,-.01,.68,.94,e),o=J(1.37,1.51,1.92,2.25,e),s=3.73*Math.cos(n),l=3.45*Math.sin(n),u=4.16*(1-.79*q(1.65,2.36,e)),m=u*Math.cos(i)-1.32*q(1.74,2.24,e),h=u*.9*Math.sin(i);d(s,1.23-.71*Math.sin(n),l,a*.59,2.56),f(m,1.23-.71*Math.sin(i)+1.71*q(1.71,2.21,e),h,o*1.37,2.94);let g=Y(t-.013,.084),_=J(-.066,.041,.18,1.52,t);p(0,.36,0,g*2.36+_*.39,7.84),r(0,s,1.03,l,2,c,a*1.44),r(1,m,1,h,2,c,o*1.33);for(let e=0;e<4;e++){let t=-3.99+e*2.66;r(e+2,t,.68,t*.757,1.95,c,g*2.94+_*.88)}let v=J(.63,.83,1.28,1.52,e)+J(1.99,2.14,2.59,2.77,e);if(v>0){let t=e<1.92,n=q(0,1,t?(e-.683)/.77:(e-2.038)/.701),i=(t?-2.58:-2.12)+1.74*n,a=(t?4.16:2.14)*(1-.81*n**1.71);for(let e=0;e<2;e++){let t=e?1:-1;r(2+e,t*Math.cos(i)*a,.39,t*Math.sin(i)*a*.84,1.62,[1,.013,.018],.93*v)}}return .13+.22*v+.71*a+.73*o+4.6*g+_*.94}}function yt(e){let t=[],n=[],r=[],i=K/8;function a(e,a,o,s,c=21){let l=t.length/3;for(let u=0;u<=c;u++){let d=u/c,f=i*(a+(o-a)*d);for(let i=0;i<e.length;i++){let[a,o,c]=e[i];if(t.push(o,a*Math.cos(f),a*Math.sin(f)),r.push(c??s,d,f),!u||!i)continue;let p=l+u*e.length+i,m=p-e.length;n.push(m-1,p-1,p,m-1,p,m)}}for(let t of[0,c]){let r=l+t*e.length;for(let t=1;t<e.length-2;t++)n.push(r,r+t,r+t+1)}}function o(e,t,n,r,i,o=.01,s=.99,c=21){let l=e-t/2,u=e+t/2,d=n-r/2,f=n+r/2,p=Math.min(.023,t*.24,r*.2);a([[l,d+p],[l,f-p],[l+p,f],[u-p,f],[u,f-p],[u,d+p],[u-p,d],[l+p,d],[l,d+p]],o,s,i,c)}o(2.22,.33,0,.343,0),o(2.01,.054,0,.23,0),o(1.98,.02,0,.041,2),o(2.434,.095,0,.258,0),o(2.481,.026,0,.043,1),o(2.55,.049,0,.11,1,.18,.82);for(let e of[-1,1]){o(2.125,.032,e*.178,.047,1),o(2.25,.05,e*.184,.032,2,.069,.926),o(2.356,.036,e*.183,.061,1);for(let t=0;t<7;t++){let n=t/7+.039;o(2.175,.042,e*.188,.04,1,n,n+.034,1)}}o(2.24,.617,0,.474,1,.01,.123,4),o(2.32,.362,0,.52,0,.018,.108,3),o(2.225,.204,0,.526,2,.047,.079,1),o(2.251,.373,0,.412,0,.42,.58,4),o(2.25,.144,0,.435,1,.46,.54,3);let s=new c.BufferGeometry;Z(s,`position`,t),Z(s,`finishID`,r),s.setIndex(n);let l=dt(s,24,e.rng);Z(l,`part`,Array.from({length:24},(e,t)=>t),1,!0),e.draw(l,`gate.vert`,`gate.frag`,{},`solid`)}function bt(e){yt(e);let{fan:t,emit:n,finish:r}=gt(e),i=e.rng,a=e.spec.hit,o=[.127,.52,1.36],s=[.53,1.74,3.95],c=[.027,.282,1.46],l=[0,1,2].map(()=>e.flash(o,1,.439)),u=e.flash([.35,.75,1.36],1.04,.437),d=e.flash(o,1.16,-.56);Q(e,29,112,1,`conduit.vert`,`plasma.frag`,{stage:0}),Q(e,21,151,1,`conduit.vert`,`plasma.frag`,{stage:1}),Q(e,42,98,1,`conduit.vert`,`plasma.frag`,{stage:2}),Q(e,9,86,1,`conduit.vert`,`plasma.frag`,{stage:3});for(let e=0;e<3;e++){let r=3.38*(e-1),a=-2.32*(e-1),o=1.5+e/3;t(o,[r,2.54,a],`spark`,346,{r:.037,color:s,alternate:[.81,.361,.105],speed:7.6,height:4.7,life:1.22,delay:.11,stretch:1.73,gravity:16.5}),t(o,[r,2.62,a],`mist`,19,{color:[.141,.214,.27],speed:5,height:1.34,r:1.34,life:1.47,gravity:.5});for(let e=0;e<306;e++){let e=i()*K,t=2.06+i()*.47,c=2.62+Math.cos(e)*t,l=Math.sin(e)*t;n(`star`,i()*o-.27,[r+.565*l,c,a+.824*l],[1.36*i(),.8*i(),-i()],.01+.025*i(),.17+i()*.24,s,-.39,.38)}}let f=[3.38,.32,-2.32];t(a,f,`spark`,710,{r:.049,color:s,alternate:c,speed:9.31,height:8.63,stretch:1.49,delay:.26,life:1.69}),t(a,f,`rock`,131,{r:.18,color:o,speed:7,height:6.74,delay:.16,life:1.55}),t(a,f,`mist`,49,{r:1.46,color:[.088,.135,.206],speed:4.53,height:2.11,life:1.52,gravity:.96}),$(e,f[0],f[2],a,3.92,.782,o,0,.79),r(),e.animate=(t,n)=>{let r=J(1.426,1.55,2.46,2.73,t),i=J(-.16,0,1.46,1.84,t),a=J(2.46,2.58,2.94,3.9,t);for(let n=0;n<3;n++){let a=3.38*(n-1),s=-2.32*(n-1),c=t-(1.5+n/3),u=Y(c-.034,.133)*1.77+(n===0?i*(.77+.53*t*t):0)+r*.29,d=(.56-.2*n)*(1-q(-.03,.61,c));l[n](a,2.62,s,u,4.51),e.lamp(n,a,1.26,s,2.32,o,d+.8*u)}let s=q(1.49,2.21,t)*2-1;u(3.38*s,2.62,-2.32*s,r*1.54,3.61);let c=Y(n-.055,.151)*1.91;return d(3.38,1.4,-2.32,c+a*.42,5.48),e.lamp(3,3.38,.61,-2.32,2.6,o,c*1.58+.73*a),.12+.26*i+r*.96+1.61*c+a*.67}}function xt(e){let t=[],n=[],r=[],i=[];function a(e,a,o,s=1,c=0){t.push(...e,...a,...o),n.push(1,0,0,0,1,0,0,0,1),r.push(s,s,s),i.push(c,c,c)}let o=[.55,.05,0],s=[1.01,.83,0],l=[-1.31,1.08,0],u=[-.14,-.15,0],d=[-.05,.44,0];for(let e of[-1,1]){let t=(t,n,r)=>[t,n,r*e],n=t(.45,0,.08),r=t(-.42,.035,.081),i=t(.13,.025,.17),c=t(-.2,.025,.22);a(u,n,i,.84),a(u,i,c,.61),a(u,c,r,.79),a(n,i,d,1.11),a(d,c,i,.87),a(d,c,r,1.03),a(r,u,l,.66),a(r,d,l,1.05),a([-.22,.323,0],r,l,1.16),a(n,o,u,.64),a(n,s,o,.95),a(i,s,n,1.11),a([.22,0,0],i,s,.73);let f=[1.47,.46,0],p=t(.984,.62,.049);a(p,s,f,.92),a(t(.873,.73,0),s,p,1.18);let m=t(.56,.144,.109),h=t(-.54,.161,.15),g=t(-.39,.11,.67),_=t(.31,.086,.69),v=t(-.27,.646,1.67),y=t(.02,.257,.581);a(i,m,c,.73,1),a(c,h,m,.98,1),a(m,y,h,1.12,1),a(m,_,y,.96,1),a(h,y,g,.76,1),a(v,y,g,1.04,1),a(v,_,y,.84,1)}let f=new c.BufferGeometry;Z(f,`position`,t),Z(f,`bary`,n),Z(f,`paper`,r,1),Z(f,`wing`,i,1);let p=dt(f,7,e.rng);Z(p,`which`,[0,1,2,3,4,5,6],1,!0),e.draw(p,`crane.vert`,`crane.frag`,{},`solid`)}function St(e){xt(e),Q(e,56,94,1,`flight.vert`,`flight.frag`);let{fan:t,finish:n}=gt(e),r=e.spec.hit,i=[.784,.156,1.44],a=[2.21,1.17,.38],o=e.spec.hits.map((n,r)=>(r!==6&&(t(n.at,[0,.29,0],`spark`,53,{r:.035,color:i,alternate:a,life:.47,delay:.057,stretch:1.52,height:4.9,speed:3.73}),$(e,0,0,n.at,1.3,.35,i,0,.82)),e.flash(r===6?[.88,.16,1.28]:i,1.12,(r-3)*.41)));t(r,[0,.54,0],`paper`,251,{color:[.89,.714,.581],alternate:[.78,.681,1.03],height:9.94,speed:8.84,r:.179,life:2.35,drag:1.45,gravity:10.63,delay:.13}),t(r,[0,.37,0],`glitter`,241,{color:[1.73,.79,1.96],height:7.61,speed:9.26,r:.141,life:1.78,drag:1.07,gravity:8.9}),t(r,[0,.28,0],`mist`,77,{color:[.37,.084,.56],height:2.85,speed:7.04,r:1.64,life:1.55,drag:1.29,gravity:1.38}),t(r,[0,.28,0],`spark`,424,{color:i,alternate:a,height:11.68,speed:8.48,r:.036,life:1.2,drag:.91,gravity:15.78,stretch:1.33}),$(e,0,0,r,5.71,.891,i,1,1.35),$(e,0,0,r+.12,4.21,.73,[.76,.345,1.31],2,.53),Q(e,19,45,3,`plume.vert`,`plume.frag`),Q(e,819,1,1,`slip.vert`,`dust.frag`),n(),e.animate=(t,n)=>{let r=0;e.spec.hits.forEach(({at:e},i)=>{let a=i===6,s=Y(t-e-.008,a?.161:.065),c=a?J(-.01,.07,.29,1.34,n):0;o[i](0,.49,0,(a?3.61:1.09)*s+.67*c,a?5.39:2.1),r+=s*(a?2.33:.42)+c*.73});let a=1-q(2.21,3.21,t);for(let n=0;n<5;n++){let r=n*K/5-t*3.8,o=4.19-1.1*q(1.1,2.9,t);e.lamp(n,o*Math.cos(r),1.24,o*Math.sin(r),1.83,i,a*(.33+.17*Math.sin(n*1.6+t*4.2)))}return e.lamp(5,0,.77,0,2.11,i,r*1.55),r*1.06+.32*a}}function Ct(e){let t=e.spec.hit,n=e.rng,{fan:r,emit:i,finish:a}=gt(e),o=[1.85,.12,.009],s=[3.8,.91,.189],l=[.15,.053,.023],u=[];for(let e=0;e<4;e++)for(let t=0;t<4;t++)for(let n=0;n<4;n++)Math.max(Math.abs(t-1.5),Math.abs(e-1.5),Math.abs(n-1.5))>1&&u.push([t-1.5,e-1.5,n-1.5,0]);for(let e=0;e<74;e++)u.push([n()*K,1.33+3.38*n(),2.88+1.43*n(),1]);let d=dt(new c.BoxGeometry(2,2,2,9,9,9),u.length,n);Z(d,`block`,u.flat(),4,!0),e.draw(d,`basalt.vert`,`basalt.frag`,{},`solid`),e.draw(new c.BoxGeometry(2,2,2,7,7,7),`furnace.vert`,`furnace.frag`,{},`solid`);let f=dt(new c.BoxGeometry(2,2,2,7,6,7),40,n);Z(f,`indexNo`,Array.from({length:40},(e,t)=>t),1,!0),e.draw(f,`rift.vert`,`basalt.frag`,{},`solid`),_t(e,15.6,0,0,`crater.frag`,{},`alpha`,-5,.03),Q(e,24,111,1,`whorl.vert`,`whorl.frag`),Q(e,53,48,4,`geyser.vert`,`geyser.frag`,{},`add`,3),$(e,0,0,t,8.63,.851,[1,.293,.072],2,1.57),$(e,0,0,t+.043,5.01,.563,o,1,1.78);let p=e.flash([1,.144,.023],0,0),m=e.flash([1,.143,.01],.17,.61);for(let e=0;e<1050;e++){let t=n()*2.61-.64,r=K*n(),a=n()**.72*3.93,c=Math.cos(r),l=Math.sin(r);i(`spark`,t,[a*c,.06,a*l],[-l*1.61,1.56+n()*4.68,c*1.61],.008+n()**2*.041,.29+n()*.68,n()>.7?o:s,2.1,.66,.81),e%13==0&&i(`mist`,t,[a*c,.06,a*l],[-l*1.48,.54+1.81*n(),c*1.48],.7+n()*1.15,.72+n()*.85,[.123,.083,.056],.366,.89)}r(1.641,[0,.65,0],`spark`,155,{r:.034,color:o,alternate:s,height:5.1,speed:4.5,rim:1.78,life:.53}),r(t,[0,.83,0],`spark`,1304,{r:.034,color:o,alternate:s,height:10.06,speed:13.8,rim:.61,delay:.28,life:2.1,drag:1.04,gravity:15,stretch:.76}),r(t+.08,[0,.28,0],`rock`,395,{r:.304,color:l,alternate:[.712,.145,.04],height:10.88,speed:12.1,rim:1.94,life:2.17,drag:1.51,gravity:14.65}),r(t+.046,[0,.17,0],`mist`,122,{r:2.05,color:[.224,.137,.089],height:1.98,speed:10.6,rim:1.9,life:1.43,gravity:.18,drag:1.21}),r(t+.176,[0,1.21,0],`mist`,74,{r:2.21,color:[.111,.082,.071],height:3.9,speed:4.91,rim:1.71,life:2.39,gravity:-.13,drag:1.48,delay:.62}),r(t+.537,[0,.22,0],`star`,334,{r:.038,color:o,height:3.36,speed:2.11,rim:2.87,life:1.62,gravity:.12,drag:.68,delay:.87}),a(),e.animate=(t,n)=>{let r=(.55+1.3*J(.18,1.03,1.31,1.665,t)+.63*Y(t-1.65,.09))*(1-q(-.12,0,n)),i=Y(n-.056,.136),a=J(-.06,.05,.327,1.87,n),s=J(.23,.63,1.32,2.4,n);p(0,.65,0,r*.034,5.7),m(0,.97,0,1.71*i+.19*a,8.61),e.lamp(0,0,1.55,0,3.64,o,r+i+a);for(let n=0;n<5;n++){let i=n*K/5+t*.32,c=2.78+.081*Math.sin(7*t+n);e.lamp(n+1,c*Math.cos(i),.48,c*Math.sin(i),1.66,o,a*.9+s*.18+r*.12)}return r*.54+i*3.2+a*1.58+s*.36}}function wt(e){let t=e.spec.hit,n=e.rng,r=[.47,.92,.083],i=[1.31,2.38,.196],a=[1.71,.112,.081],{emit:o,fan:s,finish:l}=gt(e),u=X(),d=X(),f=X(),p=X(),m=X(),h=X(-5.34,.03,2.15),g={tip:u,hump:d,bend:f,lift:p,elbow:m,base:h,blooms:[]};Q(e,19,183,11,`stem.vert`,`stem.frag`,g,`solid`),Q(e,152,17,8,`thorn.vert`,`stem.frag`,g,`solid`),Q(e,21,92,1,`wind.vert`,`wind.frag`,g,`add`,8);let _=[[2.83,3.86,-.06,1.24],[1.38,3.26,.14,.83],[4.04,3.19,-.45,.87],[1.84,4.38,-1.06,.76],[3.84,4.21,-1.05,.65],[2.96,2.47,.47,.69],[1.46,2.18,.52,.52],[4.63,2.49,-.22,.54]];g.blooms.push(..._.map(e=>X(...e.slice(0,3))));for(let e=0;e<13;e++)_.push([-10-e,0,0,.144+n()*.165]);let v=[],y=[],b=[];_.forEach((e,r)=>{let i=n()*K;for(let t=0;t<22;t++)v.push(...e),y.push(r,t),b.push(i);if(r<8){let n=e.slice(0,3),i=t+.029*Math.sin(r*12);s(i,n,`petal`,56,{color:[1.19,.093,.065],alternate:[.86,.031,.054],r:.174,height:5.4,speed:7.1,drag:1.33,gravity:9.85,delay:.12,life:1.7}),s(i,n,`glitter`,24,{color:[2,1.24,.29],r:.126,height:4.65,speed:6,drag:1.21,gravity:8.85,delay:.067,life:1.44}),s(2.46+r*.017,n,`star`,32,{color:a,r:.046,speed:1.34,height:1.41,gravity:-.57,life:.69,delay:.33})}});let x=dt(new c.PlaneGeometry(1,1,13,8),y.length/2,n);Z(x,`corolla`,v,4,!0),Z(x,`ids`,y,2,!0),Z(x,`phase`,b,1,!0),e.draw(x,`flower.vert`,`flower.frag`,g,`solid`);let S=e.spec.hits.slice(0,3).map(({at:t,x:n,z:r},a)=>{let o=[n,.14,r];return s(t,o,`rock`,74,{r:.221,speed:5.8,height:6.8,color:[.136,.213,.057],life:1.44,gravity:18.2}),s(t,o,`spark`,208,{r:.037,speed:7.6,height:8.6,color:i,alternate:[.42,1.76,.047],gravity:16.3,life:.78,stretch:1.54}),s(t,o,`mist`,29,{r:1.41,speed:4.66,height:1.78,gravity:1.21,life:1.2,color:[.145,.219,.055]}),$(e,n,r,t,2.63,.49,i,0,.843),Q(e,13,46,2,`needle.vert`,`needle.frag`,{from:X(...o),start:t}),e.flash(i,.54,1.4-a*.33)});s(0,h.toArray(),`rock`,67,{r:.223,speed:5.12,height:5.54,color:[.16,.31,.04],life:1.32,drag:1.21}),s(1.67,[2.67,.204,-.38],`petal`,131,{r:.113,speed:4.32,height:7,color:[.42,.87,.054],life:1.52,drag:1.21});for(let e=0;e<1293;e++){let r=-.95+4.77*n(),s=n(),c=-5.21+s*8.87,l=1.86-2.3*s;o(`star`,r,[c+.8*(n()-.5),n()*2.65,l+1.9*(n()-.5)],[.9-n()*1.78,.71+n()*1.46,n()*1.54-.77],.01+.042*n()**2,.42+n()*.88,i,-.25,.31),e%5==1&&o(`petal`,t+n()*.41,[c,1.31+.66*Math.sin(r*5),l],[(n()-.5)*7.5,n()*4.43,(n()-.5)*8.29],.05+.092*n(),.66+n()*.79,n()>.57?a:[.475,.74,.05],9.1,1.07)}l();let C=e.flash([1.35,.118,.051],.43,.13),w=e.spec.hits;e.animate=(t,n)=>{let o=1-q(3.39,4.67,t),s=J(1.7,2.39,3.36,4.18,t),c=J(2.31,2.87,3.26,3.59,t),l=q(.21,.67,t),g=q(.87,1.24,t),_=q(1.31,1.66,t),v=0,y=0;for(let n=0;n<3;n++){let{at:r,x:a,z:o}=w[n],s=t-r,c=Y(s-.02,.067);v+=Y(s,.137),y+=Y(s+.192,.163),S[n](a,.28,o,c*1.81,3.78),e.lamp(n,a,.34,o,1.67,i,c*2.41+Y(s-.08,.24)*.49)}let b=(1-s)*Math.max(.08,2.31+y*1.92-v*3.67)+s*2.83;return u.set(6-2.05*l-1.88*g+.59*_,b,-1.78+.88*l+2.06*g-1.55*_),d.set(-4.08+.44*Math.sin(4.8*t),3.77+1.39*y-.94*v-.97*s,.31+.69*Math.sin(t*5.4)),f.set(-.83-.46*l+.49*Math.sin(3.3*t),1.9+1.38*y-.66*v-.78*s,.41+.68*Math.sin(t*7.61)),p.set(-4.98+.77*Math.cos(t*4.4),2.5+.36*Math.cos(t*5.4),1.25),m.set(2.5-l*1.58-.41*s,1.03+3.37*y+v*1.64-.71*s,u.z-.47*Math.sin(t*6.22)),C(2.66,3.08,-.39,c*.12+1.21*Y(n,.093),4.33),e.lamp(3,h.x,.69,h.z,1.61,r,.85*o),e.lamp(4,u.x,.67,u.z,2.09,c>.1?a:r,.68*o+c*.82),e.lamp(5,-1.77,1.27,.18,2.92,r,.51*o),.46*o+v*1.27+.31*s}}let Tt=new c.CatmullRomCurve3([[-4.8,1.06,5.2],[-3.6,1.49,3.91],[-2.6,1.7,2.92],[-1.52,2.02,1.76],[0,2.31,.1],[1.38,2.84,-1.18],[1,3.21,-1.74],[-.87,3.45,-1.54],[-2.07,3.64,-.31],[-1.55,2.79,.83],[-.12,.59,.16],[.42,-3.99,-.41],[.79,-9,-.89],[.96,-14,-1.28],[1.25,-19,-1.61]].map(e=>X(...e)),!1,`catmullrom`,.56),Et=e=>lt((e/.392+4)/14),Dt=(e,t)=>Tt.getPoint(Et(e),t),Ot=(e,t)=>Tt.getTangent(Et(e),t),kt=X(0,1,0);function At(){let e=Array.from({length:65},()=>X()),t=e.map(()=>X()),n=e.map(()=>X()),r=X(),i=X(),a=X(),o=X(),s=X(),c=X(),l={centers:e,sides:t,ups:n};function u(l){Dt(l,s);let u=Math.min(l,2.72);for(let l=0;l<65;l++){let d=(16-l)*.1875,f=u-Math.max(0,-d)*.072;Ot(f,r);let p=-.05-.72*J(.416,.945,1.21,1.651,f)+.55*J(1.353,1.868,2.04,2.4,f),m=.36*q(2.1,7.85,-d)*Math.sin(6.34*f+d*.77);i.crossVectors(r,kt).normalize(),r.addScaledVector(i,m).normalize(),f>2.255&&(c.set(.62,-2.03,-.41).normalize(),r.lerp(c,q(2.255,2.54,f)).normalize()),i.crossVectors(r,kt).normalize(),i.applyAxisAngle(r,p),t[l].copy(i),n[l].crossVectors(i,r).normalize(),l<=16?e[l].copy(s).addScaledVector(r,d):e[l].copy(e[l-1]).addScaledVector(o.addVectors(a,r).normalize(),-.1875),a.copy(r)}}function d(r,i,a){let o=16-r/.1875,s=Math.floor(o);return X().lerpVectors(e[s],e[s+1],o-s).addScaledVector(t[s],i).addScaledVector(n[s],a)}return{fill:u,coords:l,at:d}}function jt(e){let{fan:t,emit:n,finish:r}=gt(e),i=e.rng,a=e.spec.hit,o=e.spec.hits[0].at,s=[.017,.319,1.51],l=[.547,1.29,1.93],u=[.108,.446,.89],{fill:d,coords:f,at:p}=At(),m=e.draw(new c.PlaneGeometry(1,1,155,58),`mantle.vert`,`mantle.frag`,f,`glass`,6),h=Q(e,11,114,7,`stream.vert`,`stream.frag`,f,`glass`,7),g=Q(e,2,48,15,`lobes.vert`,`lobes.frag`,f,`glass`,7),_=Q(e,2,84,10,`veil.vert`,`veil.frag`,f,`add`,8),v=Q(e,3,298,34,`splash.vert`,`splash.frag`,{},`alpha`,9),y=Q(e,1,270,43,`breaker.vert`,`breaker.frag`,{},`alpha`,8);_t(e,22,0,0,`pool.frag`,{},`add`,-1),$(e,0,0,o,3.72,.78,s,1,.68),$(e,0,0,a+.116,6.57,1.61,u,1,.94),$(e,0,0,a+.28,5.33,1.58,s,0,.4);let b=e.flash(s,.28,.15),x=e.flash(s,.22,.23),S=[.753,1.71,2.67];for(let e=0;e<99;e++){let t=e*.025-.27;d(t);for(let e of[-1,1]){for(let r=0;r<8;r++){let r=.62+.376*i(),a=-1.31+.72*(1-r)+.32*(i()-.5),o=p(a,r*5.34*e,2.02*r**1.67*Math.sin(5.17*t-2.34*r+a*.66+1.99));o.y>.01&&n(`foam`,t,o.toArray(),[e*(.21+i()*.61),-i()*1.47,(i()-.5)*1.74],.006+i()**2*.036,.47+i()*.64,u,9.6,.92,1.05)}n(`glitter`,t,p(-.98-i()*5.65,e*.16,.05).toArray(),[e*(.11+i()*.8),.42+i()*.65,1.01*i()],.027+.127*i()**2,.64,S,5.61,.67)}}t(o,[0,.18,0],`foam`,806,{r:.049,color:u,alternate:l,speed:5.7,height:9.86,delay:.28,life:1.28,gravity:17.1,stretch:.54}),t(o,[0,.04,0],`mist`,52,{r:1.57,color:[.057,.291,.442],speed:5.17,height:3.31,rim:.26,gravity:1.71,delay:.34,life:1.61}),t(a-.138,[0,.16,0],`foam`,1181,{r:.052,color:l,alternate:s,height:11.24,speed:10.3,life:1.33,delay:.31,gravity:17.6,stretch:.67}),t(a-.051,[0,.37,0],`glitter`,628,{r:.125,color:s,alternate:l,life:1.91,height:6.74,speed:7.53,gravity:10.73,drag:.942});for(let e=0;e<2486;e++){let e=K*i(),t=i(),r=1-t,o=1.69+5.47*(1-(1-t)**2.14)+.63*(i()-.51),s=1.73+i()*2.74;n(`foam`,a-.034+t*1.76,[o*Math.cos(e),.071+r*.36,o*Math.sin(e)],[Math.cos(e)*s,r*4.61*i()+.35,Math.sin(e)*s],.014+.069*i()**2,.29+.41*r,l.map(e=>e*(.105+.71*r)),14.6,.68,.32)}r(),e.animate=(t,n)=>{d(Math.min(3.45,t));let r=1-q(2.13,2.62,t),i=Y(t-o-.044,.14),a=Y(n-.091,.262),c=J(-.086,.2,.61,1.89,n),l=f.centers[16];e.lamp(0,l.x,1.33,l.z,3.29,s,r*1.01),e.lamp(1,0,.65,0,2.71,s,i+1.83*a+.69*c);for(let t=0;t<4;t++){let r=t*1.570796,i=2.06+4.8*q(0,1.53,n);e.lamp(t+2,Math.cos(r)*i,.31,Math.sin(r)*i,1.33,s,.206*c)}x(l.x,Math.max(.02,l.y+.12),l.z,.091*r,4.3),b(0,.42,0,i*.58+.56*a+.036*c,5.3);for(let e of[m,h,g,_])e.visible=t<3.51;return v.visible=t>2.24&&t<3.97,y.visible=t>2.58&&t<4.89,.51*r+1.16*i+a+c*.47}}let Mt={"silk-reaver":vt,"choir-rail":bt,"paper-tempest":St,"fault-engine":Ct,"thorn-rush":wt,"star-manta":jt};function Nt(e,t={}){let n=st.find(t=>t.id===e);if(!n)throw RangeError(`Unknown attack `+e);let r=ht(e,t,n);return Mt[e](r),r.seek(0)}window.__NIGHTGLASS_AFTERSTRIKE__={iii:{createAttack:at,catalog:ae},ii:{createAttack:Nt,catalog:st},license:`MIT © 2026 Kevin Ngo — nightglass-afterstrike`}})();