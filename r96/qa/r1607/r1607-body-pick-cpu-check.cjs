// R1607 페르소나 '몸 고르기' — 두 덧씌우기가 어떤 순서로 서도 3D 몸이 그대로 보이는가(Node, 그래픽 없음).
//  공용 3D 영웅(R1302)은 영웅 몫 그림 가운데 '몸'을 골라 2D 에서 빼고 그 투명도를 3D 몸에 준다.
//  페르소나 몸은 R1113 이 캔버스로 바꿔 끼우고(이펙트는 붉게 다시 칠함) R409 가 테두리를 굽는데, 둘은 렌더러를 저마다 시간을 재어 감싸서
//  게임을 켤 때마다 순서가 달라진다. R1113 이 먼저 돌면 몸도 방어막도 주소가 지워진 캔버스가 되어, 몸보다 큰 방어막이 '몸'으로 뽑혔다
//  → 달리거나 공격할 때 3D 몸이 방어막 투명도(.26)로 옅어지고 예전 2D 그림이 그 위에 남았다(촬영에서 잡음, 12-24).
//  진짜 combat-read-r409.js · persona-hero-r1113.js · hero-fx-3d-r1336.js 를 두 순서로 돌리고, 진짜 hwando-3d-r1302.js 의 고르는 함수에 넘겨 본다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const S={r409:rd('client-source/combat-read-r409.js'),r1113:rd('client-source/persona-hero-r1113.js'),hooks:rd('client-source/ego-sovereign-r1046.js'),fx:rd('client-source/hero-fx-3d-r1336.js'),r1302:rd('client-source/hwando-3d-r1302.js')};
const B='http://127.0.0.1:4410/m0/assets/',Q=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
// 나중에 감싼 것이 바깥이라 먼저 돈다
function world(order){const images=[];let seen=null;const proto={render(f){seen=f.commands;}};
 const g2=cv=>({filter:'none',globalAlpha:1,globalCompositeOperation:'source-over',drawImage(){},fillRect(){},clearRect(){},save(){},restore(){},translate(){},scale(){},createRadialGradient:()=>({addColorStop(){}}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(200),width:w,height:h}),putImageData(){}});
 const document={createElement:t=>({tagName:t,width:0,height:0,getContext(){return g2(this);}}),baseURI:'http://127.0.0.1:4410/m0/',getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}}};
 class Img{constructor(){images.push(this);}set src(v){this._src=v;}get src(){return this._src;}}
 const player={hero:'lauren',x:10,y:10,hp:100,direction:'right',attackAnim:0,skillAnim:0,ultimateAnim:0,moving:false};
 const C={Math,Number,JSON,Object,Array,Map,Set,WeakMap,WeakSet,String,RegExp,Error,URL,console,Date,Infinity,NaN,isFinite,Uint8Array,Uint8ClampedArray,Uint16Array,Uint32Array,Int32Array,Float32Array,Float64Array,performance:{now:()=>0},decodeURIComponent,time:0,player,room:{id:'dist00',enemies:[]},loading:false,storyScene:null,modal:false,started:true,zoom:1,actorHeight:()=>120,project:(x,y)=>({x:500+(x-y)*16,y:300+(x+y)*8}),toast(){},setInterval:()=>0,setTimeout:()=>0,StoryPhase1:{ThreeRenderer:{prototype:proto}},document,Image:Img,localStorage:{getItem:()=>null,setItem(){}},setHudTextR63R2(){},tick(){},serializeSave:()=>({player:{}}),restoreSave:async()=>{},__STORYWORLD_CHEAT777__:{active:()=>true},addEventListener(){}};
 C.window=C;C.globalThis=C;vm.createContext(C);vm.runInContext(S.hooks,C);for(const k of order)vm.runInContext(S[k],C);
 const wall=Object.assign(new Img(),{_src:B+'r1027/barrier.webp',_done:true,naturalWidth:960,naturalHeight:480,width:960,height:480}),art=Object.assign(new Img(),{_src:B+'r130/lauren/directions-lauren-right.webp',_done:true,naturalWidth:512,naturalHeight:512,width:512,height:512});
 const owner=()=>({id:'hero:2',kind:'hero',x:10,y:10,bodyPath:'assets/heroes/normalized/directions/lauren-right.webp'});
 const image=(im,rect,pts,a,k)=>({kind:'image',key:'hero:2:'+k,order:5+k,owner:owner(),image:im,mutable:false,sourcePath:im._src,sourceRect:rect,imageSize:[im.width,im.height],style:{filter:'none',globalAlpha:a},points:pts});
 // 방어막은 화면에서 180, 몸은 131(페르소나로 바뀌면 달리기 155 안팎): 진짜 게임에서 잡은 크기
 const frame=(i,wallAlpha=.2625,bodyAlpha=1)=>{C.time+=1/30;C.tick();const col=i%6;const cmds=[image(wall,[160*col,320,160,160],Q(410,190,180,180),wallAlpha,1),image(art,[100,60,192,420],Q(470,229,60,131),bodyAlpha,0)];proto.render.call({},{commands:cmds});return seen;};
 return{C,player,frame,api:C.__STORYWORLD_PERSONA_HERO_R1113__,r409:C.__STORYWORLD_COMBAT_READ_R409__,load(skip){for(const i of images)if(i._src&&!i._done&&i.onload&&!(skip&&skip.test(i._src))){i._done=true;const s=i._src;i.naturalWidth=/walk/.test(s)?4096:/persona-idle/.test(s)?1152:344;i.naturalHeight=/walk/.test(s)?512:/persona-idle/.test(s)?256:400;i.width=i.naturalWidth;i.height=i.naturalHeight;i.onload();}}};}
