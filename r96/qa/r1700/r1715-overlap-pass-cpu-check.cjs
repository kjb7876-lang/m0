/* R1715 이펙트 겹침 다듬기(R1369 → R1556 → R1676) — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
 *  ① 무작위 싸움을 옛 계산(fixtures/overlap-reference)과 지금 계산에 똑같이 넣으면 명령이 끝자리까지 같다. 그림을 재는 차례와 셈 기록도 같다.
 *  ② 이미 본 이름표는 다시 글자로 가려 보지 않고, 이미 잰 그림의 열쇠를 글자로 잇지 않으며, 장면마다 숫자 배열을 새로 만들지 않는다.
 *  ③ 이름이 끝없이 늘어도 기억이 넘치지 않고 답이 옛것과 같다. */
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),OLD=f=>fs.readFileSync(path.join(__dirname,'fixtures','overlap-reference',f),'utf8');
const rows=[],ok=(n,p,d)=>{rows.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+String(JSON.stringify(d)).slice(0,400)));};
const FILES=['body-read-r1676.js','fx-whiteout-r1556.js','fx-alpha-rules-r1369.js'];

// ── 등록 ──
const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
for(const f of FILES){const b=fs.readFileSync(path.join(R,'runtime-text',f));ok(f+' 배포 사본·목록 해시가 원본과 같다',b.toString('utf8')===C(f)&&man.get(f)===crypto.createHash('sha256').update(b).digest('hex')&&!b.includes(13));}
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1700/r1715-overlap-pass-cpu-check.cjs'));

// ── 씨앗 있는 무작위 ──
function dice(seed){let s=seed>>>0;const next=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 return{next,int:n=>Math.floor(next()*n),pick:a=>a[Math.floor(next()*a.length)],chance:p=>next()<p,range:(a,b)=>a+(b-a)*next()};}

// ── 가짜 화면 ──
// 그림마다 고른 결이 있고, 칸(sourceRect)에 따라 달라진다. 무엇을 어떤 차례로 쟀는지 적는다.
const COUNTED=['test','join','flat','map','lower','floats','mapset'];
// 명령의 배열은 이 파일에서, 셈은 가짜 화면 안에서 만들어지므로 두 쪽의 배열 함수를 모두 센다
const COUNT_ARRAYS=`(c=>{for(const k of ['join','flat','map']){const b=Array.prototype[k];Array.prototype[k]=function(...a){c[k]++;return b.apply(this,a);};}})`;let outside=null;
const counting=(c,run)=>{const keep=['join','flat','map'].map(k=>[k,Array.prototype[k]]);outside||=eval(COUNT_ARRAYS);outside(c);try{run();}finally{for(const[k,f]of keep)Array.prototype[k]=f;}};
function world(read){const log=[],count=Object.fromEntries(COUNTED.map(k=>[k,0]));
 const canvas=()=>{let last=null;const g={clearRect(){last=null;},drawImage(im,...a){last=[im,a];log.push(im.name+'|'+a.join(','));},getImageData(x,y,w,h){const d=new Uint8ClampedArray(w*h*4),[im,a]=last,seed=im.seed+a[0]*3+a[1]*7+a[2];
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i+.5)/w-.5,v=(j+.5)/h-.5,k=(j*w+i)*4,edge=Math.min(1,Math.max(0,1.6-Math.hypot(u,v)*(1.6+seed%5*.5))),wave=.8+.2*Math.sin(seed+u*9+v*(5+seed%7));d[k]=255*wave;d[k+1]=(seed*37)%256;d[k+2]=200*edge;d[k+3]=255*edge*wave;}
   return{data:d};}};return{width:0,height:0,getContext:()=>g};};
 const store=new Map();const w={console,log,count,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},document:{readyState:'complete',createElement:canvas},time:0,W:1280,
  player:{x:0,y:0,hp:100,radius:.42},room:{enemies:[]},performance:{now:()=>0},project:(x,y)=>({x:640+(x-y)*40,y:360+(x+y)*20}),actorHeight:()=>90,addEventListener(){}};
 w.window=w;vm.createContext(w);
 vm.runInContext(`(()=>{const c=count,on=(o,k,n)=>{const b=o[k];o[k]=function(...a){c[n]++;return b.apply(this,a);};};
  on(RegExp.prototype,'test','test');on(String.prototype,'toLowerCase','lower');on(Map.prototype,'set','mapset');
  ${COUNT_ARRAYS}(c);
  for(const K of ['Float32Array','Float64Array'])globalThis[K]=new Proxy(globalThis[K],{construct(T,a){c.floats++;return new T(...a);}});})()`,w);
 vm.runInContext('class Scene{render(cmds){this.last=cmds;return cmds.length;}}window.__STORYWORLD_PHASE1__={controller:{state:{three:{commands:new Scene()}}}};window.__STORYWORLD_PHASE1__.controller.state.three.commands.projection={width:1280};',w);
 for(const f of FILES)vm.runInContext(read(f),w);
 w.scene=w.__STORYWORLD_PHASE1__.controller.state.three.commands;w.frame=cmds=>vm.runInContext('(c=>scene.render(c))',w)(cmds);return w;}

