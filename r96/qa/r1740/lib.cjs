// R1740 검사 공용: 실제 모듈을 작은 가짜 전역에서 돌려 구역 배치·꾸밈 자료를 읽는다(브라우저·GPU 아님).
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'..','..'),ROOT=path.resolve(R,'..');
const src=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
const packs=()=>fs.readdirSync(path.join(R,'client-source')).filter(f=>/^story-set-r1740-.+\.js$/.test(f)).sort();
// 사몽 구역 배치(엔딩 M 구역 포함): R162 재구성까지 켠 실제 값
function samong(){
 const atlas={path:'a.webp',width:8,height:8,sha256:'0',styles:Object.fromEntries(['garden','domestic','clinical','forge'].map(k=>[k,{floorRect:[0,0,1,1],wallRect:[0,0,1,1]}]))};
 const sb={console,Math,JSON,Date,Set,Map,WeakMap,Object,Array,Number,String,Boolean,Symbol,Error,performance:{now:()=>0},matchMedia:()=>({matches:false}),setTimeout,clearTimeout,StoryArtR74:{atlases:{materials:atlas}},
  document:{getElementById:()=>null,querySelector:()=>null,createElement:()=>({style:{}}),head:{appendChild(){}}},localStorage:{getItem:()=>null,setItem(){}}};
 sb.window=sb;vm.createContext(sb);
 for(const f of['samong-text-r103.js','samong-zones-r115-data.js','samong-zones-r115.js','samong-wide-r355.js','samong-r103.js'])vm.runInContext(src(f),sb,{filename:f});// R355: 구역을 넓힌 실제 크기
 const SM=sb.__STORYWORLD_SAMONG_R103__,Z=sb.__STORYWORLD_SAMONG_ZONES_R115__;
 return{sb,SM,Z,layout(id){for(const[k,l]of Object.entries(Z.chapters)){const z=l.find(z=>z.id===id);if(z)return{z,L:SM.layoutFor(SM.episodes.findIndex(e=>e.key===k),Z.stageOf(z),id)};}return null;}};}
// 막다른 방 상자 자리(R1282 실제 함수)
function corner(){const sb={console,Math,JSON,Number,String,Object,Array,Map,Set,WeakMap,WeakSet,Error,isFinite,localStorage:{getItem:()=>null,setItem(){}},started:false,modal:null,loading:false,time:0,player:{x:0,y:0},room:null,regionById:{},readyImage:()=>null,addImage(){},toast(){},blocked:()=>false,VFX:{},interact(){},tick(){}};
 sb.window=sb;vm.createContext(sb);vm.runInContext(src('corner-chests-r1282.js'),sb);return sb.__STORYWORLD_CORNER_CHESTS_R1282__;}
// 꾸밈 틀(story-set-r1740.js) + 자료 묶음. o.off: 끔, o.packs: 자료 파일 이름(기본 전부) 또는 자료 객체
function engine(o={}){const store=new Map(o.off?[['storyworld.r1740.set','{"on":false}']]:[]),calls={draw:0,prop:[],frames:[],scopes:[]};
 const sb={console,Math,JSON,Number,String,Object,Array,Map,Set,WeakMap,WeakSet,Error,Date,Promise,isFinite,parseInt,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},
  document:{readyState:'complete',addEventListener(){}},addEventListener(){},Image:class{},readyImage:()=>({}),ensureImages:()=>Promise.resolve(),
  room:null,player:{x:0,y:0,hp:1},time:0,zoom:1,W:1280,H:720,settings:{},project:(x,y)=>({x:640+(x-y)*34,y:300+(x+y)*17}),
  __STORYWORLD_TILES_R118__:{regions:{}},drawAssetFrame3:(p,f,x,y,h,op)=>{calls.frames.push({p,f,x,y,h,op});return true;}};
 sb.ctx={scope(s,fn){calls.scopes.push(s);return fn();}};
 sb.drawProp=p=>calls.prop.push(p.id);let late=null;sb.draw=()=>{calls.draw++;if(late)late();calls.props=sb.room?.props?.map(p=>p.id);if(o.throwDraw)throw Error('draw');for(const p of sb.room?.props||[])sb.drawProp(p);};sb.blocked=()=>false;sb.tick=()=>'tick';
 sb.window=sb;vm.createContext(sb);
 if(Array.isArray(o.packs)&&typeof o.packs[0]==='object')sb.__STORYWORLD_STORY_SET_PACKS_R1740__=o.packs;else for(const f of o.packs||packs())vm.runInContext(src(f),sb,{filename:f});
 vm.runInContext(src('boss-rooms-r1741.js'),sb,{filename:'boss-rooms-r1741.js'});// R1741: 실제 화면과 같은 차례(보스방 물건 자리)
 if(o.pre)o.pre(sb);vm.runInContext(src('story-set-r1740.js'),sb,{filename:'story-set-r1740.js'});
 return{sb,calls,store,late:f=>{late=f;},A:sb.__STORYWORLD_STORY_SET_R1740__};}
