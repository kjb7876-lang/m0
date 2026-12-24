// R2068 — 서사 창(보스 문 앞·출구·조사) 한 장의 한지로. 사용자 2026-12-24 "첫30분초고품질작업까지".
//  예전: 장면 그림이 위아래가 잘린 가는 띠였고, 글은 종이 안의 또 다른 상자에 갇혀 넘쳤고, 단추 넷이 두 줄로 흩어졌다.
//  ① 장면 그림을 종이 머리에 가득 깔고 아래로 갈수록 종이에 스미게 한다. 제목은 그 스민 자리에 놓는다. 가로 휴대폰은 그림을 오른쪽에 세운다.
//  ② 글은 종이에 바로 쓴다(나눔명조). 진료기록·기억 조각·보고서·쪽지(R177 분류)는 꼬리표와 왼쪽 가는 줄의 색으로 구별한다.
//  ③ 자주 쓰는 '계속'·'건너뛰기'만 단추로, '음성 끄기'·'텍스트 항상 끄기'는 왼쪽 작은 글씨로. 네 가지 모두 한 줄에 그대로 있다.
//  ④ 글이 넘칠 때만 아래가 흐려지고 ▼ 표시가 뜬다. 끝까지 내리면 사라진다.
//  글·음성·진행·기록은 건드리지 않는다. 기억 책(journal:)과 함께하기는 예전 창 그대로(R255 가 쪽지 모양을 입힌 창에만 걸린다).
//  끄기: localStorage 'storyworld.r2068.note'='off'. 점검: __STORYWORLD_STORY_NOTE_R2068__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_STORY_NOTE_R2068__)return;
const REV='R2068-story-note-1',KEY='storyworld.r2068.note',D=document,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const stats={shown:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,160);};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const TONE=Object.freeze({shard:'#8e2430',chart:'#3f6275',report:'#5f5747',note:'#8a6238'}),SERIF='"Nanum Myeongjo","SWFace","Noto Serif KR",AppleMyungjo,Batang,serif';
const P='html.r2068 body #modal.r255 #panel.r255-doc',WIDE='@media (min-width:640px){',LOW='@media (max-height:560px) and (min-width:640px){';
const rows=[
 [P,`width:min(620px,94vw)!important;box-sizing:border-box;overflow:hidden!important;padding:0 30px 14px!important;display:flex;flex-direction:column;animation:r2068in .42s cubic-bezier(.2,.8,.2,1) both`],
 [P+'>.eyebrow','display:none!important'],
 [P+'>h2',`position:relative;z-index:2;flex:none;margin:0 0 2px!important;padding:0!important;font:700 25px/1.35 ${SERIF}!important;letter-spacing:.01em;color:#1b1510!important;background:none!important`],
 [P+'.r1092-pin>h2','margin-top:128px!important'],[P+':not(.r1092-pin)>h2','margin-top:22px!important'],
 [P+' .storyLayout',`flex:0 1 auto;min-height:0;display:flex!important;flex-direction:column`],
 [P+' .storyLayout>div:not(.storyArt)','flex:0 1 auto;min-height:0;display:grid!important;grid-template:auto minmax(0,1fr) auto/max-content minmax(0,1fr);column-gap:10px;align-items:center'],
 [P+' .storyLayout .small.muted',`grid-area:1/2;margin:0!important;font:400 13px/1.5 ${SERIF}!important;color:#5a4c3b!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis`],
 [P+' :is(.r177Tag,.r255Tag)',`grid-area:1/1;margin:0!important;padding:1px 9px 2px!important;border:0!important;border-radius:1px!important;background:var(--x2068t)!important;color:#fbf3e0!important;font:700 12.5px/1.6 ${SERIF}!important;letter-spacing:.06em;box-shadow:none!important`],
 [P+' .r1092Pin',`display:block!important;position:absolute;z-index:1;left:0;right:0;top:0;height:178px;margin:0!important;border:0!important;box-shadow:none!important;background:none!important;-webkit-mask-image:linear-gradient(180deg,#000 46%,transparent 96%);mask-image:linear-gradient(180deg,#000 46%,transparent 96%)`],
 [P+' .r1092Pin img','width:100%;height:100%;object-fit:cover;object-position:50% 42%;opacity:1!important;-webkit-mask-image:none!important;mask-image:none!important;animation:r2068pan 14s ease-out both'],
 [P+' .storyText',`grid-area:2/1/3/3;align-self:stretch;max-height:none!important;min-height:0!important;overflow:auto!important;margin:10px 0 0!important;padding:2px 12px 2px 18px!important;border:0!important;border-left:2px solid var(--x2068t)!important;border-radius:0!important;box-shadow:none!important;background:none!important;color:#1d1611!important;font:400 16.5px/1.86 ${SERIF}!important;word-break:keep-all;overflow-wrap:anywhere;scrollbar-width:thin;scrollbar-color:#a8957a transparent;-webkit-mask-image:none!important;mask-image:none!important`],
 [P+' .storyText *','color:inherit!important;font-family:inherit!important'],
 [P+'.x2068more .storyText','-webkit-mask-image:linear-gradient(180deg,#000 calc(100% - 46px),transparent)!important;mask-image:linear-gradient(180deg,#000 calc(100% - 46px),transparent)!important'],
 [P+' .x2068cue',`grid-area:2/1/3/3;align-self:end;justify-self:center;z-index:2;font:700 13px/1 ${SERIF};color:var(--x2068t);opacity:0;pointer-events:none;transition:opacity .2s`],
 [P+'.x2068more .x2068cue','opacity:1;animation:r2068cue 1.5s ease-in-out infinite'],
 [P+' .r122Pager',`grid-area:1/1/2/3;justify-self:end;z-index:2;margin:-8px 0!important;gap:2px;font:400 13px/1 ${SERIF};color:#5a4c3b!important`],
 [P+' .r122Pager button',`min-height:0;padding:7px 8px!important;border:0!important;background:none!important;box-shadow:none!important;color:#5a4c3b!important;font:400 13px/1 ${SERIF}!important`],
 [P+' .r122Pager .r122Count','min-width:44px;color:#5a4c3b!important'],
 [P+' .storyFoot',`grid-area:3/1/4/3;position:static!important;display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:8px;margin:12px 0 0!important;padding:10px 0 0!important;background:none!important;border:0!important;border-top:1px solid #1b151033!important;box-shadow:none!important`],
 [P+' .storyFoot button',`font-family:${SERIF}!important;white-space:nowrap;margin:0!important;flex:none`],
 [P+' .storyFoot :is(.r1223btn,#r1037Off)','order:1;min-height:34px;min-width:0;padding:4px 6px!important;border:0!important;background:none!important;box-shadow:none!important;color:#5a4c3b!important;font-size:13px!important;font-weight:400!important;opacity:1;text-decoration:underline;text-decoration-color:#5a4c3b66;text-underline-offset:4px'],
 [P+' .storyFoot #r1037Off','order:2;margin-right:auto!important'],[P+' .storyFoot #r365Skip','order:3;min-height:40px;padding:6px 16px!important;font-size:15px!important'],
 [P+' .storyFoot #storyNext','order:4;min-height:40px;min-width:128px;padding:6px 22px!important;font-size:16px!important;font-weight:700'],
 [P+' .storyFoot button:focus-visible','outline:2px solid #8e2430!important;outline-offset:2px']
].map(([s,d])=>s+'{'+d+'}').join('\n');
/* 장면 그림(R1092)은 세로로 긴 한 장(600×950)이다 → 가로가 넉넉하면 종이 오른쪽에 통째로 세운다 */
const wide=[
 [P,'width:min(860px,calc(100vw - 48px))!important;min-height:min(430px,58vh)'],
 [P+'>h2,'+P+'.r1092-pin>h2','margin:20px 0 4px!important'],
 [P+' .storyLayout','flex:1 1 auto'],[P+' .storyLayout>div:not(.storyArt)','flex:1 1 auto'],
 [P+' .r1092Pin','left:auto;width:36%;height:100%;-webkit-mask-image:linear-gradient(270deg,#000 62%,transparent);mask-image:linear-gradient(270deg,#000 62%,transparent)'],
 [P+' .r1092Pin img','object-position:50% 50%'],
 [P+'.r1092-pin :is(.storyText,.x2068cue,.r122Pager,.storyFoot)','margin-right:calc(33% - 6px)!important']
].map(([s,d])=>s+'{'+d+'}').join('\n');
const low=[
 [P,'width:min(730px,calc(100vw - 116px))!important;min-height:0;padding:0 18px 8px!important;max-height:calc(100vh - 40px)!important'],
 [P+'>h2,'+P+'.r1092-pin>h2','margin:12px 0 0!important;font-size:20px!important'],
 [P+' .r1092Pin','width:30%'],[P+'.r1092-pin :is(.storyText,.x2068cue,.r122Pager,.storyFoot)','margin-right:calc(26% - 4px)!important'],
 [P+' .storyText','margin-top:6px!important;font-size:15px!important;line-height:1.72!important'],
 [P+' .storyFoot','margin-top:6px!important;padding-top:6px!important;gap:2px'],[P+' .storyFoot button,'+P+' .r122Pager button','min-height:44px!important'],[P+' .storyFoot #storyNext','min-width:112px;padding:6px 14px!important'],[P+' .storyFoot #r365Skip','margin-right:6px!important;padding:6px 12px!important']
].map(([s,d])=>s+'{'+d+'}').join('\n');
const CSS=rows+'\n'+Object.entries(TONE).map(([k,c])=>P+'.f-'+k+'{--x2068t:'+c+'}').join('')+'\n'+WIDE+wide+'}\n'+LOW+low+'}\n'
 +'@keyframes r2068in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes r2068pan{from{transform:scale(1.07)}to{transform:none}}@keyframes r2068cue{50%{transform:translateY(4px)}}\n'
 +'@media (prefers-reduced-motion:reduce){'+P+','+P+' .r1092Pin img,'+P+' .x2068cue{animation:none!important}}';
