// R1589 환수검(R): 일곱 줄의 검기 선이 칼이 실제로 지나는 길 위에 그려지는가. 심사 권고 #1627 "선은 한 번에 137.5도씩 도는데 몸은 42.5도씩 돈다".
//  node r96/qa/r1589/r1589-r-lines-cpu-check.cjs   (HWANDO_BODY=r1583 은 스스로 켠다)
//  진짜 몸(qa/r1580 무대)으로 R 을 쓰게 해 칼끝이 지나는 길을 재고, 진짜 hwando-chain-r590.js 가 그 파에서 그리는 선(ctx 에 남는 변환)을 화면에서 견준다.
process.env.HWANDO_BODY=process.env.HWANDO_BODY||'r1583';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const {stage,ALL,eye,FACE,side}=require('../r1585/eye.cjs'),SRC=f=>path.resolve(__dirname,'../../client-source',f);
let n=0,bad=0;const ok=(c,m,v)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(v===undefined?'':' '+JSON.stringify(v)));};
const D=180/Math.PI,r1=v=>+v.toFixed(1),WAVE=[1,2,3,4,5,6,7].map(i=>.14+.14*i),SWING=[[.231,.290],[.316,.400],[.447,.551],[.632,.713],[.787,.857],[.942,1.010],[1.063,1.122]];/* 칼끝이 마지막으로 느려진 때(감아올림이 끝난 때)부터 닿아 멈추는 때까지. 240장면으로 잰 값 */
// 그림: 시트의 칸 안에서 벤 자국이 놓인 자리(4~7번째 칸을 실제로 잰 값). 그림이 바뀌면 다시 잴 것
const SHEET='assets/r590/hwando-a-draw-cut.webp',INK={from:[40,188],to:[228,157]};
{const h=crypto.createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'../../runtime-text',SHEET))).digest('hex').slice(0,16);ok(h==='1dff74fcde648100','벤 자국 시트가 잰 그림 그대로',h);}
// 게임 투영(확대 1): 땅은 32·16, 높이는 카메라가 30도 내려다보는 만큼
const TILE=32,RISE=Math.sqrt(1.5),scr=(x,y,h)=>({x:(x-y)*TILE,y:(x+y)*TILE/2-h*TILE*RISE});
// 가짜 엔진에 진짜 연계 코드를 싣는다. 그림을 그리는 순간의 변환을 모두 적는다
function chain(world){const lines=[];let M=[1,0,0,1,0,0];const st=[],mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
 const ctx={filter:'none',globalAlpha:1,save(){st.push([M,this.filter,this.globalAlpha]);},restore(){[M,this.filter,this.globalAlpha]=st.pop();},translate(x,y){M=mul(M,[1,0,0,1,x,y]);},rotate(a){M=mul(M,[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0]);},scale(x,y){M=mul(M,[x,0,0,y,0,0]);},
  drawImage(im,sx,sy,sw,sh,dx,dy){if(/brightness\(0\./.test(this.filter)||!String(im.src).endsWith('draw-cut.webp'))return;const at=([u,v])=>{const x=u-(sx%256)+dx,y=v-(sy%256)+dy;return [M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]];};lines.push({a:at(INK.from),b:at(INK.to),cell:Math.floor(sy/256)*6+Math.floor(sx/256),axis:Math.atan2(M[1],M[0]),pivot:[M[4],M[5]]});}};
 const g={window:{__STORYWORLD_FX_SPRITES_R106__:{on:()=>true,draw(){},along(){}},__STORYWORLD_HWANDO_ACTS_R1585__:world.acts},localStorage:{getItem:()=>null,setItem(){}},console,Math,JSON,Set,Map,WeakMap,WeakSet,Array,Object,String,Number,Error,Date,Promise,get time(){return world.time();},TILE,zoom:1,room:{props:[],enemies:[]},zone:'z',settings:{},effects:[],player:world.player,target:null,project:(x,y)=>scr(x,y,0),actorHeight:()=>60*1.06,liveEnemies:()=>[],damageable3:()=>true,blocked:()=>false,clearLine:()=>true,attackPower:()=>1,hitEnemy:()=>true,floatText(){},nearestEnemy:()=>null,storyAim22:()=>0,fx(){},drawEffect(){},tick(){},enterRegion:async()=>true,sound(){},basicAttack(){},special(){},readyImage:p=>({ready:true,image:{src:p}}),ensureImages:()=>Promise.resolve(),ctx};
 vm.createContext(g);vm.runInContext(fs.readFileSync(process.env.CHAIN||SRC('hwando-chain-r590.js'),'utf8'),g);
 return {wave:(ang)=>g.fx('storySourceSkill',world.player.x,world.player.y,{storyWER:true,sourceHero:'hwando',sourceSlot:'r',stage:'release',castId:'c1',size:3.3,visualWorldAngle35:ang}),lines:()=>{lines.length=0;const s=g.effects.find(e=>e&&e.r590Sentinel);if(s)g.drawEffect(s);return lines.slice();},live:()=>g.effects.length};}
