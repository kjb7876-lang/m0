// R2760 벽에 낀 조형물의 새 자리 찾기(페이지 안, census-page.js 다음). 그림의 불투명한 점들을 (dx,dy) 만큼 옮겨 가며 같은 '가림' 셈을 다시 한다 — 옮긴 자리도 실제 벽·지붕·얇은 칸막이로 잰다.
//  지키는 것: 같은 방(걸어서 닿는 가까운 곳), 발밑이 온통 바닥, 다른 물건·문·출입구·상자·단서·사람과 떨어짐, 벽에 붙던 것은 다시 벽에, 막힘 있는 것은 영웅이 끼는 틈(.22~.95칸)을 만들지 않음.
(()=>{const C=window.__R2760C;if(!C||C.solve)return;const c=1.2247,RES=16;
// 벽·지붕 높이를 1/16칸 격자로 미리 떠 둔다(자리 하나에 수만 번 묻는다)
let G=null;function raster(){const S=C.fresh(),b=S.b,x0=Math.floor(b[0])-3,y0=Math.floor(b[1])-3,w=(Math.ceil(b[2])+3-x0)*RES,h=(Math.ceil(b[3])+3-y0)*RES,A=new Float32Array(w*h),fl=new Uint8Array((w/RES)*(h/RES)),cw=w/RES;
 for(const k of S.floor){const[x,y]=k.split(':').map(Number);if(x>=x0&&y>=y0&&x<x0+cw&&y<y0+h/RES)fl[(y-y0)*cw+x-x0]=1;}
 if(S.roof)for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!fl[(j/RES|0)*cw+(i/RES|0)])A[j*w+i]=S.roof;
 for(const q of S.W){const a=q.angle||0,ex=Math.abs(Math.cos(a))*q.width/2+Math.abs(Math.sin(a))*q.depth/2,ey=Math.abs(Math.sin(a))*q.width/2+Math.abs(Math.cos(a))*q.depth/2,C0=Math.cos(a),S0=Math.sin(a);for(let j=Math.max(0,Math.floor((q.y-ey-y0)*RES));j<=Math.min(h-1,(q.y+ey-y0)*RES);j++)for(let i=Math.max(0,Math.floor((q.x-ex-x0)*RES));i<=Math.min(w-1,(q.x+ex-x0)*RES);i++){const X=(i+.5)/RES+x0-q.x,Y=(j+.5)/RES+y0-q.y;if(Math.abs(X*C0+Y*S0)<=q.width/2&&Math.abs(-X*S0+Y*C0)<=q.depth/2&&q.height>A[j*w+i])A[j*w+i]=q.height;}}
 G={x0,y0,w,h,A,fl,cw,S};}
const top=(x,y)=>{const i=Math.floor((x-G.x0)*RES),j=Math.floor((y-G.y0)*RES);return i<0||j<0||i>=G.w||j>=G.h?0:G.A[j*G.w+i];},floor=(x,y)=>{const i=Math.floor(x)-G.x0,j=Math.floor(y)-G.y0;return i>=0&&j>=0&&i<G.cw&&j<G.h/RES&&G.fl[j*G.cw+i]===1;};
const shut=(x,h,y)=>{h=Math.max(0,h);if(top(x,y)>h+.05)return 1;for(let d=.06;h+d<3.4;d+=.1)if(top(x+c*d,y+c*d)>h+d)return 1;return 0;};
const thin=P=>{if(P.length<=48)return P;const k=P.length/48,o=[];for(let i=0;i<48;i++)o.push(P[Math.floor(i*k)]);return o;};
const swap=f=>[f[1],f[0],f[3],f[2]],sets=()=>[[window.__STORYWORLD_STORY_SET_R1740__,'r1740'],[window.__STORYWORLD_SAMONG_SET_R1620__,'r1620']];
function rows(){const out=[];for(const[S,kind]of sets()){let m=null;try{m=S?.rowsOf(room);}catch(_){}for(const p of m?.rows||[]){if(p.wire)continue;const a=S.data.art[p.r1740||p.r1620]||[],foot=kind==='r1740'?(p.foot||[]):((a[7]||[]).map(f=>p.flip?swap(f):f.slice(0,4)));out.push({id:p.id,i:+p.id.split(':').pop(),art:p.r1740||p.r1620,x:p.gx??p.x,y:p.gy??p.y,flip:!!p.flip,up:p.up||0,wall:p.wall||null,solid:kind==='r1740'?!!a[8]:(m.boxes||[]).some(b=>foot.some(f=>p.gx+f[0]<b[2]&&b[0]<p.gx+f[2]&&p.gy+f[1]<b[3]&&b[1]<p.gy+f[3])),foot:foot.length?foot.map(f=>f.slice(0,4)):[[-.25,-.25,.25,.25]],kind,flat:!!p.flat});}}return out;}
function points(id){const L=[];for(const[k,v]of C.seen)if(v.id===id||v.id.startsWith(id+':'))L.push(...C.pts.get(k).map(p=>[...p]));return L;}
const scr=(P,dx=0,dy=0)=>{let a=1e9,b=1e9,d=-1e9,e=-1e9;for(const[x,h,z]of P){const u=(x+dx-z-dy)*34,v=(x+dx+z+dy)*17-h*41.64;a=Math.min(a,u);d=Math.max(d,u);b=Math.min(b,v);e=Math.max(e,v);}return[a,b,d,e];};
const cover=(a,b)=>{const w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);return w<=0||h<=0?0:w*h/Math.max(1,Math.min((a[2]-a[0])*(a[3]-a[1]),(b[2]-b[0])*(b[3]-b[1])));};
const lap=(a,b,g)=>a[0]<b[2]+g&&b[0]<a[2]+g&&a[1]<b[3]+g&&b[1]<a[3]+g,far=(x,y,q)=>Math.hypot(Math.max(q[0]-x,0,x-q[2]),Math.max(q[1]-y,0,y-q[3]));
function keep(){const L=room.exploration,K=[...(C.extra||[])]/* 더 비울 자리 [x,y,반지름] */,add=(p,r)=>{if(p&&Number.isFinite(p.x+p.y))K.push([p.x,p.y,r]);};add(L.entry,2.6);add(L.entrance,2.6);for(const d of L.worldR74?.doors||[])add(d,2.6);for(const d of Array.isArray(L.doors)?L.doors:[])add(d,2.6);
 const X=L.samongR103||{};add(X.exit,2.2);add(X.save,1.5);add(X.core,3);for(const q of[...(X.chests||[]),...(X.landings||[])])add(q,1.7);for(const w of L.worldWardR81?.rallyTriggers||[])add(w,3);add(room.altar,3);add(L.bossSpawn||L.boss,3.6);
 for(const p of room.props||[]){const id=String(p.id||'');if(/^r1740|^r1620/.test(id)||!Number.isFinite(p.x+p.y))continue;if(p.r74Door||p.r81WardDoor||/door/.test(id))add(p,2.2);else if(p.npc||p.interactive||p.r115Clue||p.cornerChestR1282||p.chestR103||p.solid||/chest|clue|npc|shard|record|save|portal/.test(id))add(p,1.5);}return K;}
