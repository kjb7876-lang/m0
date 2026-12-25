// R1684 맞은 자리에 그 적의 것이 남는다 — CPU 검사(화면 검증 아님). 진짜 엔진으로 도는 검사는 r1684-play-check.cjs, 그림은 r1684-art-check.py.
//  사용자 2026-12-23 "어느 지역을 가도 똑같은 … 연출이 반복되지 않도록", "같은 계열 적이라도 맵의 서사적 맥락에 따라 … 이펙트 톤이 구별되게",
//  2026-11-26 "찌르기류는 그냥 출혈모션 … 확실하지만 너무화려하지는 않은방식으로"(R1340 의 할퀸 자국·작은 타격은 그대로 둔다).
//  지금까지: 유리 망령이든 천사든 태엽 로봇이든, 치면 어디서나 같은 꽃 불꽃(R98 sig-hit)이 영웅 아랫몸을 덮었다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),C=f=>path.join(R,'client-source',f),read=f=>fs.readFileSync(f,'utf8');
const checks=[],ok=(n,p,d)=>checks.push({n,p:!!p,d});
const F='strike-left-r1684.js',G='ground-answer-r1682.js',HIT='melee-hitfx-r1340.js',V='vfx-r98.js',src=fs.existsSync(C(F))?read(C(F)):'';ok('파일이 있다',!!src);
const NAMES=JSON.parse(read(path.join(__dirname,'region-names.json')));/* 진짜 엔진으로 모은 지역별 적 이름(본편 55곳·꿈 95곳, 땅 치는 적·보스 제외) */
const MATTERS=['metal','plate','glass','wisp','cloth','gauze','thread','slime','jelly','paper','feather','fur','ember','bark','stone','bone','water','wire'],SHEETS=MATTERS.filter(m=>m!=='wisp');
// ───────── ⓪ 실림 ─────────
{const man=new Map(JSON.parse(read(path.join(R,'runtime-manifest.json'))).files.map(f=>[f.path,f.sha256])),idx=read(path.join(R,'runtime-text','index.html')),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
 for(const f of [F,G,HIT,V]){const run=path.join(R,'runtime-text',f);ok(`배포 사본·목록 해시가 원본과 같다 ${f}`,fs.existsSync(run)&&fs.existsSync(C(f))&&read(run)===read(C(f))&&man.get(f)===sha(run));}
 const at=idx.indexOf(`src="./${F}"`);ok('index.html 이 한 번 싣고 R1682 다음에 온다',idx.split(`src="./${F}"`).length===2&&at>idx.indexOf(`src="./${G}"`));
 ok('공개판 대조 목록에 있다',read(path.join(R,'..','scripts','verify-r96-public.py')).includes(F));
 const y=read(path.join(R,'..','.github','workflows','pages.yml'));ok('pages.yml 이 세 검사를 돌린다',['r1684-cpu-check.cjs','r1684-play-check.cjs','r1684-art-check.py'].every(f=>y.includes('r96/qa/r1684/'+f)));
 for(const m of SHEETS)ok(`그림이 배포 목록에 있다 ${m}`,man.has(`assets/r1684/left-${m}.webp`));}

