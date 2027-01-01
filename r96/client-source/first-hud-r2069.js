// R2069 — 첫 30분의 게임 중 화면(위·아래 띠, 지역 이름 카드, 때가 되면 나오는 표시). 사용자 2026-12-24 "첫30분초고품질작업까지".
//  새 플레이어 눈으로 본 문제: 위·아래 띠가 네모난 남색 막대로 화면과 따로 놀고, 지역 이름은 불러오는 화면의 큰 붓글씨가 사라진 뒤 작은 글씨로 스쳐 가며,
//   오프닝이 있는 첫 지역에서는 그 이름마저 오프닝에 가려 못 봤다. '패시브 강화 · 0', 'EGO 준비', '받는 피해 ×6.66 · 긴장'은 아무 일도 없을 때부터 떠 있었다.
//  ① 지역 이름 카드: 불러오는 화면(R2066)의 이름과 같은 자리·같은 크기로 이어받아, 그림이 옅어져도 이름은 남았다가 진다. 오프닝·창이 떠 있으면 기다렸다가 띄운다.
//     카드가 떠 있는 동안 아래 띠는 물러나고, 카드가 지면 돌아온다(싸움이 붙으면 바로 돌아온다).
//  ② 띠: 선과 상자를 걷고 장면이 어둠으로 번지는 바탕으로. 게임 중에는 로고 자리를 지역 이름(붓글씨)이 맡는다. 작은 글씨는 11px 이상.
//  ③ 때가 되면 나오는 표시: 강화할 점수가 생기면 '패시브 강화', EGO 가 돌면 남은 시간, 맞거나 싸우는 중이면 받는 피해 배수. 아래 띠에 마우스를 올리면 모두 보인다.
//  ④ 지금 할 일(R2076): 위 띠의 목표 글이 옛 지도 때의 말('침식체 6 / 3 · 봉인을 풀어 주세요', '제단에서 C')에 멈춰 있어 없는 봉인과 제단을 찾게 했다
//     → 지금 지도의 단계(갈림길·모여든 적·보스 문·보스·출구)와 문을 여는 데 먼저 필요한 일을 그대로 적는다. 가까이서 싸우는 동안에는 3.5초 넘게 떠 있던 음악 쪽지가 물러난다.
//  수치·단추 동작은 그대로다. 끄기: localStorage 'storyworld.r2069.hud' = 'off'. 점검: __STORYWORLD_FIRST_HUD_R2069__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_FIRST_HUD_R2069__)return;
const REV='R2069-first-hud-1',KEY='storyworld.r2069.hud',D=document,W=window;
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},$=id=>D.getElementById(id);
const stats={cards:0,held:0,requeued:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,160);};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const INK='"SWInk","Nanum Brush Script","Nanum Myeongjo",serif',SERIF='"Nanum Myeongjo","SWFace","Noto Serif KR",AppleMyungjo,Batang,serif';
// 붓글씨 글꼴(assets/r2066/ink.woff2)에 들어 있는 글자. scripts/build-title-logo-r2066.py 가 고쳐 쓰고 검사(r2069)가 글꼴과 대조한다. 이름에 없는 글자가 하나라도 있으면 섞이지 않게 통째로 명조로.
const GLYPHS=/*INK*/' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~·×–—‘’“”…←↑→↓가각간갈감갑강개객거건걷검것게겟겨격견결겸겹경곁계곗고곧골곰곱공과관광괴교구국군굴굵궁권귀균그극근금급기긴길깨꺼껍께꽂꾸꿈꿰끊끌끓끗끝끼나낙낚난날낡남낫내냄냅냥너넘네년노뇌누눈뉴늑는늘능늪니닐님다닥단닫달닮담당대더던덜덤덩덮데도독돈돌동되된두둔둘둥뒤뒷드든들등디따땅떨뚝뛰뜻라락란람랏랑래랫러런럼렁레렌려력련령례로록론롤료루룸룹뤄류륜르른를름릇리린림립마막만말맘망맞매맨머먹멈며면명모목몬몰못몽묘무묶문묻물미민밀밑바박반받발밤방밭배백뱀버번벗벙베벨벽변병보복본봉부북분불붉붑붕붙블비빈빌빗빛빨빼뻗뼈뿌뿐뿔사삭산살삼상새색생샹서석선설섯성세소속손솔솟송쇄쇠수순술숨숫숲슐스슬슴승시식신실심십싸쏘쏟쓰쓴씌아악안않알압앗았앙앞액약양어억언얼업없엇엌에엘여역연열염엽영예오옥온올옷와왕외요욕용우운울움웃웅워원웠위유육윤융으은을음의이인일잃임입잇있자작잔잘잠잡장재쟁저적전절점접정제져조존좀좁종좌죄주죽줄중쥐쥔지직진질짐집짓짜째쪽찌찍찢차착찬찰참찻창찾채책처천철첫청체쳐쳤초촉총최추축춘출춤취측층치친침칩카칼캡커컨컵케켜켰코콘크키타탁탄탈탐탑탕태택터턱테텔템토톱통투튀트튼틀틈틱파판팔팡패팽퍼페편평폐포폭폼표풀풍프플피필핏하학한함합해핵행향허험헬혀현형호혹화확환활홧황회획횡후훈훑휘휴흐흑흔흘흙흡흰히힌힐힘'/*END*/;
const inky=s=>[...String(s||'')].every(c=>GLYPHS.includes(c));
const H='html.r2069:not(#_h):not(#_u) ',PC=H+'body:not(.mobile-live-r63) ',MO=H+'body.mobile-live-r63 ',DK='6,7,9',WARM='14,10,10';/* :not(#…) 는 R1085 먹빛 띠 규칙(아이디 하나)보다 세게 */
const css=[
 // ── 위 띠 ──
 [PC+'header',`background:linear-gradient(rgba(${DK},.96),rgba(${DK},.9))!important;border:0!important;box-shadow:none!important`],
 [H+'body:not(.r376cine) #stage::before',`content:"";position:absolute;left:0;right:0;top:0;height:58px;z-index:2;pointer-events:none;background:linear-gradient(rgba(${DK},.9),rgba(${DK},.55) 38%,rgba(${DK},0))`],
 [MO+'#stage::before','display:none'],
 [PC+'#phase1-labels','clip-path:inset(30px 0 104px 0)'],
 [PC+'header .brand','display:none!important'],
 [PC+'header .region','column-gap:10px;row-gap:0;align-content:center;align-items:center'],
 [PC+'header #regionName',`font:400 26px/25px ${INK}!important;color:#f4e7cb!important;letter-spacing:.01em!important;text-shadow:0 0 14px #000!important;padding:0 2px 0 0`],
 [PC+'header #regionName.x-plain',`font:700 18px/25px ${SERIF}!important`],
 [PC+'header #r313Bgm',`font:400 12px/1.4 ${SERIF}!important;color:#978a72!important;background:none!important`],
 [PC+'#quest.r93-dock',`border:0!important;background:none!important;padding:0!important`],
 [PC+'#quest.r93-dock #questInlineSummary',`font:700 12.5px/15px ${SERIF}!important;color:#d3b980!important;letter-spacing:.01em;white-space:nowrap!important`],
 [PC+'header .topnav button',`background:rgba(20,17,15,.55)!important;border:1px solid rgba(147,124,84,.42)!important;border-radius:1px!important;box-shadow:none!important;color:#dccfb4!important;font-family:${SERIF}!important;font-weight:700`],
 [PC+'header .topnav button:hover,'+PC+'header .topnav button:focus-visible','border-color:#d6ad67!important;color:#fff1d2!important;filter:none!important'],
 // ── 아래 띠 ──
 [PC+'footer',`background:linear-gradient(rgba(${DK},0),rgba(${DK},.7) 34%,rgba(${DK},.94) 78%)!important;border:0!important;box-shadow:none!important;transition:opacity .7s ease`],
 [PC+'#heroCard','align-items:center!important;flex:1 1 0!important;width:auto!important;min-width:284px'],[PC+'#heroStats','flex:0 0 205px!important'],[PC+'.hotbar','flex:none'],[PC+'.footRight','flex:1 1 0!important;min-width:182px!important;max-width:none!important;margin:0!important;align-items:flex-end!important'],[PC+'.footRight #upgradeBtn','min-width:182px'],
 [PC+'#heroStats','position:relative;top:3px;overflow:visible'],
 [PC+'#heroName',`font:700 15px/17px ${SERIF}!important;color:#f1e4c8!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis`],
 [PC+'#heroStats>.r93-orbs','margin:3px 0 5px!important'],
 [PC+'#heroStats>#xpText','position:absolute!important;left:0;right:0;bottom:7px;margin:0!important;font-size:11px!important;line-height:13px;white-space:nowrap;text-shadow:0 0 4px #000,0 0 4px #000;pointer-events:none'],
 [PC+'#heroStats>.bar.xp','height:3px!important;margin:0!important;border:0!important;background:rgba(147,124,84,.28)!important'],[PC+'#heroStats>.bar.xp i','background:#d6ad67!important'],
 // R2170: 구슬 오른쪽 자리는 자아 회복도(R2100)가 쓴다 → 받는 피해는 이름 위 한 줄로. 아래 띠 안에 들도록 상태 상자를 3px 내린다
 [PC+'#hpBandR1440',`position:absolute!important;left:0;bottom:100%;margin:0!important;white-space:nowrap!important;text-align:left!important;font:700 11.5px/13px ${SERIF}!important;text-shadow:0 0 5px #000`],
 [PC+'.r93-orb b','font-size:11px!important;letter-spacing:-.02em'],
 [PC+'#r376Pf .glow','bottom:0!important'],
 [PC+'.skill kbd,'+PC+'#story-wer-controls.r160-bar .skill kbd','font-size:11px!important;line-height:12px;color:#b7a788!important'],[PC+'.skill .label','font-size:11px!important;line-height:13px;letter-spacing:-.03em;white-space:nowrap'],
 [PC+'.skill','background:rgba(14,12,13,.72)!important;border:1px solid rgba(147,124,84,.36)!important;border-radius:2px!important'],
 [PC+'.skill:hover,'+PC+'.skill:focus-visible,'+PC+'.skill.r93-on','border-color:#d6ad67!important'],
 [PC+'#manualBonusR274','font-size:11px!important'],
 [PC+'.footRight #awakeText,'+PC+'.footRight #buildText','font-size:11.5px!important;line-height:15px!important'],
 [PC+'.footRight #upgradeBtn',`font:700 13px/1.3 ${SERIF}!important;padding:6px 10px!important;border-radius:1px!important;background:rgba(74,53,20,.62)!important;border:1px solid #c0924c!important;color:#ffe9bd!important`],
 // ── 때가 되면 나오는 표시 ──
 [H+'#hpBandR1440,'+PC+'.footRight #upgradeBtn,'+PC+'.footRight #awakeText','transition:opacity .4s ease,visibility 0s'],
 [H+'.x2069off','opacity:0!important;visibility:hidden!important;transition:opacity .4s ease,visibility 0s .4s!important'],
 [PC+'footer:hover .x2069off','opacity:1!important;visibility:visible!important;transition:opacity .2s ease!important'],
 // ── 지역 이름 카드(R2066 불러오는 화면의 이름과 같은 자리·크기) ──
 [H+'#stage #banner',`position:absolute!important;inset:auto 4vw max(10px,calc(15.5vh - var(--x2069b,0px))) max(5.2vw,calc(env(safe-area-inset-left) + 16px))!important;width:auto!important;max-width:none!important;margin:0!important;padding:0!important;transform:none!important;background:none!important;border:0!important;text-align:left!important;pointer-events:none;opacity:0!important;transition:opacity .8s ease!important;z-index:21`],
 [H+'#stage #banner.x-on','opacity:1!important;transition:opacity .6s ease!important'],[H+'#stage #banner.x-now','transition:none!important'],
 [H+'#stage #banner.x-quick:not(.x-on)','transition:opacity .22s ease!important'],
 [H+'#banner>.x-nm',`display:block;color:#fbf1dd;font:400 clamp(46px,7.4vw,124px)/1.02 ${INK};letter-spacing:.01em;text-shadow:0 4px 22px #000,0 0 60px #000a;word-break:keep-all`],
 [H+'#banner>.x-nm.x-plain',`font:700 clamp(30px,4.4vw,72px)/1.2 ${SERIF}`],
 [H+'#banner>small',`position:absolute;left:.2vw;bottom:calc(1.5vh + clamp(48px,7.8vw,130px));display:block;margin:0!important;color:#e2bd7c!important;font:700 clamp(13px,1.2vw,19px)/1.4 ${SERIF}!important;letter-spacing:.14em!important;text-shadow:0 1px 10px #000;white-space:nowrap`],[H+'#banner>small i','font-style:normal;color:#b9ab94;letter-spacing:.04em;margin-left:12px'],
 [H+'body.x2069card footer','opacity:0!important;transition:opacity .25s ease!important'],
 [MO+'#heroCard,'+MO+'#mobileMapR74','transition:opacity .6s ease'],[H+'body.mobile-live-r63.x2069card #heroCard,'+H+'body.mobile-live-r63.x2069card #mobileMapR74,'+H+'body.x2069card #noticeShelfR63R2>*','opacity:0!important;transition:opacity .25s ease'],
 // 알림은 이름 카드가 진 뒤에(아래 frame 이 그동안 알림 시간을 멈춘다)
 [H+'body.x2069name #toast','opacity:0!important;transition:none!important'],[H+'body:not(.x2069name) #toast','transition:opacity .3s ease'],
 // 2D/3D 단추를 처음 알려 주는 말풍선(R1780): 이름 카드 다음에, 같은 재질로
 [H+'#stage #mob3dTipR1780',`font:400 13px/1.5 ${SERIF}!important;background:rgba(20,17,15,.9)!important;border:1px solid rgba(147,124,84,.6)!important;border-radius:1px!important;color:#eadcbc!important;transition:opacity .3s ease`],
 [H+'body.x2069name #stage #mob3dTipR1780','opacity:0!important;transition:none!important'],
 // ── 음악 쪽지·이야기 글상자 ──
 [H+'#r1141Narr,'+H+'#r1141Narr :is(.n,.t),'+H+'#hint,'+H+'#toast',`font-family:${SERIF}!important`],
 // 기술 이름·적 이름표·작은 지도 글(숫자와 키 글자는 읽기 쉬운 원래 글꼴로)
 [PC+':is(.skill .label,#autoLabel,#manualBonusR274)',`font-family:${SERIF}!important;font-weight:700!important`],[H+'#miniLabel',`font:400 11px/1.35 ${SERIF}!important`],
 [H+'#phase1-labels>*',`font-family:${SERIF}!important;font-size:11px!important;font-weight:700!important`],
 // 넓은 화면(R420)을 끈 배치의 알림 띠: 푸른 막대 대신 위·아래 띠와 같은 어둠
 [PC.trim()+':not(.r420-focus) #noticeShelfR63R2',`background:linear-gradient(rgba(${DK},.9),rgba(${DK},.96))!important;border:0!important;box-shadow:none!important`],
 // 싸우는 동안 음악 쪽지는 물러난다(이야기 글은 남는다)
 [MO+'#r1141Narr.music .t','white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important'],[MO+'#r1141Narr.music .sc.flow','-webkit-mask-image:none!important;mask-image:none!important'],/* 휴대폰 음악 쪽지: 두 줄이 되면 윗줄이 반쯤 잘려 보였다 → 한 줄로 */
 [H+'body.x2076fight #r1141Narr.music','opacity:0!important;transition:opacity .9s ease!important'],
 // 보스 등장 그림(R1641): 잘린 네모 대신 가장자리가 어둠으로 번지고, 이름은 지역 이름과 같은 붓글씨
 [H+'#r1641Cut i','clip-path:none!important;-webkit-mask-image:linear-gradient(90deg,#000 58%,transparent 98%),linear-gradient(transparent,#000 20%,#000 84%,transparent)!important;mask-image:linear-gradient(90deg,#000 58%,transparent 98%),linear-gradient(transparent,#000 20%,#000 84%,transparent)!important;-webkit-mask-composite:source-in!important;mask-composite:intersect!important'],
 [H+'#r1641Cut.r i','-webkit-mask-image:linear-gradient(270deg,#000 58%,transparent 98%),linear-gradient(transparent,#000 20%,#000 84%,transparent)!important;mask-image:linear-gradient(270deg,#000 58%,transparent 98%),linear-gradient(transparent,#000 20%,#000 84%,transparent)!important'],
 [MO+'#r1641Cut i,'+MO+'#r1641Cut.r i','-webkit-mask-image:linear-gradient(90deg,transparent,#000 24%,#000 62%,transparent 98%),linear-gradient(transparent,#000 20%,#000 84%,transparent)!important;mask-image:linear-gradient(90deg,transparent,#000 24%,#000 62%,transparent 98%),linear-gradient(transparent,#000 20%,#000 84%,transparent)!important'],
 [H+'#r1641Cut b.x-ink',`font-family:${INK}!important;font-weight:400!important;font-size:clamp(26px,3.7vw,56px)!important;line-height:1!important`],
 [H+'#r1641Cut b','isolation:isolate'],[H+'#r1641Cut b::before','content:"";position:absolute;z-index:-1;inset:-55% -16% -45%;pointer-events:none;background:radial-gradient(50% 50% at 50% 50%,rgba(8,6,7,.78),rgba(8,6,7,.5) 55%,rgba(8,6,7,0))'],/* R2080: 이름 바로 뒤에만 어둠 한 겹 */
 // 보스 체력 띠: 푸른 상자와 분홍 막대 대신 위 띠와 같은 어둠, 핏빛 막대, 명조 이름
 [H+'#bossbar',`background:linear-gradient(90deg,rgba(${WARM},0),rgba(${WARM},.62) 12%,rgba(${WARM},.62) 88%,rgba(${WARM},0))!important;border:0!important;box-shadow:none!important`],
 [H+'#bossbar #bossTitle',`font:700 13px/1.25 ${SERIF}!important;color:#eadcbc!important;text-align:center;letter-spacing:.02em`],[H+'#bossbar .bar','background:rgba(12,9,9,.92)!important;border:1px solid rgba(120,44,44,.7)!important;border-radius:0!important'],[H+'#bossbar #bossHP','background:linear-gradient(#a32a30,#6d141c)!important'],
 // 쓰러졌을 때(R2076): 까만 바탕의 긴 종이 띠 → 누운 영웅과 그 자리가 보이는 어둠 아래에 한 장, 정본 문장을 가장 크게
 [H+'#modal:has(#reviveHome)','background:radial-gradient(64% 58% at 50% 42%,rgba(10,4,5,.1),rgba(10,4,5,.62) 62%,rgba(8,3,4,.93))!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;align-items:flex-end!important;padding-bottom:max(6vh,calc(env(safe-area-inset-bottom,0px) + 10px))!important'],
 [H+'#modal:has(#reviveHome) #panel','width:min(620px,94vw)!important;max-width:none!important;min-height:0!important;padding:26px 30px 24px!important;text-align:center!important'],
 [H+'#panel:has(#reviveHome) h2',`font:700 13px/1.3 ${SERIF}!important;letter-spacing:.24em!important;color:#8e1f28!important;background:none!important;padding:0!important;margin:0 0 10px!important`],[H+'#panel:has(#reviveHome) h2::after','display:none!important'],[H+'#panel:has(#reviveHome) .eyebrow','display:none!important'],
 [H+'#panel:has(#reviveHome) h2+p',`font:400 clamp(30px,3.1vw,42px)/1.15 ${INK}!important;color:#1b1512!important;margin:0 0 20px!important;max-width:none!important`],
 [H+'#panel:has(#reviveHome) .actions','display:grid!important;grid-template-columns:1fr 1fr;gap:10px!important;margin:0!important'],
 [H+'#panel:has(#reviveHome) .actions>button',`display:block;width:auto!important;min-height:56px;margin:0!important;padding:9px 10px 10px!important;font:700 15px/1.3 ${SERIF}!important`],
 [H+'#panel #reviveHome::after','content:"패시브와 되찾은 기억은 그대로 남습니다"'],[H+'#panel #deathLoad::after','content:"마지막으로 저장된 때부터 이어 합니다"'],[H+'#panel :is(#reviveHome,#deathLoad)::after','display:block;margin-top:3px;font-size:11.5px;font-weight:400;opacity:.78'],
 // 재사용 중: 숫자 막 뒤로 이름과 키 글자가 겹쳐 비치던 것 → 이름은 감추고 키 글자는 막 위에
 [PC+'.skill:has(>.cd:not(:empty))>.label','visibility:hidden!important'],[PC+'.skill:has(>.cd:not(:empty))>kbd','z-index:3!important'],
 // ── 휴대폰 ──
 [MO+'#noticeShelfR63R2 :is(#hint,#toast)','border:0!important;border-image:none!important;outline:0!important;box-shadow:none!important'],
 [MO+'#mobileSettingsR63,'+MO+'#mob3dSwitchR1780',`background:rgba(20,17,15,.66)!important;border:1px solid rgba(147,124,84,.42)!important;border-radius:1px!important;color:#dccfb4!important;font-family:${SERIF}!important`],
 [MO+'#noticeShelfR63R2',`border:0!important;background:linear-gradient(rgba(${DK},.97),rgba(${DK},1))!important`],
 [MO+'#mobileMapR74',`font:700 13px/1.3 ${SERIF}!important;color:#eadcbc!important;background:linear-gradient(90deg,rgba(${DK},.82),rgba(${DK},.5) 70%,rgba(${DK},0))!important;border:0!important;border-left:2px solid #c0924c!important;border-radius:0!important`],
 [MO+'#heroCard.mobile-hud-r63',`background:radial-gradient(90% 90% at 30% 60%,rgba(${DK},.78),rgba(${DK},0))!important;border:0!important`],
 // ── 나침반 ──
 [H+'#navCompassR100 .label',`font:700 12px/1.35 ${SERIF}!important;color:#eadcbc!important;word-break:keep-all`],[H+'#navCompassR100 .dist',`font:400 11px/1.4 ${SERIF}!important`],/* 나침반 글 '탭: 길잡이 ON' 은 마우스로 하는 사람에게 낯설다 → 원래 글(polish-r101 은 해시로 묶인 파일)은 두고 보이는 글만 바꾼다 */[H+'#navCompassR100 .guideR101','font-size:0!important;line-height:1.3;color:#a3b59b!important;white-space:nowrap'],[H+'#navCompassR100 .guideR101::after','content:"길잡이 켜기";font-size:11px!important'],[H+'#navCompassR100 .guideR101,'+H+'#navCompassR100 .guideR101::after',`font-family:${SERIF}!important`],[H+'#navCompassR100.guideOn .guideR101::after','content:"길잡이 켜짐"'],[H+'#navCompassR100.guideOn .guideR101','color:#f0c675!important'],
].map(([s,d])=>s+'{'+d+'}').join('\n')+'\n@media (min-width:1700px) and (min-height:900px){'+PC+'footer{zoom:1.2}'+PC+'header #regionName{font-size:30px!important;line-height:26px!important}'+PC+'#quest.r93-dock #questInlineSummary{font-size:14px!important}}'
 +'\n@media (max-height:480px){'+H+'#modal:has(#reviveHome){padding-bottom:max(8px,env(safe-area-inset-bottom,0px))!important}'+H+'#modal:has(#reviveHome) #panel{padding:12px 18px 12px!important}'+H+'#panel:has(#reviveHome) h2{font-size:11px!important;margin-bottom:5px!important}'+H+'#panel:has(#reviveHome) h2+p{font-size:27px!important;margin-bottom:10px!important}'+H+'#panel:has(#reviveHome) .actions>button{min-height:48px;padding:6px 8px 7px!important;font-size:14px!important}}'
 +'\n@media (prefers-reduced-motion:reduce){'+H+'#stage #banner,'+H+'footer{transition-duration:.01s!important}}';
