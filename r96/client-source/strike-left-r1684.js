/* R1684 맞은 자리에 그 적의 것이 남는다 — 베거나 부딪친 적이 무엇으로 되어 있는지에 따라 다른 조각이 영웅 뒤로 튄다.
 *  사용자 2026-12-23 "어느 지역을 가도 똑같은 몹 웨이브와 동일한 연출이 반복되지 않도록", "같은 계열 적이라도 맵의 서사적 맥락에 따라 … 이펙트 톤이 구별되게".
 *  원인: 유리 망령이든 천사든 태엽 로봇이든, 치면 어디서나 같은 꽃 불꽃(R98 sig-hit·contact, 색만 다름)이 영웅 아랫몸을 덮었다. 땅을 치는 적은 R1682 가 이미 바꾸었다.
 *  바꿈(그림만. 판정·피해·때·자리는 그대로):
 *   ① 재료 표: 적 이름 → 무엇으로 되어 있나 열여덟 가지. 본편 157종·꿈 77종은 게임이 실제로 그리는 공격 그림(전용 시트 147종은 시트를 열어)을 보고 손으로 적었고(진짜 엔진으로 모은 이름, qa/r1684/region-names.json), 처음 보는 적은 이름 낱말로 고른다. 짐작할 수 없으면 정하지 않는다(예전 그대로).
 *   ② 실제로 맞았을 때만(R1340 과 같은 잣대) 그 조각이 때린 반대쪽으로 빠져나간다. R1682 가 바닥 조각을 세우는 방식 그대로 영웅과 곁의 몸보다 뒤에 서서 방의 빛을 받는다 → 몸을 가리지 않는다.
 *      R1340 의 할퀸 자국(베기·찌르기)과 작은 타격(그 밖)은 그대로 둔다: 사용자 2026-11-26 "확실하지만 너무화려하지는 않은방식으로".
 *   ③ 이렇게 남길 것이 있는 적의 꽃 불꽃만 쉰다(holds). 보스·페르소나·모르는 적·그림이 아직인 때는 예전 그대로.
 *  시트: scripts/r1684-strike-sheets.py → assets/r1684/left-*.webp (열두 칸). 혼령·그림자는 있던 Dots 먹안개(assets/r1213/ink-dispersal12.webp)를 쓴다.
 *  끄기 localStorage storyworld.r1684.left {"on":false}. 움직임 줄이기면 조각 없이 예전 그대로. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_STRIKE_LEFT_R1684__)return;
const REV='R1684-strike-left-1',KEY='storyworld.r1684.left';
const prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.on===false)prefs.on=false;}catch(_){}
const stats={left:0,waiting:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);},G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite,T=()=>typeof time==='number'&&fin(time)?time:0;
// ---- ① 재료 ----------------------------------------------------------------------------------------
const row=(path,o)=>Object.freeze({path,columns:6,frames:12,fps:16,from:0,frame:Object.freeze([256,224]),pivot:Object.freeze([100,96]),hero:108/* 시트의 영웅 키는 130px. 조각이 무엇인지 읽히게 1.2배로 */,solid:true,filter:'brightness(1.32) contrast(1.1)'/* 방의 빛(어두운 지역은 절반 남짓)을 받고도 바닥에 묻히지 않게 */,...o});
const left=m=>row('assets/r1684/left-'+m+'.webp');/* hero = 영웅 키로 칠 시트의 px */
const SHEETS=Object.freeze({...Object.fromEntries(['metal','plate','glass','cloth','gauze','thread','slime','jelly','water','paper','feather','fur','ember','bark','stone','bone','wire'].map(m=>[m,left(m)])),
 wisp:row('assets/r1213/ink-dispersal12.webp',{columns:12,fps:14,from:2/* 앞 두 칸은 점이다 */,frame:Object.freeze([256,256]),pivot:Object.freeze([112,128]),hero:104,solid:false,filter:null})});
