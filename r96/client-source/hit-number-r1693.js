// R1693 피해 숫자가 타격처럼 읽히게 — 사용자 2026-12-24 "전투연출만 역동성있고 액션감있으면 될듯", 12-25 "aaa급으로 완성부탁"
//  실측(헤드리스 dist01): 내가 준 피해가 11px 회색 글자로 떠서 바닥 무늬에 묻혔고, 센 한 방과 약한 한 방이 똑같아 보였다(R2069 가 엔진 글자층을 모두 11px 로 맞춘다).
//  · 내가 준 피해: 크게, 튀어 올랐다가 옆으로 흩어지며 사라진다. 그 싸움의 보통 한 방보다 1.7배 넘게 세면 더 크게 금빛, 장미 인장의 치명은 가장 크게 붉은 금빛.
//  · 내가 받은 피해(-숫자)는 붉게, 조금만 키운다. 상태 이름·적 이름·안내 글은 그대로다.
//  · 값·판정·숫자가 뜨는 횟수와 합치기(R119)·자리(R259)는 건드리지 않는다. 엔진 글자 칸의 모습만 바꾼다.
//  · R1694: 영웅 자리의 글이 한 점에 포개지던 것을 나눈다. 받은 피해는 왼쪽, 회복은 오른쪽(1보다 작은 회복은 띄우지 않음), 낙인 같은 상태 피해는 왼쪽 위.
//  · 한 화면에 열 개를 넘으면 모두 조금 작게, 오래된 것부터 빨리 옅어진다(무한생존·사몽). 모션 줄이기는 튐과 흩어짐이 없다.
//  · R4180: 보스에게 뜬 피해 숫자는 몸 한가운데가 아니라 영웅 반대편 몸 옆에, 위아래 두 줄로 번갈아 뜬다(치명 숫자가 보스 얼굴과 가슴을 덮던 것). 1080보다 큰 화면에서는 숫자도 함께 커진다.
//  끄기: localStorage['storyworld.r1693.numbers']='off'. 점검: window.__STORYWORLD_HIT_NUMBER_R1693__.inspect()
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HIT_NUMBER_R1693__)return;
const REV='R1693-hit-number-1',KEY='storyworld.r1693.numbers',DEALT='#eddfbf';
const RULE=Object.freeze({hit:19,big:28,crit:33,hurt:14,heavy:1.7,pop:.09,hold:.45,drift:16,hop:9,crowd:10,small:.8,phone:.86,keep:24,near:1.1,leave:.14,rise:26,lift:64,roof:58,badge:.3,heal:13,state:12,own:.3,together:.12,parry:22,cue:14,aside:.42,asideMin:34,asideMax:150});
let on=true,walls=null,badges=null,wallsAt=null;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={styled:0,lifted:0,badges:0,big:0,crit:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=()=>G(()=>settings.reducedMotion===true,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false);
/* 글의 갈래. 앞의 숫자만 있는 글이 피해이고, 영웅을 되살린 양(+)이나 '24 낙인' 같은 상태 글은 갈래가 없다 */
function kindOf(text,color){const s=String(text??'').trim();if(/^치명 [\d,]+$/.test(s))return 'crit';if(/^-\d[\d,]*$/.test(s))return 'hurt';if(s==='받아치기')return 'parry';if(s==='막기'||s==='비켜서기')return 'cue';/* R3950 */return /^\d[\d,]*$/.test(s)&&(color===undefined||String(color).toLowerCase()===DEALT)?'hit':null;}
const valueOf=t=>Number(String(t).replace(/[^\d]/g,''))||0;
/* 영웅에게 뜬 글만: 회복(+12)과 상태 피해(-24 낙인) */
const SELF={hurt:[-19,0],heal:[30,11],state:[-24,-17]};function selfOf(text){const s=String(text??'').trim();return /^\+\d[\d,.]*$/.test(s)?'heal':/^-\d[\d,.]*\s\S/.test(s)?'state':null;}
const mine=e=>G(()=>Math.hypot(e.x-player.x,e.y-player.y)<RULE.own,false);
/* R4180: 이 자리에 선 보스와, 숫자를 몸 옆으로 얼마나 비킬지(+ 오른쪽) */
const heads=e=>e?.boss||e?.midboss;
const asideFor=(tall,heroX,x)=>(heroX<=x?1:-1)*clamp((tall||0)*RULE.aside,RULE.asideMin,RULE.asideMax);
function asideOf(e){return G(()=>{const b=room.enemies.find(q=>q&&heads(q)&&q.hp>-1e9&&Math.hypot(q.x-e.x,q.y-e.y)<.6);if(!b)return 0;const p=project(b.x,b.y),c=window.__STORYWORLD_HIT_CENTER_R259__.centreOf(b);return asideFor(p.y-c.top,project(player.x,player.y).x,p.x);},0);}
const grow=()=>G(()=>Math.max(1,window.__STORYWORLD_COMBAT_VIEW_R4180__.k()/1.5),1);
/* 요즘 한 방의 가운데 값. 센 한 방인지는 이것과 견준다(지역·성장이 달라도 맞게) */
let recent=[],where=null;const middle=()=>{if(recent.length<5)return 0;const a=[...recent].sort((x,y)=>x-y);return a[a.length>>1];};
const born=new WeakMap();let serial=0,live=[];
/* 같은 자리에 새 숫자가 뜨면 앞 숫자는 자리를 비켜 곧 사라진다(겹쳐서 둘 다 못 읽던 것) */
const ownValue=x=>Math.abs(parseFloat(String(x).replace(/,/g,'')))||0;
function yieldTo(e,b){live=live.filter(q=>q.e.age<q.e.life);if(b.kind==='hurt'||b.kind==='heal'){if(!b.self||b.hide)return;const v=ownValue(e.text);/* 영웅 글은 한 쪽에 하나. 거의 동시면 큰 쪽만 남고, 아니면 새 글이 자리를 이어받는다 */for(const q of live)if(q.b.kind===b.kind&&q.b.late===undefined){if(q.e.age-e.age<RULE.together&&ownValue(q.e.text)>v)b.late=0;else q.b.late=q.e.age;}live.push({e,b});}else if(b.kind==='hit'||b.kind==='crit'){for(const q of live)if((q.b.kind==='hit'||q.b.kind==='crit')&&q.b.late===undefined&&(!b.aside||(b.n-q.b.n)%2===0)&&Math.hypot(q.e.x-e.x,q.e.y-e.y)<RULE.near)q.b.late=q.e.age;live.push({e,b});}}
const heavyNow=(b,v)=>{const m=b.mid;if(!b.heavy&&m>0&&v>=m*RULE.heavy){b.heavy=true;stats.big++;}};
function note(e){let b=born.get(e);/* 한 번에 여러 대를 때리면 R119 가 숫자를 더해 간다 → 불어난 값으로 다시 본다 */if(b){if(b.kind==='hit'&&b.text!==e.text){b.text=e.text;heavyNow(b,valueOf(e.text));}return b;}let kind=kindOf(e.text,e.color);const own=(kind==='hurt'||!kind&&selfOf(e.text))&&mine(e);if(own&&!kind)kind=selfOf(e.text);b={kind,n:serial++,heavy:false,text:e.text,mid:0,late:undefined,self:!!own,aside:kind==='hit'||kind==='crit'?asideOf(e):0,grow:grow(),hide:kind==='heal'&&parseFloat(String(e.text).replace(/[+,]/g,''))<1};born.set(e,b);if(kind)yieldTo(e,b);if(kind==='hit'){const r=G(()=>room.id,null);if(r!==where){where=r;recent=[];}const v=valueOf(e.text);b.mid=middle();heavyNow(b,v);recent.push(v);if(recent.length>RULE.keep)recent.shift();}else if(kind==='crit')stats.crit++;return b;}
/* 숫자가 떠오르는 길에 적 이름이나 다른 적의 금빛 숫자가 있으면 처음부터 그 위에서 뜬다. 떠 있는 동안 자리를 다시 고르지 않아 튀지 않는다 */
function wallsOf(C,n){const L=[];for(let i=0;i<n;i++){const c=C[i],p=c?.kind==='text'&&c.point;if(!p)continue;const s=String(c.text||'');if(s.length<2||kindOf(s)||!((c.style?.globalAlpha??1)>.05))continue;const w=s.length*4.9;L.push([p[0]-w,p[1]-10,p[0]+w,p[1]+4]);}return L;}
const hits=(a,b)=>a[2]>b[0]&&a[0]<b[2]&&a[3]>b[1]&&a[1]<b[3];
/* 영웅 머리 위 상태 표시(R1153 중독 물방울)는 숫자가 읽히는 동안만 옅어진다. 같은 상태가 발밑 줄에도 적혀 있다 */
const badgesOf=(C,n)=>{const L=[];for(let i=0;i<n;i++){const c=C[i];if(c?.kind==='image'&&Array.isArray(c.points)&&String(c.id||c.owner?.id||'').startsWith('r1153:st:')){const x=c.points.map(v=>v[0]),y=c.points.map(v=>v[1]);L.push({c,box:[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]});}}return L;};
function hushBadges(L,box){for(const q of L)if(!q.done&&hits(q.box,box)){q.done=true;q.c.style={...q.c.style,globalAlpha:(q.c.style?.globalAlpha??1)*RULE.badge};stats.badges++;}}
function clear(L,p,w,h){let y=p[1];for(let k=0;k<4;k++){const q=L.filter(b=>p[0]+w>b[0]&&p[0]-w<b[2]&&y+h*.2>b[1]&&y-h*.8-RULE.rise<b[3]);if(!q.length)return p[1]-y;y=Math.min(...q.map(b=>b[1]))-h*.2-2;if(p[1]-y>RULE.lift||y-h*.8<RULE.roof)return 0;}return 0;}
/* 나이 a(초)·수명 l 에서의 모습. x·y 는 엔진 자리에서 더 옮길 px, s 는 배율, o 는 짙기 */
function look(b,a,l,{still=false,many=0,phone=false}={}){const f=b.kind,size=RULE[f==='hit'&&b.heavy?'big':f]*(phone?RULE.phone:1)*(many>RULE.crowd&&f==='hit'&&!b.heavy?RULE.small:1)*(b.grow||1),t=clamp(a/Math.max(.05,l),0,1);
 const hold=many>RULE.crowd&&f==='hit'&&!b.heavy?RULE.hold*.6:RULE.hold,o=(t<hold?1:clamp(1-(t-hold)/(1-hold),0,1))*(b.late===undefined?1:clamp(1-(a-b.late)/RULE.leave,0,1));if(f==='hurt'||f==='heal'||f==='state'){const d=b.self?SELF[f]:[0,0],k=phone?RULE.phone:1;return {size,x:d[0]*k,y:d[1]*k,s:1,o:b.hide||b.self&&b.late!==undefined?0:o};}/* R3950: 막기·받아치기는 몸이 아니라 머리 위에. 받아치기만 한 번 튄다 */if(f==='parry'||f==='cue'){const p=still||f==='cue'?1:clamp(a/RULE.pop,0,1);return {size,x:0,y:(f==='parry'?-52:-44)*(phone?RULE.phone:1),s:1+.5*(1-p)**3,o};}const out=b.aside?b.aside+Math.sign(b.aside)*String(b.text??'').length*size*.3:0,lane=b.aside&&b.n%2?-size*1.15:0;if(still)return {size,x:out,y:lane,s:1,o};
 const side=b.aside?Math.sign(b.aside):b.n%2?1:-1,spread=.35+.65*((b.n*7)%5)/4,peak=b.heavy||f==='crit'?1.7:1.45,p=clamp(a/RULE.pop,0,1);
 return {size,x:out+side*spread*RULE.drift*(1-(1-t)**2),y:lane-RULE.hop*4*t*(1-t),s:peak-(peak-1)*(1-(1-p)**3),o};}
// ── 엔진 연결 ──
const CLS={hit:'n93',big:'n93 n93b',crit:'n93 n93c',hurt:'n93 n93h',heal:'n93 n93p',state:'n93 n93s',parry:'n93 n93g',cue:'n93'},H='html:not(#_n):not(#_u):not(#_m):not(#_b) #phase1-labels>';
const CSS=`${H}.n93{font:700 var(--n)/1 "Nanum Myeongjo","SWFace","Noto Serif KR",AppleMyungjo,Batang,serif!important;font-variant-numeric:lining-nums tabular-nums;color:#fff3d6!important;opacity:var(--o)!important;translate:var(--x) var(--y);scale:var(--s);letter-spacing:-.02em;text-shadow:0 0 2px #0b0807,0 1px 2px #0b0807,0 0 7px rgba(8,5,4,.85)!important}`
 +`${H}.n93b{color:#ffd884!important;font-weight:800!important;text-shadow:0 0 2px #1a0a04,0 2px 2px #1a0a04,0 0 9px rgba(120,48,8,.9)!important}`
 +`${H}.n93c{color:#ffc36a!important;font-weight:800!important;text-shadow:0 0 2px #250504,0 2px 2px #250504,0 0 12px rgba(178,28,16,.95)!important}`
 +/* R4184: 준 피해는 제목과 같은 붓글씨에 먹 테두리, 치명타 밑에는 붉은 붓 자국 하나. 받은 피해와 회복은 명조 그대로라 섞이지 않는다. 붓글씨는 같은 크기에서 작게 보여 1.5배로 맞춘다 */`@font-face{font-family:"SWCraft";src:url("./assets/r2293/brush.woff2") format("woff2");font-display:swap}`
 +`${H}:is(.n93:not([class*=" "]),.n93b,.n93c){font-family:"SWCraft","Nanum Myeongjo",serif!important;font-size:calc(var(--n)*1.5)!important;font-weight:400!important;font-synthesis:none;letter-spacing:.01em;-webkit-text-stroke:calc(var(--n)*.07) #160906;paint-order:stroke fill;text-shadow:0 0 2px #0c0504,0 0 4px #0c0504,0 2px 6px #000c!important}`
 +`${H}.n93c{color:#ffdc9c!important;isolation:isolate}${H}.n93c::before{content:"";position:absolute;z-index:-1;left:-.5em;right:-.6em;top:.08em;height:1em;background:linear-gradient(90deg,#7a140e00 0,#8a1711 22%,#5d0d0a 72%,#5d0d0a00);opacity:.75;transform:rotate(-3deg);-webkit-mask:url("./assets/r2293/stroke.webp") center/100% 100% no-repeat;mask:url("./assets/r2293/stroke.webp") center/100% 100% no-repeat}`
 +`${H}.n93h{color:#ff9a90!important}${H}.n93p{color:#b6f2cf!important}${H}.n93s{color:#cdb4e8!important}${H}.n93g{color:#ffe2a0!important;font-weight:800!important;letter-spacing:.06em;text-shadow:0 0 2px #1a0a04,0 1px 3px #1a0a04,0 0 10px rgba(150,92,20,.9)!important}`;
function css(){if(document.getElementById('r1693Css'))return;const s=document.createElement('style');s.id='r1693Css';s.textContent=CSS;(document.head||document.documentElement).appendChild(s);}
const put=(n,k,v)=>{const c=n.__r1693??={};if(c[k]!==v){c[k]=v;n.style.setProperty(k,v);}};
const cls=(n,v)=>{if((n.__r1693c||'')!==v){n.__r1693c=v;n.className=v;}};
let many=0,next=0;
/* 보스 머리 위 '빈틈'·스킬 이름(R1656 붓글씨)과 겹치면 숫자가 그 줄 바로 아래에서 뜬다. R1641 의 비키기는 11px 글자 크기로 재어 커진 숫자에는 모자랐다 */
/* 위쪽 보스 체력 줄(#bossbar)의 자리를 글자층 좌표로. 화면 자리 읽기는 .4초에 한 번만 */
let barAt=0,barBox=null;function bossBar(){const now=Date.now();if(now-barAt<400)return barBox;barAt=now;barBox=G(()=>{const r=document.getElementById('bossbar').getBoundingClientRect(),el=document.getElementById('phase1-labels'),o=el.getBoundingClientRect(),k=el.offsetWidth/o.width;return r.width>0&&r.height>0?{x:((r.left+r.right)/2-o.left)*k,w:r.width/2*k,top:(r.top-o.top)*k,low:(r.bottom-o.top)*k}:null;},null);return barBox;}
/* 체력 줄 → 스킬 이름 줄 차례로, 겹치면 그 아래로 내린다 */
function under(p,L,w){if(!p)return 0;const h=L.size,x=p[0]+L.x,from=p[1]+L.y;let y=from;for(const g of [bossBar(),G(()=>window.__STORYWORLD_BOSS_STAGE_R1641__.signBox(),null)])if(g&&y+h*.2>g.top&&y-h*.8<g.low+2&&Math.abs(x-g.x)<g.w+w)y=g.low+3+h*.8+RULE.hop;return y-from;}
function dress(node,c){const m=on&&c?.r1693;if(!m){cls(node,'');return;}const L=look(m.b,m.age,m.life,{still:m.still,many,phone:m.phone});cls(node,CLS[m.b.kind==='hit'&&m.b.heavy?'big':m.b.kind]);put(node,'--n',L.size.toFixed(1)+'px');put(node,'--x',L.x.toFixed(1)+'px');const ly={size:L.size,x:L.x,y:L.y-(m.b.up||0)};put(node,'--y',(ly.y+(m.b.kind==='hit'||m.b.kind==='crit'?under(c.point,ly,String(c.text).length*L.size*.27):0)).toFixed(1)+'px');put(node,'--s',L.s.toFixed(3));put(node,'--o',(L.o*m.dim).toFixed(3));stats.styled++;}
/* 엔진은 글자 칸을 돌려 쓴다 → 숫자가 아닌 글이 들어오면 옷을 벗긴다 */
function hook(){const S=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three.commands,null);if(!S||typeof S.label!=='function'||S.label.r1693)return;css();const base=S.label;S.label=Object.assign(function(c){const r=base.apply(this,arguments);try{const n=this.labels?.[(this.labelCursorR67||0)-1];if(n)dress(n,c);}catch(e){fail(e);}return r;},base,{r1693:true});}
if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=Object.assign(function(e,...a){if(!on||e?.type!=='text')return base.call(this,e,...a);let b=null,n=0;try{b=note(e);n=ctx.commands?.length||0;}catch(x){fail(x);}const r=base.call(this,e,...a);
 try{if(b?.kind&&Array.isArray(ctx.commands)){const t=clamp(e.age/e.life,0,1),still=calm(),phone=G(()=>document.body.classList.contains('mobile-live-r63'),false);for(let i=n;i<ctx.commands.length;i++){const c=ctx.commands[i];if(c?.kind!=='text')continue;/* 다른 겹이 이 글을 옅게 했으면 그 몫은 지킨다 */const plain=1-t,al=c.style?.globalAlpha;c.r1693={b,age:e.age,life:e.life,still,phone,dim:plain>.02&&Number.isFinite(al)?clamp(al/plain,0,1):1};if(b.kind==='hit')next++;
  if(b.kind!=='hit'&&b.kind!=='crit'||!Array.isArray(c.point))continue;if(wallsAt!==ctx.commands){wallsAt=ctx.commands;walls=wallsOf(ctx.commands,n);badges=badgesOf(ctx.commands,n);}
  const L=look(b,e.age,e.life,{still,many,phone}),w=String(e.text).length*L.size*.27,h=L.size,p=c.point,now=[p[0]-w,p[1]-h*.8,p[0]+w,p[1]+h*.2];
  if(b.up===undefined){const over=live.filter(q=>q.b!==b&&q.b.box&&(q.b.kind==='hit'||q.b.kind==='crit')&&q.b.late===undefined&&hits(q.b.box,now));b.up=clear(b.heavy?walls:walls.concat(over.filter(q=>q.b.heavy).map(q=>q.b.box)),p,w,h);if(b.up)stats.lifted++;const at=[now[0],now[1]-b.up,now[2],now[3]-b.up];for(const q of over)if(hits(q.b.box,at)&&(b.heavy||!q.b.heavy))q.b.late=q.e.age;}
  const dx=L.x,dy=L.y-b.up;b.box=[now[0]+dx,now[1]+dy,now[2]+dx,now[3]+dy];if(L.o>.4&&badges.length)hushBadges(badges,b.box);}}}catch(x){fail(x);}return r;},base);}
if(typeof draw==='function'){const base=draw;draw=Object.assign(function(...a){try{hook();many=next;next=0;}catch(e){fail(e);}return base.apply(this,a);},base);}
window.__STORYWORLD_HIT_NUMBER_R1693__=Object.freeze({revision:REV,RULE,kindOf,look,asideFor,clear,wallsOf,badgesOf,under,css:CSS,set:v=>{on=v!==false;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;},inspect:()=>({revision:REV,on,many,middle:middle(),stats:{...stats},lastError})});
})();
