// R1608 슬레이어 R: 제자리에서 세 바퀴 돌며 벤다 — 계산 회귀(Node, 그래픽 없음).
//  사용자 12-24 요청(R 을 Q 처럼 칼을 돌리며 휘두르고, 그때마다 모든 방향으로 검기가 3번 연속 나감).
//  이펙트 쪽(R1812)이 .32, .66, 1.02초에 검기를 내보내므로 칼끝이 그 순간 정면을 지나야 한다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),{hypot,max,min,abs,PI}=Math,HIT=[.32,.66,1.02];
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const w={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Error,Array,Float32Array,Float64Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder};w.window=w;
for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(path.join(R,'client-source',f),'utf8'),w);const RIG=w.__STORYWORLD_HERO_RIG_R1600__,LOOK=w.__STORYWORLD_HERO_LOOK_R1600__;
const b=fs.readFileSync(path.join(R,'runtime-text/assets/r1600/slayer-motion.bin')),m=RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),V=m.speed,make=()=>RIG.create(m.def,m,LOOK.HEROES.slayer.body||{}),r2=x=>+(+x).toFixed(2),r3=x=>+(+x).toFixed(3),near=(a,t)=>a.reduce((s,x)=>abs(x-t)<abs(s-t)?x:s,99);
const hand=(r,k)=>{const a=[0,0,0],z=[0,0,0],p=[0,0,0];r.at(r.ix['Weapon_Socket_'+k],null,p);r.blade(a,0);r.blade(z,1);const u=z.map((v,i)=>v-a[i]),l=hypot(...u),d=p.map((v,i)=>v-a[i]),t=(d[0]*u[0]+d[1]*u[1]+d[2]*u[2])/l;return hypot(...d.map((v,i)=>v-u[i]/l*t));};
const segd=(p,a,z)=>{const u=z.map((v,i)=>v-a[i]),t=max(0,min(1,((p[0]-a[0])*u[0]+(p[1]-a[1])*u[1]+(p[2]-a[2])*u[2])/hypot(...u)**2));return hypot(...p.map((v,i)=>v-a[i]-u[i]*t));};
// 기술을 1초에 쓰고, 기술을 쓴 때부터의 시각으로 잰다. ex(t) 는 그 사이에 들어오는 입력.
function cast(dt,ex){const r=make(),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]},o=[];let t=-1,az=null,py=null;while(t<1.9){if(t>=-1e-9&&!I.skill)I.skill={id:1,name:'R'};ex&&t>=0&&ex(t,I);if(I.moving){I.x+=I.vel[0]*dt;I.z+=I.vel[1]*dt;}r.step(dt,I);t+=dt;
  const a=[0,0,0],z=[0,0,0],h=[0,0,0],p=[0,0,0];r.blade(a,.1);r.blade(z,1.4);r.at(r.ix.Head,null,h);h[1]+=.1;r.at(r.ix.Pelvis,null,p);
  // 칼끝의 방향(몸 가운데에서, 0 = 정면, + = 왼쪽). 한 바퀴마다 이어서 센다
  const T=[z[0]-I.x,z[2]-I.z];let A=Math.atan2(T[0],T[1])*180/PI;if(az!==null)A+=360*Math.round((az-A)/360);az=A;
  const q=[0,0,0];RIG.math.rot(q,0,r.GQ,r.ix.Pelvis*4,[0,0,1],0);let Y=Math.atan2(q[0],q[2])*180/PI;if(py!==null)Y+=360*Math.round((py-Y)/360);py=Y;
  o.push({t,az:A,reach:hypot(...T),tip:z[1],dir:z.map((v,i)=>(v-a[i])/1.3),el:Math.asin(max(-1,min(1,(z[1]-a[1])/1.3)))*180/PI,Y,off:hypot(p[0]-I.x,p[2]-I.z),py:p[1],L:hand(r,'L'),R:hand(r,'R'),hold:r.hold(),head:segd(h,a,z),kind:r.state.kind,clip:r.state.clip,bad:[...r.GP,...r.GQ].some(v=>!Number.isFinite(v)),
   feet:r.feet.map(f=>{const u=[0,0,0],v=[0,0,0];RIG.math.rot(u,0,r.GQ,f.i*4,f.ball,0);for(let k=0;k<3;k++)u[k]+=r.GP[f.i*3+k];r.toWorld(v,0,u,0);return[...v,f.mode];})});}
 return o;}
