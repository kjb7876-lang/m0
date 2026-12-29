// R3420 헬 보스 스킬 — 사용자 2026-12-28 "헬모드 보스 클리어하면 보스의 스킬 하나를 랜덤하게 드랍하는데 … 영웅이 획득하여 패시브확률화해서 영웅에게 장착 … 장착은 최대 7개 …
//  정화도개념에 획득한 보스스킬 장착하도록 계정공유느낌으로 … 모든 모드에서 사용가능하게끔 … 최대 777개까지 보유 … 획득정도에따라 간지나는 칭호가 영웅이름에 붙게해줘 종류 수십개로해서
//  보스스킬 최대로 보유하면 기존스킬 삭제하기 해야만 새로 획득 가능하게".  이 파일 = 보관함·드랍·칭호·저장. 발동은 R3421, 창과 이름표는 R3422.
//  ① 드랍: 이야기 헬(room.difficultyR63 === 'hell')에서 보스·중간보스를 이길 때마다 그 보스의 스킬 하나. 여럿이 함께 나오는 방은 R2100 처럼 마지막 하나가 쓰러질 때 한 번.
//     그 보스의 자기 스킬 70%, 재해 20%, 유성우 10%. 등급 다섯(위력이 다르다)도 함께 굴린다 → 같은 스킬을 또 얻는 것에도 뜻이 있다.
//  ② 처치하는 바로 그 순간에 적는다. 판마다 번호(run)를 세이브에 넣어, 이긴 뒤 옛 세이브를 불러와 같은 판에서 또 이겨도 두 번 주지 않는다.
//  ③ 보관 777, 장착 7(같은 스킬 둘은 안 됨). 가득 찬 채로 얻으면 '대기'에 걸리고, 하나를 지우면 저절로 들어온다. 대기도 차면(7) 새로 얻지 못한다.
//  ④ 계정 하나(R2100 과 같은 뜻): localStorage + 세이브 파일의 bossSkillsR3420. 합칠 때 기기 번호(salt)와 차례(n)로 겹침을 가려, 지운 스킬이 옛 세이브에서 되살아나지 않는다.
//  ⑤ 칭호: 지금까지 얻은 수·종류·특별한 조건. 스킬을 지워도 칭호와 얻은 수는 줄지 않는다. 자동은 가장 높은 것, 창에서 고르거나 끌 수 있다.
//  ⑥ 777 시험 모드는 따로 빈 보관함을 쓰고 저장하지 않는다. 영화 모드에서는 쉰다.
//  끄기: localStorage storyworld.r3420.bossSkills.prefs {"on":false}. 점검 window.__STORYWORLD_BOSS_SKILLS_R3420__.
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_SKILLS_R3420__)return;
const DATA=window.__STORYWORLD_BOSS_SKILL_DATA_R3420__;if(!DATA)return;
const REV='R3420-boss-skills-1',KEY='storyworld.r3420.bossSkills',PREF=KEY+'.prefs',HELL='hell',CAP=777,SLOTS=7,WAIT=7,CLAIMS=80,F=Object.freeze;
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const stats={drops:0,waited:0,refused:0,repeated:0,removed:0,saves:0,saveFailed:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const byId=new Map(DATA.rows.map(r=>[r.id,r])),SHARED=DATA.rows.filter(r=>!r.boss);
// 등급: 이름, 위력, 나올 확률(%)
const GRADES=F([F({name:'흐릿한',power:.8,odds:44}),F({name:'또렷한',power:.92,odds:30}),F({name:'깊은',power:1.06,odds:17}),F({name:'찬란한',power:1.24,odds:7}),F({name:'온전한',power:1.5,odds:2})]);
const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),nat=(v,m=1e9)=>Number.isFinite(v)&&v>0?Math.min(m,Math.floor(v)):0;

