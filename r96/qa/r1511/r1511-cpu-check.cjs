// R1511 무한의 탑 완전 3D 영웅 공격·기술 이펙트를 프레임 애니메이션 시트로(사용자 2026-12-20 "무한의탑 3d 스킬이펙트랑 공격이펙트등 개선적용").
//  개선 전(헤드리스 실측): 기본 공격·Q·적중·원거리 탄 = 영웅 한 장 그림(assets/vfx/heroes/<영웅>-a·q 256²)을 크기·알파만 바꿈(프레임 없음),
//  W·E·R·EGO = nightglass 절차적(코드) 3D 이펙트 — 기억사수 W 광선이 화면을 덮고 환도 R 은 붉은 덩어리.
//  CPU 정적 검사 — 표(어떤 동작에 어떤 시트), 시트 파일 실재·칸 나눔, 프레임 계산, 탑 파일 연결. 실제 GPU·사람 손 플레이는 미검증.
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.resolve(__dirname,'../../..'),F='tower-herofx-r1511.js',CS=ROOT+'/r96/client-source/'+F,RT=ROOT+'/r96/runtime-text/'+F;
let n=0;const ok=(c,m,x)=>{if(!c){console.error('실패:',m,x===undefined?'':JSON.stringify(x).slice(0,400));process.exitCode=1;}else n++;};
if(!fs.existsSync(CS)){console.error('실패: '+F+' 없음');console.log('R1511 CPU 실패');process.exit(1);}
const src=fs.readFileSync(CS,'utf8');ok(fs.existsSync(RT)&&fs.readFileSync(RT,'utf8')===src,'runtime-text 사본 같음');
const win={};vm.runInNewContext(src,{window:win,console});const M=win.__STORYWORLD_TOWER_HEROFX_R1511__;
ok(M&&M.pure,'API 내보냄');if(!(M&&M.pure)){console.log('R1511 CPU 실패');process.exit(1);}
const P=M.pure;
// 이미지 크기(webp VP8/VP8L/VP8X 머리)
function dims(f){const b=fs.readFileSync(f);if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')return null;const t=b.toString('ascii',12,16);
 if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(t==='VP8L'){const v=b.readUInt32LE(21);return [(v&0x3fff)+1,((v>>14)&0x3fff)+1];}if(t==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];return null;}
