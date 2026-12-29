'use strict';
// R2530 자아 회복도 전용 성장 화면 — CPU 검사(브라우저 없이 몇 초).
//  사용자 2026-12-25 15:58Z "자아정화도? 그시스템은 ui를 아예따로만들어서 성장하는 느낌이 나게하고".
//  ① 빌드 연결 ② 초상 조각 100개(1% = 한 조각)의 규칙 ③ 여섯 단계와 정본 문장 ④ 회복도 수치·드랍·피해 계산이 그대로인지 ⑤ 조각을 얻은 알림이 새 화면으로 전해지는지.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),FILE='self-growth-r2530.js',rd=p=>{try{return fs.readFileSync(p,'utf8');}catch(_){return '';}};
let pass=0,fail=0;const ok=(n,c,d)=>{if(c)pass++;else{fail++;console.log('FAIL '+n+(d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));}};
const src=rd(path.join(R,'client-source',FILE)),html=rd(path.join(R,'runtime-text','index.html')),base=rd(path.join(R,'client-source','self-recovery-r2100.js')),craft=rd(path.join(R,'client-source','ui-craft-r2293.js'));
// ── ① 연결 ──
ok('원본 있음',src.length>3000);ok('실행본이 원본과 같음',!!src&&rd(path.join(R,'runtime-text',FILE))===src);
ok('index.html 이 한 번, 자아 회복도·창 꾸밈 뒤에서 읽음',html.split(`<script src="./${FILE}"></script>`).length===2&&['self-recovery-r2100.js','ui-craft-r2293.js','hero-gate-r1770.js'].every(f=>html.indexOf(`src="./${f}"`)>0&&html.indexOf(`src="./${f}"`)<html.indexOf(`src="./${FILE}"`)));
ok('공개 확인 목록',rd(path.join(ROOT,'scripts','verify-r96-public.py')).includes(FILE)&&rd(path.join(ROOT,'scripts','verify-r96-public.py')).includes('assets/r2530/'));
ok('CI 가 이 검사를 돌림',rd(path.join(ROOT,'.github','workflows','pages.yml')).includes('node r96/qa/r2530/r2530-cpu-check.cjs'));
{const m=rd(path.join(R,'runtime-manifest.json')),used=[...new Set(src.match(/assets\/r2530\/[\w.-]+\.\w+/g)||[])];ok('실행 목록에 js',m.includes('"'+FILE+'"'));for(const f of used){ok('쓰는 그림이 있고 실행 목록에 있음 '+f,fs.existsSync(path.join(R,'runtime-text',f))&&m.includes('"'+f+'"'));}
 const A=path.join(R,'runtime-text','assets','r2530');let idx={files:[]};try{idx=JSON.parse(rd(path.join(A,'index.json')));}catch(_){}
 ok('그림 목록의 해시가 실제와 같음',idx.files.length>0&&idx.files.every(f=>{try{return crypto.createHash('sha256').update(fs.readFileSync(path.join(A,f.file))).digest('hex')===f.sha256;}catch(_){return false;}}));}
ok('창 꾸밈(R2293)이 이 화면을 비켜 감',/const SKIP=\[[^\]]*'r2530'/.test(craft));
ok('새 단축키 없음',!!src&&!/key(down|up|press)/.test(src));
ok('배경 흐림(backdrop blur) 없음',!!src&&!/backdrop-filter:\s*blur/.test(src));
ok('다른 모드를 권하는 글이 없음',!!src&&!/(무한 ?생존|이야기|스토리|탑)[^'`\n]{0,12}(하면|에서 더|으로 가|해 ?보|빨리|빠르)/.test(src.replace(/\/\/[^\n]*/g,'').replace(/\/\*[\s\S]*?\*\//g,'')));

// ── 작은 가짜 게임에 올린다 ──
function env(o={}){const store={...(o.store||{})},L={},el=()=>({style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains:()=>false},setAttribute(){},addEventListener(){},appendChild(){},append(){},prepend(){},remove(){},insertAdjacentHTML(){},querySelector:()=>null,querySelectorAll:()=>[],getContext:()=>null});
 const sb={console,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,requestAnimationFrame:()=>0,cancelAnimationFrame(){},performance:{now:()=>0},matchMedia:()=>({matches:false}),
  document:{getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],createElement:el,body:el(),head:el(),addEventListener(){}},CustomEvent:class{constructor(t,i){this.type=t;this.detail=i?.detail;}},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},addEventListener:(t,f)=>{(L[t]=L[t]||[]).push(f);},dispatchEvent:e=>{(L[e.type]||[]).forEach(f=>f(e));return true;}};
 sb.window=sb;vm.createContext(sb);
 vm.runInContext(`var started=true,loading=false,modal=false,time=10,layer='STORY',player={x:0,y:0,hp:100,hero:'hwando'},progress={STORY:{},DREAM:{}},regions=[{id:'hub'},{id:'dist00',title:'악마화 나무의 정원',bosses:[{}]}],regionById={dist00:regions[1]},effects=[],toasts=[];
  var room={id:'dist00',difficultyR63:'normal',enemies:[]};function toast(t){toasts.push(t);}function openPanel(){}function closePanel(){}function showMenu(){}function tick(){}function drawEffect(){}function addImage(){}function readyImage(){return true;}
  function hitEnemy(e,v){e.hp-=v;if(e.hp<=0)killEnemy(e);return true;}function killEnemy(e){if(e.deadRecorded)return;e.hp=0;e.deadRecorded=true;}`,sb);
 const got=[];sb.addEventListener('r2100:self',e=>got.push(e.detail));let err=null;for(const s of [base,src])try{vm.runInContext(s,sb);}catch(e){err=String(e);}
 return {sb,store,got,err,run:c=>vm.runInContext(c,sb),A:sb.__STORYWORLD_SELF_GROWTH_R2530__,B:sb.__STORYWORLD_SELF_RECOVERY_R2100__};}