// ── 규칙(순수 함수) ──
function gradeOf(r){let t=r*100;for(let i=0;i<GRADES.length;i++){t-=GRADES[i].odds;if(t<0)return i;}return 0;}
/* 그 보스에게서 나올 스킬 하나. 표에 없는 보스(새 보스·이름 없는 우두머리)는 재해·유성우만 */
function pickSkill(boss,dis,rnd){const b=Object.hasOwn(DATA.bosses,boss)?DATA.bosses[boss]:null,own=b?b.own:[],d=byId.has('d:'+(b?.disaster||dis))?'d:'+(b?.disaster||dis):'d:meteor',a=rnd(),u=rnd();if(own.length&&a<.7)return own[Math.min(own.length-1,Math.floor(u*own.length))];return a<.9?d:'d:meteor';}
/* 기기·판 번호는 게임의 주사위(Math.random)를 쓰지 않는다: 켜는 것만으로 다른 것의 뽑기 차례가 밀리지 않게 */let salts=0;const salty=()=>{let s='';const b=G(()=>crypto.getRandomValues(new Uint8Array(7)),null);let t=G(()=>Date.now(),1)*31+(++salts)*7919;for(let i=0;i<7;i++){s+='0123456789abcdefghijkmnpqrstuvwxyz'[(b?b[i]:Math.floor(t/7**i))%34];}return s;};
const blank=()=>({salt:salty(),next:1,known:{},items:[],wait:[],eq:Array(SLOTS).fill(null),got:0,cut:0,kinds:{},grades:[0,0,0,0,0],titles:[],show:'auto',done:[]});
const uid=it=>it.s+'.'+it.n;
/* 스킬 하나 = {s:기기, n:차례, id:스킬, g:등급}. 저장할 때는 이름표를 한 번만 적고 번호로 가리킨다: "번호.등급.차례(36진)[.기기번호]" */
function pack(S){const ids=[],at=new Map(),salts=[S.salt],sa=new Map([[S.salt,0]]),I=(l,m,v)=>{if(!m.has(v)){m.set(v,l.length);l.push(v);}return m.get(v);};
 const one=it=>{const k=I(salts,sa,it.s);return I(ids,at,it.id).toString(36)+'.'+it.g+'.'+it.n.toString(36)+(k?'.'+k.toString(36):'');};
 const it=S.items.map(one).join(' '),wait=S.wait.map(one).join(' ');
 return {v:1,ids,salts,next:S.next,known:{...S.known},it,wait,eq:S.eq.slice(),got:S.got,cut:S.cut,kinds:{...S.kinds},grades:S.grades.slice(),titles:S.titles.slice(),show:S.show,done:S.done.slice()};}
function unpack(p){const S=blank();if(!obj(p)||!Array.isArray(p.ids)||!Array.isArray(p.salts))return S;
 const ok=s=>typeof s==='string'&&/^[0-9a-z]{4,12}$/.test(s);if(ok(p.salts[0]))S.salt=p.salts[0];const seen=new Set();
 const read=(t,max)=>{const out=[];for(const w of String(t||'').split(' ')){if(!w||out.length>=max)continue;const q=w.split('.'),id=p.ids[parseInt(q[0],36)],s=q[3]===undefined?S.salt:p.salts[parseInt(q[3],36)],n=parseInt(q[2],36),g=+q[1];
  if(typeof id!=='string'||!id||id.length>60||!ok(s)||!(n>0)||!(g>=0&&g<GRADES.length&&g%1===0))continue;const it={s,n,id,g},u=uid(it);if(seen.has(u))continue;seen.add(u);out.push(it);}return out;};
 S.items=read(p.it,CAP);S.wait=read(p.wait,5000);
 for(const it of [...S.items,...S.wait])if(it.s===S.salt)S.next=Math.max(S.next,it.n+1);S.next=Math.max(S.next,nat(p.next));
 if(obj(p.known))for(const k of Object.keys(p.known).slice(0,200))if(ok(k))S.known[k]=nat(p.known[k]);
 S.got=Math.max(nat(p.got),S.items.length+S.wait.length);S.cut=nat(p.cut);
 if(obj(p.kinds))for(const k of Object.keys(p.kinds).slice(0,1000))if(k.length<=60&&nat(p.kinds[k]))S.kinds[k]=nat(p.kinds[k]);
 for(const it of [...S.items,...S.wait])S.kinds[it.id]=S.kinds[it.id]||1;
 GRADES.forEach((_,i)=>{S.grades[i]=nat(p.grades?.[i]);});
 S.titles=(Array.isArray(p.titles)?p.titles:[]).filter((t,i,a)=>typeof t==='string'&&t.length<=24&&a.indexOf(t)===i).slice(0,200);
 S.show=typeof p.show==='string'&&p.show.length<=24?p.show:'auto';S.done=(Array.isArray(p.done)?p.done:[]).filter(t=>typeof t==='string'&&t.length<=40).slice(-CLAIMS);
 S.eq=fitEq(S,p.eq);return S;}
