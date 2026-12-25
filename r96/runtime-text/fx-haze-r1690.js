/* R1690 떼 싸움 흰 뭉침 줄이기.
 *  사몽·무한생존처럼 몹이 많을 때 타격 그림이 수십 장 겹쳐 하얀 안개가 되고 몹이 안 보였다.
 *  R1556 은 더하는 합성만, R1676 은 몸 하나 위만 본다. 여기서는 화면을 칸으로 나눠 보통 합성까지 흰빛의 합에 상한을 둔다.
 *  갓 난 타격(.1초 안)은 몫이 세 배라 번쩍임이 살고, .25초에 걸쳐 지나간 것의 몫으로 줄어든다. 새것부터 몫을 받는다.
 *  한 타격에서 나온 여러 장(십자가의 두 막대, 타격의 금빛·흰빛)은 한 묶음으로 세어 같은 비율로 옅게 한다.
 *  몹이 적은 싸움·위험 예고·바닥 그림·몸은 건드리지 않는다. 끄기: localStorage storyworld.r1690.haze = 'off'
 */
(()=>{'use strict';if(typeof window==='undefined'||window.__STORYWORLD_FX_HAZE_R1690__)return;
const REV='R1690-fx-haze-3',KEY='storyworld.r1690.haze';
const LOW=.11,TILE=32,NEAR=8,RISE=.35,FALL=.8;let CAP=.21,FRESH=.58;const NEW=.1,OLD=.25,SHAPE=/^r(348|945|1034)-hwando/,SHAPE_LOW=.4;// 먹 획·십자가는 모양이 읽혀야 하므로 더 진하게 남긴다
const FEW=5,MANY=11,HORDE_FEW=2,HORDE_MANY=5;// 둘레의 몹이 FEW 이하면 끔, MANY 이상이면 다 켬. 떼로 싸우는 곳(무한생존·사몽)은 더 일찍
const N=8,SUB=4,READS=4,GUESS=.22,GW=160,GH=96,MAX=512,fin=Number.isFinite,isArr=Array.isArray,{floor,min,max,abs}=Math;
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={frames:0,softened:0,maps:0,peak:0,errors:0};let lastError=null,cv=null,reads=0,force=0,last=NaN;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const maps=new WeakMap(),grid=new Float32Array(GW*GH),used=new Float32Array(GW*GH),cellOf=new Int32Array(MAX*N*N),whiteAt=new Float32Array(MAX*N*N),hits=new Uint8Array(MAX*N*N),stamp=new Uint16Array(GW*GH),slot=new Int32Array(GW*GH);
const ahead=()=>window.__STORYWORLD_DECODE_AHEAD_R1714__;
// 그림 한 칸의 흰 정도(8×8). 한 번만 읽고, 한 프레임에 읽는 수도 묶는다
function whiteOf(c){const im=c.image,r=c.sourceRect;if(!im||typeof im!=='object'||!isArr(r)||c.mutable)return null;
 let m=maps.get(im);if(!m)maps.set(im,m=new Map());const k=r.join(','),had=m.get(k);if(had!==undefined)return had;
 const D=ahead();if(reads<=0||D?.ready&&!D.ready(im))return null;reads--;let out=null;
 try{const S=N*SUB;if(!cv){cv=document.createElement('canvas');cv.width=cv.height=S;}const g=cv.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,S,S);
  if(D?.read)D.read(g,im,r[0],r[1],r[2],r[3],0,0,S,S);else g.drawImage(im,r[0],r[1],r[2],r[3],0,0,S,S);
  const d=g.getImageData(0,0,S,S).data;out=new Float32Array(N*N);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=(y*S+x)*4;out[(y/SUB|0)*N+(x/SUB|0)]+=min(d[i],d[i+1],d[i+2])*d[i+3]/65025/(SUB*SUB);}stats.maps++;}
 catch(e){out=null;fail(e);}
 if(m.size>400)m.clear();m.set(k,out);return out;}
