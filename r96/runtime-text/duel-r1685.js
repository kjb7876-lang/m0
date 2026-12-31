/* R1685 이야기의 싸움은 일기토다 — 한둘이 나서고, 나머지는 둘러서서 틈을 본다.
 * 사용자 2026-12-24 "핵앤슬래시는 무한생존 몬스터 많을때나 사몽에피소드 몹많이나올때만 하면되고 스토리모드이런곳에서는 순수 몹과의 일기토와 디테일에도 집중하는 혼합장르로".
 * 지금까지: 깨어난 무리가 모두 같이 달려들어 평균 다섯이 한꺼번에 쳤다(dist03, 진짜 엔진으로 잰 값). 누가 치는지 읽을 수 없었다.
 *   ① 나섬: 본편 지역(R1672 가 맡는 방)에서 근접 일반 몹은 한 번에 둘까지만 치러 온다(쉬움 하나, 어려움 위로·집결은 셋). 제 차례의 공격을 마치면 물러나고 다음 적이 나선다.
 *      영웅이 때리거나 바짝 다가선 적은 차례를 기다리지 않고 곧바로 나선다 → 상대는 영웅이 고른다.
 *   ② 둘러섬: 나머지는 2.8~6칸 밖에서 영웅을 보고, 가끔 한 발 들어왔다 빠진다. 자리는 화면에서 영웅·맞상대·서로를 덜 가리는 곳이고(영웅 앞은 피한다), 가까운 고리에는 넷까지만 선다. 기다리는 적은 한 단 어둡고, 영웅 앞을 덮는 몸은 비친다.
 *   ③ 몸짓: 적마다 버릇(짧게 끊기·오래 재기·밀어붙이기·크게 들기·속이기)이 있어 차례의 길이, 숨 고르는 시간, 준비 몸짓이 다르다. 바닥 표시·돌진·새 그림은 없다.
 *   ④ 빈틈: 공격이 빗나가거나 튕기거나 블링크로 흘려지면 몸이 무너지고 그동안 치지 못한다. 영웅 쪽 연출(R2130)이 있으면 그쪽의 빈틈 시간도 같이 따른다.
 *   바뀌지 않는 것: 체력·피해·판정·공격 시작에서 적중까지의 시간. 보스·중간보스·원거리 몹, 사몽·역행·무한생존·탑·협동, 장치에 걸린 적, 잠든 무리.
 *   끄기: localStorage 'storyworld.r1685.duel' {"on":false}. 동작 줄이기에서는 몸짓을 그리지 않는다(어둡기는 남는다). */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_DUEL_R1685__)return;
const REV='R1685-duel-1',KEY='storyworld.r1685.duel',prefs={on:true};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={turns:0,passed:0,swaps:0,provoked:0,opens:0,held:0,feints:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,300);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite,hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const T=()=>typeof time==='number'&&fin(time)?time:0,here=()=>G(()=>room,null)||null,hero=()=>G(()=>player&&player.hp>0&&fin(player.x+player.y)?player:null,null);
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};

// ── 버릇(순수) ── turns 한 차례에 치는 수, again 이어 치기 전 숨, rest 물러난 뒤 숨, ring 둘러서는 거리(칸), arm 준비 몸짓
const STYLES=Object.freeze({
 jab:Object.freeze({turns:2,again:.12,rest:.4,ring:2.8,arm:'coil'}),    /* 짧게 끊어 여러 번 */
 stalk:Object.freeze({turns:1,again:.55,rest:.5,ring:3.4,arm:'sink'}), /* 낮게 깔고 오래 재다 한 번 */
 press:Object.freeze({turns:2,again:.3,rest:.45,ring:3,arm:'lean'}),   /* 밀어붙여 두 번 */
 heavy:Object.freeze({turns:1,again:.55,rest:.7,ring:3.2,arm:'rise'}), /* 크게 들어 한 번 */
 feint:Object.freeze({turns:2,again:.45,rest:.5,ring:2.9,arm:'sway'})  /* 흔들어 속이고 친다 */});
const BY={heavy:['heavy'],claw:['jab','stalk'],blade:['press','feint'],caster:['feint','stalk']},ALL=Object.keys(STYLES);
const BEAST=/늑대|사냥개|추적견|여우|거미|짐승|벌레|나방/;
function styleOf(e){const n=String(e?.name||'').replace(/\s*(증원|추격대|분신|우두머리|후속|\d+)/g,'').trim();if(BEAST.test(n))return'jab';const l=BY[e?.weapon]||ALL;return l[hash(n)%l.length];}
/* 한 번에 나서는 수: 쉬움 하나, 보통 둘, 어려움·악몽 셋. 집결은 하나 더(셋까지) */
function leadsOf(diff,rally){const d=String(diff||'normal').toLowerCase(),b=/easy|쉬움|이지/.test(d)?1:/hard|night|hell|어려움|악몽|하드/.test(d)?3:2;return Math.min(3,b+(rally?1:0));}
const OPEN=.85,NEAR=7.2,STALE=3.6,GAP=1.15,PASS=2.2/* 스쳐 가는 영웅에게 손이 닿는 거리(칸) */,CLOSE=1.2,CLOSE_FOR=.35,STARVE=6/* 이만큼(초) 차례를 못 받은 적이 먼저다 */,WATCH=5/* 보이는 적은 5초 기다린 만큼 뒤로 미룬다: 아주 오래 기다렸으면 그래도 나선다 */;

