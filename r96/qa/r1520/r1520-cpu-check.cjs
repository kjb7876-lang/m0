// R1520 일반 몹 체력 곡선 완화 — CPU 검사. 사용자 2026-12-21 "초반몹체력 상향 후반몹체력하향해서 어느정도 완만하게".
// 곡선 m(t)=1.5-0.8t (t=0 처음 지역 → 1 마지막 지역). 스토리: 받는 피해 ÷ m(R179 방식, 일반 몹만). 무한생존: 일반 몹(정예 제외) 체력 × m(idx/71).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../../client-source'),rd=f=>fs.readFileSync(path.join(dir,f),'utf8');
const store={};const el=()=>({style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},setAttribute(){},querySelector:()=>null,addEventListener(){}});
const g={document:{getElementById:()=>null,createElement:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}},body:{appendChild(){},classList:{add(){},remove(){}}}},
 localStorage:{getItem:k=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
 addEventListener(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,performance:{now:()=>0},matchMedia:()=>({matches:false}),console,Math,JSON,Date};
g.window=g;g.globalThis=g;g.self=g;vm.createContext(g);
let n=0;const ok=m=>{n++;console.log('ok',n,m);};
// ── 무한생존: 곡선 ──
vm.runInContext(rd('survival-r600.js'),g);
const R=g.__STORYWORLD_SURVIVAL_R600__.pure;
assert.equal(typeof R.mobCurve,'function','survival pure.mobCurve 있음');
assert.ok(Math.abs(R.mobCurve(0)-1.5)<1e-9,'처음 1.5배');
assert.ok(Math.abs(R.mobCurve(71)-0.7)<1e-9,'마지막 0.7배');
assert.ok(Math.abs(R.mobCurve(500)-0.7)<1e-9,'범위 밖은 끝값');
assert.equal(R.mobCurve(-3),R.mobCurve(0));assert.equal(R.mobCurve(NaN),1.5);
for(let i=1;i<=71;i++)assert.ok(R.mobCurve(i)<R.mobCurve(i-1),'단조 감소 '+i);
ok('무한생존 곡선 1.5→0.7 단조·경계');
// 합성 체력(곡선×hpMul) 첫→끝 비율이 예전(4.2배)보다 완만(2배 안팎)
{const old=R.hpMul(71,0)/R.hpMul(0,0),nw=R.hpMul(71,0)*R.mobCurve(71)/(R.hpMul(0,0)*R.mobCurve(0));assert.ok(old>4,old);assert.ok(nw>1.8&&nw<2.2,'새 비율 '+nw);
 assert.ok(R.mobCurve(0)*R.hpMul(0,0)>R.hpMul(0,0),'초반 상향');assert.ok(R.mobCurve(71)*R.hpMul(71,0)<R.hpMul(71,0),'후반 하향');}
ok('무한생존 첫 지역 대비 끝 지역 체력 비 4.2배 → 약 2배');
// 기존 계약 유지: mobHp·hpMul 그대로(보스 체력은 hpMul 기반이라 영향 없음)
assert.equal(R.hpMul(0,0),1);assert.equal(R.mobHp(3,1,'hard',100,false),Math.max(1,Math.round(100*1.25*R.hpMul(3,1,'hard'))));
ok('mobHp·hpMul(보스 기준) 변경 없음');
assert.ok(/mobCurve\(S\.i\)/.test(rd('survival-r600.js')),'swarm 에서 곡선 적용');
// ── 스토리 ──
vm.runInContext(`var layer='STORY';var room={id:'dist00'};function hitEnemy(e,v){e.hp-=v;return v;}`,g);
vm.runInContext(rd('mob-curve-r1520.js'),g);
const M=g.__STORYWORLD_MOB_CURVE_R1520__;assert.ok(M,'전역 있음');
assert.ok(Math.abs(M.mult(0)-1.5)<1e-9&&Math.abs(M.mult(1)-0.7)<1e-9);
assert.equal(R.mobCurve(0),M.mult(0));assert.equal(R.mobCurve(71),M.mult(1));
ok('스토리·무한생존 곡선 상수 일치');
assert.equal(M.ORDER.length,54);assert.equal(new Set(M.ORDER).size,54);assert.equal(M.ORDER[0],'dist00');assert.equal(M.ORDER[53],'cult04');assert.ok(!M.ORDER.includes('last301'));
assert.ok(Math.abs(M.factor('dist00')-1.5)<1e-9);assert.ok(Math.abs(M.factor('cult04')-0.7)<1e-9);
assert.equal(M.factor('last301'),1);assert.equal(M.factor('nope'),1);assert.equal(M.factor(undefined),1);
for(let i=1;i<54;i++)assert.ok(M.factor(M.ORDER[i])<M.factor(M.ORDER[i-1]),'단조 '+M.ORDER[i]);
ok('스토리 54지역 곡선 단조·경계·미등록 지역 1배');
const hit=(id,e,v,extra='')=>{g.room={id};vm.runInContext(`var __h=hitEnemy`,g);e.hp=1000;g.hitEnemy(e,v);return 1000-e.hp;};
// 일반 몹: 첫 지역 피해 ÷1.5, 끝 지역 ÷0.7
assert.ok(Math.abs(hit('dist00',{},150)-100)<1e-6,'초반 일반 몹 100');
assert.ok(Math.abs(hit('cult04',{},70)-100)<1e-6,'후반 일반 몹 100');
// 보스·중간보스·페르소나는 그대로
for(const k of ['boss','midboss','persona','cosmic','trial'])assert.equal(hit('dist00',{[k]:true},150),150,k);
// 경계: 0·음수·NaN 은 건드리지 않음
assert.equal(hit('dist00',{},0),0);assert.ok(Number.isNaN((()=>{const e={hp:5};g.room={id:'dist00'};g.hitEnemy(e,NaN);return e.hp;})()));
ok('일반 몹만 피해 조정, 보스류·경계값 그대로');
// 사몽·다른 층·함께하기는 그대로
g.layer='DREAM';assert.equal(hit('dist00',{},150),150);g.layer='STORY';
g.room={id:'dist00',samongR103:{}};{const e={hp:1000};g.hitEnemy(e,150);assert.equal(e.hp,850);}
g.__STORYWORLD_COOP_SIM_R62__={mode:()=> 'host'};assert.equal(hit('dist00',{},150),150);delete g.__STORYWORLD_COOP_SIM_R62__;
ok('사몽·다른 층·멀티 호스트는 그대로');
// 예전 대비 일반 몹 처치에 필요한 타수(같은 피해): 첫 지역 ↑, 끝 지역 ↓
const hits=(id,hp,dmg)=>Math.ceil(hp/hit(id,{},dmg));
assert.ok(hits('dist00',1140,100)>Math.ceil(1140/100),'초반 타수 증가');assert.ok(hits('cult04',4623,100)<Math.ceil(4623/100),'후반 타수 감소');
ok('초반 타수 증가·후반 타수 감소');
console.log('passed',n);
