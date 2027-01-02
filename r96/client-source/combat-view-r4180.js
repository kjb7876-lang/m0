// R4180 — 전투 화면 정보·창·글씨를 큰 화면에서도 또렷하게. 사용자 2026-12-31 "70이상목표로 진행 / 처음 1~2시간 + 주요 보스전, 전투 시야 기준".
//  지금 판을 1920×1080 으로 잰 결과: 싸움 글씨가 11~15픽셀, 보스 이름 15픽셀·띠 두께 10픽셀, 상태는 글 네 줄이 발밑·영웅 이름 위·기술 칸 위·오른쪽 끝에 흩어져 있었다.
//  ① 배율: 1280×720 을 1로 보고 창 크기에 맞춰 위 띠·아래 띠·나침반·안내 글·창이 함께 커진다(PC 만). 1080 에서 가장 작은 글이 16픽셀.
//  ② 보스 띠: 화면 한가운데, 이름은 붓글씨, 띠는 두껍게, 남은 %는 늘. 중간 보스가 싸움 시작 전부터 보일 때 띠가 가득 찬 채 멈춰 있던 것도 고친다(모든 기기).
//  ③ 상태 한 줄: 기술 칸 바로 위에 그림 원판과 남은 초. 나쁜 상태는 붉은 테로 앞쪽에. 새로 걸리면 이름을 잠깐 보여 준다. 손전투·EGO 초도 이 줄로 모은다. '받는 피해 ×…'는 뜻을 글로 읽어야 해서(R2170 검사) 구슬 옆에 글로 남긴다.
//  ④ 영웅 발밑의 글은 그리지 않고 체력 줄만 남긴다(숫자는 왼쪽 아래 구슬). 창이 열리면 싸움 자막은 물러난다(모든 기기).
//  수치·단추·판정은 그대로다. 끄기: localStorage 'storyworld.r4180.view'='off'. 점검: __STORYWORLD_COMBAT_VIEW_R4180__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_COMBAT_VIEW_R4180__)return;
const REV='R4180-combat-view-1',KEY='storyworld.r4180.view',D=document,W=window,$=id=>D.getElementById(id);
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},stats={rows:0,bars:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,160);};
let want=G(()=>localStorage.getItem(KEY),null)!=='off',active=false,k=1;
/*pure*/
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// 창 크기 → 배율. hud: 글·위 띠, foot: 기술 칸과 구슬(자리를 덜 차지하게 조금 작게), win: 창
function scaleOf(w,h){const s=clamp(Math.min(w/1280,h/720),1,3);return {hud:+s.toFixed(3),foot:+Math.max(1,s*.86).toFixed(3),win:+Math.max(w>=1500&&h>=900?1.22:1,s*.947).toFixed(3)};}
const NAME={'이동↓':'느린 걸음','공속↓':'느린 손','공명↓':'공명 빠짐','재사용 지연':'늦은 기술','흡혈↓':'흡혈 줄어듦'};
// 상태 이름 → 그림. n 은 status-icons 의 칸, src 는 이미 화면에 있는 기술 칸의 그림
const ART=[[/^EGO|^사몽/,{src:'egoBtn'}],[/찰나|방어/,{src:'guardBtn'}],[/출혈/,{n:1,hue:'hue-rotate(-95deg) saturate(1.5)'}],[/흑염/,{n:8}],[/화상/,{n:0}],[/중독|독/,{n:1}],[/질병|감염/,{n:2}],[/빙결|냉상|얼/,{n:3}],[/속박|느린 걸음|이동/,{n:4}],[/감전/,{n:5}],[/늦은|느린 손|시간|지연/,{n:6}],[/저주|타락|공명|잔향/,{n:7}],[/흡혈/,{n:8}]];
// 손전투: 기본 공격과 같은 초승달을 쓰니 기술 칸이 하나 더 있는 것처럼 보였다 → 칼자루를 쥔 손
const FIST='data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%22.5%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23efe3c8%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23b1935f%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%234a3322%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20d%3D%22M54%203L60%206%2042%2027%2035%2022Z%22%20fill%3D%22%23cfd5d6%22%2F%3E%3Cpath%20d%3D%22M54%203L57%204%2038%2025%2035%2022Z%22%20fill%3D%22%237f8a90%22%2F%3E%3Cpath%20d%3D%22M22%2041L29%2046%2015%2060%208%2055Z%22%20fill%3D%22%236f5535%22%2F%3E%3Cg%20fill%3D%22url%28%23g%29%22%20stroke%3D%22%231c100b%22%20stroke-width%3D%221.7%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M14%2027c4-6%2011-10%2018-10%209%200%2018%206%2020%2015%202%208-2%2016-9%2020-7%204-16%203-22-2-7-6-11-15-7-23Z%22%2F%3E%3Cpath%20d%3D%22M15%2026c3-4%209-4%2011%200l3%209c0%204-7%206-10%202-3-3-5-8-4-11Z%22%2F%3E%3Cpath%20d%3D%22M25%2021c3-4%209-4%2011%200l3%2010c0%204-7%206-10%202-3-3-5-9-4-12Z%22%2F%3E%3Cpath%20d%3D%22M36%2020c3-3%208-2%2010%202l2%209c0%204-7%205-9%202-3-4-4-9-3-13Z%22%2F%3E%3Cpath%20d%3D%22M17%2040c6-1%2013-3%2020-3%205%200%206%207%201%208-5%201-10%202-15%202Z%22%2F%3E%3C%2Fg%3E%3Cg%20stroke%3D%22%231c100b%22%20stroke-opacity%3D%22.5%22%20stroke-width%3D%221.1%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M28%2051c7%201%2014-2%2018-8M31%2048c5%200%2010-2%2013-6M49%2035c1%203%200%206-1%208M19%2030l2%205M29%2025l2%206M40%2024l2%205%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E';
const artOf=name=>(ART.find(([r])=>r.test(name))||[0,{n:7}])[1];
// 게임이 세는 상태 줄 + 따로 떠 있던 손전투 글 → 한 줄. 나쁜 것이 앞
function rowsOf(list,hand){const seen=new Set(),out=[];for(const r of list||[]){if(!r||!(r.remaining>0)||!Number.isFinite(r.remaining)||seen.has(r.key))continue;seen.add(r.key);const name=NAME[r.label]||r.label;out.push({key:String(r.key),name,num:String(Math.ceil(r.remaining)),bad:r.kind==='debuff',art:artOf(name)});}
 out.sort((a,b)=>b.bad-a.bad);
 if(hand){const d=/\+(\d+)%/.exec(hand);out.push({key:'hand',name:hand,short:'손전투',num:d?d[1]+'%':'',bad:false,art:{svg:FIST}});}return out;}
