/* R1671 부별 전투 결과 구간 리듬 — 부(서사)마다 빛·빛의 박자·떠다니는 것·타격 결·처치 울림을, 구간마다 빛의 넓이·음량·카메라 거리를 바꾼다.
 * 사용자 2026-12-23 "각 부의 서사적 테마, 감정선, 갈등 고조가 대사/컷씬에만 머물지 않고 실제 전투 감각으로 이어지게",
 *                  "구간별(도입 → 전개/집결 → 문·쉼터 → 보스 결전장) 뚜렷한 대비와 리듬".
 *  · 값은 자료(region-score-r1670-data.js)에서 읽는다. 새 화면 층을 만들지 않는다: R123 어둠 층(가장자리·공기·횃불·불티)이 light() 를 읽어 색만 바꿔 칠한다.
 *  · 구간: 도입(빛 옅게, 음악 85%) → 길 → 집결 직전(빛이 좁아지고 80%) → 집결(짙게, 부별 106~112%, 카메라 3~5% 물러남) → 정리 뒤(빛이 열리고 부별 50~62%)
 *          → 보스 문 앞(빛이 문으로 기울고 45%, 카메라 3~5% 다가감) → 보스전(부의 기본값, 보스 연출은 건드리지 않음) → 출구(열리고 70%).
 *  · 갈등 고조: 같은 부 안에서 뒤 지역일수록 가장자리가 조금씩 조여들고 박자가 빨라진다.
 *  · 카메라는 거리만 바뀐다(기울지 않음, 혼자일 때만). 곡은 맵당 하나 그대로이고 음량만 바뀐다(R308 규칙).
 *  · 타격 결은 .85~1.15 배(R1553·R1560 이 읽음). 체력·피해·쿨다운은 건드리지 않는다.
 *  · 꿈(사몽·역행·미카엘라 장, R1677): 에피소드마다 타격 결·처치 울림·음량·카메라가 바뀐다(dream-score-r1677-data.js 의 feel). 구간은 꿈의 진행(처치·버티기)에서 읽고, 빛은 samong-mood-r123 이 이미 에피소드마다 다르게 하므로 건드리지 않는다.
 *  · 움직임 줄이기: 색만 남고 박자·움츠림·카메라가 멈춘다. 무한생존·탑·표에 없는 지역(맘몬의 금고)은 예전 그대로.
 *  끄기: 설정 '부별 빛과 구간 리듬', localStorage['storyworld.r1671.tone']='{"on":false}' (부분: light·music·camera·hit·space). 점검: window.__STORYWORLD_STORY_TONE_R1671__.inspect() */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_STORY_TONE_R1671__)return;
const REV='R1671-story-tone-1',KEY='storyworld.r1671.tone',DEF=Object.freeze({on:true,light:true,music:true,camera:true,hit:true,space:true});
const S=window.__STORYWORLD_REGION_SCORE_R1670__;let prefs={...DEF};try{const v=JSON.parse(localStorage.getItem(KEY)||'null');for(const k in DEF)if(typeof v?.[k]==='boolean')prefs[k]=v[k];}catch(_){}
const stats={ticks:0,segments:0,spaces:0,errors:0};let lastError=null,installed=false;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},on=k=>prefs.on&&prefs[k];
const reduced=()=>G(()=>!!settings.reducedMotion,false),solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';};
// ── 구간(순수) ── v={rest,phase,engaged,boss,cleared,walked,toGather,toDoor,since}
const WALK=10,HUSH=[10,12],GATE=[9,11],BREATH=3;// 도입 걸음, 집결 앞 칸(들어감·물러남), 보스 문 앞 칸, 정리 뒤 숨 돌리는 초
function segmentOf(v,prev){const intro=v.walked<WALK;if(v.rest)return'rest';switch(v.phase){
  case'route':return intro?'intro':v.toGather<=HUSH[prev==='hush'?1:0]?'hush':'road';
  case'rally':return'rally';
  case'door':case'doorStory':return v.since>=BREATH&&v.toDoor<=GATE[prev==='gate'?1:0]?'gate':'door';
  case'boss':return v.engaged?'boss':'gate';
  case'exit':case'exitStory':case'done':return'exit';}
 if(v.cleared)return'exit';if(v.engaged)return v.boss?'boss':'rally';return intro?'intro':'road';}
