// R2576 환도 먹 칼바람 완료 조건 — 환도의 여덟 기본 공격마다 칼날이 쓸고 간 자리에 굵은 먹 띠가 깔린다. 계산 회귀(Node, 그래픽 없음)
//  ① 여덟 동작마다 닿는 순간에 굵은 자국이 보인다 ② 자국은 칼이 실제로 지난 자리다(칼끝 길에서 벗어나지 않음) ③ 칼이 멎으면 .32초 안에 사라진다 ④ 찌르기는 칼이 가리키는 쪽으로 뻗는 한 획
//  ⑤ 서 있기·달리기·막기·기술(Q·W·E·R)·끈 동안·쓰러진 뒤·EGO 에는 없다 ⑥ 60·30·20·12장면에서 모두 나온다 ⑦ 달리며 베어도, 연타가 빨라도 ⑧ 그림이 아직 없으면 조용히 예전 흰 반달만
//  ⑨ 풀밭 위에서 녹색으로 뜨지 않는 먹과 흰 날 ⑩ 순간이동은 잇지 않음 ⑪ 한 화면을 여러 번 나눠 그려도 한 번만 셈 ⑫ 게임 값은 읽기만 ⑬ 그리기 한 번, 가벼움
//  진짜 뼈대·칼·동작(R1580 무대)과 진짜 먹 띠(hero-look-r1600)를 쓴다. 화면은 그리지 않는다 → 실제 그림은 촬영으로 본다.  node r2576-hwando-ink-cpu-check.cjs   (옛 코드로 견주려면 SRC2576=<옛 client-source>)
'use strict';
process.env.HWANDO_BODY='r1583';const fs=require('fs'),path=require('path'),vm=require('vm'),{SRC}=require('../r1580/stage.cjs'),{film,cast,sub,add,mul,len,dot}=require('../r1585/eye.cjs');
const {abs,max,min,hypot,round,acos,sin}=Math,FILE='hwando-ink-band-r2576.js',LOOK='hero-look-r1600.js',BAND='assets/r1618/ink-band.webp',src=f=>{const o=process.env.SRC2576&&path.join(process.env.SRC2576,f);try{return fs.readFileSync(process.env.SRC2576?o:SRC(f),'utf8');}catch(_){return null;}};
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));},r2=v=>+v.toFixed(2),r3=v=>+v.toFixed(3);
const NAMES=['내려베기','올려베기','찌르기','횡베기','감아베기','정수리 내려치기','낮게 찌르기','감아 역베기'],STAB=[2,6];
// 게임에서 R1617 이 내주는 자리(그리기 앞 맨 바깥)와 똑같이, 자세를 다 넣은 뒤에 부른다
function layer(S,o){const W=S.W,fs_=[];W.PIC=o.pic!==false;const ri=W.readyImage;W.readyImage=p=>p===BAND?(W.PIC?{image:{width:768,height:512}}:null):ri?.(p);W.ensureImages=()=>Promise.resolve();W.player=S.player;S.player.hero??='hwando';
 const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},ST=()=>W.__STORYWORLD_PHASE1__?.controller?.state?.three;ST().camera??=S.camera;ST().scene??=S.scene;ST().T??=S.T;
 W.__STORYWORLD_HERO_SHADE_R1617__={kit:{G,clamp:(v,a,b)=>v<a?a:v>b?b:v,host:ST,clock:()=>W.time,usable:x=>x.isMesh&&x.visible,actor:()=>S.ego?{id:'ego',g:S.group}:S.group.visible?{id:'hwando',g:S.group}:null,each:f=>fs_.push(f)}};
 const L=src(LOOK),B=src(FILE);if(L)vm.runInContext(L,W,{filename:LOOK});if(B)vm.runInContext(B,W,{filename:FILE});let mine=null;
 const api=()=>W.__STORYWORLD_HWANDO_INK_BAND_R2576__,mesh=()=>{let m=null;S.scene.traverse(x=>{if(x.name==='r2576-hwando-ink-band')m=x;});return m;};
 return{api,mesh,hook(){if(S.scene.onBeforeRender===mine)return;const prev=S.scene.onBeforeRender;const me=function(...a){prev?.apply(this,a);if(me===mine)for(const f of fs_)f(S.scene);};S.scene.onBeforeRender=mine=me;}};}
