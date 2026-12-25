// R1788 계산 검사 ⑦: EGO·환도의 제 색(EGO = 언주·먹·흰, 환도 = 먹·흰)은 조종할 때도, 배치했을 때도 같다.
//  ① EGO 의 불티: 금빛 불티를 언주로 다시 구운 사본(R1139)의 이름에 옛 색(255.198.72)이 남아 있어, 먹빛(R1095)이 그 이름을 읽고 금빛에 맞춘 필터를 또 얹었다 → 형광 분홍.
//  ② 배치한 EGO·환도: 먹빛은 '조종 영웅이 EGO·환도일 때'만 켜졌고, EGO 의 사본(R1139·R1265)도 조종할 때만 돌았다 → 배치하면 환도의 금·은 그림이 그대로 나왔다.
//  ③ EGO 의 타격 섬광(R1094): EGO 로 플레이하면 한 번에 몰아 그리는 섬광(r101-air)의 흰 별이 배치 영웅 것까지 붉어졌고, 거꾸로 배치한 EGO 의 섬광은 흰 덩어리였다.
//  그림을 바꾸는 파일은 저마다 제 타이머로 렌더러를 감싸므로(차례는 켤 때마다 다르다) 여섯 차례를 모두 돌린다. 화면은 브라우저로 따로 본다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),src=k=>rd('client-source/'+k);
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,420)));};
const INK='fx-ink-r1095.js',POLISH='ego-polish-r1139.js',SPLIT='ego-fx-split-r1265.js',KIT='ego-kit-r1094.js',GOLD=[255,198,72],SILVER=[214,222,234];
const perm=a=>a.length<2?[a]:a.flatMap((v,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(p=>[v,...p])),ORDERS=perm([INK,POLISH,SPLIT]),nick=o=>o.map(f=>/r\d+/.exec(f)[0]).join('<');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),agree=L=>L.every(v=>same(v,L[0]));
// 화면에 나가는 색: CSS 필터를 게임(phase1 filterMatrix)과 같은 식으로 셈한다
const sat=(k,v)=>{const l=.213*v[0]+.715*v[1]+.072*v[2];return v.map(x=>l+(x-l)*k);},clip=v=>v.map(x=>Math.max(0,Math.min(1,x)));
const rot=(deg,v)=>{const t=deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t);return [(.213+.787*c-.213*s)*v[0]+(.715-.715*c-.715*s)*v[1]+(.072-.072*c+.928*s)*v[2],(.213-.213*c+.143*s)*v[0]+(.715+.285*c+.140*s)*v[1]+(.072-.072*c-.283*s)*v[2],(.213-.213*c-.787*s)*v[0]+(.715-.715*c+.715*s)*v[1]+(.072+.928*c+.072*s)*v[2]];};
const lit=(f,rgb)=>{let v=rgb.map(x=>x/255);for(const m of String(f).matchAll(/([a-z-]+)\(([-\d.]+)(?:deg)?\)/g)){const k=+m[2];v=clip(m[1]==='brightness'?v.map(x=>x*k):m[1]==='contrast'?v.map(x=>(x-.5)*k+.5):m[1]==='saturate'?sat(k,v):m[1]==='grayscale'?sat(1-k,v):m[1]==='hue-rotate'?rot(k,v):v);}return v.map(x=>Math.round(x*255));};
const hue=([r,g,b])=>{const mx=Math.max(r,g,b),d=mx-Math.min(r,g,b);if(!d)return [0,0];const h=(mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4)*60;return [Math.round((h+360)%360),+(d/mx).toFixed(2)];};
const red=c=>{const [h,s]=hue(c);return (h>=354||h<=24)&&s>=.5;},white=c=>hue(c)[1]<=.14&&Math.min(...c)>=200;/* 언주 / 종이 흰 */

