/* R4310 손맛 조절판 — 사용자 2026-12-31 "응 너추천대로 진행"(추천 4번: 멈칫·흔들림·공격 속도를 플레이하면서 슬라이더로 직접 맞추는 개발용 창).
 *  여는 법: 게임 주소 끝에 ?feel=1. 이 표시가 없으면 첫 줄에서 바로 끝난다 — 감싸는 함수도, 저장된 값 읽기도, 화면도 없다(일반 플레이어에게 안 보이고 렉도 없음).
 *  값을 새로 갖지 않는다. 지금 게임의 손맛(R1552·R1553·R1560·R750·R2950·R2460·R1590)이 100%이고, 여기서는 곱하는 배율만 정한다.
 *   · 멈칫: 휘둘러 맞힌 직후 게임 시간 .05초(기술·보스 .07초)를 배율만큼 길거나 짧게 흘린다 → 영웅·적·보스의 굳는 때와 깊은 한 칼이 함께 늘고 준다. 여럿을 베거나 촘촘히 맞혀도 .25초에 한 번.
 *   · 화면 흔들림: R1421 의 shake() 에 곱한다. 게임 설정에서 끈 흔들림은 되살리지 않는다.
 *   · 공격 속도: HEROES 의 interval 을 나눈다. 끄면 정확히 원래 값.
 *   · 밀려남: R1553 의 밀림(k('push') 를 읽음)과 보스 3D shove 의 세기에 곱한다.
 *  함께하기(협동)에서는 쉰다. 점검: window.__STORYWORLD_FEEL_TUNER_R4310__.inspect() */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_FEEL_TUNER_R4310__)return;
{let s='';try{s=location.search||'';}catch(_){}if(!/[?&]feel=1(?:&|$)/.test(s))return;}
const REV='R4310-feel-tuner-1',KEY='storyworld.r4310.feel',HOLD=.05,HEAVY=.07,GAP=.25,STEP=.05;
const ROWS=Object.freeze([
 {k:'stop',name:'때릴 때 멈칫',min:0,max:300,step:10,low:'없음',high:'길게',copy:'멈칫'},
 {k:'shake',name:'화면 흔들림',min:0,max:300,step:10,low:'없음',high:'세게',copy:'화면 흔들림'},
 {k:'speed',name:'공격 속도',min:70,max:150,step:5,low:'느리게',high:'빠르게',copy:'공격 속도'},
 {k:'push',name:'적이 밀려나는 정도',min:0,max:300,step:10,low:'없음',high:'멀리',copy:'밀려남'}]);
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},clamp=(v,a,b)=>v<a?a:v>b?b:v;
const V={};for(const r of ROWS)V[r.k]=100;
const stats={holds:0,errors:0};let lastError=null,raw=false,installed=false,left=0,wait=0,watch=null,ui=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
function take(o){for(const r of ROWS){const v=o?.[r.k];if(typeof v==='number'&&Number.isFinite(v))V[r.k]=Math.round(clamp(v,r.min,r.max));}}
take(G(()=>JSON.parse(localStorage.getItem(KEY)||'null'),null));
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';};
const k=n=>raw||!solo()?1:V[n]/100;
// ── 공격 속도 ── 바꾸기 전의 간격을 적어 두고 늘 그 값에서 나눈다(여러 번 바꿔도 어긋나지 않게)
const base={};
function pace(){const s=k('speed'),H=G(()=>HEROES,null);if(!H)return;for(const id in H){const h=H[id];if(!(h?.interval>0))continue;const b=base[id];
  if(!b){if(s!==1)base[id]={at:h.interval,set:h.interval=h.interval/s};continue;}
  if(h.interval!==b.set)b.at=h.interval;/* 그 사이 다른 파일이 새로 정했으면 그 값이 바탕 */h.interval=b.set=s===1?b.at:b.at/s;}}
// ── 멈칫 ──
function struck(e,src){const p=player;if(!(wait<=0)||k('stop')===1||src?.friendly===false||src?.r1157Summon||p.r720Ally||!(p.attackAnim>0||p.skillAnim>0||p.ultimateAnim>0||G(()=>window.__STORYWORLD_HIT_SYNC_R1552__.releasing(),false)))return;
 left=e.boss||e.midboss||p.skillAnim>0||p.ultimateAnim>0?HEAVY:HOLD;wait=GAP;stats.holds++;}
