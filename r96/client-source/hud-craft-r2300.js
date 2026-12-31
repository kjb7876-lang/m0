// R2300 — 전투 화면 표시 완성도. 사용자 2026-12-25 "전투화면 ui등도 aaa급으로 개선해 특히 하단 아이콘들및 정보들".
//  · 기술 칸: 붓으로 한 바퀴 돌린 먹 테 안에 그림. 재사용 중에도 그림이 비치고, 남은 만큼 막이 시계처럼 돌며, 가운데 큰 숫자. 다 차면 테가 한 번 조여든다.
//  · Q·W·E·R 을 가운데로 모으고(자리 순서만 CSS order, 키는 그대로) 나머지는 작게. "본편 W" 대신 진짜 기술 이름. 공명이 모자라면 "공명 30".
//  · 체력 구슬을 키우고 지금 체력을 큰 숫자로, 방금 깎인 만큼은 잠깐 밝게 남긴다. 레벨은 초상 옆 원판, 둘레가 경험치.
//  · 보스 띠: 더 굵은 붓 띠, 4분의 1 눈금, 남은 %, 깎인 자국. 나침반·알림·휴대폰 단추·무한의 탑 완전 3D 의 기술 칸도 같은 재질.
//  · 재사용 시간은 게임이 화면에 쓰는 값과 player 값을 읽기만 한다(밸런스가 바뀌어도 맞는다). 게임 값·키·글은 바꾸지 않는다.
//  · R2301(심사 권고): 폭 1000 이상 PC 창이면 W·E·R 도 Q 옆에, 준비된 테 굵기를 고르게, 탑도 Q·W·E·R 크게·실제 체력 숫자·고정 칸은 과녁 그림.
//  · 끄기: localStorage['storyworld.r2300.hud']='off'.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HUD_CRAFT_R2300__)return;
const REV='R2301-hud-craft-2',KEY='storyworld.r2300.hud',D=document,A='./assets/r2300/',$=id=>D.getElementById(id);
const stats={paints:0,errors:0,ready:0};let last='',on=true;
const fail=e=>{stats.errors++;last=String(e&&e.message||e).slice(0,200);},G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
try{if(localStorage.getItem(KEY)==='off')on=false;}catch(_){}
/*pure*/
// 남은 시간 → 0~1. 기준(가득)은 새로 걸린 순간의 값이라 대기 시간이 얼마로 바뀌어도 맞다. 잠긴 기술은 게임이 100만 초로 미뤄 두므로 0.
function meter(s,left){const v=Number(left);if(!(v>.045)||v>9e4){s.max=0;s.v=0;return 0;}if(!(s.max>0)||v>s.v+.25)s.max=v;s.v=v;return Math.max(0,Math.min(1,v/s.max));}
/*end*/
const SER='"Nanum Myeongjo","Noto Serif KR",AppleMyungjo,Batang,serif',GOLD='#d8b06a',url=f=>`url("${A}${f}")`;
// :not(#…) 는 아무것도 거르지 않고 우선순위만 올린다(R2069·R2293 의 !important 를 이기려고)
const H='html.r2300:not(#_1):not(#_2):not(#_3):not(#_4)',PC=H+' body:not(.mobile-live-r63)',MO=H+' body.mobile-live-r63',SK=PC+' footer .skill',TI=MO.replace('html','html.r1285-tight'),T3=H+' #r1487Hud';
const RING=`-webkit-mask:${url('ring.webp')} center/100% 100% no-repeat;mask:${url('ring.webp')} center/100% 100% no-repeat`;
// 지나간 쪽은 맑고 남은 쪽은 어둡다. 경계에는 가는 금빛 바늘
// 보스 고정: 붓으로 찍은 과녁(가림막)
const AIM=(u=>`-webkit-mask:${u} center/100% 100% no-repeat;mask:${u} center/100% 100% no-repeat`)(`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 26"><g fill="none" stroke="#fff" stroke-linecap="round"><path stroke-width="2.3" d="M18.6 7.2a8.2 8.2 0 1 0 1.7 2.6"/><path stroke-width="2.6" d="M13 1.6v5M13 19.6v4.8M1.6 13h5M19.6 13h4.8"/></g><circle cx="13" cy="13" r="2.3" fill="#fff"/></svg>')}")`);
const SWEEP='conic-gradient(#0000 calc((1 - var(--p,0))*1turn - .014turn),#f5dca4 calc((1 - var(--p,0))*1turn - .008turn) calc((1 - var(--p,0))*1turn),#05030494 calc((1 - var(--p,0))*1turn + .004turn))';
const NUM=(px,k=4)=>`font:800 ${px||16}px/1 ${SER}!important;letter-spacing:-.02em!important;font-variant-numeric:lining-nums tabular-nums;color:#fff8e8!important;-webkit-text-stroke:${k}px #0b0706;paint-order:stroke fill;text-shadow:0 2px 5px #000!important`;
const GHOST='color:#0000!important;-webkit-text-fill-color:#0000!important;-webkit-text-stroke:0!important;text-shadow:none!important',INK_=c=>`-webkit-text-fill-color:${c}`;
const TAG=`font:800 12px/16px ${SER};letter-spacing:0;color:#1d1613;background:#e4d7ba;border-radius:1px;box-shadow:0 1px 3px #000c;-webkit-text-stroke:0;text-shadow:none!important`;
const css=`
/* ── 기술 줄(PC) ── */
${PC} footer .hotbar{gap:7px!important;align-items:flex-end!important;transition:opacity .35s ease}
${PC}.r420-focus:not(.r420-combat) footer .hotbar{opacity:.74}
${PC} footer .hotbar.x-busy{opacity:1!important}
${SK}{--d:54px;--c:${GOLD};position:relative!important;flex:0 0 auto!important;width:calc(var(--d) + 4px)!important;height:calc(var(--d) + 16px)!important;min-width:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important;opacity:1!important;filter:none!important;
 background:${url('disc.webp')} 50% 0/var(--d) var(--d) no-repeat!important}
${PC} footer .hotbar :is(#specialBtn,#story-wer-w,#story-wer-e,#story-wer-r){--d:64px;width:70px!important}
${PC} footer .hotbar :is(#attackBtn){order:1}${PC} footer .hotbar #blinkBtn{order:2}${PC} footer .hotbar #guardBtn{order:3}
${PC} footer .hotbar #specialBtn{order:4;margin-left:9px!important}${PC} footer .hotbar #story-wer-w{order:5;margin-left:0!important}${PC} footer .hotbar #story-wer-e{order:6}${PC} footer .hotbar #story-wer-r{order:7}
${PC} footer .hotbar #egoBtn{order:8;margin-left:9px!important}${PC} footer .hotbar #autoBtn{order:9}
${PC} footer .footRight #story-wer-controls .skill{--d:42px;width:46px!important;height:54px!important}
${SK}::after{content:""!important;position:absolute!important;inset:-2px auto auto 50%!important;width:calc(var(--d) + 4px)!important;height:calc(var(--d) + 4px)!important;margin-left:calc(var(--d)/-2 - 2px)!important;background:var(--c)!important;${RING};pointer-events:none;z-index:2;transition:background-color .2s}
${SK}>img{position:absolute!important;left:50%!important;top:calc(var(--d)*.1)!important;width:calc(var(--d)*.8)!important;height:calc(var(--d)*.8)!important;margin:0 0 0 calc(var(--d)*-.4)!important;object-fit:contain!important;border-radius:50%;opacity:1!important;filter:brightness(1.28) contrast(1.06);transition:filter .18s}
${SK}>.cd{position:absolute!important;inset:3px auto auto 50%!important;width:calc(var(--d) - 6px)!important;height:calc(var(--d) - 6px)!important;margin-left:calc(var(--d)/-2 + 3px)!important;display:flex;align-items:center;justify-content:center;border-radius:50%!important;background:none!important;z-index:3!important;pointer-events:none;${NUM(24)}}
${PC} footer .hotbar :is(#specialBtn,#story-wer-w,#story-wer-e,#story-wer-r)>.cd{font-size:28px!important}
${SK}.x-cd{--c:#7d6d54}
${SK}.x-cd>.cd{background:${SWEEP}!important}
${SK}.x-cd>img{filter:brightness(1.12) saturate(.75)}
${SK}>.cd::before{content:none}
${SK}.x-cd>.cd::before{content:"";position:absolute;inset:-2px;border-radius:50%;background:conic-gradient(#ffd98c calc((1 - var(--p,0))*1turn),#0000 0);-webkit-mask:radial-gradient(closest-side,#0000 calc(100% - 4px),#000 calc(100% - 3px));mask:radial-gradient(closest-side,#0000 calc(100% - 4px),#000 calc(100% - 3px))}
${SK}.x-no{--c:#6f8fb8}${SK}.x-no>img{filter:brightness(.6) saturate(.25)}
${SK}.x-no::before{content:attr(data-need);position:absolute;left:-6px;right:-6px;top:calc(var(--d)/2 - 8px);z-index:4;text-align:center;white-space:nowrap;font:800 13px/16px ${SER};color:#cfe2fb;-webkit-text-stroke:3px #0a0d14;paint-order:stroke fill;pointer-events:none}
${SK}.x-on{--c:#ffe3a1}${SK}.x-on>img{filter:brightness(1.5)}
${SK}.x-on{background:radial-gradient(circle at 50% calc(var(--d)/2),#e9b95c66 0,#e9b95c33 calc(var(--d)*.42),#e9b95c00 calc(var(--d)*.66)),${url('disc.webp')} 50% 0/var(--d) var(--d) no-repeat!important}
${SK}:is(:hover,:focus-visible){--c:#f7d797;outline:0!important}
${SK}.x-go::after{animation:r2300Go .42s cubic-bezier(.2,.8,.3,1)}
/* R4186: 막 준비된 칸은 .5초 더 밝았다가 천천히 가라앉는다(한 번뿐인 전환이라 끝없이 다시 칠하지 않는다) */
${SK}>img{transition:filter .6s ease-out}${SK}.x-cd>img{transition-duration:.12s}
${SK}.x-go>img{filter:brightness(2.1) contrast(1.06);transition-duration:.12s}
${SK}.x-use{animation:r4184Use .24s cubic-bezier(.2,.7,.3,1)}
@keyframes r4184Use{0%{transform:scale(1)}28%{transform:scale(.88)}100%{transform:scale(1)}}
@keyframes r2300Go{0%{transform:scale(1.34);opacity:.2;background-color:#fff6dc}45%{opacity:1;background-color:#fff6dc}100%{transform:scale(1);opacity:1}}
${SK}>kbd{position:absolute!important;left:0!important;right:0!important;top:calc(var(--d) - 13px)!important;bottom:auto!important;width:auto!important;padding:0!important;height:16px!important;text-align:center!important;font-size:11px!important;white-space:nowrap;line-height:16px!important;background:none!important;${GHOST};opacity:1!important;visibility:inherit!important;z-index:4!important;pointer-events:none}
${SK}>kbd::before{content:attr(data-k);position:absolute;left:50%;top:0;transform:translateX(-50%);${INK_('#1d1613')};min-width:18px;height:16px;padding:0 4px;box-sizing:border-box;${TAG}}
${SK}.x-cd>kbd::before{background:#a89a80}
${SK}>.label{position:absolute!important;left:-8px!important;right:-8px!important;top:calc(var(--d) + 5px)!important;bottom:auto!important;width:auto!important;margin:0!important;text-align:center!important;visibility:inherit!important;opacity:1!important;font-size:11px!important;line-height:12px!important;letter-spacing:-.05em!important;color:#cfc0a0!important;z-index:2;pointer-events:none}
${PC}.r420-focus.r420-combat footer:not(:hover) .hotbar .skill>.label{opacity:.82!important}
${SK}:has(>.cd:not(:empty))>.label{visibility:hidden!important}/* R2076: 도는 동안은 숫자만 */
${SK}[data-n]>.label{${GHOST}}${SK}[data-n]>.label::after{content:attr(data-n);position:absolute;inset:0;font-size:11px;line-height:12px;color:#cfc0a0;${INK_('#cfc0a0')};text-shadow:0 1px 2px #000}
${PC} footer .footRight #story-wer-controls .skill>.label{visibility:hidden!important}
${PC} footer .footRight #awakeText{font:700 13px/16px ${SER}!important;color:#e6c98d!important}
${PC} footer #manualBonusR274{color:#e6c98d!important;opacity:.9!important}
/* ── 영웅 정보(PC): 큰 체력, 옆에 이름·공명·회복도 ── */
${PC} #heroCard{position:relative}
${PC} #heroStats{top:0!important;height:88px;padding-top:0!important}
${PC} #heroStats>#heroName{position:absolute!important;left:87px;right:-16px;top:2px;margin:0!important;overflow:visible!important}
${PC} #heroStats>#hpBandR1440{left:87px!important;bottom:auto!important;top:-12px!important}
${PC} #heroStats>.r93-orbs{margin:0!important;gap:4px!important;align-items:flex-end!important;height:82px}
${PC} .r93-orbs .r93-hp{width:82px;height:82px;flex:0 0 82px}${PC} .r93-orbs .r93-res{width:58px;height:58px;flex:0 0 58px}
${PC} .r93-orbs #r2100Chip{flex:0 0 58px!important;width:58px!important;margin:0 0 6px auto!important}
${PC} #heroStats>.bar.xp{position:absolute!important;left:2px;right:0;bottom:0}
${H} footer .r93-orb>b,${H} .r93-orb>b{inset:0!important;transform:none!important;font-size:11px!important;line-height:1!important;${GHOST}}
${H} .r93-orb>b::before,${H} .r93-orb>b::after{position:absolute;left:-10px;right:-10px;top:50%;white-space:nowrap;text-align:center}
${H} .r93-hp>b::before{content:attr(data-c);${NUM(0)};${INK_('#fff8e8')};font-size:calc(var(--n,23px)*var(--z,1))!important;transform:translateY(-80%)}
${H} .r93-hp>b::after{content:"/ " attr(data-m);${NUM(11.5,3)};${INK_('#efe2c8')};transform:translateY(calc(58%*var(--z,1)))}
${H} .r93-res>b::before{content:attr(data-c);${NUM(0)};${INK_('#fff8e8')};font-size:calc(16px*var(--z,1))!important;transform:translateY(-50%)}
${H} .r93-orb .r2300Lag{position:absolute;inset:0;background:#ffd9a0;clip-path:inset(var(--l,0%) 0 0 0);transition:clip-path .45s ease .3s;opacity:.85}
${H} .r93-hp.low::after{content:"";position:absolute;inset:-5px;background:#ff5a46;${RING};animation:r2300Low .8s ease-in-out infinite alternate;pointer-events:none}
${H} .r93-hp.low>b::before{${INK_('#ffd8cb')}}
@keyframes r2300Low{from{opacity:.35;transform:scale(1)}to{opacity:1;transform:scale(1.05)}}
/* 레벨 원판: 둘레가 경험치 */
${H} #r2300Lv{position:absolute;left:45px;bottom:-1px;z-index:5;width:32px;height:32px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;border-radius:50%;pointer-events:none;font:800 14px/1 ${SER};font-variant-numeric:lining-nums tabular-nums;letter-spacing:-.03em;color:#fbeecf;
 background:radial-gradient(circle,#1b1412 0 58%,#0000 60%),conic-gradient(#f0c878 calc(var(--x,0)*1turn),#5a4a33 0);box-shadow:0 0 0 2px #0b0807,0 2px 5px #000}
${H} #r2300Lv.x-3{font-size:13px}
/* ── 보스 띠 ── */
${PC} header #bossbar{flex:0 1 clamp(240px,34vw,560px)!important;padding:1px 8px 2px!important}
${H} #bossbar #bossTitle{font-size:15px!important;line-height:17px!important;margin:0 0 2px!important;padding:0 40px;color:#f3e6ca!important;text-shadow:0 1px 3px #000}
${H} #bossbar :is(#bossHPNumbersR66,#bossSpell){font-family:${SER}!important;font-weight:700!important;font-variant-numeric:lining-nums tabular-nums}
${H} #bossbar .bar{position:relative;height:10px!important;border:0!important;background:#140b0b!important;-webkit-mask:${url('bar.webp')} center/100% 140% no-repeat;mask:${url('bar.webp')} center/100% 140% no-repeat}
${H} #bossbar #bossHP{position:relative;z-index:1;background:linear-gradient(#e0574a,#a8262b 45%,#6a1218)!important}
${H} #bossbar .r2300Lag{position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 50%;transform:scaleX(var(--l,1));background:#f3d3a0;transition:transform .5s ease .35s}
${H} #bossbar .bar::after{content:"";position:absolute;inset:0;z-index:2;background:linear-gradient(90deg,#0000 calc(25% - 1px),#120808cc 0 25%,#0000 0 calc(50% - 1px),#120808cc 0 50%,#0000 0 calc(75% - 1px),#120808cc 0 75%,#0000 0)}
${H} #bossbar::after{content:attr(data-pct);position:absolute;right:12px;top:3px;font:800 13px/15px ${SER};font-variant-numeric:lining-nums tabular-nums;color:#f0b9a6;text-shadow:0 1px 3px #000;pointer-events:none}
${MO} #bossbar{padding:3px 8px 5px!important}${MO} #bossbar #bossSpell{display:none}
${MO} #bossbar::after{top:auto;bottom:4px;right:16px;font-size:12px;line-height:12px;color:#fff1dc;-webkit-text-stroke:3px #2a0a0a;paint-order:stroke fill}
${MO} #bossbar #bossTitle{font-size:14px!important;letter-spacing:-.03em!important;padding:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* 휴대폰에서 게임을 시작하기 전: 창 뒤에 숨은 PC 아래 띠가 쪽을 옆으로 넓혀 시작 단추를 화면 밖으로 밀던 것 */
${H} body.mobile-modal-r63:not(.mobile-live-r63) footer{overflow:hidden!important;max-width:100%!important;min-width:0!important}
/* R1285: 작은 가로 화면에서 페르소나가 위 패널 밑으로 들어가지 않게 더 얇게 */
${TI} #bossbar{padding:1px 8px 2px!important}${TI} #bossbar #bossTitle{line-height:14px!important;margin:0!important}${TI} #bossbar .bar{height:8px!important}${TI} #bossbar::after{bottom:0}
/* ── 나침반·알림 ── */
${H} #navCompassR100 .ring{border-color:#0000!important;box-shadow:none!important;background:${url('disc.webp')} center/100% 100% no-repeat!important}
${H} #navCompassR100 .ring::before{inset:-4px!important;border:0!important;border-radius:0!important;background:${GOLD};${RING}}
${H} :is(#toast,#hint):not(:empty){background:linear-gradient(90deg,#0a080800,#0a0808b3 16%,#0a0808b3 84%,#0a080800)!important;border:0!important;box-shadow:none!important;color:#efe2c4!important;text-shadow:0 1px 2px #000!important}
${PC}.r420-focus.r420-combat #noticeShelfR63R2{opacity:.85!important}
/* ── 휴대폰 ── */
${MO} #heroCard.mobile-hud-r63 #r2300Lv{left:auto;right:6px;top:22px;bottom:auto;width:36px;height:36px;font-size:15px}
${MO} .r93-orbs{--z:.92}
${MO} :is(#heroCard.mobile-hud-r63 #r2100Chip,#hpBandR1440,#r1124TouchHomeBtn){font-family:${SER}!important;font-weight:700!important}
${MO} #r1124TouchHomeBtn{background:#14110fbd!important;border:1px solid #937c546b!important;border-radius:1px!important;box-shadow:none!important;color:#eadcbc!important}
${MO} #heroCard.mobile-hud-r63 #r2100Chip{background:linear-gradient(90deg,#0a0808b8,#0a080866 80%,#0a080800)!important;border-radius:0!important}
${MO} #touchActionsR100 button{--c:${GOLD};border-color:#0000!important;overflow:visible!important;background:${url('disc.webp')} center/calc(100% + 4px) calc(100% + 4px) no-repeat!important;box-shadow:none!important}
${MO} #touchActionsR100 button::after{content:"";position:absolute;inset:-4px;background:var(--c);${RING};pointer-events:none}
${MO} #touchActionsR100 button.cd{--c:#7d6d54}
${MO} #touchActionsR100 button.cd i{inset:0;border-radius:50%;background:${SWEEP}!important;${NUM(24)}}
${MO} #touchActionsR100 button.cd span{opacity:0}
${MO} #touchActionsR100 button span{font-family:${SER}!important;font-size:12px!important;font-weight:800!important;bottom:-1px!important;color:#f6ead0;-webkit-text-stroke:3px #0b0706;paint-order:stroke fill}
/* ── 무한의 탑 완전 3D: 글자뿐이던 칸 → 같은 붓 테와 그림 ── */
${T3} .slots{align-items:flex-end}
${T3} .slots span{--d:50px;--c:${GOLD};flex:0 0 auto!important;width:calc(var(--d) + 6px);height:calc(var(--d) + 16px);padding:0!important;font-size:11px!important;line-height:14px!important;border:0!important;overflow:visible!important;${GHOST};background:${url('disc.webp')} 50% 0/var(--d) var(--d) no-repeat!important}
@media (min-width:1000px){${T3} .slots :is([data-s="skill"],[data-s="w"],[data-s="e"],[data-s="r"]){--d:66px}${T3} .slots :is([data-s="skill"],[data-s="w"],[data-s="e"],[data-s="r"]) .r2300Num::before{font-size:29px!important}}
${T3} .slots span::after{content:attr(data-n);position:absolute;left:-4px;right:-4px;bottom:-2px;height:12px;font:700 11px/12px ${SER};text-align:center;color:#cfc0a0;${INK_('#cfc0a0')};text-shadow:0 1px 2px #000}
${T3} .slots span::before{content:attr(data-k);position:absolute;left:50%;top:calc(var(--d) - 13px);transform:translateX(-50%);z-index:4;min-width:18px;height:16px;padding:0 4px;box-sizing:border-box;white-space:nowrap;${TAG};${INK_('#1d1613')}}
${T3} .slots img{position:absolute;left:8px;top:5px;width:calc(var(--d) - 10px);height:calc(var(--d) - 10px);object-fit:contain;border-radius:50%;filter:brightness(1.28)}
${T3} .slots .r2300Ring{position:absolute;left:1px;top:-2px;width:calc(var(--d) + 4px);height:calc(var(--d) + 4px);background:var(--c);${RING};z-index:2}
${T3} .slots .r2300Num{position:absolute;left:0;right:0;top:0;height:var(--d);z-index:3;text-align:center}
${T3} .slots .r2300Num::before{content:attr(data-cd);${NUM(24)};${INK_('#fff8e8')};line-height:var(--d)!important}
${T3} .slots span .r2300Num[data-cd^="Lv"]::before{font-size:15px!important;opacity:.92}${T3} .slots span[data-cd^="Lv"] img{filter:saturate(.4) brightness(.76)}/* R3020: 잠긴 기술의 여는 레벨은 작게, 그림은 어둡게 */
${T3} .slots em{inset:3px auto auto 6px!important;width:calc(var(--d) - 6px);height:calc(var(--d) - 6px)!important;border-radius:50%;background:none!important}
${T3} .slots .x-cd{--c:#7d6d54}${T3} .slots .x-cd em{background:${SWEEP}!important}${T3} .slots .x-cd img{filter:saturate(.5)}
${T3} .slots span.on{--c:#ffe3a1}
${T3} .slots [data-s="lock"] .r2300Num::before{content:"";position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-16px 0 0 -13px;background:#b9a681;${AIM}}
${T3} .slots [data-s="lock"].on .r2300Num::before{background:#ffe9b8}
${T3} .slots span[data-s="lock"]:not(.on){--c:#7d6d54}
${T3}:not(.x-in) :is(.r87-boss,.r87-hero,.r87-hint,.r87-cross){visibility:hidden}/* 준비가 끝나기 전에는 보스 이름이 아직 임시 값이다 */
${T3} .bar{border:0!important;background:#140b0bd9!important;-webkit-mask:${url('bar.webp')} center/100% 132% no-repeat;mask:${url('bar.webp')} center/100% 132% no-repeat}
${T3} .r87-boss .bar{height:14px}${T3} .r87-boss .bar i,${T3} .r87-hero .bar i{background:linear-gradient(#e0574a,#a8262b 45%,#6a1218)}
${T3} .r87-boss{font-size:15px!important;font-weight:700}
${T3} .r87-hero .bar{height:22px}
${T3} .r87-hero .bar::after{content:"체력 " attr(data-hp);position:absolute;inset:0;text-align:center;${NUM(14,3)};line-height:22px!important}
@media (min-width:1000px){${T3}:not(.r87-tm) .r87-hero .slots{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);width:auto!important;margin:0!important;gap:0!important}${T3}:not(.r87-tm) .r87-hero{bottom:22px}}
@media (min-width:1000px) and (max-width:1239px){${T3}:not(.r87-tm) :is(.r87-hero,.r87-hint){bottom:104px}}/* 좁은 창: 이름과 도움말이 기술 칸 밑에 깔리지 않게 위로 */
@media (max-width:1240px){${PC} footer .hotbar{gap:4px!important}${PC} footer .hotbar :is(#specialBtn,#egoBtn){margin-left:5px!important}}
@media (prefers-reduced-motion:reduce){${SK}.x-go::after,${H} .r93-hp.low::after{animation:none}${H} .r2300Lag{transition:none!important}}
${H}.x-calm .skill.x-go::after,${H}.x-calm .r93-hp.low::after{animation:none}${H}.x-calm .r2300Lag{transition:none!important}`;
function style(){const h=D.documentElement;if(h.classList.contains('r2300')!==on)h.classList.toggle('r2300',on);if(on&&!$('r2300Css')){const s=D.createElement('style');s.id='r2300Css';s.textContent=css;(D.head||h).appendChild(s);}}
// 값이 달라졌을 때만 쓴다
const flag=(e,c,v)=>{if(e&&e.classList.contains(c)!==!!v)e.classList.toggle(c,!!v);};
const data=(e,k,v)=>{if(!e)return;v=String(v);if(v===''){if(k in e.dataset)delete e.dataset[k];}else if(e.dataset[k]!==v)e.dataset[k]=v;};
const cssv=new WeakMap(),prop=(e,k,v)=>{if(!e)return;let m=cssv.get(e);if(!m)cssv.set(e,m={});if(m[k]===v)return;m[k]=v;e.style.setProperty(k,v);};
const P=()=>G(()=>player,null),T=()=>G(()=>time,0);
const calm=()=>G(()=>!!settings.reducedMotion,false);
// ── 기술 칸 ──
const LEFT={blinkBtn:p=>p.blinkCD,specialBtn:p=>p.specialCD,egoBtn:p=>p.egoCD,'story-wer-w':p=>p.storyWER?.ready?.[p.hero+':w']-T(),'story-wer-e':p=>p.storyWER?.ready?.[p.hero+':e']-T(),'story-wer-r':p=>p.storyWER?.ready?.[p.hero+':r']-T()};
const IDS=['attackBtn','blinkBtn','guardBtn','specialBtn','story-wer-w','story-wer-e','story-wer-r','egoBtn','autoBtn'],memo={};
// 게임이 칸에 쓰는 숫자가 기준(영웅마다 제 시계로 고쳐 쓰기도 한다). 같은 순간을 가리키는 player 값이 있으면 그것으로 더 곱게 돈다
function left(id,text,p){const n=parseFloat(text);if(!(n>0))return 0;const v=G(()=>Number(LEFT[id](p)),NaN);return Number.isFinite(v)&&Math.abs(Math.ceil(v)-Math.ceil(n))<=1?v:n;}
const EGO_NEED=30;let bar=null;
function slots(p){let busy=false;for(const id of IDS){const b=$(id);if(!b)continue;const m=memo[id]||(memo[id]={s:{}}),kbd=m.kbd?.isConnected?m.kbd:(m.kbd=b.querySelector('kbd')),cd=m.cd?.isConnected?m.cd:(m.cd=b.querySelector('.cd')),k=(kbd?.textContent||'').split('/')[0].trim();
  data(b,'k',k);data(kbd,'k',k);
  if(id.startsWith('story-')){const n=b.title&&!/본편/.test(b.title)?b.title:'';data(b,'n',n);data(m.lab||(m.lab=b.querySelector('.label')),'n',n);}
  if(id==='attackBtn'||id==='autoBtn'||id==='guardBtn'){flag(b,'x-on',id==='guardBtn'?!!p.guard:id==='autoBtn'?G(()=>!!auto,false):false);continue;}
  const f=meter(m.s,left(id,cd?.textContent,p)),was=m.on,now=f>0;m.on=now;busy=busy||now;
  prop(b,'--p',now?(Math.ceil(f*120)/120).toFixed(3):'0');flag(b,'x-cd',now);
  if(was===false&&now&&!calm()){/* R4184 쓰는 순간 칸이 눌린다 */flag(b,'x-use',true);clearTimeout(m.use);m.use=setTimeout(()=>flag(b,'x-use',false),260);}
  if(was&&!now&&!calm()){stats.ready++;flag(b,'x-go',true);setTimeout(()=>flag(b,'x-go',false),500);}
  if(id==='egoBtn'){const no=!now&&!(p.ego>0)&&p.resonance<EGO_NEED;flag(b,'x-no',no);data(b,'need',no?'공명 '+EGO_NEED:'');flag(b,'x-on',p.ego>0);}
  const i=m.img||(m.img=b.querySelector('img'));if(i&&i.src!==m.src){m.src=i.src;fit(i);}}
 flag(bar?.isConnected?bar:(bar=D.querySelector('footer .hotbar')),'x-busy',busy);flag(D.documentElement,'x-calm',calm());}