const face=(f,w,x)=>`@font-face{font-family:"Nanum Myeongjo";font-weight:${w};src:url(./assets/r2069/${f}-${w}.woff2) format("woff2");font-display:swap${x||''}}`;/* 나눔명조에는 한자가 없어 게임 글의 한자만 본명조에서 */
const FACE=[400,700].map(w=>face('myeongjo',w)+face('hanja',w,';unicode-range:U+4E00-9FFF')).join('');
function style(){D.documentElement.classList.toggle('r2069',on);if(on&&!$('r2069Css')){const s=D.createElement('style');s.id='r2069Css';s.textContent=FACE+css;(D.head||D.documentElement).appendChild(s);}}
const flag=(e,c,v)=>{if(e&&e.classList.contains(c)!==v)e.classList.toggle(c,v);};
// ── 지역 이름 카드 ──
const HOLD=2300,LIMIT=25000;let want=null,show=null,clock=0;
const video=()=>!!D.querySelector('#r309v,#r309,#r368v,#r369v,#r372v'),curtain=()=>!!$('r1138Curtain')||!!D.querySelector('.r2066fade');
const covered=()=>video()||G(()=>!!loading,false)||G(()=>!!modal,false)||G(()=>!!storyScene,false);
// R420 은 8.5칸 안에 누가 서 있기만 해도 전투로 본다. 첫 상대(R2071, 7.7칸 앞)를 멀리서 보는 동안은 싸움이 아니므로 6칸 안으로 다가섰을 때부터 센다.
const near=()=>G(()=>room.enemies.some(e=>e&&e.hp>0&&!e.hero&&!e.ally&&e.spawnState!=='hidden'&&Math.hypot(e.x-player.x,e.y-player.y)<6),false);
const fight=()=>G(()=>!!room.engaged,false)||D.body.classList.contains('r420-combat')&&near();
// R2080: 보스 등장 그림(R1641)이 이름을 크게 보여 주는 동안 지역 이름은 자리를 비킨다. 휴대폰은 이름 자리와 체력 구슬 자리가 같으므로 싸움이 붙으면 물러난다
/* R3080: 등장 장면(R2951·R2460)도 이름을 크게 쓴다 → 같은 규칙. 장면 동안 가려져 있다가 끝날 때 보스 이름 위에 되살아났다 */
const cutUp=()=>$('r1641Cut')?.style.visibility==='visible'||['r2951Cine','r2460Cine'].some(k=>D.body.classList.contains(k)),phone=()=>D.body.classList.contains('mobile-live-r63');
function dress(){const b=$('banner');if(!b)return null;let nm=b.querySelector(':scope>.x-nm'),sm=b.querySelector(':scope>small');
 if(!nm){const t=[...b.childNodes].filter(n=>n.nodeType===3);nm=D.createElement('b');nm.className='x-nm';nm.textContent=t.map(n=>n.data).join('').trim();for(const n of t)n.remove();b.insertBefore(nm,b.firstChild);}
 flag(nm,'x-plain',!inky(nm.textContent));
 if(sm&&!sm.dataset.r2069){sm.dataset.r2069='1';const m=/^(\S+?부)\s+[—–-]\s+(.+)$/.exec(sm.textContent.trim());if(m){sm.textContent=m[1]+' ';const i=D.createElement('i');i.textContent=m[2];sm.appendChild(i);}}
 return nm.textContent?b:null;}
