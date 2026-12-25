/* R1681 길 위의 장치 67곳이 저마다 다른 일을 한다 — 장치(R1674·R1677)를 풀었을 때 적에게 일어나는 모습 아홉 가지와, 그 장치의 그림에서 떨어져 나오는 조각.
 * 사용자 2026-12-23 "지역·맵마다 고유한 공간 문법(… 환경 기믹 …)이 전투 선택지를 실제로 바꾸도록", 2026-12-24 "모든서사에피소드에맞게 맵과 전투연출및 기믹도 알아서적용".
 *  예전에는 67곳이 멎음·풀림·꾐 셋만 나눠 써서, 불을 꺼도 기둥을 무너뜨려도 적은 똑같이 서 있기만 했다.
 *  · 갈래와 힘은 그대로다: hold 3.5초 동안 치지 못함 · calm 집결 전까지 먼저 덤비지 않음 · lure 8초 동안 장치로 몰림. 체력·피해·속도·쿨다운 값은 쓰지 않고 보스·중간보스에게는 듣지 않는다.
 *  · 갈래 안에서 모습이 갈린다.
 *      hold: still 멎음(시간·인형) · grope 눈멂(불·감시가 꺼져 더듬더듬 헤맴) · topple 밀려남(무너지는 것에 밀려 비틀거림) · snare 엉킴(실·금·고리에 한데 묶임) · retreat 물러섬(신호·빗장·이름 앞에서 뒷걸음)
 *      calm: turn 돌아섬 · part 길 비킴(길 위의 분대가 옆으로 비켜섬) · stray 흩어짐(부르던 것이 사라져 둘레를 서성임)
 *      lure: noise 소리
 *  · 표(rows): 지역 → [모습, 재질]. 이어지는 두 지역은 늘 다른 모습이다. 까닭은 그 장치의 할 일과 정본 문장(region-score-r1670-data·dream-score-r1677-data)이다.
 *  · 보이는 것: 멎은 적은 몸 색이 바래고, 풀리기 0.5초 전부터 색이 돌아온다(지금 쳐도 되는지, 언제 끝나는지). 바닥 표시는 없다.
 *  · 조각: scripts/r1681-device-shards.py 가 장치마다 그 그림에서 여덟 조각을 떼어 만든 assets/r1681/device-shards.webp(줄 = 표의 차례). 먼지·연기·불티는 게임에 있던 프레임 시트다.
 *  · 걸음은 접근 방식(R1672·R1677)의 틱 끝에서 이 파일의 move 가 옮긴다. 벽은 엔진 moveActor 가 막는다. 움직임 줄이기에서는 조각이 날지 않는다.
 *  끄기: 설정 '장치마다 다른 결과', localStorage['storyworld.r1681.way']='{"on":false}'(모두 멎음·돌아섬·소리로). 점검: window.__STORYWORLD_DEVICE_WAY_R1681__.inspect() */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_DEVICE_WAY_R1681__)return;
const REV='R1681-device-way-1',KEY='storyworld.r1681.way',ATLAS='assets/r1681/device-shards.webp',CELL=48,COLS=8;
let prefs={on:true};try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof v?.on==='boolean')prefs.on=v.on;}catch(_){}
const stats={pushed:0,walked:0,posts:0,tinted:0,tried:0,pieces:0,puffs:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,300);};
const fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),TAU=Math.PI*2,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const T=()=>typeof time==='number'&&fin(time)?time:0;let seed=1681;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};/* 게임 난수(전리품·치명타)를 건드리지 않는 제 난수 */

// ── 표 ──
/* soft: 끄기·닫기·울리기처럼 부수지 않는 장치. 쓴 뒤 그림이 멀쩡하므로 풀릴 때도 부서지듯 터지지 않는다 */
const R=(way,stuff,soft=0)=>Object.freeze({way,stuff,soft:!!soft});
const rows=Object.freeze({
 dist00:R('turn','wood'),dist01:R('noise','bone',1),dist02:R('part','flesh'),dist03:R('still','iron'),dist04:R('retreat','wood',1),dist05:R('grope','fire',1),dist06:R('stray','stone'),
 ep1a09b:R('topple','stone',1),ep1a11:R('grope','bone'),
 ep1b01:R('still','stone'),ep1b02:R('part','cloth'),ep1b03:R('noise','glass'),ep1b04:R('snare','iron',1),ep1b05:R('still','wood'),ep1b06:R('noise','coin',1),ep1b06b:R('turn','snow'),ep1b07:R('stray','fire',1),ep1b08:R('turn','stone'),ep1b09:R('grope','snow'),
 u201:R('retreat','stone'),u202:R('turn','wire',1),u204:R('still','iron'),u205:R('grope','wire',1),u206:R('stray','iron'),u203:R('part','glass',1),
 kair01:R('topple','iron',1),kair04:R('turn','sand',1),kair05:R('still','wood',1),kair06:R('snare','iron',1),kair07:R('stray','fire',1),kair08:R('turn','stone'),kair09:R('grope','stone'),kair10:R('part','wire'),
 murder01:R('retreat','wire',1),murder02:R('part','wire',1),murder04:R('noise','iron',1),murder03:R('turn','iron'),
 cult01:R('topple','wood'),cult02:R('stray','bone'),cult05:R('topple','stone'),cult06:R('turn','glass'),cult03:R('topple','wire'),
 'S01-2':R('still','wood'),'S03-2':R('noise','cloth'),'S03-3':R('still','glass',1),'S03-5':R('noise','glass',1),'S04-3':R('topple','wood'),'S04-7':R('still','wire',1),'S04-10':R('retreat','flesh',1),'S04-13':R('still','fire',1),
 'S05-2':R('grope','fire',1),'S05-5':R('still','wood',1),'S06-1':R('noise','wood'),'S06-8':R('still','iron'),'S06-9':R('grope','wire',1),'S06-12':R('topple','stone'),'S06-19':R('grope','wire',1),
 'RB-2':R('retreat','wood',1),'RB-4':R('snare','cloth'),'RC-1':R('topple','iron'),'RC-5':R('snare','stone'),'RD-3':R('topple','flesh'),'RD-5':R('noise','iron',1),'RE-1':R('retreat','wire',1),'RE-2':R('still','iron',1),'RF-2':R('retreat','cloth',1),'RG-1':R('still','iron',1)});
