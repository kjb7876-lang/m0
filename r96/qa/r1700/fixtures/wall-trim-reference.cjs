// R1712 비교용: 벽 테두리를 만들던 옛 코드 그대로(3c399883 의 visual-r90-world.js). 고치지 않는다.
// 새 코드가 같은 점·법선·그림 좌표를 같은 차례로 만드는지 견주는 데만 쓴다.
module.exports=()=>{
 const pointKey=p=>[p.x,p.y,p.z].map(n=>Math.round(n*10000)).join(':');
 const cross=(ax,az,bx,bz)=>ax*bz-az*bx;
 // Remove tessellation edges and split at overlapping wall intersections. Test
 // both sides against the union of actual top triangles, not collision boxes.
 function outline(r,sources){
  const T=r.T,tris=[],edges=new Map(),v=new T.Vector3();
  for(const mesh of sources){mesh.updateMatrixWorld(true);const g=mesh.geometry,P=g.attributes.position,I=g.index;if(!P)continue;
   const at=i=>v.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(mesh.matrixWorld).clone();
   for(let i=0,n=I?I.count:P.count;i+2<n;i+=3){const a=at(i),b=at(i+1),c=at(i+2),normal=b.clone().sub(a).cross(c.clone().sub(a));
    if(normal.lengthSq()<1e-12||normal.normalize().y<.98||Math.min(a.y,b.y,c.y)<.2)continue;
    // Hospital caps share a floor material; use the same source wall's side
    // material so the trim inherits wall dither, not the floor-only grade.
    const material=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
    const tri={a,b,c,y:(a.y+b.y+c.y)/3,minX:Math.min(a.x,b.x,c.x),maxX:Math.max(a.x,b.x,c.x),minZ:Math.min(a.z,b.z,c.z),maxZ:Math.max(a.z,b.z,c.z),material};tris.push(tri);
    for(const[p,q]of[[a,b],[b,c],[c,a]]){const ka=pointKey(p),kb=pointKey(q),key=ka<kb?ka+'|'+kb:kb+'|'+ka,old=edges.get(key);if(old)old.count++;else edges.set(key,{a:p,b:q,count:1,material});}
   }
  }
  // R272: 칸 색인(2칸) — 지형 조각이 들고 날 때마다 다시 만드는 테두리 계산이 벽 수의 제곱(ep1b03 한 번 ~30ms+)이라 끊겼다. 같은 판정을 후보만 두고 한다(결과 동일).
  const CELL=2,ck=(i,j)=>i+','+j,triGrid=new Map(),edgeGrid=new Map(),put=(grid,x0,z0,x1,z1,v)=>{for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++){const k=ck(i,j);let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(v);}};
  for(const t of tris)put(triGrid,t.minX-1e-6,t.minZ-1e-6,t.maxX+1e-6,t.maxZ+1e-6,t);
  const inside=(x,z,y)=>(triGrid.get(ck(Math.floor(x/CELL),Math.floor(z/CELL)))||[]).some(t=>Math.abs(t.y-y)<.02&&x>=t.minX-1e-7&&x<=t.maxX+1e-7&&z>=t.minZ-1e-7&&z<=t.maxZ+1e-7&&(()=>{const v1=cross(t.b.x-t.a.x,t.b.z-t.a.z,x-t.a.x,z-t.a.z),v2=cross(t.c.x-t.b.x,t.c.z-t.b.z,x-t.b.x,z-t.b.z),v3=cross(t.a.x-t.c.x,t.a.z-t.c.z,x-t.c.x,z-t.c.z);return(v1>=-1e-7&&v2>=-1e-7&&v3>=-1e-7)||(v1<=1e-7&&v2<=1e-7&&v3<=1e-7);})());
  const raw=[...edges.values()].filter(e=>e.count===1),out=new Map(),corners=new Map();
  for(const e of raw)put(edgeGrid,Math.min(e.a.x,e.b.x)-1e-4,Math.min(e.a.z,e.b.z)-1e-4,Math.max(e.a.x,e.b.x)+1e-4,Math.max(e.a.z,e.b.z)+1e-4,e);
  const near=e=>{const set=new Set();for(let i=Math.floor((Math.min(e.a.x,e.b.x)-1e-4)/CELL);i<=Math.floor((Math.max(e.a.x,e.b.x)+1e-4)/CELL);i++)for(let j=Math.floor((Math.min(e.a.z,e.b.z)-1e-4)/CELL);j<=Math.floor((Math.max(e.a.z,e.b.z)+1e-4)/CELL);j++)for(const f of edgeGrid.get(ck(i,j))||[])set.add(f);return set;};
  for(const e of raw){const dx=e.b.x-e.a.x,dz=e.b.z-e.a.z,len=Math.hypot(dx,dz);if(len<.02)continue;const cuts=[0,1];
   for(const f of near(e)){if(f===e||Math.abs(f.a.y-e.a.y)>.02)continue;const ex=f.b.x-f.a.x,ez=f.b.z-f.a.z,qx=f.a.x-e.a.x,qz=f.a.z-e.a.z,den=cross(dx,dz,ex,ez);
    if(Math.abs(den)>1e-7){const t=cross(qx,qz,ex,ez)/den,u=cross(qx,qz,dx,dz)/den;if(t>1e-5&&t<1-1e-5&&u>=-1e-5&&u<=1+1e-5)cuts.push(t);}
    else if(Math.abs(cross(qx,qz,dx,dz))<1e-5){for(const p of[f.a,f.b]){const t=((p.x-e.a.x)*dx+(p.z-e.a.z)*dz)/(len*len);if(t>1e-5&&t<1-1e-5)cuts.push(t);}}
   }
   cuts.sort((a,b)=>a-b);for(let i=0;i<cuts.length-1;i++){const lo=cuts[i],hi=cuts[i+1];if((hi-lo)*len<.02)continue;
    const mid=(lo+hi)/2,x=e.a.x+dx*mid,z=e.a.z+dz*mid,ox=-dz/len*.006,oz=dx/len*.006;
    if(inside(x+ox,z+oz,e.a.y)===inside(x-ox,z-oz,e.a.y))continue;
    const a=e.a.clone().lerp(e.b,lo),b=e.a.clone().lerp(e.b,hi),ka=pointKey(a),kb=pointKey(b),key=ka<kb?ka+'|'+kb:kb+'|'+ka;
    if(out.has(key))continue;out.set(key,{a,b,material:e.material});corners.set(ka,{p:a,material:e.material});corners.set(kb,{p:b,material:e.material});
   }
  }
  const posts=[...corners.values()].filter(({p})=>{let occupied=0;for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;occupied+=inside(p.x+Math.cos(a)*.025,p.z+Math.sin(a)*.025,p.y)?1:0;}return occupied>0&&occupied<4;});
  return{edges:[...out.values()],posts,topTriangles:tris.length};
 }
 function merged(T,list){const pos=[],normal=[],uv=[];for(const box of list){const flat=box.index?box.toNonIndexed():box;pos.push(...flat.attributes.position.array);normal.push(...flat.attributes.normal.array);uv.push(...flat.attributes.uv.array);if(flat!==box)flat.dispose();box.dispose();}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g;}
 // ensureWalls 안에서 상자를 만들어 재질별로 합치던 부분
 function rims(r,sources){const data=outline(r,sources),T=r.T,byMaterial=new Map(),add=(source,g)=>{if(!byMaterial.has(source))byMaterial.set(source,[]);byMaterial.get(source).push(g);};
  for(const e of data.edges){const dx=e.b.x-e.a.x,dz=e.b.z-e.a.z,g=new T.BoxGeometry(Math.hypot(dx,dz),.022,.04);g.rotateY(-Math.atan2(dz,dx));g.translate((e.a.x+e.b.x)/2,e.a.y+.011,(e.a.z+e.b.z)/2);add(e.material,g);}
  return{data,groups:[...byMaterial].map(([material,boxes])=>({material,geometry:merged(T,boxes)}))};}
 return{outline,rims};
};
