'use strict';
// R1510 CPU 검사: 무한생존 성유물 조합 단계 → 3D 영웅 외관 0~5단계(고유색 빛·발밑 프레임 오라·빛가루 셰이더·등 뒤 문양·머리 위 후광).
// 정상 경로 + 경계값(점수 문턱 바로 아래/위, 모르는 id, 빈 목록, 각성만) + 회귀(투명도 상한 R1369/R1475, 수묵·국지광 제외, 새 WebGL 없음, 스크립트 순서·목록).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const read=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
const J=v=>JSON.parse(JSON.stringify(v));
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const eq=(a,b,m)=>{assert.deepEqual(J(a),J(b),m);n++;};
const src=read('hero-ascend-r1510.js'),relic=read('survival-relic-r1482.js'),html=read('index.html');

// 1) 성유물 모듈과 함께 읽어 순수 함수 꺼내기(엔진 없이도 터지지 않아야 함)
const g={console,setTimeout:()=>0,requestAnimationFrame:()=>0,localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'loading',addEventListener(){},getElementById:()=>null}};
g.window=g;g.addEventListener=()=>{};
vm.createContext(g);
try{vm.runInContext(relic,g);}catch(_){/* 엔진 함수 없음 — pure 만 쓴다 */}
vm.runInContext(src,g);
const A=g.__STORYWORLD_HERO_ASCEND_R1510__;ok(A&&A.pure,'API·pure 있음');
const P=A.pure,BY=g.__STORYWORLD_SURVIVAL_RELIC_R1482__.pure.BY;
const st=(ids,aw)=>P.stageOf(P.score(ids,aw,BY));

// 2) 점수·단계(정상 + 경계)
eq(P.score([],false,BY),0,'빈 목록 0점');
eq(st([],false),0,'빈 목록 0단계');
eq(st(['edge1','edge2','ward1','time1','shade1','shade2'],false),0,'1단계 조각만 6개 = 외관 그대로(조합해야 바뀜)');
eq(st(['edgeA'],false),1,'첫 조합(2단계 1개) = 1단계');
eq(st(['edgeA','wardA'],false),2,'2단계 2개 = 2단계');
eq(st(['edgeA','wardA','shadeA'],false),3,'2단계 3개 = 3점 = 3단계(문턱 3 바로 위)');
eq(st(['edgeM'],false),3,'신화 1개 = 3단계');
eq(st(['edgeM','edgeA'],false),3,'신화+2단계 = 4점 = 3단계(문턱 5 바로 아래)');
eq(st(['edgeM','edgeA','wardA'],false),4,'신화+2단계 2개 = 5점 = 4단계');
eq(st(['edgeM'],true),4,'신화+각성 = 5점 = 4단계');
eq(st(['edgeM','wardM'],false),4,'신화 2개 = 6점 = 4단계(문턱 7 바로 아래)');
eq(st(['edgeM','wardM'],true),5,'신화 2개+각성 = 8점 = 5단계');
eq(st(['edgeM','wardM','timeM','shadeM','edgeA','wardA'],true),5,'최대 5단계에서 멈춤');
eq(st(['nope','???',null],false),0,'모르는 id 는 무시');
eq(st([],true),2,'각성만 남음(성유물 분해 뒤) = 2점 = 2단계 — 각성은 판 끝까지 유지');
eq(P.stageOf(-3),0,'음수 점수 0단계');eq(P.stageOf(NaN),0,'NaN 0단계');eq(P.stageOf(1e9),5,'아주 큰 점수 5단계');

// 3) 단계별 층은 차곡차곡 쌓인다(앞 단계 효과가 사라지지 않음)
const L=[0,1,2,3,4,5].map(s=>P.layers(s,false)),Lo=[0,1,2,3,4,5].map(s=>P.layers(s,true));
eq([L[0].tint,L[0].aura,L[0].motes,L[0].sigil,L[0].halo],[0,false,0,false,false],'0단계는 아무것도 없음');
ok(L[1].tint>0&&!L[1].aura,'1단계 = 고유색 빛만');
ok(L[2].aura&&L[2].tint>=L[1].tint,'2단계 = + 발밑 프레임 오라');
ok(L[3].motes>0&&L[3].aura,'3단계 = + 빛가루 셰이더');
ok(L[4].sigil&&L[4].motes>=L[3].motes,'4단계 = + 등 뒤 문양');
ok(L[5].halo&&L[5].sigil&&L[5].aura,'5단계 = + 머리 위 후광(날개 없음)');
for(let s=1;s<=5;s++){ok(L[s].tint>=L[s-1].tint,'빛 세기 줄지 않음 '+s);ok(L[s].motes>=L[s-1].motes,'빛가루 수 줄지 않음 '+s);}
// 저사양: 같은 단계 표시는 남기되 빛가루 수만 줄임
for(let s=0;s<=5;s++){ok(Lo[s].motes<=L[s].motes,'저사양 빛가루 ≤ 보통 '+s);eq([Lo[s].aura,Lo[s].sigil,Lo[s].halo],[L[s].aura,L[s].sigil,L[s].halo],'저사양도 단계 표시 같음 '+s);}
ok(L[5].motes<=48,'빛가루 48개 이하(렉 예산)');

