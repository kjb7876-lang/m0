'use strict';
// R1510c CPU 검사(Gemini 161번 보고 재현): 완전 3D 탑에서 본진 영웅 묶음이 안 보일 때 hostStep 이 restore() 를
// 매 프레임 불러 탑 영웅 몸 빛(emissive)이 지워지던 것, 탑을 나갈 때 탑 장식·빛이 남던 것, 끄기 때 양쪽 정리.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const src=fs.readFileSync(path.join(R,'runtime-text','hero-ascend-r1510.js'),'utf8');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
// 아주 작은 three 흉내(1단계 = 몸 빛만이라 Group·Color 만 쓰임)
class Obj{constructor(){this.children=[];this.parent=null;this.visible=true;this.userData={};this.position={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;}};this.rotation={y:0};this.scale={y:1};this.layers={mask:1};}
 add(o){o.parent=this;this.children.push(o);}remove(o){this.children=this.children.filter(x=>x!==o);o.parent=null;}removeFromParent(){if(this.parent)this.parent.remove(this);}
 traverse(f){f(this);for(const c of this.children)c.traverse(f);}}
class Col{constructor(h){this.h=h||0;}setHex(h){this.h=h;}getHex(){return this.h;}}
const V2=()=>({x:0,y:0,set(x,y){this.x=x;this.y=y;}});
class Tex{constructor(){this.repeat=V2();this.offset=V2();}clone(){return new Tex();}dispose(){}}
class Spr extends Obj{constructor(m){super();this.material=m;this.center=V2();this.scale={x:1,y:1,set(x,y){this.x=x;this.y=y;}};}}
const T={Group:class extends Obj{},Color:Col,TextureLoader:class{load(){return new Tex();}},SpriteMaterial:class{constructor(o){Object.assign(this,o);}dispose(){}},Sprite:Spr,ClampToEdgeWrapping:1};
const mat=base=>({emissive:new Col(base),emissiveIntensity:.05});
function mesh(m){const o=new Obj();o.isMesh=true;o.material=m;return o;}
const rafs=[];let towerOn=false;
const hostScene=new Obj();const heroG=new Obj();heroG.name='r1305-hwando-3d-shared';const hostMat=mat(0x111111);heroG.add(mesh(hostMat));hostScene.add(heroG);
const g={console,setTimeout:()=>0,requestAnimationFrame:f=>{rafs.push(f);return 1;},performance:{now:()=>clock*1000},localStorage:{v:null,getItem(){return this.v;},setItem(k,v){this.v=v;}},
 settings:{lowFx:false},player:{hero:'hwando'},time:0};
let clock=0;g.window=g;
g.__STORYWORLD_PHASE1__={controller:{state:{three:{scene:hostScene,T,camera:{position:{x:0,y:5,z:5}}}}}};
g.__STORYWORLD_TOWER_FULL3D_R1487__={state:()=>({active:towerOn})};
const placed=[];g.__STORYWORLD_TOWER_MOTION_R1503__=Object.freeze({prep(){return null;},place(a){placed.push(a);},post(){},ev(){},strike(){},walk(){},atk(){}});
vm.createContext(g);vm.runInContext(src,g);
const A=g.__STORYWORLD_HERO_ASCEND_R1510__;A.qaStage(1);
const frame=()=>{clock+=1/60;g.time=clock;const f=rafs.splice(0);for(const x of f)x();};
// 본진: 빛 켜짐
for(let i=0;i<5;i++)frame();
ok(hostMat.emissive.getHex()===0xffc648&&hostMat.emissiveIntensity>.05,'본진 영웅 몸 빛 켜짐');
// 완전 3D 탑 들어감: 본진 영웅 묶음은 숨고, 탑 장면에 탑 영웅
towerOn=true;heroG.visible=false;const towerScene=new Obj();const actor={obj:new Obj()};const towerMat=mat(0x222222);actor.obj.add(mesh(towerMat));towerScene.add(actor.obj);
const MO=g.__STORYWORLD_TOWER_MOTION_R1503__;MO.prep(T,actor,'hero',{h:1.75});
for(let i=0;i<5;i++){MO.place(actor,{},clock);frame();}
const st=A.inspect().stats;
ok(towerMat.emissive.getHex()===0xffc648&&towerMat.emissiveIntensity>.1,'완전 3D 탑 영웅 몸 빛이 프레임마다 지워지지 않음 hex='+towerMat.emissive.getHex().toString(16)+' i='+towerMat.emissiveIntensity);
ok(st.restored<=1,'탑 안에서 매 프레임 되돌리기 없음(restored '+st.restored+')');
ok(hostMat.emissive.getHex()===0x111111,'탑 안에서는 본진 영웅 빛은 원래대로');
// 탑 나감
towerOn=false;heroG.visible=true;for(let i=0;i<3;i++)frame();
ok(towerMat.emissive.getHex()===0x222222&&towerMat.emissiveIntensity===.05,'탑을 나가면 탑 영웅 빛 되돌림');
ok(!towerScene.children.some(o=>o.name==='r1510-ascend'),'탑을 나가면 탑 장식 치움');
ok(hostMat.emissive.getHex()===0xffc648,'본진으로 돌아오면 바로 다시 빛(1초 기다림 없음)');
// 끄기
A.set(false);A.qaStage(null);for(let i=0;i<3;i++)frame();
ok(hostMat.emissive.getHex()===0x111111&&A.inspect().tinted===0,'끄기 → 몸 빛 모두 되돌림');
console.log('R1510c cpu ok',n);
