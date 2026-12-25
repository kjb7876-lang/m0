// R2062 EGO W '월섬 회천': 십자가 교차점의 별(R348 flare·glow)이 3D EGO 의 두건과 얼굴 위에서 번쩍이고, 색도 환도 고유색(금 255,198,72)이던 것.
//  완료 조건 ① 3D EGO 가 보일 때 영웅 자리 별은 처음부터 끝까지 바닥 그림(groundAligned)으로 나가 몸 뒤에 보인다. 자리·크기·진하기는 그대로.
//   ② EGO 형상이면 환도 기술 셋(R348 W, R590 Q, R975 일섬)이 쓰는 은·금 붓과 별이 모두 EGO 고유색(언주·흰)으로 나온다.
//   분신 일곱의 별, 환도의 색, 2D EGO 의 앞뒤, 끈 상태는 예전 그대로다. (환도 별의 앞뒤는 R1614 에서 EGO 와 같게 바꿈)
//  진짜 파일 넷(R348·R1034·R1336·R1139)을 이어 돌린다. R2061_SRC=<폴더> 로 고치기 전 파일을 넣어 견준다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'../..'),OLD=process.env.R2061_SRC;
const src=f=>{const o=OLD&&path.join(OLD,f);return fs.readFileSync(o&&fs.existsSync(o)?o:path.join(R,'client-source',f),'utf8');};
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x).slice(0,360)));};
const fin=Number.isFinite,hue=([r,g,b])=>{const mx=Math.max(r,g,b),d=mx-Math.min(r,g,b);if(!d)return -1;const h=60*(mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4);return h<0?h+360:h;};
// 그리기 기록기: 그림마다 네 꼭짓점과 진하기를 남긴다
function recorder(){let m=[1,0,0,1,0,0],a=1;const st=[],c={commands:[],owner:{kind:'scene',id:'scene'},globalCompositeOperation:'source-over',filter:'none',
  save(){st.push([m.slice(),a,c.globalCompositeOperation]);},restore(){const s=st.pop();if(s)[m,a,c.globalCompositeOperation]=s;},get globalAlpha(){return a;},set globalAlpha(v){a=v;},scope(o,f){const p=c.owner;c.owner=o;try{f();}finally{c.owner=p;}},
  translate(x,y){m[4]+=m[0]*x+m[2]*y;m[5]+=m[1]*x+m[3]*y;},rotate(r){const k=Math.cos(r),s=Math.sin(r),[p,q,u,v]=m;m[0]=p*k+u*s;m[1]=q*k+v*s;m[2]=u*k-p*s;m[3]=v*k-q*s;},scale(x,y){m[0]*=x;m[1]*=x;m[2]*=y;m[3]*=y;},
  drawImage(image,sx,sy,sw,sh,x,y,w,h){const P=(u,v)=>[m[0]*u+m[2]*v+m[4],m[1]*u+m[3]*v+m[5]];c.commands.push({kind:'image',key:'i'+c.commands.length,order:c.commands.length,image,sourcePath:image.src,sourceRect:[sx,sy,sw,sh],owner:c.owner,points:[P(x,y),P(x+w,y),P(x+w,y+h),P(x,y+h)],style:{globalAlpha:a,filter:'none',globalCompositeOperation:c.globalCompositeOperation},spatialRole:null});}};return c;}
