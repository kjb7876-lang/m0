// R2291 일반 몹 정리 CPU 검사: 품질을 올리기 어려운 몹은 나오지 않고 고품질 몹의 색 변형이 그 자리에 선다. 수·체력·공격 방식은 그대로.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const C=path.join(__dirname,'../../client-source/'),src=f=>fs.readFileSync(C+f,'utf8');let n=0;const ok=(v,m)=>{assert.ok(v,m);n++;},eq=(a,b,m)=>{assert.deepStrictEqual(a,b,m);n++;};
function canvas(){const log=[];const c={width:0,height:0,log};c.getContext=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:(...a)=>{log.push([k,t.globalCompositeOperation||'source-over',t.fillStyle,t.globalAlpha,...a.slice(1)]);},set:(t,k,v)=>{t[k]=v;return true;}});return c;}
function world(room,store={}){const w={console,Math,JSON,Map,Set,WeakMap,Object,Number,String,Array,Proxy,RegExp,Promise,performance:{now:()=>0},setTimeout:()=>0,setInterval:()=>0,localStorage:{getItem:k=>store[k]??null,setItem(k,v){store[k]=v;}},document:{createElement:canvas},time:1,zoom:1,room,imageCache:new Map(),cleanPath:p=>String(p).split('?')[0]};
 w.window=w;w.readyImage=p=>w.imageCache.get(w.cleanPath(p))||null;w.ensureImages=()=>Promise.resolve();w.addImage=()=>{};w.fetch=()=>({then(){return this;},catch(){return this;}});vm.createContext(w);return w;}
