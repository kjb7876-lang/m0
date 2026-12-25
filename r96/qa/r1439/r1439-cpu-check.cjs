// R1439 CPU 검사: 걷기 그림 한 장 몹 흔들림(mob-sway-r1439.js) 판정·변형, R974 연결, 무한생존 사몽 장 보스 사몽 그림 연결(정적).
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..');const rd=f=>fs.readFileSync(path.join(R,f),'utf8');
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,300):'');if(!c)fail++;};
const src=rd('client-source/mob-sway-r1439.js');
function env(zone='ep1a08'){const w={};const ctx={window:w,location:{search:''},localStorage:{getItem:()=>null,setItem(){}},URLSearchParams,performance:{now:()=>0},Math,JSON,Number,String,Array,Object,WeakMap,isFinite,time:0,room:{id:zone}};
 ctx.window=w;vm.createContext(ctx);vm.runInContext(src,ctx);return {ctx,API:w.__STORYWORLD_MOVE_SWAY_R1439__};}
const img=(p,x=100,y=100,w=40,h=80,sr=[0,0,256,256])=>({kind:'image',sourcePath:p,sourceRect:sr,points:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]});
// 한 프레임 그리기 흉내: 몹을 vx 로 옮기고 명령 묶음을 post
function frame(E,e,dt,vx,cmds){E.ctx.time+=dt;e.x+=vx*dt;const cm=cmds();E.API.post(e,cm,0);return cm;}
const shapeOf=k=>k.points.map(p=>p.map(v=>Math.round(v*10)/10).join(',')).join(';');
// ① 한 장 그림으로 걷는 몹 → .3초 뒤 흔들림, 몸 모양 여러 가지
{const E=env(),e={x:0,y:0,hp:10,state:'move'};const shapes=new Set();let amp=0;
 for(let i=0;i<60;i++){const cm=frame(E,e,1/30,1.4,()=>[img('assets/r1337/mobs/scream-r52.webp'),img('assets/x/shadow.webp',90,175,60,10)]);if(i>15){shapes.add(shapeOf(cm[0]));amp=Math.max(amp,e.r1439Sway);}
  if(i===59)ok('① 그림자(이펙트) 명령은 그대로',shapeOf(cm[1])===shapeOf(img('assets/x/shadow.webp',90,175,60,10)));}
 ok('① 한 장 그림으로 움직이면 걷기 흔들림이 붙고 몸 모양이 5가지 넘게 바뀐다',amp>.5&&shapes.size>5,{amp,n:shapes.size});}
// ② 그림 열쇠가 계속 바뀌는(걷기 시트 있는) 몹 → 손대지 않음
{const E=env(),e={x:0,y:0,hp:10};let changed=0,amp=0;
 for(let i=0;i<60;i++){const c=i%4;const base=()=>[img('assets/r380/mobs/samong-patroller-boss-v1.webp',100,100,40,80,[c*256,0,256,288])];const cm=frame(E,e,1/30,1.4,base);if(shapeOf(cm[0])!==shapeOf(base()[0]))changed++;amp=Math.max(amp,e.r1439Sway||0);}
 ok('② 걷기 칸이 바뀌는 몹은 흔들림 없음',changed===0&&amp===0,{changed,amp});}
// ②b 같은 그림이지만 다른 덧씌우기(R613 코드 걸음 등)가 이미 기울이는 몹 → 겹쳐 흔들지 않음
{const E=env(),e={x:0,y:0,hp:10};let amp=0;
 for(let i=0;i<60;i++){const lean=Math.sin(i*.5)*6;frame(E,e,1/30,1.4,()=>{const k=img('a/one.webp');k.points[0][0]+=lean;k.points[1][0]+=lean;return [k];});amp=Math.max(amp,e.r1439Sway||0);}
 ok('②b 이미 몸이 기울며 걷는 몹(같은 그림)은 흔들림을 겹치지 않음',amp===0,{amp});}
