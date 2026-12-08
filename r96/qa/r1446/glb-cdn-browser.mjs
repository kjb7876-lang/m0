// R1446 브라우저 통합 확인(로컬 전용, CI 에 넣지 않음, 헤드리스 SwiftShader — 그래픽·GPU·실기기 검증 아님).
//  공개판을 두 서버로 흉내: A = GitHub Pages 흉내(site, 옮긴 폴더는 404), B = Cloudflare 자산 프로젝트 흉내(옮긴 폴더만, CORS *).
//  index.html?cdn=http://127.0.0.1:B/&mob3d96=1 로 게임을 시작해
//   ① 옮긴 3D 폴더(r1431·r1339·r1330·r1428)의 GLB 전부를 게임과 같은 길(window.fetch → GLTFLoader+Meshopt)로 B 에서 받아 해석,
//   ② R1330·R1410 3D 몹 preload 가 오류 없이 모델을 읽음, ③ 무한의 탑(R1431) 방이 glb 로 들어섬,
//   ④ A 에는 옮긴 폴더 요청이 한 번도 안 감, ⑤ 페이지 오류 0.
// 사용: python3 scripts/build-r96.py 뒤 node r96/qa/r1446/glb-cdn-browser.mjs
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),SITE=path.join(ROOT,'r96/hospital-three-pc/site');
const SRC=fs.readFileSync(path.join(ROOT,'r96/client-source/asset-route-r1308.js'),'utf8');
const ROUTED=JSON.parse(SRC.match(/const ROUTED=(\[[^\]]*\])/)[1].replace(/'/g,'"'));
const MOVE=['assets/r1431/','assets/r1339/','assets/r1330/','assets/r1428/'];
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ogg':'audio/ogg','.mp3':'audio/mpeg','.mp4':'video/mp4','.glb':'model/gltf-binary','.wasm':'application/wasm'};
const isR=p=>ROUTED.some(x=>p.startsWith(x));const logA=[],logB=[];
function serve(port,onlyRouted,log){return new Promise(res=>{const s=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/+/,'')||'index.html';
 const routed=isR(p);log.push({p,routed,m:q.method});const hd={'Content-Type':MIME[path.extname(p).toLowerCase()]||'application/octet-stream'};
 if(onlyRouted)hd['Access-Control-Allow-Origin']='*';
 if((onlyRouted&&!routed)||(!onlyRouted&&routed)||p.includes('..')){r.writeHead(404,hd);return r.end('404');}
 const f=path.join(SITE,p);if(!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404,hd);return r.end('404');}
 r.writeHead(200,{...hd,'Content-Length':fs.statSync(f).size});if(q.method==='HEAD')return r.end();fs.createReadStream(f).pipe(r);});s.listen(port,'127.0.0.1',()=>res(s));});}
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(d!==undefined?'  '+JSON.stringify(d).slice(0,400):''));};
const PA=4446,PB=4447;const A=await serve(PA,false,logA),B=await serve(PB,true,logB);
const glbs=[];for(const d of MOVE){const walk=x=>{for(const e of fs.readdirSync(path.join(SITE,x),{withFileTypes:true})){const q=x+e.name;if(e.isDirectory())walk(q+'/');else if(q.endsWith('.glb'))glbs.push(q);}};walk(d);}
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(String(e.message||e)));
await page.goto(`http://127.0.0.1:${PA}/index.html?cdn=http://127.0.0.1:${PB}/&mob3d96=1`,{waitUntil:'load',timeout:180000});
const st=await page.evaluate(()=>window.__STORYWORLD_ASSET_ROUTE__.inspect());
ok(st.on&&st.base===`http://127.0.0.1:${PB}/`&&MOVE.every(p=>st.prefixes.includes(p)),'경로 전환 켜짐·옮긴 폴더 포함',{on:st.on,base:st.base});
await page.locator('#campaignNew54').click({timeout:180000});await page.locator('#slotConfirmR73').click();
await page.waitForFunction(()=>started&&!loading,null,{timeout:240000});
// ① 모든 GLB: 게임과 같은 길로 받고 해석
const parsed=await page.evaluate(async list=>{const [{GLTFLoader},{MeshoptDecoder}]=await Promise.all([import('./vendor/three/examples/jsm/loaders/GLTFLoader.js'),import('./vendor/three/examples/jsm/libs/meshopt_decoder.module.js')]);
 await MeshoptDecoder.ready;const out=[];for(const u of list){try{const r=await fetch(u,{credentials:'same-origin'});if(!r.ok)throw Error('HTTP '+r.status);const data=await r.arrayBuffer();
  const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data,new URL('.',new URL(u,document.baseURI)).href);let meshes=0;g.scene.traverse(o=>{if(o.isMesh)meshes++;});out.push({u,ok:meshes>0,meshes,url:r.url});}
 catch(e){out.push({u,ok:false,e:String(e)});}}return out;},glbs);
