// R2700 일반 몹 고유 원거리 공격 그림 (사용자 2026-12-26 01:06Z "일반몹 종족에 맞는 고유 원거리 이펙트공격들 고유성있고 개성있게 개선적용해주고")
//  전수조사(qa/r2700/census.mjs, 이야기 64지역·사몽 163구역): 원거리 몹 가운데 34종은 색만 다른 같은 구슬(projectile-core) 하나를, 나머지는 종류 11가지 그림을 색조만 돌려 나눠 썼다.
//  · 몹마다 제 몸·이름에 맞는 물건을 던진다: 주사실은 주사기, 흑장미 신도는 가시 장미, 시간수문장은 시곗바늘·톱니·뱀·나비, 수렁 주문사는 진흙 해골 …(아래 SIG).
//  · 그림은 입체로 만들어 구운 프레임 시트(qa/r2700/art). 날기 8칸, 맞음 12칸, 솟음 12칸, 궤적 8칸, 빛줄기 6칸. 코드로 그린 선·원은 쓰지 않는다.
//  · 언제·어디로 쏘고 무엇에 맞는지는 R1210 과 엔진이 정한 그대로다. 여기는 그림만 맡는다(피해·속도·판정·쿨다운 불변).
//  · 일반 몹의 바닥 예고는 없다. 겨누는 동안 던질 물건이 손에서 자라고, 던진 물건 밑에는 제 그늘만 따라간다.
//  · 시트를 아직 못 받았으면 예전 그림이 나온다. 끄기: localStorage['storyworld.r2700.mobShots']='{"on":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_SHOT_R2700__)return;
const REV='R2700-mob-shots-1',KEY='storyworld.r2700.mobShots',DIR='assets/r2700/',FLY=.7,SOLID=.95,OVER=.3,HITA=.6,HITF=12,HITSTEP=1/26,MAXHIT=10;
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={tele:0,live:0,shots:0,hits:0,fallback:0,errors:0,drawn:{}};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
// 물건: [맞는 순간, 궤적, 자세]  자세 o = 앞을 보고 난다, u = 얼굴이 서 있다, s = 돌며 난다
const PROP=Object.freeze({thornrose:['rose','blood','o'],syringe:['vial','toxic','o'],rootspear:['wood','dust','o'],harpoon:['metal','violet','o'],crystal:['ice','violet','o'],lipstick:['blood','blood','o'],feather:['ember','ember','o'],rocket:['metal','ember','o'],clockhand:['metal','ghost','o'],serpent:['acid','toxic','o'],needle:['thread','blood','o'],fork:['metal','ghost','o'],fist:['bone','dust','o'],mirror:['glass','ghost','o'],paper:['paper','ink','o'],bill:['paper','dust','o'],pencil:['wood','ink','o'],dart:['wood','toxic','o'],
 eye:['blood','ink','o'],glob:['acid','toxic','o'],spore:['acid','toxic','o'],herb:['acid','toxic','o'],web:['thread','dust','o'],seedpod:['rose','violet','o'],scream:['ink','ghost','u'],mask:['bone','ink','u'],skull:['bone','toxic','u'],hellskull:['ember','ember','u'],goat:['bone','toxic','u'],moth:['ice','ghost','o'],hands:['ink','ink','u'],camera:['metal','ink','u'],cup:['blood','blood','u'],
 vial:['vial','toxic','s'],lava:['ember','ember','s'],trash:['ink','ink','s'],coin:['metal','dust','s'],candy:['ember','blood','s'],yoyo:['wood','dust','s'],gear:['metal','ember','s'],lantern:['glass','violet','s'],phone:['metal','ink','s'],news:['paper','ink','s'],cleaver:['metal','blood','s'],ring:['metal','ink','s'],stamp:['blood','blood','s'],/* R3275 보스의 불 */fireball:['fire','ember','o']});
