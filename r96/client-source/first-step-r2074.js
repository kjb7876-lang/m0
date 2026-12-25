// R2074 — 들머리 글: 새 지역에 막 들어섰을 때 "되돌아가라"는 글부터 보이던 것을 고친다. 사용자 2026-12-24 "첫30분초고품질작업까지".
//  · 지금까지: 지역에 들어서면 영웅이 방금 지나온 문 앞에 서 있어서, 가장 먼저 읽히는 글이 '이전 시작점 · 앞 지역 / C · 이동' 이었고
//    아래 안내 줄도 같은 말을 되풀이했다. 그 글대로 C 를 누르면 왔던 곳으로 되돌아간다.
//  · 지금부터: 들어선 자리에서 5칸 넘게 떠나 본 뒤에야 지나온 문의 이름표와 안내 줄이 나온다. 문 그림과 C 동작, 다음 문의 이름표는 그대로다.
//  · PC 이야기에서는 '방향키 이동 · A/J/1 공격 · …' 줄도 뺀다. 같은 키가 바로 아래 단추마다 적혀 있고, 싸움 중에는 옅은 글이 단추 위에 겹쳤다. 걷기는 R2071 이 알려 준다.
//    휴대폰의 조작 안내, 무한생존, 사몽은 그대로다.
//  · 문 이름표와 누르기 글은 다른 글과 같은 명조로 쓴다(글은 그대로).
//  · 끄기: localStorage['storyworld.r2074.step']='off'.
(()=>{'use strict';
if(window.__STORYWORLD_FIRST_STEP_R2074__)return;
const REV='R2074-first-step-2',KEY='storyworld.r2074.step',AWAY=5,SETTLE=.4,PRE=/^이전 시작점 · /,GATE=/^(이전 시작점|다음 기억) · /,HINT=/^포탈/,KEYS=/^(방향키|WASD)/,LABEL=/^(이전 시작점|다음 기억) · | · 이동$/,FONT='700 12px "Nanum Myeongjo","SWFace","Noto Serif KR",Batang,serif';
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},on=G(()=>localStorage.getItem(KEY),null)!=='off';
const stats={hidden:0,errors:0};let lastError=null,here=null,from=null,quiet=false,at=0;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const story=()=>G(()=>layer,'')==='STORY'&&!G(()=>document.body.classList.contains('r600On'),false),mouse=()=>G(()=>matchMedia('(pointer:fine)').matches,false);
// 들어선 자리에서 아직 떠나 보지 않았나
function look(){const r=G(()=>room,null),p=G(()=>player,null);if(!r||!p)return;const now=G(()=>time,0);if(r!==here){here=r;at=now;quiet=on&&story();}
 // 들어서는 중에는 자리가 한두 번 옮겨진다(문 앞으로 맞추기) → 자리를 잡은 뒤부터 잰다
 if(now-at<SETTLE||now<at||G(()=>loading,false)){if(now<at)at=now;from={x:p.x,y:p.y};}else if(quiet&&Math.hypot(p.x-from.x,p.y-from.y)>AWAY)quiet=false;}
function hint(){const e=document.getElementById('hint');if(!e)return;const t=String(e.textContent||'').trim(),off=on&&(quiet&&HINT.test(t)||KEYS.test(t)&&story()&&mouse());if(e.classList.contains('x2074off')!==off)e.classList.toggle('x2074off',off);}
if(on){
 if(typeof drawExits==='function'){const base=drawExits;drawExits=function(...a){try{look();}catch(e){fail(e);}
  // 문을 그리는 동안만: 지나온 문의 이름표와 바로 뒤따르는 누르기 글을 건너뛴다
  const c=ctx,own=Object.prototype.hasOwnProperty.call(c,'fillText'),ft=c.fillText;let skip=false;
  c.fillText=function(t,...r){const s=String(t);if(GATE.test(s))skip=PRE.test(s);else if(skip&&!/ · 이동$/.test(s))skip=false;if(skip&&quiet){stats.hidden++;return;}if(!LABEL.test(s))return ft.call(this,t,...r);const f=this.font;this.font=FONT;try{return ft.call(this,t,...r);}finally{this.font=f;}};
  try{return base.apply(this,a);}finally{if(own)c.fillText=ft;else delete c.fillText;}};}
 const css=document.createElement('style');css.id='r2074Css';css.textContent='#hint.x2074off{visibility:hidden!important}';(document.head||document.documentElement).appendChild(css);
 const e=document.getElementById('hint');if(e&&typeof MutationObserver==='function')new MutationObserver(()=>{try{hint();}catch(x){fail(x);}}).observe(e,{childList:true,characterData:true,subtree:true});
 setInterval(()=>{try{look();hint();}catch(x){fail(x);}},200);}
window.__STORYWORLD_FIRST_STEP_R2074__=Object.freeze({revision:REV,KEY,inspect:()=>({revision:REV,on,quiet,from:from&&{...from},hidden:stats.hidden,errors:stats.errors,lastError})});
})();