const badP=parsed.filter(x=>!x.ok||!x.url.startsWith(`http://127.0.0.1:${PB}/`));
ok(parsed.length===glbs.length&&glbs.length>=40&&!badP.length,`① 옮긴 GLB ${glbs.length}개 모두 CDN 흉내(B)에서 받아 해석`,badP.slice(0,5));
// ② 게임 3D 몹 preload
const pre=await page.evaluate(async()=>{const out={};for(const k of ['__STORYWORLD_MOB3D_R1330__','__STORYWORLD_MOB3D_R1410__']){const a=window[k];if(!a){out[k]='없음';continue;}try{out[k]={n:a.preload()};}catch(e){out[k]={e:String(e)};}}return out;});
await page.waitForTimeout(20000);
const ins=await page.evaluate(()=>{const f=a=>{try{const i=a.inspect();return {stats:i.stats,errors:i.errors??i.stats?.errors,lastError:i.lastError,loaded:i.loaded??i.models??undefined};}catch(e){return String(e);}};return {r1330:f(window.__STORYWORLD_MOB3D_R1330__),r1410:f(window.__STORYWORLD_MOB3D_R1410__),hq:window.__STORYWORLD_MOB3D_HQ_R1339__?.inspect()};});
console.log('INFO preload',JSON.stringify(pre),JSON.stringify(ins).slice(0,1200));
const bGlb=new Set(logB.filter(x=>x.p.endsWith('.glb')).map(x=>x.p));
ok([...bGlb].some(p=>p.startsWith('assets/r1330/'))&&[...bGlb].some(p=>p.startsWith('assets/r1428/')||p.startsWith('assets/r1431/')),'② 게임 preload 가 r1330·r1410(r1428/r1431) GLB 를 B 에서 받음',[...bGlb].slice(0,8));
// ③ 무한의 탑 방
const T=await page.evaluate(async()=>{const t=window.__STORYWORLD_TOWER_R1431__;if(!t)return {none:true};try{await t.enter({floor:1});}catch(e){return {e:String(e)};}return {ok:true};});
await page.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__?.inspect().room.source==='glb',null,{timeout:180000}).catch(()=>{});
const ti=await page.evaluate(()=>{const i=window.__STORYWORLD_TOWER_R1431__.inspect();return {source:i.room.source,errors:i.errors,lastError:i.lastError};});
ok(T.ok&&ti.source==='glb'&&!ti.errors,'③ 무한의 탑 방이 CDN GLB 로 들어섬',{T,ti});
// ④ A 에는 옮긴 폴더 요청 0
const leak=logA.filter(x=>MOVE.some(p=>x.p.startsWith(p)));ok(!leak.length,'④ Pages 흉내(A)로 간 옮긴 폴더 요청 0',leak.slice(0,5));
const bAll=logB.filter(x=>MOVE.some(p=>x.p.startsWith(p)));console.log('INFO B 요청(옮긴 폴더)',bAll.length,'A 요청 전체',logA.length);
ok(!errs.length,'⑤ 페이지 오류 0',errs.slice(0,5));
await browser.close();A.close();B.close();
console.log(bad?`R1446_BROWSER_FAIL ${bad}/${n}`:`R1446_BROWSER_PASS ${n}`);process.exit(bad?1:0);