// ── 상태 ── 적 객체에는 아무것도 달지 않는다
let S=new WeakMap(),cur=null;
const PRESS=()=>window.__STORYWORLD_PRESS_R1672__,rec=e=>{let s=S.get(e);if(!s){const h=hash(String(e.id)+e.name);s={role:null,since:0,left:0,style:styleOf(e),spin:h&1?1:-1,seed:(h>>>3)%97/97,last:-9,hp:e.hp,hurtAt:-9,near:0,open:0,why:'',atk:null,judged:true,landed:false,spot:null,feintAt:0,feint:-9,shot:false};S.set(e,s);}return s;};
const calm=()=>G(()=>settings.reducedMotion,false)===true;
const plain=e=>!!e&&!(e.boss||e.midboss||e.wardChampionR81||e.persona||e.trial||e.cosmic||e.r61Summoned||e.r61Clone||e.r170Tower||e.r446Pillar||e.r251Circle||e.towerR193||e.r193Tower||e.prop||e.object);
const melee=e=>plain(e)&&e.hp>0&&(e.spawnState===undefined||e.spawnState==='active')&&e.visible!==false&&!!e.combatProfile&&(!e.r1231||e.r1231.phase==='melee')&&e.ai!=='ranged'&&!(e.r600Core&&!e.r600Chase)/* 코어로 걷는 몹은 차례 밖 */;
/* 이 방을 맡는가: R1672 가 맡는 본편 방(사몽·역행·무한생존·탑·협동은 거기서 이미 빠진다). 보스와 싸우는 중에는 쉰다 */
const few=r=>G(()=>window.__STORYWORLD_SURVIVAL_FEW_R4250__.mine(r),false)===true;/* R4250 무한생존 시험판: 같은 차례를 쓴다 */
const mine=r=>prefs.on&&!!r&&Array.isArray(r.enemies)&&(few(r)||G(()=>PRESS().owns(r),false)===true)&&!r.samongR103&&!(r.engaged&&r.enemies.some(e=>e&&e.boss&&e.hp>0));
function scene(){const r=here();if(!mine(r)){cur=null;return null;}if(!cur||cur.r!==r)cur={r,nextAt:0,at:-9,press:null,n:0};return cur;}
/* 잠든 무리와 장치에 걸린 동안은 R1672 의 것 */
function pressOf(st,t){if(t-st.at>=.2||t<st.at){st.at=t;const i=G(()=>PRESS().inspect(),null);st.press={asleep:new Set((i?.squads||[]).filter(q=>!q.awake).map(q=>q.id)),spell:!!i?.spell,rally:!!i?.rally};}return st.press;}
/* 눈길의 지역(R1672 gaze): 영웅이 보는 적은 머뭇거리고 등 뒤의 적이 다가온다 → 보이는 적에게는 차례를 주지 않는다 */
/* R2440: 영웅이 달리는 동안의 판단(달리는가, 다음 차례는 누가 유리한가). 그 파일이 없거나 꺼져 있으면 예전 그대로 */
const AI=()=>window.__STORYWORLD_MOB_AI_R2440__,running=()=>G(()=>AI().running(),false)===true,steady=()=>G(()=>AI().flow()!=null,false)===true,edge=e=>{const v=G(()=>+AI().edge(e),0);return fin(v)?v:0;};
const creeps=e=>G(()=>PRESS().closing(e),false)===true;
const eyed=e=>G(()=>PRESS().watched(e),false)===true;
/* 화면에서 영웅 바로 뒤에 숨은 자리인가 → 맞상대는 되도록 몸이 보이는 적으로 */
const tucked=(e,h)=>e.x+e.y<h.x+h.y-.3&&Math.abs((e.x-e.y)-(h.x-h.y))<1.4;
const outer=e=>{const v=G(()=>+window.__STORYWORLD_ACTION_R2130__.opening(e),0);return fin(v)&&v>0?v:0;};
const openLeft=(e,t=T())=>{const s=S.get(e);return Math.max(s?s.open-t:0,prefs.on?outer(e):0,0);};
function state(e){if(!e||typeof e!=='object'||!(e.hp>0)||!prefs.on)return null;if(plain(e)&&openLeft(e)>0)return'open';return cur&&cur.r===here()?S.get(e)?.role||null:null;}

