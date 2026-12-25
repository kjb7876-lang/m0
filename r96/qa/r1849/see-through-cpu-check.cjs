'use strict';
/* R1849 보스가 영웅 앞에 서도 통째로 흐려지지 않는다.
 * 전: R110(.65)·R1685(.4)가 영웅을 덮은 몸을 통째로 옅게 해, 새 3D 보스의 큰 동작이 귀신처럼 비쳤다(실전 영상에서 확인).
 * 후: 새 3D 가 그리는 보스는 몸을 그대로 두고, 영웅이 있는 자리에만 작은 창을 내어 비친다.
 *  ① 창은 영웅이 보스 뒤(화면 안쪽)에 있을 때만 열리고, 앞·옆·먼 곳에서는 닫힌다 ② 창 가운데는 화면에서 영웅 몸이 있는 자리(거울 보기도) ③ 여닫이가 한 장면에 튀지 않는다
 *  ④ 보스가 옅게 나타나는 때(엔진이 준 진하기)는 그대로 지킨다 ⑤ 옛 두 규칙은 새 3D 가 그리는 적만 비켜 가고 2D 몹은 전과 같다 ⑥ 쓰러진 보스·쓰러진 영웅에는 창이 없다 */
const fs=require('fs'),path=require('path'),vm=require('vm'),{stage,RT}=require('../r1590/stage.cjs');
let n=0,bad=0;const ok=(m,p,d)=>{n++;if(!p)bad++;console.log((p?'ok   ':'FAIL ')+m+(p&&d===undefined?'':' '+JSON.stringify(d)));};
const near=(a,b,e)=>Math.abs(a-b)<=e;
/* 앞(보는 쪽)은 +x+y, 화면 오른쪽은 +x−y */
const at=(S,e,front,right)=>{const s=Math.SQRT1_2;S.W.player.x=e.x+(front+right)*s;S.W.player.y=e.y+(front-right)*s;};
(async()=>{
 for(const [kid,name,zone] of [['rootkeeper','뿌리의 문지기','dist00'],['fallenKnight','타락천사 기사','last301'],['seventhtrumpet','',''],['violetangel','보라검천사','dist01']]){if(!name)continue;
  const S=await stage({kid,room:{id:zone,layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name});at(S,e,3,0);await S.ready(e);const L=S.live(),dt=1/60,U=()=>L.quad.material.uniforms,win=()=>U().uWn?.value??-1,run=k=>{for(let i=0;i<k;i++)S.draw(dt,e);};
  ok(kid+': 창 값이 있다',U().uWn&&U().uWv,Object.keys(U()).length);if(!U().uWn)continue;
  run(30);ok(kid+': 영웅이 앞에 있으면 창이 닫혀 있다',win()<.01,win());
  at(S,e,0,Math.max(1.2,.9*L.scale));run(30);ok(kid+': 옆에 나란히 서면 창이 닫혀 있다',win()<.01,win());
  at(S,e,0,.5*L.scale);run(30);ok(kid+': 나란히 서도 보스 몸 너비 안이면 절반쯤 열린다',win()>=.3&&win()<=.6,+win().toFixed(2));
  at(S,e,.35,.1);run(30);ok(kid+': 한 발 앞에 서면 닫혀 있다',win()<.01,win());
  at(S,e,-14,0);run(30);ok(kid+': 보스 그림 밖까지 멀면 창이 닫혀 있다',win()<.01,win());
  at(S,e,-.7,.1);let p=win(),jump=0;for(let i=0;i<30;i++){S.draw(dt,e);jump=Math.max(jump,Math.abs(win()-p));p=win();}
  ok(kid+': 바로 뒤에 서면 창이 열린다(.45~.8)',win()>=.45&&win()<=.8,+win().toFixed(2));ok(kid+': 여닫이가 부드럽다',jump<.2,+jump.toFixed(3));ok(kid+': 몸은 그대로 진하다',U().uA.value===1,U().uA.value);
  {const q=L.quad,T3=q.position.constructor,v=new T3(S.W.player.x,L.h+.65,S.W.player.y).sub(q.position),r=new T3(1,0,0).applyQuaternion(q.quaternion),up=new T3(0,1,0).applyQuaternion(q.quaternion),w=U().uWv.value;ok(kid+': 창 가운데가 영웅 몸 자리다',near(w.x,v.dot(r)/q.scale.x+.5,.02)&&near(w.y,v.dot(up)/q.scale.y+.5,.05),[w.x,w.y,q.scale.x<0]);ok(kid+': 창은 영웅만 하다(너비 한 칸·키 1.7칸 안)',w.z*Math.abs(q.scale.x)<=.55&&w.w*q.scale.y<=.95&&w.z*Math.abs(q.scale.x)>=.25,[w.z*Math.abs(q.scale.x),w.w*q.scale.y]);}
  ok(kid+': 겹침 그림도 같은 창을 쓴다',L.ov.material.uniforms.uWn===U().uWn&&L.ov.material.uniforms.uWv===U().uWv);
  S.W.player.hp=0;run(40);ok(kid+': 쓰러진 영웅에는 창이 없다',win()<.01,win());S.W.player.hp=100;run(30);
  ok(kid+': 창이 셰이더에서 쓰인다',/uWn/.test(L.quad.material.fragmentShader.replace(/uniform[^;]*;/g,'')));
  ok(kid+': 새 3D 가 그리는 적을 알려 준다',S.api.shows&&S.api.shows(e)===true&&S.api.shows({id:'none',name:'x',hp:1})===false&&S.api.shows(null)===false);
  e.hp=0;run(40);ok(kid+': 쓰러지는 보스에는 창이 없다',win()<.01,win());
 }
 {/* 옅게 나타나는 보스 */const S=await stage({kid:'rootkeeper',room:{id:'dist00',layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name:'뿌리의 문지기'});at(S,e,3,0);await S.ready(e);S.draw(1/60,e,{alpha:.4});const a=S.live().quad.material.uniforms.uA.value;ok('엔진이 준 진하기를 지킨다',near(a,.4,.001),a);S.W.room.engaged=false;S.draw(1/60,e,{alpha:.76});ok('아직 싸우지 않는 보스도 비치지 않고 또렷하다(엔진의 .76)',S.live().quad.material.uniforms.uA.value===1,S.live().quad.material.uniforms.uA.value);S.W.room.engaged=true;S.draw(1/60,e,{alpha:.76});ok('싸우는 중의 진하기는 그대로 둔다',near(S.live().quad.material.uniforms.uA.value,.76,.001),S.live().quad.material.uniforms.uA.value);}
 /* 옛 규칙 둘 */
 {const {world,C}=require('../r1672/fake-engine.cjs'),ENGINE=`var ctx={commands:[]},project=(x,y)=>({x:(x-y)*64,y:(x+y)*32});var hurt=function(){return 'hit';};var drawEnemy=function(e){const q=project(e.x,e.y);ctx.commands.push({kind:'image',sourcePath:'assets/monsters/a.webp',owner:{kind:'enemy'},points:[[q.x-40,q.y-150],[q.x+40,q.y-150],[q.x+40,q.y],[q.x-40,q.y]],style:{globalAlpha:1}});};tickEnemies=function(){};`;
  const go=on=>{const w=world({zone:'dist00',squads:[],hx:50,hy:30,extra:[{id:'m0',name:'몹',x:50.35,y:30.35,__seen:true}],before:ENGINE+(on?"window.__STORYWORLD_BOSS3D_R1590__={shows:e=>e.id==='m0'};":''),scripts:['press-pattern-r1672.js','duel-r1685.js']});w.go(.4);return w.run("(()=>{const e=room.enemies[0];let a=1;for(let i=0;i<24;i++){time+=1/30;e.x=player.x+.35;e.y=player.y+.35;ctx.commands=[];drawEnemy(e);a=ctx.commands[0].style.globalAlpha;}return a;})()");};
  const a=go(false),b=go(true);ok('R1685: 2D 몹은 전처럼 비친다',near(a,.4,.02),a);ok('R1685: 새 3D 가 그리는 적은 통째로 흐리지 않는다',b===1,b);}
 {const src=fs.readFileSync(path.join(RT,'../client-source/mobs-r109.js'),'utf8'),i=src.indexOf('function seeAlpha(e){'),j=src.indexOf('\n',src.indexOf('stats.seeThrough++',i)),f=src.slice(i,j),mk=on=>vm.runInNewContext(`const prefs={seeHero:true},stats={seeThrough:0},major=()=>true,player={x:0,y:0,hp:1},project=(x,y)=>({x:(x-y)*64,y:(x+y)*32}),actorHeight=()=>90;var window={__STORYWORLD_BOSS3D_R1590__:${on?'{shows:()=>true}':'undefined'}};${f};seeAlpha({x:.4,y:.4,hp:5,boss:true})`);
  const a=mk(false),b=mk(true);ok('R110: 2D 보스는 전처럼 비친다',a<.9,a);ok('R110: 새 3D 보스는 통째로 흐리지 않는다',b===1,b);}
 console.log(`\nR1849 영웅 앞의 보스: ${n-bad}/${n} ${bad?'실패 '+bad:'모두 통과'}`);process.exit(bad?1:0);
})();