const at=(o,t)=>o.reduce((s,x)=>abs(x.t-t)<abs(s.t-t)?x:s),cross=o=>{const c=[];for(let i=1;i<o.length;i++){if(o[i].t<=0)continue;const a=o[i-1],z=o[i],k=Math.floor(z.az/360);if(z.az>a.az&&Math.floor(a.az/360)<k)c.push(a.t+(k*360-a.az)/(z.az-a.az)*(z.t-a.t));}return c;};
const S=cast(1/120),zero=at(S,0),during=S.filter(x=>x.t>.05&&x.t<1.45),base={L:0,R:0};for(const x of S.filter(x=>x.t<0&&x.t>-.7)){base.L=max(base.L,x.L);base.R=max(base.R,x.R);}
{const c=cross(S);ok(HIT.every(h=>abs(near(c,h)-h)<=.02),'칼끝이 정면을 .32 · .66 · 1.02초에 지남(±.02초)',c.map(r3));}
ok(abs(at(S,1.5).Y-zero.Y-1080)<=25,'왼쪽으로 온전히 세 바퀴 돌고 제 방향으로 돌아옴(1080도)',r2(at(S,1.5).Y-zero.Y));
{const v=[];for(let i=1;i<S.length;i++)if(S[i].t>.12&&S[i].t<1.05)v.push((S[i].az-S[i-1].az)*120);ok(min(...v)>200,'세 바퀴 내내 칼이 멈추거나 되돌아가지 않음(초당 200도 넘게)',r2(min(...v)));
 const q=t=>{const a=at(S,t-.02),z=at(S,t+.02);return(z.az-a.az)/(z.t-a.t);},mid=[.47,.86].map(q),hit=HIT.map(q);ok(hit.every(x=>x>1.5*max(...mid)),'베는 순간마다 확 빨라짐(사이보다 1.5배 넘게) — 고르게 도는 팽이가 아님',{hit:hit.map(Math.round),mid:mid.map(Math.round)});}
ok(max(...during.map(x=>x.off))<=.34,'제자리에서 돎(골반이 발판에서 34cm 안)',r2(max(...during.map(x=>x.off))));
ok(during.every(x=>x.hold>.98)&&max(...during.map(x=>x.L))<=base.L+.04&&max(...during.map(x=>x.R))<=base.R+.04,'두 손이 자루를 놓지 않음',{hold:r2(min(...during.map(x=>x.hold))),L:r3(max(...during.map(x=>x.L))),R:r3(max(...during.map(x=>x.R))),base:[r3(base.L),r3(base.R)]});
{const a=at(S,.32);ok(abs(a.el)<=14&&a.tip>.6&&a.tip<1.3,'첫 바퀴는 허리 높이로 수평',{el:r2(a.el),tip:r2(a.tip)});}
{const lo=min(...S.filter(x=>x.t>.44&&x.t<.62).map(x=>x.tip)),hi=max(...S.filter(x=>x.t>.68&&x.t<.84).map(x=>x.tip));ok(lo<.5&&hi>1.6&&at(S,.70).tip>at(S,.62).tip+.4,'둘째 바퀴는 낮은 데서 올려 벰',[r2(lo),r2(hi)]);}
{const hi=max(...S.filter(x=>x.t>.80&&x.t<.96).map(x=>x.tip)),lo=min(...S.filter(x=>x.t>1.02&&x.t<1.18).map(x=>x.tip)),p=S.filter(x=>x.t>=0&&x.t<1.5).reduce((s,x)=>x.py<s.py?x:s);ok(hi>1.6&&lo<.45,'셋째 바퀴는 높이 감아 낮게 내려 벰',[r2(hi),r2(lo)]);ok(p.t>1&&p.t<1.24&&p.py<zero.py-.15,'마지막에 가장 낮게 버팀(골반이 대기보다 15cm 넘게 낮음)',{t:r2(p.t),drop:r2(zero.py-p.py)});
 const re=HIT.map(h=>max(...S.filter(x=>abs(x.t-h)<.05).map(x=>x.reach)));ok(re[2]>=re[0]-.005&&re[2]>=re[1]-.005,'셋째 베기가 가장 넓음(칼끝까지 거리, m)',re.map(r2));}