// ── 무작위 싸움: 이름·길·종류는 실제 게임에서 쓰는 꼴과 헷갈리는 낱말을 섞는다 ──
const PATHS=['assets/r100/sig-hit-gold.webp','assets/r100/sig-aura-red.webp','assets/r108/eden/lightning.webp','assets/r108/eden/dome.webp','assets/fx/slash-01.webp','assets/r1561/hit-splash.webp','assets/r1561/impact-shards.webp','assets/r1395/206-summoning-fallen-angel/idle_side4.webp','assets/cult-v2/guardian/walk_side6.webp',
 'assets/vfx/generated/v300/healing-sigil.webp','assets/r1357/enrage-loop.webp','assets/fx/shadow-hand.webp','assets/fx/shadow.png','assets/r190/blood/blood-splash.webp','assets/r1300/boss-field.webp','assets/fx/fog-poison.webp','assets/weather/rain.webp','assets/r563/dots/michaela-pillar.webp','assets/Heroes/Hwando/Attack-E.webp','assets/r1041/fx-m1-michaela-halo.webp','assets/fx/floor-wave.webp','',null,undefined,'r106fx:glow:255.198.72'];
const IDS=['hit:','r912:burst:','boss:meteor:','r1462:mist:','r1464:','hero:aura:','player:stigma:','r350:x:','r350:ghost:','r448:over:','r448:tint:','portal:','r12:contact:','outdoor:field:','geyser:','nav:','r1358:brand:','effect:','낙인:','반월:'];
const TYPES=['burst','slash','heroHit','playerHitR43','r912hit','ring','aura','위장',undefined],KINDS=['effect','effect','effect','effect','scene','hazard','hero','enemy','projectile','contact','ground','odd',undefined];
// 흔한 타격 이펙트. 셋 가운데 둘은 여기서, 나머지는 헷갈리는 이름에서 고른다
const PLAIN_IDS=['hit:','r912:burst:','effect:','반월:'],PLAIN_PATHS=['assets/fx/slash-01.webp','assets/r1561/hit-splash.webp','assets/r1561/impact-shards.webp','assets/r100/sig-hit-gold.webp','assets/r108/eden/lightning.webp'];
const MODES=['source-over','lighter','screen','plus-lighter','multiply',undefined];
function battle(seed){const d=dice(seed),images=Array.from({length:18},(_,i)=>({name:'im'+i,seed:i*13+seed%11})),mobs=Array.from({length:14},(_,i)=>({x:d.range(-6,6),y:d.range(-6,6),hp:100,maxHp:100,radius:d.pick([.3,.42,1.1]),i}));
 const quad=(x,y,w,h,turn)=>{const c=Math.cos(turn),s=Math.sin(turn);return[[0,0],[w,0],[w,h],[0,h]].map(([a,b])=>[x+a*c-b*s,y+a*s+b*c]);};
 const at=m=>[640+(m.x-m.y)*40,360+(m.x+m.y)*20];
 const cell=()=>{const n=d.int(6);return d.chance(.08)?[n*64+.5,0,63.25,64]:[n*64,d.int(3)*64,64,64];};
 let serial=0,live=[];
 const effect=()=>{const m=mobs[d.chance(.6)?d.int(4):d.int(mobs.length)],/* 절반 넘게 네 마리에 몰린다 */[x,y]=at(m),plain=d.chance(.66),k=plain?'effect':d.pick(KINDS),o={kind:k,id:d.chance(.06)?d.pick([undefined,0,17]):d.pick(plain?PLAIN_IDS:IDS)+(++serial),x:m.x,y:m.y};
  if(d.chance(.06))o.groundAligned=true;if(d.chance(.03))o.r350=true;if(d.chance(.03))o.r1369bg=true;if(d.chance(.02))o.r1369edge=true;
  return{until:d.int(14)+2,type:d.pick(TYPES),tagged:d.chance(.6),age:d.range(0,.4),base:{kind:d.chance(.88)?'image':d.pick(['fill','stroke','text']),owner:o,sourcePath:d.pick(plain?PLAIN_PATHS:PATHS),image:d.pick(images),sourceRect:cell(),mode:d.pick(MODES),alpha:d.chance(.1)?d.pick([undefined,0,.01,1.4]):d.range(.1,1),
   points:quad(x+d.range(-60,20),y+d.range(-110,-20),d.range(8,170),d.range(8,170),d.chance(.4)?d.range(-3,3):0),order:d.chance(.03)?undefined:30+d.range(0,20),bad:d.chance(.02)}};};
 return{mobs,step(n){const t=n*.05;live=live.filter(e=>--e.until>0);while(live.length<120)live.push(effect());
  for(const m of mobs){m.x+=d.range(-.05,.05);m.y+=d.range(-.05,.05);if(d.chance(.12))m.hp=Math.max(d.chance(.05)?0:1,m.hp-d.range(1,9));m.attack=d.chance(.15)?{started:t,storyWorldPose5:d.chance(.3),committed:d.chance(.3)}:undefined;m.rangedWindup=d.chance(.05)?.3:0;}
  const make=()=>{const list=[];let k=0;
   for(const m of mobs){const[x,y]=at(m);list.push({kind:'image',key:'b'+k,owner:{kind:'enemy',id:'enemy:'+m.i,x:m.x,y:m.y},spatialRole:m.i%2?'body':undefined,sourcePath:'assets/mobs/m'+m.i+'/walk_side6.webp',image:images[m.i],sourceRect:[(n%6)*64,0,64,64],points:quad(x-40,y-90,80,95,0),style:{globalAlpha:m.i===3?.4:1},order:10+k++});}
   list.push({kind:'image',key:'h',owner:{kind:'hero',id:'hero',x:0,y:0},spatialRole:'body',sourcePath:'assets/heroes/hwando/attack-e.webp',image:images[15],sourceRect:[0,0,64,64],points:quad(600,270,80,95,0),style:{globalAlpha:1},order:28});
   for(const e of live){const b=e.base,c={kind:b.kind,key:'e'+k++,owner:{...b.owner},sourcePath:b.sourcePath,image:b.image,sourceRect:[...b.sourceRect],points:b.points.map(p=>[...p]),style:{globalAlpha:b.alpha,globalCompositeOperation:b.mode},order:b.order};if(b.bad)c.points[2][0]=NaN;if(e.tagged)c.r1369fx={type:e.type,age:e.age+(14-e.until)*.05};list.push(c);}
   list.splice(5,0,null,{kind:'image'},{kind:'fill',owner:{kind:'hazard',id:'boss:field:9'},paths:[{points:[[500,300],[700,300],[600,420]]}],style:{globalAlpha:.9},order:9});return list;};
  return{t,make};}};}
