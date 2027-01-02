// R1640 스토리 보스 기믹 — 사용자 2026-12-23 "간단한 보스별기믹들도 서사에맞게 넣어줘" · "기믹등은길찾기 화살표로방향성은알수있고 단순하게"
//  보스 하나에 기믹 하나, 동작은 셋뿐이다: 베기(다가가 벤다) · 밟기(그 자리를 밟는다) · 서기(그 자리에 잠깐 선다). 어느 보스가 무엇인지는 boss-gimmick-data-r1640.js 표가 정한다.
//  · 언제: 보스 체력 65% 와 30%(또는 광폭화)에서 한 번씩. 물건이 보스 곁 빈 바닥에 솟고 길찾기 화살표(gimmick-nav-r1670)가 그 자리를 가리킨다.
//  · 풀면: 보스가 3초 동안 멈춰 빈틈을 보이고, 그동안 받는 피해가 1.25배다. 화살표는 원래 목표로 돌아간다.
//  · 못 풀면: R2510(gimmick-must-r2510.js)이 정한다. 물건이 있는 동안 보스가 단단하고, 시간이 지날 때마다 벌이 오며, 보통 난이도부터는 풀 때까지 남는다(쉬움·영화 모드는 12초 뒤 사라지고 20초 뒤 다시).
//  · 패링·저스트 회피: 기믹이 나와 있으면 한 칸 나아가고, 없으면 보스가 .8초 비틀거린다(6초에 한 번). 저스트 회피에도 반격 기회가 붙는다.
//  · 새 키 없음. 물건이 2.3칸 안이면 칼이 적보다 물건을 먼저 겨눈다(원거리 영웅은 4.5칸, 더 가까운 적이 없을 때). 곁에서 쓴 스킬은 두 번 벤 것으로 친다.
//  · 길잡이(영화 모드 포함)는 화살표 창구가 데려가 스스로 푼다. 갈 수 없으면 풀린 것으로 치고 넘어간다 → 진행이 막히지 않는다.
//  · 사몽·역행·엔딩(R1643): 대면 구역은 둘레의 단계 표식(R115 진술·매듭…)이 그대로 물건이 된다. 베거나 곁에 서면 그 단계가 넘어가고(C 키도 그대로), 정본 글은 R115 가 보여 준다. 시간 제한 없음.
//  · 하지 않는 곳: 협동(시간과 적 상태를 방장이 쥔다)·무한생존·무한의 탑·표에 없는 사몽 방·EGO 재방문. 보스 체력·피해·재사용 시간 값은 그대로다.
//  · 다른 파일이 읽는 표시: e.r1640Open(이 시각까지 멈춤) · e.r1640Quiet(이 시각까지 큰 스킬을 새로 쓰지 않음 — 물건이 나온 뒤 5초와 빈틈 동안).
//  끄기: localStorage['storyworld.r1640.gimmick']='{"on":false}'. 점검: window.__STORYWORLD_BOSS_GIMMICK_R1640__.inspect()
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_GIMMICK_R1640__)return;
const REV='R2510-boss-gimmick-4',KEY='storyworld.r1640.gimmick',OWNER='boss-gimmick-r1640';
const RULE=Object.freeze({delay:.6,life:12,retry:20,tries:4,skip:4,skips:15,hold:3,mul:1.25,quiet:5,
 look:3,reach:12,near:2.3,far:4.5,sight:12,skill:2,shot:14,mark:2,after:.7,uses:3,rest:10,dim:.5,crowd:7,pack:16,shotCap:.35,aim:1.2,step:.9,stand:1.2,standR:1.2,decay:.5,cover:.12,parryStand:.6,
 stagger:.8,staggerGap:6,counter:2,blink:.38,just:.25,emerge:.5,leave:.8,fade:.5,fps:8});
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={started:0,hits:0,solved:0,missed:0,forced:0,skipped:0,staggers:0,draws:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const T=()=>G(()=>fin(time)?time:0,0),DATA=()=>window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__,NAV=()=>window.__STORYWORLD_GIMMICK_NAV_R1670__,SYNC=()=>window.__STORYWORLD_HIT_SYNC_R1552__,MUST=()=>window.__STORYWORLD_GIMMICK_MUST_R2510__;
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),null);return !m||m==='off';},calm=()=>G(()=>settings.reducedMotion===true,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false);
const cinema=()=>G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false),waiting=()=>G(()=>!!(modal||loading||typeof storyScene!=='undefined'&&storyScene),false)||/* 보스의 시험(R4523)이 나온 동안에는 물건을 내지 않는다 */G(()=>window.__STORYWORLD_BOSS_TRIAL_R4523__.busy(),false)===true;
const alive=e=>!!e&&e.hp>0&&!e.deadRecorded&&(!e.spawnState||e.spawnState==='active');
function allowed(){const r=G(()=>room,null);return !!(prefs.on&&DATA()&&G(()=>started,false)&&r&&(r.layer==='STORY'||DATA().rowOf(r)?.dream)&&!r.egoVisitId151&&!r.survivalR600&&solo()&&!G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)&&!G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false));}
const heard=[];function emit(type,d){for(const f of heard)try{f({type,...d});}catch(e){fail(e);}}
// ── 싸움 기록 ── act = 지금 기믹, gone = 부서지거나 옅어지는 중인 물건, holds = 멈춘 보스
let act=null,todo=null,lastT=-1,book=new WeakMap();const gone=[],holds=new Map(),shots=[];
const rec=e=>{let b=book.get(e);if(!b)book.set(e,b={fired:0,wait:0,tries:0,skips:0,next:0});return b;};
function strip(list){for(const s of list){if(s.mark&&!s.used){delete s.prop.r1640;continue;}/* 아직 넘어가지 않은 대면 표식은 원래 모습으로 돌려놓을 뿐 지우지 않는다 */const a=s.room.props,i=a?a.indexOf(s.prop):-1;if(i>=0)a.splice(i,1);}}
function drop(){const a=act;act=null;todo=null;aim=null;shots.length=0;NAV()?.clear?.(OWNER);if(a)strip(a.spots);strip(gone.splice(0));}
function forget(){drop();G(()=>MUST().forget(),null);undress(G(()=>room,null));book=new WeakMap();holds.clear();for(const e of G(()=>room.enemies,[])||[])if(e){if(e.r1640Open)e.r1640Open=0;if(e.r1640Quiet)e.r1640Quiet=0;}}
function sweep(t){for(let i=gone.length-1;i>=0;i--)if(t>=gone[i].end){strip([gone[i]]);gone.splice(i,1);}}
// ── 그림 ──
const asked=new Map();
function ask(p){try{const r=typeof readyImage==='function'?readyImage(p):null;if(r?.image)return r.image;const n=G(()=>performance.now(),0);if(n-(asked.get(p)??-1e9)>1500){asked.set(p,n);if(typeof ensureImages==='function')Promise.resolve(ensureImages([p])).catch(()=>{});else if(typeof addImage==='function')addImage(p,'R1640 보스 기믹');}}catch(e){fail(e);}return null;}
const artOf=row=>row&&row.art?DATA().ART?.[row.art]||null:null;
function preload(row){ask(artOf(row).path);const tie=G(()=>MUST().pathOf(room),null);if(tie)ask(tie);if(row.verb!=='cut'&&DATA().ART.pool)ask(DATA().ART.pool.path);}
// ── 자리 ── 영웅 둘레에서 보스·문·제단·소품과 떨어진 빈 바닥을 고른다. 화면 안, 걸어갈 수 있는 곳 먼저. 두 번째부터는 서로 떨어뜨린다.
const off=row=>artOf(row)?.off||[0,0];
/* R1655: 새로 꾸민 맵(사몽 R1620·본편 R1740)의 조형물은 room.props 가 아니라 제 목록에 있다. 천장에 매달린 것(up)은 자리를 막지 않는다 */
const SETS=['__STORYWORLD_SAMONG_SET_R1620__','__STORYWORLD_STORY_SET_R1740__'];
/* 화면 위에 떠 있는 것들(보스 체력 막대·단추·길잡이·체력 상자)의 자리를 그림 좌표로. 휴대폰은 화면이 낮아 물건과 이름이 그 뒤로 들어가기 쉽다. 크기를 재는 일은 1초에 한 번 */
const PANELS=['bossbar','mobileMapR74','navCompassR100','touchActionsR100','mobileSettingsR63','heroCard'];let panels=[],panelsAt=-1e9;
const boxes=els=>G(()=>{const g=document.getElementById('stage'),b=g&&g.getBoundingClientRect();if(!b||!(b.width>0&&b.height>0))return [];const kx=W/b.width,ky=H/b.height;
  return els.map(el=>el?.getBoundingClientRect()).filter(r=>r&&r.width>0&&r.height>0&&r.bottom>b.top&&r.top<b.bottom).map(r=>[(r.left-b.left)*kx,(r.top-b.top)*ky,(r.right-b.left)*kx,(r.bottom-b.top)*ky]);},[]);
