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
/* 쓰러질 때 칼을 꽂는 자리(발밑에서 본 칼자루의 자리)와 기울기. 앞으로 엎어지는 몸 곁에 바투 꽂으면 칼이 등이나 허벅지를 꿰뚫은 듯 보인다 → 오른쪽 앞으로 한 뼘 비켜, 칼끝을 바깥으로 */
const STAND={fix:[-.48,.87,.56],dir:[-.23,-.88,.41],spine:[-.43,.47,.77],pole:[-.95,-.15,-.30]};
const SHEATH=[.55,-.1,-1],GUARD={pel:[0,.06,.008],p:[13,2,0],c:[6,6,0],h:[0,3,0],at:[.06,-.35,.29],dir:[.22,.78,.60],spine:[0,1,0],pole:[-.5,-.6,-.6],hand:[.1,-.3,.1],poleL:SHEATH,grab:1,pair:0,stow:0,out:0,loose:0,palm:-.102,plant:0,fix:[-.30,.88,.42],drop:0};
// 자세 줄: 앞 줄에서 바뀐 것만 적는다. via = 멈추지 않고 지나감
const keys=(...L)=>{let p=GUARD;return L.map(([t,o,via])=>(p={...p,...o,t,via:!!via}));};
// 이미 다듬은 베기의 팔 자세(닿은 순간). 베기에서 자세로 이어 갈 때 첫 줄로 쓴다
const ARMS={sweep:{at:[.33,-.33,.29],dir:[.96,.04,.28],spine:[-.40,.25,.88],pole:[.50,-.63,.59]},backsweep:{at:[-.35,-.34,.34],dir:[-.93,.03,.36],spine:[.50,.12,.86],pole:[.69,.38,-.62]},chop:{at:[.29,-.31,.43],dir:[-.17,-.76,.63],spine:[.06,.80,.60],pole:[.60,-.55,.57]},rise:{at:[-.36,.18,.26],dir:[-.39,.86,.34],spine:[.09,-.38,.92],pole:[.76,-.45,-.46]}};
const CHOPPED={pel:[0,.145,.14],p:[1,12,0],c:[-3,31,2],h:[1,15,0],...ARMS.chop,hand:[-.06,-.36,.30],grab:0,pair:1};
// 마디: {cut 베기 이름, at 닿는 때, rate 휘두르는 빠르기(1 = .07초), stay 닿은 채 멈춤, hold 그 자세로 버팀, pel 더할 골반}, {to 끝나는 때, keys}. yaw 몸을 더 돌리는 각 [때, 도]
//  feet 발 옮기기 {k 발, t0 떼는 때, t1 딛는 때, x·z 딛는 순간의 몸에서 본 자리, yaw 바깥으로 여는 각, h 드는 높이, heel 디딘 뒤에도 드는 뒤꿈치 각, lead 몸이 더 돌 만큼을 발끝이 먼저 돌아가 있는 몫}. lock 이 지나면 걷기·기본 공격이 이어받는다
const ACTS={
 q:{lock:.70,len:1.40,up:[[.475,0],[.61,.247],[.765,0]],fwd:[[.38,0],[.60,.20],[.72,.22],[.95,.20],[1.24,0]],phases:[{cut:'down',at:.085,pace:31,stay:.012},{cut:'rise',at:.197,rate:1.05,pace:31,stay:.012},{cut:'sweep',at:.318,rate:.87,pace:41,stay:.02,hold:.03},{cut:'backsweep',at:.524,pace:31,stay:.012},{cut:'chop',at:.67,rate:1.1,pace:37,stay:.05,hold:.09,pel:[0,.13,.03]},{to:1.40,pace:15,keys:keys([.82,{...CHOPPED,pel:[0,.275,.17],p:[2,16,0],c:[-6,40,2]}],[.90,{pel:[0,.255,.16]}],[1.02,{pel:[-.02,.13,.08],p:[-14,5,-3],c:[-40,12,-8],h:[14,8,0],at:[-.18,-.46,.26],dir:[-.68,-.15,.71],spine:[-.8,.4,-.3],pole:[-.2,-.4,-.9],hand:[.16,-.36,.04],grab:0,pair:0}],[1.09,{pel:[-.02,.125,.075]}],[1.40,GUARD])}],
  feet:[{k:'R',t0:0,t1:.09,x:-.12,z:.45,yaw:-2,h:.05},{k:'L',t0:.10,t1:.20,x:.17,z:-.10,yaw:34,h:.03},{k:'L',t0:.36,t1:.48,x:.16,z:.06,yaw:26,h:.05},{k:'R',t0:.49,t1:.635,x:-.11,z:.76,yaw:0,h:.22},{k:'L',t0:.55,t1:.70,x:.18,z:.02,yaw:34,h:.22},{k:'L',t0:1.00,t1:1.13,x:.20,z:-.11,yaw:38,h:.03},{k:'R',t0:1.12,t1:1.26,x:-.12,z:.28,yaw:-3,h:.03}]},
 // 회천: 휘둘러 베는 힘으로 왼쪽으로 한 바퀴 돈다. 돌고 나면 칼을 왼쪽에 낮게 감춘 채 버티다가, 분신들이 베는 .84초에 함께 되받아 벤다
 w:{lock:.54,len:1.44,fwd:[[.58,0],[.92,.23],[1.02,.22],[1.34,0]],yaw:[[.02,0],[.131,54],[.177,100],[.337,287],[.457,360]],phases:[{cut:'sweep',at:.145,hold:.312,pel:[0,.08,0]},
   {to:.765,keys:keys([.457,{pel:[.02,.215,.12],p:[18,7,3],c:[36,15,7],h:[6,8,2],...ARMS.sweep,hand:[.20,-.40,-.16]}],[.60,{pel:[.02,.27,.04],c:[44,24,9],at:[.33,-.35,.26],dir:[.98,-.02,.18]}],[.72,{pel:[.02,.30,.02],p:[26,10,4],c:[45,21,8.5],h:[6,9,2],at:[.31,-.34,.25],dir:[.99,.19,.12],spine:[-.25,.46,-.85],pole:[-.24,-.8,-.53]}])},
   {cut:'backsweep',at:.847,pace:35,stay:.03,hold:.088,pel:[0,.11,.05]},
   {to:1.44,pace:12,keys:keys([.965,{pel:[-.02,.22,.17],p:[-20,9,-4],c:[-34,22,-9],h:[-6,7,-2],...ARMS.backsweep,hand:[.10,-.40,-.04]}],[1.14,{pel:[-.01,.15,.075],p:[-2,5,-2],c:[-9,14,-4],h:[-3,5,-1],at:[-.16,-.42,.265],dir:[-.45,.55,.62],spine:[.49,.78,.58],pole:[.05,-.6,-.72],hand:[.10,-.36,.02],grab:.3},1],[1.44,GUARD])}],
  feet:[{k:'R',t0:.02,t1:.152,x:-.16,z:.25,yaw:0,h:.06},{k:'L',t0:.134,t1:.29,x:.15,z:-.05,yaw:22,h:.05},{k:'R',t0:.28,t1:.42,x:-.13,z:.40,yaw:0,h:.07},{k:'L',t0:.40,t1:.505,x:.19,z:-.22,yaw:43,h:.04},{k:'R',t0:.745,t1:.845,x:-.12,z:.82,yaw:0,h:.10},{k:'L',t0:.78,t1:.90,x:.19,z:.06,yaw:40,h:.04},{k:'L',t0:1.06,t1:1.18,x:.20,z:-.11,yaw:34,h:.03},{k:'R',t0:1.21,t1:1.33,x:-.12,z:.28,yaw:-3,h:.03}]},
 // 유영보: 칼을 왼 허리로 감아 낮게 웅크렸다가, 뛰는 순간 뽑아 베듯 가로로 긋고 미끄러지며 서서, 벤 자국이 터지는 .46초에 칼집에 꽂는다
 e:{lock:.50,len:1.06,slide:[.14,.62,.24],phases:[{to:.106,pace:43,keys:keys([0,{pel:[.02,.17,-.03],p:[25,11,5],c:[50,27,8],h:[4,6,1.4],at:[.278,-.365,-.123],dir:[.35,-.2,-.92],spine:[-.66,.11,-.71],pole:[-.6,-.5,.1],loose:.63}],[.106,{pel:[.02,.235,-.05],p:[23,10,5],c:[48,24,8]}])},
   {cut:'backsweep',at:.198,rate:.935,pace:33,stay:.02,hold:.037,pel:[0,.14,.03]},
   {to:1.06,pace:26,keys:keys([.255,{pel:[-.02,.285,.15],p:[-20,9,-4],c:[-34,24,-9],h:[-6,7,-2],...ARMS.backsweep,hand:[.10,-.40,-.04]}],[.32,{pel:[0,.27,.10],p:[4,6,0],c:[10,14,0],h:[2,6,0],at:[.017,-.18,.46],dir:[.38,.61,.945],spine:[-1.05,.17,.1],pole:[-.18,-.585,-.2],loose:.5},1],[.37,{pel:[.01,.25,.05],p:[14,6,2],c:[38,16,5],h:[14,9,2],at:[.39,-.22,.53],dir:[.93,.27,-.25],spine:[-.04,-.41,-.90],pole:[-.41,-.58,-.18],loose:1},1],[.409,{c:[48,18,6],stow:1,out:.36}],[.45,{pel:[.01,.235,.02],c:[44,22,6],h:[8,14,2],out:0}],[.64,{pel:[.01,.20,.01]}],[.724,{pel:[.01,.18,0],c:[36,14,5],h:[4,6,1],out:.34}],[.80,{pel:[0,.12,.01],p:[16,4,1],c:[22,9,2],stow:0,at:[.26,-.21,.44],dir:[1.24,.60,.29],spine:[-.5,.8,-.1],pole:[-.45,-.68,-.32],loose:.6},1],[1.06,GUARD])}],
  feet:[{k:'R',t0:.0,t1:.092,x:-.116,z:.342,yaw:0,h:.03},{k:'R',t0:.105,t1:.166,x:-.09,z:.60,yaw:0,h:.05},{k:'L',t0:.09,t1:.183,x:.17,z:-.33,yaw:44,h:.03},{k:'R',t0:.30,t1:.42,x:-.12,z:.44,yaw:-2,h:.04},{k:'L',t0:.70,t1:.81,x:.19,z:-.14,yaw:38,h:.04},{k:'R',t0:.80,t1:.93,x:-.12,z:.28,yaw:-3,h:.03}]},
 // 환수검: 칼을 세워 모았다가 일곱 검기의 줄마다 몸을 42.5도씩 돌리며 한 번씩 베고(한 바퀴), 칼집에 꽂아 웅크린 뒤 종섬을 뽑아 올려 벤다
 r:{lock:1.55,len:2.36,up:[[1.40,0],[1.58,.268],[1.74,0]],fwd:[[1.36,0],[1.62,.15],[1.95,.13],[2.2,0]],yaw:[[.19,0],...[1,2,3,4,5,6,7].flatMap(n=>[[.14+.14*n-.085+.0,42.5*(n-1)+(n>1?4:0)],[.14+.14*n,42.5*n]]).slice(1),[1.17,302],[1.31,360]],
  phases:[{to:.17,pace:24,keys:keys([0,{pel:[0,.10,-.04]}],[.17,{pel:[-.02,.15,-.10],p:[-16,3,-4],c:[-44,-4,-8],h:[8,0,0],at:[-.02,.12,.20],dir:[-.24,.86,-.46],spine:[.1,-.45,-.88],pole:[-.6,-.7,.1],hand:[.14,-.34,.22]}])},
   {cut:'down',at:.29,rate:.98,pace:30,stay:.014},{cut:'rise',at:.40,rate:.835,pace:50,stay:.025},{cut:'sweep',at:.54,rate:.775,pace:25,stay:.013},{cut:'backsweep',at:.685,rate:.84,pace:37,stay:.003},{cut:'wrap',at:.835,rate:.96,pace:24,stay:.028},{cut:'sweep',at:1.0,rate:.86,pace:27,stay:.02},{cut:'chop',at:1.11,pace:41,stay:.03},
   {to:1.425,pace:31,keys:keys([1.14,CHOPPED],[1.175,{pel:[0,.12,.06],p:[10,8,1],c:[14.5,25,3],h:[8,9,1],at:[.34,-.31,.35],dir:[.93,.17,.14],spine:[-.16,-.45,-.71],pole:[-.3,-.77,0],hand:[.10,-.36,.06],grab:1,pair:0,loose:1},1],[1.228,{c:[46,19,3.4],pole:[-.97,-.87,-.06],stow:1,out:.37}],[1.287,{pel:[.01,.27,-.02],p:[20,8.3,4],c:[40,26,9],h:[8,8,2],out:0}],[1.375,{pel:[.01,.29,-.04]}],[1.425,{pel:[0,.18,.03],p:[16,10.3,3],c:[35,23,5.7],h:[7,8,2],out:.38}])},
   {cut:'rise',at:1.54,rate:.80,pace:33,stay:.03,hold:.12,pel:[0,.03,.05]},
   {to:2.36,pace:14,keys:keys([1.69,{pel:[0,.13,.20],p:[-20,0,-3],c:[-50,-6,-9],h:[-6,-4,-2],...ARMS.rise,hand:[.26,-.34,-.18]}],[1.80,{pel:[0,.25,.17]}],[1.95,{pel:[0,.22,.14],p:[-16,2,-2],c:[-40,2,-7]}],[2.36,GUARD])}],
  feet:[...[0,1,2,3,4,5,6].map(i=>i%2?{k:'L',t0:.20+.14*i,t1:.32+.14*i,x:.17,z:-.10,yaw:32,h:.05}:{k:'R',t0:.20+.14*i,t1:.32+.14*i,x:-.13,z:.30,yaw:0,h:.05}),{k:'L',t0:1.18,t1:1.29,x:.18,z:-.22,yaw:42,h:.04},{k:'R',t0:1.43,t1:1.605,x:-.11,z:.66,yaw:0,h:.34},{k:'L',t0:1.485,t1:1.69,x:.18,z:-.10,yaw:36,h:.32},{k:'L',t0:1.93,t1:2.05,x:.20,z:-.11,yaw:38,h:.03},{k:'R',t0:2.09,t1:2.24,x:-.12,z:.28,yaw:-3,h:.08}]},
 // 점멸: 나타나며 낮게 주저앉아 칼 든 팔을 옆으로 뻗고 미끄러지다가, 앞발로 버텨 선다
 f:{lock:.16,len:.50,gap:.62,slide:[0,.74,.32],phases:[{to:.50,pace:38,keys:keys([0,{pel:[.01,.206,-.04],p:[-12,12,2],c:[-26,20,4],h:[4,4,-3],at:[-.33,-.308,.267],dir:[-.83,-.14,.85],spine:[.28,.955,.08],pole:[-.7,-.82,0],hand:[.19,-.35,.10],poleL:[.8,-.4,-.4],grab:0}],[.09,{pel:[.01,.22,-.07],c:[-22,12,3],h:[8,2,-2]}],[.24,{pel:[0,.134,-.02],p:[2,4,1],c:[-6,8,1],h:[2,4,0],at:[-.16,-.363,.268],dir:[-.42,.35,.84],spine:[.2,.98,0],pole:[-.6,-.7,-.3],hand:[.20,-.32,.16],grab:.4},1],[.50,GUARD])}],
  feet:[{k:'L',t0:.01,t1:.088,x:.09,z:.29,yaw:11,h:.02},{k:'R',t0:.008,t1:.099,x:-.163,z:-.254,yaw:-46,h:.02},{k:'R',t0:.225,t1:.335,x:-.13,z:.24,yaw:-3,h:.05},{k:'L',t0:.365,t1:.475,x:.20,z:-.11,yaw:38,h:.04}]},
 // 막기: 칼을 가로로 들어 왼손바닥으로 칼등을 받친다. 막는 동안 그대로 버틴다
 d:{lock:0,len:9,stand:true/* 발은 선 자세처럼: 몸이 제자리로 물러나는 동안 붙박여 있으면 다리가 늘어나 골반이 11cm 끌려 내려갔다 */,phases:[{to:9,pace:34,keys:keys([0,{pel:[0,.13,-.05],p:[4,4,0],c:[2,8,0],h:[0,6,0],at:[-.14,.02,.27],dir:[.95,.10,.28],spine:[.28,0,-.96],pole:[-.8,-.5,0],grab:0,pair:1,palm:.46,loose:.4}],[.30,{pel:[0,.12,-.04]}],[9,{}])}],
  feet:[{k:'R',t0:0,t1:.09,x:-.15,z:.32,yaw:-6,h:.03},{k:'L',t0:.05,t1:.15,x:.21,z:-.20,yaw:42,h:.03}]},
 // ── R4145 맞기·막기·받아치기 ── 게임 피해가 답한 순간(motion 의 hurt)에 react 로 시작한다. lock 이 짧아 걷기·베기가 언제든 이어받는다. 첫 줄이 부딪힌 자세라 pace 만큼 빨리 그리로 꺾인다
 // 짧게 맞음: 칼 든 어깨가 뒤로 돌아가고 고개는 반대로 꺾인 채 뒷발로 버텼다가, 숙이며 되돌아온다
 i:{lock:.05,len:.50,hurt:true,phases:[{to:.50,pace:25,keys:keys([0,{pel:[-.02,.09,-.13],p:[-6,-6,-5],c:[-38,-18,-10],h:[14,-16,8],at:[-.33,-.30,.03],dir:[-.72,.30,.40],pole:[-.6,-.6,-.5],hand:[.34,-.14,.22],grab:0,loose:.6}],[.13,{pel:[-.02,.15,-.15],c:[-34,-4,-8],h:[8,4,4]}],[.27,{pel:[0,.14,-.07],p:[2,4,0],c:[-8,16,-2],h:[2,8,0],at:[-.10,-.38,.24],dir:[.02,.50,.80],hand:[.18,-.28,.16]}],[.50,GUARD])}],
  feet:[{k:'L',t0:0,t1:.10,x:.23,z:-.36,yaw:42,h:.03},{k:'L',t0:.30,t1:.42,x:.20,z:-.11,yaw:38,h:.03}]},
 // 크게 맞음: 온몸이 뒤로 젖혀져 두 발로 땅을 끌며 밀려나고, 무릎이 꺾여 웅크리면서도 칼은 앞에 세워 두었다가, 고개부터 들고 일어선다
 j:{lock:.10,runs:.40,len:.92,hurt:true,phases:[{to:.92,pace:20,keys:keys([0,{pel:[-.03,.08,-.17],p:[-10,-14,-8],c:[-44,-28,-14],h:[14,-24,10],at:[-.38,-.12,-.02],dir:[-.70,.60,.10],pole:[-.7,-.5,-.4],hand:[.26,-.18,.26],grab:0,loose:1}],[.11,{pel:[-.03,.18,-.21],c:[-42,-14,-12],h:[10,-6,6],at:[-.30,-.32,.12],dir:[0,.55,.80],spine:[0,.8,-.5]}],[.30,{pel:[0,.29,-.06],p:[-4,16,0],c:[-16,36,-4],h:[0,20,0],at:[-.12,-.40,.26],dir:[.10,.35,.90],spine:[0,.8,-.4],hand:[.10,-.42,.24]}],[.44,{pel:[0,.285,-.03],p:[0,15,0],c:[-14,33,-3],h:[2,-8,0]}],[.58,{pel:[0,.21,-.01],p:[2,11,0],c:[-10,22,-2],h:[2,-10,0]}],[.92,GUARD])}],
  feet:[{k:'L',t0:.02,t1:.15,x:.25,z:-.44,yaw:46,h:.04},{k:'R',t0:.17,t1:.29,x:-.17,z:.20,yaw:-8,h:.03},{k:'L',t0:.60,t1:.71,x:.20,z:-.11,yaw:38,h:.03},{k:'R',t0:.74,t1:.84,x:-.12,z:.28,yaw:-3,h:.03}]},
 // 등을 크게 맞음: 가슴이 앞으로 튀어나가며 고개가 뒤로 젖혀졌다가, 앞으로 고꾸라질 듯 두 걸음을 내디뎌 버틴다
 k:{lock:.10,runs:.40,len:.92,hurt:true,phases:[{to:.92,pace:20,keys:keys([0,{pel:[0,.06,.20],p:[14,-12,4],c:[12,-26,8],h:[-6,-26,-6],at:[-.36,-.06,-.06],dir:[-.66,.66,.08],pole:[-.7,-.4,-.5],hand:[.40,.02,-.06],grab:0,loose:1}],[.12,{pel:[0,.20,.24],p:[10,14,2],c:[8,12,4],h:[-4,-10,-2],at:[-.30,-.28,.20],dir:[0,.55,.80],spine:[0,.8,-.5]}],[.30,{pel:[0,.29,.12],p:[2,20,0],c:[-6,34,-2],h:[0,10,0],at:[-.12,-.42,.30],dir:[.10,.30,.92],spine:[0,.8,-.4],hand:[.14,-.42,.30]}],[.44,{pel:[0,.27,.08],p:[2,17,0],c:[-9,30,-2],h:[0,-6,0]}],[.58,{pel:[0,.20,.05],p:[2,11,0],c:[-8,20,-2],h:[2,-10,0]}],[.92,GUARD])}],
  feet:[{k:'R',t0:0,t1:.13,x:-.16,z:.52,yaw:-6,h:.05},{k:'L',t0:.15,t1:.29,x:.22,z:.10,yaw:34,h:.04},{k:'R',t0:.58,t1:.69,x:-.12,z:.28,yaw:-3,h:.03},{k:'L',t0:.72,t1:.82,x:.20,z:-.11,yaw:38,h:.03}]},
 // 짧게 막음: 받친 칼이 가슴까지 밀려들고 무릎이 눌렸다가 도로 민다
 b:{lock:.05,len:.38,block:true,phases:[{to:.38,pace:32,keys:keys([0,{pel:[0,.13,-.05],p:[4,4,0],c:[2,8,0],h:[0,6,0],at:[-.14,.02,.27],dir:[.95,.10,.28],spine:[.28,0,-.96],pole:[-.8,-.5,0],grab:0,pair:1,palm:.46,loose:.4,pel:[0,.22,-.15],p:[2,-3,0],c:[-6,-10,0],h:[2,12,0],at:[-.13,-.05,.17],dir:[.95,.04,.28]}],[.11,{pel:[0,.25,-.13],c:[-4,2,0]}],[.38,{pel:[0,.13,-.05],p:[4,4,0],c:[2,8,0],h:[0,6,0],at:[-.14,.02,.27],dir:[.95,.10,.28],spine:[.28,0,-.96],pole:[-.8,-.5,0],grab:0,pair:1,palm:.46,loose:.4}])}],
  feet:[{k:'R',t0:0,t1:.08,x:-.16,z:.33,yaw:-7,h:.02},{k:'L',t0:.02,t1:.11,x:.22,z:-.32,yaw:44,h:.02}]},
 // 크게 막음: 칼을 받친 채 낮게 주저앉아 두 발로 땅을 끌며 밀려난다
 n:{lock:.10,len:.80,block:true,phases:[{to:.80,pace:26,keys:keys([0,{pel:[0,.13,-.05],p:[4,4,0],c:[2,8,0],h:[0,6,0],at:[-.14,.02,.27],dir:[.95,.10,.28],spine:[.28,0,-.96],pole:[-.8,-.5,0],grab:0,pair:1,palm:.46,loose:.4,pel:[0,.24,-.20],p:[-2,-8,0],c:[-10,-18,-4],h:[4,14,2],at:[-.12,-.08,.15],dir:[.94,-.08,.30]}],[.13,{pel:[0,.34,-.17],p:[0,4,0],c:[-6,8,-2],h:[2,10,0],at:[-.12,.04,.21]}],[.40,{pel:[0,.31,-.10],c:[-2,14,0],h:[0,2,0]}],[.80,{pel:[0,.13,-.05],p:[4,4,0],c:[2,8,0],h:[0,6,0],at:[-.14,.02,.27],dir:[.95,.10,.28],spine:[.28,0,-.96],pole:[-.8,-.5,0],grab:0,pair:1,palm:.46,loose:.4}])}],
  feet:[{k:'L',t0:0,t1:.12,x:.25,z:-.42,yaw:46,h:.03},{k:'R',t0:.13,t1:.23,x:-.17,z:.34,yaw:-8,h:.02},{k:'L',t0:.52,t1:.64,x:.21,z:-.20,yaw:42,h:.03}]},
 // 받아치기: 받친 칼을 앞발로 밟고 들어가며 오른쪽 위로 쳐낸다. 쳐낸 칼은 머리 위에 남아 다음 칼을 준비한다
 p:{lock:.08,len:.86,block:true,phases:[{to:.86,pace:44,keys:keys([0,{pel:[.02,.14,.10],p:[15,7,2],c:[40,9,8],h:[-12,3,0],at:[.04,.06,.40],dir:[.86,.42,.28],spine:[.3,.2,-.9],pole:[-.7,-.6,0],hand:[.12,-.10,.36],grab:0,pair:0,loose:.6}],[.085,{pel:[-.02,.08,.16],p:[-10,-2,-3],c:[-42,-12,-9],h:[12,2,2],at:[-.30,.26,.30],dir:[-.42,.88,.10],spine:[-.6,.1,-.7],pole:[-.8,-.4,-.3],hand:[.32,-.22,.18]},1],[.20,{pel:[-.02,.12,.15],p:[-10,-2,-3],c:[-46,-7,-7],at:[-.26,.24,.16],dir:[-.20,.86,-.42]}],[.44,{pel:[-.01,.13,.12],c:[-32,-2,-5]}],[.86,GUARD])}],
  feet:[{k:'R',t0:0,t1:.09,x:-.13,z:.46,yaw:-2,h:.06},{k:'L',t0:.10,t1:.20,x:.19,z:-.12,yaw:38,h:.03},{k:'R',t0:.62,t1:.74,x:-.12,z:.28,yaw:-3,h:.03}]},
 // 쓰러짐: 젖혀졌다가 무릎이 꺾이고, 칼을 땅에 짚어 버티다가 한 무릎을 꿇은 채 고개가 떨어진다. 게임 시간은 멈춰 있어 실제 시간으로 흐른다(clock)
 x:{lock:0,len:1e9,phases:[{to:1e9,pace:13,keys:keys([0,{fix:STAND.fix,pel:[0,.08,-.09],p:[-4,-7,0],c:[-14,-15,5],h:[0,-12,2],at:[-.06,-.32,.27],dir:[.35,.55,.76],pole:[-.6,-.6,-.4],hand:[.10,-.36,.16],poleL:[.7,-.4,-.6],grab:0,loose:.3}],
   [.16,{pel:[0,.12,-.08],at:[-.06,-.26,.33],dir:[.80,.10,.58],hand:[-.06,-.40,.20],loose:1},1],[.27,{pel:[.01,.20,-.02],p:[0,4,0],c:[-3,8,4],h:[0,2,1],at:[-.08,-.18,.38],dir:[.62,-.52,.58],spine:[-.2,.2,-.9],hand:[-.12,-.38,.19],plant:.2},1],[.38,{pel:[.01,.29,.02],p:[0,12,0],c:[4,24,3],h:[0,12,0],at:[-.06,-.14,.40],dir:[.02,-.82,.57],spine:STAND.spine,pole:STAND.pole,plant:.7},1],[.52,{pel:[.01,.375,-.02],p:[2,9,0],c:[6,20,3],h:[2,14,2],dir:STAND.dir,plant:1}],
   [.72,{pel:[.01,.39,-.02],c:[7,25,4],h:[3,18,3]}],[.92,{pel:[.02,.395,-.01],p:[3,13,2],c:[9,34,7],h:[8,32,8],hand:[-.12,-.38,.17]},1],
   [.96,{drop:1}],[1.39,{pel:[.30,.672,.10],p:[-38,46,82],c:[-46,56,86],h:[-50,50,78],at:[.12,-.24,.34],pole:[-.3,.4,-.6],hand:[.38,.06,.24],poleL:[.2,.3,-.9],plant:0},1],[1.47,{pel:[.31,.652,.11],c:[-47,54,84],h:[-52,46,75]}],[1.6,{pel:[.31,.666,.11],c:[-46,57,87],h:[-50,53,80]}],[1e9,{}])}],
  feet:[{k:'L',t0:.12,t1:.40,x:.13,z:-.44,yaw:8,h:.05,heel:62},{k:'R',t0:.26,t1:.46,x:-.15,z:.24,yaw:-6,h:.03},{k:'R',t0:1.02,t1:1.36,x:-.12,z:-.30,yaw:-10,h:.04,heel:62},{k:'L',t0:.92,t1:1.2,x:.06,z:-.68,yaw:10,h:.02,heel:62}]},
 // 되살아남: 짚은 칼을 밀며 일어선다
 u:{lock:.2,len:.85,base:{L:[.13,-.44,8,62,.2],R:[-.15,.24,-6]},phases:[{to:.85,pace:14,keys:keys([0,{pel:[.01,.36,.0],p:[3,14,1],c:[8,34,4],h:[4,16,3],at:[-.06,-.14,.40],fix:STAND.fix,dir:STAND.dir,spine:[0,.6,.8],pole:[-.6,-.6,-.4],hand:[.10,-.40,.14],poleL:[.7,-.4,-.6],grab:0,plant:1,loose:1}],[.18,{pel:[0,.28,.06],c:[8,38,3],h:[4,8,2]}],[.40,{pel:[0,.12,.03],p:[8,8,0],c:[10,16,1],h:[2,2,0],plant:0,at:[-.02,-.34,.34],dir:[.10,-.30,.95],grab:.5},1],[.85,GUARD])}],
  feet:[{k:'L',t0:.20,t1:.42,x:.20,z:-.11,yaw:38,h:.07},{k:'R',t0:.36,t1:.50,x:-.12,z:.28,yaw:-3,h:.03}]}
};
// 유영보 둘째 판: 뛴 자리 가까이에 보스가 있으면 게임이 .46초부터 .07초마다 일곱 번 벤다(R975) → 몸을 보스 쪽으로 돌려 좌우로 일곱 번, 끝은 두 손으로 내려친다
const E7_CUTS=[['sweep',.483,1.486,57.5],['backsweep',.542,1.275,52.2],['sweep',.632,1.259,30.8],['backsweep',.697,1.503,52.3],['sweep',.764,1.1,40.1],['backsweep',.832,1.508,63.7]];
// 첫 획의 준비: 뽑아 벤 칼을 팔을 뻗은 채 옆으로 눕혀 들고 .12초를 기다렸다 → 칼끝을 뒤로 젖혀 오른 어깨에 메듯 감는다. 손은 골반 뒤까지 뺀다(앞에 두면 화면에서 칼날이 배를 가로질러 꿰뚫린 듯 보인다, R1614)
const DRAWN={to:.395,pace:31,keys:keys([.30,{pel:[-.02,.112,-.025],p:[-24,4,-3],c:[-50,9,-5],h:[-5,4,-1],at:[-.25,-.10,-.02],dir:[-.30,.39,-.86],spine:[-.90,-.42,.12],pole:[-.3,-.9,.3]/* 팔꿈치는 아래로 늘어뜨린다: 뒤로 두면 손목이 63도 비틀린다 */,hand:[.08,-.38,.04]}],[.395,{}])};
ACTS.e7={...ACTS.e,lock:.96,len:1.42,phases:[...ACTS.e.phases.slice(0,2),DRAWN,...E7_CUTS.map(([cut,at,rate,pace])=>({cut,at,rate,pace,pel:[0,.03,.02]})),{cut:'chop',at:.915,rate:1.259,pace:32.3,stay:.06,hold:.15,pel:[0,.03,.04]},
  {to:1.42,pace:12,keys:keys([1.125,CHOPPED],[1.193,{pel:[0,.107,.08],p:[6,7.5,0],c:[1,20,1],h:[.5,9.6,0],at:[.161,-.274,.568],dir:[-.125,.737,1.282],spine:[-.124,1.555,1.44],pole:[.158,-.916,.095],hand:[0,-.34,.22],grab:0,pair:.5},1],[1.42,GUARD])}],
 feet:[...ACTS.e.feet.slice(0,3),{k:'L',t0:.219,t1:.305,x:.059,z:.041,yaw:31,h:.05,lead:.56},{k:'R',t0:.323,t1:.433,x:-.072,z:.198,yaw:-21,h:.05,lead:.59},{k:'L',t0:.436,t1:.525,x:.143,z:-.078,yaw:26,h:.04},{k:'L',t0:.595,t1:.70,x:.156,z:-.002,yaw:29,h:.03},{k:'R',t0:.789,t1:.949,x:-.234,z:.608,yaw:-7,h:.08},{k:'L',t0:.847,t1:.941,x:.156,z:-.208,yaw:49,h:.03},{k:'L',t0:1.123,t1:1.234,x:.22,z:-.15,yaw:38,h:.03},{k:'R',t0:1.253,t1:1.375,x:-.12,z:.25,yaw:-3,h:.055}]};