// ③ 공격·피격·사망 중엔 없음
for(const [nm,patch] of [['공격',{attack:{elapsed:0}}],['시전',{state:'cast'}],['피격',{hitTimer:.2}],['사망',{hp:0}]]){const E=env(),e={x:0,y:0,hp:10,...patch};let amp=0;
 for(let i=0;i<40;i++){frame(E,e,1/30,1.4,()=>[img('a/b.webp')]);amp=Math.max(amp,e.r1439Sway||0);}ok('③ '+nm+' 중에는 흔들림 없음',amp===0,{amp});}
// ④ 멈추면 잦아듦, 아주 느린 밀림(초당 .2칸)은 걷기로 안 봄
{const E=env(),e={x:0,y:0,hp:10};for(let i=0;i<40;i++)frame(E,e,1/30,1.4,()=>[img('a/b.webp')]);const a1=e.r1439Sway;
 for(let i=0;i<12;i++)frame(E,e,1/30,0,()=>[img('a/b.webp')]);ok('④ 걷다 멈추면 .4초 안에 흔들림 0',a1>.5&&e.r1439Sway===0,{a1,a2:e.r1439Sway});
 const E2=env(),e2={x:0,y:0,hp:10};let amp=0;for(let i=0;i<60;i++){frame(E2,e2,1/30,.2,()=>[img('a/b.webp')]);amp=Math.max(amp,e2.r1439Sway||0);}ok('④ 초당 .2칸 밀림은 걷기 아님(문턱 .25)',amp===0,{amp});
 const E3=env(),e3={x:0,y:0,hp:10};let n=0;for(let i=0;i<40;i++){frame(E3,e3,1/30,0,()=>[img('a/b.webp')]);if(i===20)e3.x+=5;n=Math.max(n,e3.r1439Sway||0);}ok('④ 순간이동(한 프레임 2칸 넘게)은 걷기 아님',n===0,{n});}
// ⑤ 맘몬 지역도 켜짐(R2183 사용자 12-24), 설정 끄기
{const E=env('ep1b06'),e={x:0,y:0,hp:10};let amp=0;for(let i=0;i<40;i++){frame(E,e,1/30,1.4,()=>[img('a/b.webp')]);amp=Math.max(amp,e.r1439Sway||0);}ok('⑤ 맘몬 지역(ep1b06)도 걸음 흔들림이 있음',amp>.5,{amp});
 const E2=env(),e2={x:0,y:0,hp:10};E2.API.set({on:false});let a2=0;for(let i=0;i<40;i++){frame(E2,e2,1/30,1.4,()=>[img('a/b.webp')]);a2=Math.max(a2,e2.r1439Sway||0);}ok('⑤ 끄면 흔들림 없음·wants false',a2===0&&E2.API.wants(e2)===false);}
// ⑥ 발 고정·크기 한도: 흔들림 중 발 줄은 키의 4% 안, 키는 ±4% 안, 값 유한
{const E=env(),e={x:0,y:0,hp:10};let maxFoot=0,maxH=0,finite=true;
 for(let i=0;i<90;i++){const cm=frame(E,e,1/30,1.4,()=>[img('a/b.webp',100,100,40,80)]);const P=cm[0].points;if(!P.flat().every(Number.isFinite))finite=false;
  const fy=(P[2][1]+P[3][1])/2;maxFoot=Math.max(maxFoot,Math.abs(fy-180));maxH=Math.max(maxH,Math.abs((P[3][1]-P[0][1])-80));}
 ok('⑥ 발 줄 들썩임 ≤ 키 4%, 키 변화 ≤ 4%, 모든 좌표 유한',maxFoot<=80*.04+1e-6&&maxH<=80*.04+1e-6&&finite,{maxFoot,maxH,finite});
 const E2=env(),e2={x:0,y:0,hp:10};let threw=false;try{for(let i=0;i<30;i++)frame(E2,e2,1/30,1.4,()=>[img('a/b.webp',NaN,100)]);}catch(_){threw=true;}ok('⑥ NaN 좌표에도 예외 없음',!threw);}
