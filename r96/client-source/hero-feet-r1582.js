// R1582 — 영웅의 두 발이 발밑 그림자에 가려지지 않게
//  · 원인: 엔진은 그림자를 '발밑(contact)' 겹으로 적어 몸 아래에 깔았다. R115 가 그림자 함수를 통째로 바꾸며 그 표시가 빠졌고, R1030·R1553 이 한 벌씩 더해
//    그림자 세 벌(가운데 어둠 92%)과 R143 위치 고리가 맨 앞 겹에 그려졌다 → 3D 영웅의 두 발이 검은 타원에 덮였다.
//  · 고침: drawHero 동안 적힌 발밑 그림자와 위치 고리만 땅에 눕힌 겹으로 돌린다(몸과 벽이 앞을 가린다). 겹친 어둠은 CORE 까지만.
//  · 환도 3D 몸은 디딘 발마다 작은 그늘을 더한다(발 자리: hwando-motion-r1581.js 의 soles()). 그때는 두 발 사이가 까만 구멍으로 보이지 않게 몸 그림자를 SOFT 까지만 둔다.
//  · 쓰러져 누운 환도(R1588): 본편은 체력 0 에서 발밑 그림자를 그리지 않아 몸이 떠 보였다 → 누운 몸 토막 둘레에 그늘을 고이게 한다(다른 새 3D 영웅의 hero-look-r1600 그늘과 같은 빛·진하기). 몸 토막의 자리: hwando-motion-r1581.js 의 lying()
//  · 흑백 마름모 바닥(R821 이 영웅이 묻히지 않게 그림자를 일부러 짙게 하는 곳)에서는 DEEP 까지 둔다.
//  · 위치·판정·저장·몹 그림자는 그대로다. 끄기: localStorage storyworld.r1582.heroFeet=off 또는 주소 ?feet82=0. 점검: window.__STORYWORLD_HERO_FEET_R1582__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_FEET_R1582__)return;
const REV='R1582-hero-feet-4',KEY='storyworld.r1582.heroFeet',CORE=.6,SOFT=.42,DEEP=.75,DARK=/^rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/,RING=/^#c4e3db$/i;
const FOOT=[[1.45,.13],[1.2,.15],[.95,.2]],ARC=Array.from({length:18},(_,i)=>[Math.cos(i*Math.PI/9),Math.sin(i*Math.PI/9)]);// 발 그늘 세 겹 [크기, 어둠]
const stats={frames:0,shadows:0,rings:0,feet:0,pools:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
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
// ── 누운 몸의 그늘 ── 토막마다 [ax,ay,bx,by,굵기,번짐](모델 m)인 막대들을 한 덩어리로 보고, 바깥에서 안으로 STEPS 겹을 쌓아 부드러운 그늘을 만든다(겹치는 토막이 두 번 어두워지지 않게 겹마다 테두리 하나)
const SUN=[.2828,-.4243]/* 높이 1m 가 드리우는 그림자의 길이: hero-look-r1600 의 LIGHT */,LIE=.60,STAND=.42,BLADE=.45,STEPS=8,SPOKES=Array.from({length:72},(_,i)=>[Math.cos(i*Math.PI/36),Math.sin(i*Math.PI/36)]);
const unsmooth=y=>.5-Math.sin(Math.asin(1-2*y)/3),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// 뼈 토막 하나의 그늘: 땅에 가까울수록 빛 반대쪽으로 밀리지 않고 둘레에 고르게 고인다
function rod([ax,ah,ay,bx,bh,by,r],lie){const ha=Math.max(0,ah),hb=Math.max(0,bh),c=lie*clamp(1-Math.min(ha,hb)/.40,0,1),u=1-.82*c;return [ax+SUN[0]*ha*u,ay+SUN[1]*ha*u,bx+SUN[0]*hb*u,by+SUN[1]*hb*u,r*(1+.7*c),.035+.055*(ha+hb)+.78*r*c];}
function blot(rods,x,y,k,dark){if(!(dark>.01))return;const dots=[];for(const [ax,ay,bx,by,r,soft] of rods){const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/.07));for(let i=0;i<=n;i++)dots.push([ax+(bx-ax)*i/n-x,ay+(by-ay)*i/n-y,r,soft]);}
 for(let j=0;j<STEPS;j++){const e=2*unsmooth(1-(j+.5)/STEPS)-1;ctx.fillStyle='rgba(4,4,8,'+(1-(1-dark*(j+1)/STEPS)/(1-dark*j/STEPS)).toFixed(4)+')';ctx.beginPath();
  SPOKES.forEach(([c,s],i)=>{let far=.01;for(const [px,py,r,soft] of dots){const R=r+soft*e;if(R<=0)continue;const b=px*c+py*s,d=R*R-px*px-py*py+b*b;if(d>0)far=Math.max(far,b+Math.sqrt(d));}const q=project((x+c*far)*k,(y+s*far)*k);if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);});ctx.closePath();ctx.fill();}}
