/* R90 spatial presentation. Uses only the current native frame and rendered
 * wall meshes. No simulation, layout, collision, clocks or save data is written. */
(()=>{'use strict';
 const A=window.StoryPhase1,C=A?.ThreeRenderer?.prototype;
 if(!C||window.__STORYWORLD_SPATIAL_R90__)return;
 const prefs=()=>window.__STORYWORLD_VISUAL_R90__?.prefs()||{},MAX_LIGHTS=8,LIGHTS_R172=4,MAX_PARTICLES=72;
 const stats={frames:0,lightSources:0,wallBuilds:0,rimSegments:0,cornerPosts:0,atmosphereBuilds:0,errors:0};let lastError=null;
 const active=f=>f?.layer==='STORY'&&(!window.__STORYWORLD_COOP_SIM_R62__?.mode||window.__STORYWORLD_COOP_SIM_R62__.mode()==='off');
 const sight=()=>window.__STORYWORLD_SIGHT24__?.enabled===true;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const smooth=(a,b,n)=>{const t=clamp((n-a)/(b-a),0,1);return t*t*(3-2*t);};
 /* R4075:lit */ // 장면마다 모든 조형물의 이름을 이어 붙여 찾던 것: 낱말은 한 칸 안에서만 맞으므로(찾는 말에 빈칸이 없다) 글자마다 한 번만 보고 기억한다. 1 등불, 2 꺼짐, 4 포탈
 const LIT=new Map();function litOf(v){if(v==null)return 0;const s=typeof v==='string'?v:String(v);let b=LIT.get(s);if(b===undefined){b=(/portal|lamp|candle|torch|brazier|altar|shrine/i.test(s)?1:0)|(/extinguished/i.test(s)?2:0)|(/portal/i.test(s)?4:0);if(LIT.size>=4096)LIT.clear();LIT.set(s,b);}return b;}
 /* R4075-end */
 const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
 function family(f){const L=f.exploration;return L?.surface?.art?.r81Environment||L?.worldWardR81?.environment?.family||(f.zone==='ep1a08'?'clinical':null)||window.__STORYWORLD_ENVIRONMENT_R81__?.specs?.[f.zone]?.family||'regional';}
 function lightSources(frame){
  const found=new Map(),hero=frame.entities?.find(e=>e.hero),add=(p,path='')=>{
   if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
   const lit=litOf(p.kind)|litOf(p.type)|litOf(p.id)|litOf(p.path)|litOf(p.bodyPath)|litOf(path);
   if(!(lit&1)||lit&2)return;
   const key=p.x.toFixed(3)+':'+p.y.toFixed(3);if(found.has(key))return;
   found.set(key,{x:p.x,y:p.y,key,portal:!!(lit&4),phase:(hash(key)%6283)/1000,color:Array.isArray(p.color)?p.color:null});
  };
  for(const p of frame.props||[])add(p);
  for(const c of frame.commands||[]){const o=c.owner;if(o?.kind==='prop'||o?.kind==='portal'||/portal/i.test(o?.id||''))add(o,c.sourcePath||c.image?.src||c.image?.currentSrc||'');}
  // R91 lit wall decor and R92 standing light props feed the same light pool;
  // R92 props may carry their own colour (blue crystal, violet dream, green cauldron).
  for(const p of window.__STORYWORLD_VISUAL_R91__?.lightPoints?.()||[])add({x:p.x,y:p.y,kind:'lamp',id:p.id});
  for(const p of window.__STORYWORLD_VISUAL_R92__?.lightPoints?.()||[])add({x:p.x,y:p.y,kind:'lamp',id:p.id,color:p.color});
  // R172(렉): 화면 밖 불빛까지 8개를 셰이더 반복에 넣던 것을 영웅 10칸 안 가까운 4개로 — 스토리 맵 조각 셰이딩 비용이 컸다.
  //  포탈 불빛은 멀어도 가까운 2개까지 남긴다(출구 위치를 알리는 빛·R90 포탈 검사).
  const dist=l=>hero?Math.hypot(l.x-hero.x,l.y-hero.y):0,order=(a,b)=>(dist(a)-dist(b))||a.key.localeCompare(b.key),all=[...found.values()];
  return [...all.filter(l=>l.portal).sort(order).slice(0,2),...all.filter(l=>!l.portal&&dist(l)<10).sort(order)].slice(0,LIGHTS_R172);
 }
 const LIGHT_TOKEN='gl_FragColor=vec4(k,1.);';
 const LIGHT_HEAD='uniform int r90LocalCount;uniform vec4 r90Local[8];uniform vec3 r90LocalColor[8];\n';
 // Lift darkness to the lamp level (max), then tint the pool warm (multiply) so
 // a lamp still reads inside the carried light, where max() alone changes nothing.
 const LIGHT_BODY='vec3 w90=vec3(1.);for(int i=0;i<8;i++){if(i>=r90LocalCount)break;float d90=length((gl_FragCoord.xy-r90Local[i].xy)/r90Local[i].zw);vec3 c90=r90LocalColor[i];vec3 l90=mix(c90,vec3(edge)*tint,smoothstep(.12,1.,d90));k=max(k,l90);'+
  'float f90=1.-smoothstep(0.,.85,d90);w90=min(w90,mix(vec3(1.),c90/max(max(c90.r,c90.g),max(c90.b,.001)),f90*.6));}k*=w90;'+LIGHT_TOKEN;
 function restoreLight(r){const s=r.r90LightPatch;if(!s)return;const m=s.material;m.fragmentShader=s.fragmentShader;for(const key of ['r90LocalCount','r90Local','r90LocalColor'])delete m.uniforms[key];m.needsUpdate=true;r.r90LightPatch=null;}
 function updateLights(r,frame,restore){
  const m=r.r89Light?.material,L=r.r89Plan?.light,want=active(frame)&&prefs().localLights&&!sight()&&L&&m;
  if(!want){restoreLight(r);stats.lightSources=0;return;}
  if(r.r90LightPatch?.material!==m){restoreLight(r);if(m.fragmentShader.split(LIGHT_TOKEN).length!==2)throw Error('R90 expected one native R89 light output');
   r.r90LightPatch={material:m,fragmentShader:m.fragmentShader};
   m.fragmentShader=LIGHT_HEAD+m.fragmentShader.replace(LIGHT_TOKEN,LIGHT_BODY);
   m.uniforms.r90LocalCount={value:0};m.uniforms.r90Local={value:Array.from({length:8},()=>new r.T.Vector4())};m.uniforms.r90LocalColor={value:Array.from({length:8},()=>new r.T.Vector3())};m.needsUpdate=true;
  }
  const sources=lightSources(frame),scale=r.renderer.domElement.width/Math.max(1,r.projection.width),height=r.renderer.domElement.height,zoom=r.projection.zoom||1,lights=[];
  sources.forEach((p,i)=>{const s=r.projection.worldToScreen(p.x,p.y),radius=clamp(240*zoom,140,380),flicker=frame.settings?.reducedMotion?0:(Math.sin((frame.time||0)*2.1+p.phase)*.012+Math.sin((frame.time||0)*7.3+p.phase*3)*.008),gain=.95+flicker;
   m.uniforms.r90Local.value[i].set(s.x*scale,(height-s.y*scale),radius*scale,radius*.63*scale);
   if(p.color)m.uniforms.r90LocalColor.value[i].set(gain*p.color[0],gain*p.color[1],gain*p.color[2]);
   else m.uniforms.r90LocalColor.value[i].set(gain,gain*(p.portal?.97:.86),gain*(p.portal?1:.7));lights.push({x:s.x,y:s.y,rx:radius,ry:radius*.63,gain});
  });m.uniforms.r90LocalCount.value=sources.length;stats.lightSources=sources.length;
  // R89 has already multiplied prop colours by carried-light falloff. Restore
  // only the extra darkness relieved by a local light, during this pass only.
  for(const row of r.commands?.rows?.values()||[]){const o=row.geometryState?.owner,mesh=row.mesh,mat=mesh?.material;
   if(o?.kind!=='prop'||!mat?.color||!mesh.visible||!(mesh.layers.mask&4)||!Number.isFinite(o.x+o.y))continue;
   const p=r.projection.worldToScreen(o.x,o.y),base=window.__STORYWORLD_WORLD_RETRO_R89__.falloff(L,p.x,p.y);let value=base;
   for(const l of lights)value=Math.max(value,l.gain+(L.edge-l.gain)*smooth(.12,1,Math.hypot((p.x-l.x)/l.rx,(p.y-l.y)/l.ry)));
   if(value<=base)continue;const saved=mat.color.clone();restore.push(()=>mat.color.copy(saved));mat.color.multiplyScalar(value/Math.max(.001,base));
  }
 }
 function wallSources(r){const rows=new Set([...r.wallRows?.values()||[]].map(e=>e.mesh));return(r.spatialRoot?.children||[]).filter(o=>o.isMesh&&o.visible&&!o.userData?.r90Spatial&&(rows.has(o)||o.name==='hospital-r5-static-wall-batch'||/^r83-masonry/.test(o.name||'')));}
 const cross=(ax,az,bx,bz)=>ax*bz-az*bx;
 // Remove tessellation edges and split at overlapping wall intersections. Test
 // both sides against the union of actual top triangles, not collision boxes.
 // R1712: 점마다 글자 열쇠와 Vector3 를 만들던 것을 숫자로 바꿨다(판정·차례·결과 값은 그대로, qa/r1700/r1712 가 옛 코드와 바이트로 견준다).
 function outline(r,sources){
  const T=r.T,tris=[],edges=new Map(),v=new T.Vector3(),levels=new Map();let points=0;
  // 같은 점(소수 넷째 자리까지)이면 같은 번호
  const pointId=(x,y,z)=>{const h=Math.round(y*10000),k=(Math.round(x*10000)+33554432)*67108864+Math.round(z*10000)+33554432;let level=levels.get(h);if(!level)levels.set(h,level=new Map());let id=level.get(k);if(id===undefined)level.set(k,id=points++);return id;};
  const pairId=(a,b)=>a<b?a*67108864+b:b*67108864+a;
  const edge=(ax,ay,az,ka,bx,by,bz,kb,material)=>{const key=pairId(ka,kb),old=edges.get(key);if(old)old.count++;else edges.set(key,{ax,ay,az,bx,by,bz,count:1,mark:-1,material});};
  for(const mesh of sources){mesh.updateMatrixWorld(true);const g=mesh.geometry,P=g.attributes.position,I=g.index,M=mesh.matrixWorld;if(!P)continue;
   // Hospital caps share a floor material; use the same source wall's side
   // material so the trim inherits wall dither, not the floor-only grade.
   const material=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
   for(let i=0,n=I?I.count:P.count;i+2<n;i+=3){
    v.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(M);const ax=v.x,ay=v.y,az=v.z;
    v.fromBufferAttribute(P,I?I.getX(i+1):i+1).applyMatrix4(M);const bx=v.x,by=v.y,bz=v.z;
    v.fromBufferAttribute(P,I?I.getX(i+2):i+2).applyMatrix4(M);const cx=v.x,cy=v.y,cz=v.z;
    const ux=bx-ax,uy=by-ay,uz=bz-az,wx=cx-ax,wy=cy-ay,wz=cz-az,nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,sq=nx*nx+ny*ny+nz*nz;
    if(sq<1e-12||ny*(1/Math.sqrt(sq))<.98||Math.min(ay,by,cy)<.2)continue;
    tris.push({ax,az,bx,bz,cx,cz,y:(ay+by+cy)/3,minX:Math.min(ax,bx,cx),maxX:Math.max(ax,bx,cx),minZ:Math.min(az,bz,cz),maxZ:Math.max(az,bz,cz)});
    const ka=pointId(ax,ay,az),kb=pointId(bx,by,bz),kc=pointId(cx,cy,cz);
    edge(ax,ay,az,ka,bx,by,bz,kb,material);edge(bx,by,bz,kb,cx,cy,cz,kc,material);edge(cx,cy,cz,kc,ax,ay,az,ka,material);
   }
  }
  // R272: 칸 색인(2칸) — 지형 조각이 들고 날 때마다 다시 만드는 테두리 계산이 벽 수의 제곱(ep1b03 한 번 ~30ms+)이라 끊겼다. 같은 판정을 후보만 두고 한다(결과 동일).
  const CELL=2,ck=(i,j)=>(i+1048576)*2097152+j+1048576,triGrid=new Map(),edgeGrid=new Map(),put=(grid,x0,z0,x1,z1,v)=>{for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++){const k=ck(i,j);let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(v);}};
  for(const t of tris)put(triGrid,t.minX-1e-6,t.minZ-1e-6,t.maxX+1e-6,t.maxZ+1e-6,t);
  const covers=(t,x,z)=>{const v1=cross(t.bx-t.ax,t.bz-t.az,x-t.ax,z-t.az),v2=cross(t.cx-t.bx,t.cz-t.bz,x-t.bx,z-t.bz),v3=cross(t.ax-t.cx,t.az-t.cz,x-t.cx,z-t.cz);return(v1>=-1e-7&&v2>=-1e-7&&v3>=-1e-7)||(v1<=1e-7&&v2<=1e-7&&v3<=1e-7);};
  const inside=(x,z,y)=>(triGrid.get(ck(Math.floor(x/CELL),Math.floor(z/CELL)))||[]).some(t=>Math.abs(t.y-y)<.02&&x>=t.minX-1e-7&&x<=t.maxX+1e-7&&z>=t.minZ-1e-7&&z<=t.maxZ+1e-7&&covers(t,x,z));
  const raw=[],out=new Map(),corners=new Map();for(const e of edges.values())if(e.count===1)raw.push(e);
  for(const e of raw)put(edgeGrid,Math.min(e.ax,e.bx)-1e-4,Math.min(e.az,e.bz)-1e-4,Math.max(e.ax,e.bx)+1e-4,Math.max(e.az,e.bz)+1e-4,e);
  const nearby=[];let mark=0;
  const near=e=>{nearby.length=0;mark++;for(let i=Math.floor((Math.min(e.ax,e.bx)-1e-4)/CELL);i<=Math.floor((Math.max(e.ax,e.bx)+1e-4)/CELL);i++)for(let j=Math.floor((Math.min(e.az,e.bz)-1e-4)/CELL);j<=Math.floor((Math.max(e.az,e.bz)+1e-4)/CELL);j++){const l=edgeGrid.get(ck(i,j));if(l)for(const f of l)if(f.mark!==mark){f.mark=mark;nearby.push(f);}}return nearby;};
  const cuts=[],ascending=(a,b)=>a-b;
  for(const e of raw){const dx=e.bx-e.ax,dy=e.by-e.ay,dz=e.bz-e.az,len=Math.hypot(dx,dz);if(len<.02)continue;cuts.length=0;cuts.push(0,1);
   for(const f of near(e)){if(f===e||Math.abs(f.ay-e.ay)>.02)continue;const ex=f.bx-f.ax,ez=f.bz-f.az,qx=f.ax-e.ax,qz=f.az-e.az,den=cross(dx,dz,ex,ez);
    if(Math.abs(den)>1e-7){const t=cross(qx,qz,ex,ez)/den,u=cross(qx,qz,dx,dz)/den;if(t>1e-5&&t<1-1e-5&&u>=-1e-5&&u<=1+1e-5)cuts.push(t);}
    else if(Math.abs(cross(qx,qz,dx,dz))<1e-5){let t=((f.ax-e.ax)*dx+(f.az-e.az)*dz)/(len*len);if(t>1e-5&&t<1-1e-5)cuts.push(t);t=((f.bx-e.ax)*dx+(f.bz-e.az)*dz)/(len*len);if(t>1e-5&&t<1-1e-5)cuts.push(t);}
   }
   if(cuts.length>2)cuts.sort(ascending);for(let i=0;i<cuts.length-1;i++){const lo=cuts[i],hi=cuts[i+1];if((hi-lo)*len<.02)continue;
    const mid=(lo+hi)/2,x=e.ax+dx*mid,z=e.az+dz*mid,ox=-dz/len*.006,oz=dx/len*.006;
    if(inside(x+ox,z+oz,e.ay)===inside(x-ox,z-oz,e.ay))continue;
    const px=e.ax+dx*lo,py=e.ay+dy*lo,pz=e.az+dz*lo,qx=e.ax+dx*hi,qy=e.ay+dy*hi,qz=e.az+dz*hi,ka=pointId(px,py,pz),kb=pointId(qx,qy,qz),key=pairId(ka,kb);
    if(out.has(key))continue;v.x=px;v.y=py;v.z=pz;const a=v.clone();v.x=qx;v.y=qy;v.z=qz;const b=v.clone(),material=e.material;
    out.set(key,{a,b,material});corners.set(ka,{p:a,material});corners.set(kb,{p:b,material});
   }
  }
  const around=[];for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;around.push(Math.cos(a)*.025,Math.sin(a)*.025);}
  const posts=[...corners.values()].filter(({p})=>{let occupied=0;for(let i=0;i<16;i+=2)occupied+=inside(p.x+around[i],p.z+around[i+1],p.y)?1:0;return occupied>0&&occupied<4;});
  return{edges:[...out.values()],posts,topTriangles:tris.length};
 }
 // R1712: 테두리 한 줄 = BoxGeometry(길이,.022,.04) 를 돌리고 옮겨 색인 없이 편 36점. 상자 물체를 만들어 배열로 이어 붙이던 것을
 //  마지막 크기의 숫자 배열에 바로 쓴다. 중간에 32비트로 한 번씩 줄어드는 것까지 three 의 차례를 그대로 따라 값이 같다.
 const LIP=(()=>{const side=[],uv=[],faces=[['z','y','x',-1,-1,1],['z','y','x',1,-1,-1],['x','z','y',1,1,1],['x','z','y',1,-1,-1],['x','y','z',1,-1,1],['x','y','z',-1,-1,-1]],axis={x:4,y:2,z:1};
  for(const[u,v,w,du,dv,dw]of faces)for(const[ix,iy]of[[0,0],[0,1],[1,0],[0,1],[1,1],[1,0]]){// 꼭짓점 번호: x·y·z 가 + 쪽이면 4·2·1
   side.push(((ix?1:-1)*du>0?axis[u]:0)+((iy?1:-1)*dv>0?axis[v]:0)+(dw>0?axis[w]:0));uv.push(ix,1-iy);}
  return{side,uv,normals:faces.map(([,,w,,,dw])=>['x','y','z'].map(n=>n===w?dw:0))};})();
 function merged(T,edges){const n=edges.length*36,pos=new Float32Array(n*3),normal=new Float32Array(n*3),uv=new Float32Array(n*2),turn=new T.Matrix4(),move=new T.Matrix4(),turnN=new T.Matrix3(),moveN=new T.Matrix3(),v=new T.Vector3(),corner=new Float32Array(24),face=new Float32Array(18);
  for(let e=0;e<edges.length;e++){const{a,b}=edges[e],dx=b.x-a.x,dz=b.z-a.z,half=Math.hypot(dx,dz)/2;
   turn.makeRotationY(-Math.atan2(dz,dx));move.makeTranslation((a.x+b.x)/2,a.y+.011,(a.z+b.z)/2);turnN.getNormalMatrix(turn);moveN.getNormalMatrix(move);
   for(let i=0;i<8;i++){v.set(Math.fround(i&4?half:-half),Math.fround(i&2?.011:-.011),Math.fround(i&1?.02:-.02)).applyMatrix4(turn);v.set(Math.fround(v.x),Math.fround(v.y),Math.fround(v.z)).applyMatrix4(move);corner[i*3]=v.x;corner[i*3+1]=v.y;corner[i*3+2]=v.z;}
   for(let f=0;f<6;f++){const N=LIP.normals[f];v.set(N[0],N[1],N[2]).applyNormalMatrix(turnN);v.set(Math.fround(v.x),Math.fround(v.y),Math.fround(v.z)).applyNormalMatrix(moveN);face[f*3]=v.x;face[f*3+1]=v.y;face[f*3+2]=v.z;}
   for(let i=0,o=e*108;i<36;i++,o+=3){const c=LIP.side[i]*3,f=(i/6|0)*3;pos[o]=corner[c];pos[o+1]=corner[c+1];pos[o+2]=corner[c+2];normal[o]=face[f];normal[o+1]=face[f+1];normal[o+2]=face[f+2];}
   uv.set(LIP.uv,e*72);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(normal,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));return g;}
 function trimMaterial(source,T){const m=source?.clone?source.clone():new T.MeshBasicMaterial();
  // Three Material.clone deliberately omits these callbacks; retain their exact
  // chain and markers, including R89 dither and sight24. Borrow no texture lease.
  if(source){m.onBeforeCompile=source.onBeforeCompile;m.customProgramCacheKey=source.customProgramCacheKey;}
  for(const key of Object.keys(m))if(/Map$/.test(key)||key==='map')if(m[key]?.isTexture)m[key]=null;
  // A worn dark stone lip a step lighter than the cap, not a bright outline.
  m.color?.set(0x4c463d);m.emissive?.set(0x0c0b09);m.roughness=1;m.transparent=false;m.opacity=1;m.depthWrite=true;m.needsUpdate=true;return m;
 }
 function disposeGroup(group,keep){if(!group)return;group.parent?.remove(group);const materials=new Set();group.traverse(o=>{o.geometry?.dispose();for(const m of(Array.isArray(o.material)?o.material:[o.material]))if(m)materials.add(m);});for(const m of materials)if(!keep?.has(m))m.dispose();}
 // R141: 벽 테두리는 덩어리(벽 메시)가 들고 날 때마다 다시 만드는데(헤드리스 전투 15초에 15번), 그때마다 재질을 새로 복제·폐기해
 //  셰이더 프로그램이 다시 컴파일되었다(같은 시간 23번 — 실제 GPU 에서 끊김). 원본 재질마다 테두리 재질 하나를 두고 다시 쓴다.
 const trimCache=new WeakMap();
 function trimMaterialFor(r,source,T){if(!source)return trimMaterial(source,T);let m=trimCache.get(source);if(!m){m=trimMaterial(source,T);trimCache.set(source,m);(r.r90TrimMats||(r.r90TrimMats=new Set())).add(m);stats.trimMaterials=(stats.trimMaterials||0)+1;}return m;}
 // R1712: 벽마다 모양·재질·행렬을 이어 붙인 긴 글자를 열 장면마다 새로 만들던 것을 값끼리 견준다.
 function wallState(sources){return sources.map(m=>({mesh:m,geometry:m.geometry,version:m.geometry.attributes.position?.version,materials:Array.isArray(m.material)?m.material.slice():[m.material],matrix:Float64Array.from(m.matrixWorld.elements)}));}
 function sameWalls(state,sources){if(!Array.isArray(state)||state.length!==sources.length)return false;
  for(let i=0;i<state.length;i++){const s=state[i],m=sources[i];if(s.mesh!==m||s.geometry!==m.geometry||s.version!==m.geometry.attributes.position?.version)return false;
   if(Array.isArray(m.material)){if(s.materials.length!==m.material.length)return false;for(let k=0;k<s.materials.length;k++)if(s.materials[k]!==m.material[k])return false;}else if(s.materials.length!==1||s.materials[0]!==m.material)return false;
   const E=m.matrixWorld.elements;for(let k=0;k<16;k++)if(s.matrix[k]!==E[k])return false;}
  return true;}
 function ensureWalls(r,frame){const want=active(frame)&&prefs().walls;if(!want){if(r.r90WallTrim)r.r90WallTrim.visible=false;return;}
  const sources=wallSources(r);
  // R141: 벽 목록이 지난 장면과 같은 물체들이면 9장면은 서명(모든 벽의 행렬을 이어 붙인 긴 문자열)과 행렬 갱신을 건너뛴다(장면당 약 8%).
  const prev=r.r90WallList;if(r.r90WallTrim?.parent===r.spatialRoot&&prev&&prev.length===sources.length&&sources.every((m,i)=>m===prev[i])&&((r.r90WallSkip=(r.r90WallSkip||0)+1)%10)){r.r90WallTrim.visible=true;for(const mesh of r.r90WallTrim.children){const so=mesh.userData.r90SourceMaterial;if(so){mesh.material.opacity=so.opacity;mesh.material.transparent=so.transparent;mesh.material.depthWrite=so.depthWrite;}}stats.wallSkips=(stats.wallSkips||0)+1;return;}
  r.r90WallList=sources.slice();for(const m of sources)m.updateMatrixWorld(true);
  const syncFade=group=>{for(const mesh of group.children){const source=mesh.userData.r90SourceMaterial;if(!source)continue;mesh.material.opacity=source.opacity;mesh.material.transparent=source.transparent;mesh.material.depthWrite=source.depthWrite;}};
  if(r.r90WallTrim?.parent===r.spatialRoot&&sameWalls(r.r90WallSignature,sources)){r.r90WallTrim.visible=true;syncFade(r.r90WallTrim);return;}
  disposeGroup(r.r90WallTrim,r.r90TrimMats);r.r90WallTrim=null;r.r90WallSignature=wallState(sources);if(!sources.length)return;
  const data=outline(r,sources),T=r.T,group=new T.Group(),byMaterial=new Map();group.name='r90-cap-trim';group.userData.r90Spatial=true;
  // Low lip only; the raised corner posts read as toy blocks and are left out.
  for(const e of data.edges){const list=byMaterial.get(e.material);if(list)list.push(e);else byMaterial.set(e.material,[e]);}
  for(const[source,edges]of byMaterial){const mesh=new T.Mesh(merged(T,edges),trimMaterialFor(r,source,T));mesh.name='r90-cap-rims-and-posts';mesh.layers.set(2);mesh.userData={r90Spatial:true,presentationOnly:true,r90SourceMaterial:source};group.add(mesh);}
  group.userData.counts={edges:data.edges.length,posts:data.posts.length,topTriangles:data.topTriangles};syncFade(group);r.spatialRoot.add(group);r.r90WallTrim=group;stats.wallBuilds++;stats.rimSegments=data.edges.length;stats.cornerPosts=0;
 }
 function atmosphere(r,frame){const fam=family(frame),want=active(frame)&&prefs().atmosphere&&!sight()&&!frame.settings?.lowFx&&!frame.settings?.reducedMotion&&['clinical','swamp','ash','forge'].includes(fam);
  if(!want){if(r.r90Atmosphere)r.r90Atmosphere.visible=false;return;}
  if(r.r90Atmosphere?.userData.zone!==frame.zone){disposeGroup(r.r90Atmosphere);r.r90Atmosphere=null;}
  const hero=frame.entities?.find(e=>e.hero);if(!hero)return;const T=r.T;
  if(!r.r90Atmosphere){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(MAX_PARTICLES*3),3));
   const m=new T.ShaderMaterial({uniforms:{size90:{value:2},color90:{value:new T.Vector3()},opacity90:{value:.12}},vertexShader:'uniform float size90;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size90;}',fragmentShader:'uniform vec3 color90;uniform float opacity90;void main(){float d=length(gl_PointCoord-vec2(.5))*2.;float a=(1.-smoothstep(.12,1.,d))*opacity90;if(a<.001)discard;gl_FragColor=vec4(color90,a);}',transparent:true,depthWrite:false,depthTest:true,toneMapped:false});
   const mesh=new T.Points(g,m);mesh.name='r90-regional-air';mesh.layers.set(2);mesh.renderOrder=-900;mesh.frustumCulled=false;mesh.userData={zone:frame.zone,r90Spatial:true,presentationOnly:true};r.spatialRoot.add(mesh);r.r90Atmosphere=mesh;stats.atmosphereBuilds++;
  }
  const mesh=r.r90Atmosphere,P=mesh.geometry.attributes.position,phase=(hash(frame.zone)%10000)/1000,clock=Number(frame.time)||0,swamp=fam==='swamp',ash=fam==='ash'||fam==='forge',scale=r.renderer.domElement.width/Math.max(1,r.projection.width);
  // Fixed deterministic field around the viewer, clipped by the native floor
  // query. Positions are presentation buffers only; no game RNG is consumed.
  for(let i=0;i<MAX_PARTICLES;i++){const h=hash(frame.zone+':'+i),a=(h&65535)/65536,b=(h>>>16)/65536,x=hero.x+(a*26+clock*(swamp?.04:.09))%26-13,z=hero.y+(b*26+clock*(ash?.14:.025))%26-13;
   const blocked=A.explorationBlocked?.(frame.exploration,x,z,.04);P.setXYZ(i,x,blocked?-100:swamp?.12:.2+((a*3+clock*(ash?.12:.035)+phase)%1.3),z);
  }
  P.needsUpdate=true;const u=mesh.material.uniforms;u.size90.value=(swamp?95:ash?3.2:2.6)*(r.projection.zoom||1)*scale;u.opacity90.value=swamp?.085:ash?.2:.22;u.color90.value.set(...(swamp?[.48,.57,.46]:ash?[.58,.52,.45]:[.66,.7,.65]));mesh.visible=true;
 }
 function clear(r){disposeGroup(r.r90WallTrim);disposeGroup(r.r90Atmosphere);r.r90WallTrim=r.r90Atmosphere=null;r.r90WallSignature=null;restoreLight(r);}
 function wrapGL(r){if(!r.renderer||r.r90GL)return;const base=r.renderer.render;r.r90GL=true;
  r.renderer.render=function(scene,camera){if(scene!==r.scene||camera!==r.camera||camera.layers.mask!==4||!r.r90Frame)return base.apply(this,arguments);
   const restore=[];try{updateLights(r,r.r90Frame,restore);ensureWalls(r,r.r90Frame);atmosphere(r,r.r90Frame);}catch(error){stats.errors++;lastError=String(error);}
   try{return base.apply(this,arguments);}finally{for(let i=restore.length-1;i>=0;i--)restore[i]();}
  };
 }
 const render=C.render;C.render=function(frame){wrapGL(this);this.r90Frame=frame;stats.frames++;try{return render.apply(this,arguments);}finally{this.r90Frame=null;}};
 const clearScene=C.clearScene;if(clearScene)C.clearScene=function(...args){clear(this);return clearScene.apply(this,args);};
 const dispose=C.dispose;if(dispose)C.dispose=function(...args){clear(this);return dispose.apply(this,args);};
 window.__STORYWORLD_SPATIAL_R90__=Object.freeze({inspect:()=>({stats:{...stats},lastError,presentationOnly:true,newTextures:0}),lightSources,wallSources,outline});
})();
