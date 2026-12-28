// R3420 헬 보스 스킬 — 보관함·드랍·칭호의 셈만 따로 떼어 보는 검사(가짜 전역). 진짜 게임 안에서는 r3420-play-check.cjs, 그림은 r3420-browser.mjs.
const fs=require('fs'),path=require('path'),vm=require('vm'),SRC=path.join(__dirname,'../../client-source'),RT=path.join(__dirname,'../../runtime-text');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,500)));};
const rd=f=>fs.readFileSync(path.join(SRC,f),'utf8'),FILES=['boss-skill-data-r3420.js','boss-skill-core-r3420.js'];
function boot(ls={},more={}){const store=new Map(Object.entries(ls)),toasts=[],events=[],w={};
 const c={window:w,console,JSON,Math:Object.create(Math),localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem(k,v){if(c.quota)throw Error('QuotaExceeded');store.set(k,String(v));},removeItem:k=>store.delete(k)},CustomEvent:class{constructor(t,o){this.type=t;this.detail=o.detail;}},
  toast:(t,s)=>toasts.push(t),performance:{now:()=>c.now},now:0,setTimeout:()=>0,room:null,world:{},regionById:{z:{title:'시험 땅'}},layerKey:(id,l)=>(l||'STORY')+':'+id,killEnemy:e=>{if(e.deadRecorded)return;e.deadRecorded=true;},tick(){},serializeSave:()=>({version:1}),restoreSave:async()=>true,...more};
 for(const k of Object.getOwnPropertyNames(Math))c.Math[k]=Math[k];w.addEventListener=(t,f)=>{(w._l||={})[t]=f;};w.dispatchEvent=e=>{events.push(e);};c.addEventListener=w.addEventListener;vm.createContext(c);
 for(const f of FILES)vm.runInContext(rd(f),c,{filename:f});return {c,w,store,toasts,events,BS:w.__STORYWORLD_BOSS_SKILLS_R3420__};}
