// R1575 무한생존 31번째 장(last301 타락천사 기사)에서 적이 하나도 안 나와 영영 멈춤 — CPU 검사.
// 원인: last301 은 이야기에서 보스 결투뿐이라 일반 몹 명단이 비어 있다. 본진 물결(R1430)은 명단이 비면 남은 수(left)를 줄이지 못해 'spawn' 단계에 갇힌다.
// 고침: 명단이 빈 장은 바로 앞 장의 일반 몹을 빌린다(새 몹을 지어내지 않음). 체력·피해는 원래대로 지금 장 기준.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../../client-source'),rd=f=>fs.readFileSync(path.join(dir,f),'utf8');
const el=()=>({style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},setAttribute(){},querySelector:()=>null,addEventListener(){}});
const g={document:{getElementById:()=>null,createElement:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}},body:{appendChild(){},classList:{add(){},remove(){},toggle(){}}}},
 localStorage:{getItem:()=>null,setItem(){},removeItem(){}},addEventListener(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,performance:{now:()=>0},matchMedia:()=>({matches:false}),console};
g.window=g;g.globalThis=g;g.self=g;vm.createContext(g);vm.runInContext(rd('survival-r600.js'),g);vm.runInContext(rd('survival-wings-r1430.js'),g);
const lend=g.__STORYWORLD_SURVIVAL_R600__.pure.lendNormals,W=g.__STORYWORLD_SURVIVAL_WINGS_R1430__.pure;let n=0;const ok=m=>{n++;console.log('ok',n,m);};
assert.equal(typeof lend,'function','lendNormals 가 있어야 함');
const mob=k=>({name:k,nativeId:k,profile:{path:k}}),book={a:[mob('a1'),mob('a2')],b:[mob('b1')],duel:[],duel2:[],c:[mob('c1')]},calls=[];
const rosterOf=id=>{calls.push(id);if(id==='bad')throw Error('x');return {normal:(book[id]||[]).slice(),boss:null,mid:mob('mid-'+id)};};
const R=(id,extra)=>({normal:(book[id]||[]).slice(),boss:mob('boss'),mid:null,...extra});
{const r=lend(R('duel'),'duel',['a','b','duel','c'],rosterOf);assert.deepEqual([...r.normal].map(e=>e.name),['b1']);assert.equal(r.lentFrom,'b');assert.equal(r.boss.name,'boss');assert.equal(r.mid,null);ok('빈 명단 → 바로 앞 장 일반 몹, 보스·중간보스는 그대로');}
{calls.length=0;const x=R('a'),r=lend(x,'a',['a','b'],rosterOf);assert.equal(r,x);assert.equal(r.normal.length,2);assert.equal(r.lentFrom,undefined);assert.equal(calls.length,0);ok('명단이 있는 장은 손대지 않고 다른 장도 만들지 않음');}
{const r=lend(R('duel2'),'duel2',['a','bad','duel','duel2','c'],rosterOf);assert.equal(r.lentFrom,'a');ok('앞 장도 비었거나 오류면 더 앞으로');}
{const r=lend(R('duel'),'duel',['duel','duel2','c'],rosterOf);assert.equal(r.lentFrom,'c');ok('앞에 없으면 뒤 장에서');}
{for(const ids of [[],['duel'],null,undefined]){const r=lend(R('duel'),'duel',ids,rosterOf);assert.equal(r.normal.length,0);}assert.equal(lend(null,'x',['a'],rosterOf),null);assert.equal(lend(R('duel'),'zzz',['a','b'],rosterOf).lentFrom,'b');ok('빈 목록·없는 이름·없는 명단에도 오류 없음');}
{calls.length=0;lend(R('duel'),'duel',['a','sm1006:P','duel'],rosterOf);assert.deepEqual(calls,['a']);ok('사몽 장(지역이 아님)은 건너뜀');}
{const s=W.waveStep({n:1,phase:'spawn',left:59,rest:0,done:0,fight:0},300,0);assert.equal(s.w.phase,'spawn');ok('물결은 left 가 남으면 넘어가지 않음(멈춤의 조건, 규칙은 그대로)');}
{const s=rd('survival-r600.js'),i=s.indexOf('function buildRoom('),b=s.slice(i,i+500);assert.match(b,/lendNormals\(/);assert.match(b,/!duel/);ok('본진 장을 만들 때만 빌리고 일기토 방은 그대로');}
assert.equal(rd('survival-r600.js'),fs.readFileSync(path.join(dir,'../runtime-text/survival-r600.js'),'utf8'));ok('client-source = runtime-text');
console.log('PASS r1575',n);
