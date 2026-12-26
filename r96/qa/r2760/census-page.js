// R2760 벽·조형물 전수 측정(페이지 안). 실제로 그린 명령(three.render 의 frame.commands)과 실제 3D 벽·지붕 높이만 읽는다.
//  ① 벽끼리 붙은 자리의 높이 차, 지붕 덮개·둘레·어둠판과 벽 윗면의 높이 차
//  ② 조형물: 그림의 불투명한 점마다 엔진과 같은 3D 자리(commands.worldPoint)를 구해, 보는 쪽으로 가는 길을 벽·지붕이 막는지(가림), 그 점이 벽 속인지(박힘), 벽에 건 그림이 벽 끝을 넘는지(넘김)를 센다.
(()=>{if(window.__R2760C)return;const C=window.__R2760C={seen:new Map(),pts:new Map(),want:0,frames:0,err:null};
const c=Math.sqrt(1.5),fin=Number.isFinite,base=s=>String(s||'').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').split('?')[0];
const three=()=>window.__STORYWORLD_PHASE1__?.controller?.state?.three;
// ---- 그림의 불투명한 점(가로 8 × 세로 10) ----
const alpha=new Map(),cv=document.createElement('canvas');cv.width=8;cv.height=10;const cx=cv.getContext('2d',{willReadFrequently:true});
function mask(q){const im=q.image,r=q.sourceRect;if(!im||!r)return null;const k=base(q.sourcePath||im.src)+':'+r.map(v=>Math.round(v)).join(',');let m=alpha.get(k);if(m)return m;
 try{cx.clearRect(0,0,8,10);cx.imageSmoothingEnabled=true;cx.drawImage(im,r[0],r[1],r[2],r[3],0,0,8,10);const d=cx.getImageData(0,0,8,10).data;m=[];for(let j=0;j<10;j++)for(let i=0;i<8;i++)if(d[(j*8+i)*4+3]>110)m.push([(i+.5)/8,(j+.5)/10]);}catch(_){m=[];for(let j=1;j<9;j++)for(let i=1;i<7;i++)m.push([(i+.5)/8,(j+.5)/10]);}
 alpha.set(k,m);return m;}
// ---- 벽·지붕 ----
let S=null;
function solids(){const L=room.exploration,t=three();if(S&&S.L===L&&S.n===L.walls.length&&S.r===!!t?.hospitalRoofMeshR2?.visible)return S;
 const floor=new Set((L.floorCells||[]).map(([x,y])=>Math.floor(x)+':'+Math.floor(y))),grid=new Map(),m=t?.hospitalRoofMeshR2,b=L.bounds||[0,0,0,0];
 const W=(L.walls||[]).filter(w=>w&&!w.decorative&&fin(w.height)&&w.height>.6);
 for(const w of W){const a=w.angle||0,ex=Math.abs(Math.cos(a))*w.width/2+Math.abs(Math.sin(a))*w.depth/2,ey=Math.abs(Math.sin(a))*w.width/2+Math.abs(Math.cos(a))*w.depth/2;for(let x=Math.floor(w.x-ex);x<=Math.floor(w.x+ex);x++)for(let y=Math.floor(w.y-ey);y<=Math.floor(w.y+ey);y++){const k=x+':'+y;(grid.get(k)||grid.set(k,[]).get(k)).push(w);}}
 const roof=m&&m.visible&&(m.layers.mask!==0)?2.705*(m.scale?.y||1):0;
 S={L,n:L.walls.length,r:!!m?.visible,floor,grid,W,roof,b};return S;}
function top(x,y){const s=S;let h=0;const l=s.grid.get(Math.floor(x)+':'+Math.floor(y));if(l)for(const w of l){const a=w.angle||0;let dx=x-w.x,dy=y-w.y;if(a){const C0=Math.cos(a),S0=Math.sin(a);[dx,dy]=[dx*C0+dy*S0,-dx*S0+dy*C0];}if(Math.abs(dx)<=w.width/2&&Math.abs(dy)<=w.depth/2&&w.height>h)h=w.height;}
 if(!h&&s.roof&&!s.floor.has(Math.floor(x)+':'+Math.floor(y)))h=s.roof;return h;}
const HMAX=3.4;
function shut(P){const h0=Math.max(0,P.y);if(top(P.x,P.z)>h0+.05)return 2;for(let d=.06;h0+d<HMAX;d+=.1){const t=top(P.x+c*d,P.z+c*d);if(t>h0+d)return 1;}return 0;}
// ---- 한 장면 ----
function match(cmds){C.frames++;const t=three();S=null;solids();
 for(const q of cmds||[]){const o=q?.owner;if(!q||q.kind!=='image'||!q.points||q.points.length<4||!o||o.kind!=='prop'||o.groundAligned||!fin(o.x+o.y)||!(q.style?.globalAlpha>.25))continue;
  const P=q.points,x0=Math.min(P[0][0],P[1][0],P[2][0],P[3][0]),x1=Math.max(P[0][0],P[1][0],P[2][0],P[3][0]),y0=Math.min(P[0][1],P[1][1],P[2][1],P[3][1]),y1=Math.max(P[0][1],P[1][1],P[2][1],P[3][1]);
  if(x0<2||y0<2||x1>W-2||y1>H-2)continue;const id=String(o.id),key=q.key||id;if(C.seen.has(key))continue;const m=mask(q);if(!m||!m.length)continue;
  let front=0,inside=0,back=0,over=0;const pts=[];const d=o.r83DoorPlane,ns=!d?null:Math.abs(d.ax-d.bx)<1e-6?[-.5,0]:Math.abs(d.ay-d.by)<1e-6?[0,-.5]:null;let foot=9,low=0;
  for(const[u,v]of m){const px=P[0][0]+(P[1][0]-P[0][0])*u+(P[3][0]-P[0][0])*v,py=P[0][1]+(P[1][1]-P[0][1])*u+(P[3][1]-P[0][1])*v;const w=t.commands.worldPoint([px,py],o),r=shut(w);pts.push([w.x,w.y,w.z]);if(r===1)front++;else if(r===2)inside++;foot=Math.min(foot,w.y);
   if(ns){if(top(w.x+ns[0],w.z+ns[1])>w.y)back++;else if(top(w.x+ns[0],w.z+ns[1])===0)over++;}}
  const n=m.length,tz=TILE*zoom;C.pts.set(key,pts);C.seen.set(key,{id,s:base(q.sourcePath||q.image?.src),x:+o.x.toFixed(2),y:+o.y.toFixed(2),w:+((x1-x0)/tz).toFixed(2),h:+((y1-y0)/tz).toFixed(2),n,front:+(front/n).toFixed(3),inside:+(inside/n).toFixed(3),back:ns?+(back/n).toFixed(3):null,over:ns?+(over/n).toFixed(3):null,pl:d?(ns?(ns[0]?'x':'y'):'d'):null,foot:+foot.toFixed(2),sc:[Math.round(x0),Math.round(y0),Math.round(x1),Math.round(y1)],f:C.frames});}}
function wrap(){const r=three();if(!r||r.__r2760d)return!!r;const f=r.render;r.render=function(fr,...x){try{const C=window.__R2760C;if(C?.want>0){C.want--;C.match(fr?.commands);}}catch(e){C.err=String(e?.stack||e).slice(0,300);}return f.call(this,fr,...x);};r.__r2760d=true;return true;}
C.top=(x,y)=>{solids();return top(x,y);};C.shut=p=>shut({x:p[0],y:p[1],z:p[2]});C.fresh=()=>{S=null;return solids();};
C.match=match;C.reset=()=>{wrap();C.seen.clear();C.pts.clear();C.frames=0;C.err=null;S=null;};
C.grab=n=>new Promise(res=>{wrap();C.want=n||1;const t0=Date.now(),g=()=>(C.want<=0||Date.now()-t0>8000)?res(C.frames):setTimeout(g,30);g();});
C.walls=()=>{S=null;const s=solids(),t=three(),L=room.exploration,hs={},W=s.W;for(const w of W){const k=w.height.toFixed(2);hs[k]=(hs[k]||0)+1;}
 const box=w=>{const a=w.angle||0,ex=Math.abs(Math.cos(a))*w.width/2+Math.abs(Math.sin(a))*w.depth/2,ey=Math.abs(Math.sin(a))*w.width/2+Math.abs(Math.cos(a))*w.depth/2;return[w.x-ex,w.y-ey,w.x+ex,w.y+ey];},B=W.map(box),steps=[];
 for(let i=0;i<W.length;i++)for(let j=i+1;j<W.length;j++){const a=B[i],b=B[j];if(a[0]>b[2]+.06||b[0]>a[2]+.06||a[1]>b[3]+.06||b[1]>a[3]+.06)continue;const d=Math.abs(W[i].height-W[j].height);if(d>.02)steps.push([+d.toFixed(2),+((Math.max(a[0],b[0])+Math.min(a[2],b[2]))/2).toFixed(1),+((Math.max(a[1],b[1])+Math.min(a[3],b[3]))/2).toFixed(1)]);}
 steps.sort((a,b)=>b[0]-a[0]);const Y=m=>{if(!m||!m.visible||m.layers.mask===0)return null;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();return+(m.position.y+g.boundingBox.max.y*(m.scale?.y??1)).toFixed(3);};
 const planes=[];t?.spatialRoot?.traverse(m=>{if(!m.isMesh||!m.visible||!m.layers.mask)return;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox,hi=m.position.y+bb.max.y*(m.scale?.y??1);if(hi>1.2&&!/r188-edge|wall:/.test(m.name||'')&&(planes.length<40))planes.push([(m.name||m.parent?.name||'?').slice(0,40),+hi.toFixed(3),+(m.position.y+bb.min.y*(m.scale?.y??1)).toFixed(3)]);});
 return{room:room.id,b:L.bounds,nw:W.length,hs,steps:steps.length,top:steps.slice(0,12),roof:Y(t?.hospitalRoofMeshR2),per:Y(t?.perimeterMeshR83),cap:Y(t?.r100Cap),mode:L.worldR74?.mode||null,planes};};
C.report=()=>({frames:C.frames,err:C.err,n:C.seen.size,props:[...C.seen.values()]});
})();
