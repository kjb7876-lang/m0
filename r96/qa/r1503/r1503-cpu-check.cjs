// R1503 무한의 탑 완전 3D 보스·영웅 모션 개선(사용자 2026-12-20 "무한의탑 보스와 영웅 특히 3디 모션개선").
//  실측(헤드리스, 개선 전): 영웅 기본 공격 1·2·3타·Q·W·E·R 의 뼈 자세가 한 클립(Attack 하나)이라 똑같았고, 블링크·피격에는 몸 반응이 거의 없었다.
//  보스 50종은 휘두르기 클립을 늘 1.15배로 틀어 '클립의 가장 빠른 순간(타격)'이 피해 시점(예고 .55초 끝)과 최대 약 .4초 어긋났고,
//  attack2 가 없는 보스는 내려찍기가 휘두르기와 같은 동작, 걷기 클립은 이동 속도와 상관없이 1배(발 미끄러짐).
//  CPU 정적 검사 — 순수 함수(겹침 자세·타격 맞춤·걷기 배율)와 탑 파일 연결만 본다. 실제 GPU·사람 손 플레이는 미검증.
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.resolve(__dirname,'../../..'),F='tower-motion-r1503.js',CS=ROOT+'/r96/client-source/'+F,RT=ROOT+'/r96/runtime-text/'+F;
let n=0;const ok=(c,m,x)=>{if(!c){console.error('실패:',m,x===undefined?'':JSON.stringify(x));process.exitCode=1;}else n++;};
if(!fs.existsSync(CS)){console.error('실패: '+F+' 없음');console.log('R1503 CPU 실패');process.exit(1);}
const src=fs.readFileSync(CS,'utf8');ok(fs.existsSync(RT)&&fs.readFileSync(RT,'utf8')===src,'runtime-text 사본 같음');
const win={};vm.runInNewContext(src,{window:win,console});const M=win.__STORYWORLD_TOWER_MOTION_R1503__;
ok(M&&M.pure,'API 내보냄');if(!(M&&M.pure)){console.log('R1503 CPU 실패');process.exit(1);}
const P=M.pure,D=Math.PI/180,fin=Number.isFinite;
const pose=(kind,ev,t,o)=>P.overlay(kind,ev,t,o||{});
const dist=(a,b)=>Math.hypot(a.pitch-b.pitch,a.roll-b.roll,a.twist-b.twist,(a.y-b.y)*3,(a.fwd-b.fwd)*3,a.spine-b.spine);
const peakOf=(kind,ev,o)=>{let best=null,bm=-1;for(let t=0;t<=1.2;t+=.01){const q=pose(kind,ev,t,o);const m=Math.abs(q.pitch)+Math.abs(q.roll)+Math.abs(q.twist)+Math.abs(q.spine)+Math.abs(q.y)*3+Math.abs(q.fwd)*3;if(m>bm){bm=m;best=q;}}return best;};
// ① 타격 맞춤: 클립의 타격 순간(peak×길이)/배속 = 예고 시간
{const s=P.strikeSpeed(.45,.8,.55);ok(Math.abs(.45*.8/s-.55)<1e-6,'① 타격 순간이 예고 끝에 맞음(.8초 클립)',s);
 const s2=P.strikeSpeed(.73,1.47,.55);ok(Math.abs(.73*1.47/s2-.55)<1e-6&&s2>1.15,'① 늦은 타격 클립은 빨리(twB08 류)',s2);
 ok(P.strikeSpeed(.49,1.25,.55)>1.05&&P.strikeSpeed(.49,1.25,.55)<1.15,'① 회귀: 발록은 예전 1.15배 근처',P.strikeSpeed(.49,1.25,.55));
 ok(P.strikeSpeed(.05,.4,.8)>=P.SPEED.min&&P.strikeSpeed(.95,3,.2)<=P.SPEED.max,'① 경계: 배속 상·하한',[P.strikeSpeed(.05,.4,.8),P.strikeSpeed(.95,3,.2)]);
 ok(P.strikeSpeed(NaN,1,.5)===1&&P.strikeSpeed(.5,0,.5)===1&&P.strikeSpeed(.5,1,0)===1&&P.strikeSpeed(null,1,.5)===1,'① 경계: 값 없음·0 → 1배');}
