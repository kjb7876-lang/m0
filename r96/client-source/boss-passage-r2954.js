// R2954 이야기가 끊기지 않는 길 — 사용자 2026-12-26 "발록처치후 병원넘어가는등 서사몇몇장면은 저런 보스연출과 마무리이후 자동으로 넘어가게 해줘 문으로 넘어가게 하는거 말고 서사에 맞는 특수한경우에만"
//  정본에서 쓰러짐·끌려감·깨어남으로 다음 장면이 바로 이어지는 열두 곳만(ROWS). 나머지는 예전처럼 문으로 간다.
//  보스 처치 장면이 끝나고 남은 일(소환진·곁일·인물의 부탁·떨어진 포인트)이 없으면 → 그 지역의 뒤 글이 저절로 열리고 → 글의 마지막 일이 화면에서 벌어진 뒤 → 다음 지역.
//  · 진행은 새로 만들지 않는다: 글·깬 기록·보상·저장은 문 앞에서 말을 걸었을 때와 같은 interact·travel 이 한다. 난이도는 고른 것을 이어 쓴다.
//  · 이동이 거절되면 검은 화면을 걷고 문 앞에 세운다(그 방에서는 다시 붙잡지 않는다).
//  · 화면은 멈춘 한 장을 휘게 하는 셰이더 한 겹(제 캔버스, 끝나면 버린다). 흔들림 줄이기·WebGL 없음이면 조용히 어두워진다.
//  · 혼자 하는 이야기만. 끄기: 설정 '이야기가 이어지는 곳은 자동으로 넘어가기' 또는 localStorage['storyworld.r2954.passage']='off'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_PASSAGE_R2954__)return;
const REV='R2954-boss-passage-1',KEY='storyworld.r2954.passage',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
// 구역 → 다음 구역, 화면, 길이(초), 까닭(정본 구절), p = [돌기, 떨어지기, 멀어지기, 빗줄기·물], 소리
const ROWS=Object.freeze({
 dist06:{to:'ep1a08',kind:'vortex',sec:4.2,why:'하늘 한가운데 검은 소용돌이가 생기더니'},
 ep1a09:{to:'ep1a09b',kind:'light',sec:3.4,why:'따뜻한 빛이 퍼지고, 천사가 나를 끌어안는 것 같은 감각'},
 ep1a09b:{to:'ep1a10',kind:'erase',sec:3.4,why:'그날의 기억마저 대부분 사라진 상태였다'},
 ep1a10:{to:'ep1a11',kind:'twist',sec:3.6,why:'병원 복도에 빛이 들어오며 풍경이 뒤틀렸고'},
 ep1b06:{to:'ep1b06b',kind:'wall',sec:3.6,why:'금속 벽이 양쪽으로 갈라지며 칼바람이'},
 ep1b07:{to:'ep1b08',kind:'flip',sec:3.8,why:'바닥이 위로 솟구치고 천장이 발밑으로 뒤집혔다'},
 ep1b09:{to:'restEp1b',kind:'beds',sec:4.4,why:'수천 개의 병상 침대가 내가 서 있는 쪽으로 밀려오고 있었다'},
 last301:{to:'last302',kind:'sea',sec:3.4,why:'차가운 바닷물이 내 몸을 덮친 뒤의 일은 기억나지 않았다'},
 last303:{to:'restLast3',kind:'crack',sec:4,why:'마을의 시간이 멈추고 있었다'},
 murder01:{to:'murder02',kind:'eyelid',sec:4,why:'더 오래 정신을 붙들고 있지는 못했다'},
 murder02:{to:'murder04',kind:'stair',sec:3,why:'어둠 속으로 추락하는 동안'},
 murder03:{to:'cult01',kind:'roof',sec:3.4,why:'중력에 붙들린 몸은 멈추지 않고 내려갔다'}});
const KINDS=['vortex','light','erase','twist','wall','flip','beds','sea','crack','eyelid','stair','roof'];
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=t=>{t=clamp(t);return t*t*(3-2*t);},curve=t=>ease((clamp(t)-.35)/.65);
const load=()=>{const v=G(()=>localStorage.getItem(KEY),null);return v==='off'?false:v==='on'?true:!G(()=>navigator.webdriver===true,false);};
let on=load(),installed=false,lastError=null;const stats={stories:0,passages:0,arrived:0,gaveUp:0,errors:0};const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);};
const P=()=>G(()=>player,null),R=()=>G(()=>room,null),calm=()=>G(()=>settings.reducedMotion===true,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false);
const busy=()=>G(()=>!!(modal||loading||storyScene),false),solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),null);return !m||m==='off';};
/* 영상·선화·보스 등장 장면이 떠 있는가(저마다의 상태로 본다) */
const CLIPS=['INTRO_VIDEO_R309','MAPS_PALACE_SLUM_R317','BETRAYAL_VIDEO_R368','POISON_CITY_VIDEO_R369','ROOT_GATE_VIDEO_R372','HWANDO_FALL_VIDEO_R617','BOSS_CINEMATIC_R568','LINEART_R880'],film=()=>CLIPS.some(k=>{const i=G(()=>window['__STORYWORLD_'+k+'__'].inspect(),null);return !!(i&&(i.open||i.active));});
/* 이야기의 그 방에서만. 무한생존·탑·되찾아온 방·영화 모드·함께하기에서는 원래대로 */
function here(){const r=R();return !!(on&&r&&G(()=>started,false)&&ROWS[r.id]&&r.id===G(()=>zone,'')&&r.layer==='STORY'&&!r.egoVisitId151&&!r.survivalR600&&solo()&&!G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false)
 &&!G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)&&!G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false)&&!G(()=>window.__STORYWORLD_EGO151__.inspect().isVisit===true,false));}
