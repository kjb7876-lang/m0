// R3570 — 버튼과 창 모양 통일. 사용자 2026-12-28 "응너가 추천한방향대로 수요일오전에 작업해줘"(703번 제안 가운데 '버튼·창 통일').
//  여러 달에 걸쳐 따로 만든 화면들이 저마다 다른 단추를 썼다: 컷신 '건너뛰기' 열한 곳, 쪽지 네 가지, 이야기 창, 오르골, 진단 칸.
//  규칙은 둘뿐이다. ① 종이 위 = R2293 한지 단추  ② 그림·전투 화면 위 = 같은 손 모서리의 어두운 단추. 글씨는 모두 나눔명조, 으뜸은 붓 자국.
//  글·순서·기능·판정은 건드리지 않는다(CSS 만). 창 재질은 ui-craft-r2293, 비스듬한 금빛 단추(첫 화면·난이도·영웅 고르기)는 그대로.
//  끄기: localStorage 'storyworld.r3570.shape'='off'. 점검: __STORYWORLD_UI_ONE_SHAPE_R3570__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_UI_ONE_SHAPE_R3570__)return;
const REV='R3570-one-shape-1',KEY='storyworld.r3570.shape',D=document,A='./assets/r2293/';
const T=Object.freeze({ink:'#1e1a18',ink2:'#3a322c',mute:'#544a41',line:'#8a7c68',paper:'#e2d6bb',light:'#f1e8d3',seal:'#a83224',
 hand:'3px 5px 3px 6px/5px 3px 6px 3px',serif:'"Nanum Myeongjo","Noto Serif KR",AppleMyungjo,Batang,serif',brush:'"SWCraft","Nanum Myeongjo",Batang,serif'});