// 돌아볼 일이 없을 때(기본 설정에서는 몸이 제자리라 보스가 그대로 앞에 있다): 내디딘 넓은 자세를 풀지 않고 낮게 버틴 채 허리로 벤다
ACTS.e7s={...ACTS.e7,phases:ACTS.e7.phases.map(q=>q.cut&&q.at>.4&&q.at<.9?{...q,pel:[0,.075,.03]}:q),feet:[...ACTS.e.feet.slice(0,3),{k:'R',t0:.30,t1:.40,x:-.12,z:.42,yaw:-2,h:.03},{k:'L',t0:.41,t1:.50,x:.20,z:-.28,yaw:40,h:.03},{k:'R',t0:.80,t1:.905,x:-.11,z:.66,yaw:0,h:.07},{k:'L',t0:.86,t1:.955,x:.17,z:-.24,yaw:40,h:.03},...ACTS.e7.feet.slice(-2)]};
// R1589 환수검 일곱 번 베기에서 칼끝이 지나는 길: 휘두르기 시작한 곳부터 닿는 곳까지를 길이로 넷 나눈 다섯 점. [앞, 높이, 오른쪽] 모델 m, 앞 = 겨눈 쪽(서서 쓰면 몸이 돌지만 앞은 그대로).
//  진짜 몸을 초당 240장면으로 움직여 잰 값이고 qa/r1589 가 다시 재어 견준다. run = 달리며 쓸 때(몸이 돌지 않아 길이 다르다)
const PATHS={r:{still:[[[.27,2.17,.37],[.86,2.1,-.4],[1.06,1.49,-1.14],[.76,.62,-1.43],[.01,.22,-1.18]],[[.13,.18,-.99],[.81,.25,-.72],[1.19,.92,-.9],[1.22,1.72,-.82],[1.07,2.28,-.36]],[[.85,2.31,-.26],[1.2,1.3,-.76],[.18,1.23,-1.59],[-1.1,1.23,-1.25],[-1.48,1.13,-.01]],[[-1.06,.99,-.01],[-1.25,.96,-.67],[-1.11,1,-1.32],[-.61,1.14,-1.71],[-.06,1.57,-1.7]],[[-.13,1.96,-1.07],[-1.02,2,-.79],[-1.7,1.54,-.37],[-1.74,.65,-.23],[-1.34,.3,-.86]],[[-1.44,1.06,-.02],[-1.26,1.13,.88],[-.64,1.19,1.54],[.26,1.2,1.66],[.97,1.11,1.14]],[[.02,2.16,.32],[.24,2.1,1.07],[.55,1.57,1.57],[.7,.8,1.62],[.54,.14,1.28]]],
 run:[[[.12,2.15,.47],[.94,2.04,.12],[1.45,1.38,-.2],[1.35,.54,-.47],[.67,.22,-.75]],[[.66,.18,-.54],[1.06,.29,.18],[1.42,1.02,.52],[1.23,1.82,.82],[.56,2.32,1.03]],[[.24,2.32,.85],[.46,1.47,1.27],[1.27,1.24,.74],[1.43,1.25,-.31],[.71,1.16,-1.06]],[[.74,1.06,-.78],[1.37,1.04,-.17],[1.48,1.07,.7],[1.01,1.15,1.42],[.29,1.55,1.65]],[[-.05,1.96,1.06],[.76,2,1.1],[1.3,1.46,1.1],[1.17,.67,1.14],[.53,.36,1.44]],[[.54,1.09,1.31],[1.18,1.17,.86],[1.49,1.22,.14],[1.34,1.21,-.63],[.74,1.13,-1.07]],[[.15,2.24,.01],[.92,2.21,-.02],[1.48,1.69,-.03],[1.59,.92,0],[1.22,.27,.1]]]}},CELL=.96;/* 모델 1m 가 게임 칸으로 */
