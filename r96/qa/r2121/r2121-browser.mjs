// R2121 headless check (Playwright): 게임을 실제로 켜서 바뀐 대사 24문장이 서사 창·보스 자막·곁일 창에 새 글로 나오고, 새 녹음이 풀리고 재생되는지.
//   STORYWORLD_URL=http://127.0.0.1:4410/m0/ OUT=out/r2121 node r96/qa/r2121/r2121-browser.mjs
// 헤드리스 전용: 실제 소리 품질·실기기·자연 플레이는 미검증.
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright'),URL=process.env.STORYWORLD_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'out/r2121';fs.mkdirSync(OUT,{recursive:true});
let fails=0,total=0;const check=(n,ok,x)=>{total++;if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+n+(x===undefined?'':' '+JSON.stringify(x).slice(0,420)));};
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),ctx=await b.newContext({viewport:{width:1280,height:720}});
await ctx.addInitScript(()=>{try{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));}catch(_){}});
const HOST=new globalThis.URL(URL).host;await ctx.route(u=>u.host==='storyworld-m0-assets.pages.dev',r=>r.abort());// 새 녹음은 병합 뒤에야 바깥 주소에 올라간다 → 이 빌드의 파일로 본다
const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e).slice(0,200)));
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const m=await p.evaluate(()=>{const D=window.__STORYWORLD_AGE15_TEXT_R2121__,A=window.__STORYWORLD_AGE15_TEXT_R1054__,V=new Set(window.__STORYWORLD_VOICE_R381_DATA__.ids),i=A.inspect();
 const zt=([k,z])=>(k==='canon'?window.__STORYWORLD_STORY_CANON_R106__.zones[z]:window.__STORYWORLD_SAMONG_TEXT_R103__.sections[z]).blocks.flatMap(b=>b.paras).join('\n\n');
 const bad=[],ids=new Map();for(const e of D.edits){const t=zt(e.at);for(const [f,n] of e.multi){if(t.includes(f)||!t.includes(n))bad.push([e.at.join(':'),n.slice(0,20)]);for(const s of A.sentences(t))if(n.split(/(?<=[.])\s+/).some(q=>s.includes(q.replace(/\s+/g,' '))))ids.set(A.idOf(s),s);}}
 window.__NEW=[...ids];return{bad,ids:ids.size,novoice:[...ids].filter(([k])=>!V.has(k)).map(x=>x[1].slice(0,20)),missed:i.missed,errors:i.errors,applied:i.applied,blocked:i.blockedIds};});
