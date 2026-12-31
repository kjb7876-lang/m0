/* R4370 — 층계가 서 있는 방은 소용돌이나 홀로 선 문 대신 그 층계를 걸어 올라 넘나든다(사용자 2026-12-31 "계단이 조형물로 있으면 그걸로 넘나들게 해 사실감있게").
 *  · ROWS 한 줄 = 한 방: 다음 길·이전 길이 어느 층계인지. 자리는 꾸밈 자료(R1633)의 층계 판정 상자에서 읽으므로 층계를 옮기면 따라간다.
 *  · 다음 길 자리(exit)를 층계 첫 단 앞으로 옮긴다 → 길찾기 화살표·길잡이·되돌아온 자리·저장이 모두 같은 값을 읽는다.
 *  · C 를 누르면 1초쯤 걸어 오른 뒤 원래 넘어가기(R103)를 그대로 부른다. 영웅의 진짜 자리는 층계 앞에 두고 그림만 층계 위로 옮긴다.
 *  층계 없는 방은 건드리지 않는다. 끄기: localStorage storyworld.r4370.stairs = '0'. Canonical source; copied by scripts/sync-r99.py. */
(()=>{'use strict';
if(window.__STORYWORLD_STAIRS_R4370__)return;
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},on=G(()=>localStorage.getItem('storyworld.r4370.stairs'),null)!=='0';
const ROWS={'sz115-S02-1':{portal:'s2_stairup_n'},'sz115-S02-2':{portal:'s2_stairup_n',back:'s2_stairup_w'}};
//  GAP: 첫 단에서 서는 자리까지, DEEP·RISE: 문턱까지 들어가는 칸과 오르는 높이(칸), WALK·CLIMB: 층계 앞까지·오르는 초
const GAP=.45,DEEP=2.55,RISE=1.26,WALK=.18,CLIMB=.92,STILL=.2,DOWN=.95,LAND=.62/* 내려서는 시간 가운데 층계 위에 있는 몫 */,REACH={portal:2.6,back:1.9},FONT='700 16px "Nanum Myeongjo","SWFace","Noto Serif KR",Batang,serif';
const stats={climbs:0,arrivals:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const still=()=>G(()=>settings.reducedMotion,false)===true||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false),smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u);};

// ── 자리 ──
const stairs=new Map();
function stairsOf(id){if(!on||!ROWS[id])return null;let S=stairs.get(id);if(S)return S;const D=window.__STORYWORLD_SAMONG_SET_DATA_R1620__,z=D?.zone?.[id];if(!z)return null;S={};
 for(const[k,name]of Object.entries(ROWS[id])){const p=z.props.find(q=>q[0]===name),b=D.art?.[name]?.[7]?.[0];if(!p||!b)return null;const n=/_n$/.test(name),dir=n?[0,-1]:[-1,0];// 오르는 쪽
  S[k]={x:n?p[1]+(b[0]+b[2])/2:p[1]+b[2]+GAP,y:n?p[2]+b[3]+GAP:p[2]+(b[1]+b[3])/2,dir,line:p[1]+p[2]/* 층계 그림이 선 깊이(x+y) */};}
 stairs.set(id,S);return S;}
const zoneId=r=>r?.samongR103?.zone||null,here=()=>stairsOf(zoneId(G(()=>room,null)));
if(on){const Z=window.__STORYWORLD_SAMONG_ZONES_R115__;if(Z){
 const layout=(z,...a)=>{const L=Z.layout(z,...a);try{const S=stairsOf(z.id);if(S){const X=L.samongR103;if(S.portal){X.exit={x:S.portal.x,y:S.portal.y};X.centre={...X.exit};}if(S.back)L.entry={...L.entry,x:S.back.x-S.back.dir[0]*.5+S.back.dir[1]*-1.2,y:S.back.y-S.back.dir[1]*.5-S.back.dir[0]*1.2}/* 층계 옆으로 비켜 선다: 곧장 앞은 맞은편 벽에 영웅이 가린다 */;}}catch(e){fail(e);}return L;};
 const hudText=(r,z)=>{const h=Z.hudText(r,z);if(!stairsOf(z.id))return h;return{...h,text:r.samongR103?.portal?'층계가 열렸습니다 · 층계 앞에서 '+key():h.text,unlock:String(h.unlock).replace(/다음 문$/,'위로 가는 층계')};};
 window.__STORYWORLD_SAMONG_ZONES_R115__=Object.freeze({...Z,layout,hudText});}}
