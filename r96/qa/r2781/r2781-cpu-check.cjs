// R2781 3D 몹 죽음 연출(무너지며 재·먹 연기) CPU 검사. 실제 파일을 vm 에서 돌린다. 화면은 따로(헤드리스), GPU 실기기는 미검증.
//  (사용자 2026-12-26 "죽을때 몹들이 그냥 간판처럼 쓰러지던데 이것도 15세이용가 맞게 연출 잘해주고")
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(a===b,m+' '+a+'/'+b),near=(a,b,e,m)=>ok(Math.abs(a-b)<=e,m+' '+a+'/'+b);
const FILE='client-source/mob-ash-death-r2781.js';if(!fs.existsSync(path.join(R,FILE))){console.log('R2781 cpu-check FAIL 파일 없음 '+FILE);process.exit(1);}
class V3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}applyMatrix4(){return this;}}
class V4{constructor(x=0,y=0,z=0,w=0){Object.assign(this,{x,y,z,w});}set(x,y,z,w){Object.assign(this,{x,y,z,w});return this;}}
class Attr{constructor(a,s){this.array=a;this.itemSize=s;this.needsUpdate=false;}setUsage(){return this;}addUpdateRange(a,b){(this.ranges??=[]).push([a,b]);}clearUpdateRanges(){this.ranges=[];}}
const T3={Vector3:V3,Vector4:V4,BufferAttribute:Attr,DynamicDrawUsage:1,BufferGeometry:class{constructor(){this.attributes={};}setAttribute(k,a){this.attributes[k]=a;}setDrawRange(){}},ShaderMaterial:class{constructor(o){Object.assign(this,o);}dispose(){}},Texture:class{constructor(i){this.image=i;}dispose(){}},
 Points:class{constructor(g,m){this.geometry=g;this.material=m;this.layers={mask:1};this.isPoints=true;}removeFromParent(){}}};
class Mat{constructor(o={}){this.userData={};this.opacity=1;this.disposed=0;Object.assign(this,o);}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString();}clone(){const c=new Mat({name:this.name,opacity:this.opacity});c.userData=JSON.parse(JSON.stringify(this.userData));return c;}dispose(){this.disposed++;}}
const SH=()=>({uniforms:{},vertexShader:'void main() {\n#include <begin_vertex>\n#include <project_vertex>\n}',fragmentShader:'void main() {\ngl_FragColor=vec4(1.);\n#include <colorspace_fragment>\n}'});
function make({ls={},low=false,tower=false}={}){
 const calls=[],win={},scene={children:[],add(o){this.children.push(o);o.parent=this;}};win.window=win;
 win.__STORYWORLD_WALK_PACE_R2380__={flinch:(i,p,t)=>{calls.push(['flinch',p,t]);return 7;}};win.__STORYWORLD_BOSS_LIFE_R1484__={apply:()=>9};
 win.__STORYWORLD_PHASE1__={controller:{state:{three:{T:T3,scene,renderer:{domElement:{height:720}}}}}};
 const sb={window:win,localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=v;}},setTimeout:()=>0,setInterval:()=>0,console,time:0,settings:{lowFx:low},room:{id:'dist04',towerR1431:tower},player:{x:0,y:0},zoom:1,project:(x,y)=>({x:x*10,y:y*10}),
  ctx:{commands:[],globalAlpha:1,filter:'none',save(){},restore(){},drawImage(...a){this.commands.push({kind:'image',img:a[0],alpha:this.globalAlpha,filter:this.filter,a});},translate(){},scale(){}},readyImage:p=>({image:{naturalWidth:1024,src:p}}),ensureImages:()=>Promise.resolve(),Image:class{}};
 sb.drawBurnDeath3=function(fx){calls.push(['base',fx]);};Object.assign(sb.drawBurnDeath3,{__r462:true,__r1336:true,__r763:true});vm.createContext(sb);vm.runInContext(rd(FILE),sb);
 return {sb,win,scene,calls,api:win.__STORYWORLD_ASH_DEATH_R2781__};}