function screen(){const n=G(()=>performance.now(),0);if(n-panelsAt<1000&&n>=panelsAt)return panels;panelsAt=n;return panels=boxes(PANELS.map(id=>G(()=>document.getElementById(id),null)));}
const covered=(l,t,r,b)=>screen().some(q=>l<q[2]+4&&r>q[0]-4&&t<q[3]+4&&b>q[1]-4);
/* 층 이름이 크게 떠 있는 3.6초 동안 그 자리에 놓인 물건 이름은 쉰다. 둘이 겹치면 둘 다 읽기 어렵다 */
let title=null,titleAt=-1e9;
/* R2510: 휴대폰에서는 체력 줄 아래 안내가 물건 이름까지 말하므로, 겹치는 물건 이름은 쉰다 */let chipAt=-1e9,chip=null;function chipped(x,y,w,k){const m=G(()=>MUST().sign(),null);if(m){/* 벌 글자가 떠 있는 1.8초 동안 보스 머리 둘레의 물건 이름은 비켜 선다 */const q=project(m.e.x,m.e.y);if(Math.abs(x-q.x)<w/2+100*k&&y<q.y&&y>q.y-TILE*5.5*zoom)return true;}const el=G(()=>document.getElementById('r2510Must'),null);if(!el){chipAt=-1e9;return false;}const n=G(()=>performance.now(),0);if(!(n-chipAt<500&&n>=chipAt)){chipAt=n;chip=boxes([el])[0]||null;}return !!chip&&x-w/2<chip[2]&&x+w/2>chip[0]&&y-13*k<chip[3]+3&&y+4*k>chip[1];}
function titled(x,y,w,k){const el=G(()=>document.getElementById('moodBannerR123'),null);if(!el||el.style?.opacity!=='1'){titleAt=-1e9;return false;}const n=G(()=>performance.now(),0);if(!(n-titleAt<500&&n>=titleAt)){titleAt=n;title=boxes([el])[0]||null;}return !!title&&x-w/2<title[2]&&x+w/2>title[0]&&y-13*k<title[3]&&y+9*k>title[1];}
/* 글자 한 줄(가운데 x, 밑줄 y, 너비 w)이 위쪽 막대 뒤로 들어가면 막대 바로 아래로 내린다 */
/* R2464: 재해 이름이 크게 떠 있는 동안에는 그 글자도 막대로 친다 */let doom=null,doomAt=-1e9;
function doomBox(){const el=G(()=>document.getElementById('r1468Banner'),null);if(!el||!(+el.style?.opacity>0)){doomAt=-1e9;return [];}const n=G(()=>performance.now(),0);if(!(n-doomAt<500&&n>=doomAt)){doomAt=n;doom=boxes([el]);}return doom;}
function under(x,y,w,k){for(const q of [...screen(),...doomBox()])if(q[1]<H*.2&&q[2]-q[0]>W*.25&&x-w/2<q[2]&&x+w/2>q[0]&&y-13*k<q[3]+10)y=q[3]+10+13*k;return y;}
function place(row,e){const p=player,r=room,st=row.verb==='stand',[ox,oy]=off(row),need=row.n,minBoss=st?3:2.2,space=need>3?1.9:2.6,list=[];
 const keep=[r.objective,r.altar,...(r.exploration?.worldR74?.doors||[])].filter(q=>q&&fin(q.x)&&fin(q.y)),things=(r.props||[]).filter(q=>q&&!q.r1640&&q.visible!==false&&!q.terrainWall&&!q.r303Hide&&(q.solid||q.height>40)&&fin(q.x)&&fin(q.y)).concat((r.enemies||[]).filter(q=>q&&q!==e&&q.stationary&&alive(q)&&fin(q.x)&&fin(q.y)).map(q=>({x:q.x,y:q.y,height:90}))).concat(G(()=>window.__STORYWORLD_VISUAL_R92__.lightPoints(),[]).map(q=>({x:q.x,y:q.y,height:86})),SETS.flatMap(k=>(G(()=>window[k].rowsOf(r).rows,null)||[]).filter(q=>q&&q.height>40&&!(q.up>=40)&&fin(q.x)&&fin(q.y))));/* 제자리에 서 있는 적(소환진 검은기둥)과 방에 세운 등불·촛대(R92 목록)도 조형물처럼 물건을 가린다 */
 const doors=(r.exploration?.worldR74?.doors||[]).filter(q=>q&&fin(q.x)&&fin(q.y));/* 화면에서 바로 아래쪽 3.4칸 안에 선 벽·문은 키가 커서 물건을 가린다. 가까울수록 많이 */
 const hide=(x,y)=>{let v=0;for(let d=.3;d<3.4;d+=.15)if(blocked(x+d,y+d,.07)){v=3.6-d;break;}for(const o of doors){const d=o.axis==='x'?o.x-x:o.y-y,side=o.axis==='x'?y+d-o.y:x+d-o.x;if(d>0&&d<3.4&&Math.abs(side)<2.6)v=Math.max(v,3.6-d);}return v;};
 const w=G(()=>W,960),h=G(()=>H,540),half=Math.max(30*zoom,name(row).length*7.5*clamp(zoom,.8,1.3)),ax=e.x-p.x,ay=e.y-p.y,al=Math.hypot(ax,ay)||1;
 for(const R of [2.2,2.8,3.4,4,4.8,5.6,6.6,7.8])for(let i=0;i<16;i++){const a=i*Math.PI/8+R*.7,x=p.x+Math.cos(a)*R,y=p.y+Math.sin(a)*R,q={x,y},db=gap(q,e);
  if(db<minBoss||db>11||blocked(x,y,.5)||(ox||oy)&&blocked(x+ox,y+oy,.4)||keep.some(k=>gap(k,q)<2.2)||things.some(k=>gap(k,q)<1.1))continue;
  let v=-Math.abs(R-3.2)*.5-Math.max(0,3.2-db)*1.2-Math.max(0,db-6)*.3;const u=clamp(((x-p.x)*ax+(y-p.y)*ay)/(al*al),0,1),side=Math.hypot(p.x+ax*u-e.x,p.y+ay*u-e.y);
  if(u>=1&&side<1||Math.hypot(x-(p.x+ax*u),y-(p.y+ay*u))<1&&R>al)v-=3;/* 보스 바로 뒤로 돌아가게 하지 않는다 */
  v-=hide(x,y)*2.6;if(things.some(k=>{const u=k.x-x,n=k.y-y,f=u+n,h=+k.height||60;return gap(k,q)<1.6||f>0&&f<Math.min(15,h/14)&&Math.abs(u-n)<.8+h*.0145;}))v-=4;/* 앞에 선 조형물에 가리거나 붙는 자리도 피한다. 바닥에서 앞으로 한 칸(dx+dy)은 화면 14px 이라 키 180 나무는 dx+dy 13 까지, 키만큼 넓은 잎으로 가린다 */
  const s=project(x,y);if(s.x<w*.1||s.x>w*.9||s.y<h*.24||s.y>h*.84)v-=4;const o=project(x+ox,y+oy),up=(artOf(row)?.top||1)*Math.SQRT2*TILE*zoom+8*zoom;if(covered(o.x-half,o.y-up-15*zoom,o.x+half,o.y+6))v-=3;for(let k=0;k<8;k++)if(!blocked(x+Math.cos(k*Math.PI/4)*.9,y+Math.sin(k*Math.PI/4)*.9,.2))v+=.12;if(G(()=>clearLine(p,q),false))v+=1;
  list.push({x,y,v});}
 list.sort((a,b)=>b.v-a.v);const out=[];let looked=0;
 for(const q of list){if(out.length>=need||looked>=24)break;if(out.some(o=>gap(o,q)<space))continue;looked++;const path=G(()=>findPath(p,{x:q.x,y:q.y},r,.29),[]);if(!path?.length||gap(path[path.length-1],q)>.6)continue;
  let n=0,b=p;for(const c of path){n+=gap(b,c);b=c;}if(n<=14)out.push(q);}
 return out;}
// ── 시작과 끝 ──
function spawn(t){const a=act,at=place(a.row,a.e);if(!at.length){/* 둘 자리가 없으면(좁은 구석) 보여 준 것이 없으니 곧 다시 찾는다 */const b=rec(a.e);stats.skipped++;if(++b.skips<RULE.skips){b.fired=a.stage-1;b.wait=t+RULE.skip;}act=null;return;}
 const [ox,oy]=off(a.row),art=artOf(a.row),need=a.row.verb!=='cut'?1:a.row.n===1?3:a.row.n<=3?2:1;
 a.spots=at.map((q,i)=>{const s={i,x:q.x,y:q.y,ox,oy,need,hits:0,born:t,hitAt:-9,broke:null,end:Infinity,room:a.room,row:a.row,flip:!!(art.flip&&i%2)};
  s.prop={id:'r1640:'+a.room.id+':'+a.stage+':'+i,x:q.x+ox,y:q.y+oy,path:art.path,height:60,name:a.row.label,label:a.row.label,solid:false,visible:true,enabled:true,interactive:false,autoTargetEligible6:false,r80PresentationOnly:true,r1640:s};a.room.props.push(s.prop);return s;});
 a.phase='live';a.left=a.spots.length;a.n=0;a.lookAt=t+RULE.look;a.until=t+(G(()=>MUST().ruleOf(a).every,0)||RULE.life);a.e.r1640Quiet=Math.max(+a.e.r1640Quiet||0,t+RULE.quiet);stats.started++;snd('swMetal');
 const ruled=G(()=>MUST().ruleOf(a),null);if(!cinema()&&a.stage===1&&!(ruled&&taught))G(()=>toast(name(a.row)+(ruled?' · 풀기 전에는 보스가 단단하다':' · 성공하면 빈틈이 열린다')));if(ruled)taught=true;/* 아래쪽 알림은 첫 기믹에서만. 그 뒤로는 체력 줄 안내가 말한다 */emit('start',{e:a.e,row:a.row,stage:a.stage,spots:a.spots.map(s=>({x:s.x,y:s.y}))});}
