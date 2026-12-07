// R1436 무한생존 배치 창 개선 + 맵 끝 한 번 고르기 — CPU 검사(순수 규칙 + 연결 지점). 브라우저 검사는 r1436-browser.mjs.
// 사용자 2026-12-07 12:50Z "무한생존모드 배치에서 정화 구슬업그레이드도 정화결정으로 가능하게 대신 비용이 비싸도록, 배치에서 포인트로 올리거나해도 배치창이 움직이는등의 버그없게,무한생존모드에서 배치한 영웅들이 잘보이게"
// 사용자 2026-12-07 12:51Z "무한생존모드에서 한맵이 끝나면 딱한번만 고르는거 나오고 대신 기존의 10배효과로해서 밸런스는 맞게해줘 지금 10개고르니까 번잡스럽네"
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../../client-source'),rd=f=>fs.readFileSync(path.join(dir,f),'utf8');
const HEROES={hwando:{name:'환도',type:'blade',range:3.15},seoha:{name:'윤서하',type:'precision',range:8.1},neon:{name:'네온',type:'chain',melee:true,range:3.15},michaela:{name:'미카엘라',type:'light',range:7},
 lauren:{name:'라우렌',type:'spell',melee:true,range:3.15},hunter:{name:'헌터',type:'burst',range:8.3},slayer:{name:'슬레이어',type:'heavy',range:3.3},gunner:{name:'기억사수',type:'memory',range:8.2}};
const mk=()=>{const el=()=>({style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},insertBefore(){},setAttribute(){},getAttribute:()=>null,remove(){},querySelector:()=>null,querySelectorAll:()=>[]});
 const g={console,Math,Number,Set,Map,JSON,Object,Array,String,Date,Promise,setInterval:()=>({unref(){}}),setTimeout:()=>0,clearTimeout(){},performance:{now:()=>0},HEROES,
  document:{getElementById:()=>null,createElement:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:el(),body:el()},localStorage:{getItem:()=>null,setItem(){}},addEventListener(){}};g.window=g;g.globalThis=g;return g;};
let n=0,fails=0;const check=(name,fn)=>{try{fn();n++;console.log('ok',n,name);}catch(e){fails++;console.error('FAIL',name,'\n ',String(e.message).split('\n')[0]);}};
const J=v=>JSON.parse(JSON.stringify(v));
const srcS=rd('survival-r600.js'),srcD=rd('hero-defense-r720.js'),srcC=rd('survival-coop-r1149.js'),srcW=rd('survival-wings-r1430.js');
let S=null,D=null,C=null;
{const g=mk();vm.runInNewContext(srcS,g);S=g.__STORYWORLD_SURVIVAL_R600__.pure;}
{const g=mk();vm.runInNewContext(srcD,g);D=g.__STORYWORLD_HERO_DEFENSE_R720__.pure;}
{const g=mk();vm.runInNewContext(srcC,g);C=g.__STORYWORLD_SURVIVAL_COOP_R1149__.pure;}
const seq=(...v)=>{let i=0;return()=>v[i++%v.length];};
const pool=()=>[{id:'u:power',key:'power',max:8,level:0,kind:'hero'},{id:'u:vital',key:'vital',max:6,level:5,kind:'hero'},{id:'u:ward',key:'ward',max:5,level:5,kind:'hero'},{id:'c:coreDmg',key:'coreDmg',max:8,level:7,kind:'core'}];

// ── ① 정화 구슬 강화를 정화 결정으로(비싸게) ──
check('구슬 강화 값: 영웅 레벨 강화보다 비싸고 단계마다 오름, 최대 단계·모르는 이름은 살 수 없음',()=>{
 assert.equal(typeof S.coreCost,'function','coreCost 없음');const ups=S.CORE_UPS;assert.ok(Array.isArray(J(ups))&&ups.length===7,'CORE_UPS 7종 공개');
 for(const u of ups){let prev=0;for(let lv=0;lv<u.max;lv++){const c=S.coreCost(u.id,lv);assert.ok(Number.isInteger(c)&&c>prev,u.id+' '+lv+' 단계 값 '+c);
   assert.ok(c>=2.5*D.cost('level',Math.min(lv+1,D.MAX.level-1)),u.id+' '+lv+': 영웅 레벨 강화의 2.5배 이상('+c+')');prev=c;}
  assert.equal(S.coreCost(u.id,u.max),Infinity,'최대 단계');assert.equal(S.coreCost(u.id,-1),Infinity);assert.equal(S.coreCost(u.id,NaN),Infinity);}
 assert.equal(S.coreCost('nope',0),Infinity);assert.ok(S.coreCost('coreMax',0)>=80&&S.coreCost('coreMax',0)<=200,'첫 단계는 80~200 사이');});
