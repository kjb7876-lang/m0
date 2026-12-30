'use strict';
// R3955 강화·설정 창의 수식과 도구 말투를 사람 말로. panels.json = R3954 까지 넣은 판에서 창을 실제로 열어(접힌 칸도 펴서) 화면에 보인 글.
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,900):'');}else console.log('ok  ',m);},eq=(a,b,m)=>ok(a===b,m,[a,b]);
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},cs=f=>rd(path.join(R,'client-source',f)),N='panel-plain-r3955.js',src=cs(N),html=rd(path.join(R,'runtime-text/index.html'));
ok(src.length>0,'파일이 있다');ok(!!src&&rd(path.join(R,'runtime-text',N))===src,'사본 같음');
ok(html.indexOf('"./'+N+'"')>html.indexOf('"./panel-words-r3954.js"')&&html.includes('"./'+N+'"'),'index.html 에서 R3954 다음');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'공개판 확인 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3955/r3955-cpu-check.cjs'),'CI 검사 줄');
const load=(f,off)=>{const X={localStorage:{getItem:()=>off?'off':null},NodeFilter:{SHOW_TEXT:4},console,document:{getElementById:()=>null}};X.window=X;X.MutationObserver=class{observe(){}};vm.createContext(X);if(f)vm.runInContext(f,X);return X;};
const A=load(src).__STORYWORLD_PANEL_PLAIN_R3955__||{},say=A.say||(t=>t),P=JSON.parse(rd(path.join(__dirname,'panels.json'))),all=[...new Set(Object.values(P).flat())];
// ── 1. 수치는 뜻이 같아야 한다 ──
eq(say('공격 간격 100% → 다음 97.2%'),'공격 간격이 2.8% 짧아집니다. (지금 0%)','공격 간격 0단계');eq(say('공격 간격 86.4% → 다음 84%'),'공격 간격이 16% 짧아집니다. (지금 13.6%)','공격 간격 중간 단계');
eq(say('기술·블링크·EGO·사몽 대기시간 100% → 다음 97.5%'),'기술과 블링크, EGO, 사몽을 다시 쓰는 시간이 2.5% 짧아집니다. (지금 0%)','대기시간');
eq(say('추가 피해감소 0% → 다음 0.7%'),'받는 피해가 0.7% 더 줄어듭니다. (지금 0%)','피해감소');eq(say('추가 피해감소 10.5% → 다음 11.1%'),'받는 피해가 11.1% 더 줄어듭니다. (지금 10.5%)','피해감소 중간');
eq(say('이 갈래 발동 확률 약 18% → 19.3% · 재발동 대기 ×1.00 → ×0.93.'),'터질 확률이 약 18%에서 19.3%로 오르고, 다시 터지기까지의 시간이 7% 짧아집니다.','특수 패시브');
eq(say('이 갈래 발동 확률 약 25% → 27.1% · 재발동 대기 ×0.72 → ×0.65.'),'터질 확률이 약 25%에서 27.1%로 오르고, 다시 터지기까지의 시간이 35% 짧아집니다. (지금 28%)','특수 패시브 중간');
eq(say('이 갈래 발동 확률 약 77.7% (최대) · 재발동 대기 ×0.51.'),'터질 확률은 약 77.7%, 다시 터지기까지의 시간은 49% 짧습니다. 끝까지 올렸습니다.','특수 패시브 최대');
eq(say('발동 0% → 7% · 기본 공격 때 이 기술이 확률로 저절로 나갑니다.'),'기본 공격을 할 때 7% 확률로 이 기술이 함께 나갑니다. (지금 0%)','스킬강화');
eq(say('발동 49% · 기본 공격 때 이 기술이 확률로 저절로 나갑니다.'),'기본 공격을 할 때 49% 확률로 이 기술이 함께 나갑니다.','스킬강화 최대');
eq(say('지금 오라 합계: 위력 ×1.00 · 공격 간격 100% · 재사용 100% · 받는 피해 100% · 공명 획득 ×1.00 · 사몽 +0.0초'),'아직 쌓인 효과가 없습니다.','아무것도 안 올렸을 때');
eq(say('지금 오라 합계: 위력 ×1.24 · 공격 간격 92% · 재사용 100% · 받는 피해 97% · 공명 획득 ×1.05 · 사몽 +0.4초'),'지금 효과: 위력 +24%, 공격 간격 -8%, 받는 피해 -3%, 공명 +5%, 사몽각성 +0.4초','올린 것만 적는다');
eq(say('지금 오라 합계: 위력 ×12.08 · 공격 간격 40% · 재사용 60% · 받는 피해 55% · 공명 획득 ×2.00 · 사몽 +7.0초'),'지금 효과: 위력 +1108%, 공격 간격 -60%, 다시 쓰는 시간 -40%, 받는 피해 -45%, 공명 +100%, 사몽각성 +7초','많이 올렸을 때');
eq(say('공격 간격 100.0% · 재사용 시간 100.0% · 추가 최대 체력 0'),'','효과 없는 줄은 지운다');eq(say('공격 간격 90.5% · 재사용 시간 100.0% · 추가 최대 체력 12'),'공격 간격 -9.5%, 최대 체력 +12','있는 것만');
eq(say('스킬 연출 0/7단계 · 환도 실버+골드 · 성장 0.5 → 다음 단계 1 · 고유 기술·고유 패시브 1, 공통 패시브 0.5, 반복 패시브 0.3~0.5씩'),'기술을 배울수록 이펙트가 화려해집니다. 지금 7단계 가운데 0단계입니다.','연출 단계');
eq(say('스킬 연출 7/7단계 · EGO 언주+흰빛 · 성장 21.5 (최대) · 고유 기술·고유 패시브 1, 공통 패시브 0.5, 반복 패시브 0.3~0.5씩'),'기술을 배울수록 이펙트가 화려해집니다. 지금 7단계 가운데 7단계입니다.','연출 단계 최대');
eq(say('명중·패링·그레이즈 공명 획득량 +18%.'),'맞히거나 받아치거나 스쳐 피할 때 공명을 18% 더 얻습니다.','공명');
eq(say('비용 1점 · 십자 문양이 열립니다.'),'십자 문양이 열립니다. (1점)','비용 앞글');
// 동물 동료: 게임이 실제로 쓰는 문장을 만드는 코드에서 틀을 가져와 모든 영웅으로
{const s=cs('spirit-beast-passive.js');ok(/영웅 곁에 나타나 적 곁으로 블링크, 잔상 3회\(각 피해 20%\) 뒤 고유 스킬/.test(s)&&/을 쓰고 사라짐 · 7초 동행 · Lv\./.test(s),'동물 동료 원문 틀이 그대로다(바뀌면 표도 고칠 것)');
 const t=say("발도 참매 · 곧게 파고들어 좁은 범위에 강타 · 영웅 곁에 나타나 적 곁으로 블링크, 잔상 3회(각 피해 20%) 뒤 고유 스킬 '발도 일섬'(피해 40%)을 쓰고 사라짐 · 7초 동행 · Lv.77 해금 · 직접 적중 시 7.77% · 재사용 7초");
 eq(t,'동물 동료 ‘발도 참매’는 레벨 77부터 함께합니다. 직접 맞힐 때 7.77% 확률로 나타나 7초 동안 싸웁니다. 피해 20%로 세 번, 이어서 40%의 ‘발도 일섬’을 쓰고 사라집니다. 7초 뒤에 다시 나타날 수 있습니다.','동물 동료');
 ok(/‘곰’은 /.test(say("곰 · 가 · 영웅 곁에 나타나 적 곁으로 블링크, 잔상 3회(각 피해 20%) 뒤 고유 스킬 '강타'(피해 40%)을 쓰고 사라짐 · 7초 동행 · Lv.30 해금 · 직접 적중 시 5.00% · 재사용 9.5초"))&&/‘강타’를 /.test(say("곰 · 가 · 영웅 곁에 나타나 적 곁으로 블링크, 잔상 3회(각 피해 20%) 뒤 고유 스킬 '강타'(피해 40%)을 쓰고 사라짐 · 7초 동행 · Lv.30 해금 · 직접 적중 시 5.00% · 재사용 9.5초")),'받침에 맞는 토씨');}
