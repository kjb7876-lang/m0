// R3711 잘라 그리기(clip) — CPU 검사(화면·GPU·실기기 미검증).
//  영웅 둘레를 비우고 그리는 빛줄기처럼 테두리가 걸린 그림은, 장면마다 테두리(원 여러 개)를 삼각형으로 쪼개 하나하나 맞댔다(사몽 각성 중 장면마다 3~7ms).
//  ① 그림은 그대로: 어느 점이든 덮는 횟수가 옛 식과 같고 넓이도 같다. 옛 식(REF)은 이 파일 안에 있고 phase1 의 함수를 기대값으로 쓰지 않는다.
//  ② 일은 줄어야 한다: 같은 테두리는 한 번만 나누고, 닿지 않는 조각은 맞대지 않는다.
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');
const R=path.join(__dirname,'..','..'),PHASE=process.env.PHASE1||path.join(R,'runtime-text','dist','phase1.js');let n=0,bad=0;
const ok=(m,c,x)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c||x===undefined?'':' '+JSON.stringify(x).slice(0,300)));};
let seed=3711;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;},TAU=Math.PI*2;
(async()=>{
const three=await import(pathToFileURL(path.join(R,'hospital-three-pc','site','vendor','three','build','three.module.js')).href);
let cuts=0;const T={...three,ShapeUtils:{triangulateShape:(...a)=>{cuts++;return three.ShapeUtils.triangulateShape(...a);}}},V=p=>new three.Vector2(p[0],p[1]);
const w={},box=vm.createContext({window:w,console,performance:{now:()=>0},setTimeout,clearTimeout,document:{baseURI:'http://x/'},URL,Float32Array,Float64Array});w.window=w;vm.runInContext(fs.readFileSync(PHASE,'utf8'),box);
const P=w.StoryPhase1,projection=new P.Projection(),camera=new T.OrthographicCamera();projection.configure({width:1280,height:720,zoom:1,camX:15,camY:15,tile:34});projection.configureCamera(camera);const scene=new P.CommandScene(T,{projection,camera,spatial:true});
const pushes=run=>{const proto=vm.runInContext('Array.prototype',box),keep=proto.push;let c=0;proto.push=function(...a){c++;return keep.apply(this,a);};try{run();}finally{proto.push=keep;}return c;};
// ── 옛 식 ──
const area=p=>p.reduce((a,v,i)=>a+v[0]*p[(i+1)%p.length][1]-p[(i+1)%p.length][0]*v[1],0)/2;
const clean=pts=>{const p=[];for(const q of pts)if(!p.length||Math.hypot(q[0]-p.at(-1)[0],q[1]-p.at(-1)[1])>1e-7)p.push(q);if(p.length>1&&Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<1e-7)p.pop();return p;};
const inside=(p,q)=>{let on=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>q[1])!==(p[j][1]>q[1])&&q[0]<(p[j][0]-p[i][0])*(q[1]-p[i][1])/(p[j][1]-p[i][1])+p[i][0])on=!on;return on;};
function regions(clip){const rings=clip.paths.map(p=>clean(p.points)).filter(p=>p.length>=3&&Math.abs(area(p))>1e-7);if(clip.paths.length===1)return rings.flatMap(r=>three.ShapeUtils.triangulateShape(r.map(V),[]).map(t=>t.map(k=>r[k])));
 const par=rings.map((p,i)=>{let b=-1,s=Infinity;rings.forEach((q,j)=>{const a=Math.abs(area(q));if(j!==i&&a>Math.abs(area(p))&&inside(q,p[0])&&a<s){b=j;s=a;}});return b;}),dep=i=>par[i]<0?0:1+dep(par[i]),opp=(p,q)=>Math.sign(area(p))!==Math.sign(area(q)),out=[];
 rings.forEach((r,i)=>{if(clip.rule==='evenodd'?dep(i)%2===1:par[i]>=0&&opp(r,rings[par[i]]))return;const holes=rings.filter((p,j)=>par[j]===i&&(clip.rule==='evenodd'||opp(p,r))),all=[r,...holes].flat();for(const t of three.ShapeUtils.triangulateShape(r.map(V),holes.map(h=>h.map(V))))out.push(t.map(k=>all[k]));});return out;}
function meet(sub,clip){let out=sub;const s=Math.sign(area(clip));for(let i=0;i<clip.length&&out.length;i++){const a=clip[i],b=clip[(i+1)%clip.length],side=p=>s*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])),inn=out;out=[];inn.forEach((p,j)=>{const q=inn[(j+1)%inn.length],x=side(p),y=side(q);if(x>=-1e-7)out.push(p);if((x>=-1e-7)!==(y>=-1e-7)){const t=x/(x-y);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}});if(out.length<3)return[];}return clean(out);}
const old=c=>{const p=c.points;let tri=[[p[0],p[1],p[2]],[p[0],p[2],p[3]]];for(const clip of c.clips){const next=[];for(const t of tri)for(const r of regions(clip)){const q=meet(t,r);for(let i=1;i<q.length-1;i++)next.push([q[0],q[i],q[i+1]]);}tri=next;}return tri;};
// ── 새 결과를 그림 안 자리(uv)로 읽어 화면 자리로 되돌린다 ──
const command=(clips,points)=>({kind:'image',owner:{kind:'effect',id:'e',x:15,y:15},clips,points,sourceRect:[0,0,64,64],imageSize:[64,64],image:{width:64,height:64},style:{}});
const now=c=>{const g=scene.geometry(c);if(!g)return[];const uv=g.getAttribute('uv').array,[a,b,,d]=c.points,out=[];for(let i=0;i<uv.length;i+=2){const s=uv[i],t=1-uv[i+1];out.push([a[0]+(b[0]-a[0])*s+(d[0]-a[0])*t,a[1]+(b[1]-a[1])*s+(d[1]-a[1])*t]);}const tri=[];for(let i=0;i<out.length;i+=3)tri.push(out.slice(i,i+3));return tri;};
const sum=t=>t.reduce((a,p)=>a+Math.abs(area(p)),0),edge=(t,q)=>Math.min(...t.map((a,i)=>{const b=t[(i+1)%3],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return Math.abs((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))/l;})),cover=(tris,q)=>tris.reduce((c,t)=>c+(inside(t,q)?1:0),0);
function differ(c){const A=old(c),B=now(c),sa=sum(A),sb=sum(B);if(Math.abs(sa-sb)>Math.max(.02,sa*2e-4))return{area:[sa,sb]};const[a,b,,d]=c.points;
 for(let k=0;k<160;k++){const s=rnd(),t=rnd(),q=[a[0]+(b[0]-a[0])*s+(d[0]-a[0])*t,a[1]+(b[1]-a[1])*s+(d[1]-a[1])*t];if([...A,...B].some(t=>edge(t,q)<.01))continue;if(cover(A,q)!==cover(B,q))return{at:q,old:cover(A,q),now:cover(B,q)};}return null;}
