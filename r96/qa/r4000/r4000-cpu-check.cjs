'use strict';
// R4000 게임 이름 합일(合一)과 진명 합일몽세(合一夢世): 본편을 모두 깨기 전에는 '몽세'가 이름 어디에도 없고, 깨는 순간 한 번 드러나고, 그 뒤로는 그대로 남는지.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,400):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},sha=f=>{try{return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');}catch(_){return'';}};
const N='true-name-r4000.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html')),lines=html.split('\n'),cs=f=>rd(path.join(R,'client-source',f));
const NAME=/합일몽세|合一夢世|夢世/,BRAND=/STORY ?WORLD (?:0\d|\/)|· STORYWORLD|\/ STORYWORLD|StoryWorld (?:0\d|코드|·)/;

// ① 첫 화면·탭·메뉴·준비 창에 보이는 이름
const title=(html.match(/<title>([^<]*)<\/title>/)||[])[1];ok(title==='합일','브라우저 탭 이름 = 합일',title);
const fn=(a,b)=>{const i=html.lastIndexOf(a);return i<0?'':html.slice(i,html.indexOf(b,i));};
const head=lines.find(l=>l.startsWith('<header>'))||'',boot=html.slice(html.indexOf('<div id="modal"'),html.indexOf('<div id="fatal"')),stage=lines.find(l=>l.startsWith('<div id="stage">'))||'';
ok(/合一/.test(head)&&!NAME.test(head)&&!/STORY ?WORLD/i.test(head),'위쪽 띠의 이름 = 合一',head.slice(0,90));
ok(/<h1>합일<\/h1>/.test(boot)&&!NAME.test(boot),'맨 처음 준비 창의 이름 = 합일',boot.slice(0,140));
ok(stage.length>0&&!NAME.test(stage)&&!/STORYWORLD/.test(stage),'게임 화면을 읽어 주는 이름과 목표 칸 윗글에 옛 이름이 없음');
// 게임 코드 안에서 창에 찍히는 글: 정본 자료 줄(JSON)과 본편을 깬 뒤에만 뜨는 결말 창은 뺀다
const AFTER=[/^function showEnding\(\)/,/layer==='DREAM'\)\{\$\('panel'\)/,/check\('/,/<script id="r4000name">/],data=l=>l.length>60000;
const left=lines.map((l,i)=>[i+1,l]).filter(([,l])=>!data(l)&&!AFTER.some(r=>r.test(l))).flatMap(([i,l])=>[...l.matchAll(/합일몽세|合一夢世/g)].map(m=>[i,l.slice(Math.max(0,m.index-30),m.index+20)]));
ok(left.length===0,'index.html 의 창·메뉴·단추 글에 진명이 남아 있지 않음(정본 글과 결말 창 제외)',left);
const brand=lines.map((l,i)=>[i+1,l]).filter(([,l])=>!data(l)&&!/^\s*(?:\/\*|\*|\/\/)/.test(l)).flatMap(([i,l])=>[...l.matchAll(new RegExp(BRAND.source,'g'))].filter(m=>!/product: ?'HAPIL $/.test(l.slice(Math.max(0,m.index-18),m.index))).map(m=>[i,l.slice(Math.max(0,m.index-20),m.index+30)]));
ok(brand.length===0,'창에 찍히는 옛 영어 이름(StoryWorld 05 등)이 없음',brand);
for(const f of ['save-file-r2660.js','ui-craft-r2293.js','first-face-r2066.js']){const s=cs(f).replace(/^\s*\/\/.*$/gm,'');ok(s.length>0&&!/합일몽세/.test(s),f+' 의 화면 글·파일 이름에 진명이 없음',(s.match(/.{20}합일몽세.{20}/)||[])[0]);}
ok(/`합일_세이브_\$\{where\}/.test(cs('save-file-r2660.js')),'내려받는 세이브 파일 이름 = 합일_세이브_…');
// 저장 열쇠·저장 규격·저장 파일을 알아보는 값은 그대로(옛 저장이 깨지지 않음)
ok(/scope !== 'hapil\.storyworld\.depth-full\.20261008'/.test(html)&&/storyworld\.hospital-three-pc\.maze\.v11:/.test(html)&&/raw\.scope===SCOPE/.test(cs('save-file-r2660.js')),'저장 규격과 저장 열쇠는 그대로');
// 사용자가 확정한 정본 글은 한 글자도 바뀌지 않음
ok(sha(path.join(R,'client-source/story-canon-r106-data.js'))==='c0191b5bdd5e09130655f25791d0c933852594f48a2e1ee9661a6751cda06f9a','정본 글(제8부 — 사이비 합일몽세, 최종장)은 그대로');
ok(/최종장 — 남겨진 몽세/.test(html),'최종장 제목은 그대로');

// ② 스크립트를 읽기 전: 이미 진명을 본 기기만 처음부터 진명
const early=(html.match(/<script id="r4000name">([\s\S]*?)<\/script>/)||[])[1]||'';
ok(early.length>0&&html.indexOf('<script id="r4000name">')>html.indexOf('storage-safe-r2162.js')&&html.indexOf('<script id="r4000name">')<html.indexOf('id="portable-data"'),'이름을 정하는 짧은 코드가 저장 막힘 대비 뒤, 큰 자료 앞에 옴(준비 창이 뜨자마자 이름이 정해짐)');
const KEY='storyworld.r4000.name';
function page(store={},o={}){const cls=new Set(),ls=o.blocked?{getItem(){throw Error('SecurityError');},setItem(){throw Error('SecurityError');}}:{getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v);}};
 const mk=t=>{const e={tagName:t,style:{setProperty(){}},dataset:{},children:[],isConnected:false,classList:{add(){},remove(){},toggle(){},contains:()=>false},setAttribute(){},addEventListener(){},removeEventListener(){},append(...a){e.children.push(...a);},appendChild(c){e.children.push(c);return c;},remove(){e.gone=true;},focus(){},getContext:()=>new Proxy({},{get:(_,k)=>k==='canvas'?{}:()=>({addColorStop(){}}),set:()=>true}),getBoundingClientRect:()=>({width:800,height:260})};return e;};
 const body=mk('body'),doc={title:'합일',documentElement:{classList:{add:c=>cls.add(c),contains:c=>cls.has(c),toggle(c,f){f?cls.add(c):cls.delete(c);}}},body,head:mk('head'),hidden:false,createElement:mk,getElementById:()=>null,querySelector:()=>o.h1||null,querySelectorAll:()=>[],addEventListener(){},removeEventListener(){}};
 const w={localStorage:ls,document:doc,navigator:{webdriver:false},performance:{now:()=>0},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false}),Image:class{decode(){return Promise.resolve();}},Audio:class{play(){return Promise.resolve();}},innerWidth:1280,innerHeight:720,devicePixelRatio:1,console,layer:'STORY',settings:{sound:false}};
 w.window=w;w.globalThis=w;const slots=o.slots||{};w.__STORYWORLD_SAVE_SLOTS_R73__={read:k=>{const v=slots[k];if(v instanceof Error)throw v;return v??null;},inspect:()=>({active:1})};if(o.cheat)w.__STORYWORLD_CHEAT777__={active:()=>true};if(o.cinema)w.__STORYWORLD_CINEMA_MODE_R370__={active:()=>true,on:()=>true};
 const calls=[];w.showTitle=()=>{calls.push('title');return 'T';};w.showEnding=()=>{calls.push('ending');return 'E';};const c=vm.createContext(w);Object.assign(w,o.set||{});
 let err=null;try{vm.runInContext(early,c);if(o.full!==false)vm.runInContext(src,c);}catch(e){err=e.message;}return {w,store,cls,doc,calls,err,run:s=>vm.runInContext(s,c),A:w.__STORYWORLD_TRUE_NAME_R4000__,nm:w.__STORYWORLD_NAME_R4000__};}
{const a=page({},{full:false}),b=page({[KEY]:'1'},{full:false}),c=page({},{full:false,blocked:true}),d=page({[KEY]:'이상한 값'},{full:false});
 ok(!a.err&&a.doc.title==='합일'&&!a.cls.has('r4000true')&&a.nm?.name()==='합일','처음 온 기기: 합일',[a.err,a.doc.title]);
 ok(!b.err&&b.doc.title==='합일몽세'&&b.cls.has('r4000true')&&b.nm?.name()==='합일몽세','진명을 본 기기: 준비 창부터 합일몽세',[b.err,b.doc.title]);
 ok(!c.err&&c.doc.title==='합일'&&c.nm?.name()==='합일','저장이 막힌 브라우저에서도 오류 없이 합일',c.err);
 ok(!d.err&&d.nm?.name()==='합일','열쇠에 다른 값이 들어 있으면 합일로 둠');}

// ③ 본편을 모두 깼는지 판정(정상·경계)
const done=(x={})=>({version:6,layer:'STORY',ending:{STORY:true},progress:{STORY:{cult04:true}},...x}),P=page();ok(!P.err&&!!P.A,'오버레이가 오류 없이 읽힘',P.err);
const C=P.A?.cleared||(()=>'없음');
for(const [m,raw,want] of [['본편을 모두 깬 저장',done(),true],['깬 뒤 사몽으로 건너간 저장',done({layer:'DREAM'}),true],['빈 슬롯',null,false],['막 시작한 저장',{progress:{STORY:{}},ending:{}},false],['마지막 기억 바로 앞까지(cult03)',{progress:{STORY:{cult03:true}},ending:{STORY:false}},false],
 ['마지막 기억만 적히고 결말은 아직',{progress:{STORY:{cult04:true}},ending:{STORY:false}},false],['결말 표시만 있고 기억이 없음(손댄 저장)',{progress:{STORY:{}},ending:{STORY:true}},false],['사몽 쪽 결말만',{progress:{DREAM:{cult04:true}},ending:{DREAM:true}},false],
 ['영화 모드로 끝까지 본 저장',done({playModeR461:'cinema'}),false],['글자로 적힌 값("true")',{progress:{STORY:{cult04:'true'}},ending:{STORY:'true'}},false],['모양이 깨진 저장',{ending:true,progress:5},false],['글자',"abc",false]])ok(C(raw)===want,'판정: '+m+' → '+(want?'진명':'합일'),C(raw));

// ④ 언제 드러나나
{const s={},p=page(s,{slots:{2:done()}});const r=p.run('showTitle()');ok(!p.err&&r==='T'&&p.calls.join()==='title'&&s[KEY]==='1'&&p.A?.stats.plays===1&&p.nm?.name()==='합일몽세','이미 본편을 깬 사람(2번 슬롯): 첫 화면에서 드러나고 기억됨',[p.err,s,p.A?.stats]);
 p.run('showTitle()');ok(p.A?.stats.plays===1,'첫 화면을 다시 열어도 연출은 한 번뿐');}
{const s={[KEY]:'1'},p=page(s,{slots:{}});p.run('showTitle()');ok(p.A?.stats.plays===0&&p.nm?.name()==='합일몽세','깬 저장을 새 게임으로 덮어써도 진명은 남고 연출은 되풀이하지 않음');}
{const s={},p=page(s,{slots:{1:{progress:{STORY:{cult03:true}},ending:{}},3:Error('손상')}});p.run('showTitle()');ok(!s[KEY]&&p.A?.stats.plays===0&&p.nm?.name()==='합일','아직 못 깼고 슬롯 하나가 손상된 사람: 합일, 오류 없음',[s,p.A?.stats]);}
{const s={},p=page(s);const r=p.run('showEnding()');ok(r==='E'&&p.calls.join()==='ending'&&s[KEY]==='1'&&p.A?.stats.plays===1&&p.doc.title==='합일몽세','본편 마지막 기억을 깬 순간: 결말 창 위에서 드러나고 탭 이름도 바뀜',[s,p.A?.stats,p.doc.title]);p.run('showEnding()');ok(p.A?.stats.plays===1,'결말 창을 다시 열어도 한 번뿐');}
{const s={},p=page(s);p.w.layer='DREAM';p.run('showEnding()');ok(!s[KEY]&&p.A?.stats.plays===0,'사몽 결말 창에서는 드러나지 않음');}
{const s={},p=page(s,{cheat:true});p.run('showEnding()');ok(!s[KEY]&&p.A?.stats.plays===1&&p.nm?.name()==='합일','777 시험 진행: 연출은 보이지만 이름은 기억하지 않음',[s,p.A?.stats]);}
{const s={},p=page(s,{set:{cinemaOnR4000:1}});p.w.__STORYWORLD_CINEMA_RUN_R461__={active:()=>true};p.run('showEnding()');ok(!s[KEY]&&p.A?.stats.plays===0,'영화 모드에서는 드러나지 않음(스토리 모드만)');}
{const s={'storyworld.r4000.reveal':'off'},p=page(s);p.run('showEnding()');ok(s[KEY]==='1'&&p.A?.stats.plays===0&&p.nm?.name()==='합일몽세','연출을 꺼도 이름은 바뀜');}
{const p=page({},{blocked:true,slots:{1:done()}});p.run('showTitle()');ok(!p.err&&p.nm?.name()==='합일몽세'&&p.A?.stats.plays===1,'저장이 막힌 브라우저: 이번 창에서는 진명',p.err);p.run('showTitle()');ok(p.A?.stats.plays===1,'저장이 막혀도 같은 창에서 되풀이하지 않음');}

// ⑤ 연출: 정본 최종장 그대로 — 흩어져 있던 금빛 획들이 모여 夢世가 된다
const D=P.A?.DATA,at=P.A?.pose,DUR=P.A?.DUR||0;ok(DUR>4&&DUR<=10,'길이 4~10초',DUR);
if(D&&at){const S=D.parts.filter(p=>p[0]==='t'&&(p[1]==='夢'||p[1]==='世'));ok(S.length===18&&S.every(p=>Array.isArray(p[9])),'夢 13획 + 世 5획이 저마다 흩어진 자리를 가짐',S.length);
 const mid=p=>[p[7]+p[5]/D.q/2,p[8]+p[6]/D.q/2],a=S.map((_,i)=>at(0,i)),z=S.map((_,i)=>at(DUR,i));
 ok(a.every((v,i)=>[v.x,v.y,v.s,v.r].every((q,j)=>Math.abs(q-S[i][9][j])<.01)),'시작은 첫 화면 그림의 금빛 조각과 같은 자리(이어져 보임)',a[0]);
 ok(z.every((v,i)=>Math.hypot(v.x-mid(S[i])[0],v.y-mid(S[i])[1])<.01&&Math.abs(v.s-1)<1e-6&&Math.abs(v.r)<1e-6&&v.gold<1e-6),'끝은 진명 그림과 같은 자리·크기·색',z[0]);
 ok(a.filter((v,i)=>Math.hypot(v.x-mid(S[i])[0],v.y-mid(S[i])[1])>60).length>=15&&a.every(v=>v.s<=.6),'처음에는 글자로 읽히지 않게 흩어져 있음');
 let jump=0;for(let t=0;t<DUR;t+=1/60)for(let i=0;i<18;i++){const p=at(t,i),q=at(t+1/60,i);jump=Math.max(jump,Math.hypot(p.x-q.x,p.y-q.y));if(![p.x,p.y,p.s,p.r,p.gold].every(Number.isFinite))jump=1e9;}ok(jump<60,'획이 순간이동하지 않음(한 프레임에 60칸 아래)',jump);
 for(const e of [-1,DUR+5,NaN])ok(Number.isFinite(at(e,0).x),'시간이 벗어나도('+e+') 값이 깨지지 않음');
}else ok(false,'연출 자료와 계산이 있음');

// ⑥ 자산·출처·연결
const A=path.join(R,'runtime-text/assets/r4000'),idx=JSON.parse(rd(path.join(A,'index.json'))||'{"files":[],"fonts":[]}'),rows=new Map(JSON.parse(rd(path.join(R,'runtime-manifest.json'))).files.map(f=>[f.path,f]));
for(const f of ['logo.webp','logo-true.webp','strokes.webp']){const p=path.join(A,f);ok(idx.files.find(x=>x.file===f)?.sha256===sha(p)&&sha(p)&&rows.get('assets/r4000/'+f)?.sha256===sha(p)&&fs.statSync(p).size<200e3,f+' 있음 · 출처 기록 · 배포 목록 일치 · 200KB 아래');}
ok(JSON.stringify(D||0)===JSON.stringify(JSON.parse(rd(path.join(A,'strokes.json'))||'1')),'코드 안 조각 자리표 = strokes.json');
ok(/SIL OPEN FONT LICENSE/i.test(rd(path.join(A,'OFL.txt')))&&/yujiboku/i.test(rd(path.join(A,'OFL.txt')))&&rows.has('assets/r4000/OFL.txt'),'글꼴 사용 허가문');
ok(src.length>0&&rd(path.join(R,'runtime-text',N))===src&&rows.get(N)?.sha256===sha(path.join(R,'client-source',N)),'runtime-text 사본·배포 목록 = client-source');
const t=x=>html.indexOf('<script src="./'+x+'"></script>');ok(t(N)>t('first-face-r2066.js')&&t('first-face-r2066.js')>0,'index.html: 첫 화면 코드 뒤');
const V=rd(path.join(ROOT,'scripts/verify-r96-public.py')),Y=rd(path.join(ROOT,'.github/workflows/pages.yml'));ok(V.includes("'"+N+"'")&&V.includes('assets/r4000/'),'verify-r96-public.py 기대 목록');ok(Y.includes('node r96/qa/r4000/r4000-cpu-check.cjs'),'pages.yml CPU 검사 줄');
const face=cs('first-face-r2066.js');ok(/--sw-logo:url\("?assets\/r4000\/logo\.webp/.test(html)&&/html\.r4000true\{--sw-logo:url\("?assets\/r4000\/logo-true\.webp/.test(html)&&(face.match(/var\(--sw-logo/g)||[]).length===2&&!/assets\/r2066\/logo\.webp/.test(html),'준비 창과 첫 화면이 같은 이름 그림을 씀(진명이면 진명 그림)');
// ⑦ 규칙
ok(src.length>0&&!/setInterval/.test(src),'계속 도는 타이머 없음');ok(/prefers-reduced-motion/.test(src),'움직임 줄이기 설정을 따름');ok(!/ctx\.filter|localStorage\.(?:removeItem|clear)|newGame|restoreSave|saveGame/.test(src),'저장과 진행을 건드리지 않음');
console.log(`\nR4000 cpu: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
