// R2300 전투 화면 표시: 파일 등록·자산·지킬 것(새 키 없음, 키 글·기능을 지우지 않음, 렉을 부르는 규칙 없음). 브라우저 없이 1초 안에 끝난다.
'use strict';const fs=require('fs'),path=require('path'),crypto=require('crypto'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../../..'),R=p=>path.join(ROOT,p),rd=p=>{try{return fs.readFileSync(R(p),'utf8');}catch(_){return '';}};
let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'ok   ':'FAIL ')+n+(c||x===''?'':' :: '+x));};
const NAME='hud-craft-r2300.js',src=rd('r96/client-source/'+NAME),html=rd('r96/runtime-text/index.html'),A='r96/runtime-text/assets/r2300/';
ok('파일이 있다',src.length>2000);
try{new vm.Script(src||'!');ok('문법',!!src);}catch(e){ok('문법',false,String(e));}
const tag=`<script src="./${NAME}"></script>`;
ok('스크립트 줄이 정확히 하나, 한 줄에 하나만',html.split('\n').filter(l=>l.trim()===tag).length===1&&html.split(NAME).length===2);
const at=s=>html.indexOf(`src="./${s}"`);
ok('하단 띠를 꾸미는 앞 파일들보다 뒤에 읽힌다',at(NAME)>0&&['first-hud-r2069.js','ui-craft-r2293.js','visual-r93-ui.js','self-recovery-r2100.js','tower-full3d-r1487.js'].every(f=>at(f)>0&&at(f)<at(NAME)));
ok('공개판 확인 목록에 있다',rd('scripts/verify-r96-public.py').includes(NAME)&&rd('scripts/verify-r96-public.py').includes('assets/r2300/'));
ok('자동 검사에 들어 있다',rd('.github/workflows/pages.yml').includes('node r96/qa/r2300/r2300-cpu-check.cjs'));
let idx={files:[]};try{idx=JSON.parse(rd(A+'index.json'));}catch(_){}
const man=rd('r96/runtime-manifest.json');
ok('실행 목록에 js 와 자산이 있다',man.includes('"'+NAME+'"')&&idx.files.length>0&&idx.files.every(f=>man.includes('assets/r2300/'+f.file)));
ok('자산 해시가 목록과 같다',idx.files.length>0&&idx.files.every(f=>{try{return crypto.createHash('sha256').update(fs.readFileSync(R(A+f.file))).digest('hex')===f.sha256;}catch(_){return false;}}));
ok('자산 합계 120KB 이하',(()=>{try{return fs.readdirSync(R(A)).reduce((s,f)=>s+fs.statSync(R(A+f)).size,0)<=120000;}catch(_){return false;}})());
ok('새 단축키를 붙이지 않는다',!!src&&!/key(down|up|press)/.test(src));
ok('키 글(kbd)·기술 이름·숫자의 글자를 바꿔 쓰지 않는다',!!src&&!/(kbd|label|\.cd)[^;\n]{0,40}\.(textContent|innerHTML|innerText)\s*=[^=]/.test(src));
ok('display 에 !important 를 쓰지 않는다(잠긴 기술·비밀 칸 숨김 보호)',!!src&&!/display:[a-z-]+!important/.test(src));
ok('body·html 에 :has 를 걸지 않는다(글자 하나 바뀔 때마다 화면 전체를 다시 계산)',!!src&&!/(body|html)[^\s{},>+~]*:has\(/.test(src));
ok(':has 안에서 style 글을 읽지 않는다(이 파일과 R2293)',!!src&&[src,rd('r96/client-source/ui-craft-r2293.js')].every(t=>!/:has\([^)]*\[style/.test(t)));
ok('흐림(backdrop blur)·끝없이 도는 그림자 움직임이 없다',!!src&&!/backdrop-filter:blur/.test(src)&&![...src.matchAll(/@keyframes \w+\{((?:[^{}]*\{[^{}]*\})*)\}/g)].some(m=>/box-shadow|filter/.test(m[1])));
ok('움직임 줄이기 설정을 따른다',/prefers-reduced-motion/.test(src)&&/reducedMotion/.test(src));
ok('끄는 길이 있다',/storyworld\.r2300\.hud/.test(src)&&/__STORYWORLD_HUD_CRAFT_R2300__/.test(src));
ok('재사용 시간을 숫자로 박아 두지 않는다(밸런스가 바뀌어도 맞게)',!!src&&!/(blinkCD|specialCD|egoCD)\s*[:=]\s*\d/.test(src));
ok('게임 값을 고쳐 쓰지 않는다',!!src&&!/player\.\w+\s*(=[^=]|\+=|-=)/.test(src));
// 재사용 비율 셈: 꺼내 돌려 본다
let ratio=null;try{const m=/\/\*pure\*\/([\s\S]*?)\/\*end\*\//.exec(src);ratio=vm.runInNewContext('(()=>{'+m[1]+';return meter;})()');}catch(_){}
const run=(...v)=>{const s={};return v.map(x=>+ratio(s,x).toFixed(3));};const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
ok('셈: 걸린 순간 1, 반이 지나면 .5, 끝나면 0',!!ratio&&eq(run(10,5,0),[1,.5,0]));
ok('셈: 대기가 30% 길어져도 그 값이 새 기준',!!ratio&&eq(run(0,13,6.5),[0,1,.5]));
ok('셈: 도는 중에 다시 길게 걸리면 새로 1 부터',!!ratio&&eq(run(4,1,8,4),[1,.25,1,.5]));
ok('셈: 대기가 확 줄어도 0~1 안',!!ratio&&eq(run(10,9,1),[1,.9,.1]));
ok('셈: 잘못된 값·음수·끝없이 큰 값(잠김)은 0',!!ratio&&eq(run(NaN,-1,1e6,undefined),[0,0,0,0]));
ok('셈: 아주 조금 늘어난 값(프레임 흔들림)은 새로 걸린 것으로 보지 않는다',!!ratio&&eq(run(10,5,5.01),[1,.5,.501]));
console.log(`\nR2300 cpu ${pass}/${pass+fail}`);process.exit(fail?1:0);