check('구슬 강화 사기: 결정이 모자라면 거절(경계: 1 모자람·딱 맞음), 최대면 거절, 지갑만 줄어듦',()=>{
 assert.equal(typeof D.doCore,'function','doCore 없음');const c=S.coreCost('coreDmg',2);
 let w={crystals:c-1};assert.equal(JSON.stringify(D.doCore(w,c)),JSON.stringify({ok:false,why:'poor',need:c}));assert.equal(w.crystals,c-1);
 w={crystals:c};assert.equal(JSON.stringify(D.doCore(w,c)),JSON.stringify({ok:true,paid:c}));assert.equal(w.crystals,0);
 w={crystals:9999};assert.equal(D.doCore(w,Infinity).why,'max');assert.equal(w.crystals,9999);assert.equal(D.doCore(null,10).ok,false);assert.equal(D.doCore({crystals:NaN},10).why,'poor');});
check('멀티 손님 명령 글: 구슬 강화(core)가 서버 패시브 칸 규칙 안에서 오가고, 엉뚱한 이름은 거절',()=>{
 for(const u of S.CORE_UPS){const t=D.mpEncode('core',u.id);assert.ok(typeof t==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(t),'글 '+t);assert.equal(JSON.stringify(D.mpDecode(t)),JSON.stringify({op:'core',arg:u.id}));
  const full=C.deployCommand(t,7);assert.ok(full&&full.length<=64&&/^[A-Za-z0-9_-]+$/.test(full),'패시브 칸 64자 안 '+full);}
 assert.equal(D.mpEncode('core','level'),null);assert.equal(D.mpEncode('core',''),null);assert.equal(D.mpDecode('c-evil'),null);assert.equal(D.mpDecode('c-coreMax-1'),null);
 assert.equal(JSON.stringify(D.mpDecode(D.mpEncode('up','level'))),JSON.stringify({op:'up',arg:'level'}),'예전 강화 명령 그대로(회귀)');});
check('연결: 배치 창에 구슬 강화 줄, 방장이 손님 구슬 강화 명령을 돌림, 손님 화면도 구슬 단계를 봄',()=>{
 assert.ok(/data-r720core=/.test(srcD),'배치 창에 구슬 강화 단추');assert.ok(/op==='core'/.test(srcD),'mpApply 의 core 갈래');
 assert.ok(/coreShop/.test(srcS)&&/coreShop/.test(srcD),'R600 coreShop 연결');});

// ── ② 배치 창이 움직이지 않게 ──
check('연결: 배치 창을 다시 그릴 때 스크롤·초점을 지킨다',()=>{assert.ok(/scrollTop/.test(srcD.slice(srcD.indexOf('function render('))),'render 가 scrollTop 을 되돌림');assert.ok(/keepView|r720Keep/.test(srcD),'보던 자리 지키기 도우미');});

// ── ④ 맵이 끝나면 한 번만 고르고 효과는 쌓인 만큼 ──
check('맵 끝 판정: 정화가 끝난 맵에서 쌓인 강화가 있을 때 한 번만(같은 맵 두 번 금지, 전투 중·대기 0 은 안 열림)',()=>{
 assert.equal(typeof S.stageChoiceDue,'function','stageChoiceDue 없음');
 assert.equal(S.stageChoiceDue('clear','0:3',null,5),true);assert.equal(S.stageChoiceDue('clear','0:3','0:3',5),false,'같은 맵 두 번 금지');assert.equal(S.stageChoiceDue('clear','0:4','0:3',1),true,'다음 맵');
 for(const ph of ['pre','boss','handoff',undefined])assert.equal(S.stageChoiceDue(ph,'0:3',null,5),false,'전투 중('+ph+')');
 assert.equal(S.stageChoiceDue('clear','0:3',null,0),false);assert.equal(S.stageChoiceDue('clear','0:3',null,NaN),false);assert.equal(S.stageChoiceDue('clear','1:3','0:3',2),true,'회차가 다르면 다른 맵');});
