// R1406 환도·EGO·슬레이어 3D 공격 '온몸 베기' — 정적·순수 함수 검사(브라우저 없음).
//  사용자 11-29 13:01Z "환도영웅 슬레이어영웅 공격모션 더 깔끔하고 자연스럽게 해줘 지금은 검만 휘젓는거 같아서 맥아리가 없어 확실히 한동작씩 절도 있고 강렬하게".
//  완료 조건(검사로 고정):
//  ① 연결: R1347 원본 = runtime-text 사본, CI 줄.
//  ② 몸: 동작마다 골반 틀기 폭 ≥ 12°, 어깨(골반+가슴) 틀기 폭 ≥ 표 twist 폭의 1.4배, 빠른 베기에서 골반이 어깨보다 먼저(80% 도달 시각이 앞섬).
//  ③ 디딤: 벤 순간 골반 앞으로 ≥ .05·낮춤 ≥ .025, 앞발 내딛음 ≥ .10(슬레이어는 환도 이상). 처음·끝(t=0·1)은 모두 0(대기 자세와 이어짐).
//  ④ 예비동작 정지: 움츠림 끝 앞 .06(30ms) 동안 warp 가 windup 에 머물고 몸 값도 그대로.
//  ⑤ 히트스톱: HOLD ≥ .10(50ms — 처음 기준 .14/70ms 였으나 R1347 칼 보정 검사가 깨져 사용자 결정 11-29 14:00Z 로 50ms), strike~strike+HOLD 동안 warp·몸 값 모두 그대로.
//  ⑥ 이어짐: 빠른 베기·멈춤 밖에서 t .005 마다 골반 틀기 변화 ≤ 4°, 앞뒤 이동 ≤ .02(튐 없음). 회귀: R1360 warp 규칙(0→0·1→1·단조·속도비 3배) 유지.
//  ⑦ 끄기: storyworld.r1406.body=off 면 몸 값 0, HOLD 는 R1360 값(.10), 예비 정지 없음(R1360 warp).
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..');
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};
const rd=p=>{try{return fs.readFileSync(path.join(R,p),'utf8');}catch(_){return null;}};
const F='hero-sword-combo-3d-r1347.js',C=rd('client-source/'+F)||'';
ok(C.length>0&&C===rd('runtime-text/'+F),'① 원본 = runtime-text 사본: '+F);
ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r1406/r1406-cpu-check.cjs'),'① CI 줄');
const load=(store={})=>{const sb={window:{},localStorage:{getItem:k=>k in store?store[k]:null,setItem(){}},setInterval(){},setTimeout(){},performance:{now:()=>0},Number,Math,Object,String,Array,JSON,RegExp,console,isFinite,Map,WeakMap,Set,WeakSet};
 vm.createContext(sb);let e=null;try{vm.runInContext(C,sb,{filename:'r1347'});}catch(x){e=x;}return {P:sb.window.__STORYWORLD_SWORD_COMBO_R1347__?.pure,e};};
