// R4147 환도 기술(Q·W·E·R)의 베는 순간에도 칼이 지난 자리에 먹 자국이 남는다 — 계산 회귀(Node, 그래픽 없음). 도구는 r4144 검사와 같은 무대
//  고치기 전(fail-first.txt): 자국은 기본 베기에만 있어서, 유영보와 환수검은 몸은 베는데 풀밭에서 벤 자리가 안 보였다.
//  ① 기술마다 벤 수만큼 획이 나온다 ② 획마다 넓다 ③ 획마다 조각 번호(j)가 다르다(blade-core-r4036 이 읽는다) ④ 잇따라 베어도 다음 칼 전에 옅어져 겹쳐 뭉치지 않는다 ⑤ 기술이 끝나면 걷힌다 ⑥ 점 수 한도 ⑦ 기술 뒤 기본 베기도 그대로
//  고치기 전 코드로 재기: SRC2576=<옛 client-source>
'use strict';
process.env.HWANDO_BODY='r1583';const fs=require('fs'),path=require('path'),vm=require('vm'),{SRC}=require('../r1580/stage.cjs'),{film,cast,sub,add,mul,len,dot}=require('../r1585/eye.cjs');
const {abs,max,min,hypot,round,acos,sin}=Math,FILE='hwando-ink-band-r2576.js',LOOK='hero-look-r1600.js',BAND='assets/r1618/ink-band.webp',src=f=>{const o=process.env.SRC2576&&path.join(process.env.SRC2576,f);try{return fs.readFileSync(process.env.SRC2576?o:SRC(f),'utf8');}catch(_){return null;}};
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));},r2=v=>+v.toFixed(2),r3=v=>+v.toFixed(3);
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
// film 은 장면마다 재는 순간(look)이 우리 층 뒤다 → 그 순간의 자국을 함께 적는다
async function take(sec,fn,hz,o={}){const rows=[];let L=null,now=null;const see=()=>Object.assign(seen(L.mesh()),{pts:L.api()?.pts?.()||[]}),F=await film(sec,(t,i,S)=>{if(now!==null&&L)rows[now]=see();now=i>=0?i:null;return fn(t,i,S);},{hz,dressed:S=>{L=L||layer(S,o);o.each?.(S,L);L.hook();}});rows[now]=see();return{F:F.after,L,S:F.S,rows};}
const CUTS={q:[.085,.197,.318,.524,.67],w:[.145,.847],e:[.198],r:[.29,.40,.54,.685,.835,1.0,1.11,1.54]},END={q:1.3,w:1.5,e:.8,r:2.1};
(async()=>{for(const hz of [60,30])for(const k in CUTS){const at=CUTS[k],w=hz+'장면 '+k.toUpperCase()+' ',{rows,L}=await take(END[k]+.3,cast(k,[1.6,0]),hz),a=c=>max(...rows.slice(max(0,round((c-.07)*hz)),round((c+.075)*hz)+1).map(r=>r.area)),big=at.map(a),need=hz===60?1.0:.7;
  ok(big.filter(v=>v>=need).length>=Math.ceil(at.length*.8)&&min(...big)>=.5,w+'② 벨 때마다 넓은 자국(㎡, '+need+' 넘는 것이 열에 여덟)',big.map(r2));const ids=new Set();for(const r of rows)for(const p of r.pts)if(p.w>.3)ids.add(Math.floor(p.j));ok(ids.size===at.length,w+'①③ 벤 수만큼 서로 다른 획',[ids.size,at.length]);
  ok(rows.every(r=>r.pts.length<=60),w+'⑥ 점 60개 안',max(...rows.map(r=>r.pts.length)));const last=at[at.length-1];ok(rows.slice(round((last+.33)*hz)).every(r=>r.area<.005),w+'⑤ 마지막 칼 .33초 뒤에는 없다');ok(max(...rows.map(r=>r.area))<=6,w+'④ 가장 많이 겹쳐도 6㎡ 안',r2(max(...rows.map(r=>r.area))));const I=L.api().inspect();ok(I.errors===0,w+'오류 없음',I.lastError);}
 {const C=cast('e',[1.6,0]),{rows}=await take(2,(t,i,S)=>({...C(t,i,S),attack:i===72}),60),a=max(...rows.slice(72+8,72+22).map(r=>r.area));ok(a>=1.5,'⑦ 유영보 뒤 기본 베기의 자국도 그대로(㎡)',r2(a));}
 {const {rows}=await take(.6,cast('f',[1.6,0]),60);ok(max(...rows.map(r=>r.area))<.005,'점멸에는 자국이 없다');}
 console.log((n-fail)+'/'+n);process.exitCode=fail?1:0;})();
