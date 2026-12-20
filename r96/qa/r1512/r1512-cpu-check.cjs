'use strict';
// R1512 드라이브 155(배치 영웅 몸 보존)+156(성유물 34·조합 23·중복 소환 초월) 독립 검수 — 정상·경계·회귀.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const src=n=>fs.readFileSync(path.join(R,'client-source',n),'utf8');
const load=(n,window,g={})=>vm.runInNewContext(src(n),{window,...g});
let n=0;const ok=s=>{n++;console.log('PASS',s);};
const H={hunter:{},slayer:{},hwando:{},gunner:{},seoha:{}},env={centre:{x:0,y:0},range:10},ids=Object.keys(H);
// ── 1. 155: 배치 영웅 2D 몸 그림이 R1336 에 지워지거나 알파가 덮이지 않는다
const fw={};load('hero-fx-3d-r1336.js',fw,{setInterval(){},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},document:{baseURI:'http://x/'},URL});
const FX=fw.__STORYWORLD_HERO_FX3D_R1336__;
const frame=()=>[
 {kind:'image',sourcePath:'assets/hero/hwando/idle.webp:hero:hwando',owner:{kind:'hero'},style:{globalAlpha:1}},
 {kind:'image',sourcePath:'assets/r1027/barrier-sigil.webp:0:hero:hwando',owner:{kind:'hero'},style:{globalAlpha:.5}},
 {kind:'image',sourcePath:'assets/hero/hunter/idle.webp:hero:hwando',owner:{kind:'hero',r720Ally:true},style:{globalAlpha:.4}},
 {kind:'image',sourcePath:'assets/hero/hunter/idle.webp:hero:hwando',owner:{kind:'hero',r720Ally:true},style:{globalAlpha:.2}}];
