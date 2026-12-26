'use strict';
// R2981 숨은 영웅(EGO·페르소나): 보스 등장 컷신(R568)의 영웅·뒷모습 그림, EGO 성장 창의 이름과 색 글.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),src=f=>rd('client-source/'+f+'.js');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,!c&&d!==undefined?JSON.stringify(d).slice(0,300):'');};
const EGO_HERO='assets/r1046/ego-cutin.webp',EGO_BACK='assets/r1176/ego2d/idle-rear.webp',PER_HERO='assets/r1174/persona-awake.webp',PER_BACK='assets/r1104b/persona-walk-rear.webp';
const SIZE={[EGO_HERO]:[683,1024],[EGO_BACK]:[2048,256],[PER_HERO]:[768,960],[PER_BACK]:[4096,512]};
const BASE=/^(hwando|lauren|seoha)-(awake|back)$/;

// 컷신 그림 표는 hero-gate-r1770 이 가진다(실제 소스에서 읽는다)
const CINE=(()=>{const m=src('hero-gate-r1770').match(/const EGO_CINE=[\s\S]*?\nconst CINE=.*\n/);return m?vm.runInNewContext('const F=Object.freeze;'+m[0]+';CINE'):undefined;})();ok(!!CINE&&/,cine:CINE,/.test(src('hero-gate-r1770')),'컷신 그림 표가 밖으로 나와 있음');
// ---- ① 컷신: 화면에 실제로 그린 그림을 적는다 ----
function cine({hero='hwando',who,missing=[],load=true,size={}}={}){
 const drawn=[],asked=[];
 const ctxOf=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='measureText'?s=>({width:String(s).length*10}):k==='drawImage'?(im,...a)=>{if(im?.path)drawn.push([im.path,...a]);}:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});
 const el=()=>{const e={style:{},children:[],dataset:{},classList:{add(){},remove(){},contains:()=>false},setAttribute(){},removeAttribute(){},appendChild(c){e.children.push(c);return c;},insertBefore(c){return c;},remove(){},addEventListener(){},removeEventListener(){},querySelector:()=>el(),querySelectorAll:()=>[],getContext:()=>e.ctx||(e.ctx=ctxOf()),isConnected:true,width:1280,height:720,focus(){}};return e;};
 const ready=new Set(['boss.webp']),raf=[];
 const g={localStorage:{getItem:()=>null,setItem(){},removeItem(){}},document:{createElement:el,getElementById:()=>null,head:el(),body:el(),querySelectorAll:()=>[],hidden:false},navigator:{webdriver:true},matchMedia:()=>({matches:false}),performance:{now:()=>0},console,
  innerWidth:1280,innerHeight:720,devicePixelRatio:1,location:{search:''},requestAnimationFrame:f=>raf.push(f),cancelAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},addEventListener(){},removeEventListener(){},Image:function(){return el();},
  time:0,started:true,loading:false,modal:null,storyScene:null,layer:'STORY',player:{x:10,y:10,hp:100,hero,direction:'right'},regionById:{ep1a11:{title:'t',chapter:'c'}},keys:new Set(),
  heroArt:Object.fromEntries(['hwando','lauren','seoha'].map(h=>[h,{awakening:h+'-awake',idle:{right:h+'-right',back:h+'-back'}}])),project:()=>({x:640,y:360}),tick(){},
  readyImage:p=>{if(!ready.has(p))return null;const [w,h]=size[p]||SIZE[p]||[512,512];return {image:{path:p,naturalWidth:w,naturalHeight:h},crop:{x:0,y:0,w,h}};},
  ensureImages:ps=>{for(const p of ps){asked.push(p);if(load&&!missing.includes(p))ready.add(p);}return Promise.resolve();}};
 g.room={id:'ep1a11',layer:'STORY',engaged:false,enemies:[{nativeId:'a11-boss',name:'루시퍼',boss:true,hp:10,maxHp:10,spawnState:'active',x:14,y:10,path:'boss.webp'}]};
 if(who!==undefined)g.__STORYWORLD_HERO_GATE_R1770__={who:typeof who==='function'?who:()=>who,cine:CINE};
 g.window=g;vm.createContext(g);vm.runInContext(src('story-canon-r106-data'),g);vm.runInContext(src('boss-cinematic-r568'),g);
 const A=g.__STORYWORLD_BOSS_CINEMATIC_R568__;A.play({force:true,at:5});for(let i=0;i<3;i++)for(const f of raf.splice(0))f(0);
 const s=A.inspect();return {drawn,paths:[...new Set(drawn.map(d=>d[0]))],asked,backView:s.backView,errors:s.stats.errors,err:s.lastError};}