function low(){const s=$('stage')?.getBoundingClientRect();if(s)D.documentElement.style.setProperty('--x2069b',Math.max(0,Math.round(innerHeight-s.bottom))+'px');}
function hide(b){if(b)flag(b,'x-now',false),flag(b,'x-on',false);flag(D.body,'x2069card',false);show=null;setTimeout(()=>{if(!show)flag(D.body,'x2069name',false);},650);/* 알림은 이름이 옅어진 다음에 */}
function frame(t){try{const b=$('banner');
 if(want&&!show){const z=G(()=>room.id,null);if(t-want.at>LIMIT||z!==want.zone&&!G(()=>loading,false)){want=null;}
  else if(cutUp())want=null;/* 놓친 이름은 싸움 한가운데에 띄우지 않는다(위 띠에 늘 있다) */
  else if(z===want.zone&&!covered()&&!(phone()&&fight())){flag(b,'x-quick',false);if(dress()){low();const now=curtain();flag(b,'x-now',now);flag(b,'x-on',true);show={zone:z,k:0,last:t,at:t};flag(D.body,'x2069name',true);clock=G(()=>time,0);stats.cards++;if(now)stats.held++;if(!fight())flag(D.body,'x2069card',true);}want=null;}}
 else if(show&&(cutUp()||phone()&&fight())){flag(b,'x-quick',true);hide(b);}
 else if(show){
  if(covered()||G(()=>room.id,null)!==show.zone){const again=G(()=>room.id,null)===show.zone&&show.k<HOLD*.6;const z=show.zone;hide(b);if(again){want={zone:z,at:t};stats.requeued++;}}
  // 막 걷힌 뒤에는 장면이 끊길 수 있다 → 한 장면에 많아야 50ms 로 세어, 끊긴 사이에 이름이 사라지지 않게 한다
  else{const g=G(()=>time,0);if(g>clock&&toastUntil>clock)toastUntil=Math.max(toastUntil+g-clock,g+2.7);clock=g;/* 카드가 떠 있는 동안 알림 시간은 흐르지 않고, 걷히면 적어도 2.7초(나타나는 시간 포함) 남는다 */
   if(!curtain())show.k+=Math.min(50,Math.max(0,t-show.last));show.last=t;if(curtain())show.at=t;if(show.k>120)flag(b,'x-now',false);if(fight())flag(D.body,'x2069card',false);if(show.k>=HOLD||t-show.at>9000)hide(b);}}
 }catch(e){fail(e);want=null;try{hide($('banner'));}catch(_){}}
 if(want||show)requestAnimationFrame(frame);else running=false;}