/* 화면 시간 dt 가 게임 시간 얼마인가: 멈칫이 남은 동안만 1/배율로 흐른다 */
function warp(dt){if(!(left>0)||!(dt>0))return dt;const m=k('stop'),need=left*m;if(dt>=need){const g=left+dt-need;left=0;return g;}const g=dt/m;left-=g;return g;}
const like=(w,b)=>{for(const n of Object.keys(b))try{w[n]=b[n];}catch(_){}return w;},over=(o,f)=>Object.freeze(Object.create(o,Object.fromEntries(Object.entries(f).map(([n,value])=>[n,{value,enumerable:true}]))));
function install(){if(installed||typeof tick!=='function'||typeof hitEnemy!=='function')return installed;installed=true;
 {const b=tick;tick=like(function(dt,...a){let g=dt,r;try{pace();g=warp(dt);if(wait>0)wait-=g;}catch(e){fail(e);g=dt;}
  /* 건너뛰는 몫은 나눠 흘린다(한 번에 크게 뛰면 탄이 벽을 지난다) */
  do{const q=g>STEP&&g>dt?Math.min(STEP,g):g;watch?.(q);r=b.call(this,q,...a);g-=q;}while(g>1e-9);return r;},b);}
 {const b=hitEnemy;hitEnemy=like(function(e,v,src,...a){const h=e?.hp,r=b.call(this,e,v,src,...a);if(h>0&&e.hp<h)try{struck(e,src);}catch(x){fail(x);}return r;},b);}
 const F=window.__STORYWORLD_FEEL_R1421__,B=window.__STORYWORLD_BOSS3D_R1590__;
 if(F?.shake)window.__STORYWORLD_FEEL_R1421__=over(F,{shake:()=>F.shake()*k('shake')});
 if(B?.shove)window.__STORYWORLD_BOSS3D_R1590__=over(B,{shove:(e,x,y,p=1,...a)=>{const m=k('push');return B.shove(e,x,y,m>0?p*m:1e-4,...a);}});
 return true;}
const save=()=>G(()=>localStorage.setItem(KEY,JSON.stringify(V)),0);
function set(o){take(o);save();G(pace,0);show();return {...V};}
function reset(){raw=false;return set(Object.fromEntries(ROWS.map(r=>[r.k,100])));}
function compare(v){raw=!!v;G(pace,0);show();return raw;}
/* 우리에게 보낼 글 */
function text(){const hero=G(()=>HEROES[player.hero].name,''),place=G(()=>room.name||room.title||'',''),boss=G(()=>room.enemies.find(e=>e.boss&&e.hp>0)?.name,'');
 return '손맛 값: '+ROWS.map(r=>r.copy+' '+V[r.k]+'%').join(', ')+([hero,place,boss].some(Boolean)?' ('+[hero,place,boss].filter(Boolean).join(', ')+')':'');}
// ── 창 ──
const CSS=`#r4310{position:fixed;left:14px;top:50%;transform:translateY(-50%);z-index:2147483000;width:270px;box-sizing:border-box;padding:14px 16px 12px;background:#12100ef2;color:#e9e1d2;border:1px solid #6d6252;border-radius:4px;font:15px/1.4 inherit;font-family:inherit;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#r4310[hidden]{display:none}#r4310 .h{display:flex;justify-content:space-between;align-items:center;font-size:17px;margin-bottom:6px}#r4310 .row{display:block;padding:7px 0 5px}#r4310 .t{display:flex;justify-content:space-between}#r4310 .t b{font-weight:600;color:#f3c98a;font-variant-numeric:tabular-nums}
#r4310 input{display:block;width:100%;height:26px;margin:0;accent-color:#c8553d;cursor:pointer}#r4310 .e{display:flex;justify-content:space-between;font-size:12px;color:#b3a894}
#r4310 button{font:inherit;color:inherit;background:#2a2520;border:1px solid #6d6252;border-radius:3px;min-height:36px;padding:4px 10px;cursor:pointer}#r4310 button:hover{background:#3a332b}#r4310 button[aria-pressed=true]{background:#7a3327;border-color:#c8553d}
#r4310 .b{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#r4310 .b .w{grid-column:1/3}#r4310 .n{min-height:1.4em;margin:8px 0 0;font-size:13px;color:#cfc4b0;user-select:text;-webkit-user-select:text}#r4310.f{width:auto;padding:0;border:0;background:none}#r4310.f>:not(.h),#r4310.f .h span{display:none}#r4310.f .h{margin:0}#r4310.raw .row{opacity:.45}
@media(max-height:480px){#r4310{padding:8px 12px;font-size:13px}#r4310 .row{padding:2px 0}#r4310 .e{display:none}#r4310 button{min-height:30px}}`;
function note(s){if(ui)ui.note.textContent=s;}
function show(){if(!ui)return;for(const r of ROWS){const q=ui.rows[r.k];q.in.value=V[r.k];q.out.textContent=V[r.k]+'%';}ui.box.classList.toggle('raw',raw);ui.cmp.setAttribute('aria-pressed',String(raw));ui.cmp.textContent=raw?'내 값으로 돌아가기':'원래 손맛과 비교하기';
 note(raw?'지금은 원래 손맛이에요.':!solo()?'함께하기에서는 조절판이 쉬어요.':G(()=>settings.reducedMotion,false)||G(()=>window.__STORYWORLD_FEEL_R1421__.inspect().prefs.shake===0,false)?'게임 설정에서 화면 흔들림이 꺼져 있어요.':V.speed>100?'공격이 빨라지면 그만큼 더 세져요.':'');}
