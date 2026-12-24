// R1503 무한의 탑 완전 3D 보스·영웅 모션 개선(사용자 2026-12-20 "무한의탑 보스와 영웅 특히 3디 모션개선").
//  개선 전 실측(헤드리스, qa/r1503): 영웅 3D 모델은 클립이 Idle·Walk·Attack 셋뿐이라 기본 공격 1·2·3타·Q·W·E·R 가 뼈 자세까지 똑같았고,
//  S 블링크·피격에는 몸 반응이 거의 없었으며, 쓰러질 때는 세계 X 축으로 넘어가 바라보던 방향과 상관없이 옆·앞으로도 쓰러졌다.
//  보스 50종은 휘두르기 클립을 늘 1.15배로 틀어 클립의 '가장 빠른 순간(타격)'이 피해 시점(예고 끝)과 최대 약 .4초 어긋났고,
//  attack2 가 없는 보스는 내려찍기가 휘두르기와 같은 동작, 걷기 클립은 이동 속도와 상관없이 1배(발 미끄러짐), 작은 피격엔 반응이 없었다.
//  이 파일은 클립 위에 '겹침 자세'를 얹는다(몸통 래퍼 기울기·비틀기·높이·내딛기 + 영웅 가슴 비틀기). 판정·피해·사거리·쿨타임은 그대로.
//   · 영웅: 연타 1 내려베기·2 올려베기(허리 반대)·3 내딛어 찌르기 / 원거리는 좌우 번갈아 반동, 기술마다 몸짓(Q 들어 내려치기·돌진·회전 한 바퀴·
//     물결 베기·관통 반동·부채 쏘기·화살비 젖힘·EGO 뛰어 내려찍기), S 블링크 = 앞구르기, 피격 젖힘, 공명 방어 웅크림, 걷기 앞 숙임·돌 때 기울기,
//     쓰러짐은 바라보던 쪽 앞으로 고꾸라짐(래퍼 회전 순서 YXZ — 예전엔 세계 X 축이라 방향이 제멋대로, 뒤로 넘어지면 등 뒤 카메라 쪽이라 안 보임).
//   · 보스: 패턴 클립 배속 = 클립 타격 순간 ÷ 예고 시간(불러올 때 뼈 끝 속도로 타격 순간을 잼), 내려찍기 = 예고 동안 들어 올렸다 찍기,
//     휘두르기 = 젖혔다 풀기, 시전 = 젖힘, 걷기 배율 = 속도 × 클립 길이 ÷ 보폭(키 1배), 모든 피격에 작은 반동.
//  탑 파일(tower-full3d-r1487.js)이 window.__STORYWORLD_TOWER_MOTION_R1503__ 가 있을 때만 부른다(없으면 예전 그대로).
//  끄기: localStorage storyworld.r1503.motion=off
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TOWER_MOTION_R1503__)return;
const REV='R1503b-tower-motion-2',KEY='storyworld.r1503.motion';
const fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),fz=Object.freeze,TAU=Math.PI*2;
const ZERO=fz({pitch:0,roll:0,twist:0,y:0,fwd:0,spine:0}),FIELDS=Object.keys(ZERO);
const SPEED=fz({min:.55,max:2.6,walkMin:.6,walkMax:2.2,stride:1.0,walkTsMax:2.4,kMax:1.8,glide:.05,atkMax:2.4});
const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
// 열쇠 칸 [[시각, {필드}], …] 사이를 부드럽게 잇는다. 처음·끝 칸 밖은 0.
function evalKeys(keys,t){const o={...ZERO};if(!(fin(t)&&t>=0)||!keys.length||t>=keys[keys.length-1][0])return o;
 for(let i=1;i<keys.length;i++){const [ta,a]=keys[i-1],[tb,b]=keys[i];if(t>tb)continue;const s=smooth(tb>ta?(t-ta)/(tb-ta):1);for(const f of FIELDS)o[f]=(a[f]||0)+((b[f]||0)-(a[f]||0))*s;return o;}return o;}
