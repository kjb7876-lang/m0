// R1467 브라우저 검사(헤드리스) — 빌드된 게임을 띄워 스토리 정본·사몽 원문(전역)에 편집본 v4 문장이 있고,
// 어미를 고치기 전 문장이 어느 전역 데이터·지역 기록·portable-data 에도 남지 않았는지, 새 문장마다 녹음이 이어지는지 본다.
// 사용: (site 폴더를 정적 서버로 띄운 뒤) node r96/qa/r1467/r1467-browser.cjs http://127.0.0.1:4396/
'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const URL_=(process.argv[2]||'http://127.0.0.1:4396/')+'?cdn=off';
const root=path.resolve(__dirname,'../../..');
const lines=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n').split('\n');
const paras=f=>{const L=lines(f),en=L.findIndex((l,i)=>i>2000&&l.trim()==='사몽역행'),out={};let cur=null,key=null;for(const l of L.slice(0,en)){const m=l.trim().match(/^\[([A-Za-z0-9\-]+(?:\.[a-z\-]+)?\.\d{3})\]$/);if(m){key=m[1];cur=out[key]=[];continue;}if(!cur)continue;if(!l.trim()||l.startsWith('── ')||l.startsWith('====')||/^  \S/.test(l)){if(cur.length)cur=null;continue;}cur.push(l.trim());}for(const k in out)out[k]=out[k].join('\n');return out;};
const sent=t=>{const o=[];String(t).split(/\n\s*\n/).forEach(p=>{p=p.replace(/\s+/g,' ').trim();if(!p)return;(p.match(/[^.?!…。]+(?:[.?!…。]+["”’」』)]*|$)/g)||[p]).forEach(r=>{r=r.trim();if(r)o.push(r);});});return o;};
const v4=paras('story-source/hapil-user-edit-20261210-v4.txt'),prev=paras('story-source/hapil-user-edit-20261209b.txt');
const NEW=[],OLD=[];for(const k of Object.keys(v4)){if(v4[k]===prev[k])continue;const a=sent(prev[k]),b=sent(v4[k]);b.forEach((s,i)=>{if(s!==a[i]){NEW.push(s);OLD.push(a[i]);}});}
const allNew=new Set(Object.values(v4).flatMap(sent));const OLDX=OLD.filter(o=>o&&!allNew.has(o));
let n=0,failed=0;const ok=(name,c,d='')=>{n++;if(!c)failed++;console.log((c?'PASS ':'FAIL ')+name+(c||d===''?'':' :: '+JSON.stringify(d).slice(0,300)));};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto(URL_,{waitUntil:'domcontentloaded',timeout:120000});
 await p.waitForFunction(()=>typeof regions!=='undefined'&&regions.length>10&&window.__STORYWORLD_SAMONG_TEXT_R103__&&window.__STORYWORLD_STORY_CANON_R106__,null,{timeout:180000});await p.waitForTimeout(3000);
 const r=await p.evaluate(([OLD,NEW])=>{const norm=s=>String(s).replace(/\s+/g,' ');const S=window.__STORYWORLD_SAMONG_TEXT_R103__,C=window.__STORYWORLD_STORY_CANON_R106__;
  const txt=norm(Object.values(S.sections).flatMap(s=>s.blocks.flatMap(b=>b.paras)).join(' ')+' '+C.prologue.pre+' '+C.prologue.post+' '+C.finale.text+' '+Object.values(C.zones).flatMap(z=>z.blocks.flatMap(b=>b.paras)).join(' '));
  const hits=new Set();const seen=new WeakSet();const walk=(x,path,d)=>{if(!x||typeof x!=='object'||seen.has(x)||d>9)return;seen.add(x);let ks;try{ks=Object.keys(x)}catch(_){return}for(const k of ks){let v;try{v=x[k]}catch(_){continue}if(typeof v==='string'){if(v.length>=10){const t=norm(v);for(const o of OLD)if(t.includes(o))hits.add(path+': '+o.slice(0,20));}}else if(v&&typeof v==='object'&&!(v instanceof Node))walk(v,path+'.'+k,d+1);}};
  for(const k of Object.keys(window)){if(['window','self','top','parent','frames','globalThis'].includes(k))continue;let v;try{v=window[k]}catch(_){continue}if(v&&typeof v==='object'&&!(v instanceof Node))walk(v,k,0);}
  try{walk(regions,'regions',0);}catch(_){}
  const pd=norm(document.getElementById('portable-data')?.textContent||'');for(const o of OLD)if(pd.includes(o))hits.add('portable-data: '+o.slice(0,20));
  const V=window.__STORYWORLD_VOICE_R381__;return{newIn:NEW.filter(s=>txt.includes(s)).length,hits:[...hits],voiced:NEW.filter(s=>V&&V.has(s)).length};},[OLDX,NEW]);
 ok('v4 changed sentences collected ('+NEW.length+')',NEW.length>=250&&OLDX.length>=200,{NEW:NEW.length,OLD:OLDX.length});
 ok('story canon + samong text carry every edited sentence',r.newIn===NEW.length,r.newIn);
 ok('earlier wording is nowhere in runtime data',!r.hits.length,r.hits.slice(0,6));
 ok('every edited sentence finds a recording (earlier take reused)',r.voiced===NEW.length,r.voiced);
 ok('no page errors while booting',!errs.length,errs);
 await b.close();console.log(JSON.stringify({total:n,failed}));process.exit(failed?1:0);})().catch(e=>{console.error(e);process.exit(2);});
