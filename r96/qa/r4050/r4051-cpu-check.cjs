// R4051 영웅 몸 그림자 CPU 검사(사용자 2026-12-31 "모델링이나 연출부분이 고퀄 aaa급게임이랑 조금 차이가 나는거 같아서", "응 그방향으로 하고").
//  환도에게 없던 서 있는 몸의 그림자를 깔고, 모든 영웅의 그림자가 곁의 등불 반대쪽으로 눕는지 본다. 화면은 헤드리스로 따로 봤고, 실기기 GPU 는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(Object.is(a,b),m+' '+String(a).slice(0,80)+' / '+String(b).slice(0,80)),near=(a,b,m,e=1e-6)=>ok(Math.abs(a-b)<=e,m+' '+a+' / '+b);
const NAME='hero-shadow-r4051.js',FILE='client-source/'+NAME;if(!fs.existsSync(path.join(R,FILE))){console.log('R4051 cpu-check FAIL 파일 없음 '+FILE);process.exit(1);}
const src=rd(FILE),fin=Number.isFinite;
class V4{constructor(x=0,y=0,z=0,w=0){this.set(x,y,z,w);}set(x,y,z,w){Object.assign(this,{x,y,z,w});return this;}toArray(){return[this.x,this.y,this.z,this.w];}}
class O{constructor(name=''){this.name=name;this.visible=true;this.children=[];this.userData={};this.parent=null;this.matrixWorld={elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]};const s=this;this.scale={x:1,y:1,z:1,setScalar(v){this.x=this.y=this.z=v;}};this.position={x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});}};this.layers={mask:1,set(i){this.mask=1<<i;}};}
 add(o){o.parent=this;this.children.push(o);return this;}remove(o){this.children=this.children.filter(c=>c!==o);o.parent=null;}getObjectByName(k){if(this.name===k)return this;for(const c of this.children){const f=c.getObjectByName(k);if(f)return f;}return undefined;}traverse(f){f(this);this.children.forEach(c=>c.traverse(f));}updateMatrixWorld(){}}
class Mesh extends O{constructor(g,m){super();this.isMesh=true;this.geometry=g;this.material=m;}}
const T={Vector4:V4,Mesh,DoubleSide:2,BufferGeometry:class{setAttribute(){}setIndex(){}},BufferAttribute:class{},ShaderMaterial:class{constructor(o){Object.assign(this,o);this.isShaderMaterial=true;}}};
// 서 있는 환도: 키 1.75, 발은 땅, 오른손에 칼
const POSE={Pelvis:[0,.95,0],Spine_Chest:[0,1.25,0],Head_Hood:[0,1.55,0],Arm_L:[-.2,1.4,0],Forearm_L:[-.25,1.15,.05],Arm_R:[.2,1.4,0],Forearm_R:[.25,1.15,.05],Thigh_L:[-.1,.9,0],Shin_L:[-.12,.5,.02],Sole_L:[-.12,.04,.05],Thigh_R:[.1,.9,0],Shin_R:[.12,.5,.02],Sole_R:[.12,.04,.05],'r1313-hwando-weapon':[.28,.95,.1]};
function hwando({x=5,z=7,k=.8,drop=[]}={}){const g=new O('r1305-hwando-3d-shared'),m=new O('r1305-hwando-3d-model');g.position.set(x,0,z);g.scale.setScalar(k);g.add(m);for(const b in POSE)if(!drop.includes(b)){const o=new O(b),p=POSE[b];o.matrixWorld.elements=[k,0,0,0,0,k,0,0,0,0,k,0,x+p[0]*k,p[1]*k,z+p[2]*k,1];m.add(o);}
 const skin=new Mesh({},{opacity:1,userData:{r1583:true}});skin.isSkinnedMesh=true;m.add(skin);g.skin=skin;return g;}