const SAY=Object.freeze({still:'가까운 적들이 잠깐 멎었습니다. 지금 치세요.',grope:'적들이 앞을 보지 못하고 헤맵니다. 지금 치세요.',topple:'적들이 밀려나 비틀거립니다. 지금 치세요.',snare:'적들이 한데 엉켜 움직이지 못합니다. 지금 치세요.',retreat:'적들이 뒤로 물러섭니다. 지금 치세요.',
 turn:'이 길의 적들이 등을 돌렸습니다.',part:'이 길의 적들이 옆으로 비켜섭니다.',stray:'이 길의 적들이 갈 곳을 잃고 흩어집니다.',noise:'적들이 이쪽 소리에 몰려옵니다. 비켜서서 치세요.'});
const NEXT=Object.freeze({still:'다음에 만날 적들이 잠깐 멎습니다.',grope:'다음에 만날 적들이 잠깐 앞을 보지 못합니다.',topple:'다음에 만날 적들이 밀려나 비틀거립니다.',snare:'다음에 만날 적들이 한데 엉킵니다.',retreat:'다음에 만날 적들이 뒤로 물러섭니다.'});
const say=(way,wait)=>(wait?NEXT[way]:SAY[way])||null;
const keyOf=id=>String(id||'').replace(/^sz115-/,''),rowOf=id=>rows[keyOf(id)]||null;
const PLAIN=Object.freeze({hold:'still',calm:'turn',lure:'noise'});
/* 이 지역 장치의 모습. 꺼 두었거나 표에 없으면 그 갈래의 예전 모습 */
const wayOf=(id,effect='hold')=>(prefs.on&&rowOf(id)?.way)||PLAIN[effect]||'still';

