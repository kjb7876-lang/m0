// R1347 3D 검사 영웅(슬레이어·환도·EGO) 검술 연속 동작 — 기본 공격마다 다른 칼질이 번갈아 나온다.
//  · 사용자 11-26: "슬레이어랑 환도 그리고 ego각성영웅 공격모션 특히 검술 여러모션으로 / 이영상 모션 분석해서 이검술토대로 적용".
//  · 영상(조선 검법 시연, 실연 약 27초)을 0.2초 간격 낱장으로 나눠 칼끝·손·몸통 자리를 읽고 다섯 동작으로 묶었다.
//    ① 내려베기(3.0~4.2초): 칼을 오른 어깨 뒤로 들어 몸을 오른쪽으로 틀었다가, 왼쪽 앞 아래로 비스듬히 벤다.
//    ② 올려베기(4.2~5.4초): 왼쪽 아래에 칼끝을 둔 낮은 자세에서 오른쪽 위로 쳐 올린다.
//    ③ 찌르기(0~1.2초·14.4~15초): 손을 허리로 당겨 칼날을 수평으로 겨눈 뒤, 몸을 앞으로 실어 팔을 곧게 뻗는다.
//    ④ 횡베기(2.4~3.0초): 칼을 오른쪽 뒤로 젖혔다가 허리 높이에서 왼쪽으로 수평으로 휩쓴다.
//    ⑤ 감아베기(7.0~8.2초): 칼을 머리 위로 감아 돌려(왼 어깨 → 머리 뒤 → 오른 어깨) 오른쪽 앞 아래로 내려벤다.
//  · 사용자 11-26 14:31Z 두 번째 영상(무예도보통지 예도 총도 시연 58초)도 녹여 달라 → 첫 영상에 없는 결 셋을 더했다.
//    ⑥ 정수리 내려치기(2.0·17.1·32.1초): 칼을 머리 위 뒤로 곧게 세웠다가 몸을 틀지 않고 앞 가운데로 내려친다.
//    ⑦ 역횡베기(36.2·52.9초): 칼을 왼쪽 뒤로 젖혔다 손등 쪽으로 오른쪽까지 수평으로 벤다(횡베기의 반대).
//    ⑧ 낮게 찌르기(4.6~5.0·11.7·14.2·37.5초): 칼을 머리 옆 높이로 끌어올렸다가 몸을 깊이 숙이며 낮고 길게 찌른다.
//    이어 치기 순서는 두 영상의 결을 번갈아: 내려베기 → 올려베기 → 찌르기 → 횡베기 → 정수리 내려치기 → 역횡베기 → 낮게 찌르기 → 감아베기.
//  · 3D 영웅의 기본 공격 클립(R1302: 환도 Attack_DiagonalSlash, 슬레이어 Attack_DownCleave, EGO Attack_AwakenedBurst)은 하나뿐이라
//    렌더 직전(scene.onBeforeRender)에 공격 진행도(R1302 와 같은 .5초 규칙)를 읽어, 이번 공격의 동작 표대로
//    몸통 틀기·숙임 → 오른팔 두 뼈 IK(주먹을 손잡이 자리로) → 무기 묶음 방향(+Y = 칼날) → (슬레이어) 왼손 두 손 쥐기 를 얹는다.
//    렌더가 끝나면(onAfterRender) 뼈·무기 값을 되돌린다 — 판정·정령·2D 소환·다른 검사가 보는 값은 그대로다.
//  · 순서: 환도·EGO 는 R1320 자세 보정(칼날 시야 clearView, R1348 팔꿈치 비틀기)보다 먼저, 슬레이어는 R1309 두 손 쥐기 뒤에 돈다.
//  · 연속: 이어 치면(1.6초 안) 위 여덟 동작을 차례로, 끝나면 다시 처음. 쉬거나 영웅이 바뀌면 처음부터.
//  · 손대지 않음: hwando-3d-r1302.js(해시 고정)·R1309·R1313·R1320 파일과 표, 2D 영웅 그림(슬레이어 2D 기본 공격 그림 유지), 판정·피해·사거리.
//  · R1347b(사용자 11-27 "환도영웅검이 공중에뜨는 느낌없게", #1039 R1348 과 함께): 칼날이 카메라 축 가까이 오면 R1320 이 손목(32°)을 꺾은 뒤
//    clearView(34°)가 칼을 다시 돌려 칼날~아래팔 각이 23~27°로 줄었다(팔 끝 막대처럼 칼이 떠 보임). → 환도·EGO 는 칼을 놓은 뒤
//    두 조건(카메라 축과 37°, 아래팔과 35°, 뒤 보정보다 조금 넉넉히)을 함께 만족하는 가장 가까운 방향으로 손잡이 둘레로 돌려 둔다.
//  · 끄기: localStorage storyworld.r1347.combo=off (원래 클립 하나로 돌아감).
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SWORD_COMBO_R1347__)return;
const REV='R1406-sword-combo-4',KEY='storyworld.r1347.combo',NAME=/^r1305-([a-z]+)-3d-shared$/,DEG=Math.PI/180,ATK_SEC=.5,GAP=1.6,REACH=.56;
// 좌표: 영웅 모델(+Z 앞, +Y 위, 오른손 −X, 키 약 1.75). at = 오른 어깨 뼈에서 잰 주먹(손잡이) 자리, dir = 칼날 방향(손잡이 → 칼끝),
// twist = 가슴을 위 축으로 튼 각(+ 는 왼쪽으로, 칼을 오른쪽 뒤로 젖힐 때 −), lean = 앞으로 숙인 각, pole = 팔꿈치가 향할 쪽.
const POLE=[-.6,-.5,-.4];
const REST={
 hwando:{at:[.06,-.35,.29],dir:[.22,.78,.60]},// R1320 대기 자세와 같게(섞일 때 튀지 않게)
 ego:{at:[.06,-.35,.29],dir:[.22,.78,.60]},
 slayer:{at:[.12,-.38,.30],dir:[.15,.75,.65]}// 두 손 중단 겨눔
};
const K=(t,at,dir,twist=0,lean=0,pole=POLE)=>({t,at,dir,twist,lean,pole});
const MOVES=[
 {id:'down',name:'내려베기',video:'3.0~4.2초',windup:.20,strike:.50,keys:[
  K(.20,[-.02,.30,-.02],[-.30,.83,-.42],-25,-8,[-.8,.1,-.3]),
  K(.34,[.08,.25,.25],[.05,.90,.43],-5,2,[-.8,-.1,-.2]),
  K(.42,[.16,.08,.40],[.25,.35,.90],5,7),
  K(.50,[.22,-.10,.45],[.40,-.45,.80],15,12),
  K(.68,[.28,-.38,.30],[.55,-.75,.35],22,15)]},
 {id:'rise',name:'올려베기',video:'4.2~5.4초',windup:.28,strike:.50,keys:[
  K(.28,[.25,-.42,.20],[.45,-.80,.40],20,15),
  K(.40,[.10,-.25,.42],[.05,-.20,.98],5,8),
  K(.50,[-.10,.05,.48],[-.40,.60,.69],-10,0,[-.8,-.3,-.2]),
  K(.68,[-.22,.30,.25],[-.45,.85,.25],-25,-5,[-.8,0,-.3])]},
 {id:'thrust',name:'찌르기',video:'0~1.2초·14.4~15초',one:true,windup:.28,strike:.50,keys:[
  K(.28,[-.04,-.26,-.12],[-.12,.84,.53],-25,0,[-.5,-.7,-.4]),// R1360: 더 당겨 겨눴다가(칼끝 살짝 듦)
  K(.50,[.08,-.06,.58],[.02,.04,1],15,15,[-.5,-.8,0]),// 한 번에 가슴 높이로 곧게 찔러(낮게 찌르기와 높이로 구분, 두 손 대검이 닿는 깊이)
  K(.70,[.08,-.07,.57],[.02,.04,1],15,15,[-.5,-.8,0])]},
 {id:'sweep',name:'횡베기',video:'2.4~3.0초',windup:.26,strike:.52,keys:[
  K(.26,[-.32,-.10,.10],[-.94,.10,-.12],-35,5),
  K(.36,[-.26,-.10,.28],[-.70,.08,.70],-25,6),
  K(.44,[-.15,-.10,.40],[-.25,.05,.97],-15,8),
  K(.52,[.18,-.10,.45],[.70,.05,.71],15,8),
  K(.68,[.35,-.12,.30],[.90,.05,.25],35,6)]},
 {id:'wrap',name:'감아베기',video:'7.0~8.2초',windup:.32,strike:.54,keys:[
  K(.18,[.05,.32,.05],[.16,.91,-.32],15,-5,[-.8,.2,-.1]),
  K(.32,[-.02,.38,-.02],[-.50,.68,-.54],10,-8,[-.8,.2,-.2]),
  K(.40,[-.15,.30,.25],[-.45,.85,.15],-5,0,[-.8,0,-.2]),
  K(.47,[-.08,.12,.42],[-.35,.30,.89],-12,6),// R1360: 감아 돈 칼이 몸 정면(±30°)을 지나며 벤다
  K(.54,[-.14,-.10,.47],[-.40,-.35,.85],-20,12),
  K(.72,[-.30,-.38,.25],[-.60,-.72,.35],-25,15)]},
 // 영상2(무예도보통지 예도 총도 시연 58초) — 첫 영상에 없는 결: 머리 위로 곧게 세웠다 정수리로 내려치기, 손등 쪽 역횡베기, 몸을 낮춰 길게 찌르기.
 {id:'chop',name:'정수리 내려치기',video:'영상2 2.0·17.1·32.1초',windup:.26,strike:.52,keys:[
  K(.26,[-.05,.40,.02],[-.05,.84,-.54],-5,-10,[-.8,.2,-.2]),
  K(.36,[-.03,.30,.25],[0,.95,.30],-3,-2,[-.8,0,-.2]),
  K(.44,[0,.08,.45],[0,.20,.98],0,10),
  K(.52,[0,-.20,.48],[0,-.50,.87],0,18,[-.6,-.6,0]),
  K(.70,[0,-.35,.38],[0,-.75,.66],0,20,[-.6,-.6,0])]},
 {id:'backsweep',name:'역횡베기',video:'영상2 36.2·52.9초',windup:.26,strike:.52,keys:[
  K(.26,[.30,-.15,.20],[.94,.05,-.13],35,5,[-.4,-.8,.3]),
  K(.36,[.20,-.15,.38],[.65,0,.75],20,6,[-.5,-.8,.2]),
  K(.44,[0,-.15,.48],[-.15,0,.99],0,8),
  K(.52,[-.22,-.15,.42],[-.70,0,.71],-15,8),
  K(.68,[-.35,-.17,.28],[-.92,0,.35],-35,6)]},
 {id:'lunge',name:'낮게 찌르기',video:'영상2 4.6~5.0·11.7·14.2·37.5초',one:true,windup:.30,strike:.52,keys:[
  K(.30,[-.12,.28,-.10],[.05,.60,.80],-30,-6,[-.8,.2,-.3]),// R1360: 어깨 뒤로 넘기던 겨눔(.16)을 빼 움츠림을 짧고 작게 — 힘은 낮게 찌르는 한 번에
  K(.52,[.05,-.36,.44],[.03,-.24,.97],20,30,[-.5,-.8,0]),
  K(.74,[.05,-.37,.42],[.03,-.24,.97],20,28,[-.5,-.8,0])]}
];
// 이어 치기 순서: 두 영상의 결을 번갈아(크게 베기 ↔ 찌르기 ↔ 수평)
const ORDER=['down','rise','thrust','sweep','chop','backsweep','lunge','wrap'];
MOVES.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));
const HEROES={hwando:{phase:'pre',weapon:'r1313-hwando-weapon',two:false,view:0},ego:{phase:'pre',weapon:'r1313-ego-weapon',two:false,view:0},
 slayer:{phase:'post',weapon:'r1309-slayer-greatsword',two:true,view:34}};