const of=(m,l)=>l.split('|').map(n=>[n,m]);
const TABLE=Object.freeze(Object.fromEntries([
 ...of('metal','태엽 수집자|걸어다니는 소형 로봇|기계화 기억이주 연결자|기계화 망각거미|기계화 문턱 관측거미|관리자 추적견|전쟁기계사냥개|전쟁기억 정찰드론|아르벨리아 악성 사념체|생체부트로더 연산핵|검은 실의 외부 신호|안정화 집행체|기계화 공명술사|역전기록 수집가|진술 봉쇄 인과핵|폐선로 태엽 군단병|녹슨 개찰구 수집체|방벽 돌진체|중장 광선포병|원반 포획체|카이로 회랑의 시계침 수문장 잔영|66 수문장|재주문 도장체|번호 없는 우편함 인식기|심해 연산거수|기계화 복종 봉인구|이동문 청람잔영|기계재판 연결자|공실 표기 잔재|공중을 가르는 립스틱 탄환|적그리스도 배양좌|기계재판 집행핵'),
 ...of('plate','되살아난 방패동료|되살아난 수호기사|이름 잃은 전우|쓰러진 수호병|첫 동료의 악마잔영|의존 신호 포식자|무명 검흔|기계화 감옥 공명기사|기계화 제8단계 자비 교정관|가짜 자비 수집가|최초명령 훈련파동|핏빛 수호로 추격자|검은 고리의 대련생|허위 승전 훈장막|순찰자|복종 봉인구|모든 면이 뒷면인 동전|최초명령 코어 오염체'),
 ...of('glass','유리 망령|SUPER EGO 절개결정|아마겟돈 계산결정|금이 간 비교잔영|합일 주파수 결정|시간핵의 명령 잔류|갈망의 약병핵|학대기록 공허체|고슴도치 가시 사탕|세 번째 잔의 강요체|금박 유리관 수확기|관람석 거울의 잔영|프리즘 저격병|기억을 담은 유리병|세뇌당한 기억의 조각|박제된 비겁한 초상|중독을 부르는 주사기 환영체|붉은 하이힐 칼날|본능 추출 결정'),
 ...of('wisp','늪에서 되살아난 혼령체|부정의 잔영|백은 없는 그림자|숨이 끊긴 전령의 그림자|질투로 얼룩진 망령|추녀의 한탄|이동문 공허잔영|기계화 기억 공백 망령|불면귀의 안개 잔영|기계화 첫 기억 청람잔영|발소리 추적 잔영|박수치는 객석의 잔영|무너지는 복도의 질주자|구하지 못한 목소리|빼앗긴 이능의 껍데기|긴 뱀의 그림자'),
 ...of('cloth','코어 운반 집행자|환수검 모조체|이름 없던 공포|교만의 잔향 · 제72문|정해진 시각에 도착하지 못한 발자국|관람석의 시선|다음 자리를 노리는 사격|옥상으로 돌아온 기억 잔향|반복된 추락의 인과 잔향|입양기억 청람잔영|악몽 정찰체|검은기둥 주문사|수렁 주문사|시간핵의 명령 파동|육망성의 흑마술 실험체|암시장의 수상한 자|약을 갈망하는 자|얼굴 없는 남자의 박수|잠식된 약방 아낙|설원 아래의 기계 다리|흑장미 눈가린 신도|흑장미 귀막은 신도|흑마법사의 저주창|심장빛 무대감독|승전식 제복 마네킹 잔영|얼굴 없는 학생|일곱 나팔의 빈 소매 잔영|빈 의자의 제물|흑백 잔상의 투사|같은 미소의 관객|검은 태양의 학교 순찰자|소환좌 칩 수호체|옥상 인과보관인|파란불 역주행 목격자'),
 ...of('gauze','복도 비명잔영|백의 구속자|격리실 감염 의료인|백의 안정화 감독|잠식된 소복 처녀|주사실 감시환각'),
 ...of('thread','다시 일으켜 세워진 도전자|피로 꿰맨 전령|꼭두각시 실안개|보랏빛 알집지기|기억 운반거미|거미줄에 묶인 수호병|낡은 장난감 요요|EGO 구속 연결자|봉합 정원사 인형'),
 ...of('slime','ID 잔류 점액체|ID 배양 점액체|세뇌 신호 점액체|과열 시냅스 점액체|끓어오르는 검은 소화액|두족류 생체기계 침공병|배양 공병|막익 급습체|포낭 곡사체'),
 ...of('jelly','중립초원 슬라임|ID 생체조 관리자'),
 ...of('paper','은폐기록 연결체|지워진 CCTV 기록의 잔향|제출되지 못한 문장|공실장부 당직감사|금고 장부감시자|칼날이 된 지폐|면도날 종이 아이|붉은 교정 표시|호외 신문의 밀고자 잔영|찢어진 사진의 망령|낚싯바늘 원고지 망령|찢긴 호외의 잔향|검은 빗물의 기록지|SUPER EGO 판결인장'),
 ...of('feather','거짓천국 근위천사|보라검 추격천사|보라검천사|소독등 타락천사|소환진 타락천사|초천사의 웃는 가면'),
 ...of('fur','강철 턱의 사이보그 개|중립초원 늑대|눈보라 속 여우 악마|박제된 여우의 악마|개와 늑대의 시간|변이된 사냥개 괴수'),
 ...of('ember','불길 속의 늑대|불길 속의 용|분노의 사냥개|호텔 화염기사|새빛호텔 화재 기록의 잔향|재 나방|소환진 검은기둥|검은 공방의 용광로 박제공 잔영|화형식당 앞치마 식객|기억을 태우는 땔감|칩 제단 방화벽'),
 ...of('bark','뿌리에서 쏟아진 잔영|곰팡이와 오물 봉투|막힌 이름들|악마화 나무의 침식 근위|뿌리 추적자|뿌리에 묶인 근위의 기억|시간수문장|숲 고블린|피리 고블린|검은 뿌리 포획체|판자로 지은 빈집'),
 ...of('stone','일흔두 번째 인장 잔류체|성벽과 시곗바늘의 잔해|오만의 폐허핵|붕괴선 파수병|진흙등 거미|중독의 폐허핵|칠판을 벗어난 글씨|검은기둥 가고일 수호자|성벽 침식 봉인병|죄책감 압축결정|눈먼 벽의 두드림|서로의 결말을 먹는 도시'),
 ...of('bone','EGO 탈취 연결자|외계 침공군|피냄새 추적자|초자아 잠식체|버려진 최고급 식재료|치료거부의 가면|오만의 흰 가면|식탁의 마네킹 잔영|4층 식당 · 규칙을 어기지 않는 마네킹|낫팔 잠복체'),
 ...of('water','잠식된 어부|장미이슬 슬라임|빗속 횡단보도의 기억 잔향|물감 철로의 유령 승객'),
 ...of('wire','기억절제 연결자|끊어진 통화의 인과 잔향|신경 케이블 포식체|검은 제단의 전선 망자 잔영|펄스 척후병|인과 고리충')]));