// 구간 → 가장자리 짙기, 빛의 넓이, 문으로 기울기, 음량, 카메라 거리
const SEG=Object.freeze({intro:{vig:.72,open:1.08,music:.85},road:{vig:1,open:1,music:1},hush:{vig:1.14,open:.78,music:.8},rally:{vig:1.24,open:.94,music:'rally',cam:'rally'},door:{vig:.6,open:1.26,music:'calm'},
 gate:{vig:1.08,open:.86,lean:1,music:.45,cam:'door'},boss:{vig:1,open:1,music:1},exit:{vig:.6,open:1.28,music:.7},rest:{vig:1,open:1.2,music:1}});
function target(seg,part,depth=.5){const s=SEG[seg]||SEG.road;return{vig:s.vig*(part.tone.vig??1)*(seg==='rest'?1:.94+.12*clamp(depth,0,1)),open:s.open,lean:s.lean||0,music:typeof s.music==='string'?part.music[s.music]:s.music,zoom:s.cam?part.cam[s.cam]:1};}
// ── 빛의 박자(순수) ── 1 안팎의 배율. 어두워지는 폭이 작고 초당 세 번을 넘지 않는다(광과민)
const bump=(u,c,w)=>{const d=Math.abs(u-c);return d<w?.5+.5*Math.cos(Math.PI*d/w):0;};
const BEATS={fire:t=>.92+.1*Math.sin(t*9.1)+.05*Math.sin(t*23.7),// 횃불(예전 흔들림)
 tube:(t,p)=>{const u=t%p;return u<.08||u>.2&&u<.27?.84:1;},// 형광등: 가끔 두 번 깜빡
 candle:(t,p)=>.97+.05*Math.sin(TAU*t/p)+.02*Math.sin(t*5.3),
 step:(t,p)=>[.9,1,.95][Math.floor(t/p)%3],// 톱니: 층층이 바뀜
 wave:(t,p)=>.96+.09*Math.sin(TAU*t/p),
 clock:(t,p)=>1-.12*Math.exp(-(t%p)*8),// 초침
 twosky:(t,p)=>.98+.05*Math.sin(TAU*t/p),
 signal:(t,p)=>{const u=t%p;return u<1.4?.95+.17*Math.sin(Math.PI*u/1.4):.95;},// 신호가 바뀌는 순간만 환해짐
 heart:(t,p)=>{const u=(t%p)/p;return .92+.17*bump(u,.12,.1)+.11*bump(u,.36,.1);}};
function pulse(kind,t,p){const f=BEATS[kind];if(!f||!fin(t)||!(p>0))return 1;const v=f(t,p);return fin(v)?clamp(v,.78,1.2):1;}
// ── 떠다니는 것 ── R123 불티 자리(화면 안 6~14점)에 부(와 마지막 꿈의 고비)마다 다른 것. rise 오름 · drift 떠돎 · blow 바람 · fall 떨어짐 · gather 한 점으로
const mote=(c,mode,v,a,len=0)=>({c,mode,v,a,len}),MOTES={guard:null,ward:mote('206,226,212','drift',.3,.34),sins:mote('255,196,118','rise',.55,.6),control:mote('206,214,232','fall',.75,.42,3),moon:mote('186,200,246','rise',.35,.5),
 sand:mote('236,198,116','blow',1.6,.6),castle:mote('226,214,196','fall',.4,.45),blue:mote('150,214,212','fall',4.2,.4,9),cult:mote('232,160,226','gather',.8,.62),'finale:trial':mote('226,208,186','fall',.3,.4),'finale:bond':mote('232,160,226','gather',.9,.6),'finale:mirror':mote('214,220,236','rise',.22,.42),rest:mote('255,210,146','rise',.35,.4),
 /* R1678 지붕 아래: 비 대신 먼지, 모래바람 대신 모래시계처럼 떨어지는 모래. 새빛호텔은 불이 났던 곳이라 재 */'blue:in':mote('188,204,200','drift',.3,.36),'sand:in':mote('236,198,116','fall',.9,.55),murder02:mote('186,180,174','fall',.6,.5)};
