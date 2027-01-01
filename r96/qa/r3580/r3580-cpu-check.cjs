// R3580 입체 몹 몸빛(맞은 흰빛·때리기 직전 밝아짐) CPU 검사. 실제 파일을 vm 에서 돌린다. 화면은 따로(헤드리스), GPU 실기기는 미검증.
//  (사용자 2026-12-28 "응너가 추천한방향대로 수요일오전에 작업해줘": 난전에서 적과 공격 예고가 잘 보이게)
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(a===b,m+' '+a+'/'+b),near=(a,b,e,m)=>ok(Math.abs(a-b)<=e,m+' '+a+'/'+b);
const FILE='client-source/mob-light-r3580.js',ASH='client-source/mob-ash-death-r2781.js';if(!fs.existsSync(path.join(R,FILE))){console.log('R3580 cpu-check FAIL 파일 없음 '+FILE);process.exit(1);}
class V3{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}set(x,y,z){Object.assign(this,{x,y,z});return this;}applyMatrix4(){return this;}}
class V4{constructor(x=0,y=0,z=0,w=0){this.set(x,y,z,w);}set(x,y,z,w){Object.assign(this,{x,y,z,w});return this;}}
const Any=class{constructor(){this.attributes={};this.layers={};}setAttribute(k,a){this.attributes[k]=a;}setUsage(){return this;}addUpdateRange(){}clearUpdateRanges(){}removeFromParent(){}};
const T3={Vector3:V3,Vector4:V4,BufferAttribute:class{constructor(a,s){this.array=a;this.itemSize=s;}setUsage(){}addUpdateRange(){}clearUpdateRanges(){}},BufferGeometry:Any,ShaderMaterial:class{constructor(o){Object.assign(this,o);}},Texture:Any,Points:class{constructor(g,m){this.geometry=g;this.material=m;this.layers={};}removeFromParent(){}}};
class Mat{constructor(o={}){this.userData={};this.opacity=1;this.version=0;this.disposed=0;this.L=[];Object.assign(this,o);}set needsUpdate(v){if(v)this.version++;}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString();}
 clone(){const c=new Mat({name:this.name,opacity:this.opacity});c.userData=JSON.parse(JSON.stringify(this.userData));return c;}addEventListener(k,f){this.L.push(f);}removeEventListener(){}dispose(){this.disposed++;this.L.forEach(f=>f({target:this}));}}
const SH=()=>({uniforms:{},vertexShader:'void main() {\n}',fragmentShader:'void main() {\ngl_FragColor=vec4(1.);\n#include <colorspace_fragment>\n}'});
const fin0=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
const uni=m=>{const s=SH();m.onBeforeCompile(s);return s.uniforms.r3580L?.value;};
const whiteAt=(a,big)=>{const T=big?.05:.08;return a>=0&&a<T?(big?.24:.42)*(1-.5*a/T):0;},flashMix=(v,big)=>[1+v,(big?.1:.36)*v];
function make({ls={},tower=false,flash=1,white=true,ash=false,glow=0}={}){
 const win={},scene={children:[],add(o){this.children.push(o);}},camera={},seen=[],hits=new Map();win.window=win;
 const order=[];win.__STORYWORLD_WALK_PACE_R2380__={flinch:()=>{order.push('flinch');return 7;}};win.__STORYWORLD_BOSS_LIFE_R1484__={apply:()=>9};
 const meshes=[],gl={domElement:{height:720},render(s,c){seen.push(meshes.map(o=>o.material));return 5;}},three={T:T3,scene,camera,renderer:gl};win.__STORYWORLD_PHASE1__={controller:{state:{three}}};
 win.__STORYWORLD_HIT_IMPACT_R1553__={state:e=>hits.get(e)||null,inspect:()=>({prefs:{on:true,white}}),pure:{whiteAt,flashMix}};win.__STORYWORLD_FEEL_R1421__={flash:()=>flash};win.__STORYWORLD_CLUTCH_R1564B__={glow:()=>glow};
 const sb={window:win,localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=v;}},console,time:0,settings:{},room:{id:'dist02',towerR1431:tower},player:{x:0,y:0},ctx:{commands:[]},setTimeout:()=>0,readyImage:()=>null,ensureImages:()=>Promise.resolve(),zoom:1};
 vm.createContext(sb);if(ash)vm.runInContext(rd(ASH),sb);vm.runInContext(rd(FILE),sb);
 return {sb,win,gl,scene,camera,seen,hits,meshes,order,api:win.__STORYWORLD_MOB_LIGHT_R3580__};}