for(const [who,hero,H,B] of [['ego','hwando',EGO_HERO,EGO_BACK],['ego3d','hwando',EGO_HERO,EGO_BACK],['persona','lauren',PER_HERO,PER_BACK]]){
 const r=cine({who,hero});ok(r.paths.includes(H),who+' 영웅 장면 = 제 그림',r.paths);ok(r.paths.includes(B)&&r.backView,who+' 어깨 너머 = 제 뒷모습',r.paths);
 ok(!r.paths.some(p=>BASE.test(p))&&!r.asked.some(p=>BASE.test(p)),who+' 바탕 영웅 그림을 그리지도 받지도 않음',[r.paths,r.asked]);
 const d=r.drawn.find(x=>x[0]===B),S=SIZE[B],cell=S[1];
 ok(!!d&&d[3]<cell&&d[4]<cell&&d[1]>=0&&d[2]>=0&&d[2]+d[4]<=S[1]&&Math.floor(d[1]/cell)===Math.floor((d[1]+d[3]-1)/cell),who+' 시트에서 한 칸만 잘라 씀(옆 칸이 안 비침)',d);
 ok(r.errors===0,who+' 오류 없음',r.err);
 for(const f of [H,B])ok(fs.existsSync(path.join(R,'runtime-text',f)),who+' 파일 있음 '+f);
 const m=cine({who,hero,missing:[B]});ok(!m.backView&&m.errors===0&&!m.paths.some(p=>BASE.test(p))&&m.paths.includes(H),who+' 뒷모습을 못 받아도 바탕 영웅으로 안 돌아감',m);
 const z=cine({who,hero,load:false});ok(z.errors===0&&!z.paths.some(p=>BASE.test(p)),who+' 그림이 하나도 없어도 오류·바탕 영웅 없음',z);
 const t=cine({who,hero,size:{[B]:[64,64]}});ok(!t.backView&&t.errors===0,who+' 시트 크기가 칸보다 작으면 뒷모습 안 씀',t);}
// 회귀: 바탕 영웅·판별 모듈이 없거나 터질 때는 예전 그대로
for(const [label,o,h] of [['환도',{who:'hwando',hero:'hwando'},'hwando'],['라우렌',{who:'lauren',hero:'lauren'},'lauren'],['윤서하',{who:'seoha',hero:'seoha'},'seoha'],['모듈 없음',{hero:'lauren'},'lauren'],['판별 null',{who:null,hero:'hwando'},'hwando'],['판별 오류',{who:()=>{throw Error('x');},hero:'hwando'},'hwando']]){
 const r=cine(o);ok(r.paths.includes(h+'-awake')&&r.paths.includes(h+'-back')&&r.backView&&r.errors===0&&!r.paths.some(p=>SIZE[p]),label+': 예전 그림 그대로',r.paths);}

// ---- ② EGO 성장 창 글 ----
class T{constructor(v){this.nodeType=3;this.nodeValue=v;}get textContent(){return this.nodeValue;}}
function growth(){const obs=[],els={};const panel={nodes:[],heroGrid:false,get textContent(){return this.nodes.map(x=>x.nodeValue).join('');},querySelector(s){return s==='[data-hero]'&&this.heroGrid?{}:null;},querySelectorAll:()=>[],addEventListener(){}};els.panel=panel;
 const store=new Map(),plain=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains:()=>false},dataset:{},appendChild(){},setAttribute(){},getAttribute:()=>null,querySelector:()=>null,querySelectorAll:()=>[]});
 const w={document:{body:plain(),head:plain(),documentElement:plain(),addEventListener(){},createElement:plain,getElementById:id=>els[id]||null,querySelector:()=>null,querySelectorAll:()=>[],createTreeWalker:r=>{let i=0;return {nextNode:()=>r.nodes[i++]||null};}},
  MutationObserver:class{constructor(f){this.f=f;}observe(t){obs.push([t,this.f]);}disconnect(){}},HEROES:{hwando:{name:'환도'},lauren:{name:'라우렌'}},heroArt:{hwando:{},lauren:{}},urlFor:p=>p,player:null,started:true,loading:false,modal:false,storyScene:null,time:1,
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem(){}},location:{href:'http://x/'},URL,Date,performance:{now:()=>0},setInterval:()=>1,setTimeout:()=>1,clearInterval(){},clearTimeout(){},requestAnimationFrame(){},console,Image:function(){},__STORYWORLD_POST_HOOKS__:{register(){return true;}},addEventListener(){},matchMedia:()=>({matches:false})};
 w.window=w;vm.createContext(w);vm.runInContext('showHeroes=function(){};refreshIcons=function(){};updateHUD=function(){};toast=function(){};',w);
 for(const f of ['ego-sovereign-r1046-data','ego-sovereign-r1046'])vm.runInContext(src(f),w,{filename:f});w.__STORYWORLD_EGO_SOVEREIGN_R1046__.unlock('x');
 const show=(lines,{hero='hwando',form=true,grid=false}={})=>{w.player={hero,hp:1,egoSovereignR1046:form};panel.heroGrid=grid;panel.nodes=lines.map(x=>new T(x));for(const [t,f] of obs)if(t===panel)f([]);const once=panel.nodes.map(x=>x.nodeValue);for(const [t,f] of obs)if(t===panel)f([]);return [once,panel.nodes.map(x=>x.nodeValue)];};
 return {show,obs,panel};}
