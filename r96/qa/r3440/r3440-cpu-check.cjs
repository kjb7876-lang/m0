// R3440 보스 스킬 화면의 겹친 글 — 파일만 보는 검사. 자리와 그림은 r3440-browser.mjs(여섯 화면)가 본다.
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'../..'),rd=(d,f)=>fs.readFileSync(path.join(R,d,f),'utf8');
const rows=[],ok=(n,v,d)=>{rows.push(!!v);console.log((v?'PASS ':'FAIL ')+n+(v||d===undefined?'':' '+JSON.stringify(d).slice(0,300)));};
const F=['boss-skill-window-r3422.js','boss-skill-fight-r3421.js','self-growth-r2530.js','first-face-r2066.js'],S=Object.fromEntries(F.map(f=>[f,rd('client-source',f)]));
for(const f of F)ok(f+' 실행본이 원본과 같다',rd('runtime-text',f)===S[f]);
const W=S[F[0]],C=S[F[1]],D=S[F[3]];
// 헬 카드의 숫자는 적어 두지 않고 규칙이 쓰는 값에서 읽는다
{const src=/function hard\(k\)\{.*?\n/s.exec(D)?.[0]||'',run=(b,c,k)=>vm.runInNewContext(src+';hard('+k+')',{window:{__STORYWORLD_STORY_HELL_R3400__:b&&{pure:{BITE:b}},__STORYWORLD_HP_BAND_R1440__:c&&{HIT_CAP:c}},G:(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},Math});
 ok('헬 카드: 보스 피해와 한 대의 끝을 값에서 셈한다',/보스는 43배부터/.test(run(12,.3,3.6))&&/최대 체력 30%까지/.test(run(12,.3,3.6))&&/보스는 20배부터/.test(run(10,.25,2))&&/25%까지/.test(run(10,.25,2)));
 ok('헬 카드: 규칙이 실리지 않았으면 줄을 만들지 않는다',run(0,.3,3.6)===''&&run(12,0,3.6)===''&&run(12,.3,0)==='');}
// 난이도 수치는 그대로다
ok('난이도 수치를 바꾸지 않았다',/POWER=3,HARM=12,CAP=\.011,STEEP=35,BITE=12/.test(rd('client-source','story-hell-r3400.js'))&&/HIT_CAP=\.30/.test(rd('client-source','hp-band-damage-r1440.js'))&&/CHANCE:\.07,CD:7,GAP:\.5,POWER:1\.3/.test(C)&&/RADIUS:1\.15,WIDE:1\.5/.test(C));
// 겨눈 자리의 진한 겹은 모든 몸보다 앞 차례(=뒤에 그려짐)
{const src=/function bodyOrder\(cmds\)\{.*?\n/s.exec(C)?.[0]||'',at=l=>vm.runInNewContext(src+';bodyOrder(l)',{l,Infinity}),c=(k,o,kind='image')=>({owner:{kind:k},kind,order:o});
 ok('진한 겹이 놓일 자리: 영웅과 적 가운데 가장 먼저 그리는 몸',at([c('scene',3),c('enemy',9),c('hero',7),c('hero',5,'fill')])===7&&at([c('scene',1)])===Infinity&&at([null,{}])===Infinity);}
ok('화면 전체를 다시 셈하게 하는 :has 규칙이 없다',!/:has\(/.test(W.replace(/\/\*[\s\S]*?\*\//g,'')));
{const f=[...C.matchAll(/(?:TINT|AIM|UNDER)='([^']+)'/g)].map(m=>m[1]);ok('그림판 필터는 기록기가 아는 것만',f.length===3&&f.every(x=>x.split(' ').every(y=>/^(brightness|saturate|contrast)\(/.test(y))),f);}
// R3441 심사 권고: 테는 스티커처럼 두껍지 않게, 보라 테가 도는 그림은 고른 표시로 읽히지 않게
{const rim=+(/RIM=([.\d]+)/.exec(C)||[])[1],w={};vm.runInNewContext(rd('client-source','boss-skill-data-r3420.js'),{window:w,Object});const paths=new Map(w.__STORYWORLD_BOSS_SKILL_DATA_R3420__.rows.map(r=>[r.sheet.path,r.name])),SOFT=vm.runInNewContext('('+(/const SOFT=(\{.*?\});/.exec(C)||[,'{}'])[1]+')');ok('겨눈 그림의 검은 테가 그림 너비의 1.8% 이하',rim>0&&rim<=.018,rim);
 const key=[...paths].find(x=>x[1]==='솟는 뿌리')[0],soft=+(/saturate\(([.\d]+)\)/.exec(SOFT[key]||'')||[])[1];ok('솟는 뿌리의 채도를 낮춰 그린다(표의 이름이 진짜 그림 경로와 같다)',soft>0&&soft<=.8&&Object.keys(SOFT).every(x=>paths.has(x)),[key,SOFT]);}
ok('CI 가 이 검사를 돌린다',fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r3440/r3440-cpu-check.cjs'));
const bad=rows.filter(x=>!x).length;console.log(`R3440 cpu ${rows.length-bad}/${rows.length} 통과`);process.exit(bad?1:0);