// ── 걸음: 멎음 갈래 ── s = 접근 방식이 들고 있는 풀림 {way,at,until,x,y,met,set}. met: 장치 곁이 아니라 다음에 깨어난 분대에게 걸린 것(영웅에게서 밀려난다)
const PUSH=.42,GATHER=.85,WALK=2.2;/* 물러섬은 두 칸 남짓. 더 멀어지면 근접 영웅이 칠 틈이 사라진다 */
const go=(e,dx,dy)=>{if(typeof moveActor!=='function'||!fin(dx+dy))return 0;const x=e.x,y=e.y;moveActor(e,dx,dy,Math.max(.2,+e.combatProfile?.bodyBlock?.r||+e.radius||.28));return Math.hypot(e.x-x,e.y-y);};
/* 걷는 몸짓과 바라보는 쪽을 실제로 움직인 만큼 맞춘다 */
function stride(e,dx,dy){const x=e.x,y=e.y,d=go(e,dx,dy);if(d<1e-4){e.moving=false;return 0;}e.moveDX=e.x-x;e.moveDY=e.y-y;e.moving=true;if(e.state==='idle')e.state='move';if(typeof facing==='function')e.direction=facing(e.moveDX,e.moveDY);stats.walked++;return d;}
const face=(e,p)=>{if(typeof facing==='function')e.direction=facing(p.x-e.x,p.y-e.y);};
/* 엉킨 무리의 자리: 고리로 세우되 몸의 키만큼 띄우고, 화면에서 서로와 영웅을 덜 가리는 가운데·방향·크기를 고른다. 1 = 영웅 키, 한 칸은 화면에서 그 .515배 */
const VIEW=.515,WIDE=.72,len=(x,y)=>Math.sqrt(x*x+y*y)/* hypot 은 몇 배 느리다 */,tall=e=>clamp((+e.combatProfile?.spriteRect?.height||1)*(+e.defScale||1),.8,2),apart=k=>clamp(k*.95,.9,1.6);
function veil(ax,ay,ka,bx,by,kb){const x=Math.abs((ax-ay)-(bx-by))*VIEW,f=((bx+by)-(ax+ay))*VIEW/2,k=Math.min(ka,kb),w=Math.min(k*WIDE,(ka+kb)*WIDE/2-x),v=Math.min(0,f)-Math.max(-ka,f-kb);return w>0&&v>0?w*v/(k*k*WIDE):0;}
function huddle(g,c,h,set,bulk=1){const n=g.length,k=Math.max(...g.map(tall)),gap=apart(k)*bulk,core=n>6?1:0/* 일곱이면 하나를 가운데 둔다: 고리만으로는 묶인 무리로 안 보이게 벌어진다 */,m0=n-core,rad=n<2?0:Math.max(core?gap:0,gap/2/Math.sin(Math.PI/m0)),out=[],X=[],Y=[],K=[];
 for(const wide of n<2?[1]:k<1.15||core||set.length?[1,1.1]:[1,1.1,1.2]){const r=rad*wide,far=Math.max(1.7,r+.55+k*.25),at=[];/* 영웅을 둘러싸고 있었으면 곁으로 밀어낸다 */
  if(hyp(c,h)>=far)at.push(c);for(let i=0;i<12;i++){const a=i*TAU/12,out=hyp(c,h)>=far,o=out?c:h;for(const d of out?set.length?[.8,1.8,3]:[.7]:set.length?[far,far+.5,far+1.6]:[far,far+.5]){const p={x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d};if(hyp(p,h)>=far-1e-6)at.push(p);}}
  /* 후보가 수백이라 풀리는 순간 멈칫하지 않게 숫자 배열로만 센다. 값싼 것(걸음·영웅·틈)부터 더해 이미 60등 밖이면 그만둔다 */
  const flock=set.length?{x:set.reduce((v,o)=>v+o.x,0)/set.length,y:set.reduce((v,o)=>v+o.y,0)/set.length}:null;/* 묶음이 여럿이면 틈만 두고 서로 가까이 */
  for(const m of at){const tie=flock?hyp(m,flock)*.5:0,mid=core?g.reduce((p,e)=>hyp(e,m)<hyp(p,m)?e:p):null,l=g.map(e=>({e,a:e===mid?9:(Math.atan2(e.y-m.y,e.x-m.x)+TAU)%TAU})).sort((p,q)=>p.a-q.a);let u=0,w=0;for(let i=0;i<n;i++){K[i]=tall(l[i].e);if(i<m0){const d=l[i].a-TAU*i/m0;u+=Math.cos(d);w+=Math.sin(d);}}const lean=Math.atan2(w,u);/* 지금 서 있는 각에 가장 가까운 돌림의 앞뒤로 한 칸 폭만 본다. 더 돌리면 같은 고리에 먼 자리를 나눠 줄 뿐이다 */
   for(let j=0;j<(n<2?1:8);j++){const f=lean+(j/8-.5)*TAU/m0;stats.tried++;let walk=0,hero=0,close=0;
    for(let i=0;i<n;i++){const o=i<m0?r:0,b=f+TAU*i/m0,x=m.x+Math.cos(b)*o,y=m.y+Math.sin(b)*o,e=l[i].e;X[i]=x;Y[i]=y;walk+=len(x-e.x,y-e.y)/n;const v=veil(x,y,K[i],h.x,h.y,1);if(v>hero)hero=v;for(const o of set){const t=1.75*apart((K[i]+o.k)/2)-len(x-o.x,y-o.y);if(t>close)close=t;}}
    let cost=9*Math.max(0,hero-.12)+8*close/* 먼저 묶인 것과 틈을 두어 한 덩어리로 보이지 않게 */+walk*.3+tie+(wide-1)*2,worst=0,sum=0;if(out.length>=60&&cost>=out[59].cost)continue;
    for(let i=0;i<n;i++){for(let q=i+1;q<n;q++){const v=veil(X[i],Y[i],K[i],X[q],Y[q],K[q]);if(v>worst)worst=v;sum+=v;}for(const o of set){const v=veil(X[i],Y[i],K[i],o.x,o.y,o.k);if(v>worst)worst=v;sum+=v;}}
    cost+=4*Math.max(0,worst-.25)+sum/n*.4;if(out.length>=60&&cost>=out[59].cost)continue;let to=out.length;while(to>0&&out[to-1].cost>cost)to--;out.splice(to,0,{cost,p:l.map((q,i)=>({e:q.e,k:K[i],x:X[i],y:Y[i]}))});if(out.length>60)out.pop();}}}
 let best=out[0],low=1e9;for(const o of out){const bad=o.p.filter(q=>typeof blocked==='function'&&blocked(q.x,q.y,.32,room)||typeof clearLine==='function'&&!clearLine(q.e,q,room)).length;if(bad<low){low=bad;best=o;}if(!bad)break;}
 return best.p.map(q=>[q.e,q]);}
