// R2575 출발·멈춤·뒤돌기의 무게: 갑자기 멈추면 앞발로 버티며 몸이 뒤로 젖혀지고, 떠날 때는 앞으로 쏟아지고, 뒤돌 때는 낮게 버티며 새 쪽으로 눕는다.
// 견줄 값은 고치기 전 코드로 적어 둔다: SRC=<예전 client-source> R2575_KEEP=1 node …  →  before.json
//  기억사수 줄은 R2900 에서 달리는 자세를 새로 짜며 같은 예전 코드(R2575 앞)에 새 동작 파일을 넣어 다시 적었다. 서기·이어 치기·기술·맞기·쓰러짐 값은 그대로다.
//  기억사수 줄은 R2588 에서 왼팔을, R2906 에서 왼손을 고치며 같은 방법으로 다시 적었다(다른 여덟 영웅은 다시 적어도 한 값도 안 달라짐).
//  라우렌·네온 줄은 R2905 에서 창 자루를 옆구리로 옮기며 같은 방법으로(예전 코드에 새 동작 파일) 다시 적었다(다른 일곱 영웅은 다시 적어도 한 값도 안 달라짐).
//  슬레이어 줄은 R2589 에서 대검의 날을 고쳐 쥐는 규칙과 쉬기·막기·점멸 동작을 고치며, 예전 코드(R2575 앞)에 그 규칙과 새 동작 파일만 넣어 다시 적었다(다른 여덟 영웅은 다시 적어도 한 값도 안 달라짐).
//  헌터 줄은 R2587 에서 쉬는 자세와 달리는 자세의 활 든 팔을 고치며 같은 방법으로(예전 코드에 새 동작 파일) 다시 적었다. 서기·이어 치기·기술·맞기·쓰러짐 값은 그대로다.
//  기억사수 줄은 R2917(12-26, 사용자가 시킨 새 총 드는 자세) 에서 같은 방법으로(예전 코드에 새 동작 파일) 다시 적었다. 두 손 2.5cm 한도는 그대로다.
//  12-28 R3104: 라우렌의 궁극기를 다시 짜서 라우렌 줄을 예전 코드에 새 동작 파일만 넣어 다시 적음. 한도는 그대로
//  헌터 줄은 R3100(12-26, 쉬거나 달리다가 쏘는 첫 화살이 시위를 안 당긴 채 나가던 버그) 과 R3101(오른 손목) 에서 예전 코드에 그 규칙과 새 동작 파일만 넣어 다시 적었다(다른 여덟 영웅은 다시 적어도 한 값도 안 달라짐). 한도는 그대로다.
const fs=require('fs'),path=require('path'),S=require('../r1610/sim.cjs'),{hypot,abs,min,max,atan2,PI,sin,cos,round}=Math,D=180/PI,F=path.join(__dirname,'before.json'),KEEP=process.env.R2575_KEEP;
const NAME={slayer:'슬레이어',seoha:'윤서하',neon:'네온',michaela:'미카엘라',lauren:'라우렌',hunter:'헌터',persona:'페르소나',ego:'EGO',gunner:'기억사수'},IDS=Object.keys(NAME);
let n=0,bad=0;const ok=(c,t,v)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+t+(v===undefined?'':' '+JSON.stringify(v)));};
const go=(a,v=1)=>({moving:true,vel:[sin(a)*v,cos(a)*v],yaw:a}),T0=1.3,at=(rows,t)=>rows.reduce((a,b)=>abs(b.t-t)<abs(a.t-t)?b:a),P=(r,j)=>[r.p[j*3],r.p[j*3+1],r.p[j*3+2]];
// 가슴 숙임(도): dir 쪽이 +. sim 의 p 는 세계 방향으로 돌려 둔 몸 기준 값
const lean=(r,dir=0)=>{const a=P(r,0),b=P(r,1);return atan2((b[0]-a[0])*sin(dir)+(b[2]-a[2])*cos(dir),b[1]-a[1])*D;},hip=r=>P(r,0)[1]*100;
const MOVE={stop:[[.3,go(0)],[T0,{moving:false}]],start:[[T0,go(0)]],turn:[[.3,go(0)],[T0,go(PI)]],side:[[.3,go(0)],[T0,go(PI/2)]]};
const span=(rows,a,b,f,g)=>rows.filter(r=>r.t>=T0+a-1e-6&&r.t<=T0+b+1e-6).map(f).reduce((x,y)=>g(x,y));
const same=(id,m)=>{/* 출발·멈춤·뒤돌기가 없는 줄거리: 한 비트도 바뀌면 안 된다 */const cd=S.interval(id),L=S.lead(id),A=(i,t)=>[t,{attack:{id:i,lead:L,cd}}],o={};
 o['서기']=S.play(id,m,[],1.2);o['이어 치기']=S.play(id,m,[0,1,2,3,4].map(i=>A(i+1,.4+i*cd)),.4+cd*6);o['기술']=S.play(id,m,['Q','W','E','R'].filter(k=>m.clips[k]).map((k,i)=>[.4+i*1.5,{skill:{id:i+1,name:k}}]),6.4);o['맞기·막기']=S.play(id,m,[[.4,{hurt:{id:1,dx:0,dz:-1}}],[1,{guard:true}],[1.6,{guard:false}]],2.2);o['쓰러짐']=S.play(id,m,[[.4,{dead:true}]],1.6);
 // 기술·공격을 하며 이미 달리던 몸은 그것이 끝날 때 떠나는 힘을 또 받지 않는다(몸째 도는 기술과 획은 끝나야 '달리기'로 넘어가서, 벌써 제 빠르기인 몸이 한 번 더 앞으로 쏟아졌다. qa/r1818 이 자동 검사에서 잡음)
 for(const k of ['Q','W','E','R'])if(m.clips[k])o['달리며 '+k]=S.play(id,m,[[.4,{skill:{id:1,name:k}}],[.45,go(0)]],2.2);o['달리며 이어 치기']=S.play(id,m,[...[0,1,2,3,4,5,6,7].map(i=>A(i+1,.4+i*cd)),[.45,go(0)]],.4+cd*9);
 return Object.fromEntries(Object.entries(o).map(([k,r])=>[k,require('crypto').createHash('sha256').update(Buffer.concat(r.map(x=>Buffer.concat([Buffer.from(x.p.buffer,x.p.byteOffset,x.p.byteLength),...x.q.map(q=>Buffer.from(Float64Array.from(q).buffer))])))).digest('hex').slice(0,16)]));};