// ───────── 가짜 엔진: R1340·R1682(진짜 파일)와 시트 재생기·그리기 기록 ─────────
function world(o={}){const store=new Map(Object.entries(o.store||{}));const w={console,Math,JSON,Date,WeakMap,WeakSet,Map,Set,Promise,performance:{now:()=>0},window:{},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},addEventListener(){},matchMedia:()=>({matches:!!o.system}),document:{readyState:'complete'}};
 w.window.localStorage=w.localStorage;vm.createContext(w);w.__o=o;
 vm.runInContext(`var time=1,settings={reducedMotion:${!!o.reduced}},player={x:10,y:10,hp:100},effects=[],__n={asked:[],play:[],img:[],scope:[],warm:[]};
  var readyImage=p=>__o.ready!==false?{image:{src:p}}:null,addImage=()=>{},ensureImages=l=>{__n.asked.push(...l);return Promise.resolve();},actorHeight=()=>60,blocked=()=>false,project=(x,y)=>({x:(x-y)*32,y:(x+y)*16});
  var ctx={globalAlpha:1,st:[],save(){this.st.push(this.globalAlpha);},restore(){this.globalAlpha=this.st.pop();this.filter=undefined;},translate(x,y){this.at=[x,y];},scale(a,b){this.sx=a;this.sy=b;},scope(s,f){__n.scope.push(s);return f();},drawImage(im,...a){__n.img.push({src:im.src,a,alpha:this.globalAlpha,at:this.at,sx:this.sx,sy:this.sy,filter:this.filter});}};
  var tick=function(dt){time+=dt;},drawExits=function(){},hurt=function(){return __o.result||'hit';},enterRegion=async function(){};
  const M={'mob-coast':{file:'mob-coast.webp',frame:[175,105],pivot:[80,90],columns:4,frames:12,fps:12}};
  window.__STORYWORLD_PIXELFX_R163__={has:n=>!!M[n],meta:()=>M,play:(n,x,y,o)=>{__n.play.push([n,x,y,o]);return{};},warm:l=>__n.warm.push(...l)};
  if(__o.level!==undefined)window.__STORYWORLD_HIT_TRANSLUCENT_R1271__={level:()=>__o.level};
  var room={id:'dist03',layer:'STORY',enemies:[],exploration:{surface:{art:{theme:'stone',r81Environment:'stone'}}}};`,w);
 for(const f of [HIT,G])vm.runInContext(read(C(f)),w,{filename:f});if(src&&!o.bare)vm.runInContext(src,w,{filename:F});
 const run=s=>vm.runInContext(s,w);let k=0;const foe=(name,e={})=>({id:'e'+(++k),name,x:9,y:10,hp:5,weapon:'blade',lastAttackKind:'melee',attack:{committed:true},...e});
 return{w,run,foe,A:w.window.__STORYWORLD_STRIKE_LEFT_R1684__,n:()=>run('__n'),
  hurt(e){w.__e=e;run('room.enemies.includes(__e)||room.enemies.push(__e);hurt(5,__e)');return w.window.__STORYWORLD_GROUND_ANSWER_R1682__.inspect().hits;},
  look(dt=.05){run(`time+=${dt};__n.img.length=0;__n.scope.length=0;drawExits()`);const n=run('__n');return{I:n.img.map(i=>({...i})),S:n.scope.map(s=>({...s}))};}};}