// ── 2. 창의 글 전부 ──
const BAN=/×\d\.\d\d|\d% → |갈래|\d\/7단계|실버\+골드|그레이즈|데칼|그레인|레터박스|국지|도리도리|이목구비|기본은 (켬|끔)|기본 꺼짐|= 예전|\d+비용|^비용 |저절로 씁니다|접힘|파생|반투명 면|[가-힣]\(시험\)|환영 공격 기 /;
ok(all.length>400,'창의 글을 충분히 모았다',all.length);{const b=all.filter(t=>BAN.test(say(t)));ok(!b.length,'수식과 도구 말투가 남지 않는다 '+b.length,b);}
ok(all.every(t=>say(say(t))===say(t)),'두 번 거쳐도 같다',all.filter(t=>say(say(t))!==say(t)));
{const ch=all.filter(t=>say(t)!==t).map(say).filter(Boolean);ok(ch.length>=40,'충분히 고쳤다',ch.length);const b=ch.filter(t=>/(해요|돼요|어요|예요)[.]?$| — |이\(가\)|합일몽세|몽세/.test(t));ok(!b.length,'고친 글은 합니다체, 줄표 없이',b);
 const long=ch.filter(t=>t.length>125);ok(!long.length,'한 덩어리가 길지 않다',long);}
{const keys=[...(A.keys?.()||[])],W=load(cs('panel-words-r3954.js')).__STORYWORLD_PANEL_WORDS_R3954__,S=new Set(all.map(t=>t.trim())),un=keys.filter(k=>!S.has(k)&&W.say(k)===k&&!all.some(t=>W.say(t).trim()===k));ok(keys.length>=30&&!un.length,'표의 글은 모두 지금 창에 실제로 있는 글이다(헛 표 없음)',un);
 // 창 글로 요소를 찾는 다른 코드가 있으면 바꾼 뒤 못 찾는다
 const O=fs.readdirSync(path.join(R,'client-source')).filter(f=>f.endsWith('.js')&&!/panel-(plain|words)/.test(f)).map(f=>[f,cs(f)]);const hit=[];for(const k of keys)for(const[f,s]of O){for(const q of["'","\"","`"])if(new RegExp('(includes|startsWith|===|indexOf)\\(?\\s*'+q+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(s))hit.push([f,k]);}ok(!hit.length,'이 글로 요소를 찾는 코드가 없다',hit);}
// ── 3. 회귀: 이야기·이름·수치는 그대로 ──
for(const f of['hapil-canon-r106-improved.txt','hapil-canon-r122-final.txt']){const L=rd(path.join(ROOT,'story-source',f)).split('\n').filter(l=>l.trim()),b=L.filter(l=>say(l)!==l);ok(L.length>100&&!b.length,'정본 문장 그대로 '+f,b.slice(0,3));}
for(const t of['Q · 정화 연참','레벨 77 해금 (지금 레벨 1)','단계마다 위력 +1%.','받는 피해 6% 감소.','지금 (자동): ♪ 바흐 · G선상의 아리아','',' '])ok(say(t)===t,'그대로: "'+t+'"',say(t));ok(say(null)===null&&say(undefined)===undefined,'글이 아니면 그대로');
{const X=load(src,true);ok((X.__STORYWORLD_PANEL_PLAIN_R3955__?.say?.('바닥 데칼')??'')==='바닥 데칼','끄면 예전 글');}
ok(!!src&&!/setInterval|requestAnimationFrame|\bdraw=|\btick=/.test(src),'매 장면 도는 일이 없다');
// ── 4. 점수가 모자랄 뿐인 문양은 "잠김"이 아니다 ──
{const u=cs('ui-upgrades-r222.js'),i=u.indexOf('function reasonOf'),j=u.indexOf('function titleOf');const X={points:0};vm.createContext(X);vm.runInContext('const pts=()=>points;'+u.slice(i,j)+';this.f=reasonOf;',X);const f=(t,c,p)=>{X.points=p;return X.f({innerText:t},c);};
 const T='실검무 · 십자 은선 0단계 / 1비용 1점 · 십자 모티프를 해금합니다. 매 타격에 교차하는 두 은선을 그립니다.강화 비용 1점 · 한 번만 구매';
 eq(f(T,1,0).kind,'short','문양은 점수가 모자라면 "부족"');eq(f(T.replace('모티프를 해금합니다','문양이 열립니다'),1,0).kind,'short','R3954 가 말을 바꾼 카드에서도 "부족"');eq(f(T,NaN,0).kind,'short','차례 값을 못 읽어도 카드의 비용으로 안다');eq(f(T,1,5).kind,'other','점수가 있으면 부족이 아니다');
 eq(f('특수 패시브 1 0단계 / 7 레벨 77 해금 (지금 레벨 1) 강화 비용 1점',1,0).kind,'lock','레벨 잠금은 그대로 잠김');eq(f('합일의 오라 0단계 / ∞ 합일 이야기를 완료하면 열립니다. 강화 비용 1점',1,0).kind,'lock','이야기 잠금은 그대로 잠김');eq(f('단단한 자아 6 / 6',1,9).kind,'max','끝까지 올린 것은 최대');}
console.log(bad?`FAIL ${bad}/${n}`:`PASS ${n}`);process.exit(bad?1:0);
