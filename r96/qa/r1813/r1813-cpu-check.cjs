// R1813 무한의 탑 완전 3D 의 슬레이어 R '사방 검기 3연속'·W '7초 피의 검기' — 계산 검사(Node, 그래픽 없음).
//  사용자 2026-12-24: 슬레이어 R 은 "검을 회전하면서 휘두르면 모든방향으로 q스킬 + 피의검기가 3번연속", W 는 "7초간 공격모션에 맞게 피의검기". 본편(R1812)에만 들어가 탑에는 옛 피 십자가가 남아 있었다.
//  개선 전 실측(헤드리스, qa/r1813/tower-film.mjs): 탑 R = W 몸짓('지면 파동' 사건) + 피 십자가 한 장(slCross), 피해 한 번(누르자마자), 정면 100° 만.
//  판정·때·자리·겹침·알파와 탑 파일 연결을 본다. 실제 GPU·사람 손 플레이는 미검증.
const fs=require('fs'),vm=require('vm'),path=require('path');const ROOT=path.resolve(__dirname,'../..'),rd=p=>fs.existsSync(path.join(ROOT,p))?fs.readFileSync(path.join(ROOT,p),'utf8'):'';
const only=process.argv[2]?new RegExp(process.argv[2]):null;let n=0,bad=0;const ok=(m,c,x)=>{if(only&&!only.test(m))return;n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x).slice(0,420)));};
const F='tower-slayer-r1813.js',TF='tower-full3d-r1487.js',src=rd('client-source/'+F),tower=rd('client-source/'+TF),TAU=Math.PI*2;
const load=(files,extra={})=>{const w={console,Math,Date,JSON,Object,Number,String,Array,Map,Set,WeakMap,WeakSet,Float32Array,Uint16Array,Error,localStorage:{d:{},getItem(k){return this.d[k]??null;},setItem(k,v){this.d[k]=String(v);}},...extra};w.window=w;for(const f of files){const s=rd('client-source/'+f);if(s)vm.runInNewContext(s,w);}return w;};
const M=load([F]).__STORYWORLD_TOWER_SLAYER_R1813__||null;ok('파일이 있고 API 를 내보낸다',!!(M&&M.pure&&M.sim&&M.mount&&M.rule));
if(!M){/* 아직 없음: 아래 줄도 모두 실패로 센다(개선 전 실행 기록용) */const stub=()=>{throw Error('no module');};var rule={r:{at:[],dirs:0},w:{}},pure=new Proxy({},{get:()=>stub}),mk=stub;}else{var rule=M.rule,pure=M.pure,mk=M.sim;}
const T=(m,f)=>{let r=false,x;try{[r,x]=f();}catch(e){x=String(e.message||e).slice(0,160);}ok(m,r,x);};
// 가짜 탑: 영웅 (0,0) 북쪽(-z)을 봄, 보스는 자리·반지름만
function world(o={}){const H={x:0,z:0,yaw:0,gy:0,dead:false,...o.hero},B={x:0,z:-4.8,r:1.15,dead:false,...o.boss},log=[],shakes=[];const env={hero:()=>H,boss:()=>B,hurt:(kind,i,last)=>{log.push({t:+S.clock().toFixed(4),kind,i,last:!!last,r:S.volleys().map(v=>v.r)});},ray:o.ray||((x,z,a,len)=>len),shake:v=>shakes.push(v),ground:()=>0};const S=mk(env);return{H,B,S,log,shakes,env,run(sec,dt=1/60,each){for(let t=0;t<sec-1e-9;t+=dt){S.step(dt);each&&each();}}};}

