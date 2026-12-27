// R3280 무한의 탑 완전 3D 에도 영물(동물 소환수) 열 종 — 계산 검사(Node, 그래픽 없음). node r96/qa/r3280/r3280-cpu-check.cjs
//  사용자 2026-12-27 "그러면 무한의 탑3d에도 나오게해". 조건은 탑 쿼터뷰와 같다: 해금 레벨, 직접 적중 7.77%, 재사용 7초, 잔상 셋 + 고유 스킬.
//  실제 GPU·사람 손 플레이는 여기서 보지 않는다.
'use strict';const fs=require('fs'),vm=require('vm'),path=require('path'),R=path.resolve(__dirname,'../..'),rd=p=>{try{return fs.readFileSync(path.join(R,p),'utf8');}catch(_){return '';}};
let n=0,bad=0;const T=(m,f)=>{let r=false,x;try{[r,x]=f();}catch(e){x=String(e.message||e).slice(0,160);}n++;if(!r)bad++;console.log((r?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x).slice(0,360)));};
const F='tower-beast-r3280.js',tower=rd('client-source/tower-full3d-r1487.js');
function load(extra={}){const w={console,setInterval:()=>0,setTimeout:()=>0,performance:{now:()=>0},location:{search:''},localStorage:{d:{},getItem(k){return this.d[k]??null;},setItem(k,v){this.d[k]=String(v);}},...extra};w.window=w;vm.createContext(w);for(const f of ['spirit-beast-passive.js',F]){const s=rd('client-source/'+f);if(s)vm.runInContext(s,w);}return w;}
const W=load(),M=W.__STORYWORLD_TOWER_BEAST_R3280__,P=W.SpiritBeastPassive,HEROES=Object.keys(P.catalog);
T('파일이 있고 셈과 붙이는 문을 내보낸다',()=>[!!(M&&M.sim&&M.mount&&M.on())]);
// 가짜 탑: 영웅 (0,4) 이 북쪽(-z)의 보스 (0,0) 를 본다
function world(o={}){const H={x:0,z:4,yaw:0,gy:0,dead:false,...o.hero},B={x:0,z:0,r:1.15,dead:false,...o.boss},log=[],cues=[],calls=[];let k=0;const st={hero:o.id||'hwando',ok:true,ready:true,roll:0,slow:0,heal:0};
 const S=M.sim({hero:()=>H,boss:()=>B,heroId:()=>st.hero,eligible:()=>st.ok,ready:()=>st.ready,want:id=>calls.push(id),rnd:()=>{k++;return st.roll;},base:()=>.01,ray:o.ray||((x,z,a,len)=>len),hurt:(v,big)=>{if(!B.dead)log.push({t:S.clock(),v,big});},slow:t=>{st.slow=Math.max(st.slow,t);},heal:s=>{st.heal+=s;},cue:(h,p)=>cues.push(p)});
 return{H,B,S,log,cues,calls,st,rolls:()=>k,run(t,dt=1/60,each){for(let i=0;i<Math.round(t/dt);i++){S.step(dt);each&&each();}}};}
const sum=L=>L.reduce((a,h)=>a+h.v,0);

// ── ① 언제 나오나 ──
T('① 규칙 숫자는 본편 파일 하나에서 온다(7.77%·7초·잔상 셋 20%씩·고유 스킬 40%)',()=>{const r=P.rule;return[!!r&&r.CHANCE===.0777&&r.COOLDOWN===7&&r.VOLLEY.length===3&&r.SHOT_SHARE===.2&&Math.abs(r.FINISH_SHARE-.4)<1e-9&&!/0\.?0?777|\.0777/.test(rd('client-source/'+F)),r];});
T('① 확률 경계: .0776 이면 나오고 .0777 이면 안 나온다',()=>{const a=world(),b=world();a.st.roll=.0776;b.st.roll=.0777;a.S.hit(1);b.S.hit(1);return[!!a.S.body()&&!b.S.body()];});
T('① 한 번의 공격(같은 번호)은 여러 발이 맞아도 한 번만 뽑는다',()=>{const w=world();w.st.roll=.9;for(let i=0;i<5;i++)w.S.hit(7);const a=w.rolls();w.S.hit(8);return[a===1&&w.rolls()===2,[a,w.rolls()]];});
T('① 공격 번호가 없으면(영물·이어지는 피해) 뽑지 않는다',()=>{const w=world();w.S.hit(null);w.S.hit(undefined);return[w.rolls()===0&&!w.S.body()];});
T('① 해금 전이면 뽑지 않는다',()=>{const w=world();w.st.ok=false;w.S.hit(1);return[w.rolls()===0&&!w.S.body()];});
T('① 모델이 아직이면 뽑지 않고 받기를 부탁한다(보이지 않는 피해 없음)',()=>{const w=world();w.st.ready=false;w.S.hit(1);return[w.rolls()===0&&!w.S.body()&&w.calls[0]==='goshawk',w.calls];});
T('① 해금 레벨 경계는 본편 판정을 그대로: 생존 29 안 됨·30 됨, 기억사수 76 안 됨·77 됨, 이야기 76 안 됨·77 됨',()=>{const at=(hero,mode,lv)=>{const w=load({player:{hero,hp:10,level:lv},__STORYWORLD_SKILL_UNLOCK_R1275__:{mode:()=>mode,at:(k,m)=>m==='survival'?30:77},__STORYWORLD_SURVIVAL_R600__:{runLevel:()=>lv,inRun:()=>mode==='survival'}});return!!w.SpiritBeastPassive.eligibleId();};
 const a=[at('hwando','survival',29),at('hwando','survival',30),at('gunner','survival',76),at('gunner','survival',77),at('hwando','story',76),at('hwando','story',77)];return[a.join()==='false,true,false,true,false,true'&&/eligibleId/.test(rd('client-source/'+F)+tower),a];});