function drop(s,t){s.role='wait';s.last=t;s.spot=null;s.near=0;}
/* R2680: 근접 몹은 섞어 쏘던 공격을 잃었고(사용자 12-26 '근접몹은 근접공격하도록'), 제자리에서 따로 쏘던 조형물 적도 없어졌다. 그 몫만큼 근접 몹은 한 차례에 한 대 더 친다: 그대로 두면 무리가 때리는 횟수가 4분의 1 넘게 줄었다. 나서는 수는 그대로다 */
const turnsOf=s=>STYLES[s.style].turns+(s.blade?1:0);
function lead(s,t){s.role='lead';s.eyed=false;s.turned=0;s.since=t;s.left=s.full=turnsOf(s);s.spot=null;stats.turns++;}
const starved=(x,t)=>x[1].role==='wait'&&t-Math.max(x[1].last,x[1].from??t)>STARVE&&!(x[1].open>t);
function assign(st,t){const h=hero(),P=pressOf(st,t);if(!h||P.spell){for(const e of st.r.enemies){const s=S.get(e);if(s)s.role=null;}return;}
 const L=[];for(const e of st.r.enemies){if(!melee(e)||P.asleep.has(e.squadR373)||hyp(e,h)>NEAR||t<(+e.graceUntil||0)){const s=S.get(e);if(s&&!((e.attack||e.rangedWindup>0)&&s.role==='lead'))s.role=null;continue;}
  const s=rec(e);if(e.hp<s.hp-1e-6)s.hurtAt=t;s.hp=e.hp;s.blade=G(()=>window.__STORYWORLD_MOB_RULES_R2680__.meleeOnly(e),false);const d=hyp(e,h);s.near=d<=CLOSE&&t-s.last>1.4?(s.near||t):0;/* 방금 물러난 적은 아직 가까워도 다가선 것이 아니다 */L.push([e,s,d]);}
 st.n=L.length;const max=few(st.r)?window.__STORYWORLD_SURVIVAL_FEW_R4250__.leads():leadsOf(st.r.difficultyR63,P.rally);if(L.length<=max){for(const[,s]of L)if(s.role!=='lead'){lead(s,t);s.eyed=true;}else if(s.left<=0)s.left=s.full=turnsOf(s);return;}
 let on=L.filter(x=>x[1].role==='lead');for(const x of L)if(!x[1].role){drop(x[1],x[1].last);x[1].from=t;}
 for(const x of on){const[e,s]=x;if(e.attack||e.rangedWindup>0||s.open>t)continue;if(s.left<=0||t-s.since>STALE+(!running()&&x[2]<1.7&&s.left>=s.full?.9:0)/* R2680: 멎은 영웅의 코앞(1.7칸)까지 왔는데 아직 한 번도 치지 못한 적은 .9초 더 기다려 준다. 전에는 영웅에게 밀려나 늦게 닿은 적이 막 치려는 순간 차례를 잃었다 */){const r=STYLES[s.style].rest;drop(s,t);st.nextAt=Math.max(st.nextAt,t+r*.4);stats.swaps++;}}
 on=on.filter(x=>x[1].role==='lead');
 /* R2680: 6초 넘게 차례를 못 받은 적이 있으면, 이미 한 번 친 적이 남은 몫을 다 쓰지 않고 그 자리에서 차례를 건넨다. 여섯이 둘러서면 하나는 9초 내내 구경만 했다. 나서는 수는 그대로다 */
 if(steady()&&on.length>=max){const w=L.filter(x=>starved(x,t)).sort((a,b)=>a[2]-b[2])[0],o=w&&on.filter(y=>!y[0].attack&&!(y[0].rangedWindup>0)&&!(y[1].open>t)&&!y[1].near&&y[1].left<y[1].full).sort((a,b)=>a[1].left-b[1].left)[0];
  if(o){drop(o[1],t);on.splice(on.indexOf(o),1);lead(w[1],t);w[1].eyed=eyed(w[0]);on.push(w);stats.swaps++;}}
 /* 나선 뒤에 영웅이 돌아본 적은 등 뒤의 적에게 차례를 넘긴다(때리거나 바짝 다가선 적은 그대로) */
 const behind=L.filter(x=>x[1].role==='wait'&&!(x[1].open>t)&&!eyed(x[0]));for(const x of on.slice()){const[e,s]=x;if(!behind.length)break;if(e.attack||e.rangedWindup>0||s.near||t-s.since<.3||t-s.hurtAt<1.5||s.eyed||!eyed(e))continue;drop(s,t);on.splice(on.indexOf(x),1);behind.pop();st.nextAt=t;stats.swaps++;}
 /* 영웅이 고른 상대: 맞은 적, 바짝 다가선 적. 나선 적 가운데 영웅이 돌아보지 않는 하나가 물러나고, 모두 치는 중이면 맞은 적은 하나 더 나선다 */
 for(const x of L){const[,s]=x,hit=t-s.hurtAt<.12;if(s.role!=='wait'||s.open>t||!(hit||s.near&&t-s.near>=CLOSE_FOR))continue;
  if(on.length>=max){const o=on.filter(y=>!y[0].attack&&!(y[0].rangedWindup>0)&&y[1].hurtAt<s.hurtAt-.5&&(hit||!(y[1].near&&t-y[1].near>=CLOSE_FOR))).sort((a,b)=>a[1].since-b[1].since)[0];if(o){drop(o[1],t);on.splice(on.indexOf(o),1);}else if(!hit||on.length>max)continue;}
  lead(s,t);s.eyed=eyed(x[0]);on.push(x);stats.provoked++;}
 /* R2680: 영웅이 둘러선 적 곁으로 스쳐 들어왔는데 나선 적이 뒤에 처져 있으면, 곁의 적이 그 자리에서 차례를 넘겨받는다. 근접 몹이 쏘지도 순간이동하지도 않게 되어, 뒤쫓는 적만 차례를 쥐고 있으면 달리는 영웅에게 아무도 손을 쓰지 못했다. 나서는 수는 그대로다. 영웅이 달리는 동안과 멎은 뒤 1.6초까지만: 선 채로 마주한 싸움의 차례와 걸음은 바꾸지 않는다 */
 if(running())st.ranAt=t;if(t-(st.ranAt??-9)<1.6)for(const x of L.filter(x=>x[1].role==='wait'&&x[2]<PASS&&!(x[1].open>t)&&!(x[0].hitTimer>0)&&t-x[1].last>.5).sort((a,b)=>a[2]-b[2])){
  if(on.length>=max){const o=on.filter(y=>!y[0].attack&&!(y[0].rangedWindup>0)&&y[2]>x[2]+1&&y[2]>PASS).sort((a,b)=>b[2]-a[2])[0];if(!o)break;drop(o[1],t);on.splice(on.indexOf(o),1);stats.swaps++;}
  lead(x[1],t);x[1].eyed=eyed(x[0]);on.push(x);stats.passed++;}
 /* 다음 차례: 오래 쉰 적, 가까운 적 */
 while(on.length<max&&(t>=st.nextAt||!on.length)){let b=null,v=-1e9;for(const x of L){if(x[1].role!=='wait')continue;const w=(eyed(x[0])&&!(steady()&&starved(x,t))?-WATCH:0)-(tucked(x[0],h)?2:0)+Math.min(9,t-x[1].last)-x[2]*.8+(steady()&&t-x[1].last>5?3:edge(x[0]))/* 앞길·등 뒤가 유리해도 5초 넘게 기다린 적이 먼저다: 구경만 하는 적이 없게(R2440) */+(x[1].open>t?-9:0);if(w>v){v=w;b=x;}}if(!b)break;lead(b[1],t);b[1].eyed=eyed(b[0]);/* 오래 기다려 보이는데도 나선 적은 제 차례를 채운다 */on.push(b);st.nextAt=t+.25;}}