const BEAM=Object.freeze({thorn:[DIR+'b_thorn.webp',6],blade:[DIR+'b_blade.webp',6],plume:[DIR+'b_plume.webp',6],molten:[DIR+'b_molten.webp',6],mech:['assets/r1210/laser-body8.webp',8]});
/* 던진 것이 땅에 남기는 것. 없는 물건은 R1210 의 독 웅덩이 그대로 */
const POOL=Object.freeze({web:'p_web',spore:'p_spore',scream:'p_void',glob:'p_acid',vial:'p_acid',herb:'p_acid'});
const AIM='assets/r1210/laser-aim6.webp';
const h=(deg,sat,br)=>'hue-rotate('+deg+'deg)'+(sat==null?'':' saturate('+sat+')')+(br==null?'':' brightness('+br+')');
// 몹 → 물건(p)·크기(s)·한 번에 나는 수(n)·색(f)·솟는 것(e)·빛줄기(b)·맞음(hit)·궤적(t)
const SIG=Object.freeze({
 // 병원
 '복도 비명잔영':{p:'scream',n:5},'추녀의 한탄':{p:'scream',n:3,s:1.25,f:h(95,.7,.85)},'오만의 흰 가면':{p:'mask',n:5},'치료거부의 가면':{p:'mask',n:3,s:1.2,f:'saturate(.5) brightness(.62)'},'주사실 감시환각':{p:'syringe',n:5,s:.9},'안정화 집행체':{p:'syringe',s:1.35,f:h(150,.7)},
 '중독의 폐허핵':{p:'vial',f:h(130,.9,.9)},'갈망의 약병핵':{p:'vial'},'유리 망령':{e:'mirror',p:'mirror'},'부정의 잔영':{e:'hand',ef:h(-60,1.5,1.5),p:'mirror',f:'saturate(.3) brightness(.7)'},'초자아 잠식체':{e:'bone',p:'feather',f:'saturate(.6)'},
 // 호텔
 '이름 없던 공포':{p:'eye',n:5,f:h(-110,.8,.8)},'검은 실의 외부 신호':{e:'thread',p:'needle',f:'saturate(.25) brightness(.7)'},'살아 움직이는 쓰레기들':{p:'trash',s:1.2},'긴 뱀의 그림자':{e:'snake',p:'serpent',f:'saturate(.7) brightness(.75)'},'끓어오르는 검은 소화액':{e:'acid',p:'glob'},'살아 있는 거대한 위장':{e:'gut',p:'glob',f:h(-60,.8,.8)},
 '공중을 가르는 립스틱 탄환':{p:'lipstick',s:1.05,n:2},'얼굴 없는 남자의 박수':{p:'hands',n:5},'칼날이 된 지폐':{p:'bill',n:2},'모든 면이 뒷면인 동전':{p:'coin'},'박제된 여우의 악마':{p:'coin',f:h(-14,1.1,.85)},'고슴도치 가시 사탕':{p:'candy'},'낡은 장난감 요요':{p:'yoyo'},
 '불길 속의 용':{p:'feather',n:3,s:1.1},'육망성의 흑마술 실험체':{e:'bone',p:'skull',f:h(200,.8,.75)},'흑마법사의 저주창':{p:'harpoon',s:1.55},'걸어다니는 소형 로봇':{p:'rocket',blast:1},'설원 잠복 보행기':{b:'mech',p:'crystal',f:h(-50,.8,1.1)},'태엽 수집자':{p:'gear'},
 // 연구 도시·교단의 기계
 '전쟁기억 정찰드론':{b:'mech',bf:h(172,1.2,.85),p:'eye',s:.7},'참호 공명기사':{p:'fork',n:3,s:1.6,f:h(-10,1.1,.75),t:'dust'},'감옥 공명기사':{p:'harpoon',n:5,s:.95,f:'saturate(.4)',t:'dust'},'기계화 감옥 공명기사':{p:'needle',n:5,s:1.1,f:h(190,.7)},'최종문 공명기사':{p:'fork',n:5,s:1.25},'기계화 공명술사':{p:'fork',n:3,s:1.4,f:h(170,1.4),t:'ghost'},'펄스 척후병':{p:'fork',n:5,s:1.05,f:h(130,1.2)},'원반 포획체':{p:'ring',n:3,s:1.1},
 '복종 봉인구':{b:'thorn',p:'eye',f:h(-120,.8,.85)},'기계화 복종 봉인구':{b:'thorn',p:'thornrose',f:h(-70,.9)},'가짜 자비 수집가':{p:'vial',f:h(28,.9)},'기계화 제8단계 자비 교정관':{p:'syringe',s:1.25,f:'saturate(.5) brightness(1.1)'},'역전기록 수집가':{p:'camera',blast:1},'생체기계 악몽':{p:'eye',s:1.15,f:h(-22,1.2,.8)},'죄책감 압축결정':{p:'lava',s:1.15},
 '이동문 청람잔영':{b:'blade',p:'mirror'},'기계화 첫 기억 청람잔영':{b:'blade',p:'clockhand',f:h(-18,1)},'본능 추출 결정':{b:'molten',p:'lava',s:.8},'SUPER EGO 판결인장':{b:'plume',p:'feather',f:'saturate(.25) brightness(1.7)'},'기계화 기억이주 연결자':{b:'mech',bf:'saturate(.25) brightness(.75)',p:'phone',s:.8},
 '기계화 문턱 관측거미':{p:'web',s:1.35},'학대기록 공허체':{p:'scream',f:h(60,.9,.7)},'과열 시냅스 점액체':{p:'glob',s:1.1},'합일 주파수 결정':{p:'crystal',n:5},
 '흑장미 눈가린 신도':{p:'thornrose',n:5},'흑장미 귀막은 신도':{p:'needle',s:1.35,n:2},'EGO 구속 연결자':{e:'chain',p:'needle'},'EGO 탈취 연결자':{e:'cable',p:'eye'},'SUPER EGO 절개결정':{p:'crystal',s:1.2,f:h(-150,.8,.85)},'소환좌 칩 수호체':{p:'web',s:1.2,f:h(60,1.4,.8)},'아마겟돈 계산결정':{p:'crystal',n:5,s:1.05,f:h(95,1.1,.9),t:'blood'},'신경 케이블 포식체':{p:'eye'},
 // 추락·늪·환도·카이로
 '검은기둥 주문사':{p:'hellskull'},'검은기둥 화염술사':{p:'hellskull',n:2,s:.95,f:h(18,1.2,1.05)},'검은기둥 가고일 수호자':{p:'lava',f:'saturate(.35)',hit:'bone',t:'dust'},'수렁 주문사':{p:'skull'},'늪의 염소머리 악마':{p:'goat'},'늪 뿌리 추적자':{p:'rootspear'},
 '악몽 정찰체':{p:'eye',n:3,s:1.15,f:h(170,.7,.75)},'의존 신호 포식자':{e:'cable',p:'harpoon',f:'saturate(.5)'},'기억절제 연결자':{e:'chain',p:'clockhand',f:h(-150,.8,.9)},'백은 없는 그림자':{e:'hand',p:'lantern',f:'saturate(.2)'},'최초명령 훈련파동':{p:'cleaver'},'시간핵의 명령 파동':{p:'lantern'},'시간핵의 명령 잔류':{p:'lantern',f:h(-90,.9)},
 // 살인사건·마을·고블린
 '끊어진 통화의 인과 잔향':{p:'phone',n:3},'지워진 CCTV 기록의 잔향':{p:'camera',n:3},'옥상으로 돌아온 기억 잔향':{p:'paper',f:'brightness(.85)',t:'ember',hit:'ember'},'잠식된 약방 아낙':{p:'herb'},'공실 표기 잔재':{e:'hand',ef:'saturate(.3) brightness(1.9)',p:'news'},'제출되지 못한 문장':{p:'paper',n:2},'불면귀의 안개 잔영':{e:'hand',ef:'saturate(.5) brightness(2.7)',p:'scream'},'숲 고블린':{p:'cleaver',f:h(20,.9)},'피리 고블린':{p:'dart',n:2,s:1.25},
 // 사몽
 '뿌리에서 쏟아진 잔영':{e:'root',p:'rootspear'},'얼굴 없는 학생':{p:'pencil',n:5,s:.95},'찢긴 호외의 잔향':{p:'news'},'여섯 물건의 그림자':{e:'hand',p:'camera'},'붉은 교정 표시':{e:'thread',p:'pencil'},'관람석의 시선':{p:'eye',n:5},'종이 형상':{p:'paper',s:1.1},'발소리 추적 잔영':{e:'hand',ef:h(110,2,1.3),p:'hands'},'봉합 정원사 인형':{e:'thread',p:'needle',f:h(110,.7)},'재주문 도장체':{p:'stamp'},'세 번째 잔의 강요체':{p:'cup',n:3},'비극 계량체':{p:'mask',n:5,s:.95,f:h(170,.8,.85)},'허위 승전 훈장막':{b:'plume',p:'coin'},
 '꿰맨 아기 인형':{p:'needle'},'다시 일으켜 세워진 도전자':{p:'fist'},'검은 고리의 대련생':{p:'ring'},'세뇌당한 기억의 조각':{p:'mask',f:'saturate(.4)'},'프리즘 저격병':{b:'mech',bf:h(100,1.1),p:'crystal',f:h(-90,1.1,1.1)},'중장 광선포병':{b:'molten',p:'rocket'},'두족류 생체기계 침공병':{p:'spore'},'포낭 곡사체':{p:'spore',s:1.2,f:h(-75,.9)},'배양 공병':{p:'vial',f:h(150,1.1)},'서로의 결말을 먹는 도시':{p:'spore',f:h(-140,.9,.85),s:1.15},'다음 자리를 노리는 사격':{b:'blade',p:'dart'},
 // R3460 본편의 새 몹 가운데 던지는 넷
 '소환진 화로지기':{p:'hellskull',f:h(12,1.2,1.05)},'인과의 고리지기':{p:'ring',s:1.1,f:'saturate(.5) brightness(.8)',t:'dust'},'버려진 시간의 모래 더미':{p:'clockhand',n:2,f:h(-20,.8),t:'dust'},'닫히지 않는 7층 방화문':{p:'lava',n:2,t:'ember',hit:'ember'}
});
// 수문장은 번호마다 몸이 다르다(그림 60장을 보고 맞춤): 푸른 갑옷 = 시곗바늘·결정, 덩굴 = 씨방, 뱀 = 기계 뱀, 화로 = 용암, 창 = 거울
const GATE={};const gate=(list,v)=>{for(const n of list)GATE[n]=v;};
gate([1,2,7,12],{p:'clockhand'});gate([3,11,20,24],{p:'clockhand',n:2,s:.9});gate([4],{p:'crystal',f:h(25,1.3)});gate([5,6],{p:'clockhand',f:h(60,1)});gate([8],{p:'scream',f:h(-25,1.5,.85)});gate([9],{p:'ring',s:1.15,f:'brightness(1.2)',t:'dust'});gate([10],{p:'crystal',f:h(130,1.5),t:'ember'});
gate([13,14,17,19],{p:'seedpod',f:h(-40,.9)});gate([15],{p:'seedpod',n:2,s:.85,f:h(80,.8)});gate([16],{p:'thornrose',n:2,f:h(60,.8)});gate([18,22],{p:'seedpod'});gate([23],{p:'thornrose',s:1.15,f:h(-60,.9)});gate([21],{p:'moth',n:3});gate([25,27,28],{p:'serpent',s:1.7,f:h(-100,.9)});gate([26,36],{p:'serpent',s:1.7,f:h(20,1.3)});gate([29,30,31,32,33,34,35],{p:'serpent',n:2,s:1.45});
gate([37,40,42,45],{p:'gear',s:1.15});gate([38],{p:'lava',s:1.2});gate([39],{p:'gear',n:3,s:.8,f:h(-20,1.3,.9)});gate([41],{p:'hellskull',s:1.1});gate([43,46,47],{p:'gear',n:2,s:.85});gate([44],{p:'lava',n:2,s:.85});gate([48],{p:'feather',n:2,s:1.1});gate([49,51,55,57],{p:'clockhand',s:1.25,n:2});gate([50],{p:'mirror',s:1.25});gate([52,53],{p:'crystal',s:1.2,n:3,f:h(-65,1.1,1.1),t:'ghost'});gate([54,59,60],{p:'clockhand',s:1.3,f:h(25,1.1)});gate([56,58],{p:'mirror',n:2,f:h(-15,1.5),s:1.1});
// 표에 없는 몹(다른 모드·새 몹)은 이름의 종족으로 고른다. 맞는 말이 없으면 예전 그림 그대로
const KIN=[[/거미|거미줄/,'web'],[/뿌리|나무|덩굴/,'rootspear'],[/장미/,'thornrose'],[/나방|나비/,'moth'],[/뱀|이무기/,'serpent'],[/염소/,'goat'],[/늪|수렁|해골|망자/,'skull'],[/화염|불길|지옥|용암|악마/,'hellskull'],[/점액|슬라임|위장|소화/,'glob'],[/포낭|배양|포자|외계|두족류/,'spore'],[/종이|문장|기록|편지|서류/,'paper'],[/신문|호외/,'news'],[/거울|유리|창문/,'mirror'],[/인형|실|봉합/,'needle'],[/가면|마네킹|초상/,'mask'],[/비명|망령|혼령|유령|잔영|잔향/,'scream'],[/주사|의료|간호/,'syringe'],[/약|중독/,'vial'],[/태엽|톱니|기계|로봇|사이보그/,'gear'],[/시계|시간|수문장/,'clockhand'],[/결정|수정/,'crystal'],[/눈|시선|감시|정찰/,'eye'],[/고블린/,'cleaver'],[/창|기사/,'harpoon']];
const kin=new Map(),TAIL=/\s+(?:우두머리|증원|추격대|후속 증원)$/;
const norm=n=>{let s=String(n??'').replace(/^중간보스 · /,'').replace(/ · 짙은 형상$/,'').trim();for(let i=0;i<4&&TAIL.test(s);i++)s=s.replace(TAIL,'').trim();return s;};
function sigFor(name){const key=String(name??'');let v=kin.get(key);if(v!==undefined)return v;const n=norm(key),g=/^(?:상위|시간)수문장(?:\s+0*(\d+))?$/.exec(n),bare=n.replace(/\s+\d+$/,'');
 v=(g?GATE[+(g[1]||1)]:null)||SIG[n]||SIG[bare]||null;if(!v&&n)for(const [re,p] of KIN)if(re.test(n)){v={p};break;}
 if(v){const q=PROP[v.p];v=Object.freeze({hit:q[0],t:q[1],m:q[2],s:1,n:1,...v});}if(kin.size>1024)kin.clear();kin.set(key,v);return v;}
