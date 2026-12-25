// R1589 환도 기본 공격의 흰 반월: 칼끝이 지나간 바로 그 길에, 칼과 같은 때에, 앞날이 밝게. 계산 회귀(Node, 그래픽 없음)
//  옛 그림: 칼이 멎고 .1초 뒤에 자라기 시작하고, 길의 처음과 끝을 잇는 곧은 줄에 얹혀 몸 쪽으로 밀려 그려졌다.
//  node r1589-arc-cpu-check.cjs [60|30|20|그밖]. 옛 파일로 돌리기: SRC88=<hwando-arc-follow-3d-r1353.js 가 든 폴더>
'use strict';
process.env.HWANDO_BODY='r1583';const fs=require('fs'),path=require('path'),vm=require('vm'),{SRC,SCALE}=require('../r1580/stage.cjs'),{film,cast,sub,add,mul,len,dot,rel}=require('../r1585/eye.cjs'),only=process.argv[2]||'';
const FILE='hwando-arc-follow-3d-r1353.js',CODE=fs.readFileSync(process.env.SRC88?path.join(process.env.SRC88,FILE):SRC(FILE),'utf8');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},r2=v=>+v.toFixed(2),r3=v=>+v.toFixed(3);
const CELL=384,PX=452.5/10,M=PX*SCALE;/* 화면 px/모델 m — 1280×720 확대 1 과 같은 크기 */
// 띠 그림(basic.webp)에서 칼자국이 보이는 끝(칸마다)과 밝은 등줄 — 그림에서 밝기 가중으로 잰 값
const REACH=[75,190,322,364,360,364,60,58],RIDGE=[[57,192],[88,198],[108,203],[148,206],[168,207.5],[188,207.5],[208,206.5],[228,204],[248,200],[268,195.5],[288,190],[308,182.5],[328,172.5],[348,159],[364,146]],ridge=x=>{let i=1;while(i<RIDGE.length-1&&RIDGE[i][0]<x)i++;const [a,b]=[RIDGE[i-1],RIDGE[i]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);};
// 게임의 그리기 기록기(DrawCommands)에서 이 겹이 쓰는 만큼
class Rec{constructor(){Object.assign(this,{commands:[],m:[1,0,0,1,0,0],st:[],globalAlpha:1,globalCompositeOperation:'source-over',filter:'none',owner:null});}
 save(){this.st.push([this.m.slice(),this.globalAlpha,this.globalCompositeOperation,this.filter]);}restore(){[this.m,this.globalAlpha,this.globalCompositeOperation,this.filter]=this.st.pop();}
 mul(a,b,c,d,e,f){const m=this.m;this.m=[m[0]*a+m[2]*b,m[1]*a+m[3]*b,m[0]*c+m[2]*d,m[1]*c+m[3]*d,m[0]*e+m[2]*f+m[4],m[1]*e+m[3]*f+m[5]];}translate(x,y){this.mul(1,0,0,1,x,y);}rotate(a){const c=Math.cos(a),s=Math.sin(a);this.mul(c,s,-s,c,0,0);}scale(x,y){this.mul(x,0,0,y,0,0);}
 point(x,y){const m=this.m;return [m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];}scope(meta,run){const o=this.owner;this.owner=meta;try{run();}finally{this.owner=o;}}
 drawImage(im,...a){this.commands.push({sourceRect:a.slice(0,4),points:[this.point(a[4],a[5]),this.point(a[4]+a[6],a[5]),this.point(a[4]+a[6],a[5]+a[7]),this.point(a[4],a[5]+a[7])],alpha:this.globalAlpha,op:this.globalCompositeOperation,filter:this.filter,owner:this.owner});}}