const roofed=r=>['in','cave'].includes(G(()=>window.__STORYWORLD_WEATHER_R450__.placeOf(r).kind,'')),moteKey=(id,r)=>!MOTES[id+':in']||!roofed(r)?id:MOTES[r.id]?r.id:id+':in';
function moteOf(m){if(!m)return null;const wrap=(e,w,h)=>{if(e.y<-12){e.y=h+10;e.x=Math.random()*w;}else if(e.y>h+12){e.y=-10;e.x=Math.random()*w;}if(e.x>w+12)e.x=-10;else if(e.x<-12)e.x=w+10;};
 return{c:m.c,len:m.len,alpha:(e,h)=>m.a*(m.mode==='gather'?clamp(e.r1671??1,0,1):.45+.55*Math.abs(Math.sin(e.w*.6))),
  move(e,dt,w,h){const v=e.v*m.v,s=Math.sin(e.w);if(m.mode==='rise'){e.y-=v*dt;e.x+=s*10*dt;}else if(m.mode==='drift'){e.y+=s*v*dt;e.x+=Math.cos(e.w*.7)*v*dt;}else if(m.mode==='blow'){e.x+=(v+18*s)*dt*2;e.y+=(6+10*s)*dt;}else if(m.mode==='fall'){e.y+=v*dt;e.x+=m.len?0:s*8*dt;}
   else{const dx=w*.5-e.x,dy=h*.5-e.y,d=Math.hypot(dx,dy)||1;e.x+=(dx/d*v-dy/d*v*.35)*dt;e.y+=(dy/d*v+dx/d*v*.35)*dt;e.r1671=clamp((d-h*.16)/(h*.2),0,1);if(d<h*.17){const a=Math.random()*TAU;e.x=w*.5+Math.cos(a)*w*.55;e.y=h*.5+Math.sin(a)*h*.6;}}/* 영웅 몸 앞에서는 사라진다 */
   wrap(e,w,h);}};}
// ── 처치 울림: 지연(초)·크기 셋, 저역통과(Hz) ──
const echo=(a,b,c,lp)=>({taps:[a,b,c],lp}),SPACE={guard:echo([.06,.32],[.13,.2],[.22,.11],1500)/* 예전 울림과 같은 값 */,ward:echo([.035,.34],[.07,.24],[.11,.15],2600),sins:echo([.09,.3],[.19,.22],[.32,.14],1300),control:echo([.045,.3],[.09,.26],[.135,.2],3400),moon:echo([.12,.26],[.25,.18],[.42,.12],950),
 sand:echo([.05,.2],[.1,.1],[.16,.05],1900),castle:echo([.12,.34],[.26,.24],[.43,.15],1700),blue:echo([.08,.26],[.17,.18],[.3,.11],760),cult:echo([.1,.34],[.2,.27],[.36,.12],1150),mirror:echo([.055,.36],[.11,.3],[.22,.2],4600)/* 유리에 부딪혀 밝게 되돌아온다 */,rest:null};
