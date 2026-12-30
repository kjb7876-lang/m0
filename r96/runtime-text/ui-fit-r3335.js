// R3335 — 휴대폰과 PC 화면에 맞추기. 사용자 2026-12-28 "렉개선 특히 모바일튕김문제 모바일 및 피시ui최적화까지".
//  · 휴대폰 전투: 아래 검은 띠를 없애 싸움터를 화면 끝까지, 안내 글은 그 위에 얹는다. 생존 윗줄은 물결·적·처치만 한 줄로(지역 이름은 왼쪽 위에 이미 있다). H 본진·레벨 원판을 겹치지 않는 자리로.
//  · 휴대폰 창: 제목은 한 줄, 누르는 자리는 44px 이상, 노치·홈 막대 안쪽.
//  · PC: 보스 체력띠를 가운데로, 2200px 넘는 화면은 전투 표시를 키우고, 떼몰이 글자가 창 위로 비치지 않게.
//  · 렉: updateHUD 는 겹겹이 감싸여 같은 칸에 글을 네 번까지 고쳐 썼다(지웠다 다시 쓰니 자리를 매번 새로 셈). 한 번 도는 동안의 글은 모아 두었다가 마지막 것만, 달라졌을 때만 쓴다.
//  · 글·키·판정·게임 값은 그대로다. 끄기: localStorage['storyworld.r3335.fit']='off'.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_UI_FIT_R3335__)return;
const REV='R3335-ui-fit-1',KEY='storyworld.r3335.fit',D=document,$=id=>D.getElementById(id);
const stats={held:0,writes:0,same:0,fits:0,errors:0};let last='',on=true;
const fail=e=>{stats.errors++;last=String(e&&e.message||e).slice(0,200);};
try{if(localStorage.getItem(KEY)==='off')on=false;}catch(_){}
/*pure*/
// 생존 윗줄에서 화면에 이미 있는 말(모드·지역 이름)을 뺀다. 남는 것이 없으면 원래 글 그대로.
function shortLine(text,region){const drop=new Set(['무한 생존','본진 방어',String(region||'').trim()]);const t=String(text||'').split(' · ').filter(s=>s.trim()&&!drop.has(s.trim()));return t.length?t.join(' · '):String(text||'');}
/*end*/
const SER='"Nanum Myeongjo","Noto Serif KR",AppleMyungjo,Batang,serif';
// :not(#…) 는 아무것도 거르지 않고 우선순위만 올린다(R2069·R2293·R2300 의 !important 를 이기려고)
const N=':not(#_1):not(#_2):not(#_3):not(#_4):not(#_5)',H='html.r3335'+N,MO=H+' body.mobile-live-r63',PC=H+' body:not(.mobile-live-r63)',P=H+' #panel.r2293P',G=H+' #panel.r2530';
const SL='env(safe-area-inset-left,0px)',SR='env(safe-area-inset-right,0px)',ST='env(safe-area-inset-top,0px)',SB='env(safe-area-inset-bottom,0px)';
const TOUCH='@media (pointer:coarse)',UP='@media (pointer:coarse) and (orientation:portrait)',FLAT='@media (pointer:coarse) and (orientation:landscape)';
const css=`
/* ── 휴대폰 전투: 싸움터를 끝까지, 안내는 위에 얹기 ── */
${TOUCH}{
${H}{--fitHint:max(3px,calc(${SB} - 12px));--fitLow:max(26px,calc(${SB} + 10px))}
${MO} #stage{inset:0!important}
${MO} #noticeShelfR63R2{bottom:var(--fitHint)!important;height:20px!important;padding:0 calc(${SR} + 8px) 0 calc(${SL} + 8px)!important;background:none!important}
${MO} #noticeShelfR63R2 :is(#hint,#toast,#fatal,#phase1-status){padding:0 10px!important;font:700 12px/20px ${SER}!important;color:#f0e6cf!important;text-shadow:0 0 3px #000,0 1px 3px #000,0 0 9px #000!important}
${MO} #noticeShelfR63R2 #toast{color:#f3d6a3!important}
${MO} :is(#heroCard.mobile-hud-r63,#joystick,#touchUse){bottom:var(--fitLow)!important}
${MO} #heroCard.mobile-hud-r63 #r2300Lv{left:-4px;right:auto;top:-3px;bottom:auto;width:24px;height:24px;font-size:12px}
${MO} #r1141Narr{margin-left:calc(-1*${SR})}
${MO} #r1141Narr .n{font-size:11px;line-height:1.2}
${MO}.r600On #mobileMapR74{max-width:calc(50vw - 168px - ${SL})!important;min-width:0}
${MO} #r600Hud{z-index:21;min-width:0!important;pointer-events:none}
${MO} #r1124CommandBar{font-family:${SER}!important;color:#eadcbc!important;background:rgba(20,17,15,.8)!important;border:1px solid rgba(147,124,84,.42)!important;border-radius:1px!important;box-shadow:none!important}
${MO} #r1124CommandBar :is(b,strong,span,small,p,div,button){font-family:${SER}!important}
${MO} #r1124CommandBar small{white-space:normal;word-break:keep-all;text-wrap:balance}
${MO} #r1124CommandBar button{min-height:44px;color:#eadcbc!important;background:#241d19!important;border:1px solid #937c546b!important;border-radius:1px!important}
${MO} #touchUse{color:#eadcbc!important;background:rgba(20,17,15,.84)!important;border:1px solid #c0924c!important;border-radius:1px!important;font:700 14px/1.2 ${SER}!important;box-shadow:none!important}
${MO} #r600Hud .s[data-fit]{font-size:0!important;white-space:nowrap}
${MO} #r600Hud .s[data-fit]::before{content:attr(data-fit);font:700 13px/18px ${SER};letter-spacing:0;color:#eadcbc;text-shadow:0 0 3px #000,0 1px 3px #000,0 0 8px #000}
}
${UP}{
${MO}.r600On #mobileMapR74{max-width:calc(100vw - 100px)!important}
${MO} #r600Hud{left:calc(${SL} + 10px)!important;top:calc(${ST} + 82px)!important;transform:none!important;text-align:left}
${MO} #r600Hud :is(.c,.x){margin-left:0!important}${MO} #r600Hud .r2990w{margin:7px 0 0!important}
${MO} #r1124TouchHomeBtn{top:calc(${ST} + 60px)!important;bottom:auto!important;right:calc(${SR} + 8px)!important}
${MO} #touchActionsR100{bottom:calc(var(--fitLow) + 92px)!important}
}
${FLAT}{
${MO} #r1124TouchHomeBtn{top:calc(${ST} + 8px)!important;bottom:auto!important;right:calc(${SR} + 60px)!important}
${MO} #r600Hud{top:calc(${ST} + 50px)!important}
${MO} #touchActionsR100{bottom:calc(var(--fitLow) + 72px)!important}
${MO} #r1141Narr .w{padding:3px 9px 3px}
${MO} #r1124CommandBar{left:calc(${SL} + 8px)!important;top:calc(${ST} + 84px)!important;bottom:auto!important;width:212px!important;padding:3px 8px!important}
${MO} #r1124CommandBar small{display:block;line-height:1.25;margin-bottom:2px}${MO} #r1124CommandBar button{width:94px!important;min-width:0!important;margin:0!important;padding:4px!important;font-size:12.5px!important}
}
@media (pointer:coarse) and (orientation:landscape) and (max-height:480px){
${H} #panel.r2066T .hospitalStartButtons50{width:max-content!important;max-width:calc(100vw - 100px)!important}
${H} #panel.r2066T .hospitalStartButtons50>button:is(.r1015Main,.r1015Mode,#campaignResume54){flex:0 0 392px!important;width:392px!important;margin-right:calc(100vw - 100px - 392px)!important}
${H} #panel.r2066T .hospitalStartButtons50>.r1015TitleRule{flex:0 0 100%!important;margin:2px 0 0!important}
}
@media (pointer:coarse) and (orientation:landscape) and (max-height:350px){
${H} #panel.r2066T h1{width:46%!important;margin-bottom:4px!important}
}
/* ── 휴대폰 창 ── */
${TOUCH}{
${P} button:not(.close):not([data-r176]):not(.x-own){min-height:44px!important}
${P} :is(summary,.r2293Rail a.x-own){min-height:44px!important;box-sizing:border-box}
${P} .r2293Rail a.x-own{display:flex!important;align-items:center}
${P} .r2293Rail{--fitRail:calc(100vh - 108px);height:var(--fitRail);margin-top:calc(-1*var(--fitRail));bottom:calc(100% - 54px - var(--fitRail));overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;-webkit-mask-image:linear-gradient(#000 calc(100% - 34px),#0000);mask-image:linear-gradient(#000 calc(100% - 34px),#0000)}
${P} .r2293Rail a.x-own:last-child{margin-bottom:26px}
${P} .close{min-width:44px!important}
${P}.x-solo #r176Nav button[data-r176="back"]{width:44px!important;margin-left:-16px!important}
${H} #panel #r1141NarrBtn{height:44px!important}
${H} #panel :is(#campaignNew54,#survivalStartR600,#cinemaStartR461,#campaignImport54,#campaignHelp54,#titleSettingsR84,#slotsOpenTitleR73,#x2066more){min-height:44px!important;min-width:44px!important}
}
/* 폭 760 이하 가로 휴대폰: 왼쪽 자리는 비워 두면서 그림·목록만 숨기던 것 → 다시 보인다 */
@media (min-width:560px) and (max-width:760px) and (max-height:520px){${P} :is(.r2293Art,.r2293Rail){display:block!important}}
@media (max-width:760px){
${P} h2{padding-right:96px!important;font-size:28px!important;white-space:nowrap}
${P} h2.fitTight::after{content:none!important}
${P} h2.fitTight{font-size:var(--fitH,28px)!important}
${P} h2.fitRow{display:flex!important;flex-wrap:wrap;gap:8px;padding-right:24px!important;padding-left:24px!important;text-indent:50px}
${P} h2.fitRow::after{content:none!important}
${P} h2.fitRow>*{margin:0!important;text-indent:0!important}
${P}.k-settings #r1141NarrBtn{position:absolute!important;top:20px!important;right:92px!important;margin:0!important;padding:0 8px!important}
${P}.k-settings h2::after{content:none!important}
}
/* 자아 회복도: 단계 줄이 홈 막대·화면 아래로 넘지 않게 */
@media (max-aspect-ratio:1/1){${G}{--fitPad:max(12px,calc(${SB} + 4px))}${G} .col{top:auto!important;bottom:var(--fitPad)!important;padding:0!important}}
@media (pointer:coarse) and (max-height:520px){${G} .close{min-height:44px!important}${G} .col{padding-bottom:max(9px,calc(${SB} + 6px))!important}}
@media (pointer:coarse) and (max-height:350px){${G} .r2530Steps canvas{width:44px!important;height:50px!important}${G} .note{margin-top:5px!important;padding:4px 16px 5px!important}${G} .power{margin-top:4px!important;padding-top:4px!important}}
/* ── PC ── */
@media (min-width:1400px) and (pointer:fine){
${PC} header #bossbar{position:absolute!important;left:50%!important;right:auto!important;width:clamp(420px,30vw,560px)!important;transform:translateX(-50%)!important}
${PC} header .region{max-width:calc(50vw - 320px)!important}
${PC} header .topnav{margin-left:auto!important}
}
@media (pointer:fine){
${PC} footer::before{left:0!important;right:0!important;bottom:0!important}
}
@media (min-width:2200px) and (min-height:1200px) and (pointer:fine){
${PC} footer :is(.hotbar,#heroCard),${PC} #r600Hud{zoom:1.3}
${PC} footer #r2300Lv{bottom:2px}
${PC} header #bossbar{zoom:1.15}
${PC} header .topnav button{font-size:16px!important;min-height:36px!important}
${PC} #noticeShelfR63R2{transform:translateY(-30px)}
${PC} #noticeShelfR63R2 :is(#hint,#toast){font-size:15px!important}
${PC} #r1141Narr .n{font-size:14px}${PC} #r1141Narr .t{font-size:18px}
}
${H} :is(#r2990Title,#r2990Title span){font-family:${SER}!important}
${H} body.r3335Win :is(#r2990Title,#r2990Rows){opacity:0!important;visibility:hidden}
`;
function style(){let s=$('r3335Css');if(!on){s?.remove();D.documentElement.classList.remove('r3335');return;}if(!s){s=D.createElement('style');s.id='r3335Css';s.textContent=css;D.head.appendChild(s);}D.documentElement.classList.add('r3335');}

