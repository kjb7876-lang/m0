/* R4176 CPU 검사 — 손끝에 맺힌 불덩이·어둠 구슬·빛줄기·통이 그 손끝에서 이어져 날아가는가.
   예전에는 손끝에서 맺히다가 쏘는 순간 무릎 높이로 뛰었다. node 만으로 그리는 자리를 적어 잰다. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),C=path.join(__dirname,'../../client-source');
let pass=0;const bad=[];const ok=(c,m,d)=>{if(c)pass++;else{bad.push(m);console.log('✗ '+m,d===undefined?'':JSON.stringify(d).slice(0,240));}};
const AH=60,G={x:70,y:-120};/* 손끝: 발에서 오른쪽 70, 위로 120화소 */
function stage(hand){let M=[1,0,0,1,0,0];const st=[],draws=[],mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
 const own={save(){st.push(M);},restore(){M=st.pop()||M;},translate(x,y){M=mul(M,[1,0,0,1,x,y]);},rotate(a){const c=Math.cos(a),s=Math.sin(a);M=mul(M,[c,s,-s,c,0,0]);},scale(x,y){M=mul(M,[x,0,0,y,0,0]);},
  drawImage(im,...a){const [x,y,w,h]=a.length>4?a.slice(4):a,P=(u,v)=>({x:M[0]*u+M[2]*v+M[4],y:M[1]*u+M[3]*v+M[5]});draws.push({src:im.src,at:P(x+w/2,y+h/2),a:P(x,y+h/2),b:P(x+w,y+h/2)});}};
 const ctx=new Proxy(own,{get:(o,k)=>k in o?o[k]:typeof k==='string'&&!/^(global|lineWidth|strokeStyle|fillStyle|filter)/.test(k)?()=>{}:undefined,set:(o,k,v)=>{o[k]=v;return true;}});
 const sb={window:{},localStorage:{getItem:()=>null,setItem(){}},time:0,started:true,loading:false,modal:false,storyScene:null,player:{x:10,y:10,hp:100,invincible:0},ctx,room:{enemies:[]},effects:[],W:960,H:540,project:(x,y)=>({x:(x-y)*32+480,y:(x+y)*16}),actorHeight:()=>AH,
  readyImage:p=>({image:{src:p,width:2048,height:1024,naturalWidth:2048}}),clearLine:()=>true,blocked:()=>false,facing:()=>'right',hurt:()=>'hit',enemyShot:()=>({}),drawEffect(){},tick(){},Math,JSON,String,Object,Number,Array,Set,Map,WeakMap,Promise,console,ranged3(){}};
 sb.window.window=sb.window;vm.createContext(sb);vm.runInContext(fs.readFileSync(path.join(C,'mob-strike-hand-r4200.js'),'utf8'),sb);if(hand)sb.window.__STORYWORLD_STRIKE_HAND_R4200__.provide(()=>G);vm.runInContext(fs.readFileSync(path.join(C,'dys-ranged-r1210.js'),'utf8'),sb);
 return {sb,draws,A:sb.window.__STORYWORLD_DYS_RANGED_R1210__,go(dt){sb.time+=dt;sb.tick(dt);draws.length=0;const m=sb.effects.find(x=>x&&x.type==='r1210-fx');if(m)sb.drawEffect(m);return draws.slice();}};}
