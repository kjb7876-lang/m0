'use strict';
// R3950 화면의 말이 한 목소리로: 안내 글·전투 글자·몹 이름표. 저장소의 안내 글을 모두 뽑아 돌려 본다.
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,1500):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},N='plain-words-r3950.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html'));
ok(src.length>0,'파일이 있다');ok(src&&rd(path.join(R,'runtime-text',N))===src,'runtime-text 사본 = client-source');
ok(html.includes('<script src="./'+N+'"></script>'),'index.html 태그');ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'verify-r96-public.py 기대 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3950/r3950-cpu-check.cjs'),'pages.yml 줄');
const load=(st={})=>{const X={localStorage:{getItem:k=>st[k]??null,setItem(k,v){st[k]=String(v);},removeItem(k){delete st[k];}},document:{createElement:()=>({}),head:{appendChild(){}}}};X.window=X;vm.createContext(X);if(src)vm.runInContext(src,X);return X;};
const W=load().__STORYWORLD_WORDS_R3950__||{notice:x=>x,float:x=>x,mob:x=>x};
// ── 1. 저장소 안의 모든 안내 글 ──
// toast( 첫 인자에서 글자만 뽑고 값 자리는 넣어 본 값으로 채운다. 고르는 식(a?'…':'…')은 갈래마다 따로 본다.
function arg(s,i){let d=0,out=[],lit='',expr='',q=null;const flush=()=>{if(expr.trim())out.push({x:expr.trim()});expr='';};for(;i<s.length;i++){const c=s[i];if(q){if(c==='\\'){lit+=s[i+1]==='n'?'\n':s[i+1];i++;continue;}if(q==='`'&&c==='$'&&s[i+1]==='{'){let k=1,j=i+2;while(j<s.length&&k){if(s[j]==='{')k++;if(s[j]==='}')k--;j++;}lit+='7';i=j-1;continue;}if(c===q){q=null;out.push({s:lit});lit='';}else lit+=c;continue;}
 if(d===0&&/['"`]/.test(c)){flush();q=c;continue;}if(/['"`]/.test(c)){let j=i+1;while(j<s.length&&s[j]!==c){if(s[j]==='\\')j++;j++;}expr+=s.slice(i,j+1);i=j;continue;}if('([{'.includes(c))d++;if(')]}'.includes(c)){if(d===0){flush();return out;}d--;}if(c===','&&d===0){flush();return out;}if(c==='+'&&d===0){flush();continue;}expr+=c;}return out;}
const texts=new Map();for(const f of ['runtime-text/index.html',...fs.readdirSync(path.join(R,'client-source')).filter(f=>f.endsWith('.js')&&f!==N).map(f=>'client-source/'+f)]){const s=rd(path.join(R,f)),through=/(?:say|tell)\s*=\s*(?:\([^)]*\)|\w+)\s*=>[^\n]{0,120}toast/.test(s);for(const m of s.matchAll(through?/(?<![\w.$])(?:toast|say|tell|ts)\(|G\('toast'\)\?\.\(/g:/(?<![\w.$])toast\(|G\('toast'\)\?\.\(/g)){const a=arg(s,m.index+m[0].length);if(a.some(p=>p.x&&/[?]/.test(p.x)&&!/^\(/.test(p.x))||!a.some(p=>p.s&&/[가-힣]/.test(p.s)))continue;const t=a.map(p=>p.s!==undefined?p.s:'7').join('');texts.set(t,path.basename(f));}}
ok(texts.size>150,'안내 글을 충분히 뽑음',texts.size);
const live=[...texts].filter(([t])=>!/777|R62|발록 완전 3D/.test(t));/* 777 은 시험 모드 */
const each=(re,m,not)=>{const L=live.map(([t,f])=>[W.notice(t),f,t]).filter(([a,,t])=>re.test(a)&&!(not&&not.test(t)));ok(!L.length,m,L.slice(0,12));};
each(/STORY|DREAM|GPU|JSON|\bON\b|\bOFF\b|PARRY|GRAZE|RED TIME/,'영어 개발 말이 없다');
each(/시전|생존 적|순환|제압|활성화|호환 모드|상호작용|권한을 (?:먼저 )?(?:연결|선택)|필드|로딩|보류|카운터|재사용 상태|조준점|배치 범위|선행/,'시스템 말이 없다');
each(/(?:어요|아요|예요|에요|해요|돼요|워요|와요|여요)(?=[.!?)\s]|$)/,'말투가 섞이지 않는다(해요체)');
each(/(?:니다|세요|린다|졌다|았다|었다|서다)\s*[·—]\s/,'끝난 문장을 가운뎃점·줄표로 잇지 않는다');
each(/(?:이\(가\)|을\(를\)|은\(는\)|와\(과\))/,'조사가 괄호로 남지 않는다');
each(/(?:니다|세요)$/,'문장은 마침표로 끝난다');
{const L=live.filter(([t])=>W.notice(W.notice(t))!==W.notice(t)).map(([t])=>[t,W.notice(t),W.notice(W.notice(t))]);ok(!L.length,'두 번 지나도 같다',L.slice(0,4));}
{const L=live.filter(([t])=>{const d=(t.match(/\d+/g)||[]).sort().join(),e=(W.notice(t).match(/\d+/g)||[]).sort().join();return d!==e;}).map(([t])=>[t,W.notice(t)]);ok(!L.length,'숫자는 하나도 잃지 않는다',L.slice(0,8));}
{const L=live.filter(([t])=>!W.notice(t).trim());ok(!L.length,'글을 지우지 않는다',L);}
// ── 2. 정한 글 ──
const eq=(a,b,m)=>ok(a===b,m||String(b),a===b?undefined:[a,b]);
eq(W.notice('시전 보류 · 탄환/시전 공간이 부족합니다.'),'지금은 기술을 펼 자리가 없습니다.');
eq(W.notice('두 복도의 생존 적들이 집결했습니다. 중간보스와 함께 모두 제압하세요.'),'두 복도에 남아 있던 적이 모여들었습니다. 중간보스와 함께 모두 쓰러뜨리세요.');
eq(W.notice('굵은 뿌리이(가) 부서졌습니다 · 떨어진 단서를 주우세요.'),'굵은 뿌리가 부서졌습니다. 떨어진 단서를 주우세요.');
eq(W.notice('기억의 종이(가) 부서졌습니다 · 남은 2곳(1)'),'기억의 종이 부서졌습니다. 남은 2곳(1)');
eq(W.notice('‘어둠’을(를) 쪽지 모음에 넣었습니다 · 메뉴 → 쪽지 모음'),'‘어둠’을 쪽지 모음에 넣었습니다. 메뉴의 쪽지 모음에서 다시 읽을 수 있습니다.');
for(const [a,b] of [['칼','칼을'],['나무','나무를'],['3','3을'],['2','2를'],['EGO','EGO를'],['Lv.7','Lv.7을'],['문(안쪽)','문(안쪽)을'],['「이름」','「이름」을']])eq(W.notice(a+'을(를) 봅니다.'),b+' 봅니다.');
eq(W.notice('길(으)로 갑니다.'),'길로 갑니다.','ㄹ 받침은 로');eq(W.notice('문(으)로 갑니다.'),'문으로 갑니다.');
eq(W.notice('나는 무(無)를 보았다.'),'나는 무(無)를 보았다.','정본 문장은 그대로');eq(W.notice('나는 그 길을 따라 걸어갈 뿐이었다'),'나는 그 길을 따라 걸어갈 뿐이었다','평서문 이야기는 그대로');
eq(W.notice('자아의 조각 · 자아 회복도 3% → 4%'),'자아의 조각 · 자아 회복도 3% → 4%','R2100 이 금빛을 입히는 글은 그대로');ok(/^자동 스킬레벨업 · /.test(W.notice('자동 스킬레벨업 · 단단한 자아 1단계'))&&/^화면이 느려서 /.test(W.notice('화면이 느려서 꾸밈 효과 일부(안개·불티·노이즈·먼지)를 껐습니다. 설정 › 렉 줄이기에서 바꿀 수 있어요.')),'R3583 이 미루는 두 글의 머리는 그대로');
eq(W.notice(''),'');eq(W.notice(null),'');eq(W.notice(12),'12');eq(W.notice(undefined),'');
// ── 3. 전투 글자 ──
for(const [a,b] of [['PARRY · 공명','받아치기'],['공명 방어','막기'],['블링크 회피','비켜서기'],['적색시간 · 방어','적색시간'],['RED TIME 예고','적색시간이 온다'],['RED TIME · 방어 66%','적색시간'],['RED TIME 종료','적색시간이 걷힌다'],['피격 보호',''],['steady-hit-protection-r44',''],['진입 보호',''],['전투 진입',''],['귀환','']])eq(W.float(a),b,'글자 '+a+' → '+(b||'(없음)'));
eq(W.float('GRAZE ×7'),'스침 7');eq(W.float('-5.6'),'-6','피해는 정수');eq(W.float('+13.2'),'+13');eq(W.float('-0.3'),'-1','0.3 피해도 0 으로 보이지 않는다');eq(W.float('+0.2'),'','1 도 안 되는 회복은 띄우지 않는다');eq(W.float('-12'),'-12');eq(W.float('-1,234.5'),'-1,235');eq(W.float(12.4),12);eq(W.float(12),12);eq(W.float('치명 99'),'치명 99');eq(W.float('-24 낙인'),'-24 낙인');eq(W.float('성흔 보호'),'성흔 보호','이름 있는 보호는 그대로');eq(W.float('빈틈'),'빈틈');eq(W.float(undefined),undefined);
// ── 4. 몹 이름표 ──
for(const [a,b] of [['중간보스 · 악마화 나무의 침식 근위 5','악마화 나무의 침식 근위'],['악마화 나무의 침식 근위 12','악마화 나무의 침식 근위'],['거미 증원','거미'],['거미 3 후속 증원','거미'],['거미 추격대 2','거미'],['거미 우두머리','거미 우두머리'],['상위수문장 49','상위수문장 49'],['시간수문장 07','시간수문장 07'],['시간수문장 07 증원','시간수문장 07'],['중간보스 · 상위수문장 50','상위수문장 50'],['대수문장 01','대수문장 01'],['지역 수호자 · 발록','발록'],['발록 · 지옥의 문지기','발록 · 지옥의 문지기'],['무명귀 · 짙은 형상','무명귀 · 짙은 형상'],['7','7'],['',''],['증원','증원']])eq(W.mob(a),b,'이름 '+a+' → '+b);eq(W.mob(null),'');
// ── 5. 끄기 ──
{const o=load({'storyworld.r3950.words':'off'}).__STORYWORLD_WORDS_R3950__;if(o){eq(o.notice('시전 보류 · 탄환/시전 공간이 부족합니다.'),'시전 보류 · 탄환/시전 공간이 부족합니다.','끄면 예전 글');eq(o.float('-5.6'),'-5.6','끄면 예전 숫자');eq(o.mob('거미 5'),'거미 5');o.set(true);eq(o.mob('거미 5'),'거미','다시 켜기');}else ok(false,'끄기');}
// ── 6. 엔진이 묻는 자리 ──
{const line=k=>html.split('\n').find(l=>l.includes(k))||'';
 const run=(code,X)=>{X.window=X;vm.createContext(X);vm.runInContext(code,X);return X;};
 const tf=/function toast\(text,seconds=2\.5\)\{[^}]*\}/.exec(html)?.[0]||'',el={};let X=run(tf+';toast("x · y",3)',{$:()=>el,time:1,toastUntil:0});ok(el.textContent==='x · y'&&X.toastUntil===4,'모듈이 없어도 안내가 뜬다',[el,X.toastUntil]);
 X=run(tf+';toast("시전 보류 · 탄환/시전 공간이 부족합니다.",3)',{$:()=>el,time:1,toastUntil:0,__STORYWORLD_WORDS_R3950__:W});eq(el.textContent,'지금은 기술을 펼 자리가 없습니다.','엔진 안내가 묻는다');
 const ff=/function floatText\(text,.*?\}\)\}/.exec(line('function floatText('))?.[0]||'',out=[];const base={player:{x:1,y:2},fx:(...a)=>out.push(a)};
 run(ff+';floatText("-5.6");floatText("피격 보호");floatText(3)',{...base,__STORYWORLD_WORDS_R3950__:W});ok(out.length===2&&out[0][3].text==='-6'&&out[1][3].text===3,'엔진 전투 글자가 묻고, 빈 글은 띄우지 않는다',out);out.length=0;run(ff+';floatText("-5.6")',{...base});ok(out.length===1&&out[0][3].text==='-5.6','모듈이 없으면 그대로',out);
 const hud=line('function updateHUD(){if(!player');ok(!/반자동 '\+\(auto\?'ON'/.test(hud)&&/반자동 '\+\(auto\?'켜짐':'꺼짐'\)/.test(hud),'반자동 켜짐/꺼짐');ok(!/player\.ego\.toFixed/.test(hud)&&/Math\.ceil\(player\.ego\)/.test(hud),'EGO 남은 시간은 정수 초');
 const cd=/const text=(value<0\?[^;]+);/.exec(hud)?.[1];const show=(id,value)=>String(vm.runInNewContext(cd||'"?"',{id,value,Math}));/* 엔진은 textContent 에 넣는다 */eq(show('attackCD',.2),'','기본 공격의 짧은 대기는 숫자로 깜빡이지 않는다');eq(show('attackCD',.9),'');eq(show('blinkCD',.9),'0.9','기술은 마지막까지 센다');eq(show('attackCD',3.2),'4','길게 막힌 기본 공격은 센다');eq(show('guardCD',-1),'방어');}
// ── 7. 발밑 상태 ──
{const a=html.indexOf(' function statusLayout(health){'),b=html.indexOf(' function paintStatuses(c,m){');const code=html.slice(a,b),mk=rows=>{const X={handlesStatuses:()=>true,player:{hp:5},W:1280,Math,Number,__STORYWORLD9__:{statuses:()=>rows}};X.window=X;vm.createContext(X);vm.runInContext(code,X);return X.statusLayout({x:600,textY:300});};
 const s=mk([{key:'ego',label:'EGO',remaining:2.6,kind:'buff'},{key:'b',label:'출혈',remaining:2.6,kind:'debuff'},{key:'p',label:'중독',remaining:.2,kind:'debuff'}]);
 ok(s.chips.every(c=>c.remainingText===Math.ceil(c.remaining)+'초'),'정수에 초를 붙인다(심사: EGO 5 가 다섯 개로 읽힘)',s.chips.map(c=>c.remainingText));ok(s.chips.length===3&&s.chips.some(c=>c.key==='ego'),'상태는 하나도 빠지지 않는다');ok(s.font>=11,'글씨 11px 이상',s.font);{const g=s.chips.find(c=>c.key==='ego');ok(g.width>=45,'EGO 와 숫자가 붙지 않는다',g.width);}ok(!mk(['이동↓','공속↓','공명↓','재사용 지연'].map((label,i)=>({key:'k'+i,label,remaining:2,kind:'debuff'}))).chips.some(c=>/[↓↑]|재사용/.test(c.label)),'화살표 대신 말로');
 const paint=html.slice(b,html.indexOf(' function plan(r){',b));ok(!/Malgun/.test(paint)&&/Nanum Myeongjo/.test(html.slice(a,html.indexOf(' function plan(r){',b))),'명조로 쓴다');
 // 심사 8.34 의 세 가지: 밝은 풀밭 위에서도 읽히게, 이름과 숫자는 가깝게·옆 항목과는 멀게, 가르치는 안내와 겹치지 않게
 const meas=t=>[...t].reduce((n,c)=>n+(/[^\x00-\x7F]/.test(c)?11:7),0),world=(rows,W,hint)=>{const X={handlesStatuses:()=>true,player:{hp:5},W,Math,Number,__STORYWORLD9__:{statuses:()=>rows},document:{createElement:()=>({getContext:()=>({measureText:t=>({width:meas(t)})})}),getElementById:id=>id==='x2071'&&hint?{classList:{contains:()=>hint.on},getBoundingClientRect:()=>hint.r}:null}};X.window=X;vm.createContext(X);vm.runInContext(code+paint,X);return X;};
 const draw=(rows,W=844,hint)=>{const X=world(rows,W,hint),st=X.statusLayout({x:W/2,textY:200}),t=[],wash=[];const c=new Proxy({canvas:{getBoundingClientRect:()=>({top:0})},createRadialGradient:()=>({addColorStop:(o,k)=>wash.push([o,k])}),fillText:(s,x,y)=>t.push([s,c.textAlign==='right'?x-meas(s):x,y,c.fillStyle])},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});X.paintStatuses(c,{visible:true,health:{statuses:st}});return{t,wash,st};};
 const R3=[{key:'s',label:'이동↓',remaining:2.6,kind:'debuff'},{key:'ego',label:'EGO',remaining:4.3,kind:'buff'},{key:'g',label:'찰나 방어',remaining:3.6,kind:'buff'}],d=draw(R3);ok(d.t.length===6,'이름과 숫자를 모두 쓴다',d.t);
 const gaps=[];for(let i=0;i+1<d.t.length;i++)gaps.push(d.t[i+1][1]-d.t[i][1]-meas(d.t[i][0]));ok(gaps.filter((_,i)=>i%2===0).every(g=>g>=3&&g<=5),'이름과 숫자 사이 4px',gaps);ok(gaps.filter((_,i)=>i%2).every(g=>g>=12),'항목 사이 12px 이상',gaps);
 const al=d.wash.map(w=>+(/([\d.]+)\)$/.exec(w[1])||[])[1]);ok(Math.max(...al)>=.45&&Math.max(...al)<=.55&&al.at(-1)===0,'가장자리가 흐린 먹 번짐 .45~.55',d.wash);
 const lum=k=>{const v=parseInt(k.slice(1),16);return(.299*(v>>16)+.587*(v>>8&255)+.114*(v&255));};ok(d.t.every(v=>lum(v[3])>=205),'글씨가 충분히 밝다',d.t.map(v=>v[3]));
 const many=draw(Array.from({length:9},(_,i)=>({key:'k'+i,label:'재사용 지연',remaining:9,kind:'debuff'})),360);ok(many.st.chips.every(c=>c.x>=0&&c.x+c.width<=360)&&many.st.rowCount>1,'많으면 줄을 바꾸고 화면을 넘지 않는다',many.st.bounds);ok(draw([]).t.length===0,'없으면 그리지 않는다');
 ok(!draw(R3,844,{on:true,r:{top:210,bottom:300}}).t.length,'첫 싸움 안내와 겹치면 숨는다');ok(draw(R3,844,{on:true,r:{top:400,bottom:480}}).t.length===6,'안 겹치면 그대로');ok(draw(R3,844,{on:false,r:{top:210,bottom:300}}).t.length===6,'안내가 꺼져 있으면 그대로');}
// ── 막기·받아치기 글자는 몸 위가 아니라 머리 위에, 읽히는 크기로 ──
{const X={localStorage:{getItem:()=>null},document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}}}};X.window=X;vm.createContext(X);vm.runInContext(rd(path.join(R,'client-source/hit-number-r1693.js')),X);const H=X.__STORYWORLD_HIT_NUMBER_R1693__;
 for(const w of ['받아치기','막기','비켜서기'])eq(H.kindOf(w),w==='받아치기'?'parry':'cue',w+' 갈래');eq(H.kindOf('성흔 보호'),null,'다른 글은 그대로');eq(H.kindOf('받아치기 준비'),null,'비슷한 글은 그대로');
 const a=H.look({kind:'parry',n:0},.2,.75),b=H.look({kind:'cue',n:0},.2,.75),q=H.look({kind:'parry',n:0},.2,.75,{phone:true}),z=H.look({kind:'parry',n:0},.75,.75);ok(a.size>=20&&b.size>=13&&a.size>b.size,'받아치기가 가장 크게',[a,b]);ok(a.y<=-36&&b.y<=-30&&a.x===0,'머리 위 가운데',[a,b]);ok(q.size<a.size&&q.size>=16,'휴대폰은 조금 작게',q);ok(z.o===0&&a.o===1,'읽힌 뒤 사라진다');ok(H.look({kind:'parry',n:0},0,.75).s>1&&H.look({kind:'parry',n:0},0,.75,{still:true}).s===1,'한 번 튀고, 움직임 줄이기에서는 안 튄다');ok(/n93g/.test(H.css),'금빛');}
// ── 8. 이름표가 묻는 자리 ──
for(const f of ['visual-r90.js','mob-squads-r373.js'])ok(/WORDS_R3950__\?\.mob\(/.test(rd(path.join(R,'client-source',f))),f+' 이름표가 묻는다');
console.log(bad?`FAIL ${bad}/${n}`:`PASS ${n}`);process.exit(bad?1:0);
