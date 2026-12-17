// R1490 영화 모드 점검기(헤드리스, 통과 조건 아님 — 증거 묶음): 영화 기록으로 시작해 last301(타락천사 기사·필수 패배) → last302(잠들지 못하는 마을)
//  → last303(한약과 불면귀) → restLast3 까지 손대지 않고 그대로 흘려 보며 시간표를 적는다. 홍보 영상 촬영용 점검.
//  · 실제 시간 그대로(rAF) 돌린다. 자막·음성 시계가 실제 시간이라 게임 시간을 따로 몰지 않는다(게임/실제 배율도 적는다).
//  · 기록: 0.5초마다 상태(지역·좌표·길잡이·서사창·창·영상·컷씬·자막·적 수·보스 체력·영웅 체력), 바뀐 것만 줄로. 정지(같은 자리 8초+, 영상·서사창 아님),
//    긴 프레임(>120ms), 화면 위 고정 글(토스트·목표 줄 등) 바뀜, 모듈 오류(window.__STORYWORLD_*__.inspect().stats.errors) 늘어남, 페이지 오류.
//  · 그림: 일정 간격 + 사건(지역 바뀜·영상 열림/닫힘·컷씬·보스 등장·쓰러짐) 때 화면을 찍어 줄인 JPEG 를 기록에 싣는다(@@IMG 이름 … @@END).
//  환경: SW_URL, OUT, VW/VH(기본 1280×720), SHOT_EVERY(실제 초, 기본 7), MAX_REAL(실제 초, 기본 2400), START(기본 last301), END(기본 restLast3).
import {createRequire} from 'node:module';import fs from 'node:fs';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';const OUT=process.env.OUT||'/tmp/r1490';fs.mkdirSync(OUT,{recursive:true});
const VW=+(process.env.VW||1280),VH=+(process.env.VH||720),EVERY=+(process.env.SHOT_EVERY||7),MAXR=+(process.env.MAX_REAL||2400);
const START=process.env.START||'last301',END=process.env.END||'restLast3',MAXIMG=+(process.env.MAXIMG||150);
const T0=Date.now();const rt=()=>+((Date.now()-T0)/1000).toFixed(1);
const log=(...a)=>console.log(`[${rt()}]`,...a);const errs=[];let nimg=0;
const CH=process.env.CHANNEL||'';const QS=process.env.QS??'vid617=1&cine880=1';
const ARGS=['--autoplay-policy=no-user-gesture-required','--use-gl=swiftshader','--enable-unsafe-swiftshader'];let b;try{b=await chromium.launch({...(CH?{channel:CH}:{}),args:ARGS});}catch(e){log('CHANNELFAIL',String(e).slice(0,200));b=await chromium.launch({args:ARGS});}
const ctx=await b.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:1});
await ctx.addInitScript(s3=>{if(!s3)localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));
 // 긴 프레임·초당 프레임 기록(게임 코드는 건드리지 않는다)
 window.__r1490={frames:0,long:[],last:0};const f=t=>{const R=window.__r1490;if(R.last){const d=t-R.last;if(d>120)R.long.push([+(t/1000).toFixed(1),Math.round(d)]);if(R.long.length>400)R.long.shift();}R.last=t;R.frames++;requestAnimationFrame(f);};requestAnimationFrame(f);},process.env.SCENE3D==='1');