// 4) 투명도 규칙: 몸 위 겹침 ≤ .3(R1369), 몸 빛(emissive) ≤ .3
for(let s=0;s<=5;s++){const a=L[s].alpha;for(const k of Object.keys(a))ok(a[k]<=.3+1e-9,'단계 '+s+' '+k+' 알파 ≤ .3');ok(L[s].tint<=.3,'단계 '+s+' 몸 빛 ≤ .3');}

// 5) 영웅 고유색·시트: 10명 모두, 시트 파일이 실제로 있음
const heroes=['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner','persona','ego'];
for(const h of heroes){const c=P.colourOf(h);ok(c&&Number.isInteger(c.main)&&Number.isInteger(c.edge),'고유색 '+h);const sh=P.sheetOf(h);ok(/^assets\/r100\/sig-aura-[a-z]+\.webp$/.test(sh)&&fs.existsSync(path.join(R,'runtime-text',sh)),'오라 시트 '+h+' '+sh);}
eq(P.sheetOf('hwando'),'assets/r100/sig-aura-gold.webp','환도 = 실버+황금 → 금빛 오라');
eq(P.sheetOf('persona'),P.sheetOf('ego'),'페르소나·EGO = 언주 계열(붉은 오라)');
ok(P.sheetOf('모름')&&P.colourOf('모름'),'모르는 영웅도 기본값');
ok(fs.existsSync(path.join(R,'runtime-text',P.SIGIL)),'등 뒤 문양 시트 있음 '+P.SIGIL);

// 6) 소스 규칙(회귀)
ok(/userData\.r1055Skip\s*=\s*true/.test(src)&&/userData\.r451\s*=\s*true/.test(src),'새 3D 메시는 수묵(R1055)·국지광(R451)에서 뺌');
ok(!/new\s+[A-Za-z.]*WebGLRenderer|getContext\(\s*['"]webgl/.test(src),'새 WebGL 문맥 없음');
ok(!/drop-shadow|blur\(/.test(src),'ctx filter drop-shadow·blur 금지');
ok(/storyworld\.r1510\.ascend/.test(src),'끄기 키 storyworld.r1510.ascend');
ok(/emissive/.test(src)&&!/onBeforeCompile/.test(src),'몸 빛은 emissive 값만 바꿈(셰이더 다시 만들지 않음 → 렉 없음)');
ok(/restore/.test(src),'꺼지거나 영웅이 바뀌면 원래 재질 값 되돌림');
ok(/__STORYWORLD_TOWER_MOTION_R1503__/.test(src),'완전 3D 탑 영웅은 R1503 모션 고리로 따라감(탑 파일 수정 없음)');

// 7) 빌드 연결
const i1=html.indexOf('survival-relic-r1482.js'),i2=html.indexOf('hwando-3d-r1302.js'),i3=html.indexOf('hero-ascend-r1510.js');
ok(i3>0&&i3>i1&&i2>0,'스크립트 태그: R1482 뒤(R1302·R1503 은 실행 중에 찾으므로 순서 무관)');
const ver=fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'),'utf8');ok(/hero-ascend-r1510\.js/.test(ver),'공개 확인 목록');
const man=fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8');ok(/hero-ascend-r1510\.js/.test(man),'런타임 목록');
const yml=fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8');ok(/r1510-cpu-check/.test(yml),'CI 검사 줄');
console.log('R1510 cpu ok',n);

// 8) 심사 반영(7분야 7.70 보류 → 크기·범위로 단계 벌리기, 단계 오를 때 번쩍)
for(let s=3;s<=5;s++)ok(L[s].auraScale>L[s-1].auraScale,'오라 크기 단계마다 커짐 '+s+' '+L[s].auraScale);
ok(L[5].auraScale>=1.6,'5단계 오라 1.6배 이상');
ok(L[4].moteSize>L[3].moteSize&&L[5].moteSize>L[4].moteSize,'빛가루 크기도 단계마다 커짐');
ok(P.HALO_D>=.3,'후광 지름 ≥ 키의 .3(머리 폭 약 .13 의 2배 이상) '+P.HALO_D);
eq(P.flashAlpha(-1),0,'번쩍: 시작 전 0');ok(P.flashAlpha(0)<=.6&&P.flashAlpha(.05)<=.6&&P.flashAlpha(0)>0,'번쩍 첫 .1초 ≤ .6(R1369)');
for(const t of [.1,.11,.2,.4,.59])ok(P.flashAlpha(t)<=.25,'번쩍 .1초 뒤 ≤ .25 ('+t+')');
eq(P.flashAlpha(.6),0,'번쩍 .6초에 끝');eq(P.flashAlpha(5),0,'번쩍 끝난 뒤 0');
ok(P.flashOn(1,2)&&P.flashOn(0,5)&&!P.flashOn(3,3)&&!P.flashOn(4,2),'단계가 오를 때만 번쩍(같거나 내리면 없음)');
ok(fs.existsSync(path.join(R,'runtime-text',P.flashSheetOf('hunter'))),'번쩍 시트(r100 sig-hit) 있음');
console.log('R1510 review fix ok',n);