// ── 둘러섬 ──
const isBlocked=(x,y,r)=>G(()=>blocked(x,y,r,here()),true),sees=(a,b)=>G(()=>clearLine(a,b,here()),true)!==false;
/* 화면에서 본 몸: 발밑 가운데 (x,y), 너비 w, 키 h — 모두 칸 단위(한 칸 = 화면 가로 TILE). 그려진 몸을 재 두고, 아직 없으면 어림한다 */
const HERO=[1,1.9],sizeOf=e=>{const s=S.get(e);if(s?.bw)return[s.bw,s.bh];const r=e.combatProfile?.spriteRect,k=(+r?.height||1)*(+e.defScale||1);return[Math.min(4,1.9*k*.8),Math.min(4,1.9*k)];};
const boxAt=(p,z)=>{const x=p.x-p.y,y=(p.x+p.y)/2;return[x-z[0]*.42,y-z[1]*.92,x+z[0]*.42,y];};
function cover(a,b){const w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);if(w<=0||h<=0)return 0;return w*h/Math.max(.2,Math.min((a[2]-a[0])*(a[3]-a[1]),(b[2]-b[0])*(b[3]-b[1])));}
/* 가는 길이 영웅 곁(1.8칸)을 스치나: 지금보다 더 다가서야 닿는 자리는 뒤로 미룬다 */
function grazes(e,p,h){const vx=p.x-e.x,vy=p.y-e.y,l=vx*vx+vy*vy;if(l<.01)return false;const k=((h.x-e.x)*vx+(h.y-e.y)*vy)/l;return k>.08&&k<1&&Math.hypot(e.x+vx*k-h.x,e.y+vy*k-h.y)<1.8;}
/* 둘러설 자리: 화면에서 영웅·맞상대·서로를 덜 가리는 곳. 영웅을 앞에서 가리는 자리가 가장 나쁘다. 조금 걷는 쪽을 고른다 */
/* 가까운 고리에는 넷까지만 서고 나머지는 두 칸 남짓 뒤에 선다: 큰 몸끼리 한 덩어리로 뭉치지 않게 */
const INNER=4,BACK=2.2;
function spotFor(st,e,s,h,t){let near=0;for(const o of st.r.enemies)if(o!==e&&o.hp>0){const q=S.get(o);if(q?.role==='wait'&&q.spot&&!q.spot.far)near++;}const far=near>=INNER;
 const z=sizeOf(e),R0=(far?BACK:0)+STYLES[s.style].ring+Math.min(.9,Math.max(0,z[0]-1.8)*.6)+s.seed*.35,a0=Math.atan2(e.y-h.y,e.x-h.x),hb=boxAt(h,HERO),B=[],P=[];
 for(const o of st.r.enemies){if(o===e||!(o.hp>0)||hyp(o,h)>7)continue;const so=S.get(o),q=so?.role==='wait'&&so.spot||o;P.push(q);B.push([boxAt(q,sizeOf(o)),so?.role==='lead'?2:1.7]);}
 const cool=steady(),d0=hyp(e,h),C=[];for(let k=-5;k<=5;k++)for(const dr of[0,1.15,2.1]){const f=a0+k*.36+s.spin*.09,R=R0+dr,p={x:h.x+Math.cos(f)*R,y:h.y+Math.sin(f)*R},b=boxAt(p,z);let v=Math.abs(k)*.07+dr*.16+cover(b,hb)*(p.x+p.y>h.x+h.y?4:1.2);for(const[q,w]of B)v+=cover(b,q)*w;if(grazes(e,p,h))v+=.7;if(cool&&d0>R0+.4&&(p.x-e.x)*(h.x-e.x)+(p.y-e.y)*(h.y-e.y)<0)v+=1.4;/* 멀리서 오던 적이 등을 돌려 더 멀어지는 자리로 가지 않는다(R2440) */if(cool&&s.went&&t-s.went[2]<1.2&&(p.x-e.x)*s.went[0]+(p.y-e.y)*s.went[1]<-.2*Math.hypot(p.x-e.x,p.y-e.y))v+=1.6;/* 방금 걸어온 길을 되밟지 않는다 */if(cool&&s.spin*k<0)v+=.25;/* 도는 쪽은 바꾸지 않는다 */if(s.bad&&t<s.bad[2]&&Math.hypot(p.x-s.bad[0],p.y-s.bad[1])<1.4)v+=1.5;C.push([v,p]);}
 C.sort((a,b)=>a[0]-b[0]);let n=0;for(const[,p]of C){if(P.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<GAP))continue;if(++n>12)break;if(isBlocked(p.x,p.y,.34)||!sees(h,p)||!sees(e,p))continue;
  return{...p,far,r:hyp(p,h),hx:h.x,hy:h.y,at:0,stay:1.6+1.8*s.seed+.4*((s.spin+1)/2)};}
 return null;}
/* R2440: 지금 선 자리가 이미 괜찮은가 — 고리 안팎 알맞은 거리이고, 영웅을 앞에서 가리지 않고, 서로 겹치지 않고, 영웅이 보인다. 그러면 걷지 않고 그 자리에 선다 */
function settled(st,e,s,h){const d=hyp(e,h),ring=STYLES[s.style].ring;if(d<Math.max(2.2,ring-.8)||d>ring+1.6||hides(e,h)||!sees(e,h))return null;let near=0;
 for(const o of st.r.enemies){if(o===e||!(o.hp>0))continue;if(hyp(o,e)<GAP*.8)return null;const q=S.get(o);if(q?.role==='wait'&&q.spot&&!q.spot.far&&hyp(q.spot,h)<ring+1.6)near++;}
 return near>=INNER&&d<ring+.9?null:{x:e.x,y:e.y,far:false,r:d,hx:h.x,hy:h.y,at:T(),stay:2.4+1.8*s.seed};}
