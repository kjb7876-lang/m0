// R1612 누운 기억사수가 화면에서 가장 흰 덩어리로 보이지 않게: 눕는 만큼 빛 받는 면이 가라앉고, 일어나면 그대로 돌아온다.
//  심사 권고(#1758): 누운 등 가운데와 두건 밑을 10~15% 어둡게. 등에만 그늘을 칠한 판은 게임 화면에서 2~3% 밖에 안 어두워졌다(밝은 끝을 눌러 주는 식이 차이를 지웠다).
//  node r96/qa/r1612/r1612-gunner-lie-cpu-check.cjs   (three 는 빌드된 site 것을 쓴다)
//  LOOK=<예전 hero-look 파일> 을 주면 그 판으로 잰다(고치기 전 실패 확인용).
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url'),R=path.join(__dirname,'..','..'),{max,min,abs,exp}=Math;
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;},rd=p=>fs.readFileSync(path.join(R,p)),buf=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length),r3=v=>+(+v).toFixed(3);
const w={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Promise,Error,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,Symbol,RegExp,isFinite,Infinity,NaN,localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0}};w.window=w;
const lookSrc=process.env.LOOK?fs.readFileSync(process.env.LOOK,'utf8'):String(rd('client-source/hero-look-r1600.js'));vm.runInNewContext(String(rd('client-source/hero-rig-r1600.js')),w);vm.runInNewContext(lookSrc,w);
const RIG=w.__STORYWORLD_HERO_RIG_R1600__,LK=w.__STORYWORLD_HERO_LOOK_R1600__,HEROES=['gunner','slayer','seoha','neon','michaela','lauren','hunter','persona','ego'],CD=.5;
(async()=>{const T=await import(pathToFileURL(path.join(R,'hospital-three-pc/site/vendor/three/build/three.module.js')).href);
 const bin=id=>buf(rd(`runtime-text/assets/r1600/${id}-motion.bin`));
 const stand=(id,opt={over:true})=>{const m=RIG.readMotion(bin(id)),d=m.def,B=d.names.map((nm,i)=>{const b=new T.Bone();b.name=nm;b.position.fromArray(d.t[i]);if(d.q)b.quaternion.fromArray(d.q[i]);return b;}),root=new T.Group();d.parents.forEach((p,i)=>(p<0?root:B[p]).add(B[i]));root.updateMatrixWorld(true);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,.1,0,0,0,.1,0]),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,0,1,0,0,1,0,0,1]),3));g.setIndex([0,1,2]);const h=g.clone();g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(12),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]),4));
  const s=new T.SkinnedMesh(g,new T.MeshStandardMaterial({name:'body'}));s.name=id+'-body-r1600';root.add(s);s.bind(new T.Skeleton(B));const W=B[d.names.indexOf('Weapon')];if(W){const x=new T.Mesh(h,new T.MeshStandardMaterial({name:'weapon'}));x.name=id+'-weapon-r1600';W.add(x);}
  const L=LK.mount(T,root,bin(id),id,opt),I={x:0,y:0,z:0,yaw:.785,moving:false,dead:false};let k=0;const lit=()=>L.uniforms.uLit.value.toArray(),run=(sec,f,dt=1/60)=>{const o=[];for(let i=0;i<Math.round(sec/dt);i++){if(I.moving){I.x+=Math.sin(I.yaw)*6.47*dt;I.z+=Math.cos(I.yaw)*6.47*dt;}L.update(dt,I);o.push(lit());f?.();}return o;};
  return{L,I,run,lit,m,hit(){I.attack={id:++k,lead:.18,cd:CD,k:0};},cast(name){I.skill={id:++k,name};},stop(){I.attack=I.skill=null;I.moving=false;},pelvis(){const p=[0,0,0];L.rig.at(L.rig.ix.Pelvis,null,p);return p[1];}};};
 // 셰이더와 같은 식: 빛 받는 면의 색 → 밝은 끝을 눌러 화면 밝기
 const tone=c=>min(c,.80)+.16*(1-exp(-max(c-.80,0)/.16)),seen=(own,l)=>tone(own*l);ok(lookSrc.includes('c=min(c,.80)+.16*(1.-exp(-max(c-.80,0.)/.16));'),'셰이더가 밝은 끝을 누르는 식이 이 검사와 같음');
 const same=(a,b)=>a.every((v,i)=>v===b[i]),step=(o,l0)=>max(...o.map((v,i)=>i?abs(v[0]-o[i-1][0])/l0[0]:0));
 {const A=stand('gunner'),l0=A.lit(),up=[];
  up.push(...A.run(.6));A.I.moving=true;up.push(...A.run(.8));A.I.moving=false;up.push(...A.run(.4));for(let i=0;i<4;i++){A.hit();up.push(...A.run(CD));}A.stop();up.push(...A.run(.6));for(const s of ['Q','W','E','R']){A.cast(s);up.push(...A.run(1.2));A.stop();up.push(...A.run(.4));}A.I.guard=true;up.push(...A.run(.5));A.I.guard=false;up.push(...A.run(.4));
  ok(up.every(v=>same(v,l0)),'서 있고 달리고 쏘고 기술 쓰고 막는 동안은 밝기가 그대로',[up.length,l0]);}
 const ways={서있다:A=>{A.run(.8);},달리다:A=>{A.run(.4);A.I.moving=true;A.run(.7);A.I.moving=false;},쏘다:A=>{A.run(.4);A.hit();A.run(.2);A.I.attack=null;},'기술 쓰다':A=>{A.run(.4);A.cast('W');A.run(.35);A.I.skill=null;}};
 for(const [name,go] of Object.entries(ways)){const A=stand('gunner'),l0=A.lit();go(A);A.I.dead=true;const f=A.run(1.6),l=A.lit(),k=l[0]/l0[0],d=[.78,.84,.90].map(o=>1-seen(o,l[0])/seen(o,l0[0]));
  ok(d.every(x=>x>=.095&&x<=.20),name+' 쓰러져 누우면 흰 외투의 빛 받는 면이 화면에서 10~20% 어두움',d.map(r3));ok(l.every((v,i)=>abs(v/l0[i]-k)<1e-9),name+' 색은 바뀌지 않음(세 빛깔이 같은 비율)',r3(k));
  ok(step(f,l0)<=.05,name+' 쓰러지는 동안 한 장면에 5% 넘게 튀지 않음',r3(step(f,l0)));{let b=0;for(let i=1;i<f.length;i++)b=max(b,f[i][0]-f[i-1][0]);ok(b/l0[0]<=.02,name+' 쓰러지며 다시 밝아지지 않음',r3(b/l0[0]));}
  A.I.dead=false;const u=A.run(2.4);ok(same(A.lit(),l0)&&step(u,l0)<=.05,name+' 일어나면 깜빡이지 않고 처음 밝기로 돌아옴',[r3(A.lit()[0]),r3(step(u,l0))]);}
 {/* 경계: 누운 채 다른 자리에서 되살아나기(자리가 튐), 길이 0 장면, 초당 24·144장 */const A=stand('gunner'),l0=A.lit();A.run(.5);A.I.dead=true;A.run(1.5);const low=A.lit()[0];A.I.dead=false;A.I.x+=30;A.I.z-=12;A.run(2.4);ok(low<l0[0]&&same(A.lit(),l0),'멀리 옮겨져 되살아나도 어두운 채로 남지 않음',[r3(low),r3(A.lit()[0])]);
  const B=stand('gunner');B.run(.5);B.I.dead=true;B.L.update(0,B.I);const z=B.lit();B.run(1.5);const e=B.lit()[0];for(let i=0;i<20;i++)B.L.update(0,B.I);ok(z.every(Number.isFinite)&&B.lit()[0]===e,'길이 0 장면에서도 값이 멀쩡함',[r3(z[0]),r3(e)]);
  const F=[24,144].map(h=>{const C=stand('gunner');C.run(.5,null,1/h);C.I.dead=true;C.run(1.6,null,1/h);return C.lit()[0];});ok(F.every(v=>abs(v-low)/l0[0]<=.01),'초당 24장과 144장에서도 같은 밝기로 누움',F.map(r3));}
 {/* 탑: 어두운 방에 맞춘 밝기에서도 같은 비율로 */const A=stand('gunner',{light:[.28,-.42],tune:{lit:[.80,.80,.82],shade:[.5,.5,.55]}}),l0=A.lit();A.run(.5);ok(same(A.lit(),l0),'탑 밝기로 서 있을 때 그대로',l0.map(r3));A.I.dead=true;A.run(1.6);const k=A.lit()[0]/l0[0];A.I.dead=false;A.run(2.4);ok(k<.9&&k>.6&&same(A.lit(),l0),'탑에서도 누우면 가라앉고 일어나면 돌아옴',r3(k));}
 for(const id of HEROES.slice(1)){const A=stand(id),l0=A.lit();A.run(.5);A.I.dead=true;const f=A.run(1.6);const p=A.pelvis();ok(p<.45&&f.every(v=>same(v,l0)),id+' 는 누워도 밝기가 예전 그대로(심사에서 지적되지 않은 영웅)',r3(p));}
 console.log(`\n${n-fail}/${n} ok, ${fail} FAIL`);process.exit(fail?1:0);})().catch(e=>{console.log('FAIL '+String(e.stack).slice(0,600));process.exit(1);});
