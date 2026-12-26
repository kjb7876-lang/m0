// R1780 몹·보스 2D/3D 를 화면 버튼 한 번으로 오가기(사용자 2026-12-23 "일단 헷갈리니까 껐다 키는 거 원큐로 투디 쓰리디 넘나들게") CPU 검사.
//  실제 오버레이(R1326·R1385·R1389·R1396)를 vm 에서 돌리고, 버튼은 작은 가짜 DOM 에 붙여 실제로 누른다.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/';
let n=0,unrefs=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const eq=(a,b,m)=>{assert.strictEqual(a,b,m);n++;};
const KEY='storyworld.r1396.mob3d',TWO={[KEY]:'off'};// R2920: 고른 적 없으면 3D 로 시작한다. 아래 검사는 따로 적지 않으면 '2D 를 고른 사람'에서 시작한다. 고른 적 없는 사람은 ls:{} 로 적는다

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

function load({webdriver=false,search='',room={id:'ep1b03',layer:'STORY'},ls=TWO,modal=false,mobile=false,brokenStore=false,noDom=false}={}){
 const win={},store={...ls},timers=[],mods={},clock={t:1000};const doc=noDom?undefined:dom({mobile});
 const ctx={window:win,navigator:{webdriver},location:{search},room,modal,storyScene:null,started:true,console,document:doc,performance:{now:()=>clock.t},setInterval:f=>{timers.push(f);return {unref(){unrefs++;}};},
  localStorage:{getItem:k=>{if(brokenStore)throw Error('no store');return k in store?store[k]:null;},setItem:(k,v)=>{if(brokenStore)throw Error('no store');store[k]=String(v);}}};
 for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js'])vm.runInNewContext(fs.readFileSync(CS+f,'utf8'),ctx);
 const tick=(ms=0)=>{clock.t+=ms;timers.forEach(f=>f());};tick();
 // 3D 몹 오버레이 흉내: loads=받기 시작한 수, loaded/failed=끝난 종류, shown=화면에 보이는 수
 const mob=v=>{win.__STORYWORLD_MOB3D_R1316__={inspect:()=>({loaded:[],failed:[],shown:0,...v,stats:{loads:v.loads||0}})};};
 return {ctx,M:win.__STORYWORLD_MOB3D_MASTER_R1396__,D:win.__STORYWORLD_MOB_DIM_R1385__,store,room,doc,tick,mob,tip:()=>{const e=doc.getElementById('mob3dTipR1780');return e&&!e.hidden?e.textContent:'';},btn:()=>doc.getElementById('mob3dSwitchR1780')};}
const shown=b=>b.getAttribute('aria-pressed')==='true'?'3D':'2D';

