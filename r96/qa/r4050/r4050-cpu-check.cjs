// R4050 입체 영웅·몹이 방의 빛을 받는지 CPU 검사(사용자 2026-12-31 "모델링이나 연출부분이 고퀄 aaa급게임이랑 조금 차이가 나는거 같아서", "응 그방향으로 하고").
//  실제 파일을 vm 에서 돌리고, 실제 영웅·몹 셰이더 글에 끼워 본다. 화면 값은 play-check.mjs(헤드리스), 실기기 GPU 는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(a===b,m+' '+String(a).slice(0,80)+' / '+String(b).slice(0,80));
const FILE='client-source/actor-light-r4050.js';if(!fs.existsSync(path.join(R,FILE))){console.log('R4050 cpu-check FAIL 파일 없음 '+FILE);process.exit(1);}
const src=rd(FILE),count=(s,q)=>s.split(q).length-1;
class V{constructor(...a){this.v=a;}set(...a){this.v=a;return this;}}
class Mat{constructor(o={}){this.userData={};this.version=0;this.colorWrite=true;this.isMeshStandardMaterial=true;Object.assign(this,o);}set needsUpdate(v){if(v)this.version++;}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString();}
 clone(){const c=new Mat();c.userData={...this.userData};return c;}}
const OWN={r451On:{value:1},r451Map:{value:null},r451Box:{value:0},r451Amb:{value:0},r451Stage:{value:null},r451StageBox:{value:0},r451StageK:{value:0},r451StageDim:{value:0},r451Hero:{value:0},r451HeroC:{value:0}};
const body=s=>{const a=s.indexOf('=`')+2;return s.slice(a,s.indexOf('`;',a));};
const hw=rd('client-source/hwando-body-r1583.js'),hl=rd('client-source/hero-look-r1600.js');
const SHADERS={// 실제 파일에서 떠 온 셰이더 글
 hwando:[body(hw.slice(hw.indexOf('const VERT=`'))),body(hw.slice(hw.indexOf('const FRAG=`')))],
 hero:[body(hl.slice(hl.indexOf('const VS=`'))),body(hl.slice(hl.indexOf('const FS=`')))],
 mob:['varying vec3 vViewPosition;\nvoid main() {\n#include <begin_vertex>\n#include <project_vertex>\n}','void main() {\n#include <normal_fragment_begin>\n#include <opaque_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb*=1.2;\n#include <premultiplied_alpha_fragment>\n}']};
const MAT={hwando:()=>new Mat({userData:{r1583:true}}),hero:()=>new Mat({userData:{r1600:true}}),mob:()=>new Mat({customProgramCacheKey:()=>'|r1410-hanji-tone-v1'})};
function make({ls={},r451=true,bad=false}={}){const win={};win.window=win;const scene={children:[]},renders=[],gl={render(s,c){renders.push([s,c]);return 7;}},T={Vector4:V,Vector3:V,Vector2:V};
 win.__STORYWORLD_PHASE1__={controller:{state:{three:{T,scene,camera:{},renderer:gl}}}};
 if(r451)win.__STORYWORLD_LOCAL_LIGHT_R451__={owns:()=>true,pure:{LMAX:2,patchMaterial(m){if(bad)throw Error('x');m.onBeforeCompile=s=>Object.assign(s.uniforms,OWN);}}};
 let rolls=0;const M=Object.create(Math);Object.getOwnPropertyNames(Math).forEach(k=>M[k]=Math[k]);M.random=()=>{rolls++;return .5;};
 const timers=[];const sb={window:win,Math:M,console,localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=String(v);}},setInterval:f=>{timers.push(f);return 1;},clearInterval(){},performance:{now:()=>0}};vm.createContext(sb);vm.runInContext(src,sb);
 const tick=()=>{timers.forEach(f=>f());gl.render(scene,{});};return{win,scene,gl,renders,ls,tick,rolls:()=>rolls,api:win.__STORYWORLD_ACTOR_LIGHT_R4050__,sb};}
const group=(name,...ms)=>{const g={name,visible:true,children:[],userData:{},traverse(f){f(g);g.children.forEach(f);}};g.children=ms.map(m=>({isMesh:true,visible:true,name:'m',material:m,userData:{}}));return g;};
const compile=(m,k)=>{const s={uniforms:{},vertexShader:SHADERS[k][0],fragmentShader:SHADERS[k][1]};m.onBeforeCompile(s);return s;};

