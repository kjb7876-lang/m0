// R3910 — 사몽 각성: 반만 자주, 두 배로 오래. 켜지는 순간에 힘을 모으고, 켜져 있는 동안은 가볍게.
//  사용자 2026-12-30 "사몽각성 최대 발동확률 절반으로 낮춰주고 최대 지속시간 2배로 늘려줘 그리고 사몽각성연출 aaa급게임으로 개선하면서 사몽각성렉도 줄여줘".
//  ① 수치: 각성은 확률이 아니라 EGO 일곱 번 + 재사용 대기로 켜진다 → '발동 확률 절반' = 켜지는 빈도 절반. 켜질 때 지속·대기를 모두 2배로(강화·오라 몫까지 다 더한 뒤).
//     대기가 지속보다 짧아질 만큼 키운 캐릭터는 대기를 두 배로 해도 빈도가 그대로라, 각성이 끝난 뒤 적어도 12초는 쉰다. 위기 부활은 예전 대기 시간 기준 그대로(더 자주 죽지 않게).
//  ② 연출: 세 겹이던 초상(RC149 가운데 유령·R1244 눈 컷·R177 왼쪽 위)을 켜지는 동안 눈 컷 한 겹으로. 그 1초 동안 게임이 느려지고 카메라가 다가가며,
//     컷의 임팩트 장면과 같은 순간 발밑에서 영웅 색 물결이 솟고 고리가 퍼진다. 유지 동안은 불꽃 두 장 + 화면 가장자리 한 겹 + 남은 시간 막대, 마지막 3초는 맥박, 끝은 고리가 몸으로 되돌아온다.
//  ③ 렉: 유지 동안 장면마다 새로 삼각형으로 쪼개던 코드 도형(R571 불꽃 혀·R572 적중 문양)을 시트 그림 몇 장으로 바꾼다. R571·R572 가 aura()·motif()·marks() 를 먼저 묻고, 그림이 아직 없으면 예전 그대로 그린다.
//  ④ R3912(사용자 2026-12-31 "헌터 사몽각성때 멋없는 파이어볼그림나오는거 이런류 모든영웅사몽각성에서 삭제해줘 … 간지나는것만 연출되도록해줘"): 눈 컷이 열리기 직전 화면을 가로지르던 베기 시트(헌터 불덩이·환도 먹 붓 …)를
//     열 형상 모두 안 그리고, 그 자리는 눈 그림이 칼금처럼 그어졌다 벌어지는 여는 동작으로. 각성 중의 R1033 초상 띠와 노바 자리의 흐린 코드 십자(R343)도 빼고 노바는 형상 물결 고리로. 그림 파일과 R1244 표는 그대로 둔다.
//  시트: scripts/build-samong-awake-r3910.py (게임에 있던 Dots 시트를 형상 열 가지 색으로). 끄기: localStorage 'storyworld.r3910.awake' {"on":false} (부분: numbers·show). 검사 qa/r3910.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SAMONG_AWAKE_R3910__)return;
const REV='R3912-samong-awake-2',KEY='storyworld.r3910.awake',DIR='assets/r3910/',TAU=Math.PI*2;
const RULES=Object.freeze({duration:2,wait:2,rest:12,hit:.93,slow:.16,near:.07,kick:.1,back:.66,front:1,marks:6});
const DEF={on:true,numbers:true,show:true};let prefs={...DEF};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');for(const k in DEF)if(typeof s?.[k]==='boolean')prefs[k]=s[k];}catch(_){}
const stats={awakened:0,saves:0,shows:0,auras:0,bursts:0,marks:0,fallback:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=u=>u*u*(3-2*u);
const num=()=>prefs.on&&prefs.numbers,vis=()=>prefs.on&&prefs.show,P=()=>G(()=>player,null),T=()=>G(()=>fin(time)?time:0,0),wall=()=>performance.now()/1000;
const sim=()=>window.__STORYWORLD_COOP_SIM_R62__,solo=()=>{const m=G(()=>sim()?.mode?.(),null);return !m||m==='off';};
// 함께하기의 player 는 지금 다루는 사람을 가리키는 대리라 진짜 사람으로 풀어 견준다
const real=p=>p&&!solo()&&p.__coopFacadeR62?G(()=>sim().currentPlayer(),null)||p:p,mine=()=>solo()?P():G(()=>sim().localPlayer(),null)||P(),same=(a,b)=>!!a&&(a===b||a.coopIdR62!=null&&a.coopIdR62===b?.coopIdR62);
const calm=()=>G(()=>!!settings.reducedMotion,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false);
// ---- ① 수치 ----
const R=id=>Number(G(()=>rank(id),0))||0,base7=()=>7+R('samongTime'),base77=()=>77*Math.max(.6,1-.08*R('samongCooldown'));
const seconds=()=>base7()*(num()?RULES.duration:1),wait=()=>base77()*(num()?RULES.wait:1);
if(typeof awaken==='function'){const b=awaken,w=function(...a){const p=P(),before=Number(p?.samong)||0,r=b.apply(this,a);
  try{if(p&&p===P()&&before<=0&&p.samong>0){stats.awakened++;if(num()){const cd=Number(p.samongCD)||0;p.samong*=RULES.duration;p.samongCD=Math.max(cd*RULES.wait,p.samong+RULES.rest);p.awakeExtraR3910=p.samongCD-cd;
    const el=G(()=>document.getElementById('awakeHero'),null);if(el&&/\d+초/.test(el.textContent))el.textContent=el.textContent.replace(/[\d.]+초/,Math.round(p.samong)+'초');}
    begin(p);}}catch(e){fail(e);}return r;};for(const k of Object.keys(b))w[k]=b[k];awaken=w;}
// 위기 부활은 예전 대기가 지났으면 된다: 그 한 번의 피격 동안만 대기를 0 으로 보이고, 부활하지 않았으면 되돌린다
//  함께하기의 범위 공격은 엔진 hurtOne 이 사람마다 따로 때리므로, 그쪽이 사람 하나씩 revive 를 부른다
const revive=(p,run)=>{const cd=Number(p?.samongCD)||0;if(!num()||!(cd>0)||!(p.awakeExtraR3910>=cd)||p.samong>0||G(()=>layer,'')!=='DREAM')return run();
  p.samongCD=0;try{return run();}finally{if(p.samongCD===0)p.samongCD=cd;else stats.saves++;}};
if(typeof hurt==='function'){const b=hurt,w=function(...a){return solo()?revive(P(),()=>b.apply(this,a)):b.apply(this,a);};for(const k of Object.keys(b))w[k]=b[k];hurt=w;}
const texts={samongTime:'사몽각성 +2초. 기본 14초, 최대 22초.',samongCooldown:'기본 154초에서 8%씩 감소. 최소 92.4초.'},old={};
function label(){for(const id in texts){const u=G(()=>UPGRADES.find(x=>x.id===id),null);if(!u)continue;old[id]??=u.text;u.text=num()?texts[id]:old[id];}}
// ---- ② 때: 켜진 뒤 흐른 실제 시간 t(초) ----
// 컷이 도는 동안 천천히, 임팩트 앞뒤로 풀린다
const slow=t=>!(t>=0)||t>=1.08?1:t<.84?RULES.slow:RULES.slow+(1-RULES.slow)*ease((t-.84)/.24);
// 임팩트까지 다가가다가 한 번 확 당기고 제자리로
const push=t=>{if(!(t>=0))return 1;if(t<RULES.hit)return 1+RULES.near*ease(t/RULES.hit);const u=t-RULES.hit;return u>=.75?1:1+RULES.near*(1-ease(u/.75))+RULES.kick*Math.min(1,u/.03)*Math.pow(1-u/.75,3);};
const level=left=>!(left>0)?0:left>=1?1:ease(left);
const pulse=left=>!(left>0)||left>3?0:.5-.5*Math.cos((3-left)*TAU*1.5);
// 터지는 .6초 동안 영웅 둘레(1.6칸)에서 쓰러지는 몹을 옅게: 재가 되는 검은 몸이 막 터지는 영웅을 덮었다(심사 지적). 살아 있는 몹·보스는 그대로
const clear=(t,d)=>{if(!fin(t)||!fin(d))return 1;const u=t-RULES.hit,on=u<-.12||u>.85?0:u<0?ease((u+.12)/.12):u<=.6?1:1-ease((u-.6)/.25),by=d<=1.6?1:d>=2.6?0:1-ease(d-1.6);return 1-.78*on*by;};
const FORMS=Object.freeze(['hwando','ego','persona','seoha','neon','michaela','lauren','hunter','slayer','gunner']);
const COLOR={hwando:['#0b0c10','#c9ced8'],ego:['#120707','#cc3428'],persona:['#0b0305','#a5121c'],seoha:['#06142a','#5ab6f0'],neon:['#041c19','#3fe0b8'],michaela:['#26060f','#d8406c'],lauren:['#140a26','#9a5ae0'],hunter:['#240c04','#f07a2c'],slayer:['#1c0306','#d01a28'],gunner:['#060e22','#4a86ec']};
function form(p=P()){if(!p)return null;const f=G(()=>window.__STORYWORLD_CINEMA_CUTIN_R1244__.formOf(p),null);if(f)return f;if(p.hero==='lauren'&&p.personaHeroR1113===true)return'persona';if(p.hero==='hwando'&&G(()=>window.__STORYWORLD_EGO_SOVEREIGN_R1046__.formActive(),false))return'ego';return FORMS.includes(p.hero)?p.hero:null;}
let show=null;/* {p,at 실제 시각,film 컷이 도는지,hit 터졌는지} */
const since=()=>show?wall()-show.at:-1;
function begin(p){p=real(p);const me=solo()||same(p,mine());if(!vis()||!me||p.r720Ally||p.r949Summon||p.r952Body)return;
 const cut=G(()=>{const i=window.__STORYWORLD_CINEMA_CUTIN_R1244__?.inspect();return !i?true:i.visible&&i.last?.mode==='awake'&&!i.last.lite;},true);
 show={p,at:wall()-(cut&&!calm()?0:RULES.hit),film:cut&&!calm(),hit:false};stats.shows++;warm(true);dress(p);}
function drop(){show=null;undress();}
const filming=()=>!!(show&&show.film&&solo()&&vis());
if(typeof tick==='function'){const b=tick,w=function(dt,...a){let k=1;try{if(show){const p=mine();if(same(p,show.p))show.p=p;if(!same(p,show.p)||!(p.samong>0)||!(p.hp>0))drop();else if(filming()&&since()<1.2)k=slow(since());}}catch(e){fail(e);}
  const r=b.call(this,k===1?dt:dt*k,...a);try{after();}catch(e){fail(e);}return r;};for(const k of Object.keys(b))w[k]=b[k];tick=w;}
// 몹은 쓰러지면 곧 목록에서 빠지고 죽음 효과(drawBurnDeath3)가 몸을 그린다 → 둘 다 같은 규칙
const faded=(b,dying)=>{const w=function(e,...a){let k=1;try{if(show&&show.film&&vis()&&e&&dying(e))k=clear(since(),Math.hypot(e.x-show.p.x,e.y-show.p.y));}catch(_){}if(!(k<1))return b.call(this,e,...a);
  const n=G(()=>ctx.commands.length,-1),r=b.call(this,e,...a);try{const C=ctx.commands;if(n>=0)for(let i=n;i<C.length;i++){const c=C[i];if(c?.style)c.style={...c.style,globalAlpha:(c.style.globalAlpha??1)*k};}}catch(x){fail(x);}return r;};for(const k of Object.keys(b))w[k]=b[k];return w;};
if(typeof drawEnemy==='function')drawEnemy=faded(drawEnemy,e=>e.hp<=0&&!e.boss);
// 죽음 그리기는 다른 파일들이 켜진 뒤에도 바꿔 끼우므로, 터지는 동안의 그리기 한 번만 감쌌다가 그대로 돌려놓는다
if(typeof draw==='function'&&typeof drawBurnDeath3==='function'){const b=draw,w=function(...a){if(!(show&&show.film&&vis()&&clear(since(),0)<1))return b.apply(this,a);const old=drawBurnDeath3;drawBurnDeath3=faded(old,e=>!e.boss&&!e.midboss);try{return b.apply(this,a);}finally{drawBurnDeath3=old;}};for(const k of Object.keys(b))w[k]=b[k];draw=w;}
if(typeof drawEffect==='function')drawEffect=faded(drawEffect,e=>e.type==='text');
// 컷이 도는 동안 영웅 둘레에 남아 있던 피해 숫자는 먼저 물러난다(그림만, 피해는 그대로)
function hush(p){if(!show.film||since()>=RULES.hit||typeof effects==='undefined')return;for(const e of effects)if(e?.type==='text'&&!e.r3910hush&&Math.hypot(e.x-p.x,e.y-p.y)<4){e.r3910hush=true;e.life=Math.min(e.life,e.age+.1);}}
let was=null;/* 손님은 방장이 보내 준 값만 받아 awaken 을 부르지 않는다 → 0 에서 켜진 것을 보고 물결부터 */
function after(){const p=mine(),last=was;was=p?{p,on:p.samong>0}:null;if(!show){if(vis()&&p&&p.samong>0&&p.hp>0){const fresh=!solo()&&last&&!last.on&&same(last.p,p);show={p,at:fresh?wall()-RULES.hit:-1e9,film:false,hit:!fresh};if(fresh)stats.shows++;warm(true);dress(p);if(!fresh)return;}else return;}/* 각성 중에 저장을 불러왔거나 지역을 옮긴 때: 유지 모습만 */
 if(!show.hit&&since()>=RULES.hit){show.hit=true;stats.bursts++;if(!calm())G(()=>window.__STORYWORLD_HIT_JUICE_R1560__.boss(.75));}
 hush(p);gauge(p);}
let held=null;
if(typeof cameraTick==='function'){const b=cameraTick,w=function(...a){if(held&&zoom===held.out)zoom=held.base;held=null;const r=b.apply(this,a);
  try{if(filming()){const f=push(since());if(f!==1&&fin(zoom)){held={base:zoom,out:zoom*f};zoom=held.out;}}}catch(e){fail(e);}return r;};for(const k of Object.keys(b))w[k]=b[k];cameraTick=w;}
// ---- 화면 겹: 가장자리 한 장과 남은 시간 막대 ----
const CSS='#r3910Veil{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .45s;background:radial-gradient(ellipse 64% 70% at 50% 50%,transparent 58%,color-mix(in srgb,var(--k) 20%,transparent) 84%,color-mix(in srgb,var(--i) 78%,transparent) 118%)}'
 +'html.r3910-on #r3910Veil{opacity:.9}html.r3910-low #r3910Veil{animation:r3910Low .667s ease-in-out infinite alternate}@keyframes r3910Low{from{opacity:.9}to{opacity:.4}}'
 +'html.r3910-cut #r1244Cine[data-mode="awake"] .r1244sig{display:none!important}'/* 화면 한가운데 고정이라 막 터지는 영웅을 덮었다 → 같은 문양을 영웅 등 뒤에 그린다(emblem) */
 +'html.r3910-cut #banner{opacity:0!important;visibility:hidden!important}'/* 지역 제목이 '사몽 각성' 글과 겹쳤다 */
 +'html.r3910-cut #r1174Awake{display:none!important}'/* 페르소나의 옛 월식 막: 검은 원이 영웅을 덮었다 */
 +'html.r3910-cut #sw8Awakening[data-side="hero"]{display:none!important}html.r3910-cut #cutin{opacity:0!important}html.r3910-on #cutin{transition:opacity .3s}'
 +'#r3910Bar{position:absolute;left:12%;right:12%;bottom:-9px;height:4px;background:#0a0808c0;overflow:hidden;opacity:0}#r3910Bar i{display:block;height:100%;background:linear-gradient(90deg,var(--k),#f6efe0);transform-origin:0 50%;transition:transform .22s linear}html.r3910-on #r3910Bar{opacity:1}'
 +'@media(prefers-reduced-motion:reduce){html.r3910-low #r3910Veil{animation:none}}';
let veil=null,bar=null,total=1,cutOff=0,gaugeAt=-1;const root=()=>document.documentElement;
function dom(){if(veil)return;const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);veil=document.createElement('div');veil.id='r3910Veil';veil.setAttribute('aria-hidden','true');
 const stage=document.getElementById('stage'),game=document.getElementById('game');if(stage)game&&stage.insertBefore?stage.insertBefore(veil,game.nextSibling):stage.appendChild(veil);
 const c=document.getElementById('cutin');if(c){const b=document.createElement('div');b.id='r3910Bar';bar=document.createElement('i');b.appendChild(bar);c.appendChild(b);}}
