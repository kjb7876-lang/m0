// R1780 몹·보스 2D/3D 를 화면 버튼 한 번으로 오가기(사용자 2026-12-23 "일단 헷갈리니까 껐다 키는 거 원큐로 투디 쓰리디 넘나들게") CPU 검사.
//  실제 오버레이(R1326·R1385·R1389·R1396)를 vm 에서 돌리고, 버튼은 작은 가짜 DOM 에 붙여 실제로 누른다.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/';
let n=0,unrefs=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const eq=(a,b,m)=>{assert.strictEqual(a,b,m);n++;};
const KEY='storyworld.r1396.mob3d';

function dom({mobile=false}={}){
 const all=[];
 class El{constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.attrs={};this.style={};this.listeners={};this.id='';this.hidden=false;this.blurred=0;this._html='';this._cls=new Set();const c=this._cls;
   this.classList={add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x),toggle:(x,v)=>{const on=v===undefined?!c.has(x):!!v;on?c.add(x):c.delete(x);return on;}};all.push(this);}
  set innerHTML(v){this._html=String(v);}get innerHTML(){return this._html;}
  setAttribute(k,v){this.attrs[k]=String(v);}getAttribute(k){return k in this.attrs?this.attrs[k]:null;}
  appendChild(c){return this.insertBefore(c,null);}
  insertBefore(c,ref){if(c.parentNode)c.parentNode.children=c.parentNode.children.filter(x=>x!==c);const i=ref?this.children.indexOf(ref):-1;i<0?this.children.push(c):this.children.splice(i,0,c);c.parentNode=this;return c;}
  addEventListener(t,f){(this.listeners[t]||(this.listeners[t]=[])).push(f);}
  querySelector(){return null;}blur(){this.blurred++;}
  fire(t){const ev={type:t,stopped:false,preventDefault(){},stopPropagation(){this.stopped=true;}};for(const f of this.listeners[t]||[])f(ev);if(t==='click'&&this.onclick)this.onclick(ev);return ev;}}
 const mk=(tag,id)=>{const e=new El(tag);e.id=id||'';return e;};
 const body=mk('body'),head=mk('head'),nav=mk('nav'),menu=mk('button','menuBtn'),stage=mk('div','stage');nav.appendChild(menu);body.appendChild(nav);body.appendChild(stage);
 if(mobile)body.classList.add('mobile-live-r63');
 const attached=e=>{for(let p=e;p;p=p.parentNode)if(p===body||p===head)return true;return false;};
 return {body,head,documentElement:body,createElement:t=>mk(t),getElementById:id=>all.find(e=>e.id===id&&attached(e))||null,querySelector:s=>s==='nav.topnav'?nav:null,nav,menu,stage};}

function load({webdriver=false,search='',room={id:'ep1b03',layer:'STORY'},ls={},mobile=false,brokenStore=false,noDom=false}={}){
 const win={},store={...ls},timers=[],toasts=[];const doc=noDom?undefined:dom({mobile});
 const ctx={window:win,navigator:{webdriver},location:{search},room,started:true,console,document:doc,toast:t=>toasts.push(String(t)),setInterval:f=>{timers.push(f);return {unref(){unrefs++;}};},
  localStorage:{getItem:k=>{if(brokenStore)throw Error('no store');return k in store?store[k]:null;},setItem:(k,v)=>{if(brokenStore)throw Error('no store');store[k]=String(v);}}};
 for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js'])vm.runInNewContext(fs.readFileSync(CS+f,'utf8'),ctx);
 const tick=()=>timers.forEach(f=>f());tick();
 return {M:win.__STORYWORLD_MOB3D_MASTER_R1396__,D:win.__STORYWORLD_MOB_DIM_R1385__,store,room,doc,toasts,tick,btn:()=>doc.getElementById('mob3dSwitchR1780')};}
const shown=b=>b.getAttribute('aria-pressed')==='true'?'3D':'2D';

// 1) 버튼 한 번 = 바로 3D, 한 번 더 = 바로 2D (다시 읽기·재시작 없이)
{const {M,D,store,btn,toasts}=load();ok(btn(),'버튼 있음');eq(shown(btn()),'2D','처음 2D 표시');eq(D.use('r1316','trash',false),false,'처음 2D');
 btn().fire('click');eq(D.use('r1316','trash',false),true,'한 번 → 즉시 3D');eq(store[KEY],'on','저장 on');eq(shown(btn()),'3D','표시 3D');ok(/3D/.test(toasts.at(-1)),'안내 글 3D');
 btn().fire('click');eq(D.use('r1316','trash',true),false,'두 번 → 즉시 2D');eq(store[KEY],'off','저장 off');eq(shown(btn()),'2D','표시 2D');ok(/2D/.test(toasts.at(-1)),'안내 글 2D');
 for(let i=0;i<21;i++)btn().fire('click');eq(M.on(),true,'빠른 연타 21번 뒤 홀수 = 3D');eq(shown(btn()),'3D','연타 뒤에도 표시 일치');}
