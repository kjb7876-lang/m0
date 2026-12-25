// R1561b 타격 먹 튐 (사용자 2026-12-22 14:26Z "이거 바탕으로 극한개선", 14:27Z "앞으로는 8.7점이상을 목표로해")
//  맞은 자리에 Dots 가 그린 6칸 먹 튐(assets/r1152/w-hit.webp, 페르소나 W 적중)을 영웅 고유색으로 한 번 튀긴다. 먹 줄기와 칸 사이 움직임은 원본 그대로,
//  붉은 심지만 색을 바꾼 시트다(scripts/r1561b-hit-splash.py → assets/r1561/hit-splash.webp). R1561 파편은 이 그림 둘레의 작은 부스러기로 남는다.
//  · 첫 칸은 점이라 건너뛰고 맞는 순간 바로 가장 센 칸이 보인다. 멈칫(R1553) 동안에도 게임 시간으로 흐른다.
//  · 때린 방향으로 돌려 몸을 빠져나가는 쪽에 치우쳐 놓는다. 강한 타격은 1.45배, 몸이 넓으면 그만큼 크게(2배 안).
//  · 같은 몹 .1초에 한 번, 동시에 6개까지. 투명도는 R1369 적중 규칙(.6 → .2). 페르소나는 이미 이 그림을 쓰므로 건너뛴다.
//  끄기: localStorage['storyworld.r1561b.splash']='{"on":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HIT_SPLASH_R1561B__)return;
const REV='R1561b-hit-splash-1',KEY='storyworld.r1561b.splash',SHEET='assets/r1561/hit-splash.webp',CELL=176,POOL=6,AXIS=.94/* 원본 심지가 기운 각도(오른쪽 위 54도) */;
const ENDS=[.06,.14,.22,.28,.33],SIZE=2.5,HEAVY=1.45;// 칸 1~5 가 끝나는 때(초), 크기 = 땅 칸 단위
const ROW={hwando:0,ego:0,slayer:1,michaela:1,neon:2,seoha:3,lauren:4,hunter:5,gunner:6};
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={spawned:0,drawn:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const pool=Array.from({length:POOL},()=>({on:false,at:0,x:0,y:0,ox:0,oy:0,rot:0,size:0,row:0})),last=new WeakMap();
const fx={type:'r1561bSplash',r720Shared:true,x:0,y:0,age:0,life:1,alpha:1},OWNER=Object.freeze({id:'r1561b:hit-splash',kind:'effect',sourcePath:SHEET,groundAligned:false});
let home=null,installed=false,loadedFor=null;
const load=()=>{if(typeof addImage==='function'&&!readyImage(SHEET))addImage(SHEET,'fx');};
// R1788: 배치 영웅(R720)이 때렸으면 그 영웅으로 가린다 — 배치 페르소나도 제 그림이 있고, 조종하는 쪽이 페르소나여도 배치 영웅의 먹 튐은 난다
const persona=(ally=window.__STORYWORLD_ACTING_ALLY_R720__)=>ally?ally==='persona':player.hero==='persona'||G(()=>window.__STORYWORLD_PERSONA_HERO_R1113__.formActive(),false)===true;
const frameAt=age=>{if(!(age>=0))return 0;for(let i=0;i<ENDS.length;i++)if(age<ENDS[i])return i+1;return 0;};
const alphaAt=age=>age<=.1?.6:Math.max(.2,.6-(age-.1)*2);
function hit(e,h){try{if(!on||!installed||!e||!h||!fin(e.x+e.y+h.dx+h.dy)||persona())return;const t=time,l=last.get(e);if(fin(l)&&t>=l&&t-l<.1)return;last.set(e,t);load();
 if(home!==room){for(const p of pool)p.on=false;home=room;}
 const p=pool.find(q=>!q.on);if(!p)return;const X=h.dx-h.dy,Y=(h.dx+h.dy)*.5,n=Math.hypot(X,Y)||1,vx=X/n,vy=Y/n;
 const k=G(()=>window.__STORYWORLD_HIT_IMPACT_R1553__.inspect().zoom,1)||1,unit=TILE*Math.max(.05,zoom)*k,q=project(e.x,e.y),foot=H*.52+(q.y-H*.52)*k,c=G(()=>window.__STORYWORLD_HIT_CENTER_R259__.centreOf(e),null);
 const lift=c&&fin(c.cy)?clamp((foot-c.cy)/unit,.3,2.4):.9,wide=c&&fin(c.w)?clamp(c.w/unit*.5,.3,1.1):.45;
 p.on=true;p.at=t;p.x=e.x;p.y=e.y;p.ox=vx*wide*.85;p.oy=-lift+vy*wide*.6;/* 몸 위에서는 R1369 가 옅게 하므로 빠져나가는 가장자리에 둔다 */p.rot=Math.atan2(vy,vx)+AXIS;p.size=SIZE*clamp(wide/.55,.85,1.38)*(h.heavy?HEAVY:1);p.ally=window.__STORYWORLD_ACTING_ALLY_R720__||null;p.row=ROW[p.ally||player.hero]??0;stats.spawned++;
 fx.x=e.x;fx.y=e.y;fx.age=0;if(!effects.includes(fx))effects.push(fx);}catch(err){fail(err);}}
function step(){if(loadedFor!==room){loadedFor=room;load();}/* 지역이 바뀌면 그림이 비워지므로 첫 타격 전에 다시 부른다 */let live=0;for(const p of pool){if(!p.on)continue;if(home!==room||!frameAt(time-p.at))p.on=false;else live++;}fx.age=live?0:9;if(live&&!effects.includes(fx))effects.push(fx);}
// 배치 영웅(R720)이 낸 튐은 그 영웅 이름으로 묶어 그린다
const allyOwner=new Map(),ownerFor=id=>{let o=allyOwner.get(id);if(!o)allyOwner.set(id,o=Object.freeze({...OWNER,r720Hero:id}));return o;};
function paintAll(){if(typeof ctx.scope!=='function')return paint();const ids=new Set();for(const p of pool)if(p.on)ids.add(p.ally||null);for(const id of ids)ctx.scope(id?ownerFor(id):OWNER,()=>paint(id));}
function paint(only){const im=readyImage(SHEET)?.image,g=ctx;if(!im||!g)return;const unit=TILE*zoom;
 for(const p of pool){if(!p.on||only!==undefined&&(p.ally||null)!==only)continue;const age=time-p.at,f=frameAt(age);if(!f)continue;const q=project(p.x,p.y),s=p.size*unit*(1+.25*Math.min(1,age/.2));
  g.save();g.globalAlpha=alphaAt(age);g.translate(q.x+p.ox*unit,q.y+p.oy*unit);g.rotate(p.rot);g.drawImage(im,f*CELL,p.row*CELL,CELL,CELL,-s/2,-s/2,s,s);g.restore();stats.drawn++;}}
function install(){if(installed||typeof tick!=='function'||typeof drawEffect!=='function')return installed;installed=true;load();
 const tb=tick,tw=function(...a){const r=tb.apply(this,a);try{step();}catch(e){fail(e);}return r;};for(const k of Object.keys(tb))try{tw[k]=tb[k];}catch(_){}tick=tw;
 const eb=drawEffect,ew=function(f,...a){if(f!==fx)return eb.call(this,f,...a);try{if(on&&home===room)paintAll();}catch(e){fail(e);}};
 for(const k of Object.keys(eb))try{ew[k]=eb[k];}catch(_){}drawEffect=ew;return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_HIT_SPLASH_R1561B__=Object.freeze({revision:REV,hit,set:v=>{on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on,installed,pool:pool.length,live:pool.filter(p=>p.on).length,stats:{...stats},lastError})});
})();
