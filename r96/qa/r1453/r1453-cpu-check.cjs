// R1453 CPU check — 사용자 본인 스토리 편집본(2026-12-09, story-source/hapil-user-edit-20261209.txt, 프롤로그~[finale.core-preserved.007])이
// 게임 정본 데이터·녹음 낭독·선화 컷씬 자막·전투 서사 박자·영상 자막·15세 순화 규칙 모두에 같은 문장으로 들어갔는지 본다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const root=path.resolve(__dirname,'../../..'),R=p=>path.join(root,p),src=f=>fs.readFileSync(R('r96/client-source/'+f),'utf8');
let n=0,failed=0;const ok=(name,c,d='')=>{n++;if(!c)failed++;console.log((c?'PASS ':'FAIL ')+name+(c||d===''?'':' :: '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,300)));};
const EDIT_SHA='ddcdd199d32ae4463e07526179a3266bcd41a749a5c7cf948b275c8564e07a1c';
const raw=fs.readFileSync(R('story-source/hapil-user-edit-20261209.txt'));
ok('user edit file kept byte-for-byte',crypto.createHash('sha256').update(raw).digest('hex')===EDIT_SHA);
// 편집본 문단(ID → 줄들). 편집 범위는 [finale.core-preserved.007] 까지.
// R1467(2026-12-10): 게임 대조는 사용자 최신 편집본 v4(어미 손질, 문단 ID·수 같음)로 한다. 위 해시 확인은 1판 원본 보존.
const L=fs.readFileSync(R('story-source/hapil-user-edit-20261210-v4.txt'),'utf8').replace(/\r\n/g,'\n').split('\n');const end=L.findIndex(l=>l.trim()==='[finale.core-preserved.007]')+3;
const ed={};let cur=null;for(const l of L.slice(0,end)){const m=l.trim().match(/^\[([A-Za-z0-9\-]+(?:\.[a-z\-]+)?)\.(\d{3})\]$/);
 if(m){cur=[];(ed[m[1]]=ed[m[1]]||[])[+m[2]-1]=cur;continue;}if(!cur)continue;if(!l.trim()||l.startsWith('── ')||l.startsWith('====')){if(cur.length)cur=null;continue;}cur.push(l.trim());}
const norm=s=>String(s).replace(/\s+/g,' ').trim();
const win={};const ctx=vm.createContext({window:win,console});
for(const f of['story-canon-r106-data.js','voice-r381-data.js','lineart-voice-r888-data.js'])vm.runInContext(src(f),ctx,{filename:f});
const C=win.__STORYWORLD_STORY_CANON_R106__;
const game={'prologue.pre':C.prologue.pre.split(/\n\n/),'prologue.post':C.prologue.post.split(/\n\n/),'finale.core-preserved':C.finale.text.split(/\n\n/)};
for(const[k,z]of Object.entries(C.zones))game[k]=z.blocks.flatMap(b=>b.paras);
const miss=[],cnt=[];let paras=0;
for(const[k,E]of Object.entries(ed)){const G=game[k];if(!G||G.length!==E.length){cnt.push(k+' '+(G&&G.length)+'/'+E.length);continue;}
 E.forEach((lines,i)=>{paras++;if(G[i]!==lines.join('\n'))miss.push(k+'.'+String(i+1).padStart(3,'0'));});}
