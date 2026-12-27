// R2806 죽음 연출(R2781)의 결함 둘: ① 영웅과 겹쳐 옅게 그려지던 몹이 그 자리에서 죽으면 재로 흩어지지 않던 것 ② 부조 인형의 실제 키와 떠 있던 높이를 읽지 못해 모두 1.7m 사람처럼 무너지던 것.
//  실제 파일 둘(mob-3d-hf-r1410.js 의 animate·fadeBody·create 가 만드는 card 꼴, mob-ash-death-r2781.js)을 vm 에서 이어 돌린다. 화면은 따로(헤드리스), GPU 실기기는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),rd=p=>fs.readFileSync(path.join(R,'client-source',p),'utf8');
let bad=0,n=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL '+m);}},near=(a,b,e,m)=>ok(Math.abs(a-b)<=e,m+' '+a+'/'+b);
class V3{constructor(x=0,y=0,z=0){this.set(x,y,z);}set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}applyMatrix4(){return this;}}
class V4{constructor(...v){this.set(...v);}set(x=0,y=0,z=0,w=0){Object.assign(this,{x,y,z,w});return this;}}
class Attr{constructor(a,s){this.array=a;this.itemSize=s;}setUsage(){}addUpdateRange(){}clearUpdateRanges(){}}
class Mat{constructor(){this.userData={};this.opacity=1;this.disposed=0;}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString();}clone(){const c=new Mat();c.opacity=this.opacity;c.userData=JSON.parse(JSON.stringify(this.userData));return c;}dispose(){this.disposed++;}}
const T3={Vector3:V3,Vector4:V4,BufferAttribute:Attr,BufferGeometry:class{constructor(){this.attributes={};}setAttribute(k,a){this.attributes[k]=a;}},ShaderMaterial:class{constructor(o){Object.assign(this,o);}},Texture:class{},Points:class{constructor(g,m){this.geometry=g;this.material=m;this.layers={};}removeFromParent(){}}};
/** 소스에서 이름 붙은 함수 하나를 통째로 꺼낸다 */
const cut=(s,name)=>{const a=s.indexOf('\nfunction '+name+'(')+1;if(!a)throw Error('함수 없음 '+name);const e=s.slice(a+1).search(/\n(?=function |const |let |\/\/ |\/\*\*)/);return s.slice(a,a+1+e);};
function make(){const win={};win.window=win;win.__STORYWORLD_WALK_PACE_R2380__={flinch:()=>0};win.__STORYWORLD_BOSS_LIFE_R1484__={apply:()=>0};win.__STORYWORLD_PHASE1__={controller:{state:{three:{T:T3,scene:{add(o){o.parent=this;}},renderer:{domElement:{height:720}}}}}};
 const sb={window:win,localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,setInterval:()=>0,console,time:0,settings:{},room:{id:'dist04'},player:{x:0,y:0},zoom:1,project:(x,y)=>({x,y}),ctx:{commands:[],save(){},restore(){},drawImage(){}},readyImage:p=>({image:{naturalWidth:1024,src:p}}),ensureImage:()=>null,drawBurnDeath3(){},Math,Number,Object,Array,Map,Set,WeakMap,JSON,Float32Array};
 vm.createContext(sb);vm.runInContext(rd('mob-ash-death-r2781.js'),sb);
 const src=rd('mob-3d-hf-r1410.js');sb.stub=new Proxy({},{has:(_,k)=>typeof k==='string'&&!(k in sb)&&!['undefined','NaN','Infinity','isNaN','Error'].includes(k)&&!own.has(k),get:(_,k)=>k===Symbol.unscopables?undefined:k==='choosePose'?(i,e,dead)=>dead?'death':'idle':k==='LOOP'?new Set(['idle','walk']):/^[A-Z_0-9]+$/.test(k)?({FADE:.12,YAW_RATE:8,DEATH_HOLD:1.7,CAM_YAW:Math.PI/4}[k]??{}):()=>undefined});
 const own=new Set(['animate','fadeBody','fadeLevel','seeLevel','FADE_OUT']);const line=k=>src.match(new RegExp('^const [^\\n]*\\b'+k+'=[^\\n]*$','m'))[0];
 vm.runInContext('with(stub){(function(){'+[line('FADE_OUT'),line('seeLevel'),cut(src,'fadeBody'),cut(src,'animate')].join('\n')+'\nwindow.go=animate;})();}',sb);return {sb,win};}
