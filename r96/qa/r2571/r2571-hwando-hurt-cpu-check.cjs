'use strict';
// R2571 환도가 맞을 때 온몸이 받는가(다른 아홉 영웅과 같은 크기로). node r96/qa/r2571/r2571-hwando-hurt-cpu-check.cjs   실제 몸(R1583)과 실제 덧씌우기를 게임 순서로 돌려 뼈로 잰다. HURT_SRC=폴더 로 예전 동작 파일을 넣어 견준다
process.env.HWANDO_BODY='r1583';
const path=require('path'),{stage,FILES,SRC}=require('../r1580/stage.cjs'),NEW='hwando-motion-r1581.js',ALL=[...FILES,process.env.HURT_SRC?path.relative(path.dirname(SRC(NEW)),path.resolve(process.env.HURT_SRC,NEW)):NEW],D=180/Math.PI;
let n=0,fail=0;const ok=(c,m,v)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+m+(v===undefined?'':' '+JSON.stringify(v)));},r=v=>+v.toFixed(3),sub=(a,b)=>a.map((v,i)=>v-b[i]),len=a=>Math.hypot(...a),max=a=>a.reduce((x,y)=>Math.max(x,y),-Infinity);
const J=['Pelvis','Spine_Chest','Head_Hood','Weapon_SocketHand_L','Sole_L','Sole_R'];
async function play(sec,fn,hz=60){const S=await stage({files:ALL}),F=[],N=Math.round(sec*hz);for(let i=0;i<N;i++){S.step(1/hz,fn(i,hz)||{},(s,k)=>{if(k)return;const f={J:{},x:s.player.x,y:s.player.y};for(const j of J)f.J[j]=s.pos(j);f.J.grip=s.pos(s.model.getObjectByName('r1313-hwando-weapon'));f.J.tip=s.pos('BladeTip');const q=s.bone('Spine_Chest').getWorldQuaternion(new s.T.Quaternion());f.q=q;F.push(f);});}return F;}
const chest=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.q.dot(b.q))))*D,rel=(f,j)=>sub(f.J[j],f.J.Spine_Chest),flat=v=>Math.hypot(v[0],v[2]);
(async()=>{const Q=await play(2.2,i=>i<30?{move:[4,0]}:{})/* 안 맞은 같은 시간: 멈춘 뒤 자세가 가라앉는 몫을 뺀다 */;const DIR={앞:[1,0],뒤:[-1,0],왼쪽:[0,-1],오른쪽:[0,1]};
 for(const nm in DIR){const d=DIR[nm],G=await play(2.2,i=>i<30?{move:[4,0]}:i===70?{hurt:{x:d[0]*1.2,y:d[1]*1.2,damage:12}}:{}),o=G[68],L=G.slice(70,92);
  ok(max(L.map(f=>chest(f,o)))>=24,nm+'에서 맞음: 가슴이 24도 넘게 꺾인다',r(max(L.map(f=>chest(f,o)))));
  ok(max(L.map(f=>len(sub(f.J.tip,o.J.tip))))>=.34,nm+'에서 맞음: 칼끝이 34cm 넘게 휘둘린다',r(max(L.map(f=>len(sub(f.J.tip,o.J.tip))))));
  ok(max(L.map(f=>max(['Sole_L','Sole_R'].map(k=>flat(sub(f.J[k],o.J[k]))))))>=.10,nm+'에서 맞음(체력의 12%): 한 발이 물러서며 버틴다(m)',r(max(L.map(f=>max(['Sole_L','Sole_R'].map(k=>flat(sub(f.J[k],o.J[k]))))))));
  ok(len(sub(G[73].J.Head_Hood,o.J.Head_Hood))>=.05,nm+'에서 맞음: .05초 만에 머리가 5cm 넘게 밀린다',r(len(sub(G[73].J.Head_Hood,o.J.Head_Hood))));
  ok(max(['Pelvis','Head_Hood','tip'].map(k=>len(sub(G[124].J[k],Q[124].J[k]))))<=.05,nm+'에서 맞음: .9초 뒤에는 제자리(m)',r(max(['Pelvis','Head_Hood','tip'].map(k=>len(sub(G[124].J[k],Q[124].J[k]))))));}
 {const s=async q=>{const G=await play(1.6,i=>i===60?{hurt:{x:1.2,y:0,damage:q}}:{});return max(G.slice(60,80).map(f=>len(sub(f.J.Head_Hood,G[58].J.Head_Hood))));},a=[await s(2),await s(12),await s(25)];ok(a[0]<a[1]*.85&&a[1]<a[2]&&a[2]<=.42,'작은 피해보다 큰 피해가 크다(체력의 2·12·25%, 머리 m, 42cm 안)',a.map(r));}
 {const G=await play(3.3,i=>i>=60&&i%18===0&&i<150?{hurt:{x:1.2,y:0,damage:12}}:{}),v=G.slice(60).map(f=>len(sub(f.J.Pelvis,G[58].J.Pelvis)));ok(max(v)<=.2&&v[v.length-1]<=.045/* 발은 한 뼘 안이면 디딘 대로 둔다 */,'이어 맞아도 쌓이지 않고 돌아온다(m)',[r(max(v)),r(v[v.length-1])]);}
 {const v=[];for(const hz of [24,60,144]){const G=await play(1.8,(i,h)=>i===h?{hurt:{x:1.2,y:0,damage:12}}:{},hz),k=Math.round(hz*.10);v.push(max(G.slice(hz,hz+Math.round(hz*.35)).map(f=>len(sub(f.J.Head_Hood,G[hz-2].J.Head_Hood)))));}ok(max(v)<=1.15*-max(v.map(x=>-x)),'초당 24·60·144장면에서 같은 크기(머리 m, 15% 안)',v.map(r));}
 console.log(fail?`실패 ${fail}/${n}`:`통과 ${n}/${n}`);process.exit(fail?1:0);})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1);});