// 게임 차례: 시간이 흐르고(tick) → 2D 그림을 적고(이때 아는 칼은 앞 장면까지) → 3D 를 그린다
function layer(S,plain){const W=S.W,{T,camera}=S,v=new T.Vector3(),out=[];Object.assign(W,{effects:[],drawEffect(){},tick(){},TILE:34,zoom:1,started:true,readyImage:()=>({image:{naturalWidth:CELL*8,naturalHeight:CELL}}),project:(x,y)=>{v.set(x,0,y).project(camera);return {x:(v.x+1)/2*PX*10,y:(1-v.y)/2*PX*10};}});
 W.__STORYWORLD_PHASE1__.controller.state.three.renderer={domElement:{clientWidth:PX*10,clientHeight:PX*10}};W.__STORYWORLD_SKILL_FX_R292__={row:()=>({scale:3.6,frames:8,blend:'screen'})};vm.runInContext(CODE,W,{filename:FILE});S.pump();
 return {out,draw(){W.tick(S.dt);let c=new Rec();if(plain){const r=c;c={calls:0};for(const k of ['save','restore','translate','rotate','scale'])c[k]=(...a)=>r[k](...a);Object.assign(c,{globalAlpha:1,filter:'none',globalCompositeOperation:'source-over',drawImage(){c.calls++;}});}W.ctx=c;for(const e of W.effects.slice())W.drawEffect(e);out.push({t:W.time,c:c.commands||[],calls:c.calls||0});},api:()=>W.__STORYWORLD_HWANDO_ARC_FOLLOW_R1353__};}