// ① 셋 다: 빛 자리를 심고, 원래 셰이더 글은 그대로 남고, 한 번만 붙는다
for(const k of ['hwando','hero','mob']){const w=make(),m=MAT[k]();const key0=m.customProgramCacheKey();w.scene.children.push(group(k==='mob'?'r1410-mob3d:e1':'r1305-x',m));w.tick();const s=compile(m,k);
 ok(s.fragmentShader.includes('r4050Lit('),k+' 빛 계산이 들어감');ok(s.vertexShader.includes('r4050P='),k+' 세계 자리 넘김');eq(s.uniforms.r451Stage,OWN.r451Stage,k+' 무대 빛 그림을 함께 씀(복사 아님)');eq(s.uniforms.r451On,OWN.r451On,k+' 방이 빛을 안 맡으면 함께 꺼짐');
 const calls=count(s.fragmentShader,'r4050Lit(')-1;eq(calls,1,k+' 부르는 곳 하나');ok(m.customProgramCacheKey()!==key0&&count(m.customProgramCacheKey(),'|r4050')===1,k+' 셰이더 이름');
 const v=m.version;w.tick();w.tick();eq(m.version,v,k+' 다시 붙이지 않음(매 장면 새로 굽지 않게)');eq(count(compile(m,k).fragmentShader,'vec3 r4050Lit('),1,k+' 두 번 구워도 하나');
 const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;w.scene.children.push(group(k==='mob'?'r1410-mob3d:e2':'r1305-y',c));w.tick();eq(count(compile(c,k).fragmentShader,'vec3 r4050Lit('),1,k+' 복사본(흐려지는 몸)에도 한 번만');eq(count(c.customProgramCacheKey(),'|r4050'),1,k+' 복사본 이름도 하나');}
// ② 건드리지 않는 것: 먹선 껍질, 깊이만 그리는 막, 꾸밈 판, 다른 묶음
{const w=make(),ink=new Mat({userData:{r1583:true,r1305Ink:true}}),veil=new Mat({userData:{r1600:true,r1305Ink:true},colorWrite:false}),other=new Mat(),far=MAT.mob();const h=[ink,veil,other,far].map(m=>m.onBeforeCompile);w.scene.children.push(group('r1305-x',ink,veil,other),group('terrain',other));w.tick();[ink,veil,other,far].forEach((m,i)=>eq(m.onBeforeCompile,h[i],'그대로 두는 재질 '+i));}
// ③ 나중에 붙는 칼·새 몹도 받는다
{const w=make(),a=MAT.hwando(),g=group('r1305-x',a);w.scene.children.push(g);w.tick();const b=MAT.hwando();g.children.push({isMesh:true,visible:true,name:'sword',material:b,userData:{}});w.tick();ok(compile(b,'hwando').fragmentShader.includes('r4050Lit('),'나중에 붙은 칼');}
// ④ 끔, R451 이 없거나 잘못될 때: 재질·화면 그대로, 오류로 멈추지 않음
for(const [nm,o] of [['끔',{ls:{'storyworld.r4050.actorLight':'off'}}],['R451 없음',{r451:false}],['R451 고장',{bad:true}]]){const w=make(o),m=MAT.hwando(),h=m.onBeforeCompile;w.scene.children.push(group('r1305-x',m));w.tick();const s=compile(m,'hwando');eq(s.fragmentShader,SHADERS.hwando[1],nm+' 이면 셰이더 글 그대로');ok(w.renders.length>0,nm+' 이어도 그림은 나감');}
{const w=make(),m=MAT.hwando();w.scene.children.push(group('r1305-x',m));w.tick();const s=compile(m,'hwando');w.api.set(false);eq(s.uniforms.r4050K.value.v[0],0,'켠 뒤 끄면 세기 0');eq(w.ls['storyworld.r4050.actorLight'],'off','끔이 저장됨');w.api.set(true);ok(s.uniforms.r4050K.value.v[0]>0,'다시 켬');}
// ⑤ 영웅이 어두운 방에서 묻히지 않게 밝기 폭을 묶는다. 게임 난수를 쓰지 않는다
{const w=make();const Q=w.api.pure.RULE;ok(Q.dark>=.80&&Q.dark<1,'가장 어두워도 원래의 .80 위 '+Q.dark);ok(Q.bright>1&&Q.bright<=1.2,'가장 밝아도 1.2 배 '+Q.bright);ok(Q.high<=1.4&&Q.low>=.45,'명암을 다 곱해도 하얗게 뜨거나 새까매지지 않음 '+Q.low+'~'+Q.high);ok(/clamp\(g,0\.\d+,1\.\d+\)/.test(compile((()=>{const m=MAT.mob();w.scene.children.push(group('r1410-mob3d:z',m));w.tick();return m;})(),'mob').fragmentShader),'그 폭으로 실제로 묶음');ok(Q.hue>.3&&Q.hue<=.8,'물드는 정도 '+Q.hue);w.tick();eq(w.rolls(),0,'Math.random 안 씀');ok(!/\bplayer\.\w+\s*=[^=]|\.hp\s*[-+]?=[^=]/.test(src),'영웅·체력에 적지 않음');eq(w.api.inspect().stats.errors,0,'오류 0');}
// 스스로 빛나는 곳(눈·균열·유리 구슬)이 따로 있는 몹은 그곳을 가라앉히지 않는다. 원화를 스스로 비추기만 하는 몹(빛 그림 = 몸 그림)은 보통 몸이다
{const go=(o)=>{const w=make(),m=Object.assign(MAT.mob(),o);w.scene.children.push(group('r1410-mob3d:e1',m));w.tick();return [compile(m,'mob').fragmentShader,m.customProgramCacheKey()];};const map={},em={};
 const [a,ka]=go({map,emissiveMap:em}),[b,kb]=go({map,emissiveMap:map}),[c]=go({map}),keep=/totalEmissiveRadiance/;ok(keep.test(a),'빛나는 곳 지키기');ok(!keep.test(b)&&!keep.test(c),'보통 몸에는 없음');ok(ka!==kb,'셰이더 이름이 서로 다름');}