// 길의 큰 축: 길이로 무게를 준 점들의 주축
function axis(P){let L=0,mx=0,my=0;const S=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);S.push([(a[0]+b[0])/2,(a[1]+b[1])/2,l]);L+=l;}for(const s of S){mx+=s[0]*s[2]/L;my+=s[1]*s[2]/L;}let xx=0,yy=0,xy=0;for(const s of S){const x=s[0]-mx,y=s[1]-my,w=s[2]/L;xx+=w*x*x;yy+=w*y*y;xy+=w*x*y;}const t=.5*Math.atan2(2*xy,xx-yy),d=Math.hypot((xx-yy)/2,xy),e=(xx+yy)/2;return {a:t,mid:[mx,my],big:Math.sqrt(e+d),small:Math.sqrt(Math.max(0,e-d)),L,S};}
const off=(a,b)=>{const d=Math.abs(((a-b)*D%180+180)%180);return Math.min(d,180-d);};
async function play(face,o={}){const hz=o.hz||60,run=!!o.run,f=FACE[face],aim=Math.atan2(f[1],f[0]),S=await stage({files:ALL,passes:true,lunge:true}),out=[],tip=[];let look=null,next=0;
 const W=S.W,player=S.player,acts=o.bare?undefined:W.window?.__STORYWORLD_HWANDO_ACTS_R1585__||W.__STORYWORLD_HWANDO_ACTS_R1585__,C=chain({acts,player,time:()=>W.time});
 for(let i=-Math.round(.6*hz);i<=1.32*hz;i++){const u=i/hz,inp={foe:run?[f[0]*3,f[1]*3]:f};if(i<0)player.direction=side(f);/* 쓰기 전부터 적 쪽을 보고 있다 */if(run)inp.move=[Math.cos(aim)*6.47,Math.sin(aim)*6.47];if(i===0)inp.cast={k:'r',still:!run};
  if(next<7&&u>=WAVE[next]-1e-9){C.wave(aim);out.push({n:next,x:player.x,y:player.y,u});next++;}
  S.step(1/hz,inp,s=>{look=look||eye(s);const q=look();tip.push({u,x:q.J.tip[0]-q.root[0],y:q.J.tip[2]-q.root[1],h:q.J.tip[1]});});
  for(const w of out)if(!w.line&&u>=w.u){const L=C.lines();w.line=L[w.n===out.length-1?L.length-1:0]||L[0];w.all=L.length;}}
 const K=S.scale;for(const w of out){const [t0,t1]=SWING[w.n],mid=t=>{let i=tip.findIndex(q=>q.u>=t);if(i<1)i=1;const a=tip[i-1],b=tip[i],k=(t-a.u)/(b.u-a.u);return ['x','y','h'].map(j=>(a[j]+(b[j]-a[j])*k)*K);};w.way=[mid(t0),...tip.filter(q=>q.u>t0&&q.u<t1).map(q=>[q.x*K,q.y*K,q.h*K]),mid(t1)];}
 return out;}