const RE={fire:/fireball|fire/i,dark:/orb|dark/i,bomb:/orb|bomb/i,radiation:/capsule/i};
const near=(a,b,e)=>Math.hypot(a.x-b.x,a.y-b.y)<=e;
/* demo(종류, dx, dy): 영웅에게서 (dx,dy) 떨어진 자리에서 영웅 쪽으로 쏜다 */
for(const [dir,dx,dy] of [['옆',-3,3],['앞',-3,-3],['등',3,3],['비스듬히',4,-1]])for(const kind of ['fire','dark','bomb','radiation','laser']){
 const run=hand=>{const S=stage(hand);S.A.demo(kind,dx,dy);const o=S.sb.project(10+dx,10+dy);return {o,p:S.sb.project(10,10),f:[...Array(12)].map((_,i)=>({t:(i+1)/60,d:S.go(1/60)})),err:S.A.inspect().lastError};},H=run(true),N=run(false),n=dir+' '+kind;
 ok(!H.err&&!N.err,n+': 오류 없음',H.err||N.err);
 if(kind==='laser'){const beam=(r,i)=>r.f[i].d.find(q=>/body/.test(q.src)),b=beam(H,1),hero={x:H.p.x,y:H.p.y-AH*.35};ok(!!b,n+': 빛줄기가 그려짐');if(!b)continue;
  const [s,e]=Math.hypot(b.a.x-H.o.x-G.x,b.a.y-H.o.y-G.y)<Math.hypot(b.b.x-H.o.x-G.x,b.b.y-H.o.y-G.y)?[b.a,b.b]:[b.b,b.a];ok(near(s,{x:H.o.x+G.x,y:H.o.y+G.y},14),n+': 빛줄기가 손끝에서 나옴',[s,H.o]);
  const L=Math.hypot(e.x-s.x,e.y-s.y),off=Math.abs((e.x-s.x)*(hero.y-s.y)-(e.y-s.y)*(hero.x-s.x))/L;/* 손끝이 화면에서 영웅 바로 옆이면(등) 지나갈 수 없으므로 쏜 쪽에서 너무 꺾이지 않는지만 본다 */const g=Math.atan2(H.p.y-H.o.y,H.p.x-H.o.x),tw=v=>Math.abs(Math.atan2(Math.sin(v-g),Math.cos(v-g))),bend=tw(Math.atan2(e.y-s.y,e.x-s.x)),need=tw(Math.atan2(hero.y-s.y,hero.x-s.x));ok(bend<=.6&&(need>.5||off<=8),n+': 빛줄기가 영웅을 지나감',[off,bend,need]);continue;}
 const first=r=>r.f[0].d.filter(q=>RE[kind].test(q.src)&&!/warn|blast|tell/i.test(q.src)),h=first(H),z=first(N);ok(h.length>0&&z.length>0,n+': 날아가는 것이 그려짐',H.f[0].d.map(q=>q.src));if(!h.length)continue;
 const hand={x:H.o.x+G.x,y:H.o.y+G.y};ok(h.some(q=>near(q.at,hand,26)),n+': 쏜 첫 장면이 손끝 26화소 안',[h.map(q=>q.at),hand]);
 let jump=0;for(let i=1;i<12;i++){const a=H.f[i-1].d.find(q=>q.src===h[0].src),b=H.f[i].d.find(q=>q.src===h[0].src),c=N.f[i-1].d.find(q=>q.src===h[0].src),d=N.f[i].d.find(q=>q.src===h[0].src);if(a&&b&&c&&d)jump=Math.max(jump,Math.hypot(b.at.x-a.at.x-(d.at.x-c.at.x),b.at.y-a.at.y-(d.at.y-c.at.y)));}
 ok(jump<=18,n+': 손끝에서 제 길로 매끄럽게 옮겨 감(한 장면 18화소 안)',jump);
 /* 손끝을 모르는 몸은 예전 자리 */ok(z.some(q=>Math.abs(q.at.y-N.o.y+AH*.45)<40),n+': 손끝을 모르면 예전 자리',z.map(q=>q.at));}
/* 손끝이 화면에서 영웅과 겹칠 때(등을 보인 큰 보스) 빛줄기가 엉뚱한 쪽으로 꺾이지 않는다 */
for(const [gx,gy] of [[8,-120],[-14,-112],[2,-150],[30,-117]])for(const n of ['demo']){const S=stage(false);S.sb.window.__STORYWORLD_STRIKE_HAND_R4200__.provide(()=>({x:gx,y:gy}));S.A.demo('laser',3,3);S.go(1/60);const b=S.go(1/60).find(q=>/body/.test(q.src)),o=S.sb.project(13,13),near0=Math.hypot(b.a.x-o.x-gx,b.a.y-o.y-gy)<Math.hypot(b.b.x-o.x-gx,b.b.y-o.y-gy),[q,r]=near0?[b.a,b.b]:[b.b,b.a],an=Math.atan2(r.x-q.x,-(r.y-q.y));ok(Math.abs(an)<=.6,`손끝(${gx},${gy})이 영웅과 겹쳐도 빛줄기는 영웅 쪽`,an);}
/* 다 날아간 뒤에는 원래 길 */{const go=hand=>{const S=stage(hand);S.A.demo('fire',-6,1);let d;for(let i=0;i<18;i++)d=S.go(1/60);return d.find(q=>/fire/i.test(q.src))?.at;},a=go(true),b=go(false);ok(a&&b&&near(a,b,.01),'.3초 뒤에는 판정 자리와 같은 길',[a,b]);}
console.log(`R4176 손끝에서 나가는 공격: ${pass}/${pass+bad.length}${bad.length?'':' 모두 통과'}`);process.exitCode=bad.length?1:0;
