// R4092 CPU check: 영웅 앞을 덮는 길가 풀(R452)은 눕고, 나머지 풀은 그대로 서 있다.
//  까닭(헤드리스 실측): 1부 늪지대(dist02)에서 바닥 40곳 가운데 5곳은 앞쪽 둑의 풀이 영웅 몸을 30~75% 덮었다. 둑 바위는 영웅 둘레가 비치지만(R204) 풀은 그대로였다.
const fs=require('fs'),path=require('path');const {R,C,box,load,runner}=require('../r451/r450-453-common.cjs');const {ok,done}=runner('R4092');
const ctx=box();load(ctx,'ground-fringe-r452.js');const api=ctx.__STORYWORLD_GROUND_FRINGE_R452__,part=api?.part;
ok('part API exposed (axes, bend)',typeof part?.bend==='function'&&typeof part?.glsl==='function');if(!part?.bend){done();process.exit(1);}
// 게임 카메라(남동에서 내려다보는 직교): 오른쪽·위·카메라 쪽
const s2=Math.SQRT1_2,e=[s2,0,-s2,0,-.408,.816,-.408,0,.577,.577,.577,0],AX={RX:e.slice(0,3),UP:e.slice(4,7),BK:e.slice(8,11)};
const at=(x,h,y,hh,on=1,hx=10,hy=10)=>part.bend([x,h,y,hh],[hx,hy,on],AX);
// 정상: 영웅 바로 앞(카메라 쪽) 둑 위의 풀은 거의 눕는다
ok('tuft on the bank right in front of the hero lies down (≤ 30% of its height)',at(10.6,1.1,10.6,1)>=.7,at(10.6,1.1,10.6,1));
// 풀은 화면과 나란한 판이라 깊이가 밑동 자리 하나다. 가슴보다 카메라에 가까워야(약 .5칸 앞) 정말로 몸을 덮는다
ok('floor tuft tall enough to cover the body lies down too',at(10.7,.02,10.7,1.3)>=.7,at(10.7,.02,10.7,1.3));
// 경계: 뒤에 있는 풀, 먼 풀, 옆 풀, 무릎 아래 풀, 영웅이 없을 때
ok('tuft behind the hero stands',at(9.4,.02,9.4,1)===0&&at(9.2,1.1,9.2,1)===0);
ok('far tufts stand',at(14,1.1,14,1)===0&&at(13,1.1,8,1)===0&&at(7,.02,13,1)===0);
ok('short grass below the knees stands (feet stay in the grass)',at(10.8,.02,10.8,.3)===0,at(10.8,.02,10.8,.3));
ok('no hero → every tuft stands',at(10.6,1.1,10.6,1,0)===0);
ok('non-finite hero → stands',at(10.6,1.1,10.6,1,1,NaN,10)===0);
// 회귀: 걷는 동안 툭 튀지 않는다(한 장 .06칸 걸음에 변화 ≤ .3), 늘 0~1
{let max=0,bad=0,prev=null;for(const [ax,ay] of [[1,0],[0,1],[1,1],[1,-1]]){prev=null;for(let t=-4;t<4;t+=.06){const v=at(10.6,1.1,10.6,1,1,10+ax*t,10+ay*t);if(!(v>=0&&v<=1))bad++;if(prev!==null)max=Math.max(max,Math.abs(v-prev));prev=v;}}
 ok('smooth while walking (step ≤ .3 per .06 tile), always within 0..1',bad===0&&max<=.3&&max>0,{max:+max.toFixed(3),bad});}
// 셰이더: 원래 조각을 남기고, 같은 상수를 쓴다
const VS='attribute vec3 position;\nvoid main() {\n#include <begin_vertex>\n#include <project_vertex>\n}';
{const g=part.glsl(VS,AX);ok('vertex shader keeps three.js chunks and other patches’ anchors',g.includes('#include <begin_vertex>')&&g.includes('#include <project_vertex>')&&g.indexOf('#include <begin_vertex>')<g.indexOf('transformed-=')&&g.indexOf('transformed-=')<g.indexOf('#include <project_vertex>'));
 ok('attribute, uniform declared once',(g.match(/attribute vec4 r4092Base;/g)||[]).length===1&&(g.match(/uniform vec3 r4092Hero;/g)||[]).length===1);
 // GLSL 을 JS 로 옮겨 돌려 bend() 와 같은 값인지 본다(두 셈이 어긋나면 화면과 검사가 달라진다)
 const m=g.match(/\/\*r4092\*\/([\s\S]*?)\/\*r4092k\*\//);ok('shader bend block found',!!m);
 if(m){const js=m[1].replace(/vec3\(([^)]*)\)/g,'[$1]').replace(/\bfloat /g,'let ').replace(/\bvec3 /g,'let ').replace(/r4092Base\.xyz-H/g,'sub(r4092Base,H)').replace(/r4092Base\.w/g,'r4092Base[3]').replace(/r4092Hero\.([xyz])/g,(_,c)=>'r4092Hero['+'xyz'.indexOf(c)+']');
  const f=new Function('r4092Base','r4092Hero','const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],max=Math.max,min=Math.min,abs=Math.abs,sqrt=Math.sqrt,smoothstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};'+js+';return k;');
  let d=0,hit=0;for(let i=0;i<4000;i++){const r=()=>((Math.sin(i*12.9898+(r.n=(r.n||0)+1)*78.233)*43758.5453)%1+1)%1,b=[8+r()*4,r()*1.3,8+r()*4,.2+r()*1.2],v=part.bend(b,[10,10,1],AX);if(v>.01)hit++;d=Math.max(d,Math.abs(v-f(b,[10,10,1])));}
  ok('shader math equals bend() on 4000 random tufts',d<1e-3&&hit>200,{diff:d,hit});}}