// ② 타격 순간 찾기: 각속도 합 최대인 칸(가장자리 10% 제외)
{const N=60,curve=[];for(let i=0;i<N;i++)curve.push(i===38?5:i===1?9:.3);ok(Math.abs(P.peakFrac(curve)-(38.5/60))<.02,'② 가장 빠른 칸(가장자리 큰 값은 무시)',P.peakFrac(curve));
 ok(P.peakFrac([])===null&&P.peakFrac([0,0,0,0,0,0,0,0,0,0])===null&&P.peakFrac(null)===null,'② 경계: 빈·움직임 없음 → null');}
// ③ 영웅 연타 1·2·3 타가 서로 다른 자세(정점 거리 ≥ 15°쯤), 3타는 앞으로 내딛음
{const o={kind:'melee'};const a=peakOf('hero','combo1',o),b=peakOf('hero','combo2',o),c=peakOf('hero','combo3',o);
 ok(dist(a,b)>=.26&&dist(b,c)>=.26&&dist(a,c)>=.26,'③ 근접 1·2·3타 정점 자세 서로 다름',{ab:dist(a,b),bc:dist(b,c),ac:dist(a,c)});
 ok(c.fwd>=.25&&c.pitch>=15*D,'③ 3타 마무리 = 내딛고 숙임',c);
 ok(Math.sign(a.spine)!==Math.sign(b.spine),'③ 1·2타 허리 비틀기 방향 반대(내려베기↔올려베기)',[a.spine,b.spine]);
 const r1=peakOf('hero','combo1',{kind:'ranged'}),r2=peakOf('hero','combo2',{kind:'ranged'});ok(r1.pitch<0&&r1.fwd<0&&dist(r1,r2)>=.15,'③ 원거리 = 반동(뒤로) 좌우 번갈아',{r1,r2});}
// ④ 기술마다 다른 몸짓
{const o={kind:'melee'};const K=['q','dash','spin','wave','pierce','fan','rain','ego'];const pk={};for(const k of K)pk[k]=peakOf('hero',k,{kind:['pierce','fan','rain'].includes(k)?'ranged':'melee'});
 ok(Math.abs(peakOf('hero','spin',o).twist)>=300*D||(()=>{let m=0;for(let t=0;t<=.6;t+=.01)m=Math.max(m,Math.abs(pose('hero','spin',t,o).twist));return m>=300*D;})(),'④ 회전 베기 = 몸 한 바퀴');
 ok(pk.ego.y>=.4,'④ EGO = 뛰어올라 내려찍기',pk.ego);ok(pk.dash.pitch>=20*D&&pk.dash.fwd>0,'④ 돌진 = 앞으로 숙여 찌름',pk.dash);ok(pk.rain.pitch<=-12*D,'④ 화살비 = 하늘로 젖힘',pk.rain);
 const base=peakOf('hero','combo1',o);let same=0;for(const k of K)if(dist(pk[k],base)<.2)same++;ok(same===0,'④ 기술 자세가 기본 공격과 다름',same);}
// ⑤ 블링크 = 앞구르기(한 바퀴), 피격 = 뒤로 젖힘 후 0.4초 안에 사라짐, 방어 = 웅크림
{let m=0;for(let t=0;t<=.3;t+=.005)m=Math.max(m,pose('hero','dodge',t).pitch);ok(m>=300*D,'⑤ 블링크 앞구르기 한 바퀴',m/D);
 const h=pose('hero','hurt',.06);ok(h.pitch<=-8*D,'⑤ 피격 뒤로 젖힘',h.pitch/D);ok(dist(pose('hero','hurt',.45),P.ZERO)<1e-6,'⑤ 피격 반응 0.45초엔 끝(회귀: 남아 있지 않음)');
 const g=P.hold('hero',{guard:true});ok(g.y<0&&g.pitch>0,'⑤ 방어 웅크림',g);}
