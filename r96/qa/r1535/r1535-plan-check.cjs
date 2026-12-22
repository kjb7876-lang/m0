// R1535 CPU 검사: 피로 물든 병원 방 가구 계획(R521)을 빈 구획은 한 번만 물어 빨리 세우되, 놓는 자리·버리는 까닭은 점마다 물을 때와 완전히 같다.
//  실측(헤드리스): 지역 첫 장면에 막힘 검사 49만 번, 0.84~1.3초를 썼다. 실제 화면 검증 아님.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),F='hospital-rooms-r521.js';
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,c||x===undefined?'':JSON.stringify(x).slice(0,300));};
const src=fs.readFileSync(path.join(R,'client-source',F),'utf8'),FX=JSON.parse(fs.readFileSync(path.join(R,'qa','r521','hospital-layout.json'),'utf8'));
const floor=new Set();for(const r of FX.floorRects)for(let x=r.x;x<r.x+r.width;x++)for(let y=r.y;y<r.y+r.depth;y++)floor.add(x*4096+y);
// 본편 판정과 같은 식: 원과 바닥 밖 칸·벽 상자의 진짜 거리
const circle=(extra=[])=>{const walls=[...FX.walls.map(w=>w.ab),...extra],bk=new Map();walls.forEach(w=>{for(let i=Math.floor((w[0]-1)/4);i<=Math.floor((w[2]+1)/4);i++)for(let j=Math.floor((w[1]-1)/4);j<=Math.floor((w[3]+1)/4);j++){const k=i*4096+j;(bk.get(k)||bk.set(k,[]).get(k)).push(w);}});
 return(x,y,q)=>{const f=q+1e-8;for(let a=Math.floor(x-q);a<=Math.floor(x+q);a++)for(let c=Math.floor(y-q);c<=Math.floor(y+q);c++)if(!floor.has(a*4096+c)&&Math.hypot(Math.max(a-x,0,x-a-1),Math.max(c-y,0,y-c-1))<f)return true;
  for(const w of bk.get(Math.floor(x/4)*4096+Math.floor(y/4))||[]){const dx=Math.max(w[0]-x,x-w[2]),dy=Math.max(w[1]-y,y-w[3]);if(dx<=0&&dy<=0||Math.hypot(Math.max(dx,0),Math.max(dy,0))<q)return true;}return false;};};
function run(hit,exact){let calls=0;const L={id:'ep1a08',hospitalDoorsB3:FX.doors,starts:FX.starts,entry:FX.entry,gate:FX.gate,nodes:FX.nodes,floorRects:FX.floorRects},room={id:'ep1a08',props:[],enemies:[],exploration:L,objective:FX.objective};
 const sb={console,localStorage:{getItem:()=>null,setItem(){}},room,zone:'ep1a08',regionById:{ep1a08:{paths:[]}},readyImage:()=>null,ensureImages:()=>Promise.resolve(),draw(){},
  blocked:(x,y,q=0)=>{calls++;/* exact: 넓게 묻는 물음에는 늘 '막힘' → 점마다 묻는 옛 길 */if(exact&&q>.2)return true;return hit(x,y,q);}};sb.window=sb;vm.createContext(sb);vm.runInContext(src,sb);const A=sb.__STORYWORLD_HOSPITAL_ROOMS_R521__,rows=A.plan(room);return{calls,rows:JSON.stringify(rows),n:rows.length,drop:JSON.stringify(A.inspect().dropLog)};}
{const h=circle(),slow=run(h,true),fast=run(h,false);ok(fast.n>=85,'실측 지도에서 가구를 놓음',fast.n);ok(fast.rows===slow.rows&&fast.drop===slow.drop,'실측 지도: 자리·까닭이 점마다 물을 때와 같음');
 ok(fast.calls<130000,'막힘 검사 수가 1/3 아래(점마다 '+slow.calls+')',fast.calls);}
// 벽 상자를 멋대로 세워도(구획 모서리에 걸치는 얇은 벽 포함) 답이 같다
let seed=1535;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;let dropped=0;
for(let k=0;k<6;k++){const extra=[];for(let i=0;i<160;i++){const x=8+rnd()*80,y=4+rnd()*100,w=k%2?.02+rnd()*.1:rnd()*1.5,d=k%2?rnd()*2:rnd()*1.5;extra.push([x,y,x+w,y+d]);}
 const h=circle(extra),slow=run(h,true),fast=run(h,false);dropped+=JSON.parse(slow.drop).length;ok(fast.rows===slow.rows&&fast.drop===slow.drop,'무작위 벽 '+(k+1)+': 같은 결과',{a:fast.n,b:slow.n});}
ok(dropped>20,'무작위 벽이 실제로 가구를 버리게 함(검사가 헛돌지 않음)',dropped);
{const r=run(()=>{throw Error('x');},false);ok(r.n===0,'막힘 검사가 실패하면 전처럼 아무것도 놓지 않음',r.n);}
ok(fs.readFileSync(path.join(R,'runtime-text',F),'utf8')===src,'실행본이 원본과 같음');
console.log(`r1535 plan: ${n-bad}/${n}`);process.exit(bad?1:0);
