// R217 — 시야 범위를 0.7배까지 좁혀 영웅을 크게(사용자 2026-11-02 "시야 0.7배까지 영웅잘보이게설정추가").
//  원래 카메라 설정(R63 '가로·세로 표시 범위')은 1~2배만 된다. 그 위에 '시야 배율'(0.7~1, 기본 1)을 곱한다:
//  카메라가 정한 확대값(zoom)을 매 장면 원래 값으로 되돌린 뒤 카메라를 돌리고, 끝나면 zoom ÷ 배율 로 바꾼다(값이 쌓이지 않게).
//  0.7배면 보이는 범위가 가로·세로 70%로 줄고 영웅·몹·지형이 약 1.43배 크게 보인다. 판정·이동은 그대로.
// R3716(사용자 2026-12-30 "무한생존 모바일은 시야를 좁게해서 시야내 들어오는 고품질 몹숫자자체를 줄이는 방향"): 휴대폰 무한생존 본진에서는 직접 고른 값이 없을 때
//  시야를 .85 로 좁힌다(PC·이야기·일기토는 그대로). 좁아진 만큼 화면 밖에서 오는 적은 가장자리의 작은 붓자국으로 방향을 알린다.
//  환경 설정 창에 '시야 배율' 밀대를 둔다. storyworld.r217.view {f:0.7~1} 에 저장.
(()=>{'use strict';
if(window.__STORYWORLD_VIEW_R217__)return;
const REV='R3716-view-3',KEY='storyworld.r217.view',MIN=.7,MAX=1,NARROW=.85;
let f=1,own=false;try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');if(Number.isFinite(s.f)){f=Math.min(MAX,Math.max(MIN,s.f));own=true;}}catch(_){}
const stats={ticks:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
let raw=null;
const touch=()=>{try{return matchMedia('(pointer:coarse)').matches;}catch(_){return false;}};
const field=()=>{try{return typeof room!=='undefined'&&!!room?.survivalR600&&!window.__STORYWORLD_SURVIVAL_WINGS_R1430__?.duelSide?.()&&touch();}catch(_){return false;}};
const now=()=>own?f:field()?NARROW:1;
if(typeof cameraTick==='function'){const base=cameraTick;cameraTick=function(...a){const f=now();
 if(!(f<.999)||typeof zoom!=='number'){if(raw!==null&&typeof zoom==='number'){zoom=raw;raw=null;}return base.apply(this,a);}
 try{if(raw!==null)zoom=raw;}catch(e){fail(e);}
 const r=base.apply(this,a);
 try{raw=zoom;zoom=raw/f;stats.ticks++;}catch(e){fail(e);}return r;};}
function set(v){const n=Number(v);own=true;if(Number.isFinite(n))f=Math.min(MAX,Math.max(MIN,n));try{localStorage.setItem(KEY,JSON.stringify({f}));}catch(_){}return f;}
function reset(){own=false;f=1;try{localStorage.removeItem(KEY);}catch(_){}return now();}/* 기기 기본으로 */
// ---- 설정 창 ----
try{if(typeof showSettings==='function'){const base=showSettings;showSettings=function(...a){const r=base.apply(this,a);try{const grid=document.querySelector('#panel .settings')||document.querySelector('.settings');
 if(grid&&!document.getElementById('viewFactorR217')){const label=document.createElement('label');label.textContent='시야 배율 ';const inp=document.createElement('input');inp.type='range';inp.id='viewFactorR217';inp.min=String(MIN);inp.max=String(MAX);inp.step='0.05';inp.value=String(now());
  const out=document.createElement('output');out.textContent=now().toFixed(2)+'배';inp.oninput=()=>{set(inp.value);out.textContent=f.toFixed(2)+'배';};inp.onchange=inp.oninput;
  const hint=document.createElement('span');hint.className='small muted';hint.textContent=' (0.7배 = 영웅이 크게 보임)';label.append(inp,out,hint);grid.appendChild(label);}}catch(e){fail(e);}return r;};}}catch(e){fail(e);}
// ---- R3716 화면 밖에서 오는 적 ---- 여덟 방향으로 묶어 가장자리에 하나씩. 0.12초마다 자리를 고치고 사이는 CSS 가 잇는다(장면마다 하는 일 없음)
const REACH=9,STEP=.12;let box=null,els=[],turn=[],live=[],at=-1e9;
const BRUSH="data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><path d='M9 5C20 8 34 15 44 24 34 33 21 40 8 43 14 37 19 31 20 25 20 18 15 11 9 5Z' fill='#0d0a0c' fill-opacity='.82'/><path d='M14 10C23 13 32 18 40 24 32 30 24 35 15 38 21 33 25 28 25 24 25 19 20 14 14 10Z' fill='#a3202a'/><path d='M23 15C29 18 34 21 38 24 34 27 30 29 26 31 29 28 30 26 30 24 30 21 27 18 23 15Z' fill='#e9d9c0' fill-opacity='.8'/></svg>");
function marksOf(){const out=[],h=project(player.x,player.y),u=TILE*zoom,rx=REACH*u,ry=REACH*u*.6,rows=new Map();
 for(const e of room.enemies||[]){if(!e||!(e.hp>0))continue;const q=project(e.x,e.y),ox=q.x<0?-q.x:q.x>W?q.x-W:0,oy=q.y<0?-q.y:q.y>H?q.y-H:0;if(!(ox+oy>0)||ox>rx||oy>ry)continue;
  const a=Math.atan2(q.y-h.y,q.x-h.x),k=(Math.round(a/(Math.PI/4))+8)%8;let r=rows.get(k);if(!r)rows.set(k,r={k,n:0,cx:0,cy:0,d:Infinity});r.n++;r.cx+=Math.cos(a);r.cy+=Math.sin(a);r.d=Math.min(r.d,Math.max(ox/rx,oy/ry));}
 const wide=W>H,L=18,R=W-(wide?92:18),T=wide?Math.max(116,H*.24):Math.max(128,H*.16),B=H-(wide?44:Math.max(156,H*.2));
 // 구석에 놓인 것(가로 = 왼쪽 아래 체력 구슬, 세로 = 오른쪽 회피·배치 단추)은 비켜 간다: 그 칸 안이면 가까운 바깥 테두리로 민다
 const clear=m=>{if(wide){const x=192,y=H-166;if(m.x<x&&m.y>y){if(x-m.x<m.y-y)m.x=x;else m.y=y;}}else{const x=W-92,y=H-268;if(m.x>x&&m.y>y){if(m.x-x<m.y-y)m.x=x;else m.y=y;}}return m;};
 for(const r of rows.values()){const a=Math.atan2(r.cy,r.cx),c=Math.cos(a),s=Math.sin(a);let k=Infinity;if(c>1e-6)k=Math.min(k,(R-h.x)/c);if(c<-1e-6)k=Math.min(k,(L-h.x)/c);if(s>1e-6)k=Math.min(k,(B-h.y)/s);if(s<-1e-6)k=Math.min(k,(T-h.y)/s);
  k=Math.max(0,k);out.push(clear({k:r.k,n:r.n,angle:a,x:Math.max(L,Math.min(R,h.x+c*k)),y:Math.max(T,Math.min(B,h.y+s*k)),near:1-r.d}));}return out;}
function paint(list){if(!box){if(!list.length)return;const host=typeof $==='function'?$('stage'):null;if(!host)return;box=document.createElement('div');box.id='r3716Edge';box.setAttribute('aria-hidden','true');box.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:11;overflow:hidden';
  for(let i=0;i<8;i++){const e=document.createElement('div');e.style.cssText='position:absolute;left:-16px;top:-16px;width:32px;height:32px;opacity:0;background:url("'+BRUSH+'") center/contain no-repeat;transition:transform .14s linear,opacity .25s';box.appendChild(e);els.push(e);}host.appendChild(box);}
 const on=new Map(list.map(m=>[m.k,m]));els.forEach((e,i)=>{const m=on.get(i);if(!m){if(e.style.opacity!=='0')e.style.opacity='0';return;}
  const p=turn[i]??m.angle,t=turn[i]=p+Math.atan2(Math.sin(m.angle-p),Math.cos(m.angle-p));/* 앞의 각에서 가까운 쪽으로 이어 돌린다(왼쪽은 π 와 -π 가 이웃) */
  const s=m.n>=8?1.35:m.n>=3?1.12:.9;e.style.transform='translate('+m.x.toFixed(1)+'px,'+m.y.toFixed(1)+'px) rotate('+t.toFixed(2)+'rad) scale('+s+')';e.style.opacity=(.65+.3*Math.max(0,Math.min(1,m.near))).toFixed(2);});}
if(typeof draw==='function'){const base=draw;draw=function(...a){const r=base.apply(this,a);try{const show=field()&&started&&!modal&&!loading&&player?.hp>0;if(!show){if(live.length){live=[];paint(live);}}else if(Math.abs(time-at)>=STEP){at=time;live=marksOf();paint(live);}}catch(e){fail(e);}return r;};}
window.__STORYWORLD_VIEW_R217__=Object.freeze({revision:REV,set,reset,factor:now,marks:()=>live.map(m=>({...m})),MIN,MAX,inspect:()=>({revision:REV,f:now(),own,raw,stats:{...stats},lastError})});
})();
