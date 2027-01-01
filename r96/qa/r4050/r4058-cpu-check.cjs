// R4058 때리기 직전 몸빛에 부피 남기기: 호박색 알림(R3584)이 온몸에 같은 양을 더해 털·천·뼈의 결이 한 덩어리로 뭉개지던 것을, 빛이 결과 가장자리를 따르게 고쳤는지 본다(사용자 2026-12-31 "처음 1~2시간 + 주요 보스전, 전투 시야 기준").
//  셰이더 글을 그대로 뽑아 채널마다 돌린다. 화면 값은 헤드리스 촬영으로 따로 재고, 실기기 GPU·자연 플레이는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(a===b,m+' '+a+' / '+b);
const src=rd('client-source/mob-light-r3580.js');
class V{constructor(x=0,y=0,z=0,w=0){Object.assign(this,{x,y,z,w});}}
class Mat{constructor(){this.userData={};this.opacity=1;this.version=0;}set needsUpdate(v){this.version++;}onBeforeCompile(){}customProgramCacheKey(){return 'm';}clone(){const c=new Mat();c.userData={...this.userData};return c;}addEventListener(){}}
function make(ls={}){const w={};w.window=w;const scene={},shots=[],m=new Mat(),mesh={isMesh:true,visible:true,material:m,userData:{}},gl={render(){shots.push(mesh.material);}},three={T:{Vector3:V,Vector4:V},scene,renderer:gl},hits=new Map();
 w.__STORYWORLD_PHASE1__={controller:{state:{three}}};w.__STORYWORLD_WALK_PACE_R2380__={flinch(){}};w.__STORYWORLD_BOSS_LIFE_R1484__={apply(){}};w.__STORYWORLD_FEEL_R1421__={flash:()=>1};let glow=0;w.__STORYWORLD_CLUTCH_R1564B__={glow:()=>glow};
 w.__STORYWORLD_HIT_IMPACT_R1553__={state:e=>hits.get(e)||null,inspect:()=>({prefs:{white:true}}),pure:{whiteAt:a=>a>=0&&a<.08?.42*(1-.5*a/.08):0,flashMix:v=>[1+v,.36*v]}};
 const sb={window:w,console,time:1,player:{x:0,y:0},room:{},localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=v;}}};vm.createContext(sb);vm.runInContext(src,sb);
 const i={g:{parent:scene},meshes:[mesh],actions:{}};let t=1;return{w,ls,m,api:w.__STORYWORLD_MOB_LIGHT_R3580__,set glow(v){glow=v;},hit:e=>{e.flash=.1;hits.set(e,{at:t,white:true});},frame(e){t+=.001;sb.time=t;w.__STORYWORLD_WALK_PACE_R2380__.flinch(i,'idle',t);w.__STORYWORLD_BOSS_LIFE_R1484__.apply(i,e,false,t);gl.render(scene,{});return shots.at(-1);}};}
