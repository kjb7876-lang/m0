/* R123 다크 판타지 호러 톤 (지시서 docs/r123-night.md B항, 2026-10-29 밤)
 * 핵앤슬래시 호러풍: 짙은 그림자, 붉은 횃불빛, 낮게 깔린 안개, 피·녹 색감, 낮은 채도.
 *  ① 색: R114 호러 색보정(cinema-r114) 필터 끝에 녹·피 쪽으로 기우는 색(세피아+색상 회전+채도 낮춤)을 덧붙인다.
 *  ② 화면: 가장자리가 피빛으로 가라앉는 비네트, 영웅이 든 횃불처럼 흔들리는 따뜻한 빛, 바닥 쪽에 천천히 흐르는 안개, 위로 오르는 불티 몇 점.
 *  ③ 세계: 화로·횃불·등불 소품 둘레 바닥에 흔들리는 붉은 불빛(화면 안 8개까지).
 * 글자·HUD 는 화면 층 위에 있어 그대로 읽히고, 영웅 둘레는 횃불빛으로 오히려 밝아진다. 세기: 끔/약/보통(기본)/강, 설정 키 r123.dark.
 * Canonical source; copied to runtime-text by scripts/sync-r99.py. */
(()=>{'use strict';
 if(window.__STORYWORLD_DARK_R123__)return;
 const REV='R123-dark-1',LEVELS=['off','low','mid','high'],LEVEL_KO={off:'끔',low:'약',mid:'보통',high:'강'};
 const KEY=(window.__STORYWORLD_TEST_STORAGE_B1__?.prefix||'storyworld.hospital-three-pc.maze.v11:')+'r123.dark';
 const prefs={tone:'mid',torches:true,fog:true,embers:true};
 try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(LEVELS.includes(s?.tone))prefs.tone=s.tone;for(const k of['torches','fog','embers'])if(typeof s?.[k]==='boolean')prefs[k]=s[k];}catch(_){}
 function set(p={}){if(LEVELS.includes(p.tone))prefs.tone=p.tone;for(const k of['torches','fog','embers'])if(typeof p[k]==='boolean')prefs[k]=p[k];try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}
  key='';try{window.__STORYWORLD_CINEMA_R114__?.applyGrade?.(true);}catch(e){fail(e);}return{...prefs};}
 const stats={frames:0,lights:0,lightFrames:0,cmdsMax:0};let failures=0,lastError=null;const fail=e=>{failures++;lastError=String(e?.stack||e).slice(0,300);};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
 const lowFx=()=>!!(typeof settings!=='undefined'&&settings?.lowFx),reduced=()=>!!(typeof settings!=='undefined'&&settings?.reducedMotion);
 const live=()=>typeof started!=='undefined'&&started&&typeof player!=='undefined'&&!!player&&typeof room!=='undefined'&&!!room;
 const busy=()=>(typeof modal!=='undefined'&&!!modal)||(typeof storyScene!=='undefined'&&!!storyScene);
 const U=()=>(typeof TILE==='number'?TILE:34)*(typeof zoom==='number'?zoom:1);
 // 세기별 값: filter 는 R114 필터 뒤에 붙는다(녹·피 쪽 색), vig 피빛 가장자리, torch 영웅 횃불빛, fog 안개, light 화로 불빛
 const TONE={off:null,
  low:{filter:' sepia(.06) hue-rotate(-5deg) contrast(1.04)',rust:.08,shade:.08,vig:.24,torch:.10,fog:.06,light:.14,embers:6},
  mid:{filter:' sepia(.1) hue-rotate(-8deg) saturate(.9) contrast(1.08)',rust:.12,shade:.14,vig:.36,torch:.14,fog:.09,light:.20,embers:10},
  high:{filter:' sepia(.16) hue-rotate(-10deg) saturate(.82) contrast(1.12)',rust:.18,shade:.2,vig:.46,torch:.18,fog:.12,light:.26,embers:14}};
 // R1740: 꿈에서 깬 낮의 자리(종장 병실)는 붉은 횃불·피빛 가장자리·안개를 끈다. 지역이 정한 것이라 설정값은 그대로다.
 const dayR1740=()=>{try{return window.__STORYWORLD_STORY_SET_R1740__?.day?.()===true;}catch(_){return false;}};
 const tone=()=>dayR1740()?null:TONE[prefs.tone]||null;
 // R810 불면귀 밤: 두 구역은 녹·피 쪽 세피아·붉은 색조 돌림을 빼고 대비만 — 세피아가 남색 달빛을 누런 모래빛으로 덮었다(헤드리스 실측 파랑-빨강 -0.03~-0.04).
 //  세기 끔(off)이면 그대로 끔. 다른 지역은 그대로.
 const NIGHT_R810={last302:' saturate(.96) contrast(1.1)',last303:' saturate(.96) contrast(1.05)'};
 const nightR810=()=>{try{return typeof room!=='undefined'&&room&&(!room.layer||room.layer==='STORY')&&Object.prototype.hasOwnProperty.call(NIGHT_R810,room.id)?NIGHT_R810[room.id]:null;}catch(_){return null;}};
 // R1671 부별 빛: story-tone-r1671.js 가 지금 부의 색과 박자를 준다(가장자리·공기·횃불·티끌·색 필터). 값이 없으면(꺼짐·꿈 층·표에 없는 지역) 아래가 모두 예전 그대로 돈다.
 const storyLight=()=>{try{return window.__STORYWORLD_STORY_TONE_R1671__?.light?.()||null;}catch(_){return null;}};
 function filter(){const T=tone();if(!T)return'';return nightR810()||T.filter;}
 const storyFilter=()=>{const f=filter();return f&&!nightR810()&&storyLight()?.filter||f;};

 // ---- ② 화면 층 --------------------------------------------------------------------------------------
 let host=null,cv=null,key='',embers=[],lastT=0;
 function stageEl(){return typeof document!=='undefined'?document.getElementById('stage'):null;}
 function fogURL(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');if(!g)return null;let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  for(let i=0;i<60;i++){const x=r()*256,y=r()*256,rr=24+r()*60;for(const[dx,dy]of[[0,0],[256,0],[-256,0],[0,256],[0,-256]]){const gr=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,rr);gr.addColorStop(0,'rgba(120,118,128,.16)');gr.addColorStop(1,'rgba(120,118,128,0)');g.fillStyle=gr;g.fillRect(x+dx-rr,y+dy-rr,rr*2,rr*2);}}
  return c.toDataURL('image/png');}
 function ensureHost(){if(host?.isConnected)return host;const s=stageEl();if(!s)return null;host=document.createElement('div');host.id='darkR123';host.setAttribute('aria-hidden','true');
  // R1790: 묶음에 z-index 를 주면 안쪽 곱하기·부드러운 빛 겹이 묶음 안에 갇혀 장면과 못 섞이고 반투명 물감처럼 덮는다(검정이 떠서 뿌예짐). 높이는 겹마다 준다.
  host.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';
  host.innerHTML='<div data-d="rust" style="z-index:2;position:absolute;inset:0;mix-blend-mode:soft-light"></div><div data-d="vig" style="z-index:2;position:absolute;inset:0;mix-blend-mode:multiply"></div><div data-d="torch" style="z-index:2;position:absolute;inset:0;mix-blend-mode:soft-light"><div data-d="lift" style="position:absolute;inset:0"></div></div>'
   +'<div data-d="fog" style="z-index:2;position:absolute;left:0;right:0;bottom:0;height:62%;overflow:hidden;mask-image:linear-gradient(to top,#000 0,#000 30%,transparent 100%);-webkit-mask-image:linear-gradient(to top,#000 0,#000 30%,transparent 100%)"><div data-d="fogi" style="position:absolute;left:-768px;top:-96px;width:calc(100% + 1536px);height:calc(100% + 192px);background-repeat:repeat;background-size:768px 768px;will-change:transform"></div></div>'
   +'<canvas data-d="cv" style="z-index:2;position:absolute;inset:0;width:100%;height:100%"></canvas>';
  if(getComputedStyle(s).position==='static')s.style.position='relative';s.appendChild(host);cv=host.querySelector('canvas');
  if(!document.getElementById('darkR123Style')){const st=document.createElement('style');st.id='darkR123Style';st.textContent='@keyframes darkR123Fog{from{transform:translate3d(0,0,0)}to{transform:translate3d(768px,96px,0)}}';document.head.appendChild(st);}
  return host;}
 const part=n=>host?.querySelector('[data-d="'+n+'"]');
 const moodShade=()=>{try{const m=window.__STORYWORLD_MOOD_R123__?.inspect?.();return!!(m?.theme&&window.__STORYWORLD_MOOD_R123__.themes[m.theme]?.shade);}catch(_){return false;}};
 /* R4081: 가벼운 화면(R150)에서는 횃불빛을 빛이 닿는 네모만 겹친다(보통 화면은 예전 그대로 화면 전체를 '부드러운 빛'으로 섞는다).
    그늘을 조금 되돌리는 흰 겹(lift)의 몫은 곱하기 겹(vig)의 색에 합쳐 화면 크기 겹 하나를 없앤다. 부드러운 빛은 밝기마다 달라 곱하기로 똑같이는 못 만든다 → 가까운 값에 맞춘다. */
 const liteR4081=()=>{try{return document.documentElement.classList.contains('swLiteR150');}catch(_){return false;}};
 const LITE_UP=.0202/* 어두운~중간 밝기에 맞추되, 가장 밝은 흰 바닥이 이보다 더 밝아지지는 않게(255 가운데 5) */,LITE_RING=.55;/* 영웅 곁은 횃불 겹이 이미 '부드러운 빛'이라, 숨긴 흰 겹의 몫을 거기 실으면 예전과 더 같다(값은 옛 그림에 맞춰 고름) */
 const softWhite=(x,w)=>x+w*((x<=.25?((16*x-12)*x+4)*x:Math.sqrt(x))-x);
 function raise(css,w){return css.replace(/rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)/g,(all,r,g,b,a)=>{a=+a;if(!(a>0))return all;const C=[r,g,b].map(c=>{const K=1-a*(1-c/255);let n=0,d=0;for(let i=1;i<=10;i++){const x=i*.05;n+=x*softWhite(K*x,w);d+=x*x;}const to=Math.min(n/d,softWhite(K,w)+LITE_UP);return Math.round(clamp(1-(1-to)/a,0,1)*255);});return'rgba('+C.join(',')+','+a+')';});}
 let boxed=false;function boxTorch(on){if(on===boxed)return;boxed=on;const e=part('torch').style;part('lift').style.display=on?'none':'block';torchCss=torchAtCss='';torchAt=0;
  if(on){e.inset='auto';e.left=e.top='0';e.width=e.height='0';e.willChange='transform';}else{e.left=e.top=e.width=e.height='';e.inset='0';e.willChange=e.transform='';}e.background='none';}
 function applyLayer(){const T=tone(),ms=moodShade(),L=T?storyLight():null,lite=liteR4081(),k=prefs.tone+'|'+prefs.fog+'|'+lowFx()+'|'+reduced()+'|'+ms+'|'+!!T+(L?'|'+L.key:'')+'|'+lite;if(k===key)return;key=k;if(!ensureHost())return;host.style.display=T?'block':'none';if(!T)return;
  // 사몽 구역 분위기(R123 mood)가 이미 화면을 어둡게 하면 겹쳐 너무 어두워지지 않게 절반만
  const sh=ms?T.shade*.5:T.shade;part('rust').style.background='rgba(130,40,20,'+(ms?T.rust*.6:T.rust).toFixed(3)+')';
  part('vig').style.background='radial-gradient(ellipse 80% 75% at 50% 48%,rgba(70,58,58,'+sh+') 0,rgba(70,58,58,'+sh+') 40%,rgba(60,8,6,'+T.vig+') 100%)';
  part('rust').style.mixBlendMode=L?'color':'soft-light';/* R1790: 부마다 다른 공기 색은 밝기를 그대로 두고 색만 입힌다(검정이 뜨지 않음) */
  if(L){const c=L.css(T,sh,ms);part('rust').style.background=c.rust;part('vig').style.background=c.vig;}else if(beatOn){beatOn=false;part('vig').style.opacity='';}
  if(lite){part('vig').style.background=raise(L?L.css(T,sh,ms).vig:'radial-gradient(ellipse 80% 75% at 50% 48%,rgba(70,58,58,'+sh+') 0,rgba(70,58,58,'+sh+') 40%,rgba(60,8,6,'+T.vig+') 100%)',T.shade*(ms?.5:1)*.45);}boxTorch(lite);
  // R147: 안개는 배경 위치(background-position)를 움직이면 매 장면 화면을 다시 칠한다 → 안쪽 층을 transform 으로 옮겨 그래픽 카드가 합성만 하게.
  const f=part('fog'),fi=part('fogi')||f;if(prefs.fog&&!lowFx()){if(!fi.style.backgroundImage){const u=fogURL();if(u)fi.style.backgroundImage='url('+u+')';}f.style.opacity=String(T.fog/.09*.3);fi.style.animation=reduced()?'none':'darkR123Fog 90s linear infinite';}else{f.style.opacity='0';fi.style.animation='none';}}
 let beatOn=false,torchAt=0,torchCss='',torchAtCss='',torchR=0,embersClear=false,emberTick=0,moteWas=null;
 function frame(){if(!host||host.style.display==='none')return;const T=tone();if(!T)return;const t=performance.now()/1000,dt=clamp(t-(lastT||t),0,.1);lastT=t;
  // 영웅 횃불빛: 흔들리는 따뜻한 원(가까운 곳을 오히려 밝게)
  const tc=part('torch');if(typeof project==='function'&&!busy()){const q=project(player.x,player.y),L=storyLight(),P=L?.torch(t),c1=P?.c1||'255,150,70',c2=P?.c2||'255,110,40',fl=P?P.f:reduced()?1:.85+.1*Math.sin(t*9.1)+.05*Math.sin(t*23.7),r=Math.max(140,U()*5.2)*fl,a=(T.torch*fl).toFixed(3);
   // R147: 화면 전체 크기 그라데이션을 매 장면 새로 칠하면 기기에서 화면 전체를 다시 그린다 — 흔들림은 초당 15번, 자리는 4px 단위로 바뀔 때만 칠한다.
   const R=Math.round(r/4)*4,X=Math.round(q.x/4)*4,Y=Math.round((q.y-U()*.8)/4)*4;if(t-torchAt>=1/15){torchAt=t;if(L){beatOn=true;const b=String(L.beat(t)),v=part('vig');if(v.style.opacity!==b)v.style.opacity=b;}/* 투명도만 바꿔 다시 칠하지 않는다 */const ring=(x,y,v)=>'radial-gradient(circle '+R+'px at '+x+'px '+y+'px,rgba('+c1+','+(+v).toFixed(3)+') 0,rgba('+c2+','+(v*.5).toFixed(3)+') 45%,rgba(0,0,0,0) 100%)',w=T.shade*(moodShade()?.5:1)*.45;
    /* R1790: 겹이 제대로 섞이면 그늘은 짙고 횃불은 약해진다 → 같은 겹 안에서 횃불을 한 번 더, 그늘은 절반쯤 되돌린다(검정은 그대로) */
    const css=boxed?ring(R,R,a)+','+ring(R,R,a)+',radial-gradient(circle '+R+'px at '+R+'px '+R+'px,rgba(255,255,255,'+(w*LITE_RING).toFixed(3)+') 0,rgba(255,255,255,'+(w*LITE_RING).toFixed(3)+') 50%,rgba(255,255,255,0) 100%)':ring(X,Y,a);
    if(css!==torchCss){torchCss=css;tc.style.background=css;if(boxed){tc.style.width=tc.style.height=R*2+'px';torchR=R;}else{const li=part('lift');if(li)li.style.background=css+',rgba(255,255,255,'+w.toFixed(3)+')';}stats.torchPaints=(stats.torchPaints||0)+1;}}
   if(boxed){const at='translate('+(X-torchR)+'px,'+(Y-torchR)+'px)';if(at!==torchAtCss){torchAtCss=at;tc.style.transform=at;}}/* 자리는 옮기기만 하고 다시 칠하지 않는다 */}else if(torchCss!=='none'){torchCss='none';tc.style.background='none';const li=part('lift');if(li)li.style.background='none';}
  // 불티
  // R147: 불티는 30번/초면 충분하고, 불티가 없으면 빈 캔버스를 매 장면 지우고 다시 올리지 않는다.
  const wantE=prefs.embers&&!lowFx()&&!busy()?T.embers:0;if(!wantE&&!embers.length){if(!embersClear){const g0=cv?.getContext?.('2d');if(g0){g0.setTransform(1,0,0,1,0,0);g0.clearRect(0,0,cv.width,cv.height);}embersClear=true;}return;}embersClear=false;if((emberTick=(emberTick+1)%2)===1)return;
  const g=cv?.getContext?.('2d');if(!g)return;const b=host.getBoundingClientRect(),dp=Math.min(1.5,devicePixelRatio||1);if(cv.width!==Math.round(b.width*dp)||cv.height!==Math.round(b.height*dp)){cv.width=Math.round(b.width*dp);cv.height=Math.round(b.height*dp);}
  g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,b.width,b.height);const want=prefs.embers&&!lowFx()&&!busy()?T.embers:0;
  const M=storyLight()?.mote;/* 부마다 떠다니는 것이 다르다: 불티·형광등 먼지·촛불 가루·쇳가루·물보라·모래·빗방울·한 점으로 모이는 것 */
  /* R1678: 불티는 화면 아래에서 올라오지만, 느리게 뜨는 먼지·재·모래는 거기서 화면까지 오지 못한다 → 종류가 바뀌면 화면 전체에 고르게 놓고 시작한다 */
  if(M!==moteWas){moteWas=M;if(M)embers.length=0;}
  while(embers.length<want)embers.push({x:Math.random()*b.width,y:M?(embers.length+Math.random())/want*b.height:b.height+Math.random()*b.height*.5,v:20+Math.random()*30,w:Math.random()*TAU,s:.8+Math.random()*1.4});if(embers.length>want)embers.length=want;
  for(const e of embers){if(!M)e.y-=e.v*dt;e.w+=dt*1.7;if(M){M.move(e,dt,b.width,b.height);const a=M.alpha(e,b.height);if(a>.01){g.fillStyle='rgba('+M.c+','+a.toFixed(3)+')';if(M.len)g.fillRect(e.x,e.y,1,M.len*e.s);else{g.beginPath();g.arc(e.x,e.y,e.s,0,TAU);g.fill();}}continue;}e.x+=Math.sin(e.w)*12*dt;if(e.y<-10){e.y=b.height+10;e.x=Math.random()*b.width;}const a=clamp(e.y/b.height,0,1)*.7;g.fillStyle='rgba(255,'+(90+((e.s*60)|0))+',40,'+a.toFixed(3)+')';g.beginPath();g.arc(e.x,e.y,e.s,0,TAU);g.fill();}}
 function loop(){try{stats.frames++;if(live()){applyLayer();frame();}else if(host)host.style.display='none';}catch(e){fail(e);}if(typeof requestAnimationFrame==='function')requestAnimationFrame(loop);}

 // ---- ③ 세계 불빛(화로·횃불·등불 소품 둘레) ------------------------------------------------------------------
 const FIRE=/brazier|torch|candle|lantern|sconce|campfire|bonfire|altar|shrine/i,NOT=/door|beast|ailment|vfx/i;
 const isLight=p=>!!p&&p.visible!==false&&(['brazier','torch','candle','lantern'].includes(p.r74Prop||p.r105Prop||p.r115Prop)||(typeof p.path==='string'&&FIRE.test(p.path)&&!NOT.test(p.path)));
 const cache=new WeakMap();
 // 불빛 자리: 화로·횃불·제단 소품 + 뒷벽(화면 위쪽 벽)을 따라 9칸마다 벽 횃불이 바닥에 흘리는 빛(벽 그림의 횃불과 어울리게).
 // R147: 벽 횃불 자리(바닥 칸 전체를 훑는 계산)는 지역 모양이 같으면 다시 셀 필요가 없다 — 소품 수가 바뀔 때마다(떨어진 물건 등) 다시 세던 것을 지역마다 한 번으로.
 const wallCache=new WeakMap();
 function lightsOf(r){try{const own=window.__STORYWORLD_SAMONG_SET_R1620__?.lamps?.(r);if(own)return own;}catch(_){}/* R1620: 꾸민 구역은 실제 등만 */let c=cache.get(r);if(c&&c.n===(r.props?.length||0))return c.list;const list=(r.props||[]).filter(isLight).map(p=>({x:p.x,y:p.y,id:p.id,r:3}));
  const cells=r.exploration?.floorCells;const wc=r.exploration&&wallCache.get(r.exploration);if(wc&&wc.cells===cells){for(const w of wc.wall){if(list.length>=60)break;if(list.some(q=>Math.hypot(q.x-w.x,q.y-w.y)<9))continue;list.push(w);}}
  else if(Array.isArray(cells)&&cells.length){const set=new Set(cells.map(q=>q[0]+':'+q[1])),wall=[];
   for(const[a,b]of cells){if(set.has(a+':'+(b-1))&&set.has((a-1)+':'+b))continue;if(!set.has((a+1)+':'+b)||!set.has(a+':'+(b+1)))continue;if(((a*7+b*13)%5)!==0)continue;wall.push({x:a+.6,y:b+.6,id:'wall:'+a+':'+b,r:2.2});}
   if(r.exploration)wallCache.set(r.exploration,{cells,wall});
   for(const w of wall){if(list.length>=60)break;if(list.some(q=>Math.hypot(q.x-w.x,q.y-w.y)<9))continue;list.push(w);}}
  cache.set(r,{n:r.props?.length||0,list});return list;}
 function drawLights(){const T=tone();if(!T||!prefs.torches||typeof ctx==='undefined'||typeof project!=='function')return 0;
  try{if(window.__STORYWORLD_LOCAL_LIGHT_R451__?.owns?.())return 0;}catch(_){}/* R451: 진짜 광원 둘레 빛이 대신한다 */const list=lightsOf(room),u=U(),t=typeof time==='number'?time:performance.now()/1000,w=typeof W==='number'?W:1280,h=typeof H==='number'?H:800;let n=0;
  for(const p of list){if(n>=8)break;const q=project(p.x,p.y);if(q.x<-200||q.x>w+200||q.y<-150||q.y>h+150)continue;const s=(p.id?String(p.id).length*7.3:0)%TAU,fl=reduced()?1:.8+.12*Math.sin(t*8.3+s)+.08*Math.sin(t*19.1+s*2),rx=(p.r||3)*u*1.414*fl;
   ctx.save();try{const gr=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,rx);const c3=p.c?p.c.map(v=>Math.round(v*255)).join(','):null;if(c3){gr.addColorStop(0,'rgba('+c3+','+(T.light*fl).toFixed(3)+')');gr.addColorStop(.5,'rgba('+c3+','+(T.light*.4*fl).toFixed(3)+')');gr.addColorStop(1,'rgba('+c3+',0)');}else{gr.addColorStop(0,'rgba(255,130,50,'+(T.light*fl).toFixed(3)+')');gr.addColorStop(.5,'rgba(200,60,20,'+(T.light*.45*fl).toFixed(3)+')');gr.addColorStop(1,'rgba(120,20,10,0)');}
    ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(q.x,q.y,rx,rx*.5,0,0,TAU);ctx.fill();}finally{ctx.restore();}n++;}
  if(n){stats.lightFrames++;stats.lights=Math.max(stats.lights,n);}return n;}
 const scope=(o,fn)=>{if(typeof ctx!=='undefined'&&typeof ctx?.scope==='function')return ctx.scope(o,fn);return fn();};

 // ---- 설정 ----------------------------------------------------------------------------------------------
 function settingsSection(){if(typeof document==='undefined')return;const q=document.getElementById('quickSettingsR114');
  if(q&&!document.getElementById('r123DarkRow')){const row=document.createElement('div');row.id='r123DarkRow';row.className='r114-row';row.setAttribute('role','radiogroup');row.setAttribute('aria-label','다크 판타지 톤');
   row.innerHTML='다크 판타지 톤(붉은 횃불·안개·피빛) '+LEVELS.map(k=>'<button type="button" data-r123-tone="'+k+'" aria-pressed="'+(prefs.tone===k)+'" class="'+(prefs.tone===k?'active':'')+'">'+LEVEL_KO[k]+'</button>').join(' ');
   const anchor=q.querySelector('[aria-label="호러 분위기"]');if(anchor)anchor.after(row);else q.appendChild(row);
   row.querySelectorAll('[data-r123-tone]').forEach(b=>b.onclick=()=>{set({tone:b.dataset.r123Tone});row.querySelectorAll('[data-r123-tone]').forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));});});}
  const host=document.getElementById('moodSettingsR123')?.querySelector('.settings');if(host&&!document.getElementById('r123DarkToggles')){const d=document.createElement('div');d.id='r123DarkToggles';
   d.innerHTML=[['torches','화로·횃불 둘레 붉은 불빛'],['fog','바닥에 깔리는 안개'],['embers','떠오르는 불티']].map(([k,l])=>'<label><input type="checkbox" data-r123-dark="'+k+'" '+(prefs[k]?'checked':'')+'> '+l+'</label>').join('');
   host.appendChild(d);d.querySelectorAll('[data-r123-dark]').forEach(el=>el.onchange=()=>set({[el.dataset.r123Dark]:el.checked}));}}

 function install(){
  if(typeof drawExits==='function'){const b=drawExits;drawExits=function(...a){const r=b.apply(this,a);try{if(live()){const before=ctx?.commands?.length||0;scope({id:'r123:fire',kind:'effect',x:player.x,y:player.y},()=>drawLights());const used=(ctx?.commands?.length||0)-before;if(used>stats.cmdsMax)stats.cmdsMax=used;}}catch(e){fail(e);}return r;};}
  if(typeof showSettings==='function'){const b=showSettings;showSettings=function(...a){const r=b.apply(this,a);try{settingsSection();}catch(e){fail(e);}return r;};}
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(loop);
  try{window.__STORYWORLD_CINEMA_R114__?.applyGrade?.(true);}catch(e){fail(e);}}
 try{install();}catch(e){fail(e);}
 window.__STORYWORLD_DARK_R123__=Object.freeze({revision:REV,levels:LEVELS,tones:TONE,prefs:()=>({...prefs}),set,filter:storyFilter,isLight,drawLights,
  inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},failures,lastError,filter:storyFilter(),layer:!!host&&host.style.display!=='none'})});
})();
