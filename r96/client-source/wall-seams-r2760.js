// R2760 벽 윗면·이음새 맞추기(사용자 2026-12-26 "병원맵같이 조형물이 벽에끼거나 벽윗부분이나 벽끼리 이음새등이 어색한부분 개선해줘 맵들 전수조사해서").
//  전 맵 측정(qa/r2760/census.mjs)에서 찾은 원인 둘:
//   ① 진짜 병원(ep1a08)은 R452 가 벽 윗선을 고를 때 빠져, 벽 193개가 2.85·2.94·3.06·3.19 네 높이로 섞여 있었다 → 붙은 벽끼리 93곳에서 턱이 지고 모서리가 뿔처럼 솟았다.
//      지붕 덮개는 옛 높이 2.705 에 남아(R267 도 진짜 병원은 건너뜀) 벽 윗면이 테두리만 솟은 쟁반처럼 꺼져 보였다.
//   ② 사몽·사몽역행은 R115 가 벽마다 높이를 ±.21 흔들고 방마다 바탕 높이(2.7·2.8·3.1…)도 달라, 이어진 벽 윗선이 성벽 톱니처럼 들쭉날쭉했다.
//  고치는 법(그림 높이만, 충돌·길·바닥·저장 그대로):
//   · 병원: 벽을 모두 2.85 로, 지붕 덮개와 둘레 테를 그 바로 아래(.01, 겹쳐 깜빡이지 않게 — R267 과 같은 값)로.
//   · 사몽: 서로 붙은 벽 한 무리마다 높이 하나로(가장 길게 쓰인 바탕 높이). 한 벽에 낮은 담(1.4~1.9)과 높은 벽이 번갈아 서던 무리는 높은 쪽이 3분의 1 이상이면 높은 벽으로, 아니면 담으로. 문설주도 같은 높이로.
//   · 사몽 벽은 두께 .24칸의 판이라 방과 방 사이가 속 빈 종이 상자처럼 들여다보였다 → 벽 사이 빈 칸을 벽 윗면 높이의 뚜껑으로 덮는다. 맵 바깥쪽은 벽에서 한 칸 뒤부터 어둠으로 풀린다.
//   · 앞벽에 묻힌 보물상자와 입구 곁 인물(성문 피난민·두 주인)은 가까운 보이는 바닥으로 옮긴다. 꾸밈 물건의 새 자리는 자료(story-set-r1740-seats.js·samong-set-r16NN)에 있다.
//  3D 벽을 짓기 전(draw 앞, R115 보다 먼저)에 한 번만 바꾼다. 끄기: localStorage['storyworld.r2760.walls']='{"on":false}'
(()=>{'use strict';
if(window.__STORYWORLD_WALL_SEAMS_R2760__)return;
const REV='R2761-wall-seams-3',KEY='storyworld.r2760.walls',TOP=2.85,BASE=2.705,EPS=.01,SHADE=1.8,TOUCH=.06,LOW=2.3,TALL=1/3;
let on=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.on===false)on=false;}catch(_){}
const stats={rooms:0,leveled:0,groups:0,lids:0,chests:0,chestStuck:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const fin=Number.isFinite,solid=w=>w&&!w.decorative&&fin(w.height)&&w.height>.6;
const hospital=L=>!!L?.hospitalCoreB2;
function box(w){const a=w.angle||0,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),x=(c*w.width+s*w.depth)/2,y=(s*w.width+c*w.depth)/2;return[w.x-x,w.y-y,w.x+x,w.y+y];}
// 서로 닿은(.06칸 안) 벽끼리 한 무리로
function groups(W){const P=W.map((_,i)=>i),root=i=>{while(P[i]!==i)i=P[i]=P[P[i]];return i;},grid=new Map(),B=W.map(box),C=4;
 B.forEach((b,i)=>{for(let x=Math.floor((b[0]-TOUCH)/C);x<=Math.floor((b[2]+TOUCH)/C);x++)for(let y=Math.floor((b[1]-TOUCH)/C);y<=Math.floor((b[3]+TOUCH)/C);y++){const k=x*65536+y,l=grid.get(k);if(!l){grid.set(k,[i]);continue;}
  for(const j of l){const q=B[j];if(b[0]<=q[2]+TOUCH&&q[0]<=b[2]+TOUCH&&b[1]<=q[3]+TOUCH&&q[1]<=b[3]+TOUCH)P[root(i)]=root(j);}l.push(i);}});
 const out=new Map();W.forEach((w,i)=>{const r=root(i),l=out.get(r);if(l)l.push(w);else out.set(r,[w]);});return[...out.values()];}
