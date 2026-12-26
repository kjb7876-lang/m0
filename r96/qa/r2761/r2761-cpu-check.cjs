/* R2761 심사 권고 다듬기(R2760 다음, CPU: 실제 엔진을 Node 에서 돌린다. 그림을 그려 본 것은 아니다).
   ① 무한생존 무대 바닥에 이야기 지도의 벽을 따라 그은 띠와, 주인 물건이 없어진 자리의 빛이 남지 않는다.
   ② 사몽 벽 윗면(뚜껑)은 한 색 검은 덩어리가 아니라 벽 가까이는 밝고 안쪽으로 가라앉는다. */
const{createHarness}=require('../harness.cjs');let pass=0,fail=0;const ok=(n,p,d)=>{p?pass++:fail++;console.log((p?'ok ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,700)));};
(async()=>{const h=createHarness({timeoutMs:600000});await h.boot();
 const R=JSON.parse(await h.run(`(async()=>{const V=__STORYWORLD_SURVIVAL_R600__,M=__STORYWORLD_STORY_MAPS_R171__,S=__STORYWORLD_STORY_SET_R1740__,EX=window.__STORYWORLD_EXPLORATION__,out={stages:[],raw:{}};
  class Attr{constructor(a,n){this.array=Float32Array.from(a);this.itemSize=n;}get count(){return this.array.length/this.itemSize;}}
  class Any{constructor(o){Object.assign(this,typeof o==='object'?o:{});this.children=[];this.userData={};this.position={};this.layers={set(){}};}add(o){this.children.push(o);}setHex(){this.r=this.g=this.b=1;return this;}setRGB(r,g,b){this.r=r;this.g=g;this.b=b;return this;}toArray(o,i){o[i]=this.r;o[i+1]=this.g;o[i+2]=this.b;}}
  class Geo{constructor(){this.attributes={};this.userData={};}setAttribute(k,a){this.attributes[k]=a;return this;}setIndex(a){this.index={array:Array.from(a)};return this;}computeBoundingSphere(){}}
  class Me extends Any{constructor(g,m){super();this.geometry=g;this.material=m;}}
  const T=new Proxy({BufferGeometry:Geo,Float32BufferAttribute:Attr,BufferAttribute:Attr,Mesh:Me},{get:(t,k)=>t[k]||(/^[A-Z]/.test(String(k))&&!/(Factor|Side|Blending|Equation|Space|Filter|Wrapping|Depth)$/.test(String(k))?Any:1)});
  for(const k in S.data.zone)out.raw[k]=JSON.stringify([S.data.zone[k].line||0,S.data.zone[k].decal||0]).length;
  await V.start('hwando','normal');const ids=V.stageIds();out.ids=ids.length;
  for(let i=0;i<ids.length;i++){await V.qaGo(i);const m=S.rowsOf(room);if(!m)continue;const A=room.exploration.survivalR600.arena,z=m.z,f=m.floor?m.floor(z.decal||[]):{decal:z.decal||[],line:z.line||[]},W=(M.layoutFor(room.id)?.walls||[]).filter(w=>!w.decorative),q={id:room.id,key:ids[i],hug:0,out:0,glow:0,orphan:0,ex:[],line:(f.line||[]).length,rawLine:(z.line||[]).length,decal:(f.decal||[]).filter(d=>!d[5]?.glow).length,rawDecal:(z.decal||[]).filter(d=>!d[5]?.glow).length,near:0};
   for(const[hex,w,a,P]of f.line||[])for(let k=2;k<P.length;k+=2){const x0=P[k-2],y0=P[k-1],x1=P[k],y1=P[k+1],L=Math.hypot(x1-x0,y1-y0);if(Math.min(x0,x1)<A.x0||Math.min(y0,y1)<A.y0||Math.max(x0,x1)>A.x1||Math.max(y0,y1)>A.y1)q.out++;
    const hz=Math.abs(y1-y0)<.05,vt=Math.abs(x1-x0)<.05;if(!(hz||vt)||L<1.5)continue;const edge=hz?Math.min(Math.abs(y0-A.y0),Math.abs(y0-A.y1))<1.5:Math.min(Math.abs(x0-A.x0),Math.abs(x0-A.x1))<1.5;if(edge)continue;/* 지금 서 있는 무대 벽을 따르는 띠는 괜찮다 */
    let c=0,n=0;for(let t=.5;t<L;t+=.5){n++;const x=x0+(x1-x0)*t/L,y=y0+(y1-y0)*t/L;if(W.some(q=>hz?q.width>=q.depth&&Math.abs(Math.abs(y-q.y)-q.depth/2)<1.2&&Math.abs(x-q.x)<=q.width/2+.3:q.depth>=q.width&&Math.abs(Math.abs(x-q.x)-q.width/2)<1.2&&Math.abs(y-q.y)<=q.depth/2+.3))c++;}if(n&&c/n>.5)q.hug++;}
   // 빛: 본디 물건 곁(2.2칸)에 있던 빛은 지금도 그 물건 곁에 있어야 한다
   const src=(z.props||[]).map(p=>[p[1],p[2]]),st=S.data.seat[S.keyOf(room)]||{};for(const i in st)if(st[i]&&src[i])src.push([st[i][0],st[i][1]]);
   const cx=d=>(d[1]+d[3])/2,cy=d=>(d[2]+d[4])/2,had=(x,y)=>src.some(p=>Math.hypot(p[0]-x,p[1]-y)<2.2),raw=new Set((z.decal||[]).filter(d=>d[5]?.glow&&had(cx(d),cy(d))).map(d=>cx(d).toFixed(2)+':'+cy(d).toFixed(2)));
   for(const d of f.decal||[]){if(!d[5]?.glow)continue;q.glow++;const x=cx(d),y=cy(d);if(raw.has(x.toFixed(2)+':'+y.toFixed(2))&&!m.rows.some(p=>Math.hypot(p.gx-x,p.gy-y)<2.2)){q.orphan++;if(q.ex.length<2)q.ex.push([+x.toFixed(1),+y.toFixed(1)]);}if(Math.hypot(x-A.cx,y-A.cy)<3)q.near++;}
   // 실제로 그리는 판: 엔진의 flat 을 흉내 THREE 로 돌려 꼭짓점을 본다
   const G=typeof S.flat==='function'?S.flat({T,spatialResources:new Set()},m):null;q.mesh=0;q.spill=0;q.nan=0;for(const me of G?.children||[]){const P=me.geometry.attributes.position.array;q.mesh++;if(/apron|dusk|split/.test(me.name))continue;/* 벽 바깥 어둠·지역 물감은 일부러 넓다 */for(const k in me.geometry.attributes){const a=me.geometry.attributes[k];if(a.array.length/a.itemSize!==P.length/3)q.nan++;}for(let i=0;i<P.length;i+=3){if(!(P[i]===P[i]&&P[i+2]===P[i+2]))q.nan++;if(P[i]<A.x0-.02||P[i]>A.x1+.02||P[i+2]<A.y0-.02||P[i+2]>A.y1+.02)q.spill++;}const N=P.length/3;for(const i of me.geometry.index.array)if(!(i>=0&&i<N))q.nan++;}
   out.stages.push(q);}
  // 자르기 함수: 네모 하나를 무대 모서리에서 자르면 넓이·무늬 자리가 맞아야 한다
  if(typeof S.trim==='function'){const A={x0:1,y0:1,x1:10,y1:10},g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([8,0,8,14,0,8,14,0,14,8,0,14],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,2,1,0,3,2]);const c=S.trim(A,g),P=c.attrs.position[0],U=c.attrs.uv[0];let ar=0;for(let i=0;i<c.idx.length;i+=3){const[a,b,d]=[0,1,2].map(k=>[P[3*c.idx[i+k]],P[3*c.idx[i+k]+2]]);ar+=Math.abs((b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1]))/2;}
   let uv=0;for(let i=0;i<P.length/3;i++)uv=Math.max(uv,Math.abs(U[2*i]-(P[3*i]-8)/6),Math.abs(U[2*i+1]-(1-(P[3*i+2]-8)/6)));const inG=new T.BufferGeometry();inG.setAttribute('position',new T.Float32BufferAttribute([2,0,2,3,0,2,3,0,3],3));inG.setIndex([0,1,2]);const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute([20,0,20,30,0,20,30,0,30],3));o.setIndex([0,1,2]);out.trim=[ar,uv,S.trim(A,inG)===null,S.trim(A,o)?.idx.length];}
  // 이야기 지도: 자리 표(R1746·R2760)로 옮긴 물건의 빛은 새 자리로 가고, 옮기지 않은 물건·뺀 등불의 빛은 그대로다
  //  실제로 그리는 판(flat)의 네모마다 가운데를 모아, 자료의 바닥 그림이 저마다 있어야 할 자리에 있는지 본다. 보스방 안은 R1741 이 따로 맞춘다.
  out.seat=[0,0,0,[]];const mid=d=>[(d[1]+d[3])/2,(d[2]+d[4])/2];for(const id in S.data.seat){const z=S.data.zone[id];let L=null;try{L=z&&(EX.layout(id)||null);}catch(_){}if(!L||L.planR1740!==id)continue;const r={id,layer:'STORY',exploration:L,props:[],enemies:[]},m=S.rowsOf(r);if(!m)continue;const st=S.data.seat[id],P=z.props||[],from=S.cutOut(z.decal||[],L.teethR1740),boss=!!L.bossRoomR1741,at=new Map();
   if(typeof S.flat!=='function')for(const d of S.decalsOf(r)||[])at.set(!!d[5]?.glow+':'+mid(d)[0].toFixed(2)+':'+mid(d)[1].toFixed(2),1);/* 고치기 전 코드: 자료 그대로 그렸다 */
   else for(const me of S.flat({T,spatialResources:new Set()},m,S.decalsOf(r)).children){if(!/^r1740-(glow|decal)/.test(me.name))continue;const p=me.geometry.attributes.position.array;for(let i=0;i<p.length;i+=12)at.set((me.name==='r1740-glow')+':'+((p[i]+p[i+6])/2).toFixed(2)+':'+((p[i+2]+p[i+8])/2).toFixed(2),1);}
   for(const d of from){const a=mid(d);if(boss&&a[0]<30&&a[1]<30)continue;let k=-1,e=2.2;P.forEach((p,j)=>{const q=Math.hypot(p[1]-a[0],p[2]-a[1]);if(q<e){e=q;k=j;}});const s=k<0||!d[5]?.glow?undefined:st[k],w=s?[a[0]+s[0]-P[k][1],a[1]+s[1]-P[k][2]]:a;out.seat[s?0:1]++;
    if(![0,.01,-.01].some(u=>[0,.01,-.01].some(v=>at.has(!!d[5]?.glow+':'+(w[0]+u).toFixed(2)+':'+(w[1]+v).toFixed(2))))){out.seat[2]++;if(out.seat[3].length<5)out.seat[3].push([id,d[0].slice(-18),a,w]);}}}
  for(const k in S.data.zone)if(out.raw[k]!==JSON.stringify([S.data.zone[k].line||0,S.data.zone[k].decal||0]).length)(out.changed??=[]).push(k);
  return JSON.stringify(out);})()`));
 const S=R.stages,sum=k=>S.reduce((n,q)=>n+q[k],0),bad=k=>S.filter(q=>q[k]).map(q=>[q.id,q[k],...q.ex]),hotel=S.find(q=>q.id==='murder02');
 ok('무대를 모두 돌고 꾸민 무대가 스물넷 넘는다',R.ids>=56&&S.length>=24,[R.ids,S.length]);
 ok('바닥에 이야기 지도의 벽을 따라 그은 띠가 없다',!sum('hug'),[sum('hug'),...bad('hug')]);
 ok('바닥 그림·선·물길·그늘이 무대 벽 밖 허공에 뜨지 않는다',sum('mesh')>200&&!sum('spill'),[sum('mesh'),sum('spill'),...bad('spill').slice(0,6)]);
 ok('자른 뒤에도 꼭짓점·색·무늬 수가 맞고 빈 값이 없다',!sum('nan')&&sum('mesh')>0,bad('nan').slice(0,6));
 ok('모서리를 자르면 안쪽 넓이만 남고 무늬 자리는 그대로다',R.trim&&Math.abs(R.trim[0]-4)<1e-4&&R.trim[1]<1e-5&&R.trim[2]&&R.trim[3]===0,R.trim);
 ok('새빛호텔 카펫 테두리는 무대 벽을 한 바퀴 두른다(없애기만 하지 않는다)',hotel&&hotel.line>=4&&hotel.line<=24,hotel);
 ok('주인 물건이 옮겨지거나 빠진 자리에 빛만 남지 않는다',!sum('orphan'),[sum('orphan'),...bad('orphan').slice(0,6)]);
 ok('빛을 통째로 버리지는 않는다',sum('glow')>=400,sum('glow'));
 ok('호텔 밖의 바닥 그림·선(차선·전선)은 하나도 빠지지 않는다',S.every(q=>q.id==='murder02'?q.decal>0:q.decal===q.rawDecal&&q.line===q.rawLine),S.filter(q=>q.id!=='murder02'&&(q.decal!==q.rawDecal||q.line!==q.rawLine)).map(q=>[q.id,q.decal,q.rawDecal,q.line,q.rawLine]).slice(0,6));
 ok('이야기 지도에서도 옮긴 물건의 빛은 따라가고 나머지 바닥 그림은 그대로다',R.seat[0]>=60&&R.seat[1]>2000&&!R.seat[2]&&!R.seat[3].length,R.seat);
 ok('이야기 지도의 원래 자료는 바뀌지 않는다',!R.changed,R.changed);
 // ② 뚜껑 밝기
 const T=JSON.parse(await h.run(`JSON.stringify((()=>{const A=__STORYWORLD_WALL_SEAMS_R2760__;if(typeof A.tone!=='function')return{none:1};const t=[];for(let d=0;d<=5;d+=.25)t.push(A.tone(d));
  // 가운데가 빈 큰 방 둘레: 벽 바로 뒤 칸은 밝고, 안쪽 칸은 가라앉는다
  const cells=[];for(let y=0;y<30;y++)for(let x=0;x<30;x++)if(x<4||y<4||x>=26||y>=26)cells.push([x,y]);const wall=(x,y,w,d)=>({x,y,width:w,depth:d,height:2.8});
  const L={samongR115:true,floorCells:cells,walls:[wall(15,4,22,.24),wall(15,26,22,.24),wall(4,15,.24,22),wall(26,15,.24,22)]},l=A.lid(L),at=(x,y)=>l.solid.find(c=>c[0]===x&&c[1]===y);
  return{t,edge:at(4,15)?.[4],mid:at(15,15)?.[4],n:l.solid.length,grain:typeof A.grain==='function'?A.grain(64):null};})())`));
 ok('벽에서 멀어질수록 어두워지고 끝에서 고르다',!T.none&&T.t.every((v,i)=>v>0&&v<=1&&(!i||v<=T.t[i-1]+1e-9))&&T.t[0]>=T.t[T.t.length-1]*1.5,T.t||T);
 ok('덩어리 가장자리 칸의 벽 쪽 모서리가 안쪽 모서리보다 밝다',Array.isArray(T.edge)&&T.edge.length===4&&T.edge[0]>T.edge[1]&&Array.isArray(T.mid)&&Math.max(...T.mid)<Math.min(T.edge[0],T.edge[3]),[T.edge,T.mid]);
 ok('빈 칸을 덮는 수는 그대로다(22×22)',T.n===484,T.n);
 const g=T.grain,avg=g&&g.reduce((a,b)=>a+b,0)/g.length,lo=g&&Math.min(...g),hi=g&&Math.max(...g);
 ok('결은 옅다(평균 둘레 ±20% 안, 완전히 고르지는 않다)',!!g&&g.length===4096&&hi-lo>avg*.06&&hi<avg*1.2&&lo>avg*.8,[avg,lo,hi]);
 ok('결의 양 끝이 이어진다(타일 이음 줄이 없다)',!!g&&(()=>{let a=0,b=0;for(let i=0;i<64;i++){a+=Math.abs(g[i*64]-g[i*64+63]);b+=Math.abs(g[i*64+31]-g[i*64+32]);}return a<b*2.2+64*avg*.02;})());
 console.log(`R2761 cpu: ${pass}/${pass+fail} passed (무대 ${S.length})`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
