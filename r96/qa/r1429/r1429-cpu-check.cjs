// R1429 — R287 '2D 명령 그림 텍스처 잡아 두기'가 한 지역 안에서 끝없이 쌓이던 것(사몽 한 에피소드 16구역에서 GPU 텍스처 101MB → 1.77GB) CPU 검사.
//  완료 조건: ① 최근에 보인 그림은 그대로 잡아 둔다(되올리기 방지 유지) ② 같은 지역에서 texHoldMs 넘게 안 보인 그림은 놓는다(사몽 구역 전환으로 버려진 옛 Image)
//  ③ 잡아 둔 바이트가 예산(PC texHoldBytes·작은 화면 texHoldBytesLow)을 넘지 않는다 ④ 예산이 차면 오래 안 보인 것부터 놓고, 지금 보이는 것끼리는 서로 밀어내지 않는다
//  ⑤ 지역이 바뀌면 전부 놓는다(기존 동작) ⑥ 개수 상한 texCap 유지 ⑦ 경계값(정확히 texHoldMs = 유지, 넘으면 놓음) ⑧ inspect 통계.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'client-source','render-lod-r287.js'),'utf8');
let fail=0,n=0;const ok=(name,pass,detail)=>{n++;console.log(pass?'PASS':'FAIL',name,pass||detail===undefined?'':JSON.stringify(detail).slice(0,400));if(!pass)fail++;};
ok('실행본이 원본과 같음',fs.readFileSync(path.join(R,'runtime-text','render-lod-r287.js'),'utf8')===src);
function world(o={}){
 let now=0;const store={};const textures=new Map();let released=0;
 const commands={texture(image){let r=textures.get(image);if(!r){r={refs:0,tex:{}};textures.set(image,r);}r.refs++;return r.tex;},release(image){const r=textures.get(image);if(!r)return;released++;if(--r.refs===0)textures.delete(image);}};
 const gl={shadowMap:{needsUpdate:false},render(){},getRenderTarget(){return null;},setRenderTarget(){},initTexture(){}};
 const r={T:{SRGBColorSpace:'srgb',WebGLRenderTarget:function(){this.texture={};}},renderer:gl,scene:{traverse(){}},camera:{layers:{mask:7,enableAll(){}}},spatialRoot:{children:[]},
  chunks:{size:10,rows:new Map(),update(){return Promise.resolve([]);}},assets:{lease(){return{release(){}};}},commands,spatialBuilt:true,visibleTerrainBounds:[0,0,10,10],lastViewportWidth:o.width||1280,
  render(frame){this.renderer.render(this.scene,this.camera);}};
 const ctx={console,Math,JSON,Promise,Object,Array,Number,String,Set,Map,WeakMap,WeakSet,Infinity,isFinite,
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},setInterval:()=>1,performance:{now:()=>now},innerWidth:o.width||1280,innerHeight:720,matchMedia:()=>({matches:!!o.coarse}),
  W:1280,H:720,zoom:1,TILE:34,cam:{x:0,y:0},HTMLImageElement:function(){}};
 ctx.project=(x,y)=>({x,y});ctx.room={id:'z1',props:[],enemies:[],exploration:{floorCells:[[0,0]],walls:[]}};ctx.findPath=()=>[];ctx.blocked=()=>false;ctx.drawProp=function(){};ctx.draw=function(){};
 ctx.window=ctx;ctx.__STORYWORLD_PHASE1__={controller:{state:{three:r}}};vm.createContext(ctx);vm.runInContext(src,ctx);const api=ctx.__STORYWORLD_RENDER_LOD_R287__;
 const img=(w=64,h=64,tag='')=>{const i=new ctx.HTMLImageElement();i.naturalWidth=w;i.naturalHeight=h;i.tag=tag;return i;};
 const cmd=i=>({kind:'image',image:i,mutable:false});
 // 한 프레임: dt ms 지나고 그린다. 화면 줄(row)은 엔진이 잡았다 놓는 것이라 여기서는 R287 몫(refs)만 본다.
 const frame=(images,dt=16,zone='STORY:z1')=>{now+=dt;ctx.draw();const [layer,z]=zone.split(':');r.render({layer,zone:z,commands:images.map(cmd)});};
 const run=(images,ms,dt=16,zone)=>{for(let t=0;t<ms;t+=dt)frame(images,dt,zone);};
 const heldBytes=()=>{let b=0;for(const i of textures.keys())b+=i.naturalWidth*i.naturalHeight*4*1.34;return b;};
 return{ctx,api,r,textures,img,frame,run,heldBytes,clock:()=>now,releasedCount:()=>released,setRoom:id=>{ctx.room={...ctx.room,id};}};}
