// R1586 무한의 탑 완전 3D 의 환도 온몸 동작 — 본편에서 다듬은 몸(R1581 이음·발·칼, R1585 기술)을 탑에서도 그대로 쓴다.
//  · 사용자 12-23 01:01Z "얼굴보다는 주로 몸동작과 모션퀄이높아야함", 01:05Z "영웅들도맥스로개선", 12-24 10:04Z "영웅이랑 보스몹은 맥스".
//  · 고치기 전 실측(qa/r1586/fail-first-cpu.txt): 기본 공격 세 번이 모두 같은 내려치기이고 발이 바닥 25cm 아래까지 꺼졌다. 구르기는 선 몸이 56cm 떠서 돌고, 기술·물러나기·맞기·쓰러짐은 몸이 널빤지처럼 통째로 기울었다.
//  · 방식: 탑이 몸놀림 묶음(R1503)에 알려 주는 사건(연타·기술·회피·피격)과 상태(막기·이동·쓰러짐)만 읽어 지금 할 동작을 고르고, R1581 의 몸에 건네 뼈·칼·발을 다시 쓴다.
//    칼이 닿는 때는 탑이 때리는 때(연타 .16초, 돌진 .18초)에 맞춘다. 몸의 시계는 영웅 믹서의 시간이라 타격 멈춤에 함께 멈춘다.
//  · 탑의 판정·피해·이동·입력·카메라·이펙트 파일은 그대로다. 새 몸(R1583)의 환도에서만 켜지고, 다른 영웅·보스·예전 몸은 원래 함수로 간다.
//  · 끄기: localStorage storyworld.r1586.tower=off 또는 주소 ?tower86=0. 점검: window.__STORYWORLD_HWANDO_TOWER_R1586__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HWANDO_TOWER_R1586__)return;
const REV='R1586-hwando-tower-1',KEY='storyworld.r1586.tower',MO='__STORYWORLD_TOWER_MOTION_R1503__',HM='__STORYWORLD_TOWER_HERO_R1509__';
const PI=Math.PI,D=PI/180,fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a;},smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const stats={builds:0,frames:0,events:{},errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';{const m=/[?&]tower86=([01])\b/.exec(G(()=>location.search,'')||'');if(m)on=m[1]==='1';}
const body=()=>window.__STORYWORLD_HWANDO_MOTION_R1581__?.kit||null,acts=()=>window.__STORYWORLD_HWANDO_ACTS_R1585__?.pure||null;

// ── 동작표 ── 좌표와 값의 뜻은 hwando-acts-r1585.js 와 같다(몸 기준 +x 왼쪽, +y 위, +z 겨눈 쪽. 길이 m, 각 [왼쪽으로 돌기, 숙이기, 왼쪽 기울기]°)
// 겨눔: 탑은 오른쪽 어깨 뒤에서 본다. 본편처럼 앞으로 비스듬히 세워 들되(사용자 11-26), 몸에 가리지 않게 오른쪽으로 벌려 든다
const CARRY={at:[-.10,-.38,.25],dir:[-.45,.55,.70],pole:[-.5,-.6,-.6],spine:[0,1,0]};
// 기본 공격: 탑의 콤보 번호 1·2·3 마다의 칼질. 이어 치면 두 바퀴가 번갈아 나온다. 셋째는 피해가 1.6배라 온몸으로 내려친다
const ROUNDS=[['sweep','backsweep','chop'],['backsweep','down','rise']],CHAIN=1.6,CUT={lead:.097,stay:[.027,.027,.057],pace:36,joined:.10,len:.48};
// 칼질의 몸: 본편 표(CUTS83)에서 탑에 맞게 바꾼 것만. W 움츠림, S 닿는 순간
const CUTS=B=>{const O={rise:{early:.02,W:{dir:[1,-.6,-.7],pel:[.03,.175,-.05]},S:{pel:[0,.10,.15]}},chop:{W:{p:[-24,-3,-2],c:[-24,-12,-4]},S:{p:[4,12,0],c:[2,31,2],pel:[0,.155,.14]}},down:{W:{},S:{pel:[-.01,.155,.13]}},sweep:{early:.032,W:{},S:{pel:[.02,.115,.135]}},backsweep:{early:.02,W:{dir:[.7,.55,.3]},S:{pel:[-.02,.12,.17]}}},R={...B};for(const k in O)R[k]={...B[k],...O[k],W:{...B[k].W,...O[k].W},S:{...B[k].S,...O[k].S}};return R;};
// 때: 탑의 사건이 난 뒤 초. own = 이 동안 들어온 기본 공격은 몸짓을 끊지 않는다(판정은 탑이 그대로 한다), skip = 표의 앞부분을 건너뛴 초, skid = 탑이 몸을 옮기는 동안
//  rush = 쓰는 순간 바로 맞는 기술은 타격 멈춤이 칼을 치켜든 채 걸린다 → 이 때까지는 멈춤을 타지 않고 베어, 벤 자세에서 멈춘다
//  줄마다 끝은 탑의 겨눔(HOME)으로 돌아온다. 본편 표를 그대로 쓰는 것(q·dash)은 마지막 줄만 바꾼다
const moves=X=>{const {ACTS,keys,ARMS,CHOPPED,GUARD}=X,HOME={...GUARD,...CARRY},home=A=>({...A,phases:A.phases.map((q,i)=>i===A.phases.length-1&&q.keys?{...q,keys:[...q.keys.slice(0,-1),{...q.keys[q.keys.length-1],...HOME}]}:q)}),back=(t0,l)=>[{k:'L',t0,t1:t0+.11,x:.20,z:-.11,yaw:38,h:.03},{k:'R',t0:t0+.09,t1:t0+.09+l,x:-.12,z:.28,yaw:-3,h:.03}],low=(p,y=.034)=>({...p,pel:[0,y,.01]}),wall={...ACTS.d,phases:ACTS.d.phases.map(q=>({...q,keys:q.keys.map(k=>({...k,loose:1}))}))},spun=ACTS.w,r=ACTS.r,TURN=[.12,.23,.37,.515,.665,.83,.94];
 return {
 q:{...home({...ACTS.q,phases:ACTS.q.phases.map((p,i)=>i===0?{...p,at:.075}:p.cut==='chop'?low(p):p.cut==='backsweep'?{...p,at:.53}:p)}),own:.62,hold:.70,rush:.10},
 // 돌진(유영보): 왼 허리로 감아 낮게 나아가며 가로로 긋고, 미끄러져 선 뒤 칼집에 꽂는다
 dash:{...home(ACTS.e),skip:.018,own:.30,hold:.46,skid:.22},
 // 회전(월섬): 휘두르는 힘으로 왼쪽으로 한 바퀴. 돌고 나면 칼을 왼쪽에 낮게 두고 버텼다가 겨눔으로
 spin:{own:.46,hold:.52,len:1.05,rush:.133,yaw:[[.008,0],[.119,54],[.165,100],[.325,287],[.445,360]],phases:[{cut:'sweep',at:.133,hold:.312,pel:[0,.03,0]},
   {to:1.05,pace:13,keys:keys([.445,{pel:[.02,.135,.12],p:[18,7,3],c:[36,15,7],h:[6,8,2],...ARMS.sweep,hand:[.20,-.40,-.16]}],[.60,{pel:[.02,.16,.08],c:[38,19,8],at:[.33,-.35,.26],dir:[.98,-.02,.18]}],[1.05,HOME])}],
  feet:[...spun.feet.slice(0,4).map(f=>({...f,t0:Math.max(0,f.t0-.012),t1:f.t1-.012})),...back(.70,.12)]},
 // 물결(종섬): 크게 내디디며 가로로 가르고, 벤 자세로 버틴다
 wave:{own:.36,hold:.44,len:1.12,rush:.15,phases:[{cut:'sweep',at:.150,rate:1.4,pace:48,stay:.04,hold:.22,pel:[0,.055,.05]},{to:1.12,pace:12,keys:keys([.41,{pel:[.02,.16,.185],p:[18,7,3],c:[36,15,7],h:[6,8,2],...ARMS.sweep,hand:[.20,-.40,-.16]}],[.60,{pel:[.02,.135,.12],c:[34,13,6],at:[.33,-.35,.26],dir:[.98,-.02,.18]}],[1.12,HOME])}],
  feet:[{k:'R',t0:.01,t1:.140,x:-.13,z:.62,yaw:-2,h:.09},{k:'L',t0:.05,t1:.155,x:.18,z:-.26,yaw:46,h:.03},{k:'L',t0:.62,t1:.74,x:.20,z:-.11,yaw:38,h:.03},{k:'R',t0:.72,t1:.88,x:-.12,z:.28,yaw:-3,h:.04}]},
 // 환수검: 앞을 베고 60도씩 돌며 일곱 번, 마지막은 다시 앞을 보고 두 손으로 내려친다
 ego:{own:.99,hold:1.06,len:1.62,rush:.12,yaw:[[0,0],...TURN.slice(1).flatMap((t,i)=>[[t-.085,60*i+4*(i>0)],[t,60*(i+1)]])],
  phases:[...[1,2,3,4,1,2,7].map(k=>r.phases[k]).map((q,i)=>({...low(q,q.cut==='chop'?.034:.03),...(i===1?{pace:42}:{}),at:TURN[i]})),{to:1.62,pace:12,keys:keys([1.12,{...CHOPPED,pel:[0,.165,.15]}],[1.62,HOME])}],
  feet:[...r.feet.slice(0,7).map((f,i)=>({...f,t0:TURN[i]-.10,t1:TURN[i]-.005,z:i===6?.46:f.z,h:.07})),{k:'L',t0:.86,t1:.955,x:.17,z:-.17,yaw:34,h:.03},...back(1.22,.13)]},
 // 막기(loose 1: 옆으로 걸을 때 칼을 보이는 쪽으로 돌리지 않는다. 돌리면 왼손이 칼등에서 떨어진다)·완벽 방어(받은 칼을 앞으로 쳐 낸다)
 guard:{...wall,own:0,hold:0,low:.07},guarded:{...wall,feet:[],own:0,hold:0,low:.07},
 parry:{own:.12,hold:.12,len:.30,phases:[{to:.30,pace:44,keys:keys([0,{pel:[0,.10,.03],p:[8,8,0],c:[16,10,2],h:[2,6,0],at:[-.05,.10,.42],dir:[.86,.44,.26],spine:[.40,.10,-.91],pole:[-.8,-.5,0],grab:0,pair:1,palm:.46,loose:.6}],[.10,{pel:[0,.09,.05],dir:[.82,.50,.28]}],[.30,{pel:[0,.12,-.04],p:[4,4,0],c:[2,8,0],h:[0,6,0],at:[-.14,.02,.27],dir:[.95,.10,.28],spine:[.28,0,-.96],loose:.4}])}],feet:[]},
 // 구르기: 몸을 말아 넘어간다. 도는 것은 몸 묶음이 하고(roll), 여기서는 말린 자세만. 칼은 도는 축(오른쪽)으로 눕혀 바닥에 닿지 않게 든다
 dodge:{own:.31,hold:.33,len:.66,skid:.28,phases:[{to:.66,pace:56,keys:keys([0,{pel:[0,.34,.02],p:[-34,30,0],c:[-44,78,0],h:[-36,86,0],at:[-.24,-.31,.26],dir:[-.98,.10,-.02],spine:[.05,.98,0],pole:[-.5,-.4,-.7],hand:[-.05,-.24,-.02],poleL:[.8,-.4,-.3],grab:0,loose:1}],[.075,{pel:[0,.447,-.035],p:[-48,45,0],c:[-60,104,0],h:[-54,125,0]}],[.205,{}],[.285,{pel:[0,.225,.02],p:[4,10,0],c:[2,34,0],h:[0,6,0],at:[-.24,-.32,.24],dir:[-.80,.24,.54],spine:[.1,.95,-.3],hand:[.16,-.36,.22]}],[.66,HOME])}],
  feet:[{k:'R',t0:0,t1:.05,min:.05,v:13,x:-.096,z:-.069,yaw:-54,h:.03,heel:43},{k:'L',t0:0,t1:.05,min:.05,v:13,x:.084,z:.086,yaw:-38,h:.03,heel:43},{k:'R',t0:.195,t1:.264,x:-.13,z:.24,yaw:-3,h:.03},{k:'L',t0:.20,t1:.268,x:.18,z:-.12,yaw:34,h:.03}]},
 // 물러나기: 보스를 겨눈 채 두 발로 뒤로 뛰고, 뒷발부터 디뎌 무릎으로 받는다. 칼끝은 26도쯤 오른쪽으로 벌린다: 곧게 겨누면 뒤에서 보는 카메라에는 칼이 점으로 보인다(R1589)
 backstep:{own:.24,hold:.34,len:.70,skid:.28,phases:[{to:.70,pace:30,keys:keys([0,{pel:[0,.12,.02],p:[6,9,0],c:[8,22,2],h:[0,-6,0],at:[-.10,-.32,.36],dir:[-.40,.40,.82],hand:[.26,-.28,-.02],poleL:[.8,-.3,-.5],grab:0}],[.10,{pel:[0,.05,.05]}],[.24,{pel:[0,.17,.04],p:[8,12,0],c:[8,27,2],h:[0,-9,0]}],[.36,{pel:[0,.155,.02]}],[.70,HOME])}],
  feet:[{k:'L',t0:0,t1:.205,x:.19,z:-.17,yaw:40,h:.11},{k:'R',t0:0,t1:.255,x:-.13,z:.27,yaw:-3,h:.13},{k:'R',t0:.50,t1:.60,x:-.12,z:.28,yaw:-3,h:.02}]},
 // 쓰러짐: 젖혀졌다가 칼을 땅에 꽂고 두 무릎이 앞으로 꺾이며, 칼자루에 매달린 채 상체가 무너진다. 탑은 1.6초 뒤 판을 끝낸다
 dead:{own:9,hold:9,len:1e9,phases:[{to:1e9,pace:15,keys:keys([0,{pel:[0,.08,-.09],p:[-4,-7,0],c:[-14,-15,5],h:[0,-12,2],at:[-.10,-.30,.24],dir:[-.15,.35,.92],pole:[-.6,-.6,-.4],hand:[.22,-.30,.10],poleL:[.7,-.4,-.6],grab:0,loose:.3}],
   [.12,{pel:[0,.12,-.08]}],[.30,{pel:[.01,.27,.08],p:[0,12,0],c:[4,26,3],h:[0,12,0],at:[-.06,-.14,.40],dir:[-.08,-.80,.60],spine:[0,.6,.8],plant:.5,loose:1},1],[.44,{pel:[.01,.36,.17],p:[2,14,0],c:[6,32,3],h:[2,18,2],dir:[.06,-.90,.43],plant:1}],
   [.60,{pel:[.01,.40,.23],p:[1,32,1],c:[4,58,3],h:[4,64,4]},1],[.92,{pel:[.02,.42,.27],p:[0,56,2],c:[4,108,6],h:[10,130,8],hand:[.16,-.34,.24]}],[1.25,{pel:[.02,.425,.275],c:[5,110,7],h:[10,134,9]}],[1e9,{}])}],
  feet:[{k:'L',t0:.08,t1:.32,x:.13,z:-.36,yaw:6,h:.05,heel:62},{k:'R',t0:.34,t1:.56,x:-.13,z:-.30,yaw:-6,h:.04,heel:62}]}
 };};
const PLANT=[-.42,.84,.68];// 쓰러질 때 꽂은 칼의 손잡이 자리(발밑에서 본 m). 오른쪽 앞으로 벌려, 뒤에서 보는 탑 카메라에서 칼날이 엎드린 몸에 가리지 않게(R1589)
let table=null;const moveOf=n=>{if(!table){const X=acts();if(!X)return null;table=moves(X);for(const q of table.dead.phases)for(const k of q.keys)k.fix=PLANT;}return table[n]||null;};

// ── 지금 할 동작 ── 순수 계산: 사건과 상태를 받아 기본 공격 하나와 온몸 동작 하나를 고른다
const EVENTS={q:'q',dash:'dash',spin:'spin',wave:'wave',ego:'ego',dodge:'dodge',backstep:'backstep',parry:'parry'};
const memory=()=>({n:0,cut:null,act:null,round:0,guard:null,dead:null,kept:null});
// 사건: now = 몸의 시계. 연타는 바퀴를 정하고, 기술·회피는 새 동작이 된다
function signal(M,name,now){const c=/^combo([123])$/.exec(name);if(c){const i=+c[1]-1,was=M.cut,near=was&&now-was.at<CHAIN;if(!near)M.round=0;else if(i===0)M.round=1-M.round;M.cut={id:'c'+(++M.n),i,round:M.round,at:now,move:ROUNDS[M.round][i],chained:!!near&&now-was.at<.75};return M.cut;}
 const a=EVENTS[name];if(!a||a==='parry'&&!M.guard)return null;return M.act={id:a+(++M.n),name:a,at:now,run:false};}
// 이어 치면 나올 다음 칼질
const after=c=>ROUNDS[c.i===2?1-c.round:c.round][(c.i+1)%3];
// 상태: s = {guard, dead, walking(발로 걷는 중)} → {act, cut}(둘 다 null 이면 겨눔·달리기)
function choose(M,s,now){let a=M.act;
 if(s.dead){if(!M.dead)M.dead={id:'dead'+(++M.n),name:'dead',at:now};M.act=null;return {act:M.dead,cut:null};}M.dead=null;
 if(s.guard){if(!M.guard)M.guard={id:'guard'+(++M.n),name:'guard',at:now};}else M.guard=null;
 if(a){const m=moveOf(a.name),t=now-a.at;if(!m||t<0||t>=m.len)a=M.act=null;else{if(s.walking)a.run=true;/* 걷거나 치면 버티는 시간(hold) 뒤로는 넘겨준다 */if(t>=m.hold&&(s.walking||s.guard&&a.name!=='parry'))a=M.act=null;}}
 let c=M.cut;if(c){const t=now-c.at;if(t<0||t>=CUT.len)c=null;}
 if(a&&c){const own=a.at+moveOf(a.name).own;if(c.at<a.at-1e-9||c.at<own-1e-9&&!(now>=own-1e-9&&now-c.at<CUT.joined))c=null;else a=M.act=null;}
 if(a&&a.name==='parry'&&M.guard)M.guard.again=true;
 if(!a&&!c&&M.guard)a=M.guard.again?{...M.guard,id:M.guard.id+'b',name:'guarded'}:M.guard;
 return {act:a,cut:a?null:c};}

// ── 보이는 방향 ── 탑은 치거나 구를 때 몸 방향을 한 장면에 바꾼다. 보이는 몸은 빠르게 돌아서며 따라간다(때리기 전에 다 돈다)
//  jump = 이보다 빠른 돌아섬(rad/s)만 나눠 돈다(방향을 지키던 몫 from 이 바뀔 때는 늘 나눠 돈다), top·slow = 칠 때와 풀어 줄 때의 가장 빠른 돌기
const FACE={jump:15.5,pull:30,top:30,slow:15,low:6,hold:.52};
function facing(F,real,dt,top=FACE.top,from=null){if(F.real===null||!(dt>=0)){F.real=real;F.d=0;F.from=from;return 0;}const d=wrap(real-F.real),other=F.from!==from;F.real=real;F.from=from;if(other||Math.abs(d)>FACE.jump*dt+.02)F.d=wrap(F.d-d);const a=Math.abs(F.d);if(!a)return 0;const t=-Math.sign(F.d)*Math.min(a,clamp(a*FACE.pull,FACE.low,top)*dt);F.d+=t;return t;}

// ── 구르기 ── 말린 몸이 앞으로 한 바퀴. 닿는 자리(발 → 손 → 어깨 → 등 → 골반 → 발)가 늘 바닥에 있게 높이를 정한다. c = 도는 가운데(모델 m)
const ROLL={t0:.012,t1:.275,c:[0,.40,.10],p:.18,q:.16};
const rolling=t=>t<=ROLL.t0||t>=ROLL.t1?0:2*PI*body().math.flow((t-ROLL.t0)/(ROLL.t1-ROLL.t0),ROLL.p,ROLL.q);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const limb=(q,b,l)=>{const {qv,qm,qi}=body().math;return mul(qv(qm(q,qi(b.q)),b.d),l);};
// 몸의 겉을 10cm 칸으로 나눠 두고(뼈마다 따로), 칸마다 한 점씩 재어 낮은 칸을 찾은 뒤 그 칸만 샅샅이 잰다. 옷은 PRESS(m) 만큼 눌리고 신발·손·머리는 눌리지 않는다
const PRESS=.025,HARD=/^(Sole|Weapon|Head)/,CELL=.1;
function shell(A){let mesh=null;A.a.inner.traverse(o=>{if(o.isSkinnedMesh&&(!mesh||o.geometry.attributes.position.count>mesh.geometry.attributes.position.count))mesh=o;});const {position:P,skinIndex:I,skinWeight:W}=mesh.geometry.attributes,u=mesh.skeleton.boneInverses[0].getMaxScaleOnAxis()/CELL,cells=new Map();
 for(let i=0;i<P.count;i++){let b=0;for(let k=1;k<4;k++)if(W.getComponent(i,k)>W.getComponent(i,b))b=k;const n=I.getComponent(i,b),key=((n*64+Math.floor(P.getX(i)*u))*64+Math.floor(P.getY(i)*u))*64+Math.floor(P.getZ(i)*u);let c=cells.get(key);if(!c)cells.set(key,c={all:[],soft:HARD.test(mesh.skeleton.bones[n].name)?0:PRESS,y:0});c.all.push(i);}
 return {mesh,cells:[...cells.values()],v:A.a.obj.position.clone()};}
// 도는 각 a 에서 묶음을 옮길 양(모델 m): 가운데를 축으로 돌리고, 그 순간 실제로 가장 낮은 꼭짓점을 바닥에 놓는다
function tumble(A,a){const o=A.a.obj,yaw=o.rotation.y,sn=Math.sin(yaw),cs=Math.cos(yaw),c=Math.cos(a),s=Math.sin(a),[,cy,cz]=ROLL.c,{mesh,v,cells}=A.shell;o.updateMatrixWorld(true);mesh.skeleton.update();
 const high=i=>{mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).sub(o.position);return (v.y/A.k-cy)*c-((v.x*sn+v.z*cs)/A.k-cz)*s;};for(const q of cells)q.y=high(q.all[q.all.length>>1])+q.soft;
 const near=[...cells].sort((p,q)=>p.y-q.y).slice(0,12);let low=near[0].y;for(const q of near)if(q.y<near[0].y+CELL)for(const i of q.all)low=Math.min(low,high(i)+q.soft);
 const h=-mix(-cy,low,Math.min(smooth(0,.5,a),smooth(0,.1,2*PI-a)));return {y:h-(cy*c-cz*s),z:cz-(cy*s+cz*c)};}