const UNDER='html.r2068 body:has(#modal.r255:not(.hidden) #panel.r255-doc .storyText) :is(#noticeShelfR63R2>*,#mob3dTipR1780){opacity:0!important;pointer-events:none!important}';/* 휴대폰에서 창 밑으로 안내 글이, 창 옆으로 2D/3D 말풍선이 반쯤 잘려 비쳤다 */
function css(){if($('x2068Css')||!D.head)return;const s=D.createElement('style');s.id='x2068Css';s.textContent=CSS+'\n'+UNDER;D.head.appendChild(s);}
const $=id=>D.getElementById(id);
function more(){const p=$('panel'),t=p&&p.querySelector('.storyText');if(!t)return;p.classList.toggle('x2068more',t.scrollHeight-t.clientHeight-t.scrollTop>6);}
function dress(){D.documentElement.classList.toggle('r2068',on);const p=$('panel');if(!p)return;const doc=on&&p.classList.contains('r255-doc'),t=p.querySelector('.storyText');if(!doc||!t){p.classList.remove('x2068more');return;}css();
 if(!p.querySelector('.x2068cue')){const c=D.createElement('span');c.className='x2068cue';c.textContent='▼';c.setAttribute('aria-hidden','true');t.after(c);t.addEventListener('scroll',more,{passive:true});new MutationObserver(()=>requestAnimationFrame(more)).observe(t,{childList:true,characterData:true,subtree:true});/* 쪽을 넘길 때(R122) */t.tabIndex=0;stats.shown++;}
 requestAnimationFrame(more);setTimeout(more,500);/* 글꼴이 늦게 오면 줄 수가 바뀐다 */}
if(typeof advanceScene==='function'){const base=advanceScene;advanceScene=function(...a){const r=base.apply(this,a);requestAnimationFrame(()=>{try{dress();}catch(e){fail(e);}});return r;};/* 쪽지 모양(R255)·그림(R1092)·단추(R365·R1037)는 이 뒤에 붙는다 → 그리기 직전에 마무리 */for(const k of Object.keys(base))try{advanceScene[k]=base[k];}catch(_){}}
D.documentElement.classList.toggle('r2068',on);css();
addEventListener('resize',()=>{try{more();}catch(e){fail(e);}});
window.__STORYWORLD_STORY_NOTE_R2068__=Object.freeze({revision:REV,KEY,TONE,set(v){on=!!v;G(()=>on?localStorage.removeItem(KEY):localStorage.setItem(KEY,'off'));try{dress();}catch(e){fail(e);}return on;},inspect:()=>({revision:REV,on,stats:{...stats},lastError})});
})();