const fx=(()=>{const w={localStorage:{getItem:()=>null,setItem(){}},setInterval(){},performance:{now:()=>0},document:{baseURI:'http://127.0.0.1:4410/m0/'},URL};w.window=w;vm.runInNewContext(S.fx,w);return w.__STORYWORLD_HERO_FX3D_R1336__;})();
const cut=S.r1302.slice(S.r1302.indexOf('const commandArea='),S.r1302.indexOf('let caught=null,heroDepth')),P=new Function('HERO','document','URL',cut+';return {heroCommands,commandArea};')('persona',{baseURI:'http://127.0.0.1:4410/m0/'},URL);
const pick=cmds=>{cmds=cmds.slice();fx.settle(cmds,'persona');fx.filter(cmds,'persona');fx.steady(cmds,'persona');const rows=P.heroCommands(cmds);return{cmds,rows,body:rows.length?rows.reduce((p,c)=>P.commandArea(c)>P.commandArea(p)?c:p):null};};
const swapped=c=>c?.key==='hero:2:0'&&c.r1113===true,isWall=c=>c?.key==='hero:2:1',alpha=c=>+(c?.style?.globalAlpha??1).toFixed(3);
const ORDERS={'테두리(R409)가 먼저':['r1113','r409'],'페르소나(R1113)가 먼저':['r409','r1113']};
for(const [name,order] of Object.entries(ORDERS)){
 const w=world(order);ok(w.api?.setForm(true)===true&&!!w.r409,name+': 두 덧씌우기를 진짜로 돌림');w.frame(0);w.load();
 for(const [act,set] of [['서 있기',p=>{p.moving=false;p.attackAnim=0;}],['달리기',p=>{p.moving=true;p.attackAnim=0;}],['공격',p=>{p.moving=false;p.attackAnim=.3;}],['기술',p=>{p.attackAnim=0;p.skillAnim=.4;}]]){set(w.player);let bad=[],seen=0,left=0,out=null;
  for(let i=0;i<24;i++){if(w.player.moving)w.player.x+=.1;out=w.frame(i);const r=pick(out);seen+=r.body?1:0;if(!swapped(r.body)||alpha(r.body)!==1||r.rows.some(isWall))bad.push([i,String(r.body?.sourcePath).slice(0,48),alpha(r.body)]);if(r.cmds.some(c=>c.owner?.kind==='hero'&&c.kind==='image'&&isWall(c)))left++;}
  ok(seen===24&&bad.length===0,name+' · '+act+': 늘 바꿔 끼운 몸이 뽑히고 3D 몸은 불투명',bad.slice(0,2));ok(left===0,name+' · '+act+': 3D 몸 앞을 덮는 방어막 그림은 두 순서에서 똑같이 뺌',left);w.player.skillAnim=0;}
 {let bad=0;for(let i=0;i<8;i++){const r=pick(w.frame(i,.65,.4));if(!swapped(r.body)||alpha(r.body)!==.4)bad++;}ok(bad===0,name+': 몸이 스스로 옅어질 때(순간이동 등)는 그 투명도를 그대로 따름',bad);}
 // 페르소나 그림을 아직 못 받은 첫 순간: 바탕(라우렌) 몸이 남는다. 그때도 방어막을 몸으로 보면 안 된다
 const v=world(order);v.api.setForm(true);v.frame(0);v.load(/./);let bad=[];for(let i=0;i<12;i++){const r=pick(v.frame(i));if(r.body?.key!=='hero:2:0'||r.rows.some(isWall)||alpha(r.body)!==1)bad.push([i,String(r.body?.sourcePath).slice(0,60)]);}ok(bad.length===0,name+': 페르소나 그림을 받기 전에도 방어막은 몸이 아님',bad.slice(0,2));}
// 방어막 하나뿐인 장면(몸을 그리지 않음)은 예전 그대로 둔다: 뺄 것도 고칠 것도 없다
{const lone=[{kind:'image',sourcePath:'r409:outline:hero:7:0,0,160,160:3:hero:lauren',r409Outlined:'hero',r1113tint:true,r1113src:B+'r1027/barrier.webp',owner:{kind:'hero',id:'hero:2'},points:Q(0,0,180,180),style:{globalAlpha:.26}}],before=JSON.stringify(lone);ok(fx.settle(lone,'persona')===0&&fx.filter(lone,'persona')===0&&JSON.stringify(lone)===before,'경계: 방어막만 있는 장면은 건드리지 않음');}
console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;
