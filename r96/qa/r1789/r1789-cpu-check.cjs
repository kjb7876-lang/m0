// R1789 계산 검사: 슬레이어 R 의 옛 십자가(새 W·R R1812 를 껐을 때 나온다)는 배치·소환 영웅이 있어도 슬레이어 혼자일 때와 똑같이 그린다.
//  십자가 그리기(R425)는 drawHero 뒤에 붙어 있어 배치 영웅마다 다시 불렸고, 그때는 player 가 슬레이어가 아니라 시트(R585)가 가로채지 못해 옛 붉은 십자가가 영웅 수만큼 겹쳐 배치 영웅 얼굴을 덮었다.
//  진짜 기록기와 진짜 파일 셋(R425·R585·R113)을 게임 차례로 싣는다. 화면은 브라우저로 따로 본다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),src=k=>rd('client-source/'+k);
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,420)));};
const PLAY='play-r113.js',BLOOD='slayer-blood-r425.js',SHEET='slayer-sheets-r585.js',pic=p=>({src:p,naturalWidth:1152,naturalHeight:768,width:1152,height:768});
function world({hero='slayer',sheets=true,play=true,waves=false}={}){
 const sb={console,Math,JSON,Set,Map,WeakMap,WeakSet,Object,Array,Number,String,Boolean,Error,RegExp,Promise,Symbol,URL,Date,performance:{now:()=>sb.time*1000},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){}};
 Object.assign(sb,{localStorage:{getItem:()=>null,setItem(){}},document:{baseURI:'http://x/m0/',getElementById:()=>null,createElement:()=>({style:{},getContext:()=>null})},location:{href:'http://x/m0/'},started:true,time:10,zoom:1,TILE:34,modal:null,loading:false,auto:false,settings:{},zone:'z',layer:'STORY',
  keys:new Set(),joystickVector:{x:0,y:0},effects:[],projectiles:[],player:{id:2,hero,x:10,y:10,hp:100,direction:'right',attackAnim:0,moving:false},room:{enemies:[],props:[]},cam:{x:0,y:0},blocked:()=>false,actorHeight:()=>66,maxHP:()=>100,attackPower:()=>10,W:960,H:540,project:(x,y)=>({x:500+(x-y)*24,y:(x+y)*12}),
  facing:(a,b)=>a-b<0?'left':'right',moveActor(){},blink(){},tick(dt){sb.time+=dt;},draw(){},fx:()=>null,heroArt:{},HEROES:{slayer:{}},addImage(){},ensureImages:async()=>{},readyImage:p=>({image:pic(p)}),groundImage(){},drawEnemy(){},hitEnemy:()=>true,killEnemy(){},drawEffect(){},drawExits(){},basicAttack(){},liveEnemies:()=>[],special(){},ego(){}});sb.window=sb;sb.globalThis=sb;
 sb.__STORYWORLD_FX_SPRITES_R106__={pal:v=>({a:v,b:v}),draw:(k,c,x,y,w,h)=>sb.ctx.drawImage(pic('r106fx:'+k),x-w/2,y-h/2,w,h)};if(waves)sb.__STORYWORLD_SLAYER_WAVES_R1812__={on:()=>true,startR:()=>true,rule:{r:{aura:1}}};
 sb.drawHero=()=>{const p=sb.player,q=sb.project(p.x,p.y);sb.ctx.scope({id:'hero:'+p.id,kind:'hero',x:p.x,y:p.y},()=>sb.ctx.drawImage(pic('assets/r389/'+p.hero+'/idle-e.webp'),q.x-14,q.y-66,28,66));};
 vm.createContext(sb);vm.runInContext(rd('runtime-text/dist/phase1.js'),sb);const D=new sb.StoryPhase1.DrawCommands({canvas:{width:960,height:540},makeCanvas:()=>({getContext:()=>({setTransform(){},drawImage(){}})}),measureText:()=>({width:1})});sb.ctx=D;
 for(const f of [play&&PLAY,BLOOD,sheets&&SHEET].filter(Boolean))vm.runInContext(src(f),sb,{filename:f});
 const body=(h,x,y)=>{const b={id:2,hero:h,x,y,hp:100,direction:'right',attackAnim:0,moving:false};Object.defineProperty(b,'r720Ally',{value:true});return b;};
 const as=(who,fn)=>{const real=sb.player,n0=D.commands.length;if(who)sb.player=who;try{fn();}finally{sb.player=real;if(who?.r720Ally)for(const c of D.commands.slice(n0))c.r720Hero=c.r720Hero||c.owner?.r720Hero||who.hero;}};
 const cast=who=>as(who,()=>sb.fx('storySourceSkill',sb.player.x,sb.player.y,{storyWER:true,sourceHero:'slayer',sourceSlot:'r',stage:'warning',castId:7}));
 const frame=(turns=[null])=>{D.reset(1);for(const w of turns)as(w,()=>sb.drawHero());return D.finish();};D.reset(1);
 return {sb,cast,frame,body,clone:sb.__STORYWORLD_CLONE_R767__,A:sb.__STORYWORLD_SLAYER_BLOOD_R425__,step:dt=>{sb.time+=dt;}};}