const E=env();ok('오류 없이 올라감',!E.err&&!!E.A,E.err);const P=E.A?.pure||{};
const T=(n,f)=>{try{const r=f();ok(n,Array.isArray(r)?r[0]:r,Array.isArray(r)?r[1]:undefined);}catch(e){ok(n,false,String(e).slice(0,160));}};

// ── ② 조각 100개 ──
const HERO=[['hwando',.47,.267],['slayer',.6,.187],['ego',.5,.36]]/* 얼굴 자리: 초상 가로를 1 로 잰 값(R1770 표의 세로 비율 × 4/3) */;
for(const [id,fx,fy] of HERO){
 T(id+' 조각이 꼭 100개, 순서가 0~99 한 번씩',()=>{const s=P.shards(fx,fy);return [s.length===100&&new Set(s.map(x=>x.rank)).size===100&&s.every(x=>x.rank>=0&&x.rank<100&&x.poly.length>=3),s.length];});
 T(id+' 볼 때마다 같은 조각(저장 없이 다시 만들어도 같음)',()=>JSON.stringify(P.shards(fx,fy))===JSON.stringify(P.shards(fx,fy)));
 T(id+' 조각들이 빈틈·겹침 없이 초상을 덮음',()=>{const s=P.shards(fx,fy),area=p=>Math.abs(p.reduce((t,[x,y],i)=>{const [a,b]=p[(i+1)%p.length];return t+x*b-a*y;},0))/2,sum=s.reduce((t,x)=>t+area(x.poly),0),want=P.BOX.w*P.BOX.h;return [Math.abs(sum/want-1)<.01,[sum,want]];});
 T(id+' 너무 작거나 지나치게 큰 조각 없음(평균의 1/6~4배)',()=>{const s=P.shards(fx,fy),area=p=>Math.abs(p.reduce((t,[x,y],i)=>{const [a,b]=p[(i+1)%p.length];return t+x*b-a*y;},0))/2,a=s.map(x=>area(x.poly)),m=a.reduce((x,y)=>x+y)/100;return [Math.min(...a)>m/6&&Math.max(...a)<m*4,[Math.min(...a)/m,Math.max(...a)/m]];});
 T(id+' 눈은 82~90% 사이에 돌아오고 심장이 마지막 열 조각',()=>{const s=P.shards(fx,fy),inside=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c;}return c;},eye=s.find(x=>inside(x.poly,fx,fy)),heart=s.find(x=>inside(x.poly,P.heart(fx,fy)[0],P.heart(fx,fy)[1]));return [eye.rank>=82&&eye.rank<90&&heart.rank>=90,[eye.rank,heart.rank]];});
}
// 몇 조각이 돌아왔나: 경계값
T('0% = 0조각, 0.5% = 반 조각, 16.5% = 16조각 반, 100% = 100조각',()=>{const f=p=>{const r=P.filled(p);return [r.full,Math.round(r.part*100)/100];};const r=[0,.5,16.5,99.9,100].map(f);return [JSON.stringify(r)===JSON.stringify([[0,0],[0,.5],[16,.5],[99,.9],[100,0]]),r];});
T('이상한 값(NaN·음수·100 넘음)에도 0~100 조각',()=>[NaN,-5,undefined,1e9,Infinity].every(v=>{const r=P.filled(v);return r.full>=0&&r.full<=100&&r.part>=0&&r.part<1;}));

