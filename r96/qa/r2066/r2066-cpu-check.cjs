'use strict';
// R2066 첫 화면·불러오는 화면·난이도 창: 빌드 연결 · 자산과 출처 · 글꼴에 쓰는 글자가 다 있는지 · 난이도 숫자가 엔진 값과 같은지 · 금지 규칙.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),zlib=require('zlib');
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
for(const f of ['logo.webp','ink.woff2','face.woff2']){const p=path.join(A,f),rec=idx.files.find(x=>x.file===f),has=fs.existsSync(p);if(has)total+=fs.statSync(p).size;ok(has&&rec?.sha256===sha(p)&&rows.get('assets/r2066/'+f)?.sha256===sha(p)&&!!rec.source,f+' 있음 · 출처 기록 · 배포 목록 일치');}
ok(fs.existsSync(path.join(A,'OFL.txt'))&&/SIL OPEN FONT LICENSE/i.test(rd(path.join(A,'OFL.txt')))&&rows.has('assets/r2066/OFL.txt'),'글꼴 사용 허가문');
ok(total>0&&total<420e3,'처음에 받는 그림·글꼴 합 420KB 아래',total);
// ⑤ 글꼴에 화면 글자가 모두 있음(cmap 을 직접 읽음)
function cmap(f){const b=fs.readFileSync(f),num=b.readUInt16BE(12),comp=b.readUInt32BE(20);let o=48;const KT='cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'.match(/.{4}(?: |$)/g).map(s=>s.slice(0,4));
 const v=()=>{let r=0;for(let i=0;i<5;i++){const c=b[o++];r=r*128+(c&127);if(!(c&128))return r;}return r;};const tb=[];for(let i=0;i<num;i++){const fl=b[o++],k=fl&63,tag=k===63?b.toString('latin1',o,o+=4):KT[k],ver=fl>>6,ol=v(),nul=(tag==='glyf'||tag==='loca')?ver!==3:ver!==0;tb.push({tag,len:nul?v():ol});}
 const raw=zlib.brotliDecompressSync(b.subarray(o,o+comp));let q=0;for(const x of tb){if(x.tag==='cmap'){const c=raw.subarray(q,q+x.len),set=new Set();for(let i=0;i<c.readUInt16BE(2);i++){const at=c.readUInt32BE(4+i*8+4),fm=c.readUInt16BE(at);if(fm===4){const s=c.readUInt16BE(at+6)/2;for(let j=0;j<s;j++){const e=c.readUInt16BE(at+14+j*2),a=c.readUInt16BE(at+16+s*2+j*2);for(let u=a;u<=e&&u<65535;u++)set.add(u);}}else if(fm===12){const g=c.readUInt32BE(at+12);for(let j=0;j<g;j++){for(let u=c.readUInt32BE(at+16+j*12);u<=c.readUInt32BE(at+20+j*12);u++)set.add(u);}}}return set;}q+=x.len;}return new Set();}
const miss=(f,s)=>{const m=cmap(path.join(A,f));return [...new Set(s)].filter(c=>c.trim()&&!m.has(c.codePointAt(0))).join('');};
const names=JSON.parse(rd(path.join(__dirname,'region-names.json'))).map(x=>x.join('')).join('');ok(names.length>200&&miss('ink.woff2',names)==='','지역 이름 64곳 글자가 붓글씨 글꼴에 다 있음',miss('ink.woff2',names));
const strs=(src.replace(/^\s*\/\/.*$/gm,'').match(/[가-힣]/g)||[]).join('');ok(miss('face.woff2',strs+names)==='','코드 안 화면 글자가 본문 글꼴에 다 있음',miss('face.woff2',strs+names));
// ⑥ 규칙
ok(!/setInterval/.test(src),'계속 도는 타이머 없음(창이 바뀔 때만 일함)');
ok(!/showTitle\s*=[^=]|openPanel\s*=[^=]|enterRegion\s*=[^=]|localStorage\.removeItem/.test(src),'창 여는 함수·지역 이동·저장은 건드리지 않음');
ok(/prefers-reduced-motion/.test(src)&&/storyworld\.r2066\.face/.test(src),'끄기 열쇠·움직임 줄이기');
ok(!/animation[^;]*(filter|width|height|left|top)\s*:/i.test((src.match(/@keyframes[^']*/g)||[]).join('')),'움직임은 transform·opacity 만');
ok(!/runecross|\brune\b|hexagram|육망성/.test(src),'마법진 없음(그림체 11절)');
console.log(`\nR2066 cpu: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