function world(order,{hero='slayer',ego=false,placed=[],ink=true}={}){
 const out=[],C={console,Math,Number,Object,Array,Set,Map,WeakMap,WeakSet,JSON,String,Date,Error,Promise,Symbol,RegExp,URL,Uint8ClampedArray,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},setInterval:()=>0,setTimeout:()=>0,addEventListener(){},time:5};C.window=C;C.globalThis=C;
 const cv=()=>{const q={px:[[0,0,0]]};q.getContext=()=>({clearRect(){},drawImage(im){q.px=im.px;},getImageData(a,b,w,h){const d=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h;i++)d.set([...q.px[i%q.px.length],255],i*4);return {data:d};},putImageData(d){q.px=Array.from({length:d.data.length/4},(_,i)=>[...d.data.slice(i*4,i*4+3)]);}});return q;};
 Object.assign(C,{player:{hero},room:{enemies:[]},document:{getElementById:()=>null,querySelector:()=>null,createElement:cv,addEventListener(){}},StoryPhase1:{ThreeRenderer:{prototype:{render(f){out.push(f.commands);}}}},__STORYWORLD_POST_HOOKS__:{register(){}},
  __STORYWORLD_INK_WASH_R1055__:{inspect:()=>({prefs:{mode:ink?'on':'off'},k:1})},__STORYWORLD_EGO_SOVEREIGN_R1046__:{active:()=>ego,formActive:()=>ego,inspect:()=>({rc151:false})},__STORYWORLD_HERO_DEFENSE_R720__:{has:id=>placed.includes(id)}});
 vm.createContext(C);for(const f of order)vm.runInContext(src(f),C,{filename:f});
 const frame=cs=>{C.StoryPhase1.ThreeRenderer.prototype.render({commands:cs});return out.at(-1);},api=[C.__STORYWORLD_INK_FX_R1095__,C.__STORYWORLD_EGO_POLISH_R1139__,C.__STORYWORLD_EGO_FX_SPLIT_R1265__];
 return {C,frame,show:(cs,k=3)=>{for(let i=1;i<k;i++)frame(cs.map(c=>({...c})));return frame(cs.map(c=>({...c}))).map(look);},errs:()=>api.map(a=>a?.inspect().lastError??null)};}
const art=new Map(),pic=(key,px)=>{if(!art.has(key))art.set(key,{px,width:px.length,height:1,naturalWidth:px.length,naturalHeight:1});return art.get(key);};
const img=(p,px,style={},o={})=>({kind:'image',key:p,owner:Object.freeze({id:'fx:'+p,kind:'effect',...o}),sourcePath:p,image:pic(p,px),style:Object.freeze({globalAlpha:.9,filter:'none',globalCompositeOperation:'source-over',...style})});
const look=c=>[String(c.sourcePath??c.kind).replace('http://x/',''),c.style.filter??null,c.style.globalAlpha??1,c.style.fillStyle??c.style.strokeStyle??null,c.kind==='image'?c.image.px.map(v=>lit(c.style.filter||'none',v)):null];
const KINDS=['glow','flame','orb','slashline','spark','shard','ring'],SPARKS=['lighter','source-over'].flatMap(b=>KINDS.flatMap(k=>[['255.198.72:214.222.234',[GOLD,SILVER]],['214.222.234:255.198.72',[SILVER,GOLD]]].map(([t,px])=>img('r106fx:'+k+':'+t,px,{globalCompositeOperation:b}))));
const tag=(cs,h,where)=>cs.map(c=>where==='owner'?{...c,owner:Object.freeze({...c.owner,r720Hero:h})}:{...c,r720Hero:h});

