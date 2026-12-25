// R1615 검사: 디딘 발이 땅에 붙어 있는가(심사 #1746 권고 "점멸 직후와 멈출 때 발자국이 6~9cm 끌린다")
//  R1610 검사가 빼놓은 자리를 잰다: ① 가만히 서 있다가 여러 쪽으로 점멸 ② 서서 이어 베기와 기술을 끝까지 두기 ③ 옆이나 뒤로 돌아서며 치기, 달려와 돌아 치기, 치다가 돌아 점멸, 달리다 점멸하고 서기
//  ④ 점멸해 내려선 첫 장면에 딛고 있던 두 발이 도는 몸에 끌려가지 않는가 ⑤ 내딛다 만 발이 한 장면에 뚝 떨어지지 않는가 ③-2 벽을 스치며 미끄러져 달리기 ⑥ 발을 더 들게 한 대신 두 발이 떠서 헤엄치거나 높이 차지 않는가, 끝나면 두 발이 바닥에 있는가
//  node r1615-planted-feet-cpu-check.cjs [영웅,영웅]    SRC=<폴더> 는 그 폴더의 코드로 돌린다
const S=require('../r1610/sim.cjs'),{D,play,drag,turn,far}=S,{sin,cos,abs,max,min,hypot}=Math,clamp=(v,a,b)=>max(a,min(b,v)),IDS=['slayer','seoha','neon','michaela','lauren','hunter','persona','ego','gunner'],KO={slayer:'슬레이어',seoha:'윤서하',neon:'네온',michaela:'미카엘라',lauren:'라우렌',hunter:'헌터',persona:'페르소나',ego:'EGO',gunner:'기억사수'};
const CM=5,r1=v=>+v.toFixed(1);
function hero(id){let n=0,fail=0;const ok=(c,s,d)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+KO[id]+' '+s+(d===undefined?'':' '+JSON.stringify(d)));};
 const m=S.load(id),cd=S.interval(id),L=S.lead(id),sk=['Q','W','E','R','F'].filter(s=>m.clips[s]);let c=100;const hit=()=>({attack:{id:++c,lead:L,cd}}),use=s=>({skill:{id:++c,name:s}}),any=s=>s==='A'?hit():use(s),go=a=>({moving:true,vel:[sin(a/D),cos(a/D)],yaw:a/D}),blink=a=>({...use('Dash'),yaw:a/D,jump:[3.8*sin(a/D),3.8*cos(a/D)]});
 const big={},leg={v:0},drop={v:0},high={v:0},both={v:0},rest={v:0};
 const run=(k,ev,t0,T,x,fps=60)=>{const r=play(id,m,ev,t0+T,fps),d=drag(r,t0);if(!(k in big)||d.v>big[k].v)big[k]={v:d.v,x:x+' '+d.st};if(fps===60){const l=turn(r,fps,['Thigh_L','Shin_L','Thigh_R','Shin_R'],t0);if(l.v>leg.v)Object.assign(leg,l,{x:k+' '+x});for(let i=1;i<r.length;i++){const a=r[i],b=r[i-1];if(a.t<t0-1e-6||far(a,b))continue;if(i>1)for(const f of [0,1]){/* 앞 장면보다 갑자기 더 떨어진 만큼 */const v=(b.foot[f][1]-a.foot[f][1]-max(0,r[i-2].foot[f][1]-b.foot[f][1]))*100;if(b.foot[f][3]==='step'&&a.foot[f][3]==='air'&&v>drop.v)Object.assign(drop,{v,x:k+' '+x+' '+a.st+' '+(a.t-t0).toFixed(2)});}}}return r;};
 // ① ④ ⑥ 가만히 서 있다가 점멸
 const first={v:0};for(const fps of [60,30,144])for(const a of [0,45,90,135,180,-135]){const r=run(fps===60?'서 있다가 점멸':'서 있다가 점멸('+fps+'장면)',[[.5,blink(a)]],.5,1.3,a+'도',fps),i=r.findIndex((q,j)=>j&&far(q,r[j-1]));
  if(i>0&&r[i+1])for(const f of [0,1]){const p=r[i].foot[f],q=r[i+1].foot[f],v=hypot(p[0]-q[0],p[2]-q[2])*100;if(p[1]<.02&&q[1]<.02&&v>first.v)Object.assign(first,{v,x:fps+'장면 '+a+'도'});}
  if(fps===60){let s=0;for(const q of r){if(q.t<.5)continue;for(const f of [0,1])if(q.foot[f][1]>high.v)Object.assign(high,{v:q.foot[f][1],x:a+'도'});s=min(q.foot[0][1],q.foot[1][1])>.02?s+1/fps:0;if(s>both.v)Object.assign(both,{v:s,x:a+'도 '+(q.t-.5).toFixed(2)});}const e=r[r.length-1],y=max(...e.foot.map(f=>abs(f[1])));if(y>rest.v)Object.assign(rest,{v:y,x:a+'도'});}}
 // ② 서서 이어 베기와 기술, 그 자리에 끝까지 둔다
 for(let k=1;k<=m.strokes;k++){const ev=[];for(let q=0;q<k;q++)ev.push([.5+q*cd,hit()]);run('서서 이어 베기',ev,.5,k*cd+1.6,k+'타');}for(const s of sk)run('서서 기술',[[.5,use(s)]],.5,m.clips[s].T+1.2,s);
 // ③ 돌아서며 하는 것들
 for(const s of ['A',...sk])for(const a of [90,180])run('서서 돌아 치기',[[.5,{...any(s),yaw:a/D}]],.5,.8,s+' '+a+'도');
 for(const u of [.5,.62,.74,.86])for(const a of [90,180])for(const s of ['A',...sk])run('달려와 돌아 치기',[[.4,go(0)],[.4+u,{...any(s),moving:false,yaw:a/D}]],.4+u,.7,s+' '+a+'도 @'+u);
 for(const s of ['A',...sk])for(const u of [.1,.3,.5])for(const a of [90,180])run('치다가 돌아 점멸',[[.5,any(s)],[.5+u,blink(a)]],.5+u+1/60,.8,s+' '+a+'도 @'+u);
 for(const u of [.44,.56,.68,.8])for(const a of [0,90,180])run('달리다 점멸하고 서기',[[.4,go(0)],[.4+u,{...blink(a),moving:false}]],.4+u+1/60,.9,a+'도 @'+u);
 // ③-1 EGO 는 점멸해 내려선 뒤에도 몸이 .3초 남짓 앞으로 밀려 간다(본편에서 잰 빠르기, 초당 3.3m 에서 0 까지). 그동안 발이 몸에 끌려 24cm 를 갔다
 if(id==='ego'){const V=[3.3,3.3,3.3,3.3,3.2,3.2,3.1,3,2.8,2.7,2.5,2.3,2.1,1.8,1.6,1.3,1,.6,.3],at=t=>{const x=clamp(t*60-1,0,V.length-1),i=min(V.length-2,x|0);return t*60>V.length?0:V[i]+(V[i+1]-V[i])*(x-i);};
  for(const fps of [60,30,24,144])for(const p of ['',...sk,'A'])for(const u of [.14,.3])for(const a of [0,90,180,-90]){if(!p&&u>.2)continue;const t0=.5+(p?u:0),ev=p?[[.5,any(p)]]:[];ev.push([t0,blink(a)]);for(let t=1/fps;t<.34;t+=1/fps)ev.push([t0+t,{jump:[at(t)/fps*sin(a/D),at(t)/fps*cos(a/D)]}]);run('점멸한 뒤 몸이 밀려 갈 때',ev,t0+1/fps,1,(p||'서서')+' '+a+'도 @'+u+' '+fps+'장면',fps);}}
 // ③-2 벽을 스치며 미끄러져 달리기: 얼굴은 가려던 쪽, 몸은 벽을 따라 느리게 간다(기억사수·윤서하·헌터·미카엘라가 본편에서 12~13cm)
 const wall=[],W={v:0};for(const b of [30,50,70,-50])for(const k of [.45,.6,.75])for(const u of [.5,.62]){const r=play(id,m,[[.4,go(0)],[.4+u,{moving:true,vel:[k*sin(b/D),k*cos(b/D)],yaw:0}]],2.4,60),d=drag(r,.4+u);wall.push(d.v);if(d.v>W.v)Object.assign(W,{v:d.v,x:b+'도 '+k+'배 @'+u});const l=turn(r,60,['Thigh_L','Shin_L','Thigh_R','Shin_R'],.4);if(l.v>leg.v)Object.assign(leg,l,{x:'벽 '+b+'도'});}
 const mean=wall.reduce((s,v)=>s+v,0)/wall.length;ok(mean<=6.5&&W.v<=15,'벽을 스치며 달릴 때 디디는 발이 몸을 따라 옆으로 쓸리지 않음(24가지 평균 6.5cm, 가장 큰 것 15cm 안)',[r1(mean),r1(W.v),W.x]);
 // 걸음 수는 그대로: 제자리에서 까딱거리는 발이 늘지 않는다(들었다가 3cm 안에 다시 놓은 발)
 {let tap=0,moved=0;const look=r=>{for(const f of [0,1]){let s=null,h=0;for(const q of r){const p=q.foot[f];if(p[3]==='down'){if(s&&h>.015){moved++;if(hypot(p[0]-s[0],p[2]-s[2])<.03)tap++;}s=p;h=0;}else h=max(h,p[1]);}}},ev=[];for(let q=0;q<m.strokes;q++)ev.push([.5+q*cd,hit()]);look(play(id,m,ev,.5+m.strokes*cd+1.6,60));for(const s of sk)look(play(id,m,[[.5,use(s)]],.5+m.clips[s].T+1.2,60));ok(tap<=9&&tap<=moved*.35,'서서 싸울 때 발을 제자리에서 까딱거리는 일이 늘지 않음(옮긴 발의 35% 안)',[tap,moved]);}
 for(const k in big)ok(big[k].v<=CM,`${k}: 땅에 닿은 발이 ${CM}cm 넘게 끌리지 않음`,[r1(big[k].v),big[k].x]);
 ok(first.v<=2.5,'점멸해 내려선 다음 장면에 딛고 있던 발이 도는 몸에 끌려가지 않음(2.5cm 안)',[r1(first.v),first.x]);
 ok(drop.v<=5,'내딛다 만 발이 한 장면에 뚝 떨어지지 않음(5cm 안)',[r1(drop.v),drop.x]);
 ok(high.v<=.16&&both.v<=.38,'점멸 뒤 발을 고쳐 디딜 때 발을 16cm 넘게 차올리거나 두 발이 .38초 넘게 함께 뜨지 않음',[r1(high.v*100),high.x,+both.v.toFixed(2),both.x]);
 ok(rest.v<=.012,'점멸이 끝나면 두 발이 모두 바닥에 있음',[r1(rest.v*100),rest.x]);
 ok(leg.v<=62,'이 모든 이음에서 허벅지·정강이가 한 장면에 62도 넘게 휙 돌지 않음',[r1(leg.v),leg.j,leg.x]);
 return{n,fail};}
const only=(process.argv[2]||'').split(',').filter(Boolean);
if(process.env.R1615_ONE)console.log('SUM '+JSON.stringify(hero(process.env.R1615_ONE)));
else{const {spawn}=require('child_process'),all=only.length?only:IDS,jobs=[...all],out={};let live=0;const next=()=>{if(!jobs.length){if(!live){let n=0,fail=0;for(const id of all){const o=out[id]||'';console.log(o.replace(/^SUM .*\n?/m,'').trimEnd());const s=/^SUM (.*)$/m.exec(o);if(s){const q=JSON.parse(s[1]);n+=q.n;fail+=q.fail;}else{n++;fail++;console.log('FAIL '+id+' 검사가 끝까지 돌지 못함');}}console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;}return;}
  const id=jobs.shift();live++;let o='';const p=spawn(process.execPath,[__filename],{env:{...process.env,R1615_ONE:id}});p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d);p.on('close',()=>{out[id]=o;live--;next();});};for(let i=0;i<Math.min(4,Math.max(2,require('os').cpus().length));i++)next();}