// ── 칼끝 길 ── 칼질마다 닿는 순간 앞뒤의 칼끝 자리(몸 기준). 초승달 그림의 기울기를 여기서 셈한다
const SPAN=[-5,1],TICK=.01;
function tipOf(M,R){const {qv,TIPWAY}=body().math,g=M.rig,c=add(R.pel,qv(R.qp,g.chest));return add(add(add(add(c,qv(R.qc,g.shR)),limb(R.ar,g.bind.ar,g.ur)),R.grip),mul(qv(R.w,TIPWAY),.998));}
// 이어 베는 두 바퀴를 같은 몸으로 미리 한 번 돌려 칼끝 길을 적어 둔다(처음 나올 때 한 번)
function trace(rig){const X={M:{rig,core:window.__STORYWORLD_HWANDO_MOTION_R1581__.pure.makeBody(rig)},mem:memory()},P={},gap=48;
 for(let i=0;i<9*gap;i++){const t=i*TICK;if(i%gap===0)signal(X.mem,'combo'+(i/gap%3+1),t);const c=X.mem.cut,R=pose(X,{now:t,root:[0,0],yaw:0,turned:0,aim:null,s:{}}),u=Math.round((t-c.at-(.25-CUT.lead))/TICK);if(i>=3*gap&&u>=SPAN[0]&&u<=SPAN[1])(P[c.move]=P[c.move]||[]).push(tipOf(X.M,R));}return P;}

