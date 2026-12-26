// R1610 검사: 동작과 동작 사이가 자연스럽게 이어지는가(사용자 12-24 "1,2 번은 너가 충분이 aaa급으로 해줄수 있는거 아닌가": 1 = 동작이 자연스럽게 이어지기, 2 = 끊김 없이 달리기)
//  새 3D 몸 아홉(환도는 qa/r1587)을 게임과 같은 순서로 돌려 재는 것:
//  ① 첫걸음 ② 달리다 꺾기 ③ 멈춤 ④ 베다가·기술 쓰다가 떠나기 ⑤ 달려와 바로 베기·기술, 달리면서 베기·기술 ⑥ 공격·기술 도중 점멸에서 발이 땅에 끌린 길이, 무릎과 팔이 한 장면에 도는 각
//  ⑦ 베는 순간 몸이 상대를 보는가 ⑧ 베는 순간의 손 자리와 때는 예전 그대로인가 ⑨ 각성 중 점멸도 점멸로 알아보는가 ⑩ 씨앗을 둔 자동 플레이(아무 때나 누르기) 60·24·144장면
//  node r1610-cpu-check.cjs [영웅,영웅]    SRC=<폴더> 는 그 폴더의 코드로 돌린다
const S=require('./sim.cjs'),{D,play,drag,turn,hover,wrap,far}=S,{sin,cos,PI,abs,max,min,hypot}=Math,IDS=['slayer','seoha','neon','michaela','lauren','hunter','persona','ego','gunner'],KO={slayer:'슬레이어',seoha:'윤서하',neon:'네온',michaela:'미카엘라',lauren:'라우렌',hunter:'헌터',persona:'페르소나',ego:'EGO',gunner:'기억사수'};
const LEG=['Thigh_L','Shin_L','Thigh_R','Shin_R'],ARM=['Arm_L','Forearm_L','Arm_R','Forearm_R'];
// 고치기 전 값(cm): 꺾기 34~55, 멈춤 .7~43, 베다가 떠나기 28~117, 기술에서 떠나기 59~172, 달려와 치기 20~63, 달리며 치기 1~167, 점멸 27~82
const CM={'첫걸음':9.5,'달리다 꺾기':10,'멈춤':8,'베다가 떠나기':16,'기술 쓰다가 떠나기':12,'달려와 치기':14,'달리면서 치기':10,'공격·기술 도중 점멸':14},LEGDEG=60,ARMDEG=72;
function hero(id){let n=0,fail=0;const ok=(c,s,d)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+KO[id]+' '+s+(d===undefined?'':' '+JSON.stringify(d)));};
 const m=S.load(id),cd=S.interval(id),L=S.lead(id),sk=['Q','W','E','R','F'].filter(s=>m.clips[s]);let c=100;const hit=()=>({attack:{id:++c,lead:L,cd}}),use=s=>({skill:{id:++c,name:s}}),any=s=>s==='A'?hit():use(s),go=a=>({moving:true,vel:[sin(a/D),cos(a/D)],yaw:a/D}),r1=v=>+v.toFixed(1);
 const F=60,worst={},leg={v:0},arm={v:0};let up={v:0};
 const run=(k,ev,t0,T,x)=>{const r=play(id,m,ev,t0+T,F),d=drag(r,t0),l=turn(r,F,LEG,t0),a=turn(r,F,ARM,t0);if(!(k in worst)||d.v>worst[k].v)worst[k]={v:d.v,x:x+' '+d.st};if(l.v>leg.v)Object.assign(leg,l,{x:k+' '+x});if(a.v>arm.v)Object.assign(arm,a,{x:k+' '+x});return r;};
 for(const a of [0,45,90,135,180])run('첫걸음',[[.5,go(a)]],.5,.9,a+'도');
 const U=[.44,.5,.56,.62,.68,.74,.8,.86];for(const u of U)for(const a of [60,90,135,180])run('달리다 꺾기',[[.4,go(0)],[.4+u,go(a)]],.4+u,.7,a+'도 @'+u);
 for(const u of U){const r=run('멈춤',[[.4,go(0)],[.4+u,{moving:false}]],.4+u,.8,'@'+u),h=hover(r,F,.4+u);if(h.v>up.v)up=h;}
 for(let k=0;k<m.strokes;k++)for(const f of [.35,.7,1.05])for(const a of [0,120]){const ev=[];for(let q=0;q<=k;q++)ev.push([.5+q*cd,hit()]);const t=.5+(k+f)*cd;ev.push([t,go(a)]);run('베다가 떠나기',ev,t,.7,(k+1)+'타 '+a+'도 @'+f);}
 for(const s of sk)for(const f of [.2,.5,.8]){const t=.5+f*m.clips[s].T;run('기술 쓰다가 떠나기',[[.5,use(s)],[t,go(120)]],t,.7,s+'@'+f);}
 for(const u of [.5,.62,.74,.86])for(const s of ['A',...sk]){run('달려와 치기',[[.4,go(0)],[.4+u,{moving:false,...any(s)}]],.4+u,.6,s+'@'+u);run('달리면서 치기',[[.4,go(0)],[.4+u,any(s)]],.4+u,.6,s+'@'+u);}
 for(const u of [.1,.3,.5])for(const s of ['A',...sk])run('공격·기술 도중 점멸',[[.5,any(s)],[.5+u,{...use('Dash'),jump:[0,3.8]}]],.5+u+2/F,.7,s+'@'+u);
 for(const k of Object.keys(CM))ok(worst[k].v<=CM[k],`${k}: 땅에 붙은 발이 ${CM[k]}cm 넘게 끌리지 않음`,[r1(worst[k].v),worst[k].x]);
 ok(up.v<=.12,'멈출 때 두 발이 함께 떠서 헤엄치지 않음(.12초 안에 앞발로 버팀)',+up.v.toFixed(2));
 ok(leg.v<=LEGDEG&&arm.v<=ARMDEG,`동작이 바뀔 때 한 장면에 허벅지·정강이 ${LEGDEG}도, 팔 ${ARMDEG}도 넘게 휙 돌지 않음`,[[r1(leg.v),leg.j,leg.x],[r1(arm.v),arm.j,arm.x]]);
 // ⑦ 옆과 뒤의 상대를 쳐도 닿는 순간에는 몸이 다 돌아 있다(총은 누른 장면에 겨누는 길이 따로 있다: qa/r1609)
 if(id!=='gunner'){const e=[90,135,180].map(a=>{const r=play(id,m,[[.5,{yaw:a/D,...hit()}]],.5+L+.1,F),q=r.find(x=>x.t>=.5+L-1e-6);return abs(wrap(q.yaw-q.goal))*D;});ok(max(...e)<=8.5,'옆·뒤의 상대를 칠 때 닿는 순간 몸이 95% 넘게 돌아 있음(90·135·180도에서 남은 각)',e.map(r1));}
 // ⑧ 때와 자세는 그대로: 서서 이어 벨 때 닿는 순간의 두 손 자리를 고치기 전에 적어 둔 값과 견준다
 //  12-26 R2906: 기억사수가 넷째 발부터 왼손을 총열 앞으로 미는 것(3~7cm)을 그 줄만 새 값으로 적음. 총을 쥔 오른손은 2cm 안 그대로, 한도 2cm 도 그대로
 //  12-26 R2905: 라우렌·네온의 두 손을 가슴 앞에서 오른쪽 옆구리로 일부러 옮겨(17~26cm) 두 줄만 새 값으로 적음. 창끝이 닿는 자리는 8cm 안(qa/r2905 ⑤). 한도 2cm 는 그대로
 //  12-26 R2588: 소총을 뚫던 기억사수의 왼팔을 고쳐 기억사수의 왼손 값만 새로 적음(11.7cm 옮겨짐). 오른손 값과 한도 2cm 는 그대로
 //  12-26 R2571: 윤서하·미카엘라의 넷째 획을 일부러 더 크게 다시 짜서 그 두 줄만 새 값으로 적음
 {const was=require('./hit-pose.json')[id],ev=[];for(let k=0;k<m.strokes;k++)ev.push([.5+k*cd,hit()]);const r=play(id,m,ev,.5+m.strokes*cd+.1,F),d=ev.map(([t],k)=>{const q=r.find(x=>x.t>=t+L-1e-6);return max(...[0,1].map(h=>hypot(...[0,1,2].map(i=>q.p[(5+h)*3+i]-was[k][h*3+i]))))*100;});ok(was.length===m.strokes&&d.every(x=>x<2),'서서 이어 벨 때 닿는 순간의 손 자리가 고치기 전과 같음(cm)',d.map(r1));}
 // ⑩ 자동 플레이. 40초씩, 같은 씨앗은 늘 같은 줄거리
 for(const [fps,seeds,cap,many] of [[60,[1,2,3],24,3],[24,[4],34,3],[144,[5],20,2]]){let v={v:0},cnt=0,sunk=0,nan=0,lg={v:0};for(const seed of seeds){const T=40,r=play(id,m,S.script(id,m,seed,T),T,fps),d=drag(r),l=turn(r,fps,['Shin_L','Shin_R']);if(d.v>v.v)v={...d,seed};if(l.v>lg.v)lg=l;const s=[0,0],hot=[0,0];for(let i=1;i<r.length;i++){const a=r[i],b=r[i-1];if(!a.p.every(Number.isFinite))nan++;for(const f of [0,1]){const p=a.foot[f],q=b.foot[f];sunk=max(sunk,-p[1]);if(far(a,b)||p[1]>=.02||q[1]>=.02){s[f]=hot[f]=0;continue;}s[f]+=hypot(p[0]-q[0],p[2]-q[2])*100;if(s[f]>16&&!hot[f]){hot[f]=1;cnt++;}}}}
  ok(!nan&&sunk<.02&&v.v<=cap&&cnt<=many,`자동 플레이 ${seeds.length*40}초(${fps}장면): 가장 길게 끌린 발 ${cap}cm 안, 16cm 넘게 끌린 일 ${many}번 안, 바닥 아래로 안 꺼짐`,[r1(v.v),v.st,'씨앗 '+v.seed+' '+v.at?.toFixed(2)+'초',cnt+'번',r1(sunk*100)]);}
 return{n,fail};}
