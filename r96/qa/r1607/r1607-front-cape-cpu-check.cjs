// R1607 페르소나 '앞자락이 손을 가르지 않는다' — 망토의 맨 앞 두 갈래(L0·R0)가 시전 중 몸 앞으로 얼마나 넘어오는가(Node, 그래픽 없음).
//  7분야 1차 심사(12-24, 8.31) 꼭 고칠 것 2: "망토 앞쪽의 가는 자락 두 줄이 칼처럼 보여요 … 4박에서 자락이 손 앞쪽으로 넘어오지 않게 뼈의 각도도 막아 주세요."
//  ① 네 박·기술에서 앞으로 나온 거리 ② 닿는 순간 앞자락이 긋는 손보다 뒤에 있음 ③ 막는 힘이 벽처럼 튕기지 않음 ④ 20·144fps, 순간 이동, 쓰러짐 ⑤ 걷기·대기는 그대로, 설정이 없으면 계산도 그대로
//  예전 코드로 재 보기: R1607_SRC=<예전 두 파일이 든 폴더> node …
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),SRC=process.env.R1607_SRC||path.join(R,'client-source');
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const g={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Promise,Error,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,Symbol,RegExp};g.window=g;
for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(path.join(SRC,f),'utf8'),g);
const RIG=g.__STORYWORLD_HERO_RIG_R1600__,CFG=g.__STORYWORLD_HERO_LOOK_R1600__.HEROES.persona.body,b=fs.readFileSync(R+'/runtime-text/assets/r1600/persona-motion.bin'),M=RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),{hypot,max,min,cos,sin,atan2}=Math;
// 가슴이 보는 쪽(위에서 본 방향)으로 매달린 자리부터 앞으로 나온 거리. rest: 가만히 서 있을 때 값
const world=(body=CFG)=>{const rig=RIG.create(M.def,M,body),I={x:0,y:0,z:0,yaw:.4,moving:false,vel:[0,0]},P=(nm,o)=>{const v=[0,0,0];rig.at(rig.ix[nm],o||null,v);return v;};
 const nodes=k=>[1,2,3].map(j=>P(`Skirt_${k}_${j}`)).concat([P(`Skirt_${k}_3`,M.rig.tails[k])]),fwd=()=>{const f=[0,0,0];RIG.math.rot(f,0,rig.GQ,rig.ix.Spine_Chest*4,[0,0,1],0);const y=atan2(f[0],f[2])+rig.root.yaw;return[sin(y),cos(y)];};
 const swing=k=>{const [s,c]=fwd(),r=P(`Skirt_${k}_0`);return nodes(k).map(p=>(p[0]-r[0])*s+(p[2]-r[2])*c);};return{rig,I,P,nodes,fwd,swing,step(dt=1/60){rig.step(dt,I);}};};
const w0=world();for(let i=0;i<150;i++)w0.step();const REST={L0:w0.swing('L0'),R0:w0.swing('R0')},MAX=[.10,.20,.28,.36],SK=['L0','R0'];
const over=(w,peak)=>{for(const k of SK)w.swing(k).forEach((v,i)=>peak[i]=max(peak[i],v-REST[k][i]));};
// ── ① 앞으로 나온 거리
{const w=world(),byStroke=[];for(let i=0;i<60;i++)w.step();for(let s=0;s<8;s++){w.I.attack={id:s+1,lead:M.hit,cd:M.stroke};const p=[-9,-9,-9,-9];for(let f=0;f<Math.round(M.stroke*60);f++){w.step();over(w,p);}byStroke.push(p.map(v=>+v.toFixed(3)));}
 ok(byStroke.every(p=>p.every((v,i)=>v<MAX[i])),'이어 시전 두 바퀴: 앞자락 마디마다 쉬는 자리에서 앞으로 나온 거리(m) [한도 '+MAX+']',byStroke);}
for(const nm of ['Q','W','E','R']){const w=world(),p=[-9,-9,-9,-9];for(let i=0;i<60;i++)w.step();w.I.skill={id:1,name:nm};for(let f=0;f<130;f++){w.step();if(w.rig.state.kind==='skill')over(w,p);}ok(p.every((v,i)=>v<MAX[i]),`기술 ${nm}: 앞자락이 몸 앞으로 넘어오지 않음`,p.map(v=>+v.toFixed(3)));}
// ── ② 닿는 순간 긋는 손보다 뒤
{const w=world(),rows=[];for(let i=0;i<60;i++)w.step();for(let s=0;s<8;s++){w.I.attack={id:s+1,lead:M.hit,cd:M.stroke};let worst=-9;for(let f=0;f<Math.round(M.stroke*60);f++){w.step();const u=w.rig.state.t-M.hit;if(u<-.02||u>.10)continue;const [a,c]=w.fwd(),h=M.hands[s%4],hand=max(...(h==='B'?['L','R']:[h]).map(k=>{const p=w.P('Index2_'+k);return p[0]*a+p[2]*c;})),root=w.P('Skirt_L0_0');if(hand-root[0]*a-root[2]*c<.25)continue;/* 3박은 닿자마자 두 손이 머리 위로 올라간다: 손이 앞에 뻗어 있는 동안만 견준다 */for(const k of SK)for(const q of w.nodes(k))worst=max(worst,q[0]*a+q[2]*c-hand);}rows.push(+worst.toFixed(3));}
 ok(rows.every(v=>v<0),'닿는 순간(-.02~+.10초) 손이 앞에 뻗어 있는 동안 앞자락이 긋는 손끝보다 앞에 있지 않음 [박마다 앞선 거리 m, 음수면 뒤]',rows);}
