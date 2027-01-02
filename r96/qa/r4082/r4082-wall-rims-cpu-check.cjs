'use strict';
// R4082 — 벽 윗테두리(R90)를 거의 매 장면 처음부터 다시 만들던 것.
//  까닭: R98 은 '야외'로 적힌 지역의 벽 가장자리 띠(r83-masonry…)를 장면을 지을 때마다 끄고, R1740 은 지붕을 덮은 지역에서 그리기 직전에 다시 켠다.
//   벽 목록은 그 사이와 다시 보여 주는 장면(R2091)에서 번갈아 읽혀, 띠가 들어왔다 나갔다 하며 테두리 전체를 새로 짓고 그래픽 카드로 다시 보냈다.
//  실제 모듈(story-set-r1740, visual-r90-world)과 R98 의 실제 syncRoof 를 함께 돌린다. SRC_DIR=<옛 client-source> 로 고치기 전 코드를 돌려 볼 수 있다.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ROOT=path.resolve(__dirname,'../..'),REPO=path.resolve(ROOT,'..'),SRC=process.env.SRC_DIR||path.join(ROOT,'client-source');
const read=f=>fs.readFileSync(path.join(SRC,f),'utf8');
let n=0,bad=0;const ok=(name,pass,more)=>{n++;if(!pass)bad++;console.log((pass?'ok   ':'FAIL ')+name+(pass||more===undefined?'':' '+JSON.stringify(more)));};
(async()=>{
 const T=await import(path.join(REPO,'docs/vendor/three/build/three.module.js'));
 const r98=read('world-r98.js'),at=r98.indexOf('function syncRoof('),end=r98.indexOf('function hazeQuad(',at);if(at<0||end<0)throw Error('R98 syncRoof 를 찾지 못함');
 const syncRoof=vm.runInNewContext('const stats={roofHidden:0};'+r98.slice(at,end)+';syncRoof');
 // 한 판: 엔진 → R90 → R98 → (바깥 둘레 판) → R1740 차례로 감싼 실제 모습
 function world({zone='dist06',mode='outdoor',open=true,on=true,cap=true,inner=true}={}){
  class Renderer{
   ensureHospitalRoofsR2(){return'engine';}
   render(){this.ensureHospitalRoofsR2(this.frame);this.pass(2);this.pass(4);}// 지을 때
   show(){this.pass(2);this.pass(4);}// 지은 것을 다시 보여 줄 때(R2091)
   pass(mask){this.camera.layers.mask=mask;this.renderer.render(this.scene,this.camera);}
   clearScene(){this.spatialRoot.clear();}dispose(){}
  }
  const store=new Map(on?[]:[['storyworld.r1740.set','{"on":false}']]),sb={console,Math,JSON,Number,String,Object,Array,Map,Set,WeakMap,WeakSet,Error,Date,Promise,Float32Array,Float64Array,isFinite,parseInt,performance:{now:()=>0},
   localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},document:{readyState:'complete',addEventListener(){},querySelector:()=>null},addEventListener(){},Image:class{},readyImage:()=>({}),ensureImages:()=>Promise.resolve(),
   player:{x:0,y:0,hp:1},time:0,zoom:1,W:1280,H:720,settings:{},project:(x,y)=>({x,y}),__STORYWORLD_TILES_R118__:{regions:{}},drawAssetFrame3:()=>true,drawProp(){},draw(){},blocked:()=>false,tick(){},
   room:{id:zone,layer:'STORY',props:[],enemies:[],exploration:{planR1740:zone,r98Scene:mode&&{mode,open}}}};
  const window=sb.window=sb;sb.StoryPhase1={ThreeRenderer:Renderer,explorationBlocked:()=>false};sb.__STORYWORLD_VISUAL_R90__={prefs:()=>({localLights:false,walls:true,atmosphere:false})};
  vm.createContext(sb);const run=f=>vm.runInContext(read(f),sb,{filename:f});
  run('visual-r90-world.js');
  {const base=Renderer.prototype.ensureHospitalRoofsR2;Renderer.prototype.ensureHospitalRoofsR2=function(frame){const out=base.call(this,frame);syncRoof(this,frame.exploration.r98Scene||null);return out;};}
  const ring=[];{const base=Renderer.prototype.ensureHospitalRoofsR2;Renderer.prototype.ensureHospitalRoofsR2=function(frame){const out=base.call(this,frame);if(this.r100Cap)this.r100Cap.visible=!!frame.exploration.r98Scene?.open;ring.push(!!this.r100Cap?.visible);return out;};}// R100 뚜껑, R1332·R1335 는 뚜껑이 보일 때만 둘레를 깐다
  for(const f of fs.readdirSync(SRC).filter(f=>/^story-set-r1740-.+\.js$/.test(f)).sort())run(f);run('boss-rooms-r1741.js');run('story-set-r1740.js');
  const r=new Renderer();r.T=T;r.scene=new T.Scene();r.camera=new T.PerspectiveCamera();r.spatialRoot=new T.Group();r.scene.add(r.spatialRoot);r.wallRows=new Map();r.floorRows=new Map();r.backdropRows=new Map();r.commands={rows:new Map()};
  r.projection={width:1280,height:720,zoom:1,worldToScreen:(x,y)=>({x,y})};
  const box=(name,w,h,d,x,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial());m.name=name;m.position.set(x,h/2,z);m.layers.set(2);r.spatialRoot.add(m);return m;};
  for(let i=0;i<6;i++)r.wallRows.set('w'+i,{mesh:box('r219-wall:'+i,i&1?.24:4,2.85,i&1?4:.24,i*3,i*2)});
  r.perimeterMeshR83=box('r83-masonry-boundary-bevel-and-fascia',30,2.85,.6,8,-4);r.hospitalRoofMeshR2=box('hospital-r2-solid-roof-caps',6,.1,6,40,40);if(cap)r.r100Cap=box('r100-hedge-top',2,.1,2,50,50);
  const seen=[],tone=()=>{if(r.camera.layers.mask===4)window.__STORYWORLD_STORY_SET_R1740__.tone(r);};// R323 이 벽을 그리기 직전에 부른다. 타이머로 끼어들어 R90 의 안쪽에도 바깥쪽에도 설 수 있다
  r.renderer={domElement:{width:1280,height:720},render(){if(inner)tone();if(r.camera.layers.mask===4)seen.push({band:r.perimeterMeshR83?.visible,roof:r.hospitalRoofMeshR2?.visible,cap:r.r100Cap?.visible,trim:r.r90WallTrim,edges:r.r90WallTrim?.userData.counts.edges});}};
  r.frame={layer:'STORY',zone,time:1,entities:[{hero:true,x:0,y:0}],props:[],commands:[],settings:{},exploration:sb.room.exploration};
  const rims=window.__STORYWORLD_SPATIAL_R90__,set=window.__STORYWORLD_STORY_SET_R1740__;
  // R90 은 지금 그리는 장면(r90Frame)이 있을 때만 일한다 → 다시 보여 주는 장면도 같은 값을 쓴다
  const play=k=>{for(let i=0;i<k;i++){r.render(r.frame);if(!inner&&!r.__outer){r.__outer=true;const gl=r.renderer.render;r.renderer.render=function(...a){tone();return gl.apply(this,a);};}r.r90Frame=r.frame;try{r.show();}finally{r.r90Frame=null;}}};
  return{r,seen,ring,rims,set,play,builds:()=>rims.inspect().stats.wallBuilds,errors:()=>[rims.inspect().stats.errors,set.inspect().stats.errors,rims.inspect().lastError||set.inspect().lastError]};
 }
 // 1) 지붕을 덮은 모든 지역: 스무 장면(지음 + 다시 보임) 동안 테두리는 한 번만 짓는다
 const list=Object.keys(world().set.roofs),rows=list.map(zone=>{const w=world({zone});w.play(20);return{zone,builds:w.builds(),err:w.errors()};});
 ok('지붕을 덮은 지역이 서른 곳 이상 있다(검사가 비어 있지 않다)',list.length>=30&&['dist06','u204','kair03'].every(z=>list.includes(z)),list.length);
 ok('지붕을 덮은 지역 모두: 벽이 그대로면 벽 윗테두리를 한 번만 만든다',rows.every(q=>q.builds===1),rows.filter(q=>q.builds!==1).map(q=>q.zone+' '+q.builds+'번').slice(0,6));
 ok('오류가 없다',rows.every(q=>!q.err[0]&&!q.err[1]),rows.find(q=>q.err[0]||q.err[1]));
 // 2) 그려지는 모습: 띠·지붕은 늘 보이고 이끼 뚜껑은 겹치지 않으며, 테두리는 장면마다 같은 것(띠의 윗선 포함)
 {const w=world();w.play(12);const S=w.seen;ok('그리는 순간마다 띠와 지붕이 보이고 이끼 뚜껑은 안 보인다',S.length===24&&S.every(q=>q.band&&q.roof&&!q.cap),S.find(q=>!q.band||!q.roof||q.cap));
  ok('모든 장면이 같은 테두리 한 벌을 쓴다(장면마다 생겼다 사라지지 않는다)',new Set(S.map(q=>q.trim)).size===1&&new Set(S.map(q=>q.edges)).size===1,[...new Set(S.map(q=>q.edges))]);
  const only=world({zone:'dist01'});only.play(2);ok('띠의 윗선도 테두리에 든다(띠가 안 보이는 지역보다 선이 많다)',S.at(-1).edges>only.seen.at(-1).edges,[S.at(-1).edges,only.seen.at(-1).edges]);
  ok('이끼 뚜껑을 보고 까는 바깥 둘레 판(R1332·R1335)은 예전처럼 뚜껑이 보일 때의 값을 받는다',w.ring.length===12&&w.ring.every(Boolean),w.ring);}
 {const w=world({inner:false});w.play(1);const b0=w.builds();w.play(20);ok('R323 이 R90 의 바깥쪽에 끼어든 경우에도 더 만들지 않는다',w.builds()-b0<=1,w.builds()-b0);}
 // 3) 손대면 안 되는 곳
 {const w=world({zone:'dist01'});w.play(6);ok('지붕을 안 덮는 야외 지역: R98 이 끈 띠와 지붕은 그대로 꺼져 있다',w.seen.every(q=>!q.band&&!q.roof&&q.cap)&&w.builds()===1,w.seen[0]);}
 {const w=world({on:false});w.play(6);ok('꾸밈(R1740)을 끄면 띠도 지붕도 켜지 않는다',w.seen.every(q=>!q.band&&!q.roof),w.seen[0]);}
 {const w=world({mode:'mixed',open:true});w.play(6);ok('혼합 지역(띠는 원래 보임)도 한 번만 만들고 지붕이 보인다',w.builds()===1&&w.seen.every(q=>q.band&&q.roof),[w.builds(),w.seen[0]]);}
 {const w=world({mode:null});w.play(6);ok('실내로 적힌 지역도 한 번만 만든다',w.builds()===1&&w.seen.every(q=>q.band&&q.roof),[w.builds(),w.seen[0]]);}
 {const w=world({cap:false});w.r.spatialRoot.remove(w.r.perimeterMeshR83);w.r.perimeterMeshR83=null;w.play(4);ok('띠나 뚜껑이 아직 없어도 멈추지 않는다',!w.errors()[0]&&!w.errors()[1]&&w.seen.length===8,w.errors());}
 {const w=world();w.r.hospitalRoofMeshR2=null;w.play(4);ok('지붕이 아직 없으면 띠도 건드리지 않는다(예전과 같음)',!w.errors()[1]&&w.seen.every(q=>!q.band),w.seen[0]);}
 // 4) 벽이 정말 바뀌면 다시 만든다
 {const w=world();w.play(8);const b0=w.builds(),e0=w.seen.at(-1).edges,m=w.r.wallRows.get('w5').mesh;w.r.wallRows.delete('w5');w.r.spatialRoot.remove(m);w.play(8);const b1=w.builds(),e1=w.seen.at(-1).edges;ok('벽 하나가 나가면 꼭 한 번 다시 만들고 선이 줄어든다',b1-b0===1&&e1<e0,[b0,b1,e0,e1]);
  w.r.spatialRoot.add(m);w.r.wallRows.set('w5',{mesh:m});w.play(8);ok('그 벽이 돌아오면 한 번 더 만들고 처음과 같아진다',w.builds()-b1===1&&w.seen.at(-1).edges===e0,[w.builds()-b1,w.seen.at(-1).edges,e0]);}
 {const w=world();w.play(3);w.r.ensureHospitalRoofsR2(w.r.frame);ok('엔진이 지붕을 챙긴 바로 뒤에 이미 띠와 지붕이 켜져 있다(사이에 읽어도 같은 값)',w.r.perimeterMeshR83.visible&&w.r.hospitalRoofMeshR2.visible);
  ok('원래 함수의 답을 그대로 돌려준다',w.r.ensureHospitalRoofsR2(w.r.frame)==='engine');}
 console.log((bad?'실패 '+bad+'개 / ':'모두 통과 ')+n+'개');process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
