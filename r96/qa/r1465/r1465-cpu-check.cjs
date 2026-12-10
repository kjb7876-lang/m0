// R1465 CPU 검사 — 모든 보스 고유 프레임 스킬 위주 사용 + 다양한 패턴 (boss-skill-mix-r1465.js)
//  사용자 2026-12-10 07:52Z "고유 프레임애니메이션만들면 다양한 패턴으로 사용하고 보스들 공유스킬보다 고유스킬들을 위주로 사용하게해 … 게임내 모든 보스들",
//  07:51Z "서사에맞는 고유 프레임애니메이션 이펙트스킬도 사용해야해", 07:54Z "모든 보스들은 각자 고유의 프레임애니메이션 스킬이 1개이상은 있어야함".
//  확인: ① 빌드 연결 ② 전수: 게임 안 모든 보스·중간보스가 고유 프레임 스킬 1개 이상(맘몬 지역은 사용자 승인 대기 목록으로만)
//        ③ 다양한 패턴(시전마다 배치 변주, 기본 모양은 정체성으로 유지) ④ 고유 위주(공용 운석·재해 비율 제한, 경계값) ⑤ 공용 층 연결(R241·R330)
//        ⑥ 다른 스레드가 끼울 수 있는 register(이름표·보스 이름) ⑦ 끄기 = 예전 그대로
const fs=require('fs'),path=require('path'),assert=require('assert'),vm=require('vm');
const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),F='boss-skill-mix-r1465.js';let n=0;
const ok=(c,m,d)=>{if(!c)console.log('FAIL '+m,d===undefined?'':JSON.stringify(d).slice(0,600));assert(c,m);n++;console.log('PASS '+m);};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const srcPath=path.join(R,'client-source',F);ok(fs.existsSync(srcPath),'오버레이 파일 있음');
const src=fs.readFileSync(srcPath,'utf8'),s1346=read('client-source/boss-identity-r1346.js'),s1358=read('client-source/boss-unique-r1358.js');
ok(src===read('runtime-text/'+F),'runtime-text 사본 같음');
// ---- ① 빌드 연결 ----
const html=read('runtime-text/index.html'),tag=s=>html.indexOf('<script src="./'+s+'"></script>');
ok(tag(F)>tag('boss-unique-r1358.js')&&tag('boss-unique-r1358.js')>0&&tag(F)<tag('boot-lean-r1038.js')&&new RegExp('\\n<script src="\\./'+F.replace(/\./g,'\\.')+'"></script>\\n').test(html),'index.html: 자기 줄, R1358 뒤·boot-lean 앞');
ok(fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8').includes("'"+F+"'"),'verify-r96-public 기대 목록');
ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r1465/r1465-cpu-check.cjs'),'pages.yml CPU 검사 줄');
const man=read('runtime-manifest.json');ok(man.includes('/'+F+'"')||man.includes('"'+F+'"'),'runtime-manifest 에 들어감');
ok(!/drop-shadow|blur\(/.test(src),'게임 ctx.filter 에 drop-shadow·blur 안 씀');
// ---- ⑤ 공용 층 연결 지점: 공용 스킬이 쏘기 전에 R1465 에 묻고, 쏜 뒤 알린다 ----
const r241=read('client-source/boss-meteor-r241.js'),r330=read('client-source/disaster-r330.js');
ok(/__STORYWORLD_BOSS_SKILL_MIX_R1465__\?\.commonOk\?\.\('meteor',e,t\)===false\)\{next\.set\(e,t\+[\d.]+\);continue;\}[^\n]*\n\s*const rage=[^\n]*cast\(e\)/.test(r241),'R241 운석: 쏘기 전에 고유/공용 비율을 묻고 미룸');
ok(/if\(cast\(e\)\)try\{window\.__STORYWORLD_BOSS_SKILL_MIX_R1465__\?\.note\?\.\('common',e,'meteor'/.test(r241),'R241 운석: 실제로 쏜 때만 공용 시전 알림(12초 간격에 막힌 cast 는 안 셈)');
ok(/prepare\(e,\.\.\.a\)\{[^}]*commonOk\?\.\('meteor',e,T\(\)\)===false\)return null;[^}]*const r=cast\(e\);if\(r\)/.test(r241),'R241 운석: R118 순환 공성 자리(prepare)도 같은 규칙으로 묻고 셈');
ok(/commonOk\?\.\('disaster',e,t\)===false\)\{e\.r330Next=t\+[\d.]+;continue;\}/.test(r330)&&/note\?\.\('common',e,'disaster'/.test(r330),'R330 재해: 쏘기 전에 묻고 미룸 + 쏜 뒤 알림');
ok(!/R1346|r1346/.test(r241),'R241 에 R1346 이름 안 씀(기존 R1346 검사 단언 유지)');
ok(/__STORYWORLD_BOSS_SKILL_MIX_R1465__/.test(s1346)&&/variant\?\.\(/.test(s1346)&&/\.cd\?\.\(/.test(s1346)&&/note\?\.\('unique'/.test(s1346),'R1346 시그니처: 재사용 시간·변주·고유 시전 알림을 R1465 에 묻는 연결 지점');
// ---- 샌드박스(R1346 + R1358 + R1465) ----
const SH=['arc','ellipse','fillRect','strokeRect','lineTo','stroke','fill','rect','quadraticCurveTo','bezierCurveTo'];
function sandbox(o={}){
 const calls={hurt:[],imgs:[],shapes:0,scopes:[]};
 const ctx=new Proxy({},{get:(ob,k)=>k in ob?ob[k]:(typeof k==='string'&&!['globalAlpha','filter','globalCompositeOperation'].includes(k)?((...a)=>{if(SH.includes(k))calls.shapes++;if(k==='drawImage')calls.imgs.push(a[0]&&a[0].src);}):undefined),set:(ob,k,v)=>{ob[k]=v;return true;}});
 ctx.scope=(q,fn)=>{calls.scopes.push(q);fn();};
 const player={x:10,y:10,hp:1e6,invincible:0,guard:false,parry:0,shield:0};
 const sb={window:{},localStorage:{store:{...(o.store||{})},getItem(k){return this.store[k]??null;},setItem(k,v){this.store[k]=v;}},time:0,started:true,loading:false,modal:false,storyScene:null,player,ctx,room:{id:'dist00',enemies:[],engaged:true},effects:[],
  project:(x,y)=>({x:(x-y)*22+480,y:(x+y)*11+270}),readyImage:p=>({image:{src:p}}),ensureImages:()=>Promise.resolve(),blocked:(x,y,r=.27)=>x-r<1||y-r<1||x+r>39||y+r>39,
  maxHP:()=>1e6,floatText(){},toast(){},hurt(d,s){calls.hurt.push([d,s&&(s.r1346||s.kind)]);return 'hit';},
  drawEffect(){},tick(dt){},settings:{},Math,JSON,String,Object,Number,Array,Set,Map,WeakMap,WeakSet,Promise,RegExp,console};
 sb.window.window=sb.window;sb.window.__STORYWORLD_DOTS_STATUS_R1153__={mark:()=>true};
 vm.createContext(sb);vm.runInContext(s1346,sb);vm.runInContext(s1358,sb);if(o.mix!==false)vm.runInContext(src,sb);
 return {sb,calls,player,A:sb.window.__STORYWORLD_BOSS_IDENTITY_R1346__,M:sb.window.__STORYWORLD_BOSS_SKILL_MIX_R1465__};}
const run=(S,secs,dt=1/30,each)=>{for(let i=0;i<Math.round(secs/dt);i++){S.sb.time+=dt;S.sb.tick(dt);if(each)each(S.sb.time);const m=S.sb.effects.find(x=>x&&x.type==='r1346-fx');if(m)S.sb.drawEffect(m);}};
const S0=sandbox(),A=S0.A,M=S0.M;
ok(!!M&&['uniqueOf','commonOk','note','cd','variant','register','census','inspect','set'].every(k=>typeof M[k]==='function'),'API window.__STORYWORLD_BOSS_SKILL_MIX_R1465__');
// ---- ② 전수: 게임 안 모든 보스·중간보스 ----
const pd=JSON.parse(html.match(/<script type="application\/json" id="portable-data">([\s\S]*?)<\/script>/)[1]);
const roster=[];for(const z of pd.assetMap.zones||[])for(const a of z.actors||[])if(a.boss||a.midboss)roster.push({id:a.id,name:a.name,boss:!!a.boss,zone:z.id});
for(let i=49;i<=60;i++)roster.push({id:'kair-elite-'+i,name:'상위 수문장 '+i,boss:false,zone:'kair'});
roster.push({id:'mb-ep1a08',name:'병원 심부의 집도의',boss:false,zone:'ep1a08'});// 이름표 겹침(R1358 ALIAS → mb-ep1a08s)
roster.push({id:'mb-ep1a10',name:'중독을 부르는 주사기 환영체',boss:false,zone:'ep1a09'});// 이름표 겹침(R1358 ALIAS → mb-ep1a09)
ok(roster.length>=79,'전수 대상: 엔진 보스 표 65 + 상위수문장 12 + 이름표 겹침 2',roster.length);
const MAMMON=new Set();// 맘몬 지역 3명도 사용자 12-10 08:14Z 카드 승인 '넣기' → 다른 보스와 같은 기준(승인 대기 없음)
ok(M.pending().length===0,'승인 대기 보스 없음(맘몬 지역 승인됨)',M.pending());
const E=r=>({id:'E-'+r.id,nativeId:r.id,name:r.name,boss:r.boss,midboss:!r.boss,hp:1000,maxHp:1000,damage:20,spawnState:'active',x:13,y:12});
for(const id of ['b06b-boss','mb-ep1b06','mb-ep1b06b'])ok(!!A.spec(E({id,boss:id==='b06b-boss'})).sig,'맘몬 지역 시그니처: '+id);
const missing=[];
for(const r of roster){const u=M.uniqueOf(E(r));if(MAMMON.has(r.id)){ok(Array.isArray(u)&&(u.length>=1||M.pending().includes(r.id)),'맘몬 지역(승인 대기 목록에 있거나 고유 스킬): '+r.id,u);continue;}
 if(!(Array.isArray(u)&&u.length>=1))missing.push(r.id);ok(Array.isArray(u)&&u.length>=1&&u.every(k=>k&&k.name&&k.kind&&k.frame===true),'고유 프레임 스킬 1개 이상: '+r.id+' '+r.name,u);}
ok(missing.length===0,'고유 스킬 없는 보스 0',missing);
// 새로 고유 스킬을 받은 두 중간보스(질투·탐식 지역)는 자기 시그니처 시트·서로 다른 모양
for(const id of ['mb-ep1b03','mb-ep1b04']){const s=A.spec(E({id,name:id,boss:false}));ok(s&&s.sig&&A.archetypes.includes(s.sig.shape)&&A.sheetOf(s.sig.sheet),'새 고유 스킬: '+id,s&&s.sig);}
ok(A.spec(E({id:'mb-ep1b03',boss:false})).sig.shape!==A.spec(E({id:'mb-ep1b04',boss:false})).sig.shape,'두 중간보스 모양 다름');
// QA 12-10: 임시 시트 색을 서사에(위액 = 초록 쪽 hue-rotate, 유리 = 크게·밝게) — 그리기 필터는 기록기 안전 필터만
{const g=A.sheetOf('r1465-gastric'),v=A.sheetOf('r1465-envy-strike');ok(g.hue>=30&&g.hue<=90&&v.scale>=1.5&&v.bright>1,'임시 시트 색·크기 서사 맞춤',{g,v});
 const S=sandbox(),fl=[];const ctx=S.sb.ctx;const b=E({id:'mb-ep1b04',name:'폐기주방 감독',boss:false});S.sb.room.enemies.push(b);
 const orig=ctx.drawImage;let cur='';Object.defineProperty(ctx,'filter',{get:()=>cur,set:v=>{cur=v;fl.push(v);},configurable:true});run(S,6);
 ok(fl.some(f=>/hue-rotate\(55deg\)/.test(f))&&fl.every(f=>!f||f==='none'||/^((brightness|saturate|hue-rotate)\([\d.]+(deg)?\)\s?)+$/.test(f)),'위액 시트를 hue-rotate 로 그림, 다른 필터 없음',[...new Set(fl)]);}
{const used=new Map();for(const s of A.table())if(s.sig){const k=s.sig.shape+':'+s.sig.sheet;ok(!used.has(k),'모양+시트 조합 겹침 없음: '+s.id,[k,used.get(k)]);used.set(k,s.id);}}
// 전수표(census) 행: 보스마다 고유·공용 목록과 분당 횟수(전/후)
{const c=M.census(roster.map(E));ok(Array.isArray(c)&&c.length===roster.length,'census 행 수 = 전수 대상',c&&c.length);
 const row=c.find(x=>x.id==='dist00-boss');ok(row&&row.unique.length>=1&&row.common.some(k=>k.kind==='meteor')&&row.common.some(k=>k.kind==='disaster')&&row.before&&row.after&&row.after.share>row.before.share,'census 행: 고유·공용·전후 비율',row);
 for(const x of c)if(!MAMMON.has(x.id))ok(x.after.share>=2/3-1e-9,'바뀐 뒤 고유 비중 ≥ 2/3: '+x.id,x.after);}
// ---- ②b 재해 = 모든 보스 공용(사용자 12-10 08:55Z "보스들 운석비중 줄이고 재해비중늘려 공용스킬 재해는 모든 보스들 공용으로 다쓰게하고 각 보스에 맞는 재해스킬사용하도록") ----
const DK=['volcano','tornado','blizzard','poison','bomb','flood','wisp','nuke'];
for(const r of roster){const e=E(r);ok(A.allow('disaster',e)!==false&&DK.includes(A.disasterKind(e)),'재해 씀(보스에 맞는 종류): '+r.id+' '+r.name,[A.allow('disaster',e),A.disasterKind(e)]);}
{const fire=new Set(['dist06-boss','b07-boss','mb-dist03','mb-dist06','mb-ep1b07']);for(const r of roster)if(A.disasterKind(E(r))==='volcano')ok(fire.has(r.id),'화산(또 하나의 운석)은 불 계열만: '+r.id);}
ok(A.disasterKind(E({id:'k103-boss',name:'세이렌 모르',boss:true}))==='flood'&&A.disasterKind(E({id:'b04-boss',name:'베엘제붑',boss:true}))==='poison'&&A.disasterKind(E({id:'dist06-boss',name:'발록',boss:true}))==='volcano'&&A.disasterKind(E({id:'b09-boss',name:'생체 부트로더',boss:true}))==='blizzard','서사 맞춤 예: 세이렌=홍수·탐식=독·발록=화산·설원 회장=눈보라');
{const kinds=new Set(roster.filter(r=>r.boss).map(r=>A.disasterKind(E(r))));ok(kinds.size>=6,'본보스 재해 종류 6가지 이상(한 종류로 몰리지 않음)',[...kinds]);}
// ---- ③ 다양한 패턴 ----
const SIG=A.table().filter(s=>s.sig).map(s=>s.id);
ok(SIG.length>=64,'시그니처 보스 수',SIG.length);
for(const id of SIG){const S=sandbox(),b=E({id,name:id,boss:!/^mb-|-mid$|elite/.test(id)});S.sb.room.enemies.push(b);const lay=[],shp=[];
 const base=S.A.spec(b).sig.shape;let last=0;run(S,60,1/30,()=>{const ins=S.A.inspect();if(ins.casts>last){last=ins.casts;lay.push(JSON.stringify(ins.lastSpots));shp.push(ins.lastShape);}});
 const ins=S.A.inspect();
 ok(ins.casts>=6,id+': 60초에 고유 스킬 6번 이상(예전 14~16초 → 7초대)',ins.casts);
 ok(new Set(lay.slice(0,6)).size>=4,id+': 처음 6번 시전 배치가 4가지 이상',lay.slice(0,6).map(s=>s.slice(0,40)));
 const bs=shp.filter(s=>s===base).length/shp.length;ok(bs>=.4&&bs<=.75,id+': 기본 모양(정체성) 비중 40~75%',{base,shp});
 ok(new Set(shp).size>=2,id+': 모양 2가지 이상 섞음',shp);
 ok(S.calls.shapes===0,id+': 코드 도형 0 — 프레임 시트만',S.calls.shapes);
 const want=S.A.sheetOf(S.A.spec(b).sig.sheet).path;ok(S.calls.imgs.length>0&&S.calls.imgs.every(p=>p===want),id+': 모든 변주가 자기 고유 시트만 그림',[want,[...new Set(S.calls.imgs)]]);
 ok(S.calls.scopes.every(q=>q.groundAligned===false&&q.enemy===true),id+': 바닥 예고 없음');
 const per=new Map();for(const h of S.calls.hurt)per.set(h[1],(per.get(h[1])||0)+h[0]);ok([...per.values()].every(v=>v<=20*S.A.tune.cap*ins.casts+1e-6),id+': 시전당 피해 상한 유지');}
// 피하면 안 맞음(변주 포함, 추적형 제외): 매 시전 직후 크게 비키면 피해 0
for(const id of SIG.filter(i=>A.spec(E({id:i})).sig.shape!=='chase').slice(0,20)){const S=sandbox(),b=E({id,name:id,boss:true});S.sb.room.enemies.push(b);let last=0;
 run(S,40,1/30,()=>{const ins=S.A.inspect(),c=ins.casts;if(c>last){last=c;const P=S.player,sp=(ins.lastSpots||[]).map(q=>[P.x+q[0],P.y+q[1]]);let best=null,bd=-1;/* 시전 순간 6칸 떨어진 8방향 중 이 배치에서 가장 먼 곳으로 비킴(사거리 안) = 피할 틈이 있는지 */
  for(let k=0;k<8;k++){const a=k*Math.PI/4,nx=P.x+Math.cos(a)*6,ny=P.y+Math.sin(a)*6;if(nx<3||ny<3||nx>37||ny>37||Math.hypot(nx-b.x,ny-b.y)>13)continue;const m=Math.min(...sp.map(q=>Math.hypot(q[0]-nx,q[1]-ny)),99);if(m>bd){bd=m;best=[nx,ny];}}
  if(best){P.x=best[0];P.y=best[1];}}});
 const own=S.calls.hurt.filter(h=>h[1]===id);ok(S.A.inspect().casts>=4&&own.length*3<=S.A.inspect().casts,id+': 비키면 대부분 피함(변주에도 예고 프레임 그대로)',{casts:S.A.inspect().casts,hits:own.length});}
// ---- ④ 고유 위주: 공용(운석 16초·재해 13/18초)을 실제 타이머대로 돌릴 때 비율 ----
function mixRun(id,boss,secs,opt={}){const S=sandbox(opt.sb||{}),b=E({id,name:id,boss});S.sb.room.enemies.push(b);const st={met:0,dis:0,blocked:0,mn:null,dn:null};
 run(S,secs,1/30,t=>{// R241 loop 와 같은 모양: next 없으면 3~5초 뒤, 쿨 16초(체력 낮으면 12초)
  if(st.mn==null)st.mn=t+4;if(t>=st.mn){if(S.M.commonOk('meteor',b,t)===false){st.mn=t+3;st.blocked++;}else{st.mn=t+16;st.met++;S.M.note('common',b,'meteor');}}
  if(opt.disaster&&S.A.allow('disaster',b)!==false){if(st.dn==null)st.dn=t+6;if(t>=st.dn){if(S.M.commonOk('disaster',b,t)===false){st.dn=t+3;st.blocked++;}else{st.dn=t+(boss?13:18);st.dis++;S.M.note('common',b,'disaster');}}}});
 return {S,uni:S.A.inspect().casts,com:st.met+st.dis,...st};}
for(const id of SIG){const boss=!/^mb-|-mid$|elite/.test(id),r=mixRun(id,boss,180,{disaster:true});
 ok(r.uni>=2*r.com,id+': 3분 동안 고유 ≥ 공용×2',{uni:r.uni,com:r.com});
 ok(r.dis>=1&&r.dis>=2*r.met-1,id+': 공용 안에서 재해가 운석보다 많음(운석 ≤ 재해 절반+)',{met:r.met,dis:r.dis});ok(r.met>=1,id+': 공용 운석·바닥 고리는 지우지 않고 남음(사용자 결정 유지)',{met:r.met,dis:r.dis});}
// 고유 스킬이 자기 파일에 있는 보스(R473·R1239·R1258·R1263·R1042·R1274·R472·R1343·R1345·R1241): 공용은 최소 간격으로만
// (발록 R473·회장 R472 는 그림 스킬이 아니라 전수 뒤 시그니처를 받음 → 위 SIG 묶음에서 검사)
for(const id of ['dist06-boss','b08-boss'])ok(!!A.spec(E({id,boss:true})).sig&&M.uniqueOf(E({id,boss:true})).some(k=>k.kind==='r1346-signature'),'전수로 채운 본보스 시그니처: '+id);
for(const [id,list] of Object.entries(M.own))for(const [file] of list){const t=read('client-source/'+file+'.js');ok(/assets\/[^'"\s]+\.webp/.test(t),'OWN 표 고유 스킬은 프레임 시트를 그림: '+id+' '+file);}
for(const id of ['a11-boss','b02-boss','b03-boss','b04-boss','b05-boss','b06-boss','b07-boss','b09-boss','mb-ep1b01']){const r=mixRun(id,!/^mb-/.test(id),180,{disaster:true}),v={com:r.com,met:r.met,dis:r.dis,blocked:r.blocked};
 ok(r.com>=1&&r.com<=Math.floor(180/M.tune.ownGap)+1,id+': 자기 파일 고유 스킬 보스의 공용은 '+M.tune.ownGap+'초에 한 번 이하',v);}
// 경계: 고유 스킬 없는 적(사몽 이름 없는 보스·일반 몹)은 예전 그대로 = 늘 허락
ok(M.commonOk('meteor',{nativeId:'samong-x',name:'x',boss:true,hp:1,maxHp:1},0)!==false,'표에 없는 보스는 공용 그대로');
// 경계: 공용 비율 문턱 정확히 — 고유 2·공용 1 이면 다음 공용 막힘, 고유 4·공용 1 이면 허락(최소 간격 지난 뒤)
{const S=sandbox(),b=E({id:'dist00-boss',boss:true});const t0=100;S.M.note('unique',b,'x',t0);S.M.note('unique',b,'x',t0);S.M.note('common',b,'meteor',t0);
 ok(S.M.commonOk('meteor',b,t0+60)===false,'경계: 고유 2·공용 1 → 공용 미룸');S.M.note('unique',b,'x',t0+61);S.M.note('unique',b,'x',t0+62);
 ok(S.M.commonOk('disaster',b,t0+63)!==false,'경계: 고유 4·공용 1 → 공용(재해) 허락');ok(S.M.commonOk('meteor',b,t0+63)===false,'경계: 운석 1·재해 0 → 다음 운석은 재해 2번 뒤(사용자 08:55Z 운석 비중↓)');
 S.M.note('common',b,'disaster',t0+63);S.M.note('common',b,'disaster',t0+90);for(let i=0;i<6;i++)S.M.note('unique',b,'x',t0+90);ok(S.M.commonOk('meteor',b,t0+120)!==false,'경계: 운석 1·재해 2 → 운석 허락');ok(S.M.commonOk('meteor',b,t0+1)===false,'경계: 공용 최소 간격 안이면 미룸');}
// 보스가 바뀌면(죽고 새로 남) 셈을 따로 — 다른 보스 셈이 섞이지 않음
{const S=sandbox(),a=E({id:'dist00-boss',boss:true}),c=E({id:'u203-boss',boss:true});for(let i=0;i<6;i++)S.M.note('unique',a,'x',i);ok(S.M.commonOk('meteor',c,30)===false&&S.M.commonOk('meteor',a,30)!==false&&S.M.inspect().byId['dist00-boss'].unique===6,'보스별 셈 분리(다른 보스의 고유 6번이 섞이지 않음)');}
// ---- ⑥ register ----
{const S=sandbox();S.M.register('dist00-boss',{variants:[{shape:'ring'},{shape:'ring',mirror:true}]});const b=E({id:'dist00-boss',boss:true});S.sb.room.enemies.push(b);const shp=[];let last=0;
 run(S,40,1/30,()=>{const c=S.A.inspect().casts;if(c>last){last=c;shp.push(S.A.inspect().lastShape);}});ok(shp.length>=3&&shp.every(s=>s==='ring'),'register: 다른 스레드가 변주 목록을 넣으면 그대로 씀',shp);}
{const S=sandbox();S.M.register('name:코어 아래의 검은 뿌리',{own:'samong-root',name:'검은 뿌리 고유'});ok(S.M.uniqueOf({nativeId:'dist00-boss',name:'코어 아래의 검은 뿌리',boss:true}).some(k=>k.kind==='samong-root'),'register: 사몽 보스는 이름으로 자기 고유 스킬을 알림');}
{const S=sandbox();S.M.register('new-boss-x',{own:'r1463-tower',name:'탑 고유'});const b={nativeId:'new-boss-x',name:'x',boss:true,hp:1,maxHp:1};ok(S.M.uniqueOf(b).length===1,'register: 새 보스(탑·사념체)도 고유 스킬로 셈');}
// ---- ⑦ 끄기 ----
{const S=sandbox({store:{'storyworld.r1465.mix':'{"on":false}'}}),b=E({id:'dist00-boss',boss:true});ok(S.M.cd(b,14)===14&&S.M.variant(b,S.A.spec(b).sig,3)===null&&S.M.commonOk('meteor',b,5)!==false,'끄기: 재사용 14초·변주 없음·공용 그대로');}
{const S=sandbox({mix:false}),b=E({id:'dist00-boss',boss:true});S.sb.room.enemies.push(b);run(S,S.A.tune.first+S.A.tune.cd-.5);const c1=S.A.inspect().casts;run(S,S.A.tune.jitter+1);ok(c1===1&&S.A.inspect().casts===2,'R1465 없으면 R1346 예전 시간(5초·14~16초)',[c1,S.A.inspect().casts]);}
console.log('R1465 CPU checks: '+n+' passed');