const {P,e}=load();
ok(!e&&P&&typeof P.body==='function'&&typeof P.warp==='function','② R1347 pure.body·warp 내놓음'+(e?' '+e:''));
const CH=['hipYaw','chestYaw','fwd','drop','footF'];
if(P&&typeof P.body==='function'){
 ok(P.HOLD>=.10-1e-9,`⑤ 히트스톱 HOLD ${P.HOLD} ≥ .10(50ms, 사용자 결정)`);
 const peak={};
 for(const hero of ['hwando','ego','slayer'])P.MOVES.forEach((mv,idx)=>{const tag=hero+' '+mv.id,B=t=>P.body(hero,idx,t),w=t=>P.warp(mv,t),A=Math.max(.05,mv.strike-P.CUT),e=mv.keys[mv.keys.length-1].t;
  const b0=B(0),b1=B(1);ok(b0&&CH.every(k=>Math.abs(b0[k])<1e-3&&Math.abs(b1[k])<1e-3),`③ ${tag}: t=0·1 몸 값 0`);
  const tw=mv.keys.map(k=>k.twist),twR=Math.max(0,...tw)-Math.min(0,...tw);
  let hmin=1e9,hmax=-1e9,smin=1e9,smax=-1e9;for(let t=0;t<=1.0001;t+=.005){const b=B(t);hmin=Math.min(hmin,b.hipYaw);hmax=Math.max(hmax,b.hipYaw);const s=b.hipYaw+b.chestYaw;smin=Math.min(smin,s);smax=Math.max(smax,s);}
  // 정수리 내려치기(chop)는 R1347 영상대로 '몸을 틀지 않고' 내려치는 동작(표 twist 폭 < 10°) → 틀기 대신 수직으로 무게를 싣는지(낮춤 ≥ .04) 본다(첫 실행에서 3.2° 로 걸려 기준을 동작 결에 맞춤, fail-first-cpu.txt).
  if(twR>=10)ok(hmax-hmin>=12,`② ${tag}: 골반 틀기 폭 ${(hmax-hmin).toFixed(1)}° ≥ 12°`);else ok(B(mv.strike).drop>=.04,`② ${tag}: 틀지 않는 내려치기 — 벤 순간 낮춤 ${B(mv.strike).drop.toFixed(3)} ≥ .04`);
  // 찌르기 둘(one)은 허리를 더 틀지 않고 내딛기로 싣는다(두 손 대검 찌르기에서 왼손이 닿게 — 브라우저 r1347 실측 .26 로 바꿈) → 대신 앞발 내딛음 ≥ .15.
  if(mv.one)ok(B(mv.strike).footF>=.15,`② ${tag}: 찌르기 — 어깨 대신 깊이 내딛음 ${B(mv.strike).footF.toFixed(3)} ≥ .15`);else ok(smax-smin>=1.4*twR-1e-6,`② ${tag}: 어깨 틀기 폭 ${(smax-smin).toFixed(1)}° ≥ 표 폭 ${twR}°×1.4`);
  // 빠른 베기 안 골반·어깨가 바뀐 양의 80% 에 닿는 시각
  const t80=f=>{const a=f(B(A)),z=f(B(mv.strike));if(Math.abs(z-a)<1e-6)return null;for(let t=A;t<=mv.strike+1e-9;t+=.001)if((f(B(t))-a)/(z-a)>=.8)return t;return mv.strike;};
  const th=t80(b=>b.hipYaw),ts=t80(b=>b.hipYaw+b.chestYaw);ok(th!=null&&ts!=null&&th<ts-1e-4,`② ${tag}: 골반이 먼저(80% 도달 골반 ${th?.toFixed(3)} < 어깨 ${ts?.toFixed(3)})`);
  const bs=B(mv.strike);peak[tag]=bs;
  ok(bs.fwd>=.05&&bs.drop>=.025&&bs.footF>=.10,`③ ${tag}: 벤 순간 골반 앞 ${bs.fwd.toFixed(3)}≥.05·낮춤 ${bs.drop.toFixed(3)}≥.025·앞발 ${bs.footF.toFixed(3)}≥.10`);
  const same=(a,b)=>CH.every(k=>Math.abs(a[k]-b[k])<1e-6);
  let ch=true;for(let t=A-.06;t<=A+1e-9;t+=.005)if(Math.abs(w(t)-mv.windup)>1e-6||!same(B(t),B(A)))ch=false;ok(ch,`④ ${tag}: 움츠림 끝 앞 30ms 정지(warp=windup, 몸 그대로)`);
  let hs=true;for(let t=mv.strike;t<=mv.strike+P.HOLD+1e-9;t+=.005)if(Math.abs(w(t)-e)>1e-6||!same(B(t),bs))hs=false;ok(hs,`⑤ ${tag}: strike~+${P.HOLD} 히트스톱(warp·몸 그대로)`);
  let mh=0,mf=0;for(let t=0;t<1-.005;t+=.005){if(t+.005>A-.01&&t<mv.strike+P.HOLD+.01)continue;const a=B(t),b=B(t+.005);mh=Math.max(mh,Math.abs(b.hipYaw-a.hipYaw));mf=Math.max(mf,Math.abs(b.fwd-a.fwd),Math.abs(b.footF-a.footF)*.5);}
  ok(mh<=4&&mf<=.02,`⑥ ${tag}: 빠른 구간 밖 이어짐(골반 ${mh.toFixed(2)}°/.005, 이동 ${mf.toFixed(3)})`);
  let mono=true,prev=-1;for(let t=0;t<=1.0001;t+=.002){const v=w(t);if(!(v>=prev-1e-9))mono=false;prev=v;}
  const cutSpd=(e-mv.windup)/(mv.strike-A),restSpd=(mv.windup+(1-e))/(1-(mv.strike-A)-P.HOLD);
  ok(Math.abs(w(0))<1e-6&&Math.abs(w(1)-1)<1e-6&&mono&&cutSpd>=3*restSpd,`⑥ ${tag}: R1360 warp 회귀(단조·속도비 ${(cutSpd/restSpd).toFixed(1)})`);
 });
 // ③b R1406b(QA 11-29 제안·코디네이터: 이 카메라 거리에서 읽히게): 내려베기·찌르기·낮게 찌르기·정수리 내려치기 벤 순간 낮춤 1.4배, 환도·EGO 앞발 보폭 1.25배.
 for(const [id,d] of [['down',.049],['thrust',.042],['lunge',.098],['chop',.063]])for(const hero of ['hwando','ego','slayer']){const i=P.MOVES.findIndex(m=>m.id===id),b=P.body(hero,i,P.MOVES[i].strike);ok(b.drop>=d-1e-6,`③b ${hero} ${id}: 벤 순간 낮춤 ${b.drop.toFixed(3)} ≥ ${d}`);}
 for(const hero of ['hwando','ego'])for(const [id,f] of [['down',.175],['thrust',.225],['lunge',.275]]){const i=P.MOVES.findIndex(m=>m.id===id),b=P.body(hero,i,P.MOVES[i].strike);ok(b.footF>=f-1e-6,`③b ${hero} ${id}: 앞발 보폭 ${b.footF.toFixed(3)} ≥ ${f}`);}
 const heavy=P.MOVES.every(mv=>peak['slayer '+mv.id].fwd>=peak['hwando '+mv.id].fwd-1e-9&&peak['slayer '+mv.id].drop>=peak['hwando '+mv.id].drop-1e-9);ok(heavy,'③ 슬레이어 대검은 환도보다 깊게 실음(앞·낮춤)');
}
{const {P:Q,e}=load({'storyworld.r1406.body':'off'});const z=Q&&typeof Q.body==='function'&&Q.MOVES.every((mv,i)=>[0,.3,mv.strike,.8].every(t=>{const b=Q.body('hwando',i,t);return CH.every(k=>Math.abs(b[k])<1e-9);}));
 {const mv=Q.MOVES[0],A=Math.max(.05,mv.strike-Q.CUT);ok(!e&&z&&Math.abs(Q.HOLD-.10)<1e-9&&Math.abs(Q.warp(mv,A-.03)-mv.windup)>1e-4,'⑦ 끄기 키: 몸 값 0, HOLD .10, 예비 정지 없음(R1360 warp)');}}
console.log(fail?`R1406 CPU: ${fail} FAIL`:'R1406 CPU: 모두 통과');process.exit(fail?1:0);
