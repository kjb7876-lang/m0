'use strict';
// R4152 라우렌 이어 치기의 셋째 획: 둘째와 셋째 사이(.67~.80초)에 몸이 한 바퀴 돌며 적에게 등을 보였다. 이제 적을 본 채 창을 뒤로 넘겨 내리찍는다.
//  화면은 그리지 않고 실제 뼈대 코드로 잰다. 고치기 전 값은 WAS=1 로 한 번 적은 was.json(고치기 전 동작 파일)
const fs=require('fs'),path=require('path'),S=require('../r1610/sim.cjs'),{hypot,max,min,abs,round,atan2,sin,cos,PI}=Math;let n=0,bad=0;const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,v===undefined?'':JSON.stringify(v));};
const FILE=process.env.MOTION||path.join(__dirname,'../../runtime-text/assets/r1600/lauren-motion.bin'),raw=fs.readFileSync(FILE),k0=raw.readUInt32LE(4),H=JSON.parse(raw.subarray(8,8+k0)),m=S.RIG.readMotion(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length)),WF=path.join(__dirname,'was.json'),CD=.54,D=180/PI;
const hash=k=>{const h=H.clips[k],s=H.stride*2;let v=2166136261;for(let i=8+k0+h.at*s;i<8+k0+(h.at+h.n+1)*s;i++)v=Math.imul(v^raw[i],16777619)>>>0;return v;};
// 정면(+z)에 선 적을 치는 라우렌. strokes 번 누르고 T 초까지. walk = 앞으로 달리며 친다
function play({fps=120,cd=CD,strokes=5,T,walk=false,lead=.16}={}){const r=S.RIG.create(m.def,m,S.HE.lauren.body||{}),I={x:0,y:0,z:0,yaw:0,moving:walk,vel:walk?[0,1]:[0,0],view:[0,.57,.82],calm:false},G=b=>[0,1,2].map(a=>r.GP[r.ix[b]*3+a]),yaw=b=>{const q=r.GQ,i=r.ix[b]*4,[x,y,z,w]=[q[i],q[i+1],q[i+2],q[i+3]];return atan2(2*(x*z+w*y),1-2*(x*x+y*y))*D;};
 for(let i=0;i<fps/2;i++)r.step(1/fps,I);const rest={P:yaw('Pelvis'),H:yaw('Head')},rows=[],N=round((T||strokes*cd+.6)*fps);let k=0,cum=0,p=null;
 for(let i=0;i<N;i++){const t=i/fps;if(k<strokes&&t>=k*cd-1e-9)I.attack={id:++k,lead,cd};if(walk)I.z+=m.speed/fps;r.step(1/fps,I);const R=G('Weapon_Socket_R'),L=G('Weapon_Socket_L'),W=G('Weapon'),up=(i=>{const [x,y,z,w]=[0,1,2,3].map(k=>r.GQ[i+k]);return[2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)];})(r.ix.Weapon*4),y=yaw('Pelvis');if(p!==null)cum+=(y-p+540)%360-180;p=y;
  rows.push({t:(i+1)/fps,R,L,머리:G('Head'),골반:G('Pelvis'),tip:W.map((x,a)=>x+1.09*up[a]),y,yh:yaw('Head'),cum});}return rows;}