const foe=(o={})=>({id:'a',x:1,y:0,hp:9,flash:0,...o}),near1=el=>foe({attack:{elapsed:el,castWindup150:1}});
const FRAG=nrm=>`void main() {\n${nrm?'#include <normal_fragment_begin>\n':''}gl_FragColor=vec4(1.);\n#include <colorspace_fragment>\n}`;
function shade(mat,nrm=true){const s={uniforms:{},vertexShader:'',fragmentShader:FRAG(nrm)};mat.onBeforeCompile(s);return s;}
// 셰이더 글을 JS 로: 색은 채널 셋을 한꺼번에 도는 배열 셈
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t);};
// body = 이 점이 속한 몸의 평균 밝기(없으면 고른 몸). 표면 그림은 선형 값이라 2.2 제곱
function run(mat,c,nz=1,nrm=true,k,body=0){const cave=body?((.3*c[0]+.59*c[1]+.11*c[2])/body)**2.2:1;const s=shade(mat,nrm),f=s.fragmentShader,a=f.indexOf('#include <colorspace_fragment>')+30,text=f.slice(a,f.lastIndexOf('}')).replace(/\/\*[\s\S]*?\*\//g,'').replace(/#ifdef USE_MAP[\s\S]*?#endif/,q=>{if(!/texture2D\(map,vMapUv\)[\s\S]*texture2D\(map,vMapUv,\d/.test(q))throw new Error('둘레와 견주는 셈이 아님');return 'r4058C='+cave+';';}).replace(/if\(r4058F>0\.\)\{([\s\S]*?)\n\}/,'$1');
 const u=s.uniforms,L=u.r3580L.value,T=u.r3584T.value,one=q=>q?.value,K=k??one(u.r4058K)??0;
 // 줄마다 채널 하나씩. 세 채널을 함께 쓰는 값(dot)은 처음 색에서 미리 셈한다
 const NN=Array.isArray(nz)?nz:[0,Math.sqrt(Math.max(0,1-nz*nz)),nz];const st=[...c];const lines=text.split(';').map(q=>q.trim()).filter(Boolean);const env={};
 for(const l of lines){const js=l.replace(/\bvec3\s*\(([^)]*)\)/g,'V($1)').replace(/^(float|vec3)\s+/,'');const d=js.match(/^([\w.]+)\s*([+*]?=)\s*([\s\S]+)$/);if(!d)throw new Error('못 읽은 줄 '+l);
  const val=ch=>{const g=v=>Array.isArray(v)?v[ch]:v;const X=d[3].replace(/dot\((\w[\w.]*),V\(([^)]*)\)\)/g,(_,q,p)=>'DOT("'+q+'",['+p+'])').replace(/gl_FragColor\.rgb/g,'G("c")').replace(/r3580L\.(rgb|xyz)/g,'G("add")').replace(/r3580L\.w/g,'MUL').replace(/r3584T\.z/g,'TZ').replace(/r3584T/g,'G("t")').replace(/\br4058K\b/g,'KK').replace(/dot\(normal,V\(([^)]*)\)\)/g,(_,q)=>'NN.reduce((x,y,j)=>x+y*['+q+'][j],0)').replace(/\bnormal\.z\b/g,'NN[2]').replace(/(?<!")\b(r4058[A-Z]\w*)\b/g,'G("$1")');
   const S={c:st,add:[L.x,L.y,L.z],t:[T.x,T.y,T.z],...env},G=q=>g(S[q]),V1=(...p)=>p.length>1?p[ch]:p[0];
   return new Function('G','DOT','MUL','TZ','KK','NN','V','smoothstep','clamp','abs','max','min','mix','exp','pow','return '+X)(G,(q,p)=>{const v=q==='gl_FragColor.rgb'?st:q==='normal'?NN:S[q];return v.reduce((x,y,j)=>x+y*p[j],0);},L.w,T.z,K,NN,V1,sm,cl,Math.abs,Math.max,Math.min,(p,q,t)=>p+(q-p)*t,Math.exp,Math.pow);};
  const out=[0,1,2].map(val);if(d[1]==='gl_FragColor.rgb')for(let j=0;j<3;j++)st[j]=d[2]==='+='?st[j]+out[j]:d[2]==='*='?st[j]*out[j]:out[j];else env[d[1]]=/^vec3/.test(l)?out:out[0];}
 return st.map(v=>cl(v,0,1));}
