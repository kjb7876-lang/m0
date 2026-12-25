// R1788 계산 검사 ③: 이펙트 색이 게임을 켤 때마다 달라지지 않는다.
//  까닭: 프레임을 손보는 파일마다 제 타이머(0.5초)로 렌더러를 감싸므로, 감싼 차례 = 도는 차례가 켤 때마다 다르다.
//   먹빛(R1095)이 먼저 돌면 '옛 그림의 색에 맞춘 필터'를 붙인 뒤에 다른 파일이 그림만 바꿔 끼운다 →
//   EGO·페르소나의 탄(R1119 시트)은 어떤 판에서는 제 그림, 어떤 판에서는 새빨간 덩어리였고, EGO 의 먹 베기(R1265 언주 사본)는 어떤 판에서는 회색이었다.
//  바라는 것: 어느 차례로 감싸도 화면에 나가는 그림과 색이 같다. 그림이 안 바뀌는 이펙트의 먹빛은 예전 그대로다.
//  진짜 파일 넷(R1095·R1104·R1119·R1265)을 차례만 바꿔 싣는 가짜 렌더러 검사다. 화면은 브라우저로 따로 본다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),src=k=>rd('client-source/'+k);
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,420)));};
const INK='fx-ink-r1095.js',SHOT='persona-skill-fx-r1119.js',STRIDE='persona-stride-r1104.js',SPLIT='ego-fx-split-r1265.js';
// 뒤에 실린 것이 바깥 = 먼저 돈다
const ORDERS={'먹빛이 먼저 도는 판':[SHOT,STRIDE,SPLIT,INK],'그림이 먼저 바뀌는 판':[SHOT,INK,STRIDE,SPLIT],'가운데 끼는 판':[SHOT,STRIDE,INK,SPLIT],'거꾸로 끼는 판':[SHOT,SPLIT,INK,STRIDE]};
const SHOTS={eclipse:[207,184],star:[91,123],vortex:[176,131],eye:[158,77],clock:[98,164],diamond:[53,88],lance:[180,69],shield:[166,153],'small-orb':[47,49]};
const RGB={shot:[176,30,34],sheet:[120,16,20],ink:[40,42,48],pale:[226,226,224],ego:[204,52,40]};
function world(order,{hero='hwando',ego=false,ink=true,between=null}={}){
 const imgs=[],out=[],C={console,Math,Number,Object,Array,Set,Map,WeakMap,WeakSet,JSON,String,Date,Error,Promise,Symbol,RegExp,URL,parseFloat,Uint8ClampedArray,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},performance:{now:()=>0},setInterval:()=>0,setTimeout:()=>0,clearTimeout(){},addEventListener(){},time:5};C.window=C;C.globalThis=C;
 const cv=()=>{const x={im:null,clearRect(){},putImageData(){},drawImage(im){x.im=im;},getImageData:(a,b,w,h)=>{const q=x.im?.rgb||[0,0,0],d=new Uint8ClampedArray(w*h*4);for(let i=0;i<d.length;i+=4){d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255;}return {data:d};}};return {width:0,height:0,getContext:()=>x};};
 Object.assign(C,{player:{hero},room:{enemies:[]},document:{baseURI:'http://x/',getElementById:()=>null,querySelector:()=>null,createElement:cv,addEventListener(){}},Image:class{constructor(){imgs.push(this);this.rgb=RGB.sheet;}set src(v){this._s=v;}get src(){return this._s;}},
  StoryPhase1:{ThreeRenderer:{prototype:{render(f){out.push(f.commands);}}}},__STORYWORLD_INK_WASH_R1055__:{inspect:()=>({prefs:{mode:ink?'on':'off'},k:1})},__STORYWORLD_EGO_SOVEREIGN_R1046__:{active:()=>ego,formActive:()=>ego,inspect:()=>({rc151:false})}});
 vm.createContext(C);for(const f of order){if(between&&f===INK){const P=C.StoryPhase1.ThreeRenderer.prototype,b=P.render;P.render=function(fr){between(fr.commands);return b.call(this,fr);};}vm.runInContext(src(f),C,{filename:f});}
 C.__STORYWORLD_EGO_FX_SPLIT_R1265__.__setBake(im=>({width:im.width,height:im.height,naturalWidth:im.width,naturalHeight:im.height,rgb:RGB.ego}));
 const load=()=>{for(const i of imgs)if(i._s&&!i._d&&i.onload){i._d=true;i.naturalWidth=i.width=2048;i.naturalHeight=i.height=256;i.onload();}};
 const frame=(cs,dt=1/30)=>{C.time+=dt;C.StoryPhase1.ThreeRenderer.prototype.render({commands:cs});return out.at(-1);};
 return {C,load,frame,asked:()=>new Set(imgs.map(i=>String(i._s||'')).filter(v=>/r1119\/fx-/.test(v))).size,ink:C.__STORYWORLD_INK_FX_R1095__,errors:()=>[INK,SHOT,STRIDE,SPLIT].map((f,i)=>[C.__STORYWORLD_INK_FX_R1095__,C.__STORYWORLD_PERSONA_SKILL_FX_R1119__,C.__STORYWORLD_PERSONA_STRIDE_R1104__,C.__STORYWORLD_EGO_FX_SPLIT_R1265__][i].inspect().lastError)};}
