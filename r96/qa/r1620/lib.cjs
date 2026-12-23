// R1620 검사 공용: 사몽 구역 지형(실제 구역 정의·지형 만들기 코드), 실제 엔진 벽 판정, 꾸밈 엔진 모래상자.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R96=path.join(__dirname,'..','..'),ROOT=path.join(R96,'..'),SRC=path.join(R96,'client-source'),RT=path.join(R96,'runtime-text');
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}};
const NAMES={data:'samong-set-r1620-data.js',engine:'samong-set-r1620.js'};
//  장(章)마다 더해지는 자료 묶음: samong-set-r1621-rg.js …
const PACKS=(()=>{try{return fs.readdirSync(SRC).filter(f=>/^samong-set-r16\d\d-(?!data)[a-z0-9]+\.js$/.test(f)).sort();}catch(_){return[];}})();

// ---- 구역 지형 -------------------------------------------------------------------------------
function world(){
 const one={floorRect:[0,0,1,1],wallRect:[0,0,1,1]},atlas={path:'a.webp',width:8,height:8,sha256:'0',styles:{garden:one,domestic:one,clinical:one,forge:one}};
 const sb={console,Math,JSON,Date,Set,Map,WeakMap,WeakSet,Object,Array,Number,String,Boolean,Symbol,Error,Promise,isFinite,performance:{now:()=>0},matchMedia:()=>({matches:false}),setTimeout,clearTimeout,StoryArtR74:{atlases:{materials:atlas}},document:{getElementById:()=>null,querySelector:()=>null,createElement:()=>({style:{}}),head:{appendChild(){}}},localStorage:{getItem:()=>null,setItem(){}}};
 sb.window=sb;vm.createContext(sb);
 for(const f of['samong-text-r103.js','samong-zones-r115-data.js','samong-zones-r115.js','samong-r103.js','samong-wide-r355.js','samong-rooms-r511.js','corner-chests-r1282.js'])vm.runInContext(rd(path.join(SRC,f)),sb,{filename:f});
 const Z=sb.__STORYWORLD_SAMONG_ZONES_R115__,SM=sb.__STORYWORLD_SAMONG_R103__,zones=new Map();
 for(const[k,l]of Object.entries(Z.chapters))for(const z of l)zones.set(z.id,{k,z});
 const eng={window:{},console,performance:{now:()=>0}};vm.createContext(eng);vm.runInContext(rd(path.join(RT,'dist/phase1.js')),eng);
 const wall=eng.window.StoryPhase1.explorationBlocked;
 const layoutOf=id=>{const q=zones.get(id);return q?SM.layoutFor(SM.episodes.findIndex(e=>e.key===q.k),Z.stageOf(q.z),id):null;};
 //  구역 안의 쓰는 자리(꾸밈이 막거나 덮으면 안 되는 곳)
 function marks(id,L=layoutOf(id)){const{z}=zones.get(id),X=L.samongR103||{},out=[];const add=(k,p,r)=>{if(p&&Number.isFinite(p.x+p.y))out.push({k,x:p.x,y:p.y,r});};
  add('입구',L.entry,1);add('출구',X.exit,1);add('저장',X.save,.8);for(const c of X.chests||[])add('상자',c,.8);for(const c of X.landings||[])add('착지',c,1);add('코어',X.core,1.2);
  if(!z.r162Frag)(z.clues||[]).forEach(c=>{const R=z.rooms[c.room];if(R&&c.at)add('단서 '+c.label,{x:R.x+c.at[0],y:R.y+c.at[1]},.7);});
  const S5=sb.__STORYWORLD_SAMONG_ROOMS_R511__;if(S5?.zoneOk(z))for(const q of S5.pick(S5.defInfo(z)))add('기억 조각 '+q.name,{x:q.cx,y:q.cy},1.1);
  const E=L.entry;if(E)add('돌아가는 자리',{x:E.x+1.6,y:E.y},.5);
  return out;}
 //  R1282 구석 상자가 실제로 놓일 자리(막힘 판정에 꾸밈의 막힘 상자까지 넣어서)
 function chests(id,L,blocked){const C=sb.__STORYWORLD_CORNER_CHESTS_R1282__;sb.blocked=blocked;sb.addImage=()=>{};sb.readyImage=()=>({ready:true});const X=L.samongR103||{},r={id,layer:'DREAM',props:[X.exit&&{id:'exit',r74Door:true,...X.exit},...(X.chests||[]).map(c=>({id:'c',chestR103:true,...c}))].filter(Boolean),enemies:[],exploration:L,samongR103:L.samongR103,samongR115:{zone:id}};sb.room=r;try{C.place(r);}catch(_){}
  return r.props.filter(p=>p.cornerChestR1282).map(p=>({k:'구석 상자',x:p.x,y:p.y,r:.7}));}
 return{sb,Z,SM,zones,layoutOf,marks,chests,wall};}