// 지금 영웅 둘레의 몹 수로 세기를 정하고, 갑자기 바뀌지 않게 따라간다
function strength(t){const P=typeof player==='object'?player:null,E=typeof room==='object'?room?.enemies:null;let n=0,horde=false;try{horde=!!room?.samongR103||window.__STORYWORLD_SURVIVAL_R600__?.here?.()===true;}catch(_){}const few=horde?HORDE_FEW:FEW,many=horde?HORDE_MANY:MANY;
 if(P&&isArr(E))for(const e of E)if(e?.hp>0&&e.visible!==false&&abs(e.x-P.x)<NEAR&&abs(e.y-P.y)<NEAR&&++n>=many)break;
 const want=max(0,min(1,(n-few)/(many-few))),dt=fin(t)&&fin(last)?max(0,min(.1,t-last)):0;if(fin(t))last=t;
 force=want>force?min(want,force+dt/RISE):max(want,force-dt/FALL);return force;}
const corners=p=>isArr(p)&&p.length===4&&p.every(q=>isArr(q)&&fin(q[0])&&fin(q[1]));
// 처음 보인 때부터 세는 나이. 타격 그림의 대부분은 끝없이 사는 묶음 효과(r101-air 등)가 몰아 그려 표에 적힌 나이가 타격의 나이가 아니다
const firstSeen=new Map(),tracks=new Map(),imgId=new WeakMap();let serial=0,swept=0;const GONE=.3,REACH=96;
function sweep(t){if(abs(t-swept)<=1)return;swept=t;for(const [q,r] of firstSeen)if(!(abs(t-r.seen)<GONE))firstSeen.delete(q);for(const [q,L] of tracks){const live=L.filter(r=>abs(t-r.seen)<GONE);if(live.length)tracks.set(q,live);else tracks.delete(q);}}
function since(k,t){if(!fin(t))return OLD;let r=firstSeen.get(k);if(!r||t<r.t0||t-r.seen>GONE)firstSeen.set(k,r={t0:t,seen:t});r.seen=t;return t-r.t0;}
const midX=c=>(c.points[0][0]+c.points[2][0])/2,midY=c=>(c.points[0][1]+c.points[2][1])/2;
// 나이도 이름도 모르는 그림: 같은 그림이 이 자리에 처음 보인 때부터
function seenAge(c,t){const im=c.image;if(!im||typeof im!=='object')return OLD;let id=imgId.get(im);if(!id)imgId.set(im,id=++serial);return since(id+':'+floor(midX(c)/128)+':'+floor(midY(c)/128),t);}
// 묶음이 장면에 바로 그려 이름이 없는 획: 가까운 자리에서 이어지는 것을 한 획으로 본다(십자가의 두 막대도 한 획)
function trackOf(type,c,t){let L=tracks.get(type);if(!L)tracks.set(type,L=[]);const x=midX(c),y=midY(c);let hit=null,d=REACH;for(const r of L){const q=max(abs(r.x-x),abs(r.y-y));if(q<d&&t>=r.t0&&t-r.seen<=GONE){d=q;hit=r;}}
 if(!hit)L.push(hit={t0:t,seen:t,x,y});if(hit.seen!==t){hit.seen=t;hit.x=x;hit.y=y;}return hit;}
