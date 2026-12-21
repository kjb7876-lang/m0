// R1467 CPU check — 사용자 편집본 v4(2026-12-10, story-source/hapil-user-edit-20261210-v4.txt, 사몽역행 전까지)가
// 스토리 정본(story-canon-r106-data.js)과 사몽 원문(samong-text-r103.js, 서문~S-07)에 그대로 들어갔는지 본다.
// 사용자: "오디오는 기존 그대로, 텍스트만" → 어미만 바뀐 문장은 예전 녹음 mp3 를 새 문장 id 로 똑같이 복사해 이어 쓴다(새 녹음 없음).
// 사몽역행(R-xx)·M·epilogue·record·미카엘라 엔딩은 범위 밖이라 그대로여야 한다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const root=path.resolve(__dirname,'../../..'),R=p=>path.join(root,p),src=f=>fs.readFileSync(R('r96/client-source/'+f),'utf8');
let n=0,failed=0;const ok=(name,c,d='')=>{n++;if(!c)failed++;console.log((c?'PASS ':'FAIL ')+name+(c||d===''?'':' :: '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,300)));};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const V4='story-source/hapil-user-edit-20261210-v4.txt',PREV='story-source/hapil-user-edit-20261209b.txt';
const exists=fs.existsSync(R(V4));
ok('v4 edit kept byte-for-byte',exists&&sha(fs.readFileSync(R(V4)))==='43c1ab0f67caf94aa9691ac35a5cfaee4516e121f248415cb43085356fe4e92b');
const lines=f=>fs.readFileSync(R(f),'utf8').replace(/\r\n/g,'\n').split('\n');
function parseFile(f){const L=lines(f);const parse=(a,b)=>{const ed={};let cur=null;for(const l of L.slice(a,b)){const m=l.trim().match(/^\[([A-Za-z0-9\-]+(?:\.[a-z\-]+)?)\.(\d{3})\]$/);if(m){cur=[];(ed[m[1]]=ed[m[1]]||[])[+m[2]-1]=cur;continue;}if(!cur)continue;
 if(!l.trim()||l.startsWith('── ')||l.startsWith('====')||/^  \S/.test(l)){if(cur.length)cur=null;continue;}cur.push(l.trim());}for(const k in ed)ed[k]=ed[k].map(x=>x.join('\n'));return ed;};
 const fin=L.findIndex(l=>l.trim()==='[finale.core-preserved.007]')+3,st=L.findIndex((l,i)=>i>fin&&l.startsWith('사몽 — 서문과 에피소드')),en=L.findIndex((l,i)=>i>st&&l.trim()==='사몽역행');
 return{story:parse(0,fin),sam:parse(st,en)};}