// ⑥b 7분야 심사(12-07): 발이 땅에서 뜨지 않게 — 흔들림 중에도 발 줄(그림 아래 가장자리)은 .5px 안, 들썩임은 키 늘이기로만
{const E=env(),e={x:0,y:0,hp:10};let maxLift=0,maxStretch=0,amp=0;
 for(let i=0;i<120;i++){const cm=frame(E,e,1/30,1.0,()=>[img('a/one.webp',100,100,40,80)]);const P=cm[0].points,foot=Math.max(P[2][1],P[3][1]),top=Math.min(P[0][1],P[1][1]);amp=Math.max(amp,e.r1439Sway||0);
  maxLift=Math.max(maxLift,Math.abs(180-foot));maxStretch=Math.max(maxStretch,Math.abs((foot-top)-80));}
 ok('⑥b 흔들림이 켜진 채(amp>.9) 발 줄은 .5px 안에 고정',amp>.9&&maxLift<=.5,{amp,maxLift});
 ok('⑥b 들썩임은 키 늘이기·줄이기로 보임(키 변화 .8px 이상)',maxStretch>=.8&&maxStretch<=80*.06,{maxStretch});}
// ②c 느린 걷기 시트(칸이 .5초마다 바뀜)도 시트로 본다 — 흔들림 없음
{const E=env(),e={x:0,y:0,hp:10};let amp=0;
 for(let i=0;i<90;i++){const c=Math.floor(i/15)%4;frame(E,e,1/30,1.4,()=>[img('a/slow.webp',100,100,40,80,[c*256,0,256,256])]);amp=Math.max(amp,e.r1439Sway||0);}
 ok('②c 칸이 .5초마다 바뀌는 느린 시트는 흔들림 없음',amp===0,{amp});}
// ②d 아주 느리게 걷는 몹(칸이 .9초마다 바뀜 — 걸은 거리로 칸을 넘기는 R1377 시트, 느린 몹): 한 칸이 HOLD 보다 오래 머물러도 같은 시트의 다른 칸을 걸으며 봤으면 시트로 본다
{const E=env(),e={x:0,y:0,hp:10};let amp=0;
 for(let i=0;i<150;i++){const c=Math.floor(i/27)%6;frame(E,e,1/30,.5,()=>[img('a/slow6.webp',100,100,40,80,[c*256,0,256,256])]);if(i>=40)amp=Math.max(amp,e.r1439Sway||0);}
 ok('②d 칸이 .9초마다 바뀌는 아주 느린 걷기 시트도 둘째 칸으로 넘어간 뒤(.4초 줄어듦 포함)부터 흔들림 없음',amp===0,{amp});
 // 경계: 시트 안 다른 칸을 본 지 오래(4초 넘게) 지나 한 칸에 멈춰 미끄러지면 다시 흔들림
 const E2=env(),e2={x:0,y:0,hp:10};for(let i=0;i<20;i++)frame(E2,e2,1/30,1.4,()=>[img('a/s2.webp',100,100,40,80,[(i%2)*256,0,256,256])]);
 let a2=0;for(let i=0;i<180;i++){frame(E2,e2,1/30,1.4,()=>[img('a/s2.webp',100,100,40,80,[0,0,256,256])]);a2=e2.r1439Sway||0;}
 ok('②d 경계: 다른 칸을 본 지 4초 넘게 지나 한 칸으로 미끄러지면 흔들림',a2>.5,{a2});}