function body({card=false,mats=[new Mat({name:'a'})],bot=0,h=1.7}={}){
 const L={},g={position:{x:3,y:0,z:2},rotation:{y:0},scale:{x:1,y:1,z:1},layers:{mask:4},listeners:L,addEventListener(k,f){(L[k]??=[]).push(f);},removeEventListener(k,f){L[k]=(L[k]||[]).filter(q=>q!==f);}};
 const mesh=m=>({isMesh:true,isSkinnedMesh:true,visible:true,material:m,userData:{},matrixWorld:{},renderOrder:12,skeleton:{boneInverses:[{elements:[.5,0,0,0,0,.5,0,0,0,0,.5,0,0,0,0,1]}]},geometry:{attributes:{position:{count:50}}},getVertexPosition(k,v){return v.set(k*.01,k*.03,0);}});
 const meshes=mats.map(mesh),bones=[];if(card)for(let r=0;r<7;r++)for(let c=0;c<5;c++)bones.push({isBone:true,name:'g'+String(r*5+c).padStart(2,'0'),position:{x:-1+c*.5,y:-.05+r*.305,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;}}});
 const act=()=>({a:{enabled:true,time:0,w:1,setEffectiveWeight(w){this.w=w;}},clip:{duration:1.5}});
 const rest=bones.map(b=>({...b.position})),i={id:'m1',kind:'x',g,meshes,model:{traverse(f){meshes.forEach(f);bones.forEach(f);}},actions:{idle:act(),walk:act(),attack:act(),hit:act(),death:act()},mixer:{n:0,update(){this.n++;bones.forEach((b,k)=>b.position.set(rest[k].x,rest[k].y,rest[k].z));}},w:{}};
 if(card)i.card={view:{v:'S',m:1},bot,h};return {i,bones,rest,meshes};}
const E=(o={})=>({id:'m1',name:'되살아난 방패동료',x:3,y:2,hp:0,...o});
function die(w,b,e,to,dt=1/60,from=0){const P=w.win.__STORYWORLD_WALK_PACE_R2380__,B=w.win.__STORYWORLD_BOSS_LIFE_R1484__;for(let t=from;t<=to+1e-9;t+=dt){w.sb.time=t;P.flinch(b.i,'death',t);b.i.mixer.update(0);B.apply(b.i,null,true,t);}}
function live(w,b,e,t=-.02){w.win.__STORYWORLD_WALK_PACE_R2380__.flinch(b.i,'idle',t);b.i.mixer.update(0);w.win.__STORYWORLD_BOSS_LIFE_R1484__.apply(b.i,e,false,t);}

// ① 감싸기: 값과 순서 보존, 두 번 싣기 안전
{const w=make();ok(w.api&&w.api.revision,'전역');eq(w.win.__STORYWORLD_WALK_PACE_R2380__.flinch({g:null},'idle',1),7,'flinch 돌려주는 값');eq(w.win.__STORYWORLD_BOSS_LIFE_R1484__.apply({},null,false,1),9,'apply 돌려주는 값');for(const k of ['__r462','__r1336','__r763'])eq(w.sb.drawBurnDeath3[k],true,'표식 옮김 '+k);
 const f=w.sb.drawBurnDeath3;vm.runInContext(rd(FILE),w.sb);eq(w.sb.drawBurnDeath3,f,'두 번 실어도 한 번만 감쌈');}
