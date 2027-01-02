/* R3770 보스전 시험판: '시체들이 되살아난 밤'(첫 동료의 악마잔영)의 빛과 그림자·새긴 홈 바닥·불길과 먼지 그림·카메라.
 *  차고 어두운 달빛 아래 보스의 혼불과 동료의 문양 일곱이 바닥을 비추고, 칼과 몸이 긴 그림자를 끈다. 문양이 켜질 때마다 홈을 따라 빛이 모이고, 쓰러뜨리면 하나씩 꺼지며 어두워진다.
 *  지형 빛(R451)이 이미 하는 곱셈에 작은 빛 그림 한 장(160칸)을 더해 넣는다 → 지형을 다시 그리지 않는다. 보스 장면(R2951)의 바닥 셈은 구운 그림으로 바꿔 끼워 그만큼 비용을 돌려받는다.
 * 규칙 고정: 그림과 빛과 카메라뿐이다. 피해·체력·판정·기술·키·소리를 바꾸지 않는다. 다른 지역은 그대로다(BOSSES 표에 적은 곳만).
 * 끄기: localStorage 'storyworld.r3770.boss'='off' 또는 설정 창. 자동 검사 브라우저(webdriver)에서는 'on' 을 적은 때만 켜진다. */
(()=>{'use strict';
const REV='R3770',KEY='storyworld.r3770.boss',B=()=>window.__STORYWORLD_BOSS_SCENES_R2951__,LIT=()=>window.__STORYWORLD_LOCAL_LIGHT_R451__;
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=(...a)=>a.every(Number.isFinite);
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,smooth=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k);};
const swell=k=>.45+.55*smooth(2.4,6.2,k.S?.open||0);/* 등장하며 무대가 열리는 만큼 등이 차오르는 몫 */

