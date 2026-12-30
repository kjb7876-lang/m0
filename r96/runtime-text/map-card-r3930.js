// R3930 다음 맵 그림 — 맵을 넘어갈 때(불러오는 창)와 난이도 창 뒤에, 옛 원화가 아니라 지금 게임 속 그 맵을 찍은 그림을 보인다.
// 사용자 2026-12-30 "맵넘어갈때 다음맵이미지나오는거 기존원화사용하지말고 현재 맵기준으로 알맞게 고품질로 나오게해줘".
//  · 그림은 assets/r3930/<맵>.webp(1600×900). 본편 64곳과 사몽·사몽역행 163구역 모두. 맵이나 소품이 바뀌면 r96/tools/r3930 으로 그 맵만 다시 찍는다(README).
//  · 사몽 구역은 본편 지역의 틀을 빌려 들어가므로 불러오는 창에 빌려 온 지역의 이름과 그림이 나왔다(예: 찻잔 안의 집 → '사몽 · 붉은 하이힐'). 이제 그 구역의 이름·장·그림이 나온다.
//  · 새 그림이 있는 맵은 옛 원화를 더는 받지 않는다(맵 하나에 평균 0.9MB, 큰 것은 3.6MB). 싸움터 바닥은 3D 지형이라 옛 원화를 쓰지 않는다.
//  · 맵에 들어온 뒤 한가할 때 다음 맵 그림 한 장만 미리 받아 둔다. 데이터 절약을 켠 기기에서는 미리 받지 않는다.
//  · 그림을 받지 못하면 예전 원화를 보인다. 끄기: localStorage storyworld.r3930.card = 'off'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MAP_CARD_R3930__)return;
const REV='R3930-map-card-1',KEY='storyworld.r3930.card',DIR='assets/r3930/',F=Object.freeze,G=(f,d=null)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const IDS=F(/*IDS*/['cult01','cult02','cult03','cult04','cult05','cult06','dist00','dist01','dist02','dist03','dist04','dist05','dist06','dreamRest','ep1a08','ep1a09','ep1a09b','ep1a10','ep1a11','ep1b01','ep1b02','ep1b03','ep1b04','ep1b05','ep1b06','ep1b06b','ep1b07','ep1b08','ep1b09','hando01','hando02','hando03','hub','kair01','kair02','kair03','kair04','kair05','kair06','kair07','kair08','kair09','kair10','last301','last302','last303','last304','last305','murder01','murder02','murder03','murder04','restEp1b','restHando','restKairo','restLast3','restU2','sz115-M-1','sz115-M-2','sz115-M-3','sz115-M-4','sz115-P-1','sz115-P-2','sz115-P-3','sz115-P-4','sz115-RA-1','sz115-RA-2','sz115-RA-3','sz115-RA-4','sz115-RA-5','sz115-RB-1','sz115-RB-2','sz115-RB-3','sz115-RB-4','sz115-RB-5','sz115-RB-6','sz115-RC-1','sz115-RC-2','sz115-RC-3','sz115-RC-4','sz115-RC-5','sz115-RC-6','sz115-RD-1','sz115-RD-2','sz115-RD-3','sz115-RD-4','sz115-RD-5','sz115-RD-6','sz115-RD-7','sz115-RE-1','sz115-RE-2','sz115-RE-3','sz115-RE-4','sz115-RF-1','sz115-RF-2','sz115-RF-3','sz115-RG-1','sz115-RG-10','sz115-RG-11','sz115-RG-2','sz115-RG-3','sz115-RG-4','sz115-RG-5','sz115-RG-6','sz115-RG-7','sz115-RG-8','sz115-RG-9','sz115-S01-1','sz115-S01-2','sz115-S01-3','sz115-S01-4','sz115-S01-5','sz115-S02-1','sz115-S02-2','sz115-S02-3','sz115-S02-4','sz115-S02-5','sz115-S02-6','sz115-S02-7','sz115-S02-8','sz115-S03-1','sz115-S03-2','sz115-S03-3','sz115-S03-4','sz115-S03-5','sz115-S03-6','sz115-S03-7','sz115-S04-1','sz115-S04-10','sz115-S04-11','sz115-S04-12','sz115-S04-13','sz115-S04-14','sz115-S04-2','sz115-S04-3','sz115-S04-4','sz115-S04-5','sz115-S04-6','sz115-S04-7','sz115-S04-8','sz115-S04-9','sz115-S05-1','sz115-S05-2','sz115-S05-3','sz115-S05-4','sz115-S05-5','sz115-S05-6','sz115-S06-1','sz115-S06-10','sz115-S06-11','sz115-S06-12','sz115-S06-13','sz115-S06-14','sz115-S06-15','sz115-S06-16','sz115-S06-17','sz115-S06-18','sz115-S06-19','sz115-S06-2','sz115-S06-20','sz115-S06-21','sz115-S06-22','sz115-S06-23','sz115-S06-3','sz115-S06-4','sz115-S06-5','sz115-S06-6','sz115-S06-7','sz115-S06-8','sz115-S06-9','sz115-S07-1','sz115-S07-2','sz115-S07-3','sz162-M-B','sz162-M-D','sz162-P-D','sz162-RA-B','sz162-RA-D','sz162-RB-B','sz162-RB-D','sz162-RC-B','sz162-RC-D','sz162-RD-B','sz162-RD-D','sz162-RE-B','sz162-RE-D','sz162-RF-B','sz162-RF-D','sz162-RG-B','sz162-RG-D','sz162-S-01-B','sz162-S-01-D','sz162-S-02-B','sz162-S-02-D','sz162-S-03-B','sz162-S-03-D','sz162-S-04-B','sz162-S-04-D','sz162-S-05-B','sz162-S-05-D','sz162-S-06-B','sz162-S-06-D','sz162-S-07-B','sz162-S-07-D','sz173-M-G','sz173-P-G','sz173-RA-G','sz173-RB-G','sz173-RC-G','sz173-RD-G','sz173-RE-G','sz173-RF-G','sz173-RG-G','sz173-S-01-G','sz173-S-02-G','sz173-S-03-G','sz173-S-04-G','sz173-S-05-G','sz173-S-06-G','sz173-S-07-G','u201','u202','u203','u204','u205','u206','village']/*IDS*/),HAS=new Set(IDS);
const on=G(()=>localStorage.getItem(KEY),null)!=='off',stats={cards:0,ahead:0,spared:0,fallback:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
// ── 순수 ── S = 사몽 상태 {active, ep, zone}, eps = 사몽 장들, zones = 장마다의 구역들
const src=id=>HAS.has(id)?DIR+id+'.webp':null;
function dream(def,S,eps,zones){if(!S?.active||!S.zone||!def)return null;const ep=eps?.[S.ep],z=ep&&ep.host===def.id&&(zones?.[S.ep]||[]).find(q=>q.id===S.zone);return z?{ep,z}:null;}
function card(def,S,eps,zones){if(!def)return null;const d=dream(def,S,eps,zones);if(!d)return {id:def.id,src:src(def.id),old:def.map||null};
 return {id:d.z.id,src:src(d.z.id),old:def.map||null,name:d.z.title,chapter:String(d.ep.chapter||'').split(/\s+[—–-]\s+/)[0]+' — '+d.ep.title};}
/** 앞으로 갈 맵 하나(지나온 맵은 이미 보았으므로 받지 않는다) */
function ahead(def,regs,S,eps,zones){if(!def)return [];const L=S?.active&&zones?.[S.ep]||[],n=L.findIndex(q=>q.id===S?.zone);if(n>=0){const q=L[n+1]||(zones[S.ep+1]||[])[0];return q?[q.id]:[];}
 const go=Object.values(def.exits||{}).map(i=>regs?.[i]).filter(r=>r&&r.index>def.index).sort((a,b)=>a.index-b.index)[0];return go?[go.id]:[];}
/** 불러오기 목록에서 그 맵의 옛 원화만 뺀다(새 그림이 있을 때만) */
function lighten(paths,def){return def?.map&&HAS.has(def.id)?paths.filter(p=>p!==def.map):paths;}
// ── 게임 ──
let kept=null;/* 이어하기: 저장된 사몽 구역. 사몽이 다시 켜지기 전까지만 쓴다 */
const state=()=>{const S=G(()=>window.__STORYWORLD_SAMONG_R103__.inspect().state,null);if(S?.active){kept=null;return S;}return kept;};
const eps=()=>G(()=>window.__STORYWORLD_SAMONG_R103__.episodes,[])||[],zonesNow=()=>{const Z=window.__STORYWORLD_SAMONG_ZONES_R115__;return eps().map(e=>G(()=>Z.chapter(e.key),[])||[]);};
const of=(def,isDream)=>{if(!on||!def)return def?{id:def.id,src:null,old:def.map||null}:null;const S=isDream?state():null,c=S?card(def,S,eps(),zonesNow()):card(def,null);if(c)stats.cards++;return c;};
/** 이어하기로 고른 저장: 사몽 구역이면 그 구역의 그림을 처음부터 보인다 */
function saved(raw){kept=null;const s=raw?.samongR103,def=G(()=>regionById[raw.zone],null);if(!def)return null;if(raw.layer==='DREAM'&&s?.active&&s.zone){const S={active:true,ep:s.ep,zone:s.zone};if(dream(def,S,eps(),zonesNow()))kept=S;}return of(def,!!kept);}
// 새 그림을 바로 건다(받는 동안은 창의 어두운 바탕, 옛 그림은 비치지 않음). 못 받으면 예전 그림으로 바꾼다
function put(el,c,U){el.dataset.map=c?.id||'';
 const set=(p,now)=>{/* 가림막(R1138)은 창을 베껴 간다 → 베낀 쪽도 함께 바꾼다 */for(const e of new Set([el,...document.querySelectorAll('.x-art[data-map="'+(c.id||'')+'"]')])){e.style.setProperty('background-image','url("'+U(p)+'")','important');e.classList.toggle('x-now',now);}};
 if(!c?.src){if(c?.old)set(c.old,false);return;}
 set(c.src,true);const im=new Image();im.onerror=()=>{stats.fallback++;if(c.old)set(c.old,false);};im.src=U(c.src);}
const got=new Set();
function warm(){if(!on||G(()=>navigator.connection.saveData,false)||G(()=>loading||modal,false))return;const def=G(()=>regionById[zone],null),S=G(()=>layer,'')==='DREAM'?state():null;
 for(const id of ahead(def,G(()=>regionById,{}),S,S?eps():[],S?zonesNow():[])){if(got.has(id)||!HAS.has(id))continue;got.add(id);stats.ahead++;const im=new Image();im.fetchPriority='low';im.onerror=()=>got.delete(id);im.src=G(()=>urlFor(DIR+id+'.webp'),DIR+id+'.webp');}}
function install(){if(typeof enterRegion!=='function'||typeof ensureImages!=='function'||typeof document==='undefined')return;
 // 옛 원화는 그 지역으로 들어가는 동안에만 목록에서 뺀다. 결과·순서·실패 처리는 엔진 것 그대로
 let going=null;const enter=enterRegion,load=ensureImages;
 ensureImages=function(paths,...a){try{if(on&&going&&Array.isArray(paths)){const q=lighten(paths,going);if(q.length<paths.length)stats.spared++;paths=q;}}catch(e){fail(e);}return load.call(this,paths,...a);};
 enterRegion=async function(id,...a){const before=going;going=G(()=>regionById[id],null);try{const r=await enter.call(this,id,...a);if(r)setTimeout(()=>{try{(window.requestIdleCallback||setTimeout)(()=>{try{warm();}catch(e){fail(e);}},{timeout:9000});}catch(e){fail(e);}},6000);return r;}finally{going=before;}};}
if(on)try{install();}catch(e){fail(e);}
window.__STORYWORLD_MAP_CARD_R3930__=F({revision:REV,KEY,DIR,IDS,of,saved,put,warm,pure:F({card,ahead,lighten}),inspect:()=>({revision:REV,on,stats:{...stats},ahead:[...got],kept,lastError})});
})();