const mobName=e=>e?.r2291?.body&&Object.hasOwn(SIG,e.r2291.label)?e.r2291.label/* R3460 새로 지은 몸은 제 물건을 던진다 */:e?.r2291?G(()=>window.__STORYWORLD_MOB_ROSTER_R2291__.combatName(e),e?.name):e?.name;
/* 보스가 그 맵 일반 몹의 공격을 빌려 쏠 때(R1210)는 빌려 준 몹의 물건으로 */
/* R3275: 불의 악마 발록은 제 불덩이를 던진다. 물건이 정해지지 않은 다른 불도 이것(예전 갈색 구슬은 밝은 바닥에서 묻혔다) */
const FIRE=Object.freeze({p:'fireball',hit:'fire',t:'ember',m:'o',s:1,n:1}),plainFire=kind=>kind==='fire'?FIRE:null,OWNFIRE=/발록/;
/* 빌려 준 몹이 겨누는 사이 죽어도 던지는 물건이 바뀌지 않게 그 방에서 빌린 것을 기억한다 */
const lent=new WeakMap();
function pick(e,kind,boss){try{if(!on||!e)return null;if(!boss)return sigFor(mobName(e))||plainFire(kind);if(kind==='fire'&&OWNFIRE.test(e.name||''))return FIRE;const R=room,api=window.__STORYWORLD_DYS_RANGED_R1210__;let m=R&&lent.get(R);for(const o of R?.enemies||[])if(o&&o!==e&&!o.boss&&!o.midboss&&api?.kindFor(mobName(o))===kind){const s=sigFor(mobName(o));if(s){if(!m)lent.set(R,m={});return m[kind]=s;}}return m?.[kind]||plainFire(kind);}catch(err){fail(err);return null;}}
// ---- 그림 ----
const asked=new Map();
function image(path){const r=G(()=>readyImage(path),null);if(r?.image)return r.image;const t=G(()=>time,0),l=asked.get(path);if((l===undefined||t-l>1.5||t<l)&&!G(()=>loading,false)&&G(()=>started,false)){asked.set(path,t);G(()=>addImage(path,'fx'));}return null;}
const P=id=>DIR+id+'.webp',AH=()=>G(()=>actorHeight(),60)||60,low=()=>!!G(()=>settings.lowFx,false);
const OWN=Object.freeze({id:'r2700-mob-shot',kind:'projectile',enemy:true,pxfSide:'enemy',groundAligned:false});
const LOW=Object.freeze({id:'r2700-mob-shade',kind:'projectile',enemy:true,pxfSide:'enemy',groundAligned:true});
/* 단단한 물건이라 'projectile' 로 두고 투명도 상한은 스스로 지킨다: 날아가는 물건 .95(영웅 곁 .9칸 안은 .7), 꼬리·빛줄기 .7, 맞음 .6, 솟는 것은 몸 뒤에 .95 + 몸 앞에 .3 */
const near=(x,y)=>{const p=G(()=>player,null);return p?Math.hypot(p.x-x,p.y-y):9;},solid=(x,y)=>SOLID-(SOLID-FLY)*clamp((.9-near(x,y))/.35);
function scoped(c,own,at,run){if(typeof c.scope==='function'&&Array.isArray(c.commands))c.scope({...own,x:at.x,y:at.y},run);else run();}
function cell(c,im,cols,rows,f,w,ht,ox,oy){const cw=(im.naturalWidth||im.width)/cols,ch=(im.naturalHeight||im.height)/rows;c.drawImage(im,f%cols*cw,Math.floor(f/cols)*ch,cw,ch,ox,oy,w,ht);}
function count(id){stats.drawn[id]=(stats.drawn[id]||0)+1;}
/* 물건 하나. ang = 화면에서 나아가는 각. 뒤집어도 빛은 늘 위에서 온다 */
function prop(c,sig,x,y,size,ang,age,alpha,trail){const im=image(P(sig.p));if(!im)return false;const left=Math.cos(ang)<0,S=size*sig.s,f=((Math.floor(age*(sig.m==='s'?13:15))%8)+8)%8,A=Math.min(SOLID,alpha);
 if(trail&&!low()){const ti=image(P('t_'+sig.t));if(ti){c.save();try{c.globalAlpha=Math.min(FLY,A*.75);c.translate(x,y);c.rotate(ang);if(left)c.scale(1,-1);cell(c,ti,8,1,f,S*1.45,S*.54,-S*1.45+S*.10,-S*.27);}finally{c.restore();}}}
 c.save();try{c.globalAlpha=A;if(sig.f)c.filter=sig.f;c.translate(x,y);if(sig.m==='o'){c.rotate(ang);if(left)c.scale(1,-1);}else{if(left)c.scale(-1,1);c.rotate(clamp(Math.sin(ang)*.4,-.4,.4));}cell(c,im,8,1,f,S,S,-S/2,-S/2);}finally{c.restore();}
 count(sig.p);return true;}
