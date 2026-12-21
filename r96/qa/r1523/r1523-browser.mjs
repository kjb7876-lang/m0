// R1523 브라우저 검사(헤드리스 소프트웨어 렌더링 — 실제 GPU·실기기 검증 아님).
//  ① 조형물 밑동 잘림: 실제로 그린 조형물 몸 그림의 아래 잘린 줄에 불투명 픽셀이 그림 폭의 CUT(14%) 넘게 남아 있으면 '자로 자른 밑동'으로 센다 → 0 이어야 한다.
//  ② 묻기 회귀: R115 묻기 자체는 살아 있다(가는 밑동은 그대로 묻는다) — sinkPlan 이 가는 기둥엔 0 이 아닌 값, 넓은 밑동엔 0.
//  ③ 페이지 오류·R113 오류 0.
//  SW_URL(기본 http://127.0.0.1:4410/m0/), ZONES(쉼표). OUT=폴더 를 주면 화면을 남긴다.
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',ZONES=(process.env.ZONES||'hub,dist00,dist02,ep1b06b,kair05').split(','),CUT=.14,OUT=process.env.OUT||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,900):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:960,height:540}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(CUT=>{const DC=window.StoryPhase1.DrawCommands.prototype,base=DC.finish,S=window.__r1523={cut:{},seen:{}},cv=document.createElement('canvas'),memo=new Map();
 const rowWidth=(im,sr)=>{const y=Math.floor(sr[1]+sr[3])-2,H=im.naturalHeight||im.height;if(y>=H-3)return 0;/* 그림 끝까지 그렸으면 자른 것이 아니다 */const k=(im.src||'c')+'#'+sr.map(v=>v.toFixed(1));if(memo.has(k))return memo.get(k);
  cv.width=Math.ceil(sr[2]);cv.height=1;const c=cv.getContext('2d',{willReadFrequently:true});c.clearRect(0,0,cv.width,1);c.drawImage(im,Math.floor(sr[0]),y,cv.width,1,0,0,cv.width,1);const d=c.getImageData(0,0,cv.width,1).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>90)n++;const v=n/cv.width;memo.set(k,v);return v;};
 // commands.render 를 감싸면 3D 영웅이 그림을 못 찾아 사라진다(검사가 만든 가짜 현상) → 한 프레임 기록이 끝난 자리(finish)에서 읽기만 한다.
 DC.finish=function(...a){const ret=base.apply(this,a);try{for(const c of ret||[]){const id=c.owner?.id;if(c.kind!=='image'||c.owner?.kind!=='prop'||!c.points||!(c.image?.naturalWidth>0))continue;if(!/^prop:/.test(id)||Math.abs(c.points[3][1]-c.points[0][1])<30)continue;if(c.r448||c.owner.r350)continue;
   const w=rowWidth(c.image,c.sourceRect),k=room.id+'|'+id;S.seen[k]=1;if(w>CUT)S.cut[k]=[+w.toFixed(2),String(c.image.src).split('/').slice(-2).join('/')];}}catch(e){S.err=String(e);}return ret;};},CUT);
for(const z of ZONES){await p.evaluate(z=>{if(room?.id!==z)enterRegion(z,null,{layer:'STORY',restore:true});},z);await p.waitForFunction(z=>!loading&&room?.id===z,z,{timeout:150000});await skip();
 const spots=await p.evaluate(()=>{auto=false;guide=false;for(const e of room.enemies||[])e.speed=0;const out=[],P=(room.props||[]).filter(q=>Number.isFinite(q.x)&&!q.terrainWall);const cells=room.exploration.floorCells;const near=(x,y)=>cells.reduce((a,c)=>{const d=Math.hypot(c[0]+.5-x,c[1]+.5-y);return d<a[0]?[d,c[0]+.5,c[1]+.5]:a;},[1e9]);
  for(const q of P){if(out.length>=5)break;if(out.every(o=>Math.hypot(o[0]-q.x,o[1]-q.y)>12)){const n=near(q.x,q.y+1.5);out.push([n[1],n[2]]);}}return out;});
 for(const [i,s] of spots.entries()){await p.evaluate(([x,y])=>{player.x=x;player.y=y;player.invincible=99;if(typeof cam!=='undefined'){cam.x=x;cam.y=y;}},s);const t=await p.evaluate(()=>time);await p.waitForFunction(t=>time-t>.35||modal,t,{timeout:60000,polling:100});if(OUT)await p.screenshot({path:`${OUT}/${z}-${i}.jpg`,type:'jpeg',quality:85});}}
const S=await p.evaluate(()=>window.__r1523);
ok('① 자로 자른 밑동 0 / 그린 조형물 '+Object.keys(S.seen).length,Object.keys(S.seen).length>=8&&!Object.keys(S.cut).length,{n:Object.keys(S.cut).length,cut:Object.entries(S.cut).slice(0,14),err:S.err});
const plan=await p.evaluate(()=>{const F=window.__STORYWORLD_PLAY_R113__?.sinkPlan;if(!F)return null;const mk=w=>{const c=document.createElement('canvas');c.width=100;c.height=200;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(50-w/2,0,w,200);g.fillRect(20,0,60,60);return c;};return {thin:F(mk(6),[0,0,100,200],.05),wide:F(mk(70),[0,0,100,200],.05),zero:F(mk(6),[0,0,100,200],0)};});
ok('② 가는 기둥은 묻고 넓은 밑동은 묻지 않음',plan&&plan.thin===.05&&plan.wide===0&&plan.zero===0,plan);
const e113=await p.evaluate(()=>window.__STORYWORLD_PLAY_R113__?.stats?.().failures??0);ok('③ 오류 0',errs.length===0&&e113===0,{errs,e113});
console.log(fail?'RESULT FAIL '+fail:'RESULT PASS');await b.close();process.exitCode=fail?1:0;
