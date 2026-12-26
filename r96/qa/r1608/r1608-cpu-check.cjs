// R1608 슬레이어: 대검을 두 손으로 쥐고 움직인다 — 계산 회귀(Node, 그래픽 없음).
//  사용자 12-24 "슬레이어 검들고 좌우이동시 모션 이상해서 확실하게 두손으로 검들도 이동하도록 모션개선".
//  예전 달리기는 오른손 하나로 검을 메고 왼팔을 흔들었다. 어느 쪽으로 달려도, 좌우로 꺾어도, 느려져도 두 손이 자루에 있어야 한다.
//  손과 자루 사이 = 손목에서 자루 중심선까지의 거리. 서서 겨눈 자세(idle)의 값을 정상 값으로 삼는다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');const R=path.join(__dirname,'..','..'),{hypot,max,min,abs,PI}=Math;
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const w={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Error,Array,Float32Array,Float64Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder};w.window=w;
for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(path.join(R,'client-source',f),'utf8'),w);const RIG=w.__STORYWORLD_HERO_RIG_R1600__,LOOK=w.__STORYWORLD_HERO_LOOK_R1600__;
const b=fs.readFileSync(path.join(R,'runtime-text/assets/r1600/slayer-motion.bin')),m=RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),V=m.speed,make=()=>RIG.create(m.def,m,LOOK.HEROES.slayer.body||{}),r2=x=>+x.toFixed(2),r3=x=>+x.toFixed(3);
// 본편 카메라(대각선 45도, 위에서 30도)
const CAM=[Math.cos(PI/6)*Math.SQRT1_2,.5,Math.cos(PI/6)*Math.SQRT1_2],DIR=['왼쪽 아래','아래','오른쪽 아래','오른쪽','오른쪽 위','위','왼쪽 위','왼쪽'],YAW=i=>i*PI/4;/* 0도 = +z = 화면 왼쪽 아래 */
const hand=(r,k)=>{const a=[0,0,0],z=[0,0,0],p=[0,0,0];r.at(r.ix['Weapon_Socket_'+k],null,p);r.blade(a,0);r.blade(z,1);const u=z.map((v,i)=>v-a[i]),l=hypot(...u),d=p.map((v,i)=>v-a[i]),t=(d[0]*u[0]+d[1]*u[1]+d[2]*u[2])/l;return{d:hypot(...d.map((v,i)=>v-u[i]/l*t)),t};};
const head=r=>{const a=[0,0,0];r.at(r.ix.Head,null,a);a[1]+=.10;return a;};
const segd=(p,a,z)=>{const u=z.map((v,i)=>v-a[i]),t=max(0,min(1,(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1]+(p[2]-a[2])*u[2]>0?((p[0]-a[0])*u[0]+(p[1]-a[1])*u[1]+(p[2]-a[2])*u[2])/hypot(...u)**2:0));return[hypot(...p.map((v,i)=>v-a[i]-u[i]*t)),t];};
const flat=(p,q)=>{/* 화면에 비친 거리와 카메라 쪽 깊이 차이 */const d=p.map((v,i)=>v-q[i]),k=d[0]*CAM[0]+d[1]*CAM[1]+d[2]*CAM[2];return[hypot(...d.map((v,i)=>v-k*CAM[i])),k];};
const CAPS=[['Pelvis','Spine_Chest',.17],['Spine_Chest','Neck',.17],['Neck','Head',.12],['Head','Head',.14],['Arm_L','Forearm_L',.06],['Arm_R','Forearm_R',.06]];
const readable=r=>{const o=[0,0,0],caps=CAPS.map(([a,q,s])=>{r.at(r.ix[a],null,o);const p=[...o];r.at(r.ix[q],null,o);return[p,[...o],s];});caps[3][0][1]+=.06;caps[3][1][1]+=.14;let vis=0,prev=null;for(let i=0;i<=24;i++){r.blade(o,.12+1.33*i/24);const p=[...o];if(prev){const L=flat(p,prev)[0];let hid=false;for(const [a,q,s] of caps){for(let u=0;u<=6&&!hid;u++){const e=flat(a.map((x,c)=>x+(q[c]-x)*u/6),p);if(e[1]>.03&&e[0]<s)hid=true;}if(hid)break;}if(!hid)vis+=L;}prev=p;}return vis/1.33;};
// 입력 줄거리: 게임처럼 몸은 초당 9배로 따라 돈다
function play(sc,T,each,dt=1/60){const r=make(),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]};let yt=0,k=0,t=0;while(t<T-1e-9){while(k<sc.length&&sc[k][0]<=t+1e-9){const c=sc[k++][1];if(c.yaw!==undefined){yt=c.yaw;if(c.snap)I.yaw=yt;}for(const q of ['moving','vel','attack','skill','guard','dead','hurt','calm'])if(q in c)I[q]=c[q];}
  let d=yt-I.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));I.yaw+=d*min(1,dt*9);if(I.moving){I.x+=I.vel[0]*dt;I.z+=I.vel[1]*dt;}r.step(dt,I);t+=dt;each(t,r,I);}return r;}
