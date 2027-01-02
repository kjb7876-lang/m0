// R150 — 렉 줄이기: 실제 기기에서 장면이 느리면 무거운 꾸밈 층을 자동으로 끄는 '가벼운 화면' + 성능 표시(사용자 2026-10-30 "렉너무심한데 최적화",
//  "8시간 동안 플레이하며 렉 개선"). 측정(헤드리스 dist00): 게임 화면 위에 화면 크기 층이 14개 겹치고, 그중 5개가 섞어 칠하기
//  (soft-light 녹·횃불, multiply 어둠, overlay 노이즈, screen 주변 환경빛)라 휴대폰 그래픽에서는 층마다 화면 전체를 한 번 더 칠한다.
//  헤드리스는 그래픽 카드가 없어 이 비용을 잴 수 없다(화면 합치기마다 WebGL 그림을 다시 읽어 와 시간이 대부분 그쪽으로 감) — 그래서 기기에서 직접 잰다:
//  · 플레이 중(서사·창·로딩·숨김 아님) 장면 간격을 모아 4초 넘게 중앙값이 28ms(약 36장/초)보다 느리면 '가벼운 화면'을 켠다(자동, 한 번 켜면 그 판에서는 유지).
//  · 가벼운 화면: 녹 얼룩·바닥 안개·불티(R123), 필름 노이즈(R114), 떠다니는 먼지(R100), 주변 환경빛(R62), 게임 화면 색 보정 필터를 끈다.
//    어둠(비네트)·횃불 빛·빛 웅덩이는 길과 적이 보이게 하는 것이라 남긴다. 판정·피해·저장·그림 자산은 건드리지 않는다.
//  · 자동 켜기는 사람이 쓰는 브라우저에서만 한다(navigator.webdriver 인 자동 시험 브라우저는 그래픽 카드 없이 소프트웨어로 그려 장면 간격이 실제와 무관하다).
//  · R153: 성능 표시는 왼쪽 위 목표 안내와 겹치지 않게 길잡이 나침반 아래(위에서 150px)에 둔다.
//  · 설정 간이설정에 '렉 줄이기 자동/켜기/끄기'와 '초당 장면 수 표시'(왼쪽 위 작은 글씨: 장면/초 · 한 장면에 걸린 시간 ms). storyworld.r150.perf 에 저장.
//  · R4077(사용자 2026-12-31 느린 컴퓨터에서 "가만히있으면 장면/초 60 나오고 몹3,4마리전투나 보스전할때는 30나옴"): '렉 원인 자세히'를 켜면
//    가만히·싸움·보스전마다 한 장면이 셈·모으기·칠하기·기타·브라우저에 몇 ms 씩, 그래픽 카드에 몇 ms 가 드는지, 나눠 그리기(R2091)와 화질 단계(R97)가 무엇을 골랐는지 적는다. 헤드리스로는 이 컴퓨터에서만 커지는 몫을 못 본다. 기본 꺼짐, 꺼져 있으면 아무것도 감싸지 않는다.
//  · R4079: '렉 원인 찾기'(설정 단추). 싸우는 동안 화면의 한 부분씩(위에 겹친 어둠·빛, 글자·버튼, 바닥, 몸, 이펙트, 해상도 절반, 나눠 그리기) 뺐다 넣었다 하며
//    그 컴퓨터에서 무엇을 빼면 몇 ms 빨라지는지 잰다. 그리기만 건드리고 게임 셈·판정은 그대로다. 끝나거나 창이 뜨거나 멈추면 뺀 것을 바로 되돌린다.
(()=>{'use strict';
if(window.__STORYWORLD_PERF_R150__)return;
const KEY='storyworld.r150.perf',SLOW_MS=28,NEED_MS=4000;
let prefs={lite:'auto',meter:false,detail:false};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
if(!['auto','on','off'].includes(prefs.lite))prefs.lite='auto';
const automated=!!(typeof navigator!=='undefined'&&navigator.webdriver);
const stats={frames:0,playFrames:0,slowChecks:0,autoOn:0,checks:0,median:null,p90:null,work:null,lite:false,reason:''};let lastError=null;
const fail=e=>{lastError=String(e?.message||e).slice(0,160);};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(probe?{...prefs,meter:probe.meter}:prefs));}catch(_){}};
const say=(t,s=3.2)=>{try{if(typeof toast==='function')toast(t,s);}catch(_){}};
const playing=()=>{try{return typeof started!=='undefined'&&started&&!modal&&!loading&&!storyScene&&!document.hidden;}catch(_){return false;}};
function css(){if(document.getElementById('perfR150Css'))return;const s=document.createElement('style');s.id='perfR150Css';
 s.textContent='html.swLiteR150 #darkR123 [data-d="rust"],html.swLiteR150 #darkR123 [data-d="fog"],html.swLiteR150 #darkR123 [data-d="cv"],'
 +'html.swLiteR150 #cinemaR114 [data-c="grain"],html.swLiteR150 #ambienceR100,html.swLiteR150 #passiveEnvironmentR62{display:none!important}'
 +'html.swLiteR150 #phase1-webgl{filter:none!important}'
 +'#perfMeterR150{position:fixed;left:8px;top:150px;z-index:99999;pointer-events:none;font:12px/1.3 monospace;color:#d8f0d0;background:rgba(0,0,0,.55);padding:2px 6px;border-radius:4px;white-space:pre}'
 +'#perfMeterR150[hidden]{display:none}'
 +'html.swCutVeilR4079 :is(#cinemaR114,#darkR123,#vignetteR100,#r2130Veil,#r182Cone,#r780Marks,#ambienceR100){opacity:0!important}'
 +'html.swCutHudR4079 :is(#combat-hud-r51,#r1153-status-hud,#phase1-labels,#minipanel,#banner,#navCompassR100,body>header,body>footer){opacity:0!important}';document.head.appendChild(s);}