function dress(p){try{dom();const[i,k]=COLOR[form(p)]||COLOR.hwando,s=root().style;s.setProperty('--i',i);s.setProperty('--k',k);for(const n of [veil,bar?.parentNode])n?.style?.setProperty('--i',i),n?.style?.setProperty('--k',k);s.setProperty('--i','');s.setProperty('--k','');
  total=Math.max(1,p.samong);gaugeAt=-1;const c=root().classList;c.remove('r3910-low');c.add('r3910-on');if(show.film){c.add('r3910-cut');clearTimeout(cutOff);cutOff=setTimeout(()=>c.remove('r3910-cut'),1600);}}catch(e){fail(e);}}
function undress(){try{const c=root().classList;c.remove('r3910-on');c.remove('r3910-low');c.remove('r3910-cut');clearTimeout(cutOff);}catch(e){fail(e);}}
function gauge(p){const n=Math.ceil(p.samong*5);if(n===gaugeAt)return;gaugeAt=n;if(bar)bar.style.transform='scaleX('+clamp(p.samong/total,0,1).toFixed(3)+')';if(p.samong<=3&&!calm())root().classList.add('r3910-low');}
// ---- ④ 눈 컷 손질(R1244 위에 덧씌움, 모션 줄이기·저사양 lite 컷은 예전 그대로) ----
const CUT='html.r3910-skin #r1244Cine',FULL='.on[data-mode="',RIGHT=['seoha','slayer','gunner','neon','hwando','ego'];/* 왼쪽이 내려온 컷 */
const slitKf=(name,o)=>`@keyframes ${name}{0%{transform:rotate(var(--t)) scaleY(.03);clip-path:inset(0 100% 0 0);animation-timing-function:linear}${o[0]}%{transform:rotate(var(--t)) scaleY(.045);clip-path:inset(0 0 0 0)}${o[1]}%{transform:rotate(var(--t)) scaleY(.045);clip-path:inset(0 0 0 0)}${o[2]}%{transform:rotate(var(--t)) scaleY(1.1)}${o[3]}%{transform:rotate(var(--t)) scaleY(1)}${o[4]}%{transform:rotate(var(--t)) scaleY(1);clip-path:inset(0 0 0 0)}${o[5]}%{transform:rotate(var(--t)) scaleY(.02);visibility:visible}${o[5]+1}%,100%{transform:rotate(var(--t)) scaleY(0);clip-path:inset(0 0 0 0);visibility:hidden}}`
 +`@keyframes ${name}Hot{0%,${o[1]}%{opacity:1}${o[2]}%{opacity:.4}${o[3]}%,100%{opacity:0}}`;
