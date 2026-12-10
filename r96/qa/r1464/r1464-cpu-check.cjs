// R1464 CPU 검사 — 사몽(에피소드·역행·미카엘라) 보스가 빌린 그림·빌린 스킬 대신 제 것을(사용자 2026-12-10 "보스가 왜 다른그림으로 나와?" → "당연하지",
//  "서사에맞는 고유 프레임애니메이션 이펙트스킬도 사용해야해", "사몽역행 미카엘라엔딩까지 다"). 브라우저 검사: qa/r1464/r1464-browser.mjs, 전수: qa/r1464/boss-census.mjs.
//  ① 스킬 표가 사몽 장·구역 보스 이름 전부(18명)를 덮고 남는 이름이 없다. ② 보스마다 (모양, 시트) 가 다르고, 시트는 다른 보스 전용(r1358) 아님, 모양은 R1346 틀 안.
//  ③ 연결 한 줄: R1346 idOf 가 e.r1346Id 를 먼저 본다(경계: 없으면 예전 nativeId), R161 puppetOf 가 R1464 규칙을 따른다(경계: 규칙 없는 몹은 예전 그대로).
//  ④ 그림 규칙: 재판관·백색 사수 → 제 R380 시트(좌우 짝 있음), 상대 초인 → R161 Dots 시트, Dots 대기 3명은 꼭두각시 규칙 그대로(undefined). 사몽 아닌·보스 아닌 같은 이름은 손대지 않음.
//  ⑤ 스크립트 순서: boss-identity-r1346·boss-unique-r1358 뒤. runtime-text 사본 = client-source.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'../..');let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d).slice(0,300));}else console.log('ok',m);};
const CS=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
for(const f of ['samong-boss-own-r1464.js','boss-identity-r1346.js','samong-r161.js'])ok(RT(f)===CS(f),f+' runtime-text 사본 = client-source');
// 사몽 보스 이름(장 EP + 구역 z.boss)
const r103=CS('samong-r103.js'),names=new Set([...r103.matchAll(/boss:\{name:'([^']+)',donor:/g)].map(m=>m[1]));
const zd=CS('samong-zones-r115-data.js');for(const m of zd.matchAll(/"boss":\{"name":"([^"]+)"/g))names.add(m[1]);
const reg={},W={localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,fetch:undefined};W.window=W;
W.__STORYWORLD_BOSS_IDENTITY_R1346__={register:(id,v)=>{reg[id]=v;return v;},addSheet:(k,v)=>v};
const ctx=vm.createContext(W);vm.runInContext(CS('samong-boss-own-r1464.js'),ctx);const O=W.__STORYWORLD_SAMONG_BOSS_OWN_R1464__;
ok(!!O,'오버레이 실림');const SK=O.SKILL;
ok(names.size===18&&[...names].every(x=>SK[x]),'① 사몽 보스 18명 모두 고유 스킬 표에 있음',[...names].filter(x=>!SK[x]));
ok(Object.keys(SK).every(x=>names.has(x)),'① 표에 사몽 보스 아닌 이름 없음',Object.keys(SK).filter(x=>!names.has(x)));
const pairs=Object.values(SK).map(s=>s.shape+'|'+s.sheet);ok(new Set(pairs).size===pairs.length,'② 보스마다 (모양, 시트) 다름');
const ARCH=['line','wall','ring','expand','chase','spiral','cross','rain','orbit','zigzag'];ok(Object.values(SK).every(s=>ARCH.includes(s.shape)&&s.why&&s.why.length>6),'② 모양은 R1346 틀, 서사 근거 있음');
ok(Object.values(SK).every(s=>!/^r1358-/.test(s.sheet)),'② 다른 보스 전용 r1358 시트를 빌리지 않음');
ok(SK['상대 초인'].sheet==='sm1464-vibro-blade','② 상대 초인 = 팔뚝 진동 블레이드 시트');
// register 는 R1346 이 있을 때 이름마다 sm1464:<이름>
vm.runInContext("void 0",ctx);
// ③ 연결 한 줄
const idsrc=CS('boss-identity-r1346.js');ok(/const idOf=e=>\{if\(!e\)return '';if\(e\.r1346Id\)return String\(e\.r1346Id\);/.test(idsrc),'③ R1346 idOf 가 r1346Id 먼저');
{const m=idsrc.match(/const ALIAS=[^\n]*\n(const idOf=[^\n]*)/);const f=vm.runInNewContext('const ALIAS={"mb-ep1a08|병원 심부의 집도의":"mb-ep1a08s"};'+m[1]+';[idOf({nativeId:"u203-mid",r1346Id:"sm1464:상대 초인"}),idOf({nativeId:"u203-mid"}),idOf({nativeId:"mb-ep1a08",name:"병원 심부의 집도의"}),idOf(null)]');
 ok(f[0]==='sm1464:상대 초인'&&f[1]==='u203-mid'&&f[2]==='mb-ep1a08s'&&f[3]==='','③ 경계: r1346Id 없으면 예전 nativeId·별칭',f);}
const p161=CS('samong-r161.js');ok(/const puppetOf=e=>rule1464\(e\)===true\?[^\n]*:rule1464\(e\)!==false&&prefs\.puppet[^\n]*&&!dotsR1394\(e\);/.test(p161),'③ R161 puppetOf 가 R1464 규칙 따르고 예전 조건은 그대로');
// ④ 그림 규칙
const sb=(name,o={})=>({id:'sm103:x:b:1',name,boss:true,samongR103:'sz115-RC-1',hp:5,...o});
ok(O.puppetRule(sb('재판관'))===false&&O.puppetRule(sb('백색 사수'))===false&&O.puppetRule(sb('총지배인'))===false&&O.puppetRule(sb('상대 초인'))===true,'④ 재판관·백색 사수 = 제 시트, 상대 초인 = Dots 시트 길');
ok(/brightness\(1\.0\d\)/.test(O.filterFor(sb('상대 초인'))||'')&&O.filterFor(sb('재판관'))===null&&/f1464\|\|\(big\?/.test(p161),'④ 상대 초인 Dots 시트는 어둡게(.82) 대신 밝고 또렷하게, 다른 보스는 예전 필터');
ok(O.pending.every(x=>O.puppetRule(sb(x))===undefined)&&O.pending.length===2,'④ Dots 대기 2명(검은 고리·일곱 번째 나팔)은 예전 규칙 그대로',O.pending);
ok(O.puppetRule(sb('첫 번째 나팔'))===false&&/"@samong:첫 번째 나팔":\{[^]*?r1452\/23-first-trumpet\//.test(CS('mob-2d-r1452-data.js')),'④ 첫 번째 나팔 = Dots 전용 시트(R1452-23), 꼭두각시 길 아님');
ok(O.puppetRule(sb('보스 · 재판관'))===false&&O.bossName(sb('보스 · 재판관'))==='재판관','④ 등급 말 뗀 이름');
ok(O.puppetRule({id:'mb-ep1b03#1',name:'재판관',boss:true,hp:5})===undefined&&O.puppetRule(sb('재판관',{boss:false}))===undefined&&O.puppetRule(sb('재판관',{samongR103:null}))===undefined,'④ 경계: 사몽 아닌·보스 아닌 같은 이름은 손대지 않음');
ok(O.puppetRule(sb('표에 없는 보스'))===undefined&&O.bossName(sb('표에 없는 보스'))===null,'④ 경계: 표에 없는 사몽 보스는 예전 그대로');
const idx=JSON.parse(RT('assets/r380/mobs/index.json')),byId=new Map(idx.mobs.map(m=>[m.id,m]));
ok(Object.values(O.OWN_R380).every(id=>byId.get(id)&&byId.get(byId.get(id).twin)),'④ 제 R380 시트와 좌우 짝이 색인에 있음');
ok(fs.existsSync(path.join(R,'runtime-text/assets/r1177/s06-rival-dots-attack-8.webp'))&&fs.existsSync(path.join(R,'runtime-text/assets/r1352/SW-R1352-D05_melee_hit_slash_12f.png'))&&fs.existsSync(path.join(R,'runtime-text/assets/r1352/SW-R1352-D05_melee_hit_stone_12f.png')),'④ 쓰는 시트 파일 있음');
// ⑤ 순서
const html=RT('index.html'),i1=html.indexOf('src="./boss-identity-r1346.js"'),i2=html.indexOf('src="./boss-unique-r1358.js"'),i3=html.indexOf('src="./samong-boss-own-r1464.js"');
ok(i1>0&&i2>i1&&i3>i2&&html.split('samong-boss-own-r1464.js').length===2,'⑤ 스크립트 한 번, R1346·R1358 뒤');
console.log(JSON.stringify({total:n,failed:bad}));process.exit(bad?1:0);
