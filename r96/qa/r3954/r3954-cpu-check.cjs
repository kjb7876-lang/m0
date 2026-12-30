'use strict';
// R3954 창 안의 말: 작업 번호·개발 메모가 플레이어에게 보이지 않는가. panels.json = 창 열한 곳을 실제로 열어(접힌 칸도 펴서) 화면에 보인 글을 모두 뽑은 것.
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,900):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},N='panel-words-r3954.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html'));
ok(src.length>0,'파일이 있다');ok(!!src&&rd(path.join(R,'runtime-text',N))===src,'사본 같음');ok(html.includes('<script src="./'+N+'"></script>'),'index.html 태그');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'공개판 확인 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3954/r3954-cpu-check.cjs'),'CI 검사 줄');
const world=(off)=>{const obs=[],X={localStorage:{getItem:k=>off&&/r3954/.test(k)?'off':null},NodeFilter:{SHOW_TEXT:4},console};X.window=X;X.document={getElementById:()=>null};X.MutationObserver=class{constructor(f){this.f=f;obs.push(this);}observe(t,o){this.t=t;this.o=o;}disconnect(){}};vm.createContext(X);if(src)vm.runInContext(src,X);X.obs=obs;return X;};
const W=world(),A=W.__STORYWORLD_PANEL_WORDS_R3954__||{},say=A.say||(t=>t),P=JSON.parse(rd(path.join(__dirname,'panels.json'))),all=[...new Set(Object.values(P).flat())];
// ── 1. 실제 창의 글 전부 ──
const BAN=/(^|[^A-Za-z])R\d{2,4}(?![A-Za-z])|자산|DREAM|STORY|Drive|HUD|UI|원문|원본|저장 슬롯과|슬롯 밖|판정|충돌|samong|피드백|manifest|다운로드|커밋|HTML|Dots|모티프|미완료|개방된|개방$|누적 시|시험 듣기|교전|중앙값|구조가 아닙니다/;
ok(all.length>500,'창의 글을 충분히 모았다',all.length);{const b=all.filter(t=>BAN.test(say(t)));ok(!b.length,'작업 번호·개발 메모가 남지 않는다 '+b.length,b.slice(0,12));}
ok(all.every(t=>say(say(t))===say(t)),'두 번 거쳐도 같다',all.filter(t=>say(say(t))!==say(t)));
{const nums=t=>(t.replace(/〔R\d+[^〕]*〕/g,'').replace(/(^|[^A-Za-z])R\d{2,4}(?:~R\d{2,4})?/g,'$1').match(/\d+(?:\.\d+)?/g)||[]).sort().join(),lost=all.filter(t=>{const s=say(t);return s!==''&&s!==t&&nums(s)!==nums(t);});ok(!lost.length,'숫자(수치·비용·레벨)는 하나도 바뀌지 않는다',lost.map(t=>[t,say(t)]));}
{const gone=all.filter(t=>say(t)==='');ok(gone.length>0&&gone.every(t=>/저장|그대로|samong|원본의 코어/.test(t)),'지우는 글은 뜻 없는 변명과 개발 메모뿐',gone);ok(all.some(t=>/난이도와 저장에는 영향/.test(say(t))),'꾸밈 설정이 안전하다는 말은 한 번 남긴다');}
{const ch=all.filter(t=>say(t)!==t).map(say).filter(Boolean),b=ch.filter(t=>/[가-힣]{2,}(해요|돼요|어요|예요)[.]?$/.test(t)||/ — /.test(t));ok(!b.length,'고친 글은 합니다체, 줄표로 잇지 않는다',b);ok(ch.every(t=>!/이\(가\)|을\(를\)|  /.test(t)&&t===t.trim()),'빈칸·조사 자리 정리',ch.filter(t=>/  /.test(t)||t!==t.trim()));}
// ── 2. 저장소의 모든 창 제목: 앞으로 더할 설정도 번호를 달고 나오지 않는다 ──
{const S=[html,...fs.readdirSync(path.join(R,'client-source')).filter(f=>f.endsWith('.js')).map(f=>rd(path.join(R,'client-source',f)))].join('\n'),H=[...new Set([...S.matchAll(/<(h[2-5]|summary|b|label)[^<>]*>([^<>'"`$]*R\d{2,4}[^<>'"`$]*)</g)].map(m=>m[2].trim()).filter(t=>/[가-힣]/.test(t)&&!/[\n;{}=]/.test(t)))];/* '<b' 로 시작하는 부등호 코드는 제목이 아니다 */ok(H.length>=15,'번호가 붙은 제목을 찾았다',H.length);const b=H.filter(t=>/(^|[^A-Za-z])R\d{2,4}(?![A-Za-z])/.test(say(t))||!say(t));ok(!b.length,'어느 제목에도 번호가 남지 않는다',b);}
// ── 3. 정본과 이야기는 건드리지 않는다 ──
for(const f of['hapil-canon-r106-improved.txt','hapil-canon-r122-final.txt']){const L=rd(path.join(ROOT,'story-source',f)).split('\n').filter(l=>l.trim()),b=L.filter(l=>say(l)!==l);ok(L.length>100&&!b.length,'정본 문장 그대로 '+f,b.slice(0,3));}
for(const t of['R','R 기술 0 / 7','R · EGO 환수검','EGO COLLAPSE · REBIRTH','레벨 77 해금','R키','',' '])ok(say(t)===t,'그대로: "'+t+'"',say(t));ok(say(null)===null&&say(undefined)===undefined,'글이 아니면 그대로 돌려준다');
ok(/^ {2}\S.*\S $/.test(say('  레트로 화면 (R89) ')),'앞뒤 빈칸은 지킨다(옆 단추와 붙지 않게)');
// ── 4. 창에 붙는 길(가짜 화면) ──
const T=(v,p)=>({nodeType:3,nodeValue:v,parentElement:p}),E=(tag,cls='',up=null)=>({nodeType:1,tagName:tag,className:cls,hidden:false,style:{},parentElement:up,kids:[],get textContent(){return this.kids.map(k=>k.nodeType===3?k.nodeValue:k.textContent).join('');},matches(s){return s.split(',').some(q=>q.trim()[0]==='.'?this.className.split(' ').includes(q.trim().slice(1)):q.trim().toUpperCase()===this.tagName);},closest(s){let e=this;while(e){if(e.matches(s))return e;e=e.parentElement;}return null;},querySelector(s){return this.kids.find(k=>k.nodeType===1&&k.matches(s))||null;}});
const put=(e,...k)=>{for(const c of k){c.parentElement=e;e.kids.push(c);}return e;};if(A.sweep){const root=E('DIV');const h=put(E('H3'),T('신규 자산 (R91)')),p=put(E('P','small'),T('표현 설정은 저장 슬롯과 별도로 보관됩니다.')),box=E('INPUT'),l=put(E('LABEL'),box,T(' R111 samongPrewarm')),keep=put(E('LABEL'),E('INPUT'),T(' 벽 장식')),st=put(E('DIV','storyText'),T('화면 표현만 바꿉니다. 충돌·피해·저장은 그대로입니다.')),mix=put(E('P','small'),T('표현 설정은 저장 슬롯과 별도로 보관됩니다.'),put(E('B'),T('지금 단계')));put(root,h,p,l,keep,st,mix);
 const nodes=[];(function w(e){for(const k of e.kids)k.nodeType===3?nodes.push(k):w(k);})(root);A.sweep(nodes);
 ok(!/R91|자산/.test(h.textContent)&&h.textContent.length>1,'제목이 바뀐다',h.textContent);ok(p.hidden===true,'빈 설명 줄은 자리도 차지하지 않는다');ok(l.hidden===true&&!h.hidden,'개발용 단추는 줄째 숨긴다');ok(keep.textContent===' 벽 장식'&&!keep.hidden,'다른 단추는 그대로');ok(/충돌/.test(st.textContent),'이야기 글 칸은 건드리지 않는다');ok(!mix.hidden,'다른 글이 함께 있으면 숨기지 않는다');}else ok(false,'sweep 이 있다');
{const X=world(true);ok((X.__STORYWORLD_PANEL_WORDS_R3954__?.say?.('신규 자산 (R91)')??'')==='신규 자산 (R91)','끄면 예전 글 그대로');}
ok(say('잠김 · 악마화 나무의 정원의 서사를 완료하면 열립니다.')==='잠김 · 악마화 나무의 정원의 이야기를 마치면 열립니다.','지역 이름이 붙은 잠김 글도 같은 말로');
ok(/\[id\^="retroSettings"\] label\{[^}]*inline-flex/.test(A.css||'')&&/max-width:\s*760px/.test(A.css||''),'스위치가 옆 이름에 붙지 않게 칸을 나누고, 좁은 화면은 한 줄에 하나');
ok(!!src&&!/setInterval|requestAnimationFrame|\bdraw=|\btick=/.test(src),'매 장면 도는 일이 없다');
console.log(bad?`FAIL ${bad}/${n}`:`PASS ${n}`);process.exit(bad?1:0);