function body(w,mats=[new Mat()],id='m1'){const meshes=mats.map(m=>({isMesh:true,visible:true,material:m,userData:{},matrixWorld:{},geometry:{attributes:{position:{count:9}}},getVertexPosition(k,v){return v.set(0,k*.1,0);}}));w.meshes.push(...meshes);
 return {id,g:{position:new V3(),scale:{y:1},layers:{mask:4},parent:w.scene,addEventListener(){},removeEventListener(){}},meshes,model:{traverse(f){meshes.forEach(f);}},actions:{death:{clip:{duration:1.5}}},mixer:{update(){}}};}
const E=(o={})=>({id:'m1',name:'늪의 염소머리 악마',x:1,y:1,hp:10,flash:0,...o});
function frame(w,pairs,t,pose='idle'){w.sb.time=t;for(const [i,e] of pairs){w.win.__STORYWORLD_WALK_PACE_R2380__.flinch(i,e.hp>0?pose:'death',t);w.win.__STORYWORLD_BOSS_LIFE_R1484__.apply(i,e,!(e.hp>0),t);}w.gl.render(w.scene,w.camera);return w.seen[w.seen.length-1];}
const hit=(w,e,at)=>{e.flash=.12;w.hits.set(e,{at,white:true});};

// ① 감싸기: 돌려주는 값 보존, 두 번 싣기 안전, 빛이 없으면 재질을 바꾸지 않음
{const w=make();ok(w.api?.revision,'전역');eq(w.win.__STORYWORLD_WALK_PACE_R2380__.flinch({},'idle',0),7,'flinch 값');eq(w.win.__STORYWORLD_BOSS_LIFE_R1484__.apply({},null,false,0),9,'apply 값');const f=w.win.__STORYWORLD_WALK_PACE_R2380__;vm.runInContext(rd(FILE),w.sb);eq(w.win.__STORYWORLD_WALK_PACE_R2380__,f,'한 번만 감쌈');
 const m=new Mat(),i=body(w,[m]),e=E();eq(frame(w,[[i,e]],1)[0],m,'빛이 없으면 공유 재질');const u=uni(m);ok(u,'셰이더에 자리가 있음');eq(u.x+u.y+u.z,0,'더하기 0');eq(u.w,1,'곱하기 1');eq(w.gl.render(w.scene,w.camera),5,'render 돌려주는 값');}
// ② 맞은 흰빛: 2D 몸과 같은 셈, 그리는 동안만, 경계(.08초)·끔·광과민·재질 원래대로
{const w=make(),m=new Mat(),m2=new Mat(),i=body(w,[m,m2]),e=E();frame(w,[[i,e]],.9);hit(w,e,1);const s=frame(w,[[i,e]],1.02);ok(s[0]!==m&&s[1]!==m2,'맞은 순간 밝은 재질');eq(i.meshes[0].material,m,'그린 뒤 원래 재질');eq(s[0].customProgramCacheKey(),m.customProgramCacheKey(),'셰이더 열쇠가 같음(처음 맞을 때 멈칫하지 않게)');
 const u=uni(s[0]),[g,a]=flashMix(whiteAt(.02),false);near(u.w,g,.03,'곱하기');near(u.x,a,.02,'더하기');ok(u.z<=u.x,'살짝 따뜻한 흰빛');const s0=SH(),s1=SH();m.onBeforeCompile(s0);s[0].onBeforeCompile(s1);eq(s0.fragmentShader,s1.fragmentShader,'셰이더 글이 같음');
 eq(frame(w,[[i,e]],1.081)[0],m,'.08초 뒤에는 없음');e.flash=0;w.hits.set(e,{at:2,white:true});eq(frame(w,[[i,e]],2.02)[0],m,'엔진 번쩍임이 꺼진 피해는 밝히지 않음');}
