// R1556 흰 덩어리 막기 — 사용자 2026-12-22 "특히이미지관련버그없게끔 시각적버그위주로 전수조사및 개선".
//  전투 전수 촬영(본편 36지역·사몽 27구역)에서 여러 적이 한꺼번에 맞을 때 베기·타격 시트 십여 장이 같은 자리에 빛처럼 더해져(lighter·screen)
//  그림 결이 다 사라진 새하얀 덩어리가 몹과 바닥을 지웠다. R1369 는 이펙트 한 장마다 상한을 두지만 겹친 합은 보지 않는다.
//  → R1369 가 한 장씩 다듬은 뒤, 화면을 TILE 칸으로 나눠 '더해지는 흰빛'(칸 그림의 min(R,G,B)×알파)의 합을 재고, CAP 을 넘는 자리에 든 이펙트만 그 비율로 옅게 한다.
//  · 한 장짜리·색이 있는 빛(파랑·빨강)·보통 합성·몸·바닥·글자는 그대로. 자리·크기·칸·판정·피해도 그대로(알파만 낮추고 올리지 않는다).
//  · 그림 밝기는 칸마다 한 번 32×32 로 줄여 8×8 칸으로 재서 기억한다(한 프레임에 새로 재는 것은 BUDGET 개까지, 아직 못 잰 칸은 GUESS).
//  끄기: localStorage['storyworld.r1556.whiteout']='off'. 점검: window.__STORYWORLD_FX_WHITEOUT_R1556__.inspect()
(()=>{'use strict';if(window.__STORYWORLD_FX_WHITEOUT_R1556__)return;
const KEY='storyworld.r1556.whiteout',CAP=.55,TILE=16,N=8,SUB=4,BUDGET=6,GUESS=.25,fin=Number.isFinite;
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={frames:0,limited:0,maps:0,peakBefore:0,peakAfter:0,errors:0};let lastError=null;
const ADD=new Set(['lighter','screen','plus-lighter']),KINDS=new Set(['effect','scene','hazard','contact']),maps=new WeakMap();let cv=null,budget=0;
/* 칸의 열쇠: 자리가 모두 0~8191 사이 정수면 네 수를 13자리씩 이어 붙인 수 하나, 아니면 글자 */
const slot=v=>v>=0&&v<8192&&Number.isInteger(v),cellKey=r=>r.length===4&&slot(r[0])&&slot(r[1])&&slot(r[2])&&slot(r[3])?((r[3]*8192+r[2])*8192+r[1])*8192+r[0]:r.join(',');
const AHEAD=()=>window.__STORYWORLD_DECODE_AHEAD_R1714__,canRead=im=>{const A=AHEAD();return !A?.ready||A.ready(im);},readTo=(g,...a)=>{const A=AHEAD();if(A?.read)A.read(g,...a);else g.drawImage(...a);};/* R1718: 아직 안 풀린 그림은 뒤에서 풀릴 때까지 '아직 모름'으로 지나간다 */
function whiteOf(c){const im=c.image,r=c.sourceRect;if(!im||typeof im!=='object'||!Array.isArray(r)||c.mutable)return null;
 let m=maps.get(im);if(!m)maps.set(im,m=new Map());const k=cellKey(r),had=m.get(k);if(had!==undefined)return had;if(budget<=0||!canRead(im))return null;budget--;let out=null;
 /* 칸 평균은 가늘고 센 심지를 놓치므로 칸 안 4×4 점의 제곱평균으로 잰다 */
 try{const R=N*SUB;if(!cv){cv=document.createElement('canvas');cv.width=cv.height=R;}const g=cv.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,R,R);readTo(g,im,r[0],r[1],r[2],r[3],0,0,R,R);
  const d=g.getImageData(0,0,R,R).data;out=new Float32Array(N*N);for(let y=0;y<R;y++)for(let x=0;x<R;x++){const i=(y*R+x)*4,w=Math.min(d[i],d[i+1],d[i+2])*d[i+3]/65025;out[(y/SUB|0)*N+(x/SUB|0)]+=w*w;}
  for(let i=0;i<N*N;i++)out[i]=Math.sqrt(out[i]/(SUB*SUB));stats.maps++;}catch(e){out=null;stats.errors++;lastError=String(e?.message||e).slice(0,160);}
 if(m.size>400)m.clear();m.set(k,out);return out;}
/* 다시 쓰는 자리(R1715): 화면 칸(16px)마다 이 장면의 번호를 매기고, 이펙트마다 덮는 칸 번호·평균 흰빛을 from~to 에 이어 적는다. light 는 칸마다 더해진 흰빛의 합.
   번호표(grid)는 화면 둘레 256×256 칸을 덮고 지우지 않는다: 적힌 번호가 이번 장면의 것이고(count 보다 작고) 그 번호의 칸(cellOf)이 자신일 때만 맞는 번호다. 그 밖의 먼 칸은 far 에 적는다 */
const SPAN=256,EDGE=64,grid=new Int32Array(SPAN*SPAN),far=new Map();let cellOf=new Int32Array(1024),count=0;
function addTile(cell){if(count===cellOf.length){const v=new Int32Array(count*2);v.set(cellOf);cellOf=v;}cellOf[count]=cell;return count++;}
function tileAt(tx,ty){const gx=tx+EDGE,gy=ty+EDGE;
 if(gx>=0&&gx<SPAN&&gy>=0&&gy<SPAN){const cell=gy*SPAN+gx,id=grid[cell];return id<count&&cellOf[id]===cell?id:grid[cell]=addTile(cell);}
 const k=tx*4096+ty;let id=far.get(k);if(id===undefined)far.set(k,id=addTile(-1));return id;}
let room=0,used=0,tileOf,white,hits,place,light;
function reserve(n){if(n<=room)return;const grow=(T,a)=>{const v=new T(n*2);if(a)v.set(a);return v;};tileOf=grow(Int32Array,tileOf);white=grow(Float64Array,white);hits=grow(Int32Array,hits);place=grow(Int32Array,place);light=grow(Float64Array,light);room=n*2;}
const corner=p=>Array.isArray(p)&&p.every(fin);
/* 이펙트 한 장이 덮는 칸마다 더하는 흰빛(알파 1 일 때)을 적는다. 덮는 칸이 없으면 false */
function cover(c){const P=c.points;if(!Array.isArray(P)||P.length!==4||!corner(P[0])||!corner(P[1])||!corner(P[2])||!corner(P[3]))return false;
 const map=whiteOf(c),from=used,x0=P[0][0],y0=P[0][1],ux=P[1][0]-x0,uy=P[1][1]-y0,vx=P[3][0]-x0,vy=P[3][1]-y0;reserve(used+N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const w=map?map[j*N+i]:GUESS;if(w<.02)continue;const u=(i+.5)/N,v=(j+.5)/N,id=tileAt(Math.floor((x0+ux*u+vx*v)/TILE),Math.floor((y0+uy*u+vy*v)/TILE));
  let at=place[id];if(!(at>=from&&at<used&&tileOf[at]===id)){at=place[id]=used++;tileOf[at]=id;white[at]=0;hits[at]=0;}
  white[at]+=w;hits[at]++;}
 for(let n=from;n<used;n++)white[n]/=hits[n];return used>from;}
/* 칸마다 더해진 흰빛을 다시 더하고 가장 밝은 값을 돌려준다 */
function sumUp(rows){light.fill(0,0,count);for(const r of rows)for(let n=r.from;n<r.to;n++)light[tileOf[n]]+=white[n]*r.a;let m=0;for(let n=0;n<count;n++)if(light[n]>m)m=light[n];return m;}
function limit(cmds){if(!on||!Array.isArray(cmds))return 0;budget=BUDGET;const rows=[];if(far.size)far.clear();count=used=0;
 for(const c of cmds){if(!c||c.kind!=='image'||!ADD.has(c.style?.globalCompositeOperation)||!KINDS.has(c.owner?.kind))continue;const a=fin(c.style.globalAlpha)?c.style.globalAlpha:1;if(a<=.02)continue;const from=used;if(cover(c))rows.push({c,a,a0:a,from,to:used});}
 if(rows.length<2)return 0;stats.frames++;const before=sumUp(rows);let now=before,n=0;if(before<=CAP)return 0;
 for(let pass=0;pass<3&&now>CAP;pass++){for(const r of rows){let s=0,w=0;for(let i=r.from;i<r.to;i++){const q=white[i]*r.a;s+=q*Math.min(1,CAP/light[tileOf[i]]);w+=q;}if(w>0)r.a*=s/w;}now=sumUp(rows);}
 for(const r of rows)if(r.a<r.a0*.995){r.c.style={...r.c.style,globalAlpha:r.a};n++;}
 stats.limited+=n;stats.peakBefore=before;stats.peakAfter=now;return n;}
window.__STORYWORLD_FX_WHITEOUT_R1556__=Object.freeze({revision:'R1556-fx-whiteout-1',CAP,limit,set:v=>{on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;},inspect:()=>({on,stats:{...stats},lastError})});
})();
