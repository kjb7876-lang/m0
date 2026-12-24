// R1631 그림 받기 다시 하기 — CPU 검사(화면 검증 아님).
//  증상: 눈 내리는 골목(S05-4)·불탄 거리(S05-6) 사진에 빌려 온 원래 지역의 쪽마루와 판벽이 보였다(#1588 심사 셋째 자료).
//  재현: 바닥 그림의 첫 요청 하나만 끊으면 R118 은 다시 받지 않아, 나갔다 들어와도 게임을 끌 때까지 원래 바닥이 남는다(헤드리스 크로미움, r1631-retry.txt).
//  깔개·기둥 덩어리를 받는 R1620 pic() 도 같은 꼴이다. 엔진의 그림 받기(addImage)는 원래 세 번까지 다시 받는다.
'use strict';
const {fs,path,vm,SRC,world,engine,rd}=Object.assign({},require('../r1620/lib.cjs'));
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,400)));};
// 손으로 돌리는 시계와 그림: load(i)·fail(i) 로 i 번째 요청의 결말을 정한다
function net(){const reqs=[],timers=[];let now=0;class Image{set src(v){this._src=v;reqs.push(this);}get src(){return this._src;}}
 return{reqs,timers,Image,setTimeout:(f,ms)=>{timers.push({f,at:now+ms,ms});return timers.length;},clearTimeout(){},pass(ms){const end=now+ms;for(;;){const t=timers.filter(t=>!t.done&&t.at<=end).sort((a,b)=>a.at-b.at)[0];if(!t)break;now=t.at;t.done=true;t.f();}now=end;},load:i=>reqs[i].onload(),fail:i=>reqs[i].onerror()};}

// ---- R118 바닥·벽 ----------------------------------------------------------------------------------------
const code=rd(path.join(SRC,'world-tiles-r118.js'));
function tiles(clock=true){const q=net(),raf=[],sb={console,Math,JSON,Set,Map,WeakMap,Object,Array,Number,String,Boolean,Error,Promise,Date,isFinite};
 const T={CanvasTexture:class{constructor(c){this.image=c;this.userData={};}},SRGBColorSpace:'srgb',LinearMipmapLinearFilter:1,LinearFilter:2,RepeatWrapping:3},mat=()=>({map:null,color:{setHex(h){this.hex=h;}}});
 class R{constructor(){this.T=T;this.renderer={capabilities:{getMaxAnisotropy:()=>4}};this.spatialResources=new Set();this.fresh();}fresh(){this.stoneMaterial=mat();this.wallMaterial=mat();this.backgroundMaterial=mat();}createSpatial(){return{ok:true};}clearScene(){this.fresh();return 1;}}
 Object.assign(sb,{Image:q.Image,document:{createElement:()=>({getContext:()=>({drawImage(){}})}),getElementById:()=>null},localStorage:{getItem:()=>null,setItem(){}},requestAnimationFrame:f=>raf.push(f),StoryPhase1:{ThreeRenderer:R}});if(clock){sb.setTimeout=q.setTimeout;sb.clearTimeout=q.clearTimeout;}
 sb.window=sb;const mk=id=>({id,layer:'STORY',exploration:{surface:{art:{path:'a-'+id+'.png',r55PhysicalUV:true}}}});sb.makeRoom=id=>mk(id);sb.enterRegion=async()=>true;sb.restoreSave=async()=>true;sb.world={};sb.room=mk('none');
 vm.createContext(sb);vm.runInContext(code,sb);const X=sb.__STORYWORLD_TILES_R118__,r=new R();
 return{q,X,r,enter(id){r.clearScene();const m=sb.makeRoom(id);sb.room=m;r.createSpatial({},m.exploration.surface.art);return m;},look:()=>r.r118TileLook||null,painted:()=>!!r.stoneMaterial.map?.userData?.r118Tile&&!!r.wallMaterial.map?.userData?.r118Tile,stats:()=>X.inspect().stats};}
{const e=tiles();e.enter('ep1b04');e.q.load(0);ok('바닥: 한 번에 받으면 요청은 하나, 바로 입힌다(정상 경로)',e.q.reqs.length===1&&e.painted()&&e.look()==='kitchen'&&!e.stats().errors&&!e.q.timers.length,[e.q.reqs.length,e.look()]);
 e.enter('dist01');e.q.load(1);e.enter('ep1b04');ok('바닥: 받아 둔 그림은 다시 받지 않고 곧바로 입힌다(회귀)',e.q.reqs.length===2&&e.painted()&&e.look()==='kitchen',e.q.reqs.length);}
{const e=tiles();e.enter('ep1b04');e.q.fail(0);ok('바닥: 끊긴 순간에는 원래 바닥이고 아직 입히지 않았다',!e.painted()&&e.look()===null);e.q.pass(0);ok('바닥: 끊기자마자 몰아서 다시 부르지 않는다',e.q.reqs.length===1);
 e.q.pass(2000);ok('바닥: 2초 안에 같은 그림을 다시 받는다',e.q.reqs.length===2&&e.q.reqs[1].src===e.q.reqs[0].src,e.q.reqs.map(r=>r.src));if(e.q.reqs[1])e.q.load(1);
 ok('바닥: 다시 받은 그림이 나가지 않아도 그 자리에서 입혀진다',e.painted()&&e.look()==='kitchen',e.look());ok('바닥: 되살아난 끊김은 오류로 세지 않는다',e.stats().errors===0,e.stats());}
{const e=tiles();e.enter('ep1b04');let i=0;for(;i<12;i++){if(!e.q.reqs[i])break;e.q.fail(i);e.q.pass(60000);}
 ok('경계: 끝까지 안 오면 세 번에서 여섯 번 사이로 부르고 멈춘다(끝없이 부르지 않는다)',e.q.reqs.length>=3&&e.q.reqs.length<=6,e.q.reqs.length);ok('경계: 포기했을 때 오류는 한 번만 남는다',e.stats().errors===1&&/kitchen/.test(e.X.inspect().lastError||''),e.stats());
 const gap=e.q.timers.map(t=>t.ms);ok('경계: 기다리는 시간은 갈수록 길고 모두 합쳐 30초 안쪽',gap.length>=2&&gap.every((g,k)=>!k||g>gap[k-1])&&gap.reduce((a,b)=>a+b,0)<=30000,gap);
 const m=e.q.reqs.length;e.enter('ep1b04');ok('바닥: 포기한 뒤라도 구역에 다시 들어가면 새로 받는다',e.q.reqs.length===m+1,[m,e.q.reqs.length]);if(e.q.reqs[m])e.q.load(m);ok('바닥: 그때 받아지면 제 바닥이 된다',e.painted()&&e.look()==='kitchen',e.look());}
{const e=tiles();e.enter('ep1b04');e.q.fail(0);e.enter('ep1b04');ok('경계: 기다리는 사이 다시 들어가도 요청이 겹치지 않는다',e.q.reqs.length<=2,e.q.reqs.length);e.q.pass(60000);ok('경계: 결말을 기다리는 요청은 언제나 하나',e.q.reqs.length===2,e.q.reqs.length);}
{const e=tiles();e.enter('ep1b04');e.q.fail(0);e.enter('dist01');e.q.pass(2000);for(let i=1;i<e.q.reqs.length;i++)if(/cave/.test(e.q.reqs[i].src))e.q.load(i);const L=e.look();for(let i=1;i<e.q.reqs.length;i++)if(/kitchen/.test(e.q.reqs[i].src))e.q.load(i);
 ok('경계: 떠난 구역의 그림이 늦게 와도 지금 구역의 바닥을 덮지 않는다',L==='cave'&&e.look()==='cave',[L,e.look()]);}
{let err=null;try{const e=tiles(false);e.enter('ep1b04');e.q.fail(0);err=e.stats().errors;}catch(x){err=String(x);}ok('경계: 시계가 없는 환경에서도 터지지 않고 오류로 남긴다',err===1,err);}