const go=(a,v=V)=>({moving:true,yaw:a,vel:[Math.sin(a)*v,Math.cos(a)*v]});
// 정상 값: 서서 겨눈 자세
const base={L:0,R:0};let miss0=0;play([],3,(t,r)=>{if(t<1)return;for(const k of 'LR')base[k]=max(base[k],hand(r,k).d);});ok(base.L>.02&&base.L<.16&&base.R>.02&&base.R<.16,'서서 겨눈 자세의 손과 자루 사이(정상 값, m)',{L:r3(base.L),R:r3(base.R)});
// ① 8방향으로 곧게 달리기(보통 빠르기, 느려졌을 때)
for(const [ko,v] of [['보통 빠르기',V],['절반으로 느려졌을 때',V*.5]]){const res=[];for(let i=0;i<8;i++){const o={hold:1,L:0,R:0,gap:[9,-9],miss:0,see:0,seeMin:9,c:0,head:9,face:9,tip:[9,-9],dirs:[]};
  play([[0,{...go(YAW(i),v),snap:1}]],2.6,(t,r,I)=>{if(t<.9)return;const L=hand(r,'L'),H=hand(r,'R');o.hold=min(o.hold,r.hold());o.L=max(o.L,L.d);o.R=max(o.R,H.d);o.gap[0]=min(o.gap[0],H.t-L.t);o.gap[1]=max(o.gap[1],H.t-L.t);o.miss=max(o.miss,r.arms[0].miss||0);const s=readable(r);o.see+=s;o.c++;o.seeMin=min(o.seeMin,s);
   const a=[0,0,0],z=[0,0,0],h=head(r);r.blade(a,.10);r.blade(z,1.40);o.head=min(o.head,segd(h,a,z)[0]);/* 카메라 쪽에서 얼굴을 덮는가 */const f=[h[0]+Math.sin(I.yaw)*.07,h[1]-.02,h[2]+Math.cos(I.yaw)*.07];for(let u=0;u<=24;u++){const p=a.map((x,c)=>x+(z[c]-x)*u/24),e=flat(p,f);if(e[1]>0)o.face=min(o.face,e[0]);}
   o.tip[0]=min(o.tip[0],z[1]);o.tip[1]=max(o.tip[1],z[1]);const c=Math.cos(I.yaw),q=Math.sin(I.yaw),d=z.map((x,k)=>(x-a[k])/1.3);o.dirs.push([c*d[0]-q*d[2],d[1],q*d[0]+c*d[2]]);});o.see/=o.c;const mean=[0,1,2].map(k=>o.dirs.reduce((s,d)=>s+d[k],0)/o.c),ml=hypot(...mean);o.wag=max(...o.dirs.map(d=>Math.acos(min(1,(d[0]*mean[0]+d[1]*mean[1]+d[2]*mean[2])/ml/hypot(...d)))))*180/PI;o.mean=mean;res.push(o);}
 ok(res.every(o=>o.hold>.98),ko+': 8방향 모두 왼손도 자루를 쥔 채 달림',res.map((o,i)=>[DIR[i],r2(o.hold)]));
 ok(res.every(o=>o.L<=base.L+.03&&o.R<=base.R+.03&&o.miss<.02),ko+': 두 손이 자루에서 벌어지지 않음(정상 값 +3cm 안, 팔이 모자라지 않음)',{L:r3(max(...res.map(o=>o.L))),R:r3(max(...res.map(o=>o.R))),miss:r3(max(...res.map(o=>o.miss)))});
 ok(res.every(o=>o.gap[0]>.09&&o.gap[1]<.34),ko+': 오른손은 날밑 쪽, 왼손은 자루 끝 쪽(두 손 사이 9~34cm)',[r3(min(...res.map(o=>o.gap[0]))),r3(max(...res.map(o=>o.gap[1])))]);
 ok(res.every(o=>o.head>.15),ko+': 칼날이 머리를 파고들지 않음(머리 가운데에서 15cm 넘게)',r3(min(...res.map(o=>o.head))));
 ok(res.every(o=>o.face>.085),ko+': 칼날이 얼굴 앞을 가리지 않음(화면에서 8.5cm 넘게)',res.map((o,i)=>[DIR[i],r2(o.face)]));
 ok(res.every(o=>o.see>.50&&o.seeMin>.36),ko+': 어느 쪽으로 달려도 대검이 몸에 가려 사라지지 않음(보이는 길이 평균 50%, 가장 짧을 때 36% 넘게)',res.map((o,i)=>[DIR[i],r2(o.see),r2(o.seeMin)]));
 ok(res.every(o=>o.tip[0]>1.35),ko+': 칼끝이 어깨 위에 있음(바닥이나 다리에 끌리지 않음)',r2(min(...res.map(o=>o.tip[0]))));
 ok(res.every(o=>o.wag<14&&o.tip[1]-o.tip[0]>.03),ko+': 무거운 검이 걸음마다 묵직하게만 흔들림(방향 14도 안, 칼끝 3cm 넘게)',[r2(max(...res.map(o=>o.wag))),r2(min(...res.map(o=>o.tip[1]-o.tip[0])))]);
 if(v===V)w.res=res;}