function setLite(on,why){stats.lite=!!on;stats.reason=why||'';document.documentElement.classList.toggle('swLiteR150',!!on);meterText();}
function apply(){setLite(prefs.lite==='on'||(prefs.lite==='auto'&&stats.autoOn>0),prefs.lite==='on'?'setting':stats.autoOn?'auto':'');}
// 장면 간격·한 장면 일 시간: 이 스크립트의 장면 콜백이 게임 그리기보다 먼저 불리므로(먼저 등록), 콜백 시작부터 그 장면의 그리기가 끝난 뒤 메시지까지를 잰다.
const gaps=[],works=[];let last=0,since=0,slowSince=0,t0=0;const ch=typeof MessageChannel==='function'?new MessageChannel():null;
if(ch)ch.port1.onmessage=()=>{if(t0){works.push(performance.now()-t0);if(works.length>120)works.shift();if(cur)closeFrame(performance.now());t0=0;}};
// ── R4077 렉 원인 자세히 ── 장면 하나 = 이 스크립트의 콜백(맨 처음)부터 브라우저가 그 장면을 다 내보낸 뒤 메시지까지. 끝에서 두 번째 표시(jsEnd)는 메시지에서 건 콜백이라 모든 고리보다 뒤에 불린다.
const KINDS=['idle','fight','boss'],KEEP=600,rec={idle:[],fight:[],boss:[]},asks=[];let probe=null,found=null,cur=null,inTick=false,inGL=false,jsEnd=0,prev=null,GL=null,timer=null,hooked=false,card='',split0=null;
const detailOn=()=>!!(prefs.meter&&(prefs.detail||probe)),clock=()=>performance.now(),peek=(f,d)=>{try{const v=f();return v===undefined||v===null?d:v;}catch(_){return d;}};
function clearDetail(){for(const k of KINDS)rec[k].length=0;cur=null;split0=null;}
function hook(){if(!hooked&&typeof tick==='function'&&typeof draw==='function'){hooked=true;const T=tick,D=draw;
  tick=function(...a){if(!cur||inTick)return T.apply(this,a);const s=clock(),c=cur;inTick=true;try{return T.apply(this,a);}finally{inTick=false;c.tick+=clock()-s;c.ticks++;}};
  draw=function(...a){if(!cur)return D.apply(this,a);const s=clock(),c=cur,g=c.gl;try{return D.apply(this,a);}finally{c.draw+=clock()-s-(c.gl-g);}};}
 const r=peek(()=>window.__STORYWORLD_PHASE1__.controller.state.three.renderer,null);if(!r||r===GL||typeof r.render!=='function')return;GL=r;const gl=peek(()=>r.getContext(),null),B=r.render;
 timer=gl&&peek(()=>gl.getExtension('EXT_disjoint_timer_query_webgl2'),null)||null;if(timer&&typeof gl.createQuery!=='function')timer=null;card=String(peek(()=>gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),'')||'').replace(/^ANGLE \([^,]*, ?/,'').replace(/ ?\(0x[\s\S]*$/,'').slice(0,40);const X=timer;
 r.render=function(...a){const m=probe?.cut?.mask;if(m&&a[1]?.layers?.mask===m&&a[0]===peek(()=>window.__STORYWORLD_PHASE1__.controller.state.three.scene,null))return;if(!cur||inGL)return B.apply(this,a);const c=cur,I=r.info?.render,n0=I?.calls||0,s=clock();let q=null;inGL=true;
  if(X&&asks.length<60)try{q=gl.createQuery();gl.beginQuery(X.TIME_ELAPSED_EXT,q);}catch(e){q=null;fail(e);}
  try{return B.apply(this,a);}finally{inGL=false;if(q)try{gl.endQuery(X.TIME_ELAPSED_EXT);asks.push({gl,X,q,c});c.wait++;}catch(e){fail(e);}c.gl+=clock()-s;if(I)c.calls+=r.info.autoReset?I.calls:I.calls-n0;}};}
// 그래픽 카드 답은 몇 장면 뒤에 온다. 기다리지 않고, 와 있는 것만 읽는다
function answers(){while(asks.length){const {gl,X,q,c}=asks[0];if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))return;asks.shift();if(gl.getParameter(X.GPU_DISJOINT_EXT))c.lost=true;else c.gpu+=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;c.wait--;gl.deleteQuery(q);}}
function kindNow(c){let boss=false;const p=peek(()=>player,null),L=peek(()=>room.enemies,[]);if(p)for(const e of L){if(!(e?.hp>0)||e.spawnState!==undefined&&e.spawnState!=='active')continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<8)c.foes++;if((e.boss||e.midboss)&&d<14)boss=true;}return boss?'boss':c.foes?'fight':'idle';}
function openFrame(gap){if(!detailOn()){cur=null;return;}hook();jsEnd=0;cur={gap,tick:0,ticks:0,draw:0,gl:0,calls:0,foes:0,fx:peek(()=>effects.length,0),gpu:0,timed:!!timer,wait:0,lost:false,work:0,other:0,browser:0};cur.kind=kindNow(cur);}
function closeFrame(at){const c=cur;cur=null;try{if(jsEnd&&jsEnd>=t0){c.work=at-t0;c.browser=at-jsEnd;c.other=Math.max(0,jsEnd-t0-c.tick-c.draw-c.gl);const L=rec[c.kind];L.push(c);if(L.length>KEEP)L.shift();}if(probe)prev=c;answers();}catch(e){fail(e);}if(detailOn())requestAnimationFrame(()=>{jsEnd=clock();});}
function mean(L){const o={n:L.length};for(const k of ['gap','work','tick','ticks','draw','gl','other','browser','calls','foes','fx'])o[k]=Math.round(L.reduce((a,c)=>a+c[k],0)/L.length*100)/100;const G=L.filter(c=>c.timed&&!c.wait&&!c.lost);o.gpu=G.length?Math.round(G.reduce((a,c)=>a+c.gpu,0)/G.length*100)/100:null;return o;}
function detail(){if(!detailOn())return null;const o={};for(const k of KINDS)if(rec[k].length)o[k]=mean(rec[k]);const F=rec.fight.concat(rec.boss);if(F.length>=20)o.slow=mean(F.sort((a,b)=>b.work-a.work).slice(0,Math.ceil(F.length/10)));return o;}
function detailText(){const D=detail();if(!D)return'';const f=v=>v.toFixed(1),line=(name,q)=>q?'\n'+name+' '+(q.gap>0?Math.round(1000/q.gap):'-')+'장 · '+f(q.work)+'ms = 셈 '+f(q.tick)+'('+f(q.ticks)+'번) 모으기 '+f(q.draw)+' 칠하기 '+f(q.gl)+' 기타 '+f(q.other)+' 브라우저 '+f(q.browser)+' · 그래픽 '+(q.gpu===null?'-':f(q.gpu))+' · 몹 '+f(q.foes)+' 이펙트 '+Math.round(q.fx)+' 칠 '+Math.round(q.calls)+'번':'';
 const S=peek(()=>window.__STORYWORLD_SPLIT_DRAW_R2091__.inspect(),null),Q=peek(()=>window.__STORYWORLD_PERF_R97__.inspect(),null);let how='';
 if(S&&S.first>=0){if(!split0)split0=S;const two=S.first-split0.first,all=two+S.whole-split0.whole;how+='\n나눠 그리기 '+(S.mode==='off'?'꺼짐':({early:'미리',late:'나중',whole:'통째로'}[S.plan]||'-')+(all>0?' '+Math.round(two/all*100)+'%':''));}
 if(Q&&Q.scale>0)how+=(how?' · ':'\n')+'화질 '+Math.round(Q.scale*100)/100+(Q.scaleLocked?' 굳음':'');
 return line('가만히',D.idle)+line('싸움',D.fight)+line('보스전',D.boss)+line('느린 때',D.slow)+'\n'+place()+how;}