const stats={revision:REV,hooks:0,builds:0,frames:0,posed:0,starts:0,errors:0,last:{}};
let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,240);};
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}

// ── 순수 계산(검사용으로 내놓음) ──
const num=(v,d)=>Number.isFinite(+v)?+v:d,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const len=a=>Math.hypot(a[0],a[1],a[2]),unit=(a,fb=[0,1,0])=>{const l=len(a);return l>1e-9&&isFinite(l)?[a[0]/l,a[1]/l,a[2]/l]:fb.slice();};
const smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k);};
const cr=(p0,p1,p2,p3,u)=>{const u2=u*u,u3=u2*u;return .5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u2+(-p0+3*p1-3*p2+p3)*u3);};
const crv=(a,b,c,d,u)=>a.map((_,i)=>cr(a[i],b[i],c[i],d[i],u));
// 동작 m 의 t(0~1, 공격 .5초 진행도) 표본. 처음·끝은 그 영웅 대기 자세, env 는 클립과 섞는 정도(0 → 원래 클립).
// R1360 절도(사용자 11-27 "환도영웅 동작이 절도 있고 확실하게 칼날로 적을 베는 느낌", 슬레이어·EGO 도 절도 있게):
//  표 시각을 그대로 고르게 흘리면 칼이 처음부터 끝까지 같은 빠르기로 늘어져 돈다(헤드리스 실측: 가장 빠른 70ms 에 전체 회전의 21~42%).
//  → 시각을 다시 나눈다. ① 준비: 0~(타격−.14) 동안 준비 자세(windup)로 가서 마지막 15% 는 멈춰 기를 모음.
//     ② 베기: 타격 .14(70ms) 앞부터 타격 순간까지 준비 자세 → 베기 끝(표의 마지막 키, 칼이 다 지나간 자리)을 가속하며 한 번에.
//     ③ 멈춤: 타격 뒤 .08(40ms) 베기 끝 자리에서 정지(손맛·여운). ④ 거두기: 남은 시간에 대기 자세로.
// R1406(사용자 11-29 "검만 휘젓는 거 같아서 맥아리가 없어 확실히 한동작씩 절도 있고 강렬하게"): 칼만 돌던 것을 온몸 베기로.
//  예비동작 정지(CHAMBER, 움츠림 끝 52.5ms 겨눔) → 순간 가속 베기 → 히트스톱(HOLD .10, 50ms — 이제 칼만이 아니라 온몸·최종 자세가 멈춤) → 회수. 몸 값은 body() 참고. 끄기 storyworld.r1406.body=off.
let on1406=true;try{on1406=localStorage.getItem('storyworld.r1406.body')!=='off';}catch(_){}
// SW-0033: 준비와 타격은 서로 다른 정지 자세. 기존 타격 시각과 70ms 베기 구간을 유지한다.
const CUT=.14,HOLD=.10,CHAMBER=.105;
function cutEnd(mv){return mv.keys[mv.keys.length-1].t;}
function warp(mv,t){if(!on360)return t;const w=mv.windup,s=mv.strike,e=cutEnd(mv),A=Math.max(.05,s-CUT);
 if(t<=A){const x=clamp(on1406?t/Math.max(.01,A-CHAMBER):t/(A*.95),0,1);return w*x*x*(3-2*x);}// 움츠림은 움츠림 구간 거의 전체에 걸쳐 부드럽게 모았다가 아주 잠깐 겨눔(R1356 프레임 사이 변화 한도 안)
 if(t<=s){const x=(t-A)/(s-A);return byArc(mv,x*x*(1.6-.6*x));}// 가속 — 표 자세의 '움직인 양'(칼날 각 + 손 이동) 기준으로 나눠 한 구간에 몰리지 않게
 if(t<=s+HOLD)return e;
 const x=clamp((t-s-HOLD)/Math.max(1e-6,1-s-HOLD),0,1);return e+(1-e)*x*x*(3-2*x);}
let on360=true;try{on360=localStorage.getItem('storyworld.r1360.snap')!=='off';}catch(_){}
// 표 자세(움츠림 끝 w ~ 베기 끝 e)를 움직인 양(칼날 방향 각° + 손 자리 이동×60)으로 다시 매긴다 — 표의 열쇠 간격 때문에 한 구간(예: 내려베기 .42~.50 에 60°)에
//  움직임이 몰려 빠른 베기에서 한 프레임에 50° 넘게 도는 것을 막는다(헤드리스 실측). f(0~1) = 움직인 양의 몫 → 표 시각.
const ARC=new Map();
function rawAt(mv,pt){const ks=mv.keys;let i=0;while(i<ks.length-2&&pt>ks[i+1].t)i++;const a=ks[Math.max(0,i-1)],b=ks[i],c=ks[i+1],d=ks[Math.min(ks.length-1,i+2)],u=clamp((pt-b.t)/Math.max(1e-6,c.t-b.t),0,1);
 return {at:crv(a.at,b.at,c.at,d.at,u),dir:unit(crv(unit(a.dir),unit(b.dir),unit(c.dir),unit(d.dir),u),unit(b.dir))};}
function arcOf(mv){let o=ARC.get(mv);if(o)return o;const w=mv.windup,e=cutEnd(mv),N=96,P=[],C=[0];let prev=null;
 for(let i=0;i<=N;i++){const pt=w+(e-w)*i/N,r=rawAt(mv,pt);P.push(pt);if(prev){const dd=Math.acos(clamp(prev.dir[0]*r.dir[0]+prev.dir[1]*r.dir[1]+prev.dir[2]*r.dir[2],-1,1))*180/Math.PI,da=len(prev.at.map((x,j)=>x-r.at[j]))*60;C.push(C[C.length-1]+dd+da);}prev=r;}
 o={P,C,tot:C[C.length-1]};ARC.set(mv,o);return o;}
function byArc(mv,f){const o=arcOf(mv),w=mv.windup,e=cutEnd(mv);f=clamp(f,0,1);if(!(o.tot>1e-6))return w+(e-w)*f;const want=f*o.tot;let i=1;while(i<o.C.length-1&&o.C[i]<want)i++;
 const c0=o.C[i-1],c1=o.C[i],k=c1>c0?(want-c0)/(c1-c0):0;return o.P[i-1]+(o.P[i]-o.P[i-1])*k;}