/* 땅에 남는 것: 6×2 칸(288×160), 가운데 (144,84), 가로 반지름 120. 몸 뒤에 깔고 판정 넓이에 맞춘다 */
function pool(c,sig,x,age,u){const im=image(P(POOL[sig.p]));if(!im)return false;const k=u.radius/Math.SQRT2,q=project(x.tx,x.ty),r=Math.abs(project(x.tx+k,x.ty-k).x-q.x),w=r*2.74,ht=w*160/288,left=u.pool-age,f=age<.4?Math.min(4,Math.floor(age/.08)):left<.3?Math.min(11,9+Math.floor((.3-left)/.1)):5+Math.floor(age*7)%4;
 scoped(c,LOW,{x:x.tx,y:x.ty},()=>{c.save();try{c.globalAlpha=FLY;if(sig.f)c.filter=sig.f;cell(c,im,6,2,f,w,ht,q.x-w/2,q.y-ht*84/160);}finally{c.restore();}});count(POOL[sig.p]);return true;}
function shade(c,x,y,w,alpha){const im=image(P('shadow'));if(!im)return;c.save();try{c.globalAlpha=alpha;c.drawImage(im,x-w/2,y-w/4,w,w/2);}finally{c.restore();}}
const scr=(a,x,y)=>{const p=project(x,y),q=project(x+Math.cos(a),y+Math.sin(a)),v=Math.atan2(q.y-p.y,q.x-p.x);return fin(v)?v:0;};
/* 여럿이면 나란히, 조금 앞뒤로 어긋나게(판정은 가운데 하나) */
function flock(c,sig,x,y,size,ang,age,alpha,trail){const n=sig.n>1&&sig.n<=3?sig.n:1;let ok=true;for(let i=0;i<n;i++){const o=i-(n-1)/2,w=o*size*.34+(n>1?Math.sin(age*9+i*2)*size*.05:0),b=-Math.abs(o)*size*.30-(n===2?i*size*.22:0),k=n>1?.82:1;ok=prop(c,sig,x-Math.sin(ang)*w+Math.cos(ang)*b,y+Math.cos(ang)*w*.8+Math.sin(ang)*b,size*k,ang,age+i*.17,alpha,trail)&&ok;}return ok;}
// ---- 맞는 순간 ----
const hits=[],fx={type:'r2700Hit',x:0,y:0,age:0,life:Infinity,alpha:1};let home=null;
function spawnHit(sig,x,y,ang,scale=1,ground=false){try{if(!on||!sig||!fin(x+y))return;const r=G(()=>room,null);if(home!==r){hits.length=0;home=r;}image(P('h_'+sig.hit));if(hits.length>=MAXHIT)hits.shift();hits.push({sig,x,y,ang:fin(ang)?ang:0,scale,ground,at:time});stats.hits++;fx.x=x;fx.y=y;fx.age=0;if(!effects.includes(fx))effects.push(fx);}catch(e){fail(e);}}
function paintHits(){const c=ctx;if(home!==G(()=>room,null)){hits.length=0;return;}const H=AH();for(const q of hits){const age=time-q.at;if(age<0||age>=HITF*HITSTEP)continue;const im=image(P('h_'+q.sig.hit));if(!im)continue;const p=project(q.x,q.y),S=H*1.75*q.scale,f=Math.min(HITF-1,Math.floor(age/HITSTEP+1e-6));
 scoped(c,OWN,{x:q.x+.3,y:q.y+.3},()=>{c.save();try{c.globalCompositeOperation='source-over';c.globalAlpha=age<=.1?HITA:HITA*.9;if(q.sig.hf)c.filter=q.sig.hf;c.translate(p.x,p.y-(q.ground?H*.22:H*.45));c.rotate(q.ang);if(Math.cos(q.ang)<0)c.scale(1,-1);cell(c,im,6,2,f,S,S,-S/2,-S/2);}finally{c.restore();}});count('h_'+q.sig.hit);}}