const p=await ctx.newPage();p.on('pageerror',e=>{const s=String(e).slice(0,300);errs.push([rt(),s]);log('PAGEERR',s);});
p.on('console',m=>{if(m.type()==='error'){const s=m.text().slice(0,240);if(!/favicon|net::ERR|Failed to load resource/.test(s))log('CONSOLEERR',s);}});
const emit=async(name,o={})=>{if(nimg>=MAXIMG)return;nimg++;try{const buf=await p.screenshot({path:`${OUT}/${name}.png`,timeout:20000});
 const b64=await p.evaluate(async({b,o})=>{const img=new Image();img.src='data:image/png;base64,'+b;await img.decode();const c=document.createElement('canvas');c.width=o.w||640;c.height=Math.round(c.width*img.height/img.width);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',o.q||.6).split(',')[1];},{b:buf.toString('base64'),o});
 console.log(`@@IMG ${name} ${b64.length}`);for(let i=0;i<b64.length;i+=2000)console.log('@@'+b64.slice(i,i+2000));console.log(`@@END ${name}`);}catch(e){log('IMGFAIL',name,String(e).slice(0,160));}};
// 상태 한 줌
const snap=()=>p.evaluate(()=>{const G=f=>{try{return f();}catch(_){return null;}};const vis=e=>{if(!e)return false;const s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>.05&&e.getClientRects().length>0;};
 const vids=['r309v','r368v','r369v','r372v','r617v'].filter(id=>document.getElementById(id));const anyVideo=[...document.querySelectorAll('video')].filter(v=>vis(v)).map(v=>(v.currentSrc||v.src||'').split('/').pop()+'@'+v.currentTime.toFixed(1)+(v.paused?'p':'')+(v.ended?'e':''));
 const subs=document.getElementById('r370Subs');const sub=subs&&subs.classList.contains('on')?(subs.querySelector('.t')?.textContent||''):'';
 const en=G(()=>room.enemies.filter(e=>e.hp>0))||[];const boss=en.find(e=>e.boss)||en.find(e=>e.midboss);
 const fixed=[];for(const el of document.body.querySelectorAll('body > *:not(canvas):not(script):not(style)')){if(!vis(el))continue;const t=(el.innerText||'').replace(/\s+/g,' ').trim();if(!t)continue;fixed.push((el.id||el.className||el.tagName).toString().slice(0,24)+':'+t.slice(0,70));}
 const C=G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.inspect())||{};
 return {t:+G(()=>time).toFixed(2),room:G(()=>room.id),phase:G(()=>window.__STORYWORLD_WORLD_COMBAT_R78__.state()?.phase||null),x:+(G(()=>player.x)||0).toFixed(2),y:+(G(()=>player.y)||0).toFixed(2),hero:G(()=>player.hero),hp:Math.round(G(()=>player.hp)||0),
  guide:G(()=>guide),loading:!!G(()=>loading),scene:G(()=>storyScene?(storyScene.title||storyScene.key||'scene'):null),modal:G(()=>modal?((document.getElementById('panel')?.innerText||'').replace(/\s+/g,' ').slice(0,60)||'modal'):null),
  vids,video:anyVideo,lineart:vis(document.getElementById('r880')),sub:sub.slice(0,90),cq:C.queue??null,engaged:!!G(()=>room.engaged),
  en:en.length,boss:boss?((boss.name||boss.id)+':'+Math.round(100*boss.hp/(boss.maxHp||1))+'%'):null,cin:G(()=>window.__STORYWORLD_CINEMA_RUN_R461__.active()),q840:G(()=>{const q=window.__STORYWORLD_QUEST_R840__.inspect();return q.state+':'+(q.need??'')+':'+(q.hits??'');}),route:G(()=>Array.isArray(route)?route.length:null),cut:G(()=>window.__STORYWORLD_CINEMA_TRAVEL_CUT_R1490__.inspect().why),cam:G(()=>[+cam.x.toFixed(1),+cam.y.toFixed(1)]),fixed,frames:G(()=>window.__r1490.frames),long:G(()=>window.__r1490.long.splice(0))};});
const modErrors=()=>p.evaluate(()=>{const o={};for(const k of Object.keys(window)){if(!/^__STORYWORLD_/.test(k))continue;try{const v=window[k];if(!v||typeof v.inspect!=='function')continue;const i=v.inspect();const n=i?.stats?.errors??i?.errors;if(n>0)o[k.replace(/^__STORYWORLD_|__$/g,'')]=[n,String(i.lastError||'').slice(0,140)];}catch(_){}}return o;});
// 시작: 영화 모드로 시작 → 777 → 시작 지역
const FULL=QS?URL+(URL.includes('?')?'&':'?')+QS:URL;log('URL',FULL,'channel',CH||'bundled');await p.goto(FULL);await p.locator('#cinemaStartR461').click({timeout:180000});const sc=p.locator('#slotConfirmR73');if(await sc.isVisible().catch(()=>false))await sc.click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
await p.evaluate(async()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});
await p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
log('CODECS',JSON.stringify(await p.evaluate(()=>{const v=document.createElement('video');return {mp4:v.canPlayType('video/mp4; codecs="avc1.42E01E"'),webm:v.canPlayType('video/webm; codecs="vp9"'),ua:navigator.userAgent.slice(0,120)};})));
log('BOOT',JSON.stringify({cin:await p.evaluate(()=>window.__STORYWORLD_CINEMA_RUN_R461__?.active?.()),room:await p.evaluate(()=>room?.id)}));
await p.evaluate(z=>enterRegion(z,null,{layer:'STORY',restore:true}),START);
// 이후로는 손대지 않는다(영화 모드가 알아서). 시간표.
let prev={},still=0,lastPos=null,lastShot=-99,lastRoom=null,lastVid='',lastScene=null,lastModal=null,bossSeen=new Set(),lastFixed=new Set(),prevErr={},rooms=[],ended=null;let g0=null,r0=null,lastFrames=0,lastRt=rt();
const roomTimes={};
while(rt()<MAXR){await p.waitForTimeout(500);let s;try{s=await snap();}catch(e){log('SNAPFAIL',String(e).slice(0,160));continue;}
 if(g0==null){g0=s.t;r0=rt();}
 const fps=+((s.frames-lastFrames)/Math.max(.1,rt()-lastRt)).toFixed(1);lastFrames=s.frames;lastRt=rt();
 if(s.long&&s.long.length){const big=s.long.filter(v=>v[1]>1500);if(big.length)log('LONGFRAMES',JSON.stringify(big));}
 if(Math.round(rt()*2)%4===0)log('POS',JSON.stringify({t:s.t,room:s.room,ph:s.phase,x:s.x,y:s.y,q:s.q840,route:s.route,cut:s.cut,en:s.en,sub:!!s.sub,cam:s.cam}));
 const key=['room','phase','guide','loading','scene','modal','vids','video','lineart','sub','engaged','boss','cin','hero'];const ch={};for(const k of key){const a=JSON.stringify(s[k]),b0=JSON.stringify(prev[k]);if(a!==b0)ch[k]=s[k];}
 if(Object.keys(ch).length)log('STATE',JSON.stringify({t:s.t,...ch,en:s.en,hp:s.hp,fps}));
 const fx=new Set(s.fixed);for(const f of fx)if(!lastFixed.has(f))log('UI+',f);for(const f of lastFixed)if(!fx.has(f))log('UI-',f);lastFixed=fx;
 // 정지
 const busy=s.loading||s.scene||s.modal||s.vids.length||s.video.length||s.lineart;
 if(lastPos&&!busy&&Math.hypot(s.x-lastPos[0],s.y-lastPos[1])<.05){still+=.5;if(still===8||still===20||still===45)log('STILL',JSON.stringify({sec:still,room:s.room,phase:s.phase,x:s.x,y:s.y,en:s.en,boss:s.boss,engaged:s.engaged,sub:s.sub.slice(0,30)}));if(still===8||still===30)await emit(`still-${s.room}-${Math.round(rt())}`);}else still=0;lastPos=[s.x,s.y];
 // 사건 그림
 let ev=null;if(s.room!==lastRoom&&!s.loading){ev='room';rooms.push([s.room,rt(),s.t]);roomTimes[s.room]={rt:rt(),t:s.t};}
 const vk=s.vids.join()+'|'+s.video.map(v=>v.split('@')[0]).join();if(vk!==lastVid){if(vk!=='|')ev=ev||'video';lastVid=vk;}
 if(s.scene!==lastScene&&s.scene)ev=ev||'scene';lastScene=s.scene;if(s.modal!==lastModal&&s.modal)ev=ev||'modal';lastModal=s.modal;
 if(s.boss&&!bossSeen.has(s.boss.split(':')[0])){bossSeen.add(s.boss.split(':')[0]);ev=ev||'boss';}
 if(s.lineart&&!prev.lineart)ev=ev||'lineart';
 if(!s.loading&&(ev||rt()-lastShot>=EVERY)){lastShot=rt();await emit(`${String(Math.round(rt())).padStart(4,'0')}-${s.room}-${ev||'t'}`);}
 if(!s.loading&&!s.loading)lastRoom=s.loading?lastRoom:s.room;
 // 모듈 오류
 if(Math.round(rt()*2)%20===0){try{const me=await modErrors();for(const [k,v] of Object.entries(me))if(!prevErr[k]||prevErr[k][0]!==v[0])log('MODERR',k,JSON.stringify(v));prevErr=me;}catch(_){}}
 prev=s;
 if(s.room===END){if(ended==null)ended=rt();if(rt()-ended>25)break;}}
const fin=await snap().catch(()=>({}));const me=await modErrors().catch(()=>({}));
const summary={rooms,roomTimes,final:{room:fin.room,t:fin.t,hp:fin.hp,hero:fin.hero},realSec:rt(),gameSec:fin.t!=null&&g0!=null?+(fin.t-g0).toFixed(1):null,modErrors:me,pageErrors:errs,
 cinema:await p.evaluate(()=>{const o={};for(const k of['CINEMA_MODE_R370','CINEMA_RUN_R461','CINEMA_FINISH_R1008','CINEMA_SYNC_R384','HWANDO_FALL_VIDEO_R617','LINEART_R880','ENTRY_VIDEO_R1036','QUEST_R840','CLUE_GATE_R1060','CINEMA_TRAVEL_CUT_R1490']){try{const i=window['__STORYWORLD_'+k+'__'].inspect();o[k]=i.stats||i;}catch(_){}}return o;}).catch(()=>null)};
log('SUMMARY',JSON.stringify(summary));fs.writeFileSync(`${OUT}/summary.json`,JSON.stringify(summary,null,1));await b.close();
