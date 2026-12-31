// R4290 눈: 한 장면씩 보며 고장을 알아본다. 게임을 모르는 순수 계산이라 Node 검사·Node 놀이·브라우저 놀이가 함께 쓴다.
//  장면 f = {t, p:{x,y,hp,max,want:[화면 방향]|null,busy:기술·점멸,bound:속박,wall}, guide, kills, phase, dealt:보스를 때린 횟수, errors:[새 오류 글], foes:[{id,name,x,y,hp,max,big,plain,atk:준비·공격 중,com:끊기지 않고 나간 공격,knock,hit,awake,los,wall}]}
(function(root){'use strict';
const WHY={'gate-skip':'보스 구역이 열리기 전에 그 안에 들어가 있음','through-wall':'보이지 않는(문·벽 너머) 보스가 체력 4분의 1 넘게 깎임',frozen:'창도 컷신도 없는데 게임 시간이 15초 넘게 멈춤',nan:'숫자가 깨짐','error':'게임 오류','hero-stuck':'영웅이 끼어 못 움직임','guide-stall':'길잡이가 멈춰 섬','no-progress':'90초 동안 아무 진행이 없음','hero-in-wall':'영웅이 벽 안에 있음','mob-in-wall':'몹이 벽 안에 있음','mob-idle':'깨어난 몹이 코앞에서 가만히 있음','mob-jump':'보통 몹이 순간이동','hero-jump':'기술 없이 영웅이 튐','big-hit':'한 대에 체력 45% 넘게 잃음','sudden-death':'1.5초 안에 7할에서 쓰러짐','boss-immune':'때려도 보스 체력이 30초 동안 안 줄어듦','boss-idle':'보스가 곁에서 20초 동안 공격하지 않음','mob-pinned':'적의 공격이 절반 넘게 끊김','too-easy':'하드·헬 보스가 너무 쉬움','too-hard':'쉬움인데 세 번 쓰러짐','tier-flip':'하드가 보통보다 덜 아픔','hero-spin':'영웅이 한 바퀴 헛돎','mob-flicker':'몹이 좌우로 깜빡임'};
const D=180/Math.PI,W=a=>Math.atan2(Math.sin(a),Math.cos(a)),CAM=Math.PI/4,fin=Number.isFinite,hyp=Math.hypot;
class Watch{
 constructor(o={}){this.o={again:30,...o};this.found=[];this.n=0;this.at={};this.M=new Map();this.st={};this.hist=[];this.atkS=0;this.cut=0;this.commit=0;}
 hit(k,t,who,msg,x){const key=k+'|'+(k==='error'?msg:who||'');if(this.at[key]!==undefined&&(k==='error'||t-this.at[key]<this.o.again))return;this.at[key]=t;this.found.push({k,t:+(+t).toFixed(2),frame:this.n,who:who||'',msg:msg||WHY[k],...x});}
 // 조건이 sec 초 이어지면 한 번. 이어지지 않으면 처음부터
 hold(key,on,t,sec){const S=this.st;if(!on){delete S[key];return false;}S[key]??=t;return t-S[key]>sec-1e-6;}
 see(f){const {t,p}=f,q=this.last;this.n++;
  for(const m of f.errors||[])this.hit('error',t,'',String(m).slice(0,300));
  if(![p.x,p.y,p.hp].every(fin)){this.hit('nan',t,'영웅','x '+p.x+' y '+p.y+' 체력 '+p.hp);this.last=null;return;}
  const at={x:+p.x.toFixed(1),y:+p.y.toFixed(1)};
  // 게임 시간이 멈춘 동안은 다른 것을 재지 않는다
  if(f.clock!==undefined){const go=f.clock!==this.clk;this.clk=f.clock;if(this.hold('fz',!go&&!f.open&&p.hp>0,t,15)){this.hit('frozen',t,'',undefined,at);}if(!go){for(const k of Object.keys(this.st))if(k!=='fz')this.st[k]?.t!==undefined?this.st[k].t+=t-(this.pt??t):this.st[k]+=t-(this.pt??t);for(const S of [this.stuck,this.gs,this.pg])if(S)S.t+=t-(this.pt??t);this.pt=t;return;}}this.pt=t;
  if(q){const step=hyp(p.x-q.p.x,p.y-q.p.y),lost=q.p.hp-p.hp;
   if(step>1.6&&!p.busy&&!q.p.busy)this.hit('hero-jump',t,'영웅',WHY['hero-jump']+' '+step.toFixed(1)+'칸',at);
   if(lost>.45*p.max)this.hit('big-hit',t,f.by||'','한 대에 '+Math.round(lost/p.max*100)+'%'+(f.by?' ('+f.by+')':''),at);}
  // 쓰러짐까지 걸린 때
  const H=this.hist;H.push([t,p.hp/p.max]);while(H.length&&t-H[0][0]>1.5)H.shift();if(p.hp<=0&&!(q&&q.p.hp<=0)&&H.some(h=>h[1]>=.7))this.hit('sudden-death',t,f.by||'',undefined,at);
  // 끼임: 6초 내내 걸으려 하고(잠깐 쉬는 것은 .3초까지), 서로 다른 방향 셋 넘게, 제자리
  {let S=this.stuck;const far=S&&hyp(p.x-S.x,p.y-S.y)>.35;if(p.want)this.wantAt=t;if(!p.want&&t-(this.wantAt??-9)>.3||p.bound||far||p.hp<=0)S=this.stuck=null;if(p.want&&!p.bound){S=this.stuck??={t,x:p.x,y:p.y,d:new Set()};S.d.add(p.want.join());if(t-S.t>=6&&S.d.size>=3){this.hit('hero-stuck',t,'영웅',undefined,at);this.stuck=null;}}}
  const near=f.foes.filter(e=>e.hp>0&&hyp(e.x-p.x,e.y-p.y)<9);
  {const S=this.gs;if(!f.guide||near.length||p.hp<=0||S&&hyp(p.x-S.x,p.y-S.y)>1.5)this.gs=null;if(f.guide&&!near.length&&p.hp>0){const g=this.gs??={t,x:p.x,y:p.y};if(t-g.t>=25){this.hit('guide-stall',t,'길잡이',undefined,at);this.gs=null;}}}
  if(this.hold('gs',f.early,t,3))this.hit('gate-skip',t,'영웅',undefined,at);
  if(this.hold('hw',p.wall,t,2))this.hit('hero-in-wall',t,'영웅',undefined,at);
  // 진행: 처치·단계·가장 크게 깎인 적 체력·멀리 감
  {let hp=0;for(const e of near)hp+=e.hp;const S=this.pg;if(!S||f.kills!==S.k||f.phase!==S.ph||hp<S.hp-S.hp*.02-1e-9||hyp(p.x-S.x,p.y-S.y)>6||p.hp<=0)this.pg={t,k:f.kills,ph:f.phase,hp,x:p.x,y:p.y};else if(hp>S.hp)S.hp=hp;if(t-this.pg.t>=90){this.hit('no-progress',t,near[0]?.name||'','90초 동안 진행 없음 (곁의 적 '+near.length+')',at);this.pg=null;}}
  for(const e of f.foes){if(![e.x,e.y,e.hp].every(fin)){this.hit('nan',t,e.name,'x '+e.x+' y '+e.y+' 체력 '+e.hp);continue;}if(!(e.hp>0)){this.M.delete(e.id);continue;}
   const d=hyp(e.x-p.x,e.y-p.y),o=this.M.get(e.id),m={x:e.x,y:e.y,atk:e.atk,com:e.atk?(e.com||o&&o.atk&&o.com?1:0):0,knock:e.knock,hit:e.hit,hp:e.hp,t},pos={mx:+e.x.toFixed(1),my:+e.y.toFixed(1)};
   if(o&&t-o.t<.2){const step=hyp(e.x-o.x,e.y-o.y);if(e.plain&&step>1.6&&!e.knock&&!o.knock&&d<10&&hyp(o.x-p.x,o.y-p.y)<10)this.hit('mob-jump',t,e.name,WHY['mob-jump']+' '+step.toFixed(1)+'칸',{...at,...pos});
    if(e.plain&&d<9){if(e.atk&&!o.atk)this.atkS++;if(!e.atk&&o.atk){if(o.com||e.com)this.commit++;else if(e.hit||e.knock||o.hit||o.knock)this.cut++;}}}
   this.M.set(e.id,m);
   if(this.hold('w'+e.id,e.wall&&d<12,t,2))this.hit('mob-in-wall',t,e.name,undefined,{...at,...pos});
   const S=this.st['a'+e.id],still=S&&hyp(e.x-S.x,e.y-S.y)<.4,quiet=e.awake&&e.los&&!e.atk&&!e.hit&&!e.knock&&d<6&&p.hp>0;
   if(!quiet||S&&!still)delete this.st['a'+e.id];if(quiet){const s=this.st['a'+e.id]??={t,x:e.x,y:e.y};if(e.plain&&t-s.t>=12){this.hit('mob-idle',t,e.name,undefined,{...at,...pos});delete this.st['a'+e.id];}}
   if(o&&!e.big&&(e.shut??!e.los)&&e.hp<o.hp){this.tp=(this.tp||0)+(o.hp-e.hp)/e.max;if(this.tp>=3){this.hit('through-wall',t,'보통 몹','벽·문 너머로 보통 몹 세 마리 몫을 때림',{...at,...pos});this.tp=0;}}
   if(e.big){if(o&&o.hp!==undefined&&(e.shut??!e.los)&&e.hp<o.hp){const k='tw'+e.id;this.tw??={};this.tw[k]=(this.tw[k]||0)+o.hp-e.hp;if(this.tw[k]>=.25*e.max){this.hit('through-wall',t,e.name,undefined,{...at,...pos});this.tw[k]=0;}}const b=this.st['b'+e.id]??={t,hp:e.hp,n:f.dealt};if(e.hp<b.hp-1e-9||e.hp>b.hp||d>9)this.st['b'+e.id]={t,hp:e.hp,n:f.dealt};else if(t-b.t>=30&&f.dealt-b.n>=8){this.hit('boss-immune',t,e.name,undefined,{...at,...pos});delete this.st['b'+e.id];}
    if(this.hold('i'+e.id,!e.atk&&d<6&&e.awake&&p.hp>0,t,20))this.hit('boss-idle',t,e.name,undefined,{...at,...pos});}}
  if(this.atkS>=10&&this.cut+this.commit>=10&&this.cut>this.commit)this.hit('mob-pinned',t,'몹','적 공격 '+(this.cut+this.commit)+'번 가운데 '+this.cut+'번이 끊김');
  this.last=f;}
}
// ── 여러 판을 견준다. 판 r = {hero,zone,tier,mode,seed,end:'clear'|'dead'|'time',time,lost:최대 체력의 몇 배를 잃었나,low,deaths,boss:{sec}}
const HARD=new Set(['hard','hell']);
function balance(L){const out=[],by=new Map(),put=(k,r,msg)=>out.push({k,who:r.zone,msg,run:{hero:r.hero,zone:r.zone,tier:r.tier,mode:r.mode,seed:r.seed}});
 for(const r of L){if(HARD.has(r.tier)&&r.end==='clear'&&!r.deaths&&r.low>=.6&&r.boss&&r.boss.sec<=45)put('too-easy',r,`보스 ${r.boss.sec}초, 가장 낮은 체력 ${Math.round(r.low*100)}%`);
  if(r.tier==='easy'&&r.deaths>=3)put('too-hard',r,`쉬움에서 ${r.deaths}번 쓰러짐`);const k=[r.hero,r.zone,r.mode].join();if(!by.has(k))by.set(k,{});(by.get(k)[r.tier]??=[]).push(r);}
 const avg=a=>a.reduce((s,r)=>s+r.lost/Math.max(1,r.time)*60,0)/a.length;for(const g of by.values()){const n=g.normal?.filter(r=>r.end!=='time'),h=g.hard?.filter(r=>r.end!=='time');if(n?.length&&h?.length){const a=avg(n),b=avg(h);if(a>.2&&b<a*.8)put('tier-flip',h[0],`1분에 잃는 체력 보통 ${a.toFixed(2)}배, 하드 ${b.toFixed(2)}배`);}}return out;}
// ── 방향(R4270 turns.cjs 의 자를 그대로 옮김, 그 PR 이 들어가면 같은 값). S=[[초, 각]]
function zig(S,A=50,span=.5){let n=0,ref=null,dir=0,ext=0,cum=0,prev=null,extT=0,last=-9;const L=[];for(const [t,y] of S){if(prev===null){prev=y;ext=cum;extT=t;ref=cum;continue;}cum+=W(y-prev)*D;prev=y;if(dir===0){if(Math.abs(cum-ref)>=A){dir=Math.sign(cum-ref);ext=cum;extT=t;}}else if((cum-ext)*dir>0){ext=cum;extT=t;}else if(Math.abs(cum-ext)>=A){if(t-extT<=.35&&extT-last<=span){n++;L.push(+t.toFixed(2));}last=t;dir=-dir;ext=cum;extT=t;}}return {n,L};}
function flick(S){let n=0,side=0,at=-9;const L=[];for(const [t,y] of S){const x=-Math.sin(W(CAM-y)),s=x>.2?1:x<-.2?-1:side;if(s!==side&&side){if(t-at<.5){n++;L.push(+t.toFixed(2));}at=t;}side=s;}return {n,L};}
function spin(S){let n=0,cum=0,prev=null,skip=-9;const L=[],q=[];for(const [t,y] of S){if(prev!==null)cum+=W(y-prev)*D;prev=y;q.push([t,cum]);while(t-q[0][0]>1.2)q.shift();if(t>skip&&Math.abs(cum-q[0][1])>300){n++;L.push(+t.toFixed(2));skip=t+1.2;}}return {n,L};}
const API={Watch,balance,zig,flick,spin,WHY};if(typeof module==='object'&&module.exports)module.exports=API;else root.BOT_WATCH=API;
})(typeof window==='object'?window:globalThis);