/* 장착 칸은 늘 7칸. 없는 것·같은 스킬 둘·표에 없는 스킬은 비운다 */
function fitEq(S,eq){const has=new Map(S.items.map(it=>[uid(it),it])),out=[],ids=new Set();for(let i=0;i<SLOTS;i++){const u=Array.isArray(eq)?eq[i]:null,it=typeof u==='string'&&has.get(u);if(it&&byId.has(it.id)&&!ids.has(it.id)&&!out.includes(u)){out.push(u);ids.add(it.id);}else out.push(null);}return out;}
/* 대기에서 자리가 난 만큼 들인다 */
function settle(S){while(S.wait.length&&S.items.length<CAP)S.items.push(S.wait.shift());return S;}
/* 다른 기록(세이브 파일)을 합친다. 이미 있거나 전에 본 적 있는데 지금 없는 것(= 지운 것)은 넣지 않는다 */
function merge(A,B){const have=new Set([...A.items,...A.wait].map(uid)),seen=s=>s===A.salt?A.next-1:A.known[s]||0,top={};let added=0;
 for(const [list,wait] of [[B.items,0],[B.wait,1]])for(const it of list){if(have.has(uid(it))||it.n<=seen(it.s))continue;have.add(uid(it));if(!wait&&A.items.length<CAP)A.items.push(it);else A.wait.push(it);added++;}
 for(const s of [B.salt,...Object.keys(B.known)])top[s]=Math.max(top[s]||0,s===B.salt?B.next-1:0,B.known[s]||0);
 for(const it of [...B.items,...B.wait])top[it.s]=Math.max(top[it.s]||0,it.n);
 for(const s of Object.keys(top))if(s===A.salt)A.next=Math.max(A.next,top[s]+1);else A.known[s]=Math.max(A.known[s]||0,top[s]);
 A.got=Math.max(A.got,B.got);A.cut=Math.max(A.cut,B.cut);for(const k of Object.keys(B.kinds))A.kinds[k]=Math.max(A.kinds[k]||0,B.kinds[k]);GRADES.forEach((_,i)=>{A.grades[i]=Math.max(A.grades[i],B.grades[i]);});
 for(const t of B.titles)if(!A.titles.includes(t))A.titles.push(t);if(A.show==='auto')A.show=B.show;A.done=[...new Set([...B.done,...A.done])].slice(-CLAIMS);
 settle(A);A.eq=fitEq(A,A.eq.some(Boolean)?A.eq:B.eq);return added;}
/* 새 스킬을 얻는다 → 'in' 보관 · 'wait' 대기 · 'full' 못 얻음 */
function add(S,id,g){if(S.items.length>=CAP&&S.wait.length>=WAIT)return {at:'full',it:null};const it={s:S.salt,n:S.next++,id,g};settle(S);const at=S.items.length<CAP?'in':'wait';(at==='in'?S.items:S.wait).push(it);S.got++;S.kinds[id]=(S.kinds[id]||0)+1;S.grades[g]++;return {at,it};}
function drop(S,uids){const kill=new Set(uids),before=S.items.length+S.wait.length;S.items=S.items.filter(it=>!kill.has(uid(it)));S.wait=S.wait.filter(it=>!kill.has(uid(it)));S.eq=S.eq.map(u=>u&&kill.has(u)?null:u);const n=before-S.items.length-S.wait.length;S.cut+=n;settle(S);return n;}
function equip(S,u,slot){const it=S.items.find(x=>uid(x)===u);if(!it||!byId.has(it.id))return {ok:false,why:'없는 스킬입니다.'};const was=S.eq.indexOf(u);if(was>=0){if(slot===undefined||slot===was)return {ok:true,slot:was};[S.eq[was],S.eq[slot]]=[S.eq[slot],u];return {ok:true,slot};}
 const twin=S.eq.findIndex(x=>x&&S.items.find(y=>uid(y)===x)?.id===it.id);if(twin>=0){S.eq[twin]=u;return {ok:true,slot:twin,swapped:true};}/* 같은 스킬은 하나만: 자리를 물려받는다 */
 if(slot===undefined)slot=S.eq.indexOf(null);if(!(slot>=0&&slot<SLOTS))return {ok:false,why:'장착 칸 일곱이 모두 찼습니다. 하나를 빼고 다시 골라 주세요.'};S.eq[slot]=u;return {ok:true,slot};}