// 오른쪽·왼쪽 짝: 어느 쪽을 봐도 비슷하게 읽힌다
{const a=w.res[3],z=w.res[7];ok(abs(a.see-z.see)<.35,'오른쪽 달리기와 왼쪽 달리기에서 대검이 보이는 길이가 비슷함(차이 35% 안)',[r2(a.see),r2(z.see)]);}
// ② 좌우로 자꾸 꺾기, 멈췄다 다시 달리기
{const E=YAW(3),W=YAW(7),sc=[[0,{...go(E),snap:1}],[.9,go(W)],[1.6,go(E)],[2.0,go(W)],[2.3,go(E)],[2.9,{moving:false}],[3.4,go(W)],[3.9,{moving:false}],[4.1,go(E)]];for(const [ko,dt] of [['60fps',1/60],['20fps',1/20]]){let hold=1,L=0,H=0,tip=9,hd=9,miss=0,snap=0,p=null;play(sc,5,(t,r)=>{if(t<.5)return;hold=min(hold,r.hold());L=max(L,hand(r,'L').d);H=max(H,hand(r,'R').d);miss=max(miss,r.arms[0].miss||0);const a=[0,0,0],z=[0,0,0];r.blade(a,.10);r.blade(z,1.40);tip=min(tip,z[1]);hd=min(hd,segd(head(r),a,z)[0]);},dt);
  ok(hold>.98&&L<=base.L+.05&&H<=base.R+.05&&miss<.03,'좌우로 자꾸 꺾고 멈췄다 달려도 두 손이 자루를 놓지 않음 '+ko,{hold:r2(hold),L:r3(L),R:r3(H),miss:r3(miss)});ok(tip>.9&&hd>.13,'꺾는 동안 칼날이 바닥으로 떨어지거나 머리를 지나가지 않음 '+ko,{tip:r2(tip),head:r2(hd)});}}
