// R1521 CPU check — 사용자 편집본(2026-12-21, story-source/hapil-user-edit-20261221-samong-reverse-ending.txt)의
// 사몽역행(R-00~R-17)·미카엘라 엔딩(M1~M3)·종장·윤서하의 진료기록 문단이 사몽 원문(samong-text-r103.js)에
// 그대로 들어갔는지, 예전 문장이 다른 오버레이·사본에 남지 않았는지, 앵커·15세 규칙이 새 글에 맞는지 본다.
// 사용자: "오디오 녹음은 내일쯤 다시" → 이번엔 텍스트만. 새 문장의 mp3 는 만들지 않고(없으면 영화 모드가 무음으로 넘김) 예전 mp3 를 새 문장에 복사하지도 않는다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const root=path.resolve(__dirname,'../../..'),R=p=>path.join(root,p),src=f=>fs.readFileSync(R('r96/client-source/'+f),'utf8');
let n=0,failed=0;const ok=(name,c,d='')=>{n++;if(!c)failed++;console.log((c?'PASS ':'FAIL ')+name+(c||d===''?'':' :: '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,300)));};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const ED='story-source/hapil-user-edit-20261221-samong-reverse-ending.txt';
ok('edit kept byte-for-byte',fs.existsSync(R(ED))&&sha(fs.readFileSync(R(ED)))==='18f2f121b0639e2daaec4df428d3ea7d6357eb205485cca57b48a6ad737d4d7c');
const L=fs.readFileSync(R(ED),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').split('\n');
const ed={};{let cur=null;for(const l of L){const m=l.trim().match(/^\[([A-Za-z0-9\-]+)\.(\d{3})\]$/);if(m){cur=[];(ed[m[1]]=ed[m[1]]||[])[+m[2]-1]=cur;continue;}if(!cur)continue;
 if(!l.trim()||l.startsWith('── ')||l.startsWith('====')){if(cur.length)cur=null;continue;}cur.push(l.trim());}for(const k in ed)ed[k]=ed[k].map(x=>x.join('\n'));}
const KEYS=[...Array(18).keys()].map(i=>'R-'+String(i).padStart(2,'0')).concat(['M1','M2','M3','epilogue','record']);
ok('edit scope = R-00..R-17 + M1~M3 + epilogue + record (23 sections, 588 paragraphs)',JSON.stringify(Object.keys(ed))===JSON.stringify(KEYS)&&Object.values(ed).reduce((a,v)=>a+v.length,0)===588,Object.keys(ed));
const win={};const ctx=vm.createContext({window:win,console});for(const f of['samong-text-r103.js','voice-r381-data.js'])vm.runInContext(src(f),ctx,{filename:f});
const S=win.__STORYWORLD_SAMONG_TEXT_R103__,VD=win.__STORYWORLD_VOICE_R381_DATA__;
const GS=k=>S.sections[k].blocks.flatMap(b=>b.paras);
const bad=[];let c=0;for(const[k,P]of Object.entries(ed)){const g=GS(k);if(g.length!==P.length){bad.push(k+' count '+g.length+'/'+P.length);continue;}P.forEach((p,i)=>{c++;if(g[i]!==p)bad.push(k+'.'+(i+1));});}
ok('사몽역행·엔딩 paragraphs equal the edit ('+c+')',c===588&&!bad.length,bad.slice(0,5));
ok('45 sections kept',Object.keys(S.sections).length===45);
// 앞부분(서문~S-07)은 R1467 편집본 v4 그대로
{const V4=fs.readFileSync(R('story-source/hapil-user-edit-20261210-v4.txt'),'utf8').replace(/\r\n/g,'\n').split('\n');const st=V4.findIndex(l=>l.startsWith('사몽 — 서문과 에피소드')),p0=V4.findIndex((l,i)=>i>st&&l.trim()==='[prelude.001]'),en=V4.findIndex((l,i)=>i>p0&&l.trim()==='사몽역행');
 const e4={};let cur=null;for(const l of V4.slice(st,en)){const m=l.trim().match(/^\[([A-Za-z0-9\-]+)\.(\d{3})\]$/);if(m){cur=[];(e4[m[1]]=e4[m[1]]||[])[+m[2]-1]=cur;continue;}if(!cur)continue;if(!l.trim()||l.startsWith('── ')||l.startsWith('====')||/^  \S/.test(l)){if(cur.length)cur=null;continue;}cur.push(l.trim());}
 let cmpd=0;const b2=[];for(const[k,P]of Object.entries(e4)){if(!S.sections[k])continue;cmpd++;const g=GS(k);P.forEach((p,i)=>{if(g[i]!==p.join('\n'))b2.push(k+'.'+(i+1));});}ok('서문~S-07 still equal v4',!b2.length&&cmpd===21,b2.slice(0,4));}
// 예전 문장이 어디에도 남지 않음
// 예전 문장: R448 총집본(story-source/hapil-canon-r448-samong-aspect.txt)에 있던 문장 중 지금 게임 글(사몽 원문·스토리 정본)에 없는 것. (git 이력에 기대지 않아 CI 에서도 같다)
const sent=t=>{const o=[];String(t).split(/\n\s*\n/).forEach(p=>{p=p.replace(/\s+/g,' ').trim();if(!p)return;(p.match(/[^.?!…。]+(?:[.?!…。]+["”’」』)]*|$)/g)||[p]).forEach(r=>{r=r.trim();if(r)o.push(r);});});return o;};
vm.runInContext(src('story-canon-r106-data.js'),ctx);const CN=win.__STORYWORLD_STORY_CANON_R106__;
const cur=new Set();for(const k of Object.keys(S.sections))for(const p of GS(k))sent(p).forEach(s=>cur.add(s));
for(const z of Object.values(CN.zones))for(const b of z.blocks)for(const p of b.paras)sent(p).forEach(s=>cur.add(s));
for(const p of CN.prologue.pre.split('\n\n').concat(CN.prologue.post.split('\n\n'),CN.finale.text.split('\n\n')))sent(p).forEach(s=>cur.add(s));
let r448t=fs.readFileSync(R('story-source/hapil-canon-r448-samong-aspect.txt'),'utf8').replace(/\r\n/g,'\n');r448t=r448t.slice(r448t.search(/R-00\./));
const olds=new Set();for(const s of sent(r448t.split('\n').filter(l=>!/^\[.*\]$|^=+$|^── /.test(l.trim())).join('\n\n')))if(s.length>=14&&/[.?!…。”’"]$/.test(s)&&!/──/.test(s)&&!cur.has(s))olds.add(s);
const left=[];const ageFile=src('age15-text-r1054.js');
for(const dir of['r96/client-source/','r96/runtime-text/'])for(const f of fs.readdirSync(R(dir))){if(!f.endsWith('.js')||f==='age15-text-r1054.js'||f==='samong-text-r103.js')continue;const t=fs.readFileSync(R(dir+f),'utf8');for(const o of olds)if(t.includes(o))left.push(dir+f+': '+o.slice(0,24));}
ok('no earlier wording left in client-source or runtime-text ('+olds.size+')',olds.size>300&&!left.length,left.slice(0,4));
// 15세 규칙: from 이 새 글에 있거나(적용됨) 예전 문장도 새 글에도 없으면 안 된다 → 남은 규칙은 모두 새 원문에서 찾아야 한다
{const m=[...ageFile.matchAll(/\{at:\['samong','(R-\d\d)'\],from:'([^']*)',\s*to:'([^']*)'\}/g)];const dead=m.filter(([,k,f])=>!GS(k).some(p=>p.includes(f))).map(x=>x[1]+':'+x[2].slice(0,16));
 ok('15세 규칙(R-00·R-09)은 새 글에서도 찾아 바꾼다 — 안 맞는 규칙 없음 ('+m.length+')',m.length>=2&&!dead.length,dead);}
const same=['samong-text-r103.js','voice-r381-data.js','samong-zones-r115-data.js','age15-text-r1054.js'].filter(f=>src(f)!==fs.readFileSync(R('r96/runtime-text/'+f),'utf8'));
ok('runtime-text copies match client-source',!same.length,same);
ok('voice id list sorted and unique',VD.ids.every((x,i)=>!i||VD.ids[i-1]<x));
// 앵커: 구역 단서 시작 글이 새 문단 시작과 맞음
const zw={};const zc=vm.createContext({window:zw,console});for(const f of['samong-text-r103.js','samong-zones-r115-data.js'])vm.runInContext(src(f),zc,{filename:f});
const ZD=zw.__STORYWORLD_SAMONG_ZONES_R115_DATA__||zw.__STORYWORLD_SAMONG_ZONES_R115__;
ok('zones data loads',!!ZD);
const refs=[];(function walk(o){if(!o||typeof o!=='object')return;if(typeof o.key==='string'&&typeof o.sub==='string')refs.push(o);for(const v of Object.values(o))walk(v);})(ZD);
const gp=k=>(zw.__STORYWORLD_SAMONG_TEXT_R103__.sections[k]?.blocks||[]).flatMap(b=>b.paras);
const miss=refs.filter(r=>!gp(r.key).some(p=>p.startsWith(r.sub))).map(r=>r.key+':'+r.sub);
ok('every zone anchor starts a paragraph ('+refs.length+')',refs.length>100&&!miss.length,miss.slice(0,6));
const idxBad=refs.filter(r=>r.i!==undefined&&gp(r.key).findIndex(p=>p.startsWith(r.sub))!==r.i).map(r=>r.key+':'+r.i);
ok('anchor index i matches the paragraph start',!idxBad.length,idxBad.slice(0,6));
console.log(JSON.stringify({total:n,failed}));process.exit(failed?1:0);
