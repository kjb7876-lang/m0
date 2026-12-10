// R1457 CPU check — 사용자 편집본 2판(2026-12-09 14:05Z, story-source/hapil-user-edit-20261209b.txt)의 사몽 서문·문턱·S-01([S-01.019]까지)이
// 게임 사몽 원문 데이터(samong-text-r103.js)에 그대로 들어갔는지, 그 문장마다 녹음이 이어지는지(사용자: 오디오는 새로 만들지 않음 →
// 어미만 바뀐 문장은 예전 녹음을 같은 파일로 이어 씀), 다른 파일에 예전 문장이 남지 않았는지 본다. 스토리 부분은 1판(R1453)과 같아야 한다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const root=path.resolve(__dirname,'../../..'),R=p=>path.join(root,p),src=f=>fs.readFileSync(R('r96/client-source/'+f),'utf8');
let n=0,failed=0;const ok=(name,c,d='')=>{n++;if(!c)failed++;console.log((c?'PASS ':'FAIL ')+name+(c||d===''?'':' :: '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,300)));};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const raw=fs.readFileSync(R('story-source/hapil-user-edit-20261209b.txt'));
ok('second user edit kept byte-for-byte',sha(raw)==='301e2aaff2b43ffd8febca59ec9ef755083752eb8e7b87e18213041aa0d61ce8');
const L=raw.toString('utf8').replace(/\r\n/g,'\n').split('\n');
const parse=(a,b)=>{const ed={};let cur=null;for(const l of L.slice(a,b)){const m=l.trim().match(/^\[([A-Za-z0-9\-]+(?:\.[a-z\-]+)?)\.(\d{3})\]$/);if(m){cur=[];(ed[m[1]]=ed[m[1]]||[])[+m[2]-1]=cur;continue;}if(!cur)continue;
 if(!l.trim()||l.startsWith('── ')||l.startsWith('====')||/^  \S/.test(l)){if(cur.length)cur=null;continue;}cur.push(l.trim());}return ed;};