const ed=exists?parseFile(V4):{story:{},sam:{}},prev=parseFile(PREV);
const SAM_SCOPE=['prelude','threshold','S-01','S-02','S-03','S-04','S-05','DYS-01','DYS-02','DYS-03','DYS-04','DYS-05','DYS-06','DYS-07','DYS-08','DYS-09','DYS-10','DYS-11','DYS-12','DYS-13','S-07'];
ok('v4 scope = 65 story zones + 사몽 서문~S-07 (21 sections), stops before 사몽역행',Object.keys(ed.story).length===65&&JSON.stringify(Object.keys(ed.sam))===JSON.stringify(SAM_SCOPE),Object.keys(ed.sam));
const win={};const ctx=vm.createContext({window:win,console});for(const f of['samong-text-r103.js','voice-r381-data.js','story-canon-r106-data.js'])vm.runInContext(src(f),ctx,{filename:f});
const S=win.__STORYWORLD_SAMONG_TEXT_R103__,C=win.__STORYWORLD_STORY_CANON_R106__,VD=win.__STORYWORLD_VOICE_R381_DATA__;
const G=k=>k==='prologue.pre'?C.prologue.pre.split('\n\n'):k==='prologue.post'?C.prologue.post.split('\n\n'):k==='finale.core-preserved'?C.finale.text.split('\n\n'):C.zones[k].blocks.flatMap(b=>b.paras);
const GS=k=>S.sections[k].blocks.flatMap(b=>b.paras);
const cmp=(E,get)=>{const bad=[];let c=0;for(const[k,P]of Object.entries(E)){const g=get(k);if(g.length!==P.length){bad.push(k+' count '+g.length+'/'+P.length);continue;}P.forEach((p,i)=>{c++;if(g[i]!==p)bad.push(k+'.'+(i+1));});}return{bad,c};};
const a=cmp(ed.story,G);ok('story canon paragraphs equal v4 ('+a.c+')',a.c===317&&!a.bad.length,a.bad.slice(0,5));
const b=cmp(ed.sam,GS);ok('사몽 서문~S-07 paragraphs equal v4 ('+b.c+')',b.c>400&&!b.bad.length,b.bad.slice(0,5));
ok('zone bodySHA256 matches paragraphs',Object.values(C.zones).every(z=>z.bodySHA256===sha(z.blocks.flatMap(b=>b.paras).join('\n\n'))));
// 범위 밖(사몽역행·M·epilogue·record·S-06) 은 예전 정본(R448 총집본) 그대로
const r448=fs.readFileSync(R('story-source/hapil-canon-r448-samong-aspect.txt'),'utf8').replace(/\s+/g,' ');
// R1521(2026-12-21): 사몽역행 이후도 사용자 편집본(12-21)으로 바뀌었으므로 R448 총집본 또는 12-21 편집본 문단이면 통과한다.
const r1521=fs.readFileSync(R('story-source/hapil-user-edit-20261221-samong-reverse-ending.txt'),'utf8').replace(/\s+/g,' ');
const out=[];for(const k of Object.keys(S.sections))if(!SAM_SCOPE.includes(k))for(const p of GS(k))if(!r448.includes(p.replace(/\s+/g,' ').trim())&&!r1521.includes(p.replace(/\s+/g,' ').trim()))out.push(k+':'+p.slice(0,20));
ok('사몽역행 and later sections are R448 text or the 12-21 user edit',!out.length&&Object.keys(S.sections).length===45,out.slice(0,3));
// 녹음: 바뀐 문단은 문장 수가 같고, 새 문장 id 의 mp3 는 예전 문장 mp3 와 바이트가 같다
const sent=t=>{const o=[];String(t).split(/\n\s*\n/).forEach(p=>{p=p.replace(/\s+/g,' ').trim();if(!p)return;(p.match(/[^.?!…。]+(?:[.?!…。]+["”’」』)]*|$)/g)||[p]).forEach(r=>{r=r.trim();if(r)o.push(r);});});return o;};
const idOf=s=>crypto.createHash('sha1').update(s.trim()).digest('hex').slice(0,16),IDS=new Set(VD.ids),mp=i=>R('r96/runtime-text/assets/r381/voice/'+i+'.mp3');
const pairs=[],cntBad=[];for(const kind of['story','sam'])for(const[k,P]of Object.entries(ed[kind]))P.forEach((p,i)=>{const o=prev[kind][k][i];if(o===p)return;const ns=sent(p),os=sent(o);if(ns.length!==os.length){cntBad.push(k+'.'+(i+1));return;}ns.forEach((s,j)=>{if(s!==os[j])pairs.push([os[j],s]);});});
ok('changed paragraphs keep their sentence count (one take per sentence)',!cntBad.length&&pairs.length>=250,{cntBad,pairs:pairs.length});
const all=[];for(const kind of['story','sam'])for(const P of Object.values(ed[kind]))for(const p of P)all.push(...sent(p));
const noRec=all.filter(s=>/[0-9A-Za-z가-힣]/.test(s)&&!IDS.has(idOf(s))),noFile=all.filter(s=>IDS.has(idOf(s))&&!fs.existsSync(mp(idOf(s))));
ok('every v4 sentence has a recording id ('+all.length+')',all.length>3000&&!noRec.length,noRec.slice(0,3));
ok('every recording file exists',!noFile.length,noFile.slice(0,3));
const notCopy=pairs.filter(([o,s])=>!(fs.existsSync(mp(idOf(s)))&&fs.existsSync(mp(idOf(o)))&&sha(fs.readFileSync(mp(idOf(s))))===sha(fs.readFileSync(mp(idOf(o))))));
ok('changed sentences reuse the earlier take byte-for-byte (no new audio)',!notCopy.length,notCopy.slice(0,2));
ok('voice id list sorted and unique',VD.ids.every((x,i)=>!i||VD.ids[i-1]<x));
// 예전 어미 문장이 어떤 오버레이에도 남지 않음(퀘스트 NPC 기록 R840 포함), runtime-text 사본도 같음
const allNew=new Set(all),olds=pairs.map(p=>p[0]).filter(o=>!allNew.has(o)&&o.length>=12);const left=[];
for(const dir of['r96/client-source/','r96/runtime-text/'])for(const f of fs.readdirSync(R(dir))){if(!f.endsWith('.js'))continue;const t=fs.readFileSync(R(dir+f),'utf8');for(const o of olds)if(t.includes(o))left.push(dir+f+': '+o.slice(0,24));}
ok('no earlier wording left in client-source or runtime-text ('+olds.length+')',olds.length>=200&&!left.length,left.slice(0,4));
const lore=src('quest-r840.js');ok('R840 waiting-her lore follows v4 DYS-02.001',(()=>{const s=sent(ed.sam['DYS-02']?.[0]||'').find(x=>x.startsWith('민간인 대피 구역'));return !!s&&lore.includes(s);})());
const same=['story-canon-r106-data.js','samong-text-r103.js','voice-r381-data.js','quest-r840.js'].filter(f=>src(f)!==fs.readFileSync(R('r96/runtime-text/'+f),'utf8'));
ok('runtime-text copies match client-source',!same.length,same);
console.log(JSON.stringify({total:n,failed}));process.exit(failed?1:0);
