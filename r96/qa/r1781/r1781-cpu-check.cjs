// R1781 무한생존도 2D/3D 버튼을 따른다(사용자 2026-12-23 "무한생존모드에서도 3d하면 몹다 3d나오게",
//  "이야기방 보스는 2d로나오고 무한의탑은 항상 3d로 나오고 차별점임") CPU 검사.
//  R3660: 그 가운데 '이야기방 보스는 2D' 는 사용자 2026-12-30 "이야기문보스들도 다 3d몹으로 대체해" 로 바뀌었다 → 4)와 7)의 이야기의 문은 다른 문과 같이 버튼을 따른다.
//  실제 파일(지정표 4개 + 3D 몹 오버레이 12개)을 vm 에서 돌리고, 가짜 장면에 몹 그림 명령을 넣어 어느 3D 모델을 부르는지 본다. GPU 화면은 r1781-browser.mjs.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',KEY='storyworld.r1396.mob3d';
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;},eq=(a,b,m)=>{assert.strictEqual(a,b,m);n++;};
const OVER={r1312:'mob-3d-r1312.js',r1315:'mob-3d-r1315.js',r1316:'mob-3d-r1316.js',r1317:'mob-3d-r1317.js',r1322:'mob-3d-r1322.js',r1322c:'mob-3d-r1322c.js',r1329:'mob-3d-r1329.js',r1330:'mob-3d-r1330.js',r1338:'mob-3d-r1338.js',r1343:'mob-3d-r1343.js',r1382:'mob-3d-r1382.js',r1410:'mob-3d-hf-r1410.js'};
const API={r1312:'MOB3D_R1312',r1315:'MOB3D_R1315',r1316:'MOB3D_R1316',r1317:'MOB3D_R1317',r1322:'MOB3D_R1322',r1322c:'BOSS3D_R1322C',r1329:'MOB3D_R1329',r1330:'MOB3D_R1330',r1338:'BALROG3D_R1338',r1343:'MOB3D_R1343',r1382:'MOB3D_R1382',r1410:'MOB3D_R1410'};
const surv=(x={})=>({roster:{normal:[],boss:null,mid:null},...x}),room0=(id,x={})=>({id,layer:'STORY',enemies:[],...x});
const settle=()=>new Promise(r=>setTimeout(r,0));

function world({mode='on',room,duel=null,webdriver=false,overlays=false,coarse=false,lowFx=false}={}){
 const store=mode?{[KEY]:mode}:{},raf=[],fetched=[],win={__STORYWORLD_SURVIVAL_WINGS_R1430__:{duelSide:()=>duel}};
 const scene={add(){}},three={scene,T:{Vector3:class{}},projection:{height:720},camera:null,commands:{render(){}}};
 win.__STORYWORLD_PHASE1__={controller:{state:{three}}};
 const ctx={window:win,navigator:{webdriver},location:{search:''},room,player:{x:0,y:0},time:1,settings:{lowFx},matchMedia:()=>({matches:coarse}),console,performance:{now:()=>1},requestAnimationFrame:f=>{raf.push(f);return 1;},setInterval:()=>({unref(){}}),setTimeout,
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},fetch:u=>{fetched.push(String(u));return new Promise(()=>{});},URL,WeakSet,WeakMap};
 const files=['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js',...(overlays?Object.values(OVER):[])];
 vm.createContext(ctx);for(const f of files)vm.runInContext(fs.readFileSync(CS+f,'utf8'),ctx,{filename:f});
 const D=()=>win.__STORYWORLD_MOB_DIM_R1385__;
 return {ctx,win,D,M:win.__STORYWORLD_MOB3D_MASTER_R1396__,fetched,use:(t,k)=>D().use(t,k,false),
  // 몹 한 마리의 몸 그림 명령을 장면에 넣고, 새로 부른 GLB 를 돌려준다
  draw(e,src='assets/x/none.webp'){room.enemies.push(e);const f=raf.splice(0);f.forEach(g=>g());const at=fetched.length;three.commands.render([{kind:'image',key:'k'+e.id,sourcePath:src,owner:{kind:'enemy',id:'enemy:'+e.id,x:0,y:0,boss:!!e.boss,alive:true},style:{globalAlpha:1},order:1}]);return fetched.slice(at);}};}