const SKIN=[CUT+' .r1244slash{display:none!important}','html.r3910-on #r1033Cutin{display:none!important}','html.r3910-cut #r177Doc,html.r3910-cut #r2130Chain,html.r3910-cut #r1141Narr.music{opacity:0!important;transition:opacity .15s}',
 slitKf('r3912SlitA',[8,10,15,19,53,60]),slitKf('r3912SlitP',[11,13,20,25,62,76]),
 /* 그어지는 순간의 칼금은 영웅 색으로 달아올랐다가 벌어지면서 눈 그림만 남는다 */
 CUT+' .r1244slit::after{content:"";position:absolute;inset:0;opacity:0;background:linear-gradient(180deg,transparent 4%,var(--k) 40%,#fff 48%,#fff 52%,var(--k) 60%,transparent 96%);-webkit-mask-image:linear-gradient(90deg,transparent,#000 16%,#000 84%,transparent);mask-image:linear-gradient(90deg,transparent,#000 16%,#000 84%,transparent);mix-blend-mode:screen}',
 ...[['awake','r3912SlitA','1.6s'],['passive','r3912SlitP','1.1s']].flatMap(([m,k,d])=>[`${CUT}${FULL}${m}"][data-lite="0"] .r1244slit{animation:${k} ${d} cubic-bezier(.2,.9,.2,1) forwards}`,`${CUT}${FULL}${m}"][data-lite="0"] .r1244slit::after{animation:${k}Hot ${d} linear forwards}`]),
 /* 환도는 눈 그림이 거의 검어 회색 빛이 관처럼 두꺼워 보임 → 가운데 날만 */
 CUT+'[data-form="hwando"] .r1244slit::after{background:linear-gradient(180deg,transparent 36%,color-mix(in srgb,var(--k) 38%,transparent) 46%,#fff 49.2%,#fff 50.8%,color-mix(in srgb,var(--k) 38%,transparent) 54%,transparent 64%)}',
 /* 그어지는 동안은 칼금 전체가 밝고, 벌어지면서 가운데 날로 가늘어진다 */
 '@keyframes r3912SlitABlade{0%,9%{transform:scaleY(8)}11%,100%{transform:scaleY(1)}}','@keyframes r3912SlitPBlade{0%,12%{transform:scaleY(8)}14%,100%{transform:scaleY(1)}}',...[['awake','r3912SlitA','1.6s'],['passive','r3912SlitP','1.1s']].map(([m,k,d])=>`${CUT}${FULL}${m}"][data-form="hwando"][data-lite="0"] .r1244slit::after{animation:${k}Hot ${d} linear forwards,${k}Blade ${d} linear forwards}`),
 /* 위아래 띠: 뒤의 글자가 비치던 색 띠 → 거의 검은 띠. 임팩트 그림은 띠 안쪽에만 */
 CUT+'[data-mode="awake"] .r1244bar{z-index:2;background:color-mix(in srgb,var(--i) 40%,#030204)}','@keyframes r3912Bar{0%{opacity:0;transform:scaleY(0)}8%,88%{opacity:1;transform:scaleY(1)}100%{opacity:0;transform:scaleY(0)}}',
 `${CUT}${FULL}awake"] .r1244bar{animation:r3912Bar 1.6s cubic-bezier(.2,.9,.2,1) forwards}`,
 '@keyframes r3912PlateR{0%,9%{opacity:0;transform:translateX(5vw)}22%{opacity:1;transform:translateX(0)}84%{opacity:1;transform:translateX(-1.2vw)}100%{opacity:0;transform:translateX(-2.4vw)}}',
 RIGHT.map(f=>`${CUT}[data-mode="awake"][data-form="${f}"] .r1244plate`).join(',')+'{left:auto;right:6vw;animation-name:r3912PlateR}',CUT+'[data-mode="awake"][data-form="gunner"] .r1244plate{right:2.4vw}'].join('\n');
