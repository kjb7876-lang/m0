// R1522 A2 백색 사수·A3 백색 손님(Dots SW-2D-R1522) 몸 표 검사 — '@samongboss:<이름>' 이 새 9시트 + R1464 시전 자세를 갖는지.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../../..'),RT=path.join(ROOT,'r96/runtime-text'),CS=path.join(ROOT,'r96/client-source');
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS',m);}else{fail++;console.log('FAIL',m);}};
function webpSize(p){const b=fs.readFileSync(p);if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')return null;const t=b.toString('ascii',12,16);
 if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(t==='VP8L'){const v=b.readUInt32LE(21);return [(v&0x3fff)+1,((v>>14)&0x3fff)+1];}
 if(t==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];return null;}
function load(files){const w={};const ctx={window:w,console,localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(ctx);
 for(const f of files){const p=path.join(CS,f);if(!fs.existsSync(p))return {w,missing:f};vm.runInContext(fs.readFileSync(p,'utf8'),ctx,{filename:f});}return {w};}
const FILES=['mob-dir-art-r1377-data.js','samong-boss-dots-r1464-data.js','samong-judge-r1522-data.js','samong-bosses-r1522-data.js'];
const {w,missing}=load(FILES);ok(!missing,'오버레이 파일 있음 '+(missing||''));
const T=w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies||{};
const WANT={idle_side:4,walk_side:6,atk_side:6,hit_side:3,walk_up:4,atk_up:6,walk_down:4,atk_down:6,death_side:6};
const BOSS={'백색 사수':{dir:'a2-white-shooter',cast:'assets/r1464/s15-white-sniper-tracks/cast/atk_side6.webp',old:505.5},'백색 손님':{dir:'a3-white-guest',cast:'assets/r1464/s11-guest-clap-frost/cast/atk_side6.webp',old:501.7}};
for(const [n,B] of Object.entries(BOSS)){const J=T['@samongboss:'+n];ok(!!J,n+' 몸 표 생김');
 for(const [k,c] of Object.entries(WANT)){const S=J?.sheets?.[k];ok(S&&S.n===c&&Array.isArray(S.feet)&&S.feet.length===c&&S.feet.every(f=>f>=484&&f<=492),`${n} ${k} ${c}칸·발 줄`);
  const p=S&&path.join(RT,S.path);const sz=p&&fs.existsSync(p)?webpSize(p):null;ok(sz&&sz[0]===c*512&&sz[1]===512&&S.path.startsWith(`assets/r1522/${B.dir}/`),`${n} ${k} 그림 ${c*512}x512 새 자리`);}
 ok(J&&J.cell===512&&J.foot===488&&J.cx===256&&J.vis>=390&&J.vis<=410,`${n} 칸·발·몸 키(${J&&J.vis})`);
 const C=J?.sheets?.cast_side;ok(C&&C.path===B.cast&&C.n===6&&C.vis>=390&&C.vis<=412,`${n} R1464 시전 자세 잇고 키를 새 몸에 맞춤(${C&&C.vis})`);
 ok(w.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__?.cast?.[n]?.vis===B.old,`${n} R1464 원래 시전 표는 안 바꿈`);
 ok(!T['@samong:'+n],`${n} 같은 이름 일반 몹 표 안 만듦`);}
ok(T['@samongboss:재판관']?.r1522==='A1'&&T['@samongboss:상대 초인']?.sheets?.idle_side?.path==='assets/r1464/b1-rival-superhuman/idle_side4.webp','재판관(A1)·다른 사몽 보스 표 그대로');
ok(!T['@samongboss:스토리텔러'],'스토리텔러(A4 대기)는 안 건드림');
// A3 대기·피격 시트는 흰 테를 지운 판: 투명 경계 근처 순백 비율이 낮아야
{const {execFileSync}=require('child_process');let r='';try{r=execFileSync('python3',['-c',`
import sys
from PIL import Image,ImageFilter,ImageChops
for p in sys.argv[1:]:
  im=Image.open(p).convert('RGBA');a=im.getchannel('A')
  near=a.point(lambda v:255 if v<10 else 0).filter(ImageFilter.MaxFilter(5))
  edge=ImageChops.multiply(near,a.point(lambda v:255 if v>=10 else 0))
  r,g,b,_=im.split();mn=ImageChops.darker(ImageChops.darker(r,g),b);mx=ImageChops.lighter(ImageChops.lighter(r,g),b)
  wt=ImageChops.multiply(mn.point(lambda v:255 if v>236 else 0),ImageChops.subtract(mx,mn).point(lambda v:255 if v<12 else 0))
  ne=sum(1 for v in edge.getdata() if v);nw=sum(1 for v in ImageChops.multiply(edge,wt).getdata() if v)
  print(round(nw/max(1,ne),4))`,...['idle_side4','hit_side3'].map(k=>path.join(RT,`assets/r1522/a3-white-guest/${k}.webp`))],{stdio:['ignore','pipe','ignore']}).toString();}catch(e){r='ERR';}
 const v=r.trim().split(/\s+/).map(Number);ok(v.length===2&&v.every(x=>x>=0&&x<.01),'A3 대기·피격 흰 테 1% 미만 ('+r.trim().replace(/\n/g,' ')+')');}
{const r=load([...FILES,'samong-bosses-r1522-data.js']);ok(Object.keys(r.w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies?.['@samongboss:백색 손님']?.sheets||{}).length===10,'두 번 읽어도 10시트');}
{let threw=false;try{const r=load(['samong-bosses-r1522-data.js']);if(r.missing)threw=true;}catch(e){threw=true;}ok(!threw,'R1377 표 없을 때 오류 없음');}
{const k=fs.readFileSync(path.join(CS,'boss3d-kinds-e.js'),'utf8');const re=n=>{const m=k.match(new RegExp(n+':\\{[^\\n]*?size:(\\/[^\\n]*?\\/),'));try{return m&&eval(m[1]);}catch(_){return null;}};
 const g=re('whiteguest'),s=re('whiteshooter');ok(g&&g.test('assets/r1522/a3-white-guest/idle_side4.webp')&&g.test('assets/r380/mobs/reverse-m086-v4-right.webp'),'3D 백색 손님 size 가 새·옛 2D 모두 잼');
 ok(s&&s.test('assets/r1522/a2-white-shooter/idle_side4.webp')&&s.test('assets/r380/mobs/reverse-m093-v1-right.webp')&&!s.test('assets/r1522/a3-white-guest/x.webp'),'3D 백색 사수 size 가 새·옛 2D 모두 잼');}
{const t=fs.readFileSync(path.join(CS,'samong-play-r162.js'),'utf8');ok(/\['r1522\/a2-white-shooter\/',/.test(t)&&/\['r1522\/a3-white-guest\/',/.test(t),'R2175 분신 눈 자리 표에 두 새 그림');}
const html=fs.readFileSync(path.join(RT,'index.html'),'utf8');const a=html.indexOf('samong-judge-r1522-data.js'),b=html.indexOf('samong-bosses-r1522-data.js'),c=html.indexOf('samong-boss-own-r1464.js');
ok(a>0&&b>a&&c>b,'index.html 순서 r1522 재판관 < r1522 보스 둘 < r1464-own');
console.log(`r1522-a2a3: ${pass}/${pass+fail}`);process.exit(fail?1:0);