const LOCKED=300;/* 배우지 않은 기술은 게임이 장면마다 100만 초 뒤로 미뤄 잠가 둔다 */

// 점 [때, 값] 들을 지나는 길: 넘치거나 되돌아가지 않고(단조 에르미트) 양 끝에서 선다
function curve(L,t){const n=L.length;if(t<=L[0][0])return L[0][1];if(t>=L[n-1][0])return L[n-1][1];let i=0;while(t>=L[i+1][0])i++;const d=j=>(L[j+1][1]-L[j][1])/(L[j+1][0]-L[j][0]),m=j=>{if(j===0||j===n-1)return 0;const a=d(j-1),b=d(j);return a*b<=0?0:2*a*b/(a+b);},h=L[i+1][0]-L[i][0],u=(t-L[i][0])/h,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*L[i][1]+(u3-2*u2+u)*h*m(i)+(3*u2-2*u3)*L[i+1][1]+(u3-u2)*h*m(i+1);}

// ── 신호 ── 게임 값 → 이번 장면에 쓴 기술. 대기 시간이 새로 차고 자세 값(skillAnim)도 새로 적혀야 쓴 것이다(저장을 불러오거나 영웅을 바꿔 대기 시간만 채워진 것과 가른다).
//  다른 기술 도중에 점멸하면 자세 값은 .5 에서 .18 로 오히려 내려간다 → '올랐나'가 아니라 '저절로 줄어든 값과 다른가'를 본다
//  EGO 해방 중에는 게임(R767)이 점멸 대기 시간을 같은 장면에 0 으로 되돌린다 → 대시 값으로도 알아본다. 점멸은 대시 값(.26)이 자세 값(.18)보다 길고, 유영보가 뛸 때(.18)는 자세 값이 더 길다
const memory=()=>({seen:false,now:-Infinity,hero:null,p:null});
function sense(M,s){const fresh=!M.seen||s.now<M.now-1e-6||s.now-M.now>1||s.hero!==M.hero;let name=null;
 if(!fresh&&s.hp>0){const p=M.p,up=(k,by)=>s[k]>p[k]+by,slot=k=>{const a=s.ready[k],b=p.ready[k]-M.now>LOCKED?0:p.ready[k];return a>b+1e-3&&a-s.now<=LOCKED;};
  if(s.skillAnim>0&&(up('skillAnim',1e-6)||Math.abs(s.skillAnim-(p.skillAnim-(s.now-M.now)))>1e-4))name=slot('e')?'e':slot('r')?'r':slot('w')?'w':up('blinkCD',.02)||up('dashAnim',.02)&&s.dashAnim>s.skillAnim+.05?'f':up('specialCD',.02)?'q':up('skillAnim',1e-6)&&s.skillAnim>=.3&&s.cast?s.cast:null;}
 M.seen=true;M.now=s.now;M.hero=s.hero;M.p=s;return name;}