// ⑥ 쓰러짐: 바라보는 쪽 앞으로 고꾸라짐(국소 기울기 +90°, 3인칭 카메라는 등 뒤), 0.5초에 끝
{const a=P.hold('hero',{dead:true,deadT:.6});ok(Math.abs(a.pitch-Math.PI/2)<1e-3,'⑥ 쓰러짐 = 앞으로 +90°',a.pitch);ok(P.hold('hero',{dead:true,deadT:0}).pitch===0,'⑥ 처음엔 서 있음');}
// ⑦ 보스: 내려찍기 = 예고 동안 들어올렸다가(위·뒤) 타격 순간 앞으로 숙이며 내려앉음, 휘두르기 = 젖혔다 풀기(비틀기 부호 바뀜)
{const w=.8,o={wind:w};const up=pose('boss','slam',w*.8,o),hit=pose('boss','slam',w+.05,o);ok(up.y>0&&up.pitch<0&&hit.pitch>0&&hit.y<up.y,'⑦ 내려찍기 들었다 찍기',{up,hit});
 const sw=.55,a=pose('boss','swing',sw*.85,{wind:sw}),b=pose('boss','swing',sw+.12,{wind:sw});ok(Math.sign(a.twist)!==Math.sign(b.twist)&&Math.abs(a.twist)>=12*D,'⑦ 휘두르기 젖혔다 풀기',{a:a.twist,b:b.twist});
 const c=pose('boss','cast',.4,{wind:.45});ok(c.pitch<0,'⑦ 시전 = 젖힘',c);
 ok(dist(pose('boss','slam',w+1.2,o),P.ZERO)<1e-6&&dist(pose('boss','swing',sw+1,{wind:sw}),P.ZERO)<1e-6,'⑦ 끝나면 0(회귀: 자세 남지 않음)');
 const r=pose('boss','hit',.04);ok(r.pitch<=-4*D&&dist(pose('boss','hit',.4),P.ZERO)<1e-6,'⑦ 보스 작은 피격 반동·0.4초 안 사라짐',r);}
// ⑧ 걷기 배율: 보폭(키 비례)에 맞춰 속도 비례, 상·하한, 값 없음 1
{const a=P.walkScale(2.5,3.1,1.29),b=P.walkScale(4.15,3.1,1.29);ok(Math.abs(b/a-4.15/2.5)<.01&&a>.8&&a<1.4,'⑧ 걷기 배율 속도 비례(발록 보통 약 1배)',{a,b});
 ok(P.walkScale(50,1,2)===P.SPEED.walkMax&&P.walkScale(.01,5,.5)===P.SPEED.walkMin&&P.walkScale(NaN,3,1)===1&&P.walkScale(2,0,1)===1,'⑧ 경계');}
// ⑨ 모든 값 유한(NaN 시간·모르는 동작 → 0)
{let bad=0;for(const k of ['combo1','combo2','combo3','q','dash','spin','wave','pierce','fan','rain','ego','dodge','hurt','parry','slam','swing','cast','hit','nope'])for(const t of [NaN,-1,0,.1,.5,2,Infinity]){const q=pose(k==='slam'||k==='swing'||k==='cast'||k==='hit'?'boss':'hero',k,t,{wind:NaN});for(const v of Object.values(q))if(!fin(v))bad++;}
 ok(bad===0,'⑨ NaN·무한 없음',bad);ok(dist(pose('hero','nope',.1),P.ZERO)===0,'⑨ 모르는 동작 0');}