function sample(hero,m,t){
 const rest=REST[hero];if(!rest)return null;const mv=MOVES[Number.isInteger(m)&&m>=0&&m<MOVES.length?m:0];t=clamp(num(t,0),0,1);const t0=t;t=warp(mv,t);
 const R=K(0,rest.at,rest.dir,0,0),E=K(1,rest.at,rest.dir,0,0),ks=[R,...mv.keys,E];
 let i=0;while(i<ks.length-2&&t>ks[i+1].t)i++;const a=ks[Math.max(0,i-1)],b=ks[i],c=ks[i+1],d=ks[Math.min(ks.length-1,i+2)],u=clamp((t-b.t)/Math.max(1e-6,c.t-b.t),0,1);
 let at=crv(a.at,b.at,c.at,d.at,u);const l=len(at);if(l>REACH)at=at.map(x=>x*REACH/l);
 // 회수 시 다음 키의 접선으로 재차 휘두르지 않고 최단 호로 복귀한다.
 const returning=on1406&&on360&&c===E;
 let dir;
 if(returning){
  const from=unit(b.dir),to=unit(c.dir);
  const angle=Math.acos(clamp(from.reduce((sum,v,j)=>sum+v*to[j],0),-1,1));
  dir=angle<1e-5?to:unit(from.map((v,j)=>v*Math.sin((1-u)*angle)+to[j]*Math.sin(u*angle)));
  at=b.at.map((v,j)=>v+(c.at[j]-v)*u);
 }else dir=unit(crv(unit(a.dir),unit(b.dir),unit(c.dir),unit(d.dir),u),unit(b.dir));
 const lin=(x,y)=>x+(y-x)*u,pole=unit(b.pole.map((x,j)=>lin(x,c.pole[j])),POLE);
 return {move:mv.id,one:!!mv.one,at,dir,twist:cr(a.twist,b.twist,c.twist,d.twist,u),lean:cr(a.lean,b.lean,c.lean,d.lean,u),pole,env:smooth(0,on360?.16:.1,t0)*(1-smooth(.9,1,t0))};
}
// R1406 온몸 베기 — 동작 m 의 t 에서 몸 값(모델 좌표, 키 약 1.75). 모두 warp 한 표 시각(pt)으로 정하므로 예비 정지·히트스톱 동안 함께 멈춘다.
//  hipYaw: 골반 틀기(°, + 왼쪽) — 표 twist 를 조금 앞선 시각(LEAD)에서 읽어 골반이 어깨보다 먼저 돈다(허리가 끌고 어깨·팔·칼이 따라옴).
//  chestYaw: 골반 위 가슴 틀기 — 어깨 전체 = SHOULDER×twist(예전 가슴만 1×). fwd·drop: 골반 앞으로·낮춤(무게를 실음). footF·lift: 앞발(왼발) 내딛기·들기, 뒷발은 제자리.
//  STEP 표(fwd,drop,footF)는 동작 결: 찌르기·낮게 찌르기는 깊게 내딛고, 횡베기류는 허리로 돌린다. 슬레이어 대검은 무겁게 더 깊이(HEAVY).
const LEAD=.05,HIP=.6,SHOULDER=1.5;
// R1406b(QA 11-29: 이 카메라 거리에서 무릎 굽힘이 몇 픽셀뿐) 낮춤 1.4배.
const STEP={down:[.07,.049,.14],rise:[.05,.056,.10],thrust:[.10,.042,.18],sweep:[.05,.042,.10],chop:[.08,.063,.14],backsweep:[.05,.042,.10],lunge:[.12,.098,.22],wrap:[.07,.049,.14]};
const HEAVY={slayer:[1.15,1.35,1.1],hwando:[1,1,1.25],ego:[1,1.6,1.25]};// R1406b: 환도·EGO 는 몸이 작아 앞발 보폭 1.25배// EGO 각성 클립은 베는 순간 골반을 들어 올려(헤드리스 실측) 낮춤을 더 줌
function twistAt(mv,pt){const R=K(0,[0,0,0],[0,1,0],0,0),E=K(1,[0,0,0],[0,1,0],0,0),ks=[R,...mv.keys,E];let i=0;while(i<ks.length-2&&pt>ks[i+1].t)i++;
 const a=ks[Math.max(0,i-1)],b=ks[i],c=ks[i+1],d=ks[Math.min(ks.length-1,i+2)],u=clamp((pt-b.t)/Math.max(1e-6,c.t-b.t),0,1);return cr(a.twist,b.twist,c.twist,d.twist,u);}
function body(hero,m,t){const z={hipYaw:0,chestYaw:0,fwd:0,drop:0,footF:0,lift:0};if(!on1406||!REST[hero])return z;
 const mv=MOVES[Number.isInteger(m)&&m>=0&&m<MOVES.length?m:0];t=clamp(num(t,0),0,1);const pt=warp(mv,t),w=mv.windup,e=cutEnd(mv);
 // 어깨 더 틀기(SHOULDER−1)는 움츠림~히트스톱까지만 싣고 회수 첫 .06 안에 풀어 예전 거두기 자세로(R1347 칼날~아래팔·카메라 보정 기준을 지킴, 헤드리스 실측 down@.7 22°).
 // 찌르기 둘(one)은 허리를 더 틀지 않고 내딛기로 힘을 싣는다(두 손 대검 찌르기에서 왼손이 칼자루에 닿게, 실측 .26).
 const xs=mv.one?0:(t<=mv.strike+HOLD?1:1-smooth(mv.strike+HOLD,mv.strike+HOLD+.06,t));
 const hip=HIP*twistAt(mv,Math.min(1,pt+LEAD*Math.sin(Math.PI*pt))),sh=(1+(SHOULDER-1)*xs)*twistAt(mv,pt);
 const st=STEP[mv.id]||[.06,.03,.12],hv=HEAVY[hero]||[1,1,1],sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
 let s,d,f,l=0;if(pt<=w){const x=sm(pt/w);s=-.25*x;d=.25*x;f=0;}// 움츠림: 무게를 뒷발로(골반 조금 뒤)·무릎을 굽혀 기를 모음
 else if(pt<=e){const u=(pt-w)/Math.max(1e-6,e-w),x=sm(u);s=-.25+1.25*x;d=.25+.75*x;f=x;l=Math.sin(Math.PI*clamp(u,0,1));}// 베기: 앞발을 내딛으며 골반을 앞·아래로
 else{const x=(pt-e)/Math.max(1e-6,1-e);s=1-sm(x);d=1-sm(x);f=1-sm((x-.15)/.85);l=x>.15&&x<1?Math.sin(Math.PI*(x-.15)/.85)*.6:0;}// 회수: 몸을 거두고 앞발을 끌어옴
 return {hipYaw:hip,chestYaw:sh-hip,fwd:st[0]*hv[0]*s,drop:st[1]*hv[1]*d,footF:st[2]*hv[2]*f,lift:.035*l};}
// 이번 공격의 동작 번호: 이어 치면(GAP 초 안) 다음, 아니면 처음부터.
// open(R4146): 비켜서거나 막거나 받아친 바로 뒤라면 그때 칼이 있는 자리에서 곧장 나가는 동작의 이름. 그러면 이어 치던 차례보다 그 동작이 먼저다
function nextMove(prev,now,hero,open=null){const o=open?MOVES.findIndex(m=>m.id===open):-1;if(o>=0)return {hero,at:Number.isFinite(now)?now:(prev?.at??0),idx:o};const go=!!prev&&prev.hero===hero&&Number.isFinite(now)&&Number.isFinite(prev.at)&&now-prev.at>=0&&now-prev.at<=GAP;
 return {hero,at:Number.isFinite(now)?now:(prev?.at??0),idx:go?(prev.idx+1)%MOVES.length:0};}
const opener=(id,now)=>{try{return id==='hwando'?window.__STORYWORLD_HWANDO_ACTS_R1585__?.opener?.(now,combo[id]?.at)||null:null;}catch(_){return null;}};
// 공격 진행도 읽기: hwando-3d-r1302.js action() 과 같은 규칙(그 파일은 해시 고정이라 값을 내놓지 않음).
// R2579: 누름 표(타격 맞춤 R1552 의 swing: 누른 때 at, 닿을 때까지 lead)를 함께 주면 그 박자를 그대로 따른다 — 누를 때마다 바로 다음 동작을 시작하고, 닿는 때에 벤 자리(strikeOf)에 온다.
//  앞 베기가 .35초를 넘겨야 다음을 시작하던 옛 규칙은 공격 간격이 .35초 가까이로 줄면 누름을 놓쳐, 피해가 들어간 뒤에야 칼이 돌았다. 표가 없으면(군무·협동·맞춤 끔) 옛 규칙 그대로.
// 닿기까지 left 초 남았을 때 동작에 남은 시간(초). 간격이 짧아 줄어든 만큼은 칼을 드는 앞쪽에서만 줄이고, 내려치는 뒤쪽(.45)은 제 빠르기로 둔다 — 고르게 줄이면 치는 순간 머리가 한 장면에 13cm 넘게 튄다
function windup(left,lead,full){if(full<=lead)return left*full/lead;const q=lead*.45;return left<=q?left:q+(left-q)*(full-q)/(lead-q);}
function tracker(){let atkT=-1,lastAtk=0,last=NaN,seen=NaN/* 마지막으로 본 누름 */,beat=NaN/* 지금 베는 누름 */,lead=0,left=NaN/* 베다가 걷기 시작한 때 */;
 return {feed(now,a,moving,press,strikeOf){a=num(a,0);now=num(now,Number.isFinite(last)?last:0);const dt=Number.isFinite(last)?clamp(now-last,0,.1):0;last=now;let start=false;
  const el=press&&press.lead>0?now-press.at:NaN;const fresh=el>=0&&el<.3&&press.at!==seen;if(fresh)seen=press.at;if(lead&&atkT>=0&&now>=beat)atkT=now-beat;
  if(fresh&&!moving/* 걷는 중의 공격은 게임이 기다리지 않고 바로 때린다 → 옛 규칙 */){beat=press.at;lead=press.lead;atkT=el;lastAtk=a;start=true;}
  else{if(a>lastAtk+1e-4&&(atkT<0||atkT>ATK_SEC*.7)){atkT=0;lead=0;start=true;}lastAtk=a;if(a>0&&atkT<0){atkT=0;lead=0;start=true;}}
  if(!moving)left=NaN;else if(!(left>=0))left=atkT;
  if(lead){const S=strikeOf?.(start)??.5,t=atkT<lead?S-windup(lead-atkT,lead,S*ATK_SEC)/ATK_SEC:S+(atkT-lead)/ATK_SEC;if(atkT>=0&&t<1&&!(moving&&a<=0&&!(press&&press.at===beat&&left<lead&&atkT<lead+.04)/* 치켜들다 걷기 시작해도 누른 공격이 살아 있으면 닿을 때까지는 벤다: 닿기 한 장면 앞에서 접으면 칼이 허공에 멎고 손목이 꺾인다 */))return {active:true,start,t,sync:true,age:atkT,lead};atkT=-1;lead=0;return {active:false,start:false,t:0};}
  let active=false,t=0;if(atkT>=0&&atkT<ATK_SEC&&!(moving&&a<=0)){active=true;t=atkT/ATK_SEC;atkT+=dt;}else{atkT=-1;start=false;}
  return {active,start,t};}};}