// ── 배우 ──
const actors=new WeakMap();let boss=null,last=null,view=null;
// 새 몸(Grip_R)의 환도이고 칼이 붙어 있을 때만. 칼은 늦게 붙으므로 그때까지는 예전 동작이 나온다
function actor(a){let A=actors.get(a);if(A!==undefined&&(!A||A.M.mount.parent))return A;const K=body(),T=a.r1503&&a.r1503.T,model=a.inner;if(!T||!model||!K||!K.ready()||!acts())return null;if(a.r1503.role!=='hero'||!model.getObjectByName('Grip_R')){actors.set(a,null);return null;}
 const mount=model.getObjectByName('r1509-hwando-weapon');if(!mount||!mount.parent)return null;const M=K.build(T,a.obj,{model,mount,carry:{...CARRY,dir:K.math.unit(CARRY.dir)},cuts:CUTS,lift:.085});if(!M||!M.rig.mouth){actors.set(a,null);return null;}
 M.baseY=model.position.y;M.extra=0;A={a,M,k:model.scale.y*(a.obj.scale.y||1),mem:memory(),face:{real:null,d:0},t:NaN,x:0,z:0,spin:0,hurt:0,lead:0,now:NaN,slid:false,way:null,v:[0,0],pose:null,roll:0,live:false,rest:M.nodes.map(o=>[o,o.quaternion.clone(),o.position.clone()]),paths:trace(M.rig)};A.shell=shell(A);actors.set(a,A);stats.builds++;return A;}
