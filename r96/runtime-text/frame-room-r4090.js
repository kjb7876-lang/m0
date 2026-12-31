// R4090 — 벽 가까이에 서면 카메라가 방 안쪽을 더 담는다(사용자 2026-12-31 "처음 1~2시간 + 주요 보스전, 전투 시야 기준 … 거의 aaa급으로").
//  왜: 카메라가 늘 영웅을 한가운데 두어, 벽 곁에서는 화면의 반 넘게가 벽 밖 어둠이었다(1부 평균 37%, 하데스 공식 화면 6%).
//  무엇: 서 있는 자리 둘레의 화면 칸에서 바닥이 어느 쪽에 몰려 있는지 재어, 그쪽으로 카메라 중심을 옮긴다(가로 18%·아래 15%·위 9% 안).
//  위로 덜 가는 까닭: 적은 영웅보다 키가 커서, 영웅이 위로 가면 머리와 이름이 위 띠에 닿는다. 보스전에서는 위로 안 가고 옆으로는 절반만 간다.
//  값은 서 있는 자리만으로 정해진다 → 서 있으면 카메라도 가만히 있고, 적이 움직여도 흔들리지 않는다(R83 의 약속 그대로).
//  시야 거리(zoom)·맵·판정·이동·저장은 건드리지 않는다. 보스 등장·처치 장면, 사몽, 무한생존, 무한의 탑, 함께하기에서는 쉰다.
//  끄기: localStorage storyworld.r4090.frame = 'off'
(()=>{'use strict';
if(window.__STORYWORLD_FRAME_ROOM_R4090__||typeof cameraTick!=='function')return;
const REV='R4090-frame-room-1',KEY='storyworld.r4090.frame',MAXU=.18,MAXV=.15,MAXUP=.09,GAIN=16,DEAD=.0173,STEP=6.5,BLUR=1,NEARU=36,NEARV=36,EVEN=.96,NX=24,NY=12,TOP=.08,LOW=.84,MID=.52;
const stats={ticks:0,shifted:0,nodes:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const fin=Number.isFinite,soft=(v,m)=>m*Math.tanh(v/m),floors=new WeakMap();
function floor(L){let q=floors.get(L);if(q)return q;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y]of L.floorCells){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
 const w=x1-x0+1,h=y1-y0+1,f=new Uint8Array(w*h);for(const[x,y]of L.floorCells)f[(y-y0)*w+x-x0]=1;q={x0,y0,w,h,f,maps:new Map()};floors.set(L,q);return q;}
// 화면 칸마다 바닥인지 보고, 바닥이 몰린 쪽(화면 비율)을 돌려준다. 사방이 바닥이거나 아예 없으면 0
function lean(q,cx,cy,U,V){let a=0,b=0;for(let j=0;j<NY;j++){const t=(LOW-TOP)*((j+.5)/NY-.5),v=(t+(TOP+LOW)/2-MID)*V;for(let i=0;i<NX;i++){const s=(i+.5)/NX-.5,u=s*U,x=Math.floor(cx+(u+v)/2)-q.x0,y=Math.floor(cy+(v-u)/2)-q.y0;if(x>=0&&y>=0&&x<q.w&&y<q.h&&q.f[y*q.w+x]){a+=s;b+=t;}}}stats.nodes++;return[a/(NX*NY),b/(NX*NY)];}
// 벽이 화면 끝에만 걸린 자리는 0: 거기서는 카메라가 예전처럼 영웅을 그대로 따라간다(R82 의 약속: 걷는 동안 영웅을 앞지르지 않는다)
const edge=v=>Math.abs(v)<=DEAD?0:v-DEAD*DEAD/v;
// 벽이 가까운지는 화면 크기가 아니라 영웅 둘레 36×36칸에서 본다: 멀리 물러난 시야라고 먼 벽에 끌려가지 않는다
// 6.5칸 그물에서 한 번씩만 재고(이웃과 섞어 매끈하게) 사이는 이어 붙인다
function hard(q,m,i,j,U,V){const k=i*4096+j;let n=m.hard.get(k);if(n)return n;let a=0,b=0,s=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const g=(x?BLUR:1)*(y?BLUR:1),r=(i+x)*4096+j+y;let p=m.raw.get(r);if(!p)m.raw.set(r,p=lean(q,(i+x)*STEP,(j+y)*STEP,Math.min(U,NEARU),Math.min(V,NEARV)));a+=p[0]*g;b+=p[1]*g;s+=g;}
 n=[soft(edge(a/s)*GAIN,MAXU),soft(edge(b/s)*GAIN,b>0?MAXUP:MAXV)];m.hard.set(k,n);return n;}
// 이웃 그물눈과의 차이를 한 걸음 폭 안으로 깎는다(0 인 자리는 0 그대로): 걷는 동안 카메라가 뒤로 밀리지 않는다
function node(q,m,i,j,U,V){const k=i*4096+j;let n=m.soft.get(k);if(n)return n;n=[0,0];for(let c=0;c<2;c++){const L=EVEN*STEP/(c?V:U);let a=9,b=9;const h0=hard(q,m,i,j,U,V)[c];for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const h=hard(q,m,i+x,j+y,U,V)[c],d=L*(Math.abs(x)+Math.abs(y));a=Math.min(a,h<0?d/2:h+d);b=Math.min(b,h>0?d/2:d-h);}n[c]=h0>0?a:h0<0?-b:0;}m.soft.set(k,n);return n;}
function offset(L,x,y,U,V){if(!L?.floorCells?.length||!fin(x+y+U+V)||!(U>0&&V>0))return{x:0,y:0};const q=floor(L),A=Math.round(U),B=Math.round(V),k=A*4096+B;let m=q.maps.get(k);if(!m){if(q.maps.size>7)q.maps.clear();q.maps.set(k,m={raw:new Map(),hard:new Map(),soft:new Map()});}
 const i=Math.floor(x/STEP),j=Math.floor(y/STEP),f=x/STEP-i,g=y/STEP-j,a=node(q,m,i,j,A,B),b=node(q,m,i+1,j,A,B),c=node(q,m,i,j+1,A,B),d=node(q,m,i+1,j+1,A,B),mix=n=>(a[n]*(1-f)+b[n]*f)*(1-g)+(c[n]*(1-f)+d[n]*f)*g,u=mix(0)*U,v=mix(1)*V;return{x:(u+v)/2,y:(v-u)/2};}