// ── ① EGO 의 불티 ──
{const L=ORDERS.map(o=>world(o,{hero:'hwando',ego:true}).show(SPARKS)),gold=(v,i)=>v[4][i%2?1:0],silver=(v,i)=>v[4][i%2?0:1];
 const pink=ORDERS.map((o,k)=>[nick(o),L[k].filter((v,i)=>!red(gold(v,i))).length,gold(L[k][0],0)]),dim=ORDERS.map((o,k)=>[nick(o),L[k].filter((v,i)=>!white(silver(v,i))).length,silver(L[k][0],0)]);
 ok('① 정상: EGO 불티 일곱 가지의 금빛이 언주로 나온다(형광 분홍 아님) — 여섯 차례 모두',pink.every(v=>v[1]===0),pink);ok('① 정상: EGO 불티의 은빛은 종이 흰빛으로 남는다(칙칙한 회색 아님) — 여섯 차례 모두',dim.every(v=>v[1]===0),dim);
 ok('① 정상: 켤 때마다 달라지지 않는다(여섯 차례가 같은 그림·같은 색)',agree(L),ORDERS.map((o,k)=>[nick(o),L[k][0]]));
 const first=ORDERS.map(o=>world(o,{hero:'hwando',ego:true}).show(SPARKS,1));ok('① 경계: 처음 나온 프레임도 같다',agree([...first,L[0]]),first.map(v=>v[0]));
 const off=ORDERS.map(o=>world(o,{hero:'hwando',ego:true,ink:false}).show(SPARKS));ok('① 경계: 맵 수묵화풍을 꺼도 언주 사본 그대로이고 필터가 없다',agree(off)&&off[0].every((v,i)=>v[1]==='none'&&red(gold(v,i))),off.map(v=>v[0]));
 const dark='grayscale(1) brightness(.1)',cl=ORDERS.map(o=>world(o,{hero:'hwando',ego:true}).show([img('r106fx:spark:255.198.72:214.222.234',[GOLD,SILVER],{filter:dark})]));ok('① 회귀: 먹 분신 몫(검은 필터)은 다시 물들이지 않는다',cl.every(v=>!v[0][0].startsWith('r1139:')&&v[0][4].every(c=>hue(c)[1]<.2&&Math.max(...c)<90)),cl.map(v=>v[0]));
 const shine=ORDERS.map(o=>world(o,{hero:'hwando',ego:true}).show([img('r106fx:spark:255.198.72:214.222.234',[GOLD,SILVER],{filter:'brightness(1.2)'})]));ok('① 경계: 앞서 있던 다른 필터는 그대로 남는다',agree(shine)&&shine[0][0][1]==='brightness(1.2)',shine.map(v=>v[0]));
 let er=null;try{const W=world([POLISH],{hero:'hwando',ego:true});W.frame([{...SPARKS[0]}]);}catch(e){er=String(e);}ok('① 경계: 먹빛 파일이 없어도 멈추지 않는다',er===null,er);
 const hw=ORDERS.map(o=>world(o,{hero:'hwando'}).show(SPARKS));ok('① 회귀: 환도 자신의 불티는 예전처럼 먹·흰(색 없음)이고 사본으로 안 바뀐다',agree(hw)&&hw[0].every(v=>v[0].startsWith('r106fx:')&&v[4].every(c=>hue(c)[1]<.14)),hw.map(v=>v[0]));}

// ── ② 배치한 EGO·환도 ──
const A='http://x/assets/',bar=(k,p,v)=>({kind:k,key:'bar'+k,owner:Object.freeze({id:'fx:bar',kind:'effect'}),style:Object.freeze({globalAlpha:.8,[p]:v})});
const OWNFX=[...SPARKS.slice(0,14),...['sig-hit-gold','sig-slash-gold'].map(k=>img(A+'r100/'+k+'.webp',[GOLD,[255,236,190]])),...['sig-hit-pale','sig-slash-pale'].map(k=>img(A+'r100/'+k+'.webp',[SILVER,[250,250,250]])),
 ...['r945/hwando-ink-sweep','r945/hwando-orchid-slash','r945/hwando-ink-vapor','r590/hwando-q-wind-blade','r590/hwando-a-draw-cut','r302/fx/hwando/hit','r349/hwando-arc'].map(k=>img(A+k+'.webp',[[40,42,48],[226,226,224]])),img(A+'r912/pj09b-fly.webp',[[90,200,255]]),bar('fill','fillStyle','#ffc648'),bar('stroke','strokeStyle','rgba(214,222,234,0.8)'),bar('fill','fillStyle','rgba(90,200,255,.5)')];