// ── ③ 튕기지 않음: 한 장면에 움직이는 거리가 막지 않을 때보다 커지지 않는다
{const free=JSON.parse(JSON.stringify(CFG));delete free.coat.fore;const jerk=body=>{const w=world(body);let m=0;for(let i=0;i<60;i++)w.step();let was=null;for(let s=0;s<8;s++){w.I.attack={id:s+1,lead:M.hit,cd:M.stroke};for(let f=0;f<30;f++){w.step();const q=SK.flatMap(k=>w.nodes(k));if(was)q.forEach((p,i)=>m=max(m,hypot(p[0]-was[i][0],p[1]-was[i][1],p[2]-was[i][2])));was=q;}}return m;},a=jerk(CFG),c=jerk(free);ok(a<=c*1.02&&a>.01,'막는 힘 때문에 천이 튀지 않음 [막을 때·안 막을 때 한 장면 최대 이동 m]',[+a.toFixed(3),+c.toFixed(3)]);}
// ── ④ 경계값
for(const fps of [20,144]){const w=world(),p=[-9,-9,-9,-9];let bad=0;for(let i=0;i<fps;i++)w.step(1/fps);for(let s=0;s<4;s++){w.I.attack={id:s+1,lead:M.hit,cd:M.stroke};for(let f=0;f<Math.round(M.stroke*fps);f++){w.step(1/fps);over(w,p);for(const k of SK)for(const q of w.nodes(k))if(!q.every(Number.isFinite))bad++;}}ok(bad===0&&p.every((v,i)=>v<MAX[i]+.06),fps+'fps 에서도 같음',p.map(v=>+v.toFixed(3)));}
{const w=world();for(let i=0;i<30;i++)w.step();w.I.attack={id:1,lead:M.hit,cd:M.stroke};for(let i=0;i<8;i++)w.step();w.I.x+=9;w.I.yaw+=2.6;const p=[-9,-9,-9,-9];let bad=0;for(let i=0;i<40;i++){w.step();if(i>14)over(w,p);for(const k of SK)for(const q of w.nodes(k))if(!q.every(Number.isFinite)||q[1]<-.02)bad++;}ok(bad===0&&p.every((v,i)=>v<MAX[i]+.04),'시전 도중 순간 이동하며 돌아서도 앞자락이 앞에 남지 않고 바닥을 뚫지 않음',p.map(v=>+v.toFixed(3)));}
{const w=world();for(let i=0;i<30;i++)w.step();w.I.dead=true;let bad=0;for(let i=0;i<150;i++){w.step();for(const k of SK)for(const q of w.nodes(k))if(!q.every(Number.isFinite)||q[1]<-.03)bad++;}ok(bad===0,'쓰러질 때 천이 터지거나 바닥을 뚫지 않음');}
// ── ⑤ 그대로여야 할 것
{const free=JSON.parse(JSON.stringify(CFG));delete free.coat.fore;const a=world(),c=world(free);let d=0;for(let i=0;i<240;i++){for(const w of [a,c]){w.I.moving=i>60;w.I.vel=w.I.moving?[0,M.speed]:[0,0];if(w.I.moving){w.I.x+=sin(w.I.yaw)*M.speed/60;w.I.z+=cos(w.I.yaw)*M.speed/60;}w.step();}if(i<60||i>120)for(const k of SK)a.nodes(k).forEach((p,j)=>{const q=c.nodes(k)[j];d=max(d,hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]));});}ok(d<.03,'가만히 있을 때와 고르게 달릴 때는 예전과 같음(3cm 안)',+d.toFixed(4));}
{const H=g.__STORYWORLD_HERO_LOOK_R1600__.HEROES,has=Object.keys(H).filter(k=>H[k].body?.coat?.fore);ok(has.length===1&&has[0]==='persona','앞자락 한도는 페르소나에만 있음(다른 영웅의 외투는 그대로)',has);}
console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;