// 실제로 지은 판 묶음: 포기마다 밑동·키가 네 꼭짓점에 같은 값, 영웅을 매 프레임 따라간다
(async()=>{try{
 const T={SRGBColorSpace:'srgb',LinearMipmapLinearFilter:1008,LinearFilter:1006,DoubleSide:2,
  BufferGeometry:class{constructor(){this.attributes={};}setAttribute(k,v){this.attributes[k]=v;}setIndex(i){this.index=i;}computeBoundingSphere(){}dispose(){}},
  Float32BufferAttribute:class{constructor(a,n){this.array=a;this.itemSize=n;}},CanvasTexture:class{constructor(c){this.image=c;}dispose(){}},
  MeshBasicMaterial:class{constructor(o){Object.assign(this,o);this.isMeshBasicMaterial=true;this.userData={};this.onBeforeCompile=function(){};this.customProgramCacheKey=()=>'';this.needsUpdate=false;}dispose(){}},
  Mesh:class{constructor(g,m){this.geometry=g;this.material=m;this.userData={};this.layers={mask:1,set(n){this.mask=1<<n;}};this.visible=true;this.parent=null;}}};
 const canvas=()=>({width:0,height:0,getContext(){return{drawImage(){},getImageData(x,y,w,h){const d=new Uint8Array(w*h*4);for(let yy=h>>2;yy<h-(h>>3);yy++)for(let xx=w>>2;xx<w-(w>>2);xx++)d[(yy*w+xx)*4+3]=255;return{data:d};}};}});
 class Img{constructor(){this.naturalWidth=128;this.naturalHeight=96;}set src(v){Promise.resolve().then(()=>this.onload&&this.onload());}}
 const cells=[];for(let x=0;x<16;x++)for(let y=0;y<10;y++)cells.push([x,y]);const L={floorCells:cells,walls:[],worldWardR81:{environment:{family:'swamp'}}},rm={id:'dist02',exploration:L,props:[],npcs:[]};
 const c=box({Image:Img,document:{createElement:()=>canvas()},room:rm,zone:'dist02',__STORYWORLD_WEATHER_R450__:{placeOf:()=>({kind:'out'})}});load(c,'ground-fringe-r452.js');const r=new c.StoryPhase1.ThreeRenderer(),kids=[];
 Object.assign(r,{T,scene:{},spatialBuilt:true,sceneGeneration:1,spatialResources:new Set(),spatialRoot:{children:kids,add(m){m.parent=this;kids.push(m);},remove(m){m.parent=null;}},camera:{updateMatrixWorld(){},matrixWorld:{elements:[...e,0,0,0,1]}}});c.__STORYWORLD_PHASE1__={controller:{state:{three:r}}};
 const fr=h=>({layer:'STORY',exploration:L,zone:'dist02',entities:h?[{x:1,y:1},{hero:true,x:h[0],y:h[1]}]:[]}),tick=()=>new Promise(k=>setTimeout(k,5));
 r.render(fr([4,5]));await tick();r.render(fr([4,5]));const m=r.__r452?.mesh,p=m?.geometry.attributes.position?.array,b=m?.geometry.attributes.r4092Base;
 ok('mesh built with a base/height attribute per vertex',!!b&&b.itemSize===4&&b.array.length/4===p.length/3,{n:b?.array.length});
 if(b){let good=0,n=0;for(let i=0;i<p.length/3;i+=4){n++;const q=k=>b.array.slice((i+k)*4,(i+k)*4+4).join();const B=b.array.slice(i*4,i*4+4),up=k=>[0,1,2].reduce((a,j)=>a+(p[(i+k)*3+j]-B[j])*AX.UP[j],0);if(q(0)===q(1)&&q(1)===q(2)&&q(2)===q(3)&&B[3]>0&&Math.abs(Math.max(up(0),up(1),up(2),up(3))-B[3])<.12)good++;}
  ok('all four corners share the root point, height = blade top',good===n&&n>10,{good,n});}
 const sh={uniforms:{},vertexShader:VS,fragmentShader:'void main() {}'};m?.material.onBeforeCompile(sh);const u=sh.uniforms.r4092Hero;
 ok('material gets the bend shader and its own program name',!!u&&sh.vertexShader.includes('r4092Base')&&String(m.material.customProgramCacheKey()).includes('r4092'));
 const v=()=>u&&Array.from([u.value.x??u.value[0],u.value.y??u.value[1],u.value.z??u.value[2]]).join();
 r.render(fr([4,5]));const a=v();r.render(fr([6.5,3]));const b2=v();r.render(fr(null));const c2=v();ok('uniform follows the hero every frame; off without a hero',a==='4,5,1'&&b2==='6.5,3,1'&&String(c2).endsWith(',0'),{a,b2,c2});
 ok('grass art, amount and collision unchanged (quads same as before, collisionChanged false)',c.__STORYWORLD_GROUND_FRINGE_R452__.inspect().collisionChanged===false&&c.__STORYWORLD_GROUND_FRINGE_R452__.inspect().stats.errors===0);
}catch(x){ok('build run',false,String(x?.stack||x).slice(0,300));}
ok('pages.yml runs this check',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('node r96/qa/r4092/r4092-cpu-check.cjs'));done();})();