// ── 장면 ──
let T=null,hookedScene=null,scan=0,forced=null;const cur={},combo={},track={};
// 엔진 전역(player·time)은 let 선언이라 window 에 없다 → typeof 로 읽는다.
const hero=()=>typeof player!=='undefined'?player:window.player;
const host=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r?.scene&&r?.T?r:null;};
// 주먹 = 아래팔 뼈에 붙은 꼭짓점 가운데 손끝 쪽 7cm 의 무게중심(R1320 과 같은 계산, 아래팔 뼈 좌표).
function fist(body,fore){
 const sk=body.skeleton,fb=sk.bones.indexOf(fore);if(fb<0)return null;const kids=sk.bones.map((x,i)=>x.parent===fore&&/^Weapon_Socket/.test(x.name)?i:-1).filter(i=>i>=0);
 const G=body.geometry,P=G.attributes.position,SI=G.attributes.skinIndex,SW=G.attributes.skinWeight;if(!P||!SI||!SW)return null;
 const M=new T.Matrix4().multiplyMatrices(sk.boneInverses[fb],body.bindMatrix),v=new T.Vector3(),pts=[];
 for(let i=0;i<P.count;i++){let w=0;for(let k=0;k<4;k++){const bi=SI.getComponent(i,k);if(bi===fb||kids.includes(bi))w+=SW.getComponent(i,k);}if(w<.5)continue;v.fromBufferAttribute(P,i).applyMatrix4(M);pts.push(v.x,v.y,v.z);}
 if(pts.length<9)return null;const ys=[];for(let i=1;i<pts.length;i+=3)ys.push(pts[i]);ys.sort((a,b)=>a-b);const top=ys[Math.floor(ys.length*.98)];
 const c=new T.Vector3();let n=0;for(let i=0;i<pts.length;i+=3)if(pts[i+1]>=top-.07&&pts[i+1]<=top+.02){c.x+=pts[i];c.y+=pts[i+1];c.z+=pts[i+2];n++;}
 return n?c.multiplyScalar(1/n):null;
}
function sole(body,shin){const sk=body.skeleton,fb=sk.bones.indexOf(shin);if(fb<0)return null;const G=body.geometry,P=G.attributes.position,SI=G.attributes.skinIndex,SW=G.attributes.skinWeight;if(!P||!SI||!SW)return null;
 const M=new T.Matrix4().multiplyMatrices(sk.boneInverses[fb],body.bindMatrix),v=new T.Vector3(),pts=[];
 // SW-0030 발목 보조 관절도 정강이에 속한다. 양자화 전 모델 미터로 바닥 3cm를 고른다.
 const ankle=sk.bones.findIndex(b=>b.parent===shin&&b.name.startsWith('Sole_'));
 const unit=Math.abs(body.scale.y)||1;
 // 환도처럼 긴 도포는 정강이 무게가 .5 를 못 넘는다(헤드리스 실측 최대 <.5) → 문턱을 낮춰 가며 찾는다.
 for(const th of [.5,.2,.05]){pts.length=0;for(let i=0;i<P.count;i++){let w=0;for(let k=0;k<4;k++)if(SI.getComponent(i,k)===fb||SI.getComponent(i,k)===ankle)w+=SW.getComponent(i,k);if(w<th)continue;v.fromBufferAttribute(P,i);const y=v.clone().applyMatrix4(body.bindMatrix).y;pts.push([y,v.applyMatrix4(M).clone()]);}if(pts.length>=30)break;}
 if(pts.length<6)return null;const lo=Math.min(...pts.map(q=>q[0])),c=new T.Vector3();let n=0;for(const [y,q] of pts)if((y-lo)*unit<=.03){c.add(q);n++;}return c.multiplyScalar(1/n);}
function bindQuat(body,bone){const sk=body.skeleton,i=sk.bones.indexOf(bone),pi=sk.bones.indexOf(bone.parent);if(i<0||pi<0)return bone.quaternion.clone();
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().multiplyMatrices(sk.boneInverses[pi],new T.Matrix4().copy(sk.boneInverses[i]).invert()));}
function build(id,group){
 const cfg=HEROES[id],model=group.getObjectByName('r1305-'+id+'-3d-model');if(!model)return null;const mount=group.getObjectByName(cfg.weapon);if(!mount?.parent)return null;
 let body=null;model.traverse(o=>{if(!body&&o.isSkinnedMesh&&!o.material?.userData?.r1305Ink&&!/^r13/.test(o.name||''))body=o;});if(!body)return null;
 const bone=n=>model.getObjectByName(n),A=bone('Arm_R'),B=bone('Forearm_R'),C=B?.children.find(c=>/^Weapon_Socket/.test(c.name||''));if(!A?.isBone||!B?.isBone||!C)return null;
 const palm=fist(body,B);if(!palm)return null;
 const s={id,cfg,group,model,mount,body,R:{A,B,C,palm,bindA:bindQuat(body,A),bindB:bindQuat(body,B)},chest:bone('Spine_Chest'),head:bone('Head')||bone('Head_Hood'),applied:false};
 if(cfg.two){const LA=bone('Arm_L'),LB=bone('Forearm_L'),LC=LB?.children.find(c=>/^Weapon_Socket/.test(c.name||''));if(LA?.isBone&&LB?.isBone&&LC){const p=fist(body,LB);if(p)s.L={A:LA,B:LB,C:LC,palm:p,bindA:bindQuat(body,LA),bindB:bindQuat(body,LB)};}}
 // R1406: 골반·다리(두 뼈 IK, 발바닥 = 정강이 뼈에 묶인 가장 낮은 꼭짓점들의 가운데)
 s.pelvis=bone('Pelvis');if(s.pelvis){s.pelBind=bindQuat(body,s.pelvis);s.legs=['L','R'].map(k=>{const A2=bone('Thigh_'+k),B2=bone('Shin_'+k);if(!A2?.isBone||!B2?.isBone)return null;const so=sole(body,B2);return so?{k,A:A2,B:B2,sole:so}:null;}).filter(Boolean);if(s.legs.length<2)s.legs=null;}
 s.bones=[s.chest,s.head,A,B,s.L?.A,s.L?.B,s.pelvis,...(s.legs||[]).flatMap(g=>[g.A,g.B])].filter(Boolean);s.pp=new T.Vector3();s.low=new Set([s.pelvis,...(s.legs||[]).flatMap(g=>[g.A,g.B])]);s.saved=s.bones.map(()=>new T.Quaternion());s.mq=new T.Quaternion();s.mp=new T.Vector3();
 stats.builds++;return s;
}
function find(scene){
 for(const id of Object.keys(cur)){const s=cur[id];if(s.group.parent!==scene||!s.mount.parent||!s.model.parent||s.group.getObjectByName(s.cfg.weapon)!==s.mount){restore(s);delete cur[id];}}
 if(scan-->0)return;scan=20;
 for(const c of scene.children){const m=NAME.exec(c.name||''),id=m&&m[1];if(!id||!HEROES[id]||cur[id]?.group===c||!c.visible||globalThis.__STORYWORLD_HERO_R1600__?.own?.(c)/* 새 몸(R1600)은 제 동작이 있다 */)continue;const s=build(id,c);if(s)cur[id]=s;else scan=2;}
}
const _v=[],_q=[];const V=i=>_v[i]||(_v[i]=new T.Vector3()),Q=i=>_q[i]||(_q[i]=new T.Quaternion());
function turn(bone,q){bone.parent.getWorldQuaternion(Q(10));bone.getWorldQuaternion(Q(11));bone.quaternion.copy(Q(10).invert().multiply(q).multiply(Q(11)));bone.updateMatrixWorld(true);}
function aim(bone,from,to){if(!(from.lengthSq()>1e-12&&to.lengthSq()>1e-12))return;turn(bone,Q(12).setFromUnitVectors(V(20).copy(from).normalize(),V(21).copy(to).normalize()));}
// 두 뼈 IK(팔꿈치 자리 계산): R1320 elbow 와 같은 풀이.
function elbowAt(a,t,l1,l2,pole){
 const d=t.clone().sub(a),raw=d.length(),dn=raw>1e-9?d.clone().multiplyScalar(1/raw):new T.Vector3(0,-1,0),D=Math.max(Math.abs(l1-l2)+1e-5,Math.min(raw,(l1+l2)*.999));
 let p=pole.clone().addScaledVector(dn,-pole.dot(dn));if(p.lengthSq()<1e-12){p=new T.Vector3(1,0,0).cross(dn);if(p.lengthSq()<1e-12)p=new T.Vector3(0,0,1).cross(dn);}p.normalize();
 const c=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),s=Math.sqrt(1-c*c);return a.clone().addScaledVector(dn,l1*c).addScaledVector(p,l1*s);}
