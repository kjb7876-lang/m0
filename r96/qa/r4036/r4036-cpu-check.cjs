// R4036 환도 칼 심지 완료 조건 — 기본 베기의 칼끝 길 한가운데에 화면에서 가장 밝은 좁은 줄 하나. 계산 회귀(Node, 그래픽 없음)
//  ① 여덟 동작 모두 닿는 순간에 보인다(60·30·20장면) ② 칼날이 실제로 지난 자리다 ③ 좁다 ④ 닿은 뒤 .1초 안에 사라진다 ⑤ 서 있기·달리기·막기·기술·끔·EGO·쓰러짐에는 없다
//  ⑥ 어느 바닥에서나 가운데 밝기 235 이상, 둘레는 또렷한 푸른빛 ⑦ 더하기로만 섞고 영웅 몸 앞에서는 옅다 ⑧ 순간이동은 잇지 않는다 ⑨ 그리기 하나, 게임 값은 읽기만, 난수 없음 ⑩ 등록
//  진짜 뼈대·칼·동작(R1580 무대)과 진짜 먹 띠(R2576)를 쓴다. 실제 화면은 pair.mjs 로 본다.   node r4036-cpu-check.cjs
'use strict';
process.env.HWANDO_BODY='r1583';const fs=require('fs'),path=require('path'),vm=require('vm'),{SRC}=require('../r1580/stage.cjs'),{film,cast,sub,add,mul,len,dot}=require('../r1585/eye.cjs');
const {max,min,round}=Math,BAND='assets/r1618/ink-band.webp',src=f=>{try{return fs.readFileSync(SRC(f),'utf8');}catch(_){return null;}},FILE='blade-core-r4036.js';
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));},r3=v=>+v.toFixed(3),top=a=>a.length?max(...a):0;
const NAMES=['내려베기','올려베기','찌르기','횡베기','감아베기','정수리 내려치기','낮게 찌르기','감아 역베기'];
function layer(S,o){const W=S.W,run=[],ri=W.readyImage;W.readyImage=p=>p===BAND?(o.pic===false?null:{image:{width:768,height:512}}):ri?.(p);W.ensureImages=()=>Promise.resolve();W.player=S.player;S.player.hero??='hwando';
 const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},ST=()=>W.__STORYWORLD_PHASE1__?.controller?.state?.three;ST().camera??=S.camera;ST().scene??=S.scene;ST().T??=S.T;
 W.__STORYWORLD_HERO_SHADE_R1617__={kit:{G,clamp:(v,a,b)=>v<a?a:v>b?b:v,host:ST,clock:()=>W.time,usable:x=>x.isMesh&&x.visible,actor:()=>S.ego?{id:'ego',g:S.group}:S.group.visible?{id:'hwando',g:S.group}:null,each:f=>run.push(f)}};
 for(const f of ['hero-look-r1600.js','hwando-ink-band-r2576.js',FILE]){const c=src(f);if(c)vm.runInContext(c,W,{filename:f});}let mine=null;const api=()=>W.__STORYWORLD_BLADE_CORE_R4036__;
 return{api,mesh(){let m=null;S.scene.traverse(x=>{if(x.name==='r4036-blade-core')m=x;});return m;},hook(){if(S.scene.onBeforeRender===mine)return;const prev=S.scene.onBeforeRender;const me=function(...a){prev?.apply(this,a);if(me===mine)for(const f of run)f(S.scene);};S.scene.onBeforeRender=mine=me;}};}
// 지금 보이는 줄: 자리(모델 m), 폭, 세기, 넓이(㎡)
function seen(m,C){const z={P:[],W:[],V:[],area:0,far:0,turn:0};if(!m||!m.visible||!C)return z;const g=m.geometry,P=g.attributes.position.array,V=g.attributes.aVal.array,I=g.index.array,q=g.drawRange.count,at=i=>[P[i*3],P[i*3+1],P[i*3+2]],u=new Set();
 for(let i=0;i<q;i+=6){const a=I[i],b=I[i+2],d=len(sub(at(a),at(b)));z.far=max(z.far,d);z.area+=d*C.half*(V[a*3+2]*V[a*3+1]+V[b*3+2]*V[b*3+1]);u.add(a);u.add(b);}{/* 줄이 .1m 안에서 꺾인 정도(도) */const L=[...new Set([...u].map(i=>i>>1))].sort((a,b)=>a-b).map(i=>at(i*2));for(let n=1;n<L.length-1;n++){let i=n,j=n;while(i>0&&len(sub(L[n],L[i]))<.1)i--;while(j<L.length-1&&len(sub(L[n],L[j]))<.1)j++;const a=sub(L[n],L[i]),b=sub(L[j],L[n]);if(len(a)>.05&&len(b)>.05)z.turn=max(z.turn,Math.acos(max(-1,min(1,dot(a,b)/len(a)/len(b))))*57.3);}}for(const i of u){z.P.push(at(i));z.V.push(V[i*3+1]);z.W.push(V[i*3+2]*C.half*2);}return z;}