// 1) 버튼 한 번 = 바로 3D, 한 번 더 = 바로 2D (다시 읽기·재시작 없이)
{const {M,D,store,btn,tip}=load();ok(btn(),'버튼 있음');eq(shown(btn()),'2D','처음 2D 표시');eq(D.use('r1316','trash',false),false,'처음 2D');
 btn().fire('click');eq(D.use('r1316','trash',false),true,'한 번 → 즉시 3D');eq(store[KEY],'on','저장 on');eq(shown(btn()),'3D','표시 3D');ok(/3D/.test(tip()),'안내 글 3D');
 btn().fire('click');eq(D.use('r1316','trash',true),false,'두 번 → 즉시 2D');eq(store[KEY],'off','저장 off');eq(shown(btn()),'2D','표시 2D');ok(/2D/.test(tip()),'안내 글 2D');
 for(let i=0;i<21;i++)btn().fire('click');eq(M.on(),true,'빠른 연타 21번 뒤 홀수 = 3D');eq(shown(btn()),'3D','연타 뒤에도 표시 일치');}
{const {btn,D,M}=load({ls:{}});eq(shown(btn()),'3D','고른 적 없음 → 처음부터 3D(R2920)');eq(D.use('r1316','trash',false),true,'처음부터 3D');btn().fire('click');eq(shown(btn()),'2D','한 번 → 2D');eq(M.explicit(),true,'이제 고른 것');}
// 2) 다시 열어도 고른 쪽 그대로
eq(shown(load({ls:{[KEY]:'on'}}).btn()),'3D','저장 on → 3D');eq(shown(load({ls:{[KEY]:'off'}}).btn()),'2D','저장 off → 2D');
// 3) 저장소가 막힌 브라우저에서도 이번 판은 전환된다
{const {btn,D}=load({brokenStore:true});btn().fire('click');eq(D.use('r1316','trash',false),false,'저장 실패해도 2D 로 전환');btn().fire('click');eq(D.use('r1316','trash',false),true,'저장 실패해도 3D 로 전환');}
// 4) 기본 3D 보스(R1590 타락천사 기사): 정한 적 없으면 3D, 버튼은 그 방에서 실제 화면대로 3D 로 보이고 한 번에 2D
const knight={zone:'last301',name:'타락천사 기사',replaces:'r1410:fallenKnight'};
{const t=load({ls:{},room:{id:'last301',layer:'STORY'}});eq(t.M.want3d(),true,'정한 적 없음 → 기본 3D 보스는 3D');eq(shown(t.btn()),'3D','등록 전에도 3D(R2920)');t.M.prefer3d(knight);t.tick();eq(shown(t.btn()),'3D','기본 3D 보스 방: 화면대로 3D');
 eq(t.D.use('r1316','trash',false),true,'정한 적 없으면 다른 몹도 3D(R2920)');eq(t.D.use('r1410','fallenKnight',false),false,'정한 적 없을 때도 옛 3D 모델과 겹치지 않음');
 t.btn().fire('click');eq(t.M.want3d(),false,'한 번 → 그 보스도 2D');eq(t.store[KEY],'off','off 저장');eq(shown(t.btn()),'2D','표시 2D');
 t.btn().fire('click');eq(t.M.want3d(),true,'다시 → 3D');eq(t.D.use('r1410','fallenKnight',false),false,'옛 3D 모델과 겹치지 않음');
 t.room.id='ep1b03';eq(t.D.use('r1410','fallenKnight',false),true,'다른 지역은 옛 표 그대로');}
{const t=load({room:{id:'last300',layer:'STORY'}});t.M.prefer3d(knight);t.tick();eq(shown(t.btn()),'2D','기본 3D 보스가 없는 방은 2D');t.btn().fire('click');eq(t.M.on(),true,'한 번 → 3D');}
{const t=load({room:{id:'last301',layer:'DREAM'}});t.M.prefer3d(knight);t.tick();eq(shown(t.btn()),'2D','같은 id 라도 이야기 층이 아니면 등록 보스 없음');}
{const {M}=load();eq(M.prefer3d(null),false,'빈 등록 거절');eq(M.prefer3d({}),false,'지역 없는 등록 거절');}
// 5) 2D 로만 나오는 곳에서 3D 를 누르면 왜 안 바뀌는지 알려 준다
for(const room of [{id:'last302',layer:'STORY'},{id:'u204',layer:'STORY'}]){const t=load({room});t.btn().fire('click');ok(/2D로만/.test(t.tip()),'안내 '+room.id+(room.survivalR600?' 무한생존':''));eq(t.D.use('r1316','trash',true),false,'그래도 2D');eq(t.M.on(),true,'선택은 기억');}
{const t=load();t.btn().fire('click');ok(!/2D로만/.test(t.tip()),'보통 지역은 2D 전용 안내 없음');}
// 6) 자리: PC 는 위쪽 메뉴 왼쪽, 휴대폰은 전투 화면 위. 자리가 바뀌어도 버튼은 하나
{const t=load();eq(t.btn().parentNode,t.doc.nav,'PC 자리');ok(t.doc.nav.children.indexOf(t.btn())<t.doc.nav.children.indexOf(t.doc.menu),'메뉴 왼쪽');
 t.doc.body.classList.add('mobile-live-r63');t.tick();eq(t.btn().parentNode,t.doc.stage,'휴대폰 자리');eq(t.doc.nav.children.length,1,'하나만');t.doc.body.classList.remove('mobile-live-r63');t.tick();eq(t.btn().parentNode,t.doc.nav,'되돌아옴');}