const hides=(e,h)=>e.x+e.y>h.x+h.y&&cover(boxAt(e,sizeOf(e)),boxAt(h,HERO))>.05;
const fronts=(e,h)=>e.x+e.y>h.x+h.y&&cover(boxAt({x:h.x+(e.x-h.x)*.6,y:h.y+(e.y-h.y)*.6},sizeOf(e)),boxAt(h,HERO))>.05;
/* 기다리는 적의 걸음. {stay} 또는 {goal,k} */
const shooter=e=>e.ai==='hybrid'&&e.weapon!=='blade';
/* R3312: 한 번 자리 잡은 쏘는 적은 영웅이 이만큼(칸) 멀어질 때까지 서 있는다. 맞아서 조금 밀린 영웅을 한 발씩 따라 걸어 올가미가 흐트러졌다 */
const BAND=5.4;
function pace(st,e,s,h,t){if(s.open>t)return{stay:true};const d=hyp(e,h),ring=STYLES[s.style].ring;
 if(d>2.2&&window.__STORYWORLD_NAV_R3300__?.sees(e)===false){s.spot=null;return{goal:{x:h.x,y:h.y},k:.9};}/* R3300: 벽 너머에서는 둘러설 자리가 나지 않아 그 자리에 굳어 섰다 → 영웅이 보일 때까지는 걸어온다 */
 if(shooter(e)&&(s.band=d>=3&&d<=(s.band?BAND:4.3))){if(s.spot&&!s.spot.at)s.spot=null;return{stay:true};}/* 쏘는 적은 거리 띠(R1053, 3칸 밖)에 들어오면 그 자리에 선다: 한 발 들어오거나 자리를 옮기느라 올가미가 흐트러지지 않게 */
 /* 달리는 영웅을 두고는 자리를 다시 고르지 않는다(R2440): 고리에서 너무 멀어졌을 때만 영웅 쪽으로 곧장 좁히고, 닿으면 선 채로 지켜본다. 영웅이 멎으면 그때 한 번 고른다 */
 if(running()){const back=ring+(s.spot?.far?BACK:0);s.chase=d>back+(s.chase?.5:creeps(e)?1:2);if(s.spot&&!s.chase&&!s.spot.at&&d>2.4&&hyp(s.spot,h)>2&&hyp(s.spot,h)<back+2)return hyp(e,s.spot)<.3?{stay:true}:{goal:{x:s.spot.x,y:s.spot.y},k:.7};s.feintAt=Math.max(s.feintAt||0,t+.8);if(s.chase)s.spot=null;/* 쫓기 시작했으면 두고 온 옛 자리로 되돌아가지 않는다 */return s.chase?{goal:{x:h.x,y:h.y},k:.85}:{stay:true};}s.chase=false;
 if(!s.feintAt||t<s.feintAt-9)s.feintAt=t+2+3*s.seed;if(t>=s.feintAt&&d<ring+1.6&&d>2.2&&!fronts(e,h)){/* 영웅 앞에 선 적은 들어오지 않는다(가리므로) */s.feint=t;s.feintAt=t+3.2+3*s.seed;stats.feints++;}
 if(t-s.feint<.34&&t>=s.feint)return d>2.3?{goal:{x:h.x,y:h.y},k:.8}:{stay:true};/* 한 발 들어왔다 */
 const p=s.spot;if((!p||Math.hypot(h.x-p.hx,h.y-p.hy)>1.1||p.at&&(t-p.at>p.stay||d>p.r+1&&creeps(e)/* 등 뒤에서 다가올 적은 고리 밖에 굳어 있지 않는다 */||steady()&&d>Math.max(p.r,ring+(p.far?BACK:0))+.8/* 맞아 멀리 밀려난 적은 선 채로 구경하지 않고 고리로 돌아온다(R2440) */))&&st.picks>0&&!(t<s.pickAt)){st.picks--;const moved=!p||Math.hypot(h.x-p.hx,h.y-p.hy)>1.1;s.spot=moved&&steady()&&settled(st,e,s,h)||spotFor(st,e,s,h,t);if(!s.spot)s.pickAt=t+.35;}/* 한 장면에 둘까지만 고른다 */
 const q=s.spot;if(!q){const v=d||1;if(d<2.2){const g={x:h.x+(e.x-h.x)/v*2.6,y:h.y+(e.y-h.y)/v*2.6};if(!isBlocked(g.x,g.y,.34))return{goal:g,k:1};}return{stay:true};}
 const gap=hyp(e,q);if(q.at||gap<.3){if(!q.at)q.at=t;return{stay:true};}
 return{goal:{x:q.x,y:q.y},k:d<2.1?(t-s.last<1.3?1.4:1):gap>1.6?.85:.55};}
/* 나선 둘이 한쪽에 겹치면 뒤에 선 적이 앞 적에 막혀 치지 못한다 → 먼저 붙은 적의 반대편 옆으로 돌아 들어간다 */
/* 카메라 쪽에서 덮치는 큰 몸은 영웅을 통째로 가린다 → 옆이나 뒤로 돌아 든다. 돌아 들 자리, 그대로 가도 되면 null */
/* 옆에 나란히 선 적도 반 발만 움직이면 영웅 앞에 그려진다 → 이만큼(칸)은 앞으로 친다 */
const SIDE=.05,reach=e=>Math.max(.8,(+e.combatProfile?.attackShape?.range||1)*.75);
const veilOf=(e,h,R)=>{const z=sizeOf(e),hb=boxAt(h,HERO);return b=>{const p={x:h.x+Math.cos(b)*R,y:h.y+Math.sin(b)*R};return p.x+p.y>h.x+h.y-SIDE?cover(boxAt(p,z),hb):0;};};
/* R3310: 돌아 드는 데 쓸 수 있는 시간(초). 예전에는 차례를 받은 때부터 1.1초를 세어, 걸어오는 동안이나 앞 공격이 그 시간을 다 써 버렸다 → 앞을 가린 자리에서 같은 적이 서너 번 거푸 쳤다. 이제 영웅 곁에서 실제로 돈 시간만 세고, 한 번 칠 때마다 새로 준다 */
const ROUND=1.1,CLOSEIN=2.2,BULKY=2.4,BRIEF=.45,roundLeft=(e,s)=>(s.turned||0)<(sizeOf(e)[1]>=BULKY?Math.min(1.8,ROUND*Math.max(1,1.5/(+e.speed||1.5))):BRIEF);/* 키가 BULKY 칸을 넘는 큰 몸만 넉넉히(걸음이 느리면 1.8초까지) 돈다. 보통 몸까지 1.1초씩 돌게 하니 둘러싼 무리가 치는 횟수가 줄고 싸움이 비었다(R3313) */
/* 여럿이 맞선 싸움에서 아무도 치지 않은 지 QUIET 초가 지났으면 돌던 적도 손을 쓴다: 도느라 싸움이 비지 않게 */
/* 영웅이 달리다 막 멎었을 때는 자리를 고쳐 잡지 않는다(R2440): 또 달리면 돌던 적이 되돌아선다. 막 차례를 받은 1.1초는 예전대로 돈다 */
const SETTLE=.8,mayRound=(e,s,st,t)=>roundLeft(e,s)&&(t-(st.movedAt??-9)>SETTLE||t-s.since<ROUND);
const QUIET=1.3,quiet=(st,t)=>st.n>1&&t-(st.busy??-9)>QUIET;

/* 가리는지는 닿을 거리와 지금 선 거리 둘 다로 본다: 닿을 거리보다 바짝 붙은 몸이 더 가린다 */
function aside(e,h){const d=hyp(e,h),R=d<=(+e.combatProfile?.attackShape?.range||1)?Math.max(reach(e),d):reach(e)/* 이미 손이 닿으면 파고들지 않고 그 거리로 돈다 */,a=Math.atan2(e.y-h.y,e.x-h.x),veil=veilOf(e,h,R);if(veil(a)<=.12&&(d>=R||veilOf(e,h,d)(a)<=.12))return null;
 const s=S.get(e),u=s&&steady()&&T()-(s.wayAt??-9)<1.2?s.way:1;/* 돌아드는 쪽을 한 번 정하면 1.2초는 지킨다: 영웅이 움직일 때마다 좌우로 뒤집히지 않게(R2440) */
 for(const m of[.6,-.6,1.1,-1.1,1.6,-1.6,2.1,-2.1]){const w=m*u;const p={x:h.x+Math.cos(a+w)*R,y:h.y+Math.sin(a+w)*R};if(veil(a+w)<=.08&&!isBlocked(p.x,p.y,.34)&&sees(e,p)){if(s){s.way=Math.sign(w);s.wayAt=T();}return p;}}return null;}
