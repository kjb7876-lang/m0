// R2121 CPU 검사 — 15세 겨냥 대사 순화 2차(사용자가 고른 문장만).
//  ① 표(age15-text-r2121-data.js)의 문장이 게임이 읽는 글(정본·사몽·예전 판 데이터)에서 모두 새 문장으로 바뀐다. 못 찾은 것 0.
//  ② 표에 없는 문단은 한 글자도 바뀌지 않는다(서사 불변). 표가 없으면 1차(R1054)만 한 것과 똑같다.
//  ③ 예전 문장 녹음은 막히고, 새 문장은 모두 같은 화자 녹음이 있다(소리와 자막이 어긋나지 않는다).
//  ④ 같은 문장을 옮겨 쓴 곳(곁일 NPC 인용·보스전 자막 조각)도 바뀐 글과 맞는다.
//  ⑤ 순서: 정본 데이터 → 2차 표 → R1054 → story-canon-r106.js. 사본·배포 목록·공개 검사 목록에 있다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');const R=path.join(__dirname,'..','..'),DF='age15-text-r2121-data.js';
const C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8'),has=f=>fs.existsSync(path.join(R,'client-source',f));
let pass=0,fail=0;const ok=(n,c,x)=>{if(c){pass++;console.log('PASS',n);}else{fail++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500));}};
const sha=t=>crypto.createHash('sha1').update(String(t).trim()).digest('hex').slice(0,16),idx=RT('index.html');
const grab=id=>{const m=new RegExp('<script[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</script>').exec(idx);return m?m[1]:'';};
const PORT=grab('portable-data'),S54=grab('story-campaign-data-r54'),S75=grab('story-data-r75');
function game(o={}){const el={textContent:PORT},w={console,TextEncoder,document:{getElementById:id=>id==='portable-data'?el:null}};w.window=w;vm.createContext(w);
 const run=f=>vm.runInContext(C(f),w,{filename:f});vm.runInContext(S54,w);vm.runInContext(S75,w);run('story-canon-r106-data.js');if(o.canonTweak)o.canonTweak(w);
 if(o.data!==false&&has(DF))run(DF);if(o.age!==false)run('age15-text-r1054.js');run('samong-text-r103.js');run('voice-r381-data.js');return{w,el};}
