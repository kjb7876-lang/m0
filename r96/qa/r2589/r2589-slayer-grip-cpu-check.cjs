// R2589 슬레이어의 대검: ① 앞뒤가 같은 칼인지 ② 동작이 바뀔 때 손 안에서 반 바퀴 헛돌지 않는지 ③ 쥐는 쪽이 바뀌어도 보이는 칼은 한 장면도 튀지 않는지
//  ④ 쉬기·막기·점멸에서 칼이 제 몸속으로 들어가지 않는지 ⑤ 때리는 순간의 칼과 두 손이 예전 그대로인지(was.json, 고치기 전에 적음)
//  고치기 전: SRC=<예전 client-source> MOT=<예전 slayer-motion.bin> node … → fail-first.txt.  WAS=1 이면 was.json 을 적는다
const fs=require('fs'),path=require('path'),spin=require('./spin.cjs'),depth=require('./depth.cjs'),weapon=require('../r2588/weapon.cjs'),{abs,max,min,hypot,acos,PI}=Math;let bad=0,n=0;
const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,v===undefined?'':JSON.stringify(v));},r1=x=>Math.round(x*10)/10,span=(a,b,k)=>Array.from({length:k},(_,i)=>a+(b-a)*i/(k-1));
const hit=k=>[[0,{calm:false}],...Array.from({length:k+1},(_,i)=>[.5+i*.6,{attack:{id:i+1,lead:.25,cd:.6}}])],skill=s=>[[0,{calm:false}],[.5,{skill:{id:1,name:s}}]];
(async()=>{
 {const W=await weapon.rigid('slayer',null,weapon.NODE.slayer),X=W.X,cell=new Map(),G=.01,key=(a,b,c)=>a+','+b+','+c;for(let i=0;i<X.length;i+=3){const k=key(...[0,1,2].map(j=>Math.floor(X[i+j]/G)));if(!cell.has(k))cell.set(k,[]);cell.get(k).push(i);}
  let worst=0,sum=0;for(let i=0;i<X.length;i+=3){const p=[-X[i],X[i+1],-X[i+2]],c=p.map(v=>Math.floor(v/G));let m=G;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let d=-1;d<2;d++)for(const j of cell.get(key(c[0]+a,c[1]+b,c[2]+d))||[])m=min(m,hypot(X[j]-p[0],X[j+1]-p[1],X[j+2]-p[2]));worst=max(worst,m);sum+=m;}
  ok(worst<.004&&sum/(X.length/3)<.0005,'① 대검은 반 바퀴 돌려도 같은 칼(꼭짓점 어긋남 mm: 가장 큰 것, 평균)',[r1(worst*1000),Math.round(sum/(X.length/3)*1e5)/100]);}
 const J=[['첫째 타를 거두고 서기',hit(0),1.6,2.4,130],['둘째 타를 거두고 서기',hit(1),2.05,2.9,110],['셋째 타를 거두고 서기',hit(2),2.6,3.4,110],['넷째 타를 거두고 서기',hit(3),3.4,4.1,110],['다섯째 타를 거두고 서기',hit(4),4,4.7,110],['E 를 마치고 서기',skill('E'),1.1,1.9,110],['R 을 마치고 서기',skill('R'),1.75,2.5,110],['점멸',skill('Dash'),.5,1.4,150],['막기를 들고 내리기',[[0,{calm:false}],[.5,{guard:true}],[1.1,{guard:false}]],.5,1.8,90],['쉬다가 싸울 자세',[[0,{calm:true}],[1.2,{calm:false}]],1.15,2,90],['싸우다가 쉬는 자세',[[0,{calm:false}],[1.2,{calm:true}]],1.15,2.3,90]];
 let jump=0,at='';for(const [m,e,a,b,lim] of J){const r=await spin('slayer',e,a,b),s=r.reduce((q,x)=>q+abs(x.spin),0);ok(s<=lim,`② ${m}: 손 안에서 칼이 도는 각의 합이 ${lim}도 아래`,Math.round(s));}
 for(const [m,e,a,b] of [...J,...['Q','W','E','R'].map(s=>[s,skill(s),.48,1.9]),['달리기 앞뒤',[[0,{calm:false}],[.5,{moving:true}],[1.3,{moving:false}]],.48,2]]){const r=await spin('slayer',e,a,b);for(let i=1;i<r.length;i++){const p=r[i-1].face,q=r[i].face,v=acos(max(-1,min(1,p[0]*q[0]+p[1]*q[1]+p[2]*q[2])))*180/PI;if(v>jump){jump=v;at=m+' '+r[i].t.toFixed(2);}}}
 ok(jump<75,'③ 칼의 넓은 면은 한 장면에 75도 넘게 돌지 않는다(뒤집힘이 눈에 보이지 않음)',[r1(jump),at]);
 const deep=async(e,t)=>{const r=await depth('slayer',e,t);return r1(max(...r.map(x=>x.cm)));};
 {const v=await deep([[0,{calm:true}]],span(.8,5.4,12));ok(v<=.8,'④ 쉬는 자세: 칼이 몸속으로 들어가지 않는다(cm)',v);
  const w=(await weapon('slayer',[[0,{calm:true}]],span(.8,5.4,8))).map(x=>x.n+x.cl);ok(max(...w)<=12,'④ 쉬는 자세: 칼자루가 외투를 꿰뚫지 않는다(꿰뚫은 곳)',w);
  const g=await deep([[0,{calm:false}],[.5,{guard:true}]],span(.68,2.6,10));ok(g<=2,'④ 막기: 칼과 날밑이 가슴에 박히지 않는다(cm)',g);
  const d=await deep(skill('Dash'),span(.53,.96,14));ok(d<=2.5,'④ 점멸: 칼이 오른팔과 어깨를 지나지 않는다(cm)',d);
  const s=await deep([[0,{calm:false}]],span(1,4,8));ok(s<=3,'④ 싸울 자세(그대로): 어깨에 닿기만 한다(cm)',s);}
 {const r=await spin('slayer',[[0,{calm:true}]],.8,5.6,1.505),lo=min(...r.map(x=>x.tip[1])),hi=max(...r.map(x=>x.tip[1]));ok(lo>.01&&hi<.12,'④ 늘어뜨린 칼끝은 땅 바로 위(m)',[lo,hi].map(v=>Math.round(v*1000)/1000));}
 const F=path.join(__dirname,'was.json'),C=[...[0,1,2,3,4,5].map(k=>[(k+1)+'타가 닿는 순간',hit(k),.5+k*.6+.25]),['Q .32',skill('Q'),.82],['W .25',skill('W'),.75],['E .26',skill('E'),.5+.183/* 12-31 R4154: 대검을 붉은 반월에 맞추며 .26초의 자세가 .18초로 옮겨졌다. 자세는 그대로다 */],['R .55',skill('R'),1.05],['쓰러짐',[[0,{calm:false}],[.5,{dead:true}]],2.6]],O={};
 for(const [m,e,t] of C){const x=(await spin('slayer',e,t-1/60,t)).at(-1);O[m]=['tip','end','R','L','head'].map(k=>x[k].map(v=>+v.toFixed(4)));}
 if(process.env.WAS){fs.writeFileSync(F,'{\n'+Object.entries(O).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');console.log('적음',F);return;}
 const old=JSON.parse(fs.readFileSync(F));ok(Object.keys(old).length===C.length,'⑤ 견줄 표가 열한 순간을 담고 있다');for(const [m] of C){const d=O[m].map((p,i)=>hypot(...p.map((v,k)=>v-old[m][i][k])));ok(max(...d)<.015,`⑤ ${m}: 칼끝·칼자루·두 손·머리가 예전 자리(mm)`,d.map(v=>r1(v*1000)));}
 console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);
})();
