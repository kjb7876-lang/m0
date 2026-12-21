// R1518 보스 죽음 시트(문지기 455·늪 뿔악마 456·핏빛 추격자 458) 표·파일 검사 — 코드만(PIL 없이 webp 헤더로 크기)
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..');
const src=fs.readFileSync(path.join(root,'client-source/mob-2d-r1395-data.js'),'utf8');
const win={__STORYWORLD_MOB_DIR_ART_R1377_DATA__:{enemies:{}}};
new Function('window',src)(win);
const E=win.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};
const T={'dist00-boss@dist00':['455-root-gatekeeper','뿌리의 문지기'],'mb-dist02@dist02':['456-horned-swamp-lord','늪의 뿔악마 군주'],'mb-dist03@dist03':['458-crimson-path-pursuer','핏빛 수호로 추격자']};
function webpSize(p){const b=fs.readFileSync(p);if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')return null;const t=b.toString('ascii',12,16);
 if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(t==='VP8L'){const v=b.readUInt32LE(21);return [(v&0x3fff)+1,((v>>14)&0x3fff)+1];}
 if(t==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];return null;}
for(const [k,[dir,name]] of Object.entries(T)){
 const e=E[k];ok(!!e&&e.name===name,k+' 표 항목·이름');if(!e)continue;
 const d=e.sheets&&e.sheets.death_side;ok(!!d,k+' death_side 시트 있음');if(!d)continue;
 ok(d.path==='assets/r1395/'+dir+'/death_side6.webp',k+' 경로');ok(d.n===6,k+' 칸 6');
 ok(Array.isArray(d.feet)&&d.feet.length===6&&d.feet.every(f=>f>=470&&f<=495),k+' 발 기준점 6개 470~495 (경계값)');
 const f=path.join(root,'runtime-text',d.path);ok(fs.existsSync(f),k+' 파일 있음');
 if(fs.existsSync(f)){const s=webpSize(f);ok(!!s&&s[0]===3072&&s[1]===512,k+' 크기 3072x512 ('+s+')');ok(fs.statSync(f).size<3000000,k+' 3MB 미만');}
 // 회귀: 기존 시트 7종은 그대로
 for(const n of ['walk_side','atk_side','walk_up','atk_up','walk_down','atk_down','idle_side','hit_side'])ok(!!(e.sheets||{})[n],k+' 기존 '+n+' 유지');
}
console.log(fail?('FAILED '+fail):'ALL OK');process.exit(fail?1:0);