const fin=L.findIndex(l=>l.trim()==='[finale.core-preserved.007]')+3,st=L.findIndex((l,i)=>i>fin&&l.startsWith('사몽 — 서문과 에피소드')),en=L.findIndex(l=>l.trim()==='[S-01.019]')+3;
const story=parse(0,fin),sam=parse(st,en);
// R1467(2026-12-10): 게임 대조는 사용자 최신 편집본 v4(어미 손질, 문단 ID·수 같음)로 한다. 범위(서문·문턱·S-01)는 2판 그대로.
const L4=fs.readFileSync(R('story-source/hapil-user-edit-20261210-v4.txt'),'utf8').replace(/\r\n/g,'\n').split('\n');const f4=L4.findIndex(l=>l.trim()==='[finale.core-preserved.007]')+3,s4=L4.findIndex((l,i)=>i>f4&&l.startsWith('사몽 — 서문과 에피소드')),e4=L4.findIndex(l=>l.trim()==='[S-01.019]')+3;
const parse4=(a,b)=>{const ed={};let cur=null;for(const l of L4.slice(a,b)){const m=l.trim().match(/^\[([A-Za-z0-9\-]+(?:\.[a-z\-]+)?)\.(\d{3})\]$/);if(m){cur=[];(ed[m[1]]=ed[m[1]]||[])[+m[2]-1]=cur;continue;}if(!cur)continue;if(!l.trim()||l.startsWith('── ')||l.startsWith('====')||/^  \S/.test(l)){if(cur.length)cur=null;continue;}cur.push(l.trim());}return ed;};
const story4=parse4(0,f4),sam4=parse4(s4,e4);
const first=fs.readFileSync(R('story-source/hapil-user-edit-20261209.txt'),'utf8').replace(/\r\n/g,'\n').split('\n');
ok('story part (prologue~finale) is identical to the first edit (R1453)',L.slice(0,fin).join('\n')===first.slice(0,fin).join('\n'));
ok('edited samong range = prelude 4 + threshold 10 + S-01 19',JSON.stringify(Object.keys(sam))==='["prelude","threshold","S-01"]'&&sam.prelude.length===4&&sam.threshold.length===10&&sam['S-01'].length===19,Object.keys(sam));
const win={};const ctx=vm.createContext({window:win,console});for(const f of['samong-text-r103.js','voice-r381-data.js','story-canon-r106-data.js'])vm.runInContext(src(f),ctx,{filename:f});
const S=win.__STORYWORLD_SAMONG_TEXT_R103__,C=win.__STORYWORLD_STORY_CANON_R106__;
const miss=[];for(const[k,E]of Object.entries(sam4)){const G=S.sections[k].blocks.flatMap(b=>b.paras);if(G.length!==E.length){miss.push(k+' count');continue;}E.forEach((x,i)=>{if(G[i]!==x.join('\n'))miss.push(k+'.'+(i+1));});}
ok('game samong paragraphs equal the edit (33)',!miss.length,miss);
const sm=[];for(const[k,E]of Object.entries(story4)){const G=k==='prologue.pre'?C.prologue.pre.split('\n\n'):k==='prologue.post'?C.prologue.post.split('\n\n'):k==='finale.core-preserved'?C.finale.text.split('\n\n'):C.zones[k].blocks.flatMap(b=>b.paras);E.forEach((x,i)=>{if(G[i]!==x.join('\n'))sm.push(k+'.'+(i+1));});}
ok('story canon still equals the edit',!sm.length,sm.slice(0,4));
const sent=t=>{const out=[];String(t).split(/\n\s*\n/).forEach(p=>{p=p.replace(/\s+/g,' ').trim();if(!p)return;(p.match(/[^.?!…。]+(?:[.?!…。]+["”’」』)]*|$)/g)||[p]).forEach(r=>{r=r.trim();if(r)out.push(r);});});return out;};
const idOf=s=>crypto.createHash('sha1').update(s.trim()).digest('hex').slice(0,16);const IDS=new Set(win.__STORYWORLD_VOICE_R381_DATA__.ids);
const all=[];for(const E of Object.values(sam4))for(const x of E)all.push(...sent(x.join('\n')));
const noRec=all.filter(s=>!IDS.has(idOf(s))),noFile=all.filter(s=>!fs.existsSync(R('r96/runtime-text/assets/r381/voice/'+idOf(s)+'.mp3')));
ok('every edited samong sentence keeps a recording ('+all.length+')',all.length>100&&!noRec.length,noRec.slice(0,3));
ok('recording files exist',!noFile.length,noFile.slice(0,3));
// 예전 문장(어미만 바뀌기 전)이 다른 파일에 따로 복사돼 남지 않음
const old=["분명 누군가를 만나러 가는 길이었다는 생각에 허공으로 손을 뻗었다가, 그 자리에 아무도 없는 것을 보고서야 머쓱하게 손을 거둔다.", "예전에는 어쩌다 한 번씩 겪는 열병 같았으나, 이제는 자리에 눕자마자 오늘 밤에 마주할 지옥부터 걱정하게 된다.", "더 이상 생각하지 않으려고 어둠 속에서 눈을 부릅뜬 채 버티다가도, 끝내 무거운 눈꺼풀을 다시 감고 만다.", "나는 한기를 느끼며 이불을 목까지 고쳐 덮는다.", "겁에 질린 그들에게는 내 다그침마저 복종해야 하는 새로운 명령으로 들릴지 몰랐기 때문이다.", "서로 다른 출구처럼 보이던 갈림길들이, 실은 전부 똑같은 감옥에 닿아 있었던 모양이다.", "아직은 무 자르듯 가려낼 만큼 충분히 들여다보지 못했던 탓이다.", "내 몸이 불편하다는 하소연을 꺼내기도 전에, 남들의 평온한 자리를 흔들었다고 먼저 고개 숙여 사과해야 하는 곳이었던 모양이다.", "교주는 그 간절한 마음을 귀신같이 알아내고, 사랑받으려면 어떻게 웃어야 하는지 그 표정의 규격부터 정해 주었던 모양이다.", "여자가 떨리는 손을 뻗었다.", "어두운 주전자 바닥에 엉켜 모인 중심 매듭을 칼끝으로 더듬어 찾은 뒤, 단숨에 위로 당겨 베었다.", "나는 밖으로 나가는 계단에 올렸던 발을 다시 슬며시 내렸다."];
const left=[];for(const f of fs.readdirSync(R('r96/client-source'))){if(!f.endsWith('.js'))continue;const t=src(f);for(const o of old)if(t.includes(o))left.push(f+':'+o);}
ok('no earlier samong wording left in any overlay',!left.length,left);
console.log(JSON.stringify({total:n,failed}));process.exit(failed?1:0);
