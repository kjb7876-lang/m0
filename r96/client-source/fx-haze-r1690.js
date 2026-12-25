/* R1690 떼 싸움 흰 뭉침 줄이기.
 *  사몽·무한생존처럼 몹이 많을 때 타격 그림이 수십 장 겹쳐 하얀 안개가 되고 몹이 안 보였다.
 *  R1556 은 더하는 합성만, R1676 은 몸 하나 위만 본다. 여기서는 화면을 칸으로 나눠 보통 합성까지 흰빛의 합에 상한을 둔다.
 *  방금 난 타격부터 몫을 받으므로 새 타격은 진하고 지나간 것만 옅어진다.
 *  몹이 적은 싸움·위험 예고·바닥 그림·몸은 건드리지 않는다. 끄기: localStorage storyworld.r1690.haze = 'off'
 */
(()=>{'use strict';if(typeof window==='undefined'||window.__STORYWORLD_FX_HAZE_R1690__)return;
const REV='R1690-fx-haze-1',KEY='storyworld.r1690.haze';
const LOW=.12,TILE=32,NEAR=8,RISE=.35,FALL=.8;let CAP=.21;
const FEW=5,MANY=11,HORDE_FEW=2,HORDE_MANY=5;// 둘레의 몹이 FEW 이하면 끔, MANY 이상이면 다 켬. 떼로 싸우는 곳(무한생존·사몽)은 더 일찍
const N=8,SUB=4,READS=4,GUESS=.22,GW=160,GH=96,MAX=512,fin=Number.isFinite,isArr=Array.isArray,{floor,min,max,abs}=Math;
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={frames:0,softened:0,maps:0,peak:0,errors:0};let lastError=null,cv=null,reads=0,force=0,last=NaN;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const maps=new WeakMap(),grid=new Float32Array(GW*GH),left=new Float32Array(GW*GH),cellOf=new Int32Array(MAX*N*N),whiteAt=new Float32Array(MAX*N*N),hits=new Uint8Array(MAX*N*N),stamp=new Uint16Array(GW*GH),slot=new Int32Array(GW*GH);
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
function limit(cmds,o={}){if(!on||!isArr(cmds))return 0;
 try{const k=strength(+o.t);if(k<=0)return 0;const classify=typeof o.classify==='function'?o.classify:()=>null,ageOf=typeof o.ageOf==='function'?o.ageOf:()=>NaN,rows=[];reads=READS;grid.fill(0);stamp.fill(0);let at=0,peak=0;
  for(let i=0;i<cmds.length&&rows.length<MAX;i++){const c=cmds[i],w=c?.owner;if(c?.kind!=='image'||!w||w.groundAligned===true||!c.style)continue;
   const cat=classify(c);if(cat!=='hit'&&cat!=='other'&&cat!=='body')continue;const P=c.points,a=fin(c.style.globalAlpha)?c.style.globalAlpha:1;if(a<=.02||!corners(P))continue;
   const m=whiteOf(c),x0=P[0][0],y0=P[0][1],ux=(P[1][0]-x0)/N/TILE,uy=(P[1][1]-y0)/N/TILE,vx=(P[3][0]-x0)/N/TILE,vy=(P[3][1]-y0)/N/TILE,part=min(1,abs(ux*vy-uy*vx)),ox=x0/TILE,oy=y0/TILE,from=at,id=rows.length+1;
   for(let q=0;q<N*N;q++){const v=m?m[q]:GUESS;if(v<.01)continue;const u=(q&7)+.5,s=(q>>3)+.5,gx=floor(ox+ux*u+vx*s),gy=floor(oy+uy*u+vy*s);if(gx<0||gy<0||gx>=GW||gy>=GH)continue;
    const cell=gy*GW+gx;if(stamp[cell]!==id){stamp[cell]=id;slot[cell]=at;cellOf[at]=cell;whiteAt[at]=v;hits[at++]=1;}else{const z=slot[cell];whiteAt[z]+=v;hits[z]++;}}
   // 한 칸 안의 몫 = 덮은 넓이만큼, 다 덮었으면 평균
   for(let z=from;z<at;z++){const v=whiteAt[z]*=min(part,1/hits[z])*a;if((grid[cellOf[z]]+=v)>peak)peak=grid[cellOf[z]];}
   if(at>from){const g=+ageOf(c);rows.push({c,a,from,to:at,age:fin(g)&&g>=0?g:1e6-i});}}
  stats.frames++;stats.peak=peak;if(peak<=CAP)return 0;
  rows.sort((p,q)=>p.age-q.age);left.fill(-1);let n=0;
  for(const r of rows){let got=0,all=0;for(let i=r.from;i<r.to;i++){const v=whiteAt[i],z=cellOf[i],b=left[z]<0?max(CAP,v):left[z];/* 한 자리의 첫 장은 언제나 그대로, 그 위로 겹치는 것만 깎는다 */all+=v;if(b>0){const g=min(v,b);got+=g;left[z]=b-g;}}
   const f=1-(1-max(LOW,all>0?got/all:1))*k;if(f<.995){r.c.style={...r.c.style,globalAlpha:r.a*f};n++;}}
  stats.softened+=n;return n;}catch(e){fail(e);return 0;}}
window.__STORYWORLD_FX_HAZE_R1690__=Object.freeze({revision:REV,limit,set:v=>{if(v&&typeof v==='object'){if(v.cap>0)CAP=+v.cap;on=v.on!==false;}else on=!!v;return on;},inspect:()=>({revision:REV,on,cap:CAP,force,stats:{...stats},lastError,GPU:false})});
})();