// ---- R1210 이 부르는 곳 ----
/* 겨누는 동안: 던질 물건이 손에서 자란다. 솟는 공격은 땅 갈라짐 시트(R1210)만, 빛줄기는 조준 시트를 덧댄다 */
/* R4200: 물건은 치는 손끝에서 자라 그 손끝에서 나간다(3D 가 아니면 예전 자리) */
/* R4176: 손끝(f)에서 나간 빛줄기가 겨눈 자리(m)를 지나게 끝을 정한다. 손끝과 겨눈 자리가 화면에서 겹치면 엉뚱한 쪽으로 꺾이므로 본디 쏜 쪽(o 에서 t)에서 .55 라디안까지만 튼다 */const thru=(o,f,m,t)=>{const g=Math.atan2(t.y-o.y,t.x-o.x),l=Math.hypot(t.x-f.x,t.y-f.y),b=Math.atan2(m.y-f.y,m.x-f.x)-g,d=g+Math.max(-.55,Math.min(.55,Math.atan2(Math.sin(b),Math.cos(b))));return {x:f.x+Math.cos(d)*l,y:f.y+Math.sin(d)*l};};
const HAND=()=>window.__STORYWORLD_STRIKE_HAND_R4200__,lead=(x,o,age,base,stay)=>HAND()?.lead?.(x,o,age,base,stay)||{x:0,y:0,s:1};
function tele(c,e,kind,g,aim,k,sig){try{if(!on||!sig)return false;const H=AH(),q=project(e.x,e.y),a=scr(aim.a,e.x,e.y),grow=.30+.70*(1-(1-clamp(g))**2),shake=g>.8?Math.sin(time*70)*H*.012:0,full=H*.92*k*grow*(sig.n>3?.8:1),hd=HAND()?.of?.(e),size=full*(hd&&HAND().fit?.(e,hd,full*sig.s*.36)||1),x=(hd?q.x+hd.x:q.x+Math.cos(a)*H*.30*k)+shake,y=hd?q.y+hd.y:q.y-H*.50*k+Math.sin(a)*H*.12*k;
 if(!image(P(sig.p))){stats.fallback++;return false;}
 if(kind==='laser'){const im=image(AIM);if(im){const L=7.5*k,t0=project(e.x+Math.cos(aim.a)*L,e.y+Math.sin(aim.a)*L),m=project(aim.x,aim.y),t=thru({x:q.x,y:q.y-H*.35},{x,y},{x:m.x,y:m.y-H*.35},{x:t0.x,y:t0.y-H*.35}),dx=t.x-x,dy=t.y-y,w=Math.hypot(dx,dy);c.save();try{c.globalAlpha=.25+.35*g;if(sig.b==='molten'||sig.b==='plume')c.filter='hue-rotate(-150deg) saturate(.8)';else if(sig.b==='thorn')c.filter='hue-rotate(80deg)';c.translate(x,y);c.rotate(Math.atan2(dy,dx));cell(c,im,6,1,Math.floor(time*14)%6,w,H*.22*k,0,-H*.11*k);}finally{c.restore();}}}
 scoped(c,OWN,{x:e.x+.4,y:e.y+.4},()=>prop(c,sig,x,y,size,a,sig.m==='s'?g*.5:time,.3+.65*clamp(g*1.6),false));stats.tele++;return true;}catch(err){fail(err);return false;}}