if(src){const g=world(),A=g.A;ok('열린 창구가 있다',!!A&&typeof A.matterOf==='function'&&typeof A.holds==='function');
 // ───────── ① 표: 그 적이 무엇으로 되어 있는가 ─────────
 const all=[...new Set(Object.values(NAMES).flat())],of=n=>A.matterOf({name:n,weapon:'blade'}),none=all.filter(n=>!of(n));
 ok('① 지역 150곳에서 모은 적 이름이 이백 넘는다',Object.keys(NAMES).length>=145&&all.length>=200,[Object.keys(NAMES).length,all.length]);
 ok('① 베거나 부딪치는 적마다 남을 것이 적혀 있다',!none.length,none);ok('① 열여덟 가지 안에서만 고르고 모두 쓰인다',all.every(n=>MATTERS.includes(of(n)))&&MATTERS.every(m=>all.some(n=>of(n)===m)),MATTERS.filter(m=>!all.some(n=>of(n)===m)));
 {const c={};for(const n of all)c[of(n)]=(c[of(n)]||0)+1;ok('① 어느 한 가지도 여섯 가운데 하나를 넘지 않는다',Math.max(...Object.values(c))<=all.length/6,c);}
 {const S=Object.values(NAMES).map(l=>[...new Set(l.map(of))].sort().join());const story=Object.entries(NAMES).filter(([z])=>!/^sz/.test(z)).map(([z,l])=>[z,[...new Set(l.map(of))].sort().join()]);
  ok('① 본편 지역 55곳이 저마다 다른 섞임을 갖는다(서른다섯 가지 넘게)',new Set(story.map(s=>s[1])).size>=35,new Set(story.map(s=>s[1])).size);
  const next=story.filter(([z,s],i)=>i&&story[i-1][1]===s).length;ok('① 이웃한 지역이 같은 섞임인 곳은 열에 하나도 안 된다',next<=5,next);}
 for(const [n,m] of [['붕괴선 파수병','stone'],['은폐기록 연결체','paper'],['중립초원 슬라임','jelly'],['ID 잔류 점액체','slime'],['복종 봉인구','plate'],['유리 망령','glass'],['태엽 수집자','metal'],['거짓천국 근위천사','feather'],['칼날이 된 지폐','paper'],['피로 꿰맨 전령','thread'],['중립초원 늑대','fur'],['ID 배양 점액체','slime'],['악마화 나무의 침식 근위','bark'],['검은기둥 가고일 수호자','stone'],['되살아난 수호기사','plate'],['불길 속의 늑대','ember'],['백의 구속자','gauze'],['잠식된 어부','water'],['끊어진 통화의 인과 잔향','wire'],['피냄새 추적자','bone'],['질투로 얼룩진 망령','wisp'],['암시장의 수상한 자','cloth']])ok(`① ${n} → ${m}`,of(n)===m,of(n));
 for(const n of ['중간보스 · 유리 망령','유리 망령 증원','유리 망령 우두머리','유리 망령 3','유리 망령 후속 증원','유리 망령 · 짙은 형상'])ok(`① 이름 꼬리를 떼고 본다(${n})`,of(n)==='glass',of(n));
 ok('① 처음 보는 적도 이름 낱말로 고른다',of('깨진 거울의 아이')==='glass'&&of('잿빛 사냥개')==='fur'&&of('녹슨 태엽 인형')==='metal'&&of('젖은 종이 인형')==='paper',[of('깨진 거울의 아이'),of('잿빛 사냥개'),of('녹슨 태엽 인형'),of('젖은 종이 인형')]);
 ok('① 짐작할 수 없으면 정하지 않는다(예전 그대로)',of('무언가')===null&&A.matterOf(null)===null&&A.matterOf({})===null&&A.matterOf({name:7})===null);
 ok('① 땅을 치는 적은 바닥이 답하므로 맡지 않는다',A.matterOf({name:'늪의 뿔악마 군주',weapon:'heavy'})===null);

 // ───────── ② 실제로 맞았을 때만 남는다 ─────────
 const base=world({bare:true});base.hurt(base.foe('유리 망령'));ok('② (전제) 예전에는 작은 타격만 남았다',base.n().play.length===1&&base.w.window.__STORYWORLD_GROUND_ANSWER_R1682__.inspect().hits.length===0);
 {const q=world(),h=q.hurt(q.foe('유리 망령'));ok('② 유리 망령에게 맞으면 유리 조각이 남는다',h.length===1&&/left-glass/.test(h[0].path),h);ok('② R1340 의 작은 타격은 그대로 있다',q.n().play.length===1&&q.n().play[0][0]==='mob-r1340-impact',q.n().play);
  const {I,S}=q.look();ok('② 그 그림을 한 번 그린다',I.length===1&&I[0].src==='assets/r1684/left-glass.webp',I);ok('② 서 있는 물건으로 그려 방의 빛을 받고 영웅보다 뒤에 선다',S.length===1&&S[0].kind==='prop'&&S[0].bodyPath==='assets/r1684/left-glass.webp'&&S[0].x+S[0].y<20,S);
  ok('② 가슴 높이에서 튄다',(()=>{const y=q.run('project(10,10).y')-I[0].at[1];return y>=60*.3&&y<=60*.7;})(),I[0].at);
  const wide=Math.abs(I[0].sx)*I[0].a[2]/60;ok('② 너비는 영웅 키의 1.2~2.4배',wide>=1.2&&wide<=2.4,wide);ok('② 방의 빛에 묻히지 않게 밝혀 그린다(그리기 엔진이 받는 필터만)',/^brightness\(1\.\d+\) contrast\(1\.\d+\)$/.test(I[0].filter||''),I[0].filter);ok('② 조각은 비치지 않는다(적중 불투명도의 1.4배, 1 을 넘지 않음)',I[0].alpha>.85&&I[0].alpha<=1,I[0].alpha);
  let last=-1,up=true,seen=0;for(let i=0;i<40;i++){const d=q.look(.03).I[0];if(!d)break;seen++;const n=d.a[0]/d.a[2]+d.a[1]/d.a[3]*6;if(n<last)up=false;last=n;}ok('② 칸이 차례로 넘어가 마지막 칸 뒤에 사라진다(1초 안)',up&&last===11&&seen<34,[last,seen]);}
 {const q=world(),h=q.hurt(q.foe('거짓천국 근위천사'));ok('② 베는 적은 할퀸 자국(R1340)과 깃털이 함께',q.n().play[0]?.[0]==='mob-r1340-slash'&&/left-feather/.test(h[0]?.path),[q.n().play,h]);}
 {const q=world(),h=q.hurt(q.foe('질투로 얼룩진 망령'));ok('② 혼령은 있던 Dots 먹안개 시트를 쓴다',h.length===1&&/r1213\/ink-dispersal12/.test(h[0].path),h);const d=q.look();ok('② 먹안개는 첫 점 칸을 건너뛰고 시작한다',d.I.length===1&&d.I[0].a[0]>=256*2,d.I);ok('② 안개는 덩이처럼 짙지 않다',d.I[0].alpha<=.7,d.I[0].alpha);}
 for(const r of ['ignored','invulnerable','parried','missed','blocked']){const q=world({result:r});ok(`② 맞지 않았으면 남지 않는다(${r})`,q.hurt(q.foe('유리 망령')).length===0);}
 for(const [n,e] of [['쏘아 맞힌 것',{lastAttackKind:'ranged'}],['아직 휘두르지 않은 것',{attack:{committed:false}}],['공격이 없는 것',{attack:null}],['보스',{boss:true}],['페르소나',{persona:true}]]){const q=world();ok(`② 남기지 않는다: ${n}`,q.hurt(q.foe('유리 망령',e)).length===0);}
 {const q=world();ok('② 땅을 치는 적은 남기지 않는다(바닥이 답한다)',q.hurt(q.foe('늪의 뿔악마 군주',{weapon:'heavy'})).length===0);ok('② 출처가 없는 피해에도 멀쩡하다',(q.run('hurt(5,null);hurt(5);hurt(5,{})'),q.A.inspect().stats.errors===0));}
 {const q=world(),e=q.foe('유리 망령');q.hurt(e);ok('② 같은 적의 겹친 피해는 한 번만',q.hurt(e).length===1);q.run('time+=.3');ok('② 다음 타격은 다시 남는다',q.hurt(e).length===2);const f=q.foe('태엽 수집자');ok('② 다른 적은 제 것을 남긴다',/left-metal/.test(q.hurt(f).pop().path));}
 {const q=world();for(let i=0;i<40;i++)q.hurt(q.foe('유리 망령'));const n=q.look().I.length;ok('② 한꺼번에 여덟까지만 그린다',n<=8&&n>=4,n);}
 // 방향: 맞은 반대쪽으로 빠져나간다(화면 좌우)
 for(const [n,x,y,left] of [['왼쪽에서',8,12,false],['오른쪽에서',12,8,true],['왼쪽 위에서',8,10,false],['오른쪽 아래에서',12,10,true]]){const q=world();q.hurt(q.foe('유리 망령',{x,y}));ok(`② ${n} 맞으면 반대쪽으로 튄다`,(q.look().I[0].sx<0)===left);}
 {const a=world(),b=world(),c=world();const w=(q,d)=>{q.hurt(q.foe('유리 망령',{defScale:d}));return Math.abs(q.look().I[0].sx);};const n=w(a,1),m=w(b,1.8),z=w(c,.5);ok('② 큰 적이 칠수록 조금 크게(1.35배 안), 작은 적도 줄지 않는다',m>n*1.1&&m<=n*1.35&&z===n,[z,n,m]);}

 // ───────── ③ 어디서나 같던 꽃 불꽃이 쉰다 ─────────
 {const q=world(),h=e=>q.A.holds(e);ok('③ 남길 것이 있는 적의 꽃은 쉰다',h(q.foe('유리 망령'))===true&&h(q.foe('거짓천국 근위천사'))===true);
  ok('③ 보스·페르소나·땅 치는 적·모르는 적의 꽃은 그대로',!h(q.foe('유리 망령',{boss:true}))&&!h(q.foe('유리 망령',{persona:true}))&&!h(q.foe('늪의 뿔악마 군주',{weapon:'heavy'}))&&!h(q.foe('무언가'))&&!h(null)&&!h(undefined));
  const v=read(C(V));ok('③ R98 이 그 창구에 묻는다',/__STORYWORLD_STRIKE_LEFT_R1684__\?\.holds\(e\.from\)/.test(v)&&/kind:'impact',by:a,from:e/.test(v));}
 {const q=world({ready:false}),e=q.foe('유리 망령');ok('③ 그림이 아직이면 꽃이 그대로 나오고 그림을 청한다',q.hurt(e).length===0&&q.A.holds(e)===false&&q.n().asked.some(p=>p==='assets/r1684/left-glass.webp'),q.n().asked);const n0=q.n().asked.length;for(let i=0;i<60;i++)q.A.holds(q.foe('유리 망령'));ok('③ 청하기를 쏟아내지 않는다',q.n().asked.length<=n0+1,[n0,q.n().asked.length]);}
 {const q=world({ready:false});q.run("room.enemies.push({name:'유리 망령',hp:5,weapon:'blade'},{name:'태엽 수집자',hp:5},{name:'늪의 뿔악마 군주',hp:5,weapon:'heavy'},{name:'거짓천국 근위천사',hp:0},{name:'질투로 얼룩진 망령',hp:5,boss:true});tick(.1);time+=2;tick(.1)");const a=new Set(q.n().asked.filter(p=>/r1684|r1213/.test(p)));ok('③ 방에 있는 적의 것만 미리 받는다',a.has('assets/r1684/left-glass.webp')&&a.has('assets/r1684/left-metal.webp')&&a.size===2,[...a]);}

 // ───────── ④ 끄기·움직임 줄이기 ─────────
 for(const [n,o] of [['끄면',{store:{'storyworld.r1684.left':'{"on":false}'}}],['움직임 줄이기면',{reduced:true}],['기기 설정이 움직임 줄이기면',{system:true}],['바닥 답(R1682)을 끄면',{store:{'storyworld.r1682.ground':'{"on":false}'}}],['R1340 을 끄면',{store:{'storyworld.r1340.meleeHitFx':'{"on":false}'}}]]){const q=world(o),e=q.foe('유리 망령');ok(`④ ${n} 예전 그대로(조각 없음, 꽃도 그대로)`,q.hurt(e).length===0&&q.look().I.length===0&&q.A.holds(e)===false);}
 {const q=world(),e=q.foe('유리 망령');q.A.set(false);ok('④ 놀이 도중에 꺼도 바로 물러난다',q.hurt(e).length===0&&!q.A.holds(e)&&q.w.localStorage.getItem('storyworld.r1684.left')==='{"on":false}');q.A.set(true);q.run('time+=1');ok('④ 다시 켜면 돌아온다',q.hurt(e).length===1);}
 {const q=world();q.hurt(q.foe('유리 망령'));q.run("room={id:'dist04',enemies:[],exploration:room.exploration}");ok('④ 지역을 옮기면 남은 조각이 따라오지 않는다',q.look().I.length===0);}
 {const q=world();for(const e of [{},{name:null},{name:'유리 망령',x:NaN,y:NaN,attack:{committed:true},lastAttackKind:'melee'},{name:'유리 망령',defScale:'크다',attack:{committed:true},lastAttackKind:'melee',x:1,y:1}])q.hurt(e);q.look();ok('④ 이상한 값에도 멈추지 않는다',q.A.inspect().stats.errors===0&&q.w.window.__STORYWORLD_GROUND_ANSWER_R1682__.inspect().stats.errors===0,q.A.inspect());}
 ok('④ 피해·판정·위치를 바꾸지 않는다',!/\.hp\s*[-+]?=[^=]|\bdamage\b\s*=|player\.(x|y)\s*=[^=]|moveActor/.test(src));
}
const bad=checks.filter(c=>!c.p);for(const c of bad)console.log('FAIL',c.n,c.d===undefined?'':JSON.stringify(c.d).slice(0,700));console.log(`R1684 cpu ${checks.length-bad.length}/${checks.length} 통과`);process.exit(bad.length?1:0);