async function take(sec,fn,hz,o={}){const rows=[];let L=null,now=null;const see=()=>seen(L.mesh(),L.api()?.CFG),F=await film(sec,(t,i,S)=>{if(now!==null&&L)rows[now]=see();now=i>=0?i:null;return fn(t,i,S);},{hz,dressed:S=>{L=L||layer(S,o);o.each?.(S,L);L.hook();}});rows[now]=see();return{F:F.after,L,S:F.S,rows};}
const blade=(a,b)=>{const o=[];for(let k=0;k<=24;k++){const f=k/24,g=add(mul(a.J.grip,1-f),mul(b.J.grip,f)),la=len(sub(a.J.tip,a.J.grip)),lb=len(sub(b.J.tip,b.J.grip)),u=mul(sub(a.J.tip,a.J.grip),1/la),w=mul(sub(b.J.tip,b.J.grip),1/lb),t=Math.acos(min(1,max(-1,dot(u,w)))),s=Math.sin(t);o.push([g,s<1e-3?w:add(mul(u,Math.sin((1-f)*t)/s),mul(w,Math.sin(f*t)/s)),la+(lb-la)*f]);}return o;};
(async()=>{const foe=[1.45,-1.45],once=(t,i)=>({foe,attack:i===0});
 for(const hz of [60,30,20]){const st=round(.6*hz),{F,rows,L}=await take(8*st/hz+.3,(t,i)=>({foe,attack:i>=0&&i%st===0&&i<8*st}),hz),w=hz+'장면 ',peak=[],off=[],late=[];let wide=0;
  for(let m=0;m<8;m++){const A=m*st,R=rows.slice(A,A+st),j=R.reduce((b,r,i)=>r.area>R[b].area?i:b,0);peak.push([NAMES[m],r3(R[j].area),r3(top(R[j].V)),r3(j/hz-.25)]);wide=max(wide,...R.map(r=>top(r.W)));
   if(m!==2&&m!==6&&R[j].P.length){const way=[];for(let i=max(1,A);i<=A+j;i++)way.push(...blade(F[i-1],F[i]));off.push(r3(top(R[j].P.map(p=>min(...way.map(([g,d,l])=>{const x=sub(p,g),u=min(1.02,max(.7,dot(x,d)/l));return len(sub(x,mul(d,u*l)));}))))));}
   // 칼이 닿은 때(.25초)부터 .1초(와 한 장면) 뒤에는 아무것도 없어야 한다. 먹 띠는 닿은 뒤 .05초까지 긋는다 → .15초
   late.push(r3(top(R.slice(Math.ceil((.25+.16)*hz)+1).map(r=>r.area))));}
  ok(peak.every(p=>p[1]>.012&&p[2]>.75),w+'여덟 동작 모두 환한 심지가 나온다 [이름, 넓이 ㎡, 가장 센 곳, 닿는 순간에서 떨어진 초]',peak);ok(peak.every(p=>p[3]>=-.07&&p[3]<=.06+1/hz),w+'닿는 순간 앞뒤에 가장 크다',peak.map(p=>p[3]));
  ok(off.length===6&&off.every(v=>v<=.10),w+'심지는 칼날 바깥쪽 3할이 실제로 지난 자리 위에 있다(벗어난 m)',off);ok(wide>.12&&wide<=.26,w+'폭은 빛무리까지 .26m 아래(영웅 키의 7분의 1)',r3(wide));ok(peak.every(p=>p[1]<=.45),w+'넓이는 .45㎡ 아래');ok(late.every(v=>v===0)&&peak.every(p=>p[1]>0),w+'칼이 멎고 .1초 뒤에는 남지 않는다',late);
  ok(peak.every(p=>p[1]>0)&&top(rows.map(r=>r.turn))<=62,w+'끝이 갈고리처럼 되꺾이지 않는다(가장 크게 꺾인 도)',r3(top(rows.map(r=>r.turn))));const i=L.api()?.inspect();ok(!!i&&i.errors===0&&i.built===1,w+'오류 없이 물건 하나로',i&&[i.errors,i.built,i.lastError]);}
 const quiet=async(m,sec,fn,o)=>{const {rows,L}=await take(sec,fn,60,o);ok(!!L.api()&&top(rows.map(r=>r.area))===0&&L.api().inspect().errors===0,m+' 심지가 없다');};
 await quiet('가만히 서 있는 동안',.8,()=>({foe}));await quiet('달리는 동안',1,()=>({move:[4.57,-4.57]}));for(const k of ['q','w','e','r'])await quiet(k.toUpperCase()+' 기술을 쓰는 동안',2,cast(k,[1.6,0]));await quiet('막는 동안',.8,cast(null,[1.6,0],t=>({cast:undefined,guard:t>=0&&t<.6})));
 await quiet('끈 뒤에는 베어도',.7,once,{each:(S,L)=>L.api()?.set(false)});await quiet('EGO 가 베어도',.7,once,{each:S=>{S.ego=true;}});await quiet('쓰러진 뒤에는',.7,once,{each:S=>{S.player.hp=0;}});await quiet('먹 띠 그림이 아직 없으면',.7,once,{pic:false});
 {const {L,rows}=await take(.8,once,60,{each:(S,L)=>{if(S.W.time>100.05&&S.W.time<100.1){L.api()?.set(false);L.api()?.set(true);}}});ok(top(rows.map(r=>r.area))>.012,'껐다 켜면 바로 돌아온다');}
 // ⑥⑦ 빛깔: 재어 둔 싸움터 바닥(풀밭·황토 돌·어두운 성·보랏빛 돌)에 더했을 때
 {const {L}=await take(.1,()=>({foe}),60),P=L.api()?.pure,Y=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],G={풀밭:[92,104,62],돌:[110,92,78],성:[58,38,32],보라:[74,52,84],어둠:[14,12,14]},on=(b,d)=>b.map((v,i)=>min(255,v+P.add(d)[i]));
  ok(!!P&&Object.values(G).every(b=>Y(on(b,0))>=235),'어느 바닥에서나 심지 한가운데 밝기 235 이상(하데스 248, 전에는 148)',P&&Object.fromEntries(Object.entries(G).map(([k,b])=>[k,round(Y(on(b,0)))])));
  ok(!!P&&Object.values(G).every(b=>{const c=on(b,.45),z=b[2]-b[0];return c[2]-c[0]>=z+60&&c[2]>c[1];}),'둘레는 바닥보다 뚜렷이 푸르다',P&&P.add(.45).map(round));ok(!!P&&Y(P.add(.999))<3,'가장자리는 0 으로 스러진다(테두리가 안 생김)');
  const C=L.api()?.CFG;ok(!!C&&C.body<=.45&&C.core*C.half*2<=.11,'몸 앞에서는 절반 아래, 흰 심지는 .11m 아래',C&&[C.body,r3(C.core*C.half*2)]);}
 {const {rows,S,L}=await take(.8,once,60),m=L.mesh();ok(!!m&&m.material.blending===S.T.AdditiveBlending&&m.material.transparent&&!m.material.depthWrite,'더하기로만 섞고 깊이를 남기지 않는다');let c=0;S.scene.traverse(x=>{if(/^r4036/.test(x.name)&&x.isMesh)c++;});ok(c===1&&m.geometry.attributes.position.count<=384&&m.frustumCulled===false&&m.userData.r1055Skip===true&&m.userData.r451===true,'그리기 하나, 꼭짓점 384 이하, 수묵·방 빛 겹이 건드리지 않음',[c,m?.geometry.attributes.position.count]);
  ok(m&&!m.visible&&rows.at(-1).area===0,'칼이 쉬면 그리기도 쉰다');}
 {const lv=async v=>{const {L}=await take(.5,once,60,{each:S=>{S.W.__STORYWORLD_HIT_TRANSLUCENT_R1271__={level:()=>v};}});return L.mesh()?.material.uniforms.uA.value;},a=await lv(.333),b=await lv(.666);ok(a>0&&b>0&&Math.abs(a/b-.5)<.02,'설정의 타격 이펙트 투명도를 따른다',[a,b]);}
 {const {rows}=await take(.8,(t,i,S)=>{if(i===15){S.player.x+=4;S.player.y-=4;}return{foe,attack:i===0};},60);ok(rows.some(r=>r.area>0)&&top(rows.map(r=>r.far))<.4,'순간이동해도 두 자리를 한 줄로 잇지 않는다(이웃한 점 사이 m)',r3(top(rows.map(r=>r.far))));}
 {const {rows}=await take(1.1,(t,i)=>({move:[3.2,-3.2],attack:i===6}),60);ok(top(rows.map(r=>r.area))>.012,'달리며 베어도 나온다');}
 {const c=src(FILE)||'';ok(c&&!/Math\.random|player\.\w+\s*(=[^=]|\+=|-=)|room\.\w+\s*=[^=]|hitEnemy|addEventListener|PointLight/.test(c),'게임 값은 읽기만, 난수·입력·조명 없음');
  const root=path.join(__dirname,'..','..','..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),h=read('r96/runtime-text/index.html');ok(h.indexOf('./hwando-ink-band-r2576.js')<h.indexOf('./'+FILE)&&h.split('./'+FILE).length===2,'먹 띠 뒤에 한 번 실린다');ok(read('scripts/verify-r96-public.py').includes(FILE)&&read('.github/workflows/pages.yml').includes('r4036-cpu-check.cjs')&&read('r96/runtime-manifest.json').includes(FILE),'공개 확인 목록·자동 검사·파일 목록에 있다');}
 console.log(`R4036 CPU ${n-bad}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.log('FAIL 실행 오류',String(e.stack).slice(0,600));process.exit(1);});
