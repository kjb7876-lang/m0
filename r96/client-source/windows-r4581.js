// R4581 — 강화 창·경계의 제단·지역 창 다시 짜기. 사용자 2027-01-01 13:49Z 카드 "넣고 약한 창부터 넓히기"(R4580 황금실 창을 본 뒤, 다음으로 약한 창 셋).
//  · 강화 창: 포인트가 두 번 보이고 붉은 '+1' 이 서른 개 가까이 줄지어 섰다 / 설명과 막대가 목록을 밀어냈다 / 한 마디가 길어 옆이 통째로 빈 종이였다 / 안 눌리는 까닭이 없었다.
//    → 남은 포인트 한 번, 단추에는 드는 점수, 안 눌리는 줄에는 까닭(최대·보유·레벨·사몽), 마디는 창 너비를 다 쓰고 두 칸, 규칙은 아래에 접어 둠. 누르던 단추와 보던 자리를 놓치지 않음.
//  · 경계의 제단: 글 덩이와 차례 없는 단추 여섯 → 지금 쉼터 그림과, 고를 것마다 지금 상태를 적은 줄 목록.
//  · 지역 창: 같은 일을 하는 이동 단추 둘과 옛 그림, 기계 말투 → 지금 맵 사진, 이동 단추 하나, 읽히는 문장.
//  · 기억의 기록(R4582): 카드마다 같은 두 줄(부 이름·화자)이 되풀이되고 그림도 내용도 없었고, 읽고 나오면 맨 위로 돌아갔다
//    → 부 이름과 화자는 마디에 한 번, 줄마다 그 지역 사진과 원문 첫머리, 가장 멀리 간 기억 하나만 크게, 읽고 나오면 보던 자리.
//  · 명령·비용·저장·단축키는 그대로다. 엔진이 만든 단추를 옮겨 쓰기만 한다. 뼈대가 다르거나 한지 창(R1086·R2293)이 꺼져 있으면 예전 창 그대로.
//  · 끄기: localStorage['storyworld.r4581.windows']='off'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_WINDOWS_R4581__)return;
const REV='R4582-windows-2',KEY='storyworld.r4581.windows',D=document,A='./assets/r2293/',$=id=>D.getElementById(id);
const INK='#1e1a18',INK2='#3a322c',MUTE='#544a41',LINE='#8a7c68',LIGHT='#f1e8d3',SEAL='#a83224',HAND='3px 5px 3px 6px/5px 3px 6px 3px',BR='"SWCraft","Nanum Myeongjo",serif',OUT='cubic-bezier(.23,1,.32,1)';
const stats={upgrades:0,altar:0,region:0,journal:0,errors:0};let on=true,last='';const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fail=e=>{stats.errors++;last=String(e&&e.message||e).slice(0,200);};
if(G(()=>localStorage.getItem(KEY),null)==='off')on=false;
// ── 순수 ──
const josa=(w,a,b)=>{const c=String(w).trim().charCodeAt(String(w).trim().length-1)-0xac00;return w+(c>=0&&c<11172&&c%28?a:b);};
/** 모음 줄의 한 줄 설명을 문장으로. card = 낱장 카드의 전체 글 */
function plain(s,card){s=String(s||'').replace(/\s*\(\d+점\)\s*$/,'').replace(/\s*\(지금\s+0%\)/,'').trim();let m;
 if(/^최대 체력 777 유지/.test(s)&&(m=String(card||'').match(/받는 피해가 약 [\d.]+% 줄고 체력을 \d+ 회복합니다/)))return m[0]+'.';
 if(m=s.match(/^범위 ×(\d+(?:\.\d+)?) → ×(\d+(?:\.\d+)?)\.?$/))return '범위가 '+m[1]+'배에서 '+m[2]+'배로 넓어집니다.';
 if(m=s.match(/^단계마다 (.+?) \+([\d.]+%)\.?$/))return '단계마다 '+josa(m[1],'이','가')+' '+m[2]+' 오릅니다.';
 if(m=s.match(/^(.+?) ([\d.]+%) 감소\.?$/))return josa(m[1],'이','가')+' '+m[2]+' 줄어듭니다.';
 return s;}
/** 단추에 쓸 말과 눌리는지: 드는 점수, 아니면 안 눌리는 까닭 */
function state(title,text,disabled,pts){const t=String(text||''),r=String(title||'').match(/(\d+)(?:단계)?\s*\/\s*(\d+|∞)/),n=r?+r[1]:0,max=r&&r[2]!=='∞'?+r[2]:Infinity,c=+((t.match(/강화 비용 (\d+)점/)||[])[1]||NaN);let m;
 if(n>=max)return {t:max===1?'보유':'최대',can:false,n,kind:'max'};
 if(disabled){if(m=t.match(/레벨 (\d+) 해금/))return {t:'레벨 '+m[1],can:false,n,kind:'level'};if(/사몽 루트를 시작/.test(t))return {t:'사몽',can:false,n,kind:'dream'};if(m=t.match(/보스[^.]*?(\d+)/))if(!(pts<c))return {t:'보스 '+m[1],can:false,n,kind:'boss'};}
 if(!Number.isFinite(c))return {t:disabled?'잠김':'올리기',can:!disabled,n,kind:'other'};
 return {t:c+'점',can:!disabled&&pts>=c,n,cost:c,kind:disabled||pts<c?'short':'can'};}
