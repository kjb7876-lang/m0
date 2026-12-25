// R2579 환도가 빠르게 이어 벨 때 온몸이 튀지 않는다(진짜 몸 r1583, 진짜 덧씌우기 순서 = qa/r1580/stage.cjs).
//  고치기 전에는 여덟 번 누르면 기민함 7단계에서 다섯~일곱 번, 각성에서 네 번만 칼을 휘둘렀다. 누름을 다 따라가게 하니 다른 흠이 드러났다:
//  누름 표를 따라 간격에 맞춰 짧아진 베기는 시간보다 빨리 간다. 몸(R1581)은 '베기 때가 시간과 따로 움직이면 점검용으로 고른 자세'라고 보고 이음과 관성을 껐다
//  → 화면이 초당 30장 아래면 기민함 7단계(.35초)에서, 60장이어도 각성(.30초 아래)에서 발이 .6~1.1m 튀고, 다 베고 나서 발이 제자리로 안 돌아왔다.
//  기준은 r1581 K 의 한도(몸통 한 장면 .13m, 발 .2m, 디딘 발 미끄러짐 .12m/초)를 초당 빠르기(7.8, 12)로 바꿔 쓴다. 닿기까지가 .25초보다 짧으면 그 몫만큼만 더 빠를 수 있다. SRC=폴더 로 고치기 전 코드를 견준다.
process.env.HWANDO_BODY=process.env.HWANDO_BODY||'r1583';
const fs=require('fs'),path=require('path'),{stage,FILES,skate}=require('../r1580/stage.cjs'),ALL=[...FILES,'hwando-motion-r1581.js'],{hypot,max}=Math;let n=0,bad=0;
const src={};if(process.env.SRC)for(const f of ['hero-sword-combo-3d-r1347.js','hwando-motion-r1581.js'])src[f]=fs.readFileSync(path.join(process.env.SRC,f),'utf8');
const ok=(c,t,v)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+t+(v===undefined?'':' '+JSON.stringify(v)));},r2=v=>+v.toFixed(2),len=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
async function play(cd,fps){const S=await stage({files:ALL,lunge:true,interval:cd,src}),F=[],N=8,dt=1/fps;let next=.6,k=0,starts=0,late=0,was=0;const C=S.W.__STORYWORLD_SWORD_COMBO_R1347__;
 for(let i=0;i<Math.round((.6+N*cd+1.4)*fps);i++){const t=(i+1)*dt,hit=k<N&&t>=next-1e-6;if(hit){k++;next+=cd;}S.step(dt,{foe:[1.5,0],attack:hit},s=>{const f={};for(const j of ['Pelvis','Spine_Chest','Head_Hood','Sole_L','Sole_R'])f[j]=s.pos(j);F.push({t,f,s:s.soles()});});}
 let body=0,foot=0,wb='',wf='';for(let i=1;i<F.length;i++)for(const j of Object.keys(F[i].f)){const v=len(F[i].f[j],F[i-1].f[j])*fps;if(j[1]==='o'){if(v>foot){foot=v;wf=j+'@'+F[i].t.toFixed(2);}}else if(v>body){body=v;wb=j+'@'+F[i].t.toFixed(2);}}
 const K=skate(F.map(x=>x.s),dt),a=F[4].f,z=F.at(-1).f,home=max(...['Pelvis','Sole_L','Sole_R'].map(j=>len(a[j],z[j])));return {starts:C.inspect().starts,body:[r2(body),wb],foot:[r2(foot),wf],skate:r2(max(K.L.mean,K.R.mean)),home:r2(home)};}
(async()=>{for(const [name,cd] of [['기본 .54초',.54],['기민함 7단계 .35초',.351],['각성 .30초',.30],['각성 최고 .25초',.25]])for(const fps of [60,30,20,15]){const r=await play(cd,fps),t=name+' 초당 '+fps+'장: ';
  ok(r.starts===8,t+'여덟 번 누르면 여덟 번 벤다',r.starts);
  const k=.25/Math.min(.25,cd*.6);ok(r.body[0]<=7.8*k&&r.foot[0]<=12*k,t+'몸통과 발이 튀지 않는다 [몸통 m/초, 발 m/초, 한도]',[r.body,r.foot,[r2(7.8*k),r2(12*k)]]);
  ok(r.skate<=.12,t+'디딘 발이 끌리지 않는다(평균 m/초)',r.skate);ok(r.home<=.18,t+'다 베면 몸과 두 발이 제자리로 돌아온다(m)',r.home);}
 console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);})();