// ── ③ 여섯 단계 ──
const canon=rd(path.join(R,'runtime-text','story-canon-r106-data.js'));
T('단계 여섯: 0·10·40·70·90·100',()=>JSON.stringify(P.STAGES.map(s=>s.at))==='[0,10,40,70,90,100]');
T('단계 경계: 9.9→0, 10→1, 39.9→1, 40→2, 70→3, 90→4, 99.9→4, 100→5',()=>{const r=[0,9.9,10,39.9,40,69.9,70,89.9,90,99.9,100].map(P.stageOf);return [JSON.stringify(r)==='[0,0,1,1,2,2,3,3,4,4,5]',r];});
T('단계마다 이름이 다르고, 붙은 문장은 정본에 그대로 있는 문장',()=>[new Set(P.STAGES.map(s=>s.name)).size===6&&P.STAGES.every(s=>s.line.length>8&&canon.includes(s.line)),P.STAGES.filter(s=>!canon.includes(s.line)).map(s=>s.line)]);
T('이름·숫자에 쓰는 글자가 붓글씨 글꼴에 있음',()=>{const g=new Set(JSON.parse(rd(path.join(R,'runtime-text/assets/r2293/index.json'))).glyphs),need=[...new Set((P.STAGES.map(s=>s.name).join('')+'자아회복도').replace(/\s/g,''))];return [need.every(c=>g.has(c)),need.filter(c=>!g.has(c))];});

// ── ④ 규칙은 그대로 ──
T('회복도 규칙이 한 글자도 바뀌지 않음(확률·양·권장치·단단함·피해)',()=>{const rows=[/^const MAX=.*$/m,/^const GAIN=.*?\}\)\}\);/m,/^const REC=.*$/m,/^const EXTRA=.*$/m,/^const mult=.*$/m,/^function gain.*$/m,/^function roll.*$/m,/^function rec\([\s\S]*?(?=\nfunction resist)/m,/^function resist[\s\S]*?(?=\nconst blank)/m,/^function scale[\s\S]*?(?=\nif\(typeof hitEnemy)/m].map(r=>(base.match(r)||['?'])[0].replace(',hell:90/* R3400 이야기 헬 */','').replace(',hell:fz({mob:1,boss:1.5,special:.96,stuck:.83})',''));/* R3400: 이야기 헬 줄 둘만 더했다. 그 둘을 걷어 내면 예전 규칙과 한 글자도 다르지 않아야 한다 */const h=crypto.createHash('sha256').update(rows.join('\n')).digest('hex').slice(0,16);return [h==='ceb9caeedfa0410f'&&!rows.includes('?'),h];});
T('화면이 보여 주는 배율이 실제 피해 배율과 같음',()=>[0,.5,16.5,50,100].every(p=>P.mult(p)===E.B.pure.mult(p)));

// ── ⑤ 조각을 얻은 알림 ──
const kill=(x,b='boss')=>x.run(`(()=>{const e={id:'b'+Math.random(),name:'뿌리의 문지기',x:1,y:1,hp:5,${b}:true};room={id:'dist00',difficultyR63:'normal',enemies:[e]};time++;hitEnemy(e,1e6);})()`);
T('첫 보스를 이기면 알림 하나: 0 → 1, 보스·지역 이름',()=>{const x=env();kill(x);const g=x.got;return [g.length===1&&g[0].from===0&&g[0].to===1&&g[0].name==='뿌리의 문지기'&&g[0].where==='악마화 나무의 정원'&&g[0].mode==='story',g];});
T('알림이 있어도 원래 글 알림은 그대로 나옴',()=>{const x=env();kill(x);return [x.run('toasts.length')===1&&/자아의 조각 · 자아 회복도 0% → 1%/.test(x.run('toasts[0]')),x.run('toasts')];});
T('얻은 기록이 남고 다시 켜도 남음(최근 것이 앞, 30개까지)',()=>{const x=env();kill(x);const l=x.A.log();return [l.length===1&&l[0].name==='뿌리의 문지기'&&l[0].gain===1&&env({store:x.store}).A.log().length===1,l];});
T('깨진 저장 값에도 멀쩡',()=>['{','null','[]','{"seen":"x","log":5}','{"seen":-3,"log":[null,1,{"name":5}]}'].every(v=>{const x=env({store:{'storyworld.r2530.growth':v}});return !x.err&&Array.isArray(x.A.log())&&x.A.seen()>=0;}));
T('조각이 안 나오면(꽝) 알림 없음',()=>{const x=env({store:{'storyworld.r2100.self':JSON.stringify({v:1,story:5,survival:0,claims:{'STORY:dist00:B':1},miss:{}})}});x.run('Math.random=()=>.99');kill(x);return [x.got.length===0,x.got];});
T('100% 를 넘지 않음',()=>{const x=env({store:{'storyworld.r2100.self':JSON.stringify({v:1,story:60,survival:39.7,claims:{},miss:{}})}});kill(x);return [x.B.value()===100&&x.got[0]?.to===100,x.got];});
console.log(JSON.stringify({pass,fail}));process.exitCode=fail?1:0;