const lum=c=>.3*c[0]+.59*c[1]+.11*c[2],HAIR=v=>[v*1.08,v,v*.84];
// 화면에 보이는 면들(카메라 쪽 반구를 고르게)
const DOME=[];for(let x=-.95;x<1;x+=.19)for(let y=-.95;y<1;y+=.19){const q=x*x+y*y;if(q<1)DOME.push([x,y,Math.sqrt(1-q)]);}
const w=make(),warn=w.frame(near1(.985)),half=w.frame(near1(.78)),none=w.frame(foe()),hitE=foe();w.hit(hitE);const white=w.frame(hitE);w.glow=.3;const boss=w.frame(foe({midboss:true}));w.glow=0;
ok(warn!==none&&white!==none&&boss!==none,'세 빛이 다 선다');
// ① 옛 셈은 그대로 있고(끄면 같은 그림), 부피를 남기는 셈이 더해졌다
{const f=shade(warn).fragmentShader;ok(/\*r3584T\*r3580L\.w\+r3580L\.rgb/.test(f),'옛 셈');ok(shade(warn).uniforms.r4058K,'부피 남기기 세기 자리');for(const v of [.05,.2,.5,.8]){const c=HAIR(v),o=run(warn,c,.6,true,0),L=shade(warn).uniforms.r3580L.value,T=shade(warn).uniforms.r3584T.value,q=c.map((x,j)=>cl(x*[T.x,T.y,T.z][j]*L.w+[L.x,L.y,L.z][j],0,1));ok(o.every((x,j)=>Math.abs(x-q[j])<1e-9),'끄면 예전 그대로 '+v);}}
// ② 결: 골과 마루의 차이가 살아난다
const gap=(m,a,b,nz,k)=>lum(run(m,HAIR(b),nz,true,k,(a+b)/2))-lum(run(m,HAIR(a),nz,true,k,(a+b)/2)),part=(m,a,b,nz,k)=>gap(m,a,b,nz,k)/lum(run(m,HAIR(b),nz,true,k,(a+b)/2));
ok(part(warn,.08,.3,.9)>=part(warn,.08,.3,.9,0)*1.3,'털: 골과 마루의 대비 1.3배 '+part(warn,.08,.3,.9,0).toFixed(3)+' → '+part(warn,.08,.3,.9).toFixed(3));
ok(part(warn,.2,.45,.9)>=part(warn,.2,.45,.9,0)*1.1,'중간 밝기의 결 '+part(warn,.2,.45,.9,0).toFixed(3)+' → '+part(warn,.2,.45,.9).toFixed(3));
ok(gap(warn,.7,.88,.9)>=.03,'흰 깃털의 결이 하얗게 넘치지 않음 '+gap(warn,.7,.88,.9,0).toFixed(3)+' → '+gap(warn,.7,.88,.9).toFixed(3));
// ③ 부피: 어두운 몸은 가장자리가 먼저 빛나 윤곽으로 알린다
ok(lum(run(warn,HAIR(.1),.15))-lum(run(warn,HAIR(.1),1))>=.06,'어두운 몸의 가장자리 '+(lum(run(warn,HAIR(.1),.15))-lum(run(warn,HAIR(.1),1))).toFixed(3));
// ③-2 방향: 위를 보는 면과 아래를 보는 면이 갈려 덩어리가 읽힌다(작은 화면에서도 보일 만큼). 보이는 면 전체의 밝기 퍼짐이 1.35배
for(const v of [.1,.25,.45]){const up=lum(run(warn,HAIR(v),[-.3,.75,.59])),dn=lum(run(warn,HAIR(v),[.3,-.75,.59]));ok(up>=dn*1.35,'윗면과 아랫면 '+v+' '+up.toFixed(3)+' / '+dn.toFixed(3));}
{const cv=k=>{const q=[];for(const z of DOME)for(const v of [.1,.18,.26,.34,.42])q.push(lum(run(warn,HAIR(v),z,true,k,.26)));const m=q.reduce((a,b)=>a+b)/q.length;return Math.sqrt(q.reduce((a,b)=>a+(b-m)**2,0)/q.length)/m;};ok(cv()>=cv(0)*1.35,'밝기 퍼짐 '+cv(0).toFixed(3)+' → '+cv().toFixed(3));}
// ④ 알림은 그대로 읽힌다: 온몸 평균 밝기, 호박색, 어두운 몸
{const Z=DOME,mean=(vs,k)=>{let s=0;const B=vs.reduce((a,b)=>a+b)/vs.length;for(const v of vs)for(const z of Z)s+=lum(run(warn,HAIR(v),z,true,k,B));return s/vs.length/Z.length;};for(const [nm,vs] of [['털',[.06,.12,.2,.3,.42]],['검은 갑옷',[.04,.08,.12,.18]],['돌',[.3,.4,.5,.6]]]){const a=mean(vs,0),b=mean(vs);ok(b>=a*.9&&b<=a*1.1,nm+': 온몸 평균 밝기 ±10% '+a.toFixed(3)+' → '+b.toFixed(3));}
 const m0=[.04,.08,.12,.18].reduce((s,v)=>s+lum(HAIR(v)),0)/4;ok(mean([.04,.08,.12,.18])>=m0*2,'어두운 몸은 여전히 두 배 넘게');for(const v of [.12,.3,.5,.8]){const c=run(warn,HAIR(v),.8);ok(c[0]-c[2]>=.12,'호박색 '+v+' '+c.map(x=>x.toFixed(2)));}}