// 주먹(아래팔 뼈 좌표 palm)이 target(세계)에 오게. 주먹이 뼈 축에서 벗어나 있어 몇 번 되풀이한다.
function reachArm(arm,target,poleW){
 const {A,B,C,palm}=arm;A.quaternion.copy(arm.bindA);B.quaternion.copy(arm.bindB);A.updateMatrixWorld(true);
 const a=A.getWorldPosition(new T.Vector3()),t=target.clone();
 for(let it=0;it<4;it++){
  const b=B.getWorldPosition(V(1)),c=C.getWorldPosition(V(2)),pw=B.localToWorld(V(3).copy(palm));if(it>0&&pw.distanceTo(target)<.004)break;
  if(it===0)t.copy(target).sub(pw).add(c);else t.add(V(4).copy(target).sub(pw));
  const l1=a.distanceTo(b),l2=b.distanceTo(c),e=elbowAt(a,t,l1,l2,poleW);
  aim(A,V(5).copy(b).sub(a),V(6).copy(e).sub(a));B.getWorldPosition(b);C.getWorldPosition(c);aim(B,V(5).copy(c).sub(b),V(6).copy(t).sub(b));
 }
 return B.localToWorld(V(3).copy(arm.palm)).distanceTo(target);
}
// R1406 다리 두 뼈 IK: 정강이에 묶인 발바닥 점(sole)이 target 에, 무릎은 pole 쪽(앞).
function reachLeg(g,target,poleW){const {A,B}=g,a=A.getWorldPosition(new T.Vector3()),t=target.clone();
 for(let it=0;it<4;it++){const b=B.getWorldPosition(V(1)),c=B.localToWorld(V(2).copy(g.sole));if(it>0&&c.distanceTo(target)<.003)break;if(it>0)t.add(V(4).copy(target).sub(c));
  const l1=a.distanceTo(b),l2=b.distanceTo(c),e=elbowAt(a,t,l1,l2,poleW);aim(A,V(5).copy(b).sub(a),V(6).copy(e).sub(a));B.getWorldPosition(b);B.localToWorld(c.copy(g.sole));aim(B,V(5).copy(c).sub(b),V(6).copy(t).sub(b));}
 return B.localToWorld(V(2).copy(g.sole)).distanceTo(target);}
// 칼끝 노드(BladeTip, 없으면 null) — 한 번만 찾는다.
function tipNode(s){if(s.tipN!==undefined)return s.tipN;let t=null;s.mount.traverse(o=>{if(!t&&/^BladeTip/.test(o.name||''))t=o;});return s.tipN=t;}
function restore(s){if(!s.applied)return;s.bones.forEach((b,i)=>b.quaternion.copy(s.saved[i]));if(s.pelvis)s.pelvis.position.copy(s.pp);s.pelvis?.updateMatrixWorld(true);s.mount.quaternion.copy(s.mq);s.mount.position.copy(s.mp);
 (s.chest||s.R.A).updateMatrixWorld(true);s.R.A.updateMatrixWorld(true);s.L?.A.updateMatrixWorld(true);s.applied=false;}
// 칼날이 카메라 축과 거의 나란하면 화면에서 점이 된다 → min 도 넘게 벌린다(손잡이 둘레로 돌림). 환도·EGO 는 R1320 clearView 가 맡는다.
function clearView(s,grip){const deg=num(s.cfg.view,0)*(1-spreadW(s.id)),cam=host()?.camera;if(!(deg>0)||!cam)return;// R1360: 빠른 베기 동안 원뿔을 줄임(슬레이어)
 const c=cam.getWorldDirection(V(30)).normalize(),d=V(31).set(0,1,0).applyQuaternion(s.mount.getWorldQuaternion(Q(20))).normalize();let k=d.dot(c);const sg=k<0?-1:1;k=Math.min(1,Math.abs(k));
 if(Math.acos(k)>=deg*DEG)return;let p=V(32).copy(d).addScaledVector(c,-d.dot(c));if(p.lengthSq()<1e-10)p.set(0,1,0).cross(c);p.normalize();
 const to=V(33).copy(c).multiplyScalar(sg*Math.cos(deg*DEG)).addScaledVector(p,Math.sin(deg*DEG)).normalize();setMount(s,Q(21).setFromUnitVectors(d,to).multiply(Q(20)),grip);}
// R1360: 빠른 베기에서 칼날이 카메라 축을 곧장 지나가면(내려베기 끝 등) '가장 적게 돌려 벌리기'의 벌리는 쪽이 한 프레임에 반대편으로 넘어가
//  칼이 75° 넘게 튀었다(R1356 검사 헤드리스 실측, 예전엔 R1320 720°/s 한도가 가렸다). 벌리는 쪽(축에 수직인 방향 p)을 모델 좌표로 기억하고
//  게임 시간이 나아간 만큼만(SIDE_RATE °/s) 축 둘레로 돌려 따라가게 한다 → 칼은 축 원뿔 가장자리를 돌아 넘어간다. 같은 시각 다시 그리면 같은 답.
const SIDE_RATE=12000,SPREAD_RATE=720;
function camSide(s,c,D0,key='side',MIN=CAM_MIN){const now=typeof time==='number'&&Number.isFinite(time)?time:null,mq=s.model.getWorldQuaternion(new T.Quaternion()),inv=mq.clone().invert();
 const st=s[key]||(s[key]={prev:null,cur:null,t:null});
 const nat=D0.clone().addScaledVector(c,-D0.dot(c));if(!(nat.lengthSq()>1e-10))nat.set(0,1,0).addScaledVector(c,-c.y);if(!(nat.lengthSq()>1e-10))return null;nat.normalize();
 if(now==null){st.prev=st.cur=null;return null;}
 if(st.t==null||now>st.t+1e-9||now<st.t-.25){st.prev=st.t!=null&&now>st.t&&now-st.t<.25?st.cur:null;st.t=now;st.gap=st.prev?now-(st.pt??now):0;}
 let out=nat;const inCone=Math.acos(Math.min(1,Math.abs(clamp(D0.dot(c),-1,1))))<MIN*DEG;// 원뿔 밖이면 칼날 그대로의 쪽을 기억
 if(st.prev&&inCone){const pv=new T.Vector3().fromArray(st.prev).applyQuaternion(mq);pv.addScaledVector(c,-pv.dot(c));if(pv.lengthSq()>1e-10){pv.normalize();
  const ang=Math.atan2(new T.Vector3().crossVectors(pv,nat).dot(c),clamp(pv.dot(nat),-1,1)),mx=SIDE_RATE*DEG*Math.min(.1,Math.max(0,st.gap||0));
  out=Math.abs(ang)<=mx?nat:pv.applyAxisAngle(c,Math.sign(ang)*mx).normalize();}}
 st.cur=out.clone().applyQuaternion(inv).toArray();st.pt=now;return out;}
// 무기 묶음 세계 회전 wq, 손잡이(묶음 좌표 s.grip)를 세계 grip 자리에.
// R1347b: 칼날(손잡이→칼끝)을 카메라 축(양쪽)과 CAM_MIN°, 아래팔(팔꿈치→주먹)과 ARM_MIN° 넘게 벌린다(가장 적게 돌려). 돌린 각(도)을 돌려준다.
const CAM_MIN=37,ARM_MIN=35;
function spread(s,grip,lim){const cam=host()?.camera,tn=tipNode(s);if(!cam||!tn)return 0;
 const c=cam.getWorldDirection(new T.Vector3()).normalize(),ax=s.R.palm.clone().normalize().applyQuaternion(s.R.B.getWorldQuaternion(new T.Quaternion())).normalize();
 const D0=tn.getWorldPosition(new T.Vector3()).sub(grip);if(!(D0.lengthSq()>1e-12))return 0;D0.normalize();const D=D0.clone();
 const side=camSide(s,c,D0),sideA=camSide(s,ax,D0,'sideA',ARM_MIN);// R1360: 카메라 축·아래팔 축 둘레 어느 쪽으로 벌릴지(시간으로 이어짐)
 const away=(A,deg,cam)=>{const cs=clamp(D.dot(A),-1,1);if(Math.acos(cs)>=deg*DEG-1e-6)return false;const p=D.clone().addScaledVector(A,-cs);
  if(p.lengthSq()<1e-10){p.set(0,1,0).addScaledVector(A,-A.y);if(p.lengthSq()<1e-10)p.set(1,0,0).addScaledVector(A,-A.x);}p.normalize();
  if(cam===1&&side)p.copy(side);else if(cam===2&&sideA)p.copy(sideA);
  D.copy(A).multiplyScalar(Math.cos(deg*DEG)).addScaledVector(p,Math.sin(deg*DEG)).normalize();return true;};
 for(let i=0;i<10;i++){const cc=D.dot(c)>=0?c:c.clone().negate();const a=away(cc,CAM_MIN,i===0?1:0),b=away(ax,ARM_MIN,i===0?2:0);if(!a&&!b)break;}
 // R1360: 두 원뿔을 번갈아 밀어도 못 맞추면(카메라 뒤쪽 시점의 멈춤 자세, 헤드리스 실측 카메라 18.7°) 카메라 쪽을 마지막에 한 번 더 민다 —
 //  칼날이 카메라 축과 겹쳐 점처럼 사라지는 게 아래팔과 조금 가까운 것보다 더 나쁘다(가장 적게 도는 쪽이라 프레임 사이 이어짐).
 {const cc=D.dot(c)>=0?c:c.clone().negate();away(cc,CAM_MIN,0);}
 // R1360: 첫 벌리기(lim)는 시간으로 잇는다 — 벌림 회전(모델 좌표)을 앞 시각 값에서 SPREAD_RATE °/s 만큼만 바꾼다. 빠른 베기 동안(cutW)은 벌림 목표를 0 으로
 //  줄인다(사용자 결정 카드 추천안: 베기 70ms 동안 칼이 팔·카메라 축 가까이 지나도 됨). 빠른 베기에서 벌리는 쪽이 프레임마다 바뀌어 칼이 50° 안팎으로 떨리던 것(헤드리스 실측)을 없앤다.
 {const k=spreadW(s.id);if(k>0)D.copy(D0).applyQuaternion(new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(D0,D),1-k));}// 빠른 베기 동안 벌림을 줄임(두 번째 벌리기도)
 if(lim){
  const mq=s.model.getWorldQuaternion(new T.Quaternion()),inv=mq.clone().invert(),qW=new T.Quaternion().setFromUnitVectors(D0,D),qM=inv.clone().multiply(qW).multiply(mq);
  const now=typeof time==='number'&&Number.isFinite(time)?time:null,st=s.spq||(s.spq={prev:null,cur:null,t:null,pt:null,gap:0});
  if(now==null){st.prev=st.cur=null;}else{if(st.t==null||now>st.t+1e-9||now<st.t-.25){const ok=st.t!=null&&now>st.t&&now-st.t<.25;st.prev=ok?st.cur:null;st.gap=ok?now-st.t:0;st.t=now;st.pk=st.k||0;}
   st.k=cutW(s.id);let out=qM;if(st.prev&&!(st.k>0)&&!(st.pk>0)){// 빠른 베기·멈춤(cutW>0)과 그 다음 한 프레임은 묶지 않음 — 벤 순간 벌림이 한 번에 돌아와 멈춤 자세가 처음부터 칼날을 보이게
    const pq=new T.Quaternion().fromArray(st.prev),mx=SPREAD_RATE*DEG*Math.min(.1,st.gap),a=pq.angleTo(qM);if(a>mx)out=pq.clone().slerp(qM,mx/a);}
   st.cur=out.toArray();D.copy(D0).applyQuaternion(mq.clone().multiply(out).multiply(inv)).normalize();}}
 const t=D0.angleTo(D);if(!(t>1e-5))return 0;
 setMount(s,new T.Quaternion().setFromUnitVectors(D0,D).multiply(s.mount.getWorldQuaternion(new T.Quaternion())),grip);stats.spread=(stats.spread|0)+1;return t/DEG;}
