// R1942 진짜 입체 보스의 몸 검사(Node, GPU 없음). 게임이 받는 GLB 를 그대로 읽어 꼭짓점을 뼈로 움직여 보고 잰다.
//  카드 인형은 원화 조각의 차례로 검사하지만(r1591 ⑧~⑫), 돌려 볼 수 있는 입체 몸은 '무기가 어디에 닿나, 감춘 것이 비치지 않나, 바닥을 뚫지 않나'를 좌표로 본다.
//  표 한 줄 = 보스 하나. hide: 평소 몸속에 감춘 뼈(반지름·높이 한도), hit: 닿는 순간 무기 뼈가 닿는 앞쪽 거리(m), wide: 휘두를 때 퍼지는 뼈, fall: 쓰러진 끝의 높이 한도
'use strict';
const fs=require('node:fs'),path=require('node:path'),{stage,modules,RT}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const B={
 '봉합부인':{glb:'assets/r1590/samong-s01-boss-suture-lady.glb',clips:['idle','walk','turn','atk1','atk2','cast','hit','death'],loops:['idle','walk','turn'],
  hide:{big:{re:/^gs/,r:.30,y:1.75,free:['atk1','death']},needle:{re:/^(nd|th\d)$/,r:.30,y:1.75,free:['cast','death']}},
  hit:{atk1:{re:/^gs[AB]$/,near:1.4,far:2.3,low:.45,high:1.25},cast:{re:/^nd$/,near:1.0,far:2.1,low:.7,high:2.2}},
  open:{clip:'atk1',re:[/^gsA$/,/^gsB$/],wide:[.70,.55],shut:.20},
  wide:{clip:'atk2',re:/^s[LR]2$/,r:.95},head:/^(head|g[flrbt])$/,fall:{top:1.05,head:.75}},
 // 얼굴 없는 순찰자: 얼굴의 금은 쓰러질 때만 앞에서 보이고, 큰 쇠열쇠는 닿는 순간 앞에, 발소리 기술은 오른발을 들었다 내리찍고, 열쇠 꾸러미는 몸보다 먼저 바닥에 떨어진다
 '순찰자':{glb:'assets/r1590/samong-s02-boss-patroller.glb',clips:['idle','walk','turn','atk1','atk2','cast','hit','death'],loops:['idle','walk','turn'],
  hide:{},at:{atk2:.86},crack:{re:/^crk$/,bone:'head',free:'death'},
  hit:{atk1:{re:/^ky0$/,near:1.3,far:2.2,low:.65,high:1.45},atk2:{re:/^ky0$/,near:1.1,far:2.1,low:.45,high:1.45}},
  stamp:{clip:'cast',re:/^ftR$/,up:[.74,.35],down:[.98,.03,.2]},drop:{re:/^(ring|ky\d)$/,top:.22},head:/^(head|h[fsb])$/,fall:{top:.75,head:.40}},
};
(async()=>{const {T,GLTFLoader,MeshoptDecoder}=await modules(),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
 for(const [name,k] of Object.entries(B)){const f=path.join(RT,k.glb),t=m=>name+': '+m;ok(fs.existsSync(f),t('모델 파일'));if(!fs.existsSync(f))continue;
  const b=fs.readFileSync(f),g=await new Promise((r,j)=>L.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',r,j)),X=[];g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.isSkinnedMesh)X.push(o);});
  const C=Object.fromEntries(g.animations.map(a=>[a.name,a]));ok(k.clips.every(c=>C[c]),t('동작이 모두 있음'),k.clips.filter(c=>!C[c]));if(!k.clips.every(c=>C[c]))continue;
  const sig=a=>a.tracks.map(q=>q.name).sort().join();ok(k.clips.every(c=>sig(C[c])===sig(C.idle)),t('모든 동작이 같은 뼈를 모두 정함(끊겨도 어긋난 채 남지 않음)'),k.clips.filter(c=>sig(C[c])!==sig(C.idle)));
  let X9={};g.scene.traverse(o=>{if(o.userData?.clips)X9=o.userData;});const free=new Set(Object.keys(X9.tails||{}));/* 끈·끈에 단 것은 게임이 그때그때 흔들고 바닥도 게임이 막는다 */
  const mx=new T.AnimationMixer(g.scene),v=new T.Vector3(),m4=new T.Matrix4();
  /** 동작 c 의 t 초에서 모든 꼭짓점 자리(m)와, 꼭짓점마다 가장 센 뼈 이름 */
  const own=X.flatMap(o=>{const si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight,r=[];for(let i=0;i<si.count;i++){let j=0,w=-1;for(let q=0;q<4;q++)if(sw.getComponent(i,q)>w){w=sw.getComponent(i,q);j=si.getComponent(i,q);}r.push(o.skeleton.bones[j].name);}return r;});
  const pose=(c,t)=>{mx.stopAllAction();const a=mx.clipAction(C[c]);a.setLoop(T.LoopOnce);a.clampWhenFinished=true;a.play();mx.setTime(Math.min(t,C[c].duration-1e-4));g.scene.updateMatrixWorld(true);const P=[];for(const o of X){o.skeleton.update();for(let i=0,e=o.geometry.attributes.position.count;i<e;i++){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld);P.push([v.x,v.y,v.z]);}}return P;};
  const pick=(P,re)=>P.filter((_,i)=>re.test(own[i])),max=(P,f)=>P.reduce((a,p)=>Math.max(a,f(p)),-1e9),min=(P,f)=>P.reduce((a,p)=>Math.min(a,f(p)),1e9),R=p=>Math.hypot(p[0],p[2]),r2=x=>+x.toFixed(2),times=(c,q)=>Array.from({length:q},(_,i)=>C[c].duration*i/(q-1)),all={};
  for(const c of k.clips)all[c]=times(c,c==='death'?14:9).map(q=>pose(c,q));
  ok(Object.values(all).flat().every(P=>P.every(p=>p.every(Number.isFinite))),t('모든 동작에서 꼭짓점 자리가 정상'));
  const low=Object.fromEntries(k.clips.map(c=>[c,r2(Math.min(...all[c].map(P=>min(P.filter((_,i)=>!free.has(own[i])),p=>p[1]))))]));ok(Object.values(low).every(y=>y>-.06),t('어느 동작에서도 바닥을 뚫지 않음'),low);
  for(const c of k.loops){const a=all[c][0],z=all[c].at(-1);let d=0;for(let i=0;i<a.length;i++)d=Math.max(d,Math.hypot(a[i][0]-z[i][0],a[i][1]-z[i][1],a[i][2]-z[i][2]));ok(d<.03,t(c+' 이 끊김 없이 이어짐(처음과 끝이 같은 자세)'),r2(d));}
  for(const [w,h] of Object.entries(k.hide))for(const c of k.clips)if(!h.free.includes(c)){const q=all[c].map(P=>pick(P,h.re)),r=Math.max(...q.map(P=>max(P,R)));/* 몸통 축은 골반이 옮겨 다니므로 그 순간 치마 허리의 가운데에서 잰다 */
    const off=Math.max(...all[c].map((P,i)=>{const s=pick(P,/^(hip|skirt)$/),cx=s.reduce((a,p)=>a+p[0],0)/s.length,cz=s.reduce((a,p)=>a+p[2],0)/s.length;return max(q[i],p=>Math.hypot(p[0]-cx,p[2]-cz));})),y=Math.max(...q.map(P=>max(P,p=>p[1])));ok(q[0].length>0&&off<h.r&&y<h.y,t(c+' 동안 감춘 '+(w==='big'?'큰 가위':'바늘과 실')+'이 몸속에 있음'),[r2(off),r2(y)]);}
  const at=c=>k.at?.[c]??({atk1:.86}[c]??.98);
  for(const [c,h] of Object.entries(k.hit)){const P=pick(pose(c,at(c)),h.re),z=max(P,p=>p[2]),tip=P.find(p=>p[2]===z);ok(z>=h.near&&z<=h.far&&tip[1]>=h.low-.2&&tip[1]<=h.high,t(c+' 이 닿는 순간 무기 끝이 앞 '+h.near+'~'+h.far+' m'),tip.map(r2));}
  if(k.open){const o=k.open,ends=q=>o.re.map(re=>{const P=pick(pose(o.clip,q),re),z=max(P,p=>p[2]);return P.find(p=>p[2]===z);}),d=q=>{const [a,b]=ends(q);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);};ok(d(o.wide[0])>=o.wide[1],t('닿기 전에 가윗날이 크게 벌어짐'),r2(d(o.wide[0])));ok(d(at(o.clip))<=o.shut,t('닿는 순간 가윗날이 맞물림'),r2(d(at(o.clip))));}
  if(k.crack){const c0=k.crack,bn=X[0].skeleton.bones.find(q=>q.name===c0.bone),inv=new T.Matrix4(),tri=X.flatMap((o,q)=>{const b0=X.slice(0,q).reduce((a,p)=>a+p.geometry.attributes.position.count,0),ix=o.geometry.index;return Array.from({length:ix.count/3},(_,i)=>[0,1,2].map(j=>b0+ix.getX(i*3+j)));});
   /* 얼굴 앞에서 똑바로 볼 때 금이 맨 앞에 보이는 꼭짓점의 몫 */
   const seen=P=>{inv.copy(bn.matrixWorld).invert();const H=P.map(p=>v.set(...p).applyMatrix4(inv).toArray()),ids=P.map((_,i)=>i).filter(i=>c0.re.test(own[i])),near=tri.filter(q=>q.some(i=>!c0.re.test(own[i])));let k9=0;for(const i of ids){const [x,y,z]=H[i];let top=-1e9;for(const q of near){const [a,b,c]=q.map(j=>H[j]);if(Math.min(a[0],b[0],c[0])>x||Math.max(a[0],b[0],c[0])<x||Math.min(a[1],b[1],c[1])>y||Math.max(a[1],b[1],c[1])<y)continue;const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-12)continue;const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/d,w=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/d;if(u<0||w<0||u+w>1)continue;top=Math.max(top,u*a[2]+w*b[2]+(1-u-w)*c[2]);}if(z>top)k9++;}return r2(k9/Math.max(1,ids.length));};
   for(const c of k.clips)if(c!==c0.free){const m=Math.max(...[.1,.45,.6,.8].map(f=>seen(pose(c,C[c].duration*f))));ok(m===0,t(c+' 동안 얼굴의 금이 보이지 않음'),m);}
   const D=C.death.duration,a=seen(pose('death',.1)),b=seen(pose('death',D));ok(a===0&&b>.6,t('쓰러질 때 처음엔 멀쩡하던 빈 얼굴에 금이 드러남'),[a,b]);}
  if(k.stamp){const q=k.stamp,lo=t9=>{const P=pick(pose(q.clip,t9),q.re);return [min(P,p=>p[1]),max(P,p=>p[2])];},u=lo(q.up[0]),d=lo(q.down[0]);ok(u[0]>=q.up[1],t(q.clip+' 에서 발을 높이 들었다가'),u.map(r2));ok(d[0]<=q.down[1]&&d[1]>=q.down[2],t(q.clip+' 이 닿는 순간 그 발이 앞 바닥을 딛음'),d.map(r2));}
  if(k.drop){const P=pick(pose('death',C.death.duration),k.drop.re),y=max(P,p=>p[1]);ok(P.length>0&&y<k.drop.top,t('손에서 놓친 것이 바닥에 납작하게 놓임'),r2(y));const m=pick(pose('death',.6),k.drop.re);ok(max(m,p=>p[1])>.5,t('놓치기 전에는 손에 들려 있음'),r2(max(m,p=>p[1])));}
  if(k.wide){const w=k.wide,P=pose(w.clip,at(w.clip)),r=max(pick(P,w.re),R),r0=max(pick(all.idle[0],w.re),R),hem=Q=>max(Q.filter((_,i)=>/^k\d+c$/.test(own[i])),R);ok(r>=w.r&&r>r0*1.25,t('돌며 후려칠 때 소매가 넓게 퍼짐'),[r2(r0),r2(r)]);ok(hem(P)>hem(all.idle[0])*1.04,t('돌 때 치맛단이 퍼짐'),[r2(hem(all.idle[0])),r2(hem(P))]);}
  const E=all.death.at(-1),top=max(E,p=>p[1]),hd=pick(E,k.head),hy=hd.reduce((a,p)=>a+p[1],0)/hd.length,top0=max(all.idle[0],p=>p[1]);ok(top<k.fall.top&&hy<k.fall.head&&top<top0*.5,t('쓰러지면 바닥에 납작한 더미가 됨(서 있는 키의 절반 아래)'),{키:r2(top0),끝:r2(top),머리:r2(hy)});
 }
 // 납작한 무기(가위)는 어느 쪽에서 봐도 넓은 면이 보이게 제 축으로 돈다(GLB 의 flat 칸). 안 적은 보스는 그대로
 {const dt=1/60,ON={'storyworld.r1396.mob3d':'on'},open=async(name,zone,path9,room)=>{const S=await stage({kid:path9[0],room:{id:zone,layer:'STORY',enemies:[],...room},storage:ON}),e=S.boss({name,x:3,y:5}),d=S.draw;S.draw=(q,x,y={})=>d(q,x,{path:path9[1],...y});return [S,e,await S.ready(e)];};
  const [S,e,up]=await open('봉합부인','ep1b05',['hostess','assets/r380/mobs/samong-hostess-boss-v1.webp'],{samongR103:{}});ok(up,'봉합부인: 사몽 방에서 새 3D 가 실림');
  if(up){const q=new T.Quaternion(),ang=[],same=[],q0=new T.Quaternion();for(let k=0;k<8;k++){const r=k*Math.PI/4;e.attack=null;S.W.player.x=e.x+Math.cos(r)*3;S.W.player.y=e.y+Math.sin(r)*3;for(let i=0;i<220;i++)S.draw(dt,e);S.live().alt=0;const a={elapsed:0,angle:r,shape154:{windup:.86}};e.attack=a;for(let i=0;i<46;i++){a.elapsed+=dt;S.draw(dt,e);}
     const L=S.live(),b=L.A.bones.gs;L.g.updateMatrixWorld(true);b.getWorldQuaternion(q);const d=new T.Vector3(0,0,1).applyQuaternion(q),nn=new T.Vector3(0,1,0).applyQuaternion(q),vw=new T.Vector3(0,0,1).applyQuaternion(L.cam.quaternion),p=vw.clone().addScaledVector(d,-vw.dot(d)).normalize();ang.push(+(Math.acos(Math.min(1,Math.abs(nn.dot(p))))*180/Math.PI).toFixed(1));q0.copy(b.quaternion);S.draw(0,e);S.draw(0,e);same.push(+(q0.angleTo(b.quaternion)*180/Math.PI).toFixed(2));}
   ok(ang.every(x=>x<6),'봉합부인: 여덟 방향 어디서 봐도 벌어진 가위의 넓은 면이 보는 사람 쪽(도)',ang);ok(same.every(x=>x<.5),'봉합부인: 멈춘 장면을 거듭 그려도 가위가 더 돌지 않음',same);ok(S.finite()&&S.api.inspect().stats.errors===0,'봉합부인: 뼈 정상, 오류 0',S.api.inspect().lastError);}
  const [S2,e2,up2]=await open('코어 아래의 검은 뿌리','dist05',['coreroot','assets/r380/mobs/samong-p2-core-root-v1.webp'],{samongR103:{}});if(up2){for(let i=0;i<20;i++)S2.draw(dt,e2);const L=S2.live(),A=L.A,c=A.clips[A.cur.name]||A.cur,tr=c.tr.filter(k=>k.q),was=tr.map(k=>k.b.quaternion.clone());S2.draw(0,e2);ok(!L.X.flat&&tr.every((k,i)=>k.b.quaternion.angleTo(was[i])<1e-3),'flat 을 적지 않은 보스의 뼈는 건드리지 않음');}}
 // 그림판(보스 하나를 그려 두는 네모) 밖으로 나간 부분은 화면에서 반듯하게 잘린다. 여덟 방향에서 두 공격·기술·쓰러짐을 하는 내내 모든 꼭짓점이 그림판 안에 있어야 한다(GLB 의 reach·tails 칸이 넓힐 곳을 알려 준다)
 {const dt=1/60,ON={'storyworld.r1396.mob3d':'on'},v=new T.Vector3(),ROW=[['봉합부인','ep1b05','hostess','assets/r380/mobs/samong-hostess-boss-v1.webp'],['코어 아래의 검은 뿌리','dist05','coreroot','assets/r380/mobs/samong-p2-core-root-v1.webp'],['순찰자','ep1a09','patroller','assets/r380/mobs/samong-patroller-boss-v1.webp']];
  for(const [name,zone,kid,art] of ROW){const S=await stage({kid,room:{id:zone,layer:'STORY',enemies:[],samongR103:{}},storage:ON}),e=S.boss({name,x:3,y:5}),d=S.draw;S.draw=(q,x,y={})=>d(q,x,{path:art,...y});if(!await S.ready(e)){ok(false,name+': 새 3D 가 실림');continue;}
   const worst={},far=()=>{const L=S.live();let m=0,w='';L.g.updateMatrixWorld(true);L.g.traverse(o=>{if(!o.isSkinnedMesh||!o.visible)return;o.skeleton.update();const si=o.geometry.attributes.skinIndex;for(let i=0,c=o.geometry.attributes.position.count;i<c;i+=4){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld).project(L.cam);const q=Math.max(Math.abs(v.x),Math.abs(v.y));if(q>m){m=q;w=o.skeleton.bones[si.getX(i)].name;}}});return [m,w];};
   const see=(c,k,t)=>{const [m,w]=far();if(!(worst[c]?.[0]>=m))worst[c]=[+m.toFixed(3),w,k*45,+t.toFixed(2)];};
   for(let k=0;k<8;k++){const r=k*Math.PI/4;S.W.player.x=e.x+Math.cos(r)*3;S.W.player.y=e.y+Math.sin(r)*3;
    for(const alt of [0,1]){e.attack=null;for(let i=0;i<150;i++)S.draw(dt,e);S.live().alt=alt;const a={elapsed:0,angle:r,shape154:{windup:.86}};e.attack=a;for(let i=0;i<108;i++){a.elapsed+=dt;S.draw(dt,e);if(i%4===3)see(alt?'atk2':'atk1',k,a.elapsed);}}
    e.attack=null;for(let i=0;i<150;i++)S.draw(dt,e);e.r1346CastT=S.W.time;for(let i=0;i<100;i++){S.draw(dt,e);if(i%4===3)see('cast',k,i*dt);}}
   for(const [c,q] of Object.entries(worst))ok(q[0]<.985,name+': '+c+' 을 하는 내내 몸과 무기가 그림판 안(가장자리 = 1)',q);ok(S.api.inspect().stats.errors===0,name+': 오류 0',S.api.inspect().lastError);}}
 console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