const E='assets/r2700/e_',BIG=Object.freeze({hand:1.3}),FRONT=Object.freeze({mirror:.12,hand:.18});/* 손은 영웅을 움켜쥘 만큼 크게. 앞에 겹치는 몫은 넓적한 거울 조각이면 더 옅게 */
function erupt(c,sig,wx,wy,S,v){const im=image(E+sig.e+'.webp');if(!im)return false;if(v<0||v>=1)return true;S*=BIG[sig.e]||1;const flt=sig.ef||sig.f,f=Math.min(11,Math.floor(v*12)),q=project(wx,wy),pair=sig.e==='hand',lay=(own,a)=>scoped(c,own,{x:wx,y:wy},()=>{for(const side of pair?[-1,1]:[1]){c.save();try{c.globalAlpha=a;if(flt)c.filter=flt;c.translate(q.x+(pair?side*S*.20:0),q.y);if(pair){if(side>0)c.scale(-1,1);c.rotate(.20);}/* 두 손이 양옆에서 솟아 손목까지 보이고, 안으로 오므린다 */cell(c,im,6,2,pair&&side>0?Math.max(0,f-(f<8&&f>1?1:0)):f,S,S,-S/2,-S*200/256);}finally{c.restore();}}});
 lay(LOW,SOLID);if(near(wx,wy)<1.3)lay(OWN,FRONT[sig.e]??OVER);count('e_'+sig.e);return true;}