// ── 칭호 ── tone 0~5 는 이름표의 빛(R3422). 뒤에 있을수록 높은 칭호다
const own=list=>list.flatMap(b=>DATA.bosses[b]?.own||[]),zoneOwn=p=>Object.values(DATA.bosses).filter(b=>p.test(b.zone)).flatMap(b=>b.own),STORY=Object.values(DATA.bosses).filter(b=>b.zone!=='DREAM').flatMap(b=>b.own);
const hasAll=(S,l)=>l.length>0&&l.every(id=>S.kinds[id]),kindsOf=S=>Object.keys(S.kinds).filter(k=>byId.has(k)).length;
const T=(id,name,how,tone,test,at)=>F({id,name,how,tone,test,at});
const N=(n,name,tone)=>T('n'+n,name,'보스 스킬 '+n+'번 얻기',tone,S=>S.got>=n,S=>[S.got,n]),K=(n,name,tone)=>T('k'+n,name,'서로 다른 스킬 '+n+'종 얻기',tone,S=>kindsOf(S)>=n,S=>[kindsOf(S),n]);
const SETL=(id,name,how,tone,list)=>T(id,name,how,tone,S=>hasAll(S,list),S=>[list.filter(k=>S.kinds[k]).length,list.length]);
const SINS=['a11-boss','b02-boss','b03-boss','b04-boss','b05-boss','b06-boss','b07-boss'];
const sins=S=>SINS.filter(b=>DATA.bosses[b].own.some(k=>S.kinds[k])).length,eqGrades=S=>S.eq.filter(Boolean).map(u=>S.items.find(x=>uid(x)===u)?.g);
const TITLES=F([N(1,'첫 악몽을 벤 자',0),N(3,'심연에 발을 들인 자',0),N(7,'일곱 낙인의 주인',0),T('eq7','일곱 칸을 채운 자','보스 스킬 일곱 개를 함께 장착하기',0,S=>S.eq.every(Boolean),S=>[S.eq.filter(Boolean).length,7]),
 N(12,'그림자를 거느린 자',1),K(10,'열 가지 재앙의 손',1),N(20,'검은 맹세의 계승자',1),T('cut50','미련을 태우는 자','보스 스킬 50개 지우기',1,S=>S.cut>=50,S=>[S.cut,50]),
 N(30,'지옥문을 두드린 자',1),SETL('dist','무너진 성의 생환자','1부 지역 보스의 스킬 모두 얻기',1,zoneOwn(/^dist/)),SETL('ep1a','백색 병동의 악몽','병원과 도시 보스의 스킬 모두 얻기',2,zoneOwn(/^ep1a/)),
 N(45,'왕들의 장례지기',2),SETL('murder','파란불의 마지막 증인','파란불 사건 보스의 스킬 모두 얻기',2,zoneOwn(/^murder/)),K(25,'스물다섯 겹의 그림자',2),N(60,'핏빛 왕관의 약탈자',2),
 T('rep','집착의 화신','같은 스킬을 일곱 번 얻기',2,S=>Object.values(S.kinds).some(n=>n>=7),S=>[Math.max(0,...Object.values(S.kinds)),7]),N(77,'두 겹의 행운을 쥔 자',2),SETL('u2','군단을 침묵시킨 자','군단과 기억의 문 보스의 스킬 모두 얻기',2,zoneOwn(/^u2/)),
 T('pure','온전한 악몽의 주인','온전한 등급을 처음 얻기',3,S=>S.grades[4]>0,S=>[S.grades[4],1]),SETL('hando','빼앗긴 이름의 탈환자','성 안에 소환된 의목사부터 세 지역 보스의 스킬 모두 얻기',3,zoneOwn(/^hando/)),
 N(100,'백 개의 이름을 벤 자',3),SETL('sky','천재지변의 화신','재해와 유성우 아홉 가지 모두 얻기',3,SHARED.map(r=>r.id)),K(40,'금지된 이름의 사서',3),N(130,'재앙을 길들인 자',3),
 T('sin','일곱 죄의 심판자','일곱 죄의 보스마다 스킬을 하나 이상 얻기',4,S=>sins(S)>=7,S=>[sins(S),7]),SETL('kair','멈춘 시간의 파수꾼','수문장과 세이렌 모르의 스킬 모두 얻기',4,zoneOwn(/^kair/)),SETL('cult','거짓 신을 끌어내린 자','교단 보스의 스킬 모두 얻기',4,zoneOwn(/^cult/)),
 N(165,'심연이 고개 숙인 자',4),K(55,'악몽을 읽는 눈',4),N(200,'멸망을 걸친 자',4),N(250,'왕들의 무덤',4),SETL('story','이야기를 모두 삼킨 자','이야기 보스의 스킬을 하나도 빠짐없이 얻기',5,STORY),
 N(300,'삼백 악몽의 군주',4),T('pure7','일곱 개의 온전한 낙인','온전한 등급 일곱 개를 함께 장착하기',5,S=>{const g=eqGrades(S);return g.length===7&&g.every(x=>x===4);},S=>[eqGrades(S).filter(x=>x===4).length,7]),
 N(360,'꺼지지 않는 종말',4),N(420,'사몽의 찬탈자',4),N(490,'하늘을 등진 심판자',5),N(560,'여섯 빛깔의 묵시',5),N(630,'신화를 찢은 손',5),T('full','가득 찬 심연','보관함 777칸을 모두 채우기',5,S=>S.items.length>=CAP,S=>[S.items.length,CAP]),N(700,'최후의 포식자',5),N(777,'모든 악몽의 왕',5)]);
