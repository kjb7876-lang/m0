// R1441 판정 규칙(측정 결과 → 위반 목록). 오버레이(props-align-r1441.js)와 따로 적어 둔다 — 검사가 구현을 베끼지 않게.
export const LOCK_FLAG=/^(r840NPC|r840Amb|r75NPC|r75NarrativeNPC|r74Door|r81WardDoor|terrainWall|r115Clue|r115Stmt|r105Record|samongR103|interactive|name|label|solid|r406Boss|sinArtZone|sinArtKey|sinFurniture|r730House|r414Building)$/;
export const LOCK_ID=/chest|door|npc|:clue|wall|objective|stmt|portal|:back:|altar|exit|dais|lantern|save|purge|quest|r840|r1430|r600|core|orb|gem/i;
export const LOCK_ART=/(^|\/)props\.png|materials\.png|(^|\/)walk-|idle\d|chest|atlas|^npc\//i;
export const WALLFLAT=/noticeboard|bulletin|(^|[-_/])board|notice|(^|[-_/])frame|portrait|painting|poster|window|(^|[-_/])sign([-_.]|$)|banner|plaque|calendar|tapestry|blackboard|chalkboard/i;
export const WALLFURN=/locker|cabinet|shelf|shelves|bookcase|wardrobe|cupboard/i;
export const FLOATOK=/stone|fragment|shard|glow|flame|cloud|ghost|echo|r106fx|orb|clock|lift|lamp|light|halo|spirit|soul|wisp|eye/i;
export const NATURE=/tree|pine|stump|fern|moss|boulder|rock|bush|grass|weed|reed|root|vine|bramble|thorn|mushroom|coral|kelp|log|cliff/i;
const name=q=>((q.src||q.art||'').split('/').pop())+' '+(q.deco?.kind||'');
export const cat=q=>{const s=name(q);if(WALLFURN.test(s))return 'furn';if(WALLFLAT.test(s))return 'flat';return 'free';};
export const locked=q=>/^(lift|stairs)$/.test(q.deco?.kind||'')||q.solid||q.flags.some(f=>LOCK_FLAG.test(f))||LOCK_ID.test(q.id)||LOCK_ART.test(q.src||q.art||'');
export function violations(r,q){const v=[],c=cat(q),w=q.wall,back=Math.min(w.mx,w.my),out=r.indoor!=='indoor'&&!/hotel|hospital|clinic|ward|school|class|house|kitchen|room|hall|chapel|vault|lab/i.test(r.style||'');
 // 그 밖 장식은 실내·폭 2칸 미만만 본다(바깥 가장자리의 집·나무·바위는 걸을 수 없는 곳에 일부러 세운 풍경)
 const big=q.wt>=2||/house|hut/i.test(q.src||q.art||'');if(c==='free'&&(out||big))return v;
 if(c==='free'){if(q.inWall&&!NATURE.test(name(q)))v.push('inWall');else if(!q.inWall&&q.fpr<.15&&!NATURE.test(name(q)))v.push('embed');
  if(q.lift>0&&!FLOATOK.test(name(q)))v.push('float');}
 if(c==='flat'){if(back>.6)v.push('flatNoWall');else{const side=w.my<=w.mx?'my':'mx',want=side==='my'?.5:-.5;
   const sl=q.art?q.slope:(q.deco?.face==='x'?.5:q.deco?.face==='y'?-.5:0);if(sl==null||Math.abs(sl-want)>.15)v.push('flatAngle');}}
 if(c==='furn'){if(back>1.2)v.push('furnNoWall');if(q.lift>0)v.push('furnFloat');if(q.inWall)v.push('inWall');}
 if(q.nearT<1.0&&c!=='flat')v.push('onTransit');if(c!=='flat'&&q.corr&&q.wt>=.6)v.push('corridor');return v;}
export function judge(r,{skipRoom=/^ep1b06$/}={}){const bad=[];if(skipRoom.test(r.room))return bad;
 for(const q of r.props){if(!q.drew||locked(q))continue;const v=violations(r,q);if(v.length)bad.push({id:q.id,art:q.src||q.art,v,x:q.x,y:q.y,wall:q.wall,lift:q.lift,slope:q.slope});}return bad;}
