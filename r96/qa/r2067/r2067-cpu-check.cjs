'use strict';
// R2067 오프닝 위의 프롤로그: 빌드 연결 · 글은 정본 그대로 · 문장마다 녹음이 있는지 · 책장 차례 · 시간 경계값 · 창 없는 곳에서도 안전.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,300):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}};
const N='first-tale-r2067.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html'));
// ① 연결
ok(src.length>0&&rd(path.join(R,'runtime-text',N))===src,'runtime-text 사본 = client-source');
const t=x=>html.indexOf('<script src="./'+x+'"></script>');
ok(t(N)>t('intro-tree-r309.js')&&t('intro-tree-r309.js')>0&&t(N)<t('intro-video-r309.js'),'index.html: 오프닝 영상 모듈보다 먼저(키를 먼저 받음)');
const row=JSON.parse(rd(path.join(R,'runtime-manifest.json'))).files.find(f=>f.path===N);
ok(row&&row.sha256===crypto.createHash('sha256').update(src).digest('hex'),'배포 목록의 해시 일치');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'verify-r96-public.py 기대 목록');
ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r2067/r2067-cpu-check.cjs'),'pages.yml CPU 검사 줄');
// ② 창 없이 읽어도 안전
const store={},win={};const run=(st)=>{const w={};try{vm.runInNewContext(src,{window:w,localStorage:{getItem:k=>st[k]??null,setItem(k,v){st[k]=v;}},performance});return w.__STORYWORLD_FIRST_TALE_R2067__;}catch(e){return String(e);}};
const T=run(store);ok(T&&T.inspect&&T.inspect().prefs.on===true&&T.inspect().open===false,'창이 없는 곳에서도 오류 없이 읽힘 · 기본 켜짐',T);
ok(run({'storyworld.r2067.tale':'{"on":false}'}).inspect().prefs.on===false&&run({'storyworld.r2067.tale':'{깨진'}).inspect().prefs.on===true&&run({'storyworld.r2067.tale':'null'}).inspect().prefs.on===true,'끄기 설정을 지키고, 깨진 설정이면 기본값');
ok(T.next()===false,'오프닝이 없을 때 next() 는 아무 일도 안 함');
// ②-2 오프닝 그림은 사용자가 만든 책 영상(사용자 2026-12-24 카드에서 고름). 다른 시네마틱의 선 그림(R1080)은 그대로
ok(T.book&&T.book()===true&&T.set({book:false}).book===false&&T.book()===false&&JSON.parse(store['storyworld.r2067.tale']).book===false&&T.set({book:true}).book===true,'오프닝은 기본이 책 영상, 선 그림으로 되돌릴 수 있음');
ok(run({'storyworld.r2067.tale':'{"on":false}'}).book?.()===true,'프롤로그 글을 꺼도 오프닝은 책 영상');
{const V=rd(path.join(R,'client-source/lineart-video-r1080.js')),f=(V.match(/function clipFor\([\s\S]*?return null;\}/)||[''])[0],go=(book,src,id)=>vm.runInNewContext(f+';clipFor(root,video)',{CLIPS:new Map([['opening',{id:'opening',root:'r309v',match:'opening-book.mp4'}],['rootgate',{id:'rootgate',root:'r372v',match:'root-gate.mp4'}]]),window:book===null?{}:{__STORYWORLD_FIRST_TALE_R2067__:{book:()=>book}},root:{id},video:{src}})?.id||null;
 ok(go(true,'a/opening-book.mp4','r309v')===null&&go(false,'a/opening-book.mp4','r309v')==='opening'&&go(null,'a/opening-book.mp4','r309v')==='opening'&&go(true,'a/root-gate.mp4','r372v')==='rootgate','선 그림은 오프닝에서만 빠지고 나머지 시네마틱은 그대로');}
// ③ 글: 정본 프롤로그와 한 글자도 다르지 않게
const canon=rd(path.join(R,'client-source/story-canon-r106-data.js')),m=/"prologue":(\{.*?\})/s.exec(canon),pro=m?JSON.parse(m[1]):{},S=T.pure.sentences(pro.pre);
ok(S.length>=8&&S.join('').replace(/\s/g,'')===String(pro.pre).replace(/\s/g,''),'문장으로 나눠도 프롤로그 원문과 글자가 모두 같음',S);
ok(!/기억이 거의|수호자라는|천사들이/.test(src.replace(/^\s*\/\/.*$/gm,'')),'서사 글을 코드에 베껴 넣지 않음(정본에서 읽음)');
ok(T.pure.sentences('').length===0&&T.pure.sentences(null).length===0&&JSON.stringify(T.pure.sentences('끝이 없는 글'))==='["끝이 없는 글"]'&&T.pure.sentences('“그래?” 그가 웃었다.').length===2,'빈 글·마침표 없는 글·따옴표 경계');
// ④ 녹음: 문장마다 파일이 있는지(없으면 글만 나오니 조용해진다)
const w2={};const ctx={window:w2,TextEncoder,crypto:globalThis.crypto,performance,localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){}},addEventListener(){},setTimeout(){}, Audio:function(){}};w2.window=w2;
try{vm.runInNewContext(rd(path.join(R,'client-source/voice-r381-data.js')),ctx);vm.runInNewContext(rd(path.join(R,'client-source/voice-r381.js')),ctx);}catch(e){console.log('  (r381 읽기)',String(e).slice(0,120));}
const V=w2.__STORYWORLD_VOICE_R381__;ok(V&&S.every(s=>V.has(s)),'열 문장 모두 녹음이 있음',V?S.filter(s=>!V.has(s)):'R381 없음');
// ⑤ 책장: 앞으로만 넘어가고, 문장 수가 달라져도 끝까지 간다
const C=T.cues;ok(C.length===S.length&&C.every((c,i)=>c[1]>=0&&c[1]<=1&&(!i||c[0]>C[i-1][0]))&&C.at(-1)[0]<9.4,'책장 차례가 문장 수와 같고 앞으로만 넘어감(R309 가 끊는 9.4초 전)',C);
for(const k of [1,2,5,10,17])ok([...Array(k)].map((_,i)=>T.pure.cueAt(i,k)[0]).every((v,i,a)=>Number.isFinite(v)&&(!i||v>=a[i-1]))&&T.pure.cueAt(k-1,k)[0]===C.at(-1)[0],`문장이 ${k}개여도 순서대로 마지막 책장까지`);
ok(T.pure.cueAt(0,0)===C[0]&&T.pure.cueAt(99,10)===C.at(-1),'문장 0개·범위 밖 차례도 안전');
// ⑥ 읽을 시간(녹음이 없을 때)
const q=T.pure.readTime;ok(q('')===2.4&&q(null)===2.4&&q('가'.repeat(500))===8&&q('가'.repeat(40))>q('가'.repeat(20)),'읽을 시간 2.4초~8초, 긴 글이 더 오래');
// ⑦ 글꼴에 프롤로그 글자가 다 들어 있음
const gone=require('../r2066/cmap.cjs').miss(path.join(R,'runtime-text/assets/r2066/face.woff2'),S.join(''));ok(gone==='','본문 글꼴에 프롤로그 글자가 모두 있음',gone);
console.log(`\nR2067 cpu: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
