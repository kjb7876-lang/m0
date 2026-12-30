// R3930 다음 맵 그림 — 브라우저 검사. R3930_URL=http://127.0.0.1:4411/m0/ [SHOT=폴더] node r3930-browser.mjs [flow,phone,save,fail,off]
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright');
const URL_=process.env.R3930_URL||'http://127.0.0.1:4411/m0/',SHOT=process.env.SHOT||'',only=process.argv[2]?.split(','),want=k=>!only||only.includes(k);let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,!c&&d!==undefined?JSON.stringify(d).slice(0,600):'');};
const skip=p=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!loading)closePanel(true);});
async function open(W,H,o={}){const b=await chromium.launch(),c=await b.newContext({viewport:{width:W,height:H},hasTouch:!!o.touch,isMobile:!!o.touch}),p=await c.newPage();p.setDefaultTimeout(200000);p.errs=[];p.req=[];p.on('pageerror',e=>p.errs.push(String(e).slice(0,240)));p.on('request',r=>p.req.push(decodeURIComponent(r.url())));
 await p.addInitScript(o=>{localStorage.setItem('storyworld.r1043.perf7','{"step":6}');if(o.off)localStorage.setItem('storyworld.r3930.card','off');
  // 불러오는 창이 뜰 때마다 무엇이 보였는지 적는다
  window.__V=[];const look=()=>{const P=document.getElementById('panel');if(!P||!P.classList.contains('r2066V')||P.classList.contains('x-boot'))return;const a=P.querySelector('.x-art'),h=P.querySelector('h2');if(!a||!h)return;const q={name:h.textContent,part:P.querySelector('.x-part')?.textContent||'',art:decodeURIComponent(getComputedStyle(a).backgroundImage)},l=__V[__V.length-1];if(!l||l.name!==q.name||l.art!==q.art)__V.push(q);};
  const go=()=>{const P=document.getElementById('panel');if(!P)return setTimeout(go,5);new MutationObserver(()=>queueMicrotask(()=>queueMicrotask(look))).observe(P,{childList:true,subtree:true,attributes:true});};go();},o);
 if(o.fail)await p.route('**/assets/r3930/**',r=>r.abort());
 await p.goto(URL_,{timeout:240000});return {b,p};}
const start=async p=>{await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading);await skip(p);await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>!loading);await skip(p);};
const at=(p,id)=>p.waitForFunction(id=>!loading&&(/^sz\d/.test(id)?room?.samongR103?.zone===id:room?.id===id&&!room.samongR103),id,{timeout:200000});
// 막이 떠 있는 동안 그림이 다 그려진 모습을 찍는다(엔진의 준비는 그대로 두고 막만 잡아 둔다)
async function go(p,id,shot){await p.evaluate(()=>{__V.length=0;});await p.evaluate(id=>{if(room)room.engaged=false;if(/^sz\d/.test(id))window.__STORYWORLD_SAMONG_R103__.goZone(id);else enterRegion(id,null,{layer:'STORY',restore:true,noStory:true});},id);
 if(shot&&SHOT){await p.waitForFunction(()=>__V.length>0);await p.waitForTimeout(500);await p.screenshot({path:SHOT+'/'+shot+'.jpg',type:'jpeg',quality:90});}
 await at(p,id);const v=await p.evaluate(()=>__V.slice());await skip(p);return v;}