// 칼날이 보는 축과 나란해 점으로 보이거나 아래팔과 한 줄이 되지 않게(본편과 같은 규칙, R1320). 보는 축 = 탑 카메라가 보는 쪽을 몸 기준으로
const BACK=[.05,-.13,.99];
function eyeAxis(yaw){if(!view)return BACK;const e=view.matrixWorld.elements,x=-e[8],y=-e[9],z=-e[10],s=Math.sin(yaw),c=Math.cos(yaw),l=Math.hypot(x,y,z)||1;return [(x*c-z*s)/l,y/l,(x*s+z*c)/l];}
function clearOf(ax){const f=window.__STORYWORLD_HERO_STANCE_R1320__?.pure?.follow;return f?(d,fore)=>f(d,ax,35*D,null,0,{ax:fore,ref:CARRY.dir,min:33*D}):null;}
// 한 장면: 동작을 골라 몸에 건넨다. x = {now, root(m), yaw, turned, skid, kick, aim, s(상태)}
function pose(A,x){const K=body(),X=acts(),{act,cut}=choose(A.mem,x.s,x.now);let a=null,c=null,next=null;
 if(act){const m=moveOf(act.name),t=x.now-act.at+(m.skip||0);a={id:act.id,tau:t,yawAt:m.yaw&&!act.run?q=>X.curve(m.yaw,q)*D:null,feet:m.feet,low:m.low||0,...X.pick(m,t,act.id)};if(a.cut)a.cut=K.beat(a.cut);}
 if(cut)c={...K.beat({id:cut.id,move:cut.move,tau:x.now-cut.at+CUT.lead,stay:CUT.stay[cut.i]}),pace:cut.chained?undefined:CUT.pace};
 const L=A.mem.cut;if(L&&!act&&x.now-L.at<CHAIN){const move=after(L);if(!A.next||A.next.move!==move)A.next={on:true,move,ready:K.poise(move)};next=A.next;}
 A.act=act;A.cut=cut;const ax=A.live===undefined?BACK:eyeAxis(x.yaw),R=A.M.core.step({now:x.now,push:null,skid:x.skid||null,kick:x.kick||null,later:null,root:x.root,yaw:x.yaw,turned:x.turned,act:a,rest:!!A.acted&&!a,cut:c,next,aim:x.aim,calm:false,view:ax,clear:clearOf(ax)});A.acted=!!a;return R;}
