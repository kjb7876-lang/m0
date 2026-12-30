// R2066 — 처음 만나는 세 화면: 첫 화면 · 불러오는 화면(지역에 들어가는 가림막 포함) · 난이도 창.
// 사용자 2026-12-24 "첫30분초고품질작업까지". 영웅 선택창(R1770)은 화면을 가득 채운 붓글씨 창인데 그 앞뒤 화면은 종이 판과 개발 말이 뒤 그림을 가리고 있었다.
//  · 기존 창의 DOM·단추·동작은 그대로 두고 #panel 에 클래스만 붙여(r2066T 첫 화면 · r2066V 불러오는 화면 · r2066D 난이도) 모습을 바꾼다. 더하는 요소는 모두 x- 로 시작하고 읽어 주기에서 뺀다.
//  · 첫 화면 뒤 그림은 R667 과 같은 장면·움직임을 큰 화면용(1600×900)으로 다시 뽑은 루프(assets/r2066/title-loop.mp4), 단추 자리는 R1015 가 정리한 DOM 그대로 쓴다. 불러오는 그림은 그 지역의 지도 그림(regionById[].map — 어차피 받는 그림이라 새로 받는 것이 없다).
//  · 맨 처음 준비 화면(스크립트를 읽기 전)은 index.html 의 r2066boot 스타일이 같은 자리에 같은 제목을 그려 두어, 메뉴가 뜰 때 제목이 움직이지 않는다.
//  · 가림막(R1138)이 걷힐 때 같은 모습의 한 장(.r2066fade)을 .55초 동안 옅게 하며 치운다(누르기는 막지 않음).
//  끄기: localStorage storyworld.r2066.face = {"title":false,"veil":false,"diff":false}
(()=>{'use strict';
if(window.__STORYWORLD_FIRST_FACE_R2066__)return;
const REV='R2066-first-face-2',KEY='storyworld.r2066.face',ROOT='assets/r2066/',F=Object.freeze;
const G=(f,d=null)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let prefs={title:true,veil:true,diff:true};G(()=>{const s=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in prefs)if(typeof s?.[k]==='boolean')prefs[k]=s[k];});
const stats={title:0,veil:0,diff:0,fades:0,keys:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const $=id=>document.getElementById(id),U=p=>G(()=>urlFor(p),p)||p,touch=()=>G(()=>matchMedia('(pointer:coarse)').matches,false),still=()=>G(()=>matchMedia('(prefers-reduced-motion:reduce)').matches,false);
// ── 글 ──
// 불러오는 동안 보이는 한 줄 도움말. 처음 가는 곳마다 그곳에서 바로 쓸 것 하나씩, 그 밖은 차례로 돈다. [PC, 터치]
const TIP=F({hub:['빛나는 문까지 걸어가면 다음 기억으로 넘어갑니다.'],
 dist00:['적이 공격을 준비하면 S를 눌러 블링크로 빠져나가세요.','적이 공격을 준비하면 블링크 단추로 빠져나가세요.'],
 dist01:['무리에 둘러싸이면 Q 고유기로 길을 여세요.','무리에 둘러싸이면 고유기 단추로 길을 여세요.'],
 dist02:['공격이 닿는 순간 D 공명을 누르면 피해를 막습니다.','공격이 닿는 순간 공명 단추를 누르면 피해를 막습니다.'],
 dist03:['멀리서 쏘는 적부터 잡으면 싸움이 훨씬 편해집니다.']});
const TIPS=F([['보스가 새 동작을 시작하면 한 걸음 물러나 먼저 지켜보세요.'],['낙인이 찍히면 D 공명으로 지울 수 있습니다.','낙인이 찍히면 공명 단추로 지울 수 있습니다.'],['블링크는 공격이 닿기 직전에 쓸수록 값집니다.'],['길을 잃으면 화면의 화살표를 따라가세요.'],['진행은 지역에 들어갈 때마다 저절로 저장됩니다.']]);
const TIER=F({easy:F({line:'이야기를 편하게 따라갑니다',c:'#8fd8c4'}),normal:F({line:'이야기와 긴장이 함께 갑니다',c:'#ffd98a'}),hard:F({line:'한 번의 실수가 무겁습니다',c:'#ff8a74'}),hell:F({line:'온전한 자아만이 버팁니다',c:'#e23a6a'})});
const WAIT='기억을 잇는 중';/* 새로 시작·이어하기를 누른 뒤 지역을 불러오기 전 잠깐 뜨는 창(R54) */
let turn=0;const tipFor=id=>{const t=TIP[id]||TIPS[turn++%TIPS.length];return touch()&&t[1]||t[0];};
// 순수: '제1부 — 마지막 수호자 EGO' → ['제1부','마지막 수호자 EGO']
const part=s=>{const m=String(s||'').split(/\s+[—–-]\s+/);return [m[0]||'',m.slice(1).join(' — ')];};
// 순수: 난이도 카드 글의 % 를 노말을 1 로 둔 비율로
const pct=(s,re)=>{const m=String(s||'').match(re);return m?+m[1]:NaN;},times=(a,b)=>Number.isFinite(a/b)&&b>0?Math.round(a/b*100)/100:null;
// ── 모습 ──
const N=':not(#_a):not(#_b):not(#_c):not(#_d)',T='#panel.r2066T'+N,V='#panel.r2066V'+N,D='#panel.r2066D'+N;
const SERIF='"SWFace","SWGate","Nanum Myeongjo",AppleMyungjo,"Noto Serif KR",serif',INK='"SWInk","SWBrush","Nanum Brush Script","Noto Serif KR",serif';
function sheet(){const r=[],a=(s,d)=>r.push(s+'{'+d.split(';').map(x=>x.endsWith('~')?x.slice(0,-1):x+'!important').join(';')+'}'),at=(q,f)=>{r.push(q+'{');f();r.push('}');};// ~ = 움직임이 바꾸는 값
 const full='position:fixed;inset:0;width:100%;max-width:none;height:100%;min-height:0;max-height:none;margin:0;padding:0;border:0;border-radius:0;outline:0;box-shadow:none;transform:none;overflow:hidden;display:block;isolation:isolate;color:#efe4d0;background-image:none';
 for(const P of [T,V,D]){a(P+'::before,'+P+'::after','display:none');a(P+' *','-webkit-text-fill-color:currentColor');}
 // 첫 화면 ─ 왼쪽에 제목·메뉴, 가운데 오른쪽은 그림의 몫
 a(T,full+';z-index:1;background:linear-gradient(90deg,#040306eb 0,#040306b8 24%,#04030652 46%,#04030600 64%),linear-gradient(0deg,#040306d9 0,#04030600 34%)');
 a('#modal.r2066m','background:#040306;backdrop-filter:none;-webkit-backdrop-filter:none;padding:0;overflow:hidden');
 a('#modal.r2066m>#r667t','background-image:url("'+U(ROOT+'title-poster.jpg')+'");background-position:72% 50%;background-size:cover;transform:none');a('#modal.r2066m>#r667t>video','object-position:72% 50%');a('#modal.r2066m>#r667t::after','background:radial-gradient(90% 90% at 52% 46%,#04030600 30%,#040306a6 100%)');
 a(T+'>.hospitalStart50','position:absolute;left:max(5.4vw,calc(env(safe-area-inset-left) + 18px));top:var(--ty);width:var(--tw);max-width:none;margin:0;padding:0;text-align:left;background:none');
 a('#panel.r2066T,#panel.r2066B','--tw:clamp(300px,33vw,600px);--ty:15vh');
 a(T+' .eyebrow','display:none');
 a(T+' h1','display:block;width:100%;height:auto;aspect-ratio:1400/455;margin:0 0 10px;padding:0;border:0;font-size:0;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;background:var(--sw-logo) 0 50%/contain no-repeat;filter:drop-shadow(0 6px 22px #000c)');a(T+' h1::before,'+T+' h1::after','display:none');
 a(T+' .hospitalLead50','margin:0 0 clamp(14px,3.4vh,34px);padding:0;color:#dccdae;font:700 clamp(13px,1.15vw,18px)/1.5 '+SERIF+';letter-spacing:.09em;text-shadow:0 1px 8px #000');
 a(T+' #specProbeLineR1434,'+T+' .hospitalStart50>p.small','position:absolute;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip-path:inset(50%);border:0');
 const box=T+' .hospitalStartButtons50';
 a(box,'width:max(100%,min(392px,57vw));max-width:88vw;display:flex;flex-flow:row wrap;align-items:center;gap:2px 0;margin:0;padding:0;border:0;background:none');
 a(box+'>button','left:0;margin:0;border:0;border-radius:0;background:none;background-image:none;box-shadow:none;filter:none;color:#d9cdb8;text-align:left;white-space:nowrap;text-shadow:0 1px 8px #000,0 0 2px #000;letter-spacing:.05em;transition:color .16s,background-size .2s,padding .16s');
 a(box+'>button.r1015Main,'+box+'>button.r1015Mode,'+box+'>#campaignResume54','order:3;flex:0 0 100%;display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:14px;margin-left:-18px;min-height:clamp(42px,6.1vh,58px);padding:0 16px 0 18px;font:700 clamp(17px,1.55vw,25px)/1.2 '+SERIF+';background:linear-gradient(90deg,#c9994a4d,#c9994a14 58%,#c9994a00) 0 50%/0 100% no-repeat');
 a(box+'>#campaignNew54','order:2');a(box+'>#campaignContinue54.r1015Lead','order:1');a(box+'>#campaignResume54','order:0');
 a(box+'>button.r1015Mode','color:#c5b8a2;font-size:clamp(15px,1.25vw,20px);min-height:clamp(38px,5.2vh,50px)');
 const sub='font:400 clamp(13px,1.05vw,17px)/1.3 '+SERIF+';color:#cabda4;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0';
 a(box+'>button.r1015Mode::after','content:attr(data-r1015-sub);'+sub);a(box+'>button[data-x-sub]::after','content:attr(data-x-sub);'+sub);
 const lit=box+'>button.r1015Main:not(:disabled):hover,'+box+'>button.r1015Mode:hover,'+box+'>#campaignResume54:hover,'+box+'>button.r1015Main:focus-visible,'+box+'>button.r1015Mode:focus-visible,'+box+'>#campaignResume54:focus-visible';
 a(box+'>button.r1015Lead,'+box+'>#campaignResume54','color:#fff3dc;background-size:100% 100%;box-shadow:inset 3px 0 0 #e2b566');a(box+':has(>#campaignResume54)>button.r1015Lead','background-size:0 100%;box-shadow:none;color:#d9cdb8');
 a(lit,'color:#fff6e4;background-size:100% 100%;padding-left:26px;box-shadow:inset 3px 0 0 #ffd98a;outline:0');
 a(box+'>button:disabled','opacity:1;color:#7d7466;cursor:default');
 a(box+'>.r1015TitleRule','order:4;flex:0 0 78%;height:1px;margin:clamp(6px,1.4vh,14px) 0 clamp(4px,.9vh,9px);background:linear-gradient(90deg,#c9a66a8c,#c9a66a00);border:0');
 a(box+'>button.r1015Link','order:5;flex:0 0 auto;position:relative;left:0;min-height:36px;padding:0 15px 0 0;margin:0;font:700 clamp(13px,1.05vw,17px)/1.2 '+SERIF+';color:#cdc0a7;letter-spacing:.02em;white-space:nowrap;overflow:visible');
 a(box+'>button.r1015Link:hover,'+box+'>button.r1015Link:focus-visible','color:#fff1d2;text-decoration:underline;text-decoration-color:#d9ab5c;text-underline-offset:6px;outline:0');
 const more=T+'>details.r1015TitleMore';
 a(more,'position:absolute;left:calc(max(5.4vw,env(safe-area-inset-left) + 18px) + var(--tw) + clamp(16px,3vw,56px));bottom:max(7vh,calc(env(safe-area-inset-bottom) + 12px));right:auto;top:auto;width:auto;max-width:min(430px,calc(100vw - var(--tw) - 14vw));margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;text-align:left');
 a(more+'>summary','position:absolute;width:1px;height:1px;min-height:0;margin:0;padding:0;overflow:hidden;clip-path:inset(50%);border:0');
 a(more+'[open]','padding:16px 20px 18px;background:#08070af2;box-shadow:inset 0 2px 0 #c9994a,0 0 0 1px #6d604c80,0 18px 60px #000c');a(more+'[open]>p','margin:12px 0 0;padding:0;color:#cabda4;font:700 13.5px/1.7 '+SERIF+';background:none;word-break:keep-all');a(more+'[open]>p:first-of-type','margin-top:0');
 a(more+'[open] #coopTitleActions62','display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-start;margin:16px 0 4px;padding:0;border:0');a(more+' #coopTitleActions62>button','min-height:42px;margin:0;padding:0 16px;border:1px solid #6d604c;border-radius:0;background:#141015;background-image:none;color:#e9dcc4;box-shadow:none;font:700 14px/1.2 '+SERIF);a(more+' #coopTitleActions62>button.primary','background:#5b431a;border-color:#caa05a;color:#fff3dc');
 a('body:has(#panel.r2066V) #r331BgmNote,body:has(#panel.r2066D) #r331BgmNote,body:has(#r1138Curtain) #r331BgmNote,body:has(.r2066fade) #r331BgmNote,body:has(#panel.r2066V) #r1141Narr,body:has(#panel.r2066D) #r1141Narr,body:has(#r1138Curtain) #r1141Narr,body:has(.r2066fade) #r1141Narr','visibility:hidden');
 a('body:has(#modal.r2066m) #r331BgmNote','left:auto;right:max(2.6vw,calc(env(safe-area-inset-right) + 14px));top:max(2.6vh,calc(env(safe-area-inset-top) + 10px));transform:none;max-width:min(44vw,560px);padding:0;border:0;background:none;box-shadow:none;color:#cbb583;font:400 clamp(12px,.95vw,15px)/1.5 '+SERIF+';text-align:right;text-shadow:0 1px 8px #000,0 0 2px #000;z-index:9001');
 // 불러오는 화면·난이도 창의 바탕 = 그 지역 지도 그림
 for(const P of [V,D]){a(P,full+';background:#060508');
  a(P+'>.x-bg','position:absolute;inset:0;z-index:0;overflow:hidden');a(P+'>.x-bg>.x-art','position:absolute;inset:0;z-index:0;background-position:50% 0;background-size:cover;background-repeat:no-repeat;filter:brightness(.92) contrast(1.06) saturate(.92);transform-origin:58% 0;transform:scale(1.18)~');
  a(P+'>.x-bg>.x-shade','position:absolute;inset:0;z-index:1;background:linear-gradient(0deg,#050407f5 4%,#050407c2 30%,#05040726 62%,#05040766 100%),radial-gradient(76% 82% at 62% 34%,#05040700 20%,#050407bf 100%)');
  if(P===V){a(P+'>.x-bg>.x-art','filter:brightness(1.16) contrast(1.05) saturate(.95)');a(P+'>.x-bg>.x-shade','background:radial-gradient(74% 78% at 0% 100%,#050407f2 0,#050407cc 34%,#05040761 64%,#05040700 100%),linear-gradient(0deg,#050407b8 0,#05040700 26%),radial-gradient(90% 95% at 56% 42%,#05040700 52%,#0504079c 100%)');}
  a(P+'>*:not(.x-bg)','z-index:3');a(P+'>.eyebrow,'+P+'>p:not(.x-tip):not(.x-note)','position:absolute;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip-path:inset(50%)');
  a(P+' .x-part','color:#e2bd7c;font:700 clamp(13px,1.2vw,19px)/1.4 '+SERIF+';letter-spacing:.14em;text-shadow:0 1px 10px #000;white-space:nowrap');a(P+' .x-part i','font-style:normal;color:#b9ab94;letter-spacing:.04em;margin-left:12px');
  a(P+'>h2','color:#fbf1dd;font:400 clamp(46px,7.4vw,124px)/1.02 '+INK+';letter-spacing:.01em;margin:0;padding:0;border:0;background:none;text-shadow:0 4px 22px #000,0 0 60px #000a;word-break:keep-all');a(P+'>h2::before,'+P+'>h2::after','display:none');}
 a(V+' .x-part','position:absolute;left:max(5.4vw,calc(env(safe-area-inset-left) + 18px));bottom:calc(17vh + clamp(48px,7.8vw,130px))');
 a(V+'>h2','position:absolute;left:max(5.2vw,calc(env(safe-area-inset-left) + 16px));right:4vw;bottom:15.5vh');
 a(V+'>.x-tip','position:absolute;left:max(5.4vw,calc(env(safe-area-inset-left) + 18px));right:5vw;bottom:clamp(30px,8vh,76px);margin:0;padding:0;background:none;color:#cfc1a8;font:700 clamp(13px,1.08vw,17px)/1.5 '+SERIF+';text-shadow:0 1px 8px #000;word-break:keep-all');
 a(V+'>.loader','position:absolute;left:0;right:0;bottom:0;width:100%;height:3px;margin:0;padding:0;border:0;border-radius:0;background:#ffffff14;box-shadow:none;overflow:visible');a(V+'>.loader>#loadFill','display:block;height:100%;margin:0;border:0;border-radius:0;background:linear-gradient(90deg,#7a4a1c,#ffd98a);box-shadow:0 0 14px #ffb648b3;transition:width .25s ease-out');
 a(V+'>#loadStatus','position:absolute;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip-path:inset(50%)');
 // 맨 처음 준비 화면: 첫 화면과 같은 자리·같은 제목
 const B='#panel.r2066V.x-boot'+N;a(B+'>.x-bg>.x-art','background-position:72% 50%;filter:none;transform:none~;animation:none');a(B+'>.x-bg>.x-shade','background:linear-gradient(90deg,#040306eb 0,#040306b8 24%,#04030652 46%,#04030600 64%),linear-gradient(0deg,#040306d9 0,#04030600 34%),radial-gradient(90% 90% at 52% 46%,#04030600 30%,#040306a6 100%)');
 a(B,'--tw:clamp(300px,33vw,600px);--ty:15vh');a(B+'>h1','position:absolute;left:max(5.4vw,calc(env(safe-area-inset-left) + 18px));top:var(--ty);width:var(--tw);height:auto;aspect-ratio:1400/455;margin:0;padding:0;border:0;font-size:0;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;background:var(--sw-logo) 0 50%/contain no-repeat;filter:drop-shadow(0 6px 22px #000c)');a(B+'>h1::before,'+B+'>h1::after','display:none');
 // 난이도 창
 a(D+'>.x-head','position:absolute;left:max(5.4vw,calc(env(safe-area-inset-left) + 18px));top:max(5vh,14px)');a(D+'>h2','position:absolute;left:max(5.2vw,calc(env(safe-area-inset-left) + 16px));right:4vw;top:calc(max(5vh,14px) + clamp(20px,1.9vw,32px));font-size:clamp(38px,5.4vw,92px);white-space:nowrap');a(D+' .x-tail','position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)');
 a(D+'>#r71DifficultyOptions','position:absolute;left:max(5.4vw,calc(env(safe-area-inset-left) + 18px));right:max(5.4vw,calc(env(safe-area-inset-right) + 18px));top:39vh;bottom:calc(24vh + 8px);margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(8px,1.1vw,20px)');
 const C=D+' .r71-difficulty-card';
 a(C,'position:relative;display:block;height:100%;min-height:0;margin:0;padding:0;border:0;border-radius:0;color:#cbbda4;background:linear-gradient(180deg,#0d0b10d9,#0d0b10f2);box-shadow:none;overflow:hidden;text-align:left;clip-path:polygon(22px 0,100% 0,100% calc(100% - 22px),calc(100% - 22px) 100%,0 100%,0 22px);transition:background .18s,transform .18s;filter:none;outline:0');
 a(C+'>strong,'+C+'>small','position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)');
 a(C+' .x-card','position:absolute;inset:0;display:flex;flex-direction:column;padding:clamp(12px,2.6vh,28px) clamp(14px,1.9vw,32px) clamp(10px,2.2vh,24px);border:1px solid #6d604c80;border-top:3px solid color-mix(in srgb,var(--c) 45%,#1b1820)');
 a(C+' .x-card b','font:400 clamp(36px,5vw,86px)/1 '+INK+';color:#e0d3bb;white-space:nowrap');a(C+' .x-card em','font:700 clamp(13px,1.12vw,18px)/1.45 '+SERIF+';color:#c3b69d;margin:4px 0 auto;word-break:keep-all');
 a(C+' .x-card span','display:grid;grid-template-columns:auto 1fr;align-items:center;gap:3px 10px;margin-top:clamp(4px,1.3vh,14px);font:700 clamp(12.5px,1.02vw,16.5px)/1.2 '+SERIF+';color:#cabda4');a(C+' .x-card u','display:block;height:5px;background:#ffffff1a;text-decoration:none;position:relative');a(C+' .x-card u i','position:absolute;left:0;top:0;bottom:0;width:calc(var(--v)*100%);background:color-mix(in srgb,var(--c) 70%,#8a7f70)');a(C+' .x-card u .x-base','position:absolute;left:calc(var(--b)*100%);top:-4px;bottom:-4px;width:2px;margin-left:-1px;background:#f4e6c6;opacity:.85;quotes:none;font-size:0');
 a(C+' .x-card .x-hard','display:block;margin-top:clamp(4px,1vh,10px);font:700 clamp(12.5px,1.02vw,16.5px)/1.35 '+SERIF+';color:#f0b9a6;word-break:keep-all');a(C+' .x-card .x-hard i','font-style:normal;color:#cabda4;display:inline-block');
 a(C+' .x-card s','text-decoration:none;margin-top:clamp(6px,1.5vh,16px);font:700 clamp(12px,1vw,16px)/1.2 '+SERIF+';color:#cbb88f');
 a(C+':hover','background:linear-gradient(180deg,#1a151cd9,#120f16f2)');a(C+'[aria-checked="true"]','background:linear-gradient(180deg,color-mix(in srgb,var(--c) 26%,#15111a),#100d14f2)');a(C+'[aria-checked="true"] .x-card','border-color:color-mix(in srgb,var(--c) 75%,#fff0);border-top-color:var(--c)');a(C+'[aria-checked="true"] b','color:#fff6e4;text-shadow:0 0 26px color-mix(in srgb,var(--c) 60%,#0000)');a(C+'[aria-checked="true"] em','color:#e4d6bd');a(C+'[aria-checked="true"] u i','background:var(--c)');a(C+':focus-visible .x-card','box-shadow:inset 0 0 0 2px #ffe9b8');
 a(D+'>.r71-difficulty-actions','position:absolute;left:max(5.4vw,calc(env(safe-area-inset-left) + 18px));right:max(5.4vw,calc(env(safe-area-inset-right) + 18px));bottom:clamp(44px,11vh,104px);margin:0;padding:0;display:flex;gap:12px;flex-wrap:nowrap');
 a(D+'>.r71-difficulty-actions button','min-height:clamp(44px,7vh,60px);margin:0;padding:0 26px;border-radius:0;border:1px solid #6d604c;background:#0d0b0ee0;background-image:none;color:#e9dcc4;font:700 clamp(15px,1.25vw,20px)/1.2 '+SERIF+';letter-spacing:.04em;box-shadow:none;clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%);white-space:nowrap');
 a(D+'>.r71-difficulty-actions #r71DifficultyConfirm','flex:0 1 460px;min-width:0;border-color:#d9ab5c;background:linear-gradient(100deg,#6b4b16,#a4762b 60%,#6b4b16);color:#fff6e4');a(D+'>.r71-difficulty-actions button:hover,'+D+'>.r71-difficulty-actions button:focus-visible','filter:brightness(1.18);outline:0;border-color:#ffe2a0');
 a(D+'>.x-note','position:absolute;left:max(5.4vw,calc(env(safe-area-inset-left) + 18px));right:5vw;bottom:clamp(14px,4.4vh,44px);margin:0;padding:0;background:none;color:#bfb298;font:700 clamp(12.5px,1vw,16px)/1.4 '+SERIF);
 // 낮은 화면(폰 가로)
 at('@media (max-height:480px) and (orientation:landscape)',()=>{a('#panel.r2066T,#panel.r2066B,'+B,'--tw:min(46vw,430px);--ty:max(12px,4vh)');a(T+' h1,'+B+'>h1','width:64%');a(T+' .hospitalLead50','margin:0 0 6px;font-size:12.5px');
  a(box+'>button.r1015Main,'+box+'>button.r1015Mode,'+box+'>#campaignResume54','min-height:40px;margin-left:-14px;gap:10px;font-size:16px;padding:0 10px 0 14px');a(box+'>button.r1015Mode','font-size:14.5px');a(box+'>.r1015TitleRule','margin:4px 0 2px');a(box+'>button.r1015Link','min-height:32px;font-size:12.5px;padding-right:12px');
  a(D+'>#r71DifficultyOptions','top:26vh;bottom:25vh');a(C+' .x-card','padding:8px 16px');a(C+' .x-card b','font-size:30px');a(C+' .x-card em','font-size:11.5px;margin-bottom:auto');a(C+' .x-card span','margin-top:3px;font-size:11.5px');a(C+' .x-card .x-hard','margin-top:3px;font-size:11.5px;line-height:1.3;letter-spacing:-.04em');const H=C+'[data-r71-tier="hell"] .x-card';a(H,'padding:8px 10px 8px 14px;display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:1fr;grid-auto-rows:max-content;column-gap:9px');a(H+'>*','grid-column:1/-1');a(H+'>b','grid-column:1;grid-row:1;align-self:start');a(H+'>em','grid-column:2;grid-row:1;align-self:start;margin:1px 0 0;line-height:1.25');a(C+' .x-card s','margin-top:4px;font-size:12px');a(C+'>.x-card>.r2100-rec:not(#_e):not(#_f):not(#_g):not(#_h)','margin-top:3px;font-size:11.5px;letter-spacing:-.04em;word-break:keep-all');a(D+'>.r71-difficulty-actions','bottom:max(24px,7.6vh)');a(D+'>.x-note','bottom:5px;font-size:11px');a(D+'>.r71-difficulty-actions button','min-height:42px');});
 at('@media (max-height:480px) and (max-width:740px) and (orientation:landscape)',()=>{a(C+' .x-card .x-hard,'+C+'>.x-card>.r2100-rec:not(#_e):not(#_f):not(#_g):not(#_h)','font-size:11px;letter-spacing:-.07em');a(C+' .x-card','padding:8px 8px 8px 12px');});
 at('@media (max-height:350px) and (orientation:landscape)',()=>{a(T+' h1,'+B+'>h1','width:50%');a(T+' .hospitalLead50','display:none');});
 // 세로 화면(폰): 그림은 위, 메뉴는 아래
 at('@media (orientation:portrait)',()=>{a('#panel.r2066T,#panel.r2066B,'+B,'--tw:calc(100vw - 48px);--ty:max(9vh,calc(env(safe-area-inset-top) + 20px))');const sh='linear-gradient(0deg,#040306f5 0,#040306d1 40%,#04030600 66%),linear-gradient(180deg,#040306b3 0,#04030600 34%)';a(T,'background:'+sh);a(B+'>.x-bg>.x-shade','background:'+sh);a(B+'>.x-bg>.x-art','background-position:58% 50%');
  a('#modal.r2066m>#r667t,#modal.r2066m>#r667t>video','background-position:58% 50%;object-position:58% 50%');a(T+'>.hospitalStart50','left:24px;bottom:calc(env(safe-area-inset-bottom) + 58px);display:flex;flex-direction:column');a(B+'>h1','left:24px');a(T+' h1','width:100%;flex:0 0 auto');a(T+' .hospitalLead50','font-size:13.5px;margin-bottom:auto');
  a(box+'>button.r1015Main,'+box+'>button.r1015Mode,'+box+'>#campaignResume54','min-height:clamp(41px,6.2vh,54px)');a(box,'width:100%');a(box+'>button.r1015Link','min-height:36px;padding-right:15px');a(more,'left:18px;right:18px;top:24vh;bottom:auto;max-width:none');
  a(D+'>h2','font-size:clamp(34px,10.4vw,64px);white-space:normal');a(D+'>#r71DifficultyOptions','top:23vh;bottom:calc(env(safe-area-inset-bottom) + 64px + clamp(44px,7vh,60px));grid-template-columns:1fr;grid-template-rows:repeat(3,minmax(0,1fr)) minmax(0,1.26fr);gap:6px');
  // 한 칸은 석 줄: 이름과 한마디 · 체력과 피해 · 보상과 권장 회복도. 헬만 한 줄 더(R3440)
  a(C+' .x-card','--n:clamp(28px,8.6vw,42px);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:none;grid-auto-rows:max-content;column-gap:14px;row-gap:clamp(2px,.7vh,7px);align-content:center;padding:4px 14px');a(C+' .x-card b','font-size:var(--n);line-height:.95;grid-column:1/-1;grid-row:1;justify-self:start');a(C+' .x-card em','grid-column:1/-1;grid-row:1;align-self:end;margin:0 0 3px calc(var(--n)*2.15);font-size:12.5px;line-height:1.2;white-space:nowrap');a(C+' .x-card span','margin:0;font-size:12.5px;column-gap:7px');a(C+' .x-card .x-hard','grid-column:1/-1;margin:0;font-size:12.5px;line-height:1.2');a(C+' .x-card s','margin:0;font-size:12px;align-self:center');a(C+'>.x-card>.r2100-rec:not(#_e):not(#_f):not(#_g):not(#_h)','margin:0;font-size:12px;align-self:center;grid-column:auto;white-space:nowrap;letter-spacing:-.02em');
  a(D+'>.r71-difficulty-actions','bottom:calc(env(safe-area-inset-bottom) + 54px)');a(D+'>.r71-difficulty-actions button','padding:0 16px;font-size:min(15px,3.7vw)');a(D+'>.x-note','bottom:calc(env(safe-area-inset-bottom) + 18px)');});
 // 등장: 제목이 붓으로 그어지듯 왼쪽부터, 메뉴는 한 줄씩. 불러오는 그림은 아주 천천히 다가온다
 r.push('@keyframes x2066ink{from{-webkit-mask-position:100% 0;mask-position:100% 0;opacity:.2}to{-webkit-mask-position:0 0;mask-position:0 0;opacity:1}}@keyframes x2066in{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}@keyframes x2066near{from{transform:scale(1.18)}to{transform:scale(1.28)}}@keyframes x2066rise{from{transform:translateY(12px)}to{transform:none}}@keyframes x2066up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}');
 at('@media (prefers-reduced-motion:no-preference)',()=>{r.push(T+'.x-first h1{-webkit-mask:linear-gradient(100deg,#000 44%,#0000 60%) 0 0/260% 100% no-repeat;mask:linear-gradient(100deg,#000 44%,#0000 60%) 0 0/260% 100% no-repeat}'+T+'.x-first.x-ink h1{animation:x2066ink 1.25s cubic-bezier(.3,.1,.2,1) both}'+T+'.x-first .hospitalLead50{animation:x2066up .7s .35s ease-out backwards}'
  +[[1,'#campaignResume54'],[1,'#campaignContinue54.r1015Lead'],[2,'#campaignNew54'],[3,'#campaignContinue54:not(.r1015Lead)'],[4,'#survivalStartR600'],[5,'#cinemaStartR461'],[6,'.r1015Link']].map(([i,s])=>T+'.x-first .hospitalStartButtons50>'+s+'{animation:x2066in .5s '+(.35+i*.075).toFixed(3)+'s ease-out backwards}').join('')
  +V+'>.x-bg>.x-art{animation:x2066near 14s linear both}'+V+'>h2{animation:x2066rise .5s ease-out backwards}'+D+' .r71-difficulty-card{animation:x2066up .42s ease-out backwards}'+D+' .r71-difficulty-card+.r71-difficulty-card{animation-delay:.07s}'+D+' .r71-difficulty-card+.r71-difficulty-card+.r71-difficulty-card{animation-delay:.14s}'+D+' .r71-difficulty-card:nth-child(4){animation-delay:.21s}');});
 return '@font-face{font-family:"SWInk";src:url("'+U(ROOT+'ink.woff2')+'") format("woff2");font-display:swap}@font-face{font-family:"SWFace";src:url("'+U(ROOT+'face.woff2')+'") format("woff2");font-display:swap}\n'+r.join('\n');}
function css(){if($('r2066Css'))return;const s=document.createElement('style');s.id='r2066Css';s.textContent=sheet();document.head.appendChild(s);}
// ── 어느 화면 ──
const panel=()=>$('panel'),CLS=['r2066T','r2066V','r2066D','x-boot','x-first','x-ink'];
function kind(p){if(prefs.title&&p.querySelector('.hospitalStart50')&&p.querySelector('#campaignNew54'))return 'T';if(prefs.diff&&p.querySelector('#r71DifficultyOptions'))return 'D';
 if(prefs.veil&&p.querySelector(':scope>.loader>#loadFill')){if(p.querySelector(':scope>h1'))return 'B';if(!p.querySelector('button')&&region(p.querySelector(':scope>h2')?.textContent))return 'V';}
 if(prefs.veil&&!p.querySelector('button')&&p.querySelector(':scope>h2')?.textContent===WAIT)return 'W';return null;}
const el=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;e.setAttribute('aria-hidden','true');if(html)e.innerHTML=html;return e;},esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const region=name=>{const t=String(name||'').replace(/^사몽 · /,'');return G(()=>Object.values(regionById).find(r=>r.title===t));};
function art(p,src){if(p.querySelector(':scope>.x-bg'))return;const g=el('div','x-bg'),a=el('div','x-art'),s=el('div','x-shade');if(src)a.style.setProperty('background-image','url("'+U(src)+'")','important');g.append(a,s);p.prepend(g);}
const partHTML=def=>{const [a,b]=part(def?.chapter);return esc(a)+(b?' <i>'+esc(b)+'</i>':'');};
// 이어하기 줄: 어디까지 했는지
function saved(){const S=window.__STORYWORLD_SAVE_SLOTS_R73__;return G(()=>{const raw=S.read(S.inspect().active);if(!raw)return '';const def=regionById[raw.zone];return def?def.title+(raw.player?.level?' · 레벨 '+raw.player.level:''):'';},'')||'';}
// 들어갈 곳(새 게임 = 거점, 이어하기 = 저장된 곳)의 꾸밈 그림(R1740)을 첫 화면에 머무는 동안 미리 받는다(R2077). 자료가 없으면 아무것도 하지 않는다.
function setArt(packs,id){const out=new Set();for(const k of packs||[]){const z=k?.zone?.[id];if(!z)continue;for(const p of z.props||[]){const a=k.art?.[p[0]],at=k.atlas?.[a?a[0]:String(p[0]).split('/')[0]];if(at)out.add(at[0]);}for(const d of [...z.decal||[],...z.flow||[]])if(d?.[0])out.add(d[0]);const t=k.look?.[id];if(t?.dir)for(const f of [t.file,z.rock])if(f)out.add(t.dir+f+'.webp');}return [...out];}
function warm(){const S=window.__STORYWORLD_SAVE_SLOTS_R73__,at=G(()=>S.read(S.inspect().active)?.zone,null),L=[...new Set(['hub',at].filter(Boolean).flatMap(id=>setArt(window.__STORYWORLD_STORY_SET_PACKS_R1740__,id)))];
 const next=()=>{const p=L.shift();if(!p)return;const im=new Image();im.fetchPriority='low';im.onload=im.onerror=()=>{stats.warm=(stats.warm||0)+1;next();};im.src=U(p);};next();next();}
let first=true;
function title(p){const m=$('modal');if(!m.classList.contains('r2066m'))m.classList.add('r2066m');const c=$('campaignContinue54');if(c&&!c.disabled){const s=saved();if((c.dataset.xSub||'')!==s){if(s)c.dataset.xSub=s;else delete c.dataset.xSub;}}
 const more=p.querySelector('details.r1015TitleMore'),row=p.querySelector('.hospitalStartButtons50');
 if(more&&row&&!$('x2066more')){const sm=more.querySelector('summary');if(sm)sm.tabIndex=-1;const b=document.createElement('button');b.type='button';b.id='x2066more';b.className='r1015Link';b.textContent='함께 하기 · 안내';b.setAttribute('aria-expanded',String(more.open));
  b.addEventListener('click',()=>{more.open=!more.open;});more.addEventListener('toggle',()=>b.setAttribute('aria-expanded',String(more.open)));row.appendChild(b);}
 if(first){first=false;p.classList.add('x-first');const go=()=>p.classList.add('x-ink');G(()=>{const im=new Image();im.onload=im.onerror=go;im.src=U('assets/r4000/logo'+(G(()=>window.__STORYWORLD_NAME_R4000__.known(),false)?'-true':'')+'.webp')/* R4000: 이름 그림은 index.html 의 --sw-logo 와 같은 것 */;});setTimeout(()=>G(warm),1500);}}
function veil(p,boot){if(boot){art(p,ROOT+'title-poster.jpg');if(!p.classList.contains('x-boot'))p.classList.add('x-boot');return;}
 const h=p.querySelector(':scope>h2'),def=region(h?.textContent);art(p,def?.map);if(!p.querySelector(':scope>.x-part')){const x=el('div','x-part',partHTML(def));p.appendChild(x);const t=el('p','x-tip');t.textContent=tipFor(def?.id);p.appendChild(t);}}
// 헬에서 받는 피해: 보스는 일반 몹보다 더 세게 치고(R3400), 한 대에 잃는 몫에는 끝이 있다(R1440). 값은 그 둘에서 읽는다
function hard(k){const b=G(()=>window.__STORYWORLD_STORY_HELL_R3400__.pure.BITE,0),c=G(()=>window.__STORYWORLD_HP_BAND_R1440__.HIT_CAP,0);return b>1&&c>0&&k>0?'<small class="x-hard">보스는 '+Math.round(k*b)+'배부터 <i>한 대에 최대 체력 '+Math.round(c*100)+'%까지</i></small>':'';}
function diff(p){const h=p.querySelector(':scope>h2');if(h&&!h.querySelector('.x-tail')){const t=h.textContent,i=t.lastIndexOf(' · ');if(i>0){h.textContent='';const a=document.createElement('span'),b=document.createElement('span');a.className='x-nm';a.textContent=t.slice(0,i);b.className='x-tail';b.textContent=t.slice(i);h.append(a,b);}}
 const def=region(h?.querySelector('.x-nm')?.textContent);art(p,def?.map);if(!p.querySelector(':scope>.x-head')){const x=el('div','x-head');x.innerHTML='<div class="x-part">'+partHTML(def)+'</div>';p.appendChild(x);const n=document.createElement('p');n.className='x-note';n.textContent='막대의 흰 눈금이 노말(기본)입니다. '+(p.querySelector('[data-gain-r3356]')?'보상은 다시 할 때마다 받고, 도중에 나가면 없습니다.':'첫 클리어 보상은 지역마다 한 번, 난이도는 지역마다 다시 고릅니다.');p.appendChild(n);}
 const cards=[...p.querySelectorAll('.r71-difficulty-card')],row=cards.map(c=>{const s=c.textContent;return {c,tier:c.dataset.r71Tier,hp:pct(s,/체력 ([\d.]+)%/),dmg:pct(s,/피해 ([\d.]+)%/),pt:pct(s,/\+(\d+)점/)};}),base=row.find(r=>r.tier==='normal')||row[0],mh=Math.max(...row.map(r=>r.hp)),md=Math.max(...row.map(r=>r.dmg));
 for(const r of row){if(r.c.querySelector('.x-card'))continue;const t=TIER[r.tier]||TIER.normal,x=el('div','x-card'),g=(n,v,m,b)=>{const k=times(v,b);return k===null?'':'<span>'+n+' '+(k===1?'기본':k+'배'+(r.tier==='hell'&&n==='받는 피해'?'부터':''))+'<u style="--v:'+(v/m).toFixed(3)+';--b:'+(b/m).toFixed(3)+'"><i></i><q class="x-base"></q></u></span>';};
  r.c.style.setProperty('--c',t.c);x.innerHTML='<b>'+esc(r.c.querySelector('strong')?.textContent)+'</b><em>'+t.line+'</em>'+g('적 체력',r.hp,mh,base.hp)+g('받는 피해',r.dmg,md,base.dmg)+(r.tier==='hell'?hard(r.dmg/base.dmg):'')+(r.c.dataset.gainR3356?'<s>'+esc(r.c.dataset.gainR3356)+'</s>':Number.isFinite(r.pt)?'<s>첫 클리어 +'+r.pt+'점</s>':'');r.c.appendChild(x);}}
let ob=null,busy=false,cur=null;
function apply(){if(busy)return;const p=panel(),m=$('modal');if(!p||!m)return;busy=true;try{const k=m.classList.contains('hidden')?null:kind(p),want=k==='B'||k==='W'?'r2066V':k?'r2066'+k:null;
 if(k!==cur){cur=k;if(k)stats[{T:'title',V:'veil',B:'veil',W:'veil',D:'diff'}[k]]++;}
 if(k)css();for(const c of ['r2066T','r2066V','r2066D'])if(p.classList.contains(c)!==(c===want))p.classList.toggle(c,c===want);if(k!=='B'&&p.classList.contains('x-boot'))p.classList.remove('x-boot');if(p.classList.contains('r2066B'))p.classList.remove('r2066B');/* index.html 의 준비 화면 모습은 여기서 이어받는다 */
 if(k!=='T'){if(m.classList.contains('r2066m'))m.classList.remove('r2066m');if(p.classList.contains('x-first'))p.classList.remove('x-first','x-ink');}
 if(k==='T')title(p);else if(k==='B')veil(p,true);else if(k==='V')veil(p,false);else if(k==='W')art(p,(G(()=>{const S=window.__STORYWORLD_SAVE_SLOTS_R73__,i=S.inspect();return i.operation==='new'?null:regionById[S.read(i.pending??i.active).zone];})||G(()=>regionById.hub))?.map);else if(k==='D')diff(p);
 }catch(e){fail(e);}finally{busy=false;if(ob)ob.takeRecords();}}
// ── 가림막이 걷힐 때 옅어지기 ── R1138 이 치우는 한 장을 그대로 받아 .55초 동안 옅게(지역 그림이 같으므로 이어져 보인다)
// 가림막(R1138)은 불러오는 창의 그 순간 모습을 굳혀 옮긴다. 이름이 막 떠오르던 참이면 옅고 12px 낮은 채로 굳으므로 다 떠오른 모습으로 맞춘다(R2069 이름 카드와 같은 자리).
function carry(node){for(const e of node.querySelectorAll('h2')){e.style.setProperty('opacity','1','important');e.style.setProperty('transform','none','important');}}
function fade(node){if(!prefs.veil||still())return;for(const o of document.querySelectorAll('.r2066fade'))o.remove();node.removeAttribute('id');node.className='r2066fade';for(const s of node.querySelectorAll('style'))s.remove();
 node.style.pointerEvents='none';document.body.appendChild(node);stats.fades++;
 // 걷힌 바로 뒤 몇 장면은 무거워 멈칫할 수 있다 → 실제 시간이 아니라 그려진 장면 기준(한 장면에 많아야 50ms)으로 옅게 해, 끊긴 사이에 툭 사라지지 않게 한다.
 let k=0,last=0,n=0;const t0=performance.now();const step=t=>{if(!node.isConnected)return;if(n++>1)k+=Math.min(50,Math.max(0,t-last));last=t;const u=Math.min(1,k/550);node.style.setProperty('opacity',String(1-u*u),'important');if(u>=1||n>6&&performance.now()-t0>6000){node.remove();return;}requestAnimationFrame(step);};requestAnimationFrame(step);}
// ── 키보드 ── 첫 화면에서 ↑↓(및 ←→ 작은 단추)로 고르기. Enter 는 브라우저 기본 누르기
const list=()=>[...panel().querySelectorAll('.hospitalStartButtons50>button:not(:disabled)')].filter(b=>b.getClientRects().length).map(b=>({b,r:b.getBoundingClientRect()})).sort((a,b)=>Math.abs(a.r.top-b.r.top)>8?a.r.top-b.r.top:a.r.left-b.r.left).map(x=>x.b);
function onKey(e){try{if(cur==='T'&&e.code==='Escape'){const d=panel().querySelector('details.r1015TitleMore[open]');if(d){d.open=false;$('x2066more')?.focus();e.preventDefault();e.stopImmediatePropagation();}return;}if(cur!=='T'||e.ctrlKey||e.metaKey||e.altKey||!/^Arrow(Up|Down)$/.test(e.code))return;if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName||''))return;const l=list();if(!l.length)return;const i=l.indexOf(document.activeElement),d=e.code==='ArrowDown'?1:-1;
 l[i<0?(d>0?0:l.length-1):(i+d+l.length)%l.length].focus();stats.keys++;e.preventDefault();e.stopImmediatePropagation();}catch(x){fail(x);}}