const snapshot=(p,now)=>{const r=p.storyWER?.ready||{},k=s=>+r[p.hero+':'+s]||0,v=n=>+p[n]||0;return {now,hero:p.hero,hp:+p.hp,skillAnim:v('skillAnim'),specialCD:v('specialCD'),blinkCD:v('blinkCD'),dashAnim:v('dashAnim'),ready:{w:k('w'),e:k('e'),r:k('r')},cast:null};};
// 시전 기록에서 겨눈 쪽(세계 각, 몸 방향과 같은 셈: 0 = +y, 90° = +x)과 쓴 때
function record(p,now){const a=G(()=>window.__STORYWORLD_CURRENT_HERO__.actions(p),null)||[];for(let i=a.length-1;i>=0;i--){const r=a[i];if(r.state!=='skill'||Math.abs(r.at-now)>.12)continue;const x=r.target&&r.origin?r.target.x-r.origin.x:NaN,y=r.target&&r.origin?r.target.y-r.origin.y:NaN;return {at:r.at,yaw:Math.hypot(x,y)>.05?Math.atan2(x,y):null,row:r};}return null;}
const aimYaw=()=>{const v=G(()=>storyAim22(),NaN);return fin(v)?Math.atan2(Math.cos(v),Math.sin(v)):null;};