// 맞았을 때(R1589): 탑은 등 뒤에서 보므로 뒤로만 젖혀지면 거의 안 보인다 → 맞은 어깨가 돌아가며 그쪽으로 기울고, 고개가 꺾이고, 칼 든 팔이 휘둘린다
const REEL={reel:1.17,back:.7,turn:1.25,roll:.72,bias:-.2,arm:3};// bias: 카메라가 오른쪽 어깨 뒤에 있어, 오른쪽으로 기울 때는 덜 기울어 보인다
// 갑자기 튀어 나가고 멈출 때 몸이 받는 관성(m/초): 발은 자리를 지키고 몸통이 뒤처졌다 앞으로 쏠린다
const JOLT={go:-2.6,stop:4.6,most:4.3};
const clockOf=A=>(+A.a.mixer.time||0)+A.lead;
function draw(A,s,now){const o=A.a.obj,K=A.k,M=A.M,wall=now-A.now;A.now=now;
 if(A.mem.act&&!s.dead){const m=moveOf(A.mem.act.name),u=clockOf(A)-A.mem.act.at,slow=wall-(clockOf(A)-A.t);if(m&&m.rush>u&&wall>0&&wall<.1&&slow>1e-4)A.lead+=Math.min(slow,m.rush-u);}
 const t=clockOf(A),first=!fin(A.t),raw=first?0:t-A.t,cold=first||raw<0||raw>.3,dt=cold?0:raw,x=o.position.x/K,z=o.position.z/K,real=o.rotation.y,d=[x-A.x,z-A.z],far=cold||Math.hypot(...d)>3;
 let act=s.dead?null:A.mem.act;const m=act?moveOf(act.name):null,u=act?t-act.at:9,slid=!!m&&!!m.skid&&(u-dt<m.skid-1e-9||A.slid&&!s.moving&&Math.hypot(...d)>1e-3);/* 끝에 남은 자투리 이동까지 */let kick=null;
 if(!far&&dt>0){const w=slid?mul([d[0],0,d[1]],1/dt):null,l=w?Math.hypot(w[0],w[2]):0;if(l>1){if(!A.slid)kick=[w[0]/l*JOLT.go,w[2]/l*JOLT.go];A.way=[w[0]/l,w[2]/l];}if(!slid&&A.slid&&A.way&&!s.moving)kick=A.way.map(v=>v*JOLT.stop);A.slid=slid;
  // 달리다 휙 돌아설 때: 골반이 받는 관성을 한도(most) 안으로
  const v=slid?A.v:[d[0]/dt,d[1]/dt],e=[v[0]-A.v[0],v[1]-A.v[1]],q=Math.hypot(...e);A.v=v;if(!kick&&q>JOLT.most)kick=e.map(x=>x*.94*(1-JOLT.most/q));}else if(!(dt>0)||far)A.v=[0,0];
 // 보일 방향: 구르는 동안에는 구르기 시작한 쪽을, 걸으며 칠 때는 친 쪽을 지킨다(탑은 .22초 뒤면 걷는 쪽으로 돌린다 → 몸이 앞뒤로 팽이처럼 돌았다)
 const rolls=act&&act.name==='dodge'&&u<m.own?act:null,L=A.mem.cut,hits=!act&&!s.dead&&L&&s.moving&&t-L.at<FACE.hold?L:null,keep=rolls||hits;if(keep&&keep.yaw===undefined)keep.yaw=real;
 const base=keep?keep.yaw:real,quick=act&&u<.2||L&&t-L.at<.2;let turned=facing(A.face,base,cold?-1:dt,quick?FACE.top:FACE.slow,keep);
 let spin=m&&m.yaw&&!act.run?acts().curve(m.yaw,u+(m.skip||0))*D:wrap(A.spin)*Math.exp(-14*dt);if(Math.abs(spin)<1e-4)spin=0;turned+=wrap(spin-A.spin);A.spin=spin;
 const yaw=base+A.face.d+spin,b=boss&&boss.obj,bx=b?b.position.x/K-x:0,bz=b?b.position.z/K-z:0,gap=Math.hypot(bx,bz),to=b&&gap>.05?Math.atan2(bx,bz):null;
 if(A.hurt&&!s.dead){const sn=Math.sin(yaw),cs=Math.cos(yaw);M.core.struck(to===null?[0,0,1]:[(bx*cs-bz*sn)/gap,0,(bx*sn+bz*cs)/gap],A.hurt,REEL);}A.hurt=0;
 const S={dead:!!s.dead,guard:!!s.guard,walking:!!s.moving&&!slid&&!far&&dt>0&&Math.hypot(...d)/dt>.6},fight=act||L&&t-L.at<CUT.len;
 A.pose=pose(A,{now:t,root:[x,z],yaw,turned:cold?0:turned,skid:slid&&!far?d:null,kick,aim:fight?base+spin:to!==null&&Math.abs(wrap(to-yaw))<110*D?to:null,s:S});A.t=t;A.x=x;A.z=z;
 A.roll=A.act&&A.act.name==='dodge'?rolling(t-A.act.at):0;o.rotation.order='YXZ';o.rotation.set(0,yaw,0);const kit=body();kit.tassel(M);kit.write(M,A.pose);o.updateMatrixWorld(true);stats.frames++;}