const cmd=(id,p,rgb,[w,h],o={},style={})=>({kind:'image',key:id,owner:{id,kind:'effect',...o},sourcePath:p,image:{rgb,width:w,height:h,naturalWidth:w,naturalHeight:h},sourceRect:[0,0,w,h],imageSize:[w,h],points:[[100,100],[100+w,100],[100+w,100+h],[100,100+h]],style:Object.freeze({globalAlpha:.9,filter:'none',globalCompositeOperation:'source-over',...style})});
const shot=(k,o={},style={})=>cmd('proj:'+k,'http://x/assets/rc134/persona-skills/'+k+'.png',RGB.shot,SHOTS[k],{kind:'projectile',...o},style);
const look=c=>[String(c.sourcePath).replace('http://x/',''),c.style.filter||'none',c.style.globalAlpha,c.style.globalCompositeOperation],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// 같은 장면을 네 차례로 돌려 화면에 나간 것을 모은다: [차례 이름, 프레임마다 명령 목록]
const play=(scene,opt)=>Object.entries(ORDERS).map(([nm,order])=>{const W=world(order,opt);return [nm,scene(W),W];});
const agree=L=>L.every(([,v])=>same(v,L[0][1])),clean=L=>L.every(([,,W])=>W.errors().every(e=>e===null)),tell=L=>L.map(([nm,v])=>[nm,v]);