function setMount(s,wq,grip){const m=s.mount,par=m.parent;par.getWorldQuaternion(Q(22));m.quaternion.copy(Q(22).invert().multiply(wq));m.updateMatrixWorld(true);
 const off=m.localToWorld(V(34).copy(s.gripLocal)).sub(m.getWorldPosition(V(35)));m.position.copy(par.worldToLocal(V(36).copy(grip).sub(off)));m.updateMatrixWorld(true);}
const pressed=()=>{try{return window.__STORYWORLD_HIT_SYNC_R1552__?.swing()||null;}catch(_){return null;}};/* 지금 누른 기본 공격(없거나 맞춤을 껐으면 null) */
function pose(s,api,info,now){
 const tr=track[s.id]||(track[s.id]=tracker());const pl=hero();const sw=pressed(),r=tr.feed(now,+pl?.attackAnim||0,!!pl?.moving,sw&&sw.hero===s.id?sw:null,go=>MOVES[(go?nextMove(combo[s.id],now,s.id,opener(s.id,now)):combo[s.id])?.idx??0].strike);
 if(r.start){combo[s.id]=nextMove(combo[s.id],now,s.id,opener(s.id,now));stats.starts++;}
 const w8=info.weights||{},tot=num(w8.idle,0)+num(w8.walk,0)+num(w8.attack,0),wa=r.sync?1/* 밑에 깔린 클립(R1302)은 옛 규칙으로 한두 장면 늦게 시작하거나 쉬기도 한다 → 누름 표를 따르는 동안은 기다리지 않는다 */:tot>1e-6?num(w8.attack,0)/tot:0;
 if(forced){r.active=true;r.t=forced.t;r.sync=false;}
 if(!r.active||!(wa>1e-3)){s.frz=null;curT[s.id]=null;stats.last[s.id]={w:0,move:null};return;}
 const idx=forced?forced.idx:combo[s.id]?.idx??0,sp=sample(s.id,idx,r.t);const w=clamp(wa*sp.env,0,1);curT[s.id]={idx,t:r.t};if(!(w>1e-3)){stats.last[s.id]={w:0,move:sp.move,t:+r.t.toFixed(3)};return;}
 s.bones.forEach((b,i)=>s.saved[i].copy(b.quaternion));if(s.pelvis)s.pp.copy(s.pelvis.position);s.mq.copy(s.mount.quaternion);s.mp.copy(s.mount.position);s.applied=true;
 // R1818(사용자 2026-12-24 "공격하다가 이동하면 이동모션안나가는거 … 동시에 작동하게"): 몸이 가는 동안 골반 아래는 걷기(R1310)가 맡고 검술은 허리 위만 벤다.
 //  예전엔 두 발을 공격이 시작된 자리에 박아 두어 달리면서 베면 다리가 굳은 채 끌려갔다. 골반 자세는 .08초에 걸쳐 넘겨준다. 한 번 걸은 공격은 도중에 서더라도 끝날 때까지 다리를 다시 붙잡지 않는다.
 const at=combo[s.id]?.at??0;if(!forced&&window.__STORYWORLD_HERO_WALK3D_R1310__?.striding?.(s.model))s.walkAt=at;const walk=!forced&&s.walkAt===at;
 {const d=Number.isFinite(s.mvAt)?now-s.mvAt:NaN,was=s.go;if(!(d>=0&&d<.12))s.mv=walk?1:0;else s.mv=clamp((s.mv||0)+(walk?1:-1)*d/.08,0,1);s.mvAt=now;s.go=walk;if(walk!==!!was)s.frz=null;}
 const stand=1-smooth(0,1,s.mv);
 // R1406 히트스톱: 벤 순간(strike)부터 HOLD 동안 밑에 깔린 원래 공격 클립 값(골반·가슴·팔·다리·무기 묶음)도 벤 순간 값에 묶는다 — 칼·몸 전체가 한 번에 딱 멈춤.
 {const mv=MOVES[idx],start=mv.strike-CUT;
  const ready=on360&&r.t>=start-CHAMBER&&r.t<=start;
  const hold=on1406&&(ready||r.t>=mv.strike&&r.t<=mv.strike+HOLD);
  s.holdK=hold?(ready?'ready:':'strike:')+idx+':'+(forced?'preview':combo[s.id]?.at??0):null;
  if(hold){const k=s.holdK;if(!s.frz||s.frz.k!==k)s.frz={k,q:s.bones.map(b=>b.quaternion.clone()),pp:s.pelvis?.position.clone(),mq:s.mount.quaternion.clone(),mp:s.mount.position.clone()};
   s.bones.forEach((b,i)=>{if(!(walk&&s.low.has(b)))b.quaternion.copy(s.frz.q[i]);});if(s.pelvis&&!walk)s.pelvis.position.copy(s.frz.pp);s.mount.quaternion.copy(s.frz.mq);s.mount.position.copy(s.frz.mp);s.model.updateMatrixWorld(true);}
  else if(s.frz&&on1406&&r.t>mv.strike+HOLD&&r.t<mv.strike+HOLD+.06){const k=smooth(mv.strike+HOLD,mv.strike+HOLD+.06,r.t);// 풀 때 클립이 그 사이 간 만큼 한 번에 튀지 않게 30ms 동안 이어 줌
   s.bones.forEach((b,i)=>{if(!(walk&&s.low.has(b)))b.quaternion.copy(s.frz.q[i].clone().slerp(b.quaternion,k));});if(s.pelvis&&!walk)s.pelvis.position.lerpVectors(s.frz.pp,s.pelvis.position.clone(),k);s.mount.quaternion.copy(s.frz.mq.clone().slerp(s.mount.quaternion,k));s.mount.position.lerpVectors(s.frz.mp,s.mount.position.clone(),k);s.model.updateMatrixWorld(true);}
  else s.frz=null;}
 const model=s.model,mq=model.getWorldQuaternion(new T.Quaternion()),dirW=v=>new T.Vector3().fromArray(v).applyQuaternion(mq),scale=model.getWorldScale(new T.Vector3()).x;
 // 손잡이 자리(무기 묶음 좌표): 환도·EGO 는 R1320 처럼 묶음 원점이 손잡이, 슬레이어는 R1309 가 둔 지금 주먹 자리.
 s.gripLocal=s.cfg.two?s.mount.worldToLocal(s.R.B.localToWorld(s.R.palm.clone())):new T.Vector3();
 const wq0=s.mount.getWorldQuaternion(new T.Quaternion());
 // ① 몸통: 틀기(위 축)·숙이기(오른쪽 축), 머리는 틀기 반만 되돌려 앞을 본다
 // R1406: 골반이 먼저 틀며 앞·아래로 무게를 싣고(앞발 내딛음, 뒷발은 제자리 IK), 가슴은 나머지만큼 — 어깨 전체가 표보다 크게 돈다.
 const bd=body(s.id,idx,r.t),upW=dirW([0,1,0]).normalize();let chestYaw=sp.twist;
 if(on1406&&s.pelvis&&s.legs){chestYaw=bd.chestYaw*stand+sp.twist*(1-stand);
  // 발 닻: 이번 공격이 섞여 들기 시작한 순간의 두 발바닥 자리(모델 좌표)에 뒷발을 박고 앞발은 거기서 내딛는다 — 원래 클립이 발을 .15 미끄러뜨리던 것(헤드리스 실측)을 없앤다.
  const ak=idx+':'+(forced?'preview':combo[s.id]?.at??0);if(!s.anc||s.anc.k!==ak)s.anc={k:ak,p:s.legs.map(g=>model.worldToLocal(g.B.localToWorld(g.sole.clone())))};
  const soles=s.anc.p.map(v=>model.localToWorld(v.clone()));
  // 원래 클립의 골반 회전은 동작과 상관없이 늘 같은 쪽으로 11~27° 돈다(헤드리스 실측) → 공격 동안 그 회전을 빼고(바인드 자세로) 동작 표 쪽으로만 튼다.
  //  가슴 위(어깨·팔)는 원래 클립 자리 그대로 두고(R1347 칼날 보정 기준이 그 자리에서 맞춰졌다 — 지우면 down@.7 칼날~아래팔 21°·슬레이어 찌르기 두 주먹 .26, 헤드리스 실측) 골반·다리만 바꾼다.
  const Wc=s.pelvis.getWorldQuaternion(new T.Quaternion());s.pelvis.quaternion.slerp(s.pelBind,w*stand);s.pelvis.updateMatrixWorld(true);
  if(s.chest){const Wb=s.pelvis.getWorldQuaternion(new T.Quaternion());turn(s.chest,Wc.clone().multiply(Wb.invert()));}
  turn(s.pelvis,new T.Quaternion().setFromAxisAngle(upW,bd.hipYaw*DEG*w*stand));
  const pw=s.pelvis.getWorldPosition(new T.Vector3()).add(dirW([0,-bd.drop,bd.fwd]).multiplyScalar(scale*w*stand));s.pelvis.position.copy(s.pelvis.parent.worldToLocal(pw));s.pelvis.updateMatrixWorld(true);
  if(!walk)s.legs.forEach((g,i)=>{const tg=soles[i].clone();if(g.k==='L')tg.add(dirW([0,bd.lift,bd.footF]).multiplyScalar(scale*w*stand));reachLeg(g,tg,dirW([g.k==='L'?.25:-.25,0,1]));});
  stats.body=(stats.body|0)+1;}
 if(s.chest){turn(s.chest,new T.Quaternion().setFromAxisAngle(dirW([0,1,0]).normalize(),chestYaw*DEG*w));turn(s.chest,new T.Quaternion().setFromAxisAngle(dirW([1,0,0]).normalize(),sp.lean*DEG*w));
  if(s.head)turn(s.head,new T.Quaternion().setFromAxisAngle(dirW([0,1,0]).normalize(),-(on1406&&s.legs?(bd.hipYaw*stand+chestYaw)*.6:sp.twist*.5)*DEG*w));}
 // ② 오른팔: 주먹을 손잡이 자리로(어깨 + at)
 const R=s.R,qa=R.A.quaternion.clone(),qb=R.B.quaternion.clone(),target=R.A.getWorldPosition(new T.Vector3()).add(dirW(sp.at).multiplyScalar(scale));
 const err=reachArm(R,target,dirW(sp.pole));if(w<.999){R.A.quaternion.copy(qa.slerp(R.A.quaternion,w));R.B.quaternion.copy(qb.slerp(R.B.quaternion,w));R.A.updateMatrixWorld(true);}
 // ③ 무기: 칼날(+Y)을 표 방향으로(지금 묶음 회전에서 가장 적게 돌려 칼등·날 방향을 지킴), 손잡이는 주먹에
 const grip=R.B.localToWorld(R.palm.clone()),y0=new T.Vector3(0,1,0).applyQuaternion(wq0);
 // 칼끝이 땅(모델 발바닥 + 6cm)을 뚫지 않게: 칼 길이(실측)로 칼끝 높이를 재고 모자라면 칼날을 들어 올린다(슬레이어 대검은 표보다 훨씬 길다).
 const yt=dirW(sp.dir).normalize(),wq=new T.Quaternion().setFromUnitVectors(y0,yt).multiply(wq0);
 setMount(s,wq0.clone().slerp(wq,w),grip);clearView(s,grip);if(!s.cfg.two)spread(s,grip,true);
 // 칼끝이 땅(발바닥 + 6cm)을 뚫지 않게: 실제 칼끝 높이를 재고 모자라면 손잡이 둘레로 칼끝을 들어 올린다(슬레이어 대검은 표 기준보다 훨씬 길다).
 const lift=()=>{let n=0;const tn=tipNode(s);if(tn)for(let it=0;it<3;it++){const tw=tn.getWorldPosition(new T.Vector3()),tl=model.worldToLocal(tw.clone());if(tl.y>=(on1406?.12:.09))break;
  const gl=model.worldToLocal(grip.clone()),v=tl.clone().sub(gl),L=v.length();if(!(L>1e-4))break;const want=Math.max(-1,Math.min(1,((on1406?.125:.095)-gl.y)/L)),cur=v.y/L;
  const axis=new T.Vector3(v.z,0,-v.x);if(axis.lengthSq()<1e-10)break;axis.normalize().applyQuaternion(mq);const ang=Math.asin(want)-Math.asin(Math.max(-1,Math.min(1,cur)));
  // 축 방향 부호: 칼끝이 위로 가게(작은 시험 회전으로 확인)
  const q1=new T.Quaternion().setFromAxisAngle(axis,ang),dW=tw.clone().sub(grip),up=dirW([0,1,0]);const sg=dW.clone().applyQuaternion(q1).dot(up)>=dW.dot(up)?1:-1;
  setMount(s,new T.Quaternion().setFromAxisAngle(axis,ang*sg).multiply(s.mount.getWorldQuaternion(new T.Quaternion())),grip);stats.groundLift=(stats.groundLift|0)+1;n++;}return n;};
 // 칼끝을 들어 올렸으면 두 조건을 다시 맞춘다(이미 맞으면 그대로). R1360: 들어 올린 프레임에만 — 시간으로 묶지 않은 두 번째 벌리기가 늘 돌면
 //  첫 벌리기(SPREAD_RATE)가 천천히 옮기던 쪽을 한 프레임에 뒤집어 칼이 60° 튐(헤드리스 r1356 yaw 200° 거두기 첫 프레임). 벌림이 칼끝을 다시 내렸으면 한 번 더 들어 올림.
 if(lift()>0&&!s.cfg.two){spread(s,grip);lift();}
 // ④ 슬레이어 왼손: 오른손 아래(칼자루 끝 쪽) 한 주먹
 // ④ 슬레이어 왼손: 두 손 동작은 칼자루 축 위 오른손 아래(칼자루 끝 쪽) 한 주먹, 한 손 찌르기(영상: 빈손을 뒤로 뻗어 균형)는 왼쪽 엉덩이 뒤로.
 let errL=null;if(s.L){const L=s.L,la=L.A.quaternion.clone(),lb=L.B.quaternion.clone();
  const bw=new T.Vector3(0,1,0).applyQuaternion(s.mount.getWorldQuaternion(new T.Quaternion())).normalize();
  const one=sp.one&&!s.cfg.two;// R1360: 슬레이어(두 손 대검)는 찌르기도 두 손으로 — 사용자 11-27 "확실하게 두손으로 대검을 쥐고서"
  const tgt=one?L.A.getWorldPosition(new T.Vector3()).add(dirW([.16,-.42,-.18]).multiplyScalar(scale)):R.B.localToWorld(R.palm.clone()).addScaledVector(bw,-.085*scale);// R1360: 두 주먹을 조금 더 붙여 쥠(뻗은 찌르기에서도 왼손이 닿게)
  errL=reachArm(L,tgt,dirW(one?[.8,-.3,.2]:[.6,-.5,-.4]));if(w<.999){L.A.quaternion.copy(la.slerp(L.A.quaternion,w));L.B.quaternion.copy(lb.slerp(L.B.quaternion,w));L.A.updateMatrixWorld(true);}}
 stats.posed++;stats.last[s.id]={beat:r.sync?{age:r.age,lead:r.lead}:null/* 누름 표를 따르는 중: 누른 뒤 지난 때와 닿을 때까지의 때(초) */,move:sp.move,idx,t:+r.t.toFixed(r.sync?5:3),w:+w.toFixed(3),err:+(err/scale).toFixed(4),errL:errL==null?null:+(errL/scale).toFixed(4)};
}
function run(scene,phase){
 if(!on){for(const id in cur)restore(cur[id]);return;}
 const api=window.__STORYWORLD_HWANDO3D_R1302__;if(!api?.inspect)return;if(phase==='pre')find(scene);
 let info=null;const now=typeof time==='number'?time:(typeof window.time==='number'?window.time:performance.now()/1000);
 for(const id in cur){const s=cur[id];if(s.cfg.phase!==phase||!s.group.visible||s.applied)continue;try{info=info||api.inspect();pose(s,api,info,now);stats.frames++;}catch(e){restore(s);fail(e);}}
}
// R1406 히트스톱 마무리: 모든 보정(R1309·R1320·R1348 …)이 끝난 그리기 직전 자세를 멈춤 첫 그림에서 기억했다가, 멈춤 동안 매번 그대로 덮는다.
//  (헤드리스 실측: 같은 게임 시각에 여러 번 그릴 때 뒤 보정이 칼을 다른 쪽으로 벌려 멈춤 중 칼끝이 1.0 튐.)
// R1406 칼끝 땅 지킴: 무릎을 굽혀 몸이 낮아진 만큼 뒤 보정(R1320 손목 등)이 칼끝을 땅 가까이 내릴 수 있다 → 모든 보정이 끝난 자리에서 한 번 더 손잡이 둘레로 들어 올린다.
function ground(s){const tn=tipNode(s),cam=host()?.camera;if(!tn||!s.gripLocal||!cam)return;s.model.updateMatrixWorld(true);const m=s.model,ty=()=>m.worldToLocal(tn.getWorldPosition(new T.Vector3())).y;if(ty()>=.025)return;
 // 손잡이 둘레로 가장 적게 돌려 칼끝을 올리되, 칼날~카메라 축·칼날~아래팔 각을 31° 넘게 지킨다(한 축만 쓰면 다른 기준이 깨짐 — 수평축 카메라 25°, 시선축 아래팔 22°, 헤드리스 실측).
 const c=cam.getWorldDirection(new T.Vector3()).normalize(),grip=s.mount.localToWorld(s.gripLocal.clone()),q0=s.mount.getWorldQuaternion(new T.Quaternion());
 const fa=s.R.B.localToWorld(s.R.palm.clone()).sub(s.R.B.getWorldPosition(new T.Vector3())).normalize(),ang=(a,b)=>Math.acos(Math.min(1,Math.abs(a.dot(b))))/DEG;
 const okAt=()=>{if(ty()<.03)return false;const d=tn.getWorldPosition(new T.Vector3()).sub(grip).normalize();return ang(d,c)>=31&&Math.acos(clamp(d.dot(fa),-1,1))/DEG>=31;};
 const AX=[];for(const x of [-1,0,1])for(const y of [-1,0,1])for(const z of [-1,0,1])if(x||y||z)AX.push(new T.Vector3(x,y,z).normalize());
 let best=null;for(let d=2;d<=40&&!best;d+=2)for(const a of AX){setMount(s,new T.Quaternion().setFromAxisAngle(a,d*DEG).multiply(q0),grip);if(okAt()){best={a,d};break;}}
 setMount(s,best?new T.Quaternion().setFromAxisAngle(best.a,best.d*DEG).multiply(q0):q0,grip);if(best)stats.ground=(stats.ground|0)+1;}