// ── 지금 기술 ──
/* 칼집에 꽂는 동안의 몸 열기: 화면 오른쪽을 보면 왼 허리의 칼집이 등 뒤로 숨어, 칼을 넣는 두 손이 아무것도 보이지 않았다(여덟에 하나 보임) → 그동안만 몸을 카메라 쪽으로 튼다. [때 넷: 틀기 시작, 다 틂, 되돌리기 시작, 다 되돌림] */
const OPEN={by:30*D,to:130*D,e:[.41,.51,.64,.86],r:[1.14,1.25,1.41,1.50]},open=(n,t,yaw)=>{const w=OPEN[n];return w?-OPEN.by*(1-smooth(20*D,38*D,Math.abs(wrap(yaw-OPEN.to))))*smooth(w[0],w[1],t)*(1-smooth(w[2],w[3],t)):0;};
const TURN=(a,n)=>.075+({e:.055,f:.11}[n]??.185)*smooth(PI*.28,PI*.85,Math.abs(a)),LAG=(a,n)=>n==='e'||n==='f'?0:.08*smooth(PI*.5,PI*.85,Math.abs(a)),/* 등 뒤로 크게 돌아설 때만 돌기가 더 걸리고 칼도 그만큼 늦게 나간다. 유영보는 뛰기 전에 돌아야 해서 빠르다 */BOSS_TURN=.30,LEAP=1.2;let M=memory(),blow=null/* R4145 이번 장면에 받은 부딪힘 {p, kind, yaw 때린 쪽} */,act=null,seq=0,was=null,slide=null,down=false,rest=null;/* rest = 기술이 끝난 뒤에도 보고 있는 쪽. 게임이 정한 몸 방향과 60° 넘게 다를 때만(유영보로 지나친 보스를 돌아보고 벤 뒤 등을 보이지 않게) */
// 몸의 시계: 게임 시간. 쓰러지면 게임이 시간을 멈추므로 그동안 흐른 실제 시간을 더해 간다(되살아난 뒤에도 더한 만큼은 그대로 두어 거꾸로 가지 않는다)
const JOLT=.12;let extra=0,real=NaN,gone=NaN,jolt=0,since=0;const clock=()=>{const g=G(()=>time,NaN),r=G(()=>performance.now()/1000,NaN),p=G(()=>player,null);if(p&&p.hero==='hwando'&&!(p.hp>0)&&g===gone&&r>real)extra+=Math.min(.1,r-real);
 /* 맞거나 막은 순간 게임 시간은 멈칫 선다. 몸까지 서면 멀쩡한 자세로 굳어 보이므로 그동안(jolt 초까지) 몸만 실제 시간으로 꺾인다(R4151). 받아치기의 멈춤은 자세를 보여 주는 것이라 그대로 선다 */else if(jolt>0&&p&&p.hp>0&&g>=gone&&r-real>.002&&g-gone<.3*(r-real)){const add=Math.min(jolt,.05,r-real-(g-gone));extra+=add;jolt-=add;}
 else if(jolt>0&&g>gone&&(since+=g-gone)>.12)jolt=0;real=r;gone=g;return g+extra;};
