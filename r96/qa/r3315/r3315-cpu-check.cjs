// R3315 휴대폰 메모리(사용자 2026-12-28 "아이폰13미니로 세로모드에서 스토리모드첫맵진입 페르소나영웅으로 두번튕김진입실패")
//  ① 지역에 들어갈 때 엔진이 비운 그림을 잠깐 들고 있다가, 다시 달라고 하면 새로 받지 않고 그것을 준다(휴대폰만)
//  ② 휴대폰에서는 3D 영웅·몹의 2048 그림을 절반으로 푼다 ③ 페르소나 몸 칸은 쓰는 칸만 굽고 오래 안 쓴 칸은 놓는다
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..','..');let bad=0,n=0;const ok=(m,c,x)=>{n++;console.log(c?'ok  ':'FAIL',m,x===undefined?'':JSON.stringify(x).slice(0,200));if(!c)bad++;};
const SRC=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),turn=()=>new Promise(r=>setImmediate(r));
function boot(mobile){let now=0,fetched=0;const cache=new Map(),tm=[];
 class BM{constructor(w,h){this.width=w;this.height=h;this.closed=false;}close(){this.closed=true;}}const made=[];
 class HTMLImageElement{constructor(id){this.id=id;}}
 class Blob{constructor(o){Object.assign(this,o);}}
 const g={Blob,HTMLImageElement,window:{addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'complete'},setInterval:f=>(tm.push(f),1),matchMedia:()=>({matches:false}),performance:{now:()=>now},
  imageCache:cache,cleanPath:p=>p.replace(/^\.\//,''),loading:false,Infinity,Math,Number,JSON,Object,Set,Map,WeakMap,WeakSet,String,Array,Promise,
  addImage(p){p=g.cleanPath(p);if(cache.has(p))return cache.get(p);fetched++;const row={path:p,ready:true,image:new HTMLImageElement(fetched)};cache.set(p,row);return row;},
  releaseImageMemory(){for(const[k,r]of cache)if(!k.startsWith('keep')&&r.ready)cache.delete(k);}};
 g.createImageBitmap=g.window.createImageBitmap=async(s,...a)=>{const o=a[a.length-1],r=typeof o==='object'&&o;if(g.failResize&&r&&r.resizeWidth)throw Error('안 됨');const b=new BM(r&&r.resizeWidth||s.w||s.width,r&&r.resizeHeight||s.h||s.height);b.opt=r;made.push(b);return b;};
 g.window.__STORYWORLD_MOBILE_R63__={isMobile:()=>mobile};vm.createContext(g);vm.runInContext(SRC('mobile-memory-r980.js'),g);
 // 스크립트의 createImageBitmap 은 window 쪽을 바꾼 것을 쓴다
 return {g,cache,made,file:(w,h)=>new Blob({w,h}),M:g.window.__STORYWORLD_MOBILE_MEMORY_R980__,fetched:()=>fetched,at:v=>now=v};}
(async()=>{
{const {g,cache,fetched,M,at}=boot(true);const a=g.addImage('a'),k=g.addImage('keep');g.releaseImageMemory();ok('엔진이 비운 것은 기억에서 빠져 있다',!cache.has('a')&&cache.has('keep'));
 ok('다시 달라면 같은 그림, 새로 받지 않음',g.addImage('./a')===a&&fetched()===2&&cache.get('a')===a,fetched());ok('남은 그림은 그대로',g.addImage('keep')===k);
 g.addImage('b');g.releaseImageMemory();g.loading=true;at(60000);M.check();const f0=fetched();g.addImage('b');ok('들어가는 중(loading)에는 오래 걸려도 들고 있다',fetched()===f0);
 g.releaseImageMemory();g.loading=false;at(61000);M.check();at(80000);M.check();at(200000);M.check();const f=fetched();g.addImage('b');ok('들어간 뒤 한참 안 쓴 것은 놓는다',fetched()===f+1);
 {const h=g.addImage('hero');cache.delete('hero');const f1=fetched();ok('영웅을 바꿀 때 비운 그림(R1281)도 다시 달라면 같은 것',g.addImage('hero')===h&&fetched()===f1);}
 {const f0=fetched();g.addImage('old');cache.delete('old');for(let t=201000;t<260000;t+=5000){at(t);g.addImage('busy');cache.delete('busy');M.check();}g.addImage('old');ok('다른 그림이 계속 비워져도 오래 안 찾은 그림은 놓는다',fetched()===f0+3,fetched()-f0);}
 g.addImage('c').ready=false;cache.get('c').error='x';g.releaseImageMemory();ok('못 받은 그림은 들고 있지 않는다(다시 받아 보기 그대로)',cache.has('c')&&!(M.inspect().stats.kept<0));
 ok('오류 없음',M.inspect().stats.errors===0,M.inspect().lastError);}
{const {g,fetched}=boot(false);g.addImage('a');g.releaseImageMemory();g.addImage('a');ok('PC 는 예전 그대로(다시 받음)',fetched()===2);}
{const {g,file}=boot(true),W=g.window.createImageBitmap,o={premultiplyAlpha:'none',colorSpaceConversion:'none'};const x=await W(file(2048,2048),o);ok('휴대폰: 2048 은 1024 로',x.width===1024&&x.height===1024,[x.width,x.height]);ok('알파·색 설정을 잃지 않는다',x.opt.premultiplyAlpha==='none'&&x.opt.colorSpaceConversion==='none',x.opt);
 const y=await W(file(1024,1024),o);ok('경계: 1024 는 그대로',y.width===1024);const z=await W(file(2048,1024),o);ok('2048×1024 몹 그림도 절반',z.width===1024&&z.height===512);const v=await W({width:2048,height:1024},o);ok('모델 파일이 아닌 그림(2D 시트·캔버스)은 그대로',v.width===2048);
 const r=await W(file(2048,2048),{...o,resizeWidth:2048,resizeHeight:2048});ok('크기를 직접 정한 부름은 그대로',r.width===2048);
 /* R3317 미리 풀기(R1714)는 2D 시트를 Blob 으로 넘기고 크기가 원본과 같아야 한다 */for(const q of[{},{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}]){const d=await W(file(2048,512),q);ok('미리 풀기가 부르는 2D 시트는 그대로 '+JSON.stringify(q).slice(0,24),d.width===2048);}
 const e=await W(file(2047,2047),o);ok('경계: 2047 은 그대로',e.width===2047);
 g.failResize=true;const q=await W(file(2048,2048),o);ok('줄이기를 못 하면 원래 그림',q.width===2048&&!q.closed);}
{const {g,made,file}=boot(false);const x=await g.window.createImageBitmap(file(2048,2048),{});ok('PC 는 2048 그대로',x.width===2048&&made.length===1);}
// ④ 꺼짐 기록(R3316): 휴대폰에서 어디까지 가다 꺼졌는지 남기고, 다음에 열 때 한 줄로 알린다
{const run=(store,mobile=true)=>{const tm=[],L={},made=[],g={Math,Number,JSON,Object,Set,Map,WeakMap,WeakSet,String,Array,Promise,Date:{now:()=>g.T},T:1e6,window:{addEventListener:(k,f)=>L[k]=f},performance:{now:()=>g.T},matchMedia:()=>({matches:false}),
  localStorage:{getItem:k=>k in store?store[k]:null,setItem(k,v){if(store.full)throw Error('가득');store[k]=String(v);},removeItem(k){delete store[k];}},setInterval:(f,ms)=>(tm.push(f),1),setTimeout(){},clearTimeout(){},
  document:{readyState:'complete',visibilityState:'visible',addEventListener:(k,f)=>L[k]=f,body:{appendChild:x=>made.push(x)},createElement:()=>({style:{},setAttribute(){},remove(){this.gone=true;}})},
  imageCache:new Map([['a',{}]]),started:false,loading:false,zone:'dist00',HEROES:{hwando:{name:'환도'}},player:{hero:'lauren',personaHeroR1113:true},displayRegion:()=>'악마화 나무의 정원'};
  g.window.__STORYWORLD_MOBILE_R63__={isMobile:()=>mobile};vm.createContext(g);vm.runInContext(SRC('mobile-memory-r980.js'),g);return {g,store,L,made,tick:(ms=1000)=>{g.T+=ms;tm.forEach(f=>f());},M:g.window.__STORYWORLD_MOBILE_MEMORY_R980__};};
 const K='storyworld.r3316.trail',a=run({});a.tick();ok('제목 화면만 있을 때는 남기지 않는다',!(K in a.store));
 a.g.started=true;a.g.loading=true;a.tick();const t=JSON.parse(a.store[K]||'{}');ok('들어가는 중을 남긴다',t.step==='enter'&&t.where==='악마화 나무의 정원'&&t.hero==='페르소나',t);
 const b=run({...a.store});ok('꺼진 뒤 다시 열면 어디서 꺼졌는지 한 줄로 알린다',b.made.length===1&&/악마화 나무의 정원/.test(b.made[0].textContent)&&/들어가/.test(b.made[0].textContent)&&/페르소나/.test(b.made[0].textContent),b.made[0]?.textContent);
 ok('한 번 알리면 다음에는 다시 알리지 않는다',!(K in b.store)&&run({...b.store}).made.length===0);
 ok('알림은 두 줄로 나뉜다',b.made[0].textContent.split('\n').length===2);a.g.loading=false;a.tick();ok('놀이 중으로 바뀐다',JSON.parse(a.store[K]).step==='play');
 a.g.player={hero:'hwando'};a.tick();ok('다른 영웅은 그 이름으로',JSON.parse(a.store[K]).hero==='환도');
 a.L.pagehide();ok('제대로 닫으면 지운다',!(K in a.store));a.tick();ok('닫히는 중에는 다시 적지 않는다',!(K in a.store));a.L.pageshow?.();a.tick();ok('돌아오면 다시 적는다',K in a.store);
 a.g.document.visibilityState='hidden';a.L.visibilitychange();a.tick();ok('다른 앱으로 가 있으면 지운다(뒤에서 꺼진 것은 튕김이 아니다)',!(K in a.store));
 const c=run({[K]:'{깨짐'});ok('기록이 깨져 있어도 조용히 지나간다',c.made.length===0&&c.M.inspect().stats.errors===0);
 const d=run({full:true});d.g.started=true;d.tick();ok('저장 공간이 없어도 게임은 그대로',d.M.inspect().stats.errors===0);
 const e=run({[K]:JSON.stringify(t)},false);e.g.started=true;e.tick();ok('PC 는 알리지도 적지도 않는다',e.made.length===0&&e.store[K]===JSON.stringify(t));}
// ③ 페르소나 칸
for(const mobile of[true,false]){let live=0,cvs=0;const imgs=[];const g={console,Math,Number,JSON,Object,Set,Map,WeakMap,WeakSet,String,Array,Promise,URL,localStorage:{getItem:()=>null,setItem(){}},setInterval(){},performance:{now:()=>0}};g.window=g;
 g.addEventListener=()=>{};g.Image=class{set src(v){this._s=v;imgs.push(this);}get src(){return this._s;}};
 g.document={baseURI:'http://x/',addEventListener(){},getElementById:()=>null,querySelector:()=>null,head:{appendChild(){}},createElement:()=>{cvs++;return {style:{},getContext:()=>({drawImage(){},createRadialGradient:()=>({addColorStop(){}}),fillRect(){},getImageData:()=>({data:[]})}),appendChild(){},setAttribute(){}};}};
 g.__STORYWORLD_MOBILE_R63__={isMobile:()=>mobile};g.__STORYWORLD_MOBILE_MEMORY_R980__={active:()=>mobile};g.__STORYWORLD_POST_HOOKS__={register(){}};
 vm.createContext(g);let src=SRC('persona-hero-r1113.js');src=src.replace('function prewarm(){','window.__t={load,IM,WALK,FRAMES};function prewarm(){');vm.runInContext(src,g);
 const T=g.__t,W=T.WALK.side,b0=cvs;const r=T.load(W.src,T.FRAMES),im=imgs[imgs.length-1];im.naturalWidth=4096;im.naturalHeight=512;im.onload();
 ok((mobile?'휴대폰':'PC')+': 받은 뒤 준비됨, 칸 수 그대로',r.state==='ready'&&r.frames.length===T.FRAMES&&r.frames[0].w>0&&!!r.frames[0].path);
 if(mobile){ok('휴대폰: 쓰기 전에는 굽지 않는다',cvs===b0,cvs-b0);const c=r.frames[3].canvas;ok('쓰는 칸만 굽고 다시 쓰면 같은 것',cvs===b0+1&&r.frames[3].canvas===c&&c.__storyworldStaticSource.path===r.frames[3].path);
  const o=T.load(T.WALK.front.src,T.FRAMES),oi=imgs[imgs.length-1];oi.naturalWidth=4096;oi.naturalHeight=512;oi.onload();for(let i=0;i<8;i++)r.frames[i].canvas;const k=cvs;for(let j=0;j<5;j++)for(let i=0;i<8;i++)r.frames[i].canvas;ok('한 걸음(여덟 칸)을 되풀이해도 다시 굽지 않는다',cvs===k,cvs-k);
  for(let i=0;i<8;i++)o.frames[i].canvas;const k2=cvs;r.frames[0].canvas;ok('방향을 바꾸면 오래 안 쓴 칸은 놓는다(다시 쓰면 다시 굽는다)',cvs===k2+1);}
 else ok('PC: 예전처럼 미리 다 굽는다',cvs===b0+T.FRAMES,cvs-b0);}
// ④ 기술 아이콘: 엔진(라우렌 그림)과 페르소나 덧씌우기(data: 그림)가 장면마다 서로 바꿔 끼워 그림을 1초에 수십 번 다시 받던 것
{const html=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8'),code=html.match(/im=b\.querySelector\('img'\);([^\n]*?)b\.title=d\[0\];/)[1],P=SRC('persona-hero-r1113.js'),a=P.indexOf('function hudIcon('),hud=P.slice(a,P.indexOf('function hudTitles',a));
 let writes=0;const im={dataset:{},_s:null,getAttribute(){return this._s;},get src(){return this._s;},set src(v){writes++;this._s=v;}},c={im,urlFor:p=>'./'+p,path:'assets/lauren-w.webp',icon:()=>'data:image/png;base64,AAA'};vm.createContext(c);vm.runInContext(hud+';function eng(){'+code+'}',c);const run=t=>vm.runInContext(t,c);
 run('eng()');ok('처음에는 엔진이 라우렌 그림을 넣는다',im.src==='./assets/lauren-w.webp');for(let i=0;i<60;i++)run("eng();hudIcon(im,'star',true)");ok('60장면 동안 바꿔 끼우기는 한 번뿐',writes===2&&im.src.startsWith('data:'),writes);
 run("eng();hudIcon(im,'star',false);eng()");ok('형상을 풀면 라우렌 그림으로 돌아온다',im.src==='./assets/lauren-w.webp');
 run("hudIcon(im,'star',true);path='assets/hunter-w.webp';eng()");ok('영웅을 바꾸면 바로 새 영웅 그림',im.src==='./assets/hunter-w.webp');run("hudIcon(im,'star',false);eng()");ok('그 뒤 형상 정리가 늦게 와도 새 영웅 그림',im.src==='./assets/hunter-w.webp');}
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r3315/r3315-cpu-check.cjs'));
console.log(bad?`R3315 FAIL ${bad}/${n}`:`R3315 ALL PASS ${n}`);process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL 멈춤',e);process.exit(1);});