const baseOf=w=>w.r115?.base??w.height,span=w=>Math.max(w.width,w.depth);
function level(L){if(!L||!Array.isArray(L.walls))return 0;let n=0;
 if(hospital(L)){for(const w of L.walls)if(solid(w)){if(!w.r115Wall)w.r115Wall=w.height;if(w.height!==TOP){w.height=TOP;n++;}}return n;}
 if(!L.samongR115&&!L.samongR103)return 0;
 for(const G of groups(L.walls.filter(solid))){const len=new Map();let hi=0,all=0;for(const w of G){if(w.r115Jamb)continue;const b=baseOf(w),s=span(w);len.set(b,(len.get(b)||0)+s);all+=s;if(b>=LOW)hi+=s;}
  const high=hi>=all*TALL;let h=0,m=0;for(const[k,v]of len)if((k>=LOW)===high&&(v>m+1e-9||Math.abs(v-m)<1e-9&&k<h)){m=v;h=k;}if(!h)continue;stats.groups++;for(const w of G)if(w.height!==h){w.height=h;n++;}}
 return n;}
// ---- 사몽 벽 뚜껑 ------------------------------------------------------------------------------
//  바닥이 아닌 칸마다: 벽 바로 뒤 칸이 그 벽의 높이를 받아 안쪽으로 번진다. 바깥과 이어지지 않은 빈 칸(방 사이 덩어리)은 모두 덮고, 바깥은 벽이 높을 때만 한 칸 덮고 풀어 준다.
//  R2761: 뚜껑이 한 색이면 화면에 큰 검은 덩어리가 진다 → 벽 가까이는 밝고 두세 칸 안쪽으로 가라앉게(tone) 하고, 먹이 번진 듯한 옅은 결(grain)을 입힌다.
const DEEP=.4,tone=d=>{const t=Math.max(0,Math.min(1,d/2.6));return DEEP+(1-DEEP)*(1-t*t*(3-2*t));};
function grain(n){const out=new Float32Array(n*n);let seed=2761;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647;};let sum=0;
 for(const[f,a]of[[4,.5],[8,.27],[16,.15],[32,.08]]){const L=Array.from({length:f*f},rnd),s=t=>t*t*(3-2*t);sum+=a;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x*f/n,v=y*f/n,i=Math.floor(u),j=Math.floor(v),p=s(u-i),q=s(v-j),g=(a,b)=>L[(b%f)*f+a%f];out[y*n+x]+=a*((g(i,j)*(1-p)+g(i+1,j)*p)*(1-q)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*q);}}
 return Array.from(out,v=>1+(v/sum-.5)*.8).map(v=>Math.max(.82,Math.min(1.18,v)));}
