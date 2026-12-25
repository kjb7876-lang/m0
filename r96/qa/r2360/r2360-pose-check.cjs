// R2360 보스가 큰 기술 뒤 멈춰 선 1.2초의 자세(심사 권고 2026-12-25: "굳은 것도 지친 것도 아닌, 그냥 서 있는 모습").
//  앞(영웅 쪽)으로 6~8도 숙이고 숨이 커지고 느려진다. 끝나기 0.2초 전부터 몸을 세운다. 글자·새 표시는 없다. 그리기 명령의 네 점으로 잰다(CPU, 화면 검증 아님).
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..'),src=fs.readFileSync(path.join(R,'client-source','boss-motion-r620.js'),'utf8');
let passed=0,failed=0;const check=(m,c,d)=>{console.log((c?'PASS ':'FAIL ')+m+(c?'':' '+JSON.stringify(d)));c?passed++:failed++;};
const IMG=k=>({src:'http://x/m0/assets/r104/bosses/mb-dist01-p'+k+'.webp',k});
function world({store={},roomId='dist01',pre=''}={}){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,Set,Symbol,isFinite,performance:{now:()=>0},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}}};ctx.window=ctx;vm.createContext(ctx);
 ctx.__IMG=IMG;
 vm.runInContext(`var time=0,room={id:${JSON.stringify(roomId)},enemies:[]},player={x:0,y:0},ctx={commands:[]};
  const __cache={};var __sheetReady=true,__added=[];function addImage(p){__added.push(p);}function readyImage(p){if(String(p).includes('assets/r620/'))return __sheetReady?{ready:true,image:{src:p}}:null;const m=/-p([1-4])\\./.exec(p);return m?{ready:true,image:__IMG(+m[1])}:null;}
  // 엔진 몸: 발밑(100,200), 키 100. 공격이면 경과 시간으로 열쇠 자세, 걷기 중 p1 이 끼어드는 상황은 e.__pose 로 강제.
  function drawEnemy(e){const k=e.__pose?e.__pose(time):(e.attack?(e.attack.elapsed<.35?1:e.attack.elapsed<.5?2:3):4);const im=__IMG(k);
   ctx.commands.push({kind:'image',owner:{kind:'enemy'},image:im,sourcePath:'assets/r104/bosses/mb-dist01-p'+k+'.webp',sourceRect:[0,0,477,447],style:{globalAlpha:1},points:[[50,100],[150,100],[150,200],[50,200]]});
   ctx.commands.push({kind:'fill',owner:{kind:'enemy'},style:{fillStyle:'#f00'},paths:[{points:[[80,205],[120,205],[120,208],[80,208]]}]});}`,ctx);
 if(pre)vm.runInContext(pre,ctx);vm.runInContext(src,ctx);return ctx;}
const run=(c,s)=>vm.runInContext(s,c);
const API=c=>c.__STORYWORLD_BOSS_MOTION_R620__;
// dt 마다 그리고, 마지막 몸 명령(유령 제외)·전체 명령을 돌려준다
function frames(c,e,secs,{dt=1/30,step=null}={}){const out=[];for(let t=0;t<secs-1e-9;t+=dt){run(c,`time+=${dt}`);if(step)step(e,t);run(c,'ctx.commands.length=0');c.drawEnemy(e);const cm=run(c,'ctx.commands');const body=cm.find(k=>k.kind==='image'&&!k.r620Ghost);out.push({body:JSON.parse(JSON.stringify(body.points)),src:body.sourcePath,rect:body.sourceRect,ghost:cm.filter(k=>k.r620Ghost).map(k=>({src:k.sourcePath,a:k.style.globalAlpha})),bar:JSON.parse(JSON.stringify(cm.find(k=>k.kind==='fill').paths[0].points))});}return out;}
const H=f=>f.body[3][1]-f.body[0][1],TOPX=f=>(f.body[0][0]+f.body[1][0])/2,FOOT=f=>[(f.body[2][0]+f.body[3][0])/2,(f.body[2][1]+f.body[3][1])/2];
const range=a=>Math.max(...a)-Math.min(...a);
const boss=o=>({id:'b',nativeId:'mb-dist01',name:'보라검천사',boss:false,midboss:true,x:3,y:3,hp:100,hitTimer:0,...o});

