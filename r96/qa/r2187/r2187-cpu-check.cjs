// R2187 Dots SW-2D-R1516C 08 일반 몹 '기계화 첫 기억 청람잔영'(R1452 이름 표) 새 몸 표·파일·불러오는 순서 검사 — 코드만
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..');
const rd=f=>fs.readFileSync(path.join(root,'client-source',f),'utf8');
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};
function webpSize(p){const b=fs.readFileSync(p);if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')return null;const t=b.toString('ascii',12,16);
 if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(t==='VP8L'){const v=b.readUInt32LE(21);return [(v&0x3fff)+1,((v>>14)&0x3fff)+1];}
 if(t==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];return null;}
const DATA='mob-2d-r2187-data.js',NAME='기계화 첫 기억 청람잔영',KEY='@name:'+NAME,SLUG='mech-first-blue-remnant';
ok(fs.existsSync(path.join(root,'client-source',DATA)),DATA+' 있음');
const win={__STORYWORLD_MOB_DIR_ART_R1377_DATA__:{enemies:{}}};
if(fs.existsSync(path.join(root,'client-source',DATA)))new Function('window',rd(DATA))(win);
const E=win.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies,e=E[KEY];
ok(!!e&&e.name===NAME,KEY+' 표 항목·이름');
const NEED={idle_side:4,walk_side:6,atk_side:6,hit_side:3,walk_up:4,atk_up:6,walk_down:4,atk_down:6,death_side:6};
if(e){ok(e.cell===512&&e.foot===488&&e.cx===256,'칸 규격 512/488/256');ok(e.vis>=250&&e.vis<=500,'vis 250~500 ('+e.vis+')');
 for(const [s,n] of Object.entries(NEED)){const a=e.sheets&&e.sheets[s];ok(!!a&&a.n===n,s+' n='+n);if(!a)continue;
  ok(a.path===`assets/r2187/${SLUG}/${s}${n}.webp`,s+' 경로');
  ok(Array.isArray(a.feet)&&a.feet.length===n&&a.feet.every(f=>f>=440&&f<=500),s+' 발 기준점 '+n+'개 440~500');
  const f=path.join(root,'runtime-text',a.path);ok(fs.existsSync(f),s+' 파일');
  if(fs.existsSync(f)){const z=webpSize(f);ok(!!z&&z[0]===512*n&&z[1]===512,s+' 크기 '+(512*n)+'x512 ('+z+')');ok(fs.statSync(f).size<3000000,s+' 3MB 미만');}}}
ok(!/guard|halo|aura|shield|veil|cloak|hurt|ring|shadow/.test(SLUG),'영문 폴더에 겹침·FX 낱말 없음');
const html=fs.readFileSync(path.join(root,'runtime-text/index.html'),'utf8');
ok(html.includes('./'+DATA),'index.html 에 '+DATA+' 태그');
console.log(fail?('FAILED '+fail):'ALL OK');process.exit(fail?1:0);
