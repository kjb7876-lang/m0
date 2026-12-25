// 선화 장면만 따로 띄워(먹 번짐 색 R1081 포함, INK=off 면 원래 어두운 색) 여러 순간을 한 장에 모아 본다(게임 없이, 헤드리스 확인용). node lineart.mjs OUT.jpg zone t,t,t [W H DPR]
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const [OUT,ZONE,TS,W='640',H='360',DPR='1']=process.argv.slice(2),SRC=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../client-source');
const files=['lineart-cine-r880.js','lineart-scenes-r881.js','lineart-scenes-r882.js',...(process.env.INK==='off'?[]:['lineart-ink-r1081.js'])],rd=f=>fs.readFileSync(path.join(SRC,f),'utf8');
const b=await chromium.launch(),p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:+DPR}),errs=[];p.on('pageerror',e=>errs.push(String(e?.stack||e).slice(0,400)));
await p.setContent('<!doctype html><meta charset=utf8><body style="margin:0;background:#000">');
await p.evaluate(()=>{Object.assign(window,{started:true,loading:false,modal:null,storyScene:null,layer:'STORY',zone:'hub',time:0,settings:{},player:{hp:1,x:0,y:0},room:{id:'hub',layer:'STORY',enemies:[]},regionById:{ep1b06:{title:'맘몬의 금고',chapter:'제2부'},ep1b06b:{title:'눈보라 속의 소년',chapter:'제2부'}},completed:()=>false});window.tick=function(){};window.enterRegion=async()=>true;});
for(const f of files)await p.addScriptTag({content:rd(f)});
const shots=[];for(const t of TS.split(',').map(Number)){const r=await p.evaluate(([z,at])=>{const A=window.__STORYWORLD_LINEART_R880__;A.skip();document.getElementById('r880')?.remove();const ok=A.play({zone:z,at:Math.max(0,at-1.2),force:true});return[ok,A.inspect().lastError];},[ZONE,t]);
 await p.evaluate(async at=>{const A=window.__STORYWORLD_LINEART_R880__;for(let i=36;i>=0;i--){A.seek(at-i/30);await new Promise(r=>requestAnimationFrame(r));}},t);
 const f=OUT.replace(/\.jpg$/,`_${t}.jpg`);await p.screenshot({path:f,type:'jpeg',quality:90});shots.push(f);if(!r[0]||r[1]){console.log(t,String(r[1]).split('\n')[0]);break;}}
console.log(JSON.stringify({err:errs.slice(0,3),ins:await p.evaluate(()=>window.__STORYWORLD_LINEART_R880__.inspect().stats)}));await b.close();