const TITLE=new Map(TITLES.map(t=>[t.id,t]));
function award(S){const fresh=TITLES.filter(t=>!S.titles.includes(t.id)&&G(()=>t.test(S),false)===true);for(const t of fresh)S.titles.push(t.id);return fresh;}
function titleOf(S){if(S.show==='none')return null;const t=S.show!=='auto'&&S.titles.includes(S.show)?TITLE.get(S.show):null;if(t)return t;for(let i=TITLES.length-1;i>=0;i--)if(S.titles.includes(TITLES[i].id))return TITLES[i];return null;}

// ── 계정 보관함 ──
let prefs={on:true};{const s=G(()=>JSON.parse(localStorage.getItem(PREF)||'null'),null);if(typeof s?.on==='boolean')prefs.on=s.on;}
const cheat=()=>G(()=>window.__STORYWORLD_CHEAT777__.active()===true,false),cinema=()=>G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
const COOP=()=>window.__STORYWORLD_COOP_SIM_R62__,coopMode=()=>G(()=>COOP().mode(),'off');
let S=null,raw=null,trial=null,version=0,packed=null,told=false;
function parse(t){if(t===null)return blank();try{const p=JSON.parse(t);if(!obj(p)||p.v!==1)throw Error('R3420 모르는 기록');return unpack(p);}catch(e){fail(e);G(()=>localStorage.setItem(KEY+'.broken',t));return blank();}}
/* 다른 탭이 적었을 수 있으니 바꾸기 직전에 다시 읽는다(글이 같으면 그대로 쓴다) */
function sync(){const t=G(()=>localStorage.getItem(KEY),raw);if(S&&t===raw)return S;const memory=S;S=parse(t);raw=t;version++;packed=null;if(memory&&t===null&&memory.got)merge(S,memory);return S;}
const store=()=>cheat()?(trial||=blank()):(trial=null,S||sync());
function change(fn){const test=cheat(),A=test?store():sync(),out=fn(A),fresh=award(A);version++;packed=null;if(!test)save();if(fresh.length)tell('title',{titles:fresh.map(t=>t.id)});tell('change',{});return out;}
function save(){const t=JSON.stringify(pack(S));try{localStorage.setItem(KEY,t);raw=t;stats.saves++;}catch(_){stats.saveFailed++;if(!told){told=true;G(()=>toast('보스 스킬을 이 기기에 저장하지 못했습니다. 저장 공간을 비우거나 메뉴에서 세이브 파일을 내보내 주세요.',6));}}}
const tell=(name,detail)=>{try{window.dispatchEvent(new CustomEvent('r3420:'+name,{detail}));}catch(_){}};