function flank(e,goal){const s=cur&&cur.r===here()&&S.get(e),h=s&&s.role==='lead'&&!e.attack?hero():null;if(!h||!goal||Math.hypot(goal.x-h.x,goal.y-h.y)>.3)return null;const d=hyp(e,h),R=reach(e);if(d>4||running())return null;/* 달리는 영웅에게는 옆으로 돌아 들지 않고 곧장 간다: 돌아 들 자리가 영웅을 따라 뛰어다녀 곁에서 이리저리 꺾였다(R2440) */const a=Math.atan2(e.y-h.y,e.x-h.x);
 const p=aside(e,h);if(p){s.round=T();return p;}const veil=veilOf(e,h,R);
 if(d<R+.15)return null;
 for(const o of cur.r.enemies){if(o===e||!(o.hp>0)||hyp(o,h)>=d-.1||hyp(o,h)>2.2)continue;let k=a-Math.atan2(o.y-h.y,o.x-h.x);k=Math.atan2(Math.sin(k),Math.cos(k));if(Math.abs(k)>.75)continue;
  for(const w of[(k>=0?1:-1)*1.25,(k>=0?-1:1)*1.25].sort((u,v)=>(veil(a-k+u)>.12)-(veil(a-k+v)>.12))){const b=a-k+w,p={x:h.x+Math.cos(b)*R,y:h.y+Math.sin(b)*R};if(!isBlocked(p.x,p.y,.34)&&sees(e,p))return p;}}
 return null;}
/* 다른 몹의 몸 간격에 거푸 되밀리면(제 걸음과 반대로) 그 자리에 선다: 밀고 되밀려 떨지 않게 */
function shoved(e,s,h,t){const far=hyp(e,h)>2.1,w=s.step;if(!far&&s.spot?.at)s.spot=null;const q=s.spot;s.step=null;if(q&&q.at){q.x=e.x;q.y=e.y;return;}if(!w||t>w[4])return;const px=e.x-w[2],py=e.y-w[3],back=px*w[0]+py*w[1]<0&&Math.hypot(px,py)>Math.hypot(w[0],w[1])*.5;if(back&&q&&far){if(hides(e,h))giveUp(s,t);else{q.x=e.x;q.y=e.y;q.at=t;}}}
/* 가던 자리에 못 간다: 그쪽을 잠시 빼고 다른 자리를 고른다 */
function giveUp(s,t){if(s.spot)s.bad=[s.spot.x,s.spot.y,t+2.5];s.spot=null;s.stuck=0;}
const look=(e,h)=>G(()=>{e.direction=facing(h.x-e.x,h.y-e.y);},0);
function halt(e,h){e.moving=false;e.moveDX=e.moveDY=0;if(e.state==='move')e.state='idle';look(e,h);}

const still=new Map();let walk=null,installed=false;
function install(){if(installed||typeof tick!=='function')return;installed=true;
 /* 기다리는 적과 무너진 적의 걸음은 아래 after 가 한 장면에 한 번만 정한다: 엔진·맴돌기(R98)가 시키는 걸음은 받지 않는다 */
 if(typeof moveAI3==='function'){walk=moveAI3;moveAI3=function(e,...a){if(still.size&&still.has(e))return;let g=null;try{g=flank(e,a[0]);}catch(err){fail(err);}return g?walk.call(this,e,g,...a.slice(1)):walk.call(this,e,...a);};}
 if(typeof hurt==='function'){const base=hurt;hurt=function(d,src,...a){const why=G(()=>String(player.invReason||''),''),out=base.call(this,d,src,...a);
   try{const s=src&&typeof src==='object'&&S.get(src);if(s&&src.attack){if(out==='parried')s.why='parry';else if(out==='invulnerable'&&/회피|블링크/.test(why))s.why='dodge';else s.landed=true;}}catch(err){fail(err);}return out;};}
 if(typeof tickEnemies==='function'){const base=tickEnemies;tickEnemies=function(dt,...a){let st=null;still.clear();try{st=scene();if(st){const t=T();assign(st,t);for(const e of st.r.enemies){const s=S.get(e);if(s&&e.hp>0&&!e.attack&&(s.role==='wait'||s.role&&s.open>t))still.set(e,[e.x,e.y]);}}}catch(err){fail(err);still.clear();}let out;try{out=base.call(this,dt,...a);if(st)try{after(st,dt);}catch(err){fail(err);}}finally{still.clear();}return out;};}
 if(typeof drawEnemy==='function'){const base=drawEnemy;drawEnemy=function(e,...a){const c=G(()=>ctx.commands,null),n=Array.isArray(c)?c.length:-1,out=base.call(this,e,...a);if(n>=0&&e&&e.hp>0&&S.has(e)&&prefs.on)try{pose(e,c,n);}catch(err){fail(err);}return out;};}
 arm();}