check('켜진 게임의 글이 모두 새 문장(못 찾은 줄 0)',!m.bad.length&&m.missed===0&&m.errors===0&&m.ids===24,m);check('새 24문장이 모두 녹음 목록에 있다',!m.novoice.length&&m.ids===24,m.novoice);
const dec=await p.evaluate(async()=>{const A=new OfflineAudioContext(1,24000,24000),out=[];await Promise.all(window.__NEW.map(async([id,s])=>{try{const r=await fetch('assets/r381/voice/'+id+'.mp3'),a=await A.decodeAudioData(await r.arrayBuffer()),d=a.getChannelData(0);let k=0;for(let i=0;i<d.length;i+=7)k=Math.max(k,Math.abs(d[i]));if(!(r.ok&&a.duration>1&&k>.15&&k<=1.001))out.push([id,r.status,a.duration,k]);}catch(e){out.push([id,String(e)]);}}));return{n:window.__NEW.length,bad:out};});
check('새 녹음 24개가 브라우저에서 소리로 풀린다',dec.n===24&&!dec.bad.length,dec);
// 서사 창: 정본 지역에 들어가 창에 뜬 글과 재생되는 녹음을 본다
await p.evaluate(()=>{try{settings.narration=true;settings.voice=.8;}catch(_){}});
for(const [z,want,no] of [['ep1b02','눈에 익은 병이었다.',/펜타닐/],['ep1b08','주위에 쓰러진 사람들에게는 굵은 전극이 이어져 있었다.',/시체들에는/],['murder03','끝내 눈을 감았고, 발밑의 바닥이 사라졌다.',/몸을 던졌다|목숨을 끊/]]){
 await p.evaluate(z=>{enterRegion(z,null,{layer:'STORY',restore:true});},z);await p.waitForFunction(z=>!loading&&room?.id===z,z,{timeout:240000});await skip();
 // (앞에서 이미 넘긴 장면은 읽음 표시로 다시 안 떠서 열쇠만 새로 주고, 창은 글을 차례로 띄우므로 바뀐 문장부터 시작한다) 그 지역 서사 장면을 게임의 길(nextScenes → playScenes)로 다시 틀어, 새 문장이 든 장면이 창에 뜬 때를 본다
 const r=await p.evaluate(async([z,want])=>{const def=regionById[z],V=window.__STORYWORLD_VOICE_R381__,A=window.__STORYWORLD_AGE15_TEXT_R1054__,norm=t=>String(t||'').replace(/\s+/g,' ');const parts=[...new Set(def.records.flatMap(r=>Object.keys(r)).map(k=>k==='paragraphs'?'body':k))],sc=[];for(const q of parts){try{sc.push(...nextScenes(def,q));}catch(_){}}
  const all=sc.map(s=>norm(s.text)).join('\n'),hits=sc.filter(s=>norm(s.text).includes(want));if(!hits.length)return{all,n:sc.length,hit:false};const para=hits[0].text.split('\n\n').find(t=>norm(t).includes(want));const ss=A.sentences(para).map(x=>x.text??x),at=ss.findIndex(t=>t.includes(want));playScenes([{...hits[0],text:ss.slice(Math.max(0,at)).join(' '),key:'qa-r2121:'+z}],()=>{});const id=A.idOf(want),t0=performance.now();let dom=false,played=false,first='';
  while(performance.now()-t0<60000&&storyScene&&!(dom&&played)){if(!dom&&norm(document.body.innerText).includes(want))dom=true;const v=V?.inspect?.();if(v?.playing){first=first||v.playing;if(v.playing===id)played=true;}await new Promise(r=>setTimeout(r,60));if(dom&&performance.now()-t0>25000)break;}
  return{all,n:sc.length,hit:!!storyScene,dom,played,first,firstIsLine:A.sentences(hits[0].text).map(A.idOf).includes(first)};},[z,want]);
 check(z+' 서사 창에 새 문장이 보이고 옛 말이 없다',r.hit&&r.dom&&!no.test(r.all),{hit:r.hit,dom:r.dom,n:r.n});check(z+' 창이 뜨면 그 장면 녹음이 재생된다',r.firstIsLine===true,{first:r.first,played:r.played});await p.screenshot({path:OUT+'/'+z+'.jpg',type:'jpeg',quality:82});await skip();}
const c=await p.evaluate(()=>({b:window.__STORYWORLD_BATTLE_BEATS_R450__?.sentence?.('ep1a09',window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__.ROWS.ep1a09.lines[0])}));check('주사실 보스전 자막이 바뀐 글로 나온다',c.b==='서랍 깊은 곳에서 작은 약병을 찾았다.',c);
// 곁일 창(수비대원)
await p.evaluate(z=>window.__STORYWORLD_SAMONG_R103__.goZone(z),'sz115-S06-3');await p.waitForFunction(()=>!loading&&room?.exploration?.samongR115?.zone==='sz115-S06-3',null,{timeout:240000});await skip();
const q=await p.evaluate(()=>{for(let i=0;i<20;i++){try{tick(.05);}catch(_){}for(let k=0;k<160&&storyScene;k++)advanceScene();}const n=(room.props||[]).find(o=>o?.r840NPC);if(!n)return{npc:false,props:(room.props||[]).map(o=>Object.keys(o).filter(k=>/r840/.test(k))).flat()};player.x=n.x+.6;player.y=n.y+.6;try{interact();}catch(e){return{err:String(e)};}return{npc:true,text:document.querySelector('.questR840')?.textContent||''};});
check('곁일 창의 인용이 바뀐 글로 나온다',/고출력 음파 공진에 휩쓸려 피를 흘리며/.test(q.text||'')&&!/내장/.test(q.text||''),q);if(q.text)await p.screenshot({path:OUT+'/quest.jpg',type:'jpeg',quality:82});
check('페이지 오류 없음',!errors.length,errors.slice(0,3));await b.close();console.log(JSON.stringify({total,failed:fails}));process.exit(fails?1:0);
