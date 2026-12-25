// R1614 슬레이어: 오른쪽으로 달릴 때 세워 든 대검이 얼굴을 덮던 흠(#1770 심사 권고) — 계산 회귀(Node, 그래픽 없음)
//  얼굴 가운데 8.5cm 원이 대검(폭 20cm 칼날 + 날밑)에 가려진 몫을 본편 카메라에 비춰 잰다.
//  A 16방향으로 떠나기·곧게 달리기·꺾기   B 칼이 얼굴 앞을 지나가는 시간   C 걸음마다 끄덕이는 폭은 남음   D 얼굴을 안 가리는 쪽은 그대로   E 튀지 않음(천천히 한 바퀴 돌기 포함)
//  F 베기·기술·막기·쓰러짐에 섞이지 않음   G 장면 수   H 두 손   I 탑 카메라·보는 쪽을 모를 때   J 다른 영웅은 그대로
//  node r96/qa/r1614/r1614-blade-face-cpu-check.cjs   (옛 코드로 재려면 R1614_SRC=<client-source 폴더>)
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),SRC=process.env.R1614_SRC||path.join(R,'client-source'),PI=Math.PI,DEG=PI/180,{hypot,abs,max,min,cos,sin}=Math;
let n=0,bad=0;const ok=(c,m,v)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(v===undefined?'':' '+JSON.stringify(v)));},r1=x=>+x.toFixed(1),r2=x=>+x.toFixed(2),r3=x=>+x.toFixed(3);
const w={Math,Float64Array,Float32Array,Int16Array,Uint8Array,Object,Set,Map,JSON,TextDecoder,Error,Array,Number,console,performance};w.globalThis=w.window=w;w.THREE=new Proxy({},{get:()=>class{}});
for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(path.join(SRC,f),'utf8'),w);const RIG=w.__STORYWORLD_HERO_RIG_R1600__,HEROES=w.__STORYWORLD_HERO_LOOK_R1600__.HEROES;
const load=id=>{const b=fs.readFileSync(path.join(R,`runtime-text/assets/r1600/${id}-motion.bin`));return RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));},m=load('slayer'),V=m.speed,B=HEROES.slayer.body||{};
// 본편 카메라(대각선 45도, 위에서 30도): 화면 오른쪽·위·카메라 쪽
const CAM=[cos(PI/6)*Math.SQRT1_2,.5,cos(PI/6)*Math.SQRT1_2],RT=[Math.SQRT1_2,0,-Math.SQRT1_2],UP=[-.5*Math.SQRT1_2,cos(PI/6),-.5*Math.SQRT1_2],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],P=v=>[dot(v,RT),dot(v,UP),dot(v,CAM)];
// 대검의 겉모양(모델에서 잰 값): 칼날 y .33~1.45 폭 20cm, 날밑 y .15~.32 폭 56cm
const SHAPE=[[[-.10,.33,0],[.10,.33,0],[.10,1.45,0],[-.10,1.45,0]],[[-.28,.15,0],[.28,.15,0],[.28,.32,0],[-.28,.32,0]]],SPOT=[[0,0]];for(const [r,k] of [[.035,6],[.06,10],[.085,14]])for(let i=0;i<k;i++)SPOT.push([r*cos(i/k*2*PI),r*sin(i/k*2*PI)]);
const inside=(q,x,y)=>{let s=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],c=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(abs(c)<1e-12)continue;if(!s)s=c>0?1:-1;else if((c>0?1:-1)!==s)return false;}return s!==0;};
function cover(r){const h=[0,0,0];r.at(r.ix.Head,[0,.09,.06],h);const H=P(h),Q=SHAPE.map(q=>q.map(l=>{const o=[0,0,0];r.at(r.ix.Weapon,l,o);return P(o);}));let c=0;for(const [x,y] of SPOT)if(Q.some(q=>{if(!inside(q,H[0]+x,H[1]+y))return false;const [a,b,,e]=q,u=b.map((v,i)=>v-a[i]),v=e.map((t,i)=>t-a[i]),D=u[0]*v[1]-u[1]*v[0],X=H[0]+x-a[0],Y=H[1]+y-a[1];return a[2]+u[2]*(X*v[1]-Y*v[0])/D+v[2]*(u[0]*Y-u[1]*X)/D>H[2]+.02;}))c++;return c/SPOT.length;}
const blade=r=>{const a=[0,0,0],z=[0,0,0];r.blade(a,.10);r.blade(z,1.40);const d=z.map((v,i)=>v-a[i]),l=hypot(...d);return d.map(v=>v/l);},own=(o)=>{/* 칼이 비킨 만큼을 몸 기준으로(몸이 도는 몫은 뺀다) */const p=blade(o.a),q=blade(o.b),c=cos(o.I.yaw),s=sin(o.I.yaw),d=p.map((v,i)=>v-q[i]);return[c*d[0]-s*d[2],d[1],s*d[0]+c*d[2]];},between=(p,q)=>Math.acos(max(-1,min(1,dot(p,q))))/DEG;
// 게임처럼 몸은 늦게 따라 돈다. view = 보는 쪽(없으면 얼굴을 비킬 수 없으니 예전 몸과 같다)
function play(sc,T,each,{dt=1/60,view=CAM,twin=false}={}){const a=RIG.create(m.def,m,B),b=twin?RIG.create(m.def,m,B):null,I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]};let yt=0,k=0,t=0;
 while(t<T-1e-9){if(typeof sc==='function'){const y=sc(t);yt=y;Object.assign(I,go(y));if(!t)I.yaw=yt;}else while(k<sc.length&&sc[k][0]<=t+1e-9){const c=sc[k++][1];if(c.yaw!==undefined){yt=c.yaw;if(c.snap)I.yaw=yt;}for(const q of ['moving','vel','attack','skill','guard','dead','calm'])if(q in c)I[q]=c[q];}
  let d=yt-I.yaw;d=Math.atan2(sin(d),cos(d));I.yaw+=d*min(1,dt*12);if(I.moving){I.x+=I.vel[0]*dt;I.z+=I.vel[1]*dt;}const J={...I};if(view)J.view=typeof view==='function'?view(I):view;a.step(dt,J);if(b)b.step(dt,{...I});t+=dt;each({t,a,b,I});}return a;}