const ring=(x,y,rx,ry,m=20,turn=1)=>({points:Array.from({length:m},(_,i)=>[x+Math.cos(turn*i/m*TAU)*rx,y+Math.sin(turn*i/m*TAU)*ry]),closed:true}),rect=(x0,y0,x1,y1)=>({points:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],closed:true});
const quad=(x,y,l,h,a)=>{const c=Math.cos(a),s=Math.sin(a);return[[x,y],[x+c*l,y+s*l],[x+c*l-s*h,y+s*l+c*h],[x-s*h,y+c*h]];};
const real=JSON.parse(fs.readFileSync(path.join(__dirname,'clips.json'),'utf8')).map(r=>command(r.clips,r.points));
{const d=real.map(differ).filter(Boolean);ok('게임에서 뽑은 테두리 '+real.length+'개: 덮는 자리와 넓이가 옛 식과 같다',!d.length,d[0]);}
{const kinds={'원 하나':()=>[{rule:'nonzero',paths:[ring(300,200,90,60)]}],'떨어진 원 셋':()=>[{rule:'nonzero',paths:[ring(150,150,60,50),ring(320,220,60,50),ring(520,300,60,50)]}],'겹친 원 둘':()=>[{rule:'nonzero',paths:[ring(280,200,90,70),ring(330,230,90,71)]}],'사각형에서 원 둘 빼기':()=>[{rule:'evenodd',paths:[rect(0,0,640,400),ring(200,160,60,50),ring(430,250,60,50)]}],
  '반대로 돈 구멍':()=>[{rule:'nonzero',paths:[rect(0,0,640,400),ring(300,200,80,60,20,-1)]}],'오목한 별':()=>[{rule:'nonzero',paths:[{points:Array.from({length:14},(_,i)=>{const r=i%2?70:170,a=i/14*TAU;return[320+Math.cos(a)*r,200+Math.sin(a)*r];}),closed:true}]}],'테두리 두 겹':()=>[{rule:'evenodd',paths:[rect(0,0,640,400),ring(300,200,70,60)]},{rule:'nonzero',paths:[ring(320,210,200,150,64)]}],'닿지 않는 원':()=>[{rule:'nonzero',paths:[ring(3000,3000,50,50)]}],'넓이 없는 선':()=>[{rule:'nonzero',paths:[{points:[[0,0],[10,0],[20,0]],closed:true}]}]};
 for(const[k,make]of Object.entries(kinds)){let f=null;for(let i=0;i<25&&!f;i++)f=differ(command(make(),quad(rnd()*600,rnd()*380,40+rnd()*600,3+rnd()*40,rnd()*TAU)));ok(k+': 아무렇게나 놓은 그림 25장이 옛 식과 같다',!f,f);}}
{let f=null;for(const m of [[0,0,640,400],[100,100,101,101]])f=f||differ(command([{rule:'nonzero',paths:[rect(...m)]}],[[0,0],[640,0],[640,400],[0,400]]));ok('테두리와 그림의 변이 겹쳐도 같다',!f,f);}
// ── 일의 양 ──
{const clip={rule:'evenodd',paths:[rect(0,0,640,400),ring(200,160,60,50),ring(430,250,60,50)]};scene.geometry(command([clip],quad(10,10,300,8,.5)));cuts=0;for(let i=0;i<30;i++)scene.geometry(command([clip],quad(10+i*8,10,300,8,.5)));ok('같은 테두리는 다시 나누지 않는다(30장에 0번)',cuts===0,cuts);}
{const clip={rule:'nonzero',paths:[ring(200,160,60,50)]};scene.geometry(command([clip],quad(0,0,9,9,0)));const far=pushes(()=>{for(let i=0;i<50;i++)scene.geometry(command([clip],quad(400,300+i,200,8,0)));})/50;ok('닿지 않는 그림은 맞대지 않는다(배열에 넣기 30번 아래)',far<30,far);}
{const clip={rule:'nonzero',paths:[ring(200,160,60,50)]},t=now(command([clip],[[0,0],[640,0],[640,400],[0,400]])).length;ok('볼록한 원은 통째로 한 번에 자른다(원 하나에 삼각형 24개 아래)',t>0&&t<=24,t);}
{const all=real.map(c=>pushes(()=>scene.geometry(c))).reduce((a,b)=>a+b,0)/real.length;ok('게임에서 뽑은 테두리 한 장에 배열 넣기가 옛 코드(1979번)의 2/3 아래',all<1979*2/3,Math.round(all));}
console.log(bad?`FAILED ${bad}/${n}`:`ALL PASS ${n}`);process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
