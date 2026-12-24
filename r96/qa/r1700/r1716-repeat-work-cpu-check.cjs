/* R1716 그릴 때마다 되풀이하던 두 가지 일 — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
 *  ① 영웅의 돌가시(R102 patGround)는 부른 곳을 알아내려고 호출 목록(Error.stack)을 매번 뜨지 않는다. 물드는 색은 옛것과 같다.
 *  ② 그림 주소 바꾸기(R119 swapTo)는 이미 본 주소를 정규식으로 다시 맞추지 않는다. 받는 그림·바뀐 그림은 옛것과 같고, 설정을 바꾸면 바로 따른다.
 *  옛것 = fixtures/repeat-reference (고치기 전 파일 그대로). */
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),NEW=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),OLD=f=>fs.readFileSync(path.join(__dirname,'fixtures','repeat-reference',f),'utf8');
const rows=[],ok=(n,p,d)=>{rows.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+String(JSON.stringify(d)).slice(0,400)));};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

// ── 등록 ──
const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
for(const f of ['hero-fx-r102.js','visual-r119.js']){const b=fs.readFileSync(path.join(R,'runtime-text',f));ok(f+' 배포 사본·목록 해시가 원본과 같다',b.toString('utf8')===NEW(f)&&man.get(f)===crypto.createHash('sha256').update(b).digest('hex')&&!b.includes(13));}
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1700/r1716-repeat-work-cpu-check.cjs'));

// ── 가짜 게임: R302 를 올리고 R102 의 돌가시 함수를 그 파일 이름으로 부른다 ──
function game(read,hero){const got=[],count={stack:0};
 const ctx={globalAlpha:1,globalCompositeOperation:'lighter',drawImage(){}};
 const g={console,Math,JSON,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},document:{},player:{hero,hp:10},effects:[],ctx,
  tick(){},drawEffect(){},fx(){},rnd:(a,b=0)=>{const q=Math.sin(a*12.9898+b*78.233)*43758.5453;return q-Math.floor(q);},TAU:Math.PI*2,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),smooth:u=>u,Z:()=>1,rgba:()=>'#fff',ring(){},SPR:()=>null,disc(){}};
 g.window=g;g.count=count;g.__STORYWORLD_PIXELFX_R163__=Object.freeze({has:()=>true,play:(...a)=>{got.push(['play',...a]);return 1;},frameAt:(n,u,x,y,o)=>{const{owner,...rest}=o||{};got.push([n,u,x,y,rest]);return true;}});
 vm.createContext(g);
 // 스택을 뜰 때마다 센다(R302 가 뜨기 바로 앞에서 stackTraceLimit 를 올린다)
 vm.runInContext(`{let L=10;const E=Error;globalThis.Error=new Proxy(E,{construct(T,a){count.stack++;return new T(...a);}});}`,g);
 vm.runInContext(NEW('hero-palette-r302.js'),g,{filename:'https://game/m0/hero-palette-r302.js'});
 const pat=read('hero-fx-r102.js').match(/function patGround\([\s\S]*?\n(?=function )/)[0];
 vm.runInContext(pat,g,{filename:'https://game/m0/hero-fx-r102.js'});vm.runInContext('tick()',g);
 return{g,got,count};}

// ── ① 돌가시 ──
{let wrong=null,n=0,stacks=0,oldStacks=0;const colours=new Set();
 for(const hero of ['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner','ego','persona']){const a=game(OLD,hero),b=game(NEW,hero);
  for(let seed=1;seed<=12;seed++)for(const u of [.05,.3,.6,.95]){const call=`patGround(${300+seed},200,${60+seed*9},{a:[90,60,30],b:[230,210,180]},${u},${seed},${4+seed},.78)`;vm.runInContext(call,a.g);vm.runInContext(call,b.g);}
  n+=b.got.length;stacks+=b.count.stack;oldStacks+=a.count.stack;if(!same(a.got,b.got)&&!wrong)wrong={hero,옛:a.got[0],지금:b.got[0]};for(const q of b.got)colours.add(JSON.stringify(q[4].tint));}
 ok(`① 영웅 10명의 돌가시 ${n}개가 자리·크기·색까지 옛것과 같다`,!wrong&&n>800,wrong||n);
 ok('  (준비) 영웅마다 색이 다르고, 팔레트가 없는 둘은 받은 색 그대로다',colours.size===9,[...colours]);
 ok('  (준비) 옛 코드는 호출 목록을 떴다',oldStacks>700,oldStacks);
 ok('① 돌가시를 그릴 때 호출 목록을 뜨지 않는다',stacks===0,{지금:stacks,옛:oldStacks});}
{// 주인을 밝히지 않은 다른 파일의 호출은 지금처럼 부른 파일로 가린다
 const call=(read,file)=>{const w=game(read,'slayer');vm.runInContext(`(()=>window.__STORYWORLD_PIXELFX_R163__.frameAt('x',.5,1,2,{tint:1}))()`,w.g,{filename:'https://game/m0/'+file});return[w.got,w.count.stack];};
 for(const f of ['samong-r103.js','combat-r160.js','skills-r209.js'])ok('① 회귀: '+f+' 의 호출은 옛 판정 그대로',same(call(OLD,f),call(NEW,f))&&call(NEW,f)[1]===1,call(NEW,f));
 const enemy=read=>{const w=game(read,'slayer');vm.runInContext(`window.__STORYWORLD_PIXELFX_R163__.frameAt('x',.5,1,2,{tint:1,enemy:true})`,w.g,{filename:'https://game/m0/hero-fx-r102.js'});return w.got;};
 ok('① 회귀: 적의 것이라고 밝힌 호출은 물들지 않는다',same(enemy(OLD),enemy(NEW))&&enemy(NEW)[0][4].tint===1,enemy(NEW));}