function make({ls={},lights=[],r451=true,actor=null,lie=0,stage=false}={}){const win={};win.window=win;const scene=new O('scene'),renders=[],gl={render(s,c){renders.push([s,c]);return 7;}};let calls=0;
 win.__STORYWORLD_PHASE1__={controller:{state:{three:{T,scene,camera:{},renderer:gl}}}};const L={lights};if(r451)win.__STORYWORLD_LOCAL_LIGHT_R451__={lights:()=>{calls++;if(L.lights==='bad')throw Error('x');return L.lights;}};
 win.__STORYWORLD_HERO_R1600__={actor:()=>actor};win.__STORYWORLD_HWANDO_MOTION_R1581__={lying:()=>lie?{lie}:null};win.__STORYWORLD_BOSS_LIGHT_R3770__={inspect:()=>({active:stage!==false,mode:stage===true?'fight':stage||null})};
 let rolls=0;const M=Object.create(Math);Object.getOwnPropertyNames(Math).forEach(k=>M[k]=Math[k]);M.random=()=>{rolls++;return .5;};
 const timers=[];const sb={window:win,Math:M,console,time:0,player:{x:5,y:7,hp:100,hero:'hwando'},room:{id:'a'},localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=String(v);}},setInterval:f=>{timers.push(f);return 1;},clearInterval(){},performance:{now:()=>0}};vm.createContext(sb);vm.runInContext(src,sb);
 const tick=(dt=1/60,k=1)=>{for(let i=0;i<k;i++){sb.time+=dt;timers.forEach(f=>f());gl.render(scene,{});}};return{win,scene,gl,renders,ls,tick,sb,L,calls:()=>calls,rolls:()=>rolls,api:win.__STORYWORLD_HERO_SHADOW_R4051__,mesh:()=>scene.children.find(c=>c.name==='r4051-floor-shade')};}
const P=make().api.pure,B=P.RULE.base,len=v=>Math.hypot(v[0],v[1]),cosine=(a,b)=>(a[0]*b[0]+a[1]*b[1])/(len(a)*len(b)),lamp=(x,y,o={})=>({x,y,r:6,k:1,...o});

// ① 그림자가 눕는 쪽: 등불 반대쪽. 등불이 없으면 예전 왼쪽 위 빛 그대로
{near(P.lean([],0,0)[0],B[0],'등불 없음 x');near(P.lean([],0,0)[1],B[1],'등불 없음 y');near(cosine(B,[.2828,-.4243]),1,'기본 빛은 hero-look-r1600 과 같은 쪽',1e-4);ok(len(B)>.65&&len(B)<.8,'몸 뒤에 묻히지 않을 길이 '+len(B));
 for(const [x,y] of [[-2,0],[2,0],[0,-2],[0,2],[1.4,1.4]]){const v=P.lean([lamp(x,y)],0,0);ok(cosine(v,[-x,-y])>.8,'등불 '+x+','+y+' 반대쪽으로 눕는다 '+cosine(v,[-x,-y]).toFixed(2));}
 ok(len(P.lean([lamp(3.5,0,{r:9})],0,0))>len(P.lean([lamp(.8,0,{r:9})],0,0)),'등불이 멀수록 길다');
 for(const l of [[],[lamp(.001,0)],[lamp(0,0)],[lamp(5.9,0)],Array.from({length:40},(_,i)=>lamp(Math.cos(i),Math.sin(i))),[lamp(-3,0,{k:50})]]){const v=P.lean(l,0,0);ok(v.every(fin)&&len(v)<=P.RULE.long+1e-9,'길이 한도 '+len(v).toFixed(2));}
 const far=P.lean([lamp(6,0)],0,0),out=P.lean([lamp(30,0)],0,0);near(far[0],B[0],'빛이 닿는 끝에서는 0');near(out[0],B[0],'멀리 있는 등불은 안 본다');
 for(const q of [lamp(NaN,0),lamp(1,0,{r:0}),lamp(1,0,{k:-3}),lamp(1,0,{k:NaN}),null,{}]){const v=P.lean([q],0,0);near(v[0],B[0],'잘못된 등불은 무시');}
 const two=P.lean([lamp(-2,0),lamp(2,0)],0,0);ok(cosine(two,B)>.97,'양쪽 등불은 서로 지운다 '+two);
 let worst=0,was=P.lean([lamp(0,0)],-7,.02);for(let x=-7;x<7;x+=.02){const v=P.lean([lamp(0,0)],x,.02);worst=Math.max(worst,Math.hypot(v[0]-was[0],v[1]-was[1]));was=v;}ok(worst<.12,'등불 곁을 지나갈 때 튀지 않는다 '+worst.toFixed(3));}
