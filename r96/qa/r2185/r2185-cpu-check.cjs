// R2185 Dots SW-2D-R1516C 사몽 보스 새 몸(코어 아래의 검은 뿌리·순찰자) 표·파일·불러오는 순서 검사 — 코드만
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..');
const rd=f=>fs.readFileSync(path.join(root,'client-source',f),'utf8');
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};
function webpSize(p){const b=fs.readFileSync(p);if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')return null;const t=b.toString('ascii',12,16);
 if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(t==='VP8L'){const v=b.readUInt32LE(21);return [(v&0x3fff)+1,((v>>14)&0x3fff)+1];}
 if(t==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];return null;}
const DATA='samong-boss-dots-r2185-data.js';
ok(fs.existsSync(path.join(root,'client-source',DATA)),DATA+' 있음');
const win={__STORYWORLD_MOB_DIR_ART_R1377_DATA__:{enemies:{'@samong:순찰자':undefined}}};
delete win.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies['@samong:순찰자'];
if(fs.existsSync(path.join(root,'client-source',DATA)))new Function('window',rd(DATA))(win);
// 불러오는 순서: R2185 표가 먼저, 그 뒤 R1464 가 시전 자세를 붙임
new Function('window',rd('samong-boss-dots-r1464-data.js'))(win);
const CAST='samong-boss-cast-r2185.js';
ok(fs.existsSync(path.join(root,'client-source',CAST)),CAST+' 있음');
if(fs.existsSync(path.join(root,'client-source',CAST)))new Function('window',rd(CAST))(win);
const E=win.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;
const NEED={idle_side:4,walk_side:6,atk_side:6,hit_side:3,walk_up:4,atk_up:6,walk_down:4,atk_down:6,death_side:6};
const B={'코어 아래의 검은 뿌리':'black-root','순찰자':'patroller','강재헌':'kang-jaeheon'};
const CASTFIX=new Set(['코어 아래의 검은 뿌리','순찰자']); // 시전 자세를 손질본으로 바꾼 보스(강재헌은 R1464 원본 그대로)
for(const [name,slug] of Object.entries(B)){
 const k='@samongboss:'+name,e=E[k];ok(!!e&&e.name===name,k+' 표 항목·이름');if(!e)continue;
 ok(e.cell===512&&e.foot===488&&e.cx===256,k+' 칸 규격 512/488/256');
 ok(e.vis>=250&&e.vis<=500,k+' vis 250~500 ('+e.vis+')');
 for(const [s,n] of Object.entries(NEED)){const a=e.sheets&&e.sheets[s];ok(!!a&&a.n===n,k+' '+s+' n='+n);if(!a)continue;
  ok(a.path===`assets/r2185/${slug}/${s}${n}.webp`,k+' '+s+' 경로');
  ok(Array.isArray(a.feet)&&a.feet.length===n&&a.feet.every(f=>f>=440&&f<=500),k+' '+s+' 발 기준점 '+n+'개 440~500(정면 칸은 몸통 밑 기준이라 낮을 수 있음)');
  const f=path.join(root,'runtime-text',a.path);ok(fs.existsSync(f),k+' '+s+' 파일');
  if(fs.existsSync(f)){const z=webpSize(f);ok(!!z&&z[0]===512*n&&z[1]===512,k+' '+s+' 크기 '+(512*n)+'x512 ('+z+')');ok(fs.statSync(f).size<3000000,k+' '+s+' 3MB 미만');}}
 ok(!!e.sheets.cast_side&&e.sheets.cast_side.n===6,k+' R1464 시전 자세가 이 몸 표에 붙음');
 {const cp=e.sheets.cast_side&&e.sheets.cast_side.path,R=win.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__;
  if(CASTFIX.has(name)){ok(cp===`assets/r2185/${slug}/cast_side6.webp`,k+' 시전 자세는 손질한 R2185 파일 ('+cp+')');
   ok(R&&R.cast[name]&&R.cast[name].path===cp,k+' R1464 cast 객체도 같은 경로(직접 읽는 길)');
   const f=path.join(root,'runtime-text',cp||'x');if(fs.existsSync(f)){const z=webpSize(f);ok(!!z&&z[0]===3072&&z[1]===512,k+' 시전 파일 3072x512');}else ok(false,k+' 시전 파일 있음');}
  else ok(/^assets\/r1464\//.test(cp||''),k+' 시전 자세는 R1464 원본 ('+cp+')');}
}
// 회귀: 기존 R1464 보스 몸 3종과 그 시전은 그대로
for(const n of ['상대 초인','일곱 번째 나팔','검은 고리'])ok(!!E['@samongboss:'+n]&&E['@samongboss:'+n].name===n,'기존 @samongboss:'+n+' 유지');
// 같은 이름 일반 몹 표('@samong:')는 건드리지 않음
ok(E['@samong:순찰자']===undefined&&E['@samong:코어 아래의 검은 뿌리']===undefined,'@samong: 표에 보스 몸을 넣지 않음');
// index.html: R2185 표가 R1464 표보다 먼저
const html=fs.readFileSync(path.join(root,'runtime-text/index.html'),'utf8');
const i=html.indexOf('./'+DATA),j=html.indexOf('./samong-boss-dots-r1464-data.js');
ok(i>0&&j>0&&i<j,'index.html: R2185 표 태그가 R1464 표 태그 앞');
const c=html.indexOf('./'+CAST);ok(c>j&&html.indexOf('./samong-boss-own-r1464.js')>c,'index.html: 시전 바꿈 태그가 R1464 표 뒤·own 앞');
console.log(fail?('FAILED '+fail):'ALL OK');process.exit(fail?1:0);