const key=()=>G(()=>KR291.i,'C')||'C',coarse=()=>G(()=>matchMedia('(pointer:coarse)').matches,false);

// ── 오르기 ──
/* 다른 덧씌우개가 모두 놓인 뒤(가장 바깥)에 감싼다 */const hooks=[];
let climb=null,gone=null,arrive=null,seated=null,left=null;
const markOf=(r,k)=>r?.props?.find(p=>p?.samongR103===k&&p.visible!==false);
function seat(){const r=G(()=>room,null);if(r===seated)return;seated=r;climb=null;gone=null;arrive=null;const S=here();if(!S)return;const b=markOf(r,'back');if(b&&S.back){b.x=S.back.x;b.y=S.back.y;}
 // 층계로 넘어왔으면 층계에서 내려서는 모습으로 나타난다
 if(left!==null&&G(()=>time,0)-left<8&&!still())for(const s of Object.values(S))if(Math.hypot(player.x-s.x,player.y-s.y)<2.2){arrive={room:r,s,u:0};stats.arrivals++;break;}left=null;}
function nearest(S){let best=null,bd=1e9;for(const p of room.props){const k=p?.samongR103;if(!k||p.visible===false)continue;const d=Math.hypot(p.x-player.x,p.y-player.y);if(d<(k==='portal'?REACH.portal:REACH.back)&&d<bd){best=p;bd=d;}}
 return best&&S[best.samongR103]&&(best.samongR103!=='portal'||room.samongR103.portal)?S[best.samongR103]:null;}
let passing=false;
hooks.push(()=>{if(typeof interact!=='function')return;const base=interact;interact=function(...a){if(!passing)try{seat();if(climb)return;const S=here();if(S&&!G(()=>modal||loading||G(()=>storyScene,null),false)&&player.hp>0){const s=nearest(S);if(s){arrive=null;climb={room,who:player,s,x:player.x,y:player.y,t:0,at:G(()=>time,0),life:still()?STILL:WALK+CLIMB,still:still()};stats.climbs++;return;}}}catch(e){climb=null;fail(e);}return base.apply(this,a);};
 const pass=()=>{const c=climb;climb=null;if(!c||player!==c.who)return;left=G(()=>time,0);gone=c;/* 넘어가기 전 글이 뜨는 동안에도 영웅은 문 안에 있다 */passing=true;try{interact();}finally{passing=false;}};
 if(typeof tick==='function'){const tickBase=tick;tick=function(...a){
  if(climb){G(()=>{route=[];command=null;});if(!(player.invincible>.3))player.invincible=.3;}
  const r=tickBase.apply(this,a);
  try{seat();const now=G(()=>time,0),free=!G(()=>modal||loading,false);
   if(arrive){if(free&&!G(()=>document.querySelector('[data-r1138]'),null)/* 넘어가는 그림이 걷힌 뒤부터 */)arrive.u+=Math.min(.1,Math.max(0,now-(arrive.at??now)))/DOWN;arrive.at=now;if(arrive.u>=1)arrive=null;}
   if(gone){if(player!==gone.who||!(player.hp>0)||free&&(gone.t+=Math.min(.1,Math.max(0,now-gone.at)))>gone.life+.4)gone=null;else gone.at=now;}
   if(climb){const dt=Math.min(.1,Math.max(0,now-climb.at));climb.at=now;if(player!==climb.who||!(player.hp>0))climb=null;else{player.x=climb.x;player.y=climb.y;if(free&&(climb.t+=dt)>=climb.life)pass();}}}catch(e){climb=null;fail(e);}
  return r;};}});