// 등불이 여럿인 방: 섞여서 사라지지 않고, 가장 센 등불의 반대쪽으로 또렷이 눕는다(거미굴에서 실제로 길이가 .13 까지 줄어 안 보였다)
for(const [nm,q,to] of [['가까운 하나와 먼 하나',[lamp(-2,0),lamp(3.2,1)],[1,0]],['셋',[lamp(0,-1.8),lamp(3.4,2),lamp(-3.6,1)],[0,1]],['약한 등불이 곁에 있어도',[lamp(-2.5,0),lamp(2.5,0,{k:.35})],[1,0]]]){const v=P.lean(q,0,0);ok(len(v)>.45,nm+': 길이 '+len(v).toFixed(2));ok(cosine(v,to)>.8,nm+': 센 등불 반대쪽 '+cosine(v,to).toFixed(2));}
// ② 따라가는 빠르기: 멈춘 시간에는 그대로, 큰 간격에도 넘어가지 않고 다가간다
{const a=[0,0],b=[.5,-.2];eq(P.ease(a,b,0)[0],0,'시간이 0 이면 그대로');const c=P.ease(a,b,5);ok(c[0]<=.5&&c[0]>.4,'긴 간격에도 지나치지 않음 '+c);let v=a;for(let i=0;i<30;i++)v=P.ease(v,b,1/60);ok(v[0]>.25&&v[0]<.5,'.5초면 절반 넘게 돎 '+v[0].toFixed(2));ok(P.ease(a,b,NaN).every(fin)&&P.ease(a,b,-1)[0]===0,'잘못된 시간');}
// ③ 환도의 그림자 토막: 발은 발밑에, 머리는 눕는 쪽으로 밀린다
{const w=make(),g=hwando();w.scene.add(g);w.tick();const m=w.mesh();ok(!!m,'그림자 판이 생김');ok(m.visible,'보임');const U=m.material.uniforms,c=U.uN.value;ok(c>=10&&c<=16,'토막 수 '+c);
 const A=U.uP.value.slice(0,c).map(v=>v.toArray()),Q=U.uQ.value.slice(0,c).map(v=>v.toArray());ok([...A,...Q].flat().every(fin),'숫자가 깨지지 않음');
 near(m.position.x,5,'영웅 발밑 x');near(m.position.z,7,'영웅 발밑 z');ok(m.position.y>0&&m.position.y<.03,'바닥 바로 위 '+m.position.y);near(m.scale.x,.8,'몸 크기를 따름');
 const all=A.flatMap(p=>[[p[0],p[1]],[p[2],p[3]]]);ok(all.some(p=>Math.hypot(p[0]+.12-B[0]*.04,p[1]-.05-B[1]*.04)<.02),'왼발은 제자리');ok(all.some(p=>Math.hypot(p[0]-B[0]*1.55,p[1]-B[1]*1.55)<.15),'머리는 1.55배 밀림');
 const [cx,cz,hx,hz]=U.uBox.value.toArray();ok(A.every((p,i)=>[[p[0],p[1]],[p[2],p[3]]].every(([x,z])=>Math.abs(x-cx)<=hx+1e-6-(Q[i][0]+Q[i][1])*.99&&Math.abs(z-cz)<=hz+1e-6-(Q[i][0]+Q[i][1])*.99)),'번진 자락까지 판 안에 든다(네모로 잘리지 않게)');
 ok(hx*hz*4<6,'판이 화면을 넓게 덮지 않음 '+(hx*hz*4).toFixed(2));eq(m.layers.mask,4,'몸과 같은 겹');eq(m.renderOrder,-12,'고리 위, 몸 아래');ok(m.userData.r451&&m.userData.r1055Skip,'국지 조명·수묵이 건드리지 않음');eq(m.frustumCulled,false,'화면 끝에서 사라지지 않음');ok(m.material.transparent&&!m.material.depthWrite&&m.material.depthTest,'벽 뒤에 가려지고 깊이를 남기지 않음');}
