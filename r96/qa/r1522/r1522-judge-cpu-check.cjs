// R1522 A1 재판관(Dots SW-2D-R1522 A1) 몸 표 검사 — 사몽 보스 '@samongboss:재판관' 이 새 9시트 + R1464 시전 자세를 갖는지.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../../..'),RT=path.join(ROOT,'r96/runtime-text'),CS=path.join(ROOT,'r96/client-source');
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS',m);}else{fail++;console.log('FAIL',m);}};
function webpSize(p){const b=fs.readFileSync(p);if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')return null;const t=b.toString('ascii',12,16);
 if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(t==='VP8L'){const v=b.readUInt32LE(21);return [(v&0x3fff)+1,((v>>14)&0x3fff)+1];}
 if(t==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];return null;}
function load(files,pre){const w={};const ctx={window:w,console,localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(ctx);if(pre)pre(w);
 for(const f of files){const p=path.join(CS,f);if(!fs.existsSync(p))return {w,missing:f};vm.runInContext(fs.readFileSync(p,'utf8'),ctx,{filename:f});}return {w};}
const FILES=['mob-dir-art-r1377-data.js','samong-boss-dots-r1464-data.js','samong-judge-r1522-data.js'];
const {w,missing}=load(FILES);
ok(!missing,'오버레이 파일 있음 '+(missing||''));
const T=w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies||{};
const J=T['@samongboss:재판관'];
ok(!!J,'@samongboss:재판관 몸 표 생김');
const WANT={idle_side:4,walk_side:6,atk_side:6,hit_side:3,walk_up:4,atk_up:6,walk_down:4,atk_down:6,death_side:6};
for(const [k,n] of Object.entries(WANT)){const S=J?.sheets?.[k];ok(S&&S.n===n&&Array.isArray(S.feet)&&S.feet.length===n&&S.feet.every(f=>f>=484&&f<=492),`${k} ${n}칸·발 줄`);
 const p=S&&path.join(RT,S.path);const sz=p&&fs.existsSync(p)?webpSize(p):null;ok(sz&&sz[0]===n*512&&sz[1]===512,`${k} 그림 ${n*512}x512 (${sz})`);ok(S&&/^assets\/r1522\/a1-judge\//.test(S.path),`${k} 새 자리(assets/r1522)`);}
ok(J&&J.cell===512&&J.foot===488&&J.cx===256,'칸 512·발 488·가운데 256');
ok(J&&J.vis>=390&&J.vis<=410,'몸 키 vis 390~410 ('+(J&&J.vis)+')');
const C=J?.sheets?.cast_side;
ok(C&&C.path==='assets/r1464/s12-judge-gavel-fold/cast/atk_side6.webp'&&C.n===6,'R1464 시전 자세(cast_side) 그대로 이음');
ok(C&&C.vis>=330&&C.vis<=360,'시전 자세 키를 새 몸 키에 맞춤 330~360 ('+(C&&C.vis)+')');
ok(w.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__?.cast?.['재판관']?.vis===430.2,'R1464 원래 시전 표(R380 몸 기준 430.2)는 안 바꿈');
ok(!T['@samong:재판관'],'같은 이름 일반 몹 표(@samong:재판관) 안 만듦');
ok(!T['@samongboss:백색 사수'],'백색 사수(A2 대기)는 안 건드림');
ok(T['@samongboss:상대 초인']?.sheets?.idle_side?.path==='assets/r1464/b1-rival-superhuman/idle_side4.webp','다른 사몽 보스 표 그대로');
// 두 번 읽어도 같은 결과, R1377 표가 없으면 조용히 넘어감
{const r=load([...FILES,'samong-judge-r1522-data.js']);const J2=r.w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies?.['@samongboss:재판관'];ok(J2&&J2.sheets.cast_side&&Object.keys(J2.sheets).length===10,'두 번 읽어도 10시트');}
{let threw=false;try{load(['samong-judge-r1522-data.js']);}catch(e){threw=true;}ok(!threw,'R1377 표 없을 때 오류 없음');}
// 3D 재판관(R1950)은 2D 몸 그림 키로 모델 배율을 잰다 → 새 그림 경로도 size 정규식에 맞아야 함. R2175 분신 눈 자리 표도 새 그림을 앎
{const k=fs.readFileSync(path.join(CS,'boss3d-kinds-e.js'),'utf8').match(/judge:\{[^\n]*?size:(\/[^\n]*?\/),melee/);let re=null;try{re=k&&eval(k[1]);}catch(_){}
 ok(re&&re.test('assets/r1522/a1-judge/idle_side4.webp')&&re.test('assets/r380/mobs/reverse-m089-v4-right.webp')&&!re.test('assets/r1464/b1-rival-superhuman/idle_side4.webp'),'3D 재판관 size 가 새·옛 2D 그림 모두 잼');
 ok(/\['r1522\/a1-judge\/',/.test(fs.readFileSync(path.join(CS,'samong-play-r162.js'),'utf8')),'R2175 분신 눈 자리 표에 새 그림');}
// 스크립트 순서: R1464 표 뒤, R1464 몸 코드 앞
const html=fs.readFileSync(path.join(RT,'index.html'),'utf8');const a=html.indexOf('samong-boss-dots-r1464-data.js'),b=html.indexOf('samong-judge-r1522-data.js'),c=html.indexOf('samong-boss-own-r1464.js');
ok(a>0&&b>a&&c>b,'index.html 순서 r1464-data < r1522 재판관 < r1464-own');
console.log(`r1522-judge: ${pass}/${pass+fail}`);process.exit(fail?1:0);