const OTHERS=['slayer','seoha','neon','michaela','lauren','hunter','gunner','persona'];
for(const [who,mine] of [['ego',{hero:'hwando',ego:true}],['hwando',{hero:'hwando'}]]){const nm=who==='ego'?'EGO':'환도',want=ORDERS.map(o=>world(o,mine).show(OWNFX));
 ok(`② 기준: 조종하는 ${nm} 의 이펙트는 여섯 차례가 같다`,agree(want),ORDERS.map((o,k)=>[nick(o),want[k].filter((v,i)=>!same(v,want[0][i])).length]));
 for(const main of OTHERS.filter(h=>who==='ego'||h!=='ego')){const got=ORDERS.flatMap(o=>['cmd','owner'].map(w=>{const W=world(o,{hero:main==='persona'?'lauren':main,placed:[who]});return [nick(o)+'/'+w,W.show(tag(OWNFX,who,w)),W.errs()];})),diff=got.map(([a,v])=>[a,v.filter((x,i)=>!same(x,want[0][i])).length,v.find((x,i)=>!same(x,want[0][i]))]);
  ok(`② 정상: ${main} 로 플레이 · 배치한 ${nm} 의 이펙트가 직접 조종할 때와 똑같은 그림·색이다`,diff.every(v=>v[1]===0)&&got.every(v=>v[2].every(e=>e===null)),diff[0]);}
 const F=cs=>cs.map(c=>({...c})),clean=(cs,opt)=>ORDERS.every(o=>{const v=world(o,opt).show(cs);return same(v,cs.map(look));});
 ok(`② 회귀: ${nm} 를 배치해도 조종 슬레이어의 이펙트(이름 없음)는 그대로`,clean(OWNFX,{hero:'slayer',placed:[who]}));
 ok(`② 회귀: ${nm} 를 배치해도 다른 배치 영웅의 이펙트는 그대로`,['neon','michaela','hunter','slayer','persona'].every(h=>clean(tag(OWNFX,h,'cmd'),{hero:'gunner',placed:[who,h]})));
 const foe=[['enemy',{enemy:true}],['적 탄',{ownerType:'enemy'}],['보스 장판',{id:'boss-field:1'}],['R98',{r98:true}]].map(([,o])=>img(A+'r100/sig-hit-red.webp',[[222,40,50]],{},{...o,r720Hero:who}));
 ok(`② 회귀: 적·보스 신호는 ${nm} 이름이 잘못 붙어 있어도 색을 안 바꾼다`,clean(foe,{hero:'slayer',placed:[who]}));
 const bodies=[['hero','r302/x'],['enemy','r54/x'],['prop','r80/x']].map(([k,p])=>({...img(A+p+'.webp',[[90,200,255]]),owner:Object.freeze({id:k+':1',kind:k,r720Hero:who})}));ok(`② 회귀: ${nm} 몸·몹·조형물 그림은 그대로`,clean(bodies,{hero:'slayer',placed:[who]}));
 ok(`② 경계: 맵 수묵화풍을 끄면 배치 ${nm} 의 색도 안 바꾼다`+(who==='ego'?'(언주 사본만)':''),ORDERS.every(o=>world(o,{hero:'slayer',placed:[who],ink:false}).show(tag(OWNFX,who,'cmd')).every(v=>v[1]==='none'||v[1]===null)));}
ok('② 회귀: EGO·환도가 어디에도 없으면 아무것도 바꾸지 않는다',ORDERS.every(o=>{const cs=OWNFX;return same(world(o,{hero:'neon',placed:['slayer','hunter']}).show(cs),cs.map(look));}));
{let er=null;for(const D of [undefined,{},{has(){throw Error('x');}}])try{const W=world(ORDERS[0],{hero:'slayer'});W.C.__STORYWORLD_HERO_DEFENSE_R720__=D;const v=W.show(OWNFX);if(!same(v,OWNFX.map(look)))er='바뀜';}catch(e){er=String(e);}ok('② 경계: 배치 규칙(R720)이 없거나 오류를 내도 이야기 모드는 그대로',er===null,er);}