// ── R4079 렉 원인 찾기 ── 부분 하나를 SPAN 장면 넣고, SPAN 장면 뺀다(번갈아 순서를 바꿈). 바꾼 직후 SKIP 장면은 버린다. 평균을 견주므로 60Hz 화면에서 계단으로 떨어져도 찾는다.
const SPAN=14,SKIP=4,ROUNDS=5,FOUND='storyworld.r4079.result',html=()=>document.documentElement.classList;
const CUTS=[{key:'veil',name:'화면 위 어둠·빛 겹',on(){html().toggle('swCutVeilR4079',true);},off(){html().toggle('swCutVeilR4079',false);}},
 {key:'hud',name:'체력 막대·글자·버튼',on(){html().toggle('swCutHudR4079',true);},off(){html().toggle('swCutHudR4079',false);}},
 {key:'floor',name:'바닥',mask:2},{key:'body',name:'벽·몸(영웅·몹·물건)',mask:4},{key:'over',name:'이펙트·덧그림',mask:8},{key:'half',name:'해상도 절반',half:true},
 {key:'split',name:'나눠 그리기',on(){const S=window.__STORYWORLD_SPLIT_DRAW_R2091__;this.was=S.inspect().mode;S.set('off');},off(){if(this.was){window.__STORYWORLD_SPLIT_DRAW_R2091__.set(this.was);this.was=null;}}},
 {key:'lod',name:'몸 면 줄이기',on(){window.__STORYWORLD_BODY_LOD_R4080__.pause(true);},off(){window.__STORYWORLD_BODY_LOD_R4080__.pause(false);}},
 /* R4083 이것만은 빼는 것이 아니라 잠깐 켜 본다: 화면 위 겹을 셰이더 한 장으로(veil-final-r4083, 기본 꺼짐). ok = 정말 켜졌나, 안 켜진 짝은 버린다 */
 {key:'one',name:'겹을 한 장으로 합치기(시험)',says:'겹을 한 장으로 합치면(시험)',need:()=>!!window.__STORYWORLD_VEIL_R4083__,on(){window.__STORYWORLD_VEIL_R4083__.trial(true);},off(){window.__STORYWORLD_VEIL_R4083__.trial(false);},ok:()=>window.__STORYWORLD_VEIL_R4083__.on(),end(){window.__STORYWORLD_VEIL_R4083__.release();}}];
