// R4000 — 진명. 게임 이름은 합일(合一), 진명은 합일몽세(合一夢世). 사용자 2026-12-30 "이 게임 이름은 합일, 진명은 합일몽세, 몽세는 스토리모드 본편 구간 모두 클리어 시 나오게" · "한자명으로 간지나게".
//  · 정본 최종장 그대로: '합일(合一)' 뒤에서 "단순한 테두리 장식이라 여겨 미처 읽지 않았던" 금빛 획들이 하나로 모여 '몽세(夢世)'가 된다.
//    그래서 첫 화면의 合一 곁에는 처음부터 夢世의 열여덟 획이 읽을 수 없는 금빛 조각으로 흩어져 있고(assets/r4000/logo.webp), 본편을 깨면 바로 그 조각들이 제자리를 찾아간다.
//  · 본편 = 마지막 기억 cult04 를 깨고 결말이 열린 저장(사몽이 열리는 조건과 같음). 영화 모드로 본 것은 세지 않는다. 777 시험 진행은 연출만 보여 주고 이름은 기억하지 않는다.
//  · 결말 창이 열리는 순간 한 번, 이미 깬 저장이 있으면 다음에 첫 화면을 열 때 한 번. 그 뒤로 이름은 이 기기에 남는다(이름을 정하는 짧은 코드는 index.html 의 r4000name).
//  · 저장·진행은 건드리지 않는다. 그림과 자리표는 scripts/build-true-name-r4000.py 가 만든다. 연출만 끄기: localStorage storyworld.r4000.reveal = 'off'.
(()=>{'use strict';
if(window.__STORYWORLD_TRUE_NAME_R4000__)return;
const REV='R4000-true-name-1',ROOT='assets/r4000/',DATA=/*DATA*/{"size":[1400,455],"q":2,"chars":{"合":{"base":[24,8,0.415],"true":[14,40,0.33]},"一":{"base":[478,-62,0.52],"true":[356,-12,0.34]},"夢":{"base":null,"true":[692,36,0.35]},"世":{"base":null,"true":[1052,44,0.326]}},"parts":[["t","合",0,506,0,412,443,0.0,38.0],["t","合",1,1543,0,395,351,174.5,84.0],["t","合",2,271,1152,187,66,126.0,193.0],["t","合",3,855,541,92,235,86.5,256.0],["t","合",4,0,541,347,257,98.0,245.5],["t","合",5,0,1152,268,70,112.5,327.0],["t","一",0,1183,541,739,202,349.0,109.5],["t","夢",0,1131,992,561,114,726.0,51.0,[1254.9,135.8,0.42,-43.3,0.82,-5.0]],["t","夢",1,192,801,77,185,801.5,30.0,[1089.9,363.7,0.36,-97.8,0.92,77.2]],["t","夢",2,1925,541,90,188,897.0,21.0,[1129.6,196.6,0.36,-158.6,0.87,106.8]],["t","夢",3,1403,801,84,167,760.5,118.0,[1227.2,75.0,0.36,-116.8,0.81,72.5]],["t","夢",4,973,801,427,171,771.5,110.5,[1096.3,266.5,0.38,-49.1,0.9,15.5]],["t","夢",5,1738,992,46,112,829.0,135.0,[930.9,373.6,0.6,-81.3,0.97,82.3]],["t","夢",6,1695,992,40,113,887.0,130.0,[1337.0,83.9,0.58,-143.3,0.79,94.5]],["t","夢",7,461,1152,344,59,786.0,170.0,[1189.2,177.7,0.44,-49.2,0.85,-3.5]],["t","夢",8,1045,992,83,147,713.5,199.5,[1311.2,197.8,0.4,-166.9,0.83,110.6]],["t","夢",9,0,992,594,157,738.0,181.0,[973.9,351.6,0.34,-24.8,0.95,6.5]],["t","夢",10,950,541,230,204,767.5,224.5,[1252.8,194.7,0.4,-178.6,0.84,136.9]],["t","夢",11,1097,0,443,354,738.0,237.5,[1162.9,252.5,0.36,-163.0,0.87,124.4]],["t","夢",12,1787,992,122,102,835.5,288.0,[1003.2,373.1,0.5,-46.8,0.95,37.3]],["t","世",0,272,801,698,174,1037.5,131.5,[1065.3,332.8,0.42,-30.0,0.92,-3.6]],["t","世",1,1020,0,74,397,1199.5,59.5,[1328.9,129.6,0.38,-144.9,0.8,90.0]],["t","世",2,921,0,96,441,1275.5,35.0,[1232.9,263.7,0.4,-137.7,0.86,94.6]],["t","世",3,808,1152,185,51,1206.0,224.0,[1150.2,315.1,0.48,-43.0,0.89,-4.9]],["t","世",4,0,0,503,538,1110.0,95.0,[1286.3,70.7,0.3,-89.4,0.8,43.9]],["t","hangul","",597,992,445,156,373.0,280.5],["t","seal","",0,801,189,188,606.5,288.5],["b","hangul","",350,541,355,242,568.0,279.0],["b","seal","",708,541,144,242,773.5,299.0]]}/*END*/;
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},U=p=>G(()=>urlFor(p),p)||p;
const stats={plays:0,skips:0,errors:0};let lastError=null,shown=false,live=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const NAME=()=>window.__STORYWORLD_NAME_R4000__,off=()=>G(()=>localStorage.getItem('storyworld.r4000.reveal'),null)==='off',still=()=>G(()=>matchMedia('(prefers-reduced-motion:reduce)').matches,false);
// 순수: 이 저장이 스토리 모드 본편을 모두 깼는가
const cleared=raw=>!!raw&&raw.playModeR461!=='cinema'&&raw.ending?.STORY===true&&raw.progress?.STORY?.cult04===true;
const anyCleared=()=>[1,2,3].some(n=>G(()=>cleared(window.__STORYWORLD_SAVE_SLOTS_R73__.read(n)),false));

// ── 순수: 때에 따른 자리 ── (초)
const T=Object.freeze({in:.6,part:1.7,lift:1.9,gap:.105,fly:1.55,ink:5.35,stamp:6.05,hangul:6.25,out:9.1}),DUR=9.8;
const c01=v=>v>0?v<1?v:1:0,span=(t,a,d)=>c01((t-a)/d),ease=v=>v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2,soft=v=>v*v*(3-2*v),mix=(a,b,k)=>a+(b-a)*k;
const Q=DATA.q||2,PARTS=DATA.parts||[],STROKES=PARTS.filter(p=>p[0]==='t'&&p[9]),HOME=PARTS.filter(p=>p[0]==='t'&&(p[1]==='合'||p[1]==='一')),MARK=(set,kind)=>PARTS.find(p=>p[0]===set&&p[1]===kind);
// 夢의 첫 획부터 世의 끝 획까지 쓰는 차례로 떠난다. gold 1 = 금빛 조각, 0 = 이름의 먹빛
function pose(t,i){t=Number.isFinite(t)?t:0;const p=STROKES[i],[fx,fy,fs,fr,fa]=p[9],x=p[7]+p[5]/Q/2,y=p[8]+p[6]/Q/2,k=ease(span(t,T.lift+i*T.gap,T.fly)),b=Math.sin(Math.PI*k),dx=x-fx,dy=y-fy,side=i%2?1:-1;
 return {x:fx+dx*k-dy*b*.22*side,y:fy+dy*k+dx*b*.16*side-b*34,s:mix(fs,1,k),r:fr*(1-k),a:mix(fa,1,k),gold:1-soft(span(t,T.ink+i*.018,.5)),k};}
const home=(p,t)=>{const c=DATA.chars[p[1]],k=ease(span(t,T.part,1.05)),s=c.base[2]/c.true[2];return {k,x:mix(c.base[0]+(p[7]-c.true[0])*s,p[7],k),y:mix(c.base[1]+(p[8]-c.true[1])*s,p[8],k),s:mix(s,1,k)};};

// ── 그리기 ──
function gild(img){const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='source-in';
 // 조각마다 붓을 댄 쪽은 짙은 금, 뗀 끝은 이름 글씨의 뼈빛(만드는 스크립트의 leaf 와 같은 값)
 for(const p of DATA.parts){const [,,,u,v,w,h,,,far]=p;if(!far)continue;const a=far[5]*Math.PI/180,C=Math.cos(a),N=Math.sin(a),R=(Math.abs(w*C)+Math.abs(h*N))/2,X=u+w/2,Y=v+h/2,g=x.createLinearGradient(X-C*R,Y-N*R,X+C*R,Y+N*R);g.addColorStop(0,'#cc8e38');g.addColorStop(.5,'#e6b04e');g.addColorStop(1,'#fff1cc');x.save();x.beginPath();x.rect(u,v,w,h);x.clip();x.fillStyle=g;x.fillRect(u,v,w,h);x.restore();}
 return c;}
function draw(S,t){const x=S.ctx,m=S.scale,[W,H]=DATA.size;x.setTransform(m,0,0,m,S.pad*m,S.pad*m);x.clearRect(-S.pad,-S.pad,W+S.pad*2,H+S.pad*2);
 const put=(src,p,px,py,s,a)=>{if(a<=.003)return;x.globalAlpha=a;x.drawImage(src,p[3],p[4],p[5],p[6],px,py,p[5]/Q*s,p[6]/Q*s);};
 const spin=(src,p,v,a)=>{if(a<=.003)return;const w=p[5]/Q,h=p[6]/Q;x.save();x.translate(v.x,v.y);x.rotate(v.r*Math.PI/180);x.scale(v.s,v.s);x.globalAlpha=a;x.drawImage(src,p[3],p[4],p[5],p[6],-w/2,-h/2,w,h);x.restore();};
 STROKES.forEach((p,i)=>{const v=pose(t,i),wave=t<T.lift+i*T.gap?Math.max(0,Math.sin((t-.7)*4.2-i*.32))*.3*span(t,.7,.3):0;
  if(v.k>0&&v.k<1)for(let g=3;g;g--)spin(S.gold,p,pose(t-g*.045,i),.17*(1-g*.22));/* 지나온 자리의 금빛 꼬리 */
  if(v.gold>0)spin(S.gold,p,v,Math.min(1,v.a+wave));spin(S.ink,p,v,1-v.gold);
  const hit=span(t,T.lift+i*T.gap+T.fly-.12,.42);if(hit>0&&hit<1)spin(S.ink,p,v,.85*(1-hit));/* 제자리에 닿는 순간 희게 번쩍 */});
 for(const p of HOME){const v=home(p,t);put(S.ink,p,v.x,v.y,v.s,1);}
 for(const k of ['hangul','seal']){const p=MARK('b',k);put(S.ink,p,p[7],p[8],1,1-span(t,T.part-.1,.35));}
 {const p=MARK('t','hangul');put(S.ink,p,p[7],p[8]+(1-soft(span(t,T.hangul,.6)))*10,1,soft(span(t,T.hangul,.6)));}
 {const p=MARK('t','seal'),k=span(t,T.stamp-.17,.17);if(k>0){const s=mix(1.9,1,k*k),w=p[5]/Q,h=p[6]/Q;put(S.ink,p,p[7]-w*(s-1)/2,p[8]-h*(s-1)/2,s,k);}}
 x.globalAlpha=1;}
function sound(name,gain){try{if(!settings.sound||navigator.webdriver)return;const a=new Audio(U('assets/r1212/sfx/'+name+'.ogg'));a.volume=c01((Number(settings.volume)||0)*gain);a.play().catch(()=>{});}catch(_){}}
const CSS='#r4000{position:fixed;inset:0;z-index:2147482600;overflow:hidden;background:#040306;cursor:pointer;outline:0;opacity:1;transition:opacity .7s;touch-action:none;user-select:none;-webkit-user-select:none}#r4000.out{opacity:0}'
 +'#r4000 .b,#r4000 .v,#r4000 .g{position:absolute;inset:0}#r4000 .b{background-position:56% 40%;background-size:cover;opacity:0}#r4000 .v{background:radial-gradient(70% 62% at 50% 46%,#040306d9 0,#040306a8 46%,#040306f2 100%)}'
 +'#r4000 .g{background:radial-gradient(46% 34% at 50% 46%,#ffce7a66 0,#c9812a2e 42%,#0000 72%);opacity:0;mix-blend-mode:screen}#r4000 .n{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%)}#r4000 .n>*{display:block;width:100%;height:100%}'
 +'#r4000 .h{position:absolute;left:0;right:0;bottom:max(4.5vh,calc(env(safe-area-inset-bottom) + 14px));margin:0;text-align:center;color:#a8997f;font:700 clamp(12px,1vw,15px)/1.4 "SWFace","Nanum Myeongjo",AppleMyungjo,"Noto Serif KR",serif;opacity:0;transition:opacity .5s}#r4000 .h.on{opacity:1}@media (prefers-reduced-motion:reduce){#r4000 .n{animation:r4000in .9s both}}@keyframes r4000in{from{opacity:0}to{opacity:1}}';
const load=f=>new Promise((yes,no)=>{const im=new Image();im.onload=()=>yes(im);im.onerror=()=>no(Error('그림을 받지 못함 '+f));im.src=U(ROOT+f);});
function play(){if(live)return false;stats.plays++;const el=(t,c)=>{const e=document.createElement(t);e.className=c;return e;};
 const root=el('div',''),bg=el('div','b'),glow=el('div','g'),dim=el('div','v'),name=el('div','n'),hint=el('p','h'),css=document.createElement('style'),PAD=70;css.textContent=CSS;root.id='r4000';root.tabIndex=-1;root.setAttribute('role','img');root.setAttribute('aria-label','합일몽세');bg.style.backgroundImage='url("'+U('assets/r2066/title-poster.jpg')+'")';hint.textContent='누르면 넘어갑니다';root.append(css,bg,dim,glow,name,hint);
 const S=live={root,t:0,last:null,frozen:still(),scale:1,pad:PAD,ctx:null,done:false,beat:{}};let raf=0,born=performance.now();
 const size=()=>{const [W,H]=DATA.size,w=Math.min(innerWidth*(innerWidth<innerHeight?.94:.78),1180,innerHeight*.62*W/H),pad=S.ctx?PAD*w/W:0;name.style.width=(w+pad*2)+'px';name.style.height=(w*H/W+pad*2)+'px';
  if(S.ctx){const m=Math.min(Q,w/W*Math.min(2,devicePixelRatio||1)),c=S.cv;if(S.scale!==m||!c.width||c.width!==Math.round((W+PAD*2)*m)){S.scale=m;c.width=Math.round((W+PAD*2)*m);c.height=Math.round((H+PAD*2)*m);draw(S,S.t);}}};
 const close=()=>{if(S.done)return;S.done=true;cancelAnimationFrame(raf);root.classList.add('out');removeEventListener('resize',size);/* 다 사라질 때까지 손과 자판을 받아 둔다: 저절로 닫히는 때 누른 손이 아래 결말 단추에 닿지 않게 */setTimeout(()=>{for(const k of ['keydown','keyup'])removeEventListener(k,key,true);root.remove();S.gold=S.ink=S.ctx=null;if(live===S)live=null;},720);};
 // 마지막 글을 넘기던 손이 그대로 눌러 지나치지 않게 이름이 보이고 1.2초는 받지 않는다(그림을 못 받아 멈춰 있으면 8초 뒤부터 닫을 수 있음). 한 번 누르면 다 모인 이름, 한 번 더 누르면 닫힘
 const next=()=>{if(S.done||(S.ctx?S.t<1.2:performance.now()-born<(S.plain?1200:8000)))return;stats.skips++;if(S.ctx&&S.t<T.hangul+.7)S.t=T.hangul+.7;else close();};
 const key=e=>{if(live!==S)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation?.();if(e.type==='keydown'&&!e.repeat)next();};
 const beat=(k,at,f)=>{if(!S.beat[k]&&S.t>=at){S.beat[k]=1;if(S.t<at+.5)f();}};
 function paint(){const t=S.t;bg.style.opacity=(.34*soft(span(t,.1,1))+.62*soft(span(t,T.ink-.3,1.6))).toFixed(3);bg.style.transform='scale('+(1.1-.06*span(t,0,DUR)).toFixed(4)+')';
  dim.style.opacity=(1-.5*soft(span(t,T.ink-.1,1.8))).toFixed(3);/* 이름이 다 읽히면 뒤의 세계가 드러난다 */
  glow.style.opacity=(.35*soft(span(t,T.lift,2.6))+.65*soft(span(t,T.ink-.15,.3))*(1-.7*soft(span(t,T.ink+.25,1.6)))).toFixed(3);
  const q=t-T.stamp,k=q>0&&q<.3?(1-q/.3)*7:0;name.style.opacity=soft(span(t,0,T.in)).toFixed(3);name.style.transform='translate(calc(-50% + '+(Math.sin(q*95)*k).toFixed(1)+'px),calc(-50% + '+(Math.cos(q*80)*k).toFixed(1)+'px))';draw(S,t);}
 function step(now){if(S.done)return;try{const dt=S.last===null?0:Math.min(.1,(now-S.last)/1000);S.last=now;S.t+=dt;paint();hint.classList.toggle('on',S.t>1.4);
   beat('a',T.lift,()=>sound('amb-brush-2',.8));beat('b',T.lift+1.7,()=>sound('amb-brush-1',.8));beat('c',T.stamp,()=>sound('amb-boom-1',.75));if(S.t>=T.out){close();return;}}catch(e){fail(e);close();return;}raf=requestAnimationFrame(step);}
 // 움직임 줄이기이거나 조각 그림을 못 받으면 다 된 이름만 옅게 떠오른다
 const plain=()=>{if(S.done)return;S.ctx=null;S.plain=true;born=performance.now();const im=document.createElement('img');im.alt='';im.src=U(ROOT+'logo-true.webp');name.append(im);bg.style.opacity='.85';dim.style.opacity='.5';size();hint.classList.add('on');setTimeout(close,4200);};
 addEventListener('keydown',key,true);addEventListener('keyup',key,true);addEventListener('resize',size);root.addEventListener('click',e=>{e.stopPropagation();next();});
 for(const k of ['pointerdown','pointerup','touchstart','mousedown'])root.addEventListener(k,e=>e.stopPropagation());
 (document.fullscreenElement&&document.fullscreenElement!==document.documentElement?document.fullscreenElement:document.body).append(root);G(()=>root.focus({preventScroll:true}));
 if(S.frozen)plain();else load('strokes.webp').then(img=>{if(S.done)return;S.ink=img;S.gold=gild(img);S.cv=document.createElement('canvas');S.ctx=S.cv.getContext('2d');name.append(S.cv);size();paint();raf=requestAnimationFrame(step);}).catch(e=>{fail(e);plain();});
 return true;}

// ── 언제 ──
function reveal(keep){if(shown||NAME()?.known())return false;if(keep)NAME()?.learn();shown=true;if(off())return false;try{return play();}catch(e){fail(e);live?.root.remove();live=null;return false;}}
if(typeof showEnding==='function'){const base=showEnding;showEnding=function(...a){const r=base.apply(this,a);G(()=>{if(layer==='STORY'&&!G(()=>window.__STORYWORLD_CINEMA_RUN_R461__.active(),false))reveal(!G(()=>window.__STORYWORLD_CHEAT777__.active(),false));});return r;};}
// 첫 화면: 이름을 먼저 바꾸고 창을 그려야 연출이 걷혔을 때 진명이 놓여 있다
if(typeof showTitle==='function'){const base=showTitle;showTitle=function(...a){const go=!shown&&!NAME()?.known()&&anyCleared();if(go)NAME()?.learn();const r=base.apply(this,a);if(go){shown=true;if(!off())try{play();}catch(e){fail(e);live?.root.remove();live=null;}}return r;};}
window.__STORYWORLD_TRUE_NAME_R4000__=Object.freeze({rev:REV,DATA,DUR,T,cleared,pose,play,stats,open:()=>!!live,at:()=>live?.t??null,seek(t){if(live?.ctx){live.t=t;live.last=null;}},inspect:()=>({revision:REV,known:!!NAME()?.known(),shown,open:!!live,stats:{...stats},lastError})});
// 첫 화면이 이 코드보다 먼저 떠 있었다면(준비가 빨리 끝난 때) 한 번 다시 연다
G(()=>{if(booted&&!started&&!NAME()?.known()&&document.getElementById('campaignNew54')&&anyCleared())showTitle();});
})();