let running=false;
function queue(){want={zone:G(()=>room.id,null)||G(()=>zone,null),at:performance.now()};if(show)hide($('banner'));if(!running){running=true;requestAnimationFrame(frame);}}
if(typeof banner==='function'){const base=banner;banner=function(...a){const r=base.apply(this,a);if(on)try{queue();}catch(e){fail(e);}return r;};}
// ── 지금 할 일(R2076) ──
function say(ph,o){const first=o.gate?'문을 열려면 먼저'+(o.next?' · '+o.next:' 이 지역의 부탁을 마쳐야 합니다'):'',side=o.quest?' · '+o.quest:'';
 switch(ph){case 'route':return '두 갈래 길 가운데 하나로 중앙 전투실까지'+(o.tool?' · 가는 길에 '+o.tool:'')+side;/* R3583: 나침반이 맵 장치를 가리키면 글도 함께 말한다 */
  case 'rally':return '중앙 전투실에 모여든 적과 싸우기'+(o.left>0?' · 남은 적 '+o.left:'')+side;
  case 'door':case 'doorStory':return first?'보스 '+first:'보스 문 앞에서 '+o.key;
  case 'boss':return '보스 구역의 적 쓰러뜨리기';
  case 'exit':case 'exitStory':return first?'다음 기억의 '+first:'다음 기억으로 가는 문 앞에서 '+o.key;}return null;
}
let goalAt=-1e9,goalKey=null,goalText=null;
function goal(){if(!on)return null;try{const r=room;if(!r||r.layer==='DREAM')return null;
 const ph=(r.id==='ep1a08'&&G(()=>W.__STORYWORLD_HOSPITAL_MAZE_PROGRESSION__.inspect().state?.phase,null))||G(()=>W.__STORYWORLD_WORLD_COMBAT_R78__.state(r)?.phase,null);if(!ph)return null;
 const t=performance.now(),k=r.id+ph;if(k===goalKey&&t-goalAt<200)return goalText;goalKey=k;goalAt=t;/* 목표 글은 장면마다 고쳐 쓰이므로 0.2초에 한 번만 센다 */
 const o={left:0,quest:'',next:'',gate:false,key:G(()=>KR291.i,'C')};
 if(ph==='route')o.tool=G(()=>{const g=W.__STORYWORLD_NAV_GOAL_R103__();return g&&g.kind==='objective'&&g.owner?String(g.label||''):'';},'')||'';
 if(ph==='rally')o.left=r.enemies.filter(e=>e&&e.hp>0&&!e.boss&&!e.hero&&!e.ally).length-G(()=>W.__STORYWORLD_SMALL_FIGHTS_R4240__.spares(r),0);/* R4240: 나서지 않고 함께 빠지는 몹은 세지 않는다 */
 // 이 지역의 부탁(R840)과 문을 막는 조건(R1060·R1093)은 원래 스크립트가 정한 대로 읽기만 한다
 const Q=W.__STORYWORLD_QUEST_R840__,q=G(()=>Q.inspect(),null),d=q&&q.zone===r.id?G(()=>Q.def(r.id),null):null;
 if(d&&q.visible){const talk=(d.npc&&d.npc.name||'인물')+'에게 말 걸기',work=(d.quest&&d.quest.hud||'')+(d.quest&&d.quest.type==='kill'?' '+(q.kills|0)+'/'+(q.need|0):''),step=q.state==='new'?talk:q.state==='on'?work:q.state==='drop'?'떨어진 단서 줍기':'';
  if(q.state==='on'||q.state==='drop')o.quest=step;
  o.gate=!!step&&(G(()=>W.__STORYWORLD_CLUE_GATE_R1060__.inspect().left,0)>0||G(()=>W.__STORYWORLD_QUEST_GATE_R1093__.inspect().left,0)>0);if(o.gate)o.next=step;}
 return goalText=say(ph,o);}catch(e){fail(e);return null;}}