const phase=r=>G(()=>window.__STORYWORLD_WORLD_COMBAT_R78__.state(r).phase,null),done=r=>G(()=>completed(r.id,r.layer)===true,false),alive=e=>!!e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead';

// ── 언제 떠나나 ──
const WAIT=2.6,WAIT_SCENE=1.2,QUIET=9;/* 처치 장면(R2951)이 있던 방은 그 장면이 끝난 뒤 1.2초, 없는 방은 2.6초 */
const tried=new WeakSet();let S=null,ready=0,quiet=0,scened=false,watched=null;
/* 아직 이 방에 남은 일 */
function left(r){
 if((r.enemies||[]).some(e=>(e.boss||e.midboss||e.r251Circle)&&alive(e)))return'enemy';
 if(G(()=>window.__STORYWORLD_BOSS_SCENES_R2951__.ending(),false)){scened=true;return'scene';}
 if(r.id==='dist06'&&G(()=>window.__STORYWORLD_SUMMONING_R251__.inspect().on,false)&&!r.r251Spawned&&!P().r251Broken)return'circle';
 if(G(()=>window.__STORYWORLD_QUEST_GATE_R1093__.inspect().left,0)>0)return'quest';
 if(G(()=>{const n=window.__STORYWORLD_NPC_R790__.inspect();return n.zone===r.id&&!!n.gate;},false))return'npc';
 return null;}
/* 자아의 조각 알림이 떠 있는 동안은 가리지 않는다(길어도 9초) */
const card=()=>G(()=>document.getElementById('r2530Moment').classList.contains('on'),false);
function sweep(r){const p=P();let n=0;for(const d of r.passivePointDropsR64||[])if(d&&!(r.passivePointClaimsR64||[]).includes(d.id)){d.x=p.x;d.y=p.y;n++;}if(n)r.passivePointRevisionR64=(r.passivePointRevisionR64||0)+1;return n;}
const way=r=>{const x=G(()=>regionById[r.id].exits,{})||{};return Object.keys(x).find(d=>x[d]===ROWS[r.id].to)||null;};
const door=r=>G(()=>r.exploration.worldR74.doors.find(d=>d.id==='door-2'),null)||null;
/* 문 앞에서 말을 건 것과 똑같이 뒤 글을 연다. 영웅의 자리는 그 한 번의 호출 동안만 문 앞이다 */
function tell(r){const p=P(),d=door(r);if(!d)return false;const x=p.x,y=p.y;try{p.x=d.x;p.y=d.y;interact();}finally{p.x=x;p.y=y;}return phase(r)!=='exit';}
/* 아직 못 떠나는 까닭(없으면 null) */
function why(r){const p=P();if(!here())return'elsewhere';if(tried.has(r))return'tried';if(!p||!(p.hp>0))return'down';if(!way(r))return'no-way';
 if(sea(r)?!done(r):phase(r)!=='exit')return'phase';if(busy())return'panel';if(film())return'film';return sea(r)?null:left(r);}
const sea=r=>r.id==='last301'&&r.r75Falling===true;/* 기사에게 져서 떨어지는 이야기(R75): 뒤 글은 그쪽이 이미 보여 준다 */
function watch(dt){const r=R();if(r!==watched){watched=r;ready=quiet=0;scened=false;}
 const no=why(r);if(no){if(no!=='panel'&&no!=='film')ready=0;return;}
 ready+=dt;if(ready<(sea(r)?.3:scened?WAIT_SCENE:WAIT))return;if(card()&&(quiet+=dt)<QUIET)return;
 /* 떨어진 포인트를 발밑으로 모으면 원래 줍기가 다음 틱에 챙긴다 */
 const n=sweep(r);if(sea(r))start(r);else S={mode:'story',room:r,t:n?-.3:0,tries:0,shown:false};}
const give=()=>{if(S)tried.add(S.room);stats.gaveUp++;close();};

// ── 넘어가는 길 ──
let token=null;
/* 고른 난이도를 이어 쓴다: 길잡이가 넘어갈 때(R189)와 같은 자리에서, 이 길로 넘어갈 때만 */
function keepTier(){const g=window.__STORYWORLD_GUIDE_R77__;if(!g||g.__r2954||typeof g.takeNextNormal!=='function')return;const b=g.takeNextNormal;
 window.__STORYWORLD_GUIDE_R77__=Object.freeze({...g,__r2954:true,takeNextNormal(to,l,from){const t=token;if(t&&to===t.to&&l==='STORY'&&from===t.from){/* 길잡이가 다음 문을 여는 것과 똑같이 묻는다 → '길잡이 다음 지역 난이도'(R189)와 영화 모드의 '실화'(R376)가 그대로 이어진다 */const g0=guide;let r=null;try{guide=true;g.armNextNormal({kind:'portal',direction:t.dir,source:'r2954'},from,l);r=b.call(g,to,l,from);}catch(e){fail(e);}finally{guide=g0;}return ['easy','normal','hard','hell'].includes(r)?r:t.tier;}return b.call(g,to,l,from);}});}
