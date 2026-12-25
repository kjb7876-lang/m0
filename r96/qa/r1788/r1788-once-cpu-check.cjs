// R1788 계산 검사 ⑧: 영웅의 것이 아닌 그림(몹이 죽는 그림 R91, 보스가 스러지는 그림 R92)은 한 프레임에 한 번만 그린다.
//  두 그림은 '영웅 그리기(drawHero)는 한 프레임에 한 번'이라 믿고 그 뒤에 붙어 있었다. 무한생존에서는 배치·소환 영웅과 분신마다 drawHero 가 또 불린다 →
//  같은 그림이 영웅 수만큼 겹쳐 하얗게 뭉개졌고(실측 한 프레임에 많게는 60장), 수묵 분신(R945)이 영웅 그림을 통째로 옮겨 찍을 때 죽은 몹 그림까지 분신 곁에 먹빛으로 찍혔다.
//  진짜 기록기(dist/phase1.js)와 진짜 파일 넷(R91·R92·R113·R945)을 게임과 같은 차례로 싣는다. 화면은 브라우저로 따로 본다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),src=k=>rd('client-source/'+k);
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,420)));};
const MOB='visual-r91.js',BOSS='visual-r92-boss.js',PLAY='play-r113.js',INK='hwando-ink-r945.js';
const pic=p=>({src:p,naturalWidth:p.includes('death')?2048:512,naturalHeight:512,width:512,height:512});
async function world({hero='slayer',ink=false,files=[MOB,BOSS,PLAY]}={}){
 const sb={console,Math,JSON,Set,Map,WeakMap,WeakSet,Object,Array,Number,String,Boolean,Error,RegExp,Promise,Symbol,URL,Date,performance:{now:()=>sb.ms},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},ms:5000};
 Object.assign(sb,{localStorage:{getItem:()=>null,setItem(){}},document:{baseURI:'http://x/m0/',getElementById:()=>null,createElement:()=>({style:{},getContext:()=>null})},location:{href:'http://x/m0/'},started:true,time:10,zoom:1,TILE:34,modal:null,loading:false,auto:false,settings:{},zone:'z',layer:'STORY',
  keys:new Set(),joystickVector:{x:0,y:0},effects:[],projectiles:[],player:{id:2,hero,x:10,y:10,hp:100,direction:'right',attackAnim:0,moving:false},room:{enemies:[{id:'e',name:'slime',x:14,y:7,hp:50,maxHp:50,spawnState:'active',direction:'left',radius:.3}],props:[]},cam:{x:0,y:0},
  blocked:()=>false,actorHeight:()=>66,maxHP:()=>100,W:960,H:540,project:(x,y)=>({x:500+(x-y)*24,y:(x+y)*12}),facing:(dx,dy)=>dx-dy<0?'left':'right',moveActor(a,dx,dy){a.x+=dx;a.y+=dy;},blink(){},tick(dt){sb.time+=dt;},draw(){},fx:()=>null,heroArt:{},HEROES:{slayer:{},hwando:{},neon:{}},
  addImage(){},readyImage:p=>({image:pic(p)}),groundImage(){},drawEnemy(){},drawBurnDeath3(){},hitEnemy:()=>true,killEnemy(e){e.hp=0;e.deadRecorded=true;return true;},drawEffect(){},drawExits(){},basicAttack(){sb.player.attackCD=.4;},liveEnemies:()=>sb.room.enemies.filter(e=>e.hp>0),special(){},
  fetch:async u=>({ok:true,json:async()=>JSON.parse(rd('runtime-text/'+u.replace(/^\.\//,'')))})});sb.window=sb;sb.globalThis=sb;
 sb.drawAssetFrame3=(p,f,x,y,h,o={})=>{const [a,b,w,v]=f.assetFrame.sourceRect;sb.ctx.save();sb.ctx.globalAlpha*=o.alpha??1;sb.ctx.drawImage(pic(p),a,b,w,v,x-h/2,y-h,h,h);sb.ctx.restore();return true;};
 sb.drawHero=()=>{const p=sb.player,q=sb.project(p.x,p.y);sb.ctx.scope?.({id:'hero:'+p.id,kind:'hero',x:p.x,y:p.y,bodyPath:'assets/none.webp'},()=>sb.ctx.drawImage(pic('assets/r389/'+p.hero+'/idle-e.webp'),q.x-14,q.y-66,28,66));};
 vm.createContext(sb);vm.runInContext(rd('runtime-text/dist/phase1.js'),sb);
 const D=new sb.StoryPhase1.DrawCommands({canvas:{width:960,height:540},makeCanvas:()=>({getContext:()=>({setTransform(){},drawImage(){}})}),measureText:()=>({width:1})});sb.ctx=D;
 for(const f of [...files,...(ink?[INK]:[])])vm.runInContext(src(f),sb,{filename:f});
 const body=(h,x,y)=>{const b={id:2,hero:h,x,y,hp:100,direction:'right',attackAnim:0,moving:false};Object.defineProperty(b,'r720Ally',{value:true});return b;};
 // 한 프레임: turns 의 차례대로 영웅 그리기를 부른다. 배치 몸 차례에 쌓인 명령에는 R720 처럼 이름을 적는다
 const turn=who=>{if(!who)return sb.drawHero();const real=sb.player,n0=D.commands.length;sb.player=who;try{sb.drawHero();}finally{sb.player=real;if(who.r720Ally)for(const c of D.commands.slice(n0))c.r720Hero=c.r720Hero||who.hero;}};
 const frame=(turns=[null],mid)=>{D.reset(1);sb.groundImage();turns.forEach((w,i)=>{turn(w);mid?.(D,i);});return D.finish();};
 frame();sb.drawEnemy({id:'w',hp:1,boss:true,nativeId:'none'});for(let i=0;i<4;i++)await new Promise(r=>setImmediate(r));sb.ms+=3000;
 const kill=(o={})=>{const e={id:'m'+(++sb.kid),name:'spider',x:12,y:8,hp:10,maxHp:10,...o};sb.room.enemies.push(e);sb.killEnemy(e);return e;};sb.kid=0;
 const errs=()=>[sb.__STORYWORLD_VISUAL_R91__,sb.__STORYWORLD_VISUAL_R92_BOSS__].map(A=>A?.inspect?.().lastError??null);
 return {sb,D,frame,kill,body,errs,clone:sb.__STORYWORLD_CLONE_R767__,inkA:sb.__STORYWORLD_HWANDO_INK_R945__,step:dt=>{sb.time+=dt;sb.ms+=dt*1000;}};}
const mobs=f=>f.filter(c=>c.owner.r91Death===true),boss=f=>f.filter(c=>c.owner.r92BossDeath===true),at=(W,c,e)=>{const q=W.sb.project(e.x,e.y),P=c.points,x=(P[0][0]+P[1][0])/2;return Math.abs(x-q.x)<66&&P[0][1]<q.y&&P[2][1]>q.y-40;};
const BIG={nativeId:'dist00-boss',name:'뿌리의 문지기',boss:true,x:7,y:12};

(async()=>{
// ① 기준(이야기 모드): 한 번 죽으면 한 장, 끝까지
{const W=await world(),e=W.kill(),b=W.kill(BIG);let one=true,seen=new Set();for(let i=0;i<12;i++){W.step(.05);const f=W.frame(),m=mobs(f),B=boss(f);if(m.length!==1||B.length!==1||!at(W,m[0],e))one=false;seen.add(String(m[0]?.sourceRect));}
 ok('① 회귀: 영웅 하나만 그릴 때 몹 죽음 한 장·보스 소멸 한 장이 제자리에서 칸이 넘어가며 나온다',one&&seen.size>=4&&W.errs().every(v=>v===null),[one,seen.size,W.errs()]);
 W.step(.1);ok('① 회귀: 수명이 끝나면 사라진다',mobs(W.frame()).length===0);}
// ② 배치·소환 영웅과 함께
for(const [nm,k] of [['배치 1명',1],['배치 4명',4],['배치 4명 + 소환 7명',11]])for(const [pos,mk] of [['맨 앞',(A)=>[null,...A]],['맨 뒤',(A)=>[...A,null]],['가운데',(A)=>[...A.slice(0,k>>1),null,...A.slice(k>>1)]]]){
 const W=await world(),A=Array.from({length:k},(_,i)=>W.body(['neon','seoha','gunner','hwando'][i%4],8+i,13)),e=W.kill();W.kill(BIG);W.step(.1);const f=W.frame(mk(A)),m=mobs(f),B=boss(f);
 ok(`② 정상: ${nm}, 조종 영웅이 ${pos} 차례여도 몹 죽음·보스 소멸은 한 장씩이고 배치 영웅 이름이 붙지 않는다`,m.length===1&&B.length===1&&at(W,m[0],e)&&[...m,...B].every(c=>!c.r720Hero),[m.length,B.length,m.map(c=>c.r720Hero||null)]);}
{const W=await world();for(let i=0;i<12;i++)W.kill({x:6+i*.7,y:9});W.step(.1);const f=mobs(W.frame([W.body('neon',8,13),null,W.body('seoha',9,13)]));ok('② 경계: 열두 마리가 한꺼번에 죽으면 열두 장(마리마다 한 장)',f.length===12&&new Set(f.map(c=>c.owner.id)).size===12,f.length);}
// ③ 분신
for(const k of [1,6]){const W=await world(),e=W.kill();W.kill(BIG);for(let i=0;i<k;i++)W.clone.spawn(13+i,8,{life:.9,alpha:.6,dir:'right'});W.step(.1);const f=W.frame([null,W.body('neon',8,13)]);
 ok(`③ 정상: 슬레이어 분신 ${k}개가 있어도 한 장씩`,mobs(f).length===1&&boss(f).length===1&&at(W,mobs(f)[0],e)&&f.filter(c=>/r389\/slayer/.test(c.sourcePath)).length===k+1,[mobs(f).length,boss(f).length,f.filter(c=>/r389\/slayer/.test(c.sourcePath)).length]);}
{const W=await world({hero:'hwando',ink:true}),e=W.kill({x:11.4,y:9.2});Object.assign(W.sb.room.enemies[0],{x:11.2,y:9.4});W.inkA.force('clones');W.sb.basicAttack();W.step(.3);const f=W.frame([null,W.body('neon',8,13)]),m=mobs(f),ghosts=f.filter(c=>c.owner.r945Clone===true).length;
 ok('③ 정상: 환도의 수묵 분신들이 죽은 몹 그림까지 제 곁에 먹빛으로 옮겨 찍지 않는다',ghosts>0&&m.length===1&&at(W,m[0],e)&&(m[0].style.filter||'none')==='none',[ghosts,m.length,m.map(c=>c.style.filter)]);}
// ④ 함께 하기: 다른 사람의 영웅은 배치 표식이 없다
{const W=await world();W.kill();W.step(.1);const p2={id:3,hero:'neon',x:9,y:9,hp:100,direction:'left',attackAnim:0,moving:false};for(const T of [[null,p2,{...p2,id:4}],[p2,null]]){const m=mobs(W.frame(T));ok('④ 정상: 함께 하기에서 영웅 '+T.length+'명을 그려도 한 장',m.length===1,m.length);}}
// ⑤ 경계값
{const W=await world();W.kill();W.step(.1);const T=[null,W.body('neon',8,13)],a=[1,2,3].map(()=>mobs(W.frame(T)).length);ok('⑤ 경계: 멈춘 화면(시간이 안 흐름)에서도 프레임마다 한 장씩 계속 보인다',a.every(v=>v===1),a);
 W.D.reset(1);W.sb.drawHero();/* 끝내지 못한 프레임 */ok('⑤ 경계: 버려진 프레임 다음에도 한 장',mobs(W.frame(T)).length===1);
 const cut=mobs(W.frame([null,null],(D,i)=>{if(i===0)D.commands.length=0;}));ok('⑤ 경계: 앞서 그린 것이 목록에서 버려졌으면 다시 그린다(빠지지 않는다)',cut.length===1,cut.length);
 const twice=mobs(W.frame([null,null],(D,i)=>{if(i===0)D.commands.unshift(D.commands.pop());}));ok('⑤ 경계: 다른 파일이 목록 차례를 바꿔도 한 장',twice.length===1,twice.length);}
{const W=await world();W.kill();W.step(.1);const real=W.sb.ctx,hits=[],flat={globalAlpha:1,save(){},restore(){},drawImage(im){hits.push(im.src);}};W.sb.ctx=flat;const go=who=>{hits.length=0;const p=W.sb.player;if(who)W.sb.player=who;try{W.sb.drawHero();}finally{W.sb.player=p;}return hits.filter(s=>/r91\/death/.test(s)).length;};
 ok('⑤ 경계: 기록기가 아닌 옛 캔버스에서도 조종 영웅 차례에 한 번, 배치 영웅 차례에는 없음',go()===1&&go(W.body('neon',8,13))===0&&go()===1);W.sb.ctx=real;}
{const W=await world({files:[MOB,BOSS]});W.kill();W.kill(BIG);W.step(.1);const f=W.frame();ok('⑤ 경계: 분신 파일(R113)이 없어도 예전처럼 그린다',mobs(f).length===1&&boss(f).length===1&&W.errs().every(v=>v===null),[mobs(f).length,boss(f).length]);}
{const W=await world(),O=W.clone.once;ok('⑤ 준비: 다른 파일이 쓸 길(once)이 있다',typeof O==='function');if(typeof O==='function'){let k=0;W.D.reset(1);const paint=()=>{k++;W.D.scope({id:'t:'+k,kind:'effect',x:1,y:1},()=>W.D.drawImage(pic('a'),0,0,4,4));};
  O('a',paint);O('a',paint);O('b',paint);ok('⑤ 경계: 이름이 다르면 따로 센다',k===2,k);let er=null;try{O('c',()=>{throw Error('boom');});}catch(e){er=e.message;}let after=0;O('c',()=>{after++;paint();});ok('⑤ 경계: 그리다 오류가 나면 알리고, 다음 부름에서 다시 그린다',er==='boom'&&after===1,[er,after]);
  let empty=0;O('d',()=>{empty++;});O('d',()=>{empty++;});ok('⑤ 경계: 그릴 것이 없었으면 자리를 잡지 않는다',empty===2,empty);}}

// ── 연결 ──
{const m=JSON.parse(rd('runtime-manifest.json')).files,sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'runtime-text',f))).digest('hex');
 for(const f of [MOB,BOSS,PLAY])ok('연결: '+f+' 배포 사본·목록 해시 같음',src(f)===rd('runtime-text/'+f)&&m.find(r=>r.path===f)?.sha256===sha(f));
 ok('연결: CI 가 이 검사를 돌린다',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r1788/r1788-once-cpu-check.cjs'));}
console.log(bad?`R1788 once: ${bad}/${n} FAILED`:`R1788 once: ${n} PASSED`);process.exit(bad?1:0);})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