// ② 재질: 살아 있을 때는 공유 재질 그대로(값 0), 죽을 때만 그 몹의 복사본, 셰이더 열쇠가 같아 새로 굽지 않음, 사라지면 놓아 줌
{const w=make(),m=new Mat({name:'a'});let hooked=0;const hook=function(s){hooked++;s.fragmentShader=s.fragmentShader.replace('vec4(1.)','vec4(.5)');};m.onBeforeCompile=hook;const b=body({mats:[m,m]}),b2=body({mats:[m]});b2.i.id='m2';live(w,b,E({hp:5}));live(w,b2,E({id:'m2',hp:5}));
 eq(b.meshes[0].material,m,'살아 있을 때 공유 재질');const s0=SH();m.onBeforeCompile(s0,null);eq(hooked,1,'원래 손질을 한 번 부름');ok(/vec4\(\.5\)/.test(s0.fragmentShader),'원래 손질 유지');ok(/discard/.test(s0.fragmentShader)&&/varying/.test(s0.vertexShader),'흩어짐 셰이더');ok(s0.fragmentShader.indexOf('discard')>s0.fragmentShader.indexOf('colorspace_fragment'),'색 바꾼 뒤 맨 끝에');
 const amt=s=>Object.values(s.uniforms).map(u=>u.value).find(v=>v instanceof V4);eq(amt(s0).x,0,'살아 있으면 흩어짐 0');
 die(w,b,E(),.7);const c=b.meshes[0].material;ok(c!==m,'죽는 몹은 복사본');eq(c,b.meshes[1].material,'같은 재질은 복사본도 하나');eq(b2.meshes[0].material,m,'옆의 산 몹은 그대로');eq(c.customProgramCacheKey(),m.customProgramCacheKey(),'셰이더 열쇠가 같음(새로 굽지 않음)');
 const s1=SH();c.onBeforeCompile(s1,null);eq(s1.fragmentShader,s0.fragmentShader,'셰이더 글이 같음');ok(amt(s1).x>.05,'흩어지는 중 '+amt(s1).x);eq(amt(s0).x,0,'산 몹 값은 0 그대로');die(w,b,E(),1.65,1/60,.7);ok(amt(s1).x>=1.15,'숨기기 전에 다 흩어짐 '+amt(s1).x);
 b.i.g.listeners.removed.forEach(f=>f());eq(c.disposed,1,'사라지면 복사본을 놓아 줌');eq(b.meshes[0].material,m,'원래 재질로 돌림');eq(m.disposed,0,'공유 재질은 놓지 않음');
 const x=new Mat({name:'z'}),y=new Mat({name:'y'});x.onBeforeCompile=()=>'x';y.onBeforeCompile=()=>'yy';const b3=body({mats:[x,y]});live(w,b3,E({hp:1}));ok(x.customProgramCacheKey()!==y.customProgramCacheKey(),'손질이 다른 재질은 열쇠도 다름');}
{const w=make(),b=body();live(w,b,E({hp:3}));const m=b.meshes[0].material;die(w,b,E(),.6);ok(b.meshes[0].material!==m,'죽음');live(w,b,E({hp:3}),.7);eq(b.meshes[0].material,m,'다시 일어난 몹은 원래 재질');}
// ③ 보스·탑·끔은 예전 그대로
for(const [nm,o,e] of [['보스',{},{boss:true}],['페르소나',{},{persona:'x'}],['탑',{tower:true},{}],['끔',{ls:{'storyworld.r2781.ashDeath':'off'}},{}]]){const w=make(o),b=body({card:true});live(w,b,E({hp:4,...e}));const m=b.meshes[0].material;die(w,b,E(e),.8);eq(b.meshes[0].material,m,nm+' 재질 그대로');near(b.bones[34].position.y,b.rest[34].y,1e-9,nm+' 뼈 그대로');const fx={sourceId:'m1',r1336:true,age:.5,life:1.25,x:1,y:1,bodyHeight:60,boss:!!e.boss};w.sb.drawBurnDeath3(fx);if(nm!=='탑'&&nm!=='페르소나'){eq(w.sb.ctx.commands.length,0,nm+' 연기 없음');eq(w.api.owns(fx),false,nm+' 연기를 맡지 않음');}}
// ④ 부조 인형: 판자째 넘어가지 않는다 — 넘어지는 동작 대신 무릎이 꺾이고 윗몸이 숙어 내려앉음, 길이 보존(찌그러뜨리지 않음), 바닥을 뚫지 않음
{const w=make(),b=body({card:true});live(w,b,E({hp:4}));die(w,b,E(),.05);const y5=b.bones[32].position.y;die(w,b,E(),.62,1/60,.05);const A=b.i.actions;eq(A.death.a.enabled,false,'넘어지는 동작을 쓰지 않음');eq(A.idle.a.enabled,true,'선 자세에서 무너짐');
 const top=b.bones[32].position.y,hip=b.bones[17].position.y;ok(y5>b.rest[32].y*.93,'처음에는 선 채 '+y5);ok(top<b.rest[32].y*.62,'윗몸이 내려앉음 '+top);ok(hip<b.rest[17].y*.62,'무릎이 꺾임 '+hip);ok(Math.min(...b.bones.map(q=>q.position.y))>=-.06,'바닥을 뚫지 않음');
 const row=r=>b.bones[r*5+2].position,ang=(p,q)=>Math.atan2(Math.hypot(q.x-p.x,q.z-p.z),q.y-p.y)*180/Math.PI,a=[1,2,3,4,5,6].map(r=>ang(row(r-1),row(r)));ok(Math.max(...a)-Math.min(...a)>30,'한 판으로 기울지 않고 마디마다 다르게 꺾임 '+a.map(v=>v|0));
 ok(b.bones.every(q=>['x','y','z'].every(k=>Number.isFinite(q.position[k]))),'숫자');const n0=b.i.mixer.n;die(w,b,E(),.7,1/60,.62);ok(b.i.mixer.n>n0,'믹서를 그대로 부름');}
{const F=make().api.fold;for(const st of ['human','beast','wisp','thing'])for(const t of [0,.1,.3,.6,1.5]){let L=0,p=null;for(let k=0;k<=60;k++){const q=F(st,0,1.7*k/60,1.7,0,t,1);if(p)L+=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);p=q;}near(L,1.7,.06,st+' '+t+' 등줄기 길이 보존');}
 for(const st of ['human','beast','wisp','thing']){const q=F(st,.2,1,1.7,.1,0,1);near(q[0],.2,1e-9,st+' 시작 x');near(q[1],1,1e-6,st+' 시작 y');near(q[2],0,1e-9,st+' 시작 z');const l=F(st,0,1.6,1.7,0,.6,-1),r=F(st,0,1.6,1.7,0,.6,1);near(l[0],-r[0],1e-6,st+' 좌우 대칭');}
 ok(F('wisp',0,1.6,1.7,0,.6,1)[1]>1.4,'유령은 내려앉지 않고 피어오름');ok(F('thing',0,.2,1.7,.19,.5,1)[1]<.12,'떠 있던 물건은 바닥에 떨어짐');ok(F('human',0,NaN,1.7,0,.5,1).every(Number.isFinite),'깨진 값');let d=0,p=F('human',0,1.6,1.7,0,0,1);for(let t=1/60;t<1.7;t+=1/60){const q=F('human',0,1.6,1.7,0,t,1);d=Math.max(d,Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]));p=q;}ok(d<.16,'한 장면에 튀지 않음 '+d.toFixed(3));}
{// 때린 쪽의 반대로 무너짐(화면 오른쪽 = +x −y), 거울 보기에서도 화면 방향은 같다
 for(const m of [1,-1])for(const s of [1,-1]){const w=make(),b=body({card:true});b.i.card.view.m=m;w.sb.player={x:3-2*s,y:2+2*s};live(w,b,E({hp:4}));die(w,b,E(),.6);ok(Math.sign(b.bones[32].position.x*m)===s,'맞은 반대쪽으로 '+m+' '+s);}}