// 영웅 몸짓 표(시각 = 초, 각 = 라디안, y·fwd = m). pitch + = 앞으로 숙임, spine + = 가슴을 왼쪽으로 틂.
const HERO={
 melee:{
  combo1:[[0,{}],[.1,{spine:-.3,pitch:-.05}],[.2,{spine:.35,pitch:.14,roll:.05}],[.42,{}]],// 내려베기: 오른쪽으로 젖혔다 왼쪽 아래로
  combo2:[[0,{}],[.1,{spine:.35,pitch:.12,y:-.06}],[.2,{spine:-.4,pitch:-.1,roll:-.1,y:.05}],[.42,{}]],// 올려베기: 낮게 숙였다 반대로 쳐 올림
  combo3:[[0,{}],[.12,{pitch:-.15,fwd:-.08,spine:-.2}],[.22,{pitch:.4,fwd:.38,y:-.12,spine:.1}],[.5,{}]]},// 마무리: 당겼다 내딛어 찌르기
 ranged:{
  combo1:[[0,{}],[.05,{pitch:-.2,fwd:-.1,spine:.18}],[.3,{}]],
  combo2:[[0,{}],[.05,{pitch:-.2,fwd:-.1,spine:-.18,roll:.08}],[.3,{}]],
  combo3:[[0,{}],[.06,{pitch:-.3,fwd:-.16,y:.03}],[.36,{}]]},
 q:[[0,{}],[.15,{pitch:-.3,y:.12,spine:-.15}],[.28,{pitch:.5,y:-.18,fwd:.25}],[.6,{}]],
 dash:[[0,{}],[.06,{pitch:.45,fwd:.3,y:-.1}],[.25,{pitch:.35,fwd:.2}],[.45,{}]],
 wave:[[0,{}],[.12,{spine:-.45,pitch:-.08,roll:.12}],[.24,{spine:.5,pitch:.2,roll:-.12,fwd:.15}],[.5,{}]],
 pierce:[[0,{}],[.1,{pitch:-.12,fwd:.05}],[.16,{pitch:-.35,fwd:-.22,y:.02}],[.5,{}]],
 fan:[[0,{}],[.1,{spine:-.4}],[.2,{spine:.4,pitch:-.15,fwd:-.1}],[.45,{}]],
 rain:[[0,{}],[.15,{pitch:-.4,y:.08,spine:.1}],[.35,{pitch:-.3}],[.6,{}]],
 ego:[[0,{}],[.1,{y:-.15,pitch:.2}],[.3,{y:.6,pitch:-.15}],[.45,{y:.1,pitch:.45,fwd:.2}],[.55,{y:-.15,pitch:.35}],[.85,{}]],
 hurt:[[0,{}],[.05,{pitch:-.26,fwd:-.06,roll:.08}],[.35,{}]],
 parry:[[0,{}],[.04,{pitch:.12,y:-.05}],[.25,{}]]};
const ROLL_T=.28,SPIN_T=.4,WHIRL=[0,.32,.66,1.02];
// 보스 몸짓(예고 시간 w 기준). y·fwd = 키에 대한 비율.
const BOSS={
 swing:w=>[[0,{}],[w*.85,{twist:-.3,pitch:-.05}],[w+.1,{twist:.28,pitch:.14}],[w+.55,{}]],
 slam:w=>[[0,{}],[w*.8,{y:.07,pitch:-.2}],[w,{y:.075,pitch:-.22}],[w+.08,{y:-.03,pitch:.22,fwd:.03}],[w+.6,{}]],
 cast:w=>[[0,{}],[w*.9,{pitch:-.16,y:.03}],[w+.1,{pitch:.1}],[w+.5,{}]],
 hit:[[0,{}],[.04,{pitch:-.12}],[.3,{}]]};