// 구르기는 몸 묶음을 돌린다
function turnOver(A){const o=A.a.obj,L=tumble(A,A.roll),y=o.rotation.y;o.rotation.set(A.roll,y,0);o.position.set(o.position.x+Math.sin(y)*L.z*A.k,o.position.y+L.y*A.k,o.position.z+Math.cos(y)*L.z*A.k);}
function rest(A){for(const [o,q,p] of A.rest){o.quaternion.copy(q);o.position.copy(p);}A.M.core.forget();A.t=NaN;A.mem=memory();A.live=false;}

// ── 감싸기 ── 탑이 부르는 몸놀림 묶음의 맨 바깥에 선다: 내 자세를 먼저 쓰고, 안쪽(옷자락 추·바닥빛·발밑 그늘 R1580, 오라 R1510, 얼굴 R1550)이 그 자세를 읽게 한 뒤, 옷자락만 다시 쓴다
//  예전 겹침 자세(R1503)는 그 한 번 동안 a.r1503 을 비워 쉬게 한다
function place(B,a,s,now){const A=on?actor(a):actors.get(a)||null;if(!A)return B.place(a,s,now);if(!on){if(A.live)rest(A);return B.place(a,s,now);}
 const o=a.obj,old=[o.position.clone(),o.rotation.clone()];let r;try{watch(o.parent);draw(A,s||{},+now);const keep=a.r1503;a.r1503=null;try{r=B.place(a,s,now);}finally{a.r1503=keep;}body().write(A.M,A.pose);if(A.roll)turnOver(A);o.updateMatrixWorld(true);A.live=true;A.hp=life();last=A;}
 catch(e){fail(e);if(stats.errors>20)on=false;/* 계속 어긋나면 예전 동작으로 */o.position.copy(old[0]);o.rotation.copy(old[1]);r=B.place(a,s,now);}return r;}
