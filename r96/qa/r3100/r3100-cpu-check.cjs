// R3100 영웅 그리기 감싸기가 놀수록 겹쳐 쌓이지 않는지(가짜 시계로 2분). node r3100-cpu-check.cjs   고치기 전 파일로 돌리려면 BEFORE=<그 파일들이 있는 폴더>
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const SRC=path.join(__dirname,'../../client-source'),old=f=>path.join(process.env.BEFORE||'',f);let ok=0,bad=0;const t=(n,c,x='')=>{c?ok++:bad++;console.log((c?'ok  ':'FAIL ')+n+(x!==''?' ('+x+')':''));};
const read=f=>fs.readFileSync(process.env.BEFORE&&fs.existsSync(old(f))?old(f):path.join(SRC,f),'utf8');
// R1302 의 감싸기는 파일 전체가 3D 도구를 부르므로 그 함수만 떼어 실제 글자 그대로 돌린다
const h3=fs.readFileSync(path.join(SRC,'hwando-3d-r1302.js'),'utf8').split('\n'),from=h3.findIndex(l=>l.startsWith('function wrapHero()'));let to=from;while(!/wrappedHero\.__r1304=true;drawHero=wrappedHero;\}$/.test(h3[to]))to++;
const wrap1302='(()=>{let caught=null,heroDepth=0,heroWraps=0,heroGeneration=0,ready=false;const stats={heroCalls:0},nestedCommands=new WeakSet(),active=()=>false,fail=e=>{throw e;},commandArea=()=>0,heroCommands=()=>[];\n'+h3.slice(from,to+1).join('\n')+'\n(function tick(){wrapHero();requestAnimationFrame(tick);})();})();';
function world(){let now=0,id=0;const q=[],load=[];const at=(f,ms,every)=>{q.push({id:++id,f,t:now+ms,every});return id;};const box={console,Math,JSON,Object,Array,Number,String,Symbol,Map,Set,WeakSet,WeakMap,Date:{now:()=>now},Promise,Error,Function,RegExp,isFinite,performance:{now:()=>now},
  setTimeout:(f,ms=0)=>at(f,ms),setInterval:(f,ms)=>at(f,ms,ms),clearTimeout(){},clearInterval(){},requestAnimationFrame:f=>at(()=>f(now),16),localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'loading'},addEventListener:(k,f)=>{if(k==='load')load.push(f);}};
 box.window=box;vm.createContext(box);vm.runInContext('var time=0,effects=[],player={id:1,hero:"lauren",x:1,y:2,hp:9,attackAnim:0,hurtAnim:0},ctx={commands:[],marks:0},calls=0;var drawHero=function(){calls++;ctx.commands.push({kind:"image",owner:{kind:"hero"},sourcePath:"assets/r437/attack/lauren/attack-e.webp",image:{src:"old"}});};var readyImage=p=>({image:{src:p}});',box);
 const run=ms=>{const end=now+ms;for(;;){q.sort((a,b)=>a.t-b.t||a.id-b.id);const j=q[0];if(!j||j.t>end)break;q.shift();now=Math.max(now,j.t);vm.runInContext('time='+now/1000,box);j.f();if(j.every)q.push({...j,t:now+j.every});}now=end;};
 return{box,run,loaded(){box.document.readyState='complete';for(const f of load)f();},depth(){return vm.runInContext('(()=>{const b=drawHero;let most=0;const p=ctx.commands.push;ctx.commands.push=function(c){Error.stackTraceLimit=9999;most=new Error().stack.split("\\n").length;return p.call(this,c);};try{b();}finally{ctx.commands.push=p;}return most;})()',Object.assign(box,{Error}));}};}