let c=frame();FX.filter(c,'hwando');assert.equal(c.filter(x=>x.owner.r720Ally).length,2,'ally body removed by R1336 filter');
c=frame();FX.steady(c,'hwando');assert.deepEqual(c.filter(x=>x.owner.r720Ally).map(x=>x.style.globalAlpha),[.4,.2],'ally alpha overwritten by steady');
ok('R1336 filter/steady keep r720Ally bodies (alpha .4/.2 kept)');
const r720=src('hero-defense-r720.js'),draw=r720.slice(r720.indexOf('function drawAlly('),r720.indexOf('function sideFix(){'));
assert.match(draw,/drawHero\(\)[^}]*allyMark\(rec,st0\)/,'drawAlly must mark ally commands after drawHero');
const am=r720.slice(r720.indexOf('function allyMark('),r720.indexOf('function drawAlly('));assert.ok(am.length>20,'allyMark missing');
const mk=vm.runInNewContext('const stats={};'+am+';allyMark',{});const rec={commands:[{kind:'image',owner:{kind:'hero',id:'main'}},{kind:'image',owner:{kind:'hero'}},{kind:'prop',owner:{kind:'hero'}}]};
mk(rec,1);assert.equal(rec.commands[0].owner.r720Ally,undefined);assert.equal(rec.commands[1].owner.r720Ally,true);assert.equal(rec.commands[1].owner.r945Clone,true);assert.equal(rec.commands[2].owner.r720Ally,undefined);
mk(rec,-1);mk(null,0);mk({commands:null},0);ok('allyMark marks only images drawn after st0; bad input is no-op');
// ── 2. 156 성장: 경계·회귀
const w={};load('hero-defense-r720.js',w);const h=w.__STORYWORLD_HERO_DEFENSE_R720__.pure;
const policy={pure:{COST:45},randomPool:(l,m)=>l.filter(x=>x!==m)},pick=(st,at,r=0)=>h.stageRandom1477(st,ids,at,env,policy,()=>r);
for(const bad of[undefined,null,-3,1.5,'7',NaN,Infinity])assert.equal(h.ascCount({asc:bad}),0);
assert.equal(h.ascCost({asc:0}),45);assert.equal(h.ascCost({asc:1}),48);assert.equal(h.ascCost({asc:51}),198);assert.equal(h.ascCost({asc:52}),200);assert.equal(h.ascCost({asc:1e9}),200);
const big=h.slotStats({hero:'slayer',lv:10,asc:Number.MAX_SAFE_INTEGER},H),l10=h.slotStats({hero:'slayer',lv:10},H);
assert.ok(Number.isFinite(big.dmgMul)&&big.dmgMul/l10.dmgMul<1.24);assert.equal(big.interval,l10.interval);assert.equal(big.range,l10.range);assert.equal(big.pace,l10.pace);
assert.equal(h.slotStats({hero:'slayer',lv:9,asc:0},H).dmgMul<l10.dmgMul,true);
assert.ok(Math.abs(h.slotStats({hero:'slayer',lv:10,asc:1},H).dmgMul/l10.dmgMul-1.0184)<.001);
assert.ok(Math.abs(h.slotStats({hero:'slayer',lv:10,asc:100},H).dmgMul/l10.dmgMul-1.2133)<.001);ok('asc price 45→200 cap, power +1.84%/+21.3%, ≤+24% forever, speed/range unchanged, junk asc = 0');
// 직접 초월: 돈 모자라면 차감 없음, 정확히 있으면 0까지
let s={crystals:47,slots:[{hero:'slayer',lv:10,rangeLv:0,radiusLv:0,asc:1}]};assert.equal(h.doUpgrade(s,0,'level',true).why,'poor');assert.equal(s.crystals,47);assert.equal(s.slots[0].asc,1);
s.crystals=48;assert.equal(h.doUpgrade(s,0,'level',true).asc,2);assert.equal(s.crystals,0);ok('manual ascension: poor keeps wallet, exact pay to zero');
// 환급 고리로 결정이 늘지 않는다: 뽑기·직접 강화·초월 → 교체 → 해제
let st=h.fresh('hwando');st.crystals=100000;let r=pick(st,{x:2,y:0});st=r.out;const spent0=st.crystals;
for(let i=0;i<9;i++)st=pick(st,null).out;for(let i=0;i<5;i++)st=pick(st,null).out;assert.equal(st.slots[0].lv,10);assert.equal(st.slots[0].asc,5);
for(let i=0;i<3;i++)h.doUpgrade(st,0,'level',true);h.doUpgrade(st,0,'range',true);
st.owned.slayer=true;assert.equal(h.doReplace(st,0,'slayer',H).ok,true);assert.equal(st.slots[0].asc,8);
const before=st.crystals,ref=h.doRemove(st,0).refund;assert.equal(st.crystals,before+ref);assert.ok(st.crystals<=spent0-14*45,'refund loop gains crystals');
assert.equal(ref,60+63+66+h.cost('range',0));ok('only manual spend (asc 60+63+66 + range) refunded; 14 draws not refunded; replace keeps asc');
// 자리 남았지만 선 곳이 막혔고 배치 영웅이 없을 때: 차감 없음
const bad={...h.fresh('hwando'),crystals:100};const br=pick(bad,null);assert.equal(br.ok,false);assert.equal(bad.crystals,100);
// 만석: 배치된 영웅만, 차감 45
const full={crystals:100,main:'hwando',owned:{},slots:['hunter','slayer','gunner','seoha'].map((hero,i)=>({hero,ox:i+2,oy:0,lv:3}))};
for(const q of[0,.3,.6,.99]){const fr=pick(full,{x:0,y:8},q);assert.equal(fr.kind,'upgrade');assert.equal(fr.out.slots.length,4);assert.equal(fr.out.crystals,55);}
ok('blocked spot without allies keeps wallet; full grid draws only placed heroes');
// 회귀(R1512 검수에서 찾음): 빈 자리가 있는데 선 곳만 막혔을 때(첫 영웅 자리에 그대로 선 채) 뽑기가 배치 영웅 강화로만 바뀌면
//  45 결정 = 확정 +1 레벨(직접 강화 Lv1→10 합 1193 대비 405)이라 제자리 연타로 한 영웅만 싸게 몰아 키울 수 있다.
//  자리가 남아 있으면 확률은 그대로(새 영웅이 나오면 선 곳 오류·차감 없음), 4자리가 다 찼을 때만 배치 영웅 중에서 강화한다.
{const one={crystals:1000,main:'hwando',owned:{slayer:true},slots:[{hero:'slayer',ox:2,oy:0,lv:1,rangeLv:0,radiusLv:0}]},at={x:2,y:0};
 const res=[0,.2,.4,.6,.8].map(q=>pick(one,at,q));const up=res.filter(r=>r.ok&&r.kind==='upgrade').length,miss=res.filter(r=>!r.ok);
 assert.equal(up,1,'only the slayer roll upgrades');assert.ok(miss.length===4&&miss.every(r=>r.why==='crowded'),JSON.stringify(miss));assert.equal(one.crystals,1000);assert.equal(one.slots[0].lv,1);}
