// R1704 짧게 나왔다 사라지는 그림 조각의 재사용(dist/phase1.js CommandScene) — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  먼지·파편·베기 선은 몇 장면 살다 사라지는데, 그때마다 도형·재질·메시를 새로 만들고 버렸다(사몽 P-2 한 장면에 45.8개).
//  지운 조각을 그림만 떼어 두었다가 같은 종류의 다음 조각에 준다.
//  ① 다시 쓴 조각은 새로 만든 조각과 모든 값이 같다 ② 만드는 수가 준다 ③ 그림(텍스처)을 붙들지 않는다 ④ 섞이면 안 되는 것은 섞지 않는다 ⑤ 오래 안 쓰면 버린다
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');
const R=path.join(__dirname,'..','..'),PHASE=process.env.PHASE1||path.join(R,'runtime-text','dist','phase1.js');
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
let seed=1704;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;},pick=a=>a[Math.floor(rnd()*a.length)];
const TURN=Math.PI*2,images=Array.from({length:6},(_,i)=>({width:40+i*8,height:50+i*6,src:`fx${i}.webp`}));

(async()=>{
const three=await import(pathToFileURL(path.join(R,'hospital-three-pc','site','vendor','three','build','three.module.js')).href);
function world({pool=true}={}){
  const w={},box=vm.createContext({window:w,console,performance:{now:()=>0},Float32Array,Float64Array});vm.runInContext(fs.readFileSync(PHASE,'utf8'),box);const P=w.StoryPhase1;
  const projection=new P.Projection(),camera=new three.OrthographicCamera();projection.configure({width:1280,height:720,zoom:1,camX:15,camY:15,tile:34});projection.configureCamera(camera);
  // 만든 것과 버린 것을 센다
  const made={geometry:0,material:0},dropped={geometry:0,material:0,texture:0},count=(Base,k)=>class extends Base{constructor(...a){super(...a);made[k]++;this.addEventListener('dispose',()=>dropped[k]++);}};
  const T={...three,BufferGeometry:count(three.BufferGeometry,'geometry'),MeshBasicMaterial:count(three.MeshBasicMaterial,'material'),ShaderMaterial:count(three.ShaderMaterial,'material'),Texture:class extends three.Texture{constructor(...a){super(...a);this.addEventListener('dispose',()=>dropped.texture++);}}};
  const scene=new P.CommandScene(T,{projection,camera,spatial:true}),pen=new P.DrawCommands({canvas:{},makeCanvas:()=>({})});if(!pool)scene.rowPoolR1704=false;
  return{P,T,scene,pen,made,dropped};
}
// 한 장면의 그리기 목록을 기록기로 만든다: [{id,kind,what,...}]
function frame(pen,list){pen.reset(1);for(const q of list)pen.scope({kind:q.kind||'effect',id:q.id,x:q.x??15,y:q.y??15,...q.owner},()=>{pen.save();pen.translate(q.px??640,q.py??360);if(q.turn)pen.rotate(q.turn);pen.globalAlpha=q.alpha??1;pen.globalCompositeOperation=q.blend||'source-over';pen.filter=q.filter||'none';pen.fillStyle=pen.strokeStyle=q.paint||'#ffffff';pen.lineWidth=q.width||2;
  if(q.what==='image')pen.drawImage(q.image||images[0],-20,-30,40,60);else{pen.beginPath();if(q.what==='circle')pen.arc(0,0,q.r||20,0,TURN);else if(q.what==='line'){pen.moveTo(0,0);pen.lineTo(30,q.r||9);}else{pen.moveTo(-20,-10);pen.lineTo(20,-10);pen.lineTo(0,q.r||20);pen.closePath();}pen[q.what==='line'?'stroke':'fill']();}pen.restore();});return pen.commands;}
// 조각 하나가 화면에 그려지는 데 드는 모든 값
const numbers=a=>[...a.array].map(v=>Object.is(v,-0)?'-0':v);
const look=row=>{const m=row.mesh.material,g=row.mesh.geometry,at={};for(const k of Object.keys(g.attributes).sort())at[k]=[g.attributes[k].itemSize,numbers(g.attributes[k])];
  return JSON.stringify({type:m.type,color:m.color&&[m.color.r,m.color.g,m.color.b],opacity:m.opacity,map:m.map?.image?.src??null,filter:m.userData.filter&&[m.userData.filter.m.elements,m.userData.filter.offset],original:m.userData.originalOpacity,blend:[m.blending,m.blendSrc,m.blendDst,m.blendEquation,m.blendSrcAlpha,m.blendDstAlpha,m.blendEquationAlpha,m.premultipliedAlpha],flags:[m.transparent,m.alphaTest,m.depthTest,m.depthWrite,m.side,m.toneMapped,m.forceSinglePass,m.visible,m.polygonOffset,m.polygonOffsetFactor,m.polygonOffsetUnits],
   at,range:[g.drawRange.start,String(g.drawRange.count)],sphere:g.boundingSphere&&[g.boundingSphere.center,g.boundingSphere.radius],mesh:[row.mesh.visible,row.mesh.renderOrder,row.mesh.layers.mask,row.mesh.castShadow,row.mesh.frustumCulled,row.mesh.position,row.mesh.scale,row.mesh.matrixWorld.elements],owner:row.mesh.userData.owner,role:row.mesh.userData.spatialRole,source:row.mesh.userData.sourcePath,base:row.baseOpacity,state:row.geometryState,style:row.styleState});};
// 먼지(그림)·파편(칠)·베기(선)·불빛(더하기 섞기)이 장면마다 새 번호로 나와 LIFE 장면 살다 사라진다
const LIFE=6,burst=f=>{const list=[];for(let born=Math.max(0,f-LIFE+1);born<=f;born++)for(let i=0;i<5;i++){const age=f-born,s=born*7+i,p={px:200+(s*37)%800+age*3,py:150+(s*53)%400-age*2,alpha:1-age/LIFE,turn:s};
  list.push({...p,id:`dust:${born}:${i}`,what:'image',image:images[s%6],filter:s%3?'none':'brightness(1.3)'},{...p,id:`shard:${born}:${i}`,what:'tri',paint:`rgba(${s%255},20,40,.8)`,r:10+s%20},{...p,id:`slash:${born}:${i}`,what:'line',paint:'#ddeeff',r:s%30,width:1+s%4},{...p,id:`spark:${born}:${i}`,what:'circle',blend:'lighter',paint:'#ffaa33',r:8+s%9});}return list;};

{const on=world(),off=world({pool:false}),bad=[];let compared=0;
 for(let f=0;f<60;f++){for(const w of [on,off])w.scene.render(frame(w.pen,burst(f)));
  if(on.scene.rows.size!==off.scene.rows.size||[...on.scene.rows.keys()].sort().join()!==[...off.scene.rows.keys()].sort().join()){bad.push([f,'줄 수']);continue;}
  for(const [key,row] of on.scene.rows){compared++;const a=look(row),b=look(off.scene.rows.get(key));if(a!==b){let i=0;while(a[i]===b[i])i++;bad.push([f,key,a.slice(Math.max(0,i-60),i+60),b.slice(Math.max(0,i-60),i+60)]);}}
  if(on.scene.scene.children.length!==off.scene.scene.children.length)bad.push([f,'장면에 남은 메시']);}
 ok(`다시 쓴 조각의 모든 값이 새로 만든 조각과 같다(${compared}번 견줌)`,!bad.length&&compared>5000,bad.slice(0,2));
 const start=on.scene.stats.created,startOff=off.scene.stats.created;for(let f=60;f<90;f++)for(const w of [on,off])w.scene.render(frame(w.pen,burst(f)));
 ok('일의 양: 장면마다 20개씩 새로 나와도 30장면 동안 새로 만드는 메시가 없다',on.scene.stats.created-start===0&&off.scene.stats.created-startOff===600,[on.scene.stats.created-start,off.scene.stats.created-startOff]);
 const m=on.made.geometry;for(let f=90;f<100;f++)on.scene.render(frame(on.pen,burst(f)));ok('일의 양: 도형 버퍼도 다시 쓴다(점 수가 같을 때)',on.made.geometry-m===0,on.made.geometry-m);
}
{// 한 열쇠의 모양이 장면마다 바뀐다: 그림 ↔ 칠 ↔ 선, 섞는 방식
 const on=world(),off=world({pool:false}),bad=[],turns=[{what:'image',image:images[1]},{what:'tri',paint:'#ff0000'},{what:'line',paint:'#00ff00'},{what:'tri',paint:'#0000ff',blend:'lighter'},{what:'image',image:images[2],blend:'screen'},{what:'circle',paint:'rgba(9,9,9,.4)'}];
 const list=f=>[0,1,2].map(i=>({id:'hero:'+i,kind:'hero',px:500+i*60+f,...turns[(f+i*2)%6]}));
 for(let f=0;f<48;f++){for(const w of [on,off])w.scene.render(frame(w.pen,list(f)));for(const [key,row] of on.scene.rows)if(look(row)!==look(off.scene.rows.get(key)))bad.push([f,key]);}
 ok('같은 자리에서 그림·칠·선이 번갈아 나와도 새로 만든 것과 같다',!bad.length,bad.slice(0,3));
 // R83 의 약속(render-compat-check): 같은 자리의 칠·섞는 방식이 바뀌면 옛 재질을 그 장면에서 버린다. 모아 두는 것은 끝나서 사라진 조각뿐이다
 const w=world(),paint=(blend,what='tri')=>w.scene.render(frame(w.pen,[{id:'fire',what,paint:'#ff8800',blend}])),mat=()=>w.scene.rows.get('fire:0').mesh.material,seen=[];paint('lighter');
 for(const [blend,what] of [['source-over'],['lighter'],['source-over'],['source-over','image'],['screen','image'],['lighter','line']]){const old=mat(),gone=w.dropped.material;paint(blend,what);seen.push(mat()!==old&&w.dropped.material===gone+1&&w.scene.parkedCountR1704===0);}
 ok('같은 자리에서 섞는 방식·종류가 바뀌면 옛 재질을 그 장면에서 바로 버린다',seen.length===6&&seen.every(Boolean),seen);
}
{// 오버레이가 손댄 조각이 그대로 새 조각에 넘어가면 안 된다
 const w=world(),clean=world({pool:false}),first=[{id:'a:1',what:'image'},{id:'b:1',what:'tri',paint:'#336699'}],next=[{id:'a:2',what:'image',image:images[3],px:300},{id:'b:2',what:'tri',paint:'#336699',px:300}];
 w.scene.render(frame(w.pen,first));for(const row of w.scene.rows.values()){row.mesh.material.color.setRGB(9,0,0);row.mesh.material.opacity=.01;row.mesh.visible=false;row.mesh.castShadow=true;row.mesh.material.visible=false;row.mesh.material.polygonOffset=true;row.mesh.position.set(1,2,3);}
 w.scene.render([]);w.scene.render(frame(w.pen,next));clean.scene.render(frame(clean.pen,next));
 ok('물든 색·숨김·투명도·자리가 남아 있어도 깨끗한 새 조각과 같다',w.scene.stats.created===2&&[...w.scene.rows].every(([k,row])=>look(row)===look(clean.scene.rows.get(k))),w.scene.stats.created);
}
{// 몸 그림은 그리는 차례(renderOrder)가 모두 0 이라 같은 깊이에서는 Three.js 가 메시 번호가 작은 것부터 그린다. 새로 나온 조각은 늘 맨 위여야 한다
 const on=world(),off=world({pool:false}),bad=[],bodies=f=>{const list=[];for(let born=Math.max(0,f-3);born<=f;born++)for(let i=0;i<4;i++)list.push({kind:'enemy',id:`body:${born}:${i}`,what:'image',image:images[(born+i)%6],px:640+i*4});return list;};
 const drawn=scene=>[...scene.rows].sort(([,a],[,b])=>a.mesh.layers.mask-b.mesh.layers.mask||a.mesh.renderOrder-b.mesh.renderOrder||a.mesh.id-b.mesh.id).map(([key])=>key).join();
 for(let f=0;f<40;f++){for(const w of [on,off]){const list=frame(w.pen,bodies(f));for(const c of list)c.spatialRole='body';w.scene.render(list);}if(drawn(on.scene)!==drawn(off.scene))bad.push([f,drawn(on.scene),drawn(off.scene)]);}
 ok('같은 깊이에 겹친 몸 그림의 그리는 차례가 새로 만들 때와 같다',!bad.length&&on.scene.stats.created<40,[on.scene.stats.created,bad.length,bad[0]]);
}
{// 메시에 붙여 둔 훅·표시도 넘어가지 않는다
 const w=world();w.scene.render(frame(w.pen,[{id:'a:1',what:'image'}]));const first=w.scene.rows.get('a:1:0').mesh;first.onBeforeRender=()=>{throw Error('남은 훅');};first.userData.r1055Skip=true;first.name='옛 조각';
 w.scene.render([]);w.scene.render(frame(w.pen,[{id:'a:2',what:'image'}]));const mesh=w.scene.rows.get('a:2:0').mesh;ok('메시에 붙여 둔 훅·표시가 새 조각에 남지 않는다',w.scene.stats.created===1&&mesh.onBeforeRender===three.Object3D.prototype.onBeforeRender&&!('r1055Skip' in mesh.userData)&&mesh.name==='');
}
{// 셰이더를 고친 재질(R453 배우 색)과 알파 문턱을 바꾼 재질(R89 가시)은 그 주인에게만 맞춘 것이라 넘겨주지 않는다
 const tamper=(what,change)=>{const w=world(),seen=[];w.scene.render(frame(w.pen,[{id:'a:1',what}]));const first=w.scene.rows.get('a:1:0').mesh.material;change(first);w.scene.render([]);w.scene.render(frame(w.pen,[{id:'a:2',what}]));const m=w.scene.rows.get('a:2:0').mesh.material;return m!==first&&w.dropped.material===1;};
 for(const what of ['image','tri']){ok('다시 쓰지 않는다: 셰이더를 고친 재질('+what+')',tamper(what,m=>{m.onBeforeCompile=()=>{};})&&tamper(what,m=>{m.customProgramCacheKey=()=>'r453';}));ok('다시 쓰지 않는다: 알파 문턱을 바꾼 재질('+what+')',tamper(what,m=>{m.alphaTest=.1;}));}
}
{// 끄기: 예전 재사용(R1200)과 같은 스위치 하나로 함께 꺼진다
 const REUSE=path.join(R,'client-source','draw-reuse-r1200.js'),load=(saved)=>{const store=saved?{'storyworld.r1200.reuse':'0'}:{},w={},box=vm.createContext({window:w,console,performance:{now:()=>0},Float32Array,Float64Array,setInterval(){},clearInterval(){},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;},removeItem:k=>{delete store[k];}}});vm.runInContext(fs.readFileSync(PHASE,'utf8'),box);vm.runInContext(fs.readFileSync(REUSE,'utf8'),box);const P=w.StoryPhase1,projection=new P.Projection(),camera=new three.OrthographicCamera();projection.configure({width:1280,height:720,zoom:1,camX:15,camY:15,tile:34});projection.configureCamera(camera);return{api:w.__STORYWORLD_DRAW_REUSE_R1200__,scene:new P.CommandScene(three,{projection,camera,spatial:true}),pen:new P.DrawCommands({canvas:{},makeCanvas:()=>({})})};};
 const reused=w=>{const before=w.scene.stats.rowsReusedR1704||0;for(let f=0;f<20;f++)w.scene.render(frame(w.pen,burst(f)));w.scene.render([]);return(w.scene.stats.rowsReusedR1704||0)-before;};
 const w=load(false);ok('기본은 켜져 있다',reused(w)>0);w.api.set(false);ok('끄면 다시 쓰지 않는다',reused(w)===0);w.api.set(true);ok('다시 켤 수 있다',reused(w)>0);ok('꺼 둔 설정으로 시작하면 처음부터 쓰지 않는다',reused(load(true))===0);
}
{// 텍스처
 const w=world();w.scene.render(frame(w.pen,[{id:'a:1',what:'image',image:images[4]}]));const map=w.scene.rows.get('a:1:0').mesh.material.map;w.scene.render([]);
 ok('치워 둔 조각은 그림을 붙들지 않는다(텍스처를 예전처럼 바로 버린다)',w.scene.textures.size===0&&w.dropped.texture===1);
 w.scene.render(frame(w.pen,[{id:'a:2',what:'image',image:images[5]},{id:'a:3',what:'image',image:images[5]}]));const maps=['a:2:0','a:3:0'].map(k=>w.scene.rows.get(k).mesh.material.map);ok('새 그림이 붙고 참조 수가 맞는다',maps[0]===maps[1]&&maps[0]!==map&&maps[0].image===images[5]&&w.scene.textures.get(images[5]).refs===2);
 w.scene.render([]);ok('다 사라지면 텍스처도 모두 놓는다',w.scene.textures.size===0);
}
{// 섞이면 안 되는 것
 const reuse=(a,b)=>{const w=world();w.scene.render(frame(w.pen,[a]));w.scene.render([]);const n=w.scene.stats.created;w.scene.render(frame(w.pen,[b]));return w.scene.stats.created===n;};
 const base={id:'k:1',what:'image'},tri={id:'k:1',what:'tri',paint:'#fff'},prop={kind:'prop',owner:{visualHospitalFrame:'gurney'}};
 ok('같은 종류는 다시 쓴다(기준)',reuse(base,{...base,id:'k:2'})&&reuse(tri,{...tri,id:'k:2'}));
 for(const [name,a,b] of [['다른 이름 줄기',base,{...base,id:'other:1'}],['다른 주인 종류',base,{...base,id:'k:2',kind:'enemy'}],['다른 섞기 방식(그림)',base,{...base,id:'k:2',blend:'lighter'}],['다른 섞기 방식(칠)',tri,{...tri,id:'k:2',blend:'screen'}],['그림과 칠',base,{...tri,id:'k:2'}],['칠과 선',tri,{id:'k:2',what:'line'}],['조형물',{...base,kind:'prop'},{...base,id:'k:2',kind:'prop'}],['병원 침대',{...base,...prop},{...base,id:'k:2',...prop}],['점 수가 다른 칠',tri,{id:'k:2',what:'circle',paint:'#fff'}]])ok('다시 쓰지 않는다: '+name,!reuse(a,b));
 const w=world(),clip=(id,on)=>{w.pen.reset(1);w.pen.scope({kind:'effect',id,x:15,y:15},()=>{if(on){w.pen.beginPath();w.pen.rect(600,300,20,20);w.pen.clip();}w.pen.drawImage(images[0],600,300,50,50);});return w.pen.commands;};w.scene.render(clip('k:1',true));w.scene.render([]);w.scene.render(clip('k:2',false));ok('다시 쓰지 않는다: 잘라 그린 그림',w.scene.stats.created===2);
 const g=world(),grad=id=>{g.pen.reset(1);g.pen.scope({kind:'effect',id,x:15,y:15},()=>{const c=g.pen.createRadialGradient(640,360,1,640,360,30);c.addColorStop(0,'#fff');c.addColorStop(1,'#000');g.pen.fillStyle=c;g.pen.beginPath();g.pen.arc(640,360,30,0,TURN);g.pen.fill();});return g.pen.commands;};g.scene.render(grad('k:1'));g.scene.render([]);g.scene.render(grad('k:2'));ok('다시 쓰지 않는다: 그러데이션 칠',g.scene.stats.created===2);
}
{// 버리기
 const w=world();for(let f=0;f<20;f++)w.scene.render(frame(w.pen,burst(f)));w.scene.render([]);const held=w.made.geometry-w.dropped.geometry;for(let f=0;f<400;f++)w.scene.render([]);
 ok('오래 안 쓴 조각은 버린다(400장면 뒤 0개)',held>0&&w.dropped.geometry===w.made.geometry&&w.dropped.material===w.made.material,[held,w.made,w.dropped]);
 const big=world();big.scene.render(frame(big.pen,Array.from({length:900},(_,i)=>({id:'d:'+i,what:'image'}))));big.scene.render([]);ok('치워 두는 수에는 끝이 있다(256개까지)',big.made.geometry-big.dropped.geometry<=256&&big.made.geometry-big.dropped.geometry>0,big.made.geometry-big.dropped.geometry);
 const c=world();for(let f=0;f<20;f++)c.scene.render(frame(c.pen,burst(f)));c.scene.clear();ok('지역을 떠날 때(clear) 치워 둔 것까지 모두 버린다',c.dropped.geometry===c.made.geometry&&c.dropped.material===c.made.material&&c.scene.textures.size===0&&c.scene.scene.children.length===0,[c.made,c.dropped]);
 c.scene.render(frame(c.pen,burst(3)));c.scene.dispose();ok('장면을 닫을 때(dispose)도 모두 버린다',c.dropped.geometry===c.made.geometry&&c.dropped.material===c.made.material);
}
const failed=checks.filter(c=>!c.pass);for(const c of checks)console.log((c.pass?'ok   ':'FAIL ')+c.name+(c.pass||c.detail===undefined?'':' '+JSON.stringify(c.detail).slice(0,500)));
console.log('R1704 CPU '+(checks.length-failed.length)+'/'+checks.length);process.exitCode=failed.length?1:0;
})().catch(error=>{console.error(error);process.exitCode=1;});