function overlay(role,ev,t,o){o=o||{};if(!(fin(t)&&t>=0))return {...ZERO};
 if(role==='boss'){const w=fin(o.wind)&&o.wind>0?o.wind:.6;if(ev==='hit'){const r=evalKeys(BOSS.hit,t),k=o.big?1.7:1;for(const f of FIELDS)r[f]*=k;return r;}
  const f=BOSS[ev==='meteor'||ev==='volley'?'cast':ev];return typeof f==='function'?evalKeys(f(w),t):{...ZERO};}
 if(ev==='dodge'){const r={...ZERO};if(t<ROLL_T){const u=t/ROLL_T;r.pitch=TAU*smooth(u);r.y=.12*Math.sin(Math.PI*u);r.fwd=0;}return r;}
 if(ev==='backstep'){const r={...ZERO};if(t<ROLL_T){const u=t/ROLL_T,b=Math.sin(Math.PI*u);r.pitch=-.42*b;r.y=.12*b;}return r;}/* R1511b: 멈춘 회피 = 보스를 본 채 뒤로 뛰어 물러남(상체 뒤로 젖힘·작게 뜀), 앞구르기 아님 */
 if(ev==='spin'){const r={...ZERO};if(t<SPIN_T){const u=t/SPIN_T;r.twist=TAU*smooth(u);r.pitch=.12*Math.sin(Math.PI*u);r.y=-.06*Math.sin(Math.PI*u);}return r;}
 if(ev==='whirl'){const r={...ZERO},K=WHIRL,end=K[3];if(t<end){const k=t<K[1]?0:t<K[2]?1:2,u=(t-K[k])/(K[k+1]-K[k]);r.twist=TAU*(k+(k===0?u*(.7+.3*u):k===2?u*(1.3-.3*u):u));const b=Math.sin(Math.PI*t/end);r.pitch=.14*b;r.y=-.07*b;}return r;}/* R1813: 슬레이어 R — 검기가 나가는 세 순간마다 정면을 지나며 세 바퀴 */
 if(/^combo[123]$/.test(ev))return evalKeys(HERO[o.kind==='ranged'?'ranged':'melee'][ev],t);
 const k=HERO[ev];return Array.isArray(k)?evalKeys(k,t):{...ZERO};}
// 이어지는 자세(방어·걷기·쓰러짐)
function hold(role,s){s=s||{};const r={...ZERO};
 if(role==='hero'){if(s.dead){const u=clamp((fin(s.deadT)?s.deadT:0)/.5,0,1);r.pitch=Math.PI/2*(u<1?1-Math.pow(1-u,3):1);return r;}/* 앞으로 고꾸라짐 — 3인칭 카메라가 등 뒤라 뒤로 넘어지면 카메라 쪽으로 쓰러져 안 보였음(R1503 촬영) */
  if(s.guard){r.y-=.1;r.pitch+=.14;}
  if(s.moving){const sp=fin(s.speed)?s.speed:0;r.pitch+=.08*clamp(sp/5,0,1.4);if(fin(s.yawRate))r.roll+=clamp(-s.yawRate*.04,-.14,.14);}
  return r;}
 if(s.moving)r.pitch+=.06;return r;}
const add=(a,b)=>{for(const f of FIELDS)a[f]+=b[f];return a;};
// 타격 순간: 칸마다 뼈 움직임 크기(curve[i] = i→i+1 사이) 중 가장 큰 칸. 가장자리 10%(돌아오는 고리)는 뺀다.
function peakFrac(curve){if(!Array.isArray(curve)||curve.length<5)return null;const N=curve.length,a=Math.floor(N*.1),b=Math.ceil(N*.9);let k=-1,m=1e-6;
 for(let i=a;i<b;i++)if(fin(curve[i])&&curve[i]>m){m=curve[i];k=i;}return k<0?null:(k+.5)/N;}
function strikeSpeed(peak,dur,wind){if(!(fin(peak)&&peak>0&&fin(dur)&&dur>0&&fin(wind)&&wind>0))return 1;return clamp(peak*dur/wind,SPEED.min,SPEED.max);}
function walkScale(sp,h,dur){if(!(fin(sp)&&sp>0&&fin(h)&&h>0&&fin(dur)&&dur>0))return 1;return clamp(sp*dur/(SPEED.stride*h),SPEED.walkMin,SPEED.walkMax);}
// R1503b 걷기 발 맞춤. T = 한 주기 발 자리 [[x,y,z]…](모델 공간, m), dur = 클립 길이. 디딘 칸(높이 아래 30%) 사이 수평 빠르기 평균 = 클립 1배일 때 발이 몸을 미는 빠르기.
function footSpeed(T,dur){if(!Array.isArray(T)||T.length<5||!(fin(dur)&&dur>0))return null;const ys=T.map(v=>v[1]),lo=Math.min(...ys),hi=Math.max(...ys),cut=lo+(hi-lo)*.3,dt=dur/(T.length-1);
 let s=0,n=0,span=0;for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i];span=Math.max(span,Math.hypot(b[0]-T[0][0],b[2]-T[0][2]));if(a[1]<=cut+1e-9&&b[1]<=cut+1e-9){s+=Math.hypot(b[0]-a[0],b[2]-a[2])/dt;n++;}}
 return span<1e-3||!n?null:s/n;}