// ---- 꾸밈 엔진 모래상자(실제 게임 전역의 최소 흉내) -------------------------------------------------
function engine({pref=null,data=true,packs=true,base={},ready=p=>/chest/.test(p)}={}){
 const log={props:[],raw:[],ground:[],drawn:[],frames:[],strokes:0,asked:[],draws:0,seen:null};
 const sb={console,Math,JSON,Date,Set,Map,WeakMap,WeakSet,Object,Array,Number,String,Boolean,Symbol,Error,Promise,isFinite,W:1280,H:720,zoom:1,time:0,cam:{x:15,y:15},player:{x:15,y:22,hp:10},room:null,
  localStorage:{getItem:k=>k==='storyworld.r1620.set'?pref:null,setItem(){}},document:{readyState:'complete',addEventListener(){}},Image:class{},
  project(x,y){return{x:640+(x-sb.cam.x-(y-sb.cam.y))*34*sb.zoom,y:360+(x-sb.cam.x+y-sb.cam.y)*17*sb.zoom};},
  ctx:{save(){},restore(){this.moved=false;},beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},stroke(){log.strokes++;},translate(){this.moved=true;},scale(){},rotate(){},arc(){},ellipse(){},createRadialGradient(){const g={moved:!!this.moved,n:0,last:1,addColorStop(u,c){g.n++;if(u===1)g.last=Number((/,\s*([\d.]+)\)$/.exec(c)||[,1])[1]);}};return g;},fill(){/* 실제 기록기는 번지는 빛을 호(arc) 칠로 받지 않는다(2026-12-23 실측) → 네모 칠만 센다 */},fillRect(){const g=this.fillStyle;if(g&&g.addColorStop)log.ground.push({owner:log.owner,placed:g.moved,stops:g.n,last:g.last,drawnBefore:log.drawn.length});},scope(o,f){log.owner=o;const r=f();log.owner=null;return r;}},
  drawAssetFrame3(p,f,x,y,h,o){log.frames.push({path:p,rect:f.assetFrame.sourceRect.slice(),x,y,h,o,owner:log.owner});},
  readyImage:p=>ready(p)?{image:{}}:null,ensureImages(l){log.asked.push(...l);return Promise.resolve();},
  drawProp(p){log.props.push(p.id);log.raw.push(p);log.drawn.push({id:p.id,path:p.path,height:p.height,...(p.samongR103?{samongR103:p.samongR103}:{})});},
  draw(){log.draws++;log.seen=sb.room.props.map(p=>p.id||p.r1620);log.stains=(sb.room.r299Decals||[]).length;for(const p of sb.room.props)sb.drawProp(p);return'drawn';},
  blocked:(x,y,r,w)=>x<0||y<0,tick(){sb.time+=.5;return'tick';},
  __STORYWORLD_TILES_R118__:{regions:{}},...base};
 sb.window=sb;sb.StoryPhase1={ThreeRenderer:class{createSpatial(){this.spatialRoot={add:g=>{(this.added||(this.added=[])).push(g);}};return'spatial';}}};
 vm.createContext(sb);
 if(data)vm.runInContext(rd(path.join(SRC,NAMES.data)),sb,{filename:NAMES.data});
 if(data&&packs)for(const f of PACKS)vm.runInContext(rd(path.join(SRC,f)),sb,{filename:f});
 vm.runInContext(rd(path.join(SRC,NAMES.engine)),sb,{filename:NAMES.engine});
 return{sb,log,A:sb.__STORYWORLD_SAMONG_SET_R1620__};}

function webp(file){let b;try{b=fs.readFileSync(file);}catch(_){return null;}if(b.toString('latin1',0,4)!=='RIFF')return null;const t=b.toString('latin1',12,16);
 if(t==='VP8 ')return[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff,b.length];
 if(t==='VP8L'){const v=b.readUInt32LE(21);return[(v&0x3fff)+1,((v>>14)&0x3fff)+1,b.length];}
 if(t==='VP8X')return[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1,b.length];return null;}
module.exports={fs,path,vm,R96,ROOT,SRC,RT,rd,NAMES,PACKS,world,engine,webp};