// ── 지금 상태 ──
const now={vig:1,open:1,lx:0,ly:0,music:1,zoom:1},cur={room:null,part:null,seg:null,rest:false,depth:.5,x0:0,y0:0,walked:0,phase:null,since:0,poll:0,door:null,gather:null,flinch:0,life:0};
const ORDER={};if(S)for(const [id,z] of Object.entries(S.zones))(ORDER[z.part]||=[]).push(id);
const depthOf=id=>{const l=S&&ORDER[S.zoneOf(id)?.part];return l?.length>1?l.indexOf(id)/(l.length-1):.5;};
/* 꿈의 결: 에피소드 하나에 한 벌(같은 객체여야 바뀐 것으로 보지 않는다) */
const dreams={},dreamPart=r=>{const P=window.__STORYWORLD_DREAM_PRESS_R1677__,D=window.__STORYWORLD_DREAM_SCORE_R1677__;if(!P||!D||!P.owns(r))return null;const c=D.chapterOf(r.samongR103.zone),f=D.episodes[c]?.feel;return f?dreams[c]||=Object.freeze({id:'dream:'+c,dream:true,space:f.space,hit:f.hit,music:f.music,cam:f.cam,tone:Object.freeze({vig:1})}):null;};
const partHere=()=>{const r=G(()=>room,null);if(!S||!prefs.on||!r||!r.id)return null;if(r.samongR103)return G(()=>dreamPart(r),null);if(r.id==='cult04'&&!r.survivalR600&&G(()=>layer,'')==='DREAM')return G(()=>window.__STORYWORLD_DREAM_SCORE_R1677__.finaleOf(r),null);/* 마지막 꿈: 시련·지배 연결·거울 */if(G(()=>layer,'')!=='STORY'||r.samongR103||r.survivalR600||r.towerR193||r.exploration?.samongR103||r.exploration?.samongR115)return null;return S.partOf(r.id);};
const R78=()=>window.__STORYWORLD_WORLD_COMBAT_R78__;
function enter(r,part){const fresh=r!==cur.room;cur.room=r;cur.part=part;cur.seg=null;cur.poll=0;cur.flinch=0;cur.door=cur.gather=null;if(fresh){cur.phase=null;cur.since=0;cur.walked=0;cur.x0=player?.x||0;cur.y0=player?.y||0;}/* 껐다 켜도 걸어온 길은 기억한다 */if(!part){sendSpace(null);return;}
 cur.mote=moteKey(part.id,r);cur.rest=part.id==='rest';cur.depth=depthOf(r.id);cur.life=player?.hp||0;const L=r.exploration,w=L?.worldWardR81;cur.gather=Array.isArray(w?.gatherBounds)?w.gatherBounds:w?.gatherAnchor?[w.gatherAnchor.x-4,w.gatherAnchor.y-4,w.gatherAnchor.x+4,w.gatherAnchor.y+4]:null;cur.door=L?.worldR74?.doors?.find(d=>d.id===L.bossDoorId)||null;sendSpace(on('space')?SPACE[part.space||part.id]:null);}
let sent;function sendSpace(s){if(sent===s)return;sent=s;stats.spaces++;try{window.__STORYWORLD_SFX_PUNCH_R1026__?.space?.(s);}catch(e){fail(e);}}
function poll(){const r=cur.room,p=player,c=R78(),phase=G(()=>c.controlled(r)?c.state(r)?.phase??null:null,null);if(phase!==cur.phase){cur.phase=phase;cur.since=0;}
 cur.walked=Math.max(cur.walked,Math.hypot(p.x-cur.x0,p.y-cur.y0));const g=cur.gather,toGather=g?Math.hypot(Math.max(g[0]-p.x,0,p.x-g[2]),Math.max(g[1]-p.y,0,p.y-g[3])):Infinity,toDoor=cur.door?Math.hypot(cur.door.x-p.x,cur.door.y-p.y):Infinity;
 const boss=!!r.engaged&&(r.enemies||[]).some(e=>(e.boss||e.persona)&&e.hp>0&&e.spawnState!=='hidden'&&e.spawnState!=='dead');
 if(cur.part.id.startsWith('finale:')){const s=String(r.encounterStage||''),seg=r.persona?.phase==='complete'?'exit':r.engaged||s==='active'?'boss':/Ready$/.test(s)?'gate':'road';if(seg!==cur.seg){cur.seg=seg;stats.segments++;}return;}
 if(cur.part.dream){const seg=boss?'boss':window.__STORYWORLD_DREAM_PRESS_R1677__.segment(r)||'road';if(seg!==cur.seg){cur.seg=seg;stats.segments++;}return;}
 const seg=segmentOf({rest:cur.rest,phase,engaged:!!r.engaged,boss,cleared:!!r.cleared,walked:cur.walked,toGather,toDoor,since:cur.since},cur.seg);if(seg!==cur.seg){cur.seg=seg;stats.segments++;}}