const plain=l=>JSON.stringify(l,(k,v)=>k==='image'?v?.name:v===undefined?'(없음)':typeof v==='number'&&!Number.isFinite(v)?String(v):v);
// 기억한 답의 수(verdicts)는 새로 생긴 칸이라 옛것에는 없다. ③ 에서 따로 본다
const alphaNote=w=>{const {verdicts,...rest}=w.__STORYWORLD_FX_ALPHA_R1369__.inspect();return rest;};
const inspect=w=>JSON.stringify([alphaNote(w),w.__STORYWORLD_FX_WHITEOUT_R1556__.inspect(),w.__STORYWORLD_BODY_READ_R1676__.inspect()]);

// ── ① 같은 결과 ──
{let frames=0,commands=0,wrong=null,limited=0,edges=0,white=0,maps=0;
 for(let seed=1;seed<=12&&!wrong;seed++){const a=world(OLD),b=world(C),A=battle(seed),B=battle(seed);a.room.enemies=A.mobs;b.room.enemies=B.mobs;
  for(let n=0;n<40&&!wrong;n++){const p=A.step(n),q=B.step(n),x=p.make(),y=q.make();a.time=b.time=p.t;a.frame(x);b.frame(y);frames++;commands+=x.length;
   const px=plain(x),py=plain(y);if(px!==py){const i=[...px].findIndex((v,i)=>v!==py[i]);wrong={seed,n,옛:px.slice(Math.max(0,i-120),i+60),지금:py.slice(Math.max(0,i-120),i+60)};}
   else if(a.log.join()!==b.log.join())wrong={seed,n,재는차례:'다름',옛:a.log.length,지금:b.log.length};}
  if(!wrong&&inspect(a)!==inspect(b))wrong={seed,기록:'다름',옛:inspect(a),지금:inspect(b)};
  const s=a.__STORYWORLD_BODY_READ_R1676__.inspect().stats;limited+=s.limited;maps+=s.maps;edges+=a.__STORYWORLD_FX_ALPHA_R1369__.inspect().stats.edges;white+=a.__STORYWORLD_FX_WHITEOUT_R1556__.inspect().stats.limited;}
 ok(`① 무작위 싸움 ${frames}장면, 명령 ${commands.toLocaleString()}개가 옛 계산과 끝자리까지 같다`,!wrong&&frames===480,wrong);
 ok('  (준비) 그 싸움에서 겹침·흰빛·위험 범위 다듬기가 실제로 많이 일어났다',limited>300&&white>300&&edges>300&&maps>100,{limited,white,edges,maps});}

