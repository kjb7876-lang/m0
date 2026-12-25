// R2574 검사: 맨손과 지팡이로 치는 세 영웅(윤서하·미카엘라·페르소나)의 이어 베기 앞쪽 타가 '서서 팔만 움직이는' 모습에서 벗어나 온몸으로 치는가.
//  앞발이 들렸다가 길게 내딛고, 골반이 뒤로 물러났다 앞으로 실리며, 닿는 순간 치는 손이 과녁 쪽으로 다 뻗어 있어야 한다. 닿는 때·길이·손대지 않은 동작은 그대로.
//  고치기 전 값은 before.json. 적는 법: MOTION=<예전 동작 파일 폴더> R2574_KEEP=1 node r2574-bold-strokes-cpu-check.cjs   /   MOTION=<폴더> 만 주면 그 폴더의 동작으로 잰다
const fs=require('fs'),path=require('path'),crypto=require('crypto'),S=require('../r1610/sim.cjs'),{hypot,max,min,acos,abs,atan2,PI,round}=Math;
const MOT=process.env.MOTION||path.join(S.ROOT,'r96/runtime-text/assets/r1600'),F=path.join(__dirname,'before.json'),KEEP=!!process.env.R2574_KEEP,was=KEEP?{}:JSON.parse(fs.readFileSync(F,'utf8'));
// 타마다: 치는 손(R/L/B). 셋째 타는 두 손을 위로 활짝 여는 타라 내딛기 대신 솟구침을 본다
const KO={seoha:'윤서하',michaela:'미카엘라',persona:'페르소나'},NEW={seoha:{1:'R',2:'L'},michaela:{1:'R',2:'R'},persona:{1:'R',2:'L',3:'B'}};
let n=0,fail=0;const ok=(c,s,d)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+s+(d===undefined?'':' '+JSON.stringify(d)));};
const raw=id=>{const b=fs.readFileSync(path.join(MOT,id+'-motion.bin')),k=b.readUInt32LE(4);return{b,H:JSON.parse(b.subarray(8,8+k)),at:8+k};},load=id=>{const {b}=raw(id);return S.RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const P=(r,j)=>[r.p[j*3],r.p[j*3+1],r.p[j*3+2]],d3=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),ang=(u,v)=>2*acos(min(1,abs(u[0]*v[0]+u[1]*v[1]+u[2]*v[2]+u[3]*v[3])))*180/PI,cm=v=>round(v*1000)/10;
const play=(id,M,q,extra,fps)=>{const cd=S.interval(id),t0=.5+(q-1)*cd;return{cd,t0,rows:S.play(id,M,Array.from({length:q},(_,k)=>[.5+k*cd,{attack:{id:101+k,lead:S.lead(id),cd}}]),t0+cd+extra,fps)};};
// 한 타를 게임과 같은 계산기로 돌려: 골반 높낮이와 앞뒤, 손과 머리가 지난 상자, 가슴이 돈 각, 빠르기, 닿는 순간의 두 발 사이와 치는 손의 뻗음
function look(id,M,q,fps=60){const {cd,t0,rows:all}=play(id,M,q,0,fps),rows=all.filter(r=>r.t>=t0-1.5/fps),b=[9,-9,9,-9,9,-9],lead=S.lead(id),w=NEW[id][q];let lo=9,hi=-9,zlo=9,zhi=-9,turn=0,hand=0,chest=0,bad=0,sole=9,lift=-9;
 const hit=rows.reduce((x,r)=>abs(r.t-t0-lead)<abs(x.t-t0-lead)?r:x);
 rows.forEach((r,i)=>{const pe=P(r,0),u=r.t-t0;lo=min(lo,pe[1]);hi=max(hi,pe[1]);if(u<=lead+.07){zlo=min(zlo,pe[2]);zhi=max(zhi,pe[2]);}if(u<lead)lift=max(lift,r.foot[0][1]);
  for(const j of [2,5,6]){const x=P(r,j);for(let k=0;k<3;k++){b[k*2]=min(b[k*2],x[k]);b[k*2+1]=max(b[k*2+1],x[k]);if(!Number.isFinite(x[k]))bad++;}}sole=min(sole,r.foot[0][1],r.foot[1][1]);turn=max(turn,ang(rows[0].q[2],r.q[2]));
  if(i){const p=rows[i-1];hand=max(hand,d3(P(r,5),P(p,5))*fps,d3(P(r,6),P(p,6))*fps);chest=max(chest,d3(P(r,1),P(p,1))*fps);}});
 const hs=(w==='B'?[5,6]:[w==='L'?HL:HR]).map(j=>P(hit,j));
 return{dip:cm(hi-lo),push:cm(zhi-zlo),box:[0,1,2].map(k=>cm(b[k*2+1]-b[k*2])),turn:+turn.toFixed(1),hand:+hand.toFixed(2),chest:+chest.toFixed(2),sole:cm(sole),lift:cm(lift),stance:cm(hypot(hit.foot[0][0]-hit.foot[1][0],hit.foot[0][2]-hit.foot[1][2])),reach:cm(min(...hs.map(h=>h[2]-P(hit,0)[2]))),aim:+max(...hs.map(h=>abs(atan2(h[0],h[2]+.3)*180/PI))).toFixed(1),bad};}