// ②-2 R4241 걸어 들어오는 적: entering 만큼 조금 밝고, 맞은 흰빛·예고 빛이 먼저이고, 없거나 0 이면 그대로
{const w=make(),m=new Mat(),i=body(w,[m]),e=E({x:6,y:6});let v=1;w.win.__STORYWORLD_SMALL_FIGHTS_R4240__={entering:o=>o===e?v:0};const a=uni(frame(w,[[i,e]],1)[0]);ok(a.w>1.2&&a.w<1.8&&a.x>0&&a.x<.08&&a.z>=a.x,'들어오는 몸은 조금 밝다 '+[a.w,a.x]);v=.4;const b=uni(frame(w,[[i,e]],1.1)[0]);ok(b.w>1&&b.w<a.w,'꺼지는 동안 옅어진다');v=1;hit(w,e,1.2);near(uni(frame(w,[[i,e]],1.2)[0]).w,1.42,.03,'맞은 흰빛이 먼저');e.flash=0;
 e.rangedWindup=.1;const c=uni(frame(w,[[i,e]],1.4)[0]);ok(c.x>c.z,'공격 예고 빛(따뜻한 색)이 먼저');e.rangedWindup=0;v=0;eq(frame(w,[[i,e]],1.6)[0],m,'다 들어오면 원래 재질');delete w.win.__STORYWORLD_SMALL_FIGHTS_R4240__;eq(frame(w,[[i,e]],1.7)[0],m,'소규모 전투가 없으면 그대로');}
for(const [nm,o] of [['광과민 0',{flash:0}],['흰빛 설정 끔',{white:false}],['끔',{ls:{'storyworld.r3580.light':'off'}}],['무한의 탑',{tower:true}]]){const w=make(o),m=new Mat(),i=body(w,[m]),e=E();frame(w,[[i,e]],.9);hit(w,e,1);eq(frame(w,[[i,e]],1.02)[0],m,nm+' 이면 그대로');}
{const w=make({flash:.4}),m=new Mat(),i=body(w,[m]),e=E();hit(w,e,1);near(uni(frame(w,[[i,e]],1)[0]).w,1+.42*.4,.03,'광과민 설정만큼 약하게');}
{const w=make(),m=new Mat(),i=body(w,[m]),e=E();hit(w,e,1);frame(w,[[i,e]],1.01);e.hp=0;const q=frame(w,[[i,e]],1.03)[0];ok(q!==m,'마지막 한 대도 번쩍임');near(uni(q).w,1.42,.03,'보통 빛');ok(frame(w,[[i,e]],1.1)[0]!==m,'.07초까지');eq(frame(w,[[i,e]],1.115)[0],m,'그 뒤에는 재로 식음');eq(frame(w,[[i,e]],1.2)[0],m,'다시 번쩍이지 않음');
 const v=make(),j=body(v,[m]);eq(frame(v,[[j,E({hp:0})]],1)[0],m,'처음부터 쓰러져 있던 몸은 그대로');const x=make({flash:0}),z=body(x,[m]),y=E();frame(x,[[z,y]],1);y.hp=0;eq(frame(x,[[z,y]],1.02)[0],m,'광과민 0 이면 마지막 한 대도 없음');}
{// 큰 몸: 1.42배 염소머리는 보통 빛, 우두머리는 옅은 빛
 const g=(o)=>{const w=make(),m=new Mat(),i=body(w,[m]),e=E(o);hit(w,e,1);return uni(frame(w,[[i,e]],1)[0]);};near(g({defScale:1.42}).w,1.42,.03,'1.42배 몹');near(g({defScale:2}).w,1.24,.03,'아주 큰 몹');near(g({midboss:true}).w,1.24,.03,'우두머리');}
