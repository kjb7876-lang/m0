// R4310 손맛 조절판 — CPU 검사(가짜 엔진, 화면 검증 아님). 주소로 열지 않으면 아무 일도 없고, 열면 네 배율이 정말 걸리고, 100%·함께하기·끔은 예전과 똑같은가.
const {world,FILES,C}=require('../r1559/world.cjs'),fs=require('fs'),path=require('path');
const N='feel-tuner-r4310.js',KEY='storyworld.r4310.feel',out=[];
const ok=(n,f)=>{let p=false,d='';try{const r=f();p=r===true;d=p?'':JSON.stringify(r);}catch(e){d=String(e.stack||e).slice(0,260);}out.push(p);console.log((p?'ok   ':'FAIL ')+n+(p?'':'  '+(d||'').slice(0,320)));};
const same=(a,b,e=1e-9)=>a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<=e);
function W(o={},search='?feel=1'){const x=world({...o,files:[...FILES,'hit-feel-r750.js','boss-impact-r2950.js']});const g=x.E.tick.constructor('return this')();x.g=g;g.location={search:search??'?feel=1'};
 x.before={tick:g.eval('tick'),hit:g.eval('hitEnemy'),feel:x.w.__STORYWORLD_FEEL_R1421__,keys:Object.keys(x.w).length};
 if(search!==null&&C(N))g.eval(C(N));x.api=x.w.__STORYWORLD_FEEL_TUNER_R4310__;return x;}