const size=a=>(a.dip/15+a.push/22+a.box[0]/70+a.box[1]/60+a.box[2]/80+a.turn/60)/6;
let HR=5,HL=6;
for(const id in NEW){const M=load(id),R=raw(id),S0=R.H.stride,hash=k=>{const h=R.H.clips[k],q=R.at+h.at*S0*2;return crypto.createHash('sha256').update(R.b.subarray(q,q+(h.n+1)*S0*2)).digest('hex').slice(0,16);};
 {const r=play(id,M,1,0,60).rows[0];if(P(r,5)[0]>P(r,6)[0]){HR=6;HL=5;}else{HR=5;HL=6;}}
 const Q=Object.keys(NEW[id]).map(Number);
 if(KEEP){was[id]={len:R.b.length,hash:Object.fromEntries(Object.keys(R.H.clips).map(k=>[k,hash(k)])),T:Object.fromEntries(Object.entries(R.H.clips).map(([k,h])=>[k,h.n])),look:Object.fromEntries(Q.map(q=>[q,look(id,M,q)]))};continue;}
 const w=was[id],mine=new Set(['chain',...Q.map(q=>'Rec'+q),'Rec'+(Q.at(-1)+1)]),rest=Object.keys(w.hash).filter(k=>!mine.has(k)),moved=rest.filter(k=>hash(k)!==w.hash[k]);
 ok(rest.length>=8&&!moved.length,KO[id]+' 손대지 않은 동작 '+rest.length+'가지는 한 값도 안 바뀜',moved);
 ok(Object.keys(R.H.clips).join()===Object.keys(w.T).join()&&Object.entries(R.H.clips).every(([k,h])=>h.n===w.T[k]),KO[id]+' 동작의 가짓수와 길이가 그대로(닿는 때도 그대로)');
 const hits=[];
 for(const q of [1,2,3,4]){const {t0,rows}=play(id,M,q,0,60),t=t0+S.lead(id);hits.push(rows.reduce((x,r)=>abs(r.t-t)<abs(x.t-t)?r:x));}
 {let lo=9;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const s=[1,2,5,6].map(k=>d3(P(hits[i],k),P(hits[j],k))).reduce((a,b)=>a+b)/4;lo=min(lo,s);}ok(lo>=.09,KO[id]+' 네 타가 닿는 순간 서로 다른 모습(머리·가슴·두 손이 평균 9cm 넘게 다름)',cm(lo));}
 for(const q of Q){const a=look(id,M,q),o=w.look[q],g=size(a)/size(o),nm=KO[id]+' '+q+'타',sl=look(id,M,q,24),fs2=look(id,M,q,144),up=NEW[id][q]==='B';
  ok(g>=1.15,nm+' 몸을 더 크게 쓴다(고치기 전의 1.15배 넘게)',[+g.toFixed(2),'골반 높이 '+o.dip+'→'+a.dip,'앞뒤 '+o.push+'→'+a.push,'상자 '+o.box+'→'+a.box,'가슴 '+o.turn+'→'+a.turn]);
  if(up)ok(a.dip>=24&&a.box[1]>=70,nm+' 깊이 웅크렸다가 온몸으로 솟는다(골반 24cm, 손 70cm 넘게)',[a.dip,a.box[1]]);
  else ok(a.stance>=62&&a.push>=(q===1?25:17),nm+' 닿는 순간 두 발이 넓고(62cm) 몸무게가 앞으로 실린다('+(q===1?25:17)+'cm)',['고치기 전 '+o.stance+' · '+o.push,a.stance,a.push]);
  if(q===1)ok(a.lift>=5,nm+' 앞발을 들었다가 내딛는다(5cm 넘게)',['고치기 전 '+o.lift,a.lift]);
  ok(a.reach>=o.reach-3&&a.aim<=20,nm+' 닿는 순간 치는 손이 과녁 쪽으로 뻗어 있다',['뻗음 '+o.reach+'→'+a.reach,'어긋남 '+a.aim+'도']);
  ok(!a.bad&&!sl.bad&&a.hand<=26&&a.chest<=10.5,nm+' 튀지 않는다(손 초당 26m, 가슴 10.5m 안)',[a.hand,a.chest]);
  ok(min(a.sole,sl.sole,fs2.sole)>-1.5,nm+' 발이 땅을 뚫지 않는다(cm, 초당 24·60·144장)',[a.sole,sl.sole,fs2.sole]);
  const cd=S.interval(id),cut=[.08,.2,.3].map(u=>S.turn(S.play(id,M,[...Array.from({length:q},(_,k)=>[.5+k*cd,{attack:{id:101+k,lead:S.lead(id),cd}}]),[.5+(q-1)*cd+u,{moving:true,vel:[0,1],yaw:0}]],.5+(q-1)*cd+u+.7,60),60,S.QN,.5).v);
  ok(max(...cut)<=95,nm+' 어느 때 끊고 달려도 관절이 한 장면에 95도 넘게 돌지 않는다',cut.map(v=>round(v)));}}
if(KEEP){fs.writeFileSync(F,JSON.stringify(was));console.log('적음',fs.statSync(F).size);}else{console.log((fail?'실패 '+fail+'/'+n:'통과 '+n+'/'+n));process.exitCode=fail?1:0;}