// ── ③ EGO 의 타격 섬광(R1094) ──
//  한 번의 drawEffect('r101-air')가 여러 영웅의 섬광을 몰아 그린다. R720 은 섬광마다 그 영웅의 몸을 player 로 끼운다(여기서도 똑같이).
{const kit=({played='hwando',form=true,placed=[],store=null}={})=>{const C={console,JSON,Object,Array,Number,String,Math,Set,Map,Date,Error,isFinite,setInterval:()=>0,localStorage:{getItem:()=>store,setItem(){}},time:10};C.window=C;C.globalThis=C;
  const drawn=[],body=(hero,x,ego)=>({hero,x,y:0,hp:100,storyWER:{ready:{}},...(ego?{formEgo:true}:{})}),real=body(played,0,form),proto={drawImage(im){drawn.push([String(im.src).replace(A,''),this.filter,+this.globalAlpha.toFixed(3),C.player.hero+(C.player.formEgo?'*':'')]);},translate(){}},ctx=Object.assign(Object.create(proto),{filter:'none',globalAlpha:1,globalCompositeOperation:'source-over'});
  const bodies={};for(const h of placed)bodies[h]=body(h==='ego'?'hwando':h==='persona'?'lauren':h,6,h==='ego');
  Object.assign(C,{player:real,ctx,TILE:34,zoom:1,project:(x,y)=>({x:x*34,y:y*34}),readyImage:p=>({image:{src:A+p.replace('assets/',''),naturalWidth:64,width:64}}),__STORYWORLD_POST_HOOKS__:{register(){}},__STORYWORLD_HERO_DEFENSE_R720__:{has:h=>placed.includes(h)},__STORYWORLD_EGO_SOVEREIGN_R1046__:{formActive:()=>C.player.formEgo===true,inspect:()=>({rc151:false})}});
  const inside=(who,fn)=>{const b=who?bodies[who]:null,p=C.player;if(b)C.player=b;try{return fn();}finally{C.player=p;}};let seen=[];
  // 엔진·R101 자리: list = [[주인, 그림, 섞기, 자리]...]
  C.drawEffect=e=>{seen.push(C.ctx.drawImage===proto.drawImage);if(e.boom)throw Error('boom');if(e.type==='burst')return inside(e.r720Hero,()=>C.drawImage('assets/fx/burst-impact.png',0,0,9,9,{alpha:1,filter:e.sourceHero==='ego-r1094'?'':'grayscale(1)',blend:'screen'}));for(const [who,p,op='source-over',at=0] of e.list)inside(who,()=>{const o=C.ctx.globalCompositeOperation;C.ctx.globalCompositeOperation=op;C.ctx.translate(at,0);C.ctx.drawImage({src:A+p});C.ctx.globalCompositeOperation=o;});};
  C.drawImage=(p,x,y,w,h,opt)=>{drawn.push([p,opt.filter,+opt.alpha.toFixed(3),C.player.hero+(C.player.formEgo?'*':'')]);};
  vm.createContext(C);vm.runInContext(src(KIT),C,{filename:KIT});
  return {C,K:C.__STORYWORLD_EGO_KIT_R1094__,paint:e=>{drawn.length=0;seen=[];C.drawEffect(e);return drawn.slice();},plain:()=>seen.every(Boolean),clean:()=>!Object.prototype.hasOwnProperty.call(ctx,'drawImage')&&!Object.prototype.hasOwnProperty.call(ctx,'translate')&&ctx.filter==='none'&&ctx.globalAlpha===1&&C.player===real};};
 const HIT='r100/sig-hit-pale.webp',RED='r100/sig-hit-red.webp',ARC='r100/sig-slash-pale.webp',air=(...list)=>({type:'r101-air',list}),raw=p=>[p,'none',1],cut=v=>v.map(q=>q.slice(0,3)),SIG=kit().K.SIG_FILTER,SOFT=kit().K.SOFT_FILTER;
 {const W=kit({placed:['slayer','neon']}),v=cut(W.paint(air([null,HIT],['slayer',HIT],['neon',HIT],[null,HIT],['slayer',ARC,'lighter'],[null,ARC,'lighter'])));
  ok('③ 회귀: 조종하는 EGO 의 흰 별은 전처럼 붉은 시트·언주·알파 .65',same(v[0],[RED,SIG,.65])&&same(v[3],v[0]),v);ok('③ 정상: EGO 로 플레이해도 배치 슬레이어·네온의 흰 별은 그대로 흰 별이다',same(v[1],raw(HIT))&&same(v[2],raw(HIT)),v);
  ok('③ 정상: EGO 로 플레이해도 배치 슬레이어의 베기는 흐려지지 않는다(EGO 것만 .7)',same(v[4],raw(ARC))&&same(v[5],[ARC,SOFT,.7]),v);ok('③ 경계: 그린 뒤 그리기 함수·필터·투명도가 제자리로',W.clean());}
 for(const main of ['slayer','neon','michaela']){const W=kit({played:main,form:false,placed:['ego','hunter']}),v=cut(W.paint(air([null,HIT],['ego',HIT],['hunter',HIT],['ego',ARC,'lighter'],[null,ARC,'lighter'])));
  ok(`③ 정상: ${main} 로 플레이 · 배치한 EGO 의 흰 별도 붉은 시트·언주다`,same(v[1],[RED,SIG,.65])&&same(v[3],[ARC,SOFT,.7]),v);ok(`③ 회귀: 그때 조종 ${main}·배치 헌터의 별과 베기는 그대로`,same(v[0],raw(HIT))&&same(v[2],raw(HIT))&&same(v[4],raw(ARC))&&W.clean(),v);}
 {const ORCHID='r945/hwando-orchid-slash.webp',ink=(...list)=>({type:'r945-hwando-ink',list}),W=kit({played:'slayer',form:false,placed:['ego']}),v=cut(W.paint(ink(['ego',ORCHID,'source-over',6*34],['ego',ORCHID,'source-over',0])));
  ok('③ 정상: 배치한 EGO 의 난초 베기는 그 EGO 가까이에서만 옅다(조종 영웅과의 거리가 아님)',v[0][2]===.45&&v[1][2]===1,v);const Q=kit(),q=cut(Q.paint(ink([null,ORCHID,'source-over',0],[null,ORCHID,'source-over',6*34])));ok('③ 회귀: 조종하는 EGO 의 난초 베기는 전과 같다',q[0][2]===.45&&q[1][2]===1,q);}
 {const burst=(h,s)=>({type:'burst',sourceHero:s,...(h?{r720Hero:h}:{})}),E=kit().K.HIT_FILTER,W=kit({placed:['slayer']}),a=cut(W.paint(burst(null,'hwando')))[0],e=burst('slayer','slayer'),b=cut(W.paint(e))[0];
  ok('③ 회귀: 조종하는 EGO 의 터짐은 전처럼 주홍·먹빛',a[1]===E&&a[2]===.65,a);ok('③ 정상: EGO 로 플레이해도 배치 슬레이어의 터짐은 제 색이다',b[1]==='grayscale(1)'&&b[2]===1&&e.sourceHero==='slayer',b);
  const V=kit({played:'slayer',form:false,placed:['ego']}),c=burst('ego','hwando'),d=cut(V.paint(c))[0],m=cut(V.paint(burst(null,'slayer')))[0];ok('③ 정상: 배치한 EGO 의 터짐도 주홍·먹빛이고, 끝나면 원래 주인 이름으로 되돌아온다',d[1]===E&&d[2]===.65&&c.sourceHero==='hwando',[d,c]);ok('③ 회귀: 그때 조종 슬레이어의 터짐은 그대로',m[1]==='grayscale(1)'&&m[2]===1,m);}
 {const W=kit({played:'slayer',form:false,placed:['neon']}),v=cut(W.paint(air([null,HIT],['neon',HIT],['neon',ARC,'lighter'])));ok('③ 회귀: EGO 가 어디에도 없으면 그리기 함수를 바꿔 끼우지 않는다',v.every((q,i)=>same(q,raw(i<2?HIT:ARC)))&&W.plain()&&W.clean(),v);}
 {const W=kit({store:'{"on":false}',placed:['ego']}),v=cut(W.paint(air([null,HIT],['ego',HIT])));ok('③ 경계: 끄기 설정이면 조종·배치 모두 그대로',v.every(q=>same(q,raw(HIT)))&&W.plain(),v);}
 {const W=kit({placed:['slayer']});let er=null;try{W.C.drawEffect({type:'r101-air',boom:true,list:[]});}catch(e){er=e.message;}ok('③ 경계: 그리다 오류가 나도 그리기 함수를 되돌린다',er==='boom'&&W.clean(),er);const N=kit({played:'slayer',form:false});N.C.__STORYWORLD_HERO_DEFENSE_R720__=undefined;let e2=null;try{N.paint(air([null,HIT]));}catch(e){e2=String(e);}ok('③ 경계: 배치 규칙(R720)이 없어도 멈추지 않는다',e2===null&&N.plain(),e2);}}

// ── 연결 ──
{const m=JSON.parse(rd('runtime-manifest.json')).files,sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'runtime-text',f))).digest('hex');
 for(const f of [INK,POLISH,SPLIT,KIT])ok('연결: '+f+' 배포 사본·목록 해시 같음',src(f)===rd('runtime-text/'+f)&&m.find(r=>r.path===f)?.sha256===sha(f));
 ok('연결: CI 가 이 검사를 돌린다',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r1788/r1788-form-color-cpu-check.cjs'));}
console.log(bad?`R1788 form color: ${bad}/${n} FAILED`:`R1788 form color: ${n} PASSED`);process.exit(bad?1:0);