// ⑥ 두 번 실어도 하나, 렌더 돌려주는 값
{const w=make();const a=w.api;vm.runInContext(src,w.sb);eq(w.win.__STORYWORLD_ACTOR_LIGHT_R4050__,a,'한 번만');w.tick();eq(w.gl.render(w.scene,{}),7,'render 값');}
// ⑦ 셰이더 문맥이 바뀌어 끼울 자리가 없으면 원래 글로 둔다(검은 화면 방지)
{const w=make(),m=MAT.hwando();w.scene.children.push(group('r1305-x',m));w.tick();const s={uniforms:{},vertexShader:'void main(){}',fragmentShader:'void main(){}'};m.onBeforeCompile(s);eq(s.fragmentShader,'void main(){}','끼울 자리가 없으면 그대로');eq(s.vertexShader,'void main(){}','꼭짓점 글도 그대로');}
// ⑧ 연결: 사본·태그 순서·CI·공개 검사 목록
// 어두운 몸(까만 거미)은 그늘에서 더 까매지지 않는다: 전투 시야에서는 윤곽이 먼저다(사용자 2026-12-31 "응 그방향으로 하고")
{const w=make(),P=w.api.pure,Q=P.RULE,low=P.low;ok(typeof low==='function','몸 밝기마다 다른 바닥');if(low){for(const [l,lo,hi] of [[0,.88,1],[.03,.88,1],[.08,.82,1],[.5,Q.low,Q.low],[1,Q.low,Q.low]]){const v=low(l);ok(v>=lo-1e-9&&v<=hi+1e-9,'밝기 '+l+' 의 바닥 '+v);}
  let last=9;for(let l=0;l<=1.0001;l+=.01){const v=low(l);ok(v<=last+1e-9&&v>=Q.low-1e-9&&v<=1,'밝을수록 그늘이 깊어짐 '+l.toFixed(2));last=v;}for(const bad of [NaN,-1,9])ok(low(bad)>=Q.low&&low(bad)<=1,'이상한 값 '+bad);}
 const m=MAT.mob();w.scene.children.push(group('r1410-mob3d:x',m));w.tick();const g=compile(m,'mob');ok(/smoothstep\([\d.]+,[\d.]+,dot\(c,Y\)\)/.test(g.fragmentShader),'셰이더가 몸 밝기를 봄');
 // 값싼 빛 읽기: 점마다 한 번(보는 쪽), 가운데 빛은 꼭짓점에서
 const F=g.fragmentShader,at=F.slice(F.indexOf('vec3 r4050Lit(')),reads=count(at.slice(0,at.indexOf('return c;}')),'r4050At(');eq(reads,1,'점마다 빛 그림 읽기 한 번');ok(/r4050C=[^;]*r4050At\(r4050P\.xz\)/.test(g.vertexShader),'가운데 빛은 꼭짓점에서 읽음');ok(g.fragmentShader.includes('varying vec3 r4050P,r4050C;')&&g.vertexShader.includes('varying vec3 r4050P,r4050C;'),'두 셰이더가 같은 값을 넘김');}