const MB=1048576;
{const w=world(),C=w.api.config;
 ok('⑧ 설정에 예산·수명 값이 있음(PC > 작은 화면, 수명 > 0)',Number.isFinite(C.texHoldBytes)&&Number.isFinite(C.texHoldBytesLow)&&C.texHoldBytes>C.texHoldBytesLow&&C.texHoldBytesLow>=32*MB&&C.texHoldBytes<=512*MB&&C.texHoldMs>=30000&&C.texHoldMs<=180000,C);
 ok('⑥ 개수 상한 texCap 그대로(320)',C.texCap===320,C.texCap);}
// ① 정상 경로: 한 지역에서 그림 10장이 화면을 들락거려도(30초 안에 다시 보임) 계속 잡혀 있다
{const w=world(),a=Array.from({length:10},()=>w.img());w.run(a,2000);ok('① 본 그림 10장을 잡아 둠',w.textures.size===10&&[...w.textures.values()].every(r=>r.refs===1),w.textures.size);
 for(let k=0;k<6;k++){w.run([],20000);w.run(a,2000);}ok('① 20초씩 화면 밖에 나갔다 와도 놓지 않음(되올리기 없음)',w.textures.size===10&&w.releasedCount()===0,{n:w.textures.size,rel:w.releasedCount()});
 ok('⑧ inspect 통계(texHeld·texHeldBytes)',w.api.inspect().stats.texHeld===10&&Math.abs(w.api.inspect().stats.texHeldBytes-w.heldBytes())<1,w.api.inspect().stats);}
// ② 회귀(사몽): 같은 지역 키에서 구역마다 새 Image 40장, 구역당 2분 × 6구역 → 옛 구역 그림은 놓인다
{const w=world(),T=w.api.config.texHoldMs||9e9;const zones=Array.from({length:6},(_,z)=>Array.from({length:40},()=>w.img(1536,1024,'z'+z)));const peak=[];
 for(const z of zones){w.run(z,120000,100);peak.push(w.textures.size);}
 const tags={};for(const i of w.textures.keys())tags[i.tag]=(tags[i.tag]||0)+1;
 ok('② 사몽 6구역(구역당 2분) 뒤 잡힌 그림은 마지막 구역 것뿐(수정 전 240장)',w.textures.size===40&&tags.z5===40,{size:w.textures.size,tags,peak});
 ok('② 구역을 넘겨도 잡힌 수가 계속 늘지 않음(어느 때든 ≤ 80)',Math.max(...peak)<=80,peak);
 /* 처음엔 texExpired===200 으로 적었으나 잘못된 가정이었다: 구역당 40장×8.4MB=337MB 라 다음 구역 그림이 들어올 때 예산(384MB)이 먼저 옛 그림을 밀어낸다. 완료 조건은 '옛 200장이 모두 놓이고 통계에 잡힘'이므로 두 통계의 합으로 본다. */
 ok('⑧ 놓은 수 통계 texExpired+texEvicted = 200(옛 5구역 그림 전부)',w.api.inspect().stats.texExpired+w.api.inspect().stats.texEvicted===200&&w.api.inspect().stats.texExpired>0,w.api.inspect().stats);}