// ③ 한 손으로 늘어뜨리고 쉬다가 달리기 시작
{let at=null,L=9;play([[0,{calm:true}],[2.5,go(YAW(3))]],3.6,(t,r)=>{if(t>2.5&&at===null&&r.state.kind==='run'&&r.hold()>.98)at=t-2.5;if(t>3.1)L=hand(r,'L').d;});ok(at!==null&&at<.40&&L<=base.L+.03,'쉬다가 달리면 0.4초 안에 왼손이 자루를 잡음',{at:at&&r2(at),L:r3(L)});}
// ④ 달리며 베기·기술 뒤에도 두 손 달리기로 돌아옴
{let hold=1,L=0;play([[0,{...go(YAW(3)),snap:1}],[.8,{attack:{id:1,lead:.1,cd:.69}}],[2.4,{skill:{id:1,name:'Q'}}]],5,(t,r)=>{if(r.state.kind!=='run'||r.state.since<.5)return;hold=min(hold,r.hold());L=max(L,hand(r,'L').d);});ok(hold>.98&&L<=base.L+.04,'달리며 베거나 기술을 쓴 뒤에도 두 손 달리기로 돌아옴',{hold:r2(hold),L:r3(L)});}
// ⑤ 달리는 다리는 그대로: 발이 땅에서 미끄러지지 않고 박자·빠르기가 같음
{const c=m.clips.run;ok(abs(c.T-.59)<1e-6&&c.n===35&&c.cyc&&abs(V-6.74)<1e-6,'달리기 박자와 빠르기는 그대로',[c.T,c.n,V]);let slip=0,prev=null;play([[0,{...go(0),snap:1}]],3,(t,r)=>{const f=r.feet.map(f=>{const q=[0,0,0],o=[0,0,0];RIG.math.rot(q,0,r.GQ,f.i*4,f.ball,0);for(let k=0;k<3;k++)q[k]+=r.GP[f.i*3+k];r.toWorld(o,0,q,0);return[...o,f.mode];});if(prev&&t>.6)f.forEach((a,i)=>{const z=prev[i];if(a[3]==='down'&&z[3]==='down')slip=max(slip,hypot(a[0]-z[0],a[2]-z[2]));});prev=f;});ok(slip<.01,'디딘 발이 미끄러지지 않음',r3(slip));}
// ⑥ 다른 동작은 한 칸도 바뀌지 않음(이미 심사를 통과한 베기·기술). 12-25 R1611: 쓰러짐(Death)만 눕는 동작으로 새로 만들어 그 값 하나를 다시 적음. 12-26 R2571: 슬레이어 W 를 일부러 더 크게 다시 짜서 그 값 하나를 다시 적음. 12-26 R2589: 대검이 몸을 뚫던 calm·Guard·Dash 를 다시 구워 그 값 셋을 다시 적음
{const want=JSON.parse(fs.readFileSync(path.join(__dirname,'other-clips.json'),'utf8')),sha=c=>crypto.createHash('sha256').update(Buffer.from(m.data.buffer,m.data.byteOffset+c.at*m.stride*2,(c.n+1)*m.stride*2)).digest('hex').slice(0,16),bad=Object.entries(want).filter(([k,h])=>!m.clips[k]||sha(m.clips[k])!==h).map(x=>x[0]);ok(Object.keys(want).length===14&&bad.length===0,'달리기와 새로 만든 R(세 바퀴, r1608-spin-check) 말고 다른 동작 14개는 그대로',bad);}
console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