/* 길잡이로 들어온 지역에는 room.difficultyR63 이 비어 있을 수 있다 → 지역마다 저장된 선택을 읽는다 */
const tierOf=r=>{const ok=v=>['easy','normal','hard','hell'].includes(v)?v:null;return ok(r?.difficultyR63)||ok(G(()=>window.__STORYWORLD_CAMPAIGN_R63R1__.mode(r.id,'STORY'),null))||'normal';};
function start(r){S={mode:'pull',room:r,t:0,row:ROWS[r.id],tries:0,next:0,at:null};stats.passages++;view=open(S.row);tune(S.row.kind);gate();}
function leave(){const r=S.room,d=way(r),p=P(),s=G(()=>window.__STORYWORLD_ROUTES_R72__.status(d),null),q=s?.point||door(r);if(q){p.x=q.x;p.y=q.y;p.nav=[];}
 G(()=>{keys.clear();});keepTier();if(!r.difficultyR63)G(()=>{r.difficultyR63=tierOf(r);});token={from:r.id,to:S.row.to,tier:tierOf(r),dir:d};S.tries++;S.going=true;const mine=S;
 let out;try{out=travel(d);}catch(e){fail(e);}Promise.resolve(out).catch(fail).then(()=>{mine.going=false;});}
function step(dt){
 if(!S)return watch(dt);const r=R();S.t+=dt;
 if(S.mode==='story'){if(r!==S.room||!on){S=null;return;}
  if(phase(r)==='done'&&done(r)){if(busy()||film()){S.t=0;return;}if(S.t>.25)start(r);return;}
  if(busy()){S.t=Math.min(S.t,0);S.shown=S.tries>0;return;}
  if(S.t<0)return;if(S.shown||S.tries>=3){if(S.t>2.5)give();return;}
  if(S.t>=S.tries*2){S.tries++;stats.stories++;tell(r);}return;}
 if(S.mode==='pull'){paint(clamp(S.t/length()),S.t);if(S.t>=length()){S.mode='dark';S.t=0;paint(1,S.t);}return;}
 if(S.mode==='dark'){if(r!==S.room){if(!G(()=>loading,false)){if(!r.difficultyR63)G(()=>window.__STORYWORLD_CAMPAIGN_R63R1__.reapplyRoom());stats.arrived++;S.mode='arrive';S.t=0;token=null;}return;}
  if(S.going||busy()){S.next=Math.max(S.next,S.t+.6);return;}if(S.t<S.next)return;if(S.tries>=5){give();return;}S.next=S.t+1.2;leave();return;}
 if(S.mode==='arrive'){const k=film()?1:S.t/.7;if(view?.root)view.root.style.opacity=String(1-ease(k));if(k>=1)close();}}
const length=()=>calm()?.9:S.row.sec;
function close(){S=null;token=null;ready=0;if(view){G(()=>view.root.remove());G(()=>view.gl.getExtension('WEBGL_lose_context').loseContext());view=null;}}

// ── 소리 ── (R2951 의 소리 상자를 그대로 쓴다)
function tune(k){const s=G(()=>window.__STORYWORLD_BOSS_SCENES_R2951__.kit,null);if(!s)return;G(()=>{if(k==='vortex'||k==='flip'){s.rumble(1.5,3.2);s.whoosh(1.1);}else if(k==='light'||k==='twist'||k==='erase'){s.chime(4,1);s.chime(7,.7);s.whoosh(.5);}else if(k==='wall'){s.clank(1);s.whoosh(1.5);}else if(k==='beds'){s.rumble(1.3,3.6);s.clank(.6);}else if(k==='crack'){s.clank(.8);s.rumble(.8,2.4);}else if(k==='eyelid')s.thump(1);else{s.whoosh(1.4);s.rumble(1,2);}});}