// 그림마다 다른 빈 둘레를 잘라 칸 안에서 같은 크기로 보이게 한다(그림 파일은 그대로)
const FIT=new Map();
function fit(i){const u=i.src,put=()=>{if(i.src===u)i.style.setProperty('object-view-box',FIT.get(u)||'none');};if(FIT.has(u))return put();
 const go=()=>G(()=>{if(i.src!==u)return;const n=48,c=D.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,n,n);const d=x.getImageData(0,0,n,n).data;let a=n,b=n,z=-1,w=-1;
  for(let q=0;q<n*n;q++){const o=q*4;if(Math.max(d[o],d[o+1],d[o+2])*d[o+3]/255<64)continue;const X=q%n,Y=q/n|0;a=Math.min(a,X);z=Math.max(z,X);b=Math.min(b,Y);w=Math.max(w,Y);}
  if(z<0)return;const m=Math.min(n,Math.max(n/1.9,Math.max(z-a,w-b)+3)),at=(l,h)=>Math.max(0,Math.min(n-m,(l+h+1)/2-m/2)),L=at(a,z),Q=at(b,w),q=v=>(v/n*100).toFixed(1)+'%';FIT.set(u,`inset(${q(Q)} ${q(n-m-L)} ${q(n-m-Q)} ${q(L)})`);put();});
 i.complete&&i.naturalWidth?go():i.addEventListener('load',go,{once:true});}