// 맞은 세기: 탑은 피해량을 알려 주지 않으므로 줄어든 체력에서 읽는다. 잣대는 본편과 같다(R1581: 체력의 15% 넘게 맞으면 한 발 물러 디딘다)
const life=()=>{const h=G(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().hero.hp);return fin(h)?h:null;},blow=(was,now)=>clamp(.55+4*(fin(was)&&fin(now)?Math.max(0,was-now):0),.55,1.35);
// 탑 카메라: 그리는 순간에 넘어오는 것을 기억한다(탑이 밖으로 내보내지 않는다)
function watch(s){if(!s||s.userData.r1586View)return;const b=s.onBeforeRender;s.onBeforeRender=function(r,q,c,...m){if(c&&c.isPerspectiveCamera)view=c;return b?b.call(this,r,q,c,...m):undefined;};s.userData.r1586View=true;}
function wrapMotion(){const B=window[MO];if(!B||B.__r1586||!B.__r1580&&++waited<120)return;
 window[MO]=Object.freeze({...B,__r1586:true,
  prep(T,a,role,opt){const r=B.prep(T,a,role,opt);if(role==='boss'&&a)boss=a;return r;},
  ev(a,name,o){try{const A=actors.get(a);if(A&&on){stats.events[name]=(stats.events[name]||0)+1;if(name==='hurt')A.hurt=blow(A.hp,life());else signal(A.mem,name,clockOf(A));}}catch(e){fail(e);}return B.ev(a,name,o);},
  place(a,s,now){if(a&&a.r1503&&a.r1503.role==='boss')boss=a;return place(B,a,s,now);}});}