// ⑨ 3D 걷기 클립 표시: 실제로 움직이면(상태가 idle 이어도) r1439Moving, 멈추면 .15초 뒤 꺼짐, 공격 중은 false(맘몬 지역 예외는 R2183 에서 없앰)
{const E=env(),e={x:0,y:0,hp:10,state:'idle'};let on=0;for(let i=0;i<10;i++){frame(E,e,1/30,1.4,()=>[img('a/b.webp')]);if(e.r1439Moving===true)on++;}
 ok('⑨ 상태 idle 로 움직여도 r1439Moving true',on>=9,{on});
 for(let i=0;i<3;i++)frame(E,e,1/30,0,()=>[img('a/b.webp')]);const mid=e.r1439Moving;for(let i=0;i<5;i++)frame(E,e,1/30,0,()=>[img('a/b.webp')]);
 ok('⑨ 멈춘 뒤 .1초는 유지, .25초 뒤 false',mid===true&&e.r1439Moving===false,{mid,end:e.r1439Moving});
 const E2=env(),e2={x:0,y:0,hp:10,attack:{elapsed:0}};for(let i=0;i<10;i++)frame(E2,e2,1/30,1.4,()=>[img('a/b.webp')]);ok('⑨ 공격 중엔 false',e2.r1439Moving===false);
 const E3=env('ep1b06b'),e3={x:0,y:0,hp:10};for(let i=0;i<10;i++)frame(E3,e3,1/30,1.4,()=>[img('a/b.webp')]);ok('⑨ 맘몬 지역도 true',e3.r1439Moving===true);
 const E4=env(),e4={x:0,y:0,hp:10};for(let i=0;i<10;i++){E4.ctx.time+=1/30;e4.x+=1.4/30;E4.API.post(e4,[],0);}ok('⑨ 몸 그림이 없어도(3D 로만 그림) 표시는 남김',e4.r1439Moving===true);}
{const files=fs.readdirSync(path.join(R,'client-source')).filter(f=>/^mob-3d-.*\.js$/.test(f));let n=0,old=0;
 for(const f of files){const t=rd('client-source/'+f);n+=(t.match(/&&e\.state!=='idle'\|\|e\.r1439Moving===true\)/g)||[]).length;old+=(t.match(/const mv=e&&\(e\.moving===true\|\|Math\.hypot\(Number\(e\.moveDX\)\|\|0,Number\(e\.moveDY\)\|\|0\)>1e-4\)&&e\.state!=='idle';/g)||[]).length;}
 ok('⑨ 3D 몹 오버레이 12개 걷기 판정 13곳이 r1439Moving 도 본다(옛 판정 0곳)',n===13&&old===0,{n,old});}