T('① 한 번에 하나, 부른 뒤 7초가 지나야 다시(머무는 동안도 새로 안 나옴)',()=>{const w=world();w.S.hit(1);const a=w.S.body();w.run(3);w.S.hit(2);const same=w.S.body()===a;w.run(3.5);w.S.hit(3);const mid=w.S.stats().spawns;w.run(.6);w.S.hit(4);return[same&&mid===1&&w.S.stats().spawns===2,[mid,w.S.stats()]];});

// ── ② 무엇을 하나 ──
for(const id of HEROES)T('② '+P.catalog[id].name+': 곁에 나타나 보스 곁으로 가서 잔상 셋 뒤 고유 스킬, 피해 합 = 기본 한 대 × 힘 × 직격',()=>{const w=world({id}),c=P.catalog[id],fi=P.finishers[c.id];w.S.hit(1);const b=w.S.body(),near0=Math.hypot(b.x-w.H.x,b.y-w.H.z);let field=99;w.run(7.6,1/60,()=>{const q=w.S.body();if(q&&q.field)field=Math.min(field,Math.hypot(q.x-w.B.x,q.y-w.B.z));});
 const want=.01*c.power*c.core,s=w.S.stats();return[b.id===c.id&&near0<1.8&&field<3.2&&s.launches===3&&s.finishers===1&&w.log.length===3+fi.pulses&&Math.abs(sum(w.log)-want)<want*.001&&!w.S.body(),[+near0.toFixed(2),+field.toFixed(2),s,w.log.map(h=>+h.t.toFixed(2)),sum(w.log)/want]];});
T('② 시간표가 본편과 같다: 첫 잔상 .85초 뒤, 고유 스킬 5.3초 뒤, 8초 안에 사라짐',()=>{const w=world({id:'slayer'});w.S.hit(1);let gone=0;w.run(8,1/60,()=>{if(!gone&&!w.S.body())gone=w.S.clock();});const t=w.log.map(h=>h.t);return[t[0]>.85&&t[0]<1.6&&t[3]>5.3&&t[3]<6.6&&gone>5.8&&gone<8,[t,gone]];});
T('② 프레임이 느려도(초당 15장·120장) 피해 합과 횟수가 같다',()=>{const g=dt=>{const w=world({id:'gunner'});w.S.hit(1);w.run(8,dt);return[w.log.length,+sum(w.log).toFixed(6)];},a=g(1/15),b=g(1/120);return[a.join()===b.join()&&a[0]===6,[a,b]];});
T('② 토끼는 보스를 잠시 늦추고(마무리 2초), 양은 영웅을 최대 체력의 2.5% 안에서 회복한다',()=>{const a=world({id:'seoha'}),b=world({id:'michaela'}),c=world();for(const w of [a,b,c]){w.S.hit(1);w.run(8);}return[a.st.slow===2&&Math.abs(b.st.heal-1)<1e-6&&c.st.slow===0&&c.st.heal===0,[a.st.slow,b.st.heal]];});
T('② 소리: 잔상마다 한 번·고유 스킬 한 번, 맞을 때마다 한 번',()=>{const w=world({id:'slayer'});w.S.hit(1);w.run(8);const f=k=>w.cues.filter(x=>x===k).length;return[f('launch')===4&&f('hit')===w.log.length,w.cues];});
T('② 보스가 걸어가도 따라붙고, 갑자기 뛰면 다시 순간이동한다',()=>{const w=world({id:'neon'});w.S.hit(1);w.run(1.2);const n0=w.S.stats().blinks;let far=0;w.run(1,1/60,()=>{w.B.x+=.03;far=Math.max(far,Math.hypot(w.S.body().x-w.B.x,w.S.body().y-w.B.z));});w.B.x=-7;w.run(.5);const d=Math.hypot(w.S.body().x+7,w.S.body().y);return[far<4&&d<4&&w.S.stats().blinks>n0,[far,d]];});