// 초승달 이펙트의 기울기와 뒤집기: 지금 칼질의 칼끝 길을 탑 카메라로 본 대로
function crescent(a){const A=on&&actors.get(a),c=A&&A.mem.cut,f=window.__STORYWORLD_HERO_TOWER_R1600__?.pure?.crescent,o=a.obj;return c&&view&&f&&A.paths[c.move]?f(A.paths[c.move],o.rotation.y,{x:o.position.x,y:o.position.y,z:o.position.z,k:A.k},view):null;}
function wrapHero(){const B=window[HM];if(!B||B.__r1586)return;window[HM]=Object.freeze({...B,__r1586:true,cut(a){let c=null;try{c=crescent(a);}catch(e){fail(e);}return c||(typeof B.cut==='function'?B.cut(a):null);}});}
let waited=0;(function loop(){try{wrapHero();wrapMotion();}catch(e){fail(e);}requestAnimationFrame(loop);})();
window.__STORYWORLD_HWANDO_TOWER_R1586__=Object.freeze({revision:REV,on:()=>on,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;},
 pure:Object.freeze({ROUNDS,CARRY,CUT,ROLL,memory,signal,choose,after,facing,moveOf,blow}),
 inspect:()=>({revision:REV,on,...stats,events:{...stats.events},lastError,actor:last?{act:last.act?last.act.name:null,cut:last.cut?last.cut.move:null,round:last.mem.cut?last.mem.cut.round:null,roll:+last.roll.toFixed(3),off:+last.face.d.toFixed(3),spin:+last.spin.toFixed(3),...last.M.core.state()}:null})});
})();
