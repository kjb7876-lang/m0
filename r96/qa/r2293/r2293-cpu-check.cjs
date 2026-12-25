// R2293 창 완성도: 파일 등록·자산·낱말·지킬 것(기능을 숨기지 않음, 새 키 없음, 서사 글 불변). 브라우저 없이 1초 안에 끝난다.
'use strict';const fs=require('fs'),path=require('path'),crypto=require('crypto'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../../..'),R=p=>path.join(ROOT,p),rd=p=>{try{return fs.readFileSync(R(p),'utf8');}catch(_){return '';}};
let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'ok   ':'FAIL ')+n+(c||x===''?'':' :: '+x));};
const NAME='ui-craft-r2293.js',src=rd('r96/client-source/'+NAME),html=rd('r96/runtime-text/index.html'),A='r96/runtime-text/assets/r2293/';
ok('파일이 있다',src.length>2000);
try{new vm.Script(src||'!');ok('문법',!!src);}catch(e){ok('문법',false,String(e));}
const tag=`<script src="./${NAME}"></script>`,lines=html.split('\n');
ok('스크립트 줄이 정확히 하나, 한 줄에 하나만',lines.filter(l=>l.trim()===tag).length===1&&html.split(NAME).length===2);
const at=s=>html.indexOf(`src="./${s}"`);
ok('한지 창·첫 화면·영웅 선택보다 뒤에 읽힌다',at(NAME)>0&&['ui-ink-r1085.js','ui-hanji-r1086.js','hero-gate-r1770.js','first-face-r2066.js','first-hud-r2069.js'].every(f=>at(f)>0&&at(f)<at(NAME)));
ok('공개판 확인 목록에 있다',rd('scripts/verify-r96-public.py').includes(NAME)&&rd('scripts/verify-r96-public.py').includes('assets/r2293/'));
ok('자동 검사에 들어 있다',rd('.github/workflows/pages.yml').includes('node r96/qa/r2293/r2293-cpu-check.cjs'));
ok('실행 목록에 js 와 자산이 있다',(m=>m.includes('"'+NAME+'"')&&['hanji.webp','edge.webp','stroke.webp','seal.webp','brush.woff2'].every(f=>m.includes('assets/r2293/'+f)))(rd('r96/runtime-manifest.json')));
// 자산: 목록과 실제 파일이 같고 가볍다
let idx={files:[]};try{idx=JSON.parse(rd(A+'index.json'));}catch(_){}
ok('자산 목록 7개',idx.files.length===7);
ok('자산 해시가 목록과 같다',idx.files.length>0&&idx.files.every(f=>{try{return crypto.createHash('sha256').update(fs.readFileSync(R(A+f.file))).digest('hex')===f.sha256;}catch(_){return false;}}));
ok('자산 합계 600KB 이하',(()=>{try{return fs.readdirSync(R(A)).reduce((s,f)=>s+fs.statSync(R(A+f)).size,0)<=600000;}catch(_){return false;}})());
ok('글꼴 허락 글(OFL)이 함께 있다',/SIL OPEN FONT LICENSE/i.test(rd(A+'OFL.txt')));
for(const m of new Set((src.match(/assets\/r2293\/[\w.-]+/g)||[])))ok('쓰는 자산이 실제로 있다 '+m,fs.existsSync(R('r96/runtime-text/'+m)));
// 지킬 것
ok('새 단축키를 붙이지 않는다',!!src&&!/key(down|up|press)/.test(src));
ok('단추·입력·창을 display:none 으로 숨기지 않는다',!!src&&!/(button|input|select|summary|\.close|#r176Nav)[^{}`]*\{[^}]*display:none/.test(src));
ok('#panel 자체의 display 에 !important 를 쓰지 않는다(777 비밀 칸 숨김 보호)',!!src&&!/display:[a-z]+!important/.test(src));
ok('화면 글씨 흐림(backdrop blur)을 쓰지 않는다',!!src&&!/backdrop-filter:blur/.test(src));
ok('끄는 길이 있다',/storyworld\.r2293\.uiCraft/.test(src)&&/__STORYWORLD_UI_CRAFT_R2293__/.test(src));
ok('다른 모드를 권하는 글이 없다',!/무한 ?생존(으로|을 해|에서 더)/.test(src));
// 저마다 모습이 정해진 창은 건드리지 않는다(쓰러짐 창을 빠뜨려 쓰러진 영웅을 가린 일이 있었다 — 화면은 qa/r2076 dead,deadland 가 잰다)
const sk=/function skip\(q\)\{[^\n]*querySelector\('([^']+)'\)/.exec(src)?.[1].split(',')||[];
ok('첫 화면·영웅 선택·서사·불러오기·쓰러짐 창은 비켜 간다',['#campaignNew54','.r600Heroes','.storyText','#loadFill','#reviveHome'].every(x=>sk.includes(x)),sk.join());
// 붓글씨 글꼴이 창 제목에 나오는 한글을 모두 갖는다
const glyphs=new Set(idx.glyphs||''),need=new Set();
for(const f of fs.readdirSync(R('r96/client-source')).filter(f=>f.endsWith('.js')).map(f=>'r96/client-source/'+f).concat('r96/runtime-text/index.html'))for(const m of rd(f).matchAll(/<h[12][^>]*>(.*?)<\/h[12]>/g))for(const c of m[1])if(/[가-힣]/.test(c))need.add(c);
ok('붓글씨 글꼴에 창 제목 한글이 모두 있다('+need.size+'자)',need.size>150&&[...need].every(c=>glyphs.has(c)),[...need].filter(c=>!glyphs.has(c)).join(''));
console.log(`\nR2293 cpu ${pass}/${pass+fail}`);process.exit(fail?1:0);