function retry(a,t){const b=rec(a.e);if(++b.tries<RULE.tries){b.fired=a.stage-1;b.wait=t+RULE.retry;b.owe=a.stage;}}/* owe: 상처가 아물어(R2510) 체력이 경계 위로 돌아가도 아직 못 푼 단계는 그대로 남는다 */
function leave(a,t,sec){for(const s of a.spots){s.end=t+sec;gone.push(s);}act=null;aim=null;shots.length=0;NAV()?.clear?.(OWNER);}
function solve(forced){const a=act;if(!a||a.phase!=='live')return false;const t=T();if(a.dream)return cleared(a,t,true);for(const s of a.spots)if(s.broke==null)s.broke=t;leave(a,t,RULE.leave);stats.solved++;if(forced)stats.forced++;const b=rec(a.e);b.wait=t+RULE.hold+1;b.tries=0;
 const at=a.row.crowd?a.spots[0]:a.e,mul=G(()=>MUST().open(a),0)||RULE.mul;if(a.row.crowd)near(at).forEach(q=>hold(q,RULE.hold,RULE.mul));else{hold(a.e,RULE.hold,mul);if(a.row.thralls)near(a.e).forEach(q=>{if(q!==a.e&&a.row.thralls.test(String(q.nativeId||'')))hold(q,RULE.hold,1);});}snd('parry');if(a.row.crowd||window.__STORYWORLD_BOSS_STAGE_R1641__?.inspect().prefs.on!==true)G(()=>floatText('빈틈',at.x,at.y-.4,'#f3dfa8'));/* 보스전 연출이 켜져 있으면 그쪽이 머리 위에 남은 시간과 함께 띄운다 */emit('solve',{e:a.e,row:a.row,stage:a.stage});return true;}
/* 그 자리에서 가까운 적부터(보스가 없는 고비는 부순 물건, 부리는 몹이 있는 보스는 보스 곁) */
const near=c=>(G(()=>room.enemies,[])||[]).filter(q=>alive(q)&&gap(q,c)<=RULE.crowd).sort((a,b)=>gap(a,c)-gap(b,c)).slice(0,RULE.pack);
function miss(t){const a=act;for(const s of a.spots)if(s.broke==null)s.fade=t;stats.missed++;retry(a,t);leave(a,t,RULE.fade);emit('miss',{e:a.e,row:a.row,stage:a.stage});}
/* R2510: 벌이 온 순간을 알린다({n 몇 번째, kind 무엇}). 벌이 없는 곳에서는 부르지 않는다 */
let taught=false;function pulse(a){if(a.n>0&&a.n!==a.told){a.told=a.n;snd('swMetal');emit('pulse',{e:a.e,row:a.row,stage:a.stage,n:a.n,kind:G(()=>MUST().kindOf(a.room.layer==='DREAM'?a.room.samongR103.zone:a.room.id),null)});}}
/* R2510: 물건이 풀 때까지 남으므로, 문이 닫히거나 싸움이 멀리 옮겨 가 닿을 수 없게 되면 남은 것을 갈 수 있는 자리로 옮긴다. 둘 자리가 없으면 치우고 곧 다시 찾는다 */
function check(a,t){const p=player;if(gap(a.e,p)>RULE.sight||!(p.hp>0))return true;const lost=a.spots.filter(s=>{if(s.broke!=null)return false;if(gap(s,p)<=RULE.near)return false;if(gap(s,p)>RULE.reach)return true;const w=G(()=>findPath(p,{x:s.x,y:s.y},room,.29),[]);return !w?.length||gap(w[w.length-1],s)>.9;});if(!lost.length)return true;
 const at=place({...a.row,n:lost.length},a.e).filter(q=>!a.spots.some(s=>s.broke==null&&!lost.includes(s)&&gap(s,q)<1.6));NAV()?.clear?.(OWNER);a.goal=null;G(()=>MUST().moved(),null);
 if(!at.length){const b=rec(a.e);strip(a.spots.filter(s=>s.broke==null));for(const s of a.spots)if(s.broke!=null&&!gone.includes(s)){s.end=t+RULE.leave;gone.push(s);}act=null;aim=null;shots.length=0;if(++b.skips<RULE.skips){b.fired=a.stage-1;b.wait=t+RULE.skip;b.owe=a.stage;}return false;}
 lost.forEach((s,i)=>{const q=at[i];if(!q){strip([s]);a.spots.splice(a.spots.indexOf(s),1);a.left--;return;}s.x=q.x;s.y=q.y;s.prop.x=q.x+s.ox;s.prop.y=q.y+s.oy;s.born=t;});return true;}
const name=row=>row.label+' '+DATA().VERBS[row.verb];
function snd(k){try{if(typeof sound==='function')Promise.resolve(sound(k)).catch(()=>{});}catch(_){}}
// ── 물건 치기 ──
function land(s,n){if(!act||act.phase!=='live'||s.broke!=null||!act.spots.includes(s))return;const t=T(),k=Math.min(n,s.need-s.hits);s.hits+=k;s.hitAt=t;stats.hits+=k;snd('enemyHit');
 if(s.hits<s.need)return;s.broke=t;act.left--;if(act.left<=0)solve(false);}
let aim=null,bend=0;
const melee=p=>{const h=G(()=>HEROES[p.hero],null)||{};return !!(h.melee||h.type==='blade'||h.type==='heavy');};
function nearest(max){if(!act||act.phase!=='live'||act.row.verb!=='cut')return null;let best=null,bd=max;for(const s of act.spots)if(s.broke==null){const d=gap(s,player);if(d<=bd){bd=d;best=s;}}return best&&{s:best,d:bd};}
/* 지금 휘두르면 물건을 칠 차례인가: 2.3칸 안이면 늘, 원거리 영웅은 4.5칸 안에서 더 가까운 적이 없을 때 */
function pick(foe){const c=nearest(RULE.near);if(c)return c.s;if(melee(player))return null;const f=nearest(RULE.far);if(!f)return null;const e=foe(G(()=>HEROES[player.hero].range,8));return e&&gap(e,player)<=f.d?null:f.s;}
const turned=()=>bend>0||!!(aim&&aim.sync&&aim.until>T()&&G(()=>SYNC().releasing(),false));
const angleTo=s=>Math.atan2(s.y-player.y,s.x-player.x);
function arrive(s){if(melee(player))land(s,1);else shots.push({s,at:T()+Math.min(RULE.shotCap,gap(s,player)/RULE.shot)});}
/* 정말 휘둘렀는가: 적이 없는 헛손질은 엔진이 연속 타수를 되돌리므로 쿨다운과, 타격 맞춤(R1552)이 '때렸다'고 센 횟수로 본다 */
const waitingSwing=()=>!!G(()=>SYNC().pending(),false),landed=()=>+G(()=>SYNC().inspect().stats.released,0)||0;
function swing(self,base,s,rest){aim={s,until:T()+RULE.aim,n:landed(),sync:false};let out;bend++;try{out=base.apply(self,[true,...rest]);}finally{bend--;}
 if(waitingSwing())aim.sync=true;else{const hit=player.attackCD>0;aim=null;if(hit)arrive(s);}return out;}
// ── 멈춘 보스 ──
function halt(e){if(e.attack)e.attack=null;if(e.rangedWindup>0)e.rangedWindup=0;const a=e.r61Action;if(a&&!a.cancelled){a.cancelled=true;e.r61BusyUntil=0;}if(e.r1210?.mode)e.r1210.mode=null;}
function hold(e,sec,mul){const t=T(),h=holds.get(e);holds.set(e,{until:t+sec,mul,x:h?h.x:e.x,y:h?h.y:e.y});e.r1640Open=t+sec;e.r1640Span=sec;e.r1640Quiet=Math.max(+e.r1640Quiet||0,t+sec);}/* 여기서 바로 끊지 않는다: 엔진은 타격(strike3 → hurt) 뒤 같은 줄에서 e.attack 을 다시 읽으므로, 패링 순간 비우면 게임이 멈춘다. 끊기는 다음 틱 앞(tickEnemies 감싸기)에서 한다 */
function pin(t){for(const [e,h] of holds){if(!(h.until>t)||!alive(e)||!G(()=>room.enemies.includes(e),false)){holds.delete(e);continue;}halt(e);e.x=h.x;e.y=h.y;e.hitTimer=Math.max(+e.hitTimer||0,.05);}}
const openOf=(e,big)=>{const h=holds.get(e);return !!h&&h.until>T()&&(h.mul>1)===big;};
// ── 패링·저스트 회피 ──
const by=(src,e)=>!!src&&(src===e||src.enemy===e||src.source===e||src.owner===e||src.owner!=null&&src.owner===e.id||src.enemyId!=null&&src.enemyId===e.id);
function reward(src,dodge){if(!allowed())return;const e=DATA().bossOf(room);if(!alive(e)||!by(src,e))return;const t=T(),b=rec(e);if(dodge)player.counter=Math.max(+player.counter||0,RULE.counter);
 if(act?.phase==='live'&&act.e===e){if(act.row.verb==='stand'){act.held+=RULE.parryStand;return;}const s=nearest(Infinity)?.s||act.spots.find(q=>q.broke==null);if(s)land(s,1);return;}
 if(t<b.next||holds.has(e))return;b.next=t+RULE.staggerGap;stats.staggers++;hold(e,RULE.stagger,1);}