// ⑪ R1503b 걷기 발 맞춤: 클립의 '디딘 발' 뒤로 미는 빠르기(v0)를 재서 배속 = 이동 속도 ÷ v0. 개선 전 실측: 영웅 2.38배(맞는 값 약 1.84),
//    발록 1.04배(맞는 값 약 3.1 — 보폭이 키의 0.19 라 발이 2.5 m/s 중 1.7 m/s 미끄러짐). 보폭 짧은 보스는 다리 휘두름을 키워(보폭 늘리기) 나눠 맞춘다.
{const fv=P.footSpeed;ok(typeof fv==='function','⑪ footSpeed 있음');if(typeof fv==='function'){
 // 합성 발: 1초 주기, 앞 절반은 바닥에서 뒤로 1 m/s(디딤), 뒤 절반은 들려 앞으로
 const N=60,T=[];for(let i=0;i<=N;i++){const u=i/N;T.push(u<.5?[0,0,.25-u*1]:[0,.1*Math.sin((u-.5)*2*Math.PI)+.0001,-.25+(u-.5)*1]);}
 ok(Math.abs(fv(T,1)-1)<.12,'⑪ 디딘 발 빠르기 = 1 m/s',fv(T,1));ok(Math.abs(fv(T,2)-.5)<.06,'⑪ 클립 길이 2배면 절반',fv(T,2));
 ok(fv([],1)===null&&fv(null,1)===null&&fv(T,0)===null,'⑪ 경계: 빈·길이 0 → null');
 const st=[];for(let i=0;i<=N;i++)st.push([0,0,0]);ok(fv(st,1)===null,'⑪ 발이 안 움직이면(떠다니는 몸) null');}
 const wp=P.walkPlan;ok(typeof wp==='function','⑫ walkPlan 있음');if(typeof wp==='function'){
 const h=wp({sp:5,v0:2.71,role:'hero'});ok(Math.abs(h.ts-5/2.71)<.01&&h.k===1,'⑫ 영웅: 배속 = 속도÷v0, 다리 키움 없음',h);
 const b=wp({sp:2.5,v0:.8,role:'boss',stride:.19});ok(Math.abs(b.ts*b.k*.8-2.5)<.05&&b.k>1&&b.k<=P.SPEED.kMax&&b.ts<=P.SPEED.max,'⑫ 발록: 배속×보폭키움×v0 = 속도',b);
 const c=wp({sp:2.5,v0:.55,role:'boss',stride:.13});ok(c.ts<=P.SPEED.max&&c.k<=P.SPEED.kMax&&c.ts*c.k*.55>=2.5*.85,'⑫ 아주 짧은 보폭도 85% 이상 덮음(상한 안)',c);
 const g=wp({sp:2.5,v0:.05,role:'boss',stride:.02,h:3});ok(g.k===1&&g.glide===true,'⑫ 보폭 거의 없는 몸(떠다님)은 다리 키움 없이 미끄러지기',g);
 const z=wp({sp:0,v0:1,role:'boss',stride:.2});ok(z.ts===1&&z.k===1,'⑫ 멈춤 1배',z);const n=wp({sp:NaN,v0:NaN});ok(n.ts===1&&n.k===1,'⑫ NaN 1배',n);}
 const wq=P.warpAngle;ok(typeof wq==='function'&&Math.abs(wq(.3,1.5)-.45)<1e-9&&wq(.3,1)===.3&&Math.abs(wq(3,2))<=Math.PI,'⑬ 다리 각 키움(각 × k, ±π 안)');
 const as=P.atkSpeed;ok(typeof as==='function','⑭ atkSpeed 있음');if(typeof as==='function'){
 ok(Math.abs(.45*.7/as(.45,.7,.16)-.16)<1e-6||as(.45,.7,.16)===P.SPEED.atkMax,'⑭ 영웅 공격 클립 타격 순간 = 적중 시각(.16초)',as(.45,.7,.16));
 ok(as(.1,.7,.16)>=1&&as(.99,3,.05)<=P.SPEED.atkMax&&as(NaN,.7,.16)===null,'⑭ 경계: 1배 아래로 안 느려짐·상한·값 없음 null');}}
// ⑩ 탑 파일 연결: 준비(prep)·사건(ev)·자리(place)·타격 맞춤(strike)·걷기(walk) 를 부르고, 스크립트 태그는 탑 파일 뒤, 워크플로 경로
{const T=fs.readFileSync(ROOT+'/r96/client-source/tower-full3d-r1487.js','utf8');
 for(const k of ['prep','ev','place','strike','walk'])ok(new RegExp('MO\\(\\)\\.'+k+'\\(').test(T)||new RegExp('\\bmo\\.'+k+'\\(').test(T),'⑩ 탑 파일이 '+k+' 부름');
 const H=fs.readFileSync(ROOT+'/r96/runtime-text/index.html','utf8');const i=H.indexOf('<script src="./tower-full3d-r1487.js"></script>'),j=H.indexOf('<script src="./tower-motion-r1503.js"></script>');ok(i>0&&j>i,'⑩ 스크립트 태그 탑 파일 뒤',[i,j]);
 const V=fs.readFileSync(ROOT+'/scripts/verify-r96-public.py','utf8');ok(V.includes("'tower-motion-r1503.js'"),'⑩ 공개 확인 목록');
 const Y=fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8');ok(Y.includes('r96/qa/r1503/r1503-cpu-check.cjs'),'⑩ pages.yml CPU 검사 줄');}
console.log(process.exitCode?'R1503 CPU 실패':'R1503 CPU 통과 '+n);