// 분류 하나하나: 낱말·종류·표시의 모든 짝
{const a=world(OLD),b=world(C),p=a.__STORYWORLD_FX_ALPHA_R1369__.classify,q=b.__STORYWORLD_FX_ALPHA_R1369__.classify;let n=0,wrong=null;const seen=new Set();
 for(let twice=0;twice<2;twice++)for(const kind of ['image','fill','text'])for(const k of [...new Set(KINDS)])for(const id of [...IDS,undefined,0,17])for(const sourcePath of PATHS)for(const type of ['(없음)','burst','heroHit','위장',undefined])for(const role of [undefined,'body']){
  const c={kind,owner:{kind:k,id:typeof id==='string'?id+'3':id},sourcePath,spatialRole:role};if(type!=='(없음)')c.r1369fx={type};const x=p(c),y=q(c);n++;seen.add(x);if(x!==y&&!wrong)wrong={c,x,y};}
 ok(`① 분류 ${n.toLocaleString()}번이 옛 답과 같다(두 번째 물음 포함)`,!wrong,wrong);ok('  (준비) 일곱 답이 모두 나왔다',[null,'body','hit','danger','background','other'].every(v=>seen.has(v)),[...seen]);
 const flags=[{r1369edge:true},{r1369bg:true},{r1369bg:true,id:'r448:over:1'},{}];ok('① 표시(배경·테두리)가 붙거나 떨어지면 답이 바로 바뀐다',flags.every(f=>{const c={kind:'image',owner:{kind:'effect',id:'hit:7',...f},sourcePath:'assets/fx/slash-01.webp'};return p(c)===q(c);}));}