/** 기억의 첫머리: 단계 이름만 적힌 마디는 건너뛰고, 첫 문장이 너무 짧으면 다음 문장까지. 글자는 고치지 않는다 */
function lead(paras,min=14){const L=(Array.isArray(paras)?paras:[]).map(x=>String(x||'').replace(/\s+/g,' ').trim()).filter(Boolean),p=L.find(x=>/[.?!…]["”’']?(?:\s|$)/.test(x))||L[0]||'',S=p.match(/.+?[.?!…]+["”’']?(?=\s|$)/g);if(!S)return p;let o='';for(const x of S){o+=x;if(o.trim().length>=min)break;}return o.trim();}
/** '제1부 — 마지막 수호자 EGO' → ['제1부','마지막 수호자 EGO'] */
const split=c=>{const m=String(c||'').match(/^(.*?)\s+—\s+(.+)$/);return m?[m[1],m[2]]:['',String(c||'')];};
/** 마디를 대표하는 화자: 절반 넘게 말한 사람. 없으면 빈 글(줄마다 적는다) */
const voice=L=>{const n={};for(const x of L)n[x]=(n[x]||0)+1;return Object.keys(n).find(k=>k&&n[k]*2>L.length)||'';};
// ── 모양 ──
const P='html.r2293.r1085Ink.r1086Hanji:not(#_1):not(#_2):not(#_3):not(#_4):not(#_5) #panel.r2293P ',R=(root,s,b)=>s.split('|').map(x=>P+root+(x.trim()?' '+x.trim():'')).join(',')+'{'+b.split(';').filter(Boolean).map(x=>x+'!important').join(';')+'}';
const PAPER=`min-width:0;margin:0;font-weight:700;color:${INK};background:#f7f0df73;border:1px solid ${LINE};border-radius:${HAND};box-shadow:none;opacity:1`,LINK=`min-width:0;margin:0;padding:3px 2px;font-size:14.5px;font-weight:400;color:${INK2};background:none;border:0;box-shadow:none;opacity:1;text-decoration:underline;text-decoration-color:${LINE}99;text-underline-offset:4px`;
const css=()=>{const B='#r115Book.r4581',V='#r4581Altar',Z='#r4581Region',H='details.r4581',J='#r4582Book',N='#r4582Now',T='#r4582Lead';return [
 // 강화: 맨 위 한 줄에 남은 포인트 · 자동 · 보기
 R('h2.r4581','.r222pts','display:none'),
 R(B,'','margin:0;padding:0;border:0;background:none;overflow-anchor:none'),R(B,'.r115top>b|.r115top>span:not(.r115tabs)|.r115chips|.lv|.r222why','display:none'),
 R(B,'.r115top','display:flex;flex-wrap:wrap;align-items:center;gap:8px 26px;margin:-8px 0 14px;padding:0'),
 R(B,'#r4581Lead','display:flex;align-items:baseline;gap:10px;min-width:0;margin:0 auto 0 0;font-size:16px;word-break:keep-all'),
 R(B,'#r4581Lead b',`font:400 32px/1.15 ${BR};color:${SEAL};font-variant-numeric:tabular-nums`),R(B,'#r4581Lead.none b',`color:${MUTE}`),R(B,'#r4581Lead em',`font-style:normal;font-size:14.5px;color:${MUTE}`),
 R(B,'#r237Auto',`display:inline-flex;align-items:center;gap:10px;min-height:36px;min-width:0;margin:0;padding:0;font-size:15px;font-weight:400;color:${INK};background:none;border:0;box-shadow:none;opacity:1`),
 R(B,'#r237Auto::before',`content:"";box-sizing:border-box;flex:0 0 auto;width:42px;height:22px;border:1.5px solid ${LINE};border-radius:12px 11px 12px 10px;background:radial-gradient(circle 6.5px at 11px 50%,${LINE} 94%,#0000)`),
 R(B,'#r237Auto[aria-checked=true]::before',`border-color:${INK};background:radial-gradient(circle 7px at calc(100% - 11px) 50%,${LIGHT} 94%,#0000),${INK2}`),
 R(B,'.r115tabs','display:flex;gap:16px;margin:0'),R(B,'.r115tabs button',`min-height:36px;min-width:0;margin:0;padding:2px 2px 4px;font-size:15px;font-weight:400;color:${MUTE};background:none;border:0;border-bottom:2px solid #0000;border-radius:0;box-shadow:none;opacity:1`),
 R(B,'.r115tabs button.on',`color:${INK};font-weight:700;border-bottom-color:${SEAL}`),
 // 마디: 창 너비를 다 쓴다
 R(B,'.r115groups:not([style*="none"])','display:block'),R(B,'section','margin:0 0 22px;padding:0;border:0;background:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 44px'),
 R(B,'section.w3','grid-template-columns:repeat(6,minmax(0,1fr));gap:0 30px'),R(B,'section.w3 .r115row','grid-column:span 2'),/* 끝줄에 둘이 남으면 반씩, 하나가 남으면 한 줄을 다 쓴다(빈 종이가 안 남게) */R(B,'section.w3 .r115row:nth-child(3n):last-child|section.w3 .r115row:nth-child(3n+2):nth-last-child(2)','grid-column:span 3'),R(B,'section.w3 .r115row:nth-child(3n+2):last-child','grid-column:1/-1;grid-template-columns:42px calc((100% - 60px)/3 - 124px) 58px 1fr'),R(B,'section.w3 .r115row','grid-template-columns:42px minmax(0,1fr) 58px;grid-template-areas:"i n b" "i t t";align-content:start'),R(B,'section.w3 .r115row img|section.w3 .r115row>i','align-self:start'),R(B,'section.w3 .r115row button','width:58px;min-height:32px;padding:2px'),R(B,'section.w3 .nm','align-self:center'),
 R(B,'h4',`grid-column:1/-1;display:flex;align-items:baseline;gap:12px;margin:6px 0 0;padding:0 0 6px;font-size:18px;line-height:1.3;border:0;border-bottom:1px solid ${LINE}66;border-image:none`),R(B,'h4 small',`font-size:14px;color:${MUTE}`),R(B,'h4 .why',`margin-left:auto;font-size:14px;font-weight:400;color:${SEAL}`),
 R(B,'.r115row',`display:grid;grid-template-columns:42px minmax(0,1fr) 66px;grid-template-areas:"i n b" "i t b";align-items:start;align-content:center;gap:1px 12px;min-width:0;min-height:66px;margin:0;padding:9px 0;border:0;border-bottom:1px solid ${LINE}40;background:none`),
 R(B,'.r115row img|.r115row>i','align-self:center'),R(B,'.r115row.shut img|.r115row.shut>i','opacity:.5'),
 R(B,'.nm','grid-area:n;min-width:0;font-size:16px;line-height:1.35;white-space:normal'),R(B,'.nm .pre','display:none'),R(B,'.nm[data-st]::after',`content:attr(data-st);margin-left:8px;font-size:14px;font-weight:400;color:${SEAL};white-space:nowrap`),R(B,'.r115row.shut .nm::after',`color:${MUTE}`),
 R(B,'.ln',`grid-area:t;display:block;overflow:visible;-webkit-line-clamp:none;font-size:14px;line-height:1.5;color:${MUTE};word-break:keep-all;text-wrap:pretty`),
 // 단추 글은 data-t 로 쓴다(R222 가 단추의 글을 다시 쓰므로 그 글은 접어 둔다)
 R(B,'.r115row button',`grid-area:b;align-self:center;justify-self:end;width:66px;min-height:38px;padding:4px 2px;font-size:0;white-space:nowrap;${PAPER}`),R(B,'.r115row button::after','content:attr(data-t);font-size:15px;line-height:1.3'),
 R(B,'.r115row button:disabled',`font-weight:400;color:${MUTE};background:none;border-color:#0000`),R(B,'.r115row.short button',`border-color:${LINE}59`),
 '@media (hover:hover){'+R(B,'.r115row button:not(:disabled):hover',`color:${LIGHT};background:${INK2};border-color:${INK2}`)+R(B,'.r115tabs button:hover',`color:${INK}`)+'}',
 // 규칙: 맨 아래에 접어 둠
 R(H,'','margin:4px 0 0;padding:0;border:0;background:none'),R(H,'summary',`display:inline-flex;align-items:center;min-height:40px;position:relative;padding:0 32px 0 0;font-size:15px;font-weight:700;color:${INK2};background:none;border:0;cursor:pointer`),
 R(H,'>:not(summary):not([hidden])',`display:block;max-width:44em;margin:0 0 10px;font-size:14.5px;line-height:1.7;color:${INK2};word-break:keep-all`),
 R('.actions.r4581','',`display:flex;flex-wrap:wrap;gap:2px 24px;margin:6px 0 0;padding:10px 0 0;border:0;border-top:1px solid ${LINE}66`),R('.actions.r4581','button',`min-height:38px;${LINK}`),
 '@media (hover:hover){'+R('.actions.r4581','button:hover',`color:${SEAL};text-decoration-color:currentColor`)+'}',
 // 제단
 R(V,'','display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 30px;align-items:center;margin:0;padding:0 0 4px;border:0;background:none'),
 R(V,'figure|','margin:0') ,R(V,'.pic|',''),
 ...[V,Z].flatMap(X=>[R(X,'figure','margin:0;min-width:0'),R(X,'figure img',`display:block;width:100%;height:auto;aspect-ratio:16/11;object-fit:cover;margin:0;border:0;background:none;filter:none;-webkit-mask:url("${A}wash-card.webp") 40% 50%/112% 100% no-repeat;mask:url("${A}wash-card.webp") 40% 50%/112% 100% no-repeat`),R(X,'figcaption',`margin:10px 4px 0;font-size:15px;line-height:1.6;color:${INK2};word-break:keep-all`),R(X,'figcaption b','display:block;font-size:17px')]),
 R(V,'.actions','display:block;margin:0;padding:0'),
 R(V,'button.row',`display:grid;grid-template-columns:minmax(0,1fr);gap:1px;width:100%;min-height:62px;margin:0;padding:9px 12px;text-align:left;color:${INK};background:none;border:0;border-bottom:1px solid ${LINE}59;border-radius:0;box-shadow:none;opacity:1;cursor:pointer`),
 R(V,'button.row b','font-size:17px;line-height:1.35;font-weight:700;color:inherit'),R(V,'button.row span',`font-size:14.5px;line-height:1.45;font-weight:400;color:${MUTE};word-break:keep-all`),R(V,'button.row em',`font-style:normal;font-weight:700;color:${INK}`),R(V,'button.row em.hot',`color:${SEAL}`),
 R(V,'button.row:disabled',`color:${MUTE};cursor:default`),
 '@media (hover:hover){'+R(V,'button.row:not(:disabled):hover',`background:linear-gradient(90deg,#f7f0df99,#f7f0df00)`)+R(V,'button.row:not(:disabled):hover b',`color:${SEAL}`)+'}',
 // 지역
 R(Z,'','display:grid;grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:0 34px;align-items:center;margin:0;padding:0 0 4px'),
 R(Z,'figure.storyArt','display:block;min-height:0;border:0;border-image:none;outline:0;box-shadow:none;background:none;-webkit-mask:none;mask:none'),R(Z,'figure.r1269Locked img','filter:grayscale(1) brightness(.5) blur(5px)'),
 R(Z,'.part',`margin:0 0 12px;font-size:16px;line-height:1.5;color:${INK2};word-break:keep-all`),R(Z,'.part b',`margin-right:10px;color:${SEAL}`),
 R(Z,'dl',`display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 18px;margin:0;padding:0;border-top:1px solid ${LINE}59`),R(Z,'dt|dd',`margin:0;padding:8px 0;font-size:15px;line-height:1.5;border-bottom:1px solid ${LINE}40;word-break:keep-all`),R(Z,'dt',`color:${MUTE};white-space:nowrap`),R(Z,'dd',`color:${INK}`),R(Z,'dd i',`margin-left:10px;font-style:normal;font-size:14px;color:${MUTE}`),
 R(Z,'.actions','display:grid;grid-template-columns:repeat(4,auto) 1fr;justify-items:start;align-items:center;gap:8px 22px;margin:18px 0 0;padding:0'),R(Z,'.actions button',`min-height:38px;${LINK}`),
 R(Z,'.actions button.go',`grid-column:1/-1;order:-1;min-height:54px;min-width:210px;margin:0 0 0 -8px;padding:6px 56px 10px 34px;font:400 25px/1.2 ${BR};color:${LIGHT};-webkit-text-fill-color:currentColor;text-decoration:none;background:url("${A}stroke.webp") center/100% 100% no-repeat;border:1px solid #0000;border-radius:0;box-shadow:none;opacity:1`),
 '@media (hover:hover){'+R(Z,'.actions button:not(.go):hover',`color:${SEAL};text-decoration-color:currentColor`)+R(Z,'.actions button.go:hover','color:#fff7e4')+'}',
 // 기억의 기록
 R(T,'','display:flex;flex-wrap:wrap;align-items:center;gap:6px 26px;margin:-8px 0 16px;padding:0'),R(T,'.sum','display:flex;align-items:baseline;gap:10px;margin:0 auto 0 0;font-size:16px;white-space:nowrap'),R(T,'.sum b',`font:400 32px/1.15 ${BR};color:${SEAL};font-variant-numeric:tabular-nums`),R(T,'.sum em',`font-style:normal;font-size:15px;color:${MUTE}`),
 R(T,'.tabs','display:flex;gap:18px;margin:0'),R(T,'button',`min-height:36px;min-width:0;margin:0;padding:2px 2px 4px;font-size:15px;font-weight:400;color:${MUTE};background:none;border:0;border-bottom:2px solid #0000;border-radius:0;box-shadow:none;opacity:1`),R(T,'button.on',`color:${INK};font-weight:700;border-bottom-color:${SEAL};cursor:default`),R(T,'#r169BookBtn',`color:${INK2};text-decoration:underline;text-decoration-color:${LINE}99;text-underline-offset:4px`),
 R(N,'','display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:0 34px;align-items:center;margin:0 0 20px;padding:0'),R(N,'img',`display:block;width:100%;height:auto;aspect-ratio:2/1;object-fit:cover;margin:0;border:0;background:none;filter:none;-webkit-mask:url("${A}wash-card.webp") 40% 50%/112% 100% no-repeat;mask:url("${A}wash-card.webp") 40% 50%/112% 100% no-repeat`),
 R(N,'.k',`margin:0;font-size:14.5px;color:${SEAL}`),R(N,'h3',`margin:2px 0 8px;padding:0;border:0;font:400 38px/1.25 ${BR};color:${INK};word-break:keep-all`),R(N,'.say',`margin:0;font-size:16px;line-height:1.7;color:${INK2};word-break:keep-all;text-wrap:pretty`),
 R(N,'button',`min-height:54px;min-width:190px;margin:14px 0 0 -8px;padding:6px 56px 10px 34px;font:400 25px/1.2 ${BR};color:${LIGHT};-webkit-text-fill-color:currentColor;background:url("${A}stroke.webp") center/100% 100% no-repeat;border:1px solid #0000;border-radius:0;box-shadow:none;opacity:1`),
 R('#r4582Jump','','display:flex;flex-wrap:wrap;gap:2px 20px;margin:0 0 6px;padding:0'),R('#r4582Jump','button',`min-height:36px;${LINK}`),
 R(J,'','margin:0;padding:0;border:0;background:none'),R(J,'section','display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 36px;margin:0 0 22px;padding:0;border:0;background:none'),
 R(J,'h4',`grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:baseline;gap:0 12px;margin:6px 0 0;padding:0 0 6px;font-size:18px;line-height:1.4;color:${INK};border:0;border-bottom:1px solid ${LINE}66;border-image:none;scroll-margin-top:96px;word-break:keep-all`),R(J,'h4 i',`font-style:normal;color:${SEAL}`),R(J,'h4 small',`font-size:14.5px;font-weight:400;color:${MUTE}`),R(J,'h4 small:last-child','margin-left:auto'),
 R(J,'button.row',`display:grid;grid-template-columns:118px minmax(0,1fr);grid-template-rows:auto 1fr;gap:2px 16px;align-items:start;width:100%;min-width:0;min-height:88px;margin:0;padding:10px 0;text-align:left;color:${INK};background:none;border:0;border-bottom:1px solid ${LINE}40;border-radius:0;box-shadow:none;opacity:1;cursor:pointer;scroll-margin:96px 0 60px`),/* 홀수로 끝나면 마지막 한 줄이 두 칸을 다 쓰고 글도 조금 더 보인다 */R(J,'section.odd>button.row.tail','grid-column:1/-1'),R(J,'section.odd>button.row.tail .say','max-width:46em'),R(J,'section:not(.odd)>button.row:nth-last-child(-n+2)|section>button.row:last-child','border-bottom-color:#0000'),
 R(J,'.pic',`grid-row:1/3;align-self:center;display:block;width:118px;height:66px;overflow:hidden;-webkit-mask:url("${A}wash-card.webp") 40% 50%/112% 100% no-repeat;mask:url("${A}wash-card.webp") 40% 50%/112% 100% no-repeat`),R(J,'.pic img','display:block;width:100%;height:100%;object-fit:cover;margin:0;border:0;background:none;filter:none'),
 R(J,'button.row strong','display:block;align-self:end;min-width:0;font-size:17px;line-height:1.4;font-weight:700;color:inherit;word-break:keep-all'),R(J,'button.row strong i',`margin-left:10px;font-style:normal;font-weight:400;font-size:14px;color:${SEAL};white-space:nowrap`),
 R(J,'button.row .say',`display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;min-width:0;font-size:14.5px;line-height:1.5;font-weight:400;color:${MUTE};word-break:keep-all`),/* 안 겪은 기억: 말은 한 번만, 이름만 세 칸으로 */R(J,'.ahead','grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 30px;margin:0;padding:0;border:0;background:none'),R(J,'.ahead.two','grid-template-columns:repeat(2,minmax(0,1fr));gap:0 36px'),R(J,'.ahead p',`grid-column:1/-1;margin:10px 0 2px;font-size:14.5px;color:${MUTE}`),
 R(J,'.ahead button.row','display:block;min-height:40px;padding:8px 0;scroll-margin:96px 0 60px'),R(J,'.ahead button.row strong',`font-size:16px;font-weight:400;color:${INK2}`),R(J,'.ahead button.row:nth-child(n)',`border-bottom-color:${LINE}33`),
 R(J,'p.none',`max-width:34em;margin:24px 0;font-size:17px;line-height:1.8;color:${INK2};word-break:keep-all`),
 '@media (hover:hover){'+R(J,'button.row:hover strong',`color:${SEAL}`)+R(T,'button:not(.on):hover',`color:${INK}`)+R('#r4582Jump','button:hover',`color:${SEAL};text-decoration-color:currentColor`)+R(N,'button:hover','color:#fff7e4')+'}',
 R(V,'[hidden]','display:none'),R(Z,'[hidden]','display:none'),
 // 낮은 창·휴대폰
 '@media (max-width:900px){'+R(B,'section|section.w3','grid-template-columns:repeat(2,minmax(0,1fr));gap:0 24px')+R(B,'section.w3 .r115row:nth-child(3n+2):last-child','grid-template-columns:42px minmax(0,1fr) 62px')+R(B,'section.w3 .r115row:nth-child(n)|section.w3 .r115row:nth-child(n):last-child|section.w3 .r115row:nth-child(n):nth-last-child(2)','grid-column:auto')+R(B,'.r115row|section.w3 .r115row','grid-template-columns:42px minmax(0,1fr) 62px;grid-template-areas:"i n b" "i t b";align-content:center;gap:1px 10px')+R(B,'.r115row button|section.w3 .r115row button','width:62px;min-height:38px')+R(B,'section.w3 .r115row img|section.w3 .r115row>i','align-self:center')+R(V,'','gap:0 22px')+R(Z,'','gap:0 22px')+R(J,'section','gap:0 24px')+R(J,'.ahead','grid-template-columns:repeat(2,minmax(0,1fr));gap:0 24px')+R(J,'button.row','grid-template-columns:96px minmax(0,1fr);gap:2px 12px')+R(J,'.pic','width:96px;height:58px')+R(N,'h3','font-size:30px')+R(N,'.say','font-size:15px;line-height:1.6')+'}',
 '@media (max-width:700px){'+R(J,'section','grid-template-columns:minmax(0,1fr)')+R(J,'section button.row:nth-child(n)',`border-bottom-color:${LINE}40`)+R(N,'','grid-template-columns:112px minmax(0,1fr);gap:0 14px;align-items:start;margin-bottom:12px')+R(N,'img','aspect-ratio:1/1')+R(N,'.say','display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden')+R(N,'h3','font-size:25px;margin-bottom:4px')+R(N,'button','min-width:0;min-height:48px;margin-top:8px;padding:4px 40px 8px 24px;font-size:22px')+R(T,'','gap:0 20px;margin-bottom:10px')+R(J,'.ahead|.ahead.two','grid-template-columns:minmax(0,1fr)')+R(T,'#r169BookBtn','order:1')+R(T,'.tabs','order:2')+R(B,'section|section.w3','grid-template-columns:minmax(0,1fr)')+R(V,'','grid-template-columns:minmax(0,1fr);gap:12px')+R(Z,'','grid-template-columns:minmax(0,1fr);gap:16px')+R(B,'#r4581Lead>span','white-space:nowrap')+R(B,'#r4581Lead.none','flex:1 1 100%;flex-wrap:wrap')+R(B,'#r4581Lead:not(.none) em','display:none')+R(B,'.r115tabs','order:2')+R(B,'#r237Auto','order:3')+R(B,'.r115top','gap:2px 20px;margin-bottom:8px')+R('h2.r4581','.r1269Veil','display:inline-block;max-width:128px;overflow:hidden;white-space:nowrap;vertical-align:bottom')+R('h2.r4581.veiled::after','','display:none')+R(B,'h4','flex-wrap:wrap')+'}',
 '@media (max-height:480px) and (min-width:701px){'+R(V,'button.row','min-height:46px;padding:5px 12px;gap:0')+R(V,'figure img','aspect-ratio:16/10')+R(Z,'figure img','aspect-ratio:16/10')+R(Z,'dt|dd','padding:5px 0')+R(Z,'.part','margin-bottom:8px')+R(Z,'.actions','margin-top:10px')+R(T,'','margin-bottom:4px')+R(N,'','margin-bottom:4px')+R(N,'img','aspect-ratio:3/1')+R(N,'h3','font-size:28px;margin:0 0 2px')+R(N,'.say','line-height:1.5')+R(N,'button','min-height:46px;margin-top:4px;padding:3px 48px 7px 28px;font-size:22px')+'}',
 '@media (pointer:coarse){'+R(B,'.r115row button|section.w3 .r115row button|.r115tabs button|#r237Auto','min-height:44px')+R(B,'.r115tabs button','min-width:44px')+R(H,'summary','min-height:44px')+R('.actions.r4581','button','min-height:44px')+R(T,'button','min-height:44px;min-width:44px')+R(J,'.ahead button.row','min-height:44px')+R('#r4582Jump','button','min-height:44px;min-width:44px')+R(Z,'.actions button','min-height:44px;min-width:44px')+'}'
].filter(x=>!/\{\}$/.test(x)).join('\n');};
function put(){if($('r4581Css'))return;const s=D.createElement('style');s.id='r4581Css';s.textContent=css();(D.head||D.documentElement).appendChild(s);}
const el=(t,c,x)=>{const e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;},ready=()=>on&&D.documentElement.classList.contains('r1086Hanji')&&D.documentElement.classList.contains('r2293');
const hero=()=>G(()=>window.__STORYWORLD_COOP_SIM_R62__?.localPlayer?.(),null)||G(()=>player,null);
const num=n=>Number(n).toLocaleString('ko-KR');
/** 지금 맵 사진. 못 받으면 작은 사진, 그것도 없으면 예전 그림 */
function photo(def,dream,old,small){const c=G(()=>window.__STORYWORLD_MAP_CARD_R3930__.of(def,dream),null),L=[small&&!dream?'assets/r4180/map/'+def.id+'.webp':null,c?.src||'assets/r3930/'+def.id+'.webp','assets/r4180/map/'+def.id+'.webp',old||def.map].filter(Boolean),im=el('img');let i=0;im.alt='';im.decoding='async';im.onerror=()=>{if(++i<L.length)im.src=L[i].startsWith('.')?L[i]:'./'+L[i];};im.src='./'+L[0];return im;}
function closer(q,b){b.className='close';b.type='button';b.textContent='닫기';const n=$('r176Nav');if(n&&q.contains(n))n.after(b);else q.prepend(b);}
// ── 강화 창 ──
const ORDER=['Q·W·E·R 기술','성장','오라·공명','실검무','일반강화','특수 패시브','W·E·R 스킬강화','영웅·기타'];let held=null;
function upgrades(q){const B=$('r115Book'),help=q.querySelector('details.r222help'),h2=q.querySelector('h2'),box=q.querySelector('.cards'),top=B?.querySelector('.r115top'),tabs=B?.querySelector('.r115tabs'),grp=B?.querySelector('.r115groups');
 if(!B||B.classList.contains('r4581')||!help||!h2||!box||!top||!tabs||!grp)return;const cards=[...box.querySelectorAll('button.card.upgrade')],rows=[...B.querySelectorAll('.r115row')],p=hero(),pts=Number.isFinite(+p?.points)?+p.points:0;if(!cards.length||rows.some(r=>!cards[+r.querySelector('[data-r115up]')?.dataset.r115up]))return;
 B.classList.add('r4581');h2.classList.add('r4581');help.classList.add('r4581');
 const lead=el('div',pts>0?'':'none');lead.id='r4581Lead';lead.append(el('span','','남은 포인트'),el('b','',num(pts)));lead.append(el('em','',pts>0?'단추에 적힌 만큼 쓰고 한 단계 올립니다.':'지역을 마치거나 적을 쓰러뜨려 얻습니다.'));top.prepend(lead);
 const au=$('r237Auto');if(au&&q.contains(au)){const base=au.onclick,sync=()=>{au.textContent='자동으로 올리기';au.setAttribute('aria-checked',String(G(()=>window.__STORYWORLD_AUTOLEVEL_R237__.inspect().on,false)));};au.removeAttribute('style');au.setAttribute('role','switch');au.title='포인트가 생기면 적게 드는 것부터 알아서 올립니다';au.onclick=e=>{if(base)base.call(au,e);sync();};sync();tabs.before(au);}
 for(const r of rows){const b=r.querySelector('[data-r115up]'),c=cards[+b.dataset.r115up],head=c.querySelector('strong')?.textContent||'',text=c.querySelector('small')?.textContent||'',s=state(head,text,c.disabled,pts),nm=r.querySelector('.nm'),ln=r.querySelector('.ln'),sec=r.closest('section')?.querySelector('h4')?.firstChild?.data?.trim()||'',full=nm.textContent.trim();
  const pre=(sec==='실검무'?/^실검무 · /:sec==='특수 패시브'?/^특수 패시브 \d+ · /:sec==='일반강화'?/^[^·]+ · (?=고유)/:/^$/).exec(full)?.[0];if(pre){nm.textContent=full.slice(pre.length);nm.prepend(el('span','pre',pre));}/* 마디 제목과 겹치는 앞말은 접어 둔다(이름으로 찾는 겹이 있어 글은 남김) */
  if(s.n>0&&s.t!=='보유')nm.dataset.st=num(s.n)+'단계';
  const say=plain(ln.textContent,text);if(say!==ln.textContent)ln.textContent=say;
  b.dataset.t=s.t;b.disabled=!s.can;b.removeAttribute('data-r1086fix');r.classList.toggle('shut',s.kind==='level'||s.kind==='dream'||s.kind==='boss'||s.kind==='other'&&!s.can);r.classList.toggle('short',s.kind==='short');
  b.title=s.kind==='level'||s.kind==='boss'?(text.match(/[^.]*(?:해금 \(지금 레벨 \d+\)|처치 뒤 열립니다)/)||[''])[0].trim():s.kind==='dream'?'사몽을 시작하면 열립니다':'';b.setAttribute('aria-label',full+' '+(s.cost?'올리기, 포인트 '+s.cost+'점'+(s.can?'':' 필요'):s.t));}
 for(const h of grp.querySelectorAll('h4'))if([...h.parentElement.querySelectorAll('[data-t]')].some(b=>b.dataset.t==='사몽'))h.append(el('span','why','사몽을 시작하면 열립니다.'));
 for(const s of grp.children){const n=s.querySelectorAll('.r115row').length;s.classList.toggle('w3',n===3||n>4);}/* 넷은 두 칸, 셋·다섯·일곱·아홉은 세 칸이라야 빈자리가 적다 */
 const rank=s=>{const i=ORDER.indexOf(s.querySelector('h4')?.firstChild?.data?.trim());return i<0?99:i;};for(const s of [...grp.children].sort((a,b)=>rank(a)-rank(b)))grp.append(s);
 // 규칙·동물 동료·기술 연출은 맨 아래 접기 안으로
 const act=[...q.children].find(e=>e.classList.contains('actions'));for(const e of [$('spiritBeastPassiveInfo'),...q.querySelectorAll(':scope>p.small.muted')])if(e&&q.contains(e))help.append(e);
 if(act){act.classList.add('r4581');act.before(help);}else box.after(help);
 requestAnimationFrame(()=>{for(const r of rows){const ln=r.querySelector('.ln'),t=plain(ln?.textContent,cards[+r.querySelector('[data-r115up]').dataset.r115up].textContent);if(ln&&t!==ln.textContent)ln.textContent=t;}});/* 말투를 고치는 겹(R222·R3955)이 뒤에 쓴 글까지 */
 stats.upgrades++;const h=held;held=null;if(!h||performance.now()-h.at>1500)return;const row=rows.find(r=>r.querySelector('[data-r115up]').dataset.r115up===h.i);if(!row)return;
 const b=row.querySelector('button'),keep=()=>{if(q.contains(B)&&q.scrollTop!==h.top)q.scrollTop=h.top;};b.disabled?(row.tabIndex=-1,row.style.outline='none',row.focus({preventScroll:true})):b.focus({preventScroll:true});keep();requestAnimationFrame(keep);setTimeout(keep,0);
 if(pts<h.pts){const move=[{opacity:.25},{opacity:1}],time={duration:240,easing:OUT,id:'now'};G(()=>row.querySelector('.nm').animate(move,{...time,pseudoElement:'::after'}));G(()=>lead.querySelector('b').animate(move,time));}}
D.addEventListener('click',e=>{const b=e.target?.closest?.('#r115Book.r4581 [data-r115up]');if(b)held={i:b.dataset.r115up,at:performance.now(),top:$('panel').scrollTop,pts:+hero()?.points||0};},true);
// ── 제단 ──
function altarRow(b){const p=hero(),id=b.id,t=b.textContent.trim(),pts=+p?.points||0,lay=G(()=>layer,'STORY'),say=(a,...x)=>{b.textContent='';const s=el('span');s.append(...x);b.append(el('b','',a),s);b.classList.remove('primary');b.classList.add('row');b.removeAttribute('data-r1086fix');},em=(x,hot)=>el('em',hot?'hot':'',x);
 if(id==='sanctuaryUpgrade')pts>0?say('패시브 강화','쓸 수 있는 포인트 ',em(num(pts),true)):say('패시브 강화','지금은 쓸 포인트가 없습니다.');
 else if(id==='sanctuaryHero')say('영웅 바꾸기','지금 영웅 ',em(G(()=>HEROES[p.hero].name,'')));
 else if(id==='campaignMapButtonR63'){const n=G(()=>regions.filter(r=>progress[lay][r.id]).length,0);n?say('지역 지도','되찾은 기억 ',em(n+'곳'),'으로 돌아갈 수 있습니다.'):say('지역 지도','가 본 곳과 갈 수 있는 곳을 봅니다.');}
 else if(id==='skillFormsOpenSix')say('기술 형태','지금 형태 ',em(t.replace(/^기술 형태\s*·?\s*/,'')));
 else if(id==='worldLayer')lay==='STORY'?b.disabled?say('사몽','이야기를 마치면 열립니다.'):say('사몽으로 건너가기','같은 땅이지만 쓰러뜨린 적과 되찾은 기억은 따로 남습니다.'):say('이야기로 돌아가기','쓰러뜨린 적과 되찾은 기억은 사몽과 따로 남습니다.');
 else{const [a,...x]=t.split(' · ');say(a,x.join(', '));}}
const SEAT=['sanctuaryUpgrade','campaignMapButtonR63','sanctuaryHero','skillFormsOpenSix'];
function altar(q){const back=$('sanctuaryBack'),h2=q.querySelector('h2'),act=back?.closest('.actions');if(!back||!h2||!act||!q.contains(back)||$('r4581Altar'))return;const def=G(()=>regionById[zone],null);if(!def)return;
 const V=el('div','r4581'),fig=el('figure'),cap=el('figcaption');V.id='r4581Altar';cap.append(el('b','',def.title),D.createTextNode('이곳에서는 체력과 공명이 차오릅니다.'));fig.append(photo(def,G(()=>layer,'')==='DREAM'),cap);
 const old=[...q.children].filter(e=>e.tagName==='P');closer(q,back);h2.classList.add('r4581');h2.after(V);V.append(fig,act);for(const e of old)e.remove();
 const fill=()=>{for(const b of [...act.querySelectorAll('button:not(.row)')])altarRow(b);const w=act.querySelector('#worldLayer'),want=[...SEAT.map(i=>act.querySelector('#'+i)).filter(Boolean),...[...act.children].filter(b=>b!==w&&!SEAT.includes(b.id)),...(w?[w]:[])];if(want.some((b,i)=>act.children[i]!==b))act.append(...want);};
 fill();new MutationObserver(()=>{try{fill();}catch(e){fail(e);}}).observe(act,{childList:true});stats.altar++;}
// ── 지역 창 ──
const lines=p=>{const o=[[]];for(const n of [...p.childNodes]){if(n.nodeName==='BR')o.push([]);else if(!(n.nodeType===1&&n.hidden))o[o.length-1].push(n);}return o.filter(l=>l.some(n=>n.nodeType===1||n.data.trim()));};
const WAY=/^\s*([동서남북]쪽)\s*↔\s*/,TAIL=/\s*·\s*(열림|잠김)\s*$/;
function region(q){const map=$('regionMap'),h2=q.querySelector('h2'),lay=q.querySelector('.storyLayout'),act=map?.closest('.actions');if(!map||!h2||!lay||!act||!q.contains(map)||$('r4581Region')||q.querySelector('.worldgrid'))return;
 const ps=[...act.parentElement.querySelectorAll(':scope>p')],img=lay.querySelector('.storyArt img'),id=(act.parentElement.textContent.match(/지역 ID:\s*([\w-]+)/)||[])[1],def=G(()=>regionById[id],null);if(!def||ps.length<2)return;
 const shut=!!lay.querySelector('.r1269Locked'),Z=el('div','r4581'),fig=el('figure','storyArt'+(shut?' r1269Locked':'')),side=el('div'),part=el('p','part'),dl=el('dl'),row=(k,nodes,tail)=>{const d=el('dd');d.append(...nodes);if(tail)d.append(el('i','',tail));dl.append(el('dt','',k),d);};
 Z.id='r4581Region';fig.append(photo(def,false,img?.getAttribute('src')));part.append(...ps[0].childNodes);
 const t0=part.firstChild;if(t0?.nodeType===3){const m=t0.data.match(/^(.*?)\s+—\s+([\s\S]*)$/);if(m){t0.data=m[2];part.prepend(el('b','',m[1]));}}
 const info=[];for(const p of ps.slice(1))info.push(...lines(p));const ways=[];
 for(const l of info){const f=l[0],s=f.nodeType===3?f.data:'';let m;
  if(m=s.match(WAY)){f.data=s.slice(m[0].length);const e=l[l.length-1],z=e.nodeType===3&&e.data.match(TAIL);if(z)e.data=e.data.replace(TAIL,'');ways.push([m[1],l,z?z[1]:'']);}
  else if(/^\s*보스:/.test(s)){f.data=s.replace(/^\s*보스:\s*/,'').replace(/ · /g,', ');row('보스',l);}
  else if(/^\s*해금:/.test(s)){const r=s.replace(/^\s*해금:\s*/,'').replace(/\s*·\s*자유 왕복/,'').trim();f.data=r==='열림'?(G(()=>visited.has(layerKey(id)),false)?'자유롭게 오갈 수 있습니다.':'열려 있지만 아직 가 보지 않았습니다.'):r==='기억 복원 완료'?'기억을 모두 되찾았습니다.':r;row('지금',l);}
  else if(/^\s*(지역 ID|본편 지도|배경):/.test(s))continue;
  else{if(/^\s*탐색과 기억 복원 구역/.test(s))f.data='둘러보며 기억을 되찾습니다.';else if(/^\s*안전한 쉼터/.test(s))f.data='안전한 쉼터입니다.';row('이곳',l);}}
 for(const w of ways)row(...w);
 side.append(part,dl,act);Z.append(fig,side);const x=el('button');x.id='r4581Close';x.onclick=()=>G(()=>closePanel());closer(q,x);h2.classList.add('r4581');h2.classList.toggle('veiled',!!h2.querySelector('.r1269Veil'));h2.after(Z);lay.remove();
 const fill=()=>{const a=$('campaignFastTravelR63'),b=$('regionTravel')||$('regionPlay'),go=a&&act.contains(a)?a:b,dif=$('r71OpenDifficulty'),j=$('regionJournal');
  for(const e of [a,b])if(e){e.classList.toggle('go',e===go&&!e.disabled);e.classList.remove('primary');e.hidden=e!==go||e.disabled;}
  if(go&&!go.disabled&&go.id==='regionTravel'&&/열린 지역/.test(go.textContent))go.textContent='이 지역으로 이동';if(go&&/현재 지역으로 돌아가기/.test(go.textContent))go.textContent='탐색으로 돌아가기';
  if(dif){const m=dif.textContent.match(/^지도 난이도 선택\s*·\s*(.+)$/);if(m)dif.textContent='난이도 '+m[1];}if(j)j.hidden=j.disabled;};
 fill();new MutationObserver(()=>{try{fill();}catch(e){fail(e);}}).observe(act,{childList:true});stats.region++;}
// ── 기억의 기록 ──
/** 작게 줄이면 어디인지 안 읽히는 어두운 사진만: 눈에 띄는 물건 쪽으로 당기고 조금 밝힌다 [배율, 가로 %, 세로 %, 밝기] */
const AIM={dist02:[1.9,44,22,1.08],ep1a08:[1.6,68,22,1.08],ep1a09:[1.7,14,26,1.08],ep1a09b:[1.7,84,26,1.1],ep1a10:[1.5,30,30,1.12]};
let mark=null;const who=s=>String(s||'').replace(/[〈〉]/g,'').trim();
function journal(q){const x=$('journalClose'),h2=q.querySelector('h2'),box=q.querySelector('.cards'),sw=$('journalAll'),act=sw?.closest('.actions');if(!x||!h2||!box||!act||!q.contains(x)||$('r4582Book'))return;
 const recs=G(()=>canonicalRecords,null);if(!recs)return;const was=id=>visited.has(layerKey(id)),btn=new Map([...box.querySelectorAll('[data-record]')].map(b=>[b.dataset.record,b]));if([...btn.keys()].some(id=>!recs.some(r=>r.zone===id)||!regionById[id]))return;
 const dream=G(()=>layer,'')==='DREAM',whole=!/전체|모두/.test(sw.textContent),seen=recs.filter(r=>was(r.zone)),far=seen[seen.length-1],B=el('div','r4581'),T=el('div'),sum=el('div','sum'),tabs=el('div','tabs'),here=el('button','on',whole?'뒷이야기까지 모두':'지나온 곳만');B.id='r4582Book';T.id='r4582Lead';
 sum.append(el('span','','지나온 기억'),el('b','',num(seen.length)),el('em','','/ '+num(recs.length)));here.type='button';here.setAttribute('aria-pressed','true');sw.setAttribute('aria-pressed','false');sw.textContent=whole?'지나온 곳만':'뒷이야기까지 모두';sw.removeAttribute('data-r1086fix');tabs.append(...(whole?[sw,here]:[here,sw]));T.append(sum,tabs);
 const note=$('r169BookBtn');if(note&&q.contains(note)){const n=(note.textContent.match(/\d+/)||['0'])[0];note.textContent='주운 쪽지 '+num(n)+'장';T.append(note);}T.append(...act.children);
 B.addEventListener('click',e=>{const b=e.target.closest?.('[data-record]');if(b)mark={id:b.dataset.record,top:q.scrollTop,whole};},true);/* 단추의 일이 창을 갈아 끼우기 전에 자리를 적어 둔다 */
 // 가장 멀리 간 기억 하나
 let now=null;if(far&&btn.has(far.zone)&&!whole){now=el('div');now.id='r4582Now';const side=el('div'),go=el('button','','다시 읽기');go.type='button';go.onclick=()=>{const b=btn.get(far.zone);b.click();mark={id:'',top:0,whole};};side.append(el('p','k','가장 멀리 간 기억'),el('h3','',far.title),el('p','say',lead(far.paragraphs,48)),go);now.append(photo(regionById[far.zone],dream),side);}
 // 부마다 한 마디
 const parts=[];for(const r of recs){const b=btn.get(r.zone);if(!b)continue;let g=parts.find(g=>g.c===r.chapter);if(!g)parts.push(g={c:r.chapter,L:[]});g.L.push([r,b]);}
 for(const g of parts){const all=recs.filter(r=>r.chapter===g.c),v=voice(all.map(r=>who(r.narrator))),[k,name]=split(g.c),h=el('h4'),mine=all.filter(r=>was(r.zone)),n=mine.length,s=el('section',n%2?'odd':'');let yet=null;h.append(el('i','',k),D.createTextNode(name));if(v)h.append(el('small','',v));h.append(el('small','',n?num(n)+' / '+num(all.length):'아직 겪지 않은 기억 '+num(all.length)));s.append(h);
  for(const [r,b] of g.L){const old=was(r.zone),t=el('strong','',r.title),w=who(r.narrator),im=old&&photo(regionById[r.zone],dream,null,true);if(w&&w!==v)t.append(el('i','',w));b.textContent='';b.className='row';b.removeAttribute('data-r1086fix');if(old){const pic=el('span','pic'),[z,x,y,lit]=AIM[r.zone]||[];im.loading='lazy';if(z){im.style.setProperty('transform','scale('+z+')','important');im.style.setProperty('transform-origin',x+'% '+y+'%','important');im.style.setProperty('filter','brightness('+lit+')','important');}pic.append(im);b.append(pic,t,el('span','say',lead(r.paragraphs,n%2&&r===mine[n-1]?48:14)));s.append(b);}else{if(!yet){yet=el('div','ahead'+(all.length-n===2||all.length-n===4?' two':''));if(n)yet.append(el('p','','아직 겪지 않은 기억'));}b.append(t);yet.append(b);}}
  if(n%2)[...s.querySelectorAll(':scope>button.row')].pop().classList.add('tail');if(yet)s.append(yet);
  B.append(s);}
 if(!btn.size)B.append(el('p','none','아직 지나온 기억이 없습니다. 지역에 들어서면 그곳에서 있었던 일이 여기에 남습니다.'));
 let jump=null;if(parts.length>2){jump=el('div');jump.id='r4582Jump';parts.forEach((g,i)=>{const b=el('button','',split(g.c)[0]||g.c);b.type='button';b.title=split(g.c)[1];b.onclick=()=>B.children[i].firstChild.scrollIntoView({block:'start'});jump.append(b);});}
 closer(q,x);for(const e of [...q.children])if(e.tagName==='P'||e===act||e===box)e.remove();h2.classList.add('r4581');h2.after(...[T,now,jump,B].filter(Boolean));stats.journal++;
 const m=mark;mark=null;if(!m||m.whole!==whole)return;const b=m.id?btn.get(m.id):now?.querySelector('button');if(!b)return;const back=()=>{if(q.contains(B)&&q.scrollTop!==m.top)q.scrollTop=m.top;};b.focus({preventScroll:true});back();requestAnimationFrame(back);setTimeout(back,0);}
function dress(q){if(!ready())return;upgrades(q);altar(q);region(q);journal(q);}
function boot(){const q=$('panel');if(!q){setTimeout(boot,300);return;}put();new MutationObserver(()=>{try{dress(q);}catch(e){fail(e);}}).observe(q,{childList:true});}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.__STORYWORLD_WINDOWS_R4581__=Object.freeze({revision:REV,pure:Object.freeze({plain,state,josa,lead,split,voice}),set(v){on=!!v;G(()=>on?localStorage.removeItem(KEY):localStorage.setItem(KEY,'off'));return on;},inspect:()=>({revision:REV,on,stats:{...stats},last})});
})();
