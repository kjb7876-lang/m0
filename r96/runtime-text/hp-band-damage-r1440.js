/* R1440 체력 비율 구간별 받는 피해 (사용자 2026-12-07 13:48Z·13:49Z "6.66배임").
 * 플레이어가 조종하는 영웅(멀티는 각자)이 받는 피해에 지금 체력 비율 구간 배율을 곱한다.
 *  - 높은 체력 ×6.66(빨리 깎여 긴장) … 낮은 체력 ×0.23(77% 덜 받음, 생존). 사이는 같은 비율로 내려가는 단계.
 *  - 한 타가 구간 경계를 넘으면 넘은 뒤 몫은 다음 구간 배율로 계산(적분) → 경계에서 튀지 않음.
 *  - 한 타 손실 상한 = 최대 체력 HIT_CAP(30%) → 높은 체력에서 한 방에 빈사로 건너뛰지 않음(낮은 체력의 치명타는 그대로 치명).
 * 곱하는 자리(엔진 hurt 호출 안에서만): 엔진 hurt 가 방어·공명 방어·보호막·성흔·난이도·멀티 배수(광폭화 공격력 포함)를 모두 거친 뒤
 * 실제 체력 손실을 정하는 R53 admit(actual) 의 맨 바깥. 그래서 다른 배율과는 곱이고, 병원 지연 상처(R53)는 바뀐 값을 나눠 받는다.
 * 그대로 두는 것: 보스 낙인(R1358, 초당 최대 체력 6%·체력 1 아래로 안 떨어짐 — hurt 를 거치지 않음), 각성 충격(7% 고정),
 * 강제 서사 피해(forcedStory). 배치 영웅·몹은 player 가 아니라 해당 없음.
 * 끄기: localStorage storyworld.r1440.hpBand = {"on":false}. 표(BANDS·HIT_CAP)만 바꾸면 수치가 바뀐다. */