function hookSize(){const t=peek(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);if(!t||t.r4079||typeof t.render!=='function')return;t.r4079=true;const B=t.render;t.render=function(f,...a){if(probe?.cut?.half&&f?.viewport)f.viewport={...f.viewport,dpr:Math.min(f.viewport.dpr,f.settings?.lowFx?1:1.5)*.5};return B.call(this,f,...a);};}
function cutOff(){const c=probe?.cut;if(!c)return;probe.cut=null;peek(()=>c.off?.());}
function probeStart(){if(probe)return;css();found=null;probe={cuts:CUTS.filter(c=>!c.need||peek(c.need,false)),miss:false,i:0,side:0,left:SKIP+SPAN,rows:[],pair:[null,null],bag:[],base:[],wait:true,cut:null,meter:prefs.meter};prefs.meter=true;peek(()=>window.__STORYWORLD_PERF_R97__.setAdaptive(false));say('렉 원인 찾기: 몹과 계속 싸워 주세요. 1분쯤 걸리고, 재는 동안 화면이 깜박입니다.',5);meterText();}
function probeStop(){if(!probe)return;cutOff();for(const c of probe.cuts)peek(()=>c.end?.());if(prefs.meter)prefs.meter=probe.meter;probe=null;peek(()=>window.__STORYWORLD_PERF_R97__.setAdaptive(true));if(!detailOn())cur=null;meterText();}
// 장면 하나가 시작될 때: 싸우는 중이 아니면 뺀 것을 되돌리고 그 칸을 처음부터
function probeFrame(play){if(!probe)return;const P=probe,C=P.cuts,want=C[P.i%C.length],now=play&&cur&&cur.kind!=='idle';if(!now){if(!play||++P.idle>45||P.wait){cutOff();P.left=SKIP+SPAN;P.bag=[];P.wait=true;}return;}
 P.idle=0;P.wait=false;hookSize();const out=((P.i/C.length|0)+P.side)%2===1;if(out&&P.cut!==want){cutOff();P.cut=want;try{want.on?.();}catch(_){}}else if(!out&&P.cut)cutOff();cur.probe=[P.i,P.side,P.left<=SPAN];}