// 배속(ts)·다리 휘두름 키움(k): ts×k×v0 = 이동 속도. 영웅은 원래 보폭이 넉넉해 k=1. 보폭이 키의 5% 아래(떠다니는 몸)는 미끄러지기(glide).
function walkPlan(o){o=o||{};const sp=o.sp,v0=o.v0;if(!(fin(sp)&&sp>0&&fin(v0)&&v0>0))return {ts:1,k:1};
 if(o.role==='boss'&&fin(o.stride)&&o.stride<SPEED.glide)return {ts:1,k:1,glide:true};const R=sp/v0;
 if(o.role!=='boss')return {ts:clamp(R,SPEED.walkMin,SPEED.walkTsMax),k:1};
 const k=clamp(Math.pow(R,.4),1,SPEED.kMax);return {ts:clamp(R/k,SPEED.walkMin,SPEED.walkTsMax),k};}
const warpAngle=(a,k)=>{let v=a*k;while(v>Math.PI)v-=TAU;while(v<-Math.PI)v+=TAU;return v;};
// 영웅 공격 클립: 타격 순간이 적중 시각(근접 .16·원거리 .1초)에 오게. 1배보다 느리게는 안 함.
function atkSpeed(peak,dur,hitT){if(!(fin(peak)&&peak>0&&fin(dur)&&dur>0&&fin(hitT)&&hitT>0))return null;return clamp(peak*dur/hitT,1,SPEED.atkMax);}
const ACTION_REACT=fz({hurt:1,parry:1,hit:1});
const pure=fz({ZERO,SPEED,HERO,BOSS,ROLL_T,SPIN_T,evalKeys,overlay,hold,peakFrac,strikeSpeed,walkScale,smooth,footSpeed,walkPlan,warpAngle,atkSpeed});

// ── 실행(탑 파일이 부름) ──
const off=()=>{try{return localStorage.getItem(KEY)==='off';}catch(_){return false;}};
const dbg={evs:[],bossWalk:null,strikes:[],peaks:{},errors:0,last:null};const PEAKS=new Map();
function samplePeaks(T,a,keys){const out={};try{const inner=a.inner,bones=[];inner.traverse(o=>{if(o.isBone||o.type==='Bone')bones.push(o);});if(!bones.length)return out;
  const m=new T.AnimationMixer(inner),v=new T.Vector3();
  for(const key of keys||['attack','attack2','cast']){const act=a.acts[key];if(!act)continue;const clip=act.getClip(),id=clip.uuid;if(PEAKS.has(id)){out[key]=PEAKS.get(id);continue;}
   const tmp=m.clipAction(clip);tmp.reset();tmp.play();const N=48,prev=[],curve=[];
   for(let i=0;i<=N;i++){m.setTime(clip.duration*i/N);inner.updateMatrixWorld(true);let mx=0;for(let j=0;j<bones.length;j++){bones[j].getWorldPosition(v);if(i){const p=prev[j];mx=Math.max(mx,Math.hypot(v.x-p[0],v.y-p[1],v.z-p[2]));}prev[j]=[v.x,v.y,v.z];}if(i)curve.push(mx);}
   tmp.stop();m.uncacheClip(clip);const r={peak:peakFrac(curve),dur:clip.duration,name:clip.name};PEAKS.set(id,r);out[key]=r;}
  m.stopAllAction();m.uncacheRoot(inner);}catch(e){dbg.errors++;dbg.last=String(e&&e.message||e);}return out;}