// ── 헬에서 보스를 이긴 순간 ── 세는 법은 R2100(자아의 조각)과 같다
const counts=e=>!!(e&&(e.boss||e.midboss))&&!e.r1462,letter=e=>e.midboss&&!e.boss?'m':'B';
/* R3400: 쉽게 싸우다 마지막에 헬로 바꾼 판은 헬로 치지 않는다 */const honest=r=>{const t=G(()=>window.__STORYWORLD_STORY_HELL_R3400__.paid(r.id,r.layer||layer),null);return t===null||t===HELL;};
const hell=r=>!!r&&r.difficultyR63===HELL&&!r.towerR1431&&!r.survivalR600&&!G(()=>window.__STORYWORLD_SURVIVAL_R600__.active()===true,false);
const bossIdOf=e=>{const s=G(()=>window.__STORYWORLD_BOSS_IDENTITY_R1346__.spec(e)?.id,null)||String(e?.nativeId||e?.id||'');return s;};
const runOf=r=>r.bossRunR3420||(r.bossRunR3420=salty()+salty().slice(0,3));
function gain(id,g,where,name,claim){const out=change(A=>{const o=add(A,id,g);/* 못 얻은 판은 적지 않는다: 자리를 비우고 다시 이기면 얻는다 */if(claim&&o.at!=='full')A.done=[...A.done,claim].slice(-CLAIMS);return o;});if(out.at==='full')stats.refused++;else if(out.at==='wait')stats.waited++;else stats.drops++;
 const row=byId.get(id);tell('gain',{at:out.at,id,g,uid:out.it?uid(out.it):null,boss:name||'',where:where||''});
 G(()=>toast(out.at==='in'?'보스 스킬 · '+GRADES[g].name+' '+row.name:out.at==='wait'?'보관함 777칸이 가득 찼습니다 · '+row.name+'은(는) 대기 중\n정화도 창에서 스킬을 지우면 들어옵니다.':'보관함과 대기 칸이 모두 가득 차 '+row.name+'을(를) 얻지 못했습니다.\n정화도 창에서 스킬을 지워 주세요.',out.at==='in'?3.6:5));return out;}
function defeated(e){const r=G(()=>room,null);if(!prefs.on||!counts(e)||!hell(r)||!honest(r)||cinema())return null;const L=letter(e),mates=(r.enemies||[]).filter(o=>o!==e&&counts(o)&&letter(o)===L);if(mates.some(o=>o.hp>0&&!o.deadRecorded))return null;
 const claim=runOf(r)+':'+r.id+':'+L;if(store().done.includes(claim)){stats.repeated++;return null;}
 const all=[e,...mates],b=all[Math.min(all.length-1,Math.floor(Math.random()*all.length))],boss=bossIdOf(b),id=pickSkill(boss,G(()=>window.__STORYWORLD_BOSS_SKILL_MIX_R1465__.disasterKind(b),null),Math.random),g=gradeOf(Math.random());
 return gain(id,g,G(()=>regionById[r.id].title,''),DATA.bosses[boss]?.name||String(b.name||'보스'),claim);}
if(typeof killEnemy==='function'){const base=killEnemy;killEnemy=function(e,...a){const fresh=!!e&&!e.deadRecorded,r=base.apply(this,[e,...a]);if(fresh&&e.deadRecorded)try{defeated(e);}catch(err){fail(err);}return r;};}
/* 함께하기 손님은 처치 계산을 하지 않는다 → 방장이 보내 준 적 목록에서 살아 있던 보스가 쓰러진 것을 보고 제 몫을 굴린다(R2100 과 같다) */
let seen=new Map(),seenRoom=null,next=0;
function watch(){const r=G(()=>room,null);if(!r||!Array.isArray(r.enemies)||!hell(r))return;if(seenRoom!==r){seenRoom=r;seen=new Map();}for(const e of r.enemies){if(!counts(e))continue;if(e.hp>0)seen.set(e.id,true);else if(seen.get(e.id)){seen.set(e.id,false);defeated(e);}}}
if(typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);const t=G(()=>performance.now(),0);if(t>=next){next=t+250;if(coopMode()==='guest')try{watch();}catch(err){fail(err);}}return r;};}