// ⑤ 종족: 기준 이름마다 갈래가 정해지고 표가 온전함
{const w=make(),f=w.api.familyOf;for(const [k,L] of Object.entries({ash:['되살아난 방패동료','늪의 염소머리 악마'],ink:['종이 형상','칠판을 벗어난 글씨','빗속 횡단보도의 기억 잔향'],mist:['불면귀의 안개 잔영','잠식된 소복 처녀','유리 망령'],spark:['전쟁기억 정찰드론','설원 잠복 보행기','시간수문장 20']}))for(const q of L)eq(f(q),k,q);eq(f(undefined),'ash','이름 없음');for(const k in w.api.FAMILY){const F=w.api.FAMILY[k];ok(F.edge.length===3&&F.char.length===3&&F.smoke,'표 '+k);ok(!(F.edge[0]>.5&&F.edge[1]<.2),'핏빛이 아님(15세) '+k);}}
// ⑥ 재 조각: 한 덩어리로 그리고, 떼로 죽어도 수가 묶이고, 낮은 사양은 적게
{const w=make();for(let k=0;k<60;k++){const b=body();b.i.id='q'+k;live(w,b,E({id:'q'+k,hp:1}));die(w,b,E(),1,.1);}const P=w.scene.children.filter(o=>o.isPoints);eq(P.length,1,'재 조각은 그리기 한 번');const s=w.api.inspect().stats;eq(s.deaths,60,'센 수');ok(s.flakes>60&&s.flakes<=w.api.C.POOL,'떼로 죽어도 묶임 '+s.flakes);ok(P[0].material.depthWrite===false,'깊이를 안 씀');eq(s.errors,0,'오류 없음 '+w.api.inspect().lastError);
 const one=l=>{const v=make({low:l}),b=body();live(v,b,E({hp:1}));die(v,b,E(),1.2);return v.api.inspect().stats.flakes;};ok(one(true)<one(false)*.6&&one(true)>0,'낮은 사양 '+one(true)+'/'+one(false));}