// 화면 가운데 큰 글자가 이미 말한 재해 이름인가('재해 · 산성비 — 뿌리의 문지기' ↔ '재해 · 산성비')
const saidBig=(text,big)=>!!big&&/재해 · /.test(text)&&String(text).split(' — ')[0].trim()===String(big).trim();
// R4186 음악 쪽지 '작곡가 · 곡 이름(· 악장) · 설명.' 을 셋으로. 곡 이름에도 가운데 점이 있어 앞의 하나와 마침표로 끝나는 뒤의 하나만 떼어 낸다
const songOf=text=>{const p=String(text||'').split(' · ').map(x=>x.trim()).filter(Boolean);if(!p.length)return null;if(p.length===1)return {by:'',title:p[0],desc:''};const by=p.shift(),desc=p.length>1&&/[.!?…]$/.test(p.at(-1))?p.pop():'';return {by,title:p.join(' · '),desc};};
const nearOf=t=>{const m=/^(\d+(?:\.\d+)?)m$/.exec(String(t||'').trim());return !!m&&+m[1]<=4;};
/*end*/
const SER='"Nanum Myeongjo","SWFace","Noto Serif KR",AppleMyungjo,Batang,serif',INK='"SWInk","Nanum Brush Script","Nanum Myeongjo",serif',A='./assets/r2300/';
// :not(#…) 는 우선순위만 올린다(R2069·R2300·R3335 의 !important 를 이기려고)
const MORE='url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2060%2026%22%3E%3Cpath%20d%3D%22M3%204C12%209%2021%2015%2030%2022%2039%2015%2048%209%2057%203%2049%207%2039%2011%2030%2016%2021%2011%2012%207%203%204Z%22%20fill%3D%22%233a2a24%22%2F%3E%3C%2Fsvg%3E")';
const N=':not(#_1):not(#_2):not(#_3):not(#_4):not(#_5):not(#_6):not(#_7)',H='html.r4180'+N,B=H+' body',P=H+'.r2293.r1085Ink.r1086Hanji #panel.r2293P',NUM='font-variant-numeric:lining-nums tabular-nums';
const css=`
/* ── 위 띠: 막대를 걷고 장면 위에 그늘만 ── */
${B} header{background:none!important;overflow:visible!important;align-items:flex-start!important}
${B}:not(.r376cine) #stage::before{height:calc(96px*var(--cv))!important;background:linear-gradient(rgba(6,7,9,1) 0%,rgba(6,7,9,.95) 12%,rgba(6,7,9,.78) 28%,rgba(6,7,9,.5) 47%,rgba(6,7,9,.22) 68%,rgba(6,7,9,.06) 86%,rgba(6,7,9,0) 100%)!important}
${B}::before{content:"";position:fixed;left:0;right:0;top:0;height:var(--top);background:#060709;z-index:0;pointer-events:none}
${B} header .region{zoom:var(--cv);margin-top:3px!important;max-width:calc(66vw/var(--cv))!important}
${H}.cv80boss body header .region{max-width:calc(50vw/var(--cv) - max(206px,16.3vw/var(--cv)) - 30px)!important}
${B} header #regionName{font-size:25px!important;line-height:25px!important}${B} header #regionName.x-plain{font-size:18px!important}
${B} #quest.r93-dock #questInlineSummary{font-size:12.5px!important;line-height:17px!important}
${B} header .topnav{zoom:var(--cf);margin-left:auto!important;margin-top:7px!important}
${B} header .topnav button{font-size:13px!important;min-height:30px!important}
${B}.r420-focus.r420-combat header:not(:hover)>.region{opacity:.62!important}
/* ── 보스 띠 ── */
${B} header #bossbar{position:absolute!important;left:50%!important;right:auto!important;top:4px!important;zoom:var(--cv)!important;width:max(412px,calc(32.6vw/var(--cv)))!important;max-width:none!important;transform:translateX(-50%)!important;padding:2px 10px 5px!important;background:radial-gradient(56% 74% at 50% 46%,rgba(9,6,7,.82),rgba(9,6,7,.5) 62%,rgba(9,6,7,0))!important}
${B} #bossbar #bossTitle{font:700 17px/22px ${SER}!important;padding:0 46px!important;margin:0 0 3px!important;color:#fbeed2!important;white-space:nowrap;text-shadow:0 0 3px #000,0 2px 7px #000!important}
${B} #bossbar #bossTitle.cv80ink{font:400 23px/23px ${INK}!important;letter-spacing:.01em!important}
${B} #bossbar .bar{height:11px!important;min-height:11px!important;box-shadow:none!important;background:#3a1a17!important}
${B} #bossbar .bar::before{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(#e9c58a66 0 1px,#0000 1px calc(100% - 1px),#0008 0)}
${B} #bossbar #bossHPNumbersR66{opacity:0}
${B} #bossbar::after{right:12px!important;top:7px!important;font:800 15px/17px ${SER}!important;${NUM};color:#ffd9c6!important}
${B} #r2510Must{margin-top:7px!important;max-width:430px!important}
${B} #r600Hud{font-size:calc(11px*var(--cv))!important}
/* ── 아래 띠 ── */
${B} footer{zoom:var(--cf)!important;overflow:visible!important}
${B} footer :is(.hotbar,#heroCard){zoom:1!important}
${B} footer .hotbar{position:relative!important}
${B} footer .skill>.label,${B} footer .skill[data-n]>.label::after{font-size:12.5px!important;line-height:14px!important}
${B} footer .skill>kbd,${B} footer .skill>kbd::before{font-size:12.5px!important}
${B} footer .skill>kbd::before{line-height:16px!important}
${B} footer .skill.x-no::before{font-size:13.5px!important}
/* R4184: 도는 기술과 쓸 수 있는 기술의 밝기가 비슷했다 → 도는 동안은 어둡고 색이 빠지고, 쓸 수 있으면 금빛 테 안쪽이 은은히 밝다 */
${B} footer .skill:is(.x-cd,.x-no):not(.x-on)>img{filter:brightness(.5) saturate(.3)!important}
${B} footer .skill.x-cd:not(.x-on){--c:#6a5c47}
${B} footer .skill:is(#blinkBtn,#guardBtn,#specialBtn,#story-wer-w,#story-wer-e,#story-wer-r,#egoBtn):not(.x-cd):not(.x-no):not(.x-on){background:radial-gradient(circle at 50% calc(var(--d)/2),#f0c06a00 calc(var(--d)*.3),#f0c06a4d calc(var(--d)*.47),#f0c06a00 calc(var(--d)*.6)),url("./assets/r2300/disc.webp") 50% 0/var(--d) var(--d) no-repeat!important}
${B} footer :is(#heroStats>#xpText,#buildText,#awakeText,#r2100Chip,#r2100Chip *){font-family:${SER}!important}
${B} footer #r2100Chip :is(small,i,em,span,b):not(:has(*)){font-size:max(12.5px,1em)!important}
${B} footer :is(#buildText,#awakeText,#heroStats>#xpText){font-size:12.5px!important}
${B} footer .r93-hp>b::after{font-size:13px!important}
${B} footer #hpBandR1440{font-size:12.6px!important;line-height:14px!important;transform:translateY(-5px)!important}/* 이름 줄에 붙어 보이지 않게 */
${B} footer :is(#manualBonusR274,.cv80off){visibility:hidden!important;opacity:0!important;pointer-events:none!important}
/* ── 상태 한 줄 ── */
#cv80States{display:none}
${B} #cv80States{position:absolute;left:50%;bottom:calc(100% + 7px);transform:translateX(-50%);display:flex;gap:7px;align-items:flex-end;height:43px;pointer-events:none;z-index:4}
${B} #cv80States.lift{bottom:calc(100% + 28px)}/* EGO 단추 위의 '피해 ×2.7'(#r4230Ego)이 떠 있으면 그 위로 */
${B} #r4230Ego{font-size:12.6px!important}/* 아래 띠 배율을 곱해 1080 에서 16픽셀 이상 */
${B}:is(.r376cine,.x2069card,.r3335Win) #cv80States{visibility:hidden}
${B} #cv80States .c{position:relative;width:30px;height:43px;flex:0 0 30px;--e:#d8b06a}
${B} #cv80States .c.bad{--e:#e2553f}
${B} #cv80States i{position:absolute;left:0;top:0;width:30px;height:30px;border-radius:50%;background:url("${A}disc.webp") center/100% 100% no-repeat}
${B} #cv80States i::before{content:"";position:absolute;inset:4px;border-radius:50%;background:var(--a) var(--ap,center)/var(--as,contain) no-repeat;filter:var(--af,none)}
${B} #cv80States i::after{content:"";position:absolute;inset:-2px;background:var(--e);-webkit-mask:url("${A}ring.webp") center/100% 100% no-repeat;mask:url("${A}ring.webp") center/100% 100% no-repeat}
${B} #cv80States b{position:absolute;left:-9px;right:-9px;bottom:0;text-align:center;white-space:nowrap;font:800 13px/13px ${SER};${NUM};letter-spacing:-.03em;color:#fff3d8;-webkit-text-stroke:3px #0b0706;paint-order:stroke fill}
${B} #cv80States .bad b{color:#ffc3b0}
${B} #cv80States em{position:absolute;left:50%;bottom:calc(100% + 1px);transform:translateX(-50%);white-space:nowrap;font:700 13px/16px ${SER};color:#fbe8c4;text-shadow:0 0 3px #000,0 1px 5px #000;opacity:0;transition:opacity .3s ease}
${B} #cv80States .bad em{color:#ffb9a4}${B} #cv80States .say em{opacity:1}
${B} #cv80States .say i{animation:cv80In .4s cubic-bezier(.2,.8,.3,1)}
${B} #cv80States .end{animation:cv80End .5s ease-in-out infinite alternate}
@keyframes cv80In{0%{transform:scale(1.7);filter:brightness(2)}100%{transform:none}}
@keyframes cv80End{to{opacity:.45}}
@media (prefers-reduced-motion:reduce){${B} #cv80States :is(i,.c){animation:none!important}}
html.cv80calm #cv80States :is(i,.c){animation:none!important}
/* ── 나침반·안내·자막·쪽지 ── */
${B} #navCompassR100{zoom:var(--cf);top:42px;width:108px!important;right:10px!important}
${B} #navCompassR100 .label{font-size:13px!important;max-width:108px!important}
${B} #navCompassR100 .dist{font-size:12.5px!important}${B} #navCompassR100 .guideR101::after{font-size:12.5px!important}
/* R4186: 밝은 바닥에서 글이 묻혔다 → 뒤에 옅은 먹 바탕, 바늘은 붓끝 모양. 싸우는 동안 길잡이 글은 물러나고, 거의 다 오면 테가 밝아진다 */
${B} #navCompassR100{isolation:isolate}
${B} #navCompassR100::before{content:"";position:absolute;z-index:-1;left:-34px;right:-34px;top:-26px;bottom:-24px;pointer-events:none;background:radial-gradient(closest-side,rgba(7,6,8,.66),rgba(7,6,8,.5) 45%,rgba(7,6,8,.2) 74%,rgba(7,6,8,0))}
${B} #navCompassR100 .pin{display:none!important}
${B} #navCompassR100 .needle::before{left:-15px!important;top:-9px!important;width:37px;height:18px;border:0!important;background:linear-gradient(90deg,#8a5a24,#e2b457 45%,#fff0c4);clip-path:polygon(100% 50%,62% 24%,30% 4%,38% 34%,0 43%,22% 52%,2% 62%,39% 66%,33% 97%,64% 74%);filter:none!important}
${B} #navCompassR100 .needle::after{display:none!important}
${B} #navCompassR100 .label{text-wrap:balance;color:#f7e9c8!important;text-shadow:0 0 3px #000,0 1px 5px #000!important}
${B} #navCompassR100 .dist{color:#e0c88f!important;text-shadow:0 0 3px #000!important}
${B} #navCompassR100 .guideR101{transition:opacity .3s ease;text-shadow:0 0 3px #000!important}
${B}.r420-combat #navCompassR100:not(:hover):not(.guideOn) .guideR101{opacity:0;transition:none}
${B} #navCompassR100.cv86near .ring{filter:drop-shadow(0 0 7px #f3c66ecc) brightness(1.25)}
${B} #r177Doc{right:calc(122px*var(--cf))!important}
${B}.r420-focus #noticeShelfR63R2{zoom:var(--cf);bottom:172px!important;height:28px!important;transform:none!important}
${B} #noticeShelfR63R2 :is(#hint,#toast,#fatal){font-size:13.5px!important;line-height:20px!important;padding:2px 34px!important}
${B} #x2071{zoom:var(--cf);bottom:calc(var(--x2071b,0px)/var(--cf) + 44px)!important}
${B} #r450Beat{font:700 calc(12.6px*var(--cv))/1.55 ${SER}!important;bottom:max(25vh,calc(214px*var(--cf)))!important;max-width:min(62vw,calc(600px*var(--cv)))!important;color:#f3ead8!important}
${B}:not(.r376cine):not(.r600On) #r1141Narr.pc{left:auto!important;right:calc(12px*var(--cv))!important;width:calc(250px*var(--cv))!important;bottom:calc(118px*var(--cf))!important}
${B} #r1141Narr.pc .n{font-size:calc(11px*var(--cv))!important}${B} #r1141Narr.pc .t{font-size:calc(12.5px*var(--cv))!important}${B} #r1141Narr.pc.music .t{font-size:calc(11.5px*var(--cv))!important}
${B} #r1141Narr.pc .w{border-radius:1px!important;box-shadow:none!important;background:linear-gradient(90deg,rgba(9,8,9,0),rgba(9,8,9,.74) 14%,rgba(9,8,9,.82))!important;padding-left:calc(26px*var(--cv))!important}
/* R4186: 음악 쪽지는 검은 네모 대신 붓자국 위에 붓글씨 곡 이름, 그 아래 작곡가와 설명 */
${B} #r1141Narr.pc.music .w{position:relative;background:none!important;padding:0!important;overflow:visible!important}
${B} #r1141Narr.pc.music :is(.n,.sc){display:none!important}
#cv86Song{display:none}
${B} #r1141Narr.pc.music{contain:none!important;overflow:visible!important}
${B} #r1141Narr.pc.music #cv86Song{display:block;position:relative;isolation:isolate;text-align:right;padding:calc(10px*var(--cv)) calc(6px*var(--cv)) calc(4px*var(--cv)) 0}
${B} #cv86Song::before{content:"";position:absolute;z-index:-1;left:-22%;right:-12%;top:-14%;bottom:-22%;background:radial-gradient(closest-side,rgba(7,6,8,.74),rgba(7,6,8,.56) 48%,rgba(7,6,8,.2) 78%,rgba(7,6,8,0))}
${B} #cv86Song b{display:block;position:relative;font:400 calc(23px*var(--cv))/1.15 "SWCraft","Nanum Myeongjo",serif;font-synthesis:none;color:#f8e8c4;text-shadow:0 0 4px #000,0 2px 6px #000;text-wrap:balance;word-break:keep-all}
${B} #cv86Song b::after{content:"";display:block;margin:calc(2px*var(--cv)) 0 calc(3px*var(--cv)) auto;width:calc(150px*var(--cv));height:calc(7px*var(--cv));background:linear-gradient(90deg,#a8742c00,#d8a653 55%,#8e1f17);-webkit-mask:url("./assets/r2293/stroke.webp") center/100% 100% no-repeat;mask:url("./assets/r2293/stroke.webp") center/100% 100% no-repeat;transform:scaleX(-1);transform-origin:center}
${B} #cv86Song i{display:block;font:700 calc(12.5px*var(--cv))/1.4 ${SER};font-style:normal;color:#e3bf78;text-shadow:0 0 3px #000}
${B} #cv86Song p{margin:calc(2px*var(--cv)) 0 0;font:700 calc(11.5px*var(--cv))/1.5 ${SER};color:#e6dcc6;text-shadow:0 0 3px #000,0 1px 4px #000;text-wrap:balance;word-break:keep-all}
${B} #cv86Song p:empty,${B} #cv86Song i:empty{display:none}
${B} #r1141Narr.pc.music.on #cv86Song b{animation:cv86Ink .7s cubic-bezier(.3,.7,.3,1)}
@keyframes cv86Ink{0%{clip-path:inset(-20% 0 -20% 100%)}100%{clip-path:inset(-20% -10% -20% -10%)}}
@media (prefers-reduced-motion:reduce){${B} #cv86Song b{animation:none!important}}
html.cv80calm #cv86Song b{animation:none!important}
/* ── 적 이름 ── */
${B} #phase1-labels{clip-path:inset(calc(20px*var(--cv)) 0 calc(96px*var(--cf)) 0)!important}
${B} #phase1-labels>*:not(.n93){font-size:calc(11px*(.4 + .6*var(--cv)))!important;text-shadow:0 0 2px #050303,0 1px 2px #050303,0 0 6px #050303!important;filter:brightness(1.18)}
/* ── 창 ── */
${P}{zoom:var(--cw)!important;max-height:calc((100vh - 64px)/var(--cw))!important}
/* 아래로 더 있으면 가장자리에 붓꼬리 하나: 글이 마침 끊기는 자리에서 창이 끝나면 더 있는 줄 몰랐다 */
${P}.x-more::after{background-image:${MORE},linear-gradient(#77603f00 45%,#77603f66),url("./assets/r2293/hanji.webp")!important;background-position:50% 76%,0 0,0 0!important;background-size:30px 13px,auto,640px 640px!important;background-repeat:no-repeat,repeat,repeat!important}
${P} p{text-wrap:pretty}
/* 보스와 싸우는 동안 음악 쪽지는 쉰다(곡 이름은 왼쪽 위 줄에 그대로 있다) */
html.cv80boss.r4180${N} body #r1141Narr.pc.music{opacity:0!important;visibility:hidden!important;transition:opacity .4s ease,visibility 0s .4s!important}
/* 메뉴는 제목 위 빈자리가 창과 함께 커져 제목만 아래로 처졌다 → 커진 만큼 덜어 '계속'과 높이를 맞춘다 */
${P}.k-menu h2{padding-top:max(12px,calc(26px - 24px*(var(--cw) - 1)))!important;padding-bottom:max(6px,calc(12px - 10px*(var(--cw) - 1)))!important}
${P}.k-menu.x-solo #r176Nav button[data-r176="back"]{margin-top:max(20px,calc(34px - 24px*(var(--cw) - 1)))!important}
/* 영웅 고르기: 어두운 그림 위 작은 고딕 글 → 같은 명조로, 창 크기에 맞게 */
${H} #panel.r1770 :is(.small,.tags span,.x-bars>div,.info>p,.info>p b){font-family:${SER}!important}
${H} #panel.r1770 :is(.small,.tags span,.x-bars>div){font-size:calc(10.8px*var(--cv))!important}
${H} #panel.r1770 :is(.info>p,.info>p b){font-size:calc(11.6px*var(--cv))!important}
${H}.r2293.r1085Ink.r1086Hanji :is(#r1487Card,#r1487Hud .r87-panel){zoom:var(--cw)!important}
`;
// 기기를 가리지 않는 것: 창 위로, 다음 지역 그림이 걷히는 동안 그 위로 비치던 싸움 자막
const ALL='html.cv80:not(.r4180)'+N+' body:not(.mobile-live-r63) footer #manualBonusR274{padding:3px 26px!important;opacity:1!important;color:#f2dca8!important;background:radial-gradient(closest-side,rgba(6,5,7,.94),rgba(6,5,7,.82) 58%,rgba(6,5,7,0))!important;text-shadow:0 0 3px #000,0 1px 3px #000!important}'+'html.cv80 body.r3335Win #r450Beat,html.cv80.cv80veil #r450Beat{opacity:0!important;visibility:hidden!important;transition:none!important}html.cv80 body #r450Beat.cv80up'+N+'{bottom:min(var(--cvTip,25vh),72vh)!important;transform:translateX(-50%)!important}@media (min-width:800px){html.cv80 body #r450Beat.cv80up'+N+'{width:max-content!important;max-width:94vw!important;padding-top:2px!important;padding-bottom:2px!important}}';
const pc=()=>innerWidth>=1000&&!D.body?.classList.contains('mobile-live-r63')&&!G(()=>matchMedia('(pointer:coarse)').matches,false);
const flag=(e,c,v)=>{if(e&&e.classList.contains(c)!==!!v)e.classList.toggle(c,!!v);};
let shape='';
function fit(){const h=D.documentElement,on=want&&pc();if(want&&!$('cv80Css')){const s=D.createElement('style');s.id='cv80Css';s.textContent=css+ALL;(D.head||h).appendChild(s);}
 flag(h,'cv80',want);if(on){const s=scaleOf(innerWidth,innerHeight),t=[s.hud,s.foot,s.win].join();if(t!==shape){shape=t;h.style.setProperty('--cv',s.hud);h.style.setProperty('--cf',s.foot);h.style.setProperty('--cw',s.win);}k=s.hud;}
 if(on!==active){active=on;flag(h,'r4180',on);if(!on){k=1;for(const e of D.querySelectorAll('.cv80off'))e.classList.remove('cv80off');}G(()=>W.dispatchEvent(new Event('resize')));}}