function after(st,dt){st.picks=2;const t=T(),h=hero();if(!h||here()!==st.r)return;if(running())st.movedAt=t;if(st.r.enemies.some(e=>e.hp>0&&(e.attack||e.rangedWindup>0)&&hyp(e,h)<8))st.busy=t;for(const e of st.r.enemies){const s=S.get(e);if(!s||!(e.hp>0))continue;const k=e.attack,shot=e.rangedWindup>0;
  if(k){if(s.atk!==k.id){s.atk=k.id;s.turned=0;s.judged=false;s.landed=false;s.why='';if(s.role==='lead'){s.left--;s.since=t;}}
   if(k.committed&&!s.judged){s.judged=true;if(!s.landed&&plain(e)){const f=k.shape154||e.combatProfile.attackShape;s.why=s.why||'miss';s.openFrom=t;s.open=t+(+f.active||0)+(+f.recovery||0)+OPEN;stats.opens++;}}}
  else if(s.atk!==null){s.atk=null;if(s.role==='lead'&&s.left>0&&s.open<=t)e.cd=Math.min(e.cd,STYLES[s.style].again);}
  /* 쏘기도 하는 적(hybrid): 한 발이 한 번이다 */
  if(shot&&!s.shot&&s.role==='lead'){s.left--;s.since=t;}else if(!shot&&s.shot&&s.role==='lead'&&s.left>0)e.cd=Math.min(e.cd,STYLES[s.style].again+.5);s.shot=shot;
  if(s.role==='lead'&&!k&&s.round!==undefined&&t-s.round<dt*1.5&&hyp(e,h)<CLOSEIN)s.turned=(s.turned||0)+dt;
  /* 이미 손 닿는 데 선 맞상대는 엔진이 걸리지 않는다 → 가리고 있으면 여기서 마저 돌린다(ROUND 까지) */
  if(s.role==='lead'&&!k&&!shot&&!e.moving&&walk&&!(s.open>t)&&!(e.rest>0)&&!(e.hitTimer>0)&&mayRound(e,s,st,t)&&!running()&&hyp(e,h)<CLOSEIN){const g=aside(e,h);if(g){s.round=t;walk(e,g,dt);look(e,h);}continue;}
  const p=still.get(e);if(!p||k||shot||!s.role)continue;const moved=Math.hypot(e.x-p[0],e.y-p[1]);if(moved>.25)continue;/* 블링크·밀쳐내기는 그대로 */
  if(moved>0){e.x=p[0];e.y=p[1];}halt(e,h);if(e.rest>0||e.hitTimer>0||!walk)continue;shoved(e,s,h,t);const act=pace(st,e,s,h,t);if(act.stay)continue;still.delete(e);const x=e.x,y=e.y;walk(e,act.goal,dt*act.k*(hyp(e,h)<=STYLES[s.style].ring?1:eyed(e)?.3:creeps(e)?1.4:1)/* 눈길의 지역: 둘러서러 오는 걸음도 보는 앞에서는 머뭇거리고 등 뒤에서는 빨라진다 */);s.step=[e.x-x,e.y-y,e.x,e.y,t+dt*1.5];{const l=Math.hypot(e.x-x,e.y-y);if(l>.004)s.went=[(e.x-x)/l,(e.y-y)/l,t];}s.stuck=Math.hypot(e.x-x,e.y-y)<.004?(s.stuck||0)+dt:0;if(s.stuck>.3)giveUp(s,t);if(hyp(e,h)<4.5&&t-s.feint>.34)look(e,h);}}

// ── 공격 시작의 문 ── 기다리는 적과 무너진 적은 치지 못한다
function deny(e,kind){if(!prefs.on||!e||e.attack)return false;const st=cur;if(!st||st.r!==here())return false;const s=S.get(e);if(!s)return false;if(plain(e)&&openLeft(e)>0)return true;const t=T();if(s.role==='wait')return true;if(s.role!=='lead'||!mayRound(e,s,st,t)||quiet(st,t))return false;if(t-(s.round??-9)<.12)return true;/* 돌아 드는 중이면 정한 시간(ROUND)까지는 치지 않고 마저 돈다 */
 /* R3310: 숨을 고르자마자 치려는 순간에도 가리고 있는지 먼저 본다. 전에는 걸음을 정하는 장면보다 공격이 먼저 시작돼, 앞을 가린 채 그대로 쳤다 */
 const h=hero();if(kind==='melee'&&h&&!running()&&hyp(e,h)<CLOSEIN&&aside(e,h)){s.round=t;return true;}return false;}
let tries=0;
function gate(){const M=window.__STORYWORLD_HOSPITAL_MOTION_R53__;if(!M||typeof M.canPrepare!=='function')return false;if(M.__r1685)return true;if(!M.__r1672&&tries<100)return false;/* R1672 바깥에 선다 */
 window.__STORYWORLD_HOSPITAL_MOTION_R53__=Object.freeze({...M,__r1685:true,canPrepare(e,kind,...a){try{if(deny(e,kind)){stats.held++;return false;}}catch(err){fail(err);}return M.canPrepare.call(this,e,kind,...a);}});return true;}
function arm(){try{if(gate())return;}catch(e){fail(e);}if(++tries<=110&&typeof setTimeout==='function')setTimeout(arm,250);}

// ── 몸짓 ── 그린 뒤 몸 그림의 네 모서리만 발밑을 축으로 기울인다(판정·자리·이름표·체력 줄은 그대로). rot 앞(영웅 쪽)이 +
const D=Math.PI/180,ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
function gesture(e,s,t){const g={rot:0,dx:0,sx:1,sy:1},k=e.attack,left=openLeft(e,t);
 if(k){const f=k.shape154||e.combatProfile?.attackShape||{},w=+(k.castWindup150??f.windup)||.4,u=+k.elapsed||0;
  if(u<w){const p=ease(u/w*1.25),q=u/w;switch(STYLES[s.style].arm){
    case'coil':g.rot=-6*D*p;g.dx=-.05*p;break;
    case'sink':g.sy=1-.075*p;g.sx=1+.03*p;g.rot=-2.5*D*p;break;
    case'lean':g.rot=-9*D*p;break;
    case'rise':g.sy=1+.055*p;g.sx=1-.02*p;g.rot=-5*D*p;break;
    case'sway':g.rot=(q<.55?5*Math.sin(q/.55*Math.PI*2):-7*ease((q-.55)/.45))*D;break;}return g;}
  const v=u-w,rr=(+f.active||.1)+(+f.recovery||.3);if(!(left>0)){const p=1-ease(v/rr);g.rot=8*D*p;g.dx=.07*p;return g;}}
 if(left>0){const from=fin(s.openFrom)?t-s.openFrom:0,i=ease(from/.16),o=ease(left/.28),env=(s.open>t?i:1)*o,back=s.why==='parry';
  g.rot=((back?-13:12)+3.2*Math.sin(t*9+s.seed*6))*D*env;g.dx=(back?-.09:.08)*env;g.sy=1-.06*env;return g;}
 if(s.role==='wait'){const v=t-s.feint;if(v>=0&&v<.5){g.rot=6*D*Math.sin(Math.min(1,v/.5)*Math.PI);return g;}g.rot=(-1.6+1.4*Math.sin(t*1.9+s.seed*6.3))*D;g.sy=1-.012*(1+Math.sin(t*2.4+s.seed*5));}
 return g;}
