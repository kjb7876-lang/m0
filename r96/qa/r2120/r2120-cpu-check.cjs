// R2120 CPU 검사 — 스토브 15세 겨냥: 피·상처가 가장 진한 그림만 낮춘 판으로 바꿔 끼운다(사용자 2026-12-24 13:19Z
//  "위험한 장면만 찾아 표현을 조금 누그러뜨리기 … 15세겨냥해서"). 이야기·판정·원본 그림은 그대로.
//  기대:
//  · age15-visual-r2120.js 의 표(MAP) 일곱 장: 원본 경로 → assets/r2120/ 의 같은 크기 판. 원본 파일은 바이트까지 그대로.
//  · urlFor 를 감싸 표에 있는 경로만 바꾼다. 앞에 './'·'/' 가 붙은 경로도 같다. 표 밖(슬레이어 검기·촉수·주사기 등)은 그대로.
//  · 나중 덧씌우기가 표의 경로로 돌려 보내도(더 바깥 감싸기) 결과는 낮춘 판. 이미 r2120 경로면 다시 바꾸지 않는다.
//  · 15세 정책(R1054)이 없거나 꺼져 있으면 아무것도 바꾸지 않는다. 설정값으로 끌 수 없다(정책이 하나로 정한다).
//  · R190 피 튐: 필터 없이 직접 부르는 피(R952 사냥꾼 분신)도 15세 정책의 색·옅기·작기를 따른다. 스스로 필터를 준 호출은 그대로.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),F='age15-visual-r2120.js';
let pass=0,fail=0;const ok=(n,c,x)=>{if(c){pass++;console.log('PASS',n);}else{fail++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,300));}};
const rd=p=>{try{return fs.readFileSync(path.join(R,p),'utf8');}catch(_){return '';}},ex=p=>fs.existsSync(path.join(R,p));
const sha=p=>{try{return crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'runtime-text',p))).digest('hex');}catch(_){return null;}};
const EXPECT=['assets/r299/blood-dragged.webp','assets/r299/blood-dried.webp','assets/r1642/blood-footprint.webp','assets/r1642/surgeon-scalpel.webp','assets/r1345/gut-fold12.webp','assets/r1345/gut-wall12.webp','assets/r411/fx/boss-corpse-explosion.webp'];
// 원본 그림의 지문(2026-12-24 main e8cc78ea). 원본을 고치면 여기서 걸린다.
const ORIG=JSON.parse(rd('qa/r2120/originals.json')||'{}');
const src=rd('client-source/'+F),html=rd('runtime-text/index.html');
ok('overlay exists',!!src);ok('runtime copy matches',!!src&&src===rd('runtime-text/'+F));
const tags=[...html.matchAll(/<script src="\.\/([^"]+)"><\/script>/g)].map(m=>m[1]);
ok('index.html loads it once',tags.filter(t=>t===F).length===1);
ok('after the policy file it reads',tags.indexOf(F)>tags.indexOf('age15-r1054.js')&&tags.indexOf('age15-r1054.js')>=0);
ok('no gameplay or storage writes',!!src&&!/\.hp\s*=[^=]|damage\s*=|killEnemy|saveGame|gainXP|room\.kills|localStorage/.test(src));
function env(o={}){const calls=[];const g={console,calls,Math,JSON,Object,Map,Set,String};g.window=g;vm.createContext(g);
 vm.runInContext(`function cleanPath(p){return String(p).replace(/^\\.?\\//,'');}var urlFor=function(p){calls.push(p);return './'+cleanPath(p);};`,g);
 if(o.age15==='on')vm.runInContext(rd('client-source/age15-r1054.js'),g);if(o.age15==='off')g.__STORYWORLD_AGE15_R1054__={on:false};
 if(src)vm.runInContext(src,g);return g;}
