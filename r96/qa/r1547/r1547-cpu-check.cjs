// R1547 서 있기만 하던 몹·보스가 공격을 시작한다 — CPU 검사(가짜 엔진). 실제 엔진은 r1547-browser·r1547-boss-browser·attack-census(헤드리스).
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..');let n=0;
const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const rd=(b,p)=>{try{return fs.readFileSync(path.join(b,p),'utf8');}catch(_){return '';}};
const F='mob-reach-r1547.js',src=rd(R,'client-source/'+F),html=rd(R,'runtime-text/index.html');
ok(src&&rd(R,'runtime-text/'+F)===src,'① 실행본 사본 = 원본');ok(html.split('<script src="./'+F+'"></script>').length===2,'① 태그 한 번');
ok(rd(R,'runtime-inputs.json').includes('"'+F+'"')&&rd(R,'runtime-manifest.json').includes('"'+F+'"'),'① 입력·목록');ok(rd(ROOT,'scripts/verify-r96-public.py').includes("'"+F+"'"),'① 공개 확인 목록');ok(rd(ROOT,'.github/workflows/pages.yml').includes('r1547-cpu-check.cjs'),'① CI 줄');
function engine(o={}){const ask=[],timers=[],sb={console,Math,JSON,Number,String,Object,Array,Map,WeakMap,Set,Date:{now:()=>sb.now},now:1e6,Promise,time:10,loading:false,room:{enemies:[]},imageCache:new Map(),
  localStorage:{getItem:()=>o.off?'{"on":false}':null,setItem(){}},setTimeout:f=>{timers.push(f);},setInterval:f=>{sb.beat=f;}};sb.window=sb;
 sb.readyImage=p=>{const r=sb.imageCache.get(p);return r&&r.ready?r:null;};sb.addImage=p=>{ask.push(p);if(!sb.imageCache.has(p))sb.imageCache.set(p,{ready:false});return {promise:{catch(){}}};};sb.ask=ask;
 sb.__STORYWORLD_STORY_COMBAT_R54__={frameSet:e=>e.poses||{},validFrame:f=>!!sb.readyImage(f&&f.path)};
 const M={canPhysical:e=>e.phys!==false,canPrepare:(e,k)=>e.allow?.[k]??false};if(!o.late)M.__r425=true;
 sb.__STORYWORLD_HOSPITAL_MOTION_R53__=M;sb.timers=timers;vm.createContext(sb);vm.runInContext(src,sb,{filename:F});return sb;}