const LEG=/thigh|shin|calf|foot|toe|leg|knee/i,NOT_LEG=/arm|hand|finger|wing/i;
// 걷기 클립 재기: 발(이름 foot·toe·ankle, 없으면 shin 끝) 자리를 한 주기 따라가 v0·보폭, 다리 뼈 주기 평균 자세(보폭 키움 중심)
function sampleWalk(T,a,M){const out={v0:null,stride:null,center:null};try{const clip=a.acts.walk&&a.acts.walk.getClip();if(!clip||(a.acts.idle&&a.acts.idle.getClip()===clip))return out;
  const inner=a.inner,N=[];inner.traverse(x=>{if(x!==inner&&!x.isMesh)N.push(x);});const by=re=>N.filter(x=>re.test(x.name)&&!NOT_LEG.test(x.name));
  let F=by(/foot|toe|ankle/i).slice(0,2).map(x=>({x,tip:0}));if(F.length<2)F=by(/shin|calf|lowerleg/i).slice(0,2).map(x=>({x,tip:x.position.length()}));if(F.length<2)return out;
  const m=new T.AnimationMixer(inner),act=m.clipAction(clip);act.play();const S=48,P=F.map(()=>[]),inv=new T.Matrix4(),v=new T.Vector3();const sum=M.legs.map(()=>new T.Vector4());
  a.obj.updateMatrixWorld(true);inv.copy(a.obj.matrixWorld).invert();
  for(let i=0;i<=S;i++){m.setTime(clip.duration*i/S);inner.updateMatrixWorld(true);F.forEach((f,k)=>{v.set(0,f.tip,0);f.x.localToWorld(v);v.applyMatrix4(inv);P[k].push([v.x,v.y,v.z]);});
   if(i<S)M.legs.forEach((L,j)=>{const q=L.b.quaternion,s=sum[j],d=s.x*q.x+s.y*q.y+s.z*q.z+s.w*q.w<0?-1:1;s.x+=q.x*d;s.y+=q.y*d;s.z+=q.z*d;s.w+=q.w*d;});}
  act.stop();m.uncacheRoot(inner);const vs=P.map(L=>footSpeed(L,clip.duration)).filter(fin);out.v0=vs.length?vs.reduce((x,y)=>x+y,0)/vs.length:null;
  out.stride=Math.max(...P.map(L=>{const z=L.map(p=>p[2]);return Math.max(...z)-Math.min(...z);}))/M.h;out.center=sum.map(s=>new T.Quaternion(s.x,s.y,s.z,s.w).normalize());out.feet=F.map(f=>f.x.name);}catch(e){dbg.errors++;dbg.last=String(e&&e.message||e);}return out;}
const ACT={};
function prep(T,a,role,opt){if(!a||!T)return null;try{ACT[role]=typeof WeakRef==='function'?new WeakRef(a):{deref:()=>a};}catch(_){}const o=opt||{};const M={T,role,h:fin(o.h)?o.h:1.75,act:null,react:null,spineQ:null,mt:-1,peaks:{},legW:0,warpK:1};a.r1503=M;
 M.legs=[];a.inner.traverse(x=>{if(x!==a.inner&&!x.isMesh&&LEG.test(x.name)&&!NOT_LEG.test(x.name))M.legs.push({b:x,rest:x.quaternion.clone()});});
 const W=sampleWalk(T,a,M);M.v0=W.v0;M.stride=W.stride;M.legCenter=W.center;
 if(role==='hero'){M.spine=a.inner.getObjectByName('Spine_Chest')||null;if(M.spine)M.spineQ=M.spine.quaternion.clone();M.peaks=samplePeaks(T,a,['attack']);
  // 이동하며 공격할 때 다리만 걷기(위 몸은 공격 클립): 걷기 클립에서 다리 트랙만 뽑은 별도 믹서
  try{const wc=a.acts.walk&&a.acts.walk.getClip(),names=new Set(M.legs.map(L=>L.b.name));if(wc&&names.size){const tr=wc.tracks.filter(t=>names.has(t.name.split('.')[0]));if(tr.length){M.legMixer=new T.AnimationMixer(a.inner);M.legAct=M.legMixer.clipAction(new T.AnimationClip('r1503-legs',wc.duration,tr));M.legAct.play();}}}catch(e){dbg.errors++;dbg.last=String(e&&e.message||e);}
  dbg.heroPrep={v0:M.v0&&+M.v0.toFixed(3),stride:M.stride&&+M.stride.toFixed(3),legs:M.legs.length,legTracks:!!M.legAct,atk:M.peaks.attack||null,feet:W.feet||null};}
 else{M.peaks=samplePeaks(T,a);dbg.peaks={...M.peaks};dbg.bossPrep={v0:M.v0&&+M.v0.toFixed(3),stride:M.stride&&+M.stride.toFixed(3),legs:M.legs.length,feet:W.feet||null};}
 M.q1=new T.Quaternion();M.q2=new T.Quaternion();M.v1=new T.Vector3();M.e1=new T.Euler(0,0,0,'YXZ');return M;}