const ONLY=process.env.PART||'',part=(k,ko,f)=>{if(!ONLY||ONLY.includes(k)){console.log('=== '+k+' '+ko+' ===');f();}};/* PART=AB 처럼 나눠 돌릴 수 있다 */
const go=(a,v=V)=>({moving:true,yaw:a,vel:[sin(a)*v,cos(a)*v]}),D16=[...Array(16).keys()].map(i=>i*PI/8),name=i=>r1(i*22.5)+'도';

const SC=[['떠나기',a=>[[0,{yaw:a,snap:1}],[1,go(a)]],1],['곧게 달리기',a=>[[0,{...go(a),snap:1}]],1],['왼쪽으로 90도 꺾기',a=>[[0,{...go(a-PI/2),snap:1}],[1.4,go(a)]],1.4],['오른쪽으로 90도 꺾기',a=>[[0,{...go(a+PI/2),snap:1}],[1.4,go(a)]],1.4],['뒤돌기',a=>[[0,{...go(a+PI),snap:1}],[1.4,go(a)]],1.4]];
part('A','얼굴이 보임(16방향)',()=>{
for(const [ko,sc,T0] of SC){let mean=[0,0],top=[0,0];D16.forEach((a,i)=>{const X=[];play(sc(a),T0+1.45,o=>{if(o.t>T0+.25)X.push(cover(o.a));});const e=X.reduce((s,v)=>s+v,0)/X.length,h=max(...X);if(e>mean[0])mean=[e,i];if(h>top[0])top=[h,i];});
 ok(mean[0]<=.15&&top[0]<=.45,ko+' .25초 뒤부터: 얼굴이 가려진 몫 평균 15%, 가장 많을 때 45% 아래(가장 나쁜 방향)',{평균:[r2(mean[0]),name(mean[1])],최대:[r2(top[0]),name(top[1])]});}
});

