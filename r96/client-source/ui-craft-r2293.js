// R2293 — 창 완성도. 사용자 2026-12-25 "ui도 aaa급으로".
//  · 한지 창(R1086)을 그대로 두고 만듦새를 올린다: 손으로 뜯은 닥종이 가장자리, 이어 붙는 종이 결, 붓글씨 제목, 명조 본문, 마른 붓 자국 단추, 스위치 모양 켜고 끄기.
//  · 창마다: 메뉴(지금 영웅 그림 + 큰 붓글씨 목록) · 설정(왼쪽 갈래 바로 가기) · 지도(제목 먼저, 지역 그림 카드) · 강화(먹 원판 위 기술 그림) · 장비 · 저장 · 지역 정보(개발용 글 감춤).
//  · 무한생존 난이도 창만 어두운 붓글씨 — 바로 앞(첫 화면)과 뒤(영웅 선택)가 모두 어두운 붓글씨(사용자 2026-12-24 선택)라 한 흐름으로 잇는다.
//  · 건드리지 않는 창: 첫 화면·불러오기·이야기 난이도(R2066), 영웅 선택(R1770), 서사 창(R2068). 단추·입력·동작·글은 하나도 없애지 않고 새 단축키도 없다.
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
const LOW='@media (max-height:520px)',NAR='@media (max-width:760px)';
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
${P} #r115Book .r115row img{filter:brightness(1.28)}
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
@media (min-height:521px) and (min-width:901px){${K('upgrades')}.x-solo #r176Nav~h2{padding-left:27px!important}${K('menu')} .r339Menu{padding-bottom:14px}}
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
${K('journal')} .cards{gap:14px!important}
${K('journal')} .card strong{font-size:16px!important}
${P} .keygrid{gap:0 24px!important;font-size:15px!important}
${P} .keygrid>*{padding:8px 0!important;border-bottom:1px solid #8a7c6840}
/* ── 무한생존: 강화 고르기 ── */
${K('pick')}{min-height:0;width:min(1080px,calc(100vw - 72px))!important;padding:0 10px 12px!important;border-image:none!important;background:none!important;color:#e9dfc8!important}
${K('pick')} h2{font-size:52px!important;text-align:center;padding:14px 46px 6px!important;color:${LIGHT}!important}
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
${K('diff')} .r600Diff{--c:#c9b98f;position:relative;min-height:250px!important;padding:26px 20px 22px!important;gap:12px!important;justify-content:flex-start;color:#e9dfc8!important;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 15%,#15110f),#100d0c 62%)!important;border:0!important;border-top:3px solid var(--c)!important;border-radius:0!important;clip-path:polygon(0 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%);transition:background .16s,transform .16s!important}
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
${NAR.replace(')',') and (max-height:520px)')}{${K('settings')} .r1021-row{grid-template-columns:1fr!important}}
@media (min-height:900px) and (min-width:1500px){${P}{zoom:1.22;max-height:calc((100vh - 64px)/1.22)!important}}
@media (min-height:1300px) and (min-width:2200px){${P}{zoom:1.62;max-height:calc((100vh - 64px)/1.62)!important}}
@media (prefers-reduced-motion:reduce){${P} *,${P} h2::before{transition:none!important}}
`;
// ── 창 알아보기 ──
const KINDS=[['menu','.r339Menu,#menuClose'],['settings','#settingsClose'],['world','.worldgrid'],['upgrades','#r115Book,#r62PassiveClose'],['gear','.r1032cards'],['passive','.r1032pl'],['diff','.r600Diffs'],['pick','.r600Cards'],['place','#r720Panel'],['slots','[data-slot-load]'],['region','#regionMap'],['journal','#journalClose'],['help','#helpClose']];
const SKIP=['r2066m','r2066B','r2066T','r2066D','r2066L','r1770','r255-doc'];
function skip(q){return SKIP.some(c=>q.classList.contains(c))||[...q.classList].some(c=>/^r2066/.test(c))||!!q.querySelector('#campaignNew54,.r600Heroes,.storyText,.x-bg,#loadFill,#reviveHome');}
const kindOf=q=>{for(const[k,s]of KINDS)if(q.querySelector(s))return k;return q.querySelector('#r600Again')?'over':'etc';};
const el=(t,c,x)=>{const e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const g=(f,d)=>{try{const v=f();return v==null?d:v;}catch(_){return d;}};
// ── 창마다 덧붙이는 것(없던 것만 하나씩, 있던 것은 옮기거나 지우지 않는다) ──
const heroId=()=>g(()=>player.hero||player.id||player.kind,'')||g(()=>progress.hero,'');
const ORB='./assets/r600/dots/sv-core-02.webp';/* 정화 구슬 시트(256×320 여덟 칸)의 첫 칸 */
function menu(q){if(q.querySelector('.r2293Art'))return;const G=window.__STORYWORLD_HERO_GATE_R1770__,id=heroId(),a=el('div','r2293Art');a.setAttribute('aria-hidden','true');
 const pic=el('div','g'),src=g(()=>G.art(id),'')||`./assets/r1770/art-${id||'hwando'}.webp`;pic.style.backgroundImage=`url("${src}")`;a.append(pic);
 const t=el('div','t'),name=g(()=>($('heroName').textContent||'').split('·')[0].trim(),''),lv=g(()=>player.level||progress.level,0),where=g(()=>regionById[room.id].title,'');
 t.append(el('b','',name||'합일몽세'));const l=[lv?'레벨 '+lv:'',where].filter(Boolean).join(' · ');if(l)t.append(el('span','',l));a.append(t);q.prepend(a);/* 뒤에 붙이면 R339 가 '추가 도구' 묶음으로 옮긴다 */}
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
function pick(q){for(const c of q.querySelectorAll('.r600Card')){if(c.querySelector('.r2293Em'))continue;const e=el('i','r2293Em'),n=c.querySelector('b')?.textContent||'',core=c.classList.contains('core');e.setAttribute('aria-hidden','true');
 const k=core?CORE.find(x=>n.includes(x[0]))?.[1]:c.dataset.kind==='mend'?'petal':g(()=>UPGRADES.find(u=>u.name===n||n.includes(u.name)).icon,''),im=ICON[k]?ICON[k]+'.webp':'';
 if(im)e.style.setProperty('--sz',size(im));if(/auras/.test(im)&&!core)e.style.filter='brightness(1.5)';
 if(core){e.style.setProperty('--im',abs(ORB));if(im)e.style.setProperty('--fx',abs(im));}else{const f=im||g(()=>window.__STORYWORLD_HERO_GATE_R1770__.face(heroId()||'hwando'),'');if(f)e.style.setProperty('--im',abs(f));}c.prepend(e);}}
// 성장: Q·W·E·R 줄의 그림을 전투 화면 기술 칸과 같은 그림으로(모두 비슷한 고리라 구별이 안 됐다)
const SKILL={Q:'specialBtn',W:'story-wer-w',E:'story-wer-e',R:'story-wer-r'};
function upgrades(q){for(const r of q.querySelectorAll('.r115row')){const i=r.querySelector('img'),k=/^\s*([QWER]) · /.exec(r.querySelector('.nm')?.textContent||'')?.[1];if(!i||!k||i.dataset.r2293s)continue;const s=$(SKILL[k])?.querySelector('img')?.getAttribute('src');if(!s)continue;i.dataset.r2293s=i.getAttribute('src');i.setAttribute('src',s);}}
// 저장 칸: 'STORY'와 기기 언어대로 나오는 날짜를 우리말로 보여 준다(원래 글은 간직했다가 끄면 돌려놓는다)
const LAYER={STORY:'이야기',DREAM:'사몽'},pad=n=>String(n).padStart(2,'0');
function when(t){let m=/^(\d{4})\. ?(\d+)\. ?(\d+)\. ?(오전|오후) (\d+):(\d+)/.exec(t);if(m)return `${m[1]}년 ${m[2]}월 ${m[3]}일 ${m[4]} ${m[5]}:${m[6]}`;const d=new Date(t);if(!/\d{4}/.test(t)||isNaN(d))return t;const h=d.getHours();return `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 ${h<12?'오전':'오후'} ${h%12||12}:${pad(d.getMinutes())}`;}
function slots(q){for(const p of q.querySelectorAll('p')){if(p.dataset.r2293t!==undefined||p.children.length)continue;const t=p.textContent;if(!/^[A-Z]+ · .* · Lv\.\d+ · /.test(t))continue;const a=t.split(' · '),n=a.length-1;a[0]=LAYER[a[0]]||a[0];if(!/이전 버전/.test(a[n]))a[n]=when(a[n]);p.dataset.r2293t=t;p.textContent=a.join(' · ');}}
const WORK={menu,settings,region,over,pick,upgrades,slots};
function strip(q){for(const e of q.querySelectorAll('.r2293Art,.r2293Rail,.r2293Res,.r2293Em'))e.remove();for(const s of q.querySelectorAll('.r2293Dev'))s.replaceWith(...s.childNodes);for(const i of q.querySelectorAll('[data-r2293s]')){i.setAttribute('src',i.dataset.r2293s);delete i.dataset.r2293s;}for(const p of q.querySelectorAll('[data-r2293t]')){p.textContent=p.dataset.r2293t;delete p.dataset.r2293t;}for(const c of [...q.classList])if(c==='r2293P'||/^(k-|x-(solo|small|down|more)$)/.test(c))q.classList.remove(c);q.style.removeProperty('--r2293map');if(q.dataset.r2293d!==undefined){q.style.display='';delete q.dataset.r2293d;}}
const live=()=>on&&D.documentElement.classList.contains('r1086Hanji');
let busy=false,late=0;
function dress(){if(busy)return;const q=$('panel');if(!q)return;busy=true;try{D.documentElement.classList.toggle('r2293',on);
 if(!live()||skip(q)){if(q.classList.contains('r2293P'))strip(q);return;}
 const k=kindOf(q),c=q.classList;if(!c.contains('k-'+k)){strip(q);c.add('r2293P','k-'+k);stats.dressed++;}
 if(k==='world'){if(q.dataset.r2293d===undefined){q.dataset.r2293d='1';q.style.display='flex';}}
 const back=q.querySelector('#r176Nav [data-r176="back"]');c.toggle('x-solo',!!back&&/닫기/.test(back.textContent));
 if(k==='diff'&&!q.style.getPropertyValue('--r2293map')){const m=g(()=>regionById.dist00.map,'');if(m)q.style.setProperty('--r2293map',`url("${new URL(m,location.href).href}")`);}
 WORK[k]?.(q);if(k==='etc'&&$('slotConfirmR73'))slots(q);
 if(k==='etc'){const long=q.textContent.length>420||q.querySelectorAll('button').length>8||q.querySelector('.cards,table,canvas');c.toggle('x-small',!long);}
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