ok('every edited paragraph id exists in game data with same count (62 zones + prologue + finale)',!cnt.length&&Object.keys(ed).length===65,cnt);
ok('game paragraphs equal the user edit exactly ('+paras+')',paras===317&&!miss.length,miss.slice(0,5));
ok('no game zone left out of the edit',Object.keys(game).every(k=>ed[k]),Object.keys(game).filter(k=>!ed[k]));
const zid=Object.entries(C.zones).every(([k,z])=>z.bodySHA256===crypto.createHash('sha256').update(z.blocks.flatMap(b=>b.paras).join('\n\n')).digest('hex'));
ok('zone bodySHA256 matches paragraphs',zid);
// 문장 나누기(R370 sentences) → 녹음 id
const sent=t=>{const out=[];String(t).split(/\n\s*\n/).forEach(p=>{p=p.replace(/\s+/g,' ').trim();if(!p)return;(p.match(/[^.?!…。]+(?:[.?!…。]+["”’」』)]*|$)/g)||[p]).forEach(r=>{r=r.trim();if(r)out.push(r);});});return out;};
const idOf=s=>crypto.createHash('sha1').update(s.trim()).digest('hex').slice(0,16);
const IDS=new Set(win.__STORYWORLD_VOICE_R381_DATA__.ids);
const EDP=k=>(ed[k]||[]).map(x=>x.join('\n'));const all=[];for(const k of Object.keys(ed))for(const p of EDP(k))all.push(...sent(p));
const noRec=all.filter(s=>/[0-9A-Za-z가-힣]/.test(s)&&!IDS.has(idOf(s)));
ok('every edited sentence has a recording ('+all.length+')',all.length>1500&&!noRec.length,noRec.slice(0,3));
const mp3=[...IDS].filter(i=>all.some(s=>idOf(s)===i)).filter(i=>!fs.existsSync(R('r96/runtime-text/assets/r381/voice/'+i+'.mp3')));
ok('recordings of edited sentences exist as files',!mp3.length,mp3.slice(0,3));
// 비교 기준은 게임 데이터가 아니라 편집본 원문이다.
const zoneFlat=k=>k==='prologue'?norm(EDP('prologue.pre').concat(EDP('prologue.post')).join(' ')):norm(EDP(k).join(' '));
// 선화 컷씬 자막: 모든 줄이 그 지역 정본 문장 그대로 + 녹음 길이표
const caps=[];for(let r=881;r<=887;r++){const t=src('lineart-scenes-r'+r+'.js');for(const m of t.matchAll(/zone:'([^']+)'[^\n]*\n?\s*subs:\[([\s\S]*?)\]\]/g))for(const s of m[2].matchAll(/\[[\d.]+,[\d.]+,'([^']+)'/g))caps.push([m[1],s[1]]);}
const zoneSent=z=>sent(z==='prologue'?EDP('prologue.pre').concat(EDP('prologue.post')).join('\n\n'):EDP(z).join('\n\n'));
const badCap=caps.filter(([z,t])=>!zoneSent(z).includes(t));
ok('line-art captions found ('+caps.length+')',caps.length>=150,caps.length);
ok('every line-art caption is one whole edited canon sentence',!badCap.length,badCap.slice(0,3));
const DUR=win.__STORYWORLD_LINEART_VOICE_R888__.dur;const noDur=caps.filter(([,t])=>!(idOf(t) in DUR));
ok('every line-art caption has a voice length',!noDur.length,noDur.slice(0,3));
// 전투 서사 박자(R450)·탐식 위장(R1345)·최종장 박자(R950)·보스 연출(R568)
const beats=[...src('battle-beats-r450.js').matchAll(/\['([^']+)','([^']+)','([a-z]+)','([^']+)'\]/g)];
const badBeat=beats.filter(m=>!zoneFlat(m[1]).includes(m[4])).map(m=>m[1]+' '+m[3]+' '+m[4]);
ok('all R450 battle beats ('+beats.length+') resolve in the edited zone text',beats.length>=29&&!badBeat.length,badBeat);
const beat=src('gut-writhe-r1345.js').match(/const BEAT='([^']+)'/)[1],b04=beats.find(m=>m[1]==='ep1b04'&&m[3]==='half');
ok('R1345 gut-writhe cue text is inside the ep1b04 half beat sentence',!!b04&&zoneFlat('ep1b04').includes(beat)&&sent(zoneFlat('ep1b04')).some(s=>s.includes(beat)&&s.includes(b04[4])));
const fin=[...src('finale-r950.js').split('const BEATS=')[1].split('});')[0].matchAll(/:'([^']+)'/g)].map(m=>m[1]).filter(x=>!zoneFlat('cult04').includes(x));
ok('R950 finale beats resolve',!fin.length,fin);
// 환도 추락 영상(R617) 자막
const cues=[...src('hwando-fall-video-r617.js').matchAll(/\[[\d.]+,[\d.]+,'([^']+)'\]/g)].map(m=>m[1]);const inZ=t=>{const q=t.replace(/…$/,'');return ['last301','last302'].some(z=>zoneFlat(z).includes(q));};const badCue=cues.filter(t=>!inZ(t));
ok('R617 video captions are edited canon sentences ('+cues.length+')',cues.length>=2&&!badCue.length,badCue);
// 15세 순화(R1054): 정본 규칙이 가리키는 원문이 편집본에 실제로 있다(헛도는 규칙 없음)
const age=src('age15-text-r1054.js');const canonRules=[...age.matchAll(/\{at:\['canon','([^']+)'\],(?:from:'([^']+)'|multi:\[([\s\S]*?)\]\})/g)];
const dead=[];for(const m of canonRules){const froms=m[2]?[m[2]]:[...m[3].matchAll(/\['([^']+)',/g)].map(x=>x[1]);for(const f of froms)if(!zoneFlat(m[1]).includes(norm(f).replace(/\\n/g,' ')))dead.push(m[1]+':'+f.slice(0,20));}
ok('every R1054 canon rule still finds its text',canonRules.length>=1&&!dead.length,dead);
console.log(JSON.stringify({total:n,failed}));process.exit(failed?1:0);