// ── 사몽 대면(R1643) ── 표식 하나가 물건 하나. 차례와 저장은 R115(solveOf) 가 쥐고, 여기서는 '무엇을 하면 그 단계가 넘어가는가'만 바꾼다
const SM=()=>window.__STORYWORLD_SAMONG_R103__;
/* 서는 물건은 단상 반대쪽 옆·뒤로 비켜 놓는다. 영웅은 단상 쪽에서 와서 표식 자리에 서므로 물건이 몸에 덮이지 않는다(심사 8.41 권고 2). 그쪽이 벽이면 반대쪽 */
const SIDE=[[-.95,-.15],[-.15,-.95]];
function aside(p,row){const o=off(row);if(row.verb!=='stand'&&!o[0]&&!o[1])return o;const d=room.exploration?.samongR103?.dais||p,L=p.x-p.y<d.x-d.y,q=L?SIDE:[SIDE[1],SIDE[0]];return q.find(v=>!blocked(p.x+v[0],p.y+v[1],.3))||o;}
function mark(p,row,t){const [ox,oy]=aside(p,row);p.r1640={mark:true,prop:p,i:p.r115Stmt??-1,x:p.x,y:p.y,ox,oy,need:row.verb==='cut'?RULE.mark:1,hits:0,born:t-9,hitAt:-9,broke:null,end:Infinity,room,row};}
function undress(r){for(const p of r?.props||[])if(p?.r1640?.mark)delete p.r1640;}
/* 단계 하나를 풀었다. mine = 베거나 서서(R115 에 알려야 한다), 아니면 C 키로 이미 넘어간 것 */
function cleared(a,t,mine){const s=a.spots[0],e=a.e;stats.solved++;act=null;aim=null;shots.length=0;NAV()?.clear?.(OWNER);if(a.row.keep){s.hits=0;s.broke=null;}else{s.broke=t;s.used=!mine;s.end=mine?Infinity:t+RULE.leave;gone.push(s);}if(mine)todo={s,at:t+RULE.after,n:0};
 if(alive(e))hold(e,RULE.hold,RULE.mul);snd('parry');emit('solve',{e,row:a.row,stage:a.stage});return true;}
/* 물건이 부서지는 것을 보여 준 뒤 R115 에 알린다. 정본 글을 읽고 돌아오면 빈틈을 3초 새로 준다 */
function tell(t,e){const q=todo,s=q.s;if(t<q.at||waiting())return;let done=false;try{done=SM().useProp(s.prop)===true;}catch(x){fail(x);}if(done){todo=null;NAV()?.clear?.(OWNER);s.used=true;s.end=t;if(alive(e))hold(e,RULE.hold,RULE.mul);}
 else if(++q.n>=RULE.uses){todo=null;NAV()?.clear?.(OWNER);const k=gone.indexOf(s);if(k>=0)gone.splice(k,1);delete s.prop.r1640;s.prop.r1643Off=true;}else q.at=t+1;}
function steps(dt,t,r,row,e){if(typeof SM()?.useProp!=='function'||!artOf(row))return;const D=DATA(),P=D.progress(),n=+P.stmt||0,up=!!r.samongR103.bossUp&&!r.samongR103.portal;
 if(act&&(act.room!==r||!act.dream))drop();if(todo){tell(t,e);if(todo)NAV()?.set?.(OWNER,{x:todo.s.x,y:todo.s.y,label:name(todo.s.row),prio:20,reach:1.6,useFor:RULE.life,use:()=>{}});}/* 부서지는 동안 화살표가 옛 표식 이름으로 되돌아가지 않게 */preload(row);if(row.book)preload(row.book[0]);
 let cur=null;for(const p of [...r.props]){if(p.r115Stmt==null&&!p.r115Book||p.r1643Off)continue;const b=p.r115Book?row.book?.[+P.book?1:0]:row;if(!b)continue;let s=p.r1640;
  if(p.r115Stmt<n&&!(s&&s.broke!=null)){if(act&&act.spots[0]===s&&s)cleared(act,t,false);else strip([{prop:p,room:r}]);continue;}
  if(!s||s.row!==b&&s.broke==null){if(todo?.s===s&&s)continue;mark(p,b,t);s=p.r1640;}
  if(s.broke==null&&(p.r115Book||p.r115Stmt===n))cur=s;}
 if(!cur||!up||todo||waiting()||!(player.hp>0))return;
 if(!act||act.spots[0]!==cur){if(!act&&!stats.started&&!cinema())G(()=>toast(name(cur.row)+' · 성공하면 빈틈이 열린다'));stats.started++;act={room:r,e,row:cur.row,stage:n+1,phase:'live',dream:true,spots:[cur],left:1,held:0,until:Infinity,rest:0};if(e&&!cur.hushed){cur.hushed=true;e.r1640Quiet=Math.max(+e.r1640Quiet||0,t+RULE.quiet);}/* 물건마다 한 번만. 출석부처럼 보스 없이 남는 물건도 있다 */emit('start',{e,row:cur.row,stage:n+1,spots:[{x:cur.x,y:cur.y}]});}
 act.e=e;live(dt);}
// ── 한 틱 ──
let edge={skill:0,ult:0};
function live(dt){const a=act,p=player,t=T(),row=a.row;if(t>=a.until){if(G(()=>MUST().due(a),false)!==true){pulse(a);miss(t);return;}pulse(a);}else if(a.n!==undefined&&gap(a.e,p)>RULE.sight&&!a.dream)a.until+=dt;/* 싸움에서 물러나 있는 동안은 벌의 시계가 멈춘다 */if(!a.dream&&t>=a.lookAt){a.lookAt=t+RULE.look;if(!check(a,t))return;}
 for(let i=shots.length-1;i>=0;i--)if(t>=shots[i].at){const q=shots.splice(i,1)[0];land(q.s,1);if(act!==a)return;}
 if(row.verb==='cut'){
  if(aim){const q=aim;if(landed()!==q.n){aim=null;arrive(q.s);if(act!==a)return;}else if(!waitingSwing())aim=null;}
  if(p.skillAnim>edge.skill+1e-6||p.ultimateAnim>edge.ult+1e-6){const c=nearest(RULE.far);if(c){land(c.s,RULE.skill);if(act!==a)return;}}
  if(auto&&!guide&&!p.moving&&!(p.attackCD>0)&&!nearestEnemy(G(()=>HEROES[p.hero].range,3))&&nearest(RULE.near))basicAttack(true);/* 자동 공격은 적이 없으면 휘두르지 않는다 */
 }else if(row.verb==='step'){for(const s of a.spots)if(s.broke==null&&gap(s,p)<=RULE.step){land(s,1);if(act!==a)return;}}
 else{const s=a.spots[0],inside=gap(s,p)<=RULE.standR;a.held=clamp(a.held+(inside?dt:-dt*RULE.decay),0,RULE.stand);if(inside&&!(p.invincible>RULE.cover)){p.invincible=RULE.cover;p.invReason=row.label;}if(a.held>=RULE.stand-1e-6){land(s,1);return;}}
 const s=nearestSpot(p);if(s&&a.goal!==s){a.goal=s;NAV()?.clear?.(OWNER);}/* 다음 물건으로 넘어가면 화살표를 새로 건다: 같은 이름으로 자리만 바꾸면 가까운 다음 물건을 이미 닿은 것으로 본다 */
 if(s&&!(t<a.rest))NAV()?.set?.(OWNER,{x:s.x,y:s.y,label:name(row),prio:20,reach:row.verb==='cut'?1.6:row.verb==='step'?.6:.7,useFor:RULE.life,use:u=>{if(row.verb==='cut')basicAttack(true);else if(u.seconds>RULE.stand+.8)giveUp('use');},onGiveUp:giveUp});}
function nearestSpot(p){let best=null,bd=Infinity;for(const s of act.spots)if(s.broke==null){const d=gap(s,p);if(d<bd){bd=d;best=s;}}return best;}
function giveUp(){if(act?.dream)act.rest=T()+RULE.rest;/* 대면 표식은 억지로 풀지 않는다: 잠시 원래 길잡이(표식까지 걸어가 C)에 맡긴다 */else solve(true);}
function step(){const t=T(),dt=clamp(t-lastT,0,.1);if(t<lastT-.001)forget();lastT=t;sweep(t);if(holds.size)pin(t);
 if(!allowed()){if(act||todo||gone.length)drop();return;}const r=room,D=DATA(),row=D.rowOf(r),e=row&&D.bossOf(r);if(row?.steps){steps(dt,t,r,row,e);edge.skill=+player.skillAnim||0;edge.ult=+player.ultimateAnim||0;return;}if(row?.hold)return;if(act&&(act.room!==r||act.e!==e||!alive(act.e)))drop();if(!e||!alive(e))return;
 const b=rec(e),f=e.hp/Math.max(1,+e.maxHp||1),want=Math.max(D.stageOf(row,e,f,!!r.engaged,t),b.owe||0);if((b.fired||b.wait)&&D.isFresh(row,e,f)){if(act)drop();b.fired=b.tries=b.skips=b.owe=0;b.wait=0;}
 if(!artOf(row))return;if((r.engaged||f<1)&&gap(e,player)<16)preload(row);
 if(!act){if(want>b.fired&&t>=b.wait&&!waiting()&&player.hp>0&&gap(e,player)<=RULE.sight){b.fired=want;b.owe=0;act={room:r,e,row,stage:want,phase:'cue',at:t+RULE.delay,spots:[],left:0,held:0,until:Infinity};}}
 else if(act.phase==='cue'){if(gap(e,player)>RULE.sight){b.fired=act.stage-1;act=null;}/* 싸움에서 물러난 영웅에게는 내지 않고, 돌아오면 낸다 */else if(t>=act.at&&!waiting())spawn(t);}else live(dt);
 edge.skill=+player.skillAnim||0;edge.ult=+player.ultimateAnim||0;}
