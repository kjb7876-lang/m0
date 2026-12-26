// R2906 기억사수의 왼손: 총을 쏠 때 손목이 부러진 듯 꺾이지 않고, 달릴 때는 손가락이 총몸을 감싸 앞에서 보인다 — 계산 회귀(Node, 그래픽 없음)
//  사용자(12-26) "기억사수정면등 영웅들 품질 확연히 떨어지는것도 품질올려줘". R2588 이 팔꿈치를 제 옆구리로 옮기면서 넷째 발(총구가 솟는 센 발)의 왼손목이 113도까지 꺾였고, 달릴 때 왼손이 총몸 뒤에 다 가려 소매가 잘린 듯 보였다
//  node r96/qa/r2906/r2906-gunner-hand-cpu-check.cjs   (MOT=<예전 gunner-motion.bin> 이면 그 동작으로 → fail-first.txt.  --record 면 was.json 을 적는다)
//  총, 오른손, 머리, 골반, 발이 예전 그대로인지와 왼팔이 총을 안 뚫는지는 qa/r2588 이 본다
const fs=require('fs'),path=require('path'),{load,S}=require('../r2902/body.cjs'),{max,min,hypot,acos,abs}=Math,FILE=process.env.MOT||path.join(__dirname,'../../runtime-text/assets/r1600/gunner-motion.bin'),WAS=path.join(__dirname,'was.json');let n=0,bad=0;
const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,v===undefined?'':JSON.stringify(v));},r1=x=>Math.round(x*10)/10,D=180/Math.PI,buf=fs.readFileSync(FILE);S.load=()=>S.RIG.readMotion(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length));
const rot=(q,v)=>{const [x,y,z,w]=q,t=[2*(y*v[2]-z*v[1]),2*(z*v[0]-x*v[2]),2*(x*v[1]-y*v[0])];return[v[0]+w*t[0]+y*t[2]-z*t[1],v[1]+w*t[1]+z*t[0]-x*t[2],v[2]+w*t[2]+x*t[1]-y*t[0]];},sub=(a,b)=>a.map((v,i)=>v-b[i]),ang=(a,b)=>acos(max(-1,min(1,a.reduce((s,v,i)=>s+v*b[i],0)/hypot(...a)/hypot(...b))))*D;
const L=.012,shots=(k,cd)=>[[0,{calm:false}],...Array.from({length:k},(_,i)=>[.5+i*cd,{attack:{id:i+1,lead:L,cd}}])],skill=s=>[[0,{calm:false}],[.5,{skill:{id:1,name:s}}]],F=1/60;
// [이름, 사건, 처음, 끝]. 쏘는 사이는 게임의 .5초와 가장 빠를 때 .4초, 달리다 바로 쏘기, 뛰며 쏘기
const CASES=[['여섯 발(.5초)',shots(6,.5),.5,4],['여섯 발(.4초)',shots(6,.4),.5,3.3],['Q',skill('Q'),.5,2],['W',skill('W'),.5,1.7],['E',skill('E'),.5,1.8],['R',skill('R'),.5,2.1],['달리기',[[0,{calm:false}],[.5,{moving:true}]],.5,2],['쉬기',[[0,{calm:true}]],.2,2],['달려와 바로 쏘기',[[0,{calm:false}],[.3,{moving:true}],[1,{moving:false}],[1.02,{attack:{id:1,lead:L,cd:.5}}],[1.52,{attack:{id:2,lead:L,cd:.5}}]],.9,2.1],['뛰며 쏘기',[[0,{calm:false}],[.3,{moving:true}],...Array.from({length:6},(_,i)=>[1+i*.5,{attack:{id:i+1,lead:L,cd:.5}}])],1,4]];
const hash=()=>{const k=buf.readUInt32LE(4),H=JSON.parse(buf.subarray(8,8+k)),s=H.stride*2,o={};for(const c in H.clips){const h=H.clips[c];let v=2166136261;for(let i=8+k+h.at*s;i<8+k+(h.at+h.n+1)*s;i++)v=Math.imul(v^buf[i],16777619)>>>0;o[c]=v;}return o;},NEW=['chain','run','E','R','Rec3','Rec4','Rec5'];
if(process.argv[2]==='--record'){fs.writeFileSync(WAS,JSON.stringify(hash()));console.log('적음');process.exit(0);}
(async()=>{const B=await load('gunner'),ix=b=>B.nm.indexOf(b);
 const film=(ev,a,b)=>{const T=[],o=[];for(let t=a;t<=b;t+=F)T.push(+t.toFixed(4));B.pose(ev,T,(V,rig,t)=>{const P=b=>[0,1,2].map(k=>rig.GP[ix(b)*3+k]),Q=b=>[0,1,2,3].map(k=>rig.GQ[ix(b)*4+k]),q=Q('Weapon'),iq=[-q[0],-q[1],-q[2],q[3]],w=P('Weapon');
   const e=P('Forearm_L'),h=P('Weapon_Socket_L');o.push({t,bend:ang(sub(h,e),sub(P('Middle1_L'),h)),fq:Q('Forearm_L'),tip:['Index2_L','Middle2_L','Ring2_L'].map(b=>rot(iq,sub(P(b),w))),hand:rot(iq,sub(h,w))});});return o;};
 let old=new Set();
 for(const [k,ev,a,b] of CASES){const f=film(ev,a,b),w=f.reduce((x,y)=>y.bend>x.bend?y:x);ok(w.bend<=84,`① ${k}: 왼손목이 84도 넘게 꺾이지 않는다 [가장 큰 각, 그때 s]`,[r1(w.bend),+(w.t-.5).toFixed(2)]);
  let t={d:0};for(let i=1;i<f.length;i++){const p=f[i-1].fq,q=f[i].fq,d=2*acos(min(1,abs(p[0]*q[0]+p[1]*q[1]+p[2]*q[2]+p[3]*q[3])))*D;if(d>t.d)t={d,t:f[i].t};}ok(t.d<=60,`② ${k}: 왼 아래팔이 한 장면에 60도 넘게 돌지 않는다`,[r1(t.d),+(t.t||0).toFixed(2)]);
  if(/발|^E$|^R$/.test(k)){let s=0;for(let i=1;i<f.length;i++)s=max(s,hypot(...sub(f[i].hand,f[i-1].hand))/F);ok(s<=2.6,`③ ${k}: 왼손이 총몸 위에서 튀지 않고 미끄러진다(m/s)`,r1(s));}
  if(k==='달리기'){const z=f.filter(x=>x.t>1.2);for(const [i,nm] of['집게','가운데','약'].entries())ok(max(...z.map(x=>x.tip[i][2]))<=.005,`④ 달리기: ${nm}손가락 마디가 총몸 아래를 지나 앞쪽(오른쪽)으로 넘어와 보인다(cm, 가운데에서 왼쪽이 +)`,r1(max(...z.map(x=>x.tip[i][2]))*100));}}
 const now=hash(),was=JSON.parse(fs.readFileSync(WAS));for(const c in was)if(!NEW.includes(c)&&now[c]!==was[c])old.add(c);ok(!old.size&&Object.keys(was).length===Object.keys(now).length,'⑤ 다시 굽지 않은 동작 열하나는 한 값도 안 바뀌었다',[...old]);
 console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);})();