/* 그림이 키보다 넓은 적이 나오는 곳은 고리를 그만큼 벌린다. 금고의 적은 긴 의자·바퀴·연기까지 그려져 있어 일곱이 붙으면 몇인지 셀 수 없었다(심사 12-24) */
const BULK=Object.freeze({'RC-5':1.3});
/* 먼 것부터 옮긴다: 뒤에 선 몸이 먼저 비켜야 앞의 몸이 밀려날 자리가 난다. 스스로 걷지 못하는 적(speed 0: 돌기둥·포대)은 옮기지 않는다 */
function begin(s,h){const rec=new Map(),src=s.met?h:{x:s.x,y:s.y},l=[...s.set].filter(e=>e&&fin(e.x+e.y)&&e.speed>0).sort((a,b)=>hyp(b,src)-hyp(a,src));
 if(s.way==='snare'){/* 가까이 있던 것끼리 묶는다(가운데서 5칸 안) */const bulk=BULK[keyOf(G(()=>room.samongR103?.zone||room.id,''))]||1;
  const mean=v=>({x:v.reduce((n,e)=>n+e.x,0)/v.length,y:v.reduce((n,e)=>n+e.y,0)/v.length}),set=[];let left=l.filter(e=>e.hp>0);s.more=()=>{if(!left.length){s.more=null;return;}const m=mean(left),a=left.reduce((p,e)=>hyp(e,m)<hyp(p,m)?e:p),c=mean(left.filter(e=>hyp(e,a)<=6)),close=left.filter(e=>hyp(e,c)<=6.5).length||1/* 멀리 떨어진 적까지 세면 곁의 일곱이 괜히 넷씩 갈라진다 */,near=left.filter(e=>hyp(e,c)<=5.2).sort((p,q)=>hyp(p,c)-hyp(q,c)).slice(0,Math.ceil(close/Math.ceil(close/7))/* 한 묶음은 일곱까지. 여덟이면 7+1 이 아니라 4+4 */),g=near.length?near:[a];left=left.filter(e=>!g.includes(e));
   for(const [e,p] of huddle(g,mean(g),h,set,bulk)){set.push({x:p.x,y:p.y,k:tall(e)});rec.set(e,{x:e.x,y:e.y,dx:p.x-e.x,dy:p.y-e.y,gone:0});}};}
 else for(const e of l){const d=hyp(e,src),f=d>.15?Math.atan2(e.y-src.y,e.x-src.x):rnd()*TAU;rec.set(e,{a:f,x:e.x,y:e.y,far:clamp(1.8-.07*d,.8,1.7),gone:0,turnAt:-1,rest:false,fan:(rnd()-.5)*.5});}
 return rec;}
const ease=u=>1-(1-u)*(1-u);
/* 이미 휘두르거나 겨누던 공격은 그 자리에서 끝낸 뒤에 움직인다(엔진이 그동안 자리를 붙잡는다) */
const busy=e=>!!(e.attack||e.rangedWindup>0||e.r1210?.mode);
/* 묶이거나 밀려날 때는 이미 내리친 팔을 거두는 몸짓까지 기다리지 않는다: 그 몸짓이 2초라 묶음(3.5초)이 거의 끝나도록 제자리에 남았다. 준비와 적중은 그대로 둔다 */
const struck=e=>{const k=e.attack,f=k&&(k.shape154||e.combatProfile?.attackShape);return!!(f&&k.committed&&k.elapsed>=(+(k.castWindup150??f.windup)||0)+(+f.active||0));};
function move(s,dt,{t,h,ok}){try{if(!s||!h||!(dt>0)||!fin(t)||s.way==='still')return;const age=t-s.at;if(!(age>=0))return;const rec=s.rec||(s.rec=begin(s,h));s.more?.();/* 묶음은 한 장면에 하나씩 정한다(여럿을 한꺼번에 정하면 그 장면이 멈칫한다) */
 for(const [e,q] of rec){if(!ok(e)||e.boss||e.midboss)continue;if((s.way==='snare'||s.way==='topple')&&struck(e))e.attack=null;if(busy(e))continue;
  if(s.way==='topple'){if(q.gone>=1)continue;q.from??=Math.max(age-dt,0);const k=ease(clamp((age-q.from)/PUSH,0,1)),d=(k-q.gone)*q.far;if(q.gone===0){e.hitTimer=Math.max(+e.hitTimer||0,PUSH);stats.pushed++;}/* 맞은 몸짓으로 밀린다 */q.gone=k;go(e,Math.cos(q.a)*d,Math.sin(q.a)*d);continue;}
  if(s.way==='snare'){if(q.gone>=1)continue;q.from??=Math.max(age-dt,0);const k=ease(clamp((age-q.from)/GATHER,0,1)),d=k-q.gone;q.gone=k;stride(e,q.dx*d,q.dy*d);if(k>=1)e.moving=false;continue;}
  if(e.hitTimer>0)continue;/* 맞는 동안에는 맞은 몸짓 */
  if(s.way==='grope'){if(age>s.until-s.at-.25){face(e,h);continue;}if(t>=q.turnAt||q.turnAt-t>2){q.rest=!q.rest&&q.turnAt>0&&rnd()<.2;q.turnAt=t+(q.rest?.18:.32+.24*rnd());q.a=q.rest?q.a:Math.hypot(e.x-q.x,e.y-q.y)>1.5?Math.atan2(q.y-e.y,q.x-e.x)+(rnd()-.5)*1.2:q.a+(rnd()<.5?-1:1)*(.9+1.9*rnd())/* 멀어지면 되짚고, 아니면 크게 꺾는다 */;}if(q.rest)continue;const v=clamp(e.speed,.9,1.08)*.96*dt;if(stride(e,Math.cos(q.a)*v,Math.sin(q.a)*v)<v*.3)q.turnAt=t;continue;}
  if(s.way==='retreat'){if(age>WALK){face(e,h);continue;}const f=Math.atan2(e.y-h.y,e.x-h.x)+q.fan,v=clamp(e.speed,.8,1.4)*.9*dt;for(const turn of [0,.8,-.8,1.4,-1.4]){if(stride(e,Math.cos(f+turn)*v,Math.sin(f+turn)*v)>=v*.6)break;}}}
 }catch(err){fail(err);}}