const TAU_LIGHT=.9,TAU_MUSIC=1.1,TAU_CAM=1.15;
const ease=(a,b,dt,tau,snap)=>{const v=a+(b-a)*(1-Math.exp(-dt/tau));return Math.abs(b-v)<snap?b:v;};
function step(dt){stats.ticks++;const r=G(()=>room,null),part=partHere();if(r!==cur.room||part!==cur.part)enter(r,part);
 if(!part||!player){const m=now.music;now.vig=now.open=now.zoom=1;now.lx=now.ly=0;now.music=ease(m,1,dt,TAU_MUSIC,.002);return;}
 cur.since+=dt;cur.poll-=dt;if(cur.poll<=0||!cur.seg){cur.poll=.2;poll();}
 const T=target(cur.seg,part,cur.depth);let lx=0,ly=0;if(T.lean&&cur.door&&typeof project==='function'){const a=project(player.x,player.y),b=project(cur.door.x,cur.door.y),d=Math.hypot(b.x-a.x,b.y-a.y);if(d>1){const k=Math.min(1,d/160);lx=(b.x-a.x)/d*14*k;ly=(b.y-a.y)/d*12*k;}}
 now.vig=ease(now.vig,T.vig,dt,TAU_LIGHT,.004);now.open=ease(now.open,T.open,dt,TAU_LIGHT,.004);now.lx=ease(now.lx,lx,dt,TAU_LIGHT,.3);now.ly=ease(now.ly,ly,dt,TAU_LIGHT,.3);now.music=ease(now.music,T.music,dt,TAU_MUSIC,.002);
 now.zoom=on('camera')&&solo()&&!reduced()?ease(now.zoom,T.zoom,dt,TAU_CAM,.0008):1;
 const hp=player.hp;if(hp<cur.life-1e-6&&hp>0)cur.flinch=1;cur.life=hp;cur.flinch=Math.max(0,cur.flinch-dt/.4);}
// ── R123 이 읽는 빛 ── 값은 거칠게 묶어(.03·2%) 열쇠가 바뀔 때만 다시 칠한다
/* R2077 첫 거점은 안전한 곳이고 돌이 푸른 새벽빛이다. 갈색 공기 겹과 색 빼기 필터가 PC 에서만 그 색을 지워 회색으로 보였다 → 공기는 옅게, 필터는 대비만 */
const HOME={hub:{air:.3,filter:' contrast(1.06)'}};
const q=(v,s)=>Math.round(v/s)*s,mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));let view=null,viewKey='';
function vignette(part,o,T,sh){const e=part.tone.edge,e2=part.tone.edge2,a=clamp(T.vig*o.vig,0,.7).toFixed(3),mid=mix([62,60,62],part.tone.air,.34).join(','),w=Math.round(80*o.open),h=Math.round(75*o.open),x=Math.round(50+o.lx),y=Math.round(48+o.ly);
 const round=c=>'radial-gradient(ellipse '+w+'% '+h+'% at '+x+'% '+y+'%,rgba('+mid+','+sh+') 0,rgba('+mid+','+sh+') 40%,rgba('+c+','+a+') 100%)';
 if(!e2)return round(e.join(','));const s=clamp(a*1.15,0,.7).toFixed(3),in1=Math.round(36*o.open);/* 두 하늘: 왼쪽과 오른쪽이 다른 색으로 가라앉는다 */
 return 'linear-gradient(90deg,rgba('+e.join(',')+','+s+') 0%,rgba('+e.join(',')+',0) '+in1+'%,rgba('+e2.join(',')+',0) '+(100-in1)+'%,rgba('+e2.join(',')+','+s+') 100%),'+round(mix(e,e2,.5).join(','));}
function light(){const part=cur.part;if(!part||part.dream||!on('light')||partHere()!==part)return null;const id=cur.room?.id,home=Object.prototype.hasOwnProperty.call(HOME,id)?HOME[id]:null,o={vig:q(now.vig,.03),open:q(now.open,.02),lx:q(now.lx,2),ly:q(now.ly,2)},key=cur.mote+':'+o.vig.toFixed(2)+':'+o.open.toFixed(2)+':'+o.lx+':'+o.ly+(home?':'+id:'');
 if(view&&viewKey===key)return view;viewKey=key;const period=part.pulse.period*(1.08-.16*cur.depth),k=part.tone.key,c1=k.join(','),c2=mix(k,part.tone.edge,.3).join(','),kind=part.pulse.kind,m=view?.moteKey===cur.mote?view.mote:moteOf(MOTES[cur.mote]);
 return view={id:part.id,moteKey:cur.mote,key,filter:home?home.filter:part.tone.filter,mote:m,css:(T,sh,soft)=>({rust:'rgba('+part.tone.air.join(',')+','+(T.rust*1.7*(soft?.6:1)*(home?home.air:1)).toFixed(3)+')',vig:vignette(part,o,T,sh)}),
  torch:t=>({f:reduced()?1:pulse(kind,t,period)*(1-.16*cur.flinch*cur.flinch),c1,c2}),
  beat:t=>reduced()?1:Math.round((1-(cur.seg==='rally'||cur.seg==='gate'?.9:.45)*Math.max(0,1-pulse(kind,t,period)))*50)/50};}// 집결·문 앞에서는 가장자리도 박자를 탄다