/* 견줄 칼길은 늘 초당 240장면으로 잰 것(장면이 드문드문하면 휜 길이 몇 점으로 끊겨 재는 쪽이 틀린다) */
const TRUE={},judge=(w,key)=>{const l=w.line,A=axis(TRUE[key][w.n].map(q=>{const s=scr(w.x+q[0],w.y+q[1],q[2]);return [s.x,s.y];}));if(!l)return null;const dx=l.b[0]-l.a[0],dy=l.b[1]-l.a[1],L=Math.hypot(dx,dy),th=Math.atan2(dy,dx),gap=A.S.reduce((s,p)=>s+Math.abs((p[0]-l.a[0])*dy-(p[1]-l.a[1])*dx)/L*p[2],0)/A.L,best=A.S.reduce((s,p)=>s+Math.abs((p[0]-A.mid[0])*Math.sin(A.a)-(p[1]-A.mid[1])*Math.cos(A.a))*p[2],0)/A.L;return {ang:off(th,A.a),clear:A.big/Math.max(1e-6,A.small),gap,best,L,along:((l.a[0]+l.b[0])/2-A.mid[0])*Math.cos(th)+((l.a[1]+l.b[1])/2-A.mid[1])*Math.sin(th)};};
(async()=>{
 for(const [name,o,faces] of [['서서',{hz:240},[0,1,2,3,4,5,6,7]],['달리며',{hz:240,run:true},[0,1,2,3,4,5,6,7]],['서서 60장면',{hz:60},[0,3,5]],['서서 30장면',{hz:30},[1,4,6]],['달리며 30장면',{hz:30,run:true},[2,7]]]){const rows=[];
  for(const face of faces){const key=face+(o.run?'r':'s'),W=await play(face,o);if(o.hz===240)TRUE[key]=W.map(w=>w.way);W.forEach(w=>rows.push({face,n:w.n+1,...judge(w,key)}));}
  const sure=rows.filter(r=>r.clear>=2.1)/* 둥글게 휘어 큰 축이 뚜렷하지 않은 길은 아래의 '칼길 위에 놓인다'로만 본다 */,worst=(k,L=rows)=>L.reduce((a,b)=>b[k]>a[k]?b:a);
  ok(rows.length===rows.filter(r=>r.L>0).length&&rows.length===7*faces.length,name+': 일곱 파마다 선이 하나씩 그려진다',rows.length);
  {const w=worst('ang',sure);ok(w.ang<=25,name+': 선의 기울기가 칼이 지나는 길과 25도 안에서 맞는다 [가장 큰 차 도, 보는 쪽, 몇 번째 베기, 길쭉한 길 수]',[r1(w.ang),w.face,w.n,sure.length]);}
  {const w=rows.map(r=>({...r,more:r.gap-r.best})).reduce((a,b)=>b.more>a.more?b:a);ok(w.more<=9,name+': 선이 칼길 위에 놓인다 [칼길에서 선까지 고른 거리가 가장 잘 놓은 선보다 먼 만큼 px, 보는 쪽, 몇 번째]',[r1(w.more),w.face,w.n]);}
  {const w=rows.map(r=>({...r,al:Math.abs(r.along)})).reduce((a,b)=>b.al>a.al?b:a);ok(w.al<=26,name+': 선의 한가운데가 칼길 한가운데 가까이 있다 [길이 쪽으로 벗어난 px, 보는 쪽, 몇 번째]',[r1(w.al),w.face,w.n]);}
  ok(rows.every(r=>r.L>=70&&r.L<=190),name+': 선이 한눈에 보일 만큼 길고 화면을 덮지는 않는다 [가장 짧은·긴 px]',[Math.round(Math.min(...rows.map(r=>r.L))),Math.round(Math.max(...rows.map(r=>r.L)))]);}
 // 3D 몸이 없을 때(2D 영웅, 예전 몸): 예전처럼 황금비 각으로 돌며 그린다. 시트를 놓는 점과 돌리는 각이 예전 식과 같아야 한다
 {const W=await play(1,{bare:true}),aim=Math.atan2(FACE[1][1],FACE[1][0]);let turn=0,far=0;for(const w of W){const a=aim+(w.n+1)*2.39996,R=3.3*TILE*.55,d=[Math.cos(a)*R,Math.sin(a)*R*.5],c=scr(w.x,w.y,0),l=w.line;turn=Math.max(turn,Math.abs(Math.atan2(Math.sin(l.axis-Math.atan2(d[1],d[0])),Math.cos(l.axis-Math.atan2(d[1],d[0]))))*D);far=Math.max(far,Math.hypot(l.pivot[0]-(c.x-d[0]),l.pivot[1]-(c.y-60*1.06*.3-d[1])));}ok(W.length===7&&turn<.01&&far<.01,'3D 몸이 없으면 예전 선 그대로(황금비 각) [돌린 각의 차 도, 놓은 점의 차 px]',[+turn.toFixed(4),+far.toFixed(4)]);}
 console.log('R1589 환수검 선 검사 '+(n-bad)+' 통과, 실패 '+bad+' / 모두 '+n);process.exit(bad?1:0);
})();
