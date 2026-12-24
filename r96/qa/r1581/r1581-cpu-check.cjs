// R1581 환도 온몸 동작 — 완료 조건 검사(Node, GPU 없음). 실제 GLB·실제 덧씌우기를 게임 순서로 돌리고(qa/r1580/stage.cjs) 그려지는 뼈·장화 꼭짓점으로 잰다.
//  고치기 전(덧씌우기 파일이 없으면 지금 게임 그대로)에도 돌아가서, 실패 값이 곧 고치기 전 실측이다.
//  단위: 모델 m(키 약 1.75), 초, 도. 한 장면 = 1/60초.
const path=require('path'),fs=require('fs'),{stage,FILES,SRC,ROOT,SCALE,CAM,BODY}=require('../r1580/stage.cjs'),NEWBODY=BODY==='r1583';// HWANDO_BODY=r1583 이면 같은 검사를 새 몸(R1583)으로 돌린다
const NEW='hwando-motion-r1581.js',HAS=fs.existsSync(SRC(NEW)),ALL=HAS?[...FILES,NEW]:FILES,API='__STORYWORLD_HWANDO_MOTION_R1581__';
const OLD=path.join(__dirname,'../../runtime-text/assets/r1302/hwando-3d.glb'),D=180/Math.PI,HZ=60,TILE=1/SCALE;
let fail=0,n=0;const only=process.argv[2];const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const r3=x=>+x.toFixed(3),r1=x=>+x.toFixed(1),sub=(a,b)=>a.map((v,i)=>v-b[i]),len=a=>Math.hypot(...a),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),unit=a=>{const l=len(a)||1;return a.map(v=>v/l);},ang=(a,b)=>Math.acos(Math.min(1,Math.max(-1,dot(unit(a),unit(b)))))*D;
const max=a=>a.reduce((x,y)=>Math.max(x,y),-Infinity),min=a=>a.reduce((x,y)=>Math.min(x,y),Infinity),mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,span=a=>max(a)-min(a);
const JOINTS=['Pelvis','Spine_Chest','Head_Hood','Weapon_SocketHand_L','Forearm_L','Forearm_R','Sole_L','Sole_R','Shin_L','Shin_R','Thigh_L','Thigh_R','Arm_L','Arm_R'];
// 한 장면 기록: 관절(세계 m), 몸 기준 회전, 칼(손잡이·칼끝), 발목이 아니라 '밑창' 높이·닿은 꼭짓점
function snap(S,soles){const {T,group}=S,f={t:S.W.time,cut:S.W.__STORYWORLD_SWORD_COMBO_R1347__?.current('hwando')?.at??null,root:[group.position.x/SCALE,group.position.z/SCALE],P:[S.player.x/SCALE,S.player.y/SCALE],yaw:group.rotation.y,J:{},R:{}};
 for(const j of JOINTS)if(S.bone(j))f.J[j]=S.pos(j);const m=S.model.getObjectByName('r1313-hwando-weapon');f.J.grip=S.pos(m);f.J.tip=S.pos('BladeTip');
 const gi=group.getWorldQuaternion(new T.Quaternion()).invert(),v=new T.Vector3(),loc=q=>v.applyQuaternion(q).applyQuaternion(gi).toArray();
 for(const j of ['Pelvis','Spine_Chest','Head_Hood']){const q=S.bone(j).getWorldQuaternion(new T.Quaternion());v.set(0,1,0);const up=loc(q);v.set(0,0,1);f.R[j]={up,fw:loc(q)};}
 v.set(...sub(f.J.tip,f.J.grip));f.blade=unit(v.applyQuaternion(gi).toArray());
 // 몸 기준(앞 z, 왼쪽 x) 자리
 const c=Math.cos(f.yaw),s=Math.sin(f.yaw);f.L=p=>{const x=p[0]-f.root[0],z=p[2]-f.root[1];return [x*c-z*s,p[1],x*s+z*c];};
 if(soles)f.S=S.soles();f.A=S.W[API]?.soles?.()??null;return f;}
async function play(sec,fn,opt={}){const S=opt.S||await stage({files:ALL,...opt}),F=[],hz=opt.hz||HZ,N=Math.round(sec*hz);for(let i=0;i<N;i++){const inp=fn?fn(i/hz,i)||{}:{};S.step(1/hz,inp,(s,k)=>{if(k===0)F.push(snap(s,opt.soles));else F[F.length-1].again=snap(s,false);});}F.S=S;return F;}
const pitch=f=>Math.atan2(f.R.Spine_Chest.up[2],f.R.Spine_Chest.up[1])*D,roll=f=>Math.atan2(f.R.Spine_Chest.up[0],f.R.Spine_Chest.up[1])*D;// 앞으로 숙임 +, 왼쪽으로 기움 +
// 뿌리(영웅 자리)가 간 만큼을 뺀, 한 장면 사이 움직임
const move=(a,b,j)=>{const p=sub(b.J[j],a.J[j]);p[0]-=b.root[0]-a.root[0];p[2]-=b.root[1]-a.root[1];return len(p);};
// 땅에 붙은 발 = 밑창 가장 낮은 곳이 1.2cm 안. 붙은 채 이어진 두 장면에서 '가장 낮은 자리 둘레' 꼭짓점이 옆으로 간 빠르기(m/초)
function slip(F,k,hz=HZ){const out=[];let c=0;for(let i=1;i<F.length;i++){const A=F[i-1].S[k],B=F[i].S[k],V=[];for(let j=0;j<A.length;j++)if(A[j][1]<.012&&B[j][1]<.012)V.push(Math.hypot(B[j][0]-A[j][0],B[j][2]-A[j][2])*hz);if(V.length>=3){V.sort((x,y)=>x-y);out.push({i,v:V[V.length>>1]});c++;}}return out;}
const low=(f,k)=>min(f.S[k].map(p=>p[1]));
const FOE=[1.5,0];
// 이어 베기 간격(장면): 기본 .48초(HEROES.hwando.interval), 빠르기 강화 뒤 .37초. R1347 은 앞 공격이 .35초를 넘긴 뒤에만 새 공격을 받는다.
const PACE=[['기본 간격 .48초',29],['빠른 간격 .37초',22]];
const chain=(count,gap,at=40)=>(t,i)=>{const o={foe:FOE};if(i>=at&&(i-at)%gap===0&&(i-at)/gap<count)o.attack=true;return o;};
const starts=F=>{const a=[];for(let i=1;i<F.length;i++)if(F[i].cut!==null&&F[i].cut!==F[i-1].cut)a.push(i);return a;};
// 새 몸이 견줄 칼길: 타격까지는 이 몸 위에서 도는 예전 규칙(R1347)과 12도 안, 타격 뒤 멈춤은 공개된 게임(R1580 몸)이 멈춰 선 쪽과 18도 안.
//  예전 규칙은 멈출 때 칼날을 팔·보는 축에서 30도 벌리는데 어느 쪽으로 벌리는지가 몸마다 다르다. 새 몸 위에서 나온 값은 내려베기가 제 무릎 쪽, 찌르기가 26도 옆 위라서 본이 못 된다(P 참고)
const ORDER=['down','rise','thrust','sweep','chop','backsweep','lunge','wrap'],PUB=path.join(__dirname,'../../runtime-text/assets/r1580/hwando-3d.glb');let pubs=null;
const pub=async()=>pubs||(pubs=await(async()=>{const B=await play((40+8*29)/60,chain(8,29),{files:FILES,glb:PUB,passes:true}),s=starts(B),hit=Object.fromEntries(B.S.W.__STORYWORLD_SWORD_COMBO_R1347__.pure.MOVES.map(m=>[m.id,m.strike*.5])),hold=Object.fromEntries(ORDER.map((m,k)=>[m,[15,16,17].map(u=>B[s[k]+u].blade)]));
 return {held:(m,u)=>u>hit[m]-6e-4,off:(m,b)=>min(hold[m].map(x=>ang(b,x)))};})());