// ── 체력·공명·레벨 ──
const orb={};
function vitals(p){const mx=Math.round(G(()=>maxHP(),0));for(const [k,cur,max] of [['hp',Math.max(p.hp>0?1:0,Math.ceil(p.hp)),mx],['res',null,null]]){let o=orb[k];if(!o?.isConnected)o=orb[k]=D.querySelector('.r93-orb.r93-'+k);if(!o)continue;const b=o.querySelector('b');
   if(k==='hp'){data(b,'c',cur);data(b,'m',max);const n=String(cur).length;prop(b,'--n',(n<4?25:n<5?21:n<6?17:14)+'px');
    let s=o.querySelector('.r2300Lag');if(!s){s=D.createElement('s');s.className='r2300Lag';o.querySelector('.fill')?.prepend(s);}prop(s,'--l',(100-Math.max(0,Math.min(1,p.hp/(mx||1)))*100).toFixed(1)+'%');}
   else{const [c,m]=(b.textContent||'').split('/');data(b,'c',c||'');data(b,'m',m||'');}}
 const card=$('heroCard');let lv=$('r2300Lv');if(card&&!lv){lv=D.createElement('div');lv.id='r2300Lv';lv.setAttribute('aria-hidden','true');card.appendChild(lv);}
 if(lv){const t=String(Math.max(1,Math.floor(p.level)||1));if(lv.textContent!==t)lv.textContent=t;flag(lv,'x-3',t.length>2);const x=parseFloat($('xpFill')?.style.width||'0')||0;prop(lv,'--x',Math.max(0,Math.min(1,x/100)).toFixed(3));}}
