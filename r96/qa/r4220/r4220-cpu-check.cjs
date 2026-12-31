'use strict';
// R4220 CPU 검사: 새 3D 몹이 처음 보이는 순간과, 몹을 다 잡은 뒤 길잡이가 길을 찾는 순간의 멈칫.
//  ① 뼈대 모델의 둘레 공: 꼭짓점마다 Three.js 객체(Vector3·Matrix4)를 거치지 않고 숫자로 바로 센다. 결과는 비트까지 같아야 한다.
//  ② 칸 길찾기: 더 짧아지지 않는 칸은 벽을 묻지 않고, 목표가 닫힌 방 안이면 지도를 다 뒤지기 전에 그만둔다. 나오는 길은 옛 길찾기와 끝자리까지 같아야 한다.
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm'),{pathToFileURL}=require('node:url');
const ROOT=path.resolve(__dirname,'../../..'),PH=fs.readFileSync(ROOT+'/r96/runtime-text/dist/phase1.js','utf8');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패:',m);}};
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
(async()=>{const T=await import(pathToFileURL(ROOT+'/docs/vendor/three/build/three.core.js').href);
 // ── ① 둘레 공 ──
 {const src=PH.match(/\nfunction skinSphereR2094\(T\)\{[\s\S]*?\n\}/)?.[0];ok(!!src,'skinSphereR2094 이 있음');
  const orig=T.SkinnedMesh.prototype.computeBoundingSphere,V3=T.Vector3.prototype;
  const kinds={i16:[Int16Array,32767],i8:[Int8Array,127],u16:[Uint16Array,65535],f32:[Float32Array,1]};
  // 꼭짓점 V, 뼈 B. pos = 자리 배열 꼴, mix = 자리·법선이 한 배열에 섞임, wt = 무게 배열 꼴, order = 바닥 행렬을 비틀기
  function model(V,B,{pos='f32',mix=false,wt=Uint8Array,wnorm=true,twist=true,scale=1,edge=false}={}){const g=new T.BufferGeometry(),[A,top]=kinds[pos],st=mix?6:3,P=new A(V*st),J=new (B>255?Uint16Array:Uint8Array)(V*4),W=new wt(V*4);
   for(let i=0;i<V;i++){for(let k=0;k<3;k++)P[i*st+k+(mix?1:0)]=pos==='f32'?rnd()*4-2:edge&&i%7===0?-top-1:Math.round((rnd()*2-1)*top);
    const w=[rnd(),rnd(),rnd(),rnd()];if(i%4===0)w[1]=w[2]=w[3]=0;if(i%9===0)w[0]=0;const s=w[0]+w[1]+w[2]+w[3]||1;for(let k=0;k<4;k++){J[i*4+k]=Math.floor(rnd()*B);W[i*4+k]=wt===Float32Array?w[k]/s:Math.round(w[k]/s*(wt===Uint8Array?255:65535));}}
   const norm=pos!=='f32';g.setAttribute('position',mix?new T.InterleavedBufferAttribute(new T.InterleavedBuffer(P,st),3,1,norm):new T.BufferAttribute(P,3,norm));
   g.setAttribute('skinIndex',new T.BufferAttribute(J,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4,wt!==Float32Array&&wnorm));
   const bones=[];for(let b=0;b<B;b++){const o=new T.Bone();o.position.set(rnd()-.5,rnd()-.5,rnd()-.5);if(b)bones[Math.floor(rnd()*b)].add(o);bones.push(o);}
   const m=new T.SkinnedMesh(g,new T.MeshBasicMaterial());m.add(bones[0]);if(twist){m.position.set(1,2,3);m.rotation.set(.3,.2,.1);m.scale.setScalar(scale);}m.updateMatrixWorld(true);m.bind(new T.Skeleton(bones));
   for(const b of bones){b.rotation.set(rnd()*2,rnd()*2,rnd()*2);b.scale.setScalar(.8+rnd()*.4);}m.updateMatrixWorld(true);return m;}
  const cases=[['Float32 자리',model(3000,40)],['Int16 정규화',model(3000,40,{pos:'i16'})],['Int16 섞인 배열',model(3000,40,{pos:'i16',mix:true})],['Int8',model(900,12,{pos:'i8'})],['Uint16',model(900,12,{pos:'u16'})],
   ['맨 끝 음수(-32768)',model(500,9,{pos:'i16',edge:true})],['Float32 무게',model(900,20,{wt:Float32Array})],['Uint16 무게',model(900,20,{wt:Uint16Array})],['정규화 안 된 무게',model(300,5,{wnorm:false})],['뼈 300개',model(1200,300)],['작은 배율',model(800,10,{scale:.013})],['꼭짓점 하나',model(1,2)],['꼭짓점 없음',model(0,2)]];
  const read=m=>[...m.boundingSphere.center.toArray(),m.boundingSphere.radius],want=cases.map(([,m])=>{m.boundingSphere=null;orig.call(m);const r=read(m);m.boundingSphere=null;return r;});
  vm.runInThisContext('('+src.trim()+')')(T);
  let calls=0;const am=V3.applyMatrix4,fb=V3.fromBufferAttribute;
  cases.forEach(([nm,m],i)=>{calls=0;V3.applyMatrix4=function(e){calls++;return am.call(this,e);};V3.fromBufferAttribute=function(a,k){calls++;return fb.call(this,a,k);};try{m.computeBoundingSphere();}finally{V3.applyMatrix4=am;V3.fromBufferAttribute=fb;}
   const got=read(m);ok(got.every((v,k)=>Object.is(v,want[i][k])),nm+': 둘레 공이 비트까지 같음 '+JSON.stringify([got,want[i]]));ok(calls<=8,nm+': 꼭짓점마다 객체를 거치지 않음 (부른 수 '+calls+')');});
  // 두 번째 부름은 남아 있던 공에 이어 붙이지 않는다
  {const m=cases[1][1];m.computeBoundingSphere();ok(read(m).every((v,k)=>Object.is(v,want[1][k])),'다시 불러도 같은 공');}
  // 모르는 배열 꼴이면 Three.js 길로
  {const m=model(50,3);const a=m.geometry.attributes.position;let g=0;a.getX=function(i){g++;return this.array[i*3];};m.boundingSphere=null;m.computeBoundingSphere();const r=read(m);m.boundingSphere=null;orig.call(m);ok(g>=50,'읽는 법을 따로 고친 자리는 그 길로 ('+g+')');ok(read(m).every((v,k)=>Object.is(v,r[k])),'따로 고친 자리도 같은 공');}
  // 실제 게임 모델 크기로 시간(기계마다 다르니 넉넉히): 옛 길보다 네 배 넘게 빠르다
  {const m=model(12000,50,{pos:'i16',mix:true}),t=f=>{let b=1e9;for(let i=0;i<5;i++){m.boundingSphere=null;const a=performance.now();f.call(m);b=Math.min(b,performance.now()-a);}return b;};const a=t(orig),b=t(T.SkinnedMesh.prototype.computeBoundingSphere);console.log('  꼭짓점 12000개: Three.js '+a.toFixed(1)+'ms, 지금 '+b.toFixed(1)+'ms');ok(b*4<a,'Three.js 보다 네 배 넘게 빠름');}
 }
 // ── ② 칸 길찾기 ──
 {const at=PH.lastIndexOf('\nfunction explorationPath(layout'),src=at<0?null:PH.slice(at,PH.indexOf('\n}',at)+2);/* 뒤에 적힌 것이 쓰인다 */ok(!!src,'explorationPath 가 있음');const now=vm.runInThisContext('('+src.trim()+')'),old=vm.runInThisContext('('+fs.readFileSync(__dirname+'/path-before.js','utf8').trim()+')');
  // 벽 물음은 게임처럼 같은 두 점이면 한 번만 센다(R217 이 기억한다)
  const run=(name,make,want)=>{let same=0,found=0,total=0;const n={old:[0,0],now:[0,0]};for(let k=0;k<160;k++){const {L,B,f,t}=make(k),seen=new Set();let which;
    const C=(a,b,r)=>{const key=a.x+','+a.y+','+b.x+','+b.y;if(!seen.has(key)){seen.add(key);n[which][has]++;}const m=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/.18));for(let i=1;i<=m;i++)if(B(a.x+(b.x-a.x)*i/m,a.y+(b.y-a.y)*i/m,r))return false;return true;};
    let has=0;which='old';const probe=n.old[0];const a=JSON.stringify(old(L,f,t,.29,B,C));has=a==='[]'?0:1;if(has){n.old[1]+=n.old[0]-probe;n.old[0]=probe;}
    seen.clear();which='now';const b=JSON.stringify(now(L,f,t,.29,B,C));total++;if(a===b)same++;if(a!=='[]')found++;}
   ok(same===total,name+': 길이 끝자리까지 같음 '+same+'/'+total);console.log('  '+name+' 벽 물음: 길 없음 '+n.old[0]+' → '+n.now[0]+', 길 있음 '+n.old[1]+' → '+n.now[1]+' (길 있음 '+found+'/'+total+')');want(n,found,total);};
  const spot=(B,W,H,x0=0,y0=0)=>{let q;for(let i=0;i<400;i++){q={x:x0+rnd()*W,y:y0+rnd()*H};if(!B(q.x,q.y,.29))break;}return q;};
  const field=(W,H,walls)=>(x,y,r)=>x-r<0||y-r<0||x+r>W||y+r>H||walls.some(w=>Math.hypot(Math.max(w[0]-x,0,x-w[2]),Math.max(w[1]-y,0,y-w[3]))<r);
  const maze=(W,H,k)=>{const walls=[];for(let i=0;i<W*H*k+2;i++){const x=rnd()*W,y=rnd()*H,l=1+rnd()*8;walls.push(rnd()<.5?[x,y,x+l,y+.3]:[x,y,x+.3,y+l]);}return walls;};
  run('어지러운 지도',()=>{const W=12+Math.floor(rnd()*26),H=12+Math.floor(rnd()*26),B=field(W,H,maze(W,H,.05));return {L:{bounds:[0,0,W,H]},B,f:spot(B,W,H),t:spot(B,W,H)};},(n,found,total)=>{ok(found>40&&found<total-10,'길 있음·없음이 섞임 '+found);ok(n.now[1]<n.old[1]*1.15,'길이 있을 때도 벽 물음이 늘지 않음');});
  // 보스 방 문이 닫힌 지도: 목표만 작은 방에 갇혀 있다
  run('닫힌 방 안의 목표',()=>{const W=44,H=44,x=6+rnd()*24,y=6+rnd()*24,s=8,B=field(W,H,[...maze(W,H,.008).filter(w=>w[0]>x+s+1||w[2]<x-1||w[1]>y+s+1||w[3]<y-1),[x,y,x+s,y+.3],[x,y+s,x+s+.3,y+s+.3],[x,y,x+.3,y+s],[x+s,y,x+s+.3,y+s]]),inside=q=>q.x>x-.3&&q.x<x+s+.6&&q.y>y-.3&&q.y<y+s+.6;let f;do{f=spot(B,W,H);}while(inside(f));return {L:{bounds:[0,0,W,H]},B,f,t:spot(B,s-1.4,s-1.4,x+.9,y+.9)};},(n,found)=>{ok(found===0,'모두 길 없음 '+found);ok(n.now[0]<n.old[0]*.25,'지도를 다 뒤지지 않고 그만둠 ('+n.old[0]+' → '+n.now[0]+')');});
  // 영웅과 목표의 자리가 칸 경계·지도 끝일 때
  run('끝자리',k=>{const W=14,H=14,B=field(W,H,maze(W,H,.03)),edge=()=>[.29,.5,1,W-.29,W/2,W/2+.5][Math.floor(rnd()*6)];return {L:{bounds:[0,0,W,H]},B,f:{x:edge(),y:edge()},t:k%5?{x:edge(),y:edge()}:{x:.5,y:.5}};},()=>{});
  run('지도 바깥으로 치우친 경계',()=>{const W=20,H=16,q=field(W,H,maze(W,H,.02)),B=(x,y,r)=>q(x+7.5,y+3.5,r);const m=spot(q,W,H),t=spot(q,W,H);return {L:{bounds:[-7.5,-3.5,12.5,12.5]},B,f:{x:m.x-7.5,y:m.y-3.5},t:{x:t.x-7.5,y:t.y-3.5}};},()=>{});}
 ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r4220/r4220-cpu-check.cjs'),'CI 검사 줄');
 console.log((bad?'R4220 실패 '+bad+' / ':'R4220 통과 ')+n);process.exit(bad?1:0);
})().catch(e=>{console.log('실패',e);process.exit(1);});