const run=(w,f)=>vm.runInContext(src(f),w,{filename:f});
const TABLES=['mob-dir-art-r1377-data.js','mob-2d-r1392-data.js','mob-2d-r1395-data.js','samong-art-r1394-data.js','mob-2d-r1452-data.js'].filter(f=>fs.existsSync(C+f));
function load(room,store){const w=world(room||{id:'cult05',enemies:[]},store);w.__STORYWORLD_STORY_COMBAT_R54__={frameFor:(e,f)=>f};for(const f of TABLES)run(w,f);run(w,'mob-roster-r2291.js');return w;}
const w=load(),A=w.__STORYWORLD_MOB_ROSTER_R2291__,D=w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;
ok(A,'오버레이');const drop=A.drop,names=Object.keys(drop);
// ── 표
eq(names.length,35,'빼는 몹 수');
for(const from of names){const r=drop[from],q=A.artOf(r.as);ok(!drop[r.as],from+': 대신 설 몹도 빠지는 몹이면 안 됨');ok(q,from+' → '+r.as+' 원화 표');for(const s of ['walk_side','walk_up','walk_down','atk_side','atk_up','atk_down']){ok(q.sheets[s]?.path,r.as+' '+s);ok(fs.existsSync(path.join(__dirname,'../../runtime-text',q.sheets[s].path)),'파일 '+q.sheets[s].path);}ok(A.tints[r.tint],from+' 색 '+r.tint);ok(r.label&&r.label.length<=16,from+' 이름 '+r.label);}
eq(new Set(names.map(k=>drop[k].as+'|'+drop[k].tint)).size,names.length,'같은 몹·같은 색이 겹치지 않음');eq(new Set(names.map(k=>drop[k].label)).size,names.length,'이름이 겹치지 않음');
for(const k of ['막익 급습체','방벽 돌진체','배양 공병','물감 철로의 유령 승객','검은 태양의 학교 순찰자','화형식당 앞치마 식객','찢긴 호외의 잔향','꿰맨 아기 인형','페르소나 분신','세뇌당한 기억의 조각','잠식된 어부'])ok(!drop[k],'남길 몹 '+k);
// ── 바꿔 세우기
const mob=(name,x={})=>({id:'a:1',name,nativeId:'c105-e2',hp:77,maxHp:90,damage:8,speed:1.2,ai:'melee',type:'melee',...x});
{const e=mob('프리즘 저격병 3',{samongR103:'S06'}),b={...e};ok(A.see(e),'바꿈');eq(e.name,'다음 자리를 노리는 사격 3','이름의 번호를 지킴');for(const k of ['id','nativeId','hp','maxHp','damage','speed','ai','type'])eq(e[k],b[k],'그대로 '+k);eq(A.combatName(e),'프리즘 저격병 3','공격 방식은 옛 이름으로');eq(A.label(e),'프리즘 저격병 3','보이는 이름');ok(!A.see(e),'두 번 바꾸지 않음');}
{const e=mob('낚싯바늘 원고지 망령 · 짙은 형상');A.see(e);eq(e.name,'찢어진 사진의 망령 · 짙은 형상','정예 꼬리');eq(A.label(e),'찢긴 원고지 망령 · 짙은 형상','정예 이름');}
for(const [t,x] of [['보스',{boss:true}],['중간보스 표시',{midboss:true}],['영웅',{hero:'x'}]]){const e=mob('프리즘 저격병',x);ok(!A.see(e)&&e.name==='프리즘 저격병',t+' 는 건드리지 않음');}
{// 끄기는 새로 불러올 때부터: 이미 대신 선 몹의 공격 방식·이름이 도중에 어긋나지 않는다
 const st={},v=load(null,st),B=v.__STORYWORLD_MOB_ROSTER_R2291__,e=mob('검은 뿌리 포획체');ok(B.see(e),'바꿈');const nm=e.name,lb=B.label(e);eq(B.set({on:false}).on,false,'고른 값');eq(e.name,nm,'이름 그대로');ok(B.active(e),'끄기를 골라도 이미 선 몹은 그대로');eq(B.combatName(e),'검은 뿌리 포획체','공격 방식은 옛 이름으로');eq(B.label(e),lb,'보이는 이름 그대로');
 const u=load(null,st).__STORYWORLD_MOB_ROSTER_R2291__,f=mob('검은 뿌리 포획체');ok(!u.see(f)&&f.name==='검은 뿌리 포획체','새로 불러오면 꺼짐');u.set({on:true});ok(load(null,st).__STORYWORLD_MOB_ROSTER_R2291__.see(mob('검은 뿌리 포획체')),'다시 켜기');}
{const e=mob('중간보스 · 설원 아래의 기계 다리');ok(!A.see(e),'중간보스 이름');}
{const e=mob('설원 아래의 기계 다리');ok(A.see(e),'8부 설원');const o=load({id:'ep1b09',enemies:[]}).__STORYWORLD_MOB_ROSTER_R2291__,q=mob('설원 아래의 기계 다리');ok(!o.see(q),'2부 설원 몹은 그대로(R380 이 이름을 바꿈)');}
for(const v of [null,undefined,{},{name:null,hp:1}])ok(!A.see(v),'빈 값');
{const o=load(null,{'storyworld.r2291.roster':'{"on":false}'}).__STORYWORLD_MOB_ROSTER_R2291__,e=mob('프리즘 저격병');ok(!o.see(e)&&e.name==='프리즘 저격병','끄면 옛 몹 그대로');eq(o.label(mob('붕괴선 파수병')),'붕괴선 파수병','끄면 옛 이름');}
// ── 보이는 이름만 고침
for(const [a,b] of [['붕괴선 파수병','붕괴선 파수탑'],['불길 속의 용 2','불길 속의 용비늘 전사 2'],['중간보스 · 무명 검흔','중간보스 · 이름 없는 칼날 종'],['시간핵의 명령 파동 1 증원','시간핵의 명령 전령 1 증원']]){const e=mob(a);eq(A.label(e),b,'이름 '+a);eq(e.name,a,'안쪽 이름은 그대로');}
eq(A.label(mob('발록',{boss:true})),'발록','보스 이름은 그대로');eq(A.label(mob('재 나방')),'재 나방','맞는 이름은 그대로');
// ── 색 입힌 그림
{const p='assets/x/walk_side6.webp';eq(A.tinted(p,'bone'),null,'아직 안 읽힌 그림');w.imageCache.set(p,{ready:true,image:{naturalWidth:3072,naturalHeight:512}});const r=A.tinted(p,'bone');ok(r&&r.path.startsWith(p)&&r.path!==p,'앞부분은 원래 경로(3D·크기 표가 알아봄)');eq([r.image.width,r.image.height],[3072,512],'칸 크기 그대로');ok(r.image.log.some(l=>l[1]==='destination-in'),'원래 윤곽 안에만 칠함');ok(w.readyImage(r.path)?.image===r.image,'쓰러짐 연출도 같은 그림을 읽음');ok(A.tinted(p,'bone').image===r.image,'한 번만 칠함');
 for(let i=0;i<90;i++){const q='assets/y/'+i+'.webp';w.imageCache.set(q,{ready:true,image:{naturalWidth:512,naturalHeight:512}});A.tinted(q,'bone');}ok(A.inspect().painted<=48,'칠한 그림은 48장까지만 '+A.inspect().painted);eq([...w.imageCache.keys()].filter(k=>/@r2291/.test(k)).length,A.inspect().painted,'버린 그림은 함께 비움');}
