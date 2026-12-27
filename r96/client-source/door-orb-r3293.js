/* R3293 — 닫힌 진행 문 앞 안내와 포인트 구슬 줍기 연출(제미나이 663번 문서를 지금 게임과 대조해 비어 있던 것만).
 *  · 보스 구역 문·출구 문은 C 로 열어야 하는데 문에는 아무 글이 없고, 아래 안내 줄은 아직 못 가는 다음 지역을 '워프 ↘ 16m …' 로 가리켰다.
 *    → 누르기가 닿는 거리(3.2칸, R78 그대로)에서 문 위와 아래 줄에 누를 키를 적고, 다음 길이 열리기 전에는 '워프' 줄을 비운다.
 *  · 포인트 구슬은 밟으면 그냥 사라졌고 적이 떨어뜨린 구슬에는 소리도 없었다. → 있던 자리에서 영웅에게 빨려 들고, 그 구슬에만 줍는 소리를 낸다.
 *  판정·줍는 거리(R3294 부터 2칸)·점수·저장은 건드리지 않는다. 끄기: localStorage storyworld.r3293.feel = '0'. Canonical source; copied by scripts/sync-r99.py. */
(()=>{'use strict';
 if(window.__STORYWORLD_DOOR_ORB_R3293__)return;
 const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},on=G(()=>localStorage.getItem('storyworld.r3293.feel'),null)!=='0';
 const stats={labels:0,cleared:0,soaked:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
 const REACH=3.2,FX='r3293-soak',LAND='orb-land',LIFE=.4,GLOW=.09,FONT='700 16px "Nanum Myeongjo","SWFace","Noto Serif KR",Batang,serif';
 const phase=()=>G(()=>window.__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase,null)||null;
 // 지금 열 수 있고 손이 닿는 진행 문
 function doorNow(){if(!on||!G(()=>started&&!modal&&!loading&&player.hp>0,false))return null;const ph=phase(),exit=ph==='exit'||ph==='exitStory';if(!exit&&ph!=='door'&&ph!=='doorStory')return null;
  const id=exit?'door-2':room.exploration?.bossDoorId,d=room.exploration?.worldR74?.doors?.find(q=>q.id===id);if(!d||!(Math.hypot(player.x-d.x,player.y-d.y)<REACH))return null;
  // 먼저 만날 인물(R790)이나 곁일(R1093)이 남았으면 그쪽 안내가 맡는다
  if(G(()=>{const n=window.__STORYWORLD_NPC_R790__.inspect();return n.zone===room.id&&n.gate;},false)||G(()=>window.__STORYWORLD_QUEST_GATE_R1093__.inspect().left,0)>0)return null;return{d,name:exit?'출구 문':'보스 구역 문'};}
 const nextOpen=()=>G(()=>{const r=window.__STORYWORLD_ROUTES_R72__;return r.visibleDirections().some(k=>r.status(k).open);},true);
 const KEY=()=>G(()=>KR291.i,'C');
 if(on&&typeof updateHUD==='function'){const base=updateHUD;updateHUD=function(...a){const r=base.apply(this,a);try{const h=$('hint');if(h&&phase()){const q=doorNow();let t=h.textContent;if(q)t=q.name+' · '+KEY()+'를 눌러 열기';else if(/^워프 /.test(t)&&!nextOpen()){t='';stats.cleared++;}if(t!==h.textContent)h.textContent=t;}}catch(e){fail(e);}return r;};}
 // 문은 두 짝이 한 문이라 가운데 기둥의 문고리 높이가 한가운데다. 기록기에 strokeRect 가 없어 테는 가는 띠로 그린다.
 function label(q){const p=project(q.d.x,q.d.y),paint=()=>{const c=G(()=>matchMedia('(pointer:coarse)').matches,false),t=(c?'버튼':KEY())+' · 열기',y=p.y-48*zoom;
   ctx.save();ctx.font=FONT;ctx.textAlign='center';ctx.textBaseline='middle';
   G(()=>{const w=ctx.measureText(t).width+20,x=p.x-w/2;ctx.fillStyle='rgba(8,10,16,.88)';ctx.fillRect(x,y-13,w,26);ctx.fillStyle='rgba(214,180,112,.8)';ctx.fillRect(x,y-13,w,1);ctx.fillRect(x,y+12,w,1);});
   ctx.fillStyle='#ffe9b8';ctx.fillText(t,p.x,y);ctx.restore();};
  if(typeof ctx.scope==='function')ctx.scope({id:'r3293:door:'+q.d.id,kind:'pickup',ownerType:'player',x:q.d.x,y:q.d.y,groundAligned:false,lightShadowApproved:true},paint);else paint();stats.labels++;}
 // 렌더러가 exits 종류에는 시야 어둠을 입혀 판이 사라지므로 구슬과 같은 pickup 으로 그린다.
 // 엔진은 출구 층을 문보다 먼저 그린다 → 글은 문 그림 바로 뒤에. 그 문의 그림이 방에 없을 때만 출구 층에.
 if(on&&typeof drawProp==='function'){const base=drawProp;drawProp=function(p,...a){const r=base.apply(this,[p,...a]);if(p?.r74Door)try{const q=doorNow();if(q&&q.d.id===p.r74Door.id)label(q);}catch(e){fail(e);}return r;};}
 if(on&&typeof drawExits==='function'){const base=drawExits;drawExits=function(...a){const r=base.apply(this,a);try{const q=doorNow();if(q&&!room.props?.some(p=>p?.r74Door?.id===q.d.id))label(q);}catch(e){fail(e);}return r;};}
 // ── 구슬 ── 지난 틱에 있던 구슬이 사라졌고 내 줍기 기록에 올랐으면 주운 것
 let seenRoom=null,seen=new Map();const idOf=p=>p?.passivePointDropR64?p.pointDropIdR64:p?.r108Orb?.id;
 function watch(){const r=G(()=>room,null);if(!r?.props)return;const now=new Map();for(const p of r.props){const id=idOf(p);if(id)now.set(id,{x:p.x,y:p.y,path:p.path,drop:!!p.passivePointDropR64});}
  if(r===seenRoom&&seen.size){let claims=null,ring=false;for(const[id,o]of seen){if(now.has(id))continue;claims??=G(()=>window.__STORYWORLD_PROGRESSION_R62__.state(player).pointDropClaimsR64,null)||{};if(claims[id]!==true)continue;
    if(Array.isArray(effects)){effects.push({type:FX,x:o.x,y:o.y,path:o.path,age:0,life:LIFE},{type:LAND,x:o.x,y:o.y,path:o.path,age:0,life:LIFE+GLOW});stats.soaked++;}ring||=o.drop;}
   if(ring&&typeof sound==='function'&&G(()=>soundProfiles.pickup.length,0))sound('pickup');}
  seenRoom=r;seen=now;}
 // 살짝 떠올랐다가 점점 빨라지며 가슴으로 든다. 뒤에 잔상 둘(뒤로 갈수록 작게), 어두운 바닥에서 보이게 빛을 한 번 더 얹는다.
 function soak(f){const im=G(()=>readyImage(f.path).image,null);if(!im)return;const a=project(f.x,f.y),b=project(player.x,player.y),H=G(()=>actorHeight(),60),size=44*zoom;
  const paint=()=>{for(let i=2;i>=0;i--){const t=f.age-i*.03;if(t<0)continue;const u=Math.min(1,t/(LIFE-.02)),k=u*u*u,w=size*(1-.4*k)*(1-.25*i),x=a.x+(b.x-a.x)*k,y=a.y-size*.5-Math.sin(Math.PI*Math.min(1,u*1.3))*size*.55*(1-k)+(b.y-H*.55-a.y+size*.5)*k;
    ctx.save();ctx.globalAlpha=[1,.5,.28][i];ctx.drawImage(im,x-w/2,y-w/2,w,w);ctx.globalCompositeOperation='lighter';ctx.drawImage(im,x-w/2,y-w/2,w,w);ctx.restore();}};
  if(typeof ctx.scope==='function')ctx.scope({id:'r3293:soak:'+f.x+':'+f.y,kind:'pickup',ownerType:'player',x:player.x,y:player.y,groundAligned:false,lightShadowApproved:true},paint);else paint();}
 // 가슴에 닿는 순간 작은 빛 한 번
 function land(f){const u=(f.age-(LIFE-.02))/(GLOW+.02);if(u<0||u>=1)return;const im=G(()=>readyImage(f.path).image,null);if(!im)return;const b=project(player.x,player.y),y=b.y-G(()=>actorHeight(),60)*.55,w=(44+30*u)*zoom;
  const paint=()=>{ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.9*(1-u);ctx.drawImage(im,b.x-w/2,y-w/2,w,w);ctx.drawImage(im,b.x-w/4,y-w/4,w/2,w/2);ctx.restore();};
  if(typeof ctx.scope==='function')ctx.scope({id:'r3293:land:'+f.x+':'+f.y,kind:'pickup',ownerType:'player',x:player.x,y:player.y,groundAligned:false,lightShadowApproved:true},paint);else paint();}
 if(on&&typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);try{watch();}catch(e){fail(e);}return r;};}
 if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(f,...a){if(f&&(f.type===FX||f.type===LAND)){try{(f.type===FX?soak:land)(f);}catch(e){fail(e);}return;}return base.apply(this,[f,...a]);};}
 window.__STORYWORLD_DOOR_ORB_R3293__=Object.freeze({revision:'R3293-door-orb-1',enabled:()=>on,doorNow,inspect:()=>({on,stats:{...stats},lastError})});
})();