C.stuck=(lim=.3)=>{raster();const out=[];for(const r of rows()){const P=points(r.id);if(!P.length)continue;const n=P.filter(p=>shut(...p)).length/P.length;if(n>=lim)out.push([r.i,r.art,+r.x.toFixed(2),+r.y.toFixed(2),+n.toFixed(2),r.kind]);}return out;};
C.solve=(lim=.3,R=7,want=.08)=>{raster();const all=rows(),K=keep(),pt=new Map(all.map(r=>[r.id,points(r.id)])),res=[],fl=(x,y)=>floor(x,y)&&top(x,y)===0,box=new Map(all.map(r=>[r.id,pt.get(r.id).length?scr(pt.get(r.id)):null]));
 const veil=(P,dx,dy,cap)=>{let n=0;const m=cap*P.length;for(const p of P)if(shut(p[0]+dx,p[1],p[2]+dy)&&++n>m)return 1;return n/P.length;};
 const boxOk=B=>{for(const b of B)for(let x=b[0]+.02;;x=Math.min(b[2]-.02,x+.25)){for(let y=b[1]+.02;;y=Math.min(b[3]-.02,y+.25)){if(!fl(x,y))return false;if(y>=b[3]-.03)break;}if(x>=b[2]-.03)break;}return true;};
 const list=all.map(r=>({r,v:pt.get(r.id).length?veil(pt.get(r.id),0,0,1):0})).filter(q=>q.v>=lim).sort((a,b)=>b.v-a.v);
 for(const{r,v}of list){const P0=thin(pt.get(r.id)),base=r.foot,x1=Math.min(...base.map(f=>f[0])),y1=Math.min(...base.map(f=>f[1])),x2=Math.max(...base.map(f=>f[2])),y2=Math.max(...base.map(f=>f[3])),tall=Math.max(...P0.map(p=>p[1])),hang=r.up>8||!!r.wall||Math.min(...P0.map(p=>p[1]))>.55;
  const hadN=top(r.x,r.y+y1-.35)>0,hadW=top(r.x+x1-.35,r.y)>0;
  // 걸어서 닿는 가까운 칸
  const dist=new Map(),q=[];let s=null;for(let g=0;g<3&&!s;g++)for(let j=-g;j<=g&&!s;j++)for(let i=-g;i<=g;i++)if(fl(Math.floor(r.x)+i+.5,Math.floor(r.y)+j+.5)){s=[Math.floor(r.x)+i,Math.floor(r.y)+j];break;}if(!s){res.push({i:r.i,id:r.id,art:r.art,kind:r.kind,v:+v.toFixed(2),solid:r.solid,hang,none:'바닥 아님'});continue;}
  dist.set(s.join(),0);q.push(s);for(let i=0;i<q.length;i++){const[x,y]=q[i],d=dist.get(x+','+y);if(d>=R)continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+a)+','+(y+b);if(dist.has(k)||!fl(x+a+.5,y+b+.5)||!fl(x+a*.5+.5,y+b*.5+.5))continue;dist.set(k,d+1);q.push([x+a,y+b]);}}
  let best=null;const same0=Math.min(99,...all.filter(o=>o!==r&&o.art===r.art).map(o=>Math.hypot(o.x-r.x,o.y-r.y)));
  for(const turn of[0,1]){const foot=turn?base.map(swap):base,fx1=turn?y1:x1,fy1=turn?x1:y1,P=turn?P0.map(p=>[r.x+(p[2]-r.y),p[1],r.y+(p[0]-r.x)]):P0,flip=!!r.flip!==!!turn;if(turn&&(r.wall||r.up>8))continue;
   for(const[k,d]of dist){const[cx,cy]=k.split(',').map(Number),can=[];
    const wn=top(cx+.5,cy-.12)>0||!floor(cx+.5,cy-.5),ww=top(cx-.12,cy+.5)>0||!floor(cx-.5,cy+.5);
    // 뒷벽(위 = 북, 왼쪽 = 서)에 붙이기: 그림 방향이 그 벽과 맞을 때
    let ny=null,nx=null;if(wn)for(let t=0;t<=.3;t+=.03)if(top(cx+.5,cy+t)===0){ny=cy+t;break;}if(ww)for(let t=0;t<=.3;t+=.03)if(top(cx+t,cy+.5)===0){nx=cx+t;break;}
    if(ny!=null&&!flip)for(const t of[.25,.5,.75])can.push([cx+t,ny+.05-(hang?0:fy1),0]);if(nx!=null&&flip)for(const t of[.25,.5,.75])can.push([nx+.05-(hang?0:fx1),cy+t,0]);
    if(!hang&&!hadN&&!hadW)can.push([cx+.5,cy+.5,1.2]);
    for(const[x,y,pen]of can){const dx=x-r.x,dy=y-r.y,B=foot.map(f=>[x+f[0],y+f[1],x+f[2],y+f[3]]);if(!hang&&!boxOk(B))continue;
     if(K.some(k=>B.some(b=>far(k[0],k[1],b)<k[2])))continue;if(all.some(o=>o!==r&&!o.gone&&o.foot.some(f=>B.some(b=>lap(b,[o.x+f[0],o.y+f[1],o.x+f[2],o.y+f[3]],.12)))))continue;
     if(r.solid){let thin=false;for(const b of B)for(const[u,w]of[[b[0]-.55,(b[1]+b[3])/2],[b[2]+.55,(b[1]+b[3])/2],[(b[0]+b[2])/2,b[1]-.55],[(b[0]+b[2])/2,b[3]+.55]]){const near=[(u+(b[0]+b[2])/2)/2,(w+(b[1]+b[3])/2)/2];if(top(u,w)>0&&top(u<b[0]?b[0]-.2:u>b[2]?b[2]+.2:u,w<b[1]?b[1]-.2:w>b[3]?b[3]+.2:w)===0)thin=true;}if(thin)continue;}
     if(hang){const n=flip||r.wall==='w'?[-.3,0]:[0,-.3];let miss=0;for(const p of P)if(!(top(p[0]+dx+n[0],p[2]+dy+n[1])>p[1]))miss++;if(miss>P.length*.04)continue;}
     const vv=veil(P,dx,dy,want);if(vv>want)continue;const me=scr(P,dx,dy);let cv=0,near=99;for(const o of all){if(o===r||o.gone)continue;if(Math.abs(o.x-x)+Math.abs(o.y-y)<14&&box.get(o.id))cv=Math.max(cv,cover(me,box.get(o.id)));if(o.art===r.art)near=Math.min(near,Math.hypot(o.x-x,o.y-y));}
     if(cv>.18||near<Math.min(3.5,same0-.1))continue;const sc=-Math.hypot(dx,dy)*.5-cv*8-vv*10-pen-(turn?.6:0)+Math.min(near,6)*.15;if(!best||sc>best.sc)best={sc,x:+x.toFixed(2),y:+y.toFixed(2),flip:turn?(flip?1:0):null,vv:+vv.toFixed(2),cv:+cv.toFixed(2),d:+Math.hypot(dx,dy).toFixed(1),dx,dy,P,foot};}}}
  const o={i:r.i,id:r.id,art:r.art,kind:r.kind,x:+r.x.toFixed(2),y:+r.y.toFixed(2),v:+v.toFixed(2),solid:r.solid,hang,tall:+tall.toFixed(2)};
  if(best){o.to=[best.x,best.y,...(best.flip==null?[]:[best.flip])];o.vv=best.vv;o.d=best.d;r.x=best.x;r.y=best.y;r.foot=best.foot;box.set(r.id,scr(best.P,best.dx,best.dy));}else{o.none='자리 없음';if(v>=.6)r.gone=true;}
  res.push(o);}
 return res;};
})();