const boss=e=>!!(e&&e.hp>0&&(e.boss||e.midboss||e.miniBoss||e.samongBoss||e.sinBoss||e.majorBoss||e.bossR104));/* R975 와 같은 표 */
// 유영보의 길 a→b 에서 게임(R975)이 일곱 번 벨 보스. 끝점이나 길에서 3.5칸 안, 벽 너머는 빼고 가장 가까운 하나. 함께하기이거나 R975 를 껐으면 게임도 한 번만 벤다
function prey(a,b){const S=G(()=>window.__STORYWORLD_HWANDO_ILSEOM_R975__,null),m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),'off');if(S&&S.on&&!S.on()||m&&m!=='off')return null;const g=G(()=>+window.__STORYWORLD_SAMONG_SURGE_R571__.range(3.5),3.5),R=g>0?Math.min(g,7):3.5,dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy;let best=null,far=Infinity;
 for(const e of G(()=>room.enemies,null)||[]){if(!boss(e))continue;const t=L>1e-9?clamp(((e.x-a.x)*dx+(e.y-a.y)*dy)/L,0,1):0,c={x:a.x+dx*t,y:a.y+dy*t},d=Math.hypot(e.x-b.x,e.y-b.y);if(d>=far||d>R+(+e.radius||0)&&Math.hypot(e.x-c.x,e.y-c.y)>R)continue;if(G(()=>clearLine(b,e,room)||clearLine(c,e,room),true)){best=e;far=d;}}return best;}