/* 표에 없는 적(무한생존·탑·새로 들어올 적): 이름에 든 낱말로. 위에서부터 먼저 맞는 것 */
const WORDS=[['paper',/종이|지폐|원고|신문|호외|사진|문장|장부|글씨|편지|서류|책장/],['glass',/유리|거울|결정|수정구|약병|프리즘|렌즈/],['metal',/태엽|톱니|로봇|드론|기계|강철|시계|나사|사이보그/],['feather',/천사|날개|깃털|까마귀/],['ember',/불길|화염|불꽃|잿불|용광로|땔감|화재/],['slime',/점액|슬라임|소화액|오물|포낭/],['wire',/전선|케이블|회로|통화/],['thread',/거미|꿰맨|꼭두각시|인형|봉합|바늘|실타래/],['fur',/늑대|여우|사냥개|추적견|짐승/],['gauze',/붕대|백의|의료|간호|환자|소복/],['plate',/기사|갑옷|수호병|파수병|근위/],['stone',/석상|가고일|바위|벽돌|비석|기둥/],['bark',/뿌리|나무|덩굴|덤불|고블린/],['bone',/해골|가면|마네킹|이빨|발톱/],['water',/빗물|바닷|파도|어부|익사|세이렌/],['wisp',/잔영|망령|혼령|유령|그림자|안개|연기|메아리|잔향|목소리|환영|잔상/],['cloth',/망토|옷자락|신도|사제|주문사|승객|관객|제복/]];
const TAIL=/\s*(·\s*짙은 형상|증원|추격대|분신|우두머리|후속|\d+)$/;
function nameOf(n){let s=n.replace(/^중간보스\s*·\s*/,'').trim();for(let i=0;i<4&&TAIL.test(s);i++)s=s.replace(TAIL,'').trim();return s;}
const known=new Map();
function byName(raw){if(typeof raw!=='string'||!raw)return null;let m=known.get(raw);if(m!==undefined)return m;const n=nameOf(raw);m=TABLE[n]||null;if(!m)for(const [k,re] of WORDS)if(re.test(n)){m=k;break;}if(known.size>600)known.clear();known.set(raw,m);return m;}
const H1340=()=>window.__STORYWORLD_MELEE_HITFX_R1340__,GROUND=()=>window.__STORYWORLD_GROUND_ANSWER_R1682__;
function matterOf(e){if(!e||typeof e!=='object')return null;const m=byName(e.name);return m&&G(()=>H1340().classify(e),'')!=='ground'?m:null;}
// ---- 그림 ------------------------------------------------------------------------------------------
const askedAt=new Map();
function want(m){const p=SHEETS[m].path;if(G(()=>readyImage(p)?.image,null))return true;const t=T(),was=askedAt.get(m);if(was===undefined||Math.abs(t-was)>1.2){askedAt.set(m,t);G(()=>Promise.resolve(ensureImages([p])).catch(()=>{}));}return false;}
const media=G(()=>matchMedia('(prefers-reduced-motion: reduce)'),null),calm=()=>G(()=>!!settings.reducedMotion,false)||!!(media&&media.matches);
/* 이 적이 맞힌 자리에 무엇을 남길 수 있는가. 보스·페르소나의 큰 기술은 보스전 연출이 맡는다. quake 는 R1340 이 꺼져 있으면 늘 true 다 */
function ready(e){if(!prefs.on||!e||e.boss||e.persona)return null;const m=matterOf(e);if(!m||calm()||!G(()=>GROUND().on(),false)||G(()=>H1340().quake(e),true))return null;if(!want(m)){stats.waiting++;return null;}return m;}
// ---- ② 맞았을 때 -----------------------------------------------------------------------------------
/* R1340 이 '기본 공격이 실제로 맞았다'고 본 그때 부른다(같은 적 .25초에 한 번) */
function hit(e){try{const m=ready(e);if(!m)return false;const p=player,s=SHEETS[m],d=(p.x-e.x)-(p.y-e.y);if(!fin(p.x+p.y+d))return false;/* 화면 좌우 */
 const big=Math.min(1.35,Math.sqrt(Math.max(1,fin(e.defScale)?e.defScale:1)));if(!GROUND().raise({row:s,path:s.path,x:p.x,y:p.y,k:big/s.hero,lift:.5,flip:d<0||(d===0&&(stats.left&1)===1),solid:s.solid,from:s.from}))return false;stats.left++;return true;}catch(err){fail(err);return false;}}