// 초당 24·60·144장에서 가장 젖힌 정도
const byFps=(id,m)=>[24,60,144].map(fps=>{const r=S.play(id,m,MOVE.stop,2.3,fps),e=lean(r.at(-1));return +(e-r.filter(x=>x.t>=T0&&x.t<=T0+.22).map(x=>lean(x)).reduce((a,b)=>min(a,b))).toFixed(1);});
// 옛 자세 표(r1602~r1605·r2061)와 같은 줄거리: 서기 .5초 → 달리기 1초 → 멈춤 → 한 번 치기 → R. 40장면마다 몸뼈 열셋의 값(옷자락·머리카락은 앞선 흔들림이 남아 달라지므로 뺀다)
const BONE=['Pelvis','Spine_Low','Spine_Chest','Neck','Head','Arm_L','Forearm_L','Arm_R','Forearm_R','Thigh_L','Shin_L','Thigh_R','Shin_R'];
const table=(id,m)=>{const r=S.RIG.create(m.def,m,S.HE[id].body||{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]},o=[];for(let i=0;i<240;i++){if(i===30){I.moving=true;I.vel=[0,m.speed];}if(i===90)I.moving=false;if(i===110)I.attack={id:1,lead:m.hit,cd:m.stroke};if(i===170)I.skill={id:1,name:'R'};if(I.moving)I.z+=m.speed/60;r.step(1/60,I);if(i%40===39)o.push(BONE.flatMap(b=>[0,1,2,3].map(j=>+r.LQ[r.ix[b]*4+j].toFixed(4))));}return o;};
const shape=(id,m)=>{const o={};for(const k in MOVE)o[k]=S.play(id,m,MOVE[k],2.3).filter(r=>r.t>=T0-1/60-1e-6).map(r=>[+lean(r,k==='turn'?PI:k==='side'?PI/2:0).toFixed(2),+hip(r).toFixed(2)]);
 const cd=S.interval(id),L=S.lead(id),hands=ev=>{const r=at(S.play(id,m,ev,2.4,120),ev.at(-1)[0]+L);return[5,6].flatMap(j=>P(r,j).map(v=>+(v*100).toFixed(2)));};
 o.cut={'멈추며 바로 치기':hands([[.3,go(0)],[T0,{moving:false,attack:{id:1,lead:L,cd}}]]),'멈추고 0.06초 뒤 치기':hands([[.3,go(0)],[T0,{moving:false}],[T0+.06,{attack:{id:1,lead:L,cd}}]]),'멈추고 0.12초 뒤 치기':hands([[.3,go(0)],[T0,{moving:false}],[T0+.12,{attack:{id:1,lead:L,cd}}]])};
 o.slip=Object.fromEntries(Object.keys(MOVE).map(k=>[k,+S.drag(S.play(id,m,MOVE[k],2.3),T0-.05,2.3).v.toFixed(2)]));o.fps=byFps(id,m);o.table=table(id,m);o.same=same(id,m);return o;};