// ── 자리: 풀림 갈래 ── 잠든 분대의 새 자리. list [{e,m}], route [{x,y}…] 길, free(x,y,r)·sees(a,b)
const SLACK=.12;/* 자리 0.3칸 앞에서 멈추는 만큼 조금 더 띄운다 */const OFF=2.55;/* 길 한가운데서 비켜설 칸. 자리 0.3칸 앞에서 멈추므로 그만큼 더 */
function offRoute(route,x,y){let b=1e9,at=null;for(let i=0;i<route.length;i++){const w=route[i],d=(w.x-x)*(w.x-x)+(w.y-y)*(w.y-y);if(d<b){b=d;at=w;}}return{d:Math.sqrt(b),at};}
/* 가는 길에 비키지 않는 몸(중간보스·기둥)이 서 있으면 그 뒤에 줄을 서 버린다 */
const near=(b,a,p)=>{const dx=p.x-a.x,dy=p.y-a.y,l=dx*dx+dy*dy||1e-9,k=clamp(((b.x-a.x)*dx+(b.y-a.y)*dy)/l,0,1);return Math.hypot(a.x+dx*k-b.x,a.y+dy*k-b.y);};
const ASIDE=[[2.8,0],[2.8,.95],[2.8,-.95],[2.8,1.9],[2.8,-1.9],[3.6,0],[3.6,.95],[3.6,-.95],[3.6,1.9],[3.6,-1.9],[4.5,0],[4.5,1.4],[4.5,-1.4],[2.8,2.8],[2.8,-2.8],[3.6,3.2],[3.6,-3.2],[2.8,3.7],[2.8,-3.7]];/* 길에서 옆으로, 길을 따라 */
function part(list,{route,free,sees,bodies=[]}){const out=new Map();if(!Array.isArray(route)||route.length<2)return out;const used=[];let k=0;
 const rows=list.filter(({e})=>e.speed>0).map(({e,m})=>({e,m,o:offRoute(route,e.x,e.y)})).sort((a,b)=>b.o.d-a.o.d);
 for(const {e,o} of rows){if(o.d>=OFF||!o.at){used.push({x:e.x,y:e.y,k:tall(e)});continue;}const w=o.at,tx=fin(w.tx)?w.tx:1,ty=fin(w.ty)?w.ty:0,nx=-ty,ny=tx,lat=(e.x-w.x)*nx+(e.y-w.y)*ny,side=Math.abs(lat)>.3?Math.sign(lat):k++%2?1:-1,me=tall(e);let best=null;/* 몸만큼 띄운 자리부터, 없으면 좁게라도 비킨다 */
  for(const [wide,open] of [[1,true],[1,false],[0,true],[0,false]]){const z=wide?(apart(me)+SLACK)/.95:1;for(const s of [side,-side]){for(const [L0,a0] of ASIDE){const L=2.8+(L0-2.8)*z,a=a0*z,p={x:w.x+nx*s*L+tx*a,y:w.y+ny*s*L+ty*a};if(!free(p.x,p.y,.42)||used.some(u=>Math.hypot(u.x-p.x,u.y-p.y)<(wide?apart((u.k+me)/2)+SLACK-.02:.9))||offRoute(route,p.x,p.y).d<OFF||!sees(e,p)||open&&bodies.some(b=>near(b,e,p)<.75&&hyp(b,e)>.2))continue;best=p;break;}if(best)break;}if(best)break;}
  used.push({x:(best||e).x,y:(best||e).y,k:me});if(best){out.set(e,best);stats.posts++;}}
 return out;}
/* 서성임: 2~4초마다 원래 자리에서 2.1칸 안의 새 자리로. m.o 원래 자리, m.next 다음에 옮길 때 */
function stroll(m,e,{t,free,sees,others}){if(!(e.speed>0))return null;if(!m.o){m.o={x:m.x,y:m.y};m.next=t+rnd()*1.1;}if(t<m.next&&m.next-t<8)return null;m.next=t+1.9+1.7*rnd();const me=tall(e);let best=null,wide=.9;/* others [{e,m}]. 몸만큼 띄운 자리를 고르고, 없으면 그 가운데 가장 넓은 곳 */
 for(let i=0;i<8;i++){const a=rnd()*TAU,d=.8+1.3*rnd(),x=m.o.x+Math.cos(a)*d,y=m.o.y+Math.sin(a)*d;if(!free(x,y,.4)||!sees(e,{x,y}))continue;let k=1.6;for(const o of others)if(o.m!==m)k=Math.min(k,Math.hypot(o.m.x-x,o.m.y-y)/apart((tall(o.e)+me)/2)*.9);if(k>=wide){best={x,y};wide=k;if(k>=.9*1.02)break;}}
 if(best)stats.posts++;return best;}