part('B','칼이 얼굴 앞을 지나가는 시간',()=>{
for(const [ko,sc,T0,lim] of [['떠날 때',a=>[[0,{yaw:a,snap:1}],[1,go(a)]],1,.12],['설 때',a=>[[0,{...go(a),snap:1}],[1.4,{moving:false}]],1.4,.12],['뒤돌 때',a=>[[0,{...go(a+PI),snap:1}],[1.4,go(a)]],1.4,.12]]){let w0=[0,0];D16.forEach((a,i)=>{let s=0;play(sc(a),T0+.8,o=>{if(o.t>T0&&cover(o.a)>.5)s+=1/60;});if(s>w0[0])w0=[s,i];});ok(w0[0]<=lim,ko+' 얼굴 절반 넘게 가려지는 시간이 '+lim+'초 아래',[r2(w0[0]),name(w0[1])]);}
{/* 선 자세의 칼도 얼굴의 같은 편에 있는 방향이면, 앞으로 쏠리는 무게에 얼굴을 건너갔다 오지 않는다(다섯 걸음 때) */let top=0,s=0,j=0;for(const u of [1.4,1.48,1.56,1.64,1.72])for(const dt of [1/60,1/30,1/144]){let pd=null;play([[0,{...go(D16[5]),snap:1}],[u,{moving:false}]],u+.9,o=>{const d=own(o);if(o.t>u){const c=cover(o.a);top=max(top,c);if(dt===1/60){if(c>.2)s+=dt;if(pd)j=max(j,hypot(...d.map((v,k)=>v-pd[k]))/DEG);}}pd=d;},{dt,twin:true});}ok(top<=.30&&s<=.02,name(5)+'로 달리다 설 때 얼굴이 가려지는 몫 30% 아래(다섯 걸음, 60·30·144장면)',[r2(top),r2(s)]);ok(j<=3.5,name(5)+'로 달리다 설 때 비키는 각이 한 장면에 3.5도 넘게 튀지 않음',r2(j));}
{let top=0;D16.forEach(a=>play([[0,{...go(a),snap:1}],[1.4,{moving:false}]],2.6,o=>{if(o.t>2.1)top=max(top,between(blade(o.a),blade(o.b)));},{twin:true}));ok(top<=.05,'선 뒤 .7초면 16방향 모두 예전의 선 자세',r3(top));}
});

part('C','끄덕임은 남음',()=>{
for(const i of [5,6]){const L=[];play([[0,{...go(D16[i]),snap:1}]],3,o=>{if(o.t<1.4)return;const d=blade(o.a),s=P(d);L.push(Math.atan2(-s[0],s[1])/DEG);});ok(max(...L)-min(...L)>=6,name(i)+'로 달릴 때 화면에서 끄덕이는 폭 6도 넘게',r1(max(...L)-min(...L)));}
});

part('D','얼굴을 안 가리는 쪽은 그대로',()=>{
{const far=[],tilt=[];D16.forEach((a,i)=>{let c=0,d=0;play([[0,{...go(a),snap:1}]],2.6,o=>{if(o.t<1)return;c=max(c,cover(o.b));d=max(d,between(blade(o.a),blade(o.b)));},{twin:true});(c>0?tilt:far).push([i,d]);});
 // 가장자리(한 칸 옆)는 조금 비켜도 된다: 가리는 방향에서 두 칸 넘게 떨어진 쪽만 본다
 const hot=tilt.map(o=>o[0]),clear=far.filter(([i])=>hot.every(h=>min((i-h+16)%16,(h-i+16)%16)>2));ok(clear.length>=8&&clear.every(o=>o[1]<.05),'얼굴 앞이 아닌 방향 '+clear.length+'곳에서는 칼이 예전과 같음',r3(max(0,...clear.map(o=>o[1]))));ok(tilt.length>=2&&max(...tilt.map(o=>o[1]))<=22,'비키는 각은 22도 아래',tilt.map(o=>[name(o[0]),r1(o[1])]));}
});

part('E','튀지 않음',()=>{
{let top=[0,''];for(const [ko,sc,T0] of SC)D16.forEach((a,i)=>{let pd=null,k=0;play(sc(a),T0+1.2,o=>{const d=own(o);if(pd&&o.t>T0){const j=hypot(...d.map((v,c)=>v-pd[c]))/DEG;if(j>top[0])top=[j,ko+' '+name(i)];}pd=d;},{twin:true});});ok(top[0]>.05&&top[0]<=3.5,'떠나고 꺾는 동안 한 장면에 더해지는 각 3.5도 아래',[r2(top[0]),top[1]]);}
for(const [ko,s] of [['왼쪽으로',1],['오른쪽으로',-1]]){let pd=null,j=0,c=0,k=0,hid=0;play(t=>s*t*45*DEG,9.4,o=>{const d=own(o);if(o.t<1.4){pd=d;return;}j=max(j,hypot(...d.map((v,i)=>v-pd[i]))/DEG);pd=d;const x=cover(o.a);c+=x;k++;if(x>.5)hid+=1/60;},{twin:true});ok(j<=3.5&&c/k<=.06&&hid<=.25,ko+' 천천히 한 바퀴(8초) 도는 동안: 한 장면 3.5도 아래, 가려진 몫 평균 6% 아래, 절반 넘게 가리는 시간 .25초 아래',[r2(j),r3(c/k),r2(hid)]);}
});