check('몰아 주기: 고른 갈래에 쌓인 만큼(10개면 10배), 최대 단계를 넘는 몫은 다른 열린 갈래에 알아서',()=>{
 assert.equal(typeof S.megaPlan,'function','megaPlan 없음');
 let r=S.megaPlan('u:power',pool(),10,seq(0));assert.equal(JSON.stringify(J(r.steps)),JSON.stringify([{id:'u:power',times:8},{id:'u:vital',times:1},{id:'c:coreDmg',times:1}]),'8(최대)+남는 2는 열린 갈래에');assert.equal(r.used,10);assert.equal(r.lost,0);
 r=S.megaPlan('u:power',pool(),3,seq(0));assert.equal(JSON.stringify(J(r.steps)),JSON.stringify([{id:'u:power',times:3}]));assert.equal(r.used,3);
 r=S.megaPlan('u:power',pool(),1,seq(0));assert.equal(r.steps[0].times,1,'1개면 예전과 같음(경계)');
 r=S.megaPlan('u:power',pool(),0,seq(0));assert.equal(r.steps.length,0);r=S.megaPlan('u:power',pool(),-3,seq(0));assert.equal(r.used,0);r=S.megaPlan('u:power',pool(),NaN,seq(0));assert.equal(r.used,0);
 r=S.megaPlan('u:power',pool(),50,seq(.99));assert.equal(r.used,10,'열린 단계는 모두 10개');assert.equal(r.lost,40,'다 차면 남는 몫은 버림으로 셈');
 const tot=r.steps.reduce((a,s)=>a+s.times,0);assert.equal(tot,10);for(const s of r.steps){const o=pool().find(p=>p.id===s.id);assert.ok(o.level+s.times<=o.max,'최대 단계를 넘지 않음 '+s.id);}
 r=S.megaPlan('u:ward',pool(),4,seq(0));assert.equal(r.steps.find(s=>s.id==='u:ward'),undefined,'이미 최대인 갈래를 골라도 넘치지 않음');assert.equal(r.used,4);
 r=S.megaPlan('zzz',pool(),2,seq(0));assert.equal(r.used,2,'모르는 갈래면 열린 갈래에 나눔');
 r=S.megaPlan('mend',[],5,seq(0));assert.equal(r.used,0);assert.equal(r.steps.length,0);});
check('몰아 주기: 총량 보존 — 쌓인 n 개를 하나씩 고른 것과 오른 단계 수가 같다(밸런스)',()=>{
 for(const q of [1,2,5,9,10]){const r=S.megaPlan('c:coreDmg',pool(),q,seq(.3,.7,.1));assert.equal(r.steps.reduce((a,s)=>a+s.times,0),Math.min(q,10));assert.equal(r.used+r.lost,q);}});
check('연결: 77초 창은 더 열리지 않고 맵 끝에만, 고르는 창은 한 번(다시 그리지 않음), 본진 방어전도 고르는 동안 넘어가지 않음',()=>{
 const sc=srcS.slice(srcS.indexOf('function showChoice('),srcS.indexOf('// ── 끝 ──'));assert.ok(/stageChoiceDue\(/.test(sc),'showChoice 가 맵 끝 판정을 씀');assert.ok(!/choiceDue\(S\.playT/.test(sc),'77초 판정은 안 씀');
 assert.ok(!/renderChoice\(total\);return;/.test(sc),'고른 뒤 다음 카드 줄을 다시 열지 않음');assert.ok(/megaPlan\(/.test(sc),'고른 갈래에 몰아 줌');
 assert.ok(/choosing\(\)/.test(srcW)||/b\.choosing/.test(srcW),'본진 방어전이 고르는 동안 다음 장으로 넘기지 않음');});
check('연결(멀티): 손님 강화도 맵 끝에 한 번, 방장이 쌓인 만큼 몰아 줌',()=>{
 assert.ok(/onStageEnd|release/.test(srcC),'맵 끝에 손님 몫을 풂');assert.equal(typeof C.pendRelease,'function','pendRelease 없음');
 const r=C.pendRelease({a:3,b:0},{a:1,c:4},['a','b','c']);assert.equal(JSON.stringify(J(r)),JSON.stringify({q:{a:0,b:0,c:0},pend:{a:4,c:4}}),'쌓인 것 + 아직 안 고른 것, 0 은 안 엶');
 assert.equal(JSON.stringify(J(C.pendRelease({a:200},{},['a']).pend)),JSON.stringify({a:99}),'상한 99');assert.equal(JSON.stringify(J(C.pendRelease({a:2,gone:5},{gone:1},['a']))),JSON.stringify({q:{a:0},pend:{a:2}}),'나간 사람 몫은 버림');});

// ── ③ 배치 영웅이 잘 보이게 ──
check('배치 영웅 이름표: 영웅 이름·레벨 글, 너무 길면 줄임, 값이 이상해도 글이 나옴',()=>{
 assert.equal(typeof D.allyTag,'function','allyTag 없음');assert.equal(D.allyTag('헌터',3),'헌터 Lv3');assert.equal(D.allyTag('헌터',1),'헌터 Lv1');assert.equal(D.allyTag('',2),'배치 영웅 Lv2');assert.equal(D.allyTag('아주아주긴영웅이름입니다',NaN),'아주아주긴영… Lv1');
 assert.ok(/allyTag\(/.test(srcD.slice(srcD.indexOf('function drawAlly('),srcD.indexOf('// ── 행동'))),'drawAlly 가 이름표를 그림');});
console.log(fails?'R1436 CPU 실패 '+fails+'건':'R1436 CPU '+n+' checks passed');process.exit(fails?1:0);
