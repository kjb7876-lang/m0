// R2571 검사: 아직 몸을 덜 쓰던 기술과, 이어 베기의 마지막 한 방이 정말 더 크게 움직이는가, 그러면서 튀지 않고 닿는 때가 그대로인가, 손대지 않은 동작은 한 값도 안 바뀌었는가.
//  윤서하와 미카엘라는 넷째 타가 네 타 가운데 가장 작았다 → 셋째 타에서 솟아 그대로 뛰어올라 한 바퀴 돌고, 내려오며 온몸으로 친다(닿는 때는 그대로).
//  고치기 전 값은 before.json 에 적어 두었다. 적는 법: MOTION=<예전 동작 파일 폴더> R2571_KEEP=1 node r2571-bold-moves-cpu-check.cjs   /   MOTION=<폴더> 만 주면 그 폴더의 동작으로 잰다
//  R3101(12-26): 셋째 화살을 놓은 뒤 뒤집히던 오른 손목의 장면 여섯을 이어, 헌터의 이어 쏘기(chain) 지문만 새 값으로 적음. 나머지 칸과 한도는 그대로
//  R2917(12-26, 사용자가 시킨 새 총 드는 자세): 기억사수의 달리기(run) 칸만 새 값으로 다시 적음. 나머지 칸과 한도는 그대로
//  12-26 R2588: 소총을 뚫던 기억사수의 왼팔을 모든 동작에서 고쳐, 손대지 않았다고 보던 동작의 지문을 새 값으로 적음(크기를 견주는 look 값은 그대로)
//  12-26 R2906: 왼 손목을 펴느라 다시 구운 기억사수의 이어 쏘기·달리기·E·R·Rec3~5 지문만 새 값으로 적음. 고치기 전 크기는 그대로 지킴
//  12-26 R2905: 네온의 이어 치기·E·R·되돌아오기 지문만 새 값으로 적음(창 자루가 배를 지나지 않게 다시 구움). 고치기 전 크기(Q 1.12배)는 그대로 지킴
//  12-26 R2589: 대검이 몸을 뚫던 슬레이어의 쉬기(calm)·막기(Guard)·점멸(Dash) 지문만 새 값으로 적음. 나머지 동작의 지문은 그대로
//  12-26 R2587: 활이 몸을 뚫던 헌터의 쉬기(calm)와 달리기(run) 지문만 새 값으로 적음. 나머지 동작의 지문은 그대로
const fs=require('fs'),path=require('path'),crypto=require('crypto'),S=require('../r1610/sim.cjs'),{hypot,max,min,acos,abs,PI,round}=Math;
const MOT=process.env.MOTION||path.join(S.ROOT,'r96/runtime-text/assets/r1600'),F=path.join(__dirname,'before.json'),KEEP=!!process.env.R2571_KEEP,was=KEEP?{}:JSON.parse(fs.readFileSync(F,'utf8'));
const KO={gunner:'기억사수',hunter:'헌터',seoha:'윤서하',michaela:'미카엘라',slayer:'슬레이어',neon:'네온'},NEW={gunner:['E'],hunter:['Q'],seoha:['베기4'],michaela:['베기4'],slayer:['W'],neon:['Q','W']};
let n=0,fail=0;const ok=(c,s,d)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+s+(d===undefined?'':' '+JSON.stringify(d)));};
const raw=id=>{const b=fs.readFileSync(path.join(MOT,id+'-motion.bin')),k=b.readUInt32LE(4),H=JSON.parse(b.subarray(8,8+k));return{b,H,at:8+k};},load=id=>{const {b}=raw(id);return S.RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const P=(r,j)=>[r.p[j*3],r.p[j*3+1],r.p[j*3+2]],d3=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),ang=(u,v)=>2*acos(min(1,abs(u[0]*v[0]+u[1]*v[1]+u[2]*v[2]+u[3]*v[3])))*180/PI;
// 한 동작을 게임과 같은 계산기로 돌려: 몸이 쓴 자리(골반 높낮이, 손과 머리가 지난 상자), 가슴이 돈 각, 손·가슴 빠르기, 무기 손이 가장 멀리 나간 때, 한 장면에 관절이 돈 각
function look(id,M,c,fps=60){const cd=S.interval(id),q4=c==='베기4',ev=q4?[0,1,2,3].map(q=>[.5+q*cd,{attack:{id:101+q,lead:S.lead(id),cd}}]):[[.5,{skill:{id:101,name:c}}]],t0=q4?.5+3*cd:.5,T=q4?t0+cd:.5+M.clips[c].T;
 const rows=S.play(id,M,ev,T,fps).filter(r=>r.t>=t0-1.5/fps),b=[9,-9,9,-9,9,-9];let lo=9,hi=-9,turn=0,hand=0,chest=0,far=-9,at=0,bad=0,sole=9;
 rows.forEach((r,i)=>{const pe=P(r,0);lo=min(lo,pe[1]);hi=max(hi,pe[1]);for(const j of [2,5,6]){const x=P(r,j);for(let k=0;k<3;k++){b[k*2]=min(b[k*2],x[k]);b[k*2+1]=max(b[k*2+1],x[k]);if(!Number.isFinite(x[k]))bad++;}}sole=min(sole,r.foot[0][1],r.foot[1][1]);
  turn=max(turn,ang(rows[0].q[2],r.q[2]));if(i){const p=rows[i-1];hand=max(hand,d3(P(r,5),P(p,5))*fps,d3(P(r,6),P(p,6))*fps);chest=max(chest,d3(P(r,1),P(p,1))*fps);}const z=P(r,6)[2];if(z>far+.004){far=z;at=r.t-t0;}});
 return{dip:round((hi-lo)*1000)/10,box:[0,1,2].map(k=>round((b[k*2+1]-b[k*2])*1000)/10),turn:+turn.toFixed(1),hand:+hand.toFixed(2),chest:+chest.toFixed(2),at:+at.toFixed(3),sole:round(sole*1000)/10,bad};}