const flat=x=>{const out=[],seen=new Set();(function go(v){if(typeof v==='string')out.push(v);else if(v&&typeof v==='object'&&!seen.has(v)){seen.add(v);for(const k of Object.keys(v))go(v[k]);}})(x);return out;};
const texts=g=>({canon:flat(g.w.__STORYWORLD_STORY_CANON_R106__),samong:flat(g.w.__STORYWORLD_SAMONG_TEXT_R103__),r54:flat(g.w.__STORYWORLD_CAMPAIGN_DATA_R54__),r75:flat(g.w.__STORYWORLD_STORY_DATA_R75__),portable:flat(JSON.parse(g.el.textContent))});
ok('2차 표 파일이 있다',has(DF));
const A=game(),B=game({data:false}),TA=texts(A),TB=texts(B),D=A.w.__STORYWORLD_AGE15_TEXT_R2121__||{edits:[],old:[]},AGE=A.w.__STORYWORLD_AGE15_TEXT_R1054__,all=Object.values(TA).flat().join('\n');
const PAIRS=D.edits.flatMap(e=>e.multi.map(p=>[e.at.join(':'),...p]));
ok('표가 비어 있지 않고 모든 줄에 자리·묶음·전후가 있다',PAIRS.length>0&&D.edits.every(e=>/^(canon|samong)$/.test(e.at[0])&&e.multi.every(p=>p.length===2&&p[0]&&p[1]&&p[0]!==p[1])),PAIRS.length);
ok('표는 얼려 있다(게임 중에 바뀌지 않는다)',Object.isFrozen(D)&&Object.isFrozen(D.edits)&&Object.isFrozen(D.old));
// ① 새 문장
const zoneText=(g,at)=>{const [k,z]=at.split(':');const bl=k==='canon'?g.w.__STORYWORLD_STORY_CANON_R106__.zones[z].blocks:g.w.__STORYWORLD_SAMONG_TEXT_R103__.sections[z].blocks;return bl.flatMap(b=>b.paras).join('\n');};
const src=game({data:false,age:false});
ok('표의 옛 글은 원문 그 지역에 꼭 한 번씩 있다(헛도는 줄·두 번 바뀌는 줄 없음)',PAIRS.length>0&&PAIRS.every(([at,f])=>zoneText(src,at).split(f).length===2),PAIRS.filter(([at,f])=>zoneText(src,at).split(f).length!==2).map(p=>p[0]+p[1].slice(0,14)));
ok('그 지역 글이 새 글로 바뀌었다',PAIRS.length>0&&PAIRS.every(([at,f,t])=>zoneText(A,at).includes(t)&&!zoneText(A,at).includes(f)),PAIRS.filter(([at,f,t])=>!zoneText(A,at).includes(t)).map(p=>p[0]));
ok('게임 안 어느 글에도 옛 글이 남지 않았다',PAIRS.length>0&&PAIRS.concat(D.old.map(p=>['old',...p])).every(p=>!all.includes(p[1])),PAIRS.concat(D.old.map(p=>['old',...p])).filter(p=>all.includes(p[1])).map(p=>p[1].slice(0,20)));
const st=AGE.inspect(),n1=game({data:false}).w.__STORYWORLD_AGE15_TEXT_R1054__.inspect();
ok('못 찾은 줄 0, 오류 0, 1차 네 곳도 그대로 적용',st.missed===0&&st.errors===0&&st.applied===n1.applied+D.edits.length&&D.edits.length>0,{a:st.applied,b:n1.applied,m:st.missed,e:st.errors,log:st.log});
// 위험 표현: 약 이름·자살 방법·신체 훼손을 그대로 적은 글이 게임 글에 남지 않는다.
//  남겨 둔 것(전수조사에서 15세 안으로 본 것): '내장'을 건물·종에 빗댄 비유, '백내장', S-01 '생살 안쪽'(실이 말려듦), R-01 '친구의 자살로 얻은 우울'(방법 없는 미술사 설명), R-11 풀려나는 장면의 '생살과 피부가 더 이상 뜯겨 나가지 않는'.
const BAN={'약 이름':/펜타닐|오피오이드/,'자살 방법·자살 행위':/자살 행위|권총 자살|자살한 친구|목숨을 끊|난간 너머로 몸을 던/,'신체 훼손':/목 잘린|잘린 손목|찢어 죽|내장이 (?:터|파열)|오장육부|목뼈를|찢어진 목동맥|찢어진 폐|생살과 함께|생살과 피부까지|선혈이 콸콸/,'장애를 얕보는 말':/병신/};
for(const [n,re] of Object.entries(BAN)){const hit=Object.entries(TA).flatMap(([k,a])=>a.filter(t=>re.test(t)).map(t=>k+': '+t.slice(Math.max(0,t.search(re)-12),t.search(re)+22)));ok('남은 글 없음: '+n,!hit.length,hit);}
// ② 서사 불변
const bad=[],changed={};
for(const k of Object.keys(TB)){if(TA[k].length!==TB[k].length){bad.push([k,'문단 수']);continue;}TB[k].forEach((t,i)=>{if(t===TA[k][i])return;changed[k]=(changed[k]||0)+1;let u=t;for(const p of PAIRS.map(p=>[p[1],p[2]]).concat(D.old))u=u.split(p[0]).join(p[1]);if(u!==TA[k][i])bad.push([k,t.slice(0,30)]);});}
ok('바뀐 문단은 표대로만 바뀌고 문단 수도 같다',!bad.length,bad.slice(0,3));
ok('정본·사몽에서 바뀐 문단은 표의 줄 수를 넘지 않고, 예전 판 데이터는 old 표의 글이 있던 문단만 바뀐다',(changed.canon||0)+(changed.samong||0)>0&&(changed.canon||0)+(changed.samong||0)<=PAIRS.length&&['r54','r75','portable'].every(k=>(changed[k]||0)===TB[k].filter(t=>D.old.some(p=>t.includes(p[0]))||PAIRS.some(p=>t.includes(p[1]))).length),changed);
ok('표가 없으면 1차 때와 똑같다(끄기 = 표 빼기)',(()=>{const g=game({data:false}),t=texts(g);return Object.keys(t).every(k=>t[k].join('\n')===TB[k].join('\n'))&&t.samong.some(x=>/카사헤마스/.test(x));})());
ok('사건은 그대로: 옥상 난간·신경 제어장치·청색 시대·해바라기·연화·천사의 약속 장면이 글에 남아 있다',[/난간/,/신경 제어/,/청색 시대/,/해바라기/,/카사헤마스/,/연화/,/천사의 약속/].every(re=>re.test(all)));
{const g=game({canonTweak:w=>{const z=w.__STORYWORLD_STORY_CANON_R106__.zones;for(const k of Object.keys(z))for(const b of z[k].blocks)for(let i=0;i<b.paras.length;i++)b.paras[i]=b.paras[i].split('펜타닐이었다.').join('다른 글이었다.');}}),s=g.w.__STORYWORLD_AGE15_TEXT_R1054__.inspect();
 ok('원문이 바뀌어 못 찾으면 건드리지 않고 missed 로 센다(경계)',s.missed===(PAIRS.some(p=>p[1]==='펜타닐이었다.')?1:0)&&s.errors===0,s.missed);}