function ev(a,name,opt){const M=a&&a.r1503;if(!M||off())return;const o=opt||{};const e={name,t0:fin(o.t)?o.t:0,o};if(ACTION_REACT[name])M.react=e;else M.act=e;dbg.evs.push(M.role+':'+name+'@'+(+e.t0).toFixed(2));if(dbg.evs.length>12)dbg.evs.shift();}
function strike(a,key,wind){const M=a&&a.r1503;if(!M||off())return null;const p=M.peaks[key];if(!p||p.peak==null)return null;const s=strikeSpeed(p.peak,p.dur,wind);
 dbg.strikes.push({key,clip:p.name,peak:+p.peak.toFixed(3),dur:+p.dur.toFixed(3),wind:+(+wind).toFixed(3),speed:+s.toFixed(3)});if(dbg.strikes.length>8)dbg.strikes.shift();return s;}
function walk(a,sp,h){const M=a&&a.r1503;if(!M||off()||!a.acts.walk||a.cur!==a.acts.walk){if(M)M.warpK=1;return null;}const d=a.acts.walk.getClip().duration;
 const v0m=fin(M.v0)&&M.v0>0?M.v0*(fin(h)&&h>0?h/M.h:1):null;let plan;if(v0m)plan=walkPlan({sp,v0:v0m,role:M.role,stride:M.stride});else plan={ts:M.role==='boss'?walkScale(sp,h,d):null,k:1,fallback:true};
 if(plan.ts==null)return null;a.acts.walk.timeScale=plan.ts;M.warpK=plan.k;M.walkTs=plan.ts;
 const rec={ts:+a.acts.walk.timeScale.toFixed(4),want:+plan.ts.toFixed(4),k:+plan.k.toFixed(3),v0m:v0m&&+v0m.toFixed(3),cover:v0m&&sp>0?+(plan.ts*plan.k*v0m/sp).toFixed(3):null,glide:!!plan.glide,fallback:!!plan.fallback,sp:+(+sp).toFixed(3),h:+(+h).toFixed(3),dur:+d.toFixed(3)};
 if(M.role==='boss')dbg.bossWalk=rec;else dbg.heroWalk=rec;return plan.ts;}
function atk(a,hitT){const M=a&&a.r1503;if(!M||off())return null;const p=M.peaks.attack;if(!p||p.peak==null)return null;const s=atkSpeed(p.peak,p.dur,hitT);dbg.heroAtk={peak:+p.peak.toFixed(3),dur:+p.dur.toFixed(3),hitT,speed:s&&+s.toFixed(3)};return s;}
// 다리 뼈를 걷기 주기 평균 자세(center) 둘레로 k 배 더 휘두름(보폭 늘리기)
function applyWarp(M,k){if(!M.legCenter||!(k>1.001))return;const q=M.q1;M.legs.forEach((L,j)=>{const c=M.legCenter[j];if(!c)return;q.copy(c).invert().multiply(L.b.quaternion);if(q.w<0){q.x=-q.x;q.y=-q.y;q.z=-q.z;q.w=-q.w;}
  const ang=2*Math.acos(clamp(q.w,-1,1));if(ang<1e-5)return;const sn=Math.sin(ang/2),ax=M.v1.set(q.x/sn,q.y/sn,q.z/sn);q.setFromAxisAngle(ax,warpAngle(ang,k));L.b.quaternion.copy(c).multiply(q);});}
