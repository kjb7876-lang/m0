/* R1740 카이로노미콘 제 바닥·벽이 옛 회로 벽(R930)에 덮이지 않는다.
 *  원인: R930 은 R118 표가 생기는 것을 50ms 마다 기다렸다가 제 줄을 쓰고, 벽만 바꾸는 지역은 그림이 도착한 뒤 벽을 다시 칠한다 → 어느 쪽이 늦게 오느냐에 따라 새 그림이 덮였다.
 *  여기서는 R930 원본 파일을 빈 창에 올려 두 차례(먼저·나중)를 모두 겪게 한다. */
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
let pass=0,total=0;const ok=(n,c,x)=>{total++;if(c){pass++;console.log('ok  ',n);}else console.log('FAIL',n,x===undefined?'':':: '+JSON.stringify(x));};
const SRC=fs.readFileSync(path.join(R,'client-source','kairo-tech-r930.js'),'utf8');
const FULL=['kair01','kair02','kair04','kair06','kair07','kair08'],WALL=['kair03','kair05','kair09','kair10'],MY='assets/r1740/tiles/';
function boot({mine=[],late=false,storage={}}){// mine: 새 그림 줄을 가진 지역, late: R118 표가 스크립트 뒤에 생김
 const jobs=[],images=[];class Tex{constructor(){this.repeat={set(){}};this.userData={};}}
 const regions={};for(const id of [...FULL,...WALL])regions[id]={file:'old',dir:'assets/r118/tiles/',floor:0x111111,wall:0x222222};
 const put=()=>{for(const id of mine)regions[id]={file:'p5-'+id,dir:MY,floor:0xffffff,wall:0xffffff};};
 class C{createSpatial(){this.stoneMaterial={};this.wallMaterial={map:'mine',color:{setHex(){}}};return true;}}
 const ctx={console,JSON,Object,Array,Map,Set,Math,String,Number,Error,RegExp,Date,WeakMap,WeakSet,
  setInterval:f=>{jobs.push(f);return jobs.length-1;},clearInterval:i=>{jobs[i]=null;},setTimeout:f=>{jobs.push(()=>f());return 0;},requestAnimationFrame:f=>0,
  localStorage:{getItem:k=>storage[k]??null,setItem(){}},
  Image:class{set src(v){this._s=v;images.push(this);}get src(){return this._s;}},
  document:{createElement:()=>({getContext:()=>({drawImage(){}})}),addEventListener(){}},room:null};
 ctx.window=ctx;ctx.StoryPhase1={ThreeRenderer:C};ctx.__T={CanvasTexture:Tex};
 if(!late){put();ctx.__STORYWORLD_TILES_R118__={regions};}
 vm.createContext(ctx);vm.runInContext(SRC,ctx,{filename:'kairo-tech-r930.js'});
 if(late){put();ctx.__STORYWORLD_TILES_R118__={regions};}
 const spin=()=>{for(let k=0;k<4;k++)for(const f of [...jobs])if(f)f();};spin();
 const enter=(id,arrive='late')=>{ctx.room={id,layer:'STORY',exploration:{surface:{art:{}}},props:[]};vm.runInContext('room=window.room',ctx);const r=new C();r.T={CanvasTexture:Tex,SRGBColorSpace:1,RepeatWrapping:1};if(arrive==='early')for(const im of images)im.onload?.();r.createSpatial({}, {});for(const im of images)im.onload?.();return r;};
 return{regions,enter,ctx};}
for(const late of[false,true]){const w=late?'R118 표가 나중에 생겨도':'R118 표가 먼저 있어도';
 const all=boot({mine:[...FULL,...WALL],late});
 for(const id of[...FULL,...WALL]){const q=all.regions[id];ok(`${id} ${w} 새 바닥·벽 줄이 그대로`,q.dir===MY&&q.file==='p5-'+id&&q.floor!=null&&q.wall!=null,q);}
 for(const id of WALL)for(const a of['early','late']){const r=all.enter(id,a);ok(`${id} ${w} 옛 벽 그림이 ${a==='late'?'늦게':'먼저'} 와도 새 벽을 덮지 않는다`,r.wallMaterial.map==='mine',{map:typeof r.wallMaterial.map,wall:r.r930Wall});}}
// 회귀: 새 그림이 없으면(꾸밈을 끈 사람) R930 은 예전 그대로 일한다
const none=boot({mine:[],late:true});
for(const id of FULL)ok(`${id} 새 그림이 꺼져 있으면 예전 회로 바닥·벽`,/r930/.test(none.regions[id].dir)&&/^kc-/.test(none.regions[id].file),none.regions[id]);
for(const id of WALL){ok(`${id} 새 그림이 꺼져 있으면 벽 줄은 비운다`,none.regions[id].wall==null&&none.regions[id].r930WallOnly===true,none.regions[id]);const r=none.enter(id);ok(`${id} 새 그림이 꺼져 있으면 예전 회로 벽을 칠한다`,r.wallMaterial.map!=='mine'&&r.r930Wall==='kc-deck',r.r930Wall);}
const some=boot({mine:['kair05'],late:true});
ok('한 지역만 새 그림이면 그 지역만 비켜 준다',some.regions.kair05.dir===MY&&some.enter('kair05').wallMaterial.map==='mine'&&some.enter('kair09').r930Wall==='kc-deck');
const off=boot({mine:[],late:true,storage:{'storyworld.r930.kairo':'0'}});
ok('R930 을 끄면 아무것도 안 바꾼다',off.regions.kair01.file==='old'&&off.regions.kair05.wall===0x222222);
console.log(`R1740 kairo walls cpu: ${pass}/${total} passed`);process.exit(pass===total?0:1);