// ④ 몸이 옅어지거나 누우면 함께 옅어지고, 없어지면 숨는다
{const w=make(),g=hwando();w.scene.add(g);w.tick();const m=w.mesh(),a=()=>m.material.uniforms.uA.value;near(a(),1,'서 있을 때');g.skin.material.opacity=.4;w.tick();near(a(),.4,'몸이 옅어진 만큼');g.visible=false;w.tick();eq(m.visible,false,'몸이 숨으면 그림자도');g.visible=true;g.skin.material.opacity=1;w.tick();eq(m.visible,true,'다시 보임');w.scene.remove(g);w.tick();eq(m.visible,false,'몸이 없으면 숨음');eq(w.scene.children.filter(c=>c.name==='r4051-floor-shade').length<=1,true,'판은 하나');}
{const w=make({lie:1}),g=hwando();w.scene.add(g);w.tick();const m=w.mesh();ok(!m||!m.visible||m.material.uniforms.uA.value<.01,'누운 몸은 R1582 가 맡음(두 벌이 되지 않게)');}
{const w=make({lie:.5}),g=hwando();w.scene.add(g);w.tick();near(w.mesh().material.uniforms.uA.value,.5,'무너지는 동안 넘겨줌');}
// ⑤ 등불이 있으면 환도와 R1600 영웅 모두 따라 돈다. 영웅 몸은 고치지 않고 빛 방향만 넣는다
{const shade={light:Object.freeze([B[0],B[1]])},w=make({actor:{look:{shade}},lights:[lamp(3,7)]});w.tick(1/60,240);ok(shade.light[0]>.3&&Math.abs(shade.light[1])<.35,'왼쪽 등불 → 오른쪽으로 '+shade.light);w.L.lights=[lamp(7,7)];w.tick(1/60,240);ok(shade.light[0]<-.1,'오른쪽 등불 → 왼쪽으로 '+shade.light);w.api.set(false);w.tick();near(shade.light[0],B[0],'끄면 예전 방향');near(shade.light[1],B[1],'끄면 예전 방향 y');}
{const w=make({lights:[lamp(3,7)]}),g=hwando();w.scene.add(g);w.tick(1/60,240);const a=w.mesh().material.uniforms.uP.value.slice(0,16).map(v=>v.x);ok(Math.max(...a)>.45,'환도의 머리 그림자가 오른쪽으로 '+Math.max(...a).toFixed(2));}
{const shade={light:[0,0]},w=make({actor:{look:{shade}},lights:[lamp(3,7)],stage:true});w.tick(1/60,240);near(shade.light[0],B[0],'보스 무대에서는 무대가 제 그림자를 드리우므로 예전 방향');}
{const shade={light:[0,0]},w=make({actor:{look:{shade}},lights:[lamp(3,7)]});w.tick();ok(shade.light[0]>.3,'처음 들어선 방에서는 돌아가는 모습 없이 바로 제 방향 '+shade.light[0]);w.L.lights=[lamp(7,7)];w.sb.room={id:'b'};w.tick();ok(shade.light[0]<-.1,'방을 옮기면 바로');}
{const shade={light:[0,0]},w=make({actor:{look:{shade}},lights:[lamp(3,7)],stage:'sleep'});w.tick(1/60,240);ok(shade.light[0]>.3,'보스가 깨기 전 잠든 무대에서는 등불을 따른다 '+shade.light[0]);}
{const w=make(),g=hwando({drop:['r1313-hwando-weapon']});w.scene.add(g);w.tick();const a=w.mesh().material.uniforms.uN.value,o=hwando(),s=o.getObjectByName('r1313-hwando-weapon');g.children[0].add(s);w.tick(1/60,20);ok(w.mesh().material.uniforms.uN.value===a+2,'나중에 붙은 칼도 드리운다 '+a+' → '+w.mesh().material.uniforms.uN.value);}
{const U={uMax:{value:.6}},shade={light:[0,0],cast:.34,mesh:{material:{uniforms:U}}},w=make({actor:{look:{shade}}});w.tick();const q=hwando();w.scene.add(q);w.tick();const H=w.mesh().material.uniforms;eq(shade.cast,H.uCast.value,'모든 영웅의 진하기가 같다');ok(shade.cast>=.5&&shade.cast<=.7,'읽히되 구멍처럼 까맣지 않게 '+shade.cast);eq(U.uMax.value,H.uMax.value,'진하기 한도도 같다');w.api.set(false);w.tick();eq(shade.cast,.34,'끄면 예전 진하기');eq(U.uMax.value,.6,'끄면 예전 한도');}
// ⑥ 끔·없음·고장: 그림은 나가고 판은 숨는다
for(const [nm,o] of [['끔',{ls:{'storyworld.r4051.heroShadow':'off'}}]]){const w=make(o),g=hwando();w.scene.add(g);w.tick();ok(!w.mesh()||!w.mesh().visible,nm+' 이면 안 그림');}
for(const [nm,o] of [['R451 없음',{r451:false}],['등불 고장',{lights:'bad'}],['등불 목록이 비정상',{lights:null}]]){const w=make(o),g=hwando();w.scene.add(g);w.tick(1/60,5);ok(w.mesh()?.visible,nm+' 이어도 기본 방향으로 그림');eq(w.gl.render(w.scene,{}),7,nm+' 렌더 값');}
for(const drop of [['Head_Hood'],['r1313-hwando-weapon'],Object.keys(POSE)]){const w=make(),g=hwando({drop});w.scene.add(g);w.tick(1/60,3);ok(w.renders.length===3,'뼈가 없어도 그림은 나감 '+drop.length);const m=w.mesh();ok(!m||!m.visible||[...m.material.uniforms.uP.value].every(v=>v.toArray().every(fin)),'뼈가 없어도 숫자가 깨지지 않음');}
{const w=make(),g=hwando();g.skin.parent.children[0].matrixWorld.elements[12]=NaN;w.scene.add(g);w.tick();ok(!w.mesh()||!w.mesh().visible||w.mesh().material.uniforms.uP.value.every(v=>v.toArray().every(fin)),'뼈 자리가 깨지면 그리지 않음');}
// ⑦ 드는 값: 등불 목록은 드문드문 읽고, 같은 장면의 여러 겹 그리기에서 한 번만 계산한다. 난수를 쓰지 않는다
{const w=make({lights:[lamp(3,7)]});w.scene.add(hwando());w.tick(1/60,120);ok(w.calls()<=22,'2초에 등불 목록 '+w.calls()+'번');const u=w.api.inspect().stats.fits;w.gl.render(w.scene,{});w.gl.render(w.scene,{});eq(w.api.inspect().stats.fits,u,'같은 장면에서 다시 계산하지 않음');const other=new O('other');w.gl.render(other,{});eq(other.children.length,0,'다른 장면에는 손대지 않음');eq(w.rolls(),0,'게임 난수를 쓰지 않음');eq(w.api.inspect().stats.errors,0,'오류 없음');}
{const w=make(),a=w.api;vm.runInContext(src,w.sb);eq(w.win.__STORYWORLD_HERO_SHADOW_R4051__,a,'두 번 실어도 하나');a.set(false);eq(w.ls['storyworld.r4051.heroShadow'],'off','끔이 저장됨');}
// ⑧ 몹 그림자는 만들지 않는다(사용자 2026-11-01 "떠다니는 몬스터 아니면 그림자 없애")
{const w=make(),m=new O('r1410-mob3d:e1');w.scene.add(m);w.tick(1/60,3);ok(!w.mesh()||!w.mesh().visible,'몹만 있으면 그림자 없음');}
// ⑨ 연결
{const h=rd('runtime-text/index.html'),ROOT=path.join(R,'..'),tag=f=>h.indexOf('<script src="./'+f+'"></script>');ok(fs.existsSync(path.join(R,'runtime-text',NAME))&&rd('runtime-text/'+NAME)===src,'원본 = 사본');ok(tag(NAME)>tag('hero-motion-r1600.js')&&tag(NAME)>tag('hwando-motion-r1581.js')&&tag('hero-motion-r1600.js')>0,'태그 순서');
 ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('r96/qa/r4050/r4051-cpu-check.cjs'),'CI 에서 돎');ok(fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8').includes(NAME),'공개 검사 목록');}
console.log(`R4051 cpu-check ${fail?'FAIL':'OK'} ${n-fail}/${n}`);process.exit(fail?1:0);