let skin=null;function wear(){try{if(!skin){skin=document.createElement('style');skin.id='r3912Skin';skin.textContent=SKIN;document.head.appendChild(skin);}const c=root().classList;if(vis())c.add('r3910-skin');else c.remove('r3910-skin');}catch(e){fail(e);}}
// ---- ③ 그림: 도형 대신 시트 ----
const path=(k,f=form())=>DIR+k+'-'+f+'.webp',asked=new Map();
function img(p){const r=G(()=>readyImage(p),null)?.image;if(r&&(r.naturalWidth||r.width)>0)return r;const t=wall();if(!(t-(asked.get(p)??-9)<1.5)){asked.set(p,t);G(()=>Promise.resolve(ensureImages([p])).catch(()=>{}));}return null;}
// 적중 문양: 길, 칸 크기, 가로 칸 수, 칸 수, 몸 키 배율
const S=(p,cell,cols,n,k)=>({p:'assets/'+p,cell,cols,n,k}),ECL=S('r1174/persona-sigil12.webp',384,6,12,1.1);
const MARK={hwando:S('r945/hwando-ink-burst.webp',256,6,12,1.3),ego:ECL,persona:ECL,seoha:S('r564/seoha-time-blink.webp',192,6,24,1.3),neon:S('r1343/burst12.webp',384,6,12,1.7),michaela:S('r948/mh03-heart24.webp',256,6,24,1.1),lauren:S('r946/lauren-blue.webp',192,6,24,1.1),hunter:S('r2400/hit-hunter.webp',192,6,12,1.3),slayer:S('r1379/slayer-samong-impact-18.webp',256,6,18,2.2),gunner:S('r561/gunner-q-impact.webp',224,6,24,1.3)};
function scoped(id,p,extra,go){const run=()=>{ctx.save();try{ctx.globalCompositeOperation='source-over';go();}finally{ctx.restore();}};if(typeof ctx.scope==='function')ctx.scope({id:'r3910:'+id,kind:'effect',x:p.x,y:p.y,groundAligned:false,...extra},run);else run();}
const foot=p=>{const q=project(p.x,p.y),h=G(()=>actorHeight(),66*G(()=>zoom,1));return{x:q.x,g:q.y,y:q.y-clamp(Number(p.visualLiftPx)||0,0,h*.65),h};};
// 몸 뒤에 까는 그림은 R1369 의 '몸 위 겹침 .3' 에서 빼되(r1369edge) 사용자의 이펙트 불투명도 슬라이더(기본 .666)는 그대로 따른다. 몸 앞 불꽃은 규칙에 맡긴다
const own=()=>{const v=Number(G(()=>window.__STORYWORLD_HIT_TRANSLUCENT_R1271__.level(),NaN));return fin(v)?clamp(v/.666,.05,1.2):1;},behind=(al,cap=.8)=>{ctx.globalAlpha*=Math.min(cap,al*own());},BACK=order=>({r350:true,r1369edge:true,r3910behind:order});
// 3D 영웅은 몸 패스(층 2, 순서 -12~-9)에 그려지고 이펙트는 늘 그 다음 패스(층 3)라, 먼저 그린 '뒤' 불꽃도 영웅을 덮었다 → 몸 패스의 맨 앞 순서로 옮겨 영웅도 몹도 그 위에 그려지게 한다
const under=(m,o)=>{m.layers.set(2);m.renderOrder=o;m.material.depthTest=m.material.depthWrite=false;};
{const C=G(()=>window.StoryPhase1.CommandScene.prototype,null),b=C?.applySpatialPolicy;if(b)C.applySpatialPolicy=function(row,c,...a){const r=b.call(this,row,c,...a),o=c?.owner?.r3910behind;if(o&&row?.mesh)under(row.mesh,o);
  else if(c?.owner?.id==='r2703-ground'&&row?.mesh&&show&&show.film&&vis()){/* 땅에 깔린 검은 공격 예고가 터지는 순간 영웅과 한 덩어리로 보였다 → 그동안만 발밑에서 절반쯤 옅게(예고라 지우지 않음) */const k=Math.max(.45,clear(since(),0));if(k<1){under(row.mesh,-13.05);row.mesh.material.opacity*=k;}}return r;};}
