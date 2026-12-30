// R2293 — 창 완성도. 사용자 2026-12-25 "ui도 aaa급으로".
//  · 한지 창(R1086)을 그대로 두고 만듦새를 올린다: 손으로 뜯은 닥종이 가장자리, 이어 붙는 종이 결, 붓글씨 제목, 명조 본문, 마른 붓 자국 단추, 스위치 모양 켜고 끄기.
//  · 창마다: 메뉴(지금 영웅 그림 + 큰 붓글씨 목록) · 설정(왼쪽 갈래 바로 가기) · 지도(제목 먼저, 지역 그림 카드) · 강화(먹 원판 위 기술 그림) · 장비 · 저장 · 지역 정보(개발용 글 감춤).
//  · 무한생존 난이도 창만 어두운 붓글씨 — 바로 앞(첫 화면)과 뒤(영웅 선택)가 모두 어두운 붓글씨(사용자 2026-12-24 선택)라 한 흐름으로 잇는다.
//  · 건드리지 않는 창: 첫 화면·불러오기·이야기 난이도(R2066), 영웅 선택(R1770), 서사 창(R2068), 쓰러짐 창(R2076 — 쓰러진 자리의 장면이 보여야 한다). 단추·입력·동작·글은 하나도 없애지 않고 새 단축키도 없다.
//  · 끄기: localStorage['storyworld.r2293.uiCraft']='off'. 한지 창(R1086)이나 수묵화풍 UI(R1085)를 끄면 함께 꺼진다.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_UI_CRAFT_R2293__)return;
const REV='R2293-ui-craft-1',KEY='storyworld.r2293.uiCraft',D=document,A='./assets/r2293/',$=id=>D.getElementById(id);
const INK='#1e1a18',INK2='#3a322c',MUTE='#544a41',LINE='#8a7c68',PAPER='#e2d6bb',LIGHT='#f1e8d3',SEAL='#a83224',KICK='#86291f';
const SER='"Nanum Myeongjo","Noto Serif KR",AppleMyungjo,Batang,serif',BR='"SWCraft",'+SER;
const url=f=>`url("${A}${f}")`;
const stats={dressed:0,errors:0};let last='',on=true;
const fail=e=>{stats.errors++;last=String(e&&e.message||e).slice(0,200);};
try{if(localStorage.getItem(KEY)==='off')on=false;}catch(_){}
// :not(#…) 는 아무것도 거르지 않고 우선순위만 올린다(R1085·R1086·R2069 의 !important 를 이기려고)
const P='html.r2293.r1085Ink.r1086Hanji:not(#_1):not(#_2):not(#_3) #panel.r2293P',K=k=>P+'.k-'+k;
const S='html.r2293.r1085Ink:not(#_1):not(#_2):not(#_3)';
const T0='html.r2293.r1085Ink.r1086Hanji:not(#_1)',TC=T0+' #r1487Card',TH=T0+' #r1487Hud',TP=TH+' .r87-panel',TW=T0+' :is(#r1487Card,#r1487Hud .r87-panel)';
const LOW='@media (max-height:520px)',NAR='@media (max-width:760px)';
// 무한의 탑 시점 두 가지를 그림으로: 비스듬히 내려다본 판 / 영웅 등 뒤에서 본 판
const pic=b=>`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 104" fill="none" stroke-linecap="round" stroke-linejoin="round">'+b+'</svg>')}")`;
// 두건 쓴 떠돌이(등에 칼)와 뿔·날개 달린 우두머리 — 발끝이 (0,0)
const HERO=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M10-22 33 1" stroke="${INK}" stroke-width="2.2"/><path d="M12-14 17-19" stroke="${INK}" stroke-width="2"/><path fill="${INK}" d="M-3-49C3-47 7-42 6-36 6-33 4-31 4-29 10-28 14-25 14-19 14-13 13-6 15 1L9-2 6 3 1-2-4 3-8-2-14 4-16-1-27 2C-20-8-17-14-15-21-14-25-10-28-6-29-6-31-8-34-7-38-6-42-3-45-3-49Z"/></g>`;
const FOE=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="${SEAL}"><path d="M-6-32C-14-46-25-48-33-41-27-39-26-35-27-30-22-32-19-29-19-24-14-26-9-24-6-20ZM6-32C14-46 25-48 33-41 27-39 26-35 27-30 22-32 19-29 19-24 14-26 9-24 6-20Z"/><path d="M-6-46C-5-42-3-41 0-41 3-41 5-42 6-46 8-41 6-36 5-34 11-30 10-19 13-2L6-5 4 0 0-5-4 0-6-5-13-2C-10-19-11-30-5-34-6-36-8-41-6-46Z"/></g>`;
const VIEW_Q=pic(`<path d="M110 12 206 56 110 100 14 56Z" fill="${INK}" fill-opacity=".1" stroke="${INK}" stroke-width="2.4"/><path d="M62 34 158 78M158 34 62 78" stroke="${INK}" stroke-opacity=".32" stroke-width="1.4"/>${FOE(140,52,.86)}${HERO(78,79,.74)}`);
const VIEW_3=pic(`<path d="M14 46H206" stroke="${INK}" stroke-width="2.4"/><path d="M14 102 92 46M206 102 128 46M66 102 102 46M154 102 118 46M14 70H206" stroke="${INK}" stroke-opacity=".32" stroke-width="1.4"/>${FOE(126,58,1.05)}${HERO(76,97,1.8)}`);
const line=(c=INK,a='cc',b='22')=>`linear-gradient(90deg,${c}${a},${c}${b} 72%,${c}00)`;
const css=()=>`
@font-face{font-family:"SWCraft";src:url("${A}brush.woff2") format("woff2");font-display:swap}
/* ── 종이 한 장 ── */
${P}{box-sizing:border-box!important;width:min(1040px,calc(100vw - 72px))!important;max-width:none!important;min-height:290px;max-height:calc(100vh - 64px)!important;padding:0 46px!important;border:0 solid transparent!important;border-radius:0!important;
 border-image:${url('edge.webp')} 170/124px/19px stretch!important;box-shadow:none!important;background:${url('hanji.webp')} 0 0/640px 640px local,${PAPER}!important;background-color:${PAPER}!important;
 color:${INK}!important;font-family:${SER}!important;font-size:15px!important;line-height:1.62!important;overflow-x:hidden!important;scrollbar-width:thin;scrollbar-color:${LINE} transparent;--muted:${MUTE};--ink:${INK}}
