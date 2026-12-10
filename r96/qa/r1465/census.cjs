// R1465 보스 고유/공용 스킬 전수표 만들기 → docs/boss-skill-census-r1465.md (node r96/qa/r1465/census.cjs)
//  대상 = 엔진 보스 표(portable-data assetMap 의 boss·midboss) + 상위수문장 12 + 이름표 겹침 2. 사몽·무한생존·탑은 nativeId 를 빌려 와 같은 행을 따른다.
//  분당 횟수는 재사용 시간으로 계산(전 = R1465 전, 후 = 지금 규칙). 실측은 r1465-cpu-check(3분 모의)·r1465-browser(실엔진) 참고.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..');
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const sb={window:{},localStorage:{getItem:()=>null,setItem(){}},time:0,player:{x:10,y:10},room:{enemies:[]},effects:[],Math,JSON,String,Object,Number,Array,Set,Map,WeakMap,WeakSet,Promise,RegExp,console};
sb.window.window=sb.window;vm.createContext(sb);for(const f of ['boss-identity-r1346.js','boss-unique-r1358.js','boss-skill-mix-r1465.js'])vm.runInContext(read('client-source/'+f),sb);
const M=sb.window.__STORYWORLD_BOSS_SKILL_MIX_R1465__;
const html=read('runtime-text/index.html'),pd=JSON.parse(html.match(/<script type="application\/json" id="portable-data">([\s\S]*?)<\/script>/)[1]);
const roster=[];for(const z of pd.assetMap.zones||[])for(const a of z.actors||[])if(a.boss||a.midboss)roster.push({id:a.id,name:a.name,boss:!!a.boss,zone:z.id});
for(let i=49;i<=60;i++)roster.push({id:'kair-elite-'+i,name:'상위 수문장 '+i,boss:false,zone:'kair'});
roster.push({id:'mb-ep1a08',name:'병원 심부의 집도의',boss:false,zone:'ep1a08'},{id:'mb-ep1a10',name:'중독을 부르는 주사기 환영체',boss:false,zone:'ep1a09'});
const E=r=>({nativeId:r.id,name:r.name,boss:r.boss,midboss:!r.boss,hp:1,maxHp:1});
const rows=M.census(roster.map(E));const pct=x=>Math.round(x*100)+'%';
let md=`# 보스 고유/공용 스킬 전수표 (R1465, ${new Date().toISOString().slice(0,10)})\n\n`+
`대상 ${rows.length}명(본보스 ${rows.filter(r=>r.tier==='boss').length}·중간보스/수문장 ${rows.filter(r=>r.tier!=='boss').length}). 분당 횟수는 재사용 시간으로 계산한 값(전투가 끊김 없이 이어질 때)이며, 실측은 CPU 3분 모의·헤드리스 실엔진 검사로 따로 확인했다.\n\n`+
`- **공용**: R241 운석·바닥 고리(모든 보스, 16초), R330 재해(전: 중간보스만 18초 / 후: 사용자 12-10 08:55Z 지시로 모든 보스, 보스마다 맞는 종류, 운석은 재해 2번에 1번꼴).\n- **고유**: R1346·R1358 시그니처(전 14~16초 → 후 6~8초, 시전마다 6박자 변주) + 자기 파일 고유 스킬(R1239·R1258·R1263·R1042·R1274·R1343·R1345·R1241).\n- **후 규칙**: 시그니처 보스는 공용이 '고유 시전 수의 절반 이하, 20초 간격', 자기 파일 고유 스킬 보스는 공용 48초에 한 번. 운석·바닥 고리는 지우지 않음.\n- ★ = 이번에 새로 고유 스킬을 받은 보스(임시 시트, Dots SW-R1465 요청).\n\n`+
`| 지역 | 보스 | 구분 | 고유 스킬 | 재해 종류 | 고유 비중 전 | 후 | 후 공용 운석:재해(분당) |\n|---|---|---|---|---|---|---|---|\n`;
const FILL=M.fill;
for(let i=0;i<rows.length;i++){const r=rows[i],z=roster[i];const star=FILL[r.id]?'★ ':'';
 md+=`| ${z.zone} | ${star}${r.name} (\`${r.id}\`) | ${r.tier==='boss'?'본보스':'중간'} | ${r.unique.map(k=>k.name+(k.temp?'(임시 그림)':'')).join(', ')||'**없음**'} | ${(r.common.find(k=>k.kind==='disaster')||{name:'-'}).name.replace('R330 재해 · ','')} | ${pct(r.before.share)} (${r.before.unique}:${r.before.common}) | ${pct(r.after.share)} (${r.after.unique}:${r.after.common}) | ${r.after.meteor}:${r.after.disaster} |\n`;}
const lo=rows.filter(r=>r.after.share<2/3);md+=`\n후 고유 비중 2/3 미만: ${lo.length}명. 전 평균 ${pct(rows.reduce((s,r)=>s+r.before.share,0)/rows.length)} → 후 평균 ${pct(rows.reduce((s,r)=>s+r.after.share,0)/rows.length)}.\n\n`+
`## 다른 모드\n- 사몽 보스 16명은 스토리 보스의 nativeId 를 빌려 온다(samong-r103 donor) → 위 행의 고유 스킬을 그대로 쓴다. 사몽 전용 스킬은 사몽 보스 스레드가 \`register('name:보스 이름',{own|variants})\` 로 끼운다.\n- 무한생존·감정의 탑·포탈 보스도 원본 nativeId 를 복사하므로 같은 행을 따른다. 새 보스(악성 사념체 등)는 같은 register 로 셈·변주에 들어온다.\n`;
fs.mkdirSync(path.join(ROOT,'docs'),{recursive:true});fs.writeFileSync(path.join(ROOT,'docs/boss-skill-census-r1465.md'),md);console.log(md.split('\n').slice(-8).join('\n'));