// ── 상태 한 줄 ──
const cells=new Map();let said=null;
function paintArt(i,a){const s=i.style;if(a.svg){s.setProperty('--a','url("'+a.svg+'")');return;}if(a.src){const g=$(a.src)?.querySelector('img');s.setProperty('--a',g?`url("${g.currentSrc||g.src}")`:'none');i.dataset.src=g?g.src:'';return;}
 s.setProperty('--a','url("./assets/r1153/status-icons.webp")');s.setProperty('--as','900% 100%');s.setProperty('--ap',(a.n*12.5)+'% 50%');s.setProperty('--af',a.hue||'none');}
function line(){const bar=D.querySelector('footer .hotbar');if(!bar)return;let box=$('cv80States');if(!box){box=D.createElement('div');box.id='cv80States';box.setAttribute('role','list');box.setAttribute('aria-label','지금 걸린 상태');}if(box.parentNode!==bar)bar.appendChild(box);{const e=$('r4230Ego');flag(box,'lift',!!e&&e.style.display!=='none');}
 const live=G(()=>started&&player&&player.hp>0,false),hand=$('manualBonusR274'),now=performance.now();
 const rows=live?rowsOf(G(()=>W.__STORYWORLD9__.statuses(),[]),hand&&hand.style.display!=='none'?hand.textContent:''):[];
 const left=new Set(cells.keys());let before=null;
 for(const r of rows){let c=cells.get(r.key);left.delete(r.key);
  if(!c){const e=D.createElement('div');e.className='c';e.setAttribute('role','listitem');const i=D.createElement('i'),b=D.createElement('b'),n=D.createElement('em');n.setAttribute('aria-hidden','true');e.append(i,b,n);c={e,i,b,n,at:now};cells.set(r.key,c);paintArt(i,r.art);n.textContent=r.short||r.name;stats.rows++;if(said)flag(said.e,'say',false);said=c;flag(e,'say',true);}
  if(r.art.src){const g=$(r.art.src)?.querySelector('img');if(g&&c.i.dataset.src!==g.src)paintArt(c.i,r.art);}
  if(c.b.textContent!==r.num)c.b.textContent=r.num;if(c.name!==r.name){c.name=r.name;c.e.setAttribute('aria-label',r.name);if(!r.short)c.n.textContent=r.name;}
  flag(c.e,'bad',r.bad);flag(c.e,'end',/^\d+$/.test(r.num)&&+r.num<=2);
  const next=before?before.nextSibling:box.firstChild;if(next!==c.e)box.insertBefore(c.e,next);before=c.e;}
 for(const key of left){const c=cells.get(key);c.e.remove();cells.delete(key);if(said===c)said=null;}
 if(said&&now-said.at>1800){flag(said.e,'say',false);said=null;}
 const a=$('awakeText');flag(a,'cv80off',/^(EGO|사몽)\s*\d+초$/.test(a?.textContent||''));flag(D.documentElement,'cv80calm',G(()=>!!settings.reducedMotion,false));}