const interval=x=>x.g.eval('HEROES[player.hero].interval');
/* 한 대 맞힌 뒤 화면 시간 s 초 동안 흐른 게임 시간 */
const flow=(x,s,e=x.E.mk('a',2,0))=>{x.run(.1);x.E.player.attackAnim=.2;x.E.hit(e,10,{friendly:true});const t=x.E.time;x.run(s);return x.E.time-t;};
const swings=(x,s)=>{const e=x.E.mk('a',1.5,0);e.hp=e.maxHp=1e9;x.run(s,E=>E.attack(true));return x.E.log.filter(l=>l.k==='swing').length;};
const pushed=(x,k)=>{const e=x.E.mk('a',1.2,0);e.hp=e.maxHp=1e9;x.run(.1);x.E.player.attackAnim=.2;x.E.hit(e,10,{friendly:true});x.run(.6);return e.x-1.2;};
const kicked=x=>{const e=x.E.mk('a',2,0);e.hp=e.maxHp=1e9;x.run(.1);x.E.player.skillAnim=.5;x.E.hit(e,10,{friendly:true});let m=0;x.run(.4,E=>{E.draw();const q=(x.els.game?.style.translate||'').split(/\s+/).map(parseFloat);m=Math.max(m,Math.hypot(q[0]||0,q[1]||0));});return m;};
// ── 열지 않았을 때 ──
ok('주소에 표시가 없으면 아무것도 감싸지 않고 이름도 남기지 않는다(비슷한 말·저장된 값이 있어도)',()=>['','?face50=1','?feel=0','?feeling=1','?xfeel=1','?feel=11'].every(s=>{const x=W({store:{[KEY]:'{"stop":300,"shake":300,"speed":150,"push":300}'}},s);return !x.api&&x.g.eval('tick')===x.before.tick&&x.g.eval('hitEnemy')===x.before.hit&&x.w.__STORYWORLD_FEEL_R1421__===x.before.feel&&interval(x)===.48&&Object.keys(x.w).length===x.before.keys;}));
ok('열면 창 이름이 생기고 처음 값은 모두 100%다',()=>{const x=W();return JSON.stringify(x.api.values())==='{"stop":100,"shake":100,"speed":100,"push":100}'||x.api.values();});
ok('100%에서는 멈칫·속도·밀림·흔들림이 열지 않은 게임과 똑같다',()=>{const a=()=>W({},''),b=()=>W();const A=[flow(a(),.3),swings(a(),5),pushed(a()),kicked(a())],B=[flow(b(),.3),swings(b(),5),pushed(b()),kicked(b())];return same(A,B)||[A,B];});
// ── 멈칫 ──
const at=(o,opt)=>{const x=W(opt);x.api.set(o);return x;};
ok('멈칫 300%: 보통 한 대의 .05초가 .15초로 늘고, 그 뒤는 보통 속도',()=>{const d=.3-flow(at({stop:300}),.3),d2=.6-flow(at({stop:300}),.6);return Math.abs(d-.1)<.002&&Math.abs(d2-.1)<.002||[d,d2];});
ok('멈칫 0%: .05초를 건너뛴다(게임 시간이 그만큼 앞선다)',()=>{const d=flow(at({stop:0}),.3)-.3;return Math.abs(d-.05)<.002||d;});
ok('보스는 .07초를 바탕으로 늘어난다',()=>{const x=at({stop:200}),d=.4-flow(x,.4,x.E.mk('b',2,0,{boss:true}));return Math.abs(d-.07)<.002||d;});
ok('한 번에 여럿을 베어도, 촘촘히 이어 맞아도 멈칫이 쌓여 느려지지 않는다',()=>{const x=at({stop:300}),L=[0,1,2,3,4,5,6,7].map(i=>x.E.mk('m'+i,1+.2*i,.5));for(const e of L)e.hp=e.maxHp=1e9;x.run(.1);const t=x.E.time;x.run(2,E=>{E.player.attackAnim=.2;for(const e of L)E.hit(e,1,{friendly:true});});const r=(x.E.time-t)/2;return r>.68&&r<1||r;});
ok('내가 휘두르지 않은 피해(지속 피해·소환수·적)는 멈칫을 부르지 않는다',()=>{const f=(src,anim)=>{const x=at({stop:300}),e=x.E.mk('a',2,0);x.run(.1);x.E.player.attackAnim=anim;x.E.hit(e,10,src);const t=x.E.time;x.run(.3);return .3-(x.E.time-t);};const r=[f({friendly:true},0),f({friendly:true,r1157Summon:true},.2),f({friendly:false},.2)];return r.every(v=>Math.abs(v)<1e-6)||r;});
ok('느린 화면(초당 20장)에서도 늘어난 길이가 같다',()=>{const x=at({stop:300}),e=x.E.mk('a',2,0);x.run(.1);x.E.player.attackAnim=.2;x.E.hit(e,10,{friendly:true});const t=x.E.time;for(let i=0;i<8;i++)x.E.tick(.05);const d=.4-(x.E.time-t);return Math.abs(d-.1)<1e-6||d;});
ok('한 틱에 넘기는 시간은 .05초를 넘지 않는다',()=>{const x=W(),seen=[];const b=x.g.eval('tick');x.api.set({stop:0});x.api.probe(d=>seen.push(d));const e=x.E.mk('a',2,0);x.E.player.attackAnim=.2;x.E.hit(e,10,{friendly:true});for(let i=0;i<6;i++)x.E.tick(.05);return seen.length>6&&Math.max(...seen)<=.05+1e-9||seen;});
// ── 공격 속도 ──
ok('공격 속도 150%면 같은 시간에 1.5배쯤, 70%면 .7배쯤 친다',()=>{const a=swings(W({},''),12),b=swings(at({speed:150}),12),c=swings(at({speed:70}),12);return Math.abs(b/a-1.5)<.12&&Math.abs(c/a-.7)<.07||[a,b,c];});
ok('되돌리면 공격 간격이 정확히 원래 값이다(여러 번 바꿔도)',()=>{const x=at({speed:150});x.run(.1);for(const v of [70,130,95,150])x.api.set({speed:v}),x.run(.05);const mid=interval(x);x.api.reset();x.run(.05);return Math.abs(mid-.32)<1e-9&&interval(x)===.48||[mid,interval(x)];});
// ── 밀려남·흔들림 ──
ok('밀려남 200%·0%가 몹이 밀린 거리에 그대로 나온다',()=>{const a=pushed(W({},'')),b=pushed(at({push:200})),c=pushed(at({push:0}));return a>.1&&Math.abs(b/a-2)<.05&&Math.abs(c)<1e-6||[a,b,c];});
ok('보스 몸 밀기(shove)의 세기만 바뀌고 굳는 시간·다른 이름은 그대로다',()=>{const x=W({},null),got=[];x.w.__STORYWORLD_BOSS3D_R1590__=Object.freeze({shove:(...a)=>{got.push(a);return true;},on:()=>7});x.g.eval(C(N));x.api=x.w.__STORYWORLD_FEEL_TUNER_R4310__;x.api.set({push:150});const B=x.w.__STORYWORLD_BOSS3D_R1590__,r=B.shove('e',1,0,.8,.04);return r===true&&Math.abs(got[0][3]-1.2)<1e-9&&got[0][4]===.04&&B.on()===7||got;});
ok('화면 흔들림 200%는 두 배, 50%는 절반, 0%는 없음',()=>{const a=kicked(W({},'')),b=kicked(at({shake:200})),c=kicked(at({shake:50})),d=kicked(at({shake:0}));return a>1&&Math.abs(b/a-2)<.15&&Math.abs(c/a-.5)<.06&&d<.06||[a,b,c,d];});
ok('게임 설정에서 끈 흔들림은 조절판이 되살리지 않는다',()=>{const a=kicked(at({shake:300},{shakeLevel:0})),b=kicked(at({shake:300},{reduced:true}));return a<.06&&b<.06||[a,b];});
// ── 값·저장·비교 ──
ok('이상한 값은 받지 않고 범위 밖은 끝 값으로 맞춘다',()=>{const x=W();x.api.set({stop:NaN,shake:'x',speed:9999,push:-5,none:3});return JSON.stringify(x.api.values())==='{"stop":100,"shake":100,"speed":150,"push":0}'||x.api.values();});
ok('바꾼 값은 다음에 열어도 남고, 깨진 저장값은 100%로 읽는다',()=>{const x=at({stop:140,speed:110}),y=W({store:{[KEY]:x.store.get(KEY)}}),z=W({store:{[KEY]:'{{'}});return y.api.values().stop===140&&y.api.values().speed===110&&z.api.values().stop===100||[x.store.get(KEY),y.api.values()];});
ok('원래 값으로 견주는 동안에는 네 배율이 모두 1이고, 풀면 내 값이 돌아온다',()=>{const x=at({stop:200,shake:200,speed:150,push:200});x.api.compare(true);x.run(.05);const a=['stop','shake','speed','push'].map(x.api.k),i=interval(x);x.api.compare(false);x.run(.05);return a.every(v=>v===1)&&i===.48&&x.api.k('stop')===2&&Math.abs(interval(x)-.32)<1e-9||[a,i];});
ok('함께하기에서는 네 배율이 모두 쉰다',()=>{const x=at({stop:200,shake:200,speed:150,push:200},{coop:true});x.run(.1);return ['stop','shake','speed','push'].every(k=>x.api.k(k)===1)&&interval(x)===.48;});
ok('복사하는 글에 네 값과 영웅·지역이 쉬운 말로 들어간다',()=>{const s=at({stop:140,speed:110}).api.text();return /멈칫 140%/.test(s)&&/흔들림 100%/.test(s)&&/공격 속도 110%/.test(s)&&/밀려남 100%/.test(s)&&!/undefined|NaN/.test(s)||s;});
ok('오류 없음',()=>{const x=at({stop:200,shake:200,speed:150,push:200});swings(x,3);x.E.draw();return x.api.inspect().stats.errors===0||x.api.inspect();});
const bad=out.filter(v=>!v).length;console.log('R4310 cpu '+(out.length-bad)+'/'+out.length);process.exitCode=bad?1:0;
