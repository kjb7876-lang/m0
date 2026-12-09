// R1453 브라우저 검사(헤드리스) — 빌드된 게임을 띄운 뒤, 스토리·무한생존·영화 모드·기록 창이 함께 읽는 지역 기록(regions[].records)과
// 서사 특수 문단(프롤로그·최종장)이 사용자 편집본 문단과 같은지, 편집으로 빠진 옛 문장이 남지 않았는지 본다.
// 사용: (site 폴더를 정적 서버로 띄운 뒤) node r96/qa/r1453/r1453-browser.cjs http://127.0.0.1:4396/
'use strict';
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'../../..'),URL_=(process.argv[2]||'http://127.0.0.1:4396/')+'?cdn=off';
const L=fs.readFileSync(path.join(root,'story-source/hapil-user-edit-20261209.txt'),'utf8').replace(/\r\n/g,'\n').split('\n');
const end=L.findIndex(l=>l.trim()==='[finale.core-preserved.007]')+3;const ed={};let cur=null;
for(const l of L.slice(0,end)){const m=l.trim().match(/^\[([A-Za-z0-9\-]+(?:\.[a-z\-]+)?)\.(\d{3})\]$/);if(m){cur=[];(ed[m[1]]=ed[m[1]]||[])[+m[2]-1]=cur;continue;}if(!cur)continue;if(!l.trim()||l.startsWith('── ')||l.startsWith('====')){if(cur.length)cur=null;continue;}cur.push(l.trim());}
const norm=s=>String(s).replace(/\s+/g,' ').trim();
const want={};for(const[k,v]of Object.entries(ed))want[k]=v.map(x=>norm(x.join(' ')));
let n=0,failed=0;const ok=(name,c,d='')=>{n++;if(!c)failed++;console.log((c?'PASS ':'FAIL ')+name+(c||d===''?'':' :: '+JSON.stringify(d).slice(0,300)));};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto(URL_,{waitUntil:'domcontentloaded',timeout:120000});
 await p.waitForFunction(()=>typeof regions!=='undefined'&&regions.length>10,null,{timeout:180000});await p.waitForTimeout(3000);
 const got=await p.evaluate(()=>{const z={};for(const d of regions){const t=[];for(const r of d.records||[]){for(const k of['pre','post','firstPost','awakenPre','body'])if(typeof r[k]==='string')t.push(r[k]);for(const q of r.paragraphs||[])if(typeof q==='string')t.push(q);}z[d.id]=(z[d.id]||'')+' '+t.join(' ');}
  const A=window.__STORYWORLD_AGE15_TEXT_R1054__;const age=t=>A?A.fix(t):t;
  const R75=window.__STORYWORLD_STORY_DATA_R75__?.specialTexts||{};return{age15:null,z,special:{pre:R75['prologue.pre'],post:R75['prologue.post'],fin:R75['finale.core-preserved']},r106:window.__STORYWORLD_STORY_R106__?.inspect?.()};});
 // 15세 순화(R1054)는 편집본 위에 그대로 적용되므로 기대 문단에도 같은 순화를 건다
 const fixed=await p.evaluate(W=>{const A=window.__STORYWORLD_AGE15_TEXT_R1054__;const o={};for(const[k,v]of Object.entries(W))o[k]=v.map(t=>A?A.fix(t):t);return o;},want);for(const k of Object.keys(want))want[k]=fixed[k].map(norm);
 const flat=k=>norm(got.z[k]||'');const miss=[];let cnt=0;
 for(const[k,v]of Object.entries(want)){if(k.includes('.'))continue;v.forEach((t,i)=>{cnt++;if(!flat(k).includes(t))miss.push(k+'.'+(i+1));});}
 ok('region records (story·survival·cinema·journal source) hold every edited zone paragraph ('+cnt+')',cnt>300&&!miss.length,miss.slice(0,6));
 ok('prologue and finale special texts equal the edit',norm(got.special.pre)===want['prologue.pre'].join(' ')&&norm(got.special.post)===want['prologue.post'].join(' ')&&norm(got.special.fin)===want['finale.core-preserved'].join(' '));
 const gone=['그것들은 죽은 수호자들의 머리였다.','나는 두 이름을 흘려들으며 내가 누울 자리를 확인했다.','그는 곧바로 다음 접시를 집어 들었다.','돼지와 두꺼비를 닮은 베엘제붑이 식칼과 프라이팬을 마구 던졌다.'];
 const left=gone.filter(s=>Object.values(got.z).some(t=>norm(t).includes(s)));ok('sentences the user removed are gone from region records',!left.length,left);
 ok('R106 overlay patched 62 zones without errors',got.r106?.zones===62&&got.r106?.errors===0,got.r106);
 ok('no page errors while booting',!errs.length,errs);
 await b.close();console.log(JSON.stringify({total:n,failed}));process.exit(failed?1:0);})().catch(e=>{console.error(e);process.exit(2);});