// 몸의 방향을 꼭짓점이 아는 셰이더(실제 영웅·몹 모두)에서는 점마다 빛 그림을 읽지 않는다: 몹이 많은 방에서도 느려지지 않게
{const STD=['varying vec3 vViewPosition;\nvoid main() {\n#include <beginnormal_vertex>\n#include <defaultnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n}',SHADERS.mob[1]];
 for(const [k,vs,fs2] of [['mob',...STD],['hwando',...SHADERS.hwando],['hero',...SHADERS.hero]]){const w=make(),m=MAT[k]();w.scene.children.push(group(k==='mob'?'r1410-mob3d:q':'r1305-q',m));w.tick();const s={uniforms:{},vertexShader:vs,fragmentShader:fs2};m.onBeforeCompile(s);
  const F=s.fragmentShader,b=F.slice(F.indexOf('vec3 r4050Lit(')),lit=b.slice(0,b.indexOf('return c;}'));eq(count(lit,'r4050At('),0,k+' 점마다 빛 그림을 안 읽음');ok(/r4050A=[^;]*r4050At\(/.test(s.vertexShader),k+' 보는 쪽 빛은 꼭짓점에서');ok(s.vertexShader.indexOf('#include <defaultnormal_vertex>')<s.vertexShader.indexOf('r4050A=r451On'),k+' 방향을 구한 뒤에 읽음');ok(/gl_FrontFacing/.test(lit),k+' 뒤집힌 면은 반대쪽 빛');eq(count(s.vertexShader,'varying vec3 r4050P,r4050C'),1,k+' 넘기는 값은 한 번만 적음');}}
// 영웅은 어느 방에서도 먼저 읽혀야 한다(거미굴에서 몸이 14~28% 어두워져 바닥과 가까워졌던 일)
{const w=make(),P=w.api.pure,Q=P.RULE,low=P.low;for(const l of [0,.08,.3,.6,1])ok(low(l,true)>=.88&&low(l,true)<=1,'영웅의 바닥 '+l+' '+low(l,true));ok(low(.6)===Q.low&&low(.6,false)===Q.low,'몹의 바닥은 그대로');ok(Q.high>low(1,true)*1.3,'영웅도 볕과 그늘의 차이가 남음');
 for(const k of ['hwando','hero']){const m=MAT[k]();w.scene.children.push(group('r1305-h'+k,m));w.tick();const F=compile(m,k).fragmentShader;ok(F.includes('max('+Q.hero.toFixed(3)+'*(1.-self),'),k+' 셰이더도 같은 바닥');ok(/r4050Lit\(c,n,0\.\)/.test(F),k+' 는 영웅으로 부름');}}
{const F='actor-light-r4050.js',h=rd('runtime-text/index.html'),ROOT=path.join(R,'..'),tag=f=>h.indexOf('<script src="./'+f+'"></script>');ok(fs.existsSync(path.join(R,'runtime-text',F))&&rd('runtime-text/'+F)===src,'원본 = 사본');ok(tag(F)>0&&tag(F)>tag('mob-ink-half-r3585.js')&&tag(F)>tag('mob-3d-hf-r1410.js'),'태그 순서');ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r4050/r4050-cpu-check.cjs'),'CI 줄');ok(fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8').includes(F),'공개 검사 목록');}
console.log(`R4050 cpu-check ${fail?'FAIL':'OK'} ${n-fail}/${n}`);process.exit(fail?1:0);