// ── 음악 쪽지·나침반(R4186) ──
let sung='';function song(){const n=$('r1141Narr'),w=n?.querySelector('.w');if(!w||!n.classList.contains('music'))return;const t=n.querySelector('.t')?.textContent||'';let e=$('cv86Song');if(e&&sung===t)return;const q=songOf(t);if(!q)return;sung=t;
 if(!e){e=D.createElement('div');e.id='cv86Song';e.append(D.createElement('b'),D.createElement('i'),D.createElement('p'));w.appendChild(e);}const [b,i,p]=e.children;b.textContent=q.title;i.textContent=q.by;p.textContent=q.desc;}
function near(){const n=$('navCompassR100');if(n)flag(n,'cv86near',nearOf(n.querySelector('.dist')?.textContent));}
// ── 보스 띠 ──
// 중간 보스가 가까이 있으면 엔진이 띠를 보이지만 체력은 '교전' 중에만 채웠다 → 보이는 동안은 늘 같은 규칙으로 채운다
function bossFill(){const w=$('bossbar'),f=$('bossHP');if(!w||!f||w.classList.contains('hidden')||G(()=>room.engaged,true))return;const e=G(()=>liveEnemies().find(e=>e.boss||e.midboss),null);if(!e||!(e.maxHp>0))return;const v=clamp(e.hp/e.maxHp*100,0,100)+'%';if(f.style.width!==v){f.style.width=v;stats.bars++;}if(active)G(()=>W.__STORYWORLD_R66__.updateBossHP(e));/* 숫자 줄은 띠를 18픽셀로 키워 휴대폰에서 물결 표시와 닿는다 → PC 만 */}
function bossName(){const t=$('bossTitle'),w=$('bossbar');flag(D.documentElement,'cv80boss',!!w&&!w.classList.contains('hidden'));if(t)flag(t,'cv80ink',!!t.textContent&&G(()=>W.__STORYWORLD_FIRST_HUD_R2069__.inky(t.textContent),false));}
if(typeof updateHUD==='function'){const base=updateHUD;updateHUD=function(...a){const r=base.apply(this,a);if(want)try{bossFill();}catch(e){fail(e);}return r;};}
// R4181: 재해 이름이 가운데 큰 글자와 아래 안내로 두 번 나오던 것 → 큰 글자가 떠 있으면 안내는 쉰다
if(typeof toast==='function'){const base=toast;toast=function(t,...a){if(want&&G(()=>{const b=$('r1468Banner');return b&&b.style.opacity!=='0'&&saidBig(String(t),b.textContent);},false)){stats.hushed=(stats.hushed||0)+1;return;}return base.call(this,t,...a);};}
// R4181: 보스가 분신을 내면 같은 이름 두셋이 '· 분신'까지 달고 포개졌다 → 이름은 본체에만. 몸과 체력 줄은 그대로
/* R4187: 위 띠에 이름이 크게 있는 보스는 머리 위 작은 이름을 쉰다(투구와 겹쳤다). 휴대폰은 그대로 */
const named=e=>(e.boss||e.midboss)&&!D.body?.classList.contains('mobile-live-r63')&&(()=>{const w=$('bossbar'),t=$('bossTitle');return !!w&&!!t&&!w.classList.contains('hidden')&&t.textContent.includes(String(e.name));})();
/* 무한생존의 같은 보스 여럿(심사 권고 #2263): 이름은 영웅에게 가장 가까운 하나에만 */const far=e=>{if(e.r600Boss!==true)return false;const d=q=>Math.hypot(q.x-player.x,q.y-player.y),m=d(e),L=room.enemies;let past=false;for(const q of L){if(q===e){past=true;continue;}if(q.r600Boss!==true||!(q.hp>0)||q.r61Clone||q.name!==e.name)continue;const n=d(q);if(n<m||n===m&&!past)return true;}return false;};
if(typeof drawEnemy==='function'){const base=drawEnemy;drawEnemy=function(e,...a){if(!want||!e||!(e.r61Clone||G(()=>named(e),false)||G(()=>far(e),false))||typeof ctx!=='object'||!ctx)return base.call(this,e,...a);
 const c=ctx,own=Object.prototype.hasOwnProperty.call(c,'fillText'),f=c.fillText,mute=String(e.name);c.fillText=function(t,...q){if(String(t)===mute)return;return f.call(this,t,...q);};try{return base.call(this,e,...a);}finally{if(own)c.fillText=f;else delete c.fillText;}};}
