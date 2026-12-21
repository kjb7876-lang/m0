// R1526 브라우저 검사(헤드리스 소프트웨어 렌더링 — 실제 GPU·실기기 검증 아님): 조형물 그림의 발밑이 깊이 기준 자리보다 한참 아래면 받침이 바닥에 가려 가로로 잘린다.
//  SW_URL(기본 http://127.0.0.1:4410/m0/), ZONES(쉼표), OUT=폴더 를 주면 화면을 남긴다.
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',ZONES=(process.env.ZONES||'hub,dist00').split(','),OUT=process.env.OUT||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,900):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:960,height:540}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(()=>{const DC=window.StoryPhase1.DrawCommands.prototype,base=DC.finish,S=window.__r1526={off:{},seen:{}};
 // 몸 그림의 발밑(가로 가운데·아래)과 깊이 기준(주인 자리)을 화면에서 비교한다. 벽에서 떼어 그리기가 그림만 옮기면 가로로 어긋난다.
 // 그림 아래 빈(투명) 칸은 잘려도 보이지 않으므로 불투명 픽셀이 남은 마지막 줄을 발밑으로 잰다.
 const cv=document.createElement('canvas'),memo=new Map();
 const footOf=(im,sr)=>{const k=(im.src||'')+'#'+sr;if(memo.has(k))return memo.get(k);const W=64,H=Math.max(8,Math.round(64*sr[3]/sr[2]));cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,W,H);g.drawImage(im,sr[0],sr[1],sr[2],sr[3],0,0,W,H);const d=g.getImageData(0,0,W,H).data;let y=H-1;for(;y>0;y--){let n=0;for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>90)n++;if(n>=3)break;}const v=(y+1)/H;memo.set(k,v);return v;};
 DC.finish=function(...a){const ret=base.apply(this,a);try{for(const c of ret||[]){const o=c.owner;if(c.kind!=='image'||o?.kind!=='prop'||!/^prop:/.test(o.id)||!c.points||c.r448||o.r350||o.r83DoorPlane)continue;const h=c.points[3][1]-c.points[0][1];if(h<30)continue;
   const q=project(o.x,o.y),g=this.point?this.point(q.x,q.y):[q.x*dpr,q.y*dpr],low=c.points[0][1]+h*footOf(c.image,c.sourceRect)-g[1],k=room.id+'|'+o.id;S.seen[k]=1;if(low>h*.12)S.off[k]=[Math.round(low),Math.round(h),String(c.image.src).split('/').pop()];}}catch(e){S.err=String(e);}return ret;};});
for(const z of ZONES){await p.evaluate(z=>{if(room?.id!==z)enterRegion(z,null,{layer:'STORY',restore:true});},z);await p.waitForFunction(z=>!loading&&room?.id===z,z,{timeout:150000});await skip();
 const spots=await p.evaluate(()=>{auto=false;guide=false;for(const e of room.enemies||[])e.speed=0;const out=[],P=(room.props||[]).filter(q=>Number.isFinite(q.x)&&!q.terrainWall);const cells=room.exploration.floorCells;const near=(x,y)=>cells.reduce((a,c)=>{const d=Math.hypot(c[0]+.5-x,c[1]+.5-y);return d<a[0]?[d,c[0]+.5,c[1]+.5]:a;},[1e9]);
  for(const q of P){if(out.length>=5)break;if(out.every(o=>Math.hypot(o[0]-q.x,o[1]-q.y)>12)){const n=near(q.x,q.y+1.5);out.push([n[1],n[2]]);}}return out;});
 for(const [i,s] of spots.entries()){await p.evaluate(([x,y])=>{player.x=x;player.y=y;player.invincible=99;if(typeof cam!=='undefined'){cam.x=x;cam.y=y;}},s);const t=await p.evaluate(()=>time);await p.waitForFunction(t=>time-t>.35||modal,t,{timeout:60000,polling:100});if(OUT)await p.screenshot({path:`${OUT}/${z}-${i}.jpg`,type:'jpeg',quality:85});}}
const S=await p.evaluate(()=>window.__r1526);
ok('① 깊이 기준보다 한참 아래 그린(바닥에 잘릴) 조형물 0 / 그린 조형물 '+Object.keys(S.seen).length,Object.keys(S.seen).length>=8&&!Object.keys(S.off).length&&!S.err,{n:Object.keys(S.off).length,off:Object.entries(S.off).slice(0,14),err:S.err});
ok('② 페이지 오류 0',errs.length===0,errs);
console.log(fail?'RESULT FAIL '+fail:'RESULT PASS');await b.close();process.exitCode=fail?1:0;