const cellSet=L=>new Set(L.floorCells.map(c=>Array.isArray(c)?c[0]+':'+c[1]:c.x+':'+c.y));
// 반 칸 격자 걷기: 바닥 밖·막힌 네모(반지름 r)를 피해 갈 수 있는 자리
function walk(cells,boxes,from,r=.3){const on=(x,y)=>{for(const[a,b]of[[-r,-r],[r,-r],[-r,r],[r,r]])if(!cells.has(Math.floor(x+a)+':'+Math.floor(y+b)))return false;for(const b of boxes)if(x>b[0]-r&&x<b[2]+r&&y>b[1]-r&&y<b[3]+r)return false;return true;};
 const k=(i,j)=>i*8192+j,seen=new Set(),q=[];let s=null;for(let d=0;d<4&&!s;d++)for(let j=-d;j<=d&&!s;j++)for(let i=-d;i<=d&&!s;i++){const a=Math.round(from.x*2)+i,b=Math.round(from.y*2)+j;if(on(a/2,b/2))s=[a,b];}
 if(!s)return{at:()=>false,n:0};seen.add(k(...s));q.push(s);for(let h=0;h<q.length;h++){const[i,j]=q[h];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=k(i+a,j+b);if(!seen.has(n)&&on((i+a)/2,(j+b)/2)){seen.add(n);q.push([i+a,j+b]);}}}
 return{n:seen.size,at:(p,d=1.2)=>{for(let j=Math.ceil((p.y-d)*2);j<=(p.y+d)*2;j++)for(let i=Math.ceil((p.x-d)*2);i<=(p.x+d)*2;i++)if(seen.has(k(i,j))&&Math.hypot(i/2-p.x,j/2-p.y)<=d)return true;return false;}};}
// 바닥 둘레를 곧은 토막으로 묶는다(바닥은 늘 가는 쪽의 오른편)
function outline(cells){const S=new Set(cells.map(c=>c[0]+':'+c[1])),h=(x,y)=>S.has(x+':'+y),E=new Map(),add=(a,b)=>{const k=a.join();(E.get(k)||E.set(k,[]).get(k)).push(b);};
 for(const[x,y]of cells){if(!h(x,y-1))add([x,y],[x+1,y]);if(!h(x+1,y))add([x+1,y],[x+1,y+1]);if(!h(x,y+1))add([x+1,y+1],[x,y+1]);if(!h(x-1,y))add([x,y+1],[x,y]);}
 const out=[];while(E.size){const k0=E.keys().next().value,P=[k0.split(',').map(Number)];let k=k0,d=null;do{const L=E.get(k),a=P[P.length-1];let i=L.length>1&&d?L.findIndex(b=>d[0]*(b[1]-a[1])-d[1]*(b[0]-a[0])>0):0;if(i<0)i=0;const b=L.splice(i,1)[0];if(!L.length)E.delete(k);d=[b[0]-a[0],b[1]-a[1]];P.push(b);k=b.join();}while(k!==k0&&E.get(k));
  const g=[];for(let i=1;i<P.length;i++){const e=[P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]],s=g[g.length-1];if(s&&s.d[0]===e[0]&&s.d[1]===e[1])s.n++;else g.push({d:e,n:1,p:P[i-1]});}
  if(g.length>1&&g[0].d.join()===g[g.length-1].d.join()){const b=g.pop();g[0].n+=b.n;g[0].p=b.p;}out.push(g);}return out;}
// 톱니: 왼쪽·오른쪽으로 번갈아 꺾이며 이웃한 두 토막 가운데 하나는 한 칸, 다른 하나는 두 칸 이하인 줄. 꺾임이 min 번 넘게 이어진 것만 [자리,꺾임 수]
function teeth(cells,min=4){const out=[];for(const g of outline(cells)){const n=g.length,t=i=>{const a=g[i%n].d,b=g[(i+1)%n].d;return a[0]*b[1]-a[1]*b[0];},ok=i=>t(i)===-t(i+1)&&Math.min(g[(i+1)%n].n,g[(i+2)%n].n)===1&&Math.max(g[(i+1)%n].n,g[(i+2)%n].n)<=2;
  let s=0;while(s<n&&ok(s))s++;if(s===n){out.push([g[0].p,n]);continue;}for(let i=s+1,c=0;i<=s+n;i++){if(ok(i))c++;else{if(c>=min)out.push([g[(i-c+1)%n].p,c]);c=0;}}}return out;}
module.exports={R,ROOT,src,packs,samong,corner,engine,cellSet,walk,outline,teeth};
