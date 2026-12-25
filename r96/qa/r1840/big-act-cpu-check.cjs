// R1840 큰 동작(Node, GPU 없음): 싸움 쪽이 부르는 등장·변신·큰 기술·무릎 꿇기와, 모습(국면마다 달라지는 몸). 무대는 r1590 것을 그대로 쓴다.
//  사용자 2026-12-25 "전투연출그래픽모션등 시각적요소랑 기믹들만 확실한재미면됨 … 너의한계를 단정하지마" → 첫 보스 뿌리의 문지기부터.
//  약속: 창구는 셋(act·form·at)과 때를 묻는 marks 하나. 3D 가 꺼져 있거나 못 받았거나 그 동작이 없는 보스면 null 을 돌려주고 아무것도 바꾸지 않는다.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{stage,ROOT,RT,OTHER}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,K='rootkeeper',NAME='중간보스 · 뿌리의 문지기',ART='assets/r1395/455-root-gatekeeper/walk_down.webp',near=(a,b,e=.03)=>Math.abs(a-b)<=e,tick=()=>new Promise(r=>setImmediate(r));
const start=async(o={})=>{const S=await stage({kid:K,room:{id:'dist00',layer:'STORY',enemies:[]},storage:ON,...o}),e=S.boss({name:'뿌리의 문지기'});S.W.player.x=4;S.W.player.y=4;await S.ready(e);S.run=(m,f)=>{for(let i=0;i<m;i++){S.draw(dt,e,{path:ART});if(f&&f(i)===false)return i;}return m;};S.run(3);return [S,e,S.live()];};
const view=L=>L.A.cur.name.slice(-1),slots=L=>[...L.mat.userData.u9.uVis9.value].map((v,i)=>v>.5?i:-1).filter(i=>i>=0);
(async()=>{
 // ① 부르면 바로 시작해 끝까지 가고, 제자리(서기)로 돌아온다
 {const [S,e,L]=await start(),B=S.api;ok(typeof B.act==='function'&&typeof B.form==='function'&&typeof B.at==='function'&&typeof B.marks==='function','창구 넷');if(typeof B.act!=='function'){console.log(`${n-fail}/${n}`);process.exit(1);}
  const C=L.A.clips;for(const k of ['intro','form1','form2','sweep','ult','kneel','death'])ok(C[k]?.m.solo===1,'동작이 있음: '+k);
  const r=B.act(e,'intro');ok(r&&near(r.dur,C.intro.dur)&&near(r.marks.snap,1.5)&&r.marks.open>r.marks.snap&&r.marks.roar>r.marks.open&&r.marks.roar<r.dur,'등장: 길이와 때',r);
  S.run(1);ok(L.pose==='intro'&&L.A.cur.name==='introS','부른 다음 장면부터 등장 동작',L.pose);const t0=S.W.time;let last=-1,back=0;const m=S.run(600,()=>{if(L.pose!=='intro')return false;if(L.A.t<last-1e-6)back++;last=L.A.t;});ok(back===0,'시간이 거꾸로 가지 않음');ok(near(S.W.time-t0,r.dur,.12),'끝까지 보이고 끝남',[+(S.W.time-t0).toFixed(2),r.dur]);S.run(2);ok(L.pose==='idle'||L.pose==='turn','다시 섬',L.pose);
  // ② 어느 쪽을 보고 있어도 같은 보기로, 하는 동안 뒤집히지 않는다
  for(const [x,y] of [[4,4],[-4,4],[4,-4],[-4,-4],[0,5],[5,0]]){S.W.player.x=x;S.W.player.y=y;S.run(90);const f=()=>L.A.mirror;B.act(e,'sweep');S.run(1);const m0=f();let flip=0,other=0;S.run(200,i=>{if(L.pose!=='sweep')return false;if(i===30){S.W.player.x=-x;S.W.player.y=-y;}if(f()!==m0)flip++;if(view(L)!=='S')other++;});const side=Math.sign((x-y)||0);/* 화면 오른쪽 = 게임의 +x-y */ok(!flip&&!other,`(${x},${y}) 쪽: 한 보기로 끝까지`,[flip,other]);if(side)ok(m0===side,`(${x},${y}) 쪽: 영웅이 있는 쪽을 봄`,m0);}
  // 막 다른 데를 보던 중에 불러도 영웅 쪽으로 시작한다
  for(const q of [1,-1]){S.W.player.x=-4*q;S.W.player.y=4*q;S.run(90);S.W.player.x=4*q;S.W.player.y=-4*q;B.act(e,'sweep');S.run(2);ok(L.A.mirror===q,'반대쪽으로 돌아간 영웅을 바로 봄',L.A.mirror);S.run(200);}
  S.W.player.x=S.W.player.y=4;S.run(60);
  // ③ 하던 공격보다 먼저, 그리고 맞아도 움찔로 끊기지 않는다
  e.attack={angle:0,elapsed:0,windup:.8,duration:1.6,castWindup150:.8};S.run(10,()=>{e.attack.elapsed+=dt;});ok(L.act&&L.pose.startsWith('atk'),'평소 공격 중',L.pose);const s=B.act(e,'sweep');ok(near(s.hit,.95),'휩쓸기가 닿는 때',s.hit);S.run(5,()=>{e.attack.elapsed+=dt;});ok(L.pose==='sweep','하던 공격을 끊고 큰 동작',L.pose);e.flash=1;e.hp-=200;S.run(20,()=>{e.flash=Math.max(0,e.flash-.1);if(e.attack)e.attack.elapsed+=dt;});ok(L.pose==='sweep','크게 맞아도 이어짐',L.pose);e.attack=null;S.run(200);ok(!L.big&&L.pose!=='sweep','끝남');
  // 큰 동작이 끝난 뒤의 공격은 평소대로
  e.attack={angle:0,elapsed:0,windup:.8,duration:1.6,castWindup150:.8};S.run(10,()=>{e.attack.elapsed+=dt;});ok(!!L.act&&L.pose.startsWith('atk'),'다음 공격은 평소대로',L.pose);e.attack=null;S.run(150);
  ok(S.finite()&&!B.inspect().lastError,'오류 없음',B.inspect().lastError);}
 // ④ 버티는 시간(hold): 정한 만큼 되풀이 구간에 머물고, 뒤의 때는 그만큼 밀린다
 {const [S,e,L]=await start(),B=S.api,m=L.A.clips.ult.m,[a,b]=m.loopAt,D=L.A.clips.ult.dur,P=b-a;
  const r0=B.act(e,'ult');ok(near(r0.dur,D)&&near(r0.marks.burst,m.marks.burst)&&near(r0.hit,m.marks.burst),'hold 를 안 주면 지은 그대로',r0);
  const r=B.act(e,'ult',{hold:2.2});ok(near(r.dur,D-P+2.2)&&near(r.marks.down,m.marks.down)&&near(r.marks.burst,m.marks.burst-P+2.2),'hold 2.2초: 터지는 때가 밀림',r);
  const t0=S.W.time;let seen=0,out=0,jump=0,p=null,burst=null;S.run(700,()=>{if(L.pose!=='ult')return S.W.time-t0<.1;const el=S.W.time-t0,t=L.A.t;if(el>a+.02&&el<a+2.2-.02){seen++;if(t<a-1e-6||t>b+1e-6)out++;}if(p!=null&&Math.abs(t-p)>.08&&!(t<a+.05&&p>b-.08))jump++;p=t;if(burst==null&&t>=m.marks.burst)burst=el;});ok(seen>100&&!out,'버티는 동안은 되풀이 구간 안',[seen,out]);ok(!jump,'구간 이음매 말고는 건너뛰지 않음',jump);ok(near(burst,r.marks.burst,.06),'돌려준 때에 실제로 터짐',[burst,r.marks.burst]);
  for(const [h,w] of [[0,.3],[-3,.3],[NaN,P],[undefined,P],['x',P],[99,12]]){const q=B.act(e,'ult',{hold:h});ok(near(q.dur,D-P+w),`hold ${h} → ${w}초`,q.dur);}
  const g=L.A.clips.ult;ok((()=>{let w=0;for(const tr of g.tr)if(tr.q){const N=tr.k,at=t=>{const f=Math.min(N-1,Math.round(t*g.fps));return tr.v.slice(f*4,f*4+4);},x=at(a),y=at(b);w=Math.max(w,1-Math.abs(x[0]*y[0]+x[1]*y[1]+x[2]*y[2]+x[3]*y[3]));}return w<.0012;})(),'되풀이 구간의 처음과 끝 자세가 같음');
  S.run(900);}
 // ⑤ 모습: 0 → 1 → 2, 변신은 스스로 모습을 바꾸고, 새 싸움은 처음 모습으로
 {const [S,e,L]=await start(),B=S.api;ok((L.A.form|0)===0&&!slots(L).some(i=>[12,13,14].includes(i)),'처음에는 옛 모습(뿌리 날개·뿔 없음)',slots(L));const sc=k=>L.A.bones[k].scale.x;
  B.act(e,'form1');S.run(2);ok(L.A.form===1&&slots(L).includes(12)&&!slots(L).includes(14),'첫 변신이 모습을 1 로',slots(L));ok(sc('wgLa')<.05,'뿌리 날개는 아직 안 돋음',sc('wgLa'));S.run(400);ok(L.A.form===1&&sc('wgLa')>.98&&L.pose!=='form1','끝나면 날개가 다 돋아 있음',sc('wgLa'));
  B.act(e,'form2');S.run(400);ok(L.A.form===2&&slots(L).includes(14)&&sc('horn')>.98&&sc('eye')>.98,'둘째 변신: 뿔과 불씨',slots(L));
  e.attack={angle:0,elapsed:0,windup:.8,duration:1.6,castWindup150:.8};let miss=0;S.run(60,()=>{e.attack.elapsed+=dt;if(!slots(L).includes(14)||!(slots(L).includes(12)||slots(L).includes(13)))miss++;});ok(miss===0,'평소 공격 중에도 모습이 남음',miss);e.attack=null;S.run(150);
  for(const [x,y] of [[4,4],[-4,-4],[4,-4]]){S.W.player.x=x;S.W.player.y=y;S.run(120);ok(slots(L).includes(view(L)==='B'?13:12),`(${x},${y}) 쪽 ${view(L)} 보기에 뿌리 날개`,slots(L));}
  ok(B.form(e)===2,'모습을 물음');ok(B.form(e,0)===0&&(S.run(2),L.A.form===0),'모습을 되돌림');for(const q of [7,-2,NaN,'x'])ok([0,1,2].includes(B.form(e,q)),`이상한 값 ${q} 도 있는 모습으로`,B.form(e));
  B.form(e,2);S.W.room.enemies.length=0;const f=S.boss({name:'뿌리의 문지기'});for(let i=0;i<50;i++)S.draw(dt,f,{path:ART});ok(L.A.form===0,'이름표가 같은 새 보스는 처음 모습',L.A.form);}
 // ⑥ 기믹을 풀어 빈틈이 나면 무릎을 꿇고, 끝나면 한 번만 일어난다
 {const [S,e,L]=await start(),B=S.api;e.r1640Open=S.W.time+3;let k=0,low=9;S.run(180,()=>{if(L.pose==='kneel')k++;low=Math.min(low,S.bone('chest').y);});ok(k>170,'빈틈 동안 무릎 꿇음',k);const st=S.bone('chest').y;ok(low<st+1&&low<1.35*L.scale,'몸이 실제로 낮아짐',low);let again=0,up=null;S.run(200,()=>{if(L.pose!=='kneel'&&up==null)up=S.W.time;else if(up!=null&&L.pose==='kneel')again++;});ok(up!=null&&up-e.r1640Open<1.3&&up-e.r1640Open>.2,'빈틈이 끝나면 일어남',up-e.r1640Open);ok(again===0,'다시 꿇지 않음');
  // 부른 무릎 꿇기와 빈틈이 겹쳐도 한 번만
  e.r1640Open=S.W.time+3;const r=B.act(e,'kneel',{hold:2.2});ok(r.marks.up>r.marks.down&&near(r.marks.up-r.marks.down,2.2+.48,.1),'꿇고 일어나는 때',r);let t=0,p=0;S.run(400,()=>{if(L.pose==='kneel'&&p!==1){t++;p=1;}else if(L.pose!=='kneel')p=0;});ok(t===1,'겹쳐 불러도 한 번만',t);
  // 스스로 꿇은 동안 엔진이 새 공격을 시작하면 그 공격 동작이 보인다. 싸움 쪽이 부른 것은 끝까지
  e.r1640Open=S.W.time+3;S.run(60);const at=()=>{e.attack={angle:0,elapsed:0,windup:.8,duration:1.6,castWindup150:.8};S.run(12,()=>{e.attack.elapsed+=dt;});const p=L.pose;e.attack=null;return p;};ok(L.pose==='kneel'&&at().startsWith('atk'),'스스로 꿇은 무릎은 새 공격에 풀림');S.run(300);e.r1640Open=0;B.act(e,'kneel',{hold:3});S.run(60);ok(at()==='kneel','부른 무릎 꿇기는 끝까지');}
 // ⑦ 처치: 큰 동작 중에도 바로, 때를 미리 물을 수 있고, 재로 흩어지기 전에 동작이 끝난다
 {const [S,e,L]=await start(),B=S.api,D=B.marks(e,'death');ok(D&&D.snap<D.fall&&D.fall<D.still&&near(D.snap,.32),'처치의 때',D);B.form(e,2);B.act(e,'ult',{hold:3});S.run(40);const KD=S.W.__ROW||null;S.kill(e);S.after(dt);ok(L.pose==='death'&&!L.big,'큰 동작 중에도 처치가 먼저',L.pose);
  const src=fs.readFileSync(path.join(ROOT,'r96/client-source/boss3d-atelier-r1590.js'),'utf8').split('\n').find(l=>l.startsWith(' rootkeeper:')),ash=JSON.parse(src.match(/ash:(\[[^\]]+\])/)[1]),hold=+src.match(/hold:([\d.]+)/)[1];ok(ash[0]>=D.still-.02&&ash[0]+ash[1]<=hold+1e-6,'굳은 뒤에 재가 되고, 다 흩어진 뒤에 사라짐',[ash,hold,D.still]);
  let i=0;for(;i<600&&S.card()?.visible;i++)S.after(dt);ok(near(i*dt,hold,.1),'정한 때에 사라짐',i*dt);ok(!B.inspect().lastError,'오류 없음',B.inspect().lastError);}
 // ⑧ 자리: 손·후광·머리·날개·땅. 왼쪽을 볼 때도 화면에 보이는 자리
 {const [S,e,L]=await start(),B=S.api;e.x=7;e.y=3;const scr=p=>[(p.x-p.y)*Math.SQRT1_2,p.h];const got={};for(const [x,y] of [[12,-2],[2,8]]){S.W.player.x=x;S.W.player.y=y;S.run(120);const q={};for(const k of ['handR','head','halo','wing','gnd']){const p=B.at(e,k);q[k]=p;ok(p&&[p.x,p.y,p.h].every(Number.isFinite)&&Math.hypot(p.x-7,p.y-3)<4*L.scale,`자리 ${k}`,p);}ok(q.head.h>1.6*L.scale&&q.halo.h>1.6*L.scale&&near(q.gnd.h,0,1e-6),'머리와 후광은 위, 땅은 0',[q.head.h,q.gnd.h]);got[L.A.mirror]=scr(q.wing)[0]-(7-3)*Math.SQRT1_2;}
  ok(got[1]*got[-1]<0,'좌우가 뒤집히면 자리도 뒤집힘',got);ok(B.at(e,'없는자리')===null&&B.at(null,'head')===null,'없는 자리는 null');}
 // ⑨ 안 되는 때는 null, 아무 일도 없다
 {const off=await stage({kid:K,room:{id:'dist00',layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'off'}}),e=off.boss({name:'뿌리의 문지기'});for(let i=0;i<30;i++){off.draw(dt,e,{path:ART});await tick();}const B=off.api;ok(B.act(e,'intro')===null&&B.at(e,'head')===null&&B.marks(e,'death')===null,'3D 를 끄면 null');ok(B.act(null,'intro')===null&&B.act({},'intro')===null&&B.form(null,1)===null,'적이 아니면 null');
  const bad=await stage({kid:K,room:{id:'dist00',layer:'STORY',enemies:[]},storage:ON,fetchFail:99}),f=bad.boss({name:'뿌리의 문지기'});bad.draw(dt,f,{path:ART});ok(bad.api.act(f,'intro')===null,'아직 못 받았으면 null');
  const [S,g,L]=await start();ok(S.api.act(g,'없는동작')===null&&S.api.act(g,'idle')===null&&S.api.act(g,'atk1')===null&&!L.big,'큰 동작이 아닌 이름은 null');S.kill(g);S.after(dt);ok(S.api.act(g,'intro')===null,'쓰러진 뒤에는 null');}
 // ⑩ 제 큰 동작이 없는 타락천사 기사: 제 것이 꼭 있어야 하는 휩쓸기는 null, 모습은 0, 짧은 빈틈(1초)은 옛 비틀거림. (R1841 부터 kneel·intro 등은 공통 몸짓으로 지어지므로 r1841 검사가 본다)
 {const S=await stage({storage:ON}),e=S.boss();await S.ready(e);for(let i=0;i<3;i++)S.draw(dt,e);const L=S.live();ok(S.api.act(e,'sweep')===null&&S.api.act(e,'없는동작')===null&&!L.big&&S.api.form(e,1)===0,'없는 동작은 null, 모습은 0');e.r1640Open=S.W.time+1;for(let i=0;i<20;i++)S.draw(dt,e);ok(L.pose==='hit','빈틈은 옛 자세',L.pose);ok(!S.api.inspect().lastError,'오류 없음',S.api.inspect().lastError);}
 // ⑪ 모델 크기 한도와, 그림판이 몸을 다 담는지(새 뿌리·날개 끝까지)
 {const f=path.join(RT,'assets/r1590/dist00-boss-rootkeeper.glb');ok(fs.statSync(f).size<=1.62e6,'모델 1.62 MB 안',fs.statSync(f).size);const [S,e,L]=await start(),B=S.api;let cut=[];for(const k of ['intro','form1','form2','sweep','ult']){B.act(e,k);let w=0;S.run(300,()=>{if(L.pose!==k&&w>0)return false;w++;const s=L.scale,W=L.quad.scale.y;L.g.updateMatrixWorld(true);for(const n in L.X.reach){const b=L.A.bones[n];const v=new S.T.Vector3().fromArray(L.X.reach[n]).applyMatrix4(b.matrixWorld).applyMatrix4(L.cam.matrixWorldInverse);const d=Math.max(Math.abs(v.x),Math.abs(v.y))-W/2;if(d>0)cut.push([k,n,+L.A.t.toFixed(2),+(d/s).toFixed(2)]);}});}
  const worst=Object.values(cut.reduce((o,c)=>{const q=c[0]+c[1];if(!o[q]||o[q][3]<c[3])o[q]=c;return o;},{}));ok(cut.length===0,'그림판 밖으로 나가는 끝 없음',worst.slice(0,8));}
 console.log(`\nR1840 큰 동작: ${n-fail}/${n}`+(fail?` — 실패 ${fail}`:' 모두 통과'));process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