ok('fix(): 빈 글·숫자·짧은 글·null 은 그대로',['',5,null,undefined,'아.'].every(v=>AGE.fix(v)===v));
ok('fix(): 서사 창에 들어온 옛 문장도 바꾼다',PAIRS.length>0&&PAIRS.every(([,f,t])=>f.length<8||AGE.fix('앞 글. '+f+' 뒤 글.')==='앞 글. '+t+' 뒤 글.'),PAIRS.filter(([,f,t])=>AGE.fix('앞 글. '+f+' 뒤 글.')!=='앞 글. '+t+' 뒤 글.').map(p=>p[1].slice(0,20)));
// ③ 녹음
const V0=new Set(B.w.__STORYWORLD_VOICE_R381_DATA__.ids),V=new Set(A.w.__STORYWORLD_VOICE_R381_DATA__.ids),lines=t=>AGE.sentences(t),oldS=[],newS=[];
for(const at of new Set(PAIRS.map(p=>p[0]))){const a=lines(zoneText(B,at)),b=lines(zoneText(A,at)),bs=new Set(b),as=new Set(a);oldS.push(...a.filter(t=>!bs.has(t)));newS.push(...b.filter(t=>!as.has(t)));}
ok('바뀐 문장이 있다(옛 '+oldS.length+' · 새 '+newS.length+')',oldS.length>0&&newS.length>0);
ok('옛 문장에는 녹음이 있었다(검사가 뜻이 있다)',oldS.length>0&&oldS.every(t=>fs.existsSync(path.join(R,'runtime-text/assets/r381/voice',sha(t)+'.mp3'))));
ok('옛 문장 녹음은 재생 목록에서 빠진다',oldS.length>0&&oldS.every(t=>!V.has(sha(t))),oldS.filter(t=>V.has(sha(t))).map(t=>t.slice(0,24)));
const mp3=t=>path.join(R,'runtime-text/assets/r381/voice',sha(t)+'.mp3'),noV=newS.filter(t=>!V.has(sha(t))||!fs.existsSync(mp3(t)));
ok('새 문장은 모두 녹음이 있다',newS.length>0&&!noV.length,noV.map(t=>sha(t)+' '+t.slice(0,20)));
// 길이: 24 kHz 모노 VBR 약 60 kbps. 글자당 시간이 예전 녹음 범위(초당 4.5~9.5자) 안이면 끊기거나 늘어지지 않은 것
function secs(f){const b=fs.readFileSync(f);let i=0,n=0;if(b.slice(0,3).toString()==='ID3')i=10+((b[6]&127)<<21|(b[7]&127)<<14|(b[8]&127)<<7|b[9]&127);const BR=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160],SR=[22050,24000,16000];
 while(i+4<b.length){if(b[i]!==255||(b[i+1]&0xE0)!==0xE0){i++;continue;}const br=BR[b[i+2]>>4],sr=SR[b[i+2]>>2&3];if(!br||!sr||(b[i+1]>>3&3)!==2)return NaN;n++;i+=Math.floor(72*br*1000/sr)+(b[i+2]>>1&1);}return n*576/24000;}