// ── R200·R380 뒤에서도 옛 그림이 돌아오지 않음
{const v=world({id:'cult05',enemies:[],samongR103:{zone:'sz115-S06-1'}});for(const f of TABLES)run(v,f);let seen=[];v.__STORYWORLD_STORY_COMBAT_R54__={frameFor(e,f){seen.push([e.name,e.r380Mob]);if(!e.r200Checked){e.r200Checked=true;e.r200Shade='wire';e.name='검은 제단의 전선 망자 잔영';}return e.r200Shade||e.r380Mob?'옛 그림':f;}};run(v,'mob-roster-r2291.js');v.__STORYWORLD_MOB_ROSTER_R2291__.install();
 const e=mob('막힌 이름들',{samongR103:'RG'});eq(v.__STORYWORLD_STORY_COMBAT_R54__.frameFor(e,'새 그림'),'새 그림','처음 장면부터 옛 그림이 안 나옴');eq(e.name,'이름 잃은 전우','대신 선 몹');e.r380Mob='old';eq(v.__STORYWORLD_STORY_COMBAT_R54__.frameFor(e,'새 그림'),'새 그림','다시 고른 옛 그림도 지움');}
// ── 이어 붙인 자리
{const r=src('dys-ranged-r1210.js');ok(!/(kindFor|roleFor|hueOf)\(e\.name\)/.test(r),'R1210 은 옛 이름으로 공격 방식을 고름');
 const v=load();run(v,'dys-ranged-r1210.js');const X=v.__STORYWORLD_DYS_RANGED_R1210__;for(const from of names){const e=mob(from,{id:'q'+from,spawnState:'active'}),was=[X.kindFor(from),X.roleFor(from)],el=X.eligible({...e});v.__STORYWORLD_MOB_ROSTER_R2291__.see(e);eq([X.kindFor(v.__STORYWORLD_MOB_ROSTER_R2291__.combatName(e)),X.roleFor(v.__STORYWORLD_MOB_ROSTER_R2291__.combatName(e))],was,'공격 방식 '+from);eq(X.eligible(e),el,'원거리 여부 '+from);}}
{const v=load();run(v,'mob-dir-art-r1377.js');const E=v.__STORYWORLD_MOB_DIR_ART_R1377__,R=v.__STORYWORLD_MOB_ROSTER_R2291__;for(const from of names){const e=mob(from,{samongR103:'RG'});R.see(e);eq(E.entryOf(e)?.sheets?.walk_side?.path,R.artOf(drop[from].as).sheets.walk_side.path,'그림 표 '+from);}}
// ── 회귀(2026-12-25 전후 화면에서 찾음): 나중에 목표물 '세뇌당한 기억의 조각'(석상)이 된 몹이 색 변형 병사로 그려지던 것
{const v=load();run(v,'mob-dir-art-r1377.js');run(v,'dys-ranged-r1210.js');const E=v.__STORYWORLD_MOB_DIR_ART_R1377__,R=v.__STORYWORLD_MOB_ROSTER_R2291__,X=v.__STORYWORLD_DYS_RANGED_R1210__;R.install();
 const e=mob('프리즘 저격병',{samongR103:'S-06',spawnState:'active'}),plain=mob('세뇌당한 기억의 조각',{samongR103:'S-06',spawnState:'active'});R.see(e);ok(R.active(e),'색 변형으로 서 있음');e.name='세뇌당한 기억의 조각';
 ok(!R.active(e),'다른 것이 되면 색 변형이 아님');eq(E.entryOf(e),E.entryOf(plain),'목표물은 제 그림');eq(R.label(e),'세뇌당한 기억의 조각','목표물 이름');eq(R.combatName(e),'세뇌당한 기억의 조각','목표물 공격 방식');eq(X.eligible(e),X.eligible(plain),'목표물은 원거리 여부도 제 것');
 e.r380Mob='bust';const S0=v.__STORYWORLD_STORY_COMBAT_R54__;S0.frameFor(e,'f');eq(e.r380Mob,'bust','목표물의 그림 배정을 지우지 않음');}
