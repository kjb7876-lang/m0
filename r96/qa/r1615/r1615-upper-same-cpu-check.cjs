// R1615 검사: 발을 붙이느라 윗몸과 손을 건드리지 않았는가. 골반·가슴·머리·두 팔뚝·두 손의 세계 자리를 고치기 전 코드로 적어 둔 값(upper-was.json)과 견준다
//  서서 이어 베기 전부, 기술 다섯, 달리다 멈추기. 적는 법: SRC=<예전 코드> R1615_KEEP=1 node r1615-upper-same-cpu-check.cjs
//  12-25 R1619·R2570: 과감하게 다시 짠 동작 열세 칸(기억사수 베기·R, 헌터 W·R, 윤서하 Q·W, 라우렌 Q·W, 페르소나 Q·W·E, 미카엘라 W·E)만 새 값으로 다시 적음. 나머지 칸은 처음 적은 그대로
//  12-26 R2575: 떠나고 멈출 때의 무게를 넣어 달리다 멈추기 줄거리(아홉 영웅의 "달리기" 칸)만 새 값으로 다시 적음. 베기·기술 칸은 그대로
//  12-26 R2571: 다시 짠 동작 일곱 칸(슬레이어 W, 윤서하 베기, 네온 Q·W, 미카엘라 베기, 헌터 Q, 기억사수 E)만 새 값으로 다시 적음. 나머지 칸은 그대로
//  12-26 R2900: 아래로 달릴 때 두 다리가 보이도록 총을 옆으로 눕혀, 기억사수의 "달리기" 칸(왼손 6.3cm)만 새 값으로 다시 적음. 한도 1.5cm 와 나머지 칸은 그대로
//  12-26 R2588: 소총을 뚫던 왼팔을 몸 왼쪽으로 빼서 기억사수 줄만 새 값으로 다시 적음(왼팔과, 달리기·쉬기의 총 든 자리). 한도와 나머지 영웅은 그대로. 총·오른손·머리·골반·발이 그대로인지는 qa/r2588 이 본다
//  12-26 R2906: 기억사수의 왼손이 넷째 발에서 총열 앞으로 밀리고 달릴 때 총열을 감싸게 해, 그 한 줄만 새 값으로 다시 적음(골반·두 발·오른손은 그대로)
//  12-26 R2905: 라우렌·네온의 창 자루가 배를 지나지 않게 두 손을 오른쪽 옆구리로 옮겨 두 줄만 새 값으로 다시 적음(골반과 두 발은 그대로, qa/r2905 ⑤)
//  12-26 R2589: 대검이 손 안에서 반 바퀴 헛돌지 않게 가까운 날로 쥐게 하고 쉬기·막기·점멸 자세를 고쳐, 슬레이어 줄만 새 값으로 다시 적음(가장 큰 차이 = 달리기로 넘어가는 .1초 동안의 왼손 2.55cm, 오른손·머리·발은 그대로). 한도와 나머지 영웅은 그대로
//  12-26 R2587: 활이 가슴을 뚫지 않게 활 든 팔을 앞으로 내밀어, 헌터의 "달리기" 칸만 새 값으로 다시 적음(가장 큰 차이 10.4cm). 한도 1.5cm 와 나머지 칸은 그대로
//  12-28 R3104: 사용자가 허우적거린다고 한 궁극기를 세 획으로 다시 짜서, 라우렌의 R 칸만 새 값으로 다시 적음. 한도와 나머지 칸은 그대로
//  12-26 R2917(사용자가 시킨 새 총 드는 자세): 기억사수 줄만 새 값으로 다시 적음(달리기의 두 팔과 총). 한도와 나머지 영웅은 그대로
const fs=require('fs'),path=require('path'),S=require('../r1610/sim.cjs'),{play}=S,{max,hypot}=Math,KO={slayer:'슬레이어',seoha:'윤서하',neon:'네온',michaela:'미카엘라',lauren:'라우렌',hunter:'헌터',persona:'페르소나',ego:'EGO',gunner:'기억사수'},NAMES=['골반','가슴','머리','왼 팔뚝','오른 팔뚝','왼손','오른손'],F=path.join(__dirname,'upper-was.json'),keep=process.env.R1615_KEEP?{}:JSON.parse(fs.readFileSync(F,'utf8'));let n=0,fail=0;const ok=(c,s,d)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+s+' '+JSON.stringify(d));};
for(const id of Object.keys(KO)){const m=S.load(id),cd=S.interval(id),L=S.lead(id),sk=['Q','W','E','R','F'].filter(s=>m.clips[s]);let c=100;const sc=[['베기',[...Array(m.strokes)].map((_,q)=>[.5+q*cd,{attack:{id:++c,lead:L,cd}}]),m.strokes*cd+1.6],...sk.map(s=>[s,[[.5,{skill:{id:++c,name:s}}]],m.clips[s].T+1.2]),['달리기',[[.4,{moving:true,vel:[0,1],yaw:0}],[1.4,{moving:false}]],2.4]],got={};
 for(const [k,ev,T] of sc)got[k]=play(id,m,ev,T,60).filter((_,i)=>i%18===12).map(r=>[...r.p.slice(0,21)].map(v=>Math.round(v*1000)));
 if(process.env.R1615_KEEP){keep[id]=got;continue;}
 let far=0,at='',cnt=0;for(const k in keep[id])keep[id][k].forEach((was,i)=>{const now=(got[k]||[])[i]||[];for(let j=0;j<7;j++){cnt++;const d=hypot(was[j*3]-now[j*3],was[j*3+1]-now[j*3+1],was[j*3+2]-now[j*3+2])/10;if(!(d<=far)){far=d;at=k+' '+NAMES[j];}}});
 ok(cnt>=200&&far<=1.5,KO[id]+' 골반·가슴·머리·팔·손이 고치기 전 자리에서 1.5cm 안(가장 먼 cm, 어디, 견준 수)',[+far.toFixed(2),at,cnt]);}
if(process.env.R1615_KEEP){fs.writeFileSync(F,JSON.stringify(keep));console.log('적음',fs.statSync(F).size);}else{console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;}
