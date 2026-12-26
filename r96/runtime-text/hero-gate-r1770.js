/* R1770 영웅 선택창 새 얼굴(사용자 2026-12-23 "모든영웅선택창간지나게개선").
 *  · 대상: 처음부터 시작(#heroRowR101) · 영웅 변경(.cards) · 무한 생존 영웅 고르기(.r600Heroes) · 함께 하기 방 만들기/참가(#coopHero62) · 함께 하기 대기실 명단 · 무한 생존 배치 창의 영웅 목록.
 *  · 모습: 창을 화면 가득 채우고, 고른 영웅의 초상화를 크게(1152×1536 파생본) 먹빛 어둠에 녹인다. 붓글씨 이름, 위력·속도·사거리, Q·W·E·R·확률 패시브 이름,
 *    비스듬한 초상 카드 줄. 영웅을 바꾸면 그 영웅의 눈(R1244 컷인 눈 시트 4칸)이 한 번 스쳐 뜨고 초상이 밀려 들어온다.
 *  · 고르는 일·확정·777·EGO 2D/3D·페르소나·저장은 원래 코드 그대로다. 원래 칸과 단추를 옮기거나 새로 만들지 않고 모습만 바꾼다(함께 하기만 선택 상자 위에 카드 줄을 얹어 그 상자 값을 바꾼다).
 *  · 우리 편 화면이라 마법진 그림은 쓰지 않는다(그림체 문서 11절). 움직임은 transform·opacity 만.
 *  · 추가 조작: 창이 열려 있을 때 ←→ 키, 초상을 옆으로 밀기 = 앞뒤 영웅.
 *  끄기: localStorage['storyworld.r1770.heroGate']='off'
 */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_GATE_R1770__)return;
