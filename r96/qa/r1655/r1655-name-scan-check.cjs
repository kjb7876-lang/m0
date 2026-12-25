// R1655 큰 3D 보스가 나타나는 순간의 이름 자리 계산(boss-gimmick-r1640.js crown).
//  심사(2026-12-25)에서 물은 점: 모델의 면을 한 번 훑는 계산이 한 장면 한도(초당 50~70장 = 14~20ms)를 넘지 않는가. 실제 모델로 재니 발록 약 20ms, 타락천사 기사(점 40,859·면 62,332) 약 45ms 였다.
//  시간은 컴퓨터마다 다르므로 두 가지로 잰다. ① 한 장면에 읽는 점·면의 수(늘 같은 값) ② 가장 무거운 한 장면의 시간이 같은 컴퓨터에서 '모델을 그냥 한 번 읽는 시간'의 몇 배인가(새로 켠 게임에서 첫 모델이라 가장 느릴 때를 잰다). 화면 검증 아님.
'use strict';const path=require('path'),vm=require('vm');const {world}=require('../r1640/world.cjs');const R=path.join(__dirname,'..','..'),LIMIT=8,PTS=9000,TRI=5000;
let n=0,bad=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,d===undefined?'':JSON.stringify(d).slice(0,300));};
(async()=>{const T3=await import('file://'+path.join(R,'..','docs/vendor/three/build/three.module.js')),ms=()=>Number(process.hrtime.bigint())/1e6;
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
/* 격자 모양 겹 여럿으로 된 큰 모델. 뼈 40개(0 = 몸, 1 = 머리, 나머지는 날개·자락), 겹마다 뼈 하나 */
const model=(sheets,side,o={})=>{const nb=40,bones=[...Array(nb)].map(()=>new T3.Bone());bones.slice(1).forEach(b=>bones[0].add(b));const pos=[],si=[],sw=[],uv=[],idx=[],tops=[];
 for(let s=0;s<sheets;s++){const b=s%nb,head=b===1,cx=head?0:(rnd()-.5)*3,cy=head?1.7:rnd()*1.6,cz=(rnd()-.5)*.6,w=head?.3:.3+rnd()*.9,h=head?.3:.3+rnd()*.7,base=pos.length/3;for(let i=0;i<side;i++)for(let j=0;j<side;j++){const u=i/(side-1),q=j/(side-1);pos.push(cx+(u-.5)*w,cy+(q-.5)*h,cz+Math.sin(u*9+s)*.08);si.push(b,(b+1)%nb,0,0);sw.push(.8,.2,0,0);uv.push(u,q);}
  for(let i=0;i<side-1;i++)for(let j=0;j<side-1;j++){const a=base+i*side+j;idx.push(a,a+1,a+side,a+1,a+side+1,a+side);}}
 for(const [p,b] of o.more||[]){pos.push(...p);si.push(b,0,0,0);sw.push(1,0,0,0);uv.push(.5,.5);}for(const f of o.faces||[])idx.push(...f.map(i=>pos.length/3-(o.more.length-i)));
 const geo=new T3.BufferGeometry();geo.setAttribute('position',new T3.Float32BufferAttribute(pos,3));geo.setAttribute('skinIndex',new T3.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new T3.Float32BufferAttribute(sw,4));geo.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const mesh=new T3.SkinnedMesh(geo,new T3.MeshBasicMaterial()),scene=new T3.Group(),g=new T3.Group();g.add(scene);scene.add(bones[0],mesh);scene.updateMatrixWorld(true);mesh.bind(new T3.Skeleton(bones));g.position.set(17,0,15);scene.scale.setScalar(1.5);g.updateMatrixWorld(true);
 return {geo,mesh,bones,L:{state:'ready',eid:null,quad:{visible:true},g,scene,mesh,scale:1.5,h:0,hv:0,target:3,A:{T:T3,bones:{head:bones[1]}}}};};
const read=G=>{const {position:P,skinIndex:I,skinWeight:W,uv:U}=G.attributes,X=G.index;let s=0;const t=ms();for(let i=0;i<P.count;i++){s+=P.getX(i)+P.getY(i)+P.getZ(i)+U.getX(i)+U.getY(i);for(let c=0;c<4;c++)s+=I.getComponent(i,c)*W.getComponent(i,c);}for(let t=0;t<X.count;t++)s+=P.getX(X.getX(t))+P.getY(X.getX(t))+P.getZ(X.getX(t));const d=ms()-t;return s===Infinity?0:d;};
const stage=()=>{const x=world({canon:true}),e=x.E.mk(x.data.ROWS.dist00.ids[0],17,15,{cd:99});let L=null;x.w.__STORYWORLD_BOSS3D_R1590__={kinds:{boss:'b'},live:()=>L};x.run(.2);x.E.draw();const foot=()=>x.E.pr(e.x,e.y).y;
 return {x,e,show(m){L=m&&m.L;if(L)L.eid=e.id;},draw(){const t=ms();x.E.draw();return ms()-t;},up:()=>foot()-vm.runInContext('ctx.commands.filter(c=>c.kind==="text"&&c.text==='+JSON.stringify(e.name)+').map(c=>c.point[1])[0]',x.c)};};
const count=m=>{const c={p:0,t:0},P=m.geo.attributes.position,X=m.geo.index,gp=P.getX.bind(P),gx=X.getX.bind(X);P.getX=i=>{c.p++;return gp(i);};X.getX=i=>{c.t+=1/3;return gx(i);};return ()=>{const r=[c.p,c.t];c.p=c.t=0;return r;};};
try{const med=a=>a.slice().sort((p,q)=>p-q)[a.length>>1];
 for(const [t,sheets,side] of [['발록만 한 모델',60,15],['타락천사 기사만 한 모델',80,23],['지금 가장 큰 것의 두 배',160,23]]){let m=model(sheets,side),last=1;const N=m.geo.attributes.position.count,F=m.geo.index.count/3;
  {const S=stage(),take=count(m),two=S.up(),v=[],ys=[];S.show(m);for(let i=0;i<120;i++){S.x.run(1/60);S.x.E.draw();v.push(take());ys.push(S.up());}const sum=k=>v.reduce((s,q)=>s+q[k],0),end=v.reduce((z,q,i)=>q[0]||q[1]?i+1:z,0);last=Math.max(end,1);
   ok(`${t}: 어느 한 장면도 점 ${PTS}·면 ${TRI}개보다 많이 읽지 않는다(점 ${N}·면 ${F})`,Math.max(...v.map(q=>q[0]))<=PTS&&Math.max(...v.map(q=>q[1]))<=TRI,[Math.max(...v.map(q=>q[0])),Math.max(...v.map(q=>q[1]))]);
   ok(`${t}: 점과 면을 빠짐없이 한 번씩 읽고 2초 안에 끝난다`,Math.abs(sum(0)-N)<1&&Math.abs(sum(1)-F)<1&&end<=120,[sum(0),sum(1),end]);
   const fin=ys[119];ok(`${t}: 다 훑기 전에는 예전 자리, 다 훑으면 3D 머리 자리로 한 번만 옮긴다`,Math.abs(fin-two)>3&&ys.slice(0,Math.max(0,end-2)).every(y=>Math.abs(y-two)<.01)&&ys.slice(end+1).every(y=>Math.abs(y-fin)<.01)&&!S.x.g.inspect().lastError,[two,fin,end,S.x.g.inspect().lastError]);
   /* 다 받았지만 아직 나타나지 않은 모델은 미리 훑어 둔다 */const Q=stage(),w=model(sheets,side);w.L.quad.visible=false;Q.show(w);for(let i=0;i<120;i++){Q.x.run(1/60);Q.x.E.draw();}const hid=Q.up(),again=count(w);w.L.quad.visible=true;Q.x.run(1/60);Q.x.E.draw();ok(`${t}: 미리 받아 둔 모델은 나타나는 첫 장면부터 3D 머리 자리이고, 그 장면에는 더 읽지 않는다`,Math.abs(hid-two)<.01&&Math.abs(Q.up()-hid)>3&&again().every(q=>!q),[hid,Q.up()]);}
  const r=[];for(let k=0;k<7;k++){m=model(sheets,side);const S=stage(),ref=read(m.geo);let all=0;const once=()=>{const t=ms();S.x.run(1/60);S.x.E.draw();return ms()-t;};const idle=med([...Array(9)].map(once));S.show(m);for(let i=0;i<last;i++)all=Math.max(all,once()-idle);r.push([all/ref,all,ref]);}const q=r.slice(2).sort((a,b)=>a[0]-b[0])[2];
  ok(`${t}: 가장 무거운 한 장면도 모델을 한 번 읽는 시간의 ${LIMIT}배 안`,q[0]<=LIMIT,{배수:+q[0].toFixed(2),한장면ms:+q[1].toFixed(1),읽기ms:+q[2].toFixed(1)});}
 /* 빨라져도 자리는 그대로: 성긴 막이 글자를 가로지르는 큰 모델에서, 막이 있을 때 이름이 그만큼 위로 간다 */
 const at=o=>{const S=stage(),m=model(60,15,o);S.show(m);for(let i=0;i<90;i++){S.x.run(1/60);S.x.E.draw();}return S.up();},d=1.6,web=h=>({more:[[[d,h,-d],3],[[-d,h,d],3],[[0,.4,0],3]],faces:[[0,1,2]]});
 seed=7;const bare=at({});seed=7;const lo=at(web(2.6));seed=7;const hi=at(web(2.9));ok('점이 성긴 막의 높이를 그대로 따른다',lo>bare+3&&hi>lo+3,[bare,lo,hi]);
 {const m=model(60,15);m.geo.setIndex(null);const S=stage();S.show(m);S.x.run(1/60);S.x.E.draw();ok('경계: 면 목록이 없는 모델도 된다',Number.isFinite(S.up())&&!S.x.g.inspect().lastError,S.x.g.inspect().lastError);}
 {const m=model(1,2);const S=stage();S.show(m);S.x.run(1/60);S.x.E.draw();ok('경계: 점 넷짜리 모델도 된다',Number.isFinite(S.up())&&!S.x.g.inspect().lastError,S.x.g.inspect().lastError);}
}catch(e){ok('예외 없음',false,String(e.stack).slice(0,400));}
console.log(JSON.stringify({pass:!bad,checks:n,failed:bad}));process.exit(bad?1:0);})();