// ── 보이는 것: 빛 바랜 몸 ── 멎은 동안만. 그림자·체력 줄은 그대로 둔다
/* [채도, 밝기, 대비]. 눈먼 것은 대비를 낮춰 검은 몸도 흰 몸도 같은 잿빛으로 모은다(어둡게만 하면 검은 몸에서는 아무 일도 없어 보인다) */
const TONE=Object.freeze({still:[.3,.9],grope:[.25,1,.68],topple:[.5,.92],snare:[.42,.86],retreat:[.55,.94]});let live=null;
const hold=s=>{live=s||null;};
/* 이 파일이 옮기는 중인 적인가. 줄 서서 기다리는 몹을 제자리에 붙잡는 손질(R425 plantTick)이 이 동안은 놓아준다 */
const moves=e=>{const s=live;if(!s||s.way==='still')return false;const t=T();return t>=s.at-.1&&t<s.until&&s.set.has(e);};
function tone(e){const s=live;if(!s||!prefs.on||!e||!s.set.has(e)||!(e.hp>0))return null;const t=T(),a=t-s.at,z=s.until-t;if(!(a>=0&&z>0))return null;const k=Math.min(1,a/.12,z/.5),q=TONE[s.way]||TONE.still;return k>.02?`saturate(${(1-(1-q[0])*k).toFixed(2)})${q[2]?` contrast(${(1-(1-q[2])*k).toFixed(2)})`:''} brightness(${(1-(1-q[1])*k).toFixed(2)})`:null;}
function wrapEnemy(){if(typeof drawEnemy!=='function')return;const base=drawEnemy,w=function(e,...a){const f=live?tone(e):null,cm=f?G(()=>ctx.commands,null):null,n=Array.isArray(cm)?cm.length:-1,out=base.call(this,e,...a);
  if(n>=0)try{const l=G(()=>ctx.commands,null);if(l===cm)for(let i=n;i<l.length;i++){const c=l[i];if(c?.kind!=='image'||c.owner?.kind!=='enemy'||c.owner.groundAligned===true)continue;const p=c.style?.filter;c.style={...c.style,filter:(p&&p!=='none'?p+' ':'')+f};stats.tinted++;}}catch(err){fail(err);}return out;};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}drawEnemy=w;}

