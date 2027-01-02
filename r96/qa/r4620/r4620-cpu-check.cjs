// R4620 무한의 탑 완전 3D 의 보스가 본편과 같은 네 공격·무너짐·포효의 몸동작을 쓰는지 잰다(Node, GPU 없음).
//  사용자 2027-01-01 "모든모드에 적용하는거알지?". R4607 은 싸움 차례만 새것이고, 몸은 옛 평타 둘(attack·attack2)을 번갈아 쳤다.
//  ① 네 공격이 있는 층마다 무기가 닿는 때 = 탑이 피해를 주는 때(보통·늦춰 치기·분노·되풀이), 연타 둘째도 ② 싸움의 머리가 어떤 공격인지 몸까지 넘긴다(진짜 mount 를 거쳐)
//  ③ 탑의 몸: 예고 시계를 따라가고, 연타 사이에 끊기지 않고, 끊긴 공격은 버리고, 빈틈에는 무너지고, 분노에는 포효한다 ④ 네 공격이 없는 몸·모르는 이름은 옛 길 ⑤ 본편의 연타 간격은 그대로
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/';
let n=0;const bad=[];const ok=(m,c,x)=>{n++;if(!c)bad.push(m+(x===undefined?'':' '+JSON.stringify(x)));},near=(a,b,e)=>Math.abs(a-b)<=e,read=f=>fs.readFileSync(f,'utf8');
const win={};win.window=win;const ctx={window:win,navigator:{webdriver:false},localStorage:{getItem:()=>null,setItem(){}},location:{search:''},console,performance:{now:()=>0},requestAnimationFrame:()=>0,setInterval:()=>0,setTimeout:()=>0,clearTimeout(){},document:{getElementById:()=>null,querySelector:()=>null,createElement:()=>({style:{},getContext:()=>null,appendChild(){},setAttribute(){}}),addEventListener(){},baseURI:'http://x/'},URL};
win.addEventListener=()=>{};win.StoryPhase1={ThreeRenderer:class{render(){}}};ctx.globalThis=win;vm.createContext(ctx);for(const f of [...'abcde'].map(c=>'boss3d-kinds-'+c+'.js').concat('boss3d-atelier-r1590.js','tower-full3d-r1487.js','tower-boss3d-r2490.js','tower-duel-r4607.js'))vm.runInContext(read(CS+f),ctx,{filename:f});
const A=win.__STORYWORLD_BOSS3D_R1590__,B=win.__STORYWORLD_TOWER_BOSS3D_R2490__,D=win.__STORYWORLD_TOWER_DUEL_R4607__,M=win.BOSS_MOVES_R4165,{MOVES}=D.pure,plan=B.pure.plan||(()=>null);
const floors=JSON.parse(read(ROOT+'/r96/qa/r2490/floors.json')),kids=[...new Set(floors.map(f=>A.rig.find(f.name,f.zone)).filter(Boolean))],four=kids.filter(k=>M.make(k,{move:'chop'}));
// ①
ok('네 공격이 있는 층이 마흔 이상',four.length>=40,{four:four.length,no:kids.filter(k=>!four.includes(k))});
for(const id of four)for(const k of 'cstx')for(const [nm,w] of [['보통',1],['늦춤',0],['분노',.92],['되풀이',.7]]){const m=MOVES[k],s=nm==='늦춤'?m.wind+.5:m.wind*w,p=plan(k,s,m),q=p&&M.make(id,p);if(!q){ok(`${id} ${k} ${nm}: 몸동작`,false);continue;}
 ok(`${id} ${k} ${nm}: 닿는 때`,near(q.contacts[0],s,1/120),[q.contacts[0],s]);if(k==='t')ok(`${id} 연타 둘째`,q.contacts.length===2&&near(q.contacts[1],s+m.again,1/120),q.contacts);
 /* 걷기 시작하면 남은 마무리를 접는 때(마무리의 82%)가 탑의 마무리가 끝나는 때와 같다: 발을 끌며 걷거나 일찍 굳지 않는다 */const last=q.contacts[q.contacts.length-1],cut=q.recover+(q.dur-q.recover)*.82;ok(`${id} ${k} ${nm}: 마무리`,near(cut,last+m.rec,.06),[cut,last+m.rec]);}