const pace=newS.filter(t=>fs.existsSync(mp3(t))).map(t=>[t,t.replace(/\([^()]*\)/g,'').length/secs(mp3(t))]),off=pace.filter(([t,v])=>!(v>=4&&v<=10.5));
ok('새 녹음의 읽는 빠르기가 정상(초당 4~10.5자)',newS.length>0&&pace.length===newS.length&&!off.length,off.map(([t,v])=>[t.slice(0,16),+v.toFixed(1)]));
ok('바뀌지 않은 문장의 녹음은 하나도 빠지지 않는다',[...V0].filter(i=>!V.has(i)).every(i=>oldS.concat(D.old.flatMap(p=>lines(p[0]))).some(t=>sha(t)===i)),[...V0].filter(i=>!V.has(i)).length);
// ④ 옮겨 쓴 곳
const CN=TA.samong.concat(TA.canon).join('\n').replace(/\s*\n\s*/g,' '),was=TB.samong.concat(TB.canon).join('\n').replace(/\s*\n\s*/g,' '),q=C('quest-r840.js');
//  곁일 표의 인용은 정본 원문 그대로 두고(R840 검사가 지킴), 창에 보일 때 순화를 거친다
{const lore=[...q.matchAll(/lore:'([^']+)'/g)].map(m=>m[1]).flatMap(t=>t.split(/(?<=\.)\s+/)).map(t=>t.trim()),hit=lore.filter(t=>was.includes(t)&&!CN.includes(t)),m=/const soft=t=>\{[^\n]*\};/.exec(q);let soft=t=>t;if(m){const w={window:A.w};vm.createContext(w);soft=vm.runInContext('('+m[0].replace(/^const soft=/,'').replace(/;$/,'')+')',w);}
 ok('곁일 NPC 인용 가운데 순화할 문장이 있다(검사가 뜻이 있다)',lore.length>10&&(hit.length>0||!PAIRS.some(p=>p[0]==='samong:DYS-02')),hit.length);
 ok('곁일 창의 인용은 바뀐 글과 같다',!!m&&hit.every(t=>CN.includes(soft(t)))&&lore.filter(t=>!hit.includes(t)).every(t=>soft(t)===t),hit.map(t=>soft(t).slice(0,60)));
 ok('곁일 창 두 곳이 모두 순화를 거쳐 보여 준다',/esc\(soft\(d\.npc\.lore\)\)/.test(q)&&/esc\(soft\(a\.lore\)\)/.test(q)&&!/esc\((?:d\.npc|a)\.lore\)/.test(q));
 ok('순화 전역이 없으면(단독 검사·옛 빌드) 인용을 그대로 보여 준다',(()=>{if(!m)return false;const w={window:{}};vm.createContext(w);const f=vm.runInContext('('+m[0].replace(/^const soft=/,'').replace(/;$/,'')+')',w);return lore.every(t=>f(t)===t);})());}
{const w={console};w.window=w;vm.createContext(w);vm.runInContext(C('boss-gimmick-data-r1640.js'),w);const rows=Object.entries(w.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__.ROWS||w.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__.rows||{}),miss=[];
 for(const [z,r] of rows){const bl=A.w.__STORYWORLD_STORY_CANON_R106__.zones[z]?.blocks;if(!bl)continue;const S=bl.flatMap(b=>b.paras).flatMap(p=>lines(p));for(const l of r.lines)if(l&&!S.some(s=>s.includes(l)))miss.push([z,l]);}
 ok('보스전 자막 조각이 게임이 실제로 보여 주는 글에서 모두 찾아진다('+rows.length+'곳)',rows.length>=52&&!miss.length,miss);}
// ⑤ 연결
const at=f=>idx.indexOf('<script src="./'+f+'"></script>');
ok('순서: 정본 데이터 → 2차 표 → R1054 → 정본 나르기',at('story-canon-r106-data.js')>0&&at(DF)>at('story-canon-r106-data.js')&&at('age15-text-r1054.js')>at(DF)&&at('story-canon-r106.js')>at('age15-text-r1054.js'),[at('story-canon-r106-data.js'),at(DF),at('age15-text-r1054.js')]);
for(const f of [DF,'age15-text-r1054.js','quest-r840.js','boss-gimmick-data-r1640.js','voice-r381-data.js'])ok('배포 사본이 원본과 같다: '+f,has(f)&&fs.existsSync(path.join(R,'runtime-text',f))&&C(f)===RT(f));
const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f])),tp=new Set(JSON.parse(fs.readFileSync(path.join(R,'runtime-inputs.json'),'utf8')).textPaths);
const need=[DF].concat(newS.map(t=>'assets/r381/voice/'+sha(t)+'.mp3')),un=need.filter(p=>!tp.has(p)||!man.has(p));ok('배포 목록에 표와 새 녹음이 모두 있다',newS.length>0&&!un.length,un.slice(0,4));
ok('공개 검사 목록에 있다',fs.readFileSync(path.join(R,'..','scripts/verify-r96-public.py'),'utf8').includes(DF));
{const L=require(path.join(R,'..','scripts/build-voice-lines-r1536.cjs')),t=new Set(L.lines().map(r=>r.text)),z=newS.filter(s=>[...AGE.sentences(['R-02','R-05','R-06','R-08','R-11','R-13'].map(k=>zoneText(A,'samong:'+k)).join('\n\n'))].includes(s));
 ok('녹음 목록 만드는 도구도 바뀐 글을 읽는다',z.length>0&&z.every(s=>t.has(s)),z.filter(s=>!t.has(s)).map(s=>s.slice(0,20)));}
console.log(`${pass} passed ${fail} failed`);process.exit(fail?1:0);