//  그림을 옮길 화면 거리와 진하기
function shift(){const z=G(()=>zoom,1)||1,to=(s,d,h)=>{const q=project(s.x+s.dir[0]*d,s.y+s.dir[1]*d);return[q.x,q.y-h*41.64*z];},p=project(player.x,player.y);
 const c=climb||gone;if(c&&player===c.who&&!c.still){const w=smooth(c.t/WALK),u=Math.min(1,Math.max(0,(c.t-WALK)/CLIMB)),e=u*.86+smooth(u)*.14,n=Math.min(1,e/.88),q=to(c.s,GAP*Math.min(1,u*5)+DEEP*n,RISE*n),f=to(c.s,0,0);const at=u>0?q:[p.x+(f[0]-p.x)*w,p.y+(f[1]-p.y)*w];return{dx:at[0]-p.x,dy:at[1]-p.y,near:smooth((u-.5)/.24),into:Math.min(1,Math.max(0,(u-.74)/.12)),line:c.s.line,dir:c.s.dir};}
 //  내려서기: 먼저 층계 가운데 줄을 밟고 내려온 뒤, 첫 단 앞에서 진짜 자리까지 걷는다
 if(arrive&&arrive.room===G(()=>room,null)){const s=arrive.s,u=arrive.u,k=1-Math.min(1,u/LAND),e=k*.8+smooth(k)*.2,v=smooth((u-LAND)/(1-LAND)),q=to(s,DEEP*.55*e,RISE*.55*e),w=[player.x-s.x,player.y-s.y],l=Math.hypot(...w);return{dx:(q[0]-p.x)*(1-v),dy:(q[1]-p.y)*(1-v),dir:u>LAND&&l>.3?w.map(c=>c/l):s.dir.map(c=>-c)};}
 return null;}
//  2D 그림은 점을 옮기고, 3D 영웅(R1302)은 명령 주인의 자리(x·y·renderHeight)를 읽으므로 같은 화면 자리가 되게 함께 옮긴다. k 만큼 화면 앞으로 당기고 그만큼 높여(화면 자리는 같다) 층계 그림(R448 덮개 포함)보다 늘 앞에 선다.
//  문턱에서는 당기던 깊이를 풀어 층계 그림 뒤로 넘긴다: 문틀·벽·문 안의 어둠이 영웅과 무기를 앞부터 차례로 가린다
function depth(m,k){if(!m.near)return k;const at=v=>(m.line+v-player.x-player.y)/2,n=Math.min(k,at(1.3));return m.into>0?at(1.3-2.9*m.into):k+(n-k)*m.near;}
const main=()=>(climb||gone||arrive)&&!player?.r720Ally&&!player?.r949Summon;
function pose(m,fn){const p=player,keep=[p.moving,p.moveVX150,p.moveVY150,p.direction];p.moving=true;p.moveVX150=m.dir[0];p.moveVY150=m.dir[1];p.direction=m.dir[0]+m.dir[1]<0?'back':'front';try{return fn();}finally{[p.moving,p.moveVX150,p.moveVY150,p.direction]=keep;}}
const moved=()=>{if(!main())return null;try{return shift();}catch(e){fail(e);return null;}};
hooks.push(()=>{if(typeof draw!=='function')return;const base=draw;draw=function(...a){const m=moved();return m?pose(m,()=>base.apply(this,a)):base.apply(this,a);};});
hooks.push(()=>{if(typeof drawHero!=='function')return;const base=drawHero;drawHero=function(...a){const m=moved();if(!m||!Array.isArray(ctx?.commands))return base.apply(this,a);if(m.into>=1)return;/* 문 안으로 다 들어갔다: 문틀 위로 칼끝이 남지 않는다 */const from=ctx.commands.length;
 try{return pose(m,()=>base.apply(this,a));}finally{try{const z=G(()=>zoom,1)||1,o=project(player.x,player.y),q=project(player.x+1,player.y-1),d=m.dx/(q.x-o.x),k=depth(m,Math.abs(d)+1),h=(34*k-m.dy/z)/41.64,own=new Map();
  for(let i=from-1;i>=0&&ctx.commands[i].owner?.kind==='contact';i--){const c=ctx.commands[i];if(c.style)c.style={...c.style,globalAlpha:0};}/* 먼저 깔린 발 그늘(R1582) */
  for(let i=from;i<ctx.commands.length;i++){const c=ctx.commands[i];if(Array.isArray(c.points))c.points=c.points.map(v=>[v[0]+m.dx,v[1]+m.dy]);const w=c.owner;if(w&&Number.isFinite(w.x+w.y)){if(!own.has(w))own.set(w,{...w,x:w.x+d+k,y:w.y-d+k,renderHeight:(+w.renderHeight||0)+h});c.owner=own.get(w);}
   const flat=c.kind!=='image'||!!w?.kind&&w.kind!=='hero';/* 바닥 그늘·발밑 고리는 층계 위에서 허공에 뜬다 */if(flat&&c.style)c.style={...c.style,globalAlpha:0};}}catch(e){fail(e);}}};});