const W=world();for(const code of [wrap1302,read('hero2d-rules-r1374.js'),read('attack-over-hurt-r1246.js'),read('hero-attack-tone-r1306.js')])vm.runInContext(code,W.box);
W.run(40);W.loaded();W.run(1500);const early=W.depth();W.run(120000);const late=W.depth();
t('2분 뒤에도 영웅 한 번 그리는 길이 처음보다 깊어지지 않는다',late<=early+4,early+' → '+late);
const i46=W.box.__STORYWORLD_ATTACK_OVER_HURT_R1246__.inspect(),i06=W.box.__STORYWORLD_HERO_ATTACK_TONE_R1306__.inspect();
t('R1246 은 많아야 두 번 감싼다',i46.wraps<=2,i46.wraps);t('R1306 은 많아야 두 번 감싼다',i06.wraps<=2,i06.wraps);t('R1306 이 여전히 맨 바깥에 있다',i06.installed===true);
// 하던 일은 그대로
const run=code=>vm.runInContext(code,W.box);
run('ctx.commands.length=0;drawHero()');t('라우렌 공격 그림을 대기 색 그림으로 바꾼다(R1306)',run('ctx.commands[0].sourcePath')==='assets/r1306-2d/r437/attack/lauren/attack-e.webp'&&run('ctx.commands[0].r1306Tone')===true);
run('var seen=null;const inner=ctx.commands.push;ctx.commands.push=function(c){seen=player.hurtAnim;return Array.prototype.push.call(this,c);};player.hurtAnim=.3;player.attackAnim=.2;drawHero()');t('공격 중에 맞으면 그리는 동안 피격 그림을 쉰다(R1246)',run('seen')===0&&run('player.hurtAnim')===.3,run('seen')+' '+run('player.hurtAnim'));
run('player.attackAnim=0;drawHero()');t('그냥 맞으면 피격 그림 그대로',run('seen')===.3);
// 나중에 표식 없는 남이 감싸면 다시 바깥으로 나온다
run('{const b=drawHero;drawHero=function(...a){return b.apply(this,a);};}');W.run(5000);t('남이 바깥을 차지하면 다시 맨 바깥으로 나온다',W.box.__STORYWORLD_HERO_ATTACK_TONE_R1306__.inspect().installed===true&&run('drawHero.__r1246')===true);
const after=W.depth();W.run(120000);t('그 뒤에도 쌓이지 않는다',W.depth()<=after+1,after+' → '+W.depth());
// 벽 비침: 싸우며 카메라 확대가 숨 쉬는 동안, 기억한 벽 윤곽으로 고른 답이 장면마다 윤곽을 새로 만든 답과 같은지
{const p1=fs.readFileSync(path.join(__dirname,'../../runtime-text/dist/phase1.js'),'utf8'),box={console,window:{},structuredClone,performance:{now:()=>0},URL};box.window=box;box.globalThis=box;vm.createContext(box);vm.runInContext(p1,box);const api=box.StoryPhase1;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const mat=()=>({opacity:1,depthWrite:true,clone(){return mat();}}),mk=()=>{seed=99;return{projection:new api.Projection(),spatialResources:new Set(),wallRows:new Map(Array.from({length:70},(_,i)=>[i,{mesh:{visible:true,material:mat(),userData:{originalWall:{x:rnd()*24+3,y:rnd()*24+3,width:rnd()*5+.4,depth:rnd()*2+.3,height:rnd()*2.5+.8,angle:i%3?0:rnd()*3}}}}]))};};
 const A=mk(),B=mk();let differ=0,builtA=0,builtB=0,faded=0;const near=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 for(let i=0;i<900;i++){const zoom=.8*(1+.14*Math.sin(i/23)+.05*Math.sin(i/3)),cam={width:1280,height:720,zoom,camX:15+4*Math.sin(i/60),camY:15+4*Math.cos(i/47),tile:40},frame={zone:'dist00',time:i/60,viewport:{zoom},entities:Array.from({length:30},(_,k)=>({alive:true,hero:!k,enemy:!!k,height:66,x:15+9*Math.sin(i/90+k*2.1),y:15+9*Math.cos(i/70+k*1.7)}))};
  for(const r of [A,B])r.projection.configure(cam);for(const e of B.wallRows.values())delete e.mesh.userData.wallHullR73;api.contextualWallOcclusion54(A,frame);api.contextualWallOcclusion54(B,frame);builtA+=A.occlusionStats54.hullsBuilt;builtB+=B.occlusionStats54.hullsBuilt;faded+=A.occlusionStats54.fadedWalls;
  const look=r=>[...r.wallRows.values()].map(e=>e.mesh.userData.occlusion54?.alpha??1);if(!near(look(A),look(B)))differ++;}
 t('확대가 숨 쉬어도 벽 비침이 새로 셈한 것과 900장면 모두 같다',differ===0&&faded>900,'다른 장면 '+differ+', 비친 벽 '+faded);t('벽 윤곽을 다시 만드는 일이 20분의 1 아래로 준다',builtA<builtB/20,builtB+' → '+builtA);}
// 그리기 명령의 주인 찾기(R1371): 정규식을 새로 만들던 것과 답이 같은지
{const line=fs.readFileSync(path.join(SRC,'enemy-face-final-r1371.js'),'utf8').split('\n').find(l=>l.startsWith('function within(')),within=vm.runInNewContext('('+line+')'),esc=v=>String(v).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');let seed=5,diff=0,hit=0;const rnd=n=>(seed=(seed*16807)%2147483647)%n,word=n=>Array.from({length:rnd(n)},()=>'ab:.1$'[rnd(6)]).join('');
 for(let i=0;i<200000;i++){const id=word(5),str=rnd(3)?word(5)+':'+id+(rnd(2)?':'+word(4):''):word(9),want=new RegExp('(^|:)'+esc(id)+'($|:)').test(str);hit+=want;if(within(str,id)!==want)diff++;}
 for(const [str,id] of [['enemy:dist00:mob1','dist00:mob1'],['enemy:dist00:mob12','dist00:mob1'],['r248:mob:a:mob1:r373c0','a:mob1'],['xa:mob1','a:mob1']])if(within(str,id)!==new RegExp('(^|:)'+esc(id)+'($|:)').test(str))diff++;
 t('몹 찾기 답이 옛 정규식과 20만 번 모두 같다',diff===0&&hit>20000,'다름 '+diff+', 맞음 '+hit);}
console.log(`R3100 ${ok}/${ok+bad}`);process.exitCode=bad?1:0;