const Gx=growth();ok(Gx.obs.some(([t])=>t===Gx.panel),'EGO 모듈이 창 글이 바뀌는 순간을 본다(기다림 없이)');
const ENGINE=['PASSIVE / 환도','환도 · 고유 패시브 진화','환도 · 고유 잔향','환도 · 고유 잔향 0 / 5'],FIXED=['PASSIVE / EGO','EGO · 고유 패시브 진화','EGO · 고유 잔향','EGO · 고유 잔향 0 / 5'];
let g=Gx.show(ENGINE);ok(String(g[0])===String(FIXED),'EGO 면 제 이름',g[0]);ok(String(g[1])===String(g[0]),'두 번 돌아도 그대로');
const CANON=['페르소나의 식탁에서 가면을 내려놓은 뒤, 환도를 쥔 몸 안에서 눈을 뜬 자아.','환도의 계보','정화 연참(환도의 검) — 뒤이어 페르소나의 기술이 돌아가며 따라 나간다','환도','공통 패시브'];
g=Gx.show(CANON);ok(String(g[0])===String(CANON),'정본·소개 글의 환도는 그대로',g[0]);
g=Gx.show(ENGINE,{form:false});ok(String(g[0])===String(ENGINE),'그냥 환도면 그대로',g[0]);g=Gx.show(ENGINE,{hero:'lauren'});ok(String(g[0])===String(ENGINE),'다른 영웅에 표식만 남아 있으면 그대로',g[0]);
g=Gx.show(ENGINE,{grid:true});ok(String(g[0])===String(ENGINE),'영웅 고르기 창(환도 칸이 따로 있음)은 안 건드림',g[0]);g=Gx.show([]);ok(g[0].length===0,'빈 창');

// 연출 단계 줄: 이름과 색이 형상 것
{const s=src('hero-fx-r102'),line=s.match(/^(?:const LINE_FORM=.*\n)?function tierLine[\s\S]*?\n return.*$/m)?.[0]||'';
 const run=(hero,who)=>{const w={window:{},HEROES:{hwando:{name:'환도'},lauren:{name:'라우렌'}},TOP:7,info:()=>({tier:0,score:.5,next:1}),palOf:id=>id==='lauren'?{name:'바이올렛',name2:'실버'}:{name:'실버',name2:'골드'},player:{hero}};if(who!==undefined)w.window.__STORYWORLD_HERO_GATE_R1770__={who:()=>who};vm.createContext(w);return vm.runInContext(line+';tierLine(player)',w);};
 for(const [h,k,e] of [['hwando','ego','· EGO 언주+흰빛 ·'],['hwando','ego3d','· EGO 언주+흰빛 ·'],['lauren','persona','· 페르소나 언주+흑빛 ·'],['hwando','hwando','· 환도 실버+골드 ·'],['lauren','lauren','· 라우렌 바이올렛+실버 ·'],['hwando',undefined,'· 환도 실버+골드 ·'],['hwando',null,'· 환도 실버+골드 ·']]){const t=run(h,k);ok(t.includes(e),'연출 단계 줄 '+(k===undefined?'모듈 없음':k),t);}}
for(const f of ['hero-gate-r1770','boss-cinematic-r568','ego-sovereign-r1046','hero-fx-r102'])ok(src(f)===rd('runtime-text/'+f+'.js'),f+' 사본 일치');
ok(rd('../.github/workflows/pages.yml').includes('node r96/qa/r2981/r2981-cpu-check.cjs'),'pages.yml 에 연결');
console.log(`\nR2981 cpu: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