const REV='R1770-hero-gate-3',KEY='storyworld.r1770.heroGate',ROOT='assets/r1770/';
const F=Object.freeze,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const stats={opened:0,staged:0,swaps:0,eyes:0,fallbacks:0,keys:0,swipes:0,coop:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const U=p=>G(()=>urlFor(p),p),esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* b = 고르지 않은 카드의 밝기(어두운 초상은 더 올림), c = 고유색(storyworld-art-style 2절 표), l = 어둠 위 글씨용 밝은 톤, d = 확정 단추 바탕의 깊은 톤, fx·fy = 초상에서 얼굴 가운데(비율).
   w·e·r 은 엔진 본편 기술 이름, sig 는 R1244 컷인 표의 확률 패시브 이름 — qa/r1770 cpu 검사가 원본과 같은지 대조한다. */
const H=F({
 hwando:F({c:'#d6deea',l:'#ffdf94',d:'#6a511a',fx:.47,fy:.2,w:'월섬 회천',e:'백은 유영보',r:'EGO 환수검',sig:'삼협묵희'}),
 seoha:F({b:1.05,c:'#78ceff',l:'#a9e0ff',d:'#17506f',fx:.52,fy:.24,w:'죽은 시간 개방',e:'카이로스의 순간',r:'최초명령 해방',sig:'수문장 아르벨리아'}),
 neon:F({b:1.22,c:'#3ee6c1',l:'#8df3dc',d:'#0e5a4b',fx:.54,fy:.2,w:'성역 수복',e:'네온 돌파',r:'보스 낙인',sig:'천공 낙뢰'}),
 michaela:F({b:1.05,c:'#d23a5e',l:'#ffb3c4',d:'#741230',fx:.49,fy:.23,w:'천상 방패',e:'응급 위상전이',r:'세라핌 대정화',sig:'연심 대개화'}),
 lauren:F({b:1.12,c:'#a462ff',l:'#d0b0ff',d:'#472180',fx:.48,fy:.18,w:'거짓 분리',e:'심문자의 전이',r:'진명 심판',sig:'유성 궤도'}),
 hunter:F({b:1.25,c:'#ff6028',l:'#ffb797',d:'#7d2c0d',fx:.5,fy:.2,w:'바운스 화살',e:'피의 대시',r:'진홍빛 꽃잎 폭풍',sig:'기러기진 섬멸'}),
 slayer:F({b:1.3,c:'#de1634',l:'#ffa3ae',d:'#6d0a1b',fx:.6,fy:.14,w:'피의 희생',e:'피의 대시',r:'피의 난도질',sig:'혈격자'}),
 gunner:F({c:'#467cff',l:'#a8c2ff',d:'#1b3a8e',fx:.46,fy:.18,w:'상태 정화',e:'팬텀 블링크',r:'시간 지연포',sig:'귀환 전우'}),
 ego:F({c:'#cc3428',l:'#ffb3a8',d:'#701511',fx:.5,fy:.27,base:'hwando',q:'정화 연참 · 악의의 순환',w:'월섬 회천 · 감춘 충동',e:'백은 유영보 · 악의 시선',r:'EGO 환수검 · 끝없는 갈망',sig:'삼협묵희'}),
 ego3d:F({c:'#cc3428',l:'#ffb3a8',d:'#701511',fx:.5,fy:.24,base:'hwando',q:'정화 연참 · 악의의 순환',w:'월섬 회천 · 감춘 충동',e:'백은 유영보 · 악의 시선',r:'EGO 환수검 · 끝없는 갈망',sig:'삼협묵희'}),
 persona:F({b:1.3,c:'#cc3428',l:'#ffb3a8',d:'#701511',fx:.5,fy:.25,base:'lauren',q:'내면의 소용돌이',w:'순수악의의 분기',e:'욕망의 일식',r:'악의의 관통',sig:'(진) 유성 궤도'})});
const art=id=>ROOT+'art-'+id+'.webp',face=id=>ROOT+'face-'+id+'.webp',eyeOf=id=>'assets/r1244/eye-'+(id==='ego3d'?'ego':id)+'.webp',silOf=id=>'assets/r1244/impact-'+(id==='ego3d'?'ego':id)+'.webp';
const D=()=>G(()=>HEROES,{})||{},baseOf=id=>H[id]?.base||id;
// 순수: 막대 셋(위력·속도·사거리)을 영웅표 안에서 0.18~1 로 — 표에 있는 값만 쓴다
function bars(def,all){const list=Object.values(all||{}).filter(Boolean),pick={power:h=>+h.power,speed:h=>1/(+h.interval),range:h=>+h.range},out={};
 for(const k in pick){const v=list.map(pick[k]).filter(Number.isFinite),x=def?pick[k](def):NaN,a=Math.min(...v),b=Math.max(...v);out[k]=Number.isFinite(x)&&b>a?Math.round((.18+.82*(x-a)/(b-a))*100)/100:.5;}return out;}
// 순수: 지금 칸에서 앞뒤로 — 끝에서는 반대쪽 끝
const step=(n,i,d)=>n>0?(((i<0?0:i)+d)%n+n)%n:-1;
const still=()=>G(()=>matchMedia('(prefers-reduced-motion:reduce)').matches,false);
// ── 모습 ──
const N=':not(#_a):not(#_b):not(#_c):not(#_d)',P='#panel.r1770'+N;// 한지·수묵·띠 맞춤 규칙보다 늘 위
function sheet(){const r=[],a=(s,d)=>r.push(s.split('§').join(P)+'{'+d.split(';').map(x=>x.endsWith('~')?x.slice(0,-1):x+'!important').join(';')+'}');// ~ = 움직임이 바꾸는 값(!important 면 애니메이션이 안 먹는다)
 const row='§ .heroRowR101,§ .cards,§ .r600Heroes,§ .x-row',cell='§ .heroRowR101>button,§ .cards>button,§ .r600Heroes>button,§ .x-row>button',each=(sfx)=>cell.split(',').map(s=>s+sfx).join(',');
 const stage='§ #r263Stage,§ #r600Stage,§ .x-stage',in_=x=>stage.split(',').map(s=>s+' '+x).join(',');
 const pick=sfx=>cell.split(',').map(s=>s+'.x-on'+(sfx||'')).join(',');
 // 창 = 화면 가득
 a('§','position:fixed;inset:0;width:100%;max-width:none;height:100%;min-height:0;max-height:none;margin:0;border:0;border-radius:0;box-shadow:none;transform:none;overflow:hidden;color:#efe4d0;background:#08070a;background-image:none;padding:max(16px,env(safe-area-inset-top)) 0 0;display:block;isolation:isolate;touch-action:pan-y');
 a('§::before,§::after','display:none');a('§ *','-webkit-text-fill-color:currentColor');
 a('§>*:not(:where(#r263Stage,#r600Stage,.x-stage))','position:relative;z-index:4;margin-left:max(26px,env(safe-area-inset-left));max-width:min(420px,32vw)');
 a('§>h2','font:700 clamp(17px,1.7vw,24px)/1.25 "SWGate","Nanum Myeongjo",AppleMyungjo,"Noto Serif KR",serif;letter-spacing:.06em;color:#f3e8d3;margin-top:0;margin-bottom:6px;padding:0;background:none;border:0;text-shadow:0 2px 10px #000');
 a('§>h2::before,§>h2::after','display:none');
 a('§>.small,§>p','max-width:min(330px,19vw);word-break:keep-all;overflow-wrap:anywhere');a('§>.eyebrow,§>.small,§>p','color:#b9ab94;font-size:12px;line-height:1.55;margin-top:0;margin-bottom:4px;text-shadow:0 1px 6px #000;background:none');
 a('§>.eyebrow','color:var(--l);letter-spacing:.1em');
 a('§>#r176Nav','margin-top:0;margin-bottom:8px');a('§ #r176Nav button,§ #coopBack62','background:#0c0a0dcc;border:1px solid #6d604c;color:#e9dcc4;border-radius:2px;min-height:34px;padding:4px 12px;font-size:12px');a('§>#coopBack62','right:max(26px,env(safe-area-inset-right));margin-right:0');
 // 무대
 a(stage,'position:absolute;inset:0;z-index:0;margin:0;padding:0;border:0;border-radius:0;min-height:0;height:auto;display:block;overflow:hidden;background:radial-gradient(58% 72% at 36% 44%,color-mix(in srgb,var(--c) 20%,#0b090d),#08070a 78%);box-shadow:none');
 a(in_('.aura')+','+in_('.ray')+','+in_('.ember'),'display:none');
 a(in_('.pt'),'position:absolute;z-index:1;left:36%;top:0;bottom:0;height:auto;width:auto;max-width:none;aspect-ratio:3/4;transform:translateX(-50%)~;margin:0;border:0;background:none');
 a(in_('.pt img'),'position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;object-fit:cover;object-position:50% 0;border:0;border-radius:0;padding:0;background:var(--lo,none) 50% 0/cover no-repeat;filter:none;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 24%,#000 76%,transparent 100%),linear-gradient(180deg,#000 62%,transparent 98%);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent 0,#000 24%,#000 76%,transparent 100%),linear-gradient(180deg,#000 62%,transparent 98%);mask-composite:intersect;transform-origin:50% 26%;animation:x1770breath 9s ease-in-out infinite alternate');
 a(in_('.x-back'),'position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden');
 a(in_('.x-sil'),'position:absolute;left:36%;top:-6%;height:112%;aspect-ratio:16/9;transform:translateX(-50%) scale(1.25);opacity:.2;background:var(--c);-webkit-mask:var(--sil) center/100% 100% no-repeat;mask:var(--sil) center/100% 100% no-repeat;-webkit-mask-mode:luminance;mask-mode:luminance');
 a(in_('.x-ghost'),'position:absolute;right:-1%;top:-4%;font:400 clamp(180px,34vw,560px)/.86 "SWBrush",serif;letter-spacing:-.04em;color:var(--c);opacity:.1;white-space:nowrap');
 a(in_('.x-floor'),'position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(180deg,#08070acc 0,transparent 20%,transparent 56%,#08070ae8 84%,#08070a 100%),radial-gradient(34% 62% at 0 0,#08070af2 0,#08070ab0 58%,transparent 100%),linear-gradient(90deg,#08070acc 0,transparent 22%,transparent 46%,#08070aa8 66%,#08070ad8 100%)');
 a(in_('.x-mote'),'position:absolute;z-index:3;bottom:16%;width:3px;height:7px;border-radius:60% 40% 60% 40%;background:var(--l);opacity:0~;pointer-events:none;animation:x1770mote linear infinite');
 a(in_('.x-eye'),'position:absolute;z-index:3;left:-5.4%;width:59%;top:20%;height:min(16vw,34%);pointer-events:none;opacity:0~;overflow:hidden;clip-path:polygon(0 22%,100% 0,100% 78%,0 100%);-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 16%,#000 74%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 16%,#000 74%,transparent 100%)');
 a(in_('.x-eye i'),'position:absolute;inset:0;background-image:var(--eye);background-size:200% 200%;background-position:100% 100%~;filter:contrast(1.08)');
 a(in_('.x-eye::after'),'content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 60%,color-mix(in srgb,var(--c) 38%,transparent))');
 a('§ .x-swap .x-eye','animation:x1770eye .78s cubic-bezier(.2,.8,.2,1) var(--sk,0ms) both');a('§ .x-swap .x-eye i','animation:x1770look .78s steps(1,end) var(--sk,0ms) both');
 a('§ .x-swap .pt','animation:x1770in .7s cubic-bezier(.16,.84,.3,1) calc(var(--sk,0ms) + 100ms) both');a('§ .x-swap .info','animation:x1770text .42s ease-out calc(var(--sk,0ms) + 400ms) both');
 // 설명
 a(in_('.info'),'position:absolute;z-index:4;left:auto;right:max(34px,env(safe-area-inset-right));top:2%;bottom:252px;width:min(39vw,560px);max-height:none;padding:0;margin:0;text-align:left;overflow:visible;-webkit-mask-image:none;mask-image:none;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch');
 a(in_('.info>*'),'flex:0 0 auto');
 a(in_('.role'),'order:1;font:700 clamp(12px,1.15vw,16px)/1.3 "SWGate","Nanum Myeongjo",serif;letter-spacing:.2em;color:var(--l);opacity:1;margin:0');
 a(in_('.nm'),'order:2;font:400 clamp(64px,8.6vw,150px)/.98 "SWBrush","Nanum Brush Script","Noto Serif KR",serif;letter-spacing:-.01em;color:#fbf3e3;margin:0 0 4px -4px;white-space:nowrap;text-shadow:0 0 34px color-mix(in srgb,var(--c) 70%,transparent),0 4px 14px #000');
 a(in_('.tags'),'order:3;display:flex;flex-wrap:wrap;justify-content:flex-start;gap:6px;margin:0 0 12px');
 a(in_('.tags span'),'font-size:12px;line-height:1.3;padding:3px 10px;margin:0;border:0;border-left:2px solid var(--c);border-radius:0;background:#ffffff12;color:#e6dac4');
 a(in_('.row')+','+in_('p'),'order:5;font-size:13.5px;line-height:1.6;color:#ddd0ba;margin:0 0 4px;text-shadow:0 1px 5px #000;align-items:baseline');
 a(in_('.row b')+','+in_('p b'),'color:var(--l);font-weight:700;margin-right:8px;white-space:nowrap');
 a(in_('.row.seal')+','+in_('.x-dup'),'display:none');a(in_('.row.rec'),'order:4;font-size:12.5px;color:#c9bba4');
 a(in_('.x-more'),'order:6;margin-top:8px');
 a(in_('.x-bars'),'display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:0 0 12px');
 a(in_('.x-bars div'),'font-size:11.5px;color:#b9ab94;letter-spacing:.06em');
 a(in_('.x-bars u'),'display:block;height:4px;margin-top:5px;background:#ffffff1c;text-decoration:none;transform:skewX(-24deg);overflow:hidden');
 a(in_('.x-bars u i'),'display:block;height:100%;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 45%,#0b090d),var(--l));transform:scaleX(var(--v));transform-origin:0 50%');
 a(in_('.x-kit'),'display:grid;grid-template-columns:1fr 1fr;gap:6px 14px');
 a(in_('.x-kit div'),'display:flex;align-items:center;gap:9px;min-width:0;font:700 14px/1.3 "SWGate","Nanum Myeongjo",serif;color:#f0e5d0');
 a(in_('.x-kit kbd'),'flex:0 0 26px;height:26px;display:grid;place-items:center;font:700 12px/1 "SWGate",serif;color:var(--l);background:#0008;border:1px solid color-mix(in srgb,var(--c) 60%,#2b2520);border-radius:0;transform:skewX(-10deg);box-shadow:none;padding:0;margin:0');
 a(in_('.x-kit span'),'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#f0e5d0');
 a(in_('.x-kit .x-sig'),'grid-column:1/-1');
 a(in_('.x-kit .x-sig kbd'),'flex-basis:auto;padding:0 8px');
 // 카드 줄
 a('§>#heroRowR101','position:static;margin:0;max-width:none');a('§ #heroRowR101>p','display:none');
 a(row,'position:absolute;z-index:5;left:max(20px,env(safe-area-inset-left));right:max(20px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));width:auto;max-width:none;height:150px;margin:0;padding:0;display:flex;flex-wrap:nowrap;justify-content:center;align-items:flex-end;gap:6px;overflow:visible;scroll-snap-type:none;background:none');
 a(cell,'position:relative;flex:1 1 0;width:auto;min-width:0;max-width:128px;height:128px;min-height:44px;margin:0;padding:0;border:0;border-radius:0;outline-offset:-3px;background:none;background-image:none;box-shadow:none;display:block~;overflow:visible;transform:none;color:#cfc2ac;opacity:1;cursor:pointer;transition:transform .22s cubic-bezier(.2,.8,.2,1);text-align:center');
 a(each('::before'),'content:"";position:absolute;inset:0;z-index:0;background:#3a3229;clip-path:polygon(14% 0,100% 0,86% 100%,0 100%)');
 a(each(' .pf'),'position:static;width:auto;height:auto;border:0;background:none;box-shadow:none;overflow:visible;aspect-ratio:auto');a(each(' .pf::after'),'display:none');
 a(each(' img'),'position:absolute;inset:1.5px;z-index:1;width:calc(100% - 3px);height:calc(100% - 3px);max-width:none;max-height:none;min-height:0;aspect-ratio:auto;margin:0;padding:0;border:0;border-radius:0;object-fit:cover;object-position:50% 22%;background:#0b090d;clip-path:polygon(14% 0,100% 0,86% 100%,0 100%);filter:saturate(.8) brightness(var(--b,.9));transition:filter .2s');
 a(each('::after'),'content:"";position:absolute;inset:1.5px;z-index:2;pointer-events:none;clip-path:polygon(14% 0,100% 0,86% 100%,0 100%);background:linear-gradient(180deg,transparent 48%,#08070ae6 88%)');
 a(each(' .body'),'display:contents');a(each(' small')+','+each(' .role'),'display:none');
 a(cell.split(',').map(s=>s+' strong,'+s+'>span:not(.r1046tag):not(.r1113tag)').join(','),'position:absolute;z-index:3;left:0;right:8%;bottom:6px;margin:0;padding:0;font:700 13px/1.2 "SWGate","Nanum Myeongjo",serif;letter-spacing:0;color:#d9ccb5;white-space:nowrap;overflow:visible;text-shadow:0 1px 4px #000,0 0 6px #000;background:none;border:0;display:block;text-align:center');
 a(each(' .r1046tag')+','+each(' .r1113tag'),'display:none');// HIDDEN 띠 대신 아래 글자
 a(each('[data-x-tag]::after'),'content:attr(data-x-tag);padding:6px 8px 0 0;text-align:right;font:700 11px/1.3 system-ui,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;letter-spacing:0;color:#ffb3a8;text-shadow:0 0 3px #000,0 0 5px #000,0 1px 2px #000;background:linear-gradient(180deg,#08070ad9 0,transparent 26%,transparent 48%,#08070ae6 88%)');
 a(each(':hover img'),'filter:saturate(1) brightness(calc(var(--b,.9) + .12))');a(each(':focus-visible'),'outline:2px solid #f3e8d3');
 a(pick(),'transform:translateY(-14px);z-index:2;background:none;box-shadow:none');a(pick('::before'),'background:linear-gradient(180deg,var(--l),var(--c))');a(pick(' img'),'inset:3px;width:calc(100% - 6px);height:calc(100% - 6px);filter:none');
 a(pick(' strong')+','+pick('>span:not(.r1046tag):not(.r1113tag)'),'color:#fff8e8;font-size:14.5px');
 // 확정
 a('§>.actions','position:absolute;z-index:6;right:max(34px,env(safe-area-inset-right));bottom:190px;left:auto;top:auto;width:min(39vw,560px);max-width:none;margin:0;padding:0;display:flex;flex-wrap:nowrap;justify-content:flex-start;gap:10px;background:none;border:0');
 a('§>.actions button','flex:0 0 auto;min-height:48px;margin:0;padding:0 24px;border-radius:0;border:1px solid #6d604c;background:#0d0b0ee0;background-image:none;color:#e9dcc4;font:700 15px/1.2 "SWGate","Nanum Myeongjo",serif;letter-spacing:.04em;box-shadow:none;clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%)');
 a('§>.actions :is(#chooseHero,#slotConfirmR73,#r600Go,#coopConnect62)','flex:1 1 auto;order:-1;border:0;background:linear-gradient(100deg,var(--d),color-mix(in srgb,var(--d) 62%,#120d10));color:#fff6e4;font-size:18px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 70%,transparent)');
 a('§>.actions button:hover','filter:brightness(1.18)');a('§>.actions button:focus-visible','outline:2px solid #f3e8d3;outline-offset:-4px');
 // 함께 하기: 입력 칸
 a('§ .coopForm62','position:absolute;z-index:5;right:max(34px,env(safe-area-inset-right));bottom:256px;width:min(39vw,560px);max-width:none;display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;margin:0;padding:0;background:none;border:0');
 a('§ .coopForm62 label','display:block;margin:0;font-size:12px;color:#b9ab94');a('§ .coopForm62 label:last-child','grid-column:1/-1');a('§ .coopForm62 .x-hide','position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)');
 a('§ .coopForm62 input','width:100%;min-height:40px;margin-top:3px;padding:6px 10px;border:1px solid #6d604c;border-radius:0;background:#0d0b0ee6;color:#f3e8d3;font-size:16px');
 a('§.x-coop .x-stage .info','bottom:396px');a('§.x-coop .x-stage .x-more,§.x-coop .x-stage .row','display:none');a('§ #coopNotice62','min-height:0;color:#ffcf9a');
 const kf='@keyframes x1770breath{from{transform:scale(1)}to{transform:scale(1.025) translateY(-.6%)}}@keyframes x1770mote{0%{opacity:0;transform:translate3d(0,0,0) rotate(0)}15%{opacity:.75}100%{opacity:0;transform:translate3d(var(--dx),-52vh,0) rotate(260deg)}}'
 +'@keyframes x1770in{from{opacity:0;transform:translateX(calc(-50% - 7vw)) scale(1.06)}to{opacity:1;transform:translateX(-50%)}}@keyframes x1770text{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}'
 +'@keyframes x1770eye{0%{opacity:0;transform:translateX(9%) scaleY(.1)}22%{opacity:1;transform:translateX(2%) scaleY(1)}70%{opacity:1;transform:translateX(-1%) scaleY(1)}100%{opacity:0;transform:translateX(-4%) scaleY(.4)}}@keyframes x1770look{0%{background-position:100% 100%}30%{background-position:0 0}52%{background-position:100% 0}100%{background-position:100% 0}}';
 const main=r.join('\n');
 // 휴대폰 가로
 r.length=0;
 a(in_('.x-eye'),'top:max(25%,110px);width:53.6%;height:min(14.6vw,34%)');a('§','padding-top:max(8px,env(safe-area-inset-top))');a('§>*:not(:where(#r263Stage,#r600Stage,.x-stage))','max-width:30vw');a('§>h2','font-size:15px;margin-bottom:2px');a('§>.small,§>p','font-size:11px;line-height:1.4;margin-bottom:2px;max-width:21vw');a('§.x-coop .x-stage .pt','left:43%');
 a(in_('.pt')+','+in_('.x-sil'),'left:38%');
 a(row,'height:78px;gap:3px;bottom:max(6px,env(safe-area-inset-bottom));left:max(10px,env(safe-area-inset-left));right:max(10px,env(safe-area-inset-right))');a(cell,'height:68px;max-width:92px');a(pick(),'transform:translateY(-8px)');
 a(cell.split(',').map(s=>s+' strong,'+s+'>span:not(.r1046tag):not(.r1113tag)').join(','),'font-size:11px;bottom:3px');a(pick(' strong')+','+pick('>span:not(.r1046tag):not(.r1113tag)'),'font-size:11.5px');a(each('[data-x-tag]::after'),'font-size:9.5px;padding:3px 5px 0 0');
 a('§>.actions','bottom:calc(max(6px,env(safe-area-inset-bottom)) + 88px);width:44vw;right:max(16px,env(safe-area-inset-right))');a('§>.actions button','min-height:44px;padding:0 16px;font-size:13px');a('§>.actions :is(#chooseHero,#slotConfirmR73,#r600Go,#coopConnect62)','font-size:15px');
 a(in_('.info'),'width:44vw;top:6px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 140px);right:max(16px,env(safe-area-inset-right))');a(in_('.role'),'font-size:11px;letter-spacing:.12em');a(in_('.nm'),'font-size:clamp(44px,13vh,60px);margin-bottom:0');
 a(in_('.tags')+','+in_('.x-bars')+','+in_('.row.rec')+','+in_('.x-dup'),'display:none');a(in_('.row')+','+in_('p'),'font-size:11.5px;line-height:1.4;margin:0');a(in_('.x-more'),'margin-top:4px');a(in_('.x-kit'),'gap:3px 8px;grid-template-columns:minmax(0,1fr) minmax(0,1.14fr)');a(in_('.x-kit div'),'font-size:12px;gap:6px');a(in_('.x-kit kbd'),'flex-basis:20px;height:20px;font-size:10.5px');
 a('§ .coopForm62','width:44vw;right:max(16px,env(safe-area-inset-right));bottom:calc(max(6px,env(safe-area-inset-bottom)) + 138px);gap:4px 8px');a('§ .coopForm62 input','min-height:36px;margin-top:1px');a('§.x-coop .x-stage .info','top:4px;bottom:auto');a('§.x-coop .x-stage .nm','font-size:40px');
 const land='@media (max-height:520px) and (min-width:560px){'+r.join('\n')+'}';
 // 휴대폰 세로
 r.length=0;
 a('§','padding-top:max(10px,env(safe-area-inset-top))');a('§>*:not(:where(#r263Stage,#r600Stage,.x-stage))','margin-left:16px;margin-right:16px;max-width:none');a('§>h2','font-size:17px;margin-bottom:2px');a('§>.small,§>p','font-size:11.5px;line-height:1.45;max-width:80%;margin-bottom:2px');
 a(stage,'background:radial-gradient(90% 46% at 50% 30%,color-mix(in srgb,var(--c) 22%,#0b090d),#08070a 90%)');
 a(in_('.pt'),'left:50%;top:8%;bottom:auto;height:min(66%,128vw);width:auto');a('§.x-coop .x-stage .pt','top:22%');a(in_('.pt img'),'-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 24%,#000 76%,transparent 100%),linear-gradient(180deg,transparent 0,#000 12%,#000 62%,transparent 98%);mask-image:linear-gradient(90deg,transparent 0,#000 24%,#000 76%,transparent 100%),linear-gradient(180deg,transparent 0,#000 12%,#000 62%,transparent 98%)');a(in_('.x-sil'),'left:50%;top:0;height:64%');a(in_('.x-ghost'),'font-size:62vw;top:2%');
 a(in_('.x-floor'),'background:linear-gradient(180deg,#08070aee 0,#08070aa0 11%,transparent 21%,transparent 32%,#08070ad0 54%,#08070a 70%)');a(in_('.x-eye'),'top:16%;left:-2%;width:104%;height:30vw');
 a(row,'left:10px;right:10px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 56px);height:auto;display:flex;flex-wrap:wrap;justify-content:center;gap:8px 2px;align-items:flex-end');
 a(cell,'flex:0 0 calc((100% - 2px*(var(--cols) - 1))/var(--cols));width:auto;max-width:none;height:clamp(50px,10.4vh,84px)');a(pick(),'transform:translateY(-4px)');
 a(cell.split(',').map(s=>s+' strong,'+s+'>span:not(.r1046tag):not(.r1113tag)').join(','),'font-size:11px;bottom:3px;right:4%');a(pick(' strong')+','+pick('>span:not(.r1046tag):not(.r1113tag)'),'font-size:11.5px');a(each('[data-x-tag]::after'),'font-size:9.5px;padding:3px 5px 0 0');
 a('§>.actions','left:14px;right:14px;width:auto;bottom:max(10px,env(safe-area-inset-bottom));margin:0');a('§>.actions button','min-height:46px;padding:0 16px;font-size:13px');a('§>.actions :is(#chooseHero,#slotConfirmR73,#r600Go,#coopConnect62)','font-size:16px');
 a(in_('.info'),'left:18px;right:18px;width:auto;top:18%;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 74px + 2*clamp(50px,10.4vh,84px))');
 a(in_('.role'),'font-size:12px;letter-spacing:.16em');a(in_('.nm'),'font-size:clamp(50px,17vw,84px);margin-bottom:0');a(in_('.tags'),'margin-bottom:6px');a(in_('.tags span'),'font-size:11px;padding:2px 8px');
 a(in_('.row')+','+in_('p'),'font-size:12.5px;line-height:1.45;margin-bottom:2px');a(in_('.row.rec'),'display:none');a(in_('.x-more'),'margin-top:4px');a(in_('.x-bars'),'gap:10px;margin-bottom:8px');a(in_('.x-kit'),'gap:4px 10px');a(in_('.x-kit div'),'font-size:12.5px;gap:7px');a(in_('.x-kit kbd'),'flex-basis:21px;height:21px;font-size:11px');
 a('§ .coopForm62','left:14px;right:14px;width:auto;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 74px + 2*clamp(50px,10.4vh,84px));gap:6px 10px');a('§.x-coop .x-stage .info','bottom:calc(max(10px,env(safe-area-inset-bottom)) + 214px + 2*clamp(50px,10.4vh,84px))');
 const port='@media (max-width:700px) and (orientation:portrait){'+r.join('\n')+'}';
 r.length=0;a(in_('.tags')+','+in_('.x-bars')+','+in_('.x-dup'),'display:none');a('§>.small,§>p','display:none');a(in_('.nm'),'font-size:50px');a('§.x-coop .x-stage .info','display:none');
 const tiny='@media (max-width:700px) and (orientation:portrait) and (max-height:620px){'+r.join('\n')+'}';
 r.length=0;a(in_('.x-bars')+','+in_('.row.rec'),'display:none');const low='@media (min-height:521px) and (max-height:660px) and (min-width:701px){'+r.join('\n')+'}';
 const calm='@media (prefers-reduced-motion:reduce){'+P+','+P+' *:not(#_e):not(#_f),'+P+' *:not(#_e):not(#_f)::before,'+P+' *:not(#_e):not(#_f)::after{animation:none!important;transition:none!important}'+P+' .x-mote,'+P+' .x-eye{display:none!important}}';
 // 배치 창 영웅 목록 · 대기실 명단(창 전체는 그대로, 카드만)
 const Q='#panel'+N,h=Q+' .r720Heroes .r720Hero',extra=[
  Q+' .r720Heroes{padding:14px!important;border:1px solid #2a241e!important;border-radius:2px!important;background:radial-gradient(80% 90% at 50% 0,#1d181b,#0a090b 80%)!important;box-shadow:inset 0 0 0 1px #6d604c40!important}',
  h+'{position:relative;isolation:isolate;overflow:hidden;min-height:246px;padding:158px 8px 10px!important;border:1px solid #2a241e!important;border-radius:2px!important;background:#0d0b0e!important;color:#e9dcc4!important;text-align:center;display:flex!important;flex-direction:column;justify-content:flex-end;gap:4px}',
  h+' .pf{position:absolute!important;inset:0 0 auto 0;width:100%!important;height:176px!important;margin:0!important;border:0!important;border-radius:0!important;z-index:-1;background:none!important;overflow:hidden}',
  h+' .pf img{width:100%!important;height:100%!important;object-fit:cover!important;object-position:50% 20%!important;-webkit-mask-image:linear-gradient(180deg,#000 55%,transparent);mask-image:linear-gradient(180deg,#000 55%,transparent)}',
  h+' b{font:700 16px/1.2 "SWGate","Nanum Myeongjo",serif!important;color:#fbf3e3!important;text-shadow:0 1px 5px #000}',h+' span:not(.pf){color:#c9bba4!important}',h+' span.st{color:var(--c)!important}',
  h+' button{border-radius:0!important;background:#1b1619!important;border:1px solid color-mix(in srgb,var(--c) 60%,#2b2520)!important;color:#f3e8d3!important}',h+' button:disabled{opacity:.75!important;color:#c9bba4!important}',
  h+'.main,'+h+'.placed{border-color:var(--c)!important}',
  Q+' .coopRoster62 .x-who{display:inline-flex!important;align-items:center;gap:8px;white-space:nowrap}',Q+' .coopRoster62 .x-face{width:44px;height:44px;object-fit:cover;object-position:50% 22%;clip-path:polygon(14% 0,100% 0,86% 100%,0 100%);flex:0 0 44px}'].join('\n');
 const fonts='@font-face{font-family:"SWBrush";src:url("'+U(ROOT+'brush.woff2')+'") format("woff2");font-display:swap}@font-face{font-family:"SWGate";src:url("'+U(ROOT+'gate.woff2')+'") format("woff2");font-display:swap}';
 return [fonts,kf,main,low,land,port,tiny,calm,extra].join('\n');}
function css(){if(document.getElementById('r1770Css'))return;const s=document.createElement('style');s.id='r1770Css';s.textContent=sheet();document.head.appendChild(s);}
// ── 어느 창·어느 영웅 ──
const panel=()=>document.getElementById('panel');
function find(p){const s=p.querySelector('#heroRowR101 .heroRowR101'),c=p.querySelector('.cards'),v=p.querySelector('.r600Heroes');
 if(s&&s.querySelector('[data-hero]'))return {kind:'start',row:s,stage:p.querySelector('#r263Stage')};
 if(c&&c.querySelector('[data-hero]')&&p.querySelector('#chooseHero'))return {kind:'change',row:c,stage:p.querySelector('#r263Stage')};
 if(v&&v.querySelector('[data-r600hero]'))return {kind:'survival',row:v,stage:p.querySelector('#r600Stage')};
 if(p.querySelector('#coopHero62'))return {kind:'coop',row:p.querySelector('.x-row'),stage:p.querySelector('.x-stage')};return null;}
function idOf(b){if(!b)return null;const d=b.dataset;if(d.r1176==='3d')return 'ego3d';if(d.egoR1046||d.r600hero==='ego')return 'ego';if(d.personaR1113)return 'persona';return d.hero||d.r600hero||d.xPick||null;}
const look=()=>G(()=>window.__STORYWORLD_EGO_FORM_R1176__.look(),'2d')==='3d'?'ego3d':'ego';
// R2980 지금 조종하는 영웅의 그림 열쇠. EGO·페르소나는 player.hero 가 환도·라우렌이라 그 값만 보면 바탕 영웅 그림이 나온다 → 영웅 그림을 쓰는 창은 이것을 묻는다
// R2981: 숨은 영웅의 보스 등장 컷신(R568) 그림 — hero 는 전신 원화, back 은 뒷모습에서 몸이 든 자리. R2982: EGO 뒷모습은 새 3D 모델의 뒤를 크게 찍은 한 장(앞 원화와 같은 두건·깃 망토, tools/r2982)
const EGO_CINE=F({hero:'assets/r1046/ego-cutin.webp',back:F({path:'assets/r2982/ego-back.webp',x:4,y:4,w:674,h:857})});
const CINE=F({ego:EGO_CINE,ego3d:EGO_CINE,persona:F({hero:'assets/r1174/persona-awake.webp',back:F({path:'assets/r1104b/persona-walk-rear.webp',x:664,y:60,w:205,h:418})})});
const who=()=>{const h=G(()=>player.hero,null);if(h==='lauren'&&G(()=>window.__STORYWORLD_PERSONA_HERO_R1113__.formActive(),false))return 'persona';if(h==='hwando'&&G(()=>window.__STORYWORLD_EGO_SOVEREIGN_R1046__.formActive(),false))return look();return H[h]?h:null;};
let want=null;// 방금 누른 숨은 영웅(창이 다시 그려져 그 칸이 아직 안 끼워진 순간에도 바탕 영웅이 비치지 않게)
function current(v){const cells=[...v.row.children],lit=b=>b.classList.contains('selected')||b.classList.contains('sel'),on3=cells.find(b=>b.classList.contains('r1176on'));
 let id=idOf(on3||cells.find(b=>lit(b)&&!b.classList.contains('r1113under')&&!b.classList.contains('r1176dim'))||cells.find(lit));if(id==='ego'&&!on3)id=look();
 if(want&&H[want]&&H[id]&&baseOf(id)===baseOf(want))return want;return H[id]?id:null;}
// 창이 다시 그려지면 EGO·페르소나 칸은 각자의 주기 점검(0.2~0.5초) 뒤에야 끼워져 줄이 밀렸다 → 빠져 있으면 그 자리에서 바로 끼우게 부른다
function hidden(v){if(v.kind!=='start'&&v.kind!=='change')return;const E=window.__STORYWORLD_EGO_SOVEREIGN_R1046__,Q=window.__STORYWORLD_PERSONA_HERO_R1113__,W=window.__STORYWORLD_EGO_FORM_R1176__;
 if(G(()=>E.unlocked(),false)&&!v.row.querySelector('[data-ego-r1046]'))G(()=>E.refresh());if(G(()=>Q.unlocked(),false)&&!v.row.querySelector('[data-persona-r1113]'))G(()=>Q.refresh());
 if(v.row.querySelector('[data-ego-r1046]')&&!v.row.querySelector('[data-r1176="3d"]'))G(()=>W.refresh());}
// ── 무대·카드 꾸미기(되풀이해도 같은 결과) ──
function hires(img,src,id){if(!img)return;const old=img.getAttribute('src');if(img.dataset.x1770===id&&(old===src||img.dataset.x1770bad===id))return;/* 다른 덧씌우기가 작은 그림으로 되돌려 놓으면 다시 큰 그림으로 */img.dataset.x1770=id;if(old&&src.includes('/art-'))img.style.setProperty('--lo','url("'+old+'")');/* 큰 그림을 읽는 동안 이미 있는 작은 초상이 비친다 */img.onerror=()=>{img.onerror=null;img.dataset.x1770bad=id;stats.fallbacks++;if(old)img.src=old;};if(old!==src)img.src=src;}
function thumbs(v,cur){for(const b of v.row.children){const id=idOf(b),on=id===cur;if(b.classList.contains('x-on')!==on)b.classList.toggle('x-on',on);if(!H[id])continue;hires(b.querySelector('img'),U(face(id)),id);if(b.style.getPropertyValue('--c')!==H[id].c){b.style.setProperty('--c',H[id].c);b.style.setProperty('--l',H[id].l);b.style.setProperty('--b',H[id].b||.9);}
  const tag=/^(ego|persona)/.test(id)?'숨은 영웅':'';if((b.dataset.xTag||'')!==tag){if(tag)b.dataset.xTag=tag;else delete b.dataset.xTag;}}
 const n=v.row.children.length,cols=String(Math.max(4,Math.ceil(n/2)));if(v.row.style.getPropertyValue('--cols')!==cols)v.row.style.setProperty('--cols',cols);}
function more(id){const def=D()[baseOf(id)]||{},h=H[id],b=bars(def,D()),bar=(n,x)=>'<div>'+n+'<u><i style="--v:'+x+'"></i></u></div>',k=(key,t)=>'<div><kbd>'+key+'</kbd><span title="'+esc(t)+'">'+esc(t)+'</span></div>';
 return '<div class="x-bars">'+bar('위력',b.power)+bar('속도',b.speed)+bar('사거리',b.range)+'</div><div class="x-kit">'+k('Q',h.q||def.special||'')+k('W',h.w)+k('E',h.e)+k('R',h.r)+'<div class="x-sig"><kbd>'+'확률 패시브'+'</kbd><span>'+esc(h.sig)+'</span></div></div>';}
let last=null,lastAt=0;
function stageOn(v,id){const st=v.stage,h=H[id];if(!st||!h)return;const p=panel();
 for(const el of [p,st]){if(el.style.getPropertyValue('--c')!==h.c||el.style.getPropertyValue('--l')!==h.l){el.style.setProperty('--c',h.c);el.style.setProperty('--l',h.l);el.style.setProperty('--d',h.d);}}
 const info=st.querySelector('.info'),img=st.querySelector('.pt img'),name=st.querySelector('.nm');if(img)hires(img,U(art(id)),id);
 if(baseOf(id)!==id&&name&&(id==='persona')&&name.textContent!=='페르소나'){name.textContent='페르소나';const r=st.querySelector('.role');if(r)r.textContent=G(()=>window.__STORYWORLD_PERSONA_HERO_R1113__.profile.role,'');}
 if(info&&info.dataset.x1770!==id){info.dataset.x1770=id;info.querySelector('.x-more')?.remove();const m=document.createElement('div');m.className='x-more';m.innerHTML=more(id);info.appendChild(m);}
 if(info)for(const r of info.querySelectorAll('.row,p')){const dup=/^Q/.test(r.textContent||'');if(r.classList.contains('x-dup')!==dup)r.classList.toggle('x-dup',dup);}
 if(!st.querySelector('.x-back')||st.dataset.x1770!==id){st.dataset.x1770=id;for(const x of st.querySelectorAll('.x-back,.x-floor,.x-mote,.x-eye'))x.remove();
  const nm=name?.textContent||D()[baseOf(id)]?.name||'';st.insertAdjacentHTML('afterbegin','<div class="x-back" aria-hidden="true"><div class="x-sil"></div><div class="x-ghost">'+esc(nm)+'</div></div><div class="x-floor" aria-hidden="true"></div><div class="x-eye" aria-hidden="true"><i></i></div>'
   +Array.from({length:7},(_,i)=>'<i class="x-mote" aria-hidden="true" style="left:'+(12+i*37%52)+'%;animation-duration:'+(6+i*13%5)+'s;animation-delay:'+(-(i*17%9))+'s;--dx:'+(i*29%90-45)+'px"></i>').join(''));
  st.style.setProperty('--sil','url("'+U(silOf(id))+'")');stats.staged++;
  const t=G(()=>performance.now(),0),changed=last!==null&&last!==id;st.classList.remove('x-swap');if(changed){stats.swaps++;lastAt=t;}
  // 들어오는 중에 무대가 다시 그려지면(R263·R101 이 같은 영웅을 한 번 더 그림) 처음부터 다시 하거나 끊기지 않고 지나간 만큼 건너뛰어 잇는다
  if(lastAt&&t-lastAt<800&&!still())enter(st,id,t-lastAt);last=id;}
 const gh=st.querySelector('.x-ghost'),gt=name?.textContent;if(gh&&gt&&gh.textContent!==gt)gh.textContent=gt;/* R2980: EGO 이름은 무대를 만든 뒤에 바뀐다 → 뒤 붓글씨에 '환도'가 남지 않게 */}
const seen=new Map();function warm(path){if(seen.has(path))return seen.get(path);const im=new Image();im.decoding='async';const q=new Promise(r=>{im.onload=()=>r(true);im.onerror=()=>r(false);});im.src=U(path);const o={q,im};seen.set(path,o);q.then(ok=>{o.ok=ok;});return o;}
// 눈은 미리 읽혔을 때만 띄운다(늦게 뜨는 눈은 오히려 걸리적거린다)
function enter(st,id,ago){const e=warm(eyeOf(id));st.style.setProperty('--sk','-'+Math.round(ago)+'ms');st.classList.add('x-swap');const eye=st.querySelector('.x-eye');if(e.ok&&eye){st.style.setProperty('--eye','url("'+U(eyeOf(id))+'")');if(ago<1)stats.eyes++;}else if(eye)eye.style.display='none';}
function coopBuild(p){const sel=p.querySelector('#coopHero62');if(!sel||p.querySelector('.x-row'))return;stats.coop++;p.classList.add('x-coop');const lab=sel.closest('label');if(lab)lab.classList.add('x-hide');sel.tabIndex=-1;
 const st=document.createElement('div');st.className='x-stage';const row=document.createElement('div');row.className='x-row';row.setAttribute('role','group');row.setAttribute('aria-label','영웅');
 for(const o of sel.options){if(!H[o.value])continue;const b=document.createElement('button');b.type='button';b.dataset.xPick=o.value;b.innerHTML='<img alt=""><span>'+esc(o.textContent)+'</span>';b.querySelector('img').src=U('assets/r108/heroes/'+o.value+'.webp');b.onclick=()=>{sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));coopPaint(p);};row.appendChild(b);}
 p.append(st,row);coopPaint(p);}
