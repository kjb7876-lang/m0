// R2865 CPU 검사: 윤서하가 부르는 영웅이 한 명으로 줄었어도(R2740) 소집 전체의 피해는 예전과 비슷하게.
//  예전에는 레벨마다 늘어 최대 일곱 명, 저마다 공격력 0.25배였다. 이제 한 명이 '그때 왔을 인원'의 몫을 함께 진다.
//  잰 값(8초, 허수아비 여섯): 일곱 명 약 6,840, 같은 세기의 한 명은 영웅마다 1,070~1,800(뽑히는 비중으로 평균 약 1,460) → 일곱 명 몫 = 4.7배.
//  처음에는 두 영웅만 재고 3.5배로 어림했다가, 일곱 영웅을 모두 재어 바로잡았다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');let pass=0,fail=0;const ok=(n,c)=>{if(c){pass++;console.log('PASS',n);}else{fail++;console.log('FAIL',n);}};
const near=(a,b,e=1e-9)=>Math.abs(a-b)<=e;
for(const f of ['passive-unlock-r1025.js','seoha-epoch-r949.js'])ok(f+': runtime-text 사본 = client-source',C(f)===fs.readFileSync(path.join(R,'runtime-text',f),'utf8'));
// ── 예전 인원 셈(R1025) ──
function unlock({survival=false,lv=1,hero='seoha',visited=[]}={}){const st={lv};const c={console,JSON,Math,Number,Object,Array,String,Set,Map,isFinite,localStorage:{getItem:()=>null},setInterval(){},player:{hero,hp:1,level:lv},visited:new Set(visited),progress:{},__STORYWORLD_SURVIVAL_R600__:{here:()=>survival,state:()=>st}};c.window=c;vm.createContext(c);vm.runInContext(C('passive-unlock-r1025.js'),c);return{api:c.__STORYWORLD_PASSIVE_UNLOCK_R1025__,set(v){st.lv=v;c.player.level=v;}};}
const crowd=(u,ex=['seoha'])=>{try{return u.api.summonCrowd('seoha',ex);}catch(_){return NaN;}},ALL=['dreamRest','u201','restEp1b','restU2','kair01','hando01'].map(z=>'STORY:'+z);
{const u=unlock({visited:ALL}),at=v=>{u.set(v);return crowd(u);};
 ok('스토리: 14레벨 0명, 15·24레벨 1명, 25레벨 2명, 75레벨부터 7명',at(14)===0&&at(15)===1&&at(24)===1&&at(25)===2&&at(74)===6&&at(75)===7&&at(777)===7);
 u.set(777);ok('조종 영웅을 빼면 그만큼 준다',crowd(u,['seoha','hunter'])===6);
 ok('그래도 실제로 오는 것은 한 명(R2740)',u.api.summonList('seoha',['seoha']).length===1);
 u.set(NaN);ok('레벨이 이상해도 0',crowd(u)===0);}
{const u=unlock({lv:777,visited:['STORY:dreamRest']});ok('이야기가 열린 영웅만 센다(헌터·슬레이어 둘)',crowd(u)===2);}
{const u=unlock({lv:777});ok('아무도 안 열렸으면 0',crowd(u)===0);}
{const u=unlock({survival:true}),at=v=>{u.set(v);return crowd(u);};ok('무한생존: 3레벨 0, 4레벨 1, 6레벨 2, 16레벨부터 7',at(3)===0&&at(4)===1&&at(6)===2&&at(15)===6&&at(16)===7&&at(99)===7);}
{const u=unlock({lv:777});ok('다른 영웅의 패시브는 0',(()=>{try{return u.api.summonCrowd('hunter',[])===0;}catch(_){return false;}})());}
// ── 부른 영웅의 공격력(R949): 예전 r949 검사의 판을 그대로 빌린다 ──
const old=fs.readFileSync(path.join(R,'qa/r949/r949-cpu-check.cjs'),'utf8'),a=old.indexOf(" const HIDS="),b=old.indexOf(" let g=env();");
const env=new Function('vm','src',old.slice(a,b)+';return {env,step,mob,heroHit,A};')(vm,C('seoha-epoch-r949.js'));
function run(n,{list=['hwando'],bad}={}){const g=env.env();if(n!==null)vm.runInContext(`window.__STORYWORLD_PASSIVE_UNLOCK_R1025__={mask:(h,a)=>a,share:()=>1,weights:(h,w)=>w,unlocked:()=>true,summonOpen:()=>true,summonList:()=>${JSON.stringify(list)}${bad?'':`,summonCrowd:()=>${n}`}}`,g);
 env.A(g).qaForce('heroes');g.room.enemies.push(env.mob('a',12,10));env.heroHit(g,'a');env.step(g,60,.05);const h=g.hits.filter(h=>h.ally);return{v:h.map(x=>x.v),own:vm.runInContext('attackPower()',g),n:env.A(g).inspect().summons.length};}
const same=(r,x)=>r.v.length>=2&&r.v.every(v=>near(v,x,1e-6)),K=n=>10*.25*(1+(n-1)*.62);
ok('한 명이 올 레벨이면 예전 그대로 0.25배',same(run(1),2.5));
{const r=run(7);ok('일곱 명이 올 레벨이면 한 명이 예전 합계(잰 값의 4.7배)를 낸다',same(r,K(7))&&near(K(7)/2.5,4.72));ok('오는 영웅은 그대로 한 명',r.n===1);ok('윤서하 자신의 공격력은 그대로',near(r.own,10));}
{const L=[1,2,3,4,5,6,7].map(n=>run(n).v[0]);ok('인원이 늘 때마다 고르게 세진다(뒷걸음 없음)',L.every((v,i)=>near(v,K(i+1),1e-6)));}
ok('인원 값이 이상하면(없음·NaN·0·음수·너무 큼) 0.25배 ~ 일곱 명 몫 안',same(run(1,{bad:true}),2.5)&&same(run('NaN'),2.5)&&same(run(0),2.5)&&same(run(-3),2.5)&&same(run(99),K(7)));
ok('R1025 가 없어도 0.25배로 돈다',same(run(null),2.5));
{const g=env.env();vm.runInContext(`window.__STORYWORLD_PASSIVE_UNLOCK_R1025__={mask:(h,a)=>a,share:()=>1,weights:(h,w)=>w,unlocked:()=>true,summonOpen:()=>true,summonList:()=>['hwando'],summonCrowd:()=>7}`,g);env.A(g).qaForce('collapse');g.room.enemies.push(env.mob('a',12,10));env.heroHit(g,'a');env.step(g,60,.05);const h=g.hits.filter(h=>h.s&&h.s.r949);ok('시간 붕괴의 피해는 그대로 0.45배',h.length>2&&h.every(x=>near(x.v,4.5,1e-6)));}
console.log(`R2865 seoha power: ${pass} pass, ${fail} fail`);process.exit(fail?1:0);
