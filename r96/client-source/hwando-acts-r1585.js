// R1585 환도 기술 온몸 동작 — Q 정화 연참·W 월섬 회천·E 유영보 일섬·R 환수검·점멸·막기·쓰러짐.
//  · 사용자 12-23 01:01Z "얼굴보다는 주로 몸동작과 모션퀄이높아야함", 01:05Z "영웅들도맥스로개선", 12-24 10:04Z "영웅이랑 보스몹은 맥스".
//  · 고치기 전 실측(qa/r1585/fail-first-cpu.txt): 기술을 쓰면 이펙트만 나가고 몸은 겨눔 그대로 서 있었다(골반이 낮아진 정도 5mm, 칼은 안 움직임).
//  · 방식: 게임이 남기는 값(대기 시간·자세 값·시전 기록)으로 무슨 기술을 언제 썼는지 알아내고, 동작표(ACTS)의 지금 자세를 온몸 동작(hwando-motion-r1581.js)에 건넨다.
//    뼈를 풀고 앞 동작과 잇고 발을 땅에 박는 일은 모두 R1581 이 한다. 칼이 닿는 때는 게임이 실제로 때리는 때(12-24 에 잼)에 맞춘다.
//  · 달리며 쓰면 다리는 그냥 달리고 상체만 기술을 쓴다. 새 몸(R1583, 칼집 자리를 잰 몸)에서만 켜진다. 판정·피해·대기 시간·이펙트·저장은 읽기만 한다.
//  · 끄기: localStorage storyworld.r1585.acts=off 또는 주소 ?acts85=0. 점검: window.__STORYWORLD_HWANDO_ACTS_R1585__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HWANDO_ACTS_R1585__)return;
const REV='R1585-hwando-acts-1',KEY='storyworld.r1585.acts',PI=Math.PI,D=PI/180,fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a;};
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);},G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const stats={casts:{},frames:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';{const m=/[?&]acts85=([01])\b/.exec(G(()=>location.search,'')||'');if(m)on=m[1]==='1';}

// ── 동작표 ── 몸 기준 +x 왼쪽, +y 위, +z 겨눈 쪽. 길이 m, 각 [왼쪽으로 돌기, 숙이기, 왼쪽 기울기]°. pel [왼쪽, 낮춤, 앞], at 오른 어깨에서 본 칼자루, dir 칼날, spine 칼등, pole 오른 팔꿈치,
//  hand 왼 어깨에서 본 빈 왼손, grab 1 왼손이 칼집을 쥠, pair 1 두 손으로 칼자루, stow 1 칼이 칼집 축에 놓임(out 입구에서 뽑힌 길이), loose 1 칼날 지키기를 쉼, pair 1 에서 palm 은 왼손이 받칠 칼 위 자리(오른주먹에서 칼끝 쪽 m), plant 1 칼자루가 fix(발밑에서 본 자리)에 머묾.
const SHEATH=[.55,-.1,-1],GUARD={pel:[0,.06,.008],p:[13,2,0],c:[6,6,0],h:[0,3,0],at:[.06,-.35,.29],dir:[.22,.78,.60],spine:[0,1,0],pole:[-.5,-.6,-.6],hand:[.1,-.3,.1],poleL:SHEATH,grab:1,pair:0,stow:0,out:0,loose:0,palm:-.102,plant:0,fix:[-.30,.88,.42]};
// 자세 줄: 앞 줄에서 바뀐 것만 적는다. via = 멈추지 않고 지나감
const keys=(...L)=>{let p=GUARD;return L.map(([t,o,via])=>(p={...p,...o,t,via:!!via}));};
// 이미 다듬은 베기의 팔 자세(닿은 순간). 베기에서 자세로 이어 갈 때 첫 줄로 쓴다
const ARMS={sweep:{at:[.33,-.33,.29],dir:[.96,.04,.28],spine:[-.40,.25,.88],pole:[.50,-.63,.59]},backsweep:{at:[-.35,-.34,.34],dir:[-.93,.03,.36],spine:[.50,.12,.86],pole:[.69,.38,-.62]},chop:{at:[.29,-.31,.43],dir:[-.17,-.76,.63],spine:[.06,.80,.60],pole:[.60,-.55,.57]},rise:{at:[-.36,.18,.26],dir:[-.39,.86,.34],spine:[.09,-.38,.92],pole:[.76,-.45,-.46]}};
const CHOPPED={pel:[0,.145,.14],p:[1,12,0],c:[-3,31,2],h:[1,15,0],...ARMS.chop,hand:[-.06,-.36,.30],grab:0,pair:1};
// 마디: {cut 베기 이름, at 닿는 때, rate 휘두르는 빠르기(1 = .07초), stay 닿은 채 멈춤, hold 그 자세로 버팀, pel 더할 골반}, {to 끝나는 때, keys}. yaw 몸을 더 돌리는 각 [때, 도]
//  feet 발 옮기기 {k 발, t0 떼는 때, t1 딛는 때, x·z 딛는 순간의 몸에서 본 자리, yaw 바깥으로 여는 각, h 드는 높이}. lock 이 지나면 걷기·기본 공격이 이어받는다
const ACTS={
 q:{lock:.70,len:1.16,phases:[{cut:'down',at:.085,stay:.012},{cut:'rise',at:.195,stay:.012},{cut:'sweep',at:.315,stay:.02,hold:.03},{cut:'backsweep',at:.52,stay:.012},{cut:'chop',at:.65,stay:.05,hold:.10},{to:1.16,pace:12,keys:keys([.80,CHOPPED],[1.16,GUARD])}],
  feet:[{k:'R',t0:0,t1:.09,x:-.12,z:.45,yaw:-2,h:.05},{k:'L',t0:.10,t1:.20,x:.17,z:-.10,yaw:34,h:.03},{k:'L',t0:.36,t1:.48,x:.16,z:.06,yaw:26,h:.05},{k:'R',t0:.53,t1:.645,x:-.11,z:.52,yaw:0,h:.10},{k:'L',t0:.56,t1:.66,x:.17,z:-.17,yaw:32,h:.03},{k:'L',t0:.86,t1:.97,x:.20,z:-.11,yaw:38,h:.03},{k:'R',t0:.95,t1:1.08,x:-.12,z:.28,yaw:-3,h:.03}]},
 // 회천: 휘둘러 베는 힘으로 왼쪽으로 한 바퀴 돈다. 돌고 나면 낮게 버티다가 분신이 베는 .84초에 칼을 털어 낸다
 w:{lock:.52,len:1.15,yaw:[[.02,0],[.13,52],[.17,100],[.30,288],[.42,360]],phases:[{cut:'sweep',at:.145,hold:.27,pel:[0,.03,0]},
   {to:1.15,keys:keys([.415,{pel:[.02,.135,.12],p:[18,7,3],c:[36,15,7],h:[6,8,2],...ARMS.sweep,hand:[.20,-.40,-.16]}],[.56,{pel:[.02,.17,.08],c:[40,20,8],at:[.34,-.36,.24],dir:[.97,-.08,.20]}],[.79,{pel:[.02,.15,.05],p:[20,6,3],c:[42,16,7]}],[.86,{pel:[-.01,.13,.10],p:[-6,5,-2],c:[-14,14,-4],h:[-2,7,-1],at:[-.24,-.42,.26],dir:[-.66,-.42,.62],spine:[.45,.45,.77],pole:[.6,.1,-.6]}],[.95,{}],[1.15,GUARD])}],
  feet:[{k:'R',t0:.02,t1:.155,x:-.16,z:.28,yaw:0,h:.06},{k:'L',t0:.15,t1:.27,x:.18,z:-.06,yaw:30,h:.05},{k:'R',t0:.265,t1:.39,x:-.13,z:.46,yaw:0,h:.07},{k:'L',t0:.36,t1:.47,x:.19,z:-.24,yaw:40,h:.04},{k:'L',t0:.92,t1:1.02,x:.20,z:-.11,yaw:38,h:.03},{k:'R',t0:1.0,t1:1.12,x:-.12,z:.28,yaw:-3,h:.03}]},
 // 유영보: 칼을 왼 허리로 감아 낮게 웅크렸다가, 뛰는 순간 뽑아 베듯 가로로 긋고 미끄러지며 서서, 벤 자국이 터지는 .46초에 칼집에 꽂는다
 e:{lock:.50,len:1.0,slide:[.14,.62,.24],phases:[{to:.095,pace:42,keys:keys([0,{pel:[.02,.17,-.03],p:[22,14,4],c:[50,28,8],h:[10,10,2],at:[.33,-.34,.04],dir:[.55,-.12,-.82],spine:[-.72,.10,-.64],pole:[-.6,-.3,.5],loose:.7}],[.095,{pel:[.02,.20,-.05]}])},
   {cut:'backsweep',at:.165,stay:.03,hold:.06,pel:[0,.06,.04]},
   {to:1.0,pace:26,keys:keys([.255,{pel:[-.02,.16,.15],p:[-15,8,-3],c:[-22,22,-8],h:[-6,7,-2],...ARMS.backsweep,hand:[.10,-.40,-.04]}],[.32,{pel:[0,.15,.08],p:[4,6,0],c:[10,14,0],h:[2,6,0],at:[.02,-.18,.46],dir:[.20,.52,.83],spine:[-.95,.2,.1],pole:[-.5,-.6,-.2],loose:.5},1],[.37,{pel:[.01,.15,.03],p:[14,6,2],c:[38,16,5],h:[14,9,2],at:[.27,-.22,.36],dir:[.93,.15,-.30],spine:[-.25,-.3,-.9],loose:1},1],[.41,{c:[48,18,6],stow:1,out:.36}],[.458,{pel:[.01,.17,0],c:[44,22,6],h:[8,14,2],out:0}],[.62,{pel:[.01,.13,0]}],[.70,{c:[36,14,5],h:[4,6,1],out:.34}],[.77,{pel:[0,.09,.01],p:[16,4,1],c:[22,9,2],stow:0,at:[.22,-.25,.45],dir:[.75,.50,.42],spine:[-.5,.8,-.1],loose:.6},1],[1.0,GUARD])}],
  feet:[{k:'R',t0:.0,t1:.095,x:-.12,z:.36,yaw:0,h:.03},{k:'R',t0:.10,t1:.165,x:-.10,z:.60,yaw:0,h:.05},{k:'L',t0:.10,t1:.17,x:.17,z:-.38,yaw:44,h:.03},{k:'R',t0:.27,t1:.40,x:-.12,z:.32,yaw:-2,h:.04},{k:'L',t0:.36,t1:.46,x:.19,z:-.14,yaw:38,h:.03}]},
 // 환수검: 칼을 세워 모았다가 일곱 검기의 줄마다 몸을 42.5도씩 돌리며 한 번씩 베고(한 바퀴), 칼집에 꽂아 웅크린 뒤 종섬을 뽑아 올려 벤다
 r:{lock:1.55,len:2.05,yaw:[[.19,0],...[1,2,3,4,5,6,7].flatMap(n=>[[.14+.14*n-.085+.0,42.5*(n-1)+(n>1?4:0)],[.14+.14*n,42.5*n]]).slice(1),[1.17,302],[1.31,360]],
  phases:[{to:.17,pace:16,keys:keys([0,{pel:[0,.05,0]}],[.17,{pel:[0,.02,-.02],p:[-8,-2,-1],c:[-22,-6,-3],h:[-2,-4,0],at:[-.04,.02,.34],dir:[.06,.97,-.22],spine:[0,-.2,-.98],pole:[-.4,-.8,.2],hand:[.08,-.40,.06]}])},
   {cut:'down',at:.28},{cut:'rise',at:.42},{cut:'sweep',at:.56},{cut:'backsweep',at:.70},{cut:'wrap',at:.84},{cut:'sweep',at:.98},{cut:'chop',at:1.12,hold:.03},
   {to:1.418,pace:30,keys:keys([1.15,CHOPPED],[1.205,{pel:[0,.12,.06],p:[10,8,1],c:[26,18,4],h:[8,9,1],at:[.25,-.24,.38],dir:[.93,.10,-.34],spine:[-.25,-.3,-.9],hand:[.10,-.36,.06],grab:1,pair:0,loose:1},1],[1.245,{c:[46,18,6],stow:1,out:.36}],[1.30,{pel:[.01,.19,-.02],p:[20,14,4],c:[50,28,8],h:[8,8,2],out:0}],[1.372,{pel:[.01,.21,-.03]}],[1.418,{pel:[0,.17,.03],p:[14,10,2],c:[34,20,5],h:[6,8,2],out:.40}])},
   {cut:'rise',at:1.495,rate:.91,stay:.05,hold:.13,pel:[0,.03,.05]},
   {to:2.05,pace:12,keys:keys([1.675,{pel:[0,.10,.16],p:[-18,2,-3],c:[-42,2,-8],h:[-6,0,-2],...ARMS.rise,hand:[.24,-.36,-.16]}],[2.05,GUARD])}],
  feet:[...[0,1,2,3,4,5,6].map(i=>i%2?{k:'L',t0:.20+.14*i,t1:.32+.14*i,x:.17,z:-.10,yaw:32,h:.05}:{k:'R',t0:.20+.14*i,t1:.32+.14*i,x:-.13,z:.30,yaw:0,h:.05}),{k:'L',t0:1.18,t1:1.29,x:.18,z:-.22,yaw:42,h:.04},{k:'R',t0:1.375,t1:1.455,x:-.10,z:.60,yaw:0,h:.05},{k:'L',t0:1.45,t1:1.56,x:.17,z:-.20,yaw:36,h:.02},{k:'L',t0:1.72,t1:1.83,x:.20,z:-.11,yaw:38,h:.03},{k:'R',t0:1.82,t1:1.96,x:-.12,z:.28,yaw:-3,h:.03}]},
 // 점멸: 나타나며 낮게 주저앉아 칼 든 팔을 옆으로 뻗고 미끄러지다가, 앞발로 버텨 선다
 f:{lock:.16,len:.50,slide:[0,.70,.26],phases:[{to:.50,pace:34,keys:keys([0,{pel:[.01,.20,-.04],p:[-12,12,2],c:[-26,20,4],h:[4,4,-3],at:[-.33,-.26,.20],dir:[-.80,-.08,.60],spine:[.25,.95,.1],pole:[-.7,-.6,-.3],hand:[.30,-.30,.26],poleL:[.8,-.4,-.4],grab:0}],[.09,{pel:[.01,.22,-.07],c:[-22,12,3],h:[8,2,-2]}],[.24,{pel:[0,.14,-.02],p:[2,4,1],c:[-6,8,1],h:[2,4,0],at:[-.16,-.34,.28],dir:[-.42,.35,.84],hand:[.20,-.32,.16],grab:.4},1],[.50,GUARD])}],
  feet:[{k:'L',t0:0,t1:.07,x:.15,z:.40,yaw:2,h:.02},{k:'R',t0:.0,t1:.08,x:-.19,z:-.26,yaw:-46,h:.02},{k:'R',t0:.25,t1:.36,x:-.13,z:.24,yaw:-3,h:.05},{k:'L',t0:.34,t1:.46,x:.20,z:-.11,yaw:38,h:.04}]},
 // 막기: 칼을 가로로 들어 왼손바닥으로 칼등을 받친다. 막는 동안 그대로 버틴다
 d:{lock:0,len:9,phases:[{to:9,pace:34,keys:keys([0,{pel:[0,.13,-.05],p:[4,4,0],c:[2,8,0],h:[0,6,0],at:[-.14,.02,.27],dir:[.95,.10,.28],spine:[.28,0,-.96],pole:[-.8,-.5,0],grab:0,pair:1,palm:.46,loose:.4}],[.30,{pel:[0,.12,-.04]}],[9,{}])}],
  feet:[{k:'R',t0:0,t1:.09,x:-.15,z:.32,yaw:-6,h:.03},{k:'L',t0:.05,t1:.15,x:.21,z:-.20,yaw:42,h:.03}]},
 // 쓰러짐: 젖혀졌다가 무릎이 꺾이고, 칼을 땅에 짚어 버티다가 한 무릎을 꿇은 채 고개가 떨어진다. 게임 시간은 멈춰 있어 실제 시간으로 흐른다(clock)
 x:{lock:0,len:1e9,phases:[{to:1e9,pace:13,keys:keys([0,{pel:[0,.08,-.09],p:[-4,-7,0],c:[-14,-15,5],h:[0,-12,2],at:[-.10,-.30,.24],dir:[-.15,.35,.92],pole:[-.6,-.6,-.4],hand:[.22,-.30,.10],poleL:[.7,-.4,-.6],grab:0,loose:.3}],
   [.16,{pel:[0,.12,-.08]}],[.36,{pel:[.01,.27,.02],p:[0,12,0],c:[4,24,3],h:[0,12,0],at:[-.06,-.14,.40],dir:[-.08,-.80,.60],spine:[0,.6,.8],plant:.5,loose:1},1],[.56,{pel:[.01,.375,-.02],p:[2,9,0],c:[6,20,3],h:[2,14,2],dir:[.06,-.90,.43],plant:1}],
   [.72,{pel:[.01,.39,-.02],c:[7,25,4],h:[3,18,3]}],[1.7,{pel:[.01,.395,-.015],p:[3,12,1],c:[10,36,6],h:[8,34,7],hand:[.10,-.42,.10]}],[2.4,{h:[9,36,8]}],[1e9,{}])}],
  feet:[{k:'L',t0:.12,t1:.40,x:.13,z:-.44,yaw:8,h:.05,heel:62},{k:'R',t0:.26,t1:.46,x:-.15,z:.24,yaw:-6,h:.03}]},
 // 되살아남: 짚은 칼을 밀며 일어선다
 u:{lock:.2,len:.85,phases:[{to:.85,pace:14,keys:keys([0,{pel:[.01,.36,.0],p:[3,14,1],c:[8,34,4],h:[4,16,3],at:[-.06,-.14,.40],dir:[.06,-.90,.43],spine:[0,.6,.8],pole:[-.6,-.6,-.4],hand:[.10,-.40,.14],poleL:[.7,-.4,-.6],grab:0,plant:1,loose:1}],[.18,{pel:[0,.28,.06],c:[8,38,3],h:[4,8,2]}],[.40,{pel:[0,.12,.03],p:[8,8,0],c:[10,16,1],h:[2,2,0],plant:0,at:[-.02,-.34,.34],dir:[.10,-.30,.95],grab:.5},1],[.85,GUARD])}],
  feet:[{k:'L',t0:.10,t1:.34,x:.20,z:-.11,yaw:38,h:.07},{k:'R',t0:.36,t1:.50,x:-.12,z:.28,yaw:-3,h:.03}]}
};
// 유영보 둘째 판: 뛴 자리 가까이에 보스가 있으면 게임이 .46초부터 .07초마다 일곱 번 벤다(R975) → 몸을 보스 쪽으로 돌려 좌우로 일곱 번, 끝은 두 손으로 내려친다
ACTS.e7={...ACTS.e,lock:.96,len:1.44,phases:[...ACTS.e.phases.slice(0,2),...['sweep','backsweep','sweep','backsweep','sweep','backsweep'].map((cut,i)=>({cut,at:.485+.07*i,rate:1.7,pace:48,pel:[0,.03,.02]})),{cut:'chop',at:.915,rate:1.5,pace:44,stay:.06,hold:.11,pel:[0,.03,.04]},{to:1.44,pace:12,keys:keys([1.085,CHOPPED],[1.44,GUARD])}],
 feet:[...ACTS.e.feet.slice(0,3),{k:'R',t0:.29,t1:.40,x:-.13,z:.44,yaw:0,h:.05},{k:'L',t0:.33,t1:.44,x:.18,z:-.14,yaw:36,h:.03},{k:'L',t0:.60,t1:.70,x:.17,z:-.04,yaw:32,h:.03},{k:'R',t0:.81,t1:.905,x:-.11,z:.60,yaw:0,h:.08},{k:'L',t0:.84,t1:.93,x:.17,z:-.20,yaw:34,h:.03},{k:'L',t0:1.14,t1:1.25,x:.20,z:-.11,yaw:38,h:.03},{k:'R',t0:1.22,t1:1.35,x:-.12,z:.28,yaw:-3,h:.03}]};
const LOCKED=300;/* 배우지 않은 기술은 게임이 장면마다 100만 초 뒤로 미뤄 잠가 둔다 */

// 점 [때, 값] 들을 지나는 길: 넘치거나 되돌아가지 않고(단조 에르미트) 양 끝에서 선다
function curve(L,t){const n=L.length;if(t<=L[0][0])return L[0][1];if(t>=L[n-1][0])return L[n-1][1];let i=0;while(t>=L[i+1][0])i++;const d=j=>(L[j+1][1]-L[j][1])/(L[j+1][0]-L[j][0]),m=j=>{if(j===0||j===n-1)return 0;const a=d(j-1),b=d(j);return a*b<=0?0:2*a*b/(a+b);},h=L[i+1][0]-L[i][0],u=(t-L[i][0])/h,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*L[i][1]+(u3-2*u2+u)*h*m(i)+(3*u2-2*u3)*L[i+1][1]+(u3-u2)*h*m(i+1);}

// ── 신호 ── 게임 값 → 이번 장면에 쓴 기술. 대기 시간이 새로 차고 자세 값(skillAnim)도 새로 올라야 쓴 것이다(저장을 불러오거나 영웅을 바꿔 대기 시간만 채워진 것과 가른다)
const memory=()=>({seen:false,now:-Infinity,hero:null,p:null});
function sense(M,s){const fresh=!M.seen||s.now<M.now-1e-6||s.now-M.now>1||s.hero!==M.hero;let name=null;
 if(!fresh&&s.hp>0){const p=M.p,up=(k,by)=>s[k]>p[k]+by,slot=k=>{const a=s.ready[k],b=p.ready[k]-M.now>LOCKED?0:p.ready[k];return a>b+1e-3&&a-s.now<=LOCKED;};
  if(up('skillAnim',1e-6))name=slot('e')?'e':slot('r')?'r':slot('w')?'w':up('blinkCD',.02)?'f':up('specialCD',.02)?'q':s.skillAnim>=.3&&s.cast?s.cast:null;}
 M.seen=true;M.now=s.now;M.hero=s.hero;M.p=s;return name;}
const snapshot=(p,now)=>{const r=p.storyWER?.ready||{},k=s=>+r[p.hero+':'+s]||0,v=n=>+p[n]||0;return {now,hero:p.hero,hp:+p.hp,skillAnim:v('skillAnim'),specialCD:v('specialCD'),blinkCD:v('blinkCD'),ready:{w:k('w'),e:k('e'),r:k('r')},cast:null};};
// 시전 기록에서 겨눈 쪽(세계 각, 몸 방향과 같은 셈: 0 = +y, 90° = +x)과 쓴 때
function record(p,now){const a=G(()=>window.__STORYWORLD_CURRENT_HERO__.actions(p),null)||[];for(let i=a.length-1;i>=0;i--){const r=a[i];if(r.state!=='skill'||Math.abs(r.at-now)>.12)continue;const x=r.target&&r.origin?r.target.x-r.origin.x:NaN,y=r.target&&r.origin?r.target.y-r.origin.y:NaN;return {at:r.at,yaw:Math.hypot(x,y)>.05?Math.atan2(x,y):null};}return null;}
const aimYaw=()=>{const v=G(()=>storyAim22(),NaN);return fin(v)?Math.atan2(Math.cos(v),Math.sin(v)):null;};

// ── 지금 기술 ──
const TURN_IN=.075,LEAP=1.2;let M=memory(),act=null,seq=0,was=null,slide=null,down=false;
// 몸의 시계: 게임 시간. 쓰러지면 게임이 시간을 멈추므로 그동안 흐른 실제 시간을 더해 간다(되살아난 뒤에도 더한 만큼은 그대로 두어 거꾸로 가지 않는다)
let extra=0,real=NaN,gone=NaN;const clock=()=>{const g=G(()=>time,NaN),r=G(()=>performance.now()/1000,NaN),p=G(()=>player,null);if(p&&p.hero==='hwando'&&!(p.hp>0)&&g===gone&&r>real)extra+=Math.min(.1,r-real);real=r;gone=g;return g+extra;};
const boss=e=>!!(e&&e.hp>0&&(e.boss||e.midboss||e.miniBoss||e.samongBoss||e.sinBoss||e.majorBoss||e.bossR104));/* R975 와 같은 표 */
function start(name,p,now,r){stats.casts[name]=(stats.casts[name]||0)+1;const A=ACTS[name];act={name,A,id:name+(++seq),at:r&&r.at!==undefined?r.at+extra:now,face:r&&fin(r.yaw)?r.yaw:null,from:null,p,run:false};}
function update(){const p=G(()=>player,null),now=clock();if(!p||!fin(now))return null;if(was&&was.now===now&&was.p===p&&was.hp===p.hp&&was.guard===!!p.guard)return p;
 if(p.hero!=='hwando'){act=slide=null;down=false;M=memory();was={p,now};return null;}
 const old=was&&was.p===p&&now>=was.now&&now-was.now<.3?was:null,dt=old?now-old.now:0,jump=old?[p.x-old.x,p.y-old.y]:[0,0],leapt=Math.hypot(...jump)>LEAP&&Math.hypot(...jump)<9,n=sense(M,snapshot(p,now-extra)),alive=p.hp>0;
 if(!alive){if(!down&&old){slide=null;start('x',p,now,{});}down=true;}else if(down){down=false;if(act&&act.name==='x')start('u',p,now,{});}
 else if(n){const r=n==='f'?{yaw:leapt?Math.atan2(jump[0],jump[1]):NaN}:record(p,now-extra)||{};if(!fin(r.yaw)&&n!=='f')r.yaw=aimYaw();slide=null;start(n,p,now,r);}
 else if(p.guard&&!(act&&act.name!=='d')&&!p.moving){if(!act)start('d',p,now,{});}else if(act&&act.name==='d'&&(!p.guard||p.moving))act=null;
 if(act&&(act.p!==p||now<act.at-1e-6||!alive&&act.name!=='x'))act=null;
 // 유영보·점멸로 뛴 장면: 그려지는 몸은 조금 뒤에서 미끄러져 들어온다. 뛴 뒤 보스가 가까이 있으면 일곱 번 베는 판으로
 if(leapt&&act&&act.A.slide&&Math.abs(now-act.at-act.A.slide[0])<.09){const l=Math.hypot(...jump);slide={at:now,x:[-jump[0]/l*act.A.slide[1],-jump[1]/l*act.A.slide[1]],T:act.A.slide[2],k:1};
  if(act.name==='e'){const b=G(()=>room.enemies.filter(boss).map(e=>({e,d:Math.hypot(e.x-p.x,e.y-p.y)-(+e.radius||0)})).filter(q=>q.d<=3.5).sort((a,b)=>a.d-b.d)[0]?.e,null);if(b){act.A=ACTS.e7;act.boss=b;}}}
 if(slide){if(p.moving)slide.k*=Math.exp(-22*dt);if(now-slide.at>slide.T||slide.k<.01)slide=null;}
 if(p.moving&&act)act.run=true;
 was={p,now,x:p.x,y:p.y,hp:p.hp,guard:!!p.guard};return p;}
// 미끄러지는 동안 그려지는 몸이 게임 자리에서 벗어난 만큼(모델 m, 세계 x·z)
const drift=()=>{if(!slide)return null;const u=clamp((was.now-slide.at)/slide.T,0,1),k=(1-u)*(1-u)*(1+.6*u)*slide.k;return [slide.x[0]*k,slide.x[1]*k];};
// 마디 고르기 → 베기나 자세
function pick(A,t,id){let from=0;for(let i=0;i<A.phases.length;i++){const q=A.phases[i],to=q.cut?q.at+(q.stay||0)+(q.hold||0):q.to;if(t<to-1e-9||i===A.phases.length-1){
   if(q.cut){const E=.25,stay=(q.stay||0)+(q.hold||0);return {cut:{id:id+':'+i,move:q.cut,tau:t<=q.at?E-(q.at-t)*(q.rate||1):Math.min(E+t-q.at,E+stay),from:E-(q.at-from)*(q.rate||1),stay:stay+1e-3},pel:q.pel||null,pace:q.pace||34};}
   return {keys:q.keys,kid:id+':'+i,pace:q.pace||22};}from=to;}return null;}
// R1581 이 장면마다 한 번 부른다. x = {base 게임이 정한 몸 방향, extra 지금 더 돌아 있는 각, attack 지금 기본 공격이 시작된 때(게임 시간, 없으면 null), dt}. 돌려주는 값: null 이면 기술 없음
function current(x){try{const p=update();if(!p||!act)return null;const t=was.now-act.at,A=act.A,dt=x.dt||0;if(t>=A.len||A.lock&&t>=A.lock&&(p.moving||x.attack!==null&&x.attack+extra>act.at+A.lock-.12)){act=null;return null;}
  if(act.from===null)act.from=x.base+x.extra;stats.frames++;const spin=q=>act.run||!A.yaw?0:curve(A.yaw,q)*D;let more;
  if(act.run||act.face===null&&!act.boss)more=wrap(x.extra)*Math.exp(-14*dt);/* 달리는 중이거나 겨눈 쪽이 없으면 게임이 정한 방향으로 */
  else{let face=act.face;if(act.boss&&t>.2){const e=act.boss,q=Math.atan2(e.x-p.x,e.y-p.y);if(act.turn===undefined){act.turn=t;act.face0=face;}face=act.face0+wrap(q-act.face0)*smooth(0,.16,t-act.turn);}
   more=wrap(act.from+wrap(face-act.from)*smooth(0,TURN_IN,t)-x.base)+spin(t);}
  return {id:act.id,tau:t,extra:more,yawAt:A.yaw&&!act.run?spin:null,feet:A.feet,...pick(A,t,act.id)};}catch(e){fail(e);act=null;return null;}}
window.__STORYWORLD_HWANDO_ACTS_R1585__=Object.freeze({revision:REV,current,clock,drift:()=>{try{return on&&update()?drift():null;}catch(e){fail(e);return null;}},on:()=>on,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));act=null;return on;},pure:Object.freeze({sense,memory,pick,curve,ACTS}),inspect:()=>({revision:REV,on,...stats,act:act&&{id:act.id,name:act.name,at:act.at,face:act.face},lastError})});
})();