/** r1410 create() 가 만드는 꼴 그대로: i.card 에는 키(h)와 떠 있던 높이(bot)가 없고 마디의 userData.card 에만 있다 */
function mob({h=1.7,bot=0,card=true,mats=1}={}){const M=Array.from({length:mats},()=>new Mat()),L={},g={position:{x:3,y:0,z:2},rotation:{y:0},scale:{x:1,y:1,z:1},layers:{mask:4},addEventListener(k,f){(L[k]??=[]).push(f);},removeEventListener(k,f){L[k]=(L[k]||[]).filter(q=>q!==f);}};
 const meshes=M.map(m=>({isMesh:true,visible:true,material:m,userData:{},matrixWorld:{},skeleton:{boneInverses:[{elements:[1,0,0]}]},geometry:{attributes:{position:{count:50}}},getVertexPosition(k,v){return v.set(0,h*(k%10)/9,0);}})),bones=[],rest=[];
 for(let r=0;r<7;r++)for(let c=0;c<5;c++){const p=[-.4+c*.2,-.05+r*h/6,0];rest.push(p);bones.push({isBone:true,name:'g'+String(r*5+c).padStart(2,'0'),position:new V3(...p)});}
 const act=()=>({a:{enabled:true,time:0,setEffectiveWeight(){},reset(){}},clip:{duration:1.5}});
 const i={id:'m1',kind:'x',g,meshes,w:{},pose:'idle',poseT:0,yaw:0,model:{traverse(f){meshes.forEach(f);bones.forEach(f);}},actions:{idle:act(),walk:act(),attack:act(),hit:act(),death:act()},mixer:{update(){bones.forEach((b,k)=>b.position.set(...rest[k]));}}};
 if(card)i.card={sets:{},by:{},node:{userData:{card:{h,bot}}},list:{},view:{v:'S',m:1,off:0},art:'0'};return {i,M,meshes,bones,L};}
const amount=m=>{const s={uniforms:{},vertexShader:'void main(){}',fragmentShader:'void main(){}'};m.onBeforeCompile(s,null);return Object.values(s.uniforms).map(u=>u.value).find(v=>v instanceof V4)?.x;};
/** t0 까지 alpha 로 살아 있다가 죽어서 t1 까지 */
function run(o,name,alpha,t1){const w=make(),b=mob(o),e={id:'m1',name,x:3,y:2,hp:5},P=w.win.__STORYWORLD_BOSS_LIFE_R1484__;const at=(t,dead,a)=>{w.sb.time=t;if(dead){e.hp=0;e.deadAt??=t;b.i.deadAt??=t;}P.apply(b.i,e,dead,t);w.win.go(b.i,e,dead,t,a);P.apply(b.i,e,dead,t);};
 for(let t=0;t<.5;t+=1/60)at(t,false,alpha);const live=b.meshes.map(m=>m.material);for(let t=.5;t<.5+t1;t+=1/60)at(t,true,alpha);return {...b,w,at,e,live};}
// ① 겹친 채 죽기: 부조 인형은 겹치면 옅은 복사본을 쓴다. 죽으면 어느 쪽이든 똑같이 흩어져야 한다
for(const a of [1,.96,.5,.3]){const q=run({mats:2},'되살아난 방패동료',a,1.1);ok(a>=.97||q.live[0]!==q.M[0],'겹쳐 있을 때 옅은 복사본 '+a);for(const m of q.meshes){ok(m.material!==q.M[0],'죽는 몸은 제 복사본');near(amount(m.material)??-1,amount(run({mats:1},'되살아난 방패동료',1,1.1).meshes[0].material),1e-6,'투명도 '+a+' 로 겹친 채 죽어도 재로 흩어짐');near(m.material.opacity,1,1e-6,'흩어지는 몸은 옅지 않음 '+a);}}
{const q=run({card:false},'되살아난 방패동료',.5,1.1);ok(amount(q.meshes[0].material)>.05,'입체 몸도 흩어짐');}
// 끝: 마지막 순간에 옅어지고, 사라지면 원래 재질로 돌아가며 만든 복사본은 놓아 준다. 다시 일어나도 원래 재질
{const q=run({},'되살아난 방패동료',.5,1.65);ok(q.meshes[0].material.opacity<.5,'마지막에 옅어짐 '+q.meshes[0].material.opacity);const last=q.meshes[0].material;q.e.hp=5;delete q.e.deadAt;delete q.i.deadAt;for(let t=2.2;t<2.4;t+=1/60)q.at(t,false,1);ok(q.meshes[0].material===q.M[0],'다시 일어나면 원래 재질');ok(last.disposed===1,'복사본을 놓아 줌');ok(q.M[0].disposed===0,'함께 쓰는 재질은 그대로');near(q.M[0].opacity,1,1e-9,'함께 쓰는 재질의 투명도');}
// ② 키와 떠 있던 높이: 무너진 자리가 그 몸의 실제 값으로 셈한 것과 같다(1.7m 사람으로 뭉뚱그리지 않는다)
for(const [name,h,bot,style] of [['허공에 멈춘 요요',1.345,.185,'thing'],['되살아난 방패동료',1.7,0,'human'],['검은 사냥개',1.05,0,'beast'],['높은 석상',2.2,0,'human'],['떠 있는 등',.9,.12,'thing']]){const q=run({h,bot},name,1,.8),F=q.w.win.__STORYWORLD_ASH_DEATH_R2781__.fold,now=q.w.sb.time-q.i.deadAt;
 const want=F(style,0,-.05+4*h/6,h,bot,now,-1),alt=F(style,0,-.05+4*h/6,h,bot,now,1),p=q.bones[22].position;near(p.y,want[1],.002,name+' 무너진 높이');ok(Math.min(Math.abs(p.x-want[0]),Math.abs(p.x-alt[0]))<.002,name+' 무너진 쪽 '+p.x);}
{const w=run({h:undefined,bot:undefined},'되살아난 방패동료',1,.8);ok(w.bones.every(b=>Number.isFinite(b.position.y)),'키를 모르는 인형도 숫자');}
console.log(bad?`R2806 cpu-check FAIL ${bad}/${n}`:`R2806 cpu-check PASS ${n}`);process.exit(bad?1:0);