// ⑤ 경계: 밝기 차례가 뒤집히지 않음, 범위 안, 세기에 따라 이어짐
for(const m of [warn,half])for(const z of [0,.3,1,-1]){let p=-1;for(let v=0;v<=.92;v+=.02){const c=run(m,HAIR(v),z,true,undefined,.3),y=lum(c);ok(c.every(x=>Number.isFinite(x)&&x>=0&&x<=1),'범위');ok(y>=p-1e-9,'밝은 곳은 늘 더 밝음 '+v.toFixed(2)+' '+z);p=y;}}
ok(run(warn,[0,0,0],1)[0]>.03&&run(warn,[1,1,1],0).every(x=>x<=1),'까만 곳·하얀 곳');{const a=lum(run(half,HAIR(.3),.8)),b=lum(run(warn,HAIR(.3),.8)),c=lum(HAIR(.3));ok(c<a&&a<b,'차츰 밝아짐');}
// ⑥ 회귀: 보통 때·맞은 흰빛·우두머리 불씨빛은 그대로
for(const [nm,m] of [['보통 때',none],['맞은 흰빛',white],['불씨빛',boss]])for(const v of [.05,.3,.8])for(const z of [.1,.9]){const a=run(m,HAIR(v),z),b=run(m,HAIR(v),z,true,0);ok(a.every((x,j)=>Math.abs(x-b[j])<1e-6),nm+' 그대로 '+v);}
// 보통 때는 표면 그림을 더 읽지 않는다(값이 0 이면 건너뜀)
ok(/if\(r4058F>0\.\)\{[\s\S]*texture2D/.test(shade(none).fragmentShader),'알림이 없으면 건너뜀');
// ⑦ 법선이 없는 재질(그림판)도 셰이더가 선다. 짝과 원래 재질의 글이 같아 처음 때릴 때 다시 굽지 않는다
{const f=shade(warn,false).fragmentShader;ok(!/\bnormal\b/.test(f),'법선이 없으면 안 부름');ok(run(warn,HAIR(.3),1,false).every(Number.isFinite),'법선 없이도 셈이 섬');eq(shade(warn).fragmentShader,shade(w.m).fragmentShader,'셰이더 글이 같음');}
// ⑧ 끄기
{const q=make({'storyworld.r4058.form':'off'}),m=q.frame(near1(.985));eq(shade(m).uniforms.r4058K?.value,0,'저장된 끔');q.api.form?.(true);eq(shade(m).uniforms.r4058K?.value,1,'다시 켬');eq(q.ls['storyworld.r4058.form'],'on','기억');eq(w.api.inspect().stats.errors,0,'오류 없음 '+w.api.inspect().lastError);}
if(fail){console.log('R4058 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R4058 cpu-check PASS '+n);
