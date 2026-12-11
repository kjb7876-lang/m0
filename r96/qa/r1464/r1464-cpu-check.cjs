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
ok(O.puppetRule(sb('재판관'))===false&&O.puppetRule(sb('백색 사수'))===false&&O.puppetRule(sb('총지배인'))===false&&O.puppetRule(sb('상대 초인'))===false,'④ 재판관·백색 사수 = 제 R380 시트, 상대 초인 = Dots SW-R1464 B1 전용 몸(12-10, 꼭두각시 길 아님)');
ok(O.filterFor(sb('상대 초인'))===null&&O.filterFor(sb('재판관'))===null&&/f1464\|\|\(big\?/.test(p161),'④ 꼭두각시 길 보스가 없어(상대 초인도 제 몸) R161 밝기 손질은 걸리지 않음, R161 연결 고리는 남김');
ok(O.pending.length===0&&['검은 고리','일곱 번째 나팔','첫 번째 나팔','상대 초인'].every(x=>O.puppetRule(sb(x))===false),'④ Dots 몸 4종 도착 → 대기 없음, 넷 다 제 시트',O.pending);
ok(O.puppetRule(sb('첫 번째 나팔'))===false&&/"@samong:첫 번째 나팔":\{[^]*?r1452\/23-first-trumpet\//.test(CS('mob-2d-r1452-data.js')),'④ 첫 번째 나팔 = Dots 전용 시트(R1452-23), 꼭두각시 길 아님');
ok(O.puppetRule(sb('보스 · 재판관'))===false&&O.bossName(sb('보스 · 재판관'))==='재판관','④ 등급 말 뗀 이름');
ok(O.puppetRule({id:'mb-ep1b03#1',name:'재판관',boss:true,hp:5})===undefined&&O.puppetRule(sb('재판관',{boss:false}))===undefined&&O.puppetRule(sb('재판관',{samongR103:null}))===undefined,'④ 경계: 사몽 아닌·보스 아닌 같은 이름은 손대지 않음');
ok(O.puppetRule(sb('표에 없는 보스'))===undefined&&O.bossName(sb('표에 없는 보스'))===null,'④ 경계: 표에 없는 사몽 보스는 예전 그대로');
const idx=JSON.parse(RT('assets/r380/mobs/index.json')),byId=new Map(idx.mobs.map(m=>[m.id,m]));
ok(Object.values(O.OWN_R380).every(id=>byId.get(id)&&byId.get(byId.get(id).twin)),'④ 제 R380 시트와 좌우 짝이 색인에 있음');
ok(fs.existsSync(path.join(R,'runtime-text/assets/r1177/s06-rival-dots-attack-8.webp'))&&fs.existsSync(path.join(R,'runtime-text/assets/r1352/SW-R1352-D05_melee_hit_slash_12f.png'))&&fs.existsSync(path.join(R,'runtime-text/assets/r1352/SW-R1352-D05_melee_hit_stone_12f.png')),'④ 쓰는 시트 파일 있음');
// ⑥ Dots SW-R1464 1차(12-10 10:16Z): 보스 전용 몸 '@samongboss:<이름>'(같은 이름 일반 몹 '@samong:' 과 따로), 전용 스킬 fx24, 시전 자세 cast_side6
{const T={enemies:{'@samong:검은 고리':{name:'검은 고리',mark:1},'@samong:교주의 인장':{name:'교주의 인장',mark:2,sheets:{idle_side:{path:'assets/r1394/04-cult-seal/idle_side4.webp',n:4}}},'@samong:종이 왕':{name:'종이 왕',mark:4,sheets:{idle_side:{path:'assets/r1394/09-paper-king/idle_side4.webp',n:4}}},'b06-boss@ep1b06':{name:'회장에게 고용된 총지배인 · 맘몬',mark:3,sheets:{walk_side:{path:'assets/r1395/013-x/walk_side6.webp',n:6}}}}};const W2={window:null,__STORYWORLD_MOB_DIR_ART_R1377_DATA__:T};W2.window=W2;vm.runInNewContext(CS('samong-boss-dots-r1464-data.js'),W2);const D=W2.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__;
 const ex=p=>fs.existsSync(path.join(R,'runtime-text',p));const NEED={idle_side:4,walk_side:6,atk_side:6,hit_side:3,walk_up:4,atk_up:6,walk_down:4,atk_down:6};
 for(const nm of ['상대 초인','일곱 번째 나팔','검은 고리']){const E=T.enemies['@samongboss:'+nm];ok(E&&Object.entries(NEED).every(([k,c])=>E.sheets[k]&&E.sheets[k].n===c&&/^assets\/r1464\//.test(E.sheets[k].path)&&ex(E.sheets[k].path)&&E.sheets[k].feet.length===c),'⑥ '+nm+' 보스 전용 몸 8시트(assets/r1464, 파일 있음)',E&&Object.keys(E.sheets||{}));}
 ok(T.enemies['@samong:검은 고리'].mark===1,'⑥ 회귀: 같은 이름 일반 몹 검은 고리(R1394) 표는 그대로');
 {const B=T.enemies['@samongboss:교주의 인장'],M=T.enemies['@samong:교주의 인장'];ok(B&&B.sheets.cast_side===(D&&D.cast['교주의 인장'])&&B.sheets.idle_side===M.sheets.idle_side,'⑥ 교주의 인장(R1394 몸) 보스 사본에 S6 시전 자세 cast_side, 몸 시트는 R1394 그대로',B&&Object.keys(B.sheets));
  ok(M&&M.mark===2&&!M.sheets.cast_side,'⑥ 회귀: 같은 이름 일반 몹 교주의 인장 표에는 시전 자세 안 붙음',M&&Object.keys(M.sheets));}
 /* S13 종이 왕(RC-6): 몸은 R1394 '@samong:종이 왕' 표 → 보스 사본에만 시전 자세(교주의 인장과 같은 길) */
 {const B=T.enemies['@samongboss:종이 왕'],M=T.enemies['@samong:종이 왕'];ok(B&&B.sheets.cast_side===(D&&D.cast['종이 왕'])&&B.sheets.idle_side===M.sheets.idle_side,'⑥ 종이 왕(R1394 몸) 보스 사본에 S13 시전 자세 cast_side, 몸 시트는 R1394 그대로',B&&Object.keys(B.sheets));
  ok(M&&M.mark===4&&!M.sheets.cast_side,'⑥ 회귀: 같은 이름 일반 몹 종이 왕 표에는 시전 자세 안 붙음',M&&Object.keys(M.sheets));
  const f13=D&&D.fx['종이 왕'];ok(f13&&f13.py>=172&&f13.py<=184&&f13.scale>=1.3,'⑥ 종이 왕 종이 성벽 fx 는 성벽 밑동(y≈179)을 자리 점에',f13);}
 /* S10 총지배인(역행 RB): 몸은 새빛호텔 총지배인 본인 R1395/013 표(b06-boss@ep1b06) → 사몽 보스 사본에만 시전 자세. 본편 b06-boss 표는 그대로(Dots: b06-boss·b06b-boss·G013 에 쓰지 말 것) */
 {const B=T.enemies['@samongboss:총지배인'],H=T.enemies['b06-boss@ep1b06'];ok(B&&B.sheets.cast_side===(D&&D.cast['총지배인'])&&B.sheets.walk_side===H.sheets.walk_side,'⑥ 총지배인(R1395/013 몸) 보스 사본에 S10 시전 자세 cast_side, 몸 시트는 R1395 그대로',B&&Object.keys(B.sheets));
  ok(H&&H.mark===3&&!H.sheets.cast_side,'⑥ 회귀: 본편 b06-boss 총지배인 표에는 시전 자세 안 붙음',H&&Object.keys(H.sheets));
  const f10=D&&D.fx['총지배인'],f18=D&&D.fx['미카엘라'];ok(f10&&f10.py>=185&&f10.py<=196,'⑥ 총지배인 선택지 벽 fx 는 문 밑동(y≈193)을 자리 점에 세움',f10);ok(f18&&f18.py===134,'⑥ 미카엘라 fx 는 Dots 타깃 중심(128,134)을 자리 점에',f18);}
 for(const nm of ['검은 고리','상대 초인','첫 번째 나팔','일곱 번째 나팔','코어 아래의 검은 뿌리','봉합부인','강재헌','교주의 인장','검은 명령선','페르소나','총지배인','미카엘라','백색 손님','재판관','종이 왕','백색 사수','스토리텔러']){const f=D&&D.fx[nm],c=D&&D.cast[nm];if(nm==='스토리텔러'){ok(f&&ex(f.path)&&f.n===24,'⑥ '+nm+' 전용 스킬 fx24',f);continue;}ok(f&&/^assets\/r1464\/fx\//.test(f.path)&&ex(f.path)&&f.cell===256&&f.n===24&&f.cols===6&&f.fps===16,'⑥ '+nm+' 전용 스킬 fx24',f);ok(c&&ex(c.path)&&c.n===6&&c.cell===512,'⑥ '+nm+' 시전 자세 6칸',c);}
 /* S16 스토리텔러: QA 15차 — Dots 시전 몸(둥근 겹갑·두루마리 얼굴)이 게임 R380 제 그림(마디 갑주·종이 얼굴)과 다른 인물로 읽혀(8.52) 시전 동안에도 제 그림 유지, fx 만 Dots */
 {const f=D&&D.fx['스토리텔러'];ok(f&&ex(f.path)&&f.n===24&&!D.cast['스토리텔러'],'⑥ 스토리텔러 = Dots S16 fx 만, 시전 자세는 제 그림(cast 표 없음)',D&&D.cast['스토리텔러']);}
 const W3={localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,fetch:undefined,__STORYWORLD_SAMONG_BOSS_DOTS_R1464__:D};W3.window=W3;const reg3={},sh3={};W3.__STORYWORLD_BOSS_IDENTITY_R1346__={register:(id,v)=>{reg3[id]=v;return v;},addSheet:(k,v)=>{sh3[k]=v;return v;}};
 vm.runInNewContext(CS('samong-boss-own-r1464.js'),W3);const O3=W3.__STORYWORLD_SAMONG_BOSS_OWN_R1464__;O3.registerAll&&O3.registerAll();
 /* 일곱 번째 나팔: 원본 틀(c104-mid)은 몸을 안 그림 → 엔진에 Dots B3 대기 칸을 자리 몸으로(꼭두각시 길 아님, R161 붉은 기운·어둡게 없음) */
 {W3.__STORYWORLD_MOB_DIR_ART_R1377_DATA__=T;let got=null;W3.__STORYWORLD_APPROVED_MOBS_R380__={frameOf:(e,m,id)=>(got={m,id},{path:m.path,assetFrame:{}})};
  const base={path:'engine-base'},e7=sb('일곱 번째 나팔',{samongR103:'sz115-RG-1'});const f7=O3.ownFrame(e7,base);
  ok(f7&&f7.path==='assets/r1464/b3-seventh-trumpet/idle_side4.webp'&&got&&got.m.cell[0]===512&&got.m.cols===4&&got.m.pivot[1]>=480&&got.m.move.length===4,'⑥ 일곱 번째 나팔 자리 몸 = Dots B3 대기 시트(512칸·4장·발 줄)',got&&got.m);
  ok(O3.puppetRule(e7)===false&&O3.filterFor(e7)===null,'⑥ 일곱 번째 나팔 꼭두각시 길·어둡게 없음');
  got=null;ok(O3.ownFrame(sb('일곱 번째 나팔',{hp:0}),base).path==='assets/r1464/b3-seventh-trumpet/idle_side4.webp','⑥ 경계: 쓰러지는 순간도 같은 자리 몸(R1377 죽음 칸이 바꿔 낌)');
  got=null;ok(O3.ownFrame(sb('검은 고리'),base)===base&&!got,'⑥ 회귀: 몸을 그리는 원본 틀(검은 고리)은 엔진 틀 그대로 → R1377 이 바꿔 낌');
  delete T.enemies['@samongboss:일곱 번째 나팔'];got=null;ok(O3.ownFrame(e7,base)===base,'⑥ 경계: Dots 표가 없으면 예전 그대로');}
 /* R380 제 그림 보스(검은 뿌리·봉합부인·순찰자)는 R1377 표가 없다 → 고유 스킬 시전 동안 R1464 frameFor 가 Dots 시전 자세 칸을 넘김(12-10 12:16Z S1~S3) */
 {let got=null;W3.__STORYWORLD_APPROVED_MOBS_R380__={frameOf:(e,m,id)=>(got={m,id},{path:m.path,assetFrame:{}})};W3.readyImage=()=>({image:{naturalWidth:3072}});const base={path:'own-r380'};
  {const f=D&&D.fx['순찰자'];ok(f&&ex(f.path)&&f.n===24&&f.scale===1.5,'⑥ 순찰자 = 전용 스킬 fx24(발자국 1.5배)',f);}
  for(const nm of ['코어 아래의 검은 뿌리','봉합부인','순찰자','강재헌','검은 명령선','백색 손님','재판관','백색 사수']){const C=D&&D.cast[nm];
   W3.time=10;const e=sb(nm,{samongR103:'sz115-S02-1',r1346CastT:9.75});got=null;const f=O3.ownFrame(e,base);
   ok(C&&f&&f.path===C.path&&got&&got.m.cell[0]===512&&got.m.attack[0]===2&&got.m.visibleHeight===C.vis&&C.vis>100&&got.m.facing===(nm==='순찰자'?'left':'right'),'⑥ '+nm+' 시전 .25초 = Dots 시전 자세 3번째 칸(512칸, 몸 키 표, 시트 얼굴 방향 — 순찰자 r2 는 왼쪽을 봄)',got&&got.m);
   W3.time=10.7;got=null;ok(O3.ownFrame(e,base)===base,'⑥ 경계: '+nm+' 시전 끝(.6초 지남) → 제 그림');
   got=null;ok(O3.ownFrame(sb(nm,{samongR103:'sz115-S02-1'}),base)===base,'⑥ 경계: '+nm+' 시전 안 함 → 제 그림');}
  /* S9 페르소나(내 얼굴을 쓴 자): Dots 시전 자세는 환도형 한 가지 — 그 판에 환도 얼굴(persona-hwando-w)을 쓸 때만, 나머지 일곱 영웅 얼굴은 예전 그대로 */
  {const C=D&&D.cast['페르소나'];W3.time=10;const e=sb('페르소나',{samongR103:'sz115-S07-3',r1346CastT:9.75});
   const bh={path:'assets/r380/mobs/persona-hwando-w.webp'};got=null;const f=O3.ownFrame(e,bh);ok(C&&f&&f.path===C.path&&got&&got.m.attack[0]===2&&got.m.visibleHeight===C.vis,'⑥ 페르소나 환도 얼굴 시전 .25초 = Dots S9 시전 칸',got&&got.m);
   for(const h of ['seoha','michaela','lauren','neon','hunter','gunner','slayer']){const bo={path:'assets/r380/mobs/persona-'+h+'-w.webp'};got=null;ok(O3.ownFrame(e,bo)===bo,'⑥ 경계: 페르소나 '+h+' 얼굴은 시전 중에도 제 그림');}
   W3.time=10.7;got=null;ok(O3.ownFrame(e,bh)===bh,'⑥ 경계: 페르소나 시전 끝 → 환도 얼굴 제 그림');}
  /* S18 미카엘라(M-1 마지막에 남은 사람): R1098 persona-michaela-w 몸 → 시전 동안 Dots S18 시전 칸. 같은 그림을 쓰는 페르소나(미카엘라 얼굴)는 S9 규칙대로 제 그림 */
  {const C=D&&D.cast['미카엘라'];W3.time=10;const e=sb('미카엘라',{samongR103:'sz115-M-1',r1346CastT:9.75});const bm={path:'assets/r380/mobs/persona-michaela-w.webp'};
   got=null;const f=O3.ownFrame(e,bm);ok(C&&f&&f.path===C.path&&got&&got.m.attack[0]===2&&got.m.visibleHeight===C.vis&&C.vis>100&&got.m.facing==='right','⑥ 미카엘라 시전 .25초 = Dots S18 시전 칸',got&&got.m);
   const bk={path:'assets/r1395/038-arbelia-bound-tampered-command/walk_side6.webp'};got=null;ok(O3.ownFrame(e,bk)===bk,'⑥ 경계: 미카엘라 첫 순간 다른 그림(kair-great-03)일 땐 시전 칸 안 끼움');
   W3.time=10.7;got=null;ok(O3.ownFrame(e,bm)===bm,'⑥ 경계: 미카엘라 시전 끝 → 제 그림');
   W3.time=10;got=null;const ep=sb('페르소나',{samongR103:'sz115-S07-3',r1346CastT:9.75});ok(O3.ownFrame(ep,bm)===bm,'⑥ 회귀: 페르소나 미카엘라 얼굴은 S18 시전 칸 안 씀');}
  W3.time=10;got=null;ok(O3.ownFrame(sb('스토리텔러',{samongR103:'sz115-RF-1',r1346CastT:9.75}),base)===base&&!got,'⑥ 스토리텔러 시전 .25초에도 제 R380 그림(QA 15차 연속성)');
  W3.time=10;got=null;ok(O3.ownFrame(sb('상대 초인',{r1346CastT:9.8}),base)===base&&!got,'⑥ 회귀: R1377 표 보스(상대 초인)는 R1377 cast_side 가 맡음 — frameFor 는 그대로');
  delete W3.readyImage;}
 ok(['검은 고리','상대 초인','첫 번째 나팔','일곱 번째 나팔','강재헌','교주의 인장','검은 명령선','페르소나','총지배인','미카엘라','백색 손님','재판관','종이 왕','백색 사수','스토리텔러'].every(nm=>{const r=reg3['sm1464:'+nm];return r&&sh3[r.sig.sheet]&&sh3[r.sig.sheet].path===D.fx[nm].path;}),'⑥ 네 보스 스킬 표가 Dots 전용 fx24 시트를 씀',Object.fromEntries(Object.entries(reg3).slice(0,4).map(([k,v])=>[k,v.sig.sheet])));
 {const src=RT('fx-alpha-rules-r1369.js'),m=src.match(/const BODY=(\/.*?\/)\n?const DANGER/s)||src.match(/const BODY=(\/[^\n]*?\/);/);const BODY=m?eval(m[1]):null;const paths=[...Object.values(D.fx),...Object.values(D.cast)].map(v=>v.path);
  const mx=src.match(/const EXCLUDE=(\/[^\n]*?\/);/),EXC=mx?eval(mx[1]):null;const bad=BODY&&EXC?paths.filter(q=>BODY.test(q)||EXC.test(q)):['BODY·EXCLUDE 정규식 못 찾음'];ok(BODY&&paths.length>20&&!bad.length,'⑥ R1464 fx·시전 그림 경로에 R1369 몸 겹침 낱말(orbit·guard·aura 등)·제외 낱말(rain·fog·mist 등) 없음 — 있으면 알파 .3/.15 로 옅어짐(QA 10차 S18)',bad);}
 ok(reg3['sm1464:미카엘라']&&reg3['sm1464:미카엘라'].sig.shape==='spiral','⑥ 미카엘라 판석은 영웅 둘레를 조여 오는 나선(QA 10차: 보스 둘레 orbit 은 벽 위에 겹쳐 영웅을 노리는 게 안 읽힘)',reg3['sm1464:미카엘라']);
 {const ks=Object.keys(reg3).filter(k=>/^sm1464:/.test(k));ok(ks.length===18&&ks.every(k=>/dots/.test(reg3[k].sig.sheet)),'⑥ S16 스토리텔러까지 18명 모두 Dots 전용 스킬 시트(임시 공용 시트 남은 보스 없음)',ks.filter(k=>!/dots/.test(reg3[k].sig.sheet)));}
 const pairs3=Object.values(reg3).map(v=>v.sig.shape+'|'+v.sig.sheet);ok(new Set(pairs3).size===pairs3.length,'⑥ 바꾼 뒤에도 보스마다 (모양, 시트) 다름');}
{const src=CS('mob-dir-art-r1377.js');ok(/if\(n&&e\.boss&&D\['@samongboss:'\+n\]\)return D\['@samongboss:'\+n\];/.test(src),'⑥ R1377 entry 가 사몽 보스는 @samongboss 를 먼저 봄');}
{const html=RT('index.html'),a=html.indexOf('src="./mob-dir-art-r1377-data.js"'),b=html.indexOf('src="./samong-boss-dots-r1464-data.js"'),c=html.indexOf('src="./samong-boss-own-r1464.js"');ok(a>0&&b>a&&c>b,'⑥ 데이터 스크립트: R1377 표 뒤, R1464 오버레이 앞');ok(RT('samong-boss-dots-r1464-data.js')===CS('samong-boss-dots-r1464-data.js'),'⑥ 데이터 runtime-text 사본');}
// ⑤ 순서
const html=RT('index.html'),i1=html.indexOf('src="./boss-identity-r1346.js"'),i2=html.indexOf('src="./boss-unique-r1358.js"'),i3=html.indexOf('src="./samong-boss-own-r1464.js"');
ok(i1>0&&i2>i1&&i3>i2&&html.split('samong-boss-own-r1464.js').length===2,'⑤ 스크립트 한 번, R1346·R1358 뒤');
console.log(JSON.stringify({total:n,failed:bad}));process.exit(bad?1:0);
