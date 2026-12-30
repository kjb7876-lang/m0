// R1522 B4 재주문 도장체(사몽역행 RC 몹) Dots SW-2D-R1522 몸 표 검사 — '@samong:재주문 도장체' 9시트.
// 공격 셋째 칸은 일부러 뛰어오른 그림(몸 아래 끝 y432)이라 발 줄 표(feet)는 바닥 줄 488 이어야 뛰어오름이 보인다(실제 끝을 넣으면 땅에 붙어 버림).
// B3 금박 유리관 수확기·B5 허위 승전 훈장막은 지금 게임에서 R2291 색 변형이 서는 자리라 넣지 않는다. 3D 몸(R3451)의 키 재기 정규식이 새 2D 경로도 받는지 본다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../../..'),RT=path.join(ROOT,'r96/runtime-text'),CS=path.join(ROOT,'r96/client-source');
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS',m);}else{fail++;console.log('FAIL',m);}};
function webpSize(p){const b=fs.readFileSync(p);if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')return null;const t=b.toString('ascii',12,16);
 if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(t==='VP8L'){const v=b.readUInt32LE(21);return [(v&0x3fff)+1,((v>>14)&0x3fff)+1];}
 if(t==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];return null;}
function load(files){const w={};const ctx={window:w,console,localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(ctx);
 for(const f of files){const p=path.join(CS,f);if(!fs.existsSync(p))return {w,missing:f};vm.runInContext(fs.readFileSync(p,'utf8'),ctx,{filename:f});}return {w};}
const NEW='samong-r1522-b4-data.js';
const FILES=['mob-dir-art-r1377-data.js','samong-art-r1394-data.js','samong-boss-dots-r1464-data.js','samong-judge-r1522-data.js','samong-bosses-r1522-data.js','samong-r1522-a4b1-data.js',NEW];
const {w,missing}=load(FILES);ok(!missing,'오버레이 파일 있음 '+(missing||''));
const T=w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies||{};
const WANT={idle_side:4,walk_side:6,atk_side:6,hit_side:3,walk_up:4,atk_up:6,walk_down:4,atk_down:6,death_side:6};
const J=T['@samong:재주문 도장체'];ok(!!J,'재주문 도장체 몸 표 생김');
for(const [k,c] of Object.entries(WANT)){const S=J?.sheets?.[k];ok(S&&S.n===c&&Array.isArray(S.feet)&&S.feet.length===c&&S.feet.every(f=>f>=484&&f<=492),`${k} ${c}칸·발 줄(${S&&S.feet})`);
 const p=S&&path.join(RT,S.path);const sz=p&&fs.existsSync(p)?webpSize(p):null;ok(sz&&sz[0]===c*512&&sz[1]===512&&S.path.startsWith('assets/r1522/b4-stamp/'),`${k} 그림 ${c*512}x512 새 자리`);}
ok(['atk_side','atk_up','atk_down'].every(k=>J?.sheets?.[k]?.feet?.[2]===488),'뛰어오른 공격 셋째 칸은 바닥 줄 488');
ok(J&&J.cell===512&&J.foot===488&&J.cx===256&&J.full===1&&J.anyRef===1&&J.vis>=330&&J.vis<=345,`칸·발·몸 키(${J&&J.vis})`);
ok(!T['@samong:금박 유리관 수확기']&&!T['@samong:허위 승전 훈장막']&&!T['@samongboss:재주문 도장체'],'B3·B5 는 넣지 않고 보스 열쇠도 안 만듦');
ok(T['@samong:녹슨 개찰구 수집체']?.r1522==='B1'&&T['@samongboss:스토리텔러']?.r1522==='A4','A4·B1 표 그대로');
{const r=load([...FILES,NEW]);ok(Object.keys(r.w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies?.['@samong:재주문 도장체']?.sheets||{}).length===9,'두 번 읽어도 9시트');}
{let threw=false;try{const r=load([NEW]);if(r.missing)threw=true;}catch(e){threw=true;}ok(!threw,'R1377 표 없을 때 오류 없음');}
{const k=fs.readFileSync(path.join(CS,'mob-3d-hf-r1410.js'),'utf8');const m=k.match(/samStamp:\{[^\n]*?size:(\/[^\n]*?\/),/);let s=null;try{s=m&&eval(m[1]);}catch(_){}
 ok(s&&s.test('assets/r1522/b4-stamp/walk_side6.webp')&&s.test('assets/r380/mobs/reverse-rc-stamp-v1-right.webp')&&!s.test('assets/r1522/b1-turnstile/x.webp'),'3D 도장체(R3451) size 가 새·옛 2D 모두 잼');}
const html=fs.readFileSync(path.join(RT,'index.html'),'utf8');const a=html.indexOf('samong-r1522-a4b1-data.js'),b=html.indexOf(NEW),c=html.indexOf('samong-boss-own-r1464.js');
ok(a>0&&b>a&&c>b,'index.html 순서 r1522 A4·B1 < r1522 B4 < r1464-own');
console.log(`r1522-b4: ${pass}/${pass+fail}`);process.exit(fail?1:0);