/* 날아가는·남아 있는 공격 하나. 참이면 여기서 그렸다(거짓이면 R1210 의 예전 그림) */
function live(c,x,age,now){try{const sig=x.sig;if(!on||!sig)return false;const u=x.u,K=x.scale||1,H=AH(),kind=x.kind,at=(wx,wy)=>project(wx,wy),base=H*1.2*K,sa=x.sa??(x.sa=scr(x.a,x.ox,x.oy));
 if(kind==='shadow'||kind==='tentacle'){if(!sig.e||age<u.delay)return false;const v=(age-u.delay)/u.rise;let ok=true;
  if(kind==='shadow')ok=erupt(c,sig,x.tx,x.ty,H*2.2*K,v);
  else for(let j=1;j<=4&&ok;j++){const t=j/4.4,wx=x.ox+Math.cos(x.a)*u.len*t,wy=x.oy+Math.sin(x.a)*u.len*t;ok=erupt(c,sig,wx,wy,H*(1.25+.12*j)*K,v*1.27-(j-1)*.09);}
  if(ok&&x.struck&&!x.shown){const p=player;x.shown=true;spawnHit(sig,p.x,p.y,-Math.PI/2);}if(ok)stats.live++;else stats.fallback++;return ok;}
 if(!image(P(sig.p))){stats.fallback++;return false;}
 if(kind==='dark'||kind==='fire'){
  if(x.end){if(!x.shown){x.shown=true;spawnHit(sig,x.end.x,x.end.y,sa,K);}return true;}
  const fl=age*u.speed,wx=x.ox+Math.cos(x.a)*fl,wy=x.oy+Math.sin(x.a)*fl,q=at(wx,wy);scoped(c,LOW,{x:wx,y:wy},()=>shade(c,q.x,q.y,H*.55*K,.34));scoped(c,OWN,{x:wx+.2,y:wy+.2},()=>{const d=lead(x,x.owner,age,-H*.45);flock(c,sig,q.x+d.x,q.y-H*.45+d.y,base*d.s,sa,age,solid(wx,wy),true);});}
 else if(kind==='bomb'||kind==='radiation'){
  if(age>=u.flight){if(!x.shown){x.shown=true;spawnHit(sig,x.tx,x.ty,-Math.PI/2,1.25*K*(u.radius/1.2/(kind==='bomb'&&K>1?K:1)),true);}if(kind==='radiation'&&POOL[sig.p])return pool(c,sig,x,age-u.flight,u);return kind==='bomb'&&!sig.blast;/* 독 웅덩이와 소형 로켓의 터짐은 R1210 시트 */}
  const v=age/u.flight,wx=x.ox+(x.tx-x.ox)*v,wy=x.oy+(x.ty-x.oy)*v,q=at(wx,wy),lift=H*(.45*(1-v)+3.0*v*(1-v)),A=at(x.ox,x.oy),B=at(x.tx,x.ty),vy=(B.y-A.y)-H*(-.45+3.0*(1-2*v)),ang=Math.atan2(vy,B.x-A.x);
  scoped(c,LOW,{x:wx,y:wy},()=>shade(c,q.x,q.y,H*(.5+.35*v)*K,.24+.26*v));scoped(c,OWN,{x:wx+.3,y:wy+.3},()=>{const d=lead(x,x.owner,age,-H*.45);prop(c,sig,q.x+d.x,q.y-lift+d.y,base*d.s,ang,age,solid(wx,wy),true);});}
 else if(kind==='sonic'||kind==='fear'){const son=kind==='sonic',v=clamp(age/x.life),r=son?Math.max(.35,age*u.speed):u.reach*(.10+.90*(1-(1-v)**1.7)),n=Math.max(3,Math.min(5,sig.n<3?5:sig.n)),al=clamp((1-v)*4)*clamp(v*9),sz=base*(son?.80:.70+.35*v)*(n>3?.86:1),hd=lead(x,x.owner,age,-H*.45);
  for(let i=0;i<n;i++){const b=x.a+u.half*(son?.86:.95)*(i/(n-1)*2-1),rr=r*(1-.07*Math.abs(i-(n-1)/2))+(i%2?-.18:0),wx=x.ox+Math.cos(b)*rr,wy=x.oy+Math.sin(b)*rr,q=at(wx,wy);if(r<.3)continue;scoped(c,OWN,{x:wx+.2,y:wy+.2},()=>prop(c,sig,q.x+hd.x,q.y+hd.y-H*.45+Math.sin(age*11+i*1.9)*H*.04,sz*hd.s,scr(b,x.ox,x.oy),age+i*.13,al*solid(wx,wy),true));}
  if(x.hit&&!x.shown){const p=player;if(son||v>=.28){x.shown=true;spawnHit(sig,p.x,p.y,sa);}}}
 else if(kind==='laser'){const spec=BEAM[sig.b]||BEAM.mech,im=image(spec[0]);if(!im){stats.fallback++;return false;}const v=clamp(age/x.life),o=at(x.ox,x.oy),far=at(x.ox+Math.cos(x.a)*x.len,x.oy+Math.sin(x.a)*x.len),m=at(x.ox+Math.cos(x.a)*(x.d||x.len),x.oy+Math.sin(x.a)*(x.d||x.len)),hd=lead(x,x.owner,age,-H*.48,true),fx0=o.x+hd.x,fy0=o.y-H*.48+hd.y,t=thru({x:o.x,y:o.y-H*.35},{x:fx0,y:fy0},{x:m.x,y:m.y-H*.35},{x:far.x,y:far.y-H*.35}),dx=t.x-fx0,dy=t.y-fy0,L=Math.hypot(dx,dy),an=Math.atan2(dy,dx),go=clamp(age/.12),ht=H*.62*K*(1-.55*v);
  scoped(c,OWN,{x:x.ox+Math.cos(x.a)*x.len*.5+.4,y:x.oy+Math.sin(x.a)*x.len*.5+.4},()=>{c.save();try{c.globalAlpha=FLY*(1-v*v);if(sig.bf)c.filter=sig.bf;c.translate(fx0,fy0);c.rotate(an);cell(c,im,spec[1],1,Math.min(spec[1]-1,Math.floor(v*spec[1])),L*(.12+.88*go),ht,0,-ht/2);}finally{c.restore();}count('b_'+(sig.b||'mech'));prop(c,sig,fx0+dx*go,fy0+dy*go,base*.9,an,age,SOLID*(1-clamp((v-.6)/.4)),false);});
  if(!x.shown){x.shown=true;const p=player;if(x.struck)spawnHit(sig,p.x,p.y,sa);}}
 else return false;
 stats.live++;return true;}catch(err){fail(err);return false;}}
/* 약방 아낙(R1227 의 herb)은 R1210 안에서 따로 날아가므로 문도 따로: 썩은 약초 다발이 넘어가 끓는 웅덩이가 된다 */
function herb(c,x,age){try{if(!on)return false;const sig=SIG_HERB(),u=x.u,H=AH();if(!sig||!image(P(sig.p))||!image(P(POOL[sig.p])))return false;const t=x.target;
 if(age>=u.flight){if(!x.shown){x.shown=true;spawnHit(sig,t.x,t.y,-Math.PI/2,1.25,true);}return pool(c,sig,{tx:t.x,ty:t.y},age-u.flight,u);}
 const v=clamp(age/u.flight),wx=x.ox+(t.x-x.ox)*v,wy=x.oy+(t.y-x.oy)*v,q=project(wx,wy),A=project(x.ox,x.oy),B=project(t.x,t.y),vy=(B.y-A.y)-H*(-.45+3*(1-2*v));
 const hd=lead(x,x.owner,age,-H*.45);scoped(c,LOW,{x:wx,y:wy},()=>shade(c,q.x,q.y,H*(.5+.35*v),.24+.26*v));scoped(c,OWN,{x:wx+.3,y:wy+.3},()=>prop(c,sig,q.x+hd.x,q.y+hd.y-H*(.45*(1-v)+3*v*(1-v)),H*1.2*hd.s,Math.atan2(vy,B.x-A.x),age,solid(wx,wy),true));stats.live++;return true;}catch(err){fail(err);return false;}}
