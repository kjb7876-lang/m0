// R1505 무한의 탑 완전 3D 입력 고착 검사(Dots 148번 후보 A SWB-004 독립 검수, 2026-12-20).
//  창 벗어남(blur)·일시정지·포인터 잠금 풀림·3D 퇴장·3D 재입장 때 '누른 채' 상태가 모두 비워져야 한다.
//  Dots 후보는 가드(guard·mguard)만 비웠다 → 검수에서 키보드 공격 기억(katk)도 남는 것을 찾아 같이 본다
//  (A 누른 채 창 벗어남 → 나중 좌클릭 떼기에서 atk=!!katk 로 공격이 다시 눌린 채 고착).
//  ① 정적: 다섯 비우기 자리 모두 같은 dropHeld() 를 부르고, dropHeld 가 6가지를 다 비움
//  ② 동작: 실제 등록된 blur 처리기·setPause 를 vm 에서 실행해 guard·mguard·katk·atk·keys 가 비는지
//  ③ 회귀: 정상 경로(가드 켬은 그대로 켜짐, 일시정지 풀기는 아무것도 다시 켜지 않음), runtime-text 사본 같음.
//  GPU·실기기·실제 플레이는 보지 않는다(미검증).
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/';
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;console.log('ok',n,m);};
const F='tower-full3d-r1487.js',src=fs.readFileSync(CS+F,'utf8');
ok(fs.existsSync(RT+F)&&fs.readFileSync(RT+F,'utf8')===src,'runtime-text 사본 같음');
// ① 정적
const OLD='R.input.keys.clear();R.input.cam.clear();R.input.atk=false;';
ok(!src.includes(OLD),'옛 부분 비우기 문장이 남지 않음(키·공격만 비우고 가드 남기던 것)');
const m=src.match(/function dropHeld\(\)\{([^}]*)\}/);ok(!!m,'dropHeld() 있음');
for(const want of ['keys.clear()','cam.clear()','atk=false','katk=false','guard=false','mguard=false'])ok(m&&m[1].includes(want),'dropHeld 가 '+want);
const fnBody=name=>{const i=src.indexOf('function '+name+'(');assert.ok(i>=0,name);let d=0,j=src.indexOf('{',i);for(let k=j;k<src.length;k++){if(src[k]==='{')d++;else if(src[k]==='}'&&--d===0)return src.slice(j,k+1);}};
for(const f of ['setPause','enter3d','leave3d','onLock'])ok(/dropHeld\(\)/.test(fnBody(f)),f+' 가 dropHeld() 부름');
ok(/addEventListener\('blur',\(\)=>\{dropHeld\(\);\}\)/.test(src),'blur 처리기가 dropHeld() 부름');
// ② 동작
const L={};const store={};
const ls={getItem:k=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
const el=()=>({style:{},getContext:()=>null,appendChild(){},setAttribute(){},addEventListener(){},querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}});
const win={};const ctx={window:win,navigator:{webdriver:false,maxTouchPoints:0},location:{search:''},localStorage:ls,console,performance:{now:()=>0},requestAnimationFrame:()=>0,cancelAnimationFrame(){},setInterval:()=>0,clearInterval(){},setTimeout:()=>0,clearTimeout(){},getComputedStyle:()=>({display:'none'}),
 addEventListener(t,f){(L[t]=L[t]||[]).push(f);},removeEventListener(){},
 document:{getElementById:()=>null,querySelector:()=>null,createElement:el,addEventListener(t,f){(L['doc:'+t]=L['doc:'+t]||[]).push(f);},removeEventListener(){},baseURI:'http://x/',head:null,body:null,documentElement:null,hidden:false,pointerLockElement:null}};
Object.assign(win,ctx,{window:win});vm.runInNewContext(src,ctx);
const A=win.__STORYWORLD_TOWER_FULL3D_R1487__;ok(!!A,'API 있음');
const held=()=>{const s=A.state();return s.held;};
ok(held()&&typeof held().guard==='boolean','state().held 노출(guard·mguard·katk)');
const blur=()=>{ok((L.blur||[]).length>0,'blur 처리기 실제 등록');for(const f of L.blur)f({});};
// 가드(키보드) 누른 채 창 벗어남
A.qa.guard(true);ok(held().guard===true,'정상: 가드 켜면 켜짐');
blur();ok(held().guard===false,'창 벗어남 → guard 풀림');
// 가드 누른 채 일시정지
A.qa.guard(true);A.setPause(true);ok(held().guard===false,'일시정지 → guard 풀림');
A.setPause(false);ok(held().guard===false&&A.state().atk===false,'회귀: 일시정지 풀기가 가드·공격을 다시 켜지 않음');
// 경계: 아무것도 안 누른 상태에서 blur 두 번 — 오류 없이 그대로 꺼짐
blur();blur();const h=held();ok(!h.guard&&!h.mguard&&!h.katk&&A.state().atk===false&&A.state().keys.length===0,'경계: 빈 상태 blur 반복 안전');

// ④ SWB-001(제미나이 148): 끝난(비활성) 무한생존 세션의 난이도가 스토리 쪽 완전 3D 탑에 새면 안 된다
{const setSv=(active,diff)=>{win.__STORYWORLD_SURVIVAL_R600__={wings:{S:()=>({active,diff})}};};
 ctx.room={difficultyR63:'easy'};
 setSv(false,'nightmare');ok(A.state().diff==='easy','SWB-001: 비활성 생존 악몽 + 지역 쉬움 → 쉬움(새지 않음)');
 setSv(true,'nightmare');ok(A.state().diff==='nightmare','SWB-001 회귀: 생존 중(탑 북쪽 포탈) → 생존 난이도 그대로');
 ctx.room=null;setSv(false,'hard');ok(A.state().diff==='normal','SWB-001 경계: 비활성 생존 + 지역 없음 → 보통');
 win.__STORYWORLD_SURVIVAL_R600__={wings:{S:()=>null}};ctx.room={difficultyR63:'hard'};ok(A.state().diff==='hard','SWB-001 경계: 생존 세션 없음 → 지역 난이도');
 delete win.__STORYWORLD_SURVIVAL_R600__;ctx.room=null;}
// ⑤ SWB-002(제미나이 148·닷츠 149): 근접 W 돌진 피해를 벽시계 setTimeout 이 아니라 게임 시간(heroStep)으로, 이동 뒤 판정
{const cs=fnBody('castSkill'),hs=fnBody('heroStep');
 ok(!/setTimeout\(/.test(cs),'SWB-002: castSkill 안에 setTimeout 없음(일시정지·퇴장 뒤 늦은 피해 길 없앰)');
 ok(/H\.dashHit=\{t:\.18/.test(cs),'SWB-002: 돌진 적중은 0.18초 게임 시간 예약');
 const iSlide=hs.indexOf('slide('),iHit=hs.indexOf('H.dashHit');ok(iSlide>0&&iHit>iSlide,'SWB-002: 예약 적중 판정은 그 틱 이동(slide) 뒤 — 닷츠 149 지적 순서');
 ok(/dropHeld\(\)[^;]*;[^\n]*R\.H\.dashHit=null|if\(R\.H\)R\.H\.dashHit=null/.test(fnBody('leave3d')),'SWB-002: 퇴장 때 예약 적중 버림');}
ok(!A.inspect().lastError,'오류 기록 없음');
console.log('R1505 cpu-check PASS',n);