// ── 화면 ── 떠나는 순간의 화면 한 장을 받아 휜다
let view=null;const MODE={vortex:0,light:1,erase:2,wall:3,flip:4,stair:4,roof:4,sea:4,beds:5,crack:6,eyelid:7,twist:1};
const PAR={flip:[3.14159,.1,2.6,0],stair:[.5,.95,.35,1],roof:[-.22,1.5,.7,1],sea:[.16,.75,.2,2],twist:[1,0,0,0],light:[0,0,0,0]};
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D uT;uniform vec2 uC;uniform vec4 uP;uniform float uK,uM,uA,uS;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 tap(vec2 u){vec2 e=smoothstep(vec2(-.004),vec2(.02),u)*smoothstep(vec2(-.004),vec2(.02),1.-u);return texture2D(uT,clamp(u,0.,1.)).rgb*e.x*e.y;}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
/* 불빛의 흔들림: 1초에 두 번 넘게 바뀌지 않고 부드럽게 이어진다(빛에 예민한 사람) */
float slow(float n){float t=uS*2.;return mix(h2(vec2(floor(t),n)),h2(vec2(floor(t)+1.,n)),ss(.1,.9,fract(t)));}
void main(){vec2 A=vec2(uA,1.),p=(v-uC)*A;float k=uK,r=length(p);vec3 c=vec3(0.);
if(uM<.5){/* 검은 소용돌이: 방이 통째로 감겨 들어간다 */
 float q=k*k,lr=log(r+.03),R=mix(-.12,.13,ss(.08,.5,k))+ss(.6,1.,k)*1.7;
 for(int i=0;i<6;i++){float f=float(i)/5.,t=q*(5.2*exp(-r*1.7)+1.1)+f*q*.16;vec2 s=rot(p,t)*(1.+q*1.9+q*.13/(r+.16)+f*q*.05);c+=tap(uC+s/A)/6.;}
 float an=atan(p.y,p.x)+lr*2.3+uS*1.9;float n=fb(vec2(cos(an),sin(an))*1.9+lr*vec2(1.3,.5)+3.);
 c=mix(c,vec3(.022,.017,.026),ss(.4,.72,n)*ss(.05,.55,k)*.9);
 float N=26.,ca=an/6.28318*N,cr=lr*7.+uS*(2.+k*5.);vec2 id=vec2(mod(floor(ca),N),floor(cr)),f=fract(vec2(ca,cr))-.5;float hh=h2(id+7.);
 f=rot(f+(vec2(h2(id+1.),h2(id+2.))-.5)*.4,hh*6.28+uS*2.);float w=.1+hh*.16,st=step(.72,hh)*ss(w,w*.8,max(abs(f.x),abs(f.y)*1.4)+abs(f.x+f.y)*.35);
 c=mix(c,vec3(.17,.13,.12)*(.45+1.1*ss(-.1,.12,f.y+f.x*.5)),st*ss(.12,.4,k)*ss(R,R+.1,r));
 float ed=r-R+(n-.5)*.1;c+=vec3(1.,.36,.12)*exp(-abs(ed-.02)*26.)*ss(.1,.4,k)*(1.-ss(.55,.8,k))*.75*n*1.6;c*=ss(0.,.09,ed);}
else if(uM<1.5){/* 빛이 퍼진다(p.x=1 이면 풍경이 함께 뒤틀린다) */
 vec2 u=v;float tw=uP.x*k*sqrt(k);u.x+=sin(v.y*8.+uS*2.1)*.07*tw;u.y+=sin(v.x*6.-uS*1.7)*.05*tw;u=uC+rot((u-uC)*A,tw*.5*exp(-r*2.)*sin(uS*1.3))/A;
 for(int i=0;i<8;i++)c+=tap(mix(u,uC,float(i)/7.*k*.16))/8.;c=mix(c,pow(max(c,0.),vec3(.7))*1.1,uP.x*ss(0.,.14,k));/* 어두운 방에서도 뒤틀리는 풍경이 보이게 */
 float an=atan(p.y,p.x),n=fb(vec2(cos(an),sin(an))*3.4+uS*.12),ray=pow(n*1.25,2.2);vec3 L=mix(vec3(1.,.84,.56),vec3(.9,.95,1.),uP.x);
 float b=exp(-r*mix(8.,.5,ss(0.,.75,k)))*ss(0.,.6,k)*(.5+1.5*ray*ss(.02,.3,r)+k*.7);
 float col=uP.x*exp(-abs(p.x)*mix(16.,1.4,k))*k*.6;b+=col;c=c*(1.-uP.x*k*.2)+L*b*mix(1.25,.95,uP.x);c=mix(c,L,ss(.55,.8,k)*.92);c*=.8/max(.8,max(c.r,max(c.g,c.b)));/* 가장 밝은 순간도 여든 */c*=1.-ss(.8,1.,k);
 vec2 g=vec2(p.x*7.+sin(uS+v.y*4.)*.3,p.y*7.+uS*.6);vec2 gi=floor(g),gf=fract(g)-.5;float gh=h2(gi);c+=L*step(.8,gh)*exp(-dot(gf,gf)*90.)*ss(.05,.3,k)*(1.-ss(.75,.9,k))*.8;}
else if(uM<2.5){/* 기억이 가장자리부터 타들어 간다 */
 float d=fb(v*A*3.4+2.)*.62+fb(v*A*13.)*.12+(1.-ss(0.,1.05,r))*.55,th=mix(.02,1.32,k);c=tap(uC+(v-uC)*(1.-k*.05));float g=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(g)*vec3(1.02,.96,.86),ss(0.,.5,k));
 float e=d-th;c*=ss(-.02,.07,e)*.75+.25*ss(.0,.3,e);c+=vec3(1.,.62,.22)*exp(-abs(e)*58.)*ss(.02,.15,k)*(1.-ss(.85,1.,k))*(.5+fb(v*A*24.+uS)*.9);c*=ss(-.03,.0,e+.02);
 vec2 g2=v*A*18.+vec2(sin(uS+v.y*7.)*.5,-uS*2.2);vec2 gi=floor(g2),gf=fract(g2)-.5;float gh=h2(gi);c+=vec3(1.,.5,.16)*step(.93,gh)*exp(-dot(gf,gf)*70.)*ss(.1,.3,k)*(1.-ss(.8,1.,k));}