// ── 그리기 ── 시트 24칸: 솟기 0~5 · 가만히 6~13 · 부서지기 14~23. 안전한 자리(밟기·서기)에는 따뜻한 빛 웅덩이를 먼저 깐다.
function cell(a,f,x,y,alpha,flip,k=1){const S=a.cell;return drawAssetFrame3(a.path,{path:a.path,assetFrame:{sourceRect:[f%a.cols*S,Math.floor(f/a.cols)*S,S,S],pivot:[a.px,a.py],visibleHeight:S},sourceAlphaCore:null,metricThreshold:16,sourcePixelsEdited:false},x,y,a.scale*k*Math.SQRT2*TILE*zoom,{angle:0,alpha,flip:!!flip});}
function frameOf(s,t){if(s.broke!=null)return Math.min(23,14+Math.floor((t-s.broke)/RULE.leave*10));const a=t-s.born;if(a<RULE.emerge)return Math.max(0,Math.min(5,Math.floor(a/RULE.emerge*6)));return 6+Math.floor((a-RULE.emerge)*(calm()?RULE.fps/2:RULE.fps))%8;}
/* 엔진은 보스 이름 한 줄(11px 글자)을 기준 키(영웅 키 × 2.05) 위 8px 에 쓴다. 이름표가 그 줄에 걸리면 바로 위로 비켜 선다 */
/* 엔진이 보스 이름(11px 한 줄)을 쓰는 자리. 자세마다 몸 그림 크기를 맞추는 덧씌우기 때문에 줄이 오르내려서, 방금 그린 글자 명령에서 잰다(내려올 때는 초당 60px 까지만). 잰 것이 없으면 엔진 식(영웅 키 × spriteRect 높이 × defScale 위 6px). 이름은 boss 인 적에게만 쓴다 */
const seen=new WeakMap();
/* R1652: 자세마다 몸 그림의 키가 달라, 엔진이 쓴 이름 줄이 얼굴이나 가슴을 가로지른다. 방금 쌓인 몸 그림에서 머리 꼭대기를 재어 그 위로 올린다. 올라갈 때는 빠르게, 내려올 때는 천천히 움직여 자세가 바뀔 때마다 튀지 않는다 */
const LIFT={gap:5,up:480,down:36,max:120,cell:40,run:4},lifts=new WeakMap(),cuts=new WeakMap();let bossAt=-9,readAt=-1,pad=null;
/* 그림 한 칸에서 몸의 꼭대기·머리·바닥이 놓인 자리(0~1). 머리 = 진한 점이 칸 폭의 1/10 넘게 이어지는 첫 줄(치켜든 가는 무기와 옅은 빛은 넘긴다). 칸마다 한 번, 한 장면에 하나만 읽는다. 아직 모르면 null */
function cut(im,r){let m=cuts.get(im);if(!m)cuts.set(im,m=new Map());const k=r.join();if(m.has(k))return m.get(k);if(im.complete===false||!(im.naturalWidth||im.width)||readAt===T())return null;readAt=T();const N=LIFT.cell;
 if(!pad){const c=document.createElement('canvas');c.width=c.height=N;pad=c.getContext('2d',{willReadFrequently:true});}pad.clearRect(0,0,N,N);pad.drawImage(im,...r,0,0,N,N);const d=pad.getImageData(0,0,N,N).data;let top=-1,head=-1,low=-1;
 for(let y=0;y<N;y++)for(let x=0,run=0;x<N;x++){const a=d[(y*N+x)*4+3];if(a>40){if(top<0)top=y;low=y;}if(head<0){run=a>110?run+1:0;if(run>=LIFT.run)head=y;}}
 const v=top<0?{none:true}:{top:top/N,head:(head<0?top:head)/N,low:(low+1)/N};m.set(k,v);return v;}
/* 화면에 보일 머리 꼭대기(px). 발록만은 렌더 단계(R1229)가 몸을 영웅 키의 2.04배(크게 그리기면 다시 1.66배)로 발에 맞춰 다시 놓으므로 그 키로 바꿔 잰다(오라 R1357 과 같은 값) */
function headOf(e,C,n){const own='enemy:'+e.id;let b=null,H=0;for(let i=n;i<C.length;i++){const c=C[i],P=c?.points;if(c?.kind!=='image'||c.owner?.id!==own||!c.image||!Array.isArray(P)||P.length<4||c.r760Ghost||(c.style?.globalAlpha??1)<=.3||/\/fx\/|effects/.test(c.sourcePath||''))continue;const h=Math.abs(P[3][1]-P[0][1]);if(h>H){H=h;b=c;}}
 if(!b)return null;const im=b.image,v=cut(im,(b.sourceRect||[0,0,im.naturalWidth||im.width,im.naturalHeight||im.height]).slice(0,4));if(!v||v.none)return null;const y=Math.min(...b.points.map(p=>p[1])),head=y+H*v.head;
 const M=window.__STORYWORLD_MOTION_FX_R1229__,big=G(()=>{if(!M?.isBalrog?.(e))return 0;const p=M.inspect().prefs||{};return p.balrog===false?0:2.04*(p.balrogBig===false?1:1.66)*actorHeight();},0);if(!(big>0))return head;
 const foot=Array.isArray(b.r1377Foot)&&b.r1377Vis>0?b.r1377Foot[1]:y+H*v.low,tall=b.r1377Vis>0?b.r1377Vis:H*(v.low-v.top);return tall>1?foot-(foot-head)*clamp(big/tall,.4,3.4):head;}