// ── 보이는 것: 조각과 먼지 ──
const HITS=Object.freeze({wood:'r544Hit_body',bone:'r544Hit_body',cloth:'r544Hit_body',iron:'r544Hit_machine',wire:'r544Hit_machine',stone:'r544Hit_body',sand:'r544Hit_body',glass:'r544Hit_glass',snow:'r544Hit_glass',flesh:'r544Hit_slime',fire:'r544Hit_body',coin:'r955Hit_foxcoin'});
const ENDS=Object.freeze({wood:'r542Crush',bone:'r542Crush',cloth:'r542Crush',iron:'r544Death_machine',wire:'r544Death_machine',stone:'r542Crush',sand:'r542Crush',glass:'r544Death_glass',snow:'r544Death_glass',flesh:'r544Death_slime',fire:'r544Death_spirit',coin:'r955Die_foxcoin'});
/* 있던 프레임 시트. wide 는 장치 키의 배수, up 은 밑동에서 띄운 높이(장치 키의 배수) */
const DUST={path:'assets/r1359/death-ash-boss-16.webp',cell:256,cols:16,n:16,fps:17,wide:2.1,up:.28,alpha:.75},SMOKE={path:'assets/r108/eden/smoke.webp',cell:256,cols:4,n:16,fps:11,wide:1.35,up:.62,alpha:.5,filter:'brightness(0.42) saturate(0.3)'},EMBER={path:'assets/r1152/e-ember.webp',cell:256,cols:6,n:6,fps:7,wide:1.1,up:.6,alpha:.95};
const PUFF=Object.freeze({wood:[{...DUST,filter:'brightness(0.85) saturate(1.2)'}],bone:[{...DUST,filter:'brightness(1.25) saturate(0.6)'}],stone:[DUST],iron:[{...DUST,alpha:.5}],wire:[{...SMOKE,wide:1,alpha:.4}],glass:[],cloth:[{...DUST,alpha:.55}],flesh:[],snow:[{...DUST,filter:'brightness(1.9) saturate(0)',alpha:.85}],sand:[{...DUST,filter:'brightness(1.15) saturate(1.7)'}],fire:[SMOKE,EMBER],coin:[]});
const POOL=40,BIG=Object.freeze([.24,.21,.18,.16,.14,.12,.1,.09]);/* 칸마다 다른 조각 크기(장치 키의 배수). 만드는 스크립트의 SIZE 와 같다 */
/* 동전은 부서진 조각이 아니라 그대로 한 닢씩이다: 칸마다 같은 크기(장치 키의 배수), 기운 접시 자리(across·up, 장치 키의 배수)에서 쏟아지고 마지막에 한꺼번에 쏟긴다 */
const COIN=Object.freeze({big:.1,across:.3,up:.2,hit:7,end:28});
const FEW=5,MANY=16,fxOf=()=>({type:'r1681Pieces',r720Shared:true,x:0,y:0,age:0,life:2.6,alpha:1});
const pool=Array.from({length:POOL},()=>({on:false}));let fxRow=null,home=null,puffs=[],asked=null,next=0;
const reduced=()=>G(()=>!!settings.reducedMotion,false),lean=()=>G(()=>!!settings.lowFx,false);
function warm(id){const q=rowOf(id);if(!q||!prefs.on||typeof addImage!=='function')return;for(const p of [ATLAS,...PUFF[q.stuff].map(v=>v.path)])if(!G(()=>readyImage(p)?.image,null))addImage(p,'fx');}
/* 한 번 친 것. p 장치(조형물), end 풀리는 타격, h 영웅. 소리를 냈으면 true */
function strike(id,p,end,h){try{const q=rowOf(id);if(!prefs.on||!q||!p)return false;const burst=end&&!q.soft,purse=q.stuff==='coin',name=(end&&(burst||purse||q.stuff==='wire'||q.stuff==='fire')?ENDS:HITS)[q.stuff],heard=G(()=>soundProfiles[name]?.length>0,false);if(heard&&typeof sound==='function')sound(name);
  if(!reduced()){const row=Object.keys(rows).indexOf(keyOf(id)),t=T(),tall=Math.max(40,+p.height||90),n=Math.ceil((purse?end?COIN.end:COIN.hit:burst?MANY:end?FEW+2:FEW)*(lean()?.5:1)),dx=h?(p.x-h.x)-(p.y-h.y):0,dy=h?((p.x-h.x)+(p.y-h.y))*.5:0,d=Math.hypot(dx,dy),ax=d>.05?dx/d:0;
   for(let i=0;i<n;i++){const c=pool[next];next=(next+1)%POOL;const f=rnd(),s=burst?1:.62;Object.assign(c,{on:true,at:t,row,cell:(burst||purse?i:3+i)%COLS,big:purse?COIN.big:0,tall,x:p.x,y:p.y,ox:(f-.5)*tall*.5,oy:-tall*(.18+.62*rnd()),vx:(ax*.55+(f-.5)*2.1)*tall*(burst?1.25:.9),vy:-tall*(.7+1.35*rnd())*(burst?1:.75),gy:tall*(.02+.09*rnd()),a:rnd()*TAU,spin:(rnd()-.5)*15,life:burst?1.7+.8*rnd():.75+.35*rnd(),size:s,hop:0,last:t});if(purse)Object.assign(c,{ox:(COIN.across+(f-.5)*.24)*tall,oy:-COIN.up*tall*(1+.35*rnd()),size:1});stats.pieces++;}
   if(end){puffs=PUFF[q.stuff].filter(v=>burst||v.path!==DUST.path).map(v=>({v,at:t,x:p.x,y:p.y,tall}));stats.puffs+=puffs.length;}
   fxRow=fxOf();fxRow.x=p.x;fxRow.y=p.y;fxRow.prop='prop:'+p.id;home=G(()=>room,null);if(typeof effects!=='undefined'&&Array.isArray(effects))effects.push(fxRow);}
  return heard;}catch(e){fail(e);return false;}}
/* 화면 px(배율 1)로 던져 떨어뜨린다. 바닥에 닿으면 한 번 튀고 눕는다 */
function settle(c,t){let dt=clamp(t-c.last,0,.8);/* 느린 기기에서도 공중에 멈추지 않게 지난 시간을 다 센다 */c.last=t;while(dt>1e-6){const k=Math.min(dt,1/60);dt-=k;if(c.hop>1)return;c.vy+=c.tall*7.5*k;c.ox+=c.vx*k;c.oy+=c.vy*k;c.a+=c.spin*k;if(c.oy>=c.gy&&c.vy>0){c.oy=c.gy;c.hop++;c.vy*=-.28;c.vx*=.42;c.spin*=.4;if(c.hop>1||Math.abs(c.vy)<c.tall*.22)c.hop=2;}}}
function paintPuffs(){const g=ctx,t=T(),z=scaleOf();
 for(const p of puffs){const f=Math.floor((t-p.at)*p.v.fps),pic=f>=0&&f<p.v.n?G(()=>readyImage(p.v.path)?.image,null):null;if(!pic)continue;const q=project(p.x,p.y),w=p.tall*p.v.wide*z;g.save();g.globalAlpha=p.v.alpha;if(p.v.filter)g.filter=p.v.filter;g.drawImage(pic,(f%p.v.cols)*p.v.cell,Math.floor(f/p.v.cols)*p.v.cell,p.v.cell,p.v.cell,q.x-w/2,q.y-p.tall*p.v.up*z-w/2,w,w);g.restore();}}