const K3=[['r1312','guard'],['r1315','knight'],['r1316','trash'],['r1317','rose'],['r1322','manuscript'],['r1322c','hotelChairman'],['r1329','eggkeeper'],['r1330','fireWolf'],['r1338','balrog'],['r1343','jealousyWraith'],['r1382','lucifer'],['r1410','fallenKnight']];

(async()=>{
// 1) 본진: 켜면 표의 3D 종류가 모두 3D, 끄면 모두 2D, 누르는 즉시
{const w=world({room:room0('dist01',{survivalR600:surv()})}),T=w.M.table();let c=0;for(const [k,v] of Object.entries(T)){const [t,kid]=k.split(':');eq(w.use(t,kid),v==='3d','무한생존 켬 '+k);if(v==='3d')c++;}ok(c>=100,'3D 종류 수 '+c);
 for(const [t] of K3)eq(w.D().active(t,false),true,'오버레이 켜짐 '+t);
 w.M.set(false);for(const [t,k] of K3)eq(w.D().use(t,k,true),false,'끔 → 즉시 2D '+t+':'+k);w.M.set(true);eq(w.use('r1316','trash'),true,'다시 켬 → 즉시 3D');}
eq(world({mode:null,room:room0('dist01',{survivalR600:surv()})}).use('r1316','trash'),true,'정한 적 없으면 무한생존도 3D(R2920)');
{const w=world({mode:null,webdriver:true,room:room0('dist01',{survivalR600:surv()})});eq(w.use('r1316','trash'),false,'자동 검사 기준 화면 그대로 2D');}
// 2) 심사를 넘은 탑 전용 모델도 무한생존에서 쓴다. 심사 미달('2d')은 쓰지 않는다. 이야기 지역은 예전 그대로
{const w=world({room:room0('dist02',{survivalR600:surv()})}),s=world({room:room0('dist02')});for(const [k,v] of Object.entries(w.M.towerTable())){const [t,kid]=k.split(':');eq(w.use(t,kid),v==='3d','무한생존 탑 모델 '+k+'='+v);eq(s.use(t,kid),false,'이야기 지역에서는 그대로 2D '+k);}}
// 3) 2D 지역 잠금은 이야기에서만. 무한생존에서는 "다 3D"
for(const z of ['u204','u205','last302','last303']){eq(world({room:room0(z,{survivalR600:surv()})}).use('r1316','trash'),true,'무한생존 '+z);const s=world({room:room0(z)});eq(s.use('r1316','trash'),false,'이야기 잠금 유지 '+z);eq(s.D().active('r1316',false),false,'이야기 잠금 유지 active '+z);}
eq(world({room:room0('dist01',{samongR103:{key:'S-01'}})}).use('r1316','trash'),false,'회귀: 사몽 모드는 그대로 2D');
// 4) 이야기의 문(동쪽) 일기토 방(R3660): 버튼을 따른다(정한 적 없으면 3D). 기본 3D 로 등록된 보스는 새 모델이 맡으므로 그 보스의 옛 3D 만 쉰다
for(const mode of ['on','off',null]){const w=world({mode,duel:'E',room:room0('last301',{survivalR600:surv({duelR1430:true})})});w.M.prefer3d({zone:'last301',name:'타락천사 기사',replaces:'r1410:fallenKnight'});
 const want=mode!=='off';for(const [t,k] of K3){eq(w.D().use(t,k,!want),want&&k!=='fallenKnight','이야기의 문 '+mode+' '+t+':'+k);eq(w.D().active(t,!want),want,'이야기의 문 오버레이 '+mode+' '+t);}
 eq(w.M.want3d(),want,'이야기의 문: 기본 3D 보스 '+mode);eq(w.M.showing(),want,'버튼 표시 '+mode);eq(w.M.toggle(),!want,'이야기의 문에서도 버튼이 듣는다 '+mode);eq(w.M.want3d(),!want,'누르는 즉시 바뀐다 '+mode);}
{const w=world({duel:null,room:room0('last301',{survivalR600:surv({duelR1430:true})})});eq(w.use('r1410','fallenKnight'),true,'어느 문인지 아직 모를 때(손님 첫 순간)도 버튼대로 3D');}
// 남·서 문은 버튼을 따른다. 돌아오는 순간(duelSide null)에도 사몽 명단이면 그대로
for(const side of ['S','W']){const w=world({duel:side,room:room0('ep1a08',{survivalR600:surv({duelR1430:true})})});eq(w.use('r1316','trash'),true,side+' 문 켬 3D');w.M.set(false);eq(w.use('r1316','trash'),false,side+' 문 끔 2D');}
{const w=world({duel:null,room:room0('ep1a08',{survivalR600:surv({duelR1430:true,roster:{samongKey:'S-01'}})})});eq(w.use('r1316','trash'),true,'남·서 문에서 나오는 순간 번쩍이지 않음');}
{const w=world({duel:'E',room:room0('dist01',{survivalR600:surv()})});eq(w.use('r1316','trash'),true,'경계: 문에 들어가는 중이라도 본진 화면은 3D 유지');}
// 5) 무한의 탑은 버튼·휴대폰 성능 단계와 상관없이 3D
for(const mode of ['on','off',null])eq(world({mode,room:room0('last301',{towerR1431:true})}).use('r1410','fallenKnight'),true,'탑 3D '+mode);
{const s=fs.readFileSync(CS+'tower-3d-r1431.js','utf8');ok(!/lowTier\(\)\)(;|stage)/.test(s)&&!/\|\|lowTier\(\)/.test(s),'탑 보스는 낮은 성능 단계라고 2D 로 바꾸지 않음');ok(/S\.lost\|\|force2d/.test(s),'그래픽 연결이 끊겼을 때의 2D 대체는 유지');}
// 6) 기본 3D 보스 등록부: 무한생존 본진에서는 버튼을 따른다
{const r=room0('last301',{survivalR600:surv()});eq(world({mode:null,room:r}).M.want3d(),true,'무한생존 정한 적 없음 → 3D(R2920)');eq(world({mode:'on',room:r}).M.want3d(),true,'켬 → 3D');eq(world({mode:'off',room:r}).M.want3d(),false,'끔 → 2D');}
// 7) 오버레이 12개가 무한생존에서 실제로 그 모델을 부른다(지역 제한이 있던 네 오버레이·짙은 형상 이름 포함)
const T=world({room:room0('dist05')}).M.table();
const CASES=[['r1312','guard',{name:'뿌리에 묶인 근위'},'assets/m/root-bound-ghoul-1.webp'],['r1410','rootTracker',{name:'뿌리 추적자'},'assets/m/root-stalker-r74.webp']/* R1791: 새 모델이 옛 r1312:stalker 를 대신한다 */,['r1410','electrodeWarden',{name:'전극기계수호기사'},'assets/m/mm-knight-1.webp'],['r1410','eggKeeper',{name:'보랏빛 알집지기 · 짙은 형상'}]/* R1793: 새 모델이 옛 r1329:eggkeeper 를 대신한다 */,['r1410','movingTrash',{name:'살아 움직이는 쓰레기들'}]/* R2003: 새 모델이 옛 r1316:trash 를 대신한다 */,['r1410','movingTrash',{name:'살아 움직이는 쓰레기들 · 짙은 형상'}]/* R2003: 새 모델이 옛 r1316:trash 를 대신한다 */,
 ['r1317','rose',{name:'흑장미 눈가린 신도 · 짙은 형상'}],['r1410','relief164',{name:'제출되지 못한 문장 · 짙은 형상'}]/* R2227: 새 모델이 옛 r1322:manuscript 를 대신한다 */,['r1410','emberWolf',{name:'불길 속의 늑대 · 짙은 형상'}],['r1410','emberWolf',{name:'중간보스 · 불길 속의 늑대'}],['r1410','envyHusk',{name:'질투로 얼룩진 망령 · 짙은 형상'}]/* R2004: 새 모델이 옛 r1343:jealousyWraith 를 대신한다 */,['r1382','lucifer',{name:'루시퍼 · 가면 벗은 초천사',boss:true}],
 ['r1322c','hotelChairman',{name:'백색 정장의 호텔 그룹 회장',boss:true}],['r1338','balrog',{name:'발록 · 지옥의 문지기',boss:true}],['r1410','violetAngel',{name:'보라검천사',midboss:true}],['r1410','timeGate05',{name:'시간수문장 05 · 짙은 형상'}],['r1410','twB02',{name:'대수문장 01',boss:true}],['r1410','enemyCommandCraft',{name:'적 지휘 기체',boss:true}]];
for(const [tag,kid,e,src] of CASES)for(const [label,mode,x,duel,want] of [['켬','on',{survivalR600:surv()},null,true],['끔','off',{survivalR600:surv()},null,false],['이야기의 문','on',{survivalR600:surv({duelR1430:true})},'E',true],['이야기의 문 끔','off',{survivalR600:surv({duelR1430:true})},'E',false]]){
 const w=world({mode,duel,overlays:true,room:room0('cult01',x)});eq(w.win['__STORYWORLD_'+API[tag]+'__'].inspect().active,want,tag+' active '+label);
 w.draw({id:'r600:cult01:1',hp:10,...e},src);await settle();const got=w.win['__STORYWORLD_'+API[tag]+'__'].inspect().stats.loads;eq(got>0,want,tag+':'+kid+' '+e.name+' '+label);}
// 무한생존은 몹 이름 끝 번호를 떼고 내므로(R600 spawnAt) 명단(고유 번호)에서 원래 이름을 찾아 그 번호의 모델을 쓴다
{const roster={normal:[{name:'시간수문장 04',nativeId:'k4-4'},{name:'시간수문장 05',nativeId:'k4-5'}],mid:{name:'중간보스 · 시간수문장 01',nativeId:'k4-1'},boss:{name:'대수문장 02',nativeId:'k6-b'}};
 const go=(e,x={})=>{const w=world({overlays:true,room:room0('kair04',{survivalR600:surv({roster}),...x})});w.draw({id:'r600:kair04:1',hp:9,...e});return w.win.__STORYWORLD_MOB3D_R1410__.kindOf('r600:kair04:1');};
 eq(go({name:'시간수문장',nativeId:'k4-5'}),'timeGate05','번호 뗀 이름 → 05 모델');eq(go({name:'시간수문장 · 짙은 형상',nativeId:'k4-4'}),'timeGate04','짙은 형상도 04 모델');eq(go({name:'중간보스 · 시간수문장',nativeId:'k4-1',midboss:true}),'timeGate01','중간보스');eq(go({name:'대수문장',nativeId:'k6-b',boss:true}),'greatGatekeeper02','대수문장 02');
 eq(go({name:'시간수문장',nativeId:'없음'}),null,'경계: 명단에 없으면 아무 번호나 쓰지 않음');eq(world({room:room0('kair04')}).D().fullName({name:'시간수문장',nativeId:'k4-5'}),'시간수문장','회귀: 이야기에서는 이름 그대로');}
{const w=world({overlays:true,room:room0('ep1a01',{survivalR600:surv()})});w.draw({id:'b1',hp:9,boss:true,name:'뿌리의 문지기'},'r409:o:1');eq(w.win.__STORYWORLD_MOB3D_R1315__.inspect().stats.loads,0,'경계: 다른 보스를 탐식의 보스 모델로 바꾸지 않음');}
{const w=world({overlays:true,room:room0('cult01')});for(const t of ['r1312','r1315','r1329','r1338'])eq(w.win['__STORYWORLD_'+API[t]+'__'].inspect().active,false,'회귀: 이야기에서는 지역 제한 그대로 '+t);
 w.draw({id:'m1',hp:9,boss:true,name:'대수문장 01'});eq(w.win.__STORYWORLD_MOB3D_R1410__.inspect().stats.loads,0,'회귀: 탑 모델은 이야기 지역에서 안 부름');}
// 8) 한 화면의 3D 수: 무한생존 물결 상한(PC 60)까지, 이야기는 예전 값 그대로
{const S=room0('dist01',{survivalR600:surv()});eq(world({room:S}).D().liveCap(16),60,'무한생존 PC 60');eq(world({room:room0('dist01')}).D().liveCap(16),16,'이야기 16 그대로');eq(world({room:room0('dist01')}).D().liveCap(6),6,'이야기 6 그대로');eq(world({mode:'off',room:S}).D().liveCap(24),24,'끔이면 그대로');
 for(const f of Object.values(OVER)){const s=fs.readFileSync(CS+f,'utf8');ok(!/order\.slice\(0,MAX_LIVE\)/.test(s)&&/liveCap/.test(s),'상한을 물어봄 '+f);}}
// 8a) R1783: 무한생존에서는 3D 몸을 한 장면에 3구·새 종류 1가지까지만 만든다(단계에 들어갈 때 몰려서 길게 멈추지 않게). 이야기·탑은 예전 그대로
{const D=world({room:room0('kair04',{survivalR600:surv()})}).D(),fr=(f,L)=>L.map(([t,k])=>D.mayCreate(t,k,f));
 eq(fr(1,[['a','x'],['a','x'],['a','x'],['a','x']]).join(),'true,true,true,false','한 장면 3구');
 eq(fr(2,[['a','x'],['a','y'],['a','z']]).join(),'true,true,false','새 종류는 한 장면 1가지');eq(fr(3,[['a','z']]).join(),'true','미룬 종류는 다음 장면');
 let left=60,f=10,n0=0;while(left&&f<200){let k=0;for(let i=0;i<left&&i<60;i++)if(D.mayCreate(i%2?'a':'b','x',f))k++;ok(k<=3,'장면마다 3구 이하');left-=k;f++;n0++;}ok(left===0&&n0<=24,'60마리도 끝까지 다 만들어짐 '+n0+'장면');
 const E=world({room:room0('dist01')}).D();ok([1,2,3,4,5,6].every(()=>E.mayCreate('a','x',1)),'회귀: 이야기는 제한 없음');const U=world({room:room0('dist01',{towerR1431:true})}).D();ok([1,2,3,4,5].every(i=>U.mayCreate('a','k'+i,1)),'회귀: 탑은 제한 없음');
 for(const f2 of Object.values(OVER))ok(/if\(!i&&window\.__STORYWORLD_MOB_DIM_R1385__\?\.mayCreate\?\.\(/.test(fs.readFileSync(CS+f2,'utf8')),'나눠 만들기를 물어봄 '+f2);}
// 8a-2) R1783: 새로 나온 몹은 같은 종류가 이미 잰 몸 크기를 바로 쓴다(재는 30장면 동안 작게 보이지 않게). 무한생존에서만
{const D=world({room:room0('dist01',{survivalR600:surv()})}).D(),e={name:'보랏빛 알집지기'},el={name:'보랏빛 알집지기 · 짙은 형상'};
 eq(D.bodySize('r1329',{kind:'egg',targetU:NaN},e),NaN,'처음엔 모름');eq(D.bodySize('r1329',{kind:'egg',targetU:1.5},e),1.5,'잰 값 그대로');eq(D.bodySize('r1329',{kind:'egg'},e),1.5,'새 몹은 같은 종류 값');
 ok(!Number.isFinite(D.bodySize('r1329',{kind:'egg'},el)),'경계: 큰 정예는 따로');ok(!Number.isFinite(D.bodySize('r1329',{kind:'egg'},{...e,midboss:true})),'경계: 중간보스는 따로');ok(!Number.isFinite(D.bodySize('r1316',{kind:'egg'},e)),'경계: 다른 오버레이는 따로');
 const E=world({room:room0('dist01')}).D();E.bodySize('r1329',{kind:'egg',targetU:2},e);ok(!Number.isFinite(E.bodySize('r1329',{kind:'egg'},e)),'회귀: 이야기는 예전 그대로');
 let k=0;for(const f of Object.values(OVER))if(/prep\?\.\(/.test(fs.readFileSync(CS+f,'utf8')))k++;eq(k,10,'크기를 재는 오버레이 10개가 물어봄');}
// 8a-2b) 심사 1차: 크기를 다 재기 전에는 2D 로 두고(최대 60장면), 작은 크기에서 점무늬가 되는 먹선 껍질을 끄고, 몸통이 작은 거미는 키운다
{const D=world({room:room0('dist01',{survivalR600:surv()})}).D(),e={name:'재 나방'},mk=x=>{const shell={name:'r1316-ink-shell',visible:true},body={name:'body',visible:true};return {kind:'moth',born:10,g:{traverse:f=>[shell,body].forEach(f)},shell,body,...x};};
 let i=mk();eq(D.prep('r1316',i,e,false,11),false,'재는 동안 2D');eq(D.prep('r1316',i,e,false,71),true,'경계: 60장면 넘으면 못 재도 3D');eq(D.prep('r1316',mk(),e,true,11),true,'경계: 죽는 몹은 기다리지 않음');eq(D.prep('r1316',mk({born:80}),e,false,81),true,'한 번 못 잰 종류는 다음 몹부터 기다리지 않음');eq(D.prep('r1316',mk({kind:'cable'}),e,false,11),false,'경계: 다른 종류는 따로 기다림');
 i=mk({targetU:1.2,target:60});eq(D.prep('r1316',i,e,false,11),true,'잰 뒤 3D');eq(i.shell.visible,false,'작으면 먹선 끔');eq(i.body.visible,true,'몸은 그대로');i.target=200;D.prep('r1316',i,e,false,12);eq(i.shell.visible,true,'크면 먹선 켬');
 const j=mk();eq(D.prep('r1316',j,e,false,11),true,'같은 종류 새 몹은 바로 3D');eq(j.targetU,1.2,'잰 크기를 물려받음');
 const s1={kind:'eggkeeper',targetU:1};ok(D.grow('r1329',s1)>1.1&&D.grow('r1329',s1)<1.5,'거미 몸통 키움');eq(D.grow('r1316',{kind:'moth',targetU:1}),1,'다른 몹은 그대로');eq(D.grow('r1329',{kind:'eggkeeper'}),1,'경계: 못 쟀으면 곱하지 않음');
 const E=world({room:room0('dist01')}).D(),q=mk({target:60});eq(E.prep('r1316',q,e,false,11),true,'회귀: 이야기는 기다리지 않음');eq(q.shell.visible,true,'회귀: 이야기 먹선 그대로');eq(q.targetU,undefined,'회귀: 이야기 크기 그대로');eq(E.grow('r1329',s1),1,'회귀: 이야기 거미 그대로');
 const U=world({room:room0('dist01',{towerR1431:true})}).D(),b=mk({target:70});eq(U.prep('r1410',b,{boss:true},false,11),true,'탑은 기다리지 않음');eq(b.shell.visible,false,'탑 쿼터뷰 작은 보스 먹선 끔');}
{const h=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8'),m=/const DIM_WHITE=\{violetAngel:([\d.]+)\}/.exec(h);ok(m&&+m[1]>.4&&+m[1]<.8,'흰 모델(보라검천사)은 하얗게 날아가지 않게 낮춤');ok(h.includes("DIM_WHITE[id]")&&/r1410-hanji-tone-v1'\+/.test(h),'낮춘 재질은 셰이더도 따로');}
// 8a-3) R1782: 이야기용 회상 컷신은 무한의 탑에서 틀지 않는다(틀면 '한 번 본 기록'이 남아 이야기에서 못 본다)
{const src=/^function eligible\(r\)\{.*?\}(?=\/\*|$)/m.exec(fs.readFileSync(CS+'lineart-cine-r880.js','utf8'))[0];
 const f=new Function('r',"const layer='STORY',SCENES=new Set(['dist01']),solo=()=>true,prefs={seen:[]},finished=()=>false,fresh=null;"+src+';return eligible(r);'),R={id:'dist01',layer:'STORY'};
 eq(f(R),true,'회귀: 이야기에서는 그대로 튼다');eq(f({...R,survivalR600:{}}),false,'회귀: 무한생존에서는 안 튼다');eq(f({...R,towerR1431:true}),false,'무한의 탑에서는 안 튼다');}
// 8b) R1782: 본진과 탑 층이 같은 지역이어도 방 찾기·지형 찾기가 탑 방을 돌려준다(두 파일의 실제 줄을 떼어, 무한생존 감싸기가 바깥일 때·안쪽일 때 모두)
{const vm2=require('vm'),SV=fs.readFileSync(CS+'survival-r600.js','utf8'),TW=fs.readFileSync(CS+'tower-3d-r1431.js','utf8');
 const cut=(src,a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);ok(i>=0&&j>i,'조각 '+a.slice(0,30));return src.slice(i,j);};
 const sv=cut(SV,'const towerRoom=','function install(){')+cut(SV,' const EX=window.__STORYWORLD_EXPLORATION__;if(EX',' const enterBase=enterRegion;'),
  own=(/^function ownsRoom\(.*$/m.exec(TW)||[''])[0],tw=own+cut(TW,' const EX=window.__STORYWORLD_EXPLORATION__;if(EX',' const enterBase=enterRegion;');
 for(const order of ['생존이 바깥','탑이 바깥']){
  const c=vm2.createContext({console});vm2.runInContext("var window={__STORYWORLD_EXPLORATION__:{layout:id=>'원래지형:'+id}},zone='dist01',layer='STORY';const G=(f,d)=>{try{return f();}catch(_){return d;}},fail=e=>{throw e;};var base={id:'dist01',exploration:'본진지형'},tower={id:'dist01',towerR1431:true,exploration:'탑지형'},room=base,entering=0,tS=null,stage=null,sS={active:true},back=false;var getRoom=(id,l)=>'원래방:'+id;",c);
  const A="(()=>{const S=sS,stageRoom=base;"+sv+"})();",B="(()=>{const returningWing=()=>back;"+tw.replace(/\bS\b/g,'tS')+";window.__STORYWORLD_TOWER_R1431__={ownsRoom};})();";
  vm2.runInContext(order==='생존이 바깥'?B+A:A+B,c);const q=x=>vm2.runInContext(x,c);
  eq(q("getRoom('dist01','STORY')===base"),true,order+': 본진에서는 본진 방');eq(q("window.__STORYWORLD_EXPLORATION__.layout('dist01')"),'본진지형',order+': 본진 지형');
  q("tS={active:true};stage=tower;entering=1");eq(q("getRoom('dist01','STORY')===tower"),true,order+': 탑에 들어가는 중에는 탑 방');eq(q("window.__STORYWORLD_EXPLORATION__.layout('dist01')"),'탑지형',order+': 탑 지형');
  q("entering=0;room=tower");eq(q("getRoom('dist01','STORY')===tower"),true,order+': 탑 안');eq(q("getRoom('dist02','STORY')"),'원래방:dist02',order+': 다른 지역은 그대로');
  q("back=true");eq(q("getRoom('dist01','STORY')===base"),true,order+': 돌아올 때는 본진 방');q("back=false;tS=null;stage=null;room=base");eq(q("getRoom('dist01','STORY')===base"),true,order+': 나온 뒤 본진 방');}}
// 9) 이야기의 문 조회 함수, 사본, CI 줄
ok(/duelSide:\(\)=>/.test(fs.readFileSync(CS+'survival-wings-r1430.js','utf8')),'어느 문인지 묻는 함수');
for(const f of ['mob3d-master-r1396.js','survival-r600.js','lineart-cine-r880.js','survival-wings-r1430.js','tower-3d-r1431.js',...Object.values(OVER)])eq(fs.readFileSync(ROOT+'/r96/runtime-text/'+f,'utf8'),fs.readFileSync(CS+f,'utf8'),'runtime-text 사본 '+f);
ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r1781/r1781-cpu-check.cjs'),'CI 검사 줄');
console.log('R1781 CPU check OK',n,'assertions');
})().catch(e=>{console.error(e.message,'\n',String(e.stack).split('\n').slice(1,4).join('\n'));process.exit(1);});
