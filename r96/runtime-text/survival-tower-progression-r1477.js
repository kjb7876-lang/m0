// SW-R1477 – progression for the existing R1431 Survival north portal.
// Runs, attempts and credits are volatile; no story/save-slot/modded boss writes.
(()=>{'use strict';
const KEY='storyworld.r1477.tower', REV='R1477-r1431-1';
if(window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__)return;
const G=(f,d)=>{try{return f()??d;}catch(_){return d;}};
const SV=()=>window.__STORYWORLD_SURVIVAL_R600__,HD=()=>window.__STORYWORLD_HERO_DEFENSE_R720__;
const COST=45,REFUND=25;
const LEVELS=[1,3,5,8,11,14,18,22,26,30],REWARDS=[35,50,70,95,120,150,190,230,280,340];
const DIFF=Object.freeze({easy:[1,.9],normal:[0,1],hard:[-1,1.25],nightmare:[-2,1.5]});
const HERO=Object.freeze({hunter:0,slayer:0,hwando:1,gunner:2,seoha:3,neon:4,lauren:5,michaela:6});
const NEED=Object.freeze({vital:0,power:0,ward:0,tempo:0,coreMax:0,coreRegen:0,coreDmg:0,blink:1,coreHeal:1,resonance:2,coreRate:2,special:3,coreRange:3,heroMechanic:4,heroEcho:5,coreShots:5});
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const number=v=>Number.isSafeInteger(v)&&v>0?v:1;
const diff=name=>has(DIFF,name)?DIFF[name]:DIFF.normal;
function reqLevel(f,d){f=number(f);return f===1?1:Math.max(1,(LEVELS[f-1]??30+4*(f-10))+diff(d)[0]);}
function reward(f,d,first){f=number(f);const value=Math.round((REWARDS[f-1]??340+60*(f-10))*diff(d)[1]);return first?value:Math.max(10,Math.round(value*.6));}
const needHero=id=>has(HERO,id)?HERO[id]:null;
const needSkill=k=>{const id=typeof k==='string'?k.split(':').pop():'';return has(NEED,id)?NEED[id]:0;};
function enabled(){return G(()=>JSON.parse(localStorage.getItem(KEY)||'{}')?.on!==false,true);}
function solo(S){
 return !!(S?.active&&!S.over&&!S.multi&&!S.guest&&!G(()=>SV().coop.multi(),false)
   &&G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),'off')==='off'
   &&G(()=>SV().wings.S(),null)===S&&G(()=>SV().wings.on(),false));
}
function base(S){return solo(S)&&S.ready===true&&G(()=>SV().here(),false)&&G(()=>layer,'')==='STORY'
  &&G(()=>!!room.survivalR600&&!room.survivalR600.duelR1430&&!room.towerR1431,false)&&!G(()=>loading,false);}
const runs=new WeakMap(),visits=new WeakMap();
function stateFor(S){let r=runs.get(S);if(!r){r={cleared:0,east:new Set(),queue:[],active:null};runs.set(S,r);}return r;}
function flush(S,r){
 if(!base(S))return false;
 for(const a of r.queue){
  if(a.paid)continue;
  if(a.credits&&!G(()=>HD().give(a.credits)===true,false))return false;
  a.paid=true;r.cleared=Math.max(r.cleared,a.cleared);
 }
 r.queue.length=0;return true;
}
const current=()=>G(()=>SV().wings.S(),null);
function northReady(){const S=current();return enabled()&&base(S)&&!G(()=>SV().wings.busy(),false)&&G(()=>player.hp>0,false);}
function begin(){
 if(!northReady())return null;
 const S=current(),r=stateFor(S);if(r.active||!flush(S,r))return null;
 const nf=r.cleared+1,floor=number(S.lv)>=reqLevel(nf,S.diff)?nf:Math.max(1,r.cleared);
 const token=Object.freeze({floor,origin:G(()=>room.id,null)});
 visits.set(token,{S,r,cleared:r.cleared,credits:0,paid:false,seen:new WeakSet()});r.active=token;
 return token;
}
function active(token){const a=token&&visits.get(token);return a&&a.r.active===token&&solo(a.S)?a:null;}
function check(token,floor){const a=active(token);if(!a)return {ok:false,level:1};
 const lv=reqLevel(floor,a.S.diff);return {ok:floor<=a.cleared+1&&number(a.S.lv)>=lv,level:lv};}
function clear(token,stage,boss){
 const a=active(token);
 if(!a||!stage?.towerR1431||G(()=>room,null)!==stage||!boss?.towerR1431||!(boss.deadRecorded||boss.hp<=0)||a.seen.has(stage))return false;
 const f=stage.towerInfoR1431?.floor,prev=a.cleared;
 if(!Number.isSafeInteger(f)||f<1||f>prev+1||!check(token,f).ok)return false;
 a.seen.add(stage);a.cleared=Math.max(prev,f);a.credits+=reward(f,a.S.diff,f>prev);
 G(()=>SV().towerXp(+boss.xpR3020>0?+boss.xpR3020:90,reqLevel(f,a.S.diff),f>prev),0);/* R3020: 탑도 무한생존 레벨·패시브 포인트를 키운다 */return true;
}
function abandon(token){const a=token&&visits.get(token);if(!a||a.r.active!==token)return false;a.r.active=null;return true;}
function returned(token,oldStage){
 const a=active(token);
 if(!a||!base(a.S)||G(()=>room,null)===oldStage)return false;
 a.r.queue.push(a);abandon(token);
 flush(a.S,a.r);
 return true;
}
function eastClear(S,i){
 if(!enabled()||!base(S)||!Number.isSafeInteger(i)||i<0)return false;
 const t=G(()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__.pure.eastAt(i),null);
 if(!t)return false;const r=stateFor(S);const before=r.east.size;r.east.add(i);return r.east.size!==before;
}
function playing(){const S=current();if(!enabled()||!solo(S))return null;const r=stateFor(S);flush(S,r);return r;}
function heroLock(id,main){
 const r=playing(),n=needHero(id);if(!r||id===main||n===null||n<=r.cleared+r.east.size)return null;
 return {need:n,have:r.cleared+r.east.size};
}
function filterOffers(cards){const r=playing();return r&&Array.isArray(cards)?cards.filter(c=>c&&needSkill(c.key||c.id)<=r.cleared+r.east.size):cards;}
function randomPool(ids,main){const r=playing();if(!r||!Array.isArray(ids)||!base(current()))return [];
 const kills=r.cleared+r.east.size;
 return ids.filter(id=>id!==main&&needHero(id)!==null&&needHero(id)<=kills);
}
function summary(){const r=playing();if(!r||!base(current()))return null;
 const S=current(),next=r.cleared+1;return {kills:r.cleared+r.east.size,tower:r.cleared,east:r.east.size,next,level:reqLevel(next,S.diff),current:number(S.lv),cost:COST,refund:REFUND};}
window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__=Object.freeze({revision:REV,enabled,northReady,begin,active:token=>!!active(token),check,clear,abandon,returned,eastClear,heroLock,filterOffers,randomPool,summary,pure:Object.freeze({reqLevel,reward,needSkill,needHero,COST,REFUND})});
})();
