// R1705 한 장면을 세 번에 나눠 그리는 일(dist/phase1.js ThreeRenderer) — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  ① 늘 꺼져 있는 빛(R35 뒤로 세기 0)이 가운데 차례에만 들어 있어, 차례마다 빛의 수가 바뀌고 빛 받는 재질(3D 영웅)이 장면마다 셰이더를 다시 골랐다
//  ② 그림 조각은 움직이지 않는데(늘 제자리 행렬) 장면마다 네 번씩 모든 조각의 행렬을 다시 곱했다
//  빛의 합과 모든 물체의 자리는 그대로여야 한다.
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');
const R=path.join(__dirname,'..','..'),PHASE=process.env.PHASE1||path.join(R,'runtime-text','dist','phase1.js');
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});

(async()=>{
const three=await import(pathToFileURL(path.join(R,'hospital-three-pc','site','vendor','three','build','three.module.js')).href);
const element=()=>({style:{},children:[],width:0,height:0,appendChild(){},remove(){},addEventListener(){},removeEventListener(){},getContext:()=>({fillRect(){},clearRect(){},drawImage(){}})});
// Three.js 가 render() 첫머리에서 하는 일: 행렬을 새로 하고, 카메라 층에 보이는 빛을 모은다
const passes=[];let hook=null;
class WebGLRenderer{constructor(){this.shadowMap={};this.info={render:{calls:0},memory:{geometries:0,textures:0}};this.capabilities={getMaxAnisotropy:()=>8};}
  setClearColor(){}setPixelRatio(){}setSize(){}clear(){}clearDepth(){}dispose(){}
  render(scene,camera){hook?.(passes.length,scene);if(scene.matrixWorldAutoUpdate===true)scene.updateMatrixWorld();if(camera.parent===null&&camera.matrixWorldAutoUpdate===true)camera.updateMatrixWorld();
    const lights=[];(function gather(o){if(o.visible===false)return;if(o.layers.test(camera.layers)&&o.isLight)lights.push({type:o.type,power:o.intensity});for(const c of o.children)gather(c);})(scene);passes.push({lights,layer:camera.layers.mask});}}
const w={},box=vm.createContext({window:w,document:{createElement:element},console,performance:{now:()=>0},Float32Array,Float64Array});vm.runInContext(fs.readFileSync(PHASE,'utf8'),box);const P=w.StoryPhase1;
const projection=new P.Projection(),canvas={...element(),getContext:()=>({})};
const renderer=new P.ThreeRenderer({...three,WebGLRenderer},{canvas,projection,loadImage:()=>new Promise(()=>{}),loadDescriptor:async()=>({}),readChunkState:()=>null,createLabelRoot:element});
const pen=new P.DrawCommands({canvas:{},makeCanvas:()=>({})}),images=Array.from({length:5},(_,i)=>({width:64,height:96,src:`body${i}.webp`})),COUNT=300;
const draw=f=>{pen.reset(1);for(let i=0;i<COUNT;i++)pen.scope({kind:i%3?'effect':'enemy',id:'p:'+i,x:10+i%9,y:12+i%7},()=>{pen.save();pen.translate(100+(i*37)%1000+f,80+(i*53)%500);if(i%4)pen.drawImage(images[i%5],-20,-40,40,60);else{pen.fillStyle='#8899aa';pen.beginPath();pen.arc(0,0,12,0,Math.PI*2);pen.fill();}pen.restore();});return pen.commands;};
const frame=f=>({ready:true,map:{},layer:'STORY',zone:'kair03',hero:'hwando',settings:{lowFx:false},viewport:{width:1280,height:720,dpr:1},projection:{width:1280,height:720,zoom:1,camX:15,camY:15,tile:34},entities:[],exploration:{entrance:{x:15,y:15}},commands:draw(f)});
renderer.render(frame(0));

{const hash=p=>{const n={};for(const l of p.lights)n[l.type]=(n[l.type]||0)+1;return JSON.stringify(Object.entries(n).sort());};
 ok('한 장면은 층마다 한 번씩 세 번 그린다(기준)',passes.length===3&&passes.map(p=>p.layer).join()==='2,4,8',passes.map(p=>p.layer));
 ok('일의 양: 세 번 모두 빛의 종류와 수가 같다(바뀌면 빛 받는 재질이 셰이더를 다시 고른다)',new Set(passes.map(hash)).size===1,passes.map(hash));
 ok('일의 양: 세기가 0인 빛은 계산에 넣지 않는다',passes.every(p=>p.lights.every(l=>l.power>0)),passes.map(p=>p.lights));
 const total=p=>p.lights.reduce((s,l)=>s+l.power,0);ok('빛의 합은 그대로다(해 1.7 + 둘레빛 .9)',passes.every(p=>Math.abs(total(p)-2.6)<1e-9),passes.map(total));
 renderer.render(frame(1));renderer.clearScene();renderer.render(frame(2));ok('지역을 바꾼 뒤에도 같다',passes.every(p=>Math.abs(total(p)-2.6)<1e-9)&&new Set(passes.map(hash)).size===1);
}
{// 행렬
 const T=three,group=new T.Group(),arm=new T.Group(),hand=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial());arm.add(hand);group.add(arm);arm.position.set(0,1,0);hand.position.set(.5,0,0);renderer.spatialRoot.add(group);
 // 모든 물체의 자리를 처음부터 다시 셈한 값과 견준다
 const truth=(o,parent,bad)=>{const m=new T.Matrix4().compose(o.position,o.quaternion,o.scale);if(parent)m.premultiply(parent);if(!m.equals(o.matrixWorld))bad.push(o.name||o.type);for(const c of o.children)truth(c,m,bad);return bad;};
 const bad=[];let multiplied=0;const real=T.Matrix4.prototype.multiplyMatrices;T.Matrix4.prototype.multiplyMatrices=function(...a){multiplied++;return real.apply(this,a);};
 const seen=[];hook=(i,scene)=>{group.position.x=i*.37;group.rotation.y=i*.2;arm.rotation.x=i*.11;seen.push(scene);};
 const after=WebGLRenderer.prototype.render;WebGLRenderer.prototype.render=function(scene,camera){after.call(this,scene,camera);const n=multiplied;bad.push(...truth(scene,null,[]));multiplied=n;};
 let worst=0;for(let f=3;f<13;f++){multiplied=0;renderer.render(frame(f));worst=Math.max(worst,multiplied);}
 T.Matrix4.prototype.multiplyMatrices=real;WebGLRenderer.prototype.render=after;hook=null;
 ok('세 번 모두 모든 물체(조각·움직이는 3D 몸과 그 팔다리)의 자리가 처음부터 셈한 값과 같다',seen.length===30&&!bad.length,bad.slice(0,5));
 ok(`일의 양: 조각 ${COUNT}개가 있어도 행렬 곱셈이 장면마다 60번을 넘지 않는다`,renderer.commands.rows.size===COUNT&&worst<=60,[renderer.commands.rows.size,worst]);
 const later=new T.Group();later.position.set(3,0,0);renderer.scene.add(later);renderer.render(frame(20));ok('나중에 장면에 바로 넣은 물체도 자리를 잡는다',later.matrixWorld.elements[12]===3);
}
const failed=checks.filter(c=>!c.pass);for(const c of checks)console.log((c.pass?'ok   ':'FAIL ')+c.name+(c.pass||c.detail===undefined?'':' '+JSON.stringify(c.detail).slice(0,500)));
console.log('R1705 CPU '+(checks.length-failed.length)+'/'+checks.length);process.exitCode=failed.length?1:0;
})().catch(e=>{console.error(e);process.exit(1);});