// ── 세이브 ── 판 번호는 헬 방마다(다녀온 방 포함) 적는다
const rooms=()=>{const out={},w=G(()=>world,null);if(obj(w))for(const k of Object.keys(w))if(w[k]?.bossRunR3420)out[k]=w[k].bossRunR3420;const r=G(()=>room,null);if(r&&(r.bossRunR3420||hell(r)))out[G(()=>layerKey(r.id,r.layer),r.id)]=runOf(r);return out;};
if(typeof serializeSave==='function'){const base=serializeSave;serializeSave=function(...a){const d=base.apply(this,a);try{if(d&&!cheat()){d.bossSkillsR3420=packed||=pack(store());const R=rooms();if(Object.keys(R).length)d.bossRunsR3420=R;}}catch(err){fail(err);}return d;};}
if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(rawSave,...a){const r=await base.apply(this,[rawSave,...a]);try{if(r!==false&&rawSave?.cheat777?.active!==true&&!cheat()){
  if(obj(rawSave?.bossSkillsR3420)&&rawSave.bossSkillsR3420.v===1){const B=unpack(rawSave.bossSkillsR3420),n=change(A=>merge(A,B));if(n)G(()=>toast('세이브에서 보스 스킬 '+n+'개를 가져왔습니다.',4));}
  const R=rawSave?.bossRunsR3420;if(obj(R)){const cur=G(()=>room,null),w=G(()=>world,null);for(const k of Object.keys(R)){if(typeof R[k]!=='string'||!/^[0-9a-z]{6,14}$/.test(R[k]))continue;for(const q of [w?.[k],cur&&G(()=>layerKey(cur.id,cur.layer),cur.id)===k?cur:null])if(q&&hell(q))q.bossRunR3420=R[k];}}}}catch(err){fail(err);}return r;};}
G(()=>window.addEventListener('storage',e=>{if(e.key===KEY&&!cheat()){sync();tell('change',{});}}));

window.__STORYWORLD_BOSS_SKILLS_R3420__=F({revision:REV,CAP,SLOTS,WAIT,HELL,GRADES,TITLES,data:DATA,row:id=>byId.get(id)||null,uid,
 on:()=>prefs.on&&!cinema(),version:()=>version*4+(cheat()?2:0)+(prefs.on&&!cinema()?1:0),store:()=>store(),
 equipped:()=>{const A=store();return A.eq.map(u=>u?A.items.find(it=>uid(it)===u)||null:null);},
 equip:(u,slot)=>change(A=>equip(A,u,slot)),unequip:u=>change(A=>{const i=A.eq.indexOf(u);if(i>=0)A.eq[i]=null;return i>=0;}),
 remove:list=>{const n=change(A=>drop(A,Array.isArray(list)?list:[list]));stats.removed+=n;return n;},
 title:()=>prefs.on?titleOf(store()):null,showTitle:id=>change(A=>{if(id==='auto'||id==='none'||A.titles.includes(id)){A.show=id;return true;}return false;}),
 defeated,gain:(id,g)=>cheat()&&byId.has(id)&&g>=0&&g<GRADES.length?gain(id,g,'777 시험','시험'):null,/* 777 시험에서만 */
 fill:n=>cheat()?change(A=>{for(let i=0;i<n&&(A.items.length<CAP);i++){const r=DATA.rows[Math.floor(Math.random()*DATA.rows.length)];add(A,r.id,gradeOf(Math.random()));}return A.items.length;}):0,
 set(p){if(typeof p?.on==='boolean')prefs.on=p.on;G(()=>localStorage.setItem(PREF,JSON.stringify(prefs)));version++;tell('change',{});return {...prefs};},
 pure:F({blank,pack,unpack,merge,add,drop,equip,fitEq,settle,award,titleOf,gradeOf,pickSkill,kindsOf}),
 inspect:()=>({revision:REV,prefs:{...prefs},cheat:cheat(),held:store().items.length,waiting:store().wait.length,got:store().got,eq:store().eq.slice(),title:titleOf(store())?.id||null,stats:{...stats},lastError})});
})();