// ── ① 페르소나 그림 탄(EGO·페르소나 영웅·페르소나 보스) ──
const WHO=[['EGO',{hero:'hwando',ego:true},{}],['페르소나 영웅(라우렌 틀)',{hero:'lauren'},{}],['페르소나 보스',{hero:'slayer'},{enemy:true}],['환도(배치 EGO 의 탄)',{hero:'hwando'},{r720Hero:'ego'}]];
for(const [who,opt,own] of WHO){
 const fly=play(W=>{W.frame(Object.keys(SHOTS).map(k=>shot(k,own)));W.load();return W.frame(Object.keys(SHOTS).map(k=>shot(k,own))).map(look);},opt);
 ok(`① 정상: ${who} — 탄 아홉 가지가 어느 차례로 켜져도 같은 그림·같은 색`,agree(fly)&&fly[0][1].length===9&&clean(fly),tell(fly).map(([a,v])=>[a,v[0]]));
 ok(`① 정상: ${who} — 바꿔 낀 시트는 그려 온 색 그대로다(옛 한 장에 맞춘 색 필터가 남지 않음)`,fly.every(([,v])=>v.every(c=>/^r1119:fx:/.test(c[0])&&c[1]==='none'&&c[2]===.9)),fly.map(([a,v])=>[a,v.filter(c=>c[1]!=='none').length]));
 const gone=play(W=>{W.frame([shot('eclipse',own)]);W.load();W.frame([shot('eclipse',own)]);W.load();return [0,1,2,3,4,5,6].map(()=>{const v=W.frame([],.083).map(look);W.load();return v;});},opt);
 ok(`① 정상: ${who} — 맞고 사라지는 그림도 어느 차례든 같고 제 색이다`,agree(gone)&&gone.every(([,v])=>v.flat().length>=5&&v.flat().every(c=>/eclipse-contact/.test(c[0])&&c[1]==='none')),tell(gone).map(([a,v])=>[a,v.flat().slice(0,2)]));}
{const wait=play(W=>W.frame([shot('eclipse')]).map(look),{hero:'hwando',ego:true});ok('① 경계: 시트가 아직 안 왔으면 예전처럼 한 장에 먹빛을 입힌다(어느 차례든)',agree(wait)&&/persona-skills\/eclipse\.png$/.test(wait[0][1][0][0])&&wait[0][1][0][1]!=='none',tell(wait));}
{const had=play(W=>{W.frame([shot('star',{},{filter:'brightness(1.3)'})]);W.load();return W.frame([shot('star',{},{filter:'brightness(1.3)',globalAlpha:.4,globalCompositeOperation:'lighter'})]).map(look);},{hero:'hwando',ego:true});
 ok('① 경계: 먹빛보다 앞서 있던 필터·투명도·섞기는 그대로 남는다',agree(had)&&same(had[0][1][0].slice(1),['brightness(1.3)',.4,'lighter']),tell(had));}
{/* 먹빛과 그림 바꾸기 사이에 도는 다른 파일(투명도 상한 R1369·R1556 따위)이 얹은 것까지 걷어 내면 안 된다 */const between=cs=>{for(const c of cs)if(c.kind==='image')c.style={...c.style,globalAlpha:c.style.globalAlpha*.5,filter:(c.style.filter==='none'?'':c.style.filter+' ')+'contrast(1.1)'};};
 const mid=play(W=>{W.frame([shot('eclipse')]);W.load();return W.frame([shot('eclipse')]).map(look);},{hero:'hwando',ego:true,between});
 ok('① 경계: 먹빛 뒤에 다른 파일이 얹은 필터·투명도도 그대로 남는다',mid.every(([,v])=>same(v[0].slice(1),['contrast(1.1)',.45,'source-over'])),tell(mid));}
for(const [nm,opt,off] of [['맵 수묵화풍이 꺼져 있으면',{hero:'hwando',ego:true,ink:false},null],['이펙트 수묵 색을 끄면',{hero:'hwando',ego:true},W=>W.ink.set(false)]]){
 const v=play(W=>{off?.(W);W.frame([shot('eclipse'),shot('star')]);W.load();return W.frame([shot('eclipse'),shot('star')]).map(look);},opt);ok('① 경계: '+nm+' 어느 차례든 색을 건드리지 않는다',agree(v)&&v[0][1].every(c=>c[1]==='none'),tell(v));}
{const v=play(W=>{W.C.__STORYWORLD_PERSONA_SKILL_FX_R1119__.set(false);W.frame([shot('eclipse')]);W.load();return W.frame([shot('eclipse')]).map(look);},{hero:'hwando',ego:true});ok('① 경계: 시트(R1119)를 끄면 먹빛을 입힌 한 장 그대로',agree(v)&&/eclipse\.png$/.test(v[0][1][0][0])&&v[0][1][0][1]!=='none',tell(v));}