// 칸 하나를 (발 자리, 칸 안의 발 px,py)에 맞춰 그린다
const cell=(im,sx,sy,w,h,px,py,x,y,k,kh=k)=>ctx.drawImage(im,sx,sy,w,h,x-px*k,y-py*kh,w*k,h*kh);
function aura(p,layer){if(!vis()||!p||!(p.samong>0))return false;const f=form(p),im=f&&img(path('aura',f));if(!im){stats.fallback++;return false;}
 const own1=show&&same(show.p,real(p)),u=own1?since()-RULES.hit:9;if(u<0)return true;/* 컷이 도는 동안은 비워 두었다가 임팩트에 켠다 */
 const q=foot(p),t=T(),left=p.samong,L=level(left),on=clamp(u/.3,0,1),grow=(.55+.45*ease(on)+.22*Math.sin(Math.PI*clamp(u/.42,0,1)))*(.5+.5*L),al=ease(on)*L*(1-.3*pulse(left)),k=q.h*1.75/160;
 if(layer==='back'){
  if(u<1){const B=img(path('burst',f));if(B){const r=Math.floor(u*19),s=Math.floor(u*20);
    if(r<16)scoped('ring',p,{groundAligned:true,...BACK(-13.4)},()=>{behind(.9,.95);cell(B,r%4*320,1280+(r>>2)*160,320,160,160,81,q.x,q.g,q.h*(f==='hwando'?7.4:5.6)/320);});
    if(s<16)scoped('burst',p,BACK(-13.1),()=>{behind(.92,.95);cell(B,s%4*320,(s>>2)*320,320,320,160,280,q.x,q.g,q.h*3.7/320);});}
   const M=MARK[f],E=u<.8&&img(M.p);if(E){const n=Math.min(M.n-1,Math.floor(u/.8*M.n)),w=q.h*2.6*(.7+.45*ease(clamp(u/.25,0,1)));scoped('emblem',p,BACK(-13.3),()=>{behind(.85*(1-ease(clamp((u-.4)/.4,0,1))),.9);ctx.drawImage(E,n%M.cols*M.cell,Math.floor(n/M.cols)*M.cell,M.cell,M.cell,q.x-w/2,q.y-q.h*.6-w/2,w,w);});}}
  else if(left<.42){const B=img(path('burst',f)),r=clamp(Math.floor(left/.42*12),0,12);if(B)scoped('ring',p,{groundAligned:true,...BACK(-13.4)},()=>{behind(.8);cell(B,r%4*320,1280+(r>>2)*160,320,160,160,81,q.x,q.g,q.h*3.4/320);});}
  const n=Math.floor(t*12.5)%20;scoped('back',p,{r571:true,...BACK(-13.2)},()=>{behind(al*RULES.back);cell(im,n%8*192,(n>>3)*192,192,192,96,168,q.x,q.y,k*(.8+.2*grow),k*grow);});
 }else{const n=(Math.floor(t*11)+7)%20;if(left<.42){const B=img(path('burst',f)),r=clamp(Math.floor(left/.42*12),0,12);if(B)scoped('ringfront',p,{groundAligned:false},()=>{ctx.globalAlpha*=Math.min(.8,.8*own());cell(B,r%4*320,1280+(r>>2)*160+84,320,76,160,-3,q.x,q.g,q.h*3.4/320);});}
  scoped('front',p,{r571:true},()=>{ctx.globalAlpha*=al*RULES.front;cell(im,n%8*192,576+(n>>3)*96,192,96,96,80,q.x,q.y,k*(.8+.2*grow),k*grow);});}
 stats.auras++;return true;}
