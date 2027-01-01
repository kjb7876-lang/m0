// R4580 — 황금실·은색실 창 다시 짜기(디자인 스킬 시험). 사용자 2027-01-01 "해봐"(Impeccable 의 비평 기준과 Emil Kowalski 의 움직임 기준을 창 하나에 시험).
//  · 비평에서 나온 것: 같은 모양 단추 열 개라 무엇부터 할지 모름 / 고른 갈래가 꺼진 단추처럼 보이고 제목 위에 떠 있음 / 수치와 강화가 떨어져 있어 올리면 무엇이 되는지 모름 /
//    작은 회색 글 세 줄짜리 규칙 덩이 / 스위치가 앞 글자에 붙음 / 강화 결과 글이 화면 밖에 뜨고, 누른 단추를 놓침.
//  · 한 것: 지금 할 일 한 가지만 붓 자국 단추, 도안은 금실 그림 카드, 강화는 '지금 값 → 다음 값' 줄, 규칙은 접어 두고, 결과는 누른 자리 옆에.
//  · 움직임: 강화는 여러 번 이어 누르는 일이라 창을 다시 띄우지 않고 바뀐 숫자만 붉은 먹에서 검은 먹으로 마른다(.24초, 자리 이동 없음).
//  · 명령·비용·저장·단축키는 그대로다. 엔진이 만든 단추(id·data-gold-*)를 옮겨 쓰기만 하고 새로 처리하지 않는다. 한지 창(R1086·R2293)이 꺼져 있으면 아무것도 안 한다.
//  · 끄기: localStorage['storyworld.r4580.thread']='off'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_THREAD_WINDOW_R4580__)return;
const REV='R4580-thread-window-1',KEY='storyworld.r4580.thread',D=document,A='./assets/r2293/',$=id=>D.getElementById(id);
const INK='#1e1a18',INK2='#3a322c',MUTE='#544a41',LINE='#8a7c68',LIGHT='#f1e8d3',SEAL='#a83224',HAND='3px 5px 3px 6px/5px 3px 6px 3px',BR='"SWCraft","Nanum Myeongjo",serif',OUT='cubic-bezier(.23,1,.32,1)';
const CAP={cooldown:10,size:10,speed:7,slots:5,equip:1},NAME={cooldown:'쿨타임',damage:'피해',size:'크기',speed:'속도',slots:'도안 저장칸',equip:'동시장착'};
const stats={dressed:0,errors:0};let on=true,last='',lastKey=null;const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fail=e=>{stats.errors++;last=String(e&&e.message||e).slice(0,200);};
if(G(()=>localStorage.getItem(KEY),null)==='off')on=false;
const P='html.r2293.r1085Ink.r1086Hanji:not(#_1):not(#_2):not(#_3):not(#_4):not(#_5) #panel.r2293P #r4580',R=(s,b)=>s.split(',').map(x=>P+(x.trim()?' '+x.trim():'')).join(',')+'{'+b.split(';').filter(Boolean).map(x=>x+'!important').join(';')+'}';
const css=()=>[
 R('','display:block;margin:0;padding:0 0 6px;border:0;background:none'),
 // 갈래: 제목 바로 아래, 고른 쪽은 붓글씨가 진하고 붉은 밑줄
 R(' nav','display:flex;gap:22px;margin:-8px 0 12px'),
 R(' nav button',`min-height:36px;min-width:0;margin:0;padding:2px 2px 6px;font:400 22px/1.2 ${BR};color:${MUTE};background:none;border:0;border-bottom:2px solid #0000;border-radius:0;box-shadow:none;opacity:1;cursor:pointer`),
 R(' nav button[aria-current]',`color:${INK};border-bottom-color:${SEAL};cursor:default`),
 '@media (hover:hover){'+R(' nav button:not([aria-current]):hover',`color:${INK}`)+'}',
 // 지금 할 일
 R(' .lead','display:flex;align-items:center;gap:12px 28px;min-height:54px;margin:0 0 18px'),
 R(' .lead .say','flex:1 1 300px;margin:0;max-width:34em;font-size:16px;line-height:1.7;text-wrap:pretty;word-break:keep-all'),
 R(' .go',`flex:0 0 auto;min-height:54px;min-width:170px;margin:0 0 0 auto;padding:6px 56px 10px 34px;font:400 25px/1.2 ${BR};color:${LIGHT};-webkit-text-fill-color:currentColor;background:url("${A}stroke.webp") center/100% 100% no-repeat;border:1px solid #0000;border-radius:0;box-shadow:none;opacity:1;cursor:pointer`),
 '@media (hover:hover){'+R(' .go:hover','color:#fff7e4')+'}',
 // 마디 제목: 오른쪽 끝에 수, 그 사이에 방금 한 일
 R(' .hd',`display:flex;align-items:baseline;gap:14px;margin:0 0 14px;padding:0 0 7px;border:0;border-bottom:1px solid ${LINE}66`),
 R(' .hd h3','flex:0 0 auto;margin:0;padding:0;border:0;background:none;font-size:18px;font-weight:700;line-height:1.3'),
 R(' .hd .n',`flex:0 0 auto;margin-left:auto;font-size:14.5px;color:${MUTE};font-variant-numeric:tabular-nums`),R(' .hd .n b',`font-size:17px;color:${INK}`),
 R(' #goldMessage',`flex:0 1 auto;min-width:0;margin:0;font-size:14.5px;line-height:1.35;color:${SEAL};word-break:keep-all`),R(' #goldMessage:empty','display:none'),
 R(' section','margin:0 0 30px;padding:0;border:0;background:none'),
 // 도안
 R(' .cards','display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px 18px;margin:0'),
 R(' .gold-design','position:relative;display:flex;flex-direction:column;min-width:0;min-height:0;margin:0;padding:0;background:none;border:0;box-shadow:none;border-radius:0;transform:none'),
 R(' .gold-design canvas',`display:block;width:100%;height:auto;aspect-ratio:10/7;border:1px solid ${INK2};border-radius:${HAND};background:#171310`),
 R(' .gold-design.eq canvas',`border-color:${SEAL};outline:1.5px solid ${SEAL}`),
 R(' .gold-design .tag',`position:absolute;left:0;top:0;margin:0;padding:0 8px 1px;font-size:13.5px;font-weight:700;line-height:1.5;color:#fbf3e0;background:${SEAL};border-radius:3px 0 5px 0`),
 R(' .gold-design .nm','display:flex;align-items:baseline;gap:8px;min-width:0;margin:9px 0 8px'),
 R(' .gold-design .nm strong','flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px;line-height:1.35'),R(' .gold-design .nm small',`flex:0 0 auto;margin-left:auto;font-size:13.5px;color:${MUTE}`),
 R(' .gold-design .actions','display:flex;flex-wrap:wrap;align-items:center;gap:0 2px;margin:0'),
 R(' .gold-design .actions button[data-gold-op=equip]',`flex:1 1 100%;min-height:38px;margin:0;padding:5px 10px;font-size:15px;font-weight:700;color:${INK};background:#f7f0df73;border:1px solid ${LINE};border-radius:${HAND};box-shadow:none`),
 R(' .gold-design .actions button.go',`min-height:42px;min-width:0;padding:3px 30px 6px 18px;font:400 21px/1.2 ${BR};color:${LIGHT};background:url("${A}stroke.webp") center/100% 100% no-repeat;border-color:#0000;border-radius:0`),
 R(' .gold-design .actions button:not([data-gold-op=equip])',`flex:1 1 0;min-width:44px;min-height:34px;margin:0;padding:3px 2px;font-size:14px;font-weight:400;color:${INK2};background:none;border:0;box-shadow:none;text-decoration:underline;text-decoration-color:${LINE}99;text-underline-offset:4px`),
 '@media (hover:hover){'+R(' .gold-design .actions button:not(.go):hover',`color:${SEAL};text-decoration-color:currentColor`)+R(' .up button:not([aria-disabled=true]):hover',`background:#f7f0dfd9;border-color:${INK}`)+R(' #goldNew.tile:hover',`border-color:${INK};color:${INK}`)+'}',
 R(' #goldNew.tile',`align-self:start;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:100%;min-width:0;min-height:0;aspect-ratio:10/7;height:auto;margin:0;padding:8px;font-size:15.5px;font-weight:700;line-height:1.4;color:${INK2};background:#f7f0df4d;border:1.5px dashed ${LINE};border-radius:${HAND};box-shadow:none;white-space:normal;word-break:keep-all`),
 R(' #goldNew.tile small',`font-size:13.5px;font-weight:400;color:${MUTE}`),
 R(' .one .cards','grid-template-columns:minmax(0,1fr)'),
 // 강화: 이름 · 지금 값 → 다음 값 · 단계 · 비용
 R(' .ups','display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 44px;margin:0'),
 R(' .up',`display:grid;grid-template-columns:6em minmax(0,1fr) auto 66px;align-items:center;gap:0 12px;min-width:0;min-height:52px;margin:0;padding:5px 0;border:0;border-bottom:1px solid ${LINE}40;background:none;font-variant-numeric:tabular-nums`),
 R(' .up .k','font-size:15.5px;font-weight:700'),R(' .up .v','display:flex;align-items:baseline;gap:8px;min-width:0;white-space:nowrap;overflow:hidden'),
 R(' .up .now','font-size:17px;font-weight:700'),R(' .up .ar',`font-size:14px;color:${MUTE}`),R(' .up .next',`font-size:15px;color:${SEAL}`),
 R(' .up.off .next',`color:${MUTE}`),R(' .up>#goldMessage','grid-column:1/-1;margin:0 0 4px'),
 R(' .up .lv',`font-size:13.5px;color:${MUTE};white-space:nowrap`),
 R(' .up button',`min-width:0;width:66px;min-height:38px;margin:0;padding:4px 6px;font-size:15px;font-weight:700;color:${INK};background:#f7f0df73;border:1px solid ${LINE};border-radius:${HAND};box-shadow:none;opacity:1`),
 R(' .up button[aria-disabled=true],.gold-design .actions button[data-gold-op=equip][aria-disabled=true]',`color:${MUTE};background:none;border-color:${LINE}59;font-weight:400`),
 // 쓰는 때
 R(' .use .sw','display:flex;flex-wrap:wrap;align-items:center;gap:6px 30px;margin:0'),R(' .use .sw+.sw','margin-top:4px'),
 R(' .use .sw>.q','flex:0 0 11em;font-size:15px;word-break:keep-all'),
 R(' #dancePolicyR75','display:contents'),R(' #dancePolicyR75 h3','display:none'),
 R(' .use label','display:inline-flex;align-items:center;min-height:40px;margin:0;padding:0;font-size:15px;cursor:pointer'),
 R(' .swb',`display:inline-flex;align-items:center;gap:10px;min-height:40px;min-width:0;margin:0;padding:0;font-size:15px;font-weight:400;color:${INK};background:none;border:0;box-shadow:none;opacity:1`),
 R(' .swb::before',`content:"";box-sizing:border-box;flex:0 0 auto;width:42px;height:22px;border:1.5px solid ${LINE};border-radius:12px 11px 12px 10px;background:radial-gradient(circle 6.5px at 11px 50%,${LINE} 94%,#0000)`),
 R(' .swb[aria-checked=true]::before',`border-color:${INK};background:radial-gradient(circle 7px at calc(100% - 11px) 50%,${LIGHT} 94%,#0000),${INK2}`),
 R(' .use .plain,.more .plain,.old button',`min-height:38px;min-width:0;margin:0;padding:4px 14px;font-size:14.5px;color:${INK};background:#f7f0df73;border:1px solid ${LINE};border-radius:${HAND};box-shadow:none`),
 R(' .keys',`display:flex;flex-wrap:wrap;gap:4px 20px;margin:0;font-size:14.5px;color:${INK2}`),R(' .keys kbd',`display:inline-block;margin-right:6px;padding:0 7px 1px;font:700 13.5px/1.5 "Nanum Myeongjo",serif;color:${INK};background:#f7f0df99;border:1px solid ${LINE};border-radius:3px`),
 '@media (pointer:coarse){'+R(' .use .sw.keyrow','display:none')+'}',
 // 규칙: 접어 둠
 R(' details',`margin:0;padding:0;border:0;background:none`),R(' details summary',`display:inline-flex;align-items:center;min-height:40px;position:relative;padding:0 32px 0 0;font-size:15px;font-weight:700;color:${INK2};background:none;border:0;cursor:pointer`),
 R(' details ul','columns:2;column-gap:44px;margin:4px 0 8px;padding:0 0 0 1.1em'),R(' details li','margin:0 0 7px;font-size:14.5px;line-height:1.6;break-inside:avoid;word-break:keep-all'),
 R(' .old>div','display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:10px 0'),
 // 낮은 창·휴대폰
 '@media (max-width:900px){'+R(' .cards','grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 14px')+R(' .ups','gap:0 26px')+R(' .up','grid-template-columns:5.6em minmax(0,1fr) 60px;gap:0 8px')+R(' .up','align-content:start')+R(' .up .lv','grid-column:1;font-size:13.5px')+R(' .up .v,.up button','grid-row:1/span 2')+R(' .up .v','grid-column:2;align-self:center')+R(' .up button','grid-column:3;width:60px')+'}',
 '@media (max-width:760px){'+R(' .cards','grid-template-columns:repeat(2,minmax(0,1fr))')+R(' .ups','grid-template-columns:minmax(0,1fr)')+R(' .lead','flex-direction:column;align-items:stretch;min-height:0')+R(' .lead .say','flex:0 1 auto')+R(' .use .sw>.q','flex:1 1 100%')+R(' details ul','columns:1')+R(' .hd','flex-wrap:wrap')+R(' .use .sw','gap:2px 22px')+'}',
 '@media (pointer:coarse){'+R(' nav button,.gold-design .actions button[data-gold-op=equip],.gold-design .actions button:not([data-gold-op=equip]),.up button,.use label,.swb,details summary,.use .plain,.more .plain,.old button','min-height:44px')+R(' nav button','min-width:56px')+'}'
].join('\n');
function put(){if($('r4580Css'))return;const s=D.createElement('style');s.id='r4580Css';s.textContent=css();(D.head||D.documentElement).appendChild(s);}
const el=(t,c,x)=>{const e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const mult=v=>v>=1e5?v.toExponential(1).replace('e+','e')+'배':v.toFixed(v%.1>1e-9&&v%.1<.1-1e-9?2:1)+'배';
const SHOW={cooldown:v=>v.toFixed(1)+'초',damage:mult,size:v=>v.toFixed(2)+'m',speed:v=>v.toFixed(2)+'배',slots:v=>v+'칸',equip:v=>v+'개'};
const short=r=>{r=String(r);return r.length>6?r.slice(0,4)+'…':r;};
// 금실: 붓으로 그은 듯 가운데가 굵고 끝이 마르는 선. 획마다 시작점에 번호(몇 번째로 베는지)
function thread(cv,strokes,silver){const w=cv.width=440,h=cv.height=308,c=cv.getContext('2d');if(!c)return;const g=c.createRadialGradient(w*.5,h*.45,20,w*.5,h*.5,w*.62);g.addColorStop(0,'#2b2420');g.addColorStop(1,'#14100e');c.fillStyle=g;c.fillRect(0,0,w,h);
 const u=Math.min(w,h)*.42,X=p=>w/2+p.x*u,Y=p=>h/2+p.y*u;c.lineCap='round';
 for(const s of strokes){const m=s.length-1;if(m<1)continue;for(const [wide,col] of silver?[[9,'#aab9c833'],[4.6,'#dfe8f0']]:[[10,'#c9892b38'],[5,'#e9bd5b']]){c.strokeStyle=col;for(let i=0;i<m;i++){const t=(i+.5)/m,k=.45+.55*Math.sin(Math.PI*Math.min(1,t*1.15));c.lineWidth=wide*k;c.beginPath();c.moveTo(X(s[i]),Y(s[i]));c.lineTo(X(s[i+1]),Y(s[i+1]));c.stroke();}}}
 if(strokes.length>1){c.font='700 22px "Nanum Myeongjo",serif';c.textAlign='center';c.textBaseline='middle';strokes.forEach((s,i)=>{const x=Math.max(18,Math.min(w-18,X(s[0]))),y=Math.max(18,Math.min(h-18,Y(s[0])));c.fillStyle='#14100e';c.beginPath();c.arc(x,y,15,0,7);c.fill();c.fillStyle=silver?'#dfe8f0':'#f2d48c';c.fillText(String(i+1),x,y+1);});}}
const swt=(b,v)=>{b.classList.add('swb');b.setAttribute('role','switch');b.setAttribute('aria-checked',String(v));};
function head(t,nHTML){const h=el('div','hd');h.append(el('h3','',t));if(nHTML){const n=el('span','n');n.innerHTML=nHTML;h.append(n);}return h;}
function dress(){const q=$('panel'),N=$('goldNew');if(!on||!q||!N||!q.contains(N)||$('r4580')||!D.documentElement.classList.contains('r1086Hanji')||!D.documentElement.classList.contains('r2293'))return;
 const DN=window.__STORYWORLD_DANCES_R74__,C=G(()=>StoryGoldenCoreR72,null),p=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.localPlayer?.(),null)||G(()=>player,null),h2=q.querySelector('h2'),learn=$('goldLearn'),auto=$('goldAuto'),test=$('goldTest'),msg=$('goldMessage'),cards=q.querySelector('.cards'),ub=[...q.querySelectorAll('[data-gold-upgrade]')],pol=$('dancePolicyR75'),tabs=[...q.querySelectorAll(':scope>.actions:first-child>button')].filter(b=>!b.id);
 if(!DN||!C||!p||!h2||!learn||!auto||!test||!msg||!cards||ub.length<5||tabs.length!==2)return;/* 뼈대가 다르면 예전 창 그대로 */
 const k=tabs[0].disabled?'gold':'silver',s=DN.state(k,p),st=C.stats(s,k),silver=k==='silver',pts=Number.isSafeInteger(p.points)?p.points:0,rank=G(()=>window.__STORYWORLD_PROGRESSION_R62__.ranks('threadDanceR63',p),0)||0,nm=silver?'은색실':'금실',title=silver?'은색실':'황금실',defBtn=$('silverDefaultR243')||$('silverDefaultR74');
 const box=el('div',k);box.id='r4580';
 const old=[...q.children].filter(e=>e!==h2&&e.id!=='r176Nav'&&e.id!=='goldClose'&&!e.classList.contains('r1269Veil'));
 // 갈래
 const nav=el('nav');nav.setAttribute('aria-label','실 고르기');tabs.forEach(b=>{if(b.disabled){b.disabled=false;b.setAttribute('aria-current','page');b.onclick=null;}nav.append(b);});
 // 지금 할 일
 const step=!s.designs.length?'draw':!s.learned?'learn':!s.equipped.length?'equip':'cast',lead=el('div','lead'),say=el('p','say');
 say.textContent=step==='draw'?'칼이 지나갈 길을 직접 그립니다. 그린 획을 차례대로 순간이동하며 벱니다.':step==='learn'?(rank<1?'먼저 실검무를 1단계 이상 배워야 '+title+'을 습득할 수 있습니다.':silver?'도안이 준비되었습니다. 은색실은 포인트 없이 습득합니다.':'도안이 준비되었습니다. 포인트 1점으로 황금실을 습득합니다.'):step==='equip'?(silver?'쓸 도안을 장착하면 실검무를 누를 때 은색실이 먼저 나갑니다.':'쓸 도안을 장착하면 싸움에서 황금실을 쓸 수 있습니다.'):'장착한 도안을 획 순서대로 순간이동하며 벱니다.';
 learn.textContent=title+' 습득';test.textContent='발동해 보기';lead.append(say);const hide=b=>{b.hidden=true;b.style.setProperty('display','none','important');return b;};
 // 도안
 const des=el('section','des');des.append(head('도안',s.designs.length?'<b>'+s.designs.length+'</b> / '+st.slots+'칸':''));let first=true;
 for(const a of cards.querySelectorAll('.gold-design')){const cv=a.querySelector('canvas'),d=s.designs.find(d=>d.id===cv?.dataset.goldPreview);if(!d)continue;const i=s.equipped.indexOf(d.id),strong=a.querySelector('strong'),sm=a.querySelector('small'),row=el('div','nm');thread(cv,d.strokes,silver);strong.title=d.name;row.append(strong,sm);sm.textContent=d.strokes.length+'획';cv.after(row);if(i>=0){a.classList.add('eq');cv.after(el('span','tag','장착 '+(i+1)));}
  const eq=a.querySelector('[data-gold-op=equip]'),acts=a.querySelector('.actions');if(eq){acts.prepend(eq);if(!s.learned)eq.setAttribute('aria-disabled','true');if(step==='equip'&&first){eq.classList.add('go');first=false;}}for(const b of acts.querySelectorAll('button'))b.setAttribute('aria-label',d.name+' '+b.textContent);}
 if(step==='draw'){N.textContent='도안 그리기';N.classList.add('go');lead.append(N);}
 else{const free=st.slots-s.designs.length;N.textContent='새 도안 그리기';N.classList.add('tile');N.append(el('small','',free>0?'빈 칸 '+free+'개':'빈 칸이 없습니다'));cards.append(N);}
 if(step==='learn'&&rank>=1){learn.classList.add('go');lead.append(learn);}else lead.append(hide(learn));
 if(step==='cast'){test.classList.add('go');lead.append(test);}else lead.append(hide(test));
 des.append(cards);
 // 강화
 const up=el('section','ups0');up.append(head('강화','남은 포인트 <b>'+pts.toLocaleString('ko-KR')+'</b>'));const ups=el('div','ups');
 for(const b of ub){const key=b.dataset.goldUpgrade,r=s.ranks[key],cost=key==='equip'?7:1,max=key!=='damage'&&r>=CAP[key],nx=G(()=>C.stats({...s,ranks:{...s.ranks,[key]:key==='damage'?C.increment(r):Number(r)+1}},k)[key],st[key]),row=el('div',max||!s.learned||pts<cost?'up off':'up'),v=el('span','v'),now=el('span','now',SHOW[key](st[key]));
  v.append(now);if(!max){const ar=el('span','ar','→');ar.setAttribute('aria-hidden','true');v.append(ar,el('span','next',SHOW[key](nx)));}
  b.textContent=max?'최대':cost+'점';b.setAttribute('aria-label',NAME[key]+(max?' 최대 단계':' 강화, 포인트 '+cost+'점'));b.setAttribute('aria-disabled',String(max||!s.learned||pts<cost));
  row.append(el('span','k',NAME[key]),v,el('span','lv',short(r)+'단계'),b);ups.append(row);if(lastKey===key&&msg.textContent&&/강화했습니다/.test(msg.textContent))G(()=>now.animate([{color:SEAL},{color:INK}],{duration:240,easing:OUT,id:'now'}));}
 up.append(ups);
 // 쓰는 때
 const use=el('section','use');use.append(head('쓰는 때'));const a1=el('div','sw'),a2=el('div','sw');auto.textContent='자동·반자동 싸움에서도 쓰기';swt(auto,s.autoUse===true);a1.append(auto);if(defBtn?.id==='silverDefaultR243'){const v=defBtn.getAttribute('aria-pressed')==='true';defBtn.removeAttribute('aria-pressed');defBtn.textContent='기본 실검무도 함께 쓰기';swt(defBtn,v);a1.append(defBtn);}else if(defBtn){defBtn.className='plain';a1.append(defBtn);}
 use.append(a1);if(pol){a2.append(el('span','q','보스가 있을 때만 쓰기'),pol);use.append(a2);}
 const kr=el('div','sw keyrow'),keys=el('div','keys');for(const [a,t] of silver?[['T','은색실']]:[['G','첫째 도안부터'],['Shift G','둘째부터'],['Ctrl G','셋째부터']]){const x=el('span');x.append(el('kbd','',a),D.createTextNode(t));keys.append(x);}kr.append(el('span','q','누르는 키'),keys);use.append(kr);
 // 규칙
 const more=el('details','more'),ul=el('ul');more.append(el('summary','','규칙 자세히'));for(const t of [
  '습득하려면 실검무 1단계와 저장한 도안이 필요합니다.',silver?'은색실은 황금실과 따로 도안을 7개까지 저장합니다.':'저장칸은 7칸에서 시작해 1점에 한 칸씩 12칸까지 늘어납니다.','동시장착은 7점을 한 번 쓰면 1개에서 3개로 늘어납니다.','속도는 7단계까지 오르고, 재사용 시간은 3초까지 줄어듭니다.','도안을 편집하거나 복제하거나 바꿔 끼우는 일은 무료입니다.','장착을 바꿔도 재사용 시간은 이어집니다.','저절로 나가게 하려면 설정의 자동 기술도 켜야 합니다.',...(silver?['T와 실검무 단추는 장착한 은색실을 먼저 씁니다.','기본 실검무도 함께 쓰면, 은색실이 쉬는 동안 기본 실검무가 나갑니다. 꺼 두면 장착한 은색실만 나갑니다.']:['T는 기본 실검무나 장착한 은색실을 씁니다.']),'예전에 한도를 넘겨 쓴 속도 포인트는 한 번 돌려드립니다.'])ul.append(el('li','',t));more.append(ul);
 const arch=old.find(e=>e.tagName==='SECTION'&&e!==pol&&!e.id);box.append(nav,lead);if(s.designs.length)box.append(des);box.append(up,use);if(arch){arch.classList.add('old');box.append(arch);}box.append(more);
 // 방금 한 일은 누른 마디의 제목 줄에
 const spot=lastKey&&CAP[lastKey]||lastKey==='damage'?up:lastKey==='auto'?use:s.designs.length?des:up;const hd=spot.querySelector('.hd'),line=spot===up&&msg.textContent&&G(()=>matchMedia('(max-width:900px)').matches,false)?up.querySelector('[data-gold-upgrade="'+lastKey+'"]')?.closest('.up'):null;
 if(line)line.append(msg);/* 좁은 화면은 마디 제목이 화면 밖이라 누른 줄 아래에 */else hd.insertBefore(msg,hd.querySelector('.n'));
 const lost=old.flatMap(e=>[...(e.matches('button,input,select')?[e]:e.querySelectorAll('button,input,select'))]).filter(b=>!box.contains(b));if(lost.length){const x=el('div','sw');for(const b of lost){b.classList.add('plain');x.append(b);}use.append(x);}/* 나중에 다른 겹이 더한 단추를 잃지 않는다 */
 for(const e of old)if(!box.contains(e))e.remove();h2.after(box);stats.dressed++;refocus(box);}