// ---- ③ 꽃 불꽃 쉬기 --------------------------------------------------------------------------------
const holds=e=>{try{return !!ready(e);}catch(err){fail(err);return false;}};
/* 방에 있는 적의 것을 미리 받아 둔다. 엔진이 지역을 옮길 때 그림을 비우므로 1초마다 다시 본다 */
let lookAt=-9;
function warm(){const t=T();if(!prefs.on||Math.abs(t-lookAt)<1)return;lookAt=t;const s=new Set();for(const e of G(()=>room.enemies,null)||[])if(e&&e.hp>0&&!e.boss&&!e.persona){const m=matterOf(e);if(m)s.add(m);}for(const m of s)want(m);}
try{if(typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);try{warm();}catch(e){fail(e);}return r;};}}catch(e){fail(e);}
function set(v){prefs.on=(v&&typeof v==='object'?v.on:v)!==false;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
try{window.__STORYWORLD_STORY_TONE_R1671__?.addToggle?.('leftR1684','맞은 자리에 남는 적의 조각(유리·깃털·톱니…)',()=>prefs.on,v=>set({on:v}));}catch(e){fail(e);}
window.__STORYWORLD_STRIKE_LEFT_R1684__=Object.freeze({revision:REV,KEY,TABLE,SHEETS,set,matterOf,byName/* R3791 이 재질을 묻는다 */,hit,holds,inspect:()=>({revision:REV,on:prefs.on,stats:{...stats},lastError})});
})();
