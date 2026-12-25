// R1606 새 3D 영웅: 장면이 길게 끊겨도 무기가 손에서 떨어지지 않는다 — 계산 회귀(Node, 그래픽 없음).
//  2차 심사에서 라우렌의 창이 몹 무리 장면에서 두 손과 떨어져 혼자 서 있었다. 한 장면이 .1초 넘게 끊긴 뒤 동작이 바뀌면
//  '앞 두 장면의 차이'를 빠르기로 여겨 그대로 더 밀어 버린 탓이다. 무기를 쥔 모든 새 몸을 같은 잣대로 잰다.
//  손과 자루 사이 = 손목에서 자루 중심선까지의 거리, 자루 위 자리 = 그 선을 따라 잰 값(m). 60fps 로 쓸 때의 가장 큰 값을 그 영웅의 정상 값으로 삼는다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),{hypot,max,min,abs}=Math;
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const w={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Error,Array,Float32Array,Float64Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder};w.window=w;
for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(path.join(R,'client-source',f),'utf8'),w);const RIG=w.__STORYWORLD_HERO_RIG_R1600__,LOOK=w.__STORYWORLD_HERO_LOOK_R1600__;
// 무기를 쥔 손: 두 손 무기는 둘 다, 지팡이는 오른손만(왼손은 늘 자유), 활은 왼손이 줌통을 쥔다
const HEROES={slayer:{ko:'슬레이어',lead:.25,cd:.69,hands:'RL'},neon:{ko:'네온',lead:.16,cd:.42,hands:'RL'},michaela:{ko:'미카엘라',lead:.16,cd:.49,hands:'R'},lauren:{ko:'라우렌',lead:.16,cd:.49,hands:'RL'},hunter:{ko:'헌터',lead:.12,cd:.39,hands:'L',bow:true},ego:{ko:'EGO',lead:.25,cd:.48,hands:'R'}};
for(const [id,C] of Object.entries(HEROES)){const file=path.join(R,'runtime-text/assets/r1600',id+'-motion.bin');if(!LOOK.HEROES[id]||!fs.existsSync(file))continue;const b=fs.readFileSync(file),m=RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),make=()=>RIG.create(m.def,m,LOOK.HEROES[id].body||{});
 let at=0;const off=(r,k)=>{const a=[0,0,0],z=[0,0,0],p=[0,0,0];r.at(r.ix['Weapon_Socket_'+k],null,p);r.blade(a,0);if(C.bow)return hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]);r.blade(z,1);const u=z.map((v,i)=>v-a[i]),l=hypot(...u),d=p.map((v,i)=>v-a[i]),t=(d[0]*u[0]+d[1]*u[1]+d[2]*u[2])/l;at=t;return hypot(...d.map((v,i)=>v-u[i]/l*t));};
 // 이어 공격·기술·피격·달리기가 겹치는 26초. frame(i,t) 가 이번 장면의 길이를 정한다
 const play=frame=>{const r=make(),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]},o={R:[0],L:[0],Rs:[9,-9],Ls:[9,-9],nan:0,frames:0};let t=0,a=0,na=.5,s=0,ns=2.2,h=0;for(let i=0;t<26;i++){const dt=frame(i,t);
   if(t>=na){I.attack={id:++a,lead:C.lead,cd:C.cd};na=max(na+C.cd,t);}if(t>=ns){I.skill={id:1e3+(++s),name:['Q','W','E','R','Dash'][s%5]};ns=max(ns+1.7,t);}const hk=Math.floor(t/2.3);if(hk>h){h=hk;I.hurt={id:hk,dx:hk%2?1:-1,dz:-1,k:1};}I.moving=t%7>5.4;I.vel=I.moving?[0,m.speed]:[0,0];if(I.moving)I.z+=m.speed*min(dt,.1);I.yaw=Math.sin(t*.9)*1.2;
   r.step(dt,I);t+=dt;o.frames++;for(const v of r.GP)if(!Number.isFinite(v))o.nan++;
   for(const k of C.hands){if(k==='L'&&!C.bow&&!(r.hold()>.98))continue;const d=off(r,k);const q=o[k+'s'];q[0]=+min(q[0],at).toFixed(3);q[1]=+max(q[1],at).toFixed(3);if(d>o[k][0])o[k]=[+d.toFixed(3),+t.toFixed(2),r.state.kind+':'+r.state.clip];}}return o;};
 const base=play(()=>1/60);ok(base.nan===0&&[...C.hands].every(k=>base[k][0]<.21),C.ko+' 60fps: 손이 자루에 있음(정상 값)',[...C.hands].map(k=>[k,...base[k]]));
 // 규칙적으로 느린 화면, 가끔 튀는 화면, 몹이 몰릴 때처럼 들쭉날쭉한 화면
 let q=1;const rnd=()=>(q=q*16807%2147483647)/2147483647;
 for(const [ko,f,k] of [['30fps',()=>1/30,.03],['20fps',()=>1/20,.05],['한 장면 0.1초',()=>.1,.06],['한 장면 0.2초',()=>.2,.06],['한 장면 0.45초',()=>.45,.06],['60fps 에 0.1~0.45초 끊김이 섞임',()=>rnd()<.12?.1+.35*rnd():1/60,.06],['6~200ms 로 들쭉날쭉',()=>.006+.194*rnd()**2,.06]]){const o=play(f);
  ok(o.nan===0&&[...C.hands].every(h=>o[h][0]<=base[h][0]+k&&(C.bow||o[h+'s'][0]>base[h+'s'][0]-.1&&o[h+'s'][1]<base[h+'s'][1]+.1)),C.ko+' '+ko+': 손과 자루 사이가 정상 값보다 '+Math.round(k*100)+'cm 넘게 벌어지지 않고 자루 밖으로 미끄러지지 않음',[...C.hands].map(h=>[h,...o[h],o[h+'s']]));}}
console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