// ── 렉: updateHUD 가 도는 동안의 글·감춤을 모아 마지막 것만 쓴다 ──
const TEXT=['resText','questTitle','questText','hint','bossTitle','bossSpell','heroStats','questDestination','questUnlock','questInlineSummary','questToggle','egoCD','goldHudCast','touchUse'],real=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
// 진짜 화면 요소일 때만 감싼다(화면 없이 돌리는 검사의 흉내 요소는 그대로 둔다)
const dom=el=>!!real&&typeof Element==='function'&&el instanceof Element&&typeof el.hasAttribute==='function'?el:null;
let depth=0;const held=new Map();
function write(el){if(!held.has(el))return;const v=held.get(el);held.delete(el);if(real.get.call(el)===v&&!el.firstElementChild){stats.same++;return;}stats.writes++;real.set.call(el,v);}
function holdText(el){if(!el||Object.prototype.hasOwnProperty.call(el,'textContent'))return;
 Object.defineProperty(el,'textContent',{configurable:true,enumerable:true,get(){return held.has(el)?held.get(el):real.get.call(el);},
  set(v){v=v==null?'':String(v);if(depth>0&&on){held.set(el,v);stats.held++;return;}held.delete(el);if(real.get.call(el)===v&&!el.firstElementChild)return;real.set.call(el,v);}});
 // 글 말고 다른 길로 만지면 모아 둔 글을 먼저 내려놓는다
 for(const k of ['append','appendChild','prepend','insertBefore','insertAdjacentHTML','replaceChildren','removeChild'])el[k]=function(...a){write(el);return Element.prototype[k].apply(this,a);};
 const html=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(el,'innerHTML',{configurable:true,enumerable:true,get(){write(el);return html.get.call(el);},set(v){held.delete(el);html.set.call(el,v);}});}
