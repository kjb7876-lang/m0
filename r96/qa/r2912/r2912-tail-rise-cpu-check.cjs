// R2912 화면 아래로 달려 나갈 때 꽁지머리가 정수리 위로 토끼 귀나 뿔처럼 솟지 않는지: 화면은 그리지 않는다
//  ① 카메라 35도에서 본 정수리 위 높이(다섯 가지 움직임 × 초당 60·30·20장). 뒤로 수평하게 날린 머리는 위에서 내려다보면 머리 위로 솟은 것으로 보인다
//  ② 그래도 머리채는 뒤로 날린다(가운데 마디의 기울기), 한 장면에 튀지 않는다
//  ③ 서서 치고 기술을 쓸 때는 한 값도 그대로(rise 를 뺀 뼈대와 견줌) ④ 나머지 영웅의 뼈와 머리는 한 값도 그대로(was.json 은 고치기 전에 적은 지문)
//  ⑤ 네온의 머리채에서 뼈대와 멀리 떨어진 가닥이 없다(모델)
//  고치기 전: SRC=<예전 client-source> node … → fail-first.txt.  WAS=1 이면 was.json 을 적는다.  뒤에 영웅 이름을 적으면 그 영웅만(rest = 나머지)
//  R2917(12-26, 사용자가 시킨 새 총 드는 자세): rest 의 기억사수 값만 다시 적음(달리기 자세와 멈출 때 몸을 거두는 빠르기)
const fs=require('fs'),path=require('path'),S=require('../r1610/sim.cjs'),{RIG,HE}=S,F=path.join(__dirname,'was.json'),{PI,sin,cos,min,max,abs,hypot,round}=Math,D=180/PI,EL=35/D;let n=0,bad=0;
const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,v===undefined?'':JSON.stringify(v));},r1=x=>round(x*10)/10,mean=a=>a.reduce((x,y)=>x+y,0)/max(1,a.length);
const MOVES={'왼쪽을 보다 아래로 달려 나감':[[0,0,PI/2],[1,1,0]],'서 있다 아래로 달려 나감':[[0,0,0],[1,1,0]],'위로 달리다 아래로 돌아섬':[[0,1,PI],[1.4,1,0]],'옆으로 달리다 아래로 꺾음':[[0,1,PI/2],[1.4,1,0]],'아래로 달리다 멈춤':[[0,1,0],[1.4,0,0]]};
const wrap=a=>Math.atan2(sin(a),cos(a)),TURN={walk:30,rest:14},tails=M=>M.def.names.map((q,i)=>[q,i]).filter(x=>/^Tail_\d+$/.test(x[0])).map(x=>x[1]);
function run(id,ev,fps,each,body=HE[id].body||{}){const M=S.load(id),R=RIG.create(M.def,M,body),I={x:0,y:0,z:0,yaw:ev[0][2]||0,moving:false,vel:[0,0],view:[0,.574,.819]},last=ev[ev.length-1][0],a=1-Math.exp(-14/fps);let vx=0,vz=0,k=0,goal=I.yaw,yv=0;for(let f=0;f<(last+.9)*fps;f++){const t=f/fps;while(k<ev.length&&ev[k][0]<=t+1e-9){I.moving=!!ev[k][1];if(ev[k][2]!==undefined)goal=ev[k][2];if(ev[k][3])Object.assign(I,ev[k][3]);k++;}const g=I.moving?M.speed:0,w=I.moving?TURN.walk:TURN.rest,e=Math.exp(-w/fps),x=wrap(I.yaw-goal),q=(yv+w*x)/fps;yv=(yv-w*q)*e;I.yaw=goal+(x+q)*e;vx+=(sin(goal)*g-vx)*a;vz+=(cos(goal)*g-vz)*a;I.x+=vx/fps;I.z+=vz/fps;I.vel=[vx,vz];R.step(1/fps,I);each(R,t,t-last,I);}}
// GP 는 몸 기준 → 몸이 도는 만큼 돌려 화면(카메라는 +z 쪽, 35도 위)에서 정수리보다 위로 나온 높이(m)
const high=(R,I,T)=>{const c=cos(I.yaw),s=sin(I.yaw),h=R.ix.Head*3,at=i=>[R.GP[i+1],-R.GP[i]*s+R.GP[i+2]*c],H=at(h);return max(...T.map(i=>{const p=at(i*3);return (p[0]-H[0]-.20)*cos(EL)-(p[1]-H[1])*sin(EL);}));};
const tilt=(R,T,j)=>{const a=T[j-1]*3,b=T[j]*3,d=[0,1,2].map(k=>R.GP[b+k]-R.GP[a+k]);return Math.acos(max(-1,min(1,-d[1]/hypot(...d))))*D;};
const step=id=>{const T=tails(S.load(id)),z=T[T.length-1]*3;let m=0;for(const ev of Object.values(MOVES)){let q=null;run(id,ev,60,(R,t,s,I)=>{const h=R.ix.Head*3,d=[0,1,2].map(k=>R.GP[z+k]-R.GP[h+k]),c=cos(I.yaw),w=sin(I.yaw),p=[d[0]*c+d[2]*w,d[1],-d[0]*w+d[2]*c];/* 몸이 도는 몫은 뺀다: 땅에서 본 자리 */if(q&&s>=0)m=max(m,hypot(...p.map((v,k)=>v-q[k])));q=p;});}return m;};
const fnv=(h,v)=>Math.imul(h^v,16777619)>>>0,print=id=>{let h=2166136261;run(id,[[0,0,0],[.3,1,.6],[1,0],[1.3,0,0,{attack:{id:1,lead:.16,cd:.42}}],[1.72,0,0,{attack:{id:2,lead:.16,cd:.42}}],[2.3,0,0,{skill:{id:1,name:'W'}}]],60,R=>{for(let i=0;i<R.GP.length;i++)h=fnv(h,round(R.GP[i]*1e5)|0);});return h;};
const KO={neon:'네온',hunter:'헌터',lauren:'라우렌',michaela:'미카엘라',seoha:'윤서하'},FIX=['neon','hunter','lauren'],ONE=process.argv.slice(2),rest=Object.keys(HE).filter(id=>!FIX.includes(id)&&!['michaela','seoha'].includes(id));
if(process.env.WAS){fs.writeFileSync(F,JSON.stringify({rest:Object.fromEntries(rest.map(id=>[id,print(id)])),step:Object.fromEntries(FIX.map(id=>[id,+step(id).toFixed(4)]))})+'\n');console.log('적음');return;}
const was=JSON.parse(fs.readFileSync(F));
for(const [id,ko] of Object.entries(KO)){if(ONE.length&&!ONE.includes(id))continue;const T=tails(S.load(id));
 for(const [what,ev] of Object.entries(MOVES)){const out=[];for(const fps of [60,30,20]){let m=-9;run(id,ev,fps,(R,t,s,I)=>{if(s>=0)m=max(m,high(R,I,T));});out.push([fps,r1(m*100)]);}ok(out.every(o=>o[1]<=18),`① ${ko} ${what}: 꽁지머리가 정수리 위로 18cm 넘게 솟지 않는다 [초당 장, cm]`,out);}
 if(!FIX.includes(id))continue;
 {const all=[];run(id,[[0,1,PI/2]],60,(R,t,s)=>{if(s>.4)for(let j=2;j<T.length;j++)all.push(tilt(R,T,j));});ok(mean(all)>=30,`② ${ko}: 달리는 동안 머리채가 뒤로 날린다(고르게 30도 넘게)`,r1(mean(all)));const m=step(id);ok(m<=was.step[id]*1.02,`② ${ko}: 머리 끝이 한 장면(1/60초)에 가는 거리가 고치기 전보다 늘지 않는다(m)`,[+m.toFixed(3),was.step[id]]);}
 {const b={...(HE[id].body||{})},c={...(b.mane||{})};delete c.rise;const old={...b,mane:c},same=ev=>{const A=[],B=[];run(id,ev,60,R=>A.push(Float64Array.from(R.GP)));run(id,ev,60,R=>B.push(Float64Array.from(R.GP)),old);return A.every((p,i)=>p.every((v,k)=>v===B[i][k]));},hit=k=>[k*.42+.5,0,0,{attack:{id:k+1,lead:.16,cd:.42}}];
  ok(!!HE[id].body?.mane?.rise&&same([[0,0,0],...[0,1,2,3,4].map(hit)])&&['Q','W','E','R'].every(q=>same([[0,0,0],[.5,0,0,{skill:{id:1,name:q}}]])),`③ ${ko}: 서서 치고 기술을 쓸 때의 뼈와 머리는 한 값도 그대로`);}}