const HERO_ART={ego:'r1048:ego:walk',hwando:'https://x.test/m0/assets/r283/hwando/walk-e.webp'};
function world({who='ego',ready=true,on3d=true,fxOn=true}={}){
 const canvas=()=>{const cv={width:0,height:0,getContext:()=>({drawImage(im){cv.from=im;},getImageData:()=>({data:Uint8ClampedArray.from(cv.from.px)}),putImageData(d){cv.px=[...d.data];}})};return cv;};
 const box={console,URL,WeakSet,WeakMap,Set,Map,Math,Number,String,Array,Object,JSON,RegExp,Date,Infinity,NaN,Symbol,isNaN,decodeURIComponent,Promise,Uint8ClampedArray,document:{baseURI:'https://x.test/m0/',createElement:canvas},setInterval(){},setTimeout(){},time:10,TILE:32,zoom:1,zone:'z',
  localStorage:{getItem:k=>k==='storyworld.r1336.heroFx3d'&&!fxOn?'off':null,setItem(){}},player:{hero:'hwando',id:2,hp:100,x:60,y:66,attackCD:0,direction:'right',egoSovereignR1046:who==='ego'},HEROES:{hwando:{range:3}},room:{},target:null,effects:[],settings:{},
  actorHeight:()=>64,project:(x,y)=>({x:480+(x-y)*22,y:270+(x+y-126)*11}),readyImage:p=>({image:{src:p,naturalWidth:2048,naturalHeight:512}}),ensureImages:()=>Promise.resolve(),blocked:()=>false,clearLine:()=>true,liveEnemies:()=>[]};
 box.performance={now:()=>box.time*1000};box.window=box;box.ctx=recorder();vm.createContext(box);
 box.fx=()=>{};box.drawEffect=()=>{};box.drawHero=()=>{};box.tick=()=>{};box.basicAttack=()=>{};box.enterRegion=async()=>{};box.floatText=()=>{};
 // R106 그림 창고 흉내: 이름과 두 색을 주소에 적는 것까지 같게
 const made=new Map(),pic=(name,F)=>{const k=`r106fx:${name}:${F.a.join('.')}:${F.b.join('.')}`;if(!made.has(k))made.set(k,{src:k,naturalWidth:2,naturalHeight:1,px:[...F.a,255,...F.b,255]});return made.get(k);};
 const draw=(name,F,x,y,w,h,o={})=>{if(![x,y,w,h].every(fin)||!((o.alpha??1)>.004))return true;const c=box.ctx;c.save();c.translate(x,y);if(o.angle)c.rotate(o.angle);c.globalAlpha*=Math.min(1,o.alpha??1);c.globalCompositeOperation=o.blend||'lighter';const p=o.pivot||[.5,.5];c.drawImage(pic(name,F),0,0,2,1,-p[0]*w,-p[1]*h,w,h);c.restore();return true;};
 box.__STORYWORLD_FX_SPRITES_R106__={on:()=>true,warm(){},draw,along:(k,F,x0,y0,x1,y1,t,o={})=>draw(k,F,x0,y0,Math.hypot(x1-x0,y1-y0),t,{...o,angle:Math.atan2(y1-y0,x1-x0),pivot:[0,.5]}),addFilter(){}};
 box.__STORYWORLD_EGO_SOVEREIGN_R1046__={formActive:()=>who==='ego',inspect:()=>({rc151:false})};
 for(const f of ['hwando-w-cross-r348.js','hwando-ink-trace-r1034.js','ego-polish-r1139.js'])vm.runInContext(src(f),box);
 const scene={render(c){box.seen=(c||[]).slice();}};scene.render.__r1304=true;box.__STORYWORLD_PHASE1__={controller:{state:{three:{commands:scene}}}};
 box.__STORYWORLD_HWANDO3D_R1302__={on:()=>on3d,inspect:()=>({ready,hero:who})};vm.runInContext(src('hero-fx-3d-r1336.js'),box);
 box.frame=dt=>{box.time+=dt;box.tick(dt);const c=box.ctx=recorder(),p=box.player,q=box.project(p.x,p.y);
  c.commands.push({kind:'image',key:'body',order:0,sourcePath:HERO_ART[who],mutable:true,image:{},owner:{kind:'hero',id:'hero:2',x:p.x,y:p.y},points:[[q.x-16,q.y-64],[q.x+16,q.y-64],[q.x+16,q.y],[q.x-16,q.y]],style:{globalAlpha:1},spatialRole:null});
  for(const e of box.effects.slice())box.drawEffect(e);const raw=c.commands.map(k=>JSON.stringify([k.points,k.style.globalAlpha]));box.__STORYWORLD_EGO_POLISH_R1139__.process(c.commands);scene.render(c.commands);
  return{raw,star:box.seen.filter(k=>/r106fx:(?:flare|glow):/.test(k.sourcePath)&&k.style.globalAlpha>.01),all:box.seen};};
 box.cast=(id='w1')=>box.fx('storySourceSkill',box.player.x,box.player.y,{storyWER:true,sourceHero:'hwando',sourceSlot:'w',stage:'release',castId:id});return box;}