for(const f of ['dys-ranged-r1210.js','mob-dash-r1221.js','approved-mobs-r380.js','mob-dir-art-r1377.js'])ok(!/e\??\.r2291(\?\.from|\)return|\)\{)/.test(src(f)),f+' 은 active·combatName 으로 묻는다');
ok(/__STORYWORLD_MOB_ROSTER_R2291__/.test(src('visual-r90.js'))&&/__STORYWORLD_MOB_ROSTER_R2291__/.test(src('mob-squads-r373.js')),'이름표 두 곳');
const html=fs.readFileSync(path.join(__dirname,'../../runtime-text/index.html'),'utf8');ok(html.includes('mob-roster-r2291.js'),'index.html 태그');
for(const f of ['mob-roster-r2291.js','mob-dir-art-r1377.js','dys-ranged-r1210.js','visual-r90.js','mob-squads-r373.js'])eq(fs.readFileSync(path.join(__dirname,'../../runtime-text',f),'utf8'),src(f),'사본 '+f);
// ── 회귀(2026-12-25 S-06 실제 화면에서 찾음): R200 그림자 뒤에 R380 이 이름을 또 바꿔, 남길 몹 이름에 색 변형 그림이 붙던 것.
//    정리표를 켜도 '원래 누구였나'(combatName)는 끈 때와 똑같아야 하고, 빠진 몹만 색 변형이어야 한다.
(async()=>{const cast=async(zone,ep,on)=>{const v=world({id:'u201',enemies:[],samongR103:{zone,key:ep}},{'storyworld.r2291.roster':JSON.stringify({on})});v.fetch=u=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(path.join(__dirname,'../../runtime-text',String(u).replace(/^\.\//,'').split('?')[0]),'utf8')))});
  v.layer='DREAM';v.player={x:0,y:0};v.selectedHero='hwando';v.__STORYWORLD_STORY_COMBAT_R54__={frameFor:(e,f)=>f};for(const f of TABLES)run(v,f);v.readyImage=()=>({ready:true,image:{naturalWidth:512,naturalHeight:512}});
  run(v,'mob-roster-r2291.js');run(v,'samong-shades-r200.js');run(v,'approved-mobs-r380.js');for(let i=0;i<20;i++)await new Promise(r=>setImmediate(r));
  const S=v.__STORYWORLD_SAMONG_SHADES_R200__,P=v.__STORYWORLD_APPROVED_MOBS_R380__;P.install?.();const out=[];
  for(const base of ['외계 침공군','폭격기억 사이보그 사냥개','얼굴 없는 학생','종이 형상'])for(let i=0;i<60;i++){const e=mob(base+' '+i,{id:'sm103:'+ep+':'+zone+':'+base.length+':'+i,samongR103:ep});v.room.enemies.push(e);for(let k=0;k<3;k++)v.__STORYWORLD_STORY_COMBAT_R54__.frameFor(e,null);out.push(e);}return {v,out,S,P};};
 for(const [zone,ep] of [['sz115-S06-1','S-06'],['sz115-S03-5','S-03'],['sz115-RG-5','RG'],['sz115-RB-3','RB'],['sz115-S01-2','S-01']]){const a=await cast(zone,ep,false),b=await cast(zone,ep,true),R=b.v.__STORYWORLD_MOB_ROSTER_R2291__;let took=0;
  ok(a.S.inspect().loaded,'R200 목록을 읽음');ok(a.out.some(e=>e.r200Shade||e.r380Mob),zone+' 옛 그림 몹이 있던 장면');
  a.out.forEach((x,i)=>{const y=b.out[i];if(R.combatName(y)!==x.name)assert.fail(zone+' 다른 몹이 됨: '+x.name+' → '+R.combatName(y));const gone=names.some(k=>x.name.replace(/ · 짙은 형상$/,'').replace(/ \d+$/,'')===k);if(gone!==!!y.r2291)assert.fail(zone+' '+x.name+' 색 변형 여부');if(y.r2291){took++;assert.ok(y.name.startsWith(y.r2291.as)&&!y.r200Shade&&!y.r380Mob,zone+' '+y.name+' 에 '+y.r2291.as+' 그림');}});n+=2;ok(took>0,zone+' 색 변형 '+took);}
 console.log('R2291 cpu-check PASS '+n);})().catch(e=>{console.error(e);process.exit(1);});
