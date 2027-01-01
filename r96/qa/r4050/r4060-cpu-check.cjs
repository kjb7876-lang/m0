// R4060 밝은 몸의 맞은 흰빛: 털·뼈가 밝은 몹을 때리면 흰빛이 넘쳐 몸이 하얀 한 덩어리가 되고 앞에 선 영웅까지 묻히던 것(영웅 둘레 밝은 10% 경계 173~180, 200 넘는 넓이 5~6%).
//  셰이더 글을 그대로 뽑아 채널마다 돌린다. 화면 값은 헤드리스 촬영으로 따로 재고, 실기기 GPU·자연 플레이는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},done=()=>{if(fail){console.log('R4060 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R4060 cpu-check OK '+n);process.exit(0);};
class V{constructor(x=0,y=0,z=0,w=0){Object.assign(this,{x,y,z,w});}}
class Mat{constructor(){this.userData={};this.opacity=1;this.version=0;}set needsUpdate(v){this.version++;}onBeforeCompile(){}customProgramCacheKey(){return 'm';}clone(){const c=new Mat();c.userData={...this.userData};return c;}addEventListener(){}}
/* 두 파일을 함께 싣는다. strike=false 면 몸빛만(타격 빛 파일이 없을 때) */
function make(ls={},strike=true){const w={};w.window=w;const scene={},shots=[],m=new Mat(),mesh={isMesh:true,visible:true,material:m,userData:{}},gl={render(){shots.push(mesh.material);}},three={T:{Vector3:V,Vector4:V},scene,renderer:gl},hits=new Map();let glow=0;
 w.__STORYWORLD_PHASE1__={controller:{state:{three}}};w.__STORYWORLD_WALK_PACE_R2380__={flinch(){}};w.__STORYWORLD_BOSS_LIFE_R1484__={apply(){}};w.__STORYWORLD_FEEL_R1421__={flash:()=>1};w.__STORYWORLD_CLUTCH_R1564B__={glow:()=>glow};
 const hi=rd('client-source/hit-impact-r1553.js'),whiteAt=(a,b)=>a>=0&&a<(b?.05:.08)?.42*(1-.5*a/(b?.05:.08)):0,flashMix=new Function('return '+hi.match(/const flashMix=(\(v,big=false\)=>\[[^\]]*\])/)[1])();
 w.__STORYWORLD_HIT_IMPACT_R1553__={state:e=>hits.get(e)||null,inspect:()=>({prefs:{white:true}}),pure:{whiteAt,flashMix}};
 const sb={window:w,console,time:1,player:{x:0,y:0},room:{},setInterval(){},addEventListener(){},localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=v;}}};vm.createContext(sb);if(strike)vm.runInContext(rd('client-source/strike-light-r4052.js'),sb);vm.runInContext(rd('client-source/mob-light-r3580.js'),sb);
 const i={g:{parent:scene},meshes:[mesh],actions:{}};let t=1;return{w,ls,m,L:w.__STORYWORLD_MOB_LIGHT_R3580__,S:w.__STORYWORLD_STRIKE_LIGHT_R4052__,set glow(v){glow=v;},hit:e=>{e.flash=.1;hits.set(e,{at:t,white:true});return e;},frame(e){t+=.001;sb.time=t;w.__STORYWORLD_WALK_PACE_R2380__.flinch(i,'idle',t);w.__STORYWORLD_BOSS_LIFE_R1484__.apply(i,e,false,t);gl.render(scene,{});return shots.at(-1);}};}