const flat=k=>k.owner?.groundAligned===true,mid=k=>[(k.points[0][0]+k.points[2][0])/2,(k.points[0][1]+k.points[2][1])/2];
function run(opt={},{move=null,fps=60}={}){const w=world(opt),at=w.project(60,66),C=w.__STORYWORLD_HWANDO_W_CROSS_R348__.config,cross=at.y-64*.3-C.ringCell*32*.97*(1-2*.3385),rows=[];/* cross: 영웅 십자가의 교차점 높이. 같은 세로줄에 선 분신의 번짐(0.2초부터)과 가르려고 가로·세로를 다 본다 */for(let i=0;i<4;i++)w.frame(1/fps);w.cast();
 for(let t=0;t<1.6;t+=1/fps){if(move)move(w,t);const f=w.frame(1/fps),own=k=>Math.abs(mid(k)[0]-at.x)<4&&Math.abs(mid(k)[1]-cross)<4&&t<.6;rows.push({t:+t.toFixed(3),main:f.star.filter(own),rest:f.star.filter(k=>!own(k)),f});}return{w,rows};}
const tell=r=>{const M=r.rows.filter(x=>x.main.length);return{별장면:M.length,처음:M[0]?.t,끝:M.at(-1)?.t,뒤로간장면:M.filter(x=>x.main.every(flat)).length};};
// ① 자리
for(const fps of [60,30,144]){const r=run({},{fps}),M=r.rows.filter(x=>x.main.length);
 ok(M.length>.2*fps&&M.some(x=>x.main.some(k=>/flare/.test(k.sourcePath)))&&M.some(x=>x.main.some(k=>/glow/.test(k.sourcePath))),`(재는 틀) ${fps}fps EGO W: 영웅 자리에 별과 번짐이 나옴`,tell(r));
 ok(M.length&&M.every(x=>x.main.every(flat)),`${fps}fps EGO W: 영웅 자리 별은 처음부터 끝까지 몸 뒤`,tell(r));}
{const r=run();ok(r.rows.every(x=>x.main.every(k=>x.f.raw.includes(JSON.stringify([k.points,k.style.globalAlpha])))),'화면 자리·크기·진하기는 그대로');
 const C=r.rows.filter(x=>x.rest.length);ok(C.length>5&&C.every(x=>x.rest.every(k=>!flat(k))),'분신 일곱의 별은 예전처럼 앞에 그림',{장면:C.length,최대:Math.max(0,...C.map(x=>x.rest.length))});
 ok(r.rows.every(x=>x.f.all.filter(k=>k.key==='body').every(k=>!flat(k))),'영웅 몸 그림은 건드리지 않음');}
{const r=run({},{move:(w,t)=>{if(t>.1){w.player.x=60+(t-.1)*6;w.player.y=66-(t-.1)*3;}}}),M=r.rows.filter(x=>x.main.length);ok(M.length>10&&M.every(x=>x.main.every(flat)),'경계: 시전하고 바로 걸어 나가도 별이 앞뒤로 튀지 않음',tell(r));}
{const r=run({who:'hwando'}),M=r.rows.filter(x=>x.main.length);ok(M.length>10&&M.every(x=>x.main.every(flat)),'환도 W 의 별도 몸 뒤에(R1614 에서 바꿈. 그 전에는 예전 그대로 앞이었다)',tell(r));}
for(const [nm,opt] of [['3D 를 끈 EGO(2D)는 앞뒤가 예전 그대로',{on3d:false}],['3D 몸이 아직 안 뜬 EGO 는 앞뒤가 예전 그대로',{ready:false}],['R1336 을 끄면 앞뒤가 예전 그대로',{fxOn:false}]]){const r=run(opt),M=r.rows.filter(x=>x.main.length);ok(M.length>10&&M.every(x=>x.main.every(k=>!flat(k))),'회귀: '+nm,tell(r));}
// ② 색
const px=k=>{const p=k.image.px;return p?[p.slice(0,3),p.slice(4,7)]:null;},RED=c=>{const h=hue(c);return h>=0&&(h<=22||h>=345);},WARM=c=>Math.max(...c)-Math.min(...c)<=60&&c[0]>=c[2]&&Math.min(...c)>=170;
{const r=run(),S=r.rows.flatMap(x=>[...x.main,...x.rest]),fl=S.filter(k=>/flare/.test(k.sourcePath)),gl=S.filter(k=>/glow/.test(k.sourcePath));
 ok(fl.length>10&&fl.every(k=>px(k)&&RED(px(k)[0])),'EGO W 의 별은 환도 금빛이 아니라 언주',fl[0]&&{그림:fl[0].sourcePath,색:px(fl[0])});
 ok(gl.length>10&&gl.every(k=>px(k)&&px(k).every(WARM)),'EGO W 의 번짐은 푸른 은빛이 아니라 따뜻한 흰색',gl[0]&&{그림:gl[0].sourcePath,색:px(gl[0])});}
{const r=run({who:'hwando'}),S=r.rows.flatMap(x=>[...x.main,...x.rest]);ok(S.length>10&&S.every(k=>/^r106fx:/.test(k.sourcePath)),'회귀: 환도 W 의 색은 그대로 은·금',[...new Set(S.map(k=>k.sourcePath))]);}
{const A=world().__STORYWORLD_EGO_POLISH_R1139__,miss=[];let cnt=0;for(const f of ['hwando-w-cross-r348.js','hwando-chain-r590.js','hwando-ilseom-r975.js'])for(const m of src(f).matchAll(/(PAL|GOLD)=Object\.freeze\(\{a:Object\.freeze\(\[([\d,]+)\]\),b:Object\.freeze\(\[([\d,]+)\]\)\}\)/g)){cnt++;for(const k of ['slashline','iai-cut','flare','glow','cross'])if(!A.isHwandoFx(`r106fx:${k}:${m[2].replace(/,/g,'.')}:${m[3].replace(/,/g,'.')}`))miss.push(f+' '+m[1]+' '+k);}
 ok(cnt===6&&!miss.length,'환도 기술 셋의 은·금 붓 여섯 벌이 모두 EGO 색으로 바뀔 대상',{벌:cnt,빠진것:miss.slice(0,4)});
 ok(!['r106fx:flare:255.120.40:255.220.160','r106fx:glow:244.248.255:255.255.255','r106fx:smoke:118.100.82:176.158.128','assets/r100/sig-aura-red.webp','r106fx:flare:255.198.72:255.232.1700','r1139:ego:r106fx:flare:255.198.72:255.232.170',null,undefined].some(A.isHwandoFx),'경계: 다른 영웅·몹 색, 비슷한 주소, 이미 바꾼 것, 빈 값은 건드리지 않음');}
{const w=world();let e=null;try{w.cast();for(let i=0;i<10;i++)w.frame(1/60);w.player.x=NaN;w.frame(1/60);const s=w.__STORYWORLD_PHASE1__.controller.state.three.commands;s.render([null,{},{kind:'image',owner:null,r1034Main:true}]);}catch(x){e=String(x);}ok(!e&&w.__STORYWORLD_HWANDO_W_CROSS_R348__.inspect().stats.errors===0&&w.__STORYWORLD_HERO_FX3D_R1336__.inspect().errors===0,'경계: 자리 값이나 명령이 이상해도 멈추지 않음',e||w.__STORYWORLD_HWANDO_W_CROSS_R348__.inspect().lastError);}
console.log(JSON.stringify({n,fail:bad}));process.exitCode=bad?1:0;