function finalize(){for(const id in cur){const s=cur[id];if(s.applied&&s.legs)try{ground(s);}catch(e){fail(e);}if(!s.applied||!s.holdK||s.go){s.fin=null;continue;}const nodes=s.bones;s.model.updateMatrixWorld(true);
 if(s.fin?.k===s.holdK){nodes.forEach((n,i)=>n.quaternion.copy(s.fin.q[i]));if(s.pelvis)s.pelvis.position.copy(s.fin.pp);s.model.updateMatrixWorld(true);
  // 무기 묶음은 부모(손 소켓 뼈)가 다른 보정에 따라 바뀌므로 모델 기준 자리 그대로 되돌린다.
  const M=new T.Matrix4().copy(s.mount.parent.matrixWorld).invert().multiply(s.model.matrixWorld).multiply(s.fin.mm),sc=new T.Vector3();M.decompose(s.mount.position,s.mount.quaternion,sc);s.mount.updateMatrixWorld(true);stats.freeze=(stats.freeze|0)+1;}
 else s.fin={k:s.holdK,q:nodes.map(n=>n.quaternion.clone()),pp:s.pelvis?.position.clone(),mm:new T.Matrix4().copy(s.model.matrixWorld).invert().multiply(s.mount.matrixWorld)};}}
function after(){for(const id in cur)try{restore(cur[id]);}catch(e){fail(e);}}
// 훅: R1309·R1313·R1320 이 이 장면에 먼저 붙은 뒤 바깥에서 감싼다 → 환도·EGO 는 그 보정들보다 먼저(pre), 슬레이어는 R1309 두 손 쥐기 뒤(post).
function ready(){for(const k of ['__STORYWORLD_SLAYER_BLADE_R1309__','__STORYWORLD_HERO_STANCE_R1320__']){const g=window[k];if(g?.inspect&&!(num(g.inspect().hooks,0)>stats.hooks))return false;}return true;}
function hook(){
 const r=host();if(!r||r.scene===hookedScene||!ready())return;T=r.T;const scene=r.scene,pb=scene.onBeforeRender,pa=scene.onAfterRender;
 // SW-0030. 공용 렌더 경계에서만 최종 접지. 검술 중이 아닌 영웅도 혼합 포즈가 완성된 뒤에 처리한다.
 const feet=window.__STORYWORLD_HERO_WALK3D_R1310__;
 let applied=null;
 scene.onBeforeRender=function(...a){
  try{run(scene,'pre');}catch(e){fail(e);}
  try{pb?.apply(this,a);}finally{
   try{run(scene,'post');}catch(e){fail(e);}
   try{if(on1406)finalize();}catch(e){fail(e);}
   try{applied=feet?.ground?.(scene);}catch(e){fail(e);}
  }
 };
 scene.onAfterRender=function(...a){try{pa?.apply(this,a);}finally{
  try{feet?.restoreGround?.(applied);}finally{applied=null;after();}
 }};
 hookedScene=scene;stats.hooks++;
}
setInterval(()=>{try{hook();}catch(e){fail(e);}},400);
// R1360: 지금 이 영웅이 '빠른 베기' 구간(strike-CUT ~ strike)인가 — R1320 칼날 화면 보정이 이 구간에서만 원래 칼 움직임을 늦추지 않고 따라간다
//  (나머지 — 검술이 섞여 드는 첫 순간·거두기 — 는 예전처럼 720°/s 로 이어 칼 튐을 막는다, R1351·R1356).
const EDGE=.03,curT={};
function cutW(id){const L=curT[id];if(!on||!on360||!L)return 0;const mv=MOVES[L.idx];if(!mv)return 0;const A=Math.max(.05,mv.strike-CUT),t=L.t;
 const B=mv.strike+HOLD+.03;// 멈춤(HOLD)까지 풀어 둔 채 — 벤 자리에서 칼이 보정으로 움직이지 않게, 거두기 시작에 서서히 되돌림(R1320 화면 보정 몫)
 if(t<A||t>B+EDGE*2)return 0;if(t<A+EDGE)return smooth(A,A+EDGE,t);if(t>B)return 1-smooth(B,B+EDGE*2,t);return 1;}