// ── ③ 자리 ──
T('③ 벽 안에 서지 않는다: 벽까지의 거리보다 멀리 나가지 않음',()=>{const wall=-1.9,w=world({id:'lauren',boss:{x:0,z:0},ray:(x,z,a,len)=>{const dx=-Math.sin(a);/* x=wall 과 x=-wall 의 두 벽 */const t=dx<-1e-6?(wall-x)/dx:dx>1e-6?(-wall-x)/dx:len;return Math.max(0,Math.min(len,t));}});w.S.hit(1);let m=0,s=0;w.run(8,1/60,()=>{const b=w.S.body();if(b){m=Math.max(m,Math.abs(b.x));s++;}});return[s>200&&m<1.9,[m,s]];});
T('③ 모든 자리·값이 유한하고, 보스와 겹쳐 서거나 거리 0 이어도 버틴다',()=>{let good=true;for(const id of HEROES){const w=world({id,hero:{x:0,z:0}});w.S.hit(1);w.run(8,1/30,()=>{for(const v of w.S.visuals())if(![v.x,v.y,v.lift,v.dx,v.dy,v.age].every(Number.isFinite)||v.lift<-1e-9)good=false;});if(w.log.length<4)good=false;}return[good];});

// ── ④ 끊길 때 ──
T('④ 보스가 죽으면 더 때리지 않고 영웅 곁으로 돌아가 사라진다',()=>{const w=world();w.S.hit(1);w.run(1.5);const k=w.log.length;w.B.dead=true;let end=null;w.run(1.5,1/60,()=>{const b=w.S.body();if(b)end=Math.hypot(b.x-w.H.x,b.y-w.H.z);});w.run(6);return[w.log.length===k&&end<1.8&&!w.S.body(),[k,w.log.length,end]];});
T('④ 죽은 보스를 때린 공격으로는 나오지 않는다',()=>{const w=world({boss:{dead:true}});w.S.hit(1);return[!w.S.body()];});
T('④ 영웅이 쓰러지면 사라지고, clear 는 모두 비운다',()=>{const a=world(),b=world();a.S.hit(1);b.S.hit(1);a.run(1);b.run(1);a.H.dead=true;a.run(.05);b.S.clear();return[!a.S.visuals().length&&!b.S.visuals().length];});
T('④ 시간이 흐르지 않으면(일시정지) 아무것도 나아가지 않는다',()=>{const w=world();w.S.hit(1);w.run(1);const a=JSON.stringify([w.S.clock(),w.S.body().x,w.log.length]);for(let i=0;i<30;i++){w.S.step(0);w.S.step(NaN);}return[a===JSON.stringify([w.S.clock(),w.S.body().x,w.log.length])];});
T('④ 끄면 나오지 않고, 끈 값이 남는다',()=>{const w=world();M.set(false);w.S.hit(1);const off=!w.S.body()&&M.on()===false&&W.localStorage.getItem('storyworld.r3280.towerBeast')==='off';M.set(true);w.S.hit(2);return[off&&!!w.S.body()];});
T('④ 피해를 주는 중에 다시 불려도 스스로를 부르지 않는다',()=>{let S;const w=world();S=w.S;const L=w.log.push.bind(w.log);w.log.push=h=>{S.hit('again'+w.log.length);return L(h);};w.S.hit(1);w.run(8);return[w.S.stats().spawns===1&&w.rolls()===1,w.rolls()];});

// ── ⑤ 진하기 ──
T('⑤ 적중 그림은 첫 .1초 .6 이하, 그 뒤 .34 이하(R1369), 끝은 0',()=>{const q=M.pure.burst;let a=0,b=0;for(const fi of [false,true])for(let t=0;t<.6;t+=.01){const v=q({age:t,finisher:fi});if(t<.1)a=Math.max(a,v.a);else b=Math.max(b,v.a);}return[a>.4&&a<=.6&&b>.15&&b<=.34&&q({age:.6,finisher:true}).a<=.001&&q({age:NaN}).a===0,[a,b]];});

// ── ⑥ 탑에 이어졌나 ──
T('⑥ 탑: 영웅의 직접 공격만 뽑고 영물 피해는 뽑지 않으며, 영물 피해도 초당 상한(dpsTake)을 거친다',()=>{const f=/function hurtBoss\([^]*?\n/.exec(tower)?.[0]||'';return[/dpsTake/.test(tower)&&/R\.bst/.test(tower)&&/BEAST/.test(tower),f.slice(0,160)];});
T('⑥ 탑: 세우기·한 걸음·그리기·치우기에 모두 이어짐',()=>[['mountBeast(','R.bst&&R.bst.step(','R.bst&&R.bst.draw(','R.bst.dispose()'].every(s=>tower.includes(s))]);
T('⑥ 화면·공개 점검·목록·CI 에 모두 들어감',()=>{const a=[rd('runtime-text/index.html').includes('./'+F),rd('../scripts/verify-r96-public.py').includes(F),rd('runtime-manifest.json').includes(F),rd('runtime-inputs.json').includes(F),rd('../.github/workflows/pages.yml').includes('r3280-cpu-check')];return[a.every(Boolean),a];});
console.log(JSON.stringify({total:n,failed:bad}));process.exit(bad?1:0);