// ── 보스 띠 ──
function boss(){const w=$('bossbar');if(!w||w.classList.contains('hidden'))return;const bar=w.querySelector('.bar'),v=parseFloat($('bossHP')?.style.width||'')||0;let s=bar?.querySelector('.r2300Lag');if(bar&&!s){s=D.createElement('s');s.className='r2300Lag';bar.prepend(s);}
 prop(s,'--l',(v/100).toFixed(3));data(w,'pct',v>0?Math.max(1,Math.round(v))+'%':'');}
// ── 휴대폰 단추 ──
const TOUCH={blink:'blinkBtn',special:'specialBtn',ego:'egoBtn'};
function touch(){for(const b of D.querySelectorAll('#touchActionsR100>button[data-r1021]')){const m=memo[TOUCH[b.dataset.r1021]];if(m)prop(b,'--p',b.classList.contains('cd')&&m.on?(Math.ceil(m.s.v/m.s.max*120)/120).toFixed(3):'0');}}
// ── 무한의 탑 완전 3D ──
const ICON={atk:'#attackIcon',dodge:'#blinkIcon',guard:'#guardIcon',skill:'#specialIcon',w:'#story-wer-w img',e:'#story-wer-e img',r:'#story-wer-r img',ego:'#egoIcon'};
const seen=new WeakSet();
function loaded(h){const l=h.querySelector('.r87-load'),put=()=>flag(h,'x-in',!l||l.style.display!=='block');if(!seen.has(h)){seen.add(h);if(l)new MutationObserver(put).observe(l,{attributes:true,attributeFilter:['style']});}put();}
function tower(){const h=$('r1487Hud');if(h&&!seen.has(h))loaded(h);if(!h||h.style.display==='none'||!h.getClientRects().length)return false;
 for(const s of h.querySelectorAll('.slots>span')){const k=s.dataset.s;if(!s.dataset.k){const t=[...s.childNodes].filter(n=>n.nodeType===3).map(n=>n.data);data(s,'k',t[0]||'');data(s,'n',t[1]||'');for(const c of ['r2300Ring','r2300Num']){const i=D.createElement('i');i.className=c;s.appendChild(i);}
    if(ICON[k]){const i=D.createElement('img');i.alt='';s.appendChild(i);}}
  const i=s.querySelector('img');if(i){const u=D.querySelector(ICON[k])?.src||'';if(u&&i.src!==u){i.src=u;fit(i);}}
  const em=s.querySelector('em');if(em){const f=(parseFloat(em.style.height)||0)/100,n=h.querySelector('.r87-touch [data-s="'+k+'"] u')?.textContent||'';flag(s,'x-cd',f>0);prop(s,'--p',f.toFixed(2));data(s,'cd',f>0?n:'');data(s.querySelector('.r2300Num'),'cd',f>0?n:'');}}
 const c=h.querySelector('.r87-hero'),b=c?.querySelector('.bar'),v=parseFloat(b?.querySelector('i')?.style.width||'')||0,t=(v>0?Math.max(1,Math.round(v)):0)+'%',f=G(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().hero.hp,NaN),m=G(()=>maxHP(),0);
 data(c,'hp',t);data(b,'hp',f>=0&&m>0?(f>0?Math.max(1,Math.ceil(f*m-1e-6)):0)+' / '+Math.round(m):t);return true;}
function paint(){if(!on)return;try{stats.paints++;if(tower())return;const p=P();if(!p||!G(()=>started,false))return;slots(p);vitals(p);boss();if(D.body.classList.contains('mobile-live-r63'))touch();}catch(e){fail(e);}}
let at=0;
function beat(){const t=performance.now();if(t-at<80)return;at=t;paint();}
function boot(){style();if(!on)return;
 if(typeof updateHUD==='function'){const base=updateHUD;updateHUD=function(...a){const r=base.apply(this,a);beat();return r;};}
 setInterval(beat,160);/* 창이 열려 게임이 멈췄거나 완전 3D 일 때 */}
boot();
window.__STORYWORLD_HUD_CRAFT_R2300__=Object.freeze({revision:REV,paint,meter,inspect:()=>({revision:REV,on,stats:{...stats},lastError:last,fits:FIT.size})});
})();
