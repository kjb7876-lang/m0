// R1442 CPU 검사 — 사몽 에피소드·역행 2D 몹이 이름과 다른 그림으로 나오던 것(사용자 2026-12-07 "사몽에피소드랑 사몽역행쪽 2d몹나오는거 전수조사해서 이상한몹으로 나오는거 아닌지 확인").
//  실제 모듈(approved-mobs-r380.js·mob-dir-art-r1377.js)을 가짜 전역에서 돌린다. 브라우저 검사: qa/r1442/r1442-browser.mjs, 전수 도구: qa/r1442/census.mjs.
//  ① 빈 조각 자리 복제 몹(R1206 r1206Fill, 사몽 몹 JSON 복제)도 사몽 몹 이름으로 R1394 전용 그림을 찾는다(id 'r1206:fill:'). 경계: 사몽 아닌 복제·보통 몹은 아님.
//  ② 정예 ' · 짙은 형상' 은 그 이름 하나만의 R380 채택 줄(포구 검은 안개 m065·부정의 잔영 m066)로. 경계: 얼굴 나눔(slot)·이름 바꿈(rename) 줄은 R396 대로 정예 그대로, 정예 전용 줄은 그대로.
//  ③ R380 시트를 아직 못 읽은 첫 순간: 사몽 몹은 엔진 원본 틀(다른 몹) 그림 대신 정해진 시트 칸을 넘긴다(안 읽힌 그림은 엔진이 안 그림). 경계: 사몽 아닌 몹은 예전처럼 원본.
//  ④ 스토리텔러 채택 그림은 RF 와 RG-3(시련에 같은 인물)에서. 경계: RG-5 는 R402 대로 제외.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'../..');let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d).slice(0,300));}else console.log('ok',m);};
const CS=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
for(const f of ['approved-mobs-r380.js','mob-dir-art-r1377.js'])ok(RT(f)===CS(f),f+' runtime-text 사본 = client-source(sync)');
const idx=JSON.parse(RT('assets/r380/mobs/index.json'));
// ---- R380 을 가짜 전역에서 ----
function boot(ready=true){const S0={frameFor:(e,f)=>({path:'base'})};
 const ctx={window:{__STORYWORLD_STORY_COMBAT_R54__:S0},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},time:1,layer:'DREAM',room:{id:'ep1b05'},player:{x:0,y:0},
  readyImage:()=>ready?{image:{naturalWidth:10}}:null,ensureImages:()=>Promise.resolve(),setTimeout:()=>0,makeRoom:()=>({enemies:[]})};ctx.window.window=ctx.window;
 vm.createContext(ctx);vm.runInContext('var window=this.window;'+CS('approved-mobs-r380.js').replace("if(typeof fetch==='function')","window.__idx=(j)=>{idx=j};if(false)"),ctx);ctx.window.__idx(idx);
 return {ctx,S:ctx.window.__STORYWORLD_STORY_COMBAT_R54__,A:ctx.window.__STORYWORLD_APPROVED_MOBS_R380__};}
{const {S}=boot(true);const u=(name,z,i=0,o={})=>{const c={id:'sm103:'+z+':s:'+i,name,samongR103:z,hp:5,x:2,y:1,...o};const f=S.frameFor(c,null);return {m:f?.r380Mob||null,name:c.name,path:f?.path};};
 const a=u('포구 검은 안개 · 짙은 형상','sz162-P-D'),b=u('부정의 잔영 · 짙은 형상','sz162-P-D',1),a0=u('포구 검은 안개','sz162-P-D',2),b0=u('부정의 잔영 3','sz162-P-D',3);
 ok(a.m==='samong-m065-v3'&&a.name==='포구 검은 안개 · 짙은 형상','② 정예 포구 검은 안개 → 채택 m065-v3(옛 도트 R248 아님), 이름 그대로',a);
 ok(b.m==='samong-m066-v3'&&b.name==='부정의 잔영 · 짙은 형상','② 정예 부정의 잔영 → 채택 m066-v3, 이름 그대로',b);
 ok(a0.m==='samong-m065-v3'&&b0.m==='samong-m066-v3','② 회귀: 일반 몹은 그대로',[a0,b0]);
 const w=u('찢긴 호외의 잔향 · 짙은 형상','sz162-S-05-B',0);ok(w.m===null&&w.path==='base','② 경계: 얼굴 나눔(slot) 줄 이름은 정예 그대로(R396)',w);
 const g=u('뿌리에서 쏟아진 잔영 · 짙은 형상','sz115-S01-2',3);ok(g.m===null&&g.name==='뿌리에서 쏟아진 잔영 · 짙은 형상','② 경계: 이름 바꿈(rename) 줄도 정예 그대로·이름 안 바뀜',g);
 const c6=u('전선 절단자 · 짙은 형상','sz115-S06-3',0);ok(c6.m==='dys-cleaver-v4','② 회귀: 정예 전용 줄(S-06 전선 절단자 · 짙은 형상)은 그대로',c6);
 const x=u('없는 이름 · 짙은 형상','sz162-P-D',0);ok(x.m===null&&x.path==='base','② 경계: 맞는 줄 없는 정예는 원본',x);
 const st=(z)=>u('스토리텔러',z,0,{boss:true}).m;
 ok(st('sz115-RF-1')==='samong-rf-storyteller-v1'&&st('sz115-RF-5')==='samong-rf-storyteller-v1','④ RF 스토리텔러 그대로');
 ok(st('sz115-RG-3')==='samong-rf-storyteller-v1','④ RG-3 스토리텔러도 제 그림(R410 임시 m094 아님)');
 ok(st('sz115-RG-5')===null&&st('sz115-RG-30')===null&&st('sz115-RE-3')===null,'④ 경계: RG-5(R402)·다른 장은 제외');}
{const {S,A}=boot(false);const c={id:'sm103:sz115-S06-6:s:1',name:'막익 급습체',samongR103:'sz115-S06-6',hp:5,x:2,y:1};const f=S.frameFor(c,null);
 ok(f&&/^assets\/r380\/mobs\/dys-/.test(f.path)&&f.r380Mob===f.r380Sheet&&f.path!=='base','③ 시트 안 읽힘: 사몽 몹은 원본 틀(M043 청록 뱀) 대신 정해진 시트 칸',f&&{p:f.path,m:f.r380Mob});
 ok(f&&Array.isArray(f.assetFrame?.sourceRect)&&f.assetFrame.pivot.every(Number.isFinite),'③ 넘긴 칸은 정상 칸(원천 사각형·발 자리 숫자)');
 const d={id:'sm103:x:2',name:'막익 급습체',samongR103:'sz115-S06-6',hp:0,x:2,y:1};ok(S.frameFor(d,null)?.path==='base','③ 경계: 죽은 몹은 예전 길(R462 재 소멸 사슬)');
 const s={id:'dist01:1',name:'망각의 거미 1',hp:5,x:1,y:1};ok(S.frameFor(s,null)?.path==='base','③ 경계: 사몽 아닌 몹은 시트 안 읽혔을 때 예전처럼 원본');
 ok(A.inspect().stats.waitBlank>=1,'③ 통계 waitBlank 셈');
 const {ctx:c2,S:S2}=boot(false);const e2={id:'sm103:sz115-S06-1:s:4',name:'막익 급습체',samongR103:'sz115-S06-1',hp:5,x:2,y:1};c2.time=10;const f1=S2.frameFor(e2,null);c2.time=11.9;const f2=S2.frameFor(e2,null);c2.time=12.5;const f3=S2.frameFor(e2,null);
 ok(f1.path!=='base'&&f2.path!=='base'&&f3.path==='base','③ 경계: 시트가 2게임초 넘게 안 오면 예전처럼 원본(몹이 영영 안 보이지 않게)',[f1.path,f2.path,f3.path]);}
