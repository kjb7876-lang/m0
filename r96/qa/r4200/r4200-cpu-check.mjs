// R4200 힘을 모으는 손과 치는 손 — 모든 일반 몹 3D 모델을 진짜 three.js 로 움직여 재는 검사(화면 검증 아님)
// 완료 조건
//  1 한 팔로 치는 몹은 준비하는 동안 치지 않을 팔을 앞으로 뻗지 않는다(어깨에서 잰 손이 쉬는 자세보다 키의 10% 안. 몸통을 틀어 어깨가 나온 몫은 뺀다). 닿는 순간과 그 뒤의 자세는 예전 그대로.
//  2 치는 손끝이 닿는 순간 몸에서 가장 앞에 있고, 준비~닿는 순간 내내 같은 뼈에 붙어 있다. 좌우로 뒤집힌 몸에서는 손끝도 뒤집힌다.
//  4 큰 물건이 준비 끝에 제 얼굴을 덮으면 그때만 작아졌다가 날아가며 제 크기로 돌아온다. 얼굴에서 먼 물건은 예전 크기 그대로.
//  5 한꺼번에 읽은 모델은 한 장면에 하나씩 잰다(끊김 막기).
//  3 겨눌 때 맺히는 물건·처음 나가는 탄·빛줄기가 그 손끝에서 나오고, 곧 제 길로 들어선다. 판정 값은 그대로. 3D 가 아니면 예전 자리.
// 새 몹이 여기서 빨개지면: 팔 뼈 이름을 uaL·faL·haL(또는 armL·foreL·handL) 로 하고, 준비 자세에서 치는 팔을 앞세울 것. 표에 적을 것은 없다.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import os from 'node:os';import {fileURLToPath,pathToFileURL} from 'node:url';import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
const HERE=path.dirname(fileURLToPath(import.meta.url)),R=path.join(HERE,'..','..'),RT=path.join(R,'runtime-text'),SRC=process.env.R4200_SRC||path.join(R,'client-source'),read=f=>{try{return fs.readFileSync(path.join(SRC,f),'utf8');}catch(_){return '';}};
const main=read('mob-3d-hf-r1410.js'),hand=read('mob-strike-hand-r4200.js');
const load=(extra={})=>{const c={console,Math,Object,Map,Set,WeakMap,Number,Array,Float32Array,Infinity,...extra};c.window=c;vm.createContext(c);if(hand)vm.runInContext(hand,c);return c;};
const rows=[...main.matchAll(/^\s*(\w+):\{glb:'([^']+)',name:'([^']+)'(.*)$/gm)].map(m=>({k:m[1],glb:m[2],name:m[3],card:/card:true/.test(m[4]),strike:+(/strike:([\d.]+)/.exec(m[4])?.[1]||.5)}));
for(const m of main.matchAll(/^\s*(\w+):\['(assets\/[^']+\.glb)',[^\n]*?,'([^']+)',\w+\]/gm))rows.push({k:m[1],glb:m[2],name:m[3],card:false,strike:.5});/* 먼저 만든 몹 */
for(const m of main.matchAll(/TABLE\.(\w+)=\['(assets\/[^']+\.glb)',[^\n]*?,'([^']+)',\w+\]/g))rows.push({k:m[1],glb:m[2],name:m[3],card:false,strike:.5});
if(!isMainThread){
 const T=await import(pathToFileURL(path.join(R,'../docs/vendor/three/build/three.module.js')).href);globalThis.self??=globalThis;
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'r4200-'));fs.mkdirSync(tmp+'/build');fs.writeFileSync(tmp+'/package.json','{"type":"module"}');fs.writeFileSync(tmp+'/build/three.module.js',`export * from ${JSON.stringify(pathToFileURL(path.join(R,'../docs/vendor/three/build/three.module.js')).href)};`);fs.cpSync(path.join(RT,'vendor/three/examples'),tmp+'/examples',{recursive:true});
 const {GLTFLoader}=await import(pathToFileURL(tmp+'/examples/jsm/loaders/GLTFLoader.js').href),{MeshoptDecoder}=await import(pathToFileURL(tmp+'/examples/jsm/libs/meshopt_decoder.module.js').href);await MeshoptDecoder.ready;fs.rmSync(tmp,{recursive:true,force:true});
 /* 그림은 재는 데 필요 없다 */
 const bare=b=>{const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n));for(const m of j.materials||[])for(const k of Object.keys(m))if(k!=='name')delete m[k];delete j.textures;delete j.images;let s=Buffer.from(JSON.stringify(j));s=Buffer.concat([s,Buffer.alloc((4-s.length%4)%4,32)]);const h=Buffer.alloc(20);b.copy(h,0,0,20);h.writeUInt32LE(s.length,12);const o=Buffer.concat([h,s,b.subarray(20+n)]);o.writeUInt32LE(o.length,8);return o.buffer.slice(o.byteOffset,o.byteOffset+o.length);};
 const api=load().__STORYWORLD_STRIKE_HAND_R4200__,v=new T.Vector3(),END=['ha','hand','fa','fore','ua','arm'];
 for(const q of workerData){const o={k:q.k,name:q.name};try{const f=path.join(RT,q.glb);const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bare(fs.readFileSync(f)),'');
  const pick=re=>g.animations.find(a=>re.test(a.name)),attack=pick(/^attack/i),idle=pick(/^idle/i),by={},S=g.scene;S.traverse(b=>{by[b.name]??=b;});
  const hit=attack.duration*q.strike,m=new T.AnimationMixer(S),pose=(c,t)=>{m.stopAllAction();const a=m.clipAction(c);a.reset().play();a.time=Math.min(c.duration*.999,t);m.update(0);S.updateMatrixWorld(true);};
  const meshes=[];S.traverse(b=>{if(b.isSkinnedMesh)meshes.push(b);});const all=()=>{const L=[];for(const e of meshes){const n=e.geometry.attributes.position.count,s=Math.max(1,Math.floor(n/900));for(let i=0;i<n;i+=s){e.getVertexPosition(i,v);v.applyMatrix4(e.matrixWorld);L.push([v.x,v.y,v.z]);}}return L;};
  pose(idle,0);const P0=all(),ys=P0.map(p=>p[1]),lo=Math.min(...ys),H=Math.max(...ys)-lo;pose(attack,hit);const before=all();
  m.stopAllAction();m.uncacheRoot(S);const h=api?.tune({scene:S,attack,idle,T,at:hit})||null;
  const core=['chest','spine','body','hips','root'].map(n=>by[n]).find(Boolean),end=s=>END.map(n=>by[n+s]).find(Boolean),from=b=>v.setFromMatrixPosition(b.matrixWorld).z,fwd=s=>(from(end(s))-from(core))/H,arm=s=>(from(end(s))-from(by['ua'+s]||by['arm'+s]||core))/H;
  pose(attack,hit);const after=all();o.drift=Math.max(...after.map((p,i)=>Math.hypot(p[0]-before[i][0],p[1]-before[i][1],p[2]-before[i][2])))/H;
  if(end('L')&&end('R')&&core){const L=fwd('L'),Q=fwd('R');if(Math.abs(L-Q)>.12){const s=L>Q?'L':'R',f=s==='L'?'R':'L';pose(idle,0);const r=arm(f);let push=-9;for(const u of [.3,.45,.6,.7,.8,.86]){pose(attack,hit*u);push=Math.max(push,arm(f)-r);}o.side=s;o.push=push;o.said=h?.side;o.held=!!h?.held;}}
  o.calmed=h?.calmed||0;o.head=!!h?.head;/* 머리뼈에 살이 붙은 몹만(빈 이름표 뼈는 얼굴이 없다) */o.hasHead=meshes.some(e=>{const n=e.skeleton.bones.findIndex(b=>b.name==='head'),I=e.geometry.attributes.skinIndex,w=e.geometry.attributes.skinWeight;if(n<0)return false;let c=0;for(let j=0;j<I.count;j++)for(let q=0;q<4;q++)if(I.getComponent(j,q)===n&&w.getComponent(j,q)>.6){c++;break;}return c>I.count*.01;});o.grip=h?.grip||[];
  if(o.grip.length){pose(attack,hit);const zs=after.filter(p=>p[1]>lo+H*.06).map(p=>p[2]).sort((a,b)=>b-a),z=o.grip.map(g=>v.fromArray(g.local).applyMatrix4(by[g.bone].matrixWorld).z);o.short=(zs[Math.floor(zs.length*.004)]-Math.max(...z))/H;
   /* 화면 왼쪽을 볼 때 좌우를 뒤집는 몸(mirror)에서도 손끝은 같은 뼈를 따라 뒤집힌다 */
   const cam=new T.OrthographicCamera(-640,640,360,-360,.1,1e4);cam.position.set(0,0,1e3);cam.updateMatrixWorld(true);const root=new T.Group();root.add(S);const i={visible:true,x:0,y:0,g:root,model:S},r={camera:cam,projection:{width:1280,height:720,worldToScreen:()=>({x:640,y:360})}};
   const a=api.screen(i,h,r);root.scale.x=-1;const b=api.screen(i,h,r);if(o.head&&a)o.headAt=[a.head?.x,a.head?.y,a.head?.r,h.height];o.mirror=!!a&&!!b&&Math.abs(a.x+b.x)<1e-3&&Math.abs(a.y-b.y)<1e-3;}
 }catch(e){o.err=String(e?.stack||e).slice(0,300);}parentPort.postMessage(o);}
}else{
 let good=0,n=0;const ok=(t,r)=>{n++;const p=r===true;good+=p;console.log((p?'ok   ':'FAIL ')+t+(p?'':'  '+JSON.stringify(r)?.slice(0,1500)));},none=l=>!l.length||l;
 const only=process.env.ONLY?.split(','),todo=rows.filter(q=>!q.card&&(!only||only.includes(q.k))&&fs.existsSync(path.join(RT,q.glb))),N=Math.min(4,os.cpus().length),got=[];
 await Promise.all(Array.from({length:N},(_,i)=>new Promise((res,rej)=>{const w=new Worker(fileURLToPath(import.meta.url),{workerData:todo.filter((_,j)=>j%N===i)});w.on('message',m=>got.push(m));w.on('error',rej);w.on('exit',res);})));
 if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(got));
 ok('모델을 모두 읽고 쟀다('+got.length+'종, 한 팔로 치는 몹 '+got.filter(q=>q.side).length+')',got.length===todo.length&&(only||got.length>220)&&none(got.filter(q=>q.err)));
 ok('준비하는 동안 치지 않을 팔을 앞으로 뻗지 않는다',none(got.filter(q=>q.side&&!q.held&&q.push>.10).sort((a,b)=>b.push-a.push).map(q=>q.name+' '+q.push.toFixed(2))));
 ok('치는 팔을 옳게 고른다',none(got.filter(q=>q.side&&q.said!==q.side).map(q=>[q.name,q.side,q.said])));
 ok('닿는 순간의 자세는 그대로다(키의 1% 안)',none(got.filter(q=>!(q.drift<=.01)).map(q=>[q.name,q.drift])));
 ok('모든 몹에 손끝이 있고 닿는 순간 가장 앞에 있다(키의 14% 안)',none(got.filter(q=>!q.err&&!(q.grip.length&&q.short<=.14)).map(q=>[q.name,q.side||'',+q.short?.toFixed(2)])));
 ok('좌우로 뒤집힌 몸에서는 손끝도 뒤집힌다',none(got.filter(q=>!q.err&&!q.mirror).map(q=>q.name)));
 /* 이펙트가 나오는 자리 */
 const world=(grip)=>{const at=[];let tx=0,ty=0,st=[];const ctx={commands:[],filter:'none',globalAlpha:1,globalCompositeOperation:'',save(){st.push([tx,ty]);},restore(){[tx,ty]=st.pop();},translate(x,y){tx+=x;ty+=y;},rotate(){},scale(){},drawImage(im,...a){at.push({p:im.path,x:tx,y:ty,w:Math.abs(a.length>4?a[6]:a[2])});},scope(o,f){f();}};
  const c=load({JSON,String,Date,ctx,time:10,zoom:1,W:1280,H:720,TILE:32,settings:{},started:true,loading:false,player:{x:9,y:9,hp:100},room:{id:'q',enemies:[]},effects:[],projectiles:[],actorHeight:()=>60,project:(x,y)=>({x:(x-y)*32+640,y:(x+y)*16+200}),localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'complete'},addEventListener(){},addImage(){},readyImage:p=>({image:{path:p,width:1152,height:192,naturalWidth:1152,naturalHeight:192}}),drawProjectile(){},drawEffect(){},hurt(){},tick(){}});
  c.__STORYWORLD_MOB3D_R1410__={grip:()=>grip};vm.runInContext(read('mob-shots-r2700.js'),c);c.at=at;c.S=c.__STORYWORLD_MOB_SHOT_R2700__;return c;};
 const U={laser:{len:7.5,life:.32},radiation:{radius:1.15,flight:.55,pool:2.2},bomb:{radius:1.2,flight:.7,blast:.9},dark:{speed:5.5,reach:7.5,impact:.45},fire:{speed:6,reach:7.5,impact:.55}},WHO={laser:'이동문 청람잔영',radiation:'기계화 문턱 관측거미',bomb:'가짜 자비 수집가',dark:'흑마법사의 저주창',fire:'검은기둥 주문사'};
 const G={x:-37,y:-71},e={id:1,x:1,y:1},foot={x:640,y:232},things=(c,f)=>{c.at.length=0;f();return c.at.filter(q=>/r2700\/(?!t_|shadow|b_)/.test(q.p)&&!/laser-aim/.test(q.p));};
 for(const k of Object.keys(U)){const run=g=>{const c=world(g),s=c.S.sigFor(WHO[k]),x={kind:k,owner:1,scale:1,u:U[k],ox:1,oy:1,a:.7,t0:10,tx:6,ty:6,len:7.5,life:U[k].life||2,sig:s},keep=JSON.stringify({...x,sig:0});return {tele:things(c,()=>c.S.tele(c.ctx,{...e,name:WHO[k]},k,.6,{a:.7,x:6,y:6},1,s)),t0:things(c,()=>c.S.live(c.ctx,x,0,10)),mid:things(c,()=>c.S.live(c.ctx,x,.3,10.3)),same:(({sa,shown,...o})=>JSON.stringify({...o,sig:0}))(x)===keep};};
  const a=run(G),b=run(null),near=(q,w,d)=>q.length>0&&Math.hypot(q.reduce((s,p)=>s+p.x,0)/q.length-w.x,q.reduce((s,p)=>s+p.y,0)/q.length-w.y)<=d,tip={x:foot.x+G.x,y:foot.y+G.y};
  ok(k+': 겨눌 때 치는 손끝에 맺힌다',near(a.tele,tip,1)||a.tele);ok(k+': 처음에 손끝에서 나간다',near(a.t0,tip,9)||a.t0);
  if(k!=='laser')ok(k+': 0.3초 뒤에는 예전과 같은 길에 있다',JSON.stringify(a.mid)===JSON.stringify(b.mid)&&a.mid.length>0||[a.mid,b.mid]);
  ok(k+': 판정 값은 그대로',a.same);ok(k+': 3D 가 아니면 예전 자리(몸 앞)',b.tele.length>0&&Math.abs(b.tele[0].y-foot.y+30)<12||b.tele);}
 {const c=world(G);c.room.enemies=[{id:7,name:'수렁 주문사',ai:'ranged',hp:10}];const b={id:3,x:1,y:1,vx:4,vy:0,owner:7,friendly:false,asset:'assets/vfx/generated/v300/projectile-core.webp',scale:1.05,age:0},q=JSON.stringify(b),r=things(c,()=>c.drawProjectile(b));ok('엔진 기본 탄도 손끝에서 나가고 값은 그대로',r.length>0&&Math.hypot(r[0].x-foot.x-G.x,r[0].y-foot.y-G.y)<9&&JSON.stringify(b)===q||r);}
 ok('머리뼈가 있는 몹은 얼굴 자리를 안다',none(got.filter(q=>!q.err&&q.hasHead&&!(q.headAt?.every(Number.isFinite)&&q.headAt[1]<0&&q.headAt[2]>0&&q.headAt[2]<q.headAt[3]*.5)).map(q=>[q.name,q.headAt])));
 {const draw=(head,age)=>{const c=world({x:-6,y:-90,head}),s=c.S.sigFor(WHO.bomb),x={kind:'bomb',owner:1,scale:1,u:U.bomb,ox:1,oy:1,a:.7,t0:10,tx:6,ty:6,sig:s},w=q=>Math.max(...q.map(p=>p.w)),t=w(things(c,()=>c.S.tele(c.ctx,{...e,name:WHO.bomb},'bomb',.95,{a:.7,x:6,y:6},1,s)));return [t,...[0,.12,.3].map(a=>w(things(c,()=>c.S.live(c.ctx,x,a,10+a))))];};
  const none0=draw(undefined),far=draw({x:-6,y:-900,r:12}),near=draw({x:0,y:-92,r:12});
  ok('얼굴에서 먼 물건은 크기 그대로',none0.every(Number.isFinite)&&JSON.stringify(far)===JSON.stringify(none0)||[none0,far]);
  ok('얼굴을 덮는 물건은 70% 안팎으로 작아지고 처음 날 때도 이어진다',near[0]/none0[0]<=.75&&near[0]/none0[0]>=.6&&near[1]/none0[1]<=.76||[none0,near]);
  ok('날아가며 제 크기로 돌아온다',near[2]>near[1]&&near[2]<none0[2]&&near[3]===none0[3]||[none0,near]);}
 {const c=load({setTimeout,Promise,performance,Date}),t=c.__STORYWORLD_STRIKE_HAND_R4200__?.turn,at=[],t0=performance.now();if(t)await Promise.all([0,1,2].map(()=>t().then(()=>at.push(performance.now()-t0))));
  ok('한꺼번에 읽은 모델은 한 장면에 하나씩 잰다',at.length===3&&at[0]<12&&at[1]-at[0]>=12&&at[2]-at[1]>=12||at);ok('R1410 이 차례를 기다린다',/await window\.__STORYWORLD_STRIKE_HAND_R4200__\?\.turn/.test(main));}
 ok('R1210 의 옛 그림도 손끝을 묻는다',/STRIKE_HAND_R4200__\?\.of\?\.\(e\)/.test(read('dys-ranged-r1210.js')));
 ok('R1410 이 모델을 읽을 때 맞추고 손끝을 알려 준다',/STRIKE_HAND_R4200__\?\.tune/.test(main)&&/grip:id=>/.test(main));
 const html=fs.readFileSync(path.join(RT,'index.html'),'utf8');ok('게임이 새 파일을 읽는다',/<script src="\.\/mob-strike-hand-r4200\.js"><\/script>/.test(html));
 console.log(good+'/'+n);process.exitCode=good===n?0:1;}