/* 처음 배우는 안내(#x2071 '베기')와 싸움 자막이 같은 자리에 떠서 두 글이 포개졌다 → 안내가 떠 있으면 자막이 그 위로 올라선다. 안내가 먼저 걷혀도 그 문장이 끝날 때까지는 내려오지 않는다 */
let tipUp=0;function clearTip(){const b=$('r450Beat'),t=$('x2071');if(!b)return;const seen=+b.style.opacity>0;
 if(t&&t.classList.contains('on')){const r=t.getBoundingClientRect();if(r.height)tipUp=Math.max(seen?tipUp:0,Math.round(W.innerHeight-r.top+8));}else if(!seen)tipUp=0;
 const v=tipUp?tipUp+'px':'';if(b.style.getPropertyValue('--cvTip')!==v)v?b.style.setProperty('--cvTip',v):b.style.removeProperty('--cvTip');flag(b,'cv80up',!!v);}
function step(){try{fit();if(want)flag(D.documentElement,'cv80veil',!!D.querySelector('.r2066fade,#r1138Curtain'));if(want)clearTip();if(active){line();bossName();song();near();}}catch(e){fail(e);}}
W.addEventListener?.('resize',()=>{try{fit();}catch(e){fail(e);}});
step();setInterval(step,200);
function set(v){want=v!==false;G(()=>want?localStorage.removeItem(KEY):localStorage.setItem(KEY,'off'));fit();if(active)step();else if(!want)$('bossTitle')?.classList.remove('cv80ink');return want;}
W.__STORYWORLD_COMBAT_VIEW_R4180__=Object.freeze({revision:REV,KEY,set,on:()=>active,k:()=>k,scaleOf,rowsOf,artOf,songOf,nearOf,inspect:()=>({revision:REV,want,active,scale:shape,cells:[...cells.keys()],stats:{...stats},lastError})});
})();