else if(uM<3.5){/* 금고 벽이 갈라지고 눈보라가 들이친다 */
 float g=pow(ss(.06,.72,k),1.6)*uA*.62,x=p.x+(fb(vec2(v.y*5.,1.))-.5)*.12+(fb(vec2(v.y*21.,4.))-.5)*.03,sd=x<0.?-1.:1.,e=abs(x)-g;vec2 u=v-vec2(sd*g/uA,0.);c=tap(u);
 float wind=fb(vec2(p.x*2.2-uS*1.7,p.y*7.+p.x*1.6+uS*.4)),sn=0.;for(int i=0;i<3;i++){float s=9.+float(i)*8.;vec2 q=rot(v*A,-.32)*vec2(s*.42,s)+vec2(uS*(7.+float(i)*3.),uS*2.+float(i)*5.);vec2 qi=floor(q),qf=fract(q)-.5;sn+=step(.7,h2(qi+float(i)*13.))*ss(.42,.0,length(qf*vec2(.8,2.4)));}
 vec3 st=mix(vec3(.36,.45,.56),vec3(.76,.83,.89),ss(.2,.85,wind+(1.-r)*.18));c*=1.-.8*exp(-max(e,0.)*9.)*ss(.03,.2,k);c+=vec3(.75,.88,1.)*exp(-max(e,0.)*24.)*ss(.05,.2,k)*.55;c=mix(c,st,ss(.012,-.012,e)*ss(.04,.12,k));
 c+=vec3(.9,.95,1.)*sn*ss(.1,.6,k)*(.25+.75*ss(.25,-.05,e))*.5;c=mix(c,vec3(.77,.83,.89),ss(.6,.82,k)*.85);c*=1.-ss(.82,1.,k);}
else if(uM<4.5){/* 떨어진다 */
 float q=k*k,z=1.+uP.z*q,a=uP.x*ss(.05,.85,k);for(int i=0;i<10;i++){float f=float(i)/9.-.5;vec2 s=rot(p*(z+f*q*.35*uP.z),a+f*q*.12*uP.x);s.y-=uP.y*q*1.15+f*q*.34*uP.y;c+=tap(uC+s/A)/10.;}
 c*=1.-.55*q;float st=0.;for(int i=0;i<3;i++){float s=26.+float(i)*22.;vec2 g=vec2((v.x-.5)*uA*s*(1.+(v.y-.5)*.25),v.y*(2.2+float(i))-uS*(1.+k*5.+float(i)));vec2 gi=floor(g),gf=fract(g);st+=step(.8,h2(gi+float(i)*9.))*ss(.5,.0,abs(gf.x-.5)*2.6)*ss(0.,.5,gf.y)*ss(1.,.6,gf.y)*(.5-float(i)*.12);}
 vec3 sc=uP.w>.5?vec3(.5,.6,.7):vec3(.62,.26,.2);c+=sc*st*ss(.12,.6,k)*(1.-ss(.8,1.,k))*.55;
 if(uP.w<.5){float n=fb(p*3.-vec2(0.,uS*.8));c=mix(c,vec3(.05,.006,.012),ss(.95,.2,r+n*.35)*0.+ss(.35,1.25,r+q*.9+n*.25)*ss(.1,.6,k)*.94);}
 if(uP.w>1.5){float wl=mix(-.25,1.35,pow(ss(.28,.92,k),1.4))+(fb(vec2(v.x*3.4+uS*.7,uS*.5))-.5)*.2+sin(v.x*9.+uS*2.3)*.015,e=wl-v.y,fo=fb(vec2(v.x*13.+uS*.6,v.y*26.-uS*1.5));vec3 w=mix(vec3(.035,.06,.075),vec3(.004,.007,.012),ss(0.,.55,e));w+=vec3(.2,.32,.36)*pow(fb(vec2(v.x*7.+fo,v.y*11.-uS)),4.)*exp(-max(e,0.)*4.)*2.2;c=mix(c,w,ss(0.,.012,e));c+=vec3(.78,.86,.86)*exp(-abs(e-.012)*42.)*ss(.3,.62,fo)*.9+vec3(.5,.6,.62)*ss(.6,.8,fo)*exp(-max(e,0.)*13.)*step(0.,e)*.5;}
 c*=1.-ss(.74,1.,k);}