// ── 보이는 것 ── 열린 층계는 위에서 새어 내리는 빛과 작은 글자로만 알린다
const MARK=/^r103:(portal|back):/;
function glow(x,y,rx,ry,rgb,a){ctx.save();try{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.translate(x,y);ctx.scale(rx/30,ry/30);const g=ctx.createRadialGradient(0,0,0,0,0,30);g.addColorStop(0,'rgba('+rgb+',.5)');g.addColorStop(.45,'rgba('+rgb+',.2)');g.addColorStop(1,'rgba('+rgb+',0)');ctx.fillStyle=g;ctx.fillRect(-30,-30,60,60);}finally{ctx.restore();}}
function sign(s,kind){const z=G(()=>zoom,1)||1,next=kind==='portal',a=next?.9+.1*(still()?0:Math.sin(G(()=>time,0)*1.6)):.5,top=project(s.x+s.dir[0]*(DEEP+GAP),s.y+s.dir[1]*(DEEP+GAP)),mid=project(s.x+s.dir[0]*1.9,s.y+s.dir[1]*1.9),rgb='255,214,150';
 const put=(id,fn,o)=>ctx.scope?ctx.scope({id:'r4370:'+id+':'+kind,x:s.x,y:s.y,...o},fn):fn();
 const m=climb||gone?moved():null,b=m&&(climb||gone).s===s?a*(1-(m.near||0)):a;/* 들어가는 영웅이 문 안의 빛을 가린다 */
 put('light',()=>{if(b>0)glow(top.x,top.y-(RISE+1.05)*41.64*z,44*z,56*z,rgb,b);glow(mid.x,mid.y-RISE*.6*41.64*z,64*z,44*z,rgb,a*.5);},{kind:'pickup',ownerType:'player',groundAligned:false,lightShadowApproved:true});
 if(!climb&&!gone&&!arrive&&player.hp>0&&Math.hypot(player.x-s.x,player.y-s.y)<REACH[kind])put('key',()=>{const t=(coarse()?'버튼':key())+' · '+(next?'층계 오르기':'이전 구역으로'),f=project(s.x,s.y),y=f.y+66*z/* 체력 줄 아래. 문틀 위는 화면 어둠에 글자가 반으로 가라앉는다 */;ctx.save();try{ctx.font=FONT;ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(t).width+20,x=f.x-w/2;
   ctx.fillStyle='rgba(8,10,16,.88)';ctx.fillRect(x,y-13,w,26);ctx.fillStyle='rgba(214,180,112,.8)';ctx.fillRect(x,y-13,w,1);ctx.fillRect(x,y+12,w,1);ctx.fillStyle='#ffe9b8';ctx.fillText(t,f.x,y);}finally{ctx.restore();}},{kind:'pickup',ownerType:'player',groundAligned:false,lightShadowApproved:true});}
hooks.push(()=>{if(typeof drawProp!=='function')return;const base=drawProp;drawProp=function(p,...a){const m=p&&typeof p.id==='string'&&MARK.exec(p.id);if(m){const S=here();if(S?.[m[1]]){try{sign(S[m[1]],m[1]);}catch(e){fail(e);}return;}}return base.apply(this,[p,...a]);};});
hooks.push(()=>{if(typeof drawObjective!=='function')return;const base=drawObjective;drawObjective=function(...a){if(here()?.portal)return;return base.apply(this,a);};});
hooks.push(()=>{if(typeof toast!=='function')return;const base=toast;toast=function(t,...a){if(typeof t==='string'&&/열렸습니다\. 가까이에서 .+누르세요\.$/.test(t)&&here()?.portal)t='위로 가는 층계가 열렸습니다. 층계 앞에서 '+key()+'를 누르세요.';return base.call(this,t,...a);};});
const install=()=>{for(const f of hooks.splice(0))try{f();}catch(e){fail(e);}};
if(on){if(G(()=>document.readyState,'')==='loading')document.addEventListener('DOMContentLoaded',install);else install();}
window.__STORYWORLD_STAIRS_R4370__=Object.freeze({revision:'R4371-stairs-walk-2',enabled:()=>on,owns:r=>!!stairsOf(zoneId(r))?.portal,stairsOf,climbing:()=>climb?{t:climb.t,life:climb.life}:null,arriving:()=>arrive?arrive.u:null,inspect:()=>({on,stats:{...stats},lastError})});
})();