// ⑦ 연결(정적)
const r974=rd('client-source/move-dir-r974.js');
ok('⑦ R974 맨 바깥 감싸기가 R1377 post 다음에 R1439 post 를 부른다',/X\.post\(e,cm,st0\);\}catch\(err\)\{fail\(err\);\}\s*\n[^\n]*\n\s*if\(y&&cm&&st0>=0\)try\{Y\.post\(e,cm,st0\)/.test(r974));
ok('⑦ R974 은 R1439 만 원할 때 moveArt 를 부르지 않는다(예전 대상만)',r974.includes('if((D||F||boss||kairo||x)&&cm&&st0>=0)try{moveArt('));
const idx=rd('runtime-text/index.html');
ok('⑦ index.html 태그가 mob-dir-art-r1377 바로 뒤',idx.includes('<script src="./mob-dir-art-r1377.js"></script>\n<script src="./mob-sway-r1439.js"></script>'));
ok('⑦ runtime-text 사본이 client-source 와 같음',rd('runtime-text/mob-sway-r1439.js')===src&&rd('runtime-text/move-dir-r974.js')===r974);
// ⑧ 무한생존 사몽 장 보스(정적)
const r1006=rd('client-source/survival-samong-r1006.js'),r600=rd('client-source/survival-r600.js'),r380=rd('client-source/approved-mobs-r380.js');
ok('⑧ R1006 보스 템플릿에 r1439Dream(장 키)',r1006.includes('boss:true,midboss:false,r1439Dream:ep.key}'));
ok('⑧ R600 spawnAt·멀티 동기화가 r1439Dream 을 옮긴다',(r600.match(/if\(src\.r1439Dream\)e\.r1439Dream=src\.r1439Dream;/g)||[]).length===2);
ok('⑧ R380 match 는 r1439Dream 몹에만 사몽 전용(DREAM·samong) 항목 허용',r380.includes("if(a.layer!==L&&!(dreamOk&&a.layer==='DREAM'&&a.samong))return false;")&&r380.includes("String(e.samongR103||e.r1439Dream||'')"));
ok('⑧ 일반 몹 템플릿엔 r1439Dream 없음(무한생존 일반 몹 그림 불변)',!/out\.normal\.push\(\{[^}]*r1439Dream/.test(r1006));
// ⑩ R1377 시트 몹이 걷는 중 맞으면(피격 시트 없음) 대기 그림으로 미끄러지지 않고 걷기 시트 유지 — 전수 2차: 합일 주파수 결정 우두머리 걷는 중 idle_side 44%
{const T=fs.readFileSync(path.join(R,'qa/r1377/dir-art-cpu-check.cjs'),'utf8');const seg=T.slice(T.indexOf('const TEST='),T.indexOf('const SH0='));
 const src=rd('client-source/mob-dir-art-r1377.js'),dsrc=rd('client-source/mob-dir-art-r1377-data.js'),r974=rd('client-source/move-dir-r974.js'),r974d=rd('client-source/move-dir-r974-data.js');
 const H=new Function('fs','path','vm','R','src','dsrc','r974','r974d','ok0',seg.replace(/\bok\(/g,'ok0(')+';return {TEST,world,mk,draw,idle,SH,I0};')(fs,path,vm,path.join(R),src,dsrc,r974,r974d,()=>{});
 const A={enemies:{wmob:{...H.TEST.enemies.smob,idle:[{...H.I0,path:'assets/test/wmob-idle.webp'}],sheets:{walk_side:{path:'assets/r1377/wmob/walk_side6.webp',n:6},idle_side:{path:'assets/r1377/wmob/idle_side4.webp',n:4}}}}};
 const c=H.world({data:A}),e=H.mk('wmob');H.idle(c,e);let L=[];for(let i=0;i<30;i++)L.push(H.draw(c,e,1/30,e=>{e.x+=.06;}));
 ok('⑩ 전제: 걷는 중 walk_side',H.SH(L[L.length-1])==='walk_side',H.SH(L[L.length-1]));
 const hit=[];for(let i=0;i<6;i++){hit.push(H.draw(c,e,1/30,e=>{e.x+=.06;e.hitTimer=.12;}));}
 ok('⑩ 걷는 중 맞아도(피격 시트 없음) walk_side 유지 — 대기 그림으로 미끄러지지 않음',hit.every(k=>H.SH(k)==='walk_side'),hit.map(H.SH));
 e.hitTimer=0;H.idle(c,e,.6);const st=H.draw(c,e,1/30,e=>{e.hitTimer=.12;});
 ok('⑩ 회귀: 서서 맞으면 그대로 idle_side(R1377 ⑧b)',H.SH(st)==='idle_side',H.SH(st));
 e.hitTimer=0;for(let i=0;i<30;i++)H.draw(c,e,1/30,e=>{e.x+=.06;});const sn=H.draw(c,e,1/30,e=>{e.x+=.06;e.hitTimer=.12;e.stunned=1;});
 ok('⑩ 경계: 기절 중이면 걷기 아님(idle_side)',H.SH(sn)==='idle_side',H.SH(sn));e.stunned=0;
 const B={enemies:{hmob:{...H.TEST.enemies.smob,idle:[{...H.I0,path:'assets/test/hmob-idle.webp'}],sheets:{walk_side:{path:'assets/r1377/hmob/walk_side6.webp',n:6},idle_side:{path:'assets/r1377/hmob/idle_side4.webp',n:4},hit_side:{path:'assets/r1377/hmob/hit_side4.webp',n:4}}}}};
 const c2=H.world({data:B}),e2=H.mk('hmob');H.idle(c2,e2);for(let i=0;i<30;i++)H.draw(c2,e2,1/30,e=>{e.x+=.06;});const hh=H.draw(c2,e2,1/30,e=>{e.x+=.06;e.hitTimer=.12;});
 ok('⑩ 회귀: 피격 시트가 있으면 걷는 중에도 hit_side',H.SH(hh)==='hit_side',H.SH(hh));}
console.log(fail?`R1439 CPU: ${fail} FAIL`:'R1439 CPU: all PASS');process.exit(fail?1:0);