const capAt=age=>{if(age<=NEW)return max(CAP,FRESH);if(age>=OLD)return CAP;const v=(age-NEW)/(OLD-NEW),q=v*v*(3-2*v);return max(CAP,FRESH)+(CAP-max(CAP,FRESH))*q;};
function limit(cmds,o={}){if(!on||!isArr(cmds))return 0;
 try{const t=+o.t,k=strength(t);if(k<=0)return 0;const classify=typeof o.classify==='function'?o.classify:()=>null,ageOf=typeof o.ageOf==='function'?o.ageOf:()=>NaN,rows=[],groups=new Map();reads=READS;grid.fill(0);stamp.fill(0);if(fin(t))sweep(t);let at=0,peak=0,pieces=0;
  for(let i=0;i<cmds.length&&pieces<MAX;i++){const c=cmds[i],w=c?.owner;if(c?.kind!=='image'||!w||w.groundAligned===true||!c.style)continue;
   const cat=classify(c);if(cat!=='hit'&&cat!=='other'&&cat!=='body')continue;const P=c.points,a=fin(c.style.globalAlpha)?c.style.globalAlpha:1;if(a<=.02||!corners(P))continue;
   const m=whiteOf(c),x0=P[0][0],y0=P[0][1],ux=(P[1][0]-x0)/N/TILE,uy=(P[1][1]-y0)/N/TILE,vx=(P[3][0]-x0)/N/TILE,vy=(P[3][1]-y0)/N/TILE,part=min(1,abs(ux*vy-uy*vx)),ox=x0/TILE,oy=y0/TILE,from=at,id=++pieces;
   for(let q=0;q<N*N;q++){const v=m?m[q]:GUESS;if(v<.01)continue;const u=(q&7)+.5,s=(q>>3)+.5,gx=floor(ox+ux*u+vx*s),gy=floor(oy+uy*u+vy*s);if(gx<0||gy<0||gx>=GW||gy>=GH)continue;
    const cell=gy*GW+gx;if(stamp[cell]!==id){stamp[cell]=id;slot[cell]=at;cellOf[at]=cell;whiteAt[at]=v;hits[at++]=1;}else{const z=slot[cell];whiteAt[z]+=v;hits[z]++;}}
   // 한 칸 안의 몫 = 덮은 넓이만큼, 다 덮었으면 평균
   for(let z=from;z<at;z++){const v=whiteAt[z]*=min(part,1/hits[z])*a;if((grid[cellOf[z]]+=v)>peak)peak=grid[cellOf[z]];}
   // 한 타격의 여러 장을 한 묶음으로: 묶음 효과는 타격 이름(owner.id)이나 자리로 가르고, 보통 효과는 효과 하나, 표가 없으면 타격 이름
   const tag=c.r1369fx&&typeof c.r1369fx==='object'?c.r1369fx:null,named=w.kind==='effect'&&w.id!=null?'e:'+w.id:null,box=tag?.box===true,key=box?named||(fin(t)?trackOf(tag.type,c,t):tag):tag||named;let r=key?groups.get(key):null;
   if(!r){const g=box?NaN:+ageOf(c);r={cmds:[],segs:[],age:fin(g)&&g>=0?g:box&&named?since(named,t):box&&key!==tag?t-key.t0:seenAge(c,t),low:SHAPE.test(String(tag?.type||''))?SHAPE_LOW:LOW,i};rows.push(r);if(key)groups.set(key,r);}
   r.cmds.push(c,a);if(at>from)r.segs.push(from,at);}
  stats.frames++;stats.peak=peak;if(peak<=CAP)return 0;
  rows.sort((p,q)=>p.age-q.age||p.i-q.i);used.fill(0);let n=0;
  for(const r of rows){const cap=capAt(r.age);let got=0,all=0;for(let s=0;s<r.segs.length;s+=2)for(let i=r.segs[s];i<r.segs[s+1];i++){const v=whiteAt[i],z=cellOf[i],b=used[z];all+=v;/* 한 자리의 첫 장은 언제나 그대로, 그 위로 겹치는 것만 깎는다 */const g=b===0?v:min(v,max(0,cap-b));got+=g;used[z]=b+g;}
   const f=1-(1-max(r.low,all>0?got/all:1))*k;if(f<.995)for(let i=0;i<r.cmds.length;i+=2){const c=r.cmds[i];c.style={...c.style,globalAlpha:r.cmds[i+1]*f};n++;}}
  stats.softened+=n;return n;}catch(e){fail(e);return 0;}}
window.__STORYWORLD_FX_HAZE_R1690__=Object.freeze({revision:REV,limit,set:v=>{if(v&&typeof v==='object'){if(v.cap>0)CAP=+v.cap;if(v.fresh>0)FRESH=+v.fresh;on=v.on!==false;}else on=!!v;return on;},inspect:()=>({revision:REV,on,cap:CAP,fresh:FRESH,force,stats:{...stats},lastError,GPU:false})});
})();