ok('free slots + blocked spot: draw odds unchanged (1/4 upgrade, others spot error without debit)');
// 멀티: 직접 강화는 Lv10 에서 그대로 막힘, 표 인코딩은 asc 를 싣지 않음(멀티는 초월 없음)
assert.equal(h.doUpgrade({crystals:999,slots:[{hero:'slayer',lv:10,asc:3}]},0,'level').why,'max');ok('multiplayer cap unchanged');
// ── 3. 성유물: 기존 24종·13조합 그대로(순서·수치), 새 10종·10조합
const relic=(code)=>{const g={layer:'STORY',room:{},Math,setTimeout(){},localStorage:{getItem:()=>null,setItem(){}}},rw={addEventListener(){}};vm.runInNewContext(code,{window:rw,...g});return rw.__STORYWORLD_SURVIVAL_RELIC_R1482__.pure;};
const old=JSON.parse(fs.readFileSync(path.join(__dirname,'relic-before-r1512.json'),'utf8')),now=relic(src('survival-relic-r1482.js'));
assert.equal(old.RELICS.length,24);assert.equal(now.RELICS.length,34);assert.deepEqual(JSON.parse(JSON.stringify(now.RELICS.slice(0,24))),JSON.parse(JSON.stringify(old.RELICS)));
assert.deepEqual(JSON.parse(JSON.stringify(now.RECIPES.slice(0,old.RECIPES.length))),JSON.parse(JSON.stringify(old.RECIPES)));assert.equal(now.RECIPES.length,old.RECIPES.length+10);
const J=x=>JSON.stringify(x);assert.equal(J(now.COST),J(old.COST));assert.equal(J(now.REFUND),J(old.REFUND));assert.equal(J(now.CAP),J(old.CAP));
const sum=x=>Object.values(x.s).reduce((a,b)=>a+b,0),mythOld=Math.max(...old.RELICS.filter(x=>x.tier===3).map(x=>x.s.atk||0));
for(const x of now.RELICS.slice(24)){assert.ok(Object.keys(x.s).every(k=>k in now.CAP));if(x.tier===3)assert.ok((x.s.atk||0)<=mythOld);}
assert.equal(now.BY.edgeN.name,'월영 파수검');assert.equal(now.BY.wardN.name,'영원의 밀랍시계');
for(const [a,b,o] of now.RECIPES)assert.ok(now.RELICS.some(x=>x.id===o)&&now.BY[a]&&now.BY[b]);
ok('old 24 relics/13 recipes/prices/caps byte-identical; 10 new relics + 10 recipes; new mythic atk ≤ old best');
// R1510 외관 점수: 새 1단계 0 · 2단계 1 · 신화 3
const aw={};load('hero-ascend-r1510.js',aw,{setInterval(){},setTimeout(){},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},requestAnimationFrame(){}});
const A=aw.__STORYWORLD_HERO_ASCEND_R1510__.pure;assert.equal(A.score(['edge4','shade4','ward4','time4'],false,now.BY),0);
assert.equal(A.score(['edgeC'],false,now.BY),1);assert.equal(A.score(['edgeN','wardN'],false,now.BY),6);assert.equal(A.stageOf(A.score(['edgeN','wardN'],true,now.BY)),5);
ok('R1510 appearance score compatible with new relics');
console.log(`r1512-cpu-check: ${n}/${n} PASS`);