function probeFrameEnd(c){const P=probe;if(!P||!c.probe||c.probe[0]!==P.i||c.probe[1]!==P.side||P.wait)return;const C=P.cuts;if(c.probe[2]){P.bag.push(c);if(P.cut?.ok&&!peek(P.cut.ok,false))P.miss=true;}P.last=c;if(--P.left>0)return;
 const out=((P.i/C.length|0)+P.side)%2;P.pair[out]=P.bag;P.bag=[];P.left=SKIP+SPAN;if(P.side===0){P.side=1;return;}
 P.rows.push({k:P.i%C.length,a:P.pair[0],b:P.miss?[]:P.pair[1]});P.miss=false;P.side=0;P.pair=[null,null];if(++P.i>=C.length*ROUNDS)probeEnd();}
// 장면이 실제로 든 시간 = 다음 장면이 시작될 때까지(gap 은 앞 장면의 것이라 하나씩 밀어 둔다)
const avg=(L,f)=>{const v=L.map(f).filter(x=>Number.isFinite(x));return v.length?v.reduce((a,b)=>a+b,0)/v.length:null;},gpuOf=c=>c.timed&&!c.wait&&!c.lost?c.gpu:NaN;
const PARTS=[['tick','셈'],['draw','모으기'],['gl','칠하기'],['other','기타'],['browser','브라우저']],partsOf=L=>Object.fromEntries(PARTS.map(([k])=>[k,avg(L,x=>x[k])]));
function probeEnd(){const R=probe.rows,all=R.flatMap(r=>r.a),whole=all.filter(x=>x.work>0&&Number.isFinite(x.span)),slow=whole.slice().sort((a,b)=>b.span-a.span).slice(0,Math.ceil(whole.length/10));const every=probe.cuts.map((c,k)=>{const L=R.filter(r=>r.k===k&&r.b.length),d=L.map(r=>avg(r.a,x=>x.span)-avg(r.b,x=>x.span)).filter(Number.isFinite),m=d.length?d.reduce((a,b)=>a+b,0)/d.length:0,g=L.map(r=>[avg(r.a,gpuOf),avg(r.b,gpuOf)]).filter(q=>q[0]!==null&&q[1]!==null);
   return{key:c.key,name:c.name,says:c.says||c.name+' 빼면',ok:!c.ok||d.length>0,n:d.length,gap:m,err:d.length>1?Math.sqrt(d.reduce((a,b)=>a+(b-m)**2,0)/(d.length-1)/d.length):0,gpu:g.length?g.reduce((a,q)=>a+q[0]-q[1],0)/g.length:null};}).sort((a,b)=>b.gap-a.gap),rows=every.filter(r=>r.ok);
 found={gap:avg(all,x=>x.span),work:avg(all,x=>x.work),gpu:avg(all,gpuOf),foes:avg(all,x=>x.foes),rows,missed:every.filter(r=>!r.ok).map(r=>r.name),parts:whole.length?partsOf(whole):null,slow:slow.length?{gap:avg(slow,x=>x.span),...partsOf(slow)}:null};probeStop();found.text=foundText(found);try{localStorage.setItem(FOUND,found.text);}catch(_){}meterText();say('렉 원인 찾기 끝. 왼쪽 위 결과를 사진으로 찍거나 설정에서 복사해 주세요.',6);}