// 창이 통째로 다시 그려져도 누르던 단추를 그대로 쥔다
let held=null;
function refocus(box){const h=held;held=null;if(!h||performance.now()-h.at>1500)return;const e=h.id?$(h.id):h.up?box.querySelector('[data-gold-upgrade="'+h.up+'"]'):[...box.querySelectorAll('[data-gold-op]')].find(b=>b.dataset.goldOp===h.op&&b.dataset.goldId===h.gid);if(e&&!e.hidden)e.focus({preventScroll:true});}
D.addEventListener('click',e=>{const b=e.target?.closest?.('#r4580 button');if(!b)return;const d=b.dataset;lastKey=d.goldUpgrade||(b.classList.contains('swb')?'auto':null);held=d.goldUpgrade?{up:d.goldUpgrade,at:performance.now()}:d.goldOp?{op:d.goldOp,gid:d.goldId,at:performance.now()}:b.classList.contains('swb')?{id:b.id,at:performance.now()}:null;},true);
function boot(){const q=$('panel');if(!q){setTimeout(boot,300);return;}put();new MutationObserver(()=>{try{dress();}catch(e){fail(e);}}).observe(q,{childList:true});}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.__STORYWORLD_THREAD_WINDOW_R4580__=Object.freeze({revision:REV,set(v){on=!!v;G(()=>on?localStorage.removeItem(KEY):localStorage.setItem(KEY,'off'));return on;},inspect:()=>({revision:REV,on,...stats,last})});
})();