async function shoot(sec,fn,hz,plain){let L=null;const F=await film(sec,fn,{hz,dressed:S=>{L=L||layer(S,plain);S.dt=1/hz;L.draw();}});return {F:F.after,L,at:t=>L.out.find(o=>Math.abs(o.t-t)<1e-6)};}
const scr=p=>[(p[0]-p[2])*Math.SQRT1_2*M,((p[0]+p[2])*Math.SQRT1_2*.5-p[1]*Math.cos(Math.PI/6))*M],gap=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
// 두 장면 사이 칼끝이 지나간 자리(손 둘레로 고르게 돌린 것)
function between(a,b,N=24){const u=mul(sub(a.J.tip,a.J.grip),1/len(sub(a.J.tip,a.J.grip))),w=mul(sub(b.J.tip,b.J.grip),1/len(sub(b.J.tip,b.J.grip))),la=len(sub(a.J.tip,a.J.grip)),lb=len(sub(b.J.tip,b.J.grip)),t=Math.acos(Math.min(1,Math.max(-1,dot(u,w)))),s=Math.sin(t),o=[];for(let k=0;k<=N;k++){const f=k/N,d=s<1e-3?w:add(mul(u,Math.sin((1-f)*t)/s),mul(w,Math.sin(f*t)/s));o.push(scr(add(add(mul(a.J.grip,1-f),mul(b.J.grip,f)),mul(d,la+(lb-la)*f))));}return o;}
// 그려진 등줄의 화면 자리(칸마다 보이는 만큼)와 그 밝기
function drawn(cs,org){const P=[];for(let x=60;x<=364;x+=8)for(const c of cs){const fr=Math.floor(c.sourceRect[0]/CELL+1e-6),sx=c.sourceRect[0]-fr*CELL;if(x<sx||x>=sx+c.sourceRect[2]||x>REACH[fr])continue;const fx=(x-sx)/c.sourceRect[2],fy=(ridge(x)-c.sourceRect[1])/c.sourceRect[3],m=(p,q,f)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f],[a,b,d,e]=c.points,q=m(m(a,b,fx),m(e,d,fx),fy);P.push({p:[q[0]-org[0],q[1]-org[1]],a:c.alpha,x,fr});}return P;}
const NAMES=['내려베기','올려베기','찌르기','횡베기','감아베기','정수리 내려치기','역횡베기','낮게 찌르기'];
(async()=>{for(const hz of [60,30,20]){if(only&&only!==String(hz))continue;const step=Math.round(29/60*hz),{F,L}=await shoot(8*step/hz+.4,(t,i)=>({foe:[1.45,-1.45],attack:i>=0&&i%step===0&&i<8*step}),hz),O=L.out.slice(-F.length),org=[PX*5,PX*5],V=F.map((f,i)=>i?len(sub(rel(f,f.J.tip),rel(F[i-1],F[i-1].J.tip)))*hz:0);
  const far=[],late=[],cover=[],lead=[],tail=[],gone=[],tip=[],none=[],join=[];
  for(let m=0;m<8;m++){const A=m*step,B=Math.min(F.length,A+step),fast=[];for(let i=A+1;i<B;i++)if(V[i]>=24&&F[i].u-F[A].u<.34)fast.push(i);if(!fast.length)continue;const z=fast[fast.length-1],nm=NAMES[m],road=[],core=[];for(let i=A+1;i<Math.min(B,z+2);i++){const q=between(F[i-1],F[i]);road.push(...q);if(fast.includes(i))core.push(...q);}
   const life=[];for(let i=fast[0];i<Math.min(F.length,z+Math.ceil(.42*hz));i++){const cs=O[i].c.filter(c=>c.owner?.r1353);if(cs.length)life.push([i,drawn(cs,org),cs]);}if(!life.length){none.push(nm);continue;}
   const share=P=>core.filter(q=>P.some(({p,a})=>a>=.2&&gap(p,q)<.12*M)).length/core.length,sh=life.map(([,P])=>share(P)),full=life[sh.findIndex(v=>v>=.8)]||life[sh.indexOf(Math.max(...sh))],P=full[1];
   far.push([nm,r3(Math.max(...P.map(({p})=>Math.min(...road.map(q=>gap(p,q)))))/M)]);cover.push([nm,r2(Math.max(...sh))]);late.push([nm,r3((full[0]-z)/hz)]);
   const front=P.filter(q=>q.x>=330).map(q=>q.a),back=P.filter(q=>q.x<=90).map(q=>q.a);lead.push([nm,r2(Math.max(0,...front))]);tail.push([nm,r2(Math.max(...back)/Math.max(.01,...front))]);
   gone.push([nm,r3((life[life.length-1][0]-z)/hz)]);if(P.length){const e=P[P.length-1].p;tip.push([nm,r3(Math.min(...between(F[full[0]-2]||F[0],F[full[0]-1]||F[0]).slice(-1).map(q=>gap(e,q)))/M)]);}
   for(const [,,cs] of life)for(let i=1;i<cs.length;i++)if(Math.abs(cs[i].sourceRect[0]-cs[i-1].sourceRect[0]-cs[i-1].sourceRect[2])<1e-6)join.push(Math.max(gap(cs[i-1].points[1],cs[i].points[0]),gap(cs[i-1].points[2],cs[i].points[3])));}
  const worst=(a,f)=>a.length?a.reduce((x,y)=>f(y[1],x[1])?y:x):null,big=(a,b)=>a>b,small=(a,b)=>a<b,w=`${hz}fps `;
  ok(none.length<=(hz===20?2:0),w+'여덟 베기마다 반월이 나옴 [안 나온 베기]',none);ok(far.every(a=>a[1]<=.10),w+'반월의 밝은 줄이 칼끝이 지나간 길에서 10cm 안(모델 m)',worst(far,big));
  ok(late.every(a=>a[1]<=1/hz+.002),w+'다 자란 반월이 칼이 멎기 전이나 바로 다음 장면에 보임(초, 칼이 멎은 때 = 0)',worst(late,big));ok(cover.every(a=>a[1]>=.8),w+'칼끝이 빠르게 지난 길의 여덟 할 넘게 덮음',worst(cover,small));
  ok(lead.every(a=>a[1]>=.75),w+'앞날(칼 쪽)이 또렷함(불투명도 .75 넘게, 뒤에 공통 규칙이 .67 로 누름)',worst(lead,small));ok(tail.every(a=>a[1]<=.6),w+'꼬리는 앞날보다 옅음(여섯 할 아래)',worst(tail,big));ok(tip.every(a=>a[1]<=.12),w+'베는 동안 앞날 끝이 앞 장면의 칼끝에 붙어 있음(m)',worst(tip,big));
  ok(gone.every(a=>a[1]<=.23&&a[1]>=.08),w+'칼이 멎은 뒤 .08~.23초에 사라짐',[worst(gone,small),worst(gone,big)]);ok(join.length>0&&Math.max(...join)<.01,w+'조각 사이가 벌어지거나 겹치지 않음(px)',join.length?r3(Math.max(...join)):null);
  ok(L.api().inspect().errors===0,w+'오류 없음',L.api().inspect().lastError);}
 if(!only||only==='그밖'){const quiet=async(nm,sec,fn)=>{const {L}=await shoot(sec,fn,60),c=L.out.reduce((s,o)=>s+o.c.filter(q=>q.owner?.r1353).length,0);ok(c===0,nm+' 동안은 반월이 없음',c);};
  await quiet('가만히 서 있기',1,()=>({foe:[1.45,-1.45]}));await quiet('달리기',1.2,()=>({move:[4.57,-4.57]}));await quiet('방향을 휙휙 바꾸며 달리기',1.5,t=>({move:Math.floor(t/.25)%2?[-4.57,4.57]:[4.57,4.57]}));for(const k of ['q','w','e','r'])await quiet(k.toUpperCase()+' 기술',2.2,cast(k,[1.6,0]));await quiet('막기',1,cast(null,[1.6,0],t=>({cast:undefined,guard:t>=0&&t<.6})));
  // 달리며 베기: 내딛기·달리기로 몸이 나아가도 반월이 칼끝 길에서 벗어나지 않는다(몸과 함께 간다)
  {const {F,L}=await shoot(1.2,(t,i)=>({move:[3.2,-3.2],attack:i===6}),60),O=L.out.slice(-F.length);let d=0,c=0;for(let i=2;i<F.length;i++){const cs=O[i].c.filter(q=>q.owner?.r1353);if(!cs.length||cs[0].sourceRect[0]<CELL*3||cs[0].sourceRect[0]>=CELL*4)continue;const b=scr([F[i].at[0],0,F[i].at[1]]),P=drawn(cs,[PX*5+b[0],PX*5+b[1]]),road=[];for(let j=Math.max(1,i-7);j<i;j++)for(const q of between(F[j-1],F[j])){const g=scr([F[j].at[0],0,F[j].at[1]]);road.push([q[0]-g[0],q[1]-g[1]]);}c++;d=Math.max(d,...P.map(({p})=>Math.min(...road.map(q=>gap(p,q)))/M));}
   ok(c>0&&d<=.16,'달리며 베어도 반월이 몸과 함께 가며 칼끝 길 위에 있음 [벗어난 m, 본 장면]',[r3(d),c]);}
  // 명령 기록기가 아닌 옛 캔버스에서도 예전처럼 한 장씩 그린다
  {const {L}=await shoot(1,(t,i)=>({foe:[1.45,-1.45],attack:i===0}),60,true),i=L.api().inspect();ok(i.errors===0&&L.out.some(o=>o.calls>0)&&L.out.every(o=>o.calls<=1),'기록기가 아닌 캔버스: 오류 없이 예전 방식(한 장)으로 그림',[i.errors,Math.max(...L.out.map(o=>o.calls))]);}
  // 길이 0·같은 자리·NaN·아주 짧은 길
  {const P=(await shoot(.1,()=>({}),60)).L.api().pure,S=P.strip;const fine=S&&[[],[[1,1]],[[1,1],[1,1]],[[1,1],[NaN,2],[2,1]],[[0,0],[1,0]]].every(p=>S(p,.2).length===0||S(p,.2).every(c=>c.q.flat().every(Number.isFinite)))&&S([[0,0],[30,10],[60,0]],.2,1).every(c=>c.q.flat().every(Number.isFinite));ok(!!fine,'경계: 빈 길·한 점·같은 자리·NaN·아주 짧은 길에서도 유한한 값');
   if(S){const a=S([[0,0],[30,14],[60,0]],.2),b=S([[0,0],[30,-14],[60,0]],.2),mid=c=>c[6].q[2][1]-c[6].q[1][1];ok(mid(a)>0&&mid(b)<0,'띠의 배가 길이 휜 바깥쪽을 봄(오른쪽으로 휜 길·왼쪽으로 휜 길)',[r2(mid(a)),r2(mid(b))]);}else ok(false,'띠의 배가 길이 휜 바깥쪽을 봄');}}
 console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);})();