// ② 진짜 mount
{const S={};const src=read(CS+'tower-duel-r4607.js');ok('mount 가 공격 글자를 떨어뜨리지 않는다',/act:\(c,s,k,m\)=>tell\(o\.act,c,s,k,m\)/.test(src));
 const calls=[],b={x:0,z:-3,yaw:Math.PI,hp:1,st:'chase',t:0,flinch:0,scale:1,enr:false,dead:false},h={x:0,z:0,dash:null,dead:false};
 const br=D.pure.brain({order:'cstx',h:'none',size:1.5},{boss:()=>b,hero:()=>h,posts:()=>[[-8,-8],[8,-8],[-8,8],[8,8]].map(([x,z])=>({x,z,y:4})),aim:(a,c)=>c,move(x,z){b.x+=x;b.z+=z;},drag(){},hurt:()=>true,act:(c,s,k,m)=>calls.push([c,+s.toFixed(3),k,m&&m.rec]),ring(){},sfx(){},land(){},whip(){},back(){},open(){},turn(){},fx(){}});
 for(let i=0;i<60*9;i++)br.step(1/60);const ks=calls.map(c=>c[2]);ok('네 공격과 연타 둘째의 글자가 모두 온다',['c','s','t','t2','x'].every(k=>ks.includes(k)),calls.slice(0,6));ok('옛 이름도 그대로 온다',calls.every(c=>c[0]===(c[2]==='x'||c[2]==='t2'?'attack2':'attack')&&c[3]>0),calls.slice(0,6));
 ok('탑이 몸에 먼저 묻고, 못 하면 옛 길로',/act:\(c,s,k,m\)=>\{[^\n]*\.four\?\.\(k,s,m\)[^\n]*play\(R\.boss3d,c/.test(read(CS+'tower-full3d-r1487.js')));}
// ③ 탑의 몸(그림 없이 시계만)
if(B.pure.clock){const P=B.pure;{const e={},S={t:0,atk:null,cast:null},L={id:'rootkeeper'},C=P.clock(L,S,e,M,null);ok('내려치기를 받는다',C.four('c',.75,MOVES.c)===true&&e.attack&&e.attack.r4093.move==='chop');
  let st={st:'wind',t:.75};for(let i=0;i<45;i++){st.t=Math.max(0,.75-(i+1)/60);C.tick(1/60,st);}ok('예고 시계를 따라간다',near(e.attack.elapsed,.75,.02),e.attack.elapsed);L.act={src:e.attack,el:.74};C.tick(1/60,{st:'rec',t:.6});ok('닿은 뒤에는 끝까지 흘려 보낸다',e.attack===null&&L.act&&L.act.el>=.75);}
 {const e={},S={t:0},L={id:'rootkeeper'},C=P.clock(L,S,e,M,null);C.four('t',.85,MOVES.t);const a=e.attack;C.tick(.02,{st:'wind',t:0});ok('연타 둘째는 새 공격이 아니라 이어짐',C.four('t2',.58,MOVES.t)===true&&e.attack===a);C.tick(.02,{st:'wind',t:.3});ok('둘째 대의 시계',near(a.elapsed,.85+.58-.3,1e-6),a.elapsed);const was=a.elapsed;C.tick(.02,{st:'wind',t:.5});ok('시계가 거꾸로 가지 않는다',a.elapsed>=was);}
 {const e={},S={t:0},L={id:'rootkeeper'},C=P.clock(L,S,e,M,null);C.four('x',1.5,MOVES.x);L.act={src:e.attack,el:.4};C.tick(.02,{st:'chase',t:0});ok('예고 중에 끊기면 버린다',e.attack===null&&L.act===null);}
 {const e={},S={t:0},L={id:'없는몸'},C=P.clock(L,S,e,M,null);ok('네 공격이 없는 몸은 옛 길',C.four('c',.75,MOVES.c)===false&&!e.attack);ok('모르는 글자도 옛 길',P.clock({id:'rootkeeper'},{},{},M,null).four('z',.75,MOVES.c)===false);ok('첫 대 없이 온 둘째는 옛 길',P.clock({id:'rootkeeper'},{},{},M,null).four('t2',.58,MOVES.t)===false);ok('망가진 시간',P.clock({id:'rootkeeper'},{},{},M,null).four('c',NaN,MOVES.c)===false);}
 {const e={},S={t:3},got=[],L={id:'rootkeeper',big:{}},C=P.clock(L,S,e,M,(q,name,o)=>{got.push([name,o.hold]);return {dur:1};});C.four('c',.75,MOVES.c);ok('빈틈에는 무너진다',C.big('stagger',2.3)===true&&got[0][0]==='stagger'&&near(got[0][1],2.3,1e-9)&&e.attack===null&&L.big.soft===true,got);ok('분노에는 포효한다',C.big('roar',1.3)===true&&got[1][0]==='roar');const N=P.clock(L,S,e,M,()=>null);ok('큰 동작이 없으면 옛 길',N.big('stagger',2)===false);}
}else ok('탑의 몸 시계',false);
{const T=read(CS+'tower-full3d-r1487.js');ok('빈틈과 분노도 몸에 먼저 묻는다',/open:sec=>\{[^\n]*\.big\?\.\('stagger',sec\)/.test(T)&&/turn:sec=>\{[^\n]*\.big\?\.\('roar',sec\)/.test(T)&&/api\.turn\(RULE\.roar\)/.test(read(CS+'tower-duel-r4607.js'))&&/turn:sec=>\{pop=1;tell\(o\.turn,sec\);\}/.test(read(CS+'tower-duel-r4607.js')));ok('본편의 몸을 그대로 빌린다',typeof A.rig.act==='function'&&typeof A.rig.adopt==='function');}
// ⑤
{const q=M.make('rootkeeper',{move:'twin',windup:.85,active:.14,recovery:1.35});ok('본편의 연타 간격 .55초 그대로',near(q.contacts[1]-q.contacts[0],.55,1e-9));for(const g of [0,-1,NaN,9,undefined]){const v=M.make('rootkeeper',{move:'twin',windup:.85,gap:g});ok('망가진 간격 '+g,v.contacts[1]-v.contacts[0]>=.3&&v.contacts[1]-v.contacts[0]<=1.2+1e-9,v.contacts);}}
for(const f of ['boss3d-atelier-r1590.js','tower-full3d-r1487.js','tower-boss3d-r2490.js','tower-duel-r4607.js'])ok('runtime-text 사본이 같다: '+f,read(CS+f)===read(RT+f));
for(const b of bad.slice(0,+process.env.MAX||25))console.log('✗ '+b);console.log(`R4620 탑 보스의 몸동작: ${n-bad.length}/${n}${bad.length?' 실패 '+bad.length:' 모두 통과'}`);process.exit(bad.length?1:0);