// ① 모든 시트: 파일 실재, 가로·세로가 칸 수로 나눠짐, 칸 ≥ 8, 한 장 그림(assets/vfx/heroes) 아님
{const bad=[];for(const [k,d] of Object.entries(P.SHEETS)){const f=ROOT+'/r96/runtime-text/'+d.url;const rows=Math.ceil(d.n/d.cols);const wh=fs.existsSync(f)?dims(f):null;
  if(!wh||wh[0]%d.cols||wh[1]%rows||d.n<8||/assets\/vfx\/heroes\//.test(d.url)||!(d.dur>0||d.loop))bad.push([k,d.url,wh,d.n,d.cols]);
  else{const cw=wh[0]/d.cols,ch=wh[1]/rows;if(Math.abs(cw/ch-(d.ax||1))>.01)bad.push([k,'가로세로비',cw/ch,d.ax]);}}
 ok(!bad.length,'① 시트 실재·칸 나눔·프레임 ≥8·가로세로비',bad);ok(Object.keys(P.SHEETS).length>=12,'① 시트 수',Object.keys(P.SHEETS).length);}
// ② 영웅 10명 × 근접·원거리 모두 a·q·w·e·r·ego(+원거리 탄) 가 프레임 시트로, 알 수 없는 영웅은 환도 표로
const HEROES=['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner','persona','ego'];
{const bad=[];for(const h of HEROES)for(const kind of ['melee','ranged']){const pl=P.plan(h,kind);const need=['a','q','w','e','r','ego','hit'].concat(kind==='ranged'?['shot']:[]);
  for(const a of need){const L=pl[a];if(!Array.isArray(L)||!L.length||L.some(x=>!P.SHEETS[x.sheet]))bad.push([h,kind,a,L]);}}
 ok(!bad.length,'② 모든 영웅·종류의 동작이 시트를 가짐',bad);
 ok(JSON.stringify(P.plan('zzz','melee'))===JSON.stringify(P.plan('hwando','melee')),'② 경계: 모르는 영웅 → 환도 표');}
// ③ 영웅마다 기본 공격 그림이 달라야 함(색 또는 시트) — 같은 그림 돌려쓰기 감점 방지
{const sigOf=h=>{const x=P.plan(h,'melee').a[0];return x.sheet+'|'+(x.color==null?'own':x.color);};const S=new Set(HEROES.map(sigOf));ok(S.size>=HEROES.length-1,'③ 영웅별 기본 공격 그림(시트·색) 서로 다름',[...S]);
 const own=['hwando','neon','seoha','gunner','hunter','lauren','michaela','slayer','persona'].filter(h=>{const pl=P.plan(h,'ranged');return pl.shot.some(x=>!/^white/.test(x.sheet));});ok(own.length>=8,'③ 원거리 탄은 영웅 고유 궤적 시트',own);}
// ④ 원거리 탄은 반복(loop) 시트 + 진행 방향 판(use shot), 바닥 판 기술은 ground
{const bad=[];for(const h of HEROES){const pl=P.plan(h,'ranged');for(const x of pl.shot){const d=P.SHEETS[x.sheet];if(!(d.loop||x.loop)||x.use!=='shot')bad.push([h,x]);}const e=P.plan(h,'melee').e[0];if(e.use!=='ground')bad.push([h,'e',e]);}ok(!bad.length,'④ 탄 반복·진행 판, 회전 베기 바닥 판',bad);}
// ⑤ 프레임 계산: 한 번 재생은 0→끝, 반복은 [from,to) 안, 경계(음수·NaN·끝 넘음)
{const d={n:12,cols:4,dur:.4};ok(P.frame(d,0)===0&&P.frame(d,.39)===11&&P.frame(d,5)===11&&P.frame(d,-1)===0&&P.frame(d,NaN)===0,'⑤ 한 번 재생',[P.frame(d,0),P.frame(d,.39),P.frame(d,5)]);
 const L={n:12,cols:4,loop:true,fps:20,from:4,to:8};const fr=[];for(let t=0;t<1;t+=.013)fr.push(P.frame(L,t));ok(fr.every(f=>f>=4&&f<8)&&new Set(fr).size===4,'⑤ 반복 구간',[...new Set(fr)]);
 const u=P.uv(d,5);ok(Math.abs(u.ox-.25)<1e-9&&Math.abs(u.oy-1/3)<1e-9&&Math.abs(u.rx-.25)<1e-9&&Math.abs(u.ry-1/3)<1e-9,'⑤ 칸 uv(5번 = 2열 2행)',u);
 ok(P.frame(d,0,false,5)===5&&P.frame(d,.39,false,5)===11&&P.frame(d,0,false,NaN)===0&&P.frame(d,0,false,99)===11,'⑤ 판마다 시작 칸(st)',[P.frame(d,0,false,5),P.frame(d,0,false,99)]);
{const g=P.plan('gunner','ranged').r.find(x=>x.use==='air');const st=g&&(Number.isFinite(g.start)?g.start:P.SHEETS[g.sheet].start);ok(g&&st>=4,'⑤ 기억사수 R 폭발은 빈 첫 칸 건너뜀',[g&&g.sheet,st]);}
 let distinct=0;{const s=new Set();for(let t=0;t<.4;t+=.02)s.add(P.frame(d,t));distinct=s.size;}ok(distinct>=10,'⑤ 재생 중 칸이 실제로 바뀜',distinct);}
// ⑥ 알파: 표 base 는 R1475 상한 .666 을 넘어도 탑 fxAlpha 가 자르지만, 표 자체도 1 이하·hit 역할은 적중에만
{const bad=[];for(const h of HEROES)for(const kind of ['melee','ranged']){const pl=P.plan(h,kind);for(const [a,L] of Object.entries(pl))for(const x of L){if(!(x.base>0&&x.base<=1))bad.push([h,a,'base',x.base]);if((x.role==='hit')!==(a==='hit'))bad.push([h,a,'role',x.role]);}}ok(!bad.length,'⑥ 알파 기본값·역할',bad);}
// ⑦ 색: 흰 시트는 영웅 색을 곱함(색 0xRRGGBB), 고유 색 시트는 색 없음
{const bad=[];for(const h of HEROES)for(const kind of ['melee','ranged'])for(const L of Object.values(P.plan(h,kind)))for(const x of L){const white=/^white/.test(x.sheet),hasC=typeof x.color==='number'&&x.color>=0&&x.color<=0xffffff;if(white?!hasC:(hasC&&x.color!==x.tint))bad.push([h,x]);}ok(!bad.length,'⑦ 흰 시트만 영웅 색 곱함(고유 시트는 명시 tint 일 때만)',bad);
 ok(P.colorOf('persona')!==P.colorOf('hwando')&&P.colorOf('ego')!==P.colorOf('hwando'),'⑦ 페르소나·EGO 고유색(환도와 다름)');}
// ⑧ 탑 파일 연결: 프레임 시트 표를 쓰고, 기본값으로 nightglass 절차 이펙트·한 장 그림을 쓰지 않음(끄기 키로만 옛 모습)
{const tf=fs.readFileSync(ROOT+'/r96/client-source/tower-full3d-r1487.js','utf8');
 ok(/__STORYWORLD_TOWER_HEROFX_R1511__/.test(tf),'⑧ 탑 파일이 R1511 표를 부름');ok(/storyworld\.r1511\.herofx/.test(src),'⑧ 끄기 키');
 ok(fs.readFileSync(ROOT+'/r96/runtime-text/tower-full3d-r1487.js','utf8')===tf,'⑧ 탑 파일 runtime-text 사본 같음');
 const html=fs.readFileSync(ROOT+'/r96/runtime-text/index.html','utf8');const i1=html.indexOf('tower-full3d-r1487.js'),i2=html.indexOf('tower-herofx-r1511.js');ok(i1>0&&i2>i1,'⑧ 스크립트 태그(탑 파일 뒤)');
 const man=JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-manifest.json','utf8'));const has=p=>JSON.stringify(man).includes(p);ok(has('tower-herofx-r1511.js'),'⑧ 매니페스트');
 ok(fs.readFileSync(ROOT+'/scripts/verify-r96-public.py','utf8').includes('tower-herofx-r1511.js'),'⑧ 공개 확인 목록');}

// ⑧ 심사 2차(6.93) 반영: R 은 영웅마다 본편 고유 손그림 시트(흰 시트 색 곱하기가 아님)로 서로 달라야 하고, 기억사수 A·Q·W·R·슬레이어 Q·E 도 고유 시트
{const own=(h,kind,a)=>P.plan(h,kind)[a].filter(x=>!/^(white|trail_)/.test(x.sheet)).map(x=>x.sheet);
 const R={};for(const h of ['hwando','slayer','gunner','neon','seoha','hunter','lauren','michaela','persona'])R[h]=own(h,['gunner','hunter','lauren','michaela','persona'].includes(h)?'ranged':'melee','r');
 ok(Object.values(R).every(L=>L.length>=1),'⑧ R 마다 영웅 고유 시트',R);
 ok(new Set(Object.values(R).map(L=>L[0])).size===9,'⑧ R 고유 시트가 영웅끼리 다름',R);
 const bad=[];for(const a of ['a','q','w','r'])if(!own('gunner','ranged',a).length)bad.push('gunner.'+a);for(const a of ['q','e'])if(!own('slayer','melee',a).length)bad.push('slayer.'+a);
 ok(!bad.length,'⑧ 기억사수 A·Q·W·R·슬레이어 Q·E 고유 시트',bad);
 const ex=[];for(const h of ['hwando','slayer','neon'])for(const x of P.plan(h,'melee').r)if(x.sheet==='whiteMulti')ex.push(h);ok(!ex.length,'⑧ R 에 머리 높이 가로 줄(whiteMulti) 안 씀',ex);
 const big=P.plan('slayer','melee').r.find(x=>!/^white/.test(x.sheet));ok(big&&big.size>=6,'⑧ R 고유 판 크기 ≥6 m',big&&big.size);}
// ⑨ 심사 3차(7.4) 반영: 기억사수 Q(긴 탄도)·W(부채 세 줄)·E(착탄 폭발)는 고유 시트가 서로 겹치지 않고, W 는 갈래 ≥3, Q 는 가로로 긴 판(ax ≥3)
{const own=a=>P.plan('gunner','ranged')[a].filter(x=>!/^(white|trail_)/.test(x.sheet)).map(x=>x.sheet);const q=own('q'),w=own('w'),e=own('e');
 ok(q.length&&w.length&&e.length&&!q.some(x=>w.includes(x)||e.includes(x))&&!w.some(x=>e.includes(x)),'⑨ 기억사수 Q·W·E 고유 시트 서로 다름',{q,w,e});
 ok(P.plan('gunner','ranged').w.filter(x=>Number.isFinite(x.yawOff)).length>=3,'⑨ 기억사수 W 부채 세 줄');
 ok(P.plan('gunner','ranged').q.some(x=>(P.SHEETS[x.sheet].ax||1)>=3&&x.use==='axial'),'⑨ 기억사수 Q 긴 탄도 판');
 ok(P.plan('gunner','ranged').r.filter(x=>!/^white/.test(x.sheet)).length>=2,'⑨ 기억사수 R 연기 + 푸른 불꽃');
 ok(!P.plan('neon','melee').e.some(x=>x.sheet==='neLance'),'⑨ 네온 E 도형 같은 타원 고리 안 씀');}
ok(!P.plan('slayer','melee').r.some(x=>x.use==='ground'&&/Ring/.test(x.sheet)),'⑩ 11절: 십자가(슬레이어 R) 둘레 바닥 고리 없음');
console.log(process.exitCode?'R1511 CPU 실패':'R1511 CPU 통과 '+n);