const title=(p,id)=>p.evaluate(id=>/^sz\d/.test(id)?Object.values(window.__STORYWORLD_SAMONG_ZONES_R115__.chapters).flat().find(z=>z.id===id).title:regionById[id].title,id);
const jobs=[];
if(want('flow'))jobs.push(async()=>{const {b,p}=await open(1280,720);try{await start(p);const old=await p.evaluate(()=>Object.fromEntries(regions.map(r=>[r.id,r.map])));
 for(const id of ['dist03','sz115-S01-3','sz115-RD-7','ep1b05']){p.req.length=0;const v=await go(p,id,'veil-'+id),t=await title(p,id);
  ok(v.length&&v.every(x=>x.name.replace(/^사몽 · /,'')===t),id+' 불러오는 창의 이름이 가는 곳 이름('+t+')',v);ok(v.length&&v.every(x=>x.art.includes('assets/r3930/'+id+'.webp')),id+' 그림이 지금 맵을 찍은 그림',v);
  if(/^sz\d/.test(id)){const host=await p.evaluate(()=>regionById[zone].title);ok(!v.some(x=>x.name.includes(host)&&host!==t),id+' 빌려 온 지역('+host+') 이름이 안 나옴',v);ok(v.every(x=>/^제\d+부/.test(x.part)),id+' 장 이름',v);}
  const host=await p.evaluate(()=>zone);ok(!p.req.some(u=>u.includes(old[host].replace(/^\.\//,''))),id+' 옛 원화를 받지 않음',p.req.filter(u=>u.includes(old[host])));}
 await p.waitForTimeout(9000);const I=await p.evaluate(()=>window.__STORYWORLD_MAP_CARD_R3930__.inspect());ok(I.ahead.length>0&&I.ahead.length<=4&&I.stats.errors===0,'다음 맵 그림을 한 장씩만 미리 받음',I);
 // 난이도 창
 await p.evaluate(()=>{window.__STORYWORLD_CHEAT777__.deactivate?.();});ok(!p.errs.length,'오류 없음',p.errs);}finally{await b.close();}});
if(want('phone'))jobs.push(async()=>{for(const [k,W,H] of [['land',844,390],['port',390,844]]){const {b,p}=await open(W,H,{touch:1});try{await start(p);for(const id of ['dist00','sz115-S01-1']){const v=await go(p,id,'veil-'+k+'-'+id);ok(v.length&&v.every(x=>x.art.includes('assets/r3930/'+id+'.webp')),k+' '+id+' 휴대폰 크기에서도 지금 맵 그림',v);}ok(!p.errs.length,k+' 오류 없음',p.errs);}finally{await b.close();}}});
if(want('save'))jobs.push(async()=>{const {b,p}=await open(1280,720);try{await start(p);await go(p,'sz115-S01-3');const raw=await p.evaluate(()=>JSON.parse(JSON.stringify(serializeSave())));ok(raw.layer==='DREAM'&&raw.samongR103?.zone==='sz115-S01-3','사몽 구역에서 저장됨',{l:raw.layer,s:raw.samongR103&&{a:raw.samongR103.active,z:raw.samongR103.zone,e:raw.samongR103.ep}});
 const c=await p.evaluate(r=>window.__STORYWORLD_MAP_CARD_R3930__.saved(r),raw);ok(c?.src==='assets/r3930/sz115-S01-3.webp'&&c.name,'이어하기: 저장된 사몽 구역의 그림',c);
 const d=await p.evaluate(r=>window.__STORYWORLD_MAP_CARD_R3930__.saved({...r,layer:'STORY',zone:'dist03',samongR103:null}),raw);ok(d?.src==='assets/r3930/dist03.webp'&&!d.name,'이어하기: 본편 저장이면 그 지역의 그림',d);}finally{await b.close();}});
if(want('fail'))jobs.push(async()=>{const {b,p}=await open(1280,720,{fail:1});try{await start(p);const v=await go(p,'dist03','veil-fail');const old=await p.evaluate(()=>regionById.dist03.map);await p.waitForTimeout(300);ok(v.length&&v[v.length-1].art.includes(old.replace(/^\.\//,'')),'새 그림을 못 받으면 예전 그림',v);ok(!p.errs.length,'오류 없음',p.errs);}finally{await b.close();}});
if(want('off'))jobs.push(async()=>{const {b,p}=await open(1280,720,{off:1});try{await start(p);const v=await go(p,'dist03','veil-off');ok(v.length&&v.every(x=>!x.art.includes('r3930')&&/url/.test(x.art)),'끄면 예전 그림 그대로',v);ok(!p.req.some(u=>u.includes('assets/r3930/')),'끄면 새 그림을 받지 않음');}finally{await b.close();}});
const run=async()=>{for(let j;j=jobs.shift();)try{await j();}catch(e){ok(false,'끝까지 돎',String(e).slice(0,400));}};
await Promise.all([run(),run()]);console.log((n-bad)+'/'+n);process.exit(bad?1:0);