/* R1654: 3D 로 보이는 보스는 2D 그림과 키가 다르다(발록은 이름이 65px 떠 있고, 컨트롤러는 두건이 이름을 덮었다). 모델의 점을 한 번만 훑어 머리(머리 뼈와 그 아래 뼈에 붙은 점의 여러 방향 끝점)와 나머지 몸(CELL 칸마다 한 점)을 골라 두고, 장면마다 뼈와 함께 옮겨 화면 자리를 잰다. 이름은 머리 바로 위가 기본이고, 날개·무기가 글자 폭 안으로 들어오면 그 위로 비켜 선다. 머리에 붙은 점이 없는 모델은 몸 전체로 잰다 */
const crowns=new WeakMap(),faces=new WeakMap(),TIPS=[[0,1,0],[1,1,0],[-1,1,0],[0,1,1],[0,1,-1],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]],EYE=Math.PI/10,CELL=24,BESIDE={gap:4,wait:.6},SLICE=4000;
function solid(e){const B=window.__STORYWORLD_BOSS3D_R1590__;if(!B?.kinds||typeof B.live!=='function')return null;const hit=k=>{const L=k&&B.live(k);return L&&L.eid===e.id&&L.quad?.visible&&L.mesh?.skeleton&&L.scale>0?L:null;};const was=hit(faces.get(e));if(was)return was;for(const k of Object.keys(B.kinds)){const L=hit(k);if(L){faces.set(e,k);return L;}}return null;}
/* 카드에 붙인 그림에서 그 자리가 보이는가. 투명한 곳이 없는 모델은 늘 보이고, 그림을 읽지 못하면 null */
function sight(L){const m=L.mesh.material,M=m?.map,im=M?.image,N=256;if(!(m?.alphaTest>0)||!im||!L.mesh.geometry.attributes.uv)return ()=>true;try{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,N,N);const d=x.getImageData(0,0,N,N).data,at=v=>Math.min(N-1,Math.floor((v-Math.floor(v===1?0:v))*N));return (u,v)=>d[(at(M.flipY?1-v:v)*N+at(u))*4+3]>=m.alphaTest*255;}catch(_){return null;}}
/* 결과 [머리, 나머지] = 뼈마다 [뼈, 뼈 좌표로 옮긴 점들 x,y,z,x,y,z…]. 면의 안쪽도 CELL 칸마다 짚는다 */
function* scan(L){const M=L.mesh,S=M.skeleton,G3=M.geometry,{position:P,skinIndex:I,skinWeight:W,uv:U}=G3.attributes,{floor,sqrt,ceil,min,max}=Math,own=new Uint8Array(S.bones.length),v=new L.A.T.Vector3(),n=P.count,at=new Float32Array(n*5),bone=new Int16Array(n).fill(-1),see=sight(L),far=new Map(),rest=new Map(),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];L.A.bones?.head?.traverse(o=>{const j=S.bones.indexOf(o);if(j>=0)own[j]=1;});
 const cut=function*(f,N){for(let i=0;i<N;i+=SLICE){f(i,min(N,i+SLICE));if(N>SLICE)yield;}};if(n>SLICE)yield;/* 반복은 보통 함수 안에서 돌린다(끊었다 잇는 함수 안에서 돌리면 몇 배 느리다) */
 yield* cut((a,b)=>{for(let i=a,q=a*5;i<b;i++,q+=5){let j=0,w=-1;for(let c=0;c<4;c++){const k=W.getComponent(i,c);if(k>w){w=k;j=I.getComponent(i,c);}}if(!S.bones[j])continue;v.fromBufferAttribute(P,i).applyMatrix4(M.bindMatrix);bone[i]=j;at[q]=v.x;at[q+1]=v.y;at[q+2]=v.z;if(U){at[q+3]=U.getX(i);at[q+4]=U.getY(i);}for(let c=0;c<3;c++){const k=at[q+c];if(k<lo[c])lo[c]=k;if(k>hi[c])hi[c]=k;}}},n);
 const cell=max(1e-6,(hi[1]-lo[1])/CELL),x0=floor(lo[0]/cell)-1,y0=floor(lo[1]/cell)-1,z0=floor(lo[2]/cell)-1,ny=floor(hi[1]/cell)-y0+2,nz=floor(hi[2]/cell)-z0+2,nx=floor(hi[0]/cell)-x0+2,all=nx*ny*nz,big=all*S.bones.length,full=big<=1<<24?new Uint8Array(big):null,seen=full?null:new Set();
 const add=(j,x,y,z,u,w)=>{if(!own[j]){const k=(((floor(x/cell)-x0)*ny+floor(y/cell)-y0)*nz+floor(z/cell)-z0)+j*all;if((full?full[k]:seen.has(k))||see&&!see(u,w))return;if(full)full[k]=1;else seen.add(k);let r=rest.get(j);if(!r)rest.set(j,r=[]);r.push(x,y,z);return;}if(see&&!see(u,w))return;
  let r=far.get(j);if(!r)far.set(j,r=TIPS.map(()=>({d:-Infinity,p:null})));for(let s=0;s<TIPS.length;s++){const T=TIPS[s],d=x*T[0]+y*T[1]+z*T[2],q=r[s];if(d>q.d){q.d=d;q.p=[x,y,z];}}};
 yield* cut((a,b)=>{for(let i=a,q=a*5;i<b;i++,q+=5)if(bone[i]>=0)add(bone[i],at[q],at[q+1],at[q+2],at[q+3],at[q+4]);},n);
 const X=G3.index,side=(p,q)=>{const x=at[p]-at[q],y=at[p+1]-at[q+1],z=at[p+2]-at[q+2];return x*x+y*y+z*z;};if(X&&see)yield* cut((from,to)=>{for(let t=from*3,N=to*3;t<N;t+=3){const i=X.getX(t),j=X.getX(t+1),l=X.getX(t+2);if(bone[i]<0||bone[j]<0||bone[l]<0)continue;const p=i*5,q=j*5,r=l*5,m=min(CELL,ceil(sqrt(max(side(p,q),side(q,r),side(r,p)))/cell));if(m<2)continue;
  for(let a=0;a<=m;a++)for(let b=0;b<=m-a;b++){const e=a/m,f=b/m,g=1-(a+b)/m,k=max(e,f,g);if(k<1)add(bone[e===k?i:f===k?j:l],at[p]*e+at[q]*f+at[r]*g,at[p+1]*e+at[q+1]*f+at[r+1]*g,at[p+2]*e+at[q+2]*f+at[r+2]*g,at[p+3]*e+at[q+3]*f+at[r+3]*g,at[p+4]*e+at[q+4]*f+at[r+4]*g);}}},floor(X.count/3));
 const local=m=>[...m].map(([j,l])=>{const o=[];for(let i=0;i<l.length;i+=3){v.set(l[i],l[i+1],l[i+2]).applyMatrix4(S.boneInverses[j]);o.push(v.x,v.y,v.z);}return [S.bones[j],o];}),head=new Map([...far].map(([j,r])=>[j,r.flatMap(q=>q.p||[])])),out=head.size?[local(head),see?local(rest):[]]:[local(rest),[]];return out;}
/* 큰 모델은 점 4만·면 6만이라 한 장면에 다 훑으면 나타나는 순간 끊긴다(타락천사 기사 약 45ms) → 다 받은 모델부터 한 틱에 SLICE 개씩 미리 훑는다. 다 훑기 전에 나타나면 그동안은 2D 이름 자리 */
function study(){const B=window.__STORYWORLD_BOSS3D_R1590__;if(!B?.kinds||typeof B.live!=='function')return;for(const k of Object.keys(B.kinds)){const L=B.live(k),M=L?.state==='ready'&&L.mesh;if(!M?.skeleton||!L.A?.T)continue;let s=crowns.get(M);if(!s)crowns.set(M,s={it:scan(L),out:null});if(!s.it)continue;const it=s.it;s.it=null;const r=it.next();if(r.done)s.out=r.value;else s.it=it;return;}}
/* 점들의 화면 높이(발에서 위로, 칸). half 를 주면 가로로 그 안에 든 점만. 카드 카메라는 눈높이를 18도로 낮춰 찍고(발은 제자리) 45도 돌아 있다 */
function peak(list,o,dir,half=Infinity){const c=Math.cos(EYE),s=Math.sin(EYE)*Math.SQRT1_2,r=Math.SQRT1_2*dir;let top=-Infinity;for(const [b,l] of list){const m=b.matrixWorld.elements,h=[0,4,8].map(k=>c*m[k+1]-s*(m[k]+m[k+2])),u=[0,4,8].map(k=>r*(m[k]-m[k+2])),h0=c*(m[13]-o.y)-s*(m[12]-o.x+m[14]-o.z),u0=r*(m[12]-o.x-m[14]+o.z);
  for(let i=0;i<l.length;i+=3){const y=h[0]*l[i]+h[1]*l[i+1]+h[2]*l[i+2]+h0;if(y>top&&(half===Infinity||Math.abs(u[0]*l[i]+u[1]*l[i+1]+u[2]*l[i+2]+u0)<half))top=y;}}return top;}
/* [머리 꼭대기 y, 글자 폭 안에 든 날개·무기 꼭대기 y(없으면 null)] */
function crownOf(e,half){const L=solid(e),got=L&&crowns.get(L.mesh)?.out;if(!got)return null;const o=L.A.grp?.position||L.g.position,[head,rest]=got,k=TILE*zoom*Math.SQRT2,lift=((+L.h||0)+(+L.hv||0))*Math.cos(Math.PI/6),foot=project(e.x,e.y).y,top=lift+peak(head,o,1);if(!fin(top)||!(top>0))return null;const side=lift+peak(rest,o,L.card&&L.A.mirror<0?-1:1,(half+BESIDE.gap*zoom)/k);return [foot-top*k,fin(side)&&side>top?foot-side*k:null];}
/* 날개·무기는 BESIDE.wait 초 넘게 버틸 때만 피한다(휘두르느라 잠깐 치켜든 칼에 이름이 튀지 않게). 방금 나타난 보스는 바로 */
function put(q,C,n){const deep=G(()=>crownOf(q.e,String(q.e.name||'').length*5.6),null),is3=!!deep;let head=is3?deep[0]:G(()=>headOf(q.e,C,n),null);if(!fin(head)&&q.k!==undefined)return;const b=q.b,on=b&&b.is3===is3&&q.t>=b.t&&q.t-b.t<.5;q.s=null;if(is3&&deep[1]!==null&&deep[1]<head){q.s=on?b.s??q.t:-9;if(q.t-q.s>=BESIDE.wait)head=deep[1];}
  const want=fin(head)?clamp(q.y-(head-LIFT.gap*zoom),is3?-LIFT.max*zoom:0,LIFT.max*zoom):0;let k=want;
  if(on){const d=q.t-b.t;k=want>b.k?Math.min(want,b.k+LIFT.up*zoom*d):Math.max(want,b.k-LIFT.down*zoom*d);}q.k=k;lifts.set(q.e,{t:q.t,k,is3,s:q.s});q.c.point=[q.c.point[0],q.y-k,...q.c.point.slice(2)];}