const ONE=Object.freeze({stop:1,push:1,shake:1,fade:1}),hit=()=>on('hit')&&cur.part&&partHere()===cur.part?cur.part.hit:ONE;
const bgmGain=()=>on('music')&&fin(now.music)?clamp(now.music,.3,1.25):1;
// ── 카메라 숨 ── 안쪽 카메라가 정한 확대값에만 곱한다(R217 시야 배율과 같은 방식: 돌리기 전에 원래 값으로 되돌려 쌓이지 않게)
let raw=null,shown=null;
function wrapCamera(base){return function(...a){if(raw!==null&&zoom===shown)zoom=raw;raw=null;const r=base.apply(this,a),k=now.zoom;if(k!==1&&fin(k)&&fin(zoom)&&zoom>0&&cur.part){raw=zoom;zoom=shown=raw*k;}return r;};}
// ── 설정 칸 ── 분위기 묶음(R123) 안의 상자 하나. 지역별 접근 방식(R1672)·길의 장치(R1674)도 addToggle 로 여기에 붙는다
const toggles=[];const addToggle=(id,label,get,put)=>{if(!toggles.some(t=>t.id===id))toggles.push({id,label,get,put});};
addToggle('tone','부마다 다른 빛·박자, 구간마다 다른 음량·카메라 거리',()=>prefs.on,v=>set({on:v}));
function settingsBox(){const host=document.getElementById('moodSettingsR123')?.querySelector('.settings');if(!host||document.getElementById('storyFeelR1671'))return;const box=document.createElement('div');box.id='storyFeelR1671';
 for(const t of toggles){const row=document.createElement('label');row.innerHTML='<input type="checkbox" data-r1671="'+t.id+'"'+(t.get()?' checked':'')+'> '+t.label;const i=row.querySelector('input');i.onchange=()=>t.put(i.checked);box.appendChild(row);}host.appendChild(box);}
function installSettings(){if(typeof showSettings!=='function')return;const b=showSettings;showSettings=function(...a){const r=b.apply(this,a);try{settingsBox();}catch(e){fail(e);}return r;};}
function install(){if(installed||typeof tick!=='function')return installed;installed=true;
 if(typeof cameraTick==='function'){const b=cameraTick,w=wrapCamera(b);for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}cameraTick=w;}
 const b=tick,w=function(dt,...a){const t0=G(()=>time,0),r=b.call(this,dt,...a);try{const d=G(()=>time,0)-t0;if(d>0||!G(()=>modal||loading,true))step(clamp(d>0?d:0,0,.1));}catch(e){fail(e);}return r;};
 for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}tick=w;installSettings();return true;}
if(typeof document==='undefined'||document.readyState==='complete')install();else addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
function set(v={}){if(typeof v==='boolean')v={on:v};for(const k in DEF)if(typeof v[k]==='boolean')prefs[k]=v[k];try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}cur.part=null;view=null;now.zoom=1;if(!on('music'))now.music=1;try{const D=window.__STORYWORLD_DARK_R123__;D?.set?.({});}catch(_){}return{...prefs};}
window.__STORYWORLD_STORY_TONE_R1671__=Object.freeze({revision:REV,set,light,hit,bgmGain,addToggle,installSettings,segment:()=>cur.part?cur.seg:null,install,pure:Object.freeze({segmentOf,target,pulse,vignette,moteOf,SEG,SPACE,MOTES}),
 inspect:()=>({revision:REV,prefs:{...prefs},installed,part:cur.part?.id||null,segment:cur.seg,depth:cur.depth,now:{...now},ticks:stats.ticks,segments:stats.segments,spaces:stats.spaces,errors:stats.errors,lastError})});
})();