const KEY='storyworld.r3420.bossSkills',seq=(...a)=>{let i=0;return ()=>a[i++%a.length];};
const g0=boot(),{BS}=g0,p=BS.pure,D=BS.data;
// ── 표 ──
ok('스킬 표: 이름표가 겹치지 않고 번호가 차례대로다',new Set(D.rows.map(r=>r.id)).size===D.rows.length&&D.rows.every((r,i)=>r.i===i),D.rows.length);
ok('아이콘 한 장에 모든 스킬이 들어간다',D.icon.cols*D.icon.rows>=D.rows.length&&fs.existsSync(path.join(RT,D.icon.path)));
{const man=new Set(JSON.parse(fs.readFileSync(path.join(__dirname,'../../runtime-manifest.json'),'utf8')).files.map(f=>f.path)),bad=D.rows.filter(r=>!man.has(r.sheet.path.replace(/^\.\//,'')));ok('모든 스킬의 움직임 그림이 게임에 이미 실려 있다(새 이펙트 그림 없음)',!bad.length,bad.map(r=>r.sheet.path));}
ok('보스 표의 스킬이 모두 스킬 표에 있다',Object.values(D.bosses).every(b=>b.own.every(id=>BS.row(id))));
ok('등급 확률의 합은 100',Math.abs(BS.GRADES.reduce((a,g)=>a+g.odds,0)-100)<1e-9);
{const n=[0,0,0,0,0];for(let i=0;i<20000;i++)n[p.gradeOf((i+.5)/20000)]++;ok('등급이 적힌 확률대로 나온다',n.every((v,i)=>Math.abs(v/200-BS.GRADES[i].odds)<.1),n);}
{const b=Object.values(D.bosses).find(x=>x.own.length>2),got={own:0,d:0,m:0};for(let i=0;i<1000;i++){const id=p.pickSkill(b.id,null,seq((i+.5)/1000,.4));b.own.includes(id)?got.own++:id==='d:meteor'&&b.disaster!=='meteor'?got.m++:got.d++;}ok('그 보스의 자기 스킬 70% · 재해 20% · 유성우 10%',got.own===700&&got.d===200&&got.m===100,got);
 ok('표에 없는 보스도 빈손이 아니다(재해·유성우)',!!BS.row(p.pickSkill('no-such','flood',seq(.1,.1)))&&p.pickSkill('no-such','flood',seq(.1,.1))==='d:flood'&&p.pickSkill('constructor','??',seq(.1,.1))==='d:meteor');}
// ── 보관함 777 ──
{const S=p.blank(),ids=D.rows.map(r=>r.id);for(let i=0;i<777;i++)p.add(S,ids[i%ids.length],i%5);ok('777개까지 들어간다',S.items.length===777&&S.wait.length===0);
 const w=[];for(let i=0;i<9;i++)w.push(p.add(S,ids[i],4).at);ok('778번째부터는 보관함에 들어가지 못하고 일곱 개까지 대기, 그 뒤로는 얻지 못한다',S.items.length===777&&S.wait.length===7&&w.join()==='wait,wait,wait,wait,wait,wait,wait,full,full',w);ok('얻지 못한 것은 얻은 횟수에 넣지 않는다',S.got===784,S.got);
 const u=BS.uid(S.items[3]);p.equip(S,u);ok('장착한 스킬을 지우면 그 칸이 비고, 대기 하나가 들어온다',p.drop(S,[u])===1&&S.eq.every(x=>x===null)&&S.items.length===777&&S.wait.length===6&&!S.items.some(x=>BS.uid(x)===u));
 ok('없는 것을 지우면 아무 일도 없다',p.drop(S,['zzz.1',null])===0&&S.items.length===777);const t=p.pack(S),s=JSON.stringify(t),S2=p.unpack(JSON.parse(s));ok('777개 기록을 적었다 읽어도 똑같다',JSON.stringify(p.pack(S2))===s);ok('777개 기록의 크기는 14KB 아래',s.length<14000,s.length);
 /* 옆에서 다른 검사가 돌면 평균이 흔들리니 50번 가운데 값으로 본다 */const took=[];for(let i=0;i<50;i++){const t0=process.hrtime.bigint();p.unpack(JSON.parse(JSON.stringify(p.pack(S))));took.push(Number(process.hrtime.bigint()-t0)/1e6);}const ms=took.sort((x,y)=>x-y)[25];ok('777개 적고 읽기 한 번 6ms 아래(이 PC)',ms<6,ms);console.log('  777개 기록 '+s.length+' 글자, 적고 읽기 '+ms.toFixed(2)+'ms');}
// ── 장착 7 ──
{const S=p.blank(),ids=D.rows.slice(0,9).map(r=>r.id),its=ids.map((id,i)=>p.add(S,id,1).it),r=its.map(it=>p.equip(S,BS.uid(it)).ok);ok('장착은 일곱 개까지, 여덟째는 까닭을 알려 준다',r.filter(Boolean).length===7&&!r[7]&&S.eq.every(Boolean));
 const twin=p.add(S,ids[2],4).it,q=p.equip(S,BS.uid(twin));ok('같은 스킬 둘은 함께 장착되지 않고 새것이 그 자리를 물려받는다',q.ok&&q.slot===2&&S.eq[2]===BS.uid(twin)&&new Set(S.eq).size===7);
 p.equip(S,S.eq[0],5);ok('자리를 서로 바꿔도 잃지 않는다',new Set(S.eq).size===7&&S.eq.every(Boolean));ok('없는 스킬은 장착되지 않는다',!p.equip(S,'x.1').ok);}
// ── 합치기 ──
{const A=p.blank();for(let i=0;i<5;i++)p.add(A,D.rows[i].id,0);const old=p.unpack(JSON.parse(JSON.stringify(p.pack(A)))),kill=BS.uid(A.items[1]);p.drop(A,[kill]);ok('지운 스킬은 옛 세이브를 불러와도 되살아나지 않는다',p.merge(A,old)===0&&A.items.length===4);
 const B=p.blank();p.add(B,D.rows[7].id,2);p.add(B,D.rows[8].id,2);ok('다른 기기의 세이브는 합쳐진다',p.merge(A,B)===2&&A.items.length===6);ok('같은 세이브를 또 불러와도 늘지 않는다',p.merge(A,B)===0&&A.items.length===6);p.drop(A,[BS.uid(A.items[5])]);ok('다른 기기에서 온 것을 지운 뒤에도 되살아나지 않는다',p.merge(A,B)===0&&A.items.length===5);
 const X=p.blank(),Y=p.blank();for(let i=0;i<777;i++){p.add(X,D.rows[0].id,0);p.add(Y,D.rows[1].id,0);}p.merge(X,Y);ok('가득 찬 둘을 합쳐도 777을 넘지 않고 나머지는 잃지 않고 대기한다',X.items.length===777&&X.wait.length===777);}
// ── 망가진 기록 ──
for(const [n,t] of [['글이 깨짐','{"v":1,'],['모르는 판','{"v":9}'],['배열','[]'],['빈칸','""']]){const b=boot({[KEY]:t});ok('망가진 기록('+n+')이어도 켜지고 원본은 따로 남긴다',b.BS.store().items.length===0&&b.store.get(KEY+'.broken')===t);}
ok('이상한 값은 걸러 낸다',(()=>{const S=p.unpack({v:1,ids:['d:meteor',5,'gone:x'],salts:['abcdefg','<b>'],it:'0.1.1 0.9.2 1.1.3 2.0.4 0.1.1 9.9 0.1.5.1',eq:['abcdefg.1','abcdefg.1',{},'abcdefg.4'],got:-3,kinds:{'d:meteor':'x'},titles:['n1','n1',4],done:[3,'a:b:c']});return S.items.length===2&&S.eq.filter(Boolean).length===1&&S.got===2&&S.next===5&&S.titles.length===1&&S.done.length===1;})());
// ── 드랍 ──
const mk=(id,o={})=>({id,nativeId:id,name:id,boss:true,hp:0,...o}),BOSS=Object.keys(D.bosses).find(b=>D.bosses[b].own.length>2);
const hellRoom=(en,o={})=>({id:'z',layer:'STORY',difficultyR63:'hell',enemies:en,...o});
{const b=boot(),e=mk(BOSS);b.c.room=hellRoom([e]);b.c.killEnemy(e);const S=b.BS.store();ok('헬 보스를 이기면 스킬 하나가 곧바로 적힌다',S.items.length===1&&JSON.parse(b.store.get(KEY)).it.length>0&&b.events.some(x=>x.type==='r3420:gain'));b.c.killEnemy(e);e.deadRecorded=false;b.c.killEnemy(e);ok('같은 판의 같은 보스는 두 번 주지 않는다',b.BS.store().items.length===1);ok('첫 칭호가 붙는다',!!b.BS.title()&&b.BS.store().titles.includes('n1'));}
for(const d of ['easy','normal','hard',undefined]){const b=boot(),e=mk(BOSS);b.c.room=hellRoom([e],{difficultyR63:d});b.c.killEnemy(e);ok('난이도 '+d+' 에서는 나오지 않는다',b.BS.store().items.length===0);}
for(const [n,o] of [['탑',{towerR1431:{}}],['무한생존',{survivalR600:true}]]){const b=boot(),e=mk(BOSS);b.c.room=hellRoom([e],o);b.c.killEnemy(e);ok(n+'에서는 나오지 않는다',b.BS.store().items.length===0);}
{const b=boot(),e=mk(BOSS,{boss:false});b.c.room=hellRoom([e]);b.c.killEnemy(e);ok('일반 몹은 주지 않는다',b.BS.store().items.length===0);}
{const b=boot(),x=mk(BOSS),y=mk('other',{hp:5});b.c.room=hellRoom([x,y]);b.c.killEnemy(x);const n0=b.BS.store().items.length;y.hp=0;b.c.killEnemy(y);ok('보스 여럿인 방은 마지막 하나까지 이겨야 한 번 준다',n0===0&&b.BS.store().items.length===1);}
{const b=boot(),m=mk('mid',{boss:false,midboss:true}),e=mk(BOSS,{hp:9});b.c.room=hellRoom([m,e]);b.c.killEnemy(m);e.hp=0;b.c.killEnemy(e);ok('중간보스와 보스는 저마다 하나씩',b.BS.store().items.length===2);}
(async()=>{
{// 이긴 직후 끊김: 세이브는 이기기 전 것, 보관함은 이긴 뒤
 const b=boot(),e=mk(BOSS);b.c.room=hellRoom([e]);const sv=JSON.parse(JSON.stringify(b.c.serializeSave()));b.c.killEnemy(e);const disk=Object.fromEntries(b.store);
 const n=boot(disk),e2=mk(BOSS);n.c.room=hellRoom([e2]);await n.c.restoreSave(sv);const h0=n.BS.store().items.length;n.c.killEnemy(e2);ok('이기고 저장 전에 꺼져도 얻은 스킬은 남는다',h0===1);ok('이기기 전 세이브로 돌아가 같은 판에서 또 이겨도 하나뿐이다',n.BS.store().items.length===1&&n.BS.inspect().stats.repeated===1);
 const e3=mk(BOSS);n.c.room=hellRoom([e3]);n.c.killEnemy(e3);ok('새로 들어간 판에서는 또 얻는다',n.BS.store().items.length===2);
 const s2=JSON.parse(JSON.stringify(n.c.serializeSave())),o=boot();await o.c.restoreSave(s2);ok('세이브 파일만 가져간 새 기기에서도 스킬과 칭호가 온다',o.BS.store().items.length===2&&o.BS.store().titles.includes('n1'),[o.BS.inspect(),s2]);}
{const b=boot();b.c.room={id:'z',enemies:[],difficultyR63:'normal'};const d=b.c.serializeSave();await b.c.restoreSave({version:1});ok('스킬이 없던 옛 세이브도 그대로 열린다',d.version===1&&!d.bossRunsR3420&&b.BS.store().items.length===0&&!b.BS.inspect().lastError);await b.c.restoreSave({version:1,bossSkillsR3420:'x',bossRunsR3420:[1]});await b.c.restoreSave(null);ok('이상한 세이브 칸이 와도 멈추지 않는다',b.BS.store().items.length===0&&!b.BS.inspect().lastError,b.BS.inspect());}
{const b=boot();for(let i=0;i<784;i++)b.BS.pure.add(b.BS.store(),D.rows[0].id,0);b.BS.showTitle('auto');const e=mk(BOSS);b.c.room=hellRoom([e]);b.c.killEnemy(e);const A=b.BS.store();ok('가득 차고 대기도 차면 얻지 못했다고 알리고, 그 판은 얻은 것으로 치지 않는다',A.items.length===777&&A.wait.length===7&&!A.done.length&&/얻지 못/.test(b.toasts.at(-1)));}
{const b=boot();b.c.quota=true;const e=mk(BOSS);b.c.room=hellRoom([e]);b.c.killEnemy(e);ok('기기 저장 공간이 없어도 게임은 이어지고 까닭을 알린다',b.BS.store().items.length===1&&b.toasts.some(t=>/저장하지 못/.test(t)));}
{const b=boot();b.w.__STORYWORLD_CHEAT777__={active:()=>true};b.BS.fill(777);ok('777 시험은 따로 빈 보관함을 쓰고 저장하지 않는다',b.BS.store().items.length===777&&!b.store.has(KEY)&&!b.c.serializeSave().bossSkillsR3420);b.w.__STORYWORLD_CHEAT777__={active:()=>false};ok('시험을 끄면 진짜 보관함으로 돌아온다',b.BS.store().items.length===0);ok('시험이 아니면 채우기·얻기 단추가 듣지 않는다',b.BS.fill(5)===0&&b.BS.gain(D.rows[0].id,1)===null);}
{// 두 탭: 다른 탭이 적은 것을 덮지 않는다
 const b=boot(),e=mk(BOSS);b.c.room=hellRoom([e]);b.BS.store();const o=boot(Object.fromEntries(b.store)),x=mk(BOSS);o.c.room=hellRoom([x]);o.c.killEnemy(x);b.store.set(KEY,o.store.get(KEY));b.c.killEnemy(e);ok('두 창에서 함께 켜 두어도 서로의 스킬을 지우지 않는다',b.BS.store().items.length===2);}
{let n=0;const b=boot({},{}),R=b.c.Math.random;b.c.Math.random=()=>{n++;return R();};b.BS.store();b.BS.pure.blank();b.c.room=hellRoom([]);b.c.serializeSave();ok('켜고 저장하는 것만으로는 게임의 주사위를 굴리지 않는다',n===0,n);ok('기기 번호는 저마다 다르다',new Set(Array.from({length:50},()=>b.BS.pure.blank().salt)).size===50);}
// ── 칭호 ──
{const T=BS.TITLES;ok('칭호는 수십 종이고 이름이 겹치지 않는다',T.length>=36&&new Set(T.map(t=>t.name)).size===T.length&&new Set(T.map(t=>t.id)).size===T.length,T.length);ok('칭호마다 얻는 길과 진행이 있다',T.every(t=>t.how&&t.at(p.blank()).length===2&&t.at(p.blank())[1]>0&&!t.test(p.blank())));ok('칭호 이름은 열네 글자 안쪽',T.every(t=>t.name.length<=14),T.filter(t=>t.name.length>14).map(t=>t.name));
 const S=p.blank();for(const r of D.rows)for(let i=0;i<7;i++)p.add(S,r.id,4);while(S.items.length<777)p.add(S,D.rows[0].id,4);for(const it of S.items.filter((q,i,a)=>a.findIndex(z=>z.id===q.id)===i).slice(0,7))p.equip(S,BS.uid(it));p.award(S);S.cut=50;p.award(S);const no=T.filter(t=>!S.titles.includes(t.id)).map(t=>t.id);ok('모든 칭호는 얻을 수 있다',!no.length,no);
 const n=S.titles.length;p.drop(S,S.items.map(BS.uid));p.drop(S,S.wait.map(BS.uid));p.award(S);ok('스킬을 모두 지워도 칭호와 얻은 횟수는 줄지 않는다',S.titles.length===n&&S.got>=777&&S.items.length===0);ok('자동이면 가장 높은 칭호, 고르면 그 칭호, 끄면 없음',p.titleOf(S).id==='n777'&&(S.show='n1',p.titleOf(S).id==='n1')&&(S.show='none',p.titleOf(S)===null));}
{const p5=checks.filter(x=>!x).length;console.log(p5?p5+' failed':'all '+checks.length+' passed');process.exit(p5?1:0);}
})();
