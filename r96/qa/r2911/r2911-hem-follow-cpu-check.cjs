// R2911 막 달려 나가거나 뒤로 돌아설 때 네온·윤서하·미카엘라의 옆자락이 판자처럼 한꺼번에 서지 않고, 위에서부터 차례로 들리며 밑단이 한 박자 늦게 휘어 따라오는지: 화면은 그리지 않는다
//  ① 판자 장면: 위 마디가 40도 넘게 들렸는데 밑단 마디와 14도도 차이 나지 않는 줄의 몫(여섯 가지 움직임 × 초당 60·30·20장)
//  ② 밑단이 늦는 만큼: 처음 .3초 동안 위 마디와 밑단 마디의 각 차이, 그리고 자락끼리 서로 다른 각으로 서는지
//  ③ 튀지 않는지, 여전히 날리는지, 서서 치고 기술을 쓸 때는 한 값도 그대로인지(lag 를 뺀 뼈대와 견줌)
//  ④ 나머지 여섯 영웅의 뼈와 천은 한 값도 그대로인지(was.json 은 고치기 전에 적은 지문)
//  고치기 전: SRC=<예전 client-source> node … → fail-first.txt.  WAS=1 이면 was.json 을 적는다.  뒤에 영웅 이름을 적으면 그 영웅만(rest = 나머지)
//  R2917(12-26, 사용자가 시킨 새 총 드는 자세): rest 의 기억사수 값만 다시 적음(달리기 자세와 멈출 때 몸을 거두는 빠르기)
const fs=require('fs'),path=require('path'),S=require('../r1610/sim.cjs'),{RIG,HE}=S,F=path.join(__dirname,'was.json'),{PI,sin,cos,min,max,abs,hypot,round,sqrt}=Math,D=180/PI;let n=0,bad=0;
const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,v===undefined?'':JSON.stringify(v));},r1=x=>round(x*10)/10,mean=a=>a.reduce((x,y)=>x+y,0)/max(1,a.length),sd=a=>{const m=mean(a);return sqrt(mean(a.map(x=>(x-m)**2)));};
const MOVES={'달리다 반대로 돌아섬':[[0,0],[1,1,0],[2,1,PI]],'달리다 옆으로 꺾음':[[0,0],[1,1,0],[2,1,PI/2]],'서 있다 뒤로 달려 나감':[[0,0],[1,1,PI]],'서 있다 앞으로 달려 나감':[[0,0],[1,1,0]],'서 있다 왼쪽으로':[[0,0],[1,1,PI/2]],'서 있다 오른쪽으로':[[0,0],[1,1,-PI/2]]};
const strands=M=>{const o={};M.def.names.forEach((q,i)=>{const m=/^(Skirt_[LR]\d)_(\d)$/.exec(q);if(m)(o[m[1]]=o[m[1]]||[])[+m[2]]=i;});return Object.values(o);};
const wrap=a=>Math.atan2(sin(a),cos(a)),TURN={walk:30,rest:14};
function run(id,ev,fps,each,body=HE[id].body||{}){const M=S.load(id),R=RIG.create(M.def,M,body),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],view:[.612,.5,.612]},last=ev[ev.length-1][0],a=1-Math.exp(-14/fps);let vx=0,vz=0,k=0,goal=0,yv=0;for(let f=0;f<(last+1.2)*fps;f++){const t=f/fps;while(k<ev.length&&ev[k][0]<=t+1e-9){I.moving=!!ev[k][1];if(ev[k][2]!==undefined)goal=ev[k][2];if(ev[k][3])Object.assign(I,ev[k][3]);k++;}const g=I.moving?M.speed:0,w=I.moving?TURN.walk:TURN.rest,e=Math.exp(-w/fps),x=wrap(I.yaw-goal),q=(yv+w*x)/fps;yv=(yv-w*q)*e;I.yaw=goal+(x+q)*e;vx+=(sin(goal)*g-vx)*a;vz+=(cos(goal)*g-vz)*a;I.x+=vx/fps;I.z+=vz/fps;I.vel=[vx,vz];R.step(1/fps,I);each(R,t,t-last,M);}}
const seg=(R,b,i)=>{const a=b[i]*3,z=b[i+1]*3,d=[0,1,2].map(k=>R.GP[z+k]-R.GP[a+k]);return Math.acos(max(-1,min(1,-d[1]/hypot(...d))))*D;},segs=(R,b)=>b.slice(1).map((_,i)=>seg(R,b,i));
const fnv=(h,v)=>Math.imul(h^v,16777619)>>>0,bare=id=>{const b={...(HE[id].body||{})};if(b.mane){b.mane={...b.mane};delete b.mane.rise;/* 꽁지머리의 천장(R2912)은 qa/r2912 가 따로 본다 */}return b;},print=id=>{let h=2166136261;run(id,[[0,0],[.3,1,.6],[1,0],[1.3,0,0,{attack:{id:1,lead:.16,cd:.42}}],[1.72,0,0,{attack:{id:2,lead:.16,cd:.42}}],[2.3,0,0,{skill:{id:1,name:'W'}}]],60,R=>{for(let i=0;i<R.GP.length;i++)h=fnv(h,round(R.GP[i]*1e5)|0);},bare(id));return h;};
const KO={neon:'네온',seoha:'윤서하',michaela:'미카엘라'},ONE=process.argv.slice(2),rest=Object.keys(HE).filter(id=>!KO[id]);
const steps=(id,body)=>{const L=strands(S.load(id));let m=0;for(const ev of Object.values(MOVES)){let q=null;run(id,ev,60,(R,t,s)=>{const c=R.ix.Pelvis*3,P=L.map(b=>[0,1,2].map(k=>R.GP[b[b.length-1]*3+k]-R.GP[c+k]));if(q&&s>=0)P.forEach((p,i)=>{m=max(m,hypot(...p.map((v,k)=>v-q[i][k])));});q=P;},body);}return m;};
if(process.env.WAS){fs.writeFileSync(F,JSON.stringify({rest:Object.fromEntries(rest.map(id=>[id,print(id)])),step:Object.fromEntries(Object.keys(KO).map(id=>[id,+steps(id).toFixed(4)]))})+'\n');console.log('적음');return;}
const was=JSON.parse(fs.readFileSync(F));
for(const [id,ko] of Object.entries(KO)){if(ONE.length&&!ONE.includes(id))continue;const L=strands(S.load(id));
 for(const [what,ev] of Object.entries(MOVES)){const out=[];for(const fps of [60,30,20]){let c=0,q=0;const d=[],u=[];run(id,ev,fps,(R,t,s)=>{if(s<0||s>.5)return;const A=L.map(b=>segs(R,b));for(const a of A){q++;if(a[0]>40&&a[0]-a[a.length-1]<14)c++;if(s<=.3)d.push(a[0]-a[a.length-1]);}if(s>=.15&&s<=.4)u.push(sd(A.map(a=>a[a.length-1])));});out.push([fps,r1(c/q*100),r1(mean(d)),r1(mean(u))]);}
  ok(out.every(o=>o[1]<=20),`① ${ko} ${what}: 판자처럼 곧게 선 줄이 20% 를 넘지 않는다 [초당 장, 몫 %]`,out.map(o=>o.slice(0,2)));
  const late=/^달리다/.test(what)?14:18;/* 이미 날리던 자락이 방향만 바꿀 때는 덜 늦다 */ok(out.every(o=>o[2]>=late&&o[3]>=2.5),`② ${ko} ${what}: 밑단이 위 마디보다 고르게 ${late}도 넘게 늦고, 자락끼리 각이 2.5도 넘게 다르다 [초당 장, 늦은 각, 자락끼리 차이]`,out.map(o=>[o[0],o[2],o[3]]));}
 {const m=steps(id);ok(m<=was.step[id]*1.02,`③ ${ko}: 자락 끝이 한 장면(1/60초)에 가는 거리가 고치기 전보다 늘지 않는다(m)`,[+m.toFixed(3),was.step[id]]);}
 {const by=L.map(()=>[]),tip=[];run(id,[[0,0],[.3,1,0]],60,(R,t,s)=>{if(s>.5)L.forEach((b,i)=>{const a=segs(R,b);by[i].push(a[a.length-1]);tip.push(a[a.length-1]);});});const w=mean(by.map(a=>max(...a)-min(...a)));ok(mean(tip)>=12&&w>=10,`③ ${ko}: 달리는 동안 밑단이 축 늘어지지 않고 뒤로 날리며(고르게 12도 넘게) 10도 넘게 너울거린다`,[r1(mean(tip)),r1(w)]);}
 {const b={...(HE[id].body||{})},c={...(b.coat||{})};delete c.lag;const old={...b,coat:c},same=ev=>{const A=[],B=[];run(id,ev,60,R=>A.push(Float64Array.from(R.GP)));run(id,ev,60,R=>B.push(Float64Array.from(R.GP)),old);return A.every((p,i)=>p.every((v,k)=>v===B[i][k]));};
  const hit=k=>[k*.42+.5,0,0,{attack:{id:k+1,lead:.16,cd:.42}}];ok(!!HE[id].body?.coat?.lag&&same([[0,0],...[0,1,2,3,4].map(hit)])&&['Q','W','E','R'].every(q=>same([[0,0],[.5,0,0,{skill:{id:1,name:q}}]])),`③ ${ko}: 서서 치고 기술을 쓸 때의 뼈와 천은 한 값도 그대로`);
  let gap=0;const A=[],B=[],ev=[[0,0],[.5,1,0],[1.6,0]];run(id,ev,60,(R,t,s)=>{if(s>1)A.push(Float64Array.from(R.GP));});run(id,ev,60,(R,t,s)=>{if(s>1)B.push(Float64Array.from(R.GP));},old);A.forEach((p,i)=>p.forEach((v,k)=>{gap=max(gap,abs(v-B[i][k]));}));ok(gap<.05,`③ ${ko}: 멈춘 지 1초면 예전과 같은 자리로 드리운다(m)`,+gap.toFixed(4));}}
if(!ONE.length||ONE.includes('rest')){const d=rest.filter(id=>print(id)!==was.rest[id]);ok(!d.length,'④ 나머지 여섯 영웅의 뼈와 천은 한 값도 그대로',d);}
console.log(JSON.stringify({n,fail:bad}));process.exit(bad?1:0);