const flags=new Map();
function holdClass(el){if(!el||el.__r3335)return;el.__r3335=true;const L=el.classList,q=DOMTokenList.prototype;
 const has=c=>flags.has(c)?flags.get(c):q.contains.call(L,c),put=(c,v)=>{if(depth>0&&on){flags.set(c,!!v);return;}flags.delete(c);if(q.contains.call(L,c)!==!!v)q.toggle.call(L,c,!!v);};
 L.contains=has;L.add=(...a)=>{for(const c of a)put(c,true);};L.remove=(...a)=>{for(const c of a)put(c,false);};L.toggle=(c,f)=>{const v=f===undefined?!has(c):!!f;put(c,v);return v;};
 el.getBoundingClientRect=function(){if(depth>0){flush(el);}return Element.prototype.getBoundingClientRect.call(this);};}
function flush(root){const w=$('bossbar');if(w&&flags.size)for(const [c,v] of flags){if(DOMTokenList.prototype.contains.call(w.classList,c)!==v)DOMTokenList.prototype.toggle.call(w.classList,c,v);}flags.clear();
 for(const el of [...held.keys()])if(!root||root.contains(el))write(el);}
// 이름표(title·aria-label)는 같은 값이면 다시 쓰지 않는다
function holdLabel(el){if(!el||el.__r3335)return;el.__r3335=true;el.setAttribute=function(k,v){if(this.getAttribute(k)!==String(v))Element.prototype.setAttribute.call(this,k,v);};
 Object.defineProperty(el,'title',{configurable:true,enumerable:true,get(){return el.getAttribute('title')||'';},set(v){el.setAttribute('title',v);}});}