// 각성 중의 노바: 흐린 코드 십자 두 장 대신 형상 물결 고리 한 장(발밑, 영웅·몹 뒤). 맡았으면 true(고리가 끝난 뒤에도 십자로 되돌리지 않는다)
const live=()=>{const p=mine();return !!(vis()&&p&&p.samong>0&&p.hp>0);};
function nova(e,t,h){if(!live()||!e||e.r720Hero||e.hero&&e.hero!==mine().hero)return false;const f=form(mine()),B=f&&img(path('burst',f));if(!B)return false;const r=Math.floor(t*22);if(!(r>=0&&r<16))return true;
 const q=project(e.x,e.y);scoped('nova',e,{groundAligned:true,...BACK(-13.4)},()=>{behind(.8);cell(B,r%4*320,1280+(r>>2)*160,320,160,160,81,q.x,q.y,h*5.4/320);});return true;}
// 페르소나만 아직 코드 문양이었다: 뒤에 뜬 검은 해
function motif(p,layer){if(!vis()||form(p)!=='persona')return false;const im=img(ECL.p);if(!im)return false;if(show&&same(show.p,real(p))&&since()<RULES.hit)return true;if(layer!=='back')return true;
 const q=foot(p),n=5+Math.floor(T()*5)%2,w=q.h*1.35;scoped('sun',p,{r572:true,...BACK(-13.3)},()=>{behind(.7*level(p.samong));ctx.drawImage(im,n%6*384,Math.floor(n/6)*384,384,384,q.x-w/2,q.y-q.h*.98-w/2,w,w);});return true;}