async function copy(){const s=text();try{await navigator.clipboard.writeText(s);note('복사했어요. 채팅창에 붙여 넣어 주세요.');}catch(_){note(s);/* 막혀 있으면 글을 띄우고 골라 둔다 */G(()=>{const r=document.createRange();r.selectNodeContents(ui.note);const q=getSelection();q.removeAllRanges();q.addRange(r);},0);}}
function mount(){if(ui||!document.body||!document.createElement)return;const el=(t,c,s)=>{const n=document.createElement(t);if(c)n.className=c;if(s)n.textContent=s;return n;},btn=(s,f,c)=>{const b=el('button',c,s);b.type='button';b.onclick=()=>{f(b);b.blur();};return b;};
 const css=el('style');css.textContent=CSS;document.head.appendChild(css);const box=el('div');box.id='r4310';box.setAttribute('role','group');box.setAttribute('aria-label','손맛 조절판');
 const h=el('div','h');h.append(el('span','','손맛 조절판'),btn('접기',b=>{b.textContent=box.classList.toggle('f')?'손맛':'접기';}));box.append(h);const rows={};
 for(const r of ROWS){const w=el('label','row'),t=el('div','t'),out=el('b'),i=el('input'),e=el('div','e');t.append(el('span','',r.name),out);i.type='range';i.min=r.min;i.max=r.max;i.step=r.step;i.setAttribute('aria-label',r.name);i.oninput=()=>{raw=false;set({[r.k]:+i.value});};i.onchange=()=>i.blur();/* 화살표 키가 게임으로 돌아가게 */e.append(el('span','',r.low),el('span','',r.high));w.append(t,i,e);box.append(w);rows[r.k]={in:i,out};}
 const b=el('div','b'),cmp=btn('',()=>compare(!raw),'w');b.append(cmp,btn('처음 값으로',reset),btn('값 복사',copy));const n=el('p','n');n.setAttribute('aria-live','polite');box.append(b,n);
 for(const t of ['pointerdown','mousedown','touchstart','click','dblclick','wheel','contextmenu'])box.addEventListener(t,e=>e.stopPropagation(),{passive:true});
 /* 첫 화면의 단추나 열린 창을 덮지 않게, 싸우는 화면에서만 보인다 */
 const see=()=>{box.hidden=!G(()=>started&&!modal&&!loading,false);};document.body.appendChild(box);ui={box,rows,cmp,note:n};show();see();setInterval(see,250);}
const go=()=>{try{install();mount();}catch(e){fail(e);}};
if(typeof document!=='undefined'&&document.readyState==='complete')go();else if(typeof addEventListener==='function')addEventListener('load',()=>setTimeout(go,0),{once:true});/* 모두 감싼 뒤 맨 바깥에 */
window.__STORYWORLD_FEEL_TUNER_R4310__=Object.freeze({revision:REV,ROWS,k,set,reset,compare,text,values:()=>({...V}),probe:f=>{watch=f;},inspect:()=>({revision:REV,installed,raw,values:{...V},left,stats:{...stats},lastError})});
})();
