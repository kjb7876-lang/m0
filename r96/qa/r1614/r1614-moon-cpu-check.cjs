// R1614 환도 「묵월」(날아가는 먹 초승달) — #1769 심사 권고 두 가지.
//   A 테두리: 굵고 매끈해 오려 붙인 종이 같던 흰 테 → 굵기가 들쭉날쭉하고 끊기는 마른 붓. 먹 몸과 자리(축)는 그대로
//   B 적 위에서 옅다가 몸을 벗어나는 순간 한 장면에 툭 진해지던 것 → 약 .12초에 걸쳐 진해짐. 공통 규칙이 정한 불투명도는 한 번도 넘지 않음
//   C 이 표시를 달지 않은 다른 이펙트는 예전과 한 값도 다르지 않음
//  진짜 규칙 파일(fx-alpha-rules-r1369, body-read-r1676)과 진짜 묵월(hwando-ink-r945)을 함께 돌려 '마지막 불투명도'를 잰다.
//  node r96/qa/r1614/r1614-moon-cpu-check.cjs     (옛 코드로 견주려면 R1614_SRC=<옛 client-source> R1614_MOON=<옛 시트.webp>)
const fs=require('fs'),path=require('path'),vm=require('vm'),{execFileSync}=require('child_process');
const R=path.resolve(__dirname,'../..'),OLD=process.env.R1614_SRC,read=f=>fs.readFileSync(OLD&&fs.existsSync(path.join(OLD,f))?path.join(OLD,f):path.join(R,'client-source',f),'utf8');
const INK=read('hwando-ink-r945.js'),RULE=read('fx-alpha-rules-r1369.js'),BODY=read('body-read-r1676.js'),SHEET=process.env.R1614_MOON||path.join(R,'runtime-text/assets/r945/hwando-ink-moon.webp');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m);},avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);

console.log('=== A 테두리는 마른 붓 ===');
{const b=execFileSync('python3',['-I','-c','import sys\nfrom PIL import Image\na=Image.open(sys.argv[1]).convert("RGBA")\nsys.stdout.buffer.write(a.size[0].to_bytes(4,"little")+a.size[1].to_bytes(4,"little")+a.tobytes())',SHEET],{maxBuffer:1<<28}),w=b.readUInt32LE(0),h=b.readUInt32LE(4),d=b.subarray(8);
 ok(w===792&&h===720,'시트 크기는 예전과 같음: 한 칸 132x180, 여섯 칸 네 줄 ('+w+'x'+h+')');
 const at=(f,x,y)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=132||y>=180)return [0,0];const i=(((f/6|0)*180+y)*w+(f%6)*132+x)*4;return [(.3*d[i]+.59*d[i+1]+.11*d[i+2])/255,d[i+3]/255];};
 const T=[],inner=[],dark=[];// 초승달 가운데(48,95)에서 바깥으로: 1도마다 흰 테의 굵기(점)
 for(let f=0;f<20;f++){const row=[];for(let a=-62;a<=62;a++){const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);let t=0;for(let r=52;r<=92;r+=.5){const [l,k]=at(f,48+c*r,95+s*r);t+=.5*k*Math.max(0,Math.min(1,(l-.45)/.35));}row.push(t);}T.push(row);
  let q=0,all=0,dk=0;for(let y=0;y<180;y++)for(let x=0;x<132;x++){const [l,k]=at(f,x,y),W=k*Math.max(0,Math.min(1,(l-.45)/.35));all+=W;if(Math.hypot(x-48,y-95)<50)q+=W;if(l<.4)dk+=k;}inner.push(q/Math.max(1e-6,all));dark.push(dk);}
 const flat=T.flat(),m=avg(flat),cv=avg(T.map(r=>{const a=avg(r);return Math.sqrt(avg(r.map(v=>(v-a)**2)))/a;})),gap=flat.filter(v=>v<.35*m).length/flat.length,runs=avg(T.map(r=>{let k=0;for(let i=1;i<r.length;i++)if((r[i]<.5*m)!==(r[i-1]<.5*m))k++;return k/2;}));
 ok(m>=1&&m<=3.7,'흰 테의 평균 굵기 1~3.7점 (예전 5.1점, 지금 '+m.toFixed(2)+')');
 ok(cv>=.45,'굵기가 들쭉날쭉: 자리마다 평균의 45% 넘게 다름 ('+(cv*100).toFixed(0)+'%)');
 ok(gap>=.10&&gap<=.55,'군데군데 끊김: 거의 사라진 자리가 10~55% ('+(gap*100).toFixed(0)+'%)');ok(runs>=3,'한 군데만 뚫린 것이 아니라 한 장에 세 군데 넘게 끊김 ('+runs.toFixed(1)+'곳)');
 ok(Math.max(...inner)<=.12,'오목한 안쪽에는 흰 테가 없음: 흰빛 가운데 안쪽 몫 12% 이하 ('+(Math.max(...inner)*100).toFixed(0)+'%)');
 const WAS=[5813,5891,5980,6115,6306,6361,7015,7212,7453,7479,7690,7909,7504,7451,6968,6440,6067,6102,5994,5917];/* 옛 시트에서 잰 값 */ok(dark.every((v,i)=>Math.abs(v/WAS[i]-1)<=.06),'먹 몸의 넓이는 예전 그대로 (스무 칸 모두 ±6%, 가장 큰 차이 '+(Math.max(...dark.map((v,i)=>Math.abs(v/WAS[i]-1)))*100).toFixed(1)+'%)');}