// ── 때가 되면 나오는 표시 ──
let hp=0,hurt=-1e9,song='',sung=0;
function sweep(){try{if(!on)return;const t=performance.now(),p=G(()=>player,null);
 flag($('upgradeBtn'),'x2069off',/· 0$/.test($('upgradeBtn')?.textContent||''));flag($('awakeText'),'x2069off',/^EGO 준비$/.test($('awakeText')?.textContent||''));
 if(p){const h=+p.hp||0;if(h<hp-.5)hurt=t;hp=h;const full=G(()=>h>=maxHP()*.995,false);flag($('hpBandR1440'),'x2069off',!(fight()||!full&&h>0||t-hurt<4000));}
 const m=$('r1141Narr'),k=m&&m.classList.contains('on')&&m.classList.contains('music')?m.textContent:'';if(k!==song){song=k;sung=t;}flag(D.body,'x2076fight',!!k&&t-sung>3500&&near());
 const c=$('r1641Cut'),cb=c&&c.querySelector('b');if(cb)flag(cb,'x-ink',!!cb.textContent&&inky(cb.textContent));
 const n=$('regionName');if(n)flag(n,'x-plain',!inky(n.textContent));
 }catch(e){fail(e);}}
style();setInterval(sweep,200);sweep();
function set(v){on=!!v;G(()=>on?localStorage.removeItem(KEY):localStorage.setItem(KEY,'off'));style();if(!on){want=null;hide($('banner'));for(const e of D.querySelectorAll('.x2069off'))e.classList.remove('x2069off');flag(D.body,'x2076fight',false);}else sweep();return on;}
W.__STORYWORLD_FIRST_HUD_R2069__=Object.freeze({revision:REV,KEY,GLYPHS,inky,set,goal:()=>goal(),near:()=>near(),inspect:()=>({revision:REV,on,want:want&&want.zone,show:show&&show.zone,stats:{...stats},lastError})});
})();