// 지금 보이는 자국: 넓이(㎡), 가장 넓은 폭, 바깥 줄(칼끝 쪽)의 자리들 — 모델 m, 세계 자리
function seen(m,K){const z={area:0,wide:0,out:[],in:[]};if(!m||!m.visible||!m.geometry.attributes.position)return z;const P=m.geometry.attributes.position.array,V=m.geometry.attributes.uv.array,E=m.geometry.attributes.aE?.array,k=m.geometry.drawRange.count/6;if(!Number.isFinite(k))return z;const d=(a,b)=>len(sub(a,b));
 for(let i=0;i<k;i++){const o=i*6;if(!(max(V[i*4],V[i*4+4])<.97)||E&&E[i*4+1]>2.4)continue;const q=j=>[P[o+j],P[o+j+1],P[o+j+2]],a=q(0),b=q(3),c=q(6),e=q(9),x=d(a,b);z.area+=x*(d(a,c)+d(b,e))/2;z.wide=max(z.wide,x);z.out.push(b);z.in.push(a);}return z;}
async function shoot(sec,fn,hz,o={}){let L=null,bad=0;const rows=[],F=await film(sec,fn,{hz,dressed:S=>{L=L||layer(S,o);S.o?.(S);o.each?.(S,L);L.hook();}}),S=F.S;return {F:F.after,all:F,L,S};}
// film 은 장면마다 재는 순간(look)이 우리 층 뒤다 → 그 순간의 자국을 함께 적는다
async function take(sec,fn,hz,o={}){const rows=[];let L=null,now=null;const see=()=>Object.assign(seen(L.mesh()),{pts:L.api()?.pts?.()||[]}),F=await film(sec,(t,i,S)=>{if(now!==null&&L)rows[now]=see();now=i>=0?i:null;return fn(t,i,S);},{hz,dressed:S=>{L=L||layer(S,o);o.each?.(S,L);L.hook();}});rows[now]=see();return{F:F.after,L,S:F.S,rows};}
const tipOf=f=>f.J.tip,road=(a,b,N=16)=>{const la=len(sub(a.J.tip,a.J.grip)),lb=len(sub(b.J.tip,b.J.grip)),u=mul(sub(a.J.tip,a.J.grip),1/la),w=mul(sub(b.J.tip,b.J.grip),1/lb),t=acos(min(1,max(-1,dot(u,w)))),s=sin(t),o=[];for(let k=0;k<=N;k++){const f=k/N,d=s<1e-3?w:add(mul(u,sin((1-f)*t)/s),mul(w,sin(f*t)/s));o.push([add(mul(a.J.grip,1-f),mul(b.J.grip,f)),d,la+(lb-la)*f]);}return o;};
(async()=>{
 const foe=[1.45,-1.45];
 for(const hz of [60,30,20,12]){const step=round(.60*hz),{F,rows,L}=await take(8*step/hz+.4,(t,i)=>({foe,attack:i>=0&&i%step===0&&i<8*step}),hz),w=hz+'장면 ',strong=[],off=[],gone=[],aim=[],parts=[],HIT=.26;let skip=0;
  for(let m=0;m<8;m++){/* 초당 15장 아래에서는 칼이 한 장면에 150도 넘게 돌 수 있다: 어느 쪽으로 돌았는지 몰라 그 획만 비운다(여덟에 하나까지) */const A=m*step,B=min(F.length-1,A+step-1),turn=max(...F.slice(A+1,B+1).map((f,i)=>{const p=F[A+i],a=sub(f.J.tip,f.J.grip),b=sub(p.J.tip,p.J.grip);return acos(max(-1,min(1,dot(a,b)/len(a)/len(b))));}));if(hz<15&&turn>2.6&&!skip){skip++;continue;}const mine=rows.slice(A,B+1),j=mine.reduce((b,r,i)=>r.area>mine[b].area?i:b,0),R=mine[j],nm=NAMES[m];strong.push([nm,r2(R.area),r2(R.wide),r2(j/hz-HIT)]);if(!R.out.length){off.push([nm,9]);continue;}
   if(STAB.includes(m)){/* 닿는 순간의 칼 */const f=F[A+round(.25*hz)],d=mul(sub(f.J.tip,f.J.grip),1/len(sub(f.J.tip,f.J.grip))),o=R.out.map((b,i)=>mul(add(b,R.in[i]),.5)),g=o.map(p=>dot(sub(p,f.J.tip),d)),s=o.map((p,i)=>len(sub(sub(p,f.J.tip),mul(d,g[i]))));aim.push([nm,r2(max(...g)),r2(-min(...g)),r2(max(...s))]);}
   else{const way=[];for(let i=max(1,A);i<=A+j;i++)way.push(...road(F[i-1],F[i]));/* 띠의 두 줄이 칼날(손에서 칼끝 .02~1.12배) 위에 있는가 */const far=p=>min(...way.map(([g,d,l])=>{const x=sub(p,g),u=min(1.12,max(.02,dot(x,d)/l));return len(sub(x,mul(d,u*l)));}));off.push([nm,r3(max(...R.out.map(far),...R.in.map(far)))]);}
   parts.push([nm,new Set(R.pts.filter(q=>q.w>.35).map(q=>q.j)).size]);let z=0;for(let i=j;i<min(rows.length,A+j+round(.55*hz));i++)if(rows[i].area>.02)z=i-j;else break;gone.push([nm,r2(z/hz)]);}
  const need=m=>STAB.includes(m)?.18:hz>=30?.45:.35;const IX=s=>NAMES.indexOf(s[0]);ok(strong.length===8-skip&&strong.every(s=>s[1]>=need(IX(s))),w+'여덟 공격마다 굵은 먹 자국이 깔림 [이름, 넓이 ㎡, 폭 m, 가장 클 때(닿는 순간 = 0)]',strong);ok(strong.every(s=>s[2]>=(STAB.includes(IX(s))?.28:.55)),w+'폭: 벤 자국은 칼날의 반 넘게(.55m), 찌른 자국은 .28m 넘게',r2(min(...strong.filter(s=>!STAB.includes(IX(s))).map(s=>s[2]))));
  ok(strong.every(s=>s[3]>=-.09&&s[3]<=.10+1/hz),w+'닿는 순간 앞뒤로 가장 크다(-.09 ~ .10초)',strong.map(s=>s[3]));ok(off.length===6-skip&&off.every(o=>o[1]<=.09),w+'벤 자국은 칼날이 실제로 지난 자리 위에 있음(벗어난 m, .09 아래)',off.reduce((a,b)=>b[1]>a[1]?b:a,['',-1]));
  ok(aim.length===2&&aim.every(a=>a[1]>=.30&&a[1]<=.75&&a[2]>=.5&&a[3]<=.12),w+'찌른 자국은 닿는 순간 칼이 가리키는 쪽으로, 칼끝보다 .3m 넘게 앞으로 [이름, 앞, 뒤, 옆으로 벗어남]',aim);ok(gone.every(g=>g[1]<=.32+1/hz&&g[1]>=.06),w+'가장 큰 뒤로 .06초 넘게 남고 .32초 안에 사라짐',[min(...gone.map(g=>g[1])),max(...gone.map(g=>g[1]))]);
  ok(parts.length===8-skip&&parts.every(p=>p[1]===1),w+'한 번 친 자국은 끊기지 않은 한 조각',parts.filter(p=>p[1]!==1));
  const i=L.api()?.inspect();ok(!!i&&i.errors===0&&i.cuts===8-skip,w+'오류 없이 한 번 칠 때 한 획씩'+(skip?'(한 획은 한 장면에 150도 넘게 돌아 비움)':' 여덟 획'),i&&[i.errors,i.cuts,i.lastError]);}
 // ⑤ 없어야 하는 때
 const quiet=async(nm,sec,fn,o)=>{const {rows,L}=await take(sec,fn,60,o),a=max(...rows.map(r=>r.area));ok(!!L.api()&&a<.005&&L.api().inspect().errors===0,nm+' 자국이 없다',[r3(a),L.api()?.inspect().lastError]);};
 await quiet('가만히 서 있는 동안',1,()=>({foe}));await quiet('달리는 동안',1.2,()=>({move:[4.57,-4.57]}));await quiet('방향을 휙휙 바꾸며 달리는 동안',1.5,t=>({move:Math.floor(t/.25)%2?[-4.57,4.57]:[4.57,4.57]}));for(const k of ['q','w','e','r'])await quiet(k.toUpperCase()+' 기술을 쓰는 동안',2.2,cast(k,[1.6,0]));await quiet('막는 동안',1,cast(null,[1.6,0],t=>({cast:undefined,guard:t>=0&&t<.6})));
 const hitOnce=(t,i)=>({foe,attack:i===0});await quiet('끈 뒤에는 베어도',.8,hitOnce,{each:(S,L)=>L.api()?.set(false)});await quiet('그림이 아직 안 왔으면 베어도(예전 흰 반달만)',.8,hitOnce,{pic:false});await quiet('EGO 가 베어도',.8,hitOnce,{each:S=>{S.ego=true;}});await quiet('쓰러진 뒤에는',.8,hitOnce,{each:S=>{S.player.hp=0;}});
 // 그림이 치는 도중에 오면 그 뒤 칼부터
 {const {rows,L}=await take(1.5,(t,i)=>({foe,attack:i===0||i===42}),60,{pic:false,each:S=>{if(S.W.time>100.9)S.W.PIC=true;}}),b=max(...rows.slice(42).map(r=>r.area));ok(b>.3&&L.api().inspect().errors===0,'그림이 늦게 와도 다음 칼부터 먹 자국이 나온다',r2(b||0));}
 // ⑦ 달리며 베기, 빠른 연타
 {const {rows,F}=await take(1.2,(t,i)=>({move:[3.2,-3.2],attack:i===6}),60),j=rows.reduce((b,r,i)=>r.area>rows[b].area?i:b,0),R=rows[j],way=[];for(let i=1;i<=j;i++)way.push(...road(F[i-1],F[i]));const far=p=>min(...way.map(([g,d,l])=>{const x=sub(p,g),u=min(1.12,max(.02,dot(x,d)/l));return len(sub(x,mul(d,u*l)));}));ok(R.area>.4&&max(...R.out.map(far),...R.in.map(far))<=.10,'달리며 베어도 칼이 지난 자리에 남는다 [㎡, 벗어난 m]',R.out.length?[r2(R.area),r3(max(...R.out.map(far),...R.in.map(far)))]:0);}
 for(const [hz,st] of [[60,21],[30,10]]){const {rows,L}=await take(8*st/hz+.4,(t,i)=>({foe,attack:i>=0&&i%st===0&&i<8*st}),hz),big=rows.map(r=>r.area),runs=big.reduce((a,v,i)=>a+(v>.12&&!(big[i-1]>.12)?1:0),0);ok(max(...big)>.35&&runs>=4&&max(...big)<2.6&&L.api().inspect().errors===0,`빠른 연타(${hz}장면, ${r2(st/hz)}초마다)에도 획마다 끊겨 나온다 [가장 큰 ㎡, 나온 횟수]`,[r2(max(...big)),runs]);}
 // ⑨ 빛깔: 풀밭·돌바닥 위에서 먹은 중성으로 어둡고 날은 희다
 {const {L}=await take(.1,()=>({foe}),60),C=L.api()?.CFG?.ink,on=(b,a)=>C&&C.ink.map((v,i)=>255*(v*a+b[i]/255*(1-a))),t=[[78,140,82],[120,118,112]].map(b=>on(b,.66));ok(!!C&&t.every(c=>max(...c)-min(...c)<=26&&max(...c)<=80)&&C.edge.every(v=>v>=.9),'먹은 풀밭·돌바닥 위에서 빛깔이 치우치지 않고 어둡다, 날은 흰빛 [풀밭, 돌]',t.map(c=>c&&c.map(round)));}
 // ⑩ 순간이동
 {const {rows,F}=await take(.8,(t,i,S)=>{if(i===15){S.player.x+=4;S.player.y-=4;}return{foe,attack:i===0};},60);let long=0;rows.forEach(r=>{for(let i=1;i<r.out.length;i++)long=max(long,len(sub(r.out[i],r.out[i-1])));});ok(long<.6,'베는 도중 순간이동해도 두 자리를 한 획으로 잇지 않는다(이웃한 점 사이 m)',r2(long));}
 // ⑪⑫⑬
 {let before='',after='',dup=0;const keep=S=>JSON.stringify([S.player,S.W.effects?.length||0,S.W.time]);const {rows,L,S}=await take(1.2,(t,i)=>({foe,attack:i===0,draws:2}),60),i=L.api()?.inspect();let own=0;S.scene.traverse(x=>{if(/^r2576/.test(x.name)&&x.isMesh)own++;});ok(max(...rows.map(r=>r.area))>.4&&own===1&&i.cuts===1,'한 장면을 여러 번 그려도 한 획, 그리기 하나 [그물 수, 획 수]',[own,i?.cuts]);
  const m=L.mesh();ok(!!m&&m.renderOrder===3&&m.material.transparent&&!m.material.depthWrite&&m.material.depthTest&&m.frustumCulled===false&&m.userData.r1055Skip===true&&m.layers.mask===4,'영웅과 같은 층에 이펙트 차례로, 깊이는 읽기만',m&&[m.renderOrder,m.layers.mask]);}
 {const code=src(FILE)||'';ok(code&&!/player\.\w+\s*(=[^=]|\+=|-=)|room\.\w+\s*=[^=]|hitEnemy|addEventListener/.test(code),'게임 값(영웅·적·방·입력)은 읽기만 한다');
  const {L}=await take(1,(t,i)=>({foe,attack:i===0}),60);const t0=process.hrtime.bigint();const {rows}=await take(4,(t,i)=>({foe,attack:i>=0&&i%36===0}),60);ok(rows.length>200&&L.mesh()?.geometry.attributes.position.count<=768,'꼭짓점 768 이하');
  const idle=rows.filter((r,i)=>i%36>=33||i%36<8);ok(!!L.api()&&idle.every(r=>r.pts.length===0),'칼이 멎고 나면 점도 남기지 않는다(쉬는 동안 계산 없음)',max(0,...idle.map(r=>r.pts.length)));}
 console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);})().catch(e=>{console.log('FAIL 실행 오류',String(e.stack).slice(0,600));process.exit(1);});