const g=env({age15:'on'}),A=g.__STORYWORLD_AGE15_VISUAL_R2120__,MAP=A&&A.MAP||{};
ok('global with table',!!A&&/R2120/.test(A.revision||''));
ok('table is exactly the seven sheets',JSON.stringify(Object.keys(MAP).sort())===JSON.stringify([...EXPECT].sort()),Object.keys(MAP));
const inputs=JSON.parse(rd('runtime-inputs.json')).textPaths,man=new Set(JSON.parse(rd('runtime-manifest.json')).files.map(f=>f.path));
for(const p of EXPECT){const d=MAP[p];
 ok(p+': toned file under assets/r2120, on disk, in the build lists',!!d&&/^assets\/r2120\//.test(d)&&ex('runtime-text/'+d)&&inputs.includes(d)&&man.has(d),d);
 ok(p+': original byte-identical',!!ORIG[p]&&sha(p)===ORIG[p]);
 ok(p+': urlFor serves the toned file',!!d&&g.urlFor(p)==='./'+d&&g.urlFor('./'+p)==='./'+d&&g.urlFor('/'+p)==='./'+d,[g.urlFor(p),g.urlFor('./'+p)]);}
for(const p of ['assets/r947/slayer-blood-stream.webp','assets/r947/slayer-blood-head.webp','assets/r976/tendrils-blood.webp','assets/r138/props/syringe.webp','assets/r411/fx/boss-meteor.webp','assets/r299/blood-dried2.webp','assets/r2120/blood-dried.webp','data/x.js',''])
 ok('untouched: '+(p||'(empty)'),g.urlFor(p)==='./'+p,g.urlFor(p));
ok('non-string path passes through',(()=>{try{return g.urlFor(undefined)==='./undefined';}catch(_){return false;}})());
{const h=env({age15:'on'});vm.runInContext(`{const b=urlFor;urlFor=p=>b(p==='assets/x/old.webp'?'assets/r299/blood-dried.webp':p);}`,h);ok('a later redirect still ends at the toned file',!!MAP[EXPECT[1]]&&h.urlFor('assets/x/old.webp')==='./'+MAP[EXPECT[1]]);}
{const h=env({age15:'on'});if(src)vm.runInContext(src,h);h.calls.length=0;h.urlFor(EXPECT[0]);ok('loading twice wraps once',!!A&&h.calls.length===1);}
for(const m of ['none','off']){const h=env({age15:m});ok('policy '+m+': originals served',!!src&&EXPECT.every(p=>h.urlFor(p)==='./'+p));}
// --- R190 직접 호출 ---
function blood(age){let now=1000;const draws=[],g={console,Math,JSON,Object,Map,Set,WeakMap,Number,Promise,String,Date,Infinity,setTimeout(){},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>now}};g.window=g;
 const meta={effects:{}};for(const n of ['blood-splash','blood-burst','blood-death'])meta.effects[n]={file:n+'.webp',frames:12,columns:4,frame:[100,100],pivot:[50,50]};
 g.fetch=()=>({then(f){const v=f({ok:true,json:()=>meta});return{then(h){h(v);return{catch(){}};}};}});vm.createContext(g);
 vm.runInContext(`var effects=[];var ctx={globalAlpha:1,filter:'none',s:[],save(){this.s.push([this.globalAlpha,this.filter]);},restore(){[this.globalAlpha,this.filter]=this.s.pop();},translate(){},rotate(){},scale(x,y){this.k=y;},drawImage(){draws.push({a:this.globalAlpha,f:this.filter,k:this.k});}};function project(x,y){return{x,y};}function actorHeight(){return 60;}function readyImage(){return{image:{}};}function drawEffect(){}`,Object.assign(g,{draws}));
 if(age)g.__STORYWORLD_AGE15_R1054__={on:true};vm.runInContext(rd('client-source/fx-blood-r190.js'),g);
 return{g,play(n,o){const t=now;g.__STORYWORLD_BLOOD_R190__.play(n,3,4,o);now=t+60;draws.length=0;vm.runInContext('drawEffect(effects[0])',g);const d=draws[draws.length-1];now=t+5000;vm.runInContext('effects[0]&&drawEffect(effects[0])',g);return d;}};}
const on=blood(true),off=blood(false),br=f=>+(/brightness\(([\d.]+)/.exec(f||'')||[0,1])[1],sa=f=>+(/saturate\(([\d.]+)/.exec(f||'')||[0,1])[1];
{const a=on.play('blood-burst',{k:1.1,z:0}),b=off.play('blood-burst',{k:1.1,z:0});
 ok('direct burst under policy: dark, dull, faint, smaller',!!a&&br(a.f)<=.6&&sa(a.f)<=.5&&a.a<=.56&&a.k<=b.k*.65,[a,b]);
 ok('direct burst without policy: as before',!!b&&b.f==='none'&&b.a===1&&Math.abs(b.k-60*1.1/100)<1e-9,b);
 const c=on.play('blood-splash',{k:.42,alpha:.55,filter:'saturate(.45) brightness(.55)'});ok('caller that set its own filter is not softened twice',!!c&&Math.abs(c.k-60*.42/100)<1e-9&&Math.abs(c.a-.55)<1e-9,c);
 const d=on.play('blood-burst');ok('no options at all: still softened, no NaN',!!d&&br(d.f)<=.6&&Number.isFinite(d.k+d.a),d);}
ok('runtime copy of R190 matches',rd('client-source/fx-blood-r190.js')===rd('runtime-text/fx-blood-r190.js'));
ok('public verifier expects the overlay',fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8').includes(F));
ok('CI runs both checks',/r2120-cpu-check\.cjs/.test(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8'))&&/r2120-tone-check\.py/.test(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8')));
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