const solo=()=>{const m=window.__STORYWORLD_COOP_SIM_R62__?.mode;return !m||m()==='off';};
const eligible=()=>on&&layer==='STORY'&&!modal&&!loading&&!!room&&!!player&&!room.survivalR600&&!room.towerR1431&&!room.tower2dR1431&&!room.towerR193&&!!room.exploration?.floorCells?.length&&fin(player.x+player.y)&&zoom>0&&solo();
// 등장·처치처럼 카메라가 따로 연출되는 동안은 자리를 내준다
const SCENE=/^(intro|dead)$/;function bossMode(){const s=window.__STORYWORLD_BOSS_SCENES_R2951__?.kit?.S;if(s)return s.mode||'';const f=window.__STORYWORLD_FIRST_BOSS_R2460__;return f?.owns?.()?f.inspect().mode||'':'';}
let k=1,boss=0,shown=0,was=null;const inner=cameraTick;
const mine=function(dt,...a){stats.ticks++;let o=null;
 try{if(eligible()){const s=Math.max(0,Math.min(.1,Number(dt)||0)),m=bossMode(),t=SCENE.test(m)?0:1,b=m&&m!=='sleep'?1:0,g=1-Math.exp(-5*s);if(was!==room){was=room;k=t;boss=b;}k+=(t-k)*g;if(Math.abs(k-t)<.002)k=t;boss+=(b-boss)*g;if(Math.abs(boss-b)<.002)boss=b;
  if(k>0){const U=W/(TILE*zoom),V=H/(TILE*.5*zoom),p=offset(room.exploration,player.x,player.y,U,V),z=k*(shown>zoom?zoom/shown:1);if(p.x||p.y){const h=1-.5*boss,u=(p.x-p.y)*h,w=p.x+p.y,v=w*(w>0?1-boss:h);o={x:(u+v)/2*z,y:(v-u)/2*z};}}}}catch(e){fail(e);o=null;}
 if(!o)return inner.call(this,dt,...a);const p=player,x=p.x,y=p.y;p.x=x+o.x;p.y=y+o.y;stats.shifted++;last=o;try{return inner.call(this,dt,...a);}finally{p.x=x;p.y=y;}};
let last=null;for(const n of Object.keys(inner))try{mine[n]=inner[n];}catch(_){}cameraTick=mine;
// 대결·연출이 바깥에서 더 확대해 그리면 그만큼 옮기는 칸을 줄여, 화면에서 비켜 서는 폭을 같게 둔다
if(typeof addEventListener==='function')addEventListener('load',()=>{try{const b=cameraTick,w=function(...a){const r=b.apply(this,a);shown=zoom;return r;};for(const n of Object.keys(b))try{w[n]=b[n];}catch(_){}cameraTick=w;}catch(e){fail(e);}},{once:true});
function set(v){on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;}
window.__STORYWORLD_FRAME_ROOM_R4090__=Object.freeze({revision:REV,storageKey:KEY,set,pure:Object.freeze({offset,MAXU,MAXV}),inspect:()=>({revision:REV,on,k,boss,shown,last:last&&{...last},stats:{...stats},lastError})});
})();