function coopPaint(p){const sel=p.querySelector('#coopHero62'),id=sel?.value,st=p.querySelector('.x-stage');if(!H[id]||!st)return;for(const b of p.querySelectorAll('.x-row>button')){b.classList.toggle('selected',b.dataset.xPick===id);b.setAttribute('aria-pressed',String(b.dataset.xPick===id));}
 const d=D()[id]||{};st.innerHTML='<div class="pt"><img alt="'+esc(d.name)+'" src="'+esc(U('assets/r108/heroes/'+id+'.webp'))+'"></div><div class="info"><div class="role">'+esc(G(()=>window.__STORYWORLD_HEROES_R108__.roles[id],''))+'</div><div class="nm">'+esc(d.name)+'</div></div>';delete st.dataset.x1770;apply();}
function faces(p){const all=D(),byName={};for(const id in all)byName[all[id].name]=id;byName.EGO='ego';byName['페르소나']='persona';
 for(const li of p.querySelectorAll('.coopRoster62 li')){if(li.querySelector('.x-face'))continue;const s=[...li.querySelectorAll('span')].find(x=>byName[x.textContent]);if(!s)continue;const im=document.createElement('img');im.className='x-face';im.alt='';im.onerror=()=>im.remove();im.src=U(face(byName[s.textContent]));s.classList.add('x-who');s.prepend(im);}
 for(const c of p.querySelectorAll('.r720Heroes .r720Hero')){const n=c.querySelector('b')?.textContent||'',id=byName[n]||(/EGO/.test(n)?'ego':null),im=c.querySelector('img');if(id&&im){hires(im,U(face(id)),id);if(c.style.getPropertyValue('--c')!==H[id].c)c.style.setProperty('--c',H[id].c);}}}