function raise(e,c,C,n){const q={e,c,t:T(),y:c.point[1],b:lifts.get(e),style:c.style};put(q,C,n);if(pend.size>8)pend.clear();pend.set(e,q);return q;}
/* 이 파일보다 바깥에서 도는 층(보스 크기 맞춤 R1435)은 이름을 쓴 뒤에 몸 그림만 키운다 → 화면으로 넘어가는 순간 마지막 몸으로 한 번 더 맞춘다. 렌더러마다 한 번만 감싼다 */
const pend=new Map(),drawn=new WeakSet();
function settle(C){for(const [e,q] of pend)if(C.includes(q.c)){put(q,C,0);if(q.c.style===q.mine)q.c.style=q.style;/* 막대에 가려 이 파일이 비운 것만 되돌려 다시 잰다. 스킬 이름이 떠서 다른 층이 비운 것은 그대로 둔다 */line(e,q.c);}pend.clear();}
function atRender(){const S=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);if(!S||typeof S.render!=='function'||drawn.has(S))return;drawn.add(S);const base=S.render;S.render=like(function(f,...a){if(pend.size&&Array.isArray(f?.commands))try{settle(f.commands);}catch(x){fail(x);}return base.call(this,f,...a);},base);}
/* 보스가 나타나 싸우는 동안 단상의 'C · 기억의 전투' 안내는 할 일이 없고 보스 몸과 겹치므로 쉰다 */
function rest(C,n){const t=T(),d=t-bossAt,hide=d>=0&&d<=.5;for(let i=n;i<C.length;i++){const c=C[i];if(c?.kind!=='text'||!HINT.test(c.text||''))continue;if(hide||across(c,t))c.style={...c.style,globalAlpha:0};}}
/* R1654: 중간보스와 싸우는 동안에는 안내를 쓸 수 있으니 숨기지 않고, 글자가 그 몸을 가로지르는 동안만 쉰다. 떨어진 뒤 REST 초가 지나야 돌아와 경계에서 깜빡이지 않는다 */
const REST=.6;let crossAt=-9;
function across(c,t){const [x,y]=c.point||[];if(fin(x)&&fin(y)&&(G(()=>room.enemies,[])||[]).some(e=>{const b=e.midboss&&!e.boss&&alive(e)&&bodies.get(e);if(!b||!(t>=b.t&&t-b.t<.5))return false;const q=project(e.x,e.y);return Math.abs(x-q.x)<b.half*zoom+c.text.length*4+2&&y>q.y-b.up*zoom&&y-11<q.y;}))crossAt=t;return t>=crossAt&&t-crossAt<REST;}
function noteName(e,C,n){for(let i=C.length-1;i>=n;i--){const c=C[i];if(c?.kind!=='text'||c.text!==e.name||!fin(c.point?.[1]))continue;let q=null;if(alive(e)){bossAt=T();q=raise(e,c,C,n);}line(e,c);if(q&&c.style!==q.style)q.mine=c.style;return;}}
function line(e,c){const t=T(),b=seen.get(e),up=project(e.x,e.y).y-c.point[1];seen.set(e,{t,up:b&&t>=b.t&&t-b.t<.5?Math.max(up,b.up-(t-b.t)*60):up});
  /* 휴대폰처럼 낮은 화면에서는 이 줄이 보스 체력 막대 뒤로 반쯤 들어간다. 막대에 같은 이름이 있으니 겹치는 동안은 쓰지 않는다 */const [x,y]=c.point,half=String(e.name||'').length*5.6;if(prefs.on&&covered(x-half,y-11,x+half,y+3))c.style={...c.style,globalAlpha:0};}
/* 지금 풀 물건을 앞에서 덮는 몹은 그림만 옅게 한다(때리려는 몹은 공격이 읽히게 덜). 여럿이 한자리에 겹치면 뒤에 겹친 몹을 겹친 수만큼 더 옅게 해야 물건이 비친다. 맨 앞 하나는 혼자일 때만큼 남겨 적이 있는 줄 알게 한다(앞이던 몹은 뒤집힐 만큼 앞서야 바뀐다). 보스·중간보스와 체력 막대는 그대로. 툭 바뀌지 않게 1초에 VEIL.speed 만큼씩 옮긴다 */
const VEIL={over:[.42,.29,.25],swing:[.75,.68,.55],speed:3},veils=new WeakMap(),bodies=new WeakMap();let pile={t:-1,n:0,front:null};
/* 몹이 지난번에 실제로 그려진 키와 반폭(발 자리 기준, 화면 배율로 나눔). 키가 영웅의 두 배 가까운 몹은 발이 한참 아래여도 몸으로 물건을 덮는다. 칸의 빈 여백만큼 줄여 잡는다 */
function measure(e,C,n){let up=0,half=0;const q=project(e.x,e.y);for(let i=n;i<C.length;i++){const c=C[i],P=c?.points;if(c?.kind!=='image'||c.owner?.kind!=='enemy'||!Array.isArray(P)||P.length<4)continue;for(const p of P){up=Math.max(up,q.y-p[1]);half=Math.max(half,Math.abs(p[0]-q.x));}}if(fin(up)&&fin(half)&&up>0)bodies.set(e,{t:T(),up:up*.85/zoom,half:half*.6/zoom});}
function covers(e){if(e===act.e||e.boss||e.midboss||!alive(e))return false;const a=artOf(act.row);if(!a)return false;const u=Math.SQRT2*TILE*zoom,b=bodies.get(e),h=G(()=>actorHeight(),66*zoom),up=b?b.up*zoom:h,half=Math.max(h*.2,b?Math.min(b.half*zoom,h):0),q=project(e.x,e.y);
 return act.spots.some(s=>{if(s.broke!=null)return false;const o=project(s.x+s.ox,s.y+s.oy);return q.y>o.y-2&&q.y-up<o.y-(a.top||1)*u*.2&&Math.abs(q.x-o.x)<a.scale*.3*u+half;});}
function heap(t){const list=(G(()=>room.enemies,[])||[]).filter(covers),deep=q=>q.x+q.y+(q===pile.front?.2:0);return {t,n:list.length,front:list.reduce((a,b)=>!a||deep(b)>deep(a)?b:a,null)};}
function veil(e){const t=T(),b=veils.get(e),live=act?.phase==='live'&&prefs.on;if(!live&&!b)return 1;let to=1;
 if(live&&covers(e)){if(pile.t!==t)pile=heap(t);to=(e.attack||e.rangedWindup>0||e.r1210?.mode?VEIL.swing:VEIL.over)[e===pile.front?0:clamp(pile.n-1,0,2)];}
 const was=b?b.k:1,d=VEIL.speed*clamp(b?t-b.t:0,0,.1),k=to<was?Math.max(to,was-d):Math.min(to,was+d);if(k>=1&&to===1)veils.delete(e);else veils.set(e,{t,k});return k;}
function thin(C,n,k){for(let i=n;i<C.length;i++){const c=C[i];if(c?.kind==='image')c.style={...c.style,globalAlpha:(c.style?.globalAlpha??1)*k};}}
function nameLine(e){if(!e?.boss)return null;const y=project(e.x,e.y).y,b=seen.get(e),t=T();if(b&&t>=b.t&&t-b.t<.5)return y-b.up;const h=G(()=>actorHeight(),66*zoom)*(+e.combatProfile?.spriteRect?.height||1.7)*(+e.defScale||1)*(e.r205Enraged?1.06:1);return y-clamp(+e.visualLiftPx||0,0,h*.65)-h-6;}
function clear(x,y,w,k){const e=act?.e,line=alive(e)?nameLine(e):null;if(line===null)return y;const q=project(e.x,e.y),half=String(e.name||'').length*5.6;if(Math.abs(x-q.x)>half+w/2+4||y+9*k<line-11||y-13*k>line+3)return y;return line-12-9*k;}
/* 단상 위에 선 물건의 이름은 엔진이 단상에 쓰는 'C · 기억 표식' 과 같은 자리다. 먼저 그려진 그 안내가 이름과 겹치면 쉰다 */
const HINT=/ · (?:기억의 전투|기억 표식|복원한 기억)$/;
function hush(x,y,w,k){const C=ctx.commands;if(!Array.isArray(C))return;for(const c of C)if(c?.kind==='text'&&Array.isArray(c.point)&&HINT.test(c.text||'')&&Math.abs(c.point[0]-x)<w/2+c.text.length*4+6&&Math.abs(c.point[1]-y)<16*k)c.style={...c.style,globalAlpha:0};}
/* 렉: 글자 폭을 장면마다 재면 브라우저가 글꼴 모양을 매번 다시 셈한다(클라우드 3ms) → 2초에 한 번만. 글꼴이 늦게 와도 곧 맞는다 */
const widths=new Map();function wideOf(t){const k=ctx.font+t,n=T(),w=widths.get(k);if(w&&n>=w[1]&&n-w[1]<2)return w[0];if(widths.size>40)widths.clear();const v=ctx.measureText(t).width;widths.set(k,[v,n]);return v;}
/* R4183: 나란히 선 물건 둘의 같은 이름이 옆으로 포개져 한 줄로 엉겼다 → 겹치면 앞 차례 하나만 쓴다. 그것이 부서지면 다음 것이 이름을 얻는다 */
function twinOf(list,s,at,w,k){for(const o of list||[]){if(o===s)return false;if(o.broke!=null||o.fade!=null)continue;const a=at(o),b=at(s);if(Math.abs(a.x-b.x)<w+6&&Math.abs(a.y-b.y)<18*k)return true;}return false;}
const twin=(s,w,k)=>twinOf(act?.spots,s,o=>project(o.x+o.ox,o.y+o.oy),w,k);
function text(s,x,y){const row=s.row,k=clamp(zoom,.8,1.3);ctx.save();try{ctx.font='800 '+Math.round(15*k)+'px "Nanum Myeongjo","Malgun Gothic",serif';ctx.textAlign='center';ctx.fillStyle='#f6dc98';ctx.shadowColor='#000';ctx.shadowBlur=5;const wide=wideOf(name(row));y=under(x,clear(x,y,wide,k),wide,k);if(!twin(s,wide,k)&&!titled(x,y,wide,k)&&!chipped(x,y,wide,k)){hush(x,y,wide,k);ctx.fillText(name(row),x,y);}ctx.shadowBlur=0;
  const v=row.verb==='stand'?(act?.held||0)/RULE.stand:s.hits/s.need;if(row.verb!=='step'&&v>0){const w=44*k,h=3*k;ctx.fillStyle='rgba(8,10,14,.8)';ctx.fillRect(x-w/2-1,y+5*k-1,w+2,h+2);ctx.fillStyle='#f3dfa8';ctx.fillRect(x-w/2,y+5*k,w*clamp(v,0,1),h);}}finally{ctx.restore();}}