// ── ① 몸동작 ──
{const w=load(['tower-motion-r1503.js','hero-tower-r1600.js']),TW=w.__STORYWORLD_HERO_TOWER_R1600__,MO=w.__STORYWORLD_TOWER_MOTION_R1503__;
 T('① 새 몸: 탑의 새 사건 whirl 이 세 바퀴 회전 동작(R)으로 이어진다',()=>{const s=TW.pure.signal(TW.pure.memory(),'whirl');return[s&&s.name==='R',s];});
 T('① 회귀: 다른 사건은 그대로(지면 파동 W·회전 베기 Q·EGO 해방 R·돌진 E)',()=>{const g=k=>TW.pure.signal(TW.pure.memory(),k).name;return[g('wave')==='W'&&g('spin')==='Q'&&g('ego')==='R'&&g('dash')==='E'&&g('q')==='Q'];});
 const tw=t=>MO.pure.overlay('hero','whirl',t,{kind:'melee'});
 T('① 옛 몸: 겹침 자세도 세 바퀴(3×360°)를 돌고, 도는 내내 한쪽으로만 돈다',()=>{let p=0,mono=true,top=0;for(let t=0;t<=1.3;t+=.005){const q=tw(t).twist;if(q===0&&p>1)break;if(q<p-1e-9)mono=false;p=q;top=Math.max(top,q);}return[mono&&Math.abs(top-3*TAU)<.25,[mono,top/TAU]];});
 T('① 옛 몸: 검기가 나가는 세 순간에 몸이 정면(±25°)을 지난다',()=>{const a=rule.r.at.map(t=>{const q=(tw(t).twist%TAU)*180/Math.PI;return Math.min(q,360-q);});return[a.length===3&&a.every(v=>v<25),a];});
 T('① 경계: 옛 몸 자세는 끝나면 0 으로 돌아가고 NaN·음수 시각에도 유한하다',()=>{const z=q=>Object.values(q).every(v=>v===0);return[z(tw(1.6))&&z(tw(-1))&&z(tw(NaN))&&Object.values(tw(.5)).every(Number.isFinite)];});}