else if(uM<5.5){/* 불이 꺼지고, 어둠에서 병상이 밀려온다 */
 float fl=slow(3.);c=tap(v)*mix(1.,.36+.24*fl,ss(.0,.12,k))*(1.-ss(.12,.3,k));float hy=.7+.02*sin(uS*9.)*k,trav=uS*1.6+pow(k,3.)*9.,vis=ss(.16,.36,k);vec3 b=vec3(0.);float hit=0.,zz=99.;
 /* 침대 줄: 화면 한 점에서 깊이 z 로 나아가며 매트리스 윗면·앞면·옆면·다리 가운데 가장 먼저 닿는 것을 찾는다 */
 float hh=hy-v.y;if(hh>.012){float s=hh/.62,x0=(v.x-.5)*uA*1.55,r0=floor((.29/s*1.9+trav)/2.7);
  for(int i=0;i<4;i++){float row=r0+float(i),z0=(row*2.7+.3-trav)/1.9,z1=(row*2.7+2.4-trav)/1.9,sh=(h2(vec2(row,5.))-.5)*.5+sin(uS*7.+row)*.02;if(z1<.02)continue;z0=max(z0,.02);
   /* 앞면(발치) */float X=x0*z0+sh,H=1.-s*z0,c0=floor(X/1.5+.5),lx=X-c0*1.5;
   if(H>.0&&H<.46&&abs(lx)<.5&&h2(vec2(c0,row))>.1&&z0<zz){float hem=.17+.09*fb(vec2(lx*3.+c0*7.,row))+.015*sin(lx*34.+row),m=step(hem,H),lg=step(.43,abs(lx)),rl=step(abs(H-.2),.018);if(m+lg+rl>.5){zz=z0;hit=1.;float ob=h2(vec2(c0,row));vec3 cl=vec3(.46,.5,.47)*(.62+.3*fb(vec2(lx*7.+ob*9.,H*3.))+.16*sin(lx*34.+row+H*3.)*ss(.46,.2,H))*(.6+.4*ss(.12,.44,H));if(ob>.72)cl=mix(cl,vec3(.2,.05,.042),ss(.38,.86,fb(vec2(lx*5.,H*4.)+ob*7.))*.6);b=m>.5?cl:vec3(.15,.175,.18);}}
   /* 윗면 */float zt=.54/s;if(zt>=z0&&zt<=z1&&zt<zz){float Xt=x0*zt+sh,ct=floor(Xt/1.5+.5),l=Xt-ct*1.5,fz=(zt*1.9+trav)-(row*2.7+1.35),ob=h2(vec2(ct,row));if(abs(l)<.5&&ob>.1){zz=zt;hit=1.;vec2 f=vec2(l,fz);float cr=fb(f*vec2(5.,3.)+ob*31.),fo=fb(vec2(l*3.+fz*1.5+ob*5.,fz*2.));vec3 t=vec3(.68,.72,.68)*(.66+.28*cr+.16*ss(.35,.7,fo));if(fz>.5&&abs(l)<.36&&fz<.98){float e=min(.36-abs(l),min(fz-.5,.98-fz));t=vec3(.86,.88,.83)*(.62+.45*ss(0.,.12,e))*(.85+.25*cr);}else if(ob>.72){float st=fb(f*2.1+ob*9.)*.8+cr*.2;t=mix(t,vec3(.36,.15,.12),ss(.34,.6,st)*.4);t=mix(t,vec3(.2,.05,.042),ss(.5,.85,st)*.62);};t*=.7+.3*ss(.5,.4,abs(l));b=t;}}
   /* 옆면: 가운데서 벗어난 침대는 안쪽 옆이 보인다 */for(int j=0;j<2;j++){float cx=c0+(x0>0.?float(j):-float(j)),zs=(cx*1.5+(x0>0.?-.5:.5)-sh)/(abs(x0)<.001?.001:x0),Hs=1.-s*zs;if(zs>z0&&zs<z1&&zs<zz&&Hs>0.&&Hs<.46&&h2(vec2(cx,row))>.1){float fz=(zs*1.9+trav)-(row*2.7+1.35),m=step(.17+.09*fb(vec2(fz*2.4+cx*5.,row))+.015*sin(fz*21.+cx),Hs),lg=step(.95,abs(fz)),rl=step(abs(Hs-.2),.018);if(m+lg+rl>.5){zz=zs;hit=1.;b=m>.5?vec3(.33,.37,.35)*(.62+.3*fb(vec2(fz*4.,Hs*3.))+.16*sin(fz*21.+cx+Hs*3.)*ss(.46,.2,Hs))*(.6+.4*ss(.12,.44,Hs)):vec3(.12,.14,.145);}}}
   /* 머리맡의 쇠 난간 */if(hit<.5&&z1>.02){float Xh=x0*z1+sh,ch=floor(Xh/1.5+.5),l=Xh-ch*1.5,Hh=1.-s*z1;if(abs(l)<.5&&Hh>.4&&Hh<.72&&h2(vec2(ch,row))>.1){float bar=max(step(.455,abs(l)),max(step(.67,Hh),step(abs(fract(l*4.+.5)-.5),.07)));if(bar>.5){zz=z1;hit=1.;b=vec3(.3,.34,.34)*(.65+.35*ss(.4,.72,Hh));}}}
   if(hit>.5)break;}}
 float lamp=.7+.3*slow(floor(zz*.35)+5.);b*=exp(-zz*.27)*1.35*(.5+.5*ss(.15,1.5,zz))*lamp*vec3(.86,1.,.93);if(hit<.5){float hh=hy-v.y;if(hh>.01){float z=.62/hh;b=vec3(.045,.055,.052)*exp(-z*.3)*(.6+.6*fb(vec2((v.x-.5)*z*6.,z*3.8+trav*2.)));}}
 c+=b*vis;c+=vec3(.75,.85,.8)*ss(.72,.9,k)*.35*fb(v*A*vec2(3.,9.)+uS*4.);c*=1.-ss(.84,.97,k);}