function foundText(F){const f=v=>(Math.round(v*10)/10).toFixed(1),G=v=>v===null?'-':f(v),cut=q=>PARTS.map(([k,name])=>name+' '+f(q[k])).join(' ');return'렉 원인 찾기 끝 · 지금 '+Math.round(1000/F.gap)+'장('+f(F.gap)+'ms, 주 계산 '+f(F.work)+', 그래픽 '+G(F.gpu)+') 몹 '+f(F.foes)
  +(F.parts?'\n 주 계산 = '+cut(F.parts):'')+(F.slow?'\n 느린 장면(열에 하나) '+f(F.slow.gap)+'ms = '+cut(F.slow):'')
  +F.rows.map(r=>'\n '+r.says+' '+(r.gap>=0?'-':'+')+f(Math.abs(r.gap))+'ms(±'+f(r.err)+') '+Math.round(1000/Math.max(1,F.gap-r.gap))+'장'+(r.gpu===null?'':' · 그래픽 '+(r.gpu>=0?'-':'+')+f(Math.abs(r.gpu)))).join('')+F.missed.map(m=>'\n '+m+'는 이 화면에서 켜지지 않아 재지 못함').join('')+'\n '+where()+place();}
// R4082 어디서 쟀는지: 지역 이름 + 번호(같은 컴퓨터라도 지역마다 무거운 것이 다르다)
const where=()=>{const id=peek(()=>room.id,'')||'',t=peek(()=>regionById[id].title,'')||'';return id||t?(t?t+(id?' ':''):'')+id+' · ':'';};
const place=()=>'창 '+innerWidth+'×'+innerHeight+(window.devicePixelRatio>0?' 배율 '+Math.round(devicePixelRatio*100)/100:'')+(card?' · '+card:'');
const probeText=()=>probe?'\n렉 원인 찾기 '+Math.floor((probe.i+probe.side/2)/(probe.cuts.length*ROUNDS)*100)+'%'+(probe.wait?' · 몹과 싸우면 이어서 잽니다':' · 계속 싸워 주세요'):found?'\n'+found.text:'';
function loop(t){try{stats.frames++;const play=playing(),last0=last&&t-last<1000?last:0;if(play&&last&&t-last<1000){gaps.push(t-last);if(gaps.length>120)gaps.shift();stats.playFrames++;since+=t-last;}else if(!play){since=0;slowSince=0;gaps.length=0;}/* R159: 서사·창·로딩 동안 끊긴 시간을 '연속 느림'으로 세지 않는다 */
  last=t;if(probe&&!play){prev=null;probeFrame(false);}if(play&&ch&&!t0&&prefs.meter){t0=performance.now();try{openFrame(last0?t-last0:0);if(prev){prev.span=last0?t-last0:NaN;const q=prev;prev=null;probeFrameEnd(q);}probeFrame(true);}catch(e){cur=null;fail(e);}ch.port2.postMessage(0);}/* R157: 한 장면 시간은 성능 표시를 켰을 때만 잰다(자동 전환은 장면 간격만 쓴다) */
  if(since>=2000){since=0;check(t);}}catch(e){fail(e);}requestAnimationFrame(loop);}
function q(a,p){if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor((s.length-1)*p))];}
function check(t){stats.checks++;stats.median=Math.round(q(gaps,.5)*10)/10;stats.p90=Math.round(q(gaps,.9)*10)/10;stats.work=works.length?Math.round(q(works,.5)*10)/10:null;
 if(stats.median>SLOW_MS){stats.slowChecks++;if(!slowSince)slowSince=t;}else slowSince=0;
 if(prefs.lite==='auto'&&!stats.autoOn&&!probe&&!automated&&slowSince&&t-slowSince>=NEED_MS-2000){stats.autoOn++;apply();say('화면이 느려서 꾸밈 효과 일부(안개·불티·노이즈·먼지)를 껐습니다. 설정 › 렉 줄이기에서 바꿀 수 있습니다.');}
 meterText();}