// ③ 때리기 직전: 끝 .45초에만, 점점 밝게, 닿으면 꺼짐. 붉지 않음. 쏘는 몹도
{const w=make(),m=new Mat(),i=body(w,[m]),e=E();const at=el=>{e.attack={elapsed:el,castWindup150:1};const q=frame(w,[[i,e]],1+el)[0];return q===m?null:uni(q);};eq(at(0),null,'준비 첫머리에는 없음');eq(at(.5),null,'닿기 .5초 앞에도 없음');const a=at(.7),b=at(.85),c=at(.98);ok(a&&b&&c&&a.w<b.w&&b.w<=c.w,'점점 밝게');ok(c.w>=1.25&&c.w<=1.7,'알아볼 만하되 타지 않게 '+c.w);ok(c.y>c.x*.7&&c.x>=c.z,'붉지 않은 따뜻한 빛 '+[c.x,c.y,c.z]);eq(at(1),null,'닿은 순간 꺼짐');eq(at(1.3),null,'거둘 때 없음');
 e.attack={elapsed:.25,shape154:{windup:.3}};ok(frame(w,[[i,e]],5)[0]!==m,'짧은 준비(.3초)도 밝아짐');e.attack={elapsed:NaN,castWindup150:1};eq(frame(w,[[i,e]],5.1)[0],m,'깨진 값');e.attack=null;e.rangedWindup=.8;eq(frame(w,[[i,e]],6)[0],m,'쏘기 첫머리');e.rangedWindup=.1;ok(frame(w,[[i,e]],6.7)[0]!==m,'쏘기 직전');}
{// R3584 밝은 몸(깃털·흰 천)도 호박색으로: 예고빛이 맞은 흰빛과 헷갈리지 않게. 어두운 몸은 또렷이 밝아지게. 화면에 나오는 값(0~1 로 잘림)으로 잰다
 const peak=(o={},el=.98)=>{const w=make(),m=new Mat(),i=body(w,[m]),e=E({attack:{elapsed:el,castWindup150:1},...o});const q=frame(w,[[i,e]],1)[0];return Object.assign(uni(q),{t:tint(q)});},tint=m=>{const s=SH();m.onBeforeCompile(s);ok(/\*r3584T\*r3580L\.w\+r3580L\.rgb/.test(s.fragmentShader),'셰이더 셈');const t=s.uniforms.r3584T.value;return [t.x,t.y,t.z];},out=(c,u)=>c.map((v,k)=>Math.min(1,Math.max(0,v*(u.t?.[k]??1)*u.w+[u.x,u.y,u.z][k]))),lum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
 const wh=(()=>{const w=make(),m=new Mat(),i=body(w,[m]),e=E();hit(w,e,1);return uni(frame(w,[[i,e]],1)[0]);})(),u=peak();
 for(const [nm,c] of [['흰 깃털',[.82,.8,.76]],['흰 천',[.75,.72,.68]],['회색 돌',[.5,.5,.5]]]){const a=out(c,u),b=out(c,wh);ok(a[0]-a[2]>=.18,nm+': 노란 기가 뚜렷함 '+a.map(v=>v.toFixed(2)));ok(b[2]-a[2]>=.05&&(b[0]-b[2])<=(a[0]-a[2])-.12,nm+': 맞은 흰빛과 다른 색 '+b.map(v=>v.toFixed(2)));ok(lum(a)>=lum(c)+.1,nm+': 그래도 밝아짐');}
 for(const [nm,c] of [['검은 갑옷',[.12,.11,.12]],['갈색 털',[.25,.18,.13]]]){const a=out(c,u);ok(lum(a)>=lum(c)*2,nm+': 어두운 몸은 두 배 넘게 밝아짐 '+a.map(v=>v.toFixed(2)));ok(a[1]>=a[0]*.6,nm+': 붉은 덩어리가 아님');ok(a[2]>=a[0]*.25,nm+': 레몬색이 아님 '+a.map(v=>v.toFixed(2)));}
 {const w=make(),m=new Mat(),i=body(w,[m]),e=E();eq(tint(frame(w,[[i,e]],1)[0]).join(),'1,1,1','빛이 없으면 몸빛 그대로');hit(w,e,2);eq(tint(frame(w,[[i,e]],2)[0]).join(),'1,1,1','맞은 흰빛은 물들지 않음');}
 // 몸이 클수록 조금 옅게(넓은 면이 영웅보다 먼저 보이지 않게). 작은 몸은 그대로, 아무리 커도 예고는 보임
 const s=peak({defScale:1}),g=peak({defScale:1.8}),h=peak({defScale:6}),z=peak({defScale:.6});ok(g.x<s.x*.92&&g.w<s.w,'큰 몸은 조금 옅게 '+g.x+'/'+s.x);ok(h.x>=s.x*.55,'아주 큰 몸도 예고는 보임 '+h.x);eq(z.x,s.x,'작은 몸은 그대로');ok(peak({defScale:1.42}).x>=s.x*.8,'1.42배 떼 몹은 거의 그대로');ok(fin0(peak({defScale:NaN}).x),'깨진 크기');}
{// 우두머리는 원래 약속(R1564b)의 불씨빛
 const w=make({glow:.25}),m=new Mat(),i=body(w,[m]),e=E({midboss:true,attack:{elapsed:.9,castWindup150:1}}),u=uni(frame(w,[[i,e]],1)[0]);ok(u.x>u.y*2,'우두머리는 불씨빛');near(u.w,.75,.03,'원화를 덜어 내는 몫');}
{// 난전: 가까운 넷만. 맞은 빛이 예고빛보다 먼저
 const w=make(),M=new Mat(),P=[];for(let k=0;k<60;k++)P.push([body(w,[M],'q'+k),E({id:'q'+k,x:1+k*.3,y:0,attack:{elapsed:.95,castWindup150:1}})]);const s=frame(w,P,1);eq(s.filter(q=>q!==M).length,4,'한꺼번에 밝히는 수');ok(s.slice(0,4).every(q=>q!==M),'가장 가까운 몹부터');
 for(let t=0;t<120;t++){P.forEach(([,e],k)=>{e.attack.elapsed=(t*.03+k*.017)%1.2;if((k+t)%7===0)hit(w,e,2+t*.016);});frame(w,P,2+t*.016);}ok(w.api.inspect().variants<=40,'만든 재질 수가 묶임 '+w.api.inspect().variants);eq(w.api.inspect().stats.errors,0,'오류 없음 '+w.api.inspect().lastError);}