// ── ② 세 번, 모든 방향 ──
T('② 검기가 나가는 때가 본편 R1812 와 같다(같은 동작이라 칼끝이 정면을 지나는 때도 같다)',()=>{const m=/r:Object\.freeze\(\{at:Object\.freeze\(\[([^\]]+)\]/.exec(rd('client-source/slayer-waves-r1812.js'));return[m&&m[1].split(',').map(Number).join()===rule.r.at.join(),[m&&m[1],rule.r.at]];});
T('② R 한 번에 파동 세 번, 저마다 제때(±1프레임)',()=>{const w=world(),born=[];w.S.cast();let k=0;w.run(1.4,1/60,()=>{const c=w.S.stats().volleys;while(k<c){born.push(w.S.clock());k++;}});return[born.length===3&&born.every((t,i)=>t>=rule.r.at[i]-1e-6&&t<=rule.r.at[i]+1/60+1e-6),born];});
T('② 파동마다 피의 검기 8(45°씩) + 굵은 적혈 회오리 4(90°씩, 검기 사이 한가운데), 세 번을 합치면 회오리도 열두 방향',()=>{const w=world(),all=new Map();w.S.cast();w.run(1.05,1/60,()=>{for(const v of w.S.volleys())all.set(v.i,v);});const deg=x=>+((((x%TAU)+TAU)%TAU)*180/Math.PI).toFixed(2),gaps=a=>a.map((q,i)=>+((a[(i+1)%a.length]-q+360)%360).toFixed(2));const o=[...all.values()].map(v=>{const r=k=>v.shots.filter(s=>s.kind===k).map(s=>deg(s.angle)).sort((a,b)=>a-b),W=r('wave'),R=r('tornado');return[gaps(W),gaps(R),Math.min(...R.flatMap(a=>W.map(b=>Math.abs((a-b+540)%360-180))))];}),ways=new Set([...all.values()].flatMap(v=>v.shots.filter(s=>s.kind==='tornado').map(s=>Math.round(deg(s.angle)*10)%3600)));return[o.length===3&&o.every(([a,b,c])=>a.length===8&&b.length===4&&a.every(g=>Math.abs(g-45)<.05)&&b.every(g=>Math.abs(g-90)<.05)&&Math.abs(c-22.5)<.05)&&ways.size===12,[o[0],ways.size]];});
T('② 둘째 파동은 첫째 사이로 나간다(손그림의 엇갈린 겹)',()=>{const a=i=>pure.shotsOf(i,0).filter(s=>s.kind==='wave').map(s=>s.angle)[0]*180/Math.PI;return[Math.abs(Math.abs(a(1)-a(0))%45-22.5)<.01&&Math.abs(Math.abs(a(2)-a(0))%45)<.01,[a(0),a(1),a(2)]];});
T('② 첫 파동의 한 갈래는 누른 순간 보던 쪽으로 정확히 나간다',()=>{const w=world({hero:{yaw:1.1}});w.S.cast();w.run(.36);return[w.S.volleys()[0].shots.some(s=>s.kind==='wave'&&Math.abs(Math.atan2(Math.sin(s.angle-1.1),Math.cos(s.angle-1.1)))<1e-6)];});
T('② 파동은 저마다 태어난 순간의 영웅 자리에서 퍼지고 그 뒤 영웅을 따라다니지 않는다',()=>{const w=world();w.S.cast();w.run(.36);w.H.x=3;w.run(.36);const v=w.S.volleys();return[v.length===2&&v[0].x===0&&v[1].x===3,v.map(q=>q.x)];});

// ── ③ 판정 ──
const hitsAt=(boss,hero)=>{const w=world({boss,hero});w.S.cast();w.run(2.4);return w.log.filter(h=>h.kind==='r');};
T('③ 사거리 안 보스는 세 번 맞는다(정면·뒤·옆 모두)',()=>{const a=[0,90,180,270,37].map(d=>hitsAt({x:4.5*Math.sin(d*Math.PI/180),z:-4.5*Math.cos(d*Math.PI/180)}).length);return[a.every(v=>v===3),a];});
T('③ 경계: 보스 몸이 6m 안쪽이면 3번, 바깥이면 0번(탑 표의 사거리 6m 그대로)',()=>{const a=hitsAt({x:0,z:-(5.95+1.15)}).length,b=hitsAt({x:0,z:-(6.05+1.15)}).length;const m=/r:fz\(\{name:'지면 파동',cd:12,dmg:\.05,range:6/.test(tower);return[a===3&&b===0&&m&&rule.r.reach===6,[a,b,m]];});
T('③ 경계: 보스와 붙어 있어도(거리 0) 파동마다 한 번씩만 맞는다',()=>{const a=hitsAt({x:0,z:0}).length,b=hitsAt({x:.4,z:-1.2}).length;return[a===3&&b===3,[a,b]];});
T('③ 맞는 순간은 검기 앞날이 보스 몸에 닿는 순간이다(한 프레임 안)',()=>{const w=world({boss:{x:0,z:-5.2}});w.S.cast();const o=[];let p=0;w.run(1.9,1/60,()=>{for(const h of w.log.slice(p)){const v=w.S.volleys().find(q=>q.i===h.i);o.push([h.i,+v.r.toFixed(3),+(5.2-1.15).toFixed(3),+v.r0.toFixed(3)]);}p=w.log.length;});return[o.length===3&&o.every(q=>q[1]>=q[2]&&q[3]<=q[2]+1e-9),o];});
T('③ 멀수록 늦게 맞는다',()=>{const a=hitsAt({x:0,z:-2})[0].t,b=hitsAt({x:0,z:-6.5})[0].t;return[b-a>.1,[a,b]];});
T('③ 회귀: 지나간 파동 자리에 뒤늦게 들어온 보스는 그 파동에 맞지 않는다',()=>{const w=world({boss:{x:0,z:-30}});w.S.cast();w.run(.32+.46);const v=w.S.volleys()[0].r;w.B.z=-1.3;w.run(.02);return[v>4.6&&w.log.filter(h=>h.i===0).length===0,[v,w.log]];});
T('③ 죽은 보스는 때리지 않고, 첫 방에 죽으면 나머지는 그림만 지나간다',()=>{const w=world();w.S.cast();w.run(2.2,1/60,()=>{if(w.log.length)w.B.dead=true;});return[w.log.length===1&&w.S.stats().volleys===3,w.log.length];});
T('③ 마지막 방에만 큰 타격 표시(보스가 움찔하던 옛 R 의 몫)',()=>{const a=hitsAt({x:0,z:-4}).map(h=>h.last);return[a.join()==='false,false,true',a];});
T('③ 총 피해: 어느 난이도에서도 옛 R 한 방과 같다(초당 상한 6% 안에서 셋으로 나눔)',()=>{const num=k=>+new RegExp(k).exec(tower)[1],ease=num('EASE3D=fz\\(\\{boss:[\\d.]+,hero:([\\d.]+)'),cap=num('BOSS_DPS=\\{cap:([\\d.]+)');const o=[1.25,1,.85,.7].map(df=>{const scale=ease*df,old=Math.min(.05*scale,cap),one=pure.share(.05,scale,cap)*scale;return[+(one*3).toFixed(6),+old.toFixed(6)];});return[o.every(([a,b])=>Math.abs(a-b)<1e-9),o];});
T('③ 경계: 상한보다 작은 피해는 그대로 셋으로 나누고, 0·NaN 은 0',()=>[Math.abs(pure.share(.006,2.5,.06)*3-.006)<1e-12&&pure.share(0,2.5,.06)===0&&pure.share(NaN,2.5,.06)===0&&pure.share(.05,0,.06)===0]);

// ── ④ 중단·시간 ──
T('④ 영웅이 쓰러지면 남은 파동은 나오지 않는다',()=>{const w=world();w.S.cast();w.run(.4);w.H.dead=true;w.run(1.5);return[w.S.stats().volleys===1&&w.S.volleys().length===0,w.S.stats()];});
T('④ 나가기·다시 들어오기: clear 뒤에는 피해도 그림도 남지 않는다',()=>{const w=world();w.S.cast();w.S.dash();w.run(.34);w.S.clear();w.run(2);return[w.log.length===0&&w.S.volleys().length===0&&w.S.stats().volleys===1&&w.S.left()===0,[w.log,w.S.stats()]];});
T('④ 일시정지: 시간이 안 흐르면 아무 일도 없다(벽시계 타이머를 쓰지 않는다)',()=>{const w=world();w.S.cast();w.run(.1);const a=w.S.clock();for(let i=0;i<50;i++)w.S.step(0);return[w.S.clock()===a&&w.S.stats().volleys===0&&!/setTimeout|setInterval|performance\.now|Date\.now/.test(src)];});
T('④ 느린 기기(한 걸음 .05초)에서도 파동 세 번·피해 세 번',()=>{const w=world();w.S.cast();w.run(2.4,.05);return[w.S.stats().volleys===3&&w.log.length===3,[w.S.stats(),w.log.length]];});
T('④ 겹쳐 눌러도(재사용 대기 0 시험) 시전마다 파동 세 번',()=>{const w=world();w.S.cast();w.run(.5);w.S.cast();w.run(2);return[w.S.stats().volleys===6&&w.log.length===6,[w.S.stats(),w.log.length]];});
T('④ 죽은 영웅은 시전하지 못한다',()=>{const w=world({hero:{dead:true}});return[w.S.cast()===false&&w.S.dash()===false];});

// ── ⑤ W: 7초 동안 벨 때마다 검기 하나 ──
const swing=(w,o)=>w.S.swing({yaw:w.H.yaw,tilt:.3,flip:false,...o});
T('⑤ W 를 쓰지 않았으면 기본 공격에 검기가 없다',()=>{const w=world();return[swing(w)===false&&w.S.blades().length===0];});
T('⑤ W 뒤 7초: 6.9초 벤 것까지 나가고 7.05초에는 안 나간다',()=>{const w=world();w.S.dash();w.run(6.9);const a=swing(w);w.run(.15);return[rule.w.time===7&&a===true&&swing(w)===false,[a,w.S.left()]];});
T('⑤ 다시 쓰면 7초가 처음부터 다시 간다(더하지 않는다)',()=>{const w=world();w.S.dash();w.run(5);w.S.dash();return[Math.abs(w.S.left()-7)<1e-9,w.S.left()];});
T('⑤ 벨 때마다 하나, 보던 쪽으로, 그 획의 기울기 그대로',()=>{const w=world({hero:{yaw:.8}});w.S.dash();swing(w,{tilt:-.7,flip:true});w.run(.05);const b=w.S.blades();return[b.length===1&&Math.abs(b[0].angle-.8)<1e-9&&b[0].tilt===-.7&&b[0].flip===true,b[0]];});
const bladeHit=(z,x=0)=>{const w=world({boss:{x,z}});w.S.dash();swing(w);w.run(1);return w.log.filter(h=>h.kind==='w').length;};
T('⑤ 관통 6.5m: 안쪽 보스는 한 번만 맞고, 바깥·옆으로 비낀 보스는 안 맞는다',()=>{const a=bladeHit(-3),b=bladeHit(-(6.4+1.15)),c=bladeHit(-(6.9+1.15)),d=bladeHit(-3,1.15+rule.w.half+.1),e=bladeHit(2.5);return[rule.w.reach===6.5&&a===1&&b===1&&c===0&&d===0&&e===0,[a,b,c,d,e]];});
T('⑤ 피해는 그 획 피해의 .45배(본편과 같은 배수)',()=>{const m=/w:Object\.freeze\(\{time:7,reach:6\.5,life:\.46,tail:\.12,mult:([\d.]+)/.exec(rd('client-source/slayer-waves-r1812.js'));return[m&&+m[1]===rule.w.mult&&rule.w.mult===.45,[m&&m[1],rule.w.mult]];});
T('⑤ 벽·기둥에 막히면 그 앞에서 멈추고 뒤의 보스를 맞히지 않는다',()=>{const w=world({boss:{x:0,z:-5},ray:(x,z,a,l)=>Math.min(l,2)});w.S.dash();swing(w);w.run(1);return[w.log.length===0];});
T('⑤ 아주 빨리 베어도 떠 있는 검기 수가 상한을 넘지 않는다',()=>{const w=world();w.S.dash();let top=0;for(let i=0;i<60;i++){swing(w);w.S.step(.005);top=Math.max(top,w.S.blades().length);}return[top>0&&top<=rule.w.cap,top];});

// ── ⑥ 그림 자리(칠할 판의 네 귀) ──
const cam=(yaw=0,o={})=>{const d=o.dist||4.2,h=o.h||2.6;return{x:Math.sin(yaw)*d,y:h,z:Math.cos(yaw)*d,yaw,pitch:-.28};};
const corners=q=>[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>[0,1,2].map(k=>q.c[k]+q.u[k]*a+q.v[k]*b)),len=v=>Math.hypot(...v);
const frames=(w,c,f)=>{w.S.cast();w.run(2.2,1/60,()=>f(w.S.quads(c)));};
T('⑥ 판마다 값이 유한하고 불투명도는 시전 상한 .666 안, 칸 번호는 시트 안',()=>{const w=world();w.S.dash();let bad=0,n=0,top=0;frames(w,cam(),L=>{for(const q of L){n++;top=Math.max(top,q.a);if(![...q.c,...q.u,...q.v,q.a].every(Number.isFinite)||q.a<0||q.f<0||q.f>=M.sheets[q.s].frames||!Number.isInteger(q.f))bad++;}});return[n>800&&!bad&&top<=.666&&top>.6,[n,bad,top]];});
T('⑥ 바닥 밑으로 꺼지지 않는다(검기·회오리 네 귀가 바닥 위)',()=>{let lo=9;for(const y of [0,1,2.5,4]){const w=world();frames(w,cam(y),L=>{for(const q of L)if(q.k==='wave'||q.k==='tornado')for(const p of corners(q))lo=Math.min(lo,p[1]);});}return[lo>=0&&lo<.6,lo];});
T('⑥ 검기는 어느 방향이든 화면에서 날로 서지 않는다(판이 시점을 25° 넘게 마주 본다)',()=>{let lo=90,at=null;const w=world(),c=cam(.4);frames(w,c,L=>{for(const q of L){if(q.k!=='wave'||q.a<.1)continue;const zz=-(q.c[0]-c.x)*Math.sin(c.yaw)-(q.c[2]-c.z)*Math.cos(c.yaw),lat=Math.abs((q.c[0]-c.x)*Math.cos(c.yaw)-(q.c[2]-c.z)*Math.sin(c.yaw));if(lat>zz*1.25)continue;/* 화면 밖(가로 시야 70°×16:9 의 반각 탄젠트 1.24) */const u=q.u,v=q.v,nn=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],e=[c.x-q.c[0],c.y-q.c[1],c.z-q.c[2]],k=Math.asin(Math.abs(nn[0]*e[0]+nn[1]*e[1]+nn[2]*e[2])/(len(nn)*len(e)))*180/Math.PI;if(k<lo){lo=k;at=[q.angle,q.r];}}});return[lo>25&&lo<90,[lo,at]];});
T('⑥ 끊어진 호: 이웃 검기 사이가 날 길이의 4분의 1 넘게 빈다(2.7m 밖 모든 거리)',()=>{let lo=9;const w=world();frames(w,cam(),L=>{for(const q of L)if(q.k==='wave'&&q.r>=2.7)lo=Math.min(lo,(2*q.r*Math.sin(Math.PI/8)-len(q.v)*M.sheets[q.s].ink)/(len(q.v)*M.sheets[q.s].ink));});return[lo>.25&&lo<4,lo];});
T('⑥ 앞날 자리 = 판정 거리(그림이 닿을 때 맞는다)',()=>{let e=0,n=0;const w=world();frames(w,cam(),L=>{for(const q of L)if(q.k==='wave'){const p=q.front;e=Math.max(e,Math.abs(Math.hypot(p[0]-q.ox,p[2]-q.oz)-q.r));n++;}});return[n>100&&e<.02,[n,e]];});
T('⑥ 몸이 보인다: 1.8m 안에서는 검기·회오리가 .25 아래, 영웅 앞을 가리는 판은 어디서든 .3 아래',()=>{let near=0,cover=0,n=0;const w=world(),c=cam();frames(w,c,L=>{for(const q of L){if(q.k==='wave'||q.k==='tornado'){if(q.r<1.8)near=Math.max(near,q.a);if(q.over>.4){cover=Math.max(cover,q.a);n++;}}}});return[near<=.25&&near>0&&n>0&&cover<=.3+1e-9,[near,cover,n]];});
T('⑥ 카메라 바로 앞(1.5m 안)을 지나는 판은 사라진다',()=>{let top=0,n=0;const w=world(),c=cam(0,{dist:3});frames(w,c,L=>{for(const q of L){const d=Math.hypot(q.c[0]-c.x,q.c[1]-c.y,q.c[2]-c.z);if(d<1.5){n++;top=Math.max(top,q.a);}}});return[top===0,[n,top]];});
T('⑥ 먼 판부터 칠한다(겹친 반투명 차례)',()=>{const w=world(),c=cam();let bad=0,n=0;frames(w,c,L=>{let p=1e9;for(const q of L){const d=Math.hypot(q.c[0]-c.x,q.c[1]-c.y,q.c[2]-c.z);if(d>p+1e-6)bad++;p=d;n++;}});return[n>0&&!bad,[n,bad]];});
T('⑥ 셋째 파동이 가장 크다',()=>{const big=[0,0,0];const w=world();frames(w,cam(),L=>{for(const q of L)if(q.k==='wave')big[q.i]=Math.max(big[q.i],len(q.v));});return[big[2]>big[0]*1.08&&Math.abs(big[0]-big[1])<.05,big];});
T('⑥ 벽에 닿은 갈래는 그 자리에서 .2초 안에 사라지고 다른 갈래는 끝까지 간다',()=>{const w=world({ray:(x,z,a,l)=>Math.abs(Math.sin(a))<.01&&Math.cos(a)>0?Math.min(l,2.4):l});let far=0,stop=0,late=0;w.S.cast();w.run(.95,1/60,()=>{for(const q of w.S.quads(cam()))if(q.k==='wave'&&q.i===0){const n=Math.abs(Math.sin(q.angle))<.01&&Math.cos(q.angle)>0;if(n){stop=Math.max(stop,q.r);if(q.a>0)late=w.S.clock();}else far=Math.max(far,q.r);}});return[stop<=2.4+1e-6&&far>5.5&&late>0&&late<.32+.5,[stop,far,late]];});

// W 검기·발밑 피 고리·바닥 빛(촬영에서 W 를 그리는 줄의 오류를 위 검사들이 못 잡아 더함)
const wSwing=(w,tilt=-.7)=>w.S.swing({yaw:w.H.yaw,tilt,arg:.03});
T('⑥ W 검기: 나는 동안 매 프레임 판 하나, 앞날 자리 = 판정 거리, 멀수록 커진다',()=>{const w=world({boss:{x:0,z:-40}});w.S.dash();w.run(.2);wSwing(w);let n=0,miss=0,e=0;const big=[];w.run(rule.w.life-.02,1/60,()=>{const L=w.S.quads(cam()).filter(q=>q.k==='blade');n++;if(L.length!==1){miss++;return;}const q=L[0];e=Math.max(e,Math.abs(Math.hypot(q.front[0]-q.ox,q.front[2]-q.oz)-q.r));big.push(len(q.v));});return[n>15&&!miss&&e<.02&&big.every((v,i)=>!i||v>=big[i-1]-1e-9)&&big[big.length-1]>big[0]*1.15&&big[big.length-1]<4.6,[n,miss,e,big[0],big[big.length-1]]];});
T('⑥ W 검기는 그 획의 기울기대로 선다(오른쪽이 높은 획은 오른쪽 귀가 높다)',()=>{const up=t=>{const w=world({boss:{x:0,z:-40}});w.S.dash();w.run(.1);wSwing(w,t);w.run(.12);const q=w.S.quads(cam()).find(q=>q.k==='blade'),P=corners(q).sort((a,b)=>a[0]-b[0]);return(P[2][1]+P[3][1]-P[0][1]-P[1][1])/2;};const a=up(.6),b=up(-.6);return[a>.5&&b<-.5,[a,b]];});
T('⑥ R 세 파동·W 검기·W 시전·피 고리가 한꺼번에 떠도 오류 없이, 시트마다 묶음 상한 48판 안',()=>{const w=world();w.S.dash();w.S.cast();let top=0,kinds=new Set(),bad=0;w.run(1.9,1/60,()=>{if(Math.round(w.S.clock()*60)%9===0)wSwing(w);const c={};for(const q of w.S.quads(cam())){kinds.add(q.k);c[q.s]=(c[q.s]||0)+1;if(![...q.c,...q.u,...q.v,q.a].every(Number.isFinite))bad++;}top=Math.max(top,...Object.values(c));});return[!bad&&top<=48&&['wave','tornado','blade','spin','pool','ignite','floor'].every(k=>kinds.has(k)),[bad,top,[...kinds]]];});
T('⑥ 고리 셋이 함께 보인다(손그림의 세 겹): 셋째가 나간 뒤 .2초 안에 세 파동이 저마다 다른 거리에 서 있다',()=>{const w=world({boss:{x:0,z:-40}});let best=0,at=null;w.S.cast();w.run(1.22,1/60,()=>{const r=new Map();for(const q of w.S.quads(cam()))if(q.k==='wave'&&q.a>.1)r.set(q.i,q.r);if(r.size>best||r.size===3){best=Math.max(best,r.size);if(r.size===3)at=[...r.values()].map(v=>+v.toFixed(2));}});return[best===3&&at[0]-at[1]>.4&&at[1]-at[2]>1,[best,at]];});
T('⑥ 바닥에 까는 것(피 고리·핏빛)은 바닥 바로 위에 눕고, 핏빛은 영웅 발치(1.5m 안)에 생기지 않는다',()=>{const w=world();w.S.dash();let bad=0,n=0,foot=0;frames(w,cam(),L=>{for(const q of L)if(q.k==='pool'||q.k==='floor'){n++;if(corners(q).some(p=>p[1]<.02||p[1]>.12))bad++;if(q.k==='floor'&&q.r<1.5)foot++;}});return[n>50&&!bad&&!foot,[n,bad,foot]];});
// 가짜 three 로 mount 까지 돌려 실제로 채워지는 판 수·색·정리를 본다
const T3=(()=>{class A{constructor(a,k){this.array=a;this.itemSize=k;}setUsage(){return this;}}class G{constructor(){this.attributes={};this.drawRange={start:0,count:Infinity};}setAttribute(k,a){this.attributes[k]=a;}setIndex(i){this.index=i;}setDrawRange(s,c){this.drawRange={start:s,count:c};}dispose(){this.dead=true;}}class Me{constructor(g,m){this.geometry=g;this.material=m;this.userData={};this.visible=true;}}class Ma{constructor(o){Object.assign(this,o);}dispose(){this.dead=true;}}return{BufferAttribute:A,BufferGeometry:G,Mesh:Me,MeshBasicMaterial:Ma,DynamicDrawUsage:1,DoubleSide:2,AdditiveBlending:'add',NormalBlending:'normal'};})();
const stage=(o={})=>{const w=world(o),kids=[],scene={add(m){kids.push(m);m.parent=scene;},remove(m){kids.splice(kids.indexOf(m),1);m.parent=null;}};const api=M.mount({...w.env,T:T3,scene,tex:p=>o.none?null:{p},low:()=>!!o.low});return{...w,api,kids,go(sec,f){for(let t=0;t<sec-1e-9;t+=1/60){api.step(1/60);api.draw(cam());f&&f();}}};};
T('⑥ 칠하기: W 켜고 베며 R 까지 써도 그리기 오류 0, 보이는 묶음의 판 수가 계산한 판 수와 같다',()=>{const e0=M.inspect().errors,g=stage();g.api.dash();g.api.cast();let bad=0,n=0;g.go(1.8,()=>{const want=g.api.quads(cam()).filter(q=>q.k!=='floor').length,got=g.kids.filter(m=>m.visible&&m.material.blending==='normal').reduce((a,m)=>a+m.geometry.drawRange.count/6,0);if(want!==got)bad++;if(++n%12===0)g.api.swing({yaw:0,tilt:.4,arg:.03});/* 다음 걸음부터 그려진다 */});return[M.inspect().errors===e0&&!bad&&n>100,[M.inspect().errors-e0,bad,M.inspect().lastError]];});
T('⑥ 칠하기: 저사양이면 가산 겹(빛)은 그리지 않고, 버리면 묶음이 모두 사라진다',()=>{const g=stage({low:true});g.api.dash();g.api.cast();let add=0,all=0;g.go(1.2,()=>{add+=g.kids.filter(m=>m.visible&&m.material.blending==='add').length;all+=g.kids.filter(m=>m.visible).length;});const had=g.kids.length;g.api.dispose();return[add===0&&all>100&&had>4&&g.kids.length===0,[add,all,had,g.kids.length]];});
T('⑥ 칠하기: 그림을 하나라도 못 받았으면 mount 가 null(탑은 옛 R 로)',()=>[M.mount({...world().env,T:T3,scene:{add(){},remove(){}},tex:()=>null})===null]);

// ── ⑦ 탑 파일 연결 ──
const body=(name)=>{const i=tower.indexOf('function '+name+'(');return i<0?'':tower.slice(i,tower.indexOf('\nfunction ',i+10));};
T('⑦ 탑 R(슬레이어)이 새 시전으로 가고, 못 쓰면(그림 없음·꺼짐) 옛 길로 떨어진다',()=>{const c=body('castSkill');return[/R\.sl&&R\.sl\.cast\(\)/.test(c)&&/'whirl'/.test(c)&&/strikeFx\(k,S\)/.test(c)];});
T('⑦ W 는 돌진 그대로 두고 7초 검기만 켠다, 기본 공격이 검기를 부른다',()=>[/S\.dash\)\{[^}]*H\.dash=/.test(body('castSkill').replace(/\{t:\.22[^}]*\}/,''))&&/R\.sl\.dash\(\)/.test(body('castSkill'))&&/R\.sl\.swing\(/.test(body('heroStrike'))]);
T('⑦ 게임 시간으로 나아가고(타격 멈춤 포함) 카메라 자리를 정한 뒤 그린다',()=>{const s=body('step'),r=body('render3d');return[/hitstop>0\)\{[^}]*\}[\s\S]*R\.sl&&R\.sl\.step\(dt\)/.test(s)&&/placeCamera\(dt\);updateFx\(\);[^\n]*R\.sl&&R\.sl\.draw\(/.test(r)];});
T('⑦ 나가기·다시 들어오기·방 버리기에서 정리한다',()=>[/R\.sl&&R\.sl\.clear\(\)/.test(body('leave3d'))&&/R\.sl&&R\.sl\.clear\(\)/.test(body('enter3d')||tower.slice(tower.indexOf('async function enter3d')).slice(0,3600))&&/R\.sl\.dispose\(\)/.test(body('disposeScene'))]);
T('⑦ 슬레이어일 때만 그림을 받는다(다른 영웅은 받지도 쓰지도 않는다)',()=>[/id==='slayer'/.test(tower)&&/R\.sl=null/.test(tower)]);
T('⑦ 피해는 탑의 보스 피해 함수로만 준다(난이도·초당 상한 그대로)',()=>[/pure\.share\(/.test(tower)&&/hurtBoss\([^;]*share/.test(tower)&&!/\.hp\s*-?=/.test(src)]);
T('⑦ 끄기 키로 옛 모습으로 돌아간다',()=>{const w=load([F],{localStorage:{getItem:k=>k==='storyworld.r1813.towerSlayer'?'{"on":false}':null,setItem(){}}});return[w.__STORYWORLD_TOWER_SLAYER_R1813__.on()===false&&M.on()===true];});
T('⑦ 그림은 이미 있는 시트만 쓴다(파일 실재, 칸 나눔)',()=>{const L=Object.values(M.sheets),miss=L.filter(s=>!fs.existsSync(path.join(ROOT,'runtime-text',s.p)));return[L.length>=6&&!miss.length&&L.every(s=>s.frames>=8&&Math.ceil(s.frames/s.cols)>=1),miss];});
T('⑦ 회귀: 옛 피 십자가(slCross)는 새 R 이 켜진 동안 부르지 않는다',()=>{const c=body('castSkill'),i=c.indexOf('R.sl.cast()'),j=c.indexOf('strikeFx(k,S)');return[i>0&&j>i&&/R\.sl\.cast\(\)\)\{[^\n]*return;\}/.test(c)];});

// ── ⑧ 배포 목록 ──
T('⑧ 스크립트 태그: 탑 파일들 뒤에 한 번',()=>{const h=rd('runtime-text/index.html'),k=h.split('./'+F+'"').length-1;return[k===1&&h.indexOf(F)>h.indexOf('tower-herofx-r1511.js')&&h.indexOf(F)>h.indexOf(TF),k];});
T('⑧ 사본·배포 목록·공개 확인 목록·CI 에 들어 있다',()=>{const m=rd('runtime-manifest.json'),i=rd('runtime-inputs.json'),v=rd('../scripts/verify-r96-public.py'),y=rd('../.github/workflows/pages.yml');return[!!src&&rd('runtime-text/'+F)===src&&m.includes(F)&&i.includes(F)&&v.includes(F)&&y.includes('r1813-cpu-check.cjs'),[rd('runtime-text/'+F)===src,m.includes(F),i.includes(F),v.includes(F),y.includes('r1813-cpu-check.cjs')]];});
console.log(JSON.stringify({n,bad}));process.exit(bad?1:0);
