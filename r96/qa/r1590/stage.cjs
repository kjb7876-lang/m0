// 새 3D 보스 덧씌우기(boss3d-atelier-r1590.js)를 게임과 같은 순서로 돌리는 Node 무대(GPU·브라우저 없음).
//  한 장면 = 엔진이 만든 2D 그림 명령 묶음 → ThreeRenderer.render → commands.render(명령) — 덧씌우기는 이 사이에 끼어 보스 그림 명령을 빼고 3D 카드를 넣는다.
//  2D·3D 설정 키(R1396)는 흉내 내지 않고 진짜 mob3d-master-r1396.js 를 함께 싣는다.
//  three 와 읽는 도구는 빌드된 site 것을 쓴다(먼저 python3 scripts/build-r96.py). 실제 그리기만 흉내이고 뼈대·동작·읽기는 진짜다.
'use strict';
const DREAM=kid=>{for(const f of 'abcde'){let t;try{t=require('../r1591/kinds/'+f+'.cjs');}catch(e){continue;}if(t[kid])return t[kid].dream;}};
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{pathToFileURL}=require('node:url');
const ROOT=path.resolve(__dirname,'../../..'),SITE=path.join(ROOT,'r96/hospital-three-pc/site'),RT=path.join(ROOT,'r96/runtime-text'),SRC=path.join(ROOT,'r96/client-source/boss3d-atelier-r1590.js'),MASTER=path.join(ROOT,'r96/client-source/mob3d-master-r1396.js'),KINDS=['a','b','c','d','e'].map(x=>path.join(ROOT,`r96/client-source/boss3d-kinds-${x}.js`)).concat(path.join(ROOT,'r96/client-source/boss3d-beat-r2655.js')).filter(f=>fs.existsSync(f));
// '다른 지역에서는 2D' 검사에 쓸, 새 3D 보스가 하나도 없는 지역(보스 표가 늘어도 검사의 뜻이 그대로이도록 표에서 찾는다)
const BOSSED=new Set([SRC,...KINDS].filter(f=>fs.existsSync(f)).flatMap(f=>[...fs.readFileSync(f,'utf8').matchAll(/zone:(\[[^\]]*\]|'[^']*')/g)].flatMap(m=>m[1].match(/'[^']+'/g).map(x=>x.slice(1,-1))))),OTHER=['last302','last304','dist05'].find(z=>!BOSSED.has(z));if(!OTHER)throw Error('새 3D 보스가 없는 지역을 찾지 못함: 목록을 늘려야 함');
let mods=null;
async function modules(){if(mods)return mods;if(!fs.existsSync(path.join(SITE,'vendor/three/build/three.module.js')))throw Error('먼저 python3 scripts/build-r96.py 로 site 를 만든다');
 globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:4,height:4,close(){}});const u=pathToFileURL(SITE).href+'/';
 const T=await import(u+'vendor/three/build/three.module.js'),{GLTFLoader}=await import(u+'vendor/three/examples/jsm/loaders/GLTFLoader.js'),{MeshoptDecoder}=await import(u+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js');await MeshoptDecoder.ready;const SkeletonUtils=await import(u+'vendor/three/examples/jsm/utils/SkeletonUtils.js');return mods={T,GLTFLoader,MeshoptDecoder,SkeletonUtils};}
const PX=60,ART='assets/r1395/029-fallen-angel-knight/walk_down.webp';
/** opt: storage 저장값, search 주소 뒤, webdriver, tier 성능 단계(없으면 R1023 없음), room 방 값, fetchFail 받기 실패 횟수, kid 볼 보스(표 이름, 없으면 타락천사 기사), noStore 저장소 막힘, kinds 부별 표에 더 얹을 줄, master 설정 키 덧씌우기(false 면 없음, 함수면 대신 쓸 것), dom 2D·3D 단추가 붙는 작은 화면 */
async function stage(opt={}){
 const {T,GLTFLoader,MeshoptDecoder,SkeletonUtils}=await modules(),store={...(opt.storage||{})},log={fetch:0,got:{},compiled:0,renders:0,disposed:0,asked:[]};
 const W={console:{...console,warn(){},error(){}},Math,Date,JSON,Object,Number,String,Array,Map,Set,WeakMap,WeakSet,Promise,Float32Array,Float64Array,Uint16Array,Uint8Array,Int32Array,Int16Array,Int8Array,Uint32Array,Symbol,Error,Reflect,RegExp,URL,isFinite,parseFloat,Infinity,NaN,queueMicrotask};
 let raf=[],ivs=[];W.window=W.self=W.globalThis=W;
 W.localStorage=opt.noStore?{getItem(){throw Error('막힘');},setItem(){throw Error('막힘');}}:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
 W.requestAnimationFrame=f=>raf.push(f);W.setInterval=f=>ivs.push(f);W.clearInterval=()=>{};W.setTimeout=f=>{ivs.push(f);return 0;};W.clearTimeout=()=>{};W.performance={now:()=>W.time*1000};
 W.location={search:opt.search||''};W.navigator={webdriver:!!opt.webdriver};
 const el=t=>({tagName:t,children:[],style:{},innerHTML:'',
  querySelector(q){const id=q.slice(1);if(!this.innerHTML.includes('id="'+id+'"'))return null;return this['q'+id]||(this['q'+id]=Object.assign(el('input'),{id,type:'checkbox'}));},append(...a){this.children.push(...a);},appendChild(c){this.children.push(c);return c;},setAttribute(){},getContext:()=>({drawImage(){},getImageData:(x,y,w,h)=>({data:new Uint8Array(w*h*4).fill(255)})})});
 const byId={};W.document={baseURI:'file:///',createElement:el,head:el('head'),documentElement:el('html'),getElementById:id=>{if(byId[id])return byId[id];const walk=n=>{for(const c of n.children||[]){if(c.id===id)return c;const k=c['q'+id]||walk(c);if(k)return k;}return null;};for(const k in byId){const r=walk(byId[k]);if(r)return r;}return null;}};
 // dom:true — 2D·3D 단추(R1780)와 말풍선이 실제로 붙는 작은 화면: 위쪽 메뉴와 전투 화면만 있다
 if(opt.dom){const all=[];class El{constructor(t){Object.assign(this,{tagName:t.toUpperCase(),children:[],parentNode:null,attrs:{},style:{},on:{},id:'',hidden:false,textContent:'',innerHTML:''});const c=new Set();this.classList={add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x),toggle:(x,v)=>{const y=v===undefined?!c.has(x):!!v;y?c.add(x):c.delete(x);return y;}};all.push(this);}
   setAttribute(k,v){this.attrs[k]=String(v);}getAttribute(k){return k in this.attrs?this.attrs[k]:null;}appendChild(c){return this.insertBefore(c,null);}insertBefore(c,r){const i=r?this.children.indexOf(r):-1;i<0?this.children.push(c):this.children.splice(i,0,c);c.parentNode=this;return c;}
   addEventListener(t,f){(this.on[t]||(this.on[t]=[])).push(f);}querySelector(){return null;}blur(){}click(){for(const f of this.on.click||[])f({preventDefault(){},stopPropagation(){}});}}
  const mk=(t,id)=>Object.assign(new El(t),{id:id||''}),body=mk('body'),head=mk('head'),nav=mk('nav');nav.appendChild(mk('button','menuBtn'));body.appendChild(nav);body.appendChild(mk('div','stage'));
  const inside=e=>{for(let p=e;p;p=p.parentNode)if(p===body||p===head)return true;return false;};W.started=true;W.modal=false;W.storyScene=null;
  Object.assign(W.document,{body,head,documentElement:body,createElement:t=>mk(t),getElementById:id=>all.find(e=>e.id===id&&inside(e))||null,querySelector:q=>q==='nav.topnav'?nav:null});}
 let bad=opt.fetchFail||0;W.fetch=async u=>{log.fetch++;log.got[u]=(log.got[u]||0)+1;if(bad>0){bad--;return {ok:false,status:404};}const b=fs.readFileSync(path.join(RT,String(u).replace(/^\.\//,'').replace(/\?.*$/,'')));return {ok:true,status:200,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};};
 W.__imp=async p=>/GLTFLoader/.test(p)?{GLTFLoader}:/SkeletonUtils/.test(p)?SkeletonUtils:{MeshoptDecoder};
 if(opt.tier!=null)W.__STORYWORLD_MOBILE_TIER_R1023__={active:()=>true,tier:()=>W.tier90,pcGrade:()=>W.tier90>=3};W.tier90=opt.tier;
 const dim0=Object.freeze({use:(tag,kid,b)=>{log.asked.push(tag+':'+kid);return opt.old3d?true:false;},active:()=>!!opt.old3d,decide:()=>opt.old3d?'3d':'2d',revision96:'base'});W.__STORYWORLD_MOB_DIM_R1385__=dim0;
 let settingsOpened=0;W.showSettings=()=>{settingsOpened++;const h=el('div');h.id='combatScreenR1021';byId.combatScreenR1021=h;return 'ok';};
 // 카메라: 게임과 같은 쿼터뷰(내려보는 각 30도, 45도 돌림)
 const mkRenderer=()=>{const camera=new T.OrthographicCamera(-10,10,6,-6,.1,200);camera.position.set(24,20,24);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);let target=null;
  const R={autoClear:true,getPixelRatio:()=>1,getRenderTarget:()=>target,setRenderTarget:t=>{target=t;},getClearAlpha:()=>1,getClearColor:c=>c.setRGB(0,0,0),setClearColor(){},clear(){},render(){log.renders++;},initTexture(){},compile(){log.compiled++;},compileAsync:async()=>{log.compiled++;}};
  const r=new W.StoryPhase1.ThreeRenderer();Object.assign(r,{T,camera,scene:new T.Scene(),renderer:R,projection:{tile:PX/Math.sqrt(1.5),zoom:1,height:720},commands:{drawn:null,render(c){this.drawn=c;return c.length;}}});return r;};
 W.StoryPhase1={ThreeRenderer:class{render(f){return this.commands.render(f.commands);}}};
 W.layer='STORY';W.loading=false;W.time=100;W.player={x:4,y:4,hp:100,maxHp:100};W.room=opt.room||{id:'last301',layer:'STORY',enemies:[]};/* 사몽 방에서만 나오는 보스(표의 dream 칸)는 방에 꿈의 표시가 없으면 저절로 단다. 이야기 방으로 두려면 samongR103:undefined 를 적는다(R4566) */if(opt.kid&&/[\\/]r4(160|531|571)[\\/]/.test(require.main?.filename||'')/* 동작을 재는 검사만. 어느 방에 나오나를 재는 검사(r1950)는 방을 적은 그대로 둔다 */&&!('samongR103' in W.room)){const D9=DREAM(opt.kid);if(D9)W.room.samongR103=typeof D9==='string'?{zone:D9}:{};/* 페르소나는 지금 영웅의 얼굴일 때만 나온다(R4578) */const H9=/^persona(.*)$/.exec(opt.kid);if(H9)W.player.hero=(H9[1]||'hwando').toLowerCase();}W.dispatchEvent=()=>{};W.addEventListener=()=>{};
 vm.createContext(W);if(opt.master!==false){if(typeof opt.master==='function')opt.master(W);else vm.runInContext(fs.readFileSync(MASTER,'utf8'),W,{filename:'mob3d-master-r1396.js'});}if(opt.kinds)W.__STORYWORLD_BOSS3D_KINDS__=opt.kinds;for(const f of KINDS)vm.runInContext(fs.readFileSync(f,'utf8'),W,{filename:path.basename(f)});if(opt.burn!==false){W.drawBurnDeath3=Object.assign(fx=>{W.corpse90?.push({kind:'image',key:'corpse:'+fx.sourceId,sourcePath:ART,order:10,style:{},owner:{kind:'scene',id:'scene'}});return 'r462';},{__r462:true});}/* R2657 제 키 표: 이 무대는 2D 그림 키를 따르는 규칙을 재므로 기본은 표 없이 선다. 표까지 함께 볼 때만 tall:true */if(!opt.tall)W.__STORYWORLD_BOSS3D_TALL_R2657__=null;const code=(opt.src||fs.readFileSync(SRC,'utf8')).replace(/\bimport\(/g,'__imp(');vm.runInContext(code,W,{filename:'boss3d-atelier-r1590.js'});
 const S={T,W,store,log,byId,dim0,r:null,frame:0,get api(){return W.__STORYWORLD_BOSS3D_R1590__;},get master(){return W.__STORYWORLD_MOB3D_MASTER_R1396__;},settings:()=>{W.showSettings();S.pump();return byId.combatScreenR1021;},settingsOpened:()=>settingsOpened,
  setRenderer(r){S.r=r;W.__STORYWORLD_PHASE1__={controller:{state:{three:r}}};},
  pump(){const q=raf;raf=[];for(const f of q)f(W.time*1000);for(const f of ivs)f();},
  boss(o={}){const e={id:o.id||'b1',name:o.name||'타락천사 기사',x:0,y:0,hp:1000,maxHp:1000,boss:true,state:'idle',moving:false,flash:0,...o};W.room.enemies.push(e);return e;},
  // 엔진이 그 몹을 위해 만드는 2D 명령: 몸 1장 + 되비침 복사 1장, 그리고 다른 것들(영웅·이펙트·다른 몹)
  cmds(e,x={}){const h=x.h||190,w=150,px=640,py=420,q=[[px-w/2,py-h],[px+w/2,py-h],[px+w/2,py],[px-w/2,py]],img=W.img90||(W.img90={});
   const body={kind:'image',key:'body:'+e.id,image:img,sourceRect:[0,0,256,256],sourcePath:x.path||ART,points:q,order:10,style:{globalAlpha:x.alpha??1,filter:x.filter},owner:{kind:'enemy',id:(x.own??'enemy:')+e.id,x:e.x,y:e.y,renderHeight:0,alive:e.hp>0}};/* own = 몸을 그린 길의 이름표(엔진 'enemy:', R248 'r248:mob:', 사몽 꼭두각시 'r161:puppet:') */
   if(x.ref)Object.assign(body,{r1377:true,r1377Vis:x.ref,r1435H:x.h0||h});/* R1377 이 몸 그림에 남기는 기준 키(자세가 달라도 같은 값)와 그때의 그림 키 */
   return [{kind:'image',key:'floor',owner:{kind:'floor',id:'f'},order:0},body,{...body,key:'r448:over:body:'+e.id,owner:{...body.owner,kind:'effect',r350:true}},{kind:'image',key:'fx1',sourcePath:'assets/fx/slash.webp',owner:{kind:'effect',id:'fx1'},order:11},{kind:'image',key:'hero',owner:{kind:'player',id:'p'},order:12},
    {kind:'image',key:'body:other',sourcePath:'assets/x/other.webp',points:q,order:9,style:{},owner:{kind:'enemy',id:'enemy:other',x:3,y:3,alive:true}}];},
  draw(dt,e,x){W.time+=dt;S.pump();const c=S.cmds(e,x);S.r.render({time:W.time,commands:c});S.frame++;return S.r.commands.drawn.map(k=>k.key);},
  /** 게임이 실제로 처치할 때 하는 일(index.html killEnemy): 그 자리에서 적을 방에서 빼고, 처치한 이름을 적고, 죽음 효과(2D 재 그림) 하나만 남긴다. defeated:false 면 처치가 아니라 그냥 사라진 것 */
  kill(e,o={}){e.hp=0;e.deadAt=W.time;e.spawnState='dead';e.state='death';e.attack=null;if(o.defeated!==false)(W.room.defeatedActorIds??=new Set()).add(e.id);W.room.enemies=W.room.enemies.filter(a=>a!==e);return S.fx={type:'enemyBurnDeath',sourceId:e.id,x:e.x,y:e.y,age:0,life:1.25,boss:true};},
  /** 처치 뒤의 한 장면: 살아 있는 적의 명령은 없고, 죽음 효과가 남아 있으면 엔진처럼 drawBurnDeath3 로 2D 재 그림을 그린다 */
  after(dt,more=[]){W.time+=dt;S.pump();const c=W.corpse90=[...more];if(S.fx&&S.fx.age<S.fx.life&&typeof W.drawBurnDeath3==='function')W.drawBurnDeath3(S.fx);if(S.fx)S.fx.age+=dt;S.r.render({time:W.time,commands:c});return S.r.commands.drawn.map(k=>k.key);},
  async ready(e,max=80){for(let i=0;i<max;i++){S.draw(1/60,e);await new Promise(r=>setImmediate(r));if(S.live()?.state==='ready')return true;if(S.live()?.state==='failed'&&!(bad>0))return false;}return false;},
  button:()=>W.document.getElementById('mob3dSwitchR1780'),tip:()=>{const t=W.document.getElementById('mob3dTipR1780');return t&&!t.hidden?t.textContent:'';},busy:()=>S.button()?.getAttribute('aria-busy')==='true',
  live:()=>W.__STORYWORLD_BOSS3D_R1590__.live(opt.kid||'fallenKnight'),card:()=>S.r.scene.getObjectByName('r1590-boss3d-card'),
  finite(){let ok=true;S.live().scene.updateMatrixWorld(true);S.live().scene.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))ok=false;});return ok;},
  bone(n){const b=S.live().A.bones[n],v=new T.Vector3();b.updateWorldMatrix(true,false);return v.setFromMatrixPosition(b.matrixWorld);}};
 S.setRenderer(mkRenderer());S.newRenderer=()=>S.setRenderer(mkRenderer());return S;}
module.exports={stage,modules,ROOT,SITE,RT,SRC,MASTER,ART,KINDS,OTHER};
