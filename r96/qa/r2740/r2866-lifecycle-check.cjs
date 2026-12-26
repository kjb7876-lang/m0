'use strict';
// R2866 — 3D 배우의 한살이: 다시 나온 몸이 굳지 않고, 미리 짓는 몸이 장면에 비치지 않고, 바꿔 탄 영웅의 도형이 GPU 에 쌓이지 않는다.
//  PR #1835 자동 리뷰가 짚은 셋. 첫째는 헤드리스 게임에서 확인: 배치한 환도가 화면 밖에 나갔다 오면 뼈가 12장면 가운데 0번 움직였다(슬레이어는 11번).
// 실제 소스에서 함수만 떼어 Node 로 돌린다(픽셀·GPU·실제 플레이 아님).
const fs=require('fs'),path=require('path'),vm=require('vm'),SRC=path.join(__dirname,'../../client-source');
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' '+JSON.stringify(d)));};
const read=f=>fs.readFileSync(path.join(SRC,f),'utf8'),ALLY=read('ally-hero3d-r2740.js'),ECHO=read('hero-echo-3d-r2862.js'),BEAST=read('spirit-beast-3d-r2860.js');
// 이름으로 함수 하나를 통째로 떼어 낸다(다음 줄머리 선언까지)
function cut(s,name){const i=s.search(new RegExp('^(async )?function '+name+'\\(','m'));if(i<0)return '';const r=s.slice(i+5).search(/^(\/\/|async function |function |const |let |setInterval|window\.|\/\*)/m);return s.slice(i,r<0?undefined:i+5+r);}
(async()=>{
 // ── 1. 환도 배우: 되돌려 쓰기와 화면 밖 ──
 {let steps=0;const c=vm.createContext({fin:Number.isFinite,D:Math.PI/180,LEAD:.12,CUTLEN:.62,CHAIN:1.6,room:{id:'a',enemies:[]},player:{},HEROES:{hwando:{range:3}},window:{},wrapA:a=>a,Math});
  c.G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};c.foeOf=()=>null;c.num=(p,k)=>+p[k]||0;c.slots=()=>({});c.lastCast=()=>null;c.goalOf=()=>0;
  c.ACT=()=>({memory:()=>({}),sense:()=>null,ACTS:{},curve:()=>0,pick:()=>({})});c.KIT=()=>({beat:x=>x,poise:()=>null,tassel(){},math:{unit:v=>v}});c.COMBO=()=>({MOVES:[{id:'a'}],HOLD:.1});
  c.R16=()=>({pure:{memory:()=>({n:0}),TURN:{skill:1,walk:1,rest:1},SETTLE:.1,turnTo:(A,g)=>g}});
  vm.runInContext(cut(ALLY,'restart')+cut(ALLY,'driveHwando')+';this.restart=restart;this.drive=driveHwando;',c);
  const r={camera:{getWorldDirection:v=>v}},A={id:'hwando',t:NaN,x:0,z:0,body:NaN,room:null,mem:{},idx:-1,v:{x:0,y:0,z:1},M:{core:{forget(){},step(){steps++;return {n:steps};}}}},e={p:{hero:'hwando',hp:1},x:1,y:1};
  const go=(t0,k)=>{const a=steps;for(let i=0;i<k;i++)c.drive(A,e,t0+i/30,1,r);return steps-a;};
  ok(go(10,12)===12,'처음 나온 환도는 장면마다 움직임');const same=steps;c.drive(A,e,10+11/30,1,r);ok(steps===same,'멈춘 시간(같은 때)에는 자세를 그대로 둠');
  ok(go(20,12)>=11,'화면 밖에 0.5초 넘게 있다 돌아와도 다시 움직임');A.t=NaN;c.restart(A);ok(go(20.2,12)>=11,'사라졌다가 다시 불린(되돌려 쓴) 환도도 움직임');
  c.room={id:'b',enemies:[]};ok(go(20.6,12)>=11,'지역을 옮겨도 움직임');ok(go(5,12)>=11,'시간이 되감겨도(새 판) 움직임');}
 // ── 2. 미리 짓기: 보이는 장면에 끼워 넣지 않는다 ──
 for(const [name,s] of [['배치·소환 영웅',ALLY],['영물',BEAST]]){const code=cut(s,'prewarm');ok(!!code,name+': 미리 짓기가 따로 있음');if(!code){ok(false,name+': 짓는 동안 장면에 안 보임');ok(false,name+': 끝나면 숨은 채 떨어져 있음');ok(false,name+': 짓다가 실패해도 정리됨');continue;}
  class Node3{constructor(){this.children=[];this.parent=null;this.visible=true;}add(o){o.parent?.remove(o);this.children.push(o);o.parent=this;}remove(o){this.children=this.children.filter(x=>x!==o);o.parent=null;}}
  const c=vm.createContext({setTimeout,Promise});vm.runInContext(code+';this.prewarm=prewarm;',c);const live=new Node3(),q={T:{Scene:Node3},scene:live,camera:{}},gs=[new Node3(),new Node3(),new Node3()];gs.forEach(g=>{g.visible=false;});let seen=null,done;
  q.renderer={compileAsync:(w,cam,target)=>{seen={live:live.children.length,n:w.children.filter(g=>g.visible).length,cam:cam===q.camera,target:target===live};return new Promise(f=>{done=f;});}};
  const P=c.prewarm(q,gs);ok(seen&&seen.live===0&&live.children.length===0&&seen.n===3&&seen.cam&&seen.target,name+': 짓는 동안 장면에 안 보임',seen);
  const early=gs[1];live.add(early);early.visible=true;done();await P;ok(gs[0].parent===null&&!gs[0].visible&&gs[2].parent===null,name+': 끝나면 숨은 채 떨어져 있음');ok(early.parent===live&&early.visible,name+': 그 사이 불려 나간 몸은 건드리지 않음');
  q.renderer.compileAsync=()=>Promise.reject(Error('x'));let threw=false;await c.prewarm(q,[gs[0]]).catch(()=>{threw=true;});ok(!threw&&gs[0].parent===null&&!gs[0].visible,name+': 짓다가 실패해도 정리됨');
  q.renderer={};await c.prewarm(q,[gs[2]]);ok(gs[2].parent===null&&!gs[2].visible,name+': 미리 짓기를 모르는 렌더러에서도 괜찮음');}
 // ── 3. 바꿔 탄 영웅의 분신 도형: GPU 에서 놓아주되 함께 쓰는 값은 지키지 않으면 안 된다 ──
 {const gpu=new Set(),states=new Set();class Geo{constructor(){this.attributes={};this.index=null;states.add(this);}setAttribute(k,v){this.attributes[k]=v;gpu.add(v);}deleteAttribute(k){delete this.attributes[k];return this;}setIndex(x){this.index=x;if(x)gpu.add(x);}dispose(){/* three r18x WebGLGeometries.onGeometryDispose */if(this.index)gpu.delete(this.index);for(const k in this.attributes)gpu.delete(this.attributes[k]);states.delete(this);}}
  const c=vm.createContext({T:{BufferGeometry:Geo},each:(s,f)=>{for(const p of s.parts)for(const m of p.m)f(m,p);}});vm.runInContext(cut(ECHO,'thinOf')+cut(ECHO,'free')+';this.thinOf=thinOf;this.free=free;',c);
  const own=new Geo();for(const k of ['position','normal','uv','skinIndex','skinWeight'])own.setAttribute(k,{k});own.setIndex({k:'full'});const plain=new Geo();plain.setAttribute('position',{k:'p2'});const b0=gpu.size,s0=states.size;
  for(let i=0;i<12;i++){const cuts=new Map([[own,{k:'thin'+i}]]),o={geometry:own},w={geometry:plain};c.free({slots:[],src:[{o,geo:c.thinOf(o,cuts)},{o:w,geo:c.thinOf(w,cuts)}]});}
  ok(states.size===s0,'영웅을 열두 번 바꿔도 도형 등록이 안 쌓임',states.size-s0);ok(gpu.size===b0,'줄인 삼각형 목록도 함께 놓아줌',gpu.size-b0);
  ok(Object.values(own.attributes).length===5&&Object.values(own.attributes).every(a=>gpu.has(a))&&gpu.has(own.index)&&gpu.has(plain.attributes.position),'조종 영웅이 함께 쓰는 정점 값과 원래 목록은 그대로');}
 console.log(JSON.stringify({total:n,failed:bad}));process.exit(bad?1:0);
})();