// ---- R1377 smName ----
{const src=CS('mob-dir-art-r1377.js');const m=/const SM_PRE=[^\n]*\n(?:\/\*[^\n]*\*\/\n)?function smName\(e\)\{[^\n]*\}/.exec(src);ok(!!m,'① smName 찾음');
 const sb={};vm.createContext(sb);vm.runInContext(m[0]+';this.smName=smName;',sb);const f=sb.smName;
 ok(f({id:'sm103:z:s:1',name:'보스 · 막힌 이름들 · 짙은 형상'})==='막힌 이름들','① 회귀: 사몽 몹 이름(등급 말·짙은 형상 뗌)');
 ok(f({id:'r1206:fill:ep1b05:0',name:'뿌리에서 쏟아진 잔영',r1206Fill:true,samongR103:{zone:'sz115-P-2'}})==='뿌리에서 쏟아진 잔영','① 복제 몹(r1206Fill + 사몽)도 사몽 이름으로 R1394 그림을 찾음');
 ok(f({id:'r1206:fill:dist01:0',name:'망각의 거미',r1206Fill:true})==='','① 경계: 사몽 아닌 복제는 아님');
 ok(f({id:'dist01:3',name:'뿌리에서 쏟아진 잔영',samongR103:{zone:'x'}})===''&&f({id:'r170:tower:x:0',name:'세뇌당한 기억의 조각',samongR103:{}})==='','① 경계: sm103·복제 아닌 몹(탑 등)은 아님');}
console.log(`R1442 CPU ${n-bad}/${n}`);process.exit(bad?1:0);
