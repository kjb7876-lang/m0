// R2291·R2292 일반 몹 정리(사용자 2026-12-25 "퀄리티올리기어려운 몹들은 과감히게임에서삭제해 … 퀄리티높은몹남긴다음 차라리 색깔놀이", "몹이름도 서사와형태에맞게하고").
// 옆모습 한 장뿐이던 몹 서른다섯 종은 나오지 않는다. 그 자리에 같은 분위기의 고품질 몹(앞·옆·뒤 원화)이 색을 바꿔 선다.
// 수·자리·체력·피해·공격 방식은 그대로(공격 방식을 고르는 이름은 combatName). 옛 그림 파일은 지우지 않는다: localStorage storyworld.r2291.roster {"on":false} 로 되돌아간다.
// 이름 열여덟 개는 보이는 글자만 생김새에 맞게 고친다(안쪽 이름·id·정본·녹음은 그대로).
(()=>{'use strict';if(window.__STORYWORLD_MOB_ROSTER_R2291__)return;const REV='r2291a',KEY='storyworld.r2291.roster';
let prefs={on:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={taken:0,baked:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const r=(as,tint,label,zone)=>Object.freeze({as,tint,label,zone});
const DROP=Object.freeze({
'설원 아래의 기계 다리':r('생체기계 악몽','snow','설원의 생체기계 악몽',/^cult05/),
'검은 뿌리 포획체':r('뿌리에서 쏟아진 잔영','ink','검은 뿌리의 잔영'),
'발소리 추적 잔영':r('뿌리에서 쏟아진 잔영','ash','발소리를 좇는 잔영'),
'포구 검은 안개':r('부정의 잔영','harbor','포구 검은 안개'),
'봉합 정원사 인형':r('기운 누더기 골렘','moss','이끼 낀 누더기 정원사'),
'식탁의 마네킹 잔영':r('박수치는 객석의 잔영','linen','식탁의 가면 잔영'),
'면도날 종이 아이':r('종이 형상','silver','면도날 종이 아이'),
'관람석 거울의 잔영':r('유리 망령','mirror','관람석 거울의 잔영'),
'흑백 잔상의 투사':r('다시 일으켜 세워진 도전자','bone','흑백 잔상의 도전자'),
'금박 박제 망자':r('박수치는 객석의 잔영','gold','금박 입은 객석의 잔영'),
'호외 신문의 밀고자 잔영':r('찢어진 사진의 망령','news','호외 신문의 밀고자 망령'),
'낫팔 잠복체':r('외계 침공군','rust','녹슨 침공군'),
'두족류 생체기계 침공병':r('외계 침공군','abyss','심해 침공군'),
'변이된 사냥개 괴수':r('폭격기억 사이보그 사냥개','blood','변이된 사이보그 사냥개'),
'심해 연산거수':r('안정화 집행체','abyss','심해 집행체'),
'원반 포획체':r('전쟁기억 정찰드론','bronze','포획 드론'),
'전선 절단자':r('폭격기억 사이보그 사냥개','steel','전선을 끊는 사냥개'),
'중장 광선포병':r('다음 자리를 노리는 사격','crimson','광선포 사수'),
'펄스 척후병':r('전쟁기억 정찰드론','pulse','펄스 정찰드론'),
'폐선로 태엽 군단병':r('태엽 수집자','verdigris','폐선로 태엽 병정'),
'포낭 곡사체':r('전쟁기억 정찰드론','venom','포낭 투하 드론'),
'프리즘 저격병':r('다음 자리를 노리는 사격','violet','프리즘 저격병'),
'녹슨 개찰구 수집체':r('태엽 수집자','scrap','녹슨 개찰구 수집자'),
'세 번째 잔의 강요체':r('정해진 시각에 도착하지 못한 발자국','amber','두 의자 사이의 발자국'),
'카이로 회랑의 시계침 수문장 잔영':r('시간수문장 01','bronze','카이로 회랑의 수문장 잔영'),
'금박 유리관 수확기':r('관람석의 시선','gold','금박 입은 관람석의 시선'),
'재주문 도장체':r('SUPER EGO 판결인장','seal','재주문 도장체'),
'승전식 제복 마네킹 잔영':r('되살아난 방패동료','khaki','승전식의 방패병'),
'허위 승전 훈장막':r('다음 자리를 노리는 사격','medal','거짓 훈장의 사수'),
'낚싯바늘 원고지 망령':r('찢어진 사진의 망령','paper','찢긴 원고지 망령'),
'비극 계량체':r('종이 형상','soot','비극을 적는 종이 형상'),
'검은 공방의 용광로 박제공 잔영':r('박제된 여우의 악마','furnace','용광로 박제 여우'),
'검은 제단의 전선 망자 잔영':r('이름 잃은 전우','iron','검은 제단의 전우'),
'인과 고리충':r('막힌 이름들','bronze','고리에 막힌 이름들'),
'일곱 나팔의 빈 소매 잔영':r('추녀의 한탄','brass','일곱 나팔의 빈 소매')});
const RENAME=Object.freeze({
'불길 속의 용':'불길 속의 용비늘 전사',
'개와 늑대의 시간':'해 질 녘의 늑대개',
'흑마법사의 저주창':'저주창을 든 흑마법사',
'복종 봉인구':'복종의 자물쇠 봉인구',
'최초명령 훈련파동':'최초명령 훈련기사',
'시간핵의 명령 파동':'시간핵의 명령 전령',
'시간핵의 명령 잔류':'시간핵의 잔류 전령',
'붕괴선 파수병':'붕괴선 파수탑',
'기억절제 연결자':'기억절제 바구니 연결자',
'무명 검흔':'이름 없는 칼날 종',
'빗속 횡단보도의 기억 잔향':'빗속 신호등의 기억 잔향',
'끊어진 통화의 인과 잔향':'꺼진 신호등의 인과 잔향',
'공실 표기 잔재':'빈방을 짊어진 잔재',
'기계재판 연결자':'기계재판 난간 연결체',
'얼굴 없는 학생':'얼굴 없는 학생의 책상',
'찢긴 호외의 잔향':'찢긴 호외 속 사람의 잔향',
'결말 접합체':'결말을 기워 입은 남자',
'다음 자리를 노리는 사격':'다음 자리를 노리는 사수'});
// 색: c 입힐 색, k 세기(0~1), b 밝기, t 대비. 명암은 원화 그대로 두고 색만 바꾼다.
const TINT=Object.freeze({
snow:{c:'#86a3b8',k:.7,b:1.26,t:1.02},ink:{c:'#54476a',k:.52,b:.8,t:1.08},soot:{c:'#5a5862',k:.7,b:.72,t:1.16},ash:{c:'#93979a',k:.8,b:1.26,t:1.06},harbor:{c:'#42657c',k:.5,b:.8,t:1.08},
abyss:{c:'#3c7270',k:.65,b:1.05,t:1.06},blood:{c:'#8a2f36',k:.58,b:1.12,t:1.08},
moss:{c:'#66764a',k:.5,b:.92,t:1.04},ivory:{c:'#c2b08a',k:.52,b:1,t:1.03},silver:{c:'#8aa0b8',k:.7,b:1.04,t:1.08},bone:{c:'#d9d6ce',k:.92,b:2,t:.92},gold:{c:'#bd9336',k:.56,b:1.16,t:1.06},
news:{c:'#87806f',k:.72,b:.86,t:1.12},bronze:{c:'#9a6a34',k:.56,b:1.14,t:1.06},steel:{c:'#8597a8',k:.8,b:1.62,t:1.08},crimson:{c:'#863c36',k:.52,b:.88,t:1.06},pulse:{c:'#4a7596',k:.52,b:1,t:1.05},
verdigris:{c:'#54796c',k:.55,b:.94,t:1.04},venom:{c:'#5c8a38',k:.62,b:1.04,t:1.05},violet:{c:'#64508a',k:.62,b:.84,t:1.08},rust:{c:'#96522c',k:.62,b:.98,t:1.06},amber:{c:'#b3803f',k:.5,b:1,t:1.05},
seal:{c:'#983c34',k:.58,b:.92,t:1.06},khaki:{c:'#80703c',k:.72,b:.98,t:1.05},paper:{c:'#b98f45',k:.62,b:1.2,t:1.02},furnace:{c:'#b85c30',k:.5,b:.96,t:1.08},iron:{c:'#56657c',k:.74,b:1.18,t:1.1},linen:{c:'#cfc7b6',k:.66,b:1.75,t:1},scrap:{c:'#7d3d2a',k:.74,b:.86,t:1.1},medal:{c:'#cf9f2e',k:.78,b:1.2,t:1.06},mirror:{c:'#90a9b5',k:.72,b:1.38,t:1.06},brass:{c:'#a88448',k:.55,b:.96,t:1.05}});
const SUF=/(?:\s*·\s*짙은 형상|\s+(?:\d+|증원|후속 증원|우두머리|추격대))+$/,PRE=/^(?:중간보스|출현 둥지|지역 수호자)\s*·\s*/;
const major=e=>!!(e.boss||e.midboss||e.persona||e.hero||e.r600Boss||e.r170Tower||e.r75Tower||e.r251Circle||PRE.test(String(e.name||'')));
const DREAM=/^사몽:/;
const rowOf=n=>{const s=String(n||'').replace(DREAM,''),k=s.replace(SUF,'').trim();return Object.hasOwn(DROP,s)?DROP[s]:Object.hasOwn(DROP,k)?DROP[k]:null;};
const coreOf=n=>{const s=String(n||'').replace(DREAM,'');return rowOf(s)&&Object.hasOwn(DROP,s)?s:s.replace(SUF,'').trim();};
/** R3450: 사몽의 그 장 몹이 아니면 그 장 몹의 색 변형 */
const THEME=()=>window.__STORYWORLD_THEME_MOBS_R3450__,plain=e=>String(e.name||'').replace(DREAM,'').replace(SUF,'').trim(),themeOf=e=>THEME()?.rowFor?.(e,plain(e))||null,ownBody=e=>THEME()?.owns?.(e,plain(e))===true;/* R3451 */
const tintOf=t=>TINT[t]||THEME()?.tints?.[t]||null;
/** 빠지는 몹이면 그 자리에 설 몹으로 바꾼다. 바꿨으면 true. */
function see(e){if(!prefs.on||!e||e.r2291||typeof e.name!=='string'||major(e))return false;if(ownBody(e))return false;const q=themeOf(e)||rowOf(e.name);if(!q||(q.zone&&!q.zone.test(String(typeof room==='object'&&room?room.id:''))))return false;
 const from=e.name;e.name=from.replace(coreOf(from),q.as);e.r2291={from,as:q.as,tint:q.tint,label:q.label};if(typeof e.r373Name==='string')e.r373Name=e.r373Name.replace(coreOf(from),q.as);if(e.profile)e.profile={...e.profile,name:e.name};
 e.r200Shade=null;e.r380Mob=null;stats.taken++;try{ahead(e.r2291);}catch(err){fail(err);}return true;}
/** 지금도 대신 선 몹인가 — 나중에 목표물('세뇌당한 기억의 조각' 석상)처럼 다른 것이 되면 제 그림·제 규칙으로 돌아간다 */
const active=e=>!!(prefs.on&&e?.r2291&&(String(e.name||'').includes(e.r2291.as)||e.r2291.keep&&String(e.name||'').includes(e.r2291.label)));
const combatName=e=>active(e)?e.r2291.from:e?.name;
/** 화면에 쓰는 이름 */
function label(e){const n=String((typeof e==='string'?e:e?.name)||'');if(!prefs.on)return n;if(typeof e==='object'&&active(e))return n.replace(e.r2291.as,e.r2291.label);if(e?.boss)return n;
 const p=(n.match(PRE)||[''])[0],k=n.slice(p.length).replace(SUF,'').trim();return Object.hasOwn(RENAME,k)?n.replace(k,RENAME[k]):n;}
const SIX=['walk_side','walk_up','walk_down','atk_side','atk_up','atk_down'],ART=new Map();
/** 대신 선 몹의 원화 표(R1377) */
function artOf(as){if(ART.has(as))return ART.get(as);const D=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies;if(!D)return null;const whole=q=>q&&SIX.every(s=>q.sheets?.[s]?.path);
 let v=[D['@samong:'+as],D['@name:'+as]].find(whole)||null;if(!v)for(const k in D)if((D[k].game===as||D[k].name===as)&&whole(D[k])){v=D[k];break;}if(v)ART.set(as,v);return v;}
// 색 입힌 시트: 게임 화면 필터가 아니라 따로 구운 그림이라 그리기 비용은 보통 그림과 같다. 오래 안 쓴 것부터 버린다.
const MAX=32,PAINT=new Map();
// R3560 렉: 시트 한 장을 한 번에 구우면 그 장면이 30~50ms 늦었다(사몽 P-2 에서 400장면에 열세 번). 몹이 자리에 서면 그 몹의 시트를 줄 세워 TILE 칸 조각씩 여러 장면에 나눠 굽는다.
// 먼저 필요해지면 굽던 것은 남은 조각만 마저, 시작 안 한 것은 예전처럼 한 번에 굽는다. 조각마다 같은 셈을 하므로 나온 그림은 한 번에 구운 것과 같다. 휴대폰은 메모리를 아끼려고 미리 굽지 않는다.
const TILE=256,AHEAD_MAX=24,JOBS=new Map();let aheadOn=false,madeAhead=0,madeHere=0,madeWhere=null;
const decoder=()=>window.__STORYWORLD_DECODE_AHEAD_R1714__;
const sheetOf=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
function startBake(im,q){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!(w>0&&h>0))return null;const cv=sheetOf(w,h),bit=sheetOf(Math.min(TILE,w),Math.min(TILE,h)),O={willReadFrequently:true};return{cv,g:cv.getContext('2d',O),bit,p:bit.getContext('2d',O),im,q,w,h,at:0,n:Math.ceil(w/TILE)*Math.ceil(h/TILE)};}
/** 조각판(bit)에 한 조각을 칠해 제자리로 옮긴다(윤곽 지우기는 그린 자리 밖까지 지우므로 따로 칠함). 다 구웠으면 true */
function bakeTile(b){const {p,q}=b,cols=Math.ceil(b.w/TILE),x=b.at%cols*TILE,y=Math.floor(b.at/cols)*TILE,w=Math.min(TILE,b.w-x),h=Math.min(TILE,b.h-y),A=decoder(),put=()=>A?.read?A.read(p,b.im,x,y,w,h,0,0,w,h):p.drawImage(b.im,x,y,w,h,0,0,w,h);
 p.globalAlpha=1;p.globalCompositeOperation='copy';p.filter='brightness('+q.b+') contrast('+q.t+')';put();p.filter='none';p.globalCompositeOperation='color';p.globalAlpha=q.k;p.fillStyle=q.c;p.fillRect(0,0,w,h);
 p.globalCompositeOperation='destination-in';p.globalAlpha=1;put();b.g.drawImage(b.bit,0,0,w,h,x,y,w,h);b.at++;return b.at>=b.n;}
function keep(path,tint,row,image){const key=path+'@r2291-'+tint;stats.baked++;/* R2179 렉: 표식이 없는 캔버스는 엔진이 '계속 바뀌는 그림'으로 보고 몹마다 장면마다 시트 전체를 베껴 다시 올린다(사몽 P-2 에서 한 장면 4.5번, 약 22ms). 테두리도 빠진다 */image.__storyworldStaticSource={path:key};const v={path:key,image};PAINT.set(key,v);imageCache.set(key,{...row,path:key,image,ready:true});
  while(PAINT.size>MAX){const k=PAINT.keys().next().value;PAINT.delete(k);imageCache.delete(k);}return v;}
const phone=()=>{try{return !!window.matchMedia?.('(pointer:coarse)')?.matches;}catch(_){return false;}};
/** 몹이 자리에 설 때: 그 몹의 색 입힌 시트를 줄 세운다 */
function ahead(q){if(!q||phone()||JOBS.has(q.as+'@'+q.tint))return;const D=artOf(q.as);if(!D)return;JOBS.set(q.as+'@'+q.tint,1);
 const only=window.__STORYWORLD_MOB_DIR_ART_R1377__?.onlySheet?.(D);/* R4031 3D 몹은 서 있는 시트만 받는다 */for(const k of only?[only]:['idle_side','walk_side','walk_down','walk_up','hit_side',...Object.keys(D.sheets)]){const path=D.sheets[k]?.path;if(!path)continue;const key=path+'@r2291-'+q.tint;if(!JOBS.has(key)&&!PAINT.has(key))JOBS.set(key,{path,tint:q.tint,where:typeof room==='object'?room:null,waits:0});}
 if(!aheadOn){aheadOn=true;setTimeout(work,16);}}
function work(){let again=false;try{const now=()=>performance.now(),t0=now(),A=decoder(),here=typeof room==='object'?room:null;if(madeWhere!==here){madeWhere=here;madeHere=0;}/* 지역마다 AHEAD_MAX 장까지: 옛 지역 것은 keep 이 오래된 것부터 버린다 */
  for(const [key,j] of [...JOBS]){if(j===1)continue;if(PAINT.has(key)||j.where!==here||madeHere>=AHEAD_MAX){JOBS.delete(key);continue;}
   const row=typeof readyImage==='function'?readyImage(j.path):null;if(!row?.image||A?.ready&&!A.ready(row.image)){if(row?.image&&!j.waits)A.want?.([j.path]);if(++j.waits>600)JOBS.delete(key);continue;}
   j.b??=startBake(row.image,tintOf(j.tint));if(!j.b){JOBS.delete(key);continue;}
   let done=false;do{done=bakeTile(j.b);j.b.g.getImageData(0,0,1,1);/* 밀린 칠을 이 조각에서 끝낸다 */}while(!done&&now()-t0<2);
   if(done){JOBS.delete(key);madeAhead++;madeHere++;keep(j.path,j.tint,row,j.b.cv);}break;}
  again=[...JOBS.values()].some(j=>j!==1);if(!again)JOBS.clear();}catch(e){fail(e);JOBS.clear();}aheadOn=again;if(again)setTimeout(work,16);}
function bake(im,q){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!(w>0&&h>0))return null;const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');
 g.filter='brightness('+q.b+') contrast('+q.t+')';g.drawImage(im,0,0);g.filter='none';g.globalCompositeOperation='color';g.globalAlpha=q.k;g.fillStyle=q.c;g.fillRect(0,0,w,h);
 g.globalCompositeOperation='destination-in';g.globalAlpha=1;g.drawImage(im,0,0);g.globalCompositeOperation='source-over';return cv;}
function finish(b){while(!bakeTile(b));return b.cv;}
function tinted(path,tint){const q=tintOf(tint);if(!q||!path)return null;const key=path+'@r2291-'+tint,old=PAINT.get(key);if(old){PAINT.delete(key);PAINT.set(key,old);return old;}
 const row=typeof readyImage==='function'?readyImage(path):null;if(!row?.image)return null;try{const j=JOBS.get(key),image=j&&j!==1&&j.b?.im===row.image?finish(j.b):bake(row.image,q);if(!image)return null;JOBS.delete(key);return keep(path,tint,row,image);}catch(e){fail(e);return null;}}
// R200·R380 이 이름을 다시 고른 뒤에도 빠진 몹의 옛 그림이 나오지 않게 가장 바깥에서 한 번 더 본다
function install(){const S=window.__STORYWORLD_STORY_COMBAT_R54__;if(!S||typeof S.frameFor!=='function')return false;if(S.__r2291)return true;
 window.__STORYWORLD_STORY_COMBAT_R54__=Object.freeze({...S,__r2291:true,frameFor(e,f){try{see(e);if(active(e)){e.r200Shade=null;e.r380Mob=null;return f;}const v=S.frameFor(e,f);if(active(e)||see(e))return f;return v;}catch(err){fail(err);return S.frameFor(e,f);}}});return true;}
// R2291d: 같은 이름은 같은 사람으로 — 이야기판 원화(발이 거의 안 움직임) 대신 사몽판 원화를 이야기에서도 쓴다. 새 3D(R1804)도 이 원화로 지었다
const SAME=Object.freeze({'dist04-c1@dist04':'@samong:되살아난 방패동료'});
function share(){if(!prefs.on)return true;const D=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies;if(!D)return false;let ok=true;for(const [k,from] of Object.entries(SAME)){const a=D[k],b=D[from];if(!a||!b){ok=false;continue;}if(a.sheets!==b.sheets)D[k]={...a,cell:b.cell,foot:b.foot,cx:b.cx??a.cx,vis:b.vis,sheets:b.sheets};}return ok;}
let tries=0;(function arm(){let ok=false;try{ok=install();ok=share()&&ok;}catch(e){fail(e);}if(!ok&&++tries<80)setTimeout(arm,250);})();
// 끄고 켜기는 새로 불러올 때부터 듣는다: 이미 대신 선 몹의 이름·공격 방식·그림이 싸우는 도중에 어긋나지 않게
let saved={...prefs};function set(p){saved={...saved,...p};try{localStorage.setItem(KEY,JSON.stringify(saved));}catch(_){}return {...saved};}
window.__STORYWORLD_MOB_ROSTER_R2291__=Object.freeze({revision:REV,KEY,drop:DROP,renames:RENAME,get tints(){return{...TINT,...THEME()?.tints};},see,active,label,combatName,artOf,tinted,install,set,inspect:()=>({revision:REV,prefs:{...prefs},saved:{...saved},stats:{...stats},painted:PAINT.size,ahead:madeAhead,waiting:[...JOBS.values()].filter(j=>j!==1).length,lastError})});
})();