part('F','다른 동작에는 섞이지 않음',()=>{
for(const [ko,c] of [['베기',{moving:false,attack:{id:1,lead:.1,cd:.69}}],['Q',{moving:false,skill:{id:1,name:'Q'}}],['W',{moving:false,skill:{id:1,name:'W'}}],['E',{moving:false,skill:{id:1,name:'E'}}],['막기',{moving:false,guard:true}],['쓰러짐',{moving:false,dead:true}]]){const O=[];play([[0,{...go(D16[5]),snap:1}],[1.2,c]],2.4,o=>{const p=blade(o.a),q=blade(o.b);O.push([o.t-1.2,between(p,q),own(o)]);},{twin:true});
 const before=max(...O.filter(o=>o[0]<=0&&o[0]>-.05).map(o=>o[1])),after=max(...O.filter(o=>o[0]>.25).map(o=>o[1])),jump=max(...O.map((o,i)=>i&&o[0]>0?hypot(...o[2].map((v,k)=>v-O[i-1][2][k]))/DEG:0));ok(before>=4&&after<=.7&&jump<=6,'비켜 달리던 중 '+ko+': .25초 안에 제 동작으로',[r1(before),r2(after),r1(jump)]);}
});

part('G','장면 수·길이 0·순간이동',()=>{
{const Q=[144,60,30,20].map(f=>{let d=0;play([[0,{...go(D16[5]),snap:1}]],2.4,o=>{if(o.t>1)d=max(d,between(blade(o.a),blade(o.b)));},{dt:1/f,twin:true});return d;});ok(Q[1]>=6&&Q.every(q=>abs(q/Q[1]-1)<=.2),'144·60·30·20장면에서 비키는 각이 20% 안에서 같음',Q.map(r1));}
{const a=RIG.create(m.def,m,B);a.step(0,{x:0,y:0,z:0,yaw:D16[5],moving:true,view:CAM});a.step(0,{x:0,y:0,z:0,yaw:D16[5],moving:true,view:CAM});ok(blade(a).every(Number.isFinite),'길이 0 인 첫 장면에서도 값이 있음');}
});

part('H','두 손이 자루에',()=>{
{let hold=1,far=0,base=0;const gap=r=>{const p=[0,0,0],a=[0,0,0],z=[0,0,0];r.at(r.ix.Weapon_Socket_L,null,p);r.blade(a,0);r.blade(z,1);const u=z.map((v,i)=>v-a[i]),d=p.map((v,i)=>v-a[i]),t=dot(d,u);return hypot(...d.map((v,i)=>v-u[i]*t));};for(const i of [4,5,6,7])play([[0,{...go(D16[i]),snap:1}]],2.6,o=>{if(o.t<.9)return;hold=min(hold,o.a.hold());far=max(far,gap(o.a));base=max(base,gap(o.b));},{twin:true});ok(hold>.98&&far<=base+.02,'칼을 비켜도 왼손이 자루를 쥐고 있음(예전 값 +2cm 안)',[r2(hold),r3(far),r3(base)]);}
});

part('I','탑 카메라·보는 쪽을 모를 때',()=>{
{let d=0;D16.forEach(a=>play([[0,{...go(a),snap:1}]],2,o=>{d=max(d,between(blade(o.a),blade(o.b)));},{twin:true,view:I=>[-sin(I.yaw)*.94,.34,-cos(I.yaw)*.94]}));ok(d<.05,'탑(등 뒤 카메라)에서는 칼이 그대로',r3(d));}
{const h=RIG.create(m.def,m,{...B,heavy:{...B.heavy,face:null}}),a=RIG.create(m.def,m,B),I={x:0,y:0,z:0,yaw:D16[5],...go(D16[5])};let d=0;for(let i=0;i<150;i++){I.x+=I.vel[0]/60;I.z+=I.vel[1]/60;h.step(1/60,{...I});a.step(1/60,{...I});for(let k=0;k<a.GQ.length;k++)d=max(d,abs(a.GQ[k]-h.GQ[k]));}ok(d===0,'보는 쪽을 모르면 모든 뼈가 비키기 없는 몸과 같음',d);}
});

part('J','다른 영웅은 그대로',()=>{
{const ids=Object.keys(HEROES).filter(k=>k!=='slayer');ok(ids.length>=6&&!ids.some(k=>HEROES[k].body?.heavy?.face)&&Array.isArray(HEROES.slayer.body?.heavy?.face)&&!!RIG.create(m.def,m,B).show,'비키기 설정은 슬레이어만, 슬레이어는 보는 쪽을 물어 봄',ids.length);}
});

console.log('\n통과 '+(n-bad)+' / 실패 '+bad);process.exit(bad?1:0);