/* R1655: 3D 기록기는 물건 그림(bodyPath)을 발 자리에 똑바로 세우고 바닥과 앞뒤를 견준다 → 발 줄 아래쪽(받침 앞쪽·앞쪽 말뚝·바닥 무늬의 아래 절반)이 바닥 속으로 들어가 반듯하게 잘렸다.
   방금 그린 명령을 발 줄에서 둘로 나눠 아래쪽만 바닥에 눕힌다. 화면 자리·크기·투명도는 그대로다.
   그림자는 몸보다 먼저 그리게 한다(몸은 order 0). 뒤에 그리면 몸 둘레의 옅은 번짐이 쓴 깊이에 막혀 네모난 밝은 띠가 남았다. */
function lay(C,n,y,path){for(let i=n,m=C.length;i<m;i++){const c=C[i],P=c?.points,S=c?.sourceRect,o=c?.owner;if(o?.r329Shadow){c.order=-.5;continue;}if(c?.kind!=='image'||!o||o.bodyPath!==path||o.groundAligned||!P||!S||!String(c.sourcePath||'').includes(path))continue;
  const top=P[0][1],low=P[3][1],cut=Math.floor(S[3]*(y-top)/(low-top));if(!(cut>0&&cut<S[3]))continue;const line=top+(low-top)*cut/S[3];
  C.push({...c,key:c.key+':floor',order:C.length,owner:{...o,id:o.id+':floor',bodyPath:undefined,groundAligned:true},sourceRect:[S[0],S[1]+cut,S[2],S[3]-cut],points:[[P[0][0],line],[P[1][0],line],P[2],P[3]]});
  c.sourceRect=[S[0],S[1],S[2],cut];c.points=[P[0],P[1],[P[2][0],line],[P[3][0],line]];}}
function paint(p){const s=p?.r1640;if(!s)return false;if(!prefs.on)return !s.mark;
 try{const t=T(),a=artOf(s.row);if(!a)return true;if(s.mark&&!ask(a.path))return false;/* 그림이 오기 전에는 원래 표식을 그린다 */const wait=s.mark&&s.broke==null&&act?.spots[0]!==s;const f=frameOf(s,t),al=s.fade!=null?clamp(1-(t-s.fade)/RULE.fade,0,1):wait?RULE.dim:1,q=project(s.x,s.y),o=project(s.x+s.ox,s.y+s.oy),z=zoom,pool=DATA().ART.pool,ready=ask(a.path);
  const shake=!calm()&&t-s.hitAt<.16&&s.broke==null?Math.sin((t-s.hitAt)*90)*3*z:0;
  const draw=()=>{if(s.row.verb!=='cut'&&!wait&&pool&&ask(pool.path))cell(pool,f,q.x,q.y,al*(s.row.verb==='stand'?.7+.3*clamp((act?.held||0)/RULE.stand,0,1):.85),false,s.row.verb==='stand'?1:.8);
   if(ready&&!(s.row.verb==='cut'&&G(()=>window.__STORYWORLD_FIRST_BOSS_R2460__.owns(),false)===true)){/* R2460: 첫 보스 무대에서는 진짜 뿌리가 이 자리에 선다 */const C=Array.isArray(ctx.commands)?ctx.commands:null,n=C?C.length:0;cell(a,f,o.x+shake,o.y,al,s.flip);if(C)lay(C,n,o.y,a.path);}if(s.broke==null&&s.fade==null&&!wait&&!cinema()){const y=o.y-(a.top||1)*Math.SQRT2*TILE*z-8*z;/* 서는 물건은 거기 선 영웅이 이름을 덮지 않게 머리 위에 쓴다 */text(s,o.x,s.row.verb==='stand'?Math.min(y,q.y-G(()=>actorHeight(),66*z)-8*z):y);}};
  if(!s.mark)MUST()?.tether?.(s,act);if(typeof ctx.scope==='function')ctx.scope({id:'prop:'+p.id,kind:'prop',x:s.x+s.ox,y:s.y+s.oy,bodyPath:a.path,alive:true},draw);else draw();stats.draws++;}catch(e){fail(e);}return true;}
// ── 얹기 ── 첫 tick 뒤에 얹어 다른 덧씌우기보다 바깥에서 본다
let installed=false;
const like=(w,b)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};
function install(){if(installed)return;installed=true;
 {const base=basicAttack;basicAttack=like(function(...a){let s=null;if(act)try{if(!(player.attackCD>0)&&started&&!modal&&!loading&&player.hp>0&&!waitingSwing())s=pick(r=>nearestEnemy(r));}catch(e){fail(e);}return s?swing(this,base,s,a.slice(1)):base.apply(this,a);},base);}
 {const base=nearestEnemy;nearestEnemy=like(function(...a){return turned()?null:base.apply(this,a);},base);}
 {const base=liveEnemies;liveEnemies=like(function(...a){return turned()?[]:base.apply(this,a);},base);}
 {const base=storyAim22;storyAim22=like(function(...a){return aim&&turned()?angleTo(aim.s):base.apply(this,a);},base);}
 {const base=hitEnemy;hitEnemy=like(function(e,v,...a){let n=v;if(holds.size)try{const h=holds.get(e);if(h&&h.mul>1&&h.until>T()&&v>0)n=v*h.mul;}catch(x){fail(x);}if(v>0&&e)n=G(()=>MUST().take(act,e,n),n);return base.call(this,e,n,...a);},base);}
 {const base=hurt;hurt=like(function(d,src,...a){const inv=+player?.invincible||0,why=String(player?.invReason||''),who=src?G(()=>{const e=act?.e||DATA().bossOf(room);return e&&by(src,e)?e:null;},null):null,r=base.call(this,who?G(()=>MUST().deal(act,who,d),d):d,src,...a);try{if(r==='parried')reward(src,false);else if(r==='invulnerable'&&why==='블링크 회피'&&inv>=RULE.blink-RULE.just)reward(src,true);}catch(e){fail(e);}return r;},base);}
 {const base=tickEnemies;tickEnemies=like(function(...a){if(!holds.size)return base.apply(this,a);const was=[];try{const t=T();for(const [e,h] of holds)if(h.until>t&&alive(e)){was.push([e,e.graceUntil,h]);halt(e);e.graceUntil=t+1;}}catch(e){fail(e);}
  try{return base.apply(this,a);}finally{for(const [e,g,h] of was){e.graceUntil=g;e.x=h.x;e.y=h.y;}}},base);}
 if(typeof drawEnemy==='function'){const base=drawEnemy;drawEnemy=like(function(e,...a){const C=e&&Array.isArray(ctx?.commands)?ctx.commands:null,n=C?C.length:0,out=base.call(this,e,...a);if(C)try{if(e.boss)noteName(e,C,n);else{const k=veil(e);if(e.midboss||act?.phase==='live'&&prefs.on)measure(e,C,n);if(k<1)thin(C,n,k);}}catch(x){fail(x);}return out;},base);}
 if(typeof drawObjective==='function'){const base=drawObjective;drawObjective=like(function(...a){const C=Array.isArray(ctx?.commands)?ctx.commands:null,n=C?C.length:0,out=base.apply(this,a);if(C)try{rest(C,n);}catch(x){fail(x);}return out;},base);}
 const R=window.__STORYWORLD_PERF_GROUPS_R266__;if(typeof R?.registerPropRenderer==='function')R.registerPropRenderer(paint);else{const base=drawProp;drawProp=like(function(p,...a){return paint(p)?undefined:base.call(this,p,...a);},base);}}
if(typeof tick==='function'){const base=tick;tick=like(function(...a){const out=base.apply(this,a);try{if(!installed)install();atRender();step();}catch(e){fail(e);}G(study,null);return out;},base);}
window.__STORYWORLD_BOSS_GIMMICK_R1640__=Object.freeze({revision:REV,RULE,twinOf,on:f=>{if(typeof f==='function')heard.push(f);},open:e=>openOf(e,true),stagger:e=>openOf(e,false),nameLine:e=>nameLine(e),wide:t=>wideOf(t),nameLift:e=>lifts.get(e)?.k||0,under,
 /* 이 구역의 조작 안내(물건 이름표와 같은 말). 기믹을 쓰지 않는 방이면 null */how:id=>allowed()&&artOf(DATA().rowOf(room))&&DATA().HOW[id]||null,
 active:()=>act&&act.phase==='live'?{stage:act.stage,zone:act.room.id,label:name(act.row),verb:act.row.verb,left:act.left,progress:act.held/RULE.stand,until:act.until,n:act.n||0,spots:act.spots.map(s=>({x:s.x,y:s.y,hits:s.hits,need:s.need,done:s.broke!=null}))}:null,
 peek:()=>act,finish:()=>solve(false),giveUp,set:v=>{prefs.on=typeof v==='boolean'?v:v?.on!==false;if(!prefs.on)forget();try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};},
 inspect:()=>({revision:REV,prefs:{...prefs},installed,phase:act?.phase||null,holds:holds.size,stats:{...stats},lastError})});
})();
