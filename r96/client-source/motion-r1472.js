// R1472 2D 몹 모션 칸 크기·칸 머무는 시간·맞는 순간 멈칫 — 사용자 2026-12-11 "둘다개선"(모션 자연스러움·일관성).
//  ① 칸 크기: motion-r1472-data.js(scripts/r1472-motion-normalize.py 가 만든 표)의 칸 배율 fk 를 시트 경로로 찾아 준다.
//     악성 사념체 SN-03~14·상대 초인 죽음 칸은 1칸(초인 8칸)부터 몸 전체가 0.80~0.88배로 다시 그려져 죽는 순간 '쑥 줄어들던' 것 →
//     mob-dir-art-r1377.js(살아 있는 몸, R1435 칸 배율이 없는 시트만)·mob-death-r462.js(죽음 칸)가 발 줄·가운데 기준으로 fk 배 해서 그린다.
//  ② 칸 머무는 시간(그림만, 판정·피해·시간은 그대로 — R47 시뮬레이션 정지 없음):
//     공격: 준비 마지막 칸(들어 올린 자세)을 1.8배 오래, 치는 칸은 회수 시간 앞 25% 까지 이어 보여 준다(무기가 맞은 자리에 멈칫),
//           회수 마지막 칸은 1.3배(제자리로 가라앉음). 피격: 첫 칸(맞은 순간)을 1.7배. 죽음: 첫 칸 1.35배, 나머지는 줄여서 전체 길이는 그대로.
//  ③ 맞는 순간 멈칫: 영웅 체력이 줄어든 순간 치는 칸(또는 회수 앞 25%)에 있던 몹, 막 맞은 몹의 몸을 90ms 동안 좌우로 몸 키 1.5%·1.2% 떤다(점점 줄어듦).
//     화면 흔들림은 R750 이 맡고 여기서는 몹 몸만(카메라·캔버스·입자와 무관).
//  끄기: localStorage['storyworld.r1472.motion']='{"on":false}'(전부 옛 모습). 점검: window.__STORYWORLD_MOTION_R1472__.inspect()
(()=>{'use strict';
const KEY='storyworld.r1472.motion',prefs={on:true};
try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&q.on===false)prefs.on=false;}catch(_){}
const stats={fk:0,atk:0,hit:0,death:0,stop:0};
const DATA=()=>window.__STORYWORLD_MOTION_R1472_DATA__||{fk:{}};
const tail=p=>String(p||'').split('?')[0].replace(/^(?:\.\/|\/)+/,'');
const fin=Number.isFinite;
/* 칸 배율: 표에 없으면 1 */
function fk(path,f){if(!prefs.on)return 1;const a=(DATA().fk||{})[tail(path)],v=Array.isArray(a)?+a[f|0]:NaN;if(v>0&&v!==1&&v<=1.5){stats.fk++;return v;}return 1;}
/* 가중치 w 로 나눈 진행도 p(0~1) → 칸 번호 */
function pick(w,p){let s=0;for(const x of w)s+=x;const q=Math.max(0,Math.min(1,fin(p)?p:0))*s;let acc=0;for(let i=0;i<w.length;i++){acc+=w[i];if(q<acc)return i;}return w.length-1;}
function ones(n){return Array.from({length:Math.max(1,n|0)},()=>1);}
/* R1377 atkCell 과 같은 꼴(준비 0..k-1, 치기 k, 회수 k+1..n-1) — 머무는 시간만 바꾼다. 꺼져 있으면 null(옛 규칙) */
const HOLD_UP=1.8,FOLLOW=.25,SETTLE=1.3,HIT0=1.7,DEATH0=1.35,DEATH_STEP=.16;
function atkCell(n,a){if(!prefs.on||!a||!(n>0))return null;n|=0;const k=Math.floor(n/2);stats.atk++;
 if(n<3)return Math.max(0,Math.min(n-1,a.ph==='windup'?0:n-1));
 if(a.ph==='active')return k;
 if(a.ph==='windup'){if(k<=1)return 0;const w=ones(k);w[k-1]=HOLD_UP;return Math.min(k-1,pick(w,a.p));}
 const p=fin(a.p)?a.p:1;if(p<FOLLOW)return k;const r=n-k-1;if(r<=0)return n-1;const w=ones(r);w[r-1]=SETTLE;return Math.min(n-1,k+1+pick(w,(p-FOLLOW)/(1-FOLLOW)));}
/* 피격: q = 0(막 맞음)→1(끝) */
function hitCell(n,q){if(!prefs.on||!(n>0))return null;n|=0;stats.hit++;if(n===1)return 0;const w=ones(n);w[0]=HIT0;return pick(w,q);}
/* 죽음: 나이 → 칸(전체 n×.16초 그대로) */
function deathCell(n,age){if(!prefs.on||!(n>0)||!fin(+age)||age<0)return null;n|=0;stats.death++;const T=n*DEATH_STEP;if(age>=T)return n-1;if(n===1)return 0;
 const w=ones(n);w[0]=DEATH0;const rest=(n-DEATH0)/(n-1);for(let i=1;i<n;i++)w[i]=rest;return pick(w,age/T);}
/* 맞는 순간 멈칫: 영웅 체력이 준 시각을 기억해 두고, 그 뒤 90ms 동안 치던 몹·맞은 몹 몸을 좌우로 떤다 */
const STOP=.09;let hpLast=NaN,hpAt=-9,hpSeen=-9;
function heroHit(t){try{const pl=typeof player==='object'&&player?player:null;if(!pl||!fin(pl.hp))return;if(t!==hpSeen){hpSeen=t;if(fin(hpLast)&&pl.hp<hpLast-1e-6)hpAt=t;hpLast=pl.hp;}}catch(_){}}
function after(e,c,a,hurt,t){if(!prefs.on||!c||!Array.isArray(c.points)||!fin(t))return;const V=c.r1377Vis;if(!(V>0))return;heroHit(t);
 let amp=0,age=0;
 if(a&&(a.ph==='active'||a.ph==='recovery'&&(a.p||0)<FOLLOW)){age=t-hpAt;if(age>=0&&age<STOP)amp=.015;}
 else if(hurt&&e&&fin(e.hitTimer)){age=.15-e.hitTimer;if(age>=0&&age<STOP)amp=.012;}
 if(!amp)return;const d=V*amp*(1-age/STOP)*(Math.floor(age/.03)%2?-1:1);
 c.points=c.points.map(([x,y,...r])=>[x+d,y,...r]);c.r1472Stop=1;stats.stop++;}
window.__STORYWORLD_MOTION_R1472__={fk,atkCell,hitCell,deathCell,after,pick,
 get on(){return prefs.on;},
 set(p={}){if(typeof p.on==='boolean'){prefs.on=p.on;try{localStorage.setItem(KEY,JSON.stringify({on:p.on}));}catch(_){}}return {...prefs};},
 inspect(){const D=DATA();return {on:prefs.on,rev:D.rev||null,sheets:Object.keys(D.fk||{}).length,stats:{...stats}};}};
})();