else if(uM<6.5){/* 시간이 멎고, 허공이 찢어져 검은 모래가 쏟아진다 */
 float w=pow(ss(.22,1.,k),2.1)*1.5+ss(.2,.26,k)*.004,y=v.y*7.,zg=(abs(fract(y*.5)-.5)-.25)*.16+(abs(fract(y*1.37+.3)-.5)-.25)*.07+(fb(vec2(y*3.,2.))-.5)*.06,x=p.x-zg+.04,reach=ss(0.,.34,k*1.0-abs(v.y-.62)*.42-.1),e=abs(x)-w*reach-(reach>.02?.0:-9.*0.);
 vec2 u=v-vec2((x<0.?-1.:1.)*w*reach*.5/uA,0.);c=tap(u);float g=dot(c,vec3(.3,.56,.14));c=mix(c,vec3(g)*vec3(.8,.9,1.02),ss(0.,.16,k));
 float gr=h2(floor(vec2(p.x*230.,p.y*230.+floor(uS*46.)*3.))),fl=fb(vec2(p.x*26.,p.y*3.+uS*5.));vec3 sd=vec3(.02,.02,.026)+vec3(.24,.25,.29)*step(.9,gr*.6+fl*.62)*.8;
 vec2 q=vec2(p.x*24.+floor(p.y*42.)*7.3,p.y*42.);float row=floor(q.y),cm=step(.94,h2(vec2(row,floor(uS*2.5))))*step(.4,h2(vec2(floor(q.x-uS*22.),row)))*ss(.22,.04,abs(fract(q.y)-.5));sd+=vec3(.3,.6,.62)*cm*.24*ss(0.,-.08,e);
 float in_=ss(.003,-.003,e)*step(.001,reach);c*=1.-.6*exp(-max(e,0.)*18.)*step(.001,reach);c+=vec3(.7,.86,.95)*exp(-abs(e)*150.)*step(.001,reach)*.8;c=mix(c,sd,in_);c*=1.-ss(.8,1.,k);}
else{/* 눈꺼풀이 감긴다 */
 float o=k<.3?mix(1.25,.3,ss(.04,.3,k)):k<.5?mix(.3,.72,ss(.3,.5,k)):mix(.72,-.12,ss(.5,.86,k)),b=.002+k*.02;for(int i=0;i<12;i++){float f=float(i);vec2 d=vec2(cos(f*2.4),sin(f*2.4))*sqrt(f/12.)*b;c+=tap(v+d/A+vec2(0.,(1.-min(o,1.))*.02))/12.;}
 float tl=ss(.38,.5,k);vec3 lt=mix(vec3(1.1,.42,.36),vec3(.42,1.02,.74),tl);c=mix(c,c*lt,ss(.05,.3,k)*.6);c*=1.-k*.35;float X=(v.x-.5)*2.,lid=o*(1.-X*X*.42)*.62,up=lid-(v.y-.5),dn=lid*.82+(v.y-.5);float m=min(up,dn);c*=ss(-.01,.1+k*.05,m);c+=vec3(.16,.03,.025)*exp(-abs(m)*30.)*.35*ss(.08,.2,k)*(1.-ss(.8,.9,k));}
