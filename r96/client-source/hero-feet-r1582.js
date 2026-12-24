// R1582 — 영웅의 두 발이 발밑 그림자에 가려지지 않게
//  · 원인: 엔진은 그림자를 '발밑(contact)' 겹으로 적어 몸 아래에 깔았다. R115 가 그림자 함수를 통째로 바꾸며 그 표시가 빠졌고, R1030·R1553 이 한 벌씩 더해
//    그림자 세 벌(가운데 어둠 92%)과 R143 위치 고리가 맨 앞 겹에 그려졌다 → 3D 영웅의 두 발이 검은 타원에 덮였다.
//  · 고침: drawHero 동안 적힌 발밑 그림자와 위치 고리만 땅에 눕힌 겹으로 돌린다(몸과 벽이 앞을 가린다). 겹친 어둠은 CORE 까지만.
//  · 환도 3D 몸은 디딘 발마다 작은 그늘을 더한다(발 자리: hwando-motion-r1581.js 의 soles()). 그때는 두 발 사이가 까만 구멍으로 보이지 않게 몸 그림자를 SOFT 까지만 둔다.
//  · 흑백 마름모 바닥(R821 이 영웅이 묻히지 않게 그림자를 일부러 짙게 하는 곳)에서는 DEEP 까지 둔다.
//  · 위치·판정·저장·몹 그림자는 그대로다. 끄기: localStorage storyworld.r1582.heroFeet=off 또는 주소 ?feet82=0. 점검: window.__STORYWORLD_HERO_FEET_R1582__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_FEET_R1582__)return;
const REV='R1582-hero-feet-3',KEY='storyworld.r1582.heroFeet',CORE=.6,SOFT=.42,DEEP=.75,DARK=/^rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/,RING=/^#c4e3db$/i;
const FOOT=[[1.45,.13],[1.2,.15],[.95,.2]],ARC=Array.from({length:18},(_,i)=>[Math.cos(i*Math.PI/9),Math.sin(i*Math.PI/9)]);// 발 그늘 세 겹 [크기, 어둠]
const stats={frames:0,shadows:0,rings:0,feet:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const fin=Number.isFinite,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';{const m=/[?&]feet82=([01])\b/.exec(G(()=>location.search,'')||'');if(m)on=m[1]==='1';}
// 발 자리에 놓인 납작한 그림인가
function flat(c,q){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const p of c.paths)for(const [x,y] of p.points){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 const w=x1-x0,h=y1-y0;return w>0&&h<=w*.8&&Math.abs((x0+x1)/2-q.x)<w*.5&&Math.abs((y0+y1)/2-q.y)<w*.35;}
const ground=c=>{c.owner.kind='contact';c.owner.groundAligned=true;};
function lay(list,start,most){const sets=new Map();
 for(let i=start;i<list.length;i++){const c=list[i],o=c?.owner;if(!o||!c.paths||o.groundAligned===true)continue;
  if(c.kind==='stroke'&&o.kind==='scene'&&RING.test(String(c.style?.strokeStyle))){ground(c);o.x=player.x;o.y=player.y;stats.rings++;continue;}
  if(c.kind!=='fill'||o.kind!=='hero'||!fin(o.x)||!fin(o.y))continue;const m=DARK.exec(String(c.style?.fillStyle));if(!m||Math.max(+m[1],+m[2],+m[3])>16||!flat(c,project(o.x,o.y)))continue;
  const k=o.x+','+o.y;if(!sets.has(k))sets.set(k,[]);sets.get(k).push([c,+m[4]]);}
 for(const set of sets.values()){let light=1,top=0;for(const [c,a] of set){light*=1-a*c.style.globalAlpha;top=Math.max(top,c.style.globalAlpha);}
  const core=most*Math.min(1,top),k=1-light>core?Math.log(1-core)/Math.log(light):1;// 뛰어오르면(그림자 세기가 줄면) 한도도 준다
  for(const [c,a] of set){ground(c);if(k<1)c.style.globalAlpha=(1-Math.pow(1-a*c.style.globalAlpha,k))/a;stats.shadows++;}}}
// 디딘 발마다: 발 모양을 따라 땅에 눕힌 작은 그늘. 발을 들수록 옅어진다. 돌려주는 값: 발 자리를 알고 있나
function feet(){if(player.hero!=='hwando'||player.hp<=0||player.disabled===true||player.visible===false)return false;// 뒤의 셋은 게임이 영웅을 그리지 않는 때(drawHero 와 같은 조건)
 const S=window.__STORYWORLD_HWANDO_MOTION_R1581__?.soles?.();if(!Array.isArray(S)||!S.every(s=>fin(s?.x)&&fin(s.y)&&fin(s.h)&&Math.hypot(s.x-player.x,s.y-player.y)<1.4))return false;
 ctx.scope({id:'r1582:foot',kind:'contact',groundAligned:true,x:player.x,y:player.y,alive:true},()=>{for(const s of S){const up=1-s.h/.13;if(!(up>.03))continue;const l=fin(s.l)?s.l:.12,w=.075,a=fin(s.yaw)?s.yaw:0,sn=Math.sin(a),cs=Math.cos(a);
  ctx.save();try{ctx.globalAlpha*=up;for(const [k,d] of FOOT){ctx.fillStyle='rgba(4,4,8,'+d+')';ctx.beginPath();ARC.forEach(([c,n],i)=>{const f=c*l*k,o=n*w*k,q=project(s.x+sn*f+cs*o,s.y+cs*f-sn*o);if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);});ctx.closePath();ctx.fill();}}finally{ctx.restore();}stats.feet++;}});return true;}
// 새 몸(R1600 슬레이어·서하·네온)이 서 있으면 그 묶음이 제 발밑을 스스로 돌본다(검은 원반을 걷고 제 그림자를 깐다). 여기서 땅 겹으로 돌려 놓으면 저쪽이 못 알아봐 원반이 남으므로 손대지 않는다.
//  같은 영웅을 배치·소환한 2D 몸(r720Ally)은 저쪽이 돌보지 않으니 여기서 한다
const kept=()=>player.r720Ally!==true&&G(()=>window.__STORYWORLD_HERO_R1600__.ownHero(player.hero),false)===true;
// 나중에 붙은 덧씌우기(R143 고리는 이 파일 뒤에 온다)까지 담으려고 load 때 한 번 더 감싼다 → 가장 바깥 것만 일한다
let deep=0;
function wrap(){if(typeof drawHero!=='function'||drawHero.__r1582)return;const base=drawHero;
 const w=function(...a){const list=!deep&&on&&typeof ctx==='object'&&ctx&&typeof ctx.scope==='function'&&Array.isArray(ctx.commands)&&!kept()?ctx.commands:null;if(!list)return base.apply(this,a);
  const start=list.length;let most=CORE;deep++;try{try{if(feet())most=SOFT;if(G(()=>window.__STORYWORLD_HERO_GROUND_R821__.active(),false))most=DEEP;}catch(e){fail(e);}return base.apply(this,a);}finally{deep--;if(list===ctx.commands)try{lay(list,start,most);stats.frames++;}catch(e){fail(e);}}};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}w.__r1582=true;drawHero=w;}
wrap();if(typeof addEventListener==='function')addEventListener('load',()=>{try{wrap();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_HERO_FEET_R1582__=Object.freeze({revision:REV,on:()=>on,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;},inspect:()=>({revision:REV,on,...stats,lastError})});
})();