const OUT=4,cellKey=(x,y)=>(x+512)*4096+y+512,fade=d=>{const t=Math.max(0,Math.min(1,(d-1)/1.7));return 1-t*t*(3-2*t);};
function lid(L){const floor=new Set(),cells=L?.floorCells||[];if(!cells.length)return null;let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0;
 for(const c of cells){const x=Math.floor(c[0]),y=Math.floor(c[1]);floor.add(cellKey(x,y));x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}x0-=OUT;y0-=OUT;x1+=OUT;y1+=OUT;
 const high=new Map(),q=[],inside=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
 for(const w of L.walls||[]){if(!solid(w)||w.r115Jamb||w.angle)continue;const h=w.width>w.depth,a=(h?w.x-w.width/2:w.y-w.depth/2)+.01,b=(h?w.x+w.width/2:w.y+w.depth/2)-.01;
  for(let i=Math.floor(a);i<=Math.floor(b);i++)for(const s of[-.5,.5]){const x=h?i:Math.floor(w.x+s),y=h?Math.floor(w.y+s):i,k=cellKey(x,y);if(floor.has(k)||high.has(k)||!inside(x,y))continue;high.set(k,w.height);q.push([x,y]);}}
 for(let i=0;i<q.length;i++){const[x,y]=q[i],h=high.get(cellKey(x,y));for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=cellKey(x+a,y+b);if(!inside(x+a,y+b)||floor.has(k)||high.has(k))continue;high.set(k,h);q.push([x+a,y+b]);}}
 // 바깥과 이어진 빈 칸
 const open=new Set(),o=[];const put=(x,y)=>{const k=cellKey(x,y);if(!inside(x,y)||floor.has(k)||open.has(k))return;open.add(k);o.push([x,y]);};
 for(let x=x0;x<=x1;x++){put(x,y0);put(x,y1);}for(let y=y0;y<=y1;y++){put(x0,y);put(x1,y);}for(let i=0;i<o.length;i++){const[x,y]=o[i];put(x+1,y);put(x-1,y);put(x,y+1);put(x,y-1);}
 const memo=new Map(),near=(x,y)=>{const k=cellKey(x,y);let v=memo.get(k);if(v===undefined)memo.set(k,v=dist(x,y));return v;},dist=(x,y)=>{let d=OUT;for(let j=-OUT;j<OUT;j++)for(let i=-OUT;i<OUT;i++)if(floor.has(cellKey(x+i,y+j)))d=Math.min(d,Math.hypot(i<0?-i-1:i,j<0?-j-1:j));return d;};
 const solidCells=[],rim=[];for(const[x,y]of q){const k=cellKey(x,y),h=high.get(k),D=[near(x,y),near(x+1,y),near(x+1,y+1),near(x,y+1)],b=D.map(tone);if(!open.has(k)){solidCells.push([x,y,h,null,b]);continue;}if(h<LOW)continue;const a=D.map(fade);if(a.every(v=>v<=.004))continue;if(a.every(v=>v>=.996))solidCells.push([x,y,h,null,b]);else rim.push([x,y,h,a,b]);}
 return{solid:solidCells,rim};}