// 돌려주는 값: 누운 정도(0 = 서 있음), 자리를 모르면 null
function pool(){const L=window.__STORYWORLD_HWANDO_MOTION_R1581__?.lying?.();if(!L||!Array.isArray(L.rods)||!L.rods.length||!fin(L.lie)||!(L.k>0)||!L.rods.every(r=>Array.isArray(r)&&r.length===7&&r.every(fin)))return null;
 const p=L.rods[0].slice(0,3),c=L.rods[0].slice(3,6)/* 첫 토막 = 골반에서 가슴 */,x=(p[0]+c[0])/2,y=(p[2]+c[2])/2;if(!(Math.hypot(x*L.k-player.x,y*L.k-player.y)<2.4))return null;
 ctx.scope({id:'r1582:body',kind:'contact',groundAligned:true,x:player.x,y:player.y,alive:true},()=>{const lie=L.lie;
  if(!(player.hp>0)&&Array.isArray(L.root)&&L.root.every(fin))/* 아직 무너지기 전의 둥근 발밑 그림자(살아 있을 때는 게임이 그린다) */blot([[...L.root,...L.root,.22,.15]],...L.root,L.k,STAND*(1-lie));
  blot(L.rods.map(r=>rod(r,lie)),x,y,L.k,LIE*lie);const b=L.blade;if(Array.isArray(b)&&b.length===7&&b.every(fin)){const s=rod(b,0);blot([s],(s[0]+s[2])/2,(s[1]+s[3])/2,L.k,BLADE*lie);}stats.pools++;});return L.lie;}
// 디딘 발마다: 발 모양을 따라 땅에 눕힌 작은 그늘. 발을 들수록 옅어진다. 돌려주는 값: 몸 그림자를 얼마까지 둘까(누운 만큼 0 으로), 발 자리를 모르면 null
function feet(){if(player.hero!=='hwando'||player.r720Ally===true||player.disabled===true||player.visible===false)return null;// 배치·소환한 환도는 2D 몸이라 두 발 자리를 모른다(곁에 선 조종 영웅의 그늘을 한 벌 더 깔았다). 뒤의 둘은 게임이 영웅을 그리지 않는 때(drawHero 와 같은 조건)
 const lie=pool(),dead=!(player.hp>0);if(dead&&lie===null)return null;const S=window.__STORYWORLD_HWANDO_MOTION_R1581__?.soles?.();if(!Array.isArray(S)||!S.every(s=>fin(s?.x)&&fin(s.y)&&fin(s.h)&&Math.hypot(s.x-player.x,s.y-player.y)<1.4))return null;
 ctx.scope({id:'r1582:foot',kind:'contact',groundAligned:true,x:player.x,y:player.y,alive:true},()=>{for(const s of S){const up=(1-s.h/.13)*(1-(lie||0));if(!(up>.03))continue;const l=fin(s.l)?s.l:.12,w=.075,a=fin(s.yaw)?s.yaw:0,sn=Math.sin(a),cs=Math.cos(a);
  ctx.save();try{ctx.globalAlpha*=up;for(const [k,d] of FOOT){ctx.fillStyle='rgba(4,4,8,'+d+')';ctx.beginPath();ARC.forEach(([c,n],i)=>{const f=c*l*k,o=n*w*k,q=project(s.x+sn*f+cs*o,s.y+cs*f-sn*o);if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);});ctx.closePath();ctx.fill();}}finally{ctx.restore();}stats.feet++;}});return SOFT*(1-(lie||0));}
// 새 몸(R1600 슬레이어·서하·네온)이 서 있으면 그 묶음이 제 발밑을 스스로 돌본다(검은 원반을 걷고 제 그림자를 깐다). 여기서 땅 겹으로 돌려 놓으면 저쪽이 못 알아봐 원반이 남으므로 손대지 않는다.
//  같은 영웅을 배치·소환한 2D 몸(r720Ally)은 저쪽이 돌보지 않으니 여기서 한다
const kept=()=>player.r720Ally!==true&&G(()=>window.__STORYWORLD_HERO_R1600__.ownHero(player.hero),false)===true;
// 나중에 붙은 덧씌우기(R143 고리는 이 파일 뒤에 온다)까지 담으려고 load 때 한 번 더 감싼다 → 가장 바깥 것만 일한다
let deep=0;
function wrap(){if(typeof drawHero!=='function'||drawHero.__r1582)return;const base=drawHero;
 const w=function(...a){const list=!deep&&on&&typeof ctx==='object'&&ctx&&typeof ctx.scope==='function'&&Array.isArray(ctx.commands)&&!kept()?ctx.commands:null;if(!list)return base.apply(this,a);
  const start=list.length;let most=CORE;deep++;try{try{const m=feet();if(m!==null)most=m;if(G(()=>window.__STORYWORLD_HERO_GROUND_R821__.active(),false))most=DEEP;}catch(e){fail(e);}return base.apply(this,a);}finally{deep--;if(list===ctx.commands)try{lay(list,start,most);stats.frames++;}catch(e){fail(e);}}};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}w.__r1582=true;drawHero=w;}
wrap();if(typeof addEventListener==='function')addEventListener('load',()=>{try{wrap();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_HERO_FEET_R1582__=Object.freeze({revision:REV,on:()=>on,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;},inspect:()=>({revision:REV,on,...stats,lastError})});
})();