function holdHidden(el){if(el)Object.defineProperty(el,'hidden',{configurable:true,enumerable:true,get(){return el.hasAttribute('hidden');},set(v){if(el.hasAttribute('hidden')!==!!v)el.toggleAttribute('hidden',!!v);}});}
function hold(){const el=id=>dom($(id));holdHidden(el('mobileAilmentR63'));for(const id of TEXT)holdText(el(id));for(const id of ['story-wer-w','story-wer-e','story-wer-r']){holdLabel(el(id));holdText(dom(el(id)?.querySelector('.cd')));}holdLabel(el('questToggle'));holdClass(el('bossbar'));
 const base=updateHUD;updateHUD=function(...a){depth++;try{return base.apply(this,a);}finally{if(--depth===0)try{flush();}catch(e){fail(e);}}};}

// ── 생존 윗줄 줄이기 ──
let line=null;
function lineFit(){try{const s=D.querySelector('#r600Hud .s');if(!s)return;if(s!==line){line=s;new MutationObserver(lineFit).observe(s,{childList:true,characterData:true,subtree:true});}
 const r=$('mobileMapR74')?.textContent||'',v=shortLine(s.textContent,r);if(s.dataset.fit!==v)s.dataset.fit=v;}catch(e){fail(e);}}

// ── 좁은 창 제목: 한 줄에 들게 도장을 빼고, 그래도 넘치면 글자를 줄인다(20px 까지) ──
function titleFit(){try{const p=$('panel');if(!on||!p||innerWidth>760)return;const h=p.querySelector('h2');if(!h||!h.offsetParent&&!h.getClientRects().length)return;
 const t=[...h.childNodes].find(n=>n.nodeType===3&&n.data.trim());if(!t)return;const row=!!h.querySelector(':scope>button');h.classList.toggle('fitRow',row);const g=D.createRange();g.selectNodeContents(t);h.classList.remove('fitTight');
 const c=getComputedStyle(h),room=h.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-(parseFloat(c.textIndent)||0)-Math.max(0,(p.querySelector('.close')?.offsetWidth||0)-62)/* R3570: '돌아가기'처럼 긴 닫기 */,w=g.getBoundingClientRect().width,seal=row?0:38;
 if(w+seal<=room)return;stats.fits++;h.style.setProperty('--fitH',Math.max(20,Math.min(28,Math.floor(28*room/w)))+'px');h.classList.add('fitTight');}catch(e){fail(e);}}