const seen=new WeakSet();
function enter(L){if(!on||!L||seen.has(L))return;seen.add(L);const n=level(L);if(n){stats.rooms++;stats.leveled+=n;}}
const dream=L=>!!(L?.samongR115||L?.samongR103);
const GRAIN=1.2,CROWN=.034;let sheet=null;
function paper(T,own){const N=128,g=sheet||=grain(N),d=new Uint8Array(N*N*4);g.forEach((v,i)=>{d[4*i]=d[4*i+1]=d[4*i+2]=Math.round(255*v/GRAIN);d[4*i+3]=255;});const t=own(new T.DataTexture(d,N,N,T.RGBAFormat));t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
function lidMesh(r,L){const T=r.T,q=lid(L);if(!q||!(q.solid.length+q.rim.length))return null;const G=new T.Group();G.name='r2760-lids';G.userData={presentationOnly:true,collisionChanged:false};const src=r.wallCapMaterial61||r.wallMaterial,own=o=>{r.spatialResources?.add(o);return o;};
 const make=(rows,soft)=>{if(!rows.length)return;const pos=[],uv=[],col=[],idx=[];for(const[x,y,h,fadeOut,b]of rows){const a=fadeOut||[1,1,1,1],n=pos.length/3;[[x,y],[x+1,y],[x+1,y+1],[x,y+1]].forEach(([u,v],i)=>{pos.push(u,h-EPS,v);uv.push(u/4.5,-v/4.5);col.push(b[i],b[i],b[i],a[i]);});/* 어두운 쪽 대각선으로 접어 모서리 번짐이 고르게 */if(Math.abs(a[0]-a[2])<=Math.abs(a[1]-a[3]))idx.push(n,n+2,n+1,n,n+3,n+2);else idx.push(n,n+3,n+1,n+1,n+3,n+2);}
  const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  const m=own(new T.MeshBasicMaterial({color:(src?.color?.clone?.()??new T.Color(0x26211f)).multiplyScalar(SHADE*GRAIN),map:paper(T,own),vertexColors:true,side:T.DoubleSide,toneMapped:false,...(soft?{transparent:true,depthWrite:false}:{})}));
  try{if(r.sightState24)window.StoryPhase1?.attachSight24?.(m,r.sightState24);}catch(_){}
  {const c=m.color,l=.2126*c.r+.7152*c.g+.0722*c.b,most=CROWN*GRAIN;if(l>most)c.multiplyScalar(most/l);}/* 윗면 색이 밝은 구역에서 뚜껑이 바닥보다 밝아지지 않게 */
  const me=new T.Mesh(g,m);me.name=soft?'r2760-roof-rim':'r2760-roof';me.layers.set(2);me.renderOrder=soft?-11:0;me.userData={presentationOnly:true,collisionChanged:false};G.add(me);};
 make(q.solid,false);make(q.rim,true);stats.lids++;return G;}
function lids(r,frame){const L=frame?.exploration,want=on&&dream(L)&&r.spatialRoot&&seen.has(L);if(!want){if(r.r2760Lid)r.r2760Lid.visible=false;return;}
 if(r.r2760Of!==L||r.r2760Lid&&r.r2760Lid.parent!==r.spatialRoot){r.r2760Lid?.parent?.remove(r.r2760Lid);r.r2760Lid=lidMesh(r,L);r.r2760Of=L;if(r.r2760Lid){r.spatialRoot.add(r.r2760Lid);}}
 // 숲·동굴처럼 벽 상자를 숨기고 다른 지형을 세운 곳(R204 등)에서는 뚜껑도 숨긴다
 if(r.r2760Lid){let shown=0,hid=0;for(const e of r.wallRows?.values()||[]){if(e.mesh?.visible&&e.mesh.layers.mask!==0)shown++;else hid++;if(shown+hid>7)break;}r.r2760Lid.visible=shown>=hid;}}
// ---- 앞벽에 묻힌 보물상자 ------------------------------------------------------------------------
//  구석 상자(R1282)와 성장 상자(R103)는 방 구석을 고르다 보니 앞벽(+x·+y 쪽) 뒤에 30~100% 묻힌 것이 많았다(전 맵 측정 45개). 그림이 가리면 가까운 보이는 바닥으로 자리만 옮긴다. 열쇠·보상·여는 거리는 그대로.
//  화면에서 물건 앞으로 한 칸(x+1,y+1) 나올 때마다 벽은 .8165칸 낮은 데까지 덮는다.
const DROP=.8165,NEAR=6,walls=new WeakMap();
// 흙·풀 둔덕으로 벽을 낮게 그리는 바깥 지역(R204)은 벽이 물건을 가리지 않는다
const mound=()=>{try{const z=room?.layer==='STORY'&&window.__STORYWORLD_CAVE_R204__?.rowOf?.(room.id);return!!z&&!z.decorOnly;}catch(_){return false;}};
function heights(L){let m=walls.get(L);if(m)return m;m=new Map();for(const w of L.walls||[]){if(!solid(w))continue;const b=box(w);for(let x=Math.floor(b[0]);x<=Math.floor(b[2]);x++)for(let y=Math.floor(b[1]);y<=Math.floor(b[3]);y++){const k=cellKey(x,y),l=m.get(k);if(l)l.push([b,w]);else m.set(k,[[b,w]]);}}walls.set(L,m);return m;}
// 본편 벽은 첫 그리기에서 R452 가 2.85 로 올린다 → 그 전에 물어도 같은 답이 나오게 올라갈 높이로 센다
function wallAt(L,x,y){let h=0;const low=dream(L)?0:TOP;for(const[b,w]of heights(L).get(cellKey(Math.floor(x),Math.floor(y)))||[])if(x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3])h=Math.max(h,w.height,low);return h;}
// 발 (x,y)에 선 폭 wide·키 tall(칸) 그림이 앞벽에 가리는 몫 0~1
function veiled(L,x,y,tall=1.2,wide=1.2){if(!on||!L||!fin(x+y)||mound())return 0;enter(L);let hid=0,n=0;for(const u of[-.9,-.45,0,.45,.9])for(const v of[.1,.3,.5,.7,.9]){n++;const X=x+u*wide/4,Y=y-u*wide/4,z=v*tall;for(let t=.06;z+DROP*t<4;t+=.08)if(wallAt(L,X+t,Y+t)>z+DROP*t){hid++;break;}}return hid/n;}
function clearSpot(L,p,taken,tall,wide){const floor=new Set((L.floorCells||[]).map(c=>cellKey(Math.floor(c[0]),Math.floor(c[1])))),free=(x,y)=>{try{return typeof blocked!=='function'||!blocked(x,y,.5,room);}catch(_){return false;}};
 const gap=tall>1.5?1.3:1.6/* 사람은 무리 지어 선다 */,far=tall>1.5?NEAR+3:NEAR,s=[Math.floor(p.x),Math.floor(p.y)],dist=new Map([[cellKey(...s),0]]),q=[s];let best=null;
 for(let i=0;i<q.length;i++){const[x,y]=q[i],d=dist.get(cellKey(x,y)),cx=x+.5,cy=y+.5;const v=d&&free(cx,cy)?veiled(L,cx,cy,tall,wide):1;if(v<=.15&&!taken.some(o=>Math.hypot(o.x-cx,o.y-cy)<gap||tall>1.5&&Math.abs(o.x-o.y-cx+cy)<.8&&Math.abs(o.x+o.y-cx-cy)<3.2/* 화면에서 앞뒤로 포개짐 */)){const c=Math.hypot(cx-p.x,cy-p.y)+v*8;if(!best||c<best.c-1e-9)best={x:cx,y:cy,c};}
  if(d>=far)continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=cellKey(x+a,y+b);if(dist.has(k)||!floor.has(k)||wallAt(L,x+.5+a*.5,y+.5+b*.5))continue;dist.set(k,d+1);q.push([x+a,y+b]);}}
 return best;}
