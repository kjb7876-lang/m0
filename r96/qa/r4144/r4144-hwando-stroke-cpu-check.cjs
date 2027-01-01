// R4144 환도 칼 자국: 전투 화면(1m = 39픽셀)에서 벤 자리가 한눈에 보인다 — 계산 회귀(Node, 그래픽 없음). 도구는 r2576 검사와 같은 무대
//  고치기 전: 벤 자국이 1.2~1.8㎡, 짙기 .60 이라 풀밭 위에서 옅은 세모로만 두 장면 남짓 보였다(슬레이어는 온몸을 감는 자국).
//  ① 베는 여섯 동작의 자국이 넓다 ② 짙다 ③ 닿은 뒤에도 .06초 넘게 반 넓이로 남는다 ④ 자국은 여전히 칼이 지난 자리(칼끝 1.17배 안) ⑤ 빠른 연타에서도 다음 칼 전에 걷힌다 ⑥ 점 수는 예전 한도 안
//  고치기 전 코드로 재기: SRC2576=<옛 client-source>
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
const tipOf=f=>f.J.tip,road=(a,b,N=64)=>{const la=len(sub(a.J.tip,a.J.grip)),lb=len(sub(b.J.tip,b.J.grip)),u=mul(sub(a.J.tip,a.J.grip),1/la),w=mul(sub(b.J.tip,b.J.grip),1/lb),t=acos(min(1,max(-1,dot(u,w)))),s=sin(t),o=[];for(let k=0;k<=N;k++){const f=k/N,d=s<1e-3?w:add(mul(u,sin((1-f)*t)/s),mul(w,sin(f*t)/s));o.push([add(mul(a.J.grip,1-f),mul(b.J.grip,f)),d,la+(lb-la)*f]);}return o;};
(async()=>{const foe=[1.45,-1.45];
 for(const hz of [60,30]){const st=round(.483*hz),{rows,L}=await take(8*st/hz+.4,(t,i)=>({foe,attack:i>=0&&i%st===0&&i<8*st}),hz),w=hz+'장면 ',big=[],keep=[];
  for(let m=0;m<8;m++){if(STAB.includes(m))continue;const R=rows.slice(m*st,(m+1)*st),j=R.reduce((b,r,i)=>r.area>R[b].area?i:b,0);big.push(r2(R[j].area));let z=0;for(let i=j;i<R.length&&R[i].area>R[j].area*.5;i++)z=i-j;keep.push(r2(z/hz));}
  ok(big.length===6&&big.filter(v=>v>=(hz===60?2.2:1.6)).length>=5&&min(...big)>=1.5,w+'① 벤 자국의 넓이 ㎡('+(hz===60?2.2:1.6)+' 넘는 것이 다섯 이상, 모두 1.5 넘게)',big);ok(keep.filter(v=>v>=.08-1/hz).length>=5,w+'③ 닿은 뒤 반 넓이로 남는 때(초)',keep);
  ok(rows.every(r=>r.pts.length<=48),w+'⑥ 점은 48개 안',max(...rows.map(r=>r.pts.length)));const C=L.api().CFG;if(hz===60){ok(C.a>=.9&&C.a<=1,'② 짙기 .9 넘게',C.a);ok(C.ink.r1<=1.17&&C.ink.r1>1&&C.ink.life<=.25,'④⑤ 칼끝 1.17배 안, .25초 안에 마른다',[C.ink.r1,C.ink.life]);}}
 {const {rows}=await take(8*.35+.4,(t,i)=>({foe,attack:i>=0&&i%21===0&&i<168}),60);let low=0;for(let m=1;m<8;m++){const R=rows.slice(m*21-4,m*21+8);low=max(low,min(...R.map(r=>r.area)));}ok(low<.12,'⑤ .35초마다 연타해도 다음 칼 전에 걷힌다(사이에 남은 넓이 ㎡)',r2(low));}
 {const {rows}=await take(.8,()=>({foe}),60);ok(max(...rows.map(r=>r.area))<.005,'베지 않으면 자국이 없다');}
 console.log((n-fail)+'/'+n);process.exitCode=fail?1:0;})();