function paintBits(list,s){const g=ctx,t=T(),z=scaleOf(),im=G(()=>readyImage(ATLAS)?.image,null);if(!im)return;const q=project(s.x,s.y),u=project(s.x+1,s.y),v=project(s.x,s.y+1),ux=u.x-q.x,uy=u.y-q.y,vx=v.x-q.x,vy=v.y-q.y,det=ux*vy-uy*vx;let n=0;
 for(let i=0;i<pool.length;i++){const c=pool[i];if(!c.on)continue;const age=t-c.at;if(!(age>=0&&age<c.life)){c.on=false;continue;}settle(c,t);const w=c.tall*(c.big||BIG[c.cell])*c.size*z*1.12,a=clamp((c.life-age)/.5,0,1)*.96;if(!(a>.01))continue;const from=list?list.length:0;
  g.save();g.globalAlpha=a;g.translate(q.x+c.ox*z,q.y+c.oy*z);g.rotate(c.a);g.drawImage(im,c.cell*CELL,c.row*CELL,CELL,CELL,-w/2,-w/2,w,w);g.restore();if(!list)continue;
  const dx=c.ox*z,dy=c.gy*z+w/2+2,ok=Math.abs(det)>1e-6;/* 떨어질 자리(그림 아래 끝)를 바닥 좌표로 */const owner={...BIT_OWNER,id:'r1681:piece:'+i,x:s.x+(ok?(dx*vy-dy*vx)/det:0),y:s.y+(ok?(ux*dy-uy*dx)/det:0)};
  for(let j=from;j<list.length;j++){const k=list[j];if(!k||typeof k!=='object')continue;k.owner=owner;if(fin(s.order))k.order=s.order+(++n)*1e-4;if(s.tone)k.style={...k.style,filter:s.tone};}}}
const scaleOf=()=>typeof zoom==='number'&&fin(zoom)?zoom:1;
/* 먼지·연기는 이펙트, 조각은 장치에서 떨어진 물건이다. 조각을 이펙트로 두면 투명도 규칙(R1369)이 1/3 로 비치게 하고 늘 몸 위에 얹혀 적을 가린다.
 * 그래서 조각의 주인을 '서 있는 물건'(bodyPath 가 제 그림)으로 한다: 떨어질 자리가 깊이가 되어 앞에 선 몸이 조각을 가리고, 장치에 걸린 색과 그 방의 빛을 함께 받는다.
 * 그리는 차례도 장치 바로 다음으로 맞춘다(3D 가 없는 화면). 장치가 화면 밖이면 모든 몸 뒤에 깐다. r448 = 영웅 앞 조형물 덮개를 만들지 않음 */
const PUFF_OWNER=Object.freeze({id:'r1681:dust',kind:'effect',sourcePath:DUST.path,groundAligned:false}),BIT_OWNER=Object.freeze({id:'r1681:piece',kind:'prop',sourcePath:ATLAS,bodyPath:ATLAS,alive:true,renderHeight:0,groundAligned:false,r448:true});
function seatOf(list,f){const s={x:f.x,y:f.y,order:NaN,tone:null};if(!list)return s;let body=Infinity;for(const c of list){const o=c?.owner;if(c?.kind!=='image'||!o||!fin(c.order))continue;
  if(o.id===f.prop&&fin(o.x+o.y)){s.order=c.order;if(o.bodyPath&&String(c.sourcePath||'').includes(o.bodyPath)){s.x=o.x;s.y=o.y;const k=c.style?.filter;s.tone=k&&k!=='none'?k:null;}}else if((o.kind==='enemy'||o.kind==='hero')&&c.order<body)body=c.order;}
 if(!fin(s.order)&&fin(body))s.order=body-1;return s;}
function show(f){const scoped=typeof ctx.scope==='function',run=(o,fn)=>scoped?ctx.scope({...o,x:f.x,y:f.y},fn):fn();run(PUFF_OWNER,paintPuffs);const l=scoped?G(()=>ctx.commands,null):null,list=Array.isArray(l)?l:null,s=seatOf(list,f);
 run({...PUFF_OWNER,id:'r1681:pieces',sourcePath:ATLAS},()=>paintBits(list,s));}
function wrapEffect(){if(typeof drawEffect!=='function')return;const base=drawEffect,w=function(f,...a){if(f?.type!=='r1681Pieces')return base.call(this,f,...a);try{if(f===fxRow&&home===G(()=>room,null)&&home&&prefs.on)show(f);}catch(e){fail(e);}};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}drawEffect=w;}
let installed=false;function install(){if(installed)return;installed=true;wrapEnemy();wrapEffect();}
/* 그림을 바꾸는 층(R1377·R974 …)이 모두 실린 뒤 바깥에서 감싼다 */
if(typeof document==='undefined'||document.readyState==='complete')install();else addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
function set(v){prefs.on=(v&&typeof v==='object'?v.on:v)!==false;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
try{window.__STORYWORLD_STORY_TONE_R1671__?.addToggle?.('wayR1681','장치마다 다른 결과(밀려남·헤맴·길 비킴)',()=>prefs.on,v=>set({on:v}));}catch(e){fail(e);}
window.__STORYWORLD_DEVICE_WAY_R1681__=Object.freeze({revision:REV,KEY,rows,set,wayOf,say,warm,strike,hold,move,moves,part,stroll,tone,inspect:()=>({revision:REV,on:prefs.on,installed,live:live?{way:live.way,count:live.set.size,left:Math.max(0,live.until-T())}:null,pieces:pool.filter(c=>c.on).length,stats:{...stats},lastError})});
})();