if(KEEP){const o={};for(const id of IDS)o[id]=shape(id,S.load(id));fs.writeFileSync(F,JSON.stringify(o));console.log('적음',F);process.exit(0);}
const WAS=JSON.parse(fs.readFileSync(F,'utf8'));
for(const id of process.argv[2]&&process.argv[2]!=='-'?process.argv[2].split(','):IDS){const m=S.load(id),N=NAME[id]+' ',was=WAS[id],now=shape(id,m),bow=id==='gunner'||id==='hunter';
 const pk=(o,k,j,g,a=0,b=.20)=>o[k].slice(1).filter((_,i)=>i/60>=a-1e-6&&i/60<=b+1e-6).map(v=>v[j]).reduce((x,y)=>g(x,y)),rest=k=>now[k].at(-1);
 // ① 멈춤
 {const back=pk(now,'stop',0,min),r=rest('stop');ok(back<=r[0]-8.5&&back>=r[0]-20,N+'갑자기 멈추면 0.2초 안에 몸이 선 자세보다 8.5~20도 뒤로 젖혀져 버틴다',{'가장 젖힘':back,'선 자세':r[0],'고치기 전':pk(was,'stop',0,min)});
  const low=pk(now,'stop',1,min);ok(r[1]-low>=7&&r[1]-low<=16,N+'멈출 때 무릎을 굽혀 7~16cm 낮아진다',{'낮아짐':+(r[1]-low).toFixed(1),'고치기 전':+(was.stop.at(-1)[1]-pk(was,'stop',1,min)).toFixed(1)});
  const d=now.stop.slice(-12).map((v,i)=>max(abs(v[0]-was.stop.at(i-12)[0]),abs(v[1]-was.stop.at(i-12)[1])));ok(max(...d)<.6,N+'0.8초 뒤에는 예전에 서던 자세로 돌아와 있다(0.6도·cm 안)',+max(...d).toFixed(2));}
 // ② 출발
 {const f=pk(now,'start',0,max,0,.12),w=pk(was,'start',0,max,0,.12);ok(f-w>=6&&f-w<=16,N+'떠날 때 0.12초 안에 가는 쪽으로 6~16도 더 쏟아진다',{'지금':f,'고치기 전':w});}
 // ③ 뒤돌기
 {const f=pk(now,'turn',0,max,.03,.15),w=pk(was,'turn',0,max,.03,.15);ok(f-w>=5,N+'뒤돌 때 0.15초 안에 새 쪽으로 5도 넘게 더 눕는다',{'지금':f,'고치기 전':w});const a=pk(now,'turn',1,min,.03,.20),b=pk(was,'turn',1,min,.03,.20);ok(b-a>=2.5&&b-a<=13,N+'뒤돌 때 2.5~13cm 더 낮게 버틴다',+(b-a).toFixed(1));}
 // ④ 발
 for(const k in MOVE)ok(now.slip[k]<=max(5,was.slip[k]+.4),N+({stop:'멈춤',start:'출발',turn:'뒤돌기',side:'옆으로 꺾기'})[k]+': 디딘 발이 더 끌리지 않는다(cm)',[was.slip[k],now.slip[k]]);
 {let w=0,fl=0;for(const fps of [24,60,144])for(const k in MOVE)for(const r of S.play(id,m,MOVE[k],2.0,fps))if(r.t>1.25)for(const f of r.foot)fl=min(fl,f[1]);ok(fl>-.03,N+'발이 땅을 3cm 넘게 뚫지 않는다(초당 24·60·144장)',+(fl*100).toFixed(1));}
 // ⑤ 치는 맛은 그대로: 멈추며 치거나 멈춘 바로 뒤에 쳐도 닿는 순간의 손은 고치기 전 자리
 {const o=Object.keys(now.cut).map(k=>[0,3].map(i=>hypot(...[0,1,2].map(j=>now.cut[k][i+j]-was.cut[k][i+j]))));ok(max(...o.flat())<=2.5,N+'멈추며 치거나 멈춘 0.06·0.12초 뒤에 쳐도 닿는 순간 두 손이 고치기 전 자리에서 2.5cm 안',o.map(v=>v.map(x=>+x.toFixed(1))));}
 // ⑥ 안 튀고, 장면 수가 달라도 비슷하다
 {const v=now.fps,b=was.fps,sp=a=>+(max(...a)-min(...a)).toFixed(1);ok(sp(v)<=max(3,sp(b)),N+'초당 24·60·144장에서 젖힘이 3도 안으로 같다(고치기 전에 벌써 더 벌어져 있던 영웅은 그보다 나빠지지 않는다)',{'지금':v,'고치기 전':b});}
 {const names=['Pelvis','Spine_Low','Spine_Chest','Head'],w={};for(const k in MOVE){const r=S.play(id,m,MOVE[k],2.3);const t=S.turn(r,60,names,T0,2.3);w[k]=+t.v.toFixed(1);}ok(max(w.stop,w.start)<=14,N+'몸통 마디가 한 장면에 14도 넘게 돌지 않는다(멈춤·출발)',w);}
 {/* 0.1초마다 가다 서다를 눌러 대도 */const ev=[];for(let i=0;i<24;i++)ev.push([.4+i*.1,i%2?{moving:false}:go(i%4?0:PI*.5)]);const r=S.play(id,m,ev,3.2);const L=r.map(x=>hypot(P(x,1)[0]-P(x,0)[0],P(x,1)[2]-P(x,0)[2])/(P(x,1)[1]-P(x,0)[1])),lo=min(...r.map(hip));ok(max(...L)<Math.tan(38/D)&&lo>50&&r.every(x=>x.p.every(Number.isFinite)),N+'0.1초마다 가다 서다를 눌러도 38도 넘게 눕거나 주저앉지 않는다',[+(Math.atan(max(...L))*D).toFixed(1),+lo.toFixed(1)]);}
 {/* 점멸은 무게가 아니다 */const a=S.play(id,m,[[.5,{jump:[3,3],skill:{id:1,name:'Dash'}}]],1.4),b=at(a,.6);ok(abs(lean(b))<60&&Number.isFinite(lean(b)),N+'점멸 뒤에도 성함',+lean(b).toFixed(1));}
 {/* 무게는 그때뿐이다: 옛 자세 표의 여섯 순간 가운데 떠난 뒤 0.17초 말고는 몸뼈가 예전 그대로 */const d=now.table.map((q,i)=>+max(...BONE.map((_,k)=>{const w=was.table[i];const e=z=>hypot(...[0,1,2,3].map(j=>q[k*4+j]-z*w[k*4+j]));return 4*Math.asin(min(e(1),e(-1))/2)*D;})).toFixed(2));ok(d[0]>2&&max(...d.slice(1))<=.5,N+'떠난 뒤 0.17초에만 다르고, 0.8초 달린 뒤·멈춘 뒤 치기·R 은 몸뼈가 예전과 0.5도 안',d);}
 {/* 느린 화면(초당 15장): 창끝·총구의 빛은 한 장면 앞을 내다보고 그린다(forecast). 떠나고 멈춘 뒤에도, 어느 쪽을 보든 목이 내다본 자리에 온다 */let far=0,sum=0,c=0;for(const a of [0,PI*.75,-PI/2]){const r=S.RIG.create(m.def,m,S.HE[id].body||{}),I={x:0,y:0,z:0,yaw:a,moving:false,vel:[0,0],view:[.612,.5,.612]},dt=1/15,V=m.speed,nk=r.ix.Neck;for(let i=0;i<40;i++){I.moving=i>=8&&i<24;I.vel=I.moving?[sin(a),cos(a)]:[0,0];if(I.moving){I.x+=sin(a)*V*dt;I.z+=cos(a)*V*dt;}const f=r.forecast(dt,nk,[0,0,0]);r.step(dt,I);if(i>8&&i<13||i>24&&i<34){const d=hypot(...f.map((v,k)=>v-r.GP[nk*3+k]))*100;far=max(far,d);sum+=d;c++;}}}ok(far<=4.5&&sum/c<=1.8,N+'초당 15장에서 한 장면 앞을 내다본 목 자리가 실제와 맞는다 [가장 먼 cm, 평균 cm]',[+far.toFixed(1),+(sum/c).toFixed(1)]);}
 // ⑦ 출발·멈춤이 없으면 한 비트도 안 바뀐다
 {const d=Object.keys(now.same).filter(k=>was.same[k]!==now.same[k]);ok(!d.length,N+'서기·이어 치기·기술·맞기·막기·쓰러짐, 달리며 쓰는 기술과 공격은 한 비트도 안 바뀜',d);}
}
console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);