const old=f=>f.filter(c=>c.owner?.id==='r425:crosses'&&/^r106fx:/.test(c.sourcePath||'')),big=f=>f.filter(c=>c.owner?.sheet==='slayer-r-cross'&&c.owner.kind==='scene'),small=f=>f.filter(c=>c.owner?.sheet==='slayer-r-cross'&&c.owner.kind!=='scene'),sig=f=>[old(f).length,big(f).length,small(f).length].join('/');
const run=(o,turns,prep)=>{const W=world(o);W.cast(o?.caster?.(W));W.step(.3);prep?.(W);return [W.frame(turns?turns(W):[null]),W];};

// ① 기준: 슬레이어 혼자
const [solo,W0]=run({}),base=sig(solo);ok('① 준비: 기술이 시전됐고 오류가 없다',W0.A.state().R&&W0.A.inspect().lastError===null,W0.A.inspect().lastError);ok('① 기준: 혼자면 시트 십자가가 나오고(큰 것 하나, 작은 넷) 옛 붉은 십자가는 없다',old(solo).length===0&&big(solo).length>=1&&small(solo).length===4*big(solo).length,base);
const [plain]=run({sheets:false}),pb=old(plain).length;ok('① 기준: 시트가 없으면 옛 십자가 다섯',pb===15,pb);
// ② 배치 영웅
for(const k of [1,4,11])for(const [pos,mk] of [['맨 앞',A=>[null,...A]],['맨 뒤',A=>[...A,null]],['가운데',A=>[A[0],null,...A.slice(1)]]]){const f=run({},W=>mk(Array.from({length:k},(_,i)=>W.body(['neon','seoha','gunner','ego'][i%4],8+i,13))))[0];ok(`② 정상: 배치·소환 ${k}명, 슬레이어가 ${pos} 차례여도 혼자일 때와 같다`,sig(f)===base&&[...big(f),...small(f)].every(c=>!c.r720Hero),[sig(f),base]);}
{const f=run({sheets:false},W=>[W.body('neon',8,13),null,W.body('seoha',9,13)])[0];ok('② 경계: 시트가 없어도 다섯이 한 번만',old(f).length===pb,[old(f).length,pb]);}
// ③ 분신
for(const k of [1,6]){const f=run({},null,W=>{for(let i=0;i<k;i++)W.clone.spawn(13+i,8,{life:.9,alpha:.6,dir:'right'});})[0];ok(`③ 정상: 분신 ${k}개가 있어도 혼자일 때와 같다`,sig(f)===base&&f.filter(c=>/r389\/slayer/.test(c.sourcePath)).length===k+1,[sig(f),base]);}
// ④ 배치·소환된 슬레이어(EGO 가 R 로 부르는 때)
{const mk=()=>{const W=world({hero:'hwando'}),S=W.body('slayer',12,9);W.cast(S);W.step(.3);return [W,S];};let [W,S]=mk();const f=W.frame([null,S,W.body('neon',8,13)]),o=old(f),q=[...big(f),...small(f)];
 ok('④ 정상: 배치 슬레이어의 십자가도 겹치지 않고(큰 것 하나 몫, 작은 넷 몫) 슬레이어 이름이 붙는다',sig(f)===base&&[...o,...q].every(c=>(c.r720Hero||c.owner.r720Hero)==='slayer'),[sig(f),[...o,...q].map(c=>c.r720Hero||null).slice(0,4)]);}
// ⑤ 회귀·경계
{const f=run({waves:true},W=>[null,W.body('neon',8,13)])[0];ok('⑤ 회귀: 새 R(R1812)이 켜져 있으면 십자가는 하나도 없다',sig(f)==='0/0/0',sig(f));}
{const W=world();W.cast();W.step(.3);const T=[null,W.body('neon',8,13)],a=[1,2,3].map(()=>sig(W.frame(T)));ok('⑤ 경계: 멈춘 화면에서도 프레임마다 똑같이 보인다',a.every(v=>v===base),a);W.step(5);ok('⑤ 회귀: 시간이 지나면 사라진다',sig(W.frame(T))==='0/0/0');ok('⑤ 회귀: 오류 없음',W.A.inspect().lastError===null,W.A.inspect().lastError);}
{const f=run({play:false},()=>[null])[0];ok('⑤ 경계: 분신 파일(R113)이 없어도 그린다',sig(f)===base,[sig(f),base]);}
// 연결
{const m=JSON.parse(rd('runtime-manifest.json')).files,sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'runtime-text',f))).digest('hex');for(const f of [BLOOD,SHEET])ok('연결: '+f+' 배포 사본·목록 해시 같음',src(f)===rd('runtime-text/'+f)&&m.find(r=>r.path===f)?.sha256===sha(f));
 ok('연결: CI 가 이 검사를 돌린다',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r1789/r1789-cpu-check.cjs'));}
console.log(bad?`R1789 cpu: ${bad}/${n} FAILED`:`R1789 cpu: ${n} PASSED`);process.exit(bad?1:0);
