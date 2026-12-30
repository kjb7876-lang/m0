// R1522 A4 스토리텔러(보스)·B1 녹슨 개찰구 수집체(사몽역행 RA 몹) Dots SW-2D-R1522 몸 표 검사.
// 스토리텔러는 '@samongboss:스토리텔러' 9시트 + R1464 S16 시전 자세(키를 새 몸에), 개찰구는 '@samong:녹슨 개찰구 수집체' 9시트.
// 3D 몸(R1954 스토리텔러·R3451 개찰구)의 키 재기 정규식이 새 2D 경로도 받는지, 뒤 공격 시트 흰 테가 지워졌는지도 본다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../../..'),RT=path.join(ROOT,'r96/runtime-text'),CS=path.join(ROOT,'r96/client-source');
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS',m);}else{fail++;console.log('FAIL',m);}};
function webpSize(p){const b=fs.readFileSync(p);if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')return null;const t=b.toString('ascii',12,16);
 if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(t==='VP8L'){const v=b.readUInt32LE(21);return [(v&0x3fff)+1,((v>>14)&0x3fff)+1];}
 if(t==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];return null;}
function load(files){const w={};const ctx={window:w,console,localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(ctx);
 for(const f of files){const p=path.join(CS,f);if(!fs.existsSync(p))return {w,missing:f};vm.runInContext(fs.readFileSync(p,'utf8'),ctx,{filename:f});}return {w};}
const NEW='samong-r1522-a4b1-data.js';
const FILES=['mob-dir-art-r1377-data.js','samong-art-r1394-data.js','samong-boss-dots-r1464-data.js','samong-judge-r1522-data.js','samong-bosses-r1522-data.js',NEW];
const {w,missing}=load(FILES);ok(!missing,'오버레이 파일 있음 '+(missing||''));
const T=w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies||{};
const WANT={idle_side:4,walk_side:6,atk_side:6,hit_side:3,walk_up:4,atk_up:6,walk_down:4,atk_down:6,death_side:6};
const ONE={'@samongboss:스토리텔러':{dir:'a4-storyteller',lo:390,hi:420},'@samong:녹슨 개찰구 수집체':{dir:'b1-turnstile',lo:320,hi:350}};
for(const [key,B] of Object.entries(ONE)){const J=T[key];ok(!!J,key+' 몸 표 생김');
 for(const [k,c] of Object.entries(WANT)){const S=J?.sheets?.[k];ok(S&&S.n===c&&Array.isArray(S.feet)&&S.feet.length===c&&S.feet.every(f=>f>=484&&f<=492),`${key} ${k} ${c}칸·발 줄`);
  const p=S&&path.join(RT,S.path);const sz=p&&fs.existsSync(p)?webpSize(p):null;ok(sz&&sz[0]===c*512&&sz[1]===512&&S.path.startsWith(`assets/r1522/${B.dir}/`),`${key} ${k} 그림 ${c*512}x512 새 자리`);}
 ok(J&&J.cell===512&&J.foot===488&&J.cx===256&&J.full===1&&J.anyRef===1&&J.vis>=B.lo&&J.vis<=B.hi,`${key} 칸·발·몸 키(${J&&J.vis})`);}
{const C=T['@samongboss:스토리텔러']?.sheets?.cast_side;ok(C&&C.path==='assets/r1464/s16-manuscript-ink-squall/cast/atk_side6.webp'&&C.n===6&&C.vis>=390&&C.vis<=405,`스토리텔러 R1464 시전 자세 잇고 키를 새 몸에 맞춤(${C&&C.vis})`);}
ok(w.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__?.cast?.['스토리텔러']?.vis===394,'R1464 원래 시전 표는 안 바꿈');
ok(!T['@samong:스토리텔러']&&!T['@samongboss:녹슨 개찰구 수집체'],'보스·몹 열쇠가 섞이지 않음');
ok(!T['@samong:세 번째 잔의 강요체'],'B2(심사 미달)는 안 넣음');
ok(T['@samongboss:재판관']?.r1522==='A1'&&T['@samongboss:백색 사수']?.r1522==='A2'&&T['@samongboss:백색 손님']?.r1522==='A3','A1~A3 표 그대로');
ok(Object.keys(T).filter(k=>k.startsWith('@samong:')).length>=Object.keys(load(FILES.slice(0,-1)).w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies).filter(k=>k.startsWith('@samong:')).length+1,'다른 사몽 몹 표는 그대로 두고 하나만 더함');
// 뒤 공격 시트 흰 테: 원고지 얼굴 아래 몸의 투명 경계 근처 순백 비율 1% 미만(받은 판은 경계 67%)
{const {execFileSync}=require('child_process');let r='';try{r=execFileSync('python3',['-c',`
import sys
from PIL import Image,ImageFilter,ImageChops
for p in sys.argv[1:]:
  im=Image.open(p).convert('RGBA');a=im.getchannel('A')
  near=a.point(lambda v:255 if v<10 else 0).filter(ImageFilter.MaxFilter(3))
  edge=ImageChops.multiply(near,a.point(lambda v:255 if v>=10 else 0))
  edge.paste(0,(0,0,im.size[0],180))  # 맨 위 180px = 원고지 얼굴(본디 흰 종이)이라 몸 아래만 본다
  r,g,b,_=im.split();mn=ImageChops.darker(ImageChops.darker(r,g),b);mx=ImageChops.lighter(ImageChops.lighter(r,g),b)
  wt=ImageChops.multiply(mn.point(lambda v:255 if v>188 else 0),ImageChops.subtract(mx,mn).point(lambda v:255 if v<14 else 0))
  ne=sum(1 for v in edge.getdata() if v);nw=sum(1 for v in ImageChops.multiply(edge,wt).getdata() if v)
  print(round(nw/max(1,ne),4))`,...['a4-storyteller/atk_up6','a4-storyteller/idle_side4','b1-turnstile/atk_side6'].map(k=>path.join(RT,`assets/r1522/${k}.webp`))],{stdio:['ignore','pipe','ignore']}).toString();}catch(e){r='ERR';}
 const v=r.trim().split(/\s+/).map(Number);ok(v.length===3&&v.every(x=>x>=0&&x<.01),'흰 테 1% 미만 ('+r.trim().replace(/\n/g,' ')+')');}
{const r=load([...FILES,NEW]);ok(Object.keys(r.w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies?.['@samongboss:스토리텔러']?.sheets||{}).length===10,'두 번 읽어도 10시트');}
{let threw=false;try{const r=load([NEW]);if(r.missing)threw=true;}catch(e){threw=true;}ok(!threw,'R1377 표 없을 때 오류 없음');}
{const k=fs.readFileSync(path.join(CS,'boss3d-kinds-e.js'),'utf8');const m=k.match(/storyteller:\{[^\n]*?size:(\/[^\n]*?\/),/);let s=null;try{s=m&&eval(m[1]);}catch(_){}
 ok(s&&s.test('assets/r1522/a4-storyteller/idle_side4.webp')&&s.test('assets/r380/mobs/samong-rf-storyteller-v1.webp')&&!s.test('assets/r1522/a1-judge/idle_side4.webp'),'3D 스토리텔러 size 가 새·옛 2D 모두 잼');}
{const k=fs.readFileSync(path.join(CS,'mob-3d-hf-r1410.js'),'utf8');const m=k.match(/samTurnstile:\{[^\n]*?size:(\/[^\n]*?\/),/);let s=null;try{s=m&&eval(m[1]);}catch(_){}
 ok(s&&s.test('assets/r1522/b1-turnstile/walk_side6.webp')&&s.test('assets/r380/mobs/reverse-ra-new-v1.webp')&&!s.test('assets/r1522/a4-storyteller/x.webp'),'3D 개찰구(R3451) size 가 새·옛 2D 모두 잼');}
{const t=fs.readFileSync(path.join(CS,'samong-play-r162.js'),'utf8');ok(/\['r1522\/a4-storyteller\/',/.test(t),'R2175 분신 눈 자리 표에 새 스토리텔러 그림');}
const html=fs.readFileSync(path.join(RT,'index.html'),'utf8');const a=html.indexOf('samong-bosses-r1522-data.js'),b=html.indexOf(NEW),c=html.indexOf('samong-boss-own-r1464.js'),d=html.indexOf('samong-art-r1394-data.js');
ok(a>0&&b>a&&c>b&&d>0&&d<b,'index.html 순서 r1394 < r1522 보스 둘 < r1522 A4·B1 < r1464-own');
console.log(`r1522-a4b1: ${pass}/${pass+fail}`);process.exit(fail?1:0);