gl_FragColor=vec4(c,1.);}`;
function shot(){const st=document.getElementById('stage'),b=st.getBoundingClientRect(),k=Math.min(1,1280/b.width),c=document.createElement('canvas');c.width=Math.max(2,Math.round(b.width*k));c.height=Math.max(2,Math.round(b.height*k));const g=c.getContext('2d');g.fillStyle='#050406';g.fillRect(0,0,c.width,c.height);
 /* 방금 그린 3D 화면은 같은 순간에만 읽힌다 → 한 번 더 그리고 바로 받는다 */G(()=>draw());
 for(const e of st.querySelectorAll('canvas')){if(e.id==='mini'||e.id==='combat-hud-r51'||e.id==='r1153-status-hud'||e.id==='r780Marks'||e.closest('#r2530Moment'))continue;const s=getComputedStyle(e),q=e.getBoundingClientRect(),par=e.parentElement===st?null:getComputedStyle(e.parentElement);if(s.display==='none'||s.visibility==='hidden'||!q.width||!e.width)continue;
  G(()=>{g.globalAlpha=clamp((+s.opacity)*(par?+par.opacity:1));const m=par&&par.mixBlendMode!=='normal'?par.mixBlendMode:s.mixBlendMode;g.globalCompositeOperation=m==='normal'||!m?'source-over':m;g.filter=s.filter||'none';g.drawImage(e,(q.left-b.left)*k,(q.top-b.top)*k,q.width*k,q.height*k);});}
 /* 화면 가장자리의 어둠(R114·R100·R123 은 캔버스가 아니라 상자라 함께 찍히지 않는다)을 비슷하게 얹어 밝기가 튀지 않게 한다 */
 G(()=>{g.filter='none';g.globalAlpha=1;g.globalCompositeOperation='source-over';const v=g.createRadialGradient(0,0,0,0,0,1);v.addColorStop(0,'rgba(4,3,8,.1)');v.addColorStop(.45,'rgba(4,3,8,.14)');v.addColorStop(1,'rgba(4,3,8,.72)');g.save();g.translate(c.width/2,c.height*.49);g.scale(c.width*.68,c.height*.68);g.fillStyle=v;g.fillRect(-1,-1,2,2);g.restore();});
 return{c,b};}
function open(row){const root=G(()=>document.createElement('div'),null);if(!root)return null;const w={root,row};root.id='r2954Passage';root.setAttribute('aria-hidden','true');root.style.cssText='position:fixed;inset:0;z-index:28;pointer-events:auto;background:rgba(3,2,4,0)';G(()=>document.body.appendChild(root));
 /* 이 화면이 떠 있는 동안에는 자막 칸(R1141)이 위에 겹치지 않는다 */G(()=>{const c=document.createElement('style');c.textContent='#r1141Narr{opacity:0!important;transition:opacity .25s}';root.appendChild(c);});
 if(calm())return w;
 try{const cv=document.createElement('canvas'),opt={alpha:false,antialias:false,depth:false};if(!cv.getContext('webgl',opt))return w;/* 그릴 수 없는 기기에서는 찍지도 않고 어두워지기만 한다 */const s=shot();cv.width=s.c.width;cv.height=s.c.height;cv.style.cssText=`position:absolute;left:${s.b.left}px;top:${s.b.top}px;width:${s.b.width}px;height:${s.b.height}px;opacity:0`;
  const gl=cv.getContext('webgl',opt);const sh=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error('R2954 '+gl.getShaderInfoLog(o));return o;};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('R2954 link '+gl.getProgramInfoLog(pr));gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,s.c);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  const u=n=>gl.getUniformLocation(pr,n),p=P(),q=G(()=>project(p.x,p.y),null),gm=document.getElementById('game'),m=MODE[row.kind],hero=q&&gm?[clamp(q.x/gm.clientWidth,.2,.8),clamp(1-(q.y-46)/gm.clientHeight,.2,.8)]:[.5,.5],C=m===0?[mix2(hero[0],.5),clamp(hero[1]+.16,.4,.72)]:m===5?[.5,.5]:hero,W=PAR[row.kind]||[0,0,0,0];
  gl.uniform1f(u('uM'),m);gl.uniform1f(u('uA'),cv.width/cv.height);gl.uniform2f(u('uC'),C[0],C[1]);gl.uniform4f(u('uP'),W[0],W[1],W[2],W[3]);Object.assign(w,{gl,cv,uK:u('uK'),uS:u('uS')});root.appendChild(cv);}catch(e){fail(e);}
 return w;}
const mix2=(a,b)=>(a+b)/2;
function paint(k,t){const w=view;if(!w?.root)return;const g=w.gl;w.root.style.background='rgba(3,2,4,'+(g?ease(k/.3):curve(k)).toFixed(3)+')';if(!g)return;w.cv.style.opacity=clamp(t/.22).toFixed(3);g.viewport(0,0,w.cv.width,w.cv.height);g.uniform1f(w.uK,k);g.uniform1f(w.uS,t);g.drawArrays(g.TRIANGLES,0,3);}

// ── 엔진에 잇기 ── 화면이 휘는 동안은 게임 시간이 멈춘다
let gated=null;function gate(){if(typeof tick!=='function'||tick===gated)return;const b=tick;const g=function(dt,...a){if(S?.mode==='pull'){try{step(dt);}catch(e){fail(e);give();}return;}return b.call(this,dt,...a);};for(const k of Object.keys(b))G(()=>{g[k]=b[k];});gated=g;tick=g;}
function install(){if(installed||typeof tick!=='function')return installed;installed=true;
 {const b=tick;const g=function(dt,...a){if(S?.mode==='pull')return;const out=b.call(this,dt,...a);try{step(Math.min(dt||0,.1));}catch(e){fail(e);if(S)give();}return out;};for(const k of Object.keys(b))G(()=>{g[k]=b[k];});tick=g;}
 /* 777 로 둘러보는 중에는 길잡이 자리를 거치지 않고 난이도 창이 뜬다 → 이 길로 넘어갈 때만 고른 난이도를 함께 건넨다 */
 if(typeof enterRegion==='function'){const b=enterRegion;const g=function(id,from,o,...a){const t=token;if(t&&id===t.to&&!o?.difficultyR63&&!o?.restore&&G(()=>window.__STORYWORLD_CHEAT777__.active()===true,false)&&G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on,false)!==true/* 영화 모드는 R376 이 스스로 고른다 */)o={...(o||{}),difficultyR63:t.tier};return b.call(this,id,from,o,...a);};for(const k of Object.keys(b))G(()=>{g[k]=b[k];});enterRegion=g;}
 if(typeof showSettings==='function'){const b=showSettings;showSettings=function(...a){const r=b.apply(this,a);G(()=>{const g=document.querySelector('#panel .settings')||document.querySelector('.settings');if(g&&!document.getElementById('r2954Set')){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.id='r2954Set';c.checked=on;c.onchange=()=>set(c.checked);l.appendChild(c);l.appendChild(document.createTextNode(' 이야기가 이어지는 곳은 자동으로 넘어가기'));g.appendChild(l);}});return r;};}
 return true;}
function set(v){on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on&&S&&S.mode==='story')S=null;return on;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_PASSAGE_R2954__=Object.freeze({revision:REV,pure:Object.freeze({ROWS,KINDS,curve}),set,install,left:()=>{const r=R();return r?left(r):null;},
 inspect:()=>({revision:REV,on,installed,mode:S?.mode||null,t:S?.t||0,ready,tries:S?.tries||0,why:G(()=>why(R()),'error'),gl:!!view?.gl,stats:{...stats},lastError}),
 /* 찍어 보기: 그 화면만 한 순간으로 */qa:(kind,k)=>{const row=Object.values(ROWS).find(r=>r.kind===kind);if(!row)return false;if(view&&view.row!==row)close();view=view||open(row);paint(k,.25+k*row.sec);if(k<0)close();return !!view?.gl;}});
})();
