// R2680 일반 몹 규칙 — 게임을 켜지 않고 도는 빠른 검사(정상·경계·회귀). 실제 움직임은 r2680-play-check.cjs 가 잰다.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const R=path.join(__dirname,'../../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let n=0,bad=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log(`${c?'PASS':'FAIL'} ${m}${c||d===undefined?'':' '+JSON.stringify(d).slice(0,300)}`);};
const FILE='mob-rules-r2680.js',src=rd('r96/client-source/'+FILE);
function world(o={}){const walks=[],w={console,Math,Number,JSON,Object,WeakMap,Map,Set,Array,String,setTimeout(){},time:0,player:{x:0,y:0,hp:100},room:{id:'z',enemies:[]},wall:false,localStorage:{v:o.saved||null,getItem(){return this.v;},setItem(k,v){this.v=v;}},document:{readyState:'complete'},addEventListener(){},facing:()=>'left'};
 w.clearLine=()=>!w.wall;w.tickEnemies=()=>{};w.moveAI3=(e,g,dt)=>{walks.push({e,g:{...g},dt});const d=Math.hypot(g.x-e.x,g.y-e.y);if(d>.05){const k=Math.min(1,e.speed*dt/d);e.x+=(g.x-e.x)*k;e.y+=(g.y-e.y)*k;}};w.makeRoom=()=>o.make?.()||w.room;
 w.__STORYWORLD_COOP_SIM_R62__={mode:()=>o.coop||null};w.__STORYWORLD_WORLD_R74__={pursuing:()=>true};w.__STORYWORLD_HOSPITAL_MOTION_R53__={__r1672:true,canPrepare:()=>true};if(o.press)w.__STORYWORLD_PRESS_R1672__={squadOf:o.press};
 w.window=w;vm.createContext(w);vm.runInContext(src,w);const A=w.__STORYWORLD_MOB_RULES_R2680__;
 const mob=(x,y,p={})=>{const e={id:'m'+w.room.enemies.length,name:'숲 고블린',ai:'melee',x,y,homeX:x,homeY:y,hp:100,maxHp:100,speed:3,spawnState:'active',...p};w.room.enemies.push(e);return e;};
 const go=(sec,dt=1/30)=>{for(let t=0;t<sec-1e-9;t+=dt){w.time+=dt;w.tickEnemies(dt);for(const e of w.room.enemies)if(w.__STORYWORLD_WORLD_R74__.pursuing(e))w.moveAI3(e,w.player,dt);else w.moveAI3(e,{x:e.homeX,y:e.homeY},dt);}};return{w,A,mob,go,walks};}