// ⑨ 점멸을 알아보는 눈(본편 파일의 sense 를 그대로 씀)
function blink(){let n=0,fail=0;const ok=(c,s,d)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+s+(d===undefined?'':' '+JSON.stringify(d)));},P=S.PURE,base={hero:'ego',key:'hwando',moving:false,hp:100,guard:false,attackAnim:0,attackCD:0,skillAnim:0,specialCD:0,blinkCD:0,dashAnim:0,hurtAnim:0,ready:{w:0,e:0,r:0},swing:null,dancing:false,foe:null,interval:.48,casts:null,threat:false,x:50,y:60},seq=(...s)=>{const M=P.memory();return s.map((x,i)=>P.sense(M,{...base,now:1+i/60,...x}).skill?.name||null);};
 ok(seq({},{blinkCD:1.2,dashAnim:.26,x:53.8},{blinkCD:1.18,dashAnim:.24,x:53.8})[1]==='Dash','보통 점멸(대기 시간이 돎)은 점멸 자세',1);
 {const v=seq({},{specialCD:4,skillAnim:.18},{specialCD:3.98,skillAnim:.16},{specialCD:3.96,skillAnim:.14,dashAnim:.26,x:53.8},{specialCD:3.94,skillAnim:.12,dashAnim:.24,x:53.8});ok(v[1]==='Q'&&v[3]==='Dash','각성 중에는 대기 시간이 그 장면에 0 이 된다: Q 바로 뒤에 자리를 옮긴 점멸도 점멸 자세',v);}
 {const v=seq({},{ready:{w:0,e:9,r:0},skillAnim:.18},{ready:{w:0,e:9,r:0},skillAnim:.16,dashAnim:.18},{ready:{w:0,e:9,r:0},skillAnim:.14,dashAnim:.16});ok(!v.includes('Dash'),'E 도 같은 자세 값을 올리지만 자리는 그대로다: 점멸로 잘못 읽지 않음(R1022)',v);}
 return{n,fail};}
const only=(process.argv[2]||'').split(',').filter(Boolean);
if(process.env.R1610_ONE){const r=process.env.R1610_ONE==='blink'?blink():hero(process.env.R1610_ONE);console.log('SUM '+JSON.stringify(r));}
else{const {spawn}=require('child_process'),jobs=[...(only.length?only:[...IDS,'blink'])],out={},t0=Date.now();let live=0;const next=()=>{if(!jobs.length){if(!live){let n=0,fail=0;for(const id of (only.length?only:[...IDS,'blink'])){const o=out[id]||'';console.log(o.replace(/^SUM .*\n?/m,'').trimEnd());const s=/^SUM (.*)$/m.exec(o);if(s){const q=JSON.parse(s[1]);n+=q.n;fail+=q.fail;}else{n++;fail++;console.log('FAIL '+id+' 검사가 끝까지 돌지 못함');}}console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;}return;}
  const id=jobs.shift();live++;out[id]='';const p=spawn(process.execPath,[__filename],{env:{...process.env,R1610_ONE:id}});p.stdout.on('data',b=>out[id]+=b);p.stderr.on('data',b=>out[id]+=b);p.on('close',()=>{live--;next();});};for(let i=0;i<min(4,max(2,require('os').cpus().length));i++)next();}