// ── ② EGO 의 환도 계보 먹 베기(R945·R590 → R1265 언주 사본) ──
const INKS=['r945/hwando-ink-sweep','r945/hwando-orchid-slash','r945/hwando-ink-burst','r945/hwando-ink-vapor','r590/hwando-q-wind-blade','r590/hwando-iai-ring','r590/hwando-e-delayed-flash','r590/hwando-r-finale-draw','r590/hwando-wind-tornado'];
const cut=(p,rgb,style)=>cmd('r945:'+p,'http://x/assets/'+p+'.webp',rgb,[256,256],{},style);
for(const [nm,rgb,style] of [['먹빛 그림',RGB.ink,{}],['흰빛 그림',RGB.pale,{globalCompositeOperation:'lighter'}]]){
 const v=play(W=>W.frame(INKS.map(p=>cut(p,rgb,style))).map(look),{hero:'hwando',ego:true}),w=play(W=>{for(let i=0;i<3;i++)W.frame(INKS.map(p=>cut(p,rgb,style)));return W.frame(INKS.map(p=>cut(p,rgb,style))).map(look);},{hero:'hwando',ego:true});
 ok(`② 정상: EGO 의 베기 아홉 가지(${nm})가 어느 차례로 켜져도 같은 그림·같은 색`,agree(w)&&w[0][1].every(c=>/^r1265:ego:assets\//.test(c[0]))&&clean(w),tell(w).map(([a,L])=>[a,L[0]]));
 ok(`② 정상: EGO 의 베기(${nm})가 회색으로 바래지 않는다`,w.every(([,L])=>L.every(c=>!/grayscale|saturate\((?:0|\.0|\.[0-3])/.test(c[1]))),w.map(([a,L])=>[a,[...new Set(L.map(c=>c[1]))]]));
 ok(`② 경계: 처음 나온 프레임에도 회색으로 번쩍이지 않는다(${nm})`,v.every(([,L])=>L.every(c=>!/grayscale/.test(c[1]))),v.map(([a,L])=>[a,[...new Set(L.map(c=>c[1]))]]));}
{const v=play(W=>{const D=[cut('r590/hwando-a-draw-cut',RGB.pale)];return W.frame(D).map(look);},{hero:'hwando',ego:true});ok('② 회귀: EGO 에게서 감추는 환도 발도 그림은 어느 차례든 안 보인다',v.every(([,L])=>L[0][2]===0),tell(v));}
{const v=play(W=>{for(let i=0;i<2;i++)W.frame(INKS.map(p=>cut(p,RGB.ink)));return W.frame(INKS.map(p=>cut(p,RGB.ink))).map(look);},{hero:'hwando'});ok('② 회귀: 환도 자신의 먹 베기는 예전처럼 먹빛 그대로(사본으로 안 바뀐다)',agree(v)&&v[0][1].every(c=>/^assets\//.test(c[0])&&/grayscale/.test(c[1])),tell(v).map(([a,L])=>[a,L[0]]));}

// ── ③ 회귀: 그림이 안 바뀌는 이펙트 ──
{const plain=[cmd('r101:1','r106fx:glow:255.198.72:214.222.234',[255,198,72],[64,64]),cmd('r102:1','http://x/assets/r100/sig-hit-gold.webp',[255,198,72],[64,64]),cmd('aura','http://x/assets/rc134/persona-skills/aura.png',RGB.shot,[64,64]),cmd('m1','http://x/assets/r912/pj09b-fly.webp',[90,200,255],[64,64],{r720Hero:'neon'}),cmd('e1','http://x/assets/r912/pj09b-fly.webp',[90,200,255],[64,64],{enemy:true})],copy=()=>plain.map(c=>({...c}));
 const alone=world([SHOT,STRIDE,SPLIT,INK],{hero:'hwando'});alone.C.__STORYWORLD_PERSONA_SKILL_FX_R1119__.set(false);const want=alone.frame(copy()).map(look),v=play(W=>W.frame(copy()).map(look),{hero:'hwando'});
 ok('③ 회귀: 그림이 안 바뀌는 이펙트의 먹빛은 어느 차례든 예전과 같다',agree(v)&&same(v[0][1],want)&&want[0][1]!=='none'&&want[3][1]==='none'&&want[4][1]==='none',[want,v[0][1]]);}

// ── ④ 다른 파일이 쓰는 길: swapped(명령) ──
{const W=world(ORDERS['먹빛이 먼저 도는 판'],{hero:'hwando',ego:true}),S=W.ink.swapped;ok('④ 준비: 그림을 바꿔 끼운 파일이 부를 길이 있다',typeof S==='function');
 if(typeof S==='function'){let er=null;const L=[null,undefined,7,'x',{},{r1095:true},{r1095:true,style:null},{kind:'image',r1095:true,style:{filter:'none'}},{kind:'image',style:{filter:'saturate(2)'}}].map(c=>{try{return S(c);}catch(e){er=String(e);return 'x';}});ok('④ 경계: 이상한 값·먹빛을 안 입은 명령에는 아무 일도 없다',er===null&&L.every(v=>v===0),[er,L]);
  const c=cut('r945/hwando-ink-sweep',RGB.ink);W.ink.process([c]);const once=c.style.filter;S(c);S(c);ok('④ 경계: 그림이 그대로인데 여러 번 불러도 색이 겹쳐 쌓이지 않는다',once!=='none'&&c.style.filter===once,[once,c.style.filter]);
  const d=cut('r945/hwando-ink-sweep',RGB.ink);W.ink.process([d]);const st=d.style;d.image={...d.image,rgb:RGB.ego};d.sourcePath='r1265:ego:x'+Math.PI;S(d);ok('④ 경계: 옛 style 객체는 바꾸지 않고 새로 만든다(같은 style 을 나눠 쓰는 명령이 있다)',d.style!==st&&st.filter===once,[st.filter,d.style.filter]);}}

// ── ⑤ 첫 탄: 시트를 받는 동안 옛 한 장(먹빛을 입으면 새빨간 덩어리)으로 날아가지 않게 미리 받는다 ──
{const ask=(opt,setup)=>{const W=world(ORDERS['그림이 먼저 바뀌는 판'],opt);setup?.(W.C);W.frame([]);return W.asked();},on=v=>({formActive:()=>v}),army=(...L)=>({has:id=>L.includes(id)});
 const L=[['EGO 로 플레이',ask({ego:true})],['페르소나로 플레이',ask({hero:'lauren'},C=>{C.__STORYWORLD_PERSONA_HERO_R1113__=on(true);})],['EGO 를 배치',ask({hero:'slayer'},C=>{C.__STORYWORLD_HERO_DEFENSE_R720__=army('neon','ego');})],['페르소나를 배치',ask({hero:'slayer'},C=>{C.__STORYWORLD_HERO_DEFENSE_R720__=army('persona');})]];
 for(const [nm,v] of L)ok('⑤ 정상: '+nm+'하면 탄을 쏘기 전에 시트 열여덟 장을 미리 받는다',v===18,v);
 ok('⑤ 회귀: 페르소나 보스가 방에 있으면 예전처럼 미리 받는다',ask({hero:'slayer'},C=>{C.room.enemies.push({persona:true,hp:5});})===18);
 const no=[['다른 영웅만 있으면',ask({hero:'slayer'},C=>{C.__STORYWORLD_PERSONA_HERO_R1113__=on(false);C.__STORYWORLD_HERO_DEFENSE_R720__=army('neon','slayer');})],['환도 그대로면',ask({hero:'hwando'})],['라우렌 그대로면',ask({hero:'lauren'},C=>{C.__STORYWORLD_PERSONA_HERO_R1113__=on(false);})]];
 for(const [nm,v] of no)ok('⑤ 경계: '+nm+' 받지 않는다(2.4MB)',v===0,v);
 const boom=()=>{throw Error('x');};let W=null,er=null;try{W=world(ORDERS['그림이 먼저 바뀌는 판'],{hero:'slayer'});W.C.__STORYWORLD_PERSONA_HERO_R1113__={formActive:boom};W.C.__STORYWORLD_HERO_DEFENSE_R720__={has:boom};W.C.__STORYWORLD_EGO_SOVEREIGN_R1046__=undefined;W.C.room=null;W.frame([]);}catch(e){er=String(e);}
 ok('⑤ 경계: 물어볼 파일이 없거나 오류를 내도 조용히 넘어간다',er===null&&W.asked()===0&&W.C.__STORYWORLD_PERSONA_SKILL_FX_R1119__.inspect().stats.errors===0,er);}

// ── ⑥ EGO 의 붓 그림(방패·가로 베기 몸)과 담묵(R1090, 몸 그림의 채도를 절반으로) ──
//  이 그림들은 이미 붓 그림이라 담묵을 얹지 않기로 되어 있다(r1090 표시). 담묵이 먼저 돌면 옛 그림에 붙은 필터가 그대로 넘어와 언주색이 죽었다.
{const DOTS='ego-dots-r1139b.js',CHARS='ink-chars-r1090.js',P2={'담묵이 먼저 도는 판':[DOTS,CHARS],'그림이 먼저 바뀌는 판':[CHARS,DOTS]},HALF='saturate(.5) contrast(1.08)';
 const stage=order=>{const out=[],C={console,Math,Number,Object,Array,Set,Map,WeakMap,WeakSet,JSON,String,Date,Error,Promise,Symbol,RegExp,URL,parseFloat,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},setInterval:()=>0,setTimeout:()=>0,addEventListener(){},time:5};C.window=C;C.globalThis=C;
  Object.assign(C,{player:{hero:'hwando',x:0,y:0,hp:9,shield:20},room:{enemies:[]},project:(x,y)=>({x,y}),actorHeight:()=>60,floatText(){},readyImage:p=>({image:{naturalWidth:2048,naturalHeight:256,width:2048,height:256,src:p}}),StoryPhase1:{ThreeRenderer:{prototype:{render(f){out.push(f.commands);}}}},__STORYWORLD_POST_HOOKS__:{register(){}},
   __STORYWORLD_INK_WASH_R1055__:{inspect:()=>({prefs:{mode:'on'},k:1})},__STORYWORLD_EGO_SOVEREIGN_R1046__:{formActive:()=>true,active:()=>true,inspect:()=>({rc151:false})},__STORYWORLD_EGO_MOTION_R1048__:{inspect:()=>({input:{basic:true,attackP:.4},state:{clip:'attack',frame:6}})},
   document:{readyState:'complete',head:{appendChild(){}},body:{classList:{add(){},remove(){},toggle(){},contains:()=>false}},getElementById:()=>null,querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>null,style:{}})}});vm.createContext(C);for(const f of order)vm.runInContext(src(f),C,{filename:f});C.floatText('되비친 집착',0,0);
  return cs=>{C.StoryPhase1.ThreeRenderer.prototype.render({commands:cs});return out.at(-1).map(look);};};
 const hero=(p,sr,o={},style={})=>({kind:'image',key:'hero:1',order:4,image:{src:'b'},sourcePath:p,sourceRect:sr,imageSize:[2560,160],points:[[470,340],[530,340],[530,400],[470,400]],owner:{kind:'hero',id:1},style:Object.freeze({globalAlpha:.4,filter:'none',...style}),...o});
 const BAR='http://x/assets/r1027/barrier.webp',BODY='assets/r1048/ego/attack-e.webp',both=f=>Object.entries(P2).map(([nm,o])=>[nm,f(stage(o))]);
 {const v=both(r=>r([hero(BAR,[320,160,160,160])]));ok('⑥ 정상: EGO 방패 그림은 어느 차례든 같은 색이고 채도가 반으로 죽지 않는다',agree(v)&&/r1139\/ego\/shield/.test(v[0][1][0][0])&&!v[0][1][0][1].includes(HALF),v);}
 {const v=both(r=>r([hero(BODY,[960,0,160,160],{r1048:'attack'})]).slice(0,1));ok('⑥ 정상: EGO 가로 베기 몸도 어느 차례든 같다',agree(v)&&/r1139\/ego\/slash/.test(v[0][1][0][0])&&!v[0][1][0][1].includes(HALF)&&/brightness\(1\.32\)/.test(v[0][1][0][1]),v);}
 {const v=both(r=>r([hero(BAR,[320,160,160,160],{},{filter:'brightness(1.4)'})]));ok('⑥ 경계: 맞아서 번쩍이는 필터는 그대로 남는다',agree(v)&&v[0][1][0][1]==='brightness(1.4)',v);}
 {const v=both(r=>r([hero('assets/r130/hwando/idle-e.webp',[0,0,192,256])]));ok('⑥ 회귀: 바꿔 끼우지 않는 몸 그림의 담묵은 예전 그대로',agree(v)&&v[0][1][0][1]===HALF,v);}}

// ── 연결 ──
{const m=JSON.parse(rd('runtime-manifest.json')).files,sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'runtime-text',f))).digest('hex');
 for(const f of [INK,SHOT,SPLIT,'ego-dots-r1139b.js'])ok('연결: '+f+' 배포 사본·목록 해시 같음',src(f)===rd('runtime-text/'+f)&&m.find(r=>r.path===f)?.sha256===sha(f));
 ok('연결: CI 가 이 검사를 돌린다',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r1788/r1788-order-cpu-check.cjs'));}
console.log(`R1788 차례: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