const size=a=>(a.dip/15+a.box[0]/70+a.box[1]/60+a.box[2]/80+a.turn/60)/5;
for(const id in NEW){const M=load(id),R=raw(id),S0=R.H.stride,hash=k=>{const h=R.H.clips[k],q=R.at+h.at*S0*2;return crypto.createHash('sha256').update(R.b.subarray(q,q+(h.n+1)*S0*2)).digest('hex').slice(0,16);};
 if(KEEP){was[id]={leap:null,len:R.b.length,hash:Object.fromEntries(Object.keys(R.H.clips).map(k=>[k,hash(k)])),T:Object.fromEntries(Object.entries(R.H.clips).map(([k,h])=>[k,h.n])),look:Object.fromEntries(NEW[id].map(c=>[c,look(id,M,c)]))};continue;}
 const w=was[id],mine=new Set(NEW[id].flatMap(c=>c==='베기4'?['chain','Rec3','Rec4'/* 셋째와 넷째 타에서 돌아오는 길 */]:[c])),rest=Object.keys(w.hash).filter(k=>!mine.has(k)),moved=rest.filter(k=>hash(k)!==w.hash[k]);
 ok(rest.length>=8&&!moved.length,KO[id]+' 손대지 않은 동작 '+rest.length+'가지는 한 값도 안 바뀜',moved);
 ok(Object.keys(R.H.clips).join()===Object.keys(w.T).join()&&Object.entries(R.H.clips).every(([k,h])=>h.n===w.T[k]),KO[id]+' 동작의 가짓수와 길이가 그대로');
 {const c4=NEW[id].includes('베기4');if(c4){const cd=S.interval(id),R3=S.play(id,M,[0,1,2,3].map(q=>[.5+q*cd,{attack:{id:101+q,lead:S.lead(id),cd}}]),.5+4*cd,60).filter(r=>r.t>=.5+2*cd+S.lead(id)),t3=.5+3*cd+S.lead(id),air=R3.filter(r=>r.t<t3&&min(r.foot[0][1],r.foot[1][1])>.03),up=max(...air.map(r=>P(r,0)[1])),hit=R3.reduce((a,r)=>abs(r.t-t3)<abs(a.t-t3)?r:a),land=min(hit.foot[0][1],hit.foot[1][1]);
  ok(air.length>=10&&air.length<=26&&up-P(hit,0)[1]>=.24&&land<=.03,KO[id]+' 마지막 타: 두 발이 떴다가(.17~.43초), 닿는 순간에는 디디고 있고 골반이 24cm 넘게 내려온다',[+(air.length/60).toFixed(2),round((up-P(hit,0)[1])*100),round(land*1000)/10]);}}
 for(const c of NEW[id]){const a=look(id,M,c),o=w.look[c],g=size(a)/size(o),nm=KO[id]+' '+c,sl=look(id,M,c,24),fs2=look(id,M,c,144);
  ok(g>=1.12,nm+' 몸을 더 크게 쓴다(고치기 전의 1.12배 넘게)',[+g.toFixed(2),'골반 '+o.dip+'→'+a.dip,'상자 '+o.box+'→'+a.box,'가슴 '+o.turn+'→'+a.turn]);
  ok(!a.bad&&!sl.bad&&a.hand<=26&&a.chest<=10.5,nm+' 튀지 않는다(손 초당 26m, 가슴 10.5m 안)',[a.hand,a.chest]);
  ok(min(a.sole,sl.sole,fs2.sole)>-1.5,nm+' 발이 땅을 뚫지 않는다(cm, 초당 24·60·144장)',[a.sole,sl.sole,fs2.sole]);
  ok(S.turn(S.play(id,M,[[.5,c==='베기4'?{attack:{id:9,lead:S.lead(id),cd:S.interval(id)}}:{skill:{id:9,name:c}}],[.5+(c==='베기4'?.2:M.clips[c].T*.45),{moving:true,vel:[0,1],yaw:0}]],2.4,60),60,S.QN,.5).v<=95,nm+' 도중에 달려도 관절이 한 장면에 95도 넘게 돌지 않는다');}}
if(KEEP){fs.writeFileSync(F,JSON.stringify(was));console.log('적음',fs.statSync(F).size);}else{console.log((fail?'실패 '+fail+'/'+n:'통과 '+n+'/'+n));process.exitCode=fail?1:0;}