// R1360: 벌림(spread·clearView) 쪽 무게 — 빠른 베기 동안만 풀고, 베기 끝 한 프레임 전(strike-.04~strike-.005)에 되돌려
//  멈춤 자세는 칼날이 카메라 축·아래팔과 벌어진 채 멈춘다. 들어가고 나오는 섞임 모두 빠른 구간(70ms) 안에서 끝냄(사용자 결정 11-27).
function spreadW(id){const L=curT[id];if(!on||!on360||!L)return 0;const mv=MOVES[L.idx];if(!mv)return 0;const A=Math.max(.05,mv.strike-CUT),t=L.t,B=mv.strike-.04,E=mv.strike-.005;
 if(t<A||t>=E)return 0;if(t<A+EDGE)return smooth(A,A+EDGE,t);if(t>B)return 1-smooth(B,E,t);return 1;}
function cutting(id){const L=stats.last[id];if(!on||!on360||!L||!(L.w>0)||!L.move)return false;const mv=MOVES[L.idx];if(!mv)return false;const A=Math.max(.05,mv.strike-CUT);return L.t>=A-.01&&L.t<mv.strike-.005;}// 벤 순간(strike, 타격 멈춤 프레임 포함)부터는 빠른 구간이 아님 — 멈춤 자세는 원래 칼(벌림 포함) 그대로
// R1360: 빠른 베기 구간(strike-CUT ~ strike, 약 70ms) — 사용자 결정 카드(11-27 15:42Z '베기 70ms 동안만 허용')대로 이 구간만 칼날이 팔·카메라 축 가까이 지나도 됨(검사용)
// R1360: 벤 뒤 멈춤(strike ~ strike+HOLD) — R1320 이 이 동안 칼을 보정 얹은 자리에 그대로 둔다
function holding(id){const L=stats.last[id];if(!on||!on360||!L||!(L.w>0)||!L.move)return false;const mv=MOVES[L.idx];if(!mv)return false;return L.t>=mv.strike-.005&&L.t<=mv.strike+HOLD+.005;}
function snapWindow(id){const L=stats.last[id];if(!on||!on360||!L||!(L.w>0)||!L.move)return false;const mv=MOVES[L.idx];if(!mv)return false;const A=Math.max(.05,mv.strike-CUT);return L.t>=A-.005&&L.t<mv.strike-.005;}
window.__STORYWORLD_SWORD_COMBO_R1347__=Object.freeze({revision:REV,on:()=>on,cutting,cutWeight:cutW,snapWindow,holding,
 set:v=>{on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}if(!on)after();return on;},heroes:()=>Object.keys(HEROES),
 moves:()=>MOVES.map(m=>({id:m.id,name:m.name,video:m.video})),current:id=>combo[id]?{...combo[id],move:MOVES[combo[id].idx].id}:null,
 // 검사·GIF 용: 공격 중일 때 동작 번호·진행도를 고정(null 이면 원래대로). 새로고침하면 사라진다.
 preview:(idx,t)=>{forced=idx==null?null:{idx:clamp(Math.trunc(num(idx,0)),0,MOVES.length-1),t:clamp(num(t,0),0,1)};return forced;},
 pure:Object.freeze({MOVES,sample,body,nextMove,tracker,warp,CUT,HOLD,CHAMBER,STEP,rest:id=>REST[id]?JSON.parse(JSON.stringify(REST[id])):null}),
 inspect:()=>({...stats,on,lastError,active:Object.keys(cur)})});
})();