(()=>{'use strict';
 const W=window;if(W.__STORYWORLD_HP_BAND_R1440__)return;
 // ── 설정값 한 곳 ── at = 이 구간의 아래 문턱(체력 비율), mult = 받는 피해 배율. 높은 → 낮은 순.
 const BANDS=Object.freeze([
  Object.freeze({at:.85,mult:6.66,label:'긴장',color:'#e0646e'}),
  Object.freeze({at:.70,mult:3.40,label:'압박',color:'#d98a63'}),
  Object.freeze({at:.55,mult:1.74,label:'경계',color:'#cfa86a'}),
  Object.freeze({at:.40,mult:0.89,label:'버팀',color:'#a9b38a'}),
  Object.freeze({at:.25,mult:0.45,label:'끈기',color:'#7fb8ad'}),
  Object.freeze({at:0,  mult:0.23,label:'생존',color:'#72b9bc'})
 ]);
 const HIT_CAP=.30,KEY='storyworld.r1440.hpBand';
 const stats={scaled:0,capped:0,skipped:0,rawIn:0,lossOut:0};
 const G=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')();}catch(_){return undefined;}};
 function enabled(){try{const v=JSON.parse(localStorage.getItem(KEY)||'null');return !(v&&v.on===false);}catch(_){return true;}}
 function maxHp(){const f=G('maxHP');const m=typeof f==='function'?Number(f()):NaN;return Number.isFinite(m)&&m>0?m:NaN;}
 function indexAt(r){for(let i=0;i<BANDS.length;i++)if(r>=BANDS[i].at)return i;return BANDS.length-1;}
 function multAt(r){return BANDS[indexAt(Math.min(1,Math.max(0,r)))].mult;}
 // hp 에서 actual(배율 1 기준 손실)만큼 맞을 때 실제 손실. 구간마다 '그 구간 체력 폭 / 배율' 만큼의 actual 을 소비.
 function lossFor(hp,max,actual){
  let h=Math.min(hp,max),left=actual,i=indexAt(h/max);
  while(left>1e-12&&h>0&&i<BANDS.length){
   const b=BANDS[i],floor=b.at*max,room=Math.max(0,h-floor),cost=room/b.mult;
   if(b.at<=0||left<cost){h-=left*b.mult;left=0;break;}
   h=floor;left-=cost;i++;
  }
  return Math.max(0,Math.min(hp,max)-h);
 }
 function exempt(source){return !!(source&&(source.forcedStory||source.kind==='awakening-shock'||source.r1440Skip));}
 function scale(actual,source){
  if(hurtDepth<=0||!enabled()||!Number.isFinite(actual)||actual<=0||exempt(source)){stats.skipped++;return actual;}
  const p=G('player'),max=maxHp(),hp=Number(p&&p.hp);
  if(!p||!Number.isFinite(max)||!Number.isFinite(hp)||hp<=0){stats.skipped++;return actual;}
  let loss=lossFor(hp,max,actual);const cap=HIT_CAP*max;
  if(loss>cap){loss=cap;stats.capped++;}
  stats.scaled++;stats.rawIn+=actual;stats.lossOut+=loss;
  return loss;
 }
 // 엔진 hurt 사슬 안에서 부른 admit 만 바꾼다. R53 admit 을 hurt 밖에서 직접 부르는 단위 검사·도구(예산 나누기)는 그대로.
 let hurtDepth=0;
 function installHurt(){
  const h=G('hurt');if(typeof h!=='function'||h.r1440)return false;
  const wrapped=function(...a){hurtDepth++;try{return h.apply(this,a);}finally{hurtDepth--;}};wrapped.r1440=true;
  try{Function('f','hurt=f')(wrapped);return true;}catch(_){return false;}
 }
 installHurt();
 function install(){
  const base=W.__STORYWORLD_HOSPITAL_WOUNDS_R53__;
  if(!base||typeof base.admit!=='function'||base.r1440)return false;
  W.__STORYWORLD_HOSPITAL_WOUNDS_R53__=Object.freeze({...base,r1440:true,admit(actual,source){return base.admit.call(this,scale(actual,source),source);}});
  return true;
 }
 const installed=install();
 function state(){
  const p=G('player'),max=maxHp(),hp=Number(p&&p.hp);if(!p||!Number.isFinite(max)||!Number.isFinite(hp))return null;
  const r=Math.min(1,Math.max(0,hp/max)),i=indexAt(r);return {ratio:r,index:i,mult:BANDS[i].mult,label:BANDS[i].label,color:BANDS[i].color,enabled:enabled()};
 }
 // ── 화면: 체력 막대 위 아주 옅은 구간 눈금 + 막대 아래 작은 글자 "×6.66 긴장" (구간이 바뀔 때만 다시 씀) ──
 let shownKey='';
 function hud(){
  const d=typeof document!=='undefined'?document:null;if(!d)return;
  const fill=d.getElementById('hpFill'),bar=fill&&fill.parentElement;if(!bar)return;
  let tag=d.getElementById('hpBandR1440');
  if(!tag){
   tag=d.createElement('div');tag.id='hpBandR1440';tag.setAttribute('aria-live','off');
   tag.style.cssText='font-size:10px;line-height:1.1;margin:1px 0 0;letter-spacing:.02em;opacity:.78;pointer-events:none;text-align:right;white-space:nowrap';
   bar.insertAdjacentElement('afterend',tag);
   if(getComputedStyle(bar).position==='static')bar.style.position='relative';
   for(const b of BANDS)if(b.at>0){const t=d.createElement('span');t.className='hpBandTickR1440';t.style.cssText='position:absolute;top:0;bottom:0;width:1px;background:rgba(232,225,210,.28);pointer-events:none;left:'+(b.at*100)+'%';bar.appendChild(t);}
  }
  const s=state(),on=!!(s&&s.enabled&&G('started'));
  const key=on?s.index+'':'off';if(key===shownKey)return;shownKey=key;
  tag.style.display=on?'':'none';for(const t of bar.querySelectorAll('.hpBandTickR1440'))t.style.display=on?'':'none';
  if(on){tag.textContent='받는 피해 ×'+(+s.mult.toFixed(2))+' · '+s.label;tag.style.color=s.color;}
 }
 const upd=G('updateHUD');
 if(typeof upd==='function'){try{Function('f','updateHUD=f')(function(...a){const r=upd.apply(this,a);try{hud();}catch(_){}return r;});}catch(_){}}
 try{setInterval(()=>{try{hud();}catch(_){}},250);}catch(_){}
 W.__STORYWORLD_HP_BAND_R1440__=Object.freeze({revision:'hp-band-damage-r1440',BANDS,HIT_CAP,KEY,installed,enabled,multAt,lossFor,state,
  setEnabled(on){try{localStorage.setItem(KEY,JSON.stringify({on:!!on}));}catch(_){}shownKey='';hud();},stats:()=>({...stats})});
})();