const mob=o=>({id:'m',hp:10,...o});
const hold=(sb,e,secs,k='melee',dt=1/60)=>{let r=false;for(let t=0;t<secs&&!r;t+=dt){sb.time+=dt;r=sb.__STORYWORLD_HOSPITAL_MOTION_R53__.canPrepare(e,k);}return r;};
{const sb=engine(),e=mob();ok(hold(sb,e,.3)===false,'② 0.3초까지는 예전처럼 다가가게 둔다');ok(hold(sb,e,.2)===true,'② 0.35초 넘게 막히면 선 자리에서 시작');ok(hold(sb,e,.3)===false,'② 시작한 뒤에는 새로 센다');}
{const sb=engine(),e=mob();hold(sb,e,.3);sb.time+=.5;ok(hold(sb,e,.3)===false,'② 물음이 끊기면 새로 센다');sb.time-=5;ok(hold(sb,e,.3)===false,'② 시간이 되돌아가도 새로 센다');}
ok(hold(engine(),mob({allow:{melee:true}}),.02)===true,'② 안쪽이 허락하면 바로');
for(const [m,e,k] of [['원거리 준비',mob(),'ranged'],['공격 그림 없음',mob({phys:false}),'melee'],['죽은 몹',mob({hp:0}),'melee'],['이미 공격 중',mob({attack:{}}),'melee'],['페르소나',mob({persona:true}),'melee']])ok(hold(engine(),e,2,k)===false,'③ 허락하지 않음: '+m);
ok(hold(engine({off:true}),mob(),2)===false,'③ 끄기 스위치');
{const sb=engine({late:true});ok(!sb.__STORYWORLD_HOSPITAL_MOTION_R53__.__r1547&&sb.timers.length===1,'④ R425 가 감싸기 전에는 기다림');sb.__STORYWORLD_HOSPITAL_MOTION_R53__.__r425=true;sb.timers.shift()();ok(sb.__STORYWORLD_HOSPITAL_MOTION_R53__.__r1547===true,'④ 그 뒤 바깥에 섬');}
{const sb=engine({late:true});for(let i=0;i<90&&sb.timers.length;i++)sb.timers.shift()();ok(sb.__STORYWORLD_HOSPITAL_MOTION_R53__.__r1547===true&&!sb.timers.length,'④ R425 가 끝내 없으면 기다리다 섬');}
{const sb=engine(),boss=mob({boss:true,poses:{windup:{path:'b.png'},strike:{path:'b.png'}}});sb.room.enemies=[boss,mob({hp:0,poses:{attack:{path:'dead.png'}}})];sb.beat();ok(sb.ask.join()==='b.png','⑤ 산 적의 빠진 자세 그림만 한 번 청함 '+sb.ask);
 sb.beat();ok(sb.ask.length===1,'⑤ 기다리는 동안 다시 청하지 않음');sb.imageCache.set('b.png',{ready:false,error:'x'});sb.now+=6100;sb.beat();ok(sb.ask.length===2&&!sb.imageCache.get('b.png').error,'⑤ 실패한 그림은 6초 뒤 다시');
 sb.imageCache.set('b.png',{ready:true});sb.now+=6100;sb.beat();ok(sb.ask.length===2,'⑤ 준비되면 더 청하지 않음');sb.loading=true;boss.poses={attack:{path:'c.png'}};sb.beat();ok(sb.ask.length===2,'⑤ 지역 불러오는 중에는 쉼');}
{const z=rd(R,'client-source/samong-zones-r115.js');ok(/u\.swing=time\+SWING;e\.storyAttackState5='attackA'/.test(z)&&/if\(d>=1\.5\)continue;x\.hit=time;try\{damagePlayer/.test(z),'⑥ 잠입 순찰자: 공격 동작 뒤, 닿아 있을 때만 피해');}
{const d=rd(R,'client-source/mob-dir-art-r1377.js'),i=d.indexOf('function attackOf('),j=d.indexOf('/* R1472',i),f=vm.runInNewContext('(()=>{const T=()=>0;'+d.slice(i,j)+'return attackOf;})()');const e=q=>({combatProfile:{},r1210:q}),st={};
 const a=f(e({mode:'windup',t0:5,windup:1,count:2}),st,5.5),b=f(e({mode:'fire',t0:6,windup:1,count:3}),st,6.1);ok(a&&a.ph==='windup'&&Math.abs(a.p-.5)<1e-9,'⑦ 원거리(R1210) 겨누는 동안 공격 준비 칸');ok(b&&b.ph==='active'&&b.key===a.key,'⑦ 쏘는 순간은 같은 공격의 치는 칸');
 ok(f(e({mode:null,t0:6,count:3}),st,7)===null&&f(e(undefined),st,7)===null,'⑦ 끝나면 공격 아님');ok(f({combatProfile:{},attack:{elapsed:.1,shape154:{windup:.4,active:.1,recovery:.2}},r1210:{mode:'windup',t0:0,windup:1,count:0}},st,.5).ph==='windup','⑦ 실제 근접 공격이 먼저');
 {const m=rd(R,'client-source/mob-motion-consistency-r1226.js'),i=m.indexOf('const casts=new WeakMap();'),j=m.indexOf('\n const remain=',i),g=vm.runInNewContext('(()=>{const fin=Number.isFinite;'+m.slice(i,j)+'return null;}return attackPhase;})()',{time:5.8});
  const w=(mode,t0,o)=>g({hp:1,r1210:{mode,t0,windup:1,aim:{a:1}},...o});ok(w('windup',5.6).cell===0&&w('windup',5).cell===1&&w('fire',5.7).cell===2&&w('fire',5.7).angle===1,'⑦ R1226 공격 칸도 겨누기 0→1, 쏘기 2');ok(w(null,5)===null&&w('fire',5.7,{hp:0})===null,'⑦ 끝났거나 죽었으면 없음');ok(w('windup',5,{attack:{elapsed:.9,shape154:{windup:.45,active:.15}}}).kind==='melee','⑦ 실제 근접 공격이 먼저(R1226)');}
 const y=rd(R,'client-source/dys-ranged-r1210.js');ok(/if\(prefs\.on&&s&&\(s\.mode==='windup'/.test(y),'⑦ 보스도 겨누기·쏘기 동안 공격 자세');}
{const u=rd(R,'client-source/mob-unique-r248.js'),i=u.indexOf('function rangedFrame('),f=i<0?()=>'없음':vm.runInNewContext('(()=>{const T=()=>10;'+u.slice(i,u.indexOf('\n',i))+'return rangedFrame;})()');
 ok(f({rangedWindup:.4})===8&&f({r1210:{mode:'windup'}})===8,'⑧ 이름 시트(R248) 몹: 원거리 겨누기는 준비 칸 '+f({rangedWindup:.4}));ok(f({r1210:{mode:'fire'}})===9,'⑧ 쏘는 순간은 치는 칸');
 const c=(a,b)=>f({storyAttackState5:'attackA',storyAttackStart5:a,storyAttackUntil5:b});ok(c(9.9,10.9)===9&&c(9.4,10.4)===10&&c(9.1,10.1)===11,'⑧ 발사·시전은 치기→거두기');ok(c(8,9.9)===-1&&f({})===-1&&f({rangedWindup:0,r1210:{mode:null}})===-1,'⑧ 끝나면 공격 칸 아님');ok(f({attack:{elapsed:.1},rangedWindup:.4})===-1,'⑧ 실제 근접 공격은 원래 계산이 맡음');}
{const u=rd(R,'client-source/survival-r600.js'),i=u.indexOf('const tokenWait='),j=u.indexOf('function attackTokens(',i),o=i<0?null:vm.runInNewContext('(()=>{'+u.slice(i,j)+'return tokenOrder;})()');const p={x:0,y:0},m=(id,x,rng=1.65)=>({id,x,y:0,combatProfile:{attackShape:{range:rng}}}),ids=(L,t)=>o?o(L.slice(),p,t).map(e=>e.id).join(''):'없음';
 const a=m('a',.9),b=m('b',1.5),c=m('c',6);ok(ids([c,b,a],10)==='abc','⑨ 생존 공격 차례: 처음엔 가까운 몹부터 '+ids([c,b,a],10));ok(ids([a,b,c],10.3)==='abc','⑨ 잠깐 기다린 것으로는 안 바뀜');
 for(let t=10.3;t<12.6;t+=.1)ids([b,c],t);ok(ids([a,b,c],12.6)==='bac','⑨ 닿는 자리에서 2초 넘게 기다린 둘째 줄이 먼저(멀리 있는 몹은 오래 기다려도 뒤) '+ids([a,b,c],12.6));
 ok(ids([a,b,c],20)==='abc','⑨ 물음이 끊기면(공격했거나 죽음) 새로 센다');}
{const u=rd(R,'client-source/samong-shades-r200.js'),i=u.indexOf('function cellFor('),j=u.indexOf('function frameOf(',i),f=vm.runInNewContext('(()=>{const T=()=>10,hash=()=>0;'+u.slice(i,j)+'return cellFor;})()'),m={move:[0,1,2,3],attack:[4,5,6,7,8]},c=o=>f({hp:1,moving:true,...o},m);
 const sw=(a,b)=>c({storyAttackState5:'attackA',storyAttackStart5:a,storyAttackUntil5:b});ok(sw(10.3,10.7)===4&&sw(10,10.4)>=5&&sw(9.65,10.05)===8,'⑩ 사몽 잔영(R200, 잠든 순찰자): 휘두르는 동안 공격 칸 '+[sw(10.3,10.7),sw(10,10.4),sw(9.65,10.05)]);ok(c({r1210:{mode:'windup'}})===4&&c({r1210:{mode:'fire'}})===6,'⑩ 원거리 겨누기·쏘기도 공격 칸');
 ok(sw(9,9.4)<4&&c({})<4&&sw(12,12.4)<4,'⑩ 끝났거나 아직이면 걷기 칸');ok(f({hp:0,storyAttackState5:'attackA',storyAttackStart5:10,storyAttackUntil5:10.4},m)===0,'⑩ 쓰러지면 공격 칸 아님');}
console.log(process.exitCode?'R1547 CPU 실패':'R1547 CPU 통과 '+n);