async function main(){
 // ── A 이어 베기 ──
 if(!only||only==='A')for(const [pace,GAP] of PACE){const say=(c,m,x)=>ok(c,pace+' '+m,x);
  const F=await play(40/60+8*GAP/60+1,chain(8,GAP),{soles:true}),B=await play(40/60+8*GAP/60+1,chain(8,GAP),{files:FILES,soles:true}),ST=starts(F),at=k=>ST[k];
  say(ST.length===8&&starts(B).every((x,i)=>x===ST[i]),'여덟 번 모두 베기가 시작됨',ST);if(ST.length!==8)continue;
  const inCut=i=>{let k=-1;while(k<7&&ST[k+1]<=i)k++;const u=k<0?-1:(i-ST[k])/60;return u>=.165&&u<=.285;};
  const step=(j,flt)=>{let m=0,w=0;for(let i=1;i<F.length;i++)if(flt(i)){const d=move(F[i-1],F[i],j);if(d>m){m=d;w=i;}}return [r3(m),w];};
  const LIM={/* 새 몸은 내려찍기에서 왼손도 칼자루를 쥔다 → 베는 동안은 칼 쥔 손(grip)과 같은 한도 */...(NEWBODY?{Weapon_SocketHand_L:[.15,.3]}:{Weapon_SocketHand_L:[.15,.2]}),Pelvis:[.035,.06],Spine_Chest:[.05,.09],Head_Hood:[.065,.11],Forearm_R:[.12,.2],grip:[.16,.3],Sole_L:[.17,.17],Sole_R:[.17,.17],Shin_L:[.11,.13],Shin_R:[.11,.13]};
  for(const j in LIM){const o=step(j,i=>!inCut(i)),c=step(j,inCut);say(o[0]<=LIM[j][0]&&c[0]<=LIM[j][1],'이어 베기 한 장면 튐 '+j+' [베기 밖, 베기 안] 한도 '+LIM[j].join('/'),[o,c]);}
  // 새 공격이 시작되는 바로 그 장면(직전 자세에서 이어져야 한다)
  {let g=0,p=0,h=0;for(let k=1;k<8;k++)for(let i=at(k);i<at(k)+2;i++){g=Math.max(g,move(F[i-1],F[i],'grip'));p=Math.max(p,move(F[i-1],F[i],'Pelvis'));h=Math.max(h,move(F[i-1],F[i],'Head_Hood'));}say(g<.12&&p<.03&&h<.05,'새 베기 첫 장면: 직전 자세에서 이어짐 [칼 쥔 손, 골반, 머리]',[r3(g),r3(p),r3(h)]);}
  // 칼길은 그대로: 베기 구간~멈춤 동안 몸 기준 칼날 방향이 지금(R1347)과 같다
  // 예전 칼날이 움츠림 자세에서 떠난 장면부터 잰다(감아베기는 .20초에 아직 움츠려 있다)
  {const H=NEWBODY?await pub():null;let w=0,k0=0,n=0,hw=0,hk='';for(let k=0;k<8;k++)for(let i=at(k)+12;i<=at(k)+17;i++){if(H&&H.held(ORDER[k],(i-at(k))/60)){const a=H.off(ORDER[k],F[i].blade);n++;if(a>hw){hw=a;hk=ORDER[k];}continue;}if(ang(B[i].blade,B[at(k)+10].blade)<1)continue;n++;const a=ang(F[i].blade,B[i].blade);if(a>w){w=a;k0=k;}}say(w<=12&&n>=46,'베기~멈춤 동안 칼날 방향이 지금 칼길과 같음(도)',[r1(w),k0]);if(H)say(hw<=18,'타격 뒤 멈춘 칼날이 공개된 게임이 멈춘 쪽과 같음(도)',[r1(hw),hk]);}
  // 타격 순간(.25초) 칼끝이 지금보다 짧게 닿지 않는다
  {const d=[];for(let k=0;k<8;k++){const i=at(k)+15;d.push(r3(F[i].L(F[i].J.tip)[2]-B[i].L(B[i].J.tip)[2]));}say(min(d)>=-.03,'타격 순간 칼끝 앞 거리: 지금보다 줄지 않음(m, 동작 8개)',d);}
  // 가장 빠른 칼끝은 .165~.285초 안(피해 .25초와 같은 순간)
  {const bad=[];for(let k=0;k<8;k++){let m=0,w=0;for(let i=at(k)+1;i<at(k)+GAP;i++){const d=len(sub(F[i].L(F[i].J.tip),F[i-1].L(F[i-1].J.tip)));if(d>m){m=d;w=(i-at(k))/60;}}if(w<.165||w>.27)bad.push([k,r3(w)]);}say(bad.length===0,'칼끝이 가장 빠른 때 = 피해가 들어가는 .25초 앞뒤',bad);}
  // 무게: 움츠림(.12초) → 타격(.25초) 골반이 앞으로 실리고 낮아진다
  {const fw=[],dr=[],st=F[30].J.Pelvis[1];for(let k=0;k<8;k++){fw.push(r3(F[at(k)+15].L(F[at(k)+15].J.Pelvis)[2]-F[at(k)+10].L(F[at(k)+10].J.Pelvis)[2]));dr.push(r3(.86-F[at(k)+15].J.Pelvis[1]));}say(min(fw)>=.12&&mean(fw)>=.16,'움츠림에서 타격까지 골반이 앞으로 실림(m)',fw);say(min(dr)>=.07&&mean(dr)>=.09,'타격 순간 골반이 낮음(m, 선 키 기준)',dr);}
  // 발: 공격마다 한 발은 들렸다가 타격 전에 디디고, 타격~멈춤 동안 두 발이 땅에 박혀 있다
  {const no=[],late=[];for(let k=0;k<8;k++){let up=0;for(let i=at(k);i<at(k)+15;i++)up=Math.max(up,low(F[i],'L'),low(F[i],'R'));if(up<.03)no.push([k,r3(up)]);for(let i=at(k)+15;i<=at(k)+17;i++)if(low(F[i],'L')>.014||low(F[i],'R')>.014){late.push(k);break;}}say(!no.length,'베기마다 발을 들어 내딛음(3cm 넘게)',no);say(!late.length,'타격~멈춤 동안 두 발이 땅에',late);
   let s=0;for(let k=0;k<8;k++)for(const q of 'LR')for(const r of slip(F.slice(at(k)+15,at(k)+19),q))s=Math.max(s,r.v);say(s<=.35,'타격~멈춤 동안 디딘 발이 안 미끄러짐(m/초)',r3(s));}
  // 멈춤(히트스톱) 동안 온몸이 선다
  {let m=0;for(let k=0;k<8;k++)for(let i=at(k)+17;i<=at(k)+17;i++)for(const j of ['Pelvis','Head_Hood','grip'])m=Math.max(m,move(F[i-1],F[i],j));say(m<=.006,'멈춤 동안 온몸이 멈춤(m/장면)',r3(m));}
  // 마지막 베기 뒤 0.7초면 대기 자세
  {const e=F.length-1,a=max(['Pelvis','Head_Hood','Sole_L','Sole_R'].map(j=>len(sub(F[e].L(F[e].J[j]),F[38].L(F[38].J[j])))));say(a<.05,'마지막 베기 뒤 대기 자세로 돌아옴(m)',r3(a));}
  let sg=0;for(let i=2;i<F.length;i++)if(low(F[i],'L')<-.02||low(F[i],'R')<-.02)sg++;say(sg===0,'발이 땅을 뚫지 않음',sg);
 }
 // ── B 달리기 ──
 if(!only||only==='B')for(const [nm,sp,lean,slipMax] of [['보통 6.47칸/초',6.47,15,.35],['777 8.74칸/초',8.74,18,.45]]){
  const F=await play(3,t=>t>.5?{move:[sp,0]}:{},{soles:true}),R=F.slice(75),v=sp*TILE;
  const s=[...slip(R,'L'),...slip(R,'R')].map(x=>x.v);ok(s.length>=8&&mean(s)<=slipMax,nm+': 디딘 발 미끄러짐 평균(m/초) 한도 '+slipMax,[r3(mean(s)),r3(max(s)),s.length]);
  ok(mean(R.map(pitch))>=lean&&mean(R.map(pitch))<=36,nm+': 몸을 앞으로 실음(도) '+lean+' 이상',r1(mean(R.map(pitch))));
  const fz=k=>R.map(f=>f.L(f.J['Sole_'+k])[2]);ok(span(fz('L'))>=.9&&span(fz('R'))>=.9,nm+': 발이 앞뒤로 .9m 넘게 뻗음',[r3(span(fz('L'))),r3(span(fz('R')))]);
  const air=R.filter(f=>low(f,'L')>.02&&low(f,'R')>.02).length/R.length;ok(air>=.12&&air<=.65,nm+': 두 발이 뜨는 순간이 있음(몫)',r3(air));
  ok(min(R.map(f=>Math.min(low(f,'L'),low(f,'R'))))>=-.02,nm+': 발이 땅을 뚫지 않음',r3(min(R.map(f=>Math.min(low(f,'L'),low(f,'R'))))));
  const knee=k=>R.map(f=>180-ang(sub(f.J['Thigh_'+k],f.J['Shin_'+k]),sub(f.J['Sole_'+k],f.J['Shin_'+k])));ok(max(knee('L'))>=85&&max(knee('R'))>=85,nm+': 뒤로 찬 발의 무릎이 접힘(도)',[r1(max(knee('L'))),r1(max(knee('R')))]);
  const hz=R.map(f=>f.L(f.J.Weapon_SocketHand_L)[2]-f.L(f.J.Spine_Chest)[2]),lz=fz('L'),mh=mean(hz),ml=mean(lz),cor=hz.reduce((a,h,i)=>a+(h-mh)*(lz[i]-ml),0)/Math.sqrt(hz.reduce((a,h)=>a+(h-mh)**2,0)*lz.reduce((a,l)=>a+(l-ml)**2,0)||1);
  ok(span(hz)>=.22&&cor<=-.3,nm+': 왼팔이 왼다리와 엇갈려 흔들림 [폭 m, 상관]',[r3(span(hz)),r3(cor)]);
  const py=R.map(f=>f.J.Pelvis[1]);ok(span(py)>=.03&&span(py)<=.1,nm+': 골반이 오르내림(m)',r3(span(py)));
  const hp=R.map(f=>Math.atan2(f.R.Head_Hood.fw[1],f.R.Head_Hood.fw[2])*D);ok(Math.abs(mean(hp))<=14&&span(hp)<=8,nm+': 머리는 앞을 봄 [평균, 흔들림](도)',[r1(mean(hp)),r1(span(hp))]);
  let jp=0;for(let i=1;i<R.length;i++)for(const j of ['Pelvis','Spine_Chest','Head_Hood'])jp=Math.max(jp,move(R[i-1],R[i],j));ok(jp<=.03,nm+': 몸통이 튀지 않음(m/장면)',r3(jp));
  const base=await play(1.6,t=>t>.5?{move:[sp,0]}:{},{files:FILES});const bd=mean(R.slice(0,60).map(f=>ang(f.blade,base[90].blade)));ok(bd<=16,nm+': 칼을 앞으로 비스듬히 든 모양 유지(도, 지금과 차이)',r1(bd));
 }
 // ── M 팔이 사람 관절 범위 ── 위팔이 가슴 기준으로 뒤로 가는 각(어깨를 뒤로 펴는 범위는 약 60도), 팔꿈치 굽힘. 넘으면 팔꿈치가 목 뒤로 솟아 혹처럼 보인다
 if(!only||only==='M'){
  const arm=(f,k)=>{const u=unit(sub(f.L(f.J['Forearm_'+k]),f.L(f.J['Arm_'+k]))),c=f.R.Spine_Chest,b=-dot(u,c.fw);return {b,a:Math.atan2(b,-dot(u,c.up))*D,drop:f.J['Arm_'+k][1]-f.J['Forearm_'+k][1],hand:f.J['Arm_'+k][1]-(f.J['Weapon_SocketHand_'+k]||f.J.grip)[1],flex:ang(sub(f.J['Forearm_'+k],f.J['Arm_'+k]),sub(f.J['Weapon_SocketHand_'+k]||f.J.grip,f.J['Forearm_'+k]))};};
  for(const [nm,sp,sw,fx] of [['걷기 2칸/초',2,[12,50],[8,85]],['걷기 3.5칸/초',3.5,[18,62],[10,115]],['달리기 6.47칸/초',6.47,[45,80],[40,135]],['달리기 9.5칸/초',9.5,[45,80],[40,135]]]){
   const R=(await play(3,t=>t>.5?{move:[sp,0]}:{})).slice(75).map(f=>arm(f,'L')),A=R.map(x=>x.a),X=R.map(x=>x.flex);
   ok(max(A)<=55&&min(A)>=-35,nm+': 왼위팔이 가슴 기준 뒤로 55도, 앞으로 35도 안',[r1(min(A)),r1(max(A))]);
   ok(min(R.map(x=>x.drop))>=.07,nm+': 왼팔꿈치가 늘 어깨보다 7cm 넘게 낮음(m)',r3(min(R.map(x=>x.drop))));
   ok(span(A)>=sw[0]&&span(A)<=sw[1],nm+': 팔 흔드는 폭이 빠르기에 맞음(도) '+sw.join('~'),r1(span(A)));
   ok(min(X)>=fx[0]&&max(X)<=fx[1],nm+': 왼팔꿈치 굽힘(도) '+fx.join('~'),[r1(min(X)),r1(max(X))]);
   // 칼 든 손의 반대쪽 손이 가슴·목 앞까지 올라오면 작은 화면에서 가슴에 달린 검은 갈고리로 보인다(2차 심사 권고) → 허리띠와 명치 사이에서 흔든다
   if(sp>5){const H=R.map(x=>x.hand);ok(min(H)>=.2,nm+': 빈 왼손이 어깨보다 20cm 넘게 아래에서 흔들림(m)',[r3(min(H)),r3(max(H))]);}}
  const run=t=>t>.4&&t<=1.3?{move:[6.47,0]}:{},CASES=[['멈춤',2.2,run],['90도 꺾기',2.2,t=>t<.4?{}:t<1.2?{move:[6.47,0]}:{move:[0,6.47]}],['뒤로 돌기',2.2,t=>t<.4?{}:t<1.2?{move:[6.47,0]}:{move:[-6.47,0]}],['달리다 베기',2.4,(t,i)=>t<.4?{}:t<1.2?{move:[6.47,0]}:{foe:FOE,attack:i===73||i===102}],...PACE.map(([n,g])=>['이어 베기 '+n,(40+8*g+50)/60,chain(8,g)]),['베다가 달리기',2.6,(t,i)=>i<98?chain(2,29)(t,i):{move:[-6.47,0]}]];
  for(const [nm,sec,fn] of CASES){const F=await play(sec,fn);for(const k of 'LR'){let w=-9,at=0;F.forEach((f,i)=>{if(i<5)return;const b=arm(f,k).b;if(b>w){w=b;at=i;}});ok(w<=.87,nm+': '+(k==='L'?'왼':'오른')+'위팔이 어깨 뒤 60도를 넘지 않음(뒤쪽 몫 .87 안)',[r3(w),at]);}}
 }
 // ── C 출발·멈춤·방향 전환 ──
 if(!only||only==='C'){
  const F=await play(3.2,t=>t>.5&&t<=1.8?{move:[6.47,0]}:{},{soles:true}),off=f=>{const c=f.J.Pelvis;return [c[0]-f.root[0],c[2]-f.root[1]];};
  const st=F.findIndex((f,i)=>i>60&&Math.hypot(f.root[0]-F[i-1].root[0],f.root[1]-F[i-1].root[1])<1e-6),o0=off(F[F.length-1]);
  const ov=max(F.slice(st,st+25).map(f=>off(f)[0]-o0[0]));ok(ov>=.06&&ov<=.24,'멈춤: 몸이 관성으로 앞으로 더 갔다 돌아옴(m)',r3(ov));
  let j=0,w='';for(let i=st;i<st+45;i++)for(const k of ['Pelvis','Spine_Chest','Head_Hood']){const d=len(sub(F[i].J[k],F[i-1].J[k]));if(i>st&&d>j){j=d;w=k+'@'+(i-st);}}ok(j<=.075,'멈춤: 한 장면에 튀지 않음(세계 m)',[r3(j),w]);
  let acc=0;for(let i=st-1;i<st+30;i++){const a=sub(sub(F[i+1].J.Pelvis,F[i].J.Pelvis),sub(F[i].J.Pelvis,F[i-1].J.Pelvis));acc=Math.max(acc,len([a[0],a[2]]));}ok(acc<=.055,'멈춤: 골반이 한 장면에 뚝 서지 않음(속도 변화 m/장면²)',r3(acc));
  const both=F.slice(st).findIndex(f=>low(f,'L')<.014&&low(f,'R')<.014&&Math.abs(f.L(f.J.Sole_L)[2]-f.L(f.J.Sole_R)[2])>.2);ok(both>=0&&both<=36,'멈춤: .6초 안에 두 발을 벌려 디딤(장면)',both);
  const ss=[...slip(F.slice(st+3,st+60),'L'),...slip(F.slice(st+3,st+60),'R')].map(x=>x.v);ok(mean(ss)<=.25,'멈춤: 디딘 발이 안 미끄러짐(m/초)',[r3(mean(ss)),r3(max(ss))]);
  const go=F.findIndex((f,i)=>i>5&&Math.hypot(f.root[0]-F[i-1].root[0],f.root[1]-F[i-1].root[1])>.02);const lag=min(F.slice(go,go+18).map(f=>off(f)[0]-off(F[go-1])[0]));ok(lag<=-.04&&lag>=-.24,'출발: 몸이 처음엔 뒤처졌다 따라감(m)',r3(lag));
  // 달리다 90도·180도
  for(const [nm,a] of [['90도',[0,6.47]],['180도',[-6.47,0]]]){const G=await play(2.4,t=>t<.4?{}:t<1.4?{move:[6.47,0]}:{move:a},{soles:true}),i0=Math.round(1.4*HZ),W=G.slice(i0-1,i0+40);
   const sl=[...slip(W,'L'),...slip(W,'R')].map(x=>x.v);ok(sl.length>4&&mean(sl)<=.6,nm+' 꺾기: 디딘 발 미끄러짐(m/초)',[r3(mean(sl)),r3(max(sl))]);
   let jj=0,ww='';for(let i=1;i<W.length;i++)for(const k of ['Pelvis','Head_Hood','Weapon_SocketHand_L','grip','Shin_L','Shin_R']){const d=len(sub(W[i].J[k],W[i-1].J[k]));if(d>jj){jj=d;ww=k+'@'+i;}}ok(jj<=.36,nm+' 꺾기: 세계에서 한 장면 튐 없음(m)',[r3(jj),ww]);
   let ac=0;for(let i=1;i<W.length-1;i++){const q=sub(sub(W[i+1].J.Pelvis,W[i].J.Pelvis),sub(W[i].J.Pelvis,W[i-1].J.Pelvis));ac=Math.max(ac,len([q[0],q[2]]));}ok(ac<=(nm==='90도'?.075:.1),nm+' 꺾기: 골반이 둥글게 돌아감(속도 변화 m/장면²)',r3(ac));
   if(nm==='90도'){const hd=max(W.slice(1,10).map(f=>{const h=Math.atan2(f.R.Head_Hood.fw[0],f.R.Head_Hood.fw[2])*D,c=Math.atan2(f.R.Pelvis.fw[0],f.R.Pelvis.fw[2])*D;return Math.abs(h-c)*(Math.sign(h)===Math.sign(Math.sin(W[20].yaw-W[0].yaw))?1:-1);}));ok(hd>=8,nm+' 꺾기: 머리가 먼저 도는 쪽을 봄(도)',r1(hd));
    const dir=Math.sign(Math.sin(W[25].yaw-W[0].yaw)),bk=max(W.slice(2,22).map(f=>roll(f)*dir));ok(bk>=5&&bk<=28,nm+' 꺾기: 안쪽으로 몸을 기울임(도)',r1(bk));}}
 }
 // ── D 대기 ──
 if(!only||only==='D'){
  const F=await play(8,null,{soles:true}),R=F.slice(90),B=await play(2,null,{files:FILES});
  const p=R.map(f=>f.J.Pelvis);ok(span(p.map(x=>x[0]))+span(p.map(x=>x[2]))+span(p.map(x=>x[1]))>=.024,'대기: 무게를 옮김(골반, m)',r3(span(p.map(x=>x[0]))+span(p.map(x=>x[2]))+span(p.map(x=>x[1]))));
  const ca=span(R.map(pitch));ok(ca>=1.2,'대기: 숨결로 가슴이 오르내림(도)',r1(ca));
  let sl=0;for(const k of 'LR'){const a=R[0].J['Sole_'+k];sl=Math.max(sl,max(R.map(f=>len(sub(f.J['Sole_'+k],a)))));}ok(sl<=.004,'대기: 두 발은 그대로(m)',r3(sl));
  const f=R[100],a=f.L(f.J.Sole_L),b=f.L(f.J.Sole_R);ok(Math.hypot(a[0]-b[0],a[2]-b[2])>=.36,'대기: 두 발을 벌린 겨눔 자세(m)',r3(Math.hypot(a[0]-b[0],a[2]-b[2])));
  const kn=['L','R'].map(k=>180-ang(sub(f.J['Thigh_'+k],f.J['Shin_'+k]),sub(f.J['Sole_'+k],f.J['Shin_'+k])));ok(min(kn)>=12,'대기: 두 무릎이 굽어 있음(도)',kn.map(r1));
  const bd=R.map(f=>ang(f.blade,B[100].blade));ok(max(bd)<=14,'대기: 칼을 앞으로 비스듬히 든 모양 유지(도, 지금과 차이)',r1(max(bd)));
  const lo=max(R.map(f=>Math.max(low(f,'L'),low(f,'R'))));ok(lo<=.01,'대기: 두 발바닥이 땅에',r3(lo));
  let j=0;for(let i=1;i<R.length;i++)for(const k of [...JOINTS,'grip'])j=Math.max(j,move(R[i-1],R[i],k));ok(j<=.006,'대기: 떨림 없음(m/장면)',r3(j));
 }
 // ── E 맞은 반응 ──
 if(!only||only==='E'){
  const DIR={앞:[1,0],뒤:[-1,0],왼쪽:[0,-1],오른쪽:[0,1]};// 영웅은 +x 를 본다(앞 = +x, 왼쪽 = −y)
  for(const nm in DIR){const d=DIR[nm],G=await play(2.2,(t,i)=>i<30?{move:[4,0]}:i===70?{hurt:{x:d[0]*1.2,y:d[1]*1.2,damage:12}}:{}),f0=G[68];
   const mv=j=>{let m=0,v=null;for(let i=70;i<88;i++){const q=sub(G[i].J[j],f0.J[j]);if(Math.hypot(q[0],q[2])>m){m=Math.hypot(q[0],q[2]);v=[q[0],q[2]];}}return [m,v];};
   const [ch,cv]=mv('Spine_Chest'),[hd]=mv('Head_Hood'),cs=cv?(-(cv[0]*d[0]+cv[1]*d[1])/Math.hypot(...cv)):0;ok(ch>=.05&&hd>=.1&&cs>=.7,nm+'에서 맞음: 맞은 반대쪽으로 밀림 [가슴 m, 머리 m, 방향 일치]',[r3(ch),r3(hd),r3(cs)]);
   let j=0,w='';for(let i=69;i<110;i++)for(const k of ['Pelvis','Spine_Chest','Head_Hood','grip']){const q=move(G[i-1],G[i],k);if(q>j){j=q;w=k+'@'+(i-70);}}ok(j<=.085,nm+'에서 맞음: 한 장면 튐 없음(m)',[r3(j),w]);
   const back=max(['Pelvis','Head_Hood'].map(k=>len(sub(G[70+42].J[k],f0.J[k]))));ok(back<=.045,nm+'에서 맞음: .7초 뒤 제자리(m)',r3(back));}
  // 이어 맞아도 쌓이지 않는다
  {const G=await play(3,(t,i)=>i>=60&&i%18===0&&i<150?{hurt:{x:1.2,y:0,damage:12}}:{});ok(max(G.slice(60).map(f=>len(sub(f.J.Pelvis,G[58].J.Pelvis))))<=.2,'이어 맞아도 몸이 자리를 벗어나지 않음(m)',r3(max(G.slice(60).map(f=>len(sub(f.J.Pelvis,G[58].J.Pelvis))))));}
  // 큰 피해가 작은 피해보다 크게
  {const pk=async dm=>{const G=await play(1.6,(t,i)=>i===60?{hurt:{x:1.2,y:0,damage:dm}}:{});return max(G.slice(60,80).map(f=>len(sub(f.J.Head_Hood,G[58].J.Head_Hood))));};const a=await pk(1),b=await pk(30);ok(b>a*1.25&&a>=.03,'큰 피해일수록 크게 [작은 피해, 큰 피해](m)',[r3(a),r3(b)]);}
  // 안 맞은 결과(무시·빗나감·막음)에는 움찔하지 않는다 — 게임이 넘친 체력을 최대치로 맞추며 체력이 줄어 보여도
  const Q=await play(1.6);for(const r of ['ignored','missed','invulnerable','parried','blocked']){const G=await play(1.6,(t,i)=>i===60?{hurt:{x:1.2,y:0,damage:30,result:r}}:{}),m=max(G.slice(58,96).map((f,i)=>max(['Head_Hood','Pelvis','grip'].map(j=>len(sub(f.J[j],Q[58+i].J[j]))))));ok(m<=.001,'맞지 않은 결과('+r+')에는 몸이 젖혀지지 않음(m)',r3(m));}
 }
 // ── G 옷자락 ── 자락 관절 여덟 개가 끄는 꼭짓점들의 평균 자리가 '골반에 굳어 붙은 옷'에서 얼마나 벗어났나(세계 m)
 const cloth=S=>{const {T,mesh}=S,sk=mesh.skeleton,g=mesh.geometry.attributes,v=new T.Vector3(),q=new T.Vector3(),L=[];for(let k=0;k<8;k++){const i=sk.bones.findIndex(b=>b.name==='Cloak_'+k);if(i<0)return null;let w=0,n=0;const c=[0,0,0];
   for(let a=0;a<g.position.count;a++)for(let j=0;j<4;j++)if(g.skinIndex.getComponent(a,j)===i){const x=g.skinWeight.getComponent(a,j);if(x>=.1){v.fromBufferAttribute(g.position,a).applyMatrix4(mesh.bindMatrix).applyMatrix4(sk.boneInverses[i]);c[0]+=v.x*x;c[1]+=v.y*x;c[2]+=v.z*x;w+=x;n++;}}
   const b=sk.bones[i];L.push({b,rest:b.quaternion.clone(),pos:b.position.clone(),at:c.map(x=>x/w),w:w/n});}
  const m=new T.Matrix4(),one=new T.Vector3(1,1,1);return ()=>{const root=S.group,yaw=root.rotation.y,hip=S.bone('Pelvis').getWorldPosition(new T.Vector3());return L.map(o=>{const a=v.fromArray(o.at).applyMatrix4(o.b.matrixWorld).toArray(),r=q.fromArray(o.at).applyMatrix4(m.compose(o.pos,o.rest,one).premultiply(o.b.parent.matrixWorld)).toArray(),d=a.map((x,i)=>(x-r[i])*o.w/SCALE),p=v.copy(o.pos).applyMatrix4(o.b.parent.matrixWorld).toArray().map(x=>x/SCALE),out=unit([r[0]-hip.x,0,r[2]-hip.z]);return {d,p,out,yaw};});};};
 // 늘어남: 삼각형 변이 쉬는 자세보다 늘어난 길이(m). R1580 검사와 같은 잣대(끝자세 한도 .1% 큰 값 9cm, 3cm 넘게 늘어난 변 1.2%)
 const stretcher=S=>{const {T,mesh}=S,g=mesh.geometry.attributes,I=mesh.geometry.index.array,N=g.position.count,X=new Float32Array(N*3),Y=new Float32Array(N*3),v=new T.Vector3(),E=[],seen=new Set();for(let t=0;t<I.length;t+=3)for(let k=0;k<3;k++){const a=I[t+k],b=I[t+(k+1)%3],q=a<b?a*1e6+b:b*1e6+a;if(!seen.has(q)){seen.add(q);E.push(a,b);}}
  const sk=mesh.skeleton,gi=new T.Matrix4(),put=(A,rest)=>{const M=sk.bones.map((b,i)=>rest?null:new T.Matrix4().multiplyMatrices(b.matrixWorld,sk.boneInverses[i])),R=new T.Matrix4().copy(sk.boneInverses[0]).invert(),u=new T.Vector3();for(let i=0;i<N;i++){v.set(0,0,0);if(rest){v.fromBufferAttribute(g.position,i).applyMatrix4(mesh.bindMatrix);}else for(let j=0;j<4;j++){const w=g.skinWeight.getComponent(i,j);if(w)v.addScaledVector(u.fromBufferAttribute(g.position,i).applyMatrix4(mesh.bindMatrix).applyMatrix4(M[g.skinIndex.getComponent(i,j)]),w);}A[i*3]=v.x;A[i*3+1]=v.y;A[i*3+2]=v.z;}};
  // 묶음 행렬이 양자화 풀기를 품고 있어 쉬는 자세는 '묶을 때의 뼈 자리'로 되살려 잰다
  const RB=sk.boneInverses.map(m=>new T.Matrix4().copy(m).invert()),pel=sk.bones.findIndex(b=>b.name==='Pelvis');for(let i=0;i<N;i++){v.fromBufferAttribute(g.position,i).applyMatrix4(mesh.bindMatrix);X[i*3]=v.x;X[i*3+1]=v.y;X[i*3+2]=v.z;}
  const unq=(()=>{const b=sk.bones[pel];const s=new T.Vector3(),q=new T.Quaternion(),t=new T.Vector3();sk.boneInverses[pel].decompose(t,q,s);return s.x;})();
  return ()=>{put(Y,false);const d=new Float32Array(E.length/2);let slab=0;for(let k=0;k<E.length;k+=2){const a=E[k]*3,b=E[k+1]*3,l0=Math.hypot(X[a]-X[b],X[a+1]-X[b+1],X[a+2]-X[b+2])*unq,l1=Math.hypot(Y[a]-Y[b],Y[a+1]-Y[b+1],Y[a+2]-Y[b+2])/SCALE,e=l1-l0;d[k/2]=e;if(e>.03)slab++;}d.sort();return {slab:slab/d.length*100,p999:d[Math.floor(d.length*.999)]};};};
 const wear=async(sec,fn,o={})=>{const S=await stage({files:ALL,...o}),look=cloth(S),F=[],hz=o.hz||HZ;for(let i=0;i<Math.round(sec*hz);i++)S.step(1/hz,fn(i/hz,i)||{},s=>{const f=snap(s,false);f.C=look();F.push(f);});return F;};
 const far=f=>max(f.C.map(c=>len(c.d))),inw=f=>max(f.C.map(c=>-dot(c.d,c.out)));
 if(!only||only==='G'){
  let deep=0,jump=0;const watch=F=>{for(let i=1;i<F.length;i++){deep=Math.max(deep,inw(F[i]));jump=Math.max(jump,max(F[i].C.map((c,k)=>len(sub(c.d,F[i-1].C[k].d)))));}};
  {const F=await wear(40/60+8*29/60+1.2,chain(8,29)),ST=starts(F),big=ST.map(a=>r3(max(F.slice(a+9,a+25).map(far))));watch(F);ok(ST.length===8&&min(big)>=.03,'베기마다 옷자락이 크게 휘날림(자락 평균 m, 동작 8개)',big);
   const cs=[];for(const a of ST)for(let i=a+11;i<=a+15;i++)F[i].C.forEach((c,k)=>{const v=sub(c.p,F[i-3].C[k].p);v[1]=0;if(len(v)>.05&&len(c.d)>.012)cs.push(-dot(unit(v),unit([c.d[0],0,c.d[2]])));});ok(cs.length>40&&mean(cs)>=.4,'베는 순간 옷자락은 몸보다 늦게 따라옴(방향 일치)',[r3(mean(cs)),cs.length]);
   const hs=ST.map(a=>r3(mean([a+16,a+17].map(i=>max(F[i].C.map((c,k)=>len(sub(c.d,F[i-1].C[k].d))))))));ok(min(hs)>=.002,'몸이 멈춘 순간(히트스톱)에도 옷자락은 이어서 흐름(m/장면)',hs);
   ok(far(F[F.length-1])<=.015,'마지막 베기 뒤 옷자락이 가라앉음(m)',r3(far(F[F.length-1])));}
  const tail=[];for(const [nm,sp] of [['보통 6.47칸/초',6.47],['777 8.74칸/초',8.74]]){const F=await wear(2.6,t=>t>.5?{move:[sp,0]}:{}),R=F.slice(80),b=mean(R.map(f=>mean([2,3,4,5].map(k=>-f.C[k].d[0]))));tail.push(b);watch(F);ok(b>=.03&&b<=.12,nm+': 뒷자락이 뒤로 끌림(m)',r3(b));ok(span(R.map(f=>far(f)))>=.008,nm+': 걸음마다 출렁임(m)',r3(span(R.map(f=>far(f)))));}
  ok(tail[1]>=tail[0]*1.05,'빨리 달릴수록 더 끌림',tail.map(r3));
  {const F=await wear(2.6,t=>t<.4?{}:t<1.2?{move:[6.47,0]}:t<1.9?{move:[-6.47,0]}:{});watch(F);const m=max(F.slice(72,96).map(far));ok(m>=.05,'뒤로 돌 때 옷자락이 크게 돌아감(m)',r3(m));ok(max(F.slice(150).map(far))<=.02,'멈춘 뒤 .6초면 가라앉음(m)',r3(max(F.slice(150).map(far))));}
  {const F=await wear(2.4,(t,i)=>i===70?{hurt:{x:1.2,y:0,damage:12}}:{});watch(F);const a=F[69].C,m=max(F.slice(70,95).map(f=>max(f.C.map((c,k)=>len(sub(c.d,a[k].d))))));ok(m>=.015,'맞으면 옷자락도 흔들림(m)',r3(m));const I=F.slice(20,69);ok(max(I.map(far))<=.015&&span(I.map(f=>f.C[3].d[0]))>=.0008,'가만히 있으면 거의 멎고 숨결처럼만 살랑임 [가장 큼, 폭](m)',[r3(max(I.map(far))),+span(I.map(f=>f.C[3].d[0])).toFixed(4)]);}
  ok(deep<=.022,'옷자락이 다리 쪽으로 파고들지 않음(안쪽으로 가장 깊은 값 m)',r3(deep));ok(jump<=.035,'옷자락이 한 장면에 튀지 않음(m)',r3(jump));
  {const c=hz=>(t,i)=>{const o={foe:FOE},k=i-Math.round(.5*hz),g=Math.round(.5*hz);if(k>=0&&k%g===0&&k/g<3)o.attack=true;if(t>2.2&&t<2.8)o.move=[6.47,0];return o;};const W={};for(const hz of [30,60,120])W[hz]=await wear(3.4,c(hz),{hz});let w=0,q='';for(const tm of [.8,1.3,1.8,2.6,3.3])for(const hz of [30,120]){const A=W[60][Math.round(tm*60)-1].C,B=W[hz][Math.round(tm*hz)-1].C;for(let k=0;k<8;k++){const d=len(sub(A[k].d,B[k].d));if(d>w){w=d;q=hz+'hz '+k+'@'+tm;}}}ok(HAS&&w<=.02,'초당 30·60·120장면에서 옷자락이 비슷함(m)',[r3(w),q]);}
  {const S=await stage({files:ALL}),st=stretcher(S);let m={slab:0,p999:0},w='';const c=chain(8,29,6);for(let i=0;i<330;i++)S.step(1/60,i<240?c(i/60,i):i<270?{move:[8.74,0]}:i<300?{move:[-8.74,0]}:{},()=>{if(i<8||i%3&&!(i<240&&[7,15].includes((i-6)%29)))return;const r=st();if(r.p999>m.p999){m=r;w=i;}});ok(m.slab<=1.2&&m.p999<=.09,'베기·달리기·뒤돌기 내내 천이 늘어나지 않음 [3cm 넘게 늘어난 변 %, .1% 큰 값 m, 장면]',[r3(m.slab),r3(m.p999),w]);}
 }
 // ── H 칼 쥔 손 ── 칼자루가 오른주먹이 감싼 구멍을 지나가나. 그려지는 손 꼭짓점으로 잰다(칼자루 둘레 24칸 가운데 4.5cm 안에서 손 안쪽 면이 마주 보는 칸의 몫, 칼자루 축과 가장 가까운 살까지 거리)
 const fist=S=>{const {T,mesh,model}=S,sk=mesh.skeleton,g=mesh.geometry.attributes,b=sk.bones.findIndex(x=>x.name==='Weapon_SocketHand_R'),fr=S.bone('Forearm_R'),hd=S.bone('Weapon_SocketHand_R'),ids=[],v=new T.Vector3(),q=new T.Quaternion();if(b<0)return null;for(let i=0;i<g.position.count;i++){let w=0;for(let j=0;j<4;j++)if(g.skinIndex.getComponent(i,j)===b)w+=g.skinWeight.getComponent(i,j);if(w>.6)ids.push(i);}
  const mt=model.getObjectByName('r1313-hwando-weapon'),rq=hd.quaternion.clone(),cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],M=new T.Matrix4();
  return ()=>{const c=mt.getWorldPosition(v).toArray(),d=unit(v.set(0,1,0).applyQuaternion(mt.getWorldQuaternion(q)).toArray()),u=unit(cr(d,Math.abs(d[0])<.8?[1,0,0]:[0,1,0])),w=cr(d,u),sec=new Array(24).fill(9),face=new Array(24).fill(0);let near=9;M.multiplyMatrices(sk.bones[b].matrixWorld,sk.boneInverses[b]).multiply(mesh.bindMatrix);
   for(const i of ids){const p=sub(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).toArray(),c).map(x=>x/SCALE);if(Math.abs(dot(p,d))>.032)continue;const x=dot(p,u),y=dot(p,w),r=Math.hypot(x,y),s=Math.floor((Math.atan2(y,x)/Math.PI+1)*12)%24;if(NEWBODY){if(r>.011&&r<sec[s]){sec[s]=r;face[s]=1;}continue;}if(r<near)near=r;if(r<sec[s]){sec[s]=r;const n=v.fromBufferAttribute(g.normal,i).transformDirection(M).toArray();face[s]=-(dot(n,u)*x+dot(n,w)*y)/r;}}
   // 손목: 아래팔에 대해 쉬는 자세에서 돌아간 각(굽힘과 비틀림으로 나눔)
   const rel=hd.quaternion.clone().multiply(rq.clone().invert()),ax=hd.position.clone().normalize(),k=ax.x*rel.x+ax.y*rel.y+ax.z*rel.z,tw=Math.abs(2*Math.atan2(k,rel.w)*D),tws=tw>180?360-tw:tw,tq=new T.Quaternion(ax.x*k,ax.y*k,ax.z*k,rel.w).normalize(),sw=rel.multiply(tq.invert());
   const kn=S.bone('Grip_R');let off=0,lean=0;if(kn){off=len(sub(kn.getWorldPosition(v).toArray(),c))/SCALE;lean=ang(v.set(0,1,0).applyQuaternion(kn.getWorldQuaternion(q)).toArray(),d);}
   return {off,lean,cover:sec.filter((r,i)=>r<.045&&face[i]>0).length/24,gap:near,bend:2*Math.acos(Math.min(1,Math.abs(sw.w)))*D,twist:tws,q:hd.getWorldQuaternion(new T.Quaternion()).premultiply(fr.getWorldQuaternion(new T.Quaternion()).invert())};};};
 const hold=async(sec,fn,passes=false)=>{const S=await stage({files:ALL,passes}),look=fist(S),F=[];for(let i=0;i<Math.round(sec*HZ);i++)S.step(1/HZ,fn(i/HZ,i)||{},s=>{const f=look();f.cut=s.W.__STORYWORLD_SWORD_COMBO_R1347__.current('hwando')?.at??null;F.push(f);});return F;};
 if(!only||only==='H'){
  const say=(nm,A)=>{if(NEWBODY)return ok(min(A.map(f=>f.cover))>=.85&&max(A.map(f=>f.off))<=.004&&max(A.map(f=>f.lean))<=12.5,nm+': 칼자루가 주먹 구멍을 지나감 [살이 두른 몫, 벌어진 자리 m, 기운 각 도]',[r3(min(A.map(f=>f.cover))),r3(max(A.map(f=>f.off))),r1(max(A.map(f=>f.lean)))]);ok(min(A.map(f=>f.cover))>=.7&&min(A.map(f=>f.gap))>=.009,nm+': 칼자루가 주먹 안을 지나감 [감싼 몫 가장 작은 값, 살까지 거리 m]',[r3(min(A.map(f=>f.cover))),r3(min(A.map(f=>f.gap)))]);};
  say('대기',(await hold(1.6,()=>({}))).slice(60));say('달리기',(await hold(2,t=>t>.3?{move:[6.47,0]}:{})).slice(60));
  // 게임은 한 화면을 세 번에 나눠 그리고, 그때 몸은 한 번에 그리는 무대보다 한 장면 앞선 칼 시계를 본다(qa/r1580/stage.cjs 의 passes) → 새 몸은 게임이 그리는 방식으로도 똑같이 잰다
  for(const [passes,as] of NEWBODY?[[true,'게임 방식 '],[false,'']]:[[false,'']]){let bend=0,twist=0,jl=0,jc=0;for(const [pace0,gap] of PACE){const pace=as+pace0,F=await hold(40/60+8*gap/60+.8,chain(8,gap),passes),ST=starts(F);ok(ST.length===8,pace+' 여덟 번 모두 베기가 시작됨',ST.length);
   say(pace+' 움츠림(.12초)',ST.map(a=>F[a+7]));say(pace+' 베는 중(.2초)',ST.map(a=>F[a+12]));say(pace+' 타격~멈춤(.25~.28초)',ST.flatMap(a=>[F[a+15],F[a+17]]));say(pace+' 다음 베기로 이어지는 중',ST.slice(0,7).flatMap(a=>[F[a+20],F[a+gap-1]]));
   for(let i=30;i<F.length;i++){bend=Math.max(bend,F[i].bend);twist=Math.max(twist,F[i].twist);let k=-1;while(k<7&&ST[k+1]<=i)k++;const u=k<0?-1:(i-ST[k])/60,j=F[i].q.angleTo(F[i-1].q)*D;if(u>=.165&&u<=.285)jc=Math.max(jc,j);else jl=Math.max(jl,j);}}
  // 위팔이 제 축으로 도는 각: 가슴에서 보아, 앞·아래·바깥으로 뻗은 팔에서 곧장 옮겨 간 자세를 0 으로 친다(안쪽·바깥쪽 돌림 모두 사람은 90도 안팎). 팔이 그 반대쪽(등 뒤 위)으로 가면 각이 정해지지 않으므로 그쪽과도 떨어져 있어야 한다. 칼 든 팔과 왼팔(칼집·두 손 내려찍기) 모두
  if(NEWBODY){const M={R:{turn:0,at:'',jump:0,ja:'',back:180,late:0,cnt:0},L:{turn:0,at:'',jump:0,ja:'',back:180,late:0,cnt:0}};for(const [pace,gap] of PACE)for(const foe of passes?[FOE,[1.06,1.06],[-1.06,1.06],[-1.06,-1.06],[1.06,-1.06]]:[FOE,[0,1.5],[-1.5,0],[0,-1.5]]){const S=await stage({files:ALL,passes}),{T}=S,ch=S.bone('Spine_Chest'),sk=S.mesh.skeleton,Q=()=>new T.Quaternion(),rest=b=>{const m=new T.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(b)]).invert(),q=Q(),p=new T.Vector3();m.decompose(p,q,new T.Vector3());return {p,q};},C=rest(ch);
    const arm=['R','L'].map(k=>{const ar=S.bone('Arm_'+k),A=rest(ar),F=rest(S.bone('Forearm_'+k)),a=F.p.clone().sub(A.p).normalize(),c=new T.Vector3(k==='R'?-.3:.3,-.6,.74).normalize();return {m:M[k],ar,A,a,c,K:Q().setFromUnitVectors(a,c),was:null};});
    const n0=40,go=chain(8,gap,n0);for(let i=0;i<n0+8*gap+40;i++)S.step(1/HZ,{...go(i/HZ,i),foe},()=>{const qc=ch.getWorldQuaternion(Q()).multiply(C.q.clone().invert()).invert(),where=()=>pace+' '+foe+' '+(i<n0?'겨눔':'베기 '+(1+Math.floor((i-n0)/gap))+':'+(i-n0)%gap);
      for(const o of arm){const m=o.m,r=qc.clone().multiply(o.ar.getWorldQuaternion(Q()).multiply(o.A.q.clone().invert())),u=o.a.clone().applyQuaternion(r),d=r.clone().multiply(Q().setFromUnitVectors(o.c,u).multiply(o.K).invert());let t=2*Math.atan2(d.x*u.x+d.y*u.y+d.z*u.z,d.w)*D;t=((t+540)%360+360)%360-180;m.back=Math.min(m.back,180-u.angleTo(o.c)*D);
       if(i>=20){m.cnt++;if(Math.abs(t)>90)m.late++;if(Math.abs(t)>m.turn){m.turn=Math.abs(t);m.at=where();}if(o.was!==null){const j=Math.abs(t-o.was);if(j>m.jump){m.jump=j;m.ja=where();}}}o.was=t;}});}
   for(const [k,n] of [['R','칼 든 팔'],['L','왼팔']]){const m=M[k];ok(m.turn<=105&&m.late/m.cnt<=.05,as+n+'의 어깨가 사람 범위 안에서 돎 [가장 많이 돈 각 도, 90도를 넘은 장면 몫]',[r1(m.turn),m.at,r3(m.late/m.cnt)]);ok(m.jump<=70,as+n+': 어깨가 한 장면에 휙 돌지 않음(도/장면)',[r1(m.jump),m.ja]);ok(m.back>=25,as+n+'이 등 뒤 위쪽으로 넘어가지 않음(도)',r1(m.back));}}
  ok(bend<=62,as+'손목이 사람 한도 안에서 굽음(도)',r1(bend));ok(twist<=48,as+'손목이 뒤틀리지 않음(도)',r1(twist));ok(jl<=16&&jc<=34,as+'손목이 한 장면에 꺾이지 않음 [베기 밖, 베기 안](도/장면)',[r1(jl),r1(jc)]);}
 }
 // ── N 칼날이 늘 보임 ── qa/r1347/r1347-browser.mjs ②③ 과 같은 값(칼날~아래팔, 칼날~보는 축, 칼끝 높이, 동작의 특징)을 게임처럼 한 화면을 세 번에 나눠 그리는 무대에서 잰다. 빠른 베기 70ms(snapWindow)만 뺀다(사용자 결정 11-27)
 // 오른주먹 자리 = 아래팔 뼈에 붙은 꼭짓점의 손끝 7cm 가운데(아래팔에 고정)
 const palm=S=>{const {T,mesh}=S,sk=mesh.skeleton,fore=S.bone('Forearm_R'),fb=sk.bones.indexOf(fore),own=sk.bones.map((b,i)=>i===fb||b.parent===fore&&/^Weapon_Socket/.test(b.name)?i:-1).filter(i=>i>=0),G=mesh.geometry.attributes,M=new T.Matrix4().multiplyMatrices(sk.boneInverses[fb],mesh.bindMatrix),v=new T.Vector3(),P=[];
  for(let i=0;i<G.position.count;i++){let w=0;for(let k=0;k<4;k++)if(own.includes(G.skinIndex.getComponent(i,k)))w+=G.skinWeight.getComponent(i,k);if(w>=.5)P.push(v.fromBufferAttribute(G.position,i).applyMatrix4(M).toArray());}
  const y=P.map(p=>p[1]).sort((a,b)=>a-b),top=y[Math.floor(y.length*.98)],Q=P.filter(p=>p[1]>=top-.07&&p[1]<=top+.02),c=new T.Vector3(...[0,1,2].map(k=>mean(Q.map(p=>p[k]))));return ()=>fore.localToWorld(v.copy(c)).toArray().map((x,i)=>(i===1?x-S.group.position.y:x)/SCALE);};
 const watch=async(sec,fn,opt={})=>{const S=await stage({files:opt.files||ALL,passes:true,...opt}),fist=palm(S),hz=opt.hz||HZ,L=[];if(opt.dir)S.player.direction=opt.dir;for(let i=0;i<Math.round(sec*hz);i++)S.step(1/hz,fn(i/hz,i)||{},s=>{const f=snap(s,false),C=s.W.__STORYWORLD_SWORD_COMBO_R1347__,c=C.inspect().last?.hwando;f.c=c&&{...c};f.fast=C.snapWindow('hwando')===true;f.fist=fist();f.b=unit(sub(f.J.tip,f.J.grip));const k=ang(f.b,CAM);f.cam=Math.min(k,180-k);f.arm=ang(sub(f.fist,f.J.Forearm_R),f.b);f.z=f.L(f.J.tip)[2];L.push(f);});L.S=S;return L;};
 // 검술 자세가 실린 장면 가운데 빠른 베기가 아닌 것
 const slow=L=>L.filter(f=>f.c?.move&&f.c.w>.05&&!f.fast),worst=L=>{const q=slow(L);return [r1(min(q.map(f=>f.arm))),r1(min(q.map(f=>f.cam))),r3(min(L.map(f=>f.J.tip[1])))];},clearOf=w=>w[0]>=30&&w[1]>=30&&w[2]>=.02;
 if(!only||only==='N'){
  // 화면에 나온 그 장면의 몸이 그 장면의 칼 시계와 맞음: 장면 수가 적어도 늦지 않는다
  for(const [hz,g] of [[60,29],[30,15],[20,9]]){const at=Math.round(.7*hz),go=(t,i)=>({foe:FOE,attack:i>=at&&(i-at)%g===0&&(i-at)/g<8}),sec=(at+8*g+.5*hz)/hz,[F,B]=await Promise.all([watch(sec,go,{hz}),watch(sec,go,{hz,files:FILES})]),H=NEWBODY?await pub():null;let w=0,k0='',n=0,hw=0,hk='';
   for(let i=0;i<F.length;i++){const c=B[i].c;if(!c?.move||!(c.w>.9)||i<at)continue;const u=c.t*.5;if(u<.215||u>.3)continue;n++;if(H&&H.held(c.move,u)){const a=H.off(c.move,F[i].blade);if(a>hw){hw=a;hk=c.move+'@'+c.t;}continue;}const a=ang(F[i].blade,B[i].blade);
    if(a>w){w=a;k0=c.move+'@'+c.t;}}
   ok(n>=8&&w<=12,'초당 '+hz+'장면: 화면에 나온 장면마다 베기~멈춤의 칼날이 지금 칼길과 같음(도)',[r1(w),k0,n]);if(H)ok(hw<=18,'초당 '+hz+'장면: 타격 뒤 멈춘 칼날이 공개된 게임이 멈춘 쪽과 같음(도)',[r1(hw),hk]);}
  // 타격 멈춤이 풀리고 다음 자세로 넘어가는 동안의 칼날이 초당 60장면 때와 같은 때 같은 자리: 장면이 드물다고 멈추기 전의 휘두름이 다시 튀어나오지 않는다
  for(const [hz,m] of [[30,2],[20,3]]){const g=.5*hz,at=.7*hz,run=(h,k)=>watch((at/hz)+8*.5+.1,(t,i)=>({foe:FOE,attack:i>=at*k&&(i-at*k)%(g*k)===0&&(i-at*k)/(g*k)<8}),{hz:h}),[A,B]=await Promise.all([run(hz,1),run(60,m)]);let w=0,k0='',n=0;
   for(let i=at;i<at+8*g;i++){const f=A[i],b=B[(i+1)*m-1],k=(i-at)%g/hz;if(!b||k<.28)continue;n++;const a=ang(f.blade,b.blade);if(a>w){w=a;k0=Math.floor((i-at)/g)+1+'번째 베기 뒤 '+r3(k)+'초';}}
   ok(n>=24&&w<=15,'초당 '+hz+'장면: 타격 멈춤 뒤의 칼날이 초당 60장면 때와 같은 자리(도)',[r1(w),k0,n]);}
  // 여덟 방향의 적에게 이어 베기: 칼날이 아래팔과 한 줄로 붙거나 점으로 보이거나 땅을 뚫지 않는다
  for(const [hz,g,nm] of [[60,29,'기본 간격'],[60,22,'빠른 간격'],[20,9,'초당 20장면']]){const A=[];for(let q=0;q<8;q++){const a=q*Math.PI/4,at=Math.round(.5*hz);A.push(watch((at+17*g)/hz,(t,i)=>({foe:[1.5*Math.cos(a),1.5*Math.sin(a)],attack:i>=at&&(i-at)%g===0}),{hz}));}const L=await Promise.all(A),W=L.map(worst),j=L.map(F=>{let m=0;for(let i=1;i<F.length;i++)if(F[i].c?.w>.05&&!F[i].fast&&!F[i-1].fast)m=Math.max(m,ang(F[i].blade,F[i-1].blade)*hz/60);return r1(m);});
   ok(W.every(clearOf),nm+' 여덟 방향: 칼날~아래팔 30도, 칼날~보는 축 30도, 칼끝 땅 위 2cm 이상 [가장 작은 값]',[0,1,2].map(k=>min(W.map(w=>w[k]))));ok(max(j)<=22,nm+' 여덟 방향: 빠른 베기 밖에서 칼날이 휙 돌지 않음(60분의 1초마다 도)',j);
   // 이어진 세 장면에서 앞 움직임을 거슬러 되돌아간 각(둘 가운데 작은 쪽)
   const b=L.map(F=>{let m=0;for(let i=2;i<F.length;i++){if([0,1,2].some(k=>F[i-k].fast||!(F[i-k].c?.w>.05)))continue;const d=sub(F[i-1].blade,F[i-2].blade),e=sub(F[i].blade,F[i-1].blade),x=Math.min(len(d),len(e));if(x>1e-6&&dot(d,e)<-.3*len(d)*len(e))m=Math.max(m,x*D);}return r1(m);});if(hz===60)ok(max(b)<=8,nm+' 여덟 방향: 이어지는 칼날이 되돌아가지 않음(도)',b);}
  // 달리다 베고, 베다 달리고, 돌아서고, 맞으며 섞인 40초(씨앗 고정)
  for(const [hz,seed] of [[60,7],[60,19],[20,31]]){let s=seed;const rnd=()=>{s=(s*48271)%2147483647;return s/2147483647;};let mv=null,foe=FOE,wait=0,cd=0;const L=await watch(40,(t,i)=>{const o={};if(--wait<=0){wait=Math.round((.15+.75*rnd())*hz);const a=Math.floor(rnd()*8)*Math.PI/4;mv=rnd()<.5?[6.47*Math.cos(a),6.47*Math.sin(a)]:null;const b=Math.floor(rnd()*8)*Math.PI/4;foe=[1.5*Math.cos(b),1.5*Math.sin(b)];}
    if(--cd<=0&&i>.5*hz){o.attack=true;cd=Math.round((.37+(rnd()<.3?.8:.12)*rnd())*hz);}if(rnd()<.6/hz)o.hurt={x:foe[0],y:foe[1],damage:12};if(mv)o.move=mv;o.foe=foe;return o;},{hz});const w=worst(L);ok(slow(L).length>=8*hz&&clearOf(w)&&L.S.W[API]?.inspect().errors===0,'달리기·베기·돌아서기·맞기가 섞인 40초(초당 '+hz+'장면, 씨앗 '+seed+'): 같은 한도 [칼-팔, 칼-보는 축, 칼끝 높이], 잰 장면',[w,slow(L).length]);}
  // 동작마다의 특징(R1347 화면 검사 ②)이 장면이 적어도 보임
  for(const [hz,g] of [[20,9],[30,15]]){const at=hz,L=await watch((at+17*g)/hz,(t,i)=>({attack:i>=at&&(i-at)%g===0}),{hz,dir:'right'}),on=L[at-1],by=id=>L.filter(f=>f.c?.move===id&&f.c.w>.2),near=(id,t)=>by(id).reduce((a,b)=>Math.abs(b.c.t-t)<Math.abs(a.c.t-t)?b:a),z=p=>f=>f.L(f.J[p])[2],sh=on.L(on.J.Arm_R);
   const th=near('thrust',.5),lu=near('lunge',.52),bl=th.L(th.J.tip).map((x,i)=>x-th.L(th.J.grip)[i]);ok(max(by('thrust').map(z('grip')))-z('grip')(on)>=.12&&bl[2]/len(bl)>=.8,'초당 '+hz+'장면 찌르기: 손을 앞으로 뻗고 칼날이 정면 [손 나간 m, 칼날 앞 성분]',[r3(max(by('thrust').map(z('grip')))-z('grip')(on)),r3(bl[2]/len(bl))]);
   const wr=by('wrap').filter(f=>f.c.t>=.15&&f.c.t<=.4),bk=min(wr.map(z('tip')));ok(bk<sh[2]-.15&&max(wr.map(f=>f.J.tip[1]))>sh[1],'초당 '+hz+'장면 감아베기: 칼끝이 머리 뒤 위로 감김 [칼끝 앞뒤 m, 있어야 할 자리]',[r3(bk),r3(sh[2]-.15)]);
   ok(lu.J.grip[1]<th.J.grip[1]-.05&&z('grip')(lu)-z('grip')(on)>=.1,'초당 '+hz+'장면 낮게 찌르기: 찌르기보다 손이 낮게 앞으로(m)',[r3(lu.J.grip[1]),r3(th.J.grip[1])]);}
 }
 // ── P 공개된 게임과 같은 쪽을 벤다 ── 예전 규칙(R1347)은 칼날이 팔이나 보는 축에 가까우면 30도 벌리는데, 어느 쪽으로 벌리는지가 몸마다 다르다. 새 몸에서 그 규칙이 낸 칼날하고만 견주면(A·N) 오른쪽을 보고 내려벨 때 칼날이 제 무릎 쪽으로 넘어간 것을 못 잡는다.
 //  → 여덟 방향에서 지금 공개된 게임(R1580 몸)의 칼날과 견준다. 벗어난 각 = 화면에서 칼날과 '영웅 → 적' 사이(칼날이 화면에서 제 길이의 3할은 넘게 보일 때)
 if(NEWBODY&&(!only||only==='P')){const SR=unit([-CAM[2],0,CAM[0]]),SU=[SR[1]*CAM[2]-SR[2]*CAM[1],SR[2]*CAM[0]-SR[0]*CAM[2],SR[0]*CAM[1]-SR[1]*CAM[0]],scr=v=>[dot(v,SR),dot(v,SU),0],worst={},reach=Array(8).fill(9);let same=0,where='',cnt=0;
  for(let q=0;q<8;q++){const a=q*Math.PI/4,to=[Math.cos(a),0,Math.sin(a)],go=(t,i)=>({foe:[1.5*to[0],1.5*to[2]],attack:i>=40&&(i-40)%29===0&&(i-40)/29<8}),sec=(40+8*29)/60,F=await play(sec,go,{passes:true}),B=await play(sec,go,{files:FILES,glb:PUB,passes:true}),sf=starts(F),sb=starts(B),e=scr(to);
   for(let k=0;k<8;k++)for(let u=12;u<=17;u++){const f=F[sf[k]+u],b=B[sb[k]+u],mv=f?.mv||k;if(!f||!b)continue;cnt++;if(u>=14&&u<=16)reach[k]=Math.min(reach[k],r3(dot(sub(f.J.tip,b.J.tip),to)));if(q===1){const d=ang(f.blade,b.blade);if(d>same){same=d;where=[k+1+'번째',u];}}
    if(u<15)continue;const x=scr(unit(sub(f.J.tip,f.J.grip))),y=scr(unit(sub(b.J.tip,b.J.grip)));if(len(x)<.3||len(y)<.3)continue;const more=ang(x,e)-ang(y,e);if(!(more<=(worst[k+1]?.[0]??-999)))worst[k+1]=[r1(more),q*45+'도',r1(ang(x,e)),r1(ang(y,e))];}}
  ok(cnt===8*8*6&&same<=20,'베기~멈춤 동안 칼날이 공개된 게임의 칼길에서 20도 안(몸 기준)',[r1(same),where,cnt]);
  const bad=Object.entries(worst).filter(([,w])=>w[0]>20);ok(Object.keys(worst).length===8&&!bad.length,'여덟 방향: 타격~멈춤에 칼날이 화면에서 적 쪽을 벗어난 각이 공개된 게임보다 20도 넘게 커지지 않음 {몇 번째: [늘어난 각, 방향, 지금, 공개된 게임]}',bad.length?Object.fromEntries(bad):worst);
  ok(min(reach)>=-.11,'여덟 방향: 닿는 순간(앞뒤 한 장면) 칼끝이 적 쪽으로 나간 거리가 공개된 게임보다 11cm 넘게 줄지 않음(m, 동작 8개의 가장 작은 값)',reach);}
 // ── J 발 자리 알려 주기 ── 발밑 그늘(hero-feet-r1582.js)이 읽는 발바닥 자리가 실제 장화 바닥과 같다
 if(!only||only==='J'){const RUN=[['대기',.8,()=>({})],['달리기',1.4,t=>t>.2?{move:[1,0]}:{}],['뒤로 돌기',1.4,t=>t<.2?{}:t<.8?{move:[1,0]}:{move:[-1,0]}],['이어 베기',2.2,chain(4,29)]];
  for(const [name,sec,fn] of RUN){const F=await play(sec,fn,{soles:true});let none=0,far=0,hi=0,planted=0,yaw=0;
   for(const f of F.slice(3)){const A=f.A;if(!Array.isArray(A)||A.length!==2){none++;continue;}['L','R'].forEach((k,i)=>{const a=A[i],V=f.S[k],lo=low(f,k);if(!a||![a.x,a.y,a.h,a.yaw,a.l].every(Number.isFinite)){none++;return;}
     if(lo<.09)hi=Math.max(hi,Math.abs(a.h-Math.max(0,lo)));if(lo<.012){planted++;const P=V.filter(p=>p[1]<lo+.014),c=[mean(P.map(p=>p[0])),mean(P.map(p=>p[2]))];far=Math.max(far,Math.hypot(a.x/SCALE-c[0],a.y/SCALE-c[1]));}
     const ax=V.map(p=>[p[0],p[2]]),m=[mean(ax.map(p=>p[0])),mean(ax.map(p=>p[1]))];let xx=0,yy=0,xy=0;for(const p of ax){const x=p[0]-m[0],y=p[1]-m[1];xx+=x*x;yy+=y*y;xy+=x*y;}const t=.5*Math.atan2(2*xy,yy-xx);let d=Math.abs(((a.yaw-t)*D%180+270)%180-90);if(lo<.012)yaw=Math.max(yaw,d);});}
   ok(none===0&&planted>20&&far<=.075,name+': 디딘 발바닥 자리가 실제 장화가 닿은 곳과 7.5cm 안',[none,planted,r3(far)]);ok(none===0&&hi<=.03,name+': 발 높이가 실제와 3cm 안',r3(hi));ok(none===0&&yaw<=20,name+': 발 방향이 실제와 20도 안',r1(yaw));}
  {const S=await stage({files:ALL});for(let i=0;i<30;i++)S.step(1/60,{});const A=S.W[API],a=A?.soles?.();if(A?.soles){S.W.time+=.5;}const b=A?.soles?.();if(A?.soles){S.W.time-=.5;A.set(false);S.step(1/60,{});}const c=A?.soles?.();ok(!!a&&b===null&&c===null,'지난 장면이거나 새 동작을 끄면 알려 주지 않음',[!!a,b===undefined?'없음':b,c===undefined?'없음':c]);}}
 // ── K 내딛기 ── 게임은 벨 때 영웅을 적 쪽으로 옮겨 그린다(진짜 R1553 을 무대에 실었다). 여기서는 뿌리가 간 만큼을 빼지 않고 세계 자리로 잰다. P = 판정에 쓰는 영웅 자리
 if(!only||only==='K'){
  const TORSO=['Pelvis','Spine_Chest','Head_Hood'],jump=(F,a,b,js,skip)=>{let m=0,w='';for(let i=Math.max(1,a);i<b;i++)if(!skip||!skip(i))for(const j of js){const d=len(sub(F[i].J[j],F[i-1].J[j]));if(d>m){m=d;w=j+'@'+i;}}return [r3(m),w];},off=f=>Math.hypot(f.root[0]-f.P[0],f.root[1]-f.P[1]);
  for(const [pace,GAP,hz] of [...PACE,['가장 빠른 간격 .35초(777)',21,59.9]]){const say=(c,m,x)=>ok(c,pace+' '+m,x),o={lunge:true,soles:true,interval:GAP/60,hz:hz||60},sec=40/60+8*GAP/60+1.5,F=await play(sec,chain(8,GAP),o),B=await play(sec,chain(8,GAP),{...o,files:FILES}),ST=starts(F),at=k=>ST[k],E=at(7)+15;
   say(ST.length===8,'여덟 번 모두 베기가 시작됨',ST);if(ST.length!==8)continue;
   {let m=0,w=0;for(let k=1;k<8;k++)for(let i=at(k);i<at(k)+3;i++)for(const j of [...TORSO,'grip']){const d=len(sub(F[i].J[j],F[i-1].J[j]));if(d>m){m=d;w=j+'@'+k;}}say(m<=.12,'새 베기 첫 세 장면: 온몸이 제자리로 튀지 않음(세계 m)',[r3(m),w]);}
   {const a=jump(F,at(0),F.length,TORSO),b=jump(F,at(0),F.length,['Sole_L','Sole_R']);say(a[0]<=.13&&b[0]<=.2,'베기 내내 한 장면 튐 없음 [몸통, 발] 한도 .13/.2(세계 m)',[a,b]);}
   {const v=[...slip(F.slice(at(0)),'L'),...slip(F.slice(at(0)),'R')].map(x=>x.v);say(v.length>60&&mean(v)<=.12&&v.filter(x=>x>.35).length/v.length<=.03,'디딘 발이 끌리지 않음 [평균 m/초, 초당 .35m 넘는 몫]',[r3(mean(v)),r3(v.filter(x=>x>.35).length/v.length),v.length]);}
   {const d=[];for(let k=0;k<8;k++){const i=at(k)+15;d.push(r3(F[i].J.tip[0]-B[i].J.tip[0]));}say(min(d)>=-.05,'타격 순간 칼끝이 적 쪽으로 닿는 거리: 지금보다 줄지 않음(m, 동작 8개)',d);}
   {const g=r3(F[at(0)+15].J.Pelvis[0]-F[38].J.Pelvis[0]);say(g>=.38,'첫 베기에 온몸이 적 쪽으로 나아감(골반 m)',g);}
   {const a=F.slice(at(0)+15,E+1).map(off);say(min(a)>=.28,'이어 베는 동안 앞에 머묾(내딛은 거리 가장 작은 값 m)',r3(min(a)));}
   {const R=F.slice(E,E+75),e=F[E+72],up=k=>max(R.map(f=>low(f,k)));const d=j=>len(sub(e.L(e.J[j]),F[38].L(F[38].J[j])));say(off(e)<=.003&&['Pelvis','Sole_L','Sole_R'].every(j=>d(j)<=.06)&&up('L')>=.025&&up('R')>=.025,'끝나면 발을 떼어 제자리로 물러섬 [남은 거리, 골반·두 발 어긋남, 두 발 든 높이]',[r3(off(e)),...['Pelvis','Sole_L','Sole_R'].map(j=>r3(d(j))),r3(up('L')),r3(up('R'))]);
    const j=jump(F,E+4,F.length,TORSO);say(j[0]<=.045,'물러설 때 몸이 튀지 않음(m/장면)',j);}}
  // 베고 바로 달리기: 앞으로 나간 몸이 한 번에 돌아오지 않는다
  for(const [nm,mv] of [['같은 쪽',[6.47,0]],['뒤쪽',[-6.47,0]],['옆쪽',[0,6.47]]]){const F=await play(2,(t,i)=>({foe:i<58?FOE:null,attack:i===40,...(i>=58?{move:mv}:{})}),{lunge:true}),C=await play(2,(t,i)=>i>=58?{move:mv}:{},{}),v=.12+6.47/SCALE/60;const j=jump(F,57,F.length,TORSO);let w=0;for(let i=58;i<90;i++){const a=sub(F[i].root.map((x,q)=>x-F[i].P[q]),F[i-1].root.map((x,q)=>x-F[i-1].P[q]));w=Math.max(w,Math.hypot(...a));}
   ok(w<=.05&&max(F.slice(86).map(off))<=.003&&j[0]<=v+.03,'베고 바로 '+nm+'으로 달리기: 나간 몸이 .5초 안에 부드럽게 돌아옴 [한 장면 되돌림 m, 남은 거리 m, 몸통 튐]',[r3(w),r3(max(F.slice(86).map(off))),j]);void C;}
  // 바로 앞의 적·벽: 파고들지 않는다
  for(const [d,lo,hi] of [[.9,.1,.262],[.6,0,.003]]){const F=await play(2.4,(t,i)=>({foe:[d,0],attack:i>=40&&(i-40)%22===0&&i<100}),{lunge:true}),m=max(F.map(off));ok(m>=lo&&m<=hi&&jump(F,40,F.length,TORSO)[0]<=.13,'적이 '+d+'칸 앞: 적의 몸에 닿기 전까지만 내딛음(m)',[r3(m),jump(F,40,F.length,TORSO)]);}
  {const S=await stage({files:ALL,lunge:true});S.W.blocked=(x,y,r)=>x+r>.45;const F=await play(2.4,(t,i)=>({foe:FOE,attack:i>=40&&(i-40)%22===0&&i<100}),{S}),m=max(F.map(f=>f.root[0]*SCALE+.23));ok(m<=.4501&&max(F.map(off))>=.05&&jump(F,40,F.length,TORSO)[0]<=.13,'벽 앞: 벽에 닿기 전까지만 내딛음 [앞 끝 칸, 내딛은 m]',[r3(m),r3(max(F.map(off)))]);}
  // 여덟 방향 모두 같은 거리, 겨눈 쪽으로
  {const L=[],A=[];for(let q=0;q<8;q++){const a=q*Math.PI/4,F=await play(1.1,(t,i)=>({foe:[1.5*Math.cos(a),1.5*Math.sin(a)],attack:i===40}),{lunge:true}),f=F[starts(F)[0]+15],d=[f.root[0]-f.P[0],f.root[1]-f.P[1]];L.push(r3(Math.hypot(...d)));A.push(r1(Math.abs(((Math.atan2(d[1],d[0])-a)*D%360+540)%360-180)));}ok(min(L)>=.3&&max(L)-min(L)<=.03&&max(A)<=10,'여덟 방향: 내딛는 거리가 같고 적을 향함 [m], [도]',[L,A]);}
  // 앞뒤로 번갈아 베기: 반대쪽 적을 벨 때도 이어진다
  for(const g of [29,22]){const F=await play(3.4,(t,i)=>({foe:Math.floor((i-40)/g)%2?[-1.5,0]:[1.5,0],attack:i>=40&&(i-40)%g===0&&(i-40)/g<4}),{lunge:true,soles:true}),a=jump(F,40,F.length,TORSO),b=jump(F,40,F.length,['Sole_L','Sole_R']),v=[...slip(F.slice(40),'L'),...slip(F.slice(40),'R')].map(x=>x.v);ok(a[0]<=.15&&b[0]<=.27&&mean(v)<=.15,'앞뒤로 번갈아 베기('+g+'장면): 튀지도 끌리지도 않음 [몸통, 발, 미끄러짐]',[a,b,r3(mean(v))]);}
  // 장면 수·여러 번 그리기·분신
  {const at=async hz=>{const G=await play(2.6,(t,i)=>{const k=i-Math.round(.5*hz),g=Math.round(.4*hz);return {foe:FOE,attack:k>=0&&k%g===0&&k/g<3};},{hz,lunge:true});const t0=G.find(f=>f.cut!==null).cut,P=G.map(f=>[f.t-t0,f.root[0]-f.P[0]]);return u=>{const i=P.findIndex(p=>p[0]>=u-1e-9),a=P[i-1],b=P[i];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);};},X=[];for(const hz of [30,60,120])X.push(await at(hz));/* 첫 베기가 시작된 때부터 잰 시각 */let w=0;for(const u of [.1,.15,.2,.3,.7,1.2,1.4,1.5,1.6,1.8])w=Math.max(w,span(X.map(f=>f(u))));ok(HAS&&w<=.03&&X[1](.3)>.2,'초당 30·60·120장면에서 내딛은 자리가 같음(m)',[r3(w),r3(X[1](.3))]);}
  {const S=await stage({files:ALL,lunge:true}),me=S.player,mate={...me,x:9,y:9};const F=await play(2.2,(t,i)=>{if(i>40&&HAS){S.W.player=mate;S.W.drawHero();S.W.player=me;}return {foe:FOE,attack:i>=40&&(i-40)%22===0&&i<100,draws:2};},{S}),j=jump(F,40,F.length,TORSO);ok(j[0]<=.13&&F.every(f=>!f.again||len(sub(f.J.Pelvis,f.again.J.Pelvis))<1e-6),'분신을 같이 그리거나 한 시각에 두 번 그려도 그대로',j);}
  // 끄기
  {const c=chain(3,24,20),A=await play(2,c,{lunge:true,storage:{'storyworld.r1581.motion':'off'}}),Z=await play(2,c,{lunge:true,files:FILES});ok(HAS&&A.every((f,i)=>[...JOINTS,'tip'].every(j=>f.J[j].every((v,k)=>v===Z[i].J[j][k]))),'새 동작을 끄면 예전 내딛기 그대로');
   const N=await play(2,c,{lunge:true,storage:{'storyworld.r1553.impact':'{"lunge":false}'}}),S=await stage({files:ALL,lunge:true});S.W.settings={reducedMotion:true};const Q=await play(2,c,{S});ok(HAS&&max(N.map(off))===0&&max(Q.map(off))===0&&N.S.W[API].inspect().errors===0&&Q.S.W[API].inspect().errors===0,'내딛기 설정을 끄거나 동작 줄이기면 자리를 안 옮김',[max(N.map(off)),max(Q.map(off))]);}
 }
 // ── I 멈춘 시각에서 자세 고르기(점검·사진용 preview) ──
 if(!only||only==='I'){
  const run=async(files,pick=true)=>{const S=await stage({files}),C=S.W.__STORYWORLD_SWORD_COMBO_R1347__,o=[];const shot=()=>{let f;S.step(0,{foe:FOE},s=>{f=snap(s,false);});return f;};for(let i=0;i<30;i++)S.step(1/60,{foe:FOE});for(let i=0;i<9;i++)S.step(1/60,{foe:FOE,attack:i===0});/* 공격 무게가 실린 뒤라야 R1347 이 고른 자세를 보인다 */for(let i=0;i<8&&pick;i++){C.preview(i,.24);const w=shot();C.preview(i,.52);const h=shot();o.push([w,h]);}C.preview(null);for(let i=0;i<120;i++)S.step(1/60,{foe:FOE});return {o,back:shot()};};
  /* 견줄 대기 자세 = 고르기를 한 번도 안 한 쌍둥이의 같은 시각(숨결까지 같다) */const A=await run(ALL),B=await run(FILES),Q=await run(ALL,false),H=NEWBODY?await pub():null,on=i=>!!H&&H.held(ORDER[i],.26),d=A.o.map((p,i)=>r1(on(i)?H.off(ORDER[i],p[1].blade):ang(p[1].blade,B.o[i][1].blade)));ok(d.every((x,i)=>x<=(on(i)?18:12)),'고른 타격 자세의 칼날 방향이 R1347 과 같음(도, 동작 8개. 새 몸은 공개된 게임이 멈춘 쪽과 18도 안)',d);
  const mv=A.o.map(p=>r3(len(sub(p[1].J.tip,p[0].J.tip))));ok(HAS&&min(mv)>=.5,'시각이 멈춰 있어도 고른 때마다 자세가 바뀜(칼끝 m)',mv);
  const pk=A.o.map(p=>r3(p[1].L(p[1].J.Pelvis)[2]-p[0].L(p[0].J.Pelvis)[2]));ok(min(pk)>=.12,'고른 자세에도 온몸이 실림(골반 앞으로 m)',pk);
  {const gone=j=>len(sub(A.back.L(A.back.J[j]),Q.back.L(Q.back.J[j])));ok(HAS&&gone('tip')<=.03&&gone('Pelvis')<=.02,'고르기를 풀면 대기 자세로(몸 기준 m)',[r3(gone('tip')),r3(gone('Pelvis'))]);}
 }
 // ── F 연결 규칙 ──
 if(!only||only==='F'){
  ok(HAS,'덧씌우기 파일이 있음');
  // 그린 뒤 뼈·모델 뿌리·칼 값이 그대로 돌아온다 / 같은 시각 두 번 그려도 같은 자세
  {const S=await stage({files:ALL});const {T,model}=S;let bad=0,dif=0;const all=[];model.traverse(o=>{if(o.isBone||o===model||o.name==='r1313-hwando-weapon')all.push(o);});
   for(let i=0;i<20;i++)S.step(1/60,{foe:FOE});const get=()=>all.flatMap(o=>[...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()]);let raw=null;const b=S.scene.onBeforeRender,a=S.scene.onAfterRender;
   S.scene.onBeforeRender=function(...x){raw=get();return b.apply(this,x);};S.scene.onAfterRender=function(...x){const r=a.apply(this,x),q=get();for(let i=0;i<q.length;i++)if(q[i]!==raw[i]){bad++;break;}return r;};
   for(let i=0;i<150;i++){const P=[];S.step(1/60,{foe:i<90?FOE:undefined,attack:i%21===0&&i<80,move:i>=90&&i<120?[6,0]:undefined,hurt:i===130?{x:1,y:0}:undefined,draws:2},s=>P.push(snap(s,false)));for(const j of [...JOINTS,'tip'])dif=Math.max(dif,len(sub(P[0].J[j],P[1].J[j])));}
   ok(bad===0,'그린 뒤 뼈·모델 뿌리·칼이 원래 값으로',bad);ok(dif<1e-6,'같은 시각 두 번 그리면 같은 자세(m)',dif);
   const A=S.W[API]?.inspect?.();ok(!!A&&A.errors===0&&A.frames>100,'오류 없이 돎',A&&{errors:A.errors,frames:A.frames,last:A.lastError});}
  // 프레임 수가 달라도 같은 동작
  {const at=async hz=>{const c=(t,i)=>{const o={foe:FOE},k=i-Math.round(.5*hz),g=Math.round(.4*hz);if(k>=0&&k%g===0&&k/g<4)o.attack=true;return o;};const G=await play(2.5,c,{hz});return tm=>G[Math.min(G.length-1,Math.round(tm*hz)-1)];};const a=await at(60),b=await at(120),c=await at(30);let w=0,q='';for(const tm of [.5+.4*2+.2,.5+.4*2+.3,.5+.4*3+.3,2.45])for(const [nm,x] of [['120',b],['30',c]])for(const j of ['Pelvis','Head_Hood','Sole_L','Sole_R']){const d=len(sub(a(tm).J[j],x(tm).J[j]));if(d>w){w=d;q=nm+'hz '+j+'@'+tm.toFixed(2);}}ok(HAS&&w<=.09,'초당 30·60·120장면에서 자세가 비슷함(m)',[r3(w),q]);}
  // 자리 옮김(회피·지역 이동): 다리가 늘어나지 않고 바로 디딘다
  {const G=await play(2,(t,i)=>i===60?{jump:[5,3]}:i===90?{jump:[400,-250]}:{},{soles:true});const L=max(G.flatMap(f=>['L','R'].map(k=>len(sub(f.J['Thigh_'+k],f.J['Shin_'+k]))+len(sub(f.J['Shin_'+k],f.J['Sole_'+k])))));ok(L<.76,'순간 이동에도 다리 길이 그대로(m)',r3(L));ok(HAS&&[61,91,110].every(i=>['L','R'].every(k=>Math.hypot(G[i].L(G[i].J['Sole_'+k])[0],G[i].L(G[i].J['Sole_'+k])[2])<.5)),'순간 이동 뒤 발이 몸 밑에');}
  // 시간이 멈추거나 거꾸로 가도 값이 멀쩡
  {const S=await stage({files:ALL});const P=[];const f=s=>P.push(snap(s,false));for(let i=0;i<30;i++)S.step(1/60,{},f);S.step(0,{},f);S.step(-2,{},f);S.step(5,{},f);S.step(1/60,{move:[6,0]},f);S.step(.4,{move:[6,0]},f);for(let i=0;i<30;i++)S.step(1/60,{},f);ok(HAS&&P.every(p=>JOINTS.every(j=>p.J[j].every(Number.isFinite)&&Math.abs(p.J[j][1])<2.5)),'시간이 멈추거나 튀어도 자세가 멀쩡');}
  // 끄면 지금과 똑같다(값 하나까지)
  {const c=chain(3,24,20),A=await play(2,c,{storage:{'storyworld.r1581.motion':'off'}}),B=await play(2,c,{files:FILES});ok(HAS&&A.every((f,i)=>[...JOINTS,'tip'].every(j=>f.J[j].every((v,k)=>v===B[i].J[j][k]))),'끄면 예전 자세 그대로');}
  // 예전 몸(망토 관절 없음)으로도 돈다
  {const G=await play(1.6,(t,i)=>i>30&&i<60?{move:[6,0]}:{foe:FOE,attack:i===70},{glb:OLD,storage:{'storyworld.r1580.body':'off'}});ok(HAS&&G.S.W[API].inspect().errors===0&&G.S.W[API].inspect().frames>60,'예전 몸으로도 오류 없음');}
  // 다른 영웅 모델은 손대지 않는다
  {const S=await stage({files:ALL});for(let i=0;i<5;i++)S.step(1/60,{});const c=S.W[API]?.inspect?.().frames;S.group.name='r1305-slayer-3d-shared';S.player.hero='slayer';for(let i=0;i<5;i++)S.step(1/60,{});ok(HAS&&S.W[API].inspect().frames===c,'다른 영웅은 그대로');}
  // 올리는 길: 스크립트 태그·배포 검사·공개 확인 목록·묶음 목록
  const rd=p=>{try{return fs.readFileSync(path.join(ROOT,p),'utf8');}catch(_){return '';}},html=rd('r96/runtime-text/index.html');
  ok(html.includes('./'+NEW)&&html.indexOf('./'+NEW)>html.indexOf('./hero-sword-combo-3d-r1347.js')&&html.indexOf('./'+NEW)>html.indexOf('./hwando-arc-follow-3d-r1353.js'),'검술·반월 뒤에 스크립트 태그');
  ok(rd('scripts/verify-r96-public.py').includes(NEW),'공개 확인 목록에 있음');ok(rd('.github/workflows/pages.yml').includes('qa/r1581/r1581-cpu-check.cjs'),'배포 검사 목록에 있음');ok(rd('r96/runtime-manifest.json').includes(NEW),'묶음 목록에 있음');
  ok(HAS&&rd('r96/runtime-text/'+NEW)===rd('r96/client-source/'+NEW),'묶음 사본이 원본과 같음');
 }
 // ── L 살아 있는 대기·큰 타격 ── 게임 화면에서 영웅 키는 약 62px(1m ≒ 35px)이라, 몸이 1.5px·칼끝이 4px 은 움직여야 눈에 숨 쉬는 것으로 보인다
 if(!only||only==='L'){
  const yawOf=f=>Math.atan2(f.R.Head_Hood.fw[0],f.R.Head_Hood.fw[2])*D,wide=(R,j)=>Math.hypot(...[0,1,2].map(k=>span(R.map(f=>f.J[j][k]))));
  {const F=await play(15,null,{soles:true}),R=F.slice(90),Q=R.slice(0,150),y=R.map(yawOf),c=mean(y);
   ok(wide(Q,'Pelvis')>=.045,'대기: 골반이 두 발 사이에서 무게를 옮김(m, 화면 1.5px 넘게)',r3(wide(Q,'Pelvis')));ok(span(Q.map(f=>f.J.Head_Hood[1]))>=.012,'대기: 숨 쉴 때 머리가 오르내림(m)',r3(span(Q.map(f=>f.J.Head_Hood[1]))));
   ok(wide(Q,'tip')>=.12&&wide(Q,'tip')<=.4,'대기: 칼끝이 숨결을 따라 흔들림(m, 4~14px)',r3(wide(Q,'tip')));
   ok(max(y)-c>=12&&c-min(y)>=12,'주위에 적이 없으면 가끔 좌우를 살핌(고개, 도)',[r1(max(y)-c),r1(c-min(y))]);
   let v=0,j=0,t=0;for(let i=1;i<R.length;i++){v=Math.max(v,Math.abs(y[i]-y[i-1])*HZ);t=Math.max(t,move(R[i-1],R[i],'tip'));for(const k of ['Pelvis','Spine_Chest','Head_Hood','Forearm_L','Forearm_R','grip'])j=Math.max(j,move(R[i-1],R[i],k));}ok(v<=130&&j<=.006&&t<=.016,'대기: 느리고 부드러움 [고개 도/초, 몸 m/장면, 칼끝 m/장면]',[r1(v),r3(j),r3(t)]);
   let sl=0;for(const k of 'LR')sl=Math.max(sl,max(R.map(f=>len(sub(f.J['Sole_'+k],R[0].J['Sole_'+k])))));ok(sl<=.004,'대기: 살피는 동안에도 두 발은 그대로(m)',r3(sl));}
  {const F=await play(13,()=>({foe:FOE})),y=F.slice(90).map(yawOf);ok(span(y)<=9,'적이 가까우면 한눈팔지 않음(고개 폭, 도)',r1(span(y)));}
  {let w=0;for(const at of [3,3.4,4.4]){const F=await play(at+1,t=>t<at?{}:{foe:FOE}),y=F.map(yawOf),i0=Math.round(at*HZ);for(let i=i0;i<F.length;i++)w=Math.max(w,Math.abs(y[i]-y[i-1]));}ok(w<=3.2,'살피던 중에 적이 다가와도 고개가 튀지 않음(도/장면)',r1(w));}
  // 최대 체력의 5분의 1이 넘는 한 방: 뒷발이 한 걸음 밀려나 버티고 곧 제자리로 돌아온다
  const DIR={앞:[1,0],뒤:[-1,0],왼쪽:[0,-1],오른쪽:[0,1]},hitAt=(d,dmg,hz=HZ)=>play(3.4,(t,i)=>t<.5?{move:[4,0]}:i===Math.round(1.7*hz)?{hurt:{x:d[0]*1.2,y:d[1]*1.2,damage:dmg}}:{},{soles:true,hz}),lift=(F,k,a,b)=>F.slice(a,b).filter(f=>low(f,k)>.015).length;
  for(const nm in DIR){const d=DIR[nm],G=await hitAt(d,26),i0=102,A=G[i0-1],go=(f,j)=>{const q=sub(f.J[j],A.J[j]);return -(q[0]*d[0]+q[2]*d[1]);},up=['L','R'].filter(k=>lift(G,k,i0,i0+18)>0),k=up[0]||'R',o=k==='L'?'R':'L';
   ok(up.length===1&&go(G[i0+20],'Sole_'+k)>=.1&&len(sub(G[i0+20].J['Sole_'+o],A.J['Sole_'+o]))<=.02,nm+'에서 큰 타격: 한 발만 맞은 반대쪽으로 물러 디딤 [든 발, 간 거리 m, 버틴 발 m]',[up.join(''),r3(go(G[i0+20],'Sole_'+k)),r3(len(sub(G[i0+20].J['Sole_'+o],A.J['Sole_'+o])))]);
   const pk=max(G.slice(i0,i0+30).map(f=>go(f,'Pelvis')));ok(pk>=.11&&pk<=.3,nm+'에서 큰 타격: 골반째 밀림(m)',r3(pk));
   let j=0,w='';for(let i=i0;i<i0+75;i++)for(const b of ['Pelvis','Spine_Chest','Head_Hood','grip']){const q=move(G[i-1],G[i],b);if(q>j){j=q;w=b+'@'+(i-i0);}}ok(j<=.105,nm+'에서 큰 타격: 한 장면 튐 없음(m)',[r3(j),w]);
   const sl=[...slip(G.slice(i0-2,i0+75),'L'),...slip(G.slice(i0-2,i0+75),'R')].map(x=>x.v);ok(sl.length>40&&mean(sl)<=.12&&max(sl)<=1.6,nm+'에서 큰 타격: 디딘 발 미끄러짐 [평균, 최대](m/초)',[r3(mean(sl)),r3(max(sl))]);
   const e=G[i0+78],bk=max(['Sole_L','Sole_R'].map(b=>len(sub(e.J[b],A.J[b])))),bd=max(['Pelvis','Head_Hood'].map(b=>len(sub(e.J[b],A.J[b]))));ok(bk<=.05&&bd<=.08,nm+'에서 큰 타격: 1.3초 안에 겨눔 자리로 [발, 몸](m)',[r3(bk),r3(bd)]);}
  {const G=await hitAt(DIR.앞,8);ok(lift(G,'L',102,170)+lift(G,'R',102,170)===0,'보통 타격에는 발을 떼지 않음',[lift(G,'L',102,170),lift(G,'R',102,170)]);}
  {const G=await play(5,(t,i)=>t<.5?{move:[4,0]}:i>=102&&i<192&&(i-102)%18===0?{hurt:{x:1.2,y:0,damage:26}}:{}),A=G[101],m=max(G.slice(102,300).map(f=>max(['Sole_L','Sole_R'].map(b=>len(sub(f.J[b],A.J[b])))))),e=max(['Sole_L','Sole_R'].map(b=>len(sub(G[290].J[b],A.J[b]))));ok(m<=.36&&m>=.1&&e<=.05,'큰 타격이 이어져도 한 걸음 넘게 밀려나지 않고 돌아옴 [가장 멀리, 끝](m)',[r3(m),r3(e)]);}
  {const w=[30,60,120].map(async hz=>{const G=await hitAt(DIR.앞,26,hz),A=G[Math.round(1.7*hz)-1],f=G[Math.round(2.03*hz)];return [...sub(f.J.Sole_L,A.J.Sole_L),...sub(f.J.Sole_R,A.J.Sole_R),...sub(f.J.Pelvis,A.J.Pelvis)];}),[a,b,c]=await Promise.all(w);ok(len(b)>=.1&&max([a,c].map(x=>max(x.map((v,i)=>Math.abs(v-b[i])))))<=.035,'초당 30·60·120장면에서 같은 걸음(m)',r3(max([a,c].map(x=>max(x.map((v,i)=>Math.abs(v-b[i])))))));}
  // 베는 중·달리는 중에는 하던 동작을 잇는다(발을 새로 떼지 않는다)
  {const run=h=>play(2.4,(t,i)=>{const o={foe:FOE,attack:i===60};if(h&&i===66)o.hurt={x:1.2,y:0,damage:26};return o;},{soles:true}),A=await run(false),B=await run(true),st=75,tip=len(sub(sub(A[st].J.tip,A[st].J.Pelvis),sub(B[st].J.tip,B[st].J.Pelvis))),ft=max(A.slice(60,120).flatMap((f,i)=>['Sole_L','Sole_R'].map(b=>len(sub(f.J[b],B[60+i].J[b])))));ok(HAS&&tip<=.25&&ft<=.05,'베는 중 큰 타격: 칼이 닿는 자세와 발은 그대로 [칼끝, 발](m)',[r3(tip),r3(ft)]);}
  {const G=await play(2.6,(t,i)=>i===90?{move:[6,0],hurt:{x:1.2,y:0,damage:26}}:{move:[6,0]},{soles:true}),W=G.slice(88,150),sl=[...slip(W,'L'),...slip(W,'R')].map(x=>x.v);ok(sl.length>6&&mean(sl)<=.6,'달리는 중 큰 타격: 디딘 발이 미끄러지지 않음(m/초)',r3(mean(sl)));}
 }
 // ── O 왼손·소맷부리·칼 술 ── 심사(8.56) 지적 "베는 동안 왼손이 갈고리처럼 허공에 뜨고 어깨가 혹처럼 솟음" + 새 몸(R1583)의 넓은 소매와 칼 술
 if(!only||only==='O'){
  // 빈 왼팔: 위팔이 가슴 아래쪽에서 벌어진 각, 손이 어깨에서 내려온 높이. 두 손 내려찍기(chop, 새 몸)의 든 팔은 뺀다
  for(const [pace,gap] of PACE){const S=await stage({files:ALL}),C=S.W.__STORYWORLD_SWORD_COMBO_R1347__,F=[],c=chain(9,gap);for(let i=0;i<40+gap*9+10;i++)S.step(1/60,c(i/60,i),s=>{const f=snap(s,false),k=C.current('hwando');f.mv=k?C.pure.MOVES[k.idx].id:'';f.age=k?s.W.time-k.at:9;F.push(f);});
   const A=F.filter(f=>f.age>=.1&&f.age<=.32&&!(NEWBODY&&f.mv==='chop')),up=A.map(f=>ang(sub(f.L(f.J.Forearm_L),f.L(f.J.Arm_L)),f.R.Spine_Chest.up.map(x=>-x))),dn=A.map(f=>f.J.Arm_L[1]-f.J.Weapon_SocketHand_L[1]),w=up.indexOf(max(up)),h=dn.indexOf(min(dn));
   ok(A.length>=90&&max(up)<=58,pace+' 베는 동안 왼위팔이 들려 혹처럼 솟지 않음(가슴 아래쪽에서 58도 안)',[r1(max(up)),A[w].mv]);ok(min(dn)>=.2,pace+' 베는 동안 빈 왼손이 어깨보다 20cm 넘게 아래(m)',[r3(min(dn)),A[h].mv]);}
  // 숨결: 겨눈 칼끝과 손이 눈에 보이게 살아 있되 흔들리지는 않는다
  // 적이 앞에 있어 둘러보지 않을 때만 잰다(둘러보기가 섞이면 숨결인지 알 수 없다)
  {const F=(await play(9,()=>({foe:FOE}))).slice(90),R=F.map(f=>f.J.tip),wd=A=>Math.hypot(...[0,1,2].map(k=>span(A.map(x=>x[k])))),c=span(F.map(pitch));ok(wd(R)>=.17&&wd(R)<=.27&&c>=3.8&&c<=7,'대기: 숨결에 칼끝과 가슴이 살아 움직임 [칼끝 17~27cm(m), 가슴 3.8~7도]',[r3(wd(R)),r1(c)]);const v=max(F.slice(1).map((f,i)=>len(sub(f.J.tip,F[i].J.tip))*60));ok(v<=.24,'대기: 칼끝이 떨지 않음(m/초)',r3(v));}
  if(NEWBODY){
   // 칼집: 꼭짓점 1,302개로 잰 입구 둘레의 가운데 줄(골반 기준 m). 먼저 GLB 에 정말 그 자리에 칼집이 있는지 확인한다
   const MOUTH=[.212,.126,.105],BACK=[.219,.083,.02];
   const grip=S=>{const {T,mesh}=S,sk=mesh.skeleton,g=mesh.geometry.attributes,b=sk.bones.findIndex(x=>x.name==='Weapon_SocketHand_L'),v=new T.Vector3(),ids=[];for(let i=0;i<g.position.count;i++){let w=0;for(let j=0;j<4;j++)if(g.skinIndex.getComponent(i,j)===b)w+=g.skinWeight.getComponent(i,j);if(w>.95)ids.push(i);}
    // 축(점 a, 방향 d) 둘레 4.5cm 토막에서 손 살이 1.2~5.2cm 안에 있는 칸(24칸), 축에서 1.2cm 안으로 파고든 꼭짓점의 몫
    return (a,d)=>{const c=[d[1]*0-d[2]*1,d[2]*0-d[0]*0,d[0]*1-d[1]*0],u=unit(len(c)>.1?c:[1,0,0]),w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],sec=new Set();let bad=0,n=0;for(const i of ids){const p=sub(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).toArray(),a).map(x=>x/SCALE);if(Math.abs(dot(p,d))>.045)continue;n++;const x=dot(p,u),y=dot(p,w),r=Math.hypot(x,y);if(r<.012)bad++;else if(r<.052)sec.add(Math.floor((Math.atan2(y,x)/Math.PI+1)*12)%24);}return {cover:sec.size/24,bad:n?bad/n:1,n};};};
   const scab=S=>{const {T}=S,p=S.bone('Pelvis'),m=new T.Vector3(...MOUTH).applyMatrix4(p.matrixWorld).toArray(),b=new T.Vector3(...BACK).applyMatrix4(p.matrixWorld).toArray();return {at:m.map((x,i)=>x+(b[i]-x)*.65),d:unit(sub(m,b))};};
   {const S=await stage({files:FILES}),{T,mesh}=S,v=new T.Vector3(),pb=S.bone('Pelvis').getWorldPosition(new T.Vector3()).toArray();const a=scab(S);let k=0;for(let i=0;i<mesh.geometry.attributes.position.count;i++){const p=sub(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).toArray(),a.at).map(x=>x/SCALE),l=dot(p,a.d);if(Math.abs(l)<.05){const r=Math.sqrt(Math.max(0,dot(p,p)-l*l));if(r>.012&&r<.031)k++;}}ok(k>=60&&pb[1]>0,'칼집이 잰 자리에 있음(입구 둘레 꼭짓점)',k);}
   const S=await stage({files:ALL}),look=grip(S),C=S.W.__STORYWORLD_SWORD_COMBO_R1347__,idle=[],cut=[],pair=[];const c=chain(9,29,90);for(let i=0;i<90+29*9+60;i++)S.step(1/60,c(i/60,i),s=>{const k=C.current('hwando'),age=k?s.W.time-k.at:9,mv=k?C.pure.MOVES[k.idx].id:'';
     if(i>50&&i<88&&i%6===0||i===90+29*9+58){const a=scab(s);idle.push(look(a.at,a.d));}
     if(age>=.1&&age<=.3&&i%2===0&&!['chop','thrust','lunge'].includes(mv)){const a=scab(s);cut.push({mv,...look(a.at,a.d)});}
     if(age>=.13&&age<=.28&&mv==='chop'){const m=s.model.getObjectByName('r1313-hwando-weapon'),d=new s.T.Vector3(0,1,0).applyQuaternion(m.getWorldQuaternion(new s.T.Quaternion())).toArray(),g=m.getWorldPosition(new s.T.Vector3()).toArray();pair.push(look(g.map((x,j)=>x-d[j]*.102*SCALE),d));}});
   ok(idle.length>=6&&min(idle.map(x=>x.cover))>=.6&&max(idle.map(x=>x.bad))<=.02,'대기: 왼손이 칼집 입구를 감싸 쥠 [감싼 몫, 파고든 몫]',[r3(min(idle.map(x=>x.cover))),r3(max(idle.map(x=>x.bad)))]);
   ok(cut.length>=30&&min(cut.map(x=>x.cover))>=.55&&max(cut.map(x=>x.bad))<=.04,'한 손으로 베는 동안에도 왼손이 칼집을 쥠 [감싼 몫, 파고든 몫, 장면]',[r3(min(cut.map(x=>x.cover))),r3(max(cut.map(x=>x.bad))),cut.length]);
   ok(pair.length>=8&&min(pair.map(x=>x.cover))>=.55&&max(pair.map(x=>x.bad))<=.06,'내려찍기는 두 손으로 칼자루를 쥠 [감싼 몫, 파고든 몫, 장면]',pair.length?[r3(min(pair.map(x=>x.cover))),r3(max(pair.map(x=>x.bad))),pair.length]:null);
   // 소맷부리·술: 매달린 방향(세계)과 아래쪽·붙은 쪽 사이 각
   const hang=S=>{const {T}=S,q=new T.Quaternion(),v=new T.Vector3(),B=['L','R'].map(k=>{const b=S.bone('Cuff_'+k);return {b,q0:b.quaternion.clone(),up:1};}),t=S.model.getObjectByName('TasselPivot');if(t)B.push({b:t,q0:t.quaternion.clone(),up:-1});
    const dir=(o,rest)=>{o.b.parent.getWorldQuaternion(q).multiply(rest?o.q0:o.b.quaternion);return v.set(0,o.up,0).applyQuaternion(q).toArray();};return {B,read:()=>B.map(o=>{const d=dir(o,false),r=dir(o,true);return {d,r,down:ang(d,[0,-1,0]),off:ang(d,r),free:ang(r,[0,-1,0])};}),back:()=>max(B.map(o=>o.b.quaternion.angleTo(o.q0)))};};
   const film=async(sec,fn,hz=60)=>{const S=await stage({files:ALL}),H=hang(S),F=[];let back=0;for(let i=0;i<Math.round(sec*hz);i++){S.step(1/hz,fn(i/hz,i)||{},()=>F.push(H.read()));back=Math.max(back,H.back());}F.back=back;F.n=H.B.length;F.err=S.W[API]?.inspect().errors;return F;};
   {const F=await film(40/60+8*29/60+1.6,chain(8,29)),CUT=F.slice(44,40+8*29),E=F[F.length-1],I=F[36];ok(F.n===3,'소맷부리 두 개와 칼 술 관절이 있음',F.n);
    const sag=x=>x.down-Math.max(0,x.free-40);ok(max(I.slice(0,2).map(sag))<=6&&I[2]&&I[2].down<=8,'대기: 소맷부리와 술이 제 무게로 아래로 늘어짐(소맷부리는 팔에서 40도까지, 남은 각 도)',[...I.slice(0,2).map(x=>r1(sag(x))),I[2]&&r1(I[2].down)]);
    ok(max(CUT.map(f=>Math.max(f[0].off,f[1].off)))<=41&&max(CUT.map(f=>f[2]?.off??999))<=121,'소맷부리는 팔에서 41도, 술은 자루 끝에서 121도 안',[r1(max(CUT.map(f=>Math.max(f[0].off,f[1].off)))),r1(max(CUT.map(f=>f[2]?.off??999)))]);
    const late=f=>ang(f.d,f.r)-Math.max(0,f.free-40),swing=max(CUT.map(f=>f[1].down)),ts=max(CUT.map(f=>f[2]?.down??0));ok(max(CUT.map(f=>f[1].off))>=25&&ts>=45,'베는 동안 소맷부리와 술이 뒤처져 흔들림(도)',[r1(max(CUT.map(f=>f[1].off))),r1(ts)]);
    const P=F[F.length-2],sp=max(E.map((x,i)=>ang(x.d,P[i].d)*60));ok(max(E.slice(0,2).map(sag))<=6&&(E[2]?.down??99)<=9&&sp<=25,'베기를 마치면 1.4초 안에 가라앉음 [기운 각, 빠르기 도/초]',[E.map(x=>r1(x.down)),r1(sp)]);ok(F.back<1e-4&&F.err===0,'그린 뒤에는 관절이 제자리로 돌아옴, 오류 0',[F.back,F.err]);}
   {const c=hz=>(t,i)=>{const o={foe:FOE},k=i-Math.round(.5*hz),g=Math.round(.5*hz);if(k>=0&&k%g===0&&k/g<3)o.attack=true;if(t>2.2&&t<2.8)o.move=[6.47,0];return o;};const W={};for(const hz of [30,60,120])W[hz]=await film(3.6,c(hz),hz);// 술은 칼이 거꾸로 설 때 어느 쪽으로 넘어갈지가 아주 작은 차이로 갈린다 → 베는 동안은 기운 정도(평균)로, 가라앉은 뒤는 방향으로 견준다
   const w=[];for(const hz of [30,120])for(const k of [0,1]){const d=[];for(let tm=.45;tm<3.5;tm+=.05){const a=W[60][Math.round(tm*60)-1][k],b=W[hz][Math.round(tm*hz)-1][k];d.push(Math.max(0,ang(a.d,b.d)-ang(a.r,b.r)));/* 팔 자체가 다른 만큼은 뺀다 */}w.push(mean(d));}for(const hz of [30,120])w.push(ang(W[60][209][2]?.d??[1,0,0],W[hz][Math.round(3.5*hz)-1][2]?.d??[-1,0,0]));
   const tilt=[30,60,120].map(hz=>mean(W[hz].slice(Math.round(.5*hz)).map(f=>f[2]?.down??999)));ok(HAS&&max(w)<=9&&max(tilt)/min(tilt)<=1.25,'초당 30·60·120장면에서 매달린 방향이 비슷함 [소맷부리 평균 차이 넷, 가라앉은 술 차이 둘(도)], 술이 기운 평균(도)',[w.map(r1),tilt.map(r1)]);}
   {const F=await film(2.6,t=>t>.4&&t<1.6?{move:[8.74,0]}:t>=1.6&&t<2?{move:[-8.74,0]}:{});ok(F.flat().every(x=>x.d.every(Number.isFinite))&&max(F.map(f=>Math.max(f[0].off,f[1].off)))<=41,'달리기·뒤로 돌기에도 소맷부리가 팔에서 41도 안',r1(max(F.map(f=>Math.max(f[0].off,f[1].off)))));}
  }
 }
 // ── Q 갑자기 멈추고 돌아서도 발이 순간이동하지 않음 ── 달리며 베다가 베기가 끝나기 전에 멈출 때, 달리다 135도 넘게 돌아설 때(12-24 #1600 과 함께 돌려 보다 찾음: 발이 골반에서 한 장면에 48cm·58cm 건너뛰었다).
 //  한 장면에 발이 골반에서 옮겨 간 거리와 다리뼈가 돈 각을 60fps 로 환산한다(영웅 자리가 아니라 골반: 돌아설 때 몸이 관성으로 더 가는 것은 C 가 따로 본다). 멀쩡한 동작은 달리기 12~14cm·23도, 멈춤 12~14cm·27도, 제자리 베기 12cm·18도
 if(!only||only==='Q'){const V=6.47,FAR=.2,TURN=45,LEG=['Thigh_L','Shin_L','Thigh_R','Shin_R'],turn=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.reduce((s,v,i)=>s+v*b[i],0))))*D,to=a=>[V*Math.cos(a/D),V*Math.sin(a/D)];
  const film=async(sec,hz,fn)=>{const S=await stage({files:ALL}),F=[];for(let i=0;i<40;i++)S.step(1/60,{});for(let i=0;i<Math.round(sec*hz);i++)S.step(1/hz,fn(i,i/hz)||{},s=>{const c=s.pos('Pelvis'),q=new s.T.Quaternion();F.push({P:['Sole_L','Sole_R'].map(b=>sub(s.pos(b),c)),K:LEG.map(b=>s.bone(b).getWorldQuaternion(q).toArray())});});return F;};
  const hop=(F,hz)=>{const o={far:0,turn:0};for(let i=1;i<F.length;i++){for(const k of [0,1])o.far=Math.max(o.far,len(sub(F[i].P[k],F[i-1].P[k]))*hz/60);for(let k=0;k<4;k++)o.turn=Math.max(o.turn,turn(F[i].K[k],F[i-1].K[k])*hz/60);}return {far:r3(o.far),turn:r1(o.turn)};};
  const worst=async(m,list)=>{let w={far:0,turn:0},a='',b='';for(const [nm,sec,hz,fn] of list){const r=hop(await film(sec,hz,fn),hz);if(r.far>w.far){w.far=r.far;a=nm;}if(r.turn>w.turn){w.turn=r.turn;b=nm;}}ok(w.far<=FAR,m+': 발이 한 장면에 건너뛰지 않음(m)',[w.far,a]);ok(w.turn<=TURN,m+': 다리가 한 장면에 확 꺾이지 않음(도)',[w.turn,b]);};
  for(const hz of [60,30,20]){const fr=t=>Math.round(t*hz),at=fr(.7),go=[V,0],each=[...Array(fr(.42)+1).keys()].filter(k=>hz<60||k%2===0||k<16);
   await worst(hz+'fps 달리며 베다가 멈춤',each.map(k=>[k+'장면 뒤',.7+k/hz+.6,hz,i=>({attack:i===at,move:i>=fr(.1)&&i<at+k?go:null})]));
   await worst(hz+'fps 옆·뒤의 적을 베며 멈춤',[0,.1,.2,.3].flatMap(d=>[[0,1.5],[-1.5,0]].map(foe=>[foe+' '+d,1.4+d,hz,i=>({foe,attack:i===at,move:i>=fr(.1)&&i<at+fr(d)?go:null})])));
   await worst(hz+'fps 달리다 돌아섬',[45,90,135,180,-135].flatMap(a=>[0,.06,.12,.18,.24,.3].map(d=>[a+'도 '+d,1.4+d,hz,(i,t)=>({move:t<.1?null:i<at+fr(d)?go:to(a)})])));
   await worst(hz+'fps 베며 돌아섬',[90,180].flatMap(a=>[0,.1,.2,.3].map(d=>[a+'도 '+d,1.5+d,hz,i=>({attack:i===at,move:i<fr(.1)?null:i<at+fr(d)?go:to(a)})])));
   await worst(hz+'fps 톡톡 끊어 걷기',[.05,.1,.17,.25,.35].map(d=>[d+'초씩',2.2,hz,i=>({move:Math.floor(i/Math.max(1,fr(d)))%2?go:null})]));
   await worst(hz+'fps 멈췄다 바로 이어 베기',[.05,.12,.2,.3].map(d=>[d+'초',2.4,hz,i=>({foe:FOE,attack:i===at||i===at+fr(.48)||i===at+2*fr(.48),move:i>=fr(.1)&&i<at+fr(d)?go:null})]));}
 }
 console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;
}
main().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