let busy=false,openKind=null;
function apply(){if(busy)return;const p=panel();if(!p)return;busy=true;try{
 if(!on){if(p.classList.contains('r1770'))p.classList.remove('r1770','x-coop');return;}
 if(p.querySelector('#coopHero62')&&!p.querySelector('.x-row')){css();busy=false;coopBuild(p);return;}
 const v=find(p);if(!v){if(p.classList.contains('r1770')){p.classList.remove('r1770','x-coop');for(const k of ['--c','--l','--d'])p.style.removeProperty(k);}if(openKind){openKind=null;last=null;want=null;}if(p.querySelector('.coopRoster62,.r720Heroes')){css();faces(p);}return;}
 css();if(v.kind!=='coop'&&p.classList.contains('x-coop'))p.classList.remove('x-coop');if(!p.classList.contains('r1770'))p.classList.add('r1770');if(openKind!==v.kind){openKind=v.kind;stats.opened++;last=null;setTimeout(ahead,500);}
 hidden(v);const id=current(v);thumbs(v,id);if(id)stageOn(v,id);
 }catch(e){fail(e);}finally{busy=false;if(ob)ob.takeRecords();}}
// 창을 연 뒤 한가할 때 눈·큰 초상을 한 장씩 미리 읽는다(창이 닫히면 멈춤)
async function ahead(){try{const p=panel(),v=p&&find(p);if(!v)return;const ids=[...v.row.children].map(idOf).filter(id=>H[id]),i=ids.indexOf(last),order=[...ids.slice(Math.max(0,i)),...ids.slice(0,Math.max(0,i))];for(const f of [eyeOf,art])for(const id of order){if(!openKind)return;await warm(f(id)).q;}}catch(e){fail(e);}}
function move(d){const p=panel(),v=p&&p.classList.contains('r1770')&&find(p);if(!v)return false;const cells=[...v.row.children].filter(b=>b.getClientRects().length&&H[idOf(b)]);const i=cells.findIndex(b=>idOf(b)===last),n=step(cells.length,i,d);if(n<0)return false;cells[n].click();return true;}
const openNow=()=>{const m=document.getElementById('modal');return on&&!!openKind&&!!m&&!m.classList.contains('hidden')&&!!panel()?.classList.contains('r1770');};
function onKey(e){try{if(!openNow()||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName||''))return;const d=e.code==='ArrowRight'?1:e.code==='ArrowLeft'?-1:0;if(!d)return;if(move(d)){stats.keys++;e.preventDefault();e.stopImmediatePropagation();}}catch(x){fail(x);}}
let touch=null;
function onDown(e){touch=null;if(!openNow()||e.touches?.length!==1||e.target?.closest?.('button,input,select,label,a'))return;const t=e.touches[0];touch={x:t.clientX,y:t.clientY};}
function onUp(e){try{const s=touch;touch=null;if(!s||!openNow())return;const t=e.changedTouches?.[0];if(!t)return;const dx=t.clientX-s.x,dy=t.clientY-s.y;if(Math.abs(dx)>=46&&Math.abs(dx)>Math.abs(dy)*1.6&&move(dx<0?1:-1))stats.swipes++;}catch(x){fail(x);}}
let outer=null;
function onPick(e){try{const b=e.target?.closest?.('#panel [data-r1176],#panel [data-ego-r1046],#panel [data-persona-r1113],#panel [data-hero],#panel [data-r600hero]');if(!b)return;
 if(outer&&outer!==e&&outer.eventPhase!==0)return;/* 숨은 영웅 칸이 바탕 영웅 칸을 대신 누르는 중첩 누르기 */outer=e;want=idOf(b);}catch(x){fail(x);}}
let ob=null;
function install(){const p=panel();if(!p||typeof MutationObserver!=='function')return;
 ob=new MutationObserver(()=>{if(!busy)apply();});ob.observe(p,{childList:true,subtree:true,attributes:true,attributeFilter:['class','src']});
 document.addEventListener('click',onPick,true);window.addEventListener('keydown',onKey,true);p.addEventListener('touchstart',onDown,{passive:true});p.addEventListener('touchend',onUp,{passive:true});apply();}
try{install();}catch(e){fail(e);}
function set(v){on=v!==false&&v!=='off';G(()=>localStorage.setItem(KEY,on?'on':'off'));apply();return on;}
window.__STORYWORLD_HERO_GATE_R1770__=F({revision:REV,table:H,who,cine:CINE,bars,step,art,face,sheet,apply,move,set,inspect:()=>({revision:REV,on,open:openKind,hero:last,want,stats:{...stats},lastError})});
})();
