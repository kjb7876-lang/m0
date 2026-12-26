// R2905 라우렌과 네온의 창: 이어 치기·기술·되돌아오기에서 창 자루가 제 배와 가슴을 지나가지 않는지. 화면은 그리지 않는다
//  ① 닿는 순간 ② 이어 치는 동안 ③ 기술 ④ 거두고 서는 동안의 깊이(cm, 자기 팔에 닿는 것은 따로) ⑤ 창끝이 닿는 자리·골반·발은 예전 자리(was.json, 고치기 전에 적음)
//  ⑥ 두 손이 자루를 떨어져 쥐는지 ⑦ 손과 가슴이 튀지 않는지(초당 24·60장) ⑧ 손대지 않은 동작은 한 값도 안 바뀌었는지
//  고치기 전: MOTION=<예전 동작 폴더> node … → fail-first.txt.  WAS=1 이면 was.json 을 적는다.  한 영웅만: node … lauren
const fs=require('fs'),path=require('path'),depth=require('../r2589/depth.cjs'),spin=require('../r2589/spin.cjs'),{S}=require('../r2588/weapon.cjs'),{max,min,hypot,abs}=Math;let n=0,bad=0;
const DIR=process.env.MOTION||path.join(__dirname,'../../runtime-text/assets/r1600'),file=id=>fs.readFileSync(path.join(DIR,id+'-motion.bin'));S.load=id=>{const b=file(id);return S.RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,v===undefined?'':JSON.stringify(v));},r1=x=>Math.round(x*10)/10,ARM=/^(Arm|Elbow|Forearm)/,CLOTH=/^(Skirt|Tail|Hair|Ribbon|Cape|Coat)/,NOT=new RegExp(ARM.source+'|'+CLOTH.source),TORSO=new RegExp('^(?!Arm|Elbow|Forearm).');
const KO={lauren:'라우렌',neon:'네온'},SK={lauren:['E','R'],neon:['Q','E','R']},NEW={lauren:['chain','E','R','Rec1','Rec2','Rec3','Rec4','Rec5'],neon:['chain','Q','E','R','Rec1','Rec2','Rec3','Rec4','Rec5']},GAP=.6;
const chain=k=>[[0,{calm:false}],...Array.from({length:k},(_,i)=>[.5+i*GAP,{attack:{id:i+1,lead:.16,cd:GAP}}])],skill=s=>[[0,{calm:false}],[.5,{skill:{id:1,name:s}}]],span=(a,b,k)=>Array.from({length:k},(_,i)=>a+(b-a)*i/(k-1)),F=path.join(__dirname,'was.json');
const hash=(M,k)=>{const {b,H,at}=M,h=H.clips[k],s=H.stride*2;let v=2166136261;for(let i=at+h.at*s;i<at+(h.at+h.n+1)*s;i++)v=Math.imul(v^b[i],16777619)>>>0;return v;},raw=id=>{const b=file(id),k=b.readUInt32LE(4);return{b,H:JSON.parse(b.subarray(8,8+k)),at:8+k};};
(async()=>{const was=process.env.WAS?{}:JSON.parse(fs.readFileSync(F));
 for(const id of process.argv[2]?[process.argv[2]]:['lauren','neon']){const nm=KO[id],M=raw(id),m=S.load(id),top=r=>r.reduce((a,x)=>x.cm>a.cm?x:a),say=x=>[r1(x.cm),x.at,x.t];
  // 닿는 순간의 자리: 창끝(손에서 1.2m 앞, 두 창이 모두 이보다 길다), 골반, 두 발
  const now=[];{const rows=S.play(id,m,chain(5),.5+5*GAP,60),P=r=>r.p.slice(0,3);for(let k=0;k<5;k++){const t=.5+k*GAP+.16,s=(await spin(id,chain(k+1),t-1/60,t,1.2)).at(-1),r=rows.reduce((a,x)=>abs(x.t-t)<abs(a.t-t)?x:a);now.push([s.tip,[...P(r)],r.foot[0].slice(0,3),r.foot[1].slice(0,3)].map(p=>p.map(v=>+v.toFixed(4))));}}
  if(process.env.WAS){was[id]={now,len:Object.fromEntries(Object.entries(M.H.clips).map(([k,h])=>[k,h.n])),hash:Object.fromEntries(Object.keys(M.H.clips).map(k=>[k,hash(M,k)]))};continue;}
  const A=[];for(let k=0;k<5;k++)A.push(...span(.5+k*GAP-.02,.5+k*GAP+.54,15).map(t=>t));
  const all=await depth(id,chain(5),A,undefined,ARM),hit=await depth(id,chain(5),Array.from({length:5},(_,k)=>[.15,.175].map(x=>.5+k*GAP+x)).flat(),undefined,ARM),own=await depth(id,chain(5),A,undefined,TORSO);
  ok(top(hit).cm<=2.5,`① ${nm} 다섯 타가 닿는 순간: 자루가 몸통에 박히지 않는다(cm, 어디, 언제)`,say(top(hit)));
  ok(top(all).cm<=5,`② ${nm} 이어 치는 동안 몸통 속 깊이 5cm 아래`,say(top(all)));ok(all.filter(x=>x.cm>3).length<=4,`② ${nm} 3cm 넘게 들어간 장면이 일흔다섯 가운데 넷 아래`,all.filter(x=>x.cm>3).length);
  ok(top(own).cm<=7,`② ${nm} 제 팔에 스치는 것도 7cm 아래`,say(top(own)));
  for(const s of SK[id]){const T=M.H.clips[s].T,r=await depth(id,skill(s),span(.53,.5+T,22),undefined,ARM);ok(top(r).cm<=4.5&&r.filter(x=>x.cm>3).length<=2,`③ ${nm} ${s} 동안 몸통 속 깊이(cm, 어디, 언제, 3cm 넘은 장면 수)`,[...say(top(r)),r.filter(x=>x.cm>3).length]);}
  {let w={cm:0};for(let k=0;k<5;k++){const b=.5+k*GAP+.32,r=top(await depth(id,chain(k+1),span(b,b+.6,12),undefined,NOT));if(r.cm>w.cm)w={...r,at:(k+1)+'타 뒤 '+r.at};}ok(w.cm<=4.5,`④ ${nm} 거두고 서는 동안 몸통 속 깊이 4.5cm 아래`,say(w));}
  now.forEach((v,k)=>{const o=was[id].now[k],d=v.map((p,i)=>hypot(p[0]-o[i][0],p[1]-o[i][1],p[2]-o[i][2])*100);ok(d[0]<=16&&abs(v[0][0])<=.16&&d[1]<=3&&d[2]<=1.5&&d[3]<=1.5,`⑤ ${nm} ${k+1}타가 닿는 자리가 예전과 같다(cm: 창끝, 골반, 두 발 / 창끝이 앞줄에서 벗어난 거리)`,[...d.map(r1),r1(v[0][0]*100)]);});
  {const g=[];for(let k=0;k<5;k++){const s=(await spin(id,chain(k+1),.5+k*GAP+.16-1/60,.5+k*GAP+.16)).at(-1);g.push(r1(hypot(...s.R.map((v,i)=>v-s.L[i]))*100));}ok(min(...g)>=7,`⑥ ${nm} 닿는 순간 두 손이 자루를 떨어져 쥔다(손 사이 cm)`,g);}
  for(const fps of [24,60])for(const [what,ev,T] of [['이어 치기',chain(5),.5+5*GAP+.5],...SK[id].map(s=>[s,skill(s),.5+M.H.clips[s].T+.3])]){const rows=S.play(id,m,ev,T,fps),sp=j=>{let v=0;for(let i=1;i<rows.length;i++)v=max(v,hypot(...[0,1,2].map(k=>rows[i].p[j*3+k]-rows[i-1].p[j*3+k]))*fps);return v;},h=max(sp(5),sp(6)),c=sp(1),sole=min(...rows.map(r=>min(r.foot[0][1],r.foot[1][1])));ok(h<=26&&c<=10.5&&sole>-.015,`⑦ ${nm} ${what} 초당 ${fps}장: 손 26m/s·가슴 10.5m/s 안, 발이 땅 위`,[r1(h),r1(c),r1(sole*100)]);}
  {const w=was[id],keep=Object.keys(w.hash).filter(k=>!NEW[id].includes(k)),moved=keep.filter(k=>hash(M,k)!==w.hash[k]);ok(keep.length>=7&&!moved.length,`⑧ ${nm} 손대지 않은 동작 ${keep.length}가지는 한 값도 안 바뀜`,moved);ok(JSON.stringify(Object.fromEntries(Object.entries(M.H.clips).map(([k,h])=>[k,h.n])))===JSON.stringify(w.len),`⑧ ${nm} 동작의 가짓수와 길이는 그대로`);}}
 if(process.env.WAS){fs.writeFileSync(F,JSON.stringify(was)+'\n');console.log('적음',F);return;}
 console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);})();