function start(name,p,now,r){stats.casts[name]=(stats.casts[name]||0)+1;const A=ACTS[name];act={name,A,id:name+(++seq),at:r&&r.at!==undefined?r.at+extra:now,face:r&&fin(r.yaw)?r.yaw:null,from:null,p,row:r&&r.row||null,lag:0,run:false,stay:!!(r&&r.stay)};rest=null;}
function update(){const p=G(()=>player,null),now=clock();if(!p||!fin(now))return null;if(was&&was.now===now&&was.p===p&&was.hp===p.hp&&was.guard===!!p.guard)return p;
 if(p.hero!=='hwando'){act=slide=rest=blow=null;down=false;M=memory();was={p,now};return null;}
 const old=was&&was.p===p&&now>=was.now&&now-was.now<.3?was:null,dt=old?now-old.now:0,jump=old?[p.x-old.x,p.y-old.y]:[0,0],leapt=Math.hypot(...jump)>LEAP&&Math.hypot(...jump)<9,n=sense(M,snapshot(p,now-extra)),alive=p.hp>0;
 if(!alive){if(!down&&old)start('x',p,now,{stay:true});down=true;}else if(down){down=false;if(act&&act.name==='x')start('u',p,now,{stay:true});}
 else if(n){const r=n==='f'?{yaw:leapt?Math.atan2(jump[0],jump[1]):NaN}:record(p,now-extra)||{};if(!fin(r.yaw)&&n!=='f')r.yaw=aimYaw();start(n,p,now,r);}
 else if(blow&&blow.p===p&&(!act||act.A.hurt||act.A.block||act.name==='d')&&(ACTS[blow.kind].hurt||!p.moving)){const h=blow;start(h.kind,p,now,{stay:ACTS[h.kind].hurt,yaw:h.yaw});if(p.moving)act.run=true;}
 else if(p.guard&&!(act&&act.name!=='d')&&!p.moving){if(!act)start('d',p,now,{stay:!!rest});}else if(act&&act.name==='d'&&(!p.guard||p.moving))act=null;
 blow=null;if(act&&act.A.block&&p.moving)act=null;
 if(act&&(act.p!==p||now<act.at-1e-6||!alive&&act.name!=='x'))act=null;
 // 유영보·점멸로 뛴 장면: 그려지는 몸은 조금 뒤에서 미끄러져 들어온다('기술이 영웅을 순간이동시키기'를 끈 기본 설정에서는 유영보가 몸을 옮기지 않으므로 제자리에서 벤다)
 if(leapt&&act&&act.A.slide&&Math.abs(now-act.at-act.A.slide[0])<.09){const l=Math.hypot(...jump),left=slip(now)||[0,0];slide={at:now,x:[left[0]-jump[0]/l*act.A.slide[1],left[1]-jump[1]/l*act.A.slide[1]],T:act.A.slide[2],k:1,run:!!p.moving&&act.run};}
 // 유영보가 나가면 게임은 시전 기록을 지나간 길로 바꿔 적는다 → 그 길 가까이에 보스가 있으면 일곱 번 베는 판으로. 몸을 옮겼든 아니든 같다
 if(act&&act.name==='e'&&act.A===ACTS.e&&act.row&&now-act.at<.32){const r=record(p,act.at-extra)?.row;if(r&&r!==act.row){act.row=null;const b=r.target&&r.origin?prey(r.origin,r.target):null;if(b){act.A=act.face!==null&&Math.abs(wrap(Math.atan2(b.x-p.x,b.y-p.y)-act.face))<PI/4?ACTS.e7s:ACTS.e7;act.boss=b;}}}
 if(slide){if(p.moving)slide.k*=Math.exp(-(slide.run?22:12)*dt);if(now-slide.at>slide.T||slide.k<.01)slide=null;}
 if(p.moving&&act)act.run=true;
 const o=act&&FIRST[act.name];if(o)cue={p,move:o,hold:act.name==='d',from:act.name==='d'?(old&&old.guard?old.held:now)/* 막은 채 이어 벨 때마다 같은 칼이 나오지 않게 막기를 켠 때로 본다 */:act.at,at:now};
 was={p,now,x:p.x,y:p.y,hp:p.hp,guard:!!p.guard,held:p.guard?old&&old.guard?old.held:now:null/* 막기를 켠 때 */};return p;}