// 적중 문양: 새것부터 여섯 개까지만. 그림이 없으면 false → R572 가 예전대로
function marks(list,t,life){if(!vis()||!list.length)return false;const f=form(),pick=list.slice(-RULES.marks),of=m=>MARK[m.hero===P()?.hero&&f||m.hero];if(pick.some(m=>!of(m)||!img(of(m).p)))return false;
 const h=Math.max(G(()=>actorHeight(),66)*.7,40);for(const m of pick){const u=(t-m.t0)/life;if(!(u>=0&&u<1))continue;const M=of(m),im=img(M.p),n=Math.min(M.n-1,Math.floor(u*M.n)),q=project(m.x,m.y),w=h*M.k*(.9+.25*u);
  scoped('mark'+m.t0.toFixed(2),m,{r572:true},()=>{ctx.globalAlpha*=.62*(1-u*u*.7);ctx.drawImage(im,n%M.cols*M.cell,Math.floor(n/M.cols)*M.cell,M.cell,M.cell,q.x-w/2,q.y-h*.55-w/2,w,w);});stats.marks++;}return true;}
// 꿈 층에 들어오면 지금 형상 그림만 미리 받는다
let warmed='';function warm(now){try{if(!vis()||!P()||!now&&G(()=>layer,'')!=='DREAM')return;const f=form();if(!f)return;const k=f+'|'+G(()=>room.id,'');if(k===warmed)return;warmed=k;const L=[path('aura',f),path('burst',f),MARK[f].p];if(f==='persona')L.push(ECL.p);G(()=>Promise.resolve(ensureImages(L)).catch(()=>{}));}catch(e){fail(e);}}
G(()=>setInterval(()=>warm(false),1500));
function set(v={}){if(typeof v==='boolean')v={on:v};for(const k in DEF)if(typeof v[k]==='boolean')prefs[k]=v[k];label();wear();if(!vis())drop();try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
label();wear();
window.__STORYWORLD_SAMONG_AWAKE_R3910__=Object.freeze({revision:REV,RULES,forms:FORMS,form,seconds,wait,/* R3957: 창에 적는 사몽 시간도 실제와 같게 */scale:()=>num()?RULES.duration:1,revive,aura,motif,marks,nova,live,set,pure:Object.freeze({slow,zoom:push,level,pulse,clear}),
 inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},since:since(),film:filming(),lastError})});
})();