let meter=null;function meterText(){try{if(!prefs.meter&&!probe&&!found){if(meter)meter.hidden=true;return;}if(!meter){css();meter=document.createElement('div');meter.id='perfMeterR150';meter.setAttribute('aria-hidden','true');document.body.appendChild(meter);}
 meter.hidden=false;const fps=stats.median?Math.round(1000/stats.median):'-';meter.textContent='장면/초 '+fps+' · 한 장면 '+(stats.work??'-')+'ms'+(stats.lite?' · 가벼운 화면':'')+(probe||found?'':detailText())+probeText();}catch(e){fail(e);}}
function settingsSection(){const host=document.getElementById('quickSettingsR114');if(!host||document.getElementById('perfRowR150'))return;
 const row=document.createElement('div');row.id='perfRowR150';row.className='r114-row';row.setAttribute('role','radiogroup');row.setAttribute('aria-label','렉 줄이기');
 const L={auto:'자동',on:'켜기',off:'끄기'};
 row.innerHTML='렉 줄이기(안개·불티·노이즈 끄기) '+Object.keys(L).map(k=>'<button type="button" data-r150-lite="'+k+'" aria-pressed="'+(prefs.lite===k)+'" class="'+(prefs.lite===k?'active':'')+'">'+L[k]+'</button>').join(' ')
  +' <label><input type="checkbox" data-r150-meter '+(prefs.meter?'checked':'')+'> 초당 장면 수 표시</label>'
  +' <label><input type="checkbox" data-r150-detail '+(prefs.meter&&prefs.detail?'checked':'')+'> 렉 원인 자세히</label>'
  +' <button type="button" data-r150-probe>'+(probe?'렉 원인 찾기 멈추기':'렉 원인 찾기(싸우면서 50초)')+'</button>'+(peek(()=>localStorage.getItem(FOUND),null)?' <button type="button" data-r150-copy>렉 원인 결과 복사</button>':'');
 const g=host.querySelector(':scope>.r114-row');if(g)g.after(row);else host.appendChild(row);// R153: 그래픽 품질 바로 아래(휴대폰 간이설정에서도 접히지 않음)
 row.querySelectorAll('[data-r150-lite]').forEach(b=>b.onclick=()=>{prefs.lite=b.dataset.r150Lite;save();apply();row.querySelectorAll('[data-r150-lite]').forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));});});
 const b=row.querySelector('[data-r150-probe]'),k=row.querySelector('[data-r150-copy]');if(b)b.onclick=()=>{if(probe)probeStop();else probeStart();b.textContent=probe?'렉 원인 찾기 멈추기':'렉 원인 찾기(싸우면서 50초)';};
 if(k)k.onclick=()=>{const t=peek(()=>localStorage.getItem(FOUND),'')||'';Promise.resolve(peek(()=>navigator.clipboard.writeText(t),null)).then(()=>{k.textContent='복사했습니다';},e=>{k.textContent='복사하지 못했습니다. 왼쪽 위 결과를 사진으로 찍어 주세요';fail(e);});};
 const m=row.querySelector('[data-r150-meter]');const d=row.querySelector('[data-r150-detail]');m.onchange=()=>{probeStop();prefs.meter=m.checked;if(m.checked)works.length=0;else{prefs.detail=false;found=null;if(d)d.checked=false;clearDetail();}save();meterText();};
 if(d)d.onchange=()=>{prefs.detail=d.checked;clearDetail();if(d.checked){prefs.meter=m.checked=true;works.length=0;}save();meterText();};/* R159: 다시 켜면 옛 측정값을 버린다 */}
try{css();apply();requestAnimationFrame(loop);
 if(typeof showSettings==='function'){const b=showSettings;showSettings=function(...a){const r=b.apply(this,a);try{settingsSection();}catch(e){fail(e);}return r;};}
}catch(e){fail(e);}
window.__STORYWORLD_PERF_R150__=Object.freeze({inspect:()=>({...stats,automated,prefs:{...prefs},lastError}),detail,probe(o){if(o?.start===true)probeStart();else if(o?.start===false)probeStop();return{running:!!probe,done:probe?probe.i:0,result:found};},set(p){if(p&&p.meter&&!prefs.meter)works.length=0;if(p&&'detail' in p&&p.detail!==prefs.detail)clearDetail();if(p&&'meter' in p)probeStop();prefs={...prefs,...p};save();apply();meterText();},
 _check:check,_gaps:gaps,SLOW_MS,NEED_MS});
})();