// 7) 누름이 전투 화면(이동·공격)으로 새지 않고, 누른 뒤 스페이스가 다시 누르지 않는다
{const {btn}=load({mobile:true});eq(btn().fire('pointerdown').stopped,true,'pointerdown 막음');eq(btn().fire('click').stopped,true,'click 막음');ok(btn().blurred>0,'초점 뗌');}
// 8) 탑 3D 보스방은 늘 3D 라 버튼을 감춘다, 시작 전에도 감춘다
{const t=load({room:{id:'dist06',layer:'STORY',towerR1431:true}});eq(t.btn().hidden,true,'탑 감춤');t.room.towerR1431=false;t.tick();eq(t.btn().hidden,false,'탑 밖 보임');}
{const t=load({room:null});eq(t.btn().hidden,true,'방 없음 감춤');}
// 9) 회귀: 자동 검사(webdriver)는 정하지 않으면 예전 화면 그대로(버튼 없음·기본 3D 보스도 끔), DOM 이 없어도 읽힘
{const t=load({webdriver:true,ls:{}});eq(t.btn(),null,'webdriver 버튼 없음');eq(t.M.want3d(),false,'webdriver 기본 3D 보스 끔');eq(t.M.mode(),'legacy','legacy');}
{const t=load({webdriver:true,ls:{},search:'?mob3d96=0'});ok(t.btn(),'webdriver 라도 주소로 정하면 버튼');}
eq(load({noDom:true}).M.on(),false,'DOM 없이 읽기');eq(load({noDom:true,ls:{}}).M.on(),true,'DOM 없이도 기본 3D');
{const u=unrefs;load();ok(unrefs>u,'되풀이 확인이 node 검사를 붙잡지 않음(unref)');}
// 10) 설정 칸도 같은 값
{const {M}=load();eq(M.toggle(),true,'toggle() 3D');eq(M.toggle(),false,'toggle() 2D');}
// 11) 심사 반영: 모델을 받는 동안은 '바꿨어요'라고 하지 않고 3D 칸이 깜빡이다가, 다 뜨면 멈춘다
{const t=load();const busy=()=>t.btn().getAttribute('aria-busy')==='true';t.mob({loads:0});t.btn().fire('click');eq(busy(),true,'누르면 불러오는 중');ok(/불러오는 중/.test(t.tip())&&!/바꿨/.test(t.tip()),'아직 바꿨다고 하지 않음');
 t.mob({loads:3,loaded:['a']});t.tick(9000);eq(busy(),true,'9초 걸려도 계속 불러오는 중');ok(/불러오는 중/.test(t.tip()),'안내도 남아 있음');
 t.mob({loads:3,loaded:['a','b'],shown:1});t.tick(300);eq(busy(),true,'일부만 뜨면 아직');
 t.mob({loads:3,loaded:['a','b','c'],shown:3});t.tick(300);eq(busy(),false,'다 뜨면 멈춤');ok(/3D로 바꿨/.test(t.tip()),'이제 바꿨다고 함');t.tick(6000);eq(t.tip(),'','안내는 스스로 사라짐');}
{const t=load();t.mob({loads:0});t.btn().fire('click');t.tick(1000);ok(/불러오는 중/.test(t.tip()),'1초는 기다림');t.tick(2500);ok(/모델이 없어/.test(t.tip()),'근처에 3D 모델이 없으면 그렇게 알림');eq(t.btn().getAttribute('aria-busy'),'false','깜빡임 멈춤');}
{const t=load();t.mob({loads:2});t.btn().fire('click');t.tick(300);t.mob({loads:2,failed:['a','b']});t.tick(3000);ok(/받지 못/.test(t.tip()),'받기 실패를 알림');}
{const t=load();t.mob({loads:2});t.btn().fire('click');t.tick(300);t.btn().fire('click');eq(t.btn().getAttribute('aria-busy'),'false','받는 중에 다시 누르면 취소');ok(/2D로 바꿨/.test(t.tip()),'2D 안내');t.mob({loads:2,loaded:['a','b'],shown:2});t.tick(300);ok(!/3D로 바꿨/.test(t.tip()),'늦게 온 모델이 안내를 덮지 않음');}
{const t=load();t.mob({loads:2});t.btn().fire('click');t.tick(61000);eq(t.btn().getAttribute('aria-busy'),'false','60초 넘으면 깜빡임 멈춤(끝없이 돌지 않음)');}
{const t=load({room:{id:'last302',layer:'STORY'}});t.btn().fire('click');eq(t.btn().getAttribute('aria-busy'),'false','2D 전용 지역은 기다리지 않음');}
// 12) 처음 한 번만 무엇을 바꾸는 버튼인지 알려 준다
{const t=load();ok(/몹·보스/.test(t.tip()),'첫 안내');t.tick(7000);eq(t.tip(),'','첫 안내 사라짐');const u=load({ls:{...t.store}});eq(u.tip(),'','두 번째부터는 없음');}
{const t=load({modal:true});eq(t.tip(),'','서사·창이 덮은 동안은 첫 안내를 쓰지 않음');t.ctx.modal=false;t.tick();ok(/2D와 3D/.test(t.tip()),'창이 닫힌 뒤 첫 안내');}
eq(load({room:null}).tip(),'','버튼이 감춰진 동안은 첫 안내 없음');
ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r1780/r1780-cpu-check.cjs'),'CI 검사 줄');
eq(fs.readFileSync(ROOT+'/r96/runtime-text/mob3d-master-r1396.js','utf8'),fs.readFileSync(CS+'mob3d-master-r1396.js','utf8'),'runtime-text 사본 같음');
console.log('R1780 CPU check OK',n,'assertions');