// ④ 옅어진 몸(영웅을 가릴 때의 제 복사본)도 밝아지고 옅기를 지킴. 원래 재질이 다시 구워지면 따라 감, 버려지면 같이 버림
{const w=make(),m=new Mat(),i=body(w,[m]),e=E();frame(w,[[i,e]],.5);const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.opacity=.4;i.meshes[0].material=c;hit(w,e,1);const q=frame(w,[[i,e]],1)[0];ok(q!==c,'옅은 몸도 밝아짐');eq(q.opacity,.4,'옅기 유지');c.opacity=.3;eq(frame(w,[[i,e]],1.001)[0].opacity,.3,'옅기를 따라 감');const v=q.version;c.needsUpdate=true;ok(frame(w,[[i,e]],1.002)[0].version>v,'다시 굽기를 따라 감');c.dispose();ok(q.disposed>0,'버려지면 함께 버림');}
// ⑤ 재로 흩어지는 죽음(R2781)과 함께: 살아서 밝아진 뒤 죽어도 복사본·열쇠가 어긋나지 않음
{const w=make({ash:true}),m=new Mat(),i=body(w,[m]),e=E();frame(w,[[i,e]],.9);const key=m.customProgramCacheKey();hit(w,e,1);const q=frame(w,[[i,e]],1.01)[0];ok(q!==m,'밝아짐');e.hp=0;const k=frame(w,[[i,e]],1.015)[0],s0=SH();k.onBeforeCompile(s0);ok(s0.uniforms.r3580L.value.w>1.3&&s0.uniforms.r2781A&&k.customProgramCacheKey()===key,'마지막 번쩍임도 같은 셰이더');for(let t=1.02;t<1.6;t+=.03)frame(w,[[i,e]],t);const d=i.meshes[0].material;ok(d!==m&&d!==q,'죽는 복사본');eq(d.customProgramCacheKey(),key,'죽음도 같은 셰이더');const s=SH();d.onBeforeCompile(s);ok(/r3580L/.test(s.fragmentShader)&&s.uniforms.r2781A,'두 손질이 함께');}
// ⑥ 싣는 차례·목록
ok(fs.existsSync(path.join(R,'runtime-text/mob-light-r3580.js'))&&rd(FILE)===rd('runtime-text/mob-light-r3580.js'),'원본 = 사본');
{const h=rd('runtime-text/index.html');ok(h.indexOf('mob-light-r3580.js')>h.indexOf('mob-ash-death-r2781.js'),'태그 순서');}
ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r3580/r3580-cpu-check.cjs'),'CI 줄');ok(fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8').includes("'mob-light-r3580.js'"),'공개 확인 목록');
if(fail){console.log('R3580 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R3580 cpu-check PASS '+n);