// ── ② 그림 주소 바꾸기 ──
function pictures(read){const cache=new Map(),asked=[],count={test:0},g={console,Math,JSON,count,localStorage:{getItem:()=>null,setItem(){}},imageCache:cache,urlFor:p=>'BASE/'+p,cleanPath:p=>String(p).replace(/^\.\//,''),
  readyImage:p=>{const k=String(p).replace(/^\.\//,'');if(!cache.has(k))cache.set(k,{ready:true,image:{id:k}});return cache.get(k);},Image:function(){asked.push(this);}};
 g.window=g;g.StoryPhase1={ThreeRenderer:{prototype:{updateGlows(){}}}};vm.createContext(g);
 vm.runInContext('const t=RegExp.prototype.test;RegExp.prototype.test=function(s){count.test++;return t.call(this,s);};',g);vm.runInContext(read('visual-r119.js'),g);
 return{g,asked,count,api:g.__STORYWORLD_VISUAL_R119__,look(paths){return paths.map(p=>{const r=g.readyImage(p);return r&&[r.image.id||r.image.src,!!r.r119Original];});},state:()=>[asked.map(a=>a.src),g.__STORYWORLD_VISUAL_R119__.inspect().swapState]};}
{const heroes=['gunner','michaela','seoha','lauren','neon','hunter','slayer','hwando'],paths=[];
 for(const h of heroes)for(const p of ['hero_direction337/'+h+'/n','hero_direction338/'+h+'/se','hero_direction334/'+h+'/w','heroes/normalized/'+h+'/attack_left','heroes/normalized/'+h+'/ultimate-1','heroes/normalized/actions-directional/'+h+'-attack-left','heroes/normalized/actions-directional/'+h+'-skill-left','heroes/normalized/actions-directional/'+h+'-guard-left','heroes/normalized/directions/'+h+'-n'])for(const lead of ['assets/','./assets/','assets/r99/clean/assets/'])paths.push(lead+p+'.webp');
 for(let i=0;i<120;i++)paths.push('assets/mobs/m'+i+'/walk_side6.webp');paths.push('','assets/','constructor','__proto__');
 const a=pictures(OLD),b=pictures(NEW);let wrong=null;const step=(name,f)=>{f?.(a);f?.(b);for(let k=0;k<2;k++){const x=[a.look(paths),a.state()],y=[b.look(paths),b.state()];if(!same(x,y)&&!wrong)wrong={단계:name,k};}};
 step('처음');ok(`② 주소 ${paths.length}개의 그림·받는 그림·상태가 옛것과 같다`,!wrong,wrong);ok('  (준비) 바꿔 받는 그림이 여럿이다',b.asked.length>=40,b.asked.length);
 b.count.test=0;b.look(paths);ok('② 이미 본 주소는 정규식을 돌리지 않는다',b.count.test===0,b.count.test);
 step('다 받음',w=>{for(const im of w.asked)im.onload?.();});step('지역을 옮겨 저장분이 빔',w=>w.g.imageCache.clear());
 step('시트 끔',w=>w.api.set({gunnerSheet:false}));const off=b.asked.length;step('그림 바꾸기 끔',w=>w.api.set({heroArt:false}));step('다시 켬',w=>w.api.set({gunnerSheet:true,heroArt:true}));
 ok('② 다 받은 뒤·지역을 옮긴 뒤·설정을 끄고 켠 뒤에도 옛것과 같다',!wrong,wrong);ok('  (준비) 시트를 끄면 뒷모습 다섯 장을 새로 받는다',off>0&&a.asked.length===b.asked.length&&b.asked.some(i=>/r119\/heroes\/neon-n/.test(i.src)),off);
 const c=pictures(NEW);for(let i=0;i<30000;i++)c.g.readyImage('assets/x/'+i+'.webp');const held=c.api.inspect().swapPaths;ok('② 주소 3만 개를 물어도 기억은 4,096개를 넘지 않는다',held>0&&held<=4096,held);}

const bad=rows.filter(r=>!r).length;console.log(`R1716 ${rows.length-bad}/${rows.length}`);if(bad)process.exitCode=1;