ok(min(...during.map(x=>x.tip))>-.03,'칼끝이 바닥을 뚫지 않음',r2(min(...during.map(x=>x.tip))));ok(min(...during.map(x=>x.head))>.16,'칼날이 머리를 지나가지 않음(16cm 넘게)',r2(min(...during.map(x=>x.head))));
{const slip=[0,0],hop=[0,0];for(let i=1;i<S.length;i++)if(S[i].t>0&&S[i].t<1.5)S[i].feet.forEach((f,k)=>{const p=S[i-1].feet[k];if(f[1]<.006&&p[1]<.006)slip[k]=max(slip[k],hypot(f[0]-p[0],f[2]-p[2])*120);});for(const [k,a,z] of [[0,.12,.32],[1,.38,.62],[0,.72,1.0]])for(const x of S)if(x.t>a&&x.t<z)hop[k]=max(hop[k],x.feet[k][1]);ok(max(...slip)<.5&&max(...hop)<.03,'바닥에 닿은 발은 앞꿈치를 축으로 돌고 미끄러지거나(초당 50cm 안) 폴짝거리지 않음(3cm 안)',{slip:slip.map(r2),hop:hop.map(r3)});}
{const e=at(S,1.55),a=e.dir.reduce((s,v,i)=>s+v*zero.dir[i],0)/hypot(...e.dir)/hypot(...zero.dir),d=Math.acos(min(1,a))*180/PI;ok(d<9,'1.5초 뒤 대기 자세로 돌아옴(칼 방향 9도 안)',r2(d));}
ok(S.every(x=>!x.bad),'계산 값에 빈 값이 없음');
// 세 바퀴가 끝나기 전에 걷거나 때려도 몸이 풀리지 않음
for(const [ko,ex] of [['걸어도',(t,I)=>{if(t>.2){I.moving=true;I.vel=[0,V];}}],['때려도',(t,I)=>{if(t>.4&&!I.attack)I.attack={id:1,lead:.1,cd:.69};}],['두 번 때려도',(t,I)=>{if(t>.3&&!I.attack)I.attack={id:1,lead:.1,cd:.69};if(t>.8&&I.attack.id===1)I.attack={id:2,lead:.1,cd:.69};}]]){const o=cast(1/60,ex),c=cross(o),y=at(o,1.03).Y-at(o,0).Y;ok(HIT.every(h=>abs(near(c,h)-h)<=1/60+.012)&&abs(y-(at(S,1.03).Y-zero.Y))<12&&o.filter(x=>x.t>.05&&x.t<1.04).every(x=>x.kind==='skill'),'도는 동안 '+ko+' 세 바퀴가 풀리지 않음',{c:c.filter(x=>x<1.1).map(r3),yaw:r2(y)});}
for(const fps of [20,30]){const o=cast(1/fps),c=cross(o);ok(HIT.every(h=>abs(near(c,h)-h)<=1/fps+.012)&&abs(at(o,1.5).Y-at(o,0).Y-1080)<30,'느린 화면(초당 '+fps+'칸)에서도 세 바퀴가 그대로이고 때는 화면 한 칸 안',{c:c.map(r3),yaw:r2(at(o,1.5).Y-at(o,0).Y)});}
console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