// ── ② 되풀이하는 장면에서 버리는 일이 없다 ──
{const w=world(C),B=battle(77);w.room.enemies=B.mobs;const one=B.step(0);for(let n=0;n<30;n++){w.time=n*.001;w.frame(one.make());}/* 그림을 모두 재고 이름을 다 본 뒤 */
 const lists=Array.from({length:10},()=>one.make());for(const k of COUNTED)w.count[k]=0;counting(w.count,()=>{for(const l of lists){w.time+=.001;w.frame(l);}});const per=Object.fromEntries(COUNTED.map(k=>[k,w.count[k]/10])),n=lists[0].length;
 ok('② 이미 본 이름표는 정규식을 돌리지 않는다',per.test===0,per);
 ok('② 이미 본 이름표는 소문자로 바꾸지 않는다',per.lower===0,per);
 ok('② 이미 잰 그림의 열쇠를 글자로 잇지 않는다',per.join<=n*.1,{...per,명령:n});/* 자리가 소수인 칸만 글자 열쇠를 쓴다 */
 ok('② 네 귀퉁이를 볼 때 배열을 펴거나 옮겨 담지 않는다',per.flat===0&&per.map<=20,per);
 ok('② 장면마다 숫자 배열을 새로 만들지 않는다',per.floats===0,per);
 ok('② 화면 칸마다 Map 에 새로 적지 않는다',per.mapset<=n,{...per,명령:n});}

// 화면 칸 번호표의 가장자리(-1024px·3072px)와 그 밖, 아주 큰 자리, 넓게 펼친 그림, 앞 장면의 번호가 남은 채 이어지는 장면
{const a=world(OLD).__STORYWORLD_FX_WHITEOUT_R1556__,b=world(C).__STORYWORLD_FX_WHITEOUT_R1556__,d=dice(915);let wrong=null,dimmed=0;const spots=[-1e300,-1e5,-1050,-1040,-1025,-1024,-1023,-8,0,3055,3060,3071,3072,3073,3090,4096*16,1e5,1e300];
 for(let k=0;k<600&&!wrong;k++){const at=[d.pick(spots),d.pick(spots)],wide=d.chance(.1)?9000:d.range(4,140),list=Array.from({length:2+d.int(7)},()=>{const x=at[0]+d.range(-30,10),y=at[1]+d.range(-30,10),w=wide*d.range(.6,1),h=wide*d.range(.6,1);return{x,y,w,h,m:d.pick(['lighter','screen','plus-lighter']),a:d.range(.3,1),im:{name:'w'+d.int(5),seed:d.int(9)}};});
  const make=()=>list.map((q,i)=>({kind:'image',key:i,owner:{kind:'effect',id:'e'+i},image:q.im,sourceRect:[0,0,64,64],points:[[q.x,q.y],[q.x+q.w,q.y],[q.x+q.w,q.y+q.h],[q.x,q.y+q.h]],style:{globalAlpha:q.a,globalCompositeOperation:q.m}})),x=make(),y=make(),n=a.limit(x),m=b.limit(y);dimmed+=n;
  if(n!==m||plain(x)!==plain(y)||JSON.stringify(a.inspect())!==JSON.stringify(b.inspect()))wrong={k,at,n,m};}
 ok('① 화면 끝·화면 밖 먼 자리·아주 넓은 빛도 옛 계산과 끝자리까지 같다',!wrong,wrong);ok('  (준비) 그 자리들에서 빛이 여러 번 줄었다',dimmed>300,dimmed);}

// ── ③ 이름이 끝없이 늘 때 ──
{const a=world(OLD),b=world(C),p=a.__STORYWORLD_FX_ALPHA_R1369__.classify,q=b.__STORYWORLD_FX_ALPHA_R1369__.classify;let wrong=null;
 for(let i=0;i<30000&&!wrong;i++){const c={kind:'image',owner:{kind:'effect',id:(i%3?'hit:':'boss:')+i},sourcePath:PATHS[i%PATHS.length]};if(p(c)!==q(c))wrong=c;}
 ok('③ 이름 3만 개를 차례로 물어도 답이 같다',!wrong,wrong);
 const held=b.__STORYWORLD_FX_ALPHA_R1369__.inspect().verdicts;ok('③ 기억하는 답은 4,096개를 넘지 않는다',held>0&&held<=4096,held);}

console.log('R1715 '+rows.filter(Boolean).length+'/'+rows.length);process.exit(rows.every(Boolean)?0:1);