const {A}=world(),P=A.pure,U=A.RULE,run=(s,i,sec,dt=.1)=>{for(let t=0;t<sec-1e-9;t+=dt)s=P.next(s,{d:20,see:true,hit:false,hd:5,ranged:false,dt,...i});return s;};
// ── 발견 ──
ok('발견: 근접 몹은 6.5칸까지 본다(경계)',P.senses(P.fresh(),{d:6.5,see:true})&&!P.senses(P.fresh(),{d:6.51,see:true}));
ok('발견: 원거리 몹은 7.5칸까지 본다(경계)',P.senses(P.fresh(),{d:7.5,see:true,ranged:true})&&!P.senses(P.fresh(),{d:7.51,see:true,ranged:true}));
ok('발견: 벽 너머는 못 보고 두 칸 안의 기척만 안다',!P.senses(P.fresh(),{d:3,see:false})&&P.senses(P.fresh(),{d:2,see:false}));
ok('발견: 0.35초 바라본 뒤 쫓는다',run(P.fresh(),{d:5},.3).mode==='notice'&&run(P.fresh(),{d:5},.6).mode==='chase');
ok('발견: 스쳐 지나가면 다시 쉰다',run(run(P.fresh(),{d:5},.2),{d:12},.1).mode==='rest');
ok('맞으면 거리·벽과 상관없이 곧장 쫓는다',P.next(P.fresh(),{d:18,see:false,hit:true,hd:0,dt:.1}).mode==='chase');
ok('곁의 동료가 부르면 조금 뒤에 나선다',run({...P.fresh(),call:.25},{d:10},.2).mode==='rest'&&run({...P.fresh(),call:.25},{d:10},.4).mode==='chase');
ok('불려도 13칸 밖이면 나서지 않는다',run({...P.fresh(),call:.1},{d:13.5},.4).mode==='rest');
// ── 놓침 ──
const C={...P.fresh(),mode:'chase'};
ok('놓침: 13칸까지는 쫓고 넘으면 그만둔다(경계)',P.next(C,{d:13,see:true,hd:0,dt:.1}).mode==='chase'&&P.next(C,{d:13.1,see:true,hd:0,dt:.1}).mode==='return');
ok('놓침: 안 보인 지 4.5초면 그만두고, 네 칸 안이면 계속한다',run(C,{d:8,see:false},4.3).mode==='chase'&&run(C,{d:8,see:false},4.8).mode==='return'&&run(C,{d:3.9,see:false},9).mode==='chase');
ok('놓침: 잠깐 가렸다 보이면 처음부터 다시 잰다',run(run(run(C,{d:8,see:false},4),{d:8,see:true},.1),{d:8,see:false},4).mode==='chase');
ok('놓침: 제자리에서 18칸 넘게 끌려 나오면 돌아가되, 코앞의 영웅은 놓지 않는다',P.next(C,{d:8,see:true,hd:18.1,dt:.1}).mode==='return'&&P.next(C,{d:6,see:true,hd:30,dt:.1}).mode==='chase');
ok('놓침: 방금 맞았으면 4초 동안은 거리와 상관없이 쫓고 그 뒤에 그만둔다',run(P.next(P.fresh(),{d:16,see:true,hit:true,hd:0,dt:.1}),{d:16},3.8).mode==='chase'&&run(P.next(P.fresh(),{d:16,see:true,hit:true,hd:0,dt:.1}),{d:16},4.3).mode==='return'&&P.next({...C,grace:3},{d:30,see:true,hd:5,dt:.1}).mode==='chase');
{const B={...P.fresh(),mode:'return'};ok('돌아가기: 1.5초 동안은 덜 살피고, 지나면 다시 본다',run(B,{d:5,hd:9},1.2).mode==='return'&&run(B,{d:5,hd:9},2.4).mode==='chase');ok('돌아가기: 제자리에 닿거나 30초가 지나면 쉰다',P.next(B,{d:20,see:false,hd:.6,dt:.1}).mode==='rest'&&(()=>{let s=B,k=0;for(;s.mode==='return'&&k<400;k++)s=P.next(s,{d:20,see:false,hit:false,hd:900-k*.1,dt:.1});return Math.abs(k*.1-30)<.3;})());
 ok('돌아가기: 길이 막혀 3초 동안 가까워지지 못하면 거기서 쉰다(경계)',run(B,{d:20,see:false,hd:9},2.9).mode==='return'&&run(B,{d:20,see:false,hd:9},3.3).mode==='rest');}