// ── 첫 칼(R4146) ── 비켜서 낮게 쥔 칼은 돌아서며 그대로 올려 베고(옆으로 쓸면 낮은 획이 몹 뒤에 가려 안 보였다), 받아쳐 머리 위에 남은 칼은 내려치고, 가로로 받친 칼은 되돌려 쓴다. 그 자세가 끝난 지 .3초 안이고, 그 뒤로 아직 한 번도 안 벴을 때만
const FIRST={f:'rise',p:'chop',b:'backsweep',n:'backsweep',d:'backsweep'};let cue=null;
const opener=(now,last)=>{const t=now+extra;return on&&cue&&cue.p===G(()=>player,null)&&!(cue.hold&&cue.p.guard)/* 막기를 켠 채(자동 막기) 베면 예전 차례대로 */&&t-cue.at<=.3&&t>=cue.at-1e-6&&!(fin(last)&&last+extra>=cue.from-1e-6)?cue.move:null;};
// 미끄러지는 동안 그려지는 몸이 게임 자리에서 벗어난 만큼(모델 m, 세계 x·z)
const slip=now=>{if(!slide)return null;const u=clamp((now-slide.at)/slide.T,0,1),k=(1-u)*(1-u)*(1+.6*u)*slide.k;return [slide.x[0]*k,slide.x[1]*k];},drift=()=>slide?slip(was.now):null;
// 마디 고르기 → 베기나 자세
function pick(A,t,id){let from=0;for(let i=0;i<A.phases.length;i++){const q=A.phases[i],to=q.cut?q.at+(q.stay||0)+(q.hold||0):q.to;if(t<to-1e-9||i===A.phases.length-1){
   if(q.cut){const E=.25,stay=(q.stay||0)+(q.hold||0);return {cut:{id:id+':'+i,move:q.cut,tau:t<=q.at?E-(q.at-t)*(q.rate||1):Math.min(E+t-q.at,E+stay),from:E-(q.at-from)*(q.rate||1),stay:stay+1e-3},pel:q.pel||null,pace:q.pace||34};}
   return {keys:q.keys,kid:id+':'+i,pace:q.pace||22};}from=to;}return null;}
// 온몸이 뛰고 나아가는 몫(R4149): up·fwd = [[때, m]]. 판정 자리는 그대로고 골반만 옮긴다. 두 발이 함께 뜨는 것은 .12초 안(r1585 H): 앞발이 먼저 딛고 뒷발이 따라온다. 달리며 쓸 때는 다리가 달리므로 없다
function ride(A,t,o){if(!o||!(A.up||A.fwd)||act.run)return o;const y=A.up?curve(A.up,t):0,z=A.fwd?curve(A.fwd,t):0,b=o.pel||[0,0,0];o.pel=[b[0],b[1]-y,b[2]+z];return o;}
// R1581 이 장면마다 한 번 부른다. x = {base 게임이 정한 몸 방향, extra 지금 더 돌아 있는 각, attack 지금 기본 공격이 시작된 때(게임 시간, 없으면 null), dt}. 돌려주는 값: null 이면 기술 없음
function current(x){try{const p=update();if(!p)return null;if(!act){if(rest&&(rest.p!==p||p.moving||p.hp<=0||Math.abs(wrap(x.base-rest.base))>.01||x.attack!==null&&x.attack+extra>rest.at))rest=null;return rest?{rest:true,extra:wrap(rest.yaw-x.base)}:null;}
  if(act.name==='d'&&x.busy&&x.attack+extra>was.held-1e-6)return null;/* 막는 도중에 벤 칼은 보여 준다: 게임은 막기를 켠 채로도 베는데(자동 막기 .7초도 그렇다) 몸은 막는 자세로 서서 피해만 들어갔고, 막기가 풀리는 순간 남은 베기로 팔이 27cm 튀었다. 다 베면 다시 막는다 */
  const T=was.now-act.at,A=act.A,dt=x.dt||0;let t=T-act.lag;const cut=x.attack!==null&&x.attack+extra>act.at+A.lock-.12;if(t>=A.len||A.lock&&(cut&&t>=A.lock||p.moving&&t>=(A.runs||A.lock)/* 크게 맞은 윗몸은 달리는 다리 위에서 .4초까지 꺾여 있다(R4145) */)){rest=t>=A.len&&!p.moving&&!cut&&!act.run&&Math.abs(wrap(x.extra))>PI/3?{p,yaw:x.base+x.extra,base:x.base,at:was.now}:null;act=null;return rest?{rest:true,extra:x.extra}:null;}
  if(act.from===null)act.from=fin(x.shown)?x.shown:x.base+x.extra;/* 앞 장면에 보이던 쪽에서 돌기 시작한다(게임이 정한 방향은 시전한 장면에 벌써 27도쯤 돌아 있다) */stats.frames++;const spin=q=>act.run||!A.yaw?0:curve(A.yaw,q)*D;let more,view=0;
  const turned=q=>act.turn===undefined?0:wrap(act.goal-act.face0)*smooth(0,BOSS_TURN,q-act.turn);
  if(act.stay&&!act.run)more=wrap(act.from-x.base);/* 쓰러질 때·일어날 때는 보던 쪽 그대로 */else if(act.run||act.face===null&&!act.boss)more=wrap(x.extra)*Math.exp(-14*dt);/* 달리는 중이거나 겨눈 쪽이 없으면 게임이 정한 방향으로 */
  else{let face=act.face;if(act.boss&&t>.15){const e=act.boss;act.goal=Math.atan2(e.x-p.x,e.y-p.y);if(act.turn===undefined){act.turn=t;act.face0=face;}face=act.face0+turned(t);}
   const by=wrap(face-act.from);if(act.in===undefined){act.in=TURN(by,act.name);act.lag=LAG(by,act.name);t=T-act.lag;}more=wrap(act.from+by*smooth(0,act.in,T)-x.base)+spin(t);if(A===ACTS[act.name])view=open(act.name,t,face);more+=view;}
  act.aim=x.base+more-view-(act.run||act.face===null&&!act.boss||act.stay?0:spin(t));return {id:act.id,tau:t,extra:more,yawAt:act.run?null:A.yaw?spin:act.boss?turned:null,feet:A.feet,base:A.base,stand:!!A.stand,hurt:!!A.hurt,gap:A.gap,...ride(A,t,pick(A,t,act.id))};}catch(e){fail(e);act=null;return null;}}
// 지금 기술의 n 번째 베기(1부터)에서 칼끝이 지나는 길. 영웅 자리에서 게임 칸 [x, y, 높이] 다섯. 3D 몸이 그 기술을 그리고 있지 않으면 null(그리는 쪽은 예전 그림으로)
function path(n){try{if(!on||!act||!fin(act.aim)||!was||!(Math.abs(clock()-was.now)<.25))return null;const L=PATHS[act.name],q=L&&(act.run?L.run:L.still)[n-1];if(!q)return null;const s=Math.sin(act.aim)*CELL,c=Math.cos(act.aim)*CELL;return q.map(([a,h,b])=>[a*s-b*c,a*c+b*s,h*CELL]);}catch(e){fail(e);return null;}}
window.__STORYWORLD_HWANDO_ACTS_R1585__=Object.freeze({revision:REV,current,clock,path,opener,/* R4145 */react:(p,kind,yaw)=>{if(!on||!ACTS[kind])return false;blow={p,kind,yaw};if(kind!=='p'){jolt=JOLT;since=0;}return true;},drift:()=>{try{return on&&update()?drift():null;}catch(e){fail(e);return null;}},/* 달리다 뛴 것인가: 그러면 다리는 게임 빠르기로 그냥 달린다 */gliding:()=>!!(on&&slide&&slide.run),on:()=>on,get falls(){return on;},set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));act=slide=rest=null;return on;},pure:Object.freeze({sense,memory,pick,curve,ACTS,keys,ARMS,CHOPPED,GUARD}),inspect:()=>({revision:REV,on,...stats,act:act&&{id:act.id,name:act.name,at:act.at,face:act.face},lastError})});
})();