// ── 셈(그림과 떨어져 검사할 수 있는 것) ──
const RULE=Object.freeze({lights:12,occ:10,max:2.4,flash:.34,size:160,sizeLow:96,span:22,fx:16,cells:32,lead:.8,gap:.12,after:5,hole:.1,/* 돌먼지: 가운데 불길에 가리지도, 영웅을 덮지도 않게 보스 곁(영웅 반대쪽)으로 비켜 인다 */dust:Object.freeze({s:1.6,at:.9})});
/* 구운 그림(assets/r3770/fx.webp, 한 칸 256): erupt = 혼불이 솟는다 · dust = 땅이 터져 먼지가 퍼진다. foot = 그림 아래에서 바닥까지의 비율, over = 영웅·보스 몸 앞에 겹칠 때의 진하기 */
const FX=Object.freeze({erupt:Object.freeze({at:0,n:16,dur:.86,s:3.8,foot:.10,a:.95,over:.4,add:.2}),dust:Object.freeze({at:16,n:16,dur:.95,s:3.4,foot:.10,a:.86,over:.42,add:0})});
/* 보스마다 한 줄: 다른 보스로 넓힐 때 여기에 더한다. 바탕빛은 [빨강,초록,파랑] 곱 */
const BOSSES=Object.freeze({dist04:Object.freeze({src:'assets/r3770/dist04.webp',floor:'assets/r3770/floor.webp',tall:.8,
 dim:Object.freeze({before:[.26,.31,.44],fight:[.335,.39,.54],turn:[.28,.33,.48],last:[.21,.25,.38]}),moon:Object.freeze({c:[.33,.40,.54],d:[.80,-.60],len:3.8,pool:[5.5,11]}),
 soul:[.30,.58,1.08],crest:[.20,.48,.96],blow:[.74,.90,1.12],hit:[1.05,.84,.62],drop:['flame'],
  /* 빛나는 자리: 칼 무덤 일곱. 칼 앞쪽 문양이 켜진 만큼 빛난다 */posts:k=>k.things.filter(q=>q.kind==='sword').map(q=>{const C=k.seat(),d=Math.hypot(C.x-q.x,C.y-q.y)||1;return{x:q.x+(C.x-q.x)/d*.75,y:q.y+(C.y-q.y)/d*.75,i:q.i,on:0};}).concat(k.things.filter(q=>q.kind==='crest'&&q.life===Infinity).map(q=>({i:q.i,on:1})))}),
 /* R3771 거미동굴의 보라검천사: 천장에서 뻗은 거미줄이 보랏빛을 머금고, 동굴 바위의 물기가 그 빛을 되비춘다. keep = 원래 장면의 문양과 그림을 그대로 두고 빛을 얹는다 */
 dist01:Object.freeze({keep:true,lift:.7,floor:'assets/r3770/rock.webp',fx:'assets/r3770/fx-violet.webp',groove:0,
  dim:Object.freeze({before:[.29,.25,.38],fight:[.38,.345,.47],turn:[.31,.27,.41],last:[.25,.21,.33]}),moon:Object.freeze({c:[.40,.37,.48],d:[.70,-.71],len:3.4,pool:[5.5,11]}),
  soul:[.60,.34,.98],crest:[.46,.36,.70],blow:[.98,.84,1.15],hit:[1.05,.86,.66],bits:['feather','shard'],
  posts:k=>k.strands.filter(q=>q.kind==='line'&&q.i<9).map(q=>({x:q.p[0][0],y:q.p[0][2],i:Math.min(6,Math.floor(q.i*7/9)),on:q.grow>.5?1:0}))}),
 /* 늪의 뿔악마 군주: 물 위로 뜬 얼굴과 손이 흐린 물빛을 낸다. 땅이 물이라 붉은 불 대신 창백한 도깨비불이 솟는다 */
 dist02:Object.freeze({keep:true,floor:'assets/r3770/mire.webp',fx:'assets/r3770/fx-mire.webp',groove:.12,drop:['burst'],
  dim:Object.freeze({before:[.28,.34,.33],fight:[.40,.48,.46],turn:[.33,.41,.38],last:[.25,.31,.30]}),moon:Object.freeze({c:[.40,.48,.44],d:[.80,-.60],len:3.6,pool:[5.5,11]}),
  soul:[.34,.84,.62],crest:[.40,.74,.56],blow:[.86,1.10,.94],hit:[1.05,.86,.60],bits:['weed','drop'],
  posts:k=>k.things.filter(q=>(q.kind==='face'||q.kind==='hand'&&q.i%2===0)).map(q=>({x:q.x,y:q.y,i:q.kind==='face'?q.i:4+q.i/2,on:clamp(q.rise*1.25)}))}),
 /* 무너진 성의 핏빛 수호로 추격자: 일곱 기둥 밑의 불이 진짜 빛과 그림자를 만들고, 깨진 돌 틈으로 핏빛이 흐른다 */
 dist03:Object.freeze({keep:true,lift:.5,/* 붉은 보스 뒤의 붉은 불은 이만큼만 밝다 */veil:.42,floor:'assets/r3770/slab.webp',fx:'assets/r3770/fx-blood.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.26,.27,.30],fight:[.375,.395,.44],turn:[.30,.305,.34],last:[.23,.23,.26]}),moon:Object.freeze({c:[.38,.40,.45],d:[.62,-.78],len:3.8,pool:[5.5,11]}),
  soul:[1.10,.24,.14],crest:[1.10,.46,.18],blow:[1.18,.72,.46],hit:[1.10,.84,.58],bits:['ash','stone'],
  posts:k=>{const a=k.strands.filter(q=>q.i>=0&&q.i<7&&(q.kind==='chain'||q.kind==='stub'||q.kind==='ghost'));return a.map(q=>({x:q.p[0][0],y:q.p[0][2],i:q.i,on:q.kind==='ghost'?q.to>0?1:0:q.kind==='stub'?.7:q.grow>.6?.5:0}));}}),
 /* R3772 일곱 기둥의 숨이 끊긴 전령: 일곱 불자리가 그대로 일곱 등이 된다. 처치하면 하나씩 꺼지고 그때마다 그 자리가 어두워진다 */
 dist05:Object.freeze({keep:true,thin:'fire',lift:.5,floor:'assets/r3770/ember.webp',fx:'assets/r3770/fx-amber.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.27,.26,.29],fight:[.37,.35,.375],turn:[.30,.28,.30],last:[.24,.215,.235]}),moon:Object.freeze({c:[.42,.39,.42],d:[.72,-.70],len:3.8,pool:[5.5,11]}),
  soul:[1.06,.56,.20],crest:[1.06,.52,.18],blow:[1.18,.84,.50],hit:[1.10,.86,.60],bits:['stone','ash'],
  posts:k=>k.strands.filter(q=>q.kind==='fire').map(q=>({x:q.p[0][0],y:q.p[0][2],i:q.i,on:q.to>0?1:0}))}),
 /* 추락의 발록: 등장 때 솟는 다섯 불기둥과 허공에 뜬 문양 조각이 검붉은 빛을 낸다. 바닥은 가운데로 꺼지며 조각난 판이다 */
 dist06:Object.freeze({keep:true,air:true,lift:.5,veil:.55,/* 화면에 놓인 것이 가장 많은 곳이라 빛 그림을 작게 굽는다(그림자는 어차피 부드럽다) */size:96,floor:'assets/r3770/abyss.webp',fx:'assets/r3770/fx-abyss.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.26,.235,.235],fight:[.355,.33,.325],turn:[.30,.265,.255],last:[.235,.205,.205]}),moon:Object.freeze({c:[.42,.38,.37],d:[.66,-.75],len:4.0,pool:[5.5,11]}),
  /* 온몸이 타는 보스라 발밑의 빛은 몸의 불빛이다 */body:Object.freeze({c:[1.12,.50,.17],k:1.55}),/* 심사 R3772: 자줏빛은 마법으로 읽힌다. 금도 문양도 번쩍임도 불의 주황으로 */soul:[1.06,.42,.065],crest:[1.04,.44,.15],blow:[1.18,.74,.40],hit:[1.10,.82,.56],ache:[.98,.44,.24],bits:['stone','ash'],
  posts:k=>k.things.filter(q=>q.kind==='rune').map(q=>({x:q.x,y:q.y,i:q.i,on:.75})).concat(k.strands.filter(q=>q.kind==='pyre').map(q=>({x:q.p[0][0],y:q.p[0][2],i:q.i+1,on:q.to>0?1:0})))}),
 /* R3860 피로 물든 병원의 백의 안정화 감독: 천장에 매단 형광등 여섯이 진짜 빛이다. 깜빡이고, 깨지면 그 자리가 어두워진다 */
 ep1a08:Object.freeze({keep:true,hush:true,size:112,lift:.5,floor:'assets/r3770/ward.webp',fx:'assets/r3770/fx-ward.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.24,.27,.27],fight:[.35,.385,.38],turn:[.29,.30,.30],last:[.22,.245,.245]}),moon:Object.freeze({c:[.38,.42,.41],d:[.70,-.71],len:3.6,pool:[5.5,11]}),
  soul:[.62,.94,.88],crest:[.60,.88,.82],blow:[.92,1.12,1.06],hit:[1.08,.84,.72],bits:['paper','glass'],
  posts:k=>k.things.filter(q=>q.kind==='lamp').map(q=>({x:q.x,y:q.y,i:q.i,on:q.cell===k.S?.D.C.tube&&q.life===Infinity?1:0}))}),
 /* 주사실의 중독을 부르는 주사기 환영체: 천사의 날개처럼 보이는 금빛 줄이 바닥을 물들인다. 줄이 끊기면 빛도 식는다 */
 ep1a09:Object.freeze({keep:true,eye:.26,hush:true,size:112,lift:.5,floor:'assets/r3770/grace.webp',fx:'assets/r3770/fx-grace.webp',groove:0,
  dim:Object.freeze({before:[.26,.275,.25],fight:[.365,.375,.335],turn:[.30,.30,.265],last:[.235,.25,.235]}),moon:Object.freeze({c:[.42,.42,.37],d:[.75,-.66],len:3.7,pool:[5.5,11]}),
  soul:[1.0,.80,.32],crest:[.94,.70,.28],blow:[1.14,1.0,.66],hit:[1.08,.88,.64],bits:['leaf','glass'],
  posts:k=>k.strands.filter(q=>q.kind==='wing'&&q.n%2===1&&q.n<6).map(q=>({x:q.p[3][0],y:q.p[3][2],i:(q.n-1)+(q.side>0?1:0),on:q.grow>.5&&q.row===k.S?.D.K.warm?.85:0}))}),
 /* 환자와 중독의 도시의 오만의 폐허핵: 허공에 뜬 유리 조각이 달빛을 받아 바닥에 흩뿌린다 */
 ep1a10:Object.freeze({keep:true,rel:.5,hush:true,size:112,lift:.5,floor:'assets/r3770/street.webp',fx:'assets/r3770/fx-moon.webp',groove:0,
  dim:Object.freeze({before:[.25,.275,.33],fight:[.355,.385,.445],turn:[.29,.315,.37],last:[.225,.25,.305]}),moon:Object.freeze({c:[.39,.44,.54],d:[.80,-.60],len:4.0,pool:[5.5,11]}),
  soul:[.66,.78,1.04],crest:[.56,.68,.96],blow:[.98,1.06,1.18],hit:[1.06,.86,.68],bits:['shard','paper'],
  posts:k=>k.things.filter(q=>(q.kind==='glass'||q.kind==='self')&&q.life===Infinity).map(q=>q.kind==='self'?{x:q.x,y:q.y,i:4+q.i,on:.7*clamp(q.rise*1.2)}:{x:q.x,y:q.y,i:q.i>>1,on:.8}).filter((q,i,a)=>a.findIndex(v=>v.i===q.i)===i)}),
 /* 천사의 가면의 루시퍼: 떠 있는 얼굴마다 뼈처럼 흰 빛을 낸다. 가면이 떨어지면 어두워지고 병원 창문에 하나씩 불이 켜진다 */
 ep1a11:Object.freeze({keep:true,hush:true,size:112,lift:.5,floor:'assets/r3770/visage.webp',fx:'assets/r3770/fx-visage.webp',groove:0,
  dim:Object.freeze({before:[.22,.205,.23],fight:[.262,.243,.276],turn:[.235,.21,.235],last:[.21,.20,.22]}),moon:Object.freeze({c:[.275,.252,.28],d:[.68,-.73],len:3.9,pool:[5.5,11]}),
  soul:[.74,.56,.52],crest:[.70,.555,.51],blow:[.92,.80,.74],hit:[.86,.65,.51],bits:['black','shard'],
  posts:k=>k.things.filter(q=>(q.kind==='face'||q.kind==='window')&&q.i<7).map(q=>({x:q.x,y:q.y,i:q.i,on:q.kind==='window'?1:.7}))}),
 /* R3861 솔로몬의 봉인식의 검은 바다: 물에서 솟은 형상마다 깊은 물빛을 머금는다. 마주한 것이 가라앉으면 그 자리도 어두워진다 */
 ep1b01:Object.freeze({keep:true,hush:true,size:112,lift:.5,floor:'assets/r3770/sea.webp',fx:'assets/r3770/fx-sea.webp',groove:0,drop:['spout'],
  dim:Object.freeze({before:[.23,.275,.30],fight:[.33,.385,.415],turn:[.27,.32,.345],last:[.215,.25,.275]}),moon:Object.freeze({c:[.36,.42,.46],d:[.74,-.67],len:3.7,pool:[5.5,11]}),
  soul:[.19,.80,.93],crest:[.24,.70,.80],blow:[.78,1.08,1.16],hit:[1.06,.86,.64],bits:['drop','shard'],
  posts:k=>k.things.filter(q=>q.kind==='demon'&&q.i<7).map(q=>({x:q.x,y:q.y,i:q.i,on:clamp(q.rise*1.1)}))}),
 /* 나태의 집의 쓰레기 산: 켜 둔 텔레비전이 누런 빛을 내고, 창을 가린 검은 비닐 틈으로 빛이 샌다. 비닐이 뜯길 때마다 아침빛이 든다 */
 ep1b02:Object.freeze({keep:true,hush:true,size:96,lift:.5,floor:'assets/r3770/heap.webp',fx:'assets/r3770/fx-mold.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.265,.265,.235],fight:[.375,.375,.325],turn:[.31,.305,.265],last:[.24,.24,.225]}),moon:Object.freeze({c:[.42,.41,.36],d:[.71,-.70],len:3.6,pool:[5.5,11]}),
  soul:[.74,.86,.36],crest:[.92,.82,.50],blow:[1.10,1.06,.74],hit:[1.08,.86,.62],bits:['note','dust'],
  posts:k=>{const s=k.S,o=s?.snapped?.5:.2;return k.things.filter(q=>q.kind==='tv').map(q=>({x:q.x+.35,y:q.y+.35,i:0,on:q.life===Infinity?.7:0})).concat([0,-.36,.36,-.72,.72].map((a,n)=>{const[x,y]=k.around(a,4.4);return{x,y,i:n+1,on:o+(1-o)*clamp((s?.lit||0)-n)};}));}}),
 /* 금이 간 안경의 뱀: 떠 있는 유리 조각이 뱀의 눈빛을 되비춘다. 유리가 깨지는 동안은 어둡다가 새 조각이 떠오르면 돌아온다 */
 ep1b03:Object.freeze({keep:true,hush:true,size:96,lift:.5,floor:'assets/r3770/lens.webp',fx:'assets/r3770/fx-venom.webp',groove:0,
  dim:Object.freeze({before:[.205,.23,.22],fight:[.24,.27,.257],turn:[.21,.235,.225],last:[.205,.225,.215]}),moon:Object.freeze({c:[.205,.235,.226],d:[.78,-.63],len:3.8,pool:[5.5,11]}),
  /* 이 방은 바닥이 희어서 같은 빛도 하얗게 뜬다: 빛을 낮춘다 */soul:[.145,.51,.23],crest:[.26,.48,.35],blow:[.51,.69,.56],hit:[.86,.70,.54],bits:['glass','ash'],
  posts:k=>k.things.filter(q=>q.kind==='pane'&&q.i<7).map(q=>({x:q.x,y:q.y,i:q.i,on:q.life===Infinity?.75:0}))}),
 /* 탐식의 주방의 위장: 바닥에서 솟은 창자 여섯이 살빛으로 맥박친다. 끝에는 접시 하나 위에만 불이 켜진다 */
 ep1b04:Object.freeze({keep:true,hush:true,size:96,lift:.5,floor:'assets/r3770/gut.webp',fx:'assets/r3770/fx-flesh.webp',groove:0,
  dim:Object.freeze({before:[.28,.245,.25],fight:[.405,.355,.36],turn:[.33,.28,.285],last:[.25,.215,.22]}),moon:Object.freeze({c:[.45,.39,.39],d:[.66,-.75],len:3.7,pool:[5.5,11]}),
  soul:[1.02,.46,.50],crest:[1.0,.50,.42],blow:[1.16,.86,.74],hit:[1.10,.86,.62],bits:['bit','chip'],
  posts:k=>k.strands.filter(q=>q.kind==='gut').map(q=>({x:(q.p[0][0]+q.p[3][0])/2,y:(q.p[0][2]+q.p[3][2])/2,i:q.i,on:q.to>0&&q.grow>.5?clamp(.7*Math.pow(q.w/(q.w0||q.w),4)):0})).concat(k.things.filter(q=>q.kind==='served').map(q=>({x:q.x,y:q.y,i:6,on:1})))}),
 /* 붉은 하이힐의 무대: 막이 오르고 조명이 켜져야 가면들이 장밋빛으로 빛난다. 처치하면 가면이 떨어지며 꺼진다 */
 ep1b05:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/stage.webp',fx:'assets/r3770/fx-rose.webp',groove:0,
  dim:Object.freeze({before:[.23,.205,.23],fight:[.285,.245,.285],turn:[.25,.215,.245],last:[.22,.205,.22]}),moon:Object.freeze({c:[.295,.25,.29],d:[.76,-.65],len:3.9,pool:[5.5,11]}),
  soul:[.84,.17,.55],crest:[1.0,.38,.52],blow:[1.18,.80,.90],hit:[1.10,.84,.64],bits:['petal','china'],
  posts:k=>k.things.filter(q=>q.kind==='mask'&&q.i<7).map(q=>({x:q.x,y:q.y,i:q.i,on:.8*(k.S?.lit??0)*(q.life===Infinity?1:0)}))}),
 /* 맘몬의 금고: 떠도는 동전과 이름표가 놋빛을 되비춘다. 바닥의 금빛 선은 장면의 것을 그대로 둔다 */
 ep1b06:Object.freeze({keep:true,hush:true,size:96,lift:.5,floor:'assets/r3770/vault.webp',fx:'assets/r3770/fx-grace.webp',groove:0,
  dim:Object.freeze({before:[.265,.25,.22],fight:[.338,.32,.284],turn:[.31,.29,.255],last:[.24,.225,.20]}),moon:Object.freeze({c:[.37,.348,.301],d:[.73,-.68],len:3.7,pool:[3,11]}),
  soul:[.862,.616,.176],crest:[1.0,.80,.42],blow:[.991,.874,.588],hit:[.924,.739,.487],bits:['coin','flake'],
  posts:k=>k.things.filter(q=>q.kind==='coin'&&q.i<7).map(q=>({x:q.x,y:q.y,i:q.i,on:q.life===Infinity?.75:0}))}),
 /* 소년의 그림자: 눈보라 밖 창문 하나와 난로가 따뜻하고, 나머지는 눈에 비친 달빛뿐이다 */
 ep1b06b:Object.freeze({keep:true,hush:true,size:96,lift:.5,floor:'assets/r3770/snow.webp',fx:'assets/r3770/fx-moon.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.235,.265,.32],fight:[.267,.301,.361],turn:[.234,.266,.32],last:[.21,.235,.285]}),moon:Object.freeze({c:[.281,.32,.398],d:[.70,-.71],len:4.1,pool:[2.5,11]}),
  soul:[.41,.541,.82],crest:[.70,.82,1.02],blow:[.749,.827,.92],hit:[.827,.686,.53],/* 창문·등불·난로 자리만 따뜻하다 */tone:[[1.06,.62,.28],[1.06,.62,.28],[1.10,.60,.24]],bits:['flake','ice'],
  posts:k=>k.things.flatMap(q=>q.kind==='window'?[{x:q.x+.3,y:q.y+.3,i:0,on:.9}]:q.kind==='ware'&&q.i===4?[{x:q.x,y:q.y,i:1,on:.8}]:q.kind==='stove'?[{x:q.x,y:q.y,i:2,on:1}]:q.kind==='ware'&&q.i<4?[{x:q.x,y:q.y,i:q.i+3,on:.45}]:[])}),
 /* 불을 지른 남자: 둘러선 불길 여덟이 곧 빛이다. 곰, 늑대, 용이 그 불을 등진다 */
 ep1b07:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/char.webp',fx:'assets/r3770/fx-amber.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.265,.235,.225],fight:[.365,.32,.31],turn:[.30,.26,.25],last:[.23,.205,.20]}),moon:Object.freeze({c:[.40,.35,.34],d:[.70,-.71],len:3.4,pool:[5.5,11]}),
  soul:[1.08,.50,.12],crest:[1.06,.58,.22],blow:[1.20,.90,.52],hit:[1.10,.84,.56],bits:['char','ash'],
  posts:k=>k.strands.filter(q=>q.kind==='fire'&&q.i<7).map(q=>({x:q.p[0][0],y:q.p[0][2],i:q.i,on:q.life===Infinity||q.age<q.life?.85*clamp(q.grow??1):0}))}),
 /* 일곱 갈래 검은 신호: 피로 그린 별과 전선 일곱이 붉게 뛰고, 화면이 켜질 때만 푸른 빛이 든다 */
 ep1b08:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/signal.webp',fx:'assets/r3770/fx-blood.webp',groove:0,
  dim:Object.freeze({before:[.255,.215,.235],fight:[.36,.305,.335],turn:[.295,.25,.275],last:[.235,.205,.22]}),/* 심사 권고: 발밑의 흰 빛을 낮추고 붉은 기를 섞어 밝은 옷과 흰 정장이 바닥에서 떨어져 보인다 */moon:Object.freeze({c:[.385,.30,.325],d:[.75,-.66],len:3.8,pool:[5.5,11]}),
  soul:[1.06,.16,.20],crest:[1.0,.32,.32],blow:[1.06,.64,.61],hit:[1.10,.84,.62],bits:['glass','feather'],
  posts:k=>[0,1,2,3,4,5,6].map(i=>{const[x,y]=k.around((i-3)*.4,4.6);return{x,y,i,on:.75*(k.S?.lit??0)*(k.strands.some(q=>q.kind==='cable'&&q.i===i)?1:0)};})}),
 /* 검은 태양 아래: 해가 검어서 빛은 얼음 틈에서 올라온다. 기억의 칼 셋이 서면 그 자리가 희게 밝다 */
 ep1b09:Object.freeze({keep:true,hush:true,size:96,lift:.5,floor:'assets/r3770/ice.webp',fx:'assets/r3770/fx-sea.webp',groove:0,
  dim:Object.freeze({before:[.235,.27,.30],fight:[.274,.313,.348],turn:[.238,.27,.301],last:[.21,.24,.27]}),moon:Object.freeze({c:[.295,.335,.375],d:[.68,-.73],len:4.0,pool:[3,11]}),
  soul:[.24,.78,.87],crest:[.57,.83,.92],blow:[.68,.85,.913],hit:[.901,.748,.561],bits:['ice','metal'],
  posts:k=>k.things.filter(q=>q.kind==='ghost'&&q.i<3).map(q=>({x:q.x,y:q.y,i:q.i,on:.8})).concat([-1.2,-.4,.4,1.2].map((a,n)=>{const[x,y]=k.around(a,4.6);return{x,y,i:n+3,on:.8*clamp((k.S?.open||0)/5-.1)};}))}),
 /* 방어의 군단: 드론 셋의 탐조등과 참호의 등불이 진창을 국방빛으로 훑는다. 고인 물만 식은 하늘빛을 받는다 */
 u201:Object.freeze({keep:true,hush:true,size:96,lift:.5,floor:'assets/r3770/mud.webp',fx:'assets/r3770/fx-mold.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.235,.24,.215],fight:[.335,.345,.305],turn:[.275,.28,.245],last:[.22,.22,.2]}),moon:Object.freeze({c:[.385,.40,.36],d:[.71,-.70],len:3.8,pool:[4.5,11]}),
  soul:[.72,.84,.38],crest:[.86,.90,.54],blow:[.96,.905,.63],hit:[.68,.54,.38],bits:['mud','smoke'],
  posts:k=>k.things.flatMap(q=>q.kind==='drone'&&q.i<3?[{x:q.x,y:q.y,i:q.i,on:.62}]:q.kind==='ware'&&q.i<4?[{x:q.x,y:q.y,i:q.i+3,on:q.i===1?.95:.4}]:[])}),
 /* 잔인한 구원: 감싸 쥔 강철 손이 식은 푸른빛을 머금고, 끝의 등불 둘만 따뜻하다. 숨은 자리에 불씨가 남으면 그쪽이 밝다 */
 u202:Object.freeze({keep:true,hush:true,size:96,lift:.5,floor:'assets/r3770/iron.webp',fx:'assets/r3770/fx-moon.webp',groove:0,
  dim:Object.freeze({before:[.225,.25,.31],fight:[.315,.35,.43],turn:[.255,.285,.35],last:[.205,.23,.285]}),moon:Object.freeze({c:[.36,.41,.52],d:[.72,-.69],len:4.0,pool:[4,11]}),
  soul:[.42,.60,1.04],crest:[.62,.76,1.04],blow:[.84,.94,1.14],hit:[1.02,.82,.58],tone:[null,null,[1.04,.66,.32],[1.04,.66,.32],[1.08,.64,.30]],bits:['metal','dust'],
  posts:k=>k.things.flatMap(q=>q.kind==='hand'?[{x:q.x,y:q.y,i:q.i,on:.75}]:q.kind==='ware'&&q.i>1?[{x:q.x,y:q.y,i:q.i,on:.8}]:q.kind==='ember'?[{x:q.x,y:q.y,i:4,on:.9}]:[])}),
 /* 시스템의 거부권: 문틈의 붉은 등과 총구의 불빛이 덧칠한 바닥을 비스듬히 긁는다 */
 u204:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/strip.webp',fx:'assets/r3770/fx-amber.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.26,.235,.23],fight:[.365,.325,.315],turn:[.30,.265,.255],last:[.235,.21,.205]}),moon:Object.freeze({c:[.41,.365,.355],d:[.70,-.71],len:3.7,pool:[4.5,11]}),
  soul:[1.08,.44,.17],crest:[1.06,.60,.30],blow:[1.18,.84,.56],hit:[1.08,.82,.56],bits:['shard','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='door'?[{x:q.x+.5,y:q.y+.5,i:0,on:1}]:q.kind==='turret'&&q.i<5?[{x:q.x,y:q.y,i:q.i+1,on:.45}]:q.kind==='ware'&&q.i===2?[{x:q.x,y:q.y,i:6,on:.8}]:[])}),
 /* 관리자 권한: 줄기가 거꾸로 흘러드는 만큼 가운데가 노랗게 바래고, 끊을 때마다 빛이 끊은 자리로 돌아간다 */
 u205:Object.freeze({keep:true,mute:[[/^stream$/,{a:.58,add:.12}]],hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/fan.webp',fx:'assets/r3770/fx-bone.webp',groove:0,
  dim:Object.freeze({before:[.25,.24,.21],fight:[.285,.272,.24],turn:[.238,.227,.206],last:[.225,.215,.2]}),moon:Object.freeze({c:[.27,.258,.225],d:[.74,-.67],len:4.0,pool:[3.4,11]}),
  soul:[.81,.765,.617],crest:[.80,.71,.49],blow:[.58,.525,.41],hit:[.64,.52,.36],bits:['metal','dust'],
  posts:k=>k.strands.filter(q=>q.kind==='stream'&&q.i<4).map(q=>({x:mix(q.p[0][0],q.p[3][0],.28),y:mix(q.p[0][2],q.p[3][2],.28),i:q.i,on:q.life===Infinity||q.age<q.life?.62*clamp(q.grow??1):0}))/* 회로가 바닥에서 솟는 자리. 네 줄이 모이는 가운데에 두면 빛이 넷 겹쳐 영웅 발밑이 하얗게 뜬다 */.concat(k.things.flatMap(q=>q.kind==='doorway'?[{x:q.x+.3,y:q.y+.3,i:q.i+5,on:.7}]:[]))}),
 /* 중앙 코어 이주실: 도는 릴 둘과 수조가 푸르게 뛴다. 되감을 때는 테이프를 따라 빛이 거꾸로 돈다 */
 u206:Object.freeze({keep:true,hush:true,size:96,lift:.5,floor:'assets/r3770/tape.webp',fx:'assets/r3770/fx-sea.webp',groove:0,
  dim:Object.freeze({before:[.215,.255,.275],fight:[.30,.355,.385],turn:[.245,.29,.315],last:[.20,.235,.255]}),moon:Object.freeze({c:[.35,.415,.45],d:[.69,-.72],len:4.0,pool:[4,11]}),
  soul:[.26,.84,1.0],crest:[.56,.88,1.0],blow:[.76,.98,1.06],hit:[1.02,.82,.60],bits:['glass','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='reel'&&q.i<2?[{x:q.x,y:q.y,i:q.i,on:.8}]:q.kind==='ware'&&q.i<4?[{x:q.x,y:q.y,i:q.i+2,on:q.i<2?.85:.35}]:q.kind==='gate'?[{x:q.x,y:q.y,i:6,on:.9}]:[])}),
 /* 기억의 문: 문턱에서 새는 보랏빛. 문마다 다른 기억의 빛깔이 켜지고, 상처를 이은 고리가 붉게 단다 */
 u203:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/ringstone.webp',fx:'assets/r3770/fx-violet.webp',groove:0,
  dim:Object.freeze({before:[.24,.22,.285],fight:[.335,.305,.40],turn:[.275,.25,.325],last:[.22,.20,.26]}),moon:Object.freeze({c:[.38,.345,.47],d:[.73,-.68],len:4.0,pool:[4,11]}),
  soul:[.70,.36,1.04],crest:[.84,.62,1.04],blow:[1.0,.82,1.14],hit:[1.08,.76,.60],/* 문 셋의 기억 */tone:[null,[1.04,.62,.26],[1.04,.80,.44],null,[.34,.62,1.04]],bits:['chip','chip'],
  posts:k=>k.things.flatMap(q=>q.kind==='gate'?[{x:q.x+.4,y:q.y+.4,i:0,on:1}]:q.kind==='ware'&&q.i<4?[{x:q.x,y:q.y,i:q.i+1,on:q.i===2?.4:.7}]:q.kind==='plate'&&q.i<2?[{x:q.x,y:q.y,i:q.i+5,on:.3}]:[])}),
 /* 고블린 두목: 피리 소리가 번지는 만큼 이끼빛이 숲바닥을 훑고, 옥좌와 천막의 등불만 따뜻하다. 늑대의 눈도 이끼빛이다 */
 last305:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/root.webp',fx:'assets/r3770/fx-venom.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.23,.255,.215],fight:[.32,.355,.295],turn:[.265,.29,.245],last:[.21,.23,.2]}),moon:Object.freeze({c:[.36,.40,.33],d:[.70,-.71],len:3.9,pool:[4,11]}),
  soul:[.40,.92,.34],crest:[.60,.92,.46],blow:[.80,.98,.64],hit:[1.06,.84,.54],/* 천막 둘과 옥좌의 등불 */tone:[null,null,null,null,[1.04,.64,.28],[1.04,.64,.28],[1.04,.64,.28]],bits:['leaf','rose'],
  posts:k=>k.things.flatMap(q=>q.kind==='wolf'&&q.i<4?[{x:q.x,y:q.y,i:q.i,on:q.gone?0:.42}]:q.kind==='ware'&&(q.i<2||q.i===4)?[{x:q.x,y:q.y,i:q.i<2?q.i+4:6,on:.6}]:[])}),
 /* 타락천사 기사: 여섯 형상이 저마다 식은 은빛을 두르고, 성벽 너머 바다가 그 빛을 되비춘다 */
 last301:Object.freeze({keep:true,mute:[[/^form$/,{tint:[.72,.71,.86]}],[/^r3053-run$/,{tint:[.98,.96,1.18]}]],hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/wall.webp',fx:'assets/r3770/fx-moon.webp',groove:0,
  dim:Object.freeze({before:[.225,.24,.285],fight:[.305,.325,.385],turn:[.25,.265,.315],last:[.20,.215,.255]}),moon:Object.freeze({c:[.345,.37,.45],d:[.74,-.67],len:4.1,pool:[4,11]}),
  soul:[.64,.72,.98],crest:[.76,.80,1.0],blow:[.86,.90,1.06],hit:[1.02,.80,.58],bits:['feather','stone'],
  posts:k=>{const F=k.things.filter(q=>q.kind==='form'&&q.i<6);return F.length?F.map(q=>({x:q.x,y:q.y,i:q.i,on:.56})):k.things.filter(q=>q.kind==='ware'&&q.i<5).map(q=>({x:q.x,y:q.y,i:q.i,on:q.i<2?.85:.55}));}}),
 /* 꼭두각시 실안개: 창호문 안쪽의 등잔불이 문살을 지나 마루에 떨어진다. 실이 끊길수록 문이 밝아진다 */
 last302:Object.freeze({keep:true,hush:true,size:96,lift:.5,floor:'assets/r3770/maru.webp',fx:'assets/r3770/fx-amber.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.245,.235,.25],fight:[.33,.31,.325],turn:[.27,.255,.27],last:[.22,.21,.22]}),moon:Object.freeze({c:[.365,.345,.365],d:[.69,-.72],len:4.0,pool:[4,11]}),
  soul:[1.02,.56,.27],crest:[1.0,.70,.42],blow:[1.08,.84,.60],hit:[1.06,.82,.58],/* 우물과 장승 곁은 찬 안개 */tone:[null,null,[.52,.62,.92],[.52,.62,.92]],bits:['scrap','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='door'?[{x:q.x+.5,y:q.y+.5,i:0,on:.75+.25*(k.S?.lit||0)}]:q.kind==='ware'&&q.i<4?[{x:q.x,y:q.y,i:[2,1,3,4][q.i],on:q.i===1?.95:.5}]:[])}),
 /* 불면귀: 잠들지 못한 눈마다 멍든 빛이 고이고, 모래의 물결이 그 빛을 겹겹이 두른다. 핵이 드러나면 가운데가 가장 밝다 */
 last303:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/sand.webp',fx:'assets/r3770/fx-rose.webp',groove:0,
  dim:Object.freeze({before:[.24,.215,.265],fight:[.33,.295,.37],turn:[.275,.245,.305],last:[.22,.20,.245]}),moon:Object.freeze({c:[.375,.335,.42],d:[.73,-.68],len:4.0,pool:[4,11]}),
  soul:[.96,.32,.72],crest:[.94,.56,.86],blow:[1.06,.76,.98],hit:[1.06,.78,.60],bits:['sand','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='eye'&&q.i<4?[{x:q.x,y:q.y,i:q.i,on:.7*clamp((q.lid??1)*1.3-.3)}]:q.kind==='clock'?[{x:q.x,y:q.y,i:q.i+4,on:.4}]:[])}),
 /* 과로의 수문장: 거둔 시간이 모래빛으로 흐른다. 사람마다 그만큼의 빛이 새고, 관문 안쪽이 가장 밝다 */
 kair04:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/hour.webp',fx:'assets/r3770/fx-grace.webp',groove:0,
  dim:Object.freeze({before:[.262,.23,.203],fight:[.345,.298,.24],turn:[.288,.25,.208],last:[.236,.208,.20]}),moon:Object.freeze({c:[.355,.288,.195],d:[.71,-.70],len:4.0,pool:[3.4,11]}),
  soul:[.98,.78,.42],crest:[.96,.80,.50],blow:[1.04,.90,.64],hit:[1.06,.84,.56],bits:['grain','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='gate'?[{x:q.x+.5,y:q.y+.5,i:0,on:.95}]:q.kind==='person'&&q.i<3?[{x:q.x,y:q.y,i:q.i+1,on:.6}]:q.kind==='ware'&&q.i===3?[{x:q.x,y:q.y,i:5,on:.6}]:[])}),
 /* 대수문장 01: 석상마다 동력이 닿으면 녹청빛이 든다. 한 줄이 끊기면 그 석상부터 꺼진다 */
 kair05:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/relay.webp',fx:'assets/r3770/fx-ward.webp',groove:0,
  dim:Object.freeze({before:[.235,.25,.24],fight:[.315,.34,.325],turn:[.26,.28,.268],last:[.21,.225,.215]}),moon:Object.freeze({c:[.35,.38,.365],d:[.72,-.69],len:4.0,pool:[4,11]}),
  soul:[.30,.90,.70],crest:[.94,.72,.42],blow:[.98,.92,.72],hit:[1.06,.84,.56],bits:['grain','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='knight'?[{x:q.x+.2,y:q.y+.2,i:q.i,on:.35+.45*clamp((q.tint[0]-.5)/.62)}]:q.kind==='ware'&&q.i<2?[{x:q.x,y:q.y,i:q.i+4,on:.55}]:[])}),
 /* 대수문장 02: 명령의 등이 켜질 때마다 등불빛이 겹치고, 셋 다 꺼진 틈에는 숲이 어둡다. 어둠이 곧 틈이다 */
 kair06:Object.freeze({keep:true,hush:true,size:96,lift:.5,floor:'assets/r3770/ringwood.webp',fx:'assets/r3770/fx-violet.webp',groove:0,
  dim:Object.freeze({before:[.24,.235,.27],fight:[.32,.31,.36],turn:[.268,.26,.30],last:[.218,.212,.24]}),moon:Object.freeze({c:[.365,.35,.41],d:[.70,-.71],len:4.1,pool:[4,11]}),
  soul:[.70,.54,1.0],crest:[.82,.72,1.0],blow:[.96,.86,1.08],hit:[1.06,.82,.58],bits:['leaf','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='lamp'?[{x:q.x,y:q.y,i:q.i,on:.42+.5*clamp((q.tint[0]-.5)/.75)}]:[])}),
 /* 대수문장 04: 온기 없는 불. 화로의 찬 빛이 쇠판과 편지를 비추고, 이음매를 끊을수록 사그라든다 */
 kair07:Object.freeze({keep:true,mute:[[/^r3051-march$/,{a:.5,add:0}]],hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/forge.webp',fx:'assets/r3770/fx.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.22,.245,.285],fight:[.30,.335,.39],turn:[.25,.278,.325],last:[.20,.222,.258]}),moon:Object.freeze({c:[.34,.38,.45],d:[.73,-.68],len:4.0,pool:[4,11]}),
  soul:[.28,.62,1.0],crest:[.52,.76,1.0],blow:[.76,.90,1.10],hit:[1.04,.82,.58],/* 작업대 위의 식어 가는 등 */tone:[null,[.96,.70,.42],[.96,.70,.42]],bits:['ash','grain'],
  posts:k=>k.things.flatMap(q=>q.kind==='furnace'?[{x:q.x+.6,y:q.y+.6,i:0,on:.45+.55*clamp(k.S?.lit||0)}]:q.kind==='ware'&&q.i<4?[{x:q.x,y:q.y,i:q.i+1,on:.55}]:[])}),
 /* 대수문장 05: 신호가 달리는 동안만 살빛 신경이 달아오르고, 다음 신호가 오기 전의 공백에는 가라앉는다 */
 kair08:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/nerve.webp',fx:'assets/r3770/fx-flesh.webp',groove:0,
  dim:Object.freeze({before:[.25,.22,.25],fight:[.335,.295,.335],turn:[.28,.247,.28],last:[.225,.20,.225]}),moon:Object.freeze({c:[.38,.335,.38],d:[.69,-.72],len:4.0,pool:[4,11]}),
  soul:[1.0,.42,.42],crest:[.98,.60,.58],blow:[1.08,.80,.78],hit:[1.08,.80,.62],bits:['chip','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='soma'?[{x:q.x+.5,y:q.y+.5,i:0,on:.7+.3*clamp(k.S?.lit||0)}]:q.kind==='ware'&&q.i<6?[{x:q.x,y:q.y,i:q.i+1,on:(.34+.24*clamp(k.S?.lit||0))*clamp((k.S?.open||0)/6.6)}]:[])}),
 /* 망각 묘지기: 명령선이 살아 있는 동안 비석마다 여윈 달빛이 맺힌다. 줄이 끊길수록 사그라들고, 묘지 등 하나만 사람의 불빛이다 */
 kair09:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/epitaph.webp',fx:'assets/r3770/fx-moon.webp',groove:0,
  dim:Object.freeze({before:[.235,.235,.27],fight:[.315,.315,.36],turn:[.262,.262,.30],last:[.212,.212,.24]}),moon:Object.freeze({c:[.355,.355,.41],d:[.71,-.70],len:4.1,pool:[4,11]}),
  soul:[.88,.84,1.0],crest:[.82,.80,1.0],blow:[.92,.90,1.06],hit:[1.04,.82,.60],tone:[null,null,null,null,[.98,.68,.36]],bits:['slab','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='grave'&&q.i%5<4&&q.i!==2?[{x:q.x+.2,y:q.y+.2,i:[0,1,0,2,3,3][q.i],on:.26+.42*clamp(k.S?.lit||0)}]:q.kind==='ware'&&q.i===4?[{x:q.x,y:q.y,i:4,on:.7}]:[])}),
 /* 대수문장 06: 문의 고리가 하나씩 달궈지고, 솟구치는 검은 모래 곁에 화톳불빛이 휩쓸린다 */
 kair10:Object.freeze({keep:true,flame:.8,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/vortex.webp',fx:'assets/r3770/fx-amber.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.245,.232,.235],fight:[.33,.31,.312],turn:[.272,.256,.258],last:[.222,.21,.212]}),moon:Object.freeze({c:[.365,.345,.35],d:[.73,-.68],len:4.0,pool:[4,11]}),
  soul:[1.0,.68,.30],crest:[1.0,.76,.42],blow:[1.06,.86,.58],hit:[1.06,.82,.56],bits:['grain','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='gate'?[{x:q.x+.6,y:q.y+.6,i:0,on:.55+.2*((k.S?.stage||0)+(k.S?.mode==='sleep'?0:1))/1.5}]:q.kind==='well'?[{x:q.x+.3,y:q.y+.3,i:1,on:.36+.36*clamp(k.S?.lit||0)}]:q.kind==='ware'&&(q.i===0||q.i===2||q.i===4)?[{x:q.x,y:q.y,i:2+q.i/2,on:.62}]:[])}),
 /* 아르벨리아: 흐르는 동안 창과 책장에서 장밋빛이 든다. 시간이 멈추는 그 짧은 틈에는 빛도 함께 멎어 가라앉는다 */
 kair02:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/marble.webp',fx:'assets/r3770/fx-rose.webp',groove:0,
  dim:Object.freeze({before:[.225,.205,.22],fight:[.295,.268,.288],turn:[.25,.228,.245],last:[.21,.20,.205]}),moon:Object.freeze({c:[.32,.29,.31],d:[.70,-.71],len:3.9,pool:[3.8,11]}),
  soul:[1.0,.48,.74],crest:[1.0,.72,.84],blow:[.90,.69,.79],hit:[1.04,.80,.62],bits:['chip','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='window'||q.kind==='shelf'?[{x:q.x+.5,y:q.y+.5,i:q.kind==='window'?0:1,on:.42+.4*clamp(k.S?.lit||0)}]:q.kind==='ware'&&q.i>0&&q.i<4?[{x:q.x,y:q.y,i:q.i+1,on:.36+.2*clamp(k.S?.lit||0)}]:[])}),
 /* 세이렌: 오염된 코어의 물빛이 톱니 고리를 훑고, 신호기가 함께 껌벅인다. 명령이 멎으면 가운데부터 꺼진다 */
 kair03:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/cog.webp',fx:'assets/r3770/fx-sea.webp',groove:0,
  dim:Object.freeze({before:[.22,.245,.26],fight:[.295,.33,.35],turn:[.246,.274,.29],last:[.20,.222,.235]}),moon:Object.freeze({c:[.335,.375,.395],d:[.72,-.69],len:4.0,pool:[4,11]}),
  soul:[.26,.86,.92],crest:[.96,.80,.48],blow:[.88,.98,1.0],hit:[1.06,.84,.56],/* 책과 코일 곁은 놋쇠빛 */tone:[null,null,null,[.96,.74,.40],[.96,.74,.40]],bits:['grain','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='core'?[{x:q.x+.7,y:q.y+.7,i:0,on:.35+.55*clamp(k.S?.lit||0)}]:q.kind==='ware'&&(q.i===2||q.i===3)?[{x:q.x,y:q.y,i:q.i-1,on:.36+.36*clamp(k.S?.lit||0)}]:q.kind==='ware'&&q.i>3?[{x:q.x,y:q.y,i:q.i-1,on:.45}]:[])}),
 /* 의존 신호 포식자: 두 주인의 시선이 이어지는 만큼 자줏빛 신호가 차오른다. 두 사람 곁에는 저마다의 빛, 문 위에는 코어의 빛 */
 hando01:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/twin.webp',fx:'assets/r3770/fx-violet.webp',groove:0,
  dim:Object.freeze({before:[.24,.225,.255],fight:[.32,.30,.34],turn:[.268,.25,.285],last:[.218,.205,.23]}),moon:Object.freeze({c:[.365,.34,.39],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.72,.50,1.0],crest:[.96,.66,.86],blow:[.91,.745,.93],hit:[1.06,.82,.60],/* 서쪽은 찬빛, 동쪽은 더운빛 */tone:[null,[.48,.62,1.0],[1.0,.56,.40]],bits:['brick','slab'],
  posts:k=>k.things.flatMap(q=>q.kind==='gate'?[{x:q.x+.6,y:q.y+.6,i:0,on:.5+.25*clamp(k.S?.lit||0)}]:q.kind==='lord'?[{x:q.x+.2,y:q.y+.2,i:q.i+1,on:.45+.3*clamp(k.S?.lit||0)}]:q.kind==='ware'&&(q.i===0||q.i===1||q.i===3)?[{x:q.x,y:q.y,i:[3,4,0,5][q.i],on:.45}]:[])}),
 /* 코어 운반 집행자: 봉인이 풀릴 때마다 서쪽의 푸른빛과 동쪽의 붉은빛이 한 단씩 짙어진다. 자갈마다 두 빛이 나뉘어 앉는다 */
 hando02:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/cobble.webp',fx:'assets/r3770/fx-flesh.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.24,.232,.24],fight:[.32,.308,.318],turn:[.266,.256,.264],last:[.218,.21,.216]}),moon:Object.freeze({c:[.36,.348,.36],d:[.73,-.68],len:4.0,pool:[4,11]}),
  soul:[1.0,.42,.32],crest:[1.0,.72,.46],blow:[1.06,.82,.66],hit:[1.06,.82,.58],tone:[[1.0,.78,.48],[.46,.62,1.0],null,[.46,.62,1.0],null],bits:['slab','brick'],
  posts:k=>k.things.flatMap(q=>q.kind==='gate'?[{x:q.x+.6,y:q.y+.6,i:0,on:.72*clamp((k.S?.open||0)/6.6)}]:q.kind==='lord'?[{x:q.x+.2,y:q.y+.2,i:q.i+1,on:(q.i?.52:.78)+.4*clamp(k.S?.lit||0)/* 찬빛은 어둡게 읽혀 더 밝힌다 */}]:q.kind==='ware'&&q.i<3?[{x:q.x,y:q.y,i:q.i+3,on:.42+.3*clamp(k.S?.lit||0)}]:[])}),
 /* 악몽왕: 사슬이 끊길수록 코어의 금빛이 살아난다. 갈라진 두 반달 위로 그 빛만 닿는다 */
 hando03:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/taiji.webp',fx:'assets/r3770/fx-grace.webp',groove:0,
  dim:Object.freeze({before:[.23,.222,.255],fight:[.305,.295,.335],turn:[.256,.247,.282],last:[.21,.204,.23]}),moon:Object.freeze({c:[.345,.335,.385],d:[.72,-.69],len:4.1,pool:[4,11]}),
  soul:[1.0,.80,.42],crest:[1.0,.86,.56],blow:[.94,.83,.63],hit:[1.06,.84,.58],/* 갑주와 쌍둥이 석상 곁은 악몽의 보랏빛 */tone:[null,[.62,.50,.98],[.62,.50,.98],[.62,.50,.98],[.62,.50,.98]],bits:['slab','spark'],
  posts:k=>k.things.flatMap(q=>q.kind==='core'?[{x:q.x+.5,y:q.y+.5,i:0,on:.4+.55*clamp((q.tint[0]-.6)/.7)}]:q.kind==='ware'&&q.i<4?[{x:q.x,y:q.y,i:q.i+1,on:.54+.22*clamp(k.S?.lit||0)}]:[])}),
 /* 역주행 목격자: 젖은 횡단보도에 신호의 푸른빛이 고이고, 달려드는 전조등만 더운빛이다 */
 murder01:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/asphalt.webp',fx:'assets/r3770/fx-sea.webp',groove:0,
  dim:Object.freeze({before:[.222,.24,.262],fight:[.25,.271,.299],turn:[.216,.234,.257],last:[.202,.218,.238]}),moon:Object.freeze({c:[.27,.292,.323],d:[.72,-.69],len:4.0,pool:[4,11]}),
  soul:[.2,.59,.43],crest:[.98,.84,.56],blow:[.54,.575,.59],hit:[.72,.58,.39],tone:[[.26,1.0,.55],[.26,1.0,.55],[1.0,.80,.48],[1.0,.72,.40]],bits:['chip','grain'],
  posts:k=>k.things.flatMap(q=>q.kind==='signal'?[{x:q.x+.4,y:q.y+.4,i:q.i,on:.64+.36*clamp((q.tint[0]-.4)/.7)}]:q.kind==='car'?[{x:q.x*.72+k.S.e.x*.28,y:q.y*.72+k.S.e.y*.28,i:2,on:.8*clamp(k.S?.lit||0)}]:q.kind==='ware'&&q.i===3?[{x:q.x,y:q.y,i:3,on:.56}]:[])}),
 /* 야간 감사관: 불탄 로비에 꺼지지 않은 화면이 푸르스름한 초록으로 껌벅이고, 경보등 곁만 붉게 남는다 */
 murder02:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/carpet.webp',fx:'assets/r3770/fx-mold.webp',groove:0,flick:true,
  dim:Object.freeze({before:[.238,.24,.232],fight:[.318,.32,.308],turn:[.265,.267,.257],last:[.217,.219,.211]}),moon:Object.freeze({c:[.355,.36,.345],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.62,.94,.49],crest:[.84,.98,.74],blow:[.94,1.0,.88],hit:[1.06,.82,.58],tone:[null,[1.0,.46,.30],null,null,[1.0,.62,.32]],bits:['chip','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='sign'?[{x:q.x+.4,y:q.y+.4,i:0,on:.4+.4*clamp(k.S?.lit||0)}]:q.kind==='ware'&&q.i<4?[{x:q.x,y:q.y,i:[4,2,3,1][q.i],on:.56+.26*clamp(k.S?.lit||0)}]:[])}),
 /* 진술 봉쇄 인과핵: 검은 줄이 덮일수록 보랏빛이 짙어진다. 책상 등만 누런 종이를 비춘다 */
 murder04:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/jangpan.webp',fx:'assets/r3770/fx-violet.webp',groove:0,
  dim:Object.freeze({before:[.236,.222,.244],fight:[.314,.295,.325],turn:[.262,.246,.271],last:[.215,.203,.222]}),moon:Object.freeze({c:[.35,.33,.365],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.78,.52,1.0],crest:[1.0,.82,.54],blow:[1.0,.88,.96],hit:[1.06,.84,.60],tone:[[1.0,.76,.42]],bits:['slab','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='desk'?[{x:q.x+.5,y:q.y+.5,i:0,on:.62}]:q.kind==='leaf'?[{x:q.x+.3,y:q.y+.3,i:q.i+1,on:.46+.4*clamp(k.S?.lit||0)}]:q.kind==='ware'&&q.i<2?[{x:q.x,y:q.y,i:q.i+3,on:.46+.3*clamp(k.S?.lit||0)}]:[])}),
 /* 파란불 집행체: 고리가 조여 올수록 신호가 붉은빛에서 푸른빛으로 넘어간다. 옥상 가장자리의 헛간만 살림집 불빛이다 */
 murder03:Object.freeze({keep:true,body:Object.freeze({k:1.45,c:[.56,.74,1.0]}),hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/roof.webp',fx:'assets/r3770/fx-moon.webp',groove:0,
  dim:Object.freeze({before:[.22,.235,.265],fight:[.292,.312,.352],turn:[.244,.26,.294],last:[.20,.213,.24]}),moon:Object.freeze({c:[.33,.355,.405],d:[.72,-.69],len:4.1,pool:[4,11]}),
  soul:[.40,.62,1.0],crest:[.72,.88,1.0],blow:[.88,.94,1.04],hit:[1.06,.84,.58],tone:[null,null,null,[1.0,.74,.42]],bits:['chip','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='node'&&!q.off?[{x:q.x,y:q.y,i:q.i,on:q.on?.72:.26}]:q.kind==='ware'&&q.i<4?[{x:q.x,y:q.y,i:q.i+3,on:.44}]:[])}),
 /* 묶인 몽세: 거미줄을 타고 붉은 신호가 돌아온다. 잠든 이들 곁만 희미한 살빛이다 */
 cult01:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/webskin.webp',fx:'assets/r3770/fx-blood.webp',groove:0,
  dim:Object.freeze({before:[.248,.224,.24],fight:[.33,.297,.318],turn:[.274,.247,.264],last:[.224,.204,.217]}),moon:Object.freeze({c:[.37,.335,.36],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[1.0,.36,.40],crest:[1.0,.62,.56],blow:[1.04,.80,.76],hit:[1.02,.82,.62],tone:[null,[.98,.74,.52],[.98,.74,.52],[.98,.74,.52],[.98,.74,.52]],bits:['chip','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='knot'?[{x:q.x+.6,y:q.y+.6,i:0,on:.5+.4*clamp(k.S?.lit||0)}]:q.kind==='sleeper'&&q.i<4?[{x:q.x+.2,y:q.y+.2,i:q.i+1,on:.5}]:q.kind==='ware'&&q.i>1&&q.i<4?[{x:q.x,y:q.y,i:q.i+3,on:.3+.3*clamp(k.S?.lit||0)}]:[])}),
 /* 지워지는 이름: 배양액 통 둘이 호박빛으로 끓는다. 이름이 지워질수록 통이 밝아진다 */
 cult02:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/tank.webp',fx:'assets/r3770/fx-amber.webp',groove:0,
  dim:Object.freeze({before:[.246,.236,.225],fight:[.328,.313,.298],turn:[.272,.261,.248],last:[.222,.214,.205]}),moon:Object.freeze({c:[.365,.35,.335],d:[.73,-.68],len:4.0,pool:[4,11]}),
  soul:[1.0,.74,.36],crest:[1.0,.56,.42],blow:[1.06,.88,.62],hit:[1.04,.82,.58],/* 살덩이와 펌프 곁은 핏빛 */tone:[null,null,null,[1.0,.40,.34],[1.0,.40,.34]],bits:['chip','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='arm'?[{x:q.x+.6,y:q.y+.6,i:0,on:.44}]:q.kind==='ware'&&q.i<5?[{x:q.x+(q.i<2?.3:0),y:q.y+(q.i<2?.3:0),i:q.i+1,on:q.i<2?.52+.4*clamp(k.S?.lit||0):.5}]:[])}),
 /* 두 하늘: 왼쪽 창으로 노을이, 오른쪽 창으로 눈 빛이 든다. 조각이 이어질수록 두 빛이 가까워진다 */
 cult05:Object.freeze({keep:true,flame:.8,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/skies.webp',fx:'assets/r3770/fx-moon.webp',groove:0,
  dim:Object.freeze({before:[.232,.238,.256],fight:[.27,.277,.3],turn:[.236,.242,.262],last:[.21,.215,.231]}),moon:Object.freeze({c:[.295,.304,.332],d:[.72,-.69],len:4.1,pool:[4,11]}),
  soul:[.42,.575,.64],crest:[1.0,.86,.66],blow:[.52,.56,.61],hit:[.84,.68,.48],tone:[[1.0,.62,.34]],bits:['brick','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='window'?[{x:q.x+.6,y:q.y+.6,i:q.i,on:.62+.3*clamp(k.S?.lit||0)}]:q.kind==='rest'?[{x:q.x,y:q.y,i:2,on:.5}]:q.kind==='wall'?[{x:q.x+1.1,y:q.y+1.1,i:3,on:.36+.3*clamp(k.S?.lit||0)}]:q.kind==='ware'&&q.i===0?[{x:q.x,y:q.y,i:4,on:.5}]:[])}),
 /* 두 가지 목표: 붉은 회로가 고치마다 번진다. 작전대만 끝까지 찬빛을 지킨다 */
 cult06:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/warmap.webp',fx:'assets/r3770/fx-rose.webp',groove:0,
  dim:Object.freeze({before:[.236,.23,.246],fight:[.314,.305,.327],turn:[.262,.255,.273],last:[.215,.209,.223]}),moon:Object.freeze({c:[.35,.342,.368],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[1.0,.40,.68],crest:[1.0,.70,.72],blow:[.90,.72,.79],hit:[1.04,.84,.60],tone:[[.56,.80,1.0]],bits:['chip','spark'],
  posts:k=>k.things.flatMap(q=>q.kind==='ops'?[{x:q.x+.6,y:q.y+.6,i:0,on:.5}]:q.kind==='tower'?[{x:q.x+.4,y:q.y+.4,i:q.i+1,on:.5+.36*clamp(k.S?.lit||0)}]:q.kind==='cocoon'&&q.i<4?[{x:q.x,y:q.y,i:q.i+3,on:q.red?.56:.32}]:[])}),
 /* 질서의 방벽: 방벽이 설 때마다 자줏빛이 한 겹 짙어지고 금줄이 선다. 문 너머의 볕은 처치 뒤에야 든다 */
 cult03:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/order.webp',fx:'assets/r3770/fx-violet.webp',groove:0,
  dim:Object.freeze({before:[.236,.224,.25],fight:[.288,.273,.306],turn:[.245,.232,.26],last:[.215,.205,.226]}),moon:Object.freeze({c:[.318,.302,.342],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.57,.39,.81],crest:[1.0,.82,.46],blow:[.82,.7,.83],hit:[.88,.71,.49],tone:[[1.0,.80,.48]],bits:['slab','spark'],
  posts:k=>k.things.flatMap(q=>q.kind==='gate'?[{x:q.x+.8,y:q.y+.8,i:0,on:.42}]:q.kind==='triad'?[{x:q.x+.3,y:q.y+.3,i:1,on:.5+.36*clamp(k.S?.lit||0)}]:q.kind==='ware'&&q.i<4?[{x:q.x,y:q.y,i:q.i+2,on:.46+.26*clamp(k.S?.lit||0)}]:[])}),
 /* 하나의 뜻: 코어의 핏빛이 여섯 골을 따라 안으로 빨려 든다. 깨어난 힘 곁만 푸르고, 꿰매진 뒤에는 코어 혼자 붉다 */
 cult04:Object.freeze({keep:true,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/sixfold.webp',fx:'assets/r3770/fx-blood.webp',groove:0,
  dim:Object.freeze({before:[.236,.22,.242],fight:[.314,.291,.322],turn:[.262,.243,.268],last:[.215,.202,.22]}),moon:Object.freeze({c:[.35,.326,.362],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[1.0,.28,.32],crest:[1.0,.62,.50],blow:[.94,.70,.68],hit:[1.02,.82,.62],tone:[null,null,null,[.42,.62,1.0],[.42,.62,1.0]],bits:['slab','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='core'?[{x:q.x+.7,y:q.y+.7,i:0,on:q.calm?.4:.9}]:q.kind==='spire'?[{x:q.x,y:q.y,i:q.x<k.S.e.x?1:2,on:.5}]:q.kind==='power'&&(q.i===0||q.i===5)?[{x:q.x,y:q.y,i:q.i?4:3,on:q.on?.62:.2}]:q.kind==='ware'?[{x:q.x,y:q.y,i:q.i+5,on:.5}]:[])}),
 /* 봉합부인: 실이 묶일수록 식탁 위 주전자가 달아오른다. 앉은 이들은 저녁 등불 빛, 양옆 재단대는 바랜 빛이다 */
 'sz115-S01-5':Object.freeze({keep:true,deep:.52,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/quilt.webp',fx:'assets/r3770/fx-grace.webp',groove:0,
  dim:Object.freeze({before:[.214,.2,.208],fight:[.236,.219,.228],turn:[.206,.2,.202],last:[.204,.2,.2]}),moon:Object.freeze({c:[.25,.21,.222],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.34,.255,.215],crest:[1.0,.52,.46],blow:[.5,.33,.3],hit:[.52,.35,.25],tone:[[1.0,.44,.40]],bits:['brick','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='pot'?[{x:q.x+.6,y:q.y+.6,i:0,on:.28+.3*clamp(k.S?.lit||0)}]:q.kind==='resident'?[{x:q.x+.2,y:q.y+.2,i:q.i+1,on:q.on?.7:q.tied?.52:.34}]:q.kind==='ware'&&q.i<2?[{x:q.x,y:q.y,i:q.i+5,on:.4}]:[])}),
 /* 사몽 방의 등은 처음부터 걸려 있다: 무대가 열리는 만큼 차오른다 */
 /* 순찰자: 형광등 아래만 푸르스름하게 밝고, 등이 하나 꺼질 때마다 그 자리가 어두워진다. 시계만 끝까지 켜져 있다 */
 'sz115-S02-8':Object.freeze({keep:true,deep:.52,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/nightile.webp',fx:'assets/r3770/fx-ward.webp',groove:0,
  dim:Object.freeze({before:[.211,.229,.226],fight:[.271,.293,.29],turn:[.226,.244,.242],last:[.2,.207,.205]}),moon:Object.freeze({c:[.315,.34,.335],d:[.72,-.69],len:4.0,pool:[4,11]}),
  soul:[.448,.722,.577],crest:[.90,1.0,.86],blow:[.538,.618,.578],hit:[.672,.551,.39],tone:[null,null,null,null,[1.0,.80,.50]],bits:['chip','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='tube'?[{x:q.x,y:q.y,i:q.i,on:(q.cell===k.S.D.C.tube?.66*q.a:.05)*swell(k)}]:q.kind==='clock'?[{x:q.x+.8,y:q.y+.8,i:4,on:.5}]:q.kind==='ware'&&q.i<2?[{x:q.x,y:q.y,i:q.i+5,on:.42}]:[])}),
 /* 검은 고리: 흰 편과 검은 편을 가르는 찬 은빛. 거꾸로 도는 톱니 곁만 붉다 */
 'sz115-S03-7':Object.freeze({keep:true,deep:.52,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/mat.webp',fx:'assets/r3770/fx-bone.webp',groove:0,
  dim:Object.freeze({before:[.219,.217,.241],fight:[.269,.267,.296],turn:[.224,.223,.247],last:[.2,.2,.219]}),moon:Object.freeze({c:[.325,.323,.36],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.4,.41,.5],crest:[1.0,.46,.40],blow:[.43,.43,.48],hit:[.5,.4,.29],tone:[[1.0,.42,.36]],bits:['slab','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='gear'?[{x:q.x+.8,y:q.y+.8,i:0,on:q.off?.12:.4+.44*clamp(k.S?.lit||0)}]:q.kind==='drape'?[{x:q.x,y:q.y,i:q.i+1,on:.46}]:q.kind==='crowd'?[{x:q.x+.5,y:q.y+.5,i:q.i+3,on:q.cell===k.S.D.C.crowd?.38:.2}]:[])}),
 /* 강재헌 열세 번째 층: 능력을 담은 통이 푸르게 빛나다가 하나씩 빨려 꺼진다. 책상 등만 금빛이다 */
 'sz115-S04-11':Object.freeze({keep:true,deep:.4,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/onyx.webp',fx:'assets/r3770/fx-moon.webp',groove:0,
  dim:Object.freeze({before:[.222,.234,.262],fight:[.33,.345,.385],turn:[.272,.286,.32],last:[.2,.202,.228]}),moon:Object.freeze({c:[.36,.38,.43],d:[.72,-.69],len:4.0,pool:[4,11]}),
  soul:[.42,.86,1.0],crest:[1.0,.80,.48],blow:[.74,.92,1.02],hit:[1.0,.82,.56],tone:[null,null,null,null,[1.0,.78,.44],[1.0,.78,.44]],bits:['slab','spark'],
  posts:k=>k.things.flatMap(q=>q.kind==='pod'?[{x:q.x+.3,y:q.y+.3,i:q.i,on:(q.cell===k.S.D.C.full?.62:q.cell===k.S.D.C.half?.46:.08)*swell(k)}]:q.kind==='desk'?[{x:q.x,y:q.y,i:q.i+4,on:.78*swell(k)}]:[])}),
 /* 강재헌 열여섯 번째 층: 비에 젖은 빈 층에 등불 둘. 원이 자랄수록 의자마다 따뜻한 빛이 돌아온다. 거울 곁만 붉다 */
 'sz115-S04-14':Object.freeze({keep:true,deep:.52,body:{k:1.5,c:[1.0,.86,.70]},hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/wetcrete.webp',fx:'assets/r3770/fx-amber.webp',groove:0,
  dim:Object.freeze({before:[.225,.217,.232],fight:[.3,.29,.31],turn:[.25,.242,.259],last:[.204,.2,.211]}),moon:Object.freeze({c:[.335,.325,.35],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[1.0,.72,.34],crest:[1.0,.84,.54],blow:[.96,.84,.66],hit:[1.0,.82,.56],tone:[[1.0,.40,.38],null,null,null,[.62,.76,1.0]],bits:['chip','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='mirror'?[{x:q.x+.6,y:q.y+.6,i:0,on:q.off?.1:.5}]:q.kind==='lamp'?[{x:q.x,y:q.y,i:q.i+1,on:(.34+.4*clamp(k.S?.lit||0))*swell(k)}]:q.kind==='coat'?[{x:q.x,y:q.y,i:3,on:.42*swell(k)}]:q.kind==='ware'&&q.i===0?[{x:q.x,y:q.y,i:4,on:.42}]:q.kind==='bag'?[{x:q.x,y:q.y,i:5,on:.42}]:[])}),
 /* 불을 놓은 거리: 집 세 채가 차례로 타오르는 만큼만 밝다. 인장 곁은 핏빛, 깨진 창 하나만 달빛이다 */
 'sz115-S05-6':Object.freeze({keep:true,deep:.52,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/setts.webp',fx:'assets/r3770/fx-blood.webp',groove:0,
  dim:Object.freeze({before:[.232,.212,.223],fight:[.31,.283,.297],turn:[.259,.236,.248],last:[.211,.2,.202]}),moon:Object.freeze({c:[.345,.315,.33],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[1.0,.42,.16],crest:[1.0,.70,.42],blow:[.94,.76,.62],hit:[1.0,.80,.56],tone:[null,null,null,[1.0,.36,.36],[1.0,.36,.36],[1.0,.36,.36],[.62,.72,1.0]],bits:['slab','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='house'?[{x:q.x+.8,y:q.y+.8,i:q.i,on:(.28+.52*(q.heat||0))*swell(k)}]:q.kind==='seal'&&q.i<3?[{x:q.x,y:q.y,i:q.i+3,on:.42*swell(k)}]:q.kind==='glass'?[{x:q.x,y:q.y,i:6,on:.4}]:[])}),
 /* 절반의 통제실: 왼쪽 포탑은 푸르고 오른쪽은 붉다. 핵이 살아 있는 동안 붉은 쪽이 밀고 들어온다 */
 'sz115-S06-5':Object.freeze({keep:true,deep:.52,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/halves.webp',fx:'assets/r3770/fx-rose.webp',groove:0,
  dim:Object.freeze({before:[.216,.22,.244],fight:[.253,.258,.286],turn:[.211,.215,.238],last:[.2,.2,.221]}),moon:Object.freeze({c:[.32,.327,.362],d:[.72,-.69],len:4.0,pool:[4,11]}),
  soul:[.45,.153,.225],crest:[1.0,.72,.62],blow:[.405,.36,.378],hit:[.45,.369,.261],tone:[[.38,.76,1.0],[.38,.76,1.0],null,null,null,[.70,.86,1.0]],bits:['chip','spark'],
  posts:k=>k.things.flatMap(q=>q.kind==='turret'?[{x:q.x+.3,y:q.y+.3,i:q.i,on:(q.off?.08:.54)*swell(k)}]:q.kind==='core'?[{x:q.x+.4,y:q.y+.4,i:4,on:(q.cell===k.S.D.C.core?.46+.3*clamp(k.S?.lit||0):.1)*swell(k)}]:q.kind==='screen'?[{x:q.x+1,y:q.y+1,i:5,on:.44}]:[])}),
 /* 멈춘 기록의 뒤끝: 푸르스름한 기계 불이 검은 선에 붙들릴 때마다 꺼진다. 놓여나면 한꺼번에 돌아온다 */
 'sz115-S06-23':Object.freeze({keep:true,deep:.52,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/archive.webp',fx:'assets/r3770/fx-moon.webp',groove:0,
  dim:Object.freeze({before:[.214,.221,.247],fight:[.285,.295,.33],turn:[.238,.246,.275],last:[.2,.201,.224]}),moon:Object.freeze({c:[.318,.33,.368],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.515,.581,.83],crest:[1.0,.50,.48],blow:[.664,.714,.813],hit:[.83,.681,.481],tone:[null,null,null,null,null,[1.0,.80,.52]],bits:['brick','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='record'?[{x:q.x+.8,y:q.y+.8,i:0,on:.44*swell(k)}]:q.kind==='host'?[{x:q.x+.2,y:q.y+.2,i:q.i+1,on:(q.held?.2:.58)*swell(k)}]:q.kind==='door'?[{x:q.x+.3,y:q.y+.3,i:5,on:.46*swell(k)}]:[])}),
 /* 손님 자리가 하나뿐인 식탁: 촛불 빛이 식탁과 남겨 둔 물건 여섯에 고인다. 그림자가 붙든 물건은 어둡다 */
 'sz115-S07-3':Object.freeze({keep:true,deep:.52,lamp:[3.8,1.35],hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/banquet.webp',fx:'assets/r3770/fx-grace.webp',groove:0,
  dim:Object.freeze({before:[.231,.216,.22],fight:[.308,.288,.293],turn:[.256,.239,.245],last:[.209,.2,.2]}),moon:Object.freeze({c:[.345,.322,.33],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.725,.638,.435],crest:[1.0,.60,.44],blow:[.667,.594,.478],hit:[.711,.58,.406],tone:[],bits:['brick','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='table'?[{x:q.x+.8,y:q.y+.8,i:0,on:.56*swell(k)}]:q.kind==='keep'?[{x:q.x+.2,y:q.y+.2,i:q.i+1,on:(k.strands.some(s=>s.kind==='shade'&&s.i===q.i&&!s.home)?.18:q.on?.62:.46)*swell(k)}]:[])}),
 /* 박수가 멎지 않는 만찬: 식탁 위만 촛불처럼 밝고, 박수 치는 손이 늘 때마다 포도줏빛이 짙어진다. 거울은 차게 되비친다 */
 'sz115-RB-6':Object.freeze({keep:true,deep:.52,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/feast.webp',fx:'assets/r3770/fx-flesh.webp',groove:0,
  dim:Object.freeze({before:[.226,.212,.221],fight:[.258,.241,.251],turn:[.221,.206,.215],last:[.205,.2,.201]}),moon:Object.freeze({c:[.335,.315,.33],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.562,.338,.382],crest:[1.0,.88,.62],blow:[.475,.425,.425],hit:[.533,.432,.317],tone:[[1.0,.84,.56],[.72,.82,1.0],[.72,.82,1.0]],bits:['brick','spark'],
  posts:k=>k.things.flatMap(q=>q.kind==='table'?[{x:q.x+.9,y:q.y+.9,i:0,on:.52*swell(k)}]:q.kind==='mirror'?[{x:q.x+.9,y:q.y+.9,i:q.i+1,on:.38*swell(k)}]:q.kind==='clap'&&q.i<4?[{x:q.x+.2,y:q.y+.2,i:q.i+3,on:(q.on?.56:.24)*swell(k)}]:[])}),
 /* 거꾸로 매달린 관람석: 갈라진 법정에 깊은 물감빛 푸름이 스민다. 내려다보는 관람석이 하나씩 켜지고 의사봉 곁만 누렇다 */
 'sz115-RC-3':Object.freeze({keep:true,deep:.52,hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/folded.webp',fx:'assets/r3770/fx-moon.webp',groove:0,
  dim:Object.freeze({before:[.209,.217,.251],fight:[.278,.29,.335],turn:[.232,.242,.279],last:[.2,.2,.228]}),moon:Object.freeze({c:[.31,.323,.372],d:[.72,-.69],len:4.0,pool:[4,11]}),
  soul:[.313,.515,.92],crest:[.86,.92,1.0],blow:[.699,.791,.92],hit:[.92,.754,.534],tone:[null,null,null,null,[1.0,.80,.50]],bits:['slab','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='bench'?[{x:q.x+.9,y:q.y+.9,i:0,on:.5*swell(k)}]:q.kind==='gallery'?[{x:q.x+.3,y:q.y+.3,i:q.i+1,on:(.4+.24*clamp(k.S?.lit||0))*swell(k)}]:q.kind==='gavel'?[{x:q.x,y:q.y,i:4,on:.44*swell(k)}]:q.kind==='slab'&&q.i<2?[{x:q.x+.4,y:q.y+.4,i:q.i+5,on:.4*swell(k)}]:[])}),
 /* 서명란이 빈 금고: 금빛이 바닥에 번들거리고, 붉은 관에 붙들린 이마다 맥처럼 밝아진다. 풀려나면 금고 문이 환해진다 */
 'sz115-RC-6':Object.freeze({keep:true,deep:.52,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/gilt.webp',fx:'assets/r3770/fx-amber.webp',groove:0,
  dim:Object.freeze({before:[.236,.216,.204],fight:[.284,.259,.236],turn:[.237,.216,.2],last:[.214,.2,.2]}),moon:Object.freeze({c:[.35,.322,.292],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.42,.336,.126],crest:[1.0,.50,.42],blow:[.395,.328,.218],hit:[.42,.336,.227],tone:[null,null,null,[1.0,.46,.40],[1.0,.46,.40],[1.0,.46,.40],[1.0,.46,.40]],bits:['slab','spark'],
  posts:k=>k.things.flatMap(q=>q.kind==='throne'?[{x:q.x+.8,y:q.y+.8,i:0,on:.5*swell(k)}]:q.kind==='vault'?[{x:q.x+.9,y:q.y+.9,i:q.i+1,on:.44*swell(k)}]:q.kind==='gild'&&q.i<4?[{x:q.x+.2,y:q.y+.2,i:q.i+3,on:(q.held?.56:.28)*swell(k)}]:[])}),
 /* 빛을 먼저 끊는 승전식: 조명 셋이 켜지면 무대가 드러나고, 포탑의 붉은 눈이 선로 끝에서 깜박인다 */
 'sz115-RE-3':Object.freeze({keep:true,deep:.52,hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/railway.webp',fx:'assets/r3770/fx-blood.webp',groove:0,
  dim:Object.freeze({before:[.221,.217,.234],fight:[.288,.283,.305],turn:[.241,.237,.254],last:[.201,.2,.212]}),moon:Object.freeze({c:[.328,.322,.348],d:[.72,-.69],len:4.0,pool:[4,11]}),
  soul:[.743,.267,.223],crest:[1.0,.88,.62],blow:[.713,.609,.535],hit:[.743,.609,.431],tone:[[1.0,.92,.74],[1.0,.92,.74],[1.0,.92,.74],[.70,.80,1.0],[1.0,.80,.52]],bits:['chip','spark'],
  posts:k=>k.things.flatMap(q=>q.kind==='rig'?[{x:q.x+.4,y:q.y+.4,i:q.i,on:(q.lit?.56:.2)*swell(k)}]:q.kind==='car'?[{x:q.x+1,y:q.y+1,i:3,on:.42*swell(k)}]:q.kind==='desk'?[{x:q.x+.6,y:q.y+.6,i:4,on:.44*swell(k)}]:q.kind==='turret'?[{x:q.x+.3,y:q.y+.3,i:q.i+5,on:.5*swell(k)}]:[])}),
 /* 여섯 서명을 묶은 손: 펼친 도면이 창백한 하늘빛을 낸다. 서명에 묶인 그림틀은 붉어지고, 빈 의자 하나만 따뜻하다 */
 'sz115-RF-1':Object.freeze({keep:true,deep:.52,lamp:[4.2,1.3],hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/blueprint.webp',fx:'assets/r3770/fx-moon.webp',groove:0,
  dim:Object.freeze({before:[.21,.223,.249],fight:[.281,.298,.334],turn:[.235,.249,.279],last:[.2,.202,.226]}),moon:Object.freeze({c:[.235,.25,.285],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.542,.735,.875],crest:[1.0,.50,.46],blow:[.7,.787,.875],hit:[.875,.717,.507],tone:[[.42,.62,1.0],[1.0,.24,.20],[1.0,.24,.20],[1.0,.24,.20],[1.0,.24,.20],[1.0,.66,.30],[1.0,.66,.30]],bits:['chip','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='plan'?[{x:q.x+1.3,y:q.y+1.3,i:0,on:.78*swell(k)}]:q.kind==='easel'&&q.i<4?[{x:q.x+.2,y:q.y+.2,i:q.i+1,on:(k.strands.some(s=>s.kind==='sign'&&s.i===q.i&&!(s.life<9))?.8:.42)*swell(k)}]:q.kind==='scale'?[{x:q.x,y:q.y,i:5,on:.36*swell(k)}]:q.kind==='seat'?[{x:q.x,y:q.y,i:6,on:.42*swell(k)}]:[])}),
 /* 베어야 할 획 하나: 원고지 위로 색유리 빛이 내린다. 나팔이 늘어날수록 종이가 밝아지고 획은 더 붉어진다 */
 'sz115-RG-3':Object.freeze({keep:true,deep:.52,lamp:[4.4,1.5],hush:true,size:96,lift:.5,veil:.7,floor:'assets/r3770/lastpage.webp',fx:'assets/r3770/fx-bone.webp',groove:0,
  dim:Object.freeze({before:[.221,.205,.212],fight:[.266,.246,.256],turn:[.222,.206,.213],last:[.201,.2,.2]}),moon:Object.freeze({c:[.325,.302,.313],d:[.71,-.70],len:4.0,pool:[4,11]}),
  soul:[.383,.329,.268],crest:[1.0,.38,.36],blow:[.321,.283,.252],hit:[.367,.298,.214],tone:[null,[.40,.40,1.0],[1.0,.26,.30]],bits:['brick','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='seat'?[{x:q.x+.5,y:q.y+.5,i:0,on:.44*swell(k)}]:q.kind==='glass'?[{x:q.x+(15.5-q.x)*.3,y:q.y+(15.5-q.y)*.3,i:q.i+1,on:.7*swell(k)}]:q.kind==='horn'&&q.i<4?[{x:q.x+.2,y:q.y+.2,i:q.i+3,on:(q.on?.5:.24)*swell(k)}]:[])}),
 /* 손끝에 매달린 문: 떠 있는 문 다섯이 저마다 다른 밤의 빛을 흘린다. 돌벽이 밀려들수록 가운데 흰 바닥만 남는다 */
 'sz115-M-1':Object.freeze({keep:true,deep:.52,lamp:[4.2,1.5],hush:true,size:96,lift:.5,veil:.6,floor:'assets/r3770/breach.webp',fx:'assets/r3770/fx-ward.webp',groove:0,
  dim:Object.freeze({before:[.209,.216,.22],fight:[.278,.288,.294],turn:[.232,.24,.245],last:[.2,.2,.2]}),moon:Object.freeze({c:[.205,.214,.22],d:[.72,-.69],len:4.0,pool:[4,11]}),
  soul:[.558,.697,.599],crest:[1.0,.84,.60],blow:[.558,.599,.586],hit:[.683,.558,.405],tone:[[.14,.70,.78],[.12,.50,1.0],[.60,.26,.66],[1.0,.32,.24],[1.0,.34,.20],[1.0,.84,.60]],bits:['slab','ash'],
  posts:k=>k.things.flatMap(q=>q.kind==='door'?[{x:q.x+.5,y:q.y+.5,i:q.i,on:.58*swell(k)}]:q.kind==='desk'?[{x:q.x,y:q.y,i:5,on:.38*swell(k)}]:q.kind==='sofa'?[{x:q.x,y:q.y,i:6,on:.36*swell(k)}]:[])})});
const fall=(d,r)=>{if(!(r>0)||!(d<r))return 0;const k=1-d/r;return k*k*(1+d/r);},enc=v=>Math.sqrt(clamp(v/RULE.max)),dec=v=>clamp(v)*clamp(v)*RULE.max;
/* 한 자리의 빛. 셰이더(SHADE_FS)와 같은 셈이다. 빛을 품은 몸은 제 빛을 가리지 않는다 */
function shade(x,y,L,O,M){const o=[0,0,0];for(const l of L){const dx=x-l.x,dy=y-l.y,d=Math.hypot(dx,dy),f=fall(d,l.r)*l.k;if(!f)continue;let s=1;
  if(d>.01)for(const q of O){const vx=q.x-l.x,vy=q.y-l.y;if(Math.hypot(vx,vy)<q.r+.12)continue;const al=(vx*dx+vy*dy)/d,past=d-al;if(al<=0||past<=0)continue;const pe=Math.abs(vx*dy-vy*dx)/d,so=.05+.22*past/Math.max(al,.5);s*=1-.86*(1-smooth(q.r*.45,q.r+so,pe))*smooth(0,.3,past);}
  for(let i=0;i<3;i++)o[i]+=l.c[i]*f*s;}
 if(M){let s=1;for(const q of O){const vx=x-q.x,vy=y-q.y,al=vx*M.d[0]+vy*M.d[1];if(al<=0||al>=M.len)continue;const pe=Math.abs(vx*M.d[1]-vy*M.d[0]);s*=1-.8*(1-smooth(q.r*.6,q.r+.04+.05*al,pe))*(1-smooth(M.len*.55,M.len,al))*smooth(0,.12,al);}
  if(M.pool)s*=1-smooth(M.pool[0],M.pool[1],Math.hypot(x-M.at[0],y-M.at[1]));for(let i=0;i<3;i++)o[i]+=M.c[i]*s;}
 return o;}
/* 지금 장면 → 바탕빛·빛·가리는 것 */
function describe(s){const D=BOSSES[s.z],lights=[],occ=[],sum=s.lit.reduce((a,b)=>a+b,0)/7,calm=s.calm?.5:1,put=(x,y,r,k,c)=>{if(fin(x,y,r,k)&&k>.004&&lights.length<RULE.lights)lights.push({x,y,r,k:clamp(k,0,RULE.max),c});};
 const from=s.mode==='dead'?D.dim.last:s.mode==='turn'?D.dim.turn:s.mode==='intro'&&!s.snapped||s.mode==='sleep'?D.dim.before:D.dim.fight,dim=from.map((v,i)=>s.mode==='dead'?mix(v,D.dim.turn[i],sum):v),breath=s.calm?0:.07*Math.sin(s.time*2.3)+.035*Math.sin(s.time*7.1);
 const up=s.mode==='intro'&&!s.snapped?.25+.5*sum:s.mode==='dead'?.75*(1-s.die):s.mode==='turn'?1.15:.42+.09*s.stage;put(s.boss.x,s.boss.y,s.mode==='turn'?6.2:5.2+.35*s.stage,up*(1+breath)*(D.body&&s.mode!=='turn'?D.body.k:1),D.body&&s.mode!=='turn'?D.body.c:D.soul);
 for(const f of s.flash){const k=1-f.age/RULE.flash;if(k>0&&f.age>=0&&lights.length<5)put(f.x,f.y,f.r,f.k*k*k*calm,f.c);}
 for(const q of s.swords){const v=(s.lit[q.i]||0)*(D.flick&&!s.calm?.86+.14*Math.sin(s.time*(7.3+q.i)+q.i*2.1):1);put(q.x,q.y,D.lamp?.[0]||(D.flick?3.1:2.6),v*(D.lamp?.[1]||1)*(s.mode==='fight'?.33+.03*s.stage:.46+.05*s.stage)*(D.deep?1.9:1)*(1+breath*.7),D.tone?.[q.i]||D.crest);}
 const block=(x,y,r)=>{if(fin(x,y,r)&&occ.length<RULE.occ)occ.push({x,y,r});};block(s.boss.x,s.boss.y,s.boss.r*.8);block(s.hero.x,s.hero.y,.26);if(!s.low&&!D.hush&&!D.air)/* 허공에 뜬 빛은 그림자를 드리우지 않는다 */for(const q of s.swords)block(q.x,q.y,.15);
 return{dim,lights,occ,moon:{...D.moon,at:s.seat||[s.boss.x,s.boss.y]}};}
/* 홈의 빛: 평소에는 낮게 숨 쉬고, 칠 때와 국면이 바뀔 때만 다 켜진다 */const glow=(mode,flash)=>mode==='fight'?mix(.70,1,clamp(flash)):1;
const frame=(f,t)=>t<0||t>=f.dur?-1:f.at+Math.min(f.n-1,Math.floor(t/f.dur*f.n));
/* 싸우는 동안 화면을 보스 쪽으로 조금 기울인다: 둘이 함께 화면 한가운데에 선다 */
function lead(e,p,mode,calm){if(calm||mode!=='fight'||!fin(e.x,e.y,p.x,p.y))return[0,0];const x=(e.x-p.x)*.3,y=(e.y-p.y)*.3,d=Math.hypot(x,y),k=d>RULE.lead?RULE.lead/d:1;return[x*k,y*k];}

// ── 켜고 끄기 ──
const load=()=>{const v=G(()=>localStorage.getItem(KEY),null);return v==='off'?false:v==='on'?true:!G(()=>navigator.webdriver===true,false);};
let on=load(),lastError=null,installed=false,S=null,X=null;const stats={errors:0,bursts:0,flashes:0,maps:0},fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);};
const calm=()=>G(()=>settings.reducedMotion===true,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false),K=()=>B()?.kit;
const old={};function dress(){const C=B()?.pure?.SCENES;if(!C)return;for(const z of Object.keys(BOSSES)){const q=C[z];if(!q)continue;old[z]??={src:q.src,tall:q.tall};if(!BOSSES[z].src)continue;q.src=on?BOSSES[z].src:old[z].src;if(on)q.tall=BOSSES[z].tall;else if(old[z].tall===undefined)delete q.tall;else q.tall=old[z].tall;}}

// ── 진행 ──
const fxs=[];
function burst(name,x,y,o={}){const f=FX[name];if(!f||!fin(x,y)||fxs.length>=(low()?6:RULE.fx))return false;stats.bursts++;fxs.push({f,x,y,h:o.h??0,s:f.s*(o.s??1),flip:o.flip??(Math.random()<.5?-1:1),front:!!o.front,t:-(o.wait??0),a:o.a??1});return true;}
function flash(x,y,k,c,r=4.2){if(!S||!fin(x,y,k))return;stats.flashes++;if(S.flash.length>5)S.flash.shift();S.flash.push({x,y,k,c,r,age:0});}
const low=()=>K()?.low?.()===true;
function begin(k){const s=k.S;S={z:s.z,room:s.room,D:BOSSES[s.z],lit:Array(7).fill(0),flash:[],k:0,mode:s.mode,snapped:s.snapped,was:s.e.hp,mine:G(()=>player.hp,0),wait:0,bits:0,ache:0,cast:null,time:0,dim:[1,1,1],lead:[0,0],dying:false,wake:0,up:false,glow:1};}
/* 이 싸움에서는 어둠을 빛 그림이 맡는다: 화면 전체에 덮던 어둠 겹(R123)과 빛바랜 색보정(R114)이 새 빛을 잿빛으로 씻어 내므로 그동안만 옅게 한다. 겹이 줄어 그리는 비용도 준다 */
function veil(v){G(()=>{if(v&&!document.getElementById('r3770Css')){const s=document.createElement('style');s.id='r3770Css';s.textContent='#darkR123{transition:opacity .7s}body.r3770Lit #darkR123{opacity:.22!important}#moodR123>div{transition:opacity .7s}body.r3770Lit #moodR123>div{opacity:.4!important}html:not(.swLiteR150) body.r3770Lit #phase1-webgl{filter:contrast(1.1) saturate(.76) brightness(.96)!important}';document.head.appendChild(s);}document.body.classList.toggle('r3770Lit',!!v);});}
function end(){S=null;veil(false);fxs.length=0;G(()=>LIT().stage(null));if(X&&X.z===want()){hide(false);rest(0);for(const m of X.meshes)m.visible=false;}else drop();}
const ring=(e,n,r,f)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.4;f(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,i);}};
/* 둘러선 불길이 똑같은 조각상처럼 보이지 않게 크기를 달리한다 */const vary=i=>.72+.56*((i*.618+.2)%1);
/* 빛나는 자리마다 하나씩만: 같은 번호가 여럿이면 먼저 선 것 */const own7=L=>{const m=new Map();for(const q of L)if(fin(q.x,q.y)&&!m.has(q.i))m.set(q.i,q);return[...m.values()];};
const aside=(e,p)=>{const x=p?e.x-p.x:0,y=p?e.y-p.y:0,d=Math.hypot(x,y);return d>1e-6?[e.x+x/d*RULE.dust.at,e.y+y/d*RULE.dust.at]:[e.x+RULE.dust.at,e.y];};const puff=(e,k)=>burst('dust',...aside(e,G(()=>player,null)),{s:RULE.dust.s*k});
/* 국면이 바뀔 때 솟는 불길. 가벼운 보스(hush)는 둘러선 불길이 하나 적고 조금 작다 */
function surge(e,n,D){/* 심사(12-30): 대수문장 06 은 국면의 불꽃이 보스보다 먼저 보여 한 단계 작게 */const z=D.flame||1;stats.flame=(1.55+.1*n)*z;burst('erupt',e.x-.35,e.y-.35,{s:stats.flame});puff(e,1);ring(e,low()?3:(D.hush?4:5)+n,2.3+.3*n,(x,y,i)=>burst('erupt',x,y,{s:z*(.72+.06*n)*(D.hush?.88:1)*vary(i),wait:.08+i*.04,front:x+y>e.x+e.y+.6}));}
/* 장면이 바뀌는 순간의 불길과 번쩍임 */
function beats(k,s){const e=s.e,D=S.D;
 if(s.snapped&&!S.snapped&&s.mode==='intro'){/* 옛 띠 불길 자리를 새 불길 그림이 맡는다 */if(D.drop)for(let i=k.strands.length-1;i>=0;i--)if(D.drop.includes(k.strands[i].kind))k.strands.splice(i,1);burst('erupt',e.x-.35,e.y-.35,{s:1.5,flip:1});puff(e,1);ring(e,low()?3:6,1.9,(x,y,i)=>burst('erupt',x,y,{s:.72*vary(i),wait:.05+i*.035,front:x+y>e.x+e.y+.6,a:.9}));flash(e.x,e.y,1.5,D.blow,7);}
 if(s.mode==='turn'&&S.mode!=='turn'){surge(e,s.stage,D);flash(e.x,e.y,1.6,D.blow,7.5);}
 if(s.mode==='dead'&&S.mode!=='dead'){puff(e,.85);flash(e.x,e.y,1.5,D.blow,7);}
 if(s.mode==='dead'&&s.dieTo>0&&!S.dying){S.dying=true;burst('erupt',e.x-.3,e.y-.3,{s:1.35,a:.85});flash(e.x,e.y,1.1,D.soul,6);}
 S.mode=s.mode;S.snapped=s.snapped;}
/* 연출 공격(R3050)이 닿는 순간: 어디에 닿는지는 그 공격이 세운 것이 알려 준다. 판정은 그쪽이 이미 했다 */
function blows(k){const A=G(()=>window.__STORYWORLD_SCENE_ATTACKS_R3050__.inspect().now,null);if(!A){S.cast=null;return;}if(!S.cast||S.cast.id!==A.id||A.t<S.cast.t)S.cast={id:A.id,t:0,n:0};const c=S.cast;
 for(const t of A.hits||[])if(t>c.t&&t<=A.t){const L=k.things.filter(q=>/^r305\d-(draw|grab|tip)$/.test(q.kind)),grab=L.filter(q=>q.kind.endsWith('grab')),one=grab.length?null:L.filter(q=>q.i===c.n)[0]||L[0];let x=NaN,y=NaN;if(grab.length){x=grab.reduce((a,q)=>a+q.x,0)/grab.length;y=grab.reduce((a,q)=>a+q.y,0)/grab.length;}else if(one){x=one.x;y=one.y;}else{/* 닿는 것이 따로 없는 공격은 영웅 앞에서 터진다 */const p=G(()=>player,null),e=k.S.e;if(p){const d=Math.hypot(e.x-p.x,e.y-p.y)||1;x=p.x+(e.x-p.x)/d*.8;y=p.y+(e.y-p.y)/d*.8;}}c.n++;
   if(fin(x,y)){burst('dust',x,y,{s:grab.length?1.05:.72});burst('erupt',x-.2,y-.2,{s:grab.length?.95:.62,a:.85});flash(x,y,grab.length?.95:.7,S.D.blow,4);}}
 c.t=A.t;}
/* 맞을 때: 닿은 쪽이 한순간 밝아지고 갑옷에서 재와 조각이 튄다 */
function wounds(k,s,dt){const e=s.e,p=G(()=>player,null);S.wait-=dt;S.bits-=dt;if(e.hp<S.was-1e-6&&s.mode!=='dead'&&p&&S.wait<=0){const big=(S.was-e.hp)/Math.max(1,e.maxHp)>.008,d=Math.hypot(p.x-e.x,p.y-e.y)||1,x=e.x+(p.x-e.x)/d*.55,y=e.y+(p.y-e.y)/d*.55;S.wait=big?RULE.gap:.3;flash(x,y,big?.95:.34,S.D.hit,big?3.6:2.5);
  if(S.bits<=0){S.bits=.22;const[a,b]=S.D.bits||['ash','stone'];k.spray(x,1.25,y,s.D.C[a],big?6:2,3,{leaf:true,s:.2});k.spray(x,1.1,y,s.D.C[b],big?6:2,4.4,{s:.14});}}
 S.was=e.hp;if(p){S.ache-=dt;if(p.hp<S.mine-p.maxHp*.015&&s.mode!=='dead'&&S.ache<=0){S.ache=.5;flash(p.x,p.y,.4,S.D.ache||[.95,.42,.62],2.6);}S.mine=p.hp;}}
function step(dt){const k=K(),s=k?.S,own=on&&!!s&&!!BOSSES[s.z]&&B().owns();if(!own){if(S)end();return;}if(S&&(S.room!==s.room||S.z!==s.z))end();if(!S)begin(k);S.time+=dt;
 const L=Array(7).fill(0),posts=S.D.posts(k);for(const q of posts)if(q.i>=0&&q.i<7)L[q.i]=Math.max(L[q.i],q.on);for(let i=0;i<7;i++)S.lit[i]=L[i]>S.lit[i]?Math.min(L[i],S.lit[i]+dt*3.6):Math.max(L[i],S.lit[i]-dt*2.6);
 for(let i=S.flash.length-1;i>=0;i--)if((S.flash[i].age+=dt)>=RULE.flash)S.flash.splice(i,1);for(let i=fxs.length-1;i>=0;i--)if((fxs[i].t+=dt)>=fxs[i].f.dur)fxs.splice(i,1);
 if(S.D.thin)for(const q of k.strands)if(q.kind===S.D.thin&&q.to<=0){/* 키만 눌려 납작해지지 않게 폭과 짙기도 함께 줄인다 */q.r3770W??=[q.w,q.w1,q.a];const v=clamp(q.grow);q.w=q.r3770W[0]*(.25+.75*v);q.w1=q.r3770W[1]*v;q.a=q.r3770W[2]*Math.min(1,v*1.6);}
 if(S.D.mute)for(const[re,c]of S.D.mute){/* 옛 장면의 흰 형상·흰 불길이 영웅 둘레를 하얗게 덮는 보스만 위를 자른다. 형상은 빛깔로, 띠는 짙기로 */if(c.tint)for(const q of k.things)if(!q.lit/* R4492 읽혀서 밝아진 형상은 둔다 */&&re.test(q.kind)&&q.tint.some((v,i)=>v>c.tint[i]))q.tint=q.tint.map((v,i)=>Math.min(v,c.tint[i]));if(c.a)for(const q of k.strands)if(re.test(q.kind)){q.a=Math.min(q.a,c.a);q.add=Math.min(q.add,c.add??1);}}
 beats(k,s);blows(k);wounds(k,s,dt);S.k=Math.min(1,S.k+dt*1.4);
 {/* 어둠 겹과 안개는 보스를 만난 뒤부터 쓰러짐이 끝날 때까지만 맡는다. 그 밖에는 지역의 것 그대로 */const up=s.mode!=='sleep'&&!(s.mode==='dead'&&(S.gone=(S.gone||0)+dt)>RULE.after);if(up!==S.up)veil(S.up=up);S.wake=up?Math.min(1,S.wake+dt*1.4):Math.max(0,S.wake-dt*1.4);}
 const p=G(()=>player,null)||s.e,C=k.seat(),q=S.view=describe({z:S.z,mode:s.mode,t:s.t,stage:s.stage,snapped:s.snapped,snap:s.snap,boss:{x:s.e.x,y:s.e.y,r:.6},hero:{x:p.x,y:p.y},swords:own7(posts),lit:S.lit,flash:S.flash,die:s.die,time:S.time,calm:calm(),low:low(),seat:[C.x,C.y]});
 const g=1-Math.exp(-dt*5);for(let i=0;i<3;i++)S.dim[i]+=(q.dim[i]-S.dim[i])*g;S.box=[C.x-RULE.span/2,C.y-RULE.span/2,1/RULE.span,1/RULE.span];
 const v=lead(s.e,p,s.mode,calm()),h=1-Math.exp(-dt*3.2);S.lead[0]+=(v[0]-S.lead[0])*h;S.lead[1]+=(v[1]-S.lead[1])*h;
 G(()=>LIT().stage(S.stage={map:X?.rt?.texture||null,box:S.box,dim:S.dim,k:S.k,lift:BOSSES[S.z].lift||0,far:BOSSES[S.z].hush?1:0,max:RULE.max,at:(x,y)=>shade(x,y,S?.view.lights||[],[],S?.view.moon)}));}

// ── 그림 ──
const QUAD='varying vec2 vS;void main(){vS=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const SHADE_FS=`precision highp float;uniform vec4 uL[${RULE.lights}],uO[${RULE.occ}],uM,uAt;uniform vec3 uC[${RULE.lights}],uMC;uniform vec2 uN;varying vec2 vS;
void main(){vec2 p=uAt.xy+(vS-.5)*${RULE.span}.;vec3 o=vec3(0.);
for(int i=0;i<${RULE.lights};i++){if(float(i)>=uN.x)break;vec4 l=uL[i];vec2 D=p-l.xy;float d=length(D);if(d>=l.z)continue;float q=1.-d/l.z,f=q*q*(1.+d/l.z)*l.w,s=1.;D/=max(d,.01);
 for(int j=0;j<${RULE.occ};j++){if(float(j)>=uN.y)break;vec3 b=uO[j].xyz;vec2 v=b.xy-l.xy;float al=dot(v,D),pa=d-al;if(length(v)<b.z+.12||al<=0.||pa<=0.)continue;float pe=abs(v.x*D.y-v.y*D.x),so=.05+.22*pa/max(al,.5);s*=1.-.86*(1.-smoothstep(b.z*.45,b.z+so,pe))*smoothstep(0.,.3,pa);}o+=uC[i]*f*s;}
float m=1.;for(int j=0;j<${RULE.occ};j++){if(float(j)>=uN.y)break;vec3 b=uO[j].xyz;vec2 v=p-b.xy;float al=dot(v,uM.xy);if(al<=0.||al>=uM.z)continue;float pe=abs(v.x*uM.y-v.y*uM.x);m*=1.-.8*(1.-smoothstep(b.z*.6,b.z+.04+.05*al,pe))*(1.-smoothstep(uM.z*.55,uM.z,al))*smoothstep(0.,.12,al);}
o+=uMC*m*(1.-smoothstep(uAt.z,uAt.w,distance(p,uAt.xy)));gl_FragColor=vec4(sqrt(clamp(o/${RULE.max.toFixed(1)},0.,1.)),1.);}`;
/* 바닥: rg = 파인 결의 기울기, b = 홈까지의 가까움, a = 금까지의 가까움. 결이 잔잔한 곳은 물이 고여 빛을 되비춘다 */
const FLOOR_FS=`precision highp float;uniform sampler2D uMap,uStage;uniform float uT,uOpen,uDie,uRank,uFlash,uK,uGlow,uGro,uSect,uRel,uEye;uniform vec2 uWave;uniform vec4 uWho;uniform float uLit[7],uAll;uniform vec3 uSoul,uDim;varying vec2 vP;
vec3 li(vec2 p){vec3 s=texture2D(uStage,clamp(p/${RULE.span}.+.5,0.,1.)).rgb;return s*s*${RULE.max.toFixed(1)};}
void main(){float d=length(vP);
#ifdef GRO
 vec4 m=texture2D(uMap,vP/18.+.5);
#else
 vec4 m=texture2D(uMap,vP/18.+.5,-.6);
#endif
 vec2 n=m.xy*2.-1.;n*=uRel;m.a=.2+(m.a-.2)*uRel;float see=smoothstep(uOpen+.6,uOpen-1.2,d+n.x*1.2)*smoothstep(8.8,6.2,d)*uK;if(see<.01)discard;
 vec3 L=min(li(vP),vec3(1.));float all=uAll;
#ifdef GRO
 vec2 c=vec2(vP.x+vP.y,vP.x-vP.y)*.70710678;float a=atan(c.y,-c.x),id=floor(a/.52+3.5),on=0.;for(int i=0;i<7;i++)if(abs(float(i)-id)<.5)on=uLit[i];on=mix(all,on,smoothstep(1.3,1.7,d)*uSect)*uGro;float groove=smoothstep(.86,.97,m.b),near=m.b*m.b*m.b;
#endif
 float crack=smoothstep(.86,.97,(m.a-.2)/.8),kn=pow(clamp((m.a-.2)/.8,0.,1.),3.);
 float slope=dot(n,vec2(-.62,-.78)),flat_=1.-smoothstep(.03,.24,length(n));
#ifdef LITE
 vec3 R=min(L,vec3(.8));
#else
 vec3 R=min(li(vP-vec2(.95)+n*1.5),vec3(.8));
#endif
vec3 spec=R*R*(.08+.34*flat_)+max(slope,0.)*(L*.50+uDim*.10);
 vec3 glow=vec3(0.);
#ifdef GRO
 float run=.62+.38*sin(d*3.1+uT*3.4+id*1.7),amt=on*(run+uFlash*.8+.14*uRank)*uGlow;glow=uSoul*groove*amt*1.05+vec3(.62,.82,.9)*groove*amt*amt*.42+uSoul*near*on*.22*(1.-groove);
#endif
 glow+=uSoul*(crack*(.16+.34*uRank+uFlash)+kn*.05*uRank)*(1.-uDie)*smoothstep(7.,2.,d)*all;
 float who=max(smoothstep(1.5,.5,length(vP-uWho.xy)),smoothstep(1.2,.4,length(vP-uWho.zw)));glow*=1.-.55*who;
 if(uWave.y>.004){float wv=(d-uWave.x)/.42,w=exp(-wv*wv)*uWave.y*smoothstep(8.5,5.,d);float wn=.35+.5*max(slope,0.);
#ifdef GRO
 wn+=.4*near;
#endif
 glow+=uSoul*w*wn;}
 float dark=max(-slope,0.)*.85+crack*.8+.10*flat_;
#ifdef GRO
 dark+=groove*(.72-.4*on);
#endif
#ifdef DEEP
 dark+=float(DEEP)*(1.-smoothstep(.22,.85,max(L.r,max(L.g,L.b))));spec+=max(L-.34,0.)*.42;
#endif
 dark+=uEye*smoothstep(1.5,.7,d);dark=clamp(dark,0.,.86);gl_FragColor=vec4((spec+glow)*see,dark*see);}`;
/* 홈을 새기지 않은 바닥은 홈에 드는 셈(방향·일곱 등·흐르는 빛)을 아예 빼서 그만큼 가볍다 */
/* LITE = 젖은 바닥의 되비침에 빛 그림을 한 번 더 읽지 않고 그 자리 빛을 쓴다 */const defines=z=>({...((BOSSES[z]?.groove??1)>0?{GRO:1}:BOSSES[z]?.hush?{LITE:1}:{}),...(BOSSES[z]?.deep?{DEEP:BOSSES[z].deep}:{})});
/* 불길이 비켜 가는 자리(화면): 영웅의 가슴에서 아래로는 발밑 체력 줄까지 */const clear=(x,y,un,down)=>down?[x,y-un*.42,un*1.3,un*2.15]:[x,y,un*1.25,un*1.9];
/* 여러 번 읽는 거름은 무겁다. 원래 문양 위에 얹는 홈 없는 바닥은 한 번만 읽고 조금 또렷한 단을 고른다 */const taps=z=>defines(z).GRO?4:1;
/* 칸마다 그림이 든 네모(왼쪽·아래·오른쪽·위, 백분율). tools/r3770/bounds.py 가 모든 시트를 재서 낸 값이다. 빈 데는 그리지 않는다 */
const BOUND=Object.freeze([[21,8,76,64],[19,8,78,70],[18,8,80,83],[19,8,80,87],[15,8,82,92],[16,8,81,94],[17,8,82,96],[17,8,81,98],[17,8,80,94],[17,9,77,97],[24,10,79,93],[23,10,77,88],[30,18,77,89],[33,24,74,87],[35,32,60,76],[41,43,50,54],[35,8,66,25],[29,8,74,31],[16,8,83,43],[14,8,87,51],[9,8,91,60],[10,8,90,58],[10,8,89,53],[12,8,88,50],[12,8,88,48],[13,8,83,43],[13,8,84,40],[13,8,83,38],[16,8,81,31],[23,8,76,25],[27,8,72,20],[37,9,49,15]]);
const crop=(i,j,flip)=>{const a=BOUND[i]||[0,0,100,100],b=BOUND[j]||a,x=Math.min(a[0],b[0])/100,X=Math.max(a[2],b[2])/100,y=Math.min(a[1],b[1])/100,Y=Math.max(a[3],b[3])/100;return flip<0?[1-X,y,1-x,Y]:[x,y,X,Y];};
const FX_VS='attribute vec4 iP,iQ,iR,iB;uniform vec3 uR,uU,uF,uHero,uBoss,uHole;varying vec2 vA,vB,vH,vO;varying vec4 vC;/* 영웅과 보스의 자리는 지금 그리는 카메라로 셈한다. 한 장면 앞의 카메라로 셈하면 화면이 흔들릴 때 어긋난다 */vec2 off(vec3 w,vec2 r,float dy){mat4 m=projectionMatrix*viewMatrix;vec4 h=m*vec4(w,1.),t=m*vec4(w.x,w.y+1.,w.z,1.);float un=max(abs(t.y-h.y),1e-5);vec2 d=(gl_Position.xy-h.xy)/un;d.x*=projectionMatrix[1][1]/projectionMatrix[0][0];return vec2(d.x,d.y-dy)/r;}vec2 cell(float i,vec2 q){return vec2((mod(i,8.)+q.x)/8.,1.-(floor(i/8.)+1.-q.y)/4.);}void main(){vec2 q=mix(iB.xy,iB.zw,position.xy+.5);vC=iR;vec2 u=vec2(iQ.w<0.?1.-q.x:q.x,q.y);vA=cell(iQ.x,u);vB=cell(iQ.y,u);/* 화면을 보는 판의 밑동이 바닥에 잘리지 않게 눈 쪽으로 당긴다(평행 투영이라 화면 자리는 그대로) */vec3 p=iP.xyz+uR*(q.x-.5)*iP.w+uU*(q.y-iR.w)*iP.w+uF*2.4;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);vH=off(uHero,uHole.yz,uHole.x);vO=off(uBoss,vec2(1.7,2.5),0.);}';
const FX_FS=`precision highp float;uniform sampler2D uMap;uniform float uBack;varying vec2 vA,vB,vH,vO;varying vec4 vC;void main(){vec4 a=texture2D(uMap,vA),b=texture2D(uMap,vB);a.rgb*=a.a;b.rgb*=b.a;vec4 t=mix(a,b,vC.x)*vC.y;/* 앞 겹도 뒤 겹도 영웅 둘레는 비운다: 넷이 겹쳐도 몸이 보인다 */t*=mix(${RULE.hole.toFixed(2)},1.,smoothstep(.5,1.2,length(vH)));if(uBack<1.){float bk=mix(uBack,1.,smoothstep(.45,1.2,length(vO)));t.rgb*=bk;t.a*=mix(1.,bk,.35);}if(t.a<.012)discard;gl_FragColor=vec4(t.rgb,t.a*(1.-vC.z));}`;
const three=()=>G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);
function build(z){const r=three(),D=BOSSES[z];if(X||!D||!r?.scene||!r.T?.InstancedBufferGeometry||typeof document==='undefined')return;const T=r.T,dead=[],keep=o=>(dead.push(o),o),n=low()?RULE.sizeLow:D.size||RULE.size,V4=(k)=>Array.from({length:k},()=>new T.Vector4()),V3=k=>Array.from({length:k},()=>new T.Vector3());
 const load=(u,f)=>{const t=keep(new T.TextureLoader().load(u));f?.(t);X?.maps.push(t);return t;},rt=keep(new T.WebGLRenderTarget(n,n,{depthBuffer:false,stencilBuffer:false,magFilter:T.LinearFilter,minFilter:T.LinearFilter,generateMipmaps:false}));
 X={T,r,z,dead,rt,warm:0,maps:[],meshes:[],v:new T.Vector3(),sz:new T.Vector2(),every:0};
 X.shade=new T.ShaderMaterial({vertexShader:QUAD,fragmentShader:SHADE_FS,uniforms:{uL:{value:V4(RULE.lights)},uC:{value:V3(RULE.lights)},uO:{value:V4(RULE.occ)},uN:{value:new T.Vector2()},uM:{value:new T.Vector4()},uMC:{value:new T.Vector3()},uAt:{value:new T.Vector4()}},depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending});dead.push(X.shade);
 X.quad=new T.Mesh(keep(new T.PlaneGeometry(2,2)),X.shade);X.quad.frustumCulled=false;X.own=new T.Scene();X.own.add(X.quad);X.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const mesh=(g,m,order,name)=>{const q=new T.Mesh(keep(g),keep(m));q.name='r3770-'+name;q.frustumCulled=false;q.layers.set(3);q.renderOrder=order;q.userData.r1055Skip=true;q.userData.r451=true;q.visible=false;r.scene.add(q);X.meshes.push(q);return q;},blend={transparent:true,depthWrite:false,toneMapped:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
 /* 빛나는 자리(반지름 8.8)만 덮는 둥근 판: 네 귀퉁이를 헛되이 셈하지 않는다 */const pg=new T.CircleGeometry(8.85,40);pg.rotateX(-Math.PI/2);X.floor=mesh(pg,new T.ShaderMaterial({vertexShader:'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FLOOR_FS,defines:defines(z),uniforms:{uMap:{value:load(D.floor,t=>{t.anisotropy=taps(z);t.flipY=false;})},uStage:{value:rt.texture},uT:{value:0},uOpen:{value:0},uDie:{value:0},uRank:{value:0},uFlash:{value:0},uGlow:{value:1},uK:{value:0},uWave:{value:new T.Vector2(9,0)},uWho:{value:new T.Vector4(99,99,99,99)},uLit:{value:Array(7).fill(0)},uAll:{value:0},uGro:{value:D.groove??1},uSect:{value:D.keep?0:1},/* rel = 결의 세기(바닥 글씨가 있는 방은 절반), eye = 가운데 문양을 덜 밝히는 몫 */uRel:{value:D.rel??1},uEye:{value:D.eye||0},uSoul:{value:new T.Vector3(...D.soul)},uDim:{value:new T.Vector3()}},depthTest:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,...blend}),D.keep?-89010:-89000,'floor');
 const map=load(D.fx||'assets/r3770/fx.webp',t=>{t.generateMipmaps=false;t.minFilter=T.LinearFilter;}),u={uMap:{value:map},uR:{value:new T.Vector3()},uU:{value:new T.Vector3()},uF:{value:new T.Vector3()},uHero:{value:new T.Vector3()},uBoss:{value:new T.Vector3()},uHole:{value:new T.Vector3(0,1,1)}};X.u=u;
 X.fx=[0,1].map(f=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,-.5,.5,0,.5,.5,0],3));g.setIndex([0,1,2,2,1,3]);for(const k of['iP','iQ','iR','iB']){const a=new T.InstancedBufferAttribute(new Float32Array(RULE.fx*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);}g.instanceCount=0;return mesh(g,new T.ShaderMaterial({vertexShader:FX_VS,fragmentShader:FX_FS,uniforms:{...u,uBack:{value:f?1:D.veil||1}},side:T.DoubleSide,depthTest:true,...blend}),f?88020:-87985,'fx-'+f);});}
function drop(){if(!X)return;hide(false);rest(0);for(const m of X.meshes)m.removeFromParent();for(const d of X.dead)G(()=>d.dispose());X=null;}
/* 옛 바닥 셈은 우리 바닥이 서 있는 동안만 쉰다 */let hid=null,lent=null;/* 그대로 두는 문양에는 같은 빛 그림을 빌려 준다 */function lend(v){const m=v?lent?.parent?lent:X.r.scene.getObjectByName('r2951-ground'):lent,u=m?.material?.uniforms;lent=v?m||null:null;if(!u?.uStK)return;u.uStK.value=v?S.k:0;u.uStM.value=v?X.rt.texture:null;u.uStB.value=RULE.span;u.uStX.value=RULE.max;if(v)u.uStD.value.set(...S.dim);}
function hide(v){const r=X?.r;if(!v&&lent)lend(false);if(v&&BOSSES[X.z].keep){lend(true);return;}if(v){const m=r.scene.getObjectByName('r2951-ground');if(m&&m!==hid){hide(false);hid=m;m.userData.r3770=m.layers.mask;}if(hid)hid.layers.mask=0;}else if(hid){hid.layers.mask=hid.userData.r3770??8;hid=null;}}
/* 맵 전체에 까는 옛 얼룩 겹(R1740)은 화면을 통째로 여러 번 다시 칠한다. 새 바닥 빛 밑에서는 거의 안 보이므로 어두운 등장 동안 옅어졌다가 싸움이 끝나면 옛 값으로 돌아온다. 문양과 작은 얼룩은 그대로 */
const wide=(w,d)=>Math.min(w,d)>40,fog=n=>/^r300-fog-\d+$/.test(n||'');let grime=null;
/* 빛 그림은 두 장면에 한 번이면 충분하다. 번쩍이는 순간과 켜지는 동안만 매번 */const nap=i=>i%12===0;/* 자는 동안(보스를 만나기 전)은 빛이 거의 안 변한다. old = 이미 번쩍이던 중: 가벼운 보스는 번쩍이기 시작한 장면만 바로 굽고 사위는 동안은 두 장면에 한 번 */const due=(k,n,flash,lite,old)=>n%2===0||!lite&&(flash&&!old||k<1);
/* 바닥 겹의 몫: 맵 전체의 바닥결은 바탕으로 또렷이 남기고, 그 바탕에 가려 안 보이는 밑바닥과 그 위의 넓은 얼룩·안개는 쉰다 */
/* 안개는 뒤늦게 생기고 얼룩은 그림을 불러온 뒤에야 보인다: 서른 장면마다 새로 온 겹만 더 찾는다 */const stale=(n,i)=>!n||i%30===0;
const role=(n,w,d,o,keep,hush)=>hush&&(n==='r1740-glow'||n==='r1740-flow-glow'||n==='r1740-decal-noglow'&&wide(w,d)&&o<=-22)?'rest'/* 지역의 덧빛은 무대 빛이 대신한다 */:keep&&n==='r1740-decal'&&o>-22?null/* 거미줄·소환진처럼 그 자리의 이야기를 담은 큰 문양은 그대로 둔다 */:fog(n)||keep&&n==='r1740-glow'&&wide(w,d)?'rest':n==='r204-ground'?'ground':n==='r1740-decal'&&wide(w,d)?o<=-24?'base':'rest':null;
function rest(k,r){if(k<=0){if(grime)for(const [m] of grime){const [a,l]=m.userData.r3770Was;if(a!==null)m.material.opacity=a;m.layers.mask=l;}grime=null;return;}
 if(stale(grime,X.seek=(X.seek||0)+1)){const had=new Set((grime||[]).map(q=>q[0]));grime||=[];const b=new r.T.Box3();r.scene.traverse(m=>{const n=m.name;if(!m.material||had.has(m)||n!=='r1740-decal'&&n!=='r1740-decal-noglow'&&n!=='r1740-glow'&&n!=='r1740-flow-glow'&&n!=='r204-ground'&&!fog(n))return;const decal=n!=='r204-ground'&&!fog(n);if(decal){if(!m.visible||!m.material.map)return;b.setFromObject(m);}const w=role(n,decal?b.max.x-b.min.x:0,decal?b.max.z-b.min.z:0,m.renderOrder,BOSSES[X.z].keep,BOSSES[X.z].hush);if(w){m.userData.r3770Was=[decal?m.material.opacity:null,m.layers.mask];grime.push([m,w]);}});if(!grime.some(q=>q[1]==='base'))grime=grime.filter(q=>q[1]!=='ground');}
 for(const [m,w] of grime){const [a,l]=m.userData.r3770Was;if(a!==null)m.material.opacity=w==='base'?mix(a,1,k):a*(1-k);if(w!=='base')m.layers.mask=k>=1?0:l;}}
/* 처음 쓰는 셈(셰이더)과 그림을 보스를 만나기 전에 한 가지씩 미리 올려 둔다. 등장 순간에 한꺼번에 올리면 화면이 멈칫한다. 크기 0 으로 그리므로 보이는 것은 없다 */
/* 사몽의 대면은 지역 이름이 아니라 구역 이름으로 선다(R2966) */const spot=()=>G(()=>room.layer==='DREAM'?window.__STORYWORLD_DREAM_BOSS_R2966__.key():room.id===zone?zone:null,null),want=()=>{if(!on||!G(()=>B().inspect().on!==false,false))return null;const z=spot();return z&&BOSSES[z]?z:null;};
const g0=m=>{m.geometry.attributes.iP.array.fill(0);m.geometry.attributes.iP.needsUpdate=true;m.geometry.instanceCount=1;m.visible=true;};
function warm(r){const z=want();if(X&&(X.z!==z||X.r!==r))drop();if(!z)return;if(!X){build(z);return;}for(const m of X.meshes)m.visible=false;if(X.warm>=4||!X.maps.every(t=>t.image?.complete!==false&&t.image?.width>0))return;const i=X.warm++;
 if(i===3){const gl=r.renderer,was=gl.getRenderTarget();try{gl.setRenderTarget(X.rt);gl.render(X.own,X.cam);}finally{gl.setRenderTarget(was);}return;}
 const m=X.meshes[i];if(m.parent!==r.scene)r.scene.add(m);m.visible=true;if(i)m.geometry.instanceCount=1;else m.material.uniforms.uOpen.value=0;}
function paint(r){/* 사몽 방은 R451 이 맡지 않으므로 셰이더를 미리 붙여 달라고 이른다 */G(()=>LIT().ready(!!want()));if(!S){warm(r);return;}if(X&&(X.z!==S.z||X.r!==r))drop();if(!X)build(S.z);if(!X||!S.view)return;const s=K()?.S,p=G(()=>player,null);if(!s||!p)return;for(const m of X.meshes)if(m.parent!==r.scene)r.scene.add(m);hide(true);rest(S.wake,r);const gl=r.renderer,q=S.view,C=K().seat();
 if(s.mode==='sleep'&&S.k>=1?nap(X.naps=(X.naps||0)+1):due(S.k,X.every=(X.every+1)%2,S.flash.length>0,low(),BOSSES[X.z].hush&&X.lit===stats.flashes)){X.lit=stats.flashes;const u=X.shade.uniforms;q.lights.forEach((l,i)=>{u.uL.value[i].set(l.x,l.y,l.r,l.k);u.uC.value[i].set(...l.c);});q.occ.forEach((o,i)=>u.uO.value[i].set(o.x,o.y,o.r,0));u.uN.value.set(q.lights.length,q.occ.length);u.uM.value.set(q.moon.d[0],q.moon.d[1],q.moon.len,0);u.uMC.value.set(...q.moon.c);u.uAt.value.set(C.x,C.y,q.moon.pool[0],q.moon.pool[1]);
  const was=gl.getRenderTarget(),clear=gl.autoClear;gl.autoClear=false;try{gl.setRenderTarget(X.rt);gl.render(X.own,X.cam);stats.maps++;}finally{gl.setRenderTarget(was);gl.autoClear=clear;}}
 {const u=X.floor.material.uniforms;X.floor.visible=s.open>.2;X.floor.position.set(C.x,.03+G(()=>window.__STORYWORLD_BOSS_ROOMS_R3080__.lift(),0),C.y);u.uT.value=S.time%1000;u.uOpen.value=Math.max(s.open,5.6)*Math.min(1,s.open/3);u.uLit.value=S.lit;u.uAll.value=S.lit.reduce((a,b)=>a+b,0)/7;u.uDie.value=s.die;u.uRank.value=s.stage;u.uFlash.value=calm()?0:s.flash*.6;u.uK.value=S.k;S.glow+=(glow(s.mode,Math.max(s.flash,...S.flash.map(f=>f.k*(1-f.age/RULE.flash))))-S.glow)*.35;u.uGlow.value=S.glow;u.uWave.value.set(s.wave[0],s.wave[1]);u.uWho.value.set(s.e.x-C.x,s.e.y-C.y,p.x-C.x,p.y-C.y);u.uDim.value.set(...S.dim);}
 const c=r.camera,V=X.v,u=X.u,n=[0,0];u.uR.value.set(1,0,0).applyQuaternion(c.quaternion);u.uU.value.set(0,1,0).applyQuaternion(c.quaternion);u.uF.value.set(0,0,1).applyQuaternion(c.quaternion);if(fxs.length){u.uHero.value.set(p.x,.9,p.y);u.uBoss.value.set(s.e.x,1.5,s.e.y);const h=clear(0,0,1,!!BOSSES[X.z].hush);u.uHole.value.set(h[1],h[2],h[3]);}
 const put=(a,i,x,y,z,w)=>{const o=i*4,q=a.array;q[o]=x;q[o+1]=y;q[o+2]=z;q[o+3]=w;};
 for(const f of fxs){const k=frame(f.f,f.t);if(k<0)continue;const j=f.front?1:0,i=n[j]++,g=X.fx[j].geometry.attributes,v=f.t/f.f.dur*f.f.n;put(g.iP,i,f.x,f.h,f.y,f.s);const k1=Math.min(k+1,f.f.at+f.f.n-1);put(g.iQ,i,k,k1,0,f.flip);put(g.iB,i,...crop(k,k1,f.flip));put(g.iR,i,v-Math.floor(v),f.a*f.f.a,f.f.add,f.f.foot);}
 for(const j of[0,1]){const m=X.fx[j];m.geometry.instanceCount=n[j];m.visible=n[j]>0;/* 만나기 전에 크기 0 으로 한 번 그려 셈과 그림을 미리 올려 둔다 */if(!n[j]&&s.mode==='sleep'&&X.warm===j&&X.maps.every(t=>t.image?.width>0)){X.warm=j+1;g0(m);}if(n[j])for(const k of['iP','iQ','iR','iB'])m.geometry.attributes[k].needsUpdate=true;}
 if(S.stage)S.stage.map=X.rt.texture;}

// ── 엔진에 잇기 ──
/* 빛은 제 주사위만 굴린다: 티끌·불길·새 그림판(이름표)이 게임의 Math.random 을 함께 뽑으면 보스와 분신의 다음 행동까지 달라진다 */let die=0x3770;const dice=()=>(die=(Math.imul(die,1664525)+1013904223)>>>0)/4294967296,apart=f=>{const m=Math.random;Math.random=dice;try{return f();}finally{Math.random=m;}};
const like=(w,b)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;},drawn=new WeakSet();
function wrapRender(){const r=three();if(!r||drawn.has(r)||typeof r.render!=='function')return;drawn.add(r);const b=r.render;r.render=like(function(...a){if(S||X||want())try{apart(()=>paint(this));}catch(e){fail(e);}return b.apply(this,a);},b);}
function install(){if(installed||typeof tick!=='function'||!B())return installed;installed=true;dress();
 {const b=tick;tick=like(function(dt,...a){const r=b.call(this,dt,...a);try{apart(()=>step(Math.min(.1,Math.max(0,+dt||0))));wrapRender();}catch(e){fail(e);}return r;},b);}
 if(typeof cameraTick==='function'){const b=cameraTick;cameraTick=like(function(...a){const p=G(()=>player,null),v=S?.lead;if(!p||!v||Math.hypot(v[0],v[1])<.004||G(()=>!!(modal||loading),false))return b.apply(this,a);const x=p.x,y=p.y;p.x=x+v[0];p.y=y+v[1];try{return b.apply(this,a);}finally{p.x=x;p.y=y;}},b);}
 if(typeof showSettings==='function'){const b=showSettings;showSettings=like(function(...a){const r=b.apply(this,a);G(()=>{const g=document.querySelector('#panel .settings')||document.querySelector('.settings');if(g&&!document.getElementById('r3770Set')){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.id='r3770Set';c.checked=on;c.onchange=()=>set(c.checked);l.appendChild(c);l.appendChild(document.createTextNode(' 보스전 빛과 그림자(시험)'));g.appendChild(l);}});return r;},b);}
 return true;}
function set(v){on=typeof v==='object'?v?.on!==false:!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on&&S)end();dress();return on;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_BOSS_LIGHT_R3770__=Object.freeze({revision:REV,storageKey:KEY,pure:Object.freeze({RULE,FX,BOSSES,fall,enc,dec,shade,describe,frame,lead,wide,fog,due,nap,role,glow,vary,defines,taps,crop,stale,clear,aside}),install,set,burst,
 surge:()=>{const e=K()?.S?.e;if(!S||!e)return false;surge(e,1,S.D);flash(e.x,e.y,1.6,S.D.blow,7.5);return true;},
 busy:()=>!!S,/* R3864: 재해 그림이 연기를 옅게 할 때 묻는다 */
 inspect:()=>({revision:REV,on,warm:want(),warmed:X?.warm??0,installed,active:!!S,awake:S?.wake||0,zone:S?.z||null,mode:S?.mode||null,lit:S?S.lit.reduce((a,b)=>a+b,0):0,k:S?.k||0,dim:S?[...S.dim]:null,lights:S?.view?.lights.length||0,occ:S?.view?.occ.length||0,fx:fxs.length,flash:S?.flash.length||0,meshes:X?X.meshes.length:0,stats:{...stats},lastError})});
})();