ok('무한 왕복이 없다: 그만두는 거리가 알아채는 거리보다 충분히 멀다',U.give>=U.ranged+4);
ok('숫자가 깨져도 쉬는 몹이 덤비지 않는다',P.next(P.fresh(),{d:NaN,see:true,hit:false,hd:NaN,dt:.1}).mode==='rest');
// ── 역할 ──
for(const [a,b] of [['숲 고블린','melee'],['숲 고블린 3','melee'],['피리 고블린 우두머리','ranged'],['개와 늑대의 시간','melee'],['중독의 폐허핵 추격대','ranged'],['시간수문장 01','melee'],['시간수문장 02','ranged'],['상위수문장 60','melee'],['숲 고블린 · 짙은 형상','melee']])ok(`역할: ${a} = ${b}`,P.named(a)===b,P.named(a));
ok('역할: 표에 없는 이름은 정하지 않는다',P.named('모르는 몹')===null&&P.named('')===null&&P.named(undefined)===null);
ok('역할: 표에 없으면 전투 방식으로 정한다',P.roleBy('ranged')==='ranged'&&P.roleBy('hybrid','caster')==='ranged'&&P.roleBy('hybrid','heavy')==='melee'&&P.roleBy('melee','ranged')==='melee');
for(const [k,o] of [['보스',{boss:true}],['중간보스',{midboss:true}],['페르소나',{persona:true}],['사몽 보스',{samongBoss:true}]]){const e={name:'숲 고블린',ai:'melee',...o};ok(`${k}에게는 근접 전용·순간이동 금지를 걸지 않는다`,!A.meleeOnly(e)&&!A.noBlink(e));}
ok('일반 몹은 순간이동하지 않는다',A.noBlink({name:'x'})&&!A.noBlink(null));
// ── 게임 쪽 ──
{const W=world(),e=W.mob(10,0);W.go(3);ok('10칸 밖의 몹은 제자리에 있다(앞지르기 R74 가 쫓으라고 해도)',Math.hypot(e.x-10,e.y)<1.2&&W.A.resting(e),[e.x,e.y]);ok('쉬는 몹은 공격을 준비하지 못한다',W.w.__STORYWORLD_HOSPITAL_MOTION_R53__.canPrepare(e,'melee')===false);
 W.w.player.x=4.5;W.go(1);ok('다가가면 먼저 덤빈다',!W.A.resting(e)&&e.x<9,[e.x]);ok('쫓는 근접 몹: 근접은 되고 쏘기는 안 된다',W.w.__STORYWORLD_HOSPITAL_MOTION_R53__.canPrepare(e,'melee')&&!W.w.__STORYWORLD_HOSPITAL_MOTION_R53__.canPrepare(e,'ranged'));
 W.w.player.x=-30;const x0=e.x;W.go(8);ok('멀어지면 걸어서 제자리로 돌아간다',W.A.resting(e)&&Math.hypot(e.x-e.homeX,e.y-e.homeY)<1.6&&e.x>x0,[e.x,W.A.mode(e)]);ok('돌아가도 체력을 채우지 않는다',e.hp===100);}
{const W=world(),e=W.mob(9,0),f=W.mob(9,3),g=W.mob(9,20);W.go(.3);e.hp-=5;W.go(.1);ok('맞은 몹은 곧장, 곁의 동료는 조금 뒤에, 먼 몹은 그대로',!W.A.resting(e)&&W.A.resting(f)&&(W.go(.6),!W.A.resting(f))&&W.A.resting(g));}
{const W=world({coop:'host'}),e=W.mob(10,0);W.go(.2);ok('협동에서는 예전 그대로',!W.A.resting(e)&&W.w.__STORYWORLD_WORLD_R74__.pursuing(e)===true);}
{const W=world(),e=W.mob(15,0,{combatProfile:{aggro:99}}),b=W.mob(15,2,{boss:true});W.w.room.id='z';W.go(.3);ok('물결 몹(어그로 60 이상)과 보스는 멀리서도 쫓는다',!W.A.resting(e)&&!W.A.resting(b));W.w.room.survivalR600={};const f=W.mob(15,4);W.go(.3);ok('무한생존에서는 모두 몰려온다',!W.A.resting(f));}
{const q={awake:false},W=world({press:()=>q}),e=W.mob(3,0);W.go(1);ok('분대 몹은 분대가 깬 것을 따른다',W.A.resting(e)&&(q.awake=true,!W.A.resting(e)));}
{const W=world();W.w.room.enemies.push({id:'t',name:'숲 고블린',nativeId:'a',r75Tower:true,speed:0,ai:'hybrid',weapon:'heavy',hp:9,x:5,y:5});W.mob(6,6,{nativeId:'a',speed:1.4});W.A.loosen(W.w.room);const t=W.w.room.enemies[0];ok('제자리에 박힌 일반 몹을 풀어 같은 몹의 속도로 걷게 한다',!t.r75Tower&&t.speed===1.4&&t.ai==='melee',t);
 const b={id:'b',name:'교장',boss:true,r75Tower:true,speed:0};W.A.loosen({enemies:[b]});ok('보스의 고정은 건드리지 않는다',b.r75Tower&&b.speed===0);W.A.loosen(null);W.A.loosen({enemies:[null]});ok('빈 방에서도 멈추지 않는다',W.A.inspect().stats.errors===0,W.A.inspect().lastError);}
{const make=()=>({id:'dist06',enemies:[{id:'dist06:mb-dist06',nativeId:'mb-dist06',midboss:true,name:'소환진 검은기둥',path:'p',profile:{midboss:true,combatProfile:{aggro:12}},hp:50,maxHp:50,damage:7,speed:0,stationary:true},{id:'h',nativeId:'dist06-h1',name:'지옥문 파수악마 2',path:'d',profile:{frames:{idle:{path:'d'}}},weapon:'heavy',hp:5,speed:1}]});
 const W=world({make}),m=W.w.makeRoom('dist06').enemies[0];ok('추락 맵의 기둥 중간보스 자리에 걷는 악마가 선다',m.name==='지옥문 파수악마 우두머리'&&m.path==='d'&&m.speed>0&&!m.stationary&&m.midboss,m);ok('id·체력·피해는 그대로(저장·문 조건)',m.id==='dist06:mb-dist06'&&m.maxHp===50&&m.damage===7);
 const V=world({make,saved:'{"things":false}'}),o=V.w.makeRoom('dist06').enemies[0];ok('끄면 기둥이 돌아온다',o.nativeId==='mb-dist06'&&o.stationary);}
{const V=world({saved:'{"on":false}'}),e=V.mob(10,0);V.go(.3);ok('모두 끄면 예전 그대로',!V.A.resting(e)&&!V.A.noBlink(e)&&!V.A.meleeOnly(e)&&!V.A.noThings()&&V.A.roleByName('숲 고블린')===null);const Z=world({saved:'{깨짐'});ok('저장값이 깨져도 켜진 채로 돈다',Z.A.noThings());}
// ── 배선 ──
{const html=rd('r96/runtime-text/index.html'),t=f=>html.indexOf(`<script src="./${f}"></script>`);ok('스크립트가 한 번, 대형(R1672)·판단(R2440) 뒤에 실린다',html.split(FILE).length===2&&t(FILE)>t('press-pattern-r1672.js')&&t(FILE)>t('mob-ai-r2440.js')&&t('mob-ai-r2440.js')>0);
 ok('공개판 확인 목록에 있다',rd('scripts/verify-r96-public.py').includes(`'${FILE}'`));ok('CI 가 두 검사를 돌린다',/r2680-cpu-check\.cjs/.test(rd('.github/workflows/pages.yml'))&&/r2680-play-check\.cjs/.test(rd('.github/workflows/pages.yml')));
 const man=rd('r96/runtime-manifest.json'),ASK=['mob-flank-r230.js','combat-flow-r425.js','mob-gaze-r268.js','mob-motion-r286.js','aggro-chase-r390.js','stranded-r280.js','mob-unstick-r1424.js','dys-ranged-r1210.js','press-pattern-r1672.js','combat-r170.js','props-static-r105.js','summoning-r251.js'];
 for(const f of[FILE,'motion-fx-r1229.js',...ASK]){const a=rd('r96/client-source/'+f),h=crypto.createHash('sha256').update(a).digest('hex');ok(`배포 사본·목록 해시가 원본과 같다 ${f}`,rd('r96/runtime-text/'+f)===a&&man.includes(h));}
 ok('몹을 옮기거나 쏘는 파일이 모두 이 규칙을 묻는다',ASK.every(f=>/__STORYWORLD_MOB_RULES_R2680__/.test(rd('r96/client-source/'+f))));}
console.log(`R2680 CPU ${n-bad}/${n}`);process.exit(bad?1:0);