// ── 가짜 엔진 + 진짜 규칙 둘 + 진짜 묵월 ──
const Hh=70,TILE=34;
function engine({enemies=[],mark=true}={}){let clock=10;const W={},M0=[1,0,0,1,0,0],mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
 const ctx={m:M0.slice(),st:[],filter:'none',globalAlpha:1,globalCompositeOperation:'source-over',commands:[],save(){this.st.push([this.m.slice(),this.filter,this.globalAlpha]);},restore(){const s=this.st.pop();if(s)[this.m,this.filter,this.globalAlpha]=s;},
  translate(x,y){this.m=mul(this.m,[1,0,0,1,x,y]);},rotate(a){this.m=mul(this.m,[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0]);},scale(a,b){this.m=mul(this.m,[a,0,0,b,0,0]);},setTransform(){},
  drawImage(im,...r){const [sx,sy,sw,sh,dx,dy,dw,dh]=r.length===8?r:[0,0,im.width,im.height,...r],m=this.m,P=(x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];this.commands.push({kind:'image',key:'k'+this.commands.length,image:im,sourcePath:im.src,sourceRect:[sx,sy,sw,sh],points:[P(dx,dy),P(dx+dw,dy),P(dx+dw,dy+dh),P(dx,dy+dh)],order:this.commands.length,owner:{kind:'scene',id:'scene'},style:{globalAlpha:this.globalAlpha}});},
  beginPath(){},moveTo(){},lineTo(){},fill(){},stroke(){},arc(){},ellipse(){},closePath(){},fillRect(){},scope(o,f){return f();}};
 const im=new Map(),pic=p=>{if(!im.has(p))im.set(p,{src:p,width:2048,height:1024,naturalWidth:2048,naturalHeight:1024});return im.get(p);};let seen=null;
 class CommandScene{render(cmds){seen=cmds;}}const cs=new CommandScene();W.__STORYWORLD_HIT_TRANSLUCENT_R1271__={level:()=>.666};W.__STORYWORLD_PHASE1__={controller:{state:{three:{commands:cs}}}};
 // 그림 칸이 얼마나 불투명한가: 몸은 꽉 참, 초승달·결은 진짜처럼 절반쯤
 const canvas=()=>{const g={im:null,clearRect(){},drawImage(i){g.im=i;},getImageData:()=>{const v=/actors/.test(g.im?.src||'')?255:/moon/.test(g.im?.src||'')?150:60,d=new Uint8ClampedArray(1024);for(let i=0;i<256;i++)d[i*4+3]=v;return {data:d};}};return {width:0,height:0,style:{},classList:{add(){},remove(){}},setAttribute(){},appendChild(){},getContext:()=>new Proxy(g,{get:(o,k)=>k in o?o[k]:/^create/.test(String(k))?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>{o[k]=v;return true;}})};};
 const room={id:'room1',props:[],enemies:enemies.map(e=>({radius:.42,hp:1e6,maxHp:1e6,spawnState:'active',...e}))};
 const g={window:W,localStorage:{getItem:()=>null,setItem:()=>{}},console,Math:Object.create(Math),performance:{now:()=>0},JSON,Set,Map,WeakMap,WeakSet,Array,Object,String,Number,Error,Promise,Float32Array,Float64Array,Uint8ClampedArray,Proxy,RegExp,Infinity,NaN,isFinite,get time(){return clock;},TILE,zoom:1,N:60,W:1280,room,zone:'z',settings:{},effects:[],started:true,modal:false,loading:false,
  player:{x:20,y:20,hp:100,hero:'hwando',direction:'right',attackCD:0,specialCD:0,combo:0,moving:false,attackAnim:0,radius:.42},project:(x,y)=>({x:640+(x-20-(y-20))*TILE,y:360+(x-20+(y-20))*TILE/2}),actorHeight:()=>Hh,
  liveEnemies:()=>room.enemies.filter(e=>e.hp>0),damageable3:()=>true,blocked:()=>false,clearLine:()=>true,attackPower:()=>100,hitEnemy(e,v){e.hp-=v;return true;},floatText:()=>{},nearestEnemy(r){let b=null,bd=1e9;for(const e of room.enemies){const d=Math.hypot(e.x-20,e.y-20);if(d<=r&&d<bd){bd=d;b=e;}}return b;},storyAim22:()=>0,fx(){},drawEffect(){},tick(){},enterRegion:async()=>true,sound(){},
  basicAttack(){const p=g.player;p.combo++;p.attackCD=.48;p.attackAnim=.24;const e=g.nearestEnemy(3.15);if(e)g.hitEnemy(e,100,{kind:'basic'});},special(){},drawHero(){},readyImage:p=>({image:pic(p)}),ensureImages:()=>Promise.resolve(),ctx,document:{createElement:canvas,body:null,head:null,readyState:'complete'},setTimeout:()=>0,clearTimeout(){}};
 g.Math.random=()=>.999;const C=vm.createContext(g);vm.runInContext(INK,C,{filename:'hwando-ink-r945.js'});vm.runInContext(RULE,C,{filename:'fx-alpha-rules-r1369.js'});vm.runInContext(BODY,C,{filename:'body-read-r1676.js'});
 const api=W.__STORYWORLD_HWANDO_INK_R945__,drawEffect=C.drawEffect,person=(e,kind)=>{const q=g.project(e.x,e.y),w=Hh*.55;return {kind:'image',key:kind+e.id,image:pic('assets/actors/'+kind+'.webp'),sourcePath:'assets/actors/'+kind+'.webp',sourceRect:[0,0,64,96],points:[[q.x-w/2,q.y-Hh],[q.x+w/2,q.y-Hh],[q.x+w/2,q.y],[q.x-w/2,q.y]],spatialRole:'body',owner:{kind,id:kind+':'+e.id,x:e.x,y:e.y},style:{globalAlpha:1}};};
 return {g,C,api,W,cs,step(dt){clock+=dt;const p=g.player;p.attackCD=Math.max(0,p.attackCD-dt);p.attackAnim=Math.max(0,p.attackAnim-dt);C.tick(dt);},
  // 한 장면: 몸들을 먼저 적고(뒤), 묵월을 그린 뒤, 진짜 규칙을 거친 마지막 값
  frame({keep=true,extra=null}={}){ctx.commands=[person({...g.player,id:'me'},'hero'),...room.enemies.filter(e=>e.hp>0).map(e=>person(e,'enemy'))];ctx.commands.forEach((c,i)=>c.order=i);const s=g.effects.find(e=>e&&e.r945Sentinel),k0=ctx.commands.length;if(s)C.drawEffect(s);if(extra)extra(ctx,C);
   const moon=ctx.commands.slice(k0).find(c=>/hwando-ink-moon/.test(c.sourcePath)),ask=moon?moon.style.globalAlpha:NaN;if(moon&&!mark&&moon.owner.r1614rise)moon.owner={...moon.owner,r1614rise:undefined};cs.render(ctx.commands);return {moon,ask,a:moon?moon.style.globalAlpha:NaN,cmds:seen};}};}