// 옮길 수 있는 것과 그 [키, 폭](칸): 보물상자, 그리고 입구 곁에 서 있기만 하는 이야기 인물(성문 피난민·두 주인 — 입구가 앞벽 곁이라 벽 뒤에 통째로 묻혀 있었다). 문지기(doorId)와 걸어 다니는 수비대(guard)는 자리가 뜻이 있어 그대로.
const sizeOf=p=>p.cornerChestR1282||p.chestR103?[1.2,1.2]:p.r75NarrativeNPC&&!p.doorId||p.r75FortPerson&&!p.guard?[2,.9]:null;
const nudged=new WeakSet();let lastRoom=null,lastCount=-1,turn=0;
function chests(){const P=room?.props,L=room?.exploration;if(!on||!P||!L||room===lastRoom&&P.length===lastCount&&++turn%20)return;/* 하나가 빠지고 하나가 들어오면 수가 같다 → 스무 번에 한 번은 그냥 훑는다 */lastRoom=room;lastCount=P.length;
 for(const p of P){const size=p&&sizeOf(p);if(!size||nudged.has(p)||!fin(p.x+p.y))continue;nudged.add(p);if(veiled(L,p.x,p.y,...size)<.25)continue;
  const to=clearSpot(L,p,[...P.filter(o=>o&&o!==p&&fin(o.x+o.y)&&o.visible!==false&&!o.r1740&&!o.r1620),...(L.entry?[L.entry]:[])/* 영웅이 처음 서는 자리 */],...size);if(to){p.r2760From=[p.x,p.y];p.x=to.x;p.y=to.y;if(p.home)p.home={x:to.x,y:to.y};stats.chests++;}else stats.chestStuck++;}}
// 병원 지붕 덮개·둘레 테를 벽 윗면 바로 아래로. R267 이 진짜 병원은 1 로 돌려놓으므로 그 뒤에 손대야 한다 → 프로토타입 대신 다 읽힌 뒤 쓰는 렌더러 하나하나를 감싼다(스크립트 순서와 상관없음).
const ROOF=(TOP-EPS)/BASE,held=new WeakSet();
function fit(m){if(m?.scale&&Math.abs(m.scale.y-ROOF)>1e-4){m.scale.y=ROOF;m.updateMatrix?.();}}
function hold(r){if(!r||held.has(r)||typeof r.ensureHospitalRoofsR2!=='function')return;held.add(r);const base=r.ensureHospitalRoofsR2;r.ensureHospitalRoofsR2=function(frame,...a){const out=base.call(this,frame,...a);
 try{if(on&&frame?.zone==='ep1a08'&&hospital(frame.exploration)&&!this.hospitalRoofMeshR2?.userData?.r80WorldRoof){fit(this.hospitalRoofMeshR2);fit(this.perimeterMeshR83);}lids(this,frame);}catch(e){fail(e);}return out;};}
if(typeof draw==='function'){const base=draw;draw=function(...a){try{hold(window.__STORYWORLD_PHASE1__?.controller?.state?.three);enter(room?.exploration);}catch(e){fail(e);}const out=base.apply(this,a);try{chests();}catch(e){fail(e);}return out;};}
function set(v){on=(v && typeof v==='object'?v.on:v)!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;}
window.__STORYWORLD_WALL_SEAMS_R2760__=Object.freeze({revision:REV,set,level,groups,lid,tone,grain,veiled,unveil:chests,inspect:()=>({revision:REV,on,stats:{...stats},lastError,presentationOnly:true})});
})();