// ---- R1620 깔개·기둥 덩어리 --------------------------------------------------------------------------------
{const W=world(),q=net();class V{constructor(){this.set=(...a)=>this;this.setHex=()=>this;this.setScalar=()=>this;this.copy=()=>this;this.getRGB=()=>({r:1,g:1,b:1});this.setRGB=()=>this;}}
 class O{constructor(g,m){this.children=[];this.userData={};this.position=new V();this.layers={set(){}};this.geometry=g;this.material=m;this.name='';}add(...c){this.children.push(...c);}remove(){}}
 const T={Group:class extends O{},Mesh:class extends O{},BufferGeometry:class{constructor(){this.attributes={};}setAttribute(k,a){this.attributes[k]=a;return this;}setIndex(){}addGroup(){}computeVertexNormals(){}computeBoundingSphere(){}},Float32BufferAttribute:class{constructor(a,k){this.array=a;this.itemSize=k;}},BufferAttribute:class{constructor(a,k){this.array=a;this.itemSize=k;}setUsage(){return this;}},MeshBasicMaterial:class{constructor(o){Object.assign(this,o);}},Texture:class{constructor(i){this.image=i;}},Color:V,Vector3:V,DoubleSide:2,FrontSide:0,SRGBColorSpace:'srgb',LinearMipmapLinearFilter:1008,AdditiveBlending:2,DynamicDrawUsage:1};
 const id='sz115-RC-5',e=engine({base:{Image:q.Image,setTimeout:q.setTimeout,clearTimeout:q.clearTimeout}}),L=W.layoutOf(id);q.pass(0);
 const build=()=>{const r=new e.sb.StoryPhase1.ThreeRenderer();r.T=T;r.spatialResources=new Set();e.sb.room={id,layer:'DREAM',props:[],enemies:[],exploration:Object.assign({},L,{surface:{art:{path:'x'}}}),samongR103:L.samongR103,samongR115:{zone:id}};r.createSpatial({}, {path:'x'});return(r.added||[]).filter(o=>o.name==='r1620-block');};
 const M=build(),want=[...new Set(q.reqs.map(r=>r.src))],first=q.reqs.length;ok('깔개·기둥: 그림마다 요청은 하나씩 나간다(정상 경로)',first>=3&&want.length===first&&M.length===4,[first,M.length]);
 q.reqs.slice().forEach((r,i)=>q.fail(i));ok('기둥: 받지 못한 동안에는 원래 벽이 서 있다',M.every(m=>m.visible===false));
 q.pass(2000);ok('깔개·기둥: 끊긴 그림을 모두 2초 안에 다시 받는다',q.reqs.length===first*2&&new Set(q.reqs.slice(first).map(r=>r.src)).size===first,[first,q.reqs.length]);for(let i=first;i<q.reqs.length;i++)q.load(i);
 ok('기둥: 다시 받으면 그 자리에서 나타난다',M.length===4&&M.every(m=>m.visible===true),M.map(m=>m.visible));ok('깔개·기둥: 되살아난 끊김은 오류로 남지 않는다',!e.A.inspect().lastError,e.A.inspect().lastError);}
console.log(bad?'R1631 그림 다시 받기 '+bad+'/'+n+' 실패':'R1631 그림 다시 받기 '+n+'/'+n+' 통과');process.exit(bad?1:0);