// 검사용 모의 걷기: 실제 걷기 클립·실제 다리 키움으로 한 주기를 촘촘히(96칸) 돌려, 몸이 sp 로 나아갈 때 디딘 발의 세계 빠르기 ÷ sp(미끄러짐 비율).
//  헤드리스는 한 프레임 게임 시간이 길어 디딤 구간을 못 잡으므로 이 모의로 잰다. o.ts·o.k 를 주면 그 값(예: 개선 전 공식)으로 잰다.
function simSlip(role,o){o=o||{};const a=ACT[role]&&ACT[role].deref&&ACT[role].deref();const M=a&&a.r1503;if(!M||!a.acts.walk)return null;const rec=role==='boss'?dbg.bossWalk:dbg.heroWalk;if(!rec)return null;
 const T=M.T,clip=a.acts.walk.getClip(),sp=fin(o.sp)?o.sp:rec.sp,h=fin(o.h)?o.h:rec.h,sc=h/M.h,ts=fin(o.ts)?o.ts:rec.ts,k=fin(o.k)?o.k:rec.k;if(!(sp>0&&ts>0))return null;
 const inner=a.inner,N=[];inner.traverse(x=>{if(x!==inner&&!x.isMesh)N.push(x);});const by=re=>N.filter(x=>re.test(x.name)&&!NOT_LEG.test(x.name));
 let F=by(/foot|toe|ankle/i).slice(0,2).map(x=>({x,tip:0}));if(F.length<2)F=by(/shin|calf|lowerleg/i).slice(0,2).map(x=>({x,tip:x.position.length()}));if(F.length<2)return null;
 const saved=[];inner.traverse(x=>saved.push([x,x.quaternion.clone(),x.position.clone()]));const m=new T.AnimationMixer(inner),act=m.clipAction(clip);act.play();
 const S=96,cyc=clip.duration/ts,inv=new T.Matrix4(),v=new T.Vector3(),P=F.map(()=>[]);const ob=a.obj,op=ob.position.clone(),oq=ob.quaternion.clone(),os=ob.scale.clone();
 try{ob.position.set(0,0,0);ob.quaternion.identity();ob.scale.set(1,1,1);ob.updateMatrixWorld(true);inv.copy(ob.matrixWorld).invert();
  for(let i=0;i<=S;i++){const t=cyc*i/S;m.setTime(clip.duration*i/S);applyWarp(M,k);inner.updateMatrixWorld(true);F.forEach((f,j)=>{v.set(0,f.tip,0);f.x.localToWorld(v);v.applyMatrix4(inv);P[j].push([v.x*sc,v.y*sc,v.z*sc+sp*t]);});}}
 finally{act.stop();m.uncacheRoot(inner);for(const [x,q,p] of saved){x.quaternion.copy(q);x.position.copy(p);}ob.position.copy(op);ob.quaternion.copy(oq);ob.scale.copy(os);ob.updateMatrixWorld(true);}
 // 몸 앞 방향이 +Z 인지 -Z 인지 모름 → 둘 다 재서 작은 쪽(디딘 발이 실제로 멈추는 쪽)
 const slipOf=sgn=>{let s=0,n=0;for(const L of P){const ys=L.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),cut=lo+(hi-lo)*.3,dt=cyc/S;for(let i=1;i<L.length;i++){const A=L[i-1],B=L[i];if(A[1]<=cut&&B[1]<=cut){const dz=(B[2]-A[2])-sp*dt+sgn*sp*dt;s+=Math.hypot(B[0]-A[0],dz)/dt;n++;}}}return n?s/n/sp:null;};
 const r1=slipOf(1),r2=slipOf(-1);return {slip:+Math.min(r1,r2).toFixed(3),ts:+ts.toFixed(3),k:+k.toFixed(3),sp,h:+h.toFixed(3)};}
// 믹서가 돈 바로 뒤(탑 step): 이동 중 공격이면 다리를 걷기로, 보스 걷기면 다리 휘두름 키우기
function post(a,dt,s){const M=a&&a.r1503;if(!M||off()||!(dt>=0))return;try{const st=s||{};
 if(M.role==='hero'&&M.legAct){const want=st.attacking&&st.moving?1:0;M.legW+=(want-M.legW)*Math.min(1,dt*12);if(want===0&&M.legW<.02)M.legW=0;
  if(M.legW>0){const saved=M.legs.map(L=>L.b.quaternion.clone());M.legAct.timeScale=M.walkTs||1.8;M.legMixer.update(dt);M.legs.forEach((L,j)=>{const w=L.b.quaternion.clone();L.b.quaternion.copy(saved[j]).slerp(w,M.legW);});dbg.legMix=(dbg.legMix||0)+1;}}
 if(M.role==='boss'&&M.warpK>1.001&&M.legCenter&&a.cur===a.acts.walk){applyWarp(M,M.warpK);dbg.warp=(dbg.warp||0)+1;}}
 catch(e){dbg.errors++;dbg.last=String(e&&e.message||e);}}