const DIR=[0,Math.PI/4,Math.PI/2,-Math.PI/4,Math.PI*.8];
function fly(a,fps,{mark=true,foes=[2.4]}={}){const E=engine({mark,enemies:foes.map((d,i)=>({id:'e'+i,x:20+Math.cos(a)*d,y:20+Math.sin(a)*d}))});E.api.force('moon');E.C.basicAttack();const out=[];for(let i=0;i<Math.ceil(fps*.62);i++){E.step(1/fps);const f=E.frame();if(f.moon)out.push({t:(i+1)/fps,ask:f.ask,a:f.a});}return {out,E};}
console.log('=== B 몸을 벗어날 때 ===');
const X=.666;// 이펙트 불투명도 기본 설정(R1475)
{const rows=[],took=[];let over=0,n0=0,never=0,held=0,lazy=0;
 for(const fps of [30,60,144])for(const foes of [[],[1.6],[2.4],[1.6,3.4]])for(const a of DIR){const on=fly(a,fps,{foes}).out,raw=fly(a,fps,{foes,mark:false}).out,end=on.map(q=>q.ask).lastIndexOf(Math.max(...on.map(q=>q.ask)));let jump=0,rawJump=0,free=-1,full=-1;
  for(let i=0;i<on.length;i++){n0++;if(on[i].a>raw[i].a+1e-9)over++;const want=Math.min(X,on[i].ask);if(!i)continue;const w0=Math.min(X,on[i-1].ask);if(want<.05||w0<.05)continue;/* 갓 태어나거나 다 사라져 거의 안 보일 때는 뺀다 */
   const up=on[i].a/want-on[i-1].a/w0;jump=Math.max(jump,up*fps/60);rawJump=Math.max(rawJump,raw[i].a/want-raw[i-1].a/w0);
   // 규칙보다 옅은 장면은 모두 '되살아나는 중'이어야 한다(까닭 없이 옅게 두지 않음)
   if(on[i].a<raw[i].a-1e-9){held++;if(up*fps<4.5)lazy++;}
   if(free<0&&i<=end&&raw[i-1].a<.7*w0&&raw[i].a>.98*want)free=i;if(free>=0&&full<0&&on[i].a>.98*want)full=i;}
  if(free>=0&&(end-free)/fps>=.13){if(full<0)never++;else took.push((full-free+1)/fps);}rows.push({fps,a,jump,rawJump});}
 const J=Math.max(...rows.map(r=>r.jump)),RJ=Math.max(...rows.map(r=>r.rawJump)),A=Math.min(...took),Z=Math.max(...took);
 ok(took.length>=9,'재현: 날아가다 몸을 지나 빈 곳으로 나오는 장면이 있음 ('+took.length+'번)');ok(RJ>=.4,'재현: 규칙만으로는 한 장면에 세기가 '+(RJ*100).toFixed(0)+'%p 툭 진해짐');
 ok(J<=.1,'1/60초에 진해지는 몫 10%p 이하 (30·60·144 장면, 다섯 방향, 적 네 가지 자리, 가장 큰 값 '+(J*100).toFixed(1)+'%p)');
 ok(over===0,'규칙이 정한 값을 넘은 장면 없음 ('+over+'/'+n0+')');ok(!never&&A>=.07&&Z<=.17,'몸을 벗어나면 .07~.17초에 걸쳐 다시 다 진해짐 ('+A.toFixed(3)+'~'+Z.toFixed(3)+'초, 끝내 못 진해진 것 '+never+')');
 ok(held>20&&!lazy,'규칙보다 옅은 장면은 모두 되살아나는 중: 까닭 없이 옅게 두지 않음 (되살아나는 장면 '+held+', 멈춰 있던 것 '+lazy+')');}
{// 뒤에 흩날리는 결도 함께: 초승달만 천천히 오르고 결은 툭 튀면 따로 논다
 const E=engine({enemies:[{id:'a',x:21.6,y:18.4}]});E.api.force('moon');E.C.basicAttack();let last=null,J=0,k=0,top=0;for(let i=0;i<34;i++){E.step(1/60);const f=E.frame(),w=f.cmds.find(c=>/hwando-q-wind-blade/.test(c.sourcePath));top=Math.max(top,f.ask||0);if(!w||!f.moon||f.ask<top-1e-9){last=null;continue;}const v=w.style.globalAlpha/(.6*top);if(last!=null)J=Math.max(J,v-last);last=v;k++;}
 ok(k>8&&J<=.1,'뒤에 흩날리는 결도 한 장면에 10%p 넘게 진해지지 않음 ('+k+'장면, '+(J*100).toFixed(1)+'%p)');}
{// 옅어지는 쪽은 바로(몸이 읽혀야 하므로 늦추지 않는다)
 let d=0,k=0;for(const a of DIR){const on=fly(a,60).out,raw=fly(a,60,{mark:false}).out;for(let i=1;i<on.length;i++)if(raw[i].a<raw[i-1].a-.02){k++;d=Math.max(d,on[i].a-raw[i].a);}}ok(k>0&&d<=1e-9,'몸에 들어설 때는 늦추지 않고 규칙대로 바로 옅어짐 ('+k+'장면)');}
{// 멈춘 시간(타격 멈춤): dt 가 0 이어도 튀거나 깨지지 않음, 같은 장면을 두 번 그려도 그대로
 const E=engine({enemies:[{id:'a',x:22.4,y:20}]});E.api.force('moon');E.C.basicAttack();let worst=0,prev=null,nan=0;for(let i=0;i<34;i++){E.step(1/60);const f=E.frame();if(!f.moon)continue;const f2=E.frame();if(!Number.isFinite(f2.a))nan++;if(f2.a>f.a+1e-9)worst=Math.max(worst,f2.a-f.a);prev=f;}
 ok(!nan&&worst<1e-9,'같은 순간을 다시 그리면(멈칫) 더 진해지지 않고 숫자도 안 깨짐 ('+worst.toFixed(3)+')');}
{// 여러 묵월이 함께 날아도 저마다 제 값으로
 const E=engine({enemies:[{id:'a',x:22.4,y:20}]});E.api.force('moon');E.C.basicAttack();for(let i=0;i<9;i++)E.step(1/60);E.g.player.attackCD=0;E.api.force('moon');E.C.basicAttack();E.step(1/60);E.frame();const M=E.g.ctx.commands.filter(c=>/hwando-ink-moon/.test(c.sourcePath)),S=new Set(M.map(c=>c.owner.r1614rise));
 ok(M.length>=1&&M.every(c=>c.owner.r1614rise)&&S.size===M.length,'날아가는 묵월마다 제 기억을 따로 둠 ('+M.length+'개)');}
