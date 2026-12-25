// R2065 화면 단추의 얼굴 — 휴대폰의 '영웅' 단추와 설정 맨 위 '지금 적용 중인 기술' 창이, EGO 에게는 환도, 페르소나에게는 라우렌의 얼굴·이름·패시브를 보여 줬다(12-24 휴대폰 화면 사진에서 찾음, 공개판에도 있음).
//  두 영웅은 환도·라우렌 틀(player.hero)을 쓰지만 다른 인물이다(사용자 결정) → 제 얼굴과 제 이름으로.
//  ① EGO·페르소나 ② 플레이 도중 모습이 바뀌면 단추도 바뀜 ③ 다른 영웅과, 표시만 남은 상태(틀이 다름)는 예전 그대로 ④ 그림 파일이 게임 목록에 있음 ⑤ 두 모듈이 없어도 안전
//  예전 코드로 재 보기: R2061_SRC=<예전 파일 폴더> node …
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),SRC=process.env.R2061_SRC||path.join(R,'client-source'),src=fs.readFileSync(path.join(SRC,'ui-combat-r1021.js'),'utf8');
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
// 아주 작은 가짜 화면: 이 모듈이 쓰는 것만
class El{constructor(t,d){this.tagName=t.toUpperCase();this.doc=d;this.children=[];this.parentNode=null;this.dataset={};this.style={};this.at={};this.tx='';const s=new Set();this.classList={add:(...c)=>c.forEach(x=>s.add(x)),remove:(...c)=>c.forEach(x=>s.delete(x)),contains:c=>s.has(c),toggle:(c,v)=>{const w=v===undefined?!s.has(c):!!v;w?s.add(c):s.delete(c);return w;}};}
 set className(v){String(v).split(/\s+/).filter(Boolean).forEach(c=>this.classList.add(c));}get id(){return this.at.id||'';}set id(v){this.at.id=v;}
 get textContent(){return this.tx+this.children.map(c=>c.textContent).join('');}set textContent(v){this.children=[];this.tx=String(v);}
 get firstChild(){return this.children[0]||null;}get lastElementChild(){return this.children[this.children.length-1]||null;}get firstElementChild(){return this.firstChild;}
 setAttribute(k,v){this.at[k]=String(v);}getAttribute(k){return this.at[k]??null;}off(){const p=this.parentNode;if(p)p.children=p.children.filter(c=>c!==this);this.parentNode=null;}
 appendChild(c){c.off();c.parentNode=this;this.children.push(c);return c;}removeChild(c){c.off();return c;}insertBefore(c,r){c.off();c.parentNode=this;const i=this.children.indexOf(r);this.children.splice(i<0?this.children.length:i,0,c);return c;}
 all(){return this.children.flatMap(c=>[c,...c.all()]);}querySelectorAll(q){const t=q.replace(/[#.].*$/,'').toUpperCase(),i=(/#([\w-]+)/.exec(q)||[])[1];return this.all().filter(e=>(!t||e.tagName===t)&&(!i||e.id===i));}querySelector(q){return this.querySelectorAll(q)[0]||null;}
 get isConnected(){for(let x=this;x;x=x.parentNode)if(x===this.doc.body||x===this.doc.head)return true;return false;}}
const EGO={title:'마지막 수호자 EGO',name:'EGO',passive:'관측 폐기 — 시험',special:'정화 연참(환도의 검) — 뒤이어 시험',portrait:'x'},PER={title:'페르소나 · 순수악의',name:'페르소나',passive:'거울 — 시험',special:'내면의 소용돌이'};
const make=(player,mods=true)=>{const d={createElement:t=>new El(t,d)};d.body=new El('body',d);d.head=new El('head',d);d.documentElement=d.body;d.getElementById=i=>[...d.head.all(),...d.body.all()].find(e=>e.id===i)||null;d.querySelector=q=>d.body.querySelector(q);
 const w={console,Math,JSON,Object,Array,Set,Map,String,Number,Boolean,Error,document:d,localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,setInterval:()=>0,urlFor:p=>'./'+p,toast(){},__STORYWORLD_MOBILE_R63__:{isMobile:()=>true},started:true,loading:false,modal:false,storyScene:null,UPGRADES:[],
  HEROES:{hwando:{name:'환도',range:3.15,resource:'검의 기세',passive:'환도 패시브',special:'정화 연참'},lauren:{name:'라우렌',range:8,resource:'별',passive:'라우렌 패시브',special:'성좌'},slayer:{name:'슬레이어',range:3,resource:'피',passive:'슬레이어 패시브',special:'혈풍'}},player:{hp:1,specialCD:0,egoCD:0,blinkCD:0,resonance:0,upgrades:{},...player},enemies:[],nearestEnemy:()=>null,special(){},ego(){},showSettings(){const p=d.getElementById('panel')||d.body.appendChild(Object.assign(new El('section',d),{id:'panel'}));p.children=[];}};
 w.window=w;if(mods){w.__STORYWORLD_EGO_SOVEREIGN_R1046__={data:{profile:EGO}};w.__STORYWORLD_PERSONA_HERO_R1113__={profile:PER};}
 const box=new El('div',d);box.id='touchActionsR100';d.body.appendChild(box);for(const l of ['회피','기술','EGO']){const b=new El('button',d);b.setAttribute('aria-label',l);box.appendChild(b);}
 vm.createContext(w);vm.runInContext(src,w);const A=w.__STORYWORLD_UI_COMBAT_R1021__;return{w,A,face(){A.apply();const b=d.getElementById('r1021Hero');return b?.querySelector('img').src||null;},sheet(){const s=A.skills();return s?s.textContent:'';}};};
const F={ego:'./assets/r1046/ego-portrait.webp',persona:'./assets/r1174/persona-bust.webp',old:h=>`./assets/r108/heroes/${h}.webp`};
ok(String(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'))).includes('qa/r2061/r2061-hud-face-cpu-check.cjs'),'배포 검사 목록에 있음');
{const g=make({hero:'hwando',egoSovereignR1046:true});ok(g.face()===F.ego,'EGO: 휴대폰 영웅 단추에 EGO 얼굴',g.face());const t=g.sheet();ok(t.includes('마지막 수호자 EGO')&&!t.includes('환도 '),'EGO: 기술 창의 이름',t.slice(0,40));ok(t.includes(EGO.passive)&&!t.includes('환도 패시브'),'EGO: 기술 창의 패시브');ok(/정화 연참 · /.test(t)&&!t.includes('뒤이어'),'EGO: Q 이름은 짧게',(/Q 기술(.{0,18})/.exec(t)||[])[1]);
 // 도중에 모습을 바꾸면 단추도 따라 바뀐다
 g.w.player.egoSovereignR1046=false;const a=g.face();g.w.player.egoSovereignR1046=true;const b=g.face();ok(a===F.old('hwando')&&b===F.ego,'플레이 도중 환도 ↔ EGO 로 바꿔도 단추가 따라감',[a,b]);}
{const g=make({hero:'lauren',personaHeroR1113:true});ok(g.face()===F.persona,'페르소나: 휴대폰 영웅 단추에 페르소나 얼굴',g.face());const t=g.sheet();ok(t.includes(PER.title)&&t.includes(PER.passive)&&t.includes('내면의 소용돌이')&&!t.includes('라우렌'),'페르소나: 기술 창의 이름·패시브·Q',t.slice(0,40));}
for(const h of ['hwando','lauren','slayer']){const g=make({hero:h}),t=(g.face(),g.sheet());ok(g.face()===F.old(h)&&t.includes(g.w.HEROES[h].name)&&t.includes(g.w.HEROES[h].passive)&&t.includes(g.w.HEROES[h].special),`${h}: 예전 그대로`,g.face());}
{const g=make({hero:'slayer',egoSovereignR1046:true,personaHeroR1113:true});ok(g.face()===F.old('slayer')&&g.sheet().includes('슬레이어 패시브'),'표시만 남은 채 다른 영웅으로 바꾸면 그 영웅의 얼굴',g.face());}
{const g=make({hero:'hwando',egoSovereignR1046:true},false);let e='';try{ok(g.face()===F.ego&&g.sheet().includes('정화 연참'),'EGO 모듈이 아직 없어도 얼굴은 EGO, 창은 비지 않음',g.face());}catch(x){e=String(x);}ok(!e&&(g.A.inspect?.().errors??g.A.stats?.errors??0)===0,'오류 없음',e||undefined);}
{const inp=fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8'),bad=[F.ego,F.persona].map(p=>p.slice(2)).filter(p=>!fs.existsSync(path.join(R,'runtime-text',p))||!inp.includes(p));ok(bad.length===0,'두 얼굴 그림이 게임 파일과 목록에 있음',bad);}
ok(process.env.R2061_SRC||fs.readFileSync(path.join(R,'runtime-text/ui-combat-r1021.js'),'utf8')===src,'게임에 들어가는 사본이 같음');
console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;
