'use strict';// R1446 — 무거운 3D GLB 폴더를 Cloudflare 자산 프로젝트로(R1308 방식, 사용자 2026-11-25 승인).
//  묶음83 #1292 CI 가 pages-pack 용량 한도(1,100,000,000 바이트)에서 실패 → GLB 가 많은 3D 폴더 4곳을
//  asset-route-r1308.js ROUTED + asset-cdn.json prefixes + pages-exclude.json(R1308 이유) 세 곳에 넣어
//  공개판에서는 storyworld-m0-assets.pages.dev 에서 받게 하고 Pages 배포본 여유를 50MB 이상 만든다.
//  r1316·r1317·r1322·r1322c 는 각자 검사가 "Pages 배포에서 빠지지 않음"을 요구하므로 옮기지 않는다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d):'');}else console.log('PASS',m);};
const rd=p=>fs.existsSync(p)?fs.readFileSync(p,'utf8'):'';
const MOVE=['assets/r1431/','assets/r1339/','assets/r1330/','assets/r1428/','assets/r1590/','assets/r1443/','assets/r1329/','assets/r1410/','assets/r1382/','assets/r1412/','assets/mob3d/','assets/r1338/','assets/r1426/','assets/r1315/','assets/r1425/','assets/r1414/','assets/r2860/'];   // r1590 = 보스 새 3D(R1590~, 묶음153 #1701 에서 한도 초과), mob3d = 일반 몹 새 3D(#1749)
const KEEP=['assets/r1316/','assets/r1317/','assets/r1322/','assets/r1322c/','assets/r1305/'];
const SRC=rd(path.join(R,'client-source','asset-route-r1308.js'));
const m=SRC.match(/const ROUTED=(\[[^\]]*\])/);const ROUTED=m?JSON.parse(m[1].replace(/'/g,'"')):[];
const CFG=JSON.parse(rd(path.join(R,'asset-cdn.json'))),EX=JSON.parse(rd(path.join(R,'pages-exclude.json')));
const MAN=JSON.parse(rd(path.join(R,'runtime-manifest.json'))).files;
// ① 세 곳 모두에 들어감
for(const p of MOVE){
 ok(ROUTED.includes(p),'① ROUTED 에 있음: '+p);
 ok(CFG.prefixes.includes(p),'① asset-cdn.json prefixes 에 있음: '+p);
 const e=EX.exclude.find(x=>x.prefix===p);ok(!!e&&/R1308/.test(e.reason||'')&&/Cloudflare/.test(e.reason||'')&&/R1446/.test(e.reason||''),'① pages-exclude.json 에 R1308·R1446 이유로 뺌: '+p);
 ok(MAN.some(r=>r.path.startsWith(p)&&r.path.endsWith('.glb')),'① manifest 에 GLB 가 실제로 있음: '+p);
}
// ② 회귀: 각자 검사가 Pages 에 남기길 요구하는 폴더·3D 영웅(R1305)은 건드리지 않음
for(const p of KEEP){ok(!ROUTED.some(q=>p.startsWith(q)||q.startsWith(p))&&!EX.exclude.some(e=>p.startsWith(e.prefix)||e.prefix.startsWith(p)),'② 그대로 Pages 에 남김: '+p);}
ok(runtimeCopy(),'② runtime-text 사본 = client-source');
function runtimeCopy(){return rd(path.join(R,'runtime-text','asset-route-r1308.js'))===SRC;}
// ③ 용량: 남는 묶음 < 한도 − 50MB, CDN 파일 수·한 파일 크기 한도 안
const pre=EX.exclude.map(e=>e.prefix);const keep=MAN.filter(r=>!pre.some(p=>r.path.startsWith(p)));
const keepBytes=keep.reduce((s,r)=>s+r.bytes,0),room=EX.budgetBytes-keepBytes;
console.log('INFO Pages 남는 묶음(PNG 재압축 전)',keepBytes,'여유',room);
ok(room>=50e6,'③ Pages 여유 50MB 이상(PNG 재압축 전 기준)',{keepBytes,room});
const cdn=MAN.filter(r=>CFG.prefixes.some(p=>r.path.startsWith(p)));
ok(cdn.length<CFG.limits.maxFiles,'③ CDN 파일 수 < '+CFG.limits.maxFiles,cdn.length);
ok(MAN.filter(r=>MOVE.some(p=>r.path.startsWith(p))).every(r=>r.bytes<=CFG.limits.maxFileBytes),'③ 옮긴 파일 모두 25MiB 이하');
// ④ GLB 는 외부 파일을 부르지 않음(parseAsync base 가 Pages 주소여도 깨지지 않음)
{const ext=[];for(const r of MAN.filter(r=>MOVE.some(p=>r.path.startsWith(p))&&r.path.endsWith('.glb'))){
  const f=path.join(R,'runtime-text',r.path);if(!fs.existsSync(f)){ext.push('없음 '+r.path);continue;}
  const b=fs.readFileSync(f),l=b.readUInt32LE(12),j=JSON.parse(b.slice(20,20+l).toString('utf8'));
  for(const x of [...(j.images||[]),...(j.buffers||[])])if(x.uri&&!/^data:/.test(x.uri))ext.push(r.path+' → '+x.uri);}
 ok(!ext.length,'④ 옮긴 GLB 는 모두 한 파일(외부 uri 없음)',ext.slice(0,5));}
// ⑤ 브라우저 흉내: 공개 주소에서 각 폴더 GLB fetch(credentials same-origin)·HEAD·TextureLoader img → CDN, 로컬은 그대로
const CDN=CFG.base;
function world(host){const baseURI='https://'+host+'/m0/index.html';const fetched=[],imgs=[];
 class El{constructor(){this.crossOrigin=null;}setAttribute(){}}
 const mk=()=>{const C=class extends El{};Object.defineProperty(C.prototype,'src',{configurable:true,set(v){imgs.push([String(v),this.crossOrigin]);},get(){return '';}});return C;};
 const HTMLImageElement=mk(),HTMLMediaElement=mk(),HTMLSourceElement=mk();class HTMLVideoElement extends HTMLMediaElement{}
 const fetch=(u,o)=>{fetched.push([typeof u==='string'?u:u.href||u.url,o]);return Promise.resolve({ok:true});};
 const window={location:{hostname:host,search:'',href:baseURI},document:{baseURI},HTMLImageElement,HTMLMediaElement,HTMLSourceElement,HTMLVideoElement,Element:El,fetch,URL,URLSearchParams,addEventListener(){}};window.window=window;
 vm.runInNewContext(SRC,{window,document:window.document,location:window.location,URL,URLSearchParams,console});
 return {window,fetched,imgs};}
{const W=world('kjb7876-lang.github.io');
 for(const p of MOVE){const g=MAN.find(r=>r.path.startsWith(p)&&r.path.endsWith('.glb')).path;
  W.fetched.length=0;W.window.fetch(g,{credentials:'same-origin'});W.window.fetch('./'+g,{method:'HEAD',credentials:'same-origin'});
  ok(W.fetched.length===2&&W.fetched.every(([u])=>u===CDN+g),'⑤ 공개판 GLB fetch·HEAD → CDN: '+p,W.fetched.map(x=>x[0]));
  ok(W.fetched[0][1]&&W.fetched[0][1].credentials==='same-origin','⑤ fetch 옵션 그대로 넘김: '+p);
  const t=MAN.find(r=>r.path.startsWith(p)&&/\.(webp|png)$/.test(r.path));
  if(t){const im=new W.window.HTMLImageElement();im.src=t.path;const last=W.imgs[W.imgs.length-1];ok(last[0]===CDN+t.path&&last[1]==='anonymous','⑤ 그림(TextureLoader img) → CDN·crossOrigin anonymous: '+t.path,last);}
 }
 W.fetched.length=0;W.window.fetch('assets/r1316/x.glb');ok(W.fetched[0][0]==='assets/r1316/x.glb','⑤ 옮기지 않은 3D 폴더(r1316)는 그대로');}
{const W=world('127.0.0.1');const g=MOVE[0]+'x.glb';W.window.fetch(g);ok(W.fetched[0][0]===g,'⑤ 로컬·CI 는 상대 경로 그대로');}
console.log(bad?`R1446_GLB_CDN_FAIL ${bad}/${n}`:`R1446_GLB_CDN_PASS ${n}`);process.exit(bad?1:0);