const SIG_HERB=()=>sigFor('잠식된 약방 아낙');
// ---- 엔진 기본 탄 ----
const mine=new WeakMap();
const lone=new WeakMap();/* 엔진이 두세 발을 한꺼번에 쏘면 한 발에 물건 하나씩만 */
function shotSig(b){let s=mine.get(b);if(s!==undefined)return s;s=null;try{if(b&&typeof b==='object'&&!b.friendly&&b.owner!==''&&b.owner!=null&&/(?:^|\/)projectile-core\.webp(?:$|[?#@])/.test(String(b.asset||''))){const e=(room?.enemies||[]).find(o=>o&&o.id===b.owner);if(e&&!e.boss&&!e.persona&&!e.cosmic){s=sigFor(mobName(e));if(s&&s.n>1&&projectiles.some(o=>o!==b&&!o.dead&&o.owner===b.owner&&Math.abs((o.age||0)-(b.age||0))<.06)){let one=lone.get(s);if(!one)lone.set(s,one=Object.freeze({...s,n:1}));s=one;}}}}catch(err){fail(err);}try{mine.set(b,s);}catch(_){}return s;}
const owns=b=>!!(on&&b&&shotSig(b)&&image(P(shotSig(b).p)));
function drawShot(b,sig){const q=project(b.x,b.y),r=project(b.x-b.vx*.06,b.y-b.vy*.06),H=AH(),z=G(()=>zoom,1);if(q.x<-90||q.x>W+90||q.y<-90||q.y>H*2+G(()=>innerHeight,900)*2)return true;const a=Math.atan2(q.y-r.y,q.x-r.x),k=clamp((b.scale||1)/1.05,.85,1.35);
 scoped(ctx,LOW,b,()=>shade(ctx,q.x,q.y,H*.5*k,.32));let ok=true;scoped(ctx,OWN,{x:b.x+.2,y:b.y+.2},()=>{const d=lead(b,b.owner,b.age||0,-18*z);ok=flock(ctx,sig,q.x+d.x,q.y-18*z+d.y,H*1.15*k*d.s,fin(a)?a:0,(b.age||0)+((b.id|0)%7)*.11,solid(b.x,b.y),true);});if(ok)stats.shots++;return ok;}
/* 엔진 기본 탄을 쏘는 몹(R1210 종류가 없는 몹)도 겨누는 동안 손에서 물건이 자란다. R1210 이 그리기 전에 묻는다 */
const plain=e=>!!(on&&e&&e.rangedWindup>0&&e.hp>0&&!e.boss&&!e.persona&&!e.cosmic&&sigFor(mobName(e)));
let installed=false;
function install(){if(installed||typeof drawProjectile!=='function'||typeof drawEffect!=='function'||typeof hurt!=='function'||typeof tick!=='function')return installed;installed=true;const wrap=(b,w)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};
 const pb=drawProjectile;drawProjectile=wrap(pb,function(b,...a){if(on&&b&&!b.friendly){try{const s=shotSig(b);if(s&&image(P(s.p))&&drawShot(b,s))return;}catch(e){fail(e);}}return pb.call(this,b,...a);});
 const eb=drawEffect;drawEffect=wrap(eb,function(f,...a){if(f===fx){try{if(on)paintHits();}catch(e){fail(e);}return;}return eb.call(this,f,...a);});
 const hb=hurt;hurt=wrap(hb,function(d,s,...a){const out=hb.call(this,d,s,...a);try{if(on&&s&&typeof s==='object'&&s.friendly===false&&out!=='ignored'){const g=mine.get(s);if(g&&owns(s)){const ip=s.impactPoint152,x=fin(ip?.x)?ip.x:s.x,y=fin(ip?.y)?ip.y:s.y;spawnHit(g,x,y,scr(Math.atan2(s.vy,s.vx),x,y));}}}catch(e){fail(e);}return out;});
 let seen='';const tb=tick;tick=wrap(tb,function(...a){const r=tb.apply(this,a);try{if(on){while(hits.length&&(time-hits[0].at>=HITF*HITSTEP||time<hits[0].at))hits.shift();fx.age=0;if(hits.length&&!effects.includes(fx))effects.push(fx);else if(!hits.length){const i=effects.indexOf(fx);if(i>=0)effects.splice(i,1);}
   /* 그 방에 나온 몹의 그림만 미리 받는다(첫 발에 예전 구슬이 번쩍하지 않게) */const id=(room?.id||'')+':'+(room?.enemies?.length||0);if(id!==seen&&started&&!loading){seen=id;warm();}}}catch(e){fail(e);}return r;});
 return true;}
function warm(){const api=window.__STORYWORLD_DYS_RANGED_R1210__;const need=new Set();for(const e of room?.enemies||[]){if(!e||e.boss)continue;const n=mobName(e),k=api?.kindFor(n),s=sigFor(n);if(!s||!(k?true:(e.ai==='ranged'||e.ai==='hybrid')))continue;need.add(P(s.p));need.add(P('t_'+s.t));need.add(P('h_'+s.hit));if(s.e)need.add(E+s.e+'.webp');if(s.b)need.add(BEAM[s.b][0]);if((k==='radiation'||s.p==='herb')&&POOL[s.p])need.add(P(POOL[s.p]));}if((room?.enemies||[]).some(e=>e?.boss||e?.midboss)&&G(()=>api.mapKinds(room),null)?.includes('fire'))for(const q of [FIRE.p,'h_'+FIRE.hit,'t_'+FIRE.t])need.add(P(q));/* R3275 */if(need.size)need.add(P('shadow'));for(const p of need)image(p);return need.size;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_MOB_SHOT_R2700__=Object.freeze({revision:REV,sigFor,pick,tele,live,herb,owns,spawnHit,install,warm,pools:POOL,table:SIG,gate:GATE,props:PROP,beams:BEAM,plain,limits:Object.freeze({fly:FLY,solid:SOLID,over:OVER,hit:HITA,maxHits:MAXHIT}),
 set:v=>{on=v!==false;if(!on)hits.length=0;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on,installed,hits:hits.length,stats:JSON.parse(JSON.stringify(stats)),lastError,GPU:false})});
})();
