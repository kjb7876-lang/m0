// R1507 무한생존 단계(지역)마다 적 666마리 되살리기 — CPU 검사.
// 사용자 2026-12-20 "초반부터 몬스터 666마리 쏟아져나오는거 왜 없어짐" · "무한생존(단계당 적 666마리 뱀서류 플레이)".
// 원인: R1430(12-07) 본진 방어전 물결 크기 (8+1.5k)·상한 60(저사양 36) → 첫 지역 약 100마리, 지역당 최대 420마리.
// 고침: 한 지역(물결 7개) 합이 언제나 666, 첫 물결부터 많이(초반부터), 지역 안 물결은 쉬지 않고 이어짐, 동시 수 상한을 올림(렉은 브라우저 검사로 잼).
// R1507b(사용자 12-20 "출현둥지몹은 어느정도 주변을 배회하도록하고 중간보스급으로 키워"): 둥지지기 중간보스·배회.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../../client-source'),rd=f=>fs.readFileSync(path.join(dir,f),'utf8');
const store={};const el=()=>({style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},setAttribute(){},querySelector:()=>null,addEventListener(){}});
const g={document:{getElementById:()=>null,createElement:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}},body:{appendChild(){},classList:{add(){},remove(){},toggle(){}}}},
 localStorage:{getItem:k=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
 addEventListener(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,performance:{now:()=>0},matchMedia:()=>({matches:false}),console,Math,JSON,Date,Promise,Object,Array,Number,String,Map,Set,WeakMap,Symbol,Error,navigator:{userAgent:''},location:{search:'',hash:''}};
g.window=g;g.globalThis=g;g.self=g;
vm.createContext(g);vm.runInContext(rd('survival-r600.js'),g);vm.runInContext(rd('survival-wings-r1430.js'),g);
const W=g.__STORYWORLD_SURVIVAL_WINGS_R1430__,P=W.pure,R=g.__STORYWORLD_SURVIVAL_R600__.pure;let n=0;const ok=m=>{n++;console.log('ok',n,m);};
const C=P.C;
// 1. 지역(물결 7개) 합 = 666 — 모든 난이도·저사양·뒤 지역까지
assert.equal(C.WAVES_PER_REGION,7);assert.equal(C.REGION_MOBS,666,'상수 REGION_MOBS=666');
for(let r=0;r<40;r++)for(const dc of [.8,1,1.15,1.3,NaN,0,9])for(const lowFx of [false,true]){let sum=0,prev=0;
 for(let j=1;j<=7;j++){const s=P.waveSize(r*7+j,dc,lowFx);assert.ok(Number.isInteger(s)&&s>=1,'정수·1 이상 '+[r,j,dc,lowFx,s]);assert.ok(s>=prev,'지역 안에서 줄지 않음 '+[r,j,s,prev]);prev=s;sum+=s;}
 assert.equal(sum,666,'지역 합 '+[r,dc,lowFx]);}
ok('한 지역(물결 7개) 합이 언제나 666 — 난이도·저사양·40번째 지역까지');
// 2. 초반부터: 첫 지역 첫 물결이 예전(10마리)보다 훨씬 많고, 지역마다 같은 모양(뒤 지역에서 줄거나 커지지 않음)
assert.ok(P.waveSize(1,1,false)>=60,'첫 물결 60마리 이상: '+P.waveSize(1,1,false));
for(let j=1;j<=7;j++)assert.equal(P.waveSize(j,1,false),P.waveSize(700+j,1,false),'지역마다 같은 물결 크기 '+j);
assert.ok(P.waveSize(7,1,false)>P.waveSize(1,1,false),'정예 물결(7번째)이 가장 큼');
ok('첫 물결부터 60마리 넘게, 지역 안에서 갈수록 늘고 지역마다 반복');
// 3. 경계·깨진 입력
for(const k of [NaN,undefined,null,0,-5,-Infinity,Infinity,'x',1.7]){const s=P.waveSize(k,1,false);assert.ok(Number.isInteger(s)&&s>=1&&s<=666,'깨진 입력 '+k+' → '+s);}
assert.equal(P.waveSize(1.7,1,false),P.waveSize(1,1,false));assert.equal(P.waveSize(8,1,false),P.waveSize(1,1,false),'8번째 물결 = 다음 지역 첫 물결');
ok('깨진 물결 번호(NaN·0·음수·무한·소수)에도 유한한 정수');
// 4. 뱀서류처럼 쏟아지게(사용자 12-20 "666마리 나올때 기존처럼 쏟아지도록 뱀서류마냥"): 동시 수 상한을 올리고(PC 30~60·저사양 20~28) 한 번에 6(저사양 4)마리
const src=rd('survival-wings-r1430.js');
assert.ok(src.includes('const cap=waveCap(b.cap(),b.low()),n=Math.min(b.low()?4:6,x.w.left,cap-alive);'),'본진 물결 동시 수 상한 waveCap·한 번에 6/4마리');
for(let c=0;c<=60;c++){const pc=P.waveCap(c,false),lo=P.waveCap(c,true);assert.ok(Number.isInteger(pc)&&pc>=30&&pc<=60&&Number.isInteger(lo)&&lo>=20&&lo<=28,'범위 '+[c,pc,lo]);if(c)assert.ok(pc>=P.waveCap(c-1,false)&&lo>=P.waveCap(c-1,true));}
assert.equal(P.waveCap(48,false),60);assert.equal(P.waveCap(16,false),30);assert.equal(P.waveCap(30,true),28);assert.ok(P.waveCap(16,false)>Math.max(10,16-12),'첫 순간 동시 수가 예전(10)보다 많음');
for(const v of [NaN,undefined,-5,Infinity])assert.ok(Number.isFinite(P.waveCap(v,false))&&Number.isFinite(P.waveCap(v,true)),'깨진 값 '+v);
assert.equal(R.cap(0,0,false,'normal'),16);assert.equal(R.cap(1e6,99,false,'normal'),48);assert.equal(R.cap(1e6,99,true,'nightmare'),30);
ok('동시 수 상한 PC 30~60·저사양 20~28(예전 10~36·10~20), 한 번에 6·4마리');
// 4b. 지역 안 물결은 쉬지 않고 이어짐, 지역 끝(7번째)만 남은 적 정리 → 숨 고르기
{let r=P.waveStep({n:1,phase:'spawn',left:0,rest:0,done:0,fight:0},.1,30);assert.equal(r.ev,'done');assert.equal(r.region,false);assert.equal(r.w.done,1);assert.equal(r.w.rest,0,'숨 고르기 0');
 r=P.waveStep(r.w,1/60,30);assert.equal(r.ev,'start');assert.equal(r.w.n,2);assert.equal(r.w.phase,'spawn','몹이 살아 있어도 바로 다음 물결');
 for(let k=1;k<=6;k++){const q=P.waveStep({n:7*3+k,phase:'spawn',left:0,rest:0,done:7*3+k-1,fight:0},.1,50);assert.equal(q.w.phase,'rest');assert.equal(q.w.rest,0);}
 r=P.waveStep({n:7,phase:'spawn',left:0,rest:0,done:6,fight:0},.1,5);assert.equal(r.w.phase,'fight','7번째는 남은 적 정리');r=P.waveStep(r.w,.1,0);assert.equal(r.region,true);assert.equal(r.w.rest,C.REST);
 r=P.waveStep({n:2,phase:'spawn',left:3,rest:0,done:1,fight:0},.1,5);assert.equal(r.w.phase,'spawn');assert.equal(r.ev,null,'아직 남은 몹이 있으면 그대로');}
ok('지역 안 물결 1~6 은 다 나오면 쉬지 않고 다음 물결, 7번째만 정리·숨 고르기·지역 넘김');
// 4c. 출현 둥지지기: 중간보스로 낳고(1.3배 그림 e.midboss) 둥지 둘레를 배회
assert.ok(/e=b\.spawn\(src,near\(n,1\.2,A\),\{major:true,mid:true\}\)/.test(src),'둥지지기 중간보스로 낳음');assert.ok(src.includes('e.midboss=true;e.boss=false;'),'midboss 표시·큰 보스 아님');
assert.ok(!/e\.speed=0;\/\* 둥지는 자리를 지킨다/.test(src),'예전 speed=0 못 박기 없음');assert.ok(C.NEST_WANDER>=2&&C.NEST_WANDER<=4,'배회 반경 2~4칸 '+C.NEST_WANDER);
{const e={x:10,y:10,homeX:10,homeY:10,r1507NestX:10,r1507NestY:10,r1507WanderAt:0};const homes=new Set();for(let t=0;t<200;t+=.5){P.nestWander(e,t);homes.add(e.homeX.toFixed(2));assert.ok(Math.hypot(e.homeX-10,e.homeY-10)<=C.NEST_WANDER+1e-9,'목표 반경 안');e.x+=(e.homeX-e.x)*.3;e.y+=(e.homeY-e.y)*.3;}
 assert.ok(homes.size>=20,'목표가 자꾸 바뀜(배회) '+homes.size);e.x=40;e.y=10;P.nestWander(e,201);assert.ok(Math.abs(Math.hypot(e.x-10,e.y-10)-C.NEST_WANDER)<1e-9,'끌려 나오면 경계로 되돌림');
 const z={x:NaN,y:NaN,homeX:5,homeY:5,r1507WanderAt:NaN};P.nestWander(z,1);assert.ok(Number.isFinite(z.homeX)&&Number.isFinite(z.homeY),'깨진 값에도 유한');}
ok('둥지지기 중간보스(1.3배)·둥지 둘레 3.5칸 배회·끌려 나오면 되돌림');
// 5. 본진 간이 계산(포탈에 나가 있는 동안): 새 물결 크기로도 몹 수가 상한을 넘지 않고 유한, 한 지역 끝까지 흘림
{const base={dps:400,mobHp:60,mobDmg:10,coreMax:900,regen:3,heal:4,cap:40,size:k=>P.waveSize(k,1,false)};
 let s={core:900,mobs:0,w:P.waveNew(P.waveSize(1,1,false))};for(let i=0;i<3600;i++){s=P.baseSim(s,1,base);assert.ok(Number.isFinite(s.core)&&s.mobs>=0&&s.mobs<=40,'간이 계산 범위 '+JSON.stringify(s));if(s.over)break;}
 assert.ok(s.w.done>=1,'간이 계산에서도 물결이 넘어감 '+JSON.stringify(s.w));}
ok('본진 간이 계산이 큰 물결에서도 상한·유한');
// 6. 물결 시작 때 실제로 waveSize 를 쓰는지(본 게임 연결)
assert.ok(/x\.w\.left=waveSize\(x\.w\.n,diffCap\(S\),b\.low\(\)\)/.test(src),'물결 시작 때 waveSize');
assert.ok(/waveNew\(waveSize\(1,diffCap\(S\),b\.low\(\)\)\)/.test(src),'첫 물결도 waveSize');
ok('물결 시작·첫 물결이 새 크기를 씀');
console.log('R1507 CPU 검사 '+n+'개 통과');