// ⑥-2 마지막 몹이 사라진 뒤에도 재 조각의 시계는 흐른다(멈추면 조각이 허공에 얼어붙어 남는다)
{const w=make(),b=body();live(w,b,E({hp:1}));die(w,b,E(),1.6);const p=w.scene.children.find(o=>o.isPoints);ok(typeof p.onBeforeRender==='function','그릴 때 시계를 맞춤');w.sb.time=9;p.onBeforeRender?.();near(p.material.uniforms.now.value,9,1e-9,'몹이 없어도 시계가 흐름');}
// ⑥-3 식는 빛깔은 처음 0.3초쯤 몸의 밝고 어두운 면을 남긴다(심사 권고)
for(const card of [false,true]){const w=make(),b=body({card});live(w,b,E({hp:1}));const cool=()=>{const s=SH();b.meshes[0].material.onBeforeCompile(s);return Object.values(s.uniforms).map(u=>u.value).find(v=>v instanceof V4||(v&&'w'in v&&'x'in v));};die(w,b,E(),.3);const a=cool();ok(a.y>0&&a.y<.25,'0.3초에는 아직 제 빛깔 '+card+a.y);die(w,b,E(),1,1/60,.32);ok(cool().y>.85,'삭을 때는 식은 빛 '+cool().y);}
// ⑦ 연기: 3D 로 죽는 몹만, 옛 연기와 겹치지 않음, 투명도 한계, 시간이 지나면 끝
{const w=make(),d=(o)=>{const k=w.sb.ctx.commands.length;w.sb.drawBurnDeath3({sourceId:'m1',x:1,y:1,life:1.25,bodyHeight:60,r1336:true,r462:{look:{h:64,name:'되살아난 방패동료'}},...o});return w.sb.ctx.commands.slice(k);};
 eq(d({age:0}).length,0,'맞은 순간에는 연기 없음');const c=d({age:.7});ok(c.length>=1&&c.length<=2,'연기 덩이 '+c.length);ok(c.every(q=>q.alpha>0&&q.alpha<=.55),'투명도 '+c.map(q=>q.alpha));ok(/^brightness\([\d.]+\) saturate\([\d.]+\)/.test(c[0].filter),'기록기가 아는 필터만 '+c[0].filter);eq(d({age:3}).length,0,'끝');eq(d({age:NaN}).length,0,'깨진 나이');eq(d({age:.7,r1336:false}).length,0,'2D 로 죽는 몹은 예전 연출');eq(w.sb.ctx.globalAlpha,1,'투명도 되돌림');eq(w.sb.ctx.filter,'none','필터 되돌림');
 const fx={r1336:true,age:.1,life:1.25,x:0,y:0};w.sb.drawBurnDeath3(fx);ok(fx.life>=1.6,'연기가 다 필 때까지 이어짐');eq(w.api.owns({r1336:true}),true,'맡음');eq(w.api.owns({r1336:false}),false,'안 맡음');ok(w.calls.filter(q=>q[0]==='base').length>5,'원래 연출도 부름');}
ok(/__STORYWORLD_ASH_DEATH_R2781__\?\.owns\?\.\(fx\)/.test(rd('client-source/mob-death-r462.js')),'R462 가 연기를 양보');
for(const f of ['mob-ash-death-r2781.js','mob-death-r462.js'])ok(rd('client-source/'+f)===rd('runtime-text/'+f),'원본 = 사본 '+f);
{const h=rd('runtime-text/index.html'),a=h.indexOf('mob-motion-r2550.js'),b=h.indexOf('mob-ash-death-r2781.js'),c=h.indexOf('mob-3d-death-r1336.js');ok(a>0&&c>a&&b>c,'태그 순서: 동작 겹, 죽는 몸 표시 다음');}
ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r2781/r2781-cpu-check.cjs'),'CI 줄');ok(fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8').includes("'mob-ash-death-r2781.js'"),'공개 확인 목록');
if(fail){console.log('R2781 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R2781 cpu-check PASS '+n);