// 그림 위에 뜨는 화면들: 새 컷신을 만들면 여기에 한 줄(검사 qa/r3570/cpu.cjs 가 빠진 것을 잡는다)
const CINE=Object.freeze(['r309','r309v','introR140','r317Cinema','r368v','r369v','r372v','r568','r617v','r880']);
const H='html.r3570:not(#_1):not(#_2):not(#_3):not(#_4) ',IMP=d=>d.replace(/;/g,'!important;')+'!important',R=(s,d)=>H+s.split(/,(?![^(]*\))/).join(','+H)+'{'+IMP(d)+'}';
const TOUCH='@media (pointer:coarse){',NARROW='@media (max-width:639px){';
const paperBtn=`font:700 14.5px/1.35 ${T.serif};letter-spacing:0;color:${T.ink};-webkit-text-fill-color:currentColor;background:#f3ead53d;border:1px solid ${T.line};border-radius:${T.hand};box-shadow:none;text-shadow:none;opacity:1;filter:none`;
const darkBtn=`font:700 14.5px/1.35 ${T.serif};letter-spacing:0;color:#eadfc8;-webkit-text-fill-color:currentColor;background:#0d0b0ed1;border:1px solid #b39a6c8c;border-radius:${T.hand};box-shadow:none;text-shadow:none;opacity:1;filter:none`;
const url=f=>`url("${new URL(A+f,location.href).href}")`;
const cine=s=>CINE.map(i=>'#'+i+' '+s).join(','),DOC='#r177Doc',FT='#panel:is(.r255-doc,.r2293P) .storyFoot',NOTE='#r169Note,#r162Note';
const TONE={shard:'#8e2430',chart:'#3f6275',report:'#5f5747',note:'#8a6238'};/* 이야기 창(R2068)과 같은 색 */
const css=()=>[
 // ── 그림 위의 단추 ──
 R(cine('button'),darkBtn+';min-height:36px;padding:7px 15px'),
 R(cine('button:hover')+','+cine('button:focus-visible'),'color:#fff3d6;border-color:#e0bd78;background:#1b1512e6;outline:none'),
 R('#r183 .skip,#r183 .ttl',`font:700 13.5px/1.4 ${T.serif};color:#eadfc8;opacity:1`),
 TOUCH+R(cine('button'),'min-height:44px')+'}',
 // ── 쪽지: 이야기 창과 같은 한지, 갈래는 왼쪽 줄과 제목 색으로 ──
 R(DOC,`--x:${TONE.note};transform:none;clip-path:none;padding:12px 16px 10px;word-break:keep-all;overflow-wrap:anywhere;color:${T.ink};font:400 15px/1.75 ${T.serif};text-shadow:none;background:linear-gradient(90deg,color-mix(in srgb,var(--x) 14%,#0000),#0000 34px),${url('hanji.webp')} 0 0/520px,${T.paper};border:1px solid ${T.line};border-left:3px solid var(--x);border-radius:${T.hand};box-shadow:0 12px 32px #000b`),
 ...Object.keys(TONE).map(k=>H+DOC+'.'+k+'{--x:'+TONE[k]+'!important}'),
 R(DOC+' .h',`margin:0 0 6px;padding:0;border:0;font:700 14px/1.45 ${T.serif};letter-spacing:.02em;color:color-mix(in srgb,var(--x) 66%,${T.ink});background:none`),
 R(DOC+' p','margin:0 0 8px;color:inherit;font-family:inherit'),
 R(DOC+' .foot',`font:400 13px/1.4 ${T.serif};color:${T.mute};opacity:1`),
 R(DOC+' .foot button',paperBtn+';font-size:13.5px;min-height:30px;min-width:34px;padding:3px 11px;margin:0 0 0 6px'),
 R(DOC+' .foot button:hover',`background:#f7f0dfb8;border-color:${T.ink}`),
 R(DOC+' .foot button:disabled','opacity:.45'),
 R(DOC+' .r1223btn',`float:right;width:auto;min-height:0;height:auto;margin:0 0 4px 10px;padding:1px 0;border:0;background:none;box-shadow:none;font:400 13px/1.45 ${T.serif};color:${T.mute};-webkit-text-fill-color:currentColor;opacity:1;text-decoration:underline;text-decoration-color:#544a4166;text-underline-offset:4px`),
 H+DOC+'.r182pages:not([hidden]):not(.r1251Fold){display:grid!important;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr) auto}',
 R(DOC+'.r182pages>.r1223btn','grid-area:1/2;justify-self:end;align-self:start'),R(DOC+'.r182pages>.h','grid-area:1/1'),R(DOC+'.r182pages>.pg','grid-area:2/1/3/3;min-height:0'),R(DOC+'.r182pages>.foot','grid-area:3/1/4/3'),
 R(DOC+'.r1251Fold','padding:6px 16px'),R(DOC+'.r1251Fold .r1223btn','display:none'),
 TOUCH+R(DOC+' .foot button','min-height:44px;min-width:44px;padding:4px 13px')+R(DOC+' .r1223btn','min-height:44px;margin-top:-11px;margin-bottom:-8px')+'}',
 // 옛 쪽지 둘(지역 쪽지·사몽 단서)도 같은 종이
 R(NOTE,`transform:none;color:${T.ink};font:400 15px/1.75 ${T.serif};background:${url('hanji.webp')} 0 0/520px,${T.paper};border:1px solid ${T.line};border-left:3px solid ${TONE.note};border-radius:${T.hand};box-shadow:0 12px 32px #000b`),
 R('#r169Note b,#r162Note b',`font:700 14px/1.45 ${T.serif};letter-spacing:.02em;color:#664a2d`),R('#r169Note :is(small,i),#r162Note :is(small,i)',`font:400 13px/1.45 ${T.serif};color:${T.mute}`),
 // ── 이야기 창: 제목 붓글씨, '계속'은 붓 자국, 나머지는 종이 단추 ──
 R('#panel.r255-doc',`background:${url('hanji.webp')} 0 0/520px,${T.paper};border:1px solid ${T.line};border-radius:${T.hand}`),
 R('#panel.r255-doc>h2',`font:400 33px/1.2 ${T.brush};letter-spacing:.01em`),
 H+'#panel.r255-doc>h2::after{content:""!important;display:inline-block;width:22px;height:22px;margin:0 0 0 10px!important;padding:0!important;vertical-align:.1em!important;background:'+url('seal.webp')+' center/contain no-repeat!important}',
 R('#panel.r255-doc>:is(.r177Tag,.r255Tag)','align-self:flex-start;margin-top:14px'),
 R(FT+' #r365Skip',paperBtn+';font-size:15px'),R(FT+' #r365Skip:hover',`background:#f7f0dfb8;border-color:${T.ink}`),
 R(FT+' #storyNext',`font:400 25px/1.2 ${T.brush};min-height:50px;min-width:150px;padding:6px 52px 9px 32px;color:${T.light};-webkit-text-fill-color:currentColor;background:${url('stroke.webp')} center/100% 100% no-repeat;border:1px solid #0000;border-radius:0;box-shadow:none`),
 R(FT+' #storyNext:hover','color:#fff7e4'),
 R(FT+' :is(.r1223btn,#r1037Off)',`color:${T.mute};-webkit-text-fill-color:currentColor`),
 // 세로 휴대폰: 단추 넷이 한 줄에 들어가지 않아 '계속'이 종이 밖으로 밀려났다. 글씨 둘은 위 줄, 단추 둘은 아래 줄을 가득
 NARROW+R(FT,'flex-wrap:wrap;gap:2px 10px')+R(FT+' :is(.r1223btn,#r1037Off)','min-height:44px')+R(FT+' #r1037Off','margin-right:0;margin-left:auto')+R(FT+' #r365Skip','flex:1 1 34%;min-height:46px')+R(FT+' #storyNext','flex:1 1 52%;min-width:0;font-size:22px;padding:6px 34px 9px 14px')+'}',
 '@media (max-height:560px) and (min-width:640px){'+R('#panel.r255-doc>h2','font-size:25px')+R(FT+' #storyNext','font-size:21px;min-height:44px;min-width:124px;padding:4px 26px 6px 18px')+'}',
 NARROW+R('#r880 .chap','top:60px')+'}',/* 단추 둘이 왼쪽 위 장면 이름을 덮었다 */
 // ── 오르골 ──
 R('#r378Orgel',`color:${T.ink};font:400 14.5px/1.5 ${T.serif};background:${url('hanji.webp')} 0 0/520px,${T.paper};border:1px solid ${T.line};outline:0;border-radius:${T.hand};box-shadow:0 12px 32px #000b`),
 R('#r378Orgel h4',`font:400 27px/1.15 ${T.brush};letter-spacing:.01em;color:${T.ink}`),R('#r378Orgel :is(.line,.msg,li small)',`font-style:normal;font-size:13px;color:${T.mute}`),
 R('#r378Orgel .now',`background:#f3ead552;border-left:3px solid ${T.seal}`),R('#r378Orgel li','font-size:13.5px'),R('#r378Orgel li.on','background:#3a322c1f'),
 R('#r378Orgel button',paperBtn+';min-height:36px;min-width:44px;padding:4px 10px'),R('#r378Orgel button:hover',`background:#f7f0dfb8;border-color:${T.ink}`),TOUCH+R('#r378Orgel button','min-height:44px')+R('#r378Orgel li','padding:11px 6px')+'}',
 // ── 창 안의 남은 어긋남 ──
 // 기억 다시 읽기(책에서 여는 이야기): 종이 안의 종이 상자를 없애고 이야기 창처럼 왼쪽 줄로
 R('#panel.r2293P:is(.r177-note,.r177-chart,.r177-shard,.r177-report) .storyText',`color:${T.ink};font:400 16px/1.8 ${T.serif};background:none;border:0;border-left:2px solid ${TONE.note};border-radius:0;box-shadow:none;padding:2px 10px 2px 16px`),
 R('#panel.r2293P .r177Tag',`font:700 12.5px/1.6 ${T.serif};letter-spacing:.06em;color:#fbf3e0;background:#6c4e2f;border:0;border-radius:1px;padding:1px 9px 2px`),
 ...Object.keys(TONE).map(k=>R('#panel.r2293P.r177-'+k+' .storyText','border-left-color:'+TONE[k])+R('#panel.r2293P.r177-'+k+' .r177Tag',`background:color-mix(in srgb,${TONE[k]} 82%,${T.ink})`)),
 R('#panel.r2293P .storyFoot .r1223btn','min-height:36px;padding:4px 6px;font-size:13px;font-weight:400;background:none;border:0;text-decoration:underline;text-decoration-color:#544a4166;text-underline-offset:4px'),
 R('#panel.r2293P .storyFoot','position:static;margin:14px 0 0;padding:12px 0 0;background:none;border:0;border-top:1px solid #8a7c6873;box-shadow:none'),
 R('#panel.r2293P .readout',`color:${T.ink2};background:#f3ead552;border:1px solid #8a7c6873;border-radius:${T.hand}`),
 R('#panel.r1770>:is(h2,p,.small,.eyebrow)',`font-family:${T.serif}`)
].join('\n');
const G=(f,d)=>{try{return f();}catch(_){return d;}};let on=G(()=>localStorage.getItem(KEY),null)!=='off';
function put(){const r=D.documentElement;if(!r)return;r.classList.toggle('r3570',on);if(!D.getElementById('r3570Css')){const s=D.createElement('style');s.id='r3570Css';s.textContent=css();(D.head||r).appendChild(s);}}
put();
window.__STORYWORLD_UI_ONE_SHAPE_R3570__=Object.freeze({revision:REV,T,CINE,set(v){on=!!v;G(()=>on?localStorage.removeItem(KEY):localStorage.setItem(KEY,'off'));put();return on;},inspect:()=>({revision:REV,on,screens:CINE.length})});
})();