const at=(r,t)=>r.reduce((a,x)=>abs(x.t-t)<abs(a.t-t)?x:a),v=(r,k,a,b)=>{let o=0;for(let i=1;i<r.length;i++)if(r[i].t>a&&r[i].t<=b)o=max(o,hypot(...r[i][k].map((x,j)=>x-r[i-1][k][j]))/(r[i].t-r[i-1].t));return +o.toFixed(2);},len=(r,k,a,b)=>{let o=0;for(let i=1;i<r.length;i++)if(r[i].t>a&&r[i].t<=b)o+=hypot(...r[i][k].map((x,j)=>x-r[i-1][k][j]));return +o.toFixed(2);};
const back=(r,k='y')=>+max(...r.map(x=>abs(x[k]))).toFixed(0),spun=r=>+(max(...r.map(x=>x.cum))-min(...r.map(x=>x.cum))).toFixed(0),r2=a=>a.map(x=>+x.toFixed(3));
// 내리긋기 전 창끝이 가장 높은 곳 [높이, 때]
const peak=r=>{let hi=-9,t=0;for(const x of r)if(x.t>1.35*CD&&x.t<2*CD+.13&&x.tip[1]>hi){hi=x.tip[1];t=x.t;}return[hi,t];};
// 창끝이 등 뒤로 가장 멀리 간 때(닿기 전 .2초 안). 획의 길이는 여기서 닿을 때까지만 센다: 그 앞은 몸이 돌며 끌고 온 길이라 획이 아니다
const rear=r=>r.filter(x=>x.t>2*CD-.04&&x.t<2*CD+.15).reduce((a,x)=>x.tip[2]<a.tip[2]?x:a).t;
const A=play(),hits=[0,1,2,3,4].map(k=>k*CD+.16),now={hit:hits.map(t=>{const x=at(A,t);return{tip:r2(x.tip),P:r2(x.골반)};}),power:{len:len(A,'tip',rear(A),2*CD+.16),v:v(A,'tip',2*CD+.05,2*CD+.18)},head:v(A,'머리',0,5*CD),n:Object.fromEntries(Object.entries(H.clips).map(([k,h])=>[k,h.n])),T:Object.fromEntries(Object.entries(H.clips).map(([k,h])=>[k,h.T])),hash:Object.fromEntries(Object.keys(H.clips).filter(k=>!/^(chain|Rec\d)$/.test(k)).map(k=>[k,hash(k)])),bytes:raw.length};
if(process.env.WAS){fs.writeFileSync(WF,JSON.stringify(now));process.exit(0);}
const was=JSON.parse(fs.readFileSync(WF,'utf8'));
ok(back(A)<=100,'① 다섯 번 이어 치는 동안 골반이 적에게 등을 보이지 않는다(정면에서 100도 안)',back(A));ok(back(A,'yh')<=75,'① 얼굴은 내내 적 쪽을 본다(75도 안)',back(A,'yh'));ok(spun(A)<=200,'① 몸이 한쪽으로 한 바퀴 돌지 않는다(골반이 오간 폭 200도 안)',spun(A));
for(const cd of [.30,.34,.42])for(const fps of [30,60]){const r=play({cd,fps});ok(back(r)<=100&&spun(r)<=200,`② 간격 ${cd}초, 초당 ${fps}장에서도 같다(가장 돌아선 각, 오간 폭)`,[back(r),spun(r)]);}
for(const k of [1,2,3,4,5]){const r=play({strokes:k,fps:60,T:k*CD+1});ok(back(r)<=100&&spun(r)<=200,`② ${k}번째에서 멈추고 돌아올 때도 같다`,[back(r),spun(r)]);}
{const r=play({walk:true,fps:60});ok(back(r)<=100&&spun(r)<=200,'② 달리며 쳐도 같다',[back(r),spun(r)]);}
{const b=at(A,2*CD+.16),o=was.hit[2],q=hypot(...b.tip.map((x,a)=>x-o.tip[a]))*100;ok(b.tip[2]>=o.tip[2]-.08&&abs(b.tip[0])<=abs(o.tip[0])+.08&&b.tip[1]>=.3&&b.tip[1]<=1.2,'③ 셋째 획이 닿는 순간 창끝은 예전만큼 앞에, 몸 높이에 있다(지금, 예전, cm)',[r2(b.tip),o.tip,+q.toFixed(1)]);
 ok(now.power.len>=was.power.len*.9,'③ 셋째 획에서 등 뒤에서부터 닿을 때까지 창끝이 지나는 길이는 예전의 90% 넘게',[now.power.len,was.power.len]);ok(now.power.v>=was.power.v*.9,'③ 셋째 획의 가장 빠른 때는 예전의 90% 넘게',[now.power.v,was.power.v]);}
{const [hi,t]=peak(A);ok(hi>=2.0&&t<2*CD+.13,'③ 내리찍기 전에 창끝이 머리 위(2m 넘게)로 올라간다',[+hi.toFixed(2),+t.toFixed(2)]);}
[0,1,3,4].forEach(k=>{const b=at(A,hits[k]),d=max(...b.tip.map((x,a)=>abs(x-was.hit[k].tip[a])),...b.골반.map((x,a)=>abs(x-was.hit[k].P[a])))*100;ok(d<=1.5,`④ ${k+1}번째 획이 닿는 순간 창끝과 골반은 예전 자리(cm)`,+d.toFixed(2));});
ok(now.head<=max(was.head,5),'④ 머리가 예전보다 휙 움직이지 않는다(초속 m)',[now.head,was.head]);
{const mv=Object.keys(was.hash).filter(k=>hash(k)!==was.hash[k]);ok(!mv.length&&Object.keys(was.hash).length>=9,'⑤ 다른 동작은 한 값도 안 바뀜',mv);ok(JSON.stringify([now.n,now.T])===JSON.stringify([was.n,was.T]),'⑤ 동작의 가짓수와 길이는 그대로');}
console.log(JSON.stringify({n,fail:bad}));process.exit(bad?1:0);