// ── 닫기 단추가 맨 아래에만 있는 창(영웅 배치): 위쪽에도 하나 ──
function closeTop(){try{const p=$('panel'),b=$('r720Close');if(!b||!p||p.querySelector('.close'))return;const c=D.createElement('button');c.type='button';c.className='close';c.textContent='닫기';c.onclick=()=>b.click();p.prepend(c);}catch(e){fail(e);}}
function watch(){const p=$('panel');if(!p)return;let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;closeTop();titleFit();});}).observe(p,{childList:true});addEventListener('resize',()=>{lineFit();titleFit();});
 const m=$('modal'),see=()=>D.body.classList.toggle('r3335Win',!m.classList.contains('hidden'));if(m){new MutationObserver(see).observe(m,{attributes:true,attributeFilter:['class']});see();}/* body:has(#modal…) 는 막대 하나에도 화면 전체를 다시 셈하게 해 쓰지 않는다 */}

style();
if(on){const go=()=>{try{hold();}catch(e){fail(e);}};if(D.readyState==='complete')go();else addEventListener('load',go,{once:true});/* 뒤에 실린 파일이 updateHUD 를 더 감싼 다음, 가장 바깥에서 모은다 */watch();lineFit();const t=setInterval(()=>{lineFit();if(line)clearInterval(t);},1000);
 try{if(typeof resize==='function')resize();}catch(e){fail(e);}}
window.__STORYWORLD_UI_FIT_R3335__=Object.freeze({revision:REV,shortLine,titleFit,flush,inspect:()=>({revision:REV,on,stats:{...stats},pending:held.size,lastError:last})});
})();