const foe=(o={})=>({id:'a',x:1,y:0,hp:9,flash:0,...o}),FRAG='void main() {\n#include <normal_fragment_begin>\ngl_FragColor=vec4(1.);\n#include <colorspace_fragment>\n}';
const shade=mat=>{const s={uniforms:{},vertexShader:'',fragmentShader:FRAG};mat.onBeforeCompile(s);return s;},cl=(v,a,b)=>Math.min(b,Math.max(a,v)),Y=c=>.3*c[0]+.59*c[1]+.11*c[2];
const g=make(),none=g.frame(foe()),white=g.frame(g.hit(foe())),big=g.frame(g.hit(foe({midboss:true}))),warn=g.frame(foe({attack:{elapsed:.985,castWindup150:1}}));g.glow=.3;const ember=g.frame(foe({midboss:true}));g.glow=0;
ok(new Set([none,white,big,warn,ember]).size===5,'다섯 몸빛이 따로 선다');
const f=shade(white).fragmentShader,i=f.indexOf('vec3 r4060Room(');ok(i>0,'흰빛의 자리를 남기는 셈을 찾음');if(i<0)done();
const head=f.slice(i,f.indexOf('{',i));ok(/vec3 b,vec3 c,float w,float q,float m/.test(head),'받는 값 '+head);
const js=f.slice(f.indexOf('{',i)+1,f.indexOf('}',i)).replace(/\/\*[\s\S]*?\*\//g,'').replace(/dot\(c,vec3\([^)]*\)\)/g,'YC').replace(/dot\(b,vec3\([^)]*\)\)/g,'YB').replace(/\bfloat /g,'let ');ok(!/vec3|texture/.test(js),'채널마다 도는 셈 '+js.slice(0,160));
const fn=new Function('b','c','w','q','m','YC','YB','mix','max','min','exp',js),room=(b,c,w,q=1,m=1.42)=>c.map((v,k)=>fn(b[k],v,w,q,m,Y(c),Y(b),(p,q,t)=>p+(q-p)*t,Math.max,Math.min,Math.exp));
/* 화면에 나가는 값: 옛 셈 → 자리 남기기 → 0~1. body = 둘레의 밝기(없으면 고른 몸). 표면 그림의 둘레 견줌은 셰이더 글에서 지수를 읽어 그대로 셈한다 */
const pq=f.match(/r4060Q=pow\(clamp\(([\s\S]*?)\/max\(\.01,([\s\S]*?)\),([\d.]+),([\d.]+)\),-([\d.]+)\);/);ok(!!pq&&/texture2D\(map,vMapUv\)/.test(pq[1])&&/texture2D\(map,vMapUv,\d/.test(pq[2]),'둘레와 견주는 셈');
const near=(v,body)=>Math.pow(cl((v/body)**2.2,+(pq?.[3]??1),+(pq?.[4]??1)),-(+(pq?.[5]??0)));
function out(mat,b,w,body){const u=shade(mat).uniforms,L=u.r3580L.value,T=u.r3584T.value,k=w??u.r4060W.value,c=[b[0]*T.x*L.w+L.x,b[1]*T.y*L.w+L.y,b[2]*T.z*L.w+L.z];return room(b,c,k,body?near(Y(b),body):1,L.w).map(v=>cl(v,0,1));}
const FUR=v=>[v*1.05,v,v*.86];
// ① 넘치지 않음: 밝은 털·뼈가 맞아도 화면 밝기 200(.785)을 넘기지 않는다. 원래 그보다 밝던 점은 원래 밝기까지만
for(const m of [white,big])for(let v=.3;v<=1;v+=.05){const b=FUR(v).map(x=>Math.min(1,x)),y=Y(out(m,b)),o=Y(out(m,b,0));ok(y<=Math.max(.785,Y(b)+1e-6),'밝은 몸 '+v.toFixed(2)+' '+o.toFixed(3)+' → '+y.toFixed(3));ok(y>=Y(b)-1e-9,'맞아서 어두워지지는 않음 '+v.toFixed(2));}
// ② 결: 밝은 털의 골과 마루가 옛 셈보다 또렷이 갈린다
{const d=w=>Y(out(white,FUR(.72),w))-Y(out(white,FUR(.5),w));ok(d(0)<=.17,'옛 셈에서는 뭉개짐 '+d(0).toFixed(3));const s=(w)=>{let q=0;for(const v of [.62,.7,.78,.86])q=Math.max(q,Y(out(white,FUR(v),w))-Y(out(white,FUR(v-.12),w)));return q;};ok(s()>0,'밝은 결이 남음');let p=-1,flat=0;for(let v=0;v<=.95;v+=.01){const y=Y(out(white,FUR(v)));ok(y>=p-1e-9,'밝은 곳은 늘 더 밝음 '+v.toFixed(2));if(y-p<1e-5)flat++;p=y;}ok(flat===0,'한 값으로 눌어붙은 곳이 없음 '+flat);let old=0;p=-1;for(let v=0;v<=.95;v+=.01){const y=Y(out(white,FUR(v),0));if(y-p<1e-5)old++;p=y;}ok(old>10,'옛 셈은 눌어붙었음 '+old);}
// ②-2 털의 결: 골과 마루의 비가 옛 셈보다 살아나, 빛이 없을 때의 일곱 할 넘게 남는다. 온몸의 밝기는 그대로.
//   밝은 털은 화면 200 안에 다 담아야 해 밝기와 결을 함께 옛 셈만큼 둘 수 없다(셈으로 확인) → 결은 옛 셈의 .95배, 밝기는 여덟 할을 바닥으로 둔다
for(const [nm,B,kOld,kRaw,kSum] of [['어두운 털',.18,1.12,.72,.88],['보통 털',.33,1.12,.72,.88],['밝은 털',.45,.95,.65,.8]]){const vs=[.55,.75,1,1.25,1.5].map(q=>q*B),cv=q=>{const m=q.reduce((a,b)=>a+b)/q.length;return Math.sqrt(q.reduce((a,b)=>a+(b-m)**2,0)/q.length)/m;},m=q=>q.reduce((a,b)=>a+b)/q.length,raw=vs.map(v=>Y(FUR(v))),old=vs.map(v=>Y(out(white,FUR(v),0))),now=vs.map(v=>Y(out(white,FUR(v),1,B)));
 ok(cv(now)>=cv(old)*kOld,nm+': 옛 셈보다 결이 또렷 '+cv(old).toFixed(3)+' → '+cv(now).toFixed(3));ok(cv(now)>=cv(raw)*kRaw,nm+': 맞기 전의 결이 남음 '+cv(raw).toFixed(3));ok(m(now)>=m(old)*kSum&&m(now)<=m(old)*1.05,nm+': 번쩍임은 그대로 읽힘 '+m(old).toFixed(3)+' → '+m(now).toFixed(3));ok(now.every((y,k)=>y>=raw[k]-1e-9&&y<=.79),nm+': 어두워지거나 넘치지 않음');for(let k=1;k<now.length;k++)ok(now[k]>now[k-1],nm+': 차례 '+k);}
// ③ 타격은 그대로 읽힌다: 어둡고 보통인 몸의 흰빛은 거의 그대로, 밝은 몸도 눈에 띄게 밝아진다
for(const v of [.05,.12,.2,.28]){const b=FUR(v),a=Y(out(white,b,0)),y=Y(out(white,b));ok(Math.abs(a-y)<=.012,'어두운 몸은 그대로 '+v+' '+a.toFixed(3)+' → '+y.toFixed(3));}
for(const [v,k] of [[.4,.8],[.5,.6]]){const b=FUR(v),a=Y(out(white,b,0))-Y(b),y=Y(out(white,b))-Y(b);ok(y>=a*k&&y>=.12,'보통 밝기의 몸 '+v+' 더해진 빛 '+a.toFixed(3)+' → '+y.toFixed(3));}
// ④ 빛깔: 눌러도 제 빛깔 비율 그대로
{const b=[.7,.6,.42],o=out(white,b,0),r=out(white,b),L=shade(white).uniforms.r3580L.value,c=[b[0]*L.w+L.x,b[1]*L.w+L.y,b[2]*L.w+L.z];ok(Math.abs(r[0]/r[2]-c[0]/c[2])<1e-6&&r[0]/r[2]>o[0]/o[2],'빛깔 비율 '+(r[0]/r[2]).toFixed(3));}
// ⑤ 회귀: 보통 때·때리기 직전 금빛·우두머리 불씨빛은 손대지 않는다
for(const [nm,m] of [['보통 때',none],['직전 금빛',warn],['불씨빛',ember]]){ok(shade(m).uniforms.r4060W.value===0,nm+' 은 그대로');for(const v of [.1,.5,.9]){const b=FUR(v),c=b.map(x=>x*1.3+.1);ok(room(b,c,0).every((x,k)=>Math.abs(x-c[k])<1e-9),nm+' 값 '+v);}}
ok(shade(white).uniforms.r4060W.value===1&&shade(big).uniforms.r4060W.value===1,'맞은 흰빛만 듣는다');
ok(room([0,0,0],[0,0,0],1).every(v=>v===0)&&room([1,1,1],[1.57,1.57,1.57],1).every(v=>Number.isFinite(v)&&v>=1-1e-9),'까만 곳·하얀 곳');
// ⑥ 셰이더 자리: 흰빛 앞의 몸 빛깔을 먼저 적어 두고 맨 뒤에 누른다. 글은 모든 짝이 같다(처음 때릴 때 다시 굽지 않게)
{const a=f.indexOf('vec3 r4060B=gl_FragColor.rgb;'),b=f.indexOf('gl_FragColor.rgb*r3584T*r3580L.w+r3580L.rgb'),c=f.indexOf('gl_FragColor.rgb=r4060Room(r4060B,gl_FragColor.rgb,r4060W,r4060Q,r3580L.w);');ok(a>0&&a<b&&b<c,'차례');ok(f===shade(none).fragmentShader&&f===shade(warn).fragmentShader&&f===shade(g.m).fragmentShader,'셰이더 글이 같음');ok(/uniform float r4060W;/.test(f),'값 자리');ok(/float r4060Q=1\.;\s*#ifdef USE_MAP\s*if\(r4060W>0\.\)r4060Q=/.test(f),'흰빛이 없으면 그림을 더 읽지 않음');}
// ⑦ 끄기·없을 때
{const q=make({'storyworld.r4060.flash':'off'}),m=q.frame(q.hit(foe()));ok(shade(m).uniforms.r4060W.value===0,'저장된 끔');q.S.room.set(true);ok(shade(m).uniforms.r4060W.value===1,'다시 켜면 바로');ok(q.ls['storyworld.r4060.flash']==='on','기억');q.S.room.set(false);ok(shade(m).uniforms.r4060W.value===0&&shade(q.m).uniforms.r4060W.value===0,'다시 끔');
 const z=make({},false),k=z.frame(z.hit(foe()));ok(!/r4060/.test(shade(k).fragmentShader)&&!('r4060W' in shade(k).uniforms),'타격 빛 파일이 없으면 옛 그림');for(const x of [g,q,z])ok(x.L.inspect().stats.errors===0,'오류 없음 '+x.L.inspect().lastError);}
done();
