// R200 — 사몽 일반 몹 잔영(사용자 2026-11-01 "적당히 서사에 맞게 이미지 보고 이름 부여해서 배치"; 앞서 "꼭두각시 자아는 사몽부터 가끔씩").
//  Drive 시트 01~06(사용자 업로드)에서 따낸 16종(assets/r200/shades, scripts/r200-samong-shades.py)을 사몽 구역 서사에 맞춰 나눈다:
//   S-01 꿰맨 장미의 집: 식탁의 마네킹 잔영·기운 누더기 골렘 / S-02 밤의 출석부: 검은 태양의 학교 순찰자·면도날 종이 아이
//   S-03 흑과 백: 흑백 잔상의 투사·관람석 거울의 잔영·검은 고리의 대련생 / S-04 감정의 탑: 화형식당 앞치마 식객·박수치는 객석의 잔영·불면병동 무안 환자·금박 박제 망자
//   S-05 경성의 밤: 호외 신문의 밀고자 잔영·물감 철로의 유령 승객 / S-06 디스토피아: 두족류 생체기계 침공병·폐선로 태엽 군단병·변이된 사냥개 괴수
//  R203 — 시트 07·08(사용자 업로드) 6종을 사몽역행(제11부) 구역에: RB 두 개의 의자와 세 잔의 물: 카이로 회랑의 시계침 수문장 잔영 / RE 네 번째 나팔: 승전식 제복 마네킹 잔영
//   RF 다섯 번째 나팔: 낚싯바늘 원고지 망령 / RG 일곱 번째 나팔: 일곱 나팔의 빈 소매 잔영·검은 공방의 용광로 박제공 잔영·검은 제단의 전선 망자 잔영(이동 1~6칸·공격 7~11칸)
//  · 사몽 구역의 일반 몹(보스·중간보스·페르소나·탑·꿰맨 인형 제외) 중 85%는 그 구역 잔영 그림·이름으로, 15%는 꼭두각시 자아로 남긴다(몹 id 해시로 고정).
//    S-06 의 상대 초인·지휘 개체(R184 전용 그림)와 S-07 페르소나 구역은 건드리지 않는다.
//  · 그림만 바꾼다: 엔진 그림 선택 사슬(__STORYWORLD_STORY_COMBAT_R54__.frameFor)에 칸을 내주면 엔진 drawEnemy 가 그린다(체력바·대상 표시·기록기 깊이 그대로).
//    1~5칸 이동(왕복), 6~11칸 공격(공격 진행도), 서 있을 때 1~2칸 느리게. 그림은 오른쪽을 본다 → 영웅 쪽으로 뒤집는다.
//  · 판정·체력·공격·보상·저장은 그대로. storyworld.r200.shades {on:false,puppetShare:.15} 로 조절.
(()=>{'use strict';
if(window.__STORYWORLD_SAMONG_SHADES_R200__)return;
const REV='R203-shades-2-r1189b-r1522',KEY='storyworld.r200.shades',INDEX='assets/r200/shades/index.json';
let prefs={on:true,puppetShare:.15};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={assigned:0,puppetKept:0,frames:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
let idx=null,byZone={};
// R1188 — 칸이 좁아 공격 칸이 양옆으로 잘리던 잔영을 Dots CX-0164CR 새 시트(칸 256×256, 같은 11칸 순서)로 바꾼다(사용자 11-19 "너무 심각한것들은 다시 재창조해서 개선 적용해").
//  원래 경로·칸은 m.r1188Orig 에 남긴다. 끄기: storyworld.r200.shades {uncut:false}. 손질: scripts/r1188-uncut-shades.py
const UNCUT=Object.freeze({
 'tram-passenger':Object.freeze({path:'assets/r1188/shades/tram-passenger.webp',cell:[256,256],pivot:[106.5,236],visibleHeight:159}),
 'cephalopod-invader':Object.freeze({path:'assets/r1188/shades/cephalopod-invader.webp',cell:[256,256],pivot:[134,236],visibleHeight:157.9}),
 'mannequin':Object.freeze({path:'assets/r1188/shades/mannequin.webp',cell:[256,256],pivot:[128,236],visibleHeight:163.6}),
 // R1189 — 나머지 6종(CX-0164CR CR05·07·08·10·11·12). 새 시트는 이동 0~4·공격 5~10 으로 그려 왔다 → 역행(RB·RE·RF·RG) 4종은 칸 나눔도 새 시트를 따른다.
 'ring-sparrer':Object.freeze({path:'assets/r1189/shades/ring-sparrer.webp',cell:[256,256],pivot:[123,236],visibleHeight:159}),
 'clockwork-legionary':Object.freeze({path:'assets/r1189/shades/clockwork-legionary.webp',cell:[256,256],pivot:[124.5,236],visibleHeight:158.1}),
 'fishhook-manuscript':Object.freeze({path:'assets/r1189/shades/fishhook-manuscript.webp',cell:[256,256],pivot:[121.8,236],visibleHeight:158.6,move:[0,1,2,3,4],attack:[5,6,7,8,9,10]}),
 'clockhand-warden':Object.freeze({path:'assets/r1189/shades/clockhand-warden.webp',cell:[256,256],pivot:[120.8,236],visibleHeight:160.4,move:[0,1,2,3,4],attack:[5,6,7,8,9,10]}),
 'wire-bound-dead':Object.freeze({path:'assets/r1189/shades/wire-bound-dead.webp',cell:[256,256],pivot:[129.2,236],visibleHeight:164.8,move:[0,1,2,3,4],attack:[5,6,7,8,9,10]}),
 'parade-mannequin':Object.freeze({path:'assets/r1189/shades/parade-mannequin.webp',cell:[256,256],pivot:[133.5,236],visibleHeight:165.9,move:[0,1,2,3,4],attack:[5,6,7,8,9,10]})});
const uncut=m=>{const u=prefs.uncut!==false&&UNCUT[m.id];if(!u)return m;return {...m,r1188Orig:{path:m.path,cell:m.cell,pivot:m.pivot,visibleHeight:m.visibleHeight,move:m.move,attack:m.attack},path:u.path,cell:u.cell.slice(),pivot:u.pivot.slice(),visibleHeight:u.visibleHeight,move:(u.move||m.move).slice(),attack:(u.attack||m.attack).slice()};};
// R1545 — 아직 원본 시트를 쓰던 잔영 다섯. 원본 시트에서 몸마다 다시 모은 나팔수(칸이 몸 가운데를 지나 서 있을 땐 반쪽, 공격할 땐 불길만 나왔다)와, 칸 끝에서 뚝 끊기던 공격 잔상의 끝을 옅게 한 넷. 손질: scripts/r1545-recut-shades.py
//  받기 전에는 원래 시트로 그린다(빈 순간 없음). uncut:false 면 원래 시트.
const RECUT=Object.freeze({
 'empty-sleeve-trumpet':Object.freeze({path:'assets/r1545/shades/empty-sleeve-trumpet.webp',cell:[320,200],pivot:[90,160.64],visibleHeight:150,move:[0,1,2,3],attack:[4,5,6,7,8]}),
 'mono-fighter':Object.freeze({path:'assets/r1545/shades/mono-fighter.webp',cell:[130,184],pivot:[71.19,180.51],visibleHeight:150}),
 'mirror-shade':Object.freeze({path:'assets/r1545/shades/mirror-shade.webp',cell:[114,170],pivot:[52.05,156.72],visibleHeight:150}),
 'extra-informant':Object.freeze({path:'assets/r1545/shades/extra-informant.webp',cell:[129,189],pivot:[61.13,155.04],visibleHeight:150}),
 'paper-child':Object.freeze({path:'assets/r1545/shades/paper-child.webp',cell:[139,198],pivot:[73.64,188.18],visibleHeight:150})});
// 새 시트는 그릴 때마다 설정을 보고 고른다(set({uncut:false}) 가 새로고침 없이 바로 먹게 — 검수 메모 11-19).
const UC=new Map();const live=m=>{if(!m||prefs.uncut===false||!UNCUT[m.id])return m;let v=UC.get(m);if(!v){v=uncut(m);UC.set(m,v);}return v;};
const RC=new Map();const recut=m=>{const r=m&&prefs.uncut!==false&&RECUT[m.id];if(!r||typeof readyImage!=='function')return m;
 if(!readyImage(r.path)){if(typeof ensureImages==='function')Promise.resolve(ensureImages([r.path])).catch(()=>{});return m;}
 let v=RC.get(m);if(!v){v={...m,...r,move:(r.move||m.move).slice(),attack:(r.attack||m.attack).slice()};RC.set(m,v);}return v;};
fetch(INDEX).then(r=>r.ok?r.json():null).then(j=>{if(!j?.mobs)return;idx=j;for(const m of j.mobs)(byZone[m.zone]=byZone[m.zone]||[]).push(m);}).catch(fail);
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return (h>>>0)/4294967296;};/* 끝 섞기(브라우저에서 비슷한 id 가 몰려 꼭두각시 15%가 0%로 나왔음) */
const objective=e=>/기억의 조각|단서|코어/.test(String(e?.name||''))||!!(e?.objective||e?.r162Shard||e?.r162Fragment);/* 깨는 목표물(세뇌당한 기억의 조각 등)은 몹이 아님 */
const major=e=>!!(e&&(e.boss||e.midboss||e.miniBoss||e.persona||e.cosmic||e.trial||e.r170Tower||e.r193Doll||e.samongMidR162||e.combatProfile?.major||/중간보스/.test(String(e.name||''))));
function zoneKey(){try{const x=typeof room==='object'?room?.samongR103:null;if(!x)return null;const m=/^sz115-(S0\d|R[A-G]|M|P)-/.exec(String(x.zone||''));return m?m[1].replace(/^S0/,'S-0'):(x.key||null);}catch(_){return null;}}
// SW-0032. 구역 번호와 실제 층수가 다르다. 추가 광장과 사념체는 기존 배치를 유지한다.
// 식당 마네킹은 다른 사몽과 무한생존에도 같은 이름이 있어 별도 이름으로 등록한다.
const towerNames=["젖은 배달 영수증의 잔영", "번호 없는 우편함 인식기", "4층 식당 · 규칙을 어기지 않는 마네킹", "구하지 못한 목소리", "기억을 담은 유리병", "박제된 비겁한 초상", "무너지는 복도의 질주자", "판자로 지은 빈집", "검은 빗물의 기록지", "같은 미소의 관객", "빼앗긴 이능의 껍데기", "눈먼 벽의 두드림", "기억을 태우는 땔감", "빈 의자의 제물"];
const towerRows=new Map();
function towerRow(e){
 const zone=typeof room==='object'&&room?.samongR103?.zone;
 const match=/^sz115-S04-(1[0-4]|[1-9])$/.exec(zone);
 if(!match||!String(e.id||'').startsWith('sm103:'+zone+':')&& !e.r1206Fill||
    e.samongPatrolR115||e.samongBoss||e.r1462||e.r193Tower||e.r75Tower||e.prop||e.object)return null;
 const number=+match[1],id='tm'+match[1].padStart(2,'0');
 if(towerRows.has(id))return towerRows.get(id);
 const table=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies;
 if(!table)return null;
 const name=towerNames[number-1],dir='assets/r1463/tm/'+id.slice(2)+'/',sheets={};
 // 512칸 원본을 320칸으로 패킹. 소멸 중 떠오르는 의자를 바닥으로 끌어내리지 않는다.
 const chair=number===14?{idle_side:[478,480,482,481],walk_down:[479,474,481,477],
  atk_side:[482,478,476,484,481,478],atk_down:[486,485,489,485,482,483],
  atk_up:[480,481,486,487,480,482],hit_side:[484,484,480]}:null;
 for(const [k,n] of Object.entries({idle_side:4,walk_side:6,walk_down:4,walk_up:4,atk_side:6,atk_down:6,atk_up:6,hit_side:3,death_side:6})){
  const S=sheets[k]={path:dir+k+n+'.webp',n};
  if(chair?.[k])S.feet=chair[k].map(y=>Math.round(y*320/512));
 }
 const vis=chair?250:255;
 table['@samong:'+name]={name,game:name,own:1,anyRef:1,full:1,idle:[],block:[],cell:320,foot:305,cx:160,vis,sheets};
 // 방향 시트가 준비되는 동안에도 같은 인물의 대기 칸을 쓴다.
 const m={id,name,path:sheets.idle_side.path,cell:[320,320],pivot:[160,chair?300:305],visibleHeight:vis,move:[0,1,2,3],attack:[0,1,2,3]};
 towerRows.set(id,m);return m;
}
// R1522 — 사몽역행~엔딩 최종본(사용자 12-21) 대조: R-04 화형식당 구역(RB-4~6)은 원문 "군복 위로 새하얀 냅킨과 앞치마를 덧두른 손님들"·"기계적으로 박수"
//  → S-04 의 '화형식당 앞치마 식객'·'박수치는 객석의 잔영'(같은 화형식당 인물들). R-03 대합실(RB-1~3)은 시계침 수문장 그대로.
//  역행·엔딩 상승 맵 호위(tag g)는 원본 몹을 그대로 빌려 와 꼭두각시 몫 15% 가 남의 이름·그림(예: RB-6 에 맘몬 '칼날이 된 지폐')으로 나왔다 → 그 장 잔영으로.
const R04_ZONE=/^sz115-RB-[456]$/,R04_IDS=['diner-ghoul','applause-shade'];
function zoneId(){try{return String((typeof room==='object'?room?.samongR103?.zone:'')||'');}catch(_){return '';}}
function assign(e){if(!prefs.on||!idx||!e||e.r200Checked||!e.samongR103||major(e)||objective(e))return e?.r200Shade?byId(e.r200Shade):null;
 const tm=towerRow(e);
 if(tm){
  e.r200Checked=true;e.r200Shade=tm.id;e.r200OrigName=e.name;e.name=tm.name;
  if(e.profile)e.profile={...e.profile,name:tm.name};
  stats.assigned++;return tm;
 }
 const z=zoneKey(),r04=R04_ZONE.test(zoneId())?R04_IDS.map(byId).filter(Boolean):[],list=r04.length?r04:byZone[z];e.r200Checked=true;if(!list)return null;
 if(z==='S-06'&&/상대 초인|지휘 (개체|기체)/.test(String(e.name||'')))return null;
 const u=hash(e.id);if(u<prefs.puppetShare&&!(/^(R[A-G]|M)$/.test(z)&&/^sm103:[^:]+:g:/.test(String(e.id||'')))){stats.puppetKept++;return null;}
 const m=list[Math.floor(hash(e.id+':shade')*list.length)%list.length];e.r200Shade=m.id;e.r200OrigName=e.name;e.name=m.name;if(e.profile)e.profile.name=m.name;stats.assigned++;return m;}
// R3451: 몹을 만드는 도중에 먼저 그려져(actor3) 잔영·채택 그림·대타가 정해진 뒤 spawn 이 장의 기본 이름을 주면, 그림은 태엽 군단병인데 이름은 '외계 침공군'이 되어 새 3D 도 못 찾았다 → 이름을 새로 준 몹은 처음부터 다시 고른다
const PICKED=['r200Checked','r200Shade','r200OrigName','r380Checked','r380Mob','r389Renamed','r389From','r2291','r3450','r3450From','r248Key'];
function again(e){if(!e||!e.r200Checked&&!e.r380Checked&&!e.r2291)return;for(const k of PICKED)delete e[k];if(e.profile)e.profile={...e.profile,name:e.name};}
const byId=id=>towerRows.get(id)||idx?.mobs?.find(m=>m.id===id)||null;
const T=()=>typeof time==='number'?time:performance.now()/1000;
const STEP1563=(e,n,fps)=>window.__STORYWORLD_STEP_CLOCK_R1563__?.frame(e,n,fps)??T()*fps;/* R1563: 걸음 그림을 걸은 거리에 맞춤 */
function cellFor(e,m){const n=m.move.length;
 if(e.attack&&Number.isFinite(e.attack.elapsed)){const sh=e.attack.shape154||e.combatProfile?.attackShape||{},tot=Math.max(.2,(e.attack.castWindup150??sh.windup??.45)+(sh.active??.15)+(sh.recovery??.35));const u=Math.min(.999,Math.max(0,e.attack.elapsed/tot));return m.attack[Math.floor(u*m.attack.length)];}
 if(e.hp>0){/* R1547: 원거리 겨누기·쏘기(R1210)와 발사·휘두르기 자세(잠든 순찰자)도 공격 칸 — 걷기 칸으로 서서 때리던 것 */const A=m.attack,q=e.r1210?.mode,a=e.storyAttackStart5,b=e.storyAttackUntil5,t=T();
  if(q==='windup'||q==='fire')return A[q==='fire'?A.length>>1:0];
  if(e.storyAttackState5&&t<b&&t>=a-.35)return A[Math.min(A.length-1,Math.max(0,Math.floor((t-a+.35)/(b-a+.35)*A.length)))];}
 if(e.rangedWindup>0)return m.attack[Math.floor(T()*6)%3];
 if(!(e.hp>0)||e.hitTimer>0)return m.move[0];
 if(e.moving){const seq=n>1?[...Array(n).keys(),...Array.from({length:n-2},(_,i)=>n-2-i)]:[0],k=Math.floor((typeof STEP1563==='function'?STEP1563(e,seq.length,9):T()*9)+hash(e.id)*8)%seq.length;return m.move[seq[k]];}/* 왕복(0..n-1..1) */
 return m.move[Math.floor(T()*1.6+hash(e.id)*2)%2];}
function frameOf(e,m){const [cw,ch]=m.cell,[px,py]=m.pivot,vh=m.visibleHeight||150,k=cellFor(e,m);
 return {path:m.path,assetFrame:{sourceRect:[k*cw,0,cw,ch],pivot:[px,py],visibleHeight:vh},sourceAlphaCore:[k*cw,0,cw,ch],metricThreshold:16,sourcePixelsEdited:false,
  normalizedFullRectangleExtents:[-px/vh,-py/vh,(cw-px)/vh,(ch-py)/vh],r200Shade:m.id,flip:(()=>{const r444=window.__STORYWORLD_ENEMY_FACE_R444__?.left?.(e);return typeof r444==='boolean'?r444:!!(typeof player!=='undefined'&&player&&(player.x-player.y)<(e.x-e.y));})()};}
function install(){const S=window.__STORYWORLD_STORY_COMBAT_R54__;if(!S||typeof S.frameFor!=='function')return false;if(S.__r200)return true;
 window.__STORYWORLD_STORY_COMBAT_R54__=Object.freeze({...S,__r200:true,frameFor(e,f){try{let m=prefs.on?recut(live(assign(e))):null;/* R2291: 정리된 몹이면 색 변형이 대신 선다. R380 이 이름을 더 고른 뒤(그쪽이 assign 을 먼저 부른다)에 보도록 그릴 때만 묻는다 */if(m&&window.__STORYWORLD_MOB_ROSTER_R2291__?.see(e))m=null;if(m){
   if(typeof readyImage==='function'&&!readyImage(m.path)&&typeof ensureImages==='function')Promise.resolve(ensureImages([m.path])).catch(()=>{});
   stats.frames++;return frameOf(e,m);}}catch(err){fail(err);}return S.frameFor(e,f);}});return true;}
let tries=0;(function arm(){let ok=false;try{ok=install();}catch(e){fail(e);}if(!ok&&++tries<80)setTimeout(arm,250);})();
function set(p){prefs={...prefs,...p};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}}
window.__STORYWORLD_SAMONG_SHADES_R200__=Object.freeze({revision:REV,set,assign,again,zoneKey,uncut:Object.keys(UNCUT),inspect:()=>({revision:REV,prefs:{...prefs},loaded:!!idx,zones:Object.fromEntries(Object.entries(byZone).map(([k,v])=>[k,v.map(m=>m.name)])),stats:{...stats},lastError})});
})();