function install(){const p=panel(),m=$('modal');if(!p||!m||typeof MutationObserver!=='function')return;css();ob=new MutationObserver(apply);ob.observe(p,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});ob.observe(m,{attributes:true,attributeFilter:['class']});
 new MutationObserver(rs=>{for(const r of rs)for(const n of r.addedNodes)if(n.nodeType===1&&n.id==='r1138Curtain')try{carry(n);}catch(e){fail(e);}for(const r of rs)for(const n of r.removedNodes)if(n.nodeType===1&&n.id==='r1138Curtain'&&n.dataset.r1138==='1'&&!G(()=>modal||loading||storyScene,false))try{fade(n);}catch(e){fail(e);}}).observe(m.parentNode,{childList:true});
 // 함께 하기 판은 바깥을 누르거나 Esc 로도 닫힌다
 window.addEventListener('pointerdown',e=>{if(cur!=='T')return;const d=panel().querySelector('details.r1015TitleMore[open]');if(d&&!d.contains(e.target)&&e.target?.id!=='x2066more')d.open=false;},true);
 window.addEventListener('keydown',onKey,true);apply();}
try{install();}catch(e){fail(e);}
function set(o){for(const k in prefs)if(typeof o?.[k]==='boolean')prefs[k]=o[k];G(()=>localStorage.setItem(KEY,JSON.stringify(prefs)));apply();return {...prefs};}
window.__STORYWORLD_FIRST_FACE_R2066__=F({setArt,titleVideo:()=>prefs.title?ROOT+'title-loop.mp4':'',revision:REV,KEY,TIP,TIPS,TIER,part,times,pct,sheet,apply,set,inspect:()=>({revision:REV,prefs:{...prefs},open:cur,stats:{...stats},lastError})});
})();
