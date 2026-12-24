'use strict';
// R2066 첫 화면·불러오는 화면·난이도 창: 빌드 연결 · 자산과 출처 · 글꼴에 쓰는 글자가 다 있는지 · 난이도 숫자가 엔진 값과 같은지 · 금지 규칙.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,300):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const N='first-face-r2066.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html')),A=path.join(R,'runtime-text/assets/r2066');
const rows=new Map(JSON.parse(rd(path.join(R,'runtime-manifest.json'))).files.map(f=>[f.path,f]));
// ① 연결
ok(src.length>0&&rd(path.join(R,'runtime-text',N))===src,'runtime-text 사본 = client-source');
const t=x=>html.indexOf('<script src="./'+x+'"></script>');
ok(t(N)>t('hero-gate-r1770.js')&&t('hero-gate-r1770.js')>0&&t(N)<t('nav-r176.js'),'index.html: 영웅 선택창 뒤, nav-r176 앞');
const V=rd(path.join(ROOT,'scripts/verify-r96-public.py')),Y=rd(path.join(ROOT,'.github/workflows/pages.yml'));
ok(V.includes("'"+N+"'")&&V.includes('assets/r2066/'),'verify-r96-public.py 기대 목록(코드·자산)');
ok(Y.includes('node r96/qa/r2066/r2066-cpu-check.cjs'),'pages.yml CPU 검사 줄');
// ② 스크립트를 읽기 전 준비 화면(index.html 안)
const boot=html.slice(html.indexOf('<style id="r2066boot">'),html.indexOf('<div id="modal"'));
ok(boot.length>200&&/#panel\.r2066B/.test(boot)&&/logo\.webp/.test(boot),'index.html 에 준비 화면 모습이 먼저 들어 있음');
const first=html.slice(html.indexOf('<div id="modal"'),html.indexOf('<div id="fatal"'));
ok(/class="r2066B"/.test(first)&&/이야기와 그림을 준비합니다\./.test(first)&&!/PINNED|SOURCE|READ-ONLY|GitHub|SHA|COMMIT/i.test(first),'맨 처음 창에 개발 말이 없음');
ok(!/HAPIL \/ PINNED SOURCE/.test(html)&&!/GitHub 저장소는 읽기만/.test(html),'준비 창 문구(boot)에도 개발 말이 없음');
// ③ 순수 함수(창 없이 실행) — 창이 없어도 죽지 않는다
const store={},win={localStorage:{getItem:k=>store[k]??null,setItem(k,v){store[k]=v;}},addEventListener(){}};win.window=win;
const run=w=>{try{vm.runInNewContext(src,{window:w,localStorage:w.localStorage,setTimeout(){},performance,document:{getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},readyState:'complete'},matchMedia:()=>({matches:false})});return null;}catch(e){return e.message;}};
ok(run(win)===null,'창이 없는 곳에서도 오류 없이 읽힘');
const F=win.__STORYWORLD_FIRST_FACE_R2066__;ok(!!F,'API');
if(F){ok([F.times(33.2,41.5),F.times(66.4,41.5)].every((v,i)=>/\d/.test(String(v))&&String(v).includes(['0.8','1.6'][i])),'배율: 이지 0.8 · 하드 1.6',[F.times(33.2,41.5),F.times(66.4,41.5)]);
 ok(!/NaN|Infinity|undefined/.test([F.times(10,0),F.times(0,0),F.times(NaN,1),F.times(undefined,5)].join('|')),'배율: 0·빈 값에도 이상한 글이 안 나옴',[F.times(10,0),F.times(0,0),F.times(NaN,1)]);
 F.set({title:false});ok(JSON.parse(store['storyworld.r2066.face']).title===false,'끄기 설정이 저장됨');}
// ④ 자산: 배포 목록·출처 기록·크기
const idx=JSON.parse(rd(path.join(A,'index.json'))||'{"files":[]}');let total=0;
for(const f of ['logo.webp','ink.woff2','face.woff2','title-poster.jpg']){const p=path.join(A,f),rec=idx.files.find(x=>x.file===f),has=fs.existsSync(p);if(has)total+=fs.statSync(p).size;ok(has&&rec?.sha256===sha(p)&&rows.get('assets/r2066/'+f)?.sha256===sha(p)&&!!rec.source,f+' 있음 · 출처 기록 · 배포 목록 일치');}
ok(fs.existsSync(path.join(A,'OFL.txt'))&&/SIL OPEN FONT LICENSE/i.test(rd(path.join(A,'OFL.txt')))&&rows.has('assets/r2066/OFL.txt'),'글꼴 사용 허가문');
ok(total>0&&total<520e3,'처음에 받는 그림·글꼴·첫 장면 합 520KB 아래(예전 첫 장면 57KB 는 이제 안 받음)',total);
{const f='title-loop.mp4',p=path.join(A,f),rec=idx.files.find(x=>x.file===f),has=fs.existsSync(p);ok(has&&rec?.sha256===sha(p)&&rows.get('assets/r2066/'+f)?.sha256===sha(p)&&fs.statSync(p).size<2.4e6,'첫 화면 배경 루프 있음 · 출처 기록 · 배포 목록 일치 · 2.4MB 아래',has&&fs.statSync(p).size);}
ok(/url\("assets\/r2066\/title-poster\.jpg"\)/.test(boot)&&/title-poster\.jpg/.test(src)&&!/r667\/title-poster/.test(boot+src),'준비 화면과 첫 화면이 같은 배경 첫 장면을 씀');
if(F){F.set({title:true});const a=F.titleVideo();F.set({title:false});ok(a==='assets/r2066/title-loop.mp4'&&F.titleVideo()==='','새 첫 화면을 끄면 배경도 예전 루프');}
// ⑤ 글꼴에 화면 글자가 모두 있음(cmap 을 직접 읽음)
const miss=(f,s)=>require('./cmap.cjs').miss(path.join(A,f),s);
const names=JSON.parse(rd(path.join(__dirname,'region-names.json'))).map(x=>x.join('')).join('');ok(names.length>200&&miss('ink.woff2',names)==='','지역 이름 64곳 글자가 붓글씨 글꼴에 다 있음',miss('ink.woff2',names));
const strs=(src.replace(/^\s*\/\/.*$/gm,'').match(/[가-힣]/g)||[]).join('');ok(miss('face.woff2',strs+names)==='','코드 안 화면 글자가 본문 글꼴에 다 있음',miss('face.woff2',strs+names));
// ⑥ 규칙
ok(/V\+'>h2\{animation:x2066rise /.test(src)&&/@keyframes x2066rise\{from\{transform:[^}]*\}to\{transform:none\}\}/.test(src),'불러오는 화면의 지역 이름은 움직임이 첫 칸에 멈춰도 보임(옅기를 바꾸지 않음)');
ok(!/setInterval/.test(src),'계속 도는 타이머 없음(창이 바뀔 때만 일함)');
ok(!/showTitle\s*=[^=]|openPanel\s*=[^=]|enterRegion\s*=[^=]|localStorage\.removeItem/.test(src),'창 여는 함수·지역 이동·저장은 건드리지 않음');
ok(/prefers-reduced-motion/.test(src)&&/storyworld\.r2066\.face/.test(src),'끄기 열쇠·움직임 줄이기');
ok(!/animation[^;]*(filter|width|height|left|top)\s*:/i.test((src.match(/@keyframes[^']*/g)||[]).join('')),'움직임은 transform·opacity 만');
ok(!/runecross|\brune\b|hexagram|육망성/.test(src),'마법진 없음(그림체 11절)');
console.log(`\nR2066 cpu: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
