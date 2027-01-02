/* R4607 무한의 탑 완전 3D 의 보스 싸움 CPU 검사. 그림 없이 머리(brain)만 돌려 규칙을 본다.
   ① 쉰 층 모두 제 줄·물건·차례를 가진다 ② 가만히 서면 맞고, 제때 피하면 안 맞는다 ③ 한 벌 뒤에 빈틈 ④ 절반에서 한 번만 2국면 ⑤ 줄과 손이 닿는 때가 떨어져 있다
   ⑥ 버릇 일곱 ⑦ 완벽 방어 ⑧ 싸움 길이 ⑨ 옛 길(검사용 동작·끄기) ⑩ 피해는 탑의 문을 거친다 ⑪ 연결 */
const fs=require('fs'),vm=require('vm'),path=require('path');const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/',read=f=>fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';
let n=0,bad=0;const ok=(m,c,d)=>{n++;if(!c){bad++;}console.log((c?'✓ ':'✗ ')+m+(c&&!process.env.V||d===undefined?'':' '+JSON.stringify(d)));};
const TWR='window.__STORYWORLD_TOWER_R1431__';const F='tower-duel-r4607.js',src=read(CS+F);ok('새 파일이 있다',!!src);if(!src){console.log('R4607 0/'+n);process.exit(1);}
const win={};win.window=win;const store={};const ctx={window:win,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},console,Math,Object,Number,Array,Map,Float32Array,String,JSON};ctx.globalThis=win;vm.createContext(ctx);
(async()=>{const eng=await require('../r1672/real-engine.cjs').openGame({seed:7,cheat:true});await eng.settle();const SC={};for(const q of JSON.parse(eng.run(`JSON.stringify(Object.values(__STORYWORLD_BOSS_SCENES_R2951__.pure.SCENES).map(s=>({id:s.id,K:s.K,C:s.C,src:s.src})))`)))SC[q.id]=q;ok('진짜 게임에서도 오류 없이 실린다',eng.run('__STORYWORLD_TOWER_DUEL_R4607__.inspect().stats.errors')===0);
win.__STORYWORLD_BOSS_SCENES_R2951__={pure:{SCENES:SC}};vm.runInContext(src,ctx,{filename:F});
const D=win.__STORYWORLD_TOWER_DUEL_R4607__,{MOVES,RULE,ROWS,row,art,brain}=D.pure,/* 층의 명단은 게임에서 읽는다(심사 2027-01-01: 옛 목록은 50층이라 새로 든 두 보스를 못 봤다) */floors=JSON.parse(eng.run(`JSON.stringify((${TWR}).roster().map((x,i)=>({f:i+1,key:x.key,name:x.name})))`));ok('명단의 층이 쉰 이상이고 모두 이름표가 있다',floors.length>=50&&floors.every(f=>f.key),floors.length);
// ① 쉰 층
ok('장면 시트를 읽었다(쉰 넘게)',Object.keys(SC).length>=50,Object.keys(SC).length);
ok('쉰 층 모두 제 줄이 있다',floors.every(f=>ROWS[f.key]),floors.filter(f=>!ROWS[f.key]).map(f=>f.key));
ok('줄과 물건이 그 무대 시트에 있다',floors.every(f=>ROWS[f.key]&&art(row(f.key))),floors.filter(f=>!ROWS[f.key]||!art(row(f.key))).map(f=>f.key));
ok('차례는 셋 이상, 있는 동작만',Object.values(ROWS).every(r=>r[4].length>=3&&[...r[4]].every(c=>MOVES[c])));
{const sig=floors.map(f=>{const r=ROWS[f.key]||[];return[r[0],r[1],r[2],r[4],r[5]].join();});ok('무대·줄·물건·차례·버릇이 모두 같은 두 층이 없다',new Set(sig).size===floors.length,sig.filter((s,i)=>sig.indexOf(s)!==i));const near=floors.slice(1).filter((f,i)=>{const a=ROWS[f.key],b=ROWS[floors[i].key];return a&&b&&a[4]===b[4]&&a[5]===b[5];}).map(f=>f.f);ok('이어지는 두 층은 차례와 버릇이 같지 않다',!near.length,near);const H={};for(const r of Object.values(ROWS))H[r[5]]=(H[r[5]]||0)+1;ok('버릇 일곱이 모두 쓰이고 하나가 열둘을 넘지 않는다',Object.keys(H).length===7&&Math.max(...Object.values(H))<=12,H);}
ok('모르는 보스는 옛 싸움(null)',row('없는')===null&&D.mount({key:'없는',posts:[{x:0,y:0,z:0}]})===null);
// 세계
const wrap=a=>a-Math.PI*2*Math.round(a/(Math.PI*2)),turn=(a,b,m)=>{const d=wrap(b-a);return a+Math.max(-m,Math.min(m,d));};
function world(r,o={}){const W={B:{x:0,z:-3,yaw:Math.PI,hp:1,st:'chase',t:0,think:0,flinch:0,scale:1,enr:false,dead:false},H:{x:0,z:0,dash:null,dead:false},t:0,hits:[],lands:[],opens:[],turns:0,returned:0,whips:[],guard:false,iframe:0};
 const posts=[[-8,-8],[8,-8],[-8,8],[8,8]].map(([x,z])=>({x,z,y:4}));const M=brain(r,{boss:()=>W.B,hero:()=>W.H,posts:()=>posts,aim:turn,move:(x,z)=>{W.B.x+=x;W.B.z+=z;},drag:(x,z)=>{W.H.x+=x;W.H.z+=z;},
  hurt:f=>{if(W.iframe>0||W.H.dash)return false;if(W.guard){M.parried();W.iframe=.25;return false;}W.hits.push({t:W.t,f});W.iframe=.5;return true;},act(){},ring(){},sfx(){},land:(k,s,at)=>W.lands.push({t:W.t,k,s,g:!!at}),whip:q=>W.whips.push(W.t),back:()=>W.returned++,open:(s,why)=>W.opens.push({t:W.t,s,why}),turn:()=>W.turns++,fx(){}});W.M=M;
 W.step=dt=>{W.t+=dt;W.iframe-=dt;o.hero&&o.hero(W,dt);if(!M.step(dt)&&W.B.st==='chase'){const dx=W.H.x-W.B.x,dz=W.H.z-W.B.z,d=Math.hypot(dx,dz);W.B.yaw=turn(W.B.yaw,Math.atan2(-dx,-dz),3.2*dt);if(d>2.4){W.B.x+=dx/d*2.6*dt;W.B.z+=dz/d*2.6*dt;}}};W.run=(s,f)=>{for(let i=0,e=Math.round(s*60);i<e;i++){W.step(1/60);f&&f(W);}return W;};return W;}
const R=(order,h='none')=>({order,h,size:1.5});
// ② 가만히 서면 맞는다, 제때 옆으로 구르면 안 맞는다
for(const k of 'cstx'){const w=world(R(k+k+k));w.run(9);ok('가만히 서면 맞는다: '+k,w.hits.length>=2,w.hits.length);}
const dodge=(w,dt)=>{const L=w.M.look();const B=w.B,H=w.H;w.cd=(w.cd||0)-dt;H.dash=(w.dd=(w.dd||0)-dt)>0?{}:null;const soon=[];if(L&&L.move&&B.st==='wind')soon.push(L.strike-L.T);for(const q of w.M.ropes)if(q.st==='wind')soon.push(q.at-L.T);if(L&&L.ghost!=null)soon.push(L.ghost);const n0=Math.min(9,...soon.filter(v=>v>=0));if(w.cd<=0&&n0<.14){w.dd=.35;w.cd=.45;}};
for(const[o,h]of[['cstx','none'],['cstx','echo'],['csct','hold'],['tctx','bind'],['sscx','pull'],['ccxs','leap'],['sxsc','wall'],['csxs','drain']]){const w=world(R(o,h),{hero:dodge});w.B.hp=.45;w.run(40);ok('때맞춰 구르면 거의 맞지 않는다: '+h,w.hits.length<=1&&w.lands.length>=14,{hits:w.hits,lands:w.lands.length});}
// 걸어서 벗어나기: 내려치기·덮치기는 굳은 뒤 옆걸음으로, 쓸기는 뒤로
{const w=world(R('xxx'),{hero:(w,dt)=>{w.H.x+=5*dt*(Math.floor(w.t/3)%2?-1:1)/* 탑 영웅의 걸음 = 초당 5 m */;}});w.run(12);ok('덮치기는 걸어서도 벗어난다',w.lands.filter(l=>l.k==='x').length>=3&&w.hits.filter(h=>h.f===MOVES.x.dmg).length<=1,{hits:w.hits.length,l:w.lands.length});}
// ③ 빈틈
{const w=world(R('cst'));let shut=0,open=0;w.run(14,()=>{const L=w.M.look();if(L.open){open=w.M.take();}else shut=w.M.take();});ok('한 벌(셋)을 다 치면 빈틈이 열린다',w.opens.length>=1&&w.opens[0].why==='set'&&w.lands.filter(l=>l.t<w.opens[0].t).length===4/* 두 번 치기는 둘 */,{o:w.opens,l:w.lands.length});ok('빈틈에는 크게, 밖에서는 덜 아프다',open===RULE.take.open&&shut===RULE.take.shut,[open,shut]);const o=w.opens[0];ok('빈틈 동안 손으로 치지 않는다',!w.lands.some(l=>l.t>o.t&&l.t<o.t+o.s));}
// ④ 2국면
{const w=world(R('cst'));w.run(2);w.B.hp=.5;w.run(1);ok('딱 절반에서는 아직 1국면',w.turns===0);w.B.hp=.499;w.run(.1);ok('절반 아래에서 2국면',w.turns===1&&w.M.look().stage===1);ok('포효하는 동안 치지 않는다',!w.lands.some(l=>l.t>3.02&&l.t<3+RULE.roar));const lo=w.M.look().order.length;w.B.hp=.8;w.run(3);w.B.hp=.3;w.run(3);ok('다시 차올라도 두 번 바뀌지 않는다',w.turns===1);ok('2국면은 한 번 더 친다',lo===4,lo);const v=world(R('cst'));v.B.hp=.2;v.run(.1);ok('낮은 체력으로 이어 온 싸움은 포효 없이 2국면',v.turns===0&&v.M.look().stage===1);}
// ⑤ 겹치지 않는 때
for(const h of['none','echo','hold','leap']){const w=world(R('cstx',h),{hero:w=>{w.iframe=1;}});w.B.hp=.4;w.B.enr=true;w.run(90);let least=9;for(const a of w.whips)for(const b of w.lands)least=Math.min(least,Math.abs(a-b.t));let gap=9;w.whips.forEach((a,i)=>{if(i)gap=Math.min(gap,a-w.whips[i-1]);});ok('줄이 닿는 때와 손이 닿는 때가 .4초 넘게 떨어진다: '+h,w.whips.length>=20&&least>=.4,{least:+least.toFixed(3),whips:w.whips.length});ok('줄끼리도 떨어진다: '+h,gap>=.4,+gap.toFixed(3));}
{const a=world(R('cst'),{hero:w=>{w.iframe=1;}}),b=world(R('cst'),{hero:w=>{w.iframe=1;}});b.B.hp=.45;a.run(40);b.run(40);ok('2국면에는 줄이 더 많이 온다',b.whips.length>=a.whips.length*1.6,[a.whips.length,b.whips.length]);}
// ⑥ 버릇
{const w=world(R('ccc','echo'));w.run(6);const g=w.lands.filter(l=>l.g);ok('잔상: 친 자리에 한 번 더 온다',g.length>=1&&g.every(x=>w.lands.some(l=>!l.g&&Math.abs(x.t-l.t-RULE.echo)<.03)),g);}
{const w=world(R('ccc','hold')),T=[];let p='';w.run(8,()=>{const L=w.M.look(),k=L.move?w.B.st+L.hold:'';if(k!==p&&w.B.st==='wind')T.push(+w.B.t.toFixed(2));p=k;});ok('늦춰 치기: 둘째는 반 박 늦다',T[1]-T[0]>.4&&Math.abs(T[2]-T[0])<.05,T);}
{const w=world(R('sss','bind'),{hero:(w,dt)=>{if(w.go)w.H.x+=4*dt;}});let held=0,x0=null;w.run(12,()=>{const L=w.M.look();if(L.bound){w.go=true;if(x0===null)x0=w.H.x;held=Math.max(held,Math.abs(w.H.x-x0));}});ok('묶기: 묶인 동안 걸어도 제자리',x0!==null&&held<.15,[x0,held]);const v=world(R('sss','bind'));v.run(12,()=>{if(v.M.look().bound&&!v.q)v.q=v.t;v.H.dash=v.q&&v.t>v.q+.1?{}:null;});ok('묶기: 구르면 바로 풀린다',!!v.q&&(()=>{const u=world(R('sss','bind'));let n=0,s=false;u.run(12,()=>{if(u.M.look().bound){n++;u.H.dash=n>6?{}:null;}else if(n)s=true;});return s&&n<=9;})());}
{const w=world(R('sss','pull'));w.B.z=-9;w.B.yaw=Math.PI;let was=null,got=0;w.run(14,()=>{const d=Math.hypot(w.H.x-w.B.x,w.H.z-w.B.z);if(was!==null&&w.hx!==undefined&&Math.hypot(w.H.x-w.hx,w.H.z-w.hz)>.02)got++;was=d;w.hx=w.H.x;w.hz=w.H.z;});ok('끌기: 줄에 맞으면 보스 쪽으로 끌려간다',got>=1||w.hits.some(h=>h.f===RULE.lash.dmg),{got,hits:w.hits.length});}
{const w=world(R('sss','wall'));w.run(1);const f=w.M.take();w.H.x=w.B.x-(-Math.sin(w.B.yaw))*2;w.H.z=w.B.z-(-Math.cos(w.B.yaw))*2;const b=w.M.take();ok('앞은 단단하고 등은 열려 있다',f===RULE.take.front&&b===RULE.take.back,[f,b]);}
{const w=world(R('ccc','drain'));w.B.hp=.8;w.run(3.4);ok('아물기: 맞히면 조금 찬다',w.hits.length>=1&&w.B.hp>.8&&w.B.hp<=.8+.021*w.hits.length,[w.B.hp,w.hits.length]);const v=world(R('ccc','drain'),{hero:dodge});v.B.hp=.8;v.run(8);ok('아물기: 피하면 차지 않는다',v.B.hp<=.8+.021*v.hits.length,v.B.hp);}
{const w=world(R('xcc','leap'));w.run(6);const x=w.lands.filter(l=>l.k==='x');ok('두 번 덮치기',x.length>=2&&x[1].t-x[0].t<1.3&&x[1].t-x[0].t>.8,x);}
// ⑦ 완벽 방어
{const w=world(R('ccc'));w.guard=true;w.run(2.6);ok('손을 막아 내면 바로 빈틈',w.opens.length>=1&&w.opens[0].why==='parry',w.opens);}
{const w=world(R('cst'),{hero:w=>{const L=w.M.look();w.guard=!!L&&w.M.ropes.some(q=>q.st==='wind'&&q.at-L.T<.06);w.iframe=w.guard?0:1;}});w.run(12);ok('줄을 막아 내면 되돌아가고 빈틈이 열린다',w.returned>=1&&w.opens.some(o=>o.why==='returned'||o.why==='parry'),{r:w.returned,o:w.opens.map(o=>o.why)});}
// ⑧ 길이: 옛 싸움과 같은 손(초당 피해)으로 쳤을 때. 사람은 보스가 칠 때 절반쯤 치고 빈틈에는 내내 친다
{const DPS=.022,len=(r,duel)=>{let hp=1,t=0;if(!duel){while(hp>0&&t<400){t+=1/60;hp-=DPS*.72/60;}return t;}const w=world(r,{hero:dodge});while(w.B.hp>0&&t<400){t+=1/60;const o=w.M.soft();w.step(1/60);w.B.hp-=DPS*(o?1:.66)*w.M.take()/60;if(w.B.hp<.3)w.B.enr=true;}return t;};const old=len(null,false),all=floors.filter(f=>ROWS[f.key]).map(f=>[f.f,+(len(row(f.key),true)/old).toFixed(2)]);ok('싸움 길이는 예전의 1.05~1.7배',all.length===floors.length&&all.every(a=>a[1]>=1.05&&a[1]<=1.7),all.filter(a=>!(a[1]>=1.05&&a[1]<=1.7)));if(process.env.V)console.log(JSON.stringify(all));}
// ⑫ 줄 끝은 물건의 손잡이에, 뿌리는 기둥에 붙는다(심사 2027-01-01: 줄이 물건과 떨어져 보이고 허공에서 나온 것 같음)
{const T=await import('file://'+ROOT+'/r96/hospital-three-pc/site/vendor/three/build/three.module.js'),T2=new Proxy(T,{get:(o,k)=>k==='TextureLoader'?class{load(){return new T.Texture();}}:o[k]});
 const posts=[[-8,-8],[8,-8],[-8,8],[8,8]].map(([x,z])=>({x,z,y:4.3,r:.45})),cam=new T.PerspectiveCamera(55,16/9,.1,80);let off=0,root=0,cuff=0,low=-9,n0=0;const long={};
 for(const f of floors){const r=row(f.key);if(!r)continue;const K=D.pure.rig&&D.pure.rig(T2,new T.Scene(),{row:0,cell:0,src:''},posts,r);if(!K||!K.at){off=9;break;}const P=K.mesh.geometry.attributes.position,V=i=>new T.Vector3().fromBufferAttribute(P,i),[gu,gv,hu,hv]=r.grip;
  for(const[cx,cz]of[[0,7],[6,1]]){cam.position.set(cx,2.6,cz);cam.lookAt(0,1.4,0);cam.updateMatrixWorld(true);for(const[st,left]of[['rest',0],['wind',.9],['wind',.4],['wind',.05],['back',0]]){const L=[{i:0,st,t:.1,at:10+left,tx:.5,tz:1,from:2},{i:1,st:'rest',t:9},{i:2,st:'rest',t:9}];for(let i=0;i<40;i++)K.draw(cam,L,5+i/60,{T:10},{x:0,z:-2},1);
   const E=K.NV-2,tip=V(E).add(V(E+1)).multiplyScalar(.5),B=K.at(0,1),c=[0,1,2,3].map(i=>V(B+i)),at=(u,v)=>{/* 꼭짓점 0 은 그림의 오른쪽 위 */const top=c[1].clone().lerp(c[0],u),bot=c[3].clone().lerp(c[2],u);return top.lerp(bot,v);};n0++;
   off=Math.max(off,c.some(p=>p.y<=.051)?0:at(gu,gv).distanceTo(tip));cuff=Math.max(cuff,[0,1].reduce((m,k)=>Math.max(m,[0,1,2,3].reduce((s,i)=>s.add(V(K.at(0,2+k)+i)),new T.Vector3()).multiplyScalar(.25).distanceTo(tip)),0));
   const p0=posts[st==='rest'&&0?0:2],c0=V(0).add(V(1)).multiplyScalar(.5),c1=V(K.COIL*2).add(V(K.COIL*2+1)).multiplyScalar(.5),s0=V((K.COIL+1)*2).add(V((K.COIL+1)*2+1)).multiplyScalar(.5);if(st!=='rest')root=Math.max(root,c1.distanceTo(s0),Math.abs(Math.hypot(c0.x-p0.x,c0.z-p0.z)-.52));
   if(st==='rest'&&cx===0){const g=at(gu,gv),h=at(hu,hv);low=Math.max(low,h.y-g.y);}}}}
 ok('줄 끝이 물건의 손잡이에 붙어 있다(.04 m 안, 모든 층)',off<.04&&n0===floors.length*10,{off:+off.toFixed(3),n0});ok('손잡이를 줄이 감는다',cuff>0&&cuff<.3,+cuff.toFixed(3));ok('줄의 뿌리는 기둥을 감은 고리에서 끊김 없이 나온다',root<.02,+root.toFixed(3));ok('가만히 걸린 물건은 손잡이 아래로 늘어진다',low<-.3,+low.toFixed(2));
 const py=require('child_process').spawnSync('python3',['-c',`import sys,json
from PIL import Image
bad=[]
for k,src,c,g in json.load(sys.stdin):
    im=Image.open(src).convert('RGBA');W,H=im.size
    def a(u,v):
        x=int((c%4+u)*W/4);y=int(H*.25+(c//4+v)*H/4);r=int(W*.018);return im.crop((x-r,y-r,x+r,y+r)).getchannel('A').getextrema()[1]
    if a(g[0],g[1])<150: bad.append([k,'grip'])
    if a(g[2],g[3])<60: bad.append([k,'head'])
print(json.dumps(bad,ensure_ascii=False))`],{input:JSON.stringify(floors.filter(f=>ROWS[f.key]).map(f=>{const r=row(f.key),A=art(r);return[f.name,RT+A.src.split('?')[0],A.cell,r.grip];})),encoding:'utf8'});ok('쥐는 자리와 먼 끝에 그림이 있다(빈 곳을 쥐지 않는다)',py.stdout.trim()==='[]',py.stdout.trim()||py.stderr.slice(-300));}
// ⑨ 옛 길
{const w=world(R('cst'));w.run(.2);w.M.reset();w.B.st='wind';w.B.t=.5;ok('검사가 옛 동작을 시키면 옛 길로 둔다',w.M.step(1/60)===false);w.B.st='intro';ok('등장 동안 끼어들지 않는다',w.M.step(1/60)===false);w.B.st='chase';w.H.dead=true;ok('영웅이 쓰러지면 치지 않는다',w.M.step(1/60)===false&&!w.lands.length);w.B.dead=true;ok('보스가 쓰러지면 멈춘다',w.M.step(1/60)===false);}
ok('끄면 달리지 않는다',D.set(false)===false&&D.mount({key:floors[0].key,posts:[{x:0,y:4,z:0}]})===null&&store['storyworld.r4607.duel']==='off');D.set(true);
ok('꾸밈에 난수를 쓰지 않는다',!/Math\.random/.test(src));
// ⑩ ⑪ 연결
const T=read(CS+'tower-full3d-r1487.js'),B2=read(CS+'tower-boss3d-r2490.js'),FU=read(CS+'boss-fury-r4480.js'),ix=read(RT+'index.html');
ok('탑이 걸음마다 부르고, 피해는 탑의 문을 거친다',/R\.td&&R\.td\.step\(dt\)\)return/.test(T)&&/hurt:f=>hurtHero\(f\)/.test(T)&&/td\.take\(\)/.test(T)&&/R\.td\.parried\(\)/.test(T)&&/R\.td\.dispose\(\)/.test(T));
ok('오라를 몸에 입힌다',/F\.wear\(T,L,G,/.test(B2)&&/function wear\(T,L,root,g\)/.test(FU));
ok('runtime-text 사본이 같다',[F,'tower-full3d-r1487.js','tower-boss3d-r2490.js','boss-fury-r4480.js'].every(f=>read(CS+f)===read(RT+f)));
ok('태그는 한 번, 탑 바로 뒤',ix.split('./'+F).length===2&&ix.indexOf('tower-full3d-r1487.js')<ix.indexOf(F));
console.log(`R4607 ${n-bad}/${n}`);process.exit(bad?1:0);})();