// ⑦ 경계값: 정확히 texHoldMs 동안 안 보인 그림은 유지, 그보다 더 지나면 놓음
{const w=world(),T=w.api.config.texHoldMs||60000,a=[w.img()],b=[w.img()];w.frame([...a,...b],16);
 // b 만 계속 보이게 하며 T 만큼 보낸다(15프레임마다 훑으므로 dt 를 T/150 으로 맞춰 정확히 T 시점에 훑게 한다)
 const dt=T/150;for(let k=0;k<150;k++)w.frame(b,dt);
 ok('⑦ 정확히 texHoldMs 째에는 아직 잡혀 있음',w.textures.has(a[0]),{t:w.clock(),T});
 for(let k=0;k<30;k++)w.frame(b,dt);
 ok('⑦ texHoldMs 를 넘기면 놓음 · 계속 보인 그림은 유지',!w.textures.has(a[0])&&w.textures.has(b[0]),{t:w.clock(),size:w.textures.size});}
// ③④ 바이트 예산: 2048² 그림(약 21MB) 100장을 10장씩 돌아가며 보여 줌(수명 안쪽 간격) → 예산을 넘지 않고, 지금 보이는 10장은 잡혀 있다
for(const [label,opt,key] of [['PC',{},'texHoldBytes'],['작은 화면',{width:800},'texHoldBytesLow']]){const w=world(opt),B=w.api.config[key]||0,all=Array.from({length:100},(_,k)=>w.img(2048,2048,'g'+Math.floor(k/10)));let peak=0,lastOK=true;
 for(let g=0;g<10;g++){const grp=all.slice(g*10,g*10+10);for(let t=0;t<3000;t+=50){w.frame(grp,50);peak=Math.max(peak,w.heldBytes());}lastOK=lastOK&&grp.filter(i=>w.textures.has(i)).length>=Math.min(10,Math.floor(B/(2048*2048*4*1.34)));}
 ok('③ '+label+': 잡아 둔 바이트가 예산 이하(수정 전 100장 ≈ 2.1GB)',B>0&&peak<=B,{peakMB:Math.round(peak/MB),budgetMB:Math.round(B/MB)});
 ok('④ '+label+': 지금 보이는 묶음은 예산이 허락하는 만큼 잡혀 있음(오래된 것부터 놓음)',lastOK,{held:w.textures.size});
 ok('⑧ '+label+': texEvicted 통계가 셈',w.api.inspect().stats.texEvicted>0,w.api.inspect().stats);}
// ④ 지금 한꺼번에 보이는 그림만으로 예산을 넘으면: 서로 밀어내며 잡았다 놓았다 하지 않는다(놓기 0, 예산 이하)
{const w=world({width:800}),B=w.api.config.texHoldBytesLow||0,a=Array.from({length:30},()=>w.img(2048,2048));w.run(a,20000,50);
 ok('④ 화면에 다 보이는 30장이 예산을 넘어도 잡았다 놓기 반복 없음',w.releasedCount()===0&&w.heldBytes()<=B&&w.textures.size>0,{rel:w.releasedCount(),heldMB:Math.round(w.heldBytes()/MB),n:w.textures.size});}
// ⑤ 지역이 바뀌면 전부 놓는다(기존 동작)
{const w=world(),a=Array.from({length:12},()=>w.img());w.run(a,1000);w.run([w.img()],200,16,'STORY:z2');
 ok('⑤ 지역 전환 → 앞 지역 그림 전부 놓음',a.every(i=>!w.textures.has(i))&&w.textures.size===1,w.textures.size);}
// ⑥ 개수 상한: 작은 그림 500장 → 320장까지만
{const w=world(),a=Array.from({length:500},()=>w.img(8,8));w.run(a,1000);ok('⑥ 500장을 보여도 320장까지만 잡음',w.textures.size===320,w.textures.size);}
// 크기 0·깨진 값은 잡지 않고 통계도 유한
{const w=world(),bad=[w.img(0,0),w.img(NaN,10)];w.run(bad,500);ok('크기 0·NaN 그림은 잡지 않음, 바이트 통계 유한',w.textures.size===0&&Number.isFinite(w.api.inspect().stats.texHeldBytes),w.api.inspect().stats);}
console.log(fail?`FAIL ${fail}/${n}`:`ALL PASS ${n}`);process.exit(fail?1:0);