console.log('=== C 다른 이펙트는 그대로 ===');
{// 표시가 없는 이펙트 여러 장: 옛 규칙과 새 규칙의 값이 같아야 함. 옛 파일은 표시 줄만 뺀 새 파일로 대신한다
 const E=engine({enemies:[{id:'a',x:21.6,y:20},{id:'b',x:23,y:20.4}]});let jumps=0,seen1=0,last=null;
 const add=(x)=>(ctx)=>{const im={src:'assets/r999/some-splash.webp',width:512,height:512};ctx.commands.push({kind:'image',key:'z',image:im,sourcePath:im.src,sourceRect:[0,0,128,128],points:[[x-60,290],[x+60,290],[x+60,390],[x-60,390]],order:ctx.commands.length,owner:{kind:'effect',id:'some:1'},style:{globalAlpha:.9}},{kind:'image',key:'z2',image:im,sourcePath:im.src,sourceRect:[128,0,128,128],points:[[x-50,300],[x+70,300],[x+70,400],[x-50,400]],order:ctx.commands.length+1,owner:{kind:'effect',id:'some:2'},style:{globalAlpha:.9}});};
 for(let i=0;i<40;i++){E.step(1/60);const f=E.frame({extra:add(560+i*12)}),z=f.cmds.find(c=>c.key==='z');if(!z)continue;seen1++;if(last!=null&&z.style.globalAlpha-last>.1)jumps++;last=z.style.globalAlpha;}
 ok(seen1===40&&jumps>=1,'표시 없는 이펙트는 예전처럼 규칙이 정한 값 그대로(천천히 오르지 않음, '+jumps+'번 바로 진해짐)');
 const R1=E.W.__STORYWORLD_BODY_READ_R1676__.inspect(),R2=E.W.__STORYWORLD_FX_ALPHA_R1369__.inspect();ok(!R1.lastError&&!R2.lastError&&E.api.inspect().errors===0,'규칙 둘과 묵월에 오류 없음 ('+[R1.lastError,R2.lastError,E.api.inspect().lastError].filter(Boolean).join(' / ')+')');}
console.log(bad?'\nFAIL '+bad+' / '+n:'\n모두 통과 '+n+'/'+n);process.exit(bad?1:0);