${P}.x-small{width:min(720px,calc(100vw - 72px))!important;border-image-width:104px!important;min-height:250px}
${P} :is(p,li,label,span,b,i,em,strong,small,td,th,dt,dd,h3,h4,button,summary,select,input,textarea,ul,ol,div,section,article,output,pre):not(.r1269Veil):not([class*="icon"]){font-family:${SER}!important}
${P} :is(p,li,dd,td){line-height:1.62!important}
${P} :is(.small,small,.muted,.readout){font-size:13px!important;color:${MUTE}!important}
${P} b,${P} strong,${P} th,${P} dt{font-weight:700!important}
${P} *{-webkit-text-fill-color:currentColor!important}
/* ── 머리: 내려도 남는 제목과 닫기 ── */
${P} h2{position:sticky!important;top:0;z-index:6;margin:0 -46px 14px!important;padding:24px 170px 15px 46px!important;min-height:0!important;font-family:${BR}!important;font-weight:400!important;font-size:40px!important;line-height:1.1!important;letter-spacing:.01em!important;color:${INK}!important;background:none!important;border:0!important}
${P} h2::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(#77603f59,#77603f00 46%),${url('hanji.webp')} 0 0/640px 640px,${PAPER};-webkit-mask:linear-gradient(90deg,#0000,#000 34px,#000 calc(100% - 34px),#0000),linear-gradient(#000 78%,#0000);-webkit-mask-composite:source-in;mask-composite:intersect;opacity:0;transition:opacity .18s;pointer-events:none}
${P}.x-down h2::before{opacity:1}
${P} h2::after{content:""!important;display:inline-block;width:26px;height:26px;margin:0 0 0 12px!important;padding:0!important;vertical-align:.12em!important;background:${url('seal.webp')} center/contain no-repeat!important;border-radius:0!important}
${P} .close{position:sticky!important;float:right!important;top:22px!important;z-index:8!important;margin:22px 0 -64px 12px!important;min-width:0!important;min-height:44px!important;padding:4px 6px!important;font-family:${BR}!important;font-size:25px!important;line-height:1.2!important;font-weight:400!important;color:${INK}!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;letter-spacing:.02em}
${P} .close::after{content:"";display:block;height:3px;margin-top:1px;background:${line(SEAL,'ff','66')};transform:scaleX(.35);transform-origin:0 50%;transition:transform .16s}
${P} .close:is(:hover,:focus-visible)::after{transform:scaleX(1)}
/* 아래로 더 있을 때 글이 종이 끝에서 뚝 잘리지 않고 스민다 */
${P}{padding-bottom:0!important}
${P}::after{content:""!important;display:block;position:sticky!important;inset:auto!important;bottom:0!important;z-index:4;flex:0 0 auto;order:99;width:auto!important;height:58px!important;margin:-22px -46px 0!important;border:0!important;pointer-events:none!important;background:none!important}
${P}.x-more::after{background:linear-gradient(#77603f00 45%,#77603f66),${url('hanji.webp')} 0 0/640px 640px,${PAPER}!important;-webkit-mask:linear-gradient(90deg,#0000,#000 34px,#000 calc(100% - 34px),#0000),linear-gradient(#0000,#000 80%);-webkit-mask-composite:source-in;mask-composite:intersect}
${P}:is(.k-diff,.k-pick)::after{content:none!important}
${K('menu')}::after{height:52px!important}
${P} #r176Nav{position:sticky!important;top:0!important;z-index:7!important;display:flex;gap:14px!important;height:0!important;margin:0!important;padding:0!important;overflow:visible!important}
${P} #r176Nav button{height:28px!important;min-height:0!important;margin-top:9px!important;padding:0 2px!important;font-size:14px!important;font-weight:700!important;line-height:28px!important;color:${INK2}!important;background:none!important;border:0!important;box-shadow:none!important;opacity:1!important}
${P} #r176Nav button:hover{color:${KICK}!important;text-decoration:underline;text-underline-offset:4px}
${P} #r176Nav button[data-r176="fwd"]:disabled{visibility:hidden}
${P}:not(.x-solo) #r176Nav~h2{padding-top:38px!important}
${P}:not(.x-solo) #r176Nav~.close{margin-top:34px!important;margin-bottom:-78px!important}
${P}.x-solo #r176Nav button[data-r176="back"]{width:30px!important;height:44px!important;margin:24px 0 0 -10px!important;padding:0!important;font-size:0!important}
${P}.x-solo #r176Nav button[data-r176="back"]::before{content:"";display:block;width:13px;height:13px;margin:0 auto;border:solid ${INK};border-width:0 0 3px 3px;border-radius:2px 0 3px 1px;transform:rotate(45deg) skew(6deg,6deg)}
${P}.x-solo #r176Nav~h2{padding-left:74px!important}
/* ── 갈래 제목·줄 ── */
${P} h3{margin:24px 0 8px!important;padding:0 0 7px!important;font-size:18px!important;font-weight:700!important;letter-spacing:0!important;line-height:1.35!important;color:${INK}!important;background:none!important;border:0 solid transparent!important;border-bottom-width:1.5px!important;border-image:${line(INK,'b0','14')} 1!important}
${P} h4{margin:0 0 4px!important;font-size:15.5px!important;font-weight:700!important;letter-spacing:0!important;color:${INK}!important}
${P} section{padding:0!important}
${P} .eyebrow+h2{margin-top:0!important}
/* ── 단추: 얇은 종이 조각, 으뜸은 마른 붓 자국 ── */
${P} button:where(:not(.close):not([data-r176]):not(.x-own)){min-height:36px;padding:7px 16px;font-size:14.5px!important;font-weight:700!important;line-height:1.35!important;color:${INK}!important;background:#f3ead53d!important;border:1px solid ${LINE}!important;border-radius:3px 5px 3px 6px/5px 3px 6px 3px!important;box-shadow:none!important;transition:background-color .14s,border-color .14s,transform .08s}
${P} button:where(:not(.close):not([data-r176]):not(.x-own):not(:disabled)):hover{background:#f7f0dfb8!important;border-color:${INK}!important;color:${INK}!important}
${P} button:where(:not(.close):not([data-r176]):not(:disabled)):active{transform:translateY(1px)}
${P} button:where(:not(.x-own)):disabled{opacity:1!important;color:#6d6256!important;border-color:#8a7c6866!important;background:none!important}
${P} button:focus-visible,${P} summary:focus-visible{outline:2px solid ${SEAL}!important;outline-offset:2px!important}
${P} button:is(.primary,#slotConfirmR73,#r1032Primary):not(.x-own):not(:disabled){min-height:52px;padding:8px 56px 10px 36px!important;font-family:${BR}!important;font-size:25px!important;font-weight:400!important;line-height:1.2!important;color:${LIGHT}!important;background:${url('stroke.webp')} center/100% 100% no-repeat!important;border-color:transparent!important}
${P} button:is(.primary,#slotConfirmR73):not(.x-own):not(:disabled):hover{color:#fff7e4!important;background:${url('stroke.webp')} center/106% 112% no-repeat!important;border-color:transparent!important}
${P} button:is(.active,.on,.selected,[aria-pressed="true"],[aria-selected="true"]):not(.x-own):not(.primary){color:${LIGHT}!important;background:${INK2}!important;border-color:${INK}!important;box-shadow:none!important}
${P} .actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px!important;margin-top:18px!important}
/* ── 칸·접는 줄 ── */
${P} :is(details,article,.card,fieldset){background:#f3ead52e!important;border:1px solid #8a7c6873!important;border-radius:3px 5px 3px 6px/5px 3px 6px 3px!important;box-shadow:none!important}
${P} summary{position:relative;padding:11px 38px 11px 16px!important;font-size:15px!important;font-weight:700!important;cursor:pointer;list-style:none;color:${INK}!important;border:0!important}
${P} summary::-webkit-details-marker{color:#0000;font-size:0}
${P} summary::after{content:""!important;position:absolute!important;right:18px;top:50%;width:8px!important;height:8px!important;margin:-6px 0 0!important;padding:0!important;background:none!important;border:solid ${INK2}!important;border-width:0 2px 2px 0!important;transform:rotate(45deg);transition:transform .16s}
${P} details[open]>summary::after{transform:translateY(4px) rotate(225deg)}
${P} summary:hover{background:#f7f0df85!important}
/* ── 켜고 끄기·값 ── */
${P} input[type="checkbox"]{appearance:none!important;-webkit-appearance:none!important;flex:0 0 auto;box-sizing:border-box;width:42px!important;height:22px!important;margin:0 10px 0 0!important;vertical-align:-5px;border:1.5px solid ${LINE}!important;border-radius:12px 11px 12px 10px!important;background:radial-gradient(circle 6.5px at 11px 50%,${LINE} 94%,#0000)!important;cursor:pointer;transition:background-color .15s,border-color .15s}
${P} input[type="checkbox"]:checked{border-color:${INK}!important;background:radial-gradient(circle 7px at calc(100% - 11px) 50%,${LIGHT} 94%,#0000),${INK2}!important}
${P} input[type="checkbox"]:hover{border-color:${SEAL}!important}
${P} input[type="checkbox"]:disabled{opacity:.45}
${P} input[type="range"]{appearance:none!important;-webkit-appearance:none!important;height:26px;background:linear-gradient(${INK2},${INK2}) center/100% 2px no-repeat!important;cursor:pointer}
${P} input[type="range"]::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:16px;height:20px;background:${SEAL};border:0;border-radius:3px 4px 3px 5px}
${P} input[type="range"]::-moz-range-thumb{width:16px;height:20px;background:${SEAL};border:0;border-radius:3px 4px 3px 5px}
${P} select{min-height:36px;padding:6px 10px!important;font-size:14.5px!important;color:${INK}!important;background-color:#f3ead5!important;border:1px solid ${LINE}!important;border-radius:3px!important}
${P} a{color:${KICK}!important}
/* ── 메뉴 ── */
${K('menu')}{width:min(960px,calc(100vw - 72px))!important;padding-left:374px!important;min-height:min(560px,calc(100vh - 64px))!important}
${K('menu')} h2{font-size:58px!important;margin-left:0!important;padding:26px 130px 12px 0!important}
${K('menu')}.x-solo #r176Nav~h2{padding-left:30px!important}
${K('menu')}.x-solo #r176Nav button[data-r176="back"]{margin-top:34px!important}
${K('menu')} .r339Menu{display:block}
${K('menu')} .r1015Quick{display:grid;grid-template-columns:1fr 1fr!important;gap:2px 22px!important;margin:4px 0 16px!important}
${K('menu')} .r1015Quick button{min-height:56px!important;padding:3px 18px 5px!important;text-align:left!important;font-family:${BR}!important;font-size:31px!important;font-weight:400!important;line-height:1.15!important;white-space:nowrap;background:#fbf5e626!important;border:0 solid transparent!important;border-bottom-width:1.5px!important;border-image:${line(INK,'8c','10')} 1!important;border-radius:0!important}
${K('menu')} .r1015Quick button:not(:disabled):is(:hover,:focus-visible){color:${LIGHT}!important;background:${url('stroke.webp')} center/108% 100% no-repeat!important}
${K('menu')} details.r1015Fold{background:none!important;border:0!important;border-bottom:1px solid #8a7c6859!important;border-radius:0!important;margin:0!important;outline:0!important}
${K('menu')} details.r1015Fold>summary{padding:8px 34px 8px 4px!important;font-size:15.5px!important}
${K('menu')} .r339Group:has(#r62DreamMenu:only-child){margin:0!important;padding:0!important;border:0!important;border-bottom:1px solid #8a7c6859!important;min-height:0!important}
${K('menu')} .r339Group:has(#r62DreamMenu:only-child)>h4{display:none}
${K('menu')} .r339Grid #r62DreamMenu:only-child{width:100%!important;min-height:41px!important;margin:0!important;padding:8px 4px!important;font-size:15.5px!important;font-weight:700!important;text-align:left!important;background:none!important;border:0!important;box-shadow:none!important}
${K('menu')} details.r1015Fold section{padding:2px 4px 14px!important;margin:0!important}
${K('menu')} details.r1015Fold :is(.actions,.r339Group){margin-top:4px!important;gap:8px!important}
${P} .r2293Art{position:absolute;left:-26px;top:10px;width:404px;height:calc(100% - 20px);max-height:620px;min-height:0;pointer-events:none;overflow:hidden}
${P} .r2293Art .g{position:absolute;inset:0;background-size:cover;background-position:50% 12%;-webkit-mask:${url('wash-tall.webp')} center/100% 100% no-repeat;mask:${url('wash-tall.webp')} center/100% 100% no-repeat;filter:saturate(.82) contrast(1.04)}
${P} .r2293Art .t{position:absolute;left:0;right:0;bottom:0;padding:90px 40px 92px 92px;color:${LIGHT};background:linear-gradient(#0f0d0c00,#0f0d0ce0 62%);-webkit-mask:${url('wash-tall.webp')} center bottom/100% min(620px,calc(100vh - 92px)) no-repeat;mask:${url('wash-tall.webp')} center bottom/100% min(620px,calc(100vh - 92px)) no-repeat}
${P} .r2293Art .t b{display:block;font-family:${BR}!important;font-size:42px;line-height:1;font-weight:400!important;color:${LIGHT}!important;}
${P} .r2293Art .t span{display:block;margin-top:8px;font-size:14px;line-height:1.5;color:#ddd0b6!important;}
/* ── 설정 ── */
${K('settings')}{padding-left:216px!important}
${K('settings')} h2{margin-left:-216px!important;padding-right:330px!important}
${K('settings')} #r1141NarrBtn{position:sticky!important;float:right!important;top:26px!important;z-index:8!important;margin:28px 10px -64px 0!important}
${P} .r2293Rail{position:sticky;bottom:calc(100% - 92px);z-index:5;width:150px;height:0;margin-left:-176px;overflow:visible}
${P} .r2293Rail a.x-own{display:block;width:158px;min-height:36px;margin:0 0 2px;padding:6px 10px 6px 14px;text-align:left;font-size:15px!important;font-weight:700!important;color:${MUTE}!important;text-decoration:none!important;box-sizing:border-box;background:none!important;border:0!important;border-left:3px solid #8a7c6859!important;border-radius:0!important;box-shadow:none!important;cursor:pointer}
${P} .r2293Rail a.x-own:hover{color:${INK}!important;border-left-color:${INK}!important}
${P} .r2293Rail a.x-own[aria-current="true"]{color:${KICK}!important;border-left-color:${SEAL}!important}
${K('settings')}>:is(section,details){clear:none!important;margin:0 0 6px!important;scroll-margin-top:92px}
${K('settings')} :is(.r1021-row,:where(#combatScreenR1021)>div:not([class])){display:grid;grid-template-columns:minmax(268px,auto) minmax(0,1fr)!important;align-items:center!important;gap:4px 22px!important;padding:11px 0!important;margin:0!important;border:0!important;border-bottom:1px solid #8a7c6840!important;background:none!important}
${K('settings')} label.r1021-row{grid-template-columns:auto auto minmax(0,1fr)!important;gap:4px 0!important}
${K('settings')} :is(.r1021-row,:where(#combatScreenR1021)>div:not([class]))>label{display:flex;align-items:center;white-space:nowrap;font-size:15px!important;font-weight:700!important}
${K('settings')} :is(.r1021-row,:where(#combatScreenR1021)>div:not([class]))>:is(p,small){margin:0!important;font-size:13px!important;line-height:1.5!important}
${K('settings')} label.r1021-row>small{margin-left:16px!important}
${K('settings')} .r1021-row:has(>select){grid-template-columns:minmax(128px,auto) minmax(118px,auto) minmax(0,1fr)!important}
${K('settings')} .r1021-row:has(>label+label){display:flex;flex-wrap:wrap;gap:8px 22px!important}
${K('settings')} .r1021-row:has(>label+label)>p{flex:1 1 300px}
${K('settings')} .r1021-row>label.small{white-space:normal}
${K('settings')} #r1021Skills :is(.m,.k,.v,.up),${K('settings')} .r353Hint{font-size:13px!important}
${P} pre.readout{padding:12px 14px!important;font-size:13px!important;color:#e6dbc3!important;background:#1b1715!important;border:0!important;border-radius:3px!important}
${K('settings')} .r1021-row:has(>button){display:flex;flex-wrap:wrap;gap:8px!important}
${K('settings')} :is(.r1280Hidden,.r1043Hidden,.r114-row.r1280Hidden){display:none}
${K('settings')} .r420-row,${K('settings')} .r114-row{padding:6px 0!important;font-size:15px!important}
${K('settings')} label.r420-row{display:flex;flex-wrap:nowrap!important;align-items:center}
${K('settings')} .r114-volumes label{display:grid;grid-template-columns:150px minmax(0,360px);align-items:center;padding:4px 0!important}
${K('settings')} .r114-volumes input,${K('settings')} #r420Bright{width:100%!important;max-width:360px;margin:0!important}
${P} summary::before{content:none!important}
${K('settings')} #inkUiR1085 label{padding:8px 0!important;border-bottom:1px solid #8a7c6840}
${K('settings')} #errorLogR1288{margin-top:26px!important}
/* ── 지도 ── */
${K('world')}{flex-direction:column;}
${K('world')}>*{flex:0 0 auto}
${K('world')}>#r176Nav{order:-5;align-self:flex-start;width:100%}
${K('world')}>.close{order:-4;align-self:flex-end;margin-bottom:-66px!important}
${K('world')}>h2{order:-3;align-self:stretch}
${K('world')}>h2+p{order:-2;margin:0 0 6px!important}
${K('world')} .worldgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:20px 18px!important;padding:6px 0 4px!important}
${K('world')} .worldnode{position:relative;display:flex;flex-direction:column;align-items:stretch;min-height:0!important;height:auto!important;padding:0 0 8px!important;text-align:left!important;overflow:visible!important;background:none!important;border:0!important;border-radius:0!important;filter:none!important;opacity:1!important;cursor:pointer}
${K('world')} .worldnode img{position:static!important;display:block;width:100%!important;height:118px!important;object-fit:cover!important;opacity:1!important;mix-blend-mode:normal!important;-webkit-mask:${url('wash-card.webp')} center/100% 100% no-repeat;mask:${url('wash-card.webp')} center/100% 100% no-repeat;filter:sepia(.18) contrast(1.06);transition:transform .2s}
${K('world')} .worldnode:not(:disabled):hover img{transform:scale(1.035)}
${K('world')} .worldnode::before,${K('world')} .worldnode::after{display:none}
${K('world')} .worldnode strong{position:static!important;margin:2px 4px 0!important;font-family:${BR}!important;font-size:23px!important;font-weight:400!important;line-height:1.15!important;color:${INK}!important}
${K('world')} .worldnode small{position:static!important;margin:3px 5px 0!important;font-size:12.5px!important;line-height:1.5!important;color:${MUTE}!important}
${K('world')} .worldnode .r1269Veil{display:inline-block;max-width:100%;overflow:hidden;vertical-align:-.25em;white-space:nowrap}
${K('world')} .worldnode.here strong{color:${KICK}!important}
${K('world')} .worldnode.r1269Locked img{filter:grayscale(1) brightness(.6) contrast(.8) blur(3px)!important;opacity:.55!important}
/* ── 지역 정보 ── */
${K('region')}{width:min(920px,calc(100vw - 72px))!important}
${K('region')} .storyLayout{gap:26px!important}
${K('region')} .storyArt{border:0!important;background:none!important;min-height:300px;-webkit-mask:${url('wash-tall.webp')} center/100% 100% no-repeat;mask:${url('wash-tall.webp')} center/100% 100% no-repeat}
/* ── 강화 ── */
${P} #r115Book{background:none!important;border:0!important;padding:0!important}
${P} #r115Book .r115top{padding:4px 0 8px!important}
${P} #r115Book .r115groups{gap:10px 26px!important}
${P} #r115Book .r115groups h4{margin:12px 0 2px!important;padding-bottom:5px!important;font-size:17px!important;background:none!important;border:0 solid transparent!important;border-bottom-width:1.5px!important;border-image:${line(INK,'b0','14')} 1!important}
${P} #r115Book .r115row{grid-template-columns:44px minmax(0,1fr) auto!important;grid-template-areas:"i n b" "i l b" "i t t"!important;gap:0 10px!important;padding:9px 0!important;border-top:0!important;border-bottom:1px solid #8a7c6840!important;font-size:13.5px!important;color:${INK}!important}
${P} #r115Book .r115row img,${P} #r115Book .r115row>i{width:42px!important;height:42px!important;padding:3px;box-sizing:border-box;object-fit:contain;align-self:start;border-radius:50% 48% 51% 49%;background:radial-gradient(circle at 42% 36%,#38302b,#14110f 76%)!important}
${P} #r115Book .r115row img{filter:brightness(1.7) contrast(1.05)}
${P} #r115Book .r115row img[src^="data:"]{filter:none;object-view-box:inset(4%)}
${P} #r115Book .r115row img[src*="/v300/"]{object-view-box:inset(14%)}
${P} #r115Book .r115row img[src*="/heroes/"]{object-view-box:inset(8%)}
${P} #r115Book .r115row .nm{font-size:14.5px!important;font-weight:700!important;color:${INK}!important}
${P} #r115Book .r115row .lv{font-size:12.5px!important;color:${KICK}!important}
${P} #r115Book .r115row .ln{font-size:13px!important;line-height:1.5!important;color:${MUTE}!important}
${P} #r115Book .r115row .r222why{grid-column:2/4!important;font-variant-emoji:text;font-size:12.5px!important;color:${KICK}!important}
${P} #r115Book .r115row button{min-width:52px!important;min-height:34px!important;padding:4px 8px!important;font-size:13px!important}
${P} #r115Book .r115row button.r222buy{color:${LIGHT}!important;background:${SEAL}!important;border-color:${SEAL}!important}
${K('upgrades')} h2{display:flex;align-items:center}
${K('upgrades')} h2::after{order:1;flex:none}
@media (min-width:901px){${K('upgrades')} .r115groups>section:last-child:nth-child(3n+1){grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:26px}${K('upgrades')} .r115groups>section:last-child:nth-child(3n+1)>h4{grid-column:1/-1}}
${K('upgrades')} .close{margin-bottom:-66px!important}/* 자리 높이 0 — 제목 줄이 창 끝까지 넓어져 닫기 뒤로 목록이 비치지 않는다 */
${K('menu')} h2::before{left:-34px}
@media (min-height:521px) and (min-width:901px){${K('menu')} .r339Menu{padding-bottom:14px}}
${K('upgrades')} h2 :is(button,span){order:2;flex:none;vertical-align:middle}
${P} .r115bar{background:#8a7c6833!important;border:1px solid #8a7c6899!important;box-sizing:border-box}
${P} .r115bar>i{background:${SEAL}!important}
${K('upgrades')} h2 :is(#r237Auto,.r222pts){margin:0 0 0 12px!important;font-family:${SER}!important;font-size:14px!important;letter-spacing:0!important;line-height:1.35!important}
${K('upgrades')} h2 .r222pts{padding:7px 12px!important;border:1px solid ${INK}!important}
/* ── 장비·패시브 ── */
${P} .r1032cards{grid-template-columns:1fr!important;gap:0!important;margin:10px 0 20px!important}
${P} .r1032card{gap:20px!important;padding:16px 2px!important;background:none!important;border:0!important;border-bottom:1px solid #8a7c6859!important;border-radius:0!important;opacity:1!important}
${P} .r1032card :is(b,.small,small,.eff){color:${INK}!important;}
${P} .r1032card .tx>b{font-family:${BR}!important;font-size:27px!important;font-weight:400!important;line-height:1.1!important}
${P} .r1032card .lv{font-size:14px!important;font-weight:700!important;color:${KICK}!important;}
${P} .r1032card .eff{font-size:14.5px!important;line-height:1.6!important}
${P} .r1032card .eff.nx{color:${MUTE}!important}
${P} .r1032card .ic{flex:0 0 92px!important;height:92px!important;display:grid;place-items:center;border-radius:50% 48% 51% 49%;background:radial-gradient(circle at 42% 36%,#3b322c,#14110f 78%)}
${P} .r1032card .ic:has(>canvas.r1032w){position:relative;overflow:hidden}
${P} .r1032card .ic>canvas.r1032w{position:absolute;left:2px;bottom:-2px;width:86px!important;height:86px!important;max-width:none!important}
${P} .r1032card.locked .ic{filter:grayscale(.75) opacity(.75)}
${P} .r1032card button{margin-top:10px!important}
${P} .r1032pl li{grid-template-columns:11em minmax(0,1fr) auto!important;gap:14px!important;padding:12px 2px!important;font-size:15px!important;border-bottom:1px solid #8a7c6859!important;opacity:1!important}
${P} .r1032pl li.locked :is(b,span){color:${MUTE}!important}
${P} .r1032pl em{font-size:13px!important;color:${KICK}!important;}
/* ── 저장·기록 ── */
${K('slots')} .cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:18px!important;margin:12px 0 20px!important}
${K('slots')} .card{display:flex;flex-direction:column;padding:18px 18px 16px!important;min-height:210px}
${K('slots')} .card strong{font-family:${BR}!important;font-size:26px!important;font-weight:400!important;line-height:1.15!important}
${K('slots')} .card p{flex:1;font-size:14px!important}
${K('slots')} .card .actions{margin-top:8px!important;gap:6px!important}
${K('slots')} .card button{padding:6px 10px!important;font-size:13.5px!important}
${K('slots')} [data-file-slot]{white-space:nowrap!important;margin:0!important}
${K('slots')} button[data-file-slot]:is(.primary,#_5):not(.x-own):not(:disabled){min-height:44px!important;padding:5px 54px 7px 26px!important;font-size:21px!important}
${K('slots')} #slotsFileR2660{margin-right:10px!important}
@media(max-height:480px){${K('slots')} :is(.card:has([data-file-slot]),.card:has([data-slot-file])){min-height:0!important;padding:8px 12px!important}${K('slots')} .card:has([data-file-slot]) p{margin:4px 0!important}}
${K('journal')} .cards{gap:14px!important}
${K('journal')} .card strong{font-size:16px!important}
${P} .keygrid{gap:0 24px!important;font-size:15px!important}
${P} .keygrid>*{padding:8px 0!important;border-bottom:1px solid #8a7c6840}
/* ── 무한생존: 강화 고르기 ── */
${K('pick')}{min-height:0;width:min(1080px,calc(100vw - 72px))!important;padding:0 10px 12px!important;border-image:none!important;background:none!important;color:#e9dfc8!important}
${K('pick')} h2{font-size:52px!important;text-align:center;padding:14px 46px 6px!important;color:${LIGHT}!important}
${K('pick')}>.r2293N{margin:0!important;padding:0;text-align:center;font-size:14px!important;line-height:1.4;letter-spacing:.02em!important;color:#d9cdb4!important}/* 여러 번 고를 때 몇 번째인지(R1085 가 .eyebrow 를 모든 창에서 숨기므로 pick() 이 이름을 바꿔 단다) */
${K('pick')}>p.small{text-align:center;font-size:15px!important;color:#d9cdb4!important}
${K('pick')} .r600Cards{gap:22px!important;margin:22px 0 0!important;padding:16px 14px 20px!important}
${K('pick')} .r600Card{position:relative;align-items:center;min-height:338px!important;padding:34px 34px 38px!important;gap:10px!important;justify-content:flex-start!important;text-align:center!important;background:${url('hanji.webp')} 40% 20%/640px,${PAPER}!important;border:0!important;border-radius:0!important;border-image:${url('edge.webp')} 170/74px/12px stretch!important;box-shadow:none!important;transition:transform .16s!important}
${K('pick')} .r600Card:nth-child(1){transform:rotate(-.7deg)}${K('pick')} .r600Card:nth-child(3){transform:rotate(.6deg)}
${K('pick')} .r600Card:is(:hover,:focus-visible){transform:translateY(-10px)!important;outline:0!important;background:${url('hanji.webp')} 40% 20%/640px,${PAPER}!important}
${K('pick')} .r600Card:is(:hover,:focus-visible) b{color:${KICK}!important}
${K('pick')} .r2293Em{display:block;flex:0 0 auto;width:104px;height:104px;margin:0 0 4px;border-radius:50% 48% 51% 49%;position:relative;overflow:hidden;background:var(--im) center/var(--sz,92%) no-repeat,radial-gradient(circle at 42% 36%,#3b322c,#14110f 78%);box-shadow:0 0 0 3px ${PAPER},0 0 0 5px ${INK2}}
${K('pick')} .core .r2293Em{background:var(--im) 0 -4px/800% auto no-repeat,radial-gradient(circle at 50% 45%,#2f5651,#0d1514 78%)}
${K('pick')} .core .r2293Em::after{content:"";position:absolute;inset:0;background:var(--fx) center/var(--sz,96%) no-repeat;mix-blend-mode:screen}
${K('pick')} .r600Card b{font-family:${BR}!important;font-size:31px!important;font-weight:400!important;line-height:1.1!important;color:${INK}!important}
${K('pick')} .r600Card span{font-size:15px!important;line-height:1.6!important;opacity:1!important;color:${INK}!important}
${K('pick')} .r600Card em{margin-top:auto!important;padding-top:10px;font-size:13.5px!important;font-weight:700!important;color:${KICK}!important}
/* ── 무한생존: 영웅 배치 ── */
${P} .r720Cry{padding:6px 16px!important;font-size:17px!important;color:${INK}!important;background:none!important;border:1px solid ${INK}!important;border-radius:3px!important}
${P} .r720Cry i{box-shadow:none!important;background:linear-gradient(135deg,#4fb8aa,#17544d)!important}
${P} .r720Badge{padding:6px 14px!important;font-size:15px!important;color:${INK}!important;background:none!important;border:1px solid ${LINE}!important;border-radius:3px!important}
${P} .r720Spot{font-size:14.5px!important;color:${INK}!important}${P} .r720Spot.bad{color:${KICK}!important}
${P} .r720Slot,${P} #r1482Box,${P} #r1482Box .rc{background:#f3ead52e!important;border:1px solid #8a7c6880!important;border-radius:3px 5px 3px 6px/5px 3px 6px 3px!important;color:${INK}!important}
${P} .r720Slot{padding:12px!important}
${P} .r720Slot.empty{min-height:58px!important;border-style:dashed!important;font-size:14.5px!important;color:${MUTE}!important}
${P} #r720Panel .r720Slot :is(b,p,span),${P} #r1482Box :is(p,span,li,h3,.rmeta){color:${INK}!important;}
${P} #r720Panel .r720Slot b em{color:${KICK}!important}
${P} #r720Panel .r720Slot p{font-size:13px!important}
${P} #r720Panel .r720Hero :is(span,.st){font-size:12.5px!important}
${P} #r1482Box{padding:4px 18px 16px!important}
${P} #r1482Box .rc.empty{font-size:13.5px!important;color:${MUTE}!important}
${P} #r1482Box .rmeta{font-size:13px!important}
/* ── 무한생존: 결과 ── */
${K('over')}{width:min(820px,calc(100vw - 72px))!important;text-align:center}
${K('over')} h2{padding:30px 46px 14px!important;font-size:66px!important}
${K('over')} .r2293Res{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;margin:8px 0 10px}
${K('over')} .r2293Res>div{padding:10px 8px 12px;border-left:1px solid #8a7c6859}
${K('over')} .r2293Res>div:first-child{border-left:0}
${K('over')} .r2293Res b{display:block;font-family:${BR}!important;font-size:42px;font-weight:400!important;line-height:1.1;color:${INK}!important}
${K('over')} .r2293Res span{font-size:14px;color:${MUTE}!important}
${K('over')} .actions{justify-content:center;margin-top:26px!important;padding-bottom:12px!important}
${P}>.actions:last-child{padding-bottom:14px!important}
/* ── 함께 하기 대기실: 방 코드는 먹 칸 대신 종이 위 큰 글씨 ── */
${P} .coopRoom62{padding:12px 2px!important;background:none!important;border:0!important;border-top:1px solid ${LINE}!important;border-bottom:1px solid ${LINE}!important;border-radius:0!important}
${P} .coopRoom62>span{color:${MUTE}!important}
${P} .coopRoom62>strong{font:800 30px/1.2 ${SER}!important;letter-spacing:.16em!important;color:${INK}!important}
${P} .coopRoom62>button{color:${INK}!important}
${P} .coopRoster62 li{border-bottom-color:#8a7c6859!important}
/* ── 무한생존: 난이도(어두운 붓글씨) ── */
${K('diff')}{min-height:0;width:min(1060px,calc(100vw - 72px))!important;padding:0 46px 30px!important;border-image:none!important;border:0!important;color:#e9dfc8!important;background:linear-gradient(180deg,#0b0a0acc,#0b0a0a6b 42%,#0b0a0ae0),var(--r2293map,none) center/cover no-repeat,#0f0d0c!important;background-color:#0f0d0c!important;-webkit-mask:linear-gradient(90deg,#0000,#000 44px,#000 calc(100% - 44px),#0000),linear-gradient(#0000,#000 34px,#000 calc(100% - 34px),#0000);-webkit-mask-composite:source-in;mask-composite:intersect;--muted:#c3b69c;scrollbar-color:#8f7f62 transparent}
${K('diff')} h2{color:${LIGHT}!important;font-size:52px!important;text-align:center;padding:32px 46px 8px!important}
${K('diff')} h2::before{background:#0f0d0c}
${K('diff')} :is(p,.small,li,label,span,small){color:#d9cdb4!important;}
${K('diff')}>p.small{text-align:center;font-size:14.5px!important}
${K('diff')} .r600Diffs{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:14px!important;margin:18px 0 18px!important}
${K('diff')} .r600Diff{--c:#c9b98f;position:relative;min-height:250px!important;padding:26px 20px 22px!important;gap:12px!important;justify-content:flex-start;color:#e9dfc8!important;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 15%,#15110f),#100d0c 62%)!important;border:0!important;border-top:3px solid var(--c)!important;border-radius:0!important;clip-path:polygon(16px 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%,0 16px);transition:background .16s,transform .16s!important}
${K('diff')} .r600Diff[data-r600diff="easy"]{--c:#8fae8a}${K('diff')} .r600Diff[data-r600diff="hard"]{--c:#c98148}${K('diff')} .r600Diff[data-r600diff="nightmare"]{--c:#b8483a}
${K('diff')} .r600Diff:is(:hover,:focus-visible){transform:translateY(-4px)!important;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 34%,#15110f),#14100e 70%)!important}
${K('diff')} .r600Diff.sel{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 28%,#15110f),#14100e 70%)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 70%,#0000)!important}
${K('diff')} .r600Diff b{font-family:${BR}!important;font-size:36px!important;font-weight:400!important;line-height:1!important;color:color-mix(in srgb,var(--c) 45%,#fff3dc)!important;}
${K('diff')} .r600Diff span{opacity:1!important;font-size:14.5px!important;line-height:1.6!important;color:#e6dbc3!important}
${K('diff')} .r600Diff em{font-size:13px!important;line-height:1.65!important;color:#c3b69c!important;}
${K('diff')} .r600Diff :is(small,i){font-size:13px!important}
${K('diff')} :is(details,article){background:#17120fb8!important;border:1px solid #6d604a!important}
${K('diff')} summary,${K('diff')} :is(h3,h4,b,strong){color:#efe4cc!important;}
${K('diff')} summary:hover{background:#2a221ccc!important}${K('diff')} summary::after{border-color:#d9cdb4!important}
${K('diff')} button:not(.r600Diff):not(.close){color:#efe4cc!important;background:#17120fb8!important;border-color:#8f7f62!important}
${K('diff')} #r600Back{min-height:44px!important;padding:0 30px!important;font-size:15px!important;letter-spacing:.04em;position:relative;border:0!important;border-radius:0!important;background:#9c8b6a!important;clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%)}
${K('diff')} #r600Back::before{content:"";position:absolute;inset:1.5px 2px;z-index:-1;background:#2b231c;clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%)}
${K('diff')} #r600Back:is(:hover,:focus-visible){background:#d9c79c!important}${K('diff')} #r600Back:is(:hover,:focus-visible)::before{background:#43352a}
${K('diff')} button:not(.r600Diff):not(:disabled):hover{color:#fff3dc!important;background:#3a2e24!important;border-color:#d9c79c!important}
/* ── 무한생존 윗줄 ── */
${S} #r600Hud,${S} #r600Hud *{font-family:${SER}!important}
${S} :is(footer .hotbar,#story-wer-controls) .skill kbd{z-index:3;padding:2px 5px 2px 4px!important;font-family:${SER}!important;font-weight:700!important;line-height:1!important;letter-spacing:0!important;color:#e6d3a6!important;background:#0a0807d1!important;border-radius:0 0 3px 0!important}
${S} :is(footer .hotbar,#story-wer-controls) .skill .label{font-weight:700!important;text-shadow:0 1px 2px #000!important}
${S} footer .r93-orb>b{font-family:${SER}!important;font-size:12px!important;font-weight:800!important;letter-spacing:0!important;font-variant-numeric:lining-nums tabular-nums;color:#fff6e2!important;-webkit-text-stroke:3px #140c08e6;paint-order:stroke fill;text-shadow:0 1px 3px #000!important}
${S} footer #r2100Chip>span{font-family:${SER}!important;font-size:11px!important}
${S} #panel.x-coop :is(p,label,input,select,button:not(.x-row *)){font-family:${SER}!important}
${S} #r600Hud .s{font-size:14px!important;font-weight:700!important;letter-spacing:.02em!important;text-shadow:0 1px 2px #000,0 0 6px #000c!important}
/* ── 창 뒤로 비치던 무한생존 윗줄 ── */
${S} body:is(:has(#modal:not(.hidden)),:has(#r1138Curtain)) #r600Hud{opacity:0!important}
${S} #modal:not(.hidden):has(#panel.r2293P){background:radial-gradient(120% 90% at 50% 50%,#0a0908b0,#050505f0)!important}
/* ── 좁은 화면 ── */
${NAR}{${P}::after{margin:-22px -24px 0!important}${P}{width:calc(100vw - 36px)!important;padding:0 24px!important}${P} h2{margin-left:-24px!important;margin-right:-24px!important;padding-left:24px!important;font-size:32px!important}${K('menu')},${K('settings')}{padding-left:24px!important}${K('settings')} h2{margin-left:-24px!important;padding-right:120px!important}${K('settings')} #r1141NarrBtn{position:static!important;float:none!important;margin:0 0 10px!important}${K('menu')} h2{margin-left:0!important}${P} .r2293Art,${P} .r2293Rail{display:none}${K('world')} .worldgrid{grid-template-columns:repeat(2,minmax(0,1fr))!important}${K('slots')} .cards,${K('diff')} .r600Diffs,${K('pick')} .r600Cards{grid-template-columns:1fr!important}${K('diff')} .r600Diff,${K('pick')} .r600Card{min-height:0!important}${K('settings')} .r1021-row{grid-template-columns:1fr!important}${P} .r1032pl li{grid-template-columns:1fr!important;gap:2px!important}}
${LOW}{${P}::after{height:40px!important;margin:-10px -30px 0!important}${P}{max-height:calc(100vh - 34px)!important;width:min(1040px,calc(100vw - 56px))!important;padding:0 30px!important;min-height:0;border-image-width:110px!important;border-image-outset:15px!important}${P} h2{margin:0 -30px 8px!important;padding:12px 130px 8px 30px!important;font-size:29px!important}${P} h2::after{width:20px;height:20px}${P} h2+p,${K('world')}>h2+p{margin-top:8px!important}${P} .close{top:6px!important;margin:6px 0 -50px 10px!important;font-size:22px!important}
${P}:not(.x-solo) #r176Nav~h2{padding-top:28px!important}${P} #r176Nav button{margin-top:3px!important}${P}:not(.x-solo) #r176Nav~.close{margin-top:16px!important;margin-bottom:-60px!important}${P}.x-solo #r176Nav button[data-r176="back"]{margin-top:6px!important}${P}.x-solo #r176Nav~h2{padding-left:60px!important}
${K('menu')}{padding-left:236px!important;min-height:calc(100vh - 34px)!important}${K('menu')} h2{font-size:38px!important;padding:10px 100px 4px 0!important}${K('menu')}.x-solo #r176Nav button[data-r176="back"]{margin-top:7px!important}${P} .r2293Art{left:-14px;top:6px;width:246px;height:calc(100vh - 50px);min-height:0}${P} .r2293Art .t{padding:40px 16px 48px 58px}${P} .r2293Art .t b{font-size:30px}${P} .r2293Art .t span{font-size:12.5px;margin-top:4px}
${K('menu')} .r1015Quick{gap:0 16px!important;margin:0 0 8px!important}${K('menu')} .r1015Quick button{min-height:48px!important;font-size:25px!important}
${K('settings')}{padding-left:158px!important}${K('settings')} h2{margin-left:-158px!important;margin-bottom:0!important}${K('settings')} #r1021Skills h3{margin:0 0 5px!important}${K('settings')} #r1021Skills .who{margin:0 0 3px!important}${K('settings')} #r1021Skills>:last-child{margin:4px 0 0!important}${P} .r2293Rail{bottom:calc(100% - 54px);width:120px;margin-left:-132px}${P} .r2293Rail a.x-own{width:122px;min-height:31px;margin:0;padding:4px 6px 4px 10px;font-size:13.5px!important}${K('settings')} #r1141NarrBtn{top:8px!important;margin:8px 8px -50px 0!important}${K('settings')}>:is(section,details){scroll-margin-top:58px}
${K('world')} .worldgrid{gap:12px!important}${K('world')} .worldnode img{height:84px!important}${K('world')} .worldnode strong{font-size:19px!important}${K('diff')} h2,${K('over')} h2{font-size:36px!important;padding:12px 30px 4px!important}${K('diff')} .r600Diff{min-height:0!important;padding:16px 12px 14px!important;gap:6px!important}${K('diff')} .r600Diff b{font-size:27px!important}${K('diff')} .r600Diff span{font-size:13px!important}${K('pick')} .r600Card{min-height:0!important;padding:20px 18px!important}}
/* R3570: 세로 휴대폰에서 설명이 한 글자씩 세로로 서던 줄 */
${NAR}{${K('settings')} :is(.r1021-row,:where(#combatScreenR1021)>div:not([class])):not(label){grid-template-columns:minmax(0,1fr)!important}${K('settings')} :is(.r1021-row,:where(#combatScreenR1021)>div:not([class]))>label{white-space:normal}${K('settings')} :is(.r1021-row,:where(#combatScreenR1021)>div:not([class])):not(label)>:is(p,small){grid-column:1/-1;padding-left:52px!important}${K('settings')} .r1021-row:has(>select){grid-template-columns:minmax(0,1fr) auto!important}}
${LOW}{${K('pick')}{padding-bottom:4px!important}${K('pick')}>.r2293N{font-size:13px!important}${K('pick')} h2{font-size:30px!important;padding:2px 40px 0!important}${K('pick')} h2+p.small{margin:2px 0 0!important}${K('pick')}>p.small{font-size:13px!important}${K('pick')} .r600Cards{gap:12px!important;margin:4px 0 0!important;padding:10px 12px!important}${K('pick')} .r600Card{min-height:212px!important;padding:20px 18px 18px!important;gap:4px!important;border-image-width:46px!important;border-image-outset:9px!important}${K('pick')} .r2293Em{width:58px;height:58px;margin:0}${K('pick')} .core .r2293Em{background-position:0 -2px,0 0}${K('pick')} .r600Card b{font-size:22px!important}${K('pick')} .r600Card span{font-size:13px!important;line-height:1.45!important}${K('pick')} .r600Card em{padding-top:4px;font-size:12.5px!important}${K('pick')} .r600Card:is(:hover,:focus-visible){transform:translateY(-3px)!important}}/* 휴대폰 가로: 카드 셋의 효과 글과 단계까지 한 화면에 */
@media (min-height:900px) and (min-width:1500px){${P}{zoom:1.22;max-height:calc((100vh - 64px)/1.22)!important}}
@media (min-height:1300px) and (min-width:2200px){${P}{zoom:1.62;max-height:calc((100vh - 64px)/1.62)!important}}
/* ── 무한의 탑: 시점 고르기 창, 완전 3D 의 멈춤·불러오기 판 ── */
${TW}{box-sizing:border-box;padding:30px 44px 28px;color:${INK};font-family:${SER};border:0 solid transparent;border-radius:0;border-image:${url('edge.webp')} 170/104px/16px stretch;box-shadow:none;background:${url('hanji.webp')} 0 0/640px 640px,${PAPER};text-align:left}
${TC}{display:grid;grid-template-columns:1fr 1fr;gap:0 18px;width:min(720px,calc(100vw - 56px))}
${TC}>*{grid-column:1/-1}
${TC} h3{margin:0;font-family:${BR};font-size:38px;font-weight:400;line-height:1.1;letter-spacing:0;color:${INK}}
${TC} p{margin:2px 0 0;font-size:15px;line-height:1.6;opacity:1;color:${KICK};font-weight:700}
${TC} button~p{margin-top:14px;font-size:13px;font-weight:400;color:${MUTE}}
${TC} button~p.why{color:${KICK};font-weight:700}
${TW} button{margin:10px 0 0;padding:9px 16px;min-height:46px;font:700 15px/1.45 ${SER};color:${INK};background:#f3ead53d;border:1px solid ${LINE};border-radius:3px 5px 3px 6px/5px 3px 6px 3px;text-align:center;text-shadow:none}
${TC} button{grid-column:auto;display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:16px;padding:16px 14px 14px;word-break:keep-all;text-wrap:balance}
${TC} button::before{content:"";flex:0 0 auto;width:220px;max-width:100%;height:104px;background:${VIEW_Q} center/contain no-repeat}
${TC} button[data-c="full3d"]::before{background-image:${VIEW_3}}
${TC} button[data-c="jump"]{grid-column:1/-1;margin-top:12px}${TC} button[data-c="jump"]::before{content:none}
${TW} button:is(:hover,:focus-visible):not([disabled]){color:${INK};background:#f7f0df8c;border-color:${INK};filter:none;box-shadow:none}
${TW} button:focus-visible,${TC} input:focus-visible{outline:2px solid ${SEAL};outline-offset:2px}
${TC} button[disabled]{opacity:1;color:${MUTE};border-color:#8a7c6866;background:none}${TC} button[disabled]::before{opacity:.38}
${TC} label{display:flex;align-items:center;margin-top:16px;padding-top:14px;font-size:13.5px;line-height:1.5;opacity:1;color:${INK2};border-top:1px solid #8a7c6873;cursor:pointer}
${TC} input{appearance:none;-webkit-appearance:none;flex:0 0 auto;box-sizing:border-box;width:42px;height:22px;margin:0 10px 0 0;border:1.5px solid ${LINE};border-radius:12px 11px 12px 10px;background:radial-gradient(circle 6.5px at 11px 50%,${LINE} 94%,#0000);cursor:pointer}
${TC} input:checked{border-color:${INK};background:radial-gradient(circle 7px at calc(100% - 11px) 50%,${LIGHT} 94%,#0000),${INK2}}
${TH}{font-family:${SER}}
${TP}{width:min(420px,calc(100vw - 40px))}
${TP}>div:first-child{font:400 34px/1.1 ${BR};color:${INK}}
${TP}.r87-pause button:first-of-type{margin-top:16px}
/* 준비 중에 비치던 임시 보스 이름은 R2300(hud-craft)이 가린다 — :has 안에서 style 을 읽으면 막대 하나가 줄 때마다 화면 전체를 다시 계산했다 */
${TP} .r87-loadstep{font-size:14px!important;opacity:1!important;color:${MUTE}}
${TP} .r87-loadbar{width:100%!important;height:5px!important;margin-top:14px!important;background:#8a7c6859!important}${TP} .r87-loadbar i{background:${KICK}!important}
${T0} :is(#r1477Return,#r3020Pick){font:700 14px/1.3 ${SER}!important;letter-spacing:0!important;color:${LIGHT}!important;background:#0f0d0cd9!important;border:1px solid #8f7f62!important;border-radius:2px!important;box-shadow:none!important}${T0} :is(#r1477Return,#r3020Pick):is(:hover,:focus-visible){background:#3a2e24!important;border-color:#d9c79c!important}${T0} #r1477Return span:last-child{font-family:${SER}!important;border-radius:2px!important}
@media (max-height:520px){${T0} body:has(#r1487Card) :is(footer,#bossbar){visibility:hidden}${TW}{padding:16px 30px 14px;border-image-width:70px;border-image-outset:11px}${TC} h3{font-size:28px}${TC}>h3+p{margin:0;font-size:14px}${TC} button{margin-top:8px;padding:8px 10px;gap:4px;min-height:0;font-size:14px}${TC} button::before{height:62px}${TC} button~p{margin-top:8px;line-height:1.45}${TC} label{margin-top:8px;padding-top:8px}${TP}>div:first-child{font-size:26px}${TP} button{margin-top:7px}${TP}.r87-pause button:first-of-type{margin-top:8px}}
@media (min-height:900px) and (min-width:1500px){${TW}{zoom:1.22}}
@media (min-height:1300px) and (min-width:2200px){${TW}{zoom:1.62}}
/* 색은 마우스를 올릴 때만 부드럽게 바뀐다 — 창이 열리는 순간 R1085 의 어두운 바탕·글자색이 0.15초 동안 번져 나오지 않게 */
${P}:not(#_4) :is(button,summary,a,label,input,select,details,article,.card):not(:hover){transition-property:transform,opacity,filter!important}
@media (prefers-reduced-motion:reduce){${P} *,${P} h2::before{transition:none!important}}
`;
// ── 창 알아보기 ──
const KINDS=[['menu','.r339Menu,#menuClose'],['settings','#settingsClose'],['world','.worldgrid'],['upgrades','#r115Book,#r62PassiveClose'],['gear','.r1032cards'],['passive','.r1032pl'],['diff','.r600Diffs'],['pick','.r600Cards'],['place','#r720Panel'],['slots','[data-slot-load],[data-file-slot]'],['region','#regionMap'],['journal','#journalClose'],['help','#helpClose']];
const SKIP=['r2066m','r2066B','r2066T','r2066D','r2066L','r1770','r2530','r255-doc'];
/* R3570: 글이 든 창(사몽 기록·진료기록·기억 다시 읽기)도 같은 한지로. 이야기 창은 r255-doc 로 거른다 */
function skip(q){return SKIP.some(c=>q.classList.contains(c))||[...q.classList].some(c=>/^r2066/.test(c))||![null,q.querySelector('.storyText')].includes(q.querySelector('#campaignNew54,.r600Heroes,.storyText,.x-bg,#loadFill,#reviveHome'));}
const kindOf=q=>{for(const[k,s]of KINDS)if(q.querySelector(s))return k;return q.querySelector('#r600Again')?'over':'etc';};
const el=(t,c,x)=>{const e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const g=(f,d)=>{try{const v=f();return v==null?d:v;}catch(_){return d;}};
// ── 창마다 덧붙이는 것(없던 것만 하나씩, 있던 것은 옮기거나 지우지 않는다) ──
const heroId=()=>g(()=>window.__STORYWORLD_HERO_GATE_R1770__.who(),'')/* R2980: EGO·페르소나는 제 그림 */||g(()=>player.hero||player.id||player.kind,'')||g(()=>progress.hero,'');
const ORB='./assets/r600/dots/sv-core-02.webp';/* 정화 구슬 시트(256×320 여덟 칸)의 첫 칸 */
function menu(q){if(q.querySelector('.r2293Art'))return;const G=window.__STORYWORLD_HERO_GATE_R1770__,id=heroId(),a=el('div','r2293Art');a.setAttribute('aria-hidden','true');
 const pic=el('div','g'),src=g(()=>G.art(id),'')||`./assets/r1770/art-${id||'hwando'}.webp`;pic.style.backgroundImage=`url("${src}")`;a.append(pic);
 const t=el('div','t'),name=g(()=>($('heroName').textContent||'').split('·')[0].trim(),''),lv=g(()=>player.level||progress.level,0),where=g(()=>regionById[room.id].title,'');
 t.append(el('b','',name||window.__STORYWORLD_NAME_R4000__?.name()||'합일'));const l=[lv?'레벨 '+lv:'',where].filter(Boolean).join(' · ');if(l)t.append(el('span','',l));a.append(t);q.prepend(a);/* 뒤에 붙이면 R339 가 '추가 도구' 묶음으로 옮긴다 */}
const RAIL=[['r1021Skills','적용 중인 기술'],['combatScreenR1021','전투 화면'],['inkUiR1085','화면 꾸밈'],['quickSettingsR114','간이설정'],['r353Bgm','배경음악'],['detailSettingsR114','자세한 설정'],['semiHoldR705','자동·반자동'],['r1032Settings','장비'],['errorLogR1288','오류 기록']];
function settings(q){const have=RAIL.filter(([id])=>{const e=$(id);return e&&e.parentElement===q;});let r=q.querySelector('.r2293Rail');const sig=have.map(x=>x[0]).join();if(r&&r.dataset.sig===sig)return;r?.remove();if(have.length<3)return;
 r=el('nav','r2293Rail');r.dataset.sig=sig;r.setAttribute('aria-label','설정 갈래');for(const[id,n]of have){const b=el('a','x-own',n);b.href='#'+id;b.draggable=false;b.dataset.to=id;b.addEventListener('click',ev=>{ev.preventDefault();const t=$(id);if(!t)return;if(t.tagName==='DETAILS')t.open=true;const f=t.querySelector(':scope>details');if(f&&!t.querySelector(':scope>:not(details):not(h3)'))f.open=true;q.scrollTop+=(t.getBoundingClientRect().top-q.getBoundingClientRect().top)/(q.currentCSSZoom||1)-(innerHeight<=520?58:92);spy(q);});r.append(b);}
 q.append(r);/* 창의 첫 묶음은 '지금 적용 중인 기술' 그대로 두고 맨 끝에 붙인다. 자리는 sticky bottom 이 왼쪽 위로 끌어올린다 */spy(q);}
function spy(q){const r=q.querySelector('.r2293Rail');if(!r)return;const top=q.getBoundingClientRect().top+(innerHeight<=520?80:130)*(q.currentCSSZoom||1);let cur=null;for(const b of r.children){const t=$(b.dataset.to);if(t&&t.getBoundingClientRect().top<=top)cur=b;}cur=cur||r.firstElementChild;if(q.scrollTop>4&&q.scrollTop+q.clientHeight>=q.scrollHeight-2)cur=r.lastElementChild;for(const b of r.children){const v=b===cur?'true':'false';if(b.getAttribute('aria-current')!==v)b.setAttribute('aria-current',v);}}
// 지역 정보: 만드는 사람만 보는 줄(지역 ID·그림 경로)을 접는다 — 글을 지우지 않고 감싸서 숨긴다(끄면 돌아온다)
function region(q){for(const p of q.querySelectorAll('p.small')){if(p.querySelector('.r2293Dev'))continue;for(const n of [...p.childNodes])if(n.nodeType===3&&/^\s*(지역 ID:|배경:|본편 지도:)/.test(n.nodeValue)){const s=el('span','r2293Dev');s.hidden=true;n.replaceWith(s);s.append(n);const b=s.previousSibling;if(b&&b.nodeName==='BR')s.prepend(b);}}}
// 결과: '1 / 72 지역 … · 처치 0 · 생존 레벨 1 · 0분 45초' 한 줄 위에 큰 숫자 넷
function over(q){if(q.querySelector('.r2293Res'))return;const p=[...q.querySelectorAll('p')].find(p=>/처치 \d/.test(p.textContent));if(!p)return;const s=p.textContent,m=[[/(\d+ \/ \d+) 지역/,'지역'],[/처치 (\d+)/,'처치'],[/생존 레벨 (\d+)/,'생존 레벨'],[/(\d+분 \d+초)/,'버틴 시간']],r=el('div','r2293Res');for(const[x,n]of m){const v=x.exec(s);if(!v)return;const d=el('div');d.append(el('b','',v[1]),el('span','',n));r.append(d);}p.before(r);
 // 큰 숫자와 똑같은 말이 바로 아래에 또 나오지 않게, 원래 줄에는 지역 이름만 남긴다(감싸서 숨김, 끄면 돌아온다)
 const n=p.firstChild,w=n&&n===p.lastChild&&n.nodeType===3&&/「[^」]+」까지/.exec(n.nodeValue);if(!w)return;const hide=x=>{const e=el('span','r2293Dev',x);e.hidden=true;return e;},v=n.nodeValue;p.replaceChildren(hide(v.slice(0,w.index)),w[0],hide(v.slice(w.index+w[0].length)));}
// 강화 고르기: 무엇이 강해지는지 그림으로. 영웅 강화는 게임이 성장 창에서 쓰는 그림, 정화 코어 강화는 구슬 위에 저마다 다른 빛
const V='./assets/vfx/generated/v300/',V9='./assets/r911/clean/assets/vfx/generated/v300/',AU='./assets/auras-r62/';
const ICON={heal:V+'healing-sigil',slash:V+'slash-impact',barrier:V9+'barrier-sigil',cross:V+'cross-seal',blink:'./assets/vfx/blink-afterimage',clock:V9+'time-ring',crown:'./assets/vfx/ultimate-crown',aura:AU+'samong-mist',glitch:V+'glitch-fracture',ring:AU+'ego-halo',petal:AU+'resonance-petals',ribbon:AU+'haste-ribbons',mark:V+'target-mark',burst:V+'burst-impact',bolt:V+'projectile-core'};
const CORE=[['두꺼운 껍질',''],['맑은 숨','ribbon'],['되돌아오는 빛','petal'],['짙은 정화','burst'],['잦은 맥박','mark'],['넓은 빛','ring'],['갈래 빛','bolt']];/* 영웅 강화와 겹치지 않는 그림만. 껍질은 구슬 그대로 */
const abs=u=>`url("${new URL(u,location.href).href}")`,size=u=>/v300/.test(u)?'136%':'92%';
function pick(q){q.querySelector(':scope>.eyebrow')?.classList.replace('eyebrow','r2293N');for(const c of q.querySelectorAll('.r600Card')){if(c.querySelector('.r2293Em'))continue;const e=el('i','r2293Em'),n=c.querySelector('b')?.textContent||'',core=c.classList.contains('core');e.setAttribute('aria-hidden','true');
 const k=core?CORE.find(x=>n.includes(x[0]))?.[1]:c.dataset.kind==='mend'?'petal':g(()=>UPGRADES.find(u=>u.name===n||n.includes(u.name)).icon,''),im=ICON[k]?ICON[k]+'.webp':'';
 if(im)e.style.setProperty('--sz',size(im));if(/auras/.test(im)&&!core)e.style.filter='brightness(1.5)';if(/time-ring|glitch-fracture|barrier-sigil/.test(im)&&!core)e.style.filter='saturate(.38) brightness(1.12)';/* 네온 세 장만 한지·먹 화면에 맞게 눅인다 */
 if(core){e.style.setProperty('--im',abs(ORB));if(im)e.style.setProperty('--fx',abs(im));}else{const f=im||g(()=>window.__STORYWORLD_HERO_GATE_R1770__.face(heroId()||'hwando'),'');if(f)e.style.setProperty('--im',abs(f));}c.prepend(e);}}
// 성장: Q·W·E·R 줄은 전투 화면 기술 칸과 같은 그림, 나머지 줄은 문양 표(EMB)로
const SKILL={Q:'specialBtn',W:'story-wer-w',E:'story-wer-e',R:'story-wer-r'};
function upgrades(q){for(const r of q.querySelectorAll('.r115row')){const i=r.querySelector('img'),n=(r.querySelector('.nm')?.textContent||'').trim(),k=/^([QWER]) · /.exec(n)?.[1];if(!i||i.dataset.r2293s)continue;const s=k?$(SKILL[k])?.querySelector('img')?.getAttribute('src'):EMB.find(x=>n.includes(x[0]))?.[1];if(!s)continue;i.dataset.r2293s=i.getAttribute('src');i.setAttribute('src',s);if(k)fit(i);}}
// 기술 그림마다 둘레 빈자리가 달라 작은 원에서 점처럼 보이던 것: 빛나는 부분에 맞춰 원을 채운다(가운데 기준 정사각형, 최대 1.8배)
const FIT=new Map();
function fit(i){const u=i.src,put=()=>{if(i.src===u&&i.dataset.r2293s)i.style.setProperty('object-view-box',FIT.get(u),'important');};if(FIT.has(u))return put();
 const go=()=>g(()=>{const n=48,c=el('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,n,n);const d=x.getImageData(0,0,n,n).data;let a=n,b=n,z=-1,w=-1;
  for(let p=0;p<n*n;p++){const o=p*4;if(Math.max(d[o],d[o+1],d[o+2])*d[o+3]/255<70)continue;const X=p%n,Y=p/n|0;a=Math.min(a,X);z=Math.max(z,X);b=Math.min(b,Y);w=Math.max(w,Y);}
  if(z<0)return;const m=Math.min(n,Math.max(n/1.8,Math.max(z-a,w-b)+3)),at=(l,h)=>Math.max(0,Math.min(n-m,(l+h+1)/2-m/2)),L=at(a,z),T=at(b,w),q=v=>(v/n*100).toFixed(1)+'%';
  FIT.set(u,`inset(${q(T)} ${q(n-m-L)} ${q(n-m-T)} ${q(L)})`);put();});
 i.complete&&i.naturalWidth?go():i.addEventListener('load',go,{once:true});}
// 성장 창의 되풀이되던 고리 그림 대신, 줄마다 뜻이 보이는 붓 문양(먹 원판 위 한지빛 획). 이름 → 문양
const mk=(b,c='#efe6d0')=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96" fill="${c}" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="0">${b}</svg>`);
const stroke=(x,y,w,r=0)=>`<path transform="translate(${x} ${y}) rotate(${r}) scale(${w/60} 1)" d="M-30-3C-18-7 8-6 30-2 31 0 28 3 24 3 6 1-14 4-29 5-32 2-32-1-30-3Z"/>`;
const petals=(n,d)=>Array.from({length:n},(_,i)=>`<path transform="rotate(${360/n*i} 48 48)" d="${d}"/>`).join('');
const thread=(d,w=4)=>`<path fill="none" stroke-width="${w}" d="${d}"/>`;
const RED='#e0705c',EMB=[
 ['단단한 자아',mk('<path d="M12 74C24 66 72 65 85 74 88 82 78 87 48 87 20 87 9 83 12 74ZM22 52C34 45 64 45 75 53 78 61 68 65 48 65 28 65 18 61 22 52ZM31 32C40 26 58 26 66 33 68 40 60 44 48 44 37 44 28 40 31 32ZM40 13C46 9 53 10 57 15 58 21 53 24 48 24 42 24 38 19 40 13Z"/>')],
 ['선명한 의지',mk('<path fill-rule="evenodd" d="M50 6C54 24 76 36 76 61A28 28 0 0 1 20 61C20 46 30 40 34 26 42 32 44 38 44 44 50 34 52 20 50 6ZM49 50C46 60 38 63 38 72A11 11 0 0 0 60 72C60 64 52 60 49 50Z"/>',RED)],
 ['고요한 저항',mk('<path fill-rule="evenodd" d="M48 7C59 15 72 18 84 18 85 50 74 76 48 90 22 76 11 50 12 18 24 18 37 15 48 7ZM48 18C39 24 31 26 22 27 23 50 31 68 48 79 65 68 73 50 74 27 65 26 57 24 48 18Z"/><path d="M48 30C54 38 62 44 62 54 62 63 56 68 48 68 40 68 34 63 34 54 34 44 42 38 48 30Z" fill-opacity=".72"/>')],
 ['깊은 공명',mk('<path d="M40 14A8 8 0 0 1 56 14L56 20C68 24 70 42 71 62L76 74H20L25 62C26 42 28 24 40 20Z"/><path fill="#14110f" d="M27 53H69V57H27ZM31 32H65V35H31Z"/>'+thread('M36 82C43 86 53 86 60 82M12 40C6 48 6 58 12 66M84 40C90 48 90 58 84 66',5))],
 ['공간의 여백',mk('<path d="M78 24C64 8 36 7 20 25 5 43 9 70 28 82 44 91 66 88 78 74 66 81 46 82 33 72 19 60 18 42 29 31 42 18 62 16 78 24Z"/><circle cx="80" cy="48" r="8" fill="'+RED+'"/>')],
 ['전투의 호흡',mk('<path transform="translate(-3 0)" d="M48 11A18.5 18.5 0 0 1 48 48 18.5 18.5 0 0 0 48 85 37 37 0 0 1 48 11Z"/><path transform="translate(3 0)" fill-opacity=".5" d="M48 85A18.5 18.5 0 0 1 48 48 18.5 18.5 0 0 0 48 11 37 37 0 0 1 48 85Z"/>')],
 ['고유 잔향',mk('<path d="M66 8C90 28 90 68 66 88 78 66 78 30 66 8Z"/><path fill-opacity=".72" d="M43 14C65 32 65 64 43 82 53 62 53 34 43 14Z"/><path fill-opacity=".48" d="M22 21C40 36 40 60 22 75 30 59 30 37 22 21Z"/>')],
 ['긴 찰나',mk('<path d="M62 10A40 40 0 1 0 86 66 32 32 0 0 1 62 10Z"/>'+thread('M66 40H90M70 52H88',4.5),'#aeb8e8')],
 ['돌아오는 시간',mk(thread('M76 30A34 34 0 1 0 82 52',7)+'<path d="M84 12 82 40 58 30Z"/>'+thread('M48 32V50L60 58',5),'#aeb8e8')],
 ['온전한 의지',mk('<path d="M48 8C60 26 74 40 74 58A26 26 0 0 1 22 58C22 40 36 26 48 8Z"/><path fill="#14110f" d="M48 40C53 48 58 53 58 61A10 10 0 0 1 38 61C38 53 43 48 48 40Z"/>','#aeb8e8')],
 ['특수 패시브 1',mk(stroke(48,49,82))],['특수 패시브 2',mk(stroke(48,32,54)+stroke(48,64,82))],['특수 패시브 3',mk(stroke(48,24,58)+stroke(48,48,48)+stroke(48,74,80))],
 ['끝없는 의지',mk('<path d="M48 8 55 20 53 60 43 60 41 20Z"/><path d="M28 61C40 57 56 57 68 61 68 66 64 67 48 66 32 67 28 66 28 61Z"/><path d="M45 68H51L52 84 48 89 44 84Z"/>')],
 ['깊어지는 생명',mk('<path d="M48 9C58 27 74 42 74 59A26 26 0 0 1 22 59C22 42 38 27 48 9ZM36 56C32 66 38 76 47 77 40 71 37 65 36 56Z" fill-rule="evenodd"/>',RED)],
 ['이어지는 검결',mk([-20,0,20].map(x=>`<path d="M${66+x} 12C${60+x} 40 ${48+x} 62 ${26+x} 84 ${38+x} 60 ${50+x} 38 ${66+x} 12Z"/>`).join(''))],
 ['시간의 결',mk('<path d="M24 10H72V17H24ZM24 79H72V86H24Z"/><path fill="none" stroke-width="5" d="M30 18C30 36 45 40 45 48 45 56 30 60 30 78M66 18C66 36 51 40 51 48 51 56 66 60 66 78"/><path d="M36 30H60C56 38 50 40 48 45 46 40 40 38 36 30ZM36 77C38 68 46 66 48 60 50 66 58 68 60 77Z"/>')],
 ['흔들리지 않는 기억',mk('<path d="M8 80 34 28 45 46 57 16 88 80Z"/><path d="M57 16 48 40 55 36 60 44 66 36Z" fill="#14110f"/>')],
 ['합일 · 수호자의 오라',mk('<path fill="none" stroke-width="7" d="M37 24A24 24 0 1 0 37 72 24 24 0 0 0 37 24Z"/><path fill="none" stroke="'+RED+'" stroke-width="7" d="M59 24A24 24 0 1 1 59 72 24 24 0 0 1 59 24Z"/>')],
 ['사몽 · 경계의 안개',mk(thread('M10 34C22 24 32 26 40 34S60 44 70 34 84 28 88 32',6)+thread('M8 52C20 42 32 44 42 52S62 62 74 52 84 48 88 50',6)+thread('M14 70C26 60 36 62 46 70S66 78 80 68',6),'#aeb8e8')],
 ['피어나는 공명',mk('<path d="M48 14C60 32 60 56 48 72 36 56 36 32 48 14Z"/><path d="M20 30C34 34 42 50 44 72 28 68 18 50 20 30ZM76 30C62 34 54 50 52 72 68 68 78 50 76 30Z" fill-opacity=".8"/><path d="M6 54C20 52 32 60 40 76 24 80 12 70 6 54ZM90 54C76 52 64 60 56 76 72 80 84 70 90 54Z" fill-opacity=".62"/>')],
 ['고유 기술 숙련',mk(petals(8,'M48 6 53 40H43Z')+'<circle cx="48" cy="48" r="9"/>')],
 ['고유 패시브 진화',mk('<path d="M48 10 78 40 68 46 48 27 28 46 18 40Z"/><path d="M48 36 74 62 65 68 48 52 31 68 22 62Z" fill-opacity=".8"/><path d="M48 61 69 82 61 88 48 76 35 88 27 82Z" fill-opacity=".6"/>')],
 ['은실의 분기',mk(thread('M10 48H34C50 48 52 20 86 16M34 48C52 48 56 46 88 48M34 48C50 48 52 76 86 80',5)+'<circle cx="34" cy="48" r="7"/>')],
 ['십자 은선',mk(thread('M48 8V88M8 48H88',5)+thread('M38 14V82M58 14V82M14 38H82M14 58H82',2))],
 ['은화 개화',mk(petals(5,'M48 44C34 34 36 14 48 8 60 14 62 34 48 44Z')+'<circle cx="48" cy="48" r="6" fill="'+RED+'"/>')],
 ['분기 프랙털',mk(thread('M48 90V56',7)+thread('M48 56 26 34M48 56 70 34',5)+thread('M26 34 10 28M26 34 28 12M70 34 86 28M70 34 68 12',3.6)+thread('M28 20 20 8M29 18 40 8M68 20 76 8M67 18 56 8M17 31 8 18M17 31 8 40M79 31 88 18M79 31 88 40',2.4))],
 ['발톱 세선',mk([[0,0],[21,4],[42,0]].map(([x,y])=>`<path d="M${36+x} ${10+y}C${24+x} ${26+y} ${16+x} ${52+y} ${12+x} ${84+y} ${6+x} ${54+y} ${14+x} ${24+y} ${36+x} ${10+y}Z"/>`).join(''),RED)],
 ['바람베기',mk(thread('M8 36H60C76 36 76 14 62 14 53 14 51 24 58 27',6)+thread('M8 50H78C92 50 91 72 78 71 71 70 71 62 76 60',6)+thread('M18 64H48C60 64 60 82 48 82 41 82 41 75 45 73',6))],
 ['일도양단',mk('<path d="M66 14A38 38 0 0 0 22 70ZM74 20 28 78A38 38 0 0 0 74 20Z"/><path d="M90 4 10 92 6 90Z" fill="'+RED+'"/>')]];
// 저장 칸: 'STORY'와 기기 언어대로 나오는 날짜를 우리말로 보여 준다(원래 글은 간직했다가 끄면 돌려놓는다)
const LAYER={STORY:'이야기',DREAM:'사몽'},pad=n=>String(n).padStart(2,'0');
function when(t){let m=/^(\d{4})\. ?(\d+)\. ?(\d+)\. ?(오전|오후) (\d+):(\d+)/.exec(t);if(m)return `${m[1]}년 ${m[2]}월 ${m[3]}일 ${m[4]} ${m[5]}:${m[6]}`;const d=new Date(t);if(!/\d{4}/.test(t)||isNaN(d))return t;const h=d.getHours();return `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 ${h<12?'오전':'오후'} ${h%12||12}:${pad(d.getMinutes())}`;}
function slots(q){for(const p of q.querySelectorAll('p')){if(p.dataset.r2293t!==undefined||p.children.length)continue;const t=p.textContent;if(!/^[A-Z]+ · .* · Lv\.\d+ · /.test(t))continue;const a=t.split(' · '),n=a.length-1;a[0]=LAYER[a[0]]||a[0];if(!/이전 버전/.test(a[n]))a[n]=when(a[n]);p.dataset.r2293t=t;p.textContent=a.join(' · ');}}
const WORK={menu,settings,region,over,pick,upgrades,slots};
function strip(q){q.querySelector('.r2293N')?.classList.replace('r2293N','eyebrow');for(const e of q.querySelectorAll('.r2293Art,.r2293Rail,.r2293Res,.r2293Em'))e.remove();for(const s of q.querySelectorAll('.r2293Dev'))s.replaceWith(...s.childNodes);for(const i of q.querySelectorAll('[data-r2293s]')){i.setAttribute('src',i.dataset.r2293s);delete i.dataset.r2293s;i.style.removeProperty('object-view-box');}for(const p of q.querySelectorAll('[data-r2293t]')){p.textContent=p.dataset.r2293t;delete p.dataset.r2293t;}for(const c of [...q.classList])if(c==='r2293P'||/^(k-|x-(solo|small|down|more)$)/.test(c))q.classList.remove(c);q.style.removeProperty('--r2293map');if(q.dataset.r2293d!==undefined){q.style.display='';delete q.dataset.r2293d;}}
const live=()=>on&&D.documentElement.classList.contains('r1086Hanji');
let busy=false,late=0,seen=null;
function dress(){if(busy)return;const q=$('panel');if(!q)return;busy=true;try{D.documentElement.classList.toggle('r2293',on);
 if(!live()||skip(q)){if(q.classList.contains('r2293P'))strip(q);return;}
 const k=kindOf(q),c=q.classList;if(!c.contains('k-'+k)){strip(q);c.add('r2293P','k-'+k);stats.dressed++;}
 if(k==='world'){if(q.dataset.r2293d===undefined){q.dataset.r2293d='1';q.style.display='flex';}}
 const back=q.querySelector('#r176Nav [data-r176="back"]');c.toggle('x-solo',!!back&&/닫기/.test(back.textContent));
 if(k==='diff'&&!q.style.getPropertyValue('--r2293map')){const m=g(()=>regionById.dist00.map,'');if(m)q.style.setProperty('--r2293map',`url("${new URL(m,location.href).href}")`);}
 WORK[k]?.(q);if(k==='etc'&&$('slotConfirmR73'))slots(q);
 if(k==='etc'){const long=q.textContent.length>420||q.querySelectorAll('button').length>8||q.querySelector('.cards,table,canvas');c.toggle('x-small',!long);}
 if(q.firstElementChild!==seen){seen=q.firstElementChild;g(()=>window.__STORYWORLD_UI_HANJI_R1086__.scan());}/* 새 창이면 그리기 전에 글자색 보정(R1086)을 바로 한 번 — 잇달아 열면 0.16초 밀려 어두운 칸 글씨가 안 읽혔다 */
 down(q);requestAnimationFrame(()=>down(q));clearTimeout(late);late=setTimeout(()=>down(q),350);}catch(e){fail(e);}finally{busy=false;}}
function down(q){if(!q.classList.contains('r2293P'))return;const v=q.scrollTop>6;if(q.classList.contains('x-down')!==v)q.classList.toggle('x-down',v);const m=q.scrollHeight-q.clientHeight-q.scrollTop>6;if(q.classList.contains('x-more')!==m)q.classList.toggle('x-more',m);}
function sheet(){if($('uiCraftR2293'))return;const s=D.createElement('style');s.id='uiCraftR2293';s.textContent=css();(D.head||D.documentElement).append(s);}
function arm(){const q=$('panel');if(!q)return false;sheet();dress();
 new MutationObserver(dress).observe(q,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});new MutationObserver(dress).observe(D.documentElement,{attributes:true,attributeFilter:['class']});
 q.addEventListener('scroll',()=>{if(!q.classList.contains('r2293P'))return;down(q);spy(q);},{passive:true});
 // 글꼴을 미리 읽어 첫 창에서 글씨가 바뀌어 보이지 않게
 const pre=()=>{try{D.fonts?.load?.('40px SWCraft','설정').catch(()=>{});for(const f of ['edge','hanji','stroke','seal'])new Image().src=A+f+'.webp';}catch(e){fail(e);}};if(on)(window.requestIdleCallback||setTimeout)(pre,{timeout:4000});return true;}
if(!arm())D.addEventListener('DOMContentLoaded',arm);
window.__STORYWORLD_UI_CRAFT_R2293__=Object.freeze({revision:REV,kindOf,set(v){on=!!v;try{on?localStorage.removeItem(KEY):localStorage.setItem(KEY,'off');}catch(_){}dress();return on;},inspect:()=>({revision:REV,on,live:live(),kind:$('panel')?kindOf($('panel')):'',dressed:stats.dressed,errors:stats.errors,last})});
})();