/* 기다리는 적은 한 단 어둡다: 누가 지금 상대인지 먼저 읽힌다. 다섯 단으로 서서히 바뀐다 */
const DIM=['',...[1,2,3,4].map(i=>`brightness(${(1-.085*i).toFixed(3)}) contrast(${(1-.03*i).toFixed(2)}) saturate(${(1-.09*i).toFixed(2)})`)];
/* 영웅 바로 뒤에서 겹치는 맞상대는 두 단만 어둡다: 흰 영웅이 흰 날개에 묻히지 않게(기다리는 적보다는 밝다) */
function dimOf(s,t,back){const to=s.role==='wait'?4:back?2:0,dt=Math.min(.1,Math.max(0,t-(s.dimAt??t)));s.dimAt=t;s.dim=Math.max(0,Math.min(4,(s.dim||0)+Math.sign(to-(s.dim||0))*Math.min(Math.abs(to-(s.dim||0)),dt*(to>(s.dim||0)?9:22))));return DIM[Math.round(s.dim)];}
/* 그래도 영웅 앞에 선 몸이 영웅을 덮으면 그 몸이 비친다. R110(mobs-r109)이 같은 일을 하지만 몸 너비를 키의 .62배로 어림해, 키보다 훨씬 넓은 그림은 놓친다 → 실제로 그려진 넓이로 잰다 */
const CLEAR=.4;
function veiled(b,h){const p=project(h.x,h.y),H=G(()=>actorHeight(),0)||HERO[1]*TILE_PX(),x0=p.x-H*.28,x1=p.x+H*.28,y0=p.y-H*.95,y1=p.y-H*.08,X=b.map(q=>q[0]),Y=b.map(q=>q[1]),l=Math.min(...X),r=Math.max(...X),c=(l+r)/2,w=(r-l)*.42;
 return Math.max(0,Math.min(c+w,x1)-Math.max(c-w,x0))*Math.max(0,Math.min(Math.max(...Y),y1)-Math.max(Math.min(...Y)+H*.1,y0))/((x1-x0)*(y1-y0));}
function glass(e,s,top,h,t){const f=e.x+e.y>h.x+h.y-SIDE&&!G(()=>window.__STORYWORLD_BOSS3D_R1590__?.shows?.(e),false)/* 새 3D 보스는 영웅 자리에만 창을 낸다(R1849) */?veiled(top.points,h):0,to=f>.15?1-(1-CLEAR)*Math.min(1,(f-.15)/.35):1,dt=Math.min(.1,Math.max(0,t-(s.litAt??t))),v=s.lit??1;s.litAt=t;s.lit=to<v?Math.max(to,v-dt*7):Math.min(to,v+dt*4);return s.lit;}
const FX=/fx|effect|vfx|blood|pixel|glow|shadow|ring|halo|aura|mark|sigil|telegraph|r411|r163|r292/i,srcOf=c=>String(c?.sourcePath||c?.image?.__path||c?.image?.src||'');
function pose(e,c,n){const h=hero(),s=S.get(e);if(!h)return;const B=[];let H=0,top=null;
 for(let i=n;i<c.length;i++){const m=c[i];if(m?.kind!=='image'||m.owner?.kind!=='enemy'||!Array.isArray(m.points)||m.points.length<4||FX.test(srcOf(m)))continue;const hh=Math.hypot(m.points[3][0]-m.points[0][0],m.points[3][1]-m.points[0][1]);B.push([m,hh]);if(hh>H){H=hh;top=m;}}
 if(!top||H<8)return;const t=T(),u=TILE_PX();if(u>0){const w=Math.min(4.5,Math.hypot(top.points[1][0]-top.points[0][0],top.points[1][1]-top.points[0][1])/u);if(!(s.bw>=w)){s.bw=w;s.bh=Math.min(4.5,H/u);}/* 치는 그림이 걷는 그림보다 넓다: 가장 넓은 것을 기억한다 */}
 const lit=glass(e,s,top,h,t);if(lit<.99)for(const[m,hh]of B)if(hh>=H*.5)m.style={...m.style,globalAlpha:Math.min(fin(m.style?.globalAlpha)?m.style.globalAlpha:1,lit)};
 const f=dimOf(s,t,e.x+e.y<h.x+h.y-SIDE&&veiled(top.points,h)>(s.back?.2:.3));s.back=Math.round(s.dim)>0&&s.role!=='wait';if(f)for(const[m,hh]of B)if(hh>=H*.5){const o=typeof m.style?.filter==='string'&&m.style.filter!=='none'?m.style.filter+' ':'';m.style={...m.style,filter:o+f};}
 if(calm())return;const g=gesture(e,s,t);if(Math.abs(g.rot)<.004&&Math.abs(g.dx)<.004&&Math.abs(g.sy-1)<.004)return;
 const q=project(e.x,e.y),to=project(h.x,h.y),dir=to.x>=q.x?1:-1,a=g.rot*dir,co=Math.cos(a),si=Math.sin(a),dx=g.dx*H*dir;
 for(const[m,hh]of B)if(hh>=H*.5)m.points=m.points.map(p=>{const x=(p[0]-q.x)*g.sx,y=(p[1]-q.y)*g.sy;return[q.x+x*co-y*si+dx,q.y+x*si+y*co];});}
const TILE_PX=()=>G(()=>project(1,0).x-project(0,0).x,0);

function set(o={}){if(typeof o.on==='boolean')prefs.on=o.on;if(!prefs.on){S=new WeakMap();cur=null;}G(()=>localStorage.setItem(KEY,JSON.stringify(prefs)),0);return{...prefs};}
window.__STORYWORLD_DUEL_R1685__=Object.freeze({revision:REV,KEY,set,state,open:e=>openLeft(e),pure:Object.freeze({STYLES,styleOf,leadsOf,gesture}),
 inspect:()=>{const st=cur,L=(st?.r.enemies||[]).map(e=>[e,S.get(e)]).filter(x=>x[1]?.role);return{revision:REV,on:prefs.on,active:!!st,gated:!!window.__STORYWORLD_HOSPITAL_MOTION_R53__?.__r1685,leads:L.filter(x=>x[1].role==='lead').length,waits:L.filter(x=>x[1].role==='wait').length,stats:{...stats},lastError};}});
install();
})();