const lean=f=>Math.atan2(TOPX(f)-FOOT(f)[0],H(f))*180/Math.PI,avg=a=>a.reduce((x,y)=>x+y,0)/a.length,dt=1/60;
// 0.5초 서 있다가 span 초 빈틈, 그 뒤 0.5초
const play=(o={},span=1.2,px=6,step,opt)=>{const c=world(opt),e=boss(o);run(c,`player.x=${px};player.y=3`);frames(c,e,.5,{dt});e.r2360Open=run(c,'time')+span;const A=frames(c,e,span,{dt,step}),B=frames(c,e,.5,{dt});return {A,B,c,e};};
{const {A,B,c}=play(),mid=A.slice(30,57).map(lean);
 check('앞으로 6~8도 숙인다',mid.every(v=>v>=5.5&&v<=8.5)&&avg(mid)>=6&&avg(mid)<=8,[Math.min(...mid),Math.max(...mid)]);
 check('발은 제자리',[...A,...B].every(f=>Math.abs(FOOT(f)[0]-100)<.6&&Math.abs(FOOT(f)[1]-200)<.6));
 check('끝날 때는 몸을 거의 세웠다',Math.abs(lean(A[A.length-1]))<3,lean(A[A.length-1]));
 check('끝나기 0.25초 전까지는 숙이고 있다',lean(A[Math.floor((1.2-.25)*60)])>5,lean(A[Math.floor((1.2-.25)*60)]));
 check('끝난 뒤에는 평소대로',B.slice(20).every(f=>Math.abs(lean(f))<1.5));
 let j=0;const L=[...A,...B];for(let i=1;i<L.length;i++)j=Math.max(j,Math.abs(TOPX(L[i])-TOPX(L[i-1])));check('튀지 않는다(한 장에 키의 2.5% 안)',j<2.5,j);
 check('오류 없음',API(c).inspect().stats.errors===0,API(c).inspect().lastError);}
{const {A}=play({},1.2,0),m=A.slice(30,57).map(lean);check('영웅이 왼쪽이면 왼쪽으로 숙인다',m.every(v=>v<=-5.5&&v>=-8.5),[Math.min(...m),Math.max(...m)]);}
{const c=world(),e=boss();const I=range(frames(c,e,6,{dt}).slice(60).map(H));const {A}=play({},8),b=A.slice(60,420).map(H),T9=range(b);
 check('숨 쉬는 폭이 평소의 1.35~1.7배',T9/I>=1.35&&T9/I<=1.7,[I,T9]);
 const peaks=a=>{let n=0;for(let i=1;i<a.length-1;i++)if(a[i]>a[i-1]&&a[i]>=a[i+1])n++;return n;};const p1=peaks(frames(world(),boss(),12,{dt}).slice(60).map(H)),p2=peaks(play({},13).A.slice(60,720).map(H));check('숨이 평소보다 느리다',p2<p1&&p2>=3,[p1,p2]);}
{const {A}=play({},1.2,6,(e,t)=>{e.hitTimer=t>.5&&t<.6?.1:0;}),m=A.slice(31,57).map(lean);check('맞아도 숙인 자세가 풀리지 않는다',m.every(v=>v>1.5)&&m.some(v=>v>5.5),[Math.min(...m),Math.max(...m)]);}
{const {A}=play({attack:{elapsed:0,angle:0,shape154:{windup:.35}}},1.2,6,e=>{e.attack.elapsed+=dt;}),base=(()=>{const c=world(),e=boss({attack:{elapsed:0,angle:0,shape154:{windup:.35}}});run(c,'player.x=6;player.y=3');frames(c,e,.5,{dt});return frames(c,e,1.2,{dt,step:e=>{e.attack.elapsed+=dt;}});})();check('공격 중이면 공격 몸짓 그대로',A.every((f,i)=>Math.abs(lean(f)-lean(base[i]))<.01));}
for(const [n,v] of [['지난',-1],['깨진(NaN)',NaN],['없는',undefined]]){const c=world(),e=boss();run(c,'player.x=6;player.y=3');e.r2360Open=v;check(n+' 값에는 반응하지 않는다',frames(c,e,1,{dt}).every(f=>Math.abs(lean(f))<1.5));}
{const {A}=play({midboss:false});check('일반 몹은 그대로',A.every(f=>Math.abs(lean(f))<.01));}
{const {A}=play({},1.2,6,null,{store:{'storyworld.r620.bossmotion':'{"on":false}'}});check('몸 움직임을 끄면 그대로',A.every(f=>Math.abs(lean(f))<.01));}
for(const fps of [20,144]){const c=world(),e=boss();run(c,'player.x=6;player.y=3');frames(c,e,.5,{dt:1/fps});e.r2360Open=run(c,'time')+1.2;const A=frames(c,e,1.2,{dt:1/fps}),at=q=>lean(A[Math.min(A.length-1,Math.floor(q*fps))]);check('초당 '+fps+'장에서도 같은 자세',at(.6)>5.5&&at(.6)<8.5&&Math.abs(lean(A[A.length-1]))<3,[at(.6),lean(A[A.length-1])]);}
console.log(JSON.stringify({passed,failed}));process.exit(failed?1:0);