// 2) 다시 열어도 고른 쪽 그대로
eq(shown(load({ls:{[KEY]:'on'}}).btn()),'3D','저장 on → 3D');eq(shown(load({ls:{[KEY]:'off'}}).btn()),'2D','저장 off → 2D');
// 3) 저장소가 막힌 브라우저에서도 이번 판은 전환된다
{const {btn,D}=load({brokenStore:true});btn().fire('click');eq(D.use('r1316','trash',false),true,'저장 실패해도 전환');}
// 4) 기본 3D 보스(R1590 타락천사 기사): 정한 적 없으면 3D, 버튼은 그 방에서 실제 화면대로 3D 로 보이고 한 번에 2D
const knight={zone:'last301',name:'타락천사 기사',replaces:'r1410:fallenKnight'};
{const t=load({room:{id:'last301',layer:'STORY'}});eq(t.M.want3d(),true,'정한 적 없음 → 기본 3D 보스는 3D');eq(shown(t.btn()),'2D','등록 전');t.M.prefer3d(knight);t.tick();eq(shown(t.btn()),'3D','기본 3D 보스 방: 화면대로 3D');
 eq(t.D.use('r1316','trash',false),false,'정한 적 없으면 다른 몹은 그대로 2D');
 t.btn().fire('click');eq(t.M.want3d(),false,'한 번 → 그 보스도 2D');eq(t.store[KEY],'off','off 저장');eq(shown(t.btn()),'2D','표시 2D');
 t.btn().fire('click');eq(t.M.want3d(),true,'다시 → 3D');eq(t.D.use('r1410','fallenKnight',false),false,'옛 3D 모델과 겹치지 않음');
 t.room.id='ep1b03';eq(t.D.use('r1410','fallenKnight',false),true,'다른 지역은 옛 표 그대로');}
{const t=load({room:{id:'last300',layer:'STORY'}});t.M.prefer3d(knight);t.tick();eq(shown(t.btn()),'2D','기본 3D 보스가 없는 방은 2D');t.btn().fire('click');eq(t.M.on(),true,'한 번 → 3D');}
{const t=load({room:{id:'last301',layer:'DREAM'}});t.M.prefer3d(knight);t.tick();eq(shown(t.btn()),'2D','같은 id 라도 이야기 층이 아니면 등록 보스 없음');}
{const {M}=load();eq(M.prefer3d(null),false,'빈 등록 거절');eq(M.prefer3d({}),false,'지역 없는 등록 거절');}
// 5) 2D 로만 나오는 곳에서 3D 를 누르면 왜 안 바뀌는지 알려 준다
for(const room of [{id:'last302',layer:'STORY'},{id:'u204',layer:'STORY'},{id:'ep1b03',layer:'STORY',survivalR600:true}]){const t=load({room});t.btn().fire('click');ok(/2D로만/.test(t.toasts.at(-1)),'안내 '+room.id+(room.survivalR600?' 무한생존':''));eq(t.D.use('r1316','trash',true),false,'그래도 2D');eq(t.M.on(),true,'선택은 기억');}
{const t=load();t.btn().fire('click');ok(!/2D로만/.test(t.toasts.at(-1)),'보통 지역은 2D 전용 안내 없음');}
// 6) 자리: PC 는 위쪽 메뉴 왼쪽, 휴대폰은 전투 화면 위. 자리가 바뀌어도 버튼은 하나
{const t=load();eq(t.btn().parentNode,t.doc.nav,'PC 자리');ok(t.doc.nav.children.indexOf(t.btn())<t.doc.nav.children.indexOf(t.doc.menu),'메뉴 왼쪽');
 t.doc.body.classList.add('mobile-live-r63');t.tick();eq(t.btn().parentNode,t.doc.stage,'휴대폰 자리');eq(t.doc.nav.children.length,1,'하나만');t.doc.body.classList.remove('mobile-live-r63');t.tick();eq(t.btn().parentNode,t.doc.nav,'되돌아옴');}
// 7) 누름이 전투 화면(이동·공격)으로 새지 않고, 누른 뒤 스페이스가 다시 누르지 않는다
{const {btn}=load({mobile:true});eq(btn().fire('pointerdown').stopped,true,'pointerdown 막음');eq(btn().fire('click').stopped,true,'click 막음');ok(btn().blurred>0,'초점 뗌');}
// 8) 탑 3D 보스방은 늘 3D 라 버튼을 감춘다, 시작 전에도 감춘다
{const t=load({room:{id:'dist06',layer:'STORY',towerR1431:true}});eq(t.btn().hidden,true,'탑 감춤');t.room.towerR1431=false;t.tick();eq(t.btn().hidden,false,'탑 밖 보임');}
{const t=load({room:null});eq(t.btn().hidden,true,'방 없음 감춤');}
// 9) 회귀: 자동 검사(webdriver)는 정하지 않으면 예전 화면 그대로(버튼 없음·기본 3D 보스도 끔), DOM 이 없어도 읽힘
{const t=load({webdriver:true});eq(t.btn(),null,'webdriver 버튼 없음');eq(t.M.want3d(),false,'webdriver 기본 3D 보스 끔');eq(t.M.mode(),'legacy','legacy');}
{const t=load({webdriver:true,search:'?mob3d96=0'});ok(t.btn(),'webdriver 라도 주소로 정하면 버튼');}
eq(load({noDom:true}).M.on(),false,'DOM 없이 읽기');
{const u=unrefs;load();ok(unrefs>u,'되풀이 확인이 node 검사를 붙잡지 않음(unref)');}
// 10) 설정 칸도 같은 값
{const {M}=load();eq(M.toggle(),true,'toggle() 3D');eq(M.toggle(),false,'toggle() 2D');}
ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r1780/r1780-cpu-check.cjs'),'CI 검사 줄');
eq(fs.readFileSync(ROOT+'/r96/runtime-text/mob3d-master-r1396.js','utf8'),fs.readFileSync(CS+'mob3d-master-r1396.js','utf8'),'runtime-text 사본 같음');
console.log('R1780 CPU check OK',n,'assertions');