// 자리: 탑이 래퍼 자리·방향(rotation.y)을 정한 뒤 부른다. 래퍼 x·z 기울기는 여기서 절대값으로 다시 쓴다.
function place(a,s,now){const M=a&&a.r1503;if(!M)return;if(off()){return;}try{const T=M.T,o=a.obj,st=s||{};const r=hold(M.role,st);
 let pivot=0;for(const e of [M.act,M.react]){if(!e)continue;const t=now-e.t0;const q=overlay(M.role,e.name,t,{...e.o,kind:e.o.kind});add(r,q);if(e.name==='dodge'&&t<ROLL_T)pivot=.5;}
 if(st.dead){r.twist=0;r.spine=0;r.fwd=0;r.y=0;r.roll=0;r.pitch=hold(M.role,st).pitch;}
 const sc=M.role==='boss'?M.h*(fin(st.scale)?st.scale:1):1;
 const yaw=o.rotation.y+r.twist;o.rotation.order='YXZ';o.rotation.set(r.pitch,yaw,r.roll);
 // 구르기는 몸 가운데(키 .5)를 축으로 — 발끝 축이면 땅에 박힌 듯 보임
 let ox=0,oy=r.y*sc,oz=0;if(pivot){const c=M.h*pivot;M.e1.set(r.pitch,0,r.roll,'YXZ');M.v1.set(0,c,0).applyEuler(M.e1);const lx=-M.v1.x,ly=c-M.v1.y,lz=-M.v1.z;ox+=lx*Math.cos(yaw)+lz*Math.sin(yaw);oy+=ly;oz+=-lx*Math.sin(yaw)+lz*Math.cos(yaw);}
 const fw=r.fwd*sc;ox+=Math.sin(yaw)*fw;oz+=Math.cos(yaw)*fw;o.position.x+=ox;o.position.y+=oy;o.position.z+=oz;
 // 영웅 가슴 비틀기: 믹서가 이번 프레임 값을 새로 썼으면 그 값을 기준으로, 아니면(멈춤·검사 정지) 기준값으로 되돌린 뒤 얹는다(쌓이지 않게)
 if(M.spine){const mt=a.mixer.time;if(mt===M.mt)M.spine.quaternion.copy(M.spineQ);else{M.spineQ.copy(M.spine.quaternion);M.mt=mt;}
  if(Math.abs(r.spine)>1e-4&&M.spine.parent){o.updateMatrixWorld(true);M.spine.parent.getWorldQuaternion(M.q1);const up=M.v1.set(0,1,0).applyQuaternion(o.quaternion);M.q2.setFromAxisAngle(up,r.spine);
   const pinv=M.q1.clone().invert();const ps=pinv.multiply(M.q2).multiply(M.q1);M.spine.quaternion.premultiply(ps);}}
 dbg.place=(dbg.place||0)+1;dbg[M.role]={pitch:+r.pitch.toFixed(3),roll:+r.roll.toFixed(3),twist:+r.twist.toFixed(3),y:+r.y.toFixed(3),fwd:+r.fwd.toFixed(3),spine:+r.spine.toFixed(3),act:M.act&&M.act.name,t:+(now-(M.act?M.act.t0:0)).toFixed(3)};}catch(e){dbg.errors++;dbg.last=String(e&&e.message||e);}}
function debug(){return {revision:REV,off:off(),bossWalk:dbg.bossWalk,strikes:dbg.strikes.slice(),peaks:{...dbg.peaks},errors:dbg.errors,last:dbg.last,place:dbg.place||0,evs:dbg.evs.slice(),hero:dbg.hero||null,boss:dbg.boss||null,heroWalk:dbg.heroWalk||null,heroAtk:dbg.heroAtk||null,heroPrep:dbg.heroPrep||null,bossPrep:dbg.bossPrep||null,legMix:dbg.legMix||0,warp:dbg.warp||0};}
window.__STORYWORLD_TOWER_MOTION_R1503__=fz({revision:REV,pure,prep,ev,strike,walk,atk,post,place,debug,simSlip});
})();