if(!ONE.length||ONE.includes('rest')){const d=rest.filter(id=>print(id)!==was.rest[id]);ok(!d.length,'④ 슬레이어, 페르소나, 기억사수, EGO 의 뼈와 머리는 한 값도 그대로',d);}
// ⑤ 모델: 꽁지머리에서 가닥 하나가 뼈대 선과 20cm 떨어져 있으면, 머리가 날릴 때 그 가닥만 머리 위로 더듬이처럼 선다(GLB=<모델 폴더> 로 예전 모델도 잴 수 있다)
(async()=>{if(!ONE.length||ONE.includes('neon')){const B=await require('../r2902/body.cjs').load('neon',process.env.GLB),T=tails(B.M),w=i=>{let s=0;for(let e=0;e<4;e++)if(T.includes(B.JT[i*4+e]))s+=B.WT[i*4+e];return s/255;},far=[];
 await B.pose([[0,{moving:false}]],[0],(V,R)=>{const P=T.map(j=>[0,1,2].map(k=>R.GP[j*3+k]));for(let i=0;i<B.NV;i++){if(w(i)<.6)continue;let m=9;for(let j=0;j<P.length-1;j++){const u=P[j+1].map((v,k)=>v-P[j][k]),q=[0,1,2].map(k=>V[i*3+k]-P[j][k]),l=max(0,min(1,(q[0]*u[0]+q[1]*u[1]+q[2]*u[2])/(u[0]**2+u[1]**2+u[2]**2)));m=min(m,hypot(...q.map((v,k)=>v-u[k]*l)));}far.push(m);}});
 ok(far.length>1500&&max(...far)<=.13,'⑤ 네온: 꽁지머리의 어떤 가닥도 머리채 뼈대에서 13cm 넘게 떨어지지 않는다(m)',[far.length,+max(...far).toFixed(3)]);}
console.log(JSON.stringify({n,fail:bad}));process.exit(bad?1:0);})();
